/**
 * Fechamento — o período financeiro fechado (Fase 4, E4.7; 05, RN-082; desenho-base, seção 11.3; 03a, seção 4.12,
 * `fin_bloqueio_ate`; CONTRATOS, seção 59). Puro: nada aqui lê o relógio nem chama serviço do Apps Script.
 *
 * O fechamento é o parâmetro `fin_bloqueio_ate` ("financeiro fechado até"): o que tem data até ele — o lançamento pela
 * competência, a baixa pelo pagamento, o rateio que vale nele, a parcela dividida no dia do desdobramento e o preço de
 * referência pela vigência — só muda com o aviso PERIODO_BLOQUEADO aceito e uma justificativa (a política em todo caminho
 * fica na trava única: AuditService.avisosDaTrava). Fechar é cumulativo: fechar outubro fecha tudo até 31/10; reabrir
 * outubro devolve o fechamento à véspera dele (30/09), ou a nenhum mês quando a véspera é antes do marco zero.
 *
 * Um caminho só para mudar a data (lição da Fase 2): a mesma regra (`conferir`) vale no comando do mês
 * (`financeiro.fechamento`, FECHAR e REABRIR) e no parâmetro gravado direto (`config.salvar` com `fin_bloqueio_ate`):
 * - a data não é futura (só se fecha o que já passou; o mês que ainda não terminou não fecha);
 * - toda mudança diz o porquê (a justificativa, que fica na AUDITORIA ao lado do valor de antes e do novo).
 * O comando é uma alteração de parâmetro auditada (AuditService.alteracao; a fase C aplica): não cria evento.
 *
 * Consulta `financeiro.periodos` (a tela do fechamento): a data do fechamento, os meses do marco zero até hoje com a situação
 * de cada um, o que fechar e reabrir faria (pela mesma conta do comando), o resultado e o caixa do mês (Conciliacao, pedidos
 * hoje), os lançamentos e os títulos do mês ainda em aberto, e o histórico dos fechamentos (a AUDITORIA do parâmetro).
 */
var Fechamento = (function () {
  var ACOES = ['FECHAR', 'REABRIR'];
  var CHAVE = 'fin_bloqueio_ate';
  var NOMES_MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  function vazio_(v) {
    return v === null || v === undefined || v === '';
  }
  function nulo_(v) {
    return vazio_(v) ? null : v;
  }
  function br_(d) {
    return vazio_(d) ? '' : String(d).slice(8, 10) + '/' + String(d).slice(5, 7) + '/' + String(d).slice(0, 4);
  }
  function det_(codigo, campo, mensagem) {
    return Validation.detalhe({ codigo: codigo, campo: campo, mensagem: mensagem });
  }
  function mesValido_(m) {
    return typeof m === 'string' && /^\d{4}-\d{2}$/.test(m) && Utils.dataValida(m + '-01');
  }
  function fimDoMes_(m) {
    return Utils.somaDias(Utils.somaMeses(m + '-01', 1), -1);
  }
  /** "outubro de 2026". */
  function nomeDoMes(m) {
    return NOMES_MES[Number(m.slice(5, 7)) - 1] + ' de ' + m.slice(0, 4);
  }
  /** As abas que o comando lê (o parâmetro e o marco zero). */
  function leituras() {
    return ['CONFIGURACOES'];
  }

  // ------------------------------------------------------------------ a regra única ----
  /**
   * A regra da data do fechamento, a mesma em todo caminho que a muda (`financeiro.fechamento` e `config.salvar`):
   * `atual` e `novo` são datas (yyyy-MM-dd) ou null (nenhum mês fechado). Devolve os erros (detalhes), vazio = pode.
   * o: {campo (o do erro da data; padrão `fin_bloqueio_ate`), mes (o mês do comando, para a mensagem)}.
   */
  function conferir(tx, atual, novo, justificativa, o) {
    var op = o || {};
    var campo = op.campo || CHAVE;
    var erros = [];
    if (novo !== null && (typeof novo !== 'string' || !Utils.dataValida(novo))) {
      erros.push(det_('FORMATO_INVALIDO', campo, 'A data do fechamento precisa ser uma data válida (aaaa-mm-dd).'));
      return erros;
    }
    if (novo !== null && !vazio_(tx.hoje) && novo > tx.hoje) {
      erros.push(det_('DATA_FUTURA', campo, op.mes
        ? 'O mês de ' + nomeDoMes(op.mes) + ' ainda não terminou: ele pode ser fechado a partir de ' + br_(Utils.somaDias(novo, 1)) + '.'
        : 'O financeiro só pode ser fechado até hoje (' + br_(tx.hoje) + '): ' + br_(novo) + ' ainda não chegou.'));
    }
    if (novo !== atual && (vazio_(justificativa) || String(justificativa).trim() === '')) {
      var reabre = novo === null || (atual !== null && novo < atual);
      erros.push(det_('CAMPO_OBRIGATORIO', 'justificativa', reabre
        ? 'Escreva por que o período fechado está sendo reaberto (fica na auditoria).'
        : 'Escreva por que o financeiro está sendo fechado até ' + br_(novo) + ' (por exemplo, "conferido com o extrato"; fica na auditoria).'));
    }
    return erros;
  }
  /**
   * O que FECHAR ou REABRIR um mês faria com o fechamento `atual` (a mesma conta no comando e na tela): {pode, ate (a data
   * nova, ou null = nenhum mês fechado), erros (sem a justificativa: a tela a pede no formulário), mensagem}.
   */
  function efeito(params, acao, mes, hoje) {
    var atual = nulo_(params[CHAVE]);
    var marco = nulo_(params.data_marco_zero);
    var ini = mes + '-01';
    var fim = fimDoMes_(mes);
    var nome = nomeDoMes(mes);
    var erros = [];
    var ate = null;
    if (acao === 'FECHAR') {
      if (atual !== null && atual >= fim) erros.push(det_('JA_FECHADO', 'mes', 'O financeiro já está fechado até ' + br_(atual) + ': ' + nome + ' já está dentro do período fechado.'));
      else if (!vazio_(hoje) && fim > hoje) erros.push(det_('DATA_FUTURA', 'mes', 'O mês de ' + nome + ' ainda não terminou: ele pode ser fechado a partir de ' + br_(Utils.somaDias(fim, 1)) + '.'));
      ate = fim;
    } else {
      if (atual === null || atual < ini) erros.push(det_('PERIODO_ABERTO', 'mes', nome.charAt(0).toUpperCase() + nome.slice(1) + ' não está fechado' + (atual === null ? ': nenhum mês está fechado.' : ' (o financeiro está fechado até ' + br_(atual) + ').')));
      var vespera = Utils.somaDias(ini, -1);
      ate = marco === null || vespera < marco ? null : vespera;
    }
    var mensagem = erros.length ? erros[0].mensagem : acao === 'FECHAR'
      ? 'O financeiro fica fechado até ' + br_(ate) + (atual === null ? '' : ' (hoje, até ' + br_(atual) + ')') + ': lançar, cancelar, dar ou desfazer baixa, ratear ou mudar preço com data até ' + br_(ate) + ' passa a pedir a confirmação com justificativa.'
      : ate === null ? 'Nenhum mês fica fechado (hoje, até ' + br_(atual) + '): tudo volta a ser lançado sem a confirmação do período fechado.'
        : 'O financeiro fica fechado até ' + br_(ate) + ' (hoje, até ' + br_(atual) + '): ' + nome + ' e os meses depois dele voltam a ser lançados sem a confirmação.';
    return { pode: !erros.length, ate: ate, erros: erros, mensagem: mensagem };
  }

  // ------------------------------------------------------------------ comando ----
  /**
   * `financeiro.fechamento` (rota extra; CONTRATOS, seção 59): dados {acao: FECHAR | REABRIR, mes: aaaa-mm, justificativa}.
   * A mesma regra do parâmetro (`conferir`) mais as do mês (`efeito`: JA_FECHADO, PERIODO_ABERTO, o mês em andamento).
   * Grava a alteração auditada de `fin_bloqueio_ate` (com a justificativa). Resposta {acao, mes, fechado_ate_antes, fechado_ate}.
   */
  function tratador_(tx) {
    var d = tx.dados || {};
    var erros = [];
    if (ACOES.indexOf(d.acao) < 0) erros.push(det_(vazio_(d.acao) ? 'CAMPO_OBRIGATORIO' : 'VALOR_FORA_DA_LISTA', 'acao', 'Escolha fechar ou reabrir o mês.'));
    if (vazio_(d.mes)) erros.push(det_('CAMPO_OBRIGATORIO', 'mes', 'Escolha o mês.'));
    else if (!mesValido_(d.mes)) erros.push(det_('FORMATO_INVALIDO', 'mes', 'O mês precisa estar no formato aaaa-mm (por exemplo, 2026-10).'));
    if (erros.length) return { erros: erros };
    var params = Config.parametros(tx.repo);
    var atual = nulo_(params[CHAVE]);
    var ef = efeito(params, d.acao, d.mes, tx.hoje);
    if (ef.erros.length) return { erros: ef.erros };
    erros = conferir(tx, atual, ef.ate, d.justificativa, { campo: 'mes', mes: d.mes });
    if (erros.length) return { erros: erros };
    Config.planejarParametro(tx, CHAVE, ef.ate, String(d.justificativa).trim());
    var resumo = { acao: d.acao, mes: d.mes, fechado_ate_antes: atual, fechado_ate: ef.ate };
    return { resumo: resumo, resposta: Utils.clonar(resumo) };
  }
  function comando(pedido) {
    var p = pedido || {};
    return {
      rota: 'financeiro.fechamento', idempotencyKey: p.idempotencyKey, dados: p.dados, avisosAceitos: p.avisosAceitos || [],
      dataVersionEsperada: p.dataVersionEsperada, modo: p.modo, reads: leituras(),
      tratador: tratador_,
      reconstruir: function (tx, op) { return Utils.clonar(op.resumo || null); },
    };
  }
  function fechar(ctx, pedido) {
    return UnitOfWork.run(ctx, comando(pedido));
  }

  // ------------------------------------------------------------------ consulta ----
  /** O histórico dos fechamentos: as mudanças auditadas do parâmetro, da mais recente para a mais antiga. */
  function historico_(tx) {
    if (!tx.repo.carregada('AUDITORIA')) return [];
    var linhas = AuditService.listar(tx, { entidade: 'CONFIGURACOES', entity_id: CHAVE }).filter(function (l) { return l.campo === 'valor' && nulo_(l.valor_anterior) !== nulo_(l.valor_novo); });
    // No mesmo instante (dois comandos no mesmo milissegundo), a ordem em que foram gravados: o mais recente primeiro.
    var ordem = linhas.map(function (l, i) { return { l: l, i: i }; });
    ordem.sort(function (a, b) { return a.l.timestamp < b.l.timestamp ? 1 : a.l.timestamp > b.l.timestamp ? -1 : b.i - a.i; });
    return ordem.map(function (x) { return x.l; }).map(function (l) {
      var de = nulo_(l.valor_anterior);
      var para = nulo_(l.valor_novo);
      return { instante: l.timestamp, usuario: nulo_(l.usuario), de: de, para: para, acao: para === null || (de !== null && para < de) ? 'REABRIU' : 'FECHOU', justificativa: nulo_(l.justificativa), op_id: nulo_(l.op_id) };
    });
  }
  /** As abas da consulta: o parâmetro, a auditoria, os títulos e a conciliação. */
  function leiturasConsulta() {
    return Utils.unicos(['CONFIGURACOES', 'AUDITORIA'].concat(Caixa.leituras(), Conciliacao.leituras()));
  }
  /**
   * O fechamento hoje (`financeiro.periodos`): {hoje, fechado_ate, marco_zero, motivo, mensagem, fecha (a conciliação das três
   * visões até hoje), meses: [{mes, rotulo, inicio, fim, situacao (FECHADO | FECHADO_EM_PARTE | ABERTO | EM_ANDAMENTO),
   * resultado, caixa, lancamentos, em_aberto: {n, a_pagar, a_receber}, fechar: {pode, ate, mensagem}, reabrir: {pode, ate,
   * mensagem}}] (do mais recente ao do marco zero), historico}. É a consulta de hoje (como `alerta.listar`): os números de cada
   * mês são os da conciliação pedida hoje (`financeiro.conciliacao`), que a viagem no tempo confere.
   */
  function estado(tx) {
    var params = Config.parametros(tx.repo);
    var atual = nulo_(params[CHAVE]);
    var marco = nulo_(params.data_marco_zero);
    var hoje = tx.hoje;
    var out = { hoje: hoje, fechado_ate: atual, marco_zero: marco, motivo: null, mensagem: null, fecha: null, conciliacao_mensagem: null, meses: [], historico: historico_(tx) };
    if (marco === null || vazio_(hoje) || marco > hoje) {
      out.motivo = 'DADOS_INSUFICIENTES';
      out.mensagem = 'Sem o marco zero (o dia do inventário inicial), não há meses para fechar.';
      return out;
    }
    var fx = Conciliacao.fatos(tx);
    var conf = Conciliacao.conferir(fx, hoje);
    out.fecha = conf.fecha;
    // A frase do servidor quando as três visões não fecham (revisão da Fase 4, rodada 2, achado 18): a tela não diz "batem" nesse caso.
    out.conciliacao_mensagem = conf.fecha ? 'caixa, resultado e estoques no custo batem até hoje' : (conf.problemas[0] || 'Caixa, resultado e estoques no custo não batem.') + ' Rode a verificação de integridade (Configurações) para achar o registro mexido.';
    var lancs = {};
    var abertos = {};
    tx.repo.vigentes('FINANCEIRO').forEach(function (fin) {
      var ev = tx.repo.porId('EVENTOS', fin.event_id);
      if (!ev || ev.pre_marco_zero === true) return;
      var m = String(fin.data_competencia || '').slice(0, 7);
      lancs[m] = (lancs[m] || 0) + 1;
      Caixa.parcelasEm(tx, fin, null).forEach(function (x) {
        if (x.paga || fin.retida_pelo_comprador === true) return;
        var mv = String(x.p.data_vencimento).slice(0, 7);
        var a = (abertos[mv] = abertos[mv] || { n: 0, a_pagar: 0, a_receber: 0 });
        a.n++;
        if (fin.tipo === 'RECEITA') a.a_receber += x.p.valor; else a.a_pagar += x.p.valor;
      });
    });
    Conciliacao.meses(marco, hoje).reverse().forEach(function (m) {
      var ini = m + '-01';
      var fim = fimDoMes_(m);
      var ate = fim > hoje ? hoje : fim;
      var de = ini < marco ? marco : ini;
      var f = efeito(params, 'FECHAR', m, hoje);
      var r = efeito(params, 'REABRIR', m, hoje);
      out.meses.push({
        mes: m, rotulo: nomeDoMes(m), inicio: ini, fim: fim,
        situacao: atual !== null && atual >= fim ? 'FECHADO' : atual !== null && atual >= ini ? 'FECHADO_EM_PARTE' : fim > hoje ? 'EM_ANDAMENTO' : 'ABERTO',
        resultado: Conciliacao.resultado(fx, de, ate, hoje).total, caixa: Conciliacao.caixa(fx, de, ate).liquido,
        lancamentos: lancs[m] || 0, em_aberto: abertos[m] || { n: 0, a_pagar: 0, a_receber: 0 },
        fechar: { pode: f.pode, ate: f.ate, mensagem: f.mensagem }, reabrir: { pode: r.pode, ate: r.ate, mensagem: r.mensagem },
      });
    });
    return out;
  }
  function consultaEstado() {
    return { rota: 'financeiro.periodos', dados: {}, reads: leiturasConsulta(), acessoCru: true, tratador: estado };
  }
  function periodos(ctx) {
    return UnitOfWork.read(ctx, consultaEstado());
  }

  return {
    ACOES: ACOES,
    CHAVE: CHAVE,
    nomeDoMes: nomeDoMes,
    leituras: leituras,
    conferir: conferir,
    efeito: efeito,
    comando: comando,
    fechar: fechar,
    leiturasConsulta: leiturasConsulta,
    estado: estado,
    consultaEstado: consultaEstado,
    periodos: periodos,
  };
})();
