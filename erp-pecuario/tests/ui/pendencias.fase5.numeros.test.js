'use strict';
/**
 * Pendências pós-entrega da Fase 5 (CONTRATOS, 87.k), na interface (nível 3, Playwright): a compra com uma cabeça sem valor no
 * lançamento principal (a alocação apagada à mão) mostra no cartão de Compras quantas cabeças ficaram fora do valor e por quê, e no
 * G7 ("Ver tabela") o valor do mês com as cabeças sem valor; sem nenhuma cabeça com valor, o "—" com o motivo no cartão e no G7,
 * nunca R$ 0,00. Base de tests/ui/apoio-painel.js (C1 e C2 comprados em 10/02 por R$ 2.500,00 cada). Roda por `npm run ui:check`.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');
const P = require('./apoio-painel');

test.after(() => A.fecharBrowser());

const texto = async (page, sel) => (await page.textContent(sel)).replace(/\s+/g, ' ').trim();
async function abrirPainel(s) {
  const a = await A.abrir(s, { largura: 1280, hash: 'inicio' });
  await A.esperarTela(a.page, 'Início');
  await a.page.waitForSelector('[data-secao="graficos"]');
  await A.esperarServidor(a.page);
  return a;
}
/** A linha de fevereiro da tabela do G7 ("Ver tabela"). */
async function g7Fevereiro(page) {
  return page.evaluate(() => {
    const fig = document.querySelector('[data-grafico-id="G7"]');
    const det = fig.querySelector('details.grafico-tabela');
    if (det) det.open = true;
    const tr = [...fig.querySelectorAll('tbody tr')].find((x) => /^02\/2026/.test(x.children[0].textContent.trim()));
    return tr ? [...tr.children].map((td) => td.textContent.replace(/\s+/g, ' ').trim()) : null;
  });
}
/** Apaga, à mão, a alocação do animal no lançamento da compra (a conta dos animais). */
function semAlocacao(s, brinco) {
  const fin = s.tabela('FINANCEIRO').find((f) => f.natureza === 'AQUISICAO_ANIMAIS');
  const rat = s.tabela('RATEIOS').filter((r) => r.financial_id === fin.financial_id).map((r) => r.rateio_id);
  const animal = s.tabela('ANIMAIS').find((x) => x.brinco === brinco).animal_id;
  const al = s.tabela('ALOCACOES_FINANCEIRAS').find((x) => rat.indexOf(x.rateio_id) >= 0 && x.animal_id === animal);
  s.apagarLinha('ALOCACOES_FINANCEIRAS', al.alloc_id);
}

test('(k) a compra com uma cabeça sem valor no lançamento: o cartão diz quantas ficaram fora do valor e por quê; sem nenhuma com valor, "—" com o motivo (cartão e G7)', async () => {
  const s = A.sistema();
  P.semearPainel(s);
  semAlocacao(s, 'C2');
  let a = await abrirPainel(s);
  try {
    assert.equal(await texto(a.page, '[data-indicador="compras"] .indicador-valor'), '2 · R$ 2.500,00');
    assert.match(await texto(a.page, '[data-indicador="compras"]'), /1 cabeça fora do valor: sem valor do animal no lançamento/);
    assert.doesNotMatch(await texto(a.page, '[data-indicador="vendas"]'), /fora do valor/, 'a venda, com tudo alocado, sem a nota');
    const fev = await g7Fevereiro(a.page);
    assert.ok(fev && fev.some((c) => /R\$ 2\.500,00 \(1 cabeça sem valor\)/.test(c)), 'G7 de fevereiro: ' + JSON.stringify(fev));
  } finally { await a.fechar(); }
  semAlocacao(s, 'C1');
  a = await abrirPainel(s);
  try {
    assert.equal(await texto(a.page, '[data-indicador="compras"] .indicador-valor'), '2 · —', 'nenhuma cabeça com valor: "—", nunca R$ 0,00');
    assert.match(await texto(a.page, '[data-indicador="compras"]'), /Valor: sem valor do animal no lançamento \(2 cabeças\)/);
    const fev = await g7Fevereiro(a.page);
    assert.ok(fev && fev.some((c) => /sem valor do animal no lançamento/.test(c)) && !fev.some((c) => /R\$ 0,00/.test(c)), 'G7 de fevereiro: ' + JSON.stringify(fev));
  } finally { await a.fechar(); }
});
