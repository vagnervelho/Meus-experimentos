'use strict';
/**
 * Fase 5, relatórios 2 a 9 (CONTRATOS, seção 72), nível 3 (Playwright): a prévia de relatórios do catálogo na tela Relatórios
 * (Reports.html, sob demanda), na massa de tests/apoio-relatorios.js (massaRelatorios), a 1280 px e a 360 px:
 *  - Inventário por pasto: só os filtros dele (D e Pr), as linhas e os totais do servidor, a célula vazia com o motivo, os
 *    subtotais por propriedade (do servidor) e o filtro de propriedade; o CSV baixado = relatorio.obter, com a seção dos subtotais.
 *  - Vendas: o dinheiro, o rendimento e o R$/@ com a base, formatados no aparelho a partir do servidor.
 *  - Pesagens: o período, o GMD vazio com o motivo, os totais; no celular, a página sem rolagem horizontal, a tabela rolando de
 *    lado com a primeira coluna fixa e os alvos de toque.
 * Roda por `npm run ui:check`.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const A = require('./apoio');
const R = require('../apoio-relatorios');

test.after(() => A.fecharBrowser());

const HOJE = Date.parse('2026-11-13T14:00:00Z');
async function textoTela(page, sel) { return (await page.textContent(sel)).replace(/\s+/g, ' ').trim(); }
async function textos(page, sel) { return page.$$eval(sel, (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim())); }
async function totais(page) {
  return page.$$eval('[data-totais-relatorio] dd[data-total]', (els) => Object.fromEntries(els.map((e) => [e.dataset.total, e.textContent.replace(/\s+/g, ' ').trim()])));
}
async function esperarPrevia(page, filtros) {
  await A.esperarServidor(page);
  await page.waitForFunction((f) => {
    const c = document.querySelector('[data-relatorio-corpo]');
    if (!c || c.querySelector('.esqueleto') || !c.querySelector('[data-totais-relatorio]')) return false;
    const fa = c.querySelector('[data-filtros-aplicados]');
    return !f || (fa && fa.textContent.indexOf(f) >= 0);
  }, filtros || null, { timeout: 10000 });
}
async function baixar(page) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('button:has-text("Baixar CSV")')]);
  return { nome: dl.suggestedFilename(), texto: fs.readFileSync(await dl.path(), 'utf8') };
}
async function semProblemasDeLeiaute(page, largura, onde) {
  const r = await A.semRolagemHorizontal(page);
  assert.ok(r.sw <= r.cw, onde + ': sem rolagem horizontal da página a ' + largura + ' px (' + r.sw + ' > ' + r.cw + ')');
  if (largura < 900) assert.deepEqual(await A.alvosDeToque(page, '#conteudo'), [], onde + ': alvos de toque');
}
/** A célula da coluna `id` da linha `chave`, como a tela a escreve. */
async function celula(page, r, chave, id) {
  const i = r.colunas.findIndex((c) => c.id === id);
  return page.$eval('.tabela-relatorio tbody tr[data-chave="' + chave + '"]', (tr, k) => tr.children[k].textContent.replace(/\s+/g, ' ').trim(), i);
}

for (const largura of [1280, 360]) {
  test('Inventário por pasto (' + largura + ' px): os filtros D e Pr, as linhas e os totais do servidor, o vazio com o motivo, os subtotais por propriedade e o filtro de propriedade; o CSV = relatorio.obter', async () => {
    const s = A.sistema();
    const m = R.massaRelatorios(s);
    const a = await A.abrir(s, { largura, hash: 'relatorios/pastos', relogio: HOJE });
    const { page } = a;
    try {
      await A.esperarTela(page, '2. Inventário por pasto');
      await esperarPrevia(page);
      assert.deepEqual(await page.$$eval('[data-filtros-relatorio] [data-filtro]', (els) => els.map((e) => e.dataset.filtro)), ['D', 'Pr'], 'só os filtros do relatório 2');
      const r0 = R.obter(s, 'pastos', {});
      assert.deepEqual(await totais(page), { area_ha: '35,00', machos: '4', femeas: '5', cabecas: '9', peso_kg: '2.232,0 (estimado)', ua: '4,96 (estimado)' });
      assert.deepEqual(await textos(page, '.tabela-relatorio[data-relatorio-tabela] thead th'), r0.colunas.map((c) => c.rotulo));
      assert.deepEqual(await textos(page, '.tabela-relatorio[data-relatorio-tabela] tbody th.coluna-fixa'), r0.linhas.map((l) => l.valores.propriedade), 'a primeira coluna (fixa) na ordem do servidor');
      // O Pasto B: a cabeça sem pesagem e sem peso de referência (o vazio com o motivo, nunca zero).
      const b = r0.linhas.find((l) => l.valores.pasto === 'Pasto B');
      assert.equal(await celula(page, r0, b.chave, 'peso_kg'), '— (' + r0.motivos.SEM_VALOR_DE_REFERENCIA + ')');
      assert.equal(await celula(page, r0, b.chave, 'ocupacao_pct'), '10,0%');
      // Os subtotais por propriedade (do servidor).
      assert.deepEqual(await textos(page, '[data-subtotais-relatorio] tbody th'), ['Fazenda Boa Vista', 'Sítio Novo']);
      assert.deepEqual(await page.$$eval('[data-subtotais-relatorio] tbody tr[data-grupo="Sítio Novo"] td', (els) => els.map((e) => e.textContent.trim())), ['5,00', '2', '0', '2', '615,0', '1,37']);
      await semProblemasDeLeiaute(page, largura, 'prévia');
      if (largura < 900) {
        const rol = await page.$eval('.tabela-relatorio-rolagem', (el) => ({ sw: el.scrollWidth, cw: el.clientWidth }));
        assert.ok(rol.sw > rol.cw, 'no celular, a tabela rola de lado dentro da caixa dela');
      }
      // O filtro de propriedade (pelo servidor).
      await page.selectOption('#rel-property_id', { label: 'Sítio Novo' });
      await page.click('button:has-text("Ver relatório")');
      await esperarPrevia(page, 'Propriedade: Sítio Novo');
      assert.deepEqual(await totais(page), { area_ha: '5,00', machos: '2', femeas: '0', cabecas: '2', peso_kg: '615,0', ua: '1,37' });
      assert.deepEqual(a.pedidos('relatorio.obter').map((p) => p.dados.filtros), [{}, { property_id: m.sitio }]);
      // O CSV de todos: igual a relatorio.obter, com a seção dos subtotais (oráculo 6).
      await page.selectOption('#rel-property_id', '');
      await page.click('button:has-text("Ver relatório")');
      await esperarPrevia(page, 'Propriedade: todas');
      const { nome, texto } = await baixar(page);
      assert.equal(nome, 'relatorio-02-pastos-2026-11-13.csv');
      const t = R.todasAsPaginas(s, 'pastos', {}, 1000);
      assert.deepEqual(R.oraculoCsv(texto, t.primeira, t.linhas), [], 'CSV × relatorio.obter');
      assert.ok(texto.indexOf('Subtotais por propriedade') > 0);
      await semProblemasDeLeiaute(page, largura, 'depois do arquivo');
      assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });

  test('Pesagens e Vendas (' + largura + ' px): o período, o GMD vazio com o motivo e os totais das pesagens; o R$/@ da venda com a base, formatado a partir do servidor', async () => {
    const s = A.sistema();
    const m = R.massaRelatorios(s);
    const a = await A.abrir(s, { largura, hash: 'relatorios/pesagens', relogio: HOJE });
    const { page } = a;
    try {
      await A.esperarTela(page, '8. Pesagens');
      await esperarPrevia(page);
      assert.deepEqual(await page.$$eval('[data-filtros-relatorio] [data-filtro]', (els) => els.map((e) => e.dataset.filtro)), ['P', 'P', 'Pr', 'Pa', 'S', 'C', 'An'], 'o período em dois campos (De e Até)');
      assert.deepEqual(await totais(page), { n: '19', animais: '8', peso_medio: '338,9' });
      const r0 = R.obter(s, 'pesagens', {});
      assert.match(await textoTela(page, '[data-paginacao-relatorio]'), /19 linhas/);
      // A pesagem de 20/03 da 201: 19 dias, menos que o mínimo — o GMD vazio, com o motivo.
      const curta = r0.linhas.find((l) => l.valores.data === '2026-03-20');
      assert.equal(await celula(page, r0, curta.chave, 'gmd'), '— (' + r0.motivos.INTERVALO_CURTO + ')');
      assert.equal(await celula(page, r0, curta.chave, 'dias'), '19');
      await semProblemasDeLeiaute(page, largura, 'pesagens');
      // O período (pelo servidor).
      await page.fill('#rel-data_inicio', '2026-06-01');
      await page.fill('#rel-data_fim', '2026-06-30');
      await page.click('button:has-text("Ver relatório")');
      await esperarPrevia(page, '01/06/2026');
      assert.deepEqual(await totais(page), { n: '5', animais: '5', peso_medio: '336,0' });
      // Vendas: o dinheiro e o R$/@ com a base.
      await A.ir(page, 'relatorios/vendas', '7. Vendas');
      await esperarPrevia(page);
      const v = R.obter(s, 'vendas', {});
      const l = v.linhas[0];
      assert.equal(await celula(page, v, l.chave, 'preco_arroba'), 'R$ 300,00');
      assert.equal(await celula(page, v, l.chave, 'base_arroba'), '@ de carcaça');
      assert.equal(await celula(page, v, l.chave, 'rendimento_pct'), '51,5%');
      assert.deepEqual(await totais(page), { vendas: '1', cabecas: '1', valor_bruto: 'R$ 3.400,00', receita: 'R$ 3.400,00', deducoes: 'R$ 51,00' });
      await semProblemasDeLeiaute(page, largura, 'vendas');
      assert.ok(m.ev.v1.event_id);
      assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });
}
