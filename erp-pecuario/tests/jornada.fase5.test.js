'use strict';
/**
 * Jornada de um ano da Fase 5 (Visão geral e relatórios), só pela função pública api() (e setup() do editor), com o relógio
 * andando como na fazenda: setup → cadastros (três pastos, o preço de referência, o saldo inicial do caixa) → o rebanho do marco
 * zero (20 vacas e o touro na Sede, 10 novilhas na Recria, com peso e valor de abertura) → um ano: a compra de 8 garrotes (paga
 * no mês seguinte), o salário de cada mês (pago no dia), 6 partos, duas pesagens do rebanho inteiro, as novilhas para a
 * Maternidade, a morte de um garrote, a venda de 4 garrotes por kg vivo (recebida no mês seguinte) e:
 *  - a CORREÇÃO da venda (o preço conferido, um mês depois, antes do recebimento);
 *  - o FATO RETROATIVO: a compra de 3 novilhas em março, só lançada em setembro (paga em março).
 *
 * No fim de CADA mês (o relógio no dia 1º do seguinte), o mês inteiro conferido em todas as visões (fonte única, CONTRATOS,
 * seções 51 e 71 a 75): a Visão geral (dashboard.obter) × a tela do rebanho (inventario.posicao, pasto.listar) × as telas do
 * Financeiro (financeiro.resultado, financeiro.fluxoCaixa, financeiro.patrimonio, financeiro.custosAnimal) × os relatórios
 * (inventário, pastos, movimentações, nascimentos, compras, vendas, mortalidade, fluxo financeiro, patrimônio e custos por
 * animal), e as contagens, os fluxos e o caixa contra um modelo independente que o próprio teste anota. Depois da correção e do
 * fato retroativo, TODOS os meses passados de novo: os que o fato muda mudam em todas as visões juntas (e pelo modelo); os de
 * antes ficam exatamente como foram vistos no fim deles (viagem no tempo, CONTRATOS, seção 46). No fim, as séries do ano (G1,
 * G6, G7, G8) mês a mês e a integridade sem erro.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { createGas } = require('./harness');

const js = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const D0 = '2025-11-01';
const USUARIO = 'dono@gmail.com';
const MESES = ['2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10'];
const MS_DIA = 86400000;
const somaDias = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * MS_DIA).toISOString().slice(0, 10);
const proxMes = (m) => { const [y, mo] = m.split('-').map(Number); return mo === 12 ? (y + 1) + '-01' : y + '-' + String(mo + 1).padStart(2, '0'); };
const fimMes = (m) => somaDias(proxMes(m) + '-01', -1);
const SALDO_INICIAL = 5000000;
const SALARIO = 300000;

function montar() {
  const gas = createGas({ order: 'reverse' });
  const G = gas.G;
  let n = 0;
  const j = {
    gas, G,
    props: () => Object.fromEntries(gas.props.script._data),
    banco: () => j.props().SPREADSHEET_ID,
    dia: null,
    hoje: (d) => { j.dia = d; gas.clock.now = Date.parse(d + 'T15:00:00.000Z'); },
    api: (rota, dados, extra) => js(gas.exec(() => G.api(Object.assign({ rota, dados: dados || {} }, extra || {})))),
    cmd: (rota, dados, extra) => {
      const r = j.api(rota, dados, Object.assign({ idempotencyKey: 'j5-' + (++n) }, extra || {}));
      assert.equal(r.ok, true, rota + ' ' + ((dados && dados.tipo) || '') + ': ' + JSON.stringify(r.error));
      return r.data;
    },
    ok: (rota, dados) => {
      const r = j.api(rota, dados);
      assert.equal(r.ok, true, rota + ' ' + JSON.stringify(dados) + ': ' + JSON.stringify(r.error));
      return r.data;
    },
    tabela: (aba) => js(gas.exec(() => G.Database.abrir(j.banco(), { primitiva: j.props().IO_PRIMITIVE }).ler([aba])[aba].registros)),
  };
  return j;
}

// ------------------------------------------------------------------ o modelo independente ----
/** O rebanho e o caixa anotados pelo teste (nada do sistema): cada animal com a entrada, a saída e os pastos; cada pagamento. */
function modelo() {
  const animais = {};
  const caixa = [];
  const fluxos = [];
  const M = {
    animais, caixa, fluxos,
    entra: (rot, data, sexo, pasto, tipo, valor) => { animais[rot] = { sexo, entrada: data, saida: null, pastos: [[data, pasto]] }; if (tipo) fluxos.push({ tipo, data, rot, valor: valor || 0 }); },
    sai: (rot, data, tipo, valor) => { animais[rot].saida = data; fluxos.push({ tipo, data, rot, valor: valor || 0 }); },
    muda: (rot, data, pasto) => { animais[rot].pastos.push([data, pasto]); },
    paga: (data, valor, sentido) => caixa.push({ data, valor, sentido }),
    saldoEm: (D) => SALDO_INICIAL + caixa.filter((p) => p.data <= D).reduce((s, p) => s + (p.sentido === 'E' ? p.valor : -p.valor), 0),
    presentes: (D) => Object.keys(animais).filter((r) => animais[r].entrada <= D && !(animais[r].saida && animais[r].saida <= D)),
    pastoEm: (rot, D) => animais[rot].pastos.filter(([d]) => d <= D).slice(-1)[0][1],
    /** O que o modelo diz do mês m (até Df): cabeças e sexo em Df, cabeças por pasto, os fluxos do mês e o caixa. */
    mes: (m) => {
      const Di = m === MESES[0] ? D0 : m + '-01';
      const Df = fimMes(m);
      const pres = M.presentes(Df);
      const porPasto = {};
      pres.forEach((r) => { const p = M.pastoEm(r, Df); porPasto[p] = (porPasto[p] || 0) + 1; });
      const doMes = (tipo) => fluxos.filter((f) => f.tipo === tipo && f.data >= Di && f.data <= Df);
      const somaV = (l) => l.reduce((s, f) => s + f.valor, 0);
      const pagos = caixa.filter((p) => p.data >= Di && p.data <= Df);
      const ate = caixa.filter((p) => p.data <= Df);
      return {
        Di, Df,
        cabecas: pres.length, M: pres.filter((r) => animais[r].sexo === 'M').length, F: pres.filter((r) => animais[r].sexo === 'F').length, porPasto,
        anterior: M.presentes(somaDias(Di, -1)).length,
        nascimentos: doMes('N').length, compras: doMes('C').length, valor_compras: somaV(doMes('C')), vendas: doMes('V').length, valor_vendas: somaV(doMes('V')), mortes: doMes('M').length,
        entradas: pagos.filter((p) => p.sentido === 'E').reduce((s, p) => s + p.valor, 0), saidas: pagos.filter((p) => p.sentido === 'S').reduce((s, p) => s + p.valor, 0),
        saldo: SALDO_INICIAL + ate.reduce((s, p) => s + (p.sentido === 'E' ? p.valor : -p.valor), 0),
      };
    },
  };
  return M;
}

// ------------------------------------------------------------------ o mês em todas as visões ----
const v = (item) => item.valor;
const tot = (r) => Object.fromEntries(r.totais.map((t) => [t.id, t.valor]));
/**
 * O mês m em todas as visões, hoje: o painel × a tela do rebanho × as telas do Financeiro × os relatórios, e o modelo. Devolve o
 * retrato do mês (os números que o painel mostra), para a viagem no tempo.
 */
function conferirMes(j, Mo, m, pasto, onde) {
  const e = Mo.mes(m);
  const rot = m + ' (' + onde + ')';
  const d = j.ok('dashboard.obter', { data_inicio: e.Di, data_fim: e.Df });
  // O modelo: as contagens em Df e os fluxos do mês.
  assert.deepEqual([v(d.itens.cabecas), v(d.itens.machos), v(d.itens.femeas)], [e.cabecas, e.M, e.F], rot + ': cabeças, machos e fêmeas × modelo');
  assert.deepEqual([v(d.itens.nascimentos), v(d.itens.compras), d.itens.compras.reais.valor, v(d.itens.vendas), d.itens.vendas.reais.valor, v(d.itens.mortes)],
    [e.nascimentos, e.compras, e.compras ? e.valor_compras : 0, e.vendas, e.vendas ? e.valor_vendas : 0, e.mortes], rot + ': fluxos do mês × modelo (zero é informação)');
  // A tela do rebanho: a posição em Df e os pastos.
  const pos = j.ok('inventario.posicao', { data: e.Df });
  assert.deepEqual([pos.cabecas, pos.por_sexo.M, pos.por_sexo.F, pos.ua.valor, pos.peso_medio.valor, pos.peso_vivo_total.valor], [v(d.itens.cabecas), v(d.itens.machos), v(d.itens.femeas), v(d.itens.ua), v(d.itens.peso_medio), v(d.itens.peso_vivo_total)], rot + ': painel × Rebanho (posição)');
  assert.deepEqual(v(d.itens.por_categoria), pos.por_categoria, rot + ': por categoria × Rebanho');
  const pastos = j.ok('pasto.listar', { data: e.Df }).filter((p) => p.cabecas);
  assert.deepEqual(v(d.itens.por_pasto).map((p) => [p.pasture_id, p.cabecas]), pastos.map((p) => [p.pasture_id, p.cabecas]), rot + ': por pasto × Pastos');
  assert.deepEqual(Object.fromEntries(pastos.map((p) => [p.pasture_id, p.cabecas])), Object.fromEntries(Object.entries(e.porPasto).map(([nome, c]) => [pasto[nome], c])), rot + ': por pasto × modelo');
  // As telas do Financeiro.
  const pat = j.ok('financeiro.patrimonio', { data: e.Df });
  assert.deepEqual([v(d.itens.valor_estimado), d.itens.valor_estimado.cobertura], [pat.estimado.valor, pat.cobertura], rot + ': valor estimado × Financeiro: patrimônio');
  const res = j.ok('financeiro.resultado', { de: e.Di, ate: e.Df });
  const sec = Object.fromEntries(res.secoes.map((x) => [x.chave, x]));
  assert.deepEqual([v(d.itens.receita_vendas), v(d.itens.custos_operacionais), v(d.itens.resultado), d.itens.resultado.caixa_liquido.valor], [sec.RV.total, sec.CT.total + sec.DV.total, res.resultado.total, res.caixa.periodo.liquido], rot + ': resultado × Financeiro: resultado');
  assert.deepEqual([res.caixa.periodo.entradas, res.caixa.periodo.saidas], [e.entradas, e.saidas], rot + ': caixa do mês × modelo');
  assert.equal(res.identidade.fecha, true, rot + ': a identidade das três visões fecha');
  const fc = j.ok('financeiro.fluxoCaixa', { de: e.Di, ate: e.Df });
  const saldoFim = fc.periodos[fc.periodos.length - 1].saldo_fim;
  assert.deepEqual([fc.realizado.entradas, fc.realizado.saidas, saldoFim, fc.saldo.valor], [e.entradas, e.saidas, e.saldo, Mo.saldoEm(j.dia)], rot + ': Financeiro: caixa × modelo (o saldo no fim do mês, desde o saldo inicial; e o de hoje)');
  const ca = j.ok('financeiro.custosAnimal', { de: e.Di, data: e.Df });
  // Os relatórios: cada total é o da tela de onde vem.
  const rel = (id, filtros) => j.ok('relatorio.obter', { id, filtros, pagina: 1, tamanho: 1000 });
  const inv = rel('inventario', { data: e.Df });
  assert.deepEqual([inv.n_linhas, tot(inv).cabecas, tot(inv).ua], [pos.cabecas, pos.cabecas, pos.ua.valor], rot + ': relatório Inventário × Rebanho');
  const pr = rel('pastos', { data: e.Df });
  assert.deepEqual([tot(pr).cabecas, tot(pr).machos, tot(pr).femeas], [pos.cabecas, pos.por_sexo.M, pos.por_sexo.F], rot + ': relatório Inventário por pasto × Rebanho');
  assert.deepEqual(pr.linhas.filter((l) => l.valores.cabecas).map((l) => [l.valores.pasto, l.valores.cabecas]), pastos.map((p) => [p.nome, p.cabecas]), rot + ': relatório Inventário por pasto × Pastos');
  const P = { data_inicio: e.Di, data_fim: e.Df };
  assert.equal(tot(rel('movimentacoes', P)).saldo, e.cabecas - e.anterior, rot + ': relatório Movimentações: o saldo = cabeças em Df − na véspera de Di');
  assert.equal(tot(rel('nascimentos', P)).nascidos_vivos, v(d.itens.nascimentos), rot + ': relatório Nascimentos × painel');
  const cp = tot(rel('compras', P));
  assert.deepEqual([cp.cabecas, cp.valor_animais], [v(d.itens.compras), d.itens.compras.reais.valor], rot + ': relatório Compras × painel');
  const vd = tot(rel('vendas', P));
  assert.deepEqual([vd.cabecas, vd.receita], [v(d.itens.vendas), d.itens.vendas.reais.valor], rot + ': relatório Vendas × painel');
  assert.equal(tot(rel('mortalidade', P)).mortes, v(d.itens.mortes), rot + ': relatório Mortalidade × painel');
  const ff = tot(rel('fluxo_financeiro', P));
  assert.deepEqual([ff.recebido, ff.pago, ff.saldo], [fc.realizado.entradas, fc.realizado.saidas, saldoFim], rot + ': relatório Fluxo financeiro × Financeiro: caixa');
  const pt = tot(rel('patrimonio', { data: e.Df }));
  assert.deepEqual([pt.cabecas, pt.estimado], [pos.cabecas, pat.estimado.valor], rot + ': relatório Patrimônio × Financeiro: patrimônio');
  const cu = tot(rel('custos_animal', P));
  assert.deepEqual([cu.animais, cu.receitas, cu.custeio], [ca.totais.animais, ca.totais.receitas, ca.totais.custeio], rot + ': relatório Custos por animal × Financeiro: custos');
  // Uma página do painel em Df com o período inteiro: o G1 do mês = as cabeças de Df.
  return {
    cabecas: v(d.itens.cabecas), femeas: v(d.itens.femeas), estimado: v(d.itens.valor_estimado), nascimentos: v(d.itens.nascimentos), compras: [v(d.itens.compras), d.itens.compras.reais.valor],
    vendas: [v(d.itens.vendas), d.itens.vendas.reais.valor], mortes: v(d.itens.mortes), receita: v(d.itens.receita_vendas), custos: v(d.itens.custos_operacionais), resultado: v(d.itens.resultado),
    caixa: d.itens.resultado.caixa_liquido.valor, saldo: saldoFim,
  };
}

test('jornada da Fase 5 pela API: um ano, mês a mês, a Visão geral × a tela do rebanho × as telas do Financeiro × os relatórios (fonte única) e um modelo independente; a correção da venda e a compra retroativa mudam os meses certos em todas as visões juntas e os de antes ficam como foram vistos; as séries do ano conferidas; integridade sem erro', () => {
  const j = montar();
  const { G } = j;
  const Mo = modelo();
  const id = {};
  const retrato = {};
  const verMes = (m, onde) => { const r = conferirMes(j, Mo, m, pasto, onde); return r; };

  // 1. Setup e cadastros no marco zero.
  j.hoje(D0);
  const rel = js(j.gas.exec(() => G.setup()));
  assert.equal(rel.integridade.ok, true);
  const prop = j.cmd('propriedade.salvar', { campos: { nome: 'Fazenda Boa Esperança', area_total_ha: 240 } });
  const pasto = {};
  ['Sede', 'Recria', 'Maternidade'].forEach((nome) => { pasto[nome] = j.cmd('pasto.salvar', { campos: { property_id: prop.property_id, nome, area_hectares: 60, posse: 'PROPRIO' } }).pasture_id; });
  j.cmd('config.salvar', { valores: { data_marco_zero: D0, propriedade_padrao_id: prop.property_id, caixa_saldo_inicial: String(SALDO_INICIAL / 100), caixa_saldo_inicial_data: D0 } });
  const parceiro = (nome, tipos) => j.cmd('parceiro.salvar', { campos: { nome, tipos } }).partner_id;
  const leilao = parceiro('Leilão do Vale', ['FORNECEDOR']);
  const vizinho = parceiro('Sítio do Vizinho', ['FORNECEDOR']);
  const frig = parceiro('Recriador da Serra', ['COMPRADOR']);
  j.cmd('preco.salvar', { campos: { escopo: 'GERAL', base: 'KG_VIVO', valor: 1050, vigencia_inicio: D0, fonte: 'Cotação do boi magro' } });
  const conta = (codigo) => j.tabela('PLANO_CONTAS').find((c) => c.codigo === codigo).conta_id;

  // 2. O rebanho do marco zero.
  const bicho = (brinco, sexo, nasc, pastoNome, peso, extra) => Object.assign({ brinco, sexo, data_nascimento: nasc, data_nascimento_confianca: 'ESTIMADA', pasto_destino_id: pasto[pastoNome], origem: 'DESCONHECIDA', peso, metodo_pesagem: 'BALANCA', valor_abertura: peso * 1000 }, extra || {});
  const vacas = Array.from({ length: 20 }, (_, i) => 'V' + String(i + 1).padStart(2, '0'));
  const novilhas = Array.from({ length: 10 }, (_, i) => 'N' + String(i + 1).padStart(2, '0'));
  const ini = j.cmd('evento.registrar', { tipo: 'ENTRADA_INICIAL', campos: {}, animais: [].concat(
    vacas.map((b, i) => bicho(b, 'F', '2019-0' + (1 + (i % 9)) + '-10', 'Sede', 440 + i, { partos_previos: 2 })),
    [bicho('T01', 'M', '2018-05-01', 'Sede', 820, { reprodutor: true, castrado: false })],
    novilhas.map((b, i) => bicho(b, 'F', '2024-0' + (1 + (i % 9)) + '-15', 'Recria', 280 + 2 * i, { partos_previos: 0 }))) });
  ini.animais.forEach((a) => { id[a.brinco] = a.animal_id; });
  // Cada peso individual registrado (a entrada, a compra, o nascimento, a pesagem): o G5 do mês é a média deles, com o n.
  const pesos = {};
  const pesagens = [];
  const pesou = (rot, data, peso) => { pesos[rot] = [data, peso]; pesagens.push({ data, peso }); };
  vacas.forEach((b, i) => { pesou(b, D0, 440 + i); });
  novilhas.forEach((b, i) => { pesou(b, D0, 280 + 2 * i); });
  pesou('T01', D0, 820);
  vacas.concat(novilhas).forEach((b) => Mo.entra(b, D0, 'F', vacas.includes(b) ? 'Sede' : 'Recria'));
  Mo.entra('T01', D0, 'M', 'Sede');

  // 3. O ano. A agenda: [dia, ação]; no fim de cada mês, o mês inteiro em todas as visões.
  const agenda = [];
  const em = (d, fn) => agenda.push({ d, fn });
  const garrotes = Array.from({ length: 8 }, (_, i) => 'G' + String(i + 1).padStart(2, '0'));
  const ev = {};
  const parcelaDe = (eventId) => {
    const fins = j.tabela('FINANCEIRO').filter((f) => f.event_id === eventId).map((f) => f.financial_id);
    const ps = j.tabela('PARCELAS').filter((p) => fins.includes(p.financial_id) && p.status === 'ABERTA');
    assert.equal(ps.length, 1, 'uma parcela em aberto do evento');
    return ps[0];
  };
  // Salário do mês, pago no dia 5.
  MESES.forEach((m) => em(m + '-05', () => {
    j.cmd('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: m + '-05', conta_id: conta('MAO_DE_OBRA'), valor: SALARIO, descricao: 'Salário do vaqueiro (' + m + ')' }, parcelas: [{ data_vencimento: m + '-05', pago_em: m + '-05' }] });
    Mo.paga(m + '-05', SALARIO, 'S');
  }));
  em('2025-11-10', () => {
    const r = j.cmd('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2025-11-10', partner_id: leilao, pasto_destino_id: pasto.Recria, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', preco_unitario: 250000, valor_animais: 2000000 },
      animais: garrotes.map((b, i) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 12, peso: 250 + 5 * i, metodo_pesagem: 'BALANCA' })), parcelas: [{ data_vencimento: '2025-12-10' }] });
    ev.compra = r.event_id;
    r.animais.forEach((a) => { id[a.brinco] = a.animal_id; Mo.entra(a.brinco, '2025-11-10', 'M', 'Recria', 'C', 250000); pesou(a.brinco, '2025-11-10', 250 + 5 * garrotes.indexOf(a.brinco)); });
  });
  em('2025-12-10', () => {
    j.cmd('parcela.baixar', { parcela_id: parcelaDe(ev.compra).parcela_id, data_pagamento: '2025-12-10', forma_pagamento: 'PIX' });
    Mo.paga('2025-12-10', 2000000, 'S');
  });
  // Os partos: as crias nascem no pasto da mãe (a Sede).
  [['V01', '2026-01-10', 'M'], ['V02', '2026-01-25', 'F'], ['V03', '2026-02-08', 'M'], ['V04', '2026-03-02', 'F'], ['V05', '2026-03-18', 'M'], ['V06', '2026-05-03', 'F']].forEach(([mae, data, sexo]) => em(data, () => {
    const r = j.cmd('evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: data }, animais: [{ animal_id: id[mae] }], crias: [{ situacao_nascimento: 'VIVO', sexo, peso: 32, metodo_pesagem: 'BALANCA' }] });
    const cria = r.animais.find((a) => a.animal_id !== id[mae]);
    id['cria-' + mae] = cria.animal_id;
    Mo.entra('cria-' + mae, data, sexo, 'Sede', 'N');
    pesou('cria-' + mae, data, 32);
  }));
  // As pesagens do rebanho inteiro (a média do mês no G5, a UA e o patrimônio pelo peso).
  // O peso de cada um sobe pelo ganho do dia desde a última pesagem (0,4 kg/dia; a cria, 0,8 kg/dia): plausível para o servidor.
  const pesar = (data) => em(data, () => {
    const pres = Mo.presentes(data);
    const novo = (r) => { const [d, p] = pesos[r]; const dias = Math.round((Date.parse(data) - Date.parse(d)) / MS_DIA); return Math.round(p + dias * (r.startsWith('cria') ? 0.8 : 0.4)); };
    const lista = pres.map((r) => ({ animal_id: id[r], peso: novo(r) }));
    j.cmd('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: data, tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: lista });
    pres.forEach((r, i) => { pesou(r, data, lista[i].peso); });
  });
  pesar('2026-02-15');
  em('2026-03-05', () => {
    j.cmd('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-03-05', pasto_origem_id: pasto.Recria, pasto_destino_id: pasto.Maternidade }, animais: novilhas.map((b) => ({ animal_id: id[b] })) });
    novilhas.forEach((b) => Mo.muda(b, '2026-03-05', 'Maternidade'));
  });
  em('2026-04-12', () => {
    j.cmd('evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-04-12', causa: 'DOENCA' }, animais: [{ animal_id: id.G08 }] });
    Mo.sai('G08', '2026-04-12', 'M');
  });
  const vendidos = ['G01', 'G02', 'G03', 'G04'];
  const pesosVenda = [380, 385, 390, 395];
  const kg = pesosVenda.reduce((s, x) => s + x, 0);
  const venda = (preco) => ({ tipo: 'VENDA', campos: { event_date: '2026-06-10', partner_id: frig, finalidade: 'RECRIA_ENGORDA', modalidade: 'KG_VIVO', preco_unitario: preco, valor_bruto: kg * preco },
    animais: vendidos.map((b, i) => ({ animal_id: id[b], peso: pesosVenda[i] })), parcelas: [{ data_vencimento: '2026-07-10' }] });
  // A parte de cada animal na receita da venda: pelo peso, os centavos que sobram pelo maior resto (a regra do rateio).
  const partesVenda = (bruto) => {
    const q = pesosVenda.map((p) => ({ v: Math.floor((bruto * p) / kg), r: (bruto * p) % kg }));
    let sobra = bruto - q.reduce((s, x) => s + x.v, 0);
    q.map((x, i) => i).sort((a, b) => q[b].r - q[a].r || pesosVenda[b] - pesosVenda[a] || a - b).forEach((i) => { if (sobra > 0) { q[i].v += 1; sobra -= 1; } });
    return q.map((x) => x.v);
  };
  em('2026-06-10', () => {
    ev.venda = j.cmd('evento.registrar', venda(1200)).event_id;
    const partes = partesVenda(kg * 1200);
    vendidos.forEach((b, i) => { Mo.sai(b, '2026-06-10', 'V', partes[i]); pesou(b, '2026-06-10', pesosVenda[i]); });
  });
  pesar('2026-08-20');
  agenda.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));

  // O correr do ano: cada ação no seu dia; no dia 1º de cada mês, o mês que acabou em todas as visões.
  const correcao = '2026-07-05';
  const retroativo = '2026-09-15';
  let k = 0;
  MESES.forEach((m) => {
    while (k < agenda.length && agenda[k].d <= fimMes(m)) {
      if (agenda[k].d >= correcao && !ev.corrigida) corrigir();
      if (agenda[k].d >= retroativo && !ev.retro) retro();
      j.hoje(agenda[k].d);
      agenda[k].fn();
      k++;
    }
    if (fimMes(m) >= correcao && !ev.corrigida) corrigir();
    if (fimMes(m) >= retroativo && !ev.retro) retro();
    j.hoje(proxMes(m) + '-01');
    retrato[m] = verMes(m, 'fim do mês');
  });

  // A correção da venda (o preço era R$ 12,50/kg), um mês depois; depois, o recebimento pelo valor certo. Todos os meses de novo.
  function corrigir() {
    j.hoje(correcao);
    const novo = j.cmd('evento.corrigir', Object.assign(venda(1250), { event_id: ev.venda, justificativa: 'Preço conferido com o recriador' }));
    ev.corrigida = novo.event_id;
    const partes = partesVenda(kg * 1250);
    Mo.fluxos.filter((f) => f.tipo === 'V').forEach((f, i) => { f.valor = partes[i]; });
    em('2026-07-10', () => {
      j.cmd('parcela.baixar', { parcela_id: parcelaDe(ev.corrigida).parcela_id, data_pagamento: '2026-07-10', forma_pagamento: 'PIX' });
      Mo.paga('2026-07-10', kg * 1250, 'E');
    });
    agenda.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    const antes = Object.assign({}, retrato);
    MESES.filter((m) => fimMes(m) < correcao).forEach((m) => {
      const r = verMes(m, 'depois da correção');
      if (m === '2026-06') {
        assert.deepEqual(r.vendas, [4, kg * 1250], 'junho: a venda pelo preço corrigido, no painel e (conferido acima) no relatório e no Financeiro');
        assert.equal(r.receita - antes[m].receita, kg * 50, 'junho: a receita sobe a diferença do preço');
        assert.deepEqual([r.cabecas, r.mortes, r.caixa], [antes[m].cabecas, antes[m].mortes, antes[m].caixa], 'junho: o rebanho e o caixa não mudam (o recebimento é em julho)');
      } else assert.deepEqual(r, antes[m], m + ': a correção de junho não muda o mês (viagem no tempo)');
      retrato[m] = r;
    });
  }
  // O fato retroativo: a compra de 3 novilhas em 20/03, paga no dia, só lançada em setembro. Todos os meses de novo.
  function retro() {
    j.hoje(retroativo);
    const r = j.cmd('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2026-03-20', partner_id: vizinho, pasto_destino_id: pasto.Recria, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', preco_unitario: 200000, valor_animais: 600000 },
      animais: ['R1', 'R2', 'R3'].map((b, i) => ({ brinco: b, sexo: 'F', castrado: false, reprodutor: false, idade_meses: 14, peso: 260 + i, metodo_pesagem: 'BALANCA' })), parcelas: [{ data_vencimento: '2026-03-20' }] }, { avisosAceitos: ['DATA_RETROATIVA', 'DATA_ANTIGA'] });
    r.animais.forEach((a, i) => { id[a.brinco] = a.animal_id; Mo.entra(a.brinco, '2026-03-20', 'F', 'Recria', 'C', 200000); pesou(a.brinco, '2026-03-20', 260 + i); });
    j.cmd('parcela.baixar', { parcela_id: parcelaDe(r.event_id).parcela_id, data_pagamento: '2026-03-20', forma_pagamento: 'PIX' });
    Mo.paga('2026-03-20', 600000, 'S');
    ev.retro = r.event_id;
    const antes = Object.assign({}, retrato);
    MESES.filter((m) => fimMes(m) < retroativo).forEach((m) => {
      const x = verMes(m, 'depois da compra retroativa');
      if (m < '2026-03') assert.deepEqual(x, antes[m], m + ': antes de março, nada muda (viagem no tempo)');
      else {
        assert.deepEqual([x.cabecas - antes[m].cabecas, x.femeas - antes[m].femeas], [3, 3], m + ': as 3 novilhas no rebanho de março em diante, em todas as visões');
        assert.equal(x.saldo - antes[m].saldo, -600000, m + ': o saldo do caixa desde março tem o pagamento');
        if (m === '2026-03') assert.deepEqual([x.compras, x.caixa - antes[m].caixa], [[3, 600000], -600000], 'março: a compra e o pagamento no mês');
        else assert.deepEqual([x.compras, x.caixa], [antes[m].compras, antes[m].caixa], m + ': os fluxos e o caixa do mês não mudam');
      }
      retrato[m] = x;
    });
  }
  assert.ok(ev.corrigida && ev.retro, 'a correção e o fato retroativo aconteceram no meio do ano');

  // 4. O ano inteiro no painel: as séries mês a mês = o modelo e os retratos de cada mês (a mesma fonte).
  j.hoje('2026-11-13');
  const ano = j.ok('dashboard.obter', { data_inicio: D0, data_fim: '2026-10-31' });
  assert.deepEqual(ano.series.rebanho.pontos.map((p) => [p.mes, p.valor]), MESES.map((m) => [m, Mo.mes(m).cabecas]), 'G1: as cabeças de cada fim de mês × modelo');
  assert.deepEqual(ano.series.rebanho.pontos.map((p) => p.valor), MESES.map((m) => retrato[m].cabecas), 'G1 × o painel de cada mês');
  assert.deepEqual(ano.series.nascimentos_mortes.pontos.map((p) => [p.mes, p.nascimentos, p.mortes]), MESES.map((m) => [m, Mo.mes(m).nascimentos, Mo.mes(m).mortes]), 'G6 × modelo');
  assert.deepEqual(ano.series.compras_vendas.pontos.map((p) => [p.compras, p.valor_compras, p.vendas, p.valor_vendas]), MESES.map((m) => [retrato[m].compras[0], retrato[m].compras[1], retrato[m].vendas[0], retrato[m].vendas[1]]), 'G7 × o painel de cada mês');
  assert.deepEqual(ano.series.receitas_custos.pontos.map((p) => p.custos), MESES.map((m) => retrato[m].custos), 'G8 (custos) × o painel de cada mês');
  assert.deepEqual(ano.series.valor_estimado.pontos.map((p) => p.valor), MESES.map((m) => retrato[m].estimado), 'G9 × o painel de cada mês');
  // G5: a média dos pesos individuais de cada mês com o n; abaixo do n mínimo (5), null com o motivo — nunca zero.
  const g5 = MESES.map((m) => {
    const doMes = pesagens.filter((x) => x.data.slice(0, 7) === m);
    const media = doMes.length ? doMes.reduce((s, x) => s + x.peso, 0) / doMes.length : null;
    return [m, doMes.length, doMes.length >= ano.series.peso.n_minimo ? media : null];
  });
  assert.deepEqual(ano.series.peso.pontos.map((p) => [p.mes, p.n, p.valor === null ? null : 'valor', p.valor === null ? p.motivo : null]), g5.map(([m, n, media]) => [m, n, media === null ? null : 'valor', media === null ? 'DADOS_INSUFICIENTES' : null]), 'G5: o n de cada mês × modelo; null com o motivo abaixo do mínimo');
  ano.series.peso.pontos.forEach((p, i) => { if (p.valor !== null) assert.ok(Math.abs(p.valor - g5[i][2]) < 0.06, p.mes + ': a média ' + p.valor + ' × modelo ' + g5[i][2]); });
  assert.deepEqual(g5.filter((x) => x[2] !== null).map((x) => x[0]), ['2025-11', '2026-02', '2026-03', '2026-08'], 'os meses com a média: a entrada e a compra, as duas pesagens e março (dois partos e a compra retroativa: 5 pesos)');
  // O resultado do ano = a soma dos meses (a competência não se perde entre os meses) e o caixa do ano = o modelo.
  const soma = (k) => MESES.reduce((s, m) => s + retrato[m][k], 0);
  assert.deepEqual([v(ano.itens.resultado), v(ano.itens.custos_operacionais), ano.itens.resultado.caixa_liquido.valor], [soma('resultado'), soma('custos'), soma('caixa')], 'o ano = a soma dos meses');
  assert.equal(soma('caixa'), Mo.mes('2026-10').saldo - SALDO_INICIAL, 'o caixa do ano × modelo');
  const integ = js(j.gas.exec(() => G.UnitOfWork.read(G.Api.contexto({ usuario: USUARIO }), { rota: 'teste.integridade', reads: G.FinancialService.leituras(), acessoCru: true, tratador: (tx) => ({ proj: G.Timeline.conferir(tx), fin: G.FinancialService.conferir(tx) }) }).dados));
  assert.deepEqual(integ, { proj: [], fin: [] }, 'projeção = reconstrução e as invariantes do financeiro no fim do ano');
  assert.equal(j.ok('sistema.integridade', {}).ok, true, 'integridade sem erro');
});
