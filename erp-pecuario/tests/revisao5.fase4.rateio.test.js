'use strict';
/**
 * Fase 4, conserto da revisão (rodada 5; CONTRATOS, seção 68): a parte de uma alocação que em D não está em passagem nenhuma. A ficha
 * (bloco H) e o custo do animal a marcam como sem alocar (não "de passagem anterior"); o detalhe do lançamento mostra, por animal, o
 * alocado em D e o sem alocar, que somam o do lançamento; o rateio por dias sem a composição (o gravado antes dela, ou com ela apagada
 * à mão) deixa sem passagem os dias que em D não estão em passagem nenhuma; a lista dos lançamentos diz a data em que o alocado foi
 * contado; os trechos que mudam dentro da mesma passagem não deixam o rateio desatualizado. Cada teste é o caminho do achado, escrito
 * antes do conserto, pela api(), com a integridade e a projeção conferidas depois de cada comando aceito.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const FECHADO = C.TODOS.concat(['PERIODO_BLOQUEADO']);
const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20 });

/**
 * O caso do achado 1 da rodada 4: A1 e A2 no Pasto B (arrendado) desde 01/05/2027; A1 vendido em 10/06 e de volta em 20/07; o
 * arrendamento de jun-jul (R$ 1.220,00) rateado pelos dias em 01/08.
 */
function voltaERateio() {
  const s = C.montar('2027-05-01');
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz, area_hectares: 20 }, justificativa: 'Arrendado' });
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigo', tipos: 'COMPRADOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.B, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 600000 }, animais: [g('A1'), g('A2')], parcelas: [{ data_vencimento: '2027-05-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.hoje('2027-06-10');
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-10', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: id.A1 }], parcelas: [{ data_vencimento: '2027-06-10' }] });
  s.hoje('2027-07-20');
  const volta = s.ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-07-20', description: 'Voltou do comprador' }, animais: [{ animal_id: id.A1, pasto_destino_id: S.PASTOS.B }] }, C.TODOS);
  s.hoje('2027-08-01');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 122000, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2027-06-01', competencia_fim: '2027-07-31', descricao: 'Arrendamento jun-jul' }, parcelas: [{ data_vencimento: '2027-06-05', pago_em: '2027-06-05' }] });
  const F = s.finDo(l.event_id)[0].financial_id;
  const rat = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-08-01', financial_id: F } });
  return { s, id, F, volta, rat };
}
/** O bloco H da ficha (o objeto com `lancamentos_anteriores`). */
function blocoH(s, animalId) {
  const f = s.consulta('animal.ficha', { animal_id: animalId });
  let H = null;
  (function walk(o) { if (!o || typeof o !== 'object' || H) return; if ('lancamentos_anteriores' in o && 'lancamentos' in o) { H = o; return; } Object.values(o).forEach(walk); })(f);
  return H;
}

// ------------------------------------------------------------------ achados 8 e 15 ----
test('achados 8 e 15: estornada a volta de A1, a parte do arrendamento dos dias depois da venda fica sem alocar: a ficha a marca como sem passagem (não "de passagem anterior"), o custo do animal também, e o detalhe do lançamento mostra o alocado e o sem alocar de cada animal, que somam o lançamento', () => {
  const { s, id, F, volta } = voltaERateio();
  s.hoje('2027-08-05');
  s.ok('evento.estornar', { event_id: volta.event_id, justificativa: 'Não voltou' }, C.TODOS);
  const H = blocoH(s, id.A1);
  assert.equal(H.lancamentos_anteriores, 0, 'A1 tem uma passagem só: não há lançamento de passagem anterior');
  const arr = H.lancamentos.filter((x) => x.financial_id === F);
  assert.equal(arr.length, 2, JSON.stringify(arr));
  const sem = arr.find((x) => x.sem_passagem === true);
  const atual = arr.find((x) => x.passagem_atual === true);
  assert.ok(sem && atual, JSON.stringify(arr));
  assert.equal(sem.passagem_atual, false);
  assert.equal(sem.valor_alocado, 17854, 'os 12 dias de A1 depois da venda');
  assert.equal(atual.valor_alocado, 13390);
  assert.deepEqual(H.sem_passagem, { n: 1, valor: 17854 }, 'o total sem alocar do animal, pelo servidor');
  const ca = s.consulta('financeiro.custosAnimal', { animal_id: id.A1 });
  assert.equal(ca.anteriores, 0);
  assert.ok(ca.lancamentos.some((x) => x.financial_id === F && x.sem_passagem === true));
  // O detalhe do lançamento: alocado R$ 1.041,46 e sem alocar R$ 178,54, e a tabela das alocações diz o mesmo por animal.
  const det = s.consulta('financeiro.lancamento', { financial_id: F });
  assert.deepEqual([det.lancamento.alocado, det.lancamento.nao_alocado], [104146, 17854]);
  assert.equal(det.lancamento.alocado_em, '2027-08-05', 'a data em que o alocado foi contado (hoje)');
  const porAnimal = Object.fromEntries(det.alocacoes.map((a) => [a.animal_id, [a.valor_alocado, a.alocado_em_d, a.nao_alocado]]));
  assert.deepEqual(porAnimal[id.A1], [31244, 13390, 17854]);
  assert.deepEqual(porAnimal[id.A2], [90756, 90756, 0]);
  assert.equal(det.alocacoes.reduce((t, a) => t + a.alocado_em_d, 0), det.lancamento.alocado);
  assert.equal(det.alocacoes.reduce((t, a) => t + a.nao_alocado, 0) + (122000 - det.alocacoes.reduce((t, a) => t + a.valor_alocado, 0)), det.lancamento.nao_alocado);
});

// ------------------------------------------------------------------ achado 9 ----
test('achado 9: o rateio por dias SEM a composição (apagada à mão, ou gravado antes dela): estornada a volta de A1, os 12 dias que em D não estão em passagem nenhuma ficam sem alocar — a passagem vendida fica com os 9 dias dela (R$ 133,90), não com 21 (R$ 312,44)', () => {
  const { s, id, F, volta, rat } = voltaERateio();
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === rat.event_id);
  const pj = JSON.parse(JSON.stringify(ev.payload_json));
  delete pj.composicao_dias;
  s.editar('EVENTOS', ev.event_id, 'payload_json', JSON.stringify(pj));
  C.semErro(s, 'o rateio sem a composição (o antigo) não é dado quebrado');
  const vendida = () => s.consulta('financeiro.custosAnimal', { situacao: 'TODOS' }).itens.filter((x) => x.animal_id === id.A1).sort((a, b) => (a.entrada.data < b.entrada.data ? -1 : 1))[0];
  const naoAlocadoB = () => s.consulta('financeiro.custosAnimal', { visao: 'PASTOS', de: '2027-06-01' }).pastos.find((p) => p.pasture_id === S.PASTOS.B).nao_alocado;
  s.hoje('2027-08-05');
  s.ok('evento.estornar', { event_id: volta.event_id, justificativa: 'Não voltou' }, C.TODOS);
  const p = vendida();
  assert.equal(p.saida.data, '2027-06-10');
  assert.equal(p.alimentacao, 13390, 'os 9 dias de junho em que A1 estava no Pasto B, pelos dias recontados em D');
  assert.equal(naoAlocadoB(), 17854, 'os 12 dias que em D não estão em passagem nenhuma: custeio não alocado');
  const det = s.consulta('financeiro.lancamento', { financial_id: F });
  assert.deepEqual([det.lancamento.alocado, det.lancamento.nao_alocado], [104146, 17854]);
  C.semErro(s, 'depois do estorno');
});

test('achado 9: com junho fechado, o mesmo estorno da volta (rateio sem a composição) não muda a venda de junho: ela fica com os 9 dias (R$ 133,90) antes e depois, e o estorno de julho é aceito sem PERIODO_BLOQUEADO', () => {
  const { s, id, volta, rat } = voltaERateio();
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === rat.event_id);
  const pj = JSON.parse(JSON.stringify(ev.payload_json));
  delete pj.composicao_dias;
  s.editar('EVENTOS', ev.event_id, 'payload_json', JSON.stringify(pj));
  s.hoje('2027-08-05');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2027-06', justificativa: 'Conferido' }, FECHADO);
  const vendida = () => s.consulta('financeiro.custosAnimal', { situacao: 'TODOS' }).itens.filter((x) => x.animal_id === id.A1).sort((a, b) => (a.entrada.data < b.entrada.data ? -1 : 1))[0];
  assert.equal(vendida().alimentacao, 13390, 'com a volta, a passagem vendida tem os 9 dias de junho');
  // Sem a composição, antes do conserto os 12 dias depois da saída iam para a passagem vendida (R$ 312,44): o estorno mudava junho
  // fechado e pedia o aviso. Agora eles ficam sem passagem (custeio não alocado de D) e nenhum número de junho muda.
  const r = s.api('evento.estornar', { event_id: volta.event_id, justificativa: 'Não voltou' }, C.TODOS);
  assert.equal(r.ok, true, 'o estorno de julho não muda o fechado: ' + String(JSON.stringify(r.error)).slice(0, 400));
  C.semErro(s, 'depois do estorno');
  assert.equal(vendida().alimentacao, 13390);
});

test('achado 9 (o limite do conserto): no rateio por dias SEM a composição, os dias que faltam na recontagem em D mas em que o animal estava no rebanho (a transferência para outro pasto lançada depois do rateio) continuam do animal — só os dias fora de toda passagem ficam sem alocar; o rateio fica desatualizado', () => {
  const s = C.montar('2027-05-01');
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz, area_hectares: 20 }, justificativa: 'Arrendado' });
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.B, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 600000 }, animais: [g('A1'), g('A2')], parcelas: [{ data_vencimento: '2027-05-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.hoje('2027-07-01');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 60000, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2027-06-01', competencia_fim: '2027-06-30', descricao: 'Arrendamento junho' }, parcelas: [{ data_vencimento: '2027-06-05', pago_em: '2027-06-05' }] });
  const F = s.finDo(l.event_id)[0].financial_id;
  const rat = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-07-01', financial_id: F } });
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === rat.event_id);
  const pj = JSON.parse(JSON.stringify(ev.payload_json));
  delete pj.composicao_dias;
  s.editar('EVENTOS', ev.event_id, 'payload_json', JSON.stringify(pj));
  C.semErro(s, 'o rateio sem a composição (o antigo) não é dado quebrado');
  const custoA2 = () => s.consulta('financeiro.custosAnimal', { animal_id: id.A2 }).lancamentos.filter((x) => x.financial_id === F).map((x) => [x.valor_alocado, x.passagem_atual, x.sem_passagem]);
  const det = () => { const d = s.consulta('financeiro.lancamento', { financial_id: F }); return [d.lancamento.alocado, d.lancamento.nao_alocado]; };
  assert.deepEqual(custoA2(), [[30000, true, false]]);
  assert.deepEqual(det(), [60000, 0]);
  // A2 foi para o Pasto A em 20/06 (lançado em 05/07): em D, 19 dias no Pasto B, mas o mês inteiro no rebanho, na mesma passagem.
  s.hoje('2027-07-05');
  s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2027-06-20', pasto_origem_id: S.PASTOS.B, pasto_destino_id: S.PASTOS.A }, animais: [{ animal_id: id.A2 }] }, C.TODOS);
  assert.deepEqual(custoA2(), [[30000, true, false]], 'A2 estava no rebanho o mês inteiro: o custo dele fica, até um rateio novo');
  assert.deepEqual(det(), [60000, 0], 'nada vira não alocado sem um rateio novo');
  const desat = s.consulta('financeiro.lancamento', { financial_id: F }).rateios.find((x) => x.vigente).desatualizado;
  assert.ok(desat && desat.diferencas.some((d) => d.animal_id === id.A2 && d.gravada === 30 && d.hoje === 19), JSON.stringify(desat));
  C.semErro(s, 'depois da transferência');
});

test('achado 9 (o limite do conserto): no rateio por dias SEM a composição, os dias que faltam dentro da passagem da volta (a transferência dela lançada depois do rateio) não vão para a passagem vendida, que tem todos os dias dela contados', () => {
  const s = C.montar('2027-05-01');
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz, area_hectares: 20 }, justificativa: 'Arrendado' });
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigo', tipos: 'COMPRADOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.B, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 600000 }, animais: [g('A1'), g('A2')], parcelas: [{ data_vencimento: '2027-05-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.hoje('2027-06-10');
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-10', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: id.A1 }], parcelas: [{ data_vencimento: '2027-06-10' }] });
  s.hoje('2027-06-12');
  s.ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-06-12', description: 'Voltou do comprador' }, animais: [{ animal_id: id.A1, pasto_destino_id: S.PASTOS.B }] }, C.TODOS);
  s.hoje('2027-07-01');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 60000, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2027-06-01', competencia_fim: '2027-06-30', descricao: 'Arrendamento junho' }, parcelas: [{ data_vencimento: '2027-06-05', pago_em: '2027-06-05' }] });
  const F = s.finDo(l.event_id)[0].financial_id;
  const rat = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-07-01', financial_id: F } });
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === rat.event_id);
  const pj = JSON.parse(JSON.stringify(ev.payload_json));
  delete pj.composicao_dias;
  s.editar('EVENTOS', ev.event_id, 'payload_json', JSON.stringify(pj));
  C.semErro(s, 'o rateio sem a composição');
  const passagens = () => s.consulta('financeiro.custosAnimal', { situacao: 'TODOS' }).itens.filter((x) => x.animal_id === id.A1).sort((a, b) => (a.entrada.data < b.entrada.data ? -1 : 1)).map((x) => x.alimentacao);
  const antes = passagens();
  assert.equal(antes.length, 2);
  // A1 foi para o Pasto A em 20/06, na passagem da volta (lançado em 05/07): faltam 11 dias de A1 no Pasto B, todos dentro dela.
  s.hoje('2027-07-05');
  s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2027-06-20', pasto_origem_id: S.PASTOS.B, pasto_destino_id: S.PASTOS.A }, animais: [{ animal_id: id.A1 }] }, C.TODOS);
  const depois = passagens();
  assert.equal(depois[0], antes[0], 'a passagem vendida fica com os 9 dias dela: os dias que faltam não são dela');
  const p = s.consulta('financeiro.custosAnimal', { visao: 'PASTOS', de: '2027-06-01' }).pastos.find((x) => x.pasture_id === S.PASTOS.B);
  assert.equal(p.alocado + p.nao_alocado, p.custo, 'nenhum centavo criado nem perdido');
  C.semErro(s, 'depois da transferência');
});

// ------------------------------------------------------------------ achado 12 ----
test('achado 12: a lista dos lançamentos diz a data em que o alocado e o sem alocar foram contados (o "até" do filtro, ou hoje); o detalhe, a de hoje', () => {
  const s = C.montar('2027-05-01');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Forn', tipos: 'FORNECEDOR' } }).partner_id;
  s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 600000 }, animais: [Object.assign(g('K1'), { valor_individual: 300000 }), Object.assign(g('K2'), { valor_individual: 300000 })], parcelas: [{ data_vencimento: '2027-05-01' }] });
  s.hoje('2027-06-10');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-10', conta_id: s.conta('MANUTENCAO_PASTOS'), valor: 60000, pasture_id: S.PASTOS.A, partner_id: forn, descricao: 'Roçada de junho' }, parcelas: [{ data_vencimento: '2027-06-10' }] });
  const fid = s.finDo(l.event_id)[0].financial_id;
  s.hoje('2027-07-10');
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-07-10', financial_id: fid, criterio: 'CABECAS', escopo_tipo: 'PASTO', pasture_id: S.PASTOS.A, justificativa_rateio: 'Os bois do pasto' } });
  const lista = s.consulta('financeiro.lancamentos', { de: '2027-06-01', ate: '2027-06-30' });
  assert.equal(lista.alocado_em, '2027-06-30', 'a lista conta o alocado no "até" do filtro');
  const it = lista.itens.find((x) => x.financial_id === fid);
  assert.deepEqual([it.nao_alocado, it.alocado_em], [60000, '2027-06-30'], 'o rateio de 10/07 ainda não valia em 30/06');
  const hoje = s.consulta('financeiro.lancamentos', {});
  assert.equal(hoje.alocado_em, '2027-07-10', 'sem o filtro, hoje');
  assert.equal(hoje.itens.find((x) => x.financial_id === fid).nao_alocado, 0);
  const det = s.consulta('financeiro.lancamento', { financial_id: fid }).lancamento;
  assert.deepEqual([det.nao_alocado, det.alocado_em], [0, '2027-07-10']);
});

// ------------------------------------------------------------------ achado 17 ----
test('achado 17: a saída e a volta ao pasto corrigidas pelo mesmo número de dias, dentro da mesma passagem pela fazenda, não deixam o rateio desatualizado: a parte de cada passagem e o rateio refeito são os mesmos (os dias passados de uma passagem para outra continuam desatualizando: rodada 4)', () => {
  const s = C.montar('2027-05-01');
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz, area_hectares: 20 }, justificativa: 'Arrendado' });
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.B, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 600000 }, animais: [g('A1'), g('A2')], parcelas: [{ data_vencimento: '2027-05-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.hoje('2027-06-10');
  const sai = s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2027-06-10', pasto_origem_id: S.PASTOS.B, pasto_destino_id: S.PASTOS.A }, animais: [{ animal_id: id.A2 }] }, C.TODOS);
  s.hoje('2027-06-20');
  const volta = s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2027-06-20', pasto_origem_id: S.PASTOS.A, pasto_destino_id: S.PASTOS.B }, animais: [{ animal_id: id.A2 }] }, C.TODOS);
  s.hoje('2027-07-05');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 60000, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2027-06-01', competencia_fim: '2027-06-30', descricao: 'Arrendamento junho' }, parcelas: [{ data_vencimento: '2027-06-05', pago_em: '2027-06-05' }] });
  const F = s.finDo(l.event_id)[0].financial_id;
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-07-05', financial_id: F } });
  const desat = () => {
    const det = s.consulta('financeiro.lancamento', { financial_id: F });
    const al = s.consulta('alerta.listar', {}).alertas.filter((a) => a.codigo === 'RATEIO_DESATUALIZADO');
    const base = s.integridade().achados.filter((a) => a.checagem === 'BASE_RATEIO');
    return [det.rateios.find((x) => x.vigente).desatualizado, al.length, base.length];
  };
  assert.deepEqual(desat(), [null, 0, 0]);
  s.hoje('2027-07-06');
  s.ok('evento.corrigir', { event_id: sai.event_id, justificativa: 'Saiu dois dias depois', mudanca: { campos: { event_date: '2027-06-12' } } }, C.TODOS);
  s.ok('evento.corrigir', { event_id: volta.event_id, justificativa: 'Voltou dois dias depois', mudanca: { campos: { event_date: '2027-06-22' } } }, C.TODOS);
  assert.deepEqual(desat(), [null, 0, 0], 'os mesmos 20 dias de A2, na mesma passagem pela fazenda: nada a refazer');
});
