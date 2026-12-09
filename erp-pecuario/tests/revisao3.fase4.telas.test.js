'use strict';
/**
 * Fase 4, conserto da revisão (rodada 3; CONTRATOS, seção 66): os achados do servidor que as telas mostram e do período fechado — a
 * margem por arroba da venda por kg vivo e por cabeça com o peso; o saldo inicial e os parâmetros do patrimônio mudados com o mês
 * fechado; a correção de cadastro que muda o patrimônio de meses fechados; o bloco da importação do histórico; o rateio pelo valor
 * digitado da abertura; o cartão dos vencidos do fluxo. Cada teste é o caminho do achado, escrito antes do conserto, pela api().
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

// ------------------------------------------------------------------ achado 5 ----
test('achado 5: a margem por arroba da venda por kg vivo (e por cabeça com o peso) sai pelas arrobas estimadas pelo peso vivo e pelo rendimento padrão, marcada estimada; sem peso na venda, "—" com a frase certa', () => {
  const s = C.montar('2027-01-10');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Forn', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Comp', tipos: 'COMPRADOR' } }).partner_id;
  const g = (b, v) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, valor_individual: v, peso: 400 });
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-01-10', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 800000 }, animais: [g('K1', 200000), g('K2', 200000), g('K3', 200000), g('K4', 200000)], parcelas: [{ data_vencimento: '2027-01-10' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.hoje('2027-06-10');
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-10', partner_id: comp, finalidade: 'RECRIA_ENGORDA', modalidade: 'KG_VIVO', preco_unitario: 1250, valor_bruto: 1250000 },
    animais: [{ animal_id: id.K1, peso: 500 }, { animal_id: id.K2, peso: 500 }], parcelas: [{ data_vencimento: '2027-06-10' }] });
  s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-10', partner_id: comp, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', preco_unitario: 600000, valor_bruto: 1200000 },
    animais: [{ animal_id: id.K3, peso: 480 }, { animal_id: id.K4 }], parcelas: [{ data_vencimento: '2027-06-10' }] });
  const cfg = Object.fromEntries(s.tabela('CONFIGURACOES').map((c) => [c.chave, c.valor]));
  const pct = Number(cfg.rendimento_carcaca_padrao_pct);
  const arroba = Number(cfg.arroba_kg);
  assert.ok(typeof pct === 'number' && pct > 0, 'o rendimento padrão');
  const ca = s.consulta('financeiro.custosAnimal', { data: '2027-06-10', situacao: 'TODOS' });
  const de = (b) => ca.itens.find((x) => x.brinco === b);
  const k1 = de('K1');
  assert.equal(k1.resultado.valor, 625000 - 200000, 'resultado de R$ 4.250,00');
  const arrK1 = 500 * pct / 100 / arroba;
  assert.equal(k1.margem_arroba.arrobas, Math.round(arrK1 * 100) / 100, 'as arrobas pelo peso vivo e pelo rendimento padrão');
  assert.equal(k1.margem_arroba.estimado, true, 'marcada estimada');
  assert.equal(k1.margem_arroba.valor, Math.round(425000 / arrK1), 'a margem = resultado ÷ arrobas');
  assert.notEqual(de('K3').margem_arroba.valor, null, 'por cabeça com o peso: a margem existe');
  const k4 = de('K4');
  assert.equal(k4.margem_arroba.valor, null, 'sem o peso na venda: sem margem');
  assert.equal(k4.margem_arroba.motivo, 'DADOS_INSUFICIENTES');
  assert.match(k4.margem_arroba.mensagem, /Sem o peso do animal na venda/);
  // A ficha (bloco H) mostra a mesma margem.
  const h = s.consulta('animal.ficha', { animal_id: id.K1 }).financeiro;
  assert.equal(h.margem_arroba.valor, k1.margem_arroba.valor);
});

// ------------------------------------------------------------------ achado 7 ----
const FECHADO = C.TODOS.concat(['PERIODO_BLOQUEADO']);
test('achado 7: mudar o saldo inicial do caixa, a data dele ou um parâmetro do patrimônio com o mês fechado pede PERIODO_BLOQUEADO quando muda o saldo ou o patrimônio de um fim de mês fechado; aceito com o motivo', () => {
  const o = C.caso22('2027-07-01');
  const s = o.s;
  s.hoje('2027-07-10');
  s.ok('config.salvar', { valores: { caixa_saldo_inicial: '20000', caixa_saldo_inicial_data: '2027-03-01' } });
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2027-06', justificativa: 'Conferido com o extrato' });
  const saldo = () => s.consulta('financeiro.fluxoCaixa', { data: '2027-06-30', de: '2027-03-01', ate: '2027-06-30' }).saldo.valor;
  const s0 = saldo();
  [{ caixa_saldo_inicial: '5000' }, { caixa_saldo_inicial_data: '2027-06-20' }].forEach((v) => {
    const r = s.api('config.salvar', { valores: v }, []);
    assert.equal(r.ok, false, JSON.stringify(v) + ': pede o aviso');
    assert.equal(r.error.code, 'NEEDS_CONFIRMATION');
    const d = r.error.details.find((x) => x.codigo === 'PERIODO_BLOQUEADO');
    assert.ok(d, JSON.stringify(r.error).slice(0, 400));
    assert.match(d.mensagem, /o saldo de caixa em \d\d\/\d\d\/2027/);
    assert.equal(saldo(), s0, 'nada gravado');
    // Com o aviso aceito e sem o motivo: o motivo é pedido.
    const sem = s.api('config.salvar', { valores: v }, FECHADO);
    assert.equal(sem.ok, false);
    assert.ok(sem.error.details.some((x) => x.campo === 'justificativa_aviso'));
  });
  // Com o motivo (o mesmo campo da tela), gravado; a justificativa fica na operação.
  s.ok('config.salvar', { valores: { caixa_saldo_inicial: '5000' }, justificativa: 'O extrato de março estava errado' }, FECHADO);
  assert.equal(saldo(), s0 - 1500000);
  // Um parâmetro que não mexe em número do fechado (a página da lista) não pede nada.
  s.ok('config.salvar', { valores: { itens_por_pagina: '30' } }, []);
});

test('achado 7: o arroba_kg mudado com fevereiro fechado muda o patrimônio estimado de 28/02: pede PERIODO_BLOQUEADO; a validade do peso, que não muda o valor, não pede', () => {
  const s = C.montar('2026-01-10');
  const cat = (c) => s.tabela('CATEGORIAS').find((x) => x.codigo === c).category_id;
  s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '10', sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA', peso: 540, metodo_pesagem: 'BALANCA' })], { event_date: S.D0 }));
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat('BOI'), base: 'ARROBA', valor: 32000, rendimento_carcaca_pct: 52, vigencia_inicio: '2026-01-01' } });
  C.hoje(s, '2026-03-10');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-02', justificativa: 'Conferido' });
  const pat = () => s.consulta('financeiro.patrimonio', { data: '2026-02-28', serie_meses: 0 }).estimado.valor;
  const p0 = pat();
  // (A validade do peso vencida só marca o peso como estimado: o valor não muda, e o aviso não é pedido.)
  [['arroba_kg', '16']].forEach(([k, v]) => {
    const r = s.api('config.salvar', { valores: { [k]: v } }, []);
    assert.equal(r.ok, false, k + ': pede o aviso');
    const d = (r.error.details || []).find((x) => x.codigo === 'PERIODO_BLOQUEADO');
    assert.ok(d, k + ': ' + JSON.stringify(r.error).slice(0, 400));
    assert.match(d.mensagem, /patrimônio estimado em 28\/02\/2026|patrimônio estimado em 31\/01\/2026/);
    assert.equal(pat(), p0);
  });
  s.ok('config.salvar', { valores: { peso_validade_dias: '10' } }, []);
  s.ok('config.salvar', { valores: { arroba_kg: '16' }, justificativa: 'Arroba do frigorífico da região' }, FECHADO);
  assert.notEqual(pat(), p0);
});

// ------------------------------------------------------------------ achado 11 ----
test('achado 11: a correção de cadastro (animal.editar) que muda o patrimônio de um mês fechado pede PERIODO_BLOQUEADO, como o preço com vigência no fechado', () => {
  const s = C.montar('2026-01-10');
  const cat = (c) => s.tabela('CATEGORIAS').find((x) => x.codigo === c).category_id;
  const ini = s.ok('evento.registrar', S.entradaInicial([
    S.bicho({ brinco: '10', sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA', peso: 540, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: '14', sexo: 'F', data_nascimento: '2024-08-01', data_nascimento_confianca: 'ESTIMADA', pasto_destino_id: S.PASTOS.B }),
  ], { event_date: S.D0 }));
  const id = Object.fromEntries(ini.animais.map((a) => [a.brinco, a.animal_id]));
  C.hoje(s, '2026-11-20');
  [['BOI', 1000000], ['TOURO', 1500000], ['NOVILHA_12_24', 300000], ['VACA', 500000]].forEach(([c, v]) => s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat(c), base: 'CABECA', valor: v, vigencia_inicio: '2026-01-01' } }));
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-06', justificativa: 'Conferido' });
  const pat = () => s.consulta('financeiro.patrimonio', { data: '2026-06-30', serie_meses: 0 }).estimado.valor;
  const p0 = pat();
  assert.equal(p0, 1300000, 'R$ 13.000,00 em 30/06');
  const casos = [
    [id['14'], { data_nascimento: '2020-01-01', data_nascimento_confianca: 'ESTIMADA' }, 'Nascimento lançado errado'],
    [id['10'], { castrado: false, reprodutor: true }, 'Lançado castrado por engano'],
  ];
  casos.forEach(([aid, campos, just]) => {
    const p1 = pat();
    const r = s.api('animal.editar', { animal_id: aid, campos, justificativa: just }, []);
    assert.equal(r.ok, false, just + ': pede o aviso');
    const d = (r.error.details || []).find((x) => x.codigo === 'PERIODO_BLOQUEADO');
    assert.ok(d, just + ': ' + JSON.stringify(r.error).slice(0, 400));
    assert.match(d.mensagem, /A correção do cadastro que este comando grava vale para todo o histórico do animal e muda números do período financeiro fechado/);
    assert.match(d.mensagem, /patrimônio estimado/);
    assert.equal(pat(), p1, 'nada gravado');
    s.ok('animal.editar', { animal_id: aid, campos, justificativa: just }, FECHADO);
  });
  assert.notEqual(pat(), p0, 'com o aviso aceito, o patrimônio de 30/06 muda');
  // A correção que não muda número do fechado (o nome) não pede nada.
  s.ok('animal.editar', { animal_id: id['10'], campos: { nome: 'Brabo' }, justificativa: 'Apelido' }, []);
});

// ------------------------------------------------------------------ achado 12 ----
test('achado 12: o bloco da importação com só registros do histórico (antes do marco zero) não pede PERIODO_BLOQUEADO; o bloco com registro no fechado depois do marco zero pede, com a frase "podem mudar"', () => {
  const b64 = (t) => Buffer.from(t, 'utf8').toString('base64');
  const FORMATO = { delimitador: ';', codificacao: 'UTF-8', formato_data: 'dd/MM/yyyy', decimal: ',' };
  const s = S.sistema({ config: { importacao_lote_linhas: '2' } });
  s.gas.clock.now = Date.parse('2026-11-20T15:00:00.000Z');
  s.evento('registrar', S.entradaInicial([
    S.bicho({ brinco: '100', sexo: 'M', castrado: true, data_nascimento: '2024-03-01', data_nascimento_confianca: 'CONFIRMADA' }),
    S.bicho({ brinco: '101', sexo: 'M', castrado: true, data_nascimento: '2024-04-01', data_nascimento_confianca: 'CONFIRMADA' }),
  ]), 'ev-base');
  s.exec((ctx) => s.G.UnitOfWork.run(ctx, { rota: 'teste.bloqueio', idempotencyKey: 'bloq', dados: {}, reads: ['CONFIGURACOES'], tratador: (tx) => { s.G.AuditService.alteracao(tx, 'CONFIGURACOES', 'fin_bloqueio_ate', { valor: '2026-06-30' }); return { resumo: { ok: true } }; } }));
  const MAPA = { colunas: { Data: 'data', 'Pasto de origem': 'pasto_origem', 'Pasto de destino': 'pasto_destino', Brinco: 'brinco' }, confiancas: {}, padroes: {} };
  const importar = (linhas, chave) => {
    const csv = ['Data;Pasto de origem;Pasto de destino;Brinco'].concat(linhas).join('\n');
    const c = s.exec((ctx) => s.G.ImportService.criar(ctx, { idempotencyKey: 'criar-' + chave, dados: { tipo: 'TRANSFERENCIAS', arquivo_nome: chave + '.csv', conteudo_base64: b64(csv), formato: FORMATO } })).dados;
    for (let b = 1; b < 10; b++) { const est = s.exec((ctx) => s.G.ImportService.validarBloco(ctx, { idempotencyKey: 'v' + chave + b, dados: { import_id: c.import_id, bloco: b, mapeamento: MAPA } })).dados; if (est.importacao.status === 'VALIDADO') break; }
    return { c, r: s.tentar((ctx) => s.G.ImportService.importarBloco(ctx, { idempotencyKey: 'ib-' + chave, avisosAceitos: [], dados: { import_id: c.import_id, bloco: 1, modo: 'TOTAL' } })) };
  };
  const h = importar(['10/06/2025;Pasto A;Pasto B;101'], 'hist');
  assert.equal(h.r.ok, true, 'o histórico não pede aviso: ' + String(JSON.stringify(h.r.erro)).slice(0, 400));
  s.exec((ctx) => s.G.ImportService.concluir(ctx, { idempotencyKey: 'conc-hist', dados: { import_id: h.c.import_id } }));
  const f = importar(['10/03/2026;Pasto A;Pasto B;100'], 'fech');
  assert.equal(f.r.ok, false, 'o registro de março (fechado) pede');
  const d = (f.r.erro.details || []).find((x) => x.codigo === 'PERIODO_BLOQUEADO');
  assert.ok(d, JSON.stringify(f.r.erro).slice(0, 400));
  assert.match(d.mensagem, /podem mudar números do período fechado/);
});

test('achado 7 (o mesmo caminho pela categoria): o peso de referência da categoria revisto com o mês fechado muda o patrimônio estimado de quem não tem pesagem: pede PERIODO_BLOQUEADO; o nome, não', () => {
  const s = C.montar('2026-01-10');
  const cat = (c) => s.tabela('CATEGORIAS').find((x) => x.codigo === c);
  s.ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '20', sexo: 'M', castrado: true, data_nascimento: '2021-01-01', data_nascimento_confianca: 'ESTIMADA' })], { event_date: S.D0 }));
  s.ok('preco.salvar', { campos: { escopo: 'CATEGORIA', category_id: cat('BOI').category_id, base: 'KG_VIVO', valor: 1000, vigencia_inicio: '2026-01-01' } });
  C.hoje(s, '2026-03-10');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2026-02', justificativa: 'Conferido' });
  const pat = () => s.consulta('financeiro.patrimonio', { data: '2026-02-28', serie_meses: 0 }).estimado.valor;
  const p0 = pat();
  const boi = cat('BOI');
  const r = s.api('categoria.salvar', { category_id: boi.category_id, campos: { peso_referencia_kg: (boi.peso_referencia_kg || 450) + 50 }, justificativa: '' }, []);
  assert.equal(r.ok, false, 'pede o aviso: ' + String(JSON.stringify(r.error)).slice(0, 300));
  const d = (r.error.details || []).find((x) => x.codigo === 'PERIODO_BLOQUEADO');
  assert.ok(d, JSON.stringify(r.error).slice(0, 400));
  assert.match(d.mensagem, /Mudar a categoria Boi muda o patrimônio estimado em .*, no período financeiro fechado/); // rodada 4, achado 15: a frase com o nome da tela
  assert.equal(pat(), p0);
  s.ok('categoria.salvar', { category_id: boi.category_id, campos: { nome: 'Boi gordo' } }, []);
});
