'use strict';
/**
 * Regras de negócio da Fase 4 (05-regras-de-negocio.md, seções 2.11 e 2.12; 09, seções 4.1, 6.1 e 8): o mapa RN → teste e os
 * testes das regras que não tinham caso próprio nos comandos da Fase 4. O mapa é verificável (primeiro teste): toda RN das
 * seções 2.11 (financeiro, parcelas e rateio) e 2.12 (patrimônio) de 05 está aqui, com os testes que a exercitam; cada teste
 * citado existe no arquivo citado; as RN que o mapa da Fase 2 deixou para a Fase 4 (tests/regras.fase2.test.js, DEPOIS) estão
 * aqui; os casos da Fase 4 de 09, seção 4.1 (082 e 085 a 087), são passos dos cenários de aceitação (TestRunner) e têm teste no
 * nível 1; e os testes da Fase 4 de 09, seção 8 (CT-13 completo, CT-15 e CT-19 nos níveis 1 e 2; a baixa de parcela e o rateio
 * no nível 3; a conciliação sobre a base de demonstração) existem.
 *
 * Testes novos deste arquivo: RN-075 e RN-076 nos comandos da Fase 4 (o lançamento avulso, as parcelas, a baixa — o valor, os
 * juros, o desconto e o valor pago —, o desdobramento, o preço de referência e o rateio pelo valor digitado): zero, negativo,
 * fração de centavo e o que não é número são recusados uma vez por causa, no campo, em português, sem gravar nada (também na
 * prévia da baixa, o mesmo tratador); o centavo exato grava. Achado deste teste (escrito antes do conserto): o valor pago da baixa com fração de centavo ou em texto
 * derrubava o comando com INTERNAL (a mensagem tentava formatar o valor inválido); agora é VALIDATION no campo.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const S = require('./apoio-sistema');

const { js } = S;
const DIR = __dirname;
const RN05 = path.join(DIR, '..', 'docs', 'fase-0', '05-regras-de-negocio.md');
const TESTRUNNER = path.join(DIR, '..', 'src', 'TestRunner.js');

const ACEITACAO = ['acceptance.test.js', 'aceitação das Fases 1 a 5 no fake'];
const DEMO = ['acceptance.test.js', 'base de demonstração (TEST_PLAN = DEMO)'];
const JORNADA = ['jornada.fase4.test.js', 'jornada da Fase 4 pela API'];
/** RN da Fase 4 (05, seções 2.11 e 2.12) → [arquivo, começo do nome do teste] que a exercitam. */
const MAPA = {
  'RN-075': [['regras.fase4.test.js', 'RN-075 e RN-076'], ['regras.fase2.test.js', 'RN-075'], ['financeiro.caixa.test.js', 'avulso: despesa com parcelas']],
  'RN-076': [['regras.fase4.test.js', 'RN-075 e RN-076'], ['compra.test.js', 'CT-03: parcelas que não somam'], ['fase2.adversarial.test.js', 'parcelas que diferem de 1 centavo'], ['financeiro.caixa.test.js', 'baixa (RN-081)']],
  'RN-077': [['integrity.fase2.test.js', 'alocações = 100% do lançamento'], ['financeiro.rateio.test.js', 'CT-13 (c, d, e)'], ['financeiro.rateio.test.js', 'integridade: o rateio mexido à mão'], JORNADA],
  'RN-078': [['financeiro.rateio.test.js', 'CT-13 (a, b, f)'], ['financeiro.rateio.test.js', 'CT-13: 1.000 sorteios'], ['financeiro.test.js', 'CT-13 (a a d)'], ACEITACAO],
  'RN-079': [['financeiro.rateio.test.js', 'CT-13 (c, d, e)'], ['compra.test.js', '03b, 15.1 linha a linha'], ['financeiro.rateio.test.js', 'integridade: o rateio mexido à mão']],
  'RN-080': [['financeiro.rateio.test.js', 'CT-13 (a, b, f)'], ['financeiro.rateio.test.js', 'arrendamento de pasto'], ['financeiro.rateio.test.js', 'caminhos: correção sem mudança'], ACEITACAO, JORNADA],
  'RN-081': [['financeiro.caixa.test.js', 'baixa (RN-081)'], ['financeiro.caixa.test.js', 'CT-15 (09, seção 3'], ['regras.fase4.test.js', 'RN-075 e RN-076'], ACEITACAO],
  'RN-082': [['financeiro.fechamento.test.js', 'período fechado: a baixa e o desfazer'], ['financeiro.fechamento.test.js', 'período fechado pelo comando do mês'], ['compra.test.js', 'período financeiro fechado (RN-082)'], ['patrimonio.test.js', 'valor de abertura pela tabela com o período financeiro fechado (RN-082)'], ACEITACAO, JORNADA],
  'RN-083': [['financeiro.resultado.test.js', 'CT-19 (09; 07, 2.2) pela api'], ['conciliacao.test.js', 'saldo de abertura, não operacional'], ['conciliacao.test.js', 'E4.5, o demonstrativo do 07, 2.2'], ACEITACAO, JORNADA],
  'RN-084': [['financeiro.resultado.test.js', 'CT-19 (09; 07, 2.2) pela api'], ['conciliacao.test.js', '400 bases sorteadas'], ['financeiro.custos.test.js', 'CT-19 por animal'], ACEITACAO, DEMO, JORNADA],
  'RN-085': [['patrimonio.test.js', 'valor do animal (03a, 4.14'], ['patrimonio.test.js', 'sem referência e rebanho vazio'], ['patrimonio.test.js', 'regra de tempo (o valor numa data D)'], ACEITACAO],
  'RN-086': [['patrimonio.test.js', 'valor do animal (03a, 4.14'], ['lotacao.test.js', 'peso vigente na data'], ACEITACAO, JORNADA],
  'RN-087': [['patrimonio.test.js', 'três rótulos, nunca somados (RN-087)'], ACEITACAO, JORNADA],
};
/** As RN de outras seções que a Fase 2 deixou para a Fase 4 (a baixa transportada na correção). */
const EXTRA = {
  'RN-046': [['financeiro.caixa.test.js', 'CT-15 (09, seção 3'], ['financeiro.caixa.test.js', 'a correção do evento depois da baixa em parte'], ACEITACAO],
};
/** Os casos da Fase 4 de 09, seção 4.1: o passo do cenário de aceitação (TestRunner) e o teste do nível 1. */
const CASOS_09 = {
  '082': ['FINANCEIRO', '082', ['financeiro.fechamento.test.js', 'período fechado: a baixa e o desfazer']],
  '085': ['PATRIMONIO', '085', ['patrimonio.test.js', 'valor do animal (03a, 4.14']],
  '086': ['PATRIMONIO', '086', ['patrimonio.test.js', 'valor do animal (03a, 4.14']],
  '087': ['PATRIMONIO', '087', ['patrimonio.test.js', 'três rótulos, nunca somados (RN-087)']],
};
/** 09, seção 8, Fase 4: os cenários no nível 1 e no nível 2 (o cenário do TestRunner com o passo), o nível 3 e o "para fechar". */
const FASE4_09 = {
  'CT-13': { nivel1: [['financeiro.rateio.test.js', 'CT-13 (a, b, f)'], ['financeiro.rateio.test.js', 'CT-13 (c, d, e)'], ['financeiro.rateio.test.js', 'CT-13: 1.000 sorteios']], passos: ['a', 'b', 'c', 'd', 'e', 'f', 'sorteios'] },
  'CT-15': { nivel1: [['financeiro.caixa.test.js', 'CT-15 (09, seção 3']], passos: ['1', '2', '3', '4', '5', '6'] },
  'CT-19': { nivel1: [['financeiro.resultado.test.js', 'CT-19 (09; 07, 2.2) pela api'], ['financeiro.custos.test.js', 'CT-19 por animal'], ['conciliacao.test.js', '07, 2.2: a conciliação em 30/06']], passos: ['mes', 'animal', 'ident', 'estorno'] },
};
const NIVEL3 = [['ui/fase4.caixa.test.js', 'a pagar e a receber ('], ['ui/fase4.rateio.test.js', 'ratear pela tela (']];

test('mapa RN da Fase 4 → teste (09, seção 6.1): toda RN de 05, seções 2.11 e 2.12, está no mapa com testes que existem; as que a Fase 2 deixou para cá também; os casos de 09, seção 4.1, estão na aceitação e no nível 1; os testes da Fase 4 de 09, seção 8, existem', () => {
  const texto = fs.readFileSync(RN05, 'utf8');
  const secao = texto.slice(texto.indexOf('### 2.11 Financeiro'), texto.indexOf('### 2.13 '));
  const daFase = [...new Set(secao.match(/^\|RN-\d{3}\|/gm).map((x) => x.slice(1, 7)))];
  assert.equal(daFase.length, 13, 'RN-075 a RN-087');
  assert.deepEqual(Object.keys(MAPA).sort(), daFase.sort(), 'o mapa tem exatamente as RN das seções 2.11 e 2.12');
  const cache = {};
  const nomes = (arq) => {
    if (!cache[arq]) {
      const fonte = fs.readFileSync(path.join(DIR, arq), 'utf8');
      cache[arq] = (fonte.match(/^\s*test\('([^']*)'/gm) || []).map((l) => l.trim().slice(6, -1));
    }
    return cache[arq];
  };
  const existe = (rot, [arq, prefixo]) => assert.ok(nomes(arq).some((n) => n.indexOf(prefixo) === 0), rot + ': nenhum teste começa com "' + prefixo + '" em ' + arq);
  Object.keys(MAPA).concat(Object.keys(EXTRA)).forEach((rn) => {
    const lista = MAPA[rn] || EXTRA[rn];
    assert.ok(lista.length > 0, rn);
    lista.forEach((t) => existe(rn, t));
  });
  // O que o mapa da Fase 2 deixou para a Fase 4 tem lugar aqui.
  const f2 = fs.readFileSync(path.join(DIR, 'regras.fase2.test.js'), 'utf8');
  const depois = f2.slice(f2.indexOf('const DEPOIS = {'), f2.indexOf('};', f2.indexOf('const DEPOIS = {')));
  const paraFase4 = (depois.match(/'RN-\d{3}': \[4,/g) || []).map((m) => m.slice(1, 7));
  assert.ok(paraFase4.length >= 6, 'as RN que a Fase 2 deixou para a Fase 4: ' + paraFase4);
  assert.deepEqual(paraFase4.filter((rn) => !MAPA[rn] && !EXTRA[rn]), [], 'RN da Fase 2 adiada sem lugar no mapa da Fase 4');
  // Os casos de 09, seção 4.1: o passo do cenário existe no TestRunner e o teste do nível 1 também.
  const runner = fs.readFileSync(TESTRUNNER, 'utf8');
  const cenario = (id) => {
    const ini = runner.indexOf("id: '" + id + "'");
    assert.ok(ini > 0, 'cenário ' + id + ' no TestRunner');
    const fim = runner.indexOf("\n    {\n      id: '", ini + 10);
    return runner.slice(ini, fim > 0 ? fim : undefined);
  };
  Object.keys(CASOS_09).forEach((k) => {
    const [id, passo, t] = CASOS_09[k];
    assert.ok(cenario(id).indexOf("t.passo('" + passo + "'") > 0, 'caso ' + k + ': passo ' + passo + ' no cenário ' + id);
    existe('caso ' + k + ' de 09', t);
  });
  // 09, seção 8, Fase 4: CT-13 completo, CT-15 e CT-19 nos dois níveis; a baixa e o rateio na tela; a conciliação sobre o seed.
  Object.keys(FASE4_09).forEach((ct) => {
    const c = cenario(ct);
    FASE4_09[ct].passos.forEach((p) => assert.ok(c.indexOf("t.passo('" + p + "'") > 0, ct + ': passo ' + p + ' no TestRunner'));
    assert.equal(c.indexOf('naoSeAplica'), -1, ct + ' roda inteiro (nenhum passo de fase futura)');
    FASE4_09[ct].nivel1.forEach((t) => existe(ct, t));
  });
  NIVEL3.forEach((t) => existe('nível 3', t));
  existe('conciliação sobre a base de demonstração', DEMO);
  // O CT-03 roda inteiro desde a Fase 4 (o resultado gerencial do mês da compra).
  assert.equal(cenario('CT-03').indexOf('naoSeAplica'), -1, 'CT-03 passo 4 roda');
});

// ------------------------------------------------------------------ RN-075 e RN-076 ----
test('RN-075 e RN-076 nos comandos da Fase 4: o lançamento avulso, as parcelas, a baixa (valor, juros, desconto e valor pago), o desdobramento, o preço e o rateio pelo valor digitado recusam zero, negativo, fração de centavo e texto uma vez por causa, no campo, em português, sem gravar; as parcelas que não somam são recusadas; o centavo exato grava', () => {
  const s = S.sistema();
  s.gas.clock.now = Date.parse('2026-05-20T15:00:00.000Z');
  const api = (rota, dados) => js(s.gas.exec(() => s.G.api({ rota, dados: dados || {}, idempotencyKey: 'rn075-' + Math.random() })));
  const conta = (cod) => s.tabela('PLANO_CONTAS').find((x) => x.codigo === cod).conta_id;
  const avulso = (campos, parcelas) => ({ tipo: 'LANCAMENTO_FINANCEIRO', campos: Object.assign({ event_date: '2026-05-02', conta_id: conta('ENERGIA'), valor: 50000, descricao: 'Energia de maio' }, campos), parcelas: parcelas || [{ data_vencimento: '2026-05-20' }] });
  const ok = (rota, dados) => { const r = api(rota, dados); assert.equal(r.ok, true, rota + ': ' + JSON.stringify(r.error)); return r.data; };
  const reb = ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '1' }), S.bicho({ brinco: '2' })]));
  const ids = reb.animais.map((a) => a.animal_id);
  const energia = ok('evento.registrar', avulso({}));
  const fid = s.tabela('FINANCEIRO').find((f) => f.event_id === energia.event_id).financial_id;
  const pid = s.tabela('PARCELAS').find((p) => p.financial_id === fid).parcela_id;
  const sal = ok('evento.registrar', avulso({ conta_id: conta('ALIMENTACAO'), valor: 10000, descricao: 'Sal' }));
  const fidSal = s.tabela('FINANCEIRO').find((f) => f.event_id === sal.event_id).financial_id;
  const baixa = (extra) => Object.assign({ parcela_id: pid, data_pagamento: '2026-05-20' }, extra);
  const dividir = (parcelas) => ({ parcela_id: pid, parcelas, justificativa: 'Renegociado' });
  const preco = (valor) => ({ campos: { escopo: 'GERAL', base: 'KG_VIVO', valor, vigencia_inicio: '2026-05-01' } });
  const ratear = (itens) => ({ tipo: 'RATEIO', campos: { event_date: '2026-05-02', financial_id: fidSal, criterio: 'MANUAL', escopo_tipo: 'LISTA', justificativa_rateio: 'Dividido à mão' }, animais_rateio: itens.map((v, i) => ({ animal_id: ids[i], valor: v })) });
  const casos = [
    ['avulso de valor zero', 'evento.registrar', avulso({ valor: 0 }), [['VALOR_FORA_DA_FAIXA', 'valor']]],
    ['avulso negativo', 'evento.registrar', avulso({ valor: -100 }), [['VALOR_FORA_DA_FAIXA', 'valor']]],
    ['avulso com fração de centavo', 'evento.registrar', avulso({ valor: 100.5 }), [['TIPO_INVALIDO', 'valor']]],
    ['avulso com quantidade zero', 'evento.registrar', avulso({ quantidade: 0 }), [['VALOR_FORA_DA_FAIXA', 'quantidade']]],
    ['parcela negativa', 'evento.registrar', avulso({}, [{ data_vencimento: '2026-05-20', valor: 60000 }, { data_vencimento: '2026-06-20', valor: -10000 }]), [['VALOR_FORA_DA_FAIXA', 'parcelas']]],
    ['parcelas que não somam (RN-076)', 'evento.registrar', avulso({}, [{ data_vencimento: '2026-05-20', valor: 30000 }, { data_vencimento: '2026-06-20', valor: 10000 }]), [['PARCELAS_NAO_SOMAM', 'parcelas']]],
    ['baixa de valor zero', 'parcela.baixar', baixa({ valor: 0 }), [['VALOR_FORA_DA_FAIXA', 'valor']]],
    ['baixa de valor negativo', 'parcela.baixar', baixa({ valor: -5 }), [['VALOR_FORA_DA_FAIXA', 'valor']]],
    ['baixa maior que a parcela', 'parcela.baixar', baixa({ valor: 60000 }), [['VALOR_FORA_DA_FAIXA', 'valor']]],
    ['juros negativos', 'parcela.baixar', baixa({ juros_multa: -100 }), [['VALOR_FORA_DA_FAIXA', 'juros_multa']]],
    ['juros com fração de centavo', 'parcela.baixar', baixa({ juros_multa: 10.5 }), [['VALOR_FORA_DA_FAIXA', 'juros_multa']]],
    ['desconto negativo', 'parcela.baixar', baixa({ desconto: -100 }), [['VALOR_FORA_DA_FAIXA', 'desconto']]],
    ['valor pago com fração de centavo', 'parcela.baixar', baixa({ valor_pago: 50000.5 }), [['VALOR_FORA_DA_FAIXA', 'valor_pago']]],
    ['valor pago em texto', 'parcela.baixar', baixa({ valor_pago: '50000' }), [['VALOR_FORA_DA_FAIXA', 'valor_pago']]],
    ['valor pago negativo', 'parcela.baixar', baixa({ valor_pago: -1 }), [['VALOR_FORA_DA_FAIXA', 'valor_pago']]],
    ['valor pago com fração de centavo no lote', 'parcela.baixar', { data_pagamento: '2026-05-20', itens: [{ parcela_id: pid, valor_pago: 1.5 }] }, [['VALOR_FORA_DA_FAIXA', 'valor_pago']]],
    ['valor pago com fração de centavo na prévia da baixa', 'parcela.simular', { acao: 'baixar', dados: baixa({ valor_pago: 50000.5 }) }, [['VALOR_FORA_DA_FAIXA', 'valor_pago']]],
    ['divisão com parcela negativa', 'parcela.desdobrar', dividir([{ data_vencimento: '2026-06-20', valor: 60000 }, { data_vencimento: '2026-07-20', valor: -10000 }]), [['VALOR_FORA_DA_FAIXA', 'parcelas']]],
    ['divisão que não soma (RN-076)', 'parcela.desdobrar', dividir([{ data_vencimento: '2026-06-20', valor: 20000 }, { data_vencimento: '2026-07-20', valor: 20000 }]), [['PARCELAS_NAO_SOMAM', 'parcelas']]],
    ['preço zero', 'preco.salvar', preco(0), [['VALOR_INVALIDO', 'valor']]],
    ['preço negativo', 'preco.salvar', preco(-1), [['VALOR_INVALIDO', 'valor']]],
    ['preço com fração de centavo', 'preco.salvar', preco(10.5), [['VALOR_INVALIDO', 'valor']]],
    ['rateio digitado com valor negativo', 'evento.registrar', ratear([12000, -2000]), [['VALOR_FORA_DA_FAIXA', 'animais_rateio']]],
    ['rateio digitado com valor zero', 'evento.registrar', ratear([10000, 0]), [['VALOR_FORA_DA_FAIXA', 'animais_rateio']]],
  ];
  const contagem = () => { const o = {}; s.G.Schema.nomesTabelas().forEach((n) => { o[n] = s.tabela(n).length; }); return o; };
  const n0 = contagem();
  casos.forEach(([nome, rota, dados, esperado]) => {
    const r = api(rota, dados);
    assert.equal(r.ok, false, nome + ': devia ser recusado');
    assert.deepEqual([r.error.code, (r.error.details || []).map((d) => [d.codigo, d.campo])], ['VALIDATION', esperado], nome + ': ' + JSON.stringify(r.error));
    r.error.details.forEach((d) => {
      assert.doesNotMatch(d.mensagem, /\bundefined\b|\bNaN\b|\bnull\b/, nome + ': mensagem sem resto de programa: ' + d.mensagem);
      assert.match(d.mensagem, /[a-záéíóúâêôãõç]/i, nome + ': mensagem em português');
    });
  });
  assert.deepEqual(contagem(), n0, 'nada gravado');
  // O centavo exato grava: o avulso de R$ 0,01, a baixa com R$ 0,01 de juros e o valor pago certo, o preço de R$ 0,01 por kg.
  const um = ok('evento.registrar', avulso({ valor: 1, descricao: 'Tarifa' }));
  assert.equal(s.tabela('FINANCEIRO').find((f) => f.event_id === um.event_id).valor, 1);
  ok('parcela.baixar', baixa({ juros_multa: 1, valor_pago: 50001 }));
  assert.deepEqual(['status', 'valor_pago', 'juros_multa'].map((k) => s.tabela('PARCELAS').find((p) => p.parcela_id === pid)[k]), ['LIQUIDADA', 50001, 1]);
  ok('preco.salvar', preco(1));
  assert.equal(s.integridade().ok, true);
});
