'use strict';
/**
 * Fase 5, conserto da revisão (rodada 1; CONTRATOS, seção 83). Cada teste é o caminho de um achado, escrito antes do conserto e
 * conferido falhando no código de antes, pela api() (o mesmo caminho da tela):
 *  - achado 1 (ALTA): a mesma compra ou venda caía numa propriedade no painel (itens 4 a 7: a propriedade do pasto) e noutra nos
 *    relatórios 6 e 7 e nos itens 12 a 14 (a propriedade gravada no evento e no lançamento, a padrão quando vazia). Agora a
 *    propriedade da compra e da venda é a do pasto dos animais: vazia, é tirada dele; outra, é recusada; animais de duas
 *    propriedades num lançamento só, também; o evento antigo com a divergência aparece na verificação de integridade;
 *  - os demais achados do servidor (o motivo do vazio do patrimônio, o pasto cadastrado depois de D, o arredondamento do R$/ha e a
 *    exportação dos subtotais).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const R = require('./apoio-relatorios');
const { massa1017 } = require('./apoio-relatorios-10a17');

const HOJE = '2026-11-13';
const OUT = { data_inicio: '2026-10-01', data_fim: '2026-10-31' };
let k = 0;
function nova() {
  const s = S.sistema();
  s.gas.clock.now = Date.parse(HOJE + 'T15:00:00.000Z');
  const m = massa1017(s);
  return { s, m };
}
const chave = () => 'rv5-' + (++k) + '-' + Math.random();
const cmd = (s, rota, dados) => R.cmd(s, rota, dados, chave());
const tentar = (s, rota, dados) => S.js(s.gas.exec(() => s.G.api({ rota, dados, idempotencyKey: chave() })));
const painel = (s, f) => { const r = R.chamar(s, 'dashboard.obter', f); assert.equal(r.ok, true, JSON.stringify(r.error)); return r.data; };
const rel = (s, id, f) => R.obter(s, id, f || {}, 1, 1000);
const total = (r, id) => { const t = r.totais.find((x) => x.id === id); return t ? t.valor : undefined; };
const somaCol = (r, col) => r.linhas.reduce((a, l) => a + (typeof l.valores[col] === 'number' ? l.valores[col] : 0), 0);

const vender501 = (m, extra) => ({ tipo: 'VENDA', campos: Object.assign({ event_date: '2026-10-10', partner_id: m.frig, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, extra || {}), animais: [{ animal_id: m.id['501'] }], parcelas: [{ data_vencimento: '2026-10-20' }] });
const comprarNoC = (m, extra) => ({ tipo: 'COMPRA', campos: Object.assign({ event_date: '2026-10-05', partner_id: m.forn, pasto_destino_id: m.pc, modalidade: 'CABECA', preco_unitario: 200000, valor_animais: 200000 }, extra || {}), animais: [{ brinco: '701', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 12 }], parcelas: [{ data_vencimento: '2026-10-05' }] });

/** Fonte única por propriedade: o cartão de compras e vendas (itens 5 e 6) = os relatórios 6 e 7, nas duas propriedades. */
function fonteUnicaPorPropriedade(s, m, rotulo) {
  const out = {};
  [['sede', S.PROP], ['sitio', m.sitio]].forEach(([nome, pr]) => {
    const d = painel(s, Object.assign({ property_id: pr }, OUT));
    const r6 = rel(s, 'compras', Object.assign({ property_id: pr }, OUT));
    const r7 = rel(s, 'vendas', Object.assign({ property_id: pr }, OUT));
    assert.equal(somaCol(r6, 'cabecas'), d.itens.compras.valor, rotulo + ' (' + nome + '): as cabeças compradas do relatório 6 = o item 5');
    assert.equal(somaCol(r7, 'cabecas'), d.itens.vendas.valor, rotulo + ' (' + nome + '): as cabeças vendidas do relatório 7 = o item 6');
    out[nome] = { compras: d.itens.compras.valor, vendas: d.itens.vendas.valor, receita: d.itens.receita_vendas.valor, r6: r6.linhas.length, r7: r7.linhas.length, rel7receita: total(r7, 'receita') };
  });
  return out;
}

test('achado 1: a venda sem propriedade de um animal do Pasto C fica no Sítio Novo (a do pasto): o painel, o relatório 7 e a receita na mesma propriedade', () => {
  const { s, m } = nova();
  const v = cmd(s, 'evento.registrar', vender501(m));
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === v.event_id);
  assert.equal(ev.property_id, m.sitio, 'a propriedade da venda é a do pasto de onde o animal saiu');
  s.tabela('FINANCEIRO').filter((f) => f.event_id === v.event_id).forEach((f) => assert.equal(f.property_id, m.sitio, 'o lançamento da venda vai junto'));
  const n = fonteUnicaPorPropriedade(s, m, 'venda');
  assert.deepEqual([n.sitio.vendas, n.sitio.r7, n.sitio.receita], [1, 1, 400000], 'no Sítio Novo: a cabeça, a linha do relatório e a receita');
  assert.deepEqual([n.sede.vendas, n.sede.r7, n.sede.receita], [0, 0, 0], 'na Boa Vista: nada da venda');
});

test('achado 1: a compra sem propriedade para o Pasto C fica no Sítio Novo: o item 5 e o relatório 6 na mesma propriedade', () => {
  const { s, m } = nova();
  const c = cmd(s, 'evento.registrar', comprarNoC(m));
  assert.equal(s.tabela('EVENTOS').find((e) => e.event_id === c.event_id).property_id, m.sitio);
  const n = fonteUnicaPorPropriedade(s, m, 'compra');
  assert.deepEqual([n.sitio.compras, n.sitio.r6], [1, 1]);
  assert.deepEqual([n.sede.compras, n.sede.r6], [0, 0]);
});

test('achado 1: a venda com outra propriedade que não a do pasto dos animais é recusada, com o pasto e a propriedade dele na mensagem', () => {
  const { s, m } = nova();
  const r = tentar(s, 'evento.registrar', vender501(m, { property_id: S.PROP }));
  assert.equal(r.ok, false);
  assert.equal(r.error.code, 'VALIDATION');
  const det = r.error.details.find((d) => d.codigo === 'PROPRIEDADE_DO_PASTO');
  assert.ok(det, JSON.stringify(r.error.details));
  assert.equal(det.campo, 'property_id');
  assert.match(det.mensagem, /Pasto C/);
  assert.match(det.mensagem, /Sítio Novo/);
  // A compra com outra propriedade para o Pasto C, idem.
  const c = tentar(s, 'evento.registrar', comprarNoC(m, { property_id: S.PROP }));
  assert.equal(c.ok, false);
  assert.ok(c.error.details.some((d) => d.codigo === 'PROPRIEDADE_DO_PASTO'), JSON.stringify(c.error.details));
  // Com a propriedade certa, a mesma venda passa.
  cmd(s, 'evento.registrar', vender501(m, { property_id: m.sitio }));
});

test('achado 1: a venda de animais de pastos de duas propriedades num lançamento só é recusada (uma venda por propriedade)', () => {
  const { s, m } = nova();
  const d = vender501(m);
  d.animais.push({ animal_id: m.id['101'] });
  d.campos.preco_unitario = 200000;
  const r = tentar(s, 'evento.registrar', d);
  assert.equal(r.ok, false);
  const det = r.error.details.find((x) => x.codigo === 'PROPRIEDADES_DIFERENTES');
  assert.ok(det, JSON.stringify(r.error.details));
  assert.match(det.mensagem, /Sítio Novo/);
  assert.match(det.mensagem, /Fazenda Boa Vista/);
  // A compra com um animal para outro pasto de outra propriedade, idem.
  const c = comprarNoC(m);
  c.animais.push({ brinco: '702', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 12, pasto_destino_id: S.PASTOS.A });
  c.campos.preco_unitario = 100000;
  const rc = tentar(s, 'evento.registrar', c);
  assert.equal(rc.ok, false);
  assert.ok(rc.error.details.some((x) => x.codigo === 'PROPRIEDADES_DIFERENTES'), JSON.stringify(rc.error.details));
});

test('achado 1: a venda gravada antes do conserto com a propriedade padrão (outra que a do pasto) aparece na verificação de integridade e a correção sem a propriedade a acerta', () => {
  const { s, m } = nova();
  const v = cmd(s, 'evento.registrar', vender501(m));
  // A venda como o código de antes a gravava: a propriedade padrão no evento e no lançamento.
  s.editar('EVENTOS', v.event_id, 'property_id', S.PROP);
  s.tabela('FINANCEIRO').filter((f) => f.event_id === v.event_id).forEach((f) => s.editar('FINANCEIRO', f.financial_id, 'property_id', S.PROP));
  const integ = s.integridade();
  const ach = integ.achados.filter((a) => a.checagem === 'PROPRIEDADE_DO_NEGOCIO');
  assert.equal(ach.length, 1, JSON.stringify(integ.achados.slice(0, 5)));
  assert.equal(ach[0].severidade, 'ALERTA');
  assert.equal(ach[0].id, v.event_id);
  assert.match(ach[0].mensagem, /Pasto C/);
  assert.equal(integ.checagens.find((c) => c.codigo === 'PROPRIEDADE_DO_NEGOCIO').situacao, 'ALERTA');
  // A correção que não informa a propriedade tira a do pasto: o alerta some e as duas leituras voltam a bater.
  const d = vender501(m);
  d.event_id = v.event_id;
  d.justificativa = 'Propriedade da venda acertada';
  cmd(s, 'evento.corrigir', d);
  assert.equal(s.integridade().achados.filter((a) => a.checagem === 'PROPRIEDADE_DO_NEGOCIO').length, 0);
  const n = fonteUnicaPorPropriedade(s, m, 'depois da correção');
  assert.deepEqual([n.sitio.vendas, n.sitio.r7, n.sitio.receita], [1, 1, 400000]);
});
