'use strict';
/**
 * Fase 4, conserto da revisão (rodada 4; CONTRATOS, seção 67): os achados do rateio — o trecho da composição gravada que não cai em
 * passagem nenhuma do animal em D (a volta estornada, corrigida para depois do período ou ainda não acontecida em D) é custeio não
 * alocado de D, nunca a parte da passagem encerrada antes dele; a composição gravada que difere da refeita hoje (mexida à mão com a
 * mesma soma, ou velha depois de duas correções que mantêm os dias totais) deixa o rateio desatualizado, com o alerta; a trava compara
 * as contas das passagens encerradas no período fechado, qualquer que seja a data do registro; o re-rateio datado antes do rateio que
 * ele substitui é recusado. Cada teste é o caminho do achado, escrito antes do conserto, pela api(), com a integridade, a projeção e a
 * identidade das três visões conferidas depois de cada comando aceito.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20 });
const passagensDe = (s, id, D) => s.consulta('financeiro.custosAnimal', { data: D, situacao: 'TODOS' }).itens.filter((x) => x.animal_id === id)
  .sort((a, b) => (a.entrada.data < b.entrada.data ? -1 : 1))
  .map((x) => ({ entrada: x.entrada.data, saida: x.saida ? x.saida.data : null, alimentacao: x.alimentacao, resultado: x.resultado.valor }));
const pastoB = (s, de, ate, D) => s.consulta('financeiro.custosAnimal', { visao: 'PASTOS', de, data: D }).pastos.find((p) => p.pasture_id === S.PASTOS.B);

/**
 * A1 e A2 comprados no Pasto B (arrendado) em 01/05/2027; A1 vendido em 10/06 e de volta ao Pasto B em 20/07 (OUTRA_ENTRADA). O
 * arrendamento de junho e julho (R$ 1.220,00) é lançado e rateado pelos dias no Pasto B em `dataRateio` (o relógio em `hojeRateio`).
 * A composição de A1: [[01/06, 9], [20/07, 12]] — R$ 312,44, com R$ 133,90 na passagem vendida e R$ 178,54 na da volta.
 */
function voltaERateio(o) {
  const op = o || {};
  const s = C.montar('2027-05-01');
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz, area_hectares: 20 }, justificativa: 'Arrendado' });
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigo', tipos: 'COMPRADOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.B, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 600000 }, animais: [g('A1'), g('A2')], parcelas: [{ data_vencimento: '2027-05-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.hoje('2027-06-10');
  const venda = s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-10', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: id.A1 }], parcelas: [{ data_vencimento: '2027-06-10' }] });
  s.hoje('2027-07-20');
  const volta = s.ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-07-20', description: 'Voltou do comprador' }, animais: [{ animal_id: id.A1, pasto_destino_id: S.PASTOS.B }] }, C.TODOS);
  s.hoje(op.hojeRateio || '2027-08-01');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 122000, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2027-06-01', competencia_fim: '2027-07-31', descricao: 'Arrendamento jun-jul' }, parcelas: [{ data_vencimento: '2027-06-05', pago_em: '2027-06-05' }] });
  const F = s.finDo(l.event_id)[0].financial_id;
  const rat = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: op.dataRateio || '2027-08-01', financial_id: F } });
  const compDe = () => { const ev = s.tabela('EVENTOS').find((e) => e.event_id === rat.event_id); const pj = typeof ev.payload_json === 'string' ? JSON.parse(ev.payload_json) : ev.payload_json; return pj.composicao_dias; };
  return { s, id, F, venda, volta, rat, compDe };
}
const fecharJunho = (s) => s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2027-06', justificativa: 'Conferido com o extrato' }, C.TODOS.concat(['PERIODO_BLOQUEADO']));

// ------------------------------------------------------------------ achado 1 ----
test('achado 1, o estorno da volta com junho fechado: o trecho de 20/07 fica sem passagem e é custeio não alocado; a passagem vendida continua com os 9 dias dela (R$ 133,90) e o resultado da venda não muda', () => {
  const k = voltaERateio();
  const { s, id } = k;
  assert.deepEqual(k.compDe().animais[id.A1], [['2027-06-01', 9], ['2027-07-20', 12]], 'a composição de A1');
  const antes = passagensDe(s, id.A1, '2027-08-01');
  assert.deepEqual(antes.map((x) => [x.alimentacao, x.resultado]), [[13390, 86610], [17854, null]], 'R$ 133,90 na vendida, R$ 178,54 na da volta');
  fecharJunho(s);
  s.hoje('2027-08-05');
  const r = s.api('evento.estornar', { event_id: k.volta.event_id, justificativa: 'Não voltou: lançado por engano' }, []);
  assert.equal(r.ok, true, 'o estorno de um registro de julho não mexe no fechado: ' + String(JSON.stringify(r.error)).slice(0, 600));
  C.semErro(s, 'estorno da volta');
  const depois = passagensDe(s, id.A1, '2027-08-05');
  assert.deepEqual(depois.map((x) => [x.entrada, x.saida, x.alimentacao, x.resultado]), [['2027-05-01', '2027-06-10', 13390, 86610]], 'a passagem vendida não recebe o aluguel de 20/07 a 31/07, dias em que A1 não estava na fazenda');
  const p = pastoB(s, '2027-06-01', '2027-07-31', '2027-08-05');
  assert.equal(p.nao_alocado, 17854, 'o trecho sem passagem é custeio não alocado do Pasto B');
  assert.equal(p.alocado + p.nao_alocado, p.custo, 'nenhum centavo criado nem perdido');
  const al = s.consulta('alerta.listar', {}).alertas.filter((a) => a.codigo === 'RATEIO_DESATUALIZADO');
  assert.equal(al.length, 1, 'o rateio fica desatualizado (A1 tem 9 dias hoje), com o alerta');
});

test('achado 1, a volta corrigida para depois do período (05/08) com junho fechado: o trecho de 20/07 não cai na passagem nova (que começa depois dele) nem na vendida; é não alocado', () => {
  const k = voltaERateio();
  const { s, id } = k;
  fecharJunho(s);
  s.hoje('2027-08-06');
  const r = s.api('evento.corrigir', { event_id: k.volta.event_id, justificativa: 'Voltou em agosto', mudanca: { campos: { event_date: '2027-08-05' } } }, C.TODOS);
  assert.equal(r.ok, true, String(JSON.stringify(r.error)).slice(0, 600));
  C.semErro(s, 'correção da volta');
  const depois = passagensDe(s, id.A1, '2027-08-06');
  assert.deepEqual(depois.map((x) => [x.entrada, x.alimentacao]), [['2027-05-01', 13390], ['2027-08-05', 0]], 'a vendida fica com os 9 dias; a nova, de 05/08, não recebe os dias de julho');
  assert.equal(depois[0].resultado, 86610, 'o resultado da venda de junho não muda');
  assert.equal(pastoB(s, '2027-06-01', '2027-07-31', '2027-08-06').nao_alocado, 17854);
});

test('achado 1, a trava: o rateio por dias gravado antes da composição (os dias contados como em D) muda a passagem vendida no estorno da volta; com junho fechado, o estorno de julho pede PERIODO_BLOQUEADO', () => {
  const k = voltaERateio();
  const { s, id } = k;
  // O rateio gravado antes da composição (a regra da rodada 2: os dias recontados em D).
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === k.rat.event_id);
  const pj = typeof ev.payload_json === 'string' ? JSON.parse(ev.payload_json) : JSON.parse(JSON.stringify(ev.payload_json));
  delete pj.composicao_dias;
  s.editar('EVENTOS', ev.event_id, 'payload_json', JSON.stringify(pj));
  C.semErro(s, 'o rateio antigo');
  assert.deepEqual(passagensDe(s, id.A1, '2027-08-01').map((x) => x.alimentacao), [13390, 17854], 'pelos dias recontados, a mesma parte');
  fecharJunho(s);
  s.hoje('2027-08-05');
  const r = s.api('evento.estornar', { event_id: k.volta.event_id, justificativa: 'Não voltou' }, []);
  assert.equal(r.ok, false, 'o estorno muda o custo e o resultado de quem saiu em junho (fechado): pede o aviso');
  const d = (r.error.details || []).find((x) => x.codigo === 'PERIODO_BLOQUEADO');
  assert.ok(d, JSON.stringify(r.error).slice(0, 600));
  assert.match(d.mensagem, /saiu do rebanho em 10\/06\/2027/);
  assert.deepEqual(passagensDe(s, id.A1, '2027-08-05').map((x) => x.alimentacao), [13390, 17854], 'nada mudou');
  const ok = s.api('evento.estornar', { event_id: k.volta.event_id, justificativa: 'Não voltou', justificativa_aviso: 'Conferido: o aluguel de julho não é dele' }, C.TODOS.concat(['PERIODO_BLOQUEADO']));
  assert.equal(ok.ok, true, String(JSON.stringify(ok.error)).slice(0, 600));
  C.semErro(s, 'estorno com o aviso');
});

// ------------------------------------------------------------------ achado 7 ----
test('achado 7, o rateio datado dentro do período (01/07): numa data antes da volta, o trecho de 20/07 (que em D ainda não aconteceu) é não alocado; a passagem vendida tem só os 9 dias dela em toda data', () => {
  const k = voltaERateio({ dataRateio: '2027-07-01', hojeRateio: '2027-08-05' });
  const { s, id } = k;
  assert.deepEqual(k.compDe().animais[id.A1], [['2027-06-01', 9], ['2027-07-20', 12]]);
  ['2027-07-01', '2027-07-10', '2027-07-19'].forEach((D) => {
    const ps = passagensDe(s, id.A1, D);
    assert.deepEqual(ps.map((x) => [x.entrada, x.alimentacao, x.resultado]), [['2027-05-01', 13390, 86610]], 'em ' + D + ': a vendida com os 9 dias');
    const p = pastoB(s, '2027-06-01', D, D);
    const custoD = s.consulta('financeiro.custosAnimal', { visao: 'PASTOS', de: '2027-06-01', data: D });
    assert.equal(p.alocado + p.nao_alocado, p.custo, 'em ' + D + ': alocado + não alocado = custo');
    assert.ok(p.nao_alocado > 0, 'em ' + D + ': o trecho de 20/07 é não alocado');
    assert.ok(custoD.custeio_nao_alocado.valor > 0);
  });
  ['2027-07-20', '2027-08-05'].forEach((D) => {
    assert.deepEqual(passagensDe(s, id.A1, D).map((x) => [x.entrada, x.alimentacao]), [['2027-05-01', 13390], ['2027-07-20', 17854]], 'em ' + D + ': cada passagem com os dias dela');
  });
  // A conciliação e o demonstrativo pedidos em 10/07 fecham (o não alocado é a soma do que não foi a animal nenhum).
  const res = s.consulta('financeiro.resultado', { de: '2027-06-01', ate: '2027-07-10' });
  assert.equal(res.fecha, true, JSON.stringify(res.problemas));
});

// ------------------------------------------------------------------ achados 2 e 3 ----
test('achado 2: a composição gravada mexida à mão com a mesma soma (9 + 12 → 20 + 1) deixa o rateio desatualizado: o alerta RATEIO_DESATUALIZADO e o BASE_RATEIO da verificação acendem', () => {
  const k = voltaERateio();
  const { s, id } = k;
  assert.equal(s.consulta('alerta.listar', {}).alertas.filter((a) => a.codigo === 'RATEIO_DESATUALIZADO').length, 0, 'recém-rateado: em dia');
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === k.rat.event_id);
  const pj = typeof ev.payload_json === 'string' ? JSON.parse(ev.payload_json) : JSON.parse(JSON.stringify(ev.payload_json));
  pj.composicao_dias.animais[id.A1] = [['2027-06-01', 20], ['2027-07-20', 1]];
  s.editar('EVENTOS', ev.event_id, 'payload_json', JSON.stringify(pj));
  const al = s.consulta('alerta.listar', {}).alertas.filter((a) => a.codigo === 'RATEIO_DESATUALIZADO');
  assert.equal(al.length, 1, 'a composição gravada não é a de hoje: o rateio está desatualizado');
  const base = s.integridade().achados.filter((a) => a.codigo === 'BASE_RATEIO');
  assert.equal(base.length, 1, 'a verificação diz');
  assert.match(base[0].mensagem, /os dias de cada passagem mudaram/);
  const det = s.consulta('financeiro.lancamento', { financial_id: k.F });
  const rd = (det.rateios || []).find((x) => x.event_id === k.rat.event_id) || det.rateio || {};
  assert.equal(rd.desatualizado === true || (det.rateio_atual && det.rateio_atual.desatualizado === true) || JSON.stringify(det).includes('"desatualizado":true'), true, 'o detalhe do lançamento diz que o rateio está desatualizado');
});

test('achado 3: as duas datas corrigidas pelo mesmo número de dias (a venda para 13/06 e a volta para 23/07) mantêm os 21 dias de A1, mas mudam os trechos: o rateio fica desatualizado, com o alerta', () => {
  const k = voltaERateio();
  const { s, id } = k;
  s.hoje('2027-08-02');
  s.ok('evento.corrigir', { event_id: k.venda.event_id, justificativa: 'A data da venda', mudanca: { campos: { event_date: '2027-06-13' } } }, C.TODOS);
  const volta = s.tabela('EVENTOS').filter((e) => e.event_type === 'OUTRA_ENTRADA' && e.status === 'ATIVO').find((e) => s.tabela('EVENTO_ANIMAIS').some((l) => l.event_id === e.event_id && l.animal_id === id.A1));
  s.ok('evento.corrigir', { event_id: volta.event_id, justificativa: 'A data da volta', mudanca: { campos: { event_date: '2027-07-23' } } }, C.TODOS);
  const al = s.consulta('alerta.listar', {}).alertas.filter((a) => a.codigo === 'RATEIO_DESATUALIZADO');
  assert.equal(al.length, 1, 'os dias de cada passagem mudaram (12 + 9 hoje, 9 + 12 gravados): o rateio está desatualizado');
  // A parte gravada não muda em silêncio (o fato congelado): só um rateio novo reparte de outro jeito.
  assert.deepEqual(passagensDe(s, id.A1, '2027-08-02').map((x) => x.alimentacao), [13390, 17854]);
});

// ------------------------------------------------------------------ achado 14 ----
test('achado 14: o re-rateio registrado ou corrigido para antes (ou no dia) do rateio que ele substitui é recusado (RATEIO_SUBSTITUIDO); depois dele, aceito', () => {
  const s = C.montar('2027-03-01');
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-03-01', partner_id: s.ok('parceiro.salvar', { campos: { nome: 'F', tipos: 'FORNECEDOR' } }).partner_id, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 600000 }, animais: [g('R1'), g('R2')], parcelas: [{ data_vencimento: '2027-03-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.hoje('2027-03-02');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-03-02', conta_id: s.conta('MEDICAMENTOS'), valor: 10000, descricao: 'Remédio' }, parcelas: [{ data_vencimento: '2027-03-02' }] });
  const F = s.finDo(l.event_id)[0].financial_id;
  s.hoje('2027-03-10');
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-03-10', financial_id: F, criterio: 'CABECAS', escopo_tipo: 'PASTO', pasture_id: S.PASTOS.A, data_base: '2027-03-02' } });
  s.hoje('2027-03-20');
  const manual = (data) => ({ tipo: 'RATEIO', campos: { event_date: data, financial_id: F, criterio: 'MANUAL', escopo_tipo: 'LISTA', justificativa_rateio: 'R1 tomou mais' }, animais_rateio: [{ animal_id: id.R1, valor: 8000 }, { animal_id: id.R2, valor: 2000 }] });
  ['2027-03-04', '2027-03-10'].forEach((data) => {
    const r = s.api('evento.registrar', manual(data), C.TODOS);
    assert.equal(r.ok, false, 'o re-rateio de ' + data + ' (até o de 10/03) não valeria antes dele e apagaria o de 10/03 de toda data');
    const d = (r.error.details || []).find((x) => x.codigo === 'RATEIO_SUBSTITUIDO');
    assert.ok(d, JSON.stringify(r.error).slice(0, 600));
    assert.equal(d.campo, 'event_date');
  });
  const novo = s.ok('evento.registrar', manual('2027-03-20'));
  const cor = s.api('evento.corrigir', { event_id: novo.event_id, justificativa: 'A data', mudanca: { campos: { event_date: '2027-03-05' } } }, C.TODOS);
  assert.equal(cor.ok, false, 'a correção do re-rateio para antes do rateio que ele substitui');
  assert.ok((cor.error.details || []).some((x) => x.codigo === 'RATEIO_SUBSTITUIDO'), JSON.stringify(cor.error).slice(0, 600));
  s.ok('evento.corrigir', { event_id: novo.event_id, justificativa: 'A data', mudanca: { campos: { event_date: '2027-03-15' } } }, C.TODOS);
});
