'use strict';
/**
 * Jornada de um ano da Fase 4 (Financeiro), só pela função pública api() (e setup() do editor), com o relógio andando dia a
 * dia como na fazenda: setup → cadastros (o Pasto Arrendado com o arrendador, o plano de contas com uma conta nova, a vacina com
 * estoque, o saldo inicial do caixa, os preços de referência) → o rebanho do marco zero com o valor de abertura → um ano de
 * caixa e de competência: a compra de um lote de 10 garrotes (por cabeça, o frete pelo valor de cada um, duas parcelas), a vacina comprada e
 * aplicada, o sal do mês rateado por cabeça entre os animais do pasto, a energia, o diesel e os salários, a ida do lote para o
 * pasto arrendado e o arrendamento de cada mês rateado pelos dias, a morte de um garrote, a venda do lote por kg vivo com a
 * comissão, o aporte e a retirada do dono, o seguro anual pago adiantado (despesa antecipada), as baixas em lote nos dias 10 e
 * 25, a baixa em parte e o desdobramento, os juros e o desconto, a baixa desfeita e refeita, a energia corrigida, o diesel
 * lançado duas vezes e estornado, o fechamento de agosto e o conserto lançado depois dentro dele (com o aviso e a justificativa).
 *
 * No fim, os números conferidos contra um modelo independente que o próprio teste anota (o sistema não é consultado para montar o
 * esperado; o maior resto, o rateio por dias e a competência por período são refeitos aqui): mês a mês, o caixa, o resultado
 * gerencial e cada termo da identidade das três visões no fim do mês (07, seção 2.1), também pelo fluxo de caixa com o saldo; o
 * resultado do ano com a ponte e o custeio não alocado; o custo e o resultado de cada animal do lote vendido (e do que morreu); o
 * patrimônio mensal (estimado e custo) e a conciliação de um mês passado que não muda com os fatos de depois. Depois de CADA
 * comando: projeção gravada = reconstrução, as invariantes do financeiro e a identidade fechando hoje.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { createGas } = require('./harness');

const js = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const D0 = '2025-11-01';
const HOJE = '2026-11-13';
const USUARIO = 'dono@gmail.com';

// Datas e contas do modelo, sem o código do sistema.
const MS_DIA = 86400000;
const dias = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / MS_DIA);
const somaDias = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * MS_DIA).toISOString().slice(0, 10);
const proxMes = (m) => { const [y, mo] = m.split('-').map(Number); return mo === 12 ? (y + 1) + '-01' : y + '-' + String(mo + 1).padStart(2, '0'); };
const fimMes = (m) => somaDias(proxMes(m) + '-01', -1);
const dia = (m, d) => m + '-' + String(d).padStart(2, '0');
const MESES = ['2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10'];

function semDate(v, onde) {
  if (Object.prototype.toString.call(v) === '[object Date]') assert.fail('Date na resposta em ' + onde);
  if (v && typeof v === 'object') Object.keys(v).forEach((k) => semDate(v[k], onde + '.' + k));
}

function montar() {
  const gas = createGas({ order: 'reverse' });
  const G = gas.G;
  let n = 0;
  const j = {
    gas, G,
    props: () => Object.fromEntries(gas.props.script._data),
    banco: () => j.props().SPREADSHEET_ID,
    /** O relógio da fazenda: 11h em Porto Velho do dia d. */
    hoje: (d) => { gas.clock.now = Date.parse(d + 'T15:00:00.000Z'); },
    api: (rota, dados, extra) => {
      const env = js(gas.exec(() => G.api(Object.assign({ rota, dados: dados || {} }, extra || {}))));
      semDate(env, rota);
      return env;
    },
    /** Projeção gravada × reconstrução, as invariantes do financeiro e a identidade das três visões fechando hoje. */
    conferir: (onde) => {
      const r = js(gas.exec(() => G.UnitOfWork.read(G.Api.contexto({ usuario: USUARIO }), {
        rota: 'teste.projecoes', reads: G.FinancialService.leituras(), acessoCru: true, tratador: (tx) => ({ proj: G.Timeline.conferir(tx), fin: G.FinancialService.conferir(tx) }),
      }).dados));
      assert.deepEqual(r, { proj: [], fin: [] }, 'projeção = reconstrução e invariantes do financeiro depois de ' + onde);
      const c = j.ok('financeiro.conciliacao', {});
      assert.deepEqual([c.fecha, c.problemas], [true, []], 'a identidade das três visões depois de ' + onde);
    },
    /** Comando que tem de passar; confere tudo depois dele. */
    cmd: (rota, dados, extra) => {
      const r = j.api(rota, dados, Object.assign({ idempotencyKey: 'j4-' + (++n) }, extra || {}));
      assert.equal(r.ok, true, rota + ' ' + ((dados && (dados.tipo || dados.acao)) || '') + ': ' + JSON.stringify(r.error));
      j.conferir(rota + ' ' + ((dados && (dados.tipo || dados.acao)) || ''));
      return r.data;
    },
    /** Comando que tem de ser recusado sem gravar nada (nem a operação) e sem consumir a chave. */
    recusa: (rota, dados, code, extra) => {
      const antes = j.contagem();
      const chave = 'j4-recusa-' + (++n);
      const r = j.api(rota, dados, Object.assign({ idempotencyKey: chave }, extra || {}));
      assert.deepEqual([r.ok, r.error && r.error.code], [false, code], rota + ': ' + JSON.stringify(r.error || r.data).slice(0, 400));
      assert.deepEqual(j.contagem(), antes, 'a recusa não grava nada');
      assert.equal(j.ok('operacao.status', { chave }).situacao, 'INEXISTENTE', 'a chave fica livre');
      return r.error;
    },
    ok: (rota, dados) => {
      const r = j.api(rota, dados);
      assert.equal(r.ok, true, rota + ': ' + JSON.stringify(r.error));
      return r.data;
    },
    tabela: (aba) => js(gas.exec(() => G.Database.abrir(j.banco(), { primitiva: j.props().IO_PRIMITIVE }).ler([aba])[aba].registros)),
    contagem: () => js(gas.exec(() => { const l = G.Database.abrir(j.banco(), { primitiva: j.props().IO_PRIMITIVE }).ler(G.Schema.nomesTabelas()); const o = {}; Object.keys(l).forEach((k) => { o[k] = l[k].registros.length; }); return o; })),
  };
  return j;
}

// ------------------------------------------------------------------ o modelo independente ----
/** Maior resto em centavos (07, seção 3.2): quota pelo piso; os centavos que sobram, por maior resto → maior base → menor código. */
function ratearModelo(valor, itens) {
  const B = itens.reduce((s, x) => s + x.base, 0);
  const q = itens.map((x) => ({ rot: x.rot, base: x.base, codigo: x.codigo, v: Math.floor((valor * x.base) / B), r: (valor * x.base) % B }));
  let sobra = valor - q.reduce((s, x) => s + x.v, 0);
  q.slice().sort((a, b) => b.r - a.r || b.base - a.base || (a.codigo < b.codigo ? -1 : 1)).forEach((x) => { if (sobra > 0) { x.v += 1; sobra -= 1; } });
  return Object.fromEntries(q.map((x) => [x.rot, x.v]));
}
/** A competência por período (07, seção 1.1): valor × dias do mês no período ÷ dias do período, pelo maior resto (no empate, o mês mais antigo). */
function porMesModelo(valor, ini, fim) {
  const meses = [];
  let d = ini;
  while (d <= fim) {
    const m = d.slice(0, 7);
    const f = fimMes(m) < fim ? fimMes(m) : fim;
    meses.push({ m, dias: dias(d, f) + 1 });
    d = somaDias(f, 1);
  }
  const total = meses.reduce((s, x) => s + x.dias, 0);
  meses.forEach((x) => { x.q = Math.floor((valor * x.dias) / total); x.r = (valor * x.dias) % total; });
  let sobra = valor - meses.reduce((s, x) => s + x.q, 0);
  meses.map((x, i) => i).sort((a, b) => meses[b].r - meses[a].r || a - b).forEach((i) => { if (sobra > 0) { meses[i].q += 1; sobra -= 1; } });
  return Object.fromEntries(meses.map((x) => [x.m, x.q]));
}
/** As parcelas iguais (os centavos que sobram para as primeiras). */
const iguais = (valor, n) => Array.from({ length: n }, (_, i) => Math.floor(valor / n) + (i < valor % n ? 1 : 0));

function modelo() {
  const L = [];
  const animais = {};
  return {
    L, animais,
    /** natureza, tipo (R | D), valor, data (a competência), ini/fim (o período), consumo, abertura, classe (do custo por animal), aloc {rot: centavos}. */
    lanc: (o) => { const l = Object.assign({ parcelas: [], aloc: {}, classe: null }, o); L.push(l); return l; },
    /** Uma parcela do lançamento, válida de `desde` (a data do lançamento) até ser cancelada (`ate`, exclusivo). */
    parcela: (l, valor, venc, desde) => { const p = { valor, venc, desde: desde || l.data, ate: null, pago: null }; l.parcelas.push(p); return p; },
    animal: (rot, entrada, codigo) => { animais[rot] = { entrada, saida: null, codigo }; },
    sai: (rot, data, tipo) => { animais[rot].saida = { data, tipo }; },
    presente: (rot, D) => { const a = animais[rot]; return a.entrada <= D && !(a.saida && a.saida.data <= D); },
  };
}
/**
 * A competência de l no mês m até o dia `ate` (07, seção 1.1): sem período, o valor inteiro no mês da data; com período, a parte
 * do mês e, no mês cortado por `ate`, os dias até ele — a parte do mês dividida pelos dias, os centavos que sobram para os
 * primeiros dias (no empate de resto, o mais antigo).
 */
function parteNoMes(l, m, ate) {
  if (!l.ini) return l.data.slice(0, 7) === m && l.data <= ate ? l.valor : 0;
  const q = porMesModelo(l.valor, l.ini, l.fim)[m] || 0;
  if (!q) return 0;
  const ini = l.ini > m + '-01' ? l.ini : m + '-01';
  const fim = l.fim < fimMes(m) ? l.fim : fimMes(m);
  if (ate >= fim) return q;
  if (ate < ini) return 0;
  const n = dias(ini, fim) + 1;
  const k = dias(ini, ate) + 1;
  return k * Math.floor(q / n) + Math.min(k, q % n);
}
/** A parte da competência de l até o dia D: a soma dos meses, o de D cortado nele. */
function competenciaAteModelo(l, D) {
  if (l.data > D) return 0;
  if (!l.ini) return l.valor;
  return Object.keys(porMesModelo(l.valor, l.ini, l.fim)).filter((m) => m + '-01' <= D).reduce((s, m) => s + parteNoMes(l, m, D), 0);
}
const RECEITAS = ['RECEITA_VENDA_ANIMAIS', 'OUTRA_RECEITA'];
const DESPESAS = ['DESPESA_VENDA', 'CUSTEIO'];
/** O caixa e o resultado gerencial do mês m (07, seção 2.1), pelo modelo; o mês de hoje, até hoje. */
function mesModelo(Mo, m) {
  const ate = fimMes(m) < HOJE ? fimMes(m) : HOJE;
  let caixa = 0;
  let resultado = 0;
  Mo.L.forEach((l) => {
    l.parcelas.forEach((p) => {
      if (!p.pago || p.pago.data.slice(0, 7) !== m) return;
      const sinal = l.tipo === 'R' ? 1 : -1;
      caixa += sinal * p.pago.valor_pago;
      // Juros e desconto da baixa: na despesa, os juros tiram e o desconto soma; na receita, o contrário.
      resultado += sinal * ((p.pago.juros || 0) - (p.pago.desconto || 0));
    });
    const parte = parteNoMes(l, m, ate);
    if (RECEITAS.includes(l.natureza)) resultado += parte;
    if (DESPESAS.includes(l.natureza)) resultado -= parte;
  });
  // O custo de aquisição de quem saiu no mês (CA).
  Object.keys(Mo.animais).forEach((rot) => {
    const a = Mo.animais[rot];
    if (!a.saida || a.saida.data.slice(0, 7) !== m) return;
    Mo.L.filter((l) => l.natureza === 'AQUISICAO_ANIMAIS').forEach((l) => { resultado -= l.aloc[rot] || 0; });
  });
  return { caixa, resultado };
}
/** Os termos da identidade no fim do dia D, pelo modelo (07, seção 2.1). */
function termosModelo(Mo, D) {
  const t = { resultado_acumulado: 0, caixa_acumulado: 0, a_receber: 0, a_pagar: 0, custo_rebanho_ativo: 0, insumos_estoque: 0, despesa_antecipada: 0, saldo_abertura: 0, nao_operacional: 0 };
  MESES.concat(['2026-11']).filter((m) => m + '-01' <= D).forEach((m) => {
    const x = mesModelo(Mo, m);
    t.resultado_acumulado += x.resultado;
    t.caixa_acumulado += x.caixa;
  });
  Mo.L.forEach((l) => {
    if (l.data > D) return;
    l.parcelas.forEach((p) => {
      const vale = p.desde <= D && (p.ate === null || p.ate > D);
      if (!vale || (p.pago && p.pago.data <= D)) return;
      if (l.tipo === 'R') t.a_receber += p.valor; else t.a_pagar += p.valor;
    });
    if (l.natureza === 'ESTOQUE_INSUMOS') t.insumos_estoque += l.valor;
    if (l.consumo) t.insumos_estoque -= l.valor;
    if (DESPESAS.includes(l.natureza)) t.despesa_antecipada += l.valor - competenciaAteModelo(l, D);
    if (RECEITAS.includes(l.natureza)) t.despesa_antecipada -= l.valor - competenciaAteModelo(l, D);
    if (l.abertura) t.saldo_abertura += l.valor;
    if (l.natureza === 'NAO_OPERACIONAL') t.nao_operacional += l.tipo === 'R' ? l.valor : -l.valor;
    if (l.natureza === 'AQUISICAO_ANIMAIS') Object.keys(l.aloc).forEach((rot) => { if (Mo.presente(rot, D)) t.custo_rebanho_ativo += l.aloc[rot]; });
  });
  return t;
}

test('jornada da Fase 4 pela API: um ano de caixa e de competência (compra, vacina, sal e arrendamento rateados, salários, diesel, energia, seguro anual, aporte e retirada, venda por kg vivo com comissão, baixas em lote, em parte, divididas, com juros e desconto, desfeitas, correção, estorno e fechamento) → caixa, resultado e a identidade das três visões em cada fim de mês, o resultado por animal do lote vendido e o patrimônio mensal conferidos contra um modelo independente; integridade sem erro', () => {
  const j = montar();
  const { G } = j;
  const Mo = modelo();
  const id = {};

  // 1. Setup e cadastros, no dia do marco zero.
  j.hoje(D0);
  const rel = js(j.gas.exec(() => G.setup()));
  assert.equal(rel.integridade.ok, true);
  const prop = j.cmd('propriedade.salvar', { campos: { nome: 'Fazenda Santa Clara', area_total_ha: 300 } });
  const parceiro = (nome, tipos) => j.cmd('parceiro.salvar', { campos: { nome, tipos } }).partner_id;
  const arrendador = parceiro('Seu Zé do Retiro', ['ARRENDADOR']);
  const leilao = parceiro('Leilão Rural do Vale', ['FORNECEDOR']);
  const casa = parceiro('Casa Agropecuária do Vale', ['FORNECEDOR']);
  const posto = parceiro('Posto Boa Viagem', ['FORNECEDOR']);
  const energia = parceiro('Companhia de Energia', ['FORNECEDOR']);
  const seguradora = parceiro('Seguradora Rural', ['OUTRO']);
  const corretor = parceiro('Corretor de gado', ['OUTRO']);
  const confinamento = parceiro('Confinamento Boa Vista', ['COMPRADOR']);
  const pasto = {};
  [['Sede', 'PROPRIO'], ['Recria', 'PROPRIO'], ['Arrendado', 'ARRENDADO']].forEach(([nome, posse]) => {
    const campos = { property_id: prop.property_id, nome, area_hectares: 50, posse };
    if (posse === 'ARRENDADO') campos.arrendador_id = arrendador;
    pasto[nome] = j.cmd('pasto.salvar', { campos }).pasture_id;
  });
  j.cmd('config.salvar', { valores: { data_marco_zero: D0, propriedade_padrao_id: prop.property_id, caixa_saldo_inicial: '50000', caixa_saldo_inicial_data: D0 } });
  // Uma conta nova no plano: o seguro rural (despesa administrativa, custeio, classe "outros").
  const nova = j.cmd('conta.salvar', { campos: { nome: 'Seguro rural', grupo: 'DESPESA_ADMINISTRATIVA', natureza: 'CUSTEIO', tipo: 'DESPESA', classe_custo_animal: 'OUTROS' } });
  assert.equal(nova.conta.codigo, 'SEGURO_RURAL', 'o código pelo nome');
  const conta = (codigo) => j.tabela('PLANO_CONTAS').find((c) => c.codigo === codigo).conta_id;
  const vacina = j.cmd('produto.salvar', { campos: { nome: 'Vacina Clostridial', categoria: 'VACINA', unidade: 'dose', custo_unitario: 3, controla_estoque: true } }).product_id;
  const catVaca = j.tabela('CATEGORIAS').find((c) => c.codigo === 'VACA').category_id;
  j.cmd('preco.salvar', { campos: { escopo: 'GERAL', base: 'KG_VIVO', valor: 1050, vigencia_inicio: D0, fonte: 'Cotação do boi magro' } });
  j.cmd('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: catVaca, base: 'ARROBA', valor: 28000, rendimento_carcaca_pct: 50, vigencia_inicio: D0, fonte: 'Cotação da vaca gorda' } });

  // 2. Rebanho do marco zero: 20 vacas na Sede, 450,0 kg, com o valor de abertura de R$ 4.500,00 cada (o saldo de abertura).
  const vacas = Array.from({ length: 20 }, (_, i) => 'V' + String(i + 1).padStart(2, '0'));
  const reb = j.cmd('evento.registrar', { tipo: 'ENTRADA_INICIAL', campos: {}, animais: vacas.map((b, i) => ({ brinco: b, sexo: 'F', partos_previos: 2, data_nascimento: '2019-0' + (1 + (i % 9)) + '-10', data_nascimento_confianca: 'ESTIMADA', pasto_destino_id: pasto.Sede, origem: 'DESCONHECIDA', peso: 450, metodo_pesagem: 'BALANCA', valor_abertura: 450000 })) });
  reb.animais.forEach((a) => { id[a.brinco] = a.animal_id; Mo.animal(a.brinco, D0, a.codigo_interno); });
  Mo.lanc({ natureza: 'AQUISICAO_ANIMAIS', tipo: 'D', valor: 9000000, data: D0, abertura: true, aloc: Object.fromEntries(vacas.map((b) => [b, 450000])) });

  // O apoio das baixas: os títulos do modelo, com o lançamento do sistema (para achar a parcela pelo vencimento).
  const tit = [];
  const titulo = (l, fid, valor, venc) => { const p = Mo.parcela(l, valor, venc); tit.push({ l, fid, p }); return p; };
  const parcelaDe = (x) => {
    const ps = j.tabela('PARCELAS').filter((p) => p.financial_id === x.fid && p.data_vencimento === x.p.venc && p.valor === x.p.valor && p.status === (x.p.pago ? 'LIQUIDADA' : 'ABERTA'));
    assert.equal(ps.length, 1, 'a parcela de ' + x.p.valor + ' com vencimento em ' + x.p.venc);
    return ps[0].parcela_id;
  };
  const finDe = (eventId) => j.tabela('FINANCEIRO').filter((f) => f.event_id === eventId);
  /** A baixa em lote do dia: os títulos em aberto que vencem até ele (fora os que esperam outro dia), pagos pelo nominal. */
  const especiais = new Map();
  const baixas = (d) => {
    const vez = tit.filter((x) => !x.p.pago && x.p.ate === null && x.p.venc <= d && (!especiais.get(x.p) || especiais.get(x.p).dia === d));
    if (!vez.length) return;
    const itens = vez.map((x) => {
      const e = especiais.get(x.p) || {};
      const it = { parcela_id: parcelaDe(x) };
      ['juros_multa', 'desconto', 'valor'].forEach((k) => { if (e[k]) it[k] = e[k]; });
      return it;
    });
    j.cmd('parcela.baixar', { data_pagamento: d, forma_pagamento: 'PIX', itens });
    vez.forEach((x) => {
      const e = especiais.get(x.p) || {};
      if (e.valor) {
        // A baixa em parte: a parcela some e nascem a paga e a que resta, do mesmo vencimento.
        x.p.ate = d;
        const paga = Mo.parcela(x.l, e.valor, x.p.venc, d);
        paga.pago = { data: d, valor_pago: e.valor };
        tit.push({ l: x.l, fid: x.fid, p: paga });
        tit.push({ l: x.l, fid: x.fid, p: Mo.parcela(x.l, x.p.valor - e.valor, x.p.venc, d) });
      } else x.p.pago = { data: d, valor_pago: x.p.valor + (e.juros_multa || 0) - (e.desconto || 0), juros: e.juros_multa || 0, desconto: e.desconto || 0 };
    });
  };
  const avulso = (codigo, data, valor, descricao, venc, extra) => {
    const campos = Object.assign({ event_date: data, conta_id: conta(codigo), valor, descricao }, extra || {});
    const parcela = { data_vencimento: venc };
    if (campos.pago_em) { parcela.pago_em = campos.pago_em; delete campos.pago_em; }
    const r = j.cmd('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos, parcelas: [parcela] });
    const fid = finDe(r.event_id)[0].financial_id;
    const nat = j.tabela('PLANO_CONTAS').find((c) => c.codigo === codigo);
    const l = Mo.lanc({ natureza: nat.natureza, tipo: nat.tipo === 'RECEITA' ? 'R' : 'D', valor, data, ini: campos.competencia_inicio, fim: campos.competencia_fim, classe: nat.classe_custo_animal });
    const p = titulo(l, fid, valor, venc);
    if (parcela.pago_em) p.pago = { data: parcela.pago_em, valor_pago: valor };
    return { r, fid, l, p };
  };
  /** O rateio por cabeça entre os animais do lote no pasto (no dia), pelo modelo. */
  const lote = Array.from({ length: 10 }, (_, i) => 'G' + String(i + 1).padStart(2, '0'));
  const noPasto = { };
  const ratearPorCabeca = (a, rots) => { Object.assign(a.l.aloc, ratearModelo(a.l.valor, rots.map((rot) => ({ rot, base: 1, codigo: Mo.animais[rot].codigo })))); };

  // 3. O ano, dia a dia. A agenda: [dia, ordem, ação]; no mesmo dia, pela ordem.
  const agenda = [];
  const em = (d, ordem, fn) => agenda.push({ d, ordem, fn });
  const ev = {};
  // O lote: 10 garrotes comprados por cabeça (R$ 2.500,00 a R$ 2.950,00), frete de R$ 1.000,00 pelo valor de cada um, duas parcelas.
  const vi = Object.fromEntries(lote.map((b, i) => [b, 250000 + 5000 * i]));
  const pesoCompra = Object.fromEntries(lote.map((b, i) => [b, 260 + 4 * i]));
  em('2025-11-10', 1, () => {
    const r = j.cmd('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2025-11-10', partner_id: leilao, pasto_destino_id: pasto.Recria, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', valor_animais: 2725000 },
      animais: lote.map((b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 14, valor_individual: vi[b], peso: pesoCompra[b], metodo_pesagem: 'BALANCA' })),
      parcelas: [{ data_vencimento: '2025-12-10' }, { data_vencimento: '2026-01-10' }], custos: [{ tipo: 'FRETE', valor: 100000, data_vencimento: '2025-11-10' }] });
    ev.compra = r.event_id;
    r.animais.forEach((a) => { id[a.brinco] = a.animal_id; Mo.animal(a.brinco, '2025-11-10', a.codigo_interno); noPasto[a.brinco] = 'Recria'; });
    const fins = finDe(r.event_id).sort((a, b) => b.valor - a.valor);
    const lc = Mo.lanc({ natureza: 'AQUISICAO_ANIMAIS', tipo: 'D', valor: 2725000, data: '2025-11-10', aloc: Object.assign({}, vi) });
    ev.parc1 = titulo(lc, fins[0].financial_id, 1362500, '2025-12-10');
    ev.parc2 = titulo(lc, fins[0].financial_id, 1362500, '2026-01-10');
    ev.fidCompra = fins[0].financial_id;
    const lf = Mo.lanc({ natureza: 'AQUISICAO_ANIMAIS', tipo: 'D', valor: 100000, data: '2025-11-10' });
    titulo(lf, fins[1].financial_id, 100000, '2025-11-10');
    // O frete vai pelo critério da compra: o valor de cada animal (VALOR_INDIVIDUAL), pelo maior resto.
    Object.assign(lf.aloc, ratearModelo(100000, lote.map((b) => ({ rot: b, base: vi[b], codigo: Mo.animais[b].codigo }))));
    ev.frete = lf;
    ev.lc = lc;
  });
  em('2025-11-15', 1, () => {
    const r = j.cmd('evento.registrar', { tipo: 'ESTOQUE', subtipo: 'ENTRADA', campos: { event_date: '2025-11-15', product_id: vacina, quantidade: 20, valor: 6000, partner_id: casa, vencimento: '2025-12-15' } });
    titulo(Mo.lanc({ natureza: 'ESTOQUE_INSUMOS', tipo: 'D', valor: 6000, data: '2025-11-15' }), finDe(r.event_id)[0].financial_id, 6000, '2025-12-15');
  });
  em('2025-11-20', 1, () => {
    j.cmd('evento.registrar', { tipo: 'SANIDADE', subtipo: 'VACINACAO', campos: { event_date: '2025-11-20', produto_id: vacina, modo_dose: 'POR_CABECA', dose_referencia: 1 }, animais: lote.map((b) => ({ animal_id: id[b] })) });
    Mo.lanc({ natureza: 'CUSTEIO', tipo: 'D', valor: 3000, data: '2025-11-20', consumo: true, classe: 'SANITARIO', aloc: Object.fromEntries(lote.map((b) => [b, 300])) });
  });
  // O aporte do dono e a retirada (não operacionais), já recebido e já paga.
  em('2025-12-01', 2, () => avulso('APORTES', '2025-12-01', 3000000, 'Aporte do dono para a compra do lote', '2025-12-01', { pago_em: '2025-12-01' }));
  em('2026-08-30', 2, () => avulso('RETIRADAS', '2026-08-30', 500000, 'Retirada do dono', '2026-08-30', { pago_em: '2026-08-30' }));
  // O seguro rural do ano, pago adiantado: a competência de 01/02/2026 a 31/01/2027 (a despesa antecipada no fim de cada mês).
  em('2026-02-01', 3, () => avulso('SEGURO_RURAL', '2026-02-01', 240000, 'Seguro rural (fevereiro de 2026 a janeiro de 2027)', '2026-02-05', { partner_id: seguradora, competencia_inicio: '2026-02-01', competencia_fim: '2027-01-31' }));
  // O lote vai para o Pasto Arrendado em março; um garrote morre em abril; os 9 são vendidos em 20/07 por kg vivo.
  em('2026-03-01', 0, () => {
    j.cmd('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-03-01', pasto_origem_id: pasto.Recria, pasto_destino_id: pasto.Arrendado }, animais: lote.map((b) => ({ animal_id: id[b] })) });
    lote.forEach((b) => { noPasto[b] = 'Arrendado'; });
  });
  // O preço de referência do boi magro sobe em março (o patrimônio de cada mês usa o preço que valia nele).
  em('2026-03-01', 1, () => j.cmd('preco.salvar', { campos: { escopo: 'GERAL', base: 'KG_VIVO', valor: 1100, vigencia_inicio: '2026-03-01', fonte: 'Cotação do boi magro' } }));
  em('2026-04-16', 0, () => {
    j.cmd('evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-04-16', causa: 'DOENCA' }, animais: [{ animal_id: id.G05 }] });
    Mo.sai('G05', '2026-04-16', 'MORTE');
    delete noPasto.G05;
  });
  const vendidos = lote.filter((b) => b !== 'G05');
  const pesoVenda = Object.fromEntries(lote.map((b, i) => [b, 430 + 4 * i]));
  const bruto = vendidos.reduce((s, b) => s + pesoVenda[b] * 1100, 0);
  const comissao = Math.round(bruto * 0.02);
  em('2026-07-20', 0, () => {
    const r = j.cmd('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2026-07-20', partner_id: confinamento, finalidade: 'RECRIA_ENGORDA', modalidade: 'KG_VIVO', preco_unitario: 1100, valor_bruto: bruto },
      animais: vendidos.map((b) => ({ animal_id: id[b], peso: pesoVenda[b] })), parcelas: [{ data_vencimento: '2026-08-20' }, { data_vencimento: '2026-09-20' }], deducoes: [{ tipo: 'COMISSAO', valor: comissao, partner_id: corretor }] });
    vendidos.forEach((b) => { Mo.sai(b, '2026-07-20', 'VENDA'); delete noPasto[b]; });
    const fins = finDe(r.event_id).sort((a, b) => b.valor - a.valor);
    const rv = Mo.lanc({ natureza: 'RECEITA_VENDA_ANIMAIS', tipo: 'R', valor: bruto, data: '2026-07-20', aloc: Object.fromEntries(vendidos.map((b) => [b, pesoVenda[b] * 1100])) });
    iguais(bruto, 2).forEach((v, k) => titulo(rv, fins[0].financial_id, v, ['2026-08-20', '2026-09-20'][k]));
    const dv = Mo.lanc({ natureza: 'DESPESA_VENDA', tipo: 'D', valor: comissao, data: '2026-07-20', aloc: ratearModelo(comissao, vendidos.map((b) => ({ rot: b, base: pesoVenda[b] * 10, codigo: Mo.animais[b].codigo }))) });
    titulo(dv, fins[1].financial_id, comissao, '2026-07-20');
    // Os recebimentos vêm na baixa do dia 25 de agosto e de setembro.
  });
  // Cada mês: o sal (do dia 1, no pasto do lote, rateado por cabeça no dia), o arrendamento (março a julho, rateado pelos dias
  // no dia 1 do mês seguinte), a energia (dia 5, vence no 25), o diesel (dia 15, vence no 10 do mês seguinte) e os salários (no
  // último dia, vencem no 10 do mês seguinte); as baixas nos dias 10 e 25.
  const arrend = {};
  MESES.forEach((m, k) => {
    em(dia(m, 10), 9, () => baixas(dia(m, 10)));
    em(dia(m, 25), 9, () => baixas(dia(m, 25)));
    if (k > 0) {
      em(dia(m, 1), 5, () => {
        const ondeLote = Object.keys(noPasto).length ? noPasto[Object.keys(noPasto)[0]] : 'Sede';
        const s = avulso('ALIMENTACAO', dia(m, 1), 90000, 'Sal mineral (' + m + ')', dia(m, 25), { partner_id: casa, pasture_id: pasto[ondeLote] });
        j.cmd('evento.registrar', { tipo: 'RATEIO', campos: { event_date: dia(m, 1), financial_id: s.fid, criterio: 'CABECAS', escopo_tipo: 'PASTO', pasture_id: pasto[ondeLote], data_base: dia(m, 1) } });
        ratearPorCabeca(s, ondeLote === 'Sede' ? vacas : Object.keys(noPasto));
      });
    }
    if (m >= '2026-03' && m <= '2026-07') {
      em(dia(m, 1), 6, () => { arrend[m] = avulso('ARRENDAMENTO_PASTO', dia(m, 1), 210000, 'Arrendamento do Retiro (' + m + ')', dia(m, 10), { partner_id: arrendador, pasture_id: pasto.Arrendado, competencia_inicio: dia(m, 1), competencia_fim: fimMes(m) }); });
      em(proxMes(m) + '-01', 4, () => {
        const r = j.cmd('evento.registrar', { tipo: 'RATEIO', campos: { event_date: proxMes(m) + '-01', financial_id: arrend[m].fid } });
        const rt = j.tabela('RATEIOS').find((x) => x.event_id === r.event_id);
        assert.deepEqual([rt.criterio, rt.escopo_tipo, rt.escopo_ref], ['DIAS_PERMANENCIA', 'PASTO', pasto.Arrendado], 'o arrendamento pelos dias no pasto (' + m + ')');
        // Os dias de cada um no pasto no mês: [entrada, saída), o dia da saída não conta (07, seção 3.3).
        const ini = dia(m, 1);
        const fim = somaDias(fimMes(m), 1);
        const itens = lote.map((b) => {
          const a = Mo.animais[b];
          const sai = a.saida && a.saida.data < fim ? a.saida.data : fim;
          const entra = '2026-03-01' > ini ? '2026-03-01' : ini;
          return { rot: b, base: Math.max(0, dias(entra, sai)), codigo: a.codigo };
        }).filter((x) => x.base > 0);
        Object.assign(arrend[m].l.aloc, ratearModelo(210000, itens));
      });
    }
    em(dia(m, 5), 7, () => {
      const valor = 50000 + 1000 * k;
      if (m === '2026-04') {
        // Lançada errada (R$ 950,00) e corrigida para o valor da conta antes de pagar: a correção troca o lançamento.
        const errada = avulso('ENERGIA', dia(m, 5), 95000, 'Energia (' + m + ')', dia(m, 25), { partner_id: energia });
        const c = j.cmd('evento.corrigir', { tipo: 'LANCAMENTO_FINANCEIRO', event_id: errada.r.event_id, justificativa: 'Valor da conta conferido', campos: { event_date: dia(m, 5), conta_id: conta('ENERGIA'), valor, descricao: 'Energia (' + m + ')', partner_id: energia }, parcelas: [{ data_vencimento: dia(m, 25) }] });
        Mo.L.splice(Mo.L.indexOf(errada.l), 1);
        tit.splice(tit.findIndex((x) => x.l === errada.l), 1);
        titulo(Mo.lanc({ natureza: 'CUSTEIO', tipo: 'D', valor, data: dia(m, 5), classe: 'OUTROS' }), finDe(c.event_id)[0].financial_id, valor, dia(m, 25));
        return;
      }
      const en = avulso('ENERGIA', dia(m, 5), valor, 'Energia (' + m + ')', dia(m, 25), { partner_id: energia });
      if (m === '2026-03') especiais.set(en.p, { dia: dia(m, 25), desconto: 1000 });
    });
    em(dia(m, 15), 7, () => {
      const di = avulso('COMBUSTIVEL', dia(m, 15), 120000, 'Diesel (' + m + ')', dia(proxMes(m), 10), { partner_id: posto });
      if (m === '2026-01') especiais.set(di.p, { dia: '2026-02-25', juros_multa: 3000 });
      if (m === '2026-05') {
        // O mesmo diesel lançado duas vezes: o segundo é estornado no dia seguinte.
        const dup = j.cmd('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: dia(m, 15), conta_id: conta('COMBUSTIVEL'), valor: 120000, descricao: 'Diesel (' + m + ')', partner_id: posto }, parcelas: [{ data_vencimento: dia(proxMes(m), 10) }] }, { avisosAceitos: ['POSSIVEL_DUPLICIDADE'] });
        em(dia(m, 16), 1, () => j.cmd('evento.estornar', { event_id: dup.event_id, justificativa: 'Lançado duas vezes' }));
      }
    });
    em(fimMes(m), 8, () => {
      const sa = avulso('MAO_DE_OBRA', fimMes(m), 300000, 'Salários (' + m + ')', dia(proxMes(m), 10));
      if (m === '2026-02') ev.salFev = sa;
    });
  });
  // A 2ª parcela da compra: paga em parte (R$ 10.000,00) no vencimento e o resto dividido em dois (10/02 e 10/03).
  em('2026-01-10', 0, () => { especiais.set(ev.parc2, { dia: '2026-01-10', valor: 1000000 }); });
  em('2026-01-10', 10, () => {
    const resto = tit.find((x) => x.fid === ev.fidCompra && !x.p.pago && x.p.ate === null);
    assert.equal(resto.p.valor, 362500);
    j.cmd('parcela.desdobrar', { parcela_id: parcelaDe(resto), parcelas: [{ data_vencimento: '2026-02-10', valor: 181250 }, { data_vencimento: '2026-03-10', valor: 181250 }], justificativa: 'Combinado com o leilão' });
    resto.p.ate = '2026-01-10';
    titulo(resto.l, ev.fidCompra, 181250, '2026-02-10').desde = '2026-01-10';
    titulo(resto.l, ev.fidCompra, 181250, '2026-03-10').desde = '2026-01-10';
  });
  // O salário de fevereiro pago no dia 10 de março pela conta errada: desfeito no mesmo dia e pago de novo no dia 25.
  em('2026-03-10', 10, () => {
    const x = tit.find((y) => y.p === ev.salFev.p);
    j.cmd('parcela.desfazerBaixa', { parcela_id: parcelaDe(x), justificativa: 'Pago pela conta errada' });
    x.p.pago = null;
  });
  // O fechamento de agosto (conferido com o extrato) e o conserto da cerca de julho lançado depois: pede o aviso e a justificativa.
  em('2026-09-02', 1, () => {
    const f = j.cmd('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-08', justificativa: 'Conferido com o extrato de agosto' });
    assert.equal(f.fechado_ate, '2026-08-31');
  });
  em('2026-09-03', 1, () => {
    const dados = { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-07-28', conta_id: conta('MANUTENCAO_PASTOS'), valor: 40000, descricao: 'Conserto da cerca do Retiro', pasture_id: pasto.Arrendado }, parcelas: [{ data_vencimento: '2026-07-28', pago_em: '2026-07-28' }] };
    const e = j.recusa('evento.registrar', dados, 'NEEDS_CONFIRMATION');
    assert.ok(e.details.some((d) => d.codigo === 'PERIODO_BLOQUEADO'), JSON.stringify(e.details));
    const r = j.cmd('evento.registrar', Object.assign({}, dados, { justificativa_aviso: 'Nota do conserto chegou depois do fechamento' }), { avisosAceitos: ['PERIODO_BLOQUEADO'] });
    const l = Mo.lanc({ natureza: 'CUSTEIO', tipo: 'D', valor: 40000, data: '2026-07-28', classe: 'ALIMENTACAO' });
    titulo(l, finDe(r.event_id)[0].financial_id, 40000, '2026-07-28').pago = { data: '2026-07-28', valor_pago: 40000 };
  });
  // Os recebimentos da venda e os pagamentos de novembro (outubro) até hoje.
  em('2026-11-10', 9, () => baixas('2026-11-10'));
  // Um retrato da conciliação de junho, pedido no começo de julho: os fatos de depois (a venda, o conserto de 28/07) não o mudam.
  let junho = null;
  em('2026-07-02', 0, () => { junho = j.ok('financeiro.conciliacao', { ate: '2026-06-30' }); });

  agenda.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : a.ordem - b.ordem));
  for (let i = 0; i < agenda.length; i++) {
    j.hoje(agenda[i].d);
    agenda[i].fn();
    // A agenda cresce durante o ano (o estorno do dia seguinte): mantém a ordem.
    agenda.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : a.ordem - b.ordem));
  }
  j.hoje(HOJE);

  // 4. Mês a mês: o caixa, o resultado e cada termo da identidade no fim do mês, pelo modelo (07, seção 2.1).
  const conc = j.ok('financeiro.conciliacao', {});
  assert.deepEqual([conc.fecha, conc.problemas, conc.inicio], [true, [], D0]);
  assert.deepEqual(conc.meses.map((x) => x.mes), MESES.concat(['2026-11']));
  conc.meses.forEach((x) => {
    const m = mesModelo(Mo, x.mes);
    assert.deepEqual([x.mes, x.caixa.liquido, x.resultado.total], [x.mes, m.caixa, m.resultado], 'caixa e resultado de ' + x.mes);
    const t = termosModelo(Mo, x.fim);
    const doServidor = Object.fromEntries(Object.keys(t).map((k) => [k, x.termos[k]]));
    assert.deepEqual(doServidor, t, 'os termos da identidade em ' + x.fim);
    // O modelo fecha a identidade sozinho (a conta do 07, seção 2.1, feita aqui).
    assert.equal(t.resultado_acumulado, t.caixa_acumulado + t.a_receber - t.a_pagar + t.custo_rebanho_ativo + t.insumos_estoque + t.despesa_antecipada - t.saldo_abertura - t.nao_operacional, 'o modelo fecha em ' + x.fim);
    assert.equal(x.termos.fecha, true);
  });
  // A despesa antecipada do seguro e o rebanho ativo aparecem onde o 07 diz.
  const fev = conc.meses.find((x) => x.mes === '2026-02');
  assert.equal(fev.termos.despesa_antecipada, 240000 - porMesModelo(240000, '2026-02-01', '2027-01-31')['2026-02'], 'o seguro de fevereiro em diante como despesa antecipada');
  assert.ok(conc.meses.find((x) => x.mes === '2026-08').termos.custo_rebanho_ativo === 9000000, 'depois da venda, só as vacas no custo do rebanho ativo');
  // A conciliação de junho pedida em julho = a de hoje (o retrato de um mês passado não muda com fato de depois dele).
  assert.deepEqual(j.ok('financeiro.conciliacao', { ate: '2026-06-30' }), junho);

  // 5. O resultado do ano (novembro a outubro): a ponte de cada mês, o custeio não alocado, as contas (com a nova).
  const ano = j.ok('financeiro.resultado', { de: '2025-11-01', ate: '2026-10-31' });
  assert.deepEqual([ano.fecha, ano.problemas], [true, []]);
  assert.deepEqual(ano.resultado.valores, MESES.map((m) => mesModelo(Mo, m).resultado));
  assert.ok(ano.ponte.colunas.every((p, k) => p.fecha && p.resultado === ano.resultado.valores[k]), 'a ponte fecha em todo mês');
  const ct = ano.secoes.find((x) => x.chave === 'CT');
  const contaNoAno = Object.fromEntries(ct.grupos.flatMap((g) => g.contas.map((c) => [c.codigo, c.total])));
  const custeioDe = (natureza, filtro) => Mo.L.filter((l) => l.natureza === natureza && filtro(l)).reduce((s, l) => s + (l.ini ? Object.entries(porMesModelo(l.valor, l.ini, l.fim)).filter(([m]) => m <= '2026-10').reduce((a, [, v]) => a + v, 0) : l.valor), 0);
  assert.equal(contaNoAno.SEGURO_RURAL, custeioDe('CUSTEIO', (l) => !!l.ini && l.valor === 240000), 'o seguro: só a parte de fevereiro a outubro');
  assert.equal(contaNoAno.ARRENDAMENTO_PASTO, 5 * 210000);
  const naoAlocado = Mo.L.filter((l) => l.natureza === 'CUSTEIO' && l.data <= '2026-10-31').reduce((s, l) => {
    const comp = l.ini ? Object.entries(porMesModelo(l.valor, l.ini, l.fim)).filter(([m]) => m <= '2026-10').reduce((a, [, v]) => a + v, 0) : l.valor;
    // Os lançamentos rateados (o sal, o arrendamento, a vacina) têm a competência inteira no ano: o não alocado é o resto.
    return s + comp - Object.values(l.aloc).reduce((a, v) => a + v, 0);
  }, 0);
  assert.equal(ano.custeio_nao_alocado.total, naoAlocado, 'o custeio não alocado do ano');

  // 6. O fluxo de caixa com o saldo inicial: o realizado de cada mês = o caixa do modelo; o saldo no fim de outubro.
  const fluxo = j.ok('financeiro.fluxoCaixa', { agrupar: 'MES', de: '2025-11-01', ate: '2026-10-31' });
  assert.deepEqual(fluxo.periodos.map((p) => p.realizado.liquido), MESES.map((m) => mesModelo(Mo, m).caixa));
  assert.equal(fluxo.periodos[11].saldo_fim, 5000000 + MESES.reduce((s, m) => s + mesModelo(Mo, m).caixa, 0), 'o saldo de 31/10 = o inicial + o caixa do ano');
  const abertos = j.ok('financeiro.titulos', {});
  assert.deepEqual([abertos.total, abertos.totais.a_pagar, abertos.totais.a_receber], [0, 0, 0], 'tudo pago e recebido até hoje');
  // As parcelas em todos os estados: a baixa em parte (a paga e a que resta) e o desdobramento (duas) nascem da original; os
  // juros e o desconto ficam na parcela paga; o salário desfeito e pago de novo tem uma baixa só, a do dia 25.
  const parcelas = j.tabela('PARCELAS');
  assert.deepEqual(parcelas.filter((p) => p.parcela_origem_id).map((p) => [p.valor, p.status, p.data_vencimento]).sort(), [[1000000, 'LIQUIDADA', '2026-01-10'], [181250, 'LIQUIDADA', '2026-02-10'], [181250, 'LIQUIDADA', '2026-03-10'], [362500, 'CANCELADA', '2026-01-10']].sort());
  assert.deepEqual([parcelas.filter((p) => p.juros_multa === 3000).map((p) => p.valor_pago), parcelas.filter((p) => p.desconto === 1000).map((p) => p.valor_pago)], [[123000], [53000]]);
  assert.equal(parcelas.find((p) => p.financial_id === ev.salFev.fid).data_pagamento, '2026-03-25');

  // 7. O resultado de cada animal do lote vendido (e do que morreu), pela visão 3 do modelo.
  const ca = j.ok('financeiro.custosAnimal', { data: HOJE, busca: 'G' }).itens.filter((x) => lote.includes(x.brinco));
  assert.equal(ca.length, 10);
  const classe = (rot, c) => Mo.L.filter((l) => l.natureza === 'CUSTEIO' && l.classe === c).reduce((s, l) => s + (l.aloc[rot] || 0), 0);
  ca.forEach((x) => {
    const b = x.brinco;
    const aquisicao = Mo.L.filter((l) => l.natureza === 'AQUISICAO_ANIMAIS').reduce((s, l) => s + (l.aloc[b] || 0), 0);
    const sanitario = classe(b, 'SANITARIO');
    const alimentacao = classe(b, 'ALIMENTACAO');
    const receita = Mo.L.filter((l) => l.natureza === 'RECEITA_VENDA_ANIMAIS').reduce((s, l) => s + (l.aloc[b] || 0), 0);
    const despesas = Mo.L.filter((l) => l.natureza === 'DESPESA_VENDA').reduce((s, l) => s + (l.aloc[b] || 0), 0);
    const resultado = receita - despesas - aquisicao - sanitario - alimentacao;
    assert.deepEqual([b, x.situacao, x.aquisicao, x.sanitario, x.alimentacao, x.custeio, x.receitas, x.despesas_venda, x.resultado.valor],
      [b, b === 'G05' ? 'MORTO' : 'VENDIDO', vi[b] + ev.frete.aloc[b], 300, alimentacao, sanitario + alimentacao, receita, despesas, resultado], 'o garrote ' + b);
  });
  const g01 = ca.find((x) => x.brinco === 'G01');
  assert.equal(g01.aquisicao, 250000 + 9174, 'R$ 2.500,00 da compra + R$ 91,74 do frete (2.500 ÷ 27.250 de R$ 1.000,00)');
  assert.ok(g01.alimentacao > 7 * 9000 && g01.receitas === 430 * 1100, 'o sal e o arrendamento no custo; a receita pelo peso da venda');
  // A soma do lote fecha com a venda: receita alocada = bruto; comissão alocada = comissão (nenhum centavo criado ou perdido).
  assert.deepEqual([ca.reduce((s, x) => s + x.receitas, 0), ca.reduce((s, x) => s + x.despesas_venda, 0)], [bruto, comissao]);

  // 8. O patrimônio mensal (estimado pela tabela e o custo ao lado), pelo modelo: as vacas por arroba (450,0 kg × 50% ÷ 15 ×
  // R$ 280,00 = R$ 4.200,00) e o lote por kg vivo com o peso da compra (vencido depois de 180 dias, estimado), R$ 10,50 até
  // fevereiro e R$ 11,00 a partir de março.
  const pat = j.ok('financeiro.patrimonio', { serie_meses: 12 });
  pat.serie.forEach((x) => {
    const D = x.data;
    const preco = D >= '2026-03-01' ? 1100 : 1050;
    const valor = vacas.filter((b) => Mo.presente(b, D)).length * 420000 + lote.filter((b) => Mo.presente(b, D)).reduce((s, b) => s + pesoCompra[b] * preco, 0);
    assert.deepEqual([x.mes, x.valor, x.cabecas, x.pct], [x.mes, valor, vacas.length + lote.filter((b) => Mo.presente(b, D)).length, 100], 'o patrimônio de ' + x.mes);
  });
  ['2025-12-31', '2026-05-31', '2026-10-31'].forEach((D) => {
    const p = j.ok('financeiro.patrimonio', { data: D, serie_meses: 0 });
    assert.deepEqual([p.custo.valor, p.custo.rotulo, p.estimado.rotulo], [termosModelo(Mo, D).custo_rebanho_ativo, 'custo', 'estimado'], 'o custo do rebanho ativo ao lado do estimado em ' + D);
  });

  // 9. O fechamento no histórico e a integridade sem erro.
  const per = j.ok('financeiro.periodos', {});
  assert.equal(per.fechado_ate, '2026-08-31');
  assert.deepEqual(per.historico.map((h) => [h.acao, h.justificativa]), [['FECHOU', 'Conferido com o extrato de agosto']]);
  const integ = j.ok('sistema.integridade', {});
  assert.equal(integ.ok, true, JSON.stringify(integ.achados.filter((a) => a.severidade === 'ERRO').slice(0, 3)));
  assert.deepEqual(integ.achados.filter((a) => a.checagem === 'BASE_RATEIO'), [], 'nenhum rateio desatualizado');
});
