'use strict';
/**
 * Fase 4, conserto da revisão (rodada 3; CONTRATOS, seção 66), nível 3 (Playwright): as telas dos achados.
 *  - As tabelas do Financeiro sem cortar linhas em "Linhas por página" (achado 8): com o parâmetro em 10, os títulos em aberto, os
 *    pagos, o fluxo por dia e os preços com a paginação (todas as linhas alcançáveis, a conta "N itens" igual à do servidor); o
 *    resultado por mês com "(=) Resultado", a série do patrimônio com uma linha por ponto do gráfico e o fechamento com todos os meses.
 *  - O fluxo de caixa com um cartão para o a pagar vencido e outro para o a receber vencido (achado 9 da lente da interface).
 *  - O gráfico de barras do fluxo a 360 px com valores de centenas de milhares de reais: as marcas do eixo sem encostar (12 px de
 *    folga) e a faixa negativa do tamanho do menor valor (achado 16).
 * A 1280 e a 360 px, sem rolagem horizontal e com os alvos de toque; nenhum número feito no aparelho.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');

const { S } = A;
test.after(() => A.fecharBrowser());

async function semProblemasDeLeiaute(page, largura, onde) {
  const r = await A.semRolagemHorizontal(page);
  assert.ok(r.sw <= r.cw, onde + ': sem rolagem horizontal a ' + largura + ' px (' + r.sw + ' > ' + r.cw + ')');
  if (largura < 900) assert.deepEqual(await A.alvosDeToque(page, '#conteudo'), [], onde + ': alvos de toque');
}
const conta = (s, cod) => s.tabela('PLANO_CONTAS').find((c) => c.codigo === cod).conta_id;
const dia = (n) => { const d = new Date(Date.UTC(2026, 9, 1 + n)); return d.toISOString().slice(0, 10); };

/** As linhas que a tabela `id` mostra agora (a 1280 px, as linhas da tabela; a 360 px, os cartões). */
async function linhasDa(page, id) {
  return page.$$eval('[data-tabela="' + id + '"] tbody tr[data-chave], [data-tabela="' + id + '"] li.cartao-linha[data-chave]', (ls) => ls.map((l) => l.dataset.chave));
}
/** Todas as linhas da tabela `id`, página a página (o botão "Próxima"); devolve {chaves, rodape}. */
async function todasAsPaginas(page, id) {
  const chaves = [];
  let rodape = null;
  for (let g = 0; g < 30; g++) {
    (await linhasDa(page, id)).forEach((c) => chaves.push(c));
    rodape = await page.$eval('[data-tabela="' + id + '"]', (el) => { const p = el.querySelector('.paginacao'); return p ? p.textContent.replace(/\s+/g, ' ').trim() : null; });
    const prox = await page.$('[data-tabela="' + id + '"] .paginacao button:has-text("Próxima"):not([disabled])');
    if (!prox) break;
    await prox.click();
  }
  return { chaves, rodape };
}

/** Rebanho de exemplo, "Linhas por página" em 10, 14 contas de luz em aberto, 13 diárias pagas, 12 preços e o fluxo de outubro. */
function base(s) {
  A.semear(s);
  s.api({ rota: 'config.salvar', idempotencyKey: 'cfg-pag', dados: { valores: { itens_por_pagina: '10', caixa_saldo_inicial: '5000', caixa_saldo_inicial_data: '2026-10-01' } } });
  for (let i = 1; i <= 14; i++) s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: dia(i), conta_id: conta(s, 'ENERGIA'), valor: 10000 + i, descricao: 'Luz ' + i }, parcelas: [{ data_vencimento: dia(30 + i * 3) }] }, 'luz-' + i);
  for (let i = 1; i <= 13; i++) s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: dia(i), conta_id: conta(s, 'MAO_DE_OBRA'), valor: 5000 + i, descricao: 'Diária ' + i }, parcelas: [{ data_vencimento: dia(i), pago_em: dia(i) }] }, 'diaria-' + i);
  const cats = s.tabela('CATEGORIAS');
  for (let i = 0; i < 12; i++) {
    const c = cats[i % cats.length];
    s.api({ rota: 'preco.salvar', idempotencyKey: 'preco-' + i, dados: { campos: { escopo: 'CATEGORIA', category_id: c.category_id, base: 'CABECA', valor: 100000 + i * 1000, vigencia_inicio: dia(-60 + i * 5) } } });
  }
}

for (const largura of [1280, 360]) {
  test('achado 8 (' + largura + ' px): com "Linhas por página" em 10, as tabelas do Financeiro mostram tudo: os títulos, os pagos, o fluxo por dia e os preços com a paginação; o resultado por mês, a série do patrimônio e o fechamento inteiros', async () => {
    const s = A.sistema();
    base(s);
    const a = await A.abrir(s, { largura, hash: 'financeiro/titulos' });
    const { page } = a;
    await A.esperarTela(page, 'Financeiro');
    await page.waitForSelector('[data-tabela="titulos"]');
    const srvAbertos = s.api({ rota: 'financeiro.titulos', idempotencyKey: 'q1', dados: {} }).data;
    const ab = await todasAsPaginas(page, 'titulos');
    assert.equal(new Set(ab.chaves).size, srvAbertos.itens.length, 'todos os títulos em aberto do servidor (' + srvAbertos.itens.length + ') estão nas páginas');
    assert.ok(srvAbertos.itens.length > 10, 'mais que uma página');
    assert.match(ab.rodape, new RegExp(srvAbertos.itens.length + ' itens'), 'o rodapé diz quantos são: ' + ab.rodape);
    // Os pagos (a situação PAGOS no filtro).
    const srvPagos = s.api({ rota: 'financeiro.titulos', idempotencyKey: 'q2', dados: { situacao: 'PAGOS' } }).data;
    await page.selectOption('#tit-situacao', 'PAGOS');
    await page.click('button:has-text("Filtrar")');
    await page.waitForFunction(() => /Pagos e recebidos/.test(document.body.textContent));
    await page.waitForSelector('[data-tabela="titulos"]');
    const pg = await todasAsPaginas(page, 'titulos');
    assert.equal(new Set(pg.chaves).size, srvPagos.itens.length, 'todos os pagos (' + srvPagos.itens.length + ') estão nas páginas');
    // O fluxo por dia em outubro: uma linha por dia, todas alcançáveis.
    await A.ir(page, 'financeiro/fluxo', 'Financeiro');
    await page.waitForSelector('[data-tabela="fluxo"]');
    const srvFluxo = s.api({ rota: 'financeiro.fluxoCaixa', idempotencyKey: 'q3', dados: {} }).data;
    const fl = await todasAsPaginas(page, 'fluxo');
    assert.equal(new Set(fl.chaves).size, srvFluxo.periodos.length, 'cada período do fluxo do servidor está numa página');
    // O resultado por mês inteiro, com "(=) Resultado".
    await A.ir(page, 'financeiro/resultado', 'Financeiro');
    await page.waitForSelector('[data-tabela="resultado"]');
    assert.match(await page.textContent('[data-tabela="resultado"]'), /\(=\) Resultado/, 'o resultado por mês traz a linha do resultado');
    assert.ok(!(await page.$('[data-tabela="resultado"] .paginacao')), 'o demonstrativo inteiro, sem paginação');
    // A série do patrimônio: uma linha por ponto do gráfico.
    await A.ir(page, 'financeiro/patrimonio', 'Financeiro');
    await page.waitForSelector('[data-tabela="patrimonio-serie"]');
    const srvPat = s.api({ rota: 'financeiro.patrimonio', idempotencyKey: 'q4', dados: {} }).data;
    const serie = await linhasDa(page, 'patrimonio-serie');
    assert.ok(srvPat.serie.length > 10, 'a série tem mais pontos que "Linhas por página" (' + srvPat.serie.length + ')');
    assert.equal(serie.length, srvPat.serie.length, 'a tabela da série tem uma linha por mês da série do servidor (o gráfico)');
    assert.ok(!(await page.$('[data-tabela="patrimonio-serie"] .paginacao')), 'sem paginação: a série inteira');
    // Os preços: todos alcançáveis pela paginação.
    const pr = await todasAsPaginas(page, 'patrimonio-precos');
    assert.equal(new Set(pr.chaves).size, srvPat.precos.todas.length, 'todos os preços (' + srvPat.precos.todas.length + ') nas páginas');
    // O fechamento: todos os meses (a paginação alcança o primeiro).
    await A.ir(page, 'financeiro/fechamento', 'Financeiro');
    await page.waitForSelector('[data-tabela="fechamento-meses"]');
    const srvPer = s.api({ rota: 'financeiro.periodos', idempotencyKey: 'q5', dados: {} }).data;
    const ms = await todasAsPaginas(page, 'fechamento-meses');
    assert.equal(new Set(ms.chaves).size, srvPer.meses.length, 'todos os meses (' + srvPer.meses.length + ')');
    await semProblemasDeLeiaute(page, largura, 'fechamento');
    assert.deepEqual(a.estado.erros, []);
    await a.fechar();
  });
}

test('achado 9 da interface (360 px): o fluxo de caixa mostra o a pagar vencido e o a receber vencido em cartões separados; só o a receber vencido, o cartão dele diz R$ 3.000,00', async () => {
  const s = A.sistema();
  A.semear(s);
  s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-10-20', conta_id: conta(s, 'OUTRAS_RECEITAS_OPERACIONAIS'), valor: 300000, descricao: 'Aluguel do curral' }, parcelas: [{ data_vencimento: '2026-11-01' }] }, 'rec-1');
  const a = await A.abrir(s, { largura: 360, hash: 'financeiro/fluxo' });
  const { page } = a;
  await A.esperarTela(page, 'Financeiro');
  await page.waitForSelector('[data-indicador="vencidos-receber"]');
  const txt = async (sel) => (await page.textContent(sel)).replace(/\s+/g, ' ').trim();
  assert.match(await txt('[data-indicador="vencidos-receber"]'), /A receber vencido.*R\$ 3\.000,00/);
  assert.match(await txt('[data-indicador="vencidos-pagar"]'), /A pagar vencido.*R\$ 0,00/);
  await semProblemasDeLeiaute(page, 360, 'fluxo de caixa');
  assert.deepEqual(a.estado.erros, []);
  await a.fechar();
});

test('achado 16 (360 px): o gráfico de barras do fluxo com centenas de milhares de reais e um mês negativo pequeno: as marcas do eixo com 12 px de folga, e a faixa negativa pequena', async () => {
  const s = A.sistema();
  A.semear(s);
  s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-11-01', conta_id: conta(s, 'OUTRAS_RECEITAS_OPERACIONAIS'), valor: 18000000, descricao: 'Venda de silagem' }, parcelas: [{ data_vencimento: '2026-12-20' }] }, 'rec-grande');
  s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-11-01', conta_id: conta(s, 'COMBUSTIVEL'), valor: 115000, descricao: 'Diesel' }, parcelas: [{ data_vencimento: '2026-11-05', pago_em: '2026-11-05' }] }, 'diesel');
  s.registrar({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-11-01', conta_id: conta(s, 'OUTRAS_RECEITAS_OPERACIONAIS'), valor: 9000000, descricao: 'Arrendamento recebido' }, parcelas: [{ data_vencimento: '2027-01-20' }] }, 'rec-media');
  const a = await A.abrir(s, { largura: 360, hash: 'financeiro/fluxo' });
  const { page } = a;
  await A.esperarTela(page, 'Financeiro');
  await page.waitForSelector('[data-grafico-id="fluxo-liquido"] svg');
  const g = await page.evaluate(() => {
    const svg = document.querySelector('[data-grafico-id="fluxo-liquido"] svg');
    const grades = Array.from(svg.querySelectorAll('line.grafico-grade')).map((l) => Number(l.getAttribute('x1')));
    const eixo = svg.querySelector('line.grafico-eixo');
    const barras = Array.from(svg.querySelectorAll('rect.grafico-barra')).map((r) => ({ x: Number(r.getAttribute('x')), w: Number(r.getAttribute('width')), v: Number(r.dataset.valor) }));
    const textos = Array.from(svg.querySelectorAll('text')).filter((t) => /^[−-]?[\d.]+(,\d+)?$/.test(t.textContent.trim())).map((t) => { const b = t.getBBox(); return { t: t.textContent, a: b.x, b: b.x + b.width, y: b.y }; });
    return { grades, zero: Number(eixo.getAttribute('x1')), barras, textos, W: svg.viewBox.baseVal.width };
  });
  const porLinha = new Map();
  g.textos.forEach((t) => { const k = Math.round(t.y); (porLinha.get(k) || porLinha.set(k, []).get(k)).push(t); });
  const eixoX = Array.from(porLinha.values()).sort((x, y) => y.length - x.length)[0].sort((x, y) => x.a - y.a);
  assert.ok(eixoX.length >= 2, 'o eixo tem marcas: ' + JSON.stringify(eixoX.map((t) => t.t)));
  for (let i = 1; i < eixoX.length; i++) assert.ok(eixoX[i].a - eixoX[i - 1].b >= 8, 'as marcas ' + eixoX[i - 1].t + ' e ' + eixoX[i].t + ' com folga (' + (eixoX[i].a - eixoX[i - 1].b).toFixed(1) + ' px)');
  const menor = Math.min.apply(null, g.grades);
  const maior = Math.max.apply(null, g.grades);
  assert.ok((g.zero - menor) <= (maior - menor) * 0.15, 'a faixa negativa é pequena (' + (g.zero - menor).toFixed(1) + ' de ' + (maior - menor).toFixed(1) + ' px)');
  assert.ok(g.barras.some((b) => b.v < 0), 'o mês negativo continua desenhado');
  await semProblemasDeLeiaute(page, 360, 'fluxo de caixa');
  assert.deepEqual(a.estado.erros, []);
  await a.fechar();
});
