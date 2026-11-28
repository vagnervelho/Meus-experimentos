'use strict';
/**
 * Fase 4, conserto da revisão (rodada 3; CONTRATOS, seção 66): os achados do rateio — a parte de cada passagem no rateio por dias
 * pela composição gravada no rateio (não pelos dias recontados numa data), o rateio pelo valor digitado da abertura entre quem tem
 * valor de abertura, o rateio corrigido para depois do re-rateio que o substituiu, o período do arrendamento fora da competência.
 * Cada teste é o caminho do achado, escrito antes do conserto, pela api(), com a integridade, a projeção e a identidade das três
 * visões conferidas depois de cada comando aceito.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const g = (b, v) => Object.assign({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20 }, v ? { valor_individual: v } : {});
const passagensDe = (s, id, D) => s.consulta('financeiro.custosAnimal', { data: D, situacao: 'TODOS' }).itens.filter((x) => x.animal_id === id)
  .sort((a, b) => (a.entrada.data < b.entrada.data ? -1 : 1))
  .map((x) => ({ entrada: x.entrada.data, saida: x.saida ? x.saida.data : null, alimentacao: x.alimentacao, resultado: x.resultado.valor }));

// ------------------------------------------------------------------ achado 2 ----
/**
 * A1 e A2 comprados no Pasto B (arrendado) em 01/05/2027; A1 vendido em 10/06. `voltaAntes`: A1 volta ao Pasto B em 20/07 antes do
 * rateio. Em 01/08 o arrendamento de junho e julho (R$ 1.220,00) é rateado pelos dias no Pasto B.
 */
function arrendamentoJunJul(voltaAntes, fechar) {
  const s = C.montar('2027-05-01');
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz, area_hectares: 20 }, justificativa: 'Arrendado' });
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigo', tipos: 'COMPRADOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.B, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 600000 }, animais: [g('A1'), g('A2')], parcelas: [{ data_vencimento: '2027-05-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.hoje('2027-06-10');
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-10', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: id.A1 }], parcelas: [{ data_vencimento: '2027-06-10' }] });
  const volta = () => s.ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-07-20', description: 'Voltou do comprador' }, animais: [{ animal_id: id.A1, pasto_destino_id: S.PASTOS.B }] }, C.TODOS);
  if (voltaAntes) { s.hoje('2027-07-20'); volta(); }
  s.hoje('2027-08-01');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 122000, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2027-06-01', competencia_fim: '2027-07-31', descricao: 'Arrendamento jun-jul' }, parcelas: [{ data_vencimento: '2027-06-05', pago_em: '2027-06-05' }] });
  const F = s.finDo(l.event_id)[0].financial_id;
  const rat = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-08-01', financial_id: F } });
  if (fechar) s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2027-06', justificativa: 'Conferido com o extrato' }, C.TODOS.concat(['PERIODO_BLOQUEADO']));
  const alocacoes = () => s.tabela('ALOCACOES_FINANCEIRAS').filter((a) => a.financial_id === F).map((a) => [a.animal_id === id.A1 ? 'A1' : 'A2', a.base_valor, a.valor_alocado]).sort();
  return { s, id, F, volta, alocacoes, rat };
}

test('achado 2, a volta lançada depois do rateio: a alocação de A1 (os 9 dias da passagem vendida) fica inteira com a passagem vendida, e o resultado da venda pedido em 01/08 não muda', () => {
  const k = arrendamentoJunJul(false);
  const { s, id } = k;
  assert.deepEqual(k.alocacoes(), [['A1', 9, 15686], ['A2', 61, 106314]], 'A1 com os 9 dias até a venda');
  const antes = passagensDe(s, id.A1, '2027-08-01');
  assert.deepEqual(antes.map((x) => [x.alimentacao, x.resultado]), [[15686, 84314]], 'em 01/08: alimentação de R$ 156,86 e resultado de R$ 843,14');
  s.hoje('2027-08-05');
  k.volta();
  assert.deepEqual(k.alocacoes(), [['A1', 9, 15686], ['A2', 61, 106314]], 'as alocações gravadas não mudam');
  const depois = passagensDe(s, id.A1, '2027-08-01');
  assert.equal(depois.length, 2, 'em 01/08, A1 tem a passagem vendida e a da volta');
  assert.deepEqual(depois.map((x) => x.alimentacao), [15686, 0], 'a passagem vendida fica com a alocação inteira; a da volta não recebe dias que nunca estiveram na base');
  assert.equal(depois[0].resultado, 84314, 'o resultado da venda continua R$ 843,14');
  assert.deepEqual(passagensDe(s, id.A1, '2027-08-05').map((x) => x.alimentacao), [15686, 0], 'em 05/08, o mesmo');
  // O rateio fica desatualizado (a base de hoje de A1 tem 21 dias): o alerta diz, e nada é refeito em silêncio.
  const al = s.consulta('alerta.listar', {}).alertas.filter((a) => a.codigo === 'RATEIO_DESATUALIZADO');
  assert.equal(al.length, 1, 'o alerta de rateio desatualizado acende');
  // O re-rateio pelos dias de hoje reparte pela composição nova (9 da passagem vendida e 12 da volta).
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-08-05', financial_id: k.F, justificativa_rateio: 'De novo, com a volta de A1' } });
  const re = passagensDe(s, id.A1, '2027-08-05');
  assert.deepEqual(re.map((x) => x.alimentacao), [13390, 17854], 'o re-rateio: R$ 312,44 de A1 repartidos 9:12 pelo maior resto');
  assert.equal(re[0].resultado, 86610);
  assert.deepEqual(passagensDe(s, id.A1, '2027-08-01').map((x) => x.alimentacao), [15686, 0], 'em 01/08 vale o rateio de 01/08');
});

test('achado 2, um fato da passagem nova lançado depois do rateio: a transferência retroativa de A1 para o Pasto A em 25/07 não muda a parte da passagem vendida (os 9 dias dela)', () => {
  const k = arrendamentoJunJul(true);
  const { s, id } = k;
  assert.deepEqual(k.alocacoes(), [['A1', 21, 31244], ['A2', 61, 90756]], 'A1 com 9 + 12 dias');
  const antes = passagensDe(s, id.A1, '2027-08-01');
  assert.deepEqual(antes.map((x) => x.alimentacao), [13390, 17854], 'a parte de cada passagem pelos dias gravados (9 e 12)');
  assert.equal(antes[0].resultado, 86610, 'resultado da venda de R$ 866,10');
  s.hoje('2027-08-03');
  s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2027-07-25', pasto_origem_id: S.PASTOS.B, pasto_destino_id: S.PASTOS.A }, animais: [{ animal_id: id.A1 }] }, C.TODOS);
  const depois = passagensDe(s, id.A1, '2027-08-01');
  assert.deepEqual(depois.map((x) => x.alimentacao), [13390, 17854], 'as partes não mudam com o fato da passagem nova');
  assert.equal(depois[0].resultado, 86610, 'o resultado da venda continua R$ 866,10');
  // A correção sem mudança do rateio mantém a composição gravada (a base congelada e os dias de cada passagem).
  s.ok('evento.corrigir', { event_id: k.rat.event_id, justificativa: 'Só a anotação', mudanca: { campos: { notes: 'conferido' } } });
  assert.deepEqual(passagensDe(s, id.A1, '2027-08-03').map((x) => x.alimentacao), [13390, 17854], 'a correção sem mudança do rateio não muda as partes');
});

test('achado 2, o mês fechado: a volta lançada depois do rateio não muda o resultado da venda de junho fechado (e não precisa do aviso)', () => {
  const k = arrendamentoJunJul(false, true);
  const { s, id } = k;
  const res = () => s.consulta('financeiro.resultado', { de: '2027-06-01', ate: '2027-06-30' });
  const r0 = passagensDe(s, id.A1, '2027-08-01')[0].resultado;
  const m0 = JSON.stringify(res().totais || res());
  s.hoje('2027-08-05');
  const r = s.api('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-07-20', description: 'Voltou do comprador' }, animais: [{ animal_id: id.A1, pasto_destino_id: S.PASTOS.B }] }, C.TODOS);
  assert.equal(r.ok, true, 'a volta (julho, aberto) não muda número de junho: ' + String(JSON.stringify(r.error)).slice(0, 400));
  assert.equal(passagensDe(s, id.A1, '2027-08-05')[0].resultado, r0, 'o resultado da venda de junho fica o mesmo');
  assert.equal(JSON.stringify(res().totais || res()), m0, 'o resultado gerencial de junho fica o mesmo');
});

test('achado 2: a composição gravada no rateio por dias, mexida à mão na planilha, é acusada pela integridade (os dias não somam a base gravada)', () => {
  const k = arrendamentoJunJul(true);
  const { s } = k;
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === k.rat.event_id);
  const pj = typeof ev.payload_json === 'string' ? JSON.parse(ev.payload_json) : JSON.parse(JSON.stringify(ev.payload_json));
  assert.ok(pj.composicao_dias, 'o rateio por dias grava a composição da base');
  const id1 = Object.keys(pj.composicao_dias.animais)[0];
  pj.composicao_dias.animais[id1][0][1] += 1;
  s.editar('EVENTOS', ev.event_id, 'payload_json', JSON.stringify(pj));
  const rel = s.integridade();
  const e = rel.achados.filter((a) => a.severidade === 'ERRO');
  assert.ok(e.some((a) => /dias/.test(a.mensagem)), 'a integridade acusa: ' + JSON.stringify(rel.achados.map((a) => a.mensagem)).slice(0, 500));
  assert.equal(rel.reparavel, false);
});

// ------------------------------------------------------------------ achado 13 ----
test('achado 13: o rateio corrigido para o dia de um re-rateio que veio depois dele, ou para depois, é recusado (não valeria em data nenhuma); antes dele, aceito', () => {
  const s = C.montar('2027-06-01');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Forn', tipos: 'FORNECEDOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-06-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 200000 }, animais: [g('X1', 100000), g('X2', 100000)], parcelas: [{ data_vencimento: '2027-06-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('ALIMENTACAO'), valor: 10000, descricao: 'Sal' }, parcelas: [{ data_vencimento: '2027-06-01' }] });
  const fid = s.finDo(l.event_id)[0].financial_id;
  s.hoje('2027-07-20');
  const r1 = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-06-20', financial_id: fid, criterio: 'MANUAL', escopo_tipo: 'LISTA', justificativa_rateio: 'R1' }, animais_rateio: [{ animal_id: id.X1, valor: 10000 }] });
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-07-01', financial_id: fid, criterio: 'MANUAL', escopo_tipo: 'LISTA', justificativa_rateio: 'R2' }, animais_rateio: [{ animal_id: id.X2, valor: 10000 }] });
  const ali = (D) => Object.fromEntries(s.consulta('financeiro.custosAnimal', { data: D }).itens.map((x) => [x.brinco, x.alimentacao]));
  const antes = JSON.stringify([ali('2027-06-25'), ali('2027-07-05'), ali('2027-07-15')]);
  ['2027-07-10', '2027-07-01'].forEach((nova) => {
    const dados = { event_id: r1.event_id, justificativa: 'A data do rateio', mudanca: { campos: { event_date: nova } } };
    const c = s.api('evento.corrigir', dados, C.TODOS);
    assert.equal(c.ok, false, nova + ': recusada');
    const d = c.error.details.find((x) => x.codigo === 'RATEIO_SUBSTITUIDO');
    assert.ok(d, nova + ': ' + JSON.stringify(c.error).slice(0, 400));
    assert.equal(d.campo, 'event_date');
    assert.match(d.mensagem, /substituído pelo de 01\/07\/2027/);
    const sim = s.api('evento.simular', { acao: 'corrigir', dados }, C.TODOS);
    assert.equal(sim.ok, false, nova + ': a prévia também recusa');
  });
  assert.equal(JSON.stringify([ali('2027-06-25'), ali('2027-07-05'), ali('2027-07-15')]), antes, 'nada mudou');
  // Para um dia antes do re-rateio, aceita: vale de 25/06 até 30/06.
  s.ok('evento.corrigir', { event_id: r1.event_id, justificativa: 'A data do rateio', mudanca: { campos: { event_date: '2027-06-25' } } }, C.TODOS);
  assert.deepEqual(ali('2027-06-26'), { X1: 10000, X2: 0 });
  assert.deepEqual(ali('2027-06-22'), { X1: 0, X2: 0 });
});

// ------------------------------------------------------------------ achado 15 ----
test('achado 15: o arrendamento só se rateia pelos dias do período do aluguel (a competência do lançamento); a integridade acusa o rateio gravado fora dele', () => {
  const o = C.caso22('2027-06-30');
  const s = o.s;
  s.hoje('2027-09-01');
  const r = s.api('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-09-01', financial_id: o.fin.F5, periodo_inicio: '2027-08-01', periodo_fim: '2027-08-31', justificativa_rateio: 'Agosto' } }, C.TODOS);
  assert.equal(r.ok, false, 'os dias de agosto para o aluguel de junho: recusado');
  const d = r.error.details.find((x) => x.codigo === 'ARRENDAMENTO_FORA_DO_PERIODO');
  assert.ok(d, JSON.stringify(r.error).slice(0, 400));
  assert.match(d.mensagem, /01\/06\/2027 a 30\/06\/2027/);
  const r2 = s.api('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-09-01', financial_id: o.fin.F5, periodo_inicio: '2027-05-20', periodo_fim: '2027-06-30', justificativa_rateio: 'De maio' } }, C.TODOS);
  assert.equal(r2.ok, false, 'o período que começa antes do aluguel: recusado');
  // Dentro do período (a segunda quinzena), aceito.
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-09-01', financial_id: o.fin.F5, periodo_inicio: '2027-06-16', periodo_fim: '2027-06-30', justificativa_rateio: 'Só a segunda quinzena' } }, C.TODOS);
  // O rateio fora do período mexido à mão: a integridade acusa.
  const rat = s.tabela('RATEIOS').filter((x) => x.financial_id === o.fin.F5).sort((a, b) => (a.created_at < b.created_at ? -1 : 1)).pop();
  s.editar('RATEIOS', rat.rateio_id, 'periodo_fim', '2027-07-15');
  const rel = s.integridade();
  assert.ok(rel.achados.some((a) => a.severidade === 'ERRO' && /fora dele/.test(a.mensagem)), JSON.stringify(rel.achados.map((a) => a.mensagem)).slice(0, 600));
});

// ------------------------------------------------------------------ achado 10 ----
test('achado 10: o re-rateio pelo valor digitado do saldo de abertura entre os animais que tinham valor de abertura é aceito (quem ficou sem valor continua com o custo desconhecido); deixar de fora um deles é recusado (FALTA_NO_RATEIO); na compra, todos', () => {
  const s = C.montar('2026-01-10');
  const ini = s.ok('evento.registrar', S.entradaInicial([
    S.bicho({ brinco: '1', sexo: 'F', data_nascimento: '2020-01-01', data_nascimento_confianca: 'ESTIMADA', valor_abertura: 300000 }),
    S.bicho({ brinco: '2', sexo: 'F', data_nascimento: '2020-01-01', data_nascimento_confianca: 'ESTIMADA', valor_abertura: 200000 }),
    S.bicho({ brinco: '3', sexo: 'F', data_nascimento: '2020-01-01', data_nascimento_confianca: 'ESTIMADA' }),
  ], { event_date: S.D0 }));
  const id = Object.fromEntries(ini.animais.map((a) => [a.brinco, a.animal_id]));
  const fin = s.finDo(ini.event_id)[0];
  s.hoje('2026-03-01');
  const ratear = (lista) => s.api('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-01', financial_id: fin.financial_id, criterio: 'MANUAL', escopo_tipo: 'EVENTO', justificativa_rateio: 'Avaliação corrigida' }, animais_rateio: lista }, C.TODOS);
  const so1 = ratear([{ animal_id: id['1'], valor: 500000 }]);
  assert.equal(so1.ok, false, 'sem a vaca 2, que tinha valor de abertura: recusado');
  const d = so1.error.details.find((x) => x.codigo === 'FALTA_NO_RATEIO');
  assert.ok(d, JSON.stringify(so1.error).slice(0, 400));
  assert.equal(d.animal_id, id['2']);
  assert.match(d.mensagem, /recebeu parte deste lançamento no registro/);
  assert.ok(!so1.error.details.some((x) => x.codigo === 'FALTA_NO_RATEIO' && x.animal_id === id['3']), 'a vaca 3, sem valor de abertura, não é cobrada');
  const r = ratear([{ animal_id: id['1'], valor: 250000 }, { animal_id: id['2'], valor: 250000 }]);
  assert.equal(r.ok, true, 'entre as duas com valor: aceito: ' + String(JSON.stringify(r.error)).slice(0, 400));
  C.semErro(s, 're-rateio da abertura');
  const a3 = s.tabela('ANIMAIS').find((a) => a.animal_id === id['3']);
  assert.equal(a3.custo_aquisicao, null, 'a vaca 3 continua com o custo de aquisição desconhecido');
  assert.equal(a3.custo_aquisicao_origem, 'DESCONHECIDO');
  assert.deepEqual(['1', '2'].map((b) => s.tabela('ANIMAIS').find((a) => a.animal_id === id[b]).custo_aquisicao), [250000, 250000]);
});

test('achado 2, o rateio pelos dias com um animal só (DIRETO): a volta lançada depois não leva a alocação da passagem vendida para a nova', () => {
  const s = C.montar('2027-05-01');
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz, area_hectares: 20 }, justificativa: 'Arrendado' });
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigo', tipos: 'COMPRADOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.B, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 300000 }, animais: [g('A1')], parcelas: [{ data_vencimento: '2027-05-01' }] });
  const id = cp.animais[0].animal_id;
  s.hoje('2027-06-10');
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-10', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: id }], parcelas: [{ data_vencimento: '2027-06-10' }] });
  s.hoje('2027-08-01');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 122000, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2027-06-01', competencia_fim: '2027-07-31', descricao: 'Arrendamento jun-jul' }, parcelas: [{ data_vencimento: '2027-06-05', pago_em: '2027-06-05' }] });
  const F = s.finDo(l.event_id)[0].financial_id;
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-08-01', financial_id: F } });
  assert.deepEqual(s.tabela('RATEIOS').filter((r) => r.financial_id === F).map((r) => r.criterio), ['DIRETO'], 'um animal só: DIRETO');
  assert.deepEqual(passagensDe(s, id, '2027-08-01').map((x) => [x.alimentacao, x.resultado]), [[122000, -22000]]);
  s.hoje('2027-08-05');
  s.ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-07-20', description: 'Voltou do comprador' }, animais: [{ animal_id: id, pasto_destino_id: S.PASTOS.B }] }, C.TODOS);
  const ps = passagensDe(s, id, '2027-08-05');
  assert.deepEqual(ps.map((x) => x.alimentacao), [122000, 0], 'a alocação inteira fica com a passagem vendida (os 9 dias dela)');
  assert.equal(ps[0].resultado, -22000, 'o resultado da venda não muda');
});
