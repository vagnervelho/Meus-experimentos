'use strict';
/**
 * Fase 4, conserto da revisão (rodada 2; CONTRATOS, seção 65): os achados do caixa e da integridade do título — o dia da divisão
 * congelado na correção sem mudança, que levava junto o dia de um pagamento (desfeita a baixa, a correção sem mudança mudava os
 * títulos e o fluxo numa data passada), e o mesmo dia mexido à mão na planilha sem achado na integridade. Cada teste é o caminho do
 * achado, escrito antes do conserto, pela api(), com a integridade, a projeção e a identidade das três visões conferidas depois de
 * cada comando.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./apoio-ct19');

/** Os títulos em aberto e o previsto de março a maio pedidos em D. */
function numeros(s, D) {
  const t = s.consulta('financeiro.titulos', { data: D, situacao: 'ABERTOS' });
  const f = s.consulta('financeiro.fluxoCaixa', { data: D, de: '2027-03-01', ate: '2027-06-30' });
  const mes = (r) => f.periodos.find((p) => p.rotulo === r);
  return {
    titulos: t.itens.map((x) => [x.data_vencimento, x.valor, x.situacao]).sort(),
    previsto: ['mar/2027', 'abr/2027', 'mai/2027'].map((r) => mes(r).previsto.saidas),
    vencidos: f.vencidos.a_pagar,
  };
}
const DATAS = ['2027-03-05', '2027-03-15', '2027-03-17', '2027-03-21', '2027-04-01', '2027-04-05', '2027-04-11', '2027-04-13', '2027-04-16', '2027-04-21'];

/**
 * O Diesel de R$ 1.000,00 de 01/03/2027 (vence em 31/03), dividido em 20/03 em 30/04 e 31/05 (R$ 500,00 cada); em 10/04 a de 30/04
 * recebe a baixa com pagamento em 15/03; com `corrigir`, em 12/04 o avulso é corrigido sem mudança (só a anotação); em 15/04 a baixa
 * é desfeita; em 20/04 a mesma parcela recebe a baixa de novo, com pagamento em 18/04.
 */
function divididoEPago(corrigir, baixaEmParte) {
  const s = C.montar('2027-03-01');
  const av = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-03-01', conta_id: s.conta('COMBUSTIVEL'), valor: 100000, descricao: 'Diesel' }, parcelas: [{ data_vencimento: '2027-03-31' }] });
  let fid = s.finDo(av.event_id)[0].financial_id;
  if (baixaEmParte) {
    // A baixa em parte (R$ 400,00) lançada em 10/04 com pagamento em 02/04: a parcela se divide no dia do pagamento.
    s.hoje('2027-04-10');
    s.ok('parcela.baixar', { data_pagamento: '2027-04-02', itens: [{ parcela_id: s.parcelasDe(fid)[0].parcela_id, valor: 40000 }], justificativa: 'Paguei uma parte' });
  } else {
    s.hoje('2027-03-20');
    s.ok('parcela.desdobrar', { parcela_id: s.parcelasDe(fid)[0].parcela_id, parcelas: [{ data_vencimento: '2027-04-30' }, { data_vencimento: '2027-05-31' }], justificativa: 'Renegociado' });
    s.hoje('2027-04-10');
    const filha = s.parcelasDe(fid).find((p) => p.data_vencimento === '2027-04-30');
    s.ok('parcela.baixar', { data_pagamento: '2027-03-15', itens: [{ parcela_id: filha.parcela_id }], justificativa: 'Paguei adiantado' });
  }
  let evId = av.event_id;
  if (corrigir) {
    s.hoje('2027-04-12');
    evId = s.ok('evento.corrigir', { event_id: av.event_id, justificativa: 'Só a anotação', mudanca: { campos: { notes: 'conferido' } } }).event_id;
  }
  fid = s.finDo(evId)[0].financial_id;
  s.hoje('2027-04-15');
  const paga = () => s.tabela('PARCELAS').find((q) => q.financial_id === fid && q.status === 'LIQUIDADA');
  s.ok('parcela.desfazerBaixa', { parcela_id: paga().parcela_id, justificativa: 'O pagamento era de outro título' });
  s.hoje('2027-04-20');
  const aberta = s.parcelasDe(fid).filter((p) => p.status === 'ABERTA').sort((a, b) => a.valor - b.valor || (a.data_vencimento < b.data_vencimento ? -1 : 1))[0];
  s.ok('parcela.baixar', { data_pagamento: '2027-04-18', itens: [{ parcela_id: aberta.parcela_id }], justificativa: 'Pago de verdade' });
  s.hoje('2027-04-22');
  return { s, evId, fid };
}

test('achado 4: a correção sem mudança de um título dividido congela só o dia do registro da divisão, sem o pagamento de uma das parcelas: desfeita a baixa e dada outra, os títulos e o fluxo de toda data são os do caminho sem a correção', () => {
  [false, true].forEach((emParte) => {
    const a = divididoEPago(false, emParte);
    const b = divididoEPago(true, emParte);
    DATAS.forEach((D) => {
      assert.deepEqual(numeros(b.s, D), numeros(a.s, D), (emParte ? 'baixa em parte' : 'divisão') + ': em ' + D + ' a correção sem mudança mudou os títulos ou o fluxo');
    });
    // O dia congelado no substituto é o do registro da divisão.
    const ev = b.s.tabela('EVENTOS').find((e) => e.event_id === b.evId);
    const dias = Object.values((ev.payload_json || {}).desdobramentos || {});
    assert.deepEqual(dias, [emParte ? '2027-04-10' : '2027-03-20'], 'o dia congelado é o do registro, não o do pagamento');
  });
  // Pedido em 17/03, antes do registro da divisão e sem o pagamento de 15/03 (desfeito): um título de R$ 1.000,00 para 31/03.
  const b = divididoEPago(true, false);
  const n = numeros(b.s, '2027-03-17');
  assert.deepEqual(n.titulos, [['2027-03-31', 100000, 'A_VENCER']]);
  assert.deepEqual(n.previsto, [100000, 0, 0]);
});

test('achado 4: a correção sem mudança feita depois de desfeita a baixa, e outra correção sem mudança do substituto, mantêm os números de toda data', () => {
  const a = divididoEPago(false, false);
  const b = divididoEPago(true, false);
  b.s.hoje('2027-04-23');
  const c = b.s.ok('evento.corrigir', { event_id: b.evId, justificativa: 'De novo, sem mudança', mudanca: { campos: { notes: 'conferido de novo' } } });
  DATAS.forEach((D) => assert.deepEqual(numeros(b.s, D), numeros(a.s, D), 'em ' + D + ', depois da correção do substituto'));
  const ev = b.s.tabela('EVENTOS').find((e) => e.event_id === c.event_id);
  assert.deepEqual(Object.values(ev.payload_json.desdobramentos), ['2027-03-20']);
});

// ------------------------------------------------------------------ achado 5 ----
/** O avulso dividido em 20/03 e corrigido sem mudança em 10/04 (o substituto com o dia 20/03 congelado). */
function divididoECorrigido() {
  const s = C.montar('2027-03-01');
  const av = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-03-01', conta_id: s.conta('COMBUSTIVEL'), valor: 100000, descricao: 'Diesel' }, parcelas: [{ data_vencimento: '2027-03-31' }] });
  const fid0 = s.finDo(av.event_id)[0].financial_id;
  s.hoje('2027-03-20');
  s.ok('parcela.desdobrar', { parcela_id: s.parcelasDe(fid0)[0].parcela_id, parcelas: [{ data_vencimento: '2027-04-30' }, { data_vencimento: '2027-05-31' }], justificativa: 'Renegociado' });
  s.hoje('2027-04-10');
  const c = s.ok('evento.corrigir', { event_id: av.event_id, justificativa: 'Só a anotação', mudanca: { campos: { notes: 'conferido' } } });
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === c.event_id);
  return { s, ev, chave: Object.keys(ev.payload_json.desdobramentos)[0] };
}
const achadosCopias = (s) => s.integridade().achados.filter((a) => a.checagem === 'COPIAS' && a.severidade === 'ERRO');

test('achado 5: o dia da divisão congelado no substituto, mexido à mão na planilha, é acusado pela integridade (cópias × fonte, reparo impedido): o dia depois do registro do substituto, outro dia possível e a chave que não é parcela dividida do lançamento', () => {
  const casos = [
    ['o dia depois do registro do substituto', (k) => ({ [k.chave]: '2027-09-30' })],
    ['outro dia, antes do registro', (k) => ({ [k.chave]: '2027-03-25' })],
    ['um dia que não é data', (k) => ({ [k.chave]: 'ontem' })],
    ['a chave de outra parcela', (k) => ({ [k.s.tabela('PARCELAS').find((p) => p.status !== 'CANCELADA' && p.financial_id === k.s.finDo(k.ev.event_id)[0].financial_id).parcela_id]: '2027-03-20' })],
  ];
  casos.forEach(([nome, mapa]) => {
    const k = divididoECorrigido();
    assert.deepEqual(achadosCopias(k.s), [], 'antes da edição, nada a acusar');
    const antes = numeros(k.s, '2027-04-05');
    k.s.editar('EVENTOS', k.ev.event_id, 'payload_json', JSON.stringify(Object.assign({}, k.ev.payload_json, { desdobramentos: mapa(k) })));
    const ach = achadosCopias(k.s);
    assert.ok(ach.length >= 1, nome + ': a edição à mão do dia da divisão não foi acusada');
    assert.ok(ach.some((a) => /divis/.test(a.mensagem)), nome + ': ' + JSON.stringify(ach.map((a) => a.mensagem)));
    const rel = k.s.integridade();
    assert.equal(rel.reparavel, false, nome + ': o reparo não refaz a partir da fonte mexida');
    if (nome === 'o dia depois do registro do substituto') {
      // O número mudado à mão: o vencido e o previsto de 05/04 (o que a integridade agora acusa).
      assert.notDeepEqual(numeros(k.s, '2027-04-05'), antes);
    }
  });
});

// ------------------------------------------------------------------ achado 7 ----
test('achado 7: o vencimento das 7 doses que sobraram no caso do 07, seção 2.2, vira custeio de dezembro (R$ 21,00, sem rateio): o estoque contábil de insumos vai a zero com o físico e a identidade fecha; a correção sem mudança mantém o custo de antes, mesmo com o cadastro mudado, e o estorno devolve', () => {
  const o = C.caso22();
  const s = o.s;
  s.hoje('2027-12-31');
  const termos = () => s.consulta('financeiro.conciliacao', { ate: '2027-12-31' }).periodo.termos;
  const dez = () => s.consulta('financeiro.resultado', { de: '2027-12-01', ate: '2027-12-31' }).resultado.total;
  const antes = termos();
  const dezAntes = dez();
  assert.equal(antes.insumos_estoque, 2100, 'antes do vencimento, R$ 21,00 de insumos em estoque (07, 2.2)');
  const r = s.ok('evento.registrar', { tipo: 'ESTOQUE', subtipo: 'AJUSTE', campos: { event_date: '2027-12-31', product_id: o.produto, motivo_ajuste: 'VENCIMENTO', quantidade: 7 } }, C.TODOS);
  const fins = s.finDo(r.event_id);
  assert.equal(fins.length, 1, 'o acerto que tira do estoque grava a perda');
  assert.deepEqual([fins[0].natureza, fins[0].valor, fins[0].quantidade, fins[0].product_id], ['CUSTEIO', 2100, 7, o.produto]);
  assert.match(fins[0].descricao, /^Perda de Vacina Aftosa: 7 doses? \(vencimento\)$/);
  assert.equal(s.tabela('PARCELAS').filter((p) => p.financial_id === fins[0].financial_id).length, 0, 'sem parcela: não é caixa');
  assert.equal(s.tabela('RATEIOS').filter((x) => x.financial_id === fins[0].financial_id).length, 0, 'sem rateio: custeio não alocado');
  const mov = s.tabela('MOVIMENTOS_ESTOQUE').find((x) => x.event_id === r.event_id);
  assert.equal(mov.custo_unitario, 3, 'o custo da dose congelado no movimento');
  const depois = termos();
  assert.equal(depois.insumos_estoque, 0, 'o estoque contábil acompanha o físico');
  assert.equal(depois.fecha, true);
  assert.equal(dez(), dezAntes - 2100, 'os R$ 21,00 entram no resultado de dezembro');
  assert.equal(depois.caixa_acumulado, antes.caixa_acumulado, 'nada no caixa');
  // O cadastro muda o custo da dose; a correção sem mudança mantém o da perda (o custo congelado no movimento).
  s.ok('produto.salvar', { product_id: o.produto, campos: { custo_unitario: 5 }, justificativa: 'Preço novo' });
  const c = s.ok('evento.corrigir', { event_id: r.event_id, justificativa: 'Conferido', mudanca: { campos: { notes: 'frascos vencidos' } } });
  const f2 = s.finDo(c.event_id);
  assert.deepEqual(f2.map((f) => [f.natureza, f.valor, f.quantidade, f.descricao]), [['CUSTEIO', 2100, 7, fins[0].descricao]]);
  assert.equal(termos().insumos_estoque, 0);
  s.ok('evento.estornar', { event_id: c.event_id, justificativa: 'Não venceu' });
  assert.equal(termos().insumos_estoque, 2100, 'o estorno devolve o estoque contábil');
  assert.equal(dez(), dezAntes);
});

test('achado 7: a contagem a menor também vira perda pelo custo da dose; a sobra na contagem fica só no movimento; a integridade acusa a perda mexida à mão (o valor e a quantidade contra o movimento)', () => {
  const o = C.caso22();
  const s = o.s;
  s.hoje('2027-12-31');
  const r = s.ok('evento.registrar', { tipo: 'ESTOQUE', subtipo: 'AJUSTE', campos: { event_date: '2027-12-20', product_id: o.produto, motivo_ajuste: 'CONTAGEM', saldo_contado: 5 } }, C.TODOS);
  const f = s.finDo(r.event_id);
  assert.deepEqual(f.map((x) => [x.valor, x.quantidade]), [[600, 2]], 'contados 5 de 7: 2 doses perdidas, R$ 6,00');
  assert.match(f[0].descricao, /\(contagem a menor\)$/);
  const sobra = s.ok('evento.registrar', { tipo: 'ESTOQUE', subtipo: 'AJUSTE', campos: { event_date: '2027-12-30', product_id: o.produto, motivo_ajuste: 'CONTAGEM', saldo_contado: 6 } }, C.TODOS);
  assert.equal(s.finDo(sobra.event_id).length, 0, 'a sobra não vira receita');
  s.editar('FINANCEIRO', f[0].financial_id, 'valor', 9);
  const ach = s.integridade().achados.filter((a) => a.severidade === 'ERRO' && a.tabela === 'FINANCEIRO' && a.id === f[0].financial_id);
  assert.ok(ach.length >= 1, 'a perda mexida à mão é acusada: ' + JSON.stringify(s.integridade().achados.map((a) => a.mensagem)).slice(0, 500));
});
