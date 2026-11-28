'use strict';
/**
 * Fase 4, conserto da revisão (rodada 2; CONTRATOS, seção 65), nível 3 (Playwright): as telas dos achados.
 *  - Os gráficos de dinheiro (fluxo de caixa e patrimônio) com as marcas do eixo em reais, dentro da faixa dos valores da tabela, e
 *    sem marcas coladas a 360 px (achado 3).
 *  - A baixa em lote com uma parcela marcada (o recebimento com a dedução retida): sem o campo da baixa em parte; o texto no
 *    singular (achado 12).
 *  - O cartão "Resultado de quem saiu" sem nenhuma linha com resultado: "—" com a frase do servidor (achado 13).
 *  - A pagar e a receber: o duplo clique em "Filtrar" e o filtro trocado com a rede lenta mostram só os cartões e a lista do último
 *    filtro (achado 14).
 *  - A prévia da baixa: a resposta velha não cobre a nova, e mudar um campo apaga a prévia (achado 15).
 *  - Os filtros Conta e Parceiro com os desativados (achado 16).
 *  - O fechamento com a conciliação quebrada: a frase do servidor, sem "batem" (achado 18).
 *  - O período fechado na folha da baixa: o aviso confirmado uma vez; a falta da justificativa marca o campo (achado 19).
 *  - O patrimônio sem preço no marco zero: sem o botão "Aplicar", com a frase do servidor (achado 20).
 *  - O Resultado a 360 px: sem "Ordenar por" nas tabelas sem coluna ordenável (achado 21).
 * A 1280 e a 360 px, sem rolagem horizontal e com os alvos de toque; nenhum número feito no aparelho.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');

const { S } = A;
test.after(() => A.fecharBrowser());

const dialogo = '[role=dialog]';
async function textoTela(page, sel) { return (await page.textContent(sel)).replace(/\s+/g, ' ').trim(); }
async function semProblemasDeLeiaute(page, largura, onde) {
  const r = await A.semRolagemHorizontal(page);
  assert.ok(r.sw <= r.cw, onde + ': sem rolagem horizontal a ' + largura + ' px (' + r.sw + ' > ' + r.cw + ')');
  if (largura < 900) assert.deepEqual(await A.alvosDeToque(page, '#conteudo'), [], onde + ': alvos de toque');
}
const conta = (s, cod) => s.tabela('PLANO_CONTAS').find((c) => c.codigo === cod).conta_id;
const numeroBr = (t) => Number(String(t).replace(/[^\d,−-]/g, '').replace('−', '-').replace(/\./g, '').replace(',', '.'));

/** O rebanho de exemplo (sem valor de abertura), a contabilidade de outubro, o diesel em 3 parcelas e a venda do 12 com o FUNRURAL retido. */
function base(s) {
  const ent = A.semear(s);
  s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-10-01', conta_id: conta(s, 'CONTABILIDADE'), valor: 25000, descricao: 'Contabilidade de outubro' }, parcelas: [{ data_vencimento: '2026-10-05', pago_em: '2026-10-05' }] }, 'cont-1');
  s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-11-01', conta_id: conta(s, 'COMBUSTIVEL'), valor: 30000, descricao: 'Diesel' }, parcelas: [{ data_vencimento: '2026-11-01' }, { data_vencimento: '2026-11-15' }, { data_vencimento: '2026-12-15' }] }, 'diesel-1');
  const frig = s.api({ rota: 'parceiro.salvar', idempotencyKey: 'p-frig', dados: { campos: { nome: 'Frigorífico', tipos: ['COMPRADOR'] } } }).data.partner_id;
  const macho = ent.animais.find((a) => a.brinco === '12').animal_id;
  const v = s.registrar({ tipo: 'VENDA', campos: { event_date: '2026-11-10', partner_id: frig, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 300000, valor_bruto: 300000 }, animais: [{ animal_id: macho }], parcelas: [{ data_vencimento: '2026-11-20' }], deducoes: [{ tipo: 'FUNRURAL', valor: 4500, retida_pelo_comprador: true }] }, 'venda-1');
  const fins = s.tabela('FINANCEIRO').filter((f) => f.event_id === v.event_id);
  return { macho, frig, receita: fins.find((f) => f.natureza === 'RECEITA_VENDA_ANIMAIS').financial_id };
}
/** As marcas do eixo dos valores de um gráfico (os textos do lado do eixo) e os valores da tabela equivalente. */
async function eixoETabela(page, id) {
  return page.evaluate((gid) => {
    const fig = document.querySelector('[data-grafico-id="' + gid + '"]');
    const svg = fig.querySelector('svg');
    const textos = Array.from(svg.querySelectorAll('text')).map((t) => ({ t: t.textContent, x: Number(t.getAttribute('x')), y: Number(t.getAttribute('y')), anchor: t.getAttribute('text-anchor') || 'start', box: t.getBBox ? t.getBBox() : null }));
    const celulas = Array.from(fig.querySelectorAll('.grafico-tabela td.num')).map((td) => td.textContent);
    return { textos, celulas, largura: svg.getBoundingClientRect().width };
  }, id);
}
/** Os rótulos do svg que se sobrepõem (as caixas de texto que se cruzam na mesma linha). */
function colados(textos) {
  const out = [];
  const bx = textos.filter((t) => t.box && t.box.width > 0);
  for (let i = 0; i < bx.length; i++) {
    for (let j = i + 1; j < bx.length; j++) {
      const a = bx[i].box;
      const b = bx[j].box;
      const cruza = a.x < b.x + b.width - 1 && b.x < a.x + a.width - 1 && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1;
      if (cruza) out.push(bx[i].t + ' × ' + bx[j].t);
    }
  }
  return out;
}

for (const largura of [1280, 360]) {
  test('achado 3 (' + largura + ' px): o fluxo de caixa e o patrimônio com as marcas do eixo em reais, na faixa dos valores da tabela, sem rótulos colados', async () => {
    const s = A.sistema();
    base(s);
    s.api({ rota: 'config.salvar', idempotencyKey: 'cfg-saldo', dados: { valores: { caixa_saldo_inicial: '5000', caixa_saldo_inicial_data: '2026-10-01' } } });
    s.api({ rota: 'preco.salvar', idempotencyKey: 'preco-geral', dados: { campos: { escopo: 'GERAL', base: 'CABECA', valor: 350000, vigencia_inicio: '2025-12-01' } } });
    const a = await A.abrir(s, { largura, hash: 'financeiro/fluxo' });
    const { page } = a;
    await A.esperarTela(page, 'Financeiro');
    await page.waitForSelector('[data-grafico-id="fluxo-saldo"] svg');
    for (const id of ['fluxo-liquido', 'fluxo-saldo']) {
      const g = await eixoETabela(page, id);
      const valores = g.celulas.map(numeroBr).filter((n) => isFinite(n));
      assert.ok(valores.length, id + ': a tabela equivalente tem valores');
      const maior = Math.max.apply(null, valores.map(Math.abs));
      const marcas = g.textos.map((t) => t.t).filter((t) => /^−?-?[\d.]+(,\d+)?$/.test(t)).map(numeroBr);
      assert.ok(marcas.length >= 2, id + ': as marcas do eixo ' + JSON.stringify(g.textos.map((t) => t.t)));
      assert.ok(Math.max.apply(null, marcas.map(Math.abs)) <= maior * 3 + 1, id + ': o eixo (até ' + Math.max.apply(null, marcas) + ') está em reais, na faixa dos valores (até ' + maior + ')');
      assert.ok(Math.max.apply(null, marcas.map(Math.abs)) >= maior * 0.5, id + ': o eixo cobre os valores');
      assert.deepEqual(colados(g.textos), [], id + ': nenhum rótulo colado no outro');
    }
    await semProblemasDeLeiaute(page, largura, 'fluxo de caixa');
    await A.ir(page, 'financeiro/patrimonio', 'Financeiro');
    await page.waitForSelector('[data-grafico-id="patrimonio-serie"] svg');
    const g = await eixoETabela(page, 'patrimonio-serie');
    const valores = g.celulas.map(numeroBr).filter((n) => isFinite(n) && n > 100);
    const marcas = g.textos.map((t) => t.t).filter((t) => /^[\d.]+(,\d+)?$/.test(t)).map(numeroBr);
    assert.ok(valores.length && marcas.length >= 2, 'patrimônio: ' + JSON.stringify(g.textos.map((t) => t.t)));
    assert.ok(Math.max.apply(null, marcas) <= Math.max.apply(null, valores) * 3, 'o eixo do patrimônio em reais (' + Math.max.apply(null, marcas) + ' × ' + Math.max.apply(null, valores) + ')');
    assert.deepEqual(colados(g.textos), [], 'patrimônio: nenhum rótulo colado no outro');
    await semProblemasDeLeiaute(page, largura, 'patrimônio');
    assert.deepEqual(a.estado.erros, []);
    await a.fechar();
  });

  test('achados 12, 14 e 15 (' + largura + ' px): o lote com o recebimento retido marcado não oferece a baixa em parte; o duplo clique e o filtro com a rede lenta mostram só o último; a prévia velha não cobre a nova', async () => {
    const s = A.sistema();
    base(s);
    const a = await A.abrir(s, { largura, hash: 'financeiro/titulos' });
    const { page } = a;
    await A.esperarTela(page, 'Financeiro');
    await page.waitForSelector('[data-totais-titulos] [data-indicador="a_pagar"]');
    // Achado 14: o duplo clique em "Filtrar" — dois cartões, não quatro.
    await page.dblclick('form[aria-label="Filtrar títulos"] button[type=submit]');
    await A.esperarServidor(page);
    assert.equal(await page.locator('[data-totais-titulos] [data-indicador]').count(), 2, 'os cartões de um pedido só');
    // O filtro trocado com a rede lenta: "Só a pagar" demora; "Só a receber" responde antes. Fica o de "Só a receber".
    await page.evaluate(() => { window.__gas.atrasar = (p) => (p.rota === 'financeiro.titulos' && p.dados.tipo === 'DESPESA' ? 1200 : null); });
    await page.locator('#tit-tipo').selectOption('DESPESA');
    await page.click('form[aria-label="Filtrar títulos"] button[type=submit]');
    await page.locator('#tit-tipo').selectOption('RECEITA');
    await page.click('form[aria-label="Filtrar títulos"] button[type=submit]');
    await A.esperarServidor(page);
    await page.evaluate(() => { window.__gas.atrasar = null; });
    assert.equal(await page.locator('[data-totais-titulos] [data-indicador]').count(), 2);
    const lista = await textoTela(page, '#conteudo');
    assert.doesNotMatch(lista, /Diesel/, 'a lista é a do último filtro (só a receber)');
    assert.match(await textoTela(page, '[data-indicador="a_pagar"]'), /R\$ 0,00/);
    // Achado 12: marcar só o recebimento com a dedução retida e dar a baixa no lote: sem o campo da baixa em parte.
    await page.locator('[data-chave] input[type=checkbox]').first().check();
    await page.waitForSelector('[data-baixa-lote]');
    assert.equal((await page.textContent('[data-baixa-lote]')).trim(), 'Dar baixa na marcada');
    await page.click('[data-baixa-lote]');
    await page.waitForSelector(dialogo + ' [data-campo="data_pagamento"]');
    assert.equal(await page.locator(dialogo + ' [data-campo="valor"]').count(), 0, 'o recebimento com retenção se baixa inteiro: sem o valor em parte');
    await page.click(dialogo + ' button:has-text("Cancelar")');
    await page.waitForFunction(() => !document.querySelector('[role=dialog]'));
    // Achado 15: a prévia lenta (juros de 10,00) chega depois da rápida (juros de 50,00) e não a cobre.
    await page.locator('#tit-tipo').selectOption('DESPESA');
    await page.click('form[aria-label="Filtrar títulos"] button[type=submit]');
    await A.esperarServidor(page);
    const p0 = s.tabela('PARCELAS').filter((p) => p.valor === 10000 && p.status === 'ABERTA').sort((x, y) => (x.data_vencimento < y.data_vencimento ? -1 : 1))[0];
    await page.click('[data-baixar="' + p0.parcela_id + '"]');
    await page.waitForSelector(dialogo + ' [data-campo="juros_multa"]');
    await page.fill(dialogo + ' [data-campo="data_pagamento"] input', '2026-11-12');
    await page.evaluate(() => { let n = 0; window.__gas.atrasar = (p) => (p.rota === 'parcela.simular' ? (n++ === 0 ? 1200 : 10) : null); });
    await page.fill(dialogo + ' [data-campo="juros_multa"] input', '10,00');
    await page.click(dialogo + ' [data-conferir-baixa]');
    await page.fill(dialogo + ' [data-campo="juros_multa"] input', '50,00');
    assert.equal((await page.textContent('[data-previa-baixa]')).trim(), '', 'mudar um campo apaga a prévia');
    await page.click(dialogo + ' [data-conferir-baixa]');
    await A.esperarServidor(page);
    await page.evaluate(() => { window.__gas.atrasar = null; });
    const prev = await textoTela(page, '[data-previa-baixa]');
    assert.match(prev, /R\$ 150,00/, 'a prévia é a do último pedido (100,00 + 50,00 de juros)');
    assert.doesNotMatch(prev, /R\$ 110,00/);
    await semProblemasDeLeiaute(page, largura, 'folha da baixa');
    assert.deepEqual(a.estado.erros, []);
    await a.fechar();
  });

  test('achados 13, 16, 18, 20 e 21 (' + largura + ' px): o resultado de quem saiu "—"; os filtros com a conta e o parceiro desativados; o fechamento com a conciliação quebrada; o patrimônio sem preço no marco zero sem o botão; o Resultado sem "Ordenar por" vazio', async () => {
    const s = A.sistema();
    const b = base(s);
    // A conta e o parceiro desativados depois do lançamento.
    const viz = s.api({ rota: 'parceiro.salvar', idempotencyKey: 'p-viz', dados: { campos: { nome: 'Seu Zé do arrendamento', tipos: ['FORNECEDOR'] } } }).data.partner_id;
    s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-10-03', conta_id: conta(s, 'ENERGIA'), valor: 60000, descricao: 'Reforma da cerca', partner_id: viz }, parcelas: [{ data_vencimento: '2026-10-03', pago_em: '2026-10-03' }] }, 'cerca-1');
    const cb = s.tabela('PLANO_CONTAS').find((c) => c.codigo === 'ENERGIA');
    const rc = s.api({ rota: 'conta.salvar', idempotencyKey: 'c-off', dados: { conta_id: cb.conta_id, campos: { ativo: false }, justificativa: 'Não usamos mais' } });
    assert.equal(rc.ok, true, JSON.stringify(rc.error));
    const rp = s.api({ rota: 'parceiro.salvar', idempotencyKey: 'p-off', dados: { partner_id: viz, campos: { ativo: false }, justificativa: 'Fim do contrato' } });
    assert.equal(rp.ok, true, JSON.stringify(rp.error));
    const a = await A.abrir(s, { largura, hash: 'financeiro/custos' });
    const { page } = a;
    await A.esperarTela(page, 'Financeiro');
    // Achado 13.
    await page.waitForSelector('[data-resumo-custos] [data-indicador="resultado"]');
    const res = await textoTela(page, '[data-indicador="resultado"]');
    assert.doesNotMatch(res, /R\$ 0,00/, 'nenhum zero inventado: ' + res);
    assert.match(res, /—/);
    assert.match(res, /não tem custo de aquisição conhecido/);
    // Achado 16.
    await A.ir(page, 'financeiro/lancamentos', 'Financeiro');
    await page.waitForSelector('#fin-conta');
    const contas = await page.locator('#fin-conta option').allTextContents();
    assert.ok(contas.some((t) => /\(desativado\)/.test(t)), 'a conta desativada no filtro: ' + contas.join(', '));
    const parceiros = await page.locator('#fin-parceiro option').allTextContents();
    assert.ok(parceiros.some((t) => /Seu Zé do arrendamento \(desativado\)/.test(t)), 'o parceiro desativado no filtro: ' + parceiros.join(', '));
    await page.locator('#fin-parceiro').selectOption(viz);
    await page.click('form:has(#fin-parceiro) button[type=submit]');
    await A.esperarServidor(page);
    assert.match(await textoTela(page, '#conteudo'), /Reforma da cerca/);
    // Achado 20: sem preço no marco zero, sem o botão "Aplicar", com a frase do servidor.
    await A.ir(page, 'financeiro/patrimonio', 'Financeiro');
    await page.waitForSelector('[data-secao="patrimonio-abertura"]');
    assert.equal(await page.locator('[data-abertura="APLICAR"]').count(), 0, 'sem o botão que não muda nada');
    assert.match(await textoTela(page, '[data-secao="patrimonio-abertura"]'), /Nenhum preço da tabela vale no marco zero/);
    // Achado 21: o Resultado no celular sem o "Ordenar por" das tabelas sem coluna ordenável.
    await A.ir(page, 'financeiro/resultado', 'Financeiro');
    await page.waitForSelector('[data-indicador]');
    await A.esperarServidor(page);
    for (const id of ['ord-resultado', 'ord-ao-lado', 'ord-ponte']) assert.equal(await page.locator('#' + id).count(), 0, id + ': sem o controle sem função');
    await semProblemasDeLeiaute(page, largura, 'resultado');
    // Achado 18: o valor pago mexido à mão; o fechamento traz a frase do servidor.
    const pc = s.tabela('PARCELAS').find((p) => p.financial_id === s.tabela('FINANCEIRO').find((f) => f.descricao === 'Contabilidade de outubro').financial_id);
    s.editar('PARCELAS', pc.parcela_id, 'valor_pago', 3295000);
    await A.ir(page, 'financeiro/fechamento', 'Financeiro');
    await page.waitForSelector('[data-indicador="conciliacao"]');
    const conc = await textoTela(page, '[data-indicador="conciliacao"]');
    assert.match(conc, /Não conciliam/);
    assert.doesNotMatch(conc, /batem até hoje|centavos/);
    assert.match(conc, /R\$/);
    await semProblemasDeLeiaute(page, largura, 'fechamento');
    assert.ok(b.macho);
    assert.deepEqual(a.estado.erros, []);
    await a.fechar();
  });

  test('achado 19 (' + largura + ' px): no período fechado, a folha da baixa pede o aviso uma vez; sem a justificativa, o erro marca o campo; com ela, grava', async () => {
    const s = A.sistema();
    base(s);
    s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-10-02', conta_id: conta(s, 'ENERGIA'), valor: 12345, descricao: 'Luz de outubro' }, parcelas: [{ data_vencimento: '2026-10-25' }] }, 'luz-out');
    const fr = s.api({ rota: 'financeiro.fechamento', idempotencyKey: 'fechar-out', dados: { acao: 'FECHAR', mes: '2026-10', justificativa: 'Conferido' } });
    assert.equal(fr.ok, true, JSON.stringify(fr.error));
    const a = await A.abrir(s, { largura, hash: 'financeiro/titulos' });
    const { page } = a;
    await A.esperarTela(page, 'Financeiro');
    await page.waitForSelector('[data-totais-titulos] [data-indicador="a_pagar"]');
    const p0 = s.tabela('PARCELAS').find((p) => p.valor === 12345 && p.status === 'ABERTA');
    await page.click('[data-baixar="' + p0.parcela_id + '"]');
    await page.waitForSelector(dialogo + ' [data-campo="data_pagamento"]');
    await page.fill(dialogo + ' [data-campo="data_pagamento"] input', '2026-10-20');
    await page.click(dialogo + ' [data-acao-principal]');
    await page.waitForSelector(dialogo + ' [data-aviso="PERIODO_BLOQUEADO"]');
    await page.check(dialogo + ' [data-aviso="PERIODO_BLOQUEADO"] input[type=checkbox]');
    await page.click(dialogo + ' [data-acao-principal]');
    await A.esperarServidor(page);
    // Sem a justificativa: o erro no campo da folha, sem o aviso de novo.
    const campo = dialogo + ' [data-campo="justificativa"]';
    await page.waitForFunction((sel) => /justificativa/i.test((document.querySelector(sel) || {}).textContent || '') && !!document.querySelector(sel + ' [aria-invalid="true"], ' + sel + '.campo-erro, ' + sel + ' .campo-erro-texto'), campo);
    assert.equal(await page.locator(dialogo + ' [data-aviso="PERIODO_BLOQUEADO"]').count(), 0, 'o aviso não volta');
    await page.fill(campo + ' :is(input, textarea)', 'Pago no mês fechado: conferido com o extrato');
    await page.click(dialogo + ' [data-acao-principal]');
    await page.waitForFunction(() => !document.querySelector('[role=dialog]'));
    assert.equal(s.tabela('PARCELAS').find((p) => p.parcela_id === p0.parcela_id).status, 'LIQUIDADA', 'gravou no terceiro envio, com uma confirmação só');
    assert.equal(a.pedidos('parcela.baixar').length, 3);
    assert.deepEqual(a.estado.erros, []);
    await a.fechar();
  });
}
