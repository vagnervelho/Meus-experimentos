'use strict';
/**
 * O painel da tela Início na interface (nível 3, Playwright; Fase 5, E5.1; 08-ux-ui.md, seção 11; CONTRATOS, seção 73), sobre a
 * base de tests/ui/apoio-painel.js (marco zero 01/01/2026; hoje 13/11/2026):
 *  - 1280 px: as faixas (Topo com os 6 filtros, "Dados de dd/mm/aaaa hh:mm" no fuso da fazenda e Atualizar; Pendências; Rebanho
 *    com 7 cartões, Movimento com 4 e Financeiro com 3, com o caixa líquido ao lado), os números contados à mão, os cartões em 4
 *    colunas e os gráficos em 2; os 9 gráficos (G1 a G9), cada um com "Ver tabela" = o desenho = o servidor; o filtro de sexo
 *    pela barra (uma ida; "todos os sexos" em machos e fêmeas; o financeiro pelas alocações com o não atribuído; o caixa "—" com
 *    o motivo ao toque); a resposta guardada por (versão dos dados, filtros) e o "Atualizar" que pede de novo;
 *  - 360 px: os filtros numa folha com "Aplicar" (uma ida), o resumo do que vale, os cartões em 2 colunas e os gráficos
 *    empilhados, sem rolagem horizontal e com alvos de toque de 48 px;
 *  - Df antes do marco zero: todo cartão "—" com o motivo ao toque e a frase "dados insuficientes desde dd/mm/aaaa" nas séries;
 *    a série com um ponto só não desenha a linha;
 *  - falha de rede (Tentar de novo) e QUOTA (as três esperas, a mensagem da consulta e Tentar de novo).
 * Roda por `npm run ui:check`.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');
const P = require('./apoio-painel');

const { S } = A;
const RELOGIO = Date.parse('2026-11-13T14:00:00Z');
test.after(() => A.fecharBrowser());

async function textoTela(page, sel) { return (await page.textContent(sel)).replace(/\s+/g, ' ').trim(); }
const valor = (page, qual) => textoTela(page, '[data-indicador="' + qual + '"] .indicador-valor');
async function esperarPainel(page) {
  await A.esperarTela(page, 'Início');
  await page.waitForSelector('[data-secao="graficos"]');
  await A.esperarServidor(page);
}
/** O painel do servidor com os mesmos dados (o que a tela deve mostrar). */
function doServidor(s, dados) {
  const r = s.api({ rota: 'dashboard.obter', dados: dados || {} });
  assert.equal(r.ok, true);
  return r.data;
}
/**
 * Cada gráfico: as marcas do desenho ({x, serie, valor}) e as linhas da tabela "Ver tabela" (abre o details). O valor de cada
 * marca é o da célula (item, série) da tabela, pelo mesmo texto formatado.
 */
async function graficoETabela(page, id) {
  return page.evaluate((gid) => {
    const fig = document.querySelector('[data-grafico-id="' + gid + '"]');
    const det = fig.querySelector('details.grafico-tabela');
    if (det) det.open = true;
    const marcas = [...fig.querySelectorAll('svg [data-valor]')].map((m) => ({ x: m.dataset.x, serie: m.dataset.serie, valor: Number(m.dataset.valor), dica: ((m.querySelector('title') || {}).textContent || '').replace(/\s+/g, ' ').trim() }));
    const tab = fig.querySelector('table');
    const cab = tab ? [...tab.querySelectorAll('thead th')].map((t) => t.textContent.trim()) : [];
    const linhas = tab ? [...tab.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((td) => td.textContent.replace(/\s+/g, ' ').trim())) : [];
    return { marcas, cab, linhas, texto: fig.textContent.replace(/\s+/g, ' '), linhasSvg: fig.querySelectorAll('polyline.grafico-linha').length };
  }, id);
}
/**
 * As marcas do desenho batem com a tabela: o texto da célula da série começa com o texto da dica (o mesmo formatar). A série da
 * marca vem do data-serie (barras) ou do começo da dica (linhas com mais de uma série: "Receitas, 04/2026: R$ 120,00").
 */
function conferirDesenhoTabela(g, rot) {
  g.marcas.forEach((m) => {
    const linha = g.linhas.find((l) => l[0] === m.x);
    assert.ok(linha, rot + ': o item ' + m.x + ' está na tabela');
    const prefixo = m.dica.split(': ')[0];
    const serie = m.serie || (prefixo !== m.x ? prefixo.slice(0, prefixo.length - m.x.length - 2) : null);
    const col = serie ? g.cab.indexOf(serie) : 1;
    assert.ok(col > 0, rot + ': a série ' + serie + ' é coluna da tabela');
    const texto = m.dica.split(': ').slice(1).join(': ');
    assert.ok(texto && linha[col].indexOf(texto) === 0, rot + ': ' + m.x + ' / ' + m.serie + ' no desenho "' + texto + '" e na tabela "' + linha[col] + '"');
  });
}
const mesBr = (m) => m.slice(5, 7) + '/' + m.slice(0, 4);
const inteiro = (n) => new Intl.NumberFormat('pt-BR').format(n);
const reais = (c) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(c / 100).replace(/ /g, ' ');

test('painel a 1280 px: as faixas com os números contados à mão, os 9 gráficos com "Ver tabela" = desenho = servidor, o filtro pela barra (E, A e N), a resposta guardada e o Atualizar', async () => {
  const s = A.sistema();
  P.semearPainel(s);
  const a = await A.abrir(s, { largura: 1280, hash: 'inicio' });
  const { page } = a;
  try {
    await esperarPainel(page);
    assert.equal(await textoTela(page, '[data-gerado-em]'), 'Dados de 13/11/2026 10:00', 'geradoEm no fuso da fazenda (Porto Velho)');
    assert.equal(await page.inputValue('#ini-de'), '2025-12-01', 'período padrão: os últimos 12 meses');
    assert.equal(await page.inputValue('#ini-ate'), '2026-11-13');
    assert.deepEqual(await page.$$eval('[data-filtros-painel="barra"] select', (l) => l.map((x) => x.id)), ['ini-pr', 'ini-pa', 'ini-sx', 'ini-ct'], 'os 6 filtros: De, Até e os 4 de seleção');
    assert.equal(await page.isVisible('[data-abrir-filtros]'), false, 'no desktop a barra fica na tela (sem a folha)');
    assert.match(await textoTela(page, '[data-resumo-filtros]'), /^De 01\/12\/2025 a 13\/11\/2026 · fluxos desde 01\/01\/2026 \(marco zero\)$/);
    // Faixas na ordem do 08, seção 11, com 7 + 4 + 3 cartões.
    assert.deepEqual(await page.$$eval('#conteudo [data-secao]', (l) => l.map((x) => x.dataset.secao)), ['pendencias', 'rebanho', 'movimento', 'financeiro', 'distribuicao', 'graficos']);
    for (const [faixa, n] of [['rebanho', 7], ['movimento', 4], ['financeiro', 3]]) assert.equal(await page.locator('[data-secao="' + faixa + '"] [data-indicador]').count(), n, faixa);
    assert.match(await textoTela(page, '[data-secao="pendencias"]'), /sem brinco/);
    // Rebanho em 13/11: F1, F2, C2 e a bezerra; pesos vencidos (abril): 455 + 425 + 240 = 1.120,0 kg; a bezerra sem peso.
    assert.deepEqual([await valor(page, 'cabecas'), await valor(page, 'machos'), await valor(page, 'femeas'), await valor(page, 'ua'), await valor(page, 'peso-medio'), await valor(page, 'peso'), await valor(page, 'valor-estimado')],
      ['4', '0', '4', '2,49 UA', '373,3 kg', '1.120,0 kg', 'R$ 12.000,00']);
    assert.match(await textoTela(page, '[data-indicador="cabecas"]'), /posição em 13\/11\/2026/, 'cartão de posição com a data');
    assert.match(await textoTela(page, '[data-indicador="ua"]'), /100,0% do peso estimado/, 'item 8: a parte estimada da UA');
    assert.match(await textoTela(page, '[data-indicador="ua"]'), /1 cabeça sem peso, fora da UA/);
    assert.match(await textoTela(page, '[data-indicador="valor-estimado"]'), /4 de 4 cabeças valoradas \(100,0%\)/);
    // Movimento de 01/01 a 13/11 (o período começa antes do marco zero: a etiqueta uma vez, na faixa).
    assert.deepEqual([await valor(page, 'nascimentos'), await valor(page, 'compras'), await valor(page, 'vendas'), await valor(page, 'mortes')], ['1', '2 · R$ 5.000,00', '2 · R$ 8.000,00', '1']);
    assert.equal(await textoTela(page, '[data-secao="movimento"] [data-etiquetas-faixa]'), 'desde 01/01/2026 (marco zero)');
    // Financeiro: receita 8.000,00; custos 120,00 + 300,00; resultado 8.000,00 − 2.500,00 (C1 morreu) − 420,00; caixa: a energia paga.
    assert.deepEqual([await valor(page, 'receita-vendas'), await valor(page, 'custos'), await valor(page, 'resultado')], ['R$ 8.000,00', 'R$ 420,00', 'R$ 5.080,00']);
    assert.equal(await textoTela(page, '[data-indicador="resultado"] [data-caixa]'), 'Caixa líquido: -R$ 120,00');
    assert.match(await textoTela(page, '[data-indicador="resultado"]'), /Parcial: 2 cabeças saíram no período sem custo de aquisição conhecido/);
    assert.equal(await page.locator('[data-secao="financeiro"] .indicador-nota:has-text("Não atribu")').count(), 0, 'sem filtro de animal, sem o não atribuído');
    // Desktop: cartões em 4 colunas e gráficos em 2.
    const topos = await page.$$eval('[data-secao="rebanho"] [data-indicador]', (l) => l.map((x) => Math.round(x.getBoundingClientRect().top)));
    assert.equal(new Set(topos.slice(0, 4)).size, 1, 'os 4 primeiros cartões na mesma linha');
    assert.ok(topos[4] > topos[0], 'o 5º na linha de baixo');
    const g = await page.$$eval('[data-secao="graficos"] .grade-graficos > div', (l) => l.map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.left)]; }));
    assert.equal(g[0][0], g[1][0], 'G1 e G2 lado a lado');
    assert.ok(g[1][1] > g[0][1]);
    // Os 9 gráficos (G3 e G4 na faixa Distribuição: são os itens 16 e 15), linha nas evoluções e barras no resto.
    const tipos = await page.$$eval('[data-grafico-id]', (l) => l.map((x) => x.dataset.graficoId + ':' + x.dataset.grafico));
    assert.deepEqual(tipos.sort(), ['G1:linha', 'G2:barras', 'G3:barras', 'G4:barras', 'G5:linha', 'G6:barras', 'G7:barras', 'G8:linha', 'G9:linha']);
    // Ver tabela = desenho = servidor.
    const sv = doServidor(s, {});
    for (const id of ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9']) {
      const gt = await graficoETabela(page, id);
      assert.ok(gt.marcas.length > 0 && gt.linhas.length > 0, id + ': desenho e tabela');
      conferirDesenhoTabela(gt, id);
    }
    const g1 = await graficoETabela(page, 'G1');
    assert.deepEqual(g1.linhas.map((l) => [l[0], l[1].split(' (')[0]]), sv.series.rebanho.pontos.map((x) => [mesBr(x.mes), x.valor === null ? '—' : inteiro(x.valor)]), 'G1: a tabela é a série do servidor');
    assert.match(g1.linhas[0][1], /^— \(data anterior ao marco zero\)$/, 'mês antes do marco zero: "—" com o motivo, nunca zero');
    const g9 = await graficoETabela(page, 'G9');
    assert.deepEqual(g9.marcas.map((m) => [m.x, m.valor]), sv.series.valor_estimado.pontos.filter((x) => x.valor !== null).map((x) => [mesBr(x.mes), x.valor]), 'G9: o desenho é a série do servidor');
    assert.match(g9.linhas[1][1], /^— \(sem valor de referência\)$/, 'janeiro: sem preço vigente');
    const g4 = await graficoETabela(page, 'G4');
    assert.deepEqual(g4.linhas, [['Pasto A', '3 (1,54 UA)'], ['Pasto B', '1 (0,94 UA)']]);
    const g8 = await graficoETabela(page, 'G8');
    assert.deepEqual(g8.cab, ['Mês', 'Receitas', 'Custos']);
    assert.deepEqual(g8.linhas.find((l) => l[0] === '05/2026'), ['05/2026', reais(800000), reais(30000)]);
    // O filtro de sexo pela barra: uma ida ao servidor.
    const n0 = a.pedidos('dashboard.obter').length;
    await page.selectOption('#ini-sx', 'F');
    await page.click('[data-filtros-painel="barra"] button:has-text("Aplicar")');
    await page.waitForFunction(() => /Fêmeas/.test((document.querySelector('[data-resumo-filtros]') || {}).textContent || ''));
    await A.esperarServidor(page);
    const pedidos = a.pedidos('dashboard.obter').slice(n0);
    // Revisão da Fase 5, rodada 1 (CONTRATOS, seção 83, achado 4; expectativa mudada de propósito): o período padrão que os campos
    // mostram não vai no pedido (só o que a pessoa escolheu); antes ia, e o painel ficava preso no dia em que a tela abriu.
    assert.deepEqual(pedidos.map((p) => p.dados), [{ sexo: 'F' }], 'Aplicar = uma ida, com os filtros escolhidos');
    assert.deepEqual([await valor(page, 'cabecas'), await valor(page, 'machos'), await valor(page, 'femeas')], ['4', '0', '4']);
    assert.match(await textoTela(page, '[data-indicador="machos"]'), /todos os sexos/, 'tratamento E: machos ignora o filtro de sexo e diz');
    assert.match(await textoTela(page, '[data-indicador="femeas"]'), /todos os sexos/);
    // Tratamento A: o sal de F1 e F2 (200,00); a energia (120,00) sem animal fica no não atribuído; a receita é dos machos.
    assert.match(await textoTela(page, '[data-secao="financeiro"] [data-etiquetas-faixa]'), /pelas alocações aos animais do filtro/);
    assert.deepEqual([await valor(page, 'receita-vendas'), await valor(page, 'custos'), await valor(page, 'resultado')], ['R$ 0,00', 'R$ 200,00', '-R$ 200,00']);
    assert.match(await textoTela(page, '[data-indicador="custos"]'), /Não atribuídos: R\$ 120,00/);
    assert.match(await textoTela(page, '[data-indicador="receita-vendas"]'), /Não atribuída: R\$ 0,00/);
    // Tratamento N: o caixa "—", e o motivo ao toque.
    assert.equal(await page.getAttribute('[data-indicador="resultado"] [data-caixa]', 'data-caixa'), 'FILTRO_NAO_APLICAVEL');
    assert.equal(await page.isVisible('#mot-caixa'), false, 'o motivo aparece ao toque');
    await page.click('[data-indicador="resultado"] [data-caixa] button.indicador-sem-valor');
    assert.equal(await page.isVisible('#mot-caixa'), true);
    assert.match(await textoTela(page, '#mot-caixa'), /O filtro não se aplica: o caixa/);
    assert.equal(await page.getAttribute('[data-indicador="resultado"] [data-caixa] button', 'aria-expanded'), 'true');
    // A resposta guardada: "Limpar" volta ao painel sem filtro (já guardado) e ir e voltar não pede de novo.
    const n1 = a.pedidos('dashboard.obter').length;
    await page.click('[data-filtros-painel="barra"] button:has-text("Limpar")');
    await page.waitForFunction(() => !/Fêmeas/.test((document.querySelector('[data-resumo-filtros]') || {}).textContent || 'Fêmeas'));
    assert.equal(await valor(page, 'custos'), 'R$ 420,00');
    await A.ir(page, 'rebanho', 'Rebanho');
    await A.ir(page, 'inicio', 'Início');
    await page.waitForSelector('[data-secao="graficos"]');
    assert.equal(a.pedidos('dashboard.obter').length, n1, 'mesma versão dos dados e mesmos filtros: da memória, sem ida ao servidor');
    // "Atualizar" pede de novo: a morte gravada em outro aparelho aparece.
    s.registrar({ tipo: 'MORTE', campos: { event_date: '2026-11-10', causa: 'DOENCA' }, animais: [{ animal_id: s.tabela('ANIMAIS').find((x) => x.brinco === 'C2').animal_id }] }, 'morte-c2');
    await page.click('.tela-cabecalho button:has-text("Atualizar")');
    await page.waitForFunction(() => ((document.querySelector('[data-indicador="mortes"] .indicador-valor') || {}).textContent || '') === '2');
    assert.equal(a.pedidos('dashboard.obter').length, n1 + 1);
    assert.equal(await valor(page, 'cabecas'), '3');
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

test('painel a 360 px: os filtros numa folha com "Aplicar" (uma ida), o resumo, os cartões em 2 colunas, os gráficos empilhados, o "—" ao toque; sem rolagem horizontal e com alvos de 48 px', async () => {
  const s = A.sistema();
  P.semearPainel(s);
  const a = await A.abrir(s, { largura: 360, hash: 'inicio' });
  const { page } = a;
  try {
    await esperarPainel(page);
    assert.equal(await page.isVisible('[data-filtros-painel="barra"]'), false, 'no celular a barra não fica na tela');
    let r = await A.semRolagemHorizontal(page);
    assert.ok(r.sw <= r.cw, 'sem rolagem horizontal (' + r.sw + ' > ' + r.cw + ')');
    assert.deepEqual(await A.alvosDeToque(page, '#conteudo'), [], 'alvos de toque no painel');
    // Cartões em 2 colunas; gráficos empilhados.
    const topos = await page.$$eval('[data-secao="rebanho"] [data-indicador]', (l) => l.map((x) => Math.round(x.getBoundingClientRect().top)));
    assert.equal(topos[0], topos[1], '2 cartões por linha');
    assert.ok(topos[2] > topos[1]);
    const g = await page.$$eval('[data-secao="graficos"] .grade-graficos > div', (l) => l.map((x) => { const b = x.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.left)]; }));
    assert.ok(g[1][0] > g[0][0] && g[1][1] === g[0][1], 'gráficos um embaixo do outro');
    // A folha: Pasto B e maio; "Aplicar" = uma ida.
    const n0 = a.pedidos('dashboard.obter').length;
    await page.click('[data-abrir-filtros]');
    await page.waitForSelector('[role=dialog] [data-filtros-painel="folha"]');
    assert.match(await textoTela(page, '[role=dialog] h2'), /Filtros do painel/);
    assert.equal(await page.inputValue('#fol-de'), '2025-12-01', 'a folha abre com o que vale');
    await page.fill('#fol-de', '2026-05-01');
    await page.fill('#fol-ate', '2026-05-31');
    await page.selectOption('#fol-pa', S.PASTOS.B);
    assert.deepEqual(await A.alvosDeToque(page, '[role=dialog]'), [], 'alvos de toque na folha');
    await page.click('[role=dialog] button:has-text("Aplicar")');
    await page.waitForFunction(() => !document.querySelector('[role=dialog]') && /Pasto B/.test((document.querySelector('[data-resumo-filtros]') || {}).textContent || ''));
    await A.esperarServidor(page);
    assert.deepEqual(a.pedidos('dashboard.obter').slice(n0).map((p) => p.dados), [{ data_inicio: '2026-05-01', data_fim: '2026-05-31', pasture_id: S.PASTOS.B }]);
    assert.equal(await textoTela(page, '[data-resumo-filtros]'), 'De 01/05/2026 a 31/05/2026 · Pasto B');
    assert.equal(await textoTela(page, '[data-abrir-filtros]'), 'Filtros (1)');
    // Pasto B em 31/05: F2 (M2 foi vendido em 20/05, saindo do B); a distribuição por pasto ignora o filtro de pasto.
    assert.deepEqual([await valor(page, 'cabecas'), await valor(page, 'vendas'), await valor(page, 'compras')], ['1', '1 · R$ 4.000,00', '0 · R$ 0,00']);
    assert.match(await textoTela(page, '[data-secao="distribuicao"]'), /todos os pastos/);
    // O caixa com filtro de pasto: "—" e o motivo ao toque.
    await page.click('[data-indicador="resultado"] [data-caixa] button.indicador-sem-valor');
    assert.match(await textoTela(page, '#mot-caixa'), /O filtro não se aplica/);
    r = await A.semRolagemHorizontal(page);
    assert.ok(r.sw <= r.cw, 'sem rolagem horizontal com o filtro');
    assert.deepEqual(await A.alvosDeToque(page, '#conteudo'), []);
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

test('Df antes do marco zero: todo cartão "—" com o motivo ao toque, a mensagem do servidor e "dados insuficientes desde 01/01/2025" nas séries; a série de um ponto não desenha linha (1280 px)', async () => {
  const s = A.sistema();
  P.semearPainel(s);
  const a = await A.abrir(s, { largura: 1280, hash: 'inicio' });
  const { page } = a;
  try {
    await esperarPainel(page);
    // A série de um ponto só (G5: abril é o único mês com 5 pesagens): a frase do servidor, sem a linha.
    const g5 = await graficoETabela(page, 'G5');
    assert.equal(g5.linhasSvg, 0, 'um ponto não vira linha');
    assert.match(g5.texto, /Dados insuficientes desde 01\/01\/2026 para desenhar a linha \(só um mês com valor\)\./);
    assert.deepEqual(g5.linhas.find((l) => l[0] === '04/2026'), ['04/2026', '356,0 kg (n = 5)'], 'o n do mês ao lado da média');
    assert.match(g5.linhas.find((l) => l[0] === '02/2026')[1], /^— \(Só 2 pesagens no mês \(mínimo 5\)\.\)$/);
    await page.fill('#ini-de', '2025-01-01');
    await page.fill('#ini-ate', '2025-12-31');
    await page.click('[data-filtros-painel="barra"] button:has-text("Aplicar")');
    await page.waitForFunction(() => /01\/01\/2025 a 31\/12\/2025/.test((document.querySelector('[data-resumo-filtros]') || {}).textContent || ''));
    await A.esperarServidor(page);
    assert.match(await textoTela(page, '#conteudo'), /O período termina antes do marco zero \(01\/01\/2026\)/);
    const sem = await page.$$eval('[data-indicador]', (l) => l.map((x) => x.dataset.indicador + ':' + (x.dataset.semValor || '') + ':' + x.querySelector('.indicador-valor').textContent.trim()));
    assert.equal(sem.length, 14);
    sem.forEach((x) => assert.match(x, /^[a-z-]+:ANTERIOR_AO_MARCO_ZERO:—$/, 'R-14: "—", nunca zero (' + x + ')'));
    await page.click('[data-indicador="cabecas"] button.indicador-sem-valor');
    assert.equal(await textoTela(page, '#mot-cabecas'), 'Data anterior ao marco zero (01/01/2026): o sistema só conta o rebanho a partir dele.');
    for (const id of ['G1', 'G5', 'G8', 'G9']) assert.match((await graficoETabela(page, id)).texto, /Dados insuficientes desde 01\/01\/2025/, id);
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

test('falha de rede e QUOTA no painel: a mensagem clara, "Tentar de novo" e o painel de volta (1280 px)', async () => {
  const s = A.sistema();
  P.semearPainel(s);
  const a = await A.abrir(s, { largura: 1280, hash: 'inicio', relogio: RELOGIO });
  const { page } = a;
  try {
    await esperarPainel(page);
    // Sem rede: o "Atualizar" mostra o erro; "Tentar de novo" traz o painel. Fase 5, E5.4 (expectativa mudada de propósito): o
    // "Atualizar" é UMA ida (o painel com os alertas, dashboard.obter com com_alertas), não mais duas; então uma falha só.
    await page.evaluate(() => { window.__gas.falharTransporte = 1; });
    await page.click('.tela-cabecalho button:has-text("Atualizar")');
    await page.waitForSelector('#conteudo [data-erro="TRANSPORTE"]');
    assert.match(await textoTela(page, '#conteudo [data-erro="TRANSPORTE"]'), /Sem conexão com o servidor/);
    await page.click('#conteudo [data-erro="TRANSPORTE"] button:has-text("Tentar de novo")');
    await esperarPainel(page);
    assert.equal(await valor(page, 'cabecas'), '4');
    // QUOTA: a consulta espera 10, 20 e 30 s com o aviso; esgotada, a mensagem da consulta; liberada, "Tentar de novo".
    const espera = (n, seg) => page.waitForFunction(([k, sg]) => new RegExp('O Google limitou o ritmo; tentando de novo em ' + sg + ' s \\(' + k + ' de 3\\)').test(document.getElementById('faixas').textContent + ' ' + document.getElementById('conteudo').textContent), [n, seg], { timeout: 15000 });
    s.gas.cota.ligar({ leituras: 0, janelaMs: 3600000 });
    await page.click('.tela-cabecalho button:has-text("Atualizar")');
    await espera(1, 10);
    await page.clock.fastForward(10000);
    await espera(2, 20);
    await page.clock.fastForward(20000);
    await espera(3, 30);
    await page.clock.fastForward(30000);
    await page.waitForSelector('#conteudo [data-erro="QUOTA"]', { timeout: 15000 });
    const erro = await textoTela(page, '#conteudo [data-erro="QUOTA"]');
    assert.match(erro, /O Google limitou o ritmo/);
    assert.match(erro, /Aguarde um minuto e tente de novo/);
    assert.equal(await page.isVisible('[data-filtros-painel="barra"]'), true, 'os filtros continuam na tela');
    s.gas.cota.desligar();
    await page.click('#conteudo [data-erro="QUOTA"] button:has-text("Tentar de novo")');
    await esperarPainel(page);
    assert.equal(await valor(page, 'custos'), 'R$ 420,00');
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});
