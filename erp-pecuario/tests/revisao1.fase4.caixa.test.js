'use strict';
/**
 * Fase 4, conserto da revisão (rodada 1; CONTRATOS, seção 64): os achados do caixa e dos títulos — a correção sem mudança de um
 * título dividido numa data passada, o encontro de contas com dois recebimentos no mesmo dia, a correção da venda recebida com a
 * dedução retida, os totais do filtro dos títulos, o saldo projetado com os vencidos, as ações de cada parcela no detalhe do
 * lançamento, o vencimento antes da data e o arrendamento sem o arrendador. Cada teste é o caminho do achado, escrito antes do
 * conserto, pela api(), com a integridade, a projeção e a identidade das três visões conferidas depois de cada comando.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const codigos = (e) => (e.details || []).map((d) => d.codigo);
/** O que a consulta de títulos e o fluxo mostram numa data (sem os identificadores, que a correção regrava). */
function retratoDoCaixa(s, D) {
  const t = s.consulta('financeiro.titulos', { data: D, situacao: 'ABERTOS' });
  const f = s.consulta('financeiro.fluxoCaixa', { data: D, de: '2027-01-01', ate: '2027-08-31' });
  return {
    totais: t.totais,
    itens: t.itens.map((x) => [x.lancamento, x.parcela_num, x.data_vencimento, x.valor, x.situacao]).sort(),
    vencidos: f.vencidos, previsto: f.previsto, realizado: f.realizado,
    periodos: f.periodos.map((p) => [p.rotulo, p.previsto, p.liquido]),
  };
}

// ------------------------------------------------------------------ achado 1 ----
test('achado 1: a correção sem mudança da compra depois de dividir a parcela não muda os títulos nem o fluxo numa data de antes da divisão', () => {
  const s = C.montar('2027-03-10');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20 });
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-03-10', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 900000 },
    animais: [g('A1'), g('A2'), g('A3')], parcelas: [{ data_vencimento: '2027-04-01', valor: 900000 }] });
  const principal = (eid) => s.finDo(eid).find((x) => x.valor === 900000);
  s.hoje('2027-04-05');
  s.ok('parcela.desdobrar', { parcela_id: s.parcelasDe(principal(cp.event_id).financial_id)[0].parcela_id, parcelas: [{ data_vencimento: '2027-05-01' }, { data_vencimento: '2027-06-01' }], justificativa: 'O fornecedor dividiu' });
  // Um avulso dividido antes do vencimento: o previsto de março (vence em 31/03), visto em 10/03, vira abril e maio depois da divisão.
  const av = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-03-01', conta_id: s.conta('COMBUSTIVEL'), valor: 90000, descricao: 'Diesel' }, parcelas: [{ data_vencimento: '2027-03-31' }] });
  s.hoje('2027-04-06');
  s.ok('parcela.desdobrar', { parcela_id: s.parcelasDe(s.finDo(av.event_id)[0].financial_id)[0].parcela_id, parcelas: [{ data_vencimento: '2027-04-30' }, { data_vencimento: '2027-05-31' }], justificativa: 'Renegociado' });
  s.hoje('2027-06-10');
  const D = ['2027-04-03', '2027-03-10', '2027-04-05', '2027-04-06', '2027-06-10'];
  const antes = D.map((d) => retratoDoCaixa(s, d));
  assert.equal(antes[0].totais.vencido_pagar, 990000, 'em 03/04 a parcela de R$ 9.000,00 e o diesel de R$ 900,00 estão vencidos (as divisões são de 05/04 e 06/04)');
  assert.equal(antes[0].vencidos.a_pagar, 990000);
  assert.equal(antes[1].periodos.find((p) => p[0] === 'mar/2027')[1].saidas, 90000, 'em 10/03, o diesel vence em março');
  const c1 = s.ok('evento.corrigir', { event_id: cp.event_id, justificativa: 'Só a anotação', mudanca: { campos: { notes: 'conferido' } } });
  const c2 = s.ok('evento.corrigir', { event_id: av.event_id, justificativa: 'Só a anotação', mudanca: { campos: { notes: 'conferido' } } });
  D.forEach((d, i) => assert.deepEqual(retratoDoCaixa(s, d), antes[i], 'a correção sem mudança não muda o caixa de ' + d));
  // A correção do substituto e o estorno da correção também não.
  const c3 = s.ok('evento.corrigir', { event_id: c1.event_id, justificativa: 'De novo', mudanca: { campos: { notes: 'conferido de novo' } } });
  // A cadeia do título refeita no substituto: a de origem CANCELADA, as que nasceram dela com o número dela.
  const cadeia = s.tabela('PARCELAS').filter((p) => p.financial_id === principal(c3.event_id).financial_id).map((p) => [p.parcela_num, p.data_vencimento, p.valor, p.status, !!p.parcela_origem_id]).sort();
  assert.deepEqual(cadeia, [[1, '2027-04-01', 900000, 'CANCELADA', false], [1, '2027-05-01', 450000, 'ABERTA', true], [1, '2027-06-01', 450000, 'ABERTA', true]]);
  D.forEach((d, i) => assert.deepEqual(retratoDoCaixa(s, d), antes[i], 'a correção do substituto não muda o caixa de ' + d));
  s.ok('evento.estornar', { event_id: c2.event_id, justificativa: 'Volta o original' });
  const semAvulso = D.map((d) => retratoDoCaixa(s, d));
  assert.equal(semAvulso[1].previsto.saidas, antes[1].previsto.saidas - 90000, 'sem o avulso, o previsto de 10/03 perde só os R$ 900,00 dele');
  // Mudar o valor do título refaz os títulos (a mudança muda o que depende dela): a divisão de antes não vale para o título novo.
  const ent = s.consulta('evento.obter', { event_id: c3.event_id }).correcao;
  assert.deepEqual(ent.parcelas.map((p) => [p.data_vencimento, p.valor]), [['2027-05-01', 450000], ['2027-06-01', 450000]]);
  const c4 = s.ok('evento.corrigir', Object.assign({}, ent, { event_id: c3.event_id, justificativa: 'O fornecedor juntou as parcelas', parcelas: [{ data_vencimento: '2027-06-01', valor: 900000 }] }));
  assert.deepEqual(s.tabela('PARCELAS').filter((p) => p.financial_id === principal(c4.event_id).financial_id).map((p) => [p.parcela_num, p.data_vencimento, p.status, p.parcela_origem_id || null]), [[1, '2027-06-01', 'ABERTA', null]]);
  assert.equal(retratoDoCaixa(s, '2027-04-03').totais.vencido_pagar, 0, 'o título novo vence em 01/06: em 03/04 nada da compra está vencido');
});

// ------------------------------------------------------------------ achados 4, 9 e 10 ----
function vendaBase(s, pre) {
  const x = pre || 'A';
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador ' + x, tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigorífico ' + x, tipos: 'COMPRADOR' } }).partner_id;
  const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20 });
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-03-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 100000, valor_animais: 200000 },
    animais: [g(x + '1'), g(x + '2')], parcelas: [{ data_vencimento: '2027-03-01' }] });
  return { comp, ids: cp.animais.map((a) => a.animal_id) };
}
const venda = (b, parcelas, deducoes, extra) => ({ tipo: 'VENDA', campos: Object.assign({ event_date: '2027-03-10', partner_id: b.comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 100000, valor_bruto: 200000 }, extra || {}), animais: b.ids.map((id) => ({ animal_id: id })), parcelas, deducoes });

test('achados 4 e 9: dois recebimentos da venda no mesmo dia da dedução retida são recusados no registro e na divisão (o encontro de contas é pelo vencimento, um recebimento só); sem retenção, continuam aceitos', () => {
  const s = C.montar('2027-03-01');
  const b = vendaBase(s);
  s.hoje('2027-03-10');
  // (1) Duas parcelas de R$ 1.000,00 em 15/03 com o FUNRURAL retido em 15/03: recusada, com o caminho.
  const e1 = s.falha('evento.registrar', venda(b, [{ data_vencimento: '2027-03-15', valor: 100000 }, { data_vencimento: '2027-03-15', valor: 100000 }], [{ tipo: 'FUNRURAL', valor: 3000, retida_pelo_comprador: true, data_vencimento: '2027-03-15' }]));
  assert.deepEqual(codigos(e1), ['RETENCAO_EM_DOIS_RECEBIMENTOS']);
  assert.match(e1.details[0].mensagem, /um recebimento só/);
  // A taxa de R$ 3.000,00 com R$ 1.000,00 e R$ 7.000,00 no mesmo dia: a mesma recusa.
  const e2 = s.falha('evento.registrar', venda(b, [{ data_vencimento: '2027-12-20', valor: 100000 }, { data_vencimento: '2027-12-20', valor: 100000 }], [{ tipo: 'TAXA_FRIGORIFICO', valor: 3000, retida_pelo_comprador: true }]));
  assert.deepEqual(codigos(e2), ['RETENCAO_EM_DOIS_RECEBIMENTOS']);
  // Sem retenção, os dois recebimentos no mesmo dia continuam aceitos.
  const ok = s.ok('evento.registrar', venda(b, [{ data_vencimento: '2027-03-15', valor: 100000 }, { data_vencimento: '2027-03-15', valor: 100000 }], []));
  s.ok('evento.estornar', { event_id: ok.event_id, justificativa: 'Teste' });
  // (2) Recebimentos em 15/03 (com a retenção) e 15/04 (sem): remarcar o de 15/04 para 15/03 é recusado.
  const v = s.ok('evento.registrar', venda(b, [{ data_vencimento: '2027-03-15', valor: 100000 }, { data_vencimento: '2027-04-15', valor: 100000 }], [{ tipo: 'FUNRURAL', valor: 3000, retida_pelo_comprador: true, data_vencimento: '2027-03-15' }]));
  const rec = s.finDo(v.event_id).find((f) => f.natureza === 'RECEITA_VENDA_ANIMAIS');
  const [p1, p2] = s.parcelasDe(rec.financial_id);
  const e3 = s.falha('parcela.desdobrar', { parcela_id: p2.parcela_id, parcelas: [{ data_vencimento: '2027-03-15' }], justificativa: 'O comprador antecipou' });
  assert.deepEqual(codigos(e3), ['RETENCAO_EM_DOIS_RECEBIMENTOS']);
  // Para outro dia, a divisão continua aceita; a baixa do recebimento da retenção quita a dedução e o caixa do dia é o depósito.
  s.ok('parcela.desdobrar', { parcela_id: p2.parcela_id, parcelas: [{ data_vencimento: '2027-03-14' }], justificativa: 'O comprador antecipou' });
  s.hoje('2027-03-15');
  const sim = s.consulta('parcela.simular', { acao: 'baixar', dados: { data_pagamento: '2027-03-15', itens: [{ parcela_id: p1.parcela_id }] } });
  assert.deepEqual([sim.impactos.entradas, sim.impactos.saidas, sim.impactos.liquido], [100000, 3000, 97000]);
  s.ok('parcela.baixar', { parcela_id: p1.parcela_id, data_pagamento: '2027-03-15' });
  const f = s.consulta('financeiro.fluxoCaixa', { data: '2027-03-15', agrupar: 'DIA', de: '2027-03-15', ate: '2027-03-15' });
  assert.equal(f.realizado.liquido, 97000, 'o caixa do dia é o depósito');
  // A integridade acusa os dois recebimentos no dia da retenção feitos à mão na planilha (invariante 24).
  s.editar('PARCELAS', s.parcelasDe(rec.financial_id).find((p) => p.data_vencimento === '2027-03-14').parcela_id, 'data_vencimento', '2027-03-15');
  const rel = s.integridade();
  assert.ok(rel.achados.some((a) => a.checagem === 'FINANCEIRO' && /vence num dia com 2 recebimentos da venda/.test(a.mensagem)), JSON.stringify(rel.achados.map((a) => a.mensagem)).slice(0, 600));
});

test('achado 10: a correção da venda já recebida pelo encontro de contas que acrescenta, tira ou desmarca a dedução retida é recusada no tratador, com o caminho (desfazer a baixa do recebimento antes)', () => {
  const s = C.montar('2027-03-01');
  const b = vendaBase(s);
  const b2 = vendaBase(s, 'B');
  s.hoje('2027-03-20');
  const v = s.ok('evento.registrar', venda(b, [{ data_vencimento: '2027-03-20' }], [{ tipo: 'TAXA_FRIGORIFICO', valor: 10000, retida_pelo_comprador: true }]));
  const rec = s.finDo(v.event_id).find((f) => f.natureza === 'RECEITA_VENDA_ANIMAIS');
  const p = s.parcelasDe(rec.financial_id)[0];
  s.ok('parcela.baixar', { parcela_id: p.parcela_id, data_pagamento: '2027-03-20' });
  const ent = s.consulta('evento.obter', { event_id: v.event_id }).correcao;
  const corr = (deducoes) => Object.assign({}, ent, { event_id: v.event_id, justificativa: 'Conferido', deducoes });
  // (a) mais um Funrural retido de R$ 120,00.
  const a = s.falha('evento.corrigir', corr(ent.deducoes.concat([{ tipo: 'FUNRURAL', valor: 12000, retida_pelo_comprador: true }])));
  assert.deepEqual([a.code, codigos(a)], ['CONFLICT', ['ENCONTRO_DE_CONTAS']]);
  assert.match(a.message, /Desfaça antes a baixa do recebimento de 20\/03\/2027/);
  // (c) só desmarcar "retida pelo comprador": a mesma recusa, que diz que ela foi quitada no encontro de contas.
  const c = s.falha('evento.corrigir', corr(ent.deducoes.map((d) => Object.assign({}, d, { retida_pelo_comprador: false }))));
  assert.deepEqual([c.code, codigos(c)], ['CONFLICT', ['ENCONTRO_DE_CONTAS']]);
  assert.match(c.message, /quitou junto "Taxa/);
  // A correção sem mudança continua aceita (as baixas vão juntas).
  s.ok('evento.corrigir', corr(ent.deducoes));
  // (b) a venda recebida sem dedução, corrigida para incluir a taxa retida.
  const w = s.ok('evento.registrar', venda(b2, [{ data_vencimento: '2027-03-20' }], []));
  const rw = s.finDo(w.event_id).find((f) => f.natureza === 'RECEITA_VENDA_ANIMAIS');
  s.ok('parcela.baixar', { parcela_id: s.parcelasDe(rw.financial_id)[0].parcela_id, data_pagamento: '2027-03-20' });
  const ew = s.consulta('evento.obter', { event_id: w.event_id }).correcao;
  const bb = s.falha('evento.corrigir', Object.assign({}, ew, { event_id: w.event_id, justificativa: 'Faltou a taxa', deducoes: [{ tipo: 'TAXA_FRIGORIFICO', valor: 10000, retida_pelo_comprador: true }] }));
  assert.deepEqual([bb.code, codigos(bb)], ['CONFLICT', ['ENCONTRO_DE_CONTAS']]);
  // O caminho dito na recusa: desfeita a baixa, a correção passa e a baixa de novo faz o encontro de contas com a taxa.
  s.ok('parcela.desfazerBaixa', { parcela_id: s.parcelasDe(rw.financial_id)[0].parcela_id, justificativa: 'Corrigir a taxa' });
  const cw = s.ok('evento.corrigir', Object.assign({}, ew, { event_id: w.event_id, justificativa: 'Faltou a taxa', deducoes: [{ tipo: 'TAXA_FRIGORIFICO', valor: 10000, retida_pelo_comprador: true }] }));
  const rw2 = s.finDo(cw.event_id).find((f) => f.natureza === 'RECEITA_VENDA_ANIMAIS');
  const baixa = s.ok('parcela.baixar', { parcela_id: s.parcelasDe(rw2.financial_id)[0].parcela_id, data_pagamento: '2027-03-20' });
  assert.ok(baixa.parcelas.length === 2, 'o recebimento e a taxa, juntos');
});
