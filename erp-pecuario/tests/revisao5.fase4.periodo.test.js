'use strict';
/**
 * Fase 4, conserto da revisão (rodada 5; CONTRATOS, seção 68): os números do período fechado que a tela mostra e a trava não
 * comparava — os animais-dia e o R$ por animal-dia de próprios e arrendados (a posse de um pasto sem custeio, mas com animais no mês
 * fechado), o patrimônio por categoria (a categoria nova com o preço geral) e o custo por pasto e o patrimônio por pasto (a
 * transferência retroativa dentro do mês fechado). Cada teste é o caminho do achado, escrito antes do conserto, pela api(), com a
 * integridade e a projeção conferidas depois de cada comando aceito.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const FECHADO = C.TODOS.concat(['PERIODO_BLOQUEADO']);
const avisoDe = (r) => (r.error && r.error.details || []).find((x) => x.codigo === 'PERIODO_BLOQUEADO');
const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, valor_individual: 300000 });

// ------------------------------------------------------------------ achados 4, 7 e 10 ----
test('achados 4, 7 e 10: mudar a posse de um pasto SEM custeio, mas com animais em junho fechado, muda os animais-dia e o R$ por animal-dia de próprios e arrendados de junho: pede PERIODO_BLOQUEADO; o pasto sem animal nem custo no fechado, não', () => {
  const s = C.montar('2027-05-01');
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Forn', tipos: 'FORNECEDOR' } }).partner_id;
  s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 600000 }, animais: [g('A1'), g('A2')], parcelas: [{ data_vencimento: '2027-05-01' }] });
  s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.B, modalidade: 'CABECA', valor_animais: 600000 }, animais: [g('B1'), g('B2')], parcelas: [{ data_vencimento: '2027-05-01' }] }, C.TODOS);
  s.hoje('2027-06-01');
  s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('MANUTENCAO_PASTOS'), valor: 60000, pasture_id: S.PASTOS.A, partner_id: forn, competencia_inicio: '2027-06-01', competencia_fim: '2027-06-30', descricao: 'Roçada do Pasto A (junho)' }, parcelas: [{ data_vencimento: '2027-06-05' }] });
  // Um terceiro pasto, criado em julho: sem animal nem custo no mês fechado.
  s.hoje('2027-07-05');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2027-06', justificativa: 'Conferido' }, FECHADO);
  const novo = s.ok('pasto.salvar', { campos: { nome: 'Pasto C', property_id: s.tabela('PASTOS').find((p) => p.pasture_id === S.PASTOS.A).property_id, area_hectares: 10 } }).pasture_id;
  const junho = () => s.consulta('financeiro.custosAnimal', { visao: 'PASTOS', de: '2027-06-01', data: '2027-06-30' }).por_posse.map((x) => [x.posse, x.custo, x.animais_dia, x.custo_animal_dia]);
  const j0 = junho();
  assert.deepEqual(j0.find((x) => x[0] === 'PROPRIO'), ['PROPRIO', 60000, 120, 500], '2 pastos, 120 animais-dia, R$ 5,00 por animal-dia');
  s.hoje('2027-07-10');
  const r = s.api('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz } }, []);
  assert.equal(r.ok, false, 'o Pasto B tinha 2 bois em junho (fechado): os animais-dia passam de próprios para arrendados');
  const d = avisoDe(r);
  assert.ok(d, JSON.stringify(r.error).slice(0, 500));
  assert.match(d.mensagem, /o custo por pasto de 05\/2027 \(próprios e arrendados\)/, 'o primeiro mês fechado com os bois no Pasto B');
  assert.deepEqual(junho(), j0, 'nada mudou');
  // O pasto sem animal nem custo no mês fechado muda de posse sem o aviso.
  s.ok('pasto.salvar', { pasture_id: novo, campos: { posse: 'ARRENDADO', arrendador_id: viz } }, []);
  assert.deepEqual(junho(), j0);
  // A área do pasto sem custeio não muda número do fechado (o R$/ha é do custo): sem o aviso.
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { area_hectares: 33 } }, []);
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz }, justificativa: 'Arrendado desde junho' }, FECHADO);
  assert.deepEqual(junho().find((x) => x[0] === 'ARRENDADO'), ['ARRENDADO', 0, 60, 0]);
});

// ------------------------------------------------------------------ achados 5 e 11 ----
test('achados 5 e 11: com o preço geral, a categoria nova que reclassifica o boi muda o patrimônio POR CATEGORIA de fevereiro fechado (o total fica): pede PERIODO_BLOQUEADO', () => {
  const s = C.montar('2026-01-10');
  const cats = () => s.tabela('CATEGORIAS');
  const cat = (c) => cats().find((x) => x.codigo === c);
  s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '20', sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA' })], { event_date: S.D0 }));
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 500000, vigencia_inicio: '2026-01-01' } });
  C.hoje(s, '2026-03-10');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-02', justificativa: 'Conferido' }, FECHADO);
  const pat = () => { const p = s.consulta('financeiro.patrimonio', { data: '2026-02-28', serie_meses: 0 }); return [p.estimado.valor, p.por_categoria.map((x) => [x.nome, x.cabecas, x.valor])]; };
  const p0 = pat();
  assert.deepEqual(p0, [500000, [['Boi', 1, 500000]]]);
  const boi = cat('BOI');
  const prios = cats().map((c) => c.prioridade).filter((x) => typeof x === 'number');
  let livre = 0;
  while (prios.includes(livre)) livre++;
  const nova = { campos: { nome: 'Boi erado', sexo_aplicavel: 'M', condicao: boi.condicao, idade_minima_meses: 36, prioridade: livre } };
  const r = s.api('categoria.salvar', nova, []);
  assert.equal(r.ok, false, 'o boi 20 passa para Boi erado em 31/01 e 28/02 (fechados)');
  const d = avisoDe(r);
  assert.ok(d, JSON.stringify(r.error).slice(0, 500));
  assert.match(d.mensagem, /^Mudar a categoria Boi erado muda o patrimônio estimado por categoria em 31\/01\/2026, no período financeiro fechado/);
  assert.deepEqual(pat(), p0, 'nada mudou');
  s.ok('categoria.salvar', Object.assign({ justificativa: 'Separar os bois erados' }, nova), FECHADO);
  assert.deepEqual(pat(), [500000, [['Boi erado', 1, 500000]]]);
});

// ------------------------------------------------------------------ achado 6 ----
test('achado 6: a transferência retroativa dentro de junho fechado muda os animais-dia e o R$ por animal-dia de cada pasto e o patrimônio por pasto de 30/06: pede PERIODO_BLOQUEADO; com a justificativa, grava; a de julho (aberto), não', () => {
  const s = C.montar('2027-05-01');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 600000 }, animais: [g('A1'), g('A2')], parcelas: [{ data_vencimento: '2027-05-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 350000, vigencia_inicio: '2027-05-01' } });
  s.hoje('2027-06-10');
  s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('MANUTENCAO_PASTOS'), valor: 30000, pasture_id: S.PASTOS.A, descricao: 'Cerca do Pasto A' }, parcelas: [{ data_vencimento: '2027-06-05', pago_em: '2027-06-05' }] });
  s.hoje('2027-07-05');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2027-06', justificativa: 'Conferido' }, FECHADO);
  const jun = () => {
    const r = s.consulta('financeiro.custosAnimal', { visao: 'PASTOS', de: '2027-06-01', data: '2027-06-30' });
    const p = s.consulta('financeiro.patrimonio', { data: '2027-06-30', serie_meses: 0 });
    return { pastos: r.pastos.filter((x) => x.animais_dia || x.custo).map((x) => [x.nome, x.custo, x.animais_dia, x.custo_animal_dia.valor]), porPasto: p.por_pasto.map((x) => [x.nome, x.cabecas, x.valor]), total: p.estimado.valor };
  };
  const j0 = jun();
  assert.deepEqual(j0.pastos, [['Pasto A', 30000, 60, 500]]);
  const pedido = { tipo: 'TRANSFERENCIA', campos: { event_date: '2027-06-15', pasto_origem_id: S.PASTOS.A, pasto_destino_id: S.PASTOS.B }, animais: [{ animal_id: id.A2 }] };
  const r = s.api('evento.registrar', pedido, C.TODOS);
  assert.equal(r.ok, false, 'a transferência de 15/06 muda o custo por pasto e o patrimônio por pasto de junho (fechado)');
  const d = avisoDe(r);
  assert.ok(d, JSON.stringify(r.error).slice(0, 500));
  assert.match(d.mensagem, /O registro de 15\/06\/2027 que este comando mexe muda números do período financeiro fechado \(até 30\/06\/2027\): /);
  assert.deepEqual(jun(), j0, 'nada mudou');
  s.ok('evento.registrar', Object.assign({}, pedido, { justificativa_aviso: 'A2 foi para o B no meio de junho' }), FECHADO);
  assert.deepEqual(jun().pastos.map((x) => [x[0], x[2]]), [['Pasto A', 44], ['Pasto B', 16]]);
  // A transferência de julho (aberto) não muda número de junho: sem o aviso.
  s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2027-07-02', pasto_origem_id: S.PASTOS.A, pasto_destino_id: S.PASTOS.B }, animais: [{ animal_id: id.A1 }] }, C.TODOS);
});

// ------------------------------------------------------------------ teste aleatório, semente 13520240 ----
test('teste aleatório (semente 13520240): a cria de mãe conhecida, sem data de nascimento, cadastrada numa entrada de junho reclassifica a mãe em janeiro fechado (a cria sem nascimento conta em toda data): pede PERIODO_BLOQUEADO; o estorno da entrada também', () => {
  const s = C.montar('2026-01-10');
  const r0 = s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '30', sexo: 'F', data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA' })], { event_date: S.D0 }));
  const vaca = r0.animais[0].animal_id;
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 400000, vigencia_inicio: '2026-01-01' } });
  C.hoje(s, '2026-02-10');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-01', justificativa: 'Conferido' }, FECHADO);
  const jan = () => s.consulta('financeiro.patrimonio', { data: '2026-01-31', serie_meses: 0 }).por_categoria.map((x) => [x.nome, x.cabecas]);
  const j0 = jan();
  C.hoje(s, '2026-06-06');
  const pedido = { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2026-06-06', description: 'Doação do vizinho' }, animais: [{ sexo: 'M', castrado: false, reprodutor: false, pasto_destino_id: S.PASTOS.A, origem: 'DESCONHECIDA', brinco: '17', mae_id: vaca, mae_confianca: 'CONFIRMADA' }] };
  const r = s.api('evento.registrar', pedido, C.TODOS);
  assert.equal(r.ok, false, 'a vaca 30 passa a parida em 31/01 (fechado)');
  const d = avisoDe(r);
  assert.ok(d, JSON.stringify(r.error).slice(0, 500));
  assert.match(d.mensagem, /^A cria de mãe conhecida que este comando cadastra, corrige ou tira do rebanho \(com ela, a mãe conta como parida desde 01\/01\/2026\) muda números do período financeiro fechado \(até 31\/01\/2026\): o patrimônio estimado por categoria em 31\/01\/2026/);
  assert.deepEqual(jan(), j0, 'nada mudou');
  const e = s.ok('evento.registrar', Object.assign({}, pedido, { justificativa_aviso: 'A vaca já tinha parido' }), FECHADO).event_id;
  assert.notDeepEqual(jan(), j0);
  const est = s.api('evento.estornar', { event_id: e, justificativa: 'Lançado errado' }, C.TODOS);
  assert.equal(est.ok, false, 'o estorno devolve a vaca a não parida em 31/01');
  assert.ok(avisoDe(est), JSON.stringify(est.error).slice(0, 500));
  s.ok('evento.estornar', { event_id: e, justificativa: 'Lançado errado', justificativa_aviso: 'A doação não veio' }, FECHADO);
  assert.deepEqual(jan(), j0);
});
