'use strict';
/**
 * Aceitação da Fase 5 (f), nível 3 (Playwright, sem instalar nada): a interface a 360 e a 1280 px e a acessibilidade do painel
 * (Início), dos relatórios e da exportação, na massa conhecida dos relatórios (tests/apoio-relatorios-10a17.js, massa1017).
 * O que se confere, medido na página montada (não no código-fonte):
 *  - rótulo: todo campo visível (filtro, data, lista) tem nome acessível (label, aria-label ou aria-labelledby, com texto); todo
 *    botão e link também;
 *  - teclado: a ordem do Tab é a ordem do documento (nenhum tabindex positivo; cada elemento focável visível é alcançado, na
 *    ordem), sem voltar para cima e para a esquerda; cada foco é visível (contorno de 2 px ou mais com contraste ≥ 3:1 com o
 *    fundo); a 360 px a folha dos filtros abre pelo teclado, prende o foco e devolve o foco ao botão no Esc;
 *  - contraste (a razão de WCAG 2.1, calculada com as cores computadas): todo texto visível da tela — cartões, gráficos,
 *    tabelas, rótulos, notas — ≥ 4,5:1 com o fundo efetivo (≥ 3:1 no texto grande); as marcas do kit de gráficos (barras,
 *    linhas, pontos, amostras da legenda) ≥ 3:1 com o fundo (1.4.11);
 *  - SVG: todo gráfico tem role="img" e aria-labelledby apontando o <title> e o <desc> dele, com texto; o SVG decorativo é
 *    aria-hidden;
 *  - tabela: legenda (caption ou aria-label) e todo <th> com scope (col no cabeçalho, row na linha);
 *  - estados anunciados (aria-live): o carregando (role=status), o pronto ("Dados de", numa região viva que já estava na tela),
 *    o erro (role=alert), o vazio e os estados da exportação (gerando, pronto, erro) numa região viva.
 * Roda por `npm run ui:check`.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./apoio');
const R = require('../apoio-relatorios');
const { massa1017 } = require('../apoio-relatorios-10a17');

test.after(() => A.fecharBrowser());

const HOJE = Date.parse('2026-11-13T14:00:00Z');

/**
 * A auditoria da página (no navegador): rótulos, SVG, tabelas, tabindex positivo e contraste, no escopo dado. Devolve {rotulos,
 * svgs, tabelas, tabindex, contraste: {problemas, minTexto, minGrafico, nTexto, nGrafico}, nCampos, nSvgs, nTabelas}.
 */
function auditar(escopo) {
  const raiz = document.querySelector(escopo) || document.body;
  const visivel = (el) => {
    if (!el || !el.isConnected) return false;
    if (el.closest('[hidden], [inert], .oculto-visual, details:not([open]) > :not(summary)')) return false;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
  };
  const texto = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
  const nomeAcessivel = (el) => {
    if (el.getAttribute('aria-labelledby')) return el.getAttribute('aria-labelledby').split(/\s+/).map((i) => texto(document.getElementById(i))).join(' ').trim();
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label').trim();
    if (el.labels && el.labels.length) return Array.from(el.labels).map(texto).join(' ').trim();
    if (/^(BUTTON|A|SUMMARY)$/.test(el.tagName)) return (texto(el) || (el.querySelector('img[alt]') ? el.querySelector('img[alt]').alt : '') || el.title || '').trim();
    return '';
  };
  const desc = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : '') + ' "' + texto(el).slice(0, 30) + '"';
  const out = { rotulos: [], svgs: [], tabelas: [], tabindex: [], nCampos: 0, nSvgs: 0, nTabelas: 0 };
  // Rótulos: campos, botões e links.
  raiz.querySelectorAll('input:not([type=hidden]), select, textarea, button, a[href], summary').forEach((el) => {
    if (!visivel(el) && !(el.matches('input[type=checkbox], input[type=radio]') && visivel(el.closest('label') || el))) return;
    if (el.matches('input, select, textarea')) out.nCampos++;
    if (!nomeAcessivel(el)) out.rotulos.push('sem nome acessível: ' + desc(el));
  });
  document.querySelectorAll('[tabindex]').forEach((el) => { if (Number(el.getAttribute('tabindex')) > 0) out.tabindex.push(desc(el) + ' tabindex=' + el.getAttribute('tabindex')); });
  // SVG: gráfico com role=img, title e desc ligados; o resto decorativo (aria-hidden).
  raiz.querySelectorAll('svg').forEach((svg) => {
    if (svg.parentElement && svg.parentElement.closest('svg')) return;
    out.nSvgs++;
    if (svg.getAttribute('aria-hidden') === 'true') {
      if (svg.querySelector('title, desc') || svg.getAttribute('role') === 'img') out.svgs.push('SVG escondido do leitor com título: ' + desc(svg.parentElement));
      return;
    }
    const ids = (svg.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
    const t = svg.querySelector(':scope > title');
    const d = svg.querySelector(':scope > desc');
    if (svg.getAttribute('role') !== 'img') out.svgs.push('SVG sem role=img: ' + desc(svg.parentElement));
    if (!t || !texto(t) || ids[0] !== t.id) out.svgs.push('SVG sem <title> ligado: ' + desc(svg.parentElement));
    if (!d || !texto(d) || ids[1] !== d.id) out.svgs.push('SVG sem <desc> ligado: ' + desc(svg.parentElement));
  });
  // Tabelas: legenda e escopo de cada th.
  raiz.querySelectorAll('table').forEach((tab) => {
    out.nTabelas++;
    const legenda = texto(tab.querySelector(':scope > caption')) || tab.getAttribute('aria-label') || (tab.getAttribute('aria-labelledby') ? texto(document.getElementById(tab.getAttribute('aria-labelledby'))) : '');
    if (!legenda) out.tabelas.push('tabela sem legenda: ' + desc(tab.parentElement));
    if (!tab.querySelector('thead th')) out.tabelas.push('tabela sem cabeçalho de coluna: ' + legenda);
    tab.querySelectorAll('th').forEach((th) => {
      const esperado = th.closest('thead') ? 'col' : 'row';
      if (th.getAttribute('scope') !== esperado) out.tabelas.push('th sem scope=' + esperado + ': "' + texto(th).slice(0, 30) + '" em ' + legenda);
    });
    tab.querySelectorAll('tbody tr').forEach((tr) => { if (!tr.querySelector('th[scope=row]') && tr.children.length > 1) out.tabelas.push('linha sem cabeçalho de linha em ' + legenda + ': ' + texto(tr).slice(0, 40)); });
  });
  // Contraste (WCAG 2.1): a luminância relativa das cores computadas, com o fundo efetivo (os fundos semitransparentes compostos).
  const rgba = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const compor = (cima, baixo) => { const a = cima[3]; return [0, 1, 2].map((i) => cima[i] * a + baixo[i] * (1 - a)).concat([1]); };
  const fundoDe = (el) => {
    const camadas = [];
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const c = rgba(getComputedStyle(e).backgroundColor);
      if (c && c[3] > 0) { camadas.push(c); if (c[3] >= 1) break; }
    }
    let cor = [255, 255, 255, 1];
    for (let i = camadas.length - 1; i >= 0; i--) cor = compor(camadas[i], cor);
    return cor;
  };
  const lum = (c) => [0, 1, 2].map((i) => c[i] / 255).map((x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4))).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
  const razao = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, k) => k - m); return (x + 0.05) / (y + 0.05); };
  const cont = { problemas: [], minTexto: 99, minGrafico: 99, nTexto: 0, nGrafico: 0 };
  // O fundo de um texto do SVG: a forma desenhada sob o centro dele (a barra, para o rótulo de dentro), senão o fundo do SVG.
  const fundoSvg = (el) => {
    const svg = el.closest('svg');
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let cor = fundoDe(svg);
    svg.querySelectorAll('rect, path, circle, polygon').forEach((f) => {
      if (f === el || f.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING) return;
      const b = f.getBoundingClientRect();
      const fill = rgba(getComputedStyle(f).fill);
      if (fill && fill[3] > 0 && getComputedStyle(f).fill !== 'none' && cx >= b.left && cx <= b.right && cy >= b.top && cy <= b.bottom && b.width > 2 && b.height > 2) cor = compor(fill, cor);
    });
    return cor;
  };
  const vistos = new Set();
  const andar = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  for (let n = andar.nextNode(); n; n = andar.nextNode()) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement;
    if (!el || vistos.has(el) || /^(SCRIPT|STYLE|TITLE|DESC|OPTION)$/.test(el.tagName)) continue;
    vistos.add(el);
    if (!visivel(el) || el.closest('[aria-hidden="true"]:not(svg *), [disabled], [aria-disabled="true"]')) continue;
    const cs = getComputedStyle(el);
    const noSvg = !!el.closest('svg');
    const cor = rgba(noSvg ? cs.fill : cs.color);
    if (!cor || cor[3] === 0) continue;
    const fundo = noSvg ? fundoSvg(el) : fundoDe(el);
    const r = razao(compor(cor, fundo), fundo);
    const px = parseFloat(cs.fontSize);
    const grande = px >= 24 || (px >= 18.66 && Number(cs.fontWeight) >= 700);
    const min = grande ? 3 : 4.5;
    cont.nTexto++;
    cont.minTexto = Math.min(cont.minTexto, r);
    if (r < min - 0.005) cont.problemas.push('texto ' + r.toFixed(2) + ':1 (mínimo ' + min + '): ' + desc(el) + ' ' + cs.color + (noSvg ? ' fill ' + cs.fill : '') + ' sobre ' + fundo.slice(0, 3));
  }
  // As marcas do kit de gráficos e as amostras da legenda: ≥ 3:1 com o fundo (1.4.11, objeto gráfico).
  raiz.querySelectorAll('svg [class*="grafico-serie-"]').forEach((f) => {
    if (!visivel(f.closest('svg'))) return;
    const cs = getComputedStyle(f);
    const cor = rgba(cs.fill !== 'none' && !/linha|projecao/.test(f.getAttribute('class')) ? cs.fill : cs.stroke);
    if (!cor) return;
    const fundo = fundoDe(f.closest('svg'));
    const r = razao(compor(cor, fundo), fundo);
    cont.nGrafico++;
    cont.minGrafico = Math.min(cont.minGrafico, r);
    if (r < 3) cont.problemas.push('marca do gráfico ' + r.toFixed(2) + ':1: ' + f.getAttribute('class'));
  });
  raiz.querySelectorAll('.grafico-legenda .amostra').forEach((sw) => {
    if (!visivel(sw)) return;
    const cor = rgba(getComputedStyle(sw).backgroundColor);
    const fundo = fundoDe(sw.parentElement);
    const r = razao(compor(cor, fundo), fundo);
    cont.nGrafico++;
    cont.minGrafico = Math.min(cont.minGrafico, r);
    if (r < 3) cont.problemas.push('amostra da legenda ' + r.toFixed(2) + ':1');
  });
  out.contraste = cont;
  return out;
}

/** A ordem do Tab: os elementos focáveis visíveis em ordem de documento, e o que o Tab de fato visita (com o estilo do foco). */
async function percorrerTab(page) {
  const lista = await page.evaluate(() => {
    const visivel = (el) => {
      if (el.closest('[hidden], [inert], details:not([open]) > :not(summary)')) return false;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
    };
    const els = Array.from(document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex]'))
      .filter((el) => !el.disabled && el.getAttribute('tabindex') !== '-1' && visivel(el) && !(el.matches('input[type=radio]') && !el.checked && document.querySelector('input[type=radio][name="' + el.name + '"]:checked')));
    els.forEach((el, i) => { el.dataset.a11yTab = String(i); });
    return els.length;
  });
  // O ponto de partida do Tab no começo do documento: um marcador focável por script (tabindex=-1) antes de tudo, tirado depois.
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    const m = document.createElement('span');
    m.tabIndex = -1;
    m.id = 'a11y-inicio';
    document.body.insertBefore(m, document.body.firstChild);
    m.focus();
  });
  // O campo de data tem paradas internas (dia, mês, ano e o botão do calendário): o Tab passa por todas; conta-se o elemento uma vez.
  const visitas = [];
  const distintos = new Set();
  for (let k = 0; k < 6 * lista && distintos.size < lista; k++) {
    await page.keyboard.press('Tab');
    const v = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el.matches('input[type=radio], input[type=checkbox]') && el.closest('label') ? el.closest('label') : el);
      const rgba = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); const p = m ? m[1].split(/[\s,/]+/).filter(Boolean).map(Number) : [0, 0, 0]; return [p[0], p[1], p[2]]; };
      const lum = (c) => c.map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4))).reduce((t, x, i) => t + x * [0.2126, 0.7152, 0.0722][i], 0);
      let fundo = [255, 255, 255];
      for (let e = el.parentElement; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c && !/rgba\([^)]*,\s*0\)$/.test(c) && c !== 'transparent') { fundo = rgba(c); break; } }
      const [x, y] = [lum(rgba(cs.outlineColor)), lum(fundo)].sort((m, n) => n - m);
      return {
        i: el.dataset.a11yTab === undefined ? null : Number(el.dataset.a11yTab), tag: el.tagName,
        texto: (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? el.id : el.getAttribute('aria-label') || el.textContent || el.id || '').replace(/\s+/g, ' ').trim().slice(0, 40),
        topo: r.top, esquerda: r.left, base: r.bottom, alto: window.innerHeight, contorno: cs.outlineStyle !== 'none' ? parseFloat(cs.outlineWidth) || 0 : 0, razao: (x + 0.05) / (y + 0.05),
        y: r.top + window.scrollY, x: r.left, conteudo: !!el.closest('#conteudo'),
      };
    });
    if (k === 0) await page.evaluate(() => { const m = document.getElementById('a11y-inicio'); if (m) m.remove(); });
    visitas.push(v);
    distintos.add(v ? v.i : null);
  }
  await page.keyboard.press('Tab');
  return { n: lista, visitas };
}
/** Os campos da tela (#conteudo) na ordem em que o Tab os visitou, cada um uma vez (sem as paradas internas do campo de data). */
const camposNoTab = (t) => t.visitas.filter((v) => v && v.conteudo && /^(INPUT|SELECT)$/.test(v.tag)).map((v) => v.texto).filter((x, k, l) => k === 0 || l[k - 1] !== x);
/** Confere a ordem do Tab: todos visitados, na ordem do documento, foco visível e na tela, sem voltar para cima e para a esquerda. */
function conferirTab(t, rot) {
  const problemas = [];
  // Cada parada do Tab (também as internas do campo de data) com o foco visível e na tela.
  t.visitas.forEach((v, k) => {
    if (!v) { problemas.push('Tab ' + (k + 1) + ': o foco saiu da página'); return; }
    if (v.contorno < 2) problemas.push('Tab ' + (k + 1) + ': foco sem contorno visível em ' + v.tag + ' "' + v.texto + '"');
    else if (v.razao < 3) problemas.push('Tab ' + (k + 1) + ': contorno do foco com ' + v.razao.toFixed(2) + ':1 em ' + v.tag + ' "' + v.texto + '"');
    if (v.base < 0 || v.topo > v.alto) problemas.push('Tab ' + (k + 1) + ': o elemento focado ficou fora da tela: ' + v.tag + ' "' + v.texto + '"');
  });
  // A ordem: os elementos (sem repetir as paradas internas) na ordem do documento, todos alcançados.
  const seq = t.visitas.filter((v, k) => v && (k === 0 || !t.visitas[k - 1] || t.visitas[k - 1].i !== v.i));
  if (seq.length !== t.n) problemas.push('o Tab alcançou ' + seq.length + ' de ' + t.n + ' elementos focáveis');
  seq.forEach((v, k) => {
    if (v.i !== k) problemas.push('Tab: o ' + (k + 1) + 'º elemento foi ' + v.tag + ' "' + v.texto + '" (índice ' + v.i + '), esperado o ' + (k + 1) + 'º da ordem do documento');
    const a = seq[k - 1];
    if (a && v.y < a.y - 4 && v.x < a.x - 4) problemas.push('Tab ' + (k + 1) + ': o foco voltou para cima e para a esquerda (' + a.tag + ' "' + a.texto + '" → ' + v.tag + ' "' + v.texto + '")');
  });
  assert.ok(t.n >= 10, rot + ': elementos focáveis ' + t.n);
  return problemas;
}
function semProblemas(au, rot) {
  assert.deepEqual(au.rotulos, [], rot + ': rótulos');
  assert.deepEqual(au.svgs, [], rot + ': SVG');
  assert.deepEqual(au.tabelas, [], rot + ': tabelas');
  assert.deepEqual(au.tabindex, [], rot + ': tabindex positivo');
  assert.deepEqual(au.contraste.problemas, [], rot + ': contraste');
}
/** O elemento está numa região viva (aria-live, role=status ou role=alert) que já estava na página antes da mudança. */
async function vivo(page, sel) {
  return page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return { existe: false };
    let r = null;
    for (let e = el; e && !r; e = e.parentElement) {
      if (e.getAttribute('aria-live') === 'off') break;
      if (/^(polite|assertive)$/.test(e.getAttribute('aria-live') || '') || /^(status|alert)$/.test(e.getAttribute('role') || '')) r = e;
    }
    return { existe: true, regiao: r ? (r.getAttribute('role') || '') + ' ' + (r.getAttribute('aria-live') || '') : null, texto: el.textContent.replace(/\s+/g, ' ').trim() };
  }, sel);
}
async function esperarPainel(page) {
  await A.esperarServidor(page);
  await page.waitForFunction(() => { const m = document.querySelector('[data-gerado-em]'); return m && /^Dados de /.test(m.textContent) && !document.querySelector('#conteudo .esqueleto'); }, null, { timeout: 10000 });
}

for (const largura of [1280, 360]) {
  test('acessibilidade do painel (' + largura + ' px): rótulos dos filtros, ordem do Tab e foco visível, contraste do texto, dos cartões e do kit de gráficos (razão calculada), title e desc nos SVG, th com scope, estados anunciados (carregando, pronto, erro); sem rolagem horizontal', async () => {
    const s = A.sistema();
    massa1017(s);
    let segurar = null;
    const a = await A.abrir(s, {
      largura, hash: 'inicio', relogio: HOJE,
      servidor: async (pedido, executar) => { if (segurar && pedido.rota === 'dashboard.obter') await segurar; return executar(); },
    });
    const { page } = a;
    try {
      await esperarPainel(page);
      const rol = await A.semRolagemHorizontal(page);
      assert.ok(rol.sw <= rol.cw, 'sem rolagem horizontal (' + rol.sw + ' > ' + rol.cw + ')');
      // As tabelas equivalentes dos gráficos ("Ver tabela") abertas: a auditoria vê tudo.
      await page.evaluate(() => document.querySelectorAll('#conteudo details').forEach((d) => { d.open = true; }));
      const au = await page.evaluate(auditar, '#conteudo');
      semProblemas(au, 'painel ' + largura);
      assert.ok(au.nSvgs >= 9 && au.nTabelas >= 9, 'os 9 gráficos e as tabelas deles: ' + au.nSvgs + ' SVG, ' + au.nTabelas + ' tabelas');
      assert.ok(au.contraste.nTexto >= 100 && au.contraste.nGrafico >= 9, 'textos e marcas medidos: ' + JSON.stringify(au.contraste));
      assert.ok(au.contraste.minTexto >= 4.5 && au.contraste.minGrafico >= 3, 'razões mínimas: texto ' + au.contraste.minTexto.toFixed(2) + ':1, gráfico ' + au.contraste.minGrafico.toFixed(2) + ':1');
      await page.evaluate(() => document.querySelectorAll('#conteudo details').forEach((d) => { d.open = false; }));
      if (largura === 1280) {
        // Os filtros na barra: cada campo com o rótulo, na ordem da leitura.
        assert.equal(au.nCampos, 6, 'De, Até, Propriedade, Pasto, Sexo, Categoria');
        const t = await percorrerTab(page);
        assert.deepEqual(conferirTab(t, 'painel 1280'), [], 'teclado no painel a 1280 px');
        assert.deepEqual(camposNoTab(t), ['ini-de', 'ini-ate', 'ini-pr', 'ini-pa', 'ini-sx', 'ini-ct'], 'a ordem dos filtros no Tab');
      } else {
        // A 360 px: o botão "Filtros" abre a folha pelo teclado; o foco entra, fica preso nela e volta ao botão no Esc.
        const t = await percorrerTab(page);
        assert.deepEqual(conferirTab(t, 'painel 360'), [], 'teclado no painel a 360 px');
        await page.focus('[data-abrir-filtros]');
        await page.keyboard.press('Enter');
        await page.waitForSelector('[role=dialog]');
        const dentro = async () => page.evaluate(() => !!(document.activeElement && document.activeElement.closest('[role=dialog]')));
        assert.equal(await dentro(), true, 'o foco entra na folha');
        const folha = await page.evaluate(auditar, '[role=dialog]');
        semProblemas(folha, 'folha dos filtros');
        assert.equal(folha.nCampos, 6, 'os seis filtros na folha');
        for (let k = 0; k < 14; k++) { await page.keyboard.press('Tab'); assert.equal(await dentro(), true, 'Tab ' + (k + 1) + ': o foco fica na folha'); }
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !document.querySelector('[role=dialog]'));
        assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.hasAttribute('data-abrir-filtros')), true, 'o foco volta ao botão Filtros');
      }
      // Estados anunciados: o carregando (role=status), o pronto ("Dados de" numa região viva que já estava na tela) e o erro (alert).
      let soltar;
      segurar = new Promise((r) => { soltar = r; });
      await page.click('.tela-cabecalho button:has-text("Atualizar")');
      await page.waitForSelector('#conteudo .esqueleto');
      const carregando = await vivo(page, '#conteudo .esqueleto');
      assert.deepEqual([carregando.regiao, carregando.texto.indexOf('Calculando o painel') >= 0], ['status polite', true], 'o carregando: ' + JSON.stringify(carregando));
      const antes = await page.evaluateHandle(() => document.querySelector('[data-gerado-em]'));
      segurar = null;
      soltar();
      await esperarPainel(page);
      const pronto = await vivo(page, '[data-gerado-em]');
      assert.ok(pronto.regiao && /status|polite/.test(pronto.regiao), 'o "Dados de" do painel pronto é anunciado: ' + JSON.stringify(pronto));
      assert.equal(await page.evaluate((x) => x === document.querySelector('[data-gerado-em]'), antes), true, 'a região viva é a mesma de antes (o leitor anuncia a mudança)');
      await page.evaluate(() => { window.__gas.falharTransporte = 1; });
      await page.click('.tela-cabecalho button:has-text("Atualizar")');
      await page.waitForSelector('#conteudo [data-erro="TRANSPORTE"]');
      const erro = await vivo(page, '#conteudo [data-erro="TRANSPORTE"]');
      assert.ok(/alert/.test(erro.regiao) && /Sem conexão/.test(erro.texto), 'o erro é anunciado: ' + JSON.stringify(erro));
      await page.click('#conteudo [data-erro="TRANSPORTE"] button:has-text("Tentar de novo")');
      await esperarPainel(page);
      assert.deepEqual(a.estado.erros, [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });
}

for (const largura of [1280, 360]) {
  test('acessibilidade dos relatórios e da exportação (' + largura + ' px): a lista, os filtros com rótulo (data, período, animal, parceiro, agrupar), a prévia com caption e th com scope, a ordem do Tab e o foco, o contraste, e os estados anunciados (carregando, pronto, vazio, erro, gerando, arquivo pronto, falha do Drive); sem rolagem horizontal', async () => {
    const s = A.sistema();
    const m = massa1017(s);
    const cat = R.catalogo(s);
    let segurar = null;
    const a = await A.abrir(s, {
      largura, hash: 'relatorios', relogio: HOJE,
      servidor: async (pedido, executar) => { if (segurar && /^relatorio\./.test(pedido.rota)) await segurar; return executar(); },
    });
    const { page } = a;
    await a.ctx.route('https://drive.google.com/**', (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!doctype html><title>Drive</title><h1>Arquivo no Drive</h1>' }));
    const esperarPrevia = async () => {
      await A.esperarServidor(page);
      await page.waitForFunction(() => { const c = document.querySelector('[data-relatorio-corpo]'); return c && !c.querySelector('.esqueleto') && (c.querySelector('[data-totais-relatorio]') || c.querySelector('.estado')); }, null, { timeout: 10000 });
    };
    try {
      await A.esperarTela(page, 'Relatórios');
      const lista = await page.evaluate(auditar, '#conteudo');
      semProblemas(lista, 'lista de relatórios ' + largura);
      // Relatórios com cada tipo de filtro: data (1), período e animal (8), parceiro (7), estação (12), agrupar (17), histórico (4).
      for (const id of ['inventario', 'pesagens', 'vendas', 'reproducao', 'patrimonio', 'historico']) {
        const def = cat.relatorios.find((r) => r.id === id);
        await A.ir(page, 'relatorios/' + id, def.numero + '. ' + def.titulo);
        if (id === 'historico') { await page.selectOption('#rel-animal_id', m.id['101']); await page.click('button:has-text("Ver relatório")'); }
        await esperarPrevia();
        const rol = await A.semRolagemHorizontal(page);
        assert.ok(rol.sw <= rol.cw, id + ': sem rolagem horizontal da página (' + rol.sw + ' > ' + rol.cw + ')');
        const au = await page.evaluate(auditar, '#conteudo');
        semProblemas(au, id + ' ' + largura);
        assert.ok(au.nCampos >= def.filtros.reduce((n, f) => n + f.campos.length, 0), id + ': um campo por filtro (' + au.nCampos + ')');
        assert.ok(au.nTabelas >= 1 && au.contraste.nTexto >= 20, id + ': a prévia medida ' + JSON.stringify([au.nTabelas, au.contraste.nTexto]));
        const caption = await page.evaluate(() => { const c = document.querySelector('[data-relatorio-tabela] caption'); return c && c.textContent; });
        assert.match(caption || '', /página 1 de 1/, id + ': a legenda da tabela da prévia');
      }
      // O teclado no relatório 7 (período e parceiro): a ordem do documento, o foco visível, a tabela que rola alcançada pelo Tab.
      await A.ir(page, 'relatorios/vendas', '7. ');
      await esperarPrevia();
      const t = await percorrerTab(page);
      assert.deepEqual(conferirTab(t, 'vendas ' + largura), [], 'teclado no relatório 7');
      assert.deepEqual(camposNoTab(t), ['rel-data_inicio', 'rel-data_fim', 'rel-property_id', 'rel-partner_id'], 'os filtros no Tab, na ordem da tela');
      assert.ok(t.visitas.some((v) => v && v.tag === 'DIV' && /^Prévia do relatório Vendas/.test(v.texto)), 'a caixa da prévia que rola de lado recebe o foco (tabindex=0, com nome)');
      // Estados anunciados. O carregando: role=status. O pronto: "Dados de" e o resumo numa região viva que já estava na tela.
      let soltar;
      segurar = new Promise((r) => { soltar = r; });
      await page.click('button:has-text("Ver relatório")');
      await page.waitForSelector('[data-relatorio-corpo] .esqueleto');
      const carregando = await vivo(page, '[data-relatorio-corpo] .esqueleto');
      assert.deepEqual([carregando.regiao, /Montando o relatório/.test(carregando.texto)], ['status polite', true], 'o carregando: ' + JSON.stringify(carregando));
      const marcaAntes = await page.evaluateHandle(() => document.querySelector('[data-gerado-em]'));
      segurar = null;
      soltar();
      await esperarPrevia();
      const pronto = await vivo(page, '[data-gerado-em]');
      assert.ok(pronto.regiao && /status|polite/.test(pronto.regiao) && /^Dados de 13\/11\/2026/.test(pronto.texto), 'o "Dados de" do relatório pronto é anunciado: ' + JSON.stringify(pronto));
      assert.equal(await page.evaluate((x) => x === document.querySelector('[data-gerado-em]'), marcaAntes), true, 'a mesma região viva');
      const resumo = await vivo(page, '[data-anuncio-relatorio]');
      const n7 = R.obter(s, 'vendas', {}).n_linhas;
      assert.ok(resumo.existe && /polite/.test(resumo.regiao) && resumo.texto === 'Relatório pronto: ' + n7 + (n7 === 1 ? ' linha.' : ' linhas.'), 'o resumo do relatório pronto é anunciado: ' + JSON.stringify(resumo));
      // O vazio: um período sem venda — a mensagem do vazio na região viva.
      await page.fill('#rel-data_inicio', '2026-01-01');
      await page.fill('#rel-data_fim', '2026-01-02');
      await page.click('button:has-text("Ver relatório")');
      await esperarPrevia();
      const vazio = await vivo(page, '[data-anuncio-relatorio]');
      assert.ok(vazio.existe && /polite/.test(vazio.regiao) && /Nenhuma linha com estes filtros/.test(vazio.texto), 'o vazio é anunciado: ' + JSON.stringify(vazio));
      // O erro do pedido: a data futura recusada pelo servidor (role=alert) e o campo marcado.
      await page.fill('#rel-data_fim', '2026-11-20');
      await page.click('button:has-text("Ver relatório")');
      await page.waitForSelector('[data-relatorio-corpo] [role=alert]');
      const erro = await vivo(page, '[data-relatorio-corpo] [role=alert]');
      assert.ok(/alert/.test(erro.regiao) && /ainda não chegou/.test(erro.texto), 'o erro é anunciado: ' + JSON.stringify(erro));
      assert.equal(await page.getAttribute('#rel-data_fim', 'aria-invalid'), 'true', 'o campo da data futura marcado');
      // Corrigido o pedido, o campo deixa de ser marcado inválido (o leitor de tela não anuncia um erro que já passou).
      await page.fill('#rel-data_inicio', '');
      await page.fill('#rel-data_fim', '');
      await page.click('button:has-text("Ver relatório")');
      await esperarPrevia();
      assert.equal(await page.getAttribute('#rel-data_fim', 'aria-invalid'), null, 'o campo corrigido sem aria-invalid');
      // A exportação: gerando, pronto e a falha do Drive, todos na região viva da exportação.
      segurar = new Promise((r) => { soltar = r; });
      await page.click('[data-exportar="XLSX"]');
      await page.waitForSelector('[data-exportacao="GERANDO"]');
      const gerando = await vivo(page, '[data-exportacao="GERANDO"]');
      assert.ok(/polite/.test(gerando.regiao) && /Gerando a planilha/.test(gerando.texto), 'gerando: ' + JSON.stringify(gerando));
      segurar = null;
      soltar();
      await page.waitForSelector('[data-exportacao="PRONTO"]');
      const arquivo = await vivo(page, '[data-exportacao="PRONTO"]');
      assert.ok(/polite/.test(arquivo.regiao) && /Arquivo XLSX pronto/.test(arquivo.texto), 'arquivo pronto: ' + JSON.stringify(arquivo));
      const auPronto = await page.evaluate(auditar, '#conteudo');
      semProblemas(auPronto, 'exportação pronta ' + largura);
      s.gas.drive.falharNaProxima('create', 500, 'Internal Error');
      await page.click('[data-exportar="PDF"]');
      await page.waitForSelector('[data-exportacao="ERRO"]');
      const falha = await vivo(page, '[data-exportacao="ERRO"] [role=alert]');
      assert.ok(falha.existe && /alert/.test(falha.regiao) && /não conseguiu gravar o arquivo/.test(falha.texto), 'a falha do Drive: ' + JSON.stringify(falha));
      const auErro = await page.evaluate(auditar, '#conteudo');
      semProblemas(auErro, 'falha da exportação ' + largura);
      assert.deepEqual(a.estado.erros.filter((e) => !/status of 4\d\d|status of 5\d\d/.test(e)), [], 'nenhum erro no console');
    } finally {
      await a.fechar();
    }
  });
}
