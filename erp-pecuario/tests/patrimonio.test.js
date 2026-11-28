'use strict';
/**
 * Fase 4, E4.6 (CONTRATOS, seção 60): os preços de referência (TABELA_PRECOS, `preco.salvar`; 03a, seção 4.14) e o patrimônio
 * pecuário numa data (`financeiro.patrimonio`; 07, seção 7; RN-085 a RN-087): o valor do animal pela ordem de busca (o valor
 * manual dentro da validade, o preço da categoria, a linha geral, sem referência), as três bases (os exemplos conferidos do 03a e
 * do 07), a cobertura ao lado do total, o custo e o negociado nunca somados, a série mensal sem snapshot, a regra de tempo (o preço
 * e o peso de depois não mudam D; o fato retroativo muda) e o valor de abertura pela tabela do marco zero — no registro do rebanho
 * inicial, na correção (o congelado), em massa (`preco.aplicarAbertura`), desfeito, com o período fechado e sobre o rebanho
 * importado.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const A = require('./apoio-ct19');

const codigos = (e) => (e.details || []).map((d) => d.codigo);
const b64 = (t) => Buffer.from(t, 'utf8').toString('base64');
const FORMATO = { delimitador: ';', codificacao: 'UTF-8', formato_data: 'dd/MM/yyyy', decimal: ',' };

function cat(s, codigo) { return s.tabela('CATEGORIAS').find((c) => c.codigo === codigo).category_id; }
function porBrinco(r) { return Object.fromEntries((r.animais || []).map((a) => [a.brinco, a])); }
/** O valor do animal na data, pela rota (null quando sem valor). */
function valorEm(s, D, brinco) { const a = porBrinco(s.consulta('financeiro.patrimonio', { data: D, animais: true, serie_meses: 0 }))[brinco]; return a ? a.valor : undefined; }
/** O período financeiro fechado até `data` (o parâmetro, por um comando auditado como o da tela de configurações). */
function fecharAte(s, data) {
  s.exec((ctx) => s.G.UnitOfWork.run(ctx, {
    rota: 'teste.bloqueio', idempotencyKey: 'bloqueio-' + data, dados: { data }, reads: ['CONFIGURACOES'],
    tratador: (tx) => { s.G.AuditService.alteracao(tx, 'CONFIGURACOES', 'fin_bloqueio_ate', { valor: data }); return { resumo: { ok: true } }; },
  }));
}
/**
 * O rebanho de referência: boi de 540 kg (castrado, 5 anos), novilho de 26 meses sem peso na entrada (pesado com 210 kg em 10/01),
 * touro de 800 kg, vaca parida de 450 kg e novilha de 17 meses sem peso, no marco zero (01/01/2026).
 */
function rebanho(campos) {
  const s = A.montar('2026-01-10');
  const ini = s.ok('evento.registrar', S.entradaInicial([
    S.bicho({ brinco: '10', sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA', peso: 540, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: '11', sexo: 'M', data_nascimento: '2023-11-01', data_nascimento_confianca: 'ESTIMADA' }),
    S.bicho({ brinco: '12', sexo: 'M', reprodutor: true, data_nascimento: '2018-01-01', data_nascimento_confianca: 'ESTIMADA', peso: 800, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: '13', sexo: 'F', partos_previos: 2, data_nascimento: '2019-01-01', data_nascimento_confianca: 'ESTIMADA', peso: 450, metodo_pesagem: 'BALANCA', pasto_destino_id: S.PASTOS.B }),
    S.bicho({ brinco: '14', sexo: 'F', data_nascimento: '2024-08-01', data_nascimento_confianca: 'ESTIMADA', pasto_destino_id: S.PASTOS.B }),
  ], Object.assign({ event_date: S.D0 }, campos || {})));
  const id = Object.fromEntries(ini.animais.map((a) => [a.brinco, a.animal_id]));
  s.ok('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-01-10', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: id['11'], peso: 210 }] });
  return { s, ini, id };
}

test('valor do animal (03a, 4.14; 07, seção 7): boi por arroba R$ 5.990,40; novilho por kg R$ 2.310,00 e, com a pesagem vencida, R$ 3.630,00 pelo peso de referência; touro pelo valor manual e, vencido, pela categoria; a fêmea sem referência fora da soma; a cobertura ao lado do total', () => {
  const { s, id } = rebanho();
  A.hoje(s, '2026-11-20');
  s.ok('categoria.salvar', { category_id: cat(s, 'NOVILHO'), campos: { peso_referencia_kg: 330 }, justificativa: 'Peso de referência do novilho' });
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat(s, 'BOI'), base: 'ARROBA', valor: 32000, rendimento_carcaca_pct: 52, vigencia_inicio: '2026-01-01', fonte: 'cotação regional' } });
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat(s, 'NOVILHO'), base: 'KG_VIVO', valor: 1100, vigencia_inicio: '2026-01-01' } });
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat(s, 'TOURO'), base: 'CABECA', valor: 1500000, vigencia_inicio: '2026-01-01' } });
  s.ok('preco.salvar', { campos: { escopo: 'ANIMAL', animal_id: id['12'], base: 'CABECA', valor: 1800000, vigencia_inicio: '2026-01-01', fonte: 'avaliação própria' } });
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat(s, 'VACA'), base: 'KG_VIVO', valor: 900, vigencia_inicio: '2026-01-01' } });
  // 09/07/2026: a pesagem do novilho (10/01) tem 180 dias, ainda vale; o valor manual do touro tem 189 dias e venceu.
  const jul = s.consulta('financeiro.patrimonio', { data: '2026-07-09', animais: true, serie_meses: 0 });
  const a = porBrinco(jul);
  assert.deepEqual([a['10'].valor, a['10'].origem, a['10'].base, a['10'].arrobas, a['10'].rendimento_pct], [599040, 'CATEGORIA', 'ARROBA', 18.72, 52], 'boi de 540 kg a 52%: 18,72 @ × R$ 320,00');
  assert.deepEqual([a['11'].valor, a['11'].peso_kg, a['11'].peso_situacao, a['11'].peso_estimado], [231000, 210, 'PESADO', false], 'novilho de 210 kg × R$ 11,00');
  assert.deepEqual([a['12'].valor, a['12'].origem, a['12'].manual_vencido !== null], [1500000, 'CATEGORIA', true], 'o valor manual passou de 180 dias: vale o preço da categoria');
  assert.deepEqual([a['13'].valor, a['14'].valor, a['14'].motivo], [405000, null, 'SEM_VALOR_DE_REFERENCIA'], 'vaca de 450 kg × R$ 9,00; a novilha sem preço fica fora');
  assert.deepEqual(jul.estimado, { valor: 599040 + 231000 + 1500000 + 405000, motivo: null, n: 4, rotulo: 'estimado', parcial: true });
  assert.deepEqual([jul.cobertura.cabecas, jul.cobertura.valoradas, jul.cobertura.por_manual, jul.cobertura.por_categoria, jul.cobertura.manual_vencido, jul.cobertura.sem_referencia, jul.cobertura.pct], [5, 4, 0, 4, 1, 1, 80]);
  // O boi e a vaca foram pesados no marco zero: em 09/07 a pesagem tem 189 dias e venceu (o último peso, estimado). O novilho,
  // pesado em 10/01, tem a pesagem recente (180 dias); o touro vale por cabeça (o preço não pede peso).
  assert.deepEqual([jul.cobertura.peso_medido, jul.cobertura.peso_estimado], [1, 2], 'quanto do rebanho valorado pelo peso tem pesagem recente');
  assert.equal(jul.cobertura.rotulo, '4 de 5 cabeças valoradas (80,0%): 4 pela tabela; 1 com pesagem recente; 2 com peso estimado; 1 sem valor de referência; 1 com o valor manual vencido (vale o preço da categoria).');
  // 30/06/2026 (180 dias do valor manual): o manual ainda vale.
  const jun = porBrinco(s.consulta('financeiro.patrimonio', { data: '2026-06-30', animais: true, serie_meses: 0 }));
  assert.deepEqual([jun['12'].valor, jun['12'].origem], [1800000, 'ANIMAL']);
  // 31/10/2026: a pesagem de 10/01 tem 294 dias, vencida — vale o maior entre ela e a referência (330 kg), estimado: R$ 3.630,00.
  const out = s.consulta('financeiro.patrimonio', { data: '2026-10-31', animais: true, serie_meses: 0 });
  const o = porBrinco(out);
  assert.deepEqual([o['11'].valor, o['11'].peso_kg, o['11'].peso_situacao, o['11'].peso_estimado], [363000, 330, 'PESAGEM_VENCIDA', true]);
  assert.equal(out.cobertura.peso_estimado, 3, 'o novilho, o boi e a vaca (pesados há mais de 180 dias) com peso estimado');
  assert.equal(out.cobertura.peso_medido, 0, 'nenhuma pesagem recente em 31/10');
  // Por categoria e por pasto: a mesma soma agrupada pelo animal em D; as partes somam o total, sem centavo a mais ou a menos.
  const soma = (l) => l.reduce((x, g) => x + g.valor, 0);
  assert.equal(soma(out.por_categoria), out.estimado.valor);
  assert.equal(soma(out.por_pasto), out.estimado.valor);
  assert.deepEqual(out.por_pasto.map((g) => [g.nome, g.cabecas, g.valoradas]), [['Pasto A', 3, 3], ['Pasto B', 2, 1]]);
  assert.deepEqual(out.por_categoria.map((g) => [g.nome, g.cabecas, g.valoradas]), [['Touro', 1, 1], ['Vaca', 1, 1], ['Novilho', 1, 1], ['Novilha (24 meses ou mais)', 1, 0], ['Boi', 1, 1]], 'na ordem de prioridade das categorias, a categoria de cada animal em D');
  // Com filtro: só as fêmeas; só o Pasto B; só a categoria Boi (o pasto e a categoria do animal em D).
  assert.deepEqual([s.consulta('financeiro.patrimonio', { data: '2026-10-31', sexo: 'F', serie_meses: 0 }).estimado.valor, s.consulta('financeiro.patrimonio', { data: '2026-10-31', pasture_id: S.PASTOS.B, serie_meses: 0 }).estimado.valor, s.consulta('financeiro.patrimonio', { data: '2026-10-31', category_id: cat(s, 'BOI'), serie_meses: 0 }).estimado.valor], [405000, 405000, o['10'].valor]);
  // As linhas que valem em D na tabela: uma por alvo (o manual vencido continua sendo a linha do animal, marcada como vigente).
  assert.equal(out.precos.todas.length, 5);
  assert.deepEqual(out.precos.vigentes.map((p) => p.escopo).sort(), ['ANIMAL', 'CATEGORIA', 'CATEGORIA', 'CATEGORIA', 'CATEGORIA']);
});

test('sem referência e rebanho vazio (P9): com cabeças e nenhum preço, null com SEM_VALOR_DE_REFERENCIA; antes do marco zero, ANTERIOR_AO_MARCO_ZERO; rebanho vazio vale R$ 0,00; a linha geral vale para quem não tem preço da categoria', () => {
  const { s } = rebanho();
  A.hoje(s, '2026-03-01');
  const r = s.consulta('financeiro.patrimonio', { data: '2026-03-01', serie_meses: 0 });
  assert.deepEqual(r.estimado, { valor: null, motivo: 'SEM_VALOR_DE_REFERENCIA', n: 0, rotulo: 'estimado' });
  assert.equal(r.cobertura.rotulo, '0 de 5 cabeças valoradas (0,0%); 5 sem valor de referência.');
  const antes = s.consulta('financeiro.patrimonio', { data: '2025-12-31', serie_meses: 0 });
  assert.deepEqual([antes.motivo, antes.estimado.motivo, antes.estimado.valor], ['ANTERIOR_AO_MARCO_ZERO', 'ANTERIOR_AO_MARCO_ZERO', null]);
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 300000, vigencia_inicio: '2026-01-01' } });
  const g = s.consulta('financeiro.patrimonio', { data: '2026-03-01', serie_meses: 0 });
  assert.deepEqual([g.estimado.valor, g.cobertura.por_geral, g.cobertura.valoradas], [1500000, 5, 5]);
  // Rebanho vazio por filtro: zero é informação.
  const vazio = s.consulta('financeiro.patrimonio', { data: '2026-03-01', sexo: 'F', pasture_id: S.PASTOS.A, serie_meses: 0 });
  assert.deepEqual([vazio.estimado.valor, vazio.estimado.motivo, vazio.cobertura.cabecas], [0, null, 0]);
});

test('preco.salvar (03a, 4.14): só de inserção; o preço novo com o mesmo início substitui o anterior dali em diante e o passado fica; o fim da vigência; as recusas em português; o mesmo preço duas vezes pede confirmação; o rendimento padrão fica gravado na linha', () => {
  const { s, id } = rebanho();
  A.hoje(s, '2026-06-01');
  const boi = cat(s, 'BOI');
  const p1 = s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: boi, base: 'ARROBA', valor: 30000, vigencia_inicio: '2026-01-01' } });
  assert.deepEqual([p1.preco.rendimento_carcaca_pct, p1.preco.alvo, p1.substitui], [50, 'Boi', null], 'sem rendimento: o padrão (50%) gravado na linha');
  // Mudar o padrão depois não muda o valor de uma data passada (o rendimento é da linha).
  const antes = valorEm(s, '2026-02-01', '10');
  s.ok('config.salvar', { valores: { rendimento_carcaca_padrao_pct: '55' } });
  assert.equal(valorEm(s, '2026-02-01', '10'), antes);
  assert.equal(antes, 540000, '540 kg × 50% ÷ 15 = 18 @ × R$ 300,00');
  // Preço novo a partir de 01/04: o passado continua com o antigo.
  const p2 = s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: boi, base: 'ARROBA', valor: 33000, rendimento_carcaca_pct: 50, vigencia_inicio: '2026-04-01' } });
  assert.equal(p2.substitui.preco_id, p1.preco_id);
  assert.deepEqual([valorEm(s, '2026-03-31', '10'), valorEm(s, '2026-04-01', '10')], [540000, 594000]);
  // O mesmo início de novo: substitui o de 01/04 (a correção do preço é linha nova).
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: boi, base: 'ARROBA', valor: 32000, rendimento_carcaca_pct: 50, vigencia_inicio: '2026-04-01', observacoes: 'cotação corrigida' } });
  assert.equal(valorEm(s, '2026-04-01', '10'), 576000);
  // Um preço com fim: depois do fim, vale o anterior que continua aberto.
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: boi, base: 'CABECA', valor: 700000, vigencia_inicio: '2026-05-01', vigencia_fim: '2026-05-10' } });
  assert.deepEqual([valorEm(s, '2026-05-10', '10'), valorEm(s, '2026-05-11', '10')], [700000, 576000]);
  // O mesmo preço duas vezes: confirmação (a política de POSSIVEL_DUPLICIDADE).
  const dup = s.api('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: boi, base: 'CABECA', valor: 700000, vigencia_inicio: '2026-05-01', vigencia_fim: '2026-05-10' } }, []);
  assert.deepEqual([dup.error.code, codigos(dup.error)], ['NEEDS_CONFIRMATION', ['POSSIVEL_DUPLICIDADE']]);
  // As recusas.
  const linhas = s.tabela('TABELA_PRECOS').length;
  const recusa = (campos, extra) => { const e = s.falha('preco.salvar', Object.assign({ campos }, extra || {})); assert.equal(e.code, 'VALIDATION'); return codigos(e); };
  assert.deepEqual(recusa({}).sort(), ['CAMPO_OBRIGATORIO', 'CAMPO_OBRIGATORIO', 'CAMPO_OBRIGATORIO', 'CAMPO_OBRIGATORIO'].sort());
  assert.deepEqual(recusa({ escopo: 'ANIMAL', base: 'CABECA', valor: 100, vigencia_inicio: '2026-01-01' }), ['CAMPO_OBRIGATORIO']);
  assert.deepEqual(recusa({ escopo: 'GERAL', category_id: boi, base: 'CABECA', valor: 100, vigencia_inicio: '2026-01-01' }), ['CAMPO_NAO_SE_APLICA']);
  assert.deepEqual(recusa({ escopo: 'GERAL', base: 'KG_VIVO', valor: 100, rendimento_carcaca_pct: 50, vigencia_inicio: '2026-01-01' }), ['CAMPO_NAO_SE_APLICA']);
  assert.deepEqual(recusa({ escopo: 'GERAL', base: 'ARROBA', valor: 100, rendimento_carcaca_pct: 100, vigencia_inicio: '2026-01-01' }), ['VALOR_FORA_DA_FAIXA']);
  assert.deepEqual(recusa({ escopo: 'GERAL', base: 'CABECA', valor: 0, vigencia_inicio: '2026-01-01' }), ['VALOR_INVALIDO']);
  assert.deepEqual(recusa({ escopo: 'GERAL', base: 'CABECA', valor: 100000001, vigencia_inicio: '2026-01-01' }), ['VALOR_FORA_DA_FAIXA']);
  assert.deepEqual(recusa({ escopo: 'GERAL', base: 'CABECA', valor: 100, vigencia_inicio: '2026-02-01', vigencia_fim: '2026-01-31' }), ['VIGENCIA_INVERTIDA']);
  assert.deepEqual(recusa({ escopo: 'GERAL', base: 'DUZIA', valor: 100, vigencia_inicio: '2026-02-31' }).sort(), ['FORMATO_INVALIDO', 'VALOR_FORA_DA_LISTA']);
  assert.deepEqual(recusa({ escopo: 'GERAL', base: 'CABECA', valor: 100, vigencia_inicio: '2026-01-01', cor: 'azul' }), ['CAMPO_DESCONHECIDO']);
  assert.deepEqual(recusa({ escopo: 'ANIMAL', animal_id: s.tabela('ANIMAIS').find((a) => a.situacao_cadastral === 'EXTERNO') ? s.tabela('ANIMAIS').find((a) => a.situacao_cadastral === 'EXTERNO').animal_id : 'nao-existe', base: 'CABECA', valor: 100, vigencia_inicio: '2026-01-01' }), ['NAO_ENCONTRADO']);
  assert.deepEqual(recusa({ escopo: 'GERAL', base: 'CABECA', valor: 100, vigencia_inicio: '2026-01-01' }, { preco_id: p1.preco_id }), ['PRECO_NAO_SE_EDITA']);
  s.ok('categoria.salvar', { category_id: cat(s, 'BEZERRO'), campos: { ativo: false }, justificativa: 'Sem bezerros' }, ['CATEGORIAS_SEM_COBERTURA']);
  assert.deepEqual(recusa({ escopo: 'CATEGORIA', category_id: cat(s, 'BEZERRO'), base: 'CABECA', valor: 100, vigencia_inicio: '2026-01-01' }), ['CATEGORIA_INATIVA']);
  assert.equal(s.tabela('TABELA_PRECOS').length, linhas, 'nenhuma recusa gravou linha');
  // A linha gravada é auditada (CRIAR, com o carimbo da operação) e o valor manual de um animal do rebanho é aceito.
  const m = s.ok('preco.salvar', { campos: { escopo: 'ANIMAL', animal_id: id['12'], base: 'CABECA', valor: 1800000, vigencia_inicio: '2026-01-01' }, justificativa: 'Touro avaliado' });
  const aud = s.tabela('AUDITORIA').filter((x) => x.entidade === 'TABELA_PRECOS' && x.entity_id === m.preco_id);
  assert.deepEqual(aud.map((x) => [x.acao, x.campo]).sort(), [['CRIAR', 'animal_id'], ['CRIAR', 'base'], ['CRIAR', 'escopo'], ['CRIAR', 'valor'], ['CRIAR', 'vigencia_inicio']].sort());
  assert.ok(aud.every((x) => x.justificativa === 'Touro avaliado'));
  assert.equal(m.preco.alvo, 'Brinco 12 (' + s.tabela('ANIMAIS').find((a) => a.animal_id === id['12']).codigo_interno + ')');
});

test('regra de tempo (o valor numa data D): o preço com início depois de D e a pesagem depois de D não mudam D; a pesagem retroativa e o preço retroativo mudam; a série mensal é o rebanho de cada fim de mês × o preço que valia nele', () => {
  const { s, id } = rebanho();
  A.hoje(s, '2026-05-15');
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'KG_VIVO', valor: 1000, vigencia_inicio: '2026-01-01' } });
  const D = '2026-03-31';
  const r0 = s.consulta('financeiro.patrimonio', { data: D, serie_meses: 0 });
  // Fatos e preços depois de D.
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'KG_VIVO', valor: 1500, vigencia_inicio: '2026-04-01' } });
  s.ok('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-04-10', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: id['10'], peso: 600 }] });
  const r1 = s.consulta('financeiro.patrimonio', { data: D, serie_meses: 0 });
  assert.deepEqual(r1.estimado, r0.estimado, 'nada de depois de D muda D');
  assert.deepEqual(r1.cobertura, r0.cobertura);
  // Fato retroativo (pesagem em 20/03): muda D só para o animal pesado.
  const antes = porBrinco(s.consulta('financeiro.patrimonio', { data: D, animais: true, serie_meses: 0 }));
  s.ok('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-03-20', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: id['13'], peso: 470 }] });
  const depois = porBrinco(s.consulta('financeiro.patrimonio', { data: D, animais: true, serie_meses: 0 }));
  assert.deepEqual([antes['13'].valor, depois['13'].valor], [450000, 470000]);
  ['10', '11', '12', '14'].forEach((b) => assert.deepEqual(depois[b], antes[b], 'a linha de cada outro animal fica igual: ' + b));
  // Preço retroativo (início em 01/03, gravado hoje): muda D.
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat(s, 'VACA'), base: 'CABECA', valor: 400000, vigencia_inicio: '2026-03-01' } });
  assert.equal(valorEm(s, D, '13'), 400000);
  assert.equal(valorEm(s, '2026-02-28', '13'), 450000, 'antes do início, a linha geral');
  // A série: os fins de mês até D (o último é D), cada um com o preço e o rebanho daquele dia; a de hoje termina hoje.
  const r = s.consulta('financeiro.patrimonio', { data: '2026-05-15', serie_meses: 6 });
  assert.deepEqual(r.serie.map((p) => [p.mes, p.data, p.motivo]), [['2025-12', '2025-12-31', 'ANTERIOR_AO_MARCO_ZERO'], ['2026-01', '2026-01-31', null], ['2026-02', '2026-02-28', null], ['2026-03', '2026-03-31', null], ['2026-04', '2026-04-30', null], ['2026-05', '2026-05-15', null]]);
  const ponto = (mes) => r.serie.find((p) => p.mes === mes);
  r.serie.filter((p) => !p.motivo).forEach((p) => {
    const dia = s.consulta('financeiro.patrimonio', { data: p.data, serie_meses: 0 });
    assert.equal(p.valor, dia.estimado.valor, 'o ponto da série = o patrimônio daquele dia: ' + p.mes);
    assert.deepEqual([p.cabecas, p.valoradas, p.peso_medido, p.peso_estimado, p.sem_valor], [dia.cobertura.cabecas, dia.cobertura.valoradas, dia.cobertura.peso_medido, dia.cobertura.peso_estimado, dia.cobertura.cabecas - dia.cobertura.valoradas], 'a cobertura do ponto: ' + p.mes);
  });
  // Quanto do rebanho valorado por kg tem pesagem recente em cada fim de mês: antes do marco zero, nada; em janeiro e fevereiro,
  // os quatro pesados (a novilha 14 não tem peso nenhum); a partir de março a vaca vale por cabeça (o preço retroativo de 01/03),
  // e o peso dela deixa de contar.
  assert.deepEqual(r.serie.map((p) => p.peso_medido), [0, 4, 4, 3, 3, 3]);
  assert.equal(ponto('2026-03').valor, s.consulta('financeiro.patrimonio', { data: D, serie_meses: 0 }).estimado.valor);
  // O mesmo pedido sem a data, hoje, é o pedido com a data de hoje; com o relógio adiantado, a data passada não muda.
  const semData = s.consulta('financeiro.patrimonio', { serie_meses: 3 });
  const comData = s.consulta('financeiro.patrimonio', { data: '2026-05-15', serie_meses: 3 });
  assert.deepEqual(semData, comData);
  const passado = s.consulta('financeiro.patrimonio', { data: D, serie_meses: 3, animais: true });
  A.hoje(s, '2027-02-01');
  const adiante = s.consulta('financeiro.patrimonio', { data: D, serie_meses: 3, animais: true });
  assert.deepEqual(Object.assign({}, adiante, { abertura: null }), Object.assign({}, passado, { abertura: null }), 'a resposta de D não depende da data de hoje');
  // Data futura e as outras recusas da consulta.
  const fut = s.api('financeiro.patrimonio', { data: '2027-02-02' });
  assert.deepEqual([fut.error.code, codigos(fut.error)], ['VALIDATION', ['DATA_FUTURA']]);
  assert.deepEqual(codigos(s.api('financeiro.patrimonio', { serie_meses: 37 }).error), ['VALOR_FORA_DA_FAIXA']);
  assert.deepEqual(codigos(s.api('financeiro.patrimonio', { sexo: 'X' }).error), ['VALOR_FORA_DA_LISTA']);
  assert.deepEqual(codigos(s.api('financeiro.patrimonio', { data: '2026-05-01', de: '2026-05-02' }).error), ['PERIODO_INVERTIDO']);
  assert.equal(s.api('financeiro.patrimonio', { pasture_id: 'nao-existe' }).error.code, 'NOT_FOUND');
});

test('três rótulos, nunca somados (RN-087): o custo é o custo de aquisição do rebanho ativo em D (o termo da conciliação) e o negociado são as vendas do período, com o preço médio; os filtros valem nos três', () => {
  const { s, id } = rebanho();
  A.hoje(s, '2026-02-10');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Recriador', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigorífico', tipos: 'COMPRADOR' } }).partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2026-02-10', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 500000 },
    animais: [{ brinco: '20', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, valor_individual: 250000 }, { brinco: '21', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, valor_individual: 250000 }],
    parcelas: [{ data_vencimento: '2026-03-10' }] });
  const c20 = cp.animais.find((a) => a.brinco === '20').animal_id;
  A.hoje(s, '2026-04-20');
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2026-04-20', partner_id: comp, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', valor_bruto: 600000 }, animais: [{ animal_id: c20, valor_individual: 300000 }, { animal_id: id['10'], valor_individual: 300000 }], parcelas: [{ data_vencimento: '2026-05-20' }] });
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 280000, vigencia_inicio: '2026-01-01' } });
  A.hoje(s, '2026-05-02');
  const r = s.consulta('financeiro.patrimonio', { data: '2026-04-30', serie_meses: 0 });
  const conc = s.consulta('financeiro.conciliacao', { ate: '2026-04-30' });
  assert.deepEqual([r.custo.valor, r.custo.cabecas, r.custo.com_custo, r.custo.sem_custo, r.custo.rotulo], [250000, 5, 1, 4, 'custo'], 'o 21 (comprado) tem custo; os do rebanho inicial sem valor de abertura não');
  assert.equal(r.custo.valor, conc.periodo.termos.custo_rebanho_ativo, 'sem filtro, o custo = o termo da conciliação');
  assert.deepEqual([r.negociado.valor, r.negociado.cabecas, r.negociado.vendas, r.negociado.preco_medio_cabeca, r.negociado.de, r.negociado.rotulo], [600000, 2, 1, 300000, '2026-01-01', 'negociado']);
  assert.deepEqual([r.estimado.valor, r.estimado.n], [5 * 280000, 5], 'o estimado é só a tabela (cinco cabeças em D)');
  // Com filtro de pasto: o negociado pelo pasto de cada animal no dia da venda (os dois estavam no Pasto A).
  const b = s.consulta('financeiro.patrimonio', { data: '2026-04-30', pasture_id: S.PASTOS.B, serie_meses: 0 });
  // As duas do Pasto B são do rebanho inicial sem valor de abertura: o custo delas é "—" (DADOS_INSUFICIENTES), nunca R$ 0,00
  // (revisão da Fase 4, rodada 1, achado 16).
  assert.deepEqual([b.negociado.valor, b.custo.valor, b.custo.motivo, b.estimado.valor], [0, null, 'DADOS_INSUFICIENTES', 2 * 280000]);
  const a = s.consulta('financeiro.patrimonio', { data: '2026-04-30', pasture_id: S.PASTOS.A, serie_meses: 0 });
  assert.deepEqual([a.negociado.valor, a.custo.valor, a.estimado.valor], [600000, 250000, 3 * 280000]);
  // O período das vendas: a partir de 21/04, nada.
  assert.equal(s.consulta('financeiro.patrimonio', { data: '2026-04-30', de: '2026-04-21', serie_meses: 0 }).negociado.valor, 0);
});

test('valor de abertura pela tabela no registro do rebanho inicial (07, seção 6; 03b, seção 2.6): o valor de cada animal é o do patrimônio no marco zero (ABERTURA_ESTIMADA); o valor digitado com o modo é recusado; a correção sem mudança mantém o valor mesmo com preço novo; a que muda o peso de um animal refaz só ele; o estorno cancela o lançamento', () => {
  const s = A.montar('2026-01-05');
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat(s, 'BOI'), base: 'ARROBA', valor: 30000, rendimento_carcaca_pct: 50, vigencia_inicio: '2025-12-01' } });
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 200000, vigencia_inicio: '2025-12-01' } });
  const animais = [
    S.bicho({ brinco: '30', sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA', peso: 450, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: '31', sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA', peso: 480, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: '32', sexo: 'F', data_nascimento: '2022-01-01', data_nascimento_confianca: 'ESTIMADA' }),
  ];
  // O valor digitado não combina com o modo (um evento usa um modo só).
  const mix = s.api('evento.registrar', S.entradaInicial([Object.assign({}, animais[0], { valor_abertura: 100000 })].concat(animais.slice(1)), { event_date: S.D0, valor_abertura_origem: 'TABELA_PRECOS' }));
  assert.deepEqual([mix.error.code, codigos(mix.error)], ['VALIDATION', ['VALOR_ABERTURA_DA_TABELA']]);
  const ini = s.ok('evento.registrar', S.entradaInicial(animais, { event_date: S.D0, valor_abertura_origem: 'TABELA_PRECOS' }));
  const ev = s.tabela('EVENTOS').find((e) => e.event_id === ini.event_id);
  assert.deepEqual(typeof ev.payload_json === 'string' ? JSON.parse(ev.payload_json) : ev.payload_json, { valor_abertura_origem: 'TABELA_PRECOS' });
  const id = Object.fromEntries(ini.animais.map((a) => [a.brinco, a.animal_id]));
  const ea = () => Object.fromEntries(s.tabela('EVENTO_ANIMAIS').filter((l) => s.tabela('EVENTOS').find((e) => e.event_id === l.event_id && e.status === 'CONFIRMADO' && e.event_type === 'ENTRADA_INICIAL')).map((l) => [l.animal_id, l.valor_individual]));
  assert.deepEqual([ea()[id['30']], ea()[id['31']], ea()[id['32']]], [450000, 480000, 200000], '450 × 50% ÷ 15 × R$ 300 = R$ 4.500,00; 480 kg → R$ 4.800,00; a fêmea pela linha geral');
  // O valor de abertura de cada animal = o valor estimado dele no marco zero pela rota do patrimônio (a mesma conta).
  const d0 = porBrinco(s.consulta('financeiro.patrimonio', { data: S.D0, animais: true, serie_meses: 0 }));
  ['30', '31', '32'].forEach((b) => assert.equal(d0[b].valor, ea()[id[b]], 'abertura = patrimônio em D0: ' + b));
  const proj = Object.fromEntries(s.tabela('ANIMAIS').filter((a) => a.brinco).map((a) => [a.brinco, [a.custo_aquisicao, a.custo_aquisicao_origem]]));
  assert.deepEqual([proj['30'], proj['31'], proj['32']], [[450000, 'ABERTURA_ESTIMADA'], [480000, 'ABERTURA_ESTIMADA'], [200000, 'ABERTURA_ESTIMADA']]);
  // A prévia da correção (evento.obter: a entrada sem mudança) traz o modo e nenhum valor por animal (é do servidor).
  const ent = s.consulta('evento.obter', { event_id: ini.event_id }).correcao;
  assert.equal(ent.campos.valor_abertura_origem, 'TABELA_PRECOS');
  assert.ok(ent.animais.every((x) => x.valor_abertura === undefined), JSON.stringify(ent.animais));
  // Preço novo para o marco zero depois do registro: a correção sem mudança mantém os valores (o fato congelado).
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 250000, vigencia_inicio: '2025-12-01' } });
  const c1 = s.ok('evento.corrigir', { event_id: ini.event_id, justificativa: 'Observação do lançamento', mudanca: { campos: { notes: 'contagem do vaqueiro' } } });
  assert.deepEqual([ea()[id['30']], ea()[id['31']], ea()[id['32']]], [450000, 480000, 200000], 'a correção de outro campo não refaz o valor pela tabela de hoje');
  // A correção que muda o peso de um animal refaz só ele (com a tabela de hoje); os outros ficam.
  s.ok('evento.corrigir', { event_id: c1.event_id, justificativa: 'Peso errado', mudanca: { animais: [{ animal_id: id['31'], peso: 510 }] } });
  assert.deepEqual([ea()[id['30']], ea()[id['31']], ea()[id['32']]], [450000, 510000, 200000]);
  // A correção que muda o sexo da fêmea (não muda a categoria de preço: a linha geral vale para os dois) mantém o valor dela.
  const atual = s.tabela('EVENTOS').filter((e) => e.event_type === 'ENTRADA_INICIAL' && e.status === 'CONFIRMADO')[0];
  // A correção que muda o sexo da fêmea muda a categoria dela no marco zero (Boi, pela arroba, sem peso): o valor é refeito e
  // ela fica sem valor (sem peso para o preço por arroba); os outros dois ficam como estavam.
  const c3 = s.ok('evento.corrigir', { event_id: atual.event_id, justificativa: 'Sexo errado', mudanca: { animais: [{ animal_id: id['32'], sexo: 'M', castrado: true, reprodutor: false }] } });
  assert.deepEqual([ea()[id['30']], ea()[id['31']], ea()[id['32']]], [450000, 510000, null]);
  assert.deepEqual(s.tabela('FINANCEIRO').filter((f) => f.status === 'ATIVO' && f.natureza === 'AQUISICAO_ANIMAIS').map((f) => f.valor), [960000]);
  // Estorno do rebanho inicial: o lançamento do saldo de abertura deixa de valer.
  s.ok('evento.estornar', { event_id: c3.event_id, justificativa: 'Lançado errado' });
  assert.deepEqual(s.tabela('FINANCEIRO').filter((f) => f.status === 'ATIVO' && f.natureza === 'AQUISICAO_ANIMAIS'), []);
});

/** O que a aplicação em massa muda e o que tem de voltar no desfazer: o custo, o resultado e a conciliação em datas da linha do tempo. */
function retrato(s, datas) {
  return datas.map((D) => {
    const c = s.consulta('financeiro.custosAnimal', { data: D });
    const r = s.consulta('financeiro.resultado', { de: '2026-01-01', ate: D });
    const conc = s.consulta('financeiro.conciliacao', { ate: D });
    return { D, custo: c.itens.map((x) => [x.brinco, x.aquisicao, x.aquisicao_origem, x.resultado.valor]), res: r.resultado ? r.resultado.total : r.total, fecha: conc.fecha, termos: conc.periodo.termos };
  });
}

test('preco.aplicarAbertura em massa (07, seção 6): os rebanhos iniciais sem valor recebem o valor pela tabela do marco zero numa operação só; o com valor informado fica (um modo por evento); a prévia do servidor é o que grava; aplicar de novo sem mudança é recusado e, com preço novo, refaz; desfazer volta ao que era (custo, resultado e conciliação); a trilha', () => {
  const s = A.montar('2026-01-05');
  const boi = cat(s, 'BOI');
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: boi, base: 'ARROBA', valor: 30000, rendimento_carcaca_pct: 50, vigencia_inicio: '2025-12-01' } });
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 200000, vigencia_inicio: '2025-12-01' } });
  const m = (b, peso, extra) => S.bicho(Object.assign({ brinco: b, sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA' }, peso ? { peso, metodo_pesagem: 'BALANCA' } : {}, extra || {}));
  const e1 = s.ok('evento.registrar', S.entradaInicial([m('40', 450), m('41', 480)], { event_date: S.D0 }));
  const e2 = s.ok('evento.registrar', S.entradaInicial([m('42', 600), S.bicho({ brinco: '43', data_nascimento: '2022-01-01', data_nascimento_confianca: 'ESTIMADA' })], { event_date: S.D0 }));
  const e3 = s.ok('evento.registrar', S.entradaInicial([m('44', 500, { valor_abertura: 350000 })], { event_date: S.D0 }));
  const id = {};
  [e1, e2, e3].forEach((e) => e.animais.forEach((a) => { id[a.brinco] = a.animal_id; }));
  // Uma venda depois, para o custo de aquisição entrar no resultado do mês.
  A.hoje(s, '2026-03-10');
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigorífico', tipos: 'COMPRADOR' } }).partner_id;
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2026-03-10', partner_id: comp, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', valor_bruto: 500000 }, animais: [{ animal_id: id['40'], valor_individual: 500000 }], parcelas: [{ data_vencimento: '2026-04-10' }] });
  A.hoje(s, '2026-04-01');
  const DATAS = ['2026-01-01', '2026-02-28', '2026-03-10', '2026-03-31'];
  const antes = retrato(s, DATAS);
  const ops = s.tabela('OPERACOES').length;
  // A prévia (o mesmo tratador, sem gravar).
  const sim = s.consulta('preco.simularAbertura', { justificativa: 'Valor de abertura pela tabela' });
  assert.deepEqual([sim.simulacao, sim.impactos.eventos, sim.impactos.animais, sim.impactos.valorados, sim.impactos.total], [true, 2, 4, 4, 450000 + 480000 + 600000 + 200000]);
  assert.equal(s.tabela('OPERACOES').length, ops, 'a prévia não grava');
  // Sem justificativa: recusa.
  assert.deepEqual(codigos(s.falha('preco.aplicarAbertura', {})), ['CAMPO_OBRIGATORIO']);
  const ap = s.ok('preco.aplicarAbertura', { justificativa: 'Valor de abertura pela tabela' });
  assert.equal(s.tabela('OPERACOES').length, ops + 1, 'uma operação só para os dois rebanhos iniciais');
  assert.deepEqual([ap.acao, ap.eventos.length, ap.com_valor, ap.total, ap.eventos.map((x) => x.substitui).sort()], ['APLICAR', 2, 4, sim.impactos.total, [e1.event_id, e2.event_id].sort()]);
  const proj = () => Object.fromEntries(s.tabela('ANIMAIS').filter((a) => a.brinco).map((a) => [a.brinco, [a.custo_aquisicao, a.custo_aquisicao_origem]]));
  assert.deepEqual(proj(), { 40: [450000, 'ABERTURA_ESTIMADA'], 41: [480000, 'ABERTURA_ESTIMADA'], 42: [600000, 'ABERTURA_ESTIMADA'], 43: [200000, 'ABERTURA_ESTIMADA'], 44: [350000, 'ABERTURA_INFORMADA'] });
  // A trilha: cada substituto aponta o original e leva a justificativa; o original fica estornado.
  ap.eventos.forEach((x) => {
    const ev = s.tabela('EVENTOS').find((e) => e.event_id === x.event_id);
    const pj = typeof ev.payload_json === 'string' ? JSON.parse(ev.payload_json) : ev.payload_json;
    assert.deepEqual([ev.reversal_of_event_id, pj.valor_abertura_origem, pj.justificativa], [x.substitui, 'TABELA_PRECOS', 'Valor de abertura pela tabela']);
    assert.equal(s.tabela('EVENTOS').find((e) => e.event_id === x.substitui).status, 'ESTORNADO');
  });
  // O resultado de março tem o custo de aquisição do 40 (vendido) e a conciliação fecha (s.ok confere a identidade a cada comando).
  const depois = retrato(s, DATAS);
  assert.deepEqual(depois[2].custo.find((x) => x[0] === '40'), ['40', 450000, 'ABERTURA_ESTIMADA', 50000]);
  assert.equal(depois[2].res - antes[2].res, -450000, 'o custo de aquisição do vendido entra no resultado');
  assert.equal(depois[3].termos.saldo_abertura - antes[3].termos.saldo_abertura, sim.impactos.total);
  // Aplicar de novo sem mudança na tabela: nada a mudar.
  const igual = s.falha('preco.aplicarAbertura', { justificativa: 'De novo' });
  assert.deepEqual([igual.code, codigos(igual)], ['VALIDATION', ['NADA_A_APLICAR']]);
  // Preço novo do boi no marco zero: aplicar de novo refaz só o que mudou (os dois rebanhos têm boi).
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: boi, base: 'ARROBA', valor: 31500, rendimento_carcaca_pct: 50, vigencia_inicio: '2025-12-01' } });
  const ap2 = s.ok('preco.aplicarAbertura', { justificativa: 'Cotação do marco zero corrigida' });
  assert.deepEqual([ap2.eventos.length, proj()['40'], proj()['43'], proj()['44']], [2, [472500, 'ABERTURA_ESTIMADA'], [200000, 'ABERTURA_ESTIMADA'], [350000, 'ABERTURA_INFORMADA']]);
  // Só um rebanho inicial: o pedido com event_ids; o com valor informado não é alvo do desfazer.
  const atual2 = ap2.eventos.find((x) => x.substitui === ap.eventos.find((y) => y.substitui === e2.event_id).event_id).event_id;
  const d1 = s.ok('preco.aplicarAbertura', { acao: 'DESFAZER', event_ids: [atual2], justificativa: 'Só o segundo lote' });
  assert.deepEqual([d1.eventos.length, proj()['42'], proj()['43'], proj()['40']], [1, [null, 'DESCONHECIDO'], [null, 'DESCONHECIDO'], [472500, 'ABERTURA_ESTIMADA']]);
  // Desfazer o resto: volta ao que era antes da aplicação (o custo, o resultado e a conciliação em todas as datas).
  s.ok('preco.aplicarAbertura', { acao: 'DESFAZER', justificativa: 'Voltar sem valor de abertura' });
  assert.deepEqual(retrato(s, DATAS), antes, 'reversível: tudo como antes da aplicação');
  assert.deepEqual(codigos(s.falha('preco.aplicarAbertura', { acao: 'DESFAZER', justificativa: 'De novo' })), ['NADA_A_APLICAR']);
  assert.deepEqual(codigos(s.falha('preco.aplicarAbertura', { acao: 'APAGAR', justificativa: 'x' })), ['VALOR_FORA_DA_LISTA']);
  assert.equal(s.api('preco.aplicarAbertura', { event_ids: ['nao-existe'], justificativa: 'x' }).error.code, 'NOT_FOUND');
  // A auditoria do sistema lista as correções com a justificativa.
  const aud = s.consulta('auditoria.listar', {});
  assert.ok(JSON.stringify(aud).indexOf('Voltar sem valor de abertura') >= 0, 'a trilha de auditoria tem o desfazer');
});

test('valor de abertura pela tabela com o período financeiro fechado (RN-082): a aplicação em massa pede PERIODO_BLOQUEADO uma vez, com justificativa; sem aceite nada é gravado e a chave fica livre', () => {
  const s = A.montar('2026-01-05');
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 200000, vigencia_inicio: '2025-12-01' } });
  s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '50' }), S.bicho({ brinco: '51' })], { event_date: S.D0 }));
  s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '52' })], { event_date: S.D0 }));
  A.hoje(s, '2026-03-01');
  fecharAte(s, '2026-01-31');
  const ops = s.tabela('OPERACOES').length;
  const chave = 'abertura-fechado';
  const r1 = S.js(s.gas.exec(() => s.G.api({ rota: 'preco.aplicarAbertura', dados: { justificativa: 'Valor pela tabela' }, idempotencyKey: chave, avisosAceitos: [] })));
  assert.deepEqual([r1.ok, r1.error.code, codigos(r1.error)], [false, 'NEEDS_CONFIRMATION', ['PERIODO_BLOQUEADO']], 'um aviso só para os dois rebanhos iniciais');
  assert.equal(s.tabela('OPERACOES').length, ops);
  const r2 = S.js(s.gas.exec(() => s.G.api({ rota: 'preco.aplicarAbertura', dados: { justificativa: 'Valor pela tabela' }, idempotencyKey: chave, avisosAceitos: ['PERIODO_BLOQUEADO'] })));
  assert.deepEqual([r2.ok, codigos(r2.error)], [false, ['CAMPO_OBRIGATORIO']], 'aceito sem a justificativa do aviso');
  const r3 = S.js(s.gas.exec(() => s.G.api({ rota: 'preco.aplicarAbertura', dados: { justificativa: 'Valor pela tabela', justificativa_aviso: 'Valor de abertura do marco zero, conferido com o contador' }, idempotencyKey: chave, avisosAceitos: ['PERIODO_BLOQUEADO'] })));
  assert.equal(r3.ok, true, JSON.stringify(r3.error));
  assert.deepEqual([r3.data.eventos.length, r3.data.total], [2, 600000]);
  A.semErro(s, 'aplicação com o período fechado');
});

test('rebanho importado em blocos (ImportService: um rebanho inicial por bloco): a aplicação em massa corrige todos os blocos numa operação; a importação concluída não se desfaz por cima da correção', () => {
  const s = A.montar('2026-01-05');
  s.ok('config.salvar', { valores: { importacao_lote_linhas: '2' } });
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'KG_VIVO', valor: 1000, vigencia_inicio: '2026-01-01' } });
  const csv = ['Brinco;Sexo;Nasc.;Pasto;Peso;Como pesou', '60;F;01/01/2020;Pasto A;400;balança', '61;F;01/01/2020;Pasto A;410;balança', '62;F;01/01/2020;Pasto B;420;balança', '63;M;01/01/2020;Pasto B;;'].join('\r\n');
  const mapa = { colunas: { Brinco: 'brinco', Sexo: 'sexo', 'Nasc.': 'data_nascimento', Pasto: 'pasto', Peso: 'peso', 'Como pesou': 'metodo_pesagem' }, confiancas: { data_nascimento: 'ESTIMADA' }, padroes: { castrado: false, reprodutor: false, origem: 'DESCONHECIDA' } };
  const cr = s.exec((ctx) => s.G.ImportService.criar(ctx, { idempotencyKey: 'criar', dados: { tipo: 'ANIMAIS', arquivo_nome: 'rebanho.csv', conteudo_base64: b64(csv), formato: FORMATO } })).dados;
  for (let b = 1; b < 10; b++) { const v = s.exec((ctx) => s.G.ImportService.validarBloco(ctx, { idempotencyKey: 'val-' + b, dados: { import_id: cr.import_id, bloco: b, mapeamento: mapa } })).dados; if (v.importacao.status === 'VALIDADO') break; }
  let r = s.exec((ctx) => s.G.ImportService.importarBloco(ctx, { avisosAceitos: [], dados: { import_id: cr.import_id, bloco: 1, modo: 'TOTAL' } }));
  for (let b = 2; r.dados.blocos.proximo !== null; b++) r = s.exec((ctx) => s.G.ImportService.importarBloco(ctx, { avisosAceitos: [], dados: { import_id: cr.import_id, bloco: b } }));
  // Antes de concluir, a importação em curso recusa a aplicação (desenho-base 16.8).
  assert.equal(s.api('preco.aplicarAbertura', { justificativa: 'Pela tabela' }).error.code, 'CONFLICT');
  s.exec((ctx) => s.G.ImportService.concluir(ctx, { dados: { import_id: cr.import_id } }));
  A.semErro(s, 'importação');
  const inis = s.tabela('EVENTOS').filter((e) => e.event_type === 'ENTRADA_INICIAL' && e.status === 'CONFIRMADO');
  assert.equal(inis.length, 2, 'dois blocos, dois rebanhos iniciais');
  const ap = s.ok('preco.aplicarAbertura', { justificativa: 'Pela tabela' });
  assert.deepEqual([ap.eventos.length, ap.com_valor, ap.sem_valor, ap.total], [2, 3, 1, 400000 + 410000 + 420000]);
  // O valor de abertura é uma correção de cada rebanho inicial importado: desfazer a importação por cima dela é recusado, com os
  // lançamentos que impedem (a regra de sempre do desfazer: o que foi lançado depois sobre os animais importados).
  const des = s.tentar((ctx) => s.G.ImportService.desfazer(ctx, { avisosAceitos: [], dados: { import_id: cr.import_id, justificativa: 'arquivo errado' } }));
  assert.deepEqual([des.ok, des.erro.code, Array.from(new Set(codigos(des.erro)))], [false, 'CONFLICT', ['DEPENDENTE']]);
  assert.deepEqual(Array.from(new Set(des.erro.details.map((d) => d.conflito.event_id))).sort(), ap.eventos.map((x) => x.event_id).sort());
  assert.equal(s.tabela('IMPORTACOES').find((x) => x.import_id === cr.import_id).status, 'IMPORTADO');
});

test('achado do teste aleatório (semente 9600022): o valor manual de um animal que fica anulado (o estorno do lançamento que o criou) não impede o estorno — a tabela só cresce, e o preço fica sem efeito; a integridade fica sem erro', () => {
  const s = A.montar('2026-02-10');
  s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '70' })], { event_date: S.D0 }));
  const ent = s.ok('evento.registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2026-02-10', description: 'Doação do vizinho' }, animais: [S.bicho({ brinco: '71', sexo: 'M', castrado: true, data_nascimento: '2024-01-01', data_nascimento_confianca: 'ESTIMADA' })] });
  const id71 = ent.animais[0].animal_id;
  s.ok('preco.salvar', { campos: { escopo: 'ANIMAL', animal_id: id71, base: 'CABECA', valor: 500000, vigencia_inicio: '2026-02-10' } });
  assert.equal(valorEm(s, '2026-02-10', '71'), 500000);
  // s.ok confere a integridade depois do estorno: antes do conserto, FK (TABELA_PRECOS.animal_id aponta para animal anulado).
  s.ok('evento.estornar', { event_id: ent.event_id, justificativa: 'Lançado errado' });
  const r = s.consulta('financeiro.patrimonio', { data: '2026-02-10', animais: true, serie_meses: 0 });
  assert.deepEqual([r.cobertura.cabecas, r.animais.map((a) => a.brinco)], [1, ['70']], 'o animal anulado nunca está no rebanho');
  assert.equal(r.precos.todas.length, 1, 'a linha continua na tabela (só de inserção)');
  assert.match(r.precos.todas[0].alvo, /não vale para nada|não está mais no rebanho/);
  assert.deepEqual(codigos(s.falha('preco.salvar', { campos: { escopo: 'ANIMAL', animal_id: id71, base: 'CABECA', valor: 500000, vigencia_inicio: '2026-02-10' } })), ['NAO_ENCONTRADO'], 'preço novo para o animal anulado é recusado');
});

test('caminhos do valor numa data (o mesmo dia, a correção, o estorno): a pesagem, a transferência, a morte e a venda no dia D valem no fim de D e não na véspera; a correção da pesagem muda só o animal pesado e o estorno da correção volta ao de antes; o estorno do rebanho inicial com dependente é recusado sem mudar nenhum número', () => {
  const { s, ini, id } = rebanho();
  A.hoje(s, '2026-06-01');
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'KG_VIVO', valor: 1000, vigencia_inicio: '2026-01-01' } });
  const D = '2026-03-10';
  const pedido = (data) => s.consulta('financeiro.patrimonio', { data, animais: true, serie_meses: 0 });
  const antes = porBrinco(pedido(D));
  // A pesagem no próprio dia D vale em D (o fim do dia); na véspera, o peso do marco zero (540 kg, pesado há 68 dias).
  const p = s.ok('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: D, tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: id['10'], peso: 560 }] });
  assert.deepEqual([valorEm(s, D, '10'), valorEm(s, '2026-03-09', '10')], [560000, 540000]);
  // A correção da pesagem muda só o animal pesado; o estorno da correção (o substituto) volta ao de antes da pesagem.
  const c = s.ok('evento.corrigir', { event_id: p.event_id, justificativa: 'Peso lido errado', mudanca: { animais: [{ animal_id: id['10'], peso: 570 }] } });
  const corrigido = porBrinco(pedido(D));
  assert.equal(corrigido['10'].valor, 570000);
  ['11', '12', '13', '14'].forEach((b) => assert.deepEqual(corrigido[b], antes[b], 'a correção da pesagem não muda o ' + b));
  s.ok('evento.estornar', { event_id: c.event_id, justificativa: 'Pesagem lançada no animal errado' });
  assert.deepEqual(porBrinco(pedido(D)), antes, 'sem a pesagem, cada animal volta ao de antes');
  // A transferência em D: o animal está no pasto de destino no fim de D e no de origem na véspera.
  s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: D, pasto_origem_id: S.PASTOS.A, pasto_destino_id: S.PASTOS.B }, animais: [{ animal_id: id['11'] }] });
  const pastos = (data) => pedido(data).por_pasto.map((g) => [g.nome, g.cabecas, g.valor]);
  const v11 = valorEm(s, D, '11');
  assert.deepEqual(pastos('2026-03-09'), [['Pasto A', 3, valorEm(s, '2026-03-09', '10') + v11 + valorEm(s, '2026-03-09', '12')], ['Pasto B', 2, valorEm(s, '2026-03-09', '13')]]);
  assert.deepEqual(pastos(D).map((g) => g.slice(0, 2)), [['Pasto A', 2], ['Pasto B', 3]]);
  assert.equal(pedido(D).por_pasto[1].valor, valorEm(s, D, '13') + v11, 'o novilho conta no pasto de destino');
  // A morte em D: fora do rebanho no fim de D, dentro na véspera.
  s.ok('evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-03-15', causa: 'DOENCA' }, animais: [{ animal_id: id['12'] }] });
  assert.deepEqual([pedido('2026-03-14').cobertura.cabecas, pedido('2026-03-15').cobertura.cabecas, valorEm(s, '2026-03-15', '12')], [5, 4, undefined]);
  // A venda em D: fora do estimado de D (saiu no dia), dentro do negociado; na véspera, no estimado e fora do negociado.
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Frigorífico', tipos: 'COMPRADOR' } }).partner_id;
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2026-03-20', partner_id: comp, finalidade: 'ABATE', modalidade: 'CABECA', valor_bruto: 450000 }, animais: [{ animal_id: id['13'], valor_individual: 450000 }], parcelas: [{ data_vencimento: '2026-04-20' }] });
  const vespera = pedido('2026-03-19');
  const dia = pedido('2026-03-20');
  assert.deepEqual([vespera.cobertura.cabecas, vespera.negociado.valor, dia.cobertura.cabecas, dia.negociado.valor, dia.negociado.cabecas], [4, 0, 3, 450000, 1]);
  assert.equal(dia.estimado.valor, vespera.estimado.valor - porBrinco(vespera)['13'].valor, 'a vaca vendida sai do estimado');
  // O estorno do rebanho inicial com a venda, a morte e a transferência depois: recusado (dependentes), e nenhum número muda.
  const datas = ['2026-01-01', D, '2026-03-20', '2026-06-01'];
  const r0 = datas.map((x) => s.consulta('financeiro.patrimonio', { data: x, animais: true, serie_meses: 2 }));
  const est = s.api('evento.estornar', { event_id: ini.event_id, justificativa: 'Rebanho lançado errado' });
  assert.deepEqual([est.ok, est.error.code], [false, 'CONFLICT']);
  assert.ok(codigos(est.error).indexOf('EVENTO_DEPENDENTE') >= 0, JSON.stringify(codigos(est.error)));
  assert.deepEqual(datas.map((x) => s.consulta('financeiro.patrimonio', { data: x, animais: true, serie_meses: 2 })), r0, 'a recusa não muda o patrimônio de nenhuma data');
});

test('rebanho inicial pela tabela corrigido com um animal a mais e um a menos (o fato congelado, CONTRATOS 50): o novo recebe o valor pela tabela de hoje, o que sai deixa o saldo de abertura e os outros ficam com o valor gravado; o cadastro mudado depois (o peso de referência, o preço do marco zero) e a correção sem mudança não mudam o valor gravado; aplicar de novo refaz pela tabela de hoje', () => {
  const s = A.montar('2026-01-05');
  const vaca = cat(s, 'VACA');
  s.ok('categoria.salvar', { category_id: vaca, campos: { peso_referencia_kg: 400 }, justificativa: 'Peso de referência da vaca' });
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 200000, vigencia_inicio: '2025-12-01' } });
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: vaca, base: 'KG_VIVO', valor: 900, vigencia_inicio: '2025-12-01' } });
  const ini = s.ok('evento.registrar', S.entradaInicial([
    S.bicho({ brinco: '80', sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA', peso: 400, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: '81', sexo: 'F', partos_previos: 2, data_nascimento: '2019-01-01', data_nascimento_confianca: 'ESTIMADA' }),
  ], { event_date: S.D0, valor_abertura_origem: 'TABELA_PRECOS' }));
  const id = Object.fromEntries(ini.animais.map((a) => [a.brinco, a.animal_id]));
  const vigente = () => s.tabela('EVENTOS').filter((e) => e.event_type === 'ENTRADA_INICIAL' && e.status === 'CONFIRMADO')[0];
  const valores = () => { const ev = vigente(); return Object.fromEntries(s.tabela('EVENTO_ANIMAIS').filter((l) => l.event_id === ev.event_id).map((l) => [s.tabela('ANIMAIS').find((a) => a.animal_id === l.animal_id).brinco, l.valor_individual])); };
  const saldo = () => s.tabela('FINANCEIRO').filter((f) => f.status === 'ATIVO' && f.natureza === 'AQUISICAO_ANIMAIS').reduce((x, f) => x + f.valor, 0);
  assert.deepEqual([valores(), saldo()], [{ 80: 200000, 81: 360000 }, 560000], 'o boi pela linha geral; a vaca sem pesagem pelo peso de referência (400 kg × R$ 9,00)');
  // Muda o cadastro: o peso de referência da vaca e o preço geral do marco zero. O patrimônio em D0 lê o de hoje (por desenho);
  // o valor de abertura gravado é fato congelado.
  s.ok('categoria.salvar', { category_id: vaca, campos: { peso_referencia_kg: 450 }, justificativa: 'Peso de referência revisto' });
  s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 250000, vigencia_inicio: '2025-12-01' } });
  assert.deepEqual([valorEm(s, S.D0, '80'), valorEm(s, S.D0, '81')], [250000, 405000]);
  // A correção sem mudança (de outro campo) mantém cada valor gravado (b1).
  s.ok('evento.corrigir', { event_id: vigente().event_id, justificativa: 'Observação do lançamento', mudanca: { campos: { notes: 'contagem conferida' } } });
  assert.deepEqual([valores(), saldo()], [{ 80: 200000, 81: 360000 }, 560000], 'b1: nada muda com o cadastro mudado');
  // Um animal a mais: ele recebe o valor pela tabela de hoje; os outros ficam (b2/b3: só muda o que depende da mudança).
  s.ok('evento.corrigir', { event_id: vigente().event_id, justificativa: 'Faltou um boi na contagem', mudanca: { animais: [S.bicho({ brinco: '82', sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA', peso: 500, metodo_pesagem: 'BALANCA' })] } });
  assert.deepEqual([valores(), saldo()], [{ 80: 200000, 81: 360000, 82: 250000 }, 810000]);
  // Um animal a menos: o valor dele sai do saldo de abertura (o animal fica anulado); os outros ficam.
  s.ok('evento.corrigir', { event_id: vigente().event_id, justificativa: 'O 80 foi contado duas vezes', mudanca: { animais: [{ animal_id: id['80'], remover: true }] } });
  assert.deepEqual([valores(), saldo()], [{ 81: 360000, 82: 250000 }, 610000]);
  assert.equal(s.tabela('ANIMAIS').find((a) => a.animal_id === id['80']).situacao_cadastral, 'ANULADO');
  // A prévia da aplicação de novo dá a tabela de hoje; aplicar grava o mesmo que o patrimônio dá em D0.
  const sim = s.consulta('preco.simularAbertura', { justificativa: 'Cadastro revisto' });
  assert.deepEqual([sim.impactos.eventos, sim.impactos.total], [1, 405000 + 250000]);
  s.ok('preco.aplicarAbertura', { justificativa: 'Cadastro revisto' });
  assert.deepEqual([valores(), saldo()], [{ 81: 405000, 82: 250000 }, 655000]);
  assert.deepEqual([valorEm(s, S.D0, '81'), valorEm(s, S.D0, '82')], [405000, 250000]);
  A.semErro(s, 'correções do rebanho inicial pela tabela');
});

test('a integridade confere a tabela de preços (o que preco.salvar grava, pela mesma função da trava): o alvo de cada escopo, a base, o rendimento só e sempre na arroba, o valor e a vigência; a linha mexida à mão é achada, e a trava recusa o comando que gravasse uma linha assim', () => {
  const s = A.montar('2026-01-05');
  const boi = cat(s, 'BOI');
  const arroba = s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: boi, base: 'ARROBA', valor: 30000, rendimento_carcaca_pct: 52, vigencia_inicio: '2026-01-01' } }).preco_id;
  const geral = s.ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 200000, vigencia_inicio: '2026-01-01', vigencia_fim: '2026-06-30' } }).preco_id;
  const kg = s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat(s, 'VACA'), base: 'KG_VIVO', valor: 900, vigencia_inicio: '2026-01-01' } }).preco_id;
  const achados = () => s.integridade().achados.filter((a) => a.tabela === 'TABELA_PRECOS').map((a) => [a.checagem, a.id, a.severidade]).sort();
  assert.deepEqual(achados(), [], 'o que o comando grava passa');
  // À mão: a arroba sem o rendimento (o valor de uma data passada mudaria com o padrão), a vigência invertida, o preço geral com
  // uma categoria (o alvo que não é do escopo).
  s.editar('TABELA_PRECOS', arroba, 'rendimento_carcaca_pct', '');
  s.editar('TABELA_PRECOS', geral, 'vigencia_fim', '2025-12-31');
  s.editar('TABELA_PRECOS', kg, 'category_id', '');
  assert.deepEqual(achados(), [['FINANCEIRO', arroba, 'ERRO'], ['FINANCEIRO', geral, 'ERRO'], ['FINANCEIRO', kg, 'ERRO']].sort());
  const msgs = s.integridade().achados.filter((a) => a.tabela === 'TABELA_PRECOS').map((a) => a.mensagem).join(' | ');
  assert.match(msgs, /rendimento de carcaça/);
  assert.match(msgs, /vigência/);
  assert.match(msgs, /categoria/);
  s.editar('TABELA_PRECOS', arroba, 'rendimento_carcaca_pct', 52);
  s.editar('TABELA_PRECOS', geral, 'vigencia_fim', '2026-06-30');
  s.editar('TABELA_PRECOS', kg, 'category_id', cat(s, 'VACA'));
  assert.deepEqual(achados(), []);
  // A trava (a mesma função, no escopo do comando): um comando que gravasse o preço por kg de uma categoria sem a categoria é
  // recusado, e nada é gravado.
  const linhas = s.tabela('TABELA_PRECOS').length;
  const r = s.tentar((ctx) => s.G.UnitOfWork.run(ctx, {
    rota: 'teste.precoTorto', idempotencyKey: 'preco-torto', dados: {}, reads: ['TABELA_PRECOS', 'CATEGORIAS', 'ANIMAIS'],
    tratador: (tx) => { s.G.AuditService.criacao(tx, 'TABELA_PRECOS', tx.novoId(), { escopo: 'CATEGORIA', base: 'KG_VIVO', valor: 1000, vigencia_inicio: '2026-01-01' }, null); return { resumo: { ok: true } }; },
  }));
  assert.equal(r.ok, false);
  assert.ok(codigos(r.erro).indexOf('INTEGRIDADE_FINANCEIRO') >= 0, JSON.stringify(r.erro));
  assert.equal(s.tabela('TABELA_PRECOS').length, linhas);
});

test('a entrada sem mudança do rebanho inicial sem valor de abertura traz o modo da tela (INFORMADO, o valor de cada animal opcional), e não um modo vazio que a tela trocaria pelo padrão: corrigir com ela, sem mexer, não muda o modo, o payload nem o financeiro', () => {
  const s = A.montar('2026-01-05');
  const ini = s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '90' }), S.bicho({ brinco: '91' })], { event_date: S.D0 }));
  const ent = s.consulta('evento.obter', { event_id: ini.event_id }).correcao;
  assert.equal(ent.campos.valor_abertura_origem, 'INFORMADO', 'o modo em que o evento foi lançado (sem valor digitado)');
  const payload = (id) => { const ev = s.tabela('EVENTOS').find((e) => e.event_id === id); return typeof ev.payload_json === 'string' ? JSON.parse(ev.payload_json) : ev.payload_json; };
  const c = s.ok('evento.corrigir', Object.assign({ event_id: ini.event_id, justificativa: 'Conferência' }, { tipo: ent.tipo, campos: ent.campos, animais: ent.animais }));
  assert.equal((payload(c.event_id) || {}).valor_abertura_origem, undefined, 'sem valor digitado, o modo não vai para o payload (como no original)');
  assert.deepEqual(s.tabela('FINANCEIRO').filter((f) => f.status === 'ATIVO'), []);
  assert.equal(s.consulta('evento.obter', { event_id: c.event_id }).correcao.campos.valor_abertura_origem, 'INFORMADO');
});
