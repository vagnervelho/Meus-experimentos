'use strict';
/**
 * Fase 4, conserto da revisão (rodada 6; CONTRATOS, seção 70), pela tela. Escritos antes do conserto.
 * - Achados 3 e 5: no detalhe do lançamento, a coluna do valor de cada animal soma o "Distribuído" da mesma data (o alocado em D,
 *   `alocado_em_d`); a alocação gravada pelo rateio aparece à parte, com o sem alocar ao lado (gravado = no custo + sem alocar).
 * - Achado 4: na tela "Custo por animal" numa data passada, o toque no animal abre o custo dele naquela data (a mesma linha, os
 *   mesmos números), não a ficha com os números de hoje; a linha de uma passagem que se fechou (o animal voltou depois) abre a
 *   passagem dela.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');
const { S } = A;

test.after(() => A.fecharBrowser());

/**
 * A1 e A2 no Pasto B arrendado; A1 vendido em 10/06 e de volta em 20/07; o arrendamento de jun-jul (R$ 1.220,00) rateado pelos dias
 * em 01/08; com `estornar`, a volta estornada em 05/08 (o caso da rodada 5).
 */
function cenario(estornar) {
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
  if (estornar) ok('evento.estornar', { event_id: volta.event_id, justificativa: 'Não voltou' }, 'es');
  return { s, id, fid };
}

/** As linhas de uma tabela da tela (a tabela larga ou os cartões do celular): [{chave, celulas: {rótulo da coluna: texto}}]. */
function linhasDa(page, tabela) {
  return page.evaluate((t) => {
    const raiz = document.querySelector('[data-tabela="' + t + '"]');
    if (!raiz) return null;
    const limpo = (x) => x.replace(/\s+/g, ' ').trim();
    const ths = Array.from(raiz.querySelectorAll('thead th')).map((th) => limpo(th.textContent).replace(/\s*[↕▲▼]$/, ''));
    if (ths.length) {
      return Array.from(raiz.querySelectorAll('tbody tr')).map((tr) => {
        const c = {};
        Array.from(tr.children).forEach((td, i) => { c[ths[i]] = limpo(td.textContent); });
        return { chave: tr.getAttribute('data-chave'), celulas: c };
      });
    }
    return Array.from(raiz.querySelectorAll('li.cartao-linha')).map((li) => {
      const c = {};
      const corpo = li.querySelector('div');
      c[''] = limpo(corpo.querySelector('.cartao-linha-titulo').textContent);
      Array.from(corpo.children).slice(1).forEach((d) => { const r = d.querySelector('.suave'); if (r) c[limpo(r.textContent).replace(/:$/, '')] = limpo(d.textContent.slice(r.textContent.length)); });
      return { chave: li.getAttribute('data-chave'), celulas: c };
    });
  }, tabela);
}
/** Centavos de um texto "R$ 1.234,56" (ou "-R$ …"). */
function centavos(t) {
  const m = /(-|−)?\s*R\$\s*([\d.]+),(\d{2})/.exec(t || '');
  assert.ok(m, 'valor em dinheiro em "' + t + '"');
  return (m[1] ? -1 : 1) * (Number(m[2].replace(/\./g, '')) * 100 + Number(m[3]));
}

for (const largura of [1280, 360]) {
  test('achados 3 e 5, a ' + largura + ' px: no detalhe do lançamento, a coluna "No custo do animal em 05/08/2027" soma o "Distribuído em 05/08/2027"; o gravado pelo rateio de A1 é o no custo mais o sem alocar', async () => {
    const { s, id, fid } = cenario(true);
    const det = s.api({ rota: 'financeiro.lancamento', dados: { financial_id: fid } }).data;
    assert.equal(det.lancamento.alocado, 104146);
    const a = await A.abrir(s, { largura });
    const page = a.page;
    try {
      await A.ir(page, 'financeiro/lancamento/' + fid, null);
      await A.esperarServidor(page);
      await page.waitForSelector('[data-tabela="alocacoes"]');
      const texto = (await page.textContent('#conteudo')).replace(/\s+/g, ' ');
      assert.match(texto, /Distribuído em 05\/08\/2027\s*R\$ 1\.041,46/);
      const linhas = await linhasDa(page, 'alocacoes');
      assert.equal(linhas.length, 2);
      const col = 'No custo do animal em 05/08/2027';
      linhas.forEach((l) => assert.ok(col in l.celulas, 'a coluna "' + col + '" na linha ' + JSON.stringify(l.celulas)));
      const soma = linhas.reduce((t, l) => t + centavos(l.celulas[col]), 0);
      assert.equal(soma, 104146, 'a coluna soma o distribuído');
      const a1 = linhas.find((l) => l.chave === id.A1).celulas;
      const a2 = linhas.find((l) => l.chave === id.A2).celulas;
      assert.equal(centavos(a1[col]), 13390);
      assert.equal(centavos(a2[col]), 90756);
      assert.equal(centavos(a1['Pelo rateio']), 31244, 'a alocação gravada de A1');
      assert.equal(centavos(a1['Sem alocar (fora do rebanho)']), 17854);
      linhas.forEach((l) => {
        const sem = /R\$/.test(l.celulas['Sem alocar (fora do rebanho)']) ? centavos(l.celulas['Sem alocar (fora do rebanho)']) : 0;
        assert.equal(centavos(l.celulas['Pelo rateio']), centavos(l.celulas[col]) + sem, 'gravado = no custo + sem alocar');
      });
      assert.doesNotMatch(texto, /Valor do animal/);
    } finally {
      await a.fechar();
    }
  });
}

test('achados 3 e 5: sem parte fora do rebanho, o detalhe tem só a coluna "No custo do animal" (igual ao gravado) e ela soma o distribuído', async () => {
  const { s, fid } = cenario(false);
  const a = await A.abrir(s, { largura: 1280 });
  const page = a.page;
  try {
    await A.ir(page, 'financeiro/lancamento/' + fid, null);
    await A.esperarServidor(page);
    await page.waitForSelector('[data-tabela="alocacoes"]');
    const texto = (await page.textContent('#conteudo')).replace(/\s+/g, ' ');
    const dist = centavos(/Distribuído em 05\/08\/2027\s*(R\$ [\d.,]+)/.exec(texto)[1]);
    assert.equal(dist, 122000);
    const linhas = await linhasDa(page, 'alocacoes');
    const col = 'No custo do animal em 05/08/2027';
    assert.equal(linhas.reduce((t, l) => t + centavos(l.celulas[col]), 0), dist);
    assert.ok(linhas.every((l) => !('Pelo rateio' in l.celulas) && !('Sem alocar (fora do rebanho)' in l.celulas)), JSON.stringify(linhas));
  } finally {
    await a.fechar();
  }
});

for (const largura of [1280, 360]) {
  test('achado 4, a ' + largura + ' px: em "Custo por animal" na data 31/07/2027, o toque em A2 abre o custo dele em 31/07/2027 (os números da linha), não o de hoje', async () => {
    const { s, id } = cenario(true);
    const hoje = s.api({ rota: 'financeiro.custosAnimal', dados: { animal_id: id.A2 } }).data.animal;
    assert.notEqual(hoje.alimentacao, 0, 'hoje A2 tem alimentação (o rateio de 01/08)');
    const a = await A.abrir(s, { largura });
    const page = a.page;
    try {
      await A.ir(page, 'financeiro/custos', null);
      await A.esperarServidor(page);
      await page.fill('#cus-data', '2027-07-31');
      await page.click('form[aria-label="Custo por animal"] button[type=submit]');
      await A.esperarServidor(page);
      await page.waitForSelector('[data-tabela="custos-animais"]');
      const nota = (await page.textContent('#conteudo')).replace(/\s+/g, ' ');
      assert.match(nota, /Toque no animal para ver cada valor e o critério de divisão em 31\/07\/2027/);
      const lista = await linhasDa(page, 'custos-animais');
      const la2 = lista.find((l) => l.chave.startsWith(id.A2 + '|')).celulas;
      await page.click('[data-tabela="custos-animais"] [data-chave^="' + id.A2 + '|"] a');
      await A.esperarServidor(page);
      await page.waitForSelector('[data-custo-animal]');
      assert.match(await page.evaluate(() => location.hash), /financeiro\/custos\/animal\//);
      const alvo = (await page.textContent('[data-custo-animal]')).replace(/\s+/g, ' ');
      assert.match(alvo, /em 31\/07\/2027/);
      // Os números da linha na data: o custo acumulado e a alimentação (zero em 31/07: o rateio é de 01/08).
      assert.match(alvo, new RegExp('Custo acumulado\\s*' + la2['Custo acumulado'].replace(/[.$]/g, '\\$&')));
      assert.match(alvo, /Alimentação\s*R\$ 0,00/);
      assert.doesNotMatch(alvo, new RegExp(String((hoje.alimentacao / 100).toFixed(2)).replace('.', ',')), 'não mostra a alimentação de hoje');
      // E a ficha (os valores de hoje) a um toque, dita como de hoje.
      assert.match(alvo, /Abrir a ficha do animal \(valores de hoje\)/);
      assert.deepEqual(await A.semRolagemHorizontal(page).then((r) => r.sw <= r.cw), true);
    } finally {
      await a.fechar();
    }
  });
}

test('achado 4: A1 vendido e de volta, na data 31/07/2027 a lista tem as duas passagens; o toque na linha da passagem fechada abre a passagem dela (venda em 10/06, resultado R$ 1.000,00), não a aberta', async () => {
  const { s, id } = cenario(false);
  const r = s.api({ rota: 'financeiro.custosAnimal', dados: { data: '2027-07-31' } }).data;
  const ps = r.itens.filter((x) => x.animal_id === id.A1);
  assert.equal(ps.length, 2);
  const fechada = ps.find((x) => x.saida);
  assert.equal(fechada.resultado.valor, 100000);
  const a = await A.abrir(s, { largura: 1280 });
  const page = a.page;
  try {
    await A.ir(page, 'financeiro/custos', null);
    await A.esperarServidor(page);
    await page.fill('#cus-data', '2027-07-31');
    await page.click('form[aria-label="Custo por animal"] button[type=submit]');
    await A.esperarServidor(page);
    await page.waitForSelector('[data-tabela="custos-animais"]');
    await page.click('[data-tabela="custos-animais"] [data-chave="' + id.A1 + '|2027-05-01"] a');
    await A.esperarServidor(page);
    await page.waitForSelector('[data-custo-animal]');
    const alvo = (await page.textContent('[data-custo-animal]')).replace(/\s+/g, ' ');
    assert.match(alvo, /em 31\/07\/2027/);
    assert.match(alvo, /Saiu em\s*10\/06\/2027/);
    assert.match(alvo, /Resultado\s*R\$ 1\.000,00/);
    await A.ir(page, 'financeiro/custos', null);
    await A.esperarServidor(page);
    await page.fill('#cus-data', '2027-07-31');
    await page.click('form[aria-label="Custo por animal"] button[type=submit]');
    await A.esperarServidor(page);
    await page.waitForSelector('[data-tabela="custos-animais"]');
    await page.click('[data-tabela="custos-animais"] [data-chave="' + id.A1 + '|2027-07-20"] a');
    await A.esperarServidor(page);
    await page.waitForSelector('[data-custo-animal]');
    const aberta = (await page.textContent('[data-custo-animal]')).replace(/\s+/g, ' ');
    assert.match(aberta, /Entrou em\s*20\/07\/2027/);
    assert.match(aberta, /No rebanho/);
  } finally {
    await a.fechar();
  }
});

// ------------------------------------------------------------------ achado 6 ----
// O texto conferido é o das faixas do sistema e o da tela (o corpo da página tem os scripts, que citam as frases).
test('achado 6: a consulta do Financeiro sob a cota mostra "O Google limitou o ritmo; tentando de novo em 10 s (1 de 3)…" (e 2 de 3, 3 de 3); esgotada, a mensagem é a da consulta (aguarde e tente de novo), sem falar em formulário nem em lançamento duplicado', async () => {
  const s = A.sistema();
  const a = await A.abrir(s, { largura: 1280, hash: 'financeiro/fluxo', relogio: Date.parse('2026-12-08T14:00:00Z') });
  const { page } = a;
  try {
    await A.esperarTela(page, 'Financeiro');
    await A.esperarServidor(page);
    const espera = (n, s) => page.waitForFunction(([t, seg]) => new RegExp('O Google limitou o ritmo; tentando de novo em ' + seg + ' s \\(' + t + ' de 3\\)').test((document.getElementById('faixas').textContent + ' ' + document.getElementById('conteudo').textContent)), [n, s], { timeout: 15000 });
    s.gas.cota.ligar({ leituras: 0, janelaMs: 3600000 });
    await page.evaluate(() => window.Roteador.ir('financeiro/titulos'));
    await espera(1, 10);
    assert.equal(a.pedidos('financeiro.titulos').length, 1);
    assert.match(await page.textContent('#faixas'), /O Google limitou o ritmo; tentando de novo em 10 s \(1 de 3\)/, 'na faixa do sistema');
    await page.clock.fastForward(10000);
    await espera(2, 20);
    await page.clock.fastForward(20000);
    await espera(3, 30);
    await page.clock.fastForward(30000);
    await page.waitForSelector('#conteudo [data-erro="QUOTA"]', { timeout: 15000 });
    assert.equal(a.pedidos('financeiro.titulos').length, 4, 'a primeira e as três novas tentativas');
    const erro = (await page.textContent('#conteudo [data-erro="QUOTA"]')).replace(/\s+/g, ' ');
    assert.match(erro, /O Google limitou o ritmo/);
    assert.match(erro, /Aguarde um minuto e tente de novo/);
    assert.doesNotMatch(erro, /formulário|lançamento/);
    assert.equal(await page.evaluate(() => /tentando de novo em/.test((document.getElementById('faixas').textContent + ' ' + document.getElementById('conteudo').textContent))), false, 'o aviso da espera sai quando a consulta termina');
    // A cota liberada: "Tentar de novo" traz a tela.
    s.gas.cota.desligar();
    await page.click('#conteudo [data-erro="QUOTA"] button');
    await A.esperarServidor(page);
    await page.waitForSelector('#conteudo [data-tabela]', { timeout: 15000 });
    assert.deepEqual(a.estado.erros, []);
  } finally {
    await a.fechar();
  }
});

test('achado 6: a tela sob demanda aberta sob a cota (a primeira consulta dela) mostra a espera e abre sozinha quando o Google libera, sem aviso sobrando', async () => {
  const s = A.sistema();
  const a = await A.abrir(s, { largura: 360, hash: 'inicio', relogio: Date.parse('2026-12-08T14:00:00Z') });
  const { page } = a;
  try {
    await A.esperarServidor(page);
    s.gas.cota.ligar({ leituras: 0, janelaMs: 3600000 });
    await page.evaluate(() => window.Roteador.ir('financeiro/fluxo'));
    await page.waitForFunction(() => /O Google limitou o ritmo; tentando de novo em 10 s \(1 de 3\)/.test((document.getElementById('faixas').textContent + ' ' + document.getElementById('conteudo').textContent)), null, { timeout: 15000 });
    assert.equal(a.pedidos('financeiro.fluxoCaixa').length, 1);
    s.gas.cota.desligar();
    await page.clock.fastForward(10000);
    await A.esperarTela(page, 'Financeiro');
    await A.esperarServidor(page);
    await page.waitForSelector('#conteudo [data-tabela]', { timeout: 15000 });
    assert.equal(a.pedidos('financeiro.fluxoCaixa').length, 2);
    assert.equal(await page.evaluate(() => /tentando de novo em/.test((document.getElementById('faixas').textContent + ' ' + document.getElementById('conteudo').textContent))), false);
    assert.deepEqual(a.estado.erros, []);
  } finally {
    await a.fechar();
  }
});

// ------------------------------------------------------------------ achado 7 ----
/**
 * M1 vendido por kg vivo (a margem tem valor), M2 vendido por cabeça sem o peso ("Sem o peso do animal na venda…") e M3 por kg vivo na
 * venda antiga, sem a arroba guardada ("A venda foi registrada antes de o sistema guardar…", a frase mais longa do servidor, cerca de 150
 * letras): as frases do servidor na coluna "Margem por @" da lista "Custo por animal", em 12/06/2027.
 */
function margens() {
  const s = A.sistema();
  const ok = (rota, dados, chave) => { const r = s.api({ rota, idempotencyKey: chave, dados, avisosAceitos: ['POSSIVEL_DUPLICIDADE'] }); assert.equal(r.ok, true, rota + ': ' + JSON.stringify(r.error)); return r.data; };
  s.gas.clock.now = Date.parse('2027-03-01T15:00:00.000Z');
  ok('config.salvar', { valores: { rendimento_carcaca_padrao_pct: '50', arroba_kg: '15' }, justificativa: 'Padrão' }, 'cfg');
  const forn = ok('parceiro.salvar', { campos: { nome: 'Forn', tipos: 'FORNECEDOR' } }, 'pf').partner_id;
  const comp = ok('parceiro.salvar', { campos: { nome: 'Comp', tipos: 'COMPRADOR' } }, 'pc').partner_id;
  const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, valor_individual: 300000 });
  const cp = ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-03-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 900000 }, animais: [g('M1'), g('M2'), g('M3')], parcelas: [{ data_vencimento: '2027-03-01' }] }, 'cp');
  const id = Object.fromEntries(cp.animais.map((x) => [x.brinco, x.animal_id]));
  s.gas.clock.now = Date.parse('2027-06-12T15:00:00.000Z');
  ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-12', partner_id: comp, finalidade: 'ABATE', modalidade: 'KG_VIVO', preco_unitario: 1200, valor_bruto: 540000 }, animais: [{ animal_id: id.M1, peso: 450 }], parcelas: [{ data_vencimento: '2027-06-12' }] }, 'v1');
  ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-12', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: id.M2 }], parcelas: [{ data_vencimento: '2027-06-12' }] }, 'v2');
  const v3 = ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-12', partner_id: comp, finalidade: 'ABATE', modalidade: 'KG_VIVO', preco_unitario: 1200, valor_bruto: 540000 }, animais: [{ animal_id: id.M3, peso: 450 }], parcelas: [{ data_vencimento: '2027-06-12' }] }, 'v3').event_id;
  // A venda antiga (gravada antes de a venda guardar a arroba e o rendimento: revisão da Fase 4, rodada 5, achado 14).
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === v3);
  const pj = typeof ev.payload_json === 'string' ? JSON.parse(ev.payload_json) : JSON.parse(JSON.stringify(ev.payload_json));
  delete pj.parametros_arroba;
  s.editar('EVENTOS', v3, 'payload_json', JSON.stringify(pj));
  const lista = s.api({ rota: 'financeiro.custosAnimal', dados: {} }).data.itens;
  const msg = (b) => lista.find((x) => x.brinco === b).margem_arroba.mensagem;
  assert.match(msg('M2'), /^Sem o peso do animal na venda/);
  assert.match(msg('M3'), /^A venda foi registrada antes de o sistema guardar a arroba/);
  assert.ok(msg('M3').length > 140, 'a frase longa do servidor');
  return { s, id, msg };
}

test('achado 7, a 1280 px: em "Custo por animal", a frase do servidor na coluna "Margem por @" quebra em linhas dentro de uma coluna estreita (a tabela não estica até a frase caber numa linha); o valor em dinheiro de toda célula continua numa linha só', async () => {
  const { s, id, msg } = margens();
  const a = await A.abrir(s, { largura: 1280, hash: 'financeiro/custos' });
  const page = a.page;
  try {
    await A.esperarTela(page, 'Financeiro');
    await A.esperarServidor(page);
    await page.waitForSelector('[data-tabela="custos-animais"] [data-chave^="' + id.M3 + '|"]');
    const m = await page.evaluate(() => {
      const raiz = document.querySelector('[data-tabela="custos-animais"]');
      const tabela = raiz.querySelector('table');
      const ths = Array.from(tabela.querySelectorAll('thead th')).map((th) => th.textContent.replace(/\s+/g, ' ').trim());
      const im = ths.findIndex((t) => /^Margem por @/.test(t));
      const linhas = Array.from(tabela.querySelectorAll('tbody tr')).map((tr) => {
        const td = tr.children[im];
        return { chave: tr.getAttribute('data-chave'), texto: td.textContent.replace(/\s+/g, ' ').trim(), largura: Math.round(td.getBoundingClientRect().width) };
      });
      // O valor em dinheiro numa linha só (revisão da Fase 4, rodada 5, achado 13): o texto de cada célula numérica até o fim do valor.
      const quebradas = [];
      tabela.querySelectorAll('td.num').forEach((td) => {
        const alvo = td.querySelector('.num-valor') || td;
        if (!/R\$/.test(alvo.textContent)) return;
        const range = document.createRange();
        range.selectNodeContents(alvo);
        const n = new Set(Array.from(range.getClientRects()).filter((x) => x.width > 0).map((x) => Math.round(x.top))).size;
        if (n > 1) quebradas.push(alvo.textContent);
      });
      const colunas = Array.from(tabela.querySelectorAll('thead th')).map((th) => [th.textContent.replace(/\s*[↕▲▼]\s*$/, '').trim(), Math.round(th.getBoundingClientRect().width)]);
      return { im, linhas, colunas, quebradas, rolagem: document.documentElement.scrollWidth > document.documentElement.clientWidth };
    });
    assert.ok(m.im >= 0, 'a coluna "Margem por @"');
    const l3 = m.linhas.find((l) => l.chave.startsWith(id.M3 + '|'));
    const l2 = m.linhas.find((l) => l.chave.startsWith(id.M2 + '|'));
    const l1 = m.linhas.find((l) => l.chave.startsWith(id.M1 + '|'));
    assert.ok(l3.texto.includes(msg('M3')), 'a frase inteira na célula: ' + l3.texto);
    assert.ok(l2.texto.includes(msg('M2')), 'a frase inteira na célula: ' + l2.texto);
    assert.match(l1.texto, /^R\$ /, 'M1 com a margem em dinheiro');
    assert.ok(l3.largura <= 300, 'a coluna da margem com ' + l3.largura + ' px (a frase de ' + msg('M3').length + ' letras numa linha só a esticava)');
    // Nenhuma coluna esticada por uma frase: a tabela tem a largura das colunas de valor (a rolagem é dentro da caixa dela).
    const largas = m.colunas.filter((c) => c[1] > 300);
    assert.deepEqual(largas, [], 'colunas com mais de 300 px');
    assert.deepEqual(m.quebradas, [], 'valores em dinheiro quebrados');
    assert.equal(m.rolagem, false, 'a página não rola na horizontal');
    assert.deepEqual(a.estado.erros, []);
  } finally {
    await a.fechar();
  }
});
