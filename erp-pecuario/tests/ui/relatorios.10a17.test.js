'use strict';
/**
 * Fase 5, relatórios 10 a 17 (CONTRATOS, seção 75), nível 3 (Playwright): a prévia de relatórios do catálogo na tela Relatórios
 * (Reports.html, sob demanda), na massa de tests/apoio-relatorios-10a17.js (massa1017), a 1280 px e a 360 px:
 *  - Fluxo financeiro: o período e a propriedade, os meses com o zero escrito (no fluxo, zero é informação), o líquido negativo,
 *    o saldo só com o saldo inicial; com a propriedade no filtro, o saldo vazio com o motivo e o aviso do servidor.
 *  - Patrimônio pecuário: os filtros D, Pr, Pa, S, C e G (o agrupamento, opções do catálogo), o valor estimado vazio com o motivo e a
 *    cobertura de 0% (nunca R$ 0,00), os totais com a cobertura, o aviso da cobertura; agrupado por pasto pelo servidor; o CSV =
 *    relatorio.obter.
 *  - Reprodução: o filtro E (a estação, do cadastro), as matrizes com o desfecho vazio e o motivo, os indicadores vazios abaixo do
 *    n mínimo, o subtotal por estação e o aviso "parcial".
 *  - Mortalidade: a taxa com o numerador e o denominador no aviso, o subtotal por causa; no celular, a página sem rolagem
 *    horizontal, a tabela rolando de lado e os alvos de toque.
 * Roda por `npm run ui:check`.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const A = require('./apoio');
const R = require('../apoio-relatorios');
const { massa1017 } = require('../apoio-relatorios-10a17');

test.after(() => A.fecharBrowser());

const HOJE = Date.parse('2026-11-13T14:00:00Z');
async function textos(page, sel) { return page.$$eval(sel, (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim())); }
async function totais(page) {
  return page.$$eval('[data-totais-relatorio] dd[data-total]', (els) => Object.fromEntries(els.map((e) => [e.dataset.total, e.textContent.replace(/\s+/g, ' ').trim()])));
}
async function filtros(page) { return page.$$eval('[data-filtros-relatorio] [data-filtro]', (els) => els.map((e) => e.dataset.filtro)); }
async function avisos(page) { return page.$$eval('[data-aviso]', (els) => Object.fromEntries(els.map((e) => [e.dataset.aviso, e.textContent.replace(/\s+/g, ' ').trim()]))); }
async function esperarPrevia(page, filtro) {
  await A.esperarServidor(page);
  await page.waitForFunction((f) => {
    const c = document.querySelector('[data-relatorio-corpo]');
    if (!c || c.querySelector('.esqueleto') || !c.querySelector('[data-totais-relatorio]')) return false;
    const fa = c.querySelector('[data-filtros-aplicados]');
    return !f || (fa && fa.textContent.indexOf(f) >= 0);
  }, filtro || null, { timeout: 10000 });
}
async function semProblemasDeLeiaute(page, largura, onde) {
  const r = await A.semRolagemHorizontal(page);
  assert.ok(r.sw <= r.cw, onde + ': sem rolagem horizontal da página a ' + largura + ' px (' + r.sw + ' > ' + r.cw + ')');
  if (largura < 900) assert.deepEqual(await A.alvosDeToque(page, '#conteudo'), [], onde + ': alvos de toque');
}
/** As células da linha `chave`, como a tela as escreve (a primeira, a fixa, inclusive). */
async function celulas(page, chave) {
  return page.$eval('.tabela-relatorio tbody tr[data-chave="' + chave + '"]', (tr) => Array.from(tr.children).map((c) => c.textContent.replace(/\s+/g, ' ').trim()));
}

for (const largura of [1280, 360]) {
  test('Fluxo financeiro e Patrimônio pecuário (' + largura + ' px): o zero do fluxo escrito, o saldo só com o saldo inicial e vazio com a propriedade; o valor estimado vazio com o motivo, a cobertura, o agrupamento por pasto; o CSV = relatorio.obter', async () => {
    const s = A.sistema();
    const m = massa1017(s);
    const a = await A.abrir(s, { largura, hash: 'relatorios/fluxo_financeiro', relogio: HOJE });
    const { page } = a;
    try {
      await A.esperarTela(page, '16. Fluxo financeiro');
      await esperarPrevia(page);
      assert.deepEqual(await filtros(page), ['P', 'P', 'Pr'], 'só os filtros do relatório 16');
      assert.deepEqual(await totais(page), { recebido: 'R$ 3.400,00', pago: 'R$ 151,00', a_receber: 'R$ 0,00', a_pagar: 'R$ 0,00', vencido_receber: 'R$ 0,00', vencido_pagar: 'R$ 8.900,00', liquido: 'R$ 3.249,00', saldo: 'R$ 4.249,00' });
      const f0 = R.obter(s, 'fluxo_financeiro', {});
      assert.deepEqual(await textos(page, '.tabela-relatorio[data-relatorio-tabela] tbody th.coluna-fixa'), f0.linhas.map((l) => l.valores.mes), 'os meses na ordem do servidor');
      // Janeiro sem movimento: o zero escrito (no fluxo, zero é informação) e o saldo inicial; junho, o líquido negativo.
      assert.deepEqual(await celulas(page, '2026-01-01'), ['jan/2026', 'R$ 0,00', 'R$ 0,00', 'R$ 0,00', 'R$ 0,00', 'R$ 0,00', 'R$ 0,00', 'R$ 0,00', 'R$ 0,00', 'R$ 1.000,00']);
      assert.deepEqual(await celulas(page, '2026-06-01'), ['jun/2026', 'R$ 0,00', 'R$ 100,00', 'R$ 0,00', 'R$ 0,00', 'R$ 0,00', 'R$ 0,00', '-R$ 100,00', '-R$ 100,00', 'R$ 900,00']);
      await semProblemasDeLeiaute(page, largura, 'fluxo');
      // A propriedade no filtro (pelo servidor): o movimento dela; o saldo, que é da fazenda inteira, vazio com o motivo e o aviso.
      await page.selectOption('#rel-property_id', { label: 'Sítio Novo' });
      await page.click('button:has-text("Ver relatório")');
      await esperarPrevia(page, 'Propriedade: Sítio Novo');
      const fs1 = R.obter(s, 'fluxo_financeiro', { property_id: m.sitio });
      const t1 = await totais(page);
      // O Sítio pagou a cerca do Pasto C (R$ 100,00 em 30/06): o avulso fica na propriedade do pasto dele (expectativa mudada de
      // propósito; CONTRATOS, 84.1 e 84.6 — antes ia para a principal).
      assert.deepEqual([t1.pago, t1.vencido_pagar, t1.saldo], ['R$ 100,00', 'R$ 6.300,00', '— (' + fs1.motivos.FILTRO_NAO_APLICAVEL + ')']);
      assert.ok((await avisos(page)).FILTRO_NAO_APLICAVEL, 'o aviso do servidor sobre o saldo');
      assert.deepEqual(a.pedidos('relatorio.obter').map((p) => p.dados.filtros), [{}, { property_id: m.sitio }]);

      // Patrimônio pecuário.
      await A.ir(page, 'relatorios/patrimonio', '17. Patrimônio pecuário');
      await esperarPrevia(page);
      assert.deepEqual(await filtros(page), ['D', 'Pr', 'Pa', 'S', 'C', 'G'], 'os filtros do relatório 17, com o agrupamento');
      assert.deepEqual(await textos(page, '#rel-agrupar option'), ['Categoria (padrão)', 'Categoria', 'Pasto'], 'as opções do agrupamento vêm do catálogo');
      assert.deepEqual(await totais(page), { cabecas: '9', peso_kg: '2.232,0', estimado: 'R$ 33.480,00', cobertura_pct: '66,7%', custo: 'R$ 8.900,00', negociado: 'R$ 3.400,00' });
      const p0 = R.obter(s, 'patrimonio', {});
      // O bezerro sem pesagem e sem peso de referência: o valor estimado vazio com o motivo e a cobertura de 0% — nunca R$ 0,00.
      const bez = p0.linhas.find((l) => l.valores.grupo === 'Bezerro');
      const cb = await celulas(page, bez.chave);
      assert.deepEqual([cb[0], cb[1], cb[3], cb[4]], ['Bezerro', '1', '— (' + p0.motivos.SEM_PESO + ')', '0,0%']);
      assert.match((await avisos(page)).COBERTURA, /6 de 9 cabeças valoradas \(66,7%\)/);
      await semProblemasDeLeiaute(page, largura, 'patrimônio');
      // Agrupado por pasto (pelo servidor): as linhas são as do servidor; o total é o mesmo.
      await page.selectOption('#rel-agrupar', 'PASTO');
      await page.click('button:has-text("Ver relatório")');
      await esperarPrevia(page, 'Agrupar por: Pasto');
      const pp = R.obter(s, 'patrimonio', { agrupar: 'PASTO' });
      assert.deepEqual(await textos(page, '.tabela-relatorio[data-relatorio-tabela] tbody th.coluna-fixa'), pp.linhas.map((l) => l.valores.grupo));
      assert.equal((await totais(page)).estimado, 'R$ 33.480,00', 'o mesmo total, agrupado por pasto');
      // O CSV (oráculo 6 de tests/apoio-relatorios.js).
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('button:has-text("Baixar CSV")')]);
      const texto = fs.readFileSync(await dl.path(), 'utf8');
      assert.equal(dl.suggestedFilename(), 'relatorio-17-patrimonio-2026-11-13.csv');
      const t = R.todasAsPaginas(s, 'patrimonio', { agrupar: 'PASTO' }, 1000);
      assert.deepEqual(R.oraculoCsv(texto, t.primeira, t.linhas), [], 'CSV × relatorio.obter');
      await semProblemasDeLeiaute(page, largura, 'patrimônio por pasto');
      assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });

  test('Reprodução e Mortalidade (' + largura + ' px): a estação no filtro, o desfecho vazio com o motivo, os indicadores abaixo do n mínimo vazios, o subtotal por estação e o aviso "parcial"; a taxa de mortalidade com numerador e denominador e o subtotal por causa', async () => {
    const s = A.sistema();
    const m = massa1017(s);
    const a = await A.abrir(s, { largura, hash: 'relatorios/reproducao', relogio: HOJE });
    const { page } = a;
    try {
      await A.esperarTela(page, '12. Reprodução');
      await esperarPrevia(page);
      assert.deepEqual(await filtros(page), ['P', 'P', 'Pr', 'E'], 'os filtros do relatório 12, com a estação');
      const r0 = R.obter(s, 'reproducao', {});
      const insuf = '— (' + r0.motivos.DADOS_INSUFICIENTES + ')';
      const t0 = await totais(page);
      assert.deepEqual([t0.expostas, t0.cobertura_dg, t0.prenhez, t0.paricao, t0.iep_dias], ['2', '100,0%', insuf, insuf, insuf], 'duas expostas: abaixo do n mínimo, vazio (nunca 0%)');
      const l101 = r0.linhas.find((l) => l.valores.matriz === '101');
      const c101 = await celulas(page, l101.chave);
      assert.deepEqual(c101.slice(0, 6), ['Estação 26', '101', '20/04/2026', 'Prenha', '20/08/2026', '— (' + r0.motivos.PARTO_PENDENTE + ')'], 'a prenha com o parto por vir');
      assert.deepEqual(await textos(page, '[data-subtotais-relatorio] tbody th'), ['Estação 26'], 'o subtotal por estação (do servidor)');
      assert.match((await avisos(page)).PARCIAL, /Estação ainda aberta: parição, natalidade, perda gestacional, desmama parciais/);
      await semProblemasDeLeiaute(page, largura, 'reprodução');
      // A estação no filtro (pelo servidor).
      await page.selectOption('#rel-estacao_id', m.est);
      await page.click('button:has-text("Ver relatório")');
      await esperarPrevia(page, 'Estação 26');
      assert.deepEqual(a.pedidos('relatorio.obter').map((p) => p.dados.filtros), [{}, { estacao_id: m.est }]);
      assert.equal((await totais(page)).expostas, '2');

      // Mortalidade, de 01/01/2026 (o marco zero) até hoje: a taxa com o numerador e o denominador.
      await A.ir(page, 'relatorios/mortalidade', '13. Mortalidade');
      await esperarPrevia(page);
      await page.fill('#rel-data_inicio', '2026-01-01');
      await page.click('button:has-text("Ver relatório")');
      await esperarPrevia(page, '01/01/2026');
      const mo = R.obter(s, 'mortalidade', { data_inicio: '2026-01-01' });
      const tm = await totais(page);
      assert.deepEqual([tm.mortes, tm.expostos, tm.taxa, tm.custo_acumulado], ['1', '11', '9,09%', '— (' + mo.motivos.DADOS_INSUFICIENTES + ')']);
      assert.equal((await avisos(page)).TAXA, 'Taxa de mortalidade: 1 morte ÷ 11 cabeças expostas (6 no início do período + 5 entradas) = 9,09%.');
      const c202 = await celulas(page, mo.linhas[0].chave);
      assert.deepEqual(c202, ['01/08/2026', '202', 'Garrote', 'Doença', 'Pasto A', '— (' + mo.motivos.SEM_AQUISICAO + ')']);
      assert.deepEqual(await textos(page, '[data-subtotais-relatorio] tbody th'), ['Doença'], 'o subtotal por causa');
      await semProblemasDeLeiaute(page, largura, 'mortalidade');
      if (largura < 900) {
        const rol = await page.$eval('.tabela-relatorio-rolagem', (el) => ({ sw: el.scrollWidth, cw: el.clientWidth }));
        assert.ok(rol.sw > rol.cw, 'no celular, a tabela rola de lado dentro da caixa dela');
      }
      assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });
}
