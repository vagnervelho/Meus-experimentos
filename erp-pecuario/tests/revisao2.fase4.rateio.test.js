'use strict';
/**
 * Fase 4, conserto da revisão (rodada 2; CONTRATOS, seção 65): os achados do rateio e do custo por animal — o rateio por dias de
 * permanência de quem saiu e voltou ao rebanho (a parte de cada passagem), a lista dos lançamentos e o custo sanitário numa data
 * passada (a regra única do alocado em D), o re-rateio pelo valor digitado da compra que deixa um animal de fora, o motivo da base
 * zero com '. ' no nome, o arrendamento pela correção num pasto próprio. Cada teste é o caminho do achado, escrito antes do
 * conserto, pela api(), com a integridade, a projeção e a identidade das três visões conferidas depois de cada comando.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const g = (b, v) => Object.assign({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20 }, v ? { valor_individual: v } : {});
const custos = (s, data, extra) => s.consulta('financeiro.custosAnimal', Object.assign({ data, situacao: 'TODOS' }, extra || {}));
const passagensDe = (r, id) => r.itens.filter((x) => x.animal_id === id).sort((a, b) => (a.entrada.data < b.entrada.data ? -1 : 1));

// ------------------------------------------------------------------ achados 1 e 2 ----
/** A1 e A2 comprados no Pasto B (arrendado) em 01/05/2027; A1 vendido em 10/06 e de volta ao rebanho em 20/06 no Pasto A. */
function recompra(volta) {
  const s = C.montar('2027-05-01');
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz, area_hectares: 20 }, justificativa: 'Arrendado' });
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigo', tipos: 'COMPRADOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-05-01', partner_id: forn, pasto_destino_id: S.PASTOS.B, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 600000 },
    animais: [g('A1'), g('A2')], parcelas: [{ data_vencimento: '2027-05-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.hoje('2027-06-10');
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-10', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 400000 },
    animais: [{ animal_id: id.A1 }], parcelas: [{ data_vencimento: '2027-06-10' }] });
  s.hoje('2027-06-14');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 60000, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2027-06-01', competencia_fim: '2027-06-30', descricao: 'Arrendamento junho' }, parcelas: [{ data_vencimento: '2027-06-05', pago_em: '2027-06-05' }] });
  const F = s.finDo(l.event_id)[0].financial_id;
  // O rateio de 15/06, antes da volta de A1.
  s.hoje('2027-06-15');
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-06-15', financial_id: F } });
  s.hoje('2027-06-20');
  if (volta === 'COMPRA') {
    s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-06-20', partner_id: comp, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 410000, valor_animais: 410000 }, animais: [{ animal_id: id.A1 }], parcelas: [{ data_vencimento: '2027-06-20' }] });
  } else {
    s.ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-06-20', description: 'Voltou do comprador' }, animais: [{ animal_id: id.A1, pasto_destino_id: S.PASTOS.A }] }, C.TODOS);
  }
  return { s, id, F };
}

test('achados 1 e 2: o arrendamento de junho rateado pelos dias no Pasto B fica com a passagem vendida de A1 (os 9 dias dele), também depois da recompra e da volta por outra entrada; o resultado da venda pedido em 15/06 e em 01/07 é o mesmo', () => {
  ['COMPRA', 'OUTRA_ENTRADA'].forEach((volta) => {
    const { s, id } = recompra(volta);
    s.hoje('2027-07-01');
    const r15 = custos(s, '2027-06-15');
    const p15 = passagensDe(r15, id.A1);
    assert.equal(p15.length, 1, volta + ': em 15/06 A1 tem uma passagem');
    assert.equal(p15[0].alimentacao, 13846, volta + ': em 15/06 a passagem vendida tem os 9 dias (R$ 138,46)');
    assert.equal(p15[0].resultado.valor, 400000 - 300000 - 13846);
    const r = custos(s, '2027-07-01');
    const ps = passagensDe(r, id.A1);
    assert.equal(ps.length, 2, volta + ': em 01/07 A1 tem duas passagens');
    assert.equal(ps[0].alimentacao, 13846, volta + ': a passagem vendida fica com o custo dos dias dela no Pasto B');
    assert.equal(ps[0].resultado.valor, 86154, volta + ': o resultado da venda é R$ 861,54, o mesmo pedido em 15/06');
    assert.equal(ps[1].alimentacao, 0, volta + ': a passagem nova, no Pasto A, não recebe o arrendamento do Pasto B');
    assert.equal(ps[1].custeio, 0);
    // A ficha (bloco H) é a passagem de hoje: sem o arrendamento do Pasto B.
    const h = s.consulta('animal.ficha', { animal_id: id.A1 }).financeiro;
    assert.equal(h.custeio, 0, volta + ': a ficha de A1 (passagem nova) não traz o custo da passagem vendida');
    // O rateio depois da volta, pelos mesmos dias: o mesmo número.
    const F2 = s.tabela('FINANCEIRO').find((f) => f.descricao === 'Arrendamento junho').financial_id;
    s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-07-01', financial_id: F2, justificativa_rateio: 'De novo, depois da volta' } });
    const r2 = passagensDe(custos(s, '2027-07-01'), id.A1);
    assert.deepEqual(r2.map((x) => x.alimentacao), [13846, 0], volta + ': o re-rateio depois da volta dá o mesmo');
    assert.equal(r2[0].resultado.valor, 86154);
    // O custo por pasto e a conciliação não mudam com a divisão por passagem (a soma por animal é a mesma).
    const conc = s.consulta('financeiro.conciliacao', { ate: '2027-07-01' });
    assert.equal(conc.fecha, true);
  });
});

/**
 * A1 e A2 comprados em 05/01/2027; A1 baixado na contagem em 30/06 e de volta (outra entrada) em 01/09; `fora(s, id)` roda em
 * 05/08, com A1 fora do rebanho.
 */
function contagemEVolta(fora) {
  const s = C.montar('2027-01-05');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-01-05', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 600000 }, animais: [g('A1', 300000), g('A2', 300000)], parcelas: [{ data_vencimento: '2027-01-05' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.hoje('2027-06-30');
  s.ok('evento.registrar', { tipo: 'AJUSTE_INVENTARIO', subtipo: 'DIVERGENCIA_CONTAGEM', campos: { event_date: '2027-06-30', justificativa: 'Faltou na contagem' }, animais: [{ animal_id: id.A1 }] }, C.TODOS);
  const extra = fora ? (s.hoje('2027-08-05'), fora(s, id)) : null;
  s.hoje('2027-09-01');
  s.ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2027-09-01', description: 'Achado no vizinho' }, animais: [{ animal_id: id.A1, pasto_destino_id: S.PASTOS.A }] }, C.TODOS);
  return { s, id, extra };
}

test('achado 1: o vaqueiro de 2027 rateado por dias no rebanho reparte a alocação de A1 entre a passagem baixada na contagem (176 dias) e a da volta (122 dias), pelo maior resto, sem criar nem perder centavo; o custo diário da passagem nova é o de A2', () => {
  const { s, id } = contagemEVolta();
  s.hoje('2028-01-02');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-01-05', conta_id: s.conta('MAO_DE_OBRA'), valor: 1200000, competencia_inicio: '2027-01-05', competencia_fim: '2027-12-31', descricao: 'Vaqueiro 2027' }, parcelas: [{ data_vencimento: '2027-12-31' }] }, C.TODOS);
  const F = s.finDo(l.event_id)[0].financial_id;
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2028-01-02', financial_id: F, criterio: 'DIAS_PERMANENCIA', escopo_tipo: 'REBANHO' } });
  const al = s.tabela('ALOCACOES_FINANCEIRAS').filter((a) => a.financial_id === F && a.animal_id === id.A1);
  assert.deepEqual(al.map((a) => [a.base_valor, a.valor_alocado]), [[298, 542640]], 'uma alocação de A1, com os dias das duas estadas');
  const r = custos(s, '2028-01-02', { de: '2027-01-01' });
  const ps = passagensDe(r, id.A1);
  assert.equal(ps.length, 2);
  // 542.640 × 176 ÷ 298 = 320.485,37 e × 122 ÷ 298 = 222.154,63: o centavo que sobra vai para o maior resto (a passagem nova).
  assert.deepEqual(ps.map((x) => x.custeio), [320485, 222155], 'a parte de cada passagem pelos dias dela');
  assert.equal(ps[0].custeio + ps[1].custeio, 542640, 'nenhum centavo criado ou perdido');
  assert.equal(ps[0].resultado.valor, -(300000 + 320485), 'a passagem baixada: −(aquisição + custeio dos dias dela)');
  const a2 = passagensDe(r, id.A2)[0];
  assert.equal(ps[1].custo_diario.valor, Math.round(222155 / 124), 'o custo diário da passagem nova: a parte dela ÷ os dias dela');
  assert.ok(Math.abs(ps[1].custo_diario.valor - a2.custo_diario.valor) * 20 <= a2.custo_diario.valor, 'o custo diário da passagem nova é perto do de A2 (os dois contam os dias depois de 31/12 até hoje) (R$ ' + ps[1].custo_diario.valor + ' × ' + a2.custo_diario.valor + ')');
  // A lista dos lançamentos de cada passagem traz a parte dela, com os dias da passagem como base.
  const linhaVaqueiro = (x) => x.lancamentos.find((y) => y.financial_id === F && y.passagem_atual);
  const pv = s.consulta('financeiro.custosAnimal', { animal_id: id.A1, data: '2028-01-02' });
  const lin = linhaVaqueiro(pv);
  assert.ok(lin, 'a passagem de hoje lista o vaqueiro');
  assert.equal(lin.valor_alocado, 222155);
  assert.equal(lin.base_valor, 122);
  assert.equal(lin.valor_alocado_animal, 542640, 'e a alocação inteira do animal ao lado');
  // A ficha (bloco H): a passagem de hoje.
  const h = s.consulta('animal.ficha', { animal_id: id.A1 }).financeiro;
  assert.equal(h.custeio, 222155);
  // O demonstrativo e a conciliação não mudam (o custeio entra no CT de qualquer jeito).
  assert.equal(s.consulta('financeiro.conciliacao', { ate: '2028-01-02' }).fecha, true);
});

test('achado 1: o rateio por dias registrado com A1 fora do rebanho (só os dias da passagem baixada) fica com ela, antes e depois da volta, e o resultado dela não muda com a volta; o re-rateio do período até o fim do ano, depois da volta, reparte', () => {
  const { s, id, extra } = contagemEVolta((s0) => {
    const l = s0.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-03-01', conta_id: s0.conta('MAO_DE_OBRA'), valor: 500000, competencia_inicio: '2027-03-01', competencia_fim: '2027-07-31', descricao: 'Vaqueiro mar-jul' }, parcelas: [{ data_vencimento: '2027-07-31' }] }, C.TODOS);
    const F = s0.finDo(l.event_id)[0].financial_id;
    s0.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-08-05', financial_id: F, criterio: 'DIAS_PERMANENCIA', escopo_tipo: 'REBANHO' } });
    return F;
  });
  const F = extra;
  s.hoje('2027-09-10');
  const aloc = s.tabela('ALOCACOES_FINANCEIRAS').find((a) => a.financial_id === F && a.animal_id === id.A1).valor_alocado;
  const antes = passagensDe(custos(s, '2027-08-20'), id.A1);
  const depois = passagensDe(custos(s, '2027-09-10'), id.A1);
  assert.equal(antes.length, 1);
  assert.equal(antes[0].custeio, aloc, 'em 20/08 a passagem baixada tem todo o rateio');
  assert.equal(depois.length, 2);
  assert.equal(depois[0].custeio, aloc, 'em 10/09 também: a volta de 01/09 não tem dias no período do rateio');
  assert.equal(depois[1].custeio, 0);
  assert.equal(depois[0].resultado.valor, antes[0].resultado.valor, 'o resultado da passagem encerrada não muda com a volta');
  // O vaqueiro do segundo semestre, rateado em 10/09 até 31/12 (os dias de depois de hoje contam como de quem está no rebanho).
  const l2 = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('MAO_DE_OBRA'), valor: 700000, competencia_inicio: '2027-06-01', competencia_fim: '2027-12-31', descricao: 'Vaqueiro jun-dez' }, parcelas: [{ data_vencimento: '2027-12-31' }] }, C.TODOS);
  const F2 = s.finDo(l2.event_id)[0].financial_id;
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-09-10', financial_id: F2, criterio: 'DIAS_PERMANENCIA', escopo_tipo: 'REBANHO' } });
  const a2 = s.tabela('ALOCACOES_FINANCEIRAS').find((a) => a.financial_id === F2 && a.animal_id === id.A1);
  assert.equal(a2.base_valor, 29 + 122, 'junho (29 dias até a baixa de 30/06) e a volta (01/09 a 31/12)');
  const ps = passagensDe(custos(s, '2027-09-10'), id.A1);
  const parte1 = Math.floor(a2.valor_alocado * 29 / 151);
  assert.ok(ps[0].custeio - aloc === parte1 || ps[0].custeio - aloc === parte1 + 1, 'a passagem baixada ganha a parte de junho: ' + (ps[0].custeio - aloc));
  assert.equal(ps[0].custeio - aloc + ps[1].custeio, a2.valor_alocado, 'a soma das partes é a alocação');
  // Pedido numa data antes da volta, o rateio de 10/09 não vale (a regra de tempo): o número de 20/08 não muda.
  assert.deepEqual(passagensDe(custos(s, '2027-08-20'), id.A1).map((x) => x.custeio), [aloc]);
});

// ------------------------------------------------------------------ achado 6 ----
const codigos = (e) => (e.details || []).map((d) => d.codigo);
const PB = C.TODOS.concat(['PERIODO_BLOQUEADO']);
/** O aviso do período fechado: pedido sem o aceite (nada gravado) e aceito com a justificativa. */
function pedeBloqueio(s, rota, dados, onde) {
  const r = s.api(rota, dados, C.TODOS);
  assert.equal(r.ok, false, onde + ': deveria pedir a confirmação do período fechado');
  assert.equal(r.error.code, 'NEEDS_CONFIRMATION', onde + ': ' + String(JSON.stringify(r.error)).slice(0, 600));
  assert.ok(codigos(r.error).includes('PERIODO_BLOQUEADO'), onde + ': ' + JSON.stringify(codigos(r.error)));
  return s.ok(rota, Object.assign({}, dados, { justificativa_aviso: 'Ajuste depois do fechamento (' + onde + ')' }), PB);
}
function naoPede(s, rota, dados, onde) {
  const r = s.api(rota, dados, C.TODOS);
  assert.equal(r.ok, true, onde + ': ' + String(JSON.stringify(r.error)).slice(0, 600));
  return r.data;
}
/** A1 e A2 comprados em 10/03/2027 por R$ 3.000,00 cada (300 kg), com o preço geral de R$ 10,00 o kg vivo; junho fechado em 05/07. */
function junhoFechado() {
  const s = C.montar('2027-03-10');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-03-10', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 600000 },
    animais: [Object.assign(g('A1', 300000), { peso: 300 }), Object.assign(g('A2', 300000), { peso: 300 })], parcelas: [{ data_vencimento: '2027-03-10' }] }, C.TODOS);
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'KG_VIVO', valor: 1000, vigencia_inicio: '2027-01-01' } });
  s.hoje('2027-07-05');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2027-06', justificativa: 'Fechamento de junho' });
  return { s, id };
}
const junho = (s) => s.consulta('financeiro.resultado', { de: '2027-06-01', ate: '2027-06-30' }).resultado.total;
const patrimonio = (s, D) => s.consulta('financeiro.patrimonio', { data: D, serie_meses: 0 }).estimado.valor;

test('achado 6: a morte sem custo datada no mês fechado, o estorno dela e a correção da data de uma morte para dentro do mês fechado mudam o resultado de junho e pedem PERIODO_BLOQUEADO; a morte depois do fechamento não pede', () => {
  const { s, id } = junhoFechado();
  assert.equal(junho(s), 0);
  const morte = { tipo: 'MORTE', campos: { event_date: '2027-06-20', causa: 'DOENCA' }, animais: [{ animal_id: id.A1 }] };
  const sim = s.api('evento.simular', { acao: 'registrar', dados: morte }, C.TODOS);
  assert.ok(sim.ok && (sim.data.avisos || []).some((a) => a.codigo === 'PERIODO_BLOQUEADO'), 'a simulação mostra o aviso');
  const r0 = s.api('evento.registrar', morte, C.TODOS);
  assert.equal(r0.ok, false);
  assert.equal(junho(s), 0, 'sem o aceite, junho não muda');
  const m = pedeBloqueio(s, 'evento.registrar', morte, 'a morte de 20/06');
  assert.equal(junho(s), -300000, 'aceito, junho tem a morte de A1');
  pedeBloqueio(s, 'evento.estornar', { event_id: m.event_id, justificativa: 'Não morreu' }, 'o estorno da morte de 20/06');
  assert.equal(junho(s), 0);
  // A morte depois do fechamento não mexe no fechado; corrigida para 28/06, mexe.
  const m2 = naoPede(s, 'evento.registrar', { tipo: 'MORTE', campos: { event_date: '2027-07-02', causa: 'DOENCA' }, animais: [{ animal_id: id.A1 }] }, 'a morte de 02/07');
  const ent = s.consulta('evento.obter', { event_id: m2.event_id }).correcao;
  ent.campos.event_date = '2027-06-28';
  pedeBloqueio(s, 'evento.corrigir', Object.assign({}, ent, { event_id: m2.event_id, justificativa: 'A data certa' }), 'a correção da morte para 28/06');
  assert.equal(junho(s), -300000);
  C.semErro(s, 'fim');
});

test('achado 6: a pesagem datada no mês fechado que muda o patrimônio de 30/06 pede PERIODO_BLOQUEADO; a de depois do fechamento não; a baixa na contagem no mês fechado também pede', () => {
  const { s, id } = junhoFechado();
  assert.equal(patrimonio(s, '2027-06-30'), 600000);
  const pes = { tipo: 'PESAGEM', campos: { event_date: '2027-06-20', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: id.A1, peso: 420 }] };
  pedeBloqueio(s, 'evento.registrar', pes, 'a pesagem de 20/06');
  assert.equal(patrimonio(s, '2027-06-30'), 720000);
  naoPede(s, 'evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2027-07-03', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: id.A2, peso: 330 }] }, 'a pesagem de 03/07');
  assert.equal(patrimonio(s, '2027-06-30'), 720000, 'a pesagem de depois não muda o fechado');
  pedeBloqueio(s, 'evento.registrar', { tipo: 'AJUSTE_INVENTARIO', subtipo: 'DIVERGENCIA_CONTAGEM', campos: { event_date: '2027-06-25', justificativa: 'Faltou na contagem' }, animais: [{ animal_id: id.A1 }] }, 'a baixa na contagem de 25/06');
  assert.equal(junho(s), -300000, 'a baixa por ajuste no resultado de junho');
  C.semErro(s, 'fim');
});

// ------------------------------------------------------------------ achados 8 e 17 ----
test('achado 8: numa data passada, a lista dos lançamentos conta como não alocado o rateio a quem ainda não estava no rebanho (a compra corrigida para depois do rateio), como o resultado e o custo por animal da mesma data', () => {
  const s = C.montar('2027-03-01');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const compra = (b) => s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-03-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 100000, valor_animais: 100000 }, animais: [g(b)], parcelas: [{ data_vencimento: '2027-03-01' }] });
  compra('A1');
  const c2 = compra('A2');
  s.hoje('2027-03-10');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-03-05', conta_id: s.conta('ALIMENTACAO'), valor: 20000, descricao: 'Sal' }, parcelas: [{ data_vencimento: '2027-03-20' }] });
  const fid = s.finDo(l.event_id)[0].financial_id;
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-03-05', financial_id: fid, criterio: 'CABECAS', escopo_tipo: 'REBANHO', data_base: '2027-03-05' } });
  const ent = s.consulta('evento.obter', { event_id: c2.event_id }).correcao;
  ent.campos.event_date = '2027-03-08';
  s.ok('evento.corrigir', Object.assign({}, ent, { event_id: c2.event_id, justificativa: 'A data certa', parcelas: [{ data_vencimento: '2027-03-08' }] }));
  const D = '2027-03-06';
  const item = s.consulta('financeiro.lancamentos', { ate: D, de: '2027-03-01' }).itens.find((x) => x.financial_id === fid);
  const dre = s.consulta('financeiro.resultado', { de: '2027-03-01', ate: D });
  assert.equal(dre.custeio_nao_alocado.total, 10000, 'o resultado de 06/03: R$ 100,00 sem animal');
  assert.deepEqual([item.alocado, item.nao_alocado, item.animais], [10000, 10000, 1], 'a lista dos lançamentos de 06/03 diz o mesmo');
  const hoje = s.consulta('financeiro.lancamentos', { de: '2027-03-01' }).itens.find((x) => x.financial_id === fid);
  assert.deepEqual([hoje.alocado, hoje.nao_alocado, hoje.animais], [20000, 0, 2], 'hoje, os dois estão no rebanho');
  // O detalhe do lançamento (sem data) é o de hoje.
  const det = s.consulta('financeiro.lancamento', { financial_id: fid });
  assert.equal(det.lancamento ? det.lancamento.alocado : det.alocado, 20000);
});

test('achado 17: o custo sanitário do período na Sanidade conta como não alocado o que o Financeiro, na mesma data, diz não alocado (a compra corrigida para depois do rateio da visita)', () => {
  const s = C.montar('2026-03-10');
  s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '6', sexo: 'F', data_nascimento: '2022-01-01', data_nascimento_confianca: 'CONFIRMADA' }), S.bicho({ brinco: '7', sexo: 'F', data_nascimento: '2022-01-01', data_nascimento_confianca: 'CONFIRMADA' })], { event_date: S.D0 }));
  const seis = s.tabela('ANIMAIS').find((a) => a.brinco === '6').animal_id;
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2026-03-10', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 200000, valor_animais: 200000 },
    animais: [{ brinco: '90', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 12 }], parcelas: [{ data_vencimento: '2026-04-10' }] });
  const noventa = cp.animais[0].animal_id;
  s.hoje('2026-03-20');
  const av = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-03-12', conta_id: s.conta('SERVICOS_VETERINARIOS'), valor: 90000, descricao: 'Visita' }, parcelas: [{ data_vencimento: '2026-04-12' }] });
  const fid = s.finDo(av.event_id)[0].financial_id;
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-20', financial_id: fid, criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-03-15' }, animais_rateio: [{ animal_id: noventa }, { animal_id: seis }] });
  s.hoje('2026-11-13');
  const ent = s.consulta('evento.obter', { event_id: cp.event_id }).correcao;
  ent.campos.event_date = '2026-06-01';
  ent.parcelas = [{ data_vencimento: '2026-07-01' }];
  s.ok('evento.corrigir', Object.assign({}, ent, { event_id: cp.event_id, justificativa: 'A compra foi em junho' }));
  const D = '2026-04-30';
  const res = s.consulta('financeiro.resultado', { de: '2026-03-01', ate: D });
  const ag = s.consulta('sanidade.agenda', { data: D, periodo_inicio: '2026-03-01', periodo_fim: D });
  assert.equal(res.custeio_nao_alocado.total, 45000);
  assert.deepEqual([ag.custos.total, ag.custos.alocado, ag.custos.nao_alocado], [90000, 45000, 45000], 'a Sanidade diz o mesmo que o Financeiro em 30/04');
  const visita = ag.custos.por_conta.find((c) => c.codigo === 'SERVICOS_VETERINARIOS');
  assert.deepEqual([visita.alocado, visita.nao_alocado], [45000, 45000]);
  // Hoje, os dois estão no rebanho: tudo alocado.
  const agH = s.consulta('sanidade.agenda', { periodo_inicio: '2026-03-01', periodo_fim: '2026-11-13' });
  assert.deepEqual([agH.custos.alocado, agH.custos.nao_alocado], [90000, 0]);
});

// ------------------------------------------------------------------ achado 9 ----
test('achado 9: o re-rateio da compra pelo valor digitado que deixa um animal de fora é recusado (FALTA_NO_RATEIO, com o caminho); com todos na lista, o custo de cada um é o digitado e o resultado da venda é calculado', () => {
  const s = C.montar('2027-03-01');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigo', tipos: 'COMPRADOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-03-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 100000, valor_animais: 200000 },
    animais: [g('A1'), g('A2')], parcelas: [{ data_vencimento: '2027-03-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  const f = s.finDo(cp.event_id)[0];
  s.hoje('2027-03-05');
  const fora = s.api('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-03-05', financial_id: f.financial_id, criterio: 'MANUAL', escopo_tipo: 'EVENTO', justificativa_rateio: 'O A2 veio de brinde' }, animais_rateio: [{ animal_id: id.A1, valor: 200000 }] }, C.TODOS);
  assert.equal(fora.ok, false);
  assert.deepEqual(codigos(fora.error), ['FALTA_NO_RATEIO']);
  assert.match(fora.error.details[0].mensagem, /A2.*todos.*R\$ 0,01/);
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-03-05', financial_id: f.financial_id, criterio: 'MANUAL', escopo_tipo: 'EVENTO', justificativa_rateio: 'O A2 veio quase de brinde' }, animais_rateio: [{ animal_id: id.A1, valor: 199999 }, { animal_id: id.A2, valor: 1 }] });
  s.hoje('2027-04-10');
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-04-10', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 150000, valor_bruto: 150000 }, animais: [{ animal_id: id.A2 }], parcelas: [{ data_vencimento: '2027-04-10' }] });
  const x = passagensDe(custos(s, '2027-04-10'), id.A2)[0];
  assert.deepEqual([x.aquisicao, x.aquisicao_origem, x.resultado.valor], [1, 'NEGOCIADO', 149999]);
  assert.equal(s.consulta('financeiro.resultado', { de: '2027-04-01', ate: '2027-04-10' }).parcial, null, 'o demonstrativo de abril não é parcial');
});

// ------------------------------------------------------------------ achado 10 ----
test('achado 10: a base zero no pasto "Sta. Maria": a entrada da correção traz só a justificativa do dono, e a correção que muda a justificativa mantém o motivo inteiro; na correção sem mudança, tudo igual', () => {
  const s = C.montar('2027-03-01');
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { nome: 'Sta. Maria' }, justificativa: 'Nome do pasto' });
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-03-01', conta_id: s.conta('MANUTENCAO_PASTOS'), valor: 50000, pasture_id: S.PASTOS.B, descricao: 'Cerca' }, parcelas: [{ data_vencimento: '2027-03-10' }] });
  const fid = s.finDo(l.event_id)[0].financial_id;
  s.hoje('2027-03-05');
  const r = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2027-03-05', financial_id: fid, criterio: 'CABECAS', escopo_tipo: 'PASTO', justificativa_rateio: 'Cerca nova' } });
  const just = (eid) => s.tabela('RATEIOS').find((x) => x.event_id === eid).justificativa;
  const gravada = just(r.event_id);
  assert.equal(gravada, 'Base zero: nenhum animal no pasto Sta. Maria em 01/03/2027. Cerca nova');
  const ent = s.consulta('evento.obter', { event_id: r.event_id }).correcao;
  assert.equal(ent.campos.justificativa_rateio, 'Cerca nova', 'a entrada mostra só o que o dono escreveu');
  const c = s.ok('evento.corrigir', { event_id: r.event_id, justificativa: 'Texto melhor', mudanca: { campos: { justificativa_rateio: 'Cerca nova do lado do rio' } } });
  assert.equal(just(c.event_id), 'Base zero: nenhum animal no pasto Sta. Maria em 01/03/2027. Cerca nova do lado do rio', 'o motivo inteiro fica');
  const c2 = s.ok('evento.corrigir', { event_id: c.event_id, justificativa: 'Só a nota', mudanca: { campos: { notes: 'x' } } });
  assert.equal(just(c2.event_id), just(c.event_id), 'a correção sem mudança grava o mesmo');
  assert.equal(s.consulta('evento.obter', { event_id: c2.event_id }).correcao.campos.justificativa_rateio, 'Cerca nova do lado do rio');
});

// ------------------------------------------------------------------ achado 11 ----
test('achado 11: a correção de uma manutenção no pasto próprio para arrendamento é recusada (PASTO_NAO_ARRENDADO), como o registro; a correção sem mudança do aluguel antigo de um pasto que virou próprio continua aceita', () => {
  const s = C.montar('2027-03-01');
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
  const arr = { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-03-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 60000, pasture_id: S.PASTOS.A, partner_id: viz, competencia_inicio: '2027-03-01', competencia_fim: '2027-03-31' }, parcelas: [{ data_vencimento: '2027-03-10' }] };
  const reg = s.api('evento.registrar', arr, C.TODOS);
  assert.deepEqual(reg.ok ? [] : codigos(reg.error), ['PASTO_NAO_ARRENDADO'], 'o registro no pasto próprio é recusado');
  const l = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-03-01', conta_id: s.conta('MANUTENCAO_PASTOS'), valor: 60000, pasture_id: S.PASTOS.A, partner_id: viz, competencia_inicio: '2027-03-01', competencia_fim: '2027-03-31', descricao: 'Cerca' }, parcelas: [{ data_vencimento: '2027-03-10' }] });
  const c = s.api('evento.corrigir', { event_id: l.event_id, justificativa: 'Era o aluguel', mudanca: { campos: { conta_id: s.conta('ARRENDAMENTO_PASTO') } } }, C.TODOS);
  assert.equal(c.ok, false, 'a correção para arrendamento no pasto próprio é recusada');
  assert.ok(codigos(c.error).includes('PASTO_NAO_ARRENDADO'), JSON.stringify(c.error).slice(0, 400));
  // O aluguel antigo do Pasto B, quando ele era arrendado; a posse revista depois para próprio: a correção sem mudança continua aceita.
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz }, justificativa: 'Arrendado' });
  const a = s.ok('evento.registrar', Object.assign({}, arr, { campos: Object.assign({}, arr.campos, { pasture_id: S.PASTOS.B }) }));
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'PROPRIO', arrendador_id: null }, justificativa: 'Comprado do vizinho' });
  naoPede(s, 'evento.corrigir', { event_id: a.event_id, justificativa: 'Só a nota', mudanca: { campos: { notes: 'pago em dinheiro' } } }, 'a correção sem mudança do aluguel antigo');
  C.semErro(s, 'fim');
});
