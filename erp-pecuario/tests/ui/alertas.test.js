'use strict';
/**
 * Fase 5, E5.4 (CONTRATOS, seção 77), nível 3 (Playwright): os alertas consolidados na faixa Pendências do Início e o contador
 * do menu, a 1280 e a 360 px. Base: o rebanho de exemplo (um sem brinco; ninguém pesado desde o marco zero, 01/01/2026) e um
 * avulso com uma parcela vencida (05/11) e outra que vence na semana (18/11); hoje é 13/11/2026, sem backup e sem o saldo inicial.
 *  - Uma ida só ao servidor para o painel e os alertas (dashboard.obter com `com_alertas`; nenhum alerta.listar à parte);
 *  - a ordem, a gravidade, o texto e a ação de cada alerta são os do servidor; o contador do menu = `contagem.pendentes`;
 *  - "Já vi" (só fora da gravidade alta) tira o alerta das pendências para "Já vistos (n)" e o contador desce, sem mudar a
 *    versão dos dados; "Mostrar de novo" o devolve; o "não avaliado" do saldo também tem o "Já vi";
 *  - a ação do alerta com os animais leva ao Rebanho filtrado por eles (o filtro diz qual e sai com um toque); a do atalho, à
 *    lista com o atalho; a das outras telas é um link;
 *  - sem rolagem horizontal e com os alvos de toque a 360 px; nenhum erro no console.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');

test.after(() => A.fecharBrowser());

async function textoTela(page, sel) { return (await page.textContent(sel)).replace(/\s+/g, ' ').trim(); }
const conta = (s, cod) => s.tabela('PLANO_CONTAS').find((c) => c.codigo === cod).conta_id;
function base(s) {
  A.semear(s);
  s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-10-01', conta_id: conta(s, 'COMBUSTIVEL'), valor: 60000, descricao: 'Diesel do trator' }, parcelas: [{ data_vencimento: '2026-11-05' }, { data_vencimento: '2026-11-18' }] }, 'av-1');
}
const lista = (s) => { const r = s.api({ rota: 'alerta.listar', dados: {} }); assert.equal(r.ok, true); return r.data; };
/** Os códigos na faixa Pendências (os pendentes) e nos "Já vistos", na ordem da tela. */
function naTela(page) {
  return page.evaluate(() => ({
    pendentes: [...document.querySelectorAll('[data-pendencias] > li[data-alerta], [data-pendencias] > li[data-nao-avaliado]')].map((li) => (li.dataset.alerta ? 'A:' + li.dataset.alerta : 'N:' + li.dataset.naoAvaliado)),
    gravidades: [...document.querySelectorAll('[data-pendencias] > li[data-alerta]')].map((li) => li.dataset.gravidade),
    vistos: [...document.querySelectorAll('[data-vistos] li')].map((li) => (li.dataset.alerta ? 'A:' + li.dataset.alerta : 'N:' + li.dataset.naoAvaliado)),
    resumoVistos: (document.querySelector('[data-vistos] summary') || {}).textContent || null,
  }));
}
/** O contador visível (o do menu a 1280 px; o da barra inferior a 360 px): {n, texto, leitor} ou null quando escondido. */
function contador(page) {
  return page.evaluate(() => {
    const vis = [...document.querySelectorAll('[data-contador-alertas]')].filter((el) => el.getBoundingClientRect().width > 0);
    if (!vis.length) return null;
    const el = vis[0];
    return { n: el.dataset.n, texto: el.children[0].textContent, leitor: el.children[1].textContent, quantos: vis.length };
  });
}
function esperados(l) {
  return [].concat(l.alertas.filter((a) => !a.ciente).map((a) => 'A:' + a.codigo), l.nao_avaliados.filter((a) => !a.ciente).map((a) => 'N:' + a.codigo));
}

for (const largura of [1280, 360]) {
  test('Pendências (' + largura + ' px): a lista do servidor numa ida só, com a ação de cada alerta, o contador no menu, o "Já vi" e o "Mostrar de novo"', async () => {
    const s = A.sistema();
    base(s);
    const a = await A.abrir(s, { largura, hash: 'inicio' });
    const { page } = a;
    try {
      await A.esperarTela(page, 'Início');
      await page.waitForSelector('[data-pendencias] [data-alerta="SEM_BRINCO"]');
      await A.esperarServidor(page);
      // Uma ida só: o painel e os alertas na mesma leitura (cada aba lida uma vez); nenhum alerta.listar à parte.
      assert.deepEqual(a.pedidos('dashboard.obter').map((p) => p.dados), [{ com_alertas: true }]);
      assert.equal(a.pedidos('alerta.listar').length, 0);
      const l0 = lista(s);
      assert.deepEqual(l0.alertas.map((x) => x.codigo), ['PARCELA_VENCIDA', 'BACKUP_ATRASADO', 'PARCELA_A_VENCER', 'SEM_PESAGEM', 'SEM_BRINCO'], 'a base do teste');
      let t = await naTela(page);
      assert.deepEqual(t.pendentes, esperados(l0), 'a ordem do servidor (gravidade e data), os "não avaliados" depois');
      assert.deepEqual(t.gravidades, l0.alertas.map((x) => x.gravidade));
      assert.equal(t.resumoVistos, null, 'nada visto ainda');
      for (const x of l0.alertas) {
        const txt = await textoTela(page, '[data-pendencias] [data-alerta="' + x.codigo + '"]');
        assert.ok(txt.indexOf(x.titulo + ': ' + x.mensagem) >= 0, x.codigo + ': o título e o texto do servidor (' + txt + ')');
        assert.ok(txt.indexOf(x.acao.rotulo) >= 0, x.codigo + ': a ação do servidor');
        assert.equal(await page.locator('[data-alerta="' + x.codigo + '"] [data-ciencia]').count(), x.pode_ciencia ? 1 : 0, x.codigo + ': "Já vi" só fora da gravidade alta');
      }
      assert.match(await textoTela(page, '[data-alerta="PARCELA_VENCIDA"]'), /Contas vencidas: 1 título vencido e em aberto: R\$ 300,00 a pagar\. Venceu em 05\/11\/2026/);
      assert.match(await textoTela(page, '[data-alerta="BACKUP_ATRASADO"]'), /Gravidade alta: Cópia de segurança atrasada/, 'a gravidade dita ao leitor de tela');
      assert.equal(await page.getAttribute('[data-alerta="BACKUP_ATRASADO"] a', 'data-rota'), 'config/sistema');
      assert.equal(await page.getAttribute('[data-alerta="PARCELA_A_VENCER"] a', 'data-rota'), 'financeiro/alertas');
      // O "não avaliado" do saldo também vem ao Início, com o motivo e o caminho para resolver.
      assert.match(await textoTela(page, '[data-nao-avaliado="SALDO_PROJETADO_NEGATIVO"]'), /Não avaliado: Sem o saldo inicial do caixa/);
      assert.equal(await page.getAttribute('[data-nao-avaliado="SALDO_PROJETADO_NEGATIVO"] a', 'data-rota'), 'config/parametros');
      // O contador do menu: a contagem do servidor.
      let c = await contador(page);
      assert.deepEqual(c, { n: String(l0.contagem.pendentes), texto: '6', leitor: ', 6 pendências', quantos: 1 });
      if (largura < 900) assert.ok(await page.isVisible('.barra-inferior [data-contador-alertas]'), 'no celular, na barra inferior');
      else assert.ok(await page.isVisible('#menu [data-contador-alertas]'), 'no computador, no menu lateral');
      assert.deepEqual(await A.alvosDeToque(page, '[data-secao="pendencias"]'), [], 'alvos de toque na faixa');
      const r0 = await A.semRolagemHorizontal(page);
      assert.ok(r0.sw <= r0.cw, 'sem rolagem horizontal (' + r0.sw + ' > ' + r0.cw + ')');

      // "Já vi" no sem brinco: sai das pendências para os vistos; o contador desce; a versão dos dados não muda.
      const versao = await page.evaluate(() => window.Store.versao());
      await page.click('[data-ciencia="A:SEM_BRINCO"]');
      await page.waitForSelector('[data-vistos] [data-alerta="SEM_BRINCO"]', { state: 'attached' });
      await A.esperarServidor(page);
      assert.deepEqual(a.pedidos('alerta.ciencia').map((p) => p.dados), [{ codigo: 'SEM_BRINCO', ciente: true }]);
      const l1 = lista(s);
      assert.equal(l1.alertas.find((x) => x.codigo === 'SEM_BRINCO').ciente, true);
      t = await naTela(page);
      assert.deepEqual(t.pendentes, esperados(l1));
      assert.deepEqual(t.vistos, ['A:SEM_BRINCO']);
      assert.equal(t.resumoVistos, 'Já vistos (1)');
      c = await contador(page);
      assert.deepEqual([c.n, c.texto, c.leitor], [String(l1.contagem.pendentes), '5', ', 5 pendências']);
      assert.equal(await page.evaluate(() => window.Store.versao()), versao, 'a ciência não muda a versão dos dados');
      assert.equal(a.pedidos('sistema.bootstrap').length, 1, 'nem pede a carga de novo');
      assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.id), 'faixa-pendencias', 'o foco vai para o título da faixa');
      // O "não avaliado" do saldo: "Já vi" também.
      await page.click('[data-ciencia="N:SALDO_PROJETADO_NEGATIVO"]');
      await page.waitForSelector('[data-vistos] [data-nao-avaliado="SALDO_PROJETADO_NEGATIVO"]', { state: 'attached' });
      t = await naTela(page);
      assert.deepEqual(t.vistos, ['A:SEM_BRINCO', 'N:SALDO_PROJETADO_NEGATIVO']);
      assert.equal(t.resumoVistos, 'Já vistos (2)');
      assert.equal((await contador(page)).texto, '4');
      // Ir e voltar: a lista vem da memória, já com o que foi visto (sem ida ao servidor).
      const n0 = a.estado.chamadas.length;
      await A.ir(page, 'rebanho', 'Rebanho');
      await A.ir(page, 'inicio', 'Início');
      await page.waitForSelector('[data-vistos]');
      assert.equal(a.estado.chamadas.length, n0, 'mesma versão dos dados: da memória');
      assert.deepEqual((await naTela(page)).vistos, ['A:SEM_BRINCO', 'N:SALDO_PROJETADO_NEGATIVO']);
      // "Mostrar de novo" devolve às pendências.
      await page.click('[data-vistos] summary');
      assert.deepEqual(await A.alvosDeToque(page, '[data-secao="pendencias"]'), [], 'alvos de toque com os vistos abertos');
      await page.click('[data-vistos] [data-ciencia="A:SEM_BRINCO"]');
      await page.waitForSelector('[data-pendencias] > li[data-alerta="SEM_BRINCO"]');
      await A.esperarServidor(page);
      assert.deepEqual(a.pedidos('alerta.ciencia').map((p) => p.dados).slice(-1), [{ codigo: 'SEM_BRINCO', ciente: false }]);
      t = await naTela(page);
      assert.deepEqual(t.pendentes, esperados(lista(s)));
      assert.deepEqual(t.vistos, ['N:SALDO_PROJETADO_NEGATIVO']);
      assert.equal((await contador(page)).texto, '5');
      assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });

  test('ação do alerta (' + largura + ' px): os animais do próprio alerta no Rebanho (o filtro diz qual e sai com um toque); o atalho; o link', async () => {
    const s = A.sistema();
    base(s);
    const a = await A.abrir(s, { largura, hash: 'inicio' });
    const { page } = a;
    try {
      await A.esperarTela(page, 'Início');
      await page.waitForSelector('[data-acao-alerta="SEM_PESAGEM"]');
      const ids = lista(s).alertas.find((x) => x.codigo === 'SEM_PESAGEM').ids;
      // O que não foi pesado: os animais que o servidor listou no alerta, e só eles.
      await page.click('button[data-acao-alerta="SEM_PESAGEM"]');
      await A.esperarTela(page, 'Rebanho');
      await page.waitForSelector('[data-limpar-ids]');
      assert.match(await textoTela(page, '[data-contagem]'), new RegExp('^' + ids.length + ' animais · situação: Ativos · animais sem pesagem recente$'));
      const naLista = await page.evaluate(() => window.TelaRebanho.filtros().ids);
      assert.deepEqual(naLista.slice().sort(), ids.slice().sort());
      const r0 = await A.semRolagemHorizontal(page);
      assert.ok(r0.sw <= r0.cw, 'sem rolagem horizontal no Rebanho filtrado');
      if (largura < 900) assert.deepEqual(await A.alvosDeToque(page, '#conteudo [role=group]'), [], 'alvos de toque nos atalhos');
      await page.click('[data-limpar-ids]');
      await page.waitForFunction(() => !document.querySelector('[data-limpar-ids]'));
      assert.match(await textoTela(page, '[data-contagem]'), /^4 animais · situação: Ativos$/, 'sem o filtro do alerta: o rebanho todo');
      // O atalho: sem brinco.
      await A.ir(page, 'inicio', 'Início');
      await page.waitForSelector('button[data-acao-alerta="SEM_BRINCO"]');
      await page.click('button[data-acao-alerta="SEM_BRINCO"]');
      await A.esperarTela(page, 'Rebanho');
      await page.waitForSelector('[data-atalho="SEM_BRINCO"][aria-pressed="true"]');
      assert.match(await textoTela(page, '[data-contagem]'), /^1 animal · situação: Ativos · sem brinco$/);
      // O link: as contas vencidas no Financeiro.
      await A.ir(page, 'inicio', 'Início');
      await page.waitForSelector('a[data-acao-alerta="PARCELA_VENCIDA"]');
      await page.click('a[data-acao-alerta="PARCELA_VENCIDA"]');
      await A.esperarTela(page, 'Financeiro');
      await page.waitForSelector('[data-secao="alerta-PARCELA_VENCIDA"]');
      assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });
}

test('Pendências: a falha do "Já vi" avisa e deixa o alerta onde estava; sem pendências, o contador some', async () => {
  const s = A.sistema();
  base(s);
  let falhar = true;
  const a = await A.abrir(s, {
    largura: 1280, hash: 'inicio',
    servidor: (pedido, executar) => {
      if (pedido.rota === 'alerta.ciencia' && falhar) return JSON.stringify({ ok: false, error: { code: 'VALIDATION', message: 'Esse alerta não está na lista de agora (talvez já tenha sido resolvido): atualize a lista.' } });
      return executar();
    },
  });
  const { page } = a;
  try {
    await A.esperarTela(page, 'Início');
    await page.waitForSelector('[data-ciencia="A:PARCELA_A_VENCER"]');
    await page.click('[data-ciencia="A:PARCELA_A_VENCER"]');
    await page.waitForSelector('.aviso-temporario.erro');
    assert.match(await textoTela(page, '.aviso-temporario.erro'), /Não foi possível marcar \(Esse alerta não está na lista de agora/);
    await A.esperarServidor(page);
    assert.equal(await page.locator('[data-pendencias] > li[data-alerta="PARCELA_A_VENCER"]').count(), 1, 'continua nas pendências');
    assert.equal(await page.isEnabled('[data-ciencia="A:PARCELA_A_VENCER"]'), true, 'o botão volta');
    assert.equal(await textoTela(page, '[data-ciencia="A:PARCELA_A_VENCER"]'), 'Já vi');
    assert.equal((await contador(page)).texto, '6', 'o contador não mudou');
    // Sem o que contar: o contador some (a lista do servidor com pendentes = 0).
    falhar = false;
    await page.evaluate(() => window.Store.definirAlertas({ alertas: [], nao_avaliados: [], contagem: { alertas: 0, nao_avaliados: 0, vistos: 0, pendentes: 0, por_gravidade: { ALTA: 0, MEDIA: 0, BAIXA: 0 } } }));
    assert.equal(await contador(page), null);
    assert.deepEqual(a.estado.erros, []);
  } finally {
    await a.fechar();
  }
});
