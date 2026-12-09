'use strict';
/**
 * Fuzz das Fases 1 a 5, passada 2 (CONTRATOS, seção 81.5, achado 1): o lugar da pesagem no dia em que o animal sai do rebanho.
 *
 * O G5 do painel e a evolução do peso da tela de pesagens (`peso.desempenho`), pela mesma regra (`WeightService.evolucao`), punham a
 * pesagem no pasto e na propriedade do animal no FIM do dia: a pesagem feita no pasto A no dia da venda (o lote pesado e vendido no
 * mesmo dia) ficava fora do pasto A, porque no fim do dia o animal já não estava no rebanho. O relatório 8 (Pesagens) e o modelo do
 * teste aleatório a punham no pasto A — 07, seção 9: no fluxo, o lugar é o da data do evento, o de origem na saída —, e os dois
 * números da mesma pesagem divergiam (a semente 14830003, 70 passos, sorteio 1022 do oráculo do painel: n = 2 no G5 e 3 no modelo).
 * A lista das pesagens da tela (o lote da balança com o filtro de pasto) tinha a mesma regra do fim do dia e o mesmo desvio.
 *
 * A base (marco zero 01/01/2026, hoje 10/07/2026): M1 e M2 (machos) e F1 (fêmea) no Pasto A, R1 no Pasto R do Retiro, com o peso de
 * balança da entrada. Em 10/03, M1, M2, F1 e R1 são pesados na balança; no mesmo dia, M2 é vendido do Pasto A. Em 20/03, F1 vai do A
 * para o B e é pesada lá no mesmo dia, depois da transferência. O mínimo do indicador é 1.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');

const TODOS = ['POSSIVEL_DUPLICIDADE', 'LOTACAO_ACIMA_DA_CAPACIDADE', 'VALOR_DIVERGENTE', 'RATEIO_SEM_PESO', 'CARENCIA_ATIVA', 'RATEIO_BASE_ZERO'];
const HOJE = '2026-07-10';

function base() {
  const s = S.sistema();
  s.gas.clock.now = Date.parse(HOJE + 'T15:00:00.000Z');
  s.api = (rota, dados) => S.js(s.gas.exec(() => s.G.api({ rota, dados: dados || {}, idempotencyKey: 'k-' + Math.random(), avisosAceitos: TODOS })));
  s.ok = (rota, dados) => { const r = s.api(rota, dados); assert.equal(r.ok, true, rota + ': ' + String(JSON.stringify(r.error)).slice(0, 1200)); return r.data; };
  s.ok('config.salvar', { valores: { indicador_n_minimo: 1 } });
  const p2 = s.ok('propriedade.salvar', { campos: { nome: 'Retiro', area_total_ha: 50 } }).property_id;
  const pr = s.ok('pasto.salvar', { campos: { property_id: p2, nome: 'Pasto R', area_hectares: 10, posse: 'PROPRIO' } }).pasture_id;
  const b = (brinco, sexo, pasto, peso) => S.bicho({ brinco, sexo, pasto_destino_id: pasto, data_nascimento: '2024-06-01', data_nascimento_confianca: 'CONFIRMADA', peso, metodo_pesagem: 'BALANCA' });
  const id = {};
  s.ok('evento.registrar', S.entradaInicial([b('M1', 'M', S.PASTOS.A, 300), b('M2', 'M', S.PASTOS.A, 320), b('F1', 'F', S.PASTOS.A, 280), b('R1', 'F', pr, 380)], { event_date: S.D0 })).animais.forEach((a) => { id[a.brinco] = a.animal_id; });
  s.ok('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-03-10', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: id.M1, peso: 310 }, { animal_id: id.M2, peso: 340 }, { animal_id: id.F1, peso: 290 }, { animal_id: id.R1, peso: 390 }] });
  const compr = s.ok('parceiro.salvar', { campos: { nome: 'Frigorífico', tipos: ['COMPRADOR'] } }).partner_id;
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2026-03-10', partner_id: compr, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: id.M2 }], parcelas: [{ data_vencimento: '2026-04-10' }] });
  s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-03-20', pasto_origem_id: S.PASTOS.A, pasto_destino_id: S.PASTOS.B }, animais: [{ animal_id: id.F1 }] });
  s.ok('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-03-20', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: id.F1, peso: 295 }] });
  return { s, id, p2 };
}
const marco = (pontos) => pontos.find((x) => x.mes === '2026-03');

test('a pesagem do dia da venda fica no pasto de onde o animal saiu: o G5, a evolução de peso.desempenho e o relatório 8 contam as mesmas pesagens', () => {
  const { s } = base();
  const per = { data_inicio: '2026-03-01', data_fim: '2026-03-31' };
  // No Pasto A, em março: M1 (310) e M2 (340, pesado no A e vendido do A no mesmo dia). A pesagem de F1 em 20/03 é no B.
  const rel = s.ok('relatorio.obter', { id: 'pesagens', filtros: Object.assign({ pasture_id: S.PASTOS.A }, per) });
  assert.deepEqual(rel.linhas.map((l) => [l.valores.data, l.valores.peso_kg]), [['2026-03-10', 310], ['2026-03-10', 340], ['2026-03-10', 290]], 'o relatório 8: as três pesagens do Pasto A em março');
  const g5 = marco(s.ok('dashboard.obter', Object.assign({ pasture_id: S.PASTOS.A }, per)).series.peso.pontos);
  assert.deepEqual([g5.valor, g5.n], [313.3, 3], 'o G5 do Pasto A: (310 + 340 + 290) ÷ 3, com a pesagem do dia da venda');
  const evo = marco(s.ok('peso.desempenho', { de: '2026-03-01', ate: '2026-03-31', pasture_id: S.PASTOS.A }).evolucao);
  assert.deepEqual([evo.valor, evo.n], [313.3, 3], 'a evolução da tela de pesagens, pela mesma regra');
  // A lista das pesagens da tela (o lote da balança de 10/03 no Pasto A): os três pesados no A, M2 inclusive.
  const lote = s.ok('peso.desempenho', { de: '2026-03-01', ate: '2026-03-31', pasture_id: S.PASTOS.A }).pesagens.filter((x) => x.data === '2026-03-10');
  assert.deepEqual(lote.map((x) => [x.n, x.media_kg]), [[3, 313.3]], 'o lote de 10/03 no Pasto A: M1, M2 e F1');
  // O Pasto B em março: só F1 em 20/03 (pesada depois de chegar no mesmo dia: o pasto do dia é o de destino da transferência).
  const b = marco(s.ok('dashboard.obter', Object.assign({ pasture_id: S.PASTOS.B }, per)).series.peso.pontos);
  assert.deepEqual([b.valor, b.n], [295, 1], 'o G5 do Pasto B');
});

test('a pesagem do dia da venda fica na propriedade de onde o animal saiu (o G5 com a propriedade no filtro)', () => {
  const { s, p2 } = base();
  const per = { data_inicio: '2026-03-01', data_fim: '2026-03-31' };
  const pontos = (f) => marco(s.ok('dashboard.obter', Object.assign({}, f, per)).series.peso.pontos);
  // A fazenda inteira: as quatro de 10/03 e a de F1 em 20/03; a propriedade do Pasto A (a do cadastro de exemplo): as três do A e a de
  // F1 no B; o Retiro: só R1.
  const todos = pontos({});
  assert.deepEqual([todos.valor, todos.n], [325, 5], 'a fazenda inteira: (310 + 340 + 290 + 390 + 295) ÷ 5');
  const prA = s.tabela('PASTOS').find((p) => p.pasture_id === S.PASTOS.A).property_id;
  const a = pontos({ property_id: prA });
  assert.deepEqual([a.valor, a.n], [308.8, 4], 'a propriedade do Pasto A, com a pesagem do dia da venda: (310 + 340 + 290 + 295) ÷ 4');
  const r = pontos({ property_id: p2 });
  assert.deepEqual([r.valor, r.n], [390, 1], 'o Retiro');
});
