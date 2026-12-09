/**
 * ERP Pecuário — LeitorPdf (Fase 5, aceitação; CONTRATOS, seção 78): lê de volta o PDF que a exportação gravou (12, F-38), para o
 * teste de aceitação conferir o CONTEÚDO do arquivo com relatorio.obter (09, CT-16, nível 2) e o diagnóstico a orientação (SP-07).
 *
 * O conversor do Apps Script grava as páginas comprimidas (FlateDecode), às vezes dentro de fluxos de objetos, com as fontes
 * subconjunto (Type0/Identity-H) que só se leem pelo mapa ToUnicode. Aqui: o inflate (RFC 1950/1951) em JavaScript puro, os
 * objetos (os soltos e os dos fluxos de objetos), as páginas na ordem da árvore /Pages (a /MediaBox herdada), as fontes de cada
 * página (ToUnicode; sem ele, a fonte simples em WinAnsi) e o texto dos operadores Tj, TJ, ' e " de cada fluxo de conteúdo (e
 * dos formulários /XObject que ele desenha), na ordem em que o PDF os desenha.
 *
 * Não interpreta o layout: o texto de cada página é a sequência dos trechos desenhados, separados por espaço quando o PDF muda
 * de posição. O que não se lê vira dado (`sem_fonte`: trechos numa fonte sem mapa; `problemas`: o objeto que não abriu), nunca
 * some calado. Puro: sem globais do Apps Script (os bytes chegam como texto Latin-1, um caractere por byte).
 */
var LeitorPdf = (function () {
  // ------------------------------------------------------------------ inflate (RFC 1950 e 1951) ----
  var LBITS = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  var LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  var DBITS = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  var DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  var ORDEM_CL = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

  function erro_(mensagem) {
    return new Error('PDF ilegível: ' + mensagem);
  }
  function zeros_(n) {
    var a = new Array(n);
    for (var k = 0; k < n; k++) a[k] = 0;
    return a;
  }
  /** A árvore de Huffman canônica dos comprimentos `lens[off..off+n)`: {t: quantos códigos de cada comprimento, s: os símbolos}. */
  function arvore_(lens, off, n) {
    var a = { t: zeros_(16), s: zeros_(Math.max(n, 1)) };
    var k;
    for (k = 0; k < n; k++) a.t[lens[off + k]]++;
    a.t[0] = 0;
    var inicio = [];
    var soma = 0;
    for (k = 0; k < 16; k++) { inicio[k] = soma; soma += a.t[k]; }
    for (k = 0; k < n; k++) if (lens[off + k]) a.s[inicio[lens[off + k]]++] = k;
    return a;
  }
  function fixas_() {
    var l = zeros_(288);
    var k;
    for (k = 0; k < 144; k++) l[k] = 8;
    for (k = 144; k < 256; k++) l[k] = 9;
    for (k = 256; k < 280; k++) l[k] = 7;
    for (k = 280; k < 288; k++) l[k] = 8;
    var d = zeros_(30);
    for (k = 0; k < 30; k++) d[k] = 5;
    return [arvore_(l, 0, 288), arvore_(d, 0, 30)];
  }
  /**
   * Descomprime um fluxo zlib (RFC 1950; sem o cabeçalho zlib, o deflate cru da RFC 1951). src: os bytes (números de 0 a 255).
   * → os bytes descomprimidos. Fluxo truncado ou inválido lança "PDF ilegível".
   */
  function inflar(src) {
    var pos = 0;
    if (src.length >= 2 && (src[0] & 0x0f) === 8 && ((src[0] << 8) | src[1]) % 31 === 0) {
      if (src[1] & 0x20) throw erro_('fluxo zlib com dicionário');
      pos = 2;
    }
    var d = { i: pos, tag: 0, bits: 0 };
    var out = [];
    function bit() {
      if (!d.bits) {
        if (d.i >= src.length) throw erro_('o fluxo comprimido terminou no meio');
        d.tag = src[d.i++];
        d.bits = 8;
      }
      d.bits--;
      var b = d.tag & 1;
      d.tag >>>= 1;
      return b;
    }
    function ler(n, base) {
      var v = 0;
      for (var k = 0; k < n; k++) v |= bit() << k;
      return v + base;
    }
    function simbolo(a) {
      var soma = 0;
      var cur = 0;
      var len = 0;
      do {
        cur = 2 * cur + bit();
        if (++len > 15) throw erro_('código de Huffman inválido');
        soma += a.t[len];
        cur -= a.t[len];
      } while (cur >= 0);
      return a.s[soma + cur];
    }
    function dinamicas() {
      var hlit = ler(5, 257);
      var hdist = ler(5, 1);
      var hclen = ler(4, 4);
      var lens = zeros_(19);
      var k;
      for (k = 0; k < hclen; k++) lens[ORDEM_CL[k]] = ler(3, 0);
      var cl = arvore_(lens, 0, 19);
      var todos = zeros_(hlit + hdist);
      for (var n = 0; n < hlit + hdist;) {
        var s = simbolo(cl);
        var rep = 0;
        var val = 0;
        if (s < 16) { todos[n++] = s; continue; }
        if (s === 16) {
          if (!n) throw erro_('repetição sem comprimento anterior');
          val = todos[n - 1];
          rep = ler(2, 3);
        } else rep = s === 17 ? ler(3, 3) : ler(7, 11);
        if (n + rep > hlit + hdist) throw erro_('comprimentos de mais');
        while (rep--) todos[n++] = val;
      }
      return [arvore_(todos, 0, hlit), arvore_(todos, hlit, hdist)];
    }
    var ultimo = false;
    while (!ultimo) {
      ultimo = bit() === 1;
      var tipo = ler(2, 0);
      if (tipo === 0) {
        d.bits = 0;
        if (d.i + 4 > src.length) throw erro_('bloco sem compressão truncado');
        var len = src[d.i] | (src[d.i + 1] << 8);
        var nlen = src[d.i + 2] | (src[d.i + 3] << 8);
        if (len !== (~nlen & 0xffff)) throw erro_('bloco sem compressão inválido');
        d.i += 4;
        if (d.i + len > src.length) throw erro_('bloco sem compressão truncado');
        for (var k = 0; k < len; k++) out.push(src[d.i++]);
        continue;
      }
      if (tipo === 3) throw erro_('tipo de bloco inválido');
      var arv = tipo === 1 ? fixas_() : dinamicas();
      for (;;) {
        var s = simbolo(arv[0]);
        if (s === 256) break;
        if (s < 256) { out.push(s); continue; }
        s -= 257;
        if (s >= 29) throw erro_('comprimento inválido');
        var comp = ler(LBITS[s], LBASE[s]);
        var ds = simbolo(arv[1]);
        if (ds >= 30) throw erro_('distância inválida');
        var de = out.length - ler(DBITS[ds], DBASE[ds]);
        if (de < 0) throw erro_('distância antes do começo');
        for (var j = 0; j < comp; j++) out.push(out[de + j]);
      }
    }
    return out;
  }
  function bytes_(texto) {
    var b = new Array(texto.length);
    for (var k = 0; k < texto.length; k++) b[k] = texto.charCodeAt(k) & 255;
    return b;
  }
  function latin1_(b) {
    var partes = [];
    for (var k = 0; k < b.length; k += 8192) partes.push(String.fromCharCode.apply(null, b.slice(k, k + 8192)));
    return partes.join('');
  }

  // ------------------------------------------------------------------ objetos ----
  var RE_REF = /^\s*(\d+)\s+\d+\s+R/;
  /** O número do objeto de uma referência "12 0 R" (ou null). */
  function ref_(v) {
    var m = RE_REF.exec(v || '');
    return m ? Number(m[1]) : null;
  }
  /** O valor bruto da chave `/chave` num dicionário (a primeira ocorrência): número, nome, referência, << >> ou [ ] balanceados. */
  function valor_(dic, chave) {
    var re = new RegExp('/' + chave + '(?![A-Za-z0-9#._-])\\s*');
    var m = re.exec(dic || '');
    if (!m) return null;
    var i = m.index + m[0].length;
    var c = dic.charAt(i);
    if (c === '<' && dic.charAt(i + 1) === '<') return balanceado_(dic, i, '<<', '>>');
    if (c === '[') return balanceado_(dic, i, '[', ']');
    var r = /^(\d+\s+\d+\s+R|\/[^\s\/<>\[\]()]*|[-+]?[\d.]+|\((?:\\.|[^\\)])*\)|<[0-9A-Fa-f\s]*>|true|false|null)/.exec(dic.slice(i, i + 200));
    return r ? r[1] : null;
  }
  function balanceado_(s, i, abre, fecha) {
    var nivel = 0;
    for (var k = i; k < s.length; k++) {
      if (s.substr(k, abre.length) === abre) { nivel++; k += abre.length - 1; } else if (s.substr(k, fecha.length) === fecha) {
        nivel--;
        k += fecha.length - 1;
        if (!nivel) return s.slice(i, k + 1);
      } else if (s.charAt(k) === '(') {
        // String literal dentro do dicionário: pula até o ")" que fecha (com os escapes).
        for (var p = 1, j = k + 1; j < s.length && p; j++) {
          if (s.charAt(j) === '\\') j++;
          else if (s.charAt(j) === '(') p++;
          else if (s.charAt(j) === ')') p--;
          k = j;
        }
      }
    }
    return s.slice(i);
  }
  /**
   * Os objetos do arquivo (texto Latin-1): {num: {dic, bruto (os bytes do fluxo, ainda comprimidos) | null}}; depois, os
   * objetos guardados nos fluxos de objetos (/Type /ObjStm). problemas: o que não abriu.
   */
  function objetos_(texto, problemas) {
    var objs = {};
    var re = /(\d+)\s+(\d+)\s+obj\b/g;
    var m;
    while ((m = re.exec(texto))) {
      var num = Number(m[1]);
      var ini = re.lastIndex;
      var iStream = texto.indexOf('stream', ini);
      var iFim = texto.indexOf('endobj', ini);
      if (iFim < 0) break;
      if (iStream >= 0 && iStream < iFim) {
        var dic = texto.slice(ini, iStream);
        var dados = iStream + 6;
        if (texto.charAt(dados) === '\r') dados++;
        if (texto.charAt(dados) === '\n') dados++;
        var compr = comprimento_(dic, texto);
        var fimDados = -1;
        if (compr !== null) {
          var depois = /\s*endstream/y;
          depois.lastIndex = dados + compr;
          if (depois.test(texto)) fimDados = dados + compr;
        }
        if (fimDados < 0) fimDados = texto.indexOf('endstream', dados);
        if (fimDados < 0) { problemas.push('objeto ' + num + ': fluxo sem endstream'); break; }
        objs[num] = { dic: dic, bruto: texto.slice(dados, fimDados) };
        iFim = texto.indexOf('endobj', fimDados);
        if (iFim < 0) break;
      } else {
        objs[num] = { dic: texto.slice(ini, iFim), bruto: null };
      }
      re.lastIndex = iFim + 6;
    }
    Object.keys(objs).forEach(function (n) {
      var o = objs[n];
      if (!o.bruto || !/\/Type\s*\/ObjStm\b/.test(o.dic)) return;
      var t = fluxo_(o, problemas, n);
      if (t === null) return;
      var primeiro = Number(valor_(o.dic, 'First'));
      var qtos = Number(valor_(o.dic, 'N'));
      var cab = primeiro > 0 ? t.slice(0, primeiro).trim().split(/\s+/).map(Number) : [];
      var indiceBom = qtos >= 0 && qtos % 1 === 0 && cab.length >= 2 * qtos && cab.slice(0, 2 * qtos).every(function (x) { return x >= 0 && x % 1 === 0; });
      if (!indiceBom) { problemas.push('objeto ' + n + ': fluxo de objetos com o índice ilegível'); return; }
      for (var k = 0; k < qtos; k++) {
        var numero = cab[2 * k];
        var de = primeiro + cab[2 * k + 1];
        var ate = k + 1 < qtos ? primeiro + cab[2 * k + 3] : t.length;
        if (!objs[numero]) objs[numero] = { dic: t.slice(de, ate), bruto: null };
      }
    });
    return objs;
  }
  /** O /Length do fluxo: direto ("/Length 123") ou por referência ("/Length 7 0 R", o objeto que só tem o número). */
  function comprimento_(dic, texto) {
    var v = valor_(dic, 'Length');
    if (v === null) return null;
    var r = ref_(v);
    if (r === null) return /^\d+$/.test(v) ? Number(v) : null;
    var m = new RegExp('(?:^|[^0-9])' + r + '\\s+\\d+\\s+obj\\s*(\\d+)\\s*endobj').exec(texto);
    return m ? Number(m[1]) : null;
  }
  /** O conteúdo de um fluxo, descomprimido (FlateDecode) ou como está (sem filtro), em Latin-1; outro filtro → null. */
  function fluxo_(o, problemas, num) {
    if (o.texto !== undefined) return o.texto;
    var filtro = valor_(o.dic, 'Filter');
    o.texto = null;
    if (!filtro) o.texto = o.bruto;
    else if (/^\[?\s*\/FlateDecode\s*\]?$/.test(filtro)) {
      try {
        o.texto = latin1_(inflar(bytes_(o.bruto)));
      } catch (e) {
        problemas.push('objeto ' + num + ': ' + e.message);
      }
    }
    return o.texto;
  }

  // ------------------------------------------------------------------ fontes ----
  /** UTF-16BE em hexadecimal → texto. */
  function utf16_(hex) {
    var h = hex.length % 4 ? ('0000' + hex).slice(-Math.ceil(hex.length / 4) * 4) : hex;
    var u = [];
    for (var k = 0; k < h.length; k += 4) u.push(parseInt(h.substr(k, 4), 16));
    return String.fromCharCode.apply(null, u);
  }
  /** O mapa ToUnicode (CMap): {bytes (o tamanho do código: 1 ou 2), mapa: {código: texto}}. */
  function cmap_(t) {
    var mapa = {};
    var cs = /begincodespacerange\s*<([0-9A-Fa-f]+)>/.exec(t);
    var bytes = cs ? Math.max(1, Math.ceil(cs[1].length / 2)) : 2;
    var m;
    var p;
    var rc = /beginbfchar([\s\S]*?)endbfchar/g;
    while ((m = rc.exec(t))) {
      var r1 = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]*)>/g;
      while ((p = r1.exec(m[1]))) mapa[parseInt(p[1], 16)] = utf16_(p[2]);
    }
    var rr = /beginbfrange([\s\S]*?)endbfrange/g;
    while ((m = rr.exec(t))) {
      var r2 = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(<[0-9A-Fa-f]*>|\[[^\]]*\])/g;
      while ((p = r2.exec(m[1]))) {
        var lo = parseInt(p[1], 16);
        var hi = parseInt(p[2], 16);
        if (hi < lo || hi - lo > 65535) continue;
        if (p[3].charAt(0) === '[') {
          (p[3].match(/<[0-9A-Fa-f]*>/g) || []).forEach(function (x, k) { mapa[lo + k] = utf16_(x.slice(1, -1)); });
        } else {
          var base = utf16_(p[3].slice(1, -1));
          for (var c = lo; c <= hi; c++) mapa[c] = base.slice(0, -1) + String.fromCharCode(base.charCodeAt(base.length - 1) + (c - lo));
        }
      }
    }
    return { bytes: bytes, mapa: mapa };
  }
  /** WinAnsiEncoding de 0x80 a 0x9F (o resto é Latin-1). */
  var WIN_ANSI = [0x20ac, 0, 0x201a, 0x192, 0x201e, 0x2026, 0x2020, 0x2021, 0x2c6, 0x2030, 0x160, 0x2039, 0x152, 0, 0x17d, 0,
    0, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x2dc, 0x2122, 0x161, 0x203a, 0x153, 0, 0x17e, 0x178];
  /** A fonte do objeto `num`: {cmap} pelo ToUnicode; sem ele, a fonte simples em WinAnsi; a composta sem mapa → null (ilegível). */
  function fonte_(L, num) {
    if (Object.prototype.hasOwnProperty.call(L.fontes, num)) return L.fontes[num];
    var o = L.objs[num];
    var f = null;
    if (o) {
      var tu = ref_(valor_(o.dic, 'ToUnicode'));
      var t = tu !== null && L.objs[tu] ? fluxo_(L.objs[tu], L.problemas, tu) : null;
      if (t) f = { cmap: cmap_(t) };
      else if (!/\/Subtype\s*\/Type0\b/.test(o.dic)) f = { cmap: null };
    }
    L.fontes[num] = f;
    return f;
  }
  function decodificar_(L, f, s) {
    if (!f) { L.sem_fonte++; return ''; }
    var out = '';
    var k;
    if (!f.cmap) {
      for (k = 0; k < s.length; k++) {
        var c = s.charCodeAt(k) & 255;
        out += c >= 0x80 && c <= 0x9f ? (WIN_ANSI[c - 0x80] ? String.fromCharCode(WIN_ANSI[c - 0x80]) : '') : String.fromCharCode(c);
      }
      return out;
    }
    var n = f.cmap.bytes;
    for (k = 0; k + n <= s.length; k += n) {
      var code = 0;
      for (var j = 0; j < n; j++) code = code * 256 + (s.charCodeAt(k + j) & 255);
      var u = f.cmap.mapa[code];
      if (u === undefined) L.sem_mapa++;
      else out += u;
    }
    return out;
  }

  // ------------------------------------------------------------------ conteúdo ----
  /** Os recursos de um nó (o dicionário, direto ou por referência), subindo pelos /Parent quando o nó não tem. */
  function recursos_(L, dic) {
    for (var d = dic, voltas = 0; d && voltas < 20; voltas++) {
      var v = valor_(d, 'Resources');
      if (v !== null) {
        var r = ref_(v);
        return r !== null ? (L.objs[r] ? L.objs[r].dic : '') : v;
      }
      var p = ref_(valor_(d, 'Parent'));
      d = p !== null && L.objs[p] ? L.objs[p].dic : null;
    }
    return '';
  }
  /** As entradas nome → objeto de um subdicionário dos recursos (/Font, /XObject). */
  function nomes_(L, recursos, chave) {
    var v = valor_(recursos, chave);
    var out = {};
    if (v === null) return out;
    var r = ref_(v);
    var d = r !== null ? (L.objs[r] ? L.objs[r].dic : '') : v;
    var re = /\/([^\s\/<>\[\]()]+)\s+(\d+)\s+\d+\s+R/g;
    var m;
    while ((m = re.exec(d))) out[m[1]] = Number(m[2]);
    return out;
  }
  /** Uma string literal "( ... )" a partir de s[i] → {valor (bytes em Latin-1), fim}. */
  function literal_(s, i) {
    var out = '';
    var nivel = 1;
    var k = i + 1;
    var ESC = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' };
    while (k < s.length) {
      var c = s.charAt(k);
      if (c === '\\') {
        var x = s.charAt(k + 1);
        if (ESC[x]) { out += ESC[x]; k += 2; } else if (/[0-7]/.test(x)) {
          var oct = /^[0-7]{1,3}/.exec(s.substr(k + 1, 3))[0];
          out += String.fromCharCode(parseInt(oct, 8) & 255);
          k += 1 + oct.length;
        } else if (x === '\r' || x === '\n') {
          k += 2;
          if (x === '\r' && s.charAt(k) === '\n') k++;
        } else { out += x; k += 2; }
        continue;
      }
      if (c === '(') nivel++;
      if (c === ')' && !--nivel) return { valor: out, fim: k + 1 };
      out += c;
      k++;
    }
    return { valor: out, fim: k };
  }
  /**
   * Os trechos de texto de um fluxo de conteúdo, na ordem em que são desenhados (Tj, TJ, ', "), com a fonte de cada Tf; os
   * formulários (/XObject /Form) desenhados com Do entram no lugar, com os recursos deles. → acrescenta em `saida`.
   */
  function textos_(L, c, recursos, saida, profundidade) {
    var fontes = nomes_(L, recursos, 'Font');
    var xobjs = nomes_(L, recursos, 'XObject');
    var pilha = [];
    var arrays = [];
    var fonte = null;
    var quebra = false;
    var i = 0;
    var n = c.length;
    function operando(v) {
      if (arrays.length) arrays[arrays.length - 1].push(v);
      else pilha.push(v);
    }
    function emitir(t) {
      if (!t) return;
      saida.push(quebra && saida.length ? ' ' + t : t);
      quebra = false;
    }
    while (i < n) {
      var ch = c.charAt(i);
      if (/[\s\0]/.test(ch)) { i++; continue; }
      if (ch === '%') { while (i < n && c.charAt(i) !== '\n' && c.charAt(i) !== '\r') i++; continue; }
      if (ch === '(') { var lit = literal_(c, i); operando({ s: lit.valor }); i = lit.fim; continue; }
      if (ch === '<' && c.charAt(i + 1) === '<') { operando({ d: true }); i += 2; continue; }
      if (ch === '>' && c.charAt(i + 1) === '>') { i += 2; continue; }
      if (ch === '<') {
        var fim = c.indexOf('>', i);
        var hex = c.slice(i + 1, fim < 0 ? n : fim).replace(/[^0-9A-Fa-f]/g, '');
        if (hex.length % 2) hex += '0';
        var b = '';
        for (var k = 0; k < hex.length; k += 2) b += String.fromCharCode(parseInt(hex.substr(k, 2), 16));
        operando({ s: b });
        i = fim < 0 ? n : fim + 1;
        continue;
      }
      if (ch === '[') { arrays.push([]); i++; continue; }
      if (ch === ']') { var a = arrays.pop() || []; operando({ a: a }); i++; continue; }
      if (ch === '/') {
        var nm = /^\/[^\s\/<>\[\]()%{}]*/.exec(c.substr(i, 128))[0];
        operando({ nome: nm.slice(1) });
        i += nm.length;
        continue;
      }
      var num = /^[-+]?(?:\d+\.?\d*|\.\d+)/.exec(c.substr(i, 32));
      if (num) { operando({ n: Number(num[0]) }); i += num[0].length; continue; }
      var op = /^[^\s\/<>\[\]()%{}]+/.exec(c.substr(i, 32));
      var o = op ? op[0] : ch;
      i += o.length;
      if (o === 'BI') {
        // Imagem embutida: os dados binários vão de ID até EI.
        var ei = c.slice(i).search(/\sEI(?=[\s]|$)/);
        i = ei < 0 ? n : i + ei + 3;
      } else if (o === 'Tf') {
        var nome = pilha.length >= 2 ? pilha[pilha.length - 2].nome : null;
        fonte = nome && Object.prototype.hasOwnProperty.call(fontes, nome) ? fonte_(L, fontes[nome]) : null;
      } else if (o === 'Tj' || o === "'" || o === '"') {
        if (o !== 'Tj') quebra = true;
        var ult = pilha[pilha.length - 1];
        if (ult && ult.s !== undefined) emitir(decodificar_(L, fonte, ult.s));
      } else if (o === 'TJ') {
        var arr = pilha[pilha.length - 1];
        var t = '';
        ((arr && arr.a) || []).forEach(function (x) {
          if (x.s !== undefined) t += decodificar_(L, fonte, x.s);
          else if (typeof x.n === 'number' && x.n < -250) t += ' ';
        });
        emitir(t);
      } else if (o === 'Td' || o === 'TD' || o === 'Tm' || o === 'T*' || o === 'BT' || o === 'ET') {
        quebra = true;
      } else if (o === 'Do' && profundidade < 4) {
        var x = pilha.length ? pilha[pilha.length - 1].nome : null;
        var xo = x && Object.prototype.hasOwnProperty.call(xobjs, x) ? L.objs[xobjs[x]] : null;
        if (xo && xo.bruto && /\/Subtype\s*\/Form\b/.test(xo.dic)) {
          var conteudo = fluxo_(xo, L.problemas, xobjs[x]);
          var rx = valor_(xo.dic, 'Resources') !== null ? recursos_(L, xo.dic) : recursos;
          quebra = true;
          if (conteudo !== null) textos_(L, conteudo, rx, saida, profundidade + 1);
          quebra = true;
        }
      }
      pilha = [];
    }
  }
  /** As páginas na ordem da árvore /Pages (a partir do /Root); sem a árvore legível, os objetos /Type /Page na ordem do número. */
  function paginas_(L, texto) {
    var out = [];
    var raiz = ref_(valor_(texto.slice(texto.lastIndexOf('trailer') >= 0 ? texto.lastIndexOf('trailer') : 0), 'Root'));
    if (raiz === null) {
      Object.keys(L.objs).some(function (n) { if (/\/Type\s*\/Catalog\b/.test(L.objs[n].dic)) { raiz = Number(n); return true; } return false; });
    }
    var vistos = {};
    function visitar(num, prof) {
      var o = L.objs[num];
      if (!o || vistos[num] || prof > 30) return;
      vistos[num] = true;
      if (/\/Type\s*\/Pages\b/.test(o.dic)) {
        var kids = valor_(o.dic, 'Kids') || '';
        var re = /(\d+)\s+\d+\s+R/g;
        var m;
        while ((m = re.exec(kids))) visitar(Number(m[1]), prof + 1);
      } else if (/\/Type\s*\/Page\b/.test(o.dic)) out.push(num);
    }
    var cat = raiz !== null ? L.objs[raiz] : null;
    var topo = cat ? ref_(valor_(cat.dic, 'Pages')) : null;
    if (topo !== null) visitar(topo, 0);
    if (!out.length) {
      Object.keys(L.objs).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n) {
        if (L.objs[n] && /\/Type\s*\/Page\b/.test(L.objs[n].dic)) out.push(n);
      });
    }
    return out;
  }
  function caixa_(L, dic) {
    for (var d = dic, voltas = 0; d && voltas < 20; voltas++) {
      var v = valor_(d, 'MediaBox');
      var m = v && /\[\s*(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s*\]/.exec(v);
      if (m) return { largura: Math.round(Number(m[3]) - Number(m[1])), altura: Math.round(Number(m[4]) - Number(m[2])) };
      var p = ref_(valor_(d, 'Parent'));
      d = p !== null && L.objs[p] ? L.objs[p].dic : null;
    }
    return null;
  }

  /**
   * Lê um PDF (texto Latin-1: um caractere por byte). → {versao ('1.4' | null), paginas: [{largura, altura, texto}], caixas:
   * [{largura, altura}] (a /MediaBox de cada página; sem páginas legíveis, as /MediaBox soltas do arquivo), texto (as páginas
   * em sequência), legivel (algum texto lido), sem_fonte (trechos numa fonte sem mapa), sem_mapa (códigos fora do mapa),
   * problemas: [texto]}.
   */
  function ler(texto) {
    var t = String(texto || '');
    var v = /^%PDF-(\d+\.\d+)/.exec(t);
    var L = { objs: {}, fontes: {}, problemas: [], sem_fonte: 0, sem_mapa: 0 };
    L.objs = objetos_(t, L.problemas);
    var paginas = paginas_(L, t).map(function (num) {
      var o = L.objs[num];
      var cx = caixa_(L, o.dic);
      var saida = [];
      var cont = valor_(o.dic, 'Contents');
      var refs = [];
      var re = /(\d+)\s+\d+\s+R/g;
      var m;
      while (cont && (m = re.exec(cont))) refs.push(Number(m[1]));
      var conteudo = refs.map(function (r) { return L.objs[r] && L.objs[r].bruto !== null ? fluxo_(L.objs[r], L.problemas, r) || '' : ''; }).join('\n');
      textos_(L, conteudo, recursos_(L, o.dic), saida, 0);
      return { largura: cx ? cx.largura : null, altura: cx ? cx.altura : null, texto: saida.join('') };
    });
    var caixas = paginas.filter(function (p) { return p.largura !== null; }).map(function (p) { return { largura: p.largura, altura: p.altura }; });
    if (!caixas.length) {
      var rc = /\/MediaBox\s*\[\s*(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s*\]/g;
      var mc;
      while ((mc = rc.exec(t))) caixas.push({ largura: Math.round(Number(mc[3]) - Number(mc[1])), altura: Math.round(Number(mc[4]) - Number(mc[2])) });
    }
    var todo = paginas.map(function (p) { return p.texto; }).join('\n');
    return {
      versao: v ? v[1] : null, paginas: paginas, caixas: caixas, texto: todo, legivel: /\S/.test(todo),
      sem_fonte: L.sem_fonte, sem_mapa: L.sem_mapa, problemas: L.problemas.slice(0, 20),
    };
  }

  /**
   * O texto do PDF tem a sequência esperada, na ordem? Compara sem os espaços (o PDF quebra a linha da célula e separa os
   * trechos como quer) e aceita texto entre os esperados (o cabeçalho da tabela repetido em cada página). esperados: [texto].
   * → null ou {indice, esperado, depois_de} (o primeiro que não se achou depois do anterior).
   */
  function faltaNaOrdem(textoPdf, esperados) {
    var limpo = String(textoPdf || '').replace(/\s+/g, '');
    var pos = 0;
    for (var k = 0; k < esperados.length; k++) {
      var e = String(esperados[k]).replace(/\s+/g, '');
      if (!e) continue;
      var achou = limpo.indexOf(e, pos);
      if (achou < 0) return { indice: k, esperado: esperados[k], depois_de: k ? esperados[k - 1] : null };
      pos = achou + e.length;
    }
    return null;
  }

  return {
    inflar: inflar,
    ler: ler,
    faltaNaOrdem: faltaNaOrdem,
  };
})();
