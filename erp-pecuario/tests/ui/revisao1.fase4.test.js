'use strict';
/**
 * Fase 4, conserto da revisão (rodada 1; CONTRATOS, seção 64), nível 3 (Playwright): as telas dos achados.
 *  - Custos por animal com o rebanho inicial sem valor de abertura: o custo acumulado "—", com a frase do servidor (achado 7).
 *  - Patrimônio sem preço: "—" nos grupos e no custo; antes do marco zero, o negociado com o motivo (achados 16 e 23).
 *  - A pagar e a receber: os cartões do filtro; em "Pagos e recebidos", o pago e o recebido (achado 14).
 *  - O detalhe do recebimento com dedução retida: só "Receber", sem "Dividir"; a dedução com o motivo (achado 13).
 *  - O fechamento: as três visões "caixa, resultado e estoques no custo" (achado 21); o lançamento sem conta com a frase do
 *    servidor, sem o identificador da conta (achado 22); o bloco Financeiro do animal que saiu com a nota do rateio (achado 24).
 * A 1280 e a 360 px, sem rolagem horizontal e com os alvos de toque; nenhum número feito no aparelho.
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
const conta = (s, cod) => s.tabela('PLANO_CONTAS').find((c) => c.codigo === cod).conta_id;

/** O rebanho de exemplo (sem valor de abertura), a contabilidade de outubro, o diesel em 3 parcelas e a venda do 12 com o FUNRURAL retido. */
function base(s) {
  const ent = A.semear(s);
  s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-10-01', conta_id: conta(s, 'CONTABILIDADE'), valor: 25000, descricao: 'Contabilidade de outubro' }, parcelas: [{ data_vencimento: '2026-10-05', pago_em: '2026-10-05' }] }, 'cont-1');
  s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-11-01', conta_id: conta(s, 'COMBUSTIVEL'), valor: 30000, descricao: 'Diesel' }, parcelas: [{ data_vencimento: '2026-11-01' }, { data_vencimento: '2026-11-15' }, { data_vencimento: '2026-12-15' }] }, 'diesel-1');
  const frig = s.api({ rota: 'parceiro.salvar', idempotencyKey: 'p-frig', dados: { campos: { nome: 'Frigorífico', tipos: ['COMPRADOR'] } } }).data.partner_id;
  const macho = ent.animais.find((a) => a.brinco === '12').animal_id;
  const v = s.registrar({ tipo: 'VENDA', campos: { event_date: '2026-11-10', partner_id: frig, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 300000, valor_bruto: 300000 }, animais: [{ animal_id: macho }], parcelas: [{ data_vencimento: '2026-11-20' }], deducoes: [{ tipo: 'FUNRURAL', valor: 4500, retida_pelo_comprador: true }] }, 'venda-1');
  const fins = s.tabela('FINANCEIRO').filter((f) => f.event_id === v.event_id);
  return { macho, receita: fins.find((f) => f.natureza === 'RECEITA_VENDA_ANIMAIS').financial_id, retida: fins.find((f) => f.retida_pelo_comprador === true).financial_id };
}

for (const largura of [1280, 360]) {
  test('custos e patrimônio (' + largura + ' px): o custo acumulado sem aquisição conhecida é "—" com a frase do servidor; os grupos do patrimônio sem preço são "—"; antes do marco zero, o negociado traz o motivo', async () => {
    const s = A.sistema();
    base(s);
    const a = await A.abrir(s, { largura, hash: 'financeiro/custos' });
    const { page } = a;
    await A.esperarTela(page, 'Financeiro');
    await page.waitForSelector('[data-resumo-custos] [data-indicador="custo"]');
    const custo = await textoTela(page, '[data-indicador="custo"]');
    assert.doesNotMatch(custo, /R\$ 0,00 —/, 'nenhum zero inventado');
    assert.match(custo, /^Custo acumulado ?—/);
    assert.match(custo, /cabeças sem custo de aquisição conhecido/);
    await semProblemasDeLeiaute(page, largura, 'custo por animal');
    await A.ir(page, 'financeiro/patrimonio', 'Financeiro');
    await page.waitForSelector('[data-resumo-patrimonio] [data-indicador="custo"]');
    assert.match(await textoTela(page, '[data-indicador="custo"]'), /^Custo do rebanho ?— \(dados insuficientes\)/);
    const grupos = await textoTela(page, '[data-secao="patrimonio-grupos"]');
    assert.doesNotMatch(grupos, /R\$ 0,00/, 'os grupos sem referência mostram "—"');
    assert.match(grupos, /— \(/);
    await page.fill('#pat-data', '2025-12-15');
    await page.click('form[aria-label="Patrimônio"] button[type=submit]');
    await page.waitForFunction(() => /15\/12\/2025/.test((document.querySelector('[data-indicador="estimado"]') || {}).textContent || ''));
    const neg = await textoTela(page, '[data-indicador="negociado"]');
    assert.doesNotMatch(neg, /de 01\/01\/2026 a 15\/12\/2025/, 'sem o período invertido');
    assert.match(neg, /marco zero/i);
    await semProblemasDeLeiaute(page, largura, 'patrimônio');
    assert.deepEqual(a.estado.erros, []);
    await a.fechar();
  });

  test('títulos e detalhe (' + largura + ' px): os cartões são os do filtro de vencimento; em "Pagos e recebidos", o pago e o recebido; o recebimento com a retenção só se recebe inteiro (sem "Dividir"), e a dedução diz por quê', async () => {
    const s = A.sistema();
    const b = base(s);
    const a = await A.abrir(s, { largura, hash: 'financeiro/titulos' });
    const { page } = a;
    await A.esperarTela(page, 'Financeiro');
    await page.waitForSelector('[data-totais-titulos] [data-indicador="a_pagar"]');
    await page.fill('#tit-de', '2026-12-01');
    await page.fill('#tit-ate', '2026-12-31');
    await page.click('form[aria-label="Filtrar títulos"] button[type=submit]');
    await page.waitForFunction(() => /vencimento de 01\/12\/2026/.test((document.querySelector('[data-indicador="a_pagar"]') || {}).textContent || ''));
    const pagar = await textoTela(page, '[data-indicador="a_pagar"]');
    assert.match(pagar, /R\$ 100,00/, 'só a parcela de dezembro');
    assert.match(pagar, /nada vencido/);
    await page.locator('#tit-situacao').selectOption('PAGOS');
    await page.fill('#tit-de', '');
    await page.fill('#tit-ate', '');
    await page.click('form[aria-label="Filtrar títulos"] button[type=submit]');
    await page.waitForSelector('[data-totais-titulos] [data-indicador="pago"]');
    assert.match(await textoTela(page, '[data-indicador="pago"]'), /R\$ 250,00/, 'a contabilidade paga');
    await semProblemasDeLeiaute(page, largura, 'títulos');
    await A.ir(page, 'financeiro/lancamento/' + b.receita, 'Venda de 1 animal');
    await page.waitForSelector('[data-secao="parcelas"]');
    const acoesDe = '[data-secao="parcelas"] [data-baixar], [data-secao="parcelas"] [data-dividir], [data-secao="parcelas"] [data-desfazer]';
    const acoes = await page.locator(acoesDe).allTextContents();
    assert.deepEqual(acoes.map((x) => x.trim()), ['Receber'], 'o recebimento com a dedução retida se recebe inteiro');
    await A.ir(page, 'financeiro/lancamento/' + b.retida, 'Contribuição previdenciária');
    await page.waitForSelector('[data-secao="parcelas"]');
    assert.match(await textoTela(page, '[data-secao="parcelas"]'), /Descontada pelo comprador/);
    assert.equal(await page.locator(acoesDe).count(), 0);
    await semProblemasDeLeiaute(page, largura, 'detalhe do lançamento');
    assert.deepEqual(a.estado.erros, []);
    await a.fechar();
  });

  test('fechamento, alertas e ficha (' + largura + ' px): as três visões "caixa, resultado e estoques no custo"; o lançamento sem conta com a frase do servidor; o bloco Financeiro do animal que saiu com a nota do rateio de depois', async () => {
    const s = A.sistema();
    const b = base(s);
    // O rateio da contabilidade entre os dois de outubro e, depois da venda do 12, de novo só para ele (o custo dele muda depois da saída).
    const cont = s.tabela('FINANCEIRO').find((f) => f.descricao === 'Contabilidade de outubro').financial_id;
    const outra = s.tabela('ANIMAIS').find((x) => x.brinco === '0457').animal_id;
    s.registrar({ tipo: 'RATEIO', campos: { event_date: '2026-10-01', financial_id: cont, criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-10-01' }, animais_rateio: [{ animal_id: b.macho }, { animal_id: outra }] }, 'rat-1');
    s.registrar({ tipo: 'RATEIO', campos: { event_date: '2026-11-12', financial_id: cont, criterio: 'MANUAL', escopo_tipo: 'LISTA', justificativa_rateio: 'Era do 12' }, animais_rateio: [{ animal_id: b.macho, valor: 20000 }, { animal_id: outra, valor: 5000 }] }, 'rat-2');
    const diesel = s.tabela('FINANCEIRO').find((f) => f.descricao === 'Diesel').financial_id;
    s.editar('FINANCEIRO', diesel, 'conta_id', '00000000-0000-4000-8000-00000000ffff');
    const a = await A.abrir(s, { largura, hash: 'financeiro/fechamento' });
    const { page } = a;
    await A.esperarTela(page, 'Financeiro');
    await page.waitForSelector('[data-indicador="conciliacao"]');
    assert.match(await textoTela(page, '[data-indicador="conciliacao"]'), /caixa, resultado e estoques no custo batem até hoje/);
    await A.ir(page, 'financeiro/alertas', 'Financeiro');
    await page.waitForSelector('[data-secao="alerta-LANCAMENTO_SEM_CONTA"]');
    const sem = await textoTela(page, '[data-secao="alerta-LANCAMENTO_SEM_CONTA"]');
    assert.match(sem, /aponta para uma conta que não está mais no plano de contas/);
    assert.doesNotMatch(sem, /00000000-0000/, 'sem o identificador da conta');
    await semProblemasDeLeiaute(page, largura, 'alertas');
    await A.ir(page, 'animal/' + b.macho + '/financeiro', '12');
    await page.waitForSelector('[data-bloco-financeiro]');
    assert.match(await textoTela(page, '[data-bloco-financeiro]'), /Pelo rateio de hoje: depois da saída em 10\/11\/2026, o custo dele mudou por rateio/);
    await semProblemasDeLeiaute(page, largura, 'ficha do animal que saiu');
    assert.deepEqual(a.estado.erros, []);
    await a.fechar();
  });
}
