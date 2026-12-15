'use strict';
/**
 * Relatórios 10 a 17 da Fase 5 (07, seção 10; 08, seção 13; CONTRATOS, seção 75): Desempenho por pasto, Histórico sanitário,
 * Reprodução, Mortalidade, Custos por animal, Custos por pasto, Fluxo financeiro e Patrimônio pecuário. Sobre a massa conhecida
 * (massaRelatorios de tests/apoio-relatorios.js com os acréscimos de `massa1017`, descritos fato a fato) e, para a reprodução, uma
 * safra própria (`safra`): para cada um, o valor esperado calculado à mão (linhas, totais, subtotais, células vazias com o motivo),
 * os filtros, a consistência com a tela que já faz a mesma conta (o número tem uma fonte só), a viagem no tempo (CONTRATOS, seção
 * 46; o rateio que vale na data e o período fechado nos relatórios 14, 15 e 16), a R-14 (nenhum zero inventado) e os oráculos
 * genéricos de tests/apoio-relatorios.js.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const R = require('./apoio-relatorios');
const { massa1017 } = require('./apoio-relatorios-10a17');

const { chamar, obter } = R;
const HOJE = '2026-11-13';
const D = '2026-06-15';
const IDS = ['desempenho_pasto', 'sanitario', 'reproducao', 'mortalidade', 'custos_animal', 'custos_pasto', 'fluxo_financeiro', 'patrimonio'];
const rel = (s, id, filtros) => obter(s, id, filtros || {}, 1, 1000);
const tot = (r) => Object.fromEntries(r.totais.map((t) => [t.id, t.valor]));
const motTot = (r) => Object.fromEntries(r.totais.filter((t) => t.motivo).map((t) => [t.id, t.motivo]));
const col = (r, c) => r.linhas.map((l) => l.valores[c]);
const linha = (r, campo, valor) => r.linhas.find((l) => l.valores[campo] === valor);
const vals = (r, cols) => r.linhas.map((l) => cols.map((c) => l.valores[c]));
const sub = (r) => r.subtotais.grupos.map((g) => [g.valor, g.n_linhas, Object.fromEntries(g.totais.map((t) => [t.id, t.valor]))]);
const ok = (s, rota, dados) => {
  const r = chamar(s, rota, dados);
  assert.equal(r.ok, true, rota + ': ' + JSON.stringify(r.error));
  return r.data;
};
const tentar = (s, rota, dados, chave) => S.js(s.gas.exec(() => s.G.api({ rota, dados, idempotencyKey: chave })));

/** A massa montada uma vez para os testes que só leem. */
let base_ = null;
const base = () => {
  if (!base_) { const s = S.sistema(); base_ = { s, m: massa1017(s) }; }
  return base_;
};
const nova = () => { const s = S.sistema(); return { s, m: massa1017(s) }; };

/**
 * A safra do relatório 12 (hoje 01/06/2027): 10 vacas (V0 a V9, de 2021, já paridas antes) e o touro na "Vacas 26" (10/01 a 31/03/2026),
 * expostos em 10/01; 5 novilhas (N0 a N4, de 06/2023, no Pasto B) na "Novilhas 26" (01/02 a 30/04/2026), expostas em 05/02. O
 * diagnóstico das vacas em 15/05 só de 8 (V0 a V5 prenhas, V6 e V7 vazias); o das novilhas em 01/06, todas (N0 a N2 prenhas). Partos
 * em 25/10 de V0 (gêmeos, fêmea e macho) a V4; o aborto da V5 em 01/07; partos das N0 a N2 em 20/11. A primeira cria (a fêmea da V0)
 * morre em 01/12/2026; as outras 8 são desmamadas em 01/05/2027. → {s, e1, e2, id, V(i), N(i), crias}.
 */
function safra() {
  const s = S.sistema();
  s.gas.clock.now = Date.parse('2027-06-01T15:00:00.000Z');
  const c = (rota, dados, k) => R.cmd(s, rota, dados, 'sf-' + k);
  const vacas = [];
  for (let i = 0; i < 10; i++) vacas.push(S.bicho({ brinco: 'V' + i, data_nascimento: '2021-01-01', data_nascimento_confianca: 'CONFIRMADA', partos_previos: 1 }));
  const novilhas = [];
  for (let i = 0; i < 5; i++) novilhas.push(S.bicho({ brinco: 'N' + i, data_nascimento: '2023-06-01', data_nascimento_confianca: 'CONFIRMADA', partos_previos: 0, pasto_destino_id: S.PASTOS.B }));
  const touro = S.bicho({ brinco: 'T1', sexo: 'M', reprodutor: true, data_nascimento: '2019-01-01', data_nascimento_confianca: 'CONFIRMADA' });
  const id = {};
  c('evento.registrar', S.entradaInicial(vacas.concat(novilhas, [touro])), 'd0').animais.forEach((a) => { id[a.brinco] = a.animal_id; });
  const V = (i) => id['V' + i];
  const N = (i) => id['N' + i];
  const e1 = c('estacao.salvar', { campos: { nome: 'Vacas 26', data_inicio: '2026-01-10', data_fim: '2026-03-31', tipo: 'MONTA_NATURAL' } }, 'e1').estacao_id;
  const e2 = c('estacao.salvar', { campos: { nome: 'Novilhas 26', data_inicio: '2026-02-01', data_fim: '2026-04-30', tipo: 'MONTA_NATURAL' } }, 'e2').estacao_id;
  c('evento.registrar', { tipo: 'REPRODUCAO', subtipo: 'EXPOSICAO', campos: { event_date: '2026-01-10', estacao_id: e1 }, animais: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => ({ animal_id: V(i) })).concat([{ animal_id: id.T1 }]) }, 'x1');
  c('evento.registrar', { tipo: 'REPRODUCAO', subtipo: 'EXPOSICAO', campos: { event_date: '2026-02-05', estacao_id: e2 }, animais: [0, 1, 2, 3, 4].map((i) => ({ animal_id: N(i) })) }, 'x2');
  c('evento.registrar', { tipo: 'REPRODUCAO', subtipo: 'DIAGNOSTICO_GESTACAO', campos: { event_date: '2026-05-15', estacao_id: e1 }, animais: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i < 6 ? { animal_id: V(i), resultado: 'POSITIVO', idade_gestacional_dias: 120 } : { animal_id: V(i), resultado: 'NEGATIVO' })) }, 'dg1');
  c('evento.registrar', { tipo: 'REPRODUCAO', subtipo: 'DIAGNOSTICO_GESTACAO', campos: { event_date: '2026-06-01', estacao_id: e2 }, animais: [0, 1, 2, 3, 4].map((i) => (i < 3 ? { animal_id: N(i), resultado: 'POSITIVO', idade_gestacional_dias: 110 } : { animal_id: N(i), resultado: 'NEGATIVO' })) }, 'dg2');
  [0, 1, 2, 3, 4].forEach((i) => c('evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2026-10-25' }, animais: [{ animal_id: V(i) }], crias: i === 0 ? [{ situacao_nascimento: 'VIVO', sexo: 'F' }, { situacao_nascimento: 'VIVO', sexo: 'M' }] : [{ situacao_nascimento: 'VIVO', sexo: i % 2 ? 'M' : 'F' }] }, 'pv' + i));
  c('evento.registrar', { tipo: 'REPRODUCAO', subtipo: 'ABORTO', campos: { event_date: '2026-07-01' }, animais: [{ animal_id: V(5), idade_gestacional_dias: 165 }] }, 'ab');
  [0, 1, 2].forEach((i) => c('evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2026-11-20' }, animais: [{ animal_id: N(i) }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'F' }] }, 'pn' + i));
  const maes = [0, 1, 2, 3, 4].map(V).concat([0, 1, 2].map(N));
  const crias = s.tabela('ANIMAIS').filter((a) => maes.includes(a.mae_id)).sort((a, b) => maes.indexOf(a.mae_id) - maes.indexOf(b.mae_id) || (a.sexo < b.sexo ? -1 : 1)).map((a) => a.animal_id);
  c('evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-12-01', causa: 'DOENCA' }, animais: [{ animal_id: crias[0] }] }, 'mc');
  c('evento.registrar', { tipo: 'DESMAMA', campos: { event_date: '2027-05-01' }, animais: crias.slice(1).map((animal_id) => ({ animal_id })) }, 'desm');
  return { s, e1, e2, id, V, N, crias };
}
let safra_ = null;
const baseSafra = () => { if (!safra_) safra_ = safra(); return safra_; };

// ------------------------------------------------------------------ caminho: o cadastro novo não muda o passado ----
test('relatório 15 e a tela dos custos por pasto: o pasto cadastrado depois do fim do período (sem custo e sem animal nele) não aparece no período (CONTRATOS, seção 46)', () => {
  const s = S.sistema();
  R.massaRelatorios(s);
  const antes = R.inteira(s, 'custos_pasto', { data_inicio: '2026-01-01', data_fim: D });
  const telaAntes = ok(s, 'financeiro.custosAnimal', { visao: 'PASTOS', de: '2026-01-01', data: D });
  R.cmd(s, 'pasto.salvar', { campos: { property_id: S.PROP, nome: 'Pasto Novo', posse: 'PROPRIO', status: 'ATIVO', area_hectares: 8 } }, 'pn');
  assert.equal(R.inteira(s, 'custos_pasto', { data_inicio: '2026-01-01', data_fim: D }), antes, 'o relatório em D não muda com o pasto cadastrado depois');
  const telaDepois = ok(s, 'financeiro.custosAnimal', { visao: 'PASTOS', de: '2026-01-01', data: D });
  assert.deepEqual(telaDepois.pastos.map((p) => p.nome), telaAntes.pastos.map((p) => p.nome), 'a tela em D também não');
  assert.deepEqual(telaDepois.total, telaAntes.total);
  // Hoje o pasto novo aparece (ativo, sem custo e sem animal).
  assert.ok(ok(s, 'financeiro.custosAnimal', { visao: 'PASTOS' }).pastos.some((p) => p.nome === 'Pasto Novo'));
});

// ------------------------------------------------------------------ caminho: a estação aberta antes do diagnóstico é parcial ----
test('relatório 12 e a tela Reprodução: com fêmea exposta sem desfecho e com a janela de parto aberta (antes do diagnóstico), parição, natalidade e desmama são parciais — nunca um 0% dado como final (07, seção 8.3)', () => {
  const s = S.sistema();
  s.gas.clock.now = Date.parse('2026-03-01T15:00:00.000Z');
  const vacas = [0, 1, 2, 3, 4, 5].map((i) => S.bicho({ brinco: 'V' + i, data_nascimento: '2021-01-01', data_nascimento_confianca: 'CONFIRMADA', partos_previos: 1 }));
  const ids = R.cmd(s, 'evento.registrar', S.entradaInicial(vacas), 'ab-d0').animais.map((a) => a.animal_id);
  const est = R.cmd(s, 'estacao.salvar', { campos: { nome: 'Estação aberta', data_inicio: '2026-01-10', data_fim: '2026-03-31', tipo: 'MONTA_NATURAL' } }, 'ab-est').estacao_id;
  R.cmd(s, 'evento.registrar', { tipo: 'REPRODUCAO', subtipo: 'EXPOSICAO', campos: { event_date: '2026-01-10', estacao_id: est }, animais: ids.map((animal_id) => ({ animal_id })) }, 'ab-exp');
  const g = ok(s, 'reproducao.indicadores', { estacao_id: est }).estacao.geral;
  assert.deepEqual([g.paricao.valor, g.paricao.parcial, g.natalidade.parcial, g.desmama.parcial], [0, 'parcial', 'parcial', 'parcial'], 'a tela: 0 de 6 até hoje, parcial');
  const r = rel(s, 'reproducao', { data_inicio: '2026-01-01' });
  assert.equal(r.totais.find((t) => t.id === 'paricao').valor, 0);
  assert.deepEqual(r.avisos.filter((a) => a.codigo === 'PARCIAL').map((a) => a.mensagem), ['Estação ainda aberta: parição, natalidade, desmama parciais (há fêmea sem desfecho dentro da janela de parto ou cria ao pé antes da desmama).']);
});

// ------------------------------------------------------------------ 10. Desempenho por pasto ----
test('relatório 10, Desempenho por pasto: o ganho de cada intervalo repartido pelos dias em cada pasto (a 202 passou do B para o A em 01/04 no meio de um intervalo), os dias-animal, o GMD com o n mínimo; o geral conta cada animal uma vez', () => {
  const { s, m } = base();
  const r = rel(s, 'desempenho_pasto');
  assert.equal(r.motivo, null);
  // Pasto A: 101 (450 → 440 → 445 → 465: 243 dias, +15 kg) e a 202 de 01/04 a 01/06 (61 dos 92 dias do intervalo 262 → 300 kg:
  // 38 × 61 ÷ 92 = 25,2 kg) → 2 animais, 304 dias, 40,2 kg. Pasto B: a 201 (250 → 280 → 290 → 320 → 330 na venda: 181 dias,
  // +80 kg) e a 202 de 01/03 a 01/04 (31 dias, 12,8 kg; o intervalo de 01/01 sai: o peso de 240 era estimativa visual) → 212 dias,
  // 92,8 kg. Pasto C: 501 (+20) e 502 (−5) em 31 dias cada → 62 dias, 15 kg. GMD de cada pasto vazio (n = 2, abaixo do mínimo).
  assert.deepEqual(vals(r, ['propriedade', 'pasto', 'n', 'dias', 'ganho_kg', 'gmd']), [
    ['Fazenda Boa Vista', 'Pasto A', 2, 304, 40.2, null],
    ['Fazenda Boa Vista', 'Pasto B', 2, 212, 92.8, null],
    ['Sítio Novo', 'Pasto C', 2, 62, 15, null],
  ]);
  r.linhas.forEach((l) => assert.deepEqual(l.motivos, { gmd: 'N_MINIMO' }, 'o GMD vazio diz por quê (R-14)'));
  // O geral: 5 animais (a 202 conta uma vez), 148 kg em 578 dias = 0,256 kg/dia.
  assert.deepEqual(tot(r), { n: 5, dias: 578, ganho_kg: 148, gmd: 0.256 });
  // Machos: no A só a 202 (61 dias, 25,2 kg); B e C iguais; o geral com 4 animais (133 kg em 335 dias), abaixo do n mínimo.
  const machos = rel(s, 'desempenho_pasto', { sexo: 'M' });
  assert.deepEqual(vals(machos, ['pasto', 'n', 'dias', 'ganho_kg']), [['Pasto A', 1, 61, 25.2], ['Pasto B', 2, 212, 92.8], ['Pasto C', 2, 62, 15]]);
  assert.deepEqual([tot(machos), motTot(machos)], [{ n: 4, dias: 335, ganho_kg: 133, gmd: null }, { gmd: 'N_MINIMO' }], 'n = 4, abaixo do mínimo de 5');
  // Propriedade: só o Pasto C; o geral também (2 animais: GMD vazio pelo n mínimo, nunca zero).
  const sitio = rel(s, 'desempenho_pasto', { property_id: m.sitio });
  assert.deepEqual([col(sitio, 'pasto'), tot(sitio), motTot(sitio)], [['Pasto C'], { n: 2, dias: 62, ganho_kg: 15, gmd: null }, { gmd: 'N_MINIMO' }]);
  // Antes do marco zero: sem dado, com o motivo.
  const antes = rel(s, 'desempenho_pasto', { data_inicio: '2025-01-01', data_fim: '2025-12-31' });
  assert.deepEqual([antes.motivo, antes.linhas.length], ['ANTERIOR_AO_MARCO_ZERO', 0]);
});

test('relatório 10 × a tela de pesagens (peso.desempenho, por pasto): o n, os dias, o ganho e o GMD de cada pasto e do geral são os mesmos', () => {
  const { s } = base();
  [[{}, '2026-01-01', HOJE], [{ sexo: 'M' }, '2026-03-01', '2026-07-31'], [{}, '2026-01-01', D]].forEach(([f, ini, fim]) => {
    const r = rel(s, 'desempenho_pasto', Object.assign({ data_inicio: ini, data_fim: fim }, f));
    const d = ok(s, 'peso.desempenho', Object.assign({ de: ini, ate: fim }, f));
    const rot = JSON.stringify(f) + ' ' + ini + ' a ' + fim;
    const comGanho = d.por_pasto.filter((p) => p.gmd.n > 0);
    assert.deepEqual(r.linhas.map((l) => l.chave).sort(), comGanho.map((p) => p.pasture_id || 'SEM_PASTO').sort(), rot + ': os mesmos pastos');
    comGanho.forEach((p) => {
      const l = r.linhas.find((x) => x.chave === (p.pasture_id || 'SEM_PASTO'));
      assert.deepEqual([l.valores.n, l.valores.dias, l.valores.ganho_kg, l.valores.gmd], [p.gmd.n, p.gmd.dias, p.gmd.ganho_kg, p.gmd.valor], rot + ': ' + p.nome);
    });
    const t = tot(r);
    assert.deepEqual([t.n, t.gmd], [d.geral.gmd.n, d.geral.gmd.valor], rot + ': o geral');
  });
});

// ------------------------------------------------------------------ 11. Histórico sanitário ----
test('relatório 11, Histórico sanitário: uma linha por animal e aplicação com o produto, o lote, a dose, o fim da carência e o custo que coube ao animal; o vazio com o motivo; os filtros', () => {
  const { s, m } = base();
  const r = rel(s, 'sanitario');
  assert.equal(r.motivo, null);
  assert.deepEqual(vals(r, ['data', 'animal', 'procedimento', 'produto', 'lote', 'dose', 'unidade', 'fim_carencia', 'custo']), [
    ['2026-04-10', '101', 'Vacina', 'Vacina Aftosa', 'L-77', 1, 'dose', null, 300],
    ['2026-04-10', '102', 'Vacina', 'Vacina Aftosa', 'L-77', 1, 'dose', null, 300],
    ['2026-04-10', '900', 'Vacina', 'Vacina Aftosa', 'L-77', 1, 'dose', null, 300],
    ['2026-06-05', '501', 'Vermífugo', 'Ivermectina 1%', null, 5, 'mL', '2026-07-05', null],
  ]);
  assert.deepEqual(r.linhas.map((l) => l.motivos), [{ fim_carencia: 'SEM_CARENCIA' }, { fim_carencia: 'SEM_CARENCIA' }, { fim_carencia: 'SEM_CARENCIA' }, { lote: 'SEM_LOTE', custo: 'SEM_CUSTO' }]);
  // Custo: R$ 3,00 × 3 (a vermifugação sem custo fica fora da soma, com o aviso — nunca como R$ 0,00).
  assert.deepEqual(tot(r), { aplicacoes: 4, animais: 4, custo: 900 });
  assert.equal(r.totais.find((t) => t.id === 'custo').n, 3);
  // O motivo diz o que se sabe: nenhum custo do evento coube ao animal (sem lançamento, ou rateado sem ele) — nunca "sem custo
  // lançado" quando o evento tem custo que foi rateado entre outros animais.
  assert.deepEqual(r.avisos.filter((a) => a.codigo === 'COBERTURA').map((a) => a.mensagem), ['1 registro sem custo do evento alocado ao animal: fora da soma do custo.']);
  assert.equal(r.motivos.SEM_CUSTO, 'nenhum custo do evento alocado ao animal');
  // Filtros: pasto (a 501 estava no C), animal, categoria no dia (as vacas), período.
  assert.deepEqual(col(rel(s, 'sanitario', { pasture_id: m.pc }), 'animal'), ['501']);
  assert.deepEqual(col(rel(s, 'sanitario', { property_id: m.sitio }), 'animal'), ['501']);
  assert.deepEqual(col(rel(s, 'sanitario', { animal_id: m.id['900'] }), 'produto'), ['Vacina Aftosa']);
  assert.deepEqual(col(rel(s, 'sanitario', { category_id: R.categoria(s, 'VACA') }), 'animal'), ['101', '102']);
  const jun = rel(s, 'sanitario', { data_inicio: '2026-05-01', data_fim: '2026-06-30' });
  assert.deepEqual([col(jun, 'animal'), tot(jun), motTot(jun)], [['501'], { aplicacoes: 1, animais: 1, custo: null }, { custo: 'DADOS_INSUFICIENTES' }], 'só a aplicação sem custo: o total do custo é vazio, nunca R$ 0,00');
  // Período sem aplicação: zero aplicações (informação), nenhum custo.
  const fev = rel(s, 'sanitario', { data_inicio: '2026-02-01', data_fim: '2026-02-28' });
  assert.deepEqual([fev.linhas.length, tot(fev).aplicacoes, tot(fev).animais], [0, 0, 0]);
});

test('relatório 11 × a ficha do animal (bloco F): cada linha é o item da ficha — o produto, o lote, a dose, o fim da carência e o custo do animal', () => {
  const { s, m } = base();
  const r = rel(s, 'sanitario');
  ['101', '102', '900', '501'].forEach((b) => {
    const f = ok(s, 'animal.ficha', { animal_id: m.id[b] }).sanitario;
    const linhas = r.linhas.filter((l) => l.valores.animal === b);
    assert.equal(linhas.length, f.itens.length, b + ': uma linha por aplicação da ficha');
    f.itens.forEach((it) => {
      const l = linhas.find((x) => x.chave === it.event_id + '|' + m.id[b]);
      assert.ok(l, b + ': a aplicação de ' + it.data);
      assert.deepEqual([l.valores.data, l.valores.produto, l.valores.lote, l.valores.dose, l.valores.unidade, l.valores.fim_carencia, l.valores.custo], [it.data, it.nome_produto, it.lote, it.dose, it.unidade_dose, it.data_fim_carencia, it.custo], b);
    });
    // O custo sanitário da ficha: a soma do que coube ao animal; sem custo nenhum, vazio nos dois.
    const comCusto = linhas.filter((l) => l.valores.custo !== null);
    assert.equal(comCusto.length ? comCusto.reduce((t, l) => t + l.valores.custo, 0) : null, f.custo_total, b + ': o custo sanitário da ficha');
  });
});

// ------------------------------------------------------------------ 12. Reprodução ----
test('relatório 12, Reprodução: as matrizes de cada estação que começou no período com exposição, diagnóstico, parto, crias, desmamados e IEP; o geral das estações juntas (prenhez entre as diagnosticadas com a cobertura abaixo do mínimo); o subtotal de cada estação; o motivo de cada vazio', () => {
  const { s, e1, e2 } = baseSafra();
  const P = { data_inicio: '2026-01-01', data_fim: '2027-06-01' };
  const r = rel(s, 'reproducao', P);
  assert.equal(r.motivo, null);
  assert.deepEqual(vals(r, ['estacao', 'matriz', 'exposicao', 'dg', 'data_dg', 'parto', 'crias', 'desmamados', 'iep_dias']), [
    ['Vacas 26', 'V0', '2026-01-10', 'Prenha', '2026-05-15', '2026-10-25', 2, 1, null],
    ['Vacas 26', 'V1', '2026-01-10', 'Prenha', '2026-05-15', '2026-10-25', 1, 1, null],
    ['Vacas 26', 'V2', '2026-01-10', 'Prenha', '2026-05-15', '2026-10-25', 1, 1, null],
    ['Vacas 26', 'V3', '2026-01-10', 'Prenha', '2026-05-15', '2026-10-25', 1, 1, null],
    ['Vacas 26', 'V4', '2026-01-10', 'Prenha', '2026-05-15', '2026-10-25', 1, 1, null],
    ['Vacas 26', 'V5', '2026-01-10', 'Prenha', '2026-05-15', null, null, null, null],
    ['Vacas 26', 'V6', '2026-01-10', 'Vazia', '2026-05-15', null, null, null, null],
    ['Vacas 26', 'V7', '2026-01-10', 'Vazia', '2026-05-15', null, null, null, null],
    ['Vacas 26', 'V8', '2026-01-10', null, null, null, null, null, null],
    ['Vacas 26', 'V9', '2026-01-10', null, null, null, null, null, null],
    ['Novilhas 26', 'N0', '2026-02-05', 'Prenha', '2026-06-01', '2026-11-20', 1, 1, null],
    ['Novilhas 26', 'N1', '2026-02-05', 'Prenha', '2026-06-01', '2026-11-20', 1, 1, null],
    ['Novilhas 26', 'N2', '2026-02-05', 'Prenha', '2026-06-01', '2026-11-20', 1, 1, null],
    ['Novilhas 26', 'N3', '2026-02-05', 'Vazia', '2026-06-01', null, null, null, null],
    ['Novilhas 26', 'N4', '2026-02-05', 'Vazia', '2026-06-01', null, null, null, null],
  ], 'o touro exposto não é matriz; a primeira cria da V0 morreu antes da desmama');
  // Cada vazio com o motivo: o primeiro parto registrado sem IEP, o aborto, a vazia, a não diagnosticada com a janela encerrada.
  const mot = (b) => r.linhas.find((l) => l.valores.matriz === b).motivos;
  assert.deepEqual([mot('V0'), mot('V5'), mot('V6'), mot('V8')], [
    { iep_dias: 'PRIMEIRO_PARTO' },
    { parto: 'ABORTO', crias: 'ABORTO', desmamados: 'ABORTO', iep_dias: 'ABORTO' },
    { parto: 'VAZIA', crias: 'VAZIA', desmamados: 'VAZIA', iep_dias: 'VAZIA' },
    { dg: 'SEM_DIAGNOSTICO', data_dg: 'SEM_DIAGNOSTICO', parto: 'SEM_PARTO', crias: 'SEM_PARTO', desmamados: 'SEM_PARTO', iep_dias: 'SEM_PARTO' },
  ]);
  // O geral (as duas estações juntas): 15 expostas, 13 diagnosticadas (86,7%, abaixo dos 90%: prenhez entre as diagnosticadas,
  // 9 de 13 = 69,2%), 8 paridas (53,3%), 9 nascidos vivos (60%), 1 aborto em 9 prenhas (11,1%), 8 desmamados (53,3%), 1 cria morta
  // em 9 (11,1%); IEP sem intervalo registrado: vazio (nunca zero).
  assert.deepEqual(tot(r), { expostas: 15, cobertura_dg: 86.7, prenhez: 69.2, paricao: 53.3, natalidade: 60, perda_gestacional: 11.1, desmama: 53.3, mortalidade_ate_desmama: 11.1, iep_dias: null });
  assert.deepEqual(motTot(r), { iep_dias: 'DADOS_INSUFICIENTES' });
  // O aviso do geral e o da estação que também ficou abaixo do mínimo (a das novilhas, com 100%, não).
  assert.deepEqual(r.avisos.map((a) => [a.codigo, a.mensagem]), [
    ['PRENHEZ_ENTRE_DIAGNOSTICADAS', 'Cobertura do diagnóstico de 86,7% (todas as estações), abaixo do mínimo de 90,0%: a taxa de prenhez é entre as diagnosticadas (9 de 13).'],
    ['PRENHEZ_ENTRE_DIAGNOSTICADAS', 'Cobertura do diagnóstico de 80,0% (Vacas 26), abaixo do mínimo de 90,0%: a taxa de prenhez é entre as diagnosticadas (6 de 8).'],
  ]);
  // O subtotal de cada estação: o número dela (o da tela), nunca a soma ou a média das linhas.
  assert.deepEqual(sub(r), [
    ['Vacas 26', 10, { expostas: 10, cobertura_dg: 80, prenhez: 75, paricao: 50, natalidade: 60, perda_gestacional: 16.7, desmama: 50, mortalidade_ate_desmama: 16.7, iep_dias: null }],
    ['Novilhas 26', 5, { expostas: 5, cobertura_dg: 100, prenhez: 60, paricao: 60, natalidade: 60, perda_gestacional: null, desmama: 60, mortalidade_ate_desmama: null, iep_dias: null }],
  ]);
  const novilhas = r.subtotais.grupos[1].totais;
  assert.deepEqual(novilhas.filter((t) => t.valor === null).map((t) => [t.id, t.motivo]), [['perda_gestacional', 'DADOS_INSUFICIENTES'], ['mortalidade_ate_desmama', 'DADOS_INSUFICIENTES'], ['iep_dias', 'DADOS_INSUFICIENTES']], '3 prenhas e 3 crias: abaixo do n mínimo de 5');
  // A estação no filtro: só ela, e o geral é o dela.
  const so = rel(s, 'reproducao', Object.assign({ estacao_id: e2 }, P));
  assert.deepEqual([col(so, 'matriz'), tot(so).prenhez, so.avisos], [['N0', 'N1', 'N2', 'N3', 'N4'], 60, []]);
  assert.ok(e1);
});

test('relatório 12: com a cria ainda ao pé, os desmamados da matriz ficam vazios com o motivo (CRIA_AO_PE) — nunca um 0 que diria "não desmamou"; a cria morta antes da desmama não está ao pé; a taxa de desmama, parcial', () => {
  const { s } = baseSafra();
  // Em 31/01/2027: os partos de out/2026 e nov/2026 já aconteceram; a primeira cria da V0 morreu em 01/12/2026; a desmama é só em
  // 01/05/2027. Toda matriz parida tem cria viva ao pé.
  const r = rel(s, 'reproducao', { data_inicio: '2026-01-01', data_fim: '2027-01-31' });
  const l = (b) => r.linhas.find((x) => x.valores.matriz === b);
  ['V0', 'V1', 'V4', 'N0', 'N2'].forEach((b) => {
    assert.deepEqual([l(b).valores.crias, l(b).valores.desmamados, l(b).motivos.desmamados], [b === 'V0' ? 2 : 1, null, 'CRIA_AO_PE'], b);
  });
  assert.equal(tot(r).desmama, 0);
  assert.ok(r.avisos.some((a) => a.codigo === 'PARCIAL' && /desmama/.test(a.mensagem)), 'a taxa de desmama vem parcial no aviso');
  assert.equal(r.motivos.CRIA_AO_PE, 'cria ao pé, ainda não desmamada');
  // A cria que morreu antes da desmama e era a única: zero desmamado de verdade (o desfecho já aconteceu). Numa cópia da safra, sem
  // a desmama de maio (estornada), a cria da V1 morre em 15/01/2027: 0 desmamados, sem motivo.
  const t = safra();
  const desmama = t.s.tabela('EVENTOS').find((e) => e.event_type === 'DESMAMA').event_id;
  R.cmd(t.s, 'evento.estornar', { event_id: desmama, justificativa: 'Desmama lançada antes da hora' }, 'sf-est-desm');
  const cria = t.s.tabela('ANIMAIS').find((a) => a.mae_id === t.V(1)).animal_id;
  R.cmd(t.s, 'evento.registrar', { tipo: 'MORTE', campos: { event_date: '2027-01-15', causa: 'DOENCA' }, animais: [{ animal_id: cria }] }, 'sf-mc2');
  const r2 = rel(t.s, 'reproducao', { data_inicio: '2026-01-01', data_fim: '2027-01-31' });
  const v1 = r2.linhas.find((x) => x.valores.matriz === 'V1');
  assert.deepEqual([v1.valores.crias, v1.valores.desmamados, v1.motivos.desmamados], [1, 0, undefined]);
});

test('relatório 12: nenhuma estação começou no período → o geral vazio com SEM_ESTACAO e o aviso da forma anual; antes do diagnóstico, a parição de 0% vem parcial; a propriedade da estação no filtro', () => {
  const { s, id } = baseSafra();
  const sem = rel(s, 'reproducao');
  assert.deepEqual([sem.linhas.length, Object.values(motTot(sem)).every((x) => x === 'SEM_ESTACAO'), tot(sem).expostas], [0, true, 0]);
  assert.deepEqual(sem.avisos.map((a) => a.codigo), ['SEM_ESTACAO']);
  // Em 31/01/2026 (o fim do período): a "Vacas 26" com as 10 expostas, sem diagnóstico nem desfecho ainda.
  const jan = rel(s, 'reproducao', { data_inicio: '2026-01-01', data_fim: '2026-01-31' });
  assert.deepEqual([jan.linhas.length, jan.linhas.every((l) => l.motivos.dg === 'SEM_DIAGNOSTICO' && l.motivos.parto === 'SEM_DESFECHO')], [10, true]);
  assert.deepEqual([tot(jan).cobertura_dg, tot(jan).prenhez, motTot(jan).prenhez, tot(jan).paricao], [0, null, 'DADOS_INSUFICIENTES', 0]);
  assert.deepEqual(jan.avisos.map((a) => a.codigo), ['PARCIAL'], 'a parição de 0% antes de qualquer parto possível: parcial (e nenhuma diagnosticada: sem o aviso da prenhez entre elas)');
  // A propriedade: as estações são da fazenda (o padrão); outra propriedade não tem estação.
  const outra = R.cmd(s, 'propriedade.salvar', { campos: { nome: 'Retiro', status: 'ATIVO' } }, 'sf-retiro').property_id;
  assert.deepEqual(motTot(rel(s, 'reproducao', { data_inicio: '2026-01-01', property_id: outra })).prenhez, 'SEM_ESTACAO');
  assert.equal(tot(rel(s, 'reproducao', { data_inicio: '2026-01-01', property_id: S.PROP })).expostas, 15);
  assert.ok(id.T1);
});

test('relatório 12 × a tela Reprodução (reproducao.indicadores): o subtotal de cada estação e o geral com a estação no filtro são os indicadores dela (valor, motivo e n)', () => {
  const { s, e1, e2 } = baseSafra();
  const P = { data_inicio: '2026-01-01', data_fim: '2027-06-01' };
  const r = rel(s, 'reproducao', P);
  [e1, e2].forEach((e, i) => {
    const g = ok(s, 'reproducao.indicadores', { estacao_id: e }).estacao.geral;
    const st = r.subtotais.grupos[i].totais;
    const so = rel(s, 'reproducao', Object.assign({ estacao_id: e }, P));
    ['cobertura_dg', 'prenhez', 'paricao', 'natalidade', 'perda_gestacional', 'desmama', 'mortalidade_ate_desmama', 'iep_dias'].forEach((k) => {
      const t = st.find((x) => x.id === k);
      assert.deepEqual([t.valor, t.motivo, t.n], [g[k].valor, g[k].motivo, g[k].n], r.subtotais.grupos[i].valor + ': ' + k);
      const u = so.totais.find((x) => x.id === k);
      assert.deepEqual([u.valor, u.motivo], [g[k].valor, g[k].motivo], 'com a estação no filtro: ' + k);
    });
    assert.equal(st.find((x) => x.id === 'expostas').valor, g.expostas);
  });
  // A massa geral: a "Estação 26" com 2 expostas — prenhez abaixo do n mínimo é vazio (R-14), na tela e no relatório.
  const b = base();
  const r2 = rel(b.s, 'reproducao', { data_inicio: '2026-01-01' });
  const g2 = ok(b.s, 'reproducao.indicadores', { estacao_id: b.m.est }).estacao.geral;
  assert.deepEqual([tot(r2).expostas, tot(r2).cobertura_dg, tot(r2).prenhez, motTot(r2).prenhez, g2.prenhez.valor, g2.prenhez.motivo], [2, 100, null, 'DADOS_INSUFICIENTES', null, 'DADOS_INSUFICIENTES']);
  assert.deepEqual(vals(r2, ['matriz', 'dg', 'parto']), [['101', 'Prenha', null], ['102', 'Vazia', null]]);
  assert.deepEqual(r2.linhas.map((l) => l.motivos.parto), ['PARTO_PENDENTE', 'VAZIA'], 'a prenha com o parto ainda por vir: pendente, não "sem parto"');
});

// ------------------------------------------------------------------ 13. Mortalidade ----
test('relatório 13, Mortalidade: a morte com a categoria no dia, a causa, o pasto e o custo acumulado; a taxa com numerador e denominador (cabeças no início + entradas); por causa; o motivo de cada vazio', () => {
  const { s } = base();
  const P = { data_inicio: '2026-01-01' };
  const r = rel(s, 'mortalidade', P);
  assert.deepEqual(vals(r, ['data', 'animal', 'categoria', 'causa', 'pasto', 'custo_acumulado']), [['2026-08-01', '202', 'Garrote', 'Doença', 'Pasto A', null]]);
  assert.deepEqual(r.linhas[0].motivos, { custo_acumulado: 'SEM_AQUISICAO' }, 'o rebanho inicial sem valor de abertura: o custo é vazio, não zero');
  // Expostas: as 6 do marco zero + 5 entradas (401 e a cria da 102 nascidas; 501, 502 e 601 compradas) = 11; 1 ÷ 11 = 9,09%.
  assert.deepEqual(tot(r), { mortes: 1, custo_acumulado: null, expostos: 11, taxa: 9.09 });
  assert.deepEqual(motTot(r), { custo_acumulado: 'DADOS_INSUFICIENTES' });
  assert.deepEqual(r.avisos.find((a) => a.codigo === 'TAXA').mensagem, 'Taxa de mortalidade: 1 morte ÷ 11 cabeças expostas (6 no início do período + 5 entradas) = 9,09%.');
  assert.deepEqual(sub(r), [['Doença', 1, { mortes: 1, custo_acumulado: null, expostos: 11, taxa: 9.09 }]]);
  // O Pasto A: 101, 102 e 900 no início; entram 401, a cria da 102, a 202 (do B, em 01/04) e a 601 → 7; a 202 morreu nele: 14,29%.
  const a = rel(s, 'mortalidade', Object.assign({ pasture_id: S.PASTOS.A }, P));
  assert.deepEqual([tot(a), r.avisos.length > 0], [{ mortes: 1, custo_acumulado: null, expostos: 7, taxa: 14.29 }, true]);
  // O Pasto B: 201, 202 e 301 no início, ninguém entra, ninguém morre: taxa 0% e custo perdido R$ 0,00 de verdade (zero é
  // informação aqui: nenhuma morte); com a morte sem custo conhecido (acima), o custo é vazio.
  const b = rel(s, 'mortalidade', Object.assign({ pasture_id: S.PASTOS.B }, P));
  assert.deepEqual([b.linhas.length, tot(b), motTot(b)], [0, { mortes: 0, custo_acumulado: 0, expostos: 3, taxa: 0 }, {}]);
  // A categoria no filtro: a categoria muda com a idade, o denominador por categoria não fecha — vazio com o motivo.
  const cat = rel(s, 'mortalidade', Object.assign({ category_id: R.categoria(s, 'GARROTE') }, P));
  assert.deepEqual([col(cat, 'animal'), motTot(cat).taxa, motTot(cat).expostos], [['202'], 'FILTRO_NAO_APLICAVEL', 'FILTRO_NAO_APLICAVEL']);
  // O período padrão começa antes do marco zero: sem as cabeças do início, a taxa não é calculada (as mortes, sim).
  const padrao = rel(s, 'mortalidade');
  assert.deepEqual([tot(padrao).mortes, motTot(padrao).taxa], [1, 'ANTERIOR_AO_MARCO_ZERO']);
  assert.ok(padrao.avisos.some((x) => x.codigo === 'ANTERIOR_AO_MARCO_ZERO'));
});

test('relatório 13 × o painel (item 7, mortes) e os custos por animal: as mesmas mortes no período; o custo acumulado do morto com aquisição é o da tela de custos', () => {
  const { s, m } = nova();
  R.cmd(s, 'evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-09-01', causa: 'ACIDENTE' }, animais: [{ animal_id: m.id['601'] }] }, 'r13-m601');
  const r = rel(s, 'mortalidade', { data_inicio: '2026-01-01' });
  assert.deepEqual(vals(r, ['data', 'animal', 'causa', 'custo_acumulado']), [['2026-08-01', '202', 'Doença', null], ['2026-09-01', '601', 'Acidente ou trauma', 260000]]);
  assert.deepEqual(tot(r), { mortes: 2, custo_acumulado: 260000, expostos: 11, taxa: 18.18 });
  assert.deepEqual(sub(r).map((g) => [g[0], g[2].mortes, g[2].taxa]), [['Doença', 1, 9.09], ['Acidente ou trauma', 1, 9.09]]);
  const dash = ok(s, 'dashboard.obter', {});
  assert.equal(dash.itens.mortes.valor, tot(rel(s, 'mortalidade')).mortes, 'o item 7 do painel no mesmo período');
  const ca = ok(s, 'financeiro.custosAnimal', { visao: 'ANIMAIS', de: '2026-01-01', situacao: 'SAIRAM' });
  const it = ca.itens.find((x) => x.animal_id === m.id['601']);
  assert.equal(it.custo_acumulado.valor !== undefined ? it.custo_acumulado.valor : it.custo_acumulado, 260000, 'a tela de custos: R$ 2.600,00 de aquisição, nenhum custeio');
});

// ------------------------------------------------------------------ 14. Custos por animal ----
test('relatório 14, Custos por animal: as colunas da seção 6 do 07 com o critério de cada alocação; o total de cada coluna; o custeio não alocado do período (rodada 6 da Fase 4); a aquisição desconhecida vazia, nunca zero', () => {
  const { s, m } = base();
  const r = rel(s, 'custos_animal');
  const cols = ['animal', 'categoria', 'pasto', 'situacao', 'entrada', 'saida', 'dias', 'aquisicao', 'origem_aquisicao', 'sanitario', 'alimentacao', 'custeio', 'custo_acumulado', 'custo_diario', 'receitas', 'despesas_venda', 'resultado'];
  // 501: R$ 6.000,00 por kg vivo (290 de 600 kg) + frete de R$ 300,00 pelo peso = R$ 3.045,00; a cerca do Pasto C (R$ 100,00,
  // rateada por cabeça em 02/07) dá R$ 50,00 a cada garrote; a vacina, R$ 3,00 a cada uma das três cabeças vacinadas.
  assert.deepEqual(vals(r, cols), [
    ['101', 'Vaca', 'Pasto A', 'No rebanho', '2026-01-01', null, 317, null, 'Desconhecida', 300, 0, 300, null, 1, 0, 0, null],
    ['102', 'Vaca', 'Pasto A', 'No rebanho', '2026-01-01', null, 317, null, 'Desconhecida', 300, 0, 300, null, 1, 0, 0, null],
    ['900', 'Touro', 'Pasto A', 'No rebanho', '2026-01-01', null, 317, null, 'Desconhecida', 300, 0, 300, null, 1, 0, 0, null],
    ['201', 'Garrote', 'Pasto B', 'Vendido', '2026-01-01', '2026-07-01', 181, null, 'Desconhecida', 0, 0, 0, null, 0, 340000, 5100, null],
    ['202', 'Garrote', 'Pasto A', 'Morto', '2026-01-01', '2026-08-01', 212, null, 'Desconhecida', 0, 0, 0, null, 0, 0, 0, null],
    ['301', 'Novilha (12 a 24 meses)', 'Pasto B', 'No rebanho', '2026-01-01', null, 317, null, 'Desconhecida', 0, 0, 0, null, 0, 0, 0, null],
    ['401', 'Bezerra', 'Pasto A', 'No rebanho', '2026-02-10', null, 277, 0, 'Nascido na fazenda', 0, 0, 0, 0, 0, 0, 0, null],
    ['A-000008', 'Bezerro', 'Pasto A', 'No rebanho', '2026-03-15', null, 244, 0, 'Nascido na fazenda', 0, 0, 0, 0, 0, 0, 0, null],
    ['501', 'Garrote', 'Pasto C', 'No rebanho', '2026-05-01', null, 197, 304500, 'Compra', 0, 5000, 5000, 309500, 25, 0, 0, null],
    ['502', 'Garrote', 'Pasto C', 'No rebanho', '2026-05-01', null, 197, 325500, 'Compra', 0, 5000, 5000, 330500, 25, 0, 0, null],
    ['601', 'Novilha (24 meses ou mais)', 'Pasto A', 'No rebanho', '2026-05-20', null, 178, 260000, 'Compra', 0, 0, 0, 260000, 0, 0, 0, null],
  ]);
  const l = (b) => r.linhas.find((x) => x.valores.animal === b);
  assert.deepEqual([l('101').valores.criterios, l('501').valores.criterios, l('201').valores.criterios, l('301').valores.criterios, l('301').motivos.criterios], [
    'Vacinas: por cabeça', 'Compra de animais: pelo peso vivo; Frete e despesas de compra: pelo peso vivo; Manutenção de pastos: por cabeça',
    'Taxas e retenções sobre venda: direto a um animal; Venda de animais: direto a um animal', null, 'SEM_ALOCACAO',
  ]);
  assert.deepEqual([l('101').motivos.aquisicao, l('101').motivos.resultado, l('201').motivos.resultado, l('202').motivos.margem_arroba], ['SEM_AQUISICAO', 'NO_REBANHO', 'SEM_AQUISICAO', 'SEM_AQUISICAO']);
  assert.deepEqual(tot(r), { animais: 11, aquisicao: 890000, sanitario: 900, alimentacao: 10000, adicionais: 0, custeio: 10900, custo_acumulado: 900000, receitas: 340000, despesas_venda: 5100, resultado: null, custeio_nao_alocado: 0 });
  assert.deepEqual(motTot(r), { resultado: 'DADOS_INSUFICIENTES' }, 'as duas que saíram não têm custo de aquisição: o resultado não é calculado');
  assert.deepEqual(r.avisos.map((a) => a.codigo), ['PERIODO_PARCIAL', 'COBERTURA', 'PARCIAL']);
  // Em D (15/06): a cerca de junho (competência de 01 a 30/06) ainda sem rateio — o que dela cabe até D (R$ 100,00 ÷ 30 dias:
  // 333 centavos por dia e os 10 que sobram nos primeiros dias → 333 × 15 + 10 = 5005) fica no não alocado; os garrotes, sem.
  const emD = rel(s, 'custos_animal', { data_inicio: '2026-01-01', data_fim: D });
  assert.deepEqual([emD.linhas.find((x) => x.valores.animal === '501').valores.custeio, tot(emD).custeio, tot(emD).custeio_nao_alocado, tot(emD).receitas], [0, 900, 5005, 0]);
  // Com o pasto, a propriedade, o sexo ou a categoria no filtro: o não alocado é da fazenda inteira — vazio com o motivo.
  [{ pasture_id: m.pc }, { property_id: m.sitio }, { sexo: 'M' }, { category_id: R.categoria(s, 'GARROTE') }].forEach((f) => {
    const x = rel(s, 'custos_animal', f);
    assert.deepEqual([tot(x).custeio_nao_alocado, motTot(x).custeio_nao_alocado], [null, 'FILTRO_NAO_APLICAVEL'], JSON.stringify(f));
  });
  assert.deepEqual(col(rel(s, 'custos_animal', { pasture_id: m.pc }), 'animal'), ['501', '502']);
});

test('relatório 14 × a tela de custos por animal (financeiro.custosAnimal, ANIMAIS): cada linha é o item da tela e os totais são os dela, hoje e em D', () => {
  const { s } = base();
  [[{}, null], [{ data_inicio: '2026-01-01', data_fim: D }, D], [{ data_inicio: '2026-03-01', data_fim: '2026-09-30' }, '2026-09-30']].forEach(([f, data]) => {
    const r = rel(s, 'custos_animal', f);
    const de = f.data_inicio || '2026-01-01';
    const t = ok(s, 'financeiro.custosAnimal', Object.assign({ visao: 'ANIMAIS', de, situacao: 'TODOS' }, data ? { data } : {}));
    const rot = JSON.stringify(f);
    assert.deepEqual(r.linhas.map((l) => l.chave).sort(), t.itens.map((x) => x.chave).sort(), rot + ': as mesmas passagens');
    t.itens.forEach((x) => {
      const l = r.linhas.find((y) => y.chave === x.chave).valores;
      assert.deepEqual([l.dias, l.aquisicao, l.sanitario, l.alimentacao, l.custeio, l.custo_acumulado, l.custo_diario, l.receitas, l.despesas_venda, l.resultado],
        [x.dias, x.aquisicao, x.sanitario, x.alimentacao, x.custeio, x.custo_acumulado, x.custo_diario.valor, x.receitas, x.despesas_venda, x.resultado.valor], rot + ': ' + x.brinco);
    });
    const tt = tot(r);
    assert.deepEqual([tt.aquisicao, tt.custeio, tt.custo_acumulado, tt.receitas, tt.resultado, tt.custeio_nao_alocado], [t.totais.aquisicao.valor, t.totais.custeio, t.totais.custo_acumulado.valor, t.totais.receitas, t.totais.resultado, t.custeio_nao_alocado.valor], rot + ': os totais');
  });
});

// ------------------------------------------------------------------ 15. Custos por pasto ----
test('relatório 15, Custos por pasto: o pasto, a posse, a conta, o valor, o R$/ha, o R$/animal-dia e o alocado × não alocado; o total por posse; o pasto sem lançamento com zero de verdade; o rateio que vale no fim do período', () => {
  const { s, m } = base();
  const r = rel(s, 'custos_pasto');
  // Animais-dia até hoje: A = 101, 102 e 900 (317 cada) + 401 (277) + a cria da 102 (244) + a 202 de 01/04 a 31/07 (122) + a 601
  // (178) = 1772; B = 201 (181) + 202 (90) + 301 (317) = 588; C = 501 e 502 (197 cada) = 394. A cerca do C: R$ 100,00 rateada
  // por cabeça em 02/07 → alocada; R$ 100,00 ÷ 5 ha = R$ 20,00/ha; ÷ 394 animais-dia = R$ 0,25.
  assert.deepEqual(vals(r, ['pasto', 'posse', 'area_ha', 'animais_dia', 'conta', 'valor', 'alocado', 'nao_alocado', 'custo_ha', 'custo_animal_dia']), [
    ['Pasto A', 'Próprio', 20, 1772, null, 0, 0, 0, 0, 0],
    ['Pasto B', 'Próprio', 10, 588, null, 0, 0, 0, 0, 0],
    ['Pasto C', 'Próprio', 5, 394, 'Manutenção de pastos', 10000, 10000, 0, 2000, 25],
  ]);
  assert.deepEqual(r.linhas[0].motivos, { conta: 'SEM_LANCAMENTO' }, 'o pasto sem lançamento: a conta vazia diz por quê; o custo zero é informação');
  // Totais: R$ 100,00 ÷ 35 ha = R$ 2,86/ha; ÷ 2754 animais-dia = R$ 0,04.
  assert.deepEqual(tot(r), { valor: 10000, alocado: 10000, nao_alocado: 0, area_ha: 35, animais_dia: 2754, custo_ha: 286, custo_animal_dia: 4 });
  assert.deepEqual(sub(r), [['Próprio', 3, { valor: 10000, alocado: 10000, nao_alocado: 0, area_ha: 35, animais_dia: 2754, custo_ha: 286, custo_animal_dia: 4 }]]);
  assert.deepEqual(r.avisos.find((a) => a.codigo === 'SEM_PASTO').mensagem, 'R$ 9,00 de custeio do período sem pasto no lançamento: fica fora deste relatório.');
  // Em D (15/06): a parte da cerca até D (5005), ainda sem rateio: não alocada.
  const emD = rel(s, 'custos_pasto', { data_inicio: '2026-01-01', data_fim: D });
  assert.deepEqual(vals(emD, ['pasto', 'animais_dia', 'valor', 'alocado', 'nao_alocado', 'custo_ha', 'custo_animal_dia']), [
    ['Pasto A', 820, 0, 0, 0, 0, 0], ['Pasto B', 422, 0, 0, 0, 0, 0], ['Pasto C', 92, 5005, 0, 5005, 1001, 54],
  ]);
  assert.deepEqual(tot(emD), { valor: 5005, alocado: 0, nao_alocado: 5005, area_ha: 35, animais_dia: 1334, custo_ha: 143, custo_animal_dia: 4 });
  // A propriedade no filtro: só o Pasto C.
  const sitio = rel(s, 'custos_pasto', { property_id: m.sitio });
  assert.deepEqual([col(sitio, 'pasto'), tot(sitio).custo_ha, tot(sitio).custo_animal_dia], [['Pasto C'], 2000, 25]);
});

test('relatório 15: o pasto sem área fica sem R$/ha (SEM_AREA) e fora do R$/ha do total; o pasto arrendado tem o subtotal dele; o pasto sem animal no período fica sem R$/animal-dia', () => {
  const { s, m } = nova();
  const pd = R.cmd(s, 'pasto.salvar', { campos: { property_id: m.sitio, nome: 'Pasto D', posse: 'ARRENDADO', status: 'ATIVO' } }, 'r15-pd').pasture_id;
  const conta = s.tabela('PLANO_CONTAS').find((c) => c.codigo === 'MANUTENCAO_PASTOS').conta_id;
  R.cmd(s, 'evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-09-01', conta_id: conta, valor: 6000, pasture_id: pd, descricao: 'Roçada do Pasto D' }, parcelas: [{ data_vencimento: '2026-09-01', pago_em: '2026-09-01' }] }, 'r15-lf');
  const r = rel(s, 'custos_pasto', { property_id: m.sitio });
  const d = r.linhas.find((l) => l.valores.pasto === 'Pasto D');
  assert.deepEqual([d.valores.posse, d.valores.area_ha, d.valores.animais_dia, d.valores.valor, d.valores.nao_alocado, d.valores.custo_ha, d.valores.custo_animal_dia], ['Arrendado', null, 0, 6000, 6000, null, null]);
  assert.deepEqual(d.motivos, { area_ha: 'SEM_AREA', custo_ha: 'SEM_AREA', custo_animal_dia: 'SEM_ANIMAIS_DIA' });
  // O total: o R$/ha só dos pastos com área (o C: R$ 100,00 ÷ 5 ha); o R$/animal-dia de tudo (R$ 160,00 ÷ 394).
  assert.deepEqual([tot(r).valor, tot(r).area_ha, tot(r).custo_ha, tot(r).custo_animal_dia], [16000, 5, 2000, 41]);
  assert.deepEqual(sub(r).map((g) => [g[0], g[2].valor, g[2].area_ha, g[2].custo_ha]), [['Próprio', 10000, 5, 2000], ['Arrendado', 6000, null, null]]);
  assert.deepEqual(r.subtotais.grupos[1].totais.filter((t) => t.valor === null).map((t) => [t.id, t.motivo]), [['area_ha', 'SEM_AREA'], ['custo_ha', 'SEM_AREA'], ['custo_animal_dia', 'SEM_ANIMAIS_DIA']]);
  assert.ok(r.avisos.some((a) => a.codigo === 'SEM_AREA'));
});

// Achado do teste aleatório (semente 13750055): sem pasto com área no grupo, a tela dizia 0 ha e o relatório, vazio. A regra é do
// domínio (Custos.listaPastos), uma só para os dois: a área do grupo sem nenhum pasto com área é vazia — nunca 0 ha (R-14).
test('relatório 15 e a tela dos custos por pasto: o grupo sem nenhum pasto com área tem a área vazia nos dois (SEM_AREA) — nunca 0 ha; o subtotal de cada posse é o da tela', () => {
  const { s, m } = nova();
  const pd = R.cmd(s, 'pasto.salvar', { campos: { property_id: m.sitio, nome: 'Pasto D', posse: 'ARRENDADO', status: 'ATIVO' } }, 'r15a-pd').pasture_id;
  const conta = s.tabela('PLANO_CONTAS').find((c) => c.codigo === 'MANUTENCAO_PASTOS').conta_id;
  R.cmd(s, 'evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-09-01', conta_id: conta, valor: 6000, pasture_id: pd, descricao: 'Roçada do Pasto D' }, parcelas: [{ data_vencimento: '2026-09-01', pago_em: '2026-09-01' }] }, 'r15a-lf');
  const t = ok(s, 'financeiro.custosAnimal', { visao: 'PASTOS', de: '2026-01-01', property_id: m.sitio });
  const arr = t.por_posse.find((x) => x.posse === 'ARRENDADO');
  assert.deepEqual([arr.pastos, arr.area_hectares, arr.custo_ha], [1, null, null], 'a tela: o arrendado sem área, vazio');
  const r = rel(s, 'custos_pasto', { property_id: m.sitio });
  r.subtotais.grupos.forEach((g) => {
    const p = t.por_posse.find((x) => (x.posse === 'ARRENDADO' ? 'Arrendado' : 'Próprio') === g.valor);
    const v = Object.fromEntries(g.totais.map((x) => [x.id, x.valor]));
    assert.deepEqual([v.area_ha, v.animais_dia, v.custo_ha, v.custo_animal_dia], [p.area_hectares, p.animais_dia, p.custo_ha, p.custo_animal_dia], g.valor);
  });
});

test('relatório 15 × a tela de custos por pasto (financeiro.custosAnimal, PASTOS): por pasto e conta, o valor, o alocado, o não alocado, o R$/ha e o R$/animal-dia; os totais e os por posse', () => {
  const { s } = base();
  [[{}, null], [{ data_inicio: '2026-01-01', data_fim: D }, D]].forEach(([f, data]) => {
    const r = rel(s, 'custos_pasto', f);
    const t = ok(s, 'financeiro.custosAnimal', Object.assign({ visao: 'PASTOS', de: '2026-01-01' }, data ? { data } : {}));
    t.pastos.forEach((p) => {
      const ls = r.linhas.filter((l) => l.chave.indexOf(p.pasture_id + '|') === 0);
      assert.ok(ls.length >= 1, p.nome);
      assert.deepEqual([ls[0].valores.area_ha, ls[0].valores.animais_dia], [p.area_hectares, p.animais_dia], p.nome);
      p.contas.forEach((c) => {
        const l = ls.find((x) => x.chave === p.pasture_id + '|' + c.conta_id).valores;
        assert.deepEqual([l.valor, l.alocado, l.nao_alocado, l.custo_ha, l.custo_animal_dia], [c.valor, c.alocado, c.nao_alocado, c.custo_ha, c.custo_animal_dia], p.nome + ' ' + c.nome);
      });
    });
    const tt = tot(r);
    assert.deepEqual([tt.valor, tt.alocado, tt.nao_alocado, tt.area_ha, tt.animais_dia, tt.custo_ha, tt.custo_animal_dia], [t.total.custo, t.total.alocado, t.total.nao_alocado, t.total.area_hectares, t.total.animais_dia, t.total.custo_ha, t.total.custo_animal_dia], JSON.stringify(f));
  });
});

// ------------------------------------------------------------------ 16. Fluxo financeiro ----
test('relatório 16, Fluxo financeiro: mês a mês o recebido, o pago, o a receber, o a pagar, os vencidos, o líquido, o acumulado e o saldo (só com o saldo inicial); o zero no fluxo é informação', () => {
  const { s, m } = base();
  const r = rel(s, 'fluxo_financeiro');
  const cols = ['mes', 'recebido', 'pago', 'a_receber', 'a_pagar', 'vencido_receber', 'vencido_pagar', 'liquido', 'acumulado', 'saldo'];
  // Maio: as duas compras em aberto, vencidas (R$ 6.300,00 + R$ 2.600,00); junho: a cerca paga em 30/06; julho: a venda recebida
  // em 31/07 (R$ 3.400,00) com o Funrural retido quitado junto (R$ 51,00). Saldo: R$ 1.000,00 de 01/01 + o realizado até o fim do mês.
  assert.deepEqual(vals(r, cols), [
    ['jan/2026', 0, 0, 0, 0, 0, 0, 0, 0, 100000],
    ['fev/2026', 0, 0, 0, 0, 0, 0, 0, 0, 100000],
    ['mar/2026', 0, 0, 0, 0, 0, 0, 0, 0, 100000],
    ['abr/2026', 0, 0, 0, 0, 0, 0, 0, 0, 100000],
    ['mai/2026', 0, 0, 0, 0, 0, 890000, 0, 0, 100000],
    ['jun/2026', 0, 10000, 0, 0, 0, 0, -10000, -10000, 90000],
    ['jul/2026', 340000, 5100, 0, 0, 0, 0, 334900, 324900, 424900],
    ['ago/2026', 0, 0, 0, 0, 0, 0, 0, 324900, 424900],
    ['set/2026', 0, 0, 0, 0, 0, 0, 0, 324900, 424900],
    ['out/2026', 0, 0, 0, 0, 0, 0, 0, 324900, 424900],
    ['nov/2026', 0, 0, 0, 0, 0, 0, 0, 324900, 424900],
  ], 'o último mês termina em hoje: o saldo é o de hoje (o da tela projeta até o fim do mês)');
  assert.deepEqual(tot(r), { recebido: 340000, pago: 15100, a_receber: 0, a_pagar: 0, vencido_receber: 0, vencido_pagar: 890000, liquido: 324900, saldo: 424900 });
  // Em D (15/06): a cerca ainda não paga; a venda nem existia; o saldo de 15/06.
  const emD = rel(s, 'fluxo_financeiro', { data_inicio: '2026-01-01', data_fim: D });
  assert.deepEqual(vals(emD, cols).slice(4), [['mai/2026', 0, 0, 0, 0, 0, 890000, 0, 0, 100000], ['jun/2026', 0, 0, 0, 0, 0, 0, 0, 0, 100000]]);
  assert.equal(tot(emD).saldo, 100000);
  // O período começando em junho: os vencidos de antes (as compras de maio) no aviso.
  const jun = rel(s, 'fluxo_financeiro', { data_inicio: '2026-06-01', data_fim: '2026-07-31' });
  assert.deepEqual([col(jun, 'mes'), tot(jun).vencido_pagar], [['jun/2026', 'jul/2026'], 0]);
  assert.equal(jun.avisos.find((a) => a.codigo === 'VENCIDOS_ANTES').mensagem, 'Em aberto em 31/07/2026 e vencido antes do período: R$ 0,00 a receber e R$ 8.900,00 a pagar.');
  // A propriedade no filtro: o movimento dela pela propriedade do lançamento (o Sítio Novo: a compra 1 e a cerca do Pasto C, paga em
  // 30/06, que fica na propriedade do pasto — CONTRATOS, 84.1; antes ia para a principal), o saldo da fazenda inteira fica vazio.
  const sitio = rel(s, 'fluxo_financeiro', { property_id: m.sitio });
  assert.deepEqual([tot(sitio).pago, tot(sitio).vencido_pagar, tot(sitio).recebido, tot(sitio).saldo, motTot(sitio).saldo], [10000, 630000, 0, null, 'FILTRO_NAO_APLICAVEL']);
  assert.ok(sitio.linhas.every((l) => l.valores.saldo === null && l.motivos.saldo === 'FILTRO_NAO_APLICAVEL'));
});

test('relatório 16: sem o saldo inicial informado, o saldo é vazio (SEM_SALDO_INICIAL) e o movimento continua', () => {
  const s = S.sistema();
  R.massaRelatorios(s);
  const r = rel(s, 'fluxo_financeiro');
  assert.ok(r.linhas.every((l) => l.valores.saldo === null && l.motivos.saldo === 'SEM_SALDO_INICIAL'));
  assert.deepEqual([tot(r).pago, tot(r).saldo, motTot(r).saldo], [10000, null, 'SEM_SALDO_INICIAL']);
  assert.ok(r.avisos.some((a) => a.codigo === 'SEM_SALDO_INICIAL'));
});

test('relatório 16 × a tela do fluxo de caixa (financeiro.fluxoCaixa, por mês): os meses passados são os da tela; o saldo no fim do período é o da tela na data', () => {
  const { s } = base();
  [[{}, '2026-01-01', HOJE], [{ data_inicio: '2026-03-01', data_fim: '2026-08-31' }, '2026-03-01', '2026-08-31']].forEach(([f, de, ate]) => {
    const r = rel(s, 'fluxo_financeiro', f);
    const t = ok(s, 'financeiro.fluxoCaixa', { data: ate, de, ate, agrupar: 'MES' });
    assert.equal(r.linhas.length, t.periodos.length);
    t.periodos.forEach((p, i) => {
      const l = r.linhas[i].valores;
      assert.deepEqual([l.mes, l.recebido, l.pago, l.a_receber, l.a_pagar, l.vencido_receber, l.vencido_pagar, l.liquido, l.acumulado],
        [p.rotulo, p.realizado.entradas, p.realizado.saidas, p.previsto.entradas, p.previsto.saidas, p.vencidos.a_receber, p.vencidos.a_pagar, p.liquido, p.acumulado], p.rotulo);
      if (p.fim < ate) assert.equal(l.saldo, p.saldo_fim, p.rotulo + ': o saldo no fim do mês');
    });
    assert.equal(tot(r).saldo, t.saldo.valor, 'o saldo na data');
  });
});

test('relatório 16 × a conciliação (financeiro.conciliacao, a visão do caixa do 07, 2.1): o recebido e o pago de cada mês são o caixa do mês da conciliação; no período, o caixa acumulado; o saldo é o saldo inicial mais o caixa acumulado — hoje e em datas passadas', () => {
  const { s } = base();
  [HOJE, '2026-07-31', D].forEach((ate) => {
    const r = rel(s, 'fluxo_financeiro', { data_inicio: '2026-01-01', data_fim: ate });
    const c = ok(s, 'financeiro.conciliacao', { ate });
    assert.ok(c.meses.length > 0, ate + ': a conciliação tem meses');
    // Cada mês da conciliação (do primeiro fato financeiro até a data) é um mês do relatório, com o mesmo caixa realizado.
    c.meses.forEach((x) => {
      const l = r.linhas.find((y) => y.chave === x.mes + '-01');
      assert.ok(l, ate + ': o mês ' + x.mes + ' no relatório');
      assert.deepEqual([l.valores.recebido, l.valores.pago], [x.caixa.entradas, x.caixa.saidas], ate + ', ' + x.mes + ': o caixa do mês');
    });
    // Os meses antes do primeiro fato financeiro: sem movimento (o zero é informação, não falta de dado).
    r.linhas.filter((l) => !c.meses.some((x) => x.mes + '-01' === l.chave)).forEach((l) => assert.deepEqual([l.valores.recebido, l.valores.pago], [0, 0], ate + ', ' + l.valores.mes));
    assert.deepEqual([tot(r).recebido, tot(r).pago], [c.periodo.caixa.entradas, c.periodo.caixa.saidas], ate + ': o caixa acumulado');
    // O saldo inicial de R$ 1.000,00 é de 01/01/2026, antes do primeiro fato: o saldo em D = o saldo inicial + o caixa acumulado.
    assert.equal(tot(r).saldo, 100000 + c.periodo.caixa.liquido, ate + ': o saldo');
  });
});

// ------------------------------------------------------------------ 17. Patrimônio pecuário ----
test('relatório 17, Patrimônio pecuário: por categoria (ou por pasto) as cabeças, o peso, o valor estimado com a cobertura, o custo e o negociado; o total com a cobertura; os motivos SEM_VALOR_DE_REFERENCIA, SEM_PESO e ANTERIOR_AO_MARCO_ZERO', () => {
  const { s, m } = base();
  const r = rel(s, 'patrimonio');
  // Preço de R$ 15,00 por kg vivo: o touro (700 kg) R$ 10.500,00; as vacas (465 + 420) R$ 13.275,00; a 401 (32) R$ 480,00; os
  // garrotes 501 e 502 (310 + 305) R$ 9.225,00. Sem peso (a cria da 102, a 301 e a 601): sem valor (SEM_PESO), fora da soma.
  assert.deepEqual(vals(r, ['grupo', 'cabecas', 'peso_kg', 'estimado', 'cobertura_pct', 'custo', 'negociado']), [
    ['Touro', 1, 700, 1050000, 100, null, 0],
    ['Vaca', 2, 885, 1327500, 100, null, 0],
    ['Bezerro', 1, null, null, 0, 0, 0],
    ['Bezerra', 1, 32, 48000, 100, 0, 0],
    ['Garrote', 2, 615, 922500, 100, 630000, 340000],
    ['Novilha (12 a 24 meses)', 1, null, null, 0, null, 0],
    ['Novilha (24 meses ou mais)', 1, null, null, 0, 260000, 0],
  ], 'o negociado do garrote: a venda da 201 (garrote no dia da venda)');
  assert.deepEqual(r.linhas.find((l) => l.valores.grupo === 'Bezerro').motivos, { peso_kg: 'SEM_VALOR_DE_REFERENCIA', estimado: 'SEM_PESO' });
  assert.deepEqual(r.linhas.find((l) => l.valores.grupo === 'Touro').motivos, { custo: 'SEM_AQUISICAO' });
  assert.deepEqual(tot(r), { cabecas: 9, peso_kg: 2232, estimado: 3348000, cobertura_pct: 66.7, custo: 890000, negociado: 340000 });
  assert.equal(r.avisos.find((a) => a.codigo === 'COBERTURA').mensagem, 'Valor estimado: 6 de 9 cabeças valoradas (66,7%): 6 pela tabela; 3 com pesagem recente; 3 com peso estimado; 3 sem peso para o preço por kg ou por arroba.');
  assert.equal(r.avisos.find((a) => a.codigo === 'PERIODO_NEGOCIADO').mensagem, 'Negociado: as vendas de 01/01/2026 a 13/11/2026.');
  // Por pasto.
  const pastos = rel(s, 'patrimonio', { agrupar: 'PASTO' });
  assert.deepEqual(vals(pastos, ['grupo', 'cabecas', 'peso_kg', 'estimado', 'cobertura_pct', 'custo', 'negociado']), [
    ['Pasto A', 6, 1617, 2425500, 66.7, 260000, 0], ['Pasto B', 1, null, null, 0, null, 340000], ['Pasto C', 2, 615, 922500, 100, 630000, 0],
  ], 'o negociado pelo pasto do animal no dia da venda');
  assert.deepEqual(tot(pastos), tot(r), 'o total não depende do agrupamento');
  // Em 15/04 (antes das compras): os pesos daquela data (as vacas 440 + 420; os garrotes 201 com 290 e 202 com 262).
  const abr = rel(s, 'patrimonio', { data: '2026-04-15' });
  assert.deepEqual(vals(abr, ['grupo', 'cabecas', 'peso_kg', 'estimado']), [['Touro', 1, 700, 1050000], ['Vaca', 2, 860, 1290000], ['Bezerro', 1, null, null], ['Bezerra', 1, 32, 48000], ['Garrote', 2, 552, 828000], ['Novilha (12 a 24 meses)', 1, null, null]]);
  assert.deepEqual([tot(abr).cabecas, tot(abr).peso_kg, tot(abr).estimado, tot(abr).cobertura_pct, tot(abr).custo, tot(abr).negociado], [8, 2144, 3216000, 75, 0, 0], 'o custo: só os dois nascidos (zero de verdade), com o aviso dos sem custo');
  // Antes do marco zero: sem dado.
  assert.equal(rel(s, 'patrimonio', { data: '2025-12-31' }).motivo, 'ANTERIOR_AO_MARCO_ZERO');
  // O filtro de propriedade: só o Sítio Novo.
  assert.deepEqual(tot(rel(s, 'patrimonio', { property_id: m.sitio })), { cabecas: 2, peso_kg: 615, estimado: 922500, cobertura_pct: 100, custo: 630000, negociado: 0 });
});

// Revisão da Fase 5, rodada 1, achado 6 (CONTRATOS, seção 83): o motivo do vazio é SEM_PRECO_DE_REFERENCIA ("sem preço de
// referência na data"); era SEM_VALOR_DE_REFERENCIA, cujo texto no catálogo fala da pesagem — expectativa mudada de propósito.
test('relatório 17: sem preço de referência, o valor estimado é vazio (SEM_PRECO_DE_REFERENCIA) e a cobertura, 0% — nunca R$ 0,00', () => {
  const s = S.sistema();
  R.massaRelatorios(s);
  const r = rel(s, 'patrimonio');
  assert.ok(r.linhas.every((l) => l.valores.estimado === null && l.motivos.estimado === 'SEM_PRECO_DE_REFERENCIA'));
  assert.deepEqual([tot(r).estimado, motTot(r).estimado, tot(r).cobertura_pct], [null, 'SEM_PRECO_DE_REFERENCIA', 0]);
});

test('relatório 17 × a tela do patrimônio (financeiro.patrimonio): por categoria e por pasto as cabeças, as valoradas e o valor; o total, a cobertura, o custo e o negociado', () => {
  const { s } = base();
  [null, '2026-04-15', D].forEach((data) => {
    const t = ok(s, 'financeiro.patrimonio', data ? { data } : {});
    [['CATEGORIA', t.por_categoria], ['PASTO', t.por_pasto]].forEach(([agrupar, grupos]) => {
      const r = rel(s, 'patrimonio', Object.assign({ agrupar }, data ? { data } : {}));
      grupos.forEach((g) => {
        const l = r.linhas.find((x) => x.chave === (g.chave || 'SEM_' + agrupar));
        assert.ok(l, (data || 'hoje') + ' ' + agrupar + ' ' + g.nome);
        assert.deepEqual([l.valores.cabecas, l.valores.estimado, l.valores.cobertura_pct], [g.cabecas, g.valor, g.pct], (data || 'hoje') + ' ' + g.nome);
      });
      const tt = tot(r);
      assert.deepEqual([tt.estimado, tt.cobertura_pct, tt.custo, tt.negociado], [t.estimado.valor, t.cobertura.pct, t.custo.valor, t.negociado.valor], (data || 'hoje') + ' ' + agrupar);
    });
  });
});

// ------------------------------------------------------------------ viagem no tempo ----
test('viagem no tempo (CONTRATOS, seção 46) nos relatórios 10 a 17: fatos com data depois de D e cadastros novos não mudam a resposta em D; o relógio adiantado também não; hoje com e sem a data dão o mesmo', () => {
  const { s, m } = nova();
  IDS.forEach((id) => assert.deepEqual(R.oraculoTempo(s, id, {}, { D, hoje: HOJE }), [], id + ' em ' + D));
  const problemas = R.oraculoTempoDepois(s, IDS, D, (x) => {
    const c = (rota, dados, k) => R.cmd(x, rota, dados, 'tv17-' + k);
    const pe = c('pasto.salvar', { campos: { property_id: m.sitio, nome: 'Pasto E', posse: 'ARRENDADO', status: 'ATIVO', area_hectares: 3 } }, 'pe').pasture_id;
    c('propriedade.salvar', { campos: { nome: 'Retiro Novo', status: 'ATIVO' } }, 'prop');
    c('estacao.salvar', { campos: { nome: 'Estação 27', data_inicio: '2026-01-05', data_fim: '2026-01-06', tipo: 'MONTA_NATURAL' } }, 'est-velha');
    c('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 400000, vigencia_inicio: '2026-07-01' } }, 'preco');
    c('evento.registrar', { tipo: 'SANIDADE', subtipo: 'VACINACAO', campos: { event_date: '2026-07-20', produto_id: m.vacina, modo_dose: 'POR_CABECA', dose_referencia: 1 }, animais: [{ animal_id: m.id['501'] }, { animal_id: m.id['502'] }] }, 'vac');
    c('evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-09-15', causa: 'RAIO' }, animais: [{ animal_id: m.id['601'] }] }, 'morte');
    c('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-09-20', pasto_origem_id: m.pc, pasto_destino_id: pe }, animais: [{ animal_id: m.id['501'] }] }, 'transf');
    c('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-10-10', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: m.id['502'], peso: 340 }, { animal_id: m.id['900'], peso: 710 }] }, 'pes');
    const conta = x.tabela('PLANO_CONTAS').find((k) => k.codigo === 'MANUTENCAO_PASTOS').conta_id;
    c('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-08-05', conta_id: conta, valor: 4000, pasture_id: S.PASTOS.A, descricao: 'Adubo' }, parcelas: [{ data_vencimento: '2026-08-05', pago_em: '2026-08-05' }] }, 'lf');
    // O re-rateio da cerca de junho depois de D, e a baixa das compras de maio depois de D.
    c('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-08-10', financial_id: m.ev.finLf, criterio: 'PESO_VIVO', escopo_tipo: 'PASTO', pasture_id: m.pc, justificativa_rateio: 'Pelo peso' } }, 'rr');
    const compra = x.tabela('FINANCEIRO').filter((f) => f.event_id === m.ev.c1.event_id).map((f) => f.financial_id);
    c('parcela.baixar', { data_pagamento: '2026-08-20', forma_pagamento: 'PIX', itens: x.tabela('PARCELAS').filter((p) => compra.includes(p.financial_id)).map((p) => ({ parcela_id: p.parcela_id })) }, 'baixa');
  });
  assert.deepEqual(problemas, []);
  // E hoje os fatos aparecem (o oráculo não é cego): a morte da 601, a vacina dos garrotes e a baixa da compra.
  assert.equal(tot(rel(s, 'mortalidade')).mortes, 2);
  assert.equal(tot(rel(s, 'sanitario')).aplicacoes, 6);
  assert.equal(tot(rel(s, 'fluxo_financeiro')).pago, 15100 + 630000 + 4000);
});

test('o rateio que vale na data e o período fechado (relatórios 14, 15 e 16): o re-rateio depois do fechamento muda só dali em diante; o rateio retroativo no mês fechado pede PERIODO_BLOQUEADO e, recusado, nada muda', () => {
  const { s, m } = nova();
  const P = { data_inicio: '2026-01-01', data_fim: '2026-06-30' };
  const P7 = { data_inicio: '2026-01-01', data_fim: '2026-07-31' };
  const ids = ['custos_animal', 'custos_pasto', 'fluxo_financeiro'];
  R.cmd(s, 'financeiro.fechamento', { acao: 'FECHAR', mes: '2026-06', justificativa: 'Conferido com o extrato' }, 'fx-fechar');
  const antes = Object.fromEntries(ids.map((id) => [id, R.inteira(s, id, P)]));
  const antes7 = R.inteira(s, 'custos_animal', P7);
  // Em 30/06 a cerca de junho (rateada só em 02/07) é inteira não alocada; em 31/07, por cabeça: R$ 50,00 a cada garrote.
  assert.deepEqual([tot(rel(s, 'custos_animal', P)).custeio_nao_alocado, tot(rel(s, 'custos_pasto', P)).nao_alocado], [10000, 10000]);
  const g7 = rel(s, 'custos_animal', P7);
  assert.deepEqual(['501', '502'].map((b) => g7.linhas.find((l) => l.valores.animal === b).valores.custeio), [5000, 5000]);
  // O rateio retroativo dentro do mês fechado: pede PERIODO_BLOQUEADO; sem aceitar, nada é gravado.
  const retro = tentar(s, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-06-20', financial_id: m.ev.finLf, criterio: 'PESO_VIVO', escopo_tipo: 'PASTO', pasture_id: m.pc, justificativa_rateio: 'Pelo peso' } }, 'fx-retro');
  assert.equal(retro.ok, false);
  assert.ok(JSON.stringify(retro.error).includes('PERIODO_BLOQUEADO'), JSON.stringify(retro.error));
  ids.forEach((id) => assert.equal(R.inteira(s, id, P), antes[id], id + ': o mês fechado não muda com o pedido recusado'));
  // O re-rateio depois do fechamento (10/08, pelo peso vivo): junho e julho iguais; hoje, a cerca pelo peso (310 × 305 kg).
  R.cmd(s, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-08-10', financial_id: m.ev.finLf, criterio: 'PESO_VIVO', escopo_tipo: 'PASTO', pasture_id: m.pc, justificativa_rateio: 'Pelo peso' } }, 'fx-rr');
  ids.forEach((id) => assert.equal(R.inteira(s, id, P), antes[id], id + ': o período até o fechamento não muda'));
  assert.equal(R.inteira(s, 'custos_animal', P7), antes7, 'em 31/07 vale o rateio de 02/07 (por cabeça)');
  const hoje = rel(s, 'custos_animal');
  assert.deepEqual(['501', '502'].map((b) => hoje.linhas.find((l) => l.valores.animal === b).valores.custeio), [5041, 4959]);
  assert.equal(hoje.linhas.find((l) => l.valores.animal === '501').valores.criterios, 'Compra de animais: pelo peso vivo; Frete e despesas de compra: pelo peso vivo; Manutenção de pastos: pelo peso vivo');
  assert.deepEqual([tot(hoje).custeio_nao_alocado, tot(rel(s, 'custos_pasto')).alocado], [0, 10000]);
});

test('fato retroativo (data antes de D, registrado depois) muda só o que a regra manda: a vacinação de março muda o histórico sanitário, os custos por animal, o fluxo e o aviso do custeio sem pasto dos custos por pasto; o desempenho, a reprodução, a mortalidade e o patrimônio ficam iguais', () => {
  const { s, m } = nova();
  const defs = R.catalogo(s).relatorios;
  const comD = (id) => (defs.find((r) => r.id === id).datado === 'D' ? { data: D } : { data_inicio: '2026-01-01', data_fim: D });
  const antes = Object.fromEntries(IDS.map((id) => [id, R.inteira(s, id, comD(id))]));
  const conta = s.tabela('PLANO_CONTAS').find((c) => c.codigo === 'VACINAS').conta_id;
  R.cmd(s, 'evento.registrar', { tipo: 'SANIDADE', subtipo: 'VACINACAO', campos: { event_date: '2026-03-10', nome_produto: 'Vacina Clostridiose', modo_dose: 'POR_CABECA', dose_referencia: 2, unidade_dose: 'mL', custo_valor: 1200, custo_conta_id: conta }, animais: [{ animal_id: m.id['201'] }, { animal_id: m.id['202'] }] }, 'retro-vac');
  assert.deepEqual(IDS.filter((id) => R.inteira(s, id, comD(id)) !== antes[id]), ['sanitario', 'custos_animal', 'custos_pasto', 'fluxo_financeiro']);
  const cp = rel(s, 'custos_pasto', comD('custos_pasto'));
  assert.deepEqual([tot(cp).valor, cp.avisos.find((a) => a.codigo === 'SEM_PASTO').mensagem], [5005, 'R$ 21,00 de custeio do período sem pasto no lançamento: fica fora deste relatório.'], 'nos pastos, só o aviso muda (a vacina não tem pasto)');
  const san = rel(s, 'sanitario', comD('sanitario'));
  assert.deepEqual(vals(san, ['data', 'animal', 'produto', 'custo']).slice(0, 2), [['2026-03-10', '201', 'Vacina Clostridiose', 600], ['2026-03-10', '202', 'Vacina Clostridiose', 600]]);
  assert.equal(tot(rel(s, 'custos_animal', comD('custos_animal'))).sanitario, 900 + 1200);
});

// ------------------------------------------------------------------ oráculos genéricos ----
test('os oráculos de tests/apoio-relatorios.js (totais, paginação, pureza e orçamento, CSV, exportação, tempo) em cada relatório de 10 a 17, sem filtro e com filtros, hoje e numa data passada', () => {
  const { s, m } = base();
  const casos = [
    ['desempenho_pasto', {}], ['desempenho_pasto', { sexo: 'M', data_inicio: '2026-03-01', data_fim: '2026-07-31' }], ['desempenho_pasto', { property_id: m.sitio }],
    ['sanitario', {}], ['sanitario', { pasture_id: S.PASTOS.A }], ['sanitario', { animal_id: m.id['501'] }],
    ['reproducao', { data_inicio: '2026-01-01' }], ['reproducao', { estacao_id: m.est }],
    ['mortalidade', { data_inicio: '2026-01-01' }], ['mortalidade', { pasture_id: S.PASTOS.B, data_inicio: '2026-01-01' }], ['mortalidade', {}],
    ['custos_animal', {}], ['custos_animal', { pasture_id: m.pc }], ['custos_animal', { data_inicio: '2026-03-01', data_fim: '2026-09-30' }],
    ['custos_pasto', {}], ['custos_pasto', { property_id: m.sitio }],
    ['fluxo_financeiro', {}], ['fluxo_financeiro', { property_id: m.sitio }], ['fluxo_financeiro', { data_inicio: '2026-05-01', data_fim: '2026-08-31' }],
    ['patrimonio', {}], ['patrimonio', { agrupar: 'PASTO' }], ['patrimonio', { data: '2026-04-15', sexo: 'F' }],
  ];
  casos.forEach(([id, filtros]) => {
    const r = R.todosOsOraculos(s, id, filtros, { tamanhos: [1, 2, 3], D });
    R.semProblemas(r, id + ' ' + JSON.stringify(filtros));
  });
  // A safra: o relatório 12 com duas estações e os subtotais.
  const sf = baseSafra();
  [{ data_inicio: '2026-01-01', data_fim: '2027-06-01' }, { estacao_id: sf.e1 }].forEach((f) => R.semProblemas(R.todosOsOraculos(sf.s, 'reproducao', f, { tamanhos: [1, 4, 7], D: '2026-12-31' }), 'safra ' + JSON.stringify(f)));
});

// ------------------------------------------------------------------ a fonte declarada ----
test('a fonte declarada de cada relatório de 10 a 17 nomeia funções de domínio que existem (o catálogo não descreve uma conta que o código não faz)', () => {
  const s = S.sistema();
  const G = s.G;
  const defs = S.js(G.ReportCatalog.listar()).filter((r) => IDS.includes(r.id));
  assert.deepEqual(defs.map((r) => r.id), IDS);
  defs.forEach((r) => {
    const nomes = [...r.fonte.matchAll(/\b([A-Z][A-Za-z]+)\.([a-z][A-Za-z_]*)\b/g)].map((x) => [x[1], x[2]]);
    assert.ok(nomes.length > 0, r.id + ': a fonte nomeia a função de domínio');
    nomes.forEach(([obj, fn]) => assert.equal(typeof (G[obj] && G[obj][fn]), 'function', r.id + ': ' + obj + '.' + fn + ' não existe'));
  });
});
