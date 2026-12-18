'use strict';
/**
 * Fase 4, E4.7 (CONTRATOS, seção 59), nível 3 (Playwright): o fechamento do período financeiro e os alertas financeiros.
 *  - O Início mostra os alertas financeiros (títulos vencidos e a vencer, com o caminho para o Financeiro); a aba Alertas do
 *    Financeiro, os itens de cada um (e o "não avaliado" do saldo projetado sem o saldo inicial).
 *  - A aba Fechamento: os meses com a situação, fechar o mês (com a justificativa; a folha diz o que o servidor faz), reabrir, o
 *    histórico; o lançamento no mês fechado pede a confirmação com a justificativa.
 *  - Configurações mostram a data do fechamento só para leitura, com o caminho do Financeiro.
 * A 1280 e a 360 px, sem rolagem horizontal e com os alvos de toque; nenhum número feito no aparelho.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');

test.after(() => A.fecharBrowser());

const dialogo = '[role=dialog]';
async function textoTela(page, sel) { return (await page.textContent(sel)).replace(/\s+/g, ' ').trim(); }
async function semProblemasDeLeiaute(page, largura, onde) {
  const r = await A.semRolagemHorizontal(page);
  assert.ok(r.sw <= r.cw, onde + ': sem rolagem horizontal a ' + largura + ' px (' + r.sw + ' > ' + r.cw + ')');
  if (largura < 900) assert.deepEqual(await A.alvosDeToque(page, '#conteudo'), [], onde + ': alvos de toque');
}
const conta = (s, cod) => s.tabela('PLANO_CONTAS').find((c) => c.codigo === cod).conta_id;
const fechado = (s) => (s.tabela('CONFIGURACOES').find((c) => c.chave === 'fin_bloqueio_ate') || {}).valor || null;

/** O rebanho de exemplo e um avulso com uma parcela vencida (05/11) e outra que vence na semana (18/11); hoje é 13/11/2026. */
function base(s) {
  A.semear(s);
  s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-10-01', conta_id: conta(s, 'COMBUSTIVEL'), valor: 60000, descricao: 'Diesel do trator' }, parcelas: [{ data_vencimento: '2026-11-05' }, { data_vencimento: '2026-11-18' }] }, 'av-1');
}

for (const largura of [1280, 360]) {
  test('alertas financeiros (' + largura + ' px): o Início mostra os títulos vencidos e a vencer com o caminho; a aba Alertas do Financeiro lista os itens e o "não avaliado" do saldo', async () => {
    const s = A.sistema();
    base(s);
    const a = await A.abrir(s, { largura, hash: 'inicio' });
    const { page } = a;
    await A.esperarTela(page, 'Início');
    await page.waitForSelector('[data-alerta="PARCELA_VENCIDA"]');
    assert.match(await textoTela(page, '[data-alerta="PARCELA_VENCIDA"]'), /1 título vencido e em aberto: R\$ 300,00 a pagar\. Venceu em 05\/11\/2026/);
    assert.match(await textoTela(page, '[data-alerta="PARCELA_A_VENCER"]'), /1 título vence até 20\/11\/2026 \(nos próximos 7 dias\): R\$ 300,00 a pagar/);
    // Fase 5, E5.4 (CONTRATOS, seção 77; expectativa mudada de propósito): o "não avaliado" do saldo (sem o saldo inicial) também
    // vem ao Início, com o caminho para informar o saldo e o "Já vi" (antes ficava só no Financeiro, para não ficar para sempre
    // no Início de quem não usa o caixa; agora quem não usa o tira da lista).
    assert.match(await textoTela(page, '[data-pendencias] [data-nao-avaliado="SALDO_PROJETADO_NEGATIVO"]'), /Não avaliado: Sem o saldo inicial do caixa/);
    assert.equal(await page.locator('[data-nao-avaliado="SALDO_PROJETADO_NEGATIVO"] [data-ciencia="N:SALDO_PROJETADO_NEGATIVO"]').count(), 1);
    await semProblemasDeLeiaute(page, largura, 'Início com os alertas');
    await page.click('[data-alerta="PARCELA_VENCIDA"] a');
    await A.esperarTela(page, 'Financeiro');
    await page.waitForSelector('[data-secao="alerta-PARCELA_VENCIDA"]');
    const sec = await textoTela(page, '[data-secao="alerta-PARCELA_VENCIDA"]');
    assert.match(sec, /Diesel do trator \(parcela 1\)/);
    assert.match(sec, /R\$ 300,00/);
    assert.match(sec, /8 dias/);
    assert.match(await textoTela(page, '[data-secao="alerta-PARCELA_A_VENCER"]'), /Diesel do trator \(parcela 2\)/);
    assert.match(await textoTela(page, '[data-nao-avaliado="SALDO_PROJETADO_NEGATIVO"]'), /Não avaliado: Sem o saldo inicial do caixa/);
    await semProblemasDeLeiaute(page, largura, 'aba Alertas');
    // O link do item leva ao detalhe do lançamento (onde se paga a parcela).
    await page.click('[data-secao="alerta-PARCELA_VENCIDA"] a[data-rota^="financeiro/lancamento/"]');
    await A.esperarTela(page, 'Diesel do trator');
    assert.deepEqual(a.estado.erros, []);
    await a.fechar();
  });

  test('fechamento (' + largura + ' px): os meses com a situação; fechar outubro com a justificativa (a folha diz o que o servidor faz); o histórico; reabrir; o lançamento no mês fechado pede a confirmação com a justificativa', async () => {
    const s = A.sistema();
    base(s);
    const a = await A.abrir(s, { largura, hash: 'financeiro/fechamento' });
    const { page } = a;
    await A.esperarTela(page, 'Financeiro');
    await page.waitForSelector('[data-resumo-fechamento] [data-indicador="fechado-ate"]');
    assert.match(await textoTela(page, '[data-indicador="fechado-ate"]'), /Nenhum mês/);
    const linhaOut = await textoTela(page, '#conteudo');
    assert.match(linhaOut, /outubro de 2026/);
    // A 360 px a tabela vira cartões, com o rótulo de cada coluna.
    assert.match(linhaOut, /novembro de 2026\s*(Situação: )?Em andamento/);
    assert.match(linhaOut, /outubro de 2026\s*(Situação: )?Aberto\s*(Resultado: )?-R\$ 600,00/);
    await semProblemasDeLeiaute(page, largura, 'aba Fechamento');
    // Fechar outubro: a folha mostra o que vai acontecer (do servidor) e exige a justificativa.
    await page.click('[data-fechar="2026-10"]');
    await page.waitForSelector(dialogo);
    assert.match(await textoTela(page, dialogo), /O financeiro fica fechado até 31\/10\/2026/);
    await page.click(dialogo + ' [data-acao-principal]');
    assert.equal(a.pedidos('financeiro.fechamento').length, 0, 'sem a justificativa, nada vai ao servidor');
    await page.fill(dialogo + ' [data-campo="justificativa"] input, ' + dialogo + ' [data-campo="justificativa"] textarea', 'Conferido com o extrato de outubro');
    await page.click(dialogo + ' [data-acao-principal]');
    await page.waitForFunction(() => !document.querySelector('[role=dialog]'));
    assert.equal(a.pedidos('financeiro.fechamento').length, 1);
    assert.equal(fechado(s), '2026-10-31');
    await page.waitForFunction(() => /31\/10\/2026/.test((document.querySelector('[data-indicador="fechado-ate"]') || {}).textContent || ''));
    assert.match(await textoTela(page, '[data-secao="historico-fechamento"]'), /Fechou até 31\/10\/2026.*Conferido com o extrato de outubro/);
    await semProblemasDeLeiaute(page, largura, 'depois de fechar');
    // O lançamento com data no mês fechado pede a confirmação com a justificativa (o formulário do catálogo).
    await A.ir(page, 'evento/novo/LANCAMENTO_FINANCEIRO', 'Lançamento financeiro');
    await page.fill('[data-campo="event_date"] input', '2026-10-20');
    await page.locator('[data-campo="conta_id"] select').selectOption(conta(s, 'ENERGIA'));
    await page.fill('[data-campo="valor"] input', '120,00');
    await page.locator('[data-grupo="parcelas"] [data-linha-grupo]').nth(0).locator('[data-campo="data_vencimento"] input').fill('2026-11-20');
    await page.click('.form-evento button[type=submit]');
    await page.waitForSelector(dialogo + ' [data-aviso="PERIODO_BLOQUEADO"]', { timeout: 20000 });
    assert.equal(a.pedidos('evento.simular').length, 1, 'a revisão pelo servidor');
    assert.match(await textoTela(page, dialogo + ' [data-aviso="PERIODO_BLOQUEADO"]'), /20\/10\/2026, dentro do período financeiro fechado \(até 31\/10\/2026\)/);
    // Sem o "Vi e confirmo" e a justificativa, o botão não grava; com eles, grava (com a justificativa no evento).
    assert.equal(await page.locator(dialogo + ' [data-acao-principal]:not([disabled])').count(), 0);
    await page.check(dialogo + ' [data-aviso="PERIODO_BLOQUEADO"] input[type=checkbox]');
    await page.fill(dialogo + ' #just-aviso', 'Conta de outubro que chegou depois');
    await page.click(dialogo + ' [data-acao-principal]:not([disabled])');
    await page.waitForFunction(() => !document.querySelector('[role=dialog] [data-aviso]'));
    await A.esperarServidor(page);
    const ev = s.tabela('EVENTOS').filter((e) => e.event_type === 'LANCAMENTO_FINANCEIRO' && e.event_date === '2026-10-20');
    assert.equal(ev.length, 1);
    assert.deepEqual(ev[0].payload_json.avisos_aceitos.map((x) => [x.codigo, x.justificativa]), [['PERIODO_BLOQUEADO', 'Conta de outubro que chegou depois']]);
    await page.close();
    // Reabrir outubro (pela mesma tela, noutra página): nenhum mês fica fechado.
    const b = await A.abrir(s, { largura, hash: 'financeiro/fechamento' });
    await A.esperarTela(b.page, 'Financeiro');
    await b.page.waitForSelector('[data-reabrir="2026-10"]');
    await b.page.click('[data-reabrir="2026-10"]');
    await b.page.waitForSelector(dialogo);
    assert.match(await textoTela(b.page, dialogo), /O financeiro fica fechado até 30\/09\/2026/);
    await b.page.fill(dialogo + ' [data-campo="justificativa"] input, ' + dialogo + ' [data-campo="justificativa"] textarea', 'Faltou a nota da energia');
    await b.page.click(dialogo + ' [data-acao-principal]');
    await b.page.waitForFunction(() => !document.querySelector('[role=dialog]'));
    assert.equal(fechado(s), '2026-09-30');
    assert.deepEqual(b.estado.erros, []);
    await b.fechar();
    await a.fechar();
  });
}

test('Configurações: a data do fechamento só para leitura, com o caminho do Financeiro (o comando auditado)', async () => {
  const s = A.sistema();
  base(s);
  s.api({ rota: 'financeiro.fechamento', idempotencyKey: 'f-1', dados: { acao: 'FECHAR', mes: '2026-09', justificativa: 'Setembro conferido' } });
  const a = await A.abrir(s, { largura: 1280, hash: 'config/parametros' });
  const { page } = a;
  await A.esperarTela(page, 'Configurações');
  await page.waitForSelector('[data-fechamento-config]');
  assert.match(await textoTela(page, '[data-fechamento-config]'), /Financeiro fechado até: 30\/09\/2026\.\s*Fechar ou reabrir o mês no Financeiro/);
  assert.equal(await page.locator('#cfg-financeiro-fin_bloqueio_ate, [data-campo="fin_bloqueio_ate"]').count(), 0, 'o campo não se edita aqui');
  await page.click('[data-fechamento-config] a');
  await A.esperarTela(page, 'Financeiro');
  await page.waitForSelector('[data-resumo-fechamento]');
  assert.deepEqual(a.estado.erros, []);
  await a.fechar();
});
