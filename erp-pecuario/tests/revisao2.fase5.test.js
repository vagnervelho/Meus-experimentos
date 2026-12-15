'use strict';
/**
 * Fase 5, conserto da revisão (rodada 2; CONTRATOS, seção 84). Cada teste é o caminho de um achado do servidor, escrito antes do
 * conserto e conferido falhando no código de antes, pela api() (o mesmo caminho da tela):
 *  - achados 1 e 3 (ALTA): o custo e a receita dos eventos de animais (a sanidade com custo, a morte com custos associados, o
 *    descarte com receita, a despesa da ocorrência e dos outros manejos) e o lançamento avulso com pasto iam para a propriedade padrão das configurações,
 *    com os animais e o pasto noutra. O painel (itens 12 a 14 e o G8, pela propriedade do lançamento) e os relatórios 11, 14 e 15
 *    (pela propriedade do pasto) davam números diferentes para a mesma pergunta. Agora a propriedade de todo evento que gera
 *    lançamento é a do pasto dos animais no dia do fato (ou a do pasto do avulso), como a compra e a venda (83.1);
 *  - achado 2 (BAIXA): o aviso TEMPORARIA_NAO_REMOVIDA não dizia o prazo da limpeza (7 dias);
 *  - achado 4 (BAIXA): a divisão arredondada com o divisor de mais de 10^6 partes subia 1 centavo num quociente que não é a metade.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const R = require('./apoio-relatorios');
const { massa1017 } = require('./apoio-relatorios-10a17');

const HOJE = '2026-11-13';
const OUT = { data_inicio: '2026-10-01', data_fim: '2026-10-31' };
const JUN = { data_inicio: '2026-06-01', data_fim: '2026-06-30' };
let k = 0;
function nova() {
  const s = S.sistema();
  s.gas.clock.now = Date.parse(HOJE + 'T15:00:00.000Z');
  const m = massa1017(s);
  return { s, m };
}
const chave = () => 'rv52-' + (++k) + '-' + Math.random();
const cmd = (s, rota, dados) => R.cmd(s, rota, dados, chave());
const tentar = (s, rota, dados) => S.js(s.gas.exec(() => s.G.api({ rota, dados, idempotencyKey: chave() })));
const painel = (s, f) => { const r = R.chamar(s, 'dashboard.obter', f); assert.equal(r.ok, true, JSON.stringify(r.error)); return r.data; };
const rel = (s, id, f) => R.obter(s, id, f || {}, 1, 1000);
const total = (r, id) => { const t = r.totais.find((x) => x.id === id); return t ? t.valor : undefined; };
const item13 = (s, f) => painel(s, f).itens.custos_operacionais.valor;
const recusa = (r, codigo) => {
  assert.equal(r.ok, false, 'o esperado era a recusa ' + codigo);
  const det = (r.error.details || []).find((d) => d.codigo === codigo);
  assert.ok(det, JSON.stringify(r.error.details));
  return det;
};

const vacinar = (m, ids, extra) => ({ tipo: 'SANIDADE', subtipo: 'VACINACAO', campos: Object.assign({ event_date: '2026-10-10', produto_id: m.vacina, modo_dose: 'POR_CABECA', dose_referencia: 1, lote: 'L-88', validade: '2027-01-31' }, extra || {}), animais: ids.map((b) => ({ animal_id: m.id[b] })) });
const contaCusteio = (s) => s.tabela('PLANO_CONTAS').find((c) => c.codigo === 'MANUTENCAO_PASTOS').conta_id;

/** A propriedade gravada no evento e em cada lançamento dele. */
function propriedades(s, eventId) {
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === eventId);
  return { evento: ev.property_id, lancamentos: s.tabela('FINANCEIRO').filter((f) => f.event_id === eventId).map((f) => f.property_id) };
}

// ------------------------------------------------------------------ achados 1 e 3: a propriedade do fato ----
test('achados 1 e 3: a vacinação sem propriedade dos animais do Pasto C fica no Sítio Novo; o painel (item 13, com Pr, Pa e os dois) e o relatório 11 dão o mesmo custo na mesma propriedade', () => {
  const { s, m } = nova();
  const v = cmd(s, 'evento.registrar', vacinar(m, ['501', '502']));
  const p = propriedades(s, v.event_id);
  assert.equal(p.evento, m.sitio, 'a propriedade da vacinação é a do pasto dos animais no dia');
  assert.ok(p.lancamentos.length >= 1);
  p.lancamentos.forEach((x) => assert.equal(x, m.sitio, 'o lançamento do custo vai junto'));
  const custo = s.tabela('FINANCEIRO').filter((f) => f.event_id === v.event_id).reduce((t, f) => t + f.valor, 0);
  assert.equal(custo, 600, '2 doses de R$ 3,00');
  const base = { sitio: item13(s, Object.assign({ property_id: m.sitio }, OUT)), sede: item13(s, Object.assign({ property_id: S.PROP }, OUT)) };
  const r11s = rel(s, 'sanitario', Object.assign({ property_id: m.sitio }, OUT));
  const r11b = rel(s, 'sanitario', Object.assign({ property_id: S.PROP }, OUT));
  assert.equal(total(r11s, 'custo'), 600, 'o relatório 11 do Sítio Novo tem o custo');
  assert.equal(total(r11b, 'custo'), 0);
  assert.equal(base.sitio, 600, 'o painel do Sítio Novo tem o mesmo custo (item 13)');
  assert.equal(base.sede, 0, 'e o da Boa Vista não tem');
  assert.equal(total(rel(s, 'custos_animal', Object.assign({ property_id: m.sitio }, OUT)), 'sanitario'), 600, 'o relatório 14 do Sítio Novo, idem');
  assert.equal(item13(s, Object.assign({ pasture_id: m.pc }, OUT)), 600, 'o Pasto C');
  assert.equal(item13(s, Object.assign({ property_id: m.sitio, pasture_id: m.pc }, OUT)), 600, 'o Pasto C dentro da propriedade dele');
  assert.equal(item13(s, Object.assign({ property_id: S.PROP, pasture_id: m.pc }, OUT)), 0, 'o Pasto C dentro da outra propriedade: nada');
  const g8 = painel(s, Object.assign({ property_id: m.sitio }, OUT)).series.receitas_custos.pontos.find((x) => x.mes === '2026-10');
  assert.equal(g8.custos, 600, 'o G8 do Sítio Novo');
});

test('achados 1 e 3: o lançamento avulso "Cerca do Pasto C" sem propriedade fica no Sítio Novo (a do pasto): o painel e o relatório 15 dão o mesmo custo em junho', () => {
  const { s, m } = nova();
  const p = propriedades(s, m.ev.lf.event_id);
  assert.equal(p.evento, m.sitio, 'o avulso com pasto fica na propriedade do pasto');
  assert.deepEqual(p.lancamentos, [m.sitio]);
  for (const [nome, pr, esperado] of [['Sítio Novo', m.sitio, 10000], ['Boa Vista', S.PROP, 0]]) {
    const f = Object.assign({ property_id: pr }, JUN);
    const d = painel(s, f);
    const r15 = rel(s, 'custos_pasto', f);
    assert.equal(total(r15, 'valor'), esperado, nome + ': o relatório 15');
    assert.equal(d.itens.custos_operacionais.valor, esperado, nome + ': o item 13 = o relatório 15');
    assert.equal(d.series.receitas_custos.pontos.find((x) => x.mes === '2026-06').custos, esperado, nome + ': o G8');
  }
  assert.equal(item13(s, Object.assign({ property_id: m.sitio, pasture_id: m.pc }, JUN)), 10000);
  assert.equal(item13(s, Object.assign({ property_id: S.PROP, pasture_id: m.pc }, JUN)), 0);
  // O rateio do avulso (o evento RATEIO de 02/07) tira a propriedade do lançamento: vai junto.
  assert.equal(propriedades(s, m.ev.rt.event_id).evento, m.sitio);
});

test('achados 1 e 3: a morte com custos associados e o descarte com receita, sem propriedade, ficam na propriedade do pasto de onde os animais saíram', () => {
  const { s, m } = nova();
  const morte = cmd(s, 'evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-10-12', causa: 'DOENCA', custo_valor: 5000, custo_conta_id: contaCusteio(s) }, animais: [{ animal_id: m.id['502'] }] });
  assert.deepEqual(propriedades(s, morte.event_id), { evento: m.sitio, lancamentos: [m.sitio] });
  const dS = painel(s, Object.assign({ property_id: m.sitio }, OUT));
  const dB = painel(s, Object.assign({ property_id: S.PROP }, OUT));
  assert.deepEqual([dS.itens.mortes.valor, dS.itens.custos_operacionais.valor], [1, 5000], 'no Sítio Novo: a morte e o custo dela');
  assert.deepEqual([dB.itens.mortes.valor, dB.itens.custos_operacionais.valor], [0, 0], 'na Boa Vista: nada');
  assert.equal(total(rel(s, 'mortalidade', Object.assign({ property_id: m.sitio }, OUT)), 'mortes'), 1);
  const desc = cmd(s, 'evento.registrar', { tipo: 'DESCARTE', campos: { event_date: '2026-10-15', destino: 'PERMUTA', motivo: 'IDADE', receita_valor: 70000 }, animais: [{ animal_id: m.id['501'] }] });
  assert.deepEqual(propriedades(s, desc.event_id), { evento: m.sitio, lancamentos: [m.sitio] });
});

test('achados 1 e 3: a despesa da ocorrência (o manejo) dos animais do Pasto C fica no Sítio Novo', () => {
  const { s, m } = nova();
  const c = cmd(s, 'evento.registrar', { tipo: 'OCORRENCIA', campos: { event_date: '2026-10-11', tipo_ocorrencia: 'LESAO', description: 'Ferida na pata', custo_valor: 4000, custo_conta_id: contaCusteio(s) }, animais: [{ animal_id: m.id['501'] }, { animal_id: m.id['502'] }] });
  assert.deepEqual(propriedades(s, c.event_id), { evento: m.sitio, lancamentos: [m.sitio] });
  assert.equal(item13(s, Object.assign({ property_id: m.sitio }, OUT)), 4000);
});

test('achados 1 e 3: a propriedade escolhida diferente da do pasto é recusada (PROPRIEDADE_DO_PASTO), e os animais de duas propriedades num lançamento com custo também (PROPRIEDADES_DIFERENTES); sem custo, nada muda', () => {
  const { s, m } = nova();
  let det = recusa(tentar(s, 'evento.registrar', vacinar(m, ['501'], { property_id: S.PROP })), 'PROPRIEDADE_DO_PASTO');
  assert.equal(det.campo, 'property_id');
  assert.match(det.mensagem, /Pasto C/);
  assert.match(det.mensagem, /Sítio Novo/);
  det = recusa(tentar(s, 'evento.registrar', vacinar(m, ['501', '101'])), 'PROPRIEDADES_DIFERENTES');
  assert.match(det.mensagem, /Sítio Novo/);
  assert.match(det.mensagem, /Fazenda Boa Vista/);
  // O avulso com o pasto C e a Boa Vista escolhida.
  const avulso = { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-10-05', conta_id: contaCusteio(s), valor: 2500, pasture_id: m.pc, property_id: S.PROP }, parcelas: [{ data_vencimento: '2026-10-30' }] };
  det = recusa(tentar(s, 'evento.registrar', avulso), 'PROPRIEDADE_DO_PASTO');
  assert.match(det.mensagem, /Pasto C/);
  // A aplicação sem custo (o nome do produto digitado, sem o cadastro) dos animais de duas propriedades: não há lançamento, passa.
  const semCusto = cmd(s, 'evento.registrar', { tipo: 'SANIDADE', subtipo: 'VERMIFUGACAO', campos: { event_date: '2026-10-10', nome_produto: 'Ivermectina 1%', modo_dose: 'POR_CABECA', dose_referencia: 5, unidade_dose: 'mL' }, animais: [{ animal_id: m.id['501'] }, { animal_id: m.id['101'] }] });
  assert.equal(s.tabela('FINANCEIRO').filter((f) => f.event_id === semCusto.event_id).length, 0);
  // Com a propriedade certa, a mesma vacinação passa.
  assert.deepEqual(propriedades(s, cmd(s, 'evento.registrar', vacinar(m, ['501'], { property_id: m.sitio })).event_id).lancamentos, [m.sitio]);
});

test('achados 1 e 3: a vacinação e o avulso gravados antes do conserto com a propriedade padrão aparecem na verificação de integridade; a correção sem a propriedade os acerta', () => {
  const { s, m } = nova();
  const v = cmd(s, 'evento.registrar', vacinar(m, ['501', '502']));
  // Como o código de antes gravava: a propriedade padrão no evento e no lançamento.
  for (const id of [v.event_id, m.ev.lf.event_id]) {
    s.editar('EVENTOS', id, 'property_id', S.PROP);
    s.tabela('FINANCEIRO').filter((f) => f.event_id === id).forEach((f) => s.editar('FINANCEIRO', f.financial_id, 'property_id', S.PROP));
  }
  const integ = s.integridade();
  const ach = integ.achados.filter((a) => a.checagem === 'PROPRIEDADE_DO_NEGOCIO');
  assert.deepEqual(ach.map((a) => a.id).sort(), [v.event_id, m.ev.lf.event_id].sort(), JSON.stringify(ach));
  ach.forEach((a) => { assert.equal(a.severidade, 'ALERTA'); assert.match(a.mensagem, /Pasto C/); });
  const d = vacinar(m, ['501', '502']);
  d.event_id = v.event_id;
  d.justificativa = 'Propriedade da vacinação acertada';
  cmd(s, 'evento.corrigir', d);
  const restam = s.integridade().achados.filter((a) => a.checagem === 'PROPRIEDADE_DO_NEGOCIO');
  assert.deepEqual(restam.map((a) => a.id), [m.ev.lf.event_id], 'a vacinação corrigida saiu do alerta');
  assert.equal(item13(s, Object.assign({ property_id: m.sitio }, OUT)), 600);
});

test('achados 1 e 3: a transferência lançada depois que muda o animal de propriedade no dia de uma vacinação com custo aparece na verificação, e a correção sem a propriedade a acerta', () => {
  const { s, m } = nova();
  const v = cmd(s, 'evento.registrar', vacinar(m, ['501']));
  assert.equal(propriedades(s, v.event_id).evento, m.sitio);
  // A 501 estava no Pasto A desde 01/10 (lançado agora, com a data de antes): no dia da vacina ela era da Boa Vista.
  // Revisão da Fase 5, rodada 3, achado 8 (expectativa mudada de propósito; CONTRATOS, seção 85.10): a transferência que muda o lugar
  // da vacinação com custo pede a confirmação LUGAR_DO_FATO_MUDOU antes de gravar; confirmada, o resto do caminho é o mesmo.
  R.cmd(s, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-10-01', pasto_origem_id: m.pc, pasto_destino_id: S.PASTOS.A }, animais: [{ animal_id: m.id['501'] }] }, chave(), { avisosAceitos: ['LUGAR_DO_FATO_MUDOU'] });
  assert.equal(total(rel(s, 'sanitario', Object.assign({ property_id: S.PROP }, OUT)), 'custo'), 300, 'o relatório 11 segue o lugar do dia');
  const ach = s.integridade().achados.filter((a) => a.checagem === 'PROPRIEDADE_DO_NEGOCIO');
  assert.deepEqual(ach.map((a) => a.id), [v.event_id], 'a verificação acusa a divergência que a transferência criou');
  const d = vacinar(m, ['501']);
  d.event_id = v.event_id;
  d.justificativa = 'A 501 estava no Pasto A';
  const c = cmd(s, 'evento.corrigir', d);
  assert.equal(propriedades(s, c.event_id).evento, S.PROP);
  assert.equal(s.integridade().achados.filter((a) => a.checagem === 'PROPRIEDADE_DO_NEGOCIO').length, 0);
  assert.equal(item13(s, Object.assign({ property_id: S.PROP }, OUT)), total(rel(s, 'sanitario', Object.assign({ property_id: S.PROP }, OUT)), 'custo'));
});

test('achados 1 e 3: depois da transferência lançada com data de antes, a correção sem mudança (a entrada do servidor, com a propriedade gravada) é aceita sem mudar o fato; a verificação segue acusando; mudar os animais pede a regra', () => {
  const { s, m } = nova();
  const v = cmd(s, 'evento.registrar', vacinar(m, ['501', '502']));
  assert.equal(propriedades(s, v.event_id).evento, m.sitio);
  // Rodada 3, achado 8 (expectativa mudada de propósito; seção 85.10): a transferência pede a confirmação LUGAR_DO_FATO_MUDOU.
  R.cmd(s, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-10-01', pasto_origem_id: m.pc, pasto_destino_id: S.PASTOS.A }, animais: [{ animal_id: m.id['501'] }] }, chave(), { avisosAceitos: ['LUGAR_DO_FATO_MUDOU'] });
  // A entrada sem mudança que o formulário da correção recebe (evento.obter): a propriedade gravada vai nela.
  const o = R.chamar(s, 'evento.obter', { event_id: v.event_id });
  assert.equal(o.ok, true, JSON.stringify(o.error));
  const d = JSON.parse(JSON.stringify(o.data.correcao));
  delete d.criados;
  assert.equal(d.campos.property_id, m.sitio);
  const c = cmd(s, 'evento.corrigir', Object.assign({}, d, { event_id: v.event_id, justificativa: 'Conferido de novo' }));
  assert.deepEqual(propriedades(s, c.event_id), { evento: m.sitio, lancamentos: propriedades(s, v.event_id).lancamentos });
  assert.deepEqual(s.integridade().achados.filter((a) => a.checagem === 'PROPRIEDADE_DO_NEGOCIO').map((a) => a.id), [c.event_id], 'a divergência segue à vista');
  // Tirado o 502 (os animais mudaram), vale a regra: a 501 é da Boa Vista no dia, e o Sítio do pedido é recusado.
  const d2 = Object.assign({}, d, { event_id: c.event_id, justificativa: 'Só a 501', animais: d.animais.filter((a) => a.animal_id === m.id['501']) });
  recusa(tentar(s, 'evento.corrigir', d2), 'PROPRIEDADE_DO_PASTO');
  // Com a propriedade em branco vale a regra: os dois, agora em propriedades diferentes no dia, pedem uma aplicação para cada.
  const d3 = Object.assign({}, d, { event_id: c.event_id, justificativa: 'Propriedade do dia', campos: Object.assign({}, d.campos, { property_id: '' }) });
  recusa(tentar(s, 'evento.corrigir', d3), 'PROPRIEDADES_DIFERENTES');
});

// ------------------------------------------------------------------ achado 2: o prazo da temporária ----
test('achado 2: o aviso TEMPORARIA_NAO_REMOVIDA diz o prazo da limpeza (7 dias) e a limpeza o cumpre: depois de 1 dia a temporária segue, depois de 7 vai para a lixeira', () => {
  const s = S.sistema();
  R.massaVariada(s);
  const d = s.gas.drive;
  d.falharNaProxima('update', 500, 'Internal Error', { filtro: (f) => f.mimeType === 'application/vnd.google-apps.spreadsheet' });
  const r = S.js(s.gas.exec(() => s.G.api({ rota: 'relatorio.exportar', dados: { id: 'inventario', filtros: {}, formato: 'XLSX' }, idempotencyKey: chave() })));
  assert.equal(r.ok, true, JSON.stringify(r.error));
  const aviso = r.data.avisos.find((a) => a.codigo === 'TEMPORARIA_NAO_REMOVIDA');
  assert.ok(aviso);
  const dias = s.exec(() => s.G.Maintenance.EXPORTACAO_VALIDADE_DIAS);
  // Rodada 3, achado 6 (expectativa mudada de propósito; CONTRATOS, seção 85.10): a limpeza roda uma vez por dia e leva o que passou
  // de 7 dias, então "em até 7 dias" era falso por até um dia; o aviso diz a regra que a limpeza cumpre.
  assert.match(aviso.mensagem, new RegExp('na primeira limpeza diária depois que ela completa ' + dias + ' dias na pasta'), 'o prazo está no aviso');
  s.gas.clock.now += 1 * 86400000;
  s.exec((ctx) => s.G.Maintenance.limparExportacoes(ctx));
  assert.equal(d.arquivo(r.data.temporaria.id).trashed, false, 'depois de 1 dia: ainda dentro do prazo dito');
  s.gas.clock.now += dias * 86400000;
  s.exec((ctx) => s.G.Maintenance.limparExportacoes(ctx));
  assert.equal(d.arquivo(r.data.temporaria.id).trashed, true, 'dentro do prazo dito, foi para a lixeira');
});

// ------------------------------------------------------------------ achado 4: a divisão arredondada exata ----
test('achado 4: os preços médios e o custo unitário pela divisão exata (a metade para longe do zero), sem tomar como metade o quociente que fica a menos de 5e-7 dela', () => {
  const s = S.sistema();
  const G = s.G;
  const pm = s.gas.exec(() => G.FinancialService.precosMedios({ valor: 112894051, cabecas: 250, peso_vivo_total: 112500.3, peso_carcaca_total: null, base_peso: null, rendimento_pct: null, rendimento_tipo: null }, { arroba_kg: 15, rendimento_padrao_pct: 52 }));
  assert.equal(pm.preco_medio_kg, 1003, '112.894.051 ÷ 112.500,3 kg = 1.003,4999995…');
  // O controle da rodada 1 (a metade exata com o ruído binário) continua subindo.
  const ctl = s.gas.exec(() => G.FinancialService.precosMedios({ valor: 117039, cabecas: 3, peso_vivo_total: 1200.4, peso_carcaca_total: null, base_peso: null, rendimento_pct: null, rendimento_tipo: null }, { arroba_kg: 15, rendimento_padrao_pct: 52 }));
  assert.equal(ctl.preco_medio_kg, 98);
  // A arroba pela carcaça: 112.894.051 × 15 ÷ 1.687.504,5 kg = 1.003,4999995… → 1.003.
  const arr = s.gas.exec(() => G.FinancialService.precosMedios({ valor: 112894051, cabecas: 250, peso_vivo_total: null, peso_carcaca_total: 1687504.5, base_peso: 'CARCACA', rendimento_pct: null, rendimento_tipo: null }, { arroba_kg: 15, rendimento_padrao_pct: 52 }));
  assert.equal(arr.preco_medio_arroba, 1003);
  // A divisão da regra única direto: os casos do achado e a metade exata.
  assert.equal(s.gas.exec(() => G.Utils.dividir(12006010, 12000.01, 0)), 1000, 'o R$/ha de 12.006.010 em 12.000,01 ha');
  assert.equal(s.gas.exec(() => G.Utils.dividir(100001, 4.4, 0)), 22728, 'a metade exata sobe');
  assert.equal(s.gas.exec(() => G.Utils.dividir(-100001, 4.4, 0)), -22728, 'longe do zero');
  // O irmão com o mesmo defeito: o custo unitário da entrada do insumo (4 casas; o divisor em décimos de milésimo passa de 10^6
  // acima de 100 unidades). R$ 6.666,68 em 200,0003 mL = R$ 33,33334999975… → 33,3333; a metade exata (R$ 1.000,45 em 1.000) sobe.
  assert.equal(s.gas.exec(() => G.HealthService.custoUnitarioEntrada(666668, 200.0003)), 33.3333);
  assert.equal(s.gas.exec(() => G.HealthService.custoUnitarioEntrada(100045, 1000)), 1.0005);
});

test('achado 4: o R$/ha do relatório 15 com a área total acima de 10.000 ha pela conta exata', () => {
  const { s, m } = nova();
  s.editar('PASTOS', m.pc, 'area_hectares', 12000.01);
  cmd(s, 'evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-10-01', conta_id: contaCusteio(s), valor: 12006010, pasture_id: m.pc }, parcelas: [{ data_vencimento: '2026-10-30' }] });
  const r15 = rel(s, 'custos_pasto', Object.assign({ property_id: m.sitio }, OUT));
  const l = r15.linhas.find((x) => x.valores.area_ha === 12000.01);
  assert.ok(l, JSON.stringify(r15.linhas.map((x) => x.valores)));
  assert.equal(l.valores.valor, 12006010);
  assert.equal(l.valores.custo_ha, 1000, '1.000,4999995… → 1.000');
});
