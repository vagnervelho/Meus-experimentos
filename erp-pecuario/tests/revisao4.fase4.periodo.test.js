'use strict';
/**
 * Fase 4, conserto da revisão (rodada 4; CONTRATOS, seção 67): o período fechado e o tempo pelo cadastro — a categoria nova que
 * reclassifica animais, o bloco importado com a pesagem do histórico (antes do marco zero), a margem por arroba de uma venda passada
 * com o rendimento padrão e a arroba de hoje mudados, a posse e a área do pasto mudadas com custo no mês fechado. Cada teste é o
 * caminho do achado, escrito antes do conserto, pela api(), com a integridade e a projeção conferidas depois de cada comando aceito.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const FECHADO = C.TODOS.concat(['PERIODO_BLOQUEADO']);
const avisoDe = (r) => (r.error && r.error.details || []).find((x) => x.codigo === 'PERIODO_BLOQUEADO');

// ------------------------------------------------------------------ achados 6 e 8 ----
test('achados 6 e 8: a categoria nova que pega um boi valorado muda o patrimônio de fevereiro fechado: pede PERIODO_BLOQUEADO; com a justificativa, grava; a categoria nova que não pega ninguém não pede', () => {
  const s = C.montar('2026-01-10');
  const cats = () => s.tabela('CATEGORIAS');
  const cat = (c) => cats().find((x) => x.codigo === c);
  s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '20', sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA' })], { event_date: S.D0 }));
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat('BOI').category_id, base: 'CABECA', valor: 500000, vigencia_inicio: '2026-01-01' } });
  C.hoje(s, '2026-03-10');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-02', justificativa: 'Conferido' }, FECHADO);
  const pat = () => s.consulta('financeiro.patrimonio', { data: '2026-02-28', serie_meses: 0 }).estimado.valor;
  assert.equal(pat(), 500000);
  const boi = cat('BOI');
  const prios = cats().map((c) => c.prioridade).filter((x) => typeof x === 'number');
  let livre = 0;
  while (prios.includes(livre)) livre++;
  const nova = { campos: { nome: 'Boi erado', sexo_aplicavel: 'M', condicao: boi.condicao, idade_minima_meses: 36, prioridade: livre } };
  const r = s.api('categoria.salvar', nova, []);
  assert.equal(r.ok, false, 'a categoria nova reclassifica o boi 20 em fevereiro (fechado)');
  const d = avisoDe(r);
  assert.ok(d, JSON.stringify(r.error).slice(0, 500));
  assert.match(d.mensagem, /o patrimônio estimado em 31\/01\/2026/);
  assert.equal(pat(), 500000, 'nada mudou');
  assert.equal(cats().some((c) => c.nome === 'Boi erado'), false);
  const sem = s.api('categoria.salvar', nova, FECHADO);
  assert.equal(sem.ok, false, 'sem a justificativa, não');
  s.ok('categoria.salvar', Object.assign({ justificativa: 'Separar os bois erados' }, nova), FECHADO);
  assert.equal(pat(), null, 'a categoria nova não tem preço: o boi fica sem valor de referência');
  // A categoria nova que não pega ninguém (fêmeas de 200 meses) não muda número do fechado.
  s.ok('categoria.salvar', { campos: { nome: 'Matriz idosa', sexo_aplicavel: 'F', condicao: 'PARIDA', idade_minima_meses: 200, prioridade: livre + 1 } }, []);
});

// ------------------------------------------------------------------ achados 5 e 12 ----
const b64 = (t) => Buffer.from(t, 'utf8').toString('base64');
const FORMATO = { delimitador: ';', codificacao: 'UTF-8', formato_data: 'dd/MM/yyyy', decimal: ',' };
const MAPA = { colunas: { 'Nº da pesagem': 'grupo', 'Data da pesagem': 'data', Brinco: 'brinco', 'Peso (kg)': 'peso' }, confiancas: {}, padroes: { momento: 'ROTINA', metodo: 'BALANCA' } };
test('achados 5 e 12: o bloco importado só com a pesagem do histórico (20/12/2025, antes do marco zero) muda o patrimônio de janeiro fechado: pede PERIODO_BLOQUEADO com a data real do registro; o desfazer também cita a data real', () => {
  const s = C.montar('2026-01-10');
  const cat = (c) => s.tabela('CATEGORIAS').find((x) => x.codigo === c);
  s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '20', sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA' })], { event_date: S.D0 }));
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat('BOI').category_id, base: 'KG_VIVO', valor: 1000, vigencia_inicio: '2026-01-01' } });
  C.hoje(s, '2026-03-10');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-02', justificativa: 'Conferido' }, FECHADO);
  const pat = (d) => s.consulta('financeiro.patrimonio', { data: d, serie_meses: 0 }).estimado.valor;
  const antes = [pat('2026-01-31'), pat('2026-02-28')];
  const csv = ['Nº da pesagem;Data da pesagem;Brinco;Peso (kg)', ';20/12/2025;20;300'].join('\n');
  const c = s.exec((ctx) => s.G.ImportService.criar(ctx, { idempotencyKey: 'criar-p', dados: { tipo: 'PESAGENS', arquivo_nome: 'p.csv', conteudo_base64: b64(csv), formato: FORMATO } })).dados;
  for (let b = 1; b < 10; b++) { const est = s.exec((ctx) => s.G.ImportService.validarBloco(ctx, { idempotencyKey: 'v' + b, dados: { import_id: c.import_id, bloco: b, mapeamento: MAPA } })).dados; if (est.importacao.status === 'VALIDADO') break; }
  const r = s.tentar((ctx) => s.G.ImportService.importarBloco(ctx, { idempotencyKey: 'ib', avisosAceitos: [], dados: { import_id: c.import_id, bloco: 1, modo: 'TOTAL' } }));
  assert.equal(r.ok, false, 'a pesagem do histórico é o peso vigente do boi em janeiro e fevereiro (fechados)');
  const d = (r.erro.details || []).find((x) => x.codigo === 'PERIODO_BLOQUEADO');
  assert.ok(d, JSON.stringify(r.erro).slice(0, 500));
  assert.match(d.mensagem, /20\/12\/2025/, 'a data real do registro');
  assert.match(d.mensagem, /podem mudar números do período fechado/);
  const ok = s.tentar((ctx) => s.G.ImportService.importarBloco(ctx, { idempotencyKey: 'ib2', avisosAceitos: FECHADO, dados: { import_id: c.import_id, bloco: 1, modo: 'TOTAL', justificativa_aviso: 'Pesagens antigas do caderno' } }));
  assert.equal(ok.ok, true, String(JSON.stringify(ok.erro)).slice(0, 500));
  s.exec((ctx) => s.G.ImportService.concluir(ctx, { idempotencyKey: 'conc', dados: { import_id: c.import_id } }));
  assert.notDeepEqual([pat('2026-01-31'), pat('2026-02-28')], antes, 'concluída, a importação muda o patrimônio do fechado (com o aviso aceito no bloco)');
  const dz = s.tentar((ctx) => s.G.ImportService.desfazer(ctx, { idempotencyKey: 'dz', avisosAceitos: [], dados: { import_id: c.import_id, justificativa: 'Arquivo errado' } }));
  assert.equal(dz.ok, false);
  const dd = (dz.erro.details || []).find((x) => x.codigo === 'PERIODO_BLOQUEADO');
  assert.ok(dd, JSON.stringify(dz.erro).slice(0, 500));
  assert.match(dd.mensagem, /O registro de 20\/12\/2025/, 'a data do registro, não o marco zero');
  assert.doesNotMatch(dd.mensagem, /01\/01\/2026/);
});

// ------------------------------------------------------------------ achados 4 e 10 ----
test('achados 4 e 10: a margem por arroba de uma venda passada usa o rendimento padrão e a arroba guardados na venda: mudar os parâmetros depois não muda a margem (nem a de junho fechado)', () => {
  const s = C.montar('2027-03-01');
  s.ok('config.salvar', { valores: { rendimento_carcaca_padrao_pct: '50', arroba_kg: '15' }, justificativa: 'Padrão' });
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Forn', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Comp', tipos: 'COMPRADOR' } }).partner_id;
  const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, valor_individual: 300000 });
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-03-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 600000 }, animais: [g('M1'), g('M2')], parcelas: [{ data_vencimento: '2027-03-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.hoje('2027-06-12');
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-12', partner_id: comp, finalidade: 'ABATE', modalidade: 'KG_VIVO', preco_unitario: 1200, valor_bruto: 540000 }, animais: [{ animal_id: id.M1, peso: 450 }], parcelas: [{ data_vencimento: '2027-06-12' }] });
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-12', partner_id: comp, finalidade: 'ABATE', modalidade: 'ARROBA', base_peso: 'CARCACA', preco_unitario: 30000, valor_bruto: 540000 }, animais: [{ animal_id: id.M2, peso_carcaca_kg: 270 }], parcelas: [{ data_vencimento: '2027-06-12' }] });
  s.hoje('2027-07-05');
  const margem = (b) => s.consulta('financeiro.custosAnimal', { data: '2027-06-30', situacao: 'TODOS' }).itens.find((x) => x.brinco === b).margem_arroba;
  const m1 = margem('M1');
  const m2 = margem('M2');
  assert.equal(m1.arrobas, 15, '450 kg × 50% ÷ 15 kg');
  assert.equal(m1.valor, 16000, 'R$ 2.400,00 ÷ 15 @');
  assert.equal(m2.arrobas, 18, '270 kg de carcaça ÷ 15 kg');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2027-06', justificativa: 'Conferido' }, FECHADO);
  s.hoje('2027-08-01');
  const r = s.api('config.salvar', { valores: { rendimento_carcaca_padrao_pct: '55', arroba_kg: '16' }, justificativa: 'Novo padrão do frigorífico' }, C.TODOS);
  assert.equal(r.ok, true, 'os parâmetros de hoje não mudam a margem de uma venda passada: ' + String(JSON.stringify(r.error)).slice(0, 400));
  assert.deepEqual([margem('M1').arrobas, margem('M1').valor], [m1.arrobas, m1.valor], 'a margem de M1 é a do dia da venda');
  assert.deepEqual([margem('M2').arrobas, margem('M2').valor], [m2.arrobas, m2.valor], 'a de M2 também');
  // A ficha (bloco H) faz a mesma conta.
  const ficha = s.consulta('animal.ficha', { animal_id: id.M1 });
  const h = JSON.stringify(ficha).match(/"margem_arroba":\{[^}]*\}/);
  assert.ok(h && /"arrobas":15[,}]/.test(h[0]) && /"valor":16000/.test(h[0]), 'a ficha também com 15 @: ' + (h && h[0]));
});

// ------------------------------------------------------------------ achado 11 ----
test('achado 11: a posse e a área do pasto mudadas com o aluguel de junho fechado mudam o custo por pasto de junho (próprios × arrendados, R$/ha): pedem PERIODO_BLOQUEADO; o nome, não; com a justificativa, gravam', () => {
  const s = C.montar('2027-05-01');
  const viz = s.ok('parceiro.salvar', { campos: { nome: 'Vizinho', tipos: 'ARRENDADOR' } }).partner_id;
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'ARRENDADO', arrendador_id: viz, area_hectares: 20 }, justificativa: 'Arrendado' });
  s.hoje('2027-06-01');
  s.ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2027-06-01', conta_id: s.conta('ARRENDAMENTO_PASTO'), valor: 60000, pasture_id: S.PASTOS.B, partner_id: viz, competencia_inicio: '2027-06-01', competencia_fim: '2027-06-30', descricao: 'Arrendamento de junho' }, parcelas: [{ data_vencimento: '2027-06-05' }] });
  s.hoje('2027-07-05');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2027-06', justificativa: 'Conferido' }, FECHADO);
  const junho = () => s.consulta('financeiro.custosAnimal', { visao: 'PASTOS', de: '2027-06-01', data: '2027-06-30' });
  const j0 = JSON.stringify(junho().por_posse);
  s.hoje('2027-07-10');
  const r = s.api('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'PROPRIO', arrendador_id: null }, justificativa: '' }, []);
  assert.equal(r.ok, false, 'a compra do pasto muda o custo de junho de arrendado para próprio');
  const d = avisoDe(r);
  assert.ok(d, JSON.stringify(r.error).slice(0, 500));
  assert.match(d.mensagem, /custo por pasto/);
  assert.equal(JSON.stringify(junho().por_posse), j0, 'nada mudou');
  const a = s.api('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { area_hectares: 40 }, justificativa: '' }, []);
  assert.equal(a.ok, false, 'a área muda o R$/ha de junho');
  assert.ok(avisoDe(a), JSON.stringify(a.error).slice(0, 500));
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { nome: 'Retiro do vizinho' } }, []);
  s.ok('pasto.salvar', { pasture_id: S.PASTOS.B, campos: { posse: 'PROPRIO', arrendador_id: null }, justificativa: 'Comprei o pasto em julho' }, FECHADO);
});

// ------------------------------------------------------------------ achado 15 ----
test('achado 15: o aviso do parâmetro e o da categoria com o mês fechado falam a língua da tela (o saldo inicial do caixa, a categoria Boi), sem a chave interna; a descrição do parâmetro diz "na tabela de preços"', () => {
  const s = C.montar('2026-01-10');
  s.ok('config.salvar', { valores: { caixa_saldo_inicial: '5000', caixa_saldo_inicial_data: '2026-01-01' }, justificativa: 'Saldo do banco' });
  const cat = (c) => s.tabela('CATEGORIAS').find((x) => x.codigo === c);
  s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '20', sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA' })], { event_date: S.D0 }));
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat('BOI').category_id, base: 'KG_VIVO', valor: 1000, vigencia_inicio: '2026-01-01' } });
  C.hoje(s, '2026-03-10');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-02', justificativa: 'Conferido' }, FECHADO);
  const r = s.api('config.salvar', { valores: { caixa_saldo_inicial: '6000' } }, []);
  const d = avisoDe(r);
  assert.ok(d, JSON.stringify(r.error).slice(0, 400));
  assert.match(d.mensagem, /^Mudar o saldo inicial do caixa muda o saldo de caixa em 31\/01\/2026, no período financeiro fechado \(até 28\/02\/2026\)\. Confirme com uma justificativa\.$/);
  assert.doesNotMatch(d.mensagem, /caixa_saldo_inicial|este comando/);
  const boi = cat('BOI');
  const rc = s.api('categoria.salvar', { category_id: boi.category_id, campos: { peso_referencia_kg: (boi.peso_referencia_kg || 450) + 50 } }, []);
  const dc = avisoDe(rc);
  assert.ok(dc, JSON.stringify(rc.error).slice(0, 400));
  assert.match(dc.mensagem, /^Mudar a categoria Boi muda o patrimônio estimado em 31\/01\/2026, no período financeiro fechado/);
  const boot = s.consulta('sistema.bootstrap', {});
  const cfg = JSON.stringify(boot);
  const it = (boot.cadastros || boot).configuracoes.itens.find((x) => x.chave === 'patrimonio_valor_manual_validade_dias');
  assert.ok(it, cfg.slice(0, 200));
  assert.match(it.descricao, /na tabela de preços/);
  assert.doesNotMatch(it.descricao, /TABELA_PRECOS/);
});
