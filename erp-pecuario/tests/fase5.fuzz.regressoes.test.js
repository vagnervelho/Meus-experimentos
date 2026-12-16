'use strict';
/**
 * Fuzz das Fases 1 a 5, passada 1 (CONTRATOS, seção 80): os oráculos de consulta da Fase 5 do teste aleatório — o painel × o modelo
 * independente das linhas cruas, os 17 relatórios com filtros sorteados e a fonte única com os filtros, os alertas × o modelo —
 * conferidos dos dois lados sobre a base final de uma semente: limpos no sistema certo (em todo sorteio de datas e filtros) e
 * falhando no sistema com o erro de uma conta comum a duas consultas, que a fonte única sistema × sistema não pega. O erro é o
 * remendo de uma função do servidor no sistema do teste (a outra consulta que a usa erra igual), desfeito no fim de cada teste:
 * - a categoria do filtro avaliada hoje em vez de na data (`InventoryService.casa`: o painel e a posição erram juntos);
 * - o tratamento A pelos atributos do animal no fim do período em vez de na data de competência (`Conciliacao.recorte`);
 * - a mortalidade sem o filtro de sexo (`InventoryService.mortalidade`: o relatório 13; o item 7 do painel não muda);
 * - a carência sem um dos animais (`HealthService.agendaEm`: o alerta e a agenda erram juntos).
 * E a sequência mínima da semente 14820429 (achado 3 da seção 80.6: a parte da passagem encerrada no rateio por dias), fixada depois
 * do conserto.
 *
 * Fuzz das Fases 1 a 5, passada 2 (CONTRATOS, seção 81): os relatórios 2, 3, 5 a 9 e 11 com os filtros sorteados × o modelo das linhas
 * cruas, e o caixa do item 14 × o realizado do fluxo de caixa. Na mesma base, cada remendo de uma fonte de relatório (o erro que
 * nenhuma outra tela repete, e por isso a fonte única não pega) é pego pelo modelo:
 * - as pesagens pelo pasto de hoje e pela categoria de hoje (o filtro do relatório 8 fora da data da pesagem);
 * - as cabeças do desempenho (relatório 9) agrupadas pela categoria de hoje;
 * - os nascimentos (relatório 5) sem o filtro de sexo;
 * - as movimentações (relatório 3) sem o filtro de pasto;
 * - as compras (relatório 6) sem o filtro de parceiro.
 * E, numa segunda base com a segunda propriedade da montagem (a semente 14869033; seções 81.4 e 83.7), as vendas (7) e os pastos (2) sem o
 * filtro de propriedade e o caixa do painel sem ela (a fonte única do caixa do item 14) — na base de uma propriedade só, o filtro de
 * propriedade dá a fazenda inteira e nada disso aparece.
 * E a sequência mínima da semente 14860151 (achado 2 da seção 81.5: o pagamento de netas da parcela dividida no caixa de uma data
 * passada), fixada depois do conserto.
 *
 * Fuzz das Fases 1 a 5, passada 3 (CONTRATOS, seção 82): numa base com o GMD medido, a estação cheia e a aplicação que mudou (a
 * semente 14890001), os oráculos limpos em todos os sorteios, também o dirigido do dia do fato, e os modelos novos conferindo
 * números (o GMD por categoria e por pasto, a reprodução, o patrimônio, o item 11 e o G9). E cada erro que só os modelos novos pegam:
 * - o GMD pela categoria de hoje na conta comum (`WeightService.somarGanhos_`: os relatórios 9 e 10 e a tela de pesagens erram juntos);
 * - o desempenho por pasto (relatório 10) sem o filtro de sexo e sem o de categoria;
 * - a reprodução (relatório 12) com os registros depois de D e sem o filtro de estação;
 * - a valoração pela categoria de hoje na conta comum (`Patrimonio.valoracao`: o item 11, o G9, o relatório 17 e a tela erram juntos);
 * - o sanitário (relatório 11) pela categoria de hoje e pelo pasto de hoje (a pendência da seção 81.6), pelo oráculo dirigido.
 * E, numa base com a morte de um bezerro que hoje teria passado a garrote (a semente 14900275 com 70 passos; seção 82.4), a
 * mortalidade (relatório 13) pela categoria de hoje, pelo oráculo dirigido — a base da semente 14890001 não tem esse caso.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('./apoio-fuzz');

// A semente e os passos: escolhida entre as sementes 14830000 a 14830007 (fora das levas da seção 80), 70 passos cada, por ser a
// única em que os quatro remendos são pegos (a base final tem a morte de uma fêmea, carência em curso e lançamentos rateados).
const SEMENTE = 14830003;
const PASSOS = 70;
// Os sorteios conferidos (o sorteio de datas e filtros de cada oráculo depende da semente e do número do sorteio: `sorteadorF5`).
const SORTEIOS = Array.from({ length: 48 }, (_, k) => k);

let base = null;
function sistema() {
  if (base) return base;
  const fora = {};
  const r = F.rodar(SEMENTE, PASSOS, fora);
  assert.equal(r.falha, null, 'a semente ' + SEMENTE + ' passa limpa: ' + (r.falha ? r.falha.assinatura + ' ' + r.falha.mensagem : ''));
  base = fora.sis;
  return base;
}
/** O primeiro sorteio em que o oráculo acusa, com o remendo aplicado (e desfeito depois). */
function comRemendo(remendar, oraculo) {
  const sis = sistema();
  const desfazer = remendar(sis.G);
  try {
    const S = F.estado(F.tabelas(sis));
    for (const k of SORTEIOS) {
      const f = oraculo(sis, S, k);
      if (f.length) return Object.assign({ k }, f[0]);
    }
    return null;
  } finally { desfazer(); }
}

test('fuzz F5, passada 1: na base final da semente, os oráculos da Fase 5 ficam limpos em todos os sorteios de datas e filtros', () => {
  const sis = sistema();
  const S = F.estado(F.tabelas(sis));
  const achadas = [];
  SORTEIOS.forEach((k) => { F.oraculoPainelModelo(sis, S, k).concat(k % 4 === 0 ? F.oraculoRelatoriosFiltrados(sis, S, k) : []).forEach((x) => achadas.push(k + ': ' + x.assinatura + ' ' + x.mensagem.slice(0, 300))); });
  F.oraculoAlertasModelo(sis, S).forEach((x) => achadas.push('alertas: ' + x.assinatura + ' ' + x.mensagem.slice(0, 300)));
  assert.deepEqual(achadas, []);
});

test('fuzz F5, passada 1: a categoria do filtro avaliada hoje (conta comum do painel e da posição) é pega pelo modelo do painel', () => {
  const f = comRemendo((G) => {
    const o = G.InventoryService.casa;
    G.InventoryService.casa = function (L, filtro, x, data, ignorar) { return o(L, filtro, x, L.hoje, ignorar); };
    return () => { G.InventoryService.casa = o; };
  }, F.oraculoPainelModelo);
  assert.ok(f, 'nenhum sorteio pegou a categoria de hoje');
  assert.match(f.assinatura, /^PAINEL5:(ITEM1|ITEM2_3|ITEM8_10|ITEM15|ITEM16|G1|ITEM4_7|G6_G7)$/);
});

test('fuzz F5, passada 1: o tratamento A pelos atributos no fim do período (e não na competência) é pego nos itens 12 a 14 e no G8', () => {
  const f = comRemendo((G) => {
    const o = G.Conciliacao.recorte;
    G.Conciliacao.recorte = function (fx, de, ate, filtro) {
      if (filtro && filtro.atribuir) { const a = filtro.atribuir.animal; filtro.atribuir.animal = function (id, data, comPasto) { return a(id, ate, comPasto); }; }
      return o(fx, de, ate, filtro);
    };
    return () => { G.Conciliacao.recorte = o; };
  }, F.oraculoPainelModelo);
  assert.ok(f, 'nenhum sorteio pegou o tratamento A no fim do período');
  assert.match(f.assinatura, /^PAINEL5:(ITEM12|ITEM13|ITEM14|G8)$/);
});

test('fuzz F5, passada 1: a mortalidade sem o filtro de sexo é pega pelo modelo dos fluxos no relatório 13', () => {
  const f = comRemendo((G) => {
    const o = G.InventoryService.mortalidade;
    G.InventoryService.mortalidade = function (L, periodo, filtro, grupoDe) { return o(L, periodo, Object.assign({}, filtro || {}, { sexo: null }), grupoDe); };
    return () => { G.InventoryService.mortalidade = o; };
  }, F.oraculoRelatoriosFiltrados);
  assert.ok(f, 'nenhum sorteio pegou a mortalidade sem o sexo');
  // UMA_FONTE_INICIO (revisão da Fase 5, rodada 4; CONTRATOS, 86.6): o início do 13 sem o sexo × o do 9 com ele, desde o marco zero.
  assert.match(f.assinatura, /^RELATORIO5:(MORTALIDADE_MODELO|UMA_FONTE_MORTALIDADE|UMA_FONTE_INICIO|TOTAIS)$/);
});

test('fuzz F5, passada 1: a carência sem um dos animais (o alerta e a agenda pela mesma conta) é pega pelo modelo da agenda', () => {
  const f = comRemendo((G) => {
    const o = G.HealthService.agendaEm;
    G.HealthService.agendaEm = function () { const x = o.apply(null, arguments); if (x && x.carencia && x.carencia.length) x.carencia = x.carencia.slice(1); return x; };
    return () => { G.HealthService.agendaEm = o; };
  }, (sis, S) => F.oraculoAlertasModelo(sis, S));
  assert.ok(f, 'o alerta de carência sem um animal passou');
  assert.equal(f.assinatura, 'ALERTAS_MODELO:EM_CARENCIA');
});

// A sequência mínima da semente 14820429 (leva 2 da seção 80; `PASSAGEM_ENCERRADA:MUDOU`, achado 3 da seção 80.6), encolhida de 59
// comandos para 5: o descarte de uma fêmea, um lançamento de R$ 333,33 rateado por dias de permanência no rebanho inteiro de 12/01 a
// 11/09, a venda de um animal em 21/04 e a compra dele de volta em 22/04. Pelo maior resto entre as partes, a passagem vendida tinha
// R$ 19,07 antes da volta e R$ 19,08 depois; pelo acumulado na ordem das passagens (`Conciliacao.repartir_`), não muda.
const OPCOES_14820429 = {"ordem": "reverse", "reuso": true, "vazio": false, "semente": 14820429};
const COMANDOS_14820429 = [
  {"k": 1, "rota": "evento.registrar", "dados": {"tipo": "DESCARTE", "campos": {"event_date": "2026-02-10", "destino": "CONSUMO_PROPRIO", "motivo": "IDADE"}, "animais": [{"animal_id": "@b:3"}]}, "avisos": ["POSSIVEL_DUPLICIDADE", "LOTACAO_ACIMA_DA_CAPACIDADE", "BRINCO_PARECIDO", "IDADE_REPRODUTIVA", "INTERVALO_PARTO_CURTO", "VALOR_DIVERGENTE", "RATEIO_SEM_PESO", "CARENCIA_ATIVA", "CATEGORIAS_SEM_COBERTURA", "PESO_IMPLAUSIVEL", "ESTOQUE_INSUFICIENTE", "PRODUTO_VENCIDO", "RATEIO_BASE_ZERO"], "aceitar": false, "semJustAviso": true, "spec": {"tipo": "DESCARTE", "data": "2026-02-10", "ids": ["@b:3"]}, "rotulo": "interação: preparo, saída da fêmea com registro reprodutivo (descarte)"},
  {"k": 8, "rota": "evento.registrar", "dados": {"tipo": "LANCAMENTO_FINANCEIRO", "campos": {"event_date": "2026-03-13", "conta_id": "00000000-0000-4000-8000-00000000004e", "valor": 33333, "descricao": "Custo compartilhado"}, "parcelas": [{"data_vencimento": "2026-03-13"}]}, "avisos": ["POSSIVEL_DUPLICIDADE", "LOTACAO_ACIMA_DA_CAPACIDADE", "BRINCO_PARECIDO", "IDADE_REPRODUTIVA", "INTERVALO_PARTO_CURTO", "VALOR_DIVERGENTE", "RATEIO_SEM_PESO", "CARENCIA_ATIVA", "CATEGORIAS_SEM_COBERTURA", "PESO_IMPLAUSIVEL", "ESTOQUE_INSUFICIENTE", "PRODUTO_VENCIDO", "RATEIO_BASE_ZERO"], "aceitar": true, "spec": {"tipo": "LANCAMENTO_FINANCEIRO", "data": "2026-03-13", "conta": "00000000-0000-4000-8000-00000000004e", "valor": 33333, "descricao": "Custo compartilhado", "parcelas": [{"venc": "2026-03-13"}]}, "rotulo": "fase 4: preparo, custo compartilhado"},
  {"k": 25, "rota": "evento.registrar", "dados": {"tipo": "RATEIO", "campos": {"event_date": "2026-11-02", "financial_id": "@8.m0", "criterio": "DIAS_PERMANENCIA", "escopo_tipo": "REBANHO", "periodo_inicio": "2026-01-12", "periodo_fim": "2026-09-11", "justificativa_rateio": "De novo pelos dias de quem saiu e voltou"}}, "avisos": ["POSSIVEL_DUPLICIDADE", "LOTACAO_ACIMA_DA_CAPACIDADE", "BRINCO_PARECIDO", "IDADE_REPRODUTIVA", "INTERVALO_PARTO_CURTO", "VALOR_DIVERGENTE", "RATEIO_SEM_PESO", "CARENCIA_ATIVA", "CATEGORIAS_SEM_COBERTURA", "PESO_IMPLAUSIVEL", "ESTOQUE_INSUFICIENTE", "PRODUTO_VENCIDO", "RATEIO_BASE_ZERO"], "aceitar": true, "correcao": {"semente": 808731461, "b4": false}, "spec": {"tipo": "RATEIO", "data": "2026-11-02", "fin": "@8.m0", "criterio": "DIAS_PERMANENCIA", "escopo": "REBANHO", "ini": "2026-01-12", "fim": "2026-09-11", "just": "De novo pelos dias de quem saiu e voltou"}, "rotulo": "revisão 2: rateio por dias de quem saiu e voltou"},
  {"k": 43, "rota": "evento.registrar", "dados": {"tipo": "VENDA", "campos": {"event_date": "2026-04-21", "partner_id": "@f:comprador", "finalidade": "RECRIA_ENGORDA", "valor_bruto": 250000, "modalidade": "CABECA", "preco_unitario": 250000}, "animais": [{"animal_id": "@b:8"}], "parcelas": [{"data_vencimento": "2026-05-21"}], "deducoes": []}, "avisos": ["POSSIVEL_DUPLICIDADE", "LOTACAO_ACIMA_DA_CAPACIDADE", "BRINCO_PARECIDO", "IDADE_REPRODUTIVA", "INTERVALO_PARTO_CURTO", "VALOR_DIVERGENTE", "RATEIO_SEM_PESO", "CARENCIA_ATIVA", "CATEGORIAS_SEM_COBERTURA", "PESO_IMPLAUSIVEL", "ESTOQUE_INSUFICIENTE", "PRODUTO_VENCIDO", "RATEIO_BASE_ZERO"], "aceitar": true, "spec": {"tipo": "VENDA", "data": "2026-04-21", "ids": ["@b:8"], "neg": {"parcelas": {"n": 1, "modo": "vazias"}, "pesos": [264.3, 230.2, 156.9, 522.4], "carcacas": [283.1, 260.9, 204.7, 304.4], "valores": [1, 1, 282000, 328000], "manual": [0.0001, 33.3333, 1, 2.5], "mod": "CABECA", "preco": 250000, "finalidade": null}}, "rotulo": "fase 4: venda depois do rateio (dentro do período dos dias)"},
  {"k": 59, "rota": "evento.registrar", "dados": {"tipo": "COMPRA", "campos": {"event_date": "2026-04-22", "partner_id": "@f:fornecedor", "valor_animais": 423718, "pasto_destino_id": "@p:D", "modalidade": "KG_VIVO", "preco_unitario": 1098}, "animais": [{"animal_id": "@b:8", "peso": 385.9}], "parcelas": [{"data_vencimento": "2026-05-22", "valor": 141240}, {"data_vencimento": "2026-06-21", "valor": 141239}, {"data_vencimento": "2026-07-21", "valor": 141239}], "custos": [{"tipo": "FRETE", "valor": 12345, "partner_id": "@f:transportador"}]}, "avisos": [], "aceitar": true, "spec": {"tipo": "COMPRA", "data": "2026-04-22", "pasto": "@p:D", "novos": [], "voltas": ["@b:8"], "neg": {"parcelas": {"n": 3, "modo": "explicitas"}, "pesos": [385.9, 431, 171.7, 253.6], "carcacas": [272.7, 162.5, 266.2, 241.3], "valores": [99999, 1, 297000, 265000], "manual": [2.5, 33.3333, 33.3333, 2.5], "mod": "KG_VIVO", "preco": 1098, "frete": 12345}}, "rotulo": "COMPRA"},
];

test('fuzz F5, passada 1: semente 14820429 — a volta no dia seguinte à venda não muda a parte da passagem vendida no rateio por dias (achado 3)', () => {
  const fora = {};
  const falha = F.reproduzir(OPCOES_14820429, JSON.parse(JSON.stringify(COMANDOS_14820429)), fora);
  assert.equal(falha, null, falha ? 'passo ' + falha.k + ' [' + falha.assinatura + ']: ' + falha.mensagem : '');
  assert.deepEqual(fora.resultados, { 1: 'OK', 8: 'OK', 25: 'OK', 43: 'OK', 59: 'OK' });
});

// ------------------------------------------------------------------ passada 2 (CONTRATOS, seção 81) ----
/** Troca `alvo()` (um [objeto, nome] do servidor) só durante a montagem do relatório `id` da fonte `ns`, e desfaz depois. */
function duranteFonte(G, ns, id, alvo, troca) {
  const o = G[ns][id];
  G[ns][id] = function (L, v) {
    const [obj, nome] = alvo();
    const orig = obj[nome];
    obj[nome] = troca(orig, L);
    try { return o(L, v); } finally { obj[nome] = orig; }
  };
  return () => { G[ns][id] = o; };
}
/** A fonte do relatório `id` chamada com o pedido mexido por `mexer` (o filtro esquecido). */
function semFiltro(G, ns, id, mexer) {
  const o = G[ns][id];
  G[ns][id] = function (L, v) { return o(L, mexer(v)); };
  return () => { G[ns][id] = o; };
}

test('fuzz F5, passada 2: as pesagens filtradas pelo pasto de hoje (e não o do dia da pesagem) são pegas pelo modelo do relatório 8', () => {
  const f = comRemendo((G) => duranteFonte(G, 'ReportSources', 'pesagens', () => [G.Timeline, 'pastoAntesDaSaida'], (o, L) => function (ls, d, mz) { return o(ls, L.hoje, mz); }), F.oraculoRelatoriosFiltrados);
  assert.ok(f, 'nenhum sorteio pegou o pasto de hoje nas pesagens');
  assert.equal(f.assinatura, 'RELATORIO5:PESAGENS_MODELO');
});

test('fuzz F5, passada 2: as pesagens filtradas pela categoria de hoje são pegas pelo modelo do relatório 8', () => {
  const f = comRemendo((G) => duranteFonte(G, 'ReportSources', 'pesagens', () => [G.AnimalService, 'categoriaEm'], (o, L) => function (L2, a) { return o(L2, a, L.hoje); }), F.oraculoRelatoriosFiltrados);
  assert.ok(f, 'nenhum sorteio pegou a categoria de hoje nas pesagens');
  assert.equal(f.assinatura, 'RELATORIO5:PESAGENS_MODELO');
});

test('fuzz F5, passada 2: as cabeças do desempenho pela categoria de hoje são pegas pelo modelo do relatório 9', () => {
  const f = comRemendo((G) => duranteFonte(G, 'ReportSources', 'desempenho', () => [G.AnimalService, 'categoriaEm'], (o, L) => function (L2, a) { return o(L2, a, L.hoje); }), F.oraculoRelatoriosFiltrados);
  assert.ok(f, 'nenhum sorteio pegou a categoria de hoje no desempenho');
  assert.equal(f.assinatura, 'RELATORIO5:DESEMPENHO_MODELO');
});

test('fuzz F5, passada 2: os nascimentos sem o filtro de sexo, as movimentações sem o de pasto e as compras sem o de parceiro são pegos pelo modelo', () => {
  const casos = [
    ['nascimentos', (G) => semFiltro(G, 'ReportSources', 'nascimentos', (v) => Object.assign({}, v, { filtros: Object.assign({}, v.filtros, { sexo: null }) })), 'RELATORIO5:NASCIMENTOS_MODELO'],
    ['movimentações', (G) => semFiltro(G, 'ReportSources', 'movimentacoes', (v) => Object.assign({}, v, { filtros: Object.assign({}, v.filtros, { pasture_id: null }) })), 'RELATORIO5:MOVIMENTACOES_MODELO'],
    ['compras', (G) => semFiltro(G, 'ReportSources', 'compras', (v) => Object.assign({}, v, { partner_id: null })), 'RELATORIO5:COMPRAS_MODELO'],
  ];
  casos.forEach(([nome, remendo, assinatura]) => {
    const f = comRemendo(remendo, F.oraculoRelatoriosFiltrados);
    assert.ok(f, nome + ': nenhum sorteio pegou o filtro esquecido');
    assert.equal(f.assinatura, assinatura, nome);
  });
});

test('fuzz F5, passada 2: na base final da semente, os modelos dos relatórios 2, 3, 5 a 9 e 11 e o caixa do item 14 conferiram de fato', () => {
  const sis = sistema();
  const S = F.estado(F.tabelas(sis));
  const antes = JSON.parse(JSON.stringify(F.COBERTURA));
  const achadas = [];
  SORTEIOS.filter((k) => k % 4 === 1).forEach((k) => F.oraculoRelatoriosFiltrados(sis, S, k).concat(F.oraculoPainelModelo(sis, S, k)).forEach((x) => achadas.push(k + ': ' + x.assinatura + ' ' + x.mensagem.slice(0, 300))));
  assert.deepEqual(achadas, []);
  const novos = (p) => Object.keys(F.COBERTURA).filter((c) => c.indexOf(p) === 0).reduce((t, c) => t + F.COBERTURA[c] - (antes[c] || 0), 0);
  ['relatórios × modelo: inventário por pasto', 'relatórios × modelo: saldo das movimentações', 'relatórios × modelo: nascimentos', 'relatórios × modelo: compras', 'relatórios × modelo: vendas',
    'relatórios × modelo: pesagens', 'relatórios × modelo: desempenho', 'relatórios × modelo: sanitário', 'painel × modelo: item 14 (caixa) = o realizado de financeiro.fluxoCaixa'].forEach((p) => assert.ok(novos(p) > 0, 'nada conferido: ' + p));
});

// Achado 1 da passada 2 (CONTRATOS, seção 81.5): na base final da semente, o sorteio 1022 do oráculo do painel pede o painel do
// Pasto 0087 de 14/12/2025 a 13/11/2026; em 01/01/2026 um animal é pesado no pasto e vendido dele no mesmo dia. O G5 (e a evolução de
// peso.desempenho) punha a pesagem no lugar do animal no FIM do dia (fora do rebanho): n = 2 em janeiro; o modelo e o relatório 8, no
// pasto de onde ele saiu: n = 3. Com o conserto (`WeightService.pesagensNoFiltro_`: o pasto antes das saídas do dia), limpo; com a
// regra antiga de volta (o remendo: o pasto do fim do dia durante a evolução do peso), o modelo do G5 acusa.
test('fuzz F5, passada 2: o G5 com o pasto põe a pesagem do dia da venda no pasto de onde o animal saiu (achado 1; o modelo do G5)', () => {
  const sis = sistema();
  const S = F.estado(F.tabelas(sis));
  assert.deepEqual(F.oraculoPainelModelo(sis, S, 1022).map((x) => x.assinatura + ' ' + x.mensagem.slice(0, 300)), []);
  const G = sis.G;
  const o = G.WeightService.evolucao;
  G.WeightService.evolucao = function () {
    const p = G.Timeline.pastoAntesDaSaida;
    G.Timeline.pastoAntesDaSaida = function (ls, d, mz) { const s = G.Timeline.situacaoEm(ls, d, mz); return { presente: s.presente, pasture_id: s.pasture_id, motivo: s.motivo }; };
    try { return o.apply(null, arguments); } finally { G.Timeline.pastoAntesDaSaida = p; }
  };
  try {
    // O remendo só na evolução do painel: a fonte única com peso.desempenho também acusa; o modelo do G5 acusa por conta própria.
    const f = F.oraculoPainelModelo(sis, F.estado(F.tabelas(sis)), 1022).map((x) => x.assinatura);
    assert.ok(f.indexOf('PAINEL5:G5_MODELO') >= 0, JSON.stringify(f));
  } finally { G.WeightService.evolucao = o; }
});

// A segunda propriedade na montagem (passada 2, CONTRATOS, seção 81.4): numa semente a partir de 14850000 com a opção sorteada, a base
// final tem animais, vendas e lançamentos nas duas propriedades. Nela, cada fonte com o filtro de propriedade esquecido é pega — o
// que nenhuma base de uma propriedade só pegava (81.1). A base era a semente 14869000; na revisão da Fase 5, rodada 1 (seção 83.7),
// o gerador passou a sortear a compra e a venda na propriedade do pasto dos animais (e às vezes a de outro, para a recusa), a
// sequência de 14869000 mudou e ela ficou sem venda nenhuma (a venda sem a propriedade não tinha o que mostrar). A base passou a
// ser a semente 14869033 com 70 passos (fora das levas): vendas e compras aceitas, compras nas duas propriedades. Na rodada 2 (seção
// 84.6), o gerador passou a sortear também a propriedade dos fatos com lançamento (a sanidade com custo, a morte, o descarte, o manejo
// com despesa, o avulso com pasto) e a área e o valor da divisão exata; a sequência de 14869033 mudou e ela ficou sem rebanho ativo. A
// base passou a ser uma semente que cumpre a premissa, achada numa busca a partir de 14869000: a 14869059, com 70 passos.
const SEMENTE2 = 14869059;
let base2 = null;
function sistemaDuas() {
  if (base2) return base2;
  const fora = {};
  const r = F.rodar(SEMENTE2, PASSOS, fora);
  assert.equal(r.falha, null, 'a semente ' + SEMENTE2 + ' passa limpa: ' + (r.falha ? r.falha.assinatura + ' ' + r.falha.mensagem : ''));
  assert.equal(r.opcoes.duasPropriedades, true, 'a semente sorteia a segunda propriedade');
  base2 = fora.sis;
  return base2;
}
function comRemendoDuas(remendar, oraculo) {
  const sis = sistemaDuas();
  const desfazer = remendar(sis.G);
  try {
    const S = F.estado(F.tabelas(sis));
    for (const k of SORTEIOS) {
      const f = oraculo(sis, S, k);
      if (f.length) return Object.assign({ k }, f[0]);
    }
    return null;
  } finally { desfazer(); }
}

test('fuzz F5, passada 2: com a segunda propriedade na montagem, a base final tem rebanho nas duas e os oráculos da Fase 5 ficam limpos em todos os sorteios', () => {
  const sis = sistemaDuas();
  const S = F.estado(F.tabelas(sis));
  assert.equal(S.t.PROPRIEDADES.length, 2);
  const props = new Set(S.t.ANIMAIS.filter((a) => a.situacao_cadastral === 'ATIVO').map((a) => a.propriedade_atual_id));
  assert.deepEqual(Array.from(props).sort(), [sis.prop, sis.prop2].sort(), 'animais no rebanho das duas propriedades');
  const achadas = [];
  SORTEIOS.forEach((k) => { F.oraculoPainelModelo(sis, S, k).concat(k % 4 === 0 ? F.oraculoRelatoriosFiltrados(sis, S, k) : []).forEach((x) => achadas.push(k + ': ' + x.assinatura + ' ' + x.mensagem.slice(0, 300))); });
  F.oraculoAlertasModelo(sis, S).forEach((x) => achadas.push('alertas: ' + x.assinatura + ' ' + x.mensagem.slice(0, 300)));
  assert.deepEqual(achadas, []);
});

test('fuzz F5, passada 2: com duas propriedades, as vendas e os pastos sem o filtro de propriedade e o caixa do painel sem ela são pegos', () => {
  // A premissa (seção 83.7): a base tem venda e compra aceitas, e compras nas duas propriedades — cada uma na do pasto dos animais
  // (seção 83.1) — e lançamentos do caixa; sem isso, o remendo das vendas não teria o que mostrar.
  const sis = sistemaDuas();
  const S = F.estado(F.tabelas(sis));
  const vale = S.t.EVENTOS.filter((e) => e.status === 'CONFIRMADO');
  const props = (tipo) => Array.from(new Set(vale.filter((e) => e.event_type === tipo).map((e) => e.property_id))).sort();
  assert.ok(props('VENDA').length >= 1, 'a base tem venda aceita');
  assert.deepEqual(props('COMPRA'), [sis.prop, sis.prop2].sort(), 'a base tem compra nas duas propriedades');
  const casos = [
    ['vendas', (G) => semFiltro(G, 'ReportSources', 'vendas', (v) => Object.assign({}, v, { filtros: Object.assign({}, v.filtros, { property_id: null }) })), F.oraculoRelatoriosFiltrados, 'RELATORIO5:VENDAS_MODELO'],
    ['pastos', (G) => semFiltro(G, 'ReportSources', 'pastos', (v) => Object.assign({}, v, { filtros: Object.assign({}, v.filtros, { property_id: null }) })), F.oraculoRelatoriosFiltrados, 'RELATORIO5:PASTOS_MODELO'],
    ['caixa', (G) => { const o = G.Caixa.fluxoCaixa; G.Caixa.fluxoCaixa = function (ctx, d) { const x = Object.assign({}, d); delete x.property_id; return o(ctx, x); }; return () => { G.Caixa.fluxoCaixa = o; }; }, F.oraculoPainelModelo, 'PAINEL5:UMA_FONTE_CAIXA'],
  ];
  casos.forEach(([nome, remendo, oraculo, assinatura]) => {
    const f = comRemendoDuas(remendo, oraculo);
    assert.ok(f, nome + ': nenhum sorteio pegou a propriedade esquecida');
    assert.equal(f.assinatura, assinatura, nome);
  });
});

// A sequência mínima da semente 14860151 (leva 2 da seção 81.7; `PAINEL5:UMA_FONTE_CAIXA` no passo 54, achado 2 da seção 81.5),
// encolhida de 53 comandos para 5 e a conferência da Fase 5 no passo 54: o avulso de R$ 9,99 em duas parcelas (R$ 5,00 paga em 06/08
// e R$ 4,99 para 05/09), a de R$ 4,99 dividida hoje (13/11) em R$ 0,01, R$ 2,49 e R$ 2,49, a primeira de R$ 2,49 dividida de novo
// (R$ 1,25 e R$ 1,24), a venda com a parcela de R$ 2.500,00 e a baixa em lote de 15/09 — a de R$ 1,25 (com R$ 0,01 de juros e
// R$ 1,00 de desconto: R$ 0,26 pagos), a da venda e R$ 1,86 da outra de R$ 2,49 (a baixa em parte: R$ 1,86 pagos e R$ 0,63 em aberto).
// Os pagamentos de 15/09 são de netas da parcela de R$ 4,99: a divisão dela só olhava as filhas (nenhuma paga) e ficava para 13/11.
// No caixa de 01/01 a 07/11, o painel (o pagamento na data dele) dava R$ 51,23 de saídas e o fluxo de caixa R$ 49,11, sem os R$ 2,12
// das netas, e R$ 4,99 vencidos em vez de R$ 0,64. Antes da passada 2, a repetição desta sequência divergia no passo 39 (a baixa citava
// as parcelas pelos identificadores crus; desde então, o teste aleatório dá nome às parcelas: seção 81.6).
const OPCOES_14860151 = {"ordem":"alpha","reuso":true,"vazio":false,"semente":14860151};
const COMANDOS_14860151 = [
  {"k":5,"rota":"evento.registrar","dados":{"tipo":"LANCAMENTO_FINANCEIRO","campos":{"event_date":"2026-08-06","conta_id":"00000000-0000-4000-8000-000000000051","valor":999,"descricao":"Parcelado Tratamentos"},"parcelas":[{"data_vencimento":"2026-08-06","valor":500,"pago_em":"2026-08-06"},{"data_vencimento":"2026-09-05","valor":499}]},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"spec":{"tipo":"LANCAMENTO_FINANCEIRO","data":"2026-08-06","conta":"00000000-0000-4000-8000-000000000051","valor":999,"descricao":"Parcelado Tratamentos","parcelas":[{"venc":"2026-08-06","valor":500,"pago":"2026-08-06"},{"venc":"2026-09-05","valor":499}]},"rotulo":"fase 4: avulso em parcelas com os valores digitados"},
  {"k":18,"rota":"parcela.desdobrar","dados":{"parcela_id":"@5.q1","parcelas":[{"data_vencimento":"2026-09-05","valor":1},{"data_vencimento":"2026-11-04"},{"data_vencimento":"2026-11-04"}],"justificativa":"Renegociado"},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"correcao":{"semente":694543032,"b4":false},"rotulo":"dividir parcela"},
  {"k":32,"rota":"parcela.desdobrar","dados":{"parcela_id":"@18.q1","parcelas":[{"data_vencimento":"2026-11-04"},{"data_vencimento":"2026-12-04"}],"justificativa":"Renegociado"},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"rotulo":"fase 4: divisão da parcela no dia fechado"},
  {"k":38,"rota":"evento.registrar","dados":{"tipo":"VENDA","campos":{"event_date":"2026-06-24","partner_id":"@f:comprador","finalidade":"ABATE","valor_bruto":250000,"modalidade":"CABECA","preco_unitario":250000},"animais":[{"animal_id":"@b:3"}],"parcelas":[{"data_vencimento":"2026-07-24","valor":250000}],"deducoes":[{"tipo":"FUNRURAL","valor":4411,"retida_pelo_comprador":true}]},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"spec":{"tipo":"VENDA","data":"2026-06-24","ids":["@b:3"],"neg":{"parcelas":{"n":1,"modo":"explicitas"},"pesos":[328.4,356.1,261.4,449.4],"carcacas":[253.8,167.1,129.6,257.6],"valores":[1,2,2,306000],"manual":[2.5,33.3333,2.5,0.0001],"mod":"CABECA","preco":250000,"finalidade":"ABATE","deducoes":[{"tipo":"FUNRURAL","valor":4411,"retida":true}]}},"rotulo":"fase 4: preparo, a venda com a retida"},
  {"k":39,"rota":"parcela.baixar","dados":{"data_pagamento":"2026-09-15","itens":[{"parcela_id":"@32.q0","juros_multa":1,"desconto":100,"forma_pagamento":"DINHEIRO"},{"parcela_id":"@38.q0"},{"parcela_id":"@18.q2","valor":186}]},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"simular":true,"rotulo":"fase 4: baixa em lote mista no período fechado"},
  {"k":54,"fim":true},
];

test('fuzz F5, passada 2: semente 14860151 — os pagamentos de netas (a parcela dividida e a que nasceu dela dividida de novo) entram no caixa de uma data passada (achado 2)', () => {
  const fora = {};
  const falha = F.reproduzir(OPCOES_14860151, JSON.parse(JSON.stringify(COMANDOS_14860151)), fora);
  assert.equal(falha, null, falha ? 'passo ' + falha.k + ' [' + falha.assinatura + ']: ' + falha.mensagem : '');
  assert.deepEqual(fora.resultados, { 5: 'OK', 18: 'OK', 32: 'OK', 38: 'OK', 39: 'OK' });
  const sis = fora.sis;
  // O caso está na base: a parcela dividida, sem filha paga, com netas pagas em 15/09.
  const P = F.estado(F.tabelas(sis)).t.PARCELAS;
  const filhas = (p) => P.filter((q) => q.parcela_origem_id === p.parcela_id);
  const avos = P.filter((p) => p.status === 'CANCELADA' && !filhas(p).some((q) => q.status === 'LIQUIDADA') && filhas(p).some((q) => filhas(q).some((y) => y.status === 'LIQUIDADA' && y.data_pagamento === '2026-09-15')));
  assert.equal(avos.length, 1, 'a avó com netas pagas em 15/09 e nenhuma filha paga');
  const d = sis.api('dashboard.obter', { data_inicio: '2026-01-01', data_fim: '2026-11-07' });
  const f = sis.api('financeiro.fluxoCaixa', { data: '2026-11-07', de: '2026-01-01', ate: '2026-11-07', agrupar: 'MES' });
  const caixa = d.data.itens.resultado.caixa_liquido;
  assert.deepEqual([f.data.realizado.entradas, f.data.realizado.saidas], [caixa.entradas, caixa.saidas], 'o realizado do fluxo = o caixa do painel');
  assert.equal(f.data.realizado.saidas, 5123, 'as saídas com os R$ 2,12 das netas pagas em 15/09');
  assert.equal(f.data.vencidos.a_pagar, 64, 'vencidos em 07/11: a de R$ 0,01 (05/09) e o resto de R$ 0,63 (04/11), não a avó de R$ 4,99');
});

// ------------------------------------------------------------------ passada 3 (CONTRATOS, seção 82) ----
// A base da passada 3: uma semente a partir de 14890000 com o GMD medido, a estação cheia e a aplicação que mudou (a opção
// `ganhoMedido`, 82.2), 70 passos, fora das levas da seção 82.6. Na base final há intervalos de GMD que contam (o geral com número),
// uma estação com fêmeas expostas e diagnosticadas, registros sanitários de animais que mudaram de pasto e de categoria depois da
// aplicação, preços por categoria e as duas propriedades: cada modelo novo confere números, não só a célula vazia.
const SEMENTE3 = 14890001;
let base3 = null;
function sistemaP3() {
  if (base3) return base3;
  const fora = {};
  const r = F.rodar(SEMENTE3, PASSOS, fora);
  assert.equal(r.falha, null, 'a semente ' + SEMENTE3 + ' passa limpa: ' + (r.falha ? r.falha.assinatura + ' ' + r.falha.mensagem : ''));
  assert.equal(r.opcoes.ganhoMedido, true, 'a semente sorteia o GMD medido');
  base3 = fora.sis;
  return base3;
}
function comRemendoP3(remendar, oraculo) {
  const sis = sistemaP3();
  const desfazer = remendar(sis.G);
  try {
    const S = F.estado(F.tabelas(sis));
    for (const k of SORTEIOS) {
      const f = oraculo(sis, S, k);
      if (f.length) return Object.assign({ k }, f[0]);
    }
    return null;
  } finally { desfazer(); }
}
/** `AnimalService.categoriaEm` com a categoria de hoje quando chamada de dentro da função `nome` do servidor (a conta comum errada). */
function categoriaDeHojeDentroDe(G, nome) {
  const o = G.AnimalService.categoriaEm;
  const dentro = new RegExp('at ' + nome + ' ');
  G.AnimalService.categoriaEm = function (L, a, d) { return dentro.test(new Error().stack) ? o(L, a, L.hoje) : o(L, a, d); };
  return () => { G.AnimalService.categoriaEm = o; };
}

test('fuzz F5, passada 3: na base com o GMD medido, os oráculos da Fase 5 e o dirigido ficam limpos em todos os sorteios, e os modelos novos conferem números', () => {
  const sis = sistemaP3();
  const S = F.estado(F.tabelas(sis));
  const antes = JSON.parse(JSON.stringify(F.COBERTURA));
  const achadas = [];
  SORTEIOS.forEach((k) => {
    F.oraculoPainelModelo(sis, S, k).concat(F.oraculoDirigidoF5(sis, S, k), k % 4 === 0 ? F.oraculoRelatoriosFiltrados(sis, S, k) : [])
      .forEach((x) => achadas.push(k + ': ' + x.assinatura + ' ' + x.mensagem.slice(0, 300)));
  });
  F.oraculoAlertasModelo(sis, S).forEach((x) => achadas.push('alertas: ' + x.assinatura + ' ' + x.mensagem.slice(0, 300)));
  assert.deepEqual(achadas, []);
  // Conferências de cada modelo novo nesta base (a chave da cobertura começa com o nome e contém o trecho).
  const novos = (p, trecho) => Object.keys(F.COBERTURA).filter((c) => c.indexOf(p) === 0 && (!trecho || c.indexOf(trecho) >= 0)).reduce((t, c) => t + F.COBERTURA[c] - (antes[c] || 0), 0);
  [['relatórios × modelo: GMD por categoria', '(GMD com número)'], ['relatórios × modelo: desempenho por pasto', '(GMD com número)'],
    ['relatórios × modelo: reprodução (fêmeas, indicadores e subtotais)', '(estação escolhida)'], ['relatórios × modelo: patrimônio (grupos e total estimado)', '(com valor)'],
    ['painel × modelo: item 11 (valor estimado e cobertura)'], ['painel × modelo: G9 (valor estimado no fim de cada mês)'],
    ['dirigido: sanitário: a categoria'], ['dirigido: sanitário: o pasto'], ['dirigido: reprodução: a estação na véspera de um registro'],
    ['dirigido: patrimônio: a categoria em D'], ['dirigido: patrimônio: o pasto em D'], ['dirigido: desempenho por pasto: a categoria no início do intervalo']]
    .forEach(([p, trecho]) => assert.ok(novos(p, trecho) > 0, 'nada conferido: ' + p + (trecho ? ' ' + trecho : '')));
});

test('fuzz F5, passada 3: o GMD pela categoria de hoje na conta comum dos relatórios 9 e 10 e da tela de pesagens é pego pelo modelo dos ganhos', () => {
  const remendo = (G) => categoriaDeHojeDentroDe(G, 'somarGanhos_');
  const r = comRemendoP3(remendo, F.oraculoRelatoriosFiltrados);
  assert.ok(r, 'nenhum sorteio dos relatórios pegou o GMD pela categoria de hoje');
  assert.match(r.assinatura, /^RELATORIO5:(DESEMPENHO_GMD_MODELO|DESEMPENHO_PASTO_MODELO)$/);
  const d = comRemendoP3(remendo, F.oraculoDirigidoF5);
  assert.ok(d, 'nenhum caso dirigido pegou o GMD pela categoria de hoje');
  assert.equal(d.assinatura, 'DIRIGIDO5:DESEMPENHO_PASTO_MODELO');
});

test('fuzz F5, passada 3: o desempenho por pasto (relatório 10) sem o filtro de sexo e sem o de categoria é pego pelo modelo', () => {
  [['sexo', 'sexo'], ['categoria', 'category_id']].forEach(([nome, campo]) => {
    const f = comRemendoP3((G) => semFiltro(G, 'ReportSources2', 'desempenho_pasto', (v) => Object.assign({}, v, { filtros: Object.assign({}, v.filtros, { [campo]: null }) })), F.oraculoRelatoriosFiltrados);
    assert.ok(f, nome + ': nenhum sorteio pegou o filtro esquecido');
    assert.equal(f.assinatura, 'RELATORIO5:DESEMPENHO_PASTO_MODELO', nome);
  });
});

test('fuzz F5, passada 3: a reprodução (relatório 12) com os registros depois de D e sem o filtro de estação é pega pelo modelo', () => {
  const depoisDeD = (G) => {
    const a = duranteFonte(G, 'ReportSources2', 'reproducao', () => [G.ReproductionService, 'femeasDaEstacao'], (o, L) => function (L2, e) { return o(L2, e, L.hoje); });
    const b = duranteFonte(G, 'ReportSources2', 'reproducao', () => [G.ReproductionService, 'indicadoresDasEstacoes'], (o, L) => function (L2, es) { return o(L2, es, L.hoje); });
    return () => { b(); a(); };
  };
  const d = comRemendoP3(depoisDeD, F.oraculoDirigidoF5);
  assert.ok(d, 'nenhum caso dirigido (a véspera de um registro) pegou os registros depois de D');
  assert.equal(d.assinatura, 'DIRIGIDO5:REPRODUCAO_MODELO');
  const r = comRemendoP3(depoisDeD, F.oraculoRelatoriosFiltrados);
  assert.ok(r, 'nenhum sorteio dos relatórios pegou os registros depois de D');
  assert.equal(r.assinatura, 'RELATORIO5:REPRODUCAO_MODELO');
  const s = comRemendoP3((G) => semFiltro(G, 'ReportSources2', 'reproducao', (v) => Object.assign({}, v, { estacao_id: null })), F.oraculoRelatoriosFiltrados);
  assert.ok(s, 'nenhum sorteio pegou a estação esquecida');
  assert.equal(s.assinatura, 'RELATORIO5:REPRODUCAO_MODELO');
});

test('fuzz F5, passada 3: a valoração pela categoria de hoje (a conta comum do item 11, do G9, do relatório 17 e da tela do patrimônio) é pega pelo modelo', () => {
  const remendo = (G) => categoriaDeHojeDentroDe(G, 'valoracao');
  const p = comRemendoP3(remendo, F.oraculoPainelModelo);
  assert.ok(p, 'nenhum sorteio do painel pegou a valoração pela categoria de hoje');
  assert.match(p.assinatura, /^PAINEL5:(ITEM11_MODELO|G9_MODELO)$/);
  const r = comRemendoP3(remendo, F.oraculoRelatoriosFiltrados);
  assert.ok(r, 'nenhum sorteio dos relatórios pegou a valoração pela categoria de hoje');
  assert.equal(r.assinatura, 'RELATORIO5:PATRIMONIO_MODELO');
});

test('fuzz F5, passada 3: o sanitário (relatório 11) pela categoria de hoje e pelo pasto de hoje é pego pelo oráculo dirigido (pendência da seção 81.6)', () => {
  const casos = [
    ['categoria', (G) => duranteFonte(G, 'ReportSources2', 'sanitario', () => [G.AnimalService, 'categoriaEm'], (o, L) => function (L2, a) { return o(L2, a, L.hoje); })],
    // O lugar do dia da aplicação sai de Timeline.lugarDoFato (a regra única com a propriedade do fato; revisão da Fase 5, rodada 2,
    // CONTRATOS, 84.1): o remendo do pasto de hoje vai nela, não mais em situacaoEm, que ela chama por dentro.
    ['pasto', (G) => duranteFonte(G, 'ReportSources2', 'sanitario', () => [G.Timeline, 'lugarDoFato'], (o, L) => function (ls, d, mz) { return o(ls, L.hoje, mz); })],
  ];
  casos.forEach(([nome, remendo]) => {
    const f = comRemendoP3(remendo, F.oraculoDirigidoF5);
    assert.ok(f, nome + ' de hoje: nenhum caso dirigido pegou');
    assert.match(f.assinatura, /^DIRIGIDO5:(DIA_DO_FATO|SANITARIO_MODELO)$/, nome);
  });
});

// A mortalidade (relatório 13) pela categoria de hoje: a categoria de quem morreu muda com a idade depois da morte (o bezerro morto
// em 01/09 seria garrote hoje), e só o oráculo dirigido consulta a data da morte com a categoria do dia e com a de hoje. A base: os
// 70 primeiros passos da semente 14900275 (a da leva 1 da seção 82.6 passou limpa com 100), a primeira em que o caso apareceu.
const SEMENTE_MORTE = 14900275;
let baseMorte = null;
test('fuzz F5, passada 3: a mortalidade (relatório 13) pela categoria de hoje é pega pelo oráculo dirigido', () => {
  if (!baseMorte) {
    const fora = {};
    const r = F.rodar(SEMENTE_MORTE, PASSOS, fora);
    assert.equal(r.falha, null, 'a semente ' + SEMENTE_MORTE + ' passa limpa: ' + (r.falha ? r.falha.assinatura + ' ' + r.falha.mensagem : ''));
    baseMorte = fora.sis;
  }
  const sis = baseMorte;
  const S0 = F.estado(F.tabelas(sis));
  const tipos = F.casosDirigidosF5(S0).filter((c) => c.rel === 'mortalidade' && c.filtros.category_id).map((c) => c.tipo).sort();
  assert.deepEqual(tipos, ['mortalidade: a categoria de hoje', 'mortalidade: a categoria do dia do fato'], 'a base tem a morte de um animal que hoje estaria noutra categoria');
  const limpas = [];
  SORTEIOS.forEach((k) => F.oraculoDirigidoF5(sis, S0, k).forEach((x) => limpas.push(k + ': ' + x.assinatura + ' ' + x.mensagem.slice(0, 300))));
  assert.deepEqual(limpas, []);
  const desfazer = duranteFonte(sis.G, 'ReportSources2', 'mortalidade', () => [sis.G.AnimalService, 'categoriaEm'], (o, L) => function (L2, a) { return o(L2, a, L.hoje); });
  let f = null;
  try {
    const S = F.estado(F.tabelas(sis));
    for (const k of SORTEIOS) { const x = F.oraculoDirigidoF5(sis, S, k); if (x.length) { f = x[0]; break; } }
  } finally { desfazer(); }
  assert.ok(f, 'nenhum caso dirigido pegou a mortalidade pela categoria de hoje');
  assert.match(f.assinatura, /^DIRIGIDO5:(DIA_DO_FATO|MORTALIDADE_MODELO)$/);
});

// ------------------------------------------------------------------ revisão da Fase 5, rodada 1 (CONTRATOS, seção 83.7) ----
// A semente 19140149 das 300 novas: a venda corrigida para só o peso do lote (sem o peso de cada animal) grava a base ESTIMADA do
// rateio (a última pesagem de cada animal até a data da venda, escalada ao peso do lote; 03b, seção 4.3); a pesagem lançada depois,
// com data antes da venda, muda essa base, e o sistema acusa os 3 lançamentos da venda no alerta "rateio desatualizado" e na
// verificação (BASE_RATEIO) — certo, pela regra. O modelo do teste aleatório só refazia a base dos eventos RATEIO e acusava o alerta
// de trazer o que ele não sabia: o defeito era do oráculo (o código de antes da rodada dá a mesma falha). Agora o modelo refaz também a
// base estimada da venda (baseEstimadaDesatualizadaModelo), nos dois oráculos do rateio desatualizado.
const OPCOES_19140149 = {"ordem":"alpha","reuso":true,"vazio":false,"ganhoMedido":true,"semente":19140149};
const COMANDOS_19140149 = [
  {"k":3,"rota":"evento.registrar","dados":{"tipo":"VENDA","campos":{"event_date":"2026-11-13","partner_id":"@f:fornecedor","finalidade":"ABATE","valor_bruto":1239984,"modalidade":"KG_VIVO","preco_unitario":1435},"animais":[{"animal_id":"@b:4","peso":281.9},{"animal_id":"@b:1","peso":339.9},{"animal_id":"@b:3","peso":242.3}],"parcelas":[{"data_vencimento":"2026-12-13","valor":619992},{"data_vencimento":"2027-01-12","valor":619992}],"deducoes":[]},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"simular":true,"spec":{"tipo":"VENDA","data":"2026-11-13","ids":["@b:4","@b:1","@b:3"],"neg":{"parcelas":{"n":2,"modo":"explicitas"},"pesos":[281.9,339.9,242.3,414.7,444.7,482.4],"carcacas":[141.3,132.5,259.9,135.4,291.6,281.2],"valores":[276000,2,99999,99999,99999,2],"manual":[1,33.3333,2.5,2.5,2.5,1],"mod":"KG_VIVO","preco":1435,"finalidade":"ABATE"},"parceiro":"@f:fornecedor","valor":2},"rotulo":"VENDA"},
  {"k":14,"rota":"evento.registrar","dados":{"tipo":"PESAGEM","campos":{"event_date":"2026-08-30","tipo_pesagem":"ROTINA","metodo_pesagem":"BALANCA"},"animais":[{"animal_id":"@b:5","peso":361.2},{"animal_id":"@b:8","peso":402.2},{"animal_id":"@b:7","peso":292.6},{"animal_id":"@b:3","peso":409.8},{"animal_id":"@b:1","peso":304.2},{"animal_id":"@b:6","peso":280.8},{"animal_id":"@b:2","peso":414.4},{"animal_id":"@b:4","peso":288.6}]},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"spec":{"tipo":"PESAGEM","data":"2026-08-30","momento":"ROTINA","metodo":"BALANCA","jejum":false,"itens":[{"id":"@b:5","peso":361.2},{"id":"@b:8","peso":402.2},{"id":"@b:7","peso":292.6},{"id":"@b:3","peso":409.8},{"id":"@b:1","peso":304.2},{"id":"@b:6","peso":280.8},{"id":"@b:2","peso":414.4},{"id":"@b:4","peso":288.6}],"lote":null},"rotulo":"passada 3 (fase 5): preparo, a primeira pesagem de balança"},
  {"k":29,"rota":"evento.corrigir","dados":{"tipo":"VENDA","campos":{"event_date":"2026-11-13","partner_id":"@f:fornecedor","finalidade":"RECRIA_ENGORDA","valor_bruto":733176,"modalidade":"KG_VIVO","preco_unitario":1282,"peso_vivo_total_kg":571.9},"animais":[{"animal_id":"@b:4"},{"animal_id":"@b:1"},{"animal_id":"@b:3"}],"parcelas":[{"data_vencimento":"2026-12-13","valor":244392},{"data_vencimento":"2027-01-12","valor":244392},{"data_vencimento":"2027-02-11","valor":244392}],"deducoes":[{"tipo":"TAXA_FRIGORIFICO","valor":2,"partner_id":"@f:corretor"},{"tipo":"FUNRURAL","valor":1,"retida_pelo_comprador":true}],"event_id":"@3.e0","justificativa":"Corrigindo o lançamento"},"avisos":[],"aceitar":true,"spec":{"tipo":"VENDA","data":"2026-11-13","ids":["@b:4","@b:1","@b:3"],"neg":{"parcelas":{"n":3,"modo":"explicitas"},"pesos":[232.2,179.7,160,509.9,252.2,173],"carcacas":[176.2,146.3,145.3,239.3,180.1,290.7],"valores":[99999,2,2,278000,291000,99999],"manual":[1,2.5,0.0001,33.3333,1,1],"mod":"KG_VIVO","preco":1282,"deducoes":[{"tipo":"TAXA_FRIGORIFICO","valor":2},{"tipo":"FUNRURAL","valor":1,"retida":true}],"loteKg":571.9},"parceiro":"@f:fornecedor","valor":2},"rotulo":"corrigir VENDA"},
  {"k":32,"rota":"evento.registrar","dados":{"tipo":"PESAGEM","campos":{"event_date":"2026-10-14","tipo_pesagem":"ROTINA","metodo_pesagem":"BALANCA"},"animais":[{"animal_id":"@b:1","peso":352.7},{"animal_id":"@b:2","peso":463.8},{"animal_id":"@b:3","peso":458.1},{"animal_id":"@b:4","peso":338.4},{"animal_id":"@b:5","peso":410.7},{"animal_id":"@b:6","peso":332.2},{"animal_id":"@b:7","peso":342.9},{"animal_id":"@b:8","peso":453}]},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"spec":{"tipo":"PESAGEM","data":"2026-10-14","momento":"ROTINA","metodo":"BALANCA","jejum":false,"itens":[{"id":"@b:1","peso":352.7},{"id":"@b:2","peso":463.8},{"id":"@b:3","peso":458.1},{"id":"@b:4","peso":338.4},{"id":"@b:5","peso":410.7},{"id":"@b:6","peso":332.2},{"id":"@b:7","peso":342.9},{"id":"@b:8","peso":453}],"lote":null},"rotulo":"passada 3 (fase 5): a segunda pesagem de balança (o GMD medido)"},
  {"k":34,"rota":"config.salvar","dados":{"valores":{"gmd_aceita_fita":"S"}},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"rotulo":"parâmetro gmd_aceita_fita"},
];

test('revisão F5 r1: semente 19140149 — a base estimada da venda só com o peso do lote, mudada por uma pesagem lançada depois, é refeita pelo modelo e está no alerta "rateio desatualizado"', () => {
  const antes = (k) => F.COBERTURA[k] || 0;
  const k1 = 'rateio desatualizado: base estimada da venda conferida pelo modelo (acusada)';
  const k0 = 'rateio desatualizado: base estimada da venda conferida pelo modelo';
  const [a1, a0] = [antes(k1), antes(k0)];
  const fora = {};
  const falha = F.reproduzir(OPCOES_19140149, JSON.parse(JSON.stringify(COMANDOS_19140149)), fora);
  assert.equal(falha, null, falha ? 'passo ' + falha.k + ' [' + falha.assinatura + ']: ' + falha.mensagem : '');
  assert.deepEqual(fora.resultados, { 3: 'OK', 14: 'OK', 29: 'OK', 32: 'OK', 34: 'OK' });
  assert.ok(antes(k0) > a0, 'o modelo conferiu a base estimada quando ela ainda valia (depois da correção da venda)');
  assert.ok(antes(k1) > a1, 'o modelo acusou a base estimada depois da pesagem de 14/10');
  const sis = fora.sis;
  const S = F.estado(F.tabelas(sis));
  const venda = S.t.VENDAS.find((v) => S.vig.get(v.event_id));
  const rats = S.t.RATEIOS.filter((r) => r.escopo_ref === venda.event_id && /^Base estimada/.test(r.justificativa || ''));
  assert.equal(rats.length, 3, 'a receita e as duas deduções com a base estimada');
  const al = sis.api('alerta.listar', {}).data.alertas.find((a) => a.codigo === 'RATEIO_DESATUALIZADO');
  assert.deepEqual(al.ids.slice().sort(), rats.map((r) => r.financial_id).sort(), 'os 3 lançamentos da venda no alerta');
});

// ------------------------------------------------------------------ revisão da Fase 5, rodada 2 (CONTRATOS, seção 84.5) ----
// A semente 19250080 da leva 1 (CORRECAO:B1:RECUSA:SANIDADE/VERMIFUGACAO no passo 49), encolhida de 47 comandos para 7 no código sem
// `mantemAPropriedade_`: a vermifugação importada em 15/05 (o Vermífugo F do cadastro: com custo) fica na Fazenda do Teste, a do
// pasto do animal no dia; a correção de localização lançada depois, com data de 01/01, põe o animal no Pasto R (Fazenda do Retiro).
// A correção sem mudança da vermifugação (a entrada do servidor, com a propriedade gravada) era recusada com PROPRIEDADE_DO_PASTO;
// a correção sem mudança é aceita sem mudar o fato (seção 50). Agora ela mantém a propriedade gravada, e a verificação segue
// acusando a divergência (84.1).
const OPCOES_19250080 = {"ordem":"reverse","reuso":false,"vazio":false,"duasPropriedades":true,"semente":19250080};
const COMANDOS_19250080 = [
  {"k":35,"rota":"importacao.criar","dados":{"tipo":"SANIDADE","arquivo_nome":"sanidade-35.csv","texto":"data;procedimento;produto;nome;modo;dose;unidade;diagnostico;carencia;proxima;brinco\n15/05/2026;vermifugação;Vermífugo F;;por cabeça;5;mL;;;11/11/2026;2","formato":{"delimitador":";","codificacao":"UTF-8","formato_data":"dd/MM/yyyy","decimal":","}},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"rotulo":"importar SANIDADE"},
  {"k":38,"rota":"importacao.validarBloco","dados":{"import_id":"@35.i0","bloco":1,"mapeamento":{"colunas":{"data":"data","procedimento":"procedimento","produto":"produto","nome":"nome_produto","modo":"modo_dose","dose":"dose_lancamento","unidade":"unidade","diagnostico":"diagnostico","carencia":"carencia","proxima":"proxima","brinco":"brinco"},"confiancas":{},"padroes":{}}},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"simular":true,"rotulo":"validar 1"},
  {"k":39,"rota":"importacao.importarBloco","dados":{"import_id":"@35.i0","bloco":1,"modo":"TOTAL"},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"semJustAviso":true,"rotulo":"importar 1"},
  {"k":42,"rota":"importacao.concluir","dados":{"import_id":"@35.i0"},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"rotulo":"concluir"},
  {"k":44,"rota":"evento.registrar","dados":{"tipo":"AJUSTE_INVENTARIO","subtipo":"CORRECAO_LOCALIZACAO","campos":{"event_date":"2026-01-01","justificativa":"Achado em outro pasto"},"animais":[{"animal_id":"@b:2","pasto_destino_id":"@p:R"}]},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"spec":{"tipo":"CORRECAO_LOCALIZACAO","data":"2026-01-01","id":"@b:2","destino":"@p:R","origem":null},"rotulo":"CORRECAO_LOCALIZACAO"},
  {"k":46,"rota":"evento.registrar","dados":{"tipo":"LANCAMENTO_FINANCEIRO","campos":{"event_date":"2026-01-28","conta_id":"00000000-0000-4000-8000-000000000061","valor":100001,"descricao":"Parcelado Outros gastos","competencia_inicio":"2026-01-28","competencia_fim":"2026-02-26"},"parcelas":[{"data_vencimento":"2026-01-28","valor":25001},{"data_vencimento":"2026-02-27","valor":25000,"pago_em":"2026-02-27"},{"data_vencimento":"2026-03-29","valor":25000},{"data_vencimento":"2026-04-28","valor":25000}]},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"spec":{"tipo":"LANCAMENTO_FINANCEIRO","data":"2026-01-28","conta":"00000000-0000-4000-8000-000000000061","valor":100001,"descricao":"Parcelado Outros gastos","parcelas":[{"venc":"2026-01-28","valor":25001},{"venc":"2026-02-27","valor":25000,"pago":"2026-02-27"},{"venc":"2026-03-29","valor":25000},{"venc":"2026-04-28","valor":25000}],"ini":"2026-01-28","fim":"2026-02-26"},"rotulo":"fase 4: avulso em parcelas com os valores digitados"},
  {"k":49,"rota":"evento.corrigir","dados":{"tipo":"LANCAMENTO_FINANCEIRO","campos":{"event_date":"2026-01-28","conta_id":"00000000-0000-4000-8000-000000000061","valor":100001,"descricao":"Parcelado Outros gastos","competencia_inicio":"2026-01-28","competencia_fim":"2026-02-26"},"parcelas":[{"data_vencimento":"2026-01-28","valor":25001},{"data_vencimento":"2026-02-27","valor":25000,"pago_em":"2026-02-27"},{"data_vencimento":"2026-03-29","valor":25000},{"data_vencimento":"2026-04-28","valor":25000}],"event_id":"@46.e0","justificativa":"Conferido de novo"},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"correcaoIdentica":true,"correcao":{"semente":310570851,"b4":false},"rotulo":"correção idêntica de LANCAMENTO_FINANCEIRO"},
];
test('revisão F5 r2: semente 19250080 — a correção sem mudança da vermifugação com custo, depois de a correção de localização mudar o pasto do dia, é aceita e mantém a propriedade gravada; a verificação acusa a divergência', () => {
  const k = 'correção: sem mudança aceita (servidor)';
  const a = F.COBERTURA[k] || 0;
  const fora = {};
  const falha = F.reproduzir(OPCOES_19250080, JSON.parse(JSON.stringify(COMANDOS_19250080)), fora);
  assert.equal(falha, null, falha ? 'passo ' + falha.k + ' [' + falha.assinatura + ']: ' + falha.mensagem : '');
  assert.deepEqual(fora.resultados, { 35: 'OK', 38: 'OK', 39: 'OK', 42: 'OK', 44: 'OK', 46: 'OK', 49: 'OK' });
  assert.ok((F.COBERTURA[k] || 0) > a, 'o oráculo da correção aceitou a correção sem mudança pela entrada do servidor');
  const sis = fora.sis;
  const S = F.estado(F.tabelas(sis));
  const verm = S.t.EVENTOS.find((e) => S.vig.get(e.event_id) && e.event_type === 'SANIDADE');
  assert.ok(S.t.FINANCEIRO.some((f) => f.event_id === verm.event_id), 'a vermifugação tem lançamento (o custo do produto)');
  const o = sis.api('evento.obter', { event_id: verm.event_id });
  const d = Object.assign(JSON.parse(JSON.stringify(o.data.correcao)), { event_id: verm.event_id, justificativa: 'Conferido de novo' });
  delete d.criados;
  const r = sis.api('evento.corrigir', d, { idempotencyKey: 'r2-19250080', avisosAceitos: F.AVISOS });
  assert.equal(r.ok, true, JSON.stringify(r.error));
  const S2 = F.estado(F.tabelas(sis));
  assert.equal(S2.ev.get(r.data.event_id).property_id, verm.property_id, 'a propriedade gravada fica');
  const integ = sis.ultimaIntegridade || null;
  assert.ok(integ && integ.achados.some((x) => x.checagem === 'PROPRIEDADE_DO_NEGOCIO' && x.id === verm.event_id), 'a verificação do último passo acusa a vermifugação');
});

// ------------------------------------------------------------------ revisão da Fase 5, rodada 3 (CONTRATOS, seção 85.11) ----
// A semente 19349980 (fora da faixa da leva, na prova do gerador novo `transferenciaDesfeita`), encolhida de 66 comandos para 3: a
// transferência de 05/11 do Pasto C (Fazenda do Teste) para o Pasto R (Fazenda do Retiro), a vacinação paga dos dois animais no mesmo
// dia, já no Pasto R (fica no Retiro), e o estorno da transferência. No código de antes da rodada 3, o estorno levava a vacinação
// para o Pasto C sem aviso (PR_NEGOCIO:LUGAR_SEM_AVISO, o oráculo novo); agora ele pede LUGAR_DO_FATO_MUDOU. A correção sem mudança
// pela entrada do gerador (sem a propriedade: a dos pastos) põe a vacinação na Fazenda do Teste — o conserto que o aviso indica (o
// oráculo da correção passou a aceitar só essa diferença: CORRECAO:B1:VOLTA_AOS_PASTOS).
const OPCOES_19349980 = {"ordem":"alpha","reuso":false,"vazio":false,"duasPropriedades":true,"ganhoMedido":true,"semente":19349980};
const COMANDOS_19349980 = [
  {"k":8,"rota":"evento.registrar","dados":{"tipo":"TRANSFERENCIA","campos":{"event_date":"2026-11-05","pasto_origem_id":"@p:C","pasto_destino_id":"@p:R"},"animais":[{"animal_id":"@b:6"},{"animal_id":"@b:7"}]},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"spec":{"tipo":"TRANSFERENCIA","data":"2026-11-05","origem":"@p:C","destino":"@p:R","ids":["@b:6","@b:7"]},"rotulo":"passada 3 (fase 5): a aplicação que mudou (a transferência depois dela)"},
  {"k":55,"rota":"evento.registrar","dados":{"tipo":"SANIDADE","subtipo":"VACINACAO","campos":{"event_date":"2026-11-05","nome_produto":"Vacina polivalente","modo_dose":"POR_CABECA","dose_referencia":2,"unidade_dose":"mL","custo_valor":15000,"custo_conta_id":"@conta"},"animais":[{"animal_id":"@b:6"},{"animal_id":"@b:7"}]},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"spec":{"tipo":"SANIDADE","sub":"VACINACAO","data":"2026-11-05","itens":[{"id":"@b:6","dose":null,"resultado":null},{"id":"@b:7","dose":null,"resultado":null}],"protocolo":null,"carencia":null,"proxima":null,"lote":null,"validade":null,"custo":{"valor":15000,"vezes":null},"prod":null,"nome":"Vacina polivalente","modo":"POR_CABECA","doseRef":2,"qtd":null,"unidade":"mL","motivo":null,"diag":null},"rotulo":"passada 3 (fase 5): preparo, a aplicação paga depois da transferência entre propriedades"},
  {"k":59,"rota":"evento.estornar","dados":{"event_id":"@8.e0","justificativa":"Lançado errado"},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"rotulo":"passada 3 (fase 5): o estorno da transferência anterior ao fato com lançamento"},
];
test('revisão F5 r3: semente 19349980 — o estorno da transferência anterior à vacinação paga pede LUGAR_DO_FATO_MUDOU; a correção com a propriedade em branco põe a vacinação na propriedade dos pastos', () => {
  const k = 'lugar do fato: fato levado para outra propriedade com o aviso';
  const a = F.COBERTURA[k] || 0;
  const fora = {};
  const falha = F.reproduzir(OPCOES_19349980, JSON.parse(JSON.stringify(COMANDOS_19349980)), fora);
  assert.equal(falha, null, falha ? 'passo ' + falha.k + ' [' + falha.assinatura + ']: ' + falha.mensagem : '');
  assert.deepEqual(fora.resultados, { 8: 'OK', 55: 'OK', 59: 'OK' });
  assert.ok((F.COBERTURA[k] || 0) > a, 'o oráculo viu o aviso pedido');
  const sis = fora.sis;
  const S = F.estado(F.tabelas(sis));
  const vac = S.t.EVENTOS.find((e) => S.vig.get(e.event_id) && e.event_type === 'SANIDADE');
  const integ = sis.ultimaIntegridade || null;
  assert.ok(integ && integ.achados.some((x) => x.checagem === 'PROPRIEDADE_DO_NEGOCIO' && x.id === vac.event_id), 'a verificação acusa a vacinação até a correção');
  const o = sis.api('evento.obter', { event_id: vac.event_id });
  const d = Object.assign(JSON.parse(JSON.stringify(o.data.correcao)), { event_id: vac.event_id, justificativa: 'Com a propriedade dos pastos' });
  delete d.criados;
  d.campos.property_id = null;
  const r = sis.api('evento.corrigir', d, { idempotencyKey: 'r3-19349980', avisosAceitos: F.AVISOS });
  assert.equal(r.ok, true, JSON.stringify(r.error));
  const S2 = F.estado(F.tabelas(sis));
  const novo = S2.ev.get(r.data.event_id);
  assert.notEqual(novo.property_id, vac.property_id, 'a vacinação saiu do Retiro');
  assert.ok(S2.t.FINANCEIRO.filter((f) => f.event_id === novo.event_id).every((f) => f.property_id === novo.property_id), 'o lançamento acompanha');
});

// A semente 19350166 da leva 1 (CORRECAO_TARDIA:RECUSADA no passo 93), encolhida de 91 comandos para 3: a vacinação paga de 24/10 de
// dois animais do Pasto B (Fazenda do Teste), a transferência de um deles para o Pasto R (Fazenda do Retiro) com data de 07/03 (o
// aviso LUGAR_DO_FATO_MUDOU aceito) e a correção sem mudança, mais tarde, pela entrada do gerador (sem a propriedade). Com os animais
// em duas propriedades, a correção com a propriedade em branco é recusada com PROPRIEDADES_DIFERENTES (84.1): a regra, não defeito. O
// oráculo da correção tardia passou a aceitar essa recusa só nesse caso, e o aviso da transferência passou a dizer o conserto certo
// (estornar e lançar um registro por propriedade), não "a correção com a propriedade em branco" (seção 85.7).
const OPCOES_19350166 = {"ordem":"reverse","reuso":true,"vazio":false,"duasPropriedades":true,"semente":19350166};
const COMANDOS_19350166 = [
  {"k":24,"rota":"evento.registrar","dados":{"tipo":"SANIDADE","subtipo":"VACINACAO","campos":{"event_date":"2026-10-24","nome_produto":"Vacina polivalente","modo_dose":"POR_CABECA","dose_referencia":2,"unidade_dose":"mL","custo_valor":15000,"custo_conta_id":"@conta"},"animais":[{"animal_id":"@b:4"},{"animal_id":"@b:5"}]},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"spec":{"tipo":"SANIDADE","sub":"VACINACAO","data":"2026-10-24","itens":[{"id":"@b:4","dose":null,"resultado":null},{"id":"@b:5","dose":null,"resultado":null}],"protocolo":null,"carencia":null,"proxima":null,"lote":null,"validade":null,"custo":{"valor":15000,"vezes":null},"prod":null,"nome":"Vacina polivalente","modo":"POR_CABECA","doseRef":2,"qtd":null,"unidade":"mL","motivo":null,"diag":null},"rotulo":"rodada 3 (fase 5): preparo, a aplicação paga no passado"},
  {"k":85,"rota":"evento.registrar","dados":{"tipo":"TRANSFERENCIA","campos":{"event_date":"2026-03-07","pasto_origem_id":"@p:B","pasto_destino_id":"@p:R"},"animais":[{"animal_id":"@b:5"}]},"avisos":["POSSIVEL_DUPLICIDADE","LOTACAO_ACIMA_DA_CAPACIDADE","BRINCO_PARECIDO","IDADE_REPRODUTIVA","INTERVALO_PARTO_CURTO","VALOR_DIVERGENTE","RATEIO_SEM_PESO","CARENCIA_ATIVA","CATEGORIAS_SEM_COBERTURA","PESO_IMPLAUSIVEL","ESTOQUE_INSUFICIENTE","PRODUTO_VENCIDO","RATEIO_BASE_ZERO"],"aceitar":true,"tempo":{"D":"2026-07-17","avanco":1},"spec":{"tipo":"TRANSFERENCIA","data":"2026-03-07","origem":"@p:B","destino":"@p:R","ids":["@b:5"]},"rotulo":"rodada 3 (fase 5): a transferência no dia da aplicação paga, depois dela"},
  {"k":93,"rota":"evento.corrigir","dados":{"tipo":"SANIDADE","subtipo":"VACINACAO","campos":{"event_date":"2026-10-24","nome_produto":"Vacina polivalente","modo_dose":"POR_CABECA","dose_referencia":2,"unidade_dose":"mL","custo_valor":15000,"custo_conta_id":"@conta"},"animais":[{"animal_id":"@b:4"},{"animal_id":"@b:5"}],"event_id":"@24.e0","justificativa":"Conferido de novo"},"avisos":[],"aceitar":true,"simular":true,"correcaoTardia":true,"tempo":{"D":"2026-06-10","avanco":1},"rotulo":"correção sem mudança, mais tarde, de SANIDADE/VACINACAO"},
];
test('revisão F5 r3: semente 19350166 — a transferência retroativa que deixa a vacinação paga com animais de duas propriedades avisa que o conserto é um registro por propriedade; a correção sem a propriedade é recusada com PROPRIEDADES_DIFERENTES', () => {
  const k = 'correção sem a propriedade recusada: o fato ficou em duas propriedades';
  const a = F.COBERTURA[k] || 0;
  const tudo = {};
  const f = F.reproduzir(OPCOES_19350166, JSON.parse(JSON.stringify(COMANDOS_19350166)), tudo);
  assert.equal(f, null, f ? 'passo ' + f.k + ' [' + f.assinatura + ']: ' + f.mensagem : '');
  assert.deepEqual(tudo.resultados, { 24: 'OK', 85: 'OK', 93: 'VALIDATION:PROPRIEDADES_DIFERENTES' });
  assert.ok((F.COBERTURA[k] || 0) > a, 'o oráculo da correção tardia viu a recusa da regra');
  const S = F.estado(F.tabelas(tudo.sis));
  const transf = S.t.EVENTOS.find((e) => e.event_type === 'TRANSFERENCIA' && S.vig.get(e.event_id));
  assert.ok(JSON.stringify((transf.payload_json || {}).avisos_aceitos || []).indexOf('LUGAR_DO_FATO_MUDOU') >= 0, 'a transferência foi gravada com o aviso aceito');
  const l = S.t.EVENTO_ANIMAIS.find((x) => x.event_id === transf.event_id);
  // A mesma transferência pedida sem o aviso, na base só com a vacinação (os ids da montagem são os mesmos): o texto do aviso.
  const so = {};
  assert.equal(F.reproduzir(OPCOES_19350166, JSON.parse(JSON.stringify(COMANDOS_19350166.slice(0, 1))), so), null);
  const r = so.sis.api('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: transf.event_date, pasto_origem_id: l.pasto_origem_id, pasto_destino_id: l.pasto_destino_id }, animais: [{ animal_id: l.animal_id }] }, { idempotencyKey: 'r3-19350166', avisosAceitos: F.AVISOS });
  assert.equal(r.ok, false);
  assert.equal(r.error.code, 'NEEDS_CONFIRMATION');
  const av = r.error.details.find((d) => d.codigo === 'LUGAR_DO_FATO_MUDOU');
  assert.ok(av, JSON.stringify(r.error.details));
  assert.match(av.mensagem, /estornado e lançado de novo, um para cada propriedade/);
});

// ------------------------------------------------------------------ revisão da Fase 5, rodada 4 (CONTRATOS, seção 86.7) ----
// A semente 19450089 da leva 1 (TITULO_IGUAL:RECUSA no passo 40). O passo 40 nasceu como a correção sem mudança da Fase 4 (a marca
// `tituloIgual`: "aceita, com os mesmos valores"), e o gerador da rodada 3 o trocou pela correção que acrescenta o custo da
// OCORRENCIA com a propriedade da base, com os animais no Pasto R (Fazenda do Retiro). A recusa PROPRIEDADE_DO_PASTO é a regra
// (84.1), não defeito: o defeito era do teste aleatório, que deixava a marca da correção sem mudança no comando trocado. Os geradores
// das rodadas 3 e 4 e da passada 3 tiram a marca. O encolhimento não serve aqui: a marca não é gravada no registro dos comandos, e a
// repetição sem ela não falha; por isso a regressão roda os 40 passos da semente.
test('revisão F5 r4: semente 19450089 — a correção que acrescenta o custo, trocada pelo gerador da rodada 3, não leva a marca da correção sem mudança; a recusa PROPRIEDADE_DO_PASTO é a regra', () => {
  const r = F.rodar(19450089, 41);
  assert.equal(r.falha, null, r.falha ? 'passo ' + r.k + ' [' + r.falha.assinatura + ']: ' + r.falha.mensagem : '');
  const c = r.comandos.find((x) => x.k === 40);
  assert.equal(c.rota, 'evento.corrigir');
  assert.equal(c.rotulo, 'rodada 3 (fase 5): a correção que acrescenta o custo (OCORRENCIA)');
  assert.deepEqual(r.stats.porRotulo[c.rotulo], { ok: 0, recusa: { 'VALIDATION:PROPRIEDADE_DO_PASTO': 1 } });
  // A mesma sequência repetida com a marca de volta no passo 40 cai no oráculo da correção sem mudança: a falha da leva.
  const ate = r.comandos.filter((x) => x.k <= 40 && !x.fim);
  const comMarca = JSON.parse(JSON.stringify(ate)).map((x) => (x.k === 40 ? Object.assign(x, { tituloIgual: true }) : x));
  const f = F.reproduzir(r.opcoes, comMarca);
  assert.ok(f && f.k === 40 && f.assinatura === 'TITULO_IGUAL:RECUSA', JSON.stringify(f));
  assert.equal(F.reproduzir(r.opcoes, JSON.parse(JSON.stringify(ate))), null);
});
