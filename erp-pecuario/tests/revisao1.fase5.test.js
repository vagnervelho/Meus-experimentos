'use strict';
/**
 * Fase 5, conserto da revisão (rodada 1; CONTRATOS, seção 83). Cada teste é o caminho de um achado, escrito antes do conserto e
 * conferido falhando no código de antes, pela api() (o mesmo caminho da tela):
 *  - achado 1 (ALTA): a mesma compra ou venda caía numa propriedade no painel (itens 4 a 7: a propriedade do pasto) e noutra nos
 *    relatórios 6 e 7 e nos itens 12 a 14 (a propriedade gravada no evento e no lançamento, a padrão quando vazia). Agora a
 *    propriedade da compra e da venda é a do pasto dos animais: vazia, é tirada dele; outra, é recusada; animais de duas
 *    propriedades num lançamento só, também; o evento antigo com a divergência aparece na verificação de integridade;
 *  - os demais achados do servidor (o motivo do vazio do patrimônio, o pasto cadastrado depois de D, o arredondamento do R$/ha e a
 *    exportação dos subtotais).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const R = require('./apoio-relatorios');
const { massa1017 } = require('./apoio-relatorios-10a17');

const HOJE = '2026-11-13';
const OUT = { data_inicio: '2026-10-01', data_fim: '2026-10-31' };
let k = 0;
function nova() {
  const s = S.sistema();
  s.gas.clock.now = Date.parse(HOJE + 'T15:00:00.000Z');
  const m = massa1017(s);
  return { s, m };
}
const chave = () => 'rv5-' + (++k) + '-' + Math.random();
const cmd = (s, rota, dados) => R.cmd(s, rota, dados, chave());
const tentar = (s, rota, dados) => S.js(s.gas.exec(() => s.G.api({ rota, dados, idempotencyKey: chave() })));
const painel = (s, f) => { const r = R.chamar(s, 'dashboard.obter', f); assert.equal(r.ok, true, JSON.stringify(r.error)); return r.data; };
const rel = (s, id, f) => R.obter(s, id, f || {}, 1, 1000);
const total = (r, id) => { const t = r.totais.find((x) => x.id === id); return t ? t.valor : undefined; };
const somaCol = (r, col) => r.linhas.reduce((a, l) => a + (typeof l.valores[col] === 'number' ? l.valores[col] : 0), 0);

const vender501 = (m, extra) => ({ tipo: 'VENDA', campos: Object.assign({ event_date: '2026-10-10', partner_id: m.frig, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 }, extra || {}), animais: [{ animal_id: m.id['501'] }], parcelas: [{ data_vencimento: '2026-10-20' }] });
const comprarNoC = (m, extra) => ({ tipo: 'COMPRA', campos: Object.assign({ event_date: '2026-10-05', partner_id: m.forn, pasto_destino_id: m.pc, modalidade: 'CABECA', preco_unitario: 200000, valor_animais: 200000 }, extra || {}), animais: [{ brinco: '701', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 12 }], parcelas: [{ data_vencimento: '2026-10-05' }] });

/** Fonte única por propriedade: o cartão de compras e vendas (itens 5 e 6) = os relatórios 6 e 7, nas duas propriedades. */
function fonteUnicaPorPropriedade(s, m, rotulo) {
  const out = {};
  [['sede', S.PROP], ['sitio', m.sitio]].forEach(([nome, pr]) => {
    const d = painel(s, Object.assign({ property_id: pr }, OUT));
    const r6 = rel(s, 'compras', Object.assign({ property_id: pr }, OUT));
    const r7 = rel(s, 'vendas', Object.assign({ property_id: pr }, OUT));
    assert.equal(somaCol(r6, 'cabecas'), d.itens.compras.valor, rotulo + ' (' + nome + '): as cabeças compradas do relatório 6 = o item 5');
    assert.equal(somaCol(r7, 'cabecas'), d.itens.vendas.valor, rotulo + ' (' + nome + '): as cabeças vendidas do relatório 7 = o item 6');
    out[nome] = { compras: d.itens.compras.valor, vendas: d.itens.vendas.valor, receita: d.itens.receita_vendas.valor, r6: r6.linhas.length, r7: r7.linhas.length, rel7receita: total(r7, 'receita') };
  });
  return out;
}

test('achado 1: a venda sem propriedade de um animal do Pasto C fica no Sítio Novo (a do pasto): o painel, o relatório 7 e a receita na mesma propriedade', () => {
  const { s, m } = nova();
  const v = cmd(s, 'evento.registrar', vender501(m));
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === v.event_id);
  assert.equal(ev.property_id, m.sitio, 'a propriedade da venda é a do pasto de onde o animal saiu');
  s.tabela('FINANCEIRO').filter((f) => f.event_id === v.event_id).forEach((f) => assert.equal(f.property_id, m.sitio, 'o lançamento da venda vai junto'));
  const n = fonteUnicaPorPropriedade(s, m, 'venda');
  assert.deepEqual([n.sitio.vendas, n.sitio.r7, n.sitio.receita], [1, 1, 400000], 'no Sítio Novo: a cabeça, a linha do relatório e a receita');
  assert.deepEqual([n.sede.vendas, n.sede.r7, n.sede.receita], [0, 0, 0], 'na Boa Vista: nada da venda');
});

test('achado 1: a compra sem propriedade para o Pasto C fica no Sítio Novo: o item 5 e o relatório 6 na mesma propriedade', () => {
  const { s, m } = nova();
  const c = cmd(s, 'evento.registrar', comprarNoC(m));
  assert.equal(s.tabela('EVENTOS').find((e) => e.event_id === c.event_id).property_id, m.sitio);
  const n = fonteUnicaPorPropriedade(s, m, 'compra');
  assert.deepEqual([n.sitio.compras, n.sitio.r6], [1, 1]);
  assert.deepEqual([n.sede.compras, n.sede.r6], [0, 0]);
});

test('achado 1: a venda com outra propriedade que não a do pasto dos animais é recusada, com o pasto e a propriedade dele na mensagem', () => {
  const { s, m } = nova();
  const r = tentar(s, 'evento.registrar', vender501(m, { property_id: S.PROP }));
  assert.equal(r.ok, false);
  assert.equal(r.error.code, 'VALIDATION');
  const det = r.error.details.find((d) => d.codigo === 'PROPRIEDADE_DO_PASTO');
  assert.ok(det, JSON.stringify(r.error.details));
  assert.equal(det.campo, 'property_id');
  assert.match(det.mensagem, /Pasto C/);
  assert.match(det.mensagem, /Sítio Novo/);
  // A compra com outra propriedade para o Pasto C, idem.
  const c = tentar(s, 'evento.registrar', comprarNoC(m, { property_id: S.PROP }));
  assert.equal(c.ok, false);
  assert.ok(c.error.details.some((d) => d.codigo === 'PROPRIEDADE_DO_PASTO'), JSON.stringify(c.error.details));
  // Com a propriedade certa, a mesma venda passa.
  cmd(s, 'evento.registrar', vender501(m, { property_id: m.sitio }));
});

test('achado 1: a venda de animais de pastos de duas propriedades num lançamento só é recusada (uma venda por propriedade)', () => {
  const { s, m } = nova();
  const d = vender501(m);
  d.animais.push({ animal_id: m.id['101'] });
  d.campos.preco_unitario = 200000;
  const r = tentar(s, 'evento.registrar', d);
  assert.equal(r.ok, false);
  const det = r.error.details.find((x) => x.codigo === 'PROPRIEDADES_DIFERENTES');
  assert.ok(det, JSON.stringify(r.error.details));
  assert.match(det.mensagem, /Sítio Novo/);
  assert.match(det.mensagem, /Fazenda Boa Vista/);
  // A compra com um animal para outro pasto de outra propriedade, idem.
  const c = comprarNoC(m);
  c.animais.push({ brinco: '702', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 12, pasto_destino_id: S.PASTOS.A });
  c.campos.preco_unitario = 100000;
  const rc = tentar(s, 'evento.registrar', c);
  assert.equal(rc.ok, false);
  assert.ok(rc.error.details.some((x) => x.codigo === 'PROPRIEDADES_DIFERENTES'), JSON.stringify(rc.error.details));
});

test('achado 1: a venda gravada antes do conserto com a propriedade padrão (outra que a do pasto) aparece na verificação de integridade e a correção sem a propriedade a acerta', () => {
  const { s, m } = nova();
  const v = cmd(s, 'evento.registrar', vender501(m));
  // A venda como o código de antes a gravava: a propriedade padrão no evento e no lançamento.
  s.editar('EVENTOS', v.event_id, 'property_id', S.PROP);
  s.tabela('FINANCEIRO').filter((f) => f.event_id === v.event_id).forEach((f) => s.editar('FINANCEIRO', f.financial_id, 'property_id', S.PROP));
  const integ = s.integridade();
  const ach = integ.achados.filter((a) => a.checagem === 'PROPRIEDADE_DO_NEGOCIO');
  assert.equal(ach.length, 1, JSON.stringify(integ.achados.slice(0, 5)));
  assert.equal(ach[0].severidade, 'ALERTA');
  assert.equal(ach[0].id, v.event_id);
  assert.match(ach[0].mensagem, /Pasto C/);
  assert.equal(integ.checagens.find((c) => c.codigo === 'PROPRIEDADE_DO_NEGOCIO').situacao, 'ALERTA');
  // A correção que não informa a propriedade tira a do pasto: o alerta some e as duas leituras voltam a bater.
  const d = vender501(m);
  d.event_id = v.event_id;
  d.justificativa = 'Propriedade da venda acertada';
  cmd(s, 'evento.corrigir', d);
  assert.equal(s.integridade().achados.filter((a) => a.checagem === 'PROPRIEDADE_DO_NEGOCIO').length, 0);
  const n = fonteUnicaPorPropriedade(s, m, 'depois da correção');
  assert.deepEqual([n.sitio.vendas, n.sitio.r7, n.sitio.receita], [1, 1, 400000]);
});

// ------------------------------------------------------------------ achado 5: o motivo do valor vazio do patrimônio ----
/** O rebanho de 3 cabeças sem pesagem (as categorias da semente não têm peso de referência), no Pasto A. */
function semPeso() {
  const s = S.sistema();
  s.gas.clock.now = Date.parse('2026-03-01T15:00:00.000Z');
  cmd(s, 'evento.registrar', S.entradaInicial([S.bicho({ brinco: 'S1' }), S.bicho({ brinco: 'S2' }), S.bicho({ brinco: 'S3', sexo: 'M' })], { event_date: S.D0 }));
  return s;
}
const precoArroba = (s) => cmd(s, 'preco.salvar', { campos: { escopo: 'GERAL', base: 'ARROBA', valor: 32000, rendimento_carcaca_pct: 52, vigencia_inicio: '2026-01-01' } });

test('achado 5: com o preço por arroba cadastrado e nenhuma cabeça com peso, o item 11, o G9, o Financeiro e o relatório 17 dizem que falta o PESO (não o preço), com a cobertura', () => {
  const s = semPeso();
  precoArroba(s);
  const d = painel(s, {});
  const ve = d.itens.valor_estimado;
  assert.equal(ve.valor, null);
  assert.equal(ve.motivo, 'DADOS_INSUFICIENTES', 'o vazio é por falta de dado (o peso), não por falta de valor de referência');
  assert.match(ve.explicacao, /peso/);
  assert.doesNotMatch(ve.explicacao, /cadastre o preço|sem preço/);
  assert.equal(ve.cobertura.sem_peso, 3);
  assert.equal(ve.cobertura.sem_referencia, 0);
  const g9 = d.series.valor_estimado.pontos[d.series.valor_estimado.pontos.length - 1];
  assert.deepEqual([g9.valor, g9.motivo, g9.explicacao], [null, 'DADOS_INSUFICIENTES', ve.explicacao], 'o ponto do G9 no mês de D: o mesmo motivo e a mesma explicação');
  const pat = R.chamar(s, 'financeiro.patrimonio', {}).data;
  assert.deepEqual([pat.estimado.valor, pat.estimado.motivo, pat.estimado.explicacao], [null, 'DADOS_INSUFICIENTES', ve.explicacao]);
  const r17 = rel(s, 'patrimonio');
  const t = r17.totais.find((x) => x.id === 'estimado');
  assert.deepEqual([t.valor, t.motivo], [null, 'SEM_PESO']);
  assert.equal(r17.motivos.SEM_PESO, 'sem peso para o preço por kg ou por arroba');
  r17.linhas.forEach((l) => assert.equal(l.motivos.estimado, 'SEM_PESO', l.valores.grupo));
});

test('achado 5: sem preço nenhum, o item 11 segue SEM_VALOR_DE_REFERENCIA (falta o preço), com a cobertura das cabeças', () => {
  const s = semPeso();
  const ve = painel(s, {}).itens.valor_estimado;
  assert.deepEqual([ve.valor, ve.motivo, ve.explicacao || null], [null, 'SEM_VALOR_DE_REFERENCIA', null]);
  assert.deepEqual([ve.cobertura.cabecas, ve.cobertura.sem_referencia], [3, 3]);
});

// ------------------------------------------------------------------ achado 6: o relatório 17 sem preço ----
test('achado 6: no relatório 17 com animais pesados e sem preço de referência, o valor estimado vazio diz "sem preço de referência na data" (não "sem pesagem")', () => {
  const s = S.sistema();
  s.gas.clock.now = Date.parse('2026-03-01T15:00:00.000Z');
  cmd(s, 'evento.registrar', S.entradaInicial([
    S.bicho({ brinco: 'P1', data_nascimento: '2022-01-01', data_nascimento_confianca: 'CONFIRMADA', peso: 450, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: 'P2', data_nascimento: '2022-01-01', data_nascimento_confianca: 'CONFIRMADA', peso: 430, metodo_pesagem: 'BALANCA' }),
  ], { event_date: S.D0 }));
  const r = rel(s, 'patrimonio', { data: '2026-03-01' });
  assert.ok(r.linhas.length > 0);
  r.linhas.forEach((l) => {
    assert.equal(l.valores.estimado, null);
    assert.equal(l.motivos.estimado, 'SEM_PRECO_DE_REFERENCIA', l.valores.grupo);
    assert.equal(l.valores.peso_kg, 880, 'o peso está lá');
  });
  const t = r.totais.find((x) => x.id === 'estimado');
  assert.deepEqual([t.valor, t.motivo], [null, 'SEM_PRECO_DE_REFERENCIA']);
  assert.equal(r.motivos.SEM_PRECO_DE_REFERENCIA, 'sem preço de referência na data');
  assert.equal(r.motivos.SEM_VALOR_DE_REFERENCIA, undefined, 'a legenda não fala de pesagem para o valor');
});

// ------------------------------------------------------------------ achado 9: o pasto cadastrado depois de D ----
test('achado 9: a lista de pastos numa data passada (pasto.listar) não mostra o pasto cadastrado depois dela — a mesma lista do relatório 2 e do custo por pasto', () => {
  const s = S.sistema();
  s.gas.clock.now = Date.parse('2026-01-05T15:00:00.000Z');
  cmd(s, 'evento.registrar', S.entradaInicial([S.bicho({ sexo: 'F' }), S.bicho({ sexo: 'M' })], { event_date: S.D0 }));
  s.gas.clock.now = Date.parse('2026-03-10T15:00:00.000Z');
  cmd(s, 'pasto.salvar', { campos: { property_id: S.PROP, nome: 'Pasto Novo', posse: 'PROPRIO', area_hectares: 12 } });
  const nomes = (lista) => lista.map((p) => p.nome).sort();
  const lista = (data, extra) => R.chamar(s, 'pasto.listar', Object.assign({ data }, extra || {})).data;
  ['2026-02-01', '2026-03-09'].forEach((D) => {
    [{}, { incluir_inativos: true }].forEach((extra) => {
      const l = lista(D, extra);
      assert.ok(!nomes(l).includes('Pasto Novo'), D + ' ' + JSON.stringify(extra) + ': ' + nomes(l));
      assert.deepEqual(nomes(l), rel(s, 'pastos', { data: D }).linhas.filter((x) => x.valores.pasto).map((x) => x.valores.pasto).sort(), D + ': a lista = o relatório 2');
    });
  });
  assert.ok(nomes(lista('2026-03-10')).includes('Pasto Novo'), 'no dia do cadastro ele entra');
  assert.ok(nomes(R.chamar(s, 'pasto.listar', {}).data).includes('Pasto Novo'), 'hoje ele entra');
});

// ------------------------------------------------------------------ achado 10: o arredondamento do R$/ha ----
test('achado 10: o R$/ha de 100.001 centavos em 4,4 ha é 22.728 (22.727,5 com a metade para longe do zero), no relatório 15 e no custo por pasto do Financeiro', () => {
  const { s, m } = nova();
  cmd(s, 'pasto.salvar', { pasture_id: m.pc, campos: { area_hectares: 4.4 }, justificativa: 'Área remedida' });
  const conta = s.tabela('PLANO_CONTAS').find((c) => c.codigo === 'MANUTENCAO_PASTOS').conta_id;
  cmd(s, 'evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-06-01', conta_id: conta, valor: 90001, pasture_id: m.pc, competencia_inicio: '2026-06-01', competencia_fim: '2026-06-30', descricao: 'Adubo' }, parcelas: [{ data_vencimento: '2026-06-30', pago_em: '2026-06-30' }] });
  const r = rel(s, 'custos_pasto', { data_inicio: '2026-01-01', data_fim: '2026-11-13' });
  const l = r.linhas.find((x) => x.valores.pasto === 'Pasto C');
  assert.deepEqual([l.valores.valor, l.valores.area_ha, l.valores.custo_ha], [100001, 4.4, 22728]);
  const f = R.chamar(s, 'financeiro.custosAnimal', { visao: 'PASTOS', de: '2026-01-01', data: '2026-11-13' });
  assert.equal(f.ok, true, JSON.stringify(f.error));
  const p = f.data.pastos.find((x) => x.pasture_id === m.pc);
  assert.deepEqual([p.custo, p.custo_ha.valor], [100001, 22728]);
});

test('achado 10 (a mesma causa): o preço médio por kg da negociação arredonda a metade para longe do zero (117.039 centavos ÷ 1.200,4 kg = 97,5 → 98)', () => {
  const s = S.sistema();
  const pm = S.js(s.gas.exec(() => s.G.FinancialService.precosMedios({ valor: 117039, cabecas: 3, peso_vivo_total: 1200.4, peso_carcaca_total: null, base_peso: null, rendimento_pct: null, rendimento_tipo: null }, { arroba_kg: 15, rendimento_padrao_pct: 50 })));
  assert.equal(pm.preco_medio_kg, 98);
  assert.equal(pm.preco_medio_cabeca, 39013);
});

// ------------------------------------------------------------------ achados 2 e 7: os subtotais nos arquivos ----
/**
 * A nota de um grupo dos subtotais (escrita aqui à parte): para cada total vazio, "<rótulo>: <motivo>"; para cada estimado,
 * "<rótulo>: estimado"; separados por "; " — a coluna "Notas" depois dos valores, como a tela mostra o motivo e o "(estimado)".
 */
function notaDoGrupo(r, g) {
  const partes = r.totais.map((t, j) => { const x = g.totais[j]; return x.valor === null ? t.rotulo + ': ' + (r.motivos[x.motivo] || x.motivo) : x.estimado ? t.rotulo + ': estimado' : null; }).filter(Boolean);
  return partes.length ? partes.join('; ') : null;
}
function secaoSubtotais(linhas, r) {
  const i = linhas.findIndex((l) => l && l[0] === 'Subtotais por ' + r.subtotais.rotulo.toLowerCase());
  assert.ok(i >= 0, 'a seção dos subtotais');
  return { cab: linhas[i + 1], grupos: linhas.slice(i + 2, i + 2 + r.subtotais.grupos.length) };
}
test('achados 2 e 7: o subtotal vazio leva o motivo e o estimado leva "estimado" no CSV, no XLSX e no PDF (a coluna Notas), como na tela', () => {
  const { s } = nova();
  const { cliente } = require('./apoio-telas');
  const c = cliente(s);
  ['mortalidade', 'pastos'].forEach((id) => {
    const t = R.todasAsPaginas(s, id, {}, 1000);
    const r = t.primeira;
    const notas = r.subtotais.grupos.map((g) => notaDoGrupo(r, g));
    assert.ok(notas.some(Boolean), id + ': a massa tem subtotal vazio ou estimado');
    const cabEsperado = [r.subtotais.rotulo].concat(r.totais.map((x) => x.rotulo), ['Notas']);
    // CSV (o aparelho).
    const csv = secaoSubtotais(R.lerCsv(R.csvDoCliente(c, r, t.linhas)), r);
    assert.deepEqual(csv.cab, cabEsperado, id + ': os rótulos dos subtotais no CSV');
    csv.grupos.forEach((l, k) => assert.equal(l[r.totais.length + 1] || null, notas[k], id + ': a nota do grupo ' + l[0] + ' no CSV'));
    // XLSX.
    const ex = R.chamar(s, 'relatorio.exportar', { id, filtros: {}, formato: 'XLSX' });
    assert.equal(ex.ok, true, JSON.stringify(ex.error));
    const pl = S.js(s.gas.exec(() => s.G.FileService.porta().lerXlsx(ex.data.arquivo.id)));
    const xl = secaoSubtotais(pl.abas[0].celulas.map((l) => (l || []).map((x) => (x && x.tipo !== 'vazio' ? x.valor : null))), r);
    assert.deepEqual(xl.cab, cabEsperado, id + ': os rótulos dos subtotais no XLSX');
    xl.grupos.forEach((l, k) => assert.equal(l[r.totais.length + 1] || null, notas[k], id + ': a nota do grupo ' + l[0] + ' no XLSX'));
    // PDF.
    const ep = R.chamar(s, 'relatorio.exportar', { id, filtros: {}, formato: 'PDF' });
    assert.equal(ep.ok, true, JSON.stringify(ep.error));
    const html = s.gas.drive.conteudo(ep.data.arquivo.id).toString('utf8');
    const sub = R.tabelaHtml(html.slice(html.indexOf('<!DOCTYPE')), 'subtotais');
    assert.deepEqual(sub[0], cabEsperado, id + ': os rótulos dos subtotais no PDF');
    sub.slice(1).forEach((l, k) => assert.equal(l[r.totais.length + 1] || null, notas[k], id + ': a nota do grupo ' + l[0] + ' no PDF'));
    // E os oráculos 5 (CSV) e 7 (exportação), que agora conferem as notas dos subtotais.
    assert.deepEqual(R.oraculoCsv(R.csvDoCliente(c, r, t.linhas), r, t.linhas), [], id + ': oráculo do CSV');
    assert.deepEqual(R.oraculoExportacao(s, id, {}, r, t.linhas), [], id + ': oráculo da exportação');
  });
});

/**
 * O google.script.run do aparelho (vm) sobre a api() do sistema s, com dois ganchos: `catalogo(env)` mexe na resposta do
 * relatorio.catalogo (as páginas pequenas, sem precisar de mil linhas na massa) e `antes(pedido, n)` roda antes de cada
 * relatorio.obter (o relógio da fazenda na hora daquela página).
 */
function runnerDe(s, ganchos) {
  let n = 0;
  return function () {
    let ok = null;
    const r = {
      withSuccessHandler(f) { ok = f; return r; },
      withFailureHandler() { return r; },
      api(pedido) {
        if (pedido.rota === 'relatorio.obter') ganchos.antes(pedido, ++n);
        const env = S.js(s.gas.exec(() => s.G.api(pedido)));
        if (pedido.rota === 'relatorio.catalogo' && env.ok) ganchos.catalogo(env);
        setTimeout(() => ok(env), 0);
      },
    };
    return r;
  };
}
const textoP = (r) => r.filtros.find((f) => f.codigo === 'P').texto;
test('achado 3: o CSV do aparelho com a meia-noite da virada do mês entre as páginas sai inteiro do período da página 1 (as páginas seguintes vão com o período resolvido nela)', async () => {
  const { s } = nova();
  const { cliente } = require('./apoio-telas');
  // 31/12/2026 23:59:58 na fazenda (Porto Velho, UTC-4); as páginas seguintes saem 4 s depois, já em 01/01/2027.
  const fimDoDia = Date.parse('2026-12-31T23:59:58-04:00');
  s.gas.clock.now = fimDoDia;
  const antes = rel(s, 'pesagens', {});
  s.gas.clock.now = fimDoDia + 4000;
  const depois = rel(s, 'pesagens', {});
  assert.equal(antes.dataVersion, depois.dataVersion, 'premissa: ninguém gravou entre as duas horas');
  assert.notEqual(textoP(antes), textoP(depois), 'premissa: o período padrão anda um mês na meia-noite (as pesagens de 01/01/2026 saem)');
  assert.ok(antes.n_linhas > depois.n_linhas, 'premissa: o relatório de 31/12 tem mais linhas que o de 01/01');
  const c = cliente(s);
  c.setTimeout = setTimeout; c.clearTimeout = clearTimeout;
  const pedidos = [];
  const run = runnerDe(s, {
    catalogo(env) { env.data.tamanho.maximo = 4; },
    antes(pedido, n) { pedidos.push(pedido.dados); s.gas.clock.now = n === 1 ? fimDoDia : fimDoDia + 4000; },
  });
  c.google = { script: { get run() { return run(); } } };
  const t = await c.TelaRelatorios.todasAsLinhas('pesagens', {});
  assert.ok(pedidos.length > 1, 'o arquivo saiu em mais de uma página');
  assert.equal(textoP(t.relatorio), textoP(antes), 'o período do arquivo é o da página 1');
  assert.deepEqual(Array.from(t.linhas, (l) => l.chave), antes.linhas.map((l) => l.chave), 'as linhas do CSV = as do relatório de 31/12, sem buraco nem repetida');
  pedidos.slice(1).forEach((p, i) => assert.deepEqual([p.filtros.data_inicio, p.filtros.data_fim], ['2026-01-01', '2026-12-31'], 'a página ' + (i + 2) + ' foi pedida com o período resolvido na página 1'));
  assert.deepEqual(R.oraculoCsv(R.csvDoCliente(c, t.relatorio, t.linhas), t.relatorio, t.linhas), [], 'oráculo do CSV');
});
