'use strict';
/**
 * A tela no modo visitante somente leitura (docs/CONTRATOS.md, 88.7). A base DEMO é montada no projeto principal; o teste troca para
 * o projeto do visitante (MODO = VISITANTE, e-mails fictícios @example.com) e liga a conta só leitura do fake (`gas.leitor`: toda
 * gravação é recusada e contada). A página é a do doGet real. No modo normal, o mesmo atributo `data-grava` não esconde nada.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');

const CONVIDADO = 'convidado@example.com';
const FAIXA = 'Visitante — somente leitura (base de demonstração)';

/** Rebanho, um parceiro e uma compra com parcela em aberto (A pagar), na base do principal. */
function montar() {
  const s = A.sistema();
  A.semear(s);
  const parc = s.api({ rota: 'parceiro.salvar', idempotencyKey: 'p1', dados: { campos: { nome: 'Fazenda Vizinha', tipos: ['FORNECEDOR'] } } });
  assert.ok(parc.ok, JSON.stringify(parc.error));
  const compra = s.registrar({
    tipo: 'COMPRA', campos: { event_date: '2026-03-10', partner_id: parc.data.partner_id, pasto_destino_id: A.S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 300000 },
    animais: [{ brinco: '0501', sexo: 'M', castrado: false, reprodutor: false, idade_meses: 14 }], parcelas: [{ data_vencimento: '2026-12-30' }],
  }, 'compra');
  const animal = s.api({ rota: 'animal.resolver', dados: { termo: '0457' } });
  return { s, evento: compra.event_id, animalId: animal.ok && animal.data && animal.data.animal ? animal.data.animal.animal_id : null };
}
/** Passa o sistema para o projeto do visitante, lendo a mesma planilha como DEMO, com a conta do convidado. */
function paraVisitante(s) {
  const demo = s.banco();
  s.gas.projetos.trocar('VISITANTE_SCRIPT_ID');
  s.gas.props.script.setProperty('MODO', 'VISITANTE');
  s.gas.props.script.setProperty('VISITANTES', ' Convidado@Example.com ');
  s.gas.props.script.setProperty('DEMO_SPREADSHEET_ID', demo);
  s.gas.session.activeEmail = CONVIDADO;
  s.gas.session.effectiveEmail = CONVIDADO;
  s.gas.leitor.ligar();
}
/** Os [data-grava] e os links de gravação que estão visíveis na tela (o texto de cada um). */
function gravacoesVisiveis(page) {
  return page.$$eval('[data-grava], [data-ciencia], [data-atalho-ficha], [data-rota^="evento/novo"], [data-rota^="config"], [data-rota^="importar"]',
    (els) => els.filter((e) => e.getClientRects().length > 0).map((e) => e.getAttribute('data-rota') || e.textContent.trim()));
}

test.after(() => A.fecharBrowser());

test('visitante: a faixa exata, o menu sem Configurações e Importação, nenhum controle de gravação visível em cada tela, zero gravações', async () => {
  const { s, evento } = montar();
  paraVisitante(s);
  const a = await A.abrir(s, { largura: 1280, hash: 'inicio', params: { ambiente: 'producao' } });
  const { page } = a;
  try {
    assert.equal(await page.getAttribute('#app', 'data-visitante'), '1');
    assert.equal(await page.getAttribute('#app', 'data-ambiente'), 'DEMO', '?ambiente= ignorado');
    const faixas = await page.$$eval('#faixas .faixa', (els) => els.map((e) => e.textContent.trim()));
    assert.deepEqual(faixas, [FAIXA]);
    const menu = await page.$$eval('#menu [data-rota]', (els) => els.map((e) => e.getAttribute('data-rota')));
    assert.ok(menu.length >= 8, JSON.stringify(menu));
    assert.ok(!menu.some((r) => /^(config|importar|evento\/novo)/.test(r)), JSON.stringify(menu));
    assert.equal(await page.evaluate(() => [App.visitante(), App.podeRegistrar(), Rascunhos.modo()].join()), 'true,false,DESLIGADO');
    const telas = menu.concat(['pastos', 'pasto/' + A.S.PASTOS.A, 'evento/' + evento, 'financeiro/titulos', 'financeiro/fechamento', 'sanidade/produtos', 'sanidade/protocolos', 'reproducao/estacoes', 'relatorios/inventario']);
    let escondidos = 0;
    for (const rota of telas) {
      await A.ir(page, rota);
      await A.esperarServidor(page);
      assert.deepEqual(await gravacoesVisiveis(page), [], 'tela ' + rota);
      assert.deepEqual(await page.$$eval('#conteudo [data-erro]', (els) => els.map((e) => e.getAttribute('data-erro') + ': ' + e.textContent)), [], 'tela ' + rota + ' montou sem erro');
      escondidos += await page.$$eval('[data-grava], [data-ciencia], [data-atalho-ficha]', (els) => els.length);
    }
    // Os controles existem (o mesmo código do principal) e só estão escondidos: senão o teste não provaria nada.
    assert.ok(escondidos >= 10, 'controles de gravação escondidos: ' + escondidos);
    // Relatórios: o CSV fica (montado no aparelho); XLSX e PDF somem.
    await A.ir(page, 'relatorios/inventario');
    assert.equal(await page.isVisible('button:has-text("Baixar CSV")'), true);
    assert.equal(await page.isVisible('[data-exportar="XLSX"]'), false);
    assert.equal(await page.isVisible('[data-exportar="PDF"]'), false);
    // A ficha do animal (atalhos de registro, editar, anexar) também sem gravação.
    const animais = await page.evaluate(() => Store.animais().map((x) => x.animal_id));
    await A.ir(page, 'animal/' + animais[0]);
    await A.esperarServidor(page);
    assert.deepEqual(await gravacoesVisiveis(page), [], 'ficha do animal');
    // O Cliente recusa no aparelho a rota fora da lista branca, sem ir ao servidor.
    const antes = a.pedidos().length;
    const r = await page.evaluate(() => Cliente.comando('evento.registrar', { tipo: 'X' }).then(() => 'ok', (e) => e.code + ': ' + e.message));
    assert.equal(r, 'DENIED: Somente leitura: isto grava e não está disponível na demonstração.');
    const r2 = await page.evaluate(() => Cliente.consulta('rascunho.salvar', { chave: 'x', conteudo: {} }).then(() => 'ok', (e) => e.code));
    assert.equal(r2, 'DENIED');
    assert.equal(a.pedidos().length, antes, 'nada foi ao servidor');
    // O endereço de um formulário digitado na barra volta ao início com o aviso.
    for (const rota of ['evento/novo', 'config/parametros', 'importar', 'pesagens/curral', 'reproducao/tronco']) {
      await page.evaluate((x) => Roteador.ir(x), rota);
      await A.esperarTela(page);
      const atual = await page.evaluate(() => Roteador.atual());
      assert.ok(atual.indexOf(rota) !== 0, rota + ' → ' + atual);
    }
    assert.match(await page.textContent('#avisos'), /Somente leitura/);
    // O servidor recebeu só rotas da lista branca, e a conta só leitura não tentou gravar nada.
    const lista = s.G.Api.ROTAS_VISITANTE;
    assert.deepEqual(a.pedidos().map((p) => p.rota).filter((x) => lista.indexOf(x) < 0), []);
    assert.deepEqual(s.gas.leitor.tentativas(), []);
    assert.deepEqual(a.estado.erros, []);
  } finally { await a.fechar(); }
});

test('modo normal: o atributo data-grava não esconde nada (o dono vê os botões de gravar)', async () => {
  const { s } = montar();
  const a = await A.abrir(s, { largura: 1280, hash: 'pastos' });
  const { page } = a;
  try {
    assert.equal(await page.getAttribute('#app', 'data-visitante'), null);
    assert.equal(await page.isVisible('[data-grava]:has-text("Novo pasto")'), true);
    await A.ir(page, 'relatorios/inventario');
    assert.equal(await page.isVisible('[data-exportar="XLSX"]'), true);
    assert.equal(await page.evaluate(() => [App.visitante(), App.podeRegistrar()].join()), 'false,true');
    const menu = await page.$$eval('#menu [data-rota]', (els) => els.map((e) => e.getAttribute('data-rota')));
    assert.ok(menu.indexOf('config/parametros') >= 0, JSON.stringify(menu));
    assert.deepEqual(a.estado.erros, []);
  } finally { await a.fechar(); }
});
