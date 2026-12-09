/**
 * Caixa — os títulos (PARCELAS) e o fluxo de caixa (Fase 4, E4.2; 03b, seção 11; 07, seções 1.1 e 2.1; 05, RN-076, RN-081,
 * RN-082 e RN-046; CONTRATOS, seção 56). Puro: nada aqui lê o relógio nem chama serviço do Apps Script.
 *
 * Comandos sem evento (desenho-base 4.2): a baixa (`parcela.baixar`, uma ou várias parcelas na mesma data, inteira ou em
 * parte), o desfazer da baixa (`parcela.desfazerBaixa`) e o desdobramento (`parcela.desdobrar`: a parcela em aberto
 * substituída por outras que somam o mesmo). Mudam só as colunas de controle das parcelas e criam as parcelas do
 * desdobramento, pela auditoria (o registro de refazer: a fase C aplica); a projeção do lançamento (situação do pagamento)
 * é refeita pelo mesmo projetor. A validação e o efeito de cada um ficam num tratador só, o mesmo no SIMULAR. O que eles
 * gravam é conferido pela verificação de integridade (FinancialService.conferir, invariantes 5, 22, 23 e 24), a mesma
 * função da trava única.
 *
 * Regras da baixa (03b, seção 11): a parcela está em aberto; a data não é futura e não é antes da competência do
 * lançamento (a identidade das três visões; CONTRATOS, seção 55); juros e multa ≥ 0; desconto ≥ 0 e menor que o valor;
 * valor pago = valor + juros e multa − desconto (o informado é conferido: RN-081). Baixa parcial = desdobramento: a parcela
 * vira CANCELADA e nascem duas, a paga (o valor baixado) e a que resta (o mesmo vencimento), as duas com `parcela_origem_id`.
 * Encontro de contas (03b, seção 10.3; 07, seção 4): a baixa do recebimento de uma venda quita junto, na mesma data e pelo
 * nominal, as deduções descontadas pelo comprador que vencem nele; a dedução retida não se baixa sozinha. Caixa único (07,
 * seção 11): a "conta ou caixa" da baixa é a forma de pagamento (LISTAS.FORMA_PAGAMENTO).
 *
 * Regra de tempo das consultas (o número pedido numa data D): o lançamento com competência até D, a parcela paga até D e as
 * parcelas como estavam em D — a parcela desdobrada vale até o dia do desdobramento (o primeiro pagamento das que nasceram
 * dela, ou o dia em que ele foi registrado, no fuso da fazenda); depois, as que nasceram dela. O saldo de caixa parte da
 * observação do dono (`caixa_saldo_inicial` no começo do dia `caixa_saldo_inicial_data`): antes dela não há saldo
 * (DADOS_INSUFICIENTES), e o pagamento lançado depois com data anterior a ela muda só o movimento anterior, nunca o saldo
 * observado.
 */
var Caixa = (function () {
  var AGRUPAMENTOS = ['DIA', 'SEMANA', 'MES'];
  var MAX_PERIODOS = 400;
  var MAX_ITENS = 200;
  var SITUACOES_TITULOS = ['ABERTOS', 'VENCIDOS', 'A_VENCER', 'PAGOS'];
  var MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

  function vazio_(v) {
    return v === null || v === undefined || v === '';
  }
  function nulo_(v) {
    return vazio_(v) ? null : v;
  }
  function br_(d) {
    return vazio_(d) ? '' : String(d).slice(8, 10) + '/' + String(d).slice(5, 7) + '/' + String(d).slice(0, 4);
  }
  function reais_(c) {
    return Utils.formatarReais(c || 0);
  }
  function inteiroNaoNegativo_(v) {
    return typeof v === 'number' && isFinite(v) && Math.floor(v) === v && v >= 0;
  }
  function det_(codigo, campo, mensagem, extra) {
    var d = { codigo: codigo, campo: campo || null, mensagem: mensagem };
    Object.keys(extra || {}).forEach(function (k) { d[k] = extra[k]; });
    return Validation.detalhe(d);
  }
  function validacao_(mensagem, campo, codigo) {
    return Validation.erro('VALIDATION', mensagem, [det_(codigo || 'FORMATO_INVALIDO', campo, mensagem)]);
  }

  /** As abas que os comandos e as consultas leem (a vigência do lançamento e do evento, os parâmetros, a forma de pagamento). */
  function leituras() {
    return ['FINANCEIRO', 'PARCELAS', 'EVENTOS', 'VENDAS', 'PLANO_CONTAS', 'PARCEIROS', 'CONFIGURACOES', 'LISTAS', 'PASTOS'];
  }

  // ------------------------------------------------------------------ a parcela em D ----
  /** O dia (yyyy-MM-dd) de um instante no fuso da fazenda (o dia em que o desdobramento foi registrado). */
  function diaDo_(tx, instante) {
    if (vazio_(instante) || !tx.ctx || vazio_(tx.ctx.fuso)) return null;
    return Utils.hoje(instante, tx.ctx.fuso);
  }
  /**
   * O dia do desdobramento da parcela `p` (as que nasceram dela): o primeiro pagamento entre elas ou, sem pagamento antes, o
   * dia em que foram registradas. null quando nada nasceu dela.
   */
  function diaDoDesdobramento_(tx, filhas, congelado) {
    var d = vazio_(congelado) ? null : congelado;
    (filhas || []).forEach(function (q) {
      [vazio_(congelado) ? diaDo_(tx, q.created_at) : null, q.status === 'LIQUIDADA' ? nulo_(q.data_pagamento) : null].forEach(function (x) { if (x && (d === null || x < d)) d = x; });
    });
    return d;
  }
  /**
   * O dia da divisão da parcela `p` (CANCELADA) do lançamento `fin`, com as que nasceram dela (`filhas`). A correção que refez a
   * cadeia do título (EventService.transportarDesdobramentos_) congela no payload do substituto o dia da divisão do original
   * (`desdobramentos`: {parcela de origem: dia}): ele fica no lugar do dia do registro das que nasceram dela, que é o da correção
   * (revisão da Fase 4, rodada 1, achado 1); o primeiro pagamento entre elas continua valendo.
   */
  function diaDoDesdobramento(tx, fin, p, filhas, filhasDe) {
    var d = diaDoDesdobramento_(tx, filhas, congeladoDaDivisao_(tx, fin, p));
    // Fuzz das Fases 1 a 5, passada 2 (CONTRATOS, seção 81.5, achado 2): o pagamento de uma neta (a que nasceu de uma filha
    // dividida de novo, como a baixa em parte com a data no passado) também diz que a parcela já estava dividida naquele dia —
    // a filha existia e foi paga em parte nele. Sem isso, a avó valia inteira até o registro das filhas e o pagamento da neta
    // ficava fora do caixa realizado da data dele (e a avó, vencida), enquanto o painel e o resultado o contavam no dia dele.
    // `filhasDe` (opcional): parcela_id -> as que nasceram dela, para descer a cadeia; sem ele, só as filhas (como antes).
    if (typeof filhasDe === 'function') {
      var pg = primeiroPagamentoAbaixo_(filhas, filhasDe);
      if (pg !== null && (d === null || pg < d)) d = pg;
    }
    return d;
  }
  /** O primeiro pagamento (data_pagamento da LIQUIDADA) entre as que nasceram das `filhas`, em qualquer geração abaixo, ou null. */
  function primeiroPagamentoAbaixo_(filhas, filhasDe) {
    var d = null;
    var visto = {};
    var pilha = [];
    (filhas || []).forEach(function (q) { (filhasDe(q.parcela_id) || []).forEach(function (r) { pilha.push(r); }); });
    while (pilha.length) {
      var q = pilha.pop();
      if (visto[q.parcela_id]) continue;
      visto[q.parcela_id] = true;
      if (q.status === 'LIQUIDADA' && !vazio_(q.data_pagamento) && (d === null || q.data_pagamento < d)) d = q.data_pagamento;
      (filhasDe(q.parcela_id) || []).forEach(function (r) { pilha.push(r); });
    }
    return d;
  }
  /** O dia da divisão congelado no payload do evento do lançamento (`desdobramentos`), ou null. */
  function congeladoDaDivisao_(tx, fin, p) {
    var ev = fin ? (tx.cru ? tx.cru.cruPorId('EVENTOS', fin.event_id) : tx.repo.porId('EVENTOS', fin.event_id)) : null;
    var mapa = ev && ev.payload_json && typeof ev.payload_json === 'object' ? ev.payload_json.desdobramentos : null;
    return mapa && typeof mapa === 'object' && typeof mapa[p.parcela_id] === 'string' && Utils.dataValida(mapa[p.parcela_id]) ? mapa[p.parcela_id] : null;
  }
  /**
   * O dia do registro da divisão da parcela `p` (sem os pagamentos das que nasceram dela, que são outros fatos e vão com a baixa):
   * o congelado no payload, quando o lançamento é de um substituto que refez a cadeia, ou o primeiro dia do registro das que
   * nasceram dela. É o que a correção sem mudança congela (EventService.transportarDesdobramentos_; revisão da Fase 4, rodada 2,
   * achado 4: congelar o mínimo com o pagamento prendia no substituto o dia de uma baixa que podia ser desfeita depois) e o que a
   * integridade confere (AuditService, COPIAS). null quando nada nasceu dela.
   */
  function diaDoRegistroDaDivisao(tx, fin, p, filhas) {
    var cong = congeladoDaDivisao_(tx, fin, p);
    if (cong) return cong;
    var d = null;
    (filhas || []).forEach(function (q) { var x = diaDo_(tx, q.created_at); if (x && (d === null || x < d)) d = x; });
    return d;
  }
  /**
   * As parcelas do lançamento como estavam no fim do dia D (D vazio = hoje, as que valem): [{p (a linha), paga (até D)}]. A
   * parcela desdobrada até D dá lugar às que nasceram dela; a desdobrada depois de D ainda vale em D (em aberto). O dia da
   * divisão conta o primeiro pagamento em qualquer geração abaixo dela (CONTRATOS, seção 81.5, achado 2): a parcela paga com
   * data até D está no realizado de D, por mais funda que seja na cadeia.
   */
  function parcelasEm(tx, fin, D) {
    var todas = tx.cru ? tx.cru.cruPor('PARCELAS', 'financial_id', fin.financial_id) : tx.repo.por('PARCELAS', 'financial_id', fin.financial_id);
    var filhas = {};
    todas.forEach(function (q) { if (!vazio_(q.parcela_origem_id)) (filhas[q.parcela_origem_id] = filhas[q.parcela_origem_id] || []).push(q); });
    var out = [];
    function expandir(p) {
      var f = filhas[p.parcela_id] || [];
      if (p.status === 'CANCELADA') {
        // Cancelada sem as do desdobramento: a fonte quebrada (a verificação acusa); não vale.
        if (!f.length) return;
        var dia = diaDoDesdobramento(tx, fin, p, f, function (id) { return filhas[id] || []; });
        if (D === null || (dia !== null && dia <= D)) { f.forEach(expandir); return; }
        out.push({ p: p, paga: false });
        return;
      }
      out.push({ p: p, paga: p.status === 'LIQUIDADA' && !vazio_(p.data_pagamento) && (D === null || p.data_pagamento <= D) });
    }
    todas.filter(function (q) { return vazio_(q.parcela_origem_id); }).forEach(expandir);
    return out;
  }
  /** Os lançamentos que valem com competência até D (sem o histórico anterior ao marco zero, que não tem caixa). */
  function lancamentosAte_(tx, D) {
    return tx.repo.vigentes('FINANCEIRO').filter(function (f) {
      var ev = tx.repo.porId('EVENTOS', f.event_id);
      return ev && ev.pre_marco_zero !== true && (D === null || f.data_competencia <= D);
    });
  }

  // ------------------------------------------------------------------ comandos ----
  /** A parcela que vale, o lançamento e o evento dela; senão NOT_FOUND. */
  function parcelaQueVale_(tx, id) {
    var p = vazio_(id) ? null : tx.repo.porId('PARCELAS', id);
    var fin = p ? tx.repo.porId('FINANCEIRO', p.financial_id) : null;
    var ev = fin ? tx.repo.porId('EVENTOS', fin.event_id) : null;
    if (!p || !fin || !ev) throw Validation.erro('NOT_FOUND', 'A parcela não existe mais, ou o lançamento dela foi cancelado. Atualize a tela e tente de novo.');
    return { p: p, fin: fin, ev: ev };
  }
  function nomeDoLancamento_(tx, fin) {
    if (!vazio_(fin.descricao)) return fin.descricao;
    var c = tx.repo.porId('PLANO_CONTAS', fin.conta_id);
    return c ? c.nome : 'lançamento';
  }
  function quemParcela_(tx, x) {
    return 'Parcela ' + x.p.parcela_num + ' de "' + nomeDoLancamento_(tx, x.fin) + '" (vence em ' + br_(x.p.data_vencimento) + ')';
  }
  /** As deduções descontadas pelo comprador que vencem no recebimento `p` da venda (o encontro de contas). */
  function retidasDoRecebimento_(tx, fin, p) {
    if (fin.natureza !== 'RECEITA_VENDA_ANIMAIS') return [];
    var out = [];
    tx.repo.por('FINANCEIRO', 'event_id', fin.event_id).forEach(function (f) {
      if (f.retida_pelo_comprador !== true) return;
      tx.repo.por('PARCELAS', 'financial_id', f.financial_id).forEach(function (q) { if (q.data_vencimento === p.data_vencimento) out.push({ p: q, fin: f }); });
    });
    return out;
  }
  /** Os dias (vencimentos) com dedução descontada pelo comprador na venda do recebimento `fin`: {data: true}. */
  function diasComRetida_(tx, fin) {
    var out = {};
    if (fin.natureza !== 'RECEITA_VENDA_ANIMAIS') return out;
    tx.repo.por('FINANCEIRO', 'event_id', fin.event_id).forEach(function (f) {
      if (f.retida_pelo_comprador === true) tx.repo.por('PARCELAS', 'financial_id', f.financial_id).forEach(function (q) { out[q.data_vencimento] = true; });
    });
    return out;
  }
  /** A baixa em parte e a divisão só no título que a correção do evento refaz parcela a parcela (FinancialService.tituloLivre). */
  function tituloLivre_(tx, fin, ev) {
    var c = tx.repo.porId('PLANO_CONTAS', fin.conta_id) || {};
    return FinancialService.tituloLivre((ev || {}).event_type, fin, c.codigo);
  }
  var EM_PARTES_IGUAIS = 'é de um lançamento em parcelas iguais (o frete, o custo da morte, a compra do insumo…): dê a baixa da parcela inteira, ou corrija o lançamento de origem para mudar as parcelas.';
  function formasAtivas_(tx) {
    return tx.repo.vigentes('LISTAS').filter(function (l) { return l.lista === 'FORMA_PAGAMENTO' && l.ativo !== false; }).map(function (l) { return l.codigo; });
  }
  function conferirForma_(tx, col, forma, quem) {
    if (vazio_(forma)) return;
    if (formasAtivas_(tx).indexOf(forma) < 0) col.erro(det_('VALOR_FORA_DA_LISTA', 'forma_pagamento', quem + 'a forma de pagamento "' + forma + '" não está entre as ativas da lista.'));
  }
  /** Os dados do pedido: a justificativa vale também como a do aviso do período fechado (um campo só na tela). */
  function dadosDoPedido_(p) {
    var d = Utils.clonar((p && p.dados) || {});
    if (vazio_(d.justificativa_aviso) && !vazio_(d.justificativa)) d.justificativa_aviso = d.justificativa;
    return d;
  }
  function comando_(rota, pedido, tratador, reconstruir) {
    var p = pedido || {};
    return {
      rota: rota, idempotencyKey: p.idempotencyKey, dados: dadosDoPedido_(p), avisosAceitos: p.avisosAceitos || [],
      dataVersionEsperada: p.dataVersionEsperada, modo: p.modo, acessoCru: true, reads: leituras(),
      tratador: tratador, reconstruir: reconstruir,
    };
  }
  /** As parcelas citadas, como estão depois do comando (a resposta e o reenvio duplicado). */
  function respostaParcelas_(tx, ids) {
    return { parcelas: (ids || []).map(function (id) { var p = tx.cru ? tx.cru.cruPorId('PARCELAS', id) : tx.repo.porId('PARCELAS', id); return p ? Utils.clonar(p) : null; }).filter(Boolean) };
  }

  /**
   * `parcela.baixar` (RN-081): dados {data_pagamento, forma_pagamento?, justificativa?, justificativa_aviso?, e uma parcela
   * (parcela_id, valor?, juros_multa?, desconto?, valor_pago?) ou várias em `itens` (a baixa em lote: a mesma data e a mesma
   * forma; cada item com o seu valor, juros, desconto e valor pago)}. `valor` (o nominal baixado) menor que o da parcela =
   * baixa parcial. Devolve {impactos: {data_pagamento, itens, entradas, saidas, liquido}, resposta: {parcelas}}.
   */
  function tratadorBaixar_(tx) {
    var d = tx.dados || {};
    var col = Validation.coletor();
    var itens = Array.isArray(d.itens) ? d.itens : [{ parcela_id: d.parcela_id, valor: d.valor, juros_multa: d.juros_multa, desconto: d.desconto, valor_pago: d.valor_pago, forma_pagamento: d.forma_pagamento }];
    if (!itens.length) return { erros: [det_('CAMPO_OBRIGATORIO', 'itens', 'Escolha ao menos uma parcela para dar baixa.')] };
    if (itens.length > MAX_ITENS) return { erros: [det_('VALOR_FORA_DA_FAIXA', 'itens', 'Uma baixa em lote vai até ' + MAX_ITENS + ' parcelas; divida em partes.')] };
    var data = d.data_pagamento;
    if (vazio_(data)) col.erro(det_('CAMPO_OBRIGATORIO', 'data_pagamento', 'Informe a data do pagamento (ou do recebimento).'));
    else if (typeof data !== 'string' || !Utils.dataValida(data)) col.erro(det_('FORMATO_INVALIDO', 'data_pagamento', 'A data do pagamento não é uma data válida.'));
    else if (!vazio_(tx.hoje) && data > tx.hoje) col.erro(det_('DATA_FUTURA', 'data_pagamento', 'A data do pagamento (' + br_(data) + ') ainda não chegou: dê a baixa no dia em que pagar ou receber.'));
    conferirForma_(tx, col, d.forma_pagamento, '');
    var vistos = {};
    var planos = [];
    itens.forEach(function (it, i) {
      var x = it && typeof it === 'object' ? it : {};
      if (vazio_(x.parcela_id)) { col.erro(det_('CAMPO_OBRIGATORIO', 'parcela_id', 'Item ' + (i + 1) + ': escolha a parcela.', { indice: i })); return; }
      if (vistos[x.parcela_id]) { col.erro(det_('PARCELA_REPETIDA', 'parcela_id', 'Item ' + (i + 1) + ': a mesma parcela aparece duas vezes na baixa.', { indice: i })); return; }
      vistos[x.parcela_id] = true;
      var alvo = parcelaQueVale_(tx, x.parcela_id);
      var p = alvo.p;
      var quem = quemParcela_(tx, alvo) + ': ';
      if (p.status !== 'ABERTA') { col.erro(det_('PARCELA_JA_PAGA', 'parcela_id', quem + 'já está paga (em ' + br_(p.data_pagamento) + '). Para mudar o pagamento, desfaça a baixa antes.', { indice: i })); return; }
      if (alvo.fin.retida_pelo_comprador === true) { col.erro(det_('PARCELA_RETIDA', 'parcela_id', quem + 'é descontada pelo comprador: ela é quitada junto com o recebimento da venda (encontro de contas). Dê a baixa no recebimento.', { indice: i })); return; }
      var valor = vazio_(x.valor) ? p.valor : x.valor;
      var juros = vazio_(x.juros_multa) ? 0 : x.juros_multa;
      var desconto = vazio_(x.desconto) ? 0 : x.desconto;
      if (!inteiroNaoNegativo_(valor) || valor === 0) { col.erro(det_('VALOR_FORA_DA_FAIXA', 'valor', quem + 'o valor baixado precisa ser maior que zero, em centavos inteiros.', { indice: i })); return; }
      if (valor > p.valor) { col.erro(det_('VALOR_FORA_DA_FAIXA', 'valor', quem + 'o valor baixado (' + reais_(valor) + ') é maior que o da parcela (' + reais_(p.valor) + '). Juros e multa vão no campo próprio.', { indice: i })); return; }
      if (!inteiroNaoNegativo_(juros)) { col.erro(det_('VALOR_FORA_DA_FAIXA', 'juros_multa', quem + 'juros e multa precisam ser zero ou mais, em reais com até 2 casas (centavos inteiros).', { indice: i })); return; }
      if (!inteiroNaoNegativo_(desconto)) { col.erro(det_('VALOR_FORA_DA_FAIXA', 'desconto', quem + 'o desconto precisa ser zero ou mais, em reais com até 2 casas (centavos inteiros).', { indice: i })); return; }
      // RN-075: o valor pago informado é dinheiro (centavos inteiros, zero ou mais) antes de ser comparado com a conta.
      if (!vazio_(x.valor_pago) && !inteiroNaoNegativo_(x.valor_pago)) { col.erro(det_('VALOR_FORA_DA_FAIXA', 'valor_pago', quem + 'o valor pago precisa ser zero ou mais, em reais com até 2 casas (centavos inteiros).', { indice: i })); return; }
      if (desconto >= valor) { col.erro(det_('VALOR_FORA_DA_FAIXA', 'desconto', quem + 'o desconto (' + reais_(desconto) + ') precisa ser menor que o valor baixado (' + reais_(valor) + ').', { indice: i })); return; }
      var pago = valor + juros - desconto;
      if (!vazio_(x.valor_pago) && x.valor_pago !== pago) { col.erro(det_('VALOR_PAGO_DIVERGENTE', 'valor_pago', quem + 'o valor pago precisa ser o valor (' + reais_(valor) + ') + juros e multa (' + reais_(juros) + ') − desconto (' + reais_(desconto) + ') = ' + reais_(pago) + '; foi informado ' + reais_(x.valor_pago) + '.', { indice: i })); return; }
      if (Utils.dataValida(data) && data < alvo.fin.data_competencia) {
        col.erro(det_('PAGAMENTO_ANTES_DA_COMPETENCIA', 'data_pagamento', quem + 'o pagamento em ' + br_(data) + ' é antes da data do lançamento (' + br_(alvo.fin.data_competencia) + '). O pagamento adiantado de um período vai num lançamento com a data do pagamento e o período depois dela.', { indice: i }));
        return;
      }
      var forma = !vazio_(x.forma_pagamento) ? x.forma_pagamento : !vazio_(d.forma_pagamento) ? d.forma_pagamento : nulo_(p.forma_pagamento);
      if (!vazio_(x.forma_pagamento)) conferirForma_(tx, col, x.forma_pagamento, quem);
      var retidas = retidasDoRecebimento_(tx, alvo.fin, p);
      var parcial = valor < p.valor;
      if (parcial && !tituloLivre_(tx, alvo.fin, alvo.ev)) { col.erro(det_('TITULO_EM_PARTES_IGUAIS', 'valor', quem + EM_PARTES_IGUAIS, { indice: i })); return; }
      if (parcial && retidas.length) { col.erro(det_('BAIXA_PARCIAL_COM_RETENCAO', 'valor', quem + 'tem dedução descontada pelo comprador no mesmo recebimento: dê a baixa no recebimento inteiro (o depósito esperado já vem líquido).', { indice: i })); return; }
      retidas.forEach(function (r) {
        if (r.p.status !== 'ABERTA') col.erro(det_('ENCONTRO_DESFEITO', 'parcela_id', quem + 'a dedução "' + nomeDoLancamento_(tx, r.fin) + '" deste recebimento já está quitada sem ele. Restaure o backup ou investigue a edição manual.', { indice: i }));
        else if (Utils.dataValida(data) && data < r.fin.data_competencia) col.erro(det_('PAGAMENTO_ANTES_DA_COMPETENCIA', 'data_pagamento', quem + 'a dedução "' + nomeDoLancamento_(tx, r.fin) + '" é de ' + br_(r.fin.data_competencia) + ', depois do recebimento em ' + br_(data) + '.', { indice: i }));
      });
      // O comprador não desconta mais do que paga no dia (a mesma regra do registro da venda: EventService, RETENCAO_MAIOR_QUE_
      // RECEBIMENTO; revisão da Fase 4, rodada 3, achados 3 e 6): o desconto da baixa não deixa o depósito negativo.
      var retido = retidas.reduce(function (s, r) { return s + (r.p.valor || 0); }, 0);
      if (retidas.length && pago < retido) { col.erro(det_('RETENCAO_MAIOR_QUE_RECEBIMENTO', desconto ? 'desconto' : 'valor', quem + 'o comprador desconta ' + reais_(retido) + ' neste recebimento, mais do que ele paga nele com o desconto de ' + reais_(desconto) + ' (' + reais_(pago) + '): o depósito ficaria negativo. Diminua o desconto, ou corrija a venda.', { indice: i })); return; }
      planos.push({ alvo: alvo, valor: valor, juros: juros, desconto: desconto, pago: pago, forma: forma, parcial: parcial, retidas: retidas });
    });
    if (col.temErros()) return { erros: col.erros };
    var avisos = [];
    var ids = [];
    var eventos = {};
    var entradas = 0;
    var saidas = 0;
    var impactos = planos.map(function (pl) {
      var p = pl.alvo.p;
      var fin = pl.alvo.fin;
      eventos[fin.event_id] = true;
      var paga = { status: 'LIQUIDADA', data_pagamento: data, valor_pago: pl.pago, juros_multa: pl.juros || null, desconto: pl.desconto || null, forma_pagamento: pl.forma };
      var resta = null;
      if (pl.parcial) {
        // Baixa parcial = desdobramento (03b, seção 11): a parcela vira CANCELADA; nascem a paga e a que resta, com o mesmo
        // número e o mesmo vencimento, apontando para ela.
        var idPaga = tx.novoId();
        var idResta = tx.novoId();
        AuditService.alteracao(tx, 'PARCELAS', p.parcela_id, { status: 'CANCELADA' }, d.justificativa);
        AuditService.criacao(tx, 'PARCELAS', idPaga, Object.assign({ financial_id: fin.financial_id, parcela_num: p.parcela_num, data_vencimento: p.data_vencimento, valor: pl.valor, parcela_origem_id: p.parcela_id, documento: nulo_(p.documento) }, paga), d.justificativa);
        AuditService.criacao(tx, 'PARCELAS', idResta, { financial_id: fin.financial_id, parcela_num: p.parcela_num, data_vencimento: p.data_vencimento, valor: p.valor - pl.valor, status: 'ABERTA', forma_pagamento: nulo_(p.forma_pagamento), parcela_origem_id: p.parcela_id, documento: nulo_(p.documento) }, d.justificativa);
        ids.push(p.parcela_id, idPaga, idResta);
        resta = { parcela_id: idResta, valor: p.valor - pl.valor, data_vencimento: p.data_vencimento };
      } else {
        AuditService.alteracao(tx, 'PARCELAS', p.parcela_id, paga, d.justificativa);
        ids.push(p.parcela_id);
      }
      var encontro = pl.retidas.map(function (r) {
        AuditService.alteracao(tx, 'PARCELAS', r.p.parcela_id, { status: 'LIQUIDADA', data_pagamento: data, valor_pago: r.p.valor, juros_multa: null, desconto: null, forma_pagamento: pl.forma }, d.justificativa);
        ids.push(r.p.parcela_id);
        eventos[r.fin.event_id] = true;
        return { parcela_id: r.p.parcela_id, descricao: nomeDoLancamento_(tx, r.fin), valor: r.p.valor };
      });
      var retido = encontro.reduce(function (s, e) { return s + e.valor; }, 0);
      if (fin.tipo === 'RECEITA') entradas += pl.pago; else saidas += pl.pago;
      saidas += retido;
      return {
        parcela_id: p.parcela_id, financial_id: fin.financial_id, lancamento: nomeDoLancamento_(tx, fin), tipo: fin.tipo, parcela_num: p.parcela_num,
        data_vencimento: p.data_vencimento, valor_parcela: p.valor, valor: pl.valor, juros_multa: pl.juros, desconto: pl.desconto, valor_pago: pl.pago,
        forma_pagamento: pl.forma, parcial: pl.parcial, resta: resta, encontro: encontro, deposito: fin.tipo === 'RECEITA' ? pl.pago - retido : null,
      };
    });
    return {
      avisos: avisos,
      resumo: { acao: 'baixar', data_pagamento: data, parcelas: ids },
      impactos: { acao: 'baixar', data_pagamento: data, itens: impactos, entradas: entradas, saidas: saidas, liquido: entradas - saidas },
      derivados: { eventos: Object.keys(eventos) },
      resposta: function (t) { return respostaParcelas_(t, ids); },
    };
  }

  /**
   * `parcela.desfazerBaixa` (03b, seção 11; RN-042: o caminho antes do estorno): dados {parcela_id, justificativa}. A parcela
   * paga volta a ficar em aberto (as colunas da baixa vazias); a forma de pagamento fica a última. No recebimento da venda, as
   * deduções descontadas pelo comprador quitadas no mesmo encontro voltam junto; a dedução retida não se desfaz sozinha.
   */
  function tratadorDesfazer_(tx) {
    var d = tx.dados || {};
    var col = Validation.coletor();
    if (vazio_(d.parcela_id)) return { erros: [det_('CAMPO_OBRIGATORIO', 'parcela_id', 'Escolha a parcela.')] };
    if (vazio_(d.justificativa)) col.erro(det_('CAMPO_OBRIGATORIO', 'justificativa', 'Diga por que a baixa está sendo desfeita.'));
    var alvo = parcelaQueVale_(tx, d.parcela_id);
    var p = alvo.p;
    var quem = quemParcela_(tx, alvo) + ': ';
    if (p.status !== 'LIQUIDADA') col.erro(det_('PARCELA_EM_ABERTO', 'parcela_id', quem + 'não está paga; não há baixa a desfazer.'));
    if (alvo.fin.retida_pelo_comprador === true) col.erro(det_('PARCELA_RETIDA', 'parcela_id', quem + 'foi quitada no recebimento da venda (encontro de contas): desfaça a baixa do recebimento.'));
    if (col.temErros()) return { erros: col.erros };
    var retidas = retidasDoRecebimento_(tx, alvo.fin, p).filter(function (r) { return r.p.status === 'LIQUIDADA' && r.p.data_pagamento === p.data_pagamento; });
    var limpa = { status: 'ABERTA', data_pagamento: null, valor_pago: null, juros_multa: null, desconto: null };
    // No título em parcelas iguais (a entrada do evento tem uma forma só), a parcela reaberta volta com a forma prevista das
    // outras em aberto; a forma do pagamento desfeito fica só no título que se refaz parcela a parcela (CONTRATOS, seção 56.3).
    var reaberta = function (fin, q, ev) {
      if (tituloLivre_(tx, fin, ev)) return limpa;
      var outra = tx.repo.por('PARCELAS', 'financial_id', fin.financial_id).filter(function (x) { return x.parcela_id !== q.parcela_id && x.status === 'ABERTA'; })
        .sort(function (a, b) { return (a.parcela_num || 0) - (b.parcela_num || 0); })[0];
      return outra ? Object.assign({ forma_pagamento: nulo_(outra.forma_pagamento) }, limpa) : limpa;
    };
    AuditService.alteracao(tx, 'PARCELAS', p.parcela_id, reaberta(alvo.fin, p, alvo.ev), d.justificativa);
    var ids = [p.parcela_id];
    var eventos = {};
    eventos[alvo.fin.event_id] = true;
    retidas.forEach(function (r) { AuditService.alteracao(tx, 'PARCELAS', r.p.parcela_id, reaberta(r.fin, r.p, alvo.ev), d.justificativa); ids.push(r.p.parcela_id); eventos[r.fin.event_id] = true; });
    var avisos = [];
    return {
      avisos: avisos,
      resumo: { acao: 'desfazerBaixa', parcelas: ids },
      impactos: { acao: 'desfazerBaixa', parcela_id: p.parcela_id, lancamento: nomeDoLancamento_(tx, alvo.fin), tipo: alvo.fin.tipo, data_pagamento: p.data_pagamento, valor_pago: p.valor_pago, encontro: retidas.map(function (r) { return { parcela_id: r.p.parcela_id, descricao: nomeDoLancamento_(tx, r.fin), valor: r.p.valor }; }) },
      derivados: { eventos: Object.keys(eventos) },
      resposta: function (t) { return respostaParcelas_(t, ids); },
    };
  }

  /**
   * `parcela.desdobrar` (03b, seção 11; desenho-base 16.11): dados {parcela_id, parcelas: [{data_vencimento, valor?,
   * forma_pagamento?, documento?}], justificativa}. A parcela em aberto vira CANCELADA e nascem as novas (em aberto, com o
   * número dela e `parcela_origem_id`), que somam o mesmo (valor vazio = divisão igual do que falta: FinancialService).
   * O recebimento da venda com dedução descontada pelo comprador e a própria dedução não se desdobram (o encontro de contas
   * é pelo vencimento).
   */
  function tratadorDesdobrar_(tx) {
    var d = tx.dados || {};
    var col = Validation.coletor();
    if (vazio_(d.parcela_id)) return { erros: [det_('CAMPO_OBRIGATORIO', 'parcela_id', 'Escolha a parcela.')] };
    if (vazio_(d.justificativa)) col.erro(det_('CAMPO_OBRIGATORIO', 'justificativa', 'Diga por que a parcela está sendo dividida ou remarcada.'));
    var alvo = parcelaQueVale_(tx, d.parcela_id);
    var p = alvo.p;
    var quem = quemParcela_(tx, alvo) + ': ';
    if (p.status !== 'ABERTA') col.erro(det_('PARCELA_JA_PAGA', 'parcela_id', quem + 'já está paga; só a parcela em aberto se divide.'));
    if (alvo.fin.retida_pelo_comprador === true || retidasDoRecebimento_(tx, alvo.fin, p).length) col.erro(det_('PARCELA_RETIDA', 'parcela_id', quem + 'tem dedução descontada pelo comprador no mesmo vencimento (encontro de contas): não se divide.'));
    else if (!tituloLivre_(tx, alvo.fin, alvo.ev)) col.erro(det_('TITULO_EM_PARTES_IGUAIS', 'parcela_id', quem + EM_PARTES_IGUAIS));
    var lista = Array.isArray(d.parcelas) ? d.parcelas : [];
    // Em N parcelas iguais (a folha "Dividir" da tela): os vencimentos vêm do servidor (financeiro.vencimentos; o aparelho não
    // soma dias), e o valor de cada uma, da divisão igual (FinancialService.resolverParcelas).
    if (!lista.length && !vazio_(d.quantas)) lista = FinancialService.vencimentos({ primeiro: d.primeiro, quantas: d.quantas, intervalo: vazio_(d.intervalo) ? 'MES' : d.intervalo }).datas.map(function (dt) { return { data_vencimento: dt, forma_pagamento: nulo_(d.forma_pagamento) }; });
    lista.forEach(function (x, i) { if (x && typeof x === 'object' && !vazio_(x.forma_pagamento)) conferirForma_(tx, col, x.forma_pagamento, 'Parcela ' + (i + 1) + ': '); });
    var novas = FinancialService.resolverParcelas(p.valor, lista, col, { campo: 'parcelas', rotulo: 'a parcela', pagamento: 'será dividida' });
    if (novas && novas.length === 1 && novas[0].data_vencimento === p.data_vencimento) col.erro(det_('VALOR_IGUAL', 'parcelas', quem + 'a parcela nova é igual à de hoje (o mesmo valor e o mesmo vencimento): mude o vencimento ou divida em mais de uma.'));
    // O recebimento remarcado para o dia de uma dedução descontada pelo comprador (o encontro de contas é pelo vencimento: um
    // recebimento só nesse dia; revisão da Fase 4, rodada 1, achado 4).
    var diasRetidos = diasComRetida_(tx, alvo.fin);
    (novas || []).forEach(function (n) {
      if (diasRetidos[n.data_vencimento] && !col.erros.some(function (e) { return e.codigo === 'RETENCAO_EM_DOIS_RECEBIMENTOS'; })) col.erro(det_('RETENCAO_EM_DOIS_RECEBIMENTOS', 'parcelas', quem + 'o vencimento novo (' + br_(n.data_vencimento) + ') é o dia de outro recebimento da venda, em que o comprador desconta uma dedução (encontro de contas): o desconto sai de um recebimento só. Escolha outro dia.'));
    });
    var outras = tx.repo.por('PARCELAS', 'financial_id', p.financial_id).length;
    if (novas && outras - 1 + novas.length > FinancialService.MAX_PARCELAS) col.erro(det_('PARCELAS_DEMAIS', 'parcelas', 'Um lançamento aceita até ' + FinancialService.MAX_PARCELAS + ' parcelas.'));
    if (col.temErros() || !novas) return { erros: col.erros };
    AuditService.alteracao(tx, 'PARCELAS', p.parcela_id, { status: 'CANCELADA' }, d.justificativa);
    var ids = [p.parcela_id];
    var criadas = novas.map(function (n) {
      var id = tx.novoId();
      AuditService.criacao(tx, 'PARCELAS', id, { financial_id: p.financial_id, parcela_num: p.parcela_num, data_vencimento: n.data_vencimento, valor: n.valor, status: 'ABERTA', forma_pagamento: nulo_(n.forma_pagamento) || nulo_(p.forma_pagamento), parcela_origem_id: p.parcela_id, documento: nulo_(n.documento) || nulo_(p.documento) }, d.justificativa);
      ids.push(id);
      return { parcela_id: id, data_vencimento: n.data_vencimento, valor: n.valor };
    });
    return {
      avisos: [],
      resumo: { acao: 'desdobrar', parcelas: ids },
      impactos: { acao: 'desdobrar', parcela_id: p.parcela_id, lancamento: nomeDoLancamento_(tx, alvo.fin), valor: p.valor, data_vencimento: p.data_vencimento, novas: criadas },
      derivados: { eventos: [alvo.fin.event_id] },
      resposta: function (t) { return respostaParcelas_(t, ids); },
    };
  }

  function comandoBaixar(pedido) {
    return comando_('parcela.baixar', pedido, tratadorBaixar_, function (tx, op) { return respostaParcelas_(tx, (op.resumo || {}).parcelas); });
  }
  function comandoDesfazerBaixa(pedido) {
    return comando_('parcela.desfazerBaixa', pedido, tratadorDesfazer_, function (tx, op) { return respostaParcelas_(tx, (op.resumo || {}).parcelas); });
  }
  function comandoDesdobrar(pedido) {
    return comando_('parcela.desdobrar', pedido, tratadorDesdobrar_, function (tx, op) { return respostaParcelas_(tx, (op.resumo || {}).parcelas); });
  }
  var COMANDOS = { baixar: comandoBaixar, desfazerBaixa: comandoDesfazerBaixa, desdobrar: comandoDesdobrar };
  /** A prévia (rota extra `parcela.simular`): pedido.acao = baixar | desfazerBaixa | desdobrar; o mesmo tratador, sem gravar. */
  function simular(ctx, pedido) {
    var p = pedido || {};
    if (!COMANDOS[p.acao]) throw Validation.erro('VALIDATION', 'Escolha o que simular: baixar, desfazer a baixa ou dividir a parcela.', [det_('VALOR_FORA_DA_LISTA', 'acao', 'Ação desconhecida.')]);
    var c = COMANDOS[p.acao]({ dados: p.dados, avisosAceitos: p.avisosAceitos, idempotencyKey: 'simulacao' });
    c.modo = 'SIMULAR';
    return UnitOfWork.run(ctx, c);
  }
  function baixar(ctx, pedido) { return UnitOfWork.run(ctx, comandoBaixar(pedido)); }
  function desfazerBaixa(ctx, pedido) { return UnitOfWork.run(ctx, comandoDesfazerBaixa(pedido)); }
  function desdobrar(ctx, pedido) { return UnitOfWork.run(ctx, comandoDesdobrar(pedido)); }

  // ------------------------------------------------------------------ períodos ----
  function fimDoMes_(d) {
    return Utils.somaDias(Utils.somaMeses(d.slice(0, 7) + '-01', 1), -1);
  }
  /** O dia da semana (0 = segunda … 6 = domingo) de uma data yyyy-MM-dd. */
  function diaDaSemana_(d) {
    var w = new Date(Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)))).getUTCDay();
    return (w + 6) % 7;
  }
  function inicioDaSemana_(d) { return Utils.somaDias(d, -diaDaSemana_(d)); }
  function rotuloPeriodo_(agrupar, ini, fim) {
    if (agrupar === 'DIA') return br_(ini);
    if (agrupar === 'MES') return MESES[Number(ini.slice(5, 7)) - 1] + '/' + ini.slice(0, 4);
    return br_(ini).slice(0, 5) + ' a ' + br_(fim).slice(0, 5);
  }
  /** Os períodos de `de` a `ate` (inclusivos), cortados nas pontas: [{inicio, fim, rotulo}]. */
  function periodos(de, ate, agrupar) {
    var out = [];
    var ini = de;
    for (var guarda = 0; ini <= ate && guarda <= MAX_PERIODOS; guarda++) {
      var fim = agrupar === 'DIA' ? ini : agrupar === 'SEMANA' ? Utils.somaDias(inicioDaSemana_(ini), 6) : fimDoMes_(ini);
      if (fim > ate) fim = ate;
      out.push({ inicio: ini, fim: fim, rotulo: rotuloPeriodo_(agrupar, ini, fim) });
      ini = Utils.somaDias(fim, 1);
    }
    return out;
  }
  /** O período padrão em volta de D: 12 meses (5 antes, 6 depois), 13 semanas (4 antes, 8 depois) ou 30 dias (6 antes). */
  function padrao_(D, agrupar) {
    if (agrupar === 'DIA') return { de: Utils.somaDias(D, -6), ate: Utils.somaDias(D, 23) };
    if (agrupar === 'SEMANA') { var s = inicioDaSemana_(D); return { de: Utils.somaDias(s, -28), ate: Utils.somaDias(s, 62) }; }
    var m0 = D.slice(0, 7) + '-01';
    return { de: mesDeslocado_(m0, -5), ate: fimDoMes_(mesDeslocado_(m0, 6)) };
  }
  /** O primeiro dia do mês `n` meses depois (ou antes, com n negativo) do mês de `m0` (yyyy-MM-01). */
  function mesDeslocado_(m0, n) {
    var mo = Number(m0.slice(5, 7)) - 1 + n;
    var y = Number(m0.slice(0, 4)) + Math.floor(mo / 12);
    mo = ((mo % 12) + 12) % 12;
    return String(y) + '-' + (mo < 9 ? '0' : '') + String(mo + 1) + '-01';
  }

  // ------------------------------------------------------------------ fluxo de caixa ----
  /** O saldo inicial informado pelo dono (a observação): {valor (centavos), data (o começo do dia)} ou null. */
  function saldoInicial_(params) {
    var v = params.caixa_saldo_inicial;
    var d = params.caixa_saldo_inicial_data;
    if (typeof v !== 'number' || !isFinite(v) || vazio_(d) || !Utils.dataValida(d)) return null;
    return { valor: Math.round(v * 100), data: d };
  }
  /**
   * Os movimentos em D: o realizado (cada parcela paga até D, pelo valor pago e na data do pagamento) e o previsto (cada
   * parcela em aberto em D, pelo nominal e no vencimento). {pagos: [{data, valor, tipo}], abertos: [{data, valor, tipo}]}.
   * `propriedade` (opcional): só os lançamentos com essa propriedade gravada (o filtro Pr do relatório 16 e do painel, item 14:
   * a propriedade do lançamento, como no recorte de Conciliacao).
   */
  function movimentosEm_(tx, D, propriedade) {
    var pagos = [];
    var abertos = [];
    lancamentosAte_(tx, D).forEach(function (fin) {
      if (!vazio_(propriedade) && fin.property_id !== propriedade) return;
      parcelasEm(tx, fin, D).forEach(function (x) {
        if (x.paga) pagos.push({ data: x.p.data_pagamento, valor: x.p.valor_pago || 0, tipo: fin.tipo });
        else abertos.push({ data: x.p.data_vencimento, valor: x.p.valor || 0, tipo: fin.tipo });
      });
    });
    return { pagos: pagos, abertos: abertos };
  }
  function somar_(lista, de, ate) {
    var o = { entradas: 0, saidas: 0, liquido: 0 };
    lista.forEach(function (x) {
      if ((de !== null && x.data < de) || (ate !== null && x.data > ate)) return;
      if (x.tipo === 'RECEITA') o.entradas += x.valor; else o.saidas += x.valor;
    });
    o.liquido = o.entradas - o.saidas;
    return o;
  }
  /**
   * O saldo inicial informado que existe em D: a observação é um fato da data dela (o começo do dia `caixa_saldo_inicial_data`)
   * e, numa D anterior à véspera dela, não existe (nem o valor, nem a data). null sem ela.
   */
  function saldoInicialEm_(params, D) {
    var si = saldoInicial_(params);
    return si && Utils.somaDias(si.data, -1) > D ? null : si;
  }
  /** O saldo realizado no fim do dia d (o saldo inicial mais os pagamentos desde ele), ou null antes da véspera do saldo inicial. */
  function saldoRealizado_(si, mv, d) {
    if (!si || d < Utils.somaDias(si.data, -1)) return null;
    return si.valor + somar_(mv.pagos, si.data, d).liquido;
  }
  /**
   * O saldo de caixa realizado no fim do dia D, como em D (o saldo inicial informado que existe em D mais os pagamentos até D): a
   * mesma conta do fluxo; null sem o saldo inicial em D. A trava compara o de antes e o de depois do comando nos meses fechados.
   */
  function saldoEm(tx, D) {
    var si = saldoInicialEm_(Config.parametros(tx.repo), D);
    return si ? saldoRealizado_(si, movimentosEm_(tx, D), D) : null;
  }
  /** As parcelas em aberto em D que vencem de D em diante (o previsto; as vencidas antes de D ficam à parte). */
  function previstosDesde_(mv, D) {
    return mv.abertos.filter(function (x) { return x.data >= D; });
  }
  /** O líquido dos títulos em aberto em D vencidos antes de D (a receber − a pagar): devidos em D na projeção. */
  function vencidosLiquido_(mv, D) {
    return somar_(mv.abertos.filter(function (x) { return x.data < D; }), null, null).liquido;
  }
  /**
   * O saldo projetado no fim do dia d ≥ D: o de D mais os vencidos em aberto (devidos em D: o que está atrasado ainda tem de ser
   * pago ou recebido; 07, seção 2.1 — o previsto são as parcelas abertas, as vencidas também; revisão da Fase 4, rodada 1, achado
   * 15) mais o previsto que vence até d — a mesma conta no fluxo e no alerta.
   */
  function saldoProjetado_(saldoD, previstos, D, d, vencidos) {
    return saldoD === null ? null : saldoD + (vencidos || 0) + somar_(previstos, D, d).liquido;
  }
  /**
   * O saldo de caixa projetado de D em diante (Fase 4, E4.7; o alerta SALDO_PROJETADO_NEGATIVO): o saldo em D e, a cada dia
   * de vencimento de uma parcela em aberto, o saldo projetado no fim dele — a mesma conta do "saldo no fim" dos períodos
   * futuros do fluxo de caixa (`fluxo`). null sem o saldo inicial informado em D. {data, saldo, dias: [{data, saldo}],
   * primeiro_negativo: {data, saldo} | null, menor: {data, saldo}}.
   */
  function projecao(tx, D) {
    var si = saldoInicialEm_(Config.parametros(tx.repo), D);
    if (!si) return null;
    var mv = movimentosEm_(tx, D);
    var saldoD = saldoRealizado_(si, mv, D);
    var previstos = previstosDesde_(mv, D);
    var venc = vencidosLiquido_(mv, D);
    var datas = Utils.unicos(previstos.map(function (x) { return x.data; }).filter(function (d) { return d > D; })).sort();
    var dias = datas.map(function (d) { return { data: d, saldo: saldoProjetado_(saldoD, previstos, D, d, venc) }; });
    // Em D, o saldo de hoje com os vencidos em aberto e o que vence hoje (o fim do dia D projetado).
    var todos = [{ data: D, saldo: saldoProjetado_(saldoD, previstos, D, D, venc) }].concat(dias);
    var negativo = todos.filter(function (x) { return x.saldo < 0; })[0] || null;
    var menor = todos.reduce(function (m, x) { return x.saldo < m.saldo ? x : m; }, todos[0]);
    return { data: D, saldo: saldoD, vencidos: venc, dias: dias, primeiro_negativo: negativo ? { data: negativo.data, saldo: negativo.saldo } : null, menor: { data: menor.data, saldo: menor.saldo } };
  }
  /**
   * O fluxo de caixa em D (07, seção 2.1): de cada período, o realizado (os pagamentos até D) e o previsto (as parcelas em
   * aberto em D que vencem no período, a partir de D; as vencidas antes de D ficam à parte, em "vencidos"), e o saldo no fim
   * do período — o realizado até o fim dele (no passado) ou o de D mais o previsto até o fim dele (no futuro), a partir do saldo
   * inicial informado. dados: {data (D; padrão hoje), de, ate, agrupar (DIA|SEMANA|MES; padrão MES), property_id? (só os
   * lançamentos da propriedade: o saldo de caixa é da fazenda inteira e fica vazio, FILTRO_NAO_APLICAVEL)}. Cada período traz
   * também os vencidos dele (as parcelas em aberto em D que venceram nele, antes de D: o que devia ter entrado ou saído e não
   * entrou nem saiu) e o líquido acumulado desde o início (Fase 5, relatório 16, Fluxo financeiro: a mesma conta, por mês);
   * `vencidos_antes` são os vencidos em aberto em D com vencimento antes de `de` (os do período mais estes = `vencidos`).
   */
  function fluxo(tx, dados) {
    var o = dados || {};
    var D = vazio_(o.data) ? tx.hoje : o.data;
    if (typeof D !== 'string' || !Utils.dataValida(D)) throw validacao_('Informe a data de referência como uma data válida (aaaa-mm-dd).', 'data');
    if (!vazio_(tx.hoje) && D > tx.hoje) throw validacao_('O fluxo de caixa é pedido até hoje: escolha hoje ou uma data passada (o previsto já mostra o que vem depois).', 'data', 'DATA_FUTURA');
    var agrupar = vazio_(o.agrupar) ? 'MES' : o.agrupar;
    if (AGRUPAMENTOS.indexOf(agrupar) < 0) throw validacao_('Agrupe por dia, semana ou mês.', 'agrupar', 'VALOR_FORA_DA_LISTA');
    var pd = padrao_(D, agrupar);
    var de = vazio_(o.de) ? pd.de : o.de;
    var ate = vazio_(o.ate) ? pd.ate : o.ate;
    ['de', 'ate'].forEach(function (k) { var v = k === 'de' ? de : ate; if (typeof v !== 'string' || !Utils.dataValida(v)) throw validacao_('Informe "' + (k === 'de' ? 'de' : 'até') + '" como uma data válida (aaaa-mm-dd).', k); });
    if (de > ate) throw validacao_('O início do período (' + br_(de) + ') é depois do fim (' + br_(ate) + ').', 'de', 'PERIODO_INVERTIDO');
    var lista = periodos(de, ate, agrupar);
    if (lista.length > MAX_PERIODOS) throw validacao_('Período longo demais para o agrupamento: até ' + MAX_PERIODOS + ' linhas. Agrupe por semana ou por mês.', 'ate', 'VALOR_FORA_DA_FAIXA');
    var params = Config.parametros(tx.repo);
    var prop = vazio_(o.property_id) ? null : o.property_id;
    if (prop !== null && tx.repo.carregada('PROPRIEDADES') && !tx.repo.porId('PROPRIEDADES', prop)) throw Validation.erro('NOT_FOUND', 'Propriedade não encontrada. Atualize a tela e tente de novo.');
    var mv = movimentosEm_(tx, D, prop);
    // O saldo de caixa é da fazenda inteira: com a propriedade no filtro, o movimento é o dela e o saldo fica vazio.
    var si = prop === null ? saldoInicialEm_(params, D) : null;
    var vespera = si ? Utils.somaDias(si.data, -1) : null;
    function saldoRealizado(d) { return saldoRealizado_(si, mv, d); }
    var saldoD = saldoRealizado(D);
    var previstos = previstosDesde_(mv, D);
    var abertosVencidos = mv.abertos.filter(function (x) { return x.data < D; });
    var vencidos = somar_(abertosVencidos, null, null);
    var acumulado = 0;
    var periodosOut = lista.map(function (pp) {
      var realizado = somar_(mv.pagos, pp.inicio, pp.fim < D ? pp.fim : D);
      if (pp.inicio > D) realizado = { entradas: 0, saidas: 0, liquido: 0 };
      var previsto = somar_(previstos, pp.inicio, pp.fim);
      var venc = somar_(abertosVencidos, pp.inicio, pp.fim);
      var saldoFim = pp.fim < D ? saldoRealizado(pp.fim) : saldoProjetado_(saldoD, previstos, D, pp.fim, vencidos.liquido);
      acumulado += realizado.liquido + previsto.liquido;
      return {
        inicio: pp.inicio, fim: pp.fim, rotulo: pp.rotulo, situacao: pp.fim < D ? 'PASSADO' : pp.inicio > D ? 'FUTURO' : 'ATUAL',
        realizado: realizado, previsto: previsto, vencidos: { a_receber: venc.entradas, a_pagar: venc.saidas },
        liquido: realizado.liquido + previsto.liquido, acumulado: acumulado, saldo_fim: saldoFim,
      };
    });
    var antes = somar_(abertosVencidos, null, Utils.somaDias(de, -1));
    var semSaldo = prop !== null ? 'O saldo de caixa é da fazenda inteira: com a propriedade no filtro, o fluxo mostra só o movimento dela.'
      : si ? null : 'Sem o saldo de caixa inicial informado até esta data (o valor e a data, nas configurações), o fluxo mostra o movimento, sem o saldo.';
    return {
      data: D, de: de, ate: ate, agrupar: agrupar, property_id: prop,
      saldo_inicial: si,
      // O movimento lançado com data anterior à do saldo informado: muda com o pagamento retroativo; o saldo observado, nunca.
      movimento_antes_do_saldo: si ? somar_(mv.pagos, null, vespera).liquido : null,
      saldo: saldoD === null ? { valor: null, motivo: prop !== null ? 'FILTRO_NAO_APLICAVEL' : 'DADOS_INSUFICIENTES', mensagem: semSaldo } : { valor: saldoD, motivo: null, mensagem: null },
      realizado: somar_(mv.pagos, de, ate < D ? ate : D),
      previsto: somar_(previstos, de, ate),
      vencidos: { a_receber: vencidos.entradas, a_pagar: vencidos.saidas },
      vencidos_antes: { a_receber: antes.entradas, a_pagar: antes.saidas },
      periodos: periodosOut,
    };
  }
  /** Consulta `financeiro.fluxoCaixa` (rota canônica; 08, seção 3, "Financeiro: fluxo e resultado"). */
  function consultaFluxo(dados) {
    var o = dados || {};
    return { rota: 'financeiro.fluxoCaixa', dados: o, reads: leituras(), acessoCru: true, tratador: function (tx) { return fluxo(tx, o); } };
  }
  function fluxoCaixa(ctx, dados) {
    return UnitOfWork.read(ctx, consultaFluxo(dados));
  }

  // ------------------------------------------------------------------ títulos ----
  /**
   * Os títulos a pagar e a receber em D (rota extra `financeiro.titulos`; 08, seção 3, "Financeiro: parcelas"): as parcelas em
   * aberto em D (todas, as vencidas antes de D ou as que vencem de D em diante) ou as pagas no período (`PAGOS`), com o
   * lançamento, o parceiro, os dias de atraso em D, o encontro de contas da venda (as deduções retidas e o depósito esperado)
   * e, só quando D é hoje, o que dá para fazer (baixar, desfazer, dividir). dados: {data (padrão hoje), situacao (ABERTOS |
   * VENCIDOS | A_VENCER | PAGOS; padrão ABERTOS), tipo (RECEITA | DESPESA), de, ate (o vencimento, ou o pagamento em PAGOS),
   * partner_id, busca}.
   */
  function titulos(tx, dados) {
    var o = dados || {};
    var D = vazio_(o.data) ? tx.hoje : o.data;
    if (typeof D !== 'string' || !Utils.dataValida(D)) throw validacao_('Informe a data de referência como uma data válida (aaaa-mm-dd).', 'data');
    if (!vazio_(tx.hoje) && D > tx.hoje) throw validacao_('Os títulos são pedidos até hoje: escolha hoje ou uma data passada.', 'data', 'DATA_FUTURA');
    var situacao = vazio_(o.situacao) ? 'ABERTOS' : o.situacao;
    if (SITUACOES_TITULOS.indexOf(situacao) < 0) throw validacao_('Escolha entre em aberto, vencidos, a vencer e pagos.', 'situacao', 'VALOR_FORA_DA_LISTA');
    if (!vazio_(o.tipo) && o.tipo !== 'RECEITA' && o.tipo !== 'DESPESA') throw validacao_('Escolha a receber ou a pagar.', 'tipo', 'VALOR_FORA_DA_LISTA');
    ['de', 'ate'].forEach(function (k) { if (!vazio_(o[k]) && (typeof o[k] !== 'string' || !Utils.dataValida(o[k]))) throw validacao_('Informe "' + (k === 'de' ? 'de' : 'até') + '" como uma data válida (aaaa-mm-dd).', k); });
    if (!vazio_(o.de) && !vazio_(o.ate) && o.de > o.ate) throw validacao_('O início (' + br_(o.de) + ') é depois do fim (' + br_(o.ate) + ').', 'de', 'PERIODO_INVERTIDO');
    var hoje = D === tx.hoje;
    var busca = vazio_(o.busca) ? null : Utils.normalizarTexto(String(o.busca));
    var itens = [];
    var totais = { a_receber: 0, a_pagar: 0, vencido_receber: 0, vencido_pagar: 0, recebido: 0, pago: 0 };
    lancamentosAte_(tx, D).forEach(function (fin) {
      if (!vazio_(o.tipo) && fin.tipo !== o.tipo) return;
      if (!vazio_(o.partner_id) && fin.partner_id !== o.partner_id) return;
      var conta = tx.repo.porId('PLANO_CONTAS', fin.conta_id) || {};
      var ev = tx.repo.porId('EVENTOS', fin.event_id) || {};
      var nome = nomeDoLancamento_(tx, fin);
      if (busca !== null) {
        var texto = [nome, fin.documento || '', conta.nome || ''].join(' ');
        if (Utils.normalizarTexto(texto).indexOf(busca) < 0) return;
      }
      var parceiro = vazio_(fin.partner_id) ? null : (tx.repo.porId('PARCEIROS', fin.partner_id) || {}).nome || null;
      var todas = parcelasEm(tx, fin, D);
      todas.forEach(function (x) {
        var p = x.p;
        var vencida = !x.paga && p.data_vencimento < D;
        var receita = fin.tipo === 'RECEITA';
        // Os totais são os do filtro que a tela mostra (revisão da Fase 4, rodada 1, achado 14): o tipo, o parceiro, a busca e o
        // período — pelo vencimento a parcela em aberto, pelo pagamento a paga; a situação escolhe só a lista.
        var refT = x.paga ? p.data_pagamento : p.data_vencimento;
        var noPeriodo = (vazio_(o.de) || refT >= o.de) && (vazio_(o.ate) || refT <= o.ate);
        if (noPeriodo && x.paga) { if (receita) totais.recebido += p.valor_pago || 0; else totais.pago += p.valor_pago || 0; }
        else if (noPeriodo) { if (receita) totais.a_receber += p.valor; else totais.a_pagar += p.valor; if (vencida) { if (receita) totais.vencido_receber += p.valor; else totais.vencido_pagar += p.valor; } }
        var quer = situacao === 'PAGOS' ? x.paga : !x.paga && (situacao === 'ABERTOS' || (situacao === 'VENCIDOS' ? vencida : !vencida));
        if (!quer) return;
        var ref = situacao === 'PAGOS' ? p.data_pagamento : p.data_vencimento;
        if ((!vazio_(o.de) && ref < o.de) || (!vazio_(o.ate) && ref > o.ate)) return;
        var retidas = retidasDoRecebimento_(tx, fin, p).filter(function (r) { return parcelasEm(tx, r.fin, D).some(function (y) { return y.p.parcela_id === r.p.parcela_id; }); });
        var retido = retidas.reduce(function (s, r) { return s + r.p.valor; }, 0);
        var item = {
          parcela_id: p.parcela_id, financial_id: fin.financial_id, event_id: fin.event_id, event_type: ev.event_type || null, lancamento: nome,
          conta_nome: conta.nome || null, natureza: fin.natureza, tipo: fin.tipo, parceiro: parceiro, partner_id: nulo_(fin.partner_id),
          parcela_num: p.parcela_num, parcelas_do_lancamento: todas.length, data_vencimento: p.data_vencimento, valor: p.valor,
          situacao: x.paga ? (receita ? 'RECEBIDA' : 'PAGA') : vencida ? 'VENCIDA' : p.data_vencimento === D ? 'VENCE_HOJE' : 'A_VENCER',
          dias_atraso: vencida ? Utils.diffDias(p.data_vencimento, D) : 0,
          data_pagamento: x.paga ? p.data_pagamento : null, valor_pago: x.paga ? p.valor_pago : null, juros_multa: x.paga ? nulo_(p.juros_multa) : null,
          // A forma da parcela em aberto em D não vem: a baixa posterior a regrava (a forma do pagamento é a da parcela paga).
          desconto: x.paga ? nulo_(p.desconto) : null, forma_pagamento: x.paga ? nulo_(p.forma_pagamento) : null, documento: nulo_(p.documento),
          retida_pelo_comprador: fin.retida_pelo_comprador === true,
          deducoes_retidas: retido || null, deposito_esperado: retido ? p.valor - retido : null,
        };
        if (hoje) item.acoes = acoes_(tx, fin, ev, x.paga, retidas.length > 0);
        itens.push(item);
      });
    });
    itens.sort(function (a, b) {
      var x = situacao === 'PAGOS' ? b.data_pagamento : a.data_vencimento;
      var y = situacao === 'PAGOS' ? a.data_pagamento : b.data_vencimento;
      return x < y ? -1 : x > y ? 1 : a.lancamento < b.lancamento ? -1 : a.lancamento > b.lancamento ? 1 : a.parcela_num - b.parcela_num || (a.parcela_id < b.parcela_id ? -1 : 1);
    });
    var soma = function (tipo) { return itens.filter(function (i) { return i.tipo === tipo; }).reduce(function (s, i) { return s + (situacao === 'PAGOS' ? i.valor_pago || 0 : i.valor); }, 0); };
    return { data: D, hoje: hoje, situacao: situacao, totais: totais, total: itens.length, soma_receitas: soma('RECEITA'), soma_despesas: soma('DESPESA'), itens: itens };
  }
  /**
   * O que dá para fazer hoje com a parcela (a mesma conta na lista de títulos e no detalhe do lançamento; revisão da Fase 4, rodada
   * 1, achado 13 — a tela não decide): {baixar, desfazer, dividir, parcial, motivo}. A dedução descontada pelo comprador vai com o
   * recebimento; o recebimento com dedução retida no mesmo vencimento se baixa inteiro e não se divide (o encontro de contas); a
   * baixa em parte e a divisão, só no título que se divide (FinancialService.tituloLivre).
   */
  function acoes_(tx, fin, ev, paga, comRetida) {
    var retida = fin.retida_pelo_comprador === true;
    var livre = tituloLivre_(tx, fin, ev);
    var divide = !paga && !retida && !comRetida && livre;
    return {
      baixar: !paga && !retida, desfazer: paga && !retida, dividir: divide, parcial: divide,
      motivo: retida ? 'Descontada pelo comprador: é quitada junto com o recebimento da venda.'
        : !paga && comRetida ? 'Tem dedução descontada pelo comprador no mesmo vencimento (encontro de contas): o recebimento é baixado inteiro e não se divide.'
          : !paga && !livre ? 'Lançamento em parcelas iguais: a baixa é da parcela inteira; para mudar as parcelas, corrija o lançamento de origem.' : null,
    };
  }
  /** As ações de hoje de uma parcela que vale (`p`, a linha) do lançamento `fin` (o detalhe do lançamento: `financeiro.lancamento`). */
  function acoesDaParcela(tx, fin, p) {
    if (!p || p.status === 'CANCELADA') return null;
    var ev = tx.repo.porId('EVENTOS', fin.event_id) || (tx.cru ? tx.cru.cruPorId('EVENTOS', fin.event_id) : null) || {};
    return acoes_(tx, fin, ev, p.status === 'LIQUIDADA', p.status !== 'LIQUIDADA' && retidasDoRecebimento_(tx, fin, p).length > 0);
  }
  /** Consulta `financeiro.titulos` (rota extra; CONTRATOS, seção 56). */
  function consultaTitulos(dados) {
    var o = dados || {};
    return { rota: 'financeiro.titulos', dados: o, reads: leituras(), acessoCru: true, tratador: function (tx) { return titulos(tx, o); } };
  }
  function listarTitulos(ctx, dados) {
    return UnitOfWork.read(ctx, consultaTitulos(dados));
  }

  // ------------------------------------------------------------------ alertas financeiros ----
  /** Os códigos dos alertas financeiros (Fase 4, E4.7), na ordem em que aparecem. */
  var ALERTAS = ['PARCELA_VENCIDA', 'PARCELA_A_VENCER', 'SALDO_PROJETADO_NEGATIVO', 'RATEIO_DESATUALIZADO', 'LANCAMENTO_SEM_CONTA'];
  /** Quantos itens cada alerta lista (o painel mostra só a frase; o Financeiro, os itens). */
  var MAX_ITENS_ALERTA = 50;
  /**
   * A frase dos itens que o alerta não traz (revisão da Fase 4, rodada 3, achado 8): com mais de MAX_ITENS_ALERTA, a tela mostra os
   * primeiros e diz quantos são e onde estão os outros; null quando vêm todos.
   */
  function notaDosItens_(n, onde) {
    return n > MAX_ITENS_ALERTA ? 'Mostrando os ' + MAX_ITENS_ALERTA + ' primeiros de ' + n + ' (e mais ' + (n - MAX_ITENS_ALERTA) + '): ' + onde + '.' : null;
  }
  /** As abas dos alertas financeiros: os títulos, o caixa, os rateios (a base refeita lê a linha do tempo) e o plano de contas. */
  function leiturasAlertas() {
    return Utils.unicos(leituras().concat(['RATEIOS', 'ALOCACOES_FINANCEIRAS', 'EVENTO_ANIMAIS'], AnimalService.leituras(), Rateio.leituras()));
  }
  function partesValor_(pagar, receber) {
    var p = [];
    if (pagar) p.push(reais_(pagar) + ' a pagar');
    if (receber) p.push(reais_(receber) + ' a receber');
    return p.join(' e ');
  }
  function itemTitulo_(x) {
    return {
      parcela_id: x.parcela_id, financial_id: x.financial_id, event_id: x.event_id, lancamento: x.lancamento, conta_nome: x.conta_nome, tipo: x.tipo,
      parceiro: x.parceiro, parcela_num: x.parcela_num, parcelas_do_lancamento: x.parcelas_do_lancamento, data_vencimento: x.data_vencimento,
      valor: x.valor, dias_atraso: x.dias_atraso, deposito_esperado: x.deposito_esperado,
    };
  }
  /**
   * Um alerta dos títulos em D (vencidos ou a vencer até `ate`): os itens são os da lista de títulos (`titulos`, a mesma conta da
   * aba "A pagar e a receber"), sem as deduções descontadas pelo comprador — elas são quitadas junto com o recebimento da venda
   * (o encontro de contas) e não se pagam sozinhas.
   */
  function alertaTitulos_(tx, D, situacao, ate) {
    var r = titulos(tx, ate ? { data: D, situacao: situacao, ate: ate } : { data: D, situacao: situacao });
    var itens = r.itens.filter(function (x) { return !x.retida_pelo_comprador; });
    if (!itens.length) return null;
    var pagar = itens.filter(function (x) { return x.tipo === 'DESPESA'; }).reduce(function (s, x) { return s + x.valor; }, 0);
    var receber = itens.filter(function (x) { return x.tipo === 'RECEITA'; }).reduce(function (s, x) { return s + x.valor; }, 0);
    var n = itens.length;
    var primeiro = itens.reduce(function (m, x) { return x.data_vencimento < m ? x.data_vencimento : m; }, itens[0].data_vencimento);
    var mensagem = situacao === 'VENCIDOS'
      ? n + (n === 1 ? ' título vencido e em aberto' : ' títulos vencidos e em aberto') + ': ' + partesValor_(pagar, receber) + '. ' + (n === 1 ? 'Venceu' : 'O mais antigo venceu') + ' em ' + br_(primeiro) + '. Dê a baixa no que já foi pago ou recebido.'
      : n + (n === 1 ? ' título vence' : ' títulos vencem') + ' até ' + br_(ate) + ' (' + (Utils.diffDias(D, ate) === 1 ? 'amanhã' : 'nos próximos ' + Utils.diffDias(D, ate) + ' dias') + '): ' + partesValor_(pagar, receber) + '.';
    return {
      codigo: situacao === 'VENCIDOS' ? 'PARCELA_VENCIDA' : 'PARCELA_A_VENCER', nivel: 'AVISO', mensagem: mensagem, n: n,
      ids: itens.map(function (x) { return x.parcela_id; }), entidade: 'PARCELAS', grupo: 'FINANCEIRO', rota: 'financeiro/alertas',
      a_pagar: pagar, a_receber: receber, ate: ate || null, itens: itens.slice(0, MAX_ITENS_ALERTA).map(itemTitulo_),
      // Fase 5, E5.4: a data de referência da lista consolidada (o vencimento mais antigo dos vencidos, o mais próximo dos a vencer).
      data_referencia: primeiro,
      itens_mensagem: notaDosItens_(n, 'os outros estão em "A pagar e a receber"'),
    };
  }
  function nomeLanc_(tx, fin) {
    if (!vazio_(fin.descricao)) return fin.descricao;
    var c = vazio_(fin.conta_id) ? null : tx.repo.porId('PLANO_CONTAS', fin.conta_id);
    return c ? c.nome : 'Lançamento de ' + br_(fin.data_competencia);
  }
  /**
   * Os alertas financeiros de hoje (Fase 4, E4.7; desenho-base, seção 6, "Alertas": "parcela a vencer/vencida", "rateio
   * desatualizado"; a etapa acrescenta o saldo projetado negativo e o lançamento sem conta), calculados na leitura, na lista de
   * `alerta.listar` (o painel) e na aba Alertas do Financeiro. Cada um pela mesma conta da tela que o explica:
   * - PARCELA_VENCIDA e PARCELA_A_VENCER (até `alerta_parcela_a_vencer_dias`): os títulos em aberto (`titulos`);
   * - SALDO_PROJETADO_NEGATIVO: o saldo projetado pelas parcelas em aberto (`projecao`, a conta do fluxo de caixa); sem o saldo
   *   inicial informado e com algo a pagar de hoje em diante, vai para `nao_avaliados` (P9: sem dado, sem indicador);
   * - RATEIO_DESATUALIZADO: os rateios que valem com a base refeita hoje diferente da gravada (AuditService.basesDesatualizadas,
   *   a conta do alerta BASE_RATEIO da verificação);
   * - LANCAMENTO_SEM_CONTA: o lançamento que vale com a conta vazia ou fora do plano de contas (a linha da conta apagada ou o
   *   código mexido à mão na planilha; no resultado ele aparece em "Conta sem cadastro").
   * `L` é o leitor do AnimalService (o rateio refeito usa a linha do tempo). {alertas: [{codigo, nivel, mensagem, n, ids,
   * entidade, grupo: 'FINANCEIRO', rota, itens, …}], nao_avaliados: [{codigo, motivo, mensagem}]}.
   */
  function alertas(tx, L) {
    var out = { alertas: [], nao_avaliados: [] };
    var D = tx.hoje;
    if (vazio_(D) || !['FINANCEIRO', 'PARCELAS', 'EVENTOS', 'PLANO_CONTAS'].every(function (t) { return tx.repo.carregada(t); })) return out;
    var params = Config.parametros(tx.repo);
    var venc = alertaTitulos_(tx, D, 'VENCIDOS', null);
    if (venc) out.alertas.push(venc);
    var dias = typeof params.alerta_parcela_a_vencer_dias === 'number' ? params.alerta_parcela_a_vencer_dias : 7;
    if (dias > 0) {
      var prox = alertaTitulos_(tx, D, 'A_VENCER', Utils.somaDias(D, dias));
      if (prox) out.alertas.push(prox);
    }
    var pj = projecao(tx, D);
    // Sem o saldo inicial, o "não avaliado" só quando há o que pagar de hoje em diante (sem nada a pagar, não há o que projetar).
    if (!pj && previstosDesde_(movimentosEm_(tx, D), D).some(function (x) { return x.tipo === 'DESPESA'; })) out.nao_avaliados.push({ codigo: 'SALDO_PROJETADO_NEGATIVO', grupo: 'FINANCEIRO', motivo: 'DADOS_INSUFICIENTES', mensagem: 'Sem o saldo inicial do caixa informado (o valor e a data, nas configurações), o saldo projetado não é calculado.' });
    else if (pj && pj.primeiro_negativo) {
      var neg = pj.primeiro_negativo;
      out.alertas.push({
        codigo: 'SALDO_PROJETADO_NEGATIVO', nivel: 'AVISO', n: 1, ids: [], entidade: 'CAIXA', grupo: 'FINANCEIRO', rota: 'financeiro/fluxo',
        mensagem: (neg.data === D ? (pj.saldo < 0 ? 'O saldo de caixa hoje está negativo (' + reais_(pj.saldo) + ')' : 'O saldo de caixa fica negativo hoje (' + reais_(neg.saldo) + '), com as parcelas em aberto que vencem até hoje') : 'O saldo de caixa fica negativo em ' + br_(neg.data) + ' (' + reais_(neg.saldo) + '), pelas parcelas em aberto' + (pj.vencidos ? ', com as vencidas' : ''))
          + (pj.menor.data !== neg.data ? '; o menor saldo previsto é de ' + reais_(pj.menor.saldo) + ' em ' + br_(pj.menor.data) : '') + '. Veja o fluxo de caixa.',
        data: neg.data, saldo: neg.saldo, saldo_hoje: pj.saldo, menor: pj.menor,
      });
    }
    if (tx.repo.carregada('RATEIOS') && tx.repo.carregada('ALOCACOES_FINANCEIRAS')) {
      var porLanc = {};
      var ordem = [];
      AuditService.basesDesatualizadas(tx, L).forEach(function (a) {
        if (vazio_(a.financial_id)) return;
        if (!porLanc[a.financial_id]) { porLanc[a.financial_id] = { rateio_id: a.rateio_id, mensagens: [] }; ordem.push(a.financial_id); }
        porLanc[a.financial_id].mensagens.push(a.mensagem);
      });
      if (ordem.length) {
        var itens = ordem.map(function (fid) {
          var fin = tx.repo.porId('FINANCEIRO', fid) || { financial_id: fid };
          return { financial_id: fid, lancamento: nomeLanc_(tx, fin), data_competencia: nulo_(fin.data_competencia), valor: typeof fin.valor === 'number' ? fin.valor : null, rateio_id: porLanc[fid].rateio_id, mensagem: porLanc[fid].mensagens[0], mais: porLanc[fid].mensagens.length - 1 };
        });
        out.alertas.push({
          codigo: 'RATEIO_DESATUALIZADO', nivel: 'AVISO', n: ordem.length, ids: ordem, entidade: 'FINANCEIRO', grupo: 'FINANCEIRO', rota: 'financeiro/alertas',
          mensagem: ordem.length + (ordem.length === 1 ? ' lançamento com o rateio desatualizado' : ' lançamentos com o rateio desatualizado') + ': a base refeita hoje mudou (pesagem, entrada ou saída lançada depois). Rateie de novo por decisão do dono.',
          itens: itens.slice(0, MAX_ITENS_ALERTA),
          itens_mensagem: notaDosItens_(ordem.length, 'os outros estão na lista dos lançamentos'),
        });
      }
    }
    var semConta = tx.repo.vigentes('FINANCEIRO').filter(function (f) { return vazio_(f.conta_id) || !tx.repo.porId('PLANO_CONTAS', f.conta_id); });
    if (semConta.length) {
      out.alertas.push({
        codigo: 'LANCAMENTO_SEM_CONTA', nivel: 'ERRO', n: semConta.length, ids: semConta.map(function (f) { return f.financial_id; }), entidade: 'FINANCEIRO', grupo: 'FINANCEIRO', rota: 'financeiro/alertas',
        mensagem: semConta.length + (semConta.length === 1 ? ' lançamento sem conta' : ' lançamentos sem conta') + ' no plano de contas (a conta foi apagada ou mexida na planilha): no resultado, ' + (semConta.length === 1 ? 'ele aparece' : 'eles aparecem') + ' em "Conta sem cadastro". Restaure o plano de contas pelo backup ou investigue a edição manual.',
        itens_mensagem: notaDosItens_(semConta.length, 'os outros estão na lista dos lançamentos'),
        // A frase de cada item vem do servidor, sem o identificador da conta (revisão da Fase 4, rodada 1, achado 22).
        itens: semConta.slice(0, MAX_ITENS_ALERTA).map(function (f) {
          return {
            financial_id: f.financial_id, event_id: f.event_id, lancamento: nomeLanc_(tx, f), data_competencia: f.data_competencia, valor: f.valor, conta_id: nulo_(f.conta_id),
            mensagem: 'O lançamento "' + nomeLanc_(tx, f) + '", de ' + br_(f.data_competencia) + ', ' + (vazio_(f.conta_id) ? 'está sem conta' : 'aponta para uma conta que não está mais no plano de contas') + ' (a linha foi apagada ou mexida na planilha). Restaure o plano de contas pelo backup; o lançamento continua com a natureza e o valor gravados.',
          };
        }),
      });
    }
    return out;
  }

  return {
    AGRUPAMENTOS: AGRUPAMENTOS,
    leituras: leituras,
    parcelasEm: parcelasEm,
    diaDoDesdobramento: diaDoDesdobramento,
    diaDoRegistroDaDivisao: diaDoRegistroDaDivisao,
    acoesDaParcela: acoesDaParcela,
    periodos: periodos,
    comandoBaixar: comandoBaixar,
    comandoDesfazerBaixa: comandoDesfazerBaixa,
    comandoDesdobrar: comandoDesdobrar,
    baixar: baixar,
    desfazerBaixa: desfazerBaixa,
    desdobrar: desdobrar,
    simular: simular,
    fluxo: fluxo,
    consultaFluxo: consultaFluxo,
    fluxoCaixa: fluxoCaixa,
    titulos: titulos,
    consultaTitulos: consultaTitulos,
    listarTitulos: listarTitulos,
    projecao: projecao,
    saldoEm: saldoEm,
    ALERTAS: ALERTAS,
    leiturasAlertas: leiturasAlertas,
    alertas: alertas,
  };
})();
