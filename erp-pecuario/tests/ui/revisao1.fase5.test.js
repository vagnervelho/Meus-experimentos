'use strict';
/**
 * Fase 5, conserto da revisão (rodada 1; CONTRATOS, seção 83), nível 3 (Playwright): os achados de tela, cada um escrito antes do
 * conserto e conferido falhando no código de antes:
 *  - achado 4: o Início gravava o período padrão do servidor nos filtros da tela (De e Até) no primeiro carregamento; no dia
 *    seguinte, "Atualizar" e a volta ao Início pediam o painel com o dia de ontem. Agora os campos mostram o padrão, mas o pedido
 *    só leva a data que a pessoa escolheu;
 *  - achados 5, 11 e 14: o cartão do valor estimado dizia "cadastre o preço" com o preço cadastrado e o peso faltando, e escondia a
 *    cobertura sem valor; os cartões de peso não diziam "nenhuma cabeça com peso" (as chaves do texto eram outras);
 *  - achado 8: na prévia do relatório, o motivo da célula de texto vazia ficava só para o leitor de tela (oculto-visual).
 * Roda por `npm run ui:check`.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');
const { ok } = require('./apoio-painel');

test.after(() => A.fecharBrowser());

const limpo = (t) => String(t || '').replace(/\s+/g, ' ').trim();
async function esperarPainel(page) {
  await A.esperarServidor(page);
  await page.waitForSelector('[data-indicador="cabecas"]');
}
/** O motivo do "—" de um cartão do Início, aberto pelo botão (o texto que o pecuarista lê). */
async function motivoDoCartao(page, qual) {
  await page.click('[data-indicador="' + qual + '"] button.indicador-sem-valor');
  return limpo(await page.textContent('#mot-' + qual));
}

test('achado 4: no dia seguinte, "Atualizar" e a volta ao Início mostram o rebanho de hoje (o período padrão não fica preso no dia em que a tela abriu)', async () => {
  const s = A.sistema();
  A.semear(s);
  s.gas.clock.now = Date.parse('2026-11-13T13:00:00Z');
  const a = await A.abrir(s, { largura: 1280 });
  const { page } = a;
  try {
    await A.esperarTela(page, 'Início');
    await esperarPainel(page);
    assert.match(limpo(await page.textContent('[data-secao="rebanho"] h2')), /Rebanho em 13\/11\/2026/);
    // Os campos mostram o período que vale (o padrão do servidor), sem virar filtro escolhido.
    const d0 = s.api({ rota: 'dashboard.obter', dados: {} }).data.periodo;
    assert.deepEqual([await page.inputValue('#ini-de'), await page.inputValue('#ini-ate')], [d0.inicio, d0.fim], 'os campos mostram o período padrão');
    // O dia vira na fazenda e alguém registra uma morte de hoje noutro aparelho.
    s.gas.clock.now = Date.parse('2026-11-14T13:00:00Z');
    const an = s.tabela('ANIMAIS').find((x) => x.brinco === '12');
    const r = s.api({ rota: 'evento.registrar', idempotencyKey: 'morte-14', dados: { tipo: 'MORTE', campos: { event_date: '2026-11-14', causa: 'DOENCA' }, animais: [{ animal_id: an.animal_id }] } });
    assert.equal(r.ok, true, JSON.stringify(r.error));
    const hoje = s.api({ rota: 'dashboard.obter', dados: {} }).data;
    await page.click('button:has-text("Atualizar")');
    await esperarPainel(page);
    const pedido = a.pedidos('dashboard.obter').slice(-1)[0].dados;
    assert.deepEqual([pedido.data_inicio, pedido.data_fim], [undefined, undefined], 'o pedido do Atualizar não leva o período de ontem');
    assert.match(limpo(await page.textContent('[data-secao="rebanho"] h2')), /Rebanho em 14\/11\/2026/);
    assert.equal(limpo(await page.textContent('[data-indicador="cabecas"] .indicador-valor')), String(hoje.itens.cabecas.valor), 'as cabeças de hoje (sem o morto)');
    assert.deepEqual([await page.inputValue('#ini-de'), await page.inputValue('#ini-ate')], [hoje.periodo.inicio, hoje.periodo.fim], 'os campos mostram o período de hoje');
    // Sai e volta ao Início: o mesmo dia de hoje.
    await A.ir(page, 'rebanho');
    await A.ir(page, 'inicio', 'Início');
    await esperarPainel(page);
    assert.match(limpo(await page.textContent('[data-secao="rebanho"] h2')), /Rebanho em 14\/11\/2026/);
    a.pedidos('dashboard.obter').forEach((p) => assert.deepEqual([p.dados.data_inicio, p.dados.data_fim], [undefined, undefined], 'nenhum pedido levou um período que a pessoa não escolheu'));
    // A data escolhida pela pessoa vale (e vai no pedido).
    await page.fill('#ini-ate', '2026-11-13');
    await page.click('[data-filtros-painel="barra"] button:has-text("Aplicar")');
    await esperarPainel(page);
    assert.equal(a.pedidos('dashboard.obter').slice(-1)[0].dados.data_fim, '2026-11-13', 'a data escolhida vai no pedido');
    assert.match(limpo(await page.textContent('[data-secao="rebanho"] h2')), /Rebanho em 13\/11\/2026/);
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

for (const largura of [1280, 360]) {
  test('achados 5, 11 e 14 (' + largura + ' px): com o preço por arroba e nenhuma cabeça pesada, o valor estimado diz que falta o peso (com a cobertura) e os cartões de peso dizem "nenhuma cabeça com peso"', async () => {
    const s = A.sistema();
    A.semear(s);
    ok(s, 'preco.salvar', { campos: { escopo: 'GERAL', base: 'ARROBA', valor: 32000, rendimento_carcaca_pct: 52, vigencia_inicio: '2026-01-01' } });
    const ve = s.api({ rota: 'dashboard.obter', dados: {} }).data.itens.valor_estimado;
    assert.deepEqual([ve.valor, ve.motivo], [null, 'DADOS_INSUFICIENTES'], 'premissa do servidor');
    const a = await A.abrir(s, { largura });
    const { page } = a;
    try {
      await A.esperarTela(page, 'Início');
      await esperarPainel(page);
      const mv = await motivoDoCartao(page, 'valor-estimado');
      assert.match(mv, /peso/, 'o motivo fala do peso que falta');
      assert.doesNotMatch(mv, /cadastre o preço|sem preço/i, 'não manda cadastrar o preço que já existe');
      const notas = await page.$$eval('[data-indicador="valor-estimado"] .indicador-nota', (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
      assert.ok(notas.indexOf(ve.cobertura.rotulo) >= 0, 'a cobertura aparece também sem valor: ' + JSON.stringify(notas));
      for (const qual of ['peso-medio', 'peso']) assert.match(await motivoDoCartao(page, qual), /nenhuma cabeça com peso na data/, 'o motivo do cartão ' + qual);
      // O Financeiro › Patrimônio: o mesmo motivo, com a explicação do servidor.
      await A.ir(page, 'financeiro/patrimonio', 'Financeiro');
      await A.esperarServidor(page);
      await page.waitForSelector('[data-indicador="estimado"]');
      const fin = limpo(await page.textContent('[data-indicador="estimado"]'));
      assert.ok(fin.indexOf(ve.explicacao) >= 0, 'a explicação no Financeiro: ' + fin);
      assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });

  test('achado 8 (' + largura + ' px): na prévia do relatório, o motivo da célula de texto vazia aparece na tela (não só para o leitor de tela)', async () => {
    const s = A.sistema();
    A.semear(s);
    const r = s.api({ rota: 'relatorio.obter', dados: { id: 'inventario', filtros: {} } }).data;
    const semBrinco = r.linhas.find((l) => l.valores.brinco === null);
    assert.equal(semBrinco.motivos.brinco, 'SEM_BRINCO', 'premissa: o animal sem brinco');
    const a = await A.abrir(s, { largura, hash: 'relatorios/inventario' });
    const { page } = a;
    try {
      await A.esperarTela(page, 'Inventário');
      await A.esperarServidor(page);
      await page.waitForSelector('[data-relatorio-tabela] tbody tr');
      const i = r.colunas.findIndex((c) => c.id === 'brinco');
      const cel = await page.$eval('[data-relatorio-tabela] tbody tr[data-chave="' + semBrinco.chave + '"]', (tr, k) => {
        const td = tr.children[k];
        td.scrollIntoView();
        const visiveis = Array.from(td.querySelectorAll('*')).filter((e) => !e.closest('.oculto-visual') && !e.children.length).filter((e) => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1; }).map((e) => e.textContent.trim());
        return { texto: td.textContent.replace(/\s+/g, ' ').trim(), visiveis };
      }, i);
      const motivo = '(' + r.motivos.SEM_BRINCO + ')';
      assert.equal(cel.texto, '— ' + motivo, 'o texto da célula');
      assert.ok(cel.visiveis.indexOf(motivo) >= 0, 'o motivo é visível: ' + JSON.stringify(cel.visiveis));
      assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });
}

test('achado 5 (o caso misto): preço só para a categoria do garrote, sem pesagem — o valor estimado conta as cabeças sem preço e as sem peso (não diz que nenhuma tem preço)', async () => {
  const s = A.sistema();
  A.semear(s);
  const inv = s.api({ rota: 'relatorio.obter', dados: { id: 'inventario', filtros: {} } }).data;
  const cat = s.tabela('CATEGORIAS').find((c) => c.nome === inv.linhas.find((l) => l.valores.brinco === '12').valores.categoria);
  ok(s, 'preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat.category_id, base: 'ARROBA', valor: 32000, rendimento_carcaca_pct: 52, vigencia_inicio: '2026-01-01' } });
  const ve = s.api({ rota: 'dashboard.obter', dados: {} }).data.itens.valor_estimado;
  assert.deepEqual([ve.valor, ve.motivo, ve.cobertura.sem_peso, ve.cobertura.sem_referencia], [null, 'SEM_VALOR_DE_REFERENCIA', 1, 3], 'premissa do servidor');
  const a = await A.abrir(s, { largura: 1280 });
  const { page } = a;
  try {
    await A.esperarTela(page, 'Início');
    await esperarPainel(page);
    const mv = await motivoDoCartao(page, 'valor-estimado');
    assert.match(mv, /3 cabeças sem preço de referência e 1 sem peso/, mv);
    assert.doesNotMatch(mv, /para nenhuma cabeça/, 'não diz que nenhuma cabeça tem preço');
    const notas = await page.$$eval('[data-indicador="valor-estimado"] .indicador-nota', (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
    assert.ok(notas.indexOf(ve.cobertura.rotulo) >= 0, 'a cobertura: ' + JSON.stringify(notas));
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});

test('achado 13: o que o guia (seção 7, passo 2) diz que aparece ao tocar em "Ver relatório" está visível na tela (não só para o leitor de tela)', async () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const guia = fs.readFileSync(path.join(__dirname, '..', '..', 'docs', 'GUIA_DO_USUARIO.md'), 'utf8');
  const secao = guia.slice(guia.indexOf('## 7. Relatórios e exportação'));
  const passo = secao.slice(secao.indexOf('2. Escolha os filtros'), secao.indexOf('3. Para levar o relatório'));
  // O itálico (*texto*), não o negrito (**texto**): o texto que o guia cita da tela.
  const frases = Array.from(passo.replace(/\*\*[^*]+\*\*/g, '').matchAll(/\*([^*]+)\*/g), (x) => x[1]);
  assert.ok(frases.length > 0, 'o passo cita o texto da tela');
  const s = A.sistema();
  A.semear(s);
  const a = await A.abrir(s, { largura: 360, hash: 'relatorios/inventario' });
  const { page } = a;
  try {
    await A.esperarTela(page, 'Inventário');
    await A.esperarServidor(page);
    await page.waitForSelector('[data-relatorio-tabela] tbody tr');
    for (const frase of frases) {
      // O exemplo do guia com os números trocados por "qualquer número".
      const re = new RegExp('^' + frase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\d+|N/g, '\\d+') + '$');
      // O texto que se vê: o dos nós de texto fora de .oculto-visual (o que só o leitor de tela lê não conta,
      // nem no elemento que o envolve).
      const visivel = await page.$$eval('#conteudo *', (els, fonte) => {
        const r = new RegExp(fonte);
        const textoVisivel = (e) => {
          let t = '';
          const andar = (n) => {
            if (n.nodeType === 3) { t += n.nodeValue; return; }
            if (n.nodeType !== 1 || n.classList.contains('oculto-visual') || n.hidden) return;
            n.childNodes.forEach(andar);
          };
          andar(e);
          return t.replace(/\s+/g, ' ').trim();
        };
        return els.some((e) => !e.closest('.oculto-visual') && e.getBoundingClientRect().width > 1 && r.test(textoVisivel(e)));
      }, re.source);
      assert.ok(visivel, 'o texto do guia "' + frase + '" está visível na tela');
    }
    assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
  } finally {
    await a.fechar();
  }
});
