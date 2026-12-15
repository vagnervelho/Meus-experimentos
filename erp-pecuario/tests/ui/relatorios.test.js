'use strict';
/**
 * Fase 5, etapa BASE (CONTRATOS, seção 71), nível 3 (Playwright): a tela Relatórios (Reports.html), sob demanda.
 *  - Fora da página inicial; o menu pede a tela uma vez; a lista traz só os relatórios entregues, com o número do 08, seção 13.
 *  - O Inventário atual (relatório 1): só os filtros que ele aceita, com os padrões do 08; os totais e as linhas do servidor; a
 *    célula vazia com o motivo; o filtro de pasto pelo servidor; o CSV baixado (BOM, ";", título, filtros, "Dados de", os totais
 *    do servidor) igual a relatorio.obter (o oráculo 6 de tests/apoio-relatorios.js, sobre o arquivo que o navegador baixou).
 *  - No celular (360 px), o CT-16 nível 1 na massa do CT-08: 97 linhas, a prévia paginada (50 + 47), a página sem rolagem
 *    horizontal e a tabela rolando de lado com a primeira coluna fixa, os alvos de toque; o CSV com as 97 linhas, o nome
 *    "=SOMA(A1)" neutralizado só no arquivo e o brinco "0012" como texto.
 *  - O CSV em várias partes (tamanho máximo pequeno pelo servidor de teste): uma parte por pedido, a versão dos dados conferida
 *    entre elas; os dados mudam no meio → recomeça uma vez; mudam sempre → "Os dados mudaram".
 *  - Os filtros genéricos (catálogo falso pelo servidor de teste): o período (De/Até), o animal e o parceiro; o dinheiro, a data e
 *    o percentual formatados; o total vazio com o motivo e o estimado.
 *  - Os estados: carregando, vazio (o CSV desligado), recusa da data futura (o campo marcado), falha de rede (lista, prévia e
 *    arquivo, com "Tentar de novo"), QUOTA (a espera e a mensagem da consulta) e relatório que não está na lista.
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
// Fase 5, relatórios 10 a 17 (CONTRATOS, seção 75; expectativa mudada de propósito): a lista tem os 17 relatórios do 08, seção 13.
const TODOS = ['1 Inventário atual', '2 Inventário por pasto', '3 Histórico de movimentações', '4 Histórico individual', '5 Nascimentos', '6 Compras', '7 Vendas', '8 Pesagens', '9 Desempenho por categoria',
  '10 Desempenho por pasto', '11 Histórico sanitário', '12 Reprodução', '13 Mortalidade', '14 Custos por animal', '15 Custos por pasto', '16 Fluxo financeiro', '17 Patrimônio pecuário'];
const telas = (a) => a.pedidos('sistema.tela').map((p) => p.dados.nome);
/** Os pedidos de tela sem os do curral e do tronco, que a Início traz em segundo plano (revisão da Fase 3, rodada 2, achado 18). */
const pedidas = (a) => telas(a).filter((n) => n !== 'Weights' && n !== 'Reproduction');
async function textoTela(page, sel) { return (await page.textContent(sel)).replace(/\s+/g, ' ').trim(); }
async function textos(page, sel) { return page.$$eval(sel, (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim())); }
async function totais(page) {
  return page.$$eval('[data-totais-relatorio] dd[data-total]', (els) => Object.fromEntries(els.map((e) => [e.dataset.total, e.textContent.replace(/\s+/g, ' ').trim()])));
}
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
async function baixar(page) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('button:has-text("Baixar CSV")')]);
  return { nome: dl.suggestedFilename(), texto: fs.readFileSync(await dl.path(), 'utf8') };
}
async function semProblemasDeLeiaute(page, largura, onde) {
  const r = await A.semRolagemHorizontal(page);
  assert.ok(r.sw <= r.cw, onde + ': sem rolagem horizontal da página a ' + largura + ' px (' + r.sw + ' > ' + r.cw + ')');
  if (largura < 900) assert.deepEqual(await A.alvosDeToque(page, '#conteudo'), [], onde + ': alvos de toque');
}

test('Relatórios sob demanda: o menu pede a tela uma vez; a lista com o número do §13; o Inventário com os filtros aceitos, os totais do servidor, a célula vazia com o motivo e o filtro de pasto; o CSV baixado = relatorio.obter (1280 px)', async () => {
  const s = A.sistema();
  R.massaVariada(s);
  const a = await A.abrir(s, { largura: 1280, hash: 'inicio', relogio: HOJE });
  const { page } = a;
  try {
    await A.esperarTela(page, 'Início');
    assert.equal(await page.evaluate(() => typeof window.TelaRelatorios), 'undefined', 'a página inicial não traz os relatórios');
    // Mais lento que o normal: o esqueleto aparece enquanto a tela vem.
    await page.evaluate(() => { window.__gas.atrasoMs = 400; });
    await page.click('#menu .menu-item:has-text("Relatórios")');
    await page.waitForSelector('#conteudo [data-tela-sob-demanda="Reports"] .esqueleto');
    await page.evaluate(() => { window.__gas.atrasoMs = 20; });
    await A.esperarTela(page, 'Relatórios');
    await page.waitForSelector('.lista-relatorios [data-relatorio="inventario"]');
    assert.deepEqual(pedidas(a), ['Reports'], 'um pedido de tela só');
    assert.equal(await page.locator('script[data-modulo="Reports"]').count(), 1, 'injetada uma vez');
    // Fase 5, relatórios 2 a 9 (CONTRATOS, seção 72): a lista cresceu de propósito (eram só o 1).
    assert.deepEqual(await textos(page, '.lista-relatorios .relatorio-link'), TODOS, 'só os relatórios entregues, com o número do 08, seção 13');
    assert.equal(await page.getAttribute('#menu .menu-item[data-rota="relatorios"]', 'aria-current'), 'page');
    await semProblemasDeLeiaute(page, 1280, 'lista');

    // O relatório 1: os filtros que ele aceita (D, Pr, Pa, S, C), com o padrão do 08 escrito.
    await page.click('.lista-relatorios a[data-rota="relatorios/inventario"]');
    await A.esperarTela(page, '1. Inventário atual');
    await esperarPrevia(page);
    assert.match(page.url(), /#\/relatorios\/inventario$/);
    assert.deepEqual(await page.$$eval('[data-filtros-relatorio] [data-filtro]', (els) => els.map((e) => e.dataset.filtro)), ['D', 'Pr', 'Pa', 'S', 'C'], 'só os filtros aceitos, na ordem do catálogo');
    // A primeira opção diz o vazio de cada filtro (revisão da Fase 5, rodada 3, achado 13; expectativa mudada de propósito, CONTRATOS, 85.10).
    assert.match(await textoTela(page, '[data-filtros-relatorio]'), /Data de posição.*Vazio = hoje\..*Propriedade.*Todas.*Pasto.*Todos.*Sexo.*Machos e fêmeas.*Categoria.*Todas/);
    assert.equal(await page.getAttribute('#rel-data', 'max'), '2026-11-13', 'a data de posição vai até hoje');
    // Os totais e as linhas vêm do servidor (relatorio.obter); o aparelho só formata.
    const r0 = R.obter(s, 'inventario', {});
    assert.deepEqual(await totais(page), { cabecas: '6', peso_kg: '1.520,0 (estimado)', ua: '3,38 (estimado)' });
    assert.match(await textoTela(page, '[data-gerado-em]'), /^Dados de 13\/11\/2026 10:00$/);
    assert.match(await textoTela(page, '[data-filtros-aplicados]'), /^Filtros: Data de posição: 13\/11\/2026; Propriedade: todas; Pasto: todos; Sexo: machos e fêmeas; Categoria: todas$/);
    assert.deepEqual(await textos(page, '.tabela-relatorio thead th'), r0.colunas.map((c) => c.rotulo));
    assert.deepEqual(await textos(page, '.tabela-relatorio tbody th.coluna-fixa'), r0.linhas.map((l) => l.valores.codigo), 'a primeira coluna (fixa) na ordem do servidor');
    assert.match(await textoTela(page, '[data-paginacao-relatorio]'), /Página 1 de 1 · 6 linhas/);
    // A célula vazia fica vazia, com o motivo (R-14), nunca zero.
    const semNasc = r0.linhas.find((l) => l.valores.brinco === '77');
    assert.equal(semNasc.valores.idade_meses, null);
    const idx = r0.colunas.findIndex((c) => c.id === 'idade_meses');
    const cel = await page.$eval('.tabela-relatorio tbody tr[data-chave="' + semNasc.chave + '"]', (tr, i) => tr.children[i].textContent.replace(/\s+/g, ' ').trim(), idx);
    assert.equal(cel, '— (' + r0.motivos[semNasc.motivos.idade_meses] + ')');
    assert.equal(a.pedidos('relatorio.obter').length, 1);
    assert.deepEqual(a.pedidos('relatorio.obter')[0].dados, { id: 'inventario', filtros: {}, pagina: 1, tamanho: 50 }, 'o pedido leva o id, os filtros, a página e o tamanho');

    // O filtro de pasto (pelo servidor).
    await page.selectOption('#rel-pasture_id', { label: 'Pasto A' });
    await page.click('button:has-text("Ver relatório")');
    await esperarPrevia(page, 'Pasto: Pasto A');
    assert.deepEqual(await totais(page), { cabecas: '3', peso_kg: '710,0 (estimado)', ua: '1,58 (estimado)' });
    assert.deepEqual(a.pedidos('relatorio.obter')[1].dados.filtros, { pasture_id: S.PASTOS.A });
    // O CSV: montado no aparelho, com todas as linhas da consulta; igual a relatorio.obter (oráculo 6).
    const { nome, texto } = await baixar(page);
    assert.equal(nome, 'relatorio-01-inventario-2026-11-13.csv');
    const t = R.todasAsPaginas(s, 'inventario', { pasture_id: S.PASTOS.A }, 1000);
    assert.deepEqual(R.oraculoCsv(texto, t.primeira, t.linhas), [], 'CSV × relatorio.obter');
    const linhas = texto.slice(1).split('\r\n');
    // A linha dos filtros tem ";" e vai entre aspas (uma célula só no Excel); depois, os avisos da consulta.
    assert.equal(linhas[1], '"Filtros: Data de posição: 13/11/2026; Propriedade: todas; Pasto: Pasto A; Sexo: machos e fêmeas; Categoria: todas"');
    assert.deepEqual(R.lerCsv(texto.slice(1)).slice(0, 6).map((l) => l.join(';')), ['Inventário atual', 'Filtros: Data de posição: 13/11/2026; Propriedade: todas; Pasto: Pasto A; Sexo: machos e fêmeas; Categoria: todas', 'Dados de 13/11/2026 10:00']
      .concat(t.primeira.avisos.map((x) => 'Aviso: ' + x.mensagem), ['']));
    assert.deepEqual(t.primeira.avisos.map((x) => x.codigo), ['COBERTURA', 'PARCIAL']);
    assert.ok(linhas.indexOf('Totais') > 0 && linhas.indexOf('Cabeças;3') > 0 && linhas.indexOf('Peso vivo total (kg);710;estimado') > 0 && linhas.indexOf('UA;1,58;estimado') > 0, 'os totais do servidor no arquivo: ' + JSON.stringify(linhas.slice(-12)));
    await page.waitForSelector('#conteudo .nota-ok');
    assert.match(await textoTela(page, '#conteudo .nota-ok'), /Arquivo relatorio-01-inventario-2026-11-13\.csv com 3 linhas \(dados de 13\/11\/2026 10:00\)/);
    assert.deepEqual(a.pedidos('relatorio.obter').slice(2).map((p) => [p.dados.pagina, p.dados.tamanho]), [[1, 1000]], 'o arquivo pede as páginas de 1000 linhas (aqui, uma)');

    // A data de posição passada (pelo servidor).
    await page.fill('#rel-data', '2026-06-15');
    await page.selectOption('#rel-pasture_id', '');
    await page.click('button:has-text("Ver relatório")');
    await esperarPrevia(page, 'Data de posição: 15/06/2026');
    assert.deepEqual(await totais(page), { cabecas: '7', peso_kg: '1.270,0 (estimado)', ua: '2,82 (estimado)' });
    // Ir e voltar não pede a tela de novo; os filtros escolhidos ficam enquanto a página está aberta.
    await A.ir(page, 'rebanho', 'Rebanho');
    await page.goBack();
    await A.esperarTela(page, '1. Inventário atual');
    await esperarPrevia(page, 'Data de posição: 15/06/2026');
    assert.equal(await page.inputValue('#rel-data'), '2026-06-15');
    assert.deepEqual(pedidas(a), ['Reports']);
    await semProblemasDeLeiaute(page, 1280, 'relatório');
    assert.deepEqual(await page.evaluate(() => window.__gas.violacoes), []);
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

test('CT-16 nível 1 no celular (360 px): 97 linhas na massa do CT-08; prévia paginada (50 + 47), a página sem rolagem horizontal e a tabela rolando de lado com a primeira coluna fixa; CSV com as 97 linhas, "=SOMA(A1)" neutralizado só no arquivo e "0012" como texto', async () => {
  const s = A.sistema();
  const m = R.massaCt08(s, { ct16: true });
  const a = await A.abrir(s, { largura: 360, hash: 'relatorios/inventario', relogio: HOJE });
  const { page } = a;
  try {
    await A.esperarTela(page, '1. Inventário atual');
    await esperarPrevia(page);
    const r0 = R.obter(s, 'inventario', {});
    const vazio = (k) => '— (' + r0.motivos[r0.totais[k].motivo] + ')';
    assert.deepEqual(await totais(page), { cabecas: '97', peso_kg: vazio(1), ua: vazio(2) }, 'sem peso: os totais de peso vazios com o motivo, nunca zero');
    assert.match(await textoTela(page, '[data-paginacao-relatorio]'), /Página 1 de 2 · 97 linhas/);
    assert.equal(await page.locator('.tabela-relatorio tbody tr').count(), 50);
    await semProblemasDeLeiaute(page, 360, 'prévia, página 1');
    // A tabela rola dentro da caixa dela, com a primeira coluna fixa.
    const rol = await page.$eval('.tabela-relatorio-rolagem', (el) => ({ sw: el.scrollWidth, cw: el.clientWidth }));
    assert.ok(rol.sw > rol.cw, 'a tabela é mais larga que a tela e rola de lado (' + rol.sw + ' × ' + rol.cw + ')');
    const fixa = await page.$eval('.tabela-relatorio-rolagem', (el) => {
      const th = el.querySelector('tbody tr th.coluna-fixa');
      const td = el.querySelector('tbody tr td');
      const antes = { th: th.getBoundingClientRect().left, td: td.getBoundingClientRect().left };
      el.scrollLeft = 200;
      const depois = { th: th.getBoundingClientRect().left, td: td.getBoundingClientRect().left, caixa: el.getBoundingClientRect().left };
      return { antes, depois, posicao: getComputedStyle(th).position, cab: getComputedStyle(el.querySelector('thead th.coluna-fixa')).position };
    });
    assert.equal(fixa.posicao, 'sticky');
    assert.equal(fixa.cab, 'sticky');
    assert.ok(Math.abs(fixa.depois.th - fixa.depois.caixa) <= 1, 'a primeira coluna fica no lugar: ' + JSON.stringify(fixa));
    assert.ok(fixa.depois.td < fixa.antes.td - 100, 'as outras colunas rolam: ' + JSON.stringify(fixa));
    // A página 2 (pelo servidor).
    await page.click('[data-paginacao-relatorio] button:has-text("Próxima")');
    await esperarPrevia(page);
    assert.match(await textoTela(page, '[data-paginacao-relatorio]'), /Página 2 de 2 · 97 linhas/);
    assert.equal(await page.locator('.tabela-relatorio tbody tr').count(), 47);
    assert.equal(await page.isDisabled('[data-paginacao-relatorio] button:has-text("Próxima")'), true);
    assert.deepEqual(a.pedidos('relatorio.obter').map((p) => [p.dados.pagina, p.dados.tamanho]), [[1, 50], [2, 50]]);
    // O animal "=SOMA(A1)" (brinco "0012"): na tela, o nome como está no banco.
    const ct16 = m.ct16;
    const ordem = R.todasAsPaginas(s, 'inventario', {}, 1000).linhas.findIndex((l) => l.chave === ct16.animal_id);
    assert.ok(ordem >= 0);
    if (ordem < 50) {
      await page.click('[data-paginacao-relatorio] button:has-text("Anterior")');
      await esperarPrevia(page);
    }
    const tela = await page.$eval('.tabela-relatorio tbody tr[data-chave="' + ct16.animal_id + '"]', (tr) => Array.from(tr.children).map((c) => c.textContent.trim()));
    assert.equal(tela[1], '0012');
    assert.equal(tela[2], '=SOMA(A1)', 'na tela, o nome como está no banco (o saneamento é só no arquivo)');
    await semProblemasDeLeiaute(page, 360, 'prévia');
    // O CSV com as 97 linhas (um pedido de 1000), = relatorio.obter; a célula "=" neutralizada só no arquivo.
    const antes = a.pedidos('relatorio.obter').length;
    const { nome, texto } = await baixar(page);
    assert.equal(nome, 'relatorio-01-inventario-2026-11-13.csv');
    assert.deepEqual(a.pedidos('relatorio.obter').slice(antes).map((p) => [p.dados.pagina, p.dados.tamanho]), [[1, 1000]]);
    const t = R.todasAsPaginas(s, 'inventario', {}, 1000);
    assert.equal(t.primeira.n_linhas, 97);
    assert.deepEqual(R.oraculoCsv(texto, t.primeira, t.linhas), [], 'CSV × relatorio.obter');
    const ls = R.lerCsv(texto.slice(1));
    const dados = ls.slice(ls.findIndex((l) => l[0] === 'Código') + 1);
    assert.equal(dados.findIndex((l) => l.length === 1 && l[0] === ''), 97, '97 linhas de dados antes dos totais');
    const noArquivo = dados.find((l) => l[0] === ct16.codigo_interno || l[1] === '0012');
    assert.equal(noArquivo[1], '0012', '"0012" fica texto, com o zero à esquerda');
    assert.equal(noArquivo[2], "'=SOMA(A1)", 'a célula "=" neutralizada no arquivo');
    assert.equal(t.linhas.find((l) => l.chave === ct16.animal_id).valores.nome, '=SOMA(A1)', 'intacta na consulta');
    assert.equal(s.tabela('ANIMAIS').find((x) => x.animal_id === ct16.animal_id).nome, '=SOMA(A1)', 'intacta no banco');
    await page.waitForSelector('#conteudo .nota-ok');
    assert.match(await textoTela(page, '#conteudo .nota-ok'), /com 97 linhas/);
    await semProblemasDeLeiaute(page, 360, 'depois do arquivo');
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

test('CSV em várias partes (tamanho máximo 40 pelo servidor de teste): uma parte por pedido com a versão conferida; os dados mudam no meio → recomeça uma vez; mudam sempre → "Os dados mudaram" (1280 px)', async () => {
  const s = A.sistema();
  R.massaCt08(s, { ct16: true });
  let gravarNoMeio = 0;
  let pedidosDePagina = 0;
  const servidor = (pedido, executar) => {
    if (pedido.rota === 'relatorio.catalogo') {
      const env = JSON.parse(executar());
      env.data.tamanho.maximo = 40;
      return JSON.stringify(env);
    }
    if (pedido.rota === 'relatorio.obter' && pedido.dados.tamanho === 40) {
      pedidosDePagina += 1;
      const out = executar();
      // Alguém grava entre as partes (um pasto novo muda a versão dos dados, sem mudar o inventário).
      if (gravarNoMeio > 0 && pedido.dados.pagina === 1) {
        gravarNoMeio -= 1;
        R.cmd(s, 'pasto.salvar', { campos: { property_id: S.PROP, nome: 'Pasto meio ' + pedidosDePagina + '-' + gravarNoMeio, posse: 'PROPRIO', status: 'ATIVO' } }, 'meio-' + pedidosDePagina + '-' + gravarNoMeio);
      }
      return out;
    }
    return executar();
  };
  const a = await A.abrir(s, { largura: 1280, hash: 'relatorios/inventario', relogio: HOJE, servidor });
  const { page } = a;
  try {
    await A.esperarTela(page, '1. Inventário atual');
    await esperarPrevia(page);
    // Sem ninguém gravar: 3 partes (40 + 40 + 17), as 97 linhas, = relatorio.obter.
    let { texto } = await baixar(page);
    await page.waitForSelector('#conteudo .nota-ok');
    assert.deepEqual(a.pedidos('relatorio.obter').filter((p) => p.dados.tamanho === 40).map((p) => p.dados.pagina), [1, 2, 3]);
    let t = R.todasAsPaginas(s, 'inventario', {}, 1000);
    assert.deepEqual(R.oraculoCsv(texto, t.primeira, t.linhas), [], 'CSV em 3 partes × relatorio.obter');
    // Gravam uma vez no meio: a montagem recomeça e o arquivo sai inteiro.
    gravarNoMeio = 1;
    pedidosDePagina = 0;
    ({ texto } = await baixar(page));
    await page.waitForSelector('#conteudo .nota-ok');
    assert.equal(pedidosDePagina, 5, 'a primeira parte, a segunda (a versão mudou: a volta para) e as três de novo — ' + pedidosDePagina);
    t = R.todasAsPaginas(s, 'inventario', {}, 1000);
    assert.deepEqual(R.oraculoCsv(texto, t.primeira, t.linhas), [], 'o arquivo da segunda volta × relatorio.obter');
    // Gravam sempre: desiste com "Os dados mudaram" e oferece tentar de novo.
    gravarNoMeio = 2;
    await page.click('button:has-text("Baixar CSV")');
    await page.waitForSelector('#conteudo [data-erro="CONFLICT"]');
    assert.match(await textoTela(page, '#conteudo [data-erro="CONFLICT"]'), /Os dados mudaram.*alguém gravou no meio.*Tentar de novo/);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#conteudo [data-erro="CONFLICT"] button:has-text("Tentar de novo")')]);
    t = R.todasAsPaginas(s, 'inventario', {}, 1000);
    assert.deepEqual(R.oraculoCsv(fs.readFileSync(await dl.path(), 'utf8'), t.primeira, t.linhas), []);
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

/**
 * Um relatório de teste (só no catálogo do servidor de teste) com os filtros P, An e Pc (as definições do próprio catálogo, como
 * relatorio.catalogo as serializa) e as colunas de data, dinheiro e percentual.
 */
function relatorioFalso(catalogoFiltros) {
  return {
    id: 'teste', numero: 18, titulo: 'Relatório de teste', descricao: 'Só para o teste dos filtros genéricos.', linha: 'um lançamento', ordem: 'data', agrupamento: null, datado: 'P',
    filtros: (catalogoFiltros || []).filter((f) => ['P', 'An', 'Pc'].indexOf(f.codigo) >= 0),
    colunas: [{ id: 'quando', rotulo: 'Data', tipo: 'data' }, { id: 'valor', rotulo: 'Valor', tipo: 'centavos' }, { id: 'parte', rotulo: 'Parte', tipo: 'percentual', casas: 1 }, { id: 'obs', rotulo: 'Obs.', tipo: 'texto' }],
    totais: [{ id: 'valor', rotulo: 'Valor total', tipo: 'centavos', regra: 'SOMA', coluna: 'valor' }, { id: 'media', rotulo: 'Parte média', tipo: 'percentual', casas: 1, regra: 'MEDIA', coluna: 'parte' }],
  };
}
function respostaFalsa(base, filtros) {
  const def = relatorioFalso();
  return Object.assign({}, base, {
    id: def.id, numero: def.numero, titulo: def.titulo, descricao: def.descricao, linha: def.linha, ordem: def.ordem, agrupamento: null, colunas: def.colunas,
    linhas: [
      { chave: 'x1', valores: { quando: '2026-03-10', valor: 123456, parte: 12.5, obs: '@nota' }, motivos: {} },
      { chave: 'x2', valores: { quando: '2026-04-01', valor: null, parte: null, obs: null }, motivos: { valor: 'SEM_PRECO', parte: 'SEM_PRECO' } },
    ],
    totais: [
      { id: 'valor', rotulo: 'Valor total', tipo: 'centavos', casas: 0, regra: 'SOMA', valor: 123456, motivo: null, n: 1, estimado: true, coluna: 'valor' },
      { id: 'media', rotulo: 'Parte média', tipo: 'percentual', casas: 1, regra: 'MEDIA', valor: null, motivo: 'SEM_PRECO', n: 0, estimado: false, coluna: 'parte' },
    ],
    n_linhas: 2, pagina: 1, tamanho: 50, n_paginas: 1,
    filtros: [
      { codigo: 'P', rotulo: 'Período', valores: { data_inicio: filtros.data_inicio || '2025-11-14', data_fim: filtros.data_fim || '2026-11-13' }, texto: 'de teste' },
      { codigo: 'An', rotulo: 'Animal', valores: { animal_id: filtros.animal_id || null }, texto: filtros.animal_id ? 'um animal' : 'todos' },
      { codigo: 'Pc', rotulo: 'Parceiro', valores: { partner_id: filtros.partner_id || null }, texto: filtros.partner_id ? 'um parceiro' : 'todos' },
    ],
    avisos: [{ codigo: 'COBERTURA', mensagem: 'Um lançamento sem preço.' }],
    motivo: null, motivos: { SEM_PRECO: 'sem preço na data' },
  });
}

test('filtros genéricos (catálogo falso pelo servidor de teste): o período (De/Até), o animal e o parceiro, só os aceitos; data, dinheiro e percentual formatados; total vazio com o motivo e o estimado, na tela e no CSV (360 px)', async () => {
  const s = A.sistema();
  A.semear(s);
  const parceiro = R.cmd(s, 'parceiro.salvar', { campos: { nome: 'Fazenda Vizinha', tipos: ['FORNECEDOR'] } }, 'p-forn').partner_id;
  const animal = s.tabela('ANIMAIS').find((x) => x.brinco === '0457').animal_id;
  const servidor = (pedido, executar) => {
    if (pedido.rota === 'relatorio.catalogo') {
      const env = JSON.parse(executar());
      env.data.relatorios.push(relatorioFalso(env.data.filtros));
      return JSON.stringify(env);
    }
    if (pedido.rota === 'relatorio.obter' && pedido.dados.id === 'teste') {
      const env = JSON.parse(JSON.stringify(s.api({ rota: 'relatorio.obter', dados: { id: 'inventario' } })));
      env.data = respostaFalsa(env.data, pedido.dados.filtros);
      return JSON.stringify(env);
    }
    return executar();
  };
  const a = await A.abrir(s, { largura: 360, hash: 'relatorios', relogio: HOJE, servidor });
  const { page } = a;
  try {
    await A.esperarTela(page, 'Relatórios');
    await page.waitForSelector('.lista-relatorios [data-relatorio="teste"]');
    // Fase 5, relatórios 2 a 9: o falso passou do número 7 (hoje o de Vendas) para o 17, depois dos entregues; nos relatórios 10 a 17
    // (seção 75), para o 18 (o 17 agora é o Patrimônio pecuário).
    assert.deepEqual(await textos(page, '.lista-relatorios .relatorio-link'), TODOS.concat(['18 Relatório de teste']), 'o número do catálogo');
    await semProblemasDeLeiaute(page, 360, 'lista');
    await page.click('.lista-relatorios a[data-rota="relatorios/teste"]');
    await A.esperarTela(page, '18. Relatório de teste');
    await esperarPrevia(page);
    // Só os filtros aceitos: o período em duas datas (De/Até) com o padrão, o animal e o parceiro.
    assert.deepEqual(await page.$$eval('[data-filtros-relatorio] [data-filtro]', (els) => els.map((e) => e.dataset.filtro + ':' + e.id)), ['P:rel-data_inicio', 'P:rel-data_fim', 'An:rel-animal_id', 'Pc:rel-partner_id']);
    // A primeira opção diz o vazio do filtro ("Todos"; revisão da Fase 5, rodada 3, achado 13: antes "Todos (todos)"; CONTRATOS, 85.10).
    assert.match(await textoTela(page, '[data-filtros-relatorio]'), /De.*Até.*Vazio = os últimos 12 meses até hoje\..*Animal.*Todos.*Parceiro.*Todos/);
    assert.deepEqual(await page.$$eval('#rel-partner_id option', (os) => os.map((o) => o.textContent)), ['Todos', 'Fazenda Vizinha']);
    assert.ok((await page.$$eval('#rel-animal_id option', (os) => os.map((o) => o.textContent))).includes('0457'));
    await page.fill('#rel-data_inicio', '2026-01-01');
    await page.fill('#rel-data_fim', '2026-06-30');
    await page.selectOption('#rel-animal_id', animal);
    await page.selectOption('#rel-partner_id', parceiro);
    await page.click('button:has-text("Ver relatório")');
    await esperarPrevia(page, 'Animal: um animal');
    assert.deepEqual(a.pedidos('relatorio.obter').slice(-1)[0].dados, { id: 'teste', filtros: { data_inicio: '2026-01-01', data_fim: '2026-06-30', animal_id: animal, partner_id: parceiro }, pagina: 1, tamanho: 50 }, 'os filtros vão com os nomes do contrato');
    // A formatação pelo tipo da coluna; a célula vazia com o motivo; o total vazio com o motivo e o estimado.
    const linhas = await page.$$eval('.tabela-relatorio tbody tr', (trs) => trs.map((tr) => Array.from(tr.children).map((c) => c.textContent.replace(/\s+/g, ' ').trim())));
    assert.deepEqual(linhas, [['10/03/2026', 'R$ 1.234,56', '12,5%', '@nota'], ['01/04/2026', '— (sem preço na data)', '— (sem preço na data)', '—']]);
    assert.deepEqual(await totais(page), { valor: 'R$ 1.234,56 (estimado)', media: '— (sem preço na data)' });
    assert.equal(await page.getAttribute('[data-aviso="COBERTURA"]', 'data-aviso'), 'COBERTURA');
    await semProblemasDeLeiaute(page, 360, 'relatório de teste');
    // O CSV: a data em dd/mm/aaaa, o dinheiro em reais com vírgula, "@nota" neutralizada, o total estimado e o vazio com o motivo.
    const { nome, texto } = await baixar(page);
    assert.equal(nome, 'relatorio-18-teste-2026-11-13.csv');
    const ls = texto.slice(1).split('\r\n');
    assert.deepEqual(ls.slice(0, 5), ['Relatório de teste', '"Filtros: Período: de teste; Animal: um animal; Parceiro: um parceiro"', 'Dados de 13/11/2026 10:00', 'Aviso: Um lançamento sem preço.', '']);
    assert.deepEqual(ls.slice(5, 8), ['Data;Valor;Parte;Obs.', "10/03/2026;1234,56;12,5;'@nota", '01/04/2026;;;']);
    assert.deepEqual(ls.slice(8), ['', 'Totais', 'Valor total;1234,56;estimado', 'Parte média;;(sem preço na data)', '', 'Células vazias;Por quê', 'Valor;sem preço na data', 'Parte;sem preço na data', '']);
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

test('estados: carregando, vazio (CSV desligado), recusa da data futura (o campo marcado), falha de rede na lista, na prévia e no arquivo, QUOTA na consulta e relatório fora da lista (1280 px)', async () => {
  const s = A.sistema();
  R.massaVariada(s);
  const falhar = { catalogo: 0, obter: 0, arquivo: 0 };
  const servidor = (pedido, executar) => {
    if (pedido.rota === 'relatorio.catalogo' && falhar.catalogo > 0) { falhar.catalogo -= 1; return '{"__mock":"transporte"}'; }
    if (pedido.rota === 'relatorio.obter' && pedido.dados.tamanho === 50 && falhar.obter > 0) { falhar.obter -= 1; return '{"__mock":"transporte"}'; }
    if (pedido.rota === 'relatorio.obter' && pedido.dados.tamanho === 1000 && falhar.arquivo > 0) { falhar.arquivo -= 1; return '{"__mock":"transporte"}'; }
    return executar();
  };
  const a = await A.abrir(s, { largura: 1280, hash: 'inicio', relogio: HOJE, servidor });
  const { page } = a;
  try {
    await A.esperarTela(page, 'Início');
    // Sem rede ao buscar a lista: a mensagem e "Tentar de novo".
    falhar.catalogo = 1;
    await A.ir(page, 'relatorios', 'Relatórios');
    await page.waitForSelector('#conteudo [data-erro="TRANSPORTE"]');
    assert.match(await textoTela(page, '#conteudo [data-erro="TRANSPORTE"]'), /Sem conexão.*Tentar de novo/);
    await page.click('#conteudo [data-erro="TRANSPORTE"] button:has-text("Tentar de novo")');
    await page.waitForSelector('.lista-relatorios [data-relatorio="inventario"]');
    // Relatório que não está na lista.
    await A.ir(page, 'relatorios/naoexiste', 'Relatório');
    await page.waitForSelector('#conteudo [data-erro="NOT_FOUND"]');
    assert.match(await textoTela(page, '#conteudo [data-erro="NOT_FOUND"]'), /Este relatório não está na lista/);
    assert.equal(await page.isDisabled('button:has-text("Ver relatório")'), true);
    assert.equal(a.pedidos('relatorio.obter').length, 0, 'nada pedido ao servidor');
    // Carregando: o esqueleto enquanto a consulta vem.
    await page.evaluate(() => { window.__gas.atrasoMs = 400; });
    await page.evaluate(() => window.Roteador.ir('relatorios/inventario'));
    await page.waitForSelector('[data-relatorio-corpo] .esqueleto');
    assert.equal(await page.isDisabled('button:has-text("Baixar CSV")'), true, 'sem prévia, sem arquivo');
    await page.evaluate(() => { window.__gas.atrasoMs = 20; });
    await esperarPrevia(page);
    // Vazio: nenhuma linha com os filtros (nenhum bezerro): o CSV fica desligado.
    const bezerro = s.tabela('CATEGORIAS').find((c) => c.codigo === 'BEZERRO').category_id;
    await page.selectOption('#rel-category_id', bezerro);
    await page.click('button:has-text("Ver relatório")');
    await esperarPrevia(page, 'Categoria: Bezerro');
    assert.match(await textoTela(page, '[data-relatorio-corpo] .estado-vazio'), /Nenhuma linha com estes filtros/);
    assert.deepEqual(await totais(page), { cabecas: '0', peso_kg: '0,0', ua: '0,00' });
    assert.equal(await page.isDisabled('button:has-text("Baixar CSV")'), true, 'sem linhas, sem arquivo');
    await page.selectOption('#rel-category_id', '');
    // A data futura: o servidor recusa e o campo fica marcado.
    await page.fill('#rel-data', '2026-12-01');
    await page.click('button:has-text("Ver relatório")');
    await page.waitForSelector('#conteudo [data-erro="VALIDATION"]');
    assert.match(await textoTela(page, '#conteudo [data-erro="VALIDATION"]'), /A data 01\/12\/2026 ainda não chegou/);
    assert.equal(await page.getAttribute('#rel-data', 'aria-invalid'), 'true');
    assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.id), 'rel-data', 'o foco vai para o campo');
    await page.fill('#rel-data', '');
    // Sem rede na prévia: "Tentar de novo" traz a página.
    falhar.obter = 1;
    await page.click('button:has-text("Ver relatório")');
    await page.waitForSelector('#conteudo [data-erro="TRANSPORTE"]');
    await page.click('#conteudo [data-erro="TRANSPORTE"] button:has-text("Tentar de novo")');
    await esperarPrevia(page);
    assert.deepEqual(await totais(page), { cabecas: '6', peso_kg: '1.520,0 (estimado)', ua: '3,38 (estimado)' });
    // Sem rede ao montar o arquivo: a mensagem no lugar do aviso, e "Tentar de novo" baixa.
    falhar.arquivo = 1;
    await page.click('button:has-text("Baixar CSV")');
    await page.waitForSelector('#conteudo [data-erro="TRANSPORTE"]');
    assert.equal(await page.locator('.tabela-relatorio').count(), 1, 'a prévia continua na tela');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#conteudo [data-erro="TRANSPORTE"] button:has-text("Tentar de novo")')]);
    const t = R.todasAsPaginas(s, 'inventario', {}, 1000);
    assert.deepEqual(R.oraculoCsv(fs.readFileSync(await dl.path(), 'utf8'), t.primeira, t.linhas), []);
    // QUOTA: a consulta espera 10, 20 e 30 s com o aviso; esgotada, a mensagem da consulta; liberada, "Tentar de novo".
    const espera = (n, seg) => page.waitForFunction(([k, sg]) => new RegExp('O Google limitou o ritmo; tentando de novo em ' + sg + ' s \\(' + k + ' de 3\\)').test(document.getElementById('faixas').textContent + ' ' + document.getElementById('conteudo').textContent), [n, seg], { timeout: 15000 });
    const n0 = a.pedidos('relatorio.obter').length;
    s.gas.cota.ligar({ leituras: 0, janelaMs: 3600000 });
    await page.click('button:has-text("Ver relatório")');
    await espera(1, 10);
    await page.clock.fastForward(10000);
    await espera(2, 20);
    await page.clock.fastForward(20000);
    await espera(3, 30);
    await page.clock.fastForward(30000);
    await page.waitForSelector('#conteudo [data-erro="QUOTA"]', { timeout: 15000 });
    assert.equal(a.pedidos('relatorio.obter').length - n0, 4, 'a primeira e as três novas tentativas');
    const erro = await textoTela(page, '#conteudo [data-erro="QUOTA"]');
    assert.match(erro, /O Google limitou o ritmo/);
    assert.match(erro, /Aguarde um minuto e tente de novo/);
    s.gas.cota.desligar();
    await page.click('#conteudo [data-erro="QUOTA"] button:has-text("Tentar de novo")');
    await esperarPrevia(page);
    assert.deepEqual(await totais(page), { cabecas: '6', peso_kg: '1.520,0 (estimado)', ua: '3,38 (estimado)' });
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});
