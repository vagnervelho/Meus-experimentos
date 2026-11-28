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
