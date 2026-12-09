'use strict';
/**
 * Regras de negócio e critérios da Fase 5 (05-regras-de-negocio.md, seção 2.15: RN-105 e RN-106; 09, seções 3 (CT-16), 6.1 e 8;
 * ESPECIFICACAO_MESTRE, §12 e §13; 11, R-14): o mapa regra/critério → teste e os testes dos critérios que não tinham caso próprio.
 * O mapa é verificável (primeiro teste): RN-105 e RN-106 estão em 05 com a seção §17 e o cenário CT-16; cada teste citado existe
 * no arquivo citado; os passos do CT-16 (nível 2: XLSX e PDF) e do cenário INDICADORES (null com o motivo) existem no TestRunner
 * e rodam inteiros; os testes da Fase 5 de 09, seção 8 (nível 1, nível 2, nível 3 — painel, relatórios, acessibilidade — e a
 * exportação × tela nos 17), existem; e os critérios da §12 têm cada um ao menos um teste novo deste arquivo.
 *
 * Testes novos deste arquivo:
 *  - RN-105 na exportação: o arquivo é privado (só na pasta Exportações do app, criado pelo app, sem compartilhamento) e nenhum
 *    dado de negócio vai em URL, nome de arquivo, marcas do Drive ou log — também nas exportações que falham.
 *  - §12, data de atualização: o painel, as pendências, os 17 relatórios e os dois arquivos levam a hora da leitura (no fuso da
 *    fazenda), que anda com o relógio.
 *  - §12, histórico × projeção: data futura é recusada no painel, nos relatórios e na exportação; nenhuma série passa do mês de
 *    hoje; o caixa do painel e do relatório 16 é só o realizado (a parcela em aberto e a do mês que vem ficam fora), e a projeção
 *    da tela do fluxo de caixa vem separada (previsto, FUTURO).
 *  - §12, ausente nunca é zero: antes do marco zero, cada total dos 17 relatórios é vazio com o motivo — também no XLSX (célula
 *    vazia e o motivo ao lado) e no texto do PDF ("—" e a legenda) —, e no fluxo o zero é informação (o mês sem nascimento).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const S = require('./apoio-sistema');
const R = require('./apoio-relatorios');
const { massa1017 } = require('./apoio-relatorios-10a17');

const { js } = S;
const DIR = __dirname;
const RN05 = path.join(DIR, '..', 'docs', 'fase-0', '05-regras-de-negocio.md');
const PLANO09 = path.join(DIR, '..', 'docs', 'fase-0', '09-plano-de-testes.md');
const MESTRE = path.join(DIR, '..', 'docs', 'ESPECIFICACAO_MESTRE.md');
const TESTRUNNER = path.join(DIR, '..', 'src', 'TestRunner.js');

const ACEITACAO = ['acceptance.test.js', 'aceitação das Fases 1 a 5 no fake'];
const DEMO = ['acceptance.test.js', 'base de demonstração (TEST_PLAN = DEMO)'];
const JORNADA = ['jornada.fase5.test.js', 'jornada da Fase 5 pela API'];
const ESTE = 'regras.fase5.test.js';
/** RN da Fase 5 (05, seção 2.15, com o cenário CT-16) → [arquivo, começo do nome do teste] que a exercitam. */
const MAPA = {
  'RN-105': [[ESTE, 'RN-105 na exportação'], ['regras.fase1.test.js', 'RN-105, RN-108 e RN-110'], ['relatorios.exportacao.test.js', 'XLSX e PDF do Inventário atual'], ['anexos.test.js', 'compra: nota fiscal, GTA'], ACEITACAO],
  'RN-106': [['relatorios.test.js', 'CT-16 nível 1: na massa do CT-08'], ['relatorios.exportacao.test.js', 'CT-16 nível 1 no XLSX'], ['relatorios.exportacao.test.js', 'CT-16 nível 1 no PDF'], ['relatorios.exportacao.test.js', 'o saneamento do XLSX é a regra do CSV'], ['exportacao.tela.fase5.test.js', 'os 17 relatórios na massa conhecida'], ['ui/relatorios.test.js', 'CT-16 nível 1 no celular'], ['ui/relatorios.exportacao.test.js', 'CT-16 no celular'], ACEITACAO],
};
/** Os critérios da Fase 5 (§12, §13, R-14 e a fonte única) → os testes. Os da §12 têm ao menos um teste deste arquivo. */
const CRITERIOS = {
  'R-14: indicador sem dado é null com o motivo (DADOS_INSUFICIENTES com n e mínimo, ANTERIOR_AO_MARCO_ZERO, SEM_VALOR_DE_REFERENCIA, FILTRO_NAO_APLICAVEL); estimado rotulado; zero no fluxo é informação': [
    ['dashboard.test.js', 'R-14 em todo o painel'], ['dashboard.test.js', 'Df antes do marco zero'], ['dashboard.test.js', 'as 9 séries sem filtro'], ['graficos.test.js', 'G5 (peso.desempenho.evolucao)'],
    ['relatorios.test.js', 'antes do marco zero e sem marco zero'], ['relatorios.test.js', 'filtros Pr, Pa, S e C'], ['relatorios.10a17.test.js', 'relatório 17: sem preço de referência'],
    ['relatorios.10a17.test.js', 'relatório 16: sem o saldo inicial'], ['relatorios.10a17.test.js', 'relatório 12: com a cria ainda ao pé'], ACEITACAO, JORNADA],
  '§12: não misturar dados históricos com projeções': [[ESTE, '§12, histórico × projeção'], ['graficos.test.js', 'G5: a estimativa visual fica fora'], ['relatorios.10a17.test.js', 'relatório 16 × a tela do fluxo de caixa'], ['patrimonio.test.js', 'três rótulos, nunca somados (RN-087)'], ['ui/relatorios.test.js', 'estados: carregando, vazio']],
  '§12: exibir a data de atualização dos indicadores': [[ESTE, '§12, data de atualização'], ['relatorios.test.js', 'Inventário atual hoje'], ['ui/painel.test.js', 'painel a 1280 px'], ['ui/fase5.exportacao.tela.test.js', 'a prévia dos 17 relatórios na tela'], ACEITACAO],
  '§12: não apresentar indicador com dado ausente como zero': [[ESTE, '§12, ausente nunca é zero'], ['dashboard.test.js', 'R-14 em todo o painel'], ['relatorios.test.js', 'os oráculos acusam o relatório errado'], ['ui/painel.test.js', 'Df antes do marco zero'], ACEITACAO],
  '§13: os 17 relatórios com exportação CSV, XLSX e PDF': [['relatorios.test.js', 'o catálogo é declarativo e coerente'], ['exportacao.tela.fase5.test.js', 'os 17 relatórios na massa conhecida'], ['exportacao.tela.fase5.test.js', 'em cada um dos 17, uma célula trocada'], ['ui/fase5.exportacao.tela.test.js', 'o PDF de verdade dos 17'], ['relatorios.exportacao.test.js', 'o leitor de PDF'], ['leitorpdf.test.js', 'inflar: o mesmo que o zlib'], DEMO],
  'fonte única: o painel e os relatórios são as telas de origem, também depois de correção e de fato retroativo': [['dashboard.test.js', 'fonte única'], ['relatorios.2a9.test.js', 'relatório 2 × a tela dos pastos'], ['relatorios.10a17.test.js', 'relatório 17 × a tela do patrimônio'], JORNADA],
};
/** 09, seção 8, Fase 5: os níveis e o "para fechar". Nível 2 = os passos dos cenários do TestRunner. */
const FASE5_09 = {
  nivel1: [['relatorios.test.js', 'CT-16 nível 1: na massa do CT-08'], ['relatorios.exportacao.test.js', 'CT-16 nível 1 no XLSX'], ['relatorios.exportacao.test.js', 'CT-16 nível 1 no PDF'], ['dashboard.test.js', 'R-14 em todo o painel'], ACEITACAO],
  nivel2: { 'CT-16': ['massa', '1', '2', '3', '4', '5', 'fim'], INDICADORES: ['massa', 'antes', 'preco', 'minimo', 'saldo', 'filtro', 'fim'] },
  nivel3: [['ui/painel.test.js', 'painel a 1280 px'], ['ui/painel.test.js', 'painel a 360 px'], ['ui/relatorios.test.js', 'Relatórios sob demanda'], ['ui/relatorios.exportacao.test.js', 'XLSX e PDF pelo servidor'],
    ['ui/fase5.acessibilidade.test.js', 'acessibilidade do painel'], ['ui/fase5.acessibilidade.test.js', 'acessibilidade dos relatórios e da exportação']],
  fechar: [['exportacao.tela.fase5.test.js', 'os 17 relatórios na massa conhecida'], ['ui/fase5.exportacao.tela.test.js', 'a prévia dos 17 relatórios na tela'], ['ui/fase5.exportacao.tela.test.js', 'o PDF de verdade dos 17']],
};

const cache = {};
function nomes(arq) {
  if (!cache[arq]) {
    const fonte = fs.readFileSync(path.join(DIR, arq), 'utf8');
    cache[arq] = (fonte.match(/^\s*test\('([^']*)'/gm) || []).map((l) => l.trim().slice(6, -1));
  }
  return cache[arq];
}
const existe = (rot, [arq, prefixo]) => assert.ok(nomes(arq).some((n) => n.indexOf(prefixo) === 0), rot + ': nenhum teste começa com "' + prefixo + '" em ' + arq);

test('mapa da Fase 5 → teste (09, seções 6.1 e 8): RN-105 e RN-106 de 05 (§17, CT-16) e os critérios da §12, da §13 e do R-14 com testes que existem; os passos do CT-16 e de INDICADORES no TestRunner, inteiros; os níveis 1, 2 e 3 e a exportação × tela nos 17', () => {
  const rn = fs.readFileSync(RN05, 'utf8');
  Object.keys(MAPA).forEach((k) => {
    const linha = rn.split('\n').find((l) => l.indexOf('|' + k + '|') === 0);
    assert.ok(linha, k + ' em 05');
    assert.match(linha, /\|§17\|/, k + ': seção §17');
    MAPA[k].forEach((t) => existe(k, t));
  });
  assert.match(rn.split('\n').find((l) => l.indexOf('|RN-106|') === 0), /\|CT-16\|/, 'RN-106 aponta o CT-16');
  // 09: CT-16 é o cenário das RN 105 e 106; a área "Segurança e acesso" cita o CT-16; a Fase 5 da seção 8 é a deste mapa.
  const p09 = fs.readFileSync(PLANO09, 'utf8');
  const ct16 = p09.slice(p09.indexOf('### CT-16'), p09.indexOf('### CT-17'));
  assert.match(ct16, /\*\*RN:\*\* 105, 106/, 'CT-16 cobre RN-105 e RN-106');
  assert.match(p09, /\|Segurança e acesso \(103–107\)\|CT-16\|/);
  const f5 = p09.slice(p09.indexOf('## 8. Testes por fase')).split('\n').find((l) => l.indexOf('|5|') === 0);
  assert.equal(f5, '|5|CT-16; indicadores `null` com motivo|XLSX e PDF|Dashboard, relatórios, acessibilidade|Exportação × tela nos 17 relatórios|', 'a linha da Fase 5 em 09, seção 8');
  // Os critérios da §12 estão na especificação mestre (o texto que este mapa cobre).
  const mestre = fs.readFileSync(MESTRE, 'utf8');
  ['Não misturar dados históricos com projeções.', 'Exibir data de atualização dos indicadores.', 'Não apresentar indicadores com dados ausentes como zero'].forEach((c) => assert.ok(mestre.indexOf(c) > 0, '§12: ' + c));
  Object.keys(CRITERIOS).forEach((c) => {
    assert.ok(CRITERIOS[c].length >= 3, c + ': ao menos três testes');
    CRITERIOS[c].forEach((t) => existe(c, t));
    if (/^§12/.test(c)) assert.ok(CRITERIOS[c].some((t) => t[0] === ESTE), c + ': um teste próprio neste arquivo');
  });
  // Nível 2: os passos dos cenários no TestRunner (o plano ACEITACAO), sem passo de fase futura; e o cenário no plano.
  const runner = fs.readFileSync(TESTRUNNER, 'utf8');
  const cenario = (id) => {
    const ini = runner.indexOf("id: '" + id + "'");
    assert.ok(ini > 0, 'cenário ' + id + ' no TestRunner');
    const fim = runner.indexOf("\n    {\n      id: '", ini + 10);
    return runner.slice(ini, fim > 0 ? fim : undefined);
  };
  Object.keys(FASE5_09.nivel2).forEach((id) => {
    const c = cenario(id);
    FASE5_09.nivel2[id].forEach((p) => assert.ok(c.indexOf("t.passo('" + p + "'") > 0, id + ': passo ' + p));
    assert.equal(c.indexOf('naoSeAplica'), -1, id + ' roda inteiro');
  });
  // A base de demonstração confere o painel e os 17 relatórios (passos do plano DEMO).
  ['painel', 'relatorios'].forEach((p) => assert.ok(runner.indexOf("passos.push({ nome: '" + p + "'") > 0, 'DEMO: passo ' + p));
  existe('base de demonstração', DEMO);
  FASE5_09.nivel1.concat(FASE5_09.nivel3, FASE5_09.fechar).forEach((t) => existe('09, seção 8, Fase 5', t));
});

// ------------------------------------------------------------------ RN-105 ----
let base_ = null;
function base() {
  if (!base_) {
    const s = S.sistema();
    const m = massa1017(s);
    R.cmd(s, 'animal.editar', { animal_id: m.id['101'], campos: { nome: 'Mimosa Estrela' }, justificativa: 'Nome da vaca' }, 'r5-nome');
    base_ = { s, m };
  }
  return base_;
}
const filtrosDe = (m, id) => (id === 'historico' ? { animal_id: m.id['101'] } : {});

test('RN-105 na exportação (05, §17; 09, CT-16): os 17 relatórios em XLSX e PDF, com filtros de pasto, parceiro e animal — o arquivo só na pasta Exportações do app, criado pelo app, sem compartilhamento; link, nome, marcas e URLs sem dado de negócio; o log sem dado de negócio nem e-mail, também quando a exportação falha', () => {
  const { s, m } = base();
  const cat = R.catalogo(s);
  const pastas = JSON.parse(Object.fromEntries(s.gas.props.script._data).DRIVE_FOLDERS);
  const sensiveis = [].concat(
    s.tabela('PASTOS').map((p) => p.nome), s.tabela('PARCEIROS').map((p) => p.nome), s.tabela('PROPRIEDADES').map((p) => p.nome),
    s.tabela('ANIMAIS').map((a) => a.nome).filter(Boolean), [S.USUARIO]);
  assert.ok(sensiveis.includes('Mimosa Estrela') && sensiveis.includes('Frigorífico Norte') && sensiveis.includes('Pasto A'), 'nomes de negócio para procurar: ' + sensiveis);
  const brincos = s.tabela('ANIMAIS').map((a) => a.brinco).filter(Boolean);
  const semIds = (u) => u.replace(/1[A-Z][A-Za-z]*\d{4}AbCdEfGhIjKlMnOpQrStUvWxYz0123456789/g, '<id>');
  const iniHttp = s.gas.http.calls.length;
  const iniDrive = s.gas.drive.chamadas.length;
  const iniLog = s.gas.logs.length;
  const pedidos = cat.relatorios.map((d) => [d.id, filtrosDe(m, d.id)]).concat([
    ['inventario', { pasture_id: S.PASTOS.A }], ['vendas', { partner_id: m.frig }], ['compras', { partner_id: m.forn }], ['pesagens', { animal_id: m.id['101'] }]]);
  const feitos = [];
  pedidos.forEach(([id, filtros]) => ['XLSX', 'PDF'].forEach((formato) => {
    const r = R.chamar(s, 'relatorio.exportar', { id, filtros, formato });
    assert.equal(r.ok, true, id + ' ' + formato + ': ' + JSON.stringify(r.error));
    feitos.push(r.data);
  }));
  assert.equal(feitos.length, (17 + 4) * 2);
  feitos.forEach((d) => {
    const a = d.arquivo;
    const rot = d.relatorio.id + ' ' + a.formato;
    assert.equal(a.link, 'https://drive.google.com/file/d/' + a.id + '/view', rot + ': o link é o do Drive, só com o id');
    assert.match(a.nome, /^relatorio-\d{2}-[a-z_]+-\d{4}-\d{2}-\d{2}-\d{4}\.(xlsx|pdf)$/, rot + ': o nome não leva filtro nem dado');
    const f = s.gas.drive.arquivo(a.id);
    assert.deepEqual([[...f.parents], f.doApp, f.trashed], [[pastas.exportacoes], true, false], rot + ': só na pasta Exportações, criado pelo app (drive.file)');
    assert.deepEqual(Object.keys(f.appProperties).sort(), ['erp_banco', 'erp_formato', 'erp_relatorio', 'erp_tipo'], rot + ': as marcas são técnicas');
    assert.deepEqual([f.appProperties.erp_tipo, f.appProperties.erp_relatorio, f.appProperties.erp_formato], ['EXPORTACAO', d.relatorio.id, a.formato]);
    if (d.temporaria) {
      const t = s.gas.drive.arquivo(d.temporaria.id);
      assert.deepEqual([t.trashed, [...t.parents], t.appProperties.erp_tipo], [true, [pastas.exportacoes], 'EXPORTACAO_TEMPORARIA'], rot + ': a temporária na lixeira, na mesma pasta');
    }
  });
  // As falhas também passam pelo log (o do Apps Script, que não é a planilha): a mensagem e a pilha, sem os dados do pedido.
  s.gas.drive.falharNaProxima('create', 500, 'Internal Error');
  assert.equal(R.chamar(s, 'relatorio.exportar', { id: 'vendas', filtros: { partner_id: m.frig }, formato: 'PDF' }).error.code, 'INTERNAL');
  s.gas.drive.falharNaProxima('export', 500, 'Internal Error');
  assert.equal(R.chamar(s, 'relatorio.exportar', { id: 'historico', filtros: { animal_id: m.id['101'] }, formato: 'XLSX' }).error.code, 'INTERNAL');
  s.gas.drive.falharNaProxima('export', 403, 'User rate limit exceeded', { vezes: 9 });
  assert.equal(R.chamar(s, 'relatorio.exportar', { id: 'inventario', filtros: { pasture_id: S.PASTOS.A }, formato: 'XLSX' }).error.code, 'QUOTA');
  s.gas.drive.limparFalhas();
  // Nenhum compartilhamento: só os métodos do Drive que criam, leem, convertem e mandam para a lixeira; nenhuma URL de permissão.
  const chamadas = s.gas.drive.chamadas.slice(iniDrive);
  const metodos = [...new Set(chamadas.map((c) => c.metodo))].sort();
  assert.ok(metodos.every((x) => ['create', 'export', 'get', 'list', 'rest', 'update'].includes(x)), 'métodos do Drive: ' + metodos);
  // A chamada REST do Drive é a conversão (files/{id}/export) ou a leitura do conteúdo, só pelo id do arquivo.
  chamadas.filter((c) => c.metodo === 'rest').forEach((c) => assert.deepEqual(Object.keys(c).sort(), ['exportar', 'id', 'metodo', 'params'], JSON.stringify(c)));
  chamadas.filter((c) => c.metodo === 'update').forEach((c) => assert.ok((c.campos || []).every((k) => ['trashed', 'appProperties', 'name'].includes(k)), 'update de ' + JSON.stringify(c.campos)));
  chamadas.filter((c) => c.metodo === 'create').forEach((c) => assert.match(c.name, /^relatorio-\d{2}-[a-z_]+-\d{4}-\d{2}-\d{2}-\d{4}(\.(xlsx|pdf)| \(temporária\))$/, 'nome criado no Drive: ' + c.name));
  const urls = s.gas.http.calls.slice(iniHttp).map((c) => c.url);
  assert.ok(urls.length > 0, 'a conversão XLSX passa por URL');
  urls.forEach((u) => {
    assert.doesNotMatch(u, /permission|anyone|sharing/i, 'URL de compartilhamento: ' + u);
    const limpo = semIds(decodeURIComponent(u));
    sensiveis.forEach((x) => assert.equal(limpo.indexOf(x), -1, 'dado de negócio "' + x + '" na URL ' + u));
    brincos.forEach((b) => assert.doesNotMatch(limpo, new RegExp('(^|[^\\w])' + b + '([^\\w]|$)'), 'brinco ' + b + ' na URL ' + u));
  });
  const logs = JSON.stringify(s.gas.logs.slice(iniLog));
  assert.ok(/relatorio\.exportar/.test(logs) && /QUOTA/.test(logs), 'as falhas foram para o log: ' + logs.slice(0, 300));
  sensiveis.forEach((x) => assert.equal(logs.indexOf(x), -1, 'dado de negócio "' + x + '" no log'));
  assert.doesNotMatch(logs, /@/, 'e-mail no log');
  [m.frig, m.forn, m.id['101'], S.PASTOS.A].forEach((x) => assert.equal(logs.indexOf(x), -1, 'o filtro do pedido (' + x + ') no log'));
});

// ------------------------------------------------------------------ §12: data de atualização ----
test('§12, data de atualização: o painel, as pendências, os 17 relatórios e os arquivos XLSX e PDF levam a hora da leitura ("Dados de", no fuso da fazenda); o relógio anda e a hora anda junto, sem hora guardada', () => {
  const { s, m } = base();
  const cat = R.catalogo(s);
  const salvo = s.gas.clock.now;
  try {
    [['2026-11-13T14:00:00.000Z', '13/11/2026 10:00', '2026-11-13-1000'], ['2026-11-13T17:07:00.000Z', '13/11/2026 13:07', '2026-11-13-1307']].forEach(([iso, local, noNome]) => {
      s.gas.clock.now = Date.parse(iso);
      const painel = R.chamar(s, 'dashboard.obter', {});
      assert.deepEqual([painel.ok, painel.data.geradoEm], [true, iso], 'painel: ' + iso);
      const alertas = R.chamar(s, 'alerta.listar', {});
      assert.deepEqual([alertas.ok, alertas.data.geradoEm], [true, iso], 'pendências: ' + iso);
      cat.relatorios.forEach((def) => {
        const r = R.obter(s, def.id, filtrosDe(m, def.id), 1, 5);
        assert.deepEqual([r.geradoEm, r.gerado_em_local, r.fuso], [iso, local, S.FUSO], def.id + ': ' + iso);
      });
      ['inventario', 'fluxo_financeiro'].forEach((id) => {
        const x = R.chamar(s, 'relatorio.exportar', { id, filtros: {}, formato: 'XLSX' }).data;
        assert.equal(x.relatorio.gerado_em_local, local);
        assert.ok(x.arquivo.nome.indexOf(noNome) > 0, x.arquivo.nome);
        const planilha = js(s.gas.exec(() => s.G.FileService.porta().lerXlsx(x.arquivo.id)));
        const textos = planilha.abas[0].celulas.slice(0, 4).map((l) => (l && l[0] ? String(l[0].valor) : ''));
        assert.ok(textos.includes('Dados de ' + local), id + ' XLSX: ' + JSON.stringify(textos));
        const p = R.chamar(s, 'relatorio.exportar', { id, filtros: {}, formato: 'PDF' }).data;
        const lido = js(s.gas.exec(() => s.G.FileService.porta().lerPdf(p.arquivo.id)));
        assert.equal(lido.legivel, true, JSON.stringify(lido.problemas));
        assert.ok(lido.paginas[0].texto.replace(/\s+/g, ' ').indexOf('Dados de ' + local) >= 0, id + ' PDF: a hora no texto da primeira página');
      });
    });
  } finally {
    s.gas.clock.now = salvo;
  }
});

// ------------------------------------------------------------------ §12: histórico × projeção ----
test('§12, histórico × projeção: data futura recusada (DATA_FUTURA) no painel, nos relatórios com data ou período e na exportação; nenhuma série do painel passa do mês de hoje; o caixa do painel e do relatório 16 é o realizado — a parcela em aberto e a do mês que vem ficam fora —, e a projeção da tela do fluxo de caixa vem à parte (previsto, mês FUTURO)', () => {
  const s = S.sistema();
  let seq = 0;
  const ok = (rota, dados) => R.cmd(s, rota, dados, 'r5-proj-' + (++seq));
  const conta = (cod) => s.tabela('PLANO_CONTAS').find((x) => x.codigo === cod).conta_id;
  ok('config.salvar', { valores: { caixa_saldo_inicial: '1000', caixa_saldo_inicial_data: '2026-01-01' } });
  ok('evento.registrar', S.entradaInicial([S.bicho({ brinco: '1', peso: 400, metodo_pesagem: 'BALANCA' }), S.bicho({ brinco: '2', sexo: 'M', peso: 300, metodo_pesagem: 'BALANCA' })], { event_date: '2026-01-01' }));
  ok('preco.salvar', { campos: { escopo: 'GERAL', base: 'KG_VIVO', valor: 1500, vigencia_inicio: '2026-01-01' } });
  // Hoje é 13/11/2026: a energia de novembro com R$ 200,00 pagos em 05/11 e R$ 300,00 a vencer em 25/11; a de outubro, a vencer em dezembro.
  ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-11-02', conta_id: conta('ENERGIA'), valor: 50000, descricao: 'Energia de novembro' }, parcelas: [{ data_vencimento: '2026-11-05', valor: 20000, pago_em: '2026-11-05' }, { data_vencimento: '2026-11-25', valor: 30000 }] });
  ok('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: '2026-10-02', conta_id: conta('ENERGIA'), valor: 7000, descricao: 'Energia de outubro' }, parcelas: [{ data_vencimento: '2026-12-10', valor: 7000 }] });
  const HOJE = '2026-11-13';
  const AMANHA = '2026-11-14';
  const futura = (rota, dados, campo) => {
    const r = R.chamar(s, rota, dados);
    assert.equal(r.ok, false, rota + ' ' + JSON.stringify(dados) + ' aceitou data futura');
    assert.deepEqual([r.error.code, r.error.details.map((d) => [d.codigo, d.campo])], ['VALIDATION', [['DATA_FUTURA', campo]]], rota + ' ' + JSON.stringify(dados));
  };
  futura('dashboard.obter', { data_fim: AMANHA }, 'data_fim');
  const cat = R.catalogo(s);
  let comData = 0;
  cat.relatorios.forEach((def) => {
    const cods = def.filtros.map((f) => f.codigo);
    if (cods.includes('D')) { futura('relatorio.obter', { id: def.id, filtros: { data: AMANHA } }, 'data'); futura('relatorio.exportar', { id: def.id, filtros: { data: AMANHA }, formato: 'PDF' }, 'data'); comData++; }
    if (cods.includes('P')) { futura('relatorio.obter', { id: def.id, filtros: { data_inicio: '2026-11-01', data_fim: AMANHA } }, 'data_fim'); futura('relatorio.exportar', { id: def.id, filtros: { data_fim: AMANHA }, formato: 'XLSX' }, 'data_fim'); comData++; }
  });
  assert.equal(comData, 16, 'todos os relatórios menos o Histórico individual (que é só passado) têm data ou período');
  // Nenhuma série passa do mês de hoje (o painel é histórico; a projeção de peso e de caixa não entra).
  const d = R.ok(R.chamar(s, 'dashboard.obter', {}));
  assert.equal(Object.keys(d.series).length, 9);
  Object.keys(d.series).forEach((k) => {
    const g = d.series[k];
    if (!g.pontos) { assert.equal(g.data, HOJE, k + ': a posição é a de hoje'); return; }
    const meses = g.pontos.map((p) => p.mes);
    assert.equal(meses[meses.length - 1], '2026-11', k + ': o último mês é o de hoje');
    assert.ok(meses.every((x) => x <= '2026-11'), k);
  });
  // O caixa do painel é o realizado no período (só os R$ 200,00 pagos); o resultado é por competência (os dois lançamentos, que já aconteceram).
  assert.deepEqual([d.itens.resultado.caixa_liquido.valor, d.itens.resultado.caixa_liquido.saidas, d.itens.resultado.valor], [-20000, 20000, -57000]);
  // O relatório 16 vai até hoje: o pago de novembro é o pago (R$ 200,00); o saldo é o realizado (R$ 1.000,00 − R$ 200,00), o mesmo
  // saldo da tela na data — não o fim de novembro projetado pela tela (R$ 500,00), nem dezembro.
  const r16 = R.obter(s, 'fluxo_financeiro', {}, 1, 1000);
  const nov = r16.linhas.find((l) => l.chave === '2026-11-01').valores;
  assert.deepEqual([nov.recebido, nov.pago, nov.a_pagar, nov.saldo], [0, 20000, 0, 80000], 'novembro até hoje: ' + JSON.stringify(nov));
  assert.ok(r16.linhas.every((l) => l.chave <= '2026-11-01'), 'nenhum mês depois de hoje no relatório');
  const saldo = r16.totais.find((t) => t.id === 'saldo');
  assert.deepEqual([saldo.valor, saldo.estimado], [80000, false], 'o saldo é realizado, não estimado');
  const tela = R.ok(R.chamar(s, 'financeiro.fluxoCaixa', { data: HOJE, de: '2026-11-01', ate: '2026-12-31', agrupar: 'MES' }));
  assert.equal(tela.saldo.valor, saldo.valor, 'o saldo realizado é o mesmo na tela e no relatório');
  assert.deepEqual(tela.periodos.map((p) => [p.rotulo, p.situacao, p.realizado.saidas, p.previsto.saidas, p.saldo_fim]),
    [['nov/2026', 'ATUAL', 20000, 30000, 50000], ['dez/2026', 'FUTURO', 0, 7000, 43000]], 'a projeção da tela: previsto separado do realizado, o mês que vem marcado FUTURO');
  // O valor do rebanho é estimado e rotulado (nunca somado ao realizado): a cobertura no painel; o total do relatório 17 com "estimado".
  assert.deepEqual([d.itens.valor_estimado.rotulo, d.itens.valor_estimado.cobertura.cabecas, typeof d.itens.valor_estimado.cobertura.rotulo], ['estimado', 2, 'string'], 'o valor do rebanho no painel: estimado, com a cobertura');
  const r17 = R.obter(s, 'patrimonio', {}, 1, 1000);
  const est = r17.totais.find((t) => t.id === 'estimado');
  assert.equal(est.valor, (400 + 300) * 1500, 'o valor do rebanho: 700 kg a R$ 15,00');
  assert.match(est.rotulo, /estimado/, 'o total diz que é estimado: ' + est.rotulo);
  assert.ok(r17.colunas.some((c) => /estimado/i.test(c.rotulo)) && r17.colunas.some((c) => /cobertura/i.test(c.rotulo)), 'as colunas do valor dizem estimado e trazem a cobertura: ' + r17.colunas.map((c) => c.rotulo));
});

// ------------------------------------------------------------------ §12: ausente nunca é zero ----
test('§12, ausente nunca é zero: antes do marco zero, cada total dos 17 relatórios é vazio com o motivo (ANTERIOR_AO_MARCO_ZERO) — no XLSX a célula vazia e o motivo ao lado, no PDF "—" e o motivo no texto —; no fluxo, o mês sem nascimento é zero de verdade', () => {
  const { s, m } = base();
  const cat = R.catalogo(s);
  const ANTES = { D: { data: '2025-12-31' }, P: { data_inicio: '2025-06-01', data_fim: '2025-12-31' } };
  let vazios = 0;
  cat.relatorios.forEach((def) => {
    const cods = def.filtros.map((f) => f.codigo);
    if (!cods.includes('D') && !cods.includes('P')) return;
    const filtros = cods.includes('D') ? ANTES.D : ANTES.P;
    const t = R.todasAsPaginas(s, def.id, filtros, cat.tamanho.maximo);
    const r = t.primeira;
    assert.equal(r.motivo, 'ANTERIOR_AO_MARCO_ZERO', def.id);
    assert.equal(r.n_linhas, 0, def.id + ': nenhuma linha antes do marco zero');
    assert.ok(r.totais.length > 0 && r.totais.every((x) => x.valor === null && x.motivo === 'ANTERIOR_AO_MARCO_ZERO'), def.id + ': ' + JSON.stringify(r.totais.map((x) => [x.id, x.valor, x.motivo])));
    assert.deepEqual(R.oraculoExportacao(s, def.id, filtros, r, t.linhas), [], def.id + ': os arquivos × relatorio.obter');
    // O XLSX lido de volta: na seção Totais, a célula do valor vazia (nunca 0) e o motivo por extenso entre parênteses.
    const x = R.chamar(s, 'relatorio.exportar', { id: def.id, filtros, formato: 'XLSX' }).data;
    const cel = js(s.gas.exec(() => s.G.FileService.porta().lerXlsx(x.arquivo.id))).abas[0].celulas;
    const iTot = cel.findIndex((l) => l && l[0] && l[0].valor === 'Totais');
    assert.ok(iTot > 0, def.id + ': seção Totais no XLSX');
    const motivo = '(' + (r.motivos.ANTERIOR_AO_MARCO_ZERO || cat.motivos.ANTERIOR_AO_MARCO_ZERO) + ')';
    r.totais.forEach((tt, k) => {
      const l = cel[iTot + 1 + k] || [];
      assert.ok(!l[1] || l[1].tipo === 'vazio' || l[1].valor === '' || l[1].valor === null, def.id + ' XLSX, ' + tt.rotulo + ': o vazio não vira número: ' + JSON.stringify(l[1]));
      assert.equal(l[2] && l[2].valor, motivo, def.id + ' XLSX, ' + tt.rotulo + ': o motivo ao lado');
    });
    const p = R.chamar(s, 'relatorio.exportar', { id: def.id, filtros, formato: 'PDF' }).data;
    const texto = js(s.gas.exec(() => s.G.FileService.porta().lerPdf(p.arquivo.id))).paginas.map((g) => g.texto).join(' ').replace(/\s+/g, ' ');
    assert.ok(texto.indexOf('—') >= 0 && texto.indexOf(motivo.slice(1, -1)) >= 0, def.id + ' PDF: "—" e o motivo no texto');
    vazios++;
  });
  assert.equal(vazios, 16);
  // Zero é informação no fluxo: o período sem nascimento tem 0 parto, com dado (não vazio).
  const sem = R.obter(s, 'nascimentos', { data_inicio: '2026-01-01', data_fim: '2026-01-31' }, 1, 50);
  const partos = sem.totais.find((x) => x.id === 'partos');
  assert.deepEqual([sem.n_linhas, partos.valor, partos.motivo], [0, 0, null], 'janeiro sem parto: zero de verdade');
  assert.ok(m.id['cria102'], 'a massa tem parto (o zero de janeiro é do período, não da base)');
});
