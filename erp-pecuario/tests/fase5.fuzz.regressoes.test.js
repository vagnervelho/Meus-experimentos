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
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('./apoio-fuzz');

// A semente e os passos: a base final tem compras e vendas com rateio, mortes dos dois sexos, carência em curso, categorias que
// mudam com a idade e o marco zero antes do período padrão (escolhida entre as da leva da seção 80 pela cobertura dos quatro).
const SEMENTE = __SEMENTE__;
const PASSOS = __PASSOS__;
// Os sorteios conferidos (o sorteio de datas e filtros de cada oráculo depende da semente e do número do sorteio: `sorteadorF5`).
const SORTEIOS = Array.from({ length: __SORTEIOS__ }, (_, k) => k);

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
