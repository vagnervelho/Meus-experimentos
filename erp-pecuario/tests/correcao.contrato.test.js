'use strict';
/**
 * O contrato da correção (CONTRATOS, seção 50) nos casos que o oráculo do teste aleatório não sorteia: a correção que muda a
 * entrada de que um valor congelado depende (b2). Com outra data, o derivado do estado do dia é refeito na posição nova; com
 * outro produto, as cópias são as do cadastro de hoje do produto novo (a exceção documentada), e os campos que a tela preenche
 * pelo produto ficam como foram informados. Tudo pela correção só com a mudança (`dados.mudanca`, Correcao.montar). E a
 * tabela B do contrato é a do código: cada valor que a correção mantém do original está nela, com a mesma natureza.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const S = require('./apoio-sistema');
const { createGas } = require('./harness');

const { js } = S;
const TODOS = ['PESO_IMPLAUSIVEL', 'POSSIVEL_DUPLICIDADE', 'LOTACAO_ACIMA_DA_CAPACIDADE', 'ESTOQUE_INSUFICIENTE', 'PRODUTO_VENCIDO', 'CARENCIA_ATIVA', 'IDADE_REPRODUTIVA', 'CATEGORIAS_SEM_COBERTURA', 'RATEIO_SEM_PESO', 'VALOR_DIVERGENTE', 'INTERVALO_PARTO_CURTO', 'BRINCO_PARECIDO'];

function api(s, rota, dados) {
  return js(s.gas.exec(() => s.G.api({ rota, dados: dados || {}, idempotencyKey: 'k-' + Math.random(), avisosAceitos: TODOS })));
}
function ok(r, onde) {
  assert.equal(r.ok, true, (onde || '') + ': ' + String(JSON.stringify(r.error)).slice(0, 1500));
  return r.data;
}
const hoje = (s, iso) => { s.gas.clock.now = Date.parse(iso + 'T15:00:00.000Z'); };
const tab = (s, aba, filtro) => s.tabela(aba).filter((r) => Object.keys(filtro || {}).every((k) => r[k] === filtro[k]));
function semErro(s, onde) {
  const rel = s.integridade();
  assert.equal(rel.ok, true, onde + ': ' + JSON.stringify(rel.achados.filter((a) => a.severidade === 'ERRO').slice(0, 3)));
  s.conferirProjecoes(onde);
}
function rebanho(s, bichos) {
  const r = ok(api(s, 'evento.registrar', S.entradaInicial(bichos)), 'rebanho');
  const ids = {};
  r.animais.forEach((a) => { ids[a.brinco] = a.animal_id; });
  return ids;
}

test('com outra data, o valor de antes da reclassificação é o da posição nova (a correção da data refaz o derivado do estado do dia; sem mudar a data, ele fica o do original)', () => {
  const s = S.sistema();
  hoje(s, '2026-01-05');
  const ids = rebanho(s, [S.bicho({ brinco: '100', sexo: 'M', castrado: true, data_nascimento: '2023-01-01', data_nascimento_confianca: 'CONFIRMADA' })]);
  hoje(s, '2026-06-01');
  const cats = tab(s, 'CATEGORIAS').filter((c) => c.ativo !== false && (c.sexo_aplicavel === 'M' || c.sexo_aplicavel === 'AMBOS'));
  assert.ok(cats.length >= 2, 'duas categorias de macho');
  const recl = (data, cat) => ({ tipo: 'AJUSTE_INVENTARIO', subtipo: 'RECLASSIFICACAO', campos: { event_date: data, justificativa: 'Escolha do dono' }, animais: [{ animal_id: ids['100'], categoria_manual_id: cat }] });
  ok(api(s, 'evento.registrar', recl('2026-03-01', cats[0].category_id)), 'primeira reclassificação');
  const r2 = ok(api(s, 'evento.registrar', recl('2026-05-01', cats[1].category_id)), 'segunda reclassificação');
  const ajuste = (eid) => tab(s, 'AJUSTES', { event_id: eid }).map((a) => [a.valor_anterior, a.valor_novo]);
  assert.deepEqual(ajuste(r2.event_id), [[cats[0].category_id, cats[1].category_id]]);
  const nota = ok(api(s, 'evento.corrigir', { event_id: r2.event_id, justificativa: 'Anotação', mudanca: { campos: { notes: 'Conferido' } } }), 'só a anotação');
  assert.deepEqual(ajuste(nota.event_id), [[cats[0].category_id, cats[1].category_id]], 'a anotação não muda o valor de antes');
  const antes = ok(api(s, 'evento.corrigir', { event_id: nota.event_id, justificativa: 'Data certa', mudanca: { campos: { event_date: '2026-02-01' } } }), 'para antes da primeira');
  assert.deepEqual(ajuste(antes.event_id), [[null, cats[1].category_id]], 'antes da primeira reclassificação, a categoria era a automática');
  semErro(s, 'reclassificação');
});

test('com outro produto, a aplicação copia o cadastro de hoje do produto novo (nome, fabricante, custo, conta e nome da categoria no consumo); a carência informada fica a que estava', () => {
  const s = S.sistema();
  hoje(s, '2026-01-05');
  const ids = rebanho(s, [S.bicho({ brinco: '100', sexo: 'M', castrado: true, data_nascimento: '2023-01-01', data_nascimento_confianca: 'CONFIRMADA' })]);
  hoje(s, '2026-06-01');
  const p1 = ok(api(s, 'produto.salvar', { campos: { nome: 'Vacina A', categoria: 'VACINA', unidade: 'dose', custo_unitario: 2.5, fabricante: 'Lab A', carencia_padrao_dias: 21 } }), 'produto 1');
  const p2 = ok(api(s, 'produto.salvar', { campos: { nome: 'Vermífugo B', categoria: 'VERMIFUGO', unidade: 'ml', custo_unitario: 4, fabricante: 'Lab B', carencia_padrao_dias: 35 } }), 'produto 2');
  const v = ok(api(s, 'evento.registrar', { tipo: 'SANIDADE', subtipo: 'VACINACAO', campos: { event_date: '2026-03-01', produto_id: p1.product_id, modo_dose: 'POR_CABECA', dose_referencia: 2, periodo_carencia_dias: 21 }, animais: [{ animal_id: ids['100'] }] }), 'aplicação');
  // O cadastro do produto 1 muda depois: a correção que troca de produto não o usa; a que não troca usa o do original.
  ok(api(s, 'produto.salvar', { product_id: p1.product_id, campos: { nome: 'Vacina A (revista)', custo_unitario: 9 }, justificativa: 'Cadastro revisto' }), 'produto 1 revisto');
  const fatos = (eid) => ({
    san: tab(s, 'SANIDADE', { event_id: eid }).map((x) => [x.produto_id, x.nome_produto, x.fabricante, x.periodo_carencia_dias, x.dose]),
    mov: tab(s, 'MOVIMENTOS_ESTOQUE', { event_id: eid }).map((x) => [x.product_id, x.quantidade, x.custo_unitario]),
    fin: tab(s, 'FINANCEIRO', { event_id: eid }).map((x) => [x.product_id, x.descricao, x.valor]),
  });
  const nota = ok(api(s, 'evento.corrigir', { event_id: v.event_id, justificativa: 'Anotação', mudanca: { campos: { notes: 'Conferido' } } }), 'só a anotação');
  assert.deepEqual(fatos(nota.event_id), fatos(v.event_id), 'sem trocar o produto, as cópias são as do original');
  const troca = ok(api(s, 'evento.corrigir', { event_id: nota.event_id, justificativa: 'Era o vermífugo', mudanca: { campos: { produto_id: p2.product_id } } }), 'outro produto');
  const f = fatos(troca.event_id);
  assert.deepEqual(f.san, [[p2.product_id, 'Vermífugo B', 'Lab B', 21, 2]], 'o nome e o fabricante do produto novo; a carência informada fica');
  assert.deepEqual(f.mov, [[p2.product_id, 2, 4]], 'o custo do produto novo');
  assert.equal(f.fin.length, 1);
  assert.equal(f.fin[0][0], p2.product_id);
  assert.match(f.fin[0][1], /^Consumo de vermífugo: /);
  assert.equal(f.fin[0][2], 800);
  semErro(s, 'outro produto');
});

test('a tabela B do contrato (CONTRATOS, 50.4) é a do código: cada valor que a correção mantém do original (Correcao.CONGELADOS) está nela, com a mesma natureza, e nada além deles', () => {
  const contratos = fs.readFileSync(path.join(__dirname, '..', 'docs', 'CONTRATOS.md'), 'utf8');
  const ini = contratos.indexOf('### 50.4 ');
  const fim = contratos.indexOf('### 50.5 ', ini);
  assert.ok(ini > 0 && fim > ini, 'a seção 50.4 do contrato');
  const doContrato = [...contratos.slice(ini, fim).matchAll(/^\| `([A-Z_]+\.[a-z_]+)` \| ([A-Z]+) \|/gm)].map((m) => m[1] + ' ' + m[2]).sort();
  const gas = createGas();
  const doCodigo = js(gas.G.Correcao.tabela()).map((d) => d.chave + ' ' + d.natureza).sort();
  // Segunda convergência, rodada 1 (achado 10): entrou REPRODUCAO.estacao (REGRA: a estação do original só com a mesma data).
  // Fase 4, E4.2 (seção 56.3): entrou PARCELAS.baixa (COPIA: a baixa da parcela paga do original vai para a correspondente).
  // Fase 4, E4.3 (seção 57): entrou RATEIO.bases (DERIVADO: a base gravada pelo rateio fica na correção com as mesmas entradas).
  // Fase 4, E4.4 (seção 58): entrou RATEIO.descricao (COPIA: a frase com os nomes do cadastro de então; achado do teste aleatório).
  // Fase 4, E4.6 (seção 60): entrou ENTRADA_INICIAL.valor_tabela (DERIVADO: o valor de abertura pela tabela do marco zero fica com
  // a mesma categoria e o mesmo peso no marco zero).
  // Fuzz das Fases 1 a 4, passada 3 (seção 63.4): entrou IDENTIFICACAO.troca (REGRA: a troca do original com o mesmo animal, número e
  // data não vira VALOR_IGUAL pela troca retroativa de antes para o mesmo número).
  // Revisão da Fase 4, rodada 1 (seção 64.1): entrou PARCELAS.desdobramento (COPIA: a divisão do título do original — a parcela de
  // origem, o número e o dia da divisão — fica no substituto quando a correção não muda as parcelas).
  // Revisão da Fase 4, rodada 2 (seção 65): entraram ESTOQUE.custo_perda, ESTOQUE.conta_perda e ESTOQUE.nome_perda (COPIA: a perda do
  // insumo no acerto que tira do estoque fica com o custo da unidade, a conta e o nome do produto do acerto original).
  // Revisão da Fase 4, rodada 4 (seção 67): entrou VENDA.parametros_arroba (COPIA: a arroba e o rendimento padrão do dia da venda, que
  // a margem por arroba usa; a correção os mantém).
  // Revisão da Fase 4, rodada 5 (seção 68): entrou COMPRA.parametros_arroba (COPIA: a arroba do instante do registro da compra, pela
  // AUDITORIA, na conferência da negociação por arroba da correção).
  assert.equal(doCodigo.length, 34);
  assert.deepEqual(doContrato, doCodigo);
  const natureza = (n) => doCodigo.filter((x) => x.endsWith(' ' + n)).length;
  assert.deepEqual([natureza('COPIA'), natureza('DERIVADO'), natureza('REGRA')], [20, 8, 6], 'as contagens que o contrato e o registro de alterações citam');
});
