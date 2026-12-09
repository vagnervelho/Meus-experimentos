'use strict';
/**
 * A massa conhecida dos relatórios 10 a 17 da Fase 5 (CONTRATOS, seção 75), usada pelos testes Node (tests/relatorios.10a17.test.js)
 * e pelos de tela (tests/ui/relatorios.10a17.test.js): a de tests/apoio-relatorios.js (massaRelatorios) com os fatos que os
 * relatórios 11, 12, 16 e 17 pedem.
 */
const R = require('./apoio-relatorios');

/**
 * A massa dos relatórios 2 a 9 (massaRelatorios) e mais: a "Vacina Aftosa" (sem estoque, R$ 3,00 a dose) aplicada em 10/04 na
 * 101, na 102 e no 900 (lote L-77, uma dose cada: R$ 3,00 por cabeça, rateado por cabeça); a vermifugação da 501 em 05/06 com
 * "Ivermectina 1%" digitada (5 mL, sem custo, sem lote, carência de 30 dias: até 05/07); a "Estação 26" (15/04 a 30/06) com a 101,
 * a 102 e o 900 expostos em 20/04 e o diagnóstico em 20/08 (101 prenha, 102 vazia); o preço de referência geral de R$ 15,00 por
 * kg vivo desde 01/01/2026; o saldo de caixa inicial de R$ 1.000,00 em 01/01/2026; o recebimento da venda da 201 em 31/07 (o
 * Funrural retido é quitado junto). → o retorno de massaRelatorios com {vacina, est}.
 */
function massa1017(s) {
  const m = R.massaRelatorios(s);
  const c = (rota, dados, k) => R.cmd(s, rota, dados, 'r17-' + k);
  m.vacina = c('produto.salvar', { campos: { nome: 'Vacina Aftosa', categoria: 'VACINA', unidade: 'dose', controla_estoque: false, custo_unitario: 3 } }, 'prod').product_id;
  m.ev.vac = c('evento.registrar', { tipo: 'SANIDADE', subtipo: 'VACINACAO', campos: { event_date: '2026-04-10', produto_id: m.vacina, modo_dose: 'POR_CABECA', dose_referencia: 1, lote: 'L-77', validade: '2027-01-31' }, animais: ['101', '102', '900'].map((b) => ({ animal_id: m.id[b] })) }, 'vac');
  m.ev.verm = c('evento.registrar', { tipo: 'SANIDADE', subtipo: 'VERMIFUGACAO', campos: { event_date: '2026-06-05', nome_produto: 'Ivermectina 1%', modo_dose: 'POR_CABECA', dose_referencia: 5, unidade_dose: 'mL', periodo_carencia_dias: 30 }, animais: [{ animal_id: m.id['501'] }] }, 'verm');
  m.est = c('estacao.salvar', { campos: { nome: 'Estação 26', data_inicio: '2026-04-15', data_fim: '2026-06-30', tipo: 'MONTA_NATURAL' } }, 'est').estacao_id;
  c('evento.registrar', { tipo: 'REPRODUCAO', subtipo: 'EXPOSICAO', campos: { event_date: '2026-04-20', estacao_id: m.est }, animais: ['101', '102', '900'].map((b) => ({ animal_id: m.id[b] })) }, 'exp');
  c('evento.registrar', { tipo: 'REPRODUCAO', subtipo: 'DIAGNOSTICO_GESTACAO', campos: { event_date: '2026-08-20', metodo: 'PALPACAO', estacao_id: m.est }, animais: [{ animal_id: m.id['101'], resultado: 'POSITIVO', idade_gestacional_dias: 120 }, { animal_id: m.id['102'], resultado: 'NEGATIVO' }] }, 'dg');
  c('preco.salvar', { campos: { escopo: 'GERAL', base: 'KG_VIVO', valor: 1500, vigencia_inicio: '2026-01-01' } }, 'preco');
  c('config.salvar', { valores: { caixa_saldo_inicial: '1000', caixa_saldo_inicial_data: '2026-01-01' } }, 'saldo');
  const receita = s.tabela('FINANCEIRO').find((f) => f.event_id === m.ev.v1.event_id && f.tipo === 'RECEITA');
  c('parcela.baixar', { parcela_id: s.tabela('PARCELAS').find((p) => p.financial_id === receita.financial_id).parcela_id, data_pagamento: '2026-07-31', forma_pagamento: 'PIX' }, 'baixa');
  return m;
}

module.exports = { massa1017 };
