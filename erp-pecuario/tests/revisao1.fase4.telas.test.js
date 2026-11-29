'use strict';
/**
 * Fase 4, conserto da revisão (rodada 1; CONTRATOS, seção 64): os achados das telas e das regras que chegam a elas, pelo lado do
 * servidor (os números e as frases vêm de lá; a tela só mostra) — o total do custo acumulado sem zero inventado, as ações de cada
 * parcela no detalhe do lançamento, os totais do filtro dos títulos, o saldo projetado com os vencidos, o patrimônio sem R$ 0,00
 * inventado e o negociado antes do marco zero, o vencimento antes da data, o arrendamento sem o arrendador, a frase do lançamento
 * sem conta e a nota do bloco Financeiro do animal que saiu. Cada teste é o caminho do achado, escrito antes do conserto, pela
 * api(), com a integridade, a projeção e a identidade das três visões conferidas depois de cada comando.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const codigos = (e) => (e.details || []).map((d) => d.codigo);
const bicho = (b, sexo) => S.bicho({ brinco: b, sexo: sexo || 'F', data_nascimento: '2022-01-01', data_nascimento_confianca: 'CONFIRMADA' });

// ------------------------------------------------------------------ achado 7 ----
test('achado 7: o custo acumulado do total sem nenhuma aquisição conhecida é "—" (DADOS_INSUFICIENTES), nunca R$ 0,00; com parte conhecida, é a soma que a frase mostra e diz quantas cabeças ficam fora', () => {
  const s = C.montar('2026-03-10');
  s.ok('evento.registrar', S.entradaInicial(['1', '2', '3', '4'].map((b) => bicho(b)), { event_date: S.D0 }));
  const av = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-03-01', conta_id: s.conta('SERVICOS_VETERINARIOS'), valor: 90000, descricao: 'Visita' }, parcelas: [{ data_vencimento: '2026-03-20' }] });
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-01', financial_id: s.finDo(av.event_id)[0].financial_id, criterio: 'CABECAS', escopo_tipo: 'REBANHO', data_base: '2026-03-01' } });
  let t = s.consulta('financeiro.custosAnimal', { data: '2026-03-10' }).totais;
  assert.equal(t.custeio, 90000);
  assert.deepEqual([t.custo_acumulado.valor, t.custo_acumulado.motivo, t.custo_acumulado.n, t.custo_acumulado.sem], [null, 'DADOS_INSUFICIENTES', 0, 4]);
  assert.deepEqual([t.aquisicao.valor, t.aquisicao.motivo], [null, 'DADOS_INSUFICIENTES']);
  assert.match(t.custo_acumulado.mensagem, /4 cabeças sem custo de aquisição conhecido/);
  // Com a compra de um garrote por R$ 2.000,00: o total é a aquisição mais o custeio dele, parcial (4 cabeças fora).
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2026-03-05', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 200000, valor_animais: 200000 }, animais: [{ brinco: '90', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 12 }], parcelas: [{ data_vencimento: '2026-04-05' }] });
  t = s.consulta('financeiro.custosAnimal', { data: '2026-03-10' }).totais;
  assert.deepEqual([t.custo_acumulado.valor, t.custo_acumulado.aquisicao, t.custo_acumulado.custeio, t.custo_acumulado.parcial, t.custo_acumulado.sem], [200000, 200000, 0, true, 4]);
  assert.equal(t.custo_acumulado.valor, t.custo_acumulado.aquisicao + t.custo_acumulado.custeio, 'o total é a soma que a frase mostra');
  assert.match(t.custo_acumulado.mensagem, /^Aquisição R\$ 2\.000,00 \+ custeio R\$ 0,00 de 1 cabeça com custo de aquisição conhecido\. 4 cabeças sem custo de aquisição conhecido .* fora da soma, com R\$ 900,00 de custeio\./);
});

// ------------------------------------------------------------------ achado 13 ----
test('achado 13: o detalhe do lançamento traz as ações de cada parcela pela mesma conta da lista de títulos (o recebimento com dedução retida: baixa inteira, sem dividir nem baixar em parte)', () => {
  const s = C.montar('2026-11-10');
  const ent = s.ok('evento.registrar', S.entradaInicial([bicho('5', 'M')], { event_date: S.D0 }));
  const id = s.tabela('ANIMAIS').find((a) => a.evento_origem_id === ent.event_id).animal_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigorífico', tipos: 'COMPRADOR' } }).partner_id;
  const v = s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2026-11-10', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', preco_unitario: 300000, valor_bruto: 300000 }, animais: [{ animal_id: id }],
    parcelas: [{ data_vencimento: '2026-11-20' }], deducoes: [{ tipo: 'FUNRURAL', valor: 4500, retida_pelo_comprador: true }] });
  const rec = s.finDo(v.event_id).find((f) => f.natureza === 'RECEITA_VENDA_ANIMAIS');
  const ret = s.finDo(v.event_id).find((f) => f.retida_pelo_comprador === true);
  const det = s.consulta('financeiro.lancamento', { financial_id: rec.financial_id });
  const tit = s.consulta('financeiro.titulos', {}).itens.find((x) => x.financial_id === rec.financial_id);
  assert.deepEqual(det.parcelas[0].acoes, tit.acoes, 'a mesma conta nas duas telas');
  assert.deepEqual([det.parcelas[0].acoes.baixar, det.parcelas[0].acoes.dividir, det.parcelas[0].acoes.parcial], [true, false, false]);
  assert.match(det.parcelas[0].acoes.motivo, /encontro de contas/);
  const dr = s.consulta('financeiro.lancamento', { financial_id: ret.financial_id });
  assert.deepEqual([dr.parcelas[0].acoes.baixar, dr.parcelas[0].acoes.desfazer], [false, false]);
  // O avulso (título que se divide): dividir e baixar em parte.
  const av = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-11-01', conta_id: s.conta('COMBUSTIVEL'), valor: 30000, descricao: 'Diesel' }, parcelas: [{ data_vencimento: '2026-11-15' }] });
  const da = s.consulta('financeiro.lancamento', { financial_id: s.finDo(av.event_id)[0].financial_id });
  assert.deepEqual([da.parcelas[0].acoes.baixar, da.parcelas[0].acoes.dividir, da.parcelas[0].acoes.parcial, da.parcelas[0].acoes.motivo], [true, true, true, null]);
});

// ------------------------------------------------------------------ achados 14 e 15 ----
function diesel(s, saldo) {
  if (saldo !== undefined) s.ok('config.salvar', { valores: { caixa_saldo_inicial: saldo, caixa_saldo_inicial_data: '2026-11-01' } });
  return s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-11-01', conta_id: s.conta('COMBUSTIVEL'), valor: 30000, descricao: 'Diesel' },
    parcelas: [{ data_vencimento: '2026-11-01' }, { data_vencimento: '2026-11-15' }, { data_vencimento: '2026-12-15' }] });
}
test('achado 14: os totais dos títulos são os do filtro que a tela mostra (o período pelo vencimento; nos pagos, pelo pagamento)', () => {
  const s = C.montar('2026-11-13');
  diesel(s);
  const dez = s.consulta('financeiro.titulos', { de: '2026-12-01', ate: '2026-12-31' });
  assert.equal(dez.total, 1);
  assert.deepEqual([dez.totais.a_pagar, dez.totais.vencido_pagar, dez.soma_despesas], [10000, 0, 10000], 'dezembro: R$ 100,00, nada vencido nele');
  const tudo = s.consulta('financeiro.titulos', {});
  assert.deepEqual([tudo.totais.a_pagar, tudo.totais.vencido_pagar], [30000, 10000]);
  const nada = s.consulta('financeiro.titulos', { busca: 'sem resultado' });
  assert.deepEqual([nada.total, nada.totais.a_pagar], [0, 0]);
});

test('achado 15: o saldo projetado do fluxo e o alerta SALDO_PROJETADO_NEGATIVO contam os títulos vencidos e em aberto como devidos hoje', () => {
  const s = C.montar('2026-11-13');
  diesel(s, '150,00');
  const f = s.consulta('financeiro.fluxoCaixa', { data: '2026-11-13', de: '2026-11-01', ate: '2026-12-31' });
  assert.deepEqual([f.saldo.valor, f.vencidos.a_pagar], [15000, 10000]);
  assert.deepEqual(f.periodos.map((p) => [p.rotulo, p.saldo_fim]), [['nov/2026', -5000], ['dez/2026', -15000]], 'novembro: 150 − 100 (vencido) − 100; dezembro: − 100');
  const al = s.consulta('alerta.listar', {}).alertas.find((a) => a.codigo === 'SALDO_PROJETADO_NEGATIVO');
  assert.ok(al, 'o alerta aparece');
  assert.deepEqual([al.data, al.saldo, al.saldo_hoje], ['2026-11-15', -5000, 15000]);
  assert.match(al.mensagem, /O saldo de caixa fica negativo em 15\/11\/2026 \(-?R\$\s?-?50,00\), pelas parcelas em aberto, com as vencidas/);
  // Paga a vencida, o projetado volta a ser o de antes (sem vencidos).
  const pv = s.tabela('PARCELAS').find((p) => p.data_vencimento === '2026-11-01');
  s.ok('parcela.baixar', { parcela_id: pv.parcela_id, data_pagamento: '2026-11-13' });
  const f2 = s.consulta('financeiro.fluxoCaixa', { data: '2026-11-13', de: '2026-11-01', ate: '2026-12-31' });
  assert.deepEqual([f2.saldo.valor, f2.vencidos.a_pagar, f2.periodos.map((p) => p.saldo_fim)], [5000, 0, [-5000, -15000]]);
});

// ------------------------------------------------------------------ achados 16 e 23 ----
test('achados 16 e 23: o patrimônio sem preço gravado mostra "—" nos grupos e no custo (nunca R$ 0,00); o grupo em parte valorado vem "parcial"; antes do marco zero, o negociado traz o motivo, sem período invertido', () => {
  const s = C.montar('2026-03-10');
  s.ok('evento.registrar', S.entradaInicial([bicho('1'), bicho('2'), bicho('3', 'M')], { event_date: S.D0 }));
  const r = s.consulta('financeiro.patrimonio', { serie_meses: 0 });
  assert.equal(r.estimado.valor, null);
  r.por_categoria.concat(r.por_pasto).forEach((g) => assert.deepEqual([g.valor, g.motivo, g.parcial], [null, 'SEM_VALOR_DE_REFERENCIA', false], g.nome));
  assert.deepEqual([r.custo.valor, r.custo.motivo, r.custo.com_custo, r.custo.sem_custo], [null, 'DADOS_INSUFICIENTES', 0, 3]);
  const antes = s.consulta('financeiro.patrimonio', { data: '2025-12-15', serie_meses: 0 });
  assert.deepEqual([antes.negociado.valor, antes.negociado.motivo, antes.negociado.de], [null, 'ANTERIOR_AO_MARCO_ZERO', null]);
});

// ------------------------------------------------------------------ achados 19 e 20 ----
test('achados 19 e 20: o contrato das parcelas diz o que o servidor confere (sem regra de vencimento × data: o desenho não a tem); o arrendamento pede o arrendador e o pasto arrendado (a integridade acusa o arrendamento sem o arrendador)', () => {
  const s = C.montar('2026-03-10');
  // 19: o desenho (03b, seções 10 e 11; RN-076, RN-081) regra o pagamento (não antes da competência), não o vencimento — a conta
  // registrada depois de vencer nasce vencida, e o alerta de vencidos a mostra. O contrato (56.1) dizia "vencimento ≥ a data".
  const av = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-03-10', conta_id: s.conta('COMBUSTIVEL'), valor: 30000 }, parcelas: [{ data_vencimento: '2026-03-01' }] });
  assert.equal(s.consulta('financeiro.titulos', {}).itens.find((x) => x.financial_id === s.finDo(av.event_id)[0].financial_id).situacao, 'VENCIDA');
  const contratos = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'docs', 'CONTRATOS.md'), 'utf8');
  const s561 = contratos.slice(contratos.indexOf('### 56.1 '), contratos.indexOf('### 56.2 '));
  assert.doesNotMatch(s561, /vencimento ≥ a data/, 'o contrato não promete a regra que o servidor não tem');
  // O arrendamento: o arrendador e o pasto arrendado.
  const arr = (extra) => ({ tipo: 'LANCAMENTO_FINANCEIRO', campos: Object.assign({ event_date: '2026-03-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 60000, pasture_id: S.PASTOS.B, competencia_inicio: '2026-03-01', competencia_fim: '2026-03-31' }, extra || {}), parcelas: [{ data_vencimento: '2026-03-05' }] });
  assert.deepEqual(codigos(s.falha('evento.registrar', arr())).sort(), ['CAMPO_OBRIGATORIO', 'PASTO_NAO_ARRENDADO']);
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
  assert.deepEqual(codigos(s.falha('evento.registrar', arr({ partner_id: viz }))), ['PASTO_NAO_ARRENDADO']);
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz }, justificativa: 'Arrendado' });
  const ok = s.ok('evento.registrar', arr({ partner_id: viz }));
  // A posse revista depois (cadastro sem vigência) não recusa a correção sem mudança do aluguel antigo.
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'PROPRIO', arrendador_id: null }, justificativa: 'Compramos o pasto' });
  s.ok('evento.corrigir', { event_id: ok.event_id, justificativa: 'Só a anotação', mudanca: { campos: { notes: 'conferido' } } });
  // Sem o arrendador, mexido na planilha: a integridade acusa (invariante 21).
  const f = s.tabela('FINANCEIRO').find((x) => x.conta_id === s.conta('ARRENDAMENTO_PASTO') && x.status === 'ATIVO');
  s.editar('FINANCEIRO', f.financial_id, 'partner_id', '');
  assert.ok(s.integridade().achados.some((a) => /precisa do pasto arrendado, do período e do arrendador/.test(a.mensagem)));
});

// ------------------------------------------------------------------ achado 22 ----
test('achado 22: o alerta do lançamento sem conta traz a frase de cada item pelo servidor, sem o identificador da conta', () => {
  const s = C.montar('2026-03-10');
  const av = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-03-01', conta_id: s.conta('COMBUSTIVEL'), valor: 30000, descricao: 'Diesel' }, parcelas: [{ data_vencimento: '2026-03-20' }] });
  const conta = s.conta('COMBUSTIVEL');
  s.editar('FINANCEIRO', s.finDo(av.event_id)[0].financial_id, 'conta_id', '00000000-0000-4000-8000-00000000ffff');
  const al = s.consulta('alerta.listar', {}).alertas.find((a) => a.codigo === 'LANCAMENTO_SEM_CONTA');
  assert.ok(al);
  assert.match(al.itens[0].mensagem, /^O lançamento "Diesel", de 01\/03\/2026, aponta para uma conta que não está mais no plano de contas/);
  assert.doesNotMatch(al.itens[0].mensagem, /0000/);
  assert.ok(conta);
});

// ------------------------------------------------------------------ achado 24 ----
test('achado 24: a ficha do animal que saiu diz, pelo servidor, que o bloco Financeiro é pelo rateio de hoje quando o rateio depois da saída mudou o custo dele', () => {
  const s = C.montar('2026-03-10');
  const ent = s.ok('evento.registrar', S.entradaInicial([bicho('6'), bicho('7')], { event_date: S.D0 }));
  const [seis, sete] = ['6', '7'].map((b) => s.tabela('ANIMAIS').find((a) => a.brinco === b).animal_id);
  const av = s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-03-10', conta_id: s.conta('SERVICOS_VETERINARIOS'), valor: 370, descricao: 'Vacina' }, parcelas: [{ data_vencimento: '2026-03-20' }] });
  const fid = s.finDo(av.event_id)[0].financial_id;
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-03-10', financial_id: fid, criterio: 'CABECAS', escopo_tipo: 'LISTA', data_base: '2026-03-10' }, animais_rateio: [{ animal_id: seis }, { animal_id: sete }] });
  s.hoje('2026-04-20');
  s.ok('evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-04-20', causa: 'DOENCA' }, animais: [{ animal_id: seis }] });
  let h = s.consulta('animal.ficha', { animal_id: seis }).financeiro;
  assert.equal(h.nota_rateio, null, 'sem rateio depois da saída, nada a dizer');
  s.hoje('2026-05-10');
  s.ok('evento.registrar', { tipo: 'RATEIO', campos: { event_date: '2026-05-10', financial_id: fid, criterio: 'MANUAL', escopo_tipo: 'LISTA', justificativa_rateio: 'O 6 tomou a dose maior' }, animais_rateio: [{ animal_id: seis, valor: 270 }, { animal_id: sete, valor: 100 }] });
  h = s.consulta('animal.ficha', { animal_id: seis }).financeiro;
  assert.equal(h.custeio, 270);
  assert.match(h.nota_rateio, /^Pelo rateio de hoje: depois da saída em 20\/04\/2026, o custo dele mudou por rateio \(na data da saída, o custeio era de R\$ 1,85\)/);
  assert.ok(ent.event_id);
});
