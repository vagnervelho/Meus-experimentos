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
  assert.match(f.assinatura, /^RELATORIO5:(MORTALIDADE_MODELO|UMA_FONTE_MORTALIDADE|TOTAIS)$/);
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
