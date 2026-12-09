/**
 * Conciliacao — as três visões do financeiro e a identidade que as liga (07-financeiro-e-indicadores.md, seções 1.1, 2.1 e
 * 2.2; desenho-base, seções 7 e 16.14). Puro: `fatos(tx)` lê as linhas vigentes uma vez (o predicado único de lançamento,
 * parcela, rateio e alocação vigentes é o do Repository) e devolve dados simples; o resto são contas sobre esses dados, em
 * centavos inteiros, sem relógio e sem planilha.
 *
 * Regra de tempo (o número pedido numa data D): conta só o lançamento com `data_competencia` até D (o fato é do dia dele, e o
 * lançamento retroativo é um fato antigo), a parcela paga até D, a saída do rebanho até D e a alocação de lançamento que já
 * contava em D. Cadastro nenhum entra: a natureza e o tipo são cópias gravadas no lançamento. O histórico anterior ao marco
 * zero fica fora das três visões (o pagamento foi anterior ao controle do sistema; 04, seção 6).
 *
 * Visão 1 (caixa): Σ valor_pago das parcelas LIQUIDADAS com pagamento no período (receita soma, despesa subtrai).
 * Visão 2 (resultado gerencial): RV + OR − DV − CA − CT − J + DB, por competência, com o rateio por dias da competência por
 * período (maior resto por mês e, dentro do mês, por dia; no empate de resto, o mais antigo recebe o centavo).
 * Identidade (07, 2.1): resultado acumulado até D = caixa acumulado + a receber − a pagar + custo de aquisição do rebanho ativo
 * + insumos em estoque + despesa antecipada (líquida de receita antecipada) − saldo de abertura − não operacional líquido.
 */
var Conciliacao = (function () {
  var RESULTADO_RECEITA = { RECEITA_VENDA_ANIMAIS: 'receita_venda', OUTRA_RECEITA: 'outras_receitas' };
  var RESULTADO_DESPESA = { DESPESA_VENDA: 'despesas_venda', CUSTEIO: 'custeio' };
  /** A linha do custo de aquisição de quem saiu (07, 2.1, CA), pelo tipo do lançamento da saída. */
  var LINHA_SAIDA = { VENDA: 'vendidos_descartados', DESCARTE: 'vendidos_descartados', MORTE: 'mortes' };
  var CONTA_ABERTURA = 'SALDO_ABERTURA_REBANHO';
  /** Os termos da identidade (07, 2.1), na ordem da fórmula. */
  var TERMOS = ['resultado_acumulado', 'caixa_acumulado', 'a_receber', 'a_pagar', 'custo_rebanho_ativo', 'insumos_estoque', 'despesa_antecipada', 'saldo_abertura', 'nao_operacional'];

  function vazio_(v) {
    return v === null || v === undefined || v === '';
  }
  /** A data e o dinheiro nas frases (dd/mm/aaaa; R$ com centavos): a linguagem do pecuarista (revisão da Fase 4, rodada 2, achado 18). */
  function br_(d) {
    return Utils.dataValida(d) ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : String(d);
  }
  function reais_(c) {
    return (c < 0 ? '−' : '') + Utils.formatarReais(Math.abs(c || 0));
  }
  function inteiro_(v) {
    return typeof v === 'number' && isFinite(v) && Math.floor(v) === v;
  }
  function exigirData_(d, nome) {
    if (typeof d !== 'string' || !Utils.dataValida(d)) throw Validation.erro('VALIDATION', 'Informe ' + nome + ' como uma data válida (aaaa-mm-dd).', [{ codigo: 'FORMATO_INVALIDO', campo: nome, mensagem: 'Data inválida.' }]);
  }
  function mesDe_(d) {
    return d.slice(0, 7);
  }
  function fimDoMes_(mes) {
    return Utils.somaDias(Utils.somaMeses(mes + '-01', 1), -1);
  }
  /** Os meses de `de` a `ate` ('yyyy-MM'), na ordem. */
  function meses(de, ate) {
    var out = [];
    if (vazio_(de) || vazio_(ate) || de > ate) return out;
    var m = mesDe_(de);
    var ult = mesDe_(ate);
    for (var guarda = 0; m <= ult && guarda < 2400; guarda++) {
      out.push(m);
      m = mesDe_(Utils.somaMeses(m + '-01', 1));
    }
    return out;
  }

  // ------------------------------------------------------------------ competência por período ----
  /**
   * O valor de um lançamento com período, mês a mês (07, 1.1): valor × dias de interseção ÷ dias totais, fechado pelo maior
   * resto; no empate de resto, o mês mais antigo recebe o centavo. [{mes, inicio, fim, dias, valor}], na ordem dos meses.
   * Arrendamento de R$ 24.000,00 de 01/01 a 31/12/2027: março = R$ 2.038,36; a soma dos doze meses = R$ 24.000,00.
   */
  function porMes(valor, inicio, fim) {
    if (!inteiro_(valor) || valor < 0) throw Validation.erro('INTERNAL', 'porMes espera o valor em centavos inteiros, não negativo.');
    var total = Utils.diasNoIntervalo(inicio, fim);
    var itens = meses(inicio, fim).map(function (m) {
      var i = Utils.intersecaoIntervalos(m + '-01', fimDoMes_(m), inicio, fim);
      return { mes: m, inicio: i.inicio, fim: i.fim, dias: i.dias, valor: 0, resto: 0 };
    });
    var distribuido = 0;
    itens.forEach(function (x) {
      // valor × dias cabe no inteiro exato do JavaScript até R$ 24 trilhões em 366 dias.
      var p = valor * x.dias;
      x.valor = Math.floor(p / total);
      x.resto = p - x.valor * total;
      distribuido += x.valor;
    });
    var ordem = itens.slice().sort(function (a, b) { return b.resto - a.resto || (a.mes < b.mes ? -1 : 1); });
    for (var k = 0; k < valor - distribuido; k++) ordem[k].valor += 1;
    return itens.map(function (x) { return { mes: x.mes, inicio: x.inicio, fim: x.fim, dias: x.dias, valor: x.valor }; });
  }
  /**
   * A parte da competência do lançamento até o fim do dia D, em centavos: sem período, o valor inteiro quando a competência
   * é até D; com período, os meses inteiros até D (porMes) mais, no mês de D, os dias até D — o valor do mês dividido
   * igualmente pelos dias dele, com os centavos que sobram para os primeiros dias. Assim a parte até o fim de cada mês é a
   * soma dos meses, e nenhum centavo nasce ou some entre um dia e outro.
   */
  function competenciaAte(l, D) {
    if (vazio_(l.inicio) || vazio_(l.fim)) return l.data <= D ? l.valor : 0;
    if (D < l.inicio) return 0;
    if (D >= l.fim) return l.valor;
    var s = 0;
    porMes(l.valor, l.inicio, l.fim).forEach(function (m) {
      if (m.fim <= D) { s += m.valor; return; }
      if (m.inicio > D) return;
      var k = Utils.diffDias(m.inicio, D) + 1;
      var q = Math.floor(m.valor / m.dias);
      var r = m.valor - q * m.dias;
      s += q * k + Math.min(k, r);
    });
    return s;
  }

  // ------------------------------------------------------------------ fatos ----
  /** As abas que `fatos` lê (a consulta declara estas; o Timeline precisa de acesso cru para a ordem do dia). */
  function leituras() {
    return Utils.unicos(Timeline.LEITURAS.concat(['FINANCEIRO', 'PARCELAS', 'RATEIOS', 'ALOCACOES_FINANCEIRAS', 'PLANO_CONTAS', 'CATEGORIAS']));
  }
  /**
   * Os fatos das três visões, lidos uma vez das linhas vigentes: {marco_zero, lancamentos, permanencias}. Lançamento:
   * {financial_id, event_id, ancora (o evento de negócio: `ref_event_id` ou o criador), natureza, tipo, valor, data, inicio,
   * fim, consumo (custeio de insumo, sem caixa), abertura (saldo de abertura do rebanho), parcelas: [{valor, status,
   * data_pagamento, valor_pago, juros_multa, desconto}], alocacoes: [{animal_id, valor}]}. Permanências de cada animal com
   * alocação de aquisição: [{entrada: {event_id, data}, saida: {event_id, data, linha} | null}], na ordem canônica.
   */
  /** O evento de negócio do lançamento (o `ref_event_id` ou o criador) na versão que vale hoje; sem ela (estornado), o gravado. */
  function ancoraDe_(repo, fin) {
    var ref = vazio_(fin.ref_event_id) ? fin.event_id : fin.ref_event_id;
    return repo.versaoQueVale(ref) || ref;
  }
  function fatos(tx, opcoes) {
    var so = opcoes && opcoes.animais ? Utils.indexarPor(opcoes.animais.map(function (id) { return { id: id }; }), 'id') : null;
    var repo = tx.repo;
    var f = Timeline.fonte(tx);
    var temContas = repo.carregada('PLANO_CONTAS');
    var lancamentos = [];
    var historico = [];
    var contas = {};
    if (temContas) {
      repo.vigentes('PLANO_CONTAS').forEach(function (c) {
        contas[c.conta_id] = { conta_id: c.conta_id, codigo: c.codigo, nome: c.nome, grupo: c.grupo, natureza: c.natureza, tipo: c.tipo, classe_custo_animal: c.classe_custo_animal, ordem: typeof c.ordem === 'number' ? c.ordem : 0 };
      });
    }
    repo.vigentes('FINANCEIRO').forEach(function (fin) {
      var ev = repo.porId('EVENTOS', fin.event_id);
      if (!ev) return;
      var conta = contas[fin.conta_id] || null;
      var l = {
        // O evento de negócio como vale hoje (a correção dele é o mesmo registro: Repository.versaoQueVale; CONTRATOS, 62.4).
        financial_id: fin.financial_id, event_id: fin.event_id, ancora: ancoraDe_(repo, fin),
        natureza: fin.natureza, tipo: fin.tipo, valor: fin.valor || 0, data: fin.data_competencia,
        inicio: vazio_(fin.competencia_inicio) ? null : fin.competencia_inicio, fim: vazio_(fin.competencia_fim) ? null : fin.competencia_fim,
        consumo: fin.natureza === 'CUSTEIO' && !vazio_(fin.product_id),
        abertura: !!conta && conta.codigo === CONTA_ABERTURA,
        // Fase 4, E4.4 e E4.5: o que o demonstrativo e o custo por animal e por pasto leem. O grupo é a cópia gravada no lançamento
        // (FINANCEIRO.categoria); a classe do custo do animal é a da conta, que não muda depois do primeiro lançamento (03a, 4.13).
        conta_id: fin.conta_id || null, grupo: fin.categoria || (conta ? conta.grupo : null), classe: conta ? conta.classe_custo_animal || null : null,
        pasture_id: vazio_(fin.pasture_id) ? null : fin.pasture_id, descricao: vazio_(fin.descricao) ? null : fin.descricao,
        // Fase 5, E5.1: a propriedade gravada no lançamento (o filtro Pr do painel; CONTRATOS, seção 73).
        property_id: vazio_(fin.property_id) ? null : fin.property_id,
        partner_id: vazio_(fin.partner_id) ? null : fin.partner_id,
        event_type: ev.event_type || null, event_date: ev.event_date || null,
        parcelas: repo.por('PARCELAS', 'financial_id', fin.financial_id).map(function (p) {
          return { valor: p.valor || 0, status: p.status, data_pagamento: vazio_(p.data_pagamento) ? null : p.data_pagamento, valor_pago: p.valor_pago || 0, juros_multa: p.juros_multa || 0, desconto: p.desconto || 0 };
        }),
        alocacoes: repo.por('ALOCACOES_FINANCEIRAS', 'financial_id', fin.financial_id).map(function (a) { return { animal_id: a.animal_id, valor: a.valor_alocado || 0 }; }),
        // Os rateios de evento vigente, na ordem em que um substitui o outro (Fase 4, E4.3): o rateio que vale numa data D é o
        // último com data até D (o mesmo predicado de Repository.rateioEm), e a conta em D não muda com um re-rateio posterior.
        rateios: repo.rateiosDoLancamento(fin.financial_id).map(function (r) {
          var er = repo.porId('EVENTOS', r.event_id) || {};
          var alocs = tx.cru ? tx.cru.cruPor('ALOCACOES_FINANCEIRAS', 'rateio_id', r.rateio_id) : repo.por('ALOCACOES_FINANCEIRAS', 'rateio_id', r.rateio_id);
          return {
            rateio_id: r.rateio_id, event_id: r.event_id, event_type: er.event_type || null, data: er.event_date || null, criterio: r.criterio || null, escopo_tipo: r.escopo_tipo || null,
            escopo_ref: vazio_(r.escopo_ref) ? null : r.escopo_ref,
            data_base: vazio_(r.data_base) ? null : r.data_base, periodo_inicio: vazio_(r.periodo_inicio) ? null : r.periodo_inicio, periodo_fim: vazio_(r.periodo_fim) ? null : r.periodo_fim,
            base_total: r.base_total === undefined ? null : r.base_total,
            // A composição da base por dias gravada no rateio (Rateio.trechosDe; revisão da Fase 4, rodada 3, achado 2).
            composicao: er.payload_json && er.payload_json.composicao_dias && typeof er.payload_json.composicao_dias === 'object' ? er.payload_json.composicao_dias : null,
            criterio_pedido: er.payload_json && !vazio_(er.payload_json.criterio_pedido) ? er.payload_json.criterio_pedido : null,
            alocacoes: alocs.map(function (a) { return { animal_id: a.animal_id, valor: a.valor_alocado || 0, base: a.base_valor === undefined ? null : a.base_valor }; }),
          };
        }),
      };
      // O histórico anterior ao marco zero fica fora das três visões (04, seção 6); o custo do animal que só existe no histórico
      // (comprado e vendido antes do marco zero) o lê na passagem histórica dele (Custos).
      if (ev.pre_marco_zero === true) { l.pre_marco_zero = true; historico.push(l); } else lancamentos.push(l);
    });
    var permanencias = {};
    var historicas = {};
    var porAnimal = {};
    if (so) Object.keys(so).forEach(function (id) { porAnimal[id] = f.linhas(id); });
    else porAnimal = Utils.agruparPor(f.todasAsLinhas(), 'animal_id');
    Object.keys(porAnimal).sort().forEach(function (id) {
      var lista = passagensDe_(porAnimal[id]);
      // A passagem histórica também de quem só entrou no rebanho depois (a compra de um animal que só existia no histórico): ela
      // vale nas datas antes da primeira entrada (Custos.passagens em D; a regra de tempo — semente 9700001).
      var h = lista.length ? passagemHistorica_(porAnimal[id].filter(function (x) { return x.pre_marco_zero; })) : passagemHistorica_(porAnimal[id]);
      if (lista.length) permanencias[id] = lista;
      if (h) historicas[id] = [h];
    });
    // As linhas de cada animal: a parte de cada passagem no rateio por dias sem a composição (`partesPorDias`).
    return { marco_zero: f.marcoZero || null, lancamentos: lancamentos, historico: historico, permanencias: permanencias, historicas: historicas, contas: contas, so: so, linhas: porAnimal };
  }
  /** A ponta (entrada ou saída) de uma passagem, pela linha da linha do tempo. */
  function ponta_(x) {
    var p = { event_id: x.event_id, data: x.event_date, tipo: x.event_type, event_animal_id: x.event_animal_id || null };
    if (x.event_type === 'ENTRADA_INICIAL' && x.payload && x.payload.valor_abertura_origem === 'TABELA_PRECOS') p.abertura_estimada = true;
    return p;
  }
  /**
   * As passagens do animal pela fazenda do marco zero em diante, na ordem canônica: cada entrada (efeito +1) abre uma, e a saída
   * (efeito −1) a fecha. [{entrada: {event_id, data, tipo}, saida: {event_id, data, tipo, linha} | null}].
   */
  function passagensDe_(linhas) {
    var lista = [];
    var atual = null;
    Timeline.ordenar((linhas || []).filter(function (x) { return !x.pre_marco_zero; })).forEach(function (x) {
      if (x.efeito === 1) {
        atual = { entrada: ponta_(x), saida: null };
        lista.push(atual);
      } else if (x.efeito === -1 && atual) {
        atual.saida = ponta_(x);
        atual.saida.linha = LINHA_SAIDA[x.event_type] || 'baixas_ajuste';
        atual = null;
      }
    });
    return lista;
  }
  /**
   * A passagem do animal que só existe no histórico (comprado, ou nascido, e vendido antes do marco zero; a mesma fronteira do
   * custo de aquisição da projeção, Timeline.entradaDoCusto): a entrada histórica e a primeira saída histórica depois dela.
   */
  function passagemHistorica_(linhas) {
    var ent = Timeline.entradaDoCusto(linhas);
    if (!ent || !ent.pre_marco_zero) return null;
    var p = { entrada: ponta_(ent), saida: null, historica: true };
    var depois = false;
    Timeline.ordenar((linhas || []).filter(function (x) { return x.pre_marco_zero; })).forEach(function (x) {
      if (x.event_id === ent.event_id) { depois = true; return; }
      if (!depois || p.saida) return;
      if (x.efeito === -1 || (LINHA_SAIDA[x.event_type] && (x.papel || 'SUJEITO') === 'SUJEITO')) {
        p.saida = ponta_(x);
        p.saida.linha = LINHA_SAIDA[x.event_type] || 'baixas_ajuste';
      }
    });
    return p;
  }

  // ------------------------------------------------------------------ as visões ----
  /**
   * A passagem (permanência) do animal a que uma alocação pertence, numa lista de passagens (uma regra só, das três visões e do
   * custo por animal; Fase 4, E4.4): (1) a aberta ou fechada pelo evento de negócio do lançamento (`ancora`: a compra, o rebanho
   * inicial; a venda, a morte, o descarte); (2) sem ele, a última que começou até a data de referência da alocação — a data-base
   * do rateio (o dia em que o animal estava no escopo), o fim do período dele (os dias de permanência) ou a competência. null
   * quando o animal não tinha entrado (a conciliação acusa a de aquisição). `r` = o rateio (opcional).
   */
  function passagemNaLista(lista, l, r) {
    var ps = lista || [];
    for (var i = 0; i < ps.length; i++) {
      if (ps[i].entrada.event_id === l.ancora || (ps[i].saida && ps[i].saida.event_id === l.ancora)) return ps[i];
    }
    var ref = r && !vazio_(r.data_base) ? r.data_base : r && !vazio_(r.periodo_fim) ? r.periodo_fim : l.data;
    var achada = null;
    ps.forEach(function (p) { if (p.entrada.data <= ref) achada = p; });
    return achada;
  }
  function permanenciaDe_(fx, l, animalId, r) {
    return passagemNaLista(fx.permanencias[animalId], l, r);
  }
  /** O escopo do rateio por dias para os dias de um animal (a lista é só ele: a alocação já diz que ele estava nela). */
  function escopoDosDias_(r, animalId) {
    if (r.escopo_tipo === 'PASTO' || r.escopo_tipo === 'CATEGORIA') return vazio_(r.escopo_ref) ? null : { tipo: r.escopo_tipo, ref: r.escopo_ref };
    if (r.escopo_tipo === 'LISTA') return { tipo: 'LISTA', ref: [animalId] };
    return r.escopo_tipo === 'REBANHO' ? { tipo: 'REBANHO' } : null;
  }
  /**
   * As partes de uma alocação por dias de permanência entre as passagens do animal em D (revisão da Fase 4, rodada 2, achados 1 e
   * 2; rodadas 3 e 4, achados 2, 1 e 7; 07, seção 3.3: "animal já baixado recebe o custo dos dias em que esteve presente"; 03a, 4.3.3:
   * a reentrada é outra permanência). A alocação é uma linha por animal (a base soma os dias de todas as estadas dele no escopo dentro
   * do período); com dias em mais de uma passagem, o valor se reparte entre elas pelos dias de cada uma pelo acumulado na ordem das
   * passagens, a parte sem passagem por último (`repartir_`; fuzz das Fases 1 a 5, passada 1: o maior resto entre todas as partes, de
   * 07, 3.2, mudava o centavo da passagem encerrada com um fato posterior à saída dela), sem criar nem perder centavo. Os dias de cada
   * passagem são os da composição
   * gravada no rateio (Rateio.trechosDe: os trechos de cada animal como estavam no dia do rateio — o fato congelado, regra de tempo
   * (b)(2)), e cada dia de cada trecho vai para a passagem que o tem em D (`diasDoTrecho_`; rodada 6, achado 2): os dias de um trecho
   * depois da saída de uma passagem e antes da próxima entrada — a morte descoberta depois, a venda corrigida para antes, a volta
   * estornada, corrigida para depois do período ou que em D ainda não aconteceu — e os de antes da primeira entrada (a compra corrigida
   * para depois) ficam sem passagem (`passagem` null): é custeio não alocado de D, como a alocação de quem não tinha passagem em D
   * (rodada 1, achado 8), e nunca vai para uma passagem encerrada antes do dia dele (rodada 4, achados 1 e 7); os dias dentro da passagem
   * seguinte vão para ela. Um fato lançado depois do rateio só muda a parte de uma passagem pelos dias dela: o rateio fica desatualizado
   * (o alerta BASE_RATEIO) e só um rateio novo reparte de outro jeito. O rateio gravado antes da composição (sem ela) conta os dias como
   * em D (Timeline.diasPermanencia sobre as linhas do animal com data até D), cada estada na passagem em que começou (a regra da rodada
   * 2); no escopo CATEGORIA, os dias de presença no rebanho (rodada 6, achado 1: a faixa de idade é cadastro sem data de início, e a de
   * hoje não pode mudar a parte de um fato gravado); os dias da base gravada que faltam nessa conta ficam sem passagem até o número de
   * dias do período fora de toda passagem em D (a volta estornada: os dias depois da saída) — a mesma regra dos trechos —, e o resto deles
   * continua das passagens, pelos dias do período em que cada uma tem o animal fora do escopo (o animal em outro pasto pela transferência
   * lançada depois do rateio: estava no rebanho; rodada 5, achado 9). Sem a composição não se sabe em que dias estava a base: com as duas
   * causas juntas, a conta é a melhor estimativa. null quando não há o que repartir: outro critério, o
   * lançamento do histórico, o registro de negócio que abre ou fecha a passagem (a regra de `passagemNaLista`) e, no rateio sem a
   * composição, uma passagem só (ou nenhum dia achado) sem dia faltando.
   * Senão [{passagem (ou null: o não alocado de D), a: {animal_id, valor (a parte), base (os dias da parte), base_animal,
   * valor_animal}}], na ordem das passagens (a parte sem passagem por último).
   */
  function partesPorDias(fx, l, r, a, ps, D) {
    var porDias = !!r && (r.criterio === 'DIAS_PERMANENCIA' || (r.criterio === 'DIRETO' && r.criterio_pedido === 'DIAS_PERMANENCIA'));
    if (!porDias || vazio_(r.periodo_inicio) || vazio_(r.periodo_fim) || l.pre_marco_zero === true) return null;
    var ini = r.periodo_inicio;
    var fim = r.periodo_fim;
    var lista = (ps || []).filter(function (p) { return !p.historica && p.entrada.data <= D; });
    if (lista.some(function (p) { return p.entrada.event_id === l.ancora || (p.saida && p.saida.event_id === l.ancora); })) return null;
    var trechos = Rateio.trechosDe(r.composicao, a.animal_id, a.base);
    if (trechos) {
      var porTrecho = lista.map(function () { return 0; });
      var semPassagem = 0;
      trechos.forEach(function (t) {
        diasDoTrecho_(lista, t, D).forEach(function (x) { if (x[0] < 0) semPassagem += x[1]; else porTrecho[x[0]] += x[1]; });
      });
      return repartir_(lista, porTrecho, a, semPassagem);
    }
    var cand = lista.filter(function (p) { return p.entrada.data <= fim && !(p.saida && p.saida.data <= D && p.saida.data <= ini); });
    var escopo = escopoDosDias_(r, a.animal_id);
    if (!escopo) return null;
    // A categoria do animal num dia sai das faixas de idade de hoje (cadastro sem data de início): no rateio antigo do escopo CATEGORIA, os
    // dias contados são os de presença no rebanho (rodada 6, achado 1), e mudar a categoria não muda a parte de nenhuma passagem.
    if (escopo.tipo === 'CATEGORIA') escopo = { tipo: 'REBANHO' };
    var linhas = ((fx.linhas || {})[a.animal_id] || []).filter(function (x) { return !vazio_(x.event_date) && x.event_date <= D; });
    var dp = Timeline.diasPermanencia(linhas, { inicio: ini, fim: fim }, escopo, { marcoZero: fx.marco_zero });
    var item = (dp.itens || []).filter(function (x) { return x.animal_id === a.animal_id; })[0];
    var dias = cand.map(function () { return 0; });
    if (item) item.intervalos.forEach(function (iv) {
      var k = passagemDoDia_(cand, iv.inicio, D);
      if (k >= 0) dias[k] += iv.dias;
    });
    // Os dias da base gravada que faltam na recontagem em D (revisão da Fase 4, rodada 5, achado 9). Os que caem fora de toda passagem
    // do animal em D (a volta estornada) ficam sem passagem — custeio não alocado de D, como na composição —, nunca na passagem
    // encerrada: no máximo os dias do período fora das passagens. O resto deles cai dentro de uma passagem (o animal em outro pasto ou
    // em outra categoria por um fato lançado depois do rateio, que o deixa desatualizado) e continua das passagens, pelos dias do
    // período em que cada uma tem o animal fora do escopo: sem rateio novo, nada sai do animal que estava no rebanho, e a passagem que
    // tem todos os dias dela contados não recebe dia de outra. Com uma passagem só e nada sem passagem, a alocação inteira vai para ela
    // (a regra de `passagemNaLista`).
    var achados = dias.reduce(function (t, x) { return t + x; }, 0);
    var base = typeof a.base === 'number' && isFinite(a.base) && a.base > 0 ? Math.round(a.base) : 0;
    var falta = base > achados ? base - achados : 0;
    var cobertos = diasDasPassagens_(cand, ini, fim, D);
    var fora = (ini <= fim ? Utils.diasNoIntervalo(ini, fim) : 0) - cobertos.reduce(function (t, x) { return t + x; }, 0);
    var sem = falta < fora ? falta : fora > 0 ? fora : 0;
    if (!sem && (cand.length < 2 || !item)) return null;
    if (falta > sem) dias = somarPeloMaiorResto_(dias, falta - sem, cobertos.map(function (c, k) { return c > dias[k] ? c - dias[k] : 0; }));
    return repartir_(cand, dias, a, sem);
  }
  /** Os dias do período [ini, fim] em cada passagem em D (a passagem fechada em D vai até a véspera da saída). */
  function diasDasPassagens_(lista, ini, fim, D) {
    var depois = Utils.somaDias(fim, 1);
    return lista.map(function (p) {
      var i0 = p.entrada.data > ini ? p.entrada.data : ini;
      var f0 = p.saida && p.saida.data <= D && p.saida.data < depois ? p.saida.data : depois;
      return i0 < f0 ? Utils.diffDias(i0, f0) : 0;
    });
  }
  /**
   * `dias` com `n` dias a mais repartidos pelos `pesos` (os dias do período em cada passagem com o animal fora do escopo), pelo maior
   * resto (no empate, o peso maior e depois o primeiro), sem criar nem perder dia; sem peso, `dias` como está.
   */
  function somarPeloMaiorResto_(dias, n, pesos) {
    var tot = pesos.reduce(function (t, x) { return t + x; }, 0);
    if (!tot || n <= 0) return dias;
    var partes = pesos.map(function (w, k) { var prod = n * w; var q = Math.floor(prod / tot); return { k: k, w: w, q: q, resto: prod - q * tot }; });
    var sobra = n - partes.reduce(function (t, x) { return t + x.q; }, 0);
    partes.slice().filter(function (x) { return x.w > 0; }).sort(function (x, y) { return y.resto - x.resto || y.w - x.w || x.k - y.k; })
      .forEach(function (x) { if (sobra > 0) { x.q += 1; sobra -= 1; } });
    return dias.map(function (d, k) { return d + partes[k].q; });
  }
  /** A passagem (o índice na lista, ou −1) em que um dia cai em D: a última começada até o dia, aberta em D ou fechada depois dele. */
  function passagemDoDia_(lista, dia, D) {
    for (var k = lista.length - 1; k >= 0; k--) {
      var p = lista[k];
      var aberta = !(p.saida && p.saida.data <= D);
      if (p.entrada.data <= dia && (aberta || dia < p.saida.data)) return k;
    }
    return -1;
  }
  /**
   * Os dias de um trecho [início, dias] da composição pelas passagens em D (revisão da Fase 4, rodada 6, achado 2): cada dia vai para a
   * passagem que o tem em D (da entrada à véspera da saída, a saída que em D já aconteceu; a passagem sem ela fica aberta), e o dia fora de
   * toda passagem — antes da primeira entrada, entre uma saída e a próxima entrada — fica sem passagem (−1). [[índice, dias]], na ordem
   * das passagens e a parte sem passagem por último, só com dias; a soma é a do trecho.
   */
  function diasDoTrecho_(lista, t, D) {
    var n = t[1] || 0;
    if (n <= 0) return [];
    var ini = t[0];
    var depois = Utils.somaDias(ini, n);
    var out = [];
    var achados = 0;
    lista.forEach(function (p, k) {
      var i0 = p.entrada.data > ini ? p.entrada.data : ini;
      var f0 = p.saida && p.saida.data <= D && p.saida.data < depois ? p.saida.data : depois;
      var d = i0 < f0 ? Utils.diffDias(i0, f0) : 0;
      if (d > 0) { out.push([k, d]); achados += d; }
    });
    if (n > achados) out.push([-1, n - achados]);
    return out;
  }
  /**
   * Os dias de uma lista de trechos [[início, dias]] por passagem do animal em D (revisão da Fase 4, rodada 5, achado 17): os dias de
   * cada trecho pela regra de `partesPorDias` (`diasDoTrecho_`; −1 é a parte sem passagem), somados. `linhas`: as do animal na linha
   * do tempo. [[índice da passagem, dias]], na ordem; a base do "rateio desatualizado" pelos trechos (Rateio.desatualizado): os mesmos
   * dias em cada passagem repartem o valor do mesmo jeito.
   */
  function diasPorPassagem(linhas, trechos, D) {
    var lista = passagensDe_(linhas).filter(function (p) { return p.entrada.data <= D; });
    var dias = {};
    (trechos || []).forEach(function (t) {
      diasDoTrecho_(lista, t, D).forEach(function (x) { dias[x[0]] = (dias[x[0]] || 0) + x[1]; });
    });
    return Object.keys(dias).map(Number).sort(function (a, b) { return a - b; }).map(function (k) { return [k, dias[k]]; });
  }
  /**
   * O valor da alocação repartido entre as passagens pelos dias de cada uma e a parte sem passagem (`sem`: os dias dos trechos que não
   * caem em passagem nenhuma em D, a parte de passagem null), pelo acumulado na ordem das passagens (fuzz das Fases 1 a 5, passada 1):
   * com T dias ao todo e C dias nas passagens até a k-ésima, o acumulado é |V| × C ÷ T em centavos arredondado meio para cima, longe
   * do zero (a regra de `Utils.arredondar`, feita em inteiros para ser exata), a parte da k-ésima é o acumulado até ela menos o até a
   * anterior, e a parte sem passagem fica com o resto (V menos as das passagens).
   * Sem criar nem perder centavo, cada parte com o piso ou o teto da parte exata. A parte de uma passagem só depende dos dias dela, dos
   * das passagens anteriores e de T (a base gravada): um fato posterior à saída da passagem (a volta, a morte ou a venda de depois)
   * muda os dias das passagens seguintes e os sem passagem, nunca a parte da passagem encerrada (regra de tempo (b)(2)). O maior resto
   * entre todas as partes (07, 3.2) não tinha essa propriedade: o centavo da sobra ia para a parte de maior resto, e os dias depois da
   * saída mudavam os restos. Com a composição e sem ela, os mesmos dias dão as mesmas partes.
   */
  function repartir_(cand, dias, a, sem) {
    var baldes = cand.slice();
    var ds = dias.slice();
    if (sem > 0) { baldes.push(null); ds.push(sem); }
    var total = ds.reduce(function (t, x) { return t + x; }, 0);
    var com = ds.filter(function (x) { return x > 0; }).length;
    if (!total || com < 2) {
      if (com !== 1) return null;
      var so = ds.indexOf(total);
      return [{ passagem: baldes[so], a: { animal_id: a.animal_id, valor: a.valor, base: a.base, base_animal: a.base, valor_animal: a.valor } }];
    }
    var V = a.valor || 0;
    var M = Math.abs(V);
    var acumulado = function (c) { return Math.floor((2 * M * c + total) / (2 * total)); };
    var c = 0;
    var dado = 0;
    var partes = baldes.map(function (p, k) {
      if (p === null) return { k: k, passagem: p, dias: ds[k], valor: M - dado };
      c += ds[k];
      var q = acumulado(c) - dado;
      dado += q;
      return { k: k, passagem: p, dias: ds[k], valor: q };
    });
    if (V < 0) partes.forEach(function (x) { x.valor = x.valor ? -x.valor : 0; });
    return partes.filter(function (x) { return x.dias > 0; }).map(function (x) {
      return { passagem: x.passagem, a: { animal_id: a.animal_id, valor: x.valor, base: x.dias, base_animal: a.base, valor_animal: a.valor } };
    });
  }
  /**
   * O rateio do lançamento que vale em D (o último rateio com data até D) ou null; sem a lista de rateios, um rateio só com as
   * alocações de hoje. O re-rateio datado depois de D não muda a conta de D (a regra de tempo; CONTRATOS, seção 57).
   */
  function rateioEm(l, D) {
    if (!Array.isArray(l.rateios)) return { data: null, alocacoes: l.alocacoes || [] };
    var achado = null;
    l.rateios.forEach(function (r) { if (!vazio_(r.data) && r.data <= D) achado = r; });
    return achado;
  }
  /** As alocações do lançamento pelo rateio que vale em D (`rateioEm`); [] sem rateio. */
  function alocacoesEm(l, D) {
    var r = rateioEm(l, D);
    return r ? r.alocacoes : [];
  }
  /**
   * O animal tem uma passagem pela fazenda do marco zero em diante que começou até D. Sem ela — a entrada corrigida para depois da
   * data de referência do rateio —, a alocação dele de um lançamento das três visões (não o histórico, anterior ao marco zero) não
   * está em animal nenhum em D (revisão da Fase 4, rodada 1, achado 8): o custo por animal de D não a mostra (Custos.alocacoesEm) e
   * ela é custeio não alocado de D (`custeioNaoAlocado`, o custo por pasto) — uma regra só, sem criar nem perder centavo.
   */
  function temPassagemEm(fx, animalId, D) {
    if (fx.so && !fx.so[animalId]) return true;
    return (fx.permanencias[animalId] || []).some(function (p) { return p.entrada.data <= D; });
  }
  /**
   * A passagem do marco zero em diante que se fechou em D antes do dia de referência de uma alocação de um dia só (revisão da
   * Fase 4, rodada 4, achado 1): a data-base do rateio (o dia em que os animais foram contados) ou a competência do lançamento, fora
   * a passagem aberta ou fechada pelo registro de negócio do lançamento e o rateio pelo período (os dias de permanência, que se
   * repartem pelos trechos). O animal que saiu antes do dia em que foi contado (a venda corrigida para antes da data-base) não estava
   * no rebanho nele: a alocação não vai para a passagem encerrada antes dela (é custeio não alocado de D até que um fato a ponha numa
   * passagem — a volta que cobre o dia). O registro do próprio dia da saída (a aplicação no dia da venda) é da passagem que se fecha.
   */
  function encerradaAntesDaReferencia_(p, l, r, D) {
    if (!p || !p.saida || p.historica || p.saida.data > D) return false;
    if (p.entrada.event_id === l.ancora || p.saida.event_id === l.ancora) return false;
    if (r && vazio_(r.data_base) && !vazio_(r.periodo_fim)) return false;
    var ref = r && !vazio_(r.data_base) ? r.data_base : l.data;
    // O dia da saída ainda é da passagem para o registro do dia (a aplicação, a pesagem no dia da venda: CT-17).
    return !vazio_(ref) && p.saida.data < ref;
  }
  /**
   * As partes de uma alocação entre as passagens do animal em D — a regra única do custo por animal (Custos.alocacoesEm) e do alocado em
   * D das três visões (`alocadasEm`: o custeio não alocado, o custo por pasto, o sanitário, a lista dos lançamentos). `ps`: as passagens
   * do animal em D (as do marco zero em diante começadas até D, ou a histórica). [{passagem (null: a parte que em D não está em animal
   * nenhum — custeio não alocado de D; na aquisição, sem permanência), a}]. O rateio por dias se reparte pelos trechos
   * (`partesPorDias`); as outras vão inteiras para a passagem de `passagemNaLista` — sem ela, a do custeio de antes da primeira passagem
   * do animal (o parto ou a entrada corrigidos para depois da data de referência do rateio: o rateio fica desatualizado, o alerta
   * BASE_RATEIO, e a alocação continua do animal, na primeira passagem dele até D; fuzz das Fases 1 a 4), salvo o custo de aquisição
   * (que é da passagem que o registro de negócio abriu) e o lançamento anterior ao marco zero (da passagem histórica); nunca a passagem
   * encerrada antes do dia de referência (`encerradaAntesDaReferencia_`). Sem passagem do marco zero em diante até D (a entrada
   * corrigida para depois do rateio), a alocação não está em animal nenhum em D (`temPassagemEm`; rodada 1, achado 8). O rateio por
   * dias gravado antes da composição também se reparte aqui (rodada 5, achado 9: a parte dos dias que faltam é custeio não alocado de D
   * nas três visões, como no custo por animal).
   */
  function partesDaAlocacao(fx, l, r, a, ps, D) {
    var partes = partesPorDias(fx, l, r, a, ps, D);
    if (partes) return partes;
    var custeio = l.natureza !== 'AQUISICAO_ANIMAIS' && l.pre_marco_zero !== true;
    var p = passagemNaLista(ps, l, r);
    if (custeio && encerradaAntesDaReferencia_(p, l, r, D)) p = null;
    else if (!p && custeio) p = (ps || [])[0] || null;
    if (l.pre_marco_zero !== true && !temPassagemEm(fx, a.animal_id, D)) p = null;
    return [{ passagem: p, a: a }];
  }
  /** As passagens do animal em D (as do marco zero em diante começadas até D; sem nenhuma, a histórica: Custos.passagens). */
  function passagensEm_(fx, id, D) {
    var lista = (fx.permanencias[id] || []).filter(function (p) { return p.entrada.data <= D; });
    return lista.length ? lista : (fx.historicas || {})[id] || [];
  }
  /**
   * O alocado em D de um lançamento: as alocações pelo rateio que vale em D, cada uma com o valor da parte que está numa passagem do
   * animal em D (`partesDaAlocacao`); a de animal sem passagem até D e a parte do trecho sem passagem ficam de fora (custeio não alocado
   * de D). [{animal_id, valor (a parte alocada em D), base}].
   */
  function alocadasEm(fx, l, D) {
    var r = rateioEm(l, D);
    if (!r) return [];
    var out = [];
    r.alocacoes.forEach(function (a) {
      if (l.pre_marco_zero === true || (fx.so && !fx.so[a.animal_id])) { out.push(a); return; }
      // O custo de aquisição: a alocação de quem tem passagem em D (a passagem dele é a do registro de negócio; sem ela, a conciliação
      // acusa a falta de permanência).
      if (l.natureza === 'AQUISICAO_ANIMAIS') { if (temPassagemEm(fx, a.animal_id, D)) out.push(a); return; }
      var v = 0;
      partesDaAlocacao(fx, l, r, a, passagensEm_(fx, a.animal_id, D), D).forEach(function (x) { if (x.passagem) v += x.a.valor || 0; });
      if (v) out.push(v === a.valor ? a : { animal_id: a.animal_id, valor: v, base: a.base });
    });
    return out;
  }
  /**
   * As alocações de aquisição dos lançamentos que contam em D, cada uma com a sua permanência, pelo rateio que vale em `em`
   * (padrão D; `em` ≥ D é a conta de uma data passada pedida depois: o demonstrativo do período pedido no fim dele).
   */
  function aquisicoes_(fx, D, em) {
    var quando = vazio_(em) ? D : em;
    var out = [];
    fx.lancamentos.forEach(function (l) {
      if (l.natureza !== 'AQUISICAO_ANIMAIS' || l.data > D) return;
      var r = rateioEm(l, quando);
      (r ? r.alocacoes : []).forEach(function (a) { out.push({ l: l, animal_id: a.animal_id, valor: a.valor, p: permanenciaDe_(fx, l, a.animal_id, r) }); });
    });
    return out;
  }
  function paga_(p, D) {
    return p.status === 'LIQUIDADA' && !vazio_(p.data_pagamento) && p.data_pagamento <= D;
  }
  function noPeriodo_(d, de, ate) {
    return !vazio_(d) && (de === null || d >= de) && d <= ate;
  }
  /**
   * Visão 1, o caixa realizado no período [de, ate] (de null = desde o começo): {entradas, saidas, liquido}, em centavos.
   * Todas as naturezas entram; o lançamento anterior ao marco zero não tem parcela.
   */
  function caixa(fx, de, ate) {
    var o = { entradas: 0, saidas: 0, liquido: 0 };
    fx.lancamentos.forEach(function (l) {
      l.parcelas.forEach(function (p) {
        if (p.status !== 'LIQUIDADA' || !noPeriodo_(p.data_pagamento, de, ate)) return;
        if (l.tipo === 'RECEITA') o.entradas += p.valor_pago; else o.saidas += p.valor_pago;
      });
    });
    o.liquido = o.entradas - o.saidas;
    return o;
  }
  /**
   * Visão 2, o resultado gerencial do período [de, ate] (de null = acumulado desde o começo), pedido em `em` (padrão: `ate`;
   * conta só o lançamento com competência até `em`): {receita_venda, outras_receitas, despesas_venda, custo_aquisicao:
   * {vendidos_descartados, mortes, baixas_ajuste, total}, custeio, juros, descontos, total, sem_permanencia}. `juros` é o
   * que reduz o resultado (juros pagos − juros recebidos) e `descontos` o que o aumenta (descontos obtidos − concedidos);
   * `sem_permanencia` = alocação de aquisição de animal que não estava no rebanho (a conciliação acusa).
   */
  function resultado(fx, de, ate, em) {
    var quando = vazio_(em) ? ate : em;
    var o = { receita_venda: 0, outras_receitas: 0, despesas_venda: 0, custo_aquisicao: { vendidos_descartados: 0, mortes: 0, baixas_ajuste: 0, total: 0 }, custeio: 0, juros: 0, descontos: 0, total: 0, sem_permanencia: 0 };
    var antes = de === null ? null : Utils.somaDias(de, -1);
    fx.lancamentos.forEach(function (l) {
      if (l.data > quando) return;
      var linha = RESULTADO_RECEITA[l.natureza] || RESULTADO_DESPESA[l.natureza];
      if (linha) o[linha] += competenciaAte(l, ate) - (antes === null ? 0 : competenciaAte(l, antes));
      l.parcelas.forEach(function (p) {
        if (p.status !== 'LIQUIDADA' || !noPeriodo_(p.data_pagamento, de, ate)) return;
        // Juros e desconto da baixa (07, 2.1): na despesa, juros pagos reduzem e desconto obtido aumenta; na receita, o contrário.
        if (l.tipo === 'RECEITA') { o.juros -= p.juros_multa; o.descontos -= p.desconto; } else { o.juros += p.juros_multa; o.descontos += p.desconto; }
      });
    });
    aquisicoes_(fx, ate, quando).forEach(function (a) {
      if (!a.p) { o.sem_permanencia += a.valor; return; }
      if (a.p.saida && noPeriodo_(a.p.saida.data, de, ate)) o.custo_aquisicao[a.p.saida.linha] += a.valor;
    });
    var ca = o.custo_aquisicao;
    ca.total = ca.vendidos_descartados + ca.mortes + ca.baixas_ajuste;
    o.total = o.receita_venda + o.outras_receitas - o.despesas_venda - ca.total - o.custeio - o.juros + o.descontos;
    return o;
  }
  /**
   * A posição em D (os termos de balanço da identidade): a receber e a pagar (nominal das parcelas não pagas até D, de
   * todas as naturezas), custo de aquisição do rebanho ativo (as alocações de aquisição da permanência aberta em D), insumos
   * em estoque (compras de insumo − consumos), despesa antecipada líquida de receita antecipada (a competência depois de D
   * dos lançamentos que já contam em D), saldo de abertura e não operacional líquido (receita − despesa).
   */
  function posicao(fx, D, em) {
    var o = { a_receber: 0, a_pagar: 0, custo_rebanho_ativo: 0, insumos_estoque: 0, despesa_antecipada: 0, saldo_abertura: 0, nao_operacional: 0 };
    fx.lancamentos.forEach(function (l) {
      if (l.data > D) return;
      l.parcelas.forEach(function (p) {
        if (paga_(p, D)) return;
        if (l.tipo === 'RECEITA') o.a_receber += p.valor; else o.a_pagar += p.valor;
      });
      if (l.natureza === 'ESTOQUE_INSUMOS') o.insumos_estoque += l.valor;
      if (l.consumo) o.insumos_estoque -= l.valor;
      if (RESULTADO_DESPESA[l.natureza]) o.despesa_antecipada += l.valor - competenciaAte(l, D);
      if (RESULTADO_RECEITA[l.natureza]) o.despesa_antecipada -= l.valor - competenciaAte(l, D);
      if (l.abertura) o.saldo_abertura += l.valor;
      if (l.natureza === 'NAO_OPERACIONAL') o.nao_operacional += l.tipo === 'RECEITA' ? l.valor : -l.valor;
    });
    aquisicoes_(fx, D, em).forEach(function (a) {
      if (a.p && a.p.entrada.data <= D && !(a.p.saida && a.p.saida.data <= D)) o.custo_rebanho_ativo += a.valor;
    });
    return o;
  }
  /**
   * A identidade das três visões (07, 2.1), aritmética pura sobre os termos: {esquerda (resultado acumulado), direita,
   * diferenca, fecha}. Termos (centavos): resultado_acumulado, caixa_acumulado, a_receber, a_pagar, custo_rebanho_ativo,
   * insumos_estoque, despesa_antecipada, saldo_abertura, nao_operacional. Termo que não é inteiro → INTERNAL.
   */
  function identidade(t) {
    TERMOS.forEach(function (n) { if (!inteiro_(t[n])) throw Validation.erro('INTERNAL', 'identidade: o termo ' + n + ' precisa ser um inteiro de centavos.'); });
    var direita = t.caixa_acumulado + t.a_receber - t.a_pagar + t.custo_rebanho_ativo + t.insumos_estoque + t.despesa_antecipada - t.saldo_abertura - t.nao_operacional;
    return { esquerda: t.resultado_acumulado, direita: direita, diferenca: t.resultado_acumulado - direita, fecha: t.resultado_acumulado === direita };
  }
  /**
   * Os termos da identidade em D: o resultado e o caixa acumulados até D, a posição em D e a conta da identidade
   * ({data, …TERMOS, sem_permanencia, direita, diferenca, fecha}). `em` (padrão D): o dia em que se pede a conta de D — só muda
   * qual rateio da aquisição vale (o de `em`); a identidade fecha em qualquer `em` ≥ D, porque o custo de quem saiu e o do
   * rebanho ativo repartem as mesmas alocações.
   */
  function termosEm(fx, D, em) {
    var r = resultado(fx, null, D, em);
    var c = caixa(fx, null, D);
    var p = posicao(fx, D, em);
    var t = {
      data: D, resultado_acumulado: r.total, caixa_acumulado: c.liquido, a_receber: p.a_receber, a_pagar: p.a_pagar,
      custo_rebanho_ativo: p.custo_rebanho_ativo, insumos_estoque: p.insumos_estoque, despesa_antecipada: p.despesa_antecipada,
      saldo_abertura: p.saldo_abertura, nao_operacional: p.nao_operacional, sem_permanencia: r.sem_permanencia,
    };
    var i = identidade(t);
    t.direita = i.direita;
    t.diferenca = i.diferenca;
    t.fecha = i.fecha;
    return t;
  }
  /** O primeiro dia com fato financeiro até `ate` (competência, início de período ou pagamento), ou null. */
  function primeiroDia_(fx, ate) {
    var d = null;
    fx.lancamentos.forEach(function (l) {
      [l.data, l.inicio].concat(l.parcelas.map(function (p) { return p.data_pagamento; })).forEach(function (x) { if (!vazio_(x) && x <= ate && (d === null || x < d)) d = x; });
    });
    return d;
  }
  /**
   * A conciliação até `ate` (07, 2.1; CT-19): a identidade no fim de cada mês, do mês do primeiro fato ao de `ate`, e em
   * `ate` (o período inteiro), cada uma pedida no seu dia; e o resultado e o caixa de cada mês, pedidos em `ate`, somando o
   * do período ao centavo. {ate, inicio, meses: [{mes, fim, resultado (pedido no fim do mês), caixa, termos}], periodo:
   * {resultado, caixa, termos}, fecha, problemas: [texto]}. Sem fato financeiro: nenhum mês, e fecha.
   */
  function conferir(fx, ate) {
    exigirData_(ate, 'ate');
    var inicio = primeiroDia_(fx, ate);
    var problemas = [];
    var lista = [];
    var somaR = 0;
    var somaC = 0;
    meses(inicio, ate).forEach(function (m) {
      var de = m + '-01';
      var fim = fimDoMes_(m) < ate ? fimDoMes_(m) : ate;
      var t = termosEm(fx, fim);
      var cm = caixa(fx, de, fim);
      if (!t.fecha) problemas.push('Em ' + br_(fim) + ' as três visões não fecham: resultado acumulado de ' + reais_(t.resultado_acumulado) + ' e ' + reais_(t.direita) + ' pelo caixa e pela posição (diferença de ' + reais_(t.diferenca) + ').');
      if (t.sem_permanencia) problemas.push('Em ' + br_(fim) + ', ' + reais_(t.sem_permanencia) + ' de custo de aquisição estão alocados a animal que não estava no rebanho.');
      somaR += resultado(fx, de, fim, ate).total;
      somaC += cm.liquido;
      lista.push({ mes: m, fim: fim, resultado: resultado(fx, de, fim), caixa: cm, termos: t });
    });
    var periodo = { resultado: resultado(fx, null, ate), caixa: caixa(fx, null, ate), termos: termosEm(fx, ate) };
    if (!periodo.termos.fecha) problemas.push('No período inteiro (até ' + br_(ate) + ') as três visões não fecham: diferença de ' + reais_(periodo.termos.diferenca) + '.');
    if (lista.length && somaR !== periodo.resultado.total) problemas.push('O resultado dos meses soma ' + reais_(somaR) + ' e o do período, ' + reais_(periodo.resultado.total) + '.');
    if (lista.length && somaC !== periodo.caixa.liquido) problemas.push('O caixa dos meses soma ' + reais_(somaC) + ' e o do período, ' + reais_(periodo.caixa.liquido) + '.');
    return { ate: ate, inicio: inicio, meses: lista, periodo: periodo, fecha: problemas.length === 0, problemas: problemas };
  }

  // ------------------------------------------------------------------ resultado gerencial (Fase 4, E4.5) ----
  var MESES_ROTULO = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  /** Os grupos do custeio na ordem do plano de contas (03a, 4.13: os blocos B, C e D da §11). */
  var GRUPOS_CUSTEIO = ['CUSTO_DIRETO', 'CUSTO_OPERACIONAL', 'DESPESA_ADMINISTRATIVA'];
  var ROTULO_GRUPO = { CUSTO_DIRETO: 'Custos diretos', CUSTO_OPERACIONAL: 'Custos operacionais', DESPESA_ADMINISTRATIVA: 'Despesas administrativas' };
  /** As linhas do custo de aquisição de quem saiu (07, 2.1, CA), na ordem. */
  var LINHAS_CA = [['vendidos_descartados', 'Vendidos e descartados'], ['mortes', 'Mortes'], ['baixas_ajuste', 'Baixas por ajuste de inventário']];
  /** O limite de colunas do demonstrativo (dez anos de meses). */
  var MAX_COLUNAS = 120;
  /** Os termos da ponte de um período (a identidade aplicada às variações; 07, 2.1), na ordem da fórmula. */
  var PONTE = ['resultado', 'caixa', 'a_receber', 'a_pagar', 'custo_rebanho_ativo', 'insumos_estoque', 'despesa_antecipada', 'saldo_abertura', 'nao_operacional'];

  /** As colunas do período [de, ate]: os meses, cortados nas pontas. [{chave (yyyy-MM), inicio, fim, rotulo}]. */
  function colunas(de, ate) {
    return meses(de, ate).map(function (m) {
      var ini = m + '-01' < de ? de : m + '-01';
      var fim = fimDoMes_(m) > ate ? ate : fimDoMes_(m);
      return { chave: m, inicio: ini, fim: fim, rotulo: MESES_ROTULO[Number(m.slice(5, 7)) - 1] + '/' + m.slice(0, 4) };
    });
  }
  /** A parte da competência de `l` em [ini, fim] (centavos): a conta da 1.1 até o fim menos a conta até a véspera do início. */
  function competenciaEntre(l, ini, fim) {
    return competenciaAte(l, fim) - competenciaAte(l, Utils.somaDias(ini, -1));
  }
  /**
   * A ponte de um período (a conciliação linha a linha; 07, 2.1): os termos da identidade no fim (`t1`) menos os da véspera do
   * início (`t0`), cada um pedido no mesmo dia. Resultado do período = caixa do período + Δ a receber − Δ a pagar + Δ custo de
   * aquisição do rebanho ativo (a variação do estoque de rebanho) + Δ insumos em estoque (a do estoque de insumos) + Δ despesa
   * antecipada − Δ saldo de abertura − Δ não operacional. Aritmética pura, pela mesma `identidade`: {resultado, caixa,
   * a_receber, a_pagar, custo_rebanho_ativo, insumos_estoque, despesa_antecipada, saldo_abertura, nao_operacional (as
   * variações), direita, diferenca, fecha}. Termo que não é inteiro → INTERNAL.
   */
  function ponte(t0, t1) {
    var v = {};
    TERMOS.forEach(function (n) { v[n] = (t1 || {})[n] - (t0 || {})[n]; });
    var i = identidade(v);
    return {
      resultado: v.resultado_acumulado, caixa: v.caixa_acumulado, a_receber: v.a_receber, a_pagar: v.a_pagar, custo_rebanho_ativo: v.custo_rebanho_ativo,
      insumos_estoque: v.insumos_estoque, despesa_antecipada: v.despesa_antecipada, saldo_abertura: v.saldo_abertura, nao_operacional: v.nao_operacional,
      direita: i.direita, diferenca: i.diferenca, fecha: i.fecha,
    };
  }
  /**
   * O custeio do período [de, ate] não alocado a nenhum animal, pedido em `ate` (07, 2.1, "Visão 3": a tela mostra ao lado
   * "custeio não alocado do período"): de cada lançamento de custeio, o que não foi alocado pelo rateio que vale em `ate`, na
   * mesma competência do lançamento (a 1.1: a parte do período, sem criar nem perder centavo).
   */
  function custeioNaoAlocado(fx, de, ate) {
    var s = 0;
    fx.lancamentos.forEach(function (l) {
      if (l.natureza !== 'CUSTEIO' || l.data > ate) return;
      var na = l.valor - alocadasEm(fx, l, ate).reduce(function (t, a) { return t + a.valor; }, 0);
      if (na > 0) s += competenciaEntre({ valor: na, data: l.data, inicio: l.inicio, fim: l.fim }, de, ate);
    });
    return s;
  }
  /** Uma linha do demonstrativo, com um valor por coluna (centavos, positivos: o sinal é o da seção). */
  function linhaDre_(chave, rotulo, n, extra) {
    var x = { chave: chave, rotulo: rotulo, valores: [], total: 0 };
    for (var k = 0; k < n; k++) x.valores.push(0);
    Object.keys(extra || {}).forEach(function (c) { x[c] = extra[c]; });
    return x;
  }
  function somarNa_(linha, k, v) {
    linha.valores[k] += v;
    linha.total += v;
  }
  /** As linhas por conta de uma seção, na ordem do plano de contas (a ordem, o código), sem as zeradas no período. */
  function contasDaSecao_(mapa) {
    return Object.keys(mapa).map(function (k) { return mapa[k]; }).filter(function (x) { return x.valores.some(function (v) { return v !== 0; }); })
      .sort(function (a, b) { return (a.ordem - b.ordem) || (a.codigo < b.codigo ? -1 : a.codigo > b.codigo ? 1 : 0); });
  }
  /**
   * O resultado gerencial do período [de, ate] mês a mês, pedido em `ate` (07, seção 2.1; 08, seção 3, "Financeiro: fluxo e
   * resultado"): as receitas e as despesas por natureza e por conta (RV, OR, DV; o custeio por grupo e por conta, pela competência
   * por período da 1.1), o custo de aquisição de quem saiu (vendidos e descartados, mortes, baixas por ajuste), os juros e os
   * descontos das baixas e o resultado de cada mês e do período; ao lado, o caixa líquido, o custeio não alocado aos animais, o
   * que ficou fora do resultado (a compra de animais e de insumos, o não operacional), os estoques no custo (rebanho e insumos:
   * o do início, o que entrou, o que saiu e o do fim) e a ponte de cada mês e do período (a conciliação linha a linha), e a
   * identidade acumulada em `ate`. `detalhe`: os lançamentos de cada conta e os animais de cada linha do custo de aquisição.
   * Compra de animais e de insumos e o não operacional não entram no resultado (07, 2.1; RN-083).
   */
  function demonstrativo(fx, de, ate, opcoes) {
    var o = opcoes || {};
    exigirData_(de, 'de');
    exigirData_(ate, 'ate');
    var cols = colunas(de, ate);
    var n = cols.length;
    var contas = fx.contas || {};
    var porConta = { RV: {}, OR: {}, DV: {}, CT: {} };
    var secao = { RV: linhaDre_('RV', 'Receita de venda de animais', n, { sinal: 1 }), OR: linhaDre_('OR', 'Outras receitas', n, { sinal: 1 }), DV: linhaDre_('DV', 'Despesas de venda', n, { sinal: -1 }), CT: linhaDre_('CT', 'Custeio', n, { sinal: -1 }) };
    var grupos = {};
    GRUPOS_CUSTEIO.forEach(function (g) { grupos[g] = linhaDre_(g, ROTULO_GRUPO[g], n, { grupo: g, contas: {} }); });
    var ca = linhaDre_('CA', 'Custo de aquisição dos animais que saíram', n, { sinal: -1 });
    var caLinhas = {};
    LINHAS_CA.forEach(function (x) { caLinhas[x[0]] = linhaDre_(x[0], x[1], n, o.detalhe ? { animais: [] } : {}); });
    var juros = linhaDre_('J', 'Juros e multas das baixas', n, { sinal: -1 });
    var descontos = linhaDre_('DB', 'Descontos das baixas', n, { sinal: 1 });
    var naoAlocado = linhaDre_('NAO_ALOCADO', 'Custeio não alocado aos animais', n);
    var fora = { aquisicao: linhaDre_('AQUISICAO', 'Compra de animais e saldo de abertura (vira custo quando o animal sai)', n), insumos: linhaDre_('INSUMOS', 'Compra de insumos (vira custo quando é aplicado)', n), nao_operacional: linhaDre_('NAO_OPERACIONAL', 'Não operacional líquido (aportes, retiradas, empréstimos)', n) };
    var secaoDaNatureza = { RECEITA_VENDA_ANIMAIS: 'RV', OUTRA_RECEITA: 'OR', DESPESA_VENDA: 'DV', CUSTEIO: 'CT' };
    function linhaConta(sec, l) {
      var c = contas[l.conta_id] || {};
      var k = l.conta_id || '-';
      var mapa = sec === 'CT' ? (grupos[GRUPOS_CUSTEIO.indexOf(l.grupo) >= 0 ? l.grupo : 'DESPESA_ADMINISTRATIVA'].contas) : porConta[sec];
      if (!mapa[k]) mapa[k] = linhaDre_('CONTA:' + k, c.nome || 'Conta sem cadastro', n, { conta_id: l.conta_id || null, codigo: c.codigo || '', nome: c.nome || null, ordem: typeof c.ordem === 'number' ? c.ordem : 0, lancamentos: o.detalhe ? [] : undefined });
      return mapa[k];
    }
    fx.lancamentos.forEach(function (l) {
      if (l.data > ate) return;
      var sec = secaoDaNatureza[l.natureza];
      var naoAloc = null;
      if (l.natureza === 'CUSTEIO') {
        var aloc = alocadasEm(fx, l, ate).reduce(function (s, a) { return s + a.valor; }, 0);
        naoAloc = { valor: l.valor - aloc, data: l.data, inicio: l.inicio, fim: l.fim };
      }
      cols.forEach(function (c, k) {
        var v = competenciaEntre(l, c.inicio, c.fim);
        if (sec && v) {
          somarNa_(secao[sec], k, v);
          var lc = linhaConta(sec, l);
          somarNa_(lc, k, v);
          if (sec === 'CT') somarNa_(grupos[GRUPOS_CUSTEIO.indexOf(l.grupo) >= 0 ? l.grupo : 'DESPESA_ADMINISTRATIVA'], k, v);
        }
        if (naoAloc && naoAloc.valor > 0) somarNa_(naoAlocado, k, competenciaEntre(naoAloc, c.inicio, c.fim));
        if (l.natureza === 'AQUISICAO_ANIMAIS') somarNa_(fora.aquisicao, k, v);
        if (l.natureza === 'ESTOQUE_INSUMOS') somarNa_(fora.insumos, k, v);
        if (l.natureza === 'NAO_OPERACIONAL') somarNa_(fora.nao_operacional, k, l.tipo === 'RECEITA' ? v : -v);
        l.parcelas.forEach(function (p) {
          if (p.status !== 'LIQUIDADA' || !noPeriodo_(p.data_pagamento, c.inicio, c.fim)) return;
          var sinal = l.tipo === 'RECEITA' ? -1 : 1;
          if (p.juros_multa) somarNa_(juros, k, sinal * p.juros_multa);
          if (p.desconto) somarNa_(descontos, k, sinal * p.desconto);
        });
      });
      if (o.detalhe && sec) {
        var parte = competenciaEntre(l, de, ate);
        if (parte) linhaConta(sec, l).lancamentos.push({ financial_id: l.financial_id, event_id: l.event_id, event_type: l.event_type, descricao: l.descricao, data_competencia: l.data, competencia_inicio: l.inicio, competencia_fim: l.fim, valor_lancamento: l.valor, valor: parte });
      }
    });
    var comCusto = [];
    aquisicoes_(fx, ate, ate).forEach(function (a) {
      if (a.p) comCusto.push(a.p);
      if (!a.p || !a.p.saida) return;
      cols.forEach(function (c, k) {
        if (!noPeriodo_(a.p.saida.data, c.inicio, c.fim)) return;
        somarNa_(ca, k, a.valor);
        somarNa_(caLinhas[a.p.saida.linha], k, a.valor);
      });
      if (o.detalhe && noPeriodo_(a.p.saida.data, de, ate)) caLinhas[a.p.saida.linha].animais.push({ animal_id: a.animal_id, financial_id: a.l.financial_id, data_saida: a.p.saida.data, tipo_saida: a.p.saida.tipo, valor: a.valor });
    });
    // O resultado parcial (07, seção 6): quem saiu no período sem custo de aquisição conhecido (o rebanho inicial sem valor de
    // abertura; o nascido custa 0,00) deixa o custo dele fora do resultado — o número sai rotulado, nunca com zero inventado.
    var semCusto = 0;
    Object.keys(fx.permanencias).forEach(function (id) {
      fx.permanencias[id].forEach(function (p) {
        if (p.saida && noPeriodo_(p.saida.data, de, ate) && p.entrada.tipo !== 'NASCIMENTO' && comCusto.indexOf(p) < 0) semCusto++;
      });
    });
    // O resultado de cada coluna (07, 2.1): RV + OR − DV − CA − CT − J + DB.
    var res = linhaDre_('RESULTADO', 'Resultado', n);
    for (var k = 0; k < n; k++) somarNa_(res, k, secao.RV.valores[k] + secao.OR.valores[k] - secao.DV.valores[k] - ca.valores[k] - secao.CT.valores[k] - juros.valores[k] + descontos.valores[k]);
    // Ao lado: o caixa líquido, os estoques no custo e a ponte de cada coluna e do período (os termos pedidos em `ate`).
    var t0 = termosEm(fx, Utils.somaDias(de, -1), ate);
    var anterior = t0;
    var caixaCols = [];
    var estoques = [];
    var pontes = [];
    cols.forEach(function (c, k) {
      var t1 = termosEm(fx, c.fim, ate);
      caixaCols.push(caixa(fx, c.inicio, c.fim));
      var insEntrada = fora.insumos.valores[k];
      estoques.push({
        rebanho: { inicio: anterior.custo_rebanho_ativo, entradas: t1.custo_rebanho_ativo - anterior.custo_rebanho_ativo + ca.valores[k], saidas: ca.valores[k], fim: t1.custo_rebanho_ativo },
        insumos: { inicio: anterior.insumos_estoque, entradas: insEntrada, saidas: anterior.insumos_estoque + insEntrada - t1.insumos_estoque, fim: t1.insumos_estoque },
      });
      pontes.push(ponte(anterior, t1));
      anterior = t1;
    });
    var tFim = anterior;
    var pontePeriodo = ponte(t0, tFim);
    var caixaPeriodo = caixa(fx, de, ate);
    var problemas = [];
    pontes.forEach(function (p, k) {
      if (!p.fecha) problemas.push('Em ' + cols[k].rotulo + ' a ponte não fecha: diferença de ' + reais_(p.diferenca) + '.');
      if (p.resultado !== res.valores[k]) problemas.push('Em ' + cols[k].rotulo + ' o resultado das linhas (' + reais_(res.valores[k]) + ') difere do das três visões (' + reais_(p.resultado) + ').');
    });
    if (!pontePeriodo.fecha) problemas.push('No período a ponte não fecha: diferença de ' + reais_(pontePeriodo.diferenca) + '.');
    if (!tFim.fecha) problemas.push('Em ' + br_(ate) + ' as três visões acumuladas não fecham: diferença de ' + reais_(tFim.diferenca) + '.');
    var secoes = [
      Object.assign(secao.RV, { contas: contasDaSecao_(porConta.RV) }),
      Object.assign(secao.OR, { contas: contasDaSecao_(porConta.OR) }),
      Object.assign(secao.DV, { contas: contasDaSecao_(porConta.DV) }),
      Object.assign(ca, { linhas: LINHAS_CA.map(function (x) { return caLinhas[x[0]]; }) }),
      Object.assign(secao.CT, { grupos: GRUPOS_CUSTEIO.map(function (g) { var x = grupos[g]; x.contas = contasDaSecao_(x.contas); return x; }).filter(function (x) { return x.total !== 0 || x.valores.some(function (v) { return v !== 0; }); }) }),
      juros, descontos,
    ];
    return {
      de: de, ate: ate, colunas: cols, secoes: secoes, resultado: res,
      caixa: { colunas: caixaCols, periodo: caixaPeriodo },
      custeio_nao_alocado: naoAlocado,
      fora_do_resultado: [fora.aquisicao, fora.insumos, fora.nao_operacional],
      estoques: { colunas: estoques, periodo: {
        rebanho: { inicio: t0.custo_rebanho_ativo, entradas: tFim.custo_rebanho_ativo - t0.custo_rebanho_ativo + ca.total, saidas: ca.total, fim: tFim.custo_rebanho_ativo },
        insumos: { inicio: t0.insumos_estoque, entradas: fora.insumos.total, saidas: t0.insumos_estoque + fora.insumos.total - tFim.insumos_estoque, fim: tFim.insumos_estoque },
      } },
      ponte: { colunas: pontes, periodo: pontePeriodo },
      identidade: tFim,
      parcial: semCusto ? { cabecas: semCusto, mensagem: 'Parcial: ' + semCusto + (semCusto === 1 ? ' cabeça saiu' : ' cabeças saíram') + ' no período sem custo de aquisição conhecido (o custo delas não entra no resultado).' } : null,
      fecha: problemas.length === 0, problemas: problemas,
    };
  }
  /**
   * O recorte do resultado gerencial e do caixa para o painel (07, seção 9: itens 12, 13 e 14 e o G8; CONTRATOS, seção 73): as
   * linhas do demonstrativo (RV, OR, DV, o custeio por grupo, o custo de aquisição de quem saiu, os juros e os descontos das baixas
   * e o resultado de cada mês e do período, pedido em `ate`) pelas mesmas regras dele (a competência da 1.1, `competenciaEntre`;
   * o alocado em D, `alocadasEm`; as aquisições de `aquisicoes_`), só com o que o filtro do painel alcança. Sem filtro, os números
   * são os do demonstrativo, coluna a coluna (o teste de consistência confere). f (tudo opcional):
   * - `lancamento(l)`: o lançamento entra no recorte (Pr: a propriedade gravada nele; o custo de aquisição de quem saiu vai pela
   *   propriedade do lançamento da compra);
   * - `saida(animalId, saida)`: a saída do animal entra no recorte (a contagem do "parcial": quem saiu sem custo conhecido);
   * - `atribuir` (o tratamento A: pasto, sexo ou categoria): {pasto (o do filtro ou null), porAnimal (há sexo ou categoria),
   *   animal(animalId, data, comPasto) (o animal casa com o filtro pelos atributos na data; `comPasto` false ignora o pasto), saida
   *   (animalId, saida) (o custo de aquisição de quem saiu, pelos atributos na saída)}. Cada lançamento conta pela parte alocada a
   *   animais do filtro, pelos atributos na data de competência; no filtro de pasto, o lançamento com pasto conta inteiro para o
   *   pasto dele (com sexo ou categoria, pela parte alocada aos animais deles) e fica fora da soma por alocações. O que não está
   *   alocado a animal nenhum (e os juros e descontos das baixas) vai para `nao_atribuida`; o caixa fica null (parcela não tem
   *   animal: o tratamento N).
   * → {colunas, receita_venda, outras_receitas, despesas_venda, custeio (com `grupos`), custo_aquisicao, juros, descontos,
   * resultado (cada um {valores, total}), nao_atribuida (null sem `atribuir`; senão as mesmas linhas e o resultado do que não
   * foi atribuído), caixa ({colunas, periodo} ou null), parcial ({cabecas, mensagem} ou null)}.
   */
  function recorte(fx, de, ate, f) {
    var o = f || {};
    exigirData_(de, 'de');
    exigirData_(ate, 'ate');
    var cols = colunas(de, ate);
    var n = cols.length;
    var entra = o.lancamento || function () { return true; };
    var at = o.atribuir || null;
    var nova = function () { return linhaDre_('', '', n); };
    var linhasDe = function () {
      var x = { receita_venda: nova(), outras_receitas: nova(), despesas_venda: nova(), custeio: nova(), custo_aquisicao: nova(), juros: nova(), descontos: nova(), resultado: nova() };
      x.custeio.grupos = {};
      GRUPOS_CUSTEIO.forEach(function (g) { x.custeio.grupos[g] = nova(); });
      return x;
    };
    var limpa = function (x) { return { valores: x.valores, total: x.total }; };
    var r = linhasDe();
    var na = at ? linhasDe() : null;
    var linhaDaNatureza = { RECEITA_VENDA_ANIMAIS: 'receita_venda', OUTRA_RECEITA: 'outras_receitas', DESPESA_VENDA: 'despesas_venda', CUSTEIO: 'custeio' };
    var noRecorte = fx.lancamentos.filter(function (l) { return l.data <= ate && entra(l); });
    // A parte de cada lançamento que o filtro alcança (`atribuida`) e a que não está em animal nenhum (`fora`), em centavos; pelas
    // alocações, também as alocações (`alocs`) e quais o filtro alcança (`sim`).
    function partes(l) {
      if (!at) return { atribuida: l.valor, fora: 0 };
      var doPasto = !vazio_(at.pasto) && !vazio_(l.pasture_id);
      if (doPasto && l.pasture_id !== at.pasto) return { atribuida: 0, fora: 0 };
      if (doPasto && !at.porAnimal) return { atribuida: l.valor, fora: 0 };
      var alocs = alocadasEm(fx, l, ate);
      var alocado = 0;
      var sim = alocs.map(function (a) { alocado += a.valor; return !!at.animal(a.animal_id, l.data, !doPasto); });
      return { alocs: alocs, sim: sim, fora: l.valor - alocado };
    }
    var comp = function (l, valor, c) { return valor ? competenciaEntre({ valor: valor, data: l.data, inicio: l.inicio, fim: l.fim }, c.inicio, c.fim) : 0; };
    // A parte do mês (coluna c): o não atribuído pela competência do não alocado (a mesma do custeio não alocado do
    // demonstrativo) e a parte alocada do mês (a do lançamento menos a do não alocado) repartida entre as alocações pelo maior
    // resto (Utils.ratear), a mesma repartição com qualquer filtro: fêmeas + machos + não atribuído = o mês do lançamento, sem
    // criar nem perder centavo (a competência de cada parte arredondada à parte podia somar um centavo a mais ou a menos).
    function naColuna(l, p, c) {
      if (!p.alocs) return { atribuida: comp(l, p.atribuida, c), fora: comp(l, p.fora, c) };
      var fora = comp(l, p.fora, c);
      var aloc = comp(l, l.valor, c) - fora;
      if (!aloc || !p.sim.some(Boolean)) return { atribuida: 0, fora: fora };
      var partes = Utils.ratear(Math.abs(aloc), p.alocs.map(function (a, i) { return { chave: a.animal_id + '#' + i, base: Math.max(0, a.valor) }; })).itens;
      var atribuida = partes.reduce(function (t, x, i) { return p.sim[i] ? t + x.valor : t; }, 0);
      return { atribuida: aloc < 0 ? -atribuida : atribuida, fora: fora };
    }
    function somar(linhas, chave, l, v, k) {
      if (!v) return;
      somarNa_(linhas[chave], k, v);
      if (chave === 'custeio') somarNa_(linhas.custeio.grupos[GRUPOS_CUSTEIO.indexOf(l.grupo) >= 0 ? l.grupo : 'DESPESA_ADMINISTRATIVA'], k, v);
    }
    noRecorte.forEach(function (l) {
      var chave = linhaDaNatureza[l.natureza];
      var p = chave ? partes(l) : null;
      cols.forEach(function (c, k) {
        if (chave) {
          var x = naColuna(l, p, c);
          somar(r, chave, l, x.atribuida, k);
          if (na) somar(na, chave, l, x.fora, k);
        }
        l.parcelas.forEach(function (pc) {
          if (pc.status !== 'LIQUIDADA' || !noPeriodo_(pc.data_pagamento, c.inicio, c.fim)) return;
          // Juros e desconto da baixa (07, 2.1); no tratamento A, a baixa não tem animal: fica no não atribuído.
          var destino = na || r;
          var sinal = l.tipo === 'RECEITA' ? -1 : 1;
          if (pc.juros_multa) somarNa_(destino.juros, k, sinal * pc.juros_multa);
          if (pc.desconto) somarNa_(destino.descontos, k, sinal * pc.desconto);
        });
      });
    });
    var comCusto = [];
    aquisicoes_(fx, ate, ate).forEach(function (a) {
      if (a.p) comCusto.push(a.p);
      if (!a.p || !a.p.saida || !entra(a.l) || (at && !at.saida(a.animal_id, a.p.saida))) return;
      cols.forEach(function (c, k) { if (noPeriodo_(a.p.saida.data, c.inicio, c.fim)) somarNa_(r.custo_aquisicao, k, a.valor); });
    });
    var semCusto = 0;
    Object.keys(fx.permanencias).forEach(function (id) {
      fx.permanencias[id].forEach(function (p) {
        if (p.saida && noPeriodo_(p.saida.data, de, ate) && p.entrada.tipo !== 'NASCIMENTO' && comCusto.indexOf(p) < 0 && (!o.saida || o.saida(id, p.saida))) semCusto++;
      });
    });
    [r, na].forEach(function (x) {
      if (!x) return;
      for (var k = 0; k < n; k++) somarNa_(x.resultado, k, x.receita_venda.valores[k] + x.outras_receitas.valores[k] - x.despesas_venda.valores[k] - x.custo_aquisicao.valores[k] - x.custeio.valores[k] - x.juros.valores[k] + x.descontos.valores[k]);
    });
    var fechar = function (x) {
      var out = {};
      Object.keys(x).forEach(function (kk) { out[kk] = limpa(x[kk]); });
      out.custeio.grupos = GRUPOS_CUSTEIO.map(function (g) { return { grupo: g, rotulo: ROTULO_GRUPO[g], valores: x.custeio.grupos[g].valores, total: x.custeio.grupos[g].total }; });
      return out;
    };
    var out = fechar(r);
    out.colunas = cols;
    out.nao_atribuida = na ? fechar(na) : null;
    out.caixa = at ? null : { colunas: cols.map(function (c) { return caixa({ lancamentos: noRecorte }, c.inicio, c.fim); }), periodo: caixa({ lancamentos: noRecorte }, de, ate) };
    out.parcial = semCusto ? { cabecas: semCusto, mensagem: 'Parcial: ' + semCusto + (semCusto === 1 ? ' cabeça saiu' : ' cabeças saíram') + ' no período sem custo de aquisição conhecido (o custo delas não entra no resultado).' } : null;
    return out;
  }
  /** O período do pedido do resultado: {de, ate} pelo ano, pelo mês ou pelas datas (padrão: o ano de hoje até hoje). */
  function periodoDoResultado_(o, hoje) {
    var erro = function (mensagem, campo, codigo) { return Validation.erro('VALIDATION', mensagem, [{ codigo: codigo || 'FORMATO_INVALIDO', campo: campo, mensagem: mensagem }]); };
    var de;
    var ate;
    if (!vazio_(o.mes)) {
      if (typeof o.mes !== 'string' || !/^\d{4}-\d{2}$/.test(o.mes) || !Utils.dataValida(o.mes + '-01')) throw erro('Informe o mês como ano e mês (aaaa-mm).', 'mes');
      de = o.mes + '-01';
      ate = fimDoMes_(o.mes);
    } else if (!vazio_(o.ano)) {
      var ano = String(o.ano);
      if (!/^\d{4}$/.test(ano)) throw erro('Informe o ano com quatro algarismos.', 'ano');
      de = ano + '-01-01';
      ate = ano + '-12-31';
    } else {
      de = vazio_(o.de) ? (vazio_(hoje) ? null : hoje.slice(0, 4) + '-01-01') : o.de;
      ate = vazio_(o.ate) ? hoje : o.ate;
      exigirData_(de, 'de');
      exigirData_(ate, 'ate');
      if (!vazio_(hoje) && ate > hoje) throw erro('O resultado vai até hoje: escolha hoje ou uma data passada.', 'ate', 'DATA_FUTURA');
    }
    if (!vazio_(hoje) && de > hoje) throw erro('Esse período ainda não começou: o resultado é de um período até hoje.', vazio_(o.mes) ? (vazio_(o.ano) ? 'de' : 'ano') : 'mes', 'DATA_FUTURA');
    // O mês e o ano em curso vão até hoje (o resto ainda não aconteceu).
    if (!vazio_(hoje) && ate > hoje) ate = hoje;
    if (de > ate) throw erro('O início (' + Timeline.dataBr(de) + ') é depois do fim (' + Timeline.dataBr(ate) + ').', 'de', 'PERIODO_INVERTIDO');
    if (colunas(de, ate).length > MAX_COLUNAS) throw erro('Período longo demais: até ' + MAX_COLUNAS + ' meses.', 'de', 'VALOR_FORA_DA_FAIXA');
    return { de: de, ate: ate };
  }
  /** Os animais citados no detalhe do custo de aquisição: o código interno e o brinco do dia da saída (Timeline.brincoEm). */
  function nomearAnimais_(tx, dre) {
    var f = Timeline.fonte(tx);
    dre.secoes.forEach(function (s) {
      (s.linhas || []).forEach(function (x) {
        (x.animais || []).forEach(function (a) {
          var an = tx.repo.porId('ANIMAIS', a.animal_id) || {};
          a.codigo_interno = an.codigo_interno || null;
          a.brinco = Timeline.brincoEm(f, a.animal_id, a.data_saida);
        });
      });
    });
  }
  /**
   * Consulta `financeiro.resultado` (rota canônica; 08, seção 3): o demonstrativo do período, pedido em `ate`. dados: {ano?
   * (aaaa), mes? (aaaa-mm), de?, ate? (padrão: de 1º de janeiro até hoje), detalhe? (os lançamentos de cada conta e os animais
   * do custo de aquisição)}. O mês e o ano em curso vão até hoje. Data inválida → FORMATO_INVALIDO; depois de hoje → DATA_FUTURA;
   * invertido → PERIODO_INVERTIDO; mais de 120 meses → VALOR_FORA_DA_FAIXA. Fim antes do marco zero → as colunas vazias e o
   * motivo ANTERIOR_AO_MARCO_ZERO (P9); começo antes dele → `antes_do_marco_zero` (a conta começa no marco zero: o histórico
   * anterior fica fora das três visões).
   */
  function consultaResultado(dados) {
    var o = dados || {};
    return {
      rota: 'financeiro.resultado', dados: o, reads: leituras(), acessoCru: true,
      tratador: function (tx) {
        var p = periodoDoResultado_(o, tx.hoje);
        var fx = fatos(tx);
        var mz = fx.marco_zero;
        if (!vazio_(mz) && p.ate < mz) {
          return { de: p.de, ate: p.ate, marco_zero: mz, motivo: 'ANTERIOR_AO_MARCO_ZERO', mensagem: 'O período termina antes do marco zero (' + Timeline.dataBr(mz) + '): o que veio antes não entra nas contas do sistema.', colunas: [], secoes: [], resultado: null };
        }
        var dre = demonstrativo(fx, p.de, p.ate, { detalhe: o.detalhe === true });
        if (o.detalhe === true) nomearAnimais_(tx, dre);
        dre.marco_zero = mz;
        dre.motivo = null;
        dre.antes_do_marco_zero = !vazio_(mz) && p.de < mz;
        return dre;
      },
    };
  }
  function resultadoGerencial(ctx, dados) {
    return UnitOfWork.read(ctx, consultaResultado(dados));
  }

  /**
   * Consulta `financeiro.conciliacao` (sem tela no MVP: o teste CT-19, o teste aleatório e a conferência do dono; 07, 2.1): a
   * conciliação até `ate` (padrão: hoje no fuso da fazenda), sobre as linhas vigentes. `ate` depois de hoje → VALIDATION
   * DATA_FUTURA; `ate` que não é data → VALIDATION FORMATO_INVALIDO.
   */
  function consulta(dados) {
    var o = dados || {};
    return {
      rota: 'financeiro.conciliacao', dados: o, reads: leituras(), acessoCru: true,
      tratador: function (tx) {
        var ate = vazio_(o.ate) ? tx.hoje : o.ate;
        exigirData_(ate, 'ate');
        if (!vazio_(tx.hoje) && ate > tx.hoje) throw Validation.erro('VALIDATION', 'A conciliação vai até hoje: escolha hoje ou uma data passada.', [{ codigo: 'DATA_FUTURA', campo: 'ate', mensagem: 'A data ainda não chegou.' }]);
        return conferir(fatos(tx), ate);
      },
    };
  }
  function consultar(ctx, dados) {
    return UnitOfWork.read(ctx, consulta(dados));
  }

  return {
    LINHA_SAIDA: LINHA_SAIDA,
    TERMOS: TERMOS,
    PONTE: PONTE,
    meses: meses,
    colunas: colunas,
    porMes: porMes,
    competenciaAte: competenciaAte,
    competenciaEntre: competenciaEntre,
    leituras: leituras,
    fatos: fatos,
    passagemNaLista: passagemNaLista,
    partesPorDias: partesPorDias,
    diasPorPassagem: diasPorPassagem,
    partesDaAlocacao: partesDaAlocacao,
    rateioEm: rateioEm,
    alocacoesEm: alocacoesEm,
    alocadasEm: alocadasEm,
    temPassagemEm: temPassagemEm,
    caixa: caixa,
    resultado: resultado,
    posicao: posicao,
    identidade: identidade,
    termosEm: termosEm,
    conferir: conferir,
    ponte: ponte,
    custeioNaoAlocado: custeioNaoAlocado,
    demonstrativo: demonstrativo,
    recorte: recorte,
    MAX_COLUNAS: MAX_COLUNAS,
    consulta: consulta,
    consultar: consultar,
    consultaResultado: consultaResultado,
    resultadoGerencial: resultadoGerencial,
  };
})();
