'use strict';
/**
 * Fase 5, E5.4 (CONTRATOS, seção 77): os alertas consolidados. `alerta.listar` devolve a lista única dos alertas que nasceram em
 * cada módulo (cadastro, sanidade, reprodução, peso, pastos, estoque, financeiro, sistema), cada um com o tipo, a gravidade, a
 * data de referência, a contagem, o texto e a AÇÃO (a tela e o filtro que resolvem), em ordem de gravidade e data; o estado de
 * ciência (`alerta.ciencia`, guardado pela Maintenance fora da planilha); o "não avaliado" com o motivo; a fonte única (o mesmo
 * número da tela do módulo; o Início e o Financeiro leem a mesma lista); a consulta só de hoje. Por tipo: aparece, some quando
 * resolvido, ciência, não avaliado, sem duplicata — pela api(), com a integridade e a projeção conferidas depois de cada comando.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');

const TODOS = ['POSSIVEL_DUPLICIDADE', 'LOTACAO_ACIMA_DA_CAPACIDADE', 'VALOR_DIVERGENTE', 'RATEIO_SEM_PESO', 'CARENCIA_ATIVA', 'RATEIO_BASE_ZERO', 'CATEGORIAS_SEM_COBERTURA', 'ESTOQUE_INSUFICIENTE', 'PRODUTO_SEM_ESTOQUE'];
const GRAVIDADES = ['ALTA', 'MEDIA', 'BAIXA'];

function hoje(s, d) { s.gas.clock.now = Date.parse(d + 'T15:00:00.000Z'); }
function semErro(s, onde) {
  const rel = s.integridade();
  assert.deepEqual(rel.achados.filter((a) => a.severidade === 'ERRO').slice(0, 3), [], 'integridade sem erro: ' + onde);
  s.conferirProjecoes(onde);
}
function montar(dia, opcoes) {
  const s = S.sistema(opcoes);
  hoje(s, dia || '2026-07-10');
  s.hoje = (d) => hoje(s, d);
  s.api = (rota, dados, av) => S.js(s.gas.exec(() => s.G.api({ rota, dados: dados || {}, idempotencyKey: 'k-' + Math.random(), avisosAceitos: av || TODOS })));
  s.ok = (rota, dados, av) => { const r = s.api(rota, dados, av); assert.equal(r.ok, true, rota + ': ' + String(JSON.stringify(r.error)).slice(0, 1500)); semErro(s, rota); return r.data; };
  s.consulta = (rota, dados) => { const r = s.api(rota, dados); assert.equal(r.ok, true, rota + ': ' + String(JSON.stringify(r.error)).slice(0, 1500)); return r.data; };
  s.recusa = (rota, dados, code) => { const r = s.api(rota, dados); assert.equal(r.ok, false, rota + ' deveria ser recusado'); assert.equal(r.error.code, code, JSON.stringify(r.error)); return r.error; };
  s.versao = () => Number(s.props()['DATA_VERSION:' + s.banco()] || 0);
  s.lista = () => s.consulta('alerta.listar', {});
  s.alerta = (cod) => s.lista().alertas.find((a) => a.codigo === cod) || null;
  s.nao = (cod) => s.lista().nao_avaliados.find((a) => a.codigo === cod) || null;
  s.ciencia = (dados) => s.consulta('alerta.ciencia', dados);
  s.backup = () => s.consulta('sistema.backup', {});
  s.conta = (cod) => s.tabela('PLANO_CONTAS').find((x) => x.codigo === cod).conta_id;
  s.finDo = (eid) => s.tabela('FINANCEIRO').filter((f) => f.event_id === eid);
  return s;
}
function rebanho(s, lista, campos) {
  const r = s.ok('evento.registrar', S.entradaInicial(lista, Object.assign({ event_date: S.D0 }, campos || {})));
  return s.tabela('ANIMAIS').filter((a) => a.evento_origem_id === r.event_id).sort((a, b) => (a.codigo_interno < b.codigo_interno ? -1 : 1)).map((a) => a.animal_id);
}
const macho = (brinco, extra) => S.bicho(Object.assign({ brinco, sexo: 'M', data_nascimento: '2024-06-01', data_nascimento_confianca: 'CONFIRMADA' }, extra || {}));
function avulso(s, campos, parcelas) {
  return { tipo: 'LANCAMENTO_FINANCEIRO', campos: Object.assign({ event_date: '2026-06-01', conta_id: s.conta('COMBUSTIVEL'), valor: 30000 }, campos || {}), parcelas: parcelas || [{ data_vencimento: '2026-06-20' }] };
}
/** A forma comum de todo alerta e de todo não avaliado, e a ordem da lista. */
function conferirForma(l) {
  const dataOk = (d) => d === null || /^\d{4}-\d{2}-\d{2}$/.test(d);
  l.alertas.forEach((a) => {
    const onde = a.codigo + ': ' + JSON.stringify(a).slice(0, 300);
    assert.equal(a.tipo, a.codigo, onde);
    assert.ok(typeof a.titulo === 'string' && a.titulo.length > 3, onde);
    assert.ok(GRAVIDADES.includes(a.gravidade), onde);
    assert.ok(dataOk(a.data_referencia), onde);
    assert.equal(a.contagem, a.n, onde);
    assert.ok(typeof a.mensagem === 'string' && a.mensagem.length > 10, onde);
    assert.ok(a.acao && typeof a.acao.rota === 'string' && a.acao.rota.length && typeof a.acao.rotulo === 'string' && a.acao.rotulo.length, onde);
    assert.equal(typeof a.ciente, 'boolean', onde);
    assert.equal(a.pode_ciencia, a.gravidade !== 'ALTA', onde);
  });
  l.nao_avaliados.forEach((a) => {
    const onde = a.codigo + ' (não avaliado): ' + JSON.stringify(a);
    assert.equal(a.tipo, a.codigo, onde);
    assert.ok(GRAVIDADES.includes(a.gravidade), onde);
    assert.ok(typeof a.motivo === 'string' && a.motivo.length, onde);
    assert.ok(typeof a.mensagem === 'string' && a.mensagem.length > 10, onde);
    assert.ok(a.acao && typeof a.acao.rota === 'string', onde);
    assert.equal(a.pode_ciencia, true, onde);
  });
  // Ordem: gravidade (ALTA, MEDIA, BAIXA) e, na mesma gravidade, a data de referência mais antiga primeiro (sem data no fim).
  const chave = (a) => [GRAVIDADES.indexOf(a.gravidade), a.data_referencia === null ? '9999-12-31' : a.data_referencia];
  for (let i = 1; i < l.alertas.length; i++) {
    const p = chave(l.alertas[i - 1]);
    const q = chave(l.alertas[i]);
    assert.ok(p[0] < q[0] || (p[0] === q[0] && p[1] <= q[1]), 'ordem: ' + l.alertas.map((a) => a.codigo + '/' + a.gravidade + '/' + a.data_referencia).join(', '));
  }
  // Sem duplicata: um código uma vez só, e nunca alerta e não avaliado ao mesmo tempo.
  const cods = l.alertas.map((a) => a.codigo);
  const naos = l.nao_avaliados.map((a) => a.codigo);
  assert.equal(new Set(cods).size, cods.length, 'código repetido: ' + cods.join(', '));
  assert.equal(new Set(naos).size, naos.length, 'não avaliado repetido: ' + naos.join(', '));
  assert.deepEqual(cods.filter((c) => naos.includes(c)), [], 'alerta e não avaliado ao mesmo tempo');
  // A contagem do servidor (o contador do menu e da faixa não recalcula no aparelho).
  const por = { ALTA: 0, MEDIA: 0, BAIXA: 0 };
  l.alertas.forEach((a) => { if (!a.ciente) por[a.gravidade] += 1; });
  const vistos = l.alertas.filter((a) => a.ciente).length + l.nao_avaliados.filter((a) => a.ciente).length;
  assert.deepEqual(l.contagem, {
    alertas: l.alertas.length, nao_avaliados: l.nao_avaliados.length, vistos,
    pendentes: l.alertas.length + l.nao_avaliados.length - vistos, por_gravidade: por,
  });
}

test('forma da lista única: tipo, título, gravidade, data de referência, contagem, texto e ação; ordem por gravidade e data; a contagem do servidor', () => {
  const s = montar('2026-07-10');
  rebanho(s, [macho('101'), macho(undefined), macho('103')]);
  s.ok('evento.registrar', avulso(s, { valor: 9000, descricao: 'Energia' }, [{ data_vencimento: '2026-06-10' }]));
  s.ok('evento.registrar', avulso(s, { valor: 4000, descricao: 'Peças' }, [{ data_vencimento: '2026-07-12' }]));
  const l = s.lista();
  conferirForma(l);
  assert.equal(l.data, '2026-07-10');
  // Na mesma gravidade, a data mais antiga primeiro: o rebanho do marco zero (01/01) nunca pesado vem antes do sem brinco de hoje.
  assert.deepEqual(l.alertas.map((a) => [a.codigo, a.gravidade, a.data_referencia]), [
    ['PARCELA_VENCIDA', 'ALTA', '2026-06-10'],
    ['BACKUP_ATRASADO', 'ALTA', null],
    ['PARCELA_A_VENCER', 'MEDIA', '2026-07-12'],
    ['SEM_PESAGEM', 'BAIXA', '2026-01-01'],
    ['SEM_BRINCO', 'BAIXA', '2026-07-10'],
  ]);
  assert.deepEqual(l.nao_avaliados.map((a) => [a.codigo, a.motivo]), [['SALDO_PROJETADO_NEGATIVO', 'DADOS_INSUFICIENTES']]);
  const venc = l.alertas[0];
  assert.deepEqual([venc.titulo, venc.grupo, venc.acao.rota, venc.n, venc.contagem], ['Contas vencidas', 'FINANCEIRO', 'financeiro/alertas', 1, 1]);
  const bk = l.alertas[1];
  assert.deepEqual([bk.acao.rota, bk.pode_ciencia, bk.ciente], ['config/sistema', false, false]);
  const sb = l.alertas[4];
  assert.deepEqual(S.js(sb.acao), { rota: 'rebanho', rotulo: 'Ver os animais sem brinco', filtro: { atalho: 'SEM_BRINCO' } });
  assert.match(sb.mensagem, /1 animal\(is\) no rebanho sem brinco/);
  assert.deepEqual(S.js(l.contagem), { alertas: 5, nao_avaliados: 1, vistos: 0, pendentes: 6, por_gravidade: { ALTA: 2, MEDIA: 1, BAIXA: 2 } });
});

test('cadastro: sem brinco, sem categoria e não localizado aparecem com o filtro do rebanho e somem quando resolvidos', () => {
  const s = montar('2026-07-10');
  const ids = rebanho(s, [macho('201'), macho(undefined), S.bicho({ brinco: '203', data_nascimento: '2024-01-01', data_nascimento_confianca: 'CONFIRMADA' })]);
  const semBrinco = ids[1];
  assert.deepEqual(s.alerta('SEM_BRINCO').ids, [semBrinco]);
  s.ok('evento.registrar', { tipo: 'IDENTIFICACAO', subtipo: 'PRIMEIRA_IDENTIFICACAO', campos: { event_date: '2026-07-10', tipo_identificacao: 'BRINCO' }, animais: [{ animal_id: semBrinco, codigo: '202' }] });
  assert.equal(s.alerta('SEM_BRINCO'), null, 'o brinco resolve');
  // Sem categoria: a novilha de 30 meses fica sem categoria com a NOVILHA_24_MAIS desativada.
  const n24 = s.tabela('CATEGORIAS').find((c) => c.codigo === 'NOVILHA_24_MAIS');
  assert.equal(s.alerta('SEM_CATEGORIA'), null);
  s.ok('categoria.salvar', { category_id: n24.category_id, campos: { ativo: false } });
  const sc = s.alerta('SEM_CATEGORIA');
  assert.deepEqual([sc.ids, sc.gravidade, S.js(sc.acao.filtro)], [[ids[2]], 'BAIXA', { atalho: 'SEM_CATEGORIA' }]);
  s.ok('categoria.salvar', { category_id: n24.category_id, campos: { ativo: true } });
  assert.equal(s.alerta('SEM_CATEGORIA'), null, 'a categoria de volta resolve');
  // Não localizado: marcado, o alerta leva o filtro pelos animais do alerta; desmarcado, some.
  const marca = (acao) => s.ok('evento.registrar', { tipo: 'MARCACAO', subtipo: 'NAO_LOCALIZADO', campos: { event_date: '2026-07-10', acao }, animais: [{ animal_id: ids[0] }] });
  marca('MARCAR');
  const nl = s.alerta('NAO_LOCALIZADO');
  assert.deepEqual([nl.ids, nl.gravidade, nl.acao.rota, nl.acao.filtro.ids_do_alerta, nl.acao.filtro.rotulo], [[ids[0]], 'MEDIA', 'rebanho', true, 'Animais marcados como não localizados']);
  marca('DESMARCAR');
  assert.equal(s.alerta('NAO_LOCALIZADO'), null);
});

test('sanidade: procedimento próximo, vencido e carência pela agenda sanitária (fonte única), com a data de referência; a aplicação resolve e a carência acaba com o tempo', () => {
  const s = montar('2026-07-10');
  const ids = rebanho(s, [macho('301'), macho('302')]);
  const vac = s.ok('produto.salvar', { campos: { nome: 'Vacina X', categoria: 'VACINA', unidade: 'dose', custo_unitario: 0.5 } });
  s.ok('evento.registrar', { tipo: 'SANIDADE', subtipo: 'VACINACAO', campos: { event_date: '2026-07-05', produto_id: vac.product_id, modo_dose: 'POR_CABECA', dose_referencia: 1, unidade_dose: 'dose', periodo_carencia_dias: 20, data_proxima_aplicacao: '2026-07-15' }, animais: ids.map((animal_id) => ({ animal_id })) });
  let l = s.lista();
  conferirForma(l);
  const ag = s.consulta('sanidade.agenda', {});
  const prox = l.alertas.find((a) => a.codigo === 'SANITARIO_PROXIMO');
  assert.deepEqual([prox.ids.slice().sort(), prox.data_referencia, prox.gravidade, prox.acao.rota], [ag.pendencias.filter((p) => p.situacao === 'PROXIMA').map((p) => p.animal_id).sort(), '2026-07-15', 'MEDIA', 'sanidade/agenda']);
  const car = l.alertas.find((a) => a.codigo === 'EM_CARENCIA');
  assert.deepEqual([car.ids.slice().sort(), car.data_referencia, car.n], [ag.carencia.map((c) => c.animal_id).sort(), '2026-07-25', 2]);
  // Vencido no dia seguinte ao vencimento, com a data do vencimento.
  s.hoje('2026-07-16');
  l = s.lista();
  conferirForma(l);
  const venc = l.alertas.find((a) => a.codigo === 'SANITARIO_VENCIDO');
  assert.deepEqual([venc.n, venc.data_referencia, venc.gravidade], [2, '2026-07-15', 'ALTA']);
  assert.equal(l.alertas.find((a) => a.codigo === 'SANITARIO_PROXIMO'), undefined);
  // A nova aplicação resolve o vencido; a carência acaba depois de 25/07.
  s.ok('evento.registrar', { tipo: 'SANIDADE', subtipo: 'VACINACAO', campos: { event_date: '2026-07-16', produto_id: vac.product_id, modo_dose: 'POR_CABECA', dose_referencia: 1, unidade_dose: 'dose' }, animais: ids.map((animal_id) => ({ animal_id })) });
  assert.equal(s.alerta('SANITARIO_VENCIDO'), null);
  s.hoje('2026-07-26');
  assert.equal(s.alerta('EM_CARENCIA'), null);
});

test('sanidade e pastos sem o marco zero: não avaliado com o motivo, nunca some calado', () => {
  const s = montar('2026-07-10', { semCadastro: true });
  const l = s.lista();
  conferirForma(l);
  const san = l.nao_avaliados.find((a) => a.codigo === 'SANITARIO_VENCIDO');
  assert.ok(san, JSON.stringify(l.nao_avaliados));
  assert.equal(san.motivo, 'DADOS_INSUFICIENTES');
  assert.match(san.mensagem, /marco zero/);
  assert.equal(san.acao.rota, 'config/parametros');
});

test('reprodução: parto previsto com a data prevista e a ação da tela de reprodução; o parto resolve; a previsão vencida vira prenhez vencida', () => {
  const s = montar('2026-12-20');
  const ids = rebanho(s, [S.bicho({ brinco: '100', data_nascimento: '2021-03-01', data_nascimento_confianca: 'CONFIRMADA', partos_previos: 2 }), S.bicho({ brinco: '900', sexo: 'M', castrado: false, reprodutor: true, data_nascimento: '2020-01-01', data_nascimento_confianca: 'CONFIRMADA' })]);
  const e = s.ok('estacao.salvar', { campos: { nome: 'Estação 25/26', data_inicio: '2026-01-10', data_fim: '2026-03-31', tipo: 'MONTA_NATURAL' } });
  s.ok('evento.registrar', { tipo: 'REPRODUCAO', subtipo: 'EXPOSICAO', campos: { event_date: '2026-02-15', estacao_id: e.estacao_id }, animais: [{ animal_id: ids[0] }, { animal_id: ids[1] }] });
  s.ok('evento.registrar', { tipo: 'REPRODUCAO', subtipo: 'DIAGNOSTICO_GESTACAO', campos: { event_date: '2026-05-01', estacao_id: e.estacao_id }, animais: [{ animal_id: ids[0], resultado: 'POSITIVO', idade_gestacional_dias: 50 }] });
  const pp = s.alerta('PARTO_PREVISTO');
  const m = s.consulta('reproducao.matrizes', {});
  assert.deepEqual([pp.ids, pp.data_referencia, pp.gravidade, pp.acao.rota], [m.alertas.filter((x) => x.codigo === 'PARTO_PREVISTO').map((x) => x.animal_id), '2026-12-27', 'MEDIA', 'reproducao/matrizes']);
  s.hoje('2027-02-15');
  const pv = s.alerta('PRENHEZ_VENCIDA');
  assert.deepEqual([pv.ids, pv.data_referencia, s.alerta('PARTO_PREVISTO')], [[ids[0]], '2026-12-27', null]);
  s.ok('evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2027-02-10' }, animais: [{ animal_id: ids[0] }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'F', brinco: '400' }] });
  assert.equal(s.alerta('PRENHEZ_VENCIDA'), null, 'o parto resolve');
});

test('peso: animal sem pesagem há mais de alerta_sem_pesagem_dias (a última pesagem ou a entrada) aparece no dia seguinte ao limite e some com a pesagem', () => {
  const s = montar('2026-03-01');
  const ids = rebanho(s, [macho('501'), macho('502')]);
  s.ok('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-03-01', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: ids[0], peso: 320 }] });
  s.ok('config.salvar', { valores: { alerta_sem_pesagem_dias: '100' } });
  // 501 pesado em 01/03; 502 nunca pesado, desde a entrada (01/01). No dia 11/04 (100 dias da entrada) ainda não; em 12/04, sim.
  s.hoje('2026-04-11');
  assert.equal(s.alerta('SEM_PESAGEM'), null);
  s.hoje('2026-04-12');
  let a = s.alerta('SEM_PESAGEM');
  assert.deepEqual([a.ids, a.data_referencia, a.gravidade, a.acao.rota, a.acao.filtro.ids_do_alerta], [[ids[1]], '2026-01-01', 'BAIXA', 'rebanho', true]);
  assert.match(a.mensagem, /1 animal\(is\) sem pesagem há mais de 100 dias \(1 nunca pesado\(s\)\)/);
  s.hoje('2026-06-10');
  a = s.alerta('SEM_PESAGEM');
  assert.deepEqual([a.ids.slice().sort(), a.data_referencia], [ids.slice().sort(), '2026-01-01']);
  s.ok('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-06-10', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: ids.map((animal_id) => ({ animal_id, peso: 350 })) });
  assert.equal(s.alerta('SEM_PESAGEM'), null, 'a pesagem resolve');
});

test('pastos: pasto acima da capacidade pela lotação da lista de pastos (fonte única); a transferência resolve; a capacidade sem como comparar é não avaliado', () => {
  const s = montar('2026-07-10');
  const pesado = { peso: 300, metodo_pesagem: 'BALANCA' };
  const ids = rebanho(s, [macho('601', pesado), macho('602', pesado), macho('603', pesado)]);
  assert.equal(s.alerta('PASTO_ACIMA_DA_CAPACIDADE'), null);
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.A, campos: { capacidade_estimada_cabecas: 2 }, justificativa: 'Capacidade estimada' });
  const a = s.alerta('PASTO_ACIMA_DA_CAPACIDADE');
  const cart = s.consulta('pasto.listar', {}).filter((c) => c.acima_da_capacidade.cabecas === true || c.acima_da_capacidade.ua_ha === true).map((c) => c.pasture_id);
  assert.deepEqual([a.ids, a.gravidade, a.acao.rota], [cart, 'MEDIA', 'pasto/' + S.PASTOS.A]);
  assert.match(a.mensagem, /Pasto A \(3 cabeças; capacidade de 2\)/);
  s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-07-10', pasto_origem_id: S.PASTOS.A, pasto_destino_id: S.PASTOS.B }, animais: [{ animal_id: ids[0] }] });
  assert.equal(s.alerta('PASTO_ACIMA_DA_CAPACIDADE'), null);
  // Capacidade em UA/ha sem a área do pasto: não há como comparar → não avaliado com o motivo.
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { capacidade_estimada_ua_ha: 1.5 }, justificativa: 'Capacidade estimada' });
  const n = s.nao('PASTO_ACIMA_DA_CAPACIDADE');
  assert.equal(n.motivo, 'SEM_VALOR_DE_REFERENCIA');
  assert.match(n.mensagem, /Pasto B/);
  assert.equal(n.acao.rota, 'pasto/' + S.PASTOS.B);
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { area_hectares: 10 }, justificativa: 'Área medida' });
  assert.equal(s.nao('PASTO_ACIMA_DA_CAPACIDADE'), null, 'com a área, a lotação é comparada (abaixo da capacidade)');
  assert.equal(s.alerta('PASTO_ACIMA_DA_CAPACIDADE'), null);
});

test('estoque: produto abaixo do estoque mínimo (a regra da tela de produtos) aparece e some', () => {
  const s = montar('2026-07-10');
  const p = s.ok('produto.salvar', { campos: { nome: 'Vermífugo K', categoria: 'VERMIFUGO', unidade: 'mL', controla_estoque: true, estoque_minimo: 10 } });
  const a = s.alerta('ESTOQUE_ABAIXO_DO_MINIMO');
  assert.deepEqual([a.ids, a.gravidade, a.acao.rota], [[p.product_id], 'MEDIA', 'sanidade/produtos']);
  assert.match(a.mensagem, /Vermífugo K/);
  s.ok('produto.salvar', { product_id: p.product_id, campos: { estoque_minimo: 0 } });
  assert.equal(s.alerta('ESTOQUE_ABAIXO_DO_MINIMO'), null);
});

test('financeiro: vencidos e a vencer pela lista de títulos (fonte única, o mesmo número no Início e no Financeiro), a baixa resolve; o saldo projetado sem o saldo inicial é não avaliado com a ação das configurações', () => {
  const s = montar('2026-07-10');
  rebanho(s, [macho('701')]);
  const r = s.ok('evento.registrar', avulso(s, { valor: 9000, descricao: 'Energia' }, [{ data_vencimento: '2026-06-10' }, { data_vencimento: '2026-07-14' }]));
  let l = s.lista();
  conferirForma(l);
  const titV = s.consulta('financeiro.titulos', { situacao: 'VENCIDOS' }).itens.filter((x) => !x.retida_pelo_comprador);
  const v = l.alertas.find((a) => a.codigo === 'PARCELA_VENCIDA');
  assert.deepEqual([v.n, v.ids, v.data_referencia], [titV.length, titV.map((x) => x.parcela_id), '2026-06-10']);
  const av = l.alertas.find((a) => a.codigo === 'PARCELA_A_VENCER');
  assert.deepEqual([av.data_referencia, av.gravidade], ['2026-07-14', 'MEDIA']);
  // O Início pede o painel com os alertas numa consulta só: a mesma lista, os mesmos números.
  const d = s.consulta('dashboard.obter', { com_alertas: true });
  assert.deepEqual(S.js(d.alertas), S.js(l));
  assert.ok(d.itens, 'o painel vem junto');
  // O bootstrap leva a mesma lista.
  assert.deepEqual(S.js(s.consulta('sistema.bootstrap', {}).alertas), S.js(l));
  // Saldo projetado: sem o saldo inicial, não avaliado (agora também no Início), com a ação que resolve.
  const n = l.nao_avaliados.find((a) => a.codigo === 'SALDO_PROJETADO_NEGATIVO');
  assert.deepEqual([n.motivo, n.grupo, n.acao.rota], ['DADOS_INSUFICIENTES', 'FINANCEIRO', 'config/parametros']);
  // A baixa da vencida resolve.
  const parc = s.tabela('PARCELAS').filter((p) => p.financial_id === s.finDo(r.event_id)[0].financial_id).sort((a, b) => a.parcela_num - b.parcela_num);
  s.ok('parcela.baixar', { parcela_id: parc[0].parcela_id, data_pagamento: '2026-07-10' });
  l = s.lista();
  assert.equal(l.alertas.find((a) => a.codigo === 'PARCELA_VENCIDA'), undefined);
  s.ok('config.salvar', { valores: { caixa_saldo_inicial: '1000', caixa_saldo_inicial_data: '2026-07-01' } });
  assert.equal(s.nao('SALDO_PROJETADO_NEGATIVO'), null, 'com o saldo inicial, avaliado');
});

test('sistema: backup (sem cópia, atrasado, feito), integridade com erro e importação incompleta, com a data de referência e a ação', () => {
  const s = montar('2026-07-10');
  const ids = rebanho(s, [macho('801')]);
  let b = s.alerta('BACKUP_ATRASADO');
  assert.deepEqual([b.gravidade, b.data_referencia, b.acao.rota], ['ALTA', null, 'config/sistema']);
  s.backup();
  assert.equal(s.alerta('BACKUP_ATRASADO'), null, 'o backup resolve');
  s.hoje('2026-07-20');
  b = s.alerta('BACKUP_ATRASADO');
  assert.equal(b.data_referencia, '2026-07-10', 'o dia do último backup');
  s.backup();
  // Integridade com erro: a edição à mão acusada pela verificação; a verificação limpa resolve.
  s.editar('ANIMAIS', ids[0], 'sexo', 'X');
  s.integridade();
  const i = s.alerta('INTEGRIDADE_COM_ERRO');
  assert.deepEqual([i.gravidade, i.data_referencia, i.acao.rota], ['ALTA', '2026-07-20', 'config/sistema']);
  s.editar('ANIMAIS', ids[0], 'sexo', 'M');
  s.integridade();
  assert.equal(s.alerta('INTEGRIDADE_COM_ERRO'), null);
  // Importação interrompida: a linha IMPORTANDO; a ação abre a importação.
  const imp = S.id(0x1a);
  s.gas.exec(() => s.G.Database.abrir(s.banco(), { primitiva: s.primitiva() }).anexar({ IMPORTACOES: [
    { import_id: imp, tipo: 'ANIMAIS', arquivo_nome: 'rebanho.csv', arquivo_hash: 'h1', status: 'IMPORTANDO', modo: 'TOTAL', created_by: S.USUARIO, created_at: '2026-07-18T12:00:00.000Z' },
  ] }));
  const ii = s.alerta('IMPORTACAO_INCOMPLETA');
  assert.deepEqual([ii.gravidade, ii.data_referencia, ii.acao.rota, ii.pode_ciencia], ['ALTA', '2026-07-18', 'importar/' + imp, false]);
});

test('ciência: "já vi" guarda fora da planilha (sem gravar dado), tira da contagem e volta quando o alerta muda; "mostrar de novo"; gravidade alta não aceita; o não avaliado aceita', () => {
  const s = montar('2026-07-10');
  rebanho(s, [macho(undefined)]);
  s.ok('evento.registrar', avulso(s, { valor: 9000, descricao: 'Energia' }, [{ data_vencimento: '2026-07-15' }]));
  const v0 = s.versao();
  const antes = s.lista();
  // Backup (alta), a vencer, sem pesagem, sem brinco e o saldo não avaliado.
  assert.deepEqual([antes.contagem.pendentes, antes.contagem.vistos], [5, 0], JSON.stringify(antes.contagem));
  let l = s.ciencia({ codigo: 'SEM_BRINCO' });
  conferirForma(l);
  const sb = l.alertas.find((a) => a.codigo === 'SEM_BRINCO');
  assert.deepEqual([sb.ciente, typeof sb.ciente_em], [true, 'string']);
  assert.deepEqual([l.contagem.pendentes, l.contagem.vistos], [4, 1]);
  assert.equal(s.versao(), v0, 'a ciência não grava na planilha');
  assert.ok(s.props()['ALERTAS_CIENCIA:' + s.banco()], 'guardada nas propriedades');
  assert.deepEqual(s.lista().alertas.find((a) => a.codigo === 'SEM_BRINCO').ciente, true, 'a consulta seguinte respeita a ciência');
  // O alerta muda (outro animal sem brinco): volta a aparecer como pendente.
  rebanho(s, [macho(undefined)]);
  assert.equal(s.alerta('SEM_BRINCO').ciente, false);
  s.ciencia({ codigo: 'SEM_BRINCO' });
  l = s.ciencia({ codigo: 'SEM_BRINCO', ciente: false });
  assert.equal(l.alertas.find((a) => a.codigo === 'SEM_BRINCO').ciente, false, 'mostrar de novo');
  // Gravidade alta não aceita "já vi"; código fora da lista e não avaliado inexistente são recusados.
  assert.match(s.recusa('alerta.ciencia', { codigo: 'BACKUP_ATRASADO' }, 'VALIDATION').message, /não pode ser deixado de lado/);
  s.recusa('alerta.ciencia', { codigo: 'PRENHEZ_VENCIDA' }, 'VALIDATION');
  s.recusa('alerta.ciencia', { codigo: 'SEM_BRINCO', nao_avaliado: true }, 'VALIDATION');
  s.recusa('alerta.ciencia', {}, 'VALIDATION');
  // Não avaliado (o saldo inicial que o dono não quer informar): aceita.
  l = s.ciencia({ codigo: 'SALDO_PROJETADO_NEGATIVO', nao_avaliado: true });
  assert.equal(l.nao_avaliados.find((a) => a.codigo === 'SALDO_PROJETADO_NEGATIVO').ciente, true);
  // Resolvido, a ciência sai na próxima gravação (não volta "já vista" se o alerta reaparecer).
  s.ciencia({ codigo: 'SEM_BRINCO' });
  const brincos = s.tabela('ANIMAIS').filter((a) => !a.brinco).map((a) => a.animal_id);
  s.ok('evento.registrar', { tipo: 'IDENTIFICACAO', subtipo: 'PRIMEIRA_IDENTIFICACAO', campos: { event_date: '2026-07-10', tipo_identificacao: 'BRINCO' }, animais: brincos.map((animal_id, k) => ({ animal_id, codigo: String(9001 + k) })) });
  l = s.ciencia({ codigo: 'PARCELA_A_VENCER' });
  const guardada = JSON.parse(s.props()['ALERTAS_CIENCIA:' + s.banco()]);
  assert.deepEqual(Object.keys(guardada).sort(), ['A:PARCELA_A_VENCER', 'N:SALDO_PROJETADO_NEGATIVO']);
});

test('ciência ilegível nas propriedades: a lista sai inteira, sem nada como visto, com o aviso', () => {
  const s = montar('2026-07-10');
  rebanho(s, [macho(undefined)]);
  s.gas.props.script._data.set('ALERTAS_CIENCIA:' + s.banco(), '{quebrado');
  const l = s.lista();
  conferirForma(l);
  assert.ok(l.alertas.every((a) => a.ciente === false));
  assert.match(l.aviso_ciencia, /Não foi possível ler o que já foi visto/);
  // A próxima ciência regrava por cima.
  const l2 = s.ciencia({ codigo: 'SEM_BRINCO' });
  assert.deepEqual([l2.aviso_ciencia, l2.alertas.find((a) => a.codigo === 'SEM_BRINCO').ciente], [null, true]);
});

test('regras de tempo: a consulta é de hoje (outra data é recusada); com o relógio, o a vencer vira vencido só depois do vencimento', () => {
  const s = montar('2026-07-10');
  rebanho(s, [macho('901')]);
  s.ok('evento.registrar', avulso(s, { valor: 9000 }, [{ data_vencimento: '2026-07-12' }]));
  assert.match(s.recusa('alerta.listar', { data: '2026-07-01' }, 'VALIDATION').message, /só de hoje/);
  assert.equal(s.consulta('alerta.listar', { data: '2026-07-10' }).data, '2026-07-10');
  s.recusa('alerta.listar', { data: '10/07/2026' }, 'VALIDATION');
  s.recusa('dashboard.obter', { com_alertas: 'sim' }, 'VALIDATION');
  assert.ok(s.alerta('PARCELA_A_VENCER'));
  s.hoje('2026-07-12');
  assert.deepEqual([s.alerta('PARCELA_A_VENCER').data_referencia, s.alerta('PARCELA_VENCIDA')], ['2026-07-12', null], 'no dia do vencimento ainda não venceu');
  s.hoje('2026-07-13');
  const l = s.lista();
  assert.deepEqual([l.alertas.find((a) => a.codigo === 'PARCELA_VENCIDA').data_referencia, l.alertas.find((a) => a.codigo === 'PARCELA_A_VENCER')], ['2026-07-12', undefined]);
});

test('todo tipo tem o catálogo: título, grupo, gravidade e ação; o código desconhecido (alerta novo de outro módulo) cai no padrão sem sumir', () => {
  const s = montar('2026-07-10');
  const T = s.G.AlertService;
  s.G.InventoryService.ALERTAS.concat(['SEM_PESAGEM', 'PASTO_ACIMA_DA_CAPACIDADE', 'ESTOQUE_ABAIXO_DO_MINIMO']).forEach((cod) => {
    const t = S.js(T.tipo(cod));
    assert.ok(t.titulo && t.grupo && GRAVIDADES.includes(t.gravidade) && t.acao.rota, cod + ': ' + JSON.stringify(t));
    assert.equal(t.conhecido, true, cod);
  });
  const d = S.js(T.tipo('ALGO_NOVO'));
  assert.deepEqual([d.conhecido, d.gravidade, d.grupo], [false, 'MEDIA', 'SISTEMA']);
});
