'use strict';
/**
 * Fase 4, E4.6 (CONTRATOS, seção 60), nível 3 (Playwright): a tela do patrimônio no Financeiro — o valor estimado com a
 * cobertura, o custo e o negociado ao lado (nunca somados), a série mês a mês (gráfico e tabela), por categoria, por pasto e por
 * animal, a tabela de preços com a vigência e o preço novo (preco.salvar), e o valor de abertura do rebanho inicial pelo preço do
 * marco zero com a prévia do servidor (preco.simularAbertura) e o desfazer (preco.aplicarAbertura). A 1280 e a 360 px, sem
 * rolagem horizontal e com os alvos de toque; nenhum número feito no aparelho (todo valor da tela é o do servidor).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');

const { S } = A;
test.after(() => A.fecharBrowser());

async function textoTela(page, sel) { return (await page.textContent(sel)).replace(/\s+/g, ' ').trim(); }
async function semProblemasDeLeiaute(page, largura, onde) {
  const r = await A.semRolagemHorizontal(page);
  assert.ok(r.sw <= r.cw, onde + ': sem rolagem horizontal a ' + largura + ' px (' + r.sw + ' > ' + r.cw + ')');
  if (largura < 900) assert.deepEqual(await A.alvosDeToque(page, '#conteudo'), [], onde + ': alvos de toque');
}
const dialogo = '[role=dialog]';

/** O rebanho de exemplo (4 cabeças no marco zero) e um preço geral de R$ 2.000,00 por cabeça desde o marco zero. */
function base(s) {
  A.semear(s);
  const r = s.api({ rota: 'preco.salvar', idempotencyKey: 'preco-geral', dados: { campos: { escopo: 'GERAL', base: 'CABECA', valor: 200000, vigencia_inicio: S.D0, fonte: 'cotação regional' } } });
  if (!r.ok) throw new Error('preço recusado: ' + JSON.stringify(r.error));
}

for (const largura of [1280, 360]) {
  test('patrimônio (' + largura + ' px): o estimado com a cobertura, o custo e o negociado ao lado, a série, os grupos, os animais e a tabela de preços; preço novo pela folha', async () => {
    const s = A.sistema();
    base(s);
    const a = await A.abrir(s, { largura, hash: 'financeiro/patrimonio' });
    const { page } = a;
    await A.esperarTela(page, 'Financeiro');
    await page.waitForSelector('[data-resumo-patrimonio] [data-indicador="estimado"]');
    const servidor = a.pedidos('financeiro.patrimonio');
    assert.deepEqual(servidor[0].dados, { serie_meses: 12, animais: true }, 'o pedido leva só os filtros; o servidor faz as contas');
    const resp = JSON.parse(JSON.stringify(s.api({ rota: 'financeiro.patrimonio', dados: { serie_meses: 12, animais: true } }).data));
    assert.match(await textoTela(page, '[data-indicador="estimado"]'), /R\$ 8\.000,00/);
    assert.match(await textoTela(page, '[data-indicador="estimado"]'), /4 de 4 cabeças valoradas \(100,0%\): 4 pela tabela/);
    assert.match(await textoTela(page, '[data-indicador="custo"]'), /0 com custo, 4 sem custo conhecido/);
    assert.match(await textoTela(page, '[data-indicador="negociado"]'), /0 cabeças/);
    assert.match(await textoTela(page, '#conteudo'), /que não se somam/);
    // A série: o gráfico e a tabela equivalente com os pontos do servidor (o último é hoje).
    await page.waitForSelector('[data-grafico-id="patrimonio-serie"]');
    const serie = await textoTela(page, '[data-tabela="patrimonio-serie"], #patrimonio-serie, [data-id="patrimonio-serie"]').catch(() => textoTela(page, '#conteudo'));
    resp.serie.filter((p) => p.valor !== null).forEach((p) => assert.ok(serie.indexOf(p.data.slice(8, 10) + '/' + p.data.slice(5, 7) + '/' + p.data.slice(0, 4)) >= 0, 'o ponto ' + p.data + ' na tabela da série'));
    assert.match(serie, /Com pesagem recente.*Com peso estimado/, 'a cobertura do peso em cada mês, como o servidor deu');
    assert.match(await textoTela(page, '[data-secao="patrimonio-grupos"]'), /Pasto A.*Pasto B/);
    assert.match(await textoTela(page, '[data-secao="patrimonio-animais"]'), /0457.*preço geral, R\$ 2\.000,00 por cabeça/);
    assert.match(await textoTela(page, '[data-secao="patrimonio-tabela"]'), /Todo o rebanho \(geral\).*R\$ 2\.000,00 por cabeça.*desde 01\/01\/2026.*cotação regional.*vale/);
    await semProblemasDeLeiaute(page, largura, 'patrimônio');
    // Preço novo: o da categoria das fêmeas por kg vivo; sem valor, nada vai ao servidor.
    await page.click('[data-preco-novo]');
    await page.waitForSelector(dialogo);
    await page.click(dialogo + ' [data-acao-principal]');
    assert.equal(a.pedidos('preco.salvar').length, 0, 'sem os campos obrigatórios, nada vai ao servidor');
    const cat = s.tabela('CATEGORIAS').find((c) => c.codigo === 'NOVILHA_24_MAIS');
    await page.locator(dialogo + ' [data-campo="category_id"] select').selectOption(cat.category_id);
    await page.check(dialogo + ' [data-campo="base"] input[value="KG_VIVO"]');
    await page.fill(dialogo + ' [data-campo="valor"] input', '11,00');
    await page.fill(dialogo + ' [data-campo="vigencia_inicio"] input', '2026-01-01');
    await page.click(dialogo + ' [data-acao-principal]');
    await page.waitForFunction(() => !document.querySelector('[role=dialog]'));
    const env = a.pedidos('preco.salvar');
    assert.equal(env.length, 1);
    assert.deepEqual(env[0].dados, { campos: { escopo: 'CATEGORIA', category_id: cat.category_id, base: 'KG_VIVO', valor: 1100, vigencia_inicio: '2026-01-01' } }, 'o valor digitado vai em centavos, sem conta');
    assert.equal(s.tabela('TABELA_PRECOS').length, 2);
    await page.waitForFunction(() => /Novilha \(24 meses ou mais\).*preço da categoria.*R\$ 11,00 por kg vivo/.test(((document.querySelector('[data-secao="patrimonio-tabela"]') || {}).textContent || '').replace(/\s+/g, ' ')));
    await semProblemasDeLeiaute(page, largura, 'depois do preço novo');
    assert.deepEqual(a.estado.erros, []);
    await a.fechar();
  });
}

test('valor de abertura do rebanho inicial pelo preço do marco zero: a prévia do servidor, a justificativa obrigatória, aplicar e desfazer', async () => {
  const s = A.sistema();
  base(s);
  const a = await A.abrir(s, { largura: 1280, hash: 'financeiro/patrimonio' });
  const { page } = a;
  await A.esperarTela(page, 'Financeiro');
  await page.waitForSelector('[data-secao="patrimonio-abertura"] [data-abertura="APLICAR"]');
  assert.match(await textoTela(page, '[data-secao="patrimonio-abertura"]'), /4 animais no rebanho inicial: 0 com o valor informado animal a animal, 0 pela tabela de preços e 4 sem valor de abertura/);
  assert.equal(await page.locator('[data-abertura="DESFAZER"]').count(), 0, 'sem valor pela tabela, nada a desfazer');
  await page.click('[data-abertura="APLICAR"]');
  await page.waitForSelector(dialogo);
  await page.click(dialogo + ' [data-conferir-abertura]');
  assert.equal(a.pedidos('preco.simularAbertura').length, 0, 'sem a justificativa, a prévia não vai ao servidor');
  await page.fill(dialogo + ' [data-campo="justificativa"] input, ' + dialogo + ' [data-campo="justificativa"] textarea', 'Valor de abertura pela cotação do marco zero');
  await page.click(dialogo + ' [data-conferir-abertura]');
  await page.waitForSelector(dialogo + ' [data-previa-abertura] dl');
  assert.match(await textoTela(page, dialogo + ' [data-previa-abertura]'), /Rebanhos iniciais corrigidos\s*1\s*Animais\s*4\s*Com valor pela tabela\s*4\s*Valor de abertura\s*R\$ 8\.000,00 em 01\/01\/2026/);
  assert.equal(s.tabela('OPERACOES').filter((o) => /aplicarAbertura/.test(o.comando || '')).length, 0, 'a prévia não grava');
  await page.click(dialogo + ' [data-acao-principal]');
  await page.waitForFunction(() => !document.querySelector('[role=dialog]'));
  const env = a.pedidos('preco.aplicarAbertura');
  assert.equal(env.length, 1);
  assert.deepEqual(env[0].dados, { acao: 'APLICAR', justificativa: 'Valor de abertura pela cotação do marco zero', justificativa_aviso: 'Valor de abertura pela cotação do marco zero' });
  assert.deepEqual(s.tabela('ANIMAIS').filter((x) => x.situacao_cadastral === 'ATIVO').map((x) => [x.custo_aquisicao, x.custo_aquisicao_origem]), [[200000, 'ABERTURA_ESTIMADA'], [200000, 'ABERTURA_ESTIMADA'], [200000, 'ABERTURA_ESTIMADA'], [200000, 'ABERTURA_ESTIMADA']]);
  await page.waitForSelector('[data-abertura="DESFAZER"]');
  assert.match(await textoTela(page, '[data-indicador="custo"]'), /R\$ 8\.000,00.*4 com custo/);
  assert.match(await textoTela(page, '[data-secao="patrimonio-abertura"]'), /4 pela tabela de preços/);
  // Desfazer: a folha de perigo, com a justificativa; o rebanho volta a ficar sem valor de abertura.
  await page.click('[data-abertura="DESFAZER"]');
  await page.waitForSelector(dialogo);
  await page.fill(dialogo + ' [data-campo="justificativa"] input, ' + dialogo + ' [data-campo="justificativa"] textarea', 'Cotação errada');
  await page.click(dialogo + ' [data-acao-principal]');
  await page.waitForFunction(() => !document.querySelector('[role=dialog]'));
  assert.deepEqual(s.tabela('ANIMAIS').filter((x) => x.situacao_cadastral === 'ATIVO').map((x) => x.custo_aquisicao_origem), ['DESCONHECIDO', 'DESCONHECIDO', 'DESCONHECIDO', 'DESCONHECIDO']);
  await page.waitForFunction(() => !document.querySelector('[data-abertura="DESFAZER"]'));
  assert.deepEqual(a.estado.erros, []);
  await a.fechar();
});

test('o rebanho inicial com o valor de abertura pela tabela no formulário do evento: o modo no cabeçalho esconde o valor por animal', async () => {
  const s = A.sistema();
  s.api({ rota: 'preco.salvar', idempotencyKey: 'preco-geral', dados: { campos: { escopo: 'GERAL', base: 'CABECA', valor: 200000, vigencia_inicio: S.D0 } } });
  const a = await A.abrir(s, { largura: 1280, hash: 'evento/novo/ENTRADA_INICIAL' });
  const { page } = a;
  await A.esperarTela(page);
  await page.waitForSelector('[data-campo="valor_abertura_origem"]');
  assert.match(await textoTela(page, '[data-campo="valor_abertura_origem"]'), /Informado em cada animal.*Pela tabela de preços do marco zero/);
  assert.ok(await page.locator('[data-campo="valor_abertura_origem"] input[value="INFORMADO"]').isChecked(), 'o padrão: informado em cada animal');
  const visivel = () => page.evaluate(() => { const c = document.querySelector('[data-campo="valor_abertura"]'); return !!c && !c.hidden && !c.closest('[hidden]'); });
  assert.equal(await visivel(), true, 'com o modo informado, o valor por animal aparece');
  await page.check('[data-campo="valor_abertura_origem"] input[value="TABELA_PRECOS"]');
  await page.waitForFunction(() => { const c = document.querySelector('[data-campo="valor_abertura"]'); return !c || c.hidden || !!c.closest('[hidden]'); });
  await page.check('[data-campo="valor_abertura_origem"] input[value="INFORMADO"]');
  await page.waitForFunction(() => { const c = document.querySelector('[data-campo="valor_abertura"]'); return !!c && !c.hidden && !c.closest('[hidden]'); });
  assert.deepEqual(a.estado.erros, []);
  await a.fechar();
});
