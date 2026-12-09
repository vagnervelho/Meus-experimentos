'use strict';
/**
 * Fase 4, conserto da revisão (rodada 5; CONTRATOS, seção 68), pela tela: a 1280 px, na base de demonstração, nenhum valor em dinheiro
 * das tabelas do Financeiro quebra no meio nem separa o sinal do valor (achado 13); a lista dos lançamentos diz a data do "Sem alocar"
 * e o detalhe mostra o sem alocar de cada animal (achados 8 e 12); a ficha do animal marca a parte sem passagem como sem alocar, sem a
 * frase dos lançamentos de passagem anterior (achados 8 e 15). Escritos antes do conserto.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');
const { S } = A;

test.after(() => A.fecharBrowser());

test('achado 13, a 1280 px na base de demonstração: nenhuma célula de dinheiro das tabelas do Financeiro ocupa mais de uma linha (a tabela rola dentro da caixa dela, a página não)', async () => {
  const s = A.sistema();
  s.gas.props.script.setProperty('TEST_PLAN', 'DEMO');
  const demo = S.ateOFim(() => A.js(s.gas.exec(() => s.G.runAcceptanceTests())));
  assert.equal(demo.ok, true, JSON.stringify(demo).slice(0, 400));
  const a = await A.abrir(s, { largura: 1280, params: { ambiente: 'DEMO' } });
  try {
    const quebradas = [];
    let total = 0;
    // Revisão da Fase 4, rodada 6, achado 7: também o custo por animal (a coluna da margem com o motivo do servidor).
    for (const r of ['financeiro/lancamentos', 'financeiro/titulos', 'financeiro/fluxo', 'financeiro/resultado', 'financeiro/custos', 'financeiro/custos/pastos', 'financeiro/fechamento', 'financeiro/patrimonio']) {
      await A.ir(a.page, r, null);
      await A.esperarServidor(a.page);
      await a.page.waitForTimeout(300);
      const q = await a.page.evaluate(() => {
        const out = [];
        let n = 0;
        document.querySelectorAll('#conteudo table.tabela td.num').forEach((td) => {
          if (!/R\$/.test(td.textContent)) return;
          n++;
          const range = document.createRange();
          range.selectNodeContents(td);
          const linhas = new Set(Array.from(range.getClientRects()).filter((x) => x.width > 0).map((x) => Math.round(x.top))).size;
          if (linhas > 1) { const tab = td.closest('[data-tabela]'); out.push((tab ? tab.getAttribute('data-tabela') : '?') + ': "' + td.innerText.replace(/\n/g, ' ⏎ ') + '"'); }
        });
        return { n, out, rolagem: document.documentElement.scrollWidth > document.documentElement.clientWidth };
      });
      total += q.n;
      q.out.forEach((x) => quebradas.push(r + ' → ' + x));
      assert.equal(q.rolagem, false, r + ': a página rola na horizontal');
    }
    assert.ok(total > 100, 'as telas têm valores em dinheiro (' + total + ')');
    assert.deepEqual(quebradas.slice(0, 8), [], quebradas.length + ' células de dinheiro quebradas');
  } finally {
    await a.fechar();
  }
});

/** A1 e A2 no Pasto B arrendado; A1 vendido em 10/06 e de volta em 20/07; o arrendamento de jun-jul rateado pelos dias; a volta estornada. */
function voltaEstornada() {
  const s = A.sistema();
  const ok = (rota, dados, chave, avisos) => { const r = s.api({ rota, idempotencyKey: chave, dados, avisosAceitos: avisos || ['POSSIVEL_DUPLICIDADE', 'LOTACAO_ACIMA_DA_CAPACIDADE'] }); assert.equal(r.ok, true, rota + ': ' + JSON.stringify(r.error)); return r.data; };
  s.gas.clock.now = Date.parse('2027-05-01T15:00:00.000Z');
  const viz = ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }, 'pv');
  ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz.partner_id, area_hectares: 20 }, justificativa: 'Arrendado' }, 'pb');
  const forn = ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }, 'pf');
  const comp = ok('parceiro.salvar', { campos: { nome: 'Frigo', tipos: 'COMPRADOR' } }, 'pc');
  const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20 });
  const cp = ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn.partner_id, pasto_destino_id: S.PASTOS.B, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 600000 }, animais: [g('A1'), g('A2')], parcelas: [{ data_vencimento: '2027-05-01' }] }, 'cp');
  const id = Object.fromEntries(cp.animais.map((x) => [x.brinco, x.animal_id]));
  s.gas.clock.now = Date.parse('2027-06-10T15:00:00.000Z');
  ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-10', partner_id: comp.partner_id, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: id.A1 }], parcelas: [{ data_vencimento: '2027-06-10' }] }, 'vd');
  s.gas.clock.now = Date.parse('2027-07-20T15:00:00.000Z');
  const volta = ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-07-20', description: 'Voltou do comprador' }, animais: [{ animal_id: id.A1, pasto_destino_id: S.PASTOS.B }] }, 'vt');
  s.gas.clock.now = Date.parse('2027-08-01T15:00:00.000Z');
  const l = ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.tabela('PLANO_CONTAS').find((x) => x.codigo === 'ARRENDAMENTO_PASTO').conta_id, valor: 122000, pasture_id: S.PASTOS.B, partner_id: viz.partner_id, competencia_inicio: '2027-06-01', competencia_fim: '2027-07-31', descricao: 'Arrendamento jun-jul' }, parcelas: [{ data_vencimento: '2027-06-05', pago_em: '2027-06-05' }] }, 'ar');
  const fid = s.tabela('FINANCEIRO').find((f) => f.event_id === l.event_id).financial_id;
  ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-08-01', financial_id: fid } }, 'rt');
  s.gas.clock.now = Date.parse('2027-08-05T15:00:00.000Z');
  ok('evento.estornar', { event_id: volta.event_id, justificativa: 'Não voltou' }, 'es');
  return { s, id, fid };
}

for (const largura of [1280, 360]) {
  test('achados 8, 12 e 15, a ' + largura + ' px: a lista diz a data do "Sem alocar"; o detalhe mostra o sem alocar de A1; a ficha de A1 marca a parte sem passagem e não fala em passagem anterior', async () => {
    const { s, id, fid } = voltaEstornada();
    const a = await A.abrir(s, { largura });
    const page = a.page;
    try {
      await A.ir(page, 'financeiro/lancamentos', 'Financeiro');
      await A.esperarServidor(page);
      const cab = (await page.textContent('#conteudo')).replace(/\s+/g, ' ');
      assert.match(cab, /Sem alocar aos animais em 05\/08\/2027/, 'a data em que o sem alocar foi contado (hoje, sem filtro)');
      await A.ir(page, 'financeiro/lancamento/' + fid, null);
      await A.esperarServidor(page);
      await page.waitForSelector('[data-secao="rateio"], [data-dado="rateio"]');
      const det = (await page.textContent('#conteudo')).replace(/\s+/g, ' ');
      assert.match(det, /Sem alocar em 05\/08\/2027\s*R\$ 178,54/);
      assert.match(det, /Sem alocar \(fora do rebanho\)/);
      assert.match(det, /R\$ 178,54/);
      await A.ir(page, 'animal/' + id.A1 + '/financeiro', null);
      await A.esperarServidor(page);
      await page.waitForSelector('[data-bloco-financeiro]');
      const fic = (await page.textContent('[data-bloco-financeiro]')).replace(/\s+/g, ' ');
      assert.match(fic, /R\$ 178,54 \(sem alocar\)/);
      assert.match(fic, /R\$ 178,54 de um rateio ficam sem alocar: são de dias em que o animal não estava no rebanho/);
      assert.doesNotMatch(fic, /passagens anteriores/);
    } finally {
      await a.fechar();
    }
  });
}
