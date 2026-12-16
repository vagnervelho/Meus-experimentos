'use strict';
/**
 * Pendências pós-entrega da Fase 5 (CONTRATOS, seção 87), grupo "números e testes aleatórios". Escritos antes do conserto e conferidos
 * falhando pela causa:
 *  - (k) `InventoryService.somarFluxos_` somava `valor || 0`: a cabeça da compra ou da venda sem valor no lançamento principal (sem
 *    a alocação, ou com a célula do valor vazia) entrava como R$ 0,00 no item 5 e no item 6 do painel e no G7, sem motivo (R-14).
 *    Hoje nenhum comando chega a isso (80.6: o RATEIO recusa deixar cabeça de fora); chega a planilha mexida à mão. A regra do contrato
 *    (80.6, o oráculo PAINEL5:R14_REAIS): nenhuma cabeça com valor → null com SEM_VALOR_NO_EVENTO; parte delas → o valor das que têm,
 *    com a cobertura (quantas ficaram de fora e por quê).
 *  - (l) o teste aleatório contava só a prenhez com número entre os indicadores da reprodução (82.8): agora cada um dos 8 tem o seu
 *    contador (com número e vazio), nas stats de cada semente; uma leva curta de sementes fixas exige cada um conferido (e cinco com número).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const F = require('./apoio-fuzz');
const { createGas } = require('./harness');

const { js } = S;
const AVISOS = ['POSSIVEL_DUPLICIDADE', 'LOTACAO_ACIMA_DA_CAPACIDADE', 'VALOR_DIVERGENTE', 'RATEIO_SEM_PESO', 'CARENCIA_ATIVA', 'RATEIO_BASE_ZERO'];

// ------------------------------------------------------------------ (k) a soma dos fluxos sem zero inventado ----

test('(k) somarFluxos: a cabeça sem valor não vira zero; nenhuma com valor → null com SEM_VALOR_NO_EVENTO; parte → o valor das outras e quantas ficaram de fora', () => {
  const G = createGas({ order: 'alpha' }).G;
  const l = (tipo, ev, valor) => ({ tipo, event_id: ev, valor });
  const so = (linhas, motivo) => js(G.InventoryService.somarFluxos(linhas, motivo || null));
  // Todas com valor: como antes (e sem cabeça, zero é informação).
  const cheio = so([l('compras', 'e1', 250000), l('compras', 'e1', 250000), l('vendas', 'e2', 400000), l('mortes', 'e3', null)]);
  assert.deepEqual(cheio.compras, { cabecas: 2, eventos: 1, motivo: null, valor: 500000, sem_valor: 0, motivo_valor: null });
  assert.deepEqual(cheio.vendas, { cabecas: 1, eventos: 1, motivo: null, valor: 400000, sem_valor: 0, motivo_valor: null });
  assert.deepEqual(cheio.mortes, { cabecas: 1, eventos: 1, motivo: null }, 'a morte não tem valor: nada muda');
  assert.deepEqual(so([]).compras, { cabecas: 0, eventos: 0, motivo: null, valor: 0, sem_valor: 0, motivo_valor: null }, 'sem compra no período: zero é informação');
  // Nenhuma cabeça com valor: vazio com o motivo, nunca R$ 0,00.
  assert.deepEqual(so([l('compras', 'e1', null), l('compras', 'e1', null)]).compras, { cabecas: 2, eventos: 1, motivo: null, valor: null, sem_valor: 2, motivo_valor: 'SEM_VALOR_NO_EVENTO' });
  // Parte delas: o valor das que têm, e quantas ficaram de fora (o motivo do que falta).
  assert.deepEqual(so([l('vendas', 'e2', 400000), l('vendas', 'e2', null)]).vendas, { cabecas: 2, eventos: 1, motivo: null, valor: 400000, sem_valor: 1, motivo_valor: 'SEM_VALOR_NO_EVENTO' });
  // O período sem dado: tudo vazio com o motivo do período (como antes).
  assert.deepEqual(so([l('compras', 'e1', 1)], 'ANTERIOR_AO_MARCO_ZERO').compras, { cabecas: null, eventos: null, motivo: 'ANTERIOR_AO_MARCO_ZERO', valor: null, sem_valor: null, motivo_valor: 'ANTERIOR_AO_MARCO_ZERO' });
});

/** Compra de C1 e C2 (R$ 2.500,00 cada) em 10/02 e venda deles em 20/05 (R$ 4.000,00 cada); hoje 10/07/2026. */
function base() {
  const s = S.sistema();
  s.gas.clock.now = Date.parse('2026-07-10T15:00:00.000Z');
  s.api = (rota, dados) => js(s.gas.exec(() => s.G.api({ rota, dados: dados || {}, idempotencyKey: 'pn-' + Math.random(), avisosAceitos: AVISOS })));
  s.ok = (rota, dados) => { const r = s.api(rota, dados); assert.equal(r.ok, true, rota + ': ' + String(JSON.stringify(r.error)).slice(0, 800)); return r.data; };
  s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: 'F1', partos_previos: 1, data_nascimento: '2022-01-01', data_nascimento_confianca: 'CONFIRMADA', peso: 450, metodo_pesagem: 'BALANCA' })], { event_date: S.D0 }));
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Fornecedor', tipos: ['FORNECEDOR'] } }).partner_id;
  const compr = s.ok('parceiro.salvar', { campos: { nome: 'Frigorífico', tipos: ['COMPRADOR'] } }).partner_id;
  const c = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2026-02-10', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 250000, valor_animais: 500000 },
    animais: [{ brinco: 'C1', sexo: 'M', castrado: false, reprodutor: false, idade_meses: 10, peso: 250 }, { brinco: 'C2', sexo: 'M', castrado: false, reprodutor: false, idade_meses: 10, peso: 240 }], parcelas: [{ data_vencimento: '2026-03-10' }] });
  const ids = c.animais.map((a) => a.animal_id);
  const v = s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2026-05-20', partner_id: compr, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 800000 }, animais: ids.map((id) => ({ animal_id: id })), parcelas: [{ data_vencimento: '2026-06-20' }] });
  /** As alocações do lançamento principal do evento (a conta dos animais na compra, a receita da venda), por animal. */
  s.alocacoes = (eventId, natureza) => {
    const fin = s.tabela('FINANCEIRO').find((f) => f.event_id === eventId && f.natureza === natureza);
    const rat = s.tabela('RATEIOS').filter((r) => r.financial_id === fin.financial_id).map((r) => r.rateio_id);
    return s.tabela('ALOCACOES_FINANCEIRAS').filter((a) => rat.indexOf(a.rateio_id) >= 0);
  };
  s.compra = c.event_id;
  s.venda = v.event_id;
  s.ids = ids;
  s.painel = () => s.ok('dashboard.obter', { data_inicio: '2026-01-01', data_fim: '2026-07-10' });
  return s;
}

test('(k) o painel: a cabeça sem alocação no lançamento principal não vira R$ 0,00 — itens 5 e 6 com a cobertura ou vazios com o motivo, e o G7 igual', () => {
  const s = base();
  const antes = s.painel();
  assert.deepEqual([antes.itens.compras.reais, antes.itens.vendas.reais], [{ valor: 500000, motivo: null }, { valor: 800000, motivo: null }], 'tudo com valor: como antes, sem a cobertura');
  // A planilha mexida à mão: some a alocação de C2 na compra (a cabeça sem valor no lançamento principal).
  const ac = s.alocacoes(s.compra, 'AQUISICAO_ANIMAIS');
  assert.equal(ac.length, 2);
  s.apagarLinha('ALOCACOES_FINANCEIRAS', ac.find((a) => a.animal_id === s.ids[1]).alloc_id);
  const parte = s.painel();
  assert.deepEqual(parte.itens.compras.valor, 2, 'as cabeças continuam contadas');
  assert.deepEqual(parte.itens.compras.reais, { valor: 250000, motivo: null, cobertura: { cabecas: 2, com_valor: 1, sem_valor: 1, motivo: 'SEM_VALOR_NO_EVENTO' } });
  const fev = parte.series.compras_vendas.pontos.find((p) => p.mes === '2026-02');
  assert.deepEqual([fev.compras, fev.valor_compras, fev.sem_valor_compras, fev.motivo_valor_compras], [2, 250000, 1, 'SEM_VALOR_NO_EVENTO'], 'G7 de fevereiro');
  // Some também a de C1: nenhuma cabeça com valor → vazio com o motivo, nunca zero.
  s.apagarLinha('ALOCACOES_FINANCEIRAS', ac.find((a) => a.animal_id === s.ids[0]).alloc_id);
  const nada = s.painel();
  assert.deepEqual(nada.itens.compras.reais, { valor: null, motivo: 'SEM_VALOR_NO_EVENTO', cobertura: { cabecas: 2, com_valor: 0, sem_valor: 2, motivo: 'SEM_VALOR_NO_EVENTO' } });
  const fev2 = nada.series.compras_vendas.pontos.find((p) => p.mes === '2026-02');
  assert.deepEqual([fev2.compras, fev2.valor_compras, fev2.sem_valor_compras, fev2.motivo_valor_compras], [2, null, 2, 'SEM_VALOR_NO_EVENTO']);
  // Os meses sem compra seguem com zero (zero é informação), e a venda segue inteira.
  const mar = nada.series.compras_vendas.pontos.find((p) => p.mes === '2026-03');
  assert.deepEqual([mar.compras, mar.valor_compras, mar.sem_valor_compras, mar.motivo_valor_compras], [0, 0, 0, null]);
  assert.deepEqual(nada.itens.vendas.reais, { valor: 800000, motivo: null });
});

test('(k) o painel: a célula do valor alocado apagada à mão também é "sem valor", não R$ 0,00 (a venda)', () => {
  const s = base();
  const av = s.alocacoes(s.venda, 'RECEITA_VENDA_ANIMAIS');
  assert.equal(av.length, 2);
  s.editar('ALOCACOES_FINANCEIRAS', av[0].alloc_id, 'valor_alocado', '');
  const d = s.painel();
  assert.deepEqual(d.itens.vendas.reais, { valor: 400000, motivo: null, cobertura: { cabecas: 2, com_valor: 1, sem_valor: 1, motivo: 'SEM_VALOR_NO_EVENTO' } });
  const mai = d.series.compras_vendas.pontos.find((p) => p.mes === '2026-05');
  assert.deepEqual([mai.vendas, mai.valor_vendas, mai.sem_valor_vendas, mai.motivo_valor_vendas], [2, 400000, 1, 'SEM_VALOR_NO_EVENTO']);
});

test('(k) o modelo do teste aleatório: a soma do modelo também não inventa zero (o oráculo ITEM4_7 compara com ela)', () => {
  const l = (tipo, ev, valor) => ({ tipo, ev, valor });
  const so = F.somarFluxosModelo;
  assert.deepEqual(so([l('compras', 'e1', null), l('compras', 'e1', null)]).compras, { cabecas: 2, eventos: 1, valor: null, sem_valor: 2 });
  assert.deepEqual(so([l('compras', 'e1', 100), l('compras', 'e1', null)]).compras, { cabecas: 2, eventos: 1, valor: 100, sem_valor: 1 });
  assert.deepEqual(so([]).vendas, { cabecas: 0, eventos: 0, valor: 0, sem_valor: 0 });
});

// ------------------------------------------------------------------ (l) os indicadores da reprodução no teste aleatório ----

/**
 * A leva curta: duas sementes da leva final da passada 3 (14910000 a 14910119), com 100 passos, escolhidas numa busca em 41 delas
 * (CONTRATOS, 87.l): a 14910090 é a única que conferiu a prenhez com número; a 14910034, a que mais conferiu a parição, a natalidade
 * e a desmama com número. Juntas, conferem os 8 indicadores (com número ou vazios) e 5 deles com número.
 */
const SEMENTES_REPRO = [14910090, 14910034];
const PASSOS_REPRO = 100;
/**
 * Os indicadores que esta leva confere com número. A perda gestacional, a mortalidade até a desmama e o IEP nunca saíram com número
 * nas 41 sementes da busca (o gerador não chega a 5 prenhas com desfecho, 5 crias nem 5 intervalos entre partos; 87.l): ficam
 * conferidos só vazios, com o motivo, e são a pendência registrada.
 */
const COM_NUMERO = ['cobertura_dg', 'prenhez', 'paricao', 'natalidade', 'desmama'];

test('(l) o teste aleatório conta cada indicador da reprodução conferido pelo modelo (com número e vazio), nas stats de cada semente; numa leva curta de sementes fixas, os 8 são conferidos (vazios ao menos uma vez) e cinco com número', () => {
  assert.deepEqual(F.INDICADORES_REPRO_MODELO, ['cobertura_dg', 'prenhez', 'paricao', 'natalidade', 'perda_gestacional', 'desmama', 'mortalidade_ate_desmama', 'iep_dias']);
  const total = Object.fromEntries(F.INDICADORES_REPRO_MODELO.map((k) => [k, { com_valor: 0, nulo: 0 }]));
  const foto = F.fotoIndicadoresRepro();
  SEMENTES_REPRO.forEach((semente) => {
    const r = F.rodar(semente, PASSOS_REPRO);
    assert.equal(r.falha, null, 'a semente ' + semente + ' passa limpa: ' + (r.falha ? r.falha.assinatura + ' ' + r.falha.mensagem.slice(0, 300) : ''));
    const st = r.stats.indicadoresReproducao;
    assert.deepEqual(Object.keys(st), F.INDICADORES_REPRO_MODELO, 'as stats da semente trazem os 8 indicadores');
    F.INDICADORES_REPRO_MODELO.forEach((k) => { total[k].com_valor += st[k].com_valor; total[k].nulo += st[k].nulo; });
  });
  // As stats de cada semente somam o acumulado do módulo (nada contado fora delas).
  assert.deepEqual(F.indicadoresReproDesde(foto), total);
  console.log('INDICADORES-REPRODUCAO: ' + SEMENTES_REPRO.length + ' sementes × ' + PASSOS_REPRO + ' passos: ' + JSON.stringify(total));
  // Cada um dos 8 conferido ao menos uma vez; cada um vazio (com o motivo) ao menos uma vez; os de COM_NUMERO com número.
  const nunca = F.INDICADORES_REPRO_MODELO.filter((k) => !(total[k].com_valor + total[k].nulo > 0));
  assert.deepEqual(nunca, [], 'indicadores nunca conferidos: ' + JSON.stringify(total));
  const semVazio = F.INDICADORES_REPRO_MODELO.filter((k) => !(total[k].nulo > 0));
  assert.deepEqual(semVazio, [], 'indicadores nunca conferidos vazios: ' + JSON.stringify(total));
  const semNumero = COM_NUMERO.filter((k) => !(total[k].com_valor > 0));
  assert.deepEqual(semNumero, [], 'indicadores que a leva deveria conferir com número: ' + JSON.stringify(total));
});
