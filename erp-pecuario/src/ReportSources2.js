/**
 * ReportSources2 — as fontes dos relatórios 10 a 17 do catálogo (07, seção 10; 08, seção 13; CONTRATOS, seção 75). Como as dos
 * relatórios 2 a 9 (ReportSources), cada fonte monta as linhas a partir da função de domínio que já faz aquela conta para a
 * tela (o número tem uma fonte só): o ganho atribuído por pasto da tela de pesagens (WeightService.ganhosDoPeriodo), o item
 * sanitário da ficha (HealthService.aplicacoesNoPeriodo), as fêmeas e os indicadores da estação da tela Reprodução
 * (ReproductionService.femeasDaEstacao, indicadoresDasEstacoes), as mortes do painel com a taxa (InventoryService.mortalidade), o
 * custo por animal e por pasto da tela Financeiro: custos (Custos.listaAnimais, listaPastos), o fluxo de caixa (Caixa.fluxo) e a
 * valoração do patrimônio (Patrimonio.grupos).
 *
 * Cada fonte: montar(L, v) → {motivo, linhas: [{chave, valores, motivos, grupo?}], totais: {id: {valor, motivo, n}} (os de regra
 * FONTE), subtotais?: {valor do grupo: {id: {valor, motivo, n}}} (os FONTE `por_grupo` de cada grupo dos subtotais), avisos}.
 * `v`: os filtros lidos (ReportService.lerFiltros). A data da consulta é o fim do período (P) ou a data de posição (D): só os
 * fatos até ela e o rateio que vale nela (o período fechado não muda com o re-rateio de depois). Célula vazia vem null com o
 * motivo (R-14). Puro: sem globais do Apps Script e sem efeito na carga.
 */
var ReportSources2 = (function () {
  var PROCEDIMENTO = { VACINA: 'Vacina', VERMIFUGO: 'Vermífugo', MEDICAMENTO: 'Medicamento', TRATAMENTO: 'Tratamento', EXAME: 'Exame', DOENCA: 'Registro de doença' };
  var SITUACAO = { NO_REBANHO: 'No rebanho', VENDIDO: 'Vendido', MORTO: 'Morto', DESCARTADO: 'Descartado', BAIXADO_AJUSTE: 'Baixado por ajuste' };
  var ORIGEM = { NEGOCIADO: 'Compra', NAO_SE_APLICA: 'Nascido na fazenda', ABERTURA_INFORMADA: 'Abertura informada', ABERTURA_ESTIMADA: 'Abertura estimada (tabela de preços)', DESCONHECIDO: 'Desconhecida' };
  var POSSE = { PROPRIO: 'Próprio', ARRENDADO: 'Arrendado' };
  var DG = { POSITIVO: 'Prenha', NEGATIVO: 'Vazia' };
  var VAZIO = '\u0000';

  function vazio_(v) {
    return v === null || v === undefined || v === '';
  }
  function nulo_(v) {
    return vazio_(v) ? null : v;
  }
  function numero_(v) {
    return typeof v === 'number' && isFinite(v) ? v : null;
  }
  function A() {
    return ReportSources.apoio;
  }
  function br_(d) {
    return Timeline.dataBr(d);
  }
  function reais_(c) {
    return Utils.formatarReais(c);
  }
  function plural_(n, um, varios) {
    return n + ' ' + (n === 1 ? um : varios);
  }
  /** Os filtros básicos lidos (Pr, Pa, S, C), sem os vazios. */
  function basicos_(v) {
    var f = v.filtros || {};
    return { sexo: nulo_(f.sexo), pasture_id: nulo_(f.pasture_id), property_id: nulo_(f.property_id), category_id: nulo_(f.category_id) };
  }
  /** O rótulo de um item de lista (LISTAS, ex.: CAUSA_MORTE); sem o item, o código. */
  function rotuloLista_(L, lista, codigo) {
    if (vazio_(codigo)) return null;
    var item = L.repo.carregada('LISTAS') ? L.repo.por('LISTAS', 'lista', lista).filter(function (x) { return x.codigo === codigo; })[0] : null;
    return item ? item.rotulo : String(codigo);
  }
  function ordenar_(linhas, n) {
    var chaves = [];
    for (var i = 0; i < n; i++) chaves.push((function (k) { return function (x) { return x.ord_[k]; }; })(i));
    var out = Utils.ordenarPor(linhas, chaves);
    out.forEach(function (l) { delete l.ord_; });
    return out;
  }

  // ------------------------------------------------------------------ 10. Desempenho por pasto ----
  /**
   * Relatório 10, Desempenho por pasto (P, Pr, S, C): de cada pasto em que algum animal do recorte teve ganho medido no período,
   * os animais com ganho medido, os dias-animal, o ganho atribuído (o ganho de cada intervalo entre pesagens repartido pelos dias
   * passados em cada pasto) e o GMD do pasto, pela conta dos pastos da tela de pesagens (WeightService.ganhosDoPeriodo,
   * `por_pasto`); o geral (n, ganho e GMD) vem da fonte: um animal que passou por dois pastos conta uma vez.
   */
  function desempenho_pasto(L, v) {
    var per = v.periodo;
    if (per.motivo) return A().semDados(per.motivo);
    var f = basicos_(v);
    var g = WeightService.ganhosDoPeriodo(L, per.inicio_efetivo, per.fim, { sexo: f.sexo, property_id: f.property_id, category_id: f.category_id });
    var linhas = Object.keys(g.por_pasto).map(function (pid) {
      var ind = g.por_pasto[pid];
      var semPasto = pid === 'SEM_PASTO';
      var p = semPasto ? null : L.f.pasto(pid);
      var prop = p ? A().nomePropriedade(L, p.property_id) : null;
      return A().linha(pid, {
        propriedade: [prop, semPasto ? 'SEM_PASTO' : 'SEM_PROPRIEDADE'], pasto: [semPasto ? 'Sem pasto' : p ? p.nome : pid],
        n: [ind.n], dias: [ind.dias], ganho_kg: [numero_(ind.ganho_kg), 'SEM_GANHO_MEDIDO'], gmd: [ind.valor, A().motivoGmd(ind, L)],
      }, { ord_: [semPasto ? 1 : 0, Utils.normalizarTexto(prop || ''), Utils.normalizarTexto(p ? p.nome : ''), pid] });
    });
    linhas = ordenar_(linhas, 4);
    return {
      motivo: null, linhas: linhas, avisos: [],
      totais: {
        n: A().indicador(g.geral.n, null, g.geral.n),
        ganho_kg: A().indicador(numero_(g.geral.ganho_kg), 'SEM_GANHO_MEDIDO', g.geral.n),
        gmd: A().indicador(g.geral.valor, A().motivoGmd(g.geral, L), g.geral.n),
      },
    };
  }

  // ------------------------------------------------------------------ 11. Histórico sanitário ----
  /**
   * Relatório 11, Histórico sanitário (P, Pr, Pa, C, An): os registros sanitários que valem com a data no período, um por animal,
   * pelo mesmo item da ficha (HealthService.aplicacoesNoPeriodo: o produto, o lote, a dose, o fim da carência e o custo que coube ao
   * animal pelas alocações do evento que valem no fim do período), com o pasto, a propriedade e a categoria do animal no dia.
   */
  function sanitario(L, v) {
    var per = v.periodo;
    if (per.motivo) return A().semDados(per.motivo);
    var f = basicos_(v);
    var lista = HealthService.aplicacoesNoPeriodo(L, per.inicio_efetivo, per.fim, { pasture_id: f.pasture_id, property_id: f.property_id, category_id: f.category_id, animal_id: nulo_(v.animal_id) });
    var linhas = lista.map(function (x) {
      var it = x.item;
      var proc = PROCEDIMENTO[it.tipo_procedimento] || (vazio_(it.tipo_procedimento) ? 'Outro procedimento' : String(it.tipo_procedimento));
      var dose = numero_(it.dose);
      return A().linha(it.event_id + '|' + x.animal_id, {
        data: [it.data], animal: [A().rotuloAnimal(L, x.animal_id, it.data)], procedimento: [proc + (it.protocolo_nome ? ' (' + it.protocolo_nome + ')' : '')],
        produto: [it.nome_produto, 'SEM_PRODUTO'], lote: [it.lote, 'SEM_LOTE'], dose: [dose, 'SEM_DOSE'], unidade: [dose === null ? null : it.unidade_dose, 'SEM_DOSE'],
        fim_carencia: [it.data_fim_carencia, 'SEM_CARENCIA'], custo: [numero_(it.custo), 'SEM_CUSTO'],
      }, { grupo: x.animal_id });
    });
    var semCusto = linhas.filter(function (l) { return l.valores.custo === null; }).length;
    var avisos = semCusto ? [{ codigo: 'COBERTURA', mensagem: plural_(semCusto, 'registro', 'registros') + ' sem custo do evento alocado ao animal: fora da soma do custo.' }] : [];
    return { motivo: null, linhas: linhas, totais: {}, avisos: avisos };
  }

  // ------------------------------------------------------------------ 12. Reprodução ----
  /**
   * As estações do relatório 12 (E ou P, Pr): a escolhida (E), ou as que começaram no período; com a propriedade no filtro, só as
   * dela; e nenhuma que comece depois da data (o fim do período). Na ordem do início, do nome e do id.
   */
  function estacoes_(L, v, D) {
    var per = v.periodo;
    var pr = nulo_((v.filtros || {}).property_id);
    var lista = !vazio_(v.estacao_id) ? [L.repo.porId('ESTACOES_MONTA', v.estacao_id)]
      : L.repo.vigentes('ESTACOES_MONTA').filter(function (e) { return e.data_inicio >= per.inicio && e.data_inicio <= per.fim; });
    lista = lista.filter(function (e) { return e && e.data_inicio <= D && (pr === null || e.property_id === pr); });
    return Utils.ordenarPor(lista.map(Utils.clonar), ['data_inicio', 'nome', 'estacao_id']);
  }
  /** O motivo do parto vazio de uma fêmea (e das crias, da desmama e do IEP dela), pelo desfecho na data. */
  function motivoDoParto_(x, D) {
    if (x.desfecho === 'ABORTO') return 'ABORTO';
    if (x.desfecho === 'VAZIA') return 'VAZIA';
    if (x.saida && x.saida.data <= D && x.saida.data <= x.janela_fim) return 'SAIU_SEM_DESFECHO';
    if (x.janela_fim < D) return 'SEM_PARTO';
    if (x.dg && x.dg.resultado === 'POSITIVO') return 'PARTO_PENDENTE';
    return 'SEM_DESFECHO';
  }
  var INDICADORES_REPRODUCAO = ['cobertura_dg', 'prenhez', 'paricao', 'natalidade', 'perda_gestacional', 'desmama', 'mortalidade_ate_desmama', 'iep_dias'];
  function totaisReproducao_(ind) {
    var out = {};
    INDICADORES_REPRODUCAO.forEach(function (k) { var x = ind[k]; out[k] = A().indicador(x.valor, x.motivo, typeof x.n === 'number' ? x.n : 0); });
    return out;
  }
  /**
   * Os avisos dos indicadores (a prenhez entre as diagnosticadas, quando há diagnosticada; a estação aberta, "parcial"), com o nome
   * do grupo quando há.
   */
  function avisosReproducao_(L, ind, nome) {
    var out = [];
    var de = nome ? ' (' + nome + ')' : '';
    if (ind.prenhez && ind.prenhez.rotulo === 'Prenhez entre diagnosticadas' && ind.prenhez.denominador > 0) {
      var min = typeof L.params.prenhez_cobertura_dg_min_pct === 'number' ? L.params.prenhez_cobertura_dg_min_pct : 90;
      out.push({ codigo: 'PRENHEZ_ENTRE_DIAGNOSTICADAS', mensagem: 'Cobertura do diagnóstico de ' + Utils.formatarNumero(ind.cobertura_dg.valor, 1) + '%' + de + ', abaixo do mínimo de ' + Utils.formatarNumero(min, 1) + '%: a taxa de prenhez é entre as diagnosticadas (' + ind.prenhez.numerador + ' de ' + ind.prenhez.denominador + ').' });
    }
    var parciais = [['paricao', 'parição'], ['natalidade', 'natalidade'], ['perda_gestacional', 'perda gestacional'], ['desmama', 'desmama'], ['mortalidade_ate_desmama', 'mortalidade até a desmama']]
      .filter(function (p) { return ind[p[0]] && ind[p[0]].parcial === 'parcial'; }).map(function (p) { return p[1]; });
    if (parciais.length) out.push({ codigo: 'PARCIAL', mensagem: 'Estação ainda aberta' + de + ': ' + parciais.join(', ') + ' parcia' + (parciais.length === 1 ? 'l' : 'is') + ' (há fêmea sem desfecho dentro da janela de parto ou cria ao pé antes da desmama).' });
    return out;
  }
  /**
   * Relatório 12, Reprodução (E ou P, Pr): as fêmeas expostas em cada estação (a escolhida, ou as que começaram no período), uma por
   * linha, com a exposição, o último diagnóstico, o parto atribuído, as crias nascidas vivas, as desmamadas e o IEP, pelos mesmos
   * registros e desfechos dos indicadores (ReproductionService.femeasDaEstacao), e os indicadores da 8.3 no fim do período — os de
   * todas as estações juntas no total e os de cada estação no subtotal (ReproductionService.indicadoresDasEstacoes: com uma estação,
   * os da tela Reprodução). Sem estação: sem linha e os indicadores vazios (SEM_ESTACAO), com o aviso da forma anual.
   */
  function reproducao(L, v) {
    var per = v.periodo;
    if (per.motivo) return A().semDados(per.motivo);
    var D = per.fim;
    var ests = estacoes_(L, v, D);
    if (!ests.length) {
      var vazios = {};
      INDICADORES_REPRODUCAO.forEach(function (k) { vazios[k] = A().indicador(null, 'SEM_ESTACAO', 0); });
      var porque = !vazio_(v.estacao_id) ? 'A estação escolhida começa depois de ' + br_(D) + (vazio_((v.filtros || {}).property_id) ? '' : ' ou é de outra propriedade') + '.'
        : 'Nenhuma estação de monta começou no período' + (vazio_((v.filtros || {}).property_id) ? '' : ' nesta propriedade') + '.';
      return { motivo: null, linhas: [], totais: vazios, subtotais: {}, avisos: [{ codigo: 'SEM_ESTACAO', mensagem: porque + ' Sem estação, a natalidade é a anual: veja os indicadores na tela Reprodução.' }] };
    }
    // Só as estações com fêmea exposta até D entram nos grupos (a estação sem exposição não muda conta nenhuma: nem o geral, nem o
    // rótulo "todas as estações" — a estação cadastrada depois de D, sem exposição até D, não muda a resposta em D; seção 46).
    var comExposicao = [];
    ests.forEach(function (e) {
      var fs = ReproductionService.femeasDaEstacao(L, e, D).linhas;
      if (fs.length) comExposicao.push({ e: e, femeas: fs });
    });
    // O nome da estação no relatório (a coluna do subtotal): o nome; repetido entre as escolhidas, com o início.
    var conta = {};
    comExposicao.forEach(function (x) { conta[x.e.nome] = (conta[x.e.nome] || 0) + 1; });
    var nomeDe = function (e) { return conta[e.nome] > 1 ? e.nome + ' (início em ' + br_(e.data_inicio) + ')' : e.nome; };
    var linhas = [];
    var porNome = {};
    comExposicao.forEach(function (ce, i) {
      var e = ce.e;
      var nome = nomeDe(e);
      (porNome[nome] = porNome[nome] || []).push(e);
      ce.femeas.forEach(function (x) {
        var matriz = A().rotuloAnimal(L, x.animal_id, D);
        var mp = x.parto ? null : motivoDoParto_(x, D);
        linhas.push(A().linha(e.estacao_id + '|' + x.animal_id, {
          estacao: [nome], matriz: [matriz], exposicao: [x.inicio],
          dg: [x.dg ? DG[x.dg.resultado] || x.dg.resultado : null, 'SEM_DIAGNOSTICO'], data_dg: [x.dg ? x.dg.data : null, 'SEM_DIAGNOSTICO'],
          // Com cria ainda ao pé, os desmamados da matriz não fecharam: vazio com o motivo (CRIA_AO_PE), nunca o 0 de quem ainda vai
          // desmamar; a cria que morreu ou saiu antes da desmama não está ao pé (o zero, então, é o desfecho).
          parto: [x.parto ? x.parto.data : null, mp], crias: [x.parto ? x.parto.nascidos_vivos : null, mp],
          desmamados: [x.parto && !x.crias_ao_pe ? x.desmamados : null, x.parto ? 'CRIA_AO_PE' : mp],
          iep_dias: [x.iep_dias, x.parto ? 'PRIMEIRO_PARTO' : mp],
        }, { ord_: [i, Utils.normalizarTexto(matriz || ''), x.animal_id] }));
      });
    });
    linhas = ordenar_(linhas, 3);
    var geral = ReproductionService.indicadoresDasEstacoes(L, comExposicao.map(function (x) { return x.e; }), D);
    var subtotais = {};
    var avisos = [];
    var nomes = Object.keys(porNome);
    nomes.forEach(function (nome) {
      var ind = nomes.length === 1 ? geral : ReproductionService.indicadoresDasEstacoes(L, porNome[nome], D);
      subtotais[nome] = totaisReproducao_(ind);
      if (nomes.length > 1) avisos = avisos.concat(avisosReproducao_(L, ind, nome));
    });
    avisos = avisosReproducao_(L, geral, nomes.length > 1 ? 'todas as estações' : null).concat(avisos);
    return { motivo: null, linhas: linhas, totais: totaisReproducao_(geral), subtotais: subtotais, avisos: avisos };
  }

  // ------------------------------------------------------------------ 13. Mortalidade ----
  /** A causa da morte gravada na baixa do animal no evento (BAIXAS), com o rótulo da lista CAUSA_MORTE; null sem ela. */
  function causa_(L, m) {
    var b = L.repo.por('BAIXAS', 'event_id', m.event_id).filter(function (x) { return x.animal_id === m.animal_id; })[0];
    return b ? rotuloLista_(L, 'CAUSA_MORTE', b.causa) : null;
  }
  /**
   * Relatório 13, Mortalidade (P, Pr, Pa, S, C): as mortes do período no recorte, as mesmas do painel (InventoryService.mortalidade:
   * o pasto de origem, a propriedade e a categoria no dia da morte), com a causa da baixa e o custo acumulado da passagem que a morte
   * fechou (Custos.listaAnimais no fim do período, pelo rateio que vale nele); a taxa do período = mortes ÷ (cabeças no início +
   * entradas), a mesma conta em cada causa do subtotal (o mesmo denominador). O numerador e o denominador vão no aviso.
   */
  function mortalidade(L, v) {
    var per = v.periodo;
    if (per.motivo) return A().semDados(per.motivo);
    var f = basicos_(v);
    var causas = {};
    var m = InventoryService.mortalidade(L, per, f, function (x) {
      var c = causa_(L, x);
      causas[x.event_id + '|' + x.animal_id] = c;
      return c === null ? VAZIO : c;
    });
    if (m.motivo) return A().semDados(m.motivo);
    // O custo acumulado de quem morreu: a passagem que se fechou com a morte, no fim do período (a lista de quem saiu).
    var custo = {};
    if (m.mortes.length) {
      var la = Custos.listaAnimais(L.tx, L, Conciliacao.fatos(L.tx), per.fim, per.inicio_efetivo, { situacao: 'SAIRAM', busca: null });
      (la.itens || []).forEach(function (x) { if (x.situacao === 'MORTO' && x.saida) custo[x.animal_id + '|' + x.saida.data] = x; });
    }
    var linhas = m.mortes.map(function (x) {
      var a = L.repo.porId('ANIMAIS', x.animal_id);
      var cat = a ? AnimalService.categoriaEm(L, a, x.data) : null;
      var c = custo[x.animal_id + '|' + x.data] || null;
      return A().linha(x.event_id + '|' + x.animal_id, {
        data: [x.data], animal: [A().rotuloAnimal(L, x.animal_id, x.data)], categoria: [cat ? cat.nome : null, 'SEM_CATEGORIA'],
        causa: [causas[x.event_id + '|' + x.animal_id], 'SEM_CAUSA'], pasto: [A().nomePasto(L, x.pasture_id), 'SEM_PASTO'],
        custo_acumulado: [c ? c.custo_acumulado : null, c ? 'SEM_AQUISICAO' : 'DADOS_INSUFICIENTES'],
      }, { ord_: [x.data, a ? a.codigo_interno || '' : '', x.event_id] });
    });
    linhas = ordenar_(linhas, 3);
    var t = m.taxa;
    var expostos = function () { return A().indicador(t.denominador, t.motivo, t.n); };
    var subtotais = {};
    Object.keys(m.grupos).forEach(function (k) {
      var g = m.grupos[k];
      subtotais[k] = { expostos: expostos(), taxa: A().indicador(g.taxa.valor, g.taxa.motivo, g.taxa.n) };
    });
    var avisos = [];
    if (t.valor !== null) avisos.push({ codigo: 'TAXA', mensagem: 'Taxa de mortalidade: ' + plural_(t.numerador, 'morte', 'mortes') + ' ÷ ' + plural_(t.denominador, 'cabeça exposta', 'cabeças expostas') + ' (' + m.inicio + ' no início do período + ' + plural_(m.entradas, 'entrada', 'entradas') + ') = ' + Utils.formatarNumero(t.valor, 2) + '%.' });
    else if (t.motivo === 'FILTRO_NAO_APLICAVEL') avisos.push({ codigo: 'FILTRO_NAO_APLICAVEL', mensagem: 'Com a categoria no filtro, a taxa de mortalidade não é calculada: a categoria muda com a idade, sem entrada que se conte.' });
    else if (t.motivo === 'ANTERIOR_AO_MARCO_ZERO') avisos.push({ codigo: 'ANTERIOR_AO_MARCO_ZERO', mensagem: 'O período começa antes do marco zero: sem as cabeças do início dele, a taxa de mortalidade não é calculada.' });
    var semCusto = linhas.filter(function (l) { return l.valores.custo_acumulado === null; }).length;
    if (semCusto) avisos.push({ codigo: 'COBERTURA', mensagem: plural_(semCusto, 'morte', 'mortes') + ' sem custo de aquisição conhecido: fora da soma do custo acumulado.' });
    return { motivo: null, linhas: linhas, avisos: avisos, subtotais: subtotais, totais: { expostos: expostos(), taxa: A().indicador(t.valor, t.motivo, t.n) } };
  }

  // ------------------------------------------------------------------ 14. Custos por animal ----
  function criterios_(lista) {
    if (!lista || !lista.length) return null;
    return lista.map(function (c) {
      var crit = c.criterio ? Rateio.NOME_CRITERIO[c.criterio] || String(c.criterio).toLowerCase() : 'lançado direto no animal';
      return (c.conta || 'Sem conta') + ': ' + crit;
    }).join('; ');
  }
  /**
   * Relatório 14, Custos por animal (P, Pr, Pa, S, C): cada passagem de animal pela fazenda — a aberta no fim do período e as que se
   * fecharam nele — pela conta da tela Financeiro: custos (Custos.listaAnimais no fim do período, pelo rateio que vale nele): as
   * colunas da seção 6 do 07 e o critério de cada alocação; os totais de cada coluna saem das linhas (a soma das que têm valor: a
   * aquisição e o custo acumulado sem quem não tem custo de aquisição, nunca como zero), o resultado e o custeio do período não
   * alocado (Conciliacao.custeioNaoAlocado, da fazenda inteira: com Pr, Pa, S ou C no filtro, FILTRO_NAO_APLICAVEL) vêm da fonte.
   */
  function custos_animal(L, v) {
    var per = v.periodo;
    if (per.motivo) return A().semDados(per.motivo);
    var f = basicos_(v);
    var la = Custos.listaAnimais(L.tx, L, Conciliacao.fatos(L.tx), per.fim, per.inicio_efetivo, { situacao: 'TODOS', sexo: f.sexo, pasture_id: f.pasture_id, property_id: f.property_id, category_id: f.category_id, busca: null });
    if (la.motivo) return A().semDados(la.motivo);
    var linhas = la.itens.map(function (x) {
      var semResultado = x.situacao === 'NO_REBANHO' ? 'NO_REBANHO' : 'SEM_AQUISICAO';
      var mg = x.margem_arroba;
      return A().linha(x.chave, {
        animal: [x.brinco ? String(x.brinco) : x.codigo_interno], categoria: [x.categoria ? x.categoria.nome : null, 'SEM_CATEGORIA'], pasto: [x.pasto_nome, 'SEM_PASTO'],
        situacao: [SITUACAO[x.situacao] || x.situacao], entrada: [x.entrada.data], saida: [x.saida ? x.saida.data : null, 'NO_REBANHO'], dias: [x.dias],
        aquisicao: [x.aquisicao, 'SEM_AQUISICAO'], origem_aquisicao: [ORIGEM[x.aquisicao_origem] || x.aquisicao_origem],
        sanitario: [x.sanitario], alimentacao: [x.alimentacao], adicionais: [x.adicionais], custeio: [x.custeio],
        custo_acumulado: [x.custo_acumulado, 'SEM_AQUISICAO'], custo_diario: [x.custo_diario.valor, 'DADOS_INSUFICIENTES'],
        receitas: [x.receitas], despesas_venda: [x.despesas_venda], resultado: [x.resultado.valor, semResultado],
        margem_arroba: [mg.valor, mg.causa === 'SEM_RESULTADO' ? semResultado : mg.causa || 'DADOS_INSUFICIENTES'],
        criterios: [criterios_(x.criterios), 'SEM_ALOCACAO'],
      });
    });
    var comFiltro = !!(f.sexo || f.pasture_id || f.property_id || f.category_id);
    var avisos = [];
    if (la.totais.aquisicao.sem) avisos.push({ codigo: 'COBERTURA', mensagem: la.totais.aquisicao.mensagem || la.totais.custo_acumulado.mensagem });
    if (la.parcial) avisos.push({ codigo: 'PARCIAL', mensagem: la.parcial.mensagem });
    if (comFiltro) avisos.push({ codigo: 'FILTRO_NAO_APLICAVEL', mensagem: 'O custeio não alocado é da fazenda inteira (não foi a nenhum animal): com o filtro, ele não é mostrado.' });
    return {
      motivo: null, linhas: linhas, avisos: avisos,
      totais: {
        resultado: A().indicador(la.totais.resultado, la.totais.resultado_motivo, la.totais.com_resultado),
        custeio_nao_alocado: comFiltro ? A().indicador(null, 'FILTRO_NAO_APLICAVEL', 0) : A().indicador(la.custeio_nao_alocado.valor, null, 1),
      },
    };
  }

  // ------------------------------------------------------------------ 15. Custos por pasto ----
  /** Os números da fonte de um grupo de pastos (a posse ou o total de `listaPastos`): área, animais-dia, R$/ha e R$/animal-dia. */
  function totaisPasto_(t) {
    return {
      area_ha: A().indicador(t.area_hectares, 'SEM_AREA', t.pastos - t.sem_area),
      animais_dia: A().indicador(t.animais_dia, null, t.pastos),
      custo_ha: A().indicador(t.custo_ha, 'SEM_AREA', t.pastos - t.sem_area),
      custo_animal_dia: A().indicador(t.custo_animal_dia, 'SEM_ANIMAIS_DIA', t.animais_dia),
    };
  }
  /**
   * Relatório 15, Custos por pasto (P, Pr): de cada pasto e conta, o custeio do período lançado no pasto (a parte da competência),
   * o alocado aos animais pelo rateio que vale no fim do período e o não alocado, o R$/ha e o R$/animal-dia da conta, pela conta da
   * tela Financeiro: custos por pasto (Custos.listaPastos); o pasto sem custo no período tem uma linha (sem conta, valor zero). Os
   * totais da área, dos animais-dia, do R$/ha e do R$/animal-dia, o geral e os de cada posse no subtotal, vêm da fonte.
   */
  function custos_pasto(L, v) {
    var per = v.periodo;
    if (per.motivo) return A().semDados(per.motivo);
    var pr = nulo_((v.filtros || {}).property_id);
    var lp = Custos.listaPastos(L.tx, L, Conciliacao.fatos(L.tx), per.inicio_efetivo, per.fim, { property_id: pr });
    if (lp.motivo) return A().semDados(lp.motivo);
    var linhas = [];
    lp.pastos.forEach(function (x) {
      var posse = POSSE[x.posse] || x.posse;
      var base = { pasto: [x.rotulo], posse: [posse], area_ha: [x.area_hectares, 'SEM_AREA'], animais_dia: [x.animais_dia] };
      var celulas = function (o) { var c = Utils.clonar(base); Object.keys(o).forEach(function (k) { c[k] = o[k]; }); return c; };
      if (!x.contas.length) {
        linhas.push(A().linha(x.pasture_id + '|', celulas({
          conta: [null, 'SEM_LANCAMENTO'], valor: [0], alocado: [0], nao_alocado: [0],
          custo_ha: [x.custo_ha.valor, 'SEM_AREA'], custo_animal_dia: [x.custo_animal_dia.valor, 'SEM_ANIMAIS_DIA'],
        })));
        return;
      }
      x.contas.forEach(function (c) {
        linhas.push(A().linha(x.pasture_id + '|' + (c.conta_id || '-'), celulas({
          conta: [c.nome || c.codigo, 'SEM_CONTA'], valor: [c.valor], alocado: [c.alocado], nao_alocado: [c.nao_alocado],
          custo_ha: [c.custo_ha, 'SEM_AREA'], custo_animal_dia: [c.custo_animal_dia, 'SEM_ANIMAIS_DIA'],
        })));
      });
    });
    var subtotais = {};
    lp.por_posse.forEach(function (t) { if (t.pastos) subtotais[POSSE[t.posse] || t.posse] = totaisPasto_(t); });
    var avisos = [];
    if (lp.custeio_sem_pasto) avisos.push({ codigo: 'SEM_PASTO', mensagem: reais_(lp.custeio_sem_pasto) + ' de custeio do período sem pasto no lançamento' + (pr ? ' (gravado na propriedade)' : '') + ': fica fora deste relatório.' });
    if (lp.total.sem_area) avisos.push({ codigo: 'SEM_AREA', mensagem: plural_(lp.total.sem_area, 'pasto', 'pastos') + ' sem área no cadastro: fora do R$/ha.' });
    return { motivo: null, linhas: linhas, totais: totaisPasto_(lp.total), subtotais: subtotais, avisos: avisos };
  }

  // ------------------------------------------------------------------ 16. Fluxo financeiro ----
  /**
   * Relatório 16, Fluxo financeiro (P, Pr): mês a mês no período, o fluxo de caixa no fim dele (Caixa.fluxo por mês, a mesma conta da
   * tela Financeiro: caixa): o recebido e o pago (as parcelas pagas até o fim do período, na data do pagamento), o a receber e o a
   * pagar (as em aberto nele que vencem no mês, a partir do fim), os vencidos em aberto do mês, o líquido, o acumulado e o saldo
   * realizado no fim do mês (no último, o saldo no fim do período) — só com o saldo inicial informado (sem ele, vazio com SEM_SALDO_INICIAL; com a propriedade no filtro, o movimento é o
   * dela e o saldo, da fazenda inteira, fica vazio: FILTRO_NAO_APLICAVEL). Zero no fluxo é informação.
   */
  function fluxo_financeiro(L, v) {
    var per = v.periodo;
    if (per.motivo) return A().semDados(per.motivo);
    var pr = nulo_((v.filtros || {}).property_id);
    var fl = Caixa.fluxo(L.tx, { data: per.fim, de: per.inicio_efetivo, ate: per.fim, agrupar: 'MES', property_id: pr });
    var semSaldo = pr !== null ? 'FILTRO_NAO_APLICAVEL' : 'SEM_SALDO_INICIAL';
    var linhas = fl.periodos.map(function (p) {
      return A().linha(p.inicio, {
        mes: [p.rotulo], recebido: [p.realizado.entradas], pago: [p.realizado.saidas], a_receber: [p.previsto.entradas], a_pagar: [p.previsto.saidas],
        vencido_receber: [p.vencidos.a_receber], vencido_pagar: [p.vencidos.a_pagar], liquido: [p.liquido], acumulado: [p.acumulado],
        // O saldo realizado no fim do mês; no último, que termina no fim do período (D), o saldo em D — o mesmo do total. A
        // tela, no mês corrente, projeta até o fim do mês (com os vencidos pagos): outra pergunta, que o período até D não faz.
        saldo: [p.fim < per.fim ? p.saldo_fim : fl.saldo.valor, semSaldo],
      });
    });
    var avisos = [];
    if (fl.saldo.mensagem) avisos.push({ codigo: semSaldo, mensagem: fl.saldo.mensagem });
    var va = fl.vencidos_antes;
    if (va.a_receber || va.a_pagar) avisos.push({ codigo: 'VENCIDOS_ANTES', mensagem: 'Em aberto em ' + br_(per.fim) + ' e vencido antes do período: ' + reais_(va.a_receber) + ' a receber e ' + reais_(va.a_pagar) + ' a pagar.' });
    return { motivo: null, linhas: linhas, avisos: avisos, totais: { saldo: A().indicador(fl.saldo.valor, semSaldo, fl.saldo.valor === null ? 0 : 1) } };
  }

  // ------------------------------------------------------------------ 17. Patrimônio pecuário ----
  /**
   * Relatório 17, Patrimônio pecuário (D, Pr, Pa, S, C, G): o rebanho em D por categoria (ou por pasto, com G), pela valoração da tela
   * Financeiro: patrimônio (Patrimonio.grupos): as cabeças, o peso vivo vigente, o valor estimado e a cobertura de cada grupo, o
   * custo de aquisição pelo rateio que vale em D e o negociado no período até D (o padrão da tela: do 1º dia do mês 11 meses antes,
   * a partir do marco zero); o total com a cobertura (a frase da tela vai no aviso).
   */
  /**
   * O motivo do valor estimado vazio no relatório 17: a falta do PREÇO (SEM_VALOR_DE_REFERENCIA da valoração) é "sem preço de
   * referência na data" — o texto de SEM_VALOR_DE_REFERENCIA no catálogo fala da pesagem; a falta só do PESO (a explicação da
   * valoração; os grupos já vêm com SEM_PESO) é SEM_PESO (revisão da Fase 5, rodada 1, achado 6; CONTRATOS, seção 83).
   */
  function motivoDoEstimado_(motivo, explicacao) {
    if (explicacao || motivo === 'SEM_PESO') return 'SEM_PESO';
    return !motivo || motivo === 'SEM_VALOR_DE_REFERENCIA' ? 'SEM_PRECO_DE_REFERENCIA' : motivo;
  }
  function patrimonio(L, v) {
    var D = v.data;
    var f = basicos_(v);
    var agrupar = v.agrupar === 'PASTO' ? 'PASTO' : 'CATEGORIA';
    var mz = L.marcoZero;
    var de = Patrimonio.inicioDoMes(D, 11);
    if (!vazio_(mz) && de < mz) de = mz;
    var r = Patrimonio.grupos(L.tx, L, D, f, agrupar, de);
    if (r.motivo) return A().semDados(r.motivo);
    var linhas = r.grupos.map(function (g) {
      return A().linha(g.chave === null ? 'SEM_' + agrupar : g.chave, {
        grupo: [g.nome], cabecas: [g.cabecas], peso_kg: [g.peso.kg, 'SEM_VALOR_DE_REFERENCIA'], estimado: [g.valor, motivoDoEstimado_(g.motivo, null)],
        cobertura_pct: [g.pct, 'SEM_CABECAS'], custo: [g.custo.valor, 'SEM_AQUISICAO'], negociado: [g.negociado.valor, g.negociado.motivo || 'DADOS_INSUFICIENTES'],
      });
    });
    var avisos = [];
    if (r.cobertura.cabecas) avisos.push({ codigo: 'COBERTURA', mensagem: 'Valor estimado: ' + r.cobertura.rotulo });
    if (r.custo.sem_custo) avisos.push({ codigo: 'CUSTO_PARCIAL', mensagem: plural_(r.custo.sem_custo, 'cabeça', 'cabeças') + ' sem custo de aquisição conhecido (como o rebanho inicial sem valor de abertura): fora da soma do custo.' });
    avisos.push({ codigo: 'PERIODO_NEGOCIADO', mensagem: 'Negociado: as vendas de ' + br_(de) + ' a ' + br_(D) + '.' });
    return {
      motivo: null, linhas: linhas, avisos: avisos,
      totais: {
        peso_kg: A().indicador(r.peso.kg, 'SEM_VALOR_DE_REFERENCIA', r.peso.com_peso),
        estimado: A().indicador(r.estimado.valor, r.estimado.valor === null ? motivoDoEstimado_(r.estimado.motivo, r.estimado.explicacao) : null, r.estimado.n),
        cobertura_pct: A().indicador(r.cobertura.pct, 'SEM_CABECAS', r.cobertura.cabecas),
        custo: A().indicador(r.custo.valor, 'SEM_AQUISICAO', r.custo.com_custo),
        negociado: A().indicador(r.negociado.valor, r.negociado.motivo, r.negociado.cabecas),
      },
    };
  }

  // ------------------------------------------------------------------ leituras ----
  /** As abas de cada fonte (além das do leitor dos animais e das dos filtros; ReportService junta tudo num lote só). */
  var LEITURAS = {
    desempenho_pasto: function () { return WeightService.leituras().concat(['PROPRIEDADES']); },
    sanitario: function () { return HealthService.leiturasAgenda().concat(['PROPRIEDADES']); },
    reproducao: function () { return ReproductionService.leituras(); },
    mortalidade: function () { return Custos.leituras().concat(['BAIXAS', 'LISTAS']); },
    custos_animal: function () { return Custos.leituras(); },
    custos_pasto: function () { return Custos.leituras(); },
    fluxo_financeiro: function () { return Caixa.leituras().concat(['PROPRIEDADES']); },
    patrimonio: function () { return Patrimonio.leituras(); },
  };
  function leituras(id) {
    return Utils.unicos(LEITURAS[id]());
  }

  return {
    leituras: leituras,
    desempenho_pasto: desempenho_pasto,
    sanitario: sanitario,
    reproducao: reproducao,
    mortalidade: mortalidade,
    custos_animal: custos_animal,
    custos_pasto: custos_pasto,
    fluxo_financeiro: fluxo_financeiro,
    patrimonio: patrimonio,
  };
})();
