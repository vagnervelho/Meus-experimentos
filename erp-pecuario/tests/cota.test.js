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
 *  - a escolha da forma de gravação e a conferência das posições deixam a recusa de cota subir (não a tomam por falha da
 *    forma nem da leitura das células);
 *  - o plano ACEITACAO pausa na cota (completo: false) sem FALHOU e sem pular cenário, e a pausa entre cenários; sob a cota
 *    simulada da conta real, o ritmo do próprio plano o mantém abaixo do limite, e com outra execução gastando a cota o
 *    cenário interrompido roda de novo numa base nova.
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

test('escolha da forma de gravação sob a cota: a recusa sobe (QUOTA) e NÃO adota a forma seguinte; o setup não grava IO_PRIMITIVE e, livre a cota, escolhe SHEETS_TYPED', () => {
  const gas = createGas({ order: 'alpha' });
  const G = gas.G;
  // Direto: o corpus da SHEETS_TYPED esbarra na cota (nenhuma gravação cabe na janela de 1 h). Antes da correção, o catch
  // tratava a recusa como reprovação da forma e adotava a SHEETS_RAW (ou a do SpreadsheetApp, que não passa pela cota).
  const banco = gas.planilhas.criar('Corpus sob cota');
  gas.cota.ligar({ leituras: 1000, gravacoes: 0, janelaMs: 3600000 });
  let erro = null;
  try { gas.exec(() => G.Database.escolherPrimitiva(banco)); } catch (e) { erro = e; }
  gas.cota.desligar();
  assert.ok(erro && G.Database.ehCota(erro), 'a recusa de cota sobe: ' + (erro && erro.message));
  assert.ok(gas.cota.recusas().some((x) => x.tipo === 'gravacao'), 'a recusa veio do corpus (a gravação de teste)');
  // Pelo setup: a cota esgota nas primeiras leituras; nada de IO_PRIMITIVE gravado (nem a forma errada para sempre).
  gas.cota.ligar({ leituras: 4, gravacoes: 1000, janelaMs: 3600000 });
  erro = null;
  try { gas.exec(() => G.setup()); } catch (e) { erro = e; }
  gas.cota.desligar();
  assert.match(String(erro && erro.message), /O Google limitou o ritmo de acesso à planilha; aguarde alguns segundos e tente de novo/);
  const props = () => Object.fromEntries(gas.props.script._data);
  assert.equal(props().IO_PRIMITIVE, undefined, 'nenhuma forma de gravação adotada sob a cota');
  // O dono roda o setup de novo (cota livre): a forma é a SHEETS_TYPED, escolhida pelo corpus inteiro.
  const r = js(gas.exec(() => G.setup()));
  assert.equal(r.primitiva.primitiva, 'SHEETS_TYPED');
  assert.equal(props().IO_PRIMITIVE, 'SHEETS_TYPED');
  assert.deepEqual(JSON.parse(props().IO_PRIMITIVE_RELATORIO).resultados.map((x) => [x.primitiva, x.ok]), [['SHEETS_TYPED', true]]);
});

test('conferência das posições sob a cota: a recusa sobe, sem cair para a releitura das abas inteiras (mais leitura justamente sem cota)', () => {
  const gas = createGas({ order: 'alpha' });
  const G = gas.G;
  const banco = gas.planilhas.criar('Banco');
  const p1 = { pasture_id: 'p-1', property_id: 'prop', nome: 'Pasto 1', posse: 'PROPRIO', status: 'ATIVO', created_at: '2026-12-08T14:00:00.000Z', updated_at: '2026-12-08T14:00:00.000Z' };
  const out = js(gas.exec(() => {
    const io = G.Database.abrir(banco, { primitiva: 'SHEETS_TYPED' });
    io.criarTabelas(['PASTOS']);
    io.ler(['PASTOS']);
    const onde = io.anexar({ PASTOS: [p1] });
    io.flush();
    gas.cota.ligar({ leituras: 0, janelaMs: 3600000 });
    try {
      return { conferido: io.conferirPosicoes([{ tabela: 'PASTOS', linha: onde.PASTOS, id: 'p-1' }]) };
    } catch (e) {
      return { cota: G.Database.ehCota(e), mensagem: String(e.message) };
    } finally {
      gas.cota.desligar();
    }
  }));
  assert.equal(out.cota, true, JSON.stringify(out));
  assert.ok(!gas.logs.some((l) => l[0] === 'error' && /relidas inteiras/.test(String(l[1][0]))), 'não tratou a cota como falha da leitura das células');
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
  // Cada pausa entre cenários deixa uma linha no registro e um sono do tamanho pedido (o ritmo da cota também dorme, com
  // outros tamanhos e sem essa linha).
  const pausasDe = (ms, desde) => {
    const linhas = gas.logs.slice(desde).filter((l) => l[0] === 'log' && new RegExp('^aceitação: pausa de ' + ms + ' ms \\(TEST_PAUSA_MS\\) antes do cenário ').test(l[1][0]));
    return linhas.length;
  };
  // Limite de 1 ms: o PREPARO roda, a pausa de 7 s vem antes do 2º cenário, e o limite estourado (pela própria pausa)
  // para o plano depois dele.
  let desde = gas.logs.length;
  const sonos = gas.clock.sleeps.length;
  const r = js(gas.exec(() => G.TestRunner.runAcceptanceTests({ usuario: USUARIO, plano: 'ACEITACAO', limiteMs: 1 })));
  assert.deepEqual([r.completo, r.feitos, pausasDe(7000, desde)], [false, 2, 1]);
  assert.ok(gas.clock.sleeps.slice(sonos).includes(7000), 'a pausa dormiu 7 s');
  // pausaMs vale sobre TEST_PAUSA_MS: uma pausa de 9 s antes de cada cenário desta chamada, menos o primeiro.
  desde = gas.logs.length;
  const r2 = js(gas.exec(() => G.TestRunner.runAcceptanceTests({ usuario: USUARIO, plano: 'ACEITACAO', pausaMs: 9000, limiteMs: 60 * 60 * 1000 })));
  assert.equal(r2.completo, true);
  assert.deepEqual(r2.cenarios.filter((c) => c.situacao === 'FALHOU').map((c) => c.id), []);
  assert.equal(pausasDe(9000, desde), G.TestRunner.CENARIOS.length - 2 - 1);
  assert.equal(pausasDe(7000, desde), 0);
});

/**
 * O plano ACEITACAO inteiro sob a cota simulada da conta real (60 leituras e 60 gravações por minuto, janela móvel,
 * `latenciaMs` por requisição), como o dono o roda: execução LONGA, pausa de 2 s entre cenários e, a cada chamada que não
 * termina, um minuto de espera antes da próxima. `ocupar`: o que outra execução (o Web App aberto) gasta da cota no começo
 * de cada chamada. Devolve {rel, chamadas, recusas, pico: {leituras, gravacoes}} (pico: o máximo do próprio plano numa
 * janela de 60 s).
 */
function planoSobACota(ocupar) {
  const gas = createGas({ order: 'alpha' });
  const G = gas.G;
  gas.exec(() => G.setup());
  gas.cota.ligar({ leituras: 60, gravacoes: 60, janelaMs: 60000, latenciaMs: 150 });
  const desde = gas.requisicoes.total();
  const chamadas = [];
  let rel;
  do {
    if (ocupar) gas.cota.ocupar({ leituras: ocupar, gravacoes: ocupar });
    // Como o runAcceptanceTests do Code.js: execução LONGA (teto de 120 s de espera pela cota).
    rel = js(gas.exec(() => { G.Database.iniciarExecucao({ perfil: 'LONGA' }); return G.TestRunner.runAcceptanceTests({ usuario: USUARIO, plano: 'ACEITACAO', pausaMs: 2000 }); }));
    chamadas.push(rel.completo ? 'fim' : rel.proximo + (rel.pausa ? '(cota)' : '(tempo)'));
    gas.clock.now += 60000; // o dono espera um minuto e roda de novo
  } while (!rel.completo && chamadas.length < 30);
  const recusas = gas.cota.recusas();
  gas.cota.desligar();
  const doPlano = gas.requisicoes.lista().slice(desde).filter((r) => r.servico === 'sheets');
  const pico = (tipo) => {
    const ts = doPlano.filter((r) => r.tipo === tipo).map((r) => r.t).sort((a, b) => a - b);
    let max = 0;
    for (let i = 0, j = 0; i < ts.length; i++) {
      while (ts[i] - ts[j] >= 60000) j++;
      max = Math.max(max, i - j + 1);
    }
    return max;
  };
  return { G, rel, chamadas, recusas, pico: { leituras: pico('leitura'), gravacoes: pico('gravacao') } };
}

test('plano ACEITACAO sob a cota da conta real (60 leituras e 60 gravações por minuto, janela móvel, 150 ms por requisição): o ritmo do próprio plano chega perto do limite sem passar dele; termina sem FALHOU', () => {
  const { G, rel, chamadas, recusas, pico } = planoSobACota(0);
  assert.equal(rel.completo, true, chamadas.join(' '));
  assert.ok(chamadas.length <= 12, 'no máximo 12 execuções de 4 min (o plano tem ~1.700 leituras: ~29 min de cota): ' + chamadas.join(' '));
  assert.deepEqual(rel.cenarios.filter((c) => c.situacao === 'FALHOU').map((c) => c.id + ': ' + c.falha), []);
  assert.deepEqual(rel.cenarios.map((c) => c.id), js(G.TestRunner.CENARIOS), 'nenhum cenário pulado');
  // O ritmo (Database: esperaPara) espera antes de cada pedido até ele caber: sozinho, o plano nunca é recusado, e a
  // simulação não é folgada (o pico do minuto encosta no limite).
  assert.deepEqual(recusas.map((r) => r.metodo), [], 'o Google não recusou nada');
  assert.ok(pico.leituras >= 50 && pico.leituras <= 60, 'pico de leituras num minuto: ' + pico.leituras);
  assert.ok(pico.gravacoes <= 60, 'pico de gravações num minuto: ' + pico.gravacoes);
  assert.ok(chamadas.every((c) => !/\(cota\)$/.test(c)), 'nenhuma pausa por cota: ' + chamadas.join(' '));
  assert.ok(rel.cenarios.every((c) => !c.passos.some((p) => p.passo === 'base-nova')), 'nenhum cenário refeito');
});

test('plano ACEITACAO sob a cota da conta real com outra execução gastando 40 leituras e 40 gravações no começo de cada chamada: o Google recusa, o cenário interrompido pausa e roda de novo numa base nova; termina sem FALHOU', () => {
  const { G, rel, chamadas, recusas } = planoSobACota(40);
  assert.equal(rel.completo, true, chamadas.join(' '));
  assert.ok(chamadas.length <= 12, 'no máximo 12 execuções: ' + chamadas.join(' '));
  assert.deepEqual(rel.cenarios.filter((c) => c.situacao === 'FALHOU').map((c) => c.id + ': ' + c.falha), []);
  assert.deepEqual(rel.cenarios.map((c) => c.id), js(G.TestRunner.CENARIOS), 'nenhum cenário pulado');
  assert.ok(recusas.length > 0, 'o Google recusou de verdade (a simulação não é folgada)');
  assert.ok(chamadas.some((c) => /\(cota\)$/.test(c)), 'houve pausa por cota no meio de um cenário: ' + chamadas.join(' '));
  // Cada cenário que parou no meio rodou de novo do começo numa base nova (passo "base-nova") e passou.
  const refeitos = rel.cenarios.filter((c) => c.passos.some((p) => p.passo === 'base-nova'));
  const pausadosNoMeio = chamadas.filter((c) => /\(cota\)$/.test(c)).map((c) => c.replace('(cota)', ''));
  assert.deepEqual(refeitos.map((c) => c.id), pausadosNoMeio, 'refeito = cenário em que a cota pausou');
  refeitos.forEach((c) => {
    assert.equal(c.passos[0].passo, 'base-nova', c.id);
    assert.match(c.passos[0].detalhe, /base anterior descartada; forma de gravação: SHEETS_TYPED; marco zero \d{4}-\d{2}-\d{2}/);
    assert.equal(c.situacao, 'PASSOU', c.id);
  });
});

test('plano ACEITACAO: outra execução gastou a cota (o Web App aberto): o comando do cenário, recusado sob o lock, espera fora dele e vai de novo com a mesma chave; nada pausa', () => {
  const gas = createGas({ order: 'alpha' });
  const G = gas.G;
  gas.exec(() => G.setup());
  const props = () => Object.fromEntries(gas.props.script._data);
  const rodar = () => js(gas.exec(() => { G.Database.iniciarExecucao({ perfil: 'LONGA' }); return G.TestRunner.runAcceptanceTests({ usuario: USUARIO, plano: 'ACEITACAO', limiteMs: -1 }); }));
  let r = rodar();
  while (r.proximo !== 'CT-02') r = rodar();
  // 59 das 60 leituras do minuto já gastas por outra execução: a do contexto passa; a do comando, sob o lock, é recusada
  // até o teto de 20 s sob o lock (QUOTA), e o plano espera 20 s fora do lock e manda de novo.
  gas.cota.ligar({ leituras: 60, gravacoes: 60, janelaMs: 60000 });
  gas.cota.ocupar({ leituras: 59 });
  const desde = gas.logs.length;
  r = rodar();
  gas.cota.desligar();
  assert.equal(r.pausa, undefined, JSON.stringify(r));
  assert.equal(r.proximo, 'CT-03');
  const avisos = gas.logs.slice(desde).filter((l) => l[0] === 'warn').map((l) => String(l[1][0]));
  assert.ok(avisos.some((t) => /^api pasto\.salvar: o Google limitou o ritmo \(QUOTA\) \[causa: sheets\.spreadsheets\.values\.batchGet: /.test(t)), avisos.join('\n'));
  assert.ok(avisos.includes('aceitação: o Google limitou o ritmo em pasto.salvar; nova tentativa em 20000 ms, com a mesma chave.'), avisos.join('\n'));
  const res = Object.keys(props()).filter((k) => k.startsWith('TEST_RESULTADO:')).map((k) => JSON.parse(props()[k])).filter((x) => x.id === 'CT-02')[0];
  assert.equal(res.situacao, 'PASSOU', res.falha);
  assert.equal(res.passos.some((p) => p.passo === 'base-nova'), false, 'sem pausa, sem base nova');
});

test('plano ACEITACAO: execução encerrada no meio de um cenário (o cursor o marca em curso) → a próxima o refaz numa base nova', () => {
  const gas = createGas({ order: 'alpha' });
  const G = gas.G;
  gas.exec(() => G.setup());
  const props = () => Object.fromEntries(gas.props.script._data);
  const rodar = (opcoes) => js(gas.exec(() => G.TestRunner.runAcceptanceTests(Object.assign({ usuario: USUARIO, plano: 'ACEITACAO', limiteMs: -1 }, opcoes || {}))));
  let r = rodar();
  while (!r.completo && r.proximo !== 'CT-01') r = rodar();
  assert.equal(r.proximo, 'CT-01');
  assert.equal(JSON.parse(props().TEST_CURSOR).estado.emCurso, undefined, 'pausa pelo tempo: entre cenários, nada em curso');
  // A execução seguinte começa o CT-01 e o Google a encerra no meio (6 min): o cursor ficou com o CT-01 em curso, e a base
  // de teste com o que ele gravou até ali (aqui, uma entrada de animais com a chave do próprio CT-01).
  const cursor = JSON.parse(props().TEST_CURSOR);
  cursor.estado.emCurso = 'CT-01';
  gas.props.script.setProperty('TEST_CURSOR', JSON.stringify(cursor));
  const sujaId = props().TEST_SPREADSHEET_ID;
  const k = 'aceite:' + cursor.id + ':ct01-massa';
  const sujo = js(gas.exec(() => G.Api.tratar({ rota: 'evento.registrar', ambiente: 'TESTE', idempotencyKey: k, dados: { tipo: 'ENTRADA_INICIAL', campos: {}, animais: [{ brinco: '0101', sexo: 'F', origem: 'DESCONHECIDA', pasto_destino_id: cursor.estado.pastos.A }] } }, { usuario: USUARIO })));
  assert.equal(sujo.ok, true, JSON.stringify(sujo.error));
  r = rodar();
  assert.equal(r.proximo, 'CT-02', 'o CT-01 terminou nesta execução');
  const res = JSON.parse(props()['TEST_RESULTADO:2']);
  assert.equal(res.id, 'CT-01');
  assert.equal(res.situacao, 'PASSOU', res.falha);
  assert.deepEqual([res.passos[0].passo, res.passos[0].situacao], ['base-nova', 'PASSOU']);
  assert.match(res.passos[0].titulo, /a execução anterior parou no meio deste cenário/);
  assert.notEqual(props().TEST_SPREADSHEET_ID, sujaId, 'outra base de teste');
  assert.equal(gas.drive.arquivo(sujaId).trashed, true, 'a base suja foi para a lixeira');
  assert.equal(JSON.parse(props().TEST_CURSOR).estado.emCurso, undefined, 'terminado o cenário, nada em curso');
  // O plano vai até o fim.
  while (!r.completo) r = rodar();
  assert.deepEqual(r.cenarios.filter((c) => c.situacao === 'FALHOU').map((c) => c.id + ': ' + c.falha), []);
  assert.deepEqual(r.cenarios.map((c) => c.id), js(G.TestRunner.CENARIOS));
});
