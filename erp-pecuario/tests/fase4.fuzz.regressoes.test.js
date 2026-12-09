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
/** O arquivo de compras da semente 4600061: uma compra de 2025 e uma de 2024 (antes do marco zero) do touro do rebanho inicial. */
const TEXTO_4600061 = "grupo;data;fornecedor;modalidade;valor;preco;brinco;sexo;pasto;peso;frete;parcelas;vencimento\nC1;23/12/2025;Fazenda Vizinha;kg;4.997,44;9,20;7;M;Pasto C;543,2;;1;\nC2;04/10/2024;Fazenda Vizinha;cabeça;3.333,33;3.333,33;4;M;Pasto B;;;;";
const MAPA_4600061 = {"colunas": {"grupo": "grupo", "data": "data", "fornecedor": "fornecedor", "modalidade": "modalidade", "valor": "valor_animais", "preco": "preco", "brinco": "brinco", "sexo": "sexo", "pasto": "pasto", "peso": "peso", "frete": "frete", "parcelas": "parcelas", "vencimento": "vencimento"}, "confiancas": {}, "padroes": {"castrado": false, "reprodutor": false}};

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
  ...['estorno', 'correção para depois do período'].map((como) => ({
    // Revisão da Fase 4, rodada 4 (achado 1; CONTRATOS, seção 67): o garrote 6 vendido em 10/05 e de volta em 20/06; o custeio de maio e
    // junho rateado pelos dias no rebanho em 01/07 (a composição dele: a passagem vendida e a da volta); maio fechado. Tirar a volta
    // (o estorno, ou a correção para depois do período) não mexe no fechado: o trecho de 20/06 fica sem passagem em D (custeio não
    // alocado), nunca na passagem vendida — o oráculo da passagem encerrada (sem a isenção de antes) e o das passagens do fechado
    // (PERIODO:PASSAGEM_SEM_AVISO) rodam em cada passo, e o passo 5 não aceita aviso nenhum.
    nome: 'a volta tirada pelo ' + como + ' com o mês da venda fechado: a passagem vendida fica com os dias dela, o trecho da volta é não alocado',
    comandos: [
      passo(0, 'evento.registrar', { tipo: 'VENDA', campos: { event_date: '2026-05-10', partner_id: '@f:comprador', finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 300000, valor_bruto: 300000 }, animais: [{ animal_id: '@b:6' }], parcelas: [{ data_vencimento: '2026-05-10' }] }),
      passo(1, 'evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2026-06-20', description: 'Voltou do comprador' }, animais: [{ animal_id: '@b:6', pasto_destino_id: '@p:A' }] }),
      passo(2, 'evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-05-01', conta_id: '@conta', valor: 61000, descricao: 'Visita da veterinária', competencia_inicio: '2026-05-01', competencia_fim: '2026-06-30' }, parcelas: [{ data_vencimento: '2026-05-05' }] }),
      passo(3, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-07-01', financial_id: '@2.m0', criterio: 'DIAS_PERMANENCIA', escopo_tipo: 'REBANHO', periodo_inicio: '2026-05-01', periodo_fim: '2026-06-30' } }),
      passo(4, 'financeiro.fechamento', { acao: 'FECHAR', mes: '2026-05', justificativa: 'Conferido com o extrato' }),
      como === 'estorno' ? passo(5, 'evento.estornar', { event_id: '@1.e0', justificativa: 'Não voltou' }, { avisos: AVISOS.filter((a) => a !== 'PERIODO_BLOQUEADO'), aceitar: false })
        : passo(5, 'evento.corrigir', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2026-07-05', description: 'Voltou do comprador' }, animais: [{ animal_id: '@b:6', pasto_destino_id: '@p:A' }], event_id: '@1.e0', justificativa: 'Voltou em julho' }, { avisos: AVISOS.filter((a) => a !== 'PERIODO_BLOQUEADO'), aceitar: false }),
    ],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK', 3: 'OK', 4: 'OK', 5: 'OK' },
    depois: (sis, t) => {
      const id = sis.uuid.get('@b:6');
      const r = sis.api('financeiro.custosAnimal', { data: '2026-07-10', de: '2026-01-01', situacao: 'TODOS' });
      assert.equal(r.ok, true, JSON.stringify(r.error));
      const ps = r.data.itens.filter((x) => x.animal_id === id).sort((a, b) => (a.entrada.data < b.entrada.data ? -1 : 1));
      const vendida = ps.find((x) => x.saida && x.saida.data === '2026-05-10');
      assert.ok(vendida, 'a passagem vendida');
      const comp = (() => { const ev = t.EVENTOS.find((e) => e.event_id === sis.uuid.get('@3.e0')); const pj = typeof ev.payload_json === 'string' ? JSON.parse(ev.payload_json) : ev.payload_json; return pj.composicao_dias.animais[id]; })();
      assert.equal(comp.length, 2, 'a composição gravada: a passagem vendida e a da volta');
      const aloc = t.ALOCACOES_FINANCEIRAS.find((a) => a.animal_id === id && a.financial_id === sis.uuid.get('@2.m0')).valor_alocado;
      const parte = Math.round(aloc * comp[0][1] / (comp[0][1] + comp[1][1]));
      assert.ok(Math.abs(vendida.custeio - parte) <= 1, 'a passagem vendida fica com os dias dela (' + vendida.custeio + ' de ' + aloc + ')');
      assert.ok(ps.every((x) => x === vendida || x.custeio === 0), 'o trecho da volta não está em passagem nenhuma: não alocado');
    },
  })),
  {
    // Semente 4500182 (assinatura CUSTOS:MODELO, no sistema): o bezerro rateado por cabeça na data-base de 15/05 teve o parto
    // corrigido para 18/08 (o fato retroativo deixa o rateio desatualizado: o alerta, nunca o recálculo em silêncio); o custo
    // por animal (e o bloco H da ficha) deixava a alocação dele fora de toda passagem — nenhuma começava até a data-base — e os
    // R$ 450,00 alocados sumiam do animal (07, 2.1, visão 3: o custeio alocado é a soma das alocações, de qualquer competência).
    nome: 'parto corrigido para depois da data-base do rateio: a alocação continua no custo do animal, e o rateio fica desatualizado',
    comandos: [
      passo(0, 'evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2026-04-24', tipo_parto: 'NORMAL' }, animais: [{ animal_id: '@b:1' }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'M', brinco: '72', peso: 30, metodo_pesagem: 'BALANCA' }] }),
      avulso(1, 90000, '2026-05-01'),
      passo(2, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-05-20', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-05-15' }, animais_rateio: [{ animal_id: '@0.a0' }, { animal_id: '@b:6' }] }),
      passo(3, 'evento.corrigir', { tipo: 'NASCIMENTO', campos: { event_date: '2026-08-18', tipo_parto: 'NORMAL' }, animais: [{ animal_id: '@b:1' }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'M', brinco: '72', animal_id: '@0.a0', peso: 30, metodo_pesagem: 'BALANCA' }], event_id: '@0.e0', justificativa: 'O parto foi em agosto' }),
    ],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK', 3: 'OK' },
    depois: (sis, t) => {
      const bezerro = t.ANIMAIS.find((a) => a.brinco === '72');
      const r = sis.api('financeiro.custosAnimal', { de: '2026-01-01' });
      const item = r.data.itens.find((x) => x.animal_id === bezerro.animal_id);
      assert.equal(item.custeio, 45000, 'os R$ 450,00 do rateio continuam no custo do bezerro');
      const ficha = sis.api('animal.ficha', { animal_id: bezerro.animal_id });
      assert.equal(ficha.data.financeiro.custeio, 45000, 'a ficha é a mesma conta');
      const integ = sis.api('sistema.integridade', {});
      assert.ok(integ.data.achados.some((a) => a.checagem === 'BASE_RATEIO'), 'o rateio fica desatualizado (o alerta)');
    },
  },
  {
    // Semente 4500198 (assinatura CORRECAO:B1:RECUSA:RATEIO, no sistema): o rateio pelo valor digitado entre os animais escolhidos,
    // e depois a morte de um deles lançada com data antes da data-base (o fato retroativo deixa o rateio desatualizado); a
    // correção sem mudança do rateio era recusada (FORA_DO_ESCOPO: o animal não estava no rebanho na data-base) — a base do
    // MANUAL não era a gravada pelo original, como nos outros critérios (CONTRATOS, 57.3), e a lista era conferida de novo.
    nome: 'rateio pelo valor digitado corrigido sem mudança depois da morte retroativa de um escolhido: aceito, com a base gravada',
    comandos: [
      avulso(0),
      passo(1, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: '@0.m0', criterio: 'MANUAL', escopo_tipo: 'LISTA', data_base: '2026-03-10', justificativa_rateio: 'O 6 tomou mais remédio' }, animais_rateio: [{ animal_id: '@b:6', valor: 50000 }, { animal_id: '@b:7', valor: 40000 }] }),
      passo(2, 'evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-03-05', causa: 'DOENCA' }, animais: [{ animal_id: '@b:7' }] }),
      passo(3, 'evento.corrigir', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: '@0.m0', criterio: 'MANUAL', escopo_tipo: 'LISTA', data_base: '2026-03-10', justificativa_rateio: 'O 6 tomou mais remédio' }, animais_rateio: [{ animal_id: '@b:6', valor: 50000 }, { animal_id: '@b:7', valor: 40000 }], event_id: '@1.e0', justificativa: 'Conferido de novo' }),
      // Mudado o valor de um, a conta é a de hoje: a lista é conferida de novo e o morto antes da data-base fica de fora.
      passo(4, 'evento.corrigir', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: '@0.m0', criterio: 'MANUAL', escopo_tipo: 'LISTA', data_base: '2026-03-10', justificativa_rateio: 'O 6 tomou mais remédio' }, animais_rateio: [{ animal_id: '@b:6', valor: 60000 }, { animal_id: '@b:7', valor: 30000 }], event_id: '@3.e0', justificativa: 'Valores revistos' }),
    ],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK', 3: 'OK', 4: 'VALIDATION:FORA_DO_ESCOPO' },
    depois: (sis, t) => {
      const r = t.RATEIOS.filter((x) => x.event_id === sis.uuid.get('@3.e0'));
      assert.equal(r.length, 1);
      const al = t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === r[0].rateio_id).map((a) => a.valor_alocado).sort((a, b) => a - b);
      assert.deepEqual(al, [40000, 50000], 'a correção sem mudança grava as alocações do original');
    },
  },
  {
    // Semente 4600061 (assinatura CUSTOS:AQUISICAO_X_PROJECAO, no conserto anterior desta etapa, na leva de confirmação): a compra
    // antiga (de antes do marco zero) do touro do rebanho inicial, importada; o primeiro conserto da semente 4500182 levava a
    // alocação de aquisição dela para a passagem do marco zero (o custo desconhecido do rebanho inicial virava R$ 3.333,33). O
    // custo de aquisição é da passagem que o registro de negócio abriu, e o lançamento anterior ao marco zero, da passagem
    // histórica: a alocação sem passagem até a data de referência só vai para a primeira passagem no custeio e na receita.
    nome: 'compra antiga importada do animal do rebanho inicial: o custo de aquisição dele continua desconhecido, como na projeção',
    opcoes: { ordem: 'reverse', reuso: true, vazio: false },
    comandos: [
      passo(10, 'importacao.criar', { tipo: 'COMPRAS', arquivo_nome: 'compras-10.csv', texto: TEXTO_4600061, formato: { delimitador: ';', codificacao: 'UTF-8', formato_data: 'dd/MM/yyyy', decimal: ',' } }, { avisos: [] }),
      passo(17, 'importacao.validarBloco', { import_id: '@10.i0', bloco: 1, mapeamento: MAPA_4600061 }, { avisos: [] }),
      passo(18, 'importacao.importarBloco', { import_id: '@10.i0', bloco: 1, modo: 'TOTAL' }, { avisos: [], simular: true }),
      passo(20, 'importacao.concluir', { import_id: '@10.i0' }, { avisos: [] }),
    ],
    esperado: { 10: 'OK', 17: 'OK', 18: 'OK', 20: 'OK' },
    depois: (sis, t) => {
      const touro = t.ANIMAIS.find((a) => a.brinco === '4');
      const r = sis.api('financeiro.custosAnimal', { de: '2026-01-01' });
      const item = r.data.itens.find((x) => x.animal_id === touro.animal_id && x.situacao === 'NO_REBANHO');
      assert.equal(item.aquisicao, null, 'o rebanho inicial sem valor de abertura: custo de aquisição desconhecido');
      assert.equal(touro.custo_aquisicao === undefined ? null : touro.custo_aquisicao, null);
    },
  },
  // Fuzz das Fases 1 a 4, passada 2 (CONTRATOS, seção 62.4).
  {
    // Semente 4800251 (assinatura CORRECAO:B1:RECUSA:RATEIO, no sistema): o custo da visita da veterinária lançado depois, com o
    // registro a que se refere (a pesagem do 6 e do 7), rateado entre os animais dele; corrigida a pesagem (o 7 não foi pesado), o
    // lançamento continuava apontando para a versão substituída: a correção sem mudança do rateio e o rateio novo eram recusados
    // (JA_ANULADO, "o registro não vale mais") e a base refeita lia os animais da versão velha, sem o alerta do rateio
    // desatualizado. O registro a que o lançamento se refere é o mesmo depois da correção (desenho-base 16.1): vale a versão de hoje.
    nome: 'registro a que o avulso se refere corrigido depois do rateio: o rateio fica desatualizado, e ratear de novo e corrigir sem mudança são aceitos',
    comandos: [
      passo(0, 'evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-03-05', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: '@b:6', peso: 300 }, { animal_id: '@b:7', peso: 320 }] }),
      passo(1, 'evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-03-10', conta_id: '@conta', valor: 90000, descricao: 'Visita da veterinária', ref_event_id: '@0.e0' }, parcelas: [{ data_vencimento: '2026-04-10' }] }),
      passo(2, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'EVENTO' } }),
      passo(3, 'evento.corrigir', { tipo: 'PESAGEM', campos: { event_date: '2026-03-05', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: '@b:6', peso: 300 }], event_id: '@0.e0', justificativa: 'O 7 não foi pesado' }),
      passo(4, 'evento.corrigir', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'EVENTO' }, event_id: '@2.e0', justificativa: 'Conferido de novo' }),
      passo(5, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-25', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'EVENTO', justificativa_rateio: 'Só o 6 foi atendido' } }, { simular: true }),
    ],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK', 3: 'OK', 4: 'OK', 5: 'OK' },
    depois: (sis, t) => {
      const seis = t.ANIMAIS.find((a) => a.brinco === '6');
      const r = t.RATEIOS.filter((x) => x.event_id === sis.uuid.get('@5.e0'));
      assert.equal(r.length, 1);
      const al = t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === r[0].rateio_id);
      assert.deepEqual(al.map((a) => [a.animal_id, a.valor_alocado]), [[seis.animal_id, 90000]], 'o rateio de novo divide entre os animais da pesagem como ela vale hoje');
      // Antes de ratear de novo, a correção da pesagem deixa o rateio desatualizado (o 7 saiu do registro): o alerta, nunca o
      // recálculo em silêncio. Estornada a pesagem, o rateio que vale não pode mais ser refeito, e ratear pelo registro é recusado.
      const integ = sis.api('sistema.integridade', {});
      assert.ok(!integ.data.achados.some((a) => a.checagem === 'BASE_RATEIO'), 'o rateio de hoje é o da pesagem como ela vale');
      const est = sis.api('evento.estornar', { event_id: sis.uuid.get('@3.e0'), justificativa: 'Lançado errado' }, { idempotencyKey: 'estorno-da-pesagem-4800251', avisosAceitos: AVISOS });
      assert.equal(est.ok, true, JSON.stringify(est.error));
      const integ2 = sis.api('sistema.integridade', {});
      assert.ok(integ2.data.achados.some((a) => a.checagem === 'BASE_RATEIO' && /estornado/.test(a.mensagem)), 'o registro estornado: o rateio não pode mais ser refeito (o alerta)');
      const novo = sis.api('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-28', financial_id: sis.uuid.get('@1.m0'), criterio: 'CABECAS', escopo_tipo: 'EVENTO', justificativa_rateio: 'De novo' } }, { idempotencyKey: 'rateio-depois-do-estorno-4800251', avisosAceitos: AVISOS });
      assert.equal(novo.ok, false);
      assert.deepEqual(novo.error.details.map((d) => d.codigo), ['JA_ANULADO']);
    },
  },
  {
    nome: 'registro a que o avulso se refere corrigido depois do rateio: sem ratear de novo, o rateio fica desatualizado pela versão de hoje',
    comandos: [
      passo(0, 'evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-03-05', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: '@b:6', peso: 300 }, { animal_id: '@b:7', peso: 320 }] }),
      passo(1, 'evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-03-10', conta_id: '@conta', valor: 90000, descricao: 'Visita da veterinária', ref_event_id: '@0.e0' }, parcelas: [{ data_vencimento: '2026-04-10' }] }),
      passo(2, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'EVENTO' } }),
      passo(3, 'evento.corrigir', { tipo: 'PESAGEM', campos: { event_date: '2026-03-05', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: '@b:6', peso: 300 }], event_id: '@0.e0', justificativa: 'O 7 não foi pesado' }),
    ],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK', 3: 'OK' },
    depois: (sis) => {
      const integ = sis.api('sistema.integridade', {});
      assert.ok(integ.data.achados.some((a) => a.checagem === 'BASE_RATEIO'), 'o 7 saiu do registro: o rateio fica desatualizado (o alerta)');
      const det = sis.api('financeiro.lancamento', { financial_id: sis.uuid.get('@1.m0') });
      assert.equal(det.ok, true, JSON.stringify(det.error));
    },
  },
  {
    // Semente 6200319 (assinatura CORRECAO:B1:RECUSA:RATEIO, na leva final, no sistema): o rateio do avulso pelos animais do registro
    // a que ele se refere, e depois o registro estornado; a correção sem mudança do rateio era recusada (JA_ANULADO). Com as mesmas
    // entradas da base, a base é a gravada (seção 57: o rateio fica desatualizado, sem como ser refeito, e o caminho é ratear de outro
    // jeito) — também com outro valor a ratear, que não é entrada da base (seção 50.4); ratear de novo pelo registro, ou mudar uma
    // entrada da base, é a conta de hoje, e o registro estornado não tem animais.
    nome: 'registro a que o avulso se refere estornado depois do rateio: a correção sem mudança do rateio é aceita com a base gravada; ratear de novo pelo registro, não',
    comandos: [
      passo(0, 'evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-03-05', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: '@b:6', peso: 300 }, { animal_id: '@b:7', peso: 320 }] }),
      passo(1, 'evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-03-10', conta_id: '@conta', valor: 90000, descricao: 'Visita da veterinária', ref_event_id: '@0.e0' }, parcelas: [{ data_vencimento: '2026-04-10' }] }),
      passo(2, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'EVENTO' } }),
      passo(3, 'evento.estornar', { event_id: '@0.e0', justificativa: 'Lançado errado' }),
      passo(4, 'evento.corrigir', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'EVENTO' }, event_id: '@2.e0', justificativa: 'Conferido de novo' }, { simular: true }),
      passo(5, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-25', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'EVENTO', justificativa_rateio: 'De novo' } }),
      passo(6, 'evento.corrigir', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'EVENTO', valor: 45000 }, event_id: '@4.e0', justificativa: 'Só a metade' }),
      passo(7, 'evento.corrigir', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: '@1.m0', criterio: 'MANUAL', escopo_tipo: 'EVENTO', valor: 45000, justificativa_rateio: 'O 6 deu mais trabalho' }, animais_rateio: [{ animal_id: '@b:6', valor: 30000 }, { animal_id: '@b:7', valor: 15000 }], event_id: '@6.e0', justificativa: 'Pelo valor de cada um' }),
    ],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK', 3: 'OK', 4: 'OK', 5: 'VALIDATION:JA_ANULADO', 6: 'OK', 7: 'VALIDATION:JA_ANULADO' },
    depois: (sis, t) => {
      const r = t.RATEIOS.filter((x) => x.event_id === sis.uuid.get('@4.e0'));
      assert.equal(r.length, 1);
      assert.deepEqual(t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === r[0].rateio_id).map((a) => a.valor_alocado).sort((a, b) => a - b), [45000, 45000], 'a correção sem mudança grava as alocações do original');
      const r6 = t.RATEIOS.filter((x) => x.event_id === sis.uuid.get('@6.e0'));
      assert.deepEqual(t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === r6[0].rateio_id).map((a) => a.valor_alocado), [22500, 22500], 'o outro valor a ratear, pela base gravada');
      const integ = sis.api('sistema.integridade', {});
      assert.ok(integ.data.achados.some((a) => a.checagem === 'BASE_RATEIO' && /estornado/.test(a.mensagem)), 'o rateio fica desatualizado, sem como ser refeito');
    },
  },
  {
    // Semente 6100328 (na leva final, conferida entre as recusas da trava; CONFLICT INTEGRIDADE_FK, no sistema): o rateio do custo a
    // um animal só, re-rateado depois para outro; o animal do primeiro anulado (o registro que o criou estornado ou desfeito — o
    // rateio dele já não valia, e nada o segurava); o estorno do re-rateio traria de volta o primeiro, com o custo num animal
    // anulado: só a trava recusava, com o texto genérico ("estorne antes o que depende dele"). Agora o estorno do rateio confere o
    // rateio que volta a valer e diz qual estornar antes, com o link dele (RATEIO_ANTERIOR_INVALIDO).
    // Passada 3 (seção 63.4): o estado de antes não se monta mais pelos comandos — o estorno do parto é recusado enquanto o rateio
    // antigo da cadeia dá custo ao bezerro (REFERENCIA_RATEIO); estornado o antigo, o parto e o re-rateio saem, e o lançamento fica
    // sem rateio. A conferência do estorno do re-rateio continua para o estado antigo gravado (a trava o acusa: FK).
    nome: 'estorno do re-rateio que traria de volta um rateio com animal anulado: o animal não se anula com o rateio antigo; estornado o antigo, tudo sai',
    comandos: [
      passo(0, 'evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2026-04-24', tipo_parto: 'NORMAL' }, animais: [{ animal_id: '@b:1' }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'M', brinco: '72', peso: 30, metodo_pesagem: 'BALANCA' }] }),
      avulso(1, 90000, '2026-05-01'),
      passo(2, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-05-20', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-05-15' }, animais_rateio: [{ animal_id: '@0.a0' }] }),
      passo(3, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-05-25', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-05-15', justificativa_rateio: 'O custo foi do 6' }, animais_rateio: [{ animal_id: '@b:6' }] }),
      passo(4, 'evento.estornar', { event_id: '@0.e0', justificativa: 'Lançado errado' }, { simular: true }),
      passo(5, 'evento.estornar', { event_id: '@2.e0', justificativa: 'Lançado errado' }),
      passo(6, 'evento.estornar', { event_id: '@0.e0', justificativa: 'Lançado errado' }),
      passo(7, 'evento.estornar', { event_id: '@3.e0', justificativa: 'Lançado errado' }, { simular: true }),
    ],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK', 3: 'OK', 4: 'CONFLICT:REFERENCIA_RATEIO', 5: 'OK', 6: 'OK', 7: 'OK' },
    depois: (sis, t) => {
      const lanc = t.FINANCEIRO.find((f) => f.financial_id === sis.uuid.get('@1.m0'));
      assert.equal(lanc.animal_id, null, 'sem rateio que valha, o lançamento fica sem animal direto');
      assert.equal(t.RATEIOS.filter((r) => r.financial_id === lanc.financial_id).length, 2, 'as linhas dos rateios ficam (RN-080)');
    },
  },
  // Fuzz das Fases 1 a 4, passada 3 (CONTRATOS, seção 63.4).
  {
    // O oráculo novo das alocações (ALOCACOES:ANIMAL_ANULADO) e a interação `criadorDoRateado`, no sistema: o custo da visita rateado
    // entre o bezerro e o 6 em 20/05 e, em 25/05, rateado de novo só para o 6; o estorno do parto anulava o bezerro, e o rateio de
    // 20/05 — o que vale de 20/05 a 24/05 (57.2) — continuava dando R$ 450,00 a um animal que não existe: em 22/05 o valor sumia do
    // custo por animal e do custeio não alocado (07, 2.1; nenhum centavo criado ou perdido). O estorno do registro que criou o animal
    // confere todo rateio que vale numa data (o de hoje e os antigos da cadeia): recusado com o rateio que o segura; estornado esse
    // rateio antigo, o estorno do parto passa, e em 22/05 o lançamento fica sem rateio (o custeio inteiro não alocado).
    nome: 'estorno do registro que criou o animal com custo de um rateio antigo da cadeia: recusado com o rateio que o segura; estornado o antigo, passa',
    comandos: [
      passo(0, 'evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2026-04-24', tipo_parto: 'NORMAL' }, animais: [{ animal_id: '@b:1' }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'M', brinco: '72', peso: 30, metodo_pesagem: 'BALANCA' }] }),
      avulso(1, 90000, '2026-05-01'),
      passo(2, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-05-20', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-05-15' }, animais_rateio: [{ animal_id: '@0.a0' }, { animal_id: '@b:6' }] }),
      passo(3, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-05-25', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-05-15', justificativa_rateio: 'O custo foi do 6' }, animais_rateio: [{ animal_id: '@b:6' }] }),
      passo(4, 'evento.estornar', { event_id: '@0.e0', justificativa: 'Lançado errado' }, { simular: true }),
      passo(5, 'evento.estornar', { event_id: '@2.e0', justificativa: 'Rateio antigo lançado errado' }),
      passo(6, 'evento.estornar', { event_id: '@0.e0', justificativa: 'Lançado errado' }),
    ],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK', 3: 'OK', 4: 'CONFLICT:REFERENCIA_RATEIO', 5: 'OK', 6: 'OK' },
    depois: (sis) => {
      const r = sis.api('financeiro.resultado', { de: '2026-05-01', ate: '2026-05-22' });
      assert.equal(r.ok, true, JSON.stringify(r.error));
      assert.equal(r.data.custeio_nao_alocado.total, 90000, 'em 22/05 nenhum rateio vale: o custeio inteiro fica não alocado');
      const integ = sis.api('sistema.integridade', {});
      assert.deepEqual(integ.data.achados.filter((a) => a.nivel === 'ERRO'), []);
    },
  },
  {
    // O rateio antigo da cadeia que hoje não vale em data nenhuma (o re-rateio datado antes dele: 03b, 12.1) também segura o animal:
    // ele continua gravado e volta a valer se o re-rateio sair (o estorno do re-rateio traria de volta o custo num animal anulado).
    nome: 'estorno do registro que criou o animal com custo de um rateio da cadeia que hoje não vale em data nenhuma: recusado; estornado o re-rateio, o rateio volta a valer com o animal',
    comandos: [
      passo(0, 'evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2026-04-24', tipo_parto: 'NORMAL' }, animais: [{ animal_id: '@b:1' }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'M', brinco: '72', peso: 30, metodo_pesagem: 'BALANCA' }] }),
      avulso(1, 90000, '2026-05-01'),
      passo(2, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-05-20', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-05-15' }, animais_rateio: [{ animal_id: '@0.a0' }, { animal_id: '@b:6' }] }),
      passo(3, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-05-18', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-05-15', justificativa_rateio: 'O custo foi do 6' }, animais_rateio: [{ animal_id: '@b:6' }] }),
      passo(4, 'evento.estornar', { event_id: '@0.e0', justificativa: 'Lançado errado' }, { simular: true }),
      passo(5, 'evento.estornar', { event_id: '@3.e0', justificativa: 'Lançado errado' }),
    ],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK', 3: 'OK', 4: 'CONFLICT:REFERENCIA_RATEIO', 5: 'OK' },
    depois: (sis) => {
      const r = sis.api('financeiro.custosAnimal', { data: '2026-05-22', de: '2026-01-01' });
      const bezerro = r.data.itens.find((x) => x.animal_id === sis.uuid.get('@0.a0'));
      assert.equal(bezerro && bezerro.custeio, 45000, 'estornado o re-rateio, o rateio de 20/05 volta a valer, com o bezerro');
    },
  },
  {
    // A mesma regra na correção que tira a cria (o parto de gêmeos corrigido para um bezerro só) e na mensagem: o conflito aponta o
    // rateio de 20/05, que já não vale hoje (o custo foi rateado de novo) e continua valendo nas datas de antes.
    nome: 'correção que tira a cria com custo de um rateio antigo da cadeia: recusada com o rateio que a segura',
    comandos: [
      passo(0, 'evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2026-04-24', tipo_parto: 'ASSISTIDO' }, animais: [{ animal_id: '@b:1' }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'M', brinco: '72', peso: 30, metodo_pesagem: 'BALANCA' }, { situacao_nascimento: 'VIVO', sexo: 'F', brinco: '73', peso: 28, metodo_pesagem: 'BALANCA' }] }),
      avulso(1, 90000, '2026-05-01'),
      passo(2, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-05-20', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-05-15' }, animais_rateio: [{ animal_id: '@0.a1' }, { animal_id: '@b:6' }] }),
      passo(3, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-05-25', financial_id: '@1.m0', criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-05-15', justificativa_rateio: 'O custo foi do 6' }, animais_rateio: [{ animal_id: '@b:6' }] }),
      passo(4, 'evento.corrigir', { tipo: 'NASCIMENTO', campos: { event_date: '2026-04-24', tipo_parto: 'NORMAL' }, animais: [{ animal_id: '@b:1' }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'M', brinco: '72', animal_id: '@0.a0', peso: 30, metodo_pesagem: 'BALANCA' }], event_id: '@0.e0', justificativa: 'Foi um bezerro só' }, { simular: true }),
    ],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK', 3: 'OK', 4: 'CONFLICT:REFERENCIA_RATEIO' },
    depois: (sis) => {
      const r = sis.api('evento.corrigir', { tipo: 'NASCIMENTO', campos: { event_date: '2026-04-24', tipo_parto: 'NORMAL' }, animais: [{ animal_id: sis.uuid.get('@b:1') }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'M', brinco: '72', animal_id: sis.uuid.get('@0.a0'), peso: 30, metodo_pesagem: 'BALANCA' }], event_id: sis.uuid.get('@0.e0'), justificativa: 'Foi um bezerro só' }, { idempotencyKey: 'correcao-gemeos-p3', avisosAceitos: AVISOS });
      assert.equal(r.ok, false);
      const d = r.error.details.find((x) => x.codigo === 'REFERENCIA_RATEIO');
      assert.ok(d, JSON.stringify(r.error.details));
      assert.equal(d.conflito.event_id, sis.uuid.get('@2.e0'), 'o link é o do rateio antigo, que segura a cria');
      assert.match(d.mensagem, /20\/05\/2026/);
      assert.match(d.mensagem, /rateado de novo substituiu/, 'o rateio antigo, substituído pelo re-rateio, continua valendo nas datas de antes');
    },
  },
  {
    // Semente 7500367 (assinatura CORRECAO:B1:RECUSA:IDENTIFICACAO/SUBSTITUICAO, na leva da etapa, no sistema): a troca do brinco do 4
    // pelo 69 em 01/02 e, lançada depois, a troca dele pelo 069 em 01/01 (com os zeros à esquerda ignorados, o mesmo número); a
    // correção sem mudança da troca de 01/02, pela entrada do servidor, era recusada (VALOR_IGUAL: "o brinco 69 já é o que o animal
    // usa"), porque o número de antes dela era refeito pelo estado de hoje. Como no ajuste (seção 50.6; Correcao, `AJUSTE.valor_anterior`),
    // a troca que o original gravou, com o mesmo animal, o mesmo número e a mesma data, continua sendo o fato gravado
    // (`IDENTIFICACAO.troca`); com outra data, a conferência pelo estado de hoje volta a valer.
    nome: 'troca de brinco corrigida sem mudança depois da troca retroativa de antes para o mesmo número: aceita; com outra data, VALOR_IGUAL',
    opcoes: { ordem: 'alpha', reuso: false, vazio: false },
    comandos: [
      passo(29, 'evento.registrar', { tipo: 'IDENTIFICACAO', subtipo: 'SUBSTITUICAO', campos: { event_date: '2026-02-01', tipo_identificacao: 'BRINCO' }, animais: [{ animal_id: '@b:4', codigo: '69', motivo: 'DANIFICADO' }] }, { avisos: [] }),
      passo(33, 'evento.registrar', { tipo: 'IDENTIFICACAO', subtipo: 'SUBSTITUICAO', campos: { event_date: '2026-01-01', tipo_identificacao: 'BRINCO' }, animais: [{ animal_id: '@b:4', codigo: '069', motivo: 'PERDA' }] }, { aceitar: false }),
      // O ensaio da correção do teste aleatório no passo da falha (corrige sem mudança os eventos que valem e volta ao estado).
      passo(35, 'config.salvar', { valores: { fin_bloqueio_ate: '2026-09-14' }, justificativa: 'Fechamento do período' }, { correcao: { semente: 100556075, b4: false } }),
      passo(36, 'evento.corrigir', { tipo: 'IDENTIFICACAO', subtipo: 'SUBSTITUICAO', campos: { event_date: '2026-02-01', tipo_identificacao: 'BRINCO' }, animais: [{ animal_id: '@b:4', codigo: '69', motivo: 'DANIFICADO' }], event_id: '@29.e0', justificativa: 'Conferido de novo' }, { simular: true }),
      passo(37, 'evento.corrigir', { tipo: 'IDENTIFICACAO', subtipo: 'SUBSTITUICAO', campos: { event_date: '2026-02-10', tipo_identificacao: 'BRINCO' }, animais: [{ animal_id: '@b:4', codigo: '69', motivo: 'DANIFICADO' }], event_id: '@36.e0', justificativa: 'A troca foi no dia 10' }),
    ],
    esperado: { 29: 'OK', 33: 'OK', 35: 'OK', 36: 'OK', 37: 'VALIDATION:VALOR_IGUAL' },
    depois: (sis, t) => {
      const quatro = t.ANIMAIS.find((a) => a.animal_id === sis.uuid.get('@b:4'));
      assert.equal(quatro.brinco, '69');
      const idents = t.IDENTIFICACOES.filter((i) => i.animal_id === quatro.animal_id && i.event_id === sis.uuid.get('@36.e0'));
      assert.deepEqual(idents.map((i) => [i.codigo, i.data_inicio]), [['69', '2026-02-01']], 'a troca corrigida sem mudança grava o mesmo número na mesma data');
    },
  },
  {
    // E no desfazer da importação (a mesma conta do estorno; CONTRATOS, 62.4): a compra importada do 501, rateado em 20/03 com o 6 e,
    // em 25/03, rateado de novo só para o 6; o desfazer anularia o 501 com o custo do rateio de 20/03.
    nome: 'desfazer a importação do animal com custo de um rateio antigo da cadeia: recusado com o rateio que o segura',
    comandos: [
      passo(10, 'importacao.criar', { tipo: 'COMPRAS', arquivo_nome: 'compras-p3.csv', texto: 'grupo;data;fornecedor;modalidade;valor;preco;brinco;sexo;pasto;peso;frete;parcelas;vencimento\nC1;10/03/2026;Fazenda Vizinha;cabeça;3.000,00;3.000,00;501;M;Pasto C;;;;', formato: { delimitador: ';', codificacao: 'UTF-8', formato_data: 'dd/MM/yyyy', decimal: ',' } }, { avisos: [] }),
      passo(17, 'importacao.validarBloco', { import_id: '@10.i0', bloco: 1, mapeamento: MAPA_4600061 }, { avisos: [] }),
      passo(18, 'importacao.importarBloco', { import_id: '@10.i0', bloco: 1, modo: 'TOTAL' }, { avisos: [] }),
      passo(20, 'importacao.concluir', { import_id: '@10.i0' }, { avisos: [] }),
      avulso(21, 90000, '2026-03-12'),
      passo(22, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: '@21.m0', criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-03-15' }, animais_rateio: [{ animal_id: '@18.a0' }, { animal_id: '@b:6' }] }),
      passo(23, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-25', financial_id: '@21.m0', criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-03-15', justificativa_rateio: 'O custo foi do 6' }, animais_rateio: [{ animal_id: '@b:6' }] }),
    ],
    esperado: { 10: 'OK', 17: 'OK', 18: 'OK', 20: 'OK', 21: 'OK', 22: 'OK', 23: 'OK' },
    depois: (sis) => {
      const r = sis.api('importacao.desfazer', { import_id: sis.uuid.get('@10.i0'), justificativa: 'Arquivo errado' }, { idempotencyKey: 'desfazer-p3', avisosAceitos: AVISOS });
      assert.equal(r.ok, false, 'o desfazer anularia o 501 com o custo do rateio de 20/03');
      const d = r.error.details.find((x) => x.codigo === 'DEPENDENTE' && x.conflito && x.conflito.event_id === sis.uuid.get('@22.e0'));
      assert.ok(d, 'o dependente é o rateio antigo, com o link: ' + JSON.stringify(r.error.details.map((x) => x.codigo + ': ' + x.mensagem)));
      assert.ok(!r.error.details.some((x) => /^INTEGRIDADE_/.test(x.codigo)), 'a recusa é a do desfazer, não a da trava');
      const e = sis.api('evento.estornar', { event_id: sis.uuid.get('@22.e0'), justificativa: 'Rateio antigo lançado errado' }, { idempotencyKey: 'estorno-antigo-p3', avisosAceitos: AVISOS });
      assert.equal(e.ok, true, JSON.stringify(e.error));
      const r2 = sis.api('importacao.desfazer', { import_id: sis.uuid.get('@10.i0'), justificativa: 'Arquivo errado' }, { idempotencyKey: 'desfazer-p3-2', avisosAceitos: AVISOS });
      assert.equal(r2.ok, true, JSON.stringify(r2.error));
    },
  },
  {
    // Revisão da Fase 4, rodada 3, semente 13100039 da leva (RECUSA_ESPERADA:ACEITO, falso positivo do oráculo): a bezerra nascida
    // antes do marco zero (o parto histórico, de efeito 0) chega ao rebanho por outra entrada e recebe custo de um rateio; o estorno
    // dessa entrada não anula a bezerra (o registro que a criou é o parto, que continua), e o sistema o aceita com o custo dela
    // intacto. O gerador esperava a recusa porque tomava a entrada por quem criou o animal (só olhava as linhas desde o marco zero).
    nome: 'estorno da chegada da bezerra nascida antes do marco zero, com custo de rateio: aceito (o parto histórico a mantém)',
    opcoes: { ordem: 'reverse', reuso: true, vazio: false },
    comandos: [
      passo(0, 'evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2025-12-29', pasto_destino_id: '@p:D', tipo_parto: 'ASSISTIDO' }, animais: [{ animal_id: '@b:3' }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'F' }] }),
      avulso(1, 45000, '2026-06-20'),
      passo(2, 'evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2026-03-30', description: 'Apareceu na divisa' }, animais: [{ animal_id: '@0.a0', pasto_destino_id: '@p:A' }] }),
      rateio(3, { event_date: '2026-08-29', financial_id: '@1.m0', data_base: '2026-07-09' }, ['@b:8', '@0.a0']),
    ],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK', 3: 'OK' },
    depois: (sis, t) => {
      const id = sis.uuid.get('@0.a0');
      const S = F.estado(t);
      assert.equal(S.ev.get(t.ANIMAIS.find((a) => a.animal_id === id).evento_origem_id).event_type, 'NASCIMENTO', 'quem criou a bezerra é o parto histórico');
      assert.equal(F.criadorUnico(S, id), null, 'a chegada não é o registro que criou a bezerra: o gerador não espera a recusa do estorno dela');
      const e = sis.api('evento.estornar', { event_id: sis.uuid.get('@2.e0'), justificativa: 'Lançado errado' }, { idempotencyKey: 'estorno-chegada-13100039', avisosAceitos: AVISOS });
      assert.equal(e.ok, true, JSON.stringify(e.error));
      const t2 = F.tabelas(sis);
      assert.ok(t2.ANIMAIS.some((a) => a.animal_id === id), 'a bezerra continua cadastrada');
      assert.deepEqual(t2.ALOCACOES_FINANCEIRAS.filter((a) => a.animal_id === id).map((a) => a.valor_alocado), [22500], 'o custo do rateio continua com ela');
      assert.deepEqual(F.oraculoGlobal(sis, F.estado(t2), []).map((f) => f.assinatura + ': ' + f.mensagem), [], 'integridade, projeção e as três visões depois do estorno');
    },
  },
  {
    // Revisão da Fase 4, rodada 3, achado 16 (o falso positivo da semente 77700107, CORRECAO:B1:SEGUINTE:tit): a baixa em parte com
    // boleto, desfeita, deixa duas parcelas gêmeas em aberto (o mesmo valor e o mesmo vencimento) que diferem só pela forma de
    // pagamento. O b1 depois do comando seguinte acha no substituto a parcela do original pela chave; sem a forma na chave, as
    // gêmeas tinham a mesma chave, e a do original sem forma casava com a do substituto com boleto (a baixa sem forma gravava forma
    // vazia num caminho e o boleto no outro, e o oráculo acusava um sistema certo). Com o gerador de hoje, a sequência da semente não
    // passa mais por aqui; o caso fica fixado por esta sequência.
    nome: 'parcelas gêmeas de uma baixa em parte desfeita: a chave do b1 as separa pela forma de pagamento, e cada uma casa com a do substituto',
    comandos: [
      passo(0, 'evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-03-10', conta_id: '@conta', valor: 90000, descricao: 'Visita da veterinária' }, parcelas: [{ data_vencimento: '2026-04-10' }] }),
    ],
    esperado: { 0: 'OK' },
    depois: (sis, t) => {
      const ext = (c) => ({ idempotencyKey: 'gemeas-' + c, avisosAceitos: AVISOS });
      const eid = sis.uuid.get('@0.e0');
      const p0 = t.PARCELAS.find((p) => p.financial_id === sis.uuid.get('@0.m0'));
      const b = sis.api('parcela.baixar', { parcela_id: p0.parcela_id, data_pagamento: '2026-04-10', valor: 45000, forma_pagamento: 'BOLETO' }, ext('baixa'));
      assert.equal(b.ok, true, JSON.stringify(b.error));
      const paga = F.tabelas(sis).PARCELAS.find((p) => p.financial_id === p0.financial_id && p.status === 'LIQUIDADA');
      const d = sis.api('parcela.desfazerBaixa', { parcela_id: paga.parcela_id, justificativa: 'Pagamento lançado errado' }, ext('desfazer'));
      assert.equal(d.ok, true, JSON.stringify(d.error));
      const S1 = F.estado(F.tabelas(sis));
      const ps1 = F.parcelasDoEventoModelo(S1, eid);
      assert.deepEqual(ps1.map((x) => [x.p.valor, x.p.status, x.p.forma_pagamento || null]).sort(), [[45000, 'ABERTA', null], [45000, 'ABERTA', 'BOLETO']], 'as gêmeas: o mesmo valor e vencimento, em aberto, uma com boleto');
      assert.equal(new Set(ps1.map((x) => x.chave)).size, ps1.length, 'cada gêmea tem a sua chave');
      const c = sis.api('evento.corrigir', { event_id: eid, justificativa: 'Conferido de novo', mudanca: {} }, ext('corrigir'));
      assert.equal(c.ok, true, JSON.stringify(c.error));
      const ps2 = F.parcelasDoEventoModelo(F.estado(F.tabelas(sis)), c.data.event_id);
      ps1.forEach((x) => {
        const y = ps2.find((z) => z.chave === x.chave);
        assert.ok(y, 'a parcela ' + x.chave + ' tem a correspondente no substituto');
        assert.equal(y.p.forma_pagamento || null, x.p.forma_pagamento || null, 'a correspondente tem a mesma forma de pagamento');
      });
    },
  },
  {
    // Semente 13620147 da leva da etapa da cota (CORRECAO:B1:RECUSA:COMPRA, no sistema; já acontecia no código de antes da etapa): o
    // animal HISTORICO (lá, comprado numa importação com data antes do marco zero; aqui, nascido antes dele) volta ao rebanho por uma
    // compra e depois é transferido. A correção sem mudança da compra era recusada com "animal não encontrado": sem o original, a
    // projeção do animal tem só a linha histórica e a transferência, sem entrada nenhuma desde o marco zero, e sai ANULADO. Na correção
    // de uma volta, a situação sem o original não decide (RN-045); a linha do tempo final, com o substituto, decide — e a correção para
    // depois da transferência continua recusada por ela.
    nome: 'compra de volta do animal HISTORICO com a transferência depois: a correção sem mudança é aceita; para depois da transferência, FORA_DO_REBANHO',
    comandos: [
      passo(0, 'evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2025-12-29', pasto_destino_id: '@p:D', tipo_parto: 'NORMAL' }, animais: [{ animal_id: '@b:3' }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'M', brinco: '210' }] }),
      passo(1, 'evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2026-04-20', partner_id: '@f:fornecedor', valor_animais: 250000, pasto_destino_id: '@p:A', modalidade: 'CABECA', preco_unitario: 250000 }, animais: [{ animal_id: '@0.a0' }], parcelas: [{ data_vencimento: '2026-05-20' }] }),
      passo(2, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-06-21', pasto_origem_id: '@p:A', pasto_destino_id: '@p:B' }, animais: [{ animal_id: '@0.a0' }] }),
    ],
    esperado: { 0: 'OK', 1: 'OK', 2: 'OK' },
    depois: (sis) => {
      const id = sis.uuid.get('@0.a0');
      const animal = () => F.tabelas(sis).ANIMAIS.find((a) => a.animal_id === id);
      const ext = (c) => ({ idempotencyKey: 'volta-historico-' + c, avisosAceitos: AVISOS });
      const eid = sis.uuid.get('@1.e0');
      const ob = sis.api('evento.obter', { event_id: eid });
      assert.equal(ob.ok, true, JSON.stringify(ob.error));
      const dados = Object.assign(JSON.parse(JSON.stringify(ob.data.correcao)), { event_id: eid, justificativa: 'Conferido de novo' });
      delete dados.criados;
      const c = sis.api('evento.corrigir', dados, ext('sem-mudanca'));
      assert.equal(c.ok, true, JSON.stringify(c.error));
      const a = animal();
      assert.deepEqual([a.situacao_cadastral, a.pasto_atual_id, a.data_entrada, a.custo_aquisicao], ['ATIVO', sis.uuid.get('@p:B'), '2026-04-20', 250000]);
      assert.deepEqual(F.oraculoGlobal(sis, F.estado(F.tabelas(sis)), []).map((f) => f.assinatura + ': ' + f.mensagem), [], 'integridade, projeção e as três visões depois da correção');
      // A linha do tempo final ainda decide: a compra para depois da transferência deixaria a transferência fora do rebanho.
      const tarde = Object.assign({}, dados, { event_id: c.data.event_id, campos: Object.assign({}, dados.campos, { event_date: '2026-07-01' }), parcelas: [{ data_vencimento: '2026-07-31' }] });
      const r = sis.api('evento.corrigir', tarde, ext('depois-da-transferencia'));
      assert.equal(r.ok, false, 'a compra para depois da transferência');
      assert.deepEqual(r.error.details.map((d) => [d.codigo, d.conflito && d.conflito.event_id]), [['FORA_DO_REBANHO', sis.uuid.get('@2.e0')]]);
      assert.equal(animal().situacao_cadastral, 'ATIVO');
    },
  },
  {
    // Semente 16730050 da leva da Fase 5, E5.1 (CORRECAO:B4:agenda; o código é o da Fase 3): duas aplicações no mesmo animal no
    // mesmo dia com o mesmo fim de carência. A agenda mostrava a carência da primeira LINHA da aba; a correção sem mudança da
    // medicação grava o substituto no fim da aba, e a agenda do dia passava a mostrar a vermifugação (outro evento, outro produto).
    // Conserto (HealthService.carenciaEm): no empate do fim e do dia vale a primeira na ordem do dia (a posição do primeiro da
    // cadeia de substituição, depois o event_seq; desenho-base 16.1), que a correção não muda. O mesmo no aviso da venda.
    nome: 'duas aplicações no mesmo dia com o mesmo fim de carência: a correção sem mudança da primeira não troca a carência da agenda',
    opcoes: { ordem: 'reverse', reuso: false, vazio: true },
    comandos: [
      passo(3, 'config.salvar', { valores: { data_marco_zero: '2026-01-01' } }, { avisos: [], tempo: { D: '2026-11-13', avanco: 400 } }),
      passo(47, 'evento.registrar', { tipo: 'ENTRADA_INICIAL', campos: { event_date: '2026-01-01' }, animais: [{ sexo: 'M', pasto_destino_id: '@p:B', origem: 'DESCONHECIDA', brinco: '101', castrado: true, reprodutor: false }, { sexo: 'M', pasto_destino_id: '@p:B', origem: 'DESCONHECIDA', castrado: false, reprodutor: true, peso: 283.9, metodo_pesagem: 'BALANCA' }] }, { avisos: [] }),
      passo(49, 'evento.registrar', { tipo: 'SANIDADE', subtipo: 'MEDICACAO', campos: { event_date: '2026-01-02', produto_id: '@v:antibiotico', modo_dose: 'POR_PESO', dose_referencia: 0.0333, periodo_carencia_dias: 30 }, animais: [{ animal_id: '@47.a1' }] }),
      passo(68, 'evento.registrar', { tipo: 'SANIDADE', subtipo: 'VERMIFUGACAO', campos: { event_date: '2026-01-02', produto_id: '@v:vermifugo', modo_dose: 'POR_CABECA', dose_referencia: 5, quantidade_consumida_total: 10, protocol_id: '@q:campanha', periodo_carencia_dias: 30, data_proxima_aplicacao: '2026-02-01' }, animais: [{ animal_id: '@47.a1' }] }),
    ],
    esperado: { 3: 'OK', 47: 'OK', 49: 'OK', 68: 'OK' },
    depois: (sis) => {
      const med = sis.uuid.get('@49.e0');
      const animal = sis.uuid.get('@47.a1');
      const carencia = (data) => {
        const r = sis.api('sanidade.agenda', { data });
        assert.equal(r.ok, true, JSON.stringify(r.error));
        return r.data.carencia.filter((c) => c.animal_id === animal).map((c) => [c.event_id, c.nome_produto, c.data_aplicacao, c.fim]);
      };
      const antes = ['2026-01-02', '2026-01-20'].map(carencia);
      antes.forEach((x) => assert.equal(x.length === 1 && x[0][0], med, 'no empate, a primeira na ordem do dia: a medicação'));
      const ob = sis.api('evento.obter', { event_id: med });
      assert.equal(ob.ok, true, JSON.stringify(ob.error));
      const dados = Object.assign(JSON.parse(JSON.stringify(ob.data.correcao)), { event_id: med, justificativa: 'Conferido de novo' });
      delete dados.criados;
      const c = sis.api('evento.corrigir', dados, { idempotencyKey: 'carencia-empate-sem-mudanca', avisosAceitos: AVISOS });
      assert.equal(c.ok, true, JSON.stringify(c.error));
      const depois = ['2026-01-02', '2026-01-20'].map(carencia);
      assert.deepEqual(depois, antes.map((x) => [[c.data.event_id].concat(x[0].slice(1))]), 'a correção sem mudança não troca a carência mostrada (o substituto no lugar do original)');
      assert.deepEqual(F.oraculoGlobal(sis, F.estado(F.tabelas(sis)), []).map((f) => f.assinatura + ': ' + f.mensagem), [], 'integridade, projeção e as três visões depois da correção');
    },
  },
  {
    // Semente 13750055 da leva da Fase 5, relatórios 10 a 17 (RELATORIO:UMA_FONTE_CUSTOS_PASTO; CONTRATOS, seção 75): o estorno da
    // entrada inicial de base, um touro novo no Pasto B e a correção de localização para o Pasto C, que não tem área. Só o Pasto C
    // teve animal no período: a tela dos custos por pasto (`Custos.listaPastos`) dava 0 ha no total e no próprio, e o relatório 15,
    // vazio. A regra ficou no domínio: o grupo com pasto e sem nenhum pasto com área tem a área vazia (nunca 0 ha); o grupo sem pasto
    // nenhum (o arrendado), 0 ha de verdade.
    nome: 'custos por pasto com só o pasto sem área no período: a área do total e da posse vazia na tela e no relatório 15 (SEM_AREA), nunca 0 ha',
    opcoes: { ordem: 'reverse', reuso: false, vazio: false },
    comandos: [
      passo(6, 'evento.estornar', { event_id: '00000000-0000-4000-8000-0000000000b6', justificativa: 'Lançado errado' }),
      passo(8, 'evento.registrar', { tipo: 'ENTRADA_INICIAL', campos: { event_date: '2026-01-01', valor_abertura_origem: 'TABELA_PRECOS' }, animais: [{ sexo: 'M', pasto_destino_id: '@p:B', origem: 'DESCONHECIDA', brinco: 'A28', idade_meses: 73, castrado: false, reprodutor: true, peso: 510.1, metodo_pesagem: 'BALANCA' }] }),
      passo(16, 'evento.registrar', { tipo: 'AJUSTE_INVENTARIO', subtipo: 'CORRECAO_LOCALIZACAO', campos: { event_date: '2026-01-01', justificativa: 'Achado em outro pasto' }, animais: [{ animal_id: '@8.a0', pasto_destino_id: '@p:C' }] }),
    ],
    esperado: { 6: 'OK', 8: 'OK', 16: 'OK' },
    depois: (sis) => {
      const filtro = { de: '2026-01-01', data: '2026-10-19' };
      const tela = sis.api('financeiro.custosAnimal', Object.assign({ visao: 'PASTOS' }, filtro));
      assert.equal(tela.ok, true, JSON.stringify(tela.error));
      assert.deepEqual([tela.data.total.pastos, tela.data.total.sem_area, tela.data.total.area_hectares, tela.data.total.custo_ha], [1, 1, null, null]);
      assert.deepEqual(tela.data.por_posse.map((p) => [p.posse, p.pastos, p.area_hectares]), [['PROPRIO', 1, null], ['ARRENDADO', 0, 0]]);
      const rel = sis.api('relatorio.obter', { id: 'custos_pasto', filtros: { data_inicio: filtro.de, data_fim: filtro.data } });
      assert.equal(rel.ok, true, JSON.stringify(rel.error));
      const total = (id) => rel.data.totais.find((x) => x.id === id);
      assert.deepEqual(['area_ha', 'custo_ha', 'animais_dia'].map((id) => [id, total(id).valor, total(id).motivo]), [['area_ha', null, 'SEM_AREA'], ['custo_ha', null, 'SEM_AREA'], ['animais_dia', 292, null]]);
    },
  },
  {
    // Semente 13750049 da mesma leva (TEMPO:rel3:fluxo_financeiro; achado no oráculo, não no sistema): na base vazia, a mudança do
    // marco zero mudava o fluxo financeiro numa data passada — por desenho, o período conta do marco zero em diante (seção 71, o
    // aviso PERIODO_PARCIAL). A impressão dos cadastros do grupo `rel3:fluxo_financeiro` passou a ter o marco zero, como os outros
    // sete (pelos parâmetros do inventário). O item de lista reservado é recusado (CODIGO_RESERVADO), como no teste aleatório; o
    // retrato da viagem no tempo é o do passo 2 (em 07/02/2026).
    nome: 'fluxo financeiro e a mudança do marco zero: o oráculo da viagem no tempo conta o marco zero entre os cadastros que o relatório 16 lê',
    opcoes: { ordem: 'alpha', reuso: false, vazio: true },
    comandos: [
      passo(2, 'lista.salvar', { lista_id: '@l:TIPO_DEDUCAO_VENDA:FRETE', ativo: false, justificativa: 'Lista revista' }, { avisos: [], tempo: { D: '2026-02-07', avanco: 200 } }),
      passo(11, 'config.salvar', { valores: { data_marco_zero: '2025-12-01' } }, { avisos: [] }),
    ],
    esperado: { 2: 'VALIDATION:CODIGO_RESERVADO', 11: 'OK' },
  },
  {
    // Sementes 13750104 e 13750107 da mesma leva (TEMPO:CADASTRO_NUMERO:custoP; achado no oráculo, não no sistema): a área medida de
    // novo no Pasto C, que não tinha área, mudava `sem_area` (e `custo_com_area`) dos custos por pasto numa data passada. Os dois
    // são a conta do R$/ha (07, seção 10: custo ÷ area_hectares), que lê a área do cadastro de hoje (PASTOS não guarda a área por
    // vigência; CONTRATOS, seção 58) — como a área e o R$/ha, que o oráculo já deixava mudar com `pasto.salvar`. O oráculo passou a
    // deixar os dois também (CONTRATOS, seção 75); o custo, o alocado e os animais-dia de cada pasto continuam conferidos.
    nome: 'custos por pasto e a área medida de novo: a contagem dos pastos sem área e o custo dos com área seguem o cadastro de hoje, como o R$/ha',
    opcoes: { ordem: 'alpha', reuso: true, vazio: false },
    comandos: [
      passo(24, 'pasto.salvar', { pasture_id: '@p:C', campos: { area_hectares: 0.5, capacidade_estimada_cabecas: 50 }, justificativa: 'Área medida de novo' }, { avisos: [] }),
    ],
    esperado: { 24: 'OK' },
    depois: (sis) => {
      const tela = sis.api('financeiro.custosAnimal', { visao: 'PASTOS', de: '2026-01-01', data: '2026-11-13' });
      assert.equal(tela.ok, true, JSON.stringify(tela.error));
      assert.equal(tela.data.total.sem_area, 0, 'o Pasto C tem área agora');
      assert.ok(tela.data.pastos.every((p) => p.area_hectares !== null), 'todo pasto listado com área');
    },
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
    if (caso.depois) { caso.depois(fora.sis, t); return; }
    t.FINANCEIRO.filter((f) => f.descricao === 'Visita da veterinária').forEach((f) => assert.equal(f.animal_id, null, 'o lançamento rateado em parte não tem animal direto'));
  });
});
