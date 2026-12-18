'use strict';
/**
 * Fase 4, conserto da revisão (rodada 2; CONTRATOS, seção 65): o que as telas recebem do servidor nos achados das telas — o
 * resultado de quem saiu sem nenhuma linha com resultado ("—" com o motivo, nunca R$ 0,00), as frases da conciliação que não fecha
 * (em reais, com a data dd/mm/aaaa, e o fechamento sem dizer "batem") e o valor de abertura pela tabela sem preço no marco zero
 * (recusado, e sem o botão). Cada teste é o caminho do achado, escrito antes do conserto, pela api().
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const codigos = (e) => (e.details || []).map((d) => d.codigo);
/** O rebanho inicial de 4 animais sem valor de abertura (marco zero 01/01/2026) e a venda do primeiro em 10/11/2026. */
function rebanhoSemAbertura(vender) {
  const s = C.montar('2026-11-10');
  const ent = s.ok('evento.registrar', S.entradaInicial(['10', '11', '12', '13'].map((b) => S.bicho({ brinco: b, sexo: 'M', data_nascimento: '2024-01-01', data_nascimento_confianca: 'CONFIRMADA' })), { event_date: S.D0 }));
  const ids = s.tabela('ANIMAIS').filter((a) => a.situacao_cadastral !== 'EXTERNO').map((a) => a.animal_id);
  if (vender) {
    const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigorífico', tipos: 'COMPRADOR' } }).partner_id;
    s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2026-11-10', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 300000, valor_bruto: 300000 }, animais: [{ animal_id: ids[0] }], parcelas: [{ data_vencimento: '2026-11-20' }] });
  }
  return { s, ent, ids };
}

test('achado 13: sem nenhuma cabeça que saiu com resultado, o total "Resultado de quem saiu" é null com o motivo e a frase (nunca R$ 0,00); sem ninguém que saiu, também; com resultado, a soma', () => {
  const { s } = rebanhoSemAbertura(true);
  const r = s.consulta('financeiro.custosAnimal', { data: '2026-11-10', de: '2026-01-01' });
  assert.deepEqual([r.totais.resultado, r.totais.com_resultado, r.totais.resultado_motivo], [null, 0, 'DADOS_INSUFICIENTES']);
  assert.match(r.totais.resultado_mensagem, /A cabeça que saiu não tem custo de aquisição conhecido/);
  const { s: s2 } = rebanhoSemAbertura(false);
  const r2 = s2.consulta('financeiro.custosAnimal', { data: '2026-11-10' });
  assert.deepEqual([r2.totais.resultado, r2.totais.resultado_motivo, r2.totais.resultado_mensagem], [null, 'DADOS_INSUFICIENTES', 'Nenhum animal saiu no período.']);
  const k = C.caso22();
  k.s.hoje('2027-12-31');
  const r3 = k.s.consulta('financeiro.custosAnimal', { data: '2027-12-31', de: '2027-01-01' });
  assert.equal(r3.totais.resultado, 195340, 'com resultado, a soma das linhas (07, 2.2)');
  assert.equal(r3.totais.resultado_motivo, null);
});

test('achado 18: com a conciliação quebrada (o valor pago mexido à mão), o fechamento traz a frase do servidor sem "batem", e as frases da conciliação vêm em reais e com a data dd/mm/aaaa', () => {
  const s = C.montar('2026-10-20');
  const av = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-10-01', conta_id: s.conta('COMBUSTIVEL'), valor: 30000, descricao: 'Diesel' }, parcelas: [{ data_vencimento: '2026-10-15', pago_em: '2026-10-15' }] });
  const ok = s.consulta('financeiro.periodos', {});
  assert.equal(ok.fecha, true);
  assert.equal(ok.conciliacao_mensagem, 'caixa, resultado e estoques no custo batem até hoje');
  const p = s.tabela('PARCELAS').find((x) => x.financial_id === s.finDo(av.event_id)[0].financial_id);
  s.editar('PARCELAS', p.parcela_id, 'valor_pago', 3300000);
  const r = s.consulta('financeiro.periodos', {});
  assert.equal(r.fecha, false);
  assert.doesNotMatch(r.conciliacao_mensagem, /batem até hoje|centavos/);
  assert.match(r.conciliacao_mensagem, /R\$ [\d.]+,\d{2}/);
  assert.match(r.conciliacao_mensagem, /\d{2}\/\d{2}\/\d{4}/);
  const c = s.consulta('financeiro.conciliacao', { ate: '2026-10-20' });
  assert.ok(c.problemas.length >= 1);
  c.problemas.forEach((x) => { assert.doesNotMatch(x, /centavos|\d{4}-\d{2}-\d{2}/, x); });
  const res = s.consulta('financeiro.resultado', { de: '2026-10-01', ate: '2026-10-20' });
  (res.problemas || []).forEach((x) => { assert.doesNotMatch(x, /centavos|\d{4}-\d{2}-\d{2}/, x); });
});

test('achado 20: aplicar o preço do marco zero sem nenhum preço que valha nele é recusado (NADA_A_APLICAR, com o caminho) e não grava a correção; o patrimônio não oferece o botão; com o preço, aplica', () => {
  const { s } = rebanhoSemAbertura(false);
  const pat = s.consulta('financeiro.patrimonio', { serie_meses: 0 });
  assert.equal(pat.abertura.pode_aplicar, false, 'sem preço no marco zero, nada a aplicar');
  assert.match(pat.abertura.mensagem, /Nenhum preço da tabela vale no marco zero/);
  const antes = s.tabela('EVENTOS').length;
  const r = s.api('preco.aplicarAbertura', { acao: 'APLICAR', justificativa: 'Valor de abertura' }, C.TODOS);
  assert.equal(r.ok, false);
  assert.deepEqual(codigos(r.error), ['NADA_A_APLICAR']);
  assert.match(r.error.details[0].mensagem, /Nenhum preço da tabela vale no marco zero \(01\/01\/2026\)/);
  assert.equal(s.tabela('EVENTOS').length, antes, 'nada gravado');
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 350000, vigencia_inicio: '2025-12-01' } });
  assert.equal(s.consulta('financeiro.patrimonio', { serie_meses: 0 }).abertura.pode_aplicar, true);
  s.ok('preco.aplicarAbertura', { acao: 'APLICAR', justificativa: 'Valor de abertura' });
  assert.equal(s.consulta('financeiro.patrimonio', { serie_meses: 0 }).abertura.pela_tabela, 4);
});
