/**
 * ReportExport — a exportação XLSX e PDF dos relatórios no servidor (`relatorio.exportar`; 08, seção 13; 01, seção 3.6;
 * CONTRATOS, seção 74). GENÉRICA: não tem código por relatório. Lê o relatório pela mesma consulta de `relatorio.obter`, com
 * TODAS as linhas numa resposta só (ReportService.consultaInteira: cada aba lida uma vez, num lote), e monta o arquivo pelo que
 * o catálogo diz de cada coluna e de cada total (o tipo e as casas). O arquivo tem o mesmo desenho do CSV montado no aparelho
 * (Reports.html): o título, "Filtros: ...", "Dados de dd/mm/aaaa hh:mm" (no fuso da fazenda) e os avisos; os rótulos das
 * colunas; uma linha por linha da consulta; os totais do servidor (vazio com o motivo entre parênteses; "estimado" quando é);
 * os subtotais do servidor (com a coluna "Notas": o motivo de cada subtotal vazio e o "estimado"; CONTRATOS, seção 83); e a
 * legenda das células vazias (R-14: vazio com o motivo, nunca zero inventado).
 *
 * XLSX: as células TIPADAS numa planilha temporária (a data como data, o dinheiro como número com formato de moeda, kg e
 * percentual como número com as casas da coluna, o texto como texto — "0012" segue texto), que o Drive converte em XLSX
 * (FileService.exportarXlsx: rota REST de exportação com o token do script; 12, F-35); a temporária vai para a lixeira no fim,
 * também quando algo falha no meio. O saneamento contra fórmula é SÓ no arquivo e só nas células de texto (a mesma regra do
 * CSV, Exportar.celula em Components.html: texto que começa com =, +, -, @, tabulação ou retorno e não é número ganha o
 * apóstrofo na frente); o banco fica intacto. Número, data e dinheiro são células numéricas: não viram fórmula.
 *
 * PDF: HTML convertido pelo Apps Script (12, F-38), em paisagem (@page A4 landscape), com os valores formatados como a tela os
 * mostra (Reports.html, textoTela: a data em dd/mm/aaaa, o dinheiro em R$, o número com as casas, vazio = "—"). Não passa pela
 * planilha temporária: a exportação de planilha pelo Drive v3 (`files.export`) não tem parâmetro de página (sem paisagem) e a
 * URL do docs.google.com que tem (F-37) não é usada. O texto sai como na tela (um PDF não executa fórmula).
 *
 * Os dois vão para `ERP Pecuário/Exportações` (escopo drive.file, pelo FileService), com teto de 10 MB (F-36; acima dele,
 * VALIDATION ARQUIVO_GRANDE_DEMAIS oferecendo o CSV). A resposta leva o link do arquivo (a tela abre em nova aba, F-20). A
 * exportação não grava nada na planilha-banco. Puro: sem globais do Apps Script e sem efeito na carga.
 */
var ReportExport = (function () {
  var FORMATOS = Object.freeze(['XLSX', 'PDF']);
  var EXTENSAO = Object.freeze({ XLSX: 'xlsx', PDF: 'pdf' });
  /** A regra do saneamento (a mesma do CSV): começa com = + - @ tabulação ou retorno... */
  var PERIGO = /^[=+\-@\t\r]/;
  /** ...e não é número escrito em pt-BR ("-5", "1.234,5"). */
  var NUMERO_TEXTO = /^-?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?$/;
  /** Células por pedido de gravação na planilha temporária (cada pedido do batchUpdate fica abaixo de poucos MB). */
  var CELULAS_POR_LOTE = 20000;
  /** Dia zero das datas da planilha (a data é o número de dias desde 30/12/1899). */
  var DIA_ZERO = '1899-12-30';
  var NOME_ABA = 'Relatório';
  var PASTA = 'ERP Pecuário/Exportações';
  var NUMERICOS = Object.freeze(['inteiro', 'centavos', 'kg', 'percentual', 'razao']);

  function validacao_(mensagem, campo, codigo) {
    return Validation.erro('VALIDATION', mensagem, [Validation.detalhe({ codigo: codigo, campo: campo, mensagem: mensagem })]);
  }
  /** O texto que vai para uma célula de texto do arquivo: neutralizado com o apóstrofo quando o Excel o leria como fórmula. */
  function neutralizar(texto) {
    var t = String(texto);
    return PERIGO.test(t) && !NUMERO_TEXTO.test(t) ? "'" + t : t;
  }
  function conferirFormato_(formato) {
    if (formato === undefined || formato === null || formato === '') throw validacao_('Escolha o formato do arquivo: planilha (XLSX) ou PDF.', 'formato', 'CAMPO_OBRIGATORIO');
    if (FORMATOS.indexOf(formato) < 0) throw validacao_('Formato de arquivo desconhecido: "' + formato + '". Use XLSX ou PDF.', 'formato', 'VALOR_FORA_DA_LISTA');
    return formato;
  }

  // ------------------------------------------------------------------ o documento (o desenho do CSV) ----
  function motivoTexto_(r, codigo) {
    return (r.motivos && r.motivos[codigo]) || ReportCatalog.MOTIVOS[codigo] || codigo;
  }
  function textoFiltros_(r) {
    return r.filtros.map(function (f) { return f.rotulo + ': ' + f.texto; }).join('; ');
  }
  /** As células vazias da consulta (coluna e motivo), uma vez cada, na ordem das colunas: a legenda do arquivo. */
  function vazias_(r) {
    var out = [];
    r.colunas.forEach(function (c) {
      var vistos = [];
      r.linhas.forEach(function (l) {
        var m = l.motivos && l.motivos[c.id];
        if (m && vistos.indexOf(m) < 0) { vistos.push(m); out.push([c.rotulo, motivoTexto_(r, m)]); }
      });
    });
    return out;
  }
  /**
   * A nota de um grupo dos subtotais (o que a tela mostra junto do valor: o motivo do vazio e o "(estimado)"; R-14): para cada
   * total vazio, "<rótulo>: <motivo>"; para cada estimado, "<rótulo>: estimado"; separados por "; ". Sem nada a notar, null. A
   * mesma regra do CSV do aparelho (Reports.html, notaSubtotal; revisão da Fase 5, rodada 1, achados 2 e 7; CONTRATOS, seção 83).
   */
  function notaSubtotal(r, g) {
    var partes = [];
    r.totais.forEach(function (t, j) {
      var x = g.totais[j];
      if (x.valor === null || x.valor === undefined) partes.push(t.rotulo + ': ' + motivoTexto_(r, x.motivo));
      else if (x.estimado) partes.push(t.rotulo + ': estimado');
    });
    return partes.length ? partes.join('; ') : null;
  }
  /**
   * O documento do relatório, o mesmo para os dois formatos (r: a resposta de ReportService.consultaInteira, com todas as
   * linhas). → {titulo, cabecalho: [texto], papeis: [a classe de cada linha do cabeçalho no PDF: marca, filtros, dados-de, aviso], colunas, linhas, totais: [{rotulo, tipo, casas, valor, nota}], subtotais: null |
   * {titulo, cabecalho: [texto], notas (a coluna "Notas" no fim, quando algum grupo tem nota), grupos: [{nome, celulas: [{tipo,
   * casas, valor}], nota}]}, legenda: [[coluna, por quê]]}.
   */
  function documento(r, marca) {
    var subtotais = null;
    if (r.subtotais && r.subtotais.grupos.length) {
      var grupos = r.subtotais.grupos.map(function (g) {
        return {
          nome: g.valor === null || g.valor === undefined ? '(sem ' + r.subtotais.rotulo.toLowerCase() + ')' : String(g.valor),
          celulas: r.totais.map(function (t, j) { return { tipo: t.tipo, casas: t.casas, valor: g.totais[j].valor }; }),
          nota: notaSubtotal(r, g),
        };
      });
      var comNota = grupos.some(function (g) { return g.nota !== null; });
      subtotais = {
        titulo: 'Subtotais por ' + r.subtotais.rotulo.toLowerCase(),
        cabecalho: [r.subtotais.rotulo].concat(r.totais.map(function (t) { return t.rotulo; }), comNota ? ['Notas'] : []),
        notas: comNota,
        grupos: grupos,
      };
    }
    return {
      titulo: r.titulo,
      // A base de teste: a marca vem antes de tudo (Api.ambienteInfo; revisão da Fase 5, rodada 3, achado 5).
      cabecalho: (marca ? [marca] : []).concat(['Filtros: ' + textoFiltros_(r), 'Dados de ' + r.gerado_em_local], r.avisos.map(function (a) { return 'Aviso: ' + a.mensagem; })),
      // O papel de cada linha do cabeçalho (a classe no PDF), ao lado do texto: a marca não desloca os outros (revisão da Fase 5,
      // rodada 4, achado 3; CONTRATOS, seção 86.3).
      papeis: (marca ? ['marca'] : []).concat(['filtros', 'dados-de'], r.avisos.map(function () { return 'aviso'; })),
      colunas: r.colunas,
      linhas: r.linhas,
      totais: r.totais.map(function (t) {
        return { rotulo: t.rotulo, tipo: t.tipo, casas: t.casas, valor: t.valor, nota: t.valor === null ? '(' + motivoTexto_(r, t.motivo) + ')' : t.estimado ? 'estimado' : null };
      }),
      subtotais: subtotais,
      legenda: vazias_(r),
    };
  }

  // ------------------------------------------------------------------ XLSX: as células tipadas ----
  function casasDe_(c) {
    return typeof c.casas === 'number' && c.casas > 0 ? c.casas : 0;
  }
  function padraoNumero_(casas) {
    return '#,##0' + (casas > 0 ? '.' + new Array(casas + 1).join('0') : '');
  }
  function textoXlsx_(texto, negrito) {
    var cd = { userEnteredValue: { stringValue: neutralizar(texto) }, userEnteredFormat: { numberFormat: { type: 'TEXT' } } };
    if (negrito) cd.userEnteredFormat.textFormat = { bold: true };
    return cd;
  }
  function numeroXlsx_(n, tipo, padrao) {
    return { userEnteredValue: { numberValue: n }, userEnteredFormat: { numberFormat: { type: tipo, pattern: padrao } } };
  }
  /**
   * A célula do valor `v` de uma coluna (ou de um total) do tipo `c.tipo`: data = número de dias com formato de data; centavos =
   * reais (centavos ÷ 100) com formato de moeda; inteiro, kg e razão = número com as casas; percentual = o número (91,7 é 91,7%)
   * com o sinal de % no formato, sem multiplicar; texto = texto (com o formato de texto e o saneamento). Vazio = célula vazia.
   */
  function celulaXlsx(c, v) {
    if (v === null || v === undefined) return {};
    var casas = casasDe_(c);
    switch (c.tipo) {
      case 'texto': return textoXlsx_(v, false);
      case 'data': return numeroXlsx_(Utils.diffDias(DIA_ZERO, v), 'DATE', 'dd/mm/yyyy');
      case 'centavos': return numeroXlsx_(v / 100, 'CURRENCY', '"R$" #,##0.00');
      case 'percentual': return numeroXlsx_(v, 'NUMBER', padraoNumero_(casas) + '"%"');
      case 'inteiro':
      case 'kg':
      case 'razao': return numeroXlsx_(v, 'NUMBER', padraoNumero_(casas));
      default: throw Validation.erro('INTERNAL', 'Tipo de coluna desconhecido na exportação: "' + c.tipo + '".');
    }
  }
  /** As linhas da planilha: [[CellData]], no desenho do CSV. */
  function linhasXlsx(doc) {
    var rows = [[textoXlsx_(doc.titulo, true)]];
    doc.cabecalho.forEach(function (t) { rows.push([textoXlsx_(t, false)]); });
    rows.push([]);
    rows.push(doc.colunas.map(function (c) { return textoXlsx_(c.rotulo, true); }));
    doc.linhas.forEach(function (l) { rows.push(doc.colunas.map(function (c) { return celulaXlsx(c, l.valores[c.id]); })); });
    rows.push([]);
    rows.push([textoXlsx_('Totais', true)]);
    doc.totais.forEach(function (t) { rows.push([textoXlsx_(t.rotulo, false), celulaXlsx(t, t.valor)].concat(t.nota ? [textoXlsx_(t.nota, false)] : [])); });
    if (doc.subtotais) {
      rows.push([]);
      rows.push([textoXlsx_(doc.subtotais.titulo, true)]);
      rows.push(doc.subtotais.cabecalho.map(function (t) { return textoXlsx_(t, true); }));
      doc.subtotais.grupos.forEach(function (g) { rows.push([textoXlsx_(g.nome, false)].concat(g.celulas.map(function (x) { return celulaXlsx(x, x.valor); }), g.nota !== null ? [textoXlsx_(g.nota, false)] : [])); });
    }
    if (doc.legenda.length) {
      rows.push([]);
      rows.push([textoXlsx_('Células vazias', true), textoXlsx_('Por quê', true)]);
      doc.legenda.forEach(function (p) { rows.push([textoXlsx_(p[0], false), textoXlsx_(p[1], false)]); });
    }
    return rows;
  }
  /**
   * Os pedidos de gravação (batchUpdate) da planilha temporária, em lotes de até CELULAS_POR_LOTE células: o primeiro acerta a
   * planilha (localidade pt_BR, fuso da fazenda) e a aba (nome e grade do tamanho exato); cada lote escreve as suas linhas a
   * partir da linha certa; o último ajusta a largura das colunas. sheetId: o da primeira aba da planilha. → [[Request]].
   */
  function lotesXlsx(rows, sheetId, fuso) {
    var largura = rows.reduce(function (m, l) { return Math.max(m, l.length); }, 1);
    var lotes = [];
    var atual = [];
    var inicio = 0;
    var celulas = 0;
    function fechar(fim) {
      if (fim > inicio) atual.push({ updateCells: { start: { sheetId: sheetId, rowIndex: inicio, columnIndex: 0 }, rows: rows.slice(inicio, fim).map(function (l) { return { values: l }; }), fields: 'userEnteredValue,userEnteredFormat' } });
      lotes.push(atual);
      atual = [];
      inicio = fim;
      celulas = 0;
    }
    atual.push({ updateSpreadsheetProperties: { properties: { locale: 'pt_BR', timeZone: fuso }, fields: 'locale,timeZone' } });
    atual.push({ updateSheetProperties: { properties: { sheetId: sheetId, title: NOME_ABA, gridProperties: { rowCount: rows.length, columnCount: largura } }, fields: 'title,gridProperties.rowCount,gridProperties.columnCount' } });
    rows.forEach(function (l, i) {
      if (celulas > 0 && celulas + l.length > CELULAS_POR_LOTE) fechar(i);
      celulas += Math.max(1, l.length);
    });
    atual.push({ updateCells: { start: { sheetId: sheetId, rowIndex: inicio, columnIndex: 0 }, rows: rows.slice(inicio).map(function (l) { return { values: l }; }), fields: 'userEnteredValue,userEnteredFormat' } });
    atual.push({ autoResizeDimensions: { dimensions: { sheetId: sheetId, dimension: 'COLUMNS', startIndex: 0, endIndex: largura } } });
    lotes.push(atual);
    return lotes;
  }

  // ------------------------------------------------------------------ PDF: o HTML ----
  function escapar_(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  /** O valor como a tela o mostra (Reports.html, textoTela): a data em dd/mm/aaaa, o dinheiro em R$, o número com as casas. */
  function textoPdf(c, v) {
    if (v === null || v === undefined) return '—';
    var casas = casasDe_(c);
    if (c.tipo === 'data') return v.slice(8, 10) + '/' + v.slice(5, 7) + '/' + v.slice(0, 4);
    if (c.tipo === 'centavos') return Utils.formatarReais(v);
    if (c.tipo === 'percentual') return Utils.formatarNumero(v, casas) + '%';
    if (NUMERICOS.indexOf(c.tipo) >= 0) return Utils.formatarNumero(v, casas);
    return String(v);
  }
  function td_(c, v) {
    return '<td' + (NUMERICOS.indexOf(c.tipo) >= 0 ? ' class="num"' : '') + '>' + escapar_(textoPdf(c, v)) + '</td>';
  }
  function th_(t) {
    return '<th>' + escapar_(t) + '</th>';
  }
  var CSS = '@page { size: A4 landscape; margin: 10mm; } body { font-family: Arial, Helvetica, sans-serif; font-size: 8pt; color: #000; }' +
    ' h1 { font-size: 13pt; margin: 0 0 4pt 0; } h2 { font-size: 10pt; margin: 10pt 0 3pt 0; } p { margin: 0 0 2pt 0; }' +
    ' table { border-collapse: collapse; width: 100%; } th, td { border: 1px solid #888; padding: 2pt 3pt; text-align: left; vertical-align: top; }' +
    ' th { background: #e8e8e8; } td.num { text-align: right; white-space: nowrap; } thead { display: table-header-group; } tr { page-break-inside: avoid; }';
  /** O HTML do PDF (paisagem; o título, os filtros, "Dados de" e os avisos no cabeçalho; as tabelas no desenho do CSV). */
  function html(doc) {
    var p = ['<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + escapar_(doc.titulo) + '</title><style>' + CSS + '</style></head><body>'];
    p.push('<h1>' + escapar_(doc.titulo) + '</h1>');
    doc.cabecalho.forEach(function (t, i) { p.push('<p class="' + (doc.papeis ? doc.papeis[i] : i === 0 ? 'filtros' : i === 1 ? 'dados-de' : 'aviso') + '">' + escapar_(t) + '</p>'); });
    p.push('<table class="dados"><thead><tr>' + doc.colunas.map(function (c) { return th_(c.rotulo); }).join('') + '</tr></thead><tbody>');
    doc.linhas.forEach(function (l) { p.push('<tr>' + doc.colunas.map(function (c) { return td_(c, l.valores[c.id]); }).join('') + '</tr>'); });
    p.push('</tbody></table>');
    p.push('<h2>Totais</h2><table class="totais"><tbody>');
    doc.totais.forEach(function (t) { p.push('<tr>' + th_(t.rotulo) + td_(t, t.valor) + '<td>' + escapar_(t.nota || '') + '</td></tr>'); });
    p.push('</tbody></table>');
    if (doc.subtotais) {
      p.push('<h2>' + escapar_(doc.subtotais.titulo) + '</h2><table class="subtotais"><thead><tr>' + doc.subtotais.cabecalho.map(th_).join('') + '</tr></thead><tbody>');
      doc.subtotais.grupos.forEach(function (g) { p.push('<tr><td>' + escapar_(g.nome) + '</td>' + g.celulas.map(function (x) { return td_(x, x.valor); }).join('') + (doc.subtotais.notas ? '<td>' + escapar_(g.nota || '') + '</td>' : '') + '</tr>'); });
      p.push('</tbody></table>');
    }
    if (doc.legenda.length) {
      p.push('<h2>Células vazias</h2><table class="legenda"><thead><tr>' + th_('Coluna') + th_('Por quê') + '</tr></thead><tbody>');
      doc.legenda.forEach(function (x) { p.push('<tr><td>' + escapar_(x[0]) + '</td><td>' + escapar_(x[1]) + '</td></tr>'); });
      p.push('</tbody></table>');
    }
    p.push('</body></html>');
    return p.join('\n');
  }

  // ------------------------------------------------------------------ a rota ----
  /**
   * "relatorio-01-inventario-2026-11-13-1400.xlsx": o número, o id e a hora dos dados no fuso da fazenda; na base de teste, com o
   * prefixo "base-de-teste-" (Api.ambienteInfo).
   */
  function nomeArquivo(r, formato, prefixo) {
    var m = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(String(r.gerado_em_local));
    if (!m) throw Validation.erro('INTERNAL', 'Hora dos dados ilegível na exportação: "' + r.gerado_em_local + '".');
    return (prefixo || '') + 'relatorio-' + (r.numero < 10 ? '0' : '') + r.numero + '-' + r.id + '-' + m[3] + '-' + m[2] + '-' + m[1] + '-' + m[4] + m[5] + '.' + EXTENSAO[formato];
  }
  function propriedades_(o) {
    var out = {};
    Object.keys(o).forEach(function (k) { if (o[k] !== undefined && o[k] !== null && o[k] !== '') out[k] = String(o[k]); });
    return out;
  }
  /**
   * `relatorio.exportar`. dados: {id, filtros, formato: 'XLSX' | 'PDF'} → {dados: {arquivo: {id, nome, formato, mime_type,
   * tamanho_bytes, link, pasta, validade_dias}, temporaria: {id, na_lixeira} | null, relatorio: {id, numero, titulo, n_linhas,
   * filtros, gerado_em_local, fuso}, avisos}, dataVersion}. Erros: VALIDATION (formato; os do pedido de relatorio.obter;
   * ARQUIVO_GRANDE_DEMAIS acima de 10 MB), NOT_FOUND (relatório), QUOTA (o Google limitou o ritmo), INTERNAL (o Drive falhou,
   * com a mensagem do que não deu certo).
   */
  function exportar(ctx, dados) {
    var d = dados || {};
    var formato = conferirFormato_(d.formato);
    if (!ctx || !ctx.files) throw Validation.erro('INTERNAL', 'Contexto de execução sem a porta de arquivos (files).');
    var lido = UnitOfWork.read(ctx, ReportService.consultaInteira({ id: d.id, filtros: d.filtros }));
    var r = lido.dados;
    var amb = Api.ambienteInfo(ctx.session ? ctx.session.ambiente : null);
    var doc = documento(r, amb.marca_arquivo);
    var nome = nomeArquivo(r, formato, amb.prefixo_arquivo);
    var props = propriedades_({ erp_tipo: 'EXPORTACAO', erp_banco: ctx.banco, erp_relatorio: r.id, erp_formato: formato });
    var feito;
    if (formato === 'XLSX') {
      var rows = linhasXlsx(doc);
      feito = ctx.files.exportarXlsx({ nome: nome, lotes: function (sheetId) { return lotesXlsx(rows, sheetId, ctx.fuso); }, appProperties: props });
    } else {
      feito = ctx.files.gerarPdf({ nome: nome, html: html(doc), appProperties: props });
    }
    return {
      dados: {
        arquivo: { id: feito.id, nome: feito.nome, formato: formato, mime_type: feito.mimeType, tamanho_bytes: feito.tamanho, link: feito.link, pasta: PASTA, validade_dias: Maintenance.EXPORTACAO_VALIDADE_DIAS },
        temporaria: feito.temporaria || null,
        relatorio: { id: r.id, numero: r.numero, titulo: r.titulo, n_linhas: r.n_linhas, filtros: r.filtros, gerado_em_local: r.gerado_em_local, fuso: r.fuso },
        avisos: r.avisos.concat(feito.avisos || []),
      },
      dataVersion: lido.dataVersion,
    };
  }

  return {
    FORMATOS: FORMATOS,
    CELULAS_POR_LOTE: CELULAS_POR_LOTE,
    neutralizar: neutralizar,
    documento: documento,
    notaSubtotal: notaSubtotal,
    celulaXlsx: celulaXlsx,
    linhasXlsx: linhasXlsx,
    lotesXlsx: lotesXlsx,
    textoPdf: textoPdf,
    html: html,
    nomeArquivo: nomeArquivo,
    exportar: exportar,
  };
})();
