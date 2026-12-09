'use strict';
/**
 * Fase 4, conserto da revisão (rodada 6; CONTRATOS, seção 70): o rateio por dias de permanência entre as passagens do animal em D.
 * (1) O rateio antigo (sem a composição) do escopo CATEGORIA não recontava os dias pela faixa de idade de hoje: mudar a categoria
 * (cadastro sem data de início) mudava o custo e o resultado de quem saiu, também num mês fechado, sem o aviso (achado 1). (2) Cada
 * trecho da composição se reparte pelos dias em D — os dias depois da saída e antes da próxima entrada ficam sem passagem, os da
 * passagem seguinte vão para ela —, a mesma regra do rateio sem a composição (achado 2: a morte descoberta depois e a venda corrigida
 * para antes deixavam na passagem encerrada o aluguel dos dias depois da saída). Cada teste é o caminho do achado, escrito antes do
 * conserto, pela api(), com a integridade e a projeção conferidas depois de cada comando aceito.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const FECHADO = C.TODOS.concat(['PERIODO_BLOQUEADO']);
const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20 });

/** Tira a composição do payload do rateio, como a planilha guarda o rateio gravado antes da rodada 3 (ou apagada à mão). */
function semComposicao(s, rateioEventId) {
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === rateioEventId);
  const pj = typeof ev.payload_json === 'string' ? JSON.parse(ev.payload_json) : JSON.parse(JSON.stringify(ev.payload_json));
  assert.ok(pj.composicao_dias, 'o rateio por dias grava a composição');
  delete pj.composicao_dias;
  s.editar('EVENTOS', rateioEventId, 'payload_json', JSON.stringify(pj));
  C.semErro(s, 'o rateio sem a composição (o antigo) não é dado quebrado');
}

/** A1 e A2 no Pasto B (arrendado) desde 01/05/2027 e o arrendamento de junho (R$ `valor`) lançado; o rateio é do chamador. */
function pastoArrendado(valor) {
  const s = C.montar('2027-05-01');
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz, area_hectares: 20 }, justificativa: 'Arrendado' });
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigo', tipos: 'COMPRADOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.B, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 600000 }, animais: [g('A1'), g('A2')], parcelas: [{ data_vencimento: '2027-05-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  const lancar = () => {
    const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2027-06-01', competencia_fim: '2027-06-30', descricao: 'Arrendamento junho' }, parcelas: [{ data_vencimento: '2027-06-05', pago_em: '2027-06-05' }] });
    return s.finDo(l.event_id)[0].financial_id;
  };
  return { s, id, comp, lancar };
}
/** Os números de A1 e do lançamento que a revisão comparou: o custo e o resultado de A1, o alocado e o não alocado, o Pasto B de junho. */
function numeros(s, id, F) {
  const itens = s.consulta('financeiro.custosAnimal', { situacao: 'TODOS' }).itens.filter((i) => i.animal_id === id.A1).sort((a, b) => (a.entrada.data < b.entrada.data ? -1 : 1));
  const d = s.consulta('financeiro.lancamento', { financial_id: F });
  const pb = s.consulta('financeiro.custosAnimal', { visao: 'PASTOS', de: '2027-06-01' }).pastos.find((p) => p.pasture_id === S.PASTOS.B);
  const porAnimal = Object.fromEntries(d.alocacoes.map((a) => [a.animal_id === id.A1 ? 'A1' : 'A2', [a.valor_alocado, a.alocado_em_d, a.nao_alocado]]));
  return {
    A1: itens.map((x) => ({ saida: x.saida ? x.saida.data : null, alimentacao: x.alimentacao, resultado: x.resultado.valor })),
    lancamento: [d.lancamento.alocado, d.lancamento.nao_alocado],
    porAnimal,
    pastoB: [pb.custo, pb.alocado, pb.nao_alocado],
  };
}

// ------------------------------------------------------------------ achado 2 ----
for (const legado of [false, true]) {
  const como = legado ? 'sem a composição (o rateio antigo)' : 'com a composição gravada';
  test('achado 2, ' + como + ': a morte de A1 em 10/06 lançada depois do rateio por dias de junho deixa os 21 dias depois dela sem alocar; a passagem de A1 fica com os 9 dias (R$ 90,00)', () => {
    const { s, id, lancar } = pastoArrendado(60000);
    s.hoje('2027-07-01');
    const F = lancar();
    const rat = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-07-01', financial_id: F } });
    if (legado) semComposicao(s, rat.event_id);
    assert.deepEqual(numeros(s, id, F).porAnimal, { A1: [30000, 30000, 0], A2: [30000, 30000, 0] });
    s.hoje('2027-07-05');
    s.ok('evento.registrar', { tipo: 'MORTE', campos: { event_date: '2027-06-10', causa: 'DOENCA' }, animais: [{ animal_id: id.A1 }] }, C.TODOS);
    assert.deepEqual(numeros(s, id, F), {
      A1: [{ saida: '2027-06-10', alimentacao: 9000, resultado: -309000 }],
      lancamento: [39000, 21000],
      porAnimal: { A1: [30000, 9000, 21000], A2: [30000, 30000, 0] },
      pastoB: [60000, 39000, 21000],
    });
  });

  test('achado 2, ' + como + ': a venda de A1 corrigida de 20/06 para 10/06 depois do rateio por dias deixa os 10 dias entre as duas datas sem alocar (R$ 100,00); a venda fica com os 9 dias (R$ 90,00) e o resultado de R$ 910,00', () => {
    const { s, id, comp, lancar } = pastoArrendado(49000);
    s.hoje('2027-06-20');
    const venda = s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-20', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: id.A1 }], parcelas: [{ data_vencimento: '2027-06-20' }] });
    s.hoje('2027-07-01');
    const F = lancar();
    const rat = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-07-01', financial_id: F } });
    if (legado) semComposicao(s, rat.event_id);
    assert.deepEqual(numeros(s, id, F).porAnimal, { A1: [19000, 19000, 0], A2: [30000, 30000, 0] }, 'A1 com 19 dias (01 a 19/06), A2 com 30');
    s.hoje('2027-07-05');
    s.ok('evento.corrigir', { event_id: venda.event_id, justificativa: 'Saiu em 10/06', mudanca: { campos: { event_date: '2027-06-10' } } }, C.TODOS);
    assert.deepEqual(numeros(s, id, F), {
      A1: [{ saida: '2027-06-10', alimentacao: 9000, resultado: 91000 }],
      lancamento: [39000, 10000],
      porAnimal: { A1: [19000, 9000, 10000], A2: [30000, 30000, 0] },
      pastoB: [49000, 39000, 10000],
    });
  });

  test('achado 2, ' + como + ': a venda em 10/06 e a volta em 20/06 lançadas depois do rateio repartem o trecho de junho de A1 pelos dias em D — 9 dias na passagem vendida, 10 sem alocar, 11 na volta', () => {
    const { s, id, comp, lancar } = pastoArrendado(60000);
    s.hoje('2027-07-01');
    const F = lancar();
    const rat = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-07-01', financial_id: F } });
    if (legado) semComposicao(s, rat.event_id);
    s.hoje('2027-07-05');
    s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-10', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: id.A1 }], parcelas: [{ data_vencimento: '2027-06-10' }] }, C.TODOS);
    s.ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-06-20', description: 'Voltou do comprador' }, animais: [{ animal_id: id.A1, pasto_destino_id: S.PASTOS.B }] }, C.TODOS);
    const n = numeros(s, id, F);
    assert.deepEqual(n.A1.map((x) => [x.saida, x.alimentacao]), [['2027-06-10', 9000], [null, 11000]]);
    assert.deepEqual(n.lancamento, [50000, 10000]);
    assert.deepEqual(n.porAnimal.A1, [30000, 20000, 10000]);
  });
}

test('achado 2: a compra de A1 corrigida de 01/05 para 05/06 depois do rateio de junho deixa os 4 dias antes da entrada sem alocar, com e sem a composição (o mesmo número)', () => {
  const resultado = [false, true].map((legado) => {
    const s = C.montar('2027-05-01');
    const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
    s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz, area_hectares: 20 }, justificativa: 'Arrendado' });
    const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
    const c1 = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.B, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 300000 }, animais: [g('A1')], parcelas: [{ data_vencimento: '2027-05-01' }] });
    const c2 = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.B, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 300000 }, animais: [g('A2')], parcelas: [{ data_vencimento: '2027-05-01' }] }, C.TODOS);
    const id = { A1: c1.animais[0].animal_id, A2: c2.animais[0].animal_id };
    s.hoje('2027-07-01');
    const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 60000, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2027-06-01', competencia_fim: '2027-06-30', descricao: 'Arrendamento junho' }, parcelas: [{ data_vencimento: '2027-06-05', pago_em: '2027-06-05' }] });
    const F = s.finDo(l.event_id)[0].financial_id;
    const rat = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-07-01', financial_id: F } });
    if (legado) semComposicao(s, rat.event_id);
    s.hoje('2027-07-05');
    const ent = s.consulta('evento.obter', { event_id: c1.event_id }).correcao;
    ent.campos.event_date = '2027-06-05';
    ent.parcelas = [{ data_vencimento: '2027-06-05' }];
    s.ok('evento.corrigir', Object.assign({}, ent, { event_id: c1.event_id, justificativa: 'Chegou em 05/06' }), C.TODOS);
    const d = s.consulta('financeiro.lancamento', { financial_id: F });
    const a1 = d.alocacoes.find((a) => a.animal_id === id.A1);
    const custo = s.consulta('financeiro.custosAnimal', { animal_id: id.A1 });
    return { lancamento: [d.lancamento.alocado, d.lancamento.nao_alocado], A1: [a1.valor_alocado, a1.alocado_em_d, a1.nao_alocado], alimentacao: custo.animal.alimentacao };
  });
  assert.deepEqual(resultado[0], { lancamento: [56000, 4000], A1: [30000, 26000, 4000], alimentacao: 26000 }, 'com a composição: 26 dias (05 a 30/06) na passagem, 4 sem alocar');
  assert.deepEqual(resultado[1], resultado[0], 'sem a composição, o mesmo número');
});

// ------------------------------------------------------------------ achado 1 ----
/**
 * O roteiro do revisor: A1 (nascido em 10/05/2025) e A2 (01/12/2025) comprados para o Pasto A em 01/03/2027; o serviço veterinário de
 * abril (R$ 300,00) rateado em 02/05 pelos dias na categoria Garrote; A1 vendido em 16/04. O rateio sem a composição (o antigo).
 */
function categoriaLegado(volta) {
  const s = C.montar('2027-03-01');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Forn', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Comp', tipos: 'COMPRADOR' } }).partner_id;
  const an = (b, nasc) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, data_nascimento: nasc, data_nascimento_confianca: 'CONFIRMADA', valor_individual: 300000 });
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-03-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 600000 }, animais: [an('A1', '2025-05-10'), an('A2', '2025-12-01')], parcelas: [{ data_vencimento: '2027-03-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  const cat = (cod) => s.tabela('CATEGORIAS').find((c) => c.codigo === cod).category_id;
  C.hoje(s, '2027-04-16');
  const lf = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-04-01', conta_id: s.conta('SERVICOS_VETERINARIOS'), valor: 30000, competencia_inicio: '2027-04-01', competencia_fim: '2027-04-30', descricao: 'Assistência de abril' }, parcelas: [{ data_vencimento: '2027-04-01', pago_em: '2027-04-01' }] });
  const F = s.finDo(lf.event_id)[0].financial_id;
  const venda = volta ? '2027-04-10' : '2027-04-16';
  C.hoje(s, venda);
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: venda, partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: id.A1 }], parcelas: [{ data_vencimento: venda }] }, C.TODOS);
  if (volta) {
    C.hoje(s, '2027-04-20');
    s.ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-04-20', description: 'Voltou do comprador' }, animais: [{ animal_id: id.A1, pasto_destino_id: S.PASTOS.A }] }, C.TODOS);
  }
  C.hoje(s, '2027-05-02');
  const rt = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-05-02', financial_id: F, criterio: 'DIAS_PERMANENCIA', escopo_tipo: 'CATEGORIA', category_id: cat('GARROTE') } });
  semComposicao(s, rt.event_id);
  // A faixa do Garrote passa a 12-23 meses e a do Novilho a 23-36: A1 faz 23 meses em 10/04.
  const mudarFaixas = (avisos) => s.api('categoria.salvar', { categorias: [{ category_id: cat('GARROTE'), campos: { idade_maxima_meses: 23 } }, { category_id: cat('NOVILHO'), campos: { idade_minima_meses: 23 } }] }, avisos);
  const retrato = (D) => ({
    custos: s.consulta('financeiro.custosAnimal', { data: D, situacao: 'TODOS' }).itens.map((i) => [i.brinco, i.entrada.data, i.custeio, i.resultado.valor]).sort((a, b) => (a.join() < b.join() ? -1 : 1)),
    detalhe: s.consulta('financeiro.lancamento', { financial_id: F }).alocacoes.map((a) => [a.brinco, a.valor_alocado, a.alocado_em_d, a.nao_alocado]),
    resultado: s.consulta('financeiro.resultado', { de: '2027-04-01', ate: '2027-04-30' }),
  });
  return { s, id, F, mudarFaixas, retrato };
}

test('achado 1: com abril fechado, mudar a faixa de idade do Garrote não muda o custo nem o resultado de A1 (que saiu em abril) pelo rateio antigo do escopo CATEGORIA, nem o custeio não alocado de abril: a recontagem do rateio antigo não lê a categoria de hoje', () => {
  const { s, mudarFaixas, retrato } = categoriaLegado(false);
  const antes = retrato('2027-05-02');
  assert.deepEqual(antes.custos.map((x) => [x[0], x[2], x[3]]), [['A1', 10000, 90000], ['A2', 20000, null]], 'A1 com 15 dias (R$ 100,00), A2 com 30 (R$ 200,00)');
  const fechado30 = retrato('2027-04-30');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2027-04', justificativa: 'Conferido com o extrato' }, FECHADO);
  const r = mudarFaixas(C.TODOS);
  assert.equal(r.ok, true, 'nenhum número de abril muda: a categoria nova não pede o aviso: ' + String(JSON.stringify(r.error)).slice(0, 400));
  C.semErro(s, 'depois da categoria');
  assert.deepEqual(retrato('2027-05-02'), antes, 'os números de hoje');
  assert.deepEqual(retrato('2027-04-30'), fechado30, 'os números de 30/04 (abril fechado)');
});

test('achado 1 (a regra de tempo, mês aberto): mudar a faixa da categoria não muda a parte de cada passagem de A1 no rateio antigo do escopo CATEGORIA — os dias de presença de cada passagem (9 e 11) repartem a base, antes e depois', () => {
  const { s, id, F, mudarFaixas, retrato } = categoriaLegado(true);
  const antes = retrato('2027-05-02');
  const a1 = () => s.consulta('financeiro.custosAnimal', { situacao: 'TODOS' }).itens.filter((i) => i.animal_id === id.A1).sort((a, b) => (a.entrada.data < b.entrada.data ? -1 : 1)).map((i) => [i.entrada.data, i.custeio]);
  const det = s.consulta('financeiro.lancamento', { financial_id: F }).alocacoes.find((a) => a.animal_id === id.A1);
  assert.equal(det.base_valor, 20, 'A1 com 20 dias no Garrote (01 a 09/04 e 20 a 30/04)');
  assert.deepEqual(a1(), [['2027-03-01', 5400], ['2027-04-20', 6600]], 'A1 com R$ 120,00 (20 de 50 dias): a passagem vendida com os 9 dias, a da volta com os 11');
  const r = mudarFaixas(C.TODOS);
  assert.equal(r.ok, true, String(JSON.stringify(r.error)).slice(0, 400));
  C.semErro(s, 'depois da categoria');
  assert.deepEqual(a1(), [['2027-03-01', 5400], ['2027-04-20', 6600]], 'a categoria de hoje não muda a parte de cada passagem');
  assert.deepEqual(retrato('2027-05-02'), antes);
});

// ------------------------------------------------------------------ achado 4 (o servidor do destino do toque) ----
test('achado 4: financeiro.custosAnimal com animal_id, data e entrada devolve a linha da lista daquela passagem naquela data (a fechada de quem voltou, não a aberta); entrada inválida ou sem passagem é recusada', () => {
  const { s, id, comp, lancar } = pastoArrendado(60000);
  s.hoje('2027-07-01');
  const F = lancar();
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-07-01', financial_id: F } });
  s.hoje('2027-07-05');
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-10', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: id.A1 }], parcelas: [{ data_vencimento: '2027-06-10' }] }, C.TODOS);
  s.ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-06-20', description: 'Voltou do comprador' }, animais: [{ animal_id: id.A1, pasto_destino_id: S.PASTOS.B }] }, C.TODOS);
  for (const D of ['2027-06-30', '2027-07-05']) {
    const lista = s.consulta('financeiro.custosAnimal', { data: D }).itens.filter((i) => i.animal_id === id.A1);
    assert.equal(lista.length, 2, D + ': as duas passagens de A1 na lista');
    lista.forEach((linha) => {
      const r = s.consulta('financeiro.custosAnimal', { animal_id: id.A1, data: D, entrada: linha.entrada.data });
      assert.deepEqual(r.animal, linha, D + ': a passagem de ' + linha.entrada.data + ' é a linha da lista');
      const desta = r.lancamentos.filter((x) => x.passagem_atual);
      const soma = () => desta.filter((x) => x.natureza === 'CUSTEIO').reduce((t, x) => t + x.valor_alocado, 0);
      assert.equal(soma(), linha.custeio, D + ': os lançamentos marcados como desta passagem somam o custeio dela');
    });
  }
  // Sem a entrada, a passagem em D (a aberta, a última que começou até D), como antes.
  const semEntrada = s.consulta('financeiro.custosAnimal', { animal_id: id.A1, data: '2027-07-05' });
  assert.equal(semEntrada.animal.entrada.data, '2027-06-20');
  const e1 = s.falha('financeiro.custosAnimal', { animal_id: id.A1, data: '2027-07-05', entrada: '2027-13-01' });
  assert.equal(e1.code, 'VALIDATION');
  assert.equal(e1.details[0].codigo, 'FORMATO_INVALIDO');
  assert.equal(e1.details[0].campo, 'entrada');
  const e2 = s.falha('financeiro.custosAnimal', { animal_id: id.A1, data: '2027-07-05', entrada: '2027-05-02' });
  assert.equal(e2.code, 'NOT_FOUND');
  assert.match(e2.message, /não tem, até 05\/07\/2027, uma passagem pela fazenda que começou em 02\/05\/2027/);
  // A passagem que começou depois de D não existe em D.
  const e3 = s.falha('financeiro.custosAnimal', { animal_id: id.A1, data: '2027-06-15', entrada: '2027-06-20' });
  assert.equal(e3.code, 'NOT_FOUND');
});
