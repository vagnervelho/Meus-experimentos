'use strict';
/**
 * Exportação XLSX e PDF dos relatórios no servidor (Fase 5, E5.3; 08, seção 13; 12, F-20, F-35, F-36 e F-38; CONTRATOS, seção
 * 74): a rota `relatorio.exportar` (genérica sobre o catálogo), o CT-16 nível 1 no XLSX e no PDF (o animal "=SOMA(A1)" de
 * brinco "0012": a célula neutralizada só no arquivo, o banco intacto), os caminhos de falha (a planilha temporária vai para a
 * lixeira também quando algo falha no meio; 10 MB com a oferta do CSV; QUOTA; erro do Drive com mensagem clara; a lixeira que
 * falha), a aba de id diferente de 0, o leitor de XLSX e a regra do saneamento igual à do CSV do aparelho. O oráculo genérico
 * exportação × obter (tests/apoio-relatorios.js, oráculo 7) roda sobre TODO relatório do catálogo em tests/relatorios.test.js.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const R = require('./apoio-relatorios');
const { cliente } = require('./apoio-telas');
const { zipar } = require('./fakes/zip');

const { chamar, todasAsPaginas } = R;
const MB10 = 10 * 1024 * 1024;
const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const MIME_PLANILHA = 'application/vnd.google-apps.spreadsheet';

const pastas = (s) => JSON.parse(s.props().DRIVE_FOLDERS);
/** Os arquivos da pasta Exportações (os na lixeira também, com trashed). */
function naPasta(s) {
  const id = pastas(s).exportacoes;
  return s.gas.drive.fotografar().arquivos.map((x) => x[1]).filter((f) => f.parents.indexOf(id) >= 0);
}
const temporarias = (s) => naPasta(s).filter((f) => f.appProperties && f.appProperties.erp_tipo === 'EXPORTACAO_TEMPORARIA');
const entregues = (s) => naPasta(s).filter((f) => f.appProperties && f.appProperties.erp_tipo === 'EXPORTACAO');
const exportar = (s, id, filtros, formato) => chamar(s, 'relatorio.exportar', { id, filtros: filtros || {}, formato });
const xlsx = (s, fileId) => S.js(s.gas.exec(() => s.G.FileService.porta().lerXlsx(fileId)));
function recusa(r, code) {
  assert.equal(r.ok, false, 'deveria ser recusado');
  assert.equal(r.error.code, code, JSON.stringify(r.error));
  return r.error;
}
/**
 * A planilha-banco inteira (valores e formatos de cada aba), menos ERROS_LOG: a exportação não mexe nela; a falha INTERNAL vai
 * para ERROS_LOG pela Api, como a de qualquer rota (o diagnóstico; conferido à parte).
 */
function retratoDoBanco(s) {
  const b = s.banco();
  return JSON.stringify(s.gas.planilhas.abas(b).filter((a) => a !== 'ERROS_LOG').map((a) => [a, s.gas.planilhas.matrizDuravel(b, a), s.gas.planilhas.formatos(b, a)]));
}
/** Nenhuma exportação entregue além das `ok` de antes; as temporárias que nasceram (n) todas na lixeira. */
function semSobra(s, n, rotulo, ok) {
  assert.equal(entregues(s).filter((f) => !f.trashed).length, ok || 0, rotulo + ': nenhum arquivo entregue');
  const t = temporarias(s);
  assert.equal(t.length, n, rotulo + ': planilhas temporárias criadas');
  assert.ok(t.every((f) => f.trashed), rotulo + ': a temporária foi para a lixeira');
}
/** Mensagem para o produtor: em português, sem o texto cru do Google. */
function mensagemClara(m) {
  assert.doesNotMatch(m, /GoogleJsonResponseException|API call|Internal Error|Rate Limit|undefined|null/, m);
  assert.match(m, /Google|arquivo|planilha|PDF/, m);
}

// ------------------------------------------------------------------ a rota ----
test('a rota relatorio.exportar é uma CONSULTA (sem chave de idempotência) e não sobra rota futura: o mecanismo de rota anunciada saiu com ela', () => {
  const s = S.sistema();
  const rotas = S.js(s.G.Api.rotas());
  assert.deepEqual(rotas['relatorio.exportar'], { tipo: 'CONSULTA', fase: 1, modulo: null, exigeChave: false });
  assert.deepEqual(Object.keys(rotas).filter((k) => rotas[k].tipo === 'FUTURA'), [], 'nenhuma rota FUTURA');
  const r = exportar(s, 'inventario', {}, 'PDF');
  assert.equal(r.ok, true, JSON.stringify(r.error));
  assert.equal(r.data.relatorio.id, 'inventario');
  const nada = chamar(s, 'relatorio.inexistente', {});
  assert.equal(nada.error.code, 'NOT_FOUND', 'rota desconhecida segue NOT_FOUND');
});

// ------------------------------------------------------------------ o caminho feliz ----
test('XLSX e PDF do Inventário atual: o arquivo na pasta ERP Pecuário/Exportações com nome, tipo, marcas, link e validade; a temporária na lixeira; o conteúdo = relatorio.obter (oráculo 7)', () => {
  const s = S.sistema();
  R.massaVariada(s);
  const t = todasAsPaginas(s, 'inventario', {}, 1000);
  assert.deepEqual(R.oraculoExportacao(s, 'inventario', {}, t.primeira, t.linhas), []);
  const m = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(t.primeira.gerado_em_local);
  const base = 'relatorio-01-inventario-' + m[3] + '-' + m[2] + '-' + m[1] + '-' + m[4] + m[5];
  ['XLSX', 'PDF'].forEach((formato) => {
    const r = exportar(s, 'inventario', {}, formato);
    assert.equal(r.ok, true, JSON.stringify(r.error));
    const a = r.data.arquivo;
    assert.equal(a.nome, base + '.' + formato.toLowerCase());
    assert.equal(a.formato, formato);
    assert.equal(a.mime_type, formato === 'XLSX' ? MIME_XLSX : 'application/pdf');
    assert.equal(a.pasta, 'ERP Pecuário/Exportações');
    assert.equal(a.validade_dias, 7, 'a limpeza diária leva a exportação com mais de 7 dias');
    assert.match(a.link, new RegExp('^https://.*' + a.id), 'o link do arquivo (a tela abre em nova aba)');
    assert.ok(a.tamanho_bytes > 0);
    assert.deepEqual(r.data.relatorio, { id: 'inventario', numero: 1, titulo: 'Inventário atual', n_linhas: 6, filtros: t.primeira.filtros, gerado_em_local: t.primeira.gerado_em_local, fuso: t.primeira.fuso });
    assert.deepEqual(r.data.avisos, t.primeira.avisos, 'os avisos do relatório vão junto');
    assert.ok(s.gas.drive.arvore().indexOf('ERP Pecuário/Exportações/' + a.nome) >= 0, 'o arquivo está na árvore do Drive, na pasta certa');
    assert.equal(r.meta.dataVersion, chamar(s, 'relatorio.obter', { id: 'inventario' }).meta.dataVersion, 'a versão dos dados lidos vai no envelope');
  });
  assert.equal(temporarias(s).filter((f) => !f.trashed).length, 0, 'nenhuma temporária fora da lixeira');
  assert.ok(temporarias(s).every((f) => f.mimeType === MIME_PLANILHA && /\(temporária\)$/.test(f.name)));
});

test('a exportação usa os filtros do pedido como relatorio.obter: os do pasto B, com o filtro no cabeçalho do arquivo, e numa data passada (D)', () => {
  const s = S.sistema();
  R.massaVariada(s);
  [{ pasture_id: S.PASTOS.B }, { data: '2026-06-15', sexo: 'F' }].forEach((f) => {
    const t = todasAsPaginas(s, 'inventario', f, 1000);
    assert.deepEqual(R.oraculoExportacao(s, 'inventario', f, t.primeira, t.linhas), [], JSON.stringify(f));
  });
  const r = exportar(s, 'inventario', { pasture_id: S.PASTOS.B }, 'XLSX');
  const cel = xlsx(s, r.data.arquivo.id).abas[0].celulas;
  assert.match(cel[1][0].valor, /^Filtros: .*Pasto: Pasto B/, 'o filtro no cabeçalho do arquivo');
});

// ------------------------------------------------------------------ o oráculo 7 acusa ----
/**
 * Troca a porta de arquivos do servidor (FileService.porta, que o contexto de cada pedido pede ao global) por `mexer(porta)`
 * durante `fn`: a exportação errada que o oráculo 7 tem de acusar. Um oráculo que não acusa um arquivo errado não serve para
 * os relatórios que virão.
 */
function comPorta(s, mexer, fn) {
  const original = s.G.FileService;
  s.G.FileService = Object.assign({}, original, { porta: () => mexer(original.porta()) });
  try { return fn(); } finally { s.G.FileService = original; }
}
/** As células escritas na planilha temporária, lote a lote (para o defeito mexer nelas). */
function celulasDosLotes(lotes, f) {
  lotes.forEach((l) => l.forEach((req) => { if (req.updateCells) req.updateCells.rows.forEach((r) => r.values.forEach(f)); }));
  return lotes;
}
test('o oráculo 7 acusa a exportação errada: linha a menos, saneamento perdido, dinheiro em centavos, PDF em retrato, temporária fora da lixeira, gravação na planilha-banco', () => {
  const s = S.sistema();
  const m = R.massaCt08(s, { ct16: true });
  const t = todasAsPaginas(s, 'inventario', {}, 1000);
  const oraculo = (o) => R.oraculoExportacao(s, 'inventario', {}, t.primeira, t.linhas, o).join('\n');
  assert.equal(oraculo(), '', 'sem defeito, nada a acusar (a base dos contrastes)');
  // 1. Uma linha a menos (a consulta inteira perdeu a primeira linha no caminho).
  const original = s.G.ReportService;
  s.G.ReportService = Object.assign({}, original, {
    consultaInteira: (d) => { const q = original.consultaInteira(d); const tr = q.tratador; q.tratador = (tx) => { const r = tr(tx); r.linhas = r.linhas.slice(1); return r; }; return q; },
  });
  try {
    assert.match(oraculo({ formatos: ['XLSX'] }), /XLSX: linha 1, coluna Código: texto/);
    assert.match(oraculo({ formatos: ['PDF'] }), /PDF: o PDF tem 96 linha\(s\); a consulta, 97/);
  } finally {
    s.G.ReportService = original;
  }
  // 2. O saneamento perdido: a célula "=" sem o apóstrofo.
  const semApostrofo = (p) => Object.assign({}, p, {
    exportarXlsx: (a) => p.exportarXlsx(Object.assign({}, a, { lotes: (id) => celulasDosLotes(a.lotes(id), (c) => { const v = c.userEnteredValue; if (v && typeof v.stringValue === 'string') v.stringValue = v.stringValue.replace(/^'/, ''); }) })),
  });
  assert.match(comPorta(s, semApostrofo, () => oraculo({ formatos: ['XLSX'] })), /texto que o Excel leria como fórmula: "=SOMA\(A1\)"/);
  // 3. O dinheiro em centavos (sem dividir por 100), num relatório com dinheiro.
  const s2 = S.sistema();
  R.massaRelatorios(s2);
  const v = todasAsPaginas(s2, 'vendas', {}, 1000);
  const centavos = (p) => Object.assign({}, p, {
    exportarXlsx: (a) => p.exportarXlsx(Object.assign({}, a, { lotes: (id) => celulasDosLotes(a.lotes(id), (c) => { const f = c.userEnteredFormat; if (f && f.numberFormat && f.numberFormat.type === 'CURRENCY') c.userEnteredValue.numberValue *= 100; }) })),
  });
  assert.match(comPorta(s2, centavos, () => R.oraculoExportacao(s2, 'vendas', {}, v.primeira, v.linhas, { formatos: ['XLSX'] }).join('\n')), /dinheiro .* centavos/);
  // 4. O PDF em retrato.
  const retrato = (p) => Object.assign({}, p, { gerarPdf: (a) => p.gerarPdf(Object.assign({}, a, { html: a.html.replace('A4 landscape', 'A4') })) });
  assert.match(comPorta(s, retrato, () => oraculo({ formatos: ['PDF'] })), /o PDF não está em paisagem/);
  // 5. A temporária que não foi para a lixeira.
  const fica = (p) => Object.assign({}, p, { exportarXlsx: (a) => { const r = p.exportarXlsx(a); s.G.Drive.Files.update({ trashed: false }, r.temporaria.id); return r; } });
  assert.match(comPorta(s, fica, () => oraculo({ formatos: ['XLSX'] })), /a planilha temporária não está na lixeira/);
  // 6. A exportação que grava na planilha-banco (uma aba de rascunho).
  const banco = s.banco();
  const suja = (p) => Object.assign({}, p, { gerarPdf: (a) => { s.G.SpreadsheetApp.openById(banco).insertSheet('RASCUNHO_EXPORTACAO').getRange(1, 1).setValue('x'); return p.gerarPdf(a); } });
  assert.match(comPorta(s, suja, () => oraculo({ formatos: ['PDF'] })), /PDF: a exportação mexeu na planilha-banco/);
  assert.equal(s.tabela('ANIMAIS').find((a) => a.animal_id === m.ct16.animal_id).nome, '=SOMA(A1)');
});

// ------------------------------------------------------------------ CT-16 nível 1 ----
test('CT-16 nível 1 no XLSX: 97 linhas; o brinco "0012" é TEXTO com os zeros; o nome "=SOMA(A1)" sai "\'=SOMA(A1)" (texto, nenhuma fórmula) só no arquivo; o banco intacto; os totais do servidor com o motivo', () => {
  const s = S.sistema();
  const m = R.massaCt08(s, { ct16: true });
  const t = todasAsPaginas(s, 'inventario', {}, 1000);
  assert.equal(t.linhas.length, 97);
  assert.deepEqual(R.oraculoExportacao(s, 'inventario', {}, t.primeira, t.linhas, { formatos: ['XLSX'] }), []);
  const r = exportar(s, 'inventario', {}, 'XLSX');
  const cel = xlsx(s, r.data.arquivo.id).abas[0].celulas;
  assert.equal(cel[0][0].valor, 'Inventário atual');
  assert.equal(cel[2][0].valor, 'Dados de 13/11/2026 10:00', '"dados de" no fuso da fazenda');
  const iCab = cel.findIndex((l) => l[0] && l[0].valor === 'Código');
  const col = (rot) => t.primeira.colunas.findIndex((c) => c.rotulo === rot);
  const dados = cel.slice(iCab + 1, iCab + 98);
  assert.equal(dados.length, 97);
  const ct16 = dados.find((l) => l[col('Brinco')] && l[col('Brinco')].valor === '0012');
  assert.ok(ct16, 'o brinco "0012" fica texto, com os zeros');
  assert.deepEqual([ct16[col('Brinco')].tipo, ct16[col('Brinco')].formato], ['texto', '@']);
  assert.deepEqual([ct16[col('Nome')].valor, ct16[col('Nome')].tipo, ct16[col('Nome')].formula], ["'=SOMA(A1)", 'texto', null], 'neutralizado no arquivo, sem fórmula');
  assert.ok(cel.every((l) => (l || []).every((c) => !c || c.tipo !== 'formula')), 'nenhuma fórmula no arquivo');
  assert.deepEqual([ct16[col('Idade (meses)')].tipo, ct16[col('Idade (meses)')].formato], ['numero', '#,##0'], 'a idade é número');
  const banco = s.tabela('ANIMAIS').find((a) => a.animal_id === m.ct16.animal_id);
  assert.deepEqual([banco.nome, String(banco.brinco)], ['=SOMA(A1)', '0012'], 'no banco, intacto');
  assert.equal(t.linhas.find((l) => l.chave === m.ct16.animal_id).valores.nome, '=SOMA(A1)', 'na consulta, como está');
  const iTot = cel.findIndex((l) => l && l[0] && l[0].valor === 'Totais');
  const tot = cel.slice(iTot + 1, iTot + 4).map((l) => l.map((c) => c.valor));
  assert.deepEqual(tot, [['Cabeças', 97], ['Peso vivo total (kg)', null, '(' + t.primeira.motivos.DADOS_INSUFICIENTES + ')'], ['UA', null, '(' + t.primeira.motivos.DADOS_INSUFICIENTES + ')']], 'peso e UA vazios com o motivo, nunca zero');
});

test('CT-16 nível 1 no PDF: paisagem; as 97 linhas como a tela mostra (o nome "=SOMA(A1)" como está: um PDF não executa fórmula); título, filtros e "Dados de" no cabeçalho', () => {
  const s = S.sistema();
  const m = R.massaCt08(s, { ct16: true });
  const t = todasAsPaginas(s, 'inventario', {}, 1000);
  assert.deepEqual(R.oraculoExportacao(s, 'inventario', {}, t.primeira, t.linhas, { formatos: ['PDF'] }), []);
  const r = exportar(s, 'inventario', {}, 'PDF');
  const texto = s.gas.drive.conteudo(r.data.arquivo.id).toString('utf8');
  assert.match(texto, /^%PDF-/);
  assert.match(texto, /\/MediaBox \[0 0 842 595\]/, 'A4 deitado');
  assert.match(texto, /@page \{ size: A4 landscape;/);
  assert.match(texto, /<h1>Inventário atual<\/h1>/);
  assert.match(texto, /<p class="filtros">Filtros: [^<]+<\/p>/);
  assert.match(texto, /<p class="dados-de">Dados de 13\/11\/2026 10:00<\/p>/);
  const linhas = R.tabelaHtml(texto.slice(texto.indexOf('<!DOCTYPE')), 'dados');
  assert.equal(linhas.length, 98, 'os rótulos e as 97 linhas');
  const col = (rot) => t.primeira.colunas.findIndex((c) => c.rotulo === rot);
  const ct16 = linhas.find((l) => l[col('Brinco')] === '0012');
  assert.equal(ct16[col('Nome')], '=SOMA(A1)');
  assert.equal(s.tabela('ANIMAIS').find((a) => a.animal_id === m.ct16.animal_id).nome, '=SOMA(A1)');
});

// ------------------------------------------------------------------ os tipos das células ----
test('as células tipadas pelo catálogo no XLSX (relatórios com dinheiro, data, kg, % e razão): data = número de dias com formato de data; centavos = reais com formato de moeda; % sem multiplicar; vazio = célula vazia', () => {
  const s = S.sistema();
  R.massaRelatorios(s);
  const cat = R.catalogo(s);
  const vistos = new Set();
  ['vendas', 'compras', 'pastos', 'pesagens', 'desempenho'].filter((id) => cat.relatorios.some((d) => d.id === id)).forEach((id) => {
    const t = todasAsPaginas(s, id, {}, 1000);
    assert.deepEqual(R.oraculoExportacao(s, id, {}, t.primeira, t.linhas, { formatos: ['XLSX'] }), [], id);
    t.primeira.colunas.forEach((c) => vistos.add(c.tipo));
  });
  assert.deepEqual(Array.from(vistos).sort(), ['centavos', 'data', 'inteiro', 'kg', 'percentual', 'razao', 'texto'], 'todos os tipos de coluna do catálogo passaram pelo arquivo');
  const G = s.G;
  const cel = (c, v) => S.js(G.ReportExport.celulaXlsx(c, v));
  assert.deepEqual(cel({ tipo: 'data' }, '2026-11-13'), { userEnteredValue: { numberValue: 46339 }, userEnteredFormat: { numberFormat: { type: 'DATE', pattern: 'dd/mm/yyyy' } } });
  assert.deepEqual(cel({ tipo: 'centavos' }, 123456), { userEnteredValue: { numberValue: 1234.56 }, userEnteredFormat: { numberFormat: { type: 'CURRENCY', pattern: '"R$" #,##0.00' } } });
  assert.deepEqual(cel({ tipo: 'centavos' }, -5), { userEnteredValue: { numberValue: -0.05 }, userEnteredFormat: { numberFormat: { type: 'CURRENCY', pattern: '"R$" #,##0.00' } } });
  assert.deepEqual(cel({ tipo: 'percentual', casas: 1 }, 91.7).userEnteredValue, { numberValue: 91.7 }, '91,7% é 91,7, não 0,917');
  assert.equal(cel({ tipo: 'percentual', casas: 1 }, 91.7).userEnteredFormat.numberFormat.pattern, '#,##0.0"%"');
  assert.equal(cel({ tipo: 'kg', casas: 1 }, 1520).userEnteredFormat.numberFormat.pattern, '#,##0.0');
  assert.equal(cel({ tipo: 'razao', casas: 2 }, 3.38).userEnteredFormat.numberFormat.pattern, '#,##0.00');
  assert.equal(cel({ tipo: 'inteiro', casas: 0 }, 97).userEnteredFormat.numberFormat.pattern, '#,##0');
  assert.deepEqual(cel({ tipo: 'texto' }, '0012'), { userEnteredValue: { stringValue: '0012' }, userEnteredFormat: { numberFormat: { type: 'TEXT' } } });
  assert.deepEqual(cel({ tipo: 'texto' }, '=SOMA(A1)').userEnteredValue, { stringValue: "'=SOMA(A1)" });
  assert.deepEqual(cel({ tipo: 'kg' }, null), {}, 'vazio é célula vazia, nunca zero');
  const e = s.gas.tentar(() => G.ReportExport.celulaXlsx({ tipo: 'moeda' }, 1));
  assert.equal(e.ok, false, 'tipo desconhecido não vira texto em silêncio');
});

test('os lotes da planilha temporária: cada pedido fica abaixo de CELULAS_POR_LOTE células; juntos escrevem todas as linhas na ordem e a partir da linha certa; o primeiro acerta localidade, fuso e grade; o último ajusta as colunas', () => {
  const s = S.sistema();
  const G = s.G;
  const rows = Array.from({ length: 4500 }, (_, i) => Array.from({ length: 10 }, (__, j) => ({ userEnteredValue: { numberValue: i * 10 + j } })));
  rows.splice(1000, 0, []);
  const lotes = S.js(G.ReportExport.lotesXlsx(rows, 7, 'America/Sao_Paulo'));
  assert.equal(lotes.length, 3);
  assert.deepEqual(lotes[0][0], { updateSpreadsheetProperties: { properties: { locale: 'pt_BR', timeZone: 'America/Sao_Paulo' }, fields: 'locale,timeZone' } });
  assert.deepEqual(lotes[0][1].updateSheetProperties.properties, { sheetId: 7, title: 'Relatório', gridProperties: { rowCount: 4501, columnCount: 10 } });
  const escritos = [];
  lotes.forEach((l) => l.filter((x) => x.updateCells).forEach((x) => {
    assert.equal(x.updateCells.start.sheetId, 7);
    assert.equal(x.updateCells.start.rowIndex, escritos.length, 'cada lote começa onde o anterior parou');
    const n = x.updateCells.rows.reduce((a, r) => a + r.values.length, 0);
    assert.ok(n <= G.ReportExport.CELULAS_POR_LOTE, n + ' células num pedido');
    x.updateCells.rows.forEach((r) => escritos.push(r.values));
  }));
  assert.deepEqual(escritos, rows, 'todas as linhas, na ordem, inclusive a vazia');
  assert.deepEqual(lotes[2][lotes[2].length - 1], { autoResizeDimensions: { dimensions: { sheetId: 7, dimension: 'COLUMNS', startIndex: 0, endIndex: 10 } } });
});

// ------------------------------------------------------------------ recusas do pedido ----
test('pedido recusado antes de qualquer arquivo: sem formato, formato desconhecido, relatório desconhecido, filtro inválido — nada nasce no Drive', () => {
  const s = S.sistema();
  R.massaVariada(s);
  const m = s.gas.requisicoes.medir(() => [
    recusa(chamar(s, 'relatorio.exportar', { id: 'inventario' }), 'VALIDATION'),
    recusa(exportar(s, 'inventario', {}, 'CSV'), 'VALIDATION'),
    recusa(exportar(s, 'inventario', {}, 'xlsx'), 'VALIDATION'),
    recusa(exportar(s, 'nao-existe', {}, 'PDF'), 'NOT_FOUND'),
    recusa(exportar(s, 'inventario', { data: '2026-02-30' }, 'XLSX'), 'VALIDATION'),
    recusa(exportar(s, 'inventario', { sexo: 'X' }, 'PDF'), 'VALIDATION'),
  ]);
  const [semFormato, csv, minusculo, , dataRuim, sexoRuim] = m.valor;
  assert.deepEqual(semFormato.details.map((d) => [d.campo, d.codigo]), [['formato', 'CAMPO_OBRIGATORIO']]);
  assert.match(semFormato.message, /planilha \(XLSX\) ou PDF/);
  assert.deepEqual(csv.details.map((d) => [d.campo, d.codigo]), [['formato', 'VALOR_FORA_DA_LISTA']]);
  assert.match(csv.message, /Use XLSX ou PDF/);
  assert.deepEqual(minusculo.details.map((d) => d.codigo), ['VALOR_FORA_DA_LISTA']);
  const obterRuim = chamar(s, 'relatorio.obter', { id: 'inventario', filtros: { data: '2026-02-30' } });
  assert.deepEqual(dataRuim.details, obterRuim.error.details, 'o mesmo erro de relatorio.obter');
  assert.ok(sexoRuim.details.length >= 1);
  assert.deepEqual([m.drive.leituras, m.drive.gravacoes, m.gravacoes], [0, 0, 0], 'nenhuma chamada ao Drive e nenhuma gravação');
  assert.deepEqual(naPasta(s), []);
});

// ------------------------------------------------------------------ falhas no meio: a temporária vai para a lixeira ----
test('falha ao escrever na planilha temporária: INTERNAL com mensagem clara, a temporária na lixeira, nenhum arquivo entregue, o banco intacto', () => {
  const s = S.sistema();
  R.massaVariada(s);
  const antes = retratoDoBanco(s);
  s.gas.falhas.falharNaEscrita(1);
  const e = recusa(exportar(s, 'inventario', {}, 'XLSX'), 'INTERNAL');
  assert.match(e.message, /O Google não conseguiu montar a planilha da exportação\. Tente de novo em instantes; se continuar, use "Baixar CSV"\./);
  mensagemClara(e.message);
  semSobra(s, 1, 'escrita');
  assert.equal(retratoDoBanco(s), antes, 'o banco intacto');
  const log = s.tabela('ERROS_LOG').filter((l) => l.contexto === 'api:relatorio.exportar');
  assert.deepEqual(log.map((l) => l.codigo), ['API_INTERNAL'], 'a falha no ERROS_LOG, como a de qualquer rota');
  assert.match(log[0].mensagem, /causa: .*Service Spreadsheets failed/, 'com a causa original, para o diagnóstico');
  const ok = exportar(s, 'inventario', {}, 'XLSX');
  assert.equal(ok.ok, true, 'a próxima tentativa funciona');
});

test('falha no segundo lote de uma planilha grande (45 mil células, 3 lotes): a temporária na lixeira; sem falha, o XLSX lido tem as 4.500 linhas na ordem', () => {
  const s = S.sistema();
  const G = s.G;
  const rows = Array.from({ length: 4500 }, (_, i) => Array.from({ length: 10 }, (__, j) => ({ userEnteredValue: { numberValue: i * 10 + j } })));
  const pedido = (nome) => s.gas.tentar(() => G.FileService.porta().exportarXlsx({ nome, lotes: (id) => G.ReportExport.lotesXlsx(rows, id, 'America/Sao_Paulo'), appProperties: { erp_tipo: 'EXPORTACAO' } }));
  s.gas.falhas.falharNaEscrita(2);
  const m = s.gas.requisicoes.medir(() => pedido('grande-falha.xlsx'));
  assert.equal(m.valor.ok, false);
  assert.match(String(m.valor.erro && m.valor.erro.message), /montar a planilha da exportação/);
  assert.equal(m.porMetodo['sheets.spreadsheets.batchUpdate'], 2, 'o segundo lote falhou e o terceiro não foi');
  semSobra(s, 1, 'segundo lote');
  const r = pedido('grande.xlsx');
  assert.equal(r.ok, true, JSON.stringify(r.erro));
  const cel = xlsx(s, r.valor.id).abas[0].celulas;
  assert.equal(cel.length, 4500);
  assert.ok(cel.every((l, i) => l.length === 10 && l.every((c, j) => c.tipo === 'numero' && c.valor === i * 10 + j)), 'todas as células, na ordem');
});

test('falha do Drive com mensagem clara e a temporária na lixeira: ao criar a temporária, ao converter (500), ao gravar o arquivo; e no PDF', () => {
  const s = S.sistema();
  R.massaVariada(s);
  const d = s.gas.drive;
  d.falharNaProxima('create', 500, 'Internal Error', { filtro: (r) => r.mimeType === MIME_PLANILHA });
  let e = recusa(exportar(s, 'inventario', {}, 'XLSX'), 'INTERNAL');
  assert.match(e.message, /O Google não conseguiu criar a planilha temporária da exportação no Drive\./);
  mensagemClara(e.message);
  semSobra(s, 0, 'criar a temporária');
  d.falharNaProxima('export', 500, 'Internal Error');
  e = recusa(exportar(s, 'inventario', {}, 'XLSX'), 'INTERNAL');
  assert.match(e.message, /O Google Drive não conseguiu converter o relatório em planilha XLSX \(código 500\)\./);
  mensagemClara(e.message);
  semSobra(s, 1, 'converter');
  d.falharNaProxima('create', 500, 'Internal Error', { filtro: (r) => r.mimeType === MIME_XLSX });
  e = recusa(exportar(s, 'inventario', {}, 'XLSX'), 'INTERNAL');
  assert.match(e.message, /O Google não conseguiu gravar o arquivo na pasta Exportações do Drive\./);
  mensagemClara(e.message);
  semSobra(s, 2, 'gravar');
  d.falharNaProxima('create', 503, 'Backend Error', { filtro: (r) => r.mimeType === 'application/pdf' });
  e = recusa(exportar(s, 'inventario', {}, 'PDF'), 'INTERNAL');
  assert.match(e.message, /gravar o arquivo na pasta Exportações/);
  semSobra(s, 2, 'PDF');
  d.limparFalhas();
  assert.equal(exportar(s, 'inventario', {}, 'XLSX').ok, true, 'passada a falha, a exportação funciona');
});

// ------------------------------------------------------------------ 10 MB ----
test('acima de 10 MB: VALIDATION ARQUIVO_GRANDE_DEMAIS com a oferta do CSV, a temporária na lixeira; 10 MB exatos passam; o PDF grande também é recusado e nada é gravado', () => {
  const s = S.sistema();
  R.massaVariada(s);
  s.gas.drive.definirTamanhoDaProximaExportacao(MB10 + 1);
  const e = recusa(exportar(s, 'inventario', {}, 'XLSX'), 'VALIDATION');
  assert.deepEqual(e.details.map((x) => [x.campo, x.codigo]), [['formato', 'ARQUIVO_GRANDE_DEMAIS']]);
  assert.match(e.message, /passou de 10 MB/);
  assert.match(e.message, /Use "Baixar CSV"/);
  semSobra(s, 1, '10 MB');
  s.gas.drive.falharNaProxima('export', 403, 'This file is too large to be exported.');
  assert.deepEqual(recusa(exportar(s, 'inventario', {}, 'XLSX'), 'VALIDATION').details.map((x) => x.codigo), ['ARQUIVO_GRANDE_DEMAIS'], 'a recusa do Drive ("too large")');
  semSobra(s, 2, 'too large');
  s.gas.drive.definirTamanhoDaProximaExportacao(MB10);
  assert.equal(exportar(s, 'inventario', {}, 'XLSX').ok, true, '10 MB exatos passam');
  const G = s.G;
  const grande = s.gas.tentar(() => G.FileService.porta().gerarPdf({ nome: 'grande.pdf', html: '<p>' + 'x'.repeat(MB10) + '</p>', appProperties: {} }));
  assert.equal(grande.ok, false);
  assert.match(String(grande.erro.message), /tem 10 MB e passou de 10 MB.*Baixar CSV/);
  assert.equal(naPasta(s).filter((f) => f.name === 'grande.pdf').length, 0, 'o PDF grande não é gravado');
});

// ------------------------------------------------------------------ cota ----
test('cota: a recusa de ritmo do Drive na conversão espera e repete (um arquivo só); a recusa que não passa vira QUOTA com a temporária na lixeira; a cota do Drive e a da Sheets API desde o início viram QUOTA', () => {
  const s = S.sistema();
  R.massaVariada(s);
  const d = s.gas.drive;
  d.falharNaProxima('export', 429, 'Rate Limit Exceeded');
  const r = exportar(s, 'inventario', {}, 'XLSX');
  assert.equal(r.ok, true, JSON.stringify(r.error));
  assert.equal(entregues(s).length, 1, 'um arquivo só');
  d.falharNaProxima('export', 403, 'User rate limit exceeded.', { vezes: 1000 });
  const e = recusa(exportar(s, 'inventario', {}, 'XLSX'), 'QUOTA');
  assert.match(e.message, /Google/);
  semSobra(s, 2, 'cota na conversão', 1);
  d.limparFalhas();
  s.gas.cota.ligar({ servicos: ['drive'], leituras: 0, gravacoes: 0, janelaMs: 3600000 });
  try {
    recusa(exportar(s, 'inventario', {}, 'XLSX'), 'QUOTA');
    recusa(exportar(s, 'inventario', {}, 'PDF'), 'QUOTA');
  } finally {
    s.gas.cota.desligar();
  }
  s.gas.cota.ligar({ servicos: ['sheets'], leituras: 0, janelaMs: 3600000 });
  try {
    recusa(exportar(s, 'inventario', {}, 'PDF'), 'QUOTA');
  } finally {
    s.gas.cota.desligar();
  }
  assert.equal(entregues(s).filter((f) => !f.trashed).length, 1, 'nada entregue sob a cota');
  assert.equal(temporarias(s).filter((f) => !f.trashed).length, 0, 'nenhuma temporária fora da lixeira');
});

// ------------------------------------------------------------------ a lixeira que falha ----
test('a lixeira da temporária falha: depois do sucesso, o arquivo é entregue com o aviso TEMPORARIA_NAO_REMOVIDA e a limpeza diária a leva; depois de uma falha, sobe a falha original (a da lixeira vai para o log)', () => {
  const s = S.sistema();
  R.massaVariada(s);
  const d = s.gas.drive;
  const temp = (f) => f.mimeType === MIME_PLANILHA;
  d.falharNaProxima('update', 500, 'Internal Error', { filtro: temp });
  const r = exportar(s, 'inventario', {}, 'XLSX');
  assert.equal(r.ok, true, JSON.stringify(r.error));
  assert.deepEqual(r.data.avisos.filter((a) => a.codigo === 'TEMPORARIA_NAO_REMOVIDA').length, 1);
  assert.equal(r.data.temporaria.na_lixeira, false);
  assert.equal(d.arquivo(r.data.temporaria.id).trashed, false, 'a temporária ficou');
  assert.ok(s.gas.logs.some((l) => l[0] === 'error' && /temporária .* não foi para a lixeira/.test(String(l[1][0]))), 'o log conta');
  s.gas.clock.now += 8 * 86400000;
  const limpeza = s.exec((ctx) => s.G.Maintenance.limparExportacoes(ctx));
  assert.ok(limpeza.removidas >= 2, 'a limpeza diária leva a temporária e o arquivo vencidos');
  assert.equal(d.arquivo(r.data.temporaria.id).trashed, true);
  const logsAntes = s.gas.logs.length;
  d.falharNaProxima('export', 500, 'Internal Error');
  d.falharNaProxima('update', 500, 'Internal Error', { filtro: temp });
  const e = recusa(exportar(s, 'inventario', {}, 'XLSX'), 'INTERNAL');
  assert.match(e.message, /converter o relatório em planilha XLSX/, 'a falha original, não a da lixeira');
  assert.ok(s.gas.logs.slice(logsAntes).some((l) => l[0] === 'error' && /não foi para a lixeira/.test(String(l[1][0]))));
});

// ------------------------------------------------------------------ a primeira aba sem id 0 ----
test('a primeira aba da planilha temporária sem o id 0: o Google diz "No grid with id: 0", a planilha é lida uma vez para saber o id e o lote vai de novo; o XLSX sai certo', () => {
  const s = S.sistema();
  R.massaVariada(s);
  const t = todasAsPaginas(s, 'inventario', {}, 1000);
  const base = s.gas.requisicoes.medir(() => exportar(s, 'inventario', {}, 'XLSX')).porMetodo;
  s.gas.planilhas.definirIdDaPrimeiraAba(7);
  const m = s.gas.requisicoes.medir(() => exportar(s, 'inventario', {}, 'XLSX'));
  s.gas.planilhas.definirIdDaPrimeiraAba(0);
  assert.equal(m.valor.ok, true, JSON.stringify(m.valor.error));
  assert.equal(m.porMetodo['sheets.spreadsheets.get'], (base['sheets.spreadsheets.get'] || 0) + 1, 'a estrutura da temporária lida uma vez a mais');
  assert.deepEqual([base['sheets.spreadsheets.batchUpdate'], m.porMetodo['sheets.spreadsheets.batchUpdate']], [1, 2], 'o lote recusado e o repetido');
  const p = xlsx(s, m.valor.data.arquivo.id);
  assert.deepEqual(R.oraculoXlsx(p, t.primeira, t.linhas, m.valor.data.relatorio), []);
  assert.equal(p.abas[0].nome, 'Relatório');
});

// ------------------------------------------------------------------ o leitor de XLSX ----
test('o leitor de XLSX (FileService.lerXlsx, usado no CT-16 nível 2 e no SP-07): o arquivo exportado lido = a planilha temporária célula por célula; e um XLSX à mão com texto rico, texto em linha, lógico, fórmula, erro, formato embutido, o apóstrofo no estilo (quotePrefix), buracos e duas abas', () => {
  const s = S.sistema();
  R.massaRelatorios(s);
  const r = exportar(s, 'vendas', {}, 'XLSX');
  assert.equal(r.ok, true, JSON.stringify(r.error));
  const p = xlsx(s, r.data.arquivo.id);
  const temp = r.data.temporaria.id;
  const aba = s.gas.planilhas.abas(temp)[0];
  const matriz = s.gas.planilhas.matrizDuravel(temp, aba);
  const lidas = p.abas[0].celulas;
  assert.equal(lidas.length, matriz.length);
  matriz.forEach((l, i) => l.forEach((v, j) => {
    const c = (lidas[i] || [])[j];
    const esperado = v === '' || v === null || v === undefined ? null : v;
    assert.deepEqual(c ? c.valor : null, esperado, 'linha ' + (i + 1) + ', coluna ' + (j + 1));
  }));
  const cab = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  const zip = zipar([
    { nome: '[Content_Types].xml', dados: cab + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>' },
    { nome: 'xl/workbook.xml', dados: cab + '<workbook ' + ns + '><sheets><sheet name="Primeira &amp; única" sheetId="1" r:id="rId9"/><sheet name="Outra" sheetId="2" r:id="rId8"/></sheets></workbook>' },
    { nome: 'xl/_rels/workbook.xml.rels', dados: cab + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId8" Type="x" Target="/xl/worksheets/b.xml"/><Relationship Id="rId9" Type="x" Target="worksheets/a.xml"/></Relationships>' },
    { nome: 'xl/sharedStrings.xml', dados: cab + '<sst ' + ns + ' count="2"><si><r><rPr><b/></rPr><t>Ol</t></r><r><t xml:space="preserve">á &lt;mundo&gt;</t></r></si><si/></sst>' },
    { nome: 'xl/styles.xml', dados: cab + '<styleSheet ' + ns + '><numFmts count="1"><numFmt numFmtId="170" formatCode="&quot;R$&quot; #,##0.00"/></numFmts><cellXfs count="4"><xf numFmtId="0"/><xf numFmtId="14" applyNumberFormat="1"/><xf numFmtId="170" applyNumberFormat="1"/><xf numFmtId="49" quotePrefix="1" applyNumberFormat="1"/></cellXfs></styleSheet>' },
    { nome: 'xl/worksheets/a.xml', dados: cab + '<worksheet ' + ns + '><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="inlineStr"><is><t>em linha</t></is></c></row><row r="3"><c r="A3" s="1"><v>46339</v></c><c r="B3" s="2"><v>1234.56</v></c><c r="C3" t="b"><v>1</v></c><c r="D3"><f>SUM(A3:B3)</f><v>47573.56</v></c><c r="E3" t="e"><v>#DIV/0!</v></c><c r="F3" t="s"><v>1</v></c><c r="G3" s="3" t="inlineStr"><is><t>=SOMA(A1)</t></is></c></row></sheetData></worksheet>' },
    { nome: 'xl/worksheets/b.xml', dados: cab + '<worksheet ' + ns + '><sheetData><row r="2"><c r="B2" t="str"><v>x</v></c></row></sheetData></worksheet>' },
  ]);
  const G = s.G;
  const salvo = s.gas.exec(() => G.FileService.porta().guardarArquivo({ nome: 'manual.xlsx', mimeType: MIME_XLSX, base64: zip.toString('base64'), pasta: 'exportacoes' })).id;
  const q = xlsx(s, salvo);
  assert.deepEqual(q.abas.map((a) => a.nome), ['Primeira & única', 'Outra'], 'as abas na ordem do workbook, cada uma pelo seu arquivo');
  const c = q.abas[0].celulas;
  const v = (l, k) => [c[l][k].valor, c[l][k].tipo];
  assert.deepEqual(v(0, 0), ['Olá <mundo>', 'texto'], 'texto rico: os trechos juntos, desescapados');
  assert.deepEqual(v(0, 1), [null, 'vazio'], 'o buraco B1');
  assert.deepEqual(v(0, 2), ['em linha', 'texto']);
  assert.deepEqual(c[1], [], 'a linha 2 que não veio');
  assert.deepEqual([c[2][0].valor, c[2][0].tipo, c[2][0].formato], [46339, 'numero', 'mm-dd-yy'], 'formato embutido 14 (data)');
  assert.deepEqual([c[2][1].valor, c[2][1].formato], [1234.56, '"R$" #,##0.00']);
  assert.deepEqual(v(2, 2), [true, 'logico']);
  assert.deepEqual([c[2][3].tipo, c[2][3].formula], ['formula', 'SUM(A3:B3)'], 'a fórmula é acusada');
  assert.deepEqual(v(2, 4), ['#DIV/0!', 'erro']);
  assert.deepEqual(v(2, 5), ['', 'texto'], 'a string compartilhada vazia');
  assert.deepEqual([c[2][6].valor, c[2][6].tipo, c[2][6].formato, c[2][6].prefixo], ['=SOMA(A1)', 'texto', '@', true], 'o apóstrofo guardado no estilo (quotePrefix): o texto neutralizado como o Excel e o Google o gravam');
  assert.deepEqual([c[0][0].prefixo, c[2][0].prefixo, c[0][1].prefixo], [false, false, false], 'sem quotePrefix, sem prefixo (nem no buraco)');
  assert.deepEqual(q.abas[1].celulas[1][1].valor, 'x');
});

test('o leitor de PDF (FileService.lerPdf → LeitorPdf.ler, usado no CT-16 nível 2 e no SP-07): a versão, a /MediaBox de cada página (herdada do nó /Pages) em pontos arredondados e o texto das páginas; o PDF da exportação lido de volta tem o relatório na ordem (TestRunner.divergenciasPdf); sem páginas, as /MediaBox soltas; o fluxo de objetos com o índice ilegível vira problema, não erro; sem %PDF, sem versão', () => {
  // Aceitação da Fase 5 (mudança de propósito): antes o leitor só achava as /MediaBox no arquivo cru ({versao, caixas, tamanho},
  // uma caixa por /MediaBox, a do nó /Pages também); agora abre as páginas e lê o texto (o CT-16 confere o conteúdo do PDF).
  const s = S.sistema();
  R.massaRelatorios(s);
  const r = exportar(s, 'inventario', {}, 'PDF');
  assert.equal(r.ok, true, JSON.stringify(r.error));
  const ler = (id) => S.js(s.gas.exec(() => s.G.FileService.porta().lerPdf(id)));
  const lido = ler(r.data.arquivo.id);
  assert.deepEqual([lido.versao, lido.caixas, lido.tamanho, lido.paginas.length, lido.legivel, lido.sem_fonte, lido.sem_mapa, lido.problemas], ['1.4', [{ largura: 842, altura: 595 }], r.data.arquivo.tamanho_bytes, 1, true, 0, 0, []], 'o PDF da exportação: A4 deitado, com texto');
  const obtido = R.obter(s, 'inventario', {}, 1, 1000);
  assert.deepEqual(S.js(s.G.TestRunner.divergenciasPdf(lido, obtido, r.data.relatorio)), [], 'o texto do PDF é o de relatorio.obter, na ordem');
  const mexido = Object.assign({}, lido, { texto: lido.texto.replace(obtido.linhas[0].valores[obtido.colunas[0].id], '???') });
  assert.equal(s.G.TestRunner.divergenciasPdf(mexido, obtido, r.data.relatorio).length, 1, 'uma célula trocada no PDF aparece');
  const guardar = (nome, texto) => s.gas.exec(() => s.G.FileService.porta().guardarArquivo({ nome, mimeType: 'application/pdf', base64: Buffer.from(texto, 'latin1').toString('base64'), pasta: 'testes' })).id;
  const duas = '%PDF-1.7\n%\xe2\xe3\xcf\xd3\n1 0 obj << /Type /Pages /MediaBox [ 0 0 841.89 595.28 ] >> endobj\n2 0 obj << /Type /Page /Parent 1 0 R /MediaBox [-10 -10 585 832] >> endobj\n%%EOF\n';
  const l2 = ler(guardar('manual.pdf', duas));
  assert.deepEqual([l2.versao, l2.caixas, l2.tamanho, l2.legivel], ['1.7', [{ largura: 595, altura: 842 }], Buffer.byteLength(duas, 'latin1'), false], 'a caixa da própria página (a do nó das páginas é herdada só por quem não tem)');
  const herdada = '%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 /MediaBox [0 0 841.89 595.28] >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n';
  assert.deepEqual(ler(guardar('herdada.pdf', herdada)).caixas, [{ largura: 842, altura: 595 }], 'a caixa herdada do nó /Pages');
  const comprimido = '%PDF-1.5\n1 0 obj << /Type /ObjStm /Filter /FlateDecode /N 3 >> stream\nx\x9c\x03\x00\nendstream endobj\n%%EOF\n';
  const l3 = ler(guardar('comprimido.pdf', comprimido));
  assert.deepEqual([l3.caixas, l3.paginas, l3.legivel], [[], [], false], 'nada legível: nenhuma caixa nem página (o CT-16 fica PENDENTE e o SP-07 em ALERTA)');
  assert.match(l3.problemas.join(' | '), /objeto 1: fluxo de objetos com o índice ilegível/);
  const t = ler(guardar('texto.pdf', 'olá'));
  assert.deepEqual([t.versao, t.caixas, t.paginas, t.legivel, t.tamanho], [null, [], [], false, 3]);
});

// ------------------------------------------------------------------ o saneamento: a mesma regra do CSV ----
test('o saneamento do XLSX é a regra do CSV do aparelho (Exportar.celula): texto que começa com = + - @ tabulação ou retorno e não é número ganha o apóstrofo; número em pt-BR não', () => {
  const s = S.sistema();
  const c = cliente(s);
  const G = s.G;
  const casos = ['=SOMA(A1)', '+5', '-5', '-5,3', '1.234,5', '-1.234,56', '-12.34', '-abc', '@x', '\tx', '\rx', 'ok', '0012', '-', '+', '=', '- 5', '', ' =x', 'a=b', '-0', '+5,0', '-1.23', '-1.234'];
  // Sementes de texto aleatório com os caracteres que importam (determinístico).
  let semente = 12345;
  const aleatorio = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
  const alfabeto = ['=', '+', '-', '@', '\t', '1', '2', '.', ',', 'a', ' ', '0'];
  for (let i = 0; i < 2000; i++) casos.push(Array.from({ length: 1 + Math.floor(aleatorio() * 6) }, () => alfabeto[Math.floor(aleatorio() * alfabeto.length)]).join(''));
  // A célula do CSV ainda vai entre aspas quando tem ; " ou quebra de linha (o retorno do começo, por exemplo): tiradas aqui.
  const semAspas = (t) => (/^".*"$/s.test(t) ? t.slice(1, -1).replace(/""/g, '"') : t);
  const diferentes = casos.filter((t) => G.ReportExport.neutralizar(t) !== semAspas(c.Exportar.celula(t)) || R.neutralizado(t) !== G.ReportExport.neutralizar(t));
  assert.deepEqual(diferentes.slice(0, 10), [], 'servidor, aparelho e oráculo dão o mesmo texto');
  assert.equal(G.ReportExport.neutralizar('=SOMA(A1)'), "'=SOMA(A1)");
  assert.equal(G.ReportExport.neutralizar('-1.234,56'), '-1.234,56');
  assert.equal(G.ReportExport.neutralizar('-12.34'), "'-12.34", 'número em inglês é texto perigoso');
});
