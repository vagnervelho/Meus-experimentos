'use strict';
/**
 * Fuzz das Fases 1 a 5, passada 2 (CONTRATOS, seção 81.5, achado 2): o caixa numa data passada com o título dividido duas vezes.
 *
 * A parcela dividida vale até o dia da divisão — o primeiro pagamento entre as que nasceram dela ou, sem pagamento antes, o dia em
 * que elas foram registradas (Caixa.parcelasEm; CONTRATOS, 56.4). Quando uma das que nasceram dela é dividida de novo pela baixa em
 * parte com a data do pagamento no passado, o pagamento é da neta: a divisão da avó só olhava as filhas (nenhuma paga, registradas
 * hoje) e ficava para hoje. Numa data entre o pagamento e o registro, o fluxo de caixa (financeiro.fluxoCaixa, o relatório 16, a tela
 * do Financeiro) tirava o pagamento do realizado e dava a parcela inteira como vencida, enquanto o painel (item 14) e o resultado o
 * contavam no dia dele. A neta paga em 10/03 diz que a avó já estava dividida em 10/03.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');

const TODOS = ['POSSIVEL_DUPLICIDADE', 'LOTACAO_ACIMA_DA_CAPACIDADE', 'VALOR_DIVERGENTE', 'RATEIO_SEM_PESO', 'CARENCIA_ATIVA'];

function montar() {
  const s = S.sistema();
  s.gas.clock.now = Date.parse('2026-03-20T15:00:00.000Z');
  s.api = (rota, dados, av) => S.js(s.gas.exec(() => s.G.api({ rota, dados: dados || {}, idempotencyKey: 'k-' + Math.random(), avisosAceitos: av || TODOS })));
  s.ok = (rota, dados, av) => { const r = s.api(rota, dados, av); assert.equal(r.ok, true, rota + ': ' + String(JSON.stringify(r.error)).slice(0, 1200)); return r.data; };
  s.conta = (cod) => s.tabela('PLANO_CONTAS').find((x) => x.codigo === cod).conta_id;
  s.parcelas = (fid) => s.tabela('PARCELAS').filter((p) => p.financial_id === fid);
  return s;
}
/** O título de R$ 900,00 dividido hoje (20/03) em dois, e a primeira metade paga em parte (R$ 100,00) com a data de 10/03. */
function tituloDivididoDuasVezes() {
  const s = montar();
  const r = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-03-01', conta_id: s.conta('COMBUSTIVEL'), valor: 90000, descricao: 'Diesel' }, parcelas: [{ data_vencimento: '2026-03-15' }] });
  const fid = s.tabela('FINANCEIRO').find((f) => f.event_id === r.event_id).financial_id;
  const [avo] = s.parcelas(fid);
  s.ok('parcela.desdobrar', { parcela_id: avo.parcela_id, parcelas: [{ data_vencimento: '2026-04-15' }, { data_vencimento: '2026-05-15' }], justificativa: 'Renegociado com o posto' });
  const mae = s.parcelas(fid).find((p) => p.parcela_origem_id === avo.parcela_id && p.data_vencimento === '2026-04-15');
  s.ok('parcela.baixar', { parcela_id: mae.parcela_id, data_pagamento: '2026-03-10', valor: 10000, forma_pagamento: 'PIX' });
  const netas = s.parcelas(fid).filter((p) => p.parcela_origem_id === mae.parcela_id);
  assert.deepEqual(netas.map((p) => [p.valor, p.status, p.data_pagamento || null]).sort(), [[10000, 'LIQUIDADA', '2026-03-10'], [35000, 'ABERTA', null]]);
  return s;
}
const fluxo = (s, D, ate) => s.ok('financeiro.fluxoCaixa', { data: D, de: '2026-03-01', ate: ate || D, agrupar: 'MES' });

test('o pagamento da neta (a baixa em parte com data passada de uma parcela que nasceu de outra dividida depois) entra no caixa realizado da data dele, e a avó não fica vencida', () => {
  const s = tituloDivididoDuasVezes();
  // Em 16/03 (entre o pagamento de 10/03 e o registro das divisões em 20/03): o realizado tem os R$ 100,00 de 10/03; a avó (vencimento
  // em 15/03) já estava dividida — a mãe foi paga em parte em 10/03 —, e o que fica em aberto vence em abril e maio: nada vencido.
  const f16 = fluxo(s, '2026-03-16');
  assert.deepEqual([f16.realizado.entradas, f16.realizado.saidas], [0, 10000], 'o realizado em 16/03');
  assert.equal(f16.vencidos.a_pagar, 0, 'nada vencido em 16/03');
  // O painel conta o mesmo caixa (item 14), pela mesma regra do pagamento na data dele.
  const d = s.ok('dashboard.obter', { data_inicio: '2026-03-01', data_fim: '2026-03-16' });
  assert.deepEqual([d.itens.resultado.caixa_liquido.entradas, d.itens.resultado.caixa_liquido.saidas], [f16.realizado.entradas, f16.realizado.saidas], 'o caixa do painel = o realizado do fluxo');
  // O previsto de 16/03 até maio: o que ficou em aberto da mãe (R$ 350,00, abril) e a irmã (R$ 450,00, maio).
  assert.equal(fluxo(s, '2026-03-16', '2026-05-31').previsto.saidas, 80000, 'o previsto em 16/03 até maio');
  // Antes do pagamento (09/03), a avó vale inteira e ainda não venceu (o previsto de março tem os R$ 900,00 de 15/03); hoje, o
  // mesmo realizado de 16/03.
  const f09 = fluxo(s, '2026-03-09', '2026-03-31');
  assert.deepEqual([f09.realizado.saidas, f09.vencidos.a_pagar, f09.previsto.saidas], [0, 0, 90000], 'em 09/03, a parcela inteira em aberto');
  assert.equal(fluxo(s, '2026-03-20').realizado.saidas, 10000, 'hoje');
});
