'use strict';
/**
 * Fake do serviço avançado Drive v3 (Drive.Files.create, copy, update, get, list, export, remove) com árvore de
 * pastas em memória, e das rotas REST que o app chama por UrlFetchApp (alt=media e export).
 *
 * Emula o escopo drive.file: o app só enxerga arquivo que ele mesmo criou. Arquivo "plantado" pelo teste como
 * externo responde 404, como na conta real. As assinaturas seguem @types/google-apps-script (apis/drive_v3.d.ts):
 * create(resource, mediaData?, optionalArgs?), copy(resource, fileId, optionalArgs?),
 * update(resource, fileId, mediaData?, optionalArgs?), get(fileId, optionalArgs?), list(optionalArgs?),
 * export(fileId, mimeType): void.
 */

const { zipar } = require('./zip');

const MIME_PASTA = 'application/vnd.google-apps.folder';
const MIME_PLANILHA = 'application/vnd.google-apps.spreadsheet';
const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const LIMITE_EXPORT = 10 * 1024 * 1024;
const CAMPOS_PADRAO = ['kind', 'id', 'name', 'mimeType'];

/**
 * @param amb {erro(msg), agora(), paraContexto(v), servico(obj), blob(buffer, contentType, name), bytesDe(blob)}
 * @param mundo mundo de planilhas (criarPlanilha, copiarPlanilha, removerPlanilha, apoio)
 */
function criarDrive(amb, mundo) {
  const arquivos = new Map();
  const chamadas = [];
  /** Falhas combinadas pelo teste (apoio.falharNaProxima): {metodo, codigo, mensagem, vezes, filtro(arquivo ou recurso)}. */
  const falhasCombinadas = [];
  let tamanhoProximaExportacao = null;
  /** A falha combinada para esta chamada (consumida), ou null. `alvo`: o arquivo (export, update) ou o recurso (create). */
  function falhaCombinada(metodo, alvo) {
    const i = falhasCombinadas.findIndex((x) => x.metodo === metodo && (!x.filtro || x.filtro(alvo || {})));
    if (i < 0) return null;
    const x = falhasCombinadas[i];
    x.vezes -= 1;
    if (x.vezes <= 0) falhasCombinadas.splice(i, 1);
    return x;
  }
  let seq = 0;
  const RAIZ = 'raiz-meu-drive';
  arquivos.set(RAIZ, { id: RAIZ, name: 'Meu Drive', mimeType: MIME_PASTA, parents: [], trashed: false, doApp: true, createdTime: iso(), modifiedTime: iso() });

  function iso() {
    return new Date(amb.agora()).toISOString();
  }
  function novoId(prefixo) {
    seq += 1;
    return prefixo + String(seq).padStart(4, '0') + 'AbCdEfGhIjKlMnOpQrStUvWxYz0123456789';
  }
  function erroApi(codigo, msg, metodo) {
    const e = amb.erro('GoogleJsonResponseException: API call to drive.files.' + metodo + ' failed with error: ' + msg);
    e.details = { code: codigo, message: msg };
    return e;
  }
  function exigir(fileId, metodo) {
    const f = arquivos.get(fileId === 'root' ? RAIZ : fileId);
    if (!f || !f.doApp) throw erroApi(404, 'File not found: ' + fileId + '.', metodo);
    return f;
  }
  function pais(lista, metodo) {
    const ids = (lista && lista.length ? lista : [RAIZ]).map((p) => (p === 'root' ? RAIZ : p));
    ids.forEach((p) => {
      const pasta = arquivos.get(p);
      if (!pasta || !pasta.doApp) throw erroApi(404, 'File not found: ' + p + '.', metodo);
      if (pasta.mimeType !== MIME_PASTA) throw erroApi(403, 'The specified parent is not a folder.', metodo);
    });
    return ids;
  }
  function recurso(f, fields) {
    const completo = {
      kind: 'drive#file', id: f.id, name: f.name, mimeType: f.mimeType, parents: f.parents.slice(), trashed: f.trashed,
      createdTime: f.createdTime, modifiedTime: f.modifiedTime, description: f.description, appProperties: f.appProperties ? Object.assign({}, f.appProperties) : undefined,
      size: f.conteudo ? String(f.conteudo.length) : undefined,
      webViewLink: f.mimeType === MIME_PLANILHA ? 'https://docs.google.com/spreadsheets/d/' + f.id + '/edit' : 'https://drive.google.com/file/d/' + f.id + '/view',
    };
    const quer = fields === undefined || fields === null ? CAMPOS_PADRAO : String(fields).trim() === '*' ? Object.keys(completo) : String(fields).split(',').map((s) => s.trim()).filter(Boolean);
    const out = {};
    quer.forEach((k) => {
      if (!(k in completo)) throw erroApi(400, 'Invalid field selection ' + k, 'get');
      if (completo[k] !== undefined) out[k] = completo[k];
    });
    return out;
  }
  function registrar(metodo, args) {
    chamadas.push(Object.assign({ metodo }, args));
  }

  // ---------------------------------------------------------------- consulta (q) ----
  function literal(s) {
    return s.replace(/\\'/g, "'").replace(/\\\\/g, '\\');
  }
  function compilarClausula(c) {
    let m = /^'((?:[^'\\]|\\.)*)' in parents$/.exec(c);
    if (m) { const id = literal(m[1]) === 'root' ? RAIZ : literal(m[1]); return (f) => f.parents.indexOf(id) >= 0; }
    m = /^(name|mimeType) (=|!=|contains) '((?:[^'\\]|\\.)*)'$/.exec(c);
    if (m) {
      const v = literal(m[3]);
      if (m[2] === '=') return (f) => f[m[1]] === v;
      if (m[2] === '!=') return (f) => f[m[1]] !== v;
      if (m[1] !== 'name') throw erroApi(400, 'Invalid Value', 'list');
      return (f) => f.name.toLowerCase().indexOf(v.toLowerCase()) >= 0;
    }
    m = /^trashed ?= ?(true|false)$/.exec(c);
    if (m) return (f) => f.trashed === (m[1] === 'true');
    m = /^appProperties has \{ ?key ?= ?'((?:[^'\\]|\\.)*)' and value ?= ?'((?:[^'\\]|\\.)*)' ?\}$/.exec(c);
    if (m) return (f) => !!f.appProperties && f.appProperties[literal(m[1])] === literal(m[2]);
    m = /^(createdTime|modifiedTime) (<|<=|>|>=) '([^']+)'$/.exec(c);
    if (m) {
      const t = Date.parse(m[3]);
      if (isNaN(t)) throw erroApi(400, 'Invalid Value', 'list');
      return (f) => { const x = Date.parse(f[m[1]]); return m[2] === '<' ? x < t : m[2] === '<=' ? x <= t : m[2] === '>' ? x > t : x >= t; };
    }
    throw erroApi(400, 'Invalid Value (fake Drive: cláusula de consulta não emulada: ' + c + ')', 'list');
  }
  function compilarConsulta(q) {
    if (q === undefined || q === null || String(q).trim() === '') return () => true;
    // Divide por " and " fora de aspas e fora de chaves.
    const partes = [];
    let atual = '';
    let aspas = false;
    let chaves = 0;
    const s = String(q);
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '\\' && aspas) { atual += ch + s[i + 1]; i++; continue; }
      if (ch === "'") aspas = !aspas;
      if (!aspas && ch === '{') chaves++;
      if (!aspas && ch === '}') chaves--;
      if (!aspas && chaves === 0 && s.startsWith(' and ', i)) { partes.push(atual.trim()); atual = ''; i += 4; continue; }
      atual += ch;
    }
    partes.push(atual.trim());
    const filtros = partes.map(compilarClausula);
    return (f) => filtros.every((fn) => fn(f));
  }

  // ---------------------------------------------------------------- exportação ----
  function csvDaPlanilha(id) {
    const nome = mundo.apoio.abas(id)[0];
    return mundo.apoio.matrizDuravel(id, nome).map((l) => l.map((v) => {
      const s = v && typeof v === 'object' ? String('data' in v ? v.data : v.valor) : String(v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(',')).join('\r\n');
  }
  /**
   * O XLSX de uma planilha, como o Drive exporta: um zip de verdade (tests/fakes/zip.js) com o workbook, uma aba por aba da
   * planilha (na ordem), as strings compartilhadas, os estilos (um numFmt por formato de número usado; o de texto é o embutido
   * 49) e cada célula com o valor e o tipo: texto (t="s"), número, lógico (t="b") ou fórmula (<f> com o valor). O que fica
   * durável na planilha é o que sai (a exportação lê o arquivo, não a execução).
   */
  function xlsxDaPlanilha(id) {
    const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const col = (i) => { let s = ''; let n = i + 1; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; };
    const textos = [];
    const indiceTexto = new Map();
    const texto = (t) => { if (!indiceTexto.has(t)) { indiceTexto.set(t, textos.length); textos.push(t); } return indiceTexto.get(t); };
    const formatos = []; // padrões distintos (fora o de texto): numFmtId 164 + i; estilo (xf) 1 + i
    const estiloDe = (f) => {
      if (f === null || f === undefined) return 0;
      if (f === '@') return 'texto';
      let i = formatos.indexOf(f);
      if (i < 0) { formatos.push(f); i = formatos.length - 1; }
      return 2 + i;
    };
    const abas = mundo.apoio.abas(id);
    const folhas = abas.map((nome) => {
      const valores = mundo.apoio.matrizDuravel(id, nome);
      const fmts = mundo.apoio.formatos(id, nome);
      const linhas = [];
      const n = Math.max(valores.length, fmts.length);
      for (let r = 0; r < n; r++) {
        const lv = valores[r] || [];
        const lf = fmts[r] || [];
        const cels = [];
        for (let c = 0; c < Math.max(lv.length, lf.length); c++) {
          const v = lv[c];
          const e = estiloDe(lf[c]);
          const s = e === 'texto' ? 1 : e;
          const ref = col(c) + (r + 1);
          const sa = s ? ' s="' + s + '"' : '';
          if (v === undefined || v === null || v === '') { if (s) cels.push('<c r="' + ref + '"' + sa + '/>'); continue; }
          if (typeof v === 'object' && 'formula' in v) {
            const res = v.valor;
            cels.push(typeof res === 'number' ? '<c r="' + ref + '"' + sa + '><f>' + esc(String(v.formula).replace(/^=/, '')) + '</f><v>' + res + '</v></c>' : '<c r="' + ref + '"' + sa + ' t="str"><f>' + esc(String(v.formula).replace(/^=/, '')) + '</f><v>' + esc(res === undefined || res === null ? '' : res) + '</v></c>');
          } else if (typeof v === 'number') cels.push('<c r="' + ref + '"' + sa + '><v>' + v + '</v></c>');
          else if (typeof v === 'boolean') cels.push('<c r="' + ref + '"' + sa + ' t="b"><v>' + (v ? 1 : 0) + '</v></c>');
          else cels.push('<c r="' + ref + '"' + sa + ' t="s"><v>' + texto(typeof v === 'object' ? String('data' in v ? v.data : JSON.stringify(v)) : String(v)) + '</v></c>');
        }
        if (cels.length) linhas.push('<row r="' + (r + 1) + '">' + cels.join('') + '</row>');
      }
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' + linhas.join('') + '</sheetData></worksheet>';
    });
    const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
    const cab = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    const entradas = [
      { nome: '[Content_Types].xml', dados: cab + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' + folhas.map((_, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/></Types>' },
      { nome: '_rels/.rels', dados: cab + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { nome: 'xl/workbook.xml', dados: cab + '<workbook ' + ns + '><sheets>' + abas.map((nome, i) => '<sheet name="' + esc(nome) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 3) + '"/>').join('') + '</sheets></workbook>' },
      { nome: 'xl/_rels/workbook.xml.rels', dados: cab + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>' + abas.map((_, i) => '<Relationship Id="rId' + (i + 3) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '</Relationships>' },
    ];
    folhas.forEach((x, i) => entradas.push({ nome: 'xl/worksheets/sheet' + (i + 1) + '.xml', dados: x }));
    entradas.push({ nome: 'xl/styles.xml', dados: cab + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + (formatos.length ? '<numFmts count="' + formatos.length + '">' + formatos.map((f, i) => '<numFmt numFmtId="' + (164 + i) + '" formatCode="' + esc(f) + '"/>').join('') + '</numFmts>' : '') + '<cellXfs count="' + (2 + formatos.length) + '"><xf numFmtId="0"/><xf numFmtId="49" applyNumberFormat="1"/>' + formatos.map((_, i) => '<xf numFmtId="' + (164 + i) + '" applyNumberFormat="1"/>').join('') + '</cellXfs></styleSheet>' });
    entradas.push({ nome: 'xl/sharedStrings.xml', dados: cab + '<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="' + textos.length + '" uniqueCount="' + textos.length + '">' + textos.map((t) => '<si><t xml:space="preserve">' + esc(t) + '</t></si>').join('') + '</sst>' });
    return zipar(entradas);
  }
  function exportar(f, mimeType) {
    if (f.mimeType !== MIME_PLANILHA) return { erro: [403, 'Export only supports Docs Editors files.'] };
    let buf;
    if (mimeType === 'text/csv') buf = Buffer.from(csvDaPlanilha(f.id), 'utf8');
    else if (mimeType === MIME_XLSX) buf = xlsxDaPlanilha(f.id);
    else if (mimeType === 'application/pdf') buf = Buffer.from('%PDF-1.4\n% fake: ' + f.name + '\n' + csvDaPlanilha(f.id), 'utf8');
    else return { erro: [400, 'The requested conversion is not supported.'] };
    let limite = f.tamanhoExportado === undefined ? buf.length : f.tamanhoExportado;
    if (tamanhoProximaExportacao !== null) { limite = tamanhoProximaExportacao; tamanhoProximaExportacao = null; }
    if (limite > LIMITE_EXPORT) return { erro: [403, 'This file is too large to be exported.'] };
    return { buf, mimeType };
  }

  // ---------------------------------------------------------------- Drive.Files ----
  const Files = amb.servico({
    create: (resource, mediaData, optionalArgs) => {
      amb.requisicao('drive', 'files.create', 'gravacao');
      const r = resource || {};
      const o = optionalArgs || {};
      if (typeof r.name !== 'string' || r.name === '') throw erroApi(400, 'Invalid value for field name.', 'create');
      const comb = falhaCombinada('create', r);
      if (comb) throw erroApi(comb.codigo, comb.mensagem, 'create');
      const mimeType = r.mimeType || (mediaData ? mediaData.getContentType() || 'application/octet-stream' : 'application/octet-stream');
      if (mediaData && /^application\/vnd\.google-apps\./.test(mimeType)) throw erroApi(400, 'fake Drive: conversão de mídia para arquivo do Google não é emulada (' + mimeType + ').', 'create');
      const f = {
        id: novoId(mimeType === MIME_PASTA ? '1Pasta' : mimeType === MIME_PLANILHA ? '1Plan' : '1Arq'), name: r.name, mimeType, parents: pais(r.parents, 'create'), trashed: false, doApp: true,
        createdTime: iso(), modifiedTime: iso(), description: r.description, appProperties: r.appProperties ? Object.assign({}, r.appProperties) : undefined,
      };
      if (mimeType === MIME_PLANILHA) mundo.criarPlanilha(f.id, f.name);
      else if (mimeType !== MIME_PASTA) f.conteudo = mediaData ? amb.bytesDe(mediaData) : Buffer.alloc(0);
      arquivos.set(f.id, f);
      registrar('create', { id: f.id, name: f.name, mimeType });
      return amb.paraContexto(recurso(f, o.fields));
    },
    copy: (resource, fileId, optionalArgs) => {
      amb.requisicao('drive', 'files.copy', 'gravacao');
      const origem = exigir(fileId, 'copy');
      if (origem.mimeType === MIME_PASTA) throw erroApi(403, 'This file cannot be copied by the user.', 'copy');
      const r = resource || {};
      const f = {
        id: novoId(origem.mimeType === MIME_PLANILHA ? '1Plan' : '1Arq'), name: r.name || 'Cópia de ' + origem.name, mimeType: origem.mimeType,
        parents: pais(r.parents && r.parents.length ? r.parents : origem.parents, 'copy'), trashed: false, doApp: true, createdTime: iso(), modifiedTime: iso(),
        description: r.description === undefined ? origem.description : r.description, appProperties: r.appProperties ? Object.assign({}, r.appProperties) : origem.appProperties ? Object.assign({}, origem.appProperties) : undefined,
      };
      if (origem.mimeType === MIME_PLANILHA) mundo.copiarPlanilha(origem.id, f.id, f.name);
      else f.conteudo = Buffer.from(origem.conteudo);
      arquivos.set(f.id, f);
      registrar('copy', { id: f.id, origem: origem.id, name: f.name });
      return amb.paraContexto(recurso(f, (optionalArgs || {}).fields));
    },
    update: (resource, fileId, mediaData, optionalArgs) => {
      amb.requisicao('drive', 'files.update', 'gravacao');
      const f = exigir(fileId, 'update');
      const comb = falhaCombinada('update', f);
      if (comb) throw erroApi(comb.codigo, comb.mensagem, 'update');
      const r = resource || {};
      const o = optionalArgs || {};
      const add = o.addParents ? pais(String(o.addParents).split(','), 'update') : [];
      const rem = o.removeParents ? String(o.removeParents).split(',').map((p) => (p === 'root' ? RAIZ : p)) : [];
      if (r.name !== undefined) { if (typeof r.name !== 'string' || r.name === '') throw erroApi(400, 'Invalid value for field name.', 'update'); f.name = r.name; }
      if (r.trashed !== undefined) f.trashed = !!r.trashed;
      if (r.description !== undefined) f.description = r.description;
      if (r.appProperties) f.appProperties = Object.assign({}, f.appProperties || {}, r.appProperties);
      if (mediaData) {
        if (f.mimeType === MIME_PASTA || f.mimeType === MIME_PLANILHA) throw erroApi(403, 'fake Drive: troca de conteúdo de arquivo do Google não é emulada.', 'update');
        f.conteudo = amb.bytesDe(mediaData);
      }
      f.parents = f.parents.filter((p) => rem.indexOf(p) < 0).concat(add.filter((p) => f.parents.indexOf(p) < 0));
      f.modifiedTime = iso();
      registrar('update', { id: f.id, campos: Object.keys(r), addParents: o.addParents, removeParents: o.removeParents });
      return amb.paraContexto(recurso(f, o.fields));
    },
    get: (fileId, optionalArgs) => {
      amb.requisicao('drive', 'files.get', 'leitura');
      const f = exigir(fileId, 'get');
      const o = optionalArgs || {};
      registrar('get', { id: f.id, alt: o.alt });
      if (o.alt === 'media') {
        if (!f.conteudo) throw erroApi(403, 'Only files with binary content can be downloaded. Use Export with Docs Editors files.', 'get');
        return f.conteudo.toString('utf8');
      }
      return amb.paraContexto(recurso(f, o.fields));
    },
    list: (optionalArgs) => {
      amb.requisicao('drive', 'files.list', 'leitura');
      const o = optionalArgs || {};
      const filtro = compilarConsulta(o.q);
      let lista = Array.from(arquivos.values()).filter((f) => f.doApp && f.id !== RAIZ && filtro(f));
      const ordem = String(o.orderBy || '').split(',').map((s) => s.trim()).filter(Boolean);
      ordem.forEach((c) => { if (!/^(name|createdTime|modifiedTime)( desc)?$/.test(c)) throw erroApi(400, 'Invalid Value (fake Drive: orderBy não emulado: ' + c + ')', 'list'); });
      lista.sort((a, b) => {
        for (const c of ordem) {
          const [campo, sentido] = c.split(' ');
          if (a[campo] < b[campo]) return sentido === 'desc' ? 1 : -1;
          if (a[campo] > b[campo]) return sentido === 'desc' ? -1 : 1;
        }
        return a.id < b.id ? -1 : 1;
      });
      const tamanho = Math.min(Math.max(Number(o.pageSize) || 100, 1), 1000);
      const inicio = o.pageToken ? Number(o.pageToken) : 0;
      if (isNaN(inicio) || inicio < 0) throw erroApi(400, 'Invalid Value', 'list');
      const pagina = lista.slice(inicio, inicio + tamanho);
      let campos;
      if (o.fields !== undefined && String(o.fields).trim() !== '*') {
        const m = /files\(([^)]*)\)/.exec(String(o.fields));
        if (!m) throw erroApi(400, 'Invalid field selection ' + o.fields, 'list');
        campos = m[1];
      } else if (o.fields !== undefined) campos = '*';
      const out = { kind: 'drive#fileList', incompleteSearch: false, files: pagina.map((f) => recurso(f, campos)) };
      if (inicio + tamanho < lista.length) out.nextPageToken = String(inicio + tamanho);
      registrar('list', { q: o.q, total: pagina.length });
      return amb.paraContexto(out);
    },
    /** Pelos tipos, export() do serviço avançado devolve void: o conteúdo exportado só sai pela rota REST. */
    export: (fileId, mimeType) => {
      amb.requisicao('drive', 'files.export', 'leitura');
      const f = exigir(fileId, 'export');
      const r = exportar(f, mimeType);
      if (r.erro) throw erroApi(r.erro[0], r.erro[1], 'export');
      registrar('export', { id: f.id, mimeType });
    },
    remove: (fileId) => {
      amb.requisicao('drive', 'files.remove', 'gravacao');
      const f = exigir(fileId, 'delete');
      if (f.id === RAIZ) throw erroApi(403, 'The user does not have sufficient permissions for this file.', 'delete');
      arquivos.delete(f.id);
      if (f.mimeType === MIME_PLANILHA) mundo.removerPlanilha(f.id);
      registrar('remove', { id: f.id });
    },
  });

  // ---------------------------------------------------------------- REST por UrlFetchApp ----
  /** Handler para o fake de UrlFetchApp: devolve a resposta ou null se a URL não é da API do Drive. */
  function rest(req) {
    const m = /^https:\/\/www\.googleapis\.com\/drive\/v3\/files\/([^/?]+)(\/export)?(?:\?(.*))?$/.exec(req.url);
    if (!m) return null;
    try {
      amb.requisicao('drive', m[2] ? 'rest.export' : 'rest.get', 'leitura');
    } catch (e) {
      if (e && e.details && e.details.code) return { code: e.details.code, body: { error: { code: e.details.code, message: e.details.message } } };
      throw e;
    }
    const params = {};
    (m[3] || '').split('&').filter(Boolean).forEach((kv) => { const i = kv.indexOf('='); params[decodeURIComponent(i < 0 ? kv : kv.slice(0, i))] = i < 0 ? '' : decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); });
    const erro = (code, message) => ({ code, body: { error: { code, message } } });
    const auth = req.headers.Authorization || req.headers.authorization || '';
    if (auth !== 'Bearer ' + amb.token()) return erro(401, 'Request had invalid authentication credentials.');
    if (req.method !== 'get') return erro(404, 'fake Drive: só GET é emulado nas rotas REST.');
    const f = arquivos.get(decodeURIComponent(m[1]));
    if (!f || !f.doApp) return erro(404, 'File not found: ' + decodeURIComponent(m[1]) + '.');
    registrar('rest', { id: f.id, exportar: !!m[2], params });
    if (m[2]) {
      if (!params.mimeType) return erro(400, 'Required parameter: mimeType');
      const comb = falhaCombinada('export', f);
      if (comb) return erro(comb.codigo, comb.mensagem);
      const r = exportar(f, params.mimeType);
      if (r.erro) return erro(r.erro[0], r.erro[1]);
      return { code: 200, bytes: r.buf, headers: { 'Content-Type': r.mimeType } };
    }
    if (params.alt !== 'media') return { code: 200, body: recurso(f, params.fields) };
    if (!f.conteudo) return erro(403, 'Only files with binary content can be downloaded. Use Export with Docs Editors files.');
    return { code: 200, bytes: f.conteudo, headers: { 'Content-Type': f.mimeType } };
  }

  // ---------------------------------------------------------------- apoio aos testes ----
  const apoio = {
    RAIZ, MIME_PASTA, MIME_PLANILHA, MIME_XLSX,
    chamadas,
    arquivo: (id) => { const f = arquivos.get(id); return f ? Object.assign({}, f, { parents: f.parents.slice() }) : null; },
    conteudo: (id) => { const f = arquivos.get(id); return f && f.conteudo ? Buffer.from(f.conteudo) : null; },
    /** Árvore legível a partir da raiz: ["ERP Pecuário/", "ERP Pecuário/Backups/", "ERP Pecuário/Banco"]. Lixeira fica de fora. */
    arvore: () => {
      const out = [];
      const descer = (paiId, prefixo) => {
        Array.from(arquivos.values()).filter((f) => f.parents.indexOf(paiId) >= 0 && !f.trashed).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : a.id < b.id ? -1 : 1)).forEach((f) => {
          const pasta = f.mimeType === MIME_PASTA;
          out.push(prefixo + f.name + (pasta ? '/' : ''));
          if (pasta) descer(f.id, prefixo + f.name + '/');
        });
      };
      descer(RAIZ, '');
      return out;
    },
    /** Arquivo que existe no Drive do dono, mas NÃO foi criado pelo app: invisível sob drive.file. */
    plantarExterno: (spec) => {
      const s = spec || {};
      const f = { id: s.id || novoId('1Ext'), name: s.name || 'arquivo externo', mimeType: s.mimeType || 'text/plain', parents: [RAIZ], trashed: false, doApp: false, createdTime: iso(), modifiedTime: iso() };
      if (f.mimeType === MIME_PLANILHA) { mundo.criarPlanilha(f.id, f.name); mundo.apoio.tornarInacessivel(f.id); } else if (f.mimeType !== MIME_PASTA) f.conteudo = Buffer.from(s.conteudo || '', 'utf8');
      arquivos.set(f.id, f);
      return f.id;
    },
    /** Força o tamanho declarado da exportação (para testar o teto de 10 MB sem gerar 10 MB). */
    definirTamanhoExportado: (id, bytes) => { arquivos.get(id).tamanhoExportado = bytes; },
    /** O tamanho declarado da PRÓXIMA exportação, de qualquer arquivo (a planilha temporária nasce dentro da execução). */
    definirTamanhoDaProximaExportacao: (bytes) => { tamanhoProximaExportacao = bytes; },
    /**
     * A próxima chamada (ou as `vezes` próximas) de `metodo` ('create' | 'update' | 'export') falha com o código HTTP e a mensagem
     * do Drive, antes de qualquer efeito. filtro(arquivo do update e do export, ou recurso do create) → bool escolhe qual.
     */
    falharNaProxima: (metodo, codigo, mensagem, o) => { falhasCombinadas.push({ metodo, codigo, mensagem, vezes: (o && o.vezes) || 1, filtro: (o && o.filtro) || null }); },
    limparFalhas: () => { falhasCombinadas.length = 0; tamanhoProximaExportacao = null; },
    definirDatas: (id, datas) => { Object.assign(arquivos.get(id), datas); },
    /**
     * Fotografia dos arquivos (cópia rasa de cada um; o conteúdo binário não muda depois de gravado) e do contador de ids,
     * para o teste voltar ao estado (tests/harness.js, `estado`).
     */
    fotografar: () => ({ seq, arquivos: Array.from(arquivos, ([id, f]) => [id, Object.assign({}, f, { parents: f.parents.slice() })]) }),
    restaurar: (foto) => {
      arquivos.clear();
      foto.arquivos.forEach(([id, f]) => arquivos.set(id, Object.assign({}, f, { parents: f.parents.slice() })));
      seq = foto.seq;
    },
  };

  return { Drive: { Files }, rest, apoio };
}

module.exports = { criarDrive, MIME_PASTA, MIME_PLANILHA, MIME_XLSX };
