'use strict';
/**
 * Apoio aos testes dos relatórios (Fase 5; CONTRATOS, seção 71): os oráculos que valem para QUALQUER relatório do catálogo
 * (ReportCatalog), pelo id, e as massas de teste. Não é arquivo de teste.
 *
 * Oráculos (cada um devolve a lista de problemas; vazia = certo):
 *  1. totais — os totais do servidor = a conta das linhas de TODAS as páginas pela regra de cada total (CONTAGEM, com `se` só
 *     as linhas com aquele valor na coluna; CONTAGEM_DISTINTA, os grupos distintos das linhas; SOMA com as casas do total
 *     arredondada uma vez no fim; MEDIA, a soma ÷ os valores, arredondada uma vez; RAZAO = soma do numerador ÷ o divisor,
 *     arredondada uma vez; FONTE, da função de domínio: só a forma — número do tipo, ou null com o motivo —, o valor é dos testes
 *     de consistência), sem zero inventado (null com o motivo); e os subtotais (CONTRATOS, seção 72) = a mesma conta sobre as
 *     linhas de cada grupo, na ordem da primeira linha do grupo;
 *  2. paginação — as páginas, em qualquer tamanho, juntas dão as mesmas linhas, na mesma ordem, sem perder nem repetir; os
 *     totais e o número de linhas são os mesmos em toda página; a página que não existe é recusada; a ordem é estável;
 *  3. tempo (CONTRATOS, seção 46) — a resposta numa data D não muda com o relógio adiantado, com fato depois de D nem com
 *     cadastro novo; em D = hoje, com a data e sem ela dão o mesmo;
 *  4. pureza — a consulta não grava nada (nenhuma requisição de gravação no fake, nenhuma escrita, a versão dos dados igual);
 *  5. orçamento da Sheets API — cada página custa no máximo 2 leituras (a estrutura e o lote), cada aba lida no máximo uma
 *     vez, nenhuma gravação;
 *  6. CSV × obter — o arquivo que o aparelho monta (Reports.html, com todas as páginas) tem o título, os filtros e "dados de"
 *     no cabeçalho, as colunas, as linhas (todas, na ordem) e os totais de `relatorio.obter`, BOM, ";" e CRLF, e nenhuma
 *     célula que o Excel leria como fórmula (o texto que começava com = + - @ sai neutralizado com o apóstrofo).
 */
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const { cliente } = require('./apoio-telas');

const { js } = S;
const HORA = ['geradoEm', 'gerado_em_local', 'dataVersion'];
const NUMERICOS = ['inteiro', 'centavos', 'kg', 'percentual', 'razao'];
const PERIGO = /^[=+\-@\t\r]/;
const NUMERO_BR = /^-?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?$/;

function chamar(s, rota, dados) {
  return js(s.gas.exec(() => s.G.api({ rota, dados: dados || {} })));
}
/** A resposta de relatorio.obter (lança com o erro do servidor). */
function obter(s, id, filtros, pagina, tamanho) {
  const r = chamar(s, 'relatorio.obter', Object.assign({ id, filtros: filtros || {} }, pagina ? { pagina } : {}, tamanho ? { tamanho } : {}));
  if (!r.ok) throw new Error('relatorio.obter ' + id + ' ' + JSON.stringify(filtros) + ': ' + JSON.stringify(r.error));
  return r.data;
}
/** O catálogo (ReportCatalog.serializar pela rota relatorio.catalogo). */
function catalogo(s) {
  const r = chamar(s, 'relatorio.catalogo', {});
  if (!r.ok) throw new Error('relatorio.catalogo: ' + JSON.stringify(r.error));
  return r.data;
}
/** Todas as páginas com o tamanho dado: {primeira, paginas, linhas}. */
function todasAsPaginas(s, id, filtros, tamanho) {
  const primeira = obter(s, id, filtros, 1, tamanho);
  const paginas = [primeira];
  for (let p = 2; p <= primeira.n_paginas; p++) paginas.push(obter(s, id, filtros, p, tamanho));
  return { primeira, paginas, linhas: paginas.flatMap((x) => x.linhas) };
}
/** A resposta sem o que é da hora da leitura (o instante e a versão dos dados): o que a viagem no tempo compara. */
function semHora(r) {
  const o = Object.assign({}, r);
  HORA.forEach((k) => { delete o[k]; });
  return o;
}
function arred(v, casas) {
  const f = Math.pow(10, casas || 0);
  const r = Math.round(Number((Math.abs(v) * f).toFixed(6))) / f;
  return v < 0 && r !== 0 ? -r : r;
}
/** A soma (sem arredondar) dos valores numéricos de uma coluna; null quando há linhas e nenhum valor; 0 sem linha nenhuma. */
function somaCrua(linhas, coluna) {
  const vals = linhas.map((l) => l.valores[coluna]).filter((v) => typeof v === 'number');
  if (!linhas.length) return 0;
  return vals.length ? vals.reduce((t, v) => t + v, 0) : null;
}

// ------------------------------------------------------------------ 1. totais ----
/** O total `t` pela regra dele sobre as linhas dadas (a conta do oráculo, independente da do servidor); FONTE → undefined. */
function esperadoDoTotal(t, linhas) {
  if (t.regra === 'CONTAGEM') return t.se ? linhas.filter((l) => l.valores[t.se.coluna] === t.se.valor).length : linhas.length;
  if (t.regra === 'CONTAGEM_DISTINTA') return new Set(linhas.map((l) => (l.grupo === undefined || l.grupo === null ? '' : String(l.grupo)))).size;
  if (t.regra === 'SOMA') { const c = somaCrua(linhas, t.coluna); return c === null ? null : arred(c, t.casas); }
  if (t.regra === 'MEDIA') {
    const vals = linhas.map((l) => l.valores[t.coluna]).filter((v) => typeof v === 'number');
    return vals.length ? arred(vals.reduce((a, b) => a + b, 0) / vals.length, t.casas) : null;
  }
  if (t.regra === 'RAZAO') {
    const c = somaCrua(linhas, t.numerador);
    const d = t.divisor && t.divisor.valor;
    return c === null || !(typeof d === 'number' && d > 0) ? null : arred(c / d, t.casas);
  }
  return undefined;
}
const REGRAS = ['CONTAGEM', 'CONTAGEM_DISTINTA', 'SOMA', 'MEDIA', 'RAZAO', 'FONTE'];
function oraculoTotais(primeira, linhas) {
  const out = [];
  if (primeira.n_linhas !== linhas.length) out.push('n_linhas = ' + primeira.n_linhas + ', mas as páginas trouxeram ' + linhas.length + ' linha(s)');
  if (primeira.motivo && linhas.length) out.push('com o motivo ' + primeira.motivo + ' o relatório não tem linha, e veio com ' + linhas.length);
  primeira.totais.forEach((t) => {
    if (REGRAS.indexOf(t.regra) < 0) { out.push('regra de total desconhecida: ' + t.regra); return; }
    if (t.valor === null && !t.motivo) out.push('total ' + t.id + ' vazio sem o motivo (R-14)');
    if (t.valor !== null && t.motivo) out.push('total ' + t.id + ' com valor e motivo ao mesmo tempo');
    if (t.regra === 'FONTE') {
      // Da função de domínio: a forma aqui (número do tipo do total, ou vazio com o motivo); o valor, nos testes de consistência.
      if (primeira.motivo && t.valor !== null) out.push('total ' + t.id + ' (FONTE): com o motivo ' + primeira.motivo + ' o total é vazio');
      if (t.valor !== null && (typeof t.valor !== 'number' || ((t.tipo === 'inteiro' || t.tipo === 'centavos') && !Number.isInteger(t.valor)))) out.push('total ' + t.id + ' (FONTE): não é um número do tipo ' + t.tipo + ': ' + JSON.stringify(t.valor));
      if (!t.explicacao) out.push('total ' + t.id + ' (FONTE) sem a explicação do que é');
      return;
    }
    const esperado = primeira.motivo ? null : esperadoDoTotal(t, linhas);
    if (t.valor !== esperado) out.push('total ' + t.id + ' (' + t.regra + '): o servidor deu ' + JSON.stringify(t.valor) + ', a conta das ' + linhas.length + ' linha(s) dá ' + JSON.stringify(esperado));
  });
  // Os subtotais: os grupos pelo valor da coluna, na ordem da primeira linha de cada um, e cada total pela regra sobre o grupo.
  if (primeira.subtotais) {
    const ordem = [];
    const grupos = new Map();
    linhas.forEach((l) => {
      const v = l.valores[primeira.subtotais.por];
      const k = v === null || v === undefined ? '\u0000' : String(v);
      if (!grupos.has(k)) { grupos.set(k, { valor: v === undefined ? null : v, linhas: [] }); ordem.push(k); }
      grupos.get(k).linhas.push(l);
    });
    const vindos = primeira.subtotais.grupos || [];
    if (vindos.length !== ordem.length) out.push('subtotais: o servidor deu ' + vindos.length + ' grupo(s), as linhas têm ' + ordem.length);
    ordem.forEach((k, i) => {
      const g = grupos.get(k);
      const s = vindos[i];
      if (!s) return;
      if (s.valor !== g.valor || s.n_linhas !== g.linhas.length) out.push('subtotal ' + i + ': o grupo ' + JSON.stringify([s.valor, s.n_linhas]) + ' × as linhas ' + JSON.stringify([g.valor, g.linhas.length]));
      primeira.totais.forEach((t, j) => {
        const st = s.totais[j];
        const esperado = primeira.motivo ? null : esperadoDoTotal(t, g.linhas);
        if (!st || st.id !== t.id || st.valor !== esperado) out.push('subtotal ' + JSON.stringify(g.valor) + ', total ' + t.id + ': o servidor deu ' + JSON.stringify(st && st.valor) + ', a conta das ' + g.linhas.length + ' linha(s) do grupo dá ' + JSON.stringify(esperado));
        if (st && st.valor === null && !st.motivo) out.push('subtotal ' + JSON.stringify(g.valor) + ', total ' + t.id + ' vazio sem o motivo (R-14)');
      });
    });
  }
  linhas.forEach((l) => {
    primeira.colunas.forEach((c) => {
      const v = l.valores[c.id];
      if (v === null && !(l.motivos && l.motivos[c.id])) out.push('linha ' + l.chave + ', coluna ' + c.id + ': célula vazia sem o motivo (R-14)');
      if (v !== null && NUMERICOS.indexOf(c.tipo) >= 0 && typeof v !== 'number') out.push('linha ' + l.chave + ', coluna ' + c.id + ' (' + c.tipo + '): não é número: ' + JSON.stringify(v));
      if (v !== null && c.tipo === 'data' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) out.push('linha ' + l.chave + ', coluna ' + c.id + ': data fora do formato aaaa-mm-dd: ' + JSON.stringify(v));
      if (v !== null && (c.tipo === 'inteiro' || c.tipo === 'centavos') && !Number.isInteger(v)) out.push('linha ' + l.chave + ', coluna ' + c.id + ' (' + c.tipo + '): não é inteiro: ' + v);
    });
  });
  return out;
}

// ------------------------------------------------------------------ 2. paginação ----
function oraculoPaginacao(s, id, filtros, tamanhos) {
  const out = [];
  const max = catalogo(s).tamanho.maximo;
  const tudo = todasAsPaginas(s, id, filtros, max);
  const chaves = tudo.linhas.map((l) => l.chave);
  if (new Set(chaves).size !== chaves.length) out.push('linhas repetidas na consulta inteira');
  const n = chaves.length;
  (tamanhos || [1, 2, 3, 7, 50]).forEach((t) => {
    if (n / t > 40) return; // páginas demais para o teste: o tamanho maior cobre a mesma regra
    const r = todasAsPaginas(s, id, filtros, t);
    const esperadas = Math.max(1, Math.ceil(n / t));
    if (r.primeira.n_paginas !== esperadas) out.push('tamanho ' + t + ': n_paginas = ' + r.primeira.n_paginas + ', esperado ' + esperadas);
    const ks = r.linhas.map((l) => l.chave);
    if (JSON.stringify(ks) !== JSON.stringify(chaves)) out.push('tamanho ' + t + ': as páginas juntas não dão as mesmas linhas na mesma ordem (' + ks.length + ' × ' + n + ')');
    if (JSON.stringify(r.linhas) !== JSON.stringify(tudo.linhas)) out.push('tamanho ' + t + ': o conteúdo das linhas muda com o tamanho da página');
    r.paginas.forEach((p, i) => {
      if (p.pagina !== i + 1 || p.tamanho !== t) out.push('tamanho ' + t + ': a página ' + (i + 1) + ' respondeu pagina=' + p.pagina + ', tamanho=' + p.tamanho);
      if (p.linhas.length > t) out.push('tamanho ' + t + ': a página ' + (i + 1) + ' veio com ' + p.linhas.length + ' linhas');
      if (JSON.stringify(p.totais) !== JSON.stringify(tudo.primeira.totais) || p.n_linhas !== n) out.push('tamanho ' + t + ': os totais ou o número de linhas da página ' + (i + 1) + ' não são os da consulta inteira');
    });
    const alem = chamar(s, 'relatorio.obter', { id, filtros: filtros || {}, pagina: r.primeira.n_paginas + 1, tamanho: t });
    if (alem.ok || alem.error.code !== 'VALIDATION') out.push('tamanho ' + t + ': a página depois da última não foi recusada com VALIDATION');
  });
  const de_novo = todasAsPaginas(s, id, filtros, max);
  if (JSON.stringify(de_novo.linhas) !== JSON.stringify(tudo.linhas)) out.push('a mesma consulta, de novo, trouxe outra ordem ou outro conteúdo');
  return out;
}

// ------------------------------------------------------------------ 3. tempo ----
/** A consulta inteira (todas as linhas, sem a hora) para a comparação da viagem no tempo. */
function inteira(s, id, filtros) {
  const t = todasAsPaginas(s, id, filtros, 1000);
  return JSON.stringify(Object.assign(semHora(t.primeira), { linhas: t.linhas, pagina: null }));
}
function camposDaData(def, D) {
  if (def.datado === 'D') return { data: D };
  if (def.datado === 'P') return { data_fim: D };
  return {};
}
/**
 * Viagem no tempo (CONTRATOS, seção 46) do relatório `id` na data D: o relógio adiantado não muda a resposta; em D = hoje,
 * sem a data e com a data dão o mesmo; e, quando o teste passa `depois(s)` (fatos com data depois de D e cadastros novos), a
 * resposta em D depois deles é a de antes. Relatório sem data (sem `datado`) fica fora.
 */
function oraculoTempo(s, id, filtros, o) {
  const opc = o || {};
  const def = catalogo(s).relatorios.find((r) => r.id === id);
  if (!def || !def.datado) return [];
  const out = [];
  const D = opc.D;
  const comData = Object.assign({}, filtros || {}, camposDaData(def, D));
  const base = inteira(s, id, comData);
  const agora = s.gas.clock.now;
  s.gas.clock.now = agora + (opc.avancoDias || 400) * 86400000;
  let adiantada;
  try { adiantada = inteira(s, id, comData); } finally { s.gas.clock.now = agora; }
  if (adiantada !== base) out.push('em ' + D + ', a resposta mudou com o relógio adiantado (a data de hoje entrou na resposta)');
  const H = opc.hoje;
  if (H) {
    const semData = inteira(s, id, filtros || {});
    const comHoje = inteira(s, id, Object.assign({}, filtros || {}, camposDaData(def, H)));
    if (semData !== comHoje) out.push('em ' + H + ' (hoje), a consulta sem a data respondeu diferente da consulta com a data');
  }
  if (opc.depois) {
    opc.depois(s);
    const depois = inteira(s, id, comData);
    if (depois !== base) out.push('em ' + D + ', a resposta mudou com fatos depois de D ou cadastro novo (' + (opc.rotuloDepois || 'depois') + ')');
  }
  return out;
}

/**
 * A mesma viagem no tempo para vários relatórios de uma vez: a resposta de cada um em D (o campo da data do relatório), antes
 * e depois de `depois(s)` (fatos com data depois de D e cadastros novos), é a mesma. → lista de problemas.
 */
function oraculoTempoDepois(s, ids, D, depois) {
  const defs = catalogo(s).relatorios;
  const comData = (id) => camposDaData(defs.find((r) => r.id === id), D);
  const antes = ids.map((id) => inteira(s, id, comData(id)));
  depois(s);
  return ids.filter((id, i) => inteira(s, id, comData(id)) !== antes[i]).map((id) => id + ': em ' + D + ', a resposta mudou com fatos depois de D ou cadastro novo');
}

// ------------------------------------------------------------------ 4 e 5. pureza e orçamento ----
/** Conta o que uma consulta (todas as páginas) pede à Sheets API e o que grava. */
function oraculoPurezaEOrcamento(s, id, filtros) {
  const out = [];
  const versao = chamar(s, 'sistema.estado', {}).meta.dataVersion;
  const escritas = s.gas.falhas.escritas();
  const max = catalogo(s).tamanho.maximo;
  let n = 1;
  for (let p = 1; p <= n; p++) {
    const m = s.gas.requisicoes.medir(() => js(s.gas.exec(() => s.G.api({ rota: 'relatorio.obter', dados: { id, filtros: filtros || {}, pagina: p, tamanho: max } }))));
    if (!m.valor.ok) { out.push('página ' + p + ' recusada: ' + JSON.stringify(m.valor.error)); break; }
    n = m.valor.data.n_paginas;
    if (m.gravacoes || m.drive.gravacoes) out.push('página ' + p + ': a consulta gravou (' + m.gravacoes + ' gravação(ões) da Sheets API, ' + m.drive.gravacoes + ' do Drive)');
    if (m.leituras > 2) out.push('página ' + p + ': ' + m.leituras + ' leituras da Sheets API (o teto da consulta é 2: a estrutura e o lote) ' + JSON.stringify(m.porMetodo));
    Object.keys(m.porAba).forEach((aba) => { if (m.porAba[aba] > 1) out.push('página ' + p + ': a aba ' + aba + ' foi lida ' + m.porAba[aba] + ' vezes (no máximo uma)'); });
    if (!Object.keys(m.porAba).length) out.push('página ' + p + ': nenhuma aba lida pela Sheets API (o medidor não viu o lote)');
  }
  if (s.gas.falhas.escritas() !== escritas) out.push('a consulta escreveu na planilha (' + (s.gas.falhas.escritas() - escritas) + ' escrita(s))');
  if (chamar(s, 'sistema.estado', {}).meta.dataVersion !== versao) out.push('a versão dos dados mudou com a consulta');
  return out;
}

// ------------------------------------------------------------------ 6. CSV ----
/** As linhas de um CSV com ";" e aspas (o formato do Exportar.csv), sem o BOM. */
function lerCsv(texto) {
  const linhas = [];
  let campo = '';
  let linha = [];
  let aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') aspas = false; else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === ';') { linha.push(campo); campo = ''; }
    else if (c === '\r' && texto[i + 1] === '\n') { linha.push(campo); linhas.push(linha); linha = []; campo = ''; i++; }
    else campo += c;
  }
  if (campo !== '' || linha.length) { linha.push(campo); linhas.push(linha); }
  return linhas;
}
const br = (d) => d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4);
function centavosTexto(c) {
  const a = Math.abs(c);
  return (c < 0 ? '-' : '') + Math.floor(a / 100) + ',' + String(a % 100).padStart(2, '0');
}
/** A célula do arquivo sem o apóstrofo do saneamento (só quando ele protege um começo perigoso). */
function desneutralizar(t) {
  return t.charAt(0) === "'" && PERIGO.test(t.slice(1)) ? t.slice(1) : t;
}
function confereCelula(tipo, v, cel) {
  if (v === null || v === undefined) return cel === '';
  const t = desneutralizar(cel);
  if (tipo === 'texto') return t === String(v);
  if (tipo === 'data') return t === br(v);
  if (tipo === 'centavos') return t === centavosTexto(v);
  return /^-?\d+(,\d+)?$/.test(t) && Number(t.replace(',', '.')) === v;
}
/** O CSV que o aparelho monta (Reports.html: TelaRelatorios.csv) com a primeira página e todas as linhas. */
function csvDoCliente(c, primeira, linhas) {
  return c.TelaRelatorios.csv(primeira, linhas);
}
/**
 * O CSV × relatorio.obter: BOM, CRLF e ";"; o cabeçalho (título, "Filtros: ...", "Dados de dd/mm/aaaa hh:mm" e os avisos), a
 * linha dos rótulos das colunas, uma linha por linha da consulta (na ordem, com cada célula = o valor do servidor no formato
 * do tipo), os totais (rótulo e valor do servidor; vazio com o motivo) e nenhuma célula perigosa.
 */
function oraculoCsv(texto, primeira, linhas) {
  const out = [];
  if (texto.charAt(0) !== '﻿') out.push('o CSV não começa com o BOM');
  if (/[^\r]\n/.test(texto)) out.push('o CSV tem quebra de linha sem CR (o Excel em pt-BR espera CRLF)');
  const ls = lerCsv(texto.replace(/^﻿/, ''));
  const vazia = (l) => l.length === 1 && l[0] === '';
  let i = 0;
  const pre = [];
  while (i < ls.length && !vazia(ls[i])) { pre.push(ls[i].join(';')); i++; }
  i++;
  const esperadoPre = [primeira.titulo, 'Filtros: ' + primeira.filtros.map((f) => f.rotulo + ': ' + f.texto).join('; '), 'Dados de ' + primeira.gerado_em_local].concat(primeira.avisos.map((a) => 'Aviso: ' + a.mensagem));
  if (JSON.stringify(pre.map(desneutralizar)) !== JSON.stringify(esperadoPre)) out.push('cabeçalho do CSV ' + JSON.stringify(pre) + ' × esperado ' + JSON.stringify(esperadoPre));
  const cab = ls[i] || [];
  if (JSON.stringify(cab) !== JSON.stringify(primeira.colunas.map((c) => c.rotulo))) out.push('rótulos das colunas ' + JSON.stringify(cab));
  i++;
  const dados = [];
  while (i < ls.length && !vazia(ls[i])) { dados.push(ls[i]); i++; }
  if (dados.length !== linhas.length || dados.length !== primeira.n_linhas) out.push('o CSV tem ' + dados.length + ' linha(s) de dados; a consulta, ' + primeira.n_linhas);
  dados.forEach((cels, k) => {
    const l = linhas[k];
    if (!l) return;
    if (cels.length !== primeira.colunas.length) out.push('linha ' + (k + 1) + ' do CSV com ' + cels.length + ' células');
    primeira.colunas.forEach((c, j) => {
      if (!confereCelula(c.tipo, l.valores[c.id], cels[j] === undefined ? '' : cels[j])) out.push('linha ' + (k + 1) + ', coluna ' + c.rotulo + ': no CSV ' + JSON.stringify(cels[j]) + ', na consulta ' + JSON.stringify(l.valores[c.id]));
    });
  });
  i++;
  const rod = ls.slice(i);
  if (!rod.length || rod[0][0] !== 'Totais') out.push('o CSV não traz a seção "Totais" depois das linhas');
  primeira.totais.forEach((t, k) => {
    const r = rod[k + 1] || [];
    const nota = t.valor === null ? '(' + (primeira.motivos[t.motivo] || t.motivo) + ')' : t.estimado ? 'estimado' : undefined;
    if (r[0] !== t.rotulo || !confereCelula(t.tipo, t.valor, r[1] === undefined ? '' : r[1]) || r[2] !== nota) out.push('total ' + t.rotulo + ': no CSV ' + JSON.stringify(r) + ', na consulta ' + JSON.stringify([t.valor, t.motivo, t.estimado]));
  });
  // Os subtotais (CONTRATOS, seção 72): "Subtotais por <rótulo>", a linha dos rótulos e uma linha por grupo, com os valores do servidor.
  if (primeira.subtotais && primeira.subtotais.grupos.length) {
    const b = primeira.totais.length + 1;
    const cab2 = [primeira.subtotais.rotulo].concat(primeira.totais.map((t) => t.rotulo));
    if (!rod[b] || rod[b].join('') !== '' || !rod[b + 1] || rod[b + 1][0] !== 'Subtotais por ' + primeira.subtotais.rotulo.toLowerCase()) out.push('o CSV não traz a seção dos subtotais depois dos totais: ' + JSON.stringify(rod.slice(b, b + 2)));
    else if (JSON.stringify(rod[b + 2]) !== JSON.stringify(cab2)) out.push('rótulos dos subtotais ' + JSON.stringify(rod[b + 2]) + ' × ' + JSON.stringify(cab2));
    primeira.subtotais.grupos.forEach((g, i) => {
      const r = rod[b + 3 + i] || [];
      const nome = g.valor === null ? '(sem ' + primeira.subtotais.rotulo.toLowerCase() + ')' : String(g.valor);
      const ok = desneutralizar(r[0] || '') === nome && primeira.totais.every((t, j) => confereCelula(t.tipo, g.totais[j].valor, r[j + 1] === undefined ? '' : r[j + 1]));
      if (!ok) out.push('subtotal ' + nome + ': no CSV ' + JSON.stringify(r) + ', na consulta ' + JSON.stringify(g.totais.map((t) => t.valor)));
    });
  }
  ls.forEach((l, k) => l.forEach((cel) => { if (PERIGO.test(cel) && !NUMERO_BR.test(cel)) out.push('linha ' + (k + 1) + ' do CSV: célula que o Excel leria como fórmula: ' + JSON.stringify(cel)); }));
  return out;
}

// ------------------------------------------------------------------ todos ----
/**
 * Os seis oráculos no relatório `id` com os filtros: {totais, paginacao, tempo, pureza, csv} (listas de problemas). o: {D,
 * hoje, depois, rotuloDepois (a viagem no tempo), tamanhos (paginação), cliente (o aparelho no vm, para o CSV)}.
 */
function todosOsOraculos(s, id, filtros, o) {
  const opc = o || {};
  const max = catalogo(s).tamanho.maximo;
  const t = todasAsPaginas(s, id, filtros, max);
  const c = opc.cliente || cliente(s);
  const r = {
    totais: oraculoTotais(t.primeira, t.linhas),
    paginacao: oraculoPaginacao(s, id, filtros, opc.tamanhos),
    pureza: oraculoPurezaEOrcamento(s, id, filtros),
    csv: oraculoCsv(csvDoCliente(c, t.primeira, t.linhas), t.primeira, t.linhas),
  };
  r.tempo = opc.D ? oraculoTempo(s, id, filtros, opc) : [];
  return r;
}
function semProblemas(r, rotulo) {
  Object.keys(r).forEach((k) => assert.deepEqual(r[k], [], rotulo + ': oráculo ' + k));
}

// ------------------------------------------------------------------ massas ----
function ok(env, rotulo) {
  assert.equal(env.ok, true, (rotulo || '') + ': ' + JSON.stringify(env.error));
  return env.data;
}
function cmd(s, rota, dados, chave, extra) {
  return ok(js(s.gas.exec(() => s.G.api(Object.assign({ rota, dados, idempotencyKey: chave }, extra || {})))), rota + ' ' + chave);
}
/**
 * A base do CT-08 (09, seção CT-08: 100 animais no marco zero, 60 no Pasto A e 40 no B; 2 nascimentos em 15/01, 10
 * transferidos de A para B em 01/02, 5 vendidos do B em 20/02, 1 morte em 10/03: 96 cabeças em 31/03) e, com `ct16`, o
 * animal de nome "=SOMA(A1)" e brinco "0012" (09, CT-16: 97 linhas no Inventário atual). → {ids, extra}.
 */
function massaCt08(s, o) {
  const opc = o || {};
  const animais = [];
  for (let i = 1; i <= 100; i++) animais.push(S.bicho({ brinco: String(800 + i), sexo: i % 2 ? 'F' : 'M', pasto_destino_id: i <= 60 ? S.PASTOS.A : S.PASTOS.B, data_nascimento: '2022-01-01', data_nascimento_confianca: 'ESTIMADA' }));
  if (opc.ct16) animais.push(S.bicho({ brinco: '0012', nome: '=SOMA(A1)', sexo: 'F', pasto_destino_id: S.PASTOS.B, data_nascimento: '2023-05-10', data_nascimento_confianca: 'CONFIRMADA' }));
  const ent = cmd(s, 'evento.registrar', S.entradaInicial(animais), 'ct08-d0').animais;
  const noA = ent.slice(0, 60).map((a) => a.animal_id);
  const noB = ent.slice(60, 100).map((a) => a.animal_id);
  const femeasA = ent.slice(0, 60).filter((a) => a.sexo === 'F').map((a) => a.animal_id);
  cmd(s, 'evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2026-01-15' }, animais: [{ animal_id: femeasA[0] }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'F' }] }, 'ct08-n1');
  cmd(s, 'evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: '2026-01-15' }, animais: [{ animal_id: femeasA[1] }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'M' }] }, 'ct08-n2');
  cmd(s, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-02-01', pasto_origem_id: S.PASTOS.A, pasto_destino_id: S.PASTOS.B }, animais: noA.slice(10, 20).map((animal_id) => ({ animal_id })) }, 'ct08-t');
  const comp = cmd(s, 'parceiro.salvar', { campos: { nome: 'Comprador', tipos: 'COMPRADOR' } }, 'ct08-p').partner_id;
  cmd(s, 'evento.registrar', { tipo: 'VENDA', campos: { event_date: '2026-02-20', partner_id: comp, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: 2000000 }, animais: noB.slice(0, 5).map((animal_id) => ({ animal_id })), parcelas: [{ data_vencimento: '2026-02-20' }] }, 'ct08-v');
  cmd(s, 'evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-03-10', causa: 'DOENCA' }, animais: [{ animal_id: noA[30] }] }, 'ct08-m');
  return { ent, noA, noB, comprador: comp, ct16: opc.ct16 ? ent[100] : null };
}
const categoria = (s, codigo) => s.tabela('CATEGORIAS').find((c) => c.codigo === codigo).category_id;
/**
 * Massa variada para o Inventário atual (os casos do peso vigente e das células vazias). No marco zero (01/01/2026): 0457
 * (fêmea de 02/2022, Pasto A, 400 kg na balança), 12 (macho de 03/2025, Pasto A, 210 kg por estimativa visual), uma fêmea sem
 * brinco de 09/2025 no Pasto B sem peso, 77 (macho sem data de nascimento, Pasto B, 380 kg na balança), 0391 (fêmea de 05/2022,
 * Pasto B, sem peso), 0600 (macho de 02/2025, Pasto A, sem peso) e 0700 (fêmea de 03/2021, Pasto A, sem peso). O garrote com
 * peso de referência de 280 kg; 12 transferido para o B em 01/06/2026; 0391 morta em 01/08/2026; pesagem em 01/10/2026 (0457:
 * 430 kg; a sem brinco: 150 kg). → {ent, id(brinco | null para a sem brinco)}.
 */
function massaVariada(s) {
  const ent = cmd(s, 'evento.registrar', S.entradaInicial([
    S.bicho({ brinco: '0457', nome: 'Mimosa', data_nascimento: '2022-02-02', data_nascimento_confianca: 'CONFIRMADA', peso: 400, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: '12', sexo: 'M', data_nascimento: '2025-03-01', data_nascimento_confianca: 'CONFIRMADA', peso: 210, metodo_pesagem: 'ESTIMATIVA_VISUAL' }),
    S.bicho({ pasto_destino_id: S.PASTOS.B, data_nascimento: '2025-09-12', data_nascimento_confianca: 'CONFIRMADA' }),
    S.bicho({ brinco: '77', sexo: 'M', pasto_destino_id: S.PASTOS.B, peso: 380, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: '0391', pasto_destino_id: S.PASTOS.B, data_nascimento: '2022-05-10', data_nascimento_confianca: 'ESTIMADA' }),
    S.bicho({ brinco: '0600', sexo: 'M', data_nascimento: '2025-02-01', data_nascimento_confianca: 'CONFIRMADA' }),
    S.bicho({ brinco: '0700', data_nascimento: '2021-03-01', data_nascimento_confianca: 'ESTIMADA' }),
  ]), 'var-d0').animais;
  const id = (b) => (b === null ? ent.find((a) => !a.brinco) : ent.find((a) => a.brinco === b)).animal_id;
  cmd(s, 'categoria.salvar', { category_id: categoria(s, 'GARROTE'), campos: { peso_referencia_kg: 280 }, justificativa: 'Peso de referência do garrote' }, 'var-cat');
  cmd(s, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-06-01', pasto_origem_id: S.PASTOS.A, pasto_destino_id: S.PASTOS.B }, animais: [{ animal_id: id('12') }] }, 'var-t');
  cmd(s, 'evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-08-01', causa: 'DOENCA' }, animais: [{ animal_id: id('0391') }] }, 'var-m');
  cmd(s, 'evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-10-01', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: id('0457'), peso: 430 }, { animal_id: id(null), peso: 150 }] }, 'var-pes');
  return { ent, id };
}

/**
 * Massa dos relatórios 2 a 9 (CONTRATOS, seção 72). No marco zero (01/01/2026): 101 (fêmea de 03/2020, Pasto A, 450 kg), 102
 * (fêmea de 05/2019, Pasto A, 420 kg), 900 (touro de 2018, Pasto A, 700 kg), 201 (macho de 10/01/2025, Pasto B, 250 kg), 202 (macho
 * de 10/02/2025, Pasto B, 240 kg por estimativa visual) e 301 (fêmea de 03/2025, Pasto B, sem peso). Pasto A com 20 ha e capacidade
 * de 1,5 UA/ha; Pasto B com 10 ha e 10 cabeças; a propriedade "Sítio Novo" com o Pasto C (5 ha, sem capacidade). Fatos: parto da
 * 101 em 10/02 (pai 900: a 401, fêmea de 32 kg, e um natimorto); parto da 102 em 15/03 (macho sem brinco e sem peso); pesagens em
 * 01/03 (201: 280; 202: 262; 101: 440), 20/03 (201: 290, intervalo curto) e 01/06 (201: 320; 202: 300; 101: 445; 501: 310; 502:
 * 305); 202 do B para o A em 01/04; compra de 501 e 502 (290 e 310 kg) por kg vivo do "Agropecuária Rio Novo" para o Pasto C em
 * 01/05 (Sítio Novo; R$ 6.000,00 e frete de R$ 300,00); compra da 601 por cabeça da "Fazenda Vizinha" para o Pasto A em 20/05
 * (R$ 2.500,00, corrigida para R$ 2.600,00); transferência da 301 em 10/06 estornada; manutenção do Pasto C de R$ 100,00 (junho)
 * rateada por cabeça em 02/07; venda da 201 ao "Frigorífico Norte" em 01/07 por arroba de carcaça (330 kg vivos, 170 kg de
 * carcaça, R$ 300,00/@, bruto R$ 3.400,00, Funrural de R$ 51,00 retido); morte da 202 em 01/08; pesagem da 101 em 01/09 (460,
 * corrigida para 465); pesagem do 900 em 01/10 (720) estornada. → {id (brinco → animal_id), sitio, pc, forn, forn2, frig, ev}.
 */
function massaRelatorios(s) {
  const ent = cmd(s, 'evento.registrar', S.entradaInicial([
    S.bicho({ brinco: '101', data_nascimento: '2020-03-01', data_nascimento_confianca: 'CONFIRMADA', peso: 450, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: '102', data_nascimento: '2019-05-01', data_nascimento_confianca: 'ESTIMADA', peso: 420, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: '900', sexo: 'M', reprodutor: true, data_nascimento: '2018-01-01', data_nascimento_confianca: 'ESTIMADA', peso: 700, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: '201', sexo: 'M', pasto_destino_id: S.PASTOS.B, data_nascimento: '2025-01-10', data_nascimento_confianca: 'CONFIRMADA', peso: 250, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: '202', sexo: 'M', pasto_destino_id: S.PASTOS.B, data_nascimento: '2025-02-10', data_nascimento_confianca: 'CONFIRMADA', peso: 240, metodo_pesagem: 'ESTIMATIVA_VISUAL' }),
    S.bicho({ brinco: '301', pasto_destino_id: S.PASTOS.B, data_nascimento: '2025-03-01', data_nascimento_confianca: 'CONFIRMADA' }),
  ]), 'rel-d0').animais;
  const id = {};
  ent.forEach((a) => { id[a.brinco] = a.animal_id; });
  cmd(s, 'pasto.salvar', { pasture_id: S.PASTOS.A, campos: { area_hectares: 20, capacidade_estimada_ua_ha: 1.5 }, justificativa: 'Área medida' }, 'rel-pa');
  cmd(s, 'pasto.salvar', { pasture_id: S.PASTOS.B, campos: { area_hectares: 10, capacidade_estimada_cabecas: 10 }, justificativa: 'Área medida' }, 'rel-pb');
  const sitio = cmd(s, 'propriedade.salvar', { campos: { nome: 'Sítio Novo', status: 'ATIVO' } }, 'rel-prop').property_id;
  const pc = cmd(s, 'pasto.salvar', { campos: { property_id: sitio, nome: 'Pasto C', posse: 'PROPRIO', status: 'ATIVO', area_hectares: 5 } }, 'rel-pc').pasture_id;
  const forn = cmd(s, 'parceiro.salvar', { campos: { nome: 'Agropecuária Rio Novo', tipos: 'FORNECEDOR' } }, 'rel-forn').partner_id;
  const forn2 = cmd(s, 'parceiro.salvar', { campos: { nome: 'Fazenda Vizinha', tipos: 'FORNECEDOR' } }, 'rel-forn2').partner_id;
  const frig = cmd(s, 'parceiro.salvar', { campos: { nome: 'Frigorífico Norte', tipos: 'COMPRADOR' } }, 'rel-frig').partner_id;
  const ev = {};
  const reg = (k, d) => { ev[k] = cmd(s, 'evento.registrar', d, 'rel-' + k); return ev[k]; };
  const pesagem = (k, data, itens) => reg(k, { tipo: 'PESAGEM', campos: { event_date: data, tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: itens.map((x) => ({ animal_id: id[x[0]], peso: x[1] })) });
  reg('n1', { tipo: 'NASCIMENTO', campos: { event_date: '2026-02-10', pai_id: id['900'], pai_confianca: 'CONFIRMADA' }, animais: [{ animal_id: id['101'] }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'F', brinco: '401', peso: 32, metodo_pesagem: 'BALANCA' }, { situacao_nascimento: 'NATIMORTO' }] });
  id['401'] = ev.n1.animais.find((a) => a.brinco === '401').animal_id;
  reg('n2', { tipo: 'NASCIMENTO', campos: { event_date: '2026-03-15' }, animais: [{ animal_id: id['102'] }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'M' }] });
  id.cria102 = ev.n2.animais.find((a) => a.animal_id !== id['102']).animal_id;
  pesagem('p1', '2026-03-01', [['201', 280], ['202', 262], ['101', 440]]);
  pesagem('p2', '2026-03-20', [['201', 290]]);
  reg('t1', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-04-01', pasto_origem_id: S.PASTOS.B, pasto_destino_id: S.PASTOS.A }, animais: [{ animal_id: id['202'] }] });
  const garrote = (brinco, peso) => ({ brinco, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 14, peso, metodo_pesagem: 'BALANCA' });
  reg('c1', { tipo: 'COMPRA', campos: { event_date: '2026-05-01', property_id: sitio, partner_id: forn, pasto_destino_id: pc, modalidade: 'KG_VIVO', preco_unitario: 1000, valor_animais: 600000, peso_total_kg: 600 }, animais: [garrote('501', 290), garrote('502', 310)], custos: [{ tipo: 'FRETE', valor: 30000 }], parcelas: [{ data_vencimento: '2026-05-01' }] });
  const c2 = { tipo: 'COMPRA', campos: { event_date: '2026-05-20', partner_id: forn2, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 250000, valor_animais: 250000 }, animais: [{ brinco: '601', sexo: 'F', idade_meses: 20 }], parcelas: [{ data_vencimento: '2026-05-20' }] };
  reg('c2', c2);
  ev.c1.animais.concat(ev.c2.animais).forEach((a) => { id[a.brinco] = a.animal_id; });
  const c2k = JSON.parse(JSON.stringify(c2));
  c2k.animais[0].animal_id = id['601'];
  Object.assign(c2k.campos, { preco_unitario: 260000, valor_animais: 260000 });
  ev.c2c = cmd(s, 'evento.corrigir', Object.assign(c2k, { event_id: ev.c2.event_id, justificativa: 'Preço conferido na nota' }), 'rel-c2c');
  pesagem('p3', '2026-06-01', [['201', 320], ['202', 300], ['101', 445], ['501', 310], ['502', 305]]);
  reg('t2', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-06-10', pasto_origem_id: S.PASTOS.B, pasto_destino_id: S.PASTOS.A }, animais: [{ animal_id: id['301'] }] });
  cmd(s, 'evento.estornar', { event_id: ev.t2.event_id, justificativa: 'Lançada errada' }, 'rel-est-t2');
  reg('lf', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-06-01', conta_id: s.tabela('PLANO_CONTAS').find((c) => c.codigo === 'MANUTENCAO_PASTOS').conta_id, valor: 10000, pasture_id: pc, competencia_inicio: '2026-06-01', competencia_fim: '2026-06-30', descricao: 'Cerca do Pasto C' }, parcelas: [{ data_vencimento: '2026-06-30', pago_em: '2026-06-30' }] });
  ev.finLf = s.tabela('FINANCEIRO').find((f) => f.event_id === ev.lf.event_id).financial_id;
  reg('rt', { tipo: 'RATEIO', campos: { event_date: '2026-07-02', financial_id: ev.finLf, criterio: 'CABECAS', escopo_tipo: 'PASTO', pasture_id: pc } });
  reg('v1', { tipo: 'VENDA', campos: { event_date: '2026-07-01', partner_id: frig, finalidade: 'ABATE', modalidade: 'ARROBA', base_peso: 'CARCACA', preco_unitario: 30000, valor_bruto: 340000 }, animais: [{ animal_id: id['201'], peso: 330, peso_carcaca_kg: 170 }], parcelas: [{ data_vencimento: '2026-07-31' }], deducoes: [{ tipo: 'FUNRURAL', valor: 5100, retida_pelo_comprador: true }] });
  reg('m1', { tipo: 'MORTE', campos: { event_date: '2026-08-01', causa: 'DOENCA' }, animais: [{ animal_id: id['202'] }] });
  const p4 = pesagem('p4', '2026-09-01', [['101', 460]]);
  ev.p4c = cmd(s, 'evento.corrigir', { tipo: 'PESAGEM', event_id: p4.event_id, justificativa: 'Peso lido errado', campos: { event_date: '2026-09-01', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: id['101'], peso: 465 }] }, 'rel-p4c');
  const p5 = pesagem('p5', '2026-10-01', [['900', 720]]);
  cmd(s, 'evento.estornar', { event_id: p5.event_id, justificativa: 'Balança descalibrada' }, 'rel-est-p5');
  return { id, sitio, pc, forn, forn2, frig, ev };
}

module.exports = {
  chamar, obter, catalogo, todasAsPaginas, semHora, arred, lerCsv, csvDoCliente,
  oraculoTotais, esperadoDoTotal, oraculoPaginacao, oraculoTempo, oraculoTempoDepois, inteira, oraculoPurezaEOrcamento, oraculoCsv, todosOsOraculos, semProblemas,
  massaCt08, massaVariada, massaRelatorios, categoria, cmd, ok,
};
