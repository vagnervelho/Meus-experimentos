'use strict';
/**
 * Apoio aos testes de interface do painel da tela Início (Fase 5, E5.1; CONTRATOS, seção 73): uma base conhecida, gravada pela
 * api() como na conta real, com posição, fluxos, financeiro, preço e pesagens. Não é arquivo de teste.
 *
 * Marco zero 01/01/2026; relógio do harness em 13/11/2026 (o período padrão do painel vai de 01/12/2025 a 13/11/2026).
 * - 01/01: M1 (macho, A, 300 kg), M2 (macho, B, 320 kg), F1 (vaca, A, 450 kg), F2 (vaca, B, 420 kg).
 * - 10/02: compra de C1 (macho) e C2 (fêmea) para o A, R$ 2.500,00 cada (R$ 5.000,00 a prazo).
 * - 01/03: preço geral de R$ 3.000,00 por cabeça. 15/03: F1 pare uma bezerra viva no A.
 * - 05/04: pesagem de M1 310, M2 330, F1 455, F2 425 e C1 260 (média 356,0 kg; n = 5).
 * - 10/04: energia de R$ 120,00, paga em 25/04. 01/05: sal de R$ 300,00 rateado por cabeça entre F1, F2 e M1.
 * - 20/05: venda de M1 e M2 por R$ 4.000,00 cada (a prazo). 05/06: C1 morre no A.
 */
const A = require('./apoio');

const { S } = A;
const TODOS = ['POSSIVEL_DUPLICIDADE', 'LOTACAO_ACIMA_DA_CAPACIDADE', 'VALOR_DIVERGENTE', 'RATEIO_SEM_PESO', 'CARENCIA_ATIVA', 'RATEIO_BASE_ZERO'];

function ok(s, rota, dados, chave) {
  const r = s.api({ rota, dados, idempotencyKey: chave || 'painel-' + rota + '-' + Math.random(), avisosAceitos: TODOS });
  if (!r.ok) throw new Error('semente recusada (' + rota + '): ' + JSON.stringify(r.error).slice(0, 600));
  return r.data;
}
function conta(s, cod) { return s.tabela('PLANO_CONTAS').find((x) => x.codigo === cod).conta_id; }
function finDo(s, eid) { return s.tabela('FINANCEIRO').filter((f) => f.event_id === eid); }
function baixar(s, eventId, data) {
  const parc = s.tabela('PARCELAS').find((p) => p.financial_id === finDo(s, eventId)[0].financial_id);
  ok(s, 'parcela.baixar', { data_pagamento: data, forma_pagamento: 'PIX', itens: [{ parcela_id: parc.parcela_id }] });
}
const lancamento = (campos, venc) => ({ tipo: 'LANCAMENTO_FINANCEIRO', campos, parcelas: [{ data_vencimento: venc }] });

/** A base do painel no sistema `s` (A.sistema()). → {id: {brinco: animal_id}}. */
function semearPainel(s) {
  const b = (brinco, sexo, pasto, nasc, peso, extra) => S.bicho(Object.assign({ brinco, sexo, pasto_destino_id: pasto, data_nascimento: nasc, data_nascimento_confianca: 'CONFIRMADA', peso, metodo_pesagem: 'BALANCA' }, extra || {}));
  const ent = ok(s, 'evento.registrar', S.entradaInicial([
    b('M1', 'M', S.PASTOS.A, '2024-06-01', 300), b('M2', 'M', S.PASTOS.B, '2024-06-01', 320),
    b('F1', 'F', S.PASTOS.A, '2022-01-01', 450, { partos_previos: 1 }), b('F2', 'F', S.PASTOS.B, '2022-01-01', 420, { partos_previos: 1 }),
  ], { event_date: S.D0 })).animais;
  const id = {};
  ent.forEach((a) => { id[a.brinco] = a.animal_id; });
  const forn = ok(s, 'parceiro.salvar', { campos: { nome: 'Fornecedor', tipos: ['FORNECEDOR'] } }).partner_id;
  const compr = ok(s, 'parceiro.salvar', { campos: { nome: 'Frigorífico', tipos: ['COMPRADOR'] } }).partner_id;
  const c = ok(s, 'evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2026-02-10', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 250000, valor_animais: 500000 },
    animais: [{ brinco: 'C1', sexo: 'M', castrado: false, reprodutor: false, idade_meses: 10, peso: 250 }, { brinco: 'C2', sexo: 'F', idade_meses: 10, peso: 240 }], parcelas: [{ data_vencimento: '2026-03-10' }] });
  c.animais.forEach((a) => { id[a.brinco] = a.animal_id; });
  ok(s, 'preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 300000, vigencia_inicio: '2026-03-01' } });
  ok(s, 'evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2026-03-15' }, animais: [{ animal_id: id.F1 }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'F' }] });
  ok(s, 'evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-04-05', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: id.M1, peso: 310 }, { animal_id: id.M2, peso: 330 }, { animal_id: id.F1, peso: 455 }, { animal_id: id.F2, peso: 425 }, { animal_id: id.C1, peso: 260 }] });
  const en = ok(s, 'evento.registrar', lancamento({ event_date: '2026-04-10', conta_id: conta(s, 'ENERGIA'), valor: 12000, descricao: 'Energia' }, '2026-04-30'));
  baixar(s, en.event_id, '2026-04-25');
  const sal = ok(s, 'evento.registrar', lancamento({ event_date: '2026-05-01', conta_id: conta(s, 'OUTROS_GASTOS'), valor: 30000, descricao: 'Sal mineral' }, '2026-05-05'));
  ok(s, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-05-02', financial_id: finDo(s, sal.event_id)[0].financial_id, criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-05-01' }, animais_rateio: [{ animal_id: id.M1 }, { animal_id: id.F1 }, { animal_id: id.F2 }] });
  ok(s, 'evento.registrar', { tipo: 'VENDA', campos: { event_date: '2026-05-20', partner_id: compr, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 800000 }, animais: [{ animal_id: id.M1 }, { animal_id: id.M2 }], parcelas: [{ data_vencimento: '2026-06-20' }] });
  ok(s, 'evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-06-05', causa: 'DOENCA' }, animais: [{ animal_id: id.C1 }] });
  return { id };
}

module.exports = { semearPainel, ok, conta };
