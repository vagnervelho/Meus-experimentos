'use strict';
/**
 * Relatórios, base da Fase 5 (07, seção 10; 08, seção 13; CONTRATOS, seção 71): o catálogo declarativo (ReportCatalog), a
 * consulta única `relatorio.obter` (ReportService) e o relatório 1, Inventário atual, de ponta a ponta — valores esperados
 * calculados à mão, filtros e recusas, consistência com a lista de animais (sistema.bootstrap), a posição do rebanho e a Visão
 * geral (o número tem uma fonte só), o CT-16 nível 1 (o CSV × a consulta, com o animal "=SOMA(A1)" e o brinco "0012") e os
 * sete oráculos de tests/apoio-relatorios.js aplicados a TODO relatório do catálogo (desde a E5.3, também a exportação XLSX e PDF × a
 * consulta; os caminhos da exportação em tests/relatorios.exportacao.test.js).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const R = require('./apoio-relatorios');
const { cliente, storeDe } = require('./apoio-telas');

const { chamar, obter, catalogo, todasAsPaginas } = R;
const HOJE = '2026-11-13';
const D_PASSADO = '2026-06-15';
const codigos = (r) => r.linhas.map((l) => l.valores.codigo);
const totais = (r) => Object.fromEntries(r.totais.map((t) => [t.id, t.valor]));
const erro = (s, dados) => {
  const r = chamar(s, 'relatorio.obter', dados);
  assert.equal(r.ok, false, 'deveria ser recusado: ' + JSON.stringify(dados));
  return { code: r.error.code, campos: (r.error.details || []).map((d) => d.campo), codigos: (r.error.details || []).map((d) => d.codigo), message: r.error.message };
};

// ------------------------------------------------------------------ catálogo e rotas ----
test('o catálogo é declarativo e coerente: ids e números únicos (a numeração do 08, seção 13), filtros conhecidos, colunas tipadas, totais com regra; cada relatório tem fonte e só os que existem aparecem', () => {
  const s = S.sistema();
  const G = s.G;
  assert.deepEqual(S.js(G.ReportCatalog.conferir()), [], 'ReportCatalog.conferir()');
  const ids = S.js(G.ReportCatalog.listar()).map((r) => r.id);
  assert.deepEqual(S.js(G.ReportService.fontes()), ids.slice().sort(), 'todo relatório do catálogo tem fonte, e só eles (§20: nada aparece sem função)');
  const cat = catalogo(s);
  assert.deepEqual(cat.relatorios.map((r) => r.id), ids);
  // Expectativa mudada de propósito na etapa dos relatórios 10 a 17 (CONTRATOS, seção 75): os oito filtros do 07, seção 10, e os
  // dois que a tabela pede por relatório — E (a estação de monta do 12, "E ou P") e G (o agrupamento do 17, "categoria ou pasto").
  assert.deepEqual(cat.filtros.map((f) => f.codigo), ['P', 'D', 'Pr', 'Pa', 'S', 'C', 'An', 'Pc', 'E', 'G'], 'os oito filtros do 07, seção 10, e E e G');
  assert.deepEqual(cat.tamanho, { padrao: 50, maximo: 1000 });
  const inv = cat.relatorios.find((r) => r.id === 'inventario');
  assert.equal(inv.numero, 1);
  assert.equal(inv.titulo, 'Inventário atual');
  assert.deepEqual(inv.filtros.map((f) => f.codigo), ['D', 'Pr', 'Pa', 'S', 'C'], 'o relatório 1 aceita D, Pr, Pa, S e C (08, seção 13)');
  assert.deepEqual(inv.colunas.map((c) => [c.id, c.tipo]), [
    ['codigo', 'texto'], ['brinco', 'texto'], ['nome', 'texto'], ['sexo', 'texto'], ['categoria', 'texto'], ['idade_meses', 'inteiro'],
    ['pasto', 'texto'], ['peso_kg', 'kg'], ['data_peso', 'data'], ['origem_peso', 'texto'],
  ]);
  assert.deepEqual(inv.totais.map((t) => [t.id, t.regra]), [['cabecas', 'CONTAGEM'], ['peso_kg', 'SOMA'], ['ua', 'RAZAO']]);
  cat.relatorios.forEach((r) => {
    assert.ok(Number.isInteger(r.numero) && r.numero >= 1 && r.numero <= 17, r.id + ': número do 08, seção 13');
    assert.ok(r.titulo && r.fonte && r.linha && r.ordem, r.id + ': título, fonte, o que é uma linha e a ordem');
  });
  assert.equal(new Set(cat.relatorios.map((r) => r.numero)).size, cat.relatorios.length, 'números únicos');
});

test('Fase 5: FASE_ATUAL = 5, o módulo Relatórios entregue sob demanda e no menu; relatorio.obter responde e, desde a E5.3, relatorio.exportar também', () => {
  const s = S.sistema();
  const G = s.G;
  assert.equal(G.EventCatalog.FASE_ATUAL, 5);
  const mod = S.js(G.EventCatalog.modulosAtivos()).find((m) => m.id === 'RELATORIOS');
  assert.deepEqual([mod.tela, mod.sob_demanda, mod.menu, mod.rotas], ['Reports', true, true, ['relatorios']]);
  const rotas = S.js(G.Api.rotas());
  assert.deepEqual(rotas['relatorio.obter'], { tipo: 'CONSULTA', fase: 1, modulo: null, exigeChave: false });
  assert.deepEqual(rotas['relatorio.catalogo'], { tipo: 'CONSULTA', fase: 1, modulo: null, exigeChave: false });
  // Fase 5, E5.3 (CONTRATOS, seção 74; expectativa mudada de propósito: era a rota FUTURA, NOT_FOUND até a etapa da
  // exportação): a exportação XLSX e PDF pelo servidor é uma consulta; os caminhos dela em tests/relatorios.exportacao.test.js.
  assert.deepEqual(rotas['relatorio.exportar'], { tipo: 'CONSULTA', fase: 1, modulo: null, exigeChave: false });
  const exp = chamar(s, 'relatorio.exportar', { id: 'inventario', formato: 'PDF' });
  assert.equal(exp.ok, true, JSON.stringify(exp.error));
  assert.equal(exp.data.arquivo.formato, 'PDF');
  const r = chamar(s, 'relatorio.obter', { id: 'inventario' });
  assert.equal(r.ok, true, JSON.stringify(r.error));
  const tela = chamar(s, 'sistema.tela', { nome: 'Reports' });
  assert.equal(tela.ok, true, JSON.stringify(tela.error));
  assert.match(tela.data.conteudo, /var TelaRelatorios/);
  const boot = chamar(s, 'sistema.bootstrap', {}).data;
  assert.ok(boot.catalogo.modulos.some((m) => m.id === 'RELATORIOS'), 'o menu recebe o módulo pela carga inicial');
});

// ------------------------------------------------------------------ valores esperados ----
test('Inventário atual hoje (13/11/2026), à mão: 6 cabeças, 1.520 kg e 3,38 UA; cada célula vazia com o motivo (nunca zero) e os avisos de cobertura e parcial', () => {
  const s = S.sistema();
  R.massaVariada(s);
  const r = obter(s, 'inventario');
  assert.deepEqual(r.linhas.map((l) => l.valores), [
    { codigo: 'A-000001', brinco: '0457', nome: 'Mimosa', sexo: 'Fêmea', categoria: 'Novilha (24 meses ou mais)', idade_meses: 57, pasto: 'Pasto A', peso_kg: 430, data_peso: '2026-10-01', origem_peso: 'Pesagem' },
    { codigo: 'A-000002', brinco: '12', nome: null, sexo: 'Macho', categoria: 'Garrote', idade_meses: 20, pasto: 'Pasto B', peso_kg: 280, data_peso: '2026-01-01', origem_peso: 'Pesagem vencida (estimado)' },
    { codigo: 'A-000003', brinco: null, nome: null, sexo: 'Fêmea', categoria: 'Novilha (12 a 24 meses)', idade_meses: 14, pasto: 'Pasto B', peso_kg: 150, data_peso: '2026-10-01', origem_peso: 'Pesagem' },
    { codigo: 'A-000004', brinco: '77', nome: null, sexo: 'Macho', categoria: null, idade_meses: null, pasto: 'Pasto B', peso_kg: 380, data_peso: '2026-01-01', origem_peso: 'Pesagem vencida (estimado)' },
    { codigo: 'A-000006', brinco: '0600', nome: null, sexo: 'Macho', categoria: 'Garrote', idade_meses: 21, pasto: 'Pasto A', peso_kg: 280, data_peso: null, origem_peso: 'Referência da categoria (estimado)' },
    { codigo: 'A-000007', brinco: '0700', nome: null, sexo: 'Fêmea', categoria: 'Novilha (24 meses ou mais)', idade_meses: 68, pasto: 'Pasto A', peso_kg: null, data_peso: null, origem_peso: 'Sem peso' },
  ], '0391 morreu em 01/08 e fica fora; 12 com a pesagem vencida vale a referência do garrote (280 > 210); 77 vencido sem referência fica com os 380');
  assert.deepEqual(r.linhas.map((l) => l.motivos), [
    {}, { nome: 'SEM_NOME' }, { brinco: 'SEM_BRINCO', nome: 'SEM_NOME' }, { nome: 'SEM_NOME', categoria: 'SEM_CATEGORIA', idade_meses: 'SEM_NASCIMENTO' },
    { nome: 'SEM_NOME', data_peso: 'SEM_PESAGEM' }, { nome: 'SEM_NOME', peso_kg: 'SEM_VALOR_DE_REFERENCIA', data_peso: 'SEM_VALOR_DE_REFERENCIA' },
  ]);
  assert.deepEqual(r.totais.map((t) => [t.id, t.valor, t.motivo, t.n, t.estimado]), [
    ['cabecas', 6, null, 6, false], ['peso_kg', 1520, null, 5, true], ['ua', 3.38, null, 5, true],
  ], '430 + 280 + 150 + 380 + 280 = 1.520 kg (0700 sem peso fica fora); 1.520 ÷ 450 = 3,377… → 3,38');
  assert.equal(r.totais[2].divisor.valor, 450);
  assert.deepEqual(r.avisos.map((a) => a.codigo), ['COBERTURA', 'PARCIAL']);
  assert.match(r.avisos[0].mensagem, /2 de 6 cabeça\(s\) com pesagem dentro da validade; 3 com peso estimado \(2 com pesagem vencida; 1 sem pesagem/);
  assert.match(r.avisos[1].mensagem, /^Parcial: 1 cabeça/);
  assert.deepEqual(r.filtros.map((f) => [f.codigo, f.texto]), [['D', '13/11/2026'], ['Pr', 'todas'], ['Pa', 'todos'], ['S', 'machos e fêmeas'], ['C', 'todas']]);
  assert.equal(r.filtros[0].rotulo, 'Data de posição');
  assert.deepEqual([r.n_linhas, r.pagina, r.tamanho, r.n_paginas, r.motivo], [6, 1, 50, 1, null]);
  assert.deepEqual([r.geradoEm, r.gerado_em_local, r.fuso], ['2026-11-13T14:00:00.000Z', '13/11/2026 10:00', S.FUSO], 'a hora da leitura no fuso da fazenda (Porto Velho, UTC−4)');
  assert.equal(r.dataVersion, chamar(s, 'sistema.estado', {}).meta.dataVersion);
  assert.equal(r.motivos.SEM_PESAGEM, 'sem pesagem: peso de referência da categoria', 'a legenda dos motivos usados vem pronta');
});

test('Inventário atual numa data passada (15/06/2026): o rebanho, o pasto, a categoria, a idade e o peso daquele dia — 7 cabeças, 1.270 kg, 2,82 UA', () => {
  const s = S.sistema();
  R.massaVariada(s);
  const r = obter(s, 'inventario', { data: D_PASSADO });
  assert.deepEqual(r.linhas.map((l) => [l.valores.codigo, l.valores.brinco, l.valores.categoria, l.valores.idade_meses, l.valores.pasto, l.valores.peso_kg, l.valores.origem_peso]), [
    ['A-000001', '0457', 'Novilha (24 meses ou mais)', 52, 'Pasto A', 400, 'Pesagem'],
    ['A-000002', '12', 'Garrote', 15, 'Pasto B', 210, 'Estimativa visual'],
    ['A-000003', null, 'Bezerra', 9, 'Pasto B', null, 'Sem peso'],
    ['A-000004', '77', null, null, 'Pasto B', 380, 'Pesagem'],
    ['A-000005', '0391', 'Novilha (24 meses ou mais)', 49, 'Pasto B', null, 'Sem peso'],
    ['A-000006', '0600', 'Garrote', 16, 'Pasto A', 280, 'Referência da categoria (estimado)'],
    ['A-000007', '0700', 'Novilha (24 meses ou mais)', 63, 'Pasto A', null, 'Sem peso'],
  ], '0391 ainda viva; a pesagem de 01/10 ainda não existia; 12 já no Pasto B (01/06)');
  assert.deepEqual(totais(r), { cabecas: 7, peso_kg: 1270, ua: 2.82 }, '400 + 210 + 380 + 280 = 1.270; ÷ 450 = 2,822… → 2,82');
  assert.deepEqual(r.avisos.map((a) => a.codigo), ['COBERTURA', 'PARCIAL']);
  assert.deepEqual(r.filtros[0].valores, { data: D_PASSADO });
});

test('filtros Pr, Pa, S e C: as linhas e os totais do recorte, com os rótulos legíveis; filtro que o relatório não aceita fica de fora com o aviso FILTRO_NAO_APLICAVEL', () => {
  const s = S.sistema();
  R.massaVariada(s);
  const pa = obter(s, 'inventario', { pasture_id: S.PASTOS.A });
  assert.deepEqual(codigos(pa), ['A-000001', 'A-000006', 'A-000007']);
  assert.deepEqual(totais(pa), { cabecas: 3, peso_kg: 710, ua: 1.58 });
  assert.equal(pa.filtros.find((f) => f.codigo === 'Pa').texto, 'Pasto A');
  const machos = obter(s, 'inventario', { sexo: 'M' });
  assert.deepEqual(codigos(machos), ['A-000002', 'A-000004', 'A-000006']);
  assert.deepEqual(totais(machos), { cabecas: 3, peso_kg: 940, ua: 2.09 });
  assert.equal(machos.filtros.find((f) => f.codigo === 'S').texto, 'machos');
  const gar = obter(s, 'inventario', { category_id: R.categoria(s, 'GARROTE') });
  assert.deepEqual(codigos(gar), ['A-000002', 'A-000006']);
  assert.deepEqual(totais(gar), { cabecas: 2, peso_kg: 560, ua: 1.24 });
  assert.equal(gar.filtros.find((f) => f.codigo === 'C').texto, 'Garrote');
  const pr = obter(s, 'inventario', { property_id: S.PROP });
  assert.equal(pr.n_linhas, 6);
  assert.equal(pr.filtros.find((f) => f.codigo === 'Pr').texto, 'Fazenda Boa Vista');
  const femB = obter(s, 'inventario', { pasture_id: S.PASTOS.B, sexo: 'F' });
  assert.deepEqual(codigos(femB), ['A-000003']);
  assert.deepEqual(femB.avisos, [], 'só pesada: sem aviso de cobertura nem de parcial');
  const semPeso = obter(s, 'inventario', { pasture_id: S.PASTOS.A, sexo: 'F', category_id: R.categoria(s, 'NOVILHA_24_MAIS'), data: D_PASSADO });
  assert.deepEqual(codigos(semPeso), ['A-000001', 'A-000007']);
  const vazio = obter(s, 'inventario', { category_id: R.categoria(s, 'TOURO') });
  assert.deepEqual([vazio.n_linhas, vazio.n_paginas, totais(vazio)], [0, 1, { cabecas: 0, peso_kg: 0, ua: 0 }], 'recorte sem animal: zero cabeças de verdade (não é dado faltando)');
  const fora = obter(s, 'inventario', { animal_id: 'qualquer', partner_id: 'qualquer', data_inicio: '2026-01-01', data_fim: '' });
  assert.deepEqual(fora.avisos.filter((a) => a.codigo === 'FILTRO_NAO_APLICAVEL').map((a) => a.filtro), ['An', 'Pc', 'P'], 'um aviso por filtro preenchido que o relatório não aceita (o vazio não conta)');
  assert.match(fora.avisos[0].mensagem, /O filtro animal não vale para o relatório Inventário atual e ficou de fora/);
  assert.deepEqual(fora.linhas, obter(s, 'inventario').linhas, 'as linhas não mudam');
});

test('recusas do pedido, antes de abrir a planilha: relatório que não existe (NOT_FOUND), filtro desconhecido, página e tamanho fora da faixa; e as do filtro pelas regras das outras consultas', () => {
  const s = S.sistema();
  R.massaVariada(s);
  assert.deepEqual(erro(s, {}).codigos, ['CAMPO_OBRIGATORIO']);
  assert.equal(erro(s, { id: 'nao-existe' }).code, 'NOT_FOUND');
  assert.match(erro(s, { id: 'nao-existe' }).message, /Relatório não encontrado/);
  assert.deepEqual(erro(s, { id: 'inventario', filtros: 'tudo' }).campos, ['filtros']);
  assert.deepEqual(erro(s, { id: 'inventario', filtros: { cor: 'malhada' } }), { code: 'VALIDATION', campos: ['filtros.cor'], codigos: ['CAMPO_DESCONHECIDO'], message: 'O filtro "cor" não existe nos relatórios.' });
  assert.deepEqual(erro(s, { id: 'inventario', pagina: 0 }).campos, ['pagina']);
  assert.deepEqual(erro(s, { id: 'inventario', pagina: 1.5 }).campos, ['pagina']);
  assert.deepEqual(erro(s, { id: 'inventario', tamanho: 1001 }).codigos, ['FAIXA_INVALIDA']);
  assert.deepEqual(erro(s, { id: 'inventario', tamanho: 0 }).codigos, ['FAIXA_INVALIDA']);
  assert.deepEqual(erro(s, { id: 'inventario', pagina: 2 }).codigos, ['FAIXA_INVALIDA'], 'a página depois da última');
  assert.deepEqual(erro(s, { id: 'inventario', filtros: { data: '2026-11-14' } }).codigos, ['DATA_FUTURA']);
  assert.deepEqual(erro(s, { id: 'inventario', filtros: { data: '13/11/2026' } }).codigos, ['FORMATO_INVALIDO']);
  assert.deepEqual(erro(s, { id: 'inventario', filtros: { sexo: 'X' } }).codigos, ['VALOR_FORA_DA_LISTA']);
  assert.equal(erro(s, { id: 'inventario', filtros: { pasture_id: 'nao-existe' } }).code, 'NOT_FOUND');
  assert.equal(erro(s, { id: 'inventario', filtros: { category_id: 'nao-existe' } }).code, 'NOT_FOUND');
  assert.equal(erro(s, { id: 'inventario', filtros: { property_id: 'nao-existe' } }).code, 'NOT_FOUND');
  const m = s.gas.requisicoes.medir(() => chamar(s, 'relatorio.obter', { id: 'nao-existe' }));
  assert.equal(m.porMetodo['sheets.spreadsheets.values.batchGet'] || 0, 0, 'o pedido errado é recusado antes do lote de leitura');
});

test('antes do marco zero e sem marco zero: nenhuma linha, todos os totais vazios com o motivo (nunca zero) e o aviso que explica', () => {
  const s = S.sistema();
  R.massaVariada(s);
  const antes = obter(s, 'inventario', { data: '2025-12-31' });
  assert.deepEqual([antes.motivo, antes.n_linhas, antes.linhas], ['ANTERIOR_AO_MARCO_ZERO', 0, []]);
  assert.deepEqual(antes.totais.map((t) => [t.valor, t.motivo]), [[null, 'ANTERIOR_AO_MARCO_ZERO'], [null, 'ANTERIOR_AO_MARCO_ZERO'], [null, 'ANTERIOR_AO_MARCO_ZERO']]);
  assert.equal(antes.avisos[0].codigo, 'ANTERIOR_AO_MARCO_ZERO');
  assert.match(antes.avisos[0].mensagem, /anterior ao marco zero \(01\/01\/2026\)/);
  assert.equal(antes.motivos.ANTERIOR_AO_MARCO_ZERO, 'data anterior ao marco zero');
  const vazio = S.sistema({ semCadastro: true });
  const sem = obter(vazio, 'inventario');
  assert.equal(sem.n_linhas, 0);
  assert.ok(sem.motivo, 'sem marco zero o relatório diz por que não tem dado');
  assert.deepEqual(sem.totais.map((t) => t.valor), [null, null, null]);
  assert.equal(sem.avisos[0].codigo, sem.motivo);
});

// ------------------------------------------------------------------ consistência (uma fonte só) ----
/** O relatório 1 × a lista de animais (sistema.bootstrap) × a posição do rebanho × a Visão geral, hoje e numa data passada. */
function conferirConsistencia(s, rotulo) {
  const st = storeDe(s);
  const rel = todasAsPaginas(s, 'inventario', {}, 1000);
  const ativos = st.animais.filter((a) => a.situacao_cadastral === 'ATIVO');
  assert.deepEqual(rel.linhas.map((l) => l.chave), ativos.map((a) => a.animal_id), rotulo + ': hoje, as linhas = os ativos da lista de animais, na ordem do código');
  rel.linhas.forEach((l) => {
    const a = st.animal(l.chave);
    const v = l.valores;
    assert.deepEqual([v.codigo, v.brinco, v.nome, v.sexo, v.idade_meses], [a.codigo_interno, a.brinco, a.nome, { M: 'Macho', F: 'Fêmea' }[a.sexo], a.idade_meses], rotulo + ': ' + a.codigo_interno);
    assert.equal(v.categoria, a.categoria_id ? st.categoria(a.categoria_id).nome : null, rotulo + ': categoria de ' + a.codigo_interno);
    assert.equal(v.pasto, a.pasto_atual_id ? st.pasto(a.pasto_atual_id).nome : null, rotulo + ': pasto de ' + a.codigo_interno);
    if (v.origem_peso === 'Pesagem' || v.origem_peso === 'Estimativa visual') assert.deepEqual([v.peso_kg, v.data_peso], [a.peso_atual, a.data_ultima_pesagem], rotulo + ': peso de ' + a.codigo_interno);
  });
  const recortes = [{}, { pasture_id: S.PASTOS.A }, { pasture_id: S.PASTOS.B }, { sexo: 'M' }, { sexo: 'F' }, { property_id: S.PROP }];
  st.b.categorias.forEach((c) => recortes.push({ category_id: c.category_id }));
  recortes.forEach((f) => {
    const t = totais(obter(s, 'inventario', f, 1, 1));
    const dash = chamar(s, 'dashboard.obter', f).data;
    // Fase 5, E5.1: o painel em itens (CONTRATOS, seção 73): cabeças (1), peso vivo total (10) e UA (8).
    assert.deepEqual(t, { cabecas: dash.itens.cabecas.valor, peso_kg: dash.itens.peso_vivo_total.valor, ua: dash.itens.ua.valor }, rotulo + ': relatório × painel ' + JSON.stringify(f));
    [HOJE, D_PASSADO].forEach((data) => {
      const pos = chamar(s, 'inventario.posicao', Object.assign({ data }, f)).data;
      const tr = totais(obter(s, 'inventario', Object.assign({ data }, f), 1, 1));
      assert.deepEqual(tr, { cabecas: pos.cabecas, peso_kg: pos.peso_vivo_total.valor, ua: pos.ua.valor }, rotulo + ': relatório × posição em ' + data + ' ' + JSON.stringify(f));
    });
  });
}
test('uma fonte só: o Inventário atual bate com a lista de animais (código, brinco, nome, sexo, categoria, idade, pasto, peso), com a posição do rebanho e com a Visão geral, sem e com filtros', () => {
  const s = S.sistema();
  R.massaVariada(s);
  conferirConsistencia(s, 'massa variada');
  const s2 = S.sistema();
  R.massaCt08(s2, { ct16: true });
  conferirConsistencia(s2, 'CT-08');
});

// ------------------------------------------------------------------ CT-16 nível 1 ----
test('CT-16 nível 1: na massa do CT-08 com o animal "=SOMA(A1)" de brinco "0012", o CSV montado no aparelho tem as 97 linhas, as colunas e os totais de relatorio.obter; a célula "=" sai neutralizada só no arquivo e fica intacta no banco', () => {
  const s = S.sistema();
  const m = R.massaCt08(s, { ct16: true });
  const t = todasAsPaginas(s, 'inventario', {}, 1000);
  assert.equal(t.primeira.n_linhas, 97, '96 do CT-08 + o animal do CT-16');
  assert.equal(t.linhas.length, 97);
  const pequenas = todasAsPaginas(s, 'inventario', {}, 10);
  assert.equal(pequenas.paginas.length, 10, '97 linhas em páginas de 10');
  assert.deepEqual(pequenas.linhas, t.linhas, 'as páginas juntas = a consulta inteira');
  const c = cliente(s);
  const texto = R.csvDoCliente(c, t.primeira, t.linhas);
  assert.deepEqual(R.oraculoCsv(texto, t.primeira, t.linhas), []);
  const linhasCsv = R.lerCsv(texto.replace(/^﻿/, ''));
  const iCab = linhasCsv.findIndex((l) => l[0] === 'Código');
  const dados = linhasCsv.slice(iCab + 1, iCab + 98);
  const col = (rot) => t.primeira.colunas.findIndex((x) => x.rotulo === rot);
  const ct16 = dados.find((l) => l[col('Brinco')] === '0012');
  assert.ok(ct16, 'o brinco "0012" fica texto, com os zeros');
  assert.equal(ct16[col('Nome')], "'=SOMA(A1)", 'o nome que começa com "=" ganha o apóstrofo no arquivo');
  assert.equal(t.linhas.find((l) => l.chave === m.ct16.animal_id).valores.nome, '=SOMA(A1)', 'na consulta, o nome como está');
  const banco = s.tabela('ANIMAIS').find((a) => a.animal_id === m.ct16.animal_id);
  assert.deepEqual([banco.nome, String(banco.brinco)], ['=SOMA(A1)', '0012'], 'no banco, intacto');
  assert.match(texto, /^﻿Inventário atual\r\n/);
  assert.match(texto, /\r\nDados de 13\/11\/2026 10:00\r\n/);
  const rod = linhasCsv.slice(iCab + 99);
  assert.deepEqual(rod.slice(0, 4).map((l) => l.slice(0, 2)), [['Totais'], ['Cabeças', '97'], ['Peso vivo total (kg)', ''], ['UA', '']], 'sem pesagem nem referência: peso e UA vazios com o motivo, nunca zero');
  assert.deepEqual(t.primeira.totais.map((x) => [x.valor, x.motivo]), [[97, null], [null, 'DADOS_INSUFICIENTES'], [null, 'DADOS_INSUFICIENTES']]);
});

// ------------------------------------------------------------------ o catálogo inteiro pelos sete oráculos ----
/** Um recorte de amostra com os filtros que o relatório aceita (para os oráculos rodarem também com filtro). */
function amostra(s, def) {
  const f = {};
  const aceita = (c) => def.filtros.some((x) => x.codigo === c);
  if (aceita('Pa')) f.pasture_id = S.PASTOS.B;
  if (aceita('S')) f.sexo = 'M';
  if (aceita('Pr')) f.property_id = S.PROP;
  return f;
}
test('o catálogo inteiro pelos sete oráculos (totais, paginação, tempo, pureza, orçamento de leituras, CSV × obter, XLSX e PDF × obter), sem e com filtros, hoje e numa data passada', () => {
  const s = S.sistema();
  const m = R.massaVariada(s);
  const c = cliente(s);
  const cat = catalogo(s);
  assert.ok(cat.relatorios.length >= 1);
  cat.relatorios.forEach((def) => {
    [{}, amostra(s, def)].forEach((f) => {
      R.semProblemas(R.todosOsOraculos(s, def.id, f, { D: D_PASSADO, hoje: HOJE, cliente: c }), def.id + ' ' + JSON.stringify(f));
      R.semProblemas(R.todosOsOraculos(s, def.id, Object.assign({}, f, def.datado === 'D' ? { data: D_PASSADO } : {}), { cliente: c, tamanhos: [1, 4, 50] }), def.id + ' em ' + D_PASSADO + ' ' + JSON.stringify(f));
    });
  });
  // Viagem no tempo de todos de uma vez: fatos depois de D (pesagem, transferência, morte) e cadastro novo (pasto) não mudam D.
  const datados = cat.relatorios.filter((d) => d.datado);
  const problemas = R.oraculoTempoDepois(s, datados.map((d) => d.id), D_PASSADO, (sis) => {
    R.cmd(sis, 'pasto.salvar', { campos: { property_id: S.PROP, nome: 'Pasto Novo', posse: 'PROPRIO', status: 'ATIVO' } }, 'dep-pasto');
    R.cmd(sis, 'evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-11-01', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: m.id('0700'), peso: 410 }] }, 'dep-pes');
    R.cmd(sis, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-11-02', pasto_origem_id: S.PASTOS.A, pasto_destino_id: S.PASTOS.B }, animais: [{ animal_id: m.id('0600') }] }, 'dep-t');
    R.cmd(sis, 'evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-11-03', causa: 'DOENCA' }, animais: [{ animal_id: m.id('77') }] }, 'dep-m');
  });
  assert.deepEqual(problemas, [], 'viagem no tempo: fatos depois de D e cadastro novo');
  assert.notDeepEqual(totais(obter(s, 'inventario')), { cabecas: 6, peso_kg: 1520, ua: 3.38 }, 'os fatos depois de D mudaram hoje (o teste de cima não é vazio)');
});

// ------------------------------------------------------------------ os oráculos acusam ----
/**
 * Troca o ReportService.obter do servidor por `defeito(original, ctx, dados)` durante `fn` (a rota relatorio.obter chama o
 * global ReportService a cada pedido; o original devolve o resultado do UnitOfWork.read, com a resposta em `dados`). Um oráculo que não acusa um relatório errado não serve para os relatórios que virão.
 */
function comDefeito(s, defeito, fn) {
  const original = s.G.ReportService;
  s.G.ReportService = Object.assign({}, original, { obter: (ctx, dados) => defeito(original.obter, ctx, dados) });
  try { return fn(); } finally { s.G.ReportService = original; }
}
test('os oráculos acusam o relatório errado: total adulterado, célula vazia sem motivo, páginas fora de ordem, hoje na resposta da data passada, leitura dobrada, CSV com fórmula ou sem linha', () => {
  const s = S.sistema();
  R.massaVariada(s);
  const c = cliente(s);
  // Sem defeito, nada a acusar (a base dos contrastes abaixo).
  R.semProblemas(R.todosOsOraculos(s, 'inventario', {}, { D: D_PASSADO, hoje: HOJE, cliente: c, tamanhos: [1, 4] }), 'sem defeito');
  // 1. Totais: uma cabeça a mais; o peso vazio sem o motivo.
  const t = todasAsPaginas(s, 'inventario', {}, 1000);
  const mais = JSON.parse(JSON.stringify(t.primeira));
  mais.totais[0].valor += 1;
  assert.match(R.oraculoTotais(mais, t.linhas).join('\n'), /total cabecas \(CONTAGEM\): o servidor deu 7, a conta das 6 linha\(s\) dá 6/);
  const semMotivo = JSON.parse(JSON.stringify(t.linhas));
  const vazia = semMotivo.find((l) => l.valores.idade_meses === null);
  delete vazia.motivos.idade_meses;
  assert.match(R.oraculoTotais(t.primeira, semMotivo).join('\n'), /coluna idade_meses: célula vazia sem o motivo \(R-14\)/);
  // 2. Paginação: a página 2 com as linhas invertidas.
  const invertida = comDefeito(s, (obter0, ctx, dados) => {
    const r = obter0(ctx, dados);
    if (dados.pagina === 2) r.dados.linhas = r.dados.linhas.slice().reverse();
    return r;
  }, () => R.oraculoPaginacao(s, 'inventario', {}, [4]));
  assert.match(invertida.join('\n'), /tamanho 4: as páginas juntas não dão as mesmas linhas na mesma ordem/);
  // 3. Tempo: a data de hoje vazando na resposta de uma data passada.
  const vazando = comDefeito(s, (obter0, ctx, dados) => {
    const r = obter0(ctx, dados);
    r.dados.descricao += ' (consultado em ' + new Date(s.gas.clock.now).toISOString().slice(0, 10) + ')';
    return r;
  }, () => R.oraculoTempo(s, 'inventario', {}, { D: D_PASSADO }));
  assert.match(vazando.join('\n'), /em 2026-06-15, a resposta mudou com o relógio adiantado/);
  // 4. Pureza: a consulta que escreve na planilha (uma aba de rascunho) é acusada.
  const banco = s.banco();
  let n = 0;
  const suja = comDefeito(s, (obter0, ctx, dados) => {
    n += 1;
    s.G.SpreadsheetApp.openById(banco).insertSheet('RASCUNHO_' + n).getRange(1, 1).setValue('x');
    return obter0(ctx, dados);
  }, () => R.oraculoPurezaEOrcamento(s, 'inventario', {}));
  assert.match(suja.join('\n'), /a consulta escreveu na planilha/);
  // 5. Orçamento: a mesma consulta lida duas vezes no mesmo pedido (cada aba lida duas vezes).
  const dobrada = comDefeito(s, (obter0, ctx, dados) => {
    obter0(ctx, dados);
    return obter0(ctx, dados);
  }, () => R.oraculoPurezaEOrcamento(s, 'inventario', {}));
  assert.match(dobrada.join('\n'), /leituras da Sheets API \(o teto da consulta é 2/);
  assert.match(dobrada.join('\n'), /a aba ANIMAIS foi lida 2 vezes \(no máximo uma\)/);
  // 6. CSV: a célula "=" sem o apóstrofo; uma linha a menos.
  const m2 = S.sistema();
  R.massaCt08(m2, { ct16: true });
  const t2 = todasAsPaginas(m2, 'inventario', {}, 1000);
  const texto = R.csvDoCliente(cliente(m2), t2.primeira, t2.linhas);
  assert.deepEqual(R.oraculoCsv(texto, t2.primeira, t2.linhas), []);
  assert.match(R.oraculoCsv(texto.replace("'=SOMA(A1)", '=SOMA(A1)'), t2.primeira, t2.linhas).join('\n'), /célula que o Excel leria como fórmula: "=SOMA\(A1\)"/);
  const semUma = R.csvDoCliente(cliente(m2), t2.primeira, t2.linhas.slice(1));
  assert.match(R.oraculoCsv(semUma, t2.primeira, t2.linhas).join('\n'), /o CSV tem 96 linha\(s\) de dados; a consulta, 97/);
  assert.match(R.oraculoCsv(texto.replace(/^﻿/, ''), t2.primeira, t2.linhas).join('\n'), /o CSV não começa com o BOM/);
});
