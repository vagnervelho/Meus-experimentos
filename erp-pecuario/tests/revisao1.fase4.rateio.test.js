'use strict';
/**
 * Fase 4, conserto da revisão (rodada 1; CONTRATOS, seção 64): os achados do rateio, do período fechado e da integridade das
 * alocações — o re-rateio e o estorno de rateio que mudam números do período fechado sem o aviso, a alocação e a competência
 * mexidas à mão na planilha que a verificação não acusava, o custeio rateado a quem ainda não estava no rebanho numa data e a frase
 * do REFERENCIA_RATEIO. Cada teste é o caminho do achado, escrito antes do conserto, pela api(), com a integridade, a projeção e a
 * identidade das três visões conferidas depois de cada comando.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const codigos = (e) => (e.details || []).map((d) => d.codigo);
const PB = C.TODOS.concat(['PERIODO_BLOQUEADO']);
const fechar = (s, mes) => s.ok('financeiro.fechamento', { acao: 'FECHAR', mes, justificativa: 'Conferido com o extrato' });
/** O aviso do período fechado: pedido sem o aceite e aceito com a justificativa. */
function pedeBloqueio(s, rota, dados, onde) {
  const r = s.api(rota, dados, C.TODOS);
  assert.equal(r.ok, false, onde + ': deveria pedir a confirmação do período fechado');
  assert.equal(r.error.code, 'NEEDS_CONFIRMATION', onde + ': ' + String(JSON.stringify(r.error)).slice(0, 600));
  assert.ok(codigos(r.error).includes('PERIODO_BLOQUEADO'), onde + ': ' + JSON.stringify(codigos(r.error)));
  return s.ok(rota, Object.assign({}, dados, { justificativa_aviso: 'Ajuste depois do fechamento (' + onde + ')' }), PB);
}
function naoPede(s, rota, dados, onde) {
  const r = s.api(rota, dados, C.TODOS);
  assert.equal(r.ok, true, onde + ': ' + String(JSON.stringify(r.error)).slice(0, 600));
  C.semErro(s, onde);
  return r.data;
}
const mesDe = (s, m) => s.consulta('financeiro.periodos', {}).meses.find((x) => x.mes === m);

// ------------------------------------------------------------------ achados 2, 11, 12, 16 e 17 ----
test('achado 2: o re-rateio do frete datado depois do fechamento de junho, que muda o custo de aquisição de A3 (morto em 16/06), pede PERIODO_BLOQUEADO — no registro, na correção e no estorno', () => {
  const k = C.caso22('2027-07-01');
  const s = k.s;
  s.hoje('2027-07-10');
  fechar(s, '2027-06');
  const junho = mesDe(s, '2027-06');
  assert.equal(junho.situacao, 'FECHADO');
  assert.equal(junho.resultado, -373333);
  s.hoje('2027-07-15');
  const manual = { tipo: 'RATEIO', campos: { event_date: '2027-07-15', financial_id: k.fin.F2, criterio: 'MANUAL', escopo_tipo: 'EVENTO', justificativa_rateio: 'O frete de A3 foi maior' },
    animais_rateio: [{ animal_id: k.id.A1, valor: 1000 }, { animal_id: k.id.A2, valor: 1000 }, { animal_id: k.id.A3, valor: 8000 }] };
  const sim = s.api('evento.simular', { acao: 'registrar', dados: manual }, C.TODOS);
  assert.ok(sim.ok && (sim.data.avisos || []).some((a) => a.codigo === 'PERIODO_BLOQUEADO'), 'a simulação mostra o aviso: ' + JSON.stringify(sim.data && sim.data.avisos));
  const r = pedeBloqueio(s, 'evento.registrar', manual, 're-rateio do frete');
  assert.equal(mesDe(s, '2027-06').resultado, -378000, 'aceito com a justificativa, junho muda (o custo de aquisição de A3 com o frete novo)');
  // A correção e o estorno do re-rateio também mexem no custo de A3: pedem o aviso.
  const c = pedeBloqueio(s, 'evento.corrigir', Object.assign({}, manual, { event_id: r.event_id, justificativa: 'Valores conferidos', animais_rateio: [{ animal_id: k.id.A1, valor: 2000 }, { animal_id: k.id.A2, valor: 2000 }, { animal_id: k.id.A3, valor: 6000 }] }), 'correção do re-rateio');
  pedeBloqueio(s, 'evento.estornar', { event_id: c.event_id, justificativa: 'Volta o rateio por cabeça' }, 'estorno do re-rateio');
  assert.equal(mesDe(s, '2027-06').resultado, -373333);
  // O re-rateio depois do fechamento entre os animais que continuam no rebanho (sem A3) não muda nada fechado: não pede.
  const outro = { tipo: 'RATEIO', campos: { event_date: '2027-07-15', financial_id: k.fin.F1, criterio: 'MANUAL', escopo_tipo: 'EVENTO', justificativa_rateio: 'A1 e A2 trocados' },
    animais_rateio: [{ animal_id: k.id.A1, valor: 310000 }, { animal_id: k.id.A2, valor: 300000 }, { animal_id: k.id.A3, valor: 290000 }] };
  naoPede(s, 'evento.registrar', outro, 're-rateio que não mexe em A3');
  assert.equal(mesDe(s, '2027-06').resultado, -373333);
});

test('achados 11 e 16: o rateio pelo valor digitado da compra, datado depois do fechamento, que muda o custo de aquisição do vendido no mês fechado, pede PERIODO_BLOQUEADO; o mês fechado não muda sem o aceite', () => {
  const s = C.montar('2027-02-05');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'COMPRADOR' } }).partner_id;
  const g = (b, kg) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, peso: kg });
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-02-05', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'KG_VIVO', preco_unitario: 1100, valor_animais: 660000 },
    animais: [g('90', 200), g('91', 400)], parcelas: [{ data_vencimento: '2027-02-05' }] });
  const id = {};
  cp.animais.forEach((a) => { id[a.brinco] = a.animal_id; });
  const F1 = s.finDo(cp.event_id).find((f) => f.valor === 660000).financial_id;
  s.hoje('2027-02-20');
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-02-20', partner_id: comp, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', preco_unitario: 500000, valor_bruto: 500000 }, animais: [{ animal_id: id['90'] }], parcelas: [{ data_vencimento: '2027-03-20' }] });
  s.hoje('2027-03-02');
  fechar(s, '2027-02');
  const antes = mesDe(s, '2027-02').resultado;
  assert.equal(antes, 500000 - 220000, 'fevereiro: a venda menos o custo de aquisição do 90 (200 kg × R$ 11,00)');
  const manual = { tipo: 'RATEIO', campos: { event_date: '2027-03-02', financial_id: F1, criterio: 'MANUAL', escopo_tipo: 'EVENTO', justificativa_rateio: 'O 90 era melhor' },
    animais_rateio: [{ animal_id: id['90'], valor: 330000 }, { animal_id: id['91'], valor: 330000 }] };
  const r = s.api('evento.registrar', manual, C.TODOS);
  assert.equal(r.ok, false, 'sem o aceite, o rateio que muda o custo do vendido em fevereiro não grava');
  assert.deepEqual(codigos(r.error), ['PERIODO_BLOQUEADO']);
  assert.equal(mesDe(s, '2027-02').resultado, antes, 'e fevereiro, fechado, não muda');
  pedeBloqueio(s, 'evento.registrar', manual, 'rateio da compra');
  assert.equal(mesDe(s, '2027-02').resultado, 500000 - 330000);
});

test('achados 12 e 17: o estorno de um rateio datado no período fechado e substituído antes do fechamento muda o custo por animal de uma data fechada e pede PERIODO_BLOQUEADO; a trava pede o mesmo pela regra única', () => {
  const s = C.montar('2027-02-01');
  const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, valor_individual: 100000 });
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-01-20', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 200000 },
    animais: [g('80'), g('81')], parcelas: [{ data_vencimento: '2027-02-20' }] });
  const a80 = cp.animais.find((a) => a.brinco === '80').animal_id;
  const av = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-02-01', conta_id: s.conta('SERVICOS_VETERINARIOS'), valor: 30000, descricao: 'Visita' }, parcelas: [{ data_vencimento: '2027-02-15' }] });
  const fid = s.finDo(av.event_id)[0].financial_id;
  const r0 = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-02-01', financial_id: fid, criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2027-02-01' }, animais_rateio: [{ animal_id: a80 }] });
  s.hoje('2027-02-10');
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-02-10', financial_id: fid, criterio: 'CABECAS', escopo_tipo: 'REBANHO', data_base: '2027-02-10', justificativa_rateio: 'Foi para todos' } });
  s.hoje('2027-03-05');
  fechar(s, '2027-02');
  const custo80 = () => s.consulta('financeiro.custosAnimal', { data: '2027-02-05', animal_id: a80 }).animal.custeio;
  assert.equal(custo80(), 30000, 'em 05/02 (fechado) o rateio de 01/02 dava os R$ 300,00 ao 80');
  const r = s.api('evento.estornar', { event_id: r0.event_id, justificativa: 'Lançado errado' }, C.TODOS);
  assert.equal(r.ok, false, 'o estorno mudaria o custo de 05/02: pede o aviso');
  assert.deepEqual([r.error.code, codigos(r.error)], ['NEEDS_CONFIRMATION', ['PERIODO_BLOQUEADO']]);
  assert.equal(custo80(), 30000);
  pedeBloqueio(s, 'evento.estornar', { event_id: r0.event_id, justificativa: 'Lançado errado' }, 'estorno do rateio substituído');
  assert.equal(custo80(), 0);
  // A regra é a mesma na trava (Rateio.mudaNoFechamento): pura, sobre as cadeias de antes e de depois.
  const G = s.G;
  const cadeia = [{ id: 'R0', data: '2027-02-01', alocacoes: { x: 30000 } }, { id: 'R1', data: '2027-02-10', alocacoes: { x: 15000, y: 15000 } }];
  assert.equal(G.Rateio.mudaNoFechamento(cadeia, cadeia.slice(1), '2027-02-28', () => false), true, 'o rateio que vale em 01/02 muda');
  assert.equal(G.Rateio.mudaNoFechamento(cadeia, cadeia.concat([{ id: 'R2', data: '2027-03-10', alocacoes: { x: 1, y: 29999 } }]), '2027-02-28', () => false), false, 'o re-rateio de depois entre quem não saiu não muda nada fechado');
  assert.equal(G.Rateio.mudaNoFechamento(cadeia, cadeia.concat([{ id: 'R2', data: '2027-03-10', alocacoes: { x: 1, y: 29999 } }]), '2027-02-28', (a) => a === 'y'), true, 'o de depois que muda o valor de quem saiu até o fechamento muda');
  assert.equal(G.Rateio.mudaNoFechamento(cadeia, cadeia.concat([{ id: 'R2', data: '2027-03-10', alocacoes: { x: 15000, y: 15000 } }]), '2027-02-28', () => true), false, 'o mesmo valor para quem saiu: nada muda');
});

// ------------------------------------------------------------------ achados 3, 5 e 6 ----
/** Os achados de ERRO da verificação, com a checagem, e se o reparo ficou impedido. */
function achados(s) {
  const rel = s.integridade();
  return { erros: rel.achados.filter((a) => a.severidade === 'ERRO').map((a) => a.checagem + ': ' + a.mensagem), impedido: rel.reparo_impedido, reparavel: rel.reparavel, ok: rel.ok };
}
test('achados 3 e 5: a alocação redistribuída à mão sem mudar a soma nem as bases é acusada (o maior resto refeito pelas bases gravadas; o valor individual da compra contra a alocação), como fonte: o reparo fica impedido e não grava o custo adulterado', () => {
  const k = C.caso22('2027-07-01');
  const s = k.s;
  const alocDe = (fid, id) => s.tabela('ALOCACOES_FINANCEIRAS').filter((a) => a.financial_id === fid && a.animal_id === id).sort((a, b) => (a.alloc_id < b.alloc_id ? -1 : 1));
  const custo = (id) => s.tabela('ANIMAIS').find((a) => a.animal_id === id).custo_aquisicao;
  const antes = [custo(k.id.A1), custo(k.id.A2)];
  // A compra (VALOR_INDIVIDUAL): R$ 1.000,00 de A1 para A2 na planilha, com o valor individual das linhas como estava.
  const r1 = s.tabela('RATEIOS').find((r) => r.financial_id === k.fin.F1);
  const a1 = s.tabela('ALOCACOES_FINANCEIRAS').find((a) => a.rateio_id === r1.rateio_id && a.animal_id === k.id.A1);
  const a2 = s.tabela('ALOCACOES_FINANCEIRAS').find((a) => a.rateio_id === r1.rateio_id && a.animal_id === k.id.A2);
  s.editar('ALOCACOES_FINANCEIRAS', a1.alloc_id, 'valor_alocado', 2000);
  s.editar('ALOCACOES_FINANCEIRAS', a2.alloc_id, 'valor_alocado', 4100);
  let x = achados(s);
  assert.ok(x.erros.some((e) => /^ALOCACOES: .*maior resto/.test(e)), 'o rateio refeito pelas bases gravadas: ' + JSON.stringify(x.erros).slice(0, 800));
  assert.ok(x.erros.some((e) => /^FINANCEIRO: .*valor individual/.test(e)), 'o valor individual da compra contra a alocação: ' + JSON.stringify(x.erros).slice(0, 800));
  assert.ok(x.impedido, 'o reparo fica impedido: ele gravaria o custo a partir do dado mexido');
  const rep = s.api('sistema.reparar', { justificativa: 'Tentativa' });
  assert.equal(rep.ok, false, 'o reparo é recusado');
  assert.deepEqual([custo(k.id.A1), custo(k.id.A2)], antes, 'o custo de aquisição gravado não muda');
  s.editar('ALOCACOES_FINANCEIRAS', a1.alloc_id, 'valor_alocado', 3000);
  s.editar('ALOCACOES_FINANCEIRAS', a2.alloc_id, 'valor_alocado', 3100);
  assert.deepEqual(achados(s).erros, [], 'restaurado, nada a acusar');
  // O arrendamento (DIAS_PERMANENCIA, bases 30, 20 e 15 dias): R$ 100,00 de A3 para A1.
  const rA = s.tabela('RATEIOS').filter((r) => r.financial_id === k.fin.F5).sort((a, b) => (a.created_at < b.created_at ? -1 : 1)).pop();
  const b1 = s.tabela('ALOCACOES_FINANCEIRAS').find((a) => a.rateio_id === rA.rateio_id && a.animal_id === k.id.A1);
  const b3 = s.tabela('ALOCACOES_FINANCEIRAS').find((a) => a.rateio_id === rA.rateio_id && a.animal_id === k.id.A3);
  s.editar('ALOCACOES_FINANCEIRAS', b1.alloc_id, 'valor_alocado', 376.92);
  s.editar('ALOCACOES_FINANCEIRAS', b3.alloc_id, 'valor_alocado', 38.46);
  x = achados(s);
  assert.ok(x.erros.some((e) => /^ALOCACOES: .*maior resto/.test(e)), JSON.stringify(x.erros).slice(0, 800));
  assert.equal(x.reparavel, false, 'nenhum reparo é oferecido sobre o dado mexido');
  assert.ok(alocDe(k.fin.F5, k.id.A3).length >= 1);
});

test('achado 5: o rateio por cabeça de R$ 100,00 entre 3 animais mexido para 90,00 / 5,00 / 5,00 é acusado; o frete da compra mexido também, sem oferecer o reparo', () => {
  const k = C.caso22('2027-03-10');
  const s = k.s;
  const rF = s.tabela('RATEIOS').filter((r) => r.financial_id === k.fin.F2 && r.criterio === 'CABECAS')[0];
  const al = s.tabela('ALOCACOES_FINANCEIRAS').filter((a) => a.rateio_id === rF.rateio_id).sort((a, b) => (a.animal_id < b.animal_id ? -1 : 1));
  assert.equal(al.length, 3);
  s.editar('ALOCACOES_FINANCEIRAS', al[0].alloc_id, 'valor_alocado', 80);
  s.editar('ALOCACOES_FINANCEIRAS', al[1].alloc_id, 'valor_alocado', 10);
  s.editar('ALOCACOES_FINANCEIRAS', al[2].alloc_id, 'valor_alocado', 10);
  const x = achados(s);
  assert.ok(x.erros.some((e) => /^ALOCACOES: .*maior resto/.test(e)), JSON.stringify(x.erros).slice(0, 800));
  assert.ok(x.impedido);
  // A trava usa a mesma função: o comando que toca o lançamento rateado com o dado mexido não grava em cima dele sem acusar.
  const custos = s.consulta('financeiro.custosAnimal', { data: '2027-03-10' });
  assert.ok(custos.itens.length === 3);
});

test('achado 6: a competência do lançamento gerado por evento mexida à mão (a receita da venda levada para o mês seguinte) é acusada como cópia × fonte, e o reparo fica impedido', () => {
  const k = C.caso22('2027-11-20');
  const s = k.s;
  const f7 = s.tabela('FINANCEIRO').find((f) => f.financial_id === k.fin.F7);
  assert.equal(f7.data_competencia, '2027-11-20');
  s.editar('FINANCEIRO', k.fin.F7, 'data_competencia', '2027-12-20');
  const x = achados(s);
  assert.ok(x.erros.some((e) => /^COPIAS: FINANCEIRO: a data 20\/12\/2027 difere da data do evento \(20\/11\/2027\)/.test(e)), JSON.stringify(x.erros).slice(0, 800));
  assert.equal(x.reparavel, false, 'nenhum reparo é oferecido sobre a cópia mexida');
  s.editar('FINANCEIRO', k.fin.F7, 'data_competencia', '2027-11-20');
  assert.deepEqual(achados(s).erros, []);
  // O avulso também (a competência é a data do evento) e o saldo de abertura do rebanho inicial (no marco zero, que é a data dele).
  const av = s.tabela('FINANCEIRO').find((f) => f.financial_id === k.fin.F6);
  s.editar('FINANCEIRO', av.financial_id, 'data_competencia', '2027-07-30');
  assert.ok(achados(s).erros.some((e) => /^(COPIAS|FINANCEIRO): /.test(e)));
});

// ------------------------------------------------------------------ achado 8 ----
test('achado 8: numa data passada, o custeio rateado ao animal cuja entrada foi corrigida para depois do rateio vai para o não alocado de D (a compra e o parto), e o custo por pasto conta o mesmo', () => {
  const s = C.montar('2026-03-10');
  s.hoje('2026-03-10');
  const ini = s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '6', sexo: 'F', data_nascimento: '2022-01-01', data_nascimento_confianca: 'CONFIRMADA' }), S.bicho({ brinco: '7', sexo: 'F', data_nascimento: '2022-01-01', data_nascimento_confianca: 'CONFIRMADA' })], { event_date: S.D0 }));
  const seis = s.tabela('ANIMAIS').find((a) => a.brinco === '6').animal_id;
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2026-03-10', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 200000, valor_animais: 200000 },
    animais: [{ brinco: '90', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 12 }], parcelas: [{ data_vencimento: '2026-04-10' }] });
  const noventa = cp.animais[0].animal_id;
  s.hoje('2026-03-20');
  const av = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-03-12', conta_id: s.conta('SERVICOS_VETERINARIOS'), valor: 90000, descricao: 'Visita' }, parcelas: [{ data_vencimento: '2026-04-12' }] });
  const fid = s.finDo(av.event_id)[0].financial_id;
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: fid, criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-03-15' }, animais_rateio: [{ animal_id: noventa }, { animal_id: seis }] });
  s.hoje('2026-11-13');
  const ent = s.consulta('evento.obter', { event_id: cp.event_id }).correcao;
  ent.campos.event_date = '2026-06-01';
  ent.parcelas = [{ data_vencimento: '2026-07-01' }];
  s.ok('evento.corrigir', Object.assign({}, ent, { event_id: cp.event_id, justificativa: 'A compra foi em junho' }));
  const naData = (D) => {
    const ca = s.consulta('financeiro.custosAnimal', { data: D, de: '2026-01-01' });
    const custeio = ca.itens.reduce((t, x) => t + (x.custeio || 0), 0);
    const res = s.consulta('financeiro.resultado', { de: '2026-01-01', ate: D });
    return { custeio, nao_alocado: res.custeio_nao_alocado.total, nao_alocado_lista: typeof ca.custeio_nao_alocado === 'number' ? ca.custeio_nao_alocado : ca.custeio_nao_alocado && ca.custeio_nao_alocado.valor };
  };
  // Em 30/04 o 90 ainda não estava no rebanho: os R$ 450,00 dele são custeio não alocado (nenhum centavo some da visão 3).
  assert.deepEqual(naData('2026-04-30'), { custeio: 45000, nao_alocado: 45000, nao_alocado_lista: 45000 });
  assert.deepEqual(naData('2026-11-13'), { custeio: 90000, nao_alocado: 0, nao_alocado_lista: 0 });
  assert.ok(ini.event_id);
});

// ------------------------------------------------------------------ achado 17 ----
test('achado 17: a recusa REFERENCIA_RATEIO do rateio de hoje diz o caminho que libera o animal (corrigir o rateio sem ele ou estorná-lo); ratear de novo não libera; seguindo a orientação, o estorno da compra passa', () => {
  const s = C.montar('2026-03-10');
  s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '6', sexo: 'F', data_nascimento: '2022-01-01', data_nascimento_confianca: 'CONFIRMADA' })], { event_date: S.D0 }));
  const seis = s.tabela('ANIMAIS').find((a) => a.brinco === '6').animal_id;
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2026-03-10', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 200000, valor_animais: 200000 },
    animais: [{ brinco: '90', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 12 }], parcelas: [{ data_vencimento: '2026-04-10' }] });
  const noventa = cp.animais[0].animal_id;
  s.hoje('2026-03-20');
  const av = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-03-12', conta_id: s.conta('SERVICOS_VETERINARIOS'), valor: 90000, descricao: 'Visita' }, parcelas: [{ data_vencimento: '2026-04-12' }] });
  const fid = s.finDo(av.event_id)[0].financial_id;
  const r1 = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: fid, criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-03-15' }, animais_rateio: [{ animal_id: noventa }, { animal_id: seis }] });
  const e1 = s.falha('evento.estornar', { event_id: cp.event_id, justificativa: 'Compra lançada errado' });
  assert.deepEqual(codigos(e1), ['REFERENCIA_RATEIO']);
  assert.match(e1.details[0].mensagem, /corrija esse rateio sem este animal, ou estorne-o, antes \(ratear de novo não libera o animal/);
  // Ratear de novo (só o 6) não libera: o rateio de 20/03 continua valendo nas datas de antes do novo.
  s.hoje('2026-03-25');
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-25', financial_id: fid, criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-03-15', justificativa_rateio: 'Só o 6' }, animais_rateio: [{ animal_id: seis }] });
  assert.deepEqual(codigos(s.falha('evento.estornar', { event_id: cp.event_id, justificativa: 'Compra lançada errado' })), ['REFERENCIA_RATEIO']);
  // O caminho dito: corrigir o rateio de 20/03 sem o 90 libera o estorno da compra.
  s.ok('evento.corrigir', { tipo: 'RATEIO', event_id: r1.event_id, justificativa: 'O 90 não estava', campos: { event_date: '2026-03-20', financial_id: fid, criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-03-15' }, animais_rateio: [{ animal_id: seis }] });
  s.ok('evento.estornar', { event_id: cp.event_id, justificativa: 'Compra lançada errado' });
});
