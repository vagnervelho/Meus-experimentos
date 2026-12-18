'use strict';
/**
 * Fase 5, E5.5 (CONTRATOS, seção 76): os índices em memória do repositório (Repository) — o gargalo dos comandos na base de
 * 500 cabeças e 5 anos (cada comando refazia os índices de EVENTO_ANIMAIS e ALOCACOES_FINANCEIRAS de 10 a 30 vezes).
 *
 * - Caminho: ler abas novas não refaz índice nenhum (o que já foi montado não depende delas); incluir linhas numa aba que não
 *   decide a vigência de outra refaz só os índices DELA; incluir em OPERACOES, EVENTOS, IMPORTACOES, FINANCEIRO ou RATEIOS
 *   (as abas de que a vigência das outras depende) refaz tudo, como antes. `estatisticas()` conta os índices montados.
 * - Oráculo: depois de cada mudança na memória (incluir, alterar), o repositório responde exatamente o que um repositório novo
 *   com as mesmas linhas (`bifurcar`, memória vazia) responde — vigentes, índices, avaliação de eventos e rateios.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');

const { js, PASTOS } = S;

/** 30 vacas no Pasto A (entrada inicial com peso), uma transferência de 10 e um lançamento com rateio por cabeça. */
function comEventos() {
  const s = S.sistema();
  const ok = (rota, dados) => {
    const r = js(s.gas.exec(() => s.G.api({ rota, dados, idempotencyKey: 'idx-' + Math.random(), avisosAceitos: [] })));
    assert.equal(r.ok, true, rota + ': ' + JSON.stringify(r.error));
    return r.data;
  };
  const bichos = Array.from({ length: 30 }, (_, i) => S.bicho({ brinco: String(700 + i), partos_previos: 1, data_nascimento: '2021-03-10', data_nascimento_confianca: 'ESTIMADA', peso: 380 + i, metodo_pesagem: 'BALANCA' }));
  const ent = ok('evento.registrar', S.entradaInicial(bichos, { event_date: '2026-01-01' }));
  ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-03-01', pasto_origem_id: PASTOS.A, pasto_destino_id: PASTOS.B }, animais: ent.animais.slice(0, 10).map((a) => ({ animal_id: a.animal_id })) });
  return { s, animais: ent.animais.map((a) => a.animal_id) };
}

const ABAS = ['EVENTO_ANIMAIS', 'PESAGENS', 'ANIMAIS'];

test('índices em memória: ler abas novas não refaz índice; incluir numa aba que não decide vigência refaz só os dela; em OPERACOES ou EVENTOS, tudo', () => {
  const { s, animais } = comEventos();
  const r = s.exec((ctx) => {
    const repo = s.G.Repository.abrir(ctx);
    repo.carregar(ABAS);
    const a = animais[0];
    const n = () => repo.estatisticas().indices;
    const consultar = () => [repo.por('EVENTO_ANIMAIS', 'animal_id', a).length, repo.por('PESAGENS', 'animal_id', a).length, repo.porId('ANIMAIS', a).animal_id];
    const passos = {};
    passos.zero = n();
    passos.r1 = consultar();
    passos.primeira = n();
    consultar();
    passos.repetida = n();
    // Ler uma aba nova (SANIDADE): os índices montados continuam valendo.
    repo.carregar(['SANIDADE']);
    consultar();
    passos.depoisDeLer = n();
    // Uma pesagem nova na memória (PESAGENS não decide a vigência de outra aba): só os índices de PESAGENS são refeitos.
    const ultima = Math.max(...repo.cru('PESAGENS').map((p) => repo.linhaDe('PESAGENS', p.weight_id)));
    repo.incluir('PESAGENS', [{ weight_id: 'pesagem-nova', animal_id: a, event_id: '', data_pesagem: '2026-04-01', peso_kg: 401.5, metodo: 'BALANCA', tipo: 'ROTINA' }], ultima + 1);
    passos.r2 = consultar();
    passos.depoisDaPesagem = n();
    // Uma operação nova (OPERACOES decide a vigência dos eventos): tudo é refeito.
    const ultimaOp = Math.max(...repo.cru('OPERACOES').map((o) => repo.linhaDe('OPERACOES', o.op_id)));
    repo.incluir('OPERACOES', [{ op_id: 'op-nova', idempotency_key: 'k-nova', comando: 'teste', status: 'INICIADA' }], ultimaOp + 1);
    passos.r3 = consultar();
    passos.depoisDaOperacao = n();
    return passos;
  });
  assert.equal(r.zero, 0);
  assert.ok(r.primeira >= 3, 'os índices das três consultas (e os da vigência dos eventos) montados uma vez: ' + r.primeira);
  assert.equal(r.repetida, r.primeira, 'a mesma consulta não monta de novo');
  assert.equal(r.depoisDeLer, r.primeira, 'ler SANIDADE não refaz os índices de EVENTO_ANIMAIS, PESAGENS e ANIMAIS');
  assert.equal(r.depoisDaPesagem, r.primeira + 1, 'a pesagem nova refaz só o índice de PESAGENS');
  assert.deepEqual([r.r1[1] + 1, r.r2[1]], [r.r2[1], r.r1[1] + 1], 'a pesagem nova (sem evento: vale) aparece na consulta');
  assert.deepEqual(r.r2.slice(0, 1).concat(r.r2.slice(2)), r.r1.slice(0, 1).concat(r.r1.slice(2)));
  assert.ok(r.depoisDaOperacao >= r.depoisDaPesagem + 3, 'a operação nova refaz tudo: ' + (r.depoisDaOperacao - r.depoisDaPesagem));
  assert.deepEqual(r.r3, r.r2);
});

test('índices em memória: depois de cada mudança, as respostas são as de um repositório novo com as mesmas linhas (oráculo)', () => {
  const { s, animais } = comEventos();
  const r = s.exec((ctx) => {
    const repo = s.G.Repository.abrir(ctx);
    const todas = ['EVENTO_ANIMAIS', 'PESAGENS', 'ANIMAIS', 'FINANCEIRO', 'PARCELAS', 'RATEIOS', 'ALOCACOES_FINANCEIRAS', 'IDENTIFICACOES'];
    repo.carregar(todas);
    const abas = repo.carregadas();
    /** Tudo o que um tratador pode perguntar ao repositório sobre as linhas lidas (a memória de agora, montada aos poucos). */
    const retrato = (rp) => {
      const out = {};
      abas.forEach((t) => {
        out['v:' + t] = rp.vigentes(t).map((x) => x[s.G.Schema.pk(t)]);
        out['c:' + t] = rp.cru(t).length;
      });
      animais.slice(0, 12).forEach((a) => {
        out['ea:' + a] = rp.por('EVENTO_ANIMAIS', 'animal_id', a).map((x) => x.event_animal_id);
        out['p:' + a] = rp.por('PESAGENS', 'animal_id', a).map((x) => x.weight_id);
        out['pc:' + a] = rp.cruPor('PESAGENS', ['animal_id', 'data_pesagem'], [a, '2026-04-01']).map((x) => x.weight_id);
        out['an:' + a] = (rp.porId('ANIMAIS', a) || {}).pasto_atual_id || null;
      });
      rp.cru('EVENTOS').forEach((e) => { out['av:' + e.event_id] = rp.avaliar(e.event_id); });
      rp.cru('FINANCEIRO').forEach((f) => { out['rt:' + f.financial_id] = (rp.rateioEm(f.financial_id) || {}).rateio_id || null; });
      return JSON.parse(JSON.stringify(out));
    };
    const conferir = (onde) => {
      const memo = retrato(repo);
      const novo = retrato(repo.bifurcar());
      return memo === null ? onde : JSON.stringify(memo) === JSON.stringify(novo) ? null : onde + ': ' + JSON.stringify(Object.keys(memo).filter((k) => JSON.stringify(memo[k]) !== JSON.stringify(novo[k])).slice(0, 5));
    };
    const ultima = (t) => Math.max(1, ...repo.cru(t).map((x) => repo.linhaDe(t, x[s.G.Schema.pk(t)])));
    const falhas = [];
    const passo = (onde, fn) => { retrato(repo); fn(); const f = conferir(onde); if (f) falhas.push(f); };
    passo('pesagem nova', () => repo.incluir('PESAGENS', [{ weight_id: 'pz-1', animal_id: animais[1], event_id: '', data_pesagem: '2026-04-01', peso_kg: 390, metodo: 'BALANCA', tipo: 'ROTINA' }], ultima('PESAGENS') + 1));
    passo('pasto mudado no animal', () => repo.alterar('ANIMAIS', animais[2], { pasto_atual_id: PASTOS.B }));
    passo('evento-animal de evento inexistente', () => repo.incluir('EVENTO_ANIMAIS', [{ event_animal_id: 'ea-z', event_id: 'ev-fantasma', animal_id: animais[3], papel: 'PRINCIPAL', efeito_inventario: 0 }], ultima('EVENTO_ANIMAIS') + 1));
    passo('operação nova e o evento dela', () => {
      repo.incluir('OPERACOES', [{ op_id: 'op-z', idempotency_key: 'k-z', comando: 'teste', status: 'INICIADA' }], ultima('OPERACOES') + 1);
      repo.incluir('EVENTOS', [{ event_id: 'ev-fantasma', event_type: 'TRANSFERENCIA', event_date: '2026-04-02', op_id: 'op-z', event_seq: 999 }], ultima('EVENTOS') + 1);
    });
    passo('operação confirmada (o evento passa a valer)', () => repo.alterar('OPERACOES', 'op-z', { status: 'CONFIRMADA' }));
    passo('peso corrigido na pesagem nova', () => repo.alterar('PESAGENS', 'pz-1', { peso_kg: 391 }));
    passo('identificação nova', () => repo.incluir('IDENTIFICACOES', [{ ident_id: 'id-z', animal_id: animais[4], tipo: 'BRINCO', codigo: '9999', codigo_norm: '9999', data_inicio: '2026-04-03' }], ultima('IDENTIFICACOES') + 1));
    return { falhas, vigenteNovo: repo.avaliar('ev-fantasma') };
  });
  assert.deepEqual(r.falhas, []);
  assert.equal(r.vigenteNovo.status, 'CONFIRMADO', 'o evento da operação confirmada passou a valer na memória');
});

/** Rebanho com movimento: 30 vacas, a transferência de 10, a morte de uma em maio e a venda de duas em agosto. */
function comMovimento() {
  const { s, animais } = comEventos();
  const ok = (rota, dados) => {
    const r = js(s.gas.exec(() => s.G.api({ rota, dados, idempotencyKey: 'mov-' + Math.random(), avisosAceitos: ['POSSIVEL_DUPLICIDADE'] })));
    assert.equal(r.ok, true, rota + ': ' + JSON.stringify(r.error));
    return r.data;
  };
  ok('evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-05-10', causa: 'DOENCA' }, animais: [{ animal_id: animais[20] }] });
  ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-07-01', pasto_origem_id: PASTOS.B, pasto_destino_id: PASTOS.A }, animais: animais.slice(0, 3).map((a) => ({ animal_id: a })) });
  return { s, animais };
}
const FINS_DE_MES = ['2025-12-31', '2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30', '2026-05-31', '2026-06-30', '2026-07-31', '2026-08-31', '2026-09-30', '2026-10-31', '2026-11-13'];

test('linha do tempo: a fonte monta todas as linhas uma vez (a mesma lista nas chamadas seguintes, também na fonte de uma data)', () => {
  const { s } = comMovimento();
  const r = s.read({
    rota: 'teste.fonte', reads: s.G.AnimalService.leituras(), acessoCru: true,
    tratador: (tx) => {
      const f = s.G.Timeline.fonte(tx, {});
      const g = s.G.Timeline.fonteAte(f, '2026-06-30');
      return { mesma: f.todasAsLinhas() === f.todasAsLinhas(), mesmaNaData: g.todasAsLinhas() === g.todasAsLinhas(), n: f.todasAsLinhas().length, nData: g.todasAsLinhas().length };
    },
  });
  assert.deepEqual([r.mesma, r.mesmaNaData], [true, true]);
  assert.ok(r.n > r.nData && r.nData > 0);
});

test('presença em várias datas (a série mensal): as linhas são agrupadas por animal uma vez por leitor, com a mesma resposta de presentesEm', () => {
  const { s } = comMovimento();
  const r = s.read({
    rota: 'teste.presenca', reads: s.G.AnimalService.leituras(), acessoCru: true,
    tratador: (tx) => {
      const L = s.G.AnimalService.leitor(tx);
      const novo = () => s.G.AnimalService.leitor(tx);
      const datas = FINS_DE_MES.concat(['2025-11-30']);
      const pelaSerie = datas.map((d) => s.G.InventoryService.presentes(L, d));
      const grupos = Object.keys(L.memo).filter((k) => L.memo[k] && L.memo[k].linhas === L.f.todasAsLinhas());
      // O oráculo: a regra de sempre (Timeline.presentesEm sobre as linhas, sem grupo guardado) e um leitor novo por data.
      const pelaRegra = datas.map((d) => s.G.Timeline.presentesEm(L.f.todasAsLinhas(), d, L.marcoZero));
      const avulsos = datas.map((d) => s.G.InventoryService.presentes(novo(), d));
      const forma = (p) => ({ motivo: p.motivo, itens: p.itens && p.itens.map((x) => [x.animal_id || x.registro.animal_id, x.pasture_id, x.no_rebanho_desde, x.no_pasto_desde]) });
      return { grupos: grupos.length, serie: JSON.stringify(pelaSerie.map(forma)), avulsos: JSON.stringify(avulsos.map(forma)), regra: JSON.stringify(pelaRegra.map(forma)), contagem: pelaSerie.map((p) => (p.itens ? p.itens.length : p.motivo)) };
    },
  });
  assert.equal(r.grupos, 1, 'um agrupamento guardado no leitor, das linhas da fonte');
  assert.equal(r.serie, r.avulsos);
  assert.equal(r.serie, r.regra);
  // O marco zero da base de teste é 01/01/2026: dezembro e novembro de 2025 ficam sem número, com o motivo; a morte de maio tira uma.
  assert.deepEqual(r.contagem, ['ANTERIOR_AO_MARCO_ZERO', 30, 30, 30, 30, 29, 29, 29, 29, 29, 29, 29, 'ANTERIOR_AO_MARCO_ZERO']);
});
