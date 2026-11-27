'use strict';
/**
 * Fuzz das Fases 1 a 4, passada 1 (CONTRATOS, seção 61): o modelo das três visões do teste aleatório (funções puras de
 * tests/apoio-fuzz.js) conferido contra os números do 07, seções 1.1 e 2.2, e as sequências mínimas achadas pelo teste aleatório,
 * fixadas depois do conserto. Cada sequência roda pela api() num sistema novo, com o MESMO oráculo do teste aleatório depois de
 * cada passo (integridade, projeção = reconstrução, financeiro, replay independente, efeito pedido, o modelo das três visões, as
 * alocações, o rateio desatualizado, as dependências e o cadastro que não muda número) e confere o desfecho de cada passo. Os
 * identificadores vão por símbolo: "@b:6" é o animal de brinco 6 do rebanho de base, "@k.eN" o evento e "@k.mN" o lançamento que
 * o passo k criou, "@conta" a conta de serviços veterinários.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('./apoio-fuzz');

const AVISOS = F.AVISOS;
const passo = (k, rota, dados, extra) => Object.assign({ k, rota, dados, avisos: AVISOS, aceitar: true }, extra || {});
const reais = (r) => Math.round(r * 100);

test('modelo das três visões: a identidade fecha nas três datas do caso do 07, seção 2.2, e no arrendamento anual da 2.1', () => {
  const t = (o) => Object.assign({ resultado_acumulado: 0, caixa_acumulado: 0, a_receber: 0, a_pagar: 0, custo_rebanho_ativo: 0, insumos_estoque: 0, despesa_antecipada: 0, saldo_abertura: 0, nao_operacional: 0 }, o);
  const casos = [
    t({ resultado_acumulado: reais(-3787.33), caixa_acumulado: reais(-9975), custo_rebanho_ativo: reais(6166.67), insumos_estoque: reais(21) }),
    t({ resultado_acumulado: reais(1708.40), caixa_acumulado: reais(-9975), a_receber: reais(11840), a_pagar: reais(177.60), insumos_estoque: reais(21) }),
    t({ resultado_acumulado: reais(1708.40), caixa_acumulado: reais(1687.40), insumos_estoque: reais(21) }),
    // 07, 2.1: o arrendamento anual de R$ 24.000,00 pago em 05/01, em 31/03: resultado −5.917,81 = caixa −24.000,00 + 18.082,19.
    t({ resultado_acumulado: reais(-5917.81), caixa_acumulado: reais(-24000), despesa_antecipada: reais(18082.19) }),
  ];
  casos.forEach((x) => assert.deepEqual(F.identidadeDasVisoes(x), { esquerda: x.resultado_acumulado, direita: x.resultado_acumulado, diferenca: 0, fecha: true }));
  // Um centavo a mais em qualquer termo da direita abre a identidade, com o sinal da fórmula.
  assert.equal(F.identidadeDasVisoes(Object.assign({}, casos[1], { a_pagar: casos[1].a_pagar + 1 })).diferenca, 1);
  assert.equal(F.identidadeDasVisoes(Object.assign({}, casos[0], { custo_rebanho_ativo: casos[0].custo_rebanho_ativo + 1 })).diferenca, -1);
  assert.throws(() => F.identidadeDasVisoes(Object.assign({}, casos[2], { caixa_acumulado: 1.5 })), /inteiro de centavos/);
});

test('modelo das três visões: a competência por período mês a mês pelo maior resto (07, 1.1) e a parte até um dia do mês', () => {
  const ano = F.competenciaPorMes(2400000, '2027-01-01', '2027-12-31');
  assert.equal(ano.length, 12);
  assert.equal(ano.find((m) => m.mes === '2027-03').valor, 203836, 'março = 24.000,00 × 31 ÷ 365 = R$ 2.038,36');
  assert.equal(ano.reduce((s, m) => s + m.valor, 0), 2400000, 'o ano fecha em R$ 24.000,00, sem o centavo a mais do arredondamento mês a mês');
  // No empate de resto, o mês mais antigo recebe o centavo: R$ 0,02 em 3 meses de 31 dias (jan, mar e mai de 2027 não são
  // seguidos; aqui, de 01/03 a 31/05: 31, 30 e 31 dias).
  const tres = F.competenciaPorMes(2, '2027-03-01', '2027-05-31');
  assert.deepEqual(tres.map((m) => m.valor), [1, 0, 1], 'restos 62, 60 e 62 de 92: os dois maiores, março antes de maio');
  const l = { valor: 2400000, data: '2027-01-01', ini: '2027-01-01', fim: '2027-12-31' };
  const fev = ano.find((m) => m.mes === '2027-02').valor;
  const jan = ano.find((m) => m.mes === '2027-01').valor;
  assert.equal(F.competenciaAteModelo(l, '2027-03-31'), jan + fev + 203836, 'até 31/03: janeiro, fevereiro e março inteiros');
  assert.equal(F.competenciaAteModelo(l, '2027-12-31'), 2400000);
  assert.equal(F.competenciaAteModelo(l, '2026-12-31'), 0);
  // Dentro do mês, a parte do mês dividida pelos dias (os centavos que sobram para os primeiros dias): até 01/03, 1 dia de 31.
  assert.equal(F.competenciaAteModelo(l, '2027-03-01') - jan - fev, Math.floor(203836 / 31) + 1);
  assert.equal(F.competenciaAteModelo({ valor: 500, data: '2027-02-10' }, '2027-02-09'), 0, 'sem período: a competência inteira no dia');
  assert.equal(F.competenciaAteModelo({ valor: 500, data: '2027-02-10' }, '2027-02-10'), 500);
});

const avulso = (k, valor, data) => passo(k, 'evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: data || '2026-03-10', conta_id: '@conta', valor: valor || 90000, descricao: 'Visita da veterinária' }, parcelas: [{ data_vencimento: '2026-04-10' }] });
const rateio = (k, campos, animais) => passo(k, 'evento.registrar', Object.assign({ tipo: 'RATEIO', campos: Object.assign({ event_date: '2026-03-20', financial_id: '@0.m0', criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-03-10' }, campos) }, animais ? { animais_rateio: animais.map((id) => ({ animal_id: id })) } : {}));

const CASOS = [
  {
    // Semente 4400205 (assinatura da trava: CONFLICT INTEGRIDADE_ALOCACAO_DIRETA, no sistema): o rateio de parte do lançamento
    // a um animal só (DIRETO com o valor a ratear menor que o lançamento) era recusado pela trava — o projetor punha o animal no
    // FINANCEIRO.animal_id, e a invariante 12 (03b, seção 14) só o aceita com a alocação do valor inteiro do lançamento.
    nome: 'rateio de parte do lançamento a um animal só (DIRETO parcial): aceito, sem o animal direto no lançamento',
    comandos: [avulso(0), rateio(1, { valor: 45000 }, ['@b:6'])],
    esperado: { 0: 'OK', 1: 'OK' },
  },
  {
    nome: 'DIRETO parcial pela correção do rateio (de dois animais para um) e pela simulação',
    comandos: [avulso(0), rateio(1, { valor: 45000 }, ['@b:6', '@b:7']),
      passo(2, 'evento.corrigir', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: '@0.m0', criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-03-10', valor: 45000 }, animais_rateio: [{ animal_id: '@b:6' }], event_id: '@1.e0', justificativa: 'Só o garrote 6 foi atendido' }, { simular: true })],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK' },
  },
  {
    nome: 'DIRETO parcial de volta pelo estorno do re-rateio, e o re-rateio datado antes do rateio que valia',
    comandos: [avulso(0), rateio(1, { valor: 45000 }, ['@b:6']),
      rateio(2, { event_date: '2026-03-15', valor: null, justificativa_rateio: 'O custo é dos dois' }, ['@b:6', '@b:7']),
      passo(3, 'evento.estornar', { event_id: '@2.e0', justificativa: 'Lançado errado' }),
      rateio(4, { event_date: '2026-03-12', valor: 30000, justificativa_rateio: 'Só o 7, numa parte' }, ['@b:7'])],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK', 3: 'OK', 4: 'OK' },
  },
];

CASOS.forEach((caso) => {
  test('regressão do teste aleatório das Fases 1 a 4: ' + caso.nome, () => {
    const fora = {};
    const comandos = caso.comandos.map((c) => { const d = JSON.parse(JSON.stringify(c)); if (d.dados.campos && d.dados.campos.valor === null) delete d.dados.campos.valor; return d; });
    const falha = F.reproduzir(caso.opcoes || { ordem: 'alpha', reuso: true, vazio: false }, comandos, fora);
    assert.equal(falha, null, falha ? 'passo ' + falha.k + ' [' + falha.assinatura + ']: ' + falha.mensagem : '');
    assert.deepEqual(fora.resultados, caso.esperado);
    const t = F.tabelas(fora.sis);
    t.FINANCEIRO.filter((f) => f.descricao === 'Visita da veterinária').forEach((f) => assert.equal(f.animal_id, null, 'o lançamento rateado em parte não tem animal direto'));
  });
});
