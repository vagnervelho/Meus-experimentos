'use strict';
/**
 * Aceitação da Fase 5 (c), nível 1: exportação × tela nos 17 relatórios do catálogo (CONTRATOS, seções 74 e 78). Na massa
 * conhecida dos relatórios (tests/apoio-relatorios-10a17.js, massa1017: todos os 17 com linhas), para cada relatório, com TODAS
 * as linhas de relatorio.obter:
 *  - o CSV que o aparelho monta (TelaRelatorios.csv, no vm) = relatorio.obter (oráculo do CSV);
 *  - o XLSX gravado no Drive falso, lido de volta (FileService.lerXlsx) = relatorio.obter célula por célula, com o tipo do catálogo;
 *  - o PDF gravado: paisagem, o HTML convertido como a tela o escreve e o TEXTO das páginas comprimidas lido de volta (LeitorPdf,
 *    pela regra do CT-16 nível 2: TestRunner.divergenciasPdf) na ordem.
 * E cada oráculo acusa uma célula trocada em cada um dos 17 (a comparação não é vazia). O lado do navegador (a prévia da tela ×
 * relatorio.obter e o PDF de verdade do Chromium) está em tests/ui/fase5.exportacao.tela.test.js.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const R = require('./apoio-relatorios');
const { cliente } = require('./apoio-telas');
const { massa1017 } = require('./apoio-relatorios-10a17');

let base_ = null;
function base() {
  if (!base_) { const s = S.sistema(); base_ = { s, m: massa1017(s), c: null }; base_.c = cliente(s); }
  return base_;
}
const filtrosDe = (m, id) => (id === 'historico' ? { animal_id: m.id['101'] } : {});

/** Troca a primeira célula com valor da primeira linha por um valor que não aparece em lugar nenhum (o oráculo tem de acusar). */
function trocada(primeira, linhas) {
  const l = linhas[0];
  const c = primeira.colunas.find((x) => l.valores[x.id] !== null && l.valores[x.id] !== undefined && l.valores[x.id] !== '');
  const novo = c.tipo === 'data' ? '1999-12-31' : typeof l.valores[c.id] === 'number' ? 987654321 : 'ZZZ trocado';
  const copia = linhas.map((x, k) => (k ? x : Object.assign({}, x, { valores: Object.assign({}, x.valores, { [c.id]: novo }) })));
  return { linhas: copia, coluna: c.rotulo };
}

test('os 17 relatórios na massa conhecida: cada um com linhas; o CSV do aparelho, o XLSX e o PDF gravados (o HTML convertido e o texto lido de volta das páginas) = relatorio.obter, linha a linha e total a total', () => {
  const { s, m, c } = base();
  const cat = R.catalogo(s);
  assert.deepEqual(cat.relatorios.map((r) => r.numero), Array.from({ length: 17 }, (_, k) => k + 1), 'os 17 do catálogo, na ordem');
  const linhas = {};
  cat.relatorios.forEach((def) => {
    const filtros = filtrosDe(m, def.id);
    const t = R.todasAsPaginas(s, def.id, filtros, cat.tamanho.maximo);
    assert.ok(t.primeira.n_linhas > 0 && t.linhas.length === t.primeira.n_linhas, def.numero + '. ' + def.titulo + ': com linhas (nada a comparar é comparação vazia)');
    assert.deepEqual(R.oraculoCsv(R.csvDoCliente(c, t.primeira, t.linhas), t.primeira, t.linhas), [], def.id + ': CSV do aparelho × relatorio.obter');
    assert.deepEqual(R.oraculoExportacao(s, def.id, filtros, t.primeira, t.linhas), [], def.id + ': XLSX e PDF × relatorio.obter');
    linhas[def.id] = t.primeira.n_linhas;
  });
  assert.equal(Object.keys(linhas).length, 17);
  assert.ok(Object.values(linhas).reduce((a, b) => a + b, 0) >= 100, 'linhas conferidas: ' + JSON.stringify(linhas));
});

test('em cada um dos 17, uma célula trocada em relatorio.obter aparece no CSV, no XLSX, no HTML do PDF e no texto lido do PDF (o oráculo não aceita qualquer coisa)', () => {
  const { s, m, c } = base();
  const cat = R.catalogo(s);
  cat.relatorios.forEach((def) => {
    const filtros = filtrosDe(m, def.id);
    const t = R.todasAsPaginas(s, def.id, filtros, cat.tamanho.maximo);
    const x = trocada(t.primeira, t.linhas);
    const csv = R.oraculoCsv(R.csvDoCliente(c, t.primeira, t.linhas), t.primeira, x.linhas);
    assert.ok(csv.some((p) => p.indexOf('linha 1, coluna ' + x.coluna) === 0), def.id + ' CSV: ' + JSON.stringify(csv));
    const exp = R.oraculoExportacao(s, def.id, filtros, t.primeira, x.linhas);
    assert.ok(exp.some((p) => /^XLSX: /.test(p)), def.id + ' XLSX: ' + JSON.stringify(exp));
    assert.ok(exp.some((p) => /^PDF: linha 1, coluna /.test(p)), def.id + ' PDF (HTML): ' + JSON.stringify(exp));
    assert.ok(exp.some((p) => /^PDF: texto lido: o PDF não tem /.test(p)), def.id + ' PDF (texto lido): ' + JSON.stringify(exp));
  });
});
