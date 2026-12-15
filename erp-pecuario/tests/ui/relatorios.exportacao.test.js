'use strict';
/**
 * Fase 5, E5.3 (CONTRATOS, seção 74), nível 3 (Playwright): a planilha (XLSX) e o PDF gerados no servidor pela tela Relatórios.
 *  - Os botões "Gerar planilha (XLSX)" e "Gerar PDF" ao lado de "Baixar CSV", desligados sem prévia e sem linhas.
 *  - "Gerando arquivo…" (o botão travado e o aviso), sem prazo no aparelho (a conversão pode passar dos 45 s de uma consulta);
 *    pronto: o link do arquivo no Drive abre em NOVA ABA (target=_blank, rel=noopener), nunca um download dentro do iframe; o
 *    pedido leva os filtros da consulta na tela; o arquivo gravado = relatorio.obter (oráculo 7: XLSX e PDF).
 *  - Os erros: QUOTA (as novas tentativas do Cliente, a mensagem e "Tentar de novo"), falha do Drive (a mensagem clara e "Tentar
 *    de novo") e mais de 10 MB (a mensagem e o botão do CSV, que baixa o CSV montado no aparelho).
 *  - 1280 px e 360 px: sem rolagem horizontal da página e os alvos de toque, também com o link pronto e com o erro.
 * Roda por `npm run ui:check`.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const A = require('./apoio');
const R = require('../apoio-relatorios');

const { S } = A;
test.after(() => A.fecharBrowser());

const HOJE = Date.parse('2026-11-13T14:00:00Z');
const MB10 = 10 * 1024 * 1024;
async function textoTela(page, sel) { return (await page.textContent(sel)).replace(/\s+/g, ' ').trim(); }
/** Espera a prévia do relatório desenhada (os totais na tela e nenhum esqueleto). */
async function esperarPrevia(page, filtros) {
  await A.esperarServidor(page);
  await page.waitForFunction((f) => {
    const c = document.querySelector('[data-relatorio-corpo]');
    if (!c || c.querySelector('.esqueleto') || !c.querySelector('[data-totais-relatorio]')) return false;
    const fa = c.querySelector('[data-filtros-aplicados]');
    return !f || (fa && fa.textContent.indexOf(f) >= 0);
  }, filtros || null, { timeout: 10000 });
}
async function semProblemasDeLeiaute(page, largura, onde) {
  const r = await A.semRolagemHorizontal(page);
  assert.ok(r.sw <= r.cw, onde + ': sem rolagem horizontal da página a ' + largura + ' px (' + r.sw + ' > ' + r.cw + ')');
  if (largura < 900) assert.deepEqual(await A.alvosDeToque(page, '#conteudo'), [], onde + ': alvos de toque');
}
/** Clica no botão de exportação e espera o estado final (PRONTO, ERRO ou GRANDE_DEMAIS). */
async function gerar(page, formato) {
  await page.click('button[data-exportar="' + formato + '"]');
  await page.waitForSelector('[data-exportacao="PRONTO"], [data-exportacao="ERRO"], [data-exportacao="GRANDE_DEMAIS"]', { timeout: 15000 });
  return page.getAttribute('[data-exportacao]', 'data-exportacao');
}
/** O link pronto: abre em nova aba (a página falsa do Drive), sem download na página do app. */
async function abrirLink(a, s) {
  const { page } = a;
  const link = await page.$eval('[data-exportacao="PRONTO"] a[data-arquivo-exportado]', (el) => ({ href: el.getAttribute('href'), alvo: el.getAttribute('target'), rel: el.getAttribute('rel'), id: el.dataset.arquivoExportado, texto: el.textContent.trim() }));
  assert.deepEqual([link.alvo, link.rel, link.texto], ['_blank', 'noopener', 'Abrir o arquivo'], 'nova aba, nunca download dentro do iframe');
  const f = s.gas.drive.arquivo(link.id);
  const pastas = JSON.parse(s.props().DRIVE_FOLDERS);
  assert.ok(f && !f.trashed && f.parents.indexOf(pastas.exportacoes) >= 0, 'o arquivo do link está em ERP Pecuário/Exportações');
  assert.ok(link.href.indexOf(link.id) >= 0 && /^https:\/\//.test(link.href));
  let baixou = false;
  const aoBaixar = () => { baixou = true; };
  page.on('download', aoBaixar);
  const [aba] = await Promise.all([a.ctx.waitForEvent('page'), page.click('[data-exportacao="PRONTO"] a[data-arquivo-exportado]')]);
  await aba.waitForLoadState();
  assert.equal(aba.url(), link.href, 'a nova aba abre o link do arquivo');
  await aba.close();
  page.off('download', aoBaixar);
  assert.equal(baixou, false, 'nenhum download na página do app');
  return { link, arquivo: f };
}

test('XLSX e PDF pelo servidor (1280 px): botões desligados sem linhas; "Gerando arquivo…" sem prazo no aparelho; o link abre em nova aba; o pedido leva os filtros da tela; o arquivo gravado = relatorio.obter', async () => {
  const s = A.sistema();
  R.massaVariada(s);
  const a = await A.abrir(s, { largura: 1280, hash: 'relatorios/inventario', relogio: HOJE });
  const { page } = a;
  await a.ctx.route('https://drive.google.com/**', (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!doctype html><title>Drive</title><h1>Arquivo no Drive</h1>' }));
  try {
    await A.esperarTela(page, '1. Inventário atual');
    await esperarPrevia(page);
    assert.deepEqual(await page.$$eval('#conteudo .acoes button', (els) => els.map((e) => e.textContent.trim())).then((t) => t.slice(0, 4)), ['Ver relatório', 'Baixar CSV', 'Gerar planilha (XLSX)', 'Gerar PDF']);
    assert.equal(await page.isDisabled('button[data-exportar="XLSX"]'), false);
    // "Gerando arquivo…": a resposta demora 60 s (mais que os 45 s de uma consulta comum) e o aparelho espera, sem "Sem resposta".
    await page.evaluate(() => { window.__gas.atrasar = (p) => (p.rota === 'relatorio.exportar' ? 60000 : null); });
    await page.click('button[data-exportar="XLSX"]');
    await page.waitForSelector('[data-exportacao="GERANDO"]');
    assert.match(await textoTela(page, '[data-exportacao="GERANDO"]'), /Gerando a planilha \(XLSX\) no Google Drive com todas as linhas do relatório\. Pode levar até um minuto\./);
    assert.equal(await textoTela(page, 'button[data-exportar="XLSX"]'), 'Gerando arquivo…');
    assert.equal(await page.isDisabled('button[data-exportar="XLSX"]'), true, 'sem duplo clique');
    assert.equal(await page.isDisabled('button[data-exportar="PDF"]'), true, 'um arquivo por vez');
    await page.clock.fastForward(50000);
    assert.equal(await page.locator('[data-exportacao="GERANDO"]').count(), 1, 'passados 50 s, ainda gerando (sem prazo no aparelho)');
    assert.equal(await page.locator('#conteudo [data-erro]').count(), 0);
    await page.clock.fastForward(11000);
    await page.waitForSelector('[data-exportacao="PRONTO"]', { timeout: 15000 });
    await page.evaluate(() => { window.__gas.atrasar = null; });
    // O pedido leva os filtros da tela com a data de posição que o servidor resolveu na prévia (revisão da Fase 5, rodada 3, achado 4;
    // expectativa mudada de propósito, CONTRATOS, 85.10): antes ia sem ela e o arquivo resolvia "hoje" de novo.
    assert.deepEqual(a.pedidos('relatorio.exportar').map((p) => p.dados), [{ id: 'inventario', filtros: { data: '2026-11-13' }, formato: 'XLSX' }]);
    const t0 = R.todasAsPaginas(s, 'inventario', {}, 1000);
    const nome = 'relatorio-01-inventario-2026-11-13-1000.xlsx';
    assert.match(await textoTela(page, '[data-exportacao="PRONTO"]'), new RegExp('Arquivo XLSX pronto: 6 linhas, dados de 13/11/2026 10:00\\. Fica na pasta ERP Pecuário/Exportações do seu Google Drive por 7 dias\\.' + nome.replace(/\./g, '\\.') + 'Abrir o arquivo'));
    assert.equal(await textoTela(page, 'button[data-exportar="XLSX"]'), 'Gerar planilha (XLSX)');
    assert.equal(await page.isDisabled('button[data-exportar="XLSX"]'), false);
    const x = await abrirLink(a, s);
    const planilha = A.js(s.gas.exec(() => s.G.FileService.porta().lerXlsx(x.link.id)));
    assert.deepEqual(R.oraculoXlsx(planilha, t0.primeira, t0.linhas, t0.primeira), [], 'o XLSX do link × relatorio.obter');
    await semProblemasDeLeiaute(page, 1280, 'XLSX pronto');

    // O PDF com o filtro de pasto (o pedido leva os filtros da consulta na tela).
    await page.selectOption('#rel-pasture_id', { label: 'Pasto A' });
    await page.click('button:has-text("Ver relatório")');
    await esperarPrevia(page, 'Pasto: Pasto A');
    assert.equal(await gerar(page, 'PDF'), 'PRONTO');
    // Com a data de posição resolvida na prévia (rodada 3, achado 4; CONTRATOS, 85.10).
    assert.deepEqual(a.pedidos('relatorio.exportar')[1].dados, { id: 'inventario', filtros: { pasture_id: S.PASTOS.A, data: '2026-11-13' }, formato: 'PDF' });
    const p = await abrirLink(a, s);
    assert.equal(p.arquivo.mimeType, 'application/pdf');
    const t1 = R.todasAsPaginas(s, 'inventario', { pasture_id: S.PASTOS.A }, 1000);
    assert.deepEqual(R.oraculoPdf(s.gas.drive.conteudo(p.link.id), t1.primeira, t1.linhas, t1.primeira), [], 'o PDF do link × relatorio.obter');
    // O PDF mostra as linhas que a tela mostra (a primeira coluna, na mesma ordem).
    const html = s.gas.drive.conteudo(p.link.id).toString('utf8');
    const naTela = await page.$$eval('.tabela-relatorio tbody th.coluna-fixa', (els) => els.map((e) => e.textContent.trim()));
    assert.deepEqual(R.tabelaHtml(html.slice(html.indexOf('<!DOCTYPE')), 'dados').slice(1).map((l) => l[0]), naTela);
    // Sem linhas: os botões dos arquivos desligados, como o do CSV.
    const bezerro = s.tabela('CATEGORIAS').find((c) => c.codigo === 'BEZERRO').category_id;
    await page.selectOption('#rel-category_id', bezerro);
    await page.click('button:has-text("Ver relatório")');
    await esperarPrevia(page, 'Categoria: Bezerro');
    assert.deepEqual([await page.isDisabled('button:has-text("Baixar CSV")'), await page.isDisabled('button[data-exportar="XLSX"]'), await page.isDisabled('button[data-exportar="PDF"]')], [true, true, true]);
    assert.equal(a.pedidos('relatorio.exportar').length, 2);
    assert.deepEqual(await page.evaluate(() => window.__gas.violacoes), []);
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

test('CT-16 no celular (360 px): a planilha com as 97 linhas pelo servidor; o link pronto e o nome do arquivo cabem na tela; sem rolagem horizontal e com os alvos de toque; o XLSX com "=SOMA(A1)" neutralizado e "0012" como texto', async () => {
  const s = A.sistema();
  R.massaCt08(s, { ct16: true });
  const a = await A.abrir(s, { largura: 360, hash: 'relatorios/inventario', relogio: HOJE });
  const { page } = a;
  await a.ctx.route('https://drive.google.com/**', (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!doctype html><title>Drive</title><h1>Arquivo no Drive</h1>' }));
  try {
    await A.esperarTela(page, '1. Inventário atual');
    await esperarPrevia(page);
    await semProblemasDeLeiaute(page, 360, 'prévia com os quatro botões');
    assert.equal(await gerar(page, 'XLSX'), 'PRONTO');
    assert.match(await textoTela(page, '[data-exportacao="PRONTO"]'), /Arquivo XLSX pronto: 97 linhas, dados de 13\/11\/2026 10:00\./);
    await semProblemasDeLeiaute(page, 360, 'XLSX pronto');
    const x = await abrirLink(a, s);
    const cel = A.js(s.gas.exec(() => s.G.FileService.porta().lerXlsx(x.link.id))).abas[0].celulas;
    const t = R.todasAsPaginas(s, 'inventario', {}, 1000);
    assert.deepEqual(R.oraculoXlsx({ abas: [{ nome: 'Relatório', celulas: cel }] }, t.primeira, t.linhas, t.primeira), []);
    const linha = cel.find((l) => l[1] && l[1].valor === '0012');
    assert.deepEqual([linha[1].tipo, linha[2].valor], ['texto', "'=SOMA(A1)"]);
    assert.equal(await gerar(page, 'PDF'), 'PRONTO');
    await semProblemasDeLeiaute(page, 360, 'PDF pronto');
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

test('os erros da exportação (360 px): QUOTA com as novas tentativas e "Tentar de novo"; falha do Drive com a mensagem clara; mais de 10 MB com a oferta do CSV, que baixa o CSV montado no aparelho', async () => {
  const s = A.sistema();
  R.massaVariada(s);
  const a = await A.abrir(s, { largura: 360, hash: 'relatorios/inventario', relogio: HOJE });
  const { page } = a;
  try {
    await A.esperarTela(page, '1. Inventário atual');
    await esperarPrevia(page);
    // QUOTA: o Drive recusa pelo ritmo; o Cliente espera 10, 20 e 30 s com o aviso; esgotada, a mensagem e "Tentar de novo".
    const espera = (n, seg) => page.waitForFunction(([k, sg]) => new RegExp('O Google limitou o ritmo; tentando de novo em ' + sg + ' s \\(' + k + ' de 3\\)').test(document.getElementById('faixas').textContent + ' ' + document.getElementById('conteudo').textContent), [n, seg], { timeout: 15000 });
    s.gas.cota.ligar({ servicos: ['drive'], leituras: 0, gravacoes: 0, janelaMs: 3600000 });
    await page.click('button[data-exportar="XLSX"]');
    await page.waitForSelector('[data-exportacao="GERANDO"]');
    await espera(1, 10);
    await page.clock.fastForward(10000);
    await espera(2, 20);
    await page.clock.fastForward(20000);
    await espera(3, 30);
    await page.clock.fastForward(30000);
    await page.waitForSelector('[data-exportacao="ERRO"] [data-erro="QUOTA"]', { timeout: 15000 });
    assert.equal(a.pedidos('relatorio.exportar').length, 4, 'a primeira e as três novas tentativas');
    assert.match(await textoTela(page, '[data-exportacao="ERRO"]'), /O Google limitou o ritmo.*Aguarde um minuto e tente de novo.*Tentar de novo/);
    assert.equal(await textoTela(page, 'button[data-exportar="XLSX"]'), 'Gerar planilha (XLSX)', 'o botão destravado');
    await semProblemasDeLeiaute(page, 360, 'QUOTA');
    s.gas.cota.desligar();
    await page.click('[data-exportacao="ERRO"] button:has-text("Tentar de novo")');
    await page.waitForSelector('[data-exportacao="PRONTO"]', { timeout: 15000 });
    // Falha do Drive na conversão: a mensagem clara do servidor e "Tentar de novo".
    s.gas.drive.falharNaProxima('export', 500, 'Internal Error');
    assert.equal(await gerar(page, 'XLSX'), 'ERRO');
    const erro = await textoTela(page, '[data-exportacao="ERRO"] [data-erro="INTERNAL"]');
    assert.match(erro, /O Google Drive não conseguiu converter o relatório em planilha XLSX \(código 500\)\. Tente de novo em instantes; se continuar, use "Baixar CSV"\./);
    assert.doesNotMatch(erro.replace(/Detalhes técnicos.*$/, ''), /Internal Error|GoogleJsonResponseException/);
    await semProblemasDeLeiaute(page, 360, 'falha do Drive');
    await page.click('[data-exportacao="ERRO"] button:has-text("Tentar de novo")');
    await page.waitForSelector('[data-exportacao="PRONTO"]', { timeout: 15000 });
    // Mais de 10 MB: a mensagem do servidor e o botão do CSV.
    s.gas.drive.definirTamanhoDaProximaExportacao(MB10 + 1);
    assert.equal(await gerar(page, 'XLSX'), 'GRANDE_DEMAIS');
    assert.match(await textoTela(page, '[data-exportacao="GRANDE_DEMAIS"]'), /passou de 10 MB, o limite do Google para gerar planilha e PDF\. Use "Baixar CSV"/);
    await semProblemasDeLeiaute(page, 360, 'mais de 10 MB');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-exportacao="GRANDE_DEMAIS"] button:has-text("Baixar CSV")')]);
    const t = R.todasAsPaginas(s, 'inventario', {}, 1000);
    assert.deepEqual(R.oraculoCsv(fs.readFileSync(await dl.path(), 'utf8'), t.primeira, t.linhas), [], 'o CSV montado no aparelho');
    const pastas = JSON.parse(s.props().DRIVE_FOLDERS);
    const temporarias = s.gas.drive.fotografar().arquivos.map((x) => x[1]).filter((f) => f.parents.indexOf(pastas.exportacoes) >= 0 && f.appProperties && f.appProperties.erp_tipo === 'EXPORTACAO_TEMPORARIA');
    assert.ok(temporarias.length >= 3 && temporarias.every((f) => f.trashed), 'as temporárias, também as das falhas, na lixeira');
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});
