'use strict';
/**
 * Fase 5, conserto da revisão (rodada 4; CONTRATOS, seção 86), nível 3 (Playwright): os achados de tela, cada um escrito antes do
 * conserto e conferido falhando no código de antes:
 *  - achado 2 (a parte da tela): a restauração repetida pela QUOTA (a nova tentativa automática e o toque de novo na mesma janela)
 *    restaurava outra vez; a janela passa a mandar o mesmo pedido_id em todas as tentativas;
 *  - achado 5: o G4 do painel ("Animais por pasto") juntava dois pastos de mesmo nome numa barra só, e o resumo do filtro aplicado
 *    dizia só o nome.
 * Roda por `npm run ui:check`.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');
const { S } = A;

test.after(() => A.fecharBrowser());

const limpo = (t) => String(t || '').replace(/\s+/g, ' ').trim();
let n = 0;
const ok = (s, rota, dados) => { const r = s.api({ rota, idempotencyKey: 'r4ui-' + (++n), dados, avisosAceitos: ['LOTACAO_ACIMA_DA_CAPACIDADE'] }); assert.equal(r.ok, true, JSON.stringify(r.error)); return r.data; };

// ------------------------------------------------------------------ achado 5: o G4 com pastos de mesmo nome ----
function comHomonimo() {
  const s = A.sistema();
  A.semear(s);
  const retiro = ok(s, 'propriedade.salvar', { campos: { nome: 'Retiro', area_total_ha: 50 } }).property_id;
  const pa2 = ok(s, 'pasto.salvar', { campos: { property_id: retiro, nome: 'Pasto A', area_hectares: 10, posse: 'PROPRIO' } }).pasture_id;
  const v = s.tabela('ANIMAIS').find((x) => x.situacao_cadastral === 'ATIVO' && x.pasto_atual_id === S.PASTOS.A);
  ok(s, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-11-12', pasto_origem_id: S.PASTOS.A, pasto_destino_id: pa2 }, animais: [{ animal_id: v.animal_id }] });
  return { s, pa2 };
}
async function g4(page) {
  return page.evaluate(() => {
    const f = document.querySelector('[data-grafico-id="G4"]');
    const det = f.querySelector('details.grafico-tabela');
    if (det) det.open = true;
    return {
      marcas: [...f.querySelectorAll('svg [data-valor]')].map((m) => [m.dataset.x, Number(m.dataset.valor)]),
      linhas: [...f.querySelectorAll('table tbody tr')].map((tr) => [...tr.children].map((c) => c.textContent.replace(/\s+/g, ' ').trim())),
      cabecas: (document.querySelector('[data-indicador="cabecas"]') || {}).textContent || '',
    };
  });
}

for (const largura of [1280, 360]) {
  test('achado 5 (' + largura + ' px): o G4 mostra uma barra por pasto, o homônimo com a propriedade, e a soma bate com o cartão Cabeças', async () => {
    const { s } = comHomonimo();
    const a = await A.abrir(s, { largura, hash: 'inicio' });
    const { page } = a;
    try {
      await A.esperarServidor(page);
      await page.waitForSelector('[data-grafico-id="G4"] svg [data-valor]', { timeout: 15000 });
      const g = await g4(page);
      const xs = g.marcas.map((m) => m[0]);
      assert.equal(new Set(xs).size, xs.length, 'uma barra por pasto: ' + JSON.stringify(g.marcas));
      assert.ok(xs.indexOf('Pasto A (Retiro)') >= 0 && xs.some((x) => /^Pasto A \(.+\)$/.test(x) && x !== 'Pasto A (Retiro)'), JSON.stringify(xs));
      const soma = g.marcas.reduce((t, m) => t + m[1], 0);
      const cab = Number((/(\d+)/.exec(limpo(g.cabecas)) || [])[1]);
      assert.equal(soma, cab, 'a distribuição soma o cartão Cabeças (' + limpo(g.cabecas) + ')');
      assert.equal(g.linhas.length, g.marcas.length, '"Ver tabela" com as mesmas linhas: ' + JSON.stringify(g.linhas));
      assert.deepEqual(a.estado.erros, []);
    } finally {
      await a.fechar();
    }
  });
}

test('achado 5: o resumo do filtro aplicado no Início diz o pasto homônimo com a propriedade', async () => {
  const { s, pa2 } = comHomonimo();
  const a = await A.abrir(s, { largura: 1280, hash: 'inicio' });
  const { page } = a;
  try {
    await A.esperarServidor(page);
    await page.waitForSelector('[data-filtros-painel="barra"]');
    await page.selectOption('#ini-pa', pa2);
    await page.click('[data-filtros-painel="barra"] button:has-text("Aplicar")');
    await page.waitForFunction(() => /Pasto A/.test((document.querySelector('[data-resumo-filtros]') || {}).textContent || ''), null, { timeout: 15000 });
    assert.match(limpo(await page.textContent('[data-resumo-filtros]')), /· Pasto A \(Retiro\)( ·|$)/);
    assert.deepEqual(a.estado.erros, []);
  } finally {
    await a.fechar();
  }
});

// ------------------------------------------------------------------ achado 2: a restauração repetida pela QUOTA ----
test('achado 2: a QUOTA depois da troca do banco e o toque de novo na mesma janela mandam o mesmo pedido: uma cópia só, e o banco anterior é o de antes', async () => {
  const s = A.sistema();
  A.semear(s);
  const bk = ok(s, 'sistema.backup', {});
  assert.ok(bk.backup.id);
  const original = s.banco();
  let chamadas = 0;
  // A 1ª ida esbarra na cota depois de trocar o banco (outra aba ocupou 55 das 60 leituras); as três novas tentativas automáticas
  // também (a janela da cota cheia); o toque de novo, com a cota livre, passa.
  const servidor = (pedido, executar) => {
    if (pedido.rota !== 'sistema.restaurarBackup') return executar();
    chamadas += 1;
    if (chamadas === 1) {
      s.gas.cota.ligar({ leituras: 60, gravacoes: 60, janelaMs: 60000 });
      s.gas.cota.ocupar({ leituras: 55, gravacoes: 0 });
      try { return executar(); } finally { s.gas.cota.desligar(); }
    }
    if (chamadas <= 4) {
      s.gas.cota.ligar({ leituras: 0, janelaMs: 3600000 });
      try { return executar(); } finally { s.gas.cota.desligar(); }
    }
    return executar();
  };
  const a = await A.abrir(s, { largura: 1280, hash: 'config/sistema', relogio: Date.parse('2026-11-13T15:00:00.000Z'), servidor });
  const { page } = a;
  const dialogo = '[role=dialog]';
  try {
    await page.waitForSelector('[data-secao="backups"] button:has-text("Restaurar")', { timeout: 15000 });
    await page.click('[data-secao="backups"] button:has-text("Restaurar")');
    await page.waitForSelector(dialogo + ' #rst-palavra');
    await page.fill(dialogo + ' #rst-palavra', 'RESTAURAR');
    await page.fill(dialogo + ' textarea', 'Ensaio da cota');
    await page.click(dialogo + ' button:has-text("Restaurar o backup")');
    for (const seg of [10, 20, 30]) {
      await page.waitForFunction((sg) => new RegExp('tentando de novo em ' + sg + ' s').test(document.body.textContent), seg, { timeout: 15000 });
      await page.clock.fastForward(seg * 1000);
    }
    await page.waitForSelector(dialogo + ' [data-erro="QUOTA"]', { timeout: 15000 });
    assert.equal(chamadas, 4, 'a 1ª ida e as três novas tentativas automáticas');
    // A pessoa toca de novo na mesma janela.
    await page.click(dialogo + ' button:has-text("Restaurar o backup")');
    await page.waitForSelector(dialogo, { state: 'detached', timeout: 20000 });
    const pedidos = a.pedidos('sistema.restaurarBackup');
    assert.equal(pedidos.length, 5);
    const ids = new Set(pedidos.map((p) => p.dados.pedido_id));
    assert.equal(ids.size, 1, 'o mesmo pedido em todas as tentativas: ' + JSON.stringify([...ids]));
    assert.ok([...ids][0], 'o pedido leva o pedido_id da janela');
    const copias = s.gas.drive.fotografar().arquivos.map((x) => x[1]).filter((f) => f.appProperties && f.appProperties.erp_restaurado_de === bk.backup.id);
    assert.equal(copias.length, 1, 'uma cópia só do backup');
    const aud = s.tabela('AUDITORIA').filter((x) => /Banco restaurado/.test(x.valor_novo || ''));
    assert.equal(aud.length, 1);
    assert.ok(aud[0].valor_novo.indexOf(original) >= 0, 'a auditoria cita o banco de antes: ' + aud[0].valor_novo);
    assert.notEqual(s.banco(), original);
  } finally {
    await a.fechar();
  }
});
