'use strict';
/**
 * Orçamento de requisições por comando (CONTRATOS, seção 69). A Sheets API limita 60 leituras e 60 gravações por minuto
 * POR USUÁRIO (a conta real recusou com 429 "Quota exceeded ... per minute per user" em 06/12/2026; o console não deixa
 * subir esse limite). Cada passo abaixo passa pela função pública api() (ou setup()) e o medidor do harness conta as
 * requisições aos serviços avançados: leituras e gravações da Sheets API e, à parte, as do Drive.
 *
 * O orçamento é o valor MEDIDO depois da otimização da cota (cache da estrutura, leituras antecipadas sob o lock,
 * conferência de posições adiada), com folga ZERO: subir falha (é requisição a mais contra o limite de 60 por minuto);
 * descer também falha, para o orçamento ser abaixado junto (o ganho fica travado). Mudou de propósito? Atualize o número
 * aqui e a tabela da seção 69 do CONTRATOS, com o porquê.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { createGas } = require('./harness');

const js = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

// [leituras Sheets, gravações Sheets, leituras Drive, gravações Drive] — antes da otimização, em comentário.
const ORCAMENTO = {
  'setup': [19, 10, 8, 12], // antes 27 leituras; Drive 7 → 8: a busca da raiz marcada com o ID do script antes da busca pelo nome (CONTRATOS, 87.h e 87.n)
  'consulta sistema.bootstrap (fria)': [2, 0, 7, 0],
  'comando propriedade.salvar': [3, 6, 0, 0], // antes 11
  'comando parceiro.salvar': [3, 5, 0, 0], // antes 10
  'comando pasto.salvar': [3, 5, 0, 0], // antes 11
  'comando config.salvar': [3, 5, 0, 0], // antes 11
  'comando evento.registrar (ENTRADA_INICIAL)': [3, 4, 0, 0], // antes 9
  'duplicado evento.registrar': [2, 0, 0, 0],
  'comando evento.registrar (TRANSFERENCIA)': [3, 4, 0, 0], // antes 9
  'comando evento.registrar (LANCAMENTO_FINANCEIRO)': [3, 4, 0, 0], // antes 9
  'comando evento.corrigir': [3, 4, 0, 0], // antes 9
  'comando evento.estornar': [3, 4, 0, 0], // antes 8
  'comando parcela.baixar': [3, 5, 0, 0], // antes 11
  'consulta sistema.bootstrap': [2, 0, 7, 0],
  'consulta dashboard.obter': [2, 0, 0, 0],
  'consulta animal.listar': [2, 0, 0, 0],
  'consulta pasto.listar': [2, 0, 0, 0],
  'consulta pasto.painel': [2, 0, 0, 0],
  'consulta evento.listar': [2, 0, 0, 0],
  'consulta financeiro.lancamentos': [2, 0, 0, 0],
  'consulta financeiro.titulos': [2, 0, 0, 0],
  'consulta financeiro.fluxoCaixa': [2, 0, 0, 0],
  'consulta alerta.listar': [2, 0, 7, 0],
  'consulta sanidade.agenda': [2, 0, 0, 0],
  'consulta sistema.estado': [1, 0, 7, 0],
  'consulta operacao.status': [2, 0, 0, 0],
  // Base da Fase 5 (CONTRATOS, seção 71): a consulta dos relatórios lê cada aba uma vez, num lote só; o catálogo não abre a planilha.
  'consulta relatorio.obter': [2, 0, 0, 0],
  'consulta relatorio.catalogo': [0, 0, 0, 0],
  // Fase 5, relatórios 2 a 9 (CONTRATOS, seção 72): cada um lê as abas da fonte dele e as dos filtros num lote só, cada aba uma vez.
  'consulta relatorio.obter (pastos)': [2, 0, 0, 0],
  'consulta relatorio.obter (movimentacoes)': [2, 0, 0, 0],
  'consulta relatorio.obter (historico)': [2, 0, 0, 0],
  'consulta relatorio.obter (nascimentos)': [2, 0, 0, 0],
  'consulta relatorio.obter (compras)': [2, 0, 0, 0],
  'consulta relatorio.obter (vendas)': [2, 0, 0, 0],
  'consulta relatorio.obter (pesagens)': [2, 0, 0, 0],
  'consulta relatorio.obter (desempenho)': [2, 0, 0, 0],
  // Fase 5, relatórios 10 a 17 (CONTRATOS, seção 75): o mesmo lote único, com as abas da fonte de cada um e as dos filtros.
  'consulta relatorio.obter (desempenho_pasto)': [2, 0, 0, 0],
  'consulta relatorio.obter (sanitario)': [2, 0, 0, 0],
  'consulta relatorio.obter (reproducao)': [2, 0, 0, 0],
  'consulta relatorio.obter (mortalidade)': [2, 0, 0, 0],
  'consulta relatorio.obter (custos_animal)': [2, 0, 0, 0],
  'consulta relatorio.obter (custos_pasto)': [2, 0, 0, 0],
  'consulta relatorio.obter (fluxo_financeiro)': [2, 0, 0, 0],
  'consulta relatorio.obter (patrimonio)': [2, 0, 0, 0],
  // Fase 5, E5.1 (CONTRATOS, seção 73): o painel inteiro (16 itens e 9 séries) com os filtros e com 60 meses lê o mesmo lote único.
  'consulta dashboard.obter (filtros)': [2, 0, 0, 0],
  'consulta dashboard.obter (60 meses)': [2, 0, 0, 0],
  // Fase 5, E5.4 (CONTRATOS, seção 77): o Início pede o painel com os alertas numa leitura só (a união das abas; o Drive é a
  // lista dos backups do estado, como em alerta.listar); o "já vi" lê como a lista e grava só nas propriedades, nunca na planilha.
  'consulta dashboard.obter (com alertas)': [2, 0, 7, 0],
  'manutencao alerta.ciencia': [2, 0, 7, 0],
  // Fase 5, E5.3 (CONTRATOS, seção 74): a exportação lê o relatório como relatorio.obter (a estrutura e o lote: cada aba uma vez).
  // O XLSX grava 1 vez na planilha TEMPORÁRIA (um batchUpdate por lote de até 20 mil células), nunca na planilha-banco; no
  // Drive, a temporária (criar, lixeira), a exportação REST e o arquivo. O PDF não grava na Sheets API: no Drive, só o arquivo.
  'exportacao relatorio.exportar (XLSX)': [2, 1, 6, 3],
  'exportacao relatorio.exportar (PDF)': [2, 0, 5, 1],
  // Fase 5, E5.5 (CONTRATOS, seção 76): as consultas das telas medidas na base sintética de 500 cabeças (scripts/medir-desempenho.js)
  // que ainda não tinham orçamento: cada uma lê a estrutura (1) e as abas dela num lote só (1), cada aba uma vez, inclusive a
  // série mensal do patrimônio (reprodução em memória, nunca uma leitura por mês). A verificação de integridade lê a grade (a
  // estrutura com as linhas e colunas de cada aba, para a volumetria) no lugar da estrutura, os cabeçalhos e o lote: 3.
  'consulta animal.ficha': [2, 0, 0, 0],
  'consulta animal.resolver': [2, 0, 0, 0],
  'consulta evento.obter': [2, 0, 0, 0],
  'consulta inventario.posicao': [2, 0, 0, 0],
  'consulta inventario.elegiveis': [2, 0, 0, 0],
  'consulta peso.desempenho': [2, 0, 0, 0],
  'consulta reproducao.matrizes': [2, 0, 0, 0],
  'consulta reproducao.indicadores': [2, 0, 0, 0],
  'consulta financeiro.lancamento': [2, 0, 0, 0],
  'consulta financeiro.periodos': [2, 0, 0, 0],
  'consulta financeiro.resultado': [2, 0, 0, 0],
  'consulta financeiro.resultado (ano)': [2, 0, 0, 0],
  'consulta financeiro.conciliacao': [2, 0, 0, 0],
  'consulta financeiro.custosAnimal': [2, 0, 0, 0],
  'consulta financeiro.custosAnimal (pastos)': [2, 0, 0, 0],
  'consulta financeiro.patrimonio': [2, 0, 0, 0],
  'consulta financeiro.patrimonio (serie 36 meses)': [2, 0, 0, 0],
  'consulta financeiro.fluxoCaixa (60 meses)': [2, 0, 0, 0],
  'consulta auditoria.listar': [2, 0, 0, 0],
  'manutencao sistema.integridade': [3, 0, 0, 0],
};
const NOMES = ['leituras da Sheets API', 'gravações da Sheets API', 'leituras do Drive', 'gravações do Drive'];

/** Roda o cenário inteiro e devolve {passo: [leituras, gravações, driveL, driveG]} e o envelope de cada passo. */
function medirCenario() {
  const gas = createGas({ order: 'alpha' });
  const G = gas.G;
  const medido = {};
  const envelopes = {};
  const medir = (nome, fn) => {
    const m = gas.requisicoes.medir(() => js(gas.exec(fn)));
    medido[nome] = [m.leituras, m.gravacoes, m.drive.leituras, m.drive.gravacoes];
    envelopes[nome] = m.valor;
    return m.valor;
  };
  let n = 0;
  const api = (nome, rota, dados, extra) => medir(nome, () => G.api(Object.assign({ rota, dados: dados || {} }, extra || {})));
  /** Pedido fora do orçamento (preparação de um passo medido): não entra na conta. */
  const preparar = (rota, dados, extra) => {
    const r = js(gas.exec(() => G.api(Object.assign({ rota, dados: dados || {}, idempotencyKey: 'orc-prep-' + (++n) }, extra || {}))));
    assert.equal(r.ok, true, rota + ': ' + JSON.stringify(r.error));
    return r.data;
  };
  const cmd = (nome, rota, dados, extra) => {
    const r = api(nome, rota, dados, Object.assign({ idempotencyKey: 'orc-' + (++n) }, extra || {}));
    assert.equal(r.ok, true, nome + ': ' + JSON.stringify(r.error));
    return r.data;
  };
  const props = () => Object.fromEntries(gas.props.script._data);
  const tabela = (aba) => js(gas.exec(() => G.Database.abrir(props().SPREADSHEET_ID, { primitiva: props().IO_PRIMITIVE }).ler([aba])[aba].registros));

  medir('setup', () => G.setup());
  assert.equal(props().IO_PRIMITIVE, 'SHEETS_TYPED', 'o orçamento é o da gravação tipada (a da conta real)');
  api('consulta sistema.bootstrap (fria)', 'sistema.bootstrap', {});
  const prop = cmd('comando propriedade.salvar', 'propriedade.salvar', { campos: { nome: 'Fazenda do Orçamento', area_total_ha: 100 } });
  const forn = cmd('comando parceiro.salvar', 'parceiro.salvar', { campos: { nome: 'Fornecedor do Orçamento', tipos: ['FORNECEDOR'] } }).partner_id;
  const pa = cmd('comando pasto.salvar', 'pasto.salvar', { campos: { property_id: prop.property_id, nome: 'Pasto A', area_hectares: 20, posse: 'PROPRIO' } }).pasture_id;
  const pb = preparar('pasto.salvar', { campos: { property_id: prop.property_id, nome: 'Pasto B', area_hectares: 20, posse: 'PROPRIO' } }).pasture_id;
  cmd('comando config.salvar', 'config.salvar', { valores: { data_marco_zero: '2026-01-01', propriedade_padrao_id: prop.property_id, caixa_saldo_inicial: '10000', caixa_saldo_inicial_data: '2026-01-01' } });
  const entrada = {
    tipo: 'ENTRADA_INICIAL', campos: {},
    animais: ['O1', 'O2', 'O3'].map((b) => ({ brinco: b, sexo: 'F', partos_previos: 1, data_nascimento: '2022-03-10', data_nascimento_confianca: 'ESTIMADA', pasto_destino_id: pa, origem: 'DESCONHECIDA', peso: 400, metodo_pesagem: 'BALANCA' })),
  };
  const ent = cmd('comando evento.registrar (ENTRADA_INICIAL)', 'evento.registrar', entrada, { idempotencyKey: 'orc-entrada' });
  const dup = api('duplicado evento.registrar', 'evento.registrar', entrada, { idempotencyKey: 'orc-entrada' });
  assert.equal(dup.meta.duplicado, true, 'o reenvio com a mesma chave é duplicado');
  cmd('comando evento.registrar (TRANSFERENCIA)', 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-11-10', pasto_origem_id: pa, pasto_destino_id: pb }, animais: ent.animais.map((a) => ({ animal_id: a.animal_id })) });
  const conta = (codigo) => tabela('PLANO_CONTAS').find((c) => c.codigo === codigo).conta_id;
  const lancamento = (codigo, data, valor, descricao, venc) => ({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: data, conta_id: conta(codigo), valor, descricao, partner_id: forn }, parcelas: [{ data_vencimento: venc }] });
  const energia = cmd('comando evento.registrar (LANCAMENTO_FINANCEIRO)', 'evento.registrar', lancamento('ENERGIA', '2026-11-05', 50000, 'Energia de novembro', '2026-11-25'));
  const corrigida = lancamento('ENERGIA', '2026-11-05', 52000, 'Energia de novembro', '2026-11-25');
  cmd('comando evento.corrigir', 'evento.corrigir', Object.assign({ event_id: energia.event_id, justificativa: 'Valor conferido na conta' }, corrigida));
  const repetida = preparar('evento.registrar', lancamento('ENERGIA', '2026-11-05', 30000, 'Energia lançada de novo', '2026-11-25'), { avisosAceitos: ['POSSIVEL_DUPLICIDADE'] });
  cmd('comando evento.estornar', 'evento.estornar', { event_id: repetida.event_id, justificativa: 'Lançado duas vezes' });
  const diesel = preparar('evento.registrar', lancamento('COMBUSTIVEL', '2026-11-06', 12000, 'Diesel', '2026-11-26'));
  const fids = tabela('FINANCEIRO').filter((f) => f.event_id === diesel.event_id).map((f) => f.financial_id);
  const parcela = tabela('PARCELAS').find((p) => fids.indexOf(p.financial_id) >= 0 && p.status === 'ABERTA');
  cmd('comando parcela.baixar', 'parcela.baixar', { data_pagamento: '2026-11-12', forma_pagamento: 'PIX', itens: [{ parcela_id: parcela.parcela_id }] });
  [
    ['sistema.bootstrap', {}], ['dashboard.obter', {}], ['animal.listar', {}], ['pasto.listar', {}], ['pasto.painel', { pasture_id: pa }], ['evento.listar', {}],
    ['financeiro.lancamentos', {}], ['financeiro.titulos', {}], ['financeiro.fluxoCaixa', {}], ['alerta.listar', {}], ['sanidade.agenda', {}],
    ['sistema.estado', {}], ['operacao.status', { chave: 'orc-entrada' }], ['relatorio.obter', { id: 'inventario', filtros: { pasture_id: pb } }],
    ['relatorio.catalogo', {}],
  ].forEach(([rota, dados]) => {
    const r = api('consulta ' + rota, rota, dados);
    assert.equal(r.ok, true, rota + ': ' + JSON.stringify(r.error));
  });
  [
    ['pastos', { property_id: prop.property_id }], ['movimentacoes', { pasture_id: pa }], ['historico', { animal_id: ent.animais[0].animal_id }],
    ['nascimentos', { sexo: 'F' }], ['compras', { partner_id: forn }], ['vendas', {}], ['pesagens', { pasture_id: pa }], ['desempenho', { property_id: prop.property_id }],
    ['desempenho_pasto', { sexo: 'M' }], ['sanitario', { pasture_id: pa }], ['reproducao', {}], ['mortalidade', { pasture_id: pa }],
    ['custos_animal', { property_id: prop.property_id }], ['custos_pasto', {}], ['fluxo_financeiro', {}], ['patrimonio', { agrupar: 'PASTO' }],
  ].forEach(([id, filtros]) => {
    const r = api('consulta relatorio.obter (' + id + ')', 'relatorio.obter', { id, filtros });
    assert.equal(r.ok, true, id + ': ' + JSON.stringify(r.error));
  });
  [
    ['consulta dashboard.obter (filtros)', { property_id: prop.property_id, pasture_id: pa, sexo: 'F', data_inicio: '2026-01-01' }],
    ['consulta dashboard.obter (60 meses)', { data_inicio: '2021-12-01' }],
  ].forEach(([nome, dados]) => {
    const r = api(nome, 'dashboard.obter', dados);
    assert.equal(r.ok, true, nome + ': ' + JSON.stringify(r.error));
  });
  assert.equal(envelopes['consulta dashboard.obter (60 meses)'].data.series.rebanho.pontos.length, 60, '60 meses no painel');
  const comAlertas = api('consulta dashboard.obter (com alertas)', 'dashboard.obter', { com_alertas: true });
  assert.equal(comAlertas.ok, true, JSON.stringify(comAlertas.error));
  assert.deepEqual(comAlertas.data.alertas, envelopes['consulta alerta.listar'].data, 'a mesma lista de alerta.listar, na leitura do painel');
  const visto = comAlertas.data.alertas.alertas.find((a) => a.pode_ciencia) || null;
  const naoAval = comAlertas.data.alertas.nao_avaliados[0] || null;
  assert.ok(visto || naoAval, 'há o que marcar como visto');
  const ci = api('manutencao alerta.ciencia', 'alerta.ciencia', visto ? { codigo: visto.codigo } : { codigo: naoAval.codigo, nao_avaliado: true });
  assert.equal(ci.ok, true, JSON.stringify(ci.error));
  ['XLSX', 'PDF'].forEach((formato) => {
    const nome = 'exportacao relatorio.exportar (' + formato + ')';
    const r = api(nome, 'relatorio.exportar', { id: 'inventario', filtros: { pasture_id: pb }, formato });
    assert.equal(r.ok, true, nome + ': ' + JSON.stringify(r.error));
  });
  // Fase 5, E5.5: as consultas das telas que faltavam (a ficha, a resolução de brincos, a posição, o desempenho, a reprodução, o
  // resultado, a conciliação, os custos, o patrimônio com a série, o fluxo de 60 meses, a auditoria) e a verificação de integridade.
  const animal = ent.animais[0].animal_id;
  [
    ['consulta animal.ficha', 'animal.ficha', { animal_id: animal }],
    ['consulta animal.resolver', 'animal.resolver', { data: '2026-11-12', textos: ['O1', 'O2', 'X9'] }],
    ['consulta evento.obter', 'evento.obter', { event_id: energia.event_id }],
    ['consulta inventario.posicao', 'inventario.posicao', { data: '2026-11-11', pasture_id: pb }],
    ['consulta inventario.elegiveis', 'inventario.elegiveis', { tipo: 'PESAGEM', data: '2026-11-12' }],
    ['consulta peso.desempenho', 'peso.desempenho', {}],
    ['consulta reproducao.matrizes', 'reproducao.matrizes', {}],
    ['consulta reproducao.indicadores', 'reproducao.indicadores', {}],
    ['consulta financeiro.lancamento', 'financeiro.lancamento', { financial_id: fids[0] }],
    ['consulta financeiro.periodos', 'financeiro.periodos', {}],
    ['consulta financeiro.resultado', 'financeiro.resultado', {}],
    ['consulta financeiro.resultado (ano)', 'financeiro.resultado', { ano: 2026 }],
    ['consulta financeiro.conciliacao', 'financeiro.conciliacao', { ate: '2026-11-12' }],
    ['consulta financeiro.custosAnimal', 'financeiro.custosAnimal', { situacao: 'NO_REBANHO' }],
    ['consulta financeiro.custosAnimal (pastos)', 'financeiro.custosAnimal', { visao: 'PASTOS', de: '2026-01-01', data: '2026-11-12' }],
    ['consulta financeiro.patrimonio', 'financeiro.patrimonio', {}],
    ['consulta financeiro.patrimonio (serie 36 meses)', 'financeiro.patrimonio', { serie_meses: 36 }],
    ['consulta financeiro.fluxoCaixa (60 meses)', 'financeiro.fluxoCaixa', { de: '2021-12-01', ate: '2026-11-30' }],
    ['consulta auditoria.listar', 'auditoria.listar', { entidade: 'EVENTOS', por_pagina: 10 }],
    ['manutencao sistema.integridade', 'sistema.integridade', {}],
  ].forEach(([nome, rota, dados]) => {
    const r = api(nome, rota, dados);
    assert.equal(r.ok, true, nome + ': ' + JSON.stringify(r.error));
  });
  assert.equal(envelopes['consulta financeiro.patrimonio (serie 36 meses)'].data.serie.length, 36, 'a série de 36 meses, na mesma leitura');
  assert.equal(envelopes['manutencao sistema.integridade'].data.ok, true);
  assert.deepEqual(envelopes['manutencao sistema.integridade'].data.volumetria.perto, [], 'a volumetria sai da mesma leitura da grade');
  return { gas, medido, envelopes };
}

test('orçamento de requisições por comando: leituras e gravações medidas = orçamento, com folga zero (subir ou descer falha)', () => {
  const { medido } = medirCenario();
  assert.deepEqual(Object.keys(medido), Object.keys(ORCAMENTO), 'o cenário mede exatamente os passos do orçamento');
  const problemas = [];
  for (const passo of Object.keys(ORCAMENTO)) {
    ORCAMENTO[passo].forEach((esperado, i) => {
      const obtido = medido[passo][i];
      if (obtido > esperado) problemas.push(passo + ': ' + NOMES[i] + ' SUBIRAM de ' + esperado + ' para ' + obtido + ' (a cota é de 60 por minuto por usuário; ache a requisição a mais ou justifique e atualize o orçamento e o CONTRATOS 69)');
      if (obtido < esperado) problemas.push(passo + ': ' + NOMES[i] + ' DESCERAM de ' + esperado + ' para ' + obtido + ' (bom: abaixe o orçamento para ' + obtido + ' aqui e no CONTRATOS 69, para travar o ganho)');
    });
  }
  assert.deepEqual(problemas, []);
});

test('orçamento: comando novo cabe 20 vezes por minuto nas leituras (era 5 a 7); consulta e duplicado custam 2 leituras e nenhuma gravação', () => {
  const comandos = Object.keys(ORCAMENTO).filter((k) => /^comando /.test(k));
  const consultas = Object.keys(ORCAMENTO).filter((k) => /^consulta /.test(k));
  assert.ok(comandos.length >= 10 && consultas.length >= 13);
  const maxLeituras = Math.max(...comandos.map((k) => ORCAMENTO[k][0]));
  const maxGravacoes = Math.max(...comandos.map((k) => ORCAMENTO[k][1]));
  assert.equal(maxLeituras, 3, 'comando novo: estrutura (1, só na primeira vez da execução) + carga sob o lock (1) + conferência da fase A (1)');
  assert.equal(Math.floor(60 / maxLeituras), 20);
  // As gravações (4 a 6 por comando: fase A, commit, derivados, fecho e aplicada_em) passam a ser o limite: 10 por minuto no pior caso.
  assert.equal(Math.floor(60 / maxGravacoes), 10);
  for (const k of consultas) assert.ok(ORCAMENTO[k][0] <= 2 && ORCAMENTO[k][1] === 0, k);
  assert.deepEqual(ORCAMENTO['duplicado evento.registrar'], [2, 0, 0, 0]);
  // A exportação (E5.3) lê como uma consulta e só grava na Sheets API no XLSX, na planilha temporária: 1 gravação por lote (a
  // planilha-banco intacta é conferida pelo oráculo 7, tests/apoio-relatorios.js, em todo relatório do catálogo).
  assert.deepEqual(ORCAMENTO['exportacao relatorio.exportar (XLSX)'].slice(0, 2), [2, 1]);
  assert.deepEqual(ORCAMENTO['exportacao relatorio.exportar (PDF)'].slice(0, 2), [2, 0]);
});
