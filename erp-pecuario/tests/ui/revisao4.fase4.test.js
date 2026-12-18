'use strict';
/**
 * Fase 4, conserto da revisão (rodada 4; CONTRATOS, seção 67), pela tela: a folha da categoria e a do pasto têm o "Motivo da mudança",
 * que vai como a justificativa do aviso do período fechado — com o mês fechado, a revisão do peso de referência da categoria (e a posse
 * do pasto) se grava pela tela, depois do aviso confirmado com o motivo. Escritos antes do conserto.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');
const { S } = A;

test.after(() => A.fecharBrowser());

/** O rebanho inicial com o boi 20 sem pesagem, o preço do BOI por kg vivo desde 01/01/2026 e fevereiro fechado. */
function comFevereiroFechado() {
  const s = A.sistema();
  s.gas.clock.now = Date.parse('2026-01-10T15:00:00.000Z');
  s.registrar(S.entradaInicial([S.bicho({ brinco: '20', sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA' })], { event_date: S.D0 }), 'ini');
  const boi = s.tabela('CATEGORIAS').find((x) => x.codigo === 'BOI');
  const r1 = s.api({ rota: 'preco.salvar', idempotencyKey: 'p1', dados: { campos: { escopo: 'CATEGORIA', category_id: boi.category_id, base: 'KG_VIVO', valor: 1000, vigencia_inicio: '2026-01-01' } } });
  assert.equal(r1.ok, true, JSON.stringify(r1.error));
  s.gas.clock.now = Date.parse('2026-03-10T15:00:00.000Z');
  const f = s.api({ rota: 'financeiro.fechamento', idempotencyKey: 'f1', dados: { acao: 'FECHAR', mes: '2026-02', justificativa: 'Conferido' } });
  assert.equal(f.ok, true, JSON.stringify(f.error));
  return { s, boi };
}

for (const largura of [1280, 360]) {
  test('achados 9 e 13, a ' + largura + ' px: a folha "Editar categoria" tem o motivo da mudança; com fevereiro fechado, o peso de referência revisto pede o aviso e grava com o motivo', async () => {
    const { s, boi } = comFevereiroFechado();
    const a = await A.abrir(s, { largura });
    const page = a.page;
    try {
      await A.ir(page, 'config/categorias', 'Configura');
      // A 1280 px, a linha da tabela; a 360 px, o cartão da linha (a mesma chave).
      await page.locator('[data-chave="' + boi.category_id + '"] button:has-text("Editar")').first().click();
      await page.waitForSelector('[role=dialog] form[data-cadastro="categoria.salvar"]');
      assert.equal(await page.locator('[role=dialog] [data-campo="justificativa"]').count(), 1, 'a folha tem o campo do motivo');
      const novo = (boi.peso_referencia_kg || 450) + 50;
      await page.locator('[role=dialog] [data-campo="peso_referencia_kg"] input').fill(String(novo));
      await page.click('[role=dialog] button[data-acao-principal]');
      await A.esperarServidor(page);
      const txt = (await page.$eval('[role=dialog]', (el) => el.textContent)).replace(/\s+/g, ' ');
      assert.match(txt, /período financeiro fechado/, 'o aviso do período fechado');
      for (const c of await page.$$('[role=dialog] .lista-avisos input[type=checkbox]')) await c.check();
      await page.locator('[role=dialog] [data-campo="justificativa"] input, [role=dialog] [data-campo="justificativa"] textarea').first().fill('Pesagem do lote de bois em março');
      await page.click('[role=dialog] button[data-acao-principal]');
      await A.esperarServidor(page);
      const cat = s.tabela('CATEGORIAS').find((x) => x.codigo === 'BOI');
      assert.equal(cat.peso_referencia_kg, novo, 'o peso de referência foi gravado pela tela');
      const pedidos = a.pedidos('categoria.salvar');
      const ultimo = pedidos[pedidos.length - 1];
      assert.equal(ultimo.dados.justificativa, 'Pesagem do lote de bois em março', 'o motivo vai como a justificativa');
      assert.equal(ultimo.dados.campos.justificativa, undefined, 'o motivo não é campo da categoria');
      assert.ok((ultimo.avisosAceitos || []).includes('PERIODO_BLOQUEADO'));
    } finally {
      await a.fechar();
    }
  });
}

test('achado 11, a 1280 px: a folha "Editar pasto" tem o motivo da mudança; com junho fechado e o aluguel de junho, mudar a posse pede o aviso e grava com o motivo', async () => {
  const s = A.sistema();
  s.gas.clock.now = Date.parse('2027-05-01T15:00:00.000Z');
  const viz = s.api({ rota: 'parceiro.salvar', idempotencyKey: 'pz', dados: { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } } }).data.partner_id;
  assert.equal(s.api({ rota: 'pasto.salvar', idempotencyKey: 'pb', dados: { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz, area_hectares: 20 }, justificativa: 'Arrendado' } }).ok, true);
  s.gas.clock.now = Date.parse('2027-06-01T15:00:00.000Z');
  const conta = s.tabela('PLANO_CONTAS').find((x) => x.codigo === 'ARRENDAMENTO_PASTO').conta_id;
  const l = s.api({ rota: 'evento.registrar', idempotencyKey: 'al', dados: { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: conta, valor: 60000, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2027-06-01', competencia_fim: '2027-06-30', descricao: 'Arrendamento de junho' }, parcelas: [{ data_vencimento: '2027-06-05' }] } });
  assert.equal(l.ok, true, JSON.stringify(l.error));
  s.gas.clock.now = Date.parse('2027-07-05T15:00:00.000Z');
  const f = s.api({ rota: 'financeiro.fechamento', idempotencyKey: 'f1', dados: { acao: 'FECHAR', mes: '2027-06', justificativa: 'Conferido' }, avisosAceitos: ['PERIODO_BLOQUEADO'] });
  assert.equal(f.ok, true, JSON.stringify(f.error));
  const a = await A.abrir(s, { largura: 1280 });
  const page = a.page;
  try {
    const nome = s.tabela('PASTOS').find((x) => x.pasture_id === S.PASTOS.B).nome;
    await A.ir(page, 'pastos', 'Pastos');
    await page.click('[data-pasto="' + S.PASTOS.B + '"] a');
    await A.esperarTela(page, nome);
    await page.click('button:has-text("Editar pasto")');
    await page.waitForSelector('[role=dialog] form[data-cadastro="pasto.salvar"]');
    assert.equal(await page.locator('[role=dialog] [data-campo="justificativa"]').count(), 1, 'a folha tem o campo do motivo');
    await page.click('[role=dialog] [data-campo="posse"] label.opcao:has-text("Próprio")');
    await page.click('[role=dialog] button[data-acao-principal]');
    await A.esperarServidor(page);
    const txt = (await page.$eval('[role=dialog]', (el) => el.textContent)).replace(/\s+/g, ' ');
    assert.match(txt, /custo por pasto/, 'o aviso do período fechado');
    for (const c of await page.$$('[role=dialog] .lista-avisos input[type=checkbox]')) await c.check();
    await page.locator('[role=dialog] [data-campo="justificativa"] input, [role=dialog] [data-campo="justificativa"] textarea').first().fill('Comprei o pasto em julho');
    await page.click('[role=dialog] button[data-acao-principal]');
    await A.esperarServidor(page);
    assert.equal(s.tabela('PASTOS').find((x) => x.pasture_id === S.PASTOS.B).posse, 'PROPRIO', 'a posse foi gravada pela tela');
  } finally {
    await a.fechar();
  }
});

for (const largura of [1280, 360]) {
  test('achado 16, a ' + largura + ' px: a margem sem o peso da venda mostra o motivo do servidor na lista e na ficha; a nota do fluxo cita os cartões dos vencidos; a do fechamento, o que mais pede a justificativa', async () => {
    const s = A.sistema();
    s.gas.clock.now = Date.parse('2027-03-01T15:00:00.000Z');
    const forn = s.api({ rota: 'parceiro.salvar', idempotencyKey: 'pf', dados: { campos: { nome: 'Forn', tipos: 'FORNECEDOR' } } }).data.partner_id;
    const comp = s.api({ rota: 'parceiro.salvar', idempotencyKey: 'pc', dados: { campos: { nome: 'Comp', tipos: 'COMPRADOR' } } }).data.partner_id;
    const cp = s.api({ rota: 'evento.registrar', idempotencyKey: 'cp', avisosAceitos: ['POSSIVEL_DUPLICIDADE'], dados: { tipo: 'COMPRA', campos: { event_date: '2027-03-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 300000 }, animais: [{ brinco: 'K9', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, valor_individual: 300000 }], parcelas: [{ data_vencimento: '2027-03-01' }] } });
    assert.equal(cp.ok, true, JSON.stringify(cp.error));
    const id = cp.data.animais[0].animal_id;
    s.gas.clock.now = Date.parse('2027-06-10T15:00:00.000Z');
    const v = s.api({ rota: 'evento.registrar', idempotencyKey: 'vd', dados: { tipo: 'VENDA', campos: { event_date: '2027-06-10', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: id }], parcelas: [{ data_vencimento: '2027-06-10' }] } });
    assert.equal(v.ok, true, JSON.stringify(v.error));
    const a = await A.abrir(s, { largura, hash: 'financeiro/custos' });
    const page = a.page;
    try {
      await A.esperarTela(page, 'Financeiro');
      await page.waitForSelector('[data-chave^="' + id + '|"]');
      const linha = (await page.$eval('[data-chave^="' + id + '|"]', (el) => el.textContent)).replace(/\s+/g, ' ');
      assert.match(linha, /Sem o peso do animal na venda, a margem por arroba não é calculada\./, 'a lista mostra o motivo');
      // O toque no animal abre o custo dele na data da lista (revisão da Fase 4, rodada 6, achado 4; antes abria a ficha), com o mesmo
      // motivo; a ficha fica a um toque.
      await page.click('[data-chave^="' + id + '|"] a[data-rota^="financeiro/custos/animal/"]');
      await page.waitForSelector('[data-custo-animal] [data-dado="custo-animal-contas"], [data-custo-animal] [data-secao="custo-animal-contas"]');
      const custo = (await page.$eval('[data-custo-animal]', (el) => el.textContent)).replace(/\s+/g, ' ');
      assert.match(custo, /Margem por @\s*— \(Sem o peso do animal na venda, a margem por arroba não é calculada\.\)/, 'o custo do animal mostra o motivo');
      await page.click('[data-custo-animal] a[data-rota="animal/' + id + '/financeiro"]');
      await page.waitForSelector('[data-bloco-financeiro]');
      const ficha = (await page.$eval('[data-bloco-financeiro]', (el) => el.textContent)).replace(/\s+/g, ' ');
      assert.match(ficha, /Margem por arroba\s*— \(Sem o peso do animal na venda, a margem por arroba não é calculada\.\)/, 'a ficha mostra a linha com o motivo');
      await A.ir(page, 'financeiro/fluxo', 'Financeiro');
      await page.waitForSelector('[data-indicador="vencidos-pagar"]');
      const fluxo = (await page.$eval('main', (el) => el.textContent)).replace(/\s+/g, ' ');
      assert.match(fluxo, /ficam em "A pagar vencido" e "A receber vencido"/);
      assert.doesNotMatch(fluxo, /ficam em "Vencidos"/);
      await A.ir(page, 'financeiro/fechamento', 'Financeiro');
      await page.waitForSelector('[data-resumo-fechamento]');
      const fech = (await page.$eval('main', (el) => el.textContent)).replace(/\s+/g, ' ');
      assert.match(fech, /nascimento, morte, pesagem/);
      assert.match(fech, /corrigir o cadastro de um animal/);
      assert.match(fech, /uma categoria ou a posse e a área de um pasto/);
    } finally {
      await a.fechar();
    }
  });
}
