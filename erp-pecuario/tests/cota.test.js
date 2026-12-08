'use strict';
/**
 * Cota da Google Sheets API (CONTRATOS, seção 69; docs/fase-0/12-fatos-de-plataforma.md, F-14): 60 leituras e 60
 * gravações por minuto POR USUÁRIO, recusa com 429 "Quota exceeded" ANTES de aplicar. O que se prova aqui:
 *  - a porta Cota (Database.cota) repete SÓ a recusa de cota, com espera exponencial e variação determinística no relógio
 *    falso; tetos da espera acumulada (WEB 20 s, LONGA 120 s, 20 s sob o lock, 5 min desde o início); esgotada → QUOTA;
 *  - outros erros não se repetem; a gravação recusada pela cota não foi aplicada (no fake e num comando inteiro);
 *  - o código QUOTA chega ao cliente com a mensagem para o dono, o reenvio com a mesma chave grava uma vez só;
 *  - o erro original do batchGet não se perde (lerIntervalos_), registrarFalha_ leva causa, recuperação e o motivo do
 *    ERROS_LOG descartado; Api.contexto distingue cota (QUOTA) de planilha apagada (CONFIG com "restaure um backup");
 *  - o plano ACEITACAO pausa na cota (completo: false) sem FALHOU e sem pular cenário, e a pausa entre cenários.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { createGas } = require('./harness');
const S = require('./apoio-sistema');

const js = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const USUARIO = 'dono@gmail.com';

/** Erro do contexto do harness com `details` (como o GoogleJsonResponseException dos serviços avançados). */
function erroGoogle(gas, mensagem, codigo) {
  const e = gas.run('(function (m) { return new Error(m); })')('GoogleJsonResponseException: API call to sheets.spreadsheets.values.batchGet failed with error: ' + mensagem);
  if (codigo) e.details = { code: codigo, message: mensagem };
  return e;
}
/** Porta Cota com relógio, espera e variação injetados; devolve {c, esperas, relogio}. */
function cotaDeTeste(G, opcoes) {
  const relogio = { agora: 1000000 };
  const esperas = [];
  const c = G.Database.cota(Object.assign({
    agoraMs: () => relogio.agora,
    dormir: (ms) => { esperas.push(ms); relogio.agora += ms; },
    variacao: () => 0.5,
  }, opcoes || {}));
  return { c, esperas, relogio };
}

test('recusa de cota: 429, "Quota exceeded", "Rate Limit Exceeded", "User rate limit"; permissão, 404 e AppError não são cota crua', () => {
  const gas = createGas();
  const D = gas.G.Database;
  assert.equal(D.recusaDeCota(erroGoogle(gas, "Quota exceeded for quota metric 'Read requests' and limit 'Read requests per minute per user'", 429)), true);
  assert.equal(D.recusaDeCota(erroGoogle(gas, 'Rate Limit Exceeded')), true);
  assert.equal(D.recusaDeCota(erroGoogle(gas, 'User rate limit exceeded.', 403)), true);
  assert.equal(D.recusaDeCota(erroGoogle(gas, 'qualquer coisa', 429)), true, '429 é cota, diga o texto o que disser');
  assert.equal(D.recusaDeCota(erroGoogle(gas, 'The caller does not have permission', 403)), false);
  assert.equal(D.recusaDeCota(erroGoogle(gas, 'Requested entity was not found.', 404)), false);
  assert.equal(D.recusaDeCota(erroGoogle(gas, 'Internal error encountered.', 500)), false);
  const q = gas.G.Validation.erro('QUOTA', 'x');
  assert.equal(D.recusaDeCota(q), false, 'a cota já convertida não é recusa crua');
  assert.equal(D.ehCota(q), true);
  assert.equal(D.ehCota(gas.G.Validation.erro('INTERNAL', 'x')), false);
  assert.equal(D.ehCota(null), false);
});

test('nova tentativa só para cota: espera 2 s, 4 s, 8 s... + variação determinística; o resultado da tentativa que passou volta', () => {
  const gas = createGas();
  const { c, esperas } = cotaDeTeste(gas.G, { perfil: 'LONGA' });
  let chamadas = 0;
  const r = c.chamar('sheets.spreadsheets.values.batchGet', () => {
    chamadas += 1;
    if (chamadas <= 4) throw erroGoogle(gas, 'Quota exceeded for quota metric', 429);
    return 'lido';
  });
  assert.equal(r, 'lido');
  assert.equal(chamadas, 5);
  assert.deepEqual(esperas, [2500, 4500, 8500, 16500], 'exponencial (2, 4, 8, 16 s) + metade da variação de 1 s');
  const e = js(c.estatisticas());
  assert.deepEqual([e.perfil, e.recusas, e.esperaMs, e.esgotada], ['LONGA', 4, 32000, false]);
  assert.match(e.ultima, /^sheets\.spreadsheets\.values\.batchGet: .*Quota exceeded/);
  assert.ok(gas.logs.some((l) => l[0] === 'warn' && /Cota do Google: sheets\.spreadsheets\.values\.batchGet recusada \(1ª vez\); nova tentativa em 2500 ms/.test(String(l[1][0]))));
  // Sem variação injetada, ela sai do relógio: no harness (relógio falso) duas execuções iguais esperam o mesmo.
  const rodar = () => {
    const g = createGas();
    g.exec(() => {
      g.G.Database.iniciarExecucao({ perfil: 'LONGA' });
      let n = 0;
      g.G.Database.cotaDaExecucao().chamar('x', () => { n += 1; if (n < 4) throw erroGoogle(g, 'Rate Limit Exceeded'); return n; });
    });
    return g.clock.sleeps.slice();
  };
  const a = rodar();
  assert.equal(a.length, 3);
  assert.deepEqual(rodar(), a, 'variação determinística');
  a.forEach((ms, i) => assert.ok(ms >= 2000 * 2 ** i && ms < 2000 * 2 ** i + 1000, 'espera ' + i + ': ' + ms));
});

test('teto da espera: WEB 20 s, LONGA 120 s, 20 s enquanto segura o lock e nunca além de 5 min do início; esgotado → QUOTA com a causa', () => {
  const gas = createGas();
  const G = gas.G;
  const sempre = () => { throw erroGoogle(gas, 'Quota exceeded for quota metric', 429); };
  const esgotar = (opcoes, antes) => {
    const t = cotaDeTeste(G, opcoes);
    if (antes) antes(t);
    let erro = null;
    try { t.c.chamar('sheets.spreadsheets.get', sempre); } catch (e) { erro = e; }
    return { erro, esperas: t.esperas, total: t.esperas.reduce((a, b) => a + b, 0), est: js(t.c.estatisticas()) };
  };
  const web = esgotar({ perfil: 'WEB' });
  assert.equal(web.erro.code, 'QUOTA');
  assert.equal(web.erro.message, G.Database.MSG_COTA);
  assert.match(web.erro.message, /O Google limitou o ritmo de acesso à planilha; aguarde alguns segundos e tente de novo/);
  assert.match(web.erro.causa, /Quota exceeded/);
  assert.equal(web.total, 20000, 'a espera acumulada encosta no teto WEB e para');
  assert.deepEqual(web.esperas, [2500, 4500, 8500, 4500]);
  assert.equal(web.est.esgotada, true);
  const longa = esgotar({ perfil: 'LONGA' });
  assert.equal(longa.total, 120000);
  assert.equal(longa.erro.code, 'QUOTA');
  const sobLock = esgotar({ perfil: 'LONGA' }, (t) => t.c.sobLock(true));
  assert.equal(sobLock.total, 20000, 'segurando o lock, 20 s: quem espera o lock espera 25 s (UnitOfWork.ESPERA_COMANDO_MS)');
  assert.ok(G.Database.COTA.tetoSobLockMs < G.UnitOfWork.ESPERA_COMANDO_MS);
  const tarde = esgotar({ perfil: 'LONGA' }, (t) => { t.relogio.agora += 299500; });
  assert.deepEqual([tarde.total, tarde.erro.code], [0, 'QUOTA'], 'a 0,5 s do prazo de 5 min não espera mais nada');
  // O teto sob o lock recomeça a cada vez que o lock é obtido (e não muda com o tryLock de quem já o tem).
  const t = cotaDeTeste(G, { perfil: 'LONGA' });
  t.c.sobLock(true);
  let n = 0;
  t.c.chamar('x', () => { n += 1; if (n <= 3) throw erroGoogle(gas, 'Rate Limit Exceeded'); return 1; });
  t.c.sobLock(true);
  assert.equal(js(t.c.estatisticas()).esperaSobLockMs, 15500);
  t.c.sobLock(false);
  t.c.sobLock(true);
  assert.equal(js(t.c.estatisticas()).esperaSobLockMs, 0);
});

test('outro erro não se repete: falha do Google, permissão, AppError e exceção comum sobem na primeira vez, intactos', () => {
  const gas = createGas();
  const G = gas.G;
  for (const erro of [erroGoogle(gas, 'Internal error encountered.', 500), erroGoogle(gas, 'The caller does not have permission', 403), G.Validation.erro('LOCKED', 'ocupado'), new Error('boom')]) {
    const { c, esperas } = cotaDeTeste(G, { perfil: 'LONGA' });
    let n = 0;
    assert.throws(() => c.chamar('x', () => { n += 1; throw erro; }), (e) => e === erro);
    assert.deepEqual([n, esperas], [1, []], String(erro.message));
  }
});

test('fake: a cota simulada é uma janela móvel de 60 s; a gravação recusada pela cota NÃO foi aplicada', () => {
  const gas = createGas();
  const G = gas.G;
  const id = gas.planilhas.criar('cota');
  const ler = () => js(gas.exec(() => G.Sheets.Spreadsheets.Values.get(id, 'A1:A3', { valueRenderOption: 'UNFORMATTED_VALUE' }).values || []));
  const gravar = (celula, v) => gas.tentar(() => G.Sheets.Spreadsheets.Values.batchUpdate({ valueInputOption: 'RAW', data: [{ range: celula, values: [[v]] }] }, id));
  gas.cota.ligar({ leituras: 100, gravacoes: 2 });
  assert.equal(gravar('A1', 'um').ok, true);
  assert.equal(gravar('A2', 'dois').ok, true);
  const recusada = gravar('A3', 'três');
  assert.equal(recusada.ok, false);
  assert.match(recusada.erro.message, /Quota exceeded for quota metric 'Write requests' and limit 'Write requests per minute per user'/);
  assert.equal(recusada.erro.details.code, 429);
  assert.deepEqual(ler(), [['um'], ['dois']], 'a terceira gravação não chegou');
  assert.deepEqual(gas.cota.recusas().map((r) => [r.servico, r.metodo, r.tipo]), [['sheets', 'spreadsheets.values.batchUpdate', 'gravacao']]);
  gas.clock.now += 30000;
  assert.equal(gravar('A3', 'três').ok, false, 'meio minuto depois as duas ainda estão na janela');
  gas.clock.now += 30001;
  assert.equal(gravar('A3', 'três').ok, true, 'um minuto depois a janela andou');
  assert.deepEqual(ler(), [['um'], ['dois'], ['três']]);
  // A recusa conta (contaRecusadas) quando pedido: insistir sem esperar piora a janela.
  for (const contaRecusadas of [false, true]) {
    gas.clock.now += 120000;
    gas.cota.ligar({ leituras: 1, contaRecusadas });
    ler();
    gas.clock.now += 30000;
    assert.throws(() => ler(), /Read requests per minute per user/);
    gas.clock.now += 30001;
    if (contaRecusadas) assert.throws(() => ler(), /Quota exceeded/, 'a recusa de 30 s atrás ainda conta na janela');
    else assert.deepEqual(ler().length, 3, 'só a aceita conta: um minuto depois dela, passa');
  }
  gas.cota.desligar();
  assert.deepEqual(ler(), [['um'], ['dois'], ['três']]);
});

test('comando sob a cota: a gravação recusada espera e repete sem duplicar nada; o envelope é ok e a integridade fecha', () => {
  const s = S.sistema();
  const { gas, G } = s;
  const prop = s.tabela('PROPRIEDADES')[0];
  const antes = { pastos: s.tabela('PASTOS').length, aud: s.tabela('AUDITORIA').length, ops: s.tabela('OPERACOES').length };
  gas.cota.ligar({ leituras: 100, gravacoes: 2, janelaMs: 5000 });
  const sonos = gas.clock.sleeps.length;
  const r = js(gas.exec(() => G.api({ rota: 'pasto.salvar', idempotencyKey: 'k-cota', dados: { campos: { property_id: prop.property_id, nome: 'Pasto da Cota', posse: 'PROPRIO' } } })));
  gas.cota.desligar();
  assert.equal(r.ok, true, JSON.stringify(r.error));
  const recusas = gas.cota.recusas();
  assert.ok(recusas.length >= 1 && recusas.every((x) => x.tipo === 'gravacao'), JSON.stringify(recusas));
  assert.ok(gas.clock.sleeps.length > sonos, 'esperou antes de repetir');
  assert.equal(s.tabela('PASTOS').length, antes.pastos + 1, 'um pasto, uma vez');
  assert.equal(s.tabela('PASTOS').filter((p) => p.nome === 'Pasto da Cota').length, 1);
  assert.equal(s.tabela('OPERACOES').length, antes.ops + 1);
  const op = s.tabela('OPERACOES').filter((o) => o.idempotency_key === 'k-cota');
  assert.deepEqual([op.length, op[0].status, !!op[0].aplicada_em], [1, 'CONFIRMADA', true]);
  assert.equal(s.integridade().ok, true);
  assert.ok(gas.logs.some((l) => l[0] === 'warn' && /Cota do Google: sheets\.spreadsheets\.batchUpdate recusada/.test(String(l[1][0]))));
  assert.ok(s.tabela('AUDITORIA').length > antes.aud);
});

test('QUOTA para o dono: cota esgotada vira o código QUOTA (não INTERNAL), sem ERROS_LOG; o reenvio com a mesma chave grava uma vez', () => {
  const s = S.sistema();
  const { gas, G } = s;
  const prop = s.tabela('PROPRIEDADES')[0];
  const errosAntes = s.tabela('ERROS_LOG').length;
  const pedido = { rota: 'pasto.salvar', idempotencyKey: 'k-quota', dados: { campos: { property_id: prop.property_id, nome: 'Pasto do Limite', posse: 'PROPRIO' } } };
  gas.logs.length = 0;
  gas.cota.ligar({ leituras: 2 });
  const r = js(gas.exec(() => G.api(pedido)));
  gas.cota.desligar();
  assert.equal(r.ok, false);
  assert.equal(r.error.code, 'QUOTA');
  assert.match(r.error.message, /O Google limitou o ritmo de acesso à planilha; aguarde alguns segundos e tente de novo/);
  assert.match(r.error.message, /não duplica/);
  const espera = gas.clock.sleeps.reduce((a, b) => a + b, 0);
  assert.ok(espera > 0 && espera <= G.Database.COTA.tetoWebMs, 'a api (WEB) esperou até 20 s: ' + espera);
  assert.ok(gas.logs.some((l) => l[0] === 'warn' && /api pasto\.salvar: o Google limitou o ritmo \(QUOTA\) \[causa: .*Quota exceeded/.test(String(l[1][0]))), 'a causa vai para o log');
  assert.equal(gas.logs.some((l) => l[0] === 'error' && /api pasto\.salvar/.test(String(l[1][0]))), false, 'QUOTA não é falha interna');
  assert.equal(s.tabela('ERROS_LOG').length, errosAntes, 'nada em ERROS_LOG (seria mais uma requisição contra a cota)');
  // Um minuto depois, o mesmo formulário (a mesma chave): grava uma vez; o segundo reenvio é duplicado.
  gas.clock.now += 61000;
  const de_novo = js(gas.exec(() => G.api(pedido)));
  assert.equal(de_novo.ok, true, JSON.stringify(de_novo.error));
  const dup = js(gas.exec(() => G.api(pedido)));
  assert.deepEqual([dup.ok, dup.meta.duplicado, dup.data.pasture_id], [true, true, de_novo.data.pasture_id]);
  assert.equal(s.tabela('PASTOS').filter((p) => p.nome === 'Pasto do Limite').length, 1);
  assert.equal(s.integridade().ok, true);
});

test('Api.contexto: cota → QUOTA; planilha apagada ou sem permissão → CONFIG "restaure um backup"; sem resposta → CONFIG "tente de novo"', () => {
  const s = S.sistema();
  const { gas, G } = s;
  const consulta = () => js(gas.exec(() => G.api({ rota: 'evento.listar', dados: {} })));
  gas.cota.ligar({ leituras: 0 });
  const q = consulta();
  gas.cota.desligar();
  assert.equal(q.error.code, 'QUOTA');
  // Falha passageira do Google na leitura da estrutura: CONFIG que manda tentar de novo (não fala em planilha apagada).
  const original = G.Sheets.Spreadsheets.get;
  G.Sheets.Spreadsheets.get = () => { throw erroGoogle(gas, 'Internal error encountered.', 500); };
  let r;
  try { r = consulta(); } finally { G.Sheets.Spreadsheets.get = original; }
  assert.equal(r.error.code, 'CONFIG');
  assert.match(r.error.message, /o Google não respondeu\. Tente de novo em instantes/);
  assert.ok(gas.logs.some((l) => l[0] === 'error' && /planilha-banco inacessível \(sem resposta\)/.test(String(l[1][0]))));
  gas.planilhas.tornarInacessivel(s.banco());
  const apagada = consulta();
  assert.equal(apagada.error.code, 'CONFIG');
  assert.match(apagada.error.message, /apagada, está na lixeira ou perdeu a permissão\. Tire-a da lixeira do Drive ou restaure um backup/);
});

test('lerIntervalos_: o erro original do batchGet sobe intacto e sem spreadsheets.get depois; intervalo desconhecido → CONFIG ou o original com a recuperação', () => {
  const s = S.sistema();
  const { gas, G } = s;
  const lerBatch = G.Sheets.Spreadsheets.Values.batchGet;
  const lerGet = G.Sheets.Spreadsheets.get;
  const io = () => G.Database.abrir(s.banco(), { primitiva: 'SHEETS_TYPED' });
  const comFalha = (batchGet, get, fn) => {
    G.Sheets.Spreadsheets.Values.batchGet = batchGet;
    if (get) G.Sheets.Spreadsheets.get = get;
    try { return gas.tentar(fn); } finally { G.Sheets.Spreadsheets.Values.batchGet = lerBatch; G.Sheets.Spreadsheets.get = lerGet; }
  };
  // 1) Falha qualquer do batchGet (500): a mesma mensagem, nenhuma leitura de estrutura gasta numa "recuperação".
  let depois = null;
  const r1 = comFalha(() => { throw erroGoogle(gas, 'Internal error encountered.', 500); }, null, () => {
    const p = io();
    p.meta();
    depois = gas.requisicoes.total();
    return p.ler(['PASTOS']);
  });
  assert.equal(r1.ok, false);
  assert.match(r1.erro.message, /Internal error encountered\./);
  assert.equal(r1.erro.details.code, 500, 'o próprio erro do Google, não um embrulho');
  assert.equal(gas.requisicoes.resumo(depois).porMetodo['sheets.spreadsheets.get'], undefined, 'nenhum spreadsheets.get depois da falha');
  // 2) "Unable to parse range" de aba que a estrutura guardada tem, e a releitura da estrutura também falha: sobe o
  //    erro ORIGINAL, com o da releitura em `recuperacao` (antes, o da releitura escondia o do batchGet).
  const r2 = comFalha(() => { throw erroGoogle(gas, 'Unable to parse range: PASTOS!A1:ZZ', 400); }, () => { throw erroGoogle(gas, "Quota exceeded for quota metric 'Read requests'", 429); }, () => {
    const p = G.Database.abrir(s.banco(), { primitiva: 'SHEETS_TYPED', cota: G.Database.cota({ dormir: () => {}, tetoMs: 0 }) });
    p.ler(['PASTOS']);
  });
  assert.equal(r2.ok, false);
  assert.match(r2.erro.message, /Unable to parse range: PASTOS/);
  assert.match(r2.erro.recuperacao, /limitou o ritmo|Quota exceeded/);
  // 3) A aba sumiu de verdade (apagada por fora): a releitura (uma só) acha a falta → CONFIG com o nome da aba.
  gas.exec(() => { const ss = G.SpreadsheetApp.openById(s.banco()); ss.deleteSheet(ss.getSheetByName('PASTOS')); });
  const m = gas.requisicoes.medir(() => gas.tentar(() => io().ler(['PASTOS'])));
  assert.equal(m.valor.ok, false);
  assert.equal(m.valor.erro.code, 'CONFIG');
  assert.match(m.valor.erro.message, /A aba PASTOS não existe na planilha do sistema/);
});

test('registrarFalha_: INTERNAL vai ao log com a causa e o erro da recuperação; ERROS_LOG descartado diz o motivo', () => {
  const s = S.sistema();
  const { gas, G } = s;
  const prop = s.tabela('PROPRIEDADES')[0];
  gas.logs.length = 0;
  // 1ª gravação (fase A) falha; a recuperação também falha; e a gravação do ERROS_LOG também.
  [1, 2, 3].forEach((n) => gas.falhas.falharNaEscrita(1, { mensagem: 'falha injetada ' + n }));
  const r = js(gas.exec(() => G.api({ rota: 'pasto.salvar', idempotencyKey: 'k-falha', dados: { campos: { property_id: prop.property_id, nome: 'P', posse: 'PROPRIO' } } })));
  gas.falhas.limpar();
  assert.equal(r.error.code, 'INTERNAL');
  const erros = gas.logs.filter((l) => l[0] === 'error').map((l) => String(l[1][0]).split('\n')[0]);
  assert.ok(erros.some((t) => /^api pasto\.salvar: .*\[causa: falha injetada 1; recuperação: falha injetada 2\]$/.test(t)), erros.join('\n'));
  assert.ok(erros.some((t) => /^api pasto\.salvar: 1 registro\(s\) não foram gravados em ERROS_LOG \(motivo: falha injetada 3\)\.$/.test(t)), erros.join('\n'));
});

test('plano ACEITACAO: cota esgotada pausa (completo: false, pausa COTA) no mesmo cenário, sem FALHOU e sem pular; depois termina', () => {
  const gas = createGas({ order: 'alpha' });
  const G = gas.G;
  gas.exec(() => G.setup());
  const rodar = (opcoes) => js(gas.exec(() => G.TestRunner.runAcceptanceTests(Object.assign({ usuario: USUARIO, plano: 'ACEITACAO' }, opcoes || {}))));
  // Leituras de menos para a execução: o PREPARO (o primeiro cenário) esbarra na cota e o plano pausa nele.
  gas.cota.ligar({ leituras: 5, janelaMs: 3600000 });
  const pausa = rodar();
  gas.cota.desligar();
  assert.equal(pausa.completo, false, JSON.stringify(pausa).slice(0, 400));
  assert.equal(pausa.pausa, 'COTA');
  assert.equal(pausa.proximo, 'PREPARO');
  assert.match(pausa.mensagem, /Nada falhou nem foi pulado: aguarde um minuto e rode runAcceptanceTests de novo para continuar do cenário PREPARO/);
  const props = () => Object.fromEntries(gas.props.script._data);
  assert.equal(JSON.parse(props().TEST_CURSOR).proximo, 0, 'o cursor continua no PREPARO');
  assert.equal(props()['TEST_RESULTADO:0'], undefined, 'nenhum resultado gravado para o cenário interrompido');
  // A segunda chamada (cota livre) continua do PREPARO e vai até o fim sem nenhum FALHOU.
  let rel = rodar({ limiteMs: 10 * 60 * 1000 });
  for (let i = 0; i < 20 && !rel.completo; i++) rel = rodar({ limiteMs: 10 * 60 * 1000 });
  assert.equal(rel.completo, true);
  const falhas = (rel.cenarios || []).filter((c) => c.situacao === 'FALHOU');
  assert.deepEqual(falhas.map((c) => c.id + ': ' + c.falha), []);
  assert.deepEqual((rel.cenarios || []).map((c) => c.id), JSON.parse(JSON.stringify(G.TestRunner.CENARIOS)), 'nenhum cenário pulado');
});

test('plano ACEITACAO: a pausa entre cenários (TEST_PAUSA_MS ou pausaMs) espera entre um cenário e o próximo; valor inválido é recusado', () => {
  const gas = createGas({ order: 'alpha' });
  const G = gas.G;
  gas.exec(() => G.setup());
  gas.props.script.setProperty('TEST_PAUSA_MS', 'muito');
  assert.throws(() => gas.exec(() => G.TestRunner.runAcceptanceTests({ usuario: USUARIO, plano: 'ACEITACAO' })), /TEST_PAUSA_MS inválido: "muito"\. Use um número inteiro de milissegundos entre 0 e 60000/);
  gas.props.script.setProperty('TEST_PAUSA_MS', '7000');
  const pausasDe = (ms, desde) => gas.clock.sleeps.slice(desde).filter((x) => x === ms).length;
  // Limite de 1 ms: o PREPARO roda (o relógio falso não anda), a pausa de 7 s vem antes do 2º cenário, e o limite
  // estourado (pela própria pausa) para o plano depois dele.
  let desde = gas.clock.sleeps.length;
  const r = js(gas.exec(() => G.TestRunner.runAcceptanceTests({ usuario: USUARIO, plano: 'ACEITACAO', limiteMs: 1 })));
  assert.deepEqual([r.completo, r.feitos, pausasDe(7000, desde)], [false, 2, 1]);
  // pausaMs vale sobre TEST_PAUSA_MS: uma pausa de 9 s antes de cada cenário desta chamada, menos o primeiro.
  desde = gas.clock.sleeps.length;
  const r2 = js(gas.exec(() => G.TestRunner.runAcceptanceTests({ usuario: USUARIO, plano: 'ACEITACAO', pausaMs: 9000, limiteMs: 60 * 60 * 1000 })));
  assert.equal(r2.completo, true);
  assert.deepEqual(r2.cenarios.filter((c) => c.situacao === 'FALHOU').map((c) => c.id), []);
  assert.equal(pausasDe(9000, desde), G.TestRunner.CENARIOS.length - 2 - 1);
  assert.equal(pausasDe(7000, desde), 0);
});
