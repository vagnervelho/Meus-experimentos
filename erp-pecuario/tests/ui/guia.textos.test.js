'use strict';
/**
 * Textos de tela conferidos ao escrever o guia do usuário (Fase 5, E5.5, segunda parte; CONTRATOS, seção 79). No lançamento
 * financeiro avulso, o bloco das parcelas se chamava "Parcelas do valor dos animais" (o título da compra) e o campo "Refere-se
 * ao registro" mandava "use Estornar ou Desfazer" (a nota do estorno). Agora: o título fala de pagamento e recebimento, e a
 * nota diz que o campo não se escolhe ali e onde vai o gasto de um registro. A compra, a venda e o estorno ficam como eram.
 * Em todas: sem rolagem horizontal, alvos de toque ≥ 48 px a 360 px e nenhum erro no console. Roda por `npm run ui:check`.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');

test.after(() => A.fecharBrowser());

async function textoTela(page, sel) { return (await page.textContent(sel)).replace(/\s+/g, ' ').trim(); }
async function semProblemasDeLeiaute(page, largura, onde) {
  const r = await A.semRolagemHorizontal(page);
  assert.ok(r.sw <= r.cw, onde + ': sem rolagem horizontal a ' + largura + ' px (' + r.sw + ' > ' + r.cw + ')');
  if (largura < 900) assert.deepEqual(await A.alvosDeToque(page, '#conteudo'), [], onde + ': alvos de toque');
}

for (const largura of [1280, 360]) {
  test('lançamento financeiro avulso: parcelas com o título do pagamento ou recebimento e "Refere-se ao registro" sem a nota do estorno; compra, venda e estorno como eram (' + largura + ' px)', async () => {
    const s = A.sistema();
    A.semear(s);
    const a = await A.abrir(s, { largura, hash: 'financeiro' });
    const { page } = a;
    await A.esperarTela(page, 'Financeiro');
    await page.click('[data-novo-lancamento]');
    await A.esperarTela(page, 'Lançamento financeiro');
    const titulo = await textoTela(page, '[data-grupo="parcelas"] h2');
    assert.doesNotMatch(titulo, /animais/, 'o lançamento avulso não tem "valor dos animais"');
    assert.equal(titulo, 'Parcelas do pagamento ou do recebimento');
    const ref = await textoTela(page, '[data-campo="ref_event_id"]');
    assert.doesNotMatch(ref, /Estornar|Desfazer/, 'o campo não é o do estorno');
    assert.match(ref, /Não se escolhe por aqui\. O gasto que faz parte de um registro \(o frete da compra, o veterinário da vacinação\) vai no próprio registro\./);
    assert.match(ref, /só informa; não muda o registro/, 'a ajuda do catálogo continua');
    await semProblemasDeLeiaute(page, largura, 'lançamento avulso');
    await A.ir(page, 'evento/novo/COMPRA', 'Comprar animais');
    assert.equal(await textoTela(page, '[data-grupo="parcelas"] h2'), 'Parcelas do valor dos animais');
    await A.ir(page, 'evento/novo/VENDA', 'Vender animais');
    assert.equal(await textoTela(page, '[data-grupo="parcelas"] h2'), 'Parcelas do recebimento');
    await A.ir(page, 'evento/novo/ESTORNO', 'Estornar evento');
    assert.match(await textoTela(page, '[data-campo="event_id"]'), /Abra o evento no histórico de eventos e use "Estornar" ou "Desfazer"\./, 'o estorno sem evento continua mandando ao histórico');
    assert.deepEqual(a.estado.erros, []);
    await a.fechar();
  });
}
