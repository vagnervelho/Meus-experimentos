'use strict';
/**
 * Fase 5, E5.1: o painel da tela Início, `dashboard.obter` (07, seção 9, a matriz do dashboard INTEIRA; 08, seção 11; CONTRATOS,
 * seção 73). Numa base conhecida, montada pela api() como na conta real, cada um dos 16 itens e das 9 séries com o valor esperado
 * contado à mão; cada um dos 6 filtros (Di, Df, Pr, Pa, S, C) com o tratamento E (ignora e diz), A (pelas alocações, com o não
 * atribuído) e N (null com FILTRO_NAO_APLICAVEL); Df antes do marco zero; período que começa antes dele; a viagem no tempo de
 * cada item (o que é gravado depois de D não muda o painel pedido em D); dado ausente nunca vira zero (R-14); a fonte única
 * (cada número = o da tela dele: a posição do rebanho, o painel do pasto, o patrimônio, o resultado e o desempenho); e o painel
 * lê cada aba uma vez, num lote só.
 *
 * A base (marco zero 01/01/2026, hoje 10/07/2026): Fazenda Boa Vista (Pastos A e B) e o Retiro (Pasto R).
 * - 01/01: M1 (macho, A, 300 kg), M2 (macho, B, 320 kg), F1 (vaca, A, 450 kg), F2 (vaca, B, 420 kg) e R1 (novilha, R, 380 kg).
 * - 10/02: compra de C1 (macho, 250 kg) e C2 (fêmea, 240 kg) para o A, R$ 2.500,00 cada (R$ 5.000,00 a prazo).
 * - 01/03: sal de R$ 300,00 (Outros gastos), rateado por cabeça entre M1, F1 e F2 (R$ 100,00 cada) em 02/03.
 * - 01/03: preço geral de R$ 3.000,00 por cabeça (vigência desde 01/03: em janeiro e fevereiro não há preço).
 * - 15/03: F1 pare uma bezerra viva (A). 05/04: pesagem de M1 310, M2 330, F1 455, F2 425 e C1 260 (média 356,0; n = 5).
 * - 10/04: energia de R$ 120,00, sem rateio, paga em 25/04.
 * - 10/05: cerca do Retiro, R$ 50,00 na propriedade Retiro, paga em 15/05.
 * - 20/05: venda de M1 (do A) e M2 (do B) por R$ 4.000,00 cada (a prazo). 05/06: C1 morre no A.
 * - 11/06: C2 vai do A para o B. Arrendamento do Pasto B em junho, R$ 600,00, rateado em 01/07 pelos dias: F2 30 dias (R$ 360,00)
 *   e C2 20 dias (R$ 240,00).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');

const TODOS = ['POSSIVEL_DUPLICIDADE', 'LOTACAO_ACIMA_DA_CAPACIDADE', 'VALOR_DIVERGENTE', 'RATEIO_SEM_PESO', 'CARENCIA_ATIVA', 'RATEIO_BASE_ZERO'];
const HOJE = '2026-07-10';

function montar(dia) {
  const s = S.sistema();
  s.gas.clock.now = Date.parse((dia || HOJE) + 'T15:00:00.000Z');
  s.api = (rota, dados, av) => S.js(s.gas.exec(() => s.G.api({ rota, dados: dados || {}, idempotencyKey: 'k-' + Math.random(), avisosAceitos: av || TODOS })));
  s.ok = (rota, dados, av) => { const r = s.api(rota, dados, av); assert.equal(r.ok, true, rota + ': ' + String(JSON.stringify(r.error)).slice(0, 1200)); return r.data; };
  s.falha = (rota, dados) => { const r = s.api(rota, dados); assert.equal(r.ok, false, rota + ' deveria ser recusado'); return r.error; };
  s.conta = (cod) => s.tabela('PLANO_CONTAS').find((x) => x.codigo === cod).conta_id;
  s.finDo = (eid) => s.tabela('FINANCEIRO').filter((f) => f.event_id === eid);
  s.cat = (cod) => s.tabela('CATEGORIAS').find((c) => c.codigo === cod).category_id;
  s.painel = (dados) => s.ok('dashboard.obter', dados || {});
  return s;
}
const lancamento = (s, campos, venc) => ({ tipo: 'LANCAMENTO_FINANCEIRO', campos, parcelas: [{ data_vencimento: venc }] });
function baixar(s, eventId, data) {
  const parc = s.tabela('PARCELAS').find((p) => p.financial_id === s.finDo(eventId)[0].financial_id);
  s.ok('parcela.baixar', { data_pagamento: data, forma_pagamento: 'PIX', itens: [{ parcela_id: parc.parcela_id }] });
}
/** A base até 30/04 (fase 1) e o que vem depois (fase 2), para a viagem no tempo. */
function fase1() {
  const s = montar();
  const p2 = s.ok('propriedade.salvar', { campos: { nome: 'Retiro', area_total_ha: 50 } }).property_id;
  const pr = s.ok('pasto.salvar', { campos: { property_id: p2, nome: 'Pasto R', area_hectares: 10, posse: 'PROPRIO' } }).pasture_id;
  const b = (brinco, sexo, pasto, nasc, peso, extra) => S.bicho(Object.assign({ brinco, sexo, pasto_destino_id: pasto, data_nascimento: nasc, data_nascimento_confianca: 'CONFIRMADA', peso, metodo_pesagem: 'BALANCA' }, extra || {}));
  const ent = s.ok('evento.registrar', S.entradaInicial([
    b('M1', 'M', S.PASTOS.A, '2024-06-01', 300), b('M2', 'M', S.PASTOS.B, '2024-06-01', 320),
    b('F1', 'F', S.PASTOS.A, '2022-01-01', 450, { partos_previos: 1 }), b('F2', 'F', S.PASTOS.B, '2022-01-01', 420, { partos_previos: 1 }),
    b('R1', 'F', pr, '2023-01-01', 380),
  ], { event_date: S.D0 })).animais;
  const id = {};
  ent.forEach((a) => { id[a.brinco] = a.animal_id; });
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Fornecedor', tipos: ['FORNECEDOR'] } }).partner_id;
  const c = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2026-02-10', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 250000, valor_animais: 500000 },
    animais: [{ brinco: 'C1', sexo: 'M', castrado: false, reprodutor: false, idade_meses: 10, peso: 250 }, { brinco: 'C2', sexo: 'F', idade_meses: 10, peso: 240 }], parcelas: [{ data_vencimento: '2026-03-10' }] });
  c.animais.forEach((a) => { id[a.brinco] = a.animal_id; });
  s.ok('evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2026-03-15' }, animais: [{ animal_id: id.F1 }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'F' }] });
  s.ok('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-04-05', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: id.M1, peso: 310 }, { animal_id: id.M2, peso: 330 }, { animal_id: id.F1, peso: 455 }, { animal_id: id.F2, peso: 425 }, { animal_id: id.C1, peso: 260 }] });
  const sal = s.ok('evento.registrar', lancamento(s, { event_date: '2026-03-01', conta_id: s.conta('OUTROS_GASTOS'), valor: 30000, descricao: 'Sal mineral' }, '2026-03-05'));
  const finSal = s.finDo(sal.event_id)[0].financial_id;
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-02', financial_id: finSal, criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-03-01' }, animais_rateio: [{ animal_id: id.M1 }, { animal_id: id.F1 }, { animal_id: id.F2 }] });
  const en = s.ok('evento.registrar', lancamento(s, { event_date: '2026-04-10', conta_id: s.conta('ENERGIA'), valor: 12000, descricao: 'Energia' }, '2026-04-30'));
  baixar(s, en.event_id, '2026-04-25');
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 300000, vigencia_inicio: '2026-03-01' } });
  return { s, id, p2, pr, finSal };
}
function fase2(b) {
  const { s, id, p2 } = b;
  const compr = s.ok('parceiro.salvar', { campos: { nome: 'Frigorífico', tipos: ['COMPRADOR'] } }).partner_id;
  const ret = s.ok('evento.registrar', lancamento(s, { event_date: '2026-05-10', property_id: p2, conta_id: s.conta('OUTROS_GASTOS'), valor: 5000, descricao: 'Cerca do Retiro' }, '2026-05-15'));
  baixar(s, ret.event_id, '2026-05-15');
  b.venda = s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2026-05-20', partner_id: compr, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 800000 }, animais: [{ animal_id: id.M1 }, { animal_id: id.M2 }], parcelas: [{ data_vencimento: '2026-06-20' }] }).event_id;
  s.ok('evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-06-05', causa: 'DOENCA' }, animais: [{ animal_id: id.C1 }] });
  s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-06-11', pasto_origem_id: S.PASTOS.A, pasto_destino_id: S.PASTOS.B }, animais: [{ animal_id: id.C2 }] });
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: ['ARRENDADOR'] } }).partner_id;
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz }, justificativa: 'Pasto arrendado do vizinho' });
  const arr = s.ok('evento.registrar', lancamento(s, { event_date: '2026-06-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 60000, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2026-06-01', competencia_fim: '2026-06-30', descricao: 'Arrendamento do Pasto B' }, '2026-07-05'));
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-07-01', financial_id: s.finDo(arr.event_id)[0].financial_id } });
  return b;
}
const base = () => fase2(fase1());
/** O painel sem o carimbo da hora (para comparar duas leituras). */
const semHora = (d) => Object.assign({}, d, { geradoEm: null });
const v = (it) => it.valor;

// ------------------------------------------------------------------ os 16 itens e as 9 séries, sem filtro ----
test('painel sem filtro (período padrão: os últimos 12 meses até hoje): os 16 itens com o valor contado à mão', () => {
  const { s } = base();
  const d = s.painel();
  assert.deepEqual(d.periodo, { inicio: '2025-08-01', fim: HOJE, inicio_efetivo: S.D0, parcial: true, motivo: null, meses: 12, etiqueta: 'desde 01/01/2026 (marco zero)' });
  assert.deepEqual([d.motivo, d.marco_zero, typeof d.geradoEm], [null, S.D0, 'string']);
  const it = d.itens;
  assert.deepEqual(Object.keys(it).map((k) => it[k].numero), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], 'os 16 itens da matriz, na ordem das faixas');
  // Posição em 10/07: F1, F2, C2, a bezerra e R1.
  assert.deepEqual([v(it.cabecas), v(it.machos), v(it.femeas)], [5, 0, 5]);
  assert.deepEqual(it.cabecas.etiquetas, ['posição em 10/07/2026'], 'cartão de posição: a data, para não ser lido como total do período');
  // Peso vigente: F1 455, F2 425, C2 240 (pesados) e R1 380 (pesagem de 01/01, vencida: estimado); a bezerra sem peso, fora.
  assert.deepEqual([v(it.peso_vivo_total), it.peso_vivo_total.n, v(it.peso_medio), it.peso_medio.pct_estimado], [1500, 4, 375, 25]);
  assert.deepEqual([v(it.ua), it.ua.pct_estimado, it.ua.sem_peso, it.ua.estimado], [3.33, 25.3, 1, true], '1.500 ÷ 450 = 3,33 UA; 380 de 1.500 kg estimados (25,3%)');
  // Valor estimado: 5 cabeças × R$ 3.000,00, todas pela linha geral.
  assert.deepEqual([v(it.valor_estimado), it.valor_estimado.cobertura.valoradas, it.valor_estimado.cobertura.cabecas, it.valor_estimado.parcial], [1500000, 5, 5, false]);
  assert.match(it.valor_estimado.cobertura.rotulo, /^5 de 5 cabeças valoradas \(100,0%\)/);
  // Fluxos de 01/01 a 10/07 (o período começa antes do marco zero: conta dele em diante, com a etiqueta).
  assert.deepEqual([v(it.nascimentos), v(it.compras), it.compras.reais.valor, v(it.vendas), it.vendas.reais.valor, v(it.mortes)], [1, 2, 500000, 2, 800000, 1]);
  assert.deepEqual(it.compras.etiquetas, ['desde 01/01/2026 (marco zero)']);
  assert.deepEqual([it.mortes.baixas_divergencia, it.vendas.descartes.cabecas], [0, 0], 'zero é informação');
  // Financeiro por competência: receita 8.000,00; custeio 300 + 120 + 50 + 600 = 1.070,00; custo de aquisição de C1 (morto) 2.500,00.
  assert.deepEqual([v(it.receita_vendas), it.receita_vendas.nao_atribuida, it.receita_vendas.base], [800000, null, 'LANCAMENTOS']);
  assert.deepEqual([v(it.custos_operacionais), it.custos_operacionais.grupos.map((g) => [g.grupo, g.valor]), it.custos_operacionais.despesas_venda],
    [107000, [['CUSTO_DIRETO', 0], ['CUSTO_OPERACIONAL', 72000], ['DESPESA_ADMINISTRATIVA', 35000]], 0]);
  assert.equal(v(it.resultado), 800000 - 250000 - 107000);
  assert.deepEqual(it.resultado.linhas, { receita_venda: 800000, outras_receitas: 0, despesas_venda: 0, custo_aquisicao: 250000, custeio: 107000, juros: 0, descontos: 0 });
  // O "parcial" da seção 6: M1 e M2 (rebanho inicial sem valor de abertura) saíram sem custo de aquisição.
  assert.equal(it.resultado.parcial_cabecas, 2);
  assert.match(it.resultado.parcial, /^Parcial: 2 cabeças saíram no período sem custo de aquisição conhecido/);
  // Caixa líquido ao lado: pagos a energia (120,00) e a cerca (50,00); a compra, a venda e o arrendamento estão em aberto.
  assert.deepEqual(it.resultado.caixa_liquido, { valor: -17000, motivo: null, entradas: 0, saidas: 17000 });
  // Distribuição em 10/07: A (F1 e a bezerra), B (F2 e C2), R (R1); por categoria.
  assert.deepEqual(v(it.por_pasto).map((p) => [p.nome, p.cabecas, p.ua.valor, p.ua.estimado]), [['Pasto A', 2, 1.01, false], ['Pasto B', 2, 1.48, false], ['Pasto R', 1, 0.84, true]]);
  assert.deepEqual(it.por_pasto.sem_pasto.cabecas, 0);
  assert.deepEqual(v(it.por_categoria).map((c) => [c.codigo, c.cabecas]), [['VACA', 2], ['BEZERRA', 1], ['NOVILHA_12_24', 1], ['NOVILHA_24_MAIS', 1]]);
});

test('as 9 séries sem filtro: G1 a G9 mês a mês, com o mês antes do marco zero null (nunca zero) e o mês sem preço SEM_VALOR_DE_REFERENCIA', () => {
  const { s } = base();
  const sr = s.painel().series;
  assert.deepEqual(Object.keys(sr).map((k) => sr[k].numero), ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9']);
  const antes = [null, null, null, null, null];
  assert.deepEqual(sr.rebanho.pontos.map((x) => x.valor), antes.concat([5, 7, 8, 8, 6, 5, 5]));
  assert.ok(sr.rebanho.pontos.slice(0, 5).every((x) => x.motivo === 'ANTERIOR_AO_MARCO_ZERO'));
  assert.deepEqual(sr.rebanho.pontos.map((x) => x.data).slice(-2), ['2026-06-30', HOJE], 'o mês de Df termina em Df');
  assert.deepEqual(sr.sexo.valor, { M: 0, F: 5 });
  assert.deepEqual(sr.categoria.valor.map((c) => c.cabecas), [2, 1, 1, 1]);
  assert.deepEqual(sr.pasto.valor.map((p) => p.cabecas), [2, 2, 1]);
  // G5: janeiro tem os 5 pesos da entrada (1.870 ÷ 5 = 374,0; n = 5); fevereiro só os 2 da compra (n < 5: null); abril, a pesagem (média 356,0).
  assert.deepEqual(sr.peso.pontos.map((x) => [x.mes, x.valor, x.n]).slice(5), [['2026-01', 374, 5], ['2026-02', null, 2], ['2026-03', null, 0], ['2026-04', 356, 5], ['2026-05', null, 0], ['2026-06', null, 0], ['2026-07', null, 0]]);
  assert.equal(sr.peso.pontos[6].motivo, 'DADOS_INSUFICIENTES');
  assert.equal(sr.peso.pontos[6].explicacao, 'Só 2 pesagens no mês (mínimo 5).');
  assert.equal(sr.peso.insuficiente, null, 'dois meses com valor: a linha é desenhada');
  assert.deepEqual(sr.nascimentos_mortes.pontos.map((x) => [x.nascimentos, x.mortes]), [[null, null], [null, null], [null, null], [null, null], [null, null], [0, 0], [0, 0], [1, 0], [0, 0], [0, 0], [0, 1], [0, 0]]);
  assert.deepEqual(sr.compras_vendas.pontos.slice(5).map((x) => [x.compras, x.valor_compras, x.vendas, x.valor_vendas]), [[0, 0, 0, 0], [2, 500000, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 2, 800000], [0, 0, 0, 0], [0, 0, 0, 0]]);
  assert.deepEqual(sr.receitas_custos.pontos.map((x) => [x.receitas, x.custos]), [[null, null], [null, null], [null, null], [null, null], [null, null], [0, 0], [0, 0], [0, 30000], [0, 12000], [800000, 5000], [0, 60000], [0, 0]]);
  assert.deepEqual(sr.valor_estimado.pontos.map((x) => [x.valor, x.motivo]), [
    [null, 'ANTERIOR_AO_MARCO_ZERO'], [null, 'ANTERIOR_AO_MARCO_ZERO'], [null, 'ANTERIOR_AO_MARCO_ZERO'], [null, 'ANTERIOR_AO_MARCO_ZERO'], [null, 'ANTERIOR_AO_MARCO_ZERO'],
    [null, 'SEM_VALOR_DE_REFERENCIA'], [null, 'SEM_VALOR_DE_REFERENCIA'], [2400000, null], [2400000, null], [1800000, null], [1500000, null], [1500000, null],
  ]);
});

// ------------------------------------------------------------------ os filtros e o tratamento E / A / N ----
test('filtro de sexo (S): machos e fêmeas ignoram e dizem "todos os sexos" (E); o financeiro vai pelas alocações com o não atribuído (A); o caixa é FILTRO_NAO_APLICAVEL (N)', () => {
  const { s } = base();
  const it = s.painel({ sexo: 'F' }).itens;
  assert.deepEqual([v(it.cabecas), v(it.machos), v(it.femeas), it.machos.etiquetas, it.femeas.etiquetas], [5, 0, 5, ['posição em 10/07/2026', 'todos os sexos'], ['posição em 10/07/2026', 'todos os sexos']]);
  const m = s.painel({ sexo: 'M' }).itens;
  assert.deepEqual([v(m.cabecas), v(m.machos), v(m.femeas)], [0, 0, 5], 'o filtro de sexo não zera o cartão das fêmeas');
  assert.deepEqual([v(m.peso_medio), m.peso_medio.motivo, v(m.peso_vivo_total), v(m.ua)], [null, 'DADOS_INSUFICIENTES', 0, 0], 'grupo vazio: peso vivo e UA zero de verdade, peso médio sem valor');
  // Fluxos pelo sexo: a compra de C2, a bezerra; nenhuma venda nem morte de fêmea.
  assert.deepEqual([v(it.nascimentos), v(it.compras), it.compras.reais.valor, v(it.vendas), v(it.mortes)], [1, 1, 250000, 0, 0]);
  assert.deepEqual([v(m.compras), m.compras.reais.valor, v(m.vendas), m.vendas.reais.valor, v(m.mortes)], [1, 250000, 2, 800000, 1]);
  // A: o sal de F1 e F2 (200,00) e o arrendamento de F2 e C2 (600,00); a energia e a cerca não têm animal (170,00 não atribuídos).
  assert.deepEqual([v(it.custos_operacionais), it.custos_operacionais.nao_atribuida], [80000, { valor: 17000, motivo: null }]);
  assert.deepEqual([v(it.receita_vendas), it.receita_vendas.nao_atribuida, it.receita_vendas.base], [0, { valor: 0, motivo: null }, 'ALOCACOES']);
  assert.deepEqual([v(it.resultado), it.resultado.nao_atribuida.valor, it.resultado.parcial], [-80000, -17000, null]);
  assert.deepEqual(it.resultado.caixa_liquido, { valor: null, motivo: 'FILTRO_NAO_APLICAVEL', entradas: null, saidas: null });
  assert.ok(it.custos_operacionais.etiquetas.indexOf('pelas alocações aos animais do filtro') >= 0);
  // Machos: a receita toda (M1 e M2), o custo de aquisição de C1, o sal de M1; M1 e M2 saíram sem custo: parcial.
  assert.deepEqual([v(m.receita_vendas), v(m.custos_operacionais), m.resultado.linhas.custo_aquisicao, v(m.resultado), m.resultado.parcial_cabecas], [800000, 10000, 250000, 800000 - 250000 - 10000, 2]);
  // A soma das partes: fêmeas + machos + não atribuído = o total sem filtro (nenhum centavo some nem nasce).
  const t = s.painel().itens;
  assert.equal(v(it.custos_operacionais) + v(m.custos_operacionais) + it.custos_operacionais.nao_atribuida.valor, v(t.custos_operacionais));
  assert.equal(v(it.resultado) + v(m.resultado) + it.resultado.nao_atribuida.valor, v(t.resultado));
});

test('filtro de pasto (Pa): fluxos pelo pasto do dia (destino na entrada, origem na saída); o lançamento com pasto conta inteiro para ele; por pasto ignora o filtro (E)', () => {
  const { s } = base();
  const a = s.painel({ pasture_id: S.PASTOS.A }).itens;
  const b = s.painel({ pasture_id: S.PASTOS.B }).itens;
  assert.deepEqual([v(a.cabecas), v(b.cabecas)], [2, 2]);
  assert.deepEqual([v(a.compras), v(a.nascimentos), v(a.vendas), a.vendas.reais.valor, v(a.mortes)], [2, 1, 1, 400000, 1], 'M1 saiu do A; C1 morreu no A');
  assert.deepEqual([v(b.compras), v(b.vendas), b.vendas.reais.valor, v(b.mortes)], [0, 1, 400000, 0], 'M2 saiu do B');
  // Pasto B: o arrendamento (com pasto) inteiro, 600,00, e o sal de F2 (100,00), pelo pasto dela em 01/03.
  assert.deepEqual([v(b.custos_operacionais), b.custos_operacionais.nao_atribuida.valor, v(b.receita_vendas), v(b.resultado)], [70000, 17000, 400000, 330000]);
  // Pasto A: o sal de M1 e F1; o arrendamento é do B (fora); C1 morreu no A: o custo de aquisição dele.
  assert.deepEqual([v(a.custos_operacionais), a.resultado.linhas.custo_aquisicao, v(a.resultado), a.resultado.parcial_cabecas], [20000, 250000, 400000 - 250000 - 20000, 1]);
  assert.equal(a.resultado.caixa_liquido.motivo, 'FILTRO_NAO_APLICAVEL');
  assert.deepEqual([v(b.por_pasto).length, b.por_pasto.etiquetas], [3, ['posição em 10/07/2026', 'todos os pastos']], 'a distribuição por pasto ignora o filtro de pasto');
  // Pasto B e fêmeas: o arrendamento pela parte alocada às fêmeas (F2 e C2: tudo), sem somar os dois caminhos.
  const bf = s.painel({ pasture_id: S.PASTOS.B, sexo: 'F' }).itens;
  assert.deepEqual([v(bf.custos_operacionais), v(bf.receita_vendas), v(bf.resultado)], [70000, 0, -70000]);
  // Pasto B e vacas: do arrendamento, só a parte de F2 (30 de 50 dias: 360,00); o sal de F2.
  const bv = s.painel({ pasture_id: S.PASTOS.B, category_id: s.cat('VACA') }).itens;
  assert.deepEqual([v(bv.cabecas), v(bv.custos_operacionais)], [1, 36000 + 10000]);
});

test('filtro de categoria (C) e de propriedade (Pr): a categoria do dia; a propriedade do pasto no rebanho e a gravada no lançamento; por categoria ignora C (E)', () => {
  const { s, p2 } = base();
  const vaca = s.painel({ category_id: s.cat('VACA') }).itens;
  assert.deepEqual([v(vaca.cabecas), v(vaca.nascimentos), v(vaca.compras), v(vaca.custos_operacionais), vaca.custos_operacionais.nao_atribuida.valor], [2, 0, 0, 20000 + 36000, 17000], 'a bezerra nasceu bezerra; o arrendamento de F2');
  assert.deepEqual([v(vaca.por_categoria).length, vaca.por_categoria.etiquetas[1]], [4, 'todas as categorias']);
  const bz = s.painel({ category_id: s.cat('BEZERRA') }).itens;
  assert.deepEqual([v(bz.nascimentos), v(bz.cabecas), v(bz.peso_medio), bz.peso_medio.motivo], [1, 1, null, 'DADOS_INSUFICIENTES'], 'a bezerra não tem peso: "—", nunca zero');
  // Retiro: R1 e a cerca (o lançamento da propriedade Retiro); o caixa da propriedade (Pr não é tratamento N).
  const r = s.painel({ property_id: p2 }).itens;
  assert.deepEqual([v(r.cabecas), v(r.compras), v(r.custos_operacionais), v(r.resultado), r.resultado.caixa_liquido.valor, v(r.valor_estimado)], [1, 0, 5000, -5000, -5000, 300000]);
  assert.deepEqual(v(r.por_pasto).map((p) => p.nome), ['Pasto R']);
  const fz = s.painel({ property_id: S.PROP }).itens;
  assert.deepEqual([v(fz.cabecas), v(fz.custos_operacionais), fz.resultado.caixa_liquido.valor, v(fz.resultado), fz.receita_vendas.nao_atribuida], [4, 102000, -12000, 800000 - 250000 - 102000, null]);
});

test('Di e Df: período curto conta só o que caiu nele (zero é informação) e a posição é a de Df; filtros e datas inválidos são recusados', () => {
  const { s } = base();
  const mai = s.painel({ data_inicio: '2026-05-01', data_fim: '2026-05-31' });
  const it = mai.itens;
  assert.deepEqual([mai.periodo.parcial, mai.periodo.etiqueta, mai.periodo.meses], [false, null, 1]);
  assert.deepEqual([v(it.vendas), v(it.compras), v(it.nascimentos), v(it.receita_vendas), v(it.custos_operacionais), v(it.cabecas), it.cabecas.data], [2, 0, 0, 800000, 5000, 6, '2026-05-31']);
  assert.deepEqual(it.compras.etiquetas, [], 'período depois do marco zero: sem etiqueta');
  assert.deepEqual(it.resultado.caixa_liquido.valor, -5000);
  const e = (dados) => s.falha('dashboard.obter', dados);
  assert.deepEqual([e({ data_fim: '2026-07-11' }).code, e({ data_fim: '2026-07-11' }).details[0].campo], ['VALIDATION', 'data_fim']);
  assert.equal(e({ data_inicio: '2026-06-01', data_fim: '2026-05-01' }).details[0].codigo, 'FAIXA_INVALIDA');
  assert.equal(e({ data_inicio: '31/05/2026' }).details[0].campo, 'data_inicio');
  assert.deepEqual([e({ data_inicio: '2016-07-01' }).details[0].codigo, e({ data_inicio: '2016-07-01' }).message], ['VALOR_FORA_DA_FAIXA', 'Período longo demais: o painel mostra até 120 meses.']);
  assert.equal(e({ sexo: 'Macho' }).details[0].codigo, 'VALOR_FORA_DA_LISTA');
  assert.equal(e({ pasture_id: S.id(0x404) }).code, 'NOT_FOUND');
  assert.equal(e({ property_id: S.id(0x405) }).code, 'NOT_FOUND');
  assert.equal(e({ category_id: S.id(0x406) }).code, 'NOT_FOUND');
  // 120 meses cabem; 60 meses: 60 pontos em cada série mensal.
  assert.equal(s.painel({ data_inicio: '2016-08-01' }).periodo.meses, 120);
  const cinco = s.painel({ data_inicio: '2021-08-01' });
  assert.deepEqual([cinco.periodo.meses, cinco.series.rebanho.pontos.length, cinco.series.valor_estimado.pontos.length, cinco.series.receitas_custos.pontos.length], [60, 60, 60, 60]);
  assert.equal(v(cinco.itens.resultado), v(s.painel().itens.resultado), 'antes do marco zero não há fluxo: o resultado é o mesmo');
});

// ------------------------------------------------------------------ marco zero ----
test('Df antes do marco zero: todos os itens e todos os pontos null com ANTERIOR_AO_MARCO_ZERO; sem marco zero, DADOS_INSUFICIENTES (R-14: nunca zero)', () => {
  const { s } = base();
  const pre = s.painel({ data_inicio: '2025-01-01', data_fim: '2025-12-31' });
  assert.deepEqual([pre.motivo, pre.periodo.motivo], ['ANTERIOR_AO_MARCO_ZERO', 'ANTERIOR_AO_MARCO_ZERO']);
  assert.match(pre.mensagem, /antes do marco zero \(01\/01\/2026\)/);
  Object.keys(pre.itens).forEach((k) => assert.deepEqual([k, pre.itens[k].valor, pre.itens[k].motivo], [k, null, 'ANTERIOR_AO_MARCO_ZERO']));
  assert.deepEqual([pre.itens.resultado.caixa_liquido.valor, pre.itens.compras.reais.valor], [null, null]);
  ['rebanho', 'peso', 'valor_estimado'].forEach((k) => assert.ok(pre.series[k].pontos.every((x) => x.valor === null && x.motivo === 'ANTERIOR_AO_MARCO_ZERO'), k));
  assert.ok(pre.series.nascimentos_mortes.pontos.every((x) => x.nascimentos === null && x.mortes === null));
  assert.ok(pre.series.receitas_custos.pontos.every((x) => x.receitas === null && x.custos === null));
  assert.deepEqual([pre.series.sexo.valor, pre.series.pasto.valor, pre.series.categoria.valor], [null, null, null]);
  assert.match(pre.series.rebanho.insuficiente, /^Dados insuficientes desde 01\/01\/2025/);
  const vazio = montar();
  const sem = S.sistema({ config: { data_marco_zero: '' } });
  sem.gas.clock.now = vazio.gas.clock.now;
  const r = S.js(sem.gas.exec(() => sem.G.api({ rota: 'dashboard.obter', dados: {} })));
  assert.equal(r.ok, true);
  assert.deepEqual([r.data.motivo, r.data.itens.cabecas.valor, r.data.itens.cabecas.motivo, r.data.itens.nascimentos.valor, r.data.series.rebanho.pontos[0].motivo, r.data.series.valor_estimado.pontos[0].motivo],
    ['DADOS_INSUFICIENTES', null, 'DADOS_INSUFICIENTES', null, 'DADOS_INSUFICIENTES', 'DADOS_INSUFICIENTES']);
});

test('R-14 em todo o painel e em todo filtro: valor null sempre com o motivo; motivo sempre com valor null; sem zero inventado no mês antes do marco zero', () => {
  const { s, p2 } = base();
  const filtros = [{}, { sexo: 'F' }, { sexo: 'M' }, { pasture_id: S.PASTOS.B }, { property_id: p2 }, { category_id: s.cat('BEZERRA') }, { data_inicio: '2025-01-01', data_fim: '2025-12-31' }, { data_fim: '2026-02-15' }];
  filtros.forEach((f) => {
    const d = s.painel(f);
    const rot = JSON.stringify(f);
    Object.keys(d.itens).forEach((k) => {
      const x = d.itens[k];
      assert.equal(x.valor === null, x.motivo !== null, rot + ' ' + k + ': valor null ⇔ motivo');
      if (x.nao_atribuida) assert.equal(typeof x.nao_atribuida.valor, 'number', rot + ' ' + k);
    });
    ['rebanho', 'peso', 'valor_estimado'].forEach((k) => d.series[k].pontos.forEach((p) => assert.equal(p.valor === null, p.motivo !== null, rot + ' ' + k + ' ' + p.mes)));
    d.series.nascimentos_mortes.pontos.forEach((p) => assert.equal(p.nascimentos === null, p.motivo !== null, rot + ' G6 ' + p.mes));
    d.series.receitas_custos.pontos.forEach((p) => assert.equal(p.receitas === null, p.motivo !== null, rot + ' G8 ' + p.mes));
    d.series.rebanho.pontos.forEach((p) => { if (p.data < S.D0) assert.equal(p.valor, null, rot + ' G1 antes do marco zero'); });
  });
  // Fevereiro: ainda sem preço (vigência em 01/03): o valor estimado é "—", nunca R$ 0,00.
  const fev = s.painel({ data_fim: '2026-02-15' }).itens.valor_estimado;
  assert.deepEqual([fev.valor, fev.motivo], [null, 'SEM_VALOR_DE_REFERENCIA']);
});

// ------------------------------------------------------------------ viagem no tempo ----
test('viagem no tempo (CONTRATOS, seção 46): o painel pedido em 30/04 não muda com o que é gravado depois (venda, morte, arrendamento, re-rateio, preço novo, pesagem), em cada filtro', () => {
  const b = fase1();
  const { s, p2, id, finSal } = b;
  const filtros = [{}, { sexo: 'F' }, { sexo: 'M' }, { pasture_id: S.PASTOS.A }, { pasture_id: S.PASTOS.B, sexo: 'F' }, { property_id: p2 }, { category_id: s.cat('VACA') }];
  const pedir = () => filtros.map((f) => semHora(s.painel(Object.assign({ data_inicio: '2026-01-01', data_fim: '2026-04-30' }, f))));
  const antes = pedir();
  fase2(b);
  // Depois de 30/04: o sal re-rateado só para M2, um preço novo a partir de 01/06 e uma pesagem em maio.
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-07-05', financial_id: finSal, criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-03-01', justificativa_rateio: 'Foi só para o M2' }, animais_rateio: [{ animal_id: id.M2 }] });
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 350000, vigencia_inicio: '2026-06-01' } });
  s.ok('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-07-06', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: id.F1, peso: 470 }, { animal_id: id.F2, peso: 440 }, { animal_id: id.C2, peso: 300 }] });
  const depois = pedir();
  filtros.forEach((f, i) => assert.deepEqual(depois[i], antes[i], 'o painel em 30/04 com ' + JSON.stringify(f) + ' mudou com fatos de depois'));
  // Hoje o re-rateio vale: com o filtro de fêmeas, o sal saiu delas.
  const hoje = s.painel({ sexo: 'F' }).itens;
  assert.equal(v(hoje.custos_operacionais), 60000, 'só o arrendamento de F2 e C2');
  // Pedido em 30/04, cada item (posição, fluxo, financeiro e as séries) é o de antes: confere alguns à mão.
  const em = antes[0].itens;
  assert.deepEqual([v(em.cabecas), v(em.vendas), v(em.mortes), v(em.custos_operacionais), v(em.valor_estimado), em.resultado.caixa_liquido.valor], [8, 0, 0, 42000, 2400000, -12000]);
});

// ------------------------------------------------------------------ fonte única ----
test('fonte única: cada número do painel é o da tela dele (posição do rebanho, pastos, patrimônio, resultado, desempenho), com e sem filtro', () => {
  const { s, p2 } = base();
  const casos = [{}, { sexo: 'F' }, { pasture_id: S.PASTOS.B }, { property_id: p2 }, { category_id: s.cat('VACA') }, { data_inicio: '2026-02-01', data_fim: '2026-05-31' }];
  casos.forEach((f) => {
    const rot = JSON.stringify(f);
    const d = s.painel(f);
    const Df = d.periodo.fim;
    const filtros = {};
    ['property_id', 'pasture_id', 'sexo', 'category_id'].forEach((k) => { if (f[k]) filtros[k] = f[k]; });
    // Itens 1 a 3, 8 a 10 e 16 = a posição do rebanho em Df (inventario.posicao).
    const pos = s.ok('inventario.posicao', Object.assign({ data: Df }, filtros));
    assert.deepEqual([v(d.itens.cabecas), v(d.itens.machos), v(d.itens.femeas)], [pos.cabecas, pos.por_sexo.M, pos.por_sexo.F], rot + ': cabeças');
    assert.deepEqual([v(d.itens.ua), v(d.itens.peso_medio), v(d.itens.peso_vivo_total)], [pos.ua.valor, pos.peso_medio.valor, pos.peso_vivo_total.valor], rot + ': UA e peso');
    assert.deepEqual(v(d.itens.por_categoria), pos.por_categoria, rot + ': por categoria');
    // Item 15 = o painel dos pastos em Df (pasto.listar), sem os filtros de sexo e categoria.
    if (!f.sexo && !f.category_id) {
      const pastos = s.ok('pasto.listar', Object.assign({ data: Df }, f.property_id ? { property_id: f.property_id } : {})).filter((p) => p.cabecas);
      assert.deepEqual(v(d.itens.por_pasto).map((p) => [p.pasture_id, p.cabecas, p.ua.valor]), pastos.map((p) => [p.pasture_id, p.cabecas, p.ua.valor]), rot + ': por pasto');
    }
    // Item 11 e G9 = o patrimônio (financeiro.patrimonio) em Df e a série dele.
    const pat = s.ok('financeiro.patrimonio', Object.assign({ data: Df, serie_meses: d.periodo.meses }, filtros));
    assert.deepEqual([v(d.itens.valor_estimado), d.itens.valor_estimado.cobertura], [pat.estimado.valor, pat.cobertura], rot + ': valor estimado');
    assert.deepEqual(d.series.valor_estimado.pontos.map((x) => [x.mes, x.valor, x.motivo]), pat.serie.map((x) => [x.mes, x.valor, x.motivo]), rot + ': G9');
    // G1 = a posição de cada fim de mês.
    d.series.rebanho.pontos.filter((x) => x.valor !== null).forEach((x) => assert.equal(x.valor, s.ok('inventario.posicao', Object.assign({ data: x.data }, filtros)).cabecas, rot + ': G1 ' + x.mes));
    // G5 = a evolução de peso.desempenho, com os filtros dele (sem a propriedade, que o desempenho não tem).
    if (!f.property_id) {
      const de = s.ok('peso.desempenho', Object.assign({ de: d.periodo.inicio_efetivo, ate: Df }, filtros));
      const porMes = Object.fromEntries(de.evolucao.map((x) => [x.mes, [x.valor, x.n]]));
      d.series.peso.pontos.filter((x) => porMes[x.mes]).forEach((x) => assert.deepEqual([x.valor, x.n], porMes[x.mes], rot + ': G5 ' + x.mes));
    }
    // Itens 12 a 14 e G8 = o resultado gerencial (financeiro.resultado) do período, sem os filtros de animal e de propriedade.
    if (!f.sexo && !f.pasture_id && !f.category_id && !f.property_id) {
      const res = s.ok('financeiro.resultado', { de: d.periodo.inicio_efetivo, ate: Df });
      const sec = Object.fromEntries(res.secoes.map((x) => [x.chave, x]));
      assert.deepEqual([v(d.itens.receita_vendas), v(d.itens.custos_operacionais), v(d.itens.resultado), d.itens.resultado.caixa_liquido.valor],
        [sec.RV.total, sec.CT.total + sec.DV.total, res.resultado.total, res.caixa.periodo.liquido], rot + ': financeiro');
      assert.equal(d.itens.resultado.parcial, res.parcial ? res.parcial.mensagem : null, rot + ': parcial');
      const g8 = d.series.receitas_custos.pontos.filter((x) => x.motivo === null);
      assert.deepEqual(g8.map((x) => [x.receitas, x.custos]), res.colunas.map((c, k) => [sec.RV.valores[k] + sec.OR.valores[k], sec.CT.valores[k] + sec.DV.valores[k]]), rot + ': G8');
    }
  });
});

test('o recorte financeiro sem filtro é o demonstrativo coluna a coluna (Conciliacao.recorte × Conciliacao.demonstrativo), num período de 7 meses', () => {
  const { s } = base();
  const r = s.read({
    rota: 'teste.recorte', reads: s.G.Conciliacao.leituras(), acessoCru: true,
    tratador: (tx) => { const fx = s.G.Conciliacao.fatos(tx); return { rc: s.G.Conciliacao.recorte(fx, S.D0, HOJE), dre: s.G.Conciliacao.demonstrativo(fx, S.D0, HOJE) }; },
  });
  const sec = Object.fromEntries(r.dre.secoes.map((x) => [x.chave, x]));
  assert.deepEqual(r.rc.receita_venda.valores, sec.RV.valores);
  assert.deepEqual(r.rc.outras_receitas.valores, sec.OR.valores);
  assert.deepEqual(r.rc.despesas_venda.valores, sec.DV.valores);
  assert.deepEqual(r.rc.custeio.valores, sec.CT.valores);
  assert.deepEqual(r.rc.custeio.grupos.filter((g) => g.total).map((g) => [g.grupo, g.valores]), sec.CT.grupos.map((g) => [g.grupo, g.valores]));
  assert.deepEqual(r.rc.custo_aquisicao.valores, sec.CA.valores);
  assert.deepEqual([r.rc.juros.valores, r.rc.descontos.valores], [sec.J.valores, sec.DB.valores]);
  assert.deepEqual(r.rc.resultado.valores, r.dre.resultado.valores);
  assert.deepEqual(r.rc.caixa, r.dre.caixa);
  assert.deepEqual(r.rc.parcial, r.dre.parcial);
  assert.equal(r.rc.nao_atribuida, null);
});

// ------------------------------------------------------------------ leitura ----
test('o painel lê cada aba uma vez, num lote só (2 leituras da Sheets API), com e sem filtro, de 12 e de 60 meses, e não grava nada', () => {
  const { s, p2 } = base();
  const versao = () => s.props()['DATA_VERSION:' + s.banco()];
  const v0 = versao();
  [{}, { sexo: 'F', pasture_id: S.PASTOS.B }, { data_inicio: '2021-08-01' }, { data_inicio: '2021-08-01', property_id: p2, category_id: s.cat('VACA') }].forEach((f) => {
    const m = s.gas.requisicoes.medir(() => S.js(s.gas.exec(() => s.G.api({ rota: 'dashboard.obter', dados: f }))));
    assert.equal(m.valor.ok, true);
    assert.deepEqual([m.leituras, m.gravacoes, m.drive.gravacoes], [2, 0, 0], JSON.stringify(f));
    assert.deepEqual(Object.keys(m.porAba).filter((a) => m.porAba[a] > 1), [], 'nenhuma aba lida duas vezes: ' + JSON.stringify(f));
  });
  assert.equal(versao(), v0, 'a consulta não muda a versão dos dados');
  // As abas declaradas cobrem tudo o que o painel lê (a posição, o financeiro, o patrimônio e as pesagens).
  const reads = s.G.DashboardService.leituras();
  ['EVENTOS', 'EVENTO_ANIMAIS', 'ANIMAIS', 'PASTOS', 'PROPRIEDADES', 'CATEGORIAS', 'FINANCEIRO', 'PARCELAS', 'RATEIOS', 'ALOCACOES_FINANCEIRAS', 'PLANO_CONTAS', 'TABELA_PRECOS', 'PESAGENS'].forEach((a) => assert.ok(reads.indexOf(a) >= 0, a));
});

test('regressão do teste aleatório (semente 16730052, DASHBOARD:PARTICAO): com o filtro de sexo, fêmeas + machos + não atribuído = o valor sem o sexo, no centavo, em cada período e pasto', () => {
  // A mão de obra de R$ 900,00 com competência de 28/01 a 28/10 e metade dela (R$ 450,00) rateada por cabeça no Pasto B em 17/10,
  // no rebanho de base do teste aleatório. A competência de cada parte arredondada à parte (a das fêmeas, a dos machos, a não
  // alocada) somava um centavo a menos que a do lançamento em 8 dos 60 conferidos; agora o mês da parte alocada se reparte entre
  // as alocações pelo maior resto, a mesma repartição com qualquer filtro (Conciliacao.recorte; CONTRATOS, 73.6).
  const F = require('./apoio-fuzz');
  const fora = {};
  const falha = F.reproduzir({ ordem: 'alpha', reuso: false, vazio: false }, [
    { k: 36, rota: 'evento.registrar', dados: { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-01-28', conta_id: '00000000-0000-4000-8000-00000000005a', valor: 90000, descricao: 'Mão de obra do período', competencia_inicio: '2026-01-28', competencia_fim: '2026-10-28' }, parcelas: [{ data_vencimento: '2026-10-28' }] }, avisos: F.AVISOS, aceitar: true },
    { k: 41, rota: 'evento.registrar', dados: { tipo: 'RATEIO', campos: { event_date: '2026-10-17', financial_id: '@36.m0', criterio: 'CABECAS', escopo_tipo: 'PASTO', pasture_id: '@p:B', data_base: '2026-06-22', valor: 45000, justificativa_rateio: 'Rateio por cabeça conferido com o vaqueiro' } }, avisos: F.AVISOS, aceitar: true, tempo: { D: '2026-09-11', avanco: 31 } },
  ], fora);
  assert.equal(falha, null, falha ? 'passo ' + falha.k + ' [' + falha.assinatura + ']: ' + falha.mensagem : '');
  assert.deepEqual(fora.resultados, { 36: 'OK', 41: 'OK' });
  const sis = fora.sis;
  const pastos = [null].concat(F.tabelas(sis).PASTOS.map((p) => p.pasture_id));
  let conferidos = 0;
  [['2026-09-01', '2026-11-13'], ['2026-01-01', '2026-11-13'], ['2026-05-10', '2026-10-20'], ['2026-10-01', '2026-10-31']].forEach(([de, ate]) => pastos.forEach((p) => {
    const dados = Object.assign({ data_inicio: de, data_fim: ate }, p ? { pasture_id: p } : {});
    const pedir = (x) => { const r = sis.api('dashboard.obter', Object.assign({}, dados, x)); assert.equal(r.ok, true, JSON.stringify(r.error)); return r.data.itens; };
    const t = pedir({});
    const fe = pedir({ sexo: 'F' });
    const m = pedir({ sexo: 'M' });
    ['receita_vendas', 'custos_operacionais', 'resultado'].forEach((ch) => {
      if (t[ch].valor === null) return;
      const rot = ch + ' de ' + de + ' a ' + ate + (p ? ' no pasto ' + p : '');
      assert.equal(fe[ch].nao_atribuida.valor, m[ch].nao_atribuida.valor, rot + ': o mesmo não atribuído nas fêmeas e nos machos');
      assert.equal(fe[ch].valor + m[ch].valor + fe[ch].nao_atribuida.valor, t[ch].valor + (t[ch].nao_atribuida ? t[ch].nao_atribuida.valor : 0), rot);
      conferidos += 1;
    });
  }));
  assert.equal(conferidos, 60);
});
