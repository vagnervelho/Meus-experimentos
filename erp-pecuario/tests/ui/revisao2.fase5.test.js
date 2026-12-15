'use strict';
/**
 * Fase 5, conserto da revisão (rodada 2; CONTRATOS, seção 84), nível 3 (Playwright): os achados de tela, cada um escrito antes do
 * conserto e conferido falhando no código de antes:
 *  - achado 5: o cartão "Peso vivo total" do Início não dizia que o número é estimado nem que deixou cabeças de fora (a UA e o peso
 *    médio da mesma faixa diziam);
 *  - achado 6: "Arquivo XLSX pronto: N linhas" entrava debaixo de uma prévia nova, com outros filtros, sem dizer de que filtros era;
 *  - achado 7: Anterior e Próxima da prévia resolviam "hoje" de novo: passada a meia-noite, a página 2 vinha de outra data de
 *    posição e um animal sumia das duas páginas;
 *  - achado 8: no Início, com só o "Até" mudado, o "De" mostrado no campo era descartado e o painel usava outro início;
 *  - achado 9: no G4 (animais por pasto), a UA vazia do pasto aparecia como "UA: —" sem o motivo.
 * Roda por `npm run ui:check`.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');
const R = require('../apoio-relatorios');
const { S } = A;

test.after(() => A.fecharBrowser());

const limpo = (t) => String(t || '').replace(/\s+/g, ' ').trim();
async function esperarPainel(page) {
  await A.esperarServidor(page);
  await page.waitForSelector('[data-indicador="cabecas"]');
}
const cartao = async (page, q) => limpo(await page.textContent('[data-indicador="' + q + '"]'));
const bicho = (brinco, peso) => S.bicho(Object.assign({ brinco, data_nascimento: '2022-01-01', data_nascimento_confianca: 'CONFIRMADA' }, peso ? { peso, metodo_pesagem: 'BALANCA' } : {}));

for (const largura of [1280, 360]) {
  test('achado 5 (' + largura + ' px): o "Peso vivo total" diz as cabeças sem peso que ficaram de fora e a parte estimada, como a UA da mesma faixa', async () => {
    // Parcial: 3 cabeças, 1 sem peso nenhum (sem pesagem e sem peso de referência da categoria).
    const s = A.sistema();
    s.gas.clock.now = Date.parse('2026-03-10T13:00:00Z');
    s.registrar({ tipo: 'ENTRADA_INICIAL', campos: {}, animais: [bicho('X1', 420), bicho('X2', 380), bicho('X3')] }, 'r2-pv1');
    const it = s.api({ rota: 'dashboard.obter', dados: {} }).data.itens;
    assert.equal(it.peso_vivo_total.valor, 800);
    assert.equal(it.peso_vivo_total.sem_peso, 1, 'o servidor diz quantas cabeças ficaram de fora do total');
    // Estimado: a única pesagem venceu.
    const s2 = A.sistema();
    s2.gas.clock.now = Date.parse('2026-01-10T13:00:00Z');
    s2.registrar({ tipo: 'ENTRADA_INICIAL', campos: {}, animais: [bicho('E1', 400)] }, 'r2-pv2');
    s2.gas.clock.now = Date.parse('2026-11-10T13:00:00Z');
    const it2 = s2.api({ rota: 'dashboard.obter', dados: {} }).data.itens;
    assert.equal(it2.peso_vivo_total.estimado, true);
    assert.equal(it2.peso_vivo_total.pct_estimado, it2.ua.pct_estimado, 'a parte estimada do peso é a mesma da UA (o mesmo peso)');
    const a = await A.abrir(s, { largura });
    const b = await A.abrir(s2, { largura });
    try {
      await A.esperarTela(a.page, 'Início');
      await esperarPainel(a.page);
      const peso = await cartao(a.page, 'peso');
      assert.match(peso, /800,0 kg/);
      assert.match(peso, /1 cabeça sem peso, fora do total/, peso);
      assert.match(await cartao(a.page, 'ua'), /1 cabeça sem peso, fora da UA/);
      await A.esperarTela(b.page, 'Início');
      await esperarPainel(b.page);
      const peso2 = await cartao(b.page, 'peso');
      assert.match(peso2, /100,0% do peso estimado/, peso2);
      assert.deepEqual([...a.estado.erros, ...b.estado.erros], [], 'nenhum erro no console');
    } finally {
      await a.fechar();
      await b.fechar();
    }
  });
}

test('achado 6: o XLSX que fica pronto depois que a prévia mudou de filtros diz que é do pedido anterior e com que filtros', async () => {
  const s = A.sistema();
  R.massaVariada(s);
  let soltar;
  const retido = new Promise((r) => { soltar = r; });
  const a = await A.abrir(s, { largura: 1280, hash: 'relatorios/inventario', relogio: Date.parse('2026-11-13T14:00:00Z'),
    servidor: async (pedido, executar) => { if (pedido.rota === 'relatorio.exportar') await retido; return executar(); } });
  const { page } = a;
  try {
    await A.esperarServidor(page);
    await page.waitForSelector('[data-relatorio-tabela]');
    await page.click('button[data-exportar="XLSX"]');
    await page.waitForSelector('[data-exportacao="GERANDO"]');
    await page.selectOption('#rel-sexo', 'M');
    await page.click('button:has-text("Ver relatório")');
    await page.waitForFunction(() => /Sexo: machos\b/.test((document.querySelector('[data-filtros-aplicados]') || {}).textContent || ''));
    assert.ok(await page.$('[data-exportacao="GERANDO"]'), 'o "Gerando" segue à vista enquanto o arquivo não fica pronto');
    soltar();
    await page.waitForSelector('[data-exportacao="PRONTO"]', { timeout: 15000 });
    const pronto = limpo(await page.textContent('[data-exportacao="PRONTO"]'));
    assert.match(pronto, /pedido antes da prévia de agora/, pronto);
    assert.match(pronto, /Filtros do arquivo: /, pronto);
    assert.doesNotMatch(pronto, /Filtros do arquivo: .*Sexo: machos(?! e fêmeas)/, 'os filtros do arquivo são os do pedido, não os da prévia de agora');
    assert.ok(await page.$('[data-exportacao="PRONTO"] [data-arquivo-exportado]'), 'o link do arquivo continua');
    // O arquivo pedido com a prévia que está na tela: sem a frase.
    await page.click('button[data-exportar="XLSX"]');
    await page.waitForSelector('[data-exportacao="PRONTO"]', { timeout: 15000 });
    assert.doesNotMatch(limpo(await page.textContent('[data-exportacao="PRONTO"]')), /pedido antes/);
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

test('achado 7: Anterior e Próxima pedem a página com os filtros resolvidos da página mostrada: passada a meia-noite, a página 2 é da mesma data de posição e nenhum animal some', async () => {
  const s = A.sistema();
  A.semear(s);
  s.gas.clock.now = Date.parse('2026-11-14T03:58:00Z');
  const a = await A.abrir(s, { largura: 1280, hash: 'relatorios/inventario', relogio: s.gas.clock.now,
    servidor: async (pedido, executar) => { const j = executar(); if (pedido.rota !== 'relatorio.catalogo') return j; const o = JSON.parse(j); o.data.tamanho.padrao = 2; return JSON.stringify(o); } });
  const { page } = a;
  try {
    await A.esperarServidor(page);
    await page.waitForSelector('[data-relatorio-tabela]');
    const ler = async () => ({ f: limpo(await page.textContent('[data-filtros-aplicados]')), p: limpo(await page.textContent('[data-paginacao-relatorio] span')),
      l: await page.$$eval('[data-relatorio-tabela] tbody tr', (t) => t.map((tr) => tr.children[0].textContent.trim())) });
    const p1 = await ler();
    assert.match(p1.f, /Data de posição: 13\/11\/2026/);
    // A meia-noite passa na fazenda e outro aparelho registra uma morte do dia 14 (o primeiro animal vivo).
    s.gas.clock.now = Date.parse('2026-11-14T04:02:00Z');
    await page.clock.setSystemTime(s.gas.clock.now);
    const vivos = s.tabela('ANIMAIS').filter((x) => x.situacao_cadastral === 'ATIVO').sort((x, y) => String(x.codigo_interno).localeCompare(String(y.codigo_interno)));
    const r = s.api({ rota: 'evento.registrar', idempotencyKey: 'r2-morte-14', dados: { tipo: 'MORTE', campos: { event_date: '2026-11-14', causa: 'DOENCA' }, animais: [{ animal_id: vivos[0].animal_id }] } });
    assert.equal(r.ok, true, JSON.stringify(r.error));
    await page.click('[data-paginacao-relatorio] button:has-text("Próxima")');
    await A.esperarServidor(page);
    await page.waitForFunction(() => /Página 2/.test((document.querySelector('[data-paginacao-relatorio] span') || {}).textContent || ''));
    const p2 = await ler();
    assert.match(p2.f, /Data de posição: 13\/11\/2026/, 'a página 2 é da mesma consulta');
    assert.equal(p2.p.replace(/Página \d+/, ''), p1.p.replace(/Página \d+/, ''), 'o mesmo total de linhas');
    const pedido2 = a.pedidos('relatorio.obter').slice(-1)[0].dados;
    assert.equal(pedido2.filtros.data, '2026-11-13', 'o pedido leva a data de posição resolvida na página 1');
    const todas = s.api({ rota: 'relatorio.obter', dados: { id: 'inventario', filtros: { data: '2026-11-13' }, pagina: 1, tamanho: 100 } }).data.linhas.length;
    assert.equal(p1.l.length + p2.l.length, Math.min(todas, 4), 'nenhuma linha some entre as páginas');
    assert.equal(new Set(p1.l.concat(p2.l)).size, p1.l.length + p2.l.length, 'nenhuma linha repete');
    // Anterior volta à página 1 da mesma consulta.
    await page.click('[data-paginacao-relatorio] button:has-text("Anterior")');
    await A.esperarServidor(page);
    await page.waitForFunction(() => /Página 1/.test((document.querySelector('[data-paginacao-relatorio] span') || {}).textContent || ''));
    assert.deepEqual(await ler(), p1);
    // "Ver relatório" é uma consulta nova: a data de hoje (14/11), e os filtros escolhidos não guardam a data resolvida.
    await page.click('button:has-text("Ver relatório")');
    await A.esperarServidor(page);
    await page.waitForFunction(() => /Data de posição: 14\/11\/2026/.test((document.querySelector('[data-filtros-aplicados]') || {}).textContent || ''));
    assert.equal(a.pedidos('relatorio.obter').slice(-1)[0].dados.filtros.data, undefined);
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

for (const largura of [1280, 360]) {
  test('achado 8 (' + largura + ' px): no Início, mudar só o "Até" usa o "De" que o campo mostrava', async () => {
    const s = A.sistema();
    s.gas.clock.now = Date.parse('2026-01-10T13:00:00Z');
    s.registrar({ tipo: 'ENTRADA_INICIAL', campos: {}, animais: [bicho('Q1', 300)] }, 'r2-ate');
    s.gas.clock.now = Date.parse('2026-12-15T13:00:00Z');
    const a = await A.abrir(s, { largura, relogio: s.gas.clock.now });
    const { page } = a;
    try {
      await A.esperarTela(page, 'Início');
      await esperarPainel(page);
      const pre = largura < 900 ? 'fol-' : 'ini-';
      if (largura < 900) { await page.click('[data-abrir-filtros]'); await page.waitForSelector('#fol-ate'); }
      const de = await page.inputValue('#' + pre + 'de');
      assert.ok(de, 'o campo De mostra o início do período');
      await page.fill('#' + pre + 'ate', '2026-08-31');
      if (largura < 900) await page.click('[role=dialog] button:has-text("Aplicar")');
      else await page.click('[data-filtros-painel="barra"] button:has-text("Aplicar")');
      await A.esperarServidor(page);
      await page.waitForFunction(() => /31\/08\/2026/.test((document.querySelector('[data-resumo-filtros]') || {}).textContent || ''));
      const ped = a.pedidos('dashboard.obter').slice(-1)[0].dados;
      assert.deepEqual([ped.data_inicio, ped.data_fim], [de, '2026-08-31'], 'o pedido leva o De que estava no campo');
      const br = de.split('-').reverse().join('/');
      assert.match(limpo(await page.textContent('[data-resumo-filtros]')), new RegExp('De ' + br + ' a 31/08/2026'));
      assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });
}

for (const largura of [1280, 360]) {
  test('achado 9 (' + largura + ' px): no G4, a UA vazia de um pasto mostra o motivo (no gráfico e no "Ver tabela")', async () => {
    const s = A.sistema();
    s.gas.clock.now = Date.parse('2026-03-10T13:00:00Z');
    s.registrar({ tipo: 'ENTRADA_INICIAL', campos: {}, animais: [bicho('N1')] }, 'r2-g4');
    const g4 = s.api({ rota: 'dashboard.obter', dados: {} }).data.series.pasto.valor;
    assert.equal(g4[0].ua.valor, null);
    assert.equal(g4[0].ua.motivo, 'DADOS_INSUFICIENTES');
    const a = await A.abrir(s, { largura });
    try {
      await A.esperarTela(a.page, 'Início');
      await esperarPainel(a.page);
      await a.page.waitForSelector('[data-grafico-id="G4"]');
      const bt = await a.page.$('[data-grafico-id="G4"] button, [data-grafico-id="G4"] summary');
      if (bt) await bt.click();
      const texto = limpo(await a.page.textContent('[data-grafico-id="G4"]'));
      assert.match(texto, /UA: — \(dados insuficientes/, texto);
      assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });
}
