/**
 * LeitorPdf (aceitação da Fase 5): o leitor puro de PDF que o CT-16 nível 2 usa para conferir o TEXTO do PDF exportado com
 * relatorio.obter (CONTRATOS, seções 74 e 78). Sem biblioteca: o inflate (RFC 1950/1951) conferido com o zlib do Node em
 * todos os tipos de bloco; os objetos soltos e os de fluxo de objetos (/ObjStm); a árvore /Pages na ordem; a /MediaBox
 * herdada; o texto pelos operadores Tj, TJ, ' e " com a fonte do Tf (mapa ToUnicode com bfchar e bfrange; fonte simples
 * em WinAnsi; Type0 sem mapa contada em sem_fonte); os formulários desenhados com Do; e a conferência na ordem
 * (faltaNaOrdem). O PDF de verdade do Chromium (Skia) está no teste de navegador (tests/ui/fase5.relatorios.pdf.test.js).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const zlib = require('node:zlib');
const { createGas } = require('./harness');

const gas = createGas({ files: ['LeitorPdf.js'] });
const L = gas.G.LeitorPdf;
const js = (x) => JSON.parse(JSON.stringify(x));

/** Um PDF montado à mão: objs [[num, dicionário, fluxo?]]; o fluxo vai com /Length certo (comprimido se `z`). */
function pdf(objs, raiz) {
  let t = '%PDF-1.6\n%\xe2\xe3\xcf\xd3\n';
  objs.forEach(([n, dic, fluxo, z]) => {
    if (fluxo === undefined) { t += n + ' 0 obj\n' + dic + '\nendobj\n'; return; }
    const bytes = z ? zlib.deflateSync(Buffer.from(fluxo, 'latin1')).toString('latin1') : fluxo;
    t += n + ' 0 obj\n<< ' + dic + (z ? ' /Filter /FlateDecode' : '') + ' /Length ' + bytes.length + ' >>\nstream\n' + bytes + '\nendstream\nendobj\n';
  });
  return t + 'trailer\n<< /Root ' + raiz + ' 0 R >>\n%%EOF\n';
}
/** Um mapa ToUnicode com os pares dados (bfchar) e uma faixa (bfrange). */
function cmap(pares, faixa) {
  const hex4 = (n) => n.toString(16).toUpperCase().padStart(4, '0');
  return '/CIDInit /ProcSet findresource begin 12 dict begin begincmap\n1 begincodespacerange <0000> <FFFF> endcodespacerange\n' +
    pares.length + ' beginbfchar\n' + pares.map(([c, u]) => '<' + hex4(c) + '> <' + hex4(u.codePointAt(0)) + '>').join('\n') + '\nendbfchar\n' +
    (faixa ? '1 beginbfrange\n<' + hex4(faixa[0]) + '> <' + hex4(faixa[1]) + '> <' + hex4(faixa[2]) + '>\nendbfrange\n' : '') +
    'endcmap CMapName currentdict /CMap defineresource pop end end';
}
const hex = (codigos) => '<' + codigos.map((c) => c.toString(16).padStart(4, '0')).join('') + '>';

test('inflar: o mesmo que o zlib do Node em 400 fluxos (blocos guardados, Huffman fixo e dinâmico, RLE, só Huffman, níveis 0 a 9, vazios e de 70 KB) e no deflate cru; o fluxo truncado ou corrompido dá "PDF ilegível", nunca lixo calado', () => {
  // inflar recebe e devolve os bytes como números (0 a 255): o FlateDecode do PDF é sempre zlib; o deflate cru também abre,
  // menos o que por acaso começa com um cabeçalho zlib válido (os dois primeiros bytes; ambíguo por definição, fica de fora).
  let semente = 20261209;
  const sorte = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
  const estrategias = [zlib.constants.Z_DEFAULT_STRATEGY, zlib.constants.Z_FIXED, zlib.constants.Z_HUFFMAN_ONLY, zlib.constants.Z_RLE, zlib.constants.Z_FILTERED];
  const pareceZlib = (b) => b.length >= 2 && (b[0] & 0x0f) === 8 && ((b[0] << 8) | b[1]) % 31 === 0;
  const tipos = new Set();
  let conferidos = 0;
  for (let i = 0; i < 400; i++) {
    const tam = i % 50 === 0 ? 70000 : Math.floor(sorte() * (i % 7 === 0 ? 5000 : 300));
    const alfabeto = 1 + Math.floor(sorte() * (i % 3 === 0 ? 255 : 12));
    const buf = Buffer.alloc(tam);
    for (let k = 0; k < tam; k++) buf[k] = sorte() < 0.3 && k > 4 ? buf[k - 1 - Math.floor(sorte() * 4)] : Math.floor(sorte() * alfabeto);
    const z = zlib.deflateSync(buf, { level: i % 10, strategy: estrategias[i % estrategias.length] });
    tipos.add((z[2] >> 1) & 3);
    assert.ok(Buffer.from(L.inflar(Array.from(z))).equals(buf), 'zlib ' + i + ' (' + tam + ' bytes)');
    conferidos++;
    const cru = zlib.deflateRawSync(buf, { level: (i + 3) % 10 });
    if (!pareceZlib(cru)) { assert.ok(Buffer.from(L.inflar(Array.from(cru))).equals(buf), 'deflate cru ' + i); conferidos++; }
  }
  assert.ok(conferidos >= 750, conferidos + ' fluxos conferidos');
  assert.deepEqual([...tipos].sort(), [0, 1, 2], 'o primeiro bloco guardado, fixo e dinâmico');
  const z = Array.from(zlib.deflateSync(Buffer.from('Inventário do rebanho '.repeat(40), 'latin1')));
  assert.throws(() => L.inflar(z.slice(0, 12)), /PDF ilegível: o fluxo comprimido terminou no meio/);
  assert.throws(() => L.inflar([0x78, 0x9c, 0x07]), /PDF ilegível: tipo de bloco inválido/);
  assert.throws(() => L.inflar([0x78, 0x9c, 0x01, 0x05, 0x00, 0x00, 0x00, 0x41]), /PDF ilegível: bloco sem compressão inválido/);
  assert.throws(() => L.inflar([0x78, 0xbb, 0x00]), /PDF ilegível: fluxo zlib com dicionário/);
});

test('ler: a árvore /Pages na ordem dos /Kids (não na do número do objeto), a /MediaBox herdada do nó, o texto de Tj, TJ (o recuo grande vira espaço, o pequeno não), \' e " em fonte simples WinAnsi com escapes e octal', () => {
  const conteudo1 = 'BT /F1 9 Tf 20 560 Td (Invent\\341rio \\(1\\)) Tj ET\nBT /F1 9 Tf 20 540 Td [(Cabe) 120 (\\347as) -400 (304)] TJ ET\nBT /F1 9 Tf 20 520 Td (linha a) Tj (linha b) \' 2 1 (linha c) " ET';
  const conteudo2 = 'BT /F1 9 Tf 20 560 Td (Segunda p\\341gina) Tj ET';
  const t = pdf([
    [1, '<< /Type /Catalog /Pages 2 0 R >>'],
    [2, '<< /Type /Pages /Kids [ 9 0 R 4 0 R ] /Count 2 /MediaBox [0 0 841.89 595.28] /Resources << /Font << /F1 3 0 R >> >> >>'],
    [3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'],
    [4, '<< /Type /Page /Parent 2 0 R /Contents 5 0 R /MediaBox [0 0 595.28 841.89] >>'],
    [5, '', conteudo2, true],
    [9, '<< /Type /Page /Parent 2 0 R /Contents [ 10 0 R ] >>'],
    [10, '', conteudo1, false],
  ], 1);
  const r = js(L.ler(t));
  assert.deepEqual([r.versao, r.caixas, r.paginas.length, r.legivel, r.sem_fonte, r.sem_mapa, r.problemas], ['1.6', [{ largura: 842, altura: 595 }, { largura: 595, altura: 842 }], 2, true, 0, 0, []]);
  assert.equal(r.paginas[0].texto, 'Inventário (1) Cabeças 304 linha a linha b linha c');
  assert.equal(r.paginas[1].texto, 'Segunda página');
  assert.equal(r.texto, r.paginas[0].texto + '\n' + r.paginas[1].texto);
});

test('ler: os objetos dentro de um fluxo de objetos (/ObjStm comprimido, como o Chromium grava), o /Length por referência, a fonte Type0 com ToUnicode (bfchar e bfrange) e o formulário desenhado com Do; Type0 sem mapa conta em sem_fonte e código fora do mapa em sem_mapa', () => {
  // Códigos da fonte: 1 = "R", 2 = "$", 3..12 = "0".."9" (bfrange), 13 = espaço, 14 = "ç".
  const mapa = cmap([[1, 'R'], [2, '$'], [13, ' '], [14, 'ç']], [3, 12, 0x30]);
  const pagina = '<< /Type /Page /Parent 2 0 R /Contents 7 0 R /Resources << /Font << /F1 5 0 R /F2 8 0 R >> /XObject << /Fm0 6 0 R >> >> >>';
  const fonte = '<< /Type /Font /Subtype /Type0 /BaseFont /Arimo /Encoding /Identity-H /ToUnicode 11 0 R >>';
  const semMapa = '<< /Type /Font /Subtype /Type0 /BaseFont /Outra /Encoding /Identity-H >>';
  const corpo = [pagina, fonte, semMapa];
  const nums = [3, 5, 8];
  let pos = 0;
  const offs = corpo.map((c) => { const o = pos; pos += c.length + 1; return o; });
  const cab = nums.map((n, k) => n + ' ' + offs[k]).join(' ') + ' ';
  const objstm = cab + corpo.join(' ');
  const conteudo = 'BT /F1 9 Tf 10 10 Td ' + hex([1, 2, 13, 4, 3, 4, 5]) + ' Tj ET /Fm0 Do BT /F2 9 Tf ' + hex([1, 2]) + ' Tj /F1 9 Tf ' + hex([1, 99]) + ' Tj ET';
  const form = 'BT /F1 9 Tf 10 30 Td ' + hex([14, 3]) + ' Tj ET';
  const t = pdf([
    [1, '<< /Type /Catalog /Pages 2 0 R >>'],
    [2, '<< /Type /Pages /Kids [3 0 R] /Count 1 /MediaBox [0 0 842 595] >>'],
    [4, '/Type /ObjStm /N 3 /First ' + cab.length, objstm, true],
    [6, '<< /Type /XObject /Subtype /Form /BBox [0 0 100 100] /Resources << /Font << /F1 5 0 R >> >> /Length 12 0 R >>\nstream\n' + form + '\nendstream'],
    [12, String(form.length)],
    [7, '', conteudo, true],
    [11, '', mapa, true],
  ], 1);
  const r = js(L.ler(t));
  assert.deepEqual(r.problemas, []);
  assert.equal(r.paginas.length, 1);
  assert.equal(r.paginas[0].texto.replace(/\s+/g, ' ').trim(), 'R$ 1012 ç0 R', 'a página, o formulário no lugar do Do; F2 sem mapa e o código 99 fora do mapa ficam de fora (e contados)');
  assert.deepEqual([r.sem_fonte, r.sem_mapa], [1, 1]);
});

test('ler: PDF sem páginas legíveis cai nas /MediaBox soltas; texto qualquer não é PDF; o índice ilegível do /ObjStm é problema, não erro', () => {
  const solta = '%PDF-1.4\n1 0 obj << /Type /Pages /MediaBox [0 0 595 842] >> endobj\n%%EOF';
  assert.deepEqual(js(L.ler(solta)).caixas, [{ largura: 595, altura: 842 }]);
  const r = js(L.ler('qualquer coisa'));
  assert.deepEqual([r.versao, r.paginas, r.caixas, r.legivel], [null, [], [], false]);
  const ruim = '%PDF-1.5\n1 0 obj << /Type /ObjStm /N 2 /First 4 >> stream\n1 x\nendstream endobj\n%%EOF';
  assert.match(js(L.ler(ruim)).problemas.join(' '), /objeto 1: fluxo de objetos com o índice ilegível/);
});

test('faltaNaOrdem: acha os trechos na ordem sem olhar espaços (o PDF quebra a linha da célula), aceita texto entre eles e aponta o primeiro que falta depois do anterior', () => {
  const pdfTexto = 'Inventário do rebanho  Filtros: todos\nDados de 09/12/2026  Brinco Sexo 1001 Fêmea 1002 Ma cho Totais Cabeças 2';
  assert.equal(L.faltaNaOrdem(pdfTexto, ['Inventário do rebanho', 'Brinco', '1001', 'Fêmea', '1002', 'Macho', 'Totais', '2']), null);
  assert.deepEqual(js(L.faltaNaOrdem(pdfTexto, ['Brinco', '1002', '1001'])), { indice: 2, esperado: '1001', depois_de: '1002' }, 'fora de ordem');
  assert.deepEqual(js(L.faltaNaOrdem(pdfTexto, ['Totais', 'Cabeças', '3'])), { indice: 2, esperado: '3', depois_de: 'Cabeças' });
  assert.equal(L.faltaNaOrdem('', []), null);
  assert.equal(L.faltaNaOrdem('abc', ['', '  ', 'b']), null, 'trecho vazio (a célula "" do texto) não conta');
});
