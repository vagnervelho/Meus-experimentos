'use strict';
/**
 * Fuzz das Fases 1 a 5, passada 1 (CONTRATOS, seção 80.6, achado 3): a parte da passagem encerrada de um rateio por dias não muda com um
 * fato posterior à saída. A semente 14820429 achou: o rateio por dias de permanência gravado com A1 no rebanho o período inteiro
 * (243 dias), a venda de A1 lançada depois (a passagem fechada fica com os 99 dias até a véspera da venda, e os 144 dias depois dela
 * ficam sem passagem: custeio não alocado), e a volta de A1 no dia seguinte à venda — os 143 dias depois dela passam para a passagem
 * nova, 1 dia continua sem passagem. Repartido o valor de A1 (R$ 45,25) pelo maior resto entre os baldes, a passagem fechada tinha
 * R$ 18,44 antes da volta e R$ 18,43 depois: o centavo da sobra dependia de como os dias DEPOIS da saída se dividiam. Agora a parte
 * de cada passagem é o acumulado arredondado até ela menos o até a anterior, na ordem das passagens, e a parte sem passagem fica com o
 * resto (`Conciliacao.repartir_`): a passagem fechada só depende dos dias dela, dos das anteriores e da base gravada. O caminho do
 * achado, escrito antes do conserto (falhava na asserção da passagem encerrada: R$ 18,43 depois da volta), pela api(), com a
 * integridade e a projeção conferidas depois de cada comando aceito.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20 });

/** A1 comprado em 01/01/2027 para o Pasto A; R$ 45,25 de outros gastos rateados por dias de 12/01 a 11/09 só para A1, com ele no rebanho. */
function base() {
  const s = C.montar('2027-01-01');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigo', tipos: 'COMPRADOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-01-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 300000 }, animais: [g('A1')], parcelas: [{ data_vencimento: '2027-01-01' }] });
  const A1 = cp.animais[0].animal_id;
  s.hoje('2027-09-30');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-03-13', conta_id: s.conta('OUTROS_GASTOS'), valor: 4525, descricao: 'Manutenção do cocho' }, parcelas: [{ data_vencimento: '2027-03-20' }] });
  const F = s.finDo(l.event_id)[0].financial_id;
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-09-30', financial_id: F, criterio: 'DIAS_PERMANENCIA', escopo_tipo: 'LISTA', periodo_inicio: '2027-01-12', periodo_fim: '2027-09-11' }, animais_rateio: [{ animal_id: A1 }] });
  return { s, A1, F, comp };
}
/** O custeio de cada passagem de A1 (na ordem) e o alocado e o não alocado do lançamento hoje. */
function numeros(s, A1, F) {
  const itens = s.consulta('financeiro.custosAnimal', { situacao: 'TODOS' }).itens.filter((i) => i.animal_id === A1).sort((a, b) => (a.entrada.data < b.entrada.data ? -1 : 1));
  const d = s.consulta('financeiro.lancamento', { financial_id: F });
  return { passagens: itens.map((x) => [x.entrada.data, x.saida ? x.saida.data : null, x.custeio]), lancamento: [d.lancamento.alocado, d.lancamento.nao_alocado] };
}

test('achado 3 (semente 14820429): a volta de A1 no dia seguinte à venda não muda a parte da passagem vendida no rateio por dias (R$ 18,44 dos 99 dias), só reparte os 144 dias depois da venda entre a volta e o dia sem passagem', () => {
  const { s, A1, F, comp } = base();
  assert.deepEqual(numeros(s, A1, F), { passagens: [['2027-01-01', null, 4525]], lancamento: [4525, 0] }, 'A1 no rebanho os 243 dias');
  s.hoje('2027-10-05');
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-04-21', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: A1 }], parcelas: [{ data_vencimento: '2027-04-21' }] }, C.TODOS);
  // 4525 × 99 ÷ 243 = 1843,52: a passagem vendida fica com R$ 18,44; os 144 dias depois da venda, sem passagem (R$ 26,81).
  const antes = numeros(s, A1, F);
  assert.deepEqual(antes, { passagens: [['2027-01-01', '2027-04-21', 1844]], lancamento: [1844, 2681] });
  s.ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-04-22', description: 'Voltou do comprador' }, animais: [{ animal_id: A1, pasto_destino_id: S.PASTOS.A }] }, C.TODOS);
  const depois = numeros(s, A1, F);
  assert.deepEqual(depois.passagens[0], antes.passagens[0], 'a passagem encerrada em 21/04 não muda com a volta de 22/04');
  // O acumulado na ordem das passagens: 99 dias → 1844; 99 + 143 = 242 dias → 4525 × 242 ÷ 243 = 4506,38 → 4506 (a volta com
  // 4506 − 1844 = 2662); o dia 21/04, sem passagem, com o resto: 4525 − 4506 = 19.
  assert.deepEqual(depois, { passagens: [['2027-01-01', '2027-04-21', 1844], ['2027-04-22', null, 2662]], lancamento: [4506, 19] });
});

test('achado 3: a regra do acumulado na ordem das passagens — a parte de cada passagem é a mesma com qualquer fato posterior à saída dela, e o total do animal fecha centavo a centavo', () => {
  const { s, A1, F, comp } = base();
  s.hoje('2027-10-05');
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-04-21', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, animais: [{ animal_id: A1 }], parcelas: [{ data_vencimento: '2027-04-21' }] }, C.TODOS);
  const volta = s.ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-06-10', description: 'Voltou do comprador' }, animais: [{ animal_id: A1, pasto_destino_id: S.PASTOS.A }] }, C.TODOS);
  // A volta em 10/06: 50 dias sem passagem (21/04 a 09/06) e 94 na volta; acumulado 99 → 1844, 99 + 94 = 193 → 4525 × 193 ÷ 243 =
  // 3593,93 → 3594: a volta com 3594 − 1844 = 1750, sem passagem o resto, 4525 − 3594 = 931.
  assert.deepEqual(numeros(s, A1, F), { passagens: [['2027-01-01', '2027-04-21', 1844], ['2027-06-10', null, 1750]], lancamento: [3594, 931] });
  // A volta corrigida para 22/04 e depois estornada: a passagem vendida continua com os mesmos R$ 18,44.
  const corr = s.ok('evento.corrigir', { event_id: volta.event_id, justificativa: 'Voltou no dia seguinte', mudanca: { campos: { event_date: '2027-04-22' } } }, C.TODOS);
  assert.deepEqual(numeros(s, A1, F), { passagens: [['2027-01-01', '2027-04-21', 1844], ['2027-04-22', null, 2662]], lancamento: [4506, 19] });
  s.ok('evento.estornar', { event_id: corr.event_id, justificativa: 'Não voltou' }, C.TODOS);
  assert.deepEqual(numeros(s, A1, F), { passagens: [['2027-01-01', '2027-04-21', 1844]], lancamento: [1844, 2681] });
});
