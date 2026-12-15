'use strict';
/**
 * Fase 5, conserto da revisão (rodada 3; CONTRATOS, seção 85). Cada teste é o caminho de um achado do servidor, escrito antes do
 * conserto e conferido falhando no código de antes, pela api() (o mesmo caminho da tela):
 *  - achado 1: o relatório 9 contava "Cabeças no início" e o peso médio inicial no fim do 1º dia do período; o 13 e o 3, na véspera;
 *  - achado 2: as arrobas da margem por arroba (Custos) arredondavam com Math.round, e não pela regra única (17,18 × 17,19);
 *  - achado 3: as configurações aceitavam o rendimento padrão com 2 casas, que o preço por arroba não consegue usar;
 *  - achado 5: o arquivo da base de teste (XLSX e PDF) era idêntico ao da base real, sem a marca nem no nome;
 *  - achado 6: o aviso da planilha temporária dizia "em até 7 dias", e a limpeza diária a leva só depois de até 8;
 *  - achado 7: a correção que ACRESCENTA custo a um fato sem lançamento escapava da regra da propriedade do fato;
 *  - achado 8: o lugar do fato ignorava a ordem de registro no dia, e a mudança do lugar depois do fato não avisava;
 *  - achado 9: o custo unitário da entrada de insumo gravado pela regra de antes do 84.4 virava ERRO de integridade;
 *  - achado 11 (a parte do servidor): o texto do filtro Pasto não distinguia os pastos de mesmo nome em duas propriedades.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const R = require('./apoio-relatorios');
const { massa1017 } = require('./apoio-relatorios-10a17');

const HOJE = '2026-11-13';
const OUT = { data_inicio: '2026-10-01', data_fim: '2026-10-31' };
let k = 0;
const chave = () => 'rv53-' + (++k) + '-' + Math.random();
const cmd = (s, rota, dados, extra) => R.cmd(s, rota, dados, chave(), extra);
const tentar = (s, rota, dados, extra) => S.js(s.gas.exec(() => s.G.api(Object.assign({ rota, dados, idempotencyKey: chave() }, extra || {}))));
const total = (r, id) => { const t = r.totais.find((x) => x.id === id); return t ? t.valor : undefined; };
const rel = (s, id, f) => R.obter(s, id, f || {}, 1, 1000);
const recusa = (r, codigo) => {
  assert.equal(r.ok, false, 'o esperado era a recusa ' + codigo);
  const det = (r.error.details || []).find((d) => d.codigo === codigo);
  assert.ok(det, JSON.stringify(r.error.details));
  return det;
};
function nova() {
  const s = S.sistema();
  s.gas.clock.now = Date.parse(HOJE + 'T15:00:00.000Z');
  return { s, m: massa1017(s) };
}
const item13 = (s, f) => { const r = R.chamar(s, 'dashboard.obter', f); assert.equal(r.ok, true, JSON.stringify(r.error)); return r.data.itens.custos_operacionais.valor; };
const propriedades = (s, eventId) => ({
  evento: s.tabela('EVENTOS').find((e) => e.event_id === eventId).property_id,
  lancamentos: s.tabela('FINANCEIRO').filter((f) => f.event_id === eventId).map((f) => f.property_id),
});
const contaCusteio = (s) => s.tabela('PLANO_CONTAS').find((c) => c.codigo === 'MANUTENCAO_PASTOS').conta_id;
const achadosPdN = (s) => s.integridade().achados.filter((a) => a.checagem === 'PROPRIEDADE_DO_NEGOCIO');
const entradaDoServidor = (s, eventId) => {
  const o = R.chamar(s, 'evento.obter', { event_id: eventId });
  assert.equal(o.ok, true, JSON.stringify(o.error));
  const d = JSON.parse(JSON.stringify(o.data.correcao));
  delete d.criados;
  return d;
};

// ------------------------------------------------------------------ achado 1: o início do relatório 9 ----
test('achado 1: "Cabeças no início" e o peso médio inicial do relatório 9 são os da véspera do período, como o 13 e o 3; o início → fim bate com o saldo do período', () => {
  const s = S.sistema();
  s.gas.clock.now = Date.parse(HOJE + 'T15:00:00.000Z');
  const ent = cmd(s, 'evento.registrar', S.entradaInicial(['1', '2', '3', '4'].map((b) => S.bicho({ brinco: b, data_nascimento: '2020-01-01', data_nascimento_confianca: 'ESTIMADA', peso: 400 + Number(b), metodo_pesagem: 'BALANCA' }))));
  const forn = cmd(s, 'parceiro.salvar', { campos: { nome: 'Fornecedor', tipos: 'FORNECEDOR' } }).partner_id;
  cmd(s, 'evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2026-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 200000, valor_animais: 400000 },
    animais: [{ brinco: '50', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 14, peso: 200, metodo_pesagem: 'BALANCA' }, { brinco: '51', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 14, peso: 210, metodo_pesagem: 'BALANCA' }], parcelas: [{ data_vencimento: '2026-05-01' }] });
  cmd(s, 'evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-05-01', causa: 'OUTRA' }, animais: [{ animal_id: ent.animais[0].animal_id }] });
  const P = { data_inicio: '2026-05-01', data_fim: '2026-06-30' };
  const r9 = rel(s, 'desempenho', P);
  const r13 = rel(s, 'mortalidade', P);
  const r3 = rel(s, 'movimentacoes', P);
  const inv = (d) => total(rel(s, 'inventario', { data: d }), 'cabecas');
  assert.equal(inv('2026-04-30'), 4);
  assert.equal(total(r9, 'cabecas_inicio'), 4, 'o início é a posição da véspera (30/04): as 4 vacas, sem os garrotes do dia 1º e com a vaca que morreu nele');
  assert.equal(r9.linhas.reduce((t, l) => t + l.valores.cabecas_inicio, 0), 4, 'as linhas somam o total');
  assert.equal(total(r13, 'expostos') - total(r3, 'entradas'), total(r9, 'cabecas_inicio'), 'o relatório 13 diz o mesmo início (expostos − entradas)');
  assert.equal(total(r9, 'cabecas_fim') - total(r9, 'cabecas_inicio'), total(r3, 'saldo'), 'início → fim = o saldo do relatório 3');
  assert.equal(total(r9, 'peso_inicio'), 402.5, 'o peso médio inicial é o das 4 vacas na véspera (401 a 404 kg), sem os garrotes do dia');
  const garrote = r9.linhas.find((l) => l.valores.categoria === 'Garrote');
  assert.equal(garrote.valores.cabecas_inicio, 0, 'os garrotes chegaram no período');
  assert.equal(garrote.valores.peso_inicio, null);
  // O período que começa no marco zero: o início é o rebanho inicial (a véspera fica antes do marco zero), como no relatório 13.
  const z = rel(s, 'desempenho', { data_inicio: S.D0, data_fim: '2026-06-30' });
  assert.equal(total(z, 'cabecas_inicio'), 4);
  assert.equal(total(rel(s, 'mortalidade', { data_inicio: S.D0, data_fim: '2026-06-30' }), 'expostos'), 6);
});

// ------------------------------------------------------------------ achado 2: as arrobas da margem ----
test('achado 2: as arrobas da margem por arroba da ficha são as da venda pela regra única de arredondamento (17,185 @ → 17,19)', () => {
  const s = S.sistema();
  s.gas.clock.now = Date.parse(HOJE + 'T15:00:00.000Z');
  const outro = cmd(s, 'evento.registrar', S.entradaInicial([S.bicho({ brinco: '9', sexo: 'M', peso: 400, metodo_pesagem: 'BALANCA' })])).animais[0].animal_id;
  const forn = cmd(s, 'parceiro.salvar', { campos: { nome: 'F', tipos: 'FORNECEDOR' } }).partner_id;
  const c = cmd(s, 'evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2026-02-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 300000 }, animais: [{ brinco: '7', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, peso: 400, metodo_pesagem: 'BALANCA' }], parcelas: [{ data_vencimento: '2026-02-01' }] });
  const id = c.animais[0].animal_id;
  const frig = cmd(s, 'parceiro.salvar', { campos: { nome: 'Frigorífico', tipos: 'COMPRADOR' } }).partner_id;
  const dadosVenda = (aid) => ({ tipo: 'VENDA', campos: { event_date: '2026-06-01', partner_id: frig, finalidade: 'ABATE', modalidade: 'ARROBA', base_peso: 'VIVO', rendimento_carcaca_pct: 52.5, rendimento_tipo: 'NEGOCIADO', preco_unitario: 30000, valor_bruto: 515550 }, animais: [{ animal_id: aid, peso: 491 }], parcelas: [{ data_vencimento: '2026-06-30' }] });
  cmd(s, 'evento.registrar', dadosVenda(id));
  const ca = R.chamar(s, 'financeiro.custosAnimal', { animal_id: id, data: '2026-06-01' });
  assert.equal(ca.ok, true, JSON.stringify(ca.error));
  const margem = JSON.stringify(ca.data).match(/"margem_arroba":(\{[^}]*\})/);
  assert.ok(margem, JSON.stringify(ca.data).slice(0, 400));
  const ma = JSON.parse(margem[1]);
  // A conferência da mesma venda na tela (evento.simular: os preços médios de FinancialService.precosMedios, os do relatório 7), com
  // o outro animal e o mesmo peso.
  const sim = R.chamar(s, 'evento.simular', { acao: 'registrar', dados: dadosVenda(outro) });
  const arrobasDaVenda = Array.from(new Set((JSON.stringify(sim).match(/"arrobas":[0-9.]+/g) || []).map((x) => Number(x.split(':')[1]))));
  assert.deepEqual(arrobasDaVenda, [17.19], 'a venda: 491 × 52,5% ÷ 15 = 17,185 → 17,19');
  assert.equal(ma.arrobas, 17.19, 'a ficha diz as mesmas arrobas da venda');
  assert.equal(ma.valor, 12543, 'o valor da margem não muda (a conta usa as arrobas exatas)');
});

// ------------------------------------------------------------------ achado 3: o rendimento padrão com 2 casas ----
test('achado 3: o rendimento padrão das configurações aceita no máximo 1 casa, a mesma do rendimento que o preço por arroba grava', () => {
  const s = S.sistema();
  s.gas.clock.now = Date.parse(HOJE + 'T15:00:00.000Z');
  const r = tentar(s, 'config.salvar', { valores: { rendimento_carcaca_padrao_pct: '52.25' } });
  assert.equal(r.ok, false, 'o padrão com 2 casas é recusado na configuração, onde a pessoa o digitou');
  assert.match(JSON.stringify(r.error), /1 casa/);
  assert.equal(tentar(s, 'config.salvar', { valores: { rendimento_carcaca_padrao_pct: '52.5' } }).ok, true);
  const p = tentar(s, 'preco.salvar', { campos: { escopo: 'GERAL', base: 'ARROBA', valor: 30000, vigencia_inicio: '2026-03-01' } });
  assert.equal(p.ok, true, 'com o padrão de 1 casa, o preço por arroba sem o rendimento passa: ' + JSON.stringify(p.error));
});

// ------------------------------------------------------------------ achado 5: o arquivo da base de teste ----
test('achado 5: o XLSX e o PDF da base de teste trazem a marca "BASE DE TESTE" no cabeçalho e no nome; os da base real, não', () => {
  const s = S.sistema();
  const api = (p) => S.js(s.gas.exec(() => s.G.api(p)));
  S.js(s.gas.exec(() => s.G.Maintenance.setup({ usuario: S.USUARIO, ambiente: 'DEMO' })));
  // A base DEMO nasce vazia pelo setup de verdade: o marco zero basta para o inventário ter cabeçalho (0 linhas).
  const cfg = api({ rota: 'config.salvar', ambiente: 'DEMO', idempotencyKey: chave(), dados: { valores: { data_marco_zero: S.D0 } } });
  assert.equal(cfg.ok, true, JSON.stringify(cfg.error));
  cmd(s, 'evento.registrar', S.entradaInicial([S.bicho({ brinco: 'P1', sexo: 'F', data_nascimento: '2022-01-01', data_nascimento_confianca: 'CONFIRMADA' })]));
  const boot = api({ rota: 'sistema.bootstrap', ambiente: 'DEMO', dados: {} });
  assert.equal(boot.data.ambiente.faixa, 'BASE DE TESTE');
  const porta = s.G.FileService.porta();
  for (const formato of ['XLSX', 'PDF']) {
    const demo = api({ rota: 'relatorio.exportar', ambiente: 'DEMO', idempotencyKey: chave(), dados: { id: 'inventario', filtros: {}, formato } });
    const real = api({ rota: 'relatorio.exportar', idempotencyKey: chave(), dados: { id: 'inventario', filtros: {}, formato } });
    assert.equal(demo.ok, true, JSON.stringify(demo.error));
    assert.equal(real.ok, true, JSON.stringify(real.error));
    const ler = (id) => JSON.stringify(S.js(s.gas.exec(() => (formato === 'XLSX' ? porta.lerXlsx(id) : porta.lerPdf(id)))));
    assert.match(demo.data.arquivo.nome, /^base-de-teste-relatorio-01-inventario-/, formato + ': o nome diz que é da base de teste');
    assert.match(ler(demo.data.arquivo.id), /BASE DE TESTE \(DEMO\)/, formato + ': o cabeçalho diz que é da base de teste');
    assert.match(real.data.arquivo.nome, /^relatorio-01-inventario-/, formato + ': o da base real segue sem marca');
    assert.doesNotMatch(ler(real.data.arquivo.id), /BASE DE TESTE/);
  }
  assert.equal(boot.data.ambiente.marca_arquivo, 'BASE DE TESTE (DEMO): dados de teste, não os da fazenda.', 'a tela recebe a mesma marca para o CSV');
});

// ------------------------------------------------------------------ achado 6: o prazo da temporária ----
test('achado 6: o aviso da temporária diz o prazo que a limpeza diária cumpre (a primeira rotina depois de 7 dias na pasta), e não "em até 7 dias"', () => {
  const s = S.sistema();
  R.massaVariada(s);
  // A exportação às 03:05 da fazenda (06:05 UTC), logo depois da rotina das 03:00.
  s.gas.clock.now = Date.parse('2026-11-13T06:05:00.000Z');
  const d = s.gas.drive;
  d.falharNaProxima('update', 500, 'Internal Error', { filtro: (f) => f.mimeType === 'application/vnd.google-apps.spreadsheet' });
  const r = S.js(s.gas.exec(() => s.G.api({ rota: 'relatorio.exportar', dados: { id: 'inventario', filtros: {}, formato: 'XLSX' }, idempotencyKey: chave() })));
  assert.equal(r.ok, true, JSON.stringify(r.error));
  const aviso = r.data.avisos.find((a) => a.codigo === 'TEMPORARIA_NAO_REMOVIDA');
  assert.ok(aviso);
  assert.doesNotMatch(aviso.mensagem, /em até 7 dias/, 'a limpeza não cumpre "em até 7 dias"');
  assert.match(aviso.mensagem, /na primeira limpeza diária depois que ela completa 7 dias na pasta/, aviso.mensagem);
  const rotina = (dia) => { s.gas.clock.now = Date.parse(dia + 'T06:00:00.000Z'); s.exec((ctx) => s.G.Maintenance.limparExportacoes(ctx)); return d.arquivo(r.data.temporaria.id).trashed; };
  assert.equal(rotina('2026-11-20'), false, 'a rotina de 20/11 03:00 vem antes dos 7 dias completos (03:05)');
  assert.equal(rotina('2026-11-21'), true, 'a primeira rotina depois dos 7 dias a leva');
});

// ------------------------------------------------------------------ achado 7: a correção que acrescenta custo ----
test('achado 7: a correção que acrescenta despesa à ocorrência sem lançamento segue a regra da propriedade do fato (a gravada, padrão, é recusada; em branco vai para a dos animais)', () => {
  const { s, m } = nova();
  const oc = cmd(s, 'evento.registrar', { tipo: 'OCORRENCIA', campos: { event_date: '2026-10-20', tipo_ocorrencia: 'LESAO', description: 'Ferida' }, animais: [{ animal_id: m.id['501'] }, { animal_id: m.id['502'] }] });
  assert.equal(propriedades(s, oc.event_id).evento, S.PROP, 'sem lançamento, a ocorrência fica com a padrão (84.1)');
  const d = entradaDoServidor(s, oc.event_id);
  assert.equal(d.campos.property_id, S.PROP, 'o formulário da correção traz a propriedade gravada');
  Object.assign(d.campos, { custo_valor: 7000, custo_conta_id: contaCusteio(s) });
  const det = recusa(tentar(s, 'evento.corrigir', Object.assign({}, d, { event_id: oc.event_id, justificativa: 'Despesa esquecida' })), 'PROPRIEDADE_DO_PASTO');
  assert.match(det.mensagem, /Sítio Novo/);
  // Em branco: a dos animais, como no registro direto.
  const c = cmd(s, 'evento.corrigir', Object.assign({}, d, { event_id: oc.event_id, justificativa: 'Despesa esquecida', campos: Object.assign({}, d.campos, { property_id: '' }) }));
  assert.deepEqual(propriedades(s, c.event_id), { evento: m.sitio, lancamentos: [m.sitio] });
  assert.equal(item13(s, Object.assign({ property_id: m.sitio }, OUT)), 7000, 'o painel do Sítio Novo tem a despesa');
  assert.equal(item13(s, Object.assign({ property_id: S.PROP }, OUT)), 0);
  assert.equal(achadosPdN(s).length, 0, 'a integridade não acusa nada');
});

test('achado 7: com animais de duas propriedades, a correção que acrescenta a despesa é recusada (PROPRIEDADES_DIFERENTES), como o registro direto; a morte e a vacinação idem', () => {
  const { s, m } = nova();
  const oc = cmd(s, 'evento.registrar', { tipo: 'OCORRENCIA', campos: { event_date: '2026-10-20', tipo_ocorrencia: 'LESAO', description: 'Ferida' }, animais: [{ animal_id: m.id['501'] }, { animal_id: m.id['101'] }] });
  const d = entradaDoServidor(s, oc.event_id);
  Object.assign(d.campos, { custo_valor: 7000, custo_conta_id: contaCusteio(s) });
  recusa(tentar(s, 'evento.corrigir', Object.assign({}, d, { event_id: oc.event_id, justificativa: 'Despesa esquecida' })), 'PROPRIEDADES_DIFERENTES');
  // A morte sem custos dos animais do Sítio Novo, corrigida com custos.
  const mo = cmd(s, 'evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-10-12', causa: 'DOENCA' }, animais: [{ animal_id: m.id['502'] }] });
  assert.equal(propriedades(s, mo.event_id).evento, S.PROP);
  const dm = entradaDoServidor(s, mo.event_id);
  Object.assign(dm.campos, { custo_valor: 5000, custo_conta_id: contaCusteio(s) });
  recusa(tentar(s, 'evento.corrigir', Object.assign({}, dm, { event_id: mo.event_id, justificativa: 'Custo da remoção' })), 'PROPRIEDADE_DO_PASTO');
  // A vacinação com o nome do produto digitado (sem custo) trocado pelo do cadastro (com custo).
  const va = cmd(s, 'evento.registrar', { tipo: 'SANIDADE', subtipo: 'VACINACAO', campos: { event_date: '2026-10-10', nome_produto: 'Vacina X', modo_dose: 'POR_CABECA', dose_referencia: 1, unidade_dose: 'dose' }, animais: [{ animal_id: m.id['501'] }] });
  assert.equal(s.tabela('FINANCEIRO').filter((f) => f.event_id === va.event_id).length, 0);
  const dv = entradaDoServidor(s, va.event_id);
  dv.campos = Object.assign({}, dv.campos, { nome_produto: '', produto_id: m.vacina, lote: 'L-1', validade: '2027-01-31' });
  recusa(tentar(s, 'evento.corrigir', Object.assign({}, dv, { event_id: va.event_id, justificativa: 'Produto do cadastro' })), 'PROPRIEDADE_DO_PASTO');
  assert.equal(achadosPdN(s).length, 0, 'nada gravado fora da regra');
});

// ------------------------------------------------------------------ achado 8: o lugar do fato e a ordem do dia ----
const vacina101 = (m, data) => ({ tipo: 'SANIDADE', subtipo: 'VACINACAO', campos: { event_date: data, produto_id: m.vacina, modo_dose: 'POR_CABECA', dose_referencia: 100, lote: 'L-1', validade: '2027-01-31' }, animais: [{ animal_id: m.id['101'] }] });
const custo11 = (s, p) => total(rel(s, 'sanitario', Object.assign({ property_id: p }, OUT)), 'custo');

test('achado 8: a transferência no mesmo dia registrada DEPOIS da vacina não muda o lugar da vacina (a ordem de registro do dia): o relatório 11, o painel e o lançamento seguem na Boa Vista', () => {
  const { s, m } = nova();
  const v = cmd(s, 'evento.registrar', vacina101(m, '2026-10-20'));
  assert.equal(propriedades(s, v.event_id).evento, S.PROP);
  cmd(s, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-10-20', pasto_origem_id: S.PASTOS.A, pasto_destino_id: m.pc }, animais: [{ animal_id: m.id['101'] }] });
  assert.equal(custo11(s, S.PROP), 30000, 'o relatório 11 põe a vacina onde ela foi aplicada (antes da transferência)');
  assert.equal(custo11(s, m.sitio), 0);
  assert.equal(item13(s, Object.assign({ property_id: S.PROP }, OUT)), 30000);
  assert.equal(achadosPdN(s).length, 0, 'nada a acusar');
  // A correção sem mudança e a com a propriedade em branco mantêm a vacina na Boa Vista (o lugar de antes da transferência).
  const d = entradaDoServidor(s, v.event_id);
  const c = cmd(s, 'evento.corrigir', Object.assign({}, d, { event_id: v.event_id, justificativa: 'Conferido', campos: Object.assign({}, d.campos, { property_id: '' }) }));
  assert.equal(propriedades(s, c.event_id).evento, S.PROP, 'a correção ocupa o lugar do original na ordem do dia');
  // A vacina registrada DEPOIS da transferência do mesmo dia é do Pasto C (Sítio Novo).
  const v2 = cmd(s, 'evento.registrar', vacina101(m, '2026-10-20'), { avisosAceitos: ['POSSIVEL_DUPLICIDADE'] });
  assert.equal(propriedades(s, v2.event_id).evento, m.sitio);
  assert.equal(custo11(s, m.sitio), 30000);
  assert.equal(achadosPdN(s).length, 0);
});

test('achado 8: o estorno da transferência e a transferência lançada com data de antes que mudam o lugar de um fato com custo pedem confirmação (LUGAR_DO_FATO_MUDOU) e dizem o fato', () => {
  const { s, m } = nova();
  const t = cmd(s, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-10-15', pasto_origem_id: S.PASTOS.A, pasto_destino_id: m.pc }, animais: [{ animal_id: m.id['101'] }] });
  const v = cmd(s, 'evento.registrar', vacina101(m, '2026-10-20'));
  assert.equal(propriedades(s, v.event_id).evento, m.sitio);
  const e = tentar(s, 'evento.estornar', { event_id: t.event_id, justificativa: 'Transferência errada' });
  assert.equal(e.ok, false, 'o estorno pede confirmação');
  assert.equal(e.error.code, 'NEEDS_CONFIRMATION');
  const av = e.error.details.find((x) => x.codigo === 'LUGAR_DO_FATO_MUDOU');
  assert.ok(av, JSON.stringify(e.error.details));
  assert.match(av.mensagem, /20\/10\/2026/);
  assert.match(av.mensagem, /Sítio Novo/);
  assert.match(av.mensagem, /Fazenda Boa Vista/);
  cmd(s, 'evento.estornar', { event_id: t.event_id, justificativa: 'Transferência errada' }, { avisosAceitos: ['LUGAR_DO_FATO_MUDOU'] });
  assert.deepEqual(achadosPdN(s).map((a) => a.id), [v.event_id], 'aceita a mudança, a verificação segue acusando até a correção');
  // A transferência retroativa (84.8) também avisa.
  const { s: s2, m: m2 } = nova();
  const v2 = cmd(s2, 'evento.registrar', vacina101(m2, '2026-10-20'));
  const t2 = tentar(s2, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-10-10', pasto_origem_id: S.PASTOS.A, pasto_destino_id: m2.pc }, animais: [{ animal_id: m2.id['101'] }] });
  assert.equal(t2.ok, false);
  assert.ok(t2.error.details.some((x) => x.codigo === 'LUGAR_DO_FATO_MUDOU'), JSON.stringify(t2.error.details));
  // A transferência que não muda a propriedade de nenhum fato com custo não pede nada.
  assert.equal(propriedades(s2, v2.event_id).evento, S.PROP);
  assert.equal(tentar(s2, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-10-25', pasto_origem_id: S.PASTOS.A, pasto_destino_id: m2.pc }, animais: [{ animal_id: m2.id['101'] }] }).ok, true);
});

// ------------------------------------------------------------------ achado 9: o custo unitário gravado antes ----
test('achado 9: a entrada de insumo gravada com o custo unitário da regra de antes do 84.4 não vira ERRO de integridade; outro valor segue acusado', () => {
  const s = S.sistema();
  const p = cmd(s, 'produto.salvar', { campos: { nome: 'Vermífugo Y', categoria: 'VERMIFUGO', unidade: 'mL', fator_conversao: 1000.019, controla_estoque: true } });
  cmd(s, 'evento.registrar', { tipo: 'ESTOQUE', subtipo: 'ENTRADA', campos: { event_date: '2026-03-01', product_id: p.product_id, qtd_apresentacao: 1, valor: 157898 } });
  const mov = s.tabela('MOVIMENTOS_ESTOQUE')[0];
  assert.equal(mov.custo_unitario, 1.5789);
  const copias = () => s.integridade().achados.filter((a) => a.checagem === 'COPIAS');
  assert.deepEqual(copias(), []);
  // A regra de antes (arredondar(valor ÷ 100 ÷ quantidade, 4)) dava 1,579.
  s.editar('MOVIMENTOS_ESTOQUE', mov.mov_id, 'custo_unitario', 1.579);
  assert.deepEqual(copias(), [], 'o valor gravado pela regra de antes é aceito');
  s.editar('MOVIMENTOS_ESTOQUE', mov.mov_id, 'custo_unitario', 1.58);
  assert.equal(copias().length, 1, 'um valor que nenhuma das duas regras dá segue acusado');
});

// ------------------------------------------------------------------ achado 11: o texto do filtro de pasto ----
test('achado 11: o texto do filtro Pasto leva a propriedade quando há outro pasto com o mesmo nome (na prévia e no arquivo)', () => {
  const s = S.sistema();
  s.gas.clock.now = Date.parse(HOJE + 'T15:00:00.000Z');
  R.massaVariada(s);
  const nomeA = s.tabela('PASTOS').find((x) => x.pasture_id === S.PASTOS.A).nome;
  const ret = cmd(s, 'propriedade.salvar', { campos: { nome: 'Retiro', area_total_ha: 50 } }).property_id;
  const pa2 = cmd(s, 'pasto.salvar', { campos: { property_id: ret, nome: nomeA, area_hectares: 10, posse: 'PROPRIO' } }).pasture_id;
  const texto = (id) => rel(s, 'inventario', { pasture_id: id }).filtros.find((f) => f.codigo === 'Pa').texto;
  assert.equal(texto(pa2), nomeA + ' (Retiro)');
  assert.equal(texto(S.PASTOS.A), nomeA + ' (Fazenda Boa Vista)');
  assert.equal(texto(S.PASTOS.B), s.tabela('PASTOS').find((x) => x.pasture_id === S.PASTOS.B).nome, 'o nome sem homônimo fica como está');
  const x = S.js(s.gas.exec(() => s.G.api({ rota: 'relatorio.exportar', idempotencyKey: chave(), dados: { id: 'inventario', filtros: { pasture_id: pa2 }, formato: 'XLSX' } })));
  assert.equal(x.ok, true, JSON.stringify(x.error));
  assert.match(JSON.stringify(S.js(s.gas.exec(() => s.G.FileService.porta().lerXlsx(x.data.arquivo.id)))), /Pasto: [^"]*\(Retiro\)/);
});
