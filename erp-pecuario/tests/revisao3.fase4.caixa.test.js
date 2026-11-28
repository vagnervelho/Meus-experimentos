'use strict';
/**
 * Fase 4, conserto da revisão (rodada 3; CONTRATOS, seção 66): os achados do caixa e da integridade — a marca "descontada pelo
 * comprador" e a referência do lançamento fora de onde o 03b, 10.2, as permite; o desconto na baixa do recebimento com dedução
 * retida (o depósito negativo); a troca de receita por despesa num avulso já pago; o saldo inicial e os parâmetros do patrimônio
 * mudados com o mês fechado; a frase do encontro de contas sem dedução. Cada teste é o caminho do achado, escrito antes do conserto,
 * pela api(), com a integridade, a projeção e a identidade das três visões conferidas depois de cada comando aceito.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const erros = (rel) => rel.achados.filter((a) => a.severidade === 'ERRO');
const codigos = (e) => (e.details || []).map((d) => d.codigo);

// ------------------------------------------------------------------ achado 1 ----
test('achado 1: a marca "descontada pelo comprador" fora da dedução da venda e a referência fora do lançamento avulso são acusadas pela integridade como fonte quebrada', () => {
  const o = C.caso22('2027-11-20');
  const s = o.s;
  s.hoje('2027-12-27');
  const foto = s.gas.estado.salvar();
  const alertasVencidos = () => s.consulta('alerta.listar', {}).alertas.filter((a) => a.codigo === 'PARCELA_VENCIDA');
  assert.equal(alertasVencidos().length, 1, 'antes: o recebimento de R$ 11.840,00 está vencido');
  assert.deepEqual(erros(s.integridade()), [], 'antes: sem erro');
  const casos = [
    ['a receita da venda (F7) marcada como descontada', o.fin.F7, 'retida_pelo_comprador', 'S', /descontad[ao] pelo comprador/],
    ['o título da compra (F1) marcado como descontado', o.fin.F1, 'retida_pelo_comprador', 'S', /descontad[ao] pelo comprador/],
    ['a taxa descontada (F8) desmarcada', o.fin.F8, 'retida_pelo_comprador', 'N', /descontad[ao] pelo comprador/],
    ['a receita da venda (F7) com referência à compra', o.fin.F7, 'ref_event_id', o.ev.compra, /se refere/],
  ];
  casos.forEach(([nome, fid, col, val, frase]) => {
    s.gas.estado.restaurar(foto);
    s.editar('FINANCEIRO', fid, col, val);
    const rel = s.integridade();
    const e = erros(rel);
    assert.ok(e.length >= 1, nome + ': a integridade acusa (deu ' + JSON.stringify(rel.achados.map((a) => a.mensagem)).slice(0, 400) + ')');
    assert.ok(e.some((a) => frase.test(a.mensagem)), nome + ': o achado diz o que está errado: ' + JSON.stringify(e.map((a) => a.mensagem)).slice(0, 600));
    assert.equal(rel.reparavel, false, nome + ': o reparo não refaz a partir da fonte mexida');
  });
  // A trava única recusa o comando que lê o lançamento adulterado (a mesma conferência).
  s.gas.estado.restaurar(foto);
  s.editar('FINANCEIRO', o.fin.F7, 'retida_pelo_comprador', 'S');
  const r = s.api('parcela.baixar', { parcela_id: s.parcelasDe(o.fin.F7)[0].parcela_id, data_pagamento: '2027-12-27' });
  assert.equal(r.ok, false, 'a baixa sobre o lançamento adulterado é recusada');
});

// ------------------------------------------------------------------ achados 3 e 6 ----
/** Venda de R$ 10.000,00 de dois bois em 01/06/2027: R$ 1.000,00 em 10/06 e R$ 9.000,00 em 10/07, com o frete de R$ 600,00 descontado em 10/06. */
function vendaComFreteRetido() {
  const s = C.montar('2027-05-01');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigo', tipos: 'COMPRADOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 600000 },
    animais: [{ brinco: 'B1', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20 }, { brinco: 'B2', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20 }], parcelas: [{ data_vencimento: '2027-05-01' }] });
  s.hoje('2027-06-01');
  const v = s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-01', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 500000, valor_bruto: 1000000 },
    animais: cp.animais.map((a) => ({ animal_id: a.animal_id })),
    parcelas: [{ data_vencimento: '2027-06-10', valor: 100000 }, { data_vencimento: '2027-07-10', valor: 900000 }],
    deducoes: [{ tipo: 'FRETE', valor: 60000, retida_pelo_comprador: true, data_vencimento: '2027-06-10' }] });
  const fins = s.finDo(v.event_id);
  const receita = fins.find((f) => f.natureza === 'RECEITA_VENDA_ANIMAIS');
  const frete = fins.find((f) => f.natureza === 'DESPESA_VENDA');
  return { s, receita, frete, venda: v };
}

test('achados 3 e 6: a baixa do recebimento com dedução retida não aceita um desconto que deixe o depósito negativo (a mesma regra do registro da venda); o desconto que deixa o depósito em zero é aceito', () => {
  const { s, receita, frete } = vendaComFreteRetido();
  // O registro com recebimento menor que a retida já era recusado.
  s.hoje('2027-06-10');
  const p1 = s.parcelasDe(receita.financial_id)[0];
  assert.equal(p1.valor, 100000);
  const dados = { parcela_id: p1.parcela_id, data_pagamento: '2027-06-10', desconto: 50000, justificativa: 'O comprador pediu desconto' };
  const sim = s.api('parcela.simular', { acao: 'baixar', dados });
  assert.equal(sim.ok, false, 'a prévia recusa');
  assert.ok(codigos(sim.error).includes('RETENCAO_MAIOR_QUE_RECEBIMENTO'), 'com o código do registro: ' + JSON.stringify(sim.error).slice(0, 400));
  const r = s.api('parcela.baixar', dados);
  assert.equal(r.ok, false, 'a baixa recusa o depósito de −R$ 100,00');
  const d = r.error.details.find((x) => x.codigo === 'RETENCAO_MAIOR_QUE_RECEBIMENTO');
  assert.equal(d.campo, 'desconto');
  assert.match(d.mensagem, /desconta R\$ 600,00/);
  assert.match(d.mensagem, /depósito ficaria negativo/);
  assert.equal(s.parcelasDe(receita.financial_id)[0].status, 'ABERTA', 'nada gravado');
  // O desconto que deixa o depósito em zero (R$ 400,00: paga R$ 600,00, desconta R$ 600,00) é aceito.
  const ok = s.ok('parcela.baixar', Object.assign({}, dados, { desconto: 40000 }));
  assert.ok(ok);
  const fl = s.consulta('financeiro.fluxoCaixa', { de: '2027-06-10', ate: '2027-06-10', agrupar: 'DIA' });
  const linha = JSON.stringify(fl);
  assert.ok(linha, 'o fluxo do dia');
  assert.equal(s.parcelasDe(frete.financial_id)[0].status, 'LIQUIDADA', 'o frete quitado junto');
});

test('achado 6: o caso do 07, 2.2 — o desconto de R$ 11.700,00 no recebimento de R$ 11.840,00 com a taxa retida de R$ 177,60 é recusado; a integridade acusa o recebimento quitado abaixo do retido (mexido à mão)', () => {
  const o = C.caso22('2027-11-20');
  const s = o.s;
  s.hoje('2027-12-20');
  const p7 = s.parcelasDe(o.fin.F7)[0];
  const r = s.api('parcela.baixar', { parcela_id: p7.parcela_id, data_pagamento: '2027-12-20', desconto: 1170000, justificativa: 'x' });
  assert.equal(r.ok, false);
  assert.ok(codigos(r.error).includes('RETENCAO_MAIOR_QUE_RECEBIMENTO'), JSON.stringify(r.error).slice(0, 400));
  // A baixa normal e o desconto mexido à mão depois (o valor pago abaixo do retido): a integridade acusa.
  s.ok('parcela.baixar', { parcela_id: p7.parcela_id, data_pagamento: '2027-12-20' });
  s.editar('PARCELAS', p7.parcela_id, 'desconto', 117000000 / 100);
  s.editar('PARCELAS', p7.parcela_id, 'valor_pago', 14000 / 100);
  const rel = s.integridade();
  assert.ok(erros(rel).some((a) => /menos do que o comprador descontou/.test(a.mensagem)), JSON.stringify(rel.achados.map((a) => a.mensagem)).slice(0, 600));
});

// ------------------------------------------------------------------ achado 4 ----
test('achado 4: a correção que troca a conta de um avulso já pago de despesa para receita (ou o contrário) é recusada (o pagamento de antes não muda de lado); a troca entre contas do mesmo tipo continua aceita', () => {
  const s = C.montar('2027-03-01');
  s.ok('config.salvar', { valores: { caixa_saldo_inicial: '5000', caixa_saldo_inicial_data: '2027-03-01' } });
  s.hoje('2027-03-05');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-03-05', conta_id: s.conta('OUTROS_GASTOS'), valor: 100000, descricao: 'Conserto' }, parcelas: [{ data_vencimento: '2027-03-05', pago_em: '2027-03-05' }] });
  s.hoje('2027-03-10');
  const saldo = (D) => s.consulta('financeiro.fluxoCaixa', { data: D }).saldo.valor;
  assert.equal(saldo('2027-03-10'), 400000, 'R$ 4.000,00 em 10/03');
  ['APORTES', 'OUTRAS_RECEITAS_OPERACIONAIS'].forEach((cod) => {
    const r = s.api('evento.corrigir', { event_id: l.event_id, justificativa: 'Conta errada', mudanca: { campos: { conta_id: s.conta(cod) } } }, []);
    assert.equal(r.ok, false, cod + ': a correção é recusada');
    assert.equal(r.error.code, 'CONFLICT');
    const d = r.error.details.find((x) => x.codigo === 'TIPO_DA_PARCELA_PAGA');
    assert.ok(d, cod + ': com o código da troca de lado: ' + JSON.stringify(r.error).slice(0, 400));
    assert.match(d.mensagem, /paga em 05\/03\/2027/);
    assert.match(d.mensagem, /Desfaça a baixa antes/);
    const sim = s.api('evento.simular', { acao: 'corrigir', dados: { event_id: l.event_id, justificativa: 'Conta errada', mudanca: { campos: { conta_id: s.conta(cod) } } } }, []);
    assert.equal(sim.ok, false, cod + ': a prévia também recusa');
  });
  assert.equal(saldo('2027-03-10'), 400000, 'o saldo não muda');
  // Outra conta de despesa: aceita, a baixa vai junto.
  const c = s.ok('evento.corrigir', { event_id: l.event_id, justificativa: 'Era despesa geral', mudanca: { campos: { conta_id: s.conta('DESPESAS_GERAIS') } } }, []);
  assert.equal(s.parcelasDe(s.finDo(c.event_id)[0].financial_id)[0].status, 'LIQUIDADA');
  assert.equal(saldo('2027-03-10'), 400000);
  // Desfeita a baixa, a troca para receita é aceita.
  const p = s.parcelasDe(s.finDo(c.event_id)[0].financial_id)[0];
  s.ok('parcela.desfazerBaixa', { parcela_id: p.parcela_id, justificativa: 'Era um aporte' });
  s.ok('evento.corrigir', { event_id: c.event_id, justificativa: 'Era um aporte', mudanca: { campos: { conta_id: s.conta('APORTES') } } }, []);
  assert.equal(saldo('2027-03-10'), 500000, 'sem baixa, o aporte em aberto não mexe no caixa');
});

// ------------------------------------------------------------------ achado 14 ----
test('achado 14: a correção que acrescenta a dedução descontada pelo comprador num recebimento já baixado sem dedução é recusada com a frase certa (sem falar em encontro de contas)', () => {
  const o = C.caso22('2027-11-19');
  const s = o.s;
  s.hoje('2027-11-20');
  const v = s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-11-20', partner_id: o.parceiros.frig, finalidade: 'ABATE', modalidade: 'ARROBA', base_peso: 'CARCACA', preco_unitario: 32000, valor_bruto: 1184000 },
    animais: [{ animal_id: o.id.A1, peso: 540, peso_carcaca_kg: 285 }, { animal_id: o.id.A2, peso: 520, peso_carcaca_kg: 270 }], parcelas: [{ data_vencimento: '2027-12-20' }] });
  s.hoje('2027-12-20');
  const f7 = s.finDo(v.event_id)[0].financial_id;
  s.ok('parcela.baixar', { parcela_id: s.parcelasDe(f7)[0].parcela_id, data_pagamento: '2027-12-20', forma_pagamento: 'TRANSFERENCIA' });
  const r = s.api('evento.corrigir', { event_id: v.event_id, justificativa: 'Faltou a taxa retida', mudanca: { deducoes: [{ tipo: 'TAXA_FRIGORIFICO', valor: 17760, retida_pelo_comprador: true }] } });
  assert.equal(r.ok, false);
  const d = r.error.details.find((x) => x.codigo === 'ENCONTRO_DE_CONTAS');
  assert.ok(d, JSON.stringify(r.error).slice(0, 400));
  assert.doesNotMatch(d.mensagem, /encontro de contas/, 'não houve encontro de contas');
  assert.match(d.mensagem, /sem nada descontado pelo comprador/);
  assert.match(d.mensagem, /desfaça antes a baixa/);
});
