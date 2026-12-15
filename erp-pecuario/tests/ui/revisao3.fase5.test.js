'use strict';
/**
 * Fase 5, conserto da revisão (rodada 3; CONTRATOS, seção 85), nível 3 (Playwright): os achados de tela, cada um escrito antes do
 * conserto e conferido falhando no código de antes:
 *  - achado 4: o CSV, o XLSX e o PDF pediam os filtros da tela sem o que o servidor resolveu na prévia: passada a meia-noite da
 *    fazenda entre a prévia e o toque, o arquivo vinha de outra data de posição (o animal morto no dia novo sumia);
 *  - achado 5 (a parte da tela): o CSV da base de teste não tinha a marca nem o prefixo do nome que o XLSX e o PDF têm;
 *  - achado 10: o filtro Animal só listava o rebanho ativo: o histórico, as pesagens e o custo de quem saiu não se pediam pela tela;
 *  - achado 11 (a parte da tela): dois pastos de mesmo nome em propriedades diferentes ficavam iguais na lista do filtro Pasto;
 *  - achado 12: o "Tentar de novo" do erro de uma página pedia de novo com os filtros da tela (resolvendo "hoje" outra vez);
 *  - achado 13: a primeira opção dos filtros dizia "Todos" também na Propriedade, no Sexo e na Categoria.
 * Roda por `npm run ui:check`.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const A = require('./apoio');
const R = require('../apoio-relatorios');
const { S } = A;

test.after(() => A.fecharBrowser());

const limpo = (t) => String(t || '').replace(/\s+/g, ' ').trim();
let n = 0;
const chave = () => 'r3ui-' + (++n);
const ok = (r) => { assert.equal(r.ok, true, JSON.stringify(r.error)); return r.data; };
async function esperarPrevia(page) {
  await A.esperarServidor(page);
  await page.waitForFunction(() => {
    const c = document.querySelector('[data-relatorio-corpo]');
    return !!c && !c.querySelector('.esqueleto') && !!c.querySelector('[data-totais-relatorio]');
  }, null, { timeout: 10000 });
}
async function baixar(page) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('button:has-text("Baixar CSV")')]);
  return { nome: dl.suggestedFilename(), texto: fs.readFileSync(await dl.path(), 'utf8') };
}
/** O catálogo com páginas de 2 linhas na prévia (para haver página 2 com a base pequena). */
const paginasDe2 = (pedido, executar) => { const j = executar(); if (pedido.rota !== 'relatorio.catalogo') return j; const o = JSON.parse(j); o.data.tamanho.padrao = 2; return JSON.stringify(o); };
/** A morte de 14/11 do primeiro animal vivo (pelo código), registrada por "outro aparelho" depois da meia-noite. */
function morteDo14(s) {
  const vivos = s.tabela('ANIMAIS').filter((x) => x.situacao_cadastral === 'ATIVO').sort((x, y) => String(x.codigo_interno).localeCompare(String(y.codigo_interno)));
  ok(s.api({ rota: 'evento.registrar', idempotencyKey: chave(), dados: { tipo: 'MORTE', campos: { event_date: '2026-11-14', causa: 'DOENCA' }, animais: [{ animal_id: vivos[0].animal_id }] } }));
  return vivos[0];
}

test('achado 4: o CSV e o XLSX pedidos depois da meia-noite saem da mesma data de posição da prévia na tela (o animal morto no dia novo segue no arquivo)', async () => {
  const s = A.sistema();
  A.semear(s);
  s.gas.clock.now = Date.parse('2026-11-14T03:58:00Z');
  const a = await A.abrir(s, { largura: 1280, hash: 'relatorios/inventario', relogio: s.gas.clock.now });
  const { page } = a;
  try {
    await esperarPrevia(page);
    assert.match(limpo(await page.textContent('[data-filtros-aplicados]')), /Data de posição: 13\/11\/2026/);
    const linhasPrevia = await page.$$eval('[data-relatorio-tabela] tbody tr', (t) => t.length);
    s.gas.clock.now = Date.parse('2026-11-14T04:02:00Z');
    await page.clock.setSystemTime(s.gas.clock.now);
    const morto = morteDo14(s);
    const csv = await baixar(page);
    const pedidosCsv = a.pedidos('relatorio.obter').slice(-1)[0].dados;
    assert.equal(pedidosCsv.filtros.data, '2026-11-13', 'o CSV pede a data de posição resolvida na prévia');
    assert.match(csv.texto, /Data de posição: 13\/11\/2026/);
    assert.ok(csv.texto.indexOf(morto.brinco || morto.codigo_interno) >= 0, 'o animal morto em 14/11 segue no inventário de 13/11');
    assert.ok(linhasPrevia > 0);
    await page.click('button[data-exportar="XLSX"]');
    await page.waitForSelector('[data-exportacao="PRONTO"]', { timeout: 15000 });
    const px = a.pedidos('relatorio.exportar').slice(-1)[0].dados;
    assert.equal(px.filtros.data, '2026-11-13', 'o XLSX pede a data de posição resolvida na prévia');
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

test('achado 12: o "Tentar de novo" do erro da página 2 refaz o mesmo pedido, com a data de posição da página 1', async () => {
  const s = A.sistema();
  A.semear(s);
  s.gas.clock.now = Date.parse('2026-11-14T03:58:00Z');
  let falhar = true;
  const a = await A.abrir(s, { largura: 1280, hash: 'relatorios/inventario', relogio: s.gas.clock.now,
    servidor: (pedido, executar) => {
      if (pedido.rota === 'relatorio.obter' && pedido.dados.pagina === 2 && falhar) { falhar = false; return JSON.stringify({ ok: false, error: { code: 'VALIDATION', message: 'Falha de teste na página 2.', details: [] }, meta: {} }); }
      return paginasDe2(pedido, executar);
    } });
  const { page } = a;
  try {
    await esperarPrevia(page);
    s.gas.clock.now = Date.parse('2026-11-14T04:02:00Z');
    await page.clock.setSystemTime(s.gas.clock.now);
    await page.click('[data-paginacao-relatorio] button:has-text("Próxima")');
    await page.waitForSelector('[data-relatorio-corpo] button:has-text("Tentar de novo")');
    await page.click('[data-relatorio-corpo] button:has-text("Tentar de novo")');
    await esperarPrevia(page);
    const ped = a.pedidos('relatorio.obter').slice(-1)[0].dados;
    assert.equal(ped.pagina, 2, 'a mesma página');
    assert.equal(ped.filtros.data, '2026-11-13', 'com a data de posição resolvida na página 1, não a de hoje');
    assert.match(limpo(await page.textContent('[data-filtros-aplicados]')), /Data de posição: 13\/11\/2026/);
    assert.match(limpo(await page.textContent('[data-paginacao-relatorio] span')), /Página 2/);
    assert.deepEqual(a.estado.erros.filter((e) => !/Falha de teste/.test(e)), [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

for (const largura of [1280, 360]) {
  test('achado 10 (' + largura + ' px): o filtro Animal do histórico lista também quem saiu do rebanho, com a situação', async () => {
    const s = A.sistema();
    A.semear(s);
    s.gas.clock.now = Date.parse('2026-11-13T15:00:00Z');
    const vivos = s.tabela('ANIMAIS').filter((x) => x.situacao_cadastral === 'ATIVO').sort((x, y) => String(x.codigo_interno).localeCompare(String(y.codigo_interno)));
    const morto = vivos[0];
    ok(s.api({ rota: 'evento.registrar', idempotencyKey: chave(), dados: { tipo: 'MORTE', campos: { event_date: '2026-11-10', causa: 'DOENCA' }, animais: [{ animal_id: morto.animal_id }] } }));
    const a = await A.abrir(s, { largura, hash: 'relatorios/historico', relogio: s.gas.clock.now });
    const { page } = a;
    try {
      await A.esperarServidor(page);
      await page.waitForSelector('#rel-animal_id');
      const ops = await page.$$eval('#rel-animal_id option', (os) => os.map((o) => [o.value, o.textContent]));
      const dele = ops.find((o) => o[0] === morto.animal_id);
      assert.ok(dele, 'o animal morto está na lista do filtro');
      assert.match(dele[1], /\(mort[oa]\)/i, dele[1]);
      assert.ok(ops.some((o) => o[0] === vivos[1].animal_id && !/\(/.test(o[1])), 'os do rebanho seguem sem a situação');
      await page.selectOption('#rel-animal_id', morto.animal_id);
      await page.click('button:has-text("Ver relatório")');
      await esperarPrevia(page);
      assert.ok(await page.$$eval('[data-relatorio-tabela] tbody tr', (t) => t.length) > 0, 'o histórico de quem saiu tem linhas');
      const r = await A.semRolagemHorizontal(page);
      assert.ok(r.sw <= r.cw, 'sem rolagem horizontal a ' + largura + ' px');
      assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });
}

test('achado 11 e achado 13: as opções do filtro Pasto distinguem os homônimos pela propriedade, e a primeira opção de cada filtro concorda com ele', async () => {
  const s = A.sistema();
  A.semear(s);
  s.gas.clock.now = Date.parse('2026-11-13T15:00:00Z');
  const nomeA = s.tabela('PASTOS').find((x) => x.pasture_id === S.PASTOS.A).nome;
  const ret = ok(s.api({ rota: 'propriedade.salvar', idempotencyKey: chave(), dados: { campos: { nome: 'Retiro', area_total_ha: 50 } } })).property_id;
  const pa2 = ok(s.api({ rota: 'pasto.salvar', idempotencyKey: chave(), dados: { campos: { property_id: ret, nome: nomeA, area_hectares: 10, posse: 'PROPRIO' } } })).pasture_id;
  const a = await A.abrir(s, { largura: 1280, hash: 'relatorios/inventario', relogio: s.gas.clock.now });
  const { page } = a;
  try {
    await esperarPrevia(page);
    const ops = await page.$$eval('#rel-pasture_id option', (os) => os.map((o) => [o.value, o.textContent]));
    const textos = ops.map((o) => o[1]);
    assert.equal(new Set(textos).size, textos.length, 'nenhuma opção repetida: ' + JSON.stringify(textos));
    assert.equal(ops.find((o) => o[0] === pa2)[1], nomeA + ' (Retiro)');
    assert.match(ops.find((o) => o[0] === S.PASTOS.A)[1], new RegExp('^' + nomeA + ' \\('));
    const primeira = (id) => page.$eval(id + ' option', (o) => o.textContent);
    assert.equal(await primeira('#rel-property_id'), 'Todas');
    assert.equal(await primeira('#rel-pasture_id'), 'Todos');
    assert.equal(await primeira('#rel-sexo'), 'Machos e fêmeas');
    assert.equal(await primeira('#rel-category_id'), 'Todas');
    // O texto aplicado (do servidor) concorda com a opção escolhida.
    await page.selectOption('#rel-pasture_id', pa2);
    await page.click('button:has-text("Ver relatório")');
    await esperarPrevia(page);
    assert.match(limpo(await page.textContent('[data-filtros-aplicados]')), new RegExp('Pasto: ' + nomeA + ' \\(Retiro\\)'));
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

test('achado 5: na base de teste, o CSV do relatório começa pela marca e o nome leva o prefixo, como o XLSX e o PDF; na produção, não', async () => {
  const s = A.sistema();
  R.massaVariada(s);
  s.gas.clock.now = Date.parse('2026-11-13T15:00:00Z');
  // O ambiente que o servidor manda no bootstrap da DEMO (no código de antes, sem a marca: só o código e a faixa).
  const demo = typeof s.G.Api.ambienteInfo === 'function' ? s.G.Api.ambienteInfo('DEMO') : { codigo: 'DEMO', base_de_teste: true, faixa: 'BASE DE TESTE (DEMO)' };
  const comDemo = (pedido, executar) => {
    const j = executar();
    if (pedido.rota !== 'sistema.bootstrap') return j;
    const o = JSON.parse(j);
    if (o.ok && o.data) o.data.ambiente = demo;
    return JSON.stringify(o);
  };
  const a = await A.abrir(s, { largura: 1280, hash: 'relatorios/inventario', relogio: s.gas.clock.now, servidor: comDemo });
  const b = await A.abrir(s, { largura: 1280, hash: 'relatorios/inventario', relogio: s.gas.clock.now });
  try {
    await esperarPrevia(a.page);
    const x = await baixar(a.page);
    assert.match(x.nome, /^base-de-teste-relatorio-01-inventario-/);
    assert.equal(x.texto.replace(/^\uFEFF/, '').split('\r\n')[0], 'BASE DE TESTE (DEMO): dados de teste, não os da fazenda.', 'a primeira linha é a marca');
    await esperarPrevia(b.page);
    const y = await baixar(b.page);
    assert.match(y.nome, /^relatorio-01-inventario-/);
    assert.doesNotMatch(y.texto, /BASE DE TESTE/);
    assert.deepEqual([...a.estado.erros, ...b.estado.erros], [], 'nenhum erro no console');
  } finally {
    await a.fechar();
    await b.fechar();
  }
});
