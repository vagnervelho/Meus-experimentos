'use strict';
/**
 * Fase 4, E4.7 (CONTRATOS, seção 59): o fechamento do período financeiro como comando auditado (fechar e reabrir o mês, com a
 * justificativa; a mesma regra no parâmetro gravado direto), a política do período fechado em todo caminho desta fase (o avulso,
 * a baixa, o desdobramento, o rateio, o preço de referência e o valor de abertura) e os alertas financeiros (títulos vencidos e a
 * vencer na semana, saldo projetado negativo, rateio desatualizado, lançamento sem conta) — pela api(), com a integridade, a
 * projeção e a identidade das três visões conferidas depois de cada comando.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');

const TODOS = ['POSSIVEL_DUPLICIDADE', 'LOTACAO_ACIMA_DA_CAPACIDADE', 'VALOR_DIVERGENTE', 'RATEIO_SEM_PESO', 'CARENCIA_ATIVA', 'RATEIO_BASE_ZERO'];
const PB = TODOS.concat(['PERIODO_BLOQUEADO']);

function montar(dia) {
  const s = S.sistema();
  hoje(s, dia || '2026-07-10');
  s.api = (rota, dados, av, extra) => S.js(s.gas.exec(() => s.G.api(Object.assign({ rota, dados: dados || {}, idempotencyKey: 'k-' + Math.random(), avisosAceitos: av || TODOS }, extra || {}))));
  s.ok = (rota, dados, av, extra) => { const r = s.api(rota, dados, av, extra); assert.equal(r.ok, true, rota + ': ' + String(JSON.stringify(r.error)).slice(0, 1500)); semErro(s, rota); return r.data; };
  s.falha = (rota, dados, av) => { const v = s.versao(); const r = s.api(rota, dados, av); assert.equal(r.ok, false, rota + ' deveria ser recusado'); assert.equal(s.versao(), v, 'a recusa não grava nada'); return r.error; };
  s.versao = () => Number(s.props()['DATA_VERSION:' + s.banco()] || 0);
  s.conta = (cod) => s.tabela('PLANO_CONTAS').find((x) => x.codigo === cod).conta_id;
  s.finDo = (eid) => s.tabela('FINANCEIRO').filter((f) => f.event_id === eid);
  s.parcelas = (fid) => s.tabela('PARCELAS').filter((p) => p.financial_id === fid);
  s.fechado = () => (s.tabela('CONFIGURACOES').find((c) => c.chave === 'fin_bloqueio_ate') || {}).valor || null;
  s.alertas = () => s.ok('alerta.listar', {});
  s.alerta = (cod) => s.alertas().alertas.find((a) => a.codigo === cod) || null;
  return s;
}
function hoje(s, d) { s.gas.clock.now = Date.parse(d + 'T15:00:00.000Z'); }
function semErro(s, onde) {
  const rel = s.integridade();
  assert.deepEqual(rel.achados.filter((a) => a.severidade === 'ERRO').slice(0, 3), [], 'integridade sem erro: ' + onde);
  s.conferirProjecoes(onde);
}
const codigos = (e) => (e.details || []).map((d) => d.codigo);
function rebanho(s, n) {
  const animais = [];
  for (let i = 0; i < (n || 3); i++) animais.push(S.bicho({ brinco: String(101 + i), sexo: 'M', data_nascimento: '2024-06-01', data_nascimento_confianca: 'CONFIRMADA' }));
  const r = s.ok('evento.registrar', S.entradaInicial(animais, { event_date: S.D0 }));
  return { evento: r.event_id, ids: s.tabela('ANIMAIS').filter((a) => a.evento_origem_id === r.event_id).sort((a, b) => (a.codigo_interno < b.codigo_interno ? -1 : 1)).map((a) => a.animal_id) };
}
function avulso(s, campos, parcelas) {
  return { tipo: 'LANCAMENTO_FINANCEIRO', campos: Object.assign({ event_date: '2026-05-10', conta_id: s.conta('COMBUSTIVEL'), valor: 30000 }, campos || {}), parcelas: parcelas || [{ data_vencimento: '2026-05-20' }] };
}
const fechar = (s, mes, just) => s.ok('financeiro.fechamento', { acao: 'FECHAR', mes, justificativa: just === undefined ? 'Conferido com o extrato' : just });
const reabrir = (s, mes, just) => s.ok('financeiro.fechamento', { acao: 'REABRIR', mes, justificativa: just === undefined ? 'Nota atrasada' : just });
/** O aviso do período fechado: pedido sem o aceite, recusado sem a justificativa, aceito com ela. */
function pedeBloqueio(s, rota, dados, onde) {
  const r = s.api(rota, dados, TODOS);
  assert.equal(r.ok, false, onde + ': deveria pedir a confirmação');
  assert.equal(r.error.code, 'NEEDS_CONFIRMATION', onde + ': ' + String(JSON.stringify(r.error)).slice(0, 600));
  assert.ok(codigos(r.error).includes('PERIODO_BLOQUEADO'), onde + ': ' + JSON.stringify(codigos(r.error)));
  // Nos comandos dos títulos, a justificativa do pedido (desfazer, dividir) vale também como a do aviso (um campo só na tela).
  if (/^parcela\./.test(rota) && dados.justificativa) return s.ok(rota, dados, PB);
  assert.deepEqual(codigos(s.falha(rota, dados, PB)), ['CAMPO_OBRIGATORIO'], onde + ': sem a justificativa');
  return s.ok(rota, Object.assign({}, dados, { justificativa_aviso: 'Ajuste do fechamento (' + onde + ')' }), PB);
}
function naoPede(s, rota, dados, onde) {
  const r = s.api(rota, dados, TODOS);
  assert.equal(r.ok, true, onde + ': ' + String(JSON.stringify(r.error)).slice(0, 600));
  semErro(s, onde);
  return r.data;
}

// ------------------------------------------------------------------ o comando do mês ----
test('fechar e reabrir o mês: a data do fechamento, as recusas (o mês em andamento, o já fechado, o aberto, sem justificativa, mal escrito), a auditoria com a justificativa, o histórico e a mesma regra no parâmetro gravado direto', () => {
  const s = montar('2026-07-10');
  rebanho(s, 2);
  // O mês em andamento não fecha; o mês sem justificativa não fecha; a ação e o mês mal escritos.
  assert.deepEqual(codigos(s.falha('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-07', justificativa: 'x' })), ['DATA_FUTURA']);
  assert.match(s.falha('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-07', justificativa: 'x' }).message, /julho de 2026 ainda não terminou: ele pode ser fechado a partir de 01\/08\/2026/);
  assert.deepEqual(codigos(s.falha('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-06' })), ['CAMPO_OBRIGATORIO']);
  assert.deepEqual(codigos(s.falha('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-06', justificativa: '   ' })), ['CAMPO_OBRIGATORIO']);
  assert.deepEqual(codigos(s.falha('financeiro.fechamento', { acao: 'FECHAR_TUDO', mes: '2026-06', justificativa: 'x' })), ['VALOR_FORA_DA_LISTA']);
  assert.deepEqual(codigos(s.falha('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-13', justificativa: 'x' })), ['FORMATO_INVALIDO']);
  assert.deepEqual(codigos(s.falha('financeiro.fechamento', { acao: 'FECHAR', justificativa: 'x' })), ['CAMPO_OBRIGATORIO']);
  assert.deepEqual(codigos(s.falha('financeiro.fechamento', { acao: 'REABRIR', mes: '2026-03', justificativa: 'x' })), ['PERIODO_ABERTO']);
  // Fechar maio fecha tudo até 31/05; abril já está dentro; reabrir março devolve o fechamento a 28/02.
  const r1 = fechar(s, '2026-05', 'Conferido com o extrato de maio');
  assert.deepEqual(r1, { acao: 'FECHAR', mes: '2026-05', fechado_ate_antes: null, fechado_ate: '2026-05-31' });
  assert.equal(s.fechado(), '2026-05-31');
  assert.match(s.falha('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-04', justificativa: 'x' }).message, /já está fechado até 31\/05\/2026: abril de 2026 já está dentro/);
  fechar(s, '2026-06');
  assert.equal(s.fechado(), '2026-06-30');
  assert.deepEqual(reabrir(s, '2026-03', 'Faltou a nota da vacina'), { acao: 'REABRIR', mes: '2026-03', fechado_ate_antes: '2026-06-30', fechado_ate: '2026-02-28' });
  assert.deepEqual(codigos(s.falha('financeiro.fechamento', { acao: 'REABRIR', mes: '2026-04' })), ['PERIODO_ABERTO']);
  // Reabrir o mês do marco zero: nenhum mês fica fechado (a véspera é antes do marco zero).
  assert.deepEqual(reabrir(s, '2026-01').fechado_ate, null);
  assert.equal(s.fechado(), null);
  // A mesma chave e o mesmo pedido: duplicado, com a resposta do original.
  const pedido = { rota: 'financeiro.fechamento', dados: { acao: 'FECHAR', mes: '2026-02', justificativa: 'De novo' }, idempotencyKey: 'chave-fixa', avisosAceitos: [] };
  const a = S.js(s.gas.exec(() => s.G.api(pedido)));
  const b = S.js(s.gas.exec(() => s.G.api(pedido)));
  assert.equal(a.ok && b.ok, true);
  assert.equal(b.meta.duplicado, true);
  assert.deepEqual(b.data, a.data);
  // A auditoria: cada mudança com o valor de antes, o novo e a justificativa; o histórico da tela, do mais recente ao mais antigo.
  const aud = s.tabela('AUDITORIA').filter((l) => l.entidade === 'CONFIGURACOES' && l.entity_id === 'fin_bloqueio_ate' && l.campo === 'valor');
  assert.deepEqual(aud.map((l) => [l.valor_anterior || null, l.valor_novo || null, l.justificativa]), [
    [null, '2026-05-31', 'Conferido com o extrato de maio'], ['2026-05-31', '2026-06-30', 'Conferido com o extrato'],
    ['2026-06-30', '2026-02-28', 'Faltou a nota da vacina'], ['2026-02-28', null, 'Nota atrasada'], [null, '2026-02-28', 'De novo'],
  ]);
  const est = s.ok('financeiro.periodos', {});
  assert.deepEqual(est.historico.map((x) => [x.acao, x.de, x.para]), [['FECHOU', null, '2026-02-28'], ['REABRIU', '2026-02-28', null], ['REABRIU', '2026-06-30', '2026-02-28'], ['FECHOU', '2026-05-31', '2026-06-30'], ['FECHOU', null, '2026-05-31']]);
  assert.equal(est.historico[0].usuario, S.USUARIO);
  // O parâmetro gravado direto (config.salvar): a mesma regra — a data futura e a falta da justificativa recusadas.
  assert.deepEqual(codigos(s.falha('config.salvar', { valores: { fin_bloqueio_ate: '2026-07-11' }, justificativa: 'x' })), ['DATA_FUTURA']);
  assert.deepEqual(codigos(s.falha('config.salvar', { valores: { fin_bloqueio_ate: '2026-07-05' } })), ['CAMPO_OBRIGATORIO']);
  assert.deepEqual(codigos(s.falha('config.salvar', { valores: { fin_bloqueio_ate: null } })), ['CAMPO_OBRIGATORIO']);
  s.ok('config.salvar', { valores: { fin_bloqueio_ate: '2026-07-10' }, justificativa: 'Fechado hoje, depois do acerto' });
  assert.equal(s.fechado(), '2026-07-10');
  // O parâmetro igual ao de hoje não grava nada (e não pede justificativa).
  const v = s.versao();
  s.ok('config.salvar', { valores: { fin_bloqueio_ate: '2026-07-10' } });
  assert.equal(s.versao(), v);
});

test('a tela do fechamento (financeiro.periodos): os meses do marco zero até hoje com a situação, o que fechar e reabrir faria (a mesma conta do comando), o resultado e o caixa do mês (os da conciliação) e os títulos do mês em aberto', () => {
  const s = montar('2026-04-15');
  rebanho(s, 2);
  const r = s.ok('evento.registrar', avulso(s, { event_date: '2026-02-10', valor: 50000 }, [{ data_vencimento: '2026-02-20', pago_em: '2026-02-20' }, { data_vencimento: '2026-03-20' }]));
  s.ok('evento.registrar', avulso(s, { event_date: '2026-03-05', conta_id: s.conta('RECEITAS_EXTRAORDINARIAS'), valor: 10000, descricao: 'Venda de esterco' }, [{ data_vencimento: '2026-03-05', pago_em: '2026-03-05' }]));
  fechar(s, '2026-02');
  const est = s.ok('financeiro.periodos', {});
  assert.equal(est.fechado_ate, '2026-02-28');
  assert.equal(est.marco_zero, S.D0);
  assert.equal(est.fecha, true);
  assert.deepEqual(est.meses.map((m) => [m.mes, m.situacao, m.fechar.pode, m.reabrir.pode]), [
    ['2026-04', 'EM_ANDAMENTO', false, false], ['2026-03', 'ABERTO', true, false], ['2026-02', 'FECHADO', false, true], ['2026-01', 'FECHADO', false, true],
  ]);
  const conc = s.ok('financeiro.conciliacao', { ate: '2026-04-15' });
  est.meses.forEach((m) => {
    const c = conc.meses.find((x) => x.mes === m.mes);
    if (!c) { assert.deepEqual([m.resultado, m.caixa], [0, 0], m.mes); return; }
    assert.equal(m.caixa, c.caixa.liquido, 'caixa de ' + m.mes);
  });
  const fev = est.meses.find((m) => m.mes === '2026-02');
  assert.deepEqual([fev.lancamentos, fev.resultado, fev.caixa], [1, -50000, -25000]);
  const mar = est.meses.find((m) => m.mes === '2026-03');
  assert.deepEqual([mar.lancamentos, mar.resultado, mar.caixa, mar.em_aberto], [1, 10000, 10000, { n: 1, a_pagar: 25000, a_receber: 0 }]);
  assert.equal(mar.fechar.ate, '2026-03-31');
  assert.match(mar.fechar.mensagem, /fica fechado até 31\/03\/2026 \(hoje, até 28\/02\/2026\)/);
  assert.equal(fev.reabrir.ate, '2026-01-31');
  assert.equal(est.meses.find((m) => m.mes === '2026-01').reabrir.ate, null);
  // A tela diz o mesmo que o comando faz.
  assert.equal(fechar(s, '2026-03').fechado_ate, mar.fechar.ate);
  assert.ok(r.event_id);
  // Sem marco zero: nenhum mês, com o motivo.
  const t = S.sistema({ semCadastro: true });
  hoje(t, '2026-04-15');
  const e = S.js(t.gas.exec(() => t.G.api({ rota: 'financeiro.periodos', dados: {}, idempotencyKey: 'x' })));
  assert.deepEqual([e.ok, e.data.motivo, e.data.meses], [true, 'DADOS_INSUFICIENTES', []]);
});

test('fechar e reabrir não mudam número nenhum: o resultado, o fluxo, os títulos e a conciliação de antes e de depois são os mesmos', () => {
  const s = montar('2026-06-15');
  rebanho(s, 3);
  s.ok('evento.registrar', avulso(s, { event_date: '2026-03-10', valor: 90000 }, [{ data_vencimento: '2026-03-20', pago_em: '2026-03-20' }, { data_vencimento: '2026-04-20' }, { data_vencimento: '2026-07-20' }]));
  const fotos = () => ({
    res: s.ok('financeiro.resultado', { ano: '2026' }), fluxo: s.ok('financeiro.fluxoCaixa', { agrupar: 'MES' }), tit: s.ok('financeiro.titulos', {}),
    conc: s.ok('financeiro.conciliacao', { ate: '2026-05-31' }), custos: s.ok('financeiro.custosAnimal', { data: '2026-05-31' }),
  });
  const antes = fotos();
  fechar(s, '2026-04');
  assert.deepEqual(fotos(), antes, 'fechar não muda os números');
  reabrir(s, '2026-02');
  assert.deepEqual(fotos(), antes, 'reabrir não muda os números');
});

// ------------------------------------------------------------------ a política em todo caminho ----
test('período fechado pelo comando do mês: o avulso (registro, retroativo, mesmo dia, correção, correção do substituto, estorno com e sem dependente, estorno da correção) pede PERIODO_BLOQUEADO com justificativa; o lançamento depois do fechamento não pede; reaberto, nada pede', () => {
  const s = montar('2026-07-10');
  const { ids } = rebanho(s, 3);
  const base = s.ok('evento.registrar', avulso(s, { event_date: '2026-05-10', descricao: 'Diesel de maio' }));
  const depois = s.ok('evento.registrar', avulso(s, { event_date: '2026-06-10', descricao: 'Diesel de junho' }, [{ data_vencimento: '2026-06-20' }]));
  fechar(s, '2026-05');
  // Registro retroativo (antes do que já está gravado) e no mesmo dia do fechamento.
  pedeBloqueio(s, 'evento.registrar', avulso(s, { event_date: '2026-04-02', valor: 1500 }, [{ data_vencimento: '2026-04-02' }]), 'retroativo');
  pedeBloqueio(s, 'evento.registrar', avulso(s, { event_date: '2026-05-31', valor: 1500 }, [{ data_vencimento: '2026-06-02' }]), 'último dia do fechamento');
  naoPede(s, 'evento.registrar', avulso(s, { event_date: '2026-06-01', valor: 1500 }, [{ data_vencimento: '2026-06-02' }]), 'depois do fechamento');
  // Correção do lançamento do período fechado (também a que só muda a anotação: cancela e cria o lançamento) e do substituto.
  const c1 = pedeBloqueio(s, 'evento.corrigir', { event_id: base.event_id, justificativa: 'Valor certo', mudanca: { campos: { valor: 31000 } } }, 'correção');
  const c2 = pedeBloqueio(s, 'evento.corrigir', { event_id: c1.event_id, justificativa: 'Anotação', mudanca: { campos: { notes: 'conferido' } } }, 'correção do substituto');
  // A correção que leva o lançamento de depois para dentro do período fechado pede; a que fica depois, não.
  pedeBloqueio(s, 'evento.corrigir', { event_id: depois.event_id, justificativa: 'Era de maio', mudanca: { campos: { event_date: '2026-05-28' } } }, 'correção para dentro do fechamento');
  // Estorno da correção (o lançamento do substituto é cancelado; o do original volta — os dois em maio).
  pedeBloqueio(s, 'evento.estornar', { event_id: c2.event_id, justificativa: 'Correção errada' }, 'estorno da correção');
  // Estorno com dependente: o lançamento rateado por um RATEIO que vale é recusado antes (RATEIO_DEPENDENTE); sem ele, pede.
  const arr = s.ok('evento.registrar', avulso(s, { event_date: '2026-06-01', conta_id: s.conta('MANUTENCAO_PASTOS'), valor: 9000, descricao: 'Cerca' }, [{ data_vencimento: '2026-06-05' }]));
  const fin = s.finDo(arr.event_id)[0];
  const rat = s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-06-02', financial_id: fin.financial_id, escopo_tipo: 'REBANHO', criterio: 'CABECAS', data_base: '2026-06-01' } });
  fechar(s, '2026-06');
  assert.deepEqual(codigos(s.falha('evento.estornar', { event_id: arr.event_id, justificativa: 'x', justificativa_aviso: 'x' }, PB)), ['RATEIO_DEPENDENTE']);
  pedeBloqueio(s, 'evento.estornar', { event_id: rat.event_id, justificativa: 'Rateio errado' }, 'estorno do rateio');
  pedeBloqueio(s, 'evento.estornar', { event_id: arr.event_id, justificativa: 'Lançado em dobro' }, 'estorno sem o dependente');
  // Reaberto, nada pede.
  reabrir(s, '2026-01');
  naoPede(s, 'evento.registrar', avulso(s, { event_date: '2026-04-03', valor: 700 }, [{ data_vencimento: '2026-04-03' }]), 'reaberto');
  assert.equal(ids.length, 3);
});

test('período fechado: a baixa e o desfazer com o pagamento até o fechamento, a baixa em parte, e a divisão da parcela no dia fechado pedem PERIODO_BLOQUEADO; a divisão depois do fechamento não pede; a política BLOQUEIA recusa e IGNORA não pede', () => {
  const s = montar('2026-07-10');
  rebanho(s, 2);
  const r = s.ok('evento.registrar', avulso(s, { event_date: '2026-05-02', valor: 60000, descricao: 'Sal mineral' }, [{ data_vencimento: '2026-05-20' }, { data_vencimento: '2026-06-20' }, { data_vencimento: '2026-07-20' }]));
  const fid = s.finDo(r.event_id)[0].financial_id;
  const ps = () => s.parcelas(fid).filter((p) => p.status !== 'CANCELADA').sort((a, b) => (a.data_vencimento < b.data_vencimento ? -1 : a.data_vencimento > b.data_vencimento ? 1 : a.valor - b.valor));
  fechar(s, '2026-05');
  // A baixa com o pagamento no período fechado; a de depois não pede.
  pedeBloqueio(s, 'parcela.baixar', { parcela_id: ps()[0].parcela_id, data_pagamento: '2026-05-25' }, 'baixa no fechamento');
  naoPede(s, 'parcela.baixar', { parcela_id: ps()[1].parcela_id, data_pagamento: '2026-06-21' }, 'baixa depois');
  // O desfazer da baixa de dentro do fechamento pede; o de depois, não.
  pedeBloqueio(s, 'parcela.desfazerBaixa', { parcela_id: ps()[0].parcela_id, justificativa: 'Cheque devolvido' }, 'desfazer no fechamento');
  naoPede(s, 'parcela.desfazerBaixa', { parcela_id: ps()[1].parcela_id, justificativa: 'Lançado na parcela errada' }, 'desfazer depois');
  // A baixa em parte com o pagamento no fechamento (o desdobramento com a parcela paga).
  pedeBloqueio(s, 'parcela.baixar', { parcela_id: ps()[0].parcela_id, data_pagamento: '2026-05-30', valor: 5000 }, 'baixa em parte no fechamento');
  // A divisão (desdobramento) registrada hoje, depois do fechamento: não muda nada pedido até ele.
  naoPede(s, 'parcela.desdobrar', { parcela_id: ps()[2].parcela_id, quantas: 2, primeiro: '2026-07-20', justificativa: 'Renegociado' }, 'divisão depois do fechamento');
  // Com o fechamento até hoje (o parâmetro gravado direto), a divisão de hoje troca os títulos do dia fechado: pede.
  s.ok('config.salvar', { valores: { fin_bloqueio_ate: '2026-07-10' }, justificativa: 'Fechado hoje' });
  const aberta = ps().find((p) => p.status === 'ABERTA' && p.data_vencimento >= '2026-07-20');
  pedeBloqueio(s, 'parcela.desdobrar', { parcela_id: aberta.parcela_id, quantas: 2, primeiro: '2026-08-20', justificativa: 'Renegociado de novo' }, 'divisão no dia fechado');
  // A política: BLOQUEIA recusa (VALIDATION com o código); IGNORA não pede.
  s.ok('config.salvar', { valores: { avisos_politica: '{"PERIODO_BLOQUEADO":"BLOQUEIA"}' } });
  const bl = s.falha('parcela.baixar', { parcela_id: ps().find((p) => p.status === 'ABERTA').parcela_id, data_pagamento: '2026-07-10', justificativa_aviso: 'x' }, PB);
  assert.deepEqual([bl.code, codigos(bl)], ['VALIDATION', ['PERIODO_BLOQUEADO']]);
  s.ok('config.salvar', { valores: { avisos_politica: '{"PERIODO_BLOQUEADO":"IGNORA"}' } });
  naoPede(s, 'parcela.baixar', { parcela_id: ps().find((p) => p.status === 'ABERTA').parcela_id, data_pagamento: '2026-07-10' }, 'IGNORA');
});

test('período fechado: o rateio datado até o fechamento pede; o valor de abertura do rebanho inicial (a correção que o põe) pede; o preço de referência com vigência até o fechamento pede (pela trava, em qualquer comando que grave a tabela de preços)', () => {
  const s = montar('2026-07-10');
  const { evento, ids } = rebanho(s, 3);
  const r = s.ok('evento.registrar', avulso(s, { event_date: '2026-05-02', conta_id: s.conta('MANUTENCAO_PASTOS'), valor: 9000, descricao: 'Cerca' }));
  const fid = s.finDo(r.event_id)[0].financial_id;
  fechar(s, '2026-05');
  pedeBloqueio(s, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-05-15', financial_id: fid, escopo_tipo: 'REBANHO', criterio: 'CABECAS', data_base: '2026-05-15', justificativa_rateio: 'Re-rateio' } }, 'rateio no fechamento');
  naoPede(s, 'evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-06-02', financial_id: fid, escopo_tipo: 'REBANHO', criterio: 'CABECAS', data_base: '2026-06-01', justificativa_rateio: 'Re-rateio de junho' } }, 'rateio depois');
  // O valor de abertura (o lançamento do saldo de abertura nasce no marco zero, dentro do fechamento).
  const ent = s.ok('evento.obter', { event_id: evento }).correcao;
  const animais = ent.animais.map((a, i) => Object.assign({}, a, i === 0 ? { valor_abertura: 250000 } : {}));
  pedeBloqueio(s, 'evento.corrigir', Object.assign({}, ent, { event_id: evento, animais, justificativa: 'Valor de abertura do touro' }), 'valor de abertura');
  assert.equal(s.tabela('FINANCEIRO').filter((f) => f.status === 'ATIVO' && f.valor === 250000).length, 1);
  // O preço de referência: um comando que grava uma linha de TABELA_PRECOS (pela auditoria, como o preco.salvar) com a vigência
  // até o fechamento pede a confirmação na trava; com a vigência depois, não.
  const cat = s.tabela('CATEGORIAS')[0].category_id;
  const comandoPreco = (vigencia, extra) => S.js(s.gas.exec(() => {
    const ctx = s.G.Api.contexto({ usuario: S.USUARIO });
    try {
      return { ok: true, data: s.G.UnitOfWork.run(ctx, Object.assign({
        rota: 'teste.preco', idempotencyKey: 'preco-' + vigencia + '-' + Math.random(), dados: extra || {}, avisosAceitos: extra ? ['PERIODO_BLOQUEADO'] : [], reads: ['TABELA_PRECOS', 'CATEGORIAS', 'CONFIGURACOES'],
        tratador: (tx) => { s.G.AuditService.criacao(tx, 'TABELA_PRECOS', tx.novoId(), { escopo: 'CATEGORIA', category_id: cat, base: 'CABECA', valor: 300000, vigencia_inicio: vigencia }, 'Cotação regional'); return { resumo: { vigencia } }; },
      })).dados };
    } catch (e) { return { ok: false, error: { code: e.code, details: e.details || [] } }; }
  }));
  const p1 = comandoPreco('2026-05-01');
  assert.deepEqual([p1.ok, p1.error && p1.error.code, codigos(p1.error || {})], [false, 'NEEDS_CONFIRMATION', ['PERIODO_BLOQUEADO']]);
  assert.match(p1.error.details[0].mensagem || '', /preço de referência que este comando grava vale a partir de 01\/05\/2026/);
  assert.deepEqual(codigos(comandoPreco('2026-05-01', {}).error), ['CAMPO_OBRIGATORIO']);
  assert.equal(comandoPreco('2026-05-01', { justificativa_aviso: 'Cotação de maio lançada depois' }).ok, true);
  assert.equal(comandoPreco('2026-06-01').ok, true, 'vigência depois do fechamento: não pede');
  // E pela rota do cadastro de preços (preco.salvar, E4.6): a mesma trava.
  const preco = (vigencia) => ({ campos: { escopo: 'CATEGORIA', category_id: cat, base: 'CABECA', valor: 310000, vigencia_inicio: vigencia }, justificativa: 'Cotação regional' });
  pedeBloqueio(s, 'preco.salvar', preco('2026-05-10'), 'preço no fechamento');
  naoPede(s, 'preco.salvar', preco('2026-06-10'), 'preço depois do fechamento');
  assert.equal(ids.length, 3);
});

// ------------------------------------------------------------------ alertas financeiros ----
test('alertas: títulos vencidos e a vencer na semana (pela mesma conta da lista de títulos; a dedução retida pelo comprador fica fora), por todo caminho — registro, retroativo, baixa, divisão, correção, estorno — e o limite de dias do parâmetro', () => {
  const s = montar('2026-07-10');
  rebanho(s, 2);
  assert.equal(s.alerta('PARCELA_VENCIDA'), null);
  const r = s.ok('evento.registrar', avulso(s, { event_date: '2026-06-01', valor: 90000, descricao: 'Ração' }, [{ data_vencimento: '2026-06-15' }, { data_vencimento: '2026-07-12' }, { data_vencimento: '2026-07-31' }]));
  let v = s.alerta('PARCELA_VENCIDA');
  assert.deepEqual([v.nivel, v.n, v.a_pagar, v.a_receber, v.grupo, v.rota], ['AVISO', 1, 30000, 0, 'FINANCEIRO', 'financeiro/alertas']);
  assert.equal(v.mensagem, '1 título vencido e em aberto: R$ 300,00 a pagar. Venceu em 15/06/2026. Dê a baixa no que já foi pago ou recebido.');
  assert.deepEqual(v.itens.map((x) => [x.lancamento, x.data_vencimento, x.valor, x.dias_atraso]), [['Ração', '2026-06-15', 30000, 25]]);
  let a = s.alerta('PARCELA_A_VENCER');
  assert.deepEqual([a.n, a.a_pagar, a.ate], [1, 30000, '2026-07-17']);
  assert.equal(a.mensagem, '1 título vence até 17/07/2026 (nos próximos 7 dias): R$ 300,00 a pagar.');
  // Os mesmos itens da lista de títulos (a aba A pagar e a receber).
  assert.deepEqual(v.ids, s.ok('financeiro.titulos', { situacao: 'VENCIDOS' }).itens.map((x) => x.parcela_id));
  // Retroativo: a receita de março a receber vencida entra (o mais antigo).
  s.ok('evento.registrar', avulso(s, { event_date: '2026-03-01', conta_id: s.conta('OUTRAS_RECEITAS_OPERACIONAIS'), valor: 12000, descricao: 'Aluguel do curral' }, [{ data_vencimento: '2026-03-10' }]));
  v = s.alerta('PARCELA_VENCIDA');
  assert.deepEqual([v.n, v.a_pagar, v.a_receber], [2, 30000, 12000]);
  assert.match(v.mensagem, /^2 títulos vencidos e em aberto: R\$ 300,00 a pagar e R\$ 120,00 a receber\. O mais antigo venceu em 10\/03\/2026\./);
  // A baixa tira o título do alerta; a divisão do que vence na semana o leva para depois.
  s.ok('parcela.baixar', { parcela_id: v.itens.find((x) => x.tipo === 'RECEITA').parcela_id, data_pagamento: '2026-07-09' });
  assert.deepEqual(s.alerta('PARCELA_VENCIDA').a_receber, 0);
  s.ok('parcela.desdobrar', { parcela_id: a.ids[0], quantas: 2, primeiro: '2026-08-12', justificativa: 'Renegociado' });
  assert.equal(s.alerta('PARCELA_A_VENCER'), null);
  // A correção sem mudança grava os mesmos títulos (as parcelas novas do substituto): o alerta diz o mesmo.
  const antes = s.alerta('PARCELA_VENCIDA');
  const c = s.ok('evento.corrigir', { event_id: r.event_id, justificativa: 'Só a anotação', mudanca: { campos: { notes: 'conferido' } } });
  const depois = s.alerta('PARCELA_VENCIDA');
  assert.deepEqual([depois.n, depois.a_pagar, depois.mensagem], [antes.n, antes.a_pagar, antes.mensagem]);
  // O estorno tira o lançamento do alerta.
  s.ok('evento.estornar', { event_id: c.event_id, justificativa: 'Lançado em dobro' });
  assert.equal(s.alerta('PARCELA_VENCIDA'), null);
  // O limite do parâmetro: 0 desliga o "a vencer"; 30 dias pega o que vence no mês.
  s.ok('evento.registrar', avulso(s, { event_date: '2026-07-01', valor: 4000, descricao: 'Energia' }, [{ data_vencimento: '2026-08-05' }]));
  assert.equal(s.alerta('PARCELA_A_VENCER'), null);
  s.ok('config.salvar', { valores: { alerta_parcela_a_vencer_dias: '30' } });
  assert.deepEqual(s.alerta('PARCELA_A_VENCER').ate, '2026-08-09');
  s.ok('config.salvar', { valores: { alerta_parcela_a_vencer_dias: '0' } });
  assert.equal(s.alerta('PARCELA_A_VENCER'), null);
});

test('alertas: a dedução descontada pelo comprador não entra nos títulos vencidos (é quitada junto com o recebimento da venda)', () => {
  const s = montar('2026-07-10');
  const { ids } = rebanho(s, 2);
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigorífico', tipos: ['COMPRADOR'] } }).partner_id;
  s.ok('evento.registrar', {
    tipo: 'VENDA', campos: { event_date: '2026-06-01', partner_id: comp, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', preco_unitario: 300000, valor_bruto: 600000 },
    animais: ids.map((animal_id) => ({ animal_id })), parcelas: [{ data_vencimento: '2026-06-30' }],
    deducoes: [{ tipo: 'FUNRURAL', valor: 9000, retida_pelo_comprador: true }],
  });
  const v = s.alerta('PARCELA_VENCIDA');
  assert.deepEqual([v.n, v.a_pagar, v.a_receber], [1, 0, 600000]);
  assert.ok(s.ok('financeiro.titulos', { situacao: 'VENCIDOS' }).itens.some((x) => x.retida_pelo_comprador), 'a lista de títulos mostra a retida');
});

test('alertas: o saldo projetado negativo (a mesma conta do fluxo de caixa; sem o saldo inicial, não avaliado), hoje e mais adiante, e a baixa que o resolve', () => {
  const s = montar('2026-07-10');
  rebanho(s, 2);
  s.ok('evento.registrar', avulso(s, { event_date: '2026-07-01', valor: 50000, descricao: 'Vacinas' }, [{ data_vencimento: '2026-07-20' }, { data_vencimento: '2026-08-20' }]));
  let l = s.alertas();
  assert.equal(l.alertas.find((a) => a.codigo === 'SALDO_PROJETADO_NEGATIVO'), undefined);
  assert.deepEqual(l.nao_avaliados.find((a) => a.codigo === 'SALDO_PROJETADO_NEGATIVO').motivo, 'DADOS_INSUFICIENTES');
  s.ok('config.salvar', { valores: { caixa_saldo_inicial: '300', caixa_saldo_inicial_data: '2026-07-01' } });
  let n = s.alerta('SALDO_PROJETADO_NEGATIVO');
  assert.deepEqual([n.data, n.saldo, n.saldo_hoje, n.menor], ['2026-08-20', -20000, 30000, { data: '2026-08-20', saldo: -20000 }]);
  assert.equal(n.mensagem, 'O saldo de caixa fica negativo em 20/08/2026 (-R$ 200,00), pelas parcelas em aberto. Veja o fluxo de caixa.');
  // O fluxo de caixa por dia dá o mesmo saldo no fim do dia do alerta.
  const f = s.ok('financeiro.fluxoCaixa', { agrupar: 'DIA', de: '2026-08-20', ate: '2026-08-20' });
  assert.equal(f.periodos[0].saldo_fim, n.saldo);
  // O pagamento de hoje maior que o saldo: negativo hoje.
  s.ok('evento.registrar', avulso(s, { event_date: '2026-07-10', valor: 40000, descricao: 'Mão de obra' }, [{ data_vencimento: '2026-07-10', pago_em: '2026-07-10' }]));
  n = s.alerta('SALDO_PROJETADO_NEGATIVO');
  assert.deepEqual([n.data, n.saldo], ['2026-07-10', -10000]);
  assert.equal(n.mensagem, 'O saldo de caixa hoje está negativo (-R$ 100,00); o menor saldo previsto é de -R$ 600,00 em 20/08/2026. Veja o fluxo de caixa.');
  // A receita a receber que cobre tudo resolve o alerta (o saldo de hoje continua negativo, mas a receita chega antes?) — não:
  // o saldo de hoje é observado; recebido o aporte hoje, o alerta some.
  s.ok('evento.registrar', avulso(s, { event_date: '2026-07-10', conta_id: s.conta('APORTES'), valor: 100000, descricao: 'Aporte do dono' }, [{ data_vencimento: '2026-07-10', pago_em: '2026-07-10' }]));
  assert.equal(s.alerta('SALDO_PROJETADO_NEGATIVO'), null);
  l = s.alertas();
  assert.equal(l.nao_avaliados.find((a) => a.codigo === 'SALDO_PROJETADO_NEGATIVO'), undefined);
});

test('alertas: o rateio desatualizado (a mesma regra do alerta BASE_RATEIO da verificação) aparece com o lançamento e some ao ratear de novo', () => {
  const s = montar('2026-07-10');
  const { ids } = rebanho(s, 3);
  s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-06-01', pasto_origem_id: S.PASTOS.A, pasto_destino_id: S.PASTOS.B }, animais: [{ animal_id: ids[0] }, { animal_id: ids[1] }] });
const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho do pasto', tipos: 'ARRENDADOR' } }).partner_id;
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz }, justificativa: 'Pasto arrendado do vizinho' });
  const l = s.ok('evento.registrar', avulso(s, { event_date: '2026-06-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 60000, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2026-06-01', competencia_fim: '2026-06-30', descricao: 'Arrendamento do Pasto B' }));
  const fin = s.finDo(l.event_id)[0];
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-07-01', financial_id: fin.financial_id } });
  assert.equal(s.alerta('RATEIO_DESATUALIZADO'), null);
  // A transferência retroativa do terceiro para o Pasto B em 16/06 muda os dias de permanência de junho: o rateio fica desatualizado.
  s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-06-16', pasto_origem_id: S.PASTOS.A, pasto_destino_id: S.PASTOS.B }, animais: [{ animal_id: ids[2] }] });
  const a = s.alerta('RATEIO_DESATUALIZADO');
  assert.deepEqual([a.nivel, a.n, a.ids, a.itens[0].lancamento], ['AVISO', 1, [fin.financial_id], 'Arrendamento do Pasto B']);
  assert.match(a.itens[0].mensagem, /está desatualizado: a base refeita hoje muda/);
  // A verificação acusa o mesmo rateio (BASE_RATEIO).
  const rel = s.integridade();
  const doRateio = rel.achados.filter((x) => x.checagem === 'BASE_RATEIO').map((x) => x.id);
  assert.deepEqual(doRateio, [a.itens[0].rateio_id]);
  // Ratear de novo (por decisão do dono) resolve.
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-07-10', financial_id: fin.financial_id, justificativa_rateio: 'O terceiro entrou em 16/06' } });
  assert.equal(s.alerta('RATEIO_DESATUALIZADO'), null);
});

test('alertas: o lançamento sem conta no plano de contas (a conta mexida à mão na planilha) é um alerta de ERRO, com o lançamento; no resultado ele aparece em "Conta sem cadastro"', () => {
  const s = montar('2026-07-10');
  rebanho(s, 2);
  const r = s.ok('evento.registrar', avulso(s, { event_date: '2026-06-10', valor: 7000, descricao: 'Peças do trator' }, [{ data_vencimento: '2026-08-10' }]));
  assert.equal(s.alerta('LANCAMENTO_SEM_CONTA'), null);
  const fin = s.finDo(r.event_id)[0];
  s.editar('FINANCEIRO', fin.financial_id, 'conta_id', 'conta-que-nao-existe');
  // Depois da edição à mão, a verificação acusa a chave estrangeira: as consultas vão sem a conferência de integridade do apoio.
  const a = s.api('alerta.listar', {}).data.alertas.find((x) => x.codigo === 'LANCAMENTO_SEM_CONTA');
  assert.deepEqual([a.nivel, a.n, a.ids, a.itens[0].lancamento, a.itens[0].conta_id], ['ERRO', 1, [fin.financial_id], 'Peças do trator', 'conta-que-nao-existe']);
  assert.match(a.mensagem, /1 lançamento sem conta no plano de contas .* "Conta sem cadastro"/);
  const res = s.api('financeiro.resultado', { ano: '2026' }).data;
  assert.ok(JSON.stringify(res.secoes).includes('Conta sem cadastro'));
  assert.ok(s.integridade().achados.some((x) => x.checagem === 'FK' && x.id === fin.financial_id), 'a verificação acusa a chave estrangeira');
});

test('o painel recebe os alertas financeiros pelo alerta.listar (e o bootstrap, pela mesma conta)', () => {
  const s = montar('2026-07-10');
  rebanho(s, 2);
  s.ok('evento.registrar', avulso(s, { event_date: '2026-06-01', valor: 9000, descricao: 'Energia' }, [{ data_vencimento: '2026-06-10' }]));
  const lista = s.alertas().alertas.filter((a) => a.grupo === 'FINANCEIRO').map((a) => a.codigo);
  assert.deepEqual(lista, ['PARCELA_VENCIDA']);
  const b = s.ok('sistema.bootstrap', {});
  assert.deepEqual(b.alertas.alertas.filter((a) => a.grupo === 'FINANCEIRO').map((a) => [a.codigo, a.mensagem]), s.alertas().alertas.filter((a) => a.grupo === 'FINANCEIRO').map((a) => [a.codigo, a.mensagem]));
  assert.deepEqual(JSON.parse(JSON.stringify(s.G.InventoryService.ALERTAS)).slice(-5), JSON.parse(JSON.stringify(s.G.Caixa.ALERTAS)));
});

test('rotas da E4.7: financeiro.fechamento é comando (com chave) e financeiro.periodos é consulta; as duas respondem e estão no contrato', () => {
  const s = montar('2026-07-10');
  const rotas = S.js(s.G.Api.rotas());
  assert.deepEqual([rotas['financeiro.fechamento'].tipo, rotas['financeiro.fechamento'].exigeChave, rotas['financeiro.periodos'].tipo], ['COMANDO', true, 'CONSULTA']);
  assert.equal(s.api('financeiro.periodos', {}).ok, true);
  const semChave = S.js(s.gas.exec(() => s.G.api({ rota: 'financeiro.fechamento', dados: { acao: 'FECHAR', mes: '2026-06', justificativa: 'x' } })));
  assert.deepEqual([semChave.ok, semChave.error.code], [false, 'VALIDATION'], 'comando sem chave de idempotência');
  assert.equal(s.api('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-06', justificativa: 'Junho conferido' }).ok, true);
  const contratos = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'docs', 'CONTRATOS.md'), 'utf8');
  ['financeiro.fechamento', 'financeiro.periodos'].forEach((r) => assert.ok(contratos.includes('`' + r + '`'), r));
});

test('o aviso do período fechado vem na MESMA confirmação dos avisos do comando (um pedido só): o preço repetido no período fechado (POSSIVEL_DUPLICIDADE e PERIODO_BLOQUEADO juntos) e qualquer comando com aviso próprio (achado do teste aleatório, semente 10300005)', () => {
  const s = montar('2026-07-10');
  rebanho(s, 2);
  s.ok('config.salvar', { valores: { fin_bloqueio_ate: '2026-01-01' }, justificativa: 'Fechado o marco zero' });
  const p = { campos: { escopo: 'GERAL', base: 'ARROBA', valor: 25000, rendimento_carcaca_pct: 48, vigencia_inicio: '2026-01-01' } };
  s.ok('preco.salvar', Object.assign({}, p, { justificativa_aviso: 'Cotação do marco zero' }), PB);
  const r = s.api('preco.salvar', p, []);
  assert.equal(r.error.code, 'NEEDS_CONFIRMATION');
  assert.deepEqual(codigos(r.error).sort(), ['PERIODO_BLOQUEADO', 'POSSIVEL_DUPLICIDADE'], 'os dois avisos num pedido só');
  assert.equal(s.api('preco.salvar', Object.assign({}, p, { justificativa_aviso: 'A mesma cotação de novo' }), codigos(r.error)).ok, true, 'aceitos os dois, grava');
  // O mesmo para qualquer comando cujo tratador pede um aviso e cujo estado resultante pede o do período (a trava).
  const cat = s.tabela('CATEGORIAS')[0].category_id;
  const rodar = (aceitos, dados) => S.js(s.gas.exec(() => {
    const ctx = s.G.Api.contexto({ usuario: S.USUARIO });
    try {
      return { ok: true, data: s.G.UnitOfWork.run(ctx, {
        rota: 'teste.preco', idempotencyKey: 'aviso-' + Math.random(), dados: dados || {}, avisosAceitos: aceitos, reads: ['TABELA_PRECOS', 'CATEGORIAS', 'CONFIGURACOES'],
        tratador: (tx) => {
          s.G.AuditService.criacao(tx, 'TABELA_PRECOS', tx.novoId(), { escopo: 'CATEGORIA', category_id: cat, base: 'CABECA', valor: 300000, vigencia_inicio: '2026-01-01' }, 'Cotação');
          return { avisos: [s.G.Validation.detalhe({ codigo: 'VALOR_DIVERGENTE', mensagem: 'O valor difere da cotação anterior.' })] };
        },
      }).dados };
    } catch (e) { return { ok: false, error: { code: e.code, details: e.details || [] } }; }
  }));
  const a = rodar([]);
  assert.deepEqual([a.error.code, codigos(a.error).sort()], ['NEEDS_CONFIRMATION', ['PERIODO_BLOQUEADO', 'VALOR_DIVERGENTE']]);
  assert.equal(rodar(['VALOR_DIVERGENTE', 'PERIODO_BLOQUEADO'], { justificativa_aviso: 'Cotação revista' }).ok, true);
});
