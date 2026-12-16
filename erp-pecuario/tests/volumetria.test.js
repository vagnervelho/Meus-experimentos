'use strict';
/**
 * Fase 5, E5.5 (CONTRATOS, seção 76): a volumetria (06, seção 11; R-18 e R-19) e a medição de desempenho na conta real.
 *
 * - AuditService.volumetria (pura): linhas de cada aba × o limiar de arquivamento (PERTO a partir de 80%, pela conta exata; ACIMA
 *   a partir de 100%), o ritmo por ano desde o marco zero (null com o motivo antes de 90 dias de uso: sem projeção inventada,
 *   R-14) e as células da grade × o limite de 10 milhões do planejamento.
 * - A checagem VOLUMETRIA da verificação de integridade (ALERTA): base pequena OK; com o limiar baixado pela configuração, a aba
 *   perto e a aba acima do limiar viram alerta com o ritmo; o resumo guardado e o estado da manutenção (alertas_estado.volumetria)
 *   levam as abas perto do limiar. A verificação continua com a mesma leitura da estrutura (a grade é lida antes dos cabeçalhos).
 * - runPerformanceCheck (pela função pública, como o dono roda pelo clasp run): a abertura, o painel de 60 meses, o relatório e a
 *   consulta pesada, duas vezes cada, com 2 leituras e nenhuma gravação por consulta; a volumetria pela grade; sem dado sensível;
 *   a pausa entre medições; o limite de tempo devolve `completo: false` com o cursor e a chamada seguinte continua de onde parou;
 *   a base não muda; o relatório vai para a pasta Testes e o cursor é limpo.
 * - A base sintética da medição (tests/apoio-volume.js, a de scripts/medir-desempenho.js) é determinística e cada comando dela
 *   cabe no orçamento da cota; o medidor responde em toda consulta de tela (2 leituras) e em um comando de cada tipo (3 leituras).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');

const { js, USUARIO, PASTOS } = S;

test('volumetria pura: PERTO a partir de 80% do limiar pela conta exata, ACIMA a partir de 100%, ritmo por ano e anos até o limiar', () => {
  const s = S.sistema({ semCadastro: true });
  const V = (e) => js(s.G.AuditService.volumetria(e));
  const r = V({
    linhas: { A: 47999, B: 48000, C: 60000, D: 61000, E: 0 }, limiar: 60000, marco_zero: '2025-01-01', hoje: '2026-01-01',
    grade: { A: { linhas: 48000, colunas: 10 }, B: { linhas: 48001, colunas: 6 }, OUTRA: { linhas: 1000, colunas: 26 } },
  });
  const por = Object.fromEntries(r.abas.map((a) => [a.tabela, a]));
  // 47.999 é 79,998%: o percentual arredondado mostra 80, mas a situação é OK (a conta é exata).
  assert.deepEqual(['A', 'B', 'C', 'D', 'E'].map((t) => [por[t].pct, por[t].situacao]), [[80, 'OK'], [80, 'PERTO'], [100, 'ACIMA'], [101.7, 'ACIMA'], [0, 'OK']]);
  assert.deepEqual(r.perto.map((a) => a.tabela), ['D', 'C', 'B'], 'as perto e acima, da mais cheia');
  assert.equal(r.abas[0].tabela, 'D');
  // Um ano de uso (365 dias): o ritmo é o número de linhas; B chega ao limiar em 12.000 / 48.000 = 0,25 ano; C e D já passaram.
  assert.equal(r.dias_de_uso, 365);
  assert.deepEqual([por.B.por_ano, por.B.anos_ate_limiar, por.C.anos_ate_limiar, por.D.anos_ate_limiar, por.E.anos_ate_limiar], [48000, 0.3, 0, 0, null]);
  // As células de TODAS as abas da grade (a do dono também conta no limite): 480.000 + 288.006 + 26.000.
  assert.deepEqual(r.celulas, { total: 794006, limite: 10000000, pct: 7.9, situacao: 'OK', motivo: null });
  assert.deepEqual([r.limiar, r.aviso_pct], [60000, 80]);
  // Menos de 90 dias de uso: sem ritmo (null com o motivo), nunca um ritmo inventado; sem grade, as células ficam sem valor.
  const cedo = V({ linhas: { A: 50000 }, limiar: 60000, marco_zero: '2026-01-01', hoje: '2026-03-01', grade: null });
  assert.deepEqual([cedo.abas[0].por_ano, cedo.abas[0].motivo_por_ano, cedo.abas[0].anos_ate_limiar, cedo.abas[0].situacao], [null, 'DADOS_INSUFICIENTES', null, 'PERTO']);
  assert.deepEqual(cedo.celulas, { total: null, limite: 10000000, pct: null, situacao: 'OK', motivo: 'DADOS_INSUFICIENTES' });
  const semMarco = V({ linhas: { A: 10 }, limiar: 60000, marco_zero: null, hoje: '2026-03-01', grade: {} });
  assert.deepEqual([semMarco.dias_de_uso, semMarco.abas[0].por_ano, semMarco.celulas.total, semMarco.celulas.situacao], [null, null, 0, 'OK']);
  // As células: 8 milhões é PERTO; 10 milhões, ACIMA.
  assert.equal(V({ linhas: {}, limiar: 60000, grade: { X: { linhas: 400000, colunas: 20 } } }).celulas.situacao, 'PERTO');
  assert.equal(V({ linhas: {}, limiar: 60000, grade: { X: { linhas: 500000, colunas: 20 } } }).celulas.situacao, 'ACIMA');
});

/** Sistema com 420 vacas no Pasto A (entrada inicial com peso: 420 linhas em EVENTO_ANIMAIS, PESAGENS, ANIMAIS...). */
function comRebanho() {
  const s = S.sistema();
  s.api = (rota, dados, chave) => js(s.gas.exec(() => s.G.api({ rota, dados: dados || {}, idempotencyKey: chave || 'vol-' + Math.random(), avisosAceitos: [] })));
  s.ok = (rota, dados) => { const r = s.api(rota, dados); assert.equal(r.ok, true, rota + ': ' + JSON.stringify(r.error)); return r.data; };
  const bichos = Array.from({ length: 420 }, (_, i) => S.bicho({ brinco: String(5000 + i), partos_previos: 1, data_nascimento: '2021-03-10', data_nascimento_confianca: 'ESTIMADA', peso: 400, metodo_pesagem: 'BALANCA' }));
  s.entrada = s.ok('evento.registrar', S.entradaInicial(bichos, { event_date: '2026-01-01' }));
  return s;
}

test('verificação de integridade: VOLUMETRIA OK na base pequena; com o limiar baixado, a aba perto e a acima viram alerta com o ritmo; resumo e estado levam as abas', () => {
  const s = comRebanho();
  const ok = s.integridade();
  assert.equal(ok.checagens.find((c) => c.codigo === 'VOLUMETRIA').situacao, 'OK');
  assert.deepEqual(ok.volumetria.perto, []);
  assert.equal(ok.volumetria.limiar, 60000);
  assert.deepEqual(ok.volumetria.maiores.slice(0, 2).map((a) => [a.tabela, a.linhas]), [['ANIMAIS', 420], ['EVENTO_ANIMAIS', 420]].sort((a, b) => (a[0] < b[0] ? -1 : 1)));
  assert.equal(ok.volumetria.celulas.situacao, 'OK');
  assert.ok(ok.volumetria.celulas.total > 0, 'as células vêm da grade da planilha');
  // Limiar de 1.000 linhas (o mínimo): uma transferência dos 420 leva EVENTO_ANIMAIS a 840 (84%, PERTO); outra, a 1.260 (ACIMA).
  s.ok('config.salvar', { valores: { arquivamento_limiar_linhas: '1000' } });
  const transferir = (de, para, data) => s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: data, pasto_origem_id: de, pasto_destino_id: para }, animais: s.entrada.animais.map((a) => ({ animal_id: a.animal_id })) });
  transferir(PASTOS.A, PASTOS.B, '2026-06-01');
  const perto = s.integridade();
  assert.equal(perto.ok, true, 'volumetria é alerta, não erro');
  const achados = perto.achados.filter((a) => a.checagem === 'VOLUMETRIA');
  assert.deepEqual(achados.map((a) => [a.tabela, a.severidade, a.campo]), [['EVENTO_ANIMAIS', 'ALERTA', 'linhas']]);
  // Hoje é 13/11/2026: 316 dias desde o marco zero; 840 linhas → 970 por ano; faltam 160 → 0,2 ano.
  assert.equal(achados[0].mensagem, 'A aba EVENTO_ANIMAIS tem 840 linhas e está com 84,0% do limiar de arquivamento (1.000 linhas). No ritmo de 970 linhas por ano, chega ao limiar em cerca de 0,2 ano(s). Os comandos e as telas ficam mais lentos com a aba cheia: planeje o arquivamento dos fatos antigos.');
  assert.equal(perto.checagens.find((c) => c.codigo === 'VOLUMETRIA').situacao, 'ALERTA');
  transferir(PASTOS.B, PASTOS.A, '2026-07-01');
  const acima = s.integridade();
  const a2 = acima.achados.filter((a) => a.checagem === 'VOLUMETRIA');
  assert.deepEqual(a2.map((a) => a.tabela), ['EVENTO_ANIMAIS']);
  assert.match(a2[0].mensagem, /^A aba EVENTO_ANIMAIS tem 1\.260 linhas e já passou do limiar de arquivamento \(1\.000 linhas\)\. Cresce cerca de 1\.455 linhas por ano\./);
  // O resumo da última verificação (Script Properties) e o estado da manutenção levam as abas perto do limiar.
  // A grade é a de cada verificação (outra execução): as 840 linhas acrescentadas cresceram a grade de EVENTO_ANIMAIS.
  assert.ok(acima.volumetria.celulas.total > ok.volumetria.celulas.total, 'a grade de agora, não a de outra execução');
  const resumo = JSON.parse(s.props()['INTEGRIDADE:' + s.banco()]);
  // Seção 87.a (expectativa mudada de propósito): o resumo leva também o ritmo de cada aba perto, o limiar e as células, para o
  // alerta VOLUMETRIA de alerta.listar remontar o texto da checagem pela mesma função (AuditService.avisosVolumetria).
  assert.deepEqual(resumo.volumetria.perto, [{ tabela: 'EVENTO_ANIMAIS', linhas: 1260, pct: 126, situacao: 'ACIMA', anos_ate_limiar: 0, por_ano: 1455 }]);
  assert.equal(resumo.volumetria.limiar, 1000);
  assert.deepEqual(resumo.volumetria.celulas, { total: acima.volumetria.celulas.total, limite: 10000000, pct: acima.volumetria.celulas.pct, situacao: 'OK' });
  assert.equal(typeof resumo.volumetria.celulas_pct, 'number');
  const est = s.exec((ctx) => s.G.Maintenance.estado(ctx));
  assert.deepEqual(est.alertas_estado.volumetria, { verificado_em: resumo.gerado_em, perto: resumo.volumetria.perto, celulas_pct: resumo.volumetria.celulas_pct, limiar: 1000, celulas: resumo.volumetria.celulas });
});

test('grade da volumetria sem leitura a mais: a da estrutura já lida pela porta (se ela não gravou depois); senão, lida agora', () => {
  const s = S.sistema({ semCadastro: true });
  const medir = (fn) => s.gas.requisicoes.medir(() => js(s.exec(fn)));
  // Porta nova (sem estrutura guardada): a grade faz a leitura da estrutura que os cabeçalhos fariam; depois, os cabeçalhos e o lote.
  assert.deepEqual(medir((ctx) => s.G.AuditService.verificarIntegridade(ctx)).porMetodo, { 'sheets.spreadsheets.get': 1, 'sheets.spreadsheets.values.batchGet': 2 });
  // Pela rota (a estrutura já foi lida pela porta da execução): a grade vem dessa leitura, sem outra (a mesma conta de antes da E5.5).
  const api = (rota) => medir(() => s.G.api({ rota, dados: {}, idempotencyKey: 'g-' + rota, avisosAceitos: [] }));
  assert.deepEqual(api('sistema.integridade').porMetodo, { 'sheets.spreadsheets.get': 1, 'sheets.spreadsheets.values.batchGet': 2 });
  const porta = (fn) => medir((ctx) => fn(ctx.io));
  // Depois de ler a estrutura, a grade é a dela; depois de uma gravação da porta, a grade é lida de novo (a gravação a cresce).
  assert.deepEqual(porta((io) => { io.grade(); return io.grade(); }).porMetodo, { 'sheets.spreadsheets.get': 1 }, 'duas grades seguidas: uma leitura');
  const gravou = porta((io) => {
    const antes = io.grade().AUDITORIA.linhas;
    io.lerCabecalhos(['AUDITORIA']);
    io.anexar({ AUDITORIA: [{ audit_id: 'teste-grade' }] });
    return [antes, io.grade().AUDITORIA.linhas];
  });
  assert.equal(gravou.porMetodo['sheets.spreadsheets.get'], 2, JSON.stringify(gravou.porMetodo));
  assert.ok(gravou.valor[1] >= gravou.valor[0], 'a grade de depois da gravação');
});

test('runPerformanceCheck (função pública): abertura, painel de 60 meses, relatório (a prévia e a página de 1.000 linhas do CSV), exportação XLSX e PDF e consulta pesada, 2 vezes, 2 leituras cada; volumetria; sem dado sensível; base intacta', () => {
  const s = comRebanho();
  const antes = { versao: s.props()['DATA_VERSION:' + s.banco()], ops: s.tabela('OPERACOES').length };
  const t0 = s.gas.run('Date.now()');
  const m = s.gas.requisicoes.medir(() => js(s.gas.exec(() => s.G.runPerformanceCheck())));
  const rel = m.valor;
  assert.equal(rel.completo, true);
  // Revisão da Fase 5, rodada 1 (CONTRATOS, seção 83, achado 12; expectativa mudada de propósito): a medição passou a cobrir a
  // página de 1.000 linhas do relatório (a parte do CSV montado no aparelho, a maior resposta) e a exportação em XLSX e em PDF.
  // A única gravação na Sheets API é a da planilha temporária da conversão do XLSX (uma por vez; a base não muda).
  assert.equal(m.gravacoes, 2, 'só as gravações da planilha temporária do XLSX (2 vezes)');
  assert.deepEqual(rel.medidas.map((x) => x.id), ['ABERTURA', 'PAINEL_60_MESES', 'RELATORIO', 'RELATORIO_1000', 'EXPORTACAO', 'CONSULTA_PESADA']);
  // A abertura é o que a tela Início pede: o sistema e o painel com os alertas numa ida (dashboard.obter com com_alertas, E5.4).
  assert.deepEqual(rel.medidas.map((x) => x.consultas.map((c) => c.rota)), [['sistema.bootstrap', 'dashboard.obter'], ['dashboard.obter'], ['relatorio.obter'], ['relatorio.obter'], ['relatorio.exportar', 'relatorio.exportar'], ['financeiro.patrimonio']]);
  rel.medidas.forEach((x) => x.consultas.forEach((c, j) => {
    assert.equal(c.vezes.length, 2, c.rota);
    const grava = x.id === 'EXPORTACAO' && j === 0 ? 1 : 0;
    c.vezes.forEach((v) => assert.deepEqual([v.ok, v.erro, v.leituras, v.gravacoes], [true, null, 2, grava], x.id + ' ' + c.rota + ' ' + JSON.stringify(v)));
    assert.ok(c.vezes[0].kb > 0 && typeof c.vezes[0].ms === 'number');
  }));
  // A página de 1.000 linhas: a resposta maior que a da prévia (100 linhas); a exportação: o tamanho do arquivo (XLSX e PDF).
  assert.ok(rel.medidas[3].consultas[0].vezes[0].kb > rel.medidas[2].consultas[0].vezes[0].kb, 'a página de 1.000 linhas pesa mais que a prévia');
  assert.deepEqual(rel.medidas[4].consultas.map((c) => c.formato), ['XLSX', 'PDF']);
  rel.medidas[4].consultas.forEach((c) => c.vezes.forEach((v) => assert.ok(v.arquivo_kb > 0, c.formato + ': o tamanho do arquivo')));
  // Volumetria pela grade: todas as abas do sistema, com a leitura que custou (só a configuração: a grade é a da estrutura que a
  // execução já leu nas consultas, sem gravação depois).
  assert.equal(rel.volumetria.abas.length, s.G.Schema.nomesTabelas().length);
  assert.deepEqual(rel.volumetria.abas.find((a) => a.tabela === 'EVENTO_ANIMAIS'), { tabela: 'EVENTO_ANIMAIS', linhas: 420, colunas: 14, pct: 0.7, situacao: 'OK', por_ano: 485 });
  assert.equal(rel.volumetria.leituras, 1);
  assert.deepEqual([rel.volumetria.limiar, rel.volumetria.outras_abas, rel.volumetria.celulas.situacao], [60000, 0, 'OK']);
  // Pela função pública, o perfil da execução é o longo (editor e clasp run).
  assert.equal(rel.cota.perfil, 'LONGA');
  // A pausa entre as medições (5 s entre cada uma das 6): o relógio andou ao menos 25 s.
  assert.ok(Date.parse(rel.gerado_em) - t0 >= 25000, 'pausa entre medições');
  // Sem dado sensível: nenhum e-mail, nenhum ID (de planilha, de arquivo, de animal) e nenhuma data do dono no relatório.
  const texto = JSON.stringify(rel);
  assert.doesNotMatch(texto, /@|[0-9a-f]{8}-[0-9a-f]{4}-|1Plan|1Arq|1Past|2026-01-01|Fazenda|Pasto A/);
  assert.doesNotMatch(texto, new RegExp(s.banco()));
  // A base não mudou; o relatório foi para a pasta Testes; o cursor foi limpo.
  assert.deepEqual({ versao: s.props()['DATA_VERSION:' + s.banco()], ops: s.tabela('OPERACOES').length }, antes);
  const lista = js(s.gas.exec(() => s.G.FileService.porta().listar('testes', {})));
  assert.deepEqual(lista.map((f) => f.appProperties.erp_tipo), ['DESEMPENHO']);
  // Os arquivos exportados pela medição foram para a lixeira logo depois (nada fica na pasta Exportações do dono).
  assert.deepEqual(js(s.gas.exec(() => s.G.FileService.porta().listar('exportacoes', {}))), [], 'nenhum arquivo da medição na pasta Exportações');
  assert.match(rel.arquivo, /^ERP Pecuário — desempenho .*\.json$/);
  assert.equal(s.props().DESEMPENHO_CURSOR, undefined);
});

test('runPerformanceCheck: sem tempo para a próxima medição, pausa com o cursor (completo: false); a chamada seguinte continua de onde parou', () => {
  const s = comRebanho();
  const rodar = (o) => js(s.gas.exec(() => s.G.TestRunner.runPerformanceCheck(Object.assign({ usuario: USUARIO }, o || {}))));
  // Limite de 1 s: a abertura cabe (é a primeira, sem pausa antes); a pausa de 5 s antes do painel não.
  const r1 = rodar({ limiteMs: 1000 });
  assert.deepEqual([r1.completo, r1.pausa, r1.proxima, r1.execucoes, r1.medidas.map((x) => x.id)], [false, 'TEMPO', 'PAINEL_60_MESES', 1, ['ABERTURA']]);
  assert.match(r1.mensagem, /Rode runPerformanceCheck de novo para continuar/);
  assert.ok(s.props().DESEMPENHO_CURSOR, 'cursor guardado');
  assert.doesNotMatch(s.props().DESEMPENHO_CURSOR, /@/);
  const r2 = rodar();
  assert.deepEqual([r2.completo, r2.execucoes, r2.medidas.map((x) => x.id)], [true, 2, ['ABERTURA', 'PAINEL_60_MESES', 'RELATORIO', 'RELATORIO_1000', 'EXPORTACAO', 'CONSULTA_PESADA']]);
  // O painel de 60 meses foi medido com o período que a abertura da primeira execução guardou no cursor.
  assert.deepEqual(r2.medidas[1].consultas[0].vezes.map((v) => v.ok), [true, true]);
  assert.equal(s.props().DESEMPENHO_CURSOR, undefined);
  // Sem o fim do período guardado pela abertura (cursor de uma abertura que falhou): o painel de 60 meses não é medido, com o
  // motivo (nada inventado); as outras medições seguem.
  const v = S.sistema({ semCadastro: true });
  const r3 = js(v.gas.exec(() => v.G.TestRunner.runPerformanceCheck({ usuario: USUARIO, limiteMs: 1000 })));
  assert.equal(r3.completo, false);
  const cursor = JSON.parse(v.props().DESEMPENHO_CURSOR);
  assert.equal(typeof cursor.estado.inicio60, 'string', 'sem marco zero, os 60 meses contam do fim do período');
  delete cursor.estado.inicio60;
  v.gas.props.script._data.set('DESEMPENHO_CURSOR', JSON.stringify(cursor));
  const r4 = js(v.gas.exec(() => v.G.TestRunner.runPerformanceCheck({ usuario: USUARIO })));
  assert.equal(r4.completo, true);
  assert.deepEqual(r4.medidas[1].consultas, [{ rota: 'dashboard.obter', motivo: 'DADOS_INSUFICIENTES', mensagem: 'A abertura não trouxe o fim do período do painel: não há como montar os 60 meses para medir.' }]);
  assert.deepEqual(r4.medidas.slice(2).map((x) => x.consultas[0].vezes.map((t) => t.ok)), [[true, true], [true, true], [true, true], [true, true]]);
});

test('base sintética (tests/apoio-volume.js) determinística e o medidor das telas e dos comandos: 2 leituras por consulta, 3 por comando', () => {
  const V = require('./apoio-volume');
  const crypto = require('node:crypto');
  // Uma base pequena (1 ano, 40 cabeças no início) montada duas vezes pela api(): as mesmas planilhas, linha a linha.
  const retrato = (b) => crypto.createHash('sha1').update(JSON.stringify(b.s.G.Schema.nomesTabelas().map((aba) => b.s.gas.planilhas.matriz(b.s.banco(), aba)))).digest('hex');
  const a = V.montarBase({ anos: 1, cabecas: 40 });
  const b = V.montarBase({ anos: 1, cabecas: 40 });
  assert.equal(retrato(a), retrato(b), 'mesma semente, mesma base');
  assert.equal(a.comandos, b.comandos);
  assert.ok(a.comandos > 150, 'um ano de manejo e financeiro: ' + a.comandos + ' comandos');
  // Cada comando da montagem dentro do orçamento da cota (tests/cota.orcamento.test.js: 3 leituras; até 6 gravações).
  Object.keys(a.stats).forEach((rota) => {
    assert.ok(a.stats[rota].leituras_max <= 3 && a.stats[rota].gravacoes_max <= 6, rota + ' ' + JSON.stringify(a.stats[rota]));
  });
  const linhas = V.linhasPorAba(a.s);
  ['EVENTO_ANIMAIS', 'PESAGENS', 'SANIDADE', 'REPRODUCAO', 'FINANCEIRO', 'RATEIOS', 'ALOCACOES_FINANCEIRAS'].forEach((aba) => assert.ok(linhas[aba].linhas > 0, aba));
  // As consultas de tela do medidor (scripts/medir-desempenho.js): todas respondem, com 2 leituras e nenhuma gravação.
  const telas = V.medirTelas(a, 1);
  assert.equal(telas.length, V.consultasDeTela(a).length);
  telas.forEach((t) => assert.deepEqual([t.leituras, t.gravacoes], [2, 0], t.nome));
  // Um comando de cada tipo principal: 3 leituras e 4 gravações (a baixa e o preço, 5: a configuração do caixa e a tabela).
  const cmds = V.medirComandos(a);
  assert.equal(cmds.length, 14);
  cmds.forEach((c) => assert.deepEqual([c.leituras, c.gravacoes], [3, /^(parcela\.baixar|preco\.salvar)/.test(c.nome) ? 5 : 4], c.nome));
});
