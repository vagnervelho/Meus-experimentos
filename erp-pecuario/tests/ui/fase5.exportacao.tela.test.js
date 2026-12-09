'use strict';
/**
 * Aceitação da Fase 5 (c), nível 3 (Playwright): exportação × tela nos 17 relatórios (CONTRATOS, seções 72 a 75 e 78), na massa
 * conhecida (tests/apoio-relatorios-10a17.js, massa1017: todos os 17 com linhas).
 *  - A prévia de cada relatório na tela (Reports.html), a 1280 px e a 360 px = relatorio.obter: o título, "Filtros: ...", "Dados
 *    de ...", os avisos, os rótulos das colunas, cada célula de cada linha (o vazio com o motivo), os totais (o vazio com o
 *    motivo, o estimado marcado) e os subtotais — a tela só formata (CONTRATOS, seção 51).
 *  - O CSV baixado pela tela = relatorio.obter (todas as páginas).
 *  - O PDF DE VERDADE: o HTML que o servidor mandou converter (relatorio.exportar; o conversor falso guarda o HTML no fim do
 *    arquivo) impresso pelo Chromium (Skia, fontes subconjunto com ToUnicode, páginas comprimidas) e lido de volta pelo
 *    LeitorPdf: A4 deitado em todas as páginas e o texto do relatório na ordem (TestRunner.divergenciasPdf, a regra do CT-16
 *    nível 2); um total trocado aparece.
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
const limpo = (t) => String(t).replace(/\s+/g, ' ').trim();
const filtrosDe = (m, id) => (id === 'historico' ? { animal_id: m.id['101'] } : {});

/** O que a tela tem de escrever, tirado de relatorio.obter pela mesma regra de formatação dos arquivos (apoio-relatorios). */
function esperadoDaTela(r, motivos) {
  const motivo = (c) => (r.motivos && r.motivos[c]) || motivos[c] || c;
  const vazio = (m) => '—' + (m ? ' (' + m + ')' : '');
  const valorTotal = (t, x) => (x.valor === null ? vazio(motivo(x.motivo)) : R.textoDaTela(t, x.valor) + (x.estimado ? ' (estimado)' : ''));
  return {
    titulo: r.numero + '. ' + r.titulo,
    filtros: 'Filtros: ' + r.filtros.map((f) => f.rotulo + ': ' + f.texto).join('; '),
    dados: 'Dados de ' + r.gerado_em_local,
    avisos: r.avisos.map((a) => [a.codigo, a.mensagem]),
    colunas: r.colunas.map((c) => c.rotulo),
    linhas: r.linhas.map((l) => r.colunas.map((c) => {
      const v = l.valores[c.id];
      return v === null || v === undefined ? vazio(l.motivos && l.motivos[c.id] ? motivo(l.motivos[c.id]) : null) : R.textoDaTela(c, v);
    })),
    totais: r.totais.map((t) => [t.id, valorTotal(t, t)]),
    subtotais: r.subtotais && r.subtotais.grupos.length ? r.subtotais.grupos.map((g) => [g.valor === null ? '(sem ' + r.subtotais.rotulo.toLowerCase() + ')' : String(g.valor)].concat(r.totais.map((t, j) => valorTotal(t, g.totais[j])))) : [],
  };
}
/** A mesma coisa lida da tela. */
async function lidoDaTela(page) {
  return page.evaluate(() => {
    const t = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : null);
    const c = document.querySelector('[data-relatorio-corpo]');
    const tab = c.querySelector('table[data-relatorio-tabela]');
    const sub = c.querySelector('table[data-subtotais-relatorio]');
    return {
      titulo: t(document.querySelector('#conteudo h1')),
      filtros: t(c.querySelector('[data-filtros-aplicados]')),
      dados: t(document.querySelector('[data-gerado-em]')),
      avisos: Array.from(c.querySelectorAll('[data-aviso]')).map((e) => [e.dataset.aviso, t(e)]),
      colunas: tab ? Array.from(tab.querySelectorAll('thead th')).map(t) : [],
      linhas: tab ? Array.from(tab.querySelectorAll('tbody tr')).map((tr) => Array.from(tr.children).map(t)) : [],
      totais: Array.from(c.querySelectorAll('[data-totais-relatorio] dd[data-total]')).map((e) => [e.dataset.total, t(e)]),
      subtotais: sub ? Array.from(sub.querySelectorAll('tbody tr')).map((tr) => Array.from(tr.children).map(t)) : [],
      paginas: t(c.querySelector('[data-paginacao-relatorio] .suave')),
    };
  });
}
async function esperarPrevia(page) {
  await A.esperarServidor(page);
  await page.waitForFunction(() => {
    const c = document.querySelector('[data-relatorio-corpo]');
    return c && !c.querySelector('.esqueleto') && c.querySelector('[data-totais-relatorio]');
  }, null, { timeout: 10000 });
}
/** Abre o relatório na tela (os filtros dados pelos controles e "Ver relatório") e espera a prévia. */
async function abrirRelatorio(page, def, filtros) {
  await A.ir(page, 'relatorios/' + def.id, def.numero + '. ' + def.titulo);
  if (Object.keys(filtros).length) {
    for (const [campo, valor] of Object.entries(filtros)) await page.selectOption('#rel-' + campo, valor);
    await page.click('button:has-text("Ver relatório")');
  }
  await esperarPrevia(page);
  await page.waitForFunction((n) => { const e = document.querySelector('#conteudo h1'); return e && e.textContent.indexOf(n) >= 0; }, def.numero + '. ' + def.titulo, { timeout: 10000 });
}

for (const largura of [1280, 360]) {
  test('a prévia dos 17 relatórios na tela (' + largura + ' px) = relatorio.obter: título, filtros, "Dados de", avisos, colunas, cada célula, totais e subtotais; o CSV baixado = relatorio.obter; sem rolagem horizontal da página', async () => {
    const s = A.sistema();
    const m = massa1017(s);
    const cat = R.catalogo(s);
    const a = await A.abrir(s, { largura, hash: 'relatorios', relogio: HOJE });
    const { page } = a;
    const conferidos = {};
    try {
      await A.esperarTela(page, 'Relatórios');
      for (const def of cat.relatorios) {
        const filtros = filtrosDe(m, def.id);
        await abrirRelatorio(page, def, filtros);
        const r = R.obter(s, def.id, filtros);
        assert.ok(r.n_linhas > 0 && r.n_linhas <= cat.tamanho.padrao, def.id + ': com linhas, todas na primeira página da prévia');
        const tela = await lidoDaTela(page);
        const esperado = esperadoDaTela(r, cat.motivos);
        assert.equal(tela.paginas, 'Página 1 de 1 · ' + r.n_linhas + (r.n_linhas === 1 ? ' linha' : ' linhas'), def.id);
        delete tela.paginas;
        assert.deepEqual(tela, esperado, def.id + ' (' + largura + ' px): a tela × relatorio.obter');
        const [dl] = await Promise.all([page.waitForEvent('download'), page.click('button:has-text("Baixar CSV")')]);
        const t = R.todasAsPaginas(s, def.id, filtros, cat.tamanho.maximo);
        assert.deepEqual(R.oraculoCsv(fs.readFileSync(await dl.path(), 'utf8'), t.primeira, t.linhas), [], def.id + ': o CSV baixado × relatorio.obter');
        const rol = await A.semRolagemHorizontal(page);
        assert.ok(rol.sw <= rol.cw, def.id + ': sem rolagem horizontal da página (' + rol.sw + ' > ' + rol.cw + ')');
        conferidos[def.id] = esperado.linhas.length * esperado.colunas.length + esperado.totais.length;
      }
      assert.equal(Object.keys(conferidos).length, 17);
      assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });
}

test('o PDF de verdade dos 17: o HTML que o servidor mandou converter, impresso pelo Chromium e lido de volta (LeitorPdf), em A4 deitado e com o texto de relatorio.obter na ordem; um total trocado aparece', async () => {
  const s = A.sistema();
  const m = massa1017(s);
  const cat = R.catalogo(s);
  const nav = await A.browser();
  const ctx = await nav.newContext({ locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
  const page = await ctx.newPage();
  const paginas = {};
  try {
    for (const def of cat.relatorios) {
      const filtros = filtrosDe(m, def.id);
      const ex = R.chamar(s, 'relatorio.exportar', { id: def.id, filtros, formato: 'PDF' });
      assert.equal(ex.ok, true, def.id + ': ' + JSON.stringify(ex.error));
      const bytes = s.gas.drive.conteudo(ex.data.arquivo.id);
      const i = bytes.lastIndexOf('%HTML\n');
      assert.ok(i > 0, def.id + ': o HTML convertido está no PDF falso');
      await page.setContent(bytes.slice(i + 6).toString('utf8'));
      const pdf = await page.pdf({ preferCSSPageSize: true });
      const lido = A.js(s.G.LeitorPdf.ler(pdf.toString('latin1')));
      assert.deepEqual([lido.legivel, lido.problemas, lido.sem_fonte, lido.sem_mapa], [true, [], 0, 0], def.id + ': o PDF do Chromium se lê');
      assert.ok(lido.paginas.length >= 1 && lido.caixas.length === lido.paginas.length && lido.caixas.every((c) => c.largura === 842 && c.altura === 595), def.id + ': A4 deitado em toda página ' + JSON.stringify(lido.caixas));
      const t = R.todasAsPaginas(s, def.id, filtros, cat.tamanho.maximo);
      const tudo = Object.assign({}, t.primeira, { linhas: t.linhas });
      assert.deepEqual(A.js(s.G.TestRunner.divergenciasPdf(lido, tudo, ex.data.relatorio)), [], def.id + ': o texto do PDF × relatorio.obter');
      const trocado = A.js(tudo);
      const tt = trocado.totais.find((x) => typeof x.valor === 'number');
      if (tt) { tt.valor = 987654321; assert.equal(A.js(s.G.TestRunner.divergenciasPdf(lido, trocado, ex.data.relatorio)).length, 1, def.id + ': o total trocado aparece'); }
      paginas[def.id] = lido.paginas.length;
    }
    assert.equal(Object.keys(paginas).length, 17);
  } finally {
    await ctx.close();
  }
});
