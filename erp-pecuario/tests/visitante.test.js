'use strict';
/**
 * Acesso de visitante somente leitura (docs/CONTRATOS.md, seção 88; docs/DECISOES_DO_DONO.md, "Acesso de visitante somente
 * leitura"). A base DEMO é montada no projeto principal (setup e comandos normais); o teste troca para o projeto do visitante
 * (`gas.projetos.trocar`: mesmo Drive e mesmas planilhas, outras Script Properties), põe as propriedades com e-mails fictícios
 * @example.com e liga a conta do visitante no fake (`gas.leitor.ligar()`: a planilha compartilhada como Leitor e o token só com
 * spreadsheets.readonly — toda gravação, chamada ao Drive, aos gatilhos e ao UrlFetchApp, gravação de propriedade e lock são
 * recusados com o 403 do Google e CONTADOS: o teste exige zero tentativas, não só "não quebrou").
 * Nenhum e-mail real aparece aqui.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const S = require('./apoio-sistema');
const { createGas, SRC_DIR } = require('./harness');
const push = require('../scripts/push-gas');
const MV = require('../scripts/manifesto-visitante');

const RAIZ = path.join(__dirname, '..');
const CONVIDADO = 'convidado@example.com';
const OUTRO = 'outra.pessoa@example.com';
const DONO_EX = 'dono@example.com';
const ID_VISITANTE = 'VISITANTE_SCRIPT_ID';
const MSG_SO_LEITURA = 'Modo visitante: somente leitura. Esta função grava ou mexe no sistema e não está disponível na demonstração.';

const js = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

/** A base DEMO do principal com dados: rebanho, uma compra com parcela (financeiro) e um parceiro. */
function montarDemo() {
  const s = S.sistema();
  const { gas, G } = s;
  const api = (pedido) => js(gas.exec(() => G.api(pedido)));
  const parc = api({ rota: 'parceiro.salvar', idempotencyKey: 'p1', dados: { campos: { nome: 'Fazenda Vizinha', tipos: ['FORNECEDOR'] } } });
  assert.ok(parc.ok, JSON.stringify(parc.error));
  const ent = api({
    rota: 'evento.registrar', idempotencyKey: 'semente', dados: S.entradaInicial([
      S.bicho({ brinco: '0457', data_nascimento: '2023-02-02', data_nascimento_confianca: 'CONFIRMADA' }),
      S.bicho({ brinco: '0391', pasto_destino_id: S.PASTOS.B, data_nascimento: '2022-05-10', data_nascimento_confianca: 'ESTIMADA' }),
      S.bicho({ brinco: '12', sexo: 'M', data_nascimento: '2025-03-01', data_nascimento_confianca: 'CONFIRMADA' }),
    ]),
  });
  assert.ok(ent.ok, JSON.stringify(ent.error));
  const compra = api({
    rota: 'evento.registrar', idempotencyKey: 'compra', dados: {
      tipo: 'COMPRA', campos: { event_date: '2026-03-10', partner_id: parc.data.partner_id, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', preco_unitario: 300000, valor_animais: 300000 },
      animais: [{ brinco: '0501', sexo: 'M', castrado: false, reprodutor: false, idade_meses: 14 }], parcelas: [{ data_vencimento: '2026-12-30' }],
    },
  });
  assert.ok(compra.ok, JSON.stringify(compra.error));
  const demo = s.banco();
  const ids = {
    demo, animal: ent.data.animais[0].animal_id, evento: compra.data.event_id,
    financeiro: js(gas.exec(() => G.Database.abrir(demo).ler(['FINANCEIRO']).FINANCEIRO.registros))[0].financial_id,
    principal: gas.projetos.atual(),
  };
  return { s, gas, G, api, ids };
}

/**
 * O projeto do visitante sobre a DEMO: propriedades (MODO, VISITANTES com maiúsculas e espaços, DEMO_SPREADSHEET_ID), a conta do
 * convidado (ativo = efetivo, como em USER_ACCESSING) e o fake da conta só leitura ligado. o: {props (substitui/acrescenta;
 * null apaga), email, efetivo, leitor (padrão true)}.
 */
function visitante(o) {
  const op = o || {};
  const b = montarDemo();
  const { gas } = b;
  gas.projetos.trocar(ID_VISITANTE);
  const props = Object.assign({ MODO: 'VISITANTE', VISITANTES: ' Convidado@Example.com ,  ' + OUTRO.toUpperCase() + ' ', DEMO_SPREADSHEET_ID: b.ids.demo }, op.props || {});
  Object.keys(props).forEach((k) => { if (props[k] !== null) gas.props.script.setProperty(k, props[k]); });
  gas.session.activeEmail = op.email === undefined ? CONVIDADO : op.email;
  gas.session.effectiveEmail = op.efetivo === undefined ? gas.session.activeEmail : op.efetivo;
  gas.requisicoes.zerar();
  if (op.leitor !== false) gas.leitor.ligar();
  return b;
}
/** O que a conta do visitante tentou gravar (ou chamar sem escopo): deve ser sempre []. */
const tentativas = (b) => b.gas.leitor.tentativas();
const erro = (r) => (r.ok ? null : [r.error.code, r.error.message]);

// ------------------------------------------------------------------ 1. sem o modo visitante, nada muda ----
test('sem MODO: a guarda é a de hoje (VISITANTES ignorada, ALLOW_EMPTY_ACTIVE_USER funcionando), comandos e ambientes como antes', () => {
  const b = montarDemo();
  const { gas, G, api } = b;
  // VISITANTES no projeto principal, sem MODO: o convidado continua negado.
  gas.props.script.setProperty('VISITANTES', CONVIDADO);
  gas.session.activeEmail = CONVIDADO;
  gas.session.effectiveEmail = CONVIDADO;
  const r = api({ rota: 'animal.listar', dados: {} });
  assert.deepEqual(erro(r), ['DENIED', 'Acesso negado: este sistema é de uso exclusivo do dono.']);
  // Sem OWNER_EMAIL, o efetivo é o dono (queda de hoje): o dono entra.
  gas.session.activeEmail = S.USUARIO;
  gas.session.effectiveEmail = S.USUARIO;
  gas.props.script.deleteProperty('OWNER_EMAIL');
  assert.equal(api({ rota: 'animal.listar', dados: {} }).ok, true);
  // E-mail ativo vazio com a contingência: passa como o dono.
  gas.props.script.setProperty('ALLOW_EMPTY_ACTIVE_USER', 'true');
  gas.session.activeEmail = '';
  const vazio = api({ rota: 'evento.registrar', idempotencyKey: 'sem-modo-1', dados: S.entradaInicial([S.bicho({ brinco: '7001', data_nascimento: '2024-01-01', data_nascimento_confianca: 'CONFIRMADA' })]) });
  assert.equal(vazio.ok, true, JSON.stringify(vazio.error));
  // O atalho do bootstrap ({atual: true}) continua no principal.
  const boot = api({ rota: 'sistema.bootstrap', dados: {} });
  const atalho = api({ rota: 'sistema.bootstrap', dados: { dataVersion: boot.data.dataVersion } });
  assert.deepEqual([atalho.data.atual, boot.data.visitante], [true, undefined]);
  assert.deepEqual(Object.keys(boot.data.ambiente).sort(), ['base_de_teste', 'codigo', 'faixa', 'marca_arquivo', 'prefixo_arquivo']);
  // Rotas de sistema, de rascunho e o ambiente do pedido valem como hoje.
  assert.equal(api({ rota: 'sistema.estado', dados: {} }).ok, true);
  assert.equal(api({ rota: 'rascunho.salvar', dados: { chave: 'x', conteudo: { a: 1 } } }).ok, true);
  assert.deepEqual(erro(api({ rota: 'animal.listar', ambiente: 'TESTE', dados: {} })), ['CONFIG', 'A base de teste (TESTE) ainda não existe. Rode runAcceptanceTests no editor do Apps Script para criá-la.']);
  assert.deepEqual(erro(api({ rota: 'rota.inexistente', dados: {} }))[0], 'NOT_FOUND');
  // A página: sem data-visitante; ?ambiente= e ?pagina=concorrencia como hoje.
  const html = gas.exec(() => G.doGet({ parameter: { ambiente: 'demo' } })).getContent();
  assert.match(html, /data-ambiente="DEMO"/);
  assert.doesNotMatch(html, /<div id="app"[^>]*data-visitante/);
  assert.match(gas.exec(() => G.doGet({ parameter: { pagina: 'concorrencia' } })).getTitle(), /teste de concorrência/);
  // As funções do editor rodam (verifyIntegrity lê a base; nada recusado pelo modo).
  assert.equal(typeof js(gas.exec(() => G.verifyIntegrity())).ok, 'boolean');
  // O ambienteInfo sem o segundo argumento é o de hoje.
  assert.deepEqual(js(G.Api.ambienteInfo('DEMO')), { codigo: 'DEMO', base_de_teste: true, faixa: 'BASE DE TESTE', marca_arquivo: 'BASE DE TESTE (DEMO): dados de teste, não os da fazenda.', prefixo_arquivo: 'base-de-teste-' });
});

test('sem MODO: o manifesto principal e o gas:push não mudam (o checkManifest aceita src/appsscript.json e recusa a variante)', () => {
  const principal = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'appsscript.json'), 'utf8'));
  assert.deepEqual(principal.webapp, { executeAs: 'USER_DEPLOYING', access: 'MYSELF' });
  assert.deepEqual(principal.executionApi, { access: 'MYSELF' });
  assert.deepEqual(push.checkManifest(principal), []);
  const variante = MV.manifestoVisitante(principal);
  const recusas = push.checkManifest(variante);
  assert.ok(recusas.includes('Web App não restrito a "Somente eu"') && recusas.includes('Web App não executa como você') && recusas.includes('sem o escopo spreadsheets'), recusas.join('; '));
  // A geração não mexe no objeto do principal.
  assert.deepEqual(principal, JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'appsscript.json'), 'utf8')));
});

// ------------------------------------------------------------------ 2. acesso ----
test('visitante, acesso: o convidado entra (lista com maiúsculas e espaços); fora da lista, e-mail vazio (mesmo com ALLOW_EMPTY_ACTIVE_USER), efetivo ≠ ativo e gatilho são negados', () => {
  const b = visitante({ props: { ALLOW_EMPTY_ACTIVE_USER: 'true' } });
  const { gas, api } = b;
  const ok = api({ rota: 'animal.listar', dados: {} });
  assert.equal(ok.ok, true, JSON.stringify(ok.error));
  gas.session.activeEmail = gas.session.effectiveEmail = '  ' + OUTRO + ' ';
  assert.equal(api({ rota: 'animal.listar', dados: {} }).ok, true, 'o segundo convidado, com espaços');
  gas.session.activeEmail = gas.session.effectiveEmail = 'intruso@example.com';
  assert.deepEqual(erro(api({ rota: 'animal.listar', dados: {} })), ['DENIED', 'Acesso negado: esta demonstração é só para quem o dono convidou.']);
  gas.session.activeEmail = gas.session.effectiveEmail = '';
  assert.deepEqual(erro(api({ rota: 'animal.listar', dados: {} })), ['DENIED', 'Não foi possível identificar a sua conta Google. Entre com a conta que o dono convidou.']);
  gas.session.activeEmail = CONVIDADO;
  gas.session.effectiveEmail = S.USUARIO;
  assert.deepEqual(erro(api({ rota: 'animal.listar', dados: {} })), ['DENIED', 'Este projeto do visitante foi publicado para rodar como o dono. Refaça a publicação com o manifesto do visitante.']);
  gas.session.effectiveEmail = CONVIDADO;
  assert.throws(() => b.G.Api.assertOwner({ evento: { triggerUid: 'trigger-1' } }), (e) => e.code === 'DENIED');
  // A página negada não lista os convidados.
  gas.session.activeEmail = gas.session.effectiveEmail = 'intruso@example.com';
  const negada = gas.exec(() => b.G.doGet({ parameter: {} })).getContent();
  assert.match(negada, /Acesso negado/);
  assert.doesNotMatch(negada, /example\.com/);
  assert.deepEqual(tentativas(b), []);
});

test('visitante, acesso: OWNER_EMAIL entra; sem OWNER_EMAIL o efetivo NÃO vira dono; VISITANTES vazia = ninguém', () => {
  const b = visitante({ props: { OWNER_EMAIL: DONO_EX } });
  const { gas, api } = b;
  gas.session.activeEmail = gas.session.effectiveEmail = DONO_EX;
  assert.equal(api({ rota: 'animal.listar', dados: {} }).ok, true);
  gas.leitor.desligar();
  gas.props.script.deleteProperty('OWNER_EMAIL');
  gas.leitor.ligar();
  assert.deepEqual(erro(api({ rota: 'animal.listar', dados: {} }))[0], 'DENIED', 'em USER_ACCESSING o efetivo é quem abre: não vira dono');
  gas.leitor.desligar();
  gas.props.script.setProperty('VISITANTES', ' , ');
  gas.leitor.ligar();
  gas.session.activeEmail = gas.session.effectiveEmail = CONVIDADO;
  assert.deepEqual(erro(api({ rota: 'animal.listar', dados: {} }))[0], 'DENIED');
  assert.deepEqual(tentativas(b), []);
});

// ------------------------------------------------------------------ 3. ambiente forçado e configuração ----
test('visitante, ambiente forçado: o pedido com ambiente PRODUCAO, TESTE ou inválido lê a DEMO; ?ambiente= ignorado na página', () => {
  const b = visitante();
  const { gas, G, api } = b;
  for (const ambiente of [undefined, 'PRODUCAO', 'TESTE', 'XYZ']) {
    const r = api({ rota: 'sistema.bootstrap', ambiente, dados: {} });
    assert.equal(r.ok, true, ambiente + ': ' + JSON.stringify(r.error));
    assert.deepEqual(r.data.ambiente, { codigo: 'DEMO', base_de_teste: true, faixa: 'Visitante — somente leitura (base de demonstração)', marca_arquivo: 'BASE DE TESTE (DEMO): dados de teste, não os da fazenda.', prefixo_arquivo: 'base-de-teste-', visitante: true });
    assert.deepEqual(r.data.pastos.map((x) => x.pasture_id).sort(), [S.PASTOS.A, S.PASTOS.B].sort(), 'os pastos da DEMO');
  }
  for (const params of [{}, { ambiente: 'PRODUCAO' }, { ambiente: 'teste' }, { ambiente: 'nada' }]) {
    const html = gas.exec(() => G.doGet({ parameter: params })).getContent();
    assert.match(html, /data-ambiente="DEMO"/, JSON.stringify(params));
    assert.match(html, /<div id="app"[^>]* data-visitante="1">/);
    assert.match(html, /data-url-app="https:\/\/script\.google\.com\/macros\/s\/TEST\/exec"/, 'o endereço do visitante, sem ?ambiente=');
  }
  const conc = gas.exec(() => G.doGet({ parameter: { pagina: 'concorrencia' } }));
  assert.match(conc.getContent(), /Página indisponível na demonstração/);
  assert.deepEqual(tentativas(b), []);
});

test('visitante, configuração: SPREADSHEET_ID ou TEST_SPREADSHEET_ID postos → CONFIG; sem DEMO → CONFIG; MODO inválido → DENIED em tudo', () => {
  for (const [props, esperado] of [
    [{ SPREADSHEET_ID: 'x' }, ['CONFIG', 'O projeto do visitante não pode apontar para a base real nem para a de teste. Apague a propriedade SPREADSHEET_ID.']],
    [{ TEST_SPREADSHEET_ID: 'x' }, ['CONFIG', 'O projeto do visitante não pode apontar para a base real nem para a de teste. Apague a propriedade TEST_SPREADSHEET_ID.']],
    [{ DEMO_SPREADSHEET_ID: null }, ['CONFIG', 'A base de demonstração não está configurada neste projeto.']],
    [{ MODO: 'leitura' }, ['DENIED', 'Configuração inválida (MODO): o único valor aceito é VISITANTE, no projeto do visitante. No projeto principal, apague a propriedade.']],
  ]) {
    const b = visitante({ props });
    assert.deepEqual(erro(b.api({ rota: 'animal.listar', dados: {} })), esperado, JSON.stringify(props));
    assert.deepEqual(b.gas.requisicoes.resumo().leituras, 0, 'nada lido da planilha');
    assert.deepEqual(tentativas(b), []);
  }
  // MODO com espaços e minúsculas vale; MODO inválido também nega a página e as funções do editor.
  const b = visitante({ props: { MODO: '  visitante ' } });
  assert.equal(b.api({ rota: 'animal.listar', dados: {} }).ok, true);
  const c = visitante({ props: { MODO: 'outro' } });
  assert.match(c.gas.exec(() => c.G.doGet({ parameter: {} })).getContent(), /Configuração inválida \(MODO\)/);
  assert.throws(() => c.gas.exec(() => c.G.setup()), (e) => e.code === 'DENIED');
});

// ------------------------------------------------------------------ 4 e 5. lista branca e zero gravações ----
/** Os dados de cada rota da lista branca, sobre a DEMO montada. */
function pedidosDaLista(ids) {
  return {
    'sistema.bootstrap': [{}, { dataVersion: 0 }],
    'sistema.tela': ['Events', 'Weights', 'Health', 'Reproduction', 'Financial', 'Reports'].map((nome) => ({ nome })),
    'relatorio.catalogo': [{}],
    'relatorio.obter': [{ id: 'inventario', filtros: {} }],
    'dashboard.obter': [{}, { com_alertas: true }],
    'alerta.listar': [{}],
    'animal.listar': [{}],
    'animal.ficha': [{ animal_id: ids.animal }],
    'animal.resolver': [{ data: '2026-11-13', textos: ['0457'], tipo: 'PESAGEM' }],
    'inventario.posicao': [{ data: '2026-11-01' }],
    'inventario.elegiveis': [{ tipo: 'VENDA', data: '2026-11-01', pasture_id: S.PASTOS.A }],
    'pasto.listar': [{}],
    'pasto.painel': [{ pasture_id: S.PASTOS.A, data: '2026-11-01' }],
    'evento.listar': [{}],
    'evento.obter': [{ event_id: ids.evento }],
    'peso.desempenho': [{}],
    'sanidade.agenda': [{}],
    'reproducao.indicadores': [{}],
    'reproducao.matrizes': [{}],
    'financeiro.lancamentos': [{}],
    'financeiro.lancamento': [{ financial_id: ids.financeiro }],
    'financeiro.titulos': [{}],
    'financeiro.fluxoCaixa': [{}],
    'financeiro.resultado': [{}],
    'financeiro.custosAnimal': [{}],
    'financeiro.patrimonio': [{}],
    'financeiro.conciliacao': [{}],
    'financeiro.periodos': [{}],
  };
}

test('visitante, lista branca: é explícita, só de CONSULTAs; cada rota fora dela (e a desconhecida) → DENIED sem ler a planilha; Settings e Import → DENIED', () => {
  const b = visitante();
  const { gas, G, api } = b;
  const driveAntes = gas.drive.chamadas.length;
  const rotas = js(G.Api.rotas());
  const lista = js(G.Api.ROTAS_VISITANTE);
  assert.deepEqual(lista.slice().sort(), Object.keys(pedidosDaLista({})).sort(), 'a lista do desenho (88.2)');
  for (const r of lista) assert.equal(rotas[r].tipo, 'CONSULTA', r + ' é consulta');
  const fora = Object.keys(rotas).filter((r) => lista.indexOf(r) < 0).concat(['rota.inexistente', 'sistema.estado ']);
  assert.ok(fora.includes('evento.registrar') && fora.includes('sistema.backup') && fora.includes('rascunho.salvar') && fora.includes('relatorio.exportar') && fora.includes('operacao.status') && fora.includes('anexo.obter'));
  for (const rota of fora) {
    const antes = gas.requisicoes.total();
    const r = api({ rota, idempotencyKey: 'k-' + rota, dados: { campos: {} } });
    assert.deepEqual(erro(r), ['DENIED', MSG_SO_LEITURA], rota);
    assert.equal(gas.requisicoes.total(), antes, rota + ': nenhuma requisição');
  }
  for (const nome of ['Settings', 'Import']) assert.deepEqual(erro(api({ rota: 'sistema.tela', dados: { nome } })), ['DENIED', MSG_SO_LEITURA], nome);
  assert.deepEqual(tentativas(b), []);
  assert.equal(gas.drive.chamadas.length, driveAntes, 'o Drive nem foi listado');
});

test('visitante, zero gravações: cada rota da lista responde na DEMO compartilhada como Leitor sem NENHUMA tentativa de gravar (planilha, Drive, gatilhos, propriedades, lock)', () => {
  const b = visitante();
  const { gas, api, ids } = b;
  const escritasAntes = gas.falhas.escritas();
  const driveAntes = gas.drive.chamadas.length;
  const locksAntes = gas.lock.estatisticas().tentativas.length;
  const pedidos = pedidosDaLista(ids);
  for (const rota of Object.keys(pedidos)) {
    for (const dados of pedidos[rota]) {
      const r = api({ rota, dados });
      assert.equal(r.ok, true, rota + ' ' + JSON.stringify(dados) + ': ' + JSON.stringify(r.error));
      assert.deepEqual(tentativas(b), [], rota + ': nenhuma tentativa de gravar');
    }
  }
  assert.equal(gas.falhas.escritas(), escritasAntes);
  assert.equal(gas.drive.chamadas.length, driveAntes, 'o Drive do visitante não foi tocado (sem pastas criadas)');
  assert.equal(gas.lock.estatisticas().tentativas.length, locksAntes);
  assert.equal(gas.requisicoes.resumo().gravacoes, 0);
  assert.deepEqual(gas.requisicoes.resumo().drive, { leituras: 0, gravacoes: 0 });
  // Nenhuma propriedade do visitante mudou (nem DRIVE_FOLDERS, nem DATA_VERSION, nem rascunho).
  assert.deepEqual(Array.from(gas.props.script._data.keys()).sort(), ['DEMO_SPREADSHEET_ID', 'MODO', 'VISITANTES']);
  assert.deepEqual(Array.from(gas.props.user._data.keys()), []);
});

test('visitante, zero gravações nos caminhos que gravam hoje: célula coercida (ERROS_LOG), erro INTERNAL, Drive vazio e operação órfã (LOCKED, a órfã fica)', () => {
  const b = visitante({ leitor: false });
  const { gas, G, api, ids } = b;
  // (b) Uma célula fora do formato numa aba lida: hoje vai para ERROS_LOG; no visitante, só para o log de execuções.
  gas.planilhas.digitar(ids.demo, 'PASTOS', 2, gas.planilhas.matriz(ids.demo, 'PASTOS')[0].indexOf('created_at') + 1, '2026-11-13 10:00');
  const errosAntes = gas.planilhas.matriz(ids.demo, 'ERROS_LOG').length;
  gas.leitor.ligar();
  const r = api({ rota: 'pasto.listar', dados: {} });
  assert.equal(r.ok, true, JSON.stringify(r.error));
  assert.deepEqual(tentativas(b), []);
  assert.equal(gas.planilhas.matriz(ids.demo, 'ERROS_LOG').length, errosAntes);
  assert.ok(gas.logs.some((l) => l[0] === 'warn' && /ERROS_LOG \(somente leitura, não gravado\).*CELULA_COERCIDA/.test(String(l[1][0]))), 'a coerção foi para o log');
  // (c) Uma falha inesperada (INTERNAL): o envelope de erro, sem gravar em ERROS_LOG.
  const original = G.AnimalService.listar;
  G.AnimalService.listar = () => { throw new Error('falha forçada'); };
  const f = api({ rota: 'animal.listar', dados: {} });
  G.AnimalService.listar = original;
  assert.equal(f.error.code, 'INTERNAL');
  assert.deepEqual(tentativas(b), []);
  assert.equal(gas.planilhas.matriz(ids.demo, 'ERROS_LOG').length, errosAntes);
  // (d) O Drive do visitante é outro (vazio): bootstrap, painel com alertas e alertas não o listam nem criam pastas.
  for (const p of [{ rota: 'sistema.bootstrap', dados: {} }, { rota: 'dashboard.obter', dados: { com_alertas: true } }, { rota: 'alerta.listar', dados: {} }]) {
    assert.equal(api(p).ok, true, p.rota);
  }
  assert.deepEqual(tentativas(b), []);
  // (a) Operação órfã na DEMO (o dono gravando, ou uma falha que só o principal recupera): LOCKED, sem recuperar, a órfã continua.
  gas.leitor.desligar();
  const ops = gas.planilhas.matriz(ids.demo, 'OPERACOES');
  const iStatus = ops[0].indexOf('status');
  const linha = ops.length;
  gas.planilhas.gravar(ids.demo, 'OPERACOES', linha, iStatus + 1, [['INICIADA']]);
  gas.leitor.ligar();
  for (const rota of ['animal.listar', 'sistema.bootstrap', 'financeiro.lancamentos']) {
    assert.deepEqual(erro(api({ rota, dados: {} })), ['LOCKED', 'A base de demonstração está sendo atualizada pelo dono. Tente de novo em alguns segundos.'], rota);
  }
  assert.deepEqual(tentativas(b), []);
  assert.equal(gas.planilhas.matriz(ids.demo, 'OPERACOES')[linha - 1][iStatus], 'INICIADA', 'a órfã ficou para o principal recuperar');
});

test('visitante: as portas do contexto recusam gravar (defesa a mais) e a UnitOfWork recusa comando, estado da operação e recuperação', () => {
  const b = visitante({ leitor: false });
  const { gas, G } = b;
  const locksAntes = gas.lock.estatisticas().tentativas.length;
  const r = gas.tentar(() => {
    const props = G.Database.props().ler();
    const ctx = G.Api.contexto({ usuario: CONVIDADO, props, visitante: true });
    const out = { files: ctx.files, banco: ctx.banco, primitiva: ctx.io.primitiva, somenteLeitura: ctx.somenteLeitura };
    out.gravar = (() => { try { ctx.props.gravar('X', '1'); return 'gravou'; } catch (e) { return e.code; } })();
    out.lock = (() => { try { ctx.lock.tentar(10); return 'travou'; } catch (e) { return e.code; } })();
    out.run = (() => { try { G.UnitOfWork.run(ctx, { rota: 'x', idempotencyKey: 'k', reads: [], tratador: () => ({}) }); return 'rodou'; } catch (e) { return e.code; } })();
    out.status = (() => { try { G.UnitOfWork.status(ctx, 'k'); return 'leu'; } catch (e) { return e.code; } })();
    out.recover = (() => { try { G.UnitOfWork.recoverAll(ctx); return 'recuperou'; } catch (e) { return e.code; } })();
    out.descarregar = (() => { G.UnitOfWork.anotarErro(ctx, { contexto: 't', codigo: 'X', mensagem: 'm' }); return G.UnitOfWork.descarregarErros(ctx); })();
    return js(out);
  });
  assert.ok(r.ok, String(r.erro));
  assert.deepEqual(r.valor, {
    files: null, banco: b.ids.demo, primitiva: 'SHEETS_TYPED', somenteLeitura: true, gravar: 'INTERNAL', lock: 'INTERNAL', run: 'DENIED', status: 'DENIED', recover: 'DENIED',
    descarregar: { gravados: 0, descartados: 1, motivo: 'SOMENTE_LEITURA' },
  });
  assert.equal(gas.lock.estatisticas().tentativas.length, locksAntes);
  // IO_PRIMITIVE copiada por engano é ignorada: a primitiva continua SHEETS_TYPED.
  gas.props.script.setProperty('IO_PRIMITIVE:' + b.ids.demo, 'SPREADSHEET_APP');
  gas.props.script.setProperty('IO_PRIMITIVE', 'SPREADSHEET_APP');
  const p = gas.exec(() => G.Api.contexto({ usuario: CONVIDADO, props: G.Database.props().ler(), visitante: true }).io.primitiva);
  assert.equal(p, 'SHEETS_TYPED');
});

// ------------------------------------------------------------------ 6. funções públicas do editor ----
/** As funções públicas (globais sem "_" no fim) declaradas em src/*.js, menos doGet e api. */
function funcoesDoEditor() {
  const nomes = [];
  for (const f of fs.readdirSync(SRC_DIR).filter((x) => x.endsWith('.js'))) {
    const codigo = fs.readFileSync(path.join(SRC_DIR, f), 'utf8');
    for (const m of codigo.matchAll(/^function\s+([A-Za-z$][\w$]*)\s*\(/gm)) if (!/_$/.test(m[1])) nomes.push(m[1]);
  }
  return nomes.filter((n) => n !== 'doGet' && n !== 'api').sort();
}

test('visitante: cada função pública do editor e cada gatilho (listados a partir de src/) recusa com DENIED, sem ler gatilhos nem criar arquivo', () => {
  const nomes = funcoesDoEditor();
  assert.deepEqual(nomes, ['runAcceptanceTests', 'runDiagnostics', 'runPerformanceCheck', 'setup', 'trgIntegridadeSemanal', 'trgManutencaoDiaria', 'verifyIntegrity'], 'função pública nova precisa recusar no modo visitante (88.3 j)');
  const b = visitante({ props: { OWNER_EMAIL: DONO_EX } });
  const { gas, G } = b;
  gas.session.activeEmail = gas.session.effectiveEmail = DONO_EX; // nem o dono roda as funções do editor no projeto do visitante
  const planilhas = gas.planilhas.ids().length;
  for (const nome of nomes) {
    const r = gas.tentar(() => G[nome]({ triggerUid: 'trigger-1' }));
    assert.equal(r.ok, false, nome);
    assert.deepEqual([r.erro.code, r.erro.message], ['DENIED', 'Este é o projeto do visitante (somente leitura): rode esta função no projeto principal.'], nome);
  }
  assert.deepEqual(tentativas(b), []);
  assert.equal(gas.planilhas.ids().length, planilhas);
  assert.deepEqual(gas.triggers, []);
  assert.equal(gas.requisicoes.total(), 0);
});

// ------------------------------------------------------------------ 7. alertas e bootstrap ----
test('visitante: alertas sem a categoria SISTEMA (no principal, BACKUP_ATRASADO etc. aparecem); bootstrap sempre completo, com o estado do visitante', () => {
  const b = visitante({ leitor: false });
  const { gas, api, ids } = b;
  // O mesmo pedido no principal, para comparar: lá há alertas de SISTEMA.
  gas.projetos.trocar(ids.principal);
  gas.session.activeEmail = gas.session.effectiveEmail = S.USUARIO;
  const doDono = api({ rota: 'alerta.listar', dados: {}, ambiente: 'PRODUCAO' });
  assert.ok(doDono.data.alertas.concat(doDono.data.nao_avaliados).some((a) => a.grupo === 'SISTEMA'), 'o principal tem alertas de SISTEMA');
  gas.projetos.trocar(ID_VISITANTE);
  gas.session.activeEmail = gas.session.effectiveEmail = CONVIDADO;
  gas.leitor.ligar();
  const al = api({ rota: 'alerta.listar', dados: {} });
  assert.equal(al.ok, true, JSON.stringify(al.error));
  assert.deepEqual(al.data.alertas.concat(al.data.nao_avaliados).filter((a) => a.grupo === 'SISTEMA'), []);
  assert.equal(al.data.aviso_ciencia, null);
  const painel = api({ rota: 'dashboard.obter', dados: { com_alertas: true } });
  assert.deepEqual(painel.data.alertas.alertas.filter((a) => a.grupo === 'SISTEMA'), []);
  const boot = api({ rota: 'sistema.bootstrap', dados: {} });
  assert.deepEqual(boot.data.alertas.alertas.filter((a) => a.grupo === 'SISTEMA'), []);
  assert.deepEqual(boot.data.sistema, { primitiva: null, ultimo_backup: null, integridade: null, gatilhos: 0 });
  assert.deepEqual(boot.data.visitante, { somente_leitura: true, rotas: js(b.G.Api.ROTAS_VISITANTE) });
  assert.equal(boot.data.usuario, CONVIDADO);
  assert.equal(boot.meta.dataVersion, 0);
  const de_novo = api({ rota: 'sistema.bootstrap', dados: { dataVersion: boot.data.dataVersion } });
  assert.equal(de_novo.data.atual, false, 'sem o atalho {atual: true}');
  assert.deepEqual(tentativas(b), []);
});

// ------------------------------------------------------------------ 8. o manifesto variante e o envio ----
test('manifesto do visitante: USER_ACCESSING, ANYONE, MYSELF, só spreadsheets.readonly e userinfo.email, só o Sheets v4; src/appsscript.json não muda', () => {
  const caminho = path.join(SRC_DIR, 'appsscript.json');
  const antes = fs.readFileSync(caminho, 'utf8');
  const principal = JSON.parse(antes);
  const v = MV.manifestoVisitante(principal);
  assert.deepEqual(v.webapp, { executeAs: 'USER_ACCESSING', access: 'ANYONE' });
  assert.deepEqual(v.executionApi, { access: 'MYSELF' });
  assert.deepEqual(v.oauthScopes, ['https://www.googleapis.com/auth/spreadsheets.readonly', 'https://www.googleapis.com/auth/userinfo.email']);
  assert.deepEqual(v.dependencies.enabledAdvancedServices, [{ userSymbol: 'Sheets', serviceId: 'sheets', version: 'v4' }]);
  for (const k of ['timeZone', 'runtimeVersion', 'exceptionLogging', 'urlFetchWhitelist']) assert.deepEqual(v[k], principal[k], k);
  assert.deepEqual(MV.checkManifestVisitante(v), []);
  assert.equal(fs.readFileSync(caminho, 'utf8'), antes);
  // checkManifestVisitante recusa cada desvio.
  const desvio = (f) => { const m = JSON.parse(JSON.stringify(v)); f(m); return MV.checkManifestVisitante(m); };
  assert.ok(desvio((m) => { m.webapp.executeAs = 'USER_DEPLOYING'; }).length);
  assert.ok(desvio((m) => { m.webapp.access = 'ANYONE_ANONYMOUS'; }).length);
  assert.ok(desvio((m) => { m.webapp.access = 'MYSELF'; }).length);
  assert.ok(desvio((m) => { m.executionApi.access = 'ANYONE'; }).length);
  assert.ok(desvio((m) => { m.oauthScopes.push('https://www.googleapis.com/auth/spreadsheets'); }).length);
  assert.ok(desvio((m) => { m.oauthScopes.push('https://www.googleapis.com/auth/drive.file'); }).length);
  assert.ok(desvio((m) => { m.oauthScopes.pop(); }).length);
  assert.ok(desvio((m) => { m.dependencies.enabledAdvancedServices.push({ userSymbol: 'Drive', serviceId: 'drive', version: 'v3' }); }).length);
  assert.ok(desvio((m) => { m.runtimeVersion = 'DEPRECATED_ES5'; }).length);
  // O principal fora do desenho não gera variante.
  assert.throws(() => MV.manifestoVisitante(v), /não é o manifesto do projeto/);
});

test('envio do visitante: monta a pasta fora do repositório (código de src/, manifesto variante, .clasp.json próprio); recusa o ID do principal e a pasta dentro do repositório', () => {
  const ID = '1' + 'a'.repeat(56);
  const PRINCIPAL = '1' + 'b'.repeat(56);
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'erp-visitante-'));
  try {
    fs.writeFileSync(path.join(pasta, 'Velho.js'), 'var velho = 1;');
    const m = MV.montarPasta({ pasta, scriptId: 'https://script.google.com/d/' + ID + '/edit', idPrincipal: PRINCIPAL });
    const deSrc = fs.readdirSync(SRC_DIR).filter((f) => /\.(js|html)$/.test(f)).sort();
    assert.deepEqual(fs.readdirSync(pasta).filter((f) => /\.(js|html)$/.test(f)).sort(), deSrc, 'o mesmo código, sem o arquivo velho');
    for (const f of deSrc) assert.equal(fs.readFileSync(path.join(pasta, f), 'utf8'), fs.readFileSync(path.join(SRC_DIR, f), 'utf8'), f);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(pasta, 'appsscript.json'), 'utf8')), MV.manifestoVisitante(JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'appsscript.json'), 'utf8'))));
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(pasta, '.clasp.json'), 'utf8')), { scriptId: ID, rootDir: '.' });
    assert.equal(m.scriptId, ID);
    assert.throws(() => MV.montarPasta({ pasta, scriptId: PRINCIPAL, idPrincipal: PRINCIPAL }), /ID do projeto PRINCIPAL/);
    assert.throws(() => MV.montarPasta({ pasta: path.join(RAIZ, 'visitante-tmp'), scriptId: ID, idPrincipal: PRINCIPAL }), /FORA do repositório/);
    assert.throws(() => MV.montarPasta({ pasta: os.tmpdir(), scriptId: ID, idPrincipal: PRINCIPAL, raiz: os.tmpdir() }), /FORA do repositório/);
    assert.throws(() => MV.montarPasta({ pasta, scriptId: 'abc', idPrincipal: PRINCIPAL }), /ID do script inválido/);
    assert.equal(fs.existsSync(path.join(RAIZ, 'visitante-tmp')), false);
  } finally {
    fs.rmSync(pasta, { recursive: true, force: true });
  }
  // A pasta padrão fica fora do repositório git; a implantação é a do visitante.
  assert.ok(!MV.pastaPadrao().startsWith(path.resolve(RAIZ) + path.sep));
  assert.equal(MV.pickDeploymentVisitante([{ deploymentId: 'a', versionNumber: 2, description: 'outra' }, { deploymentId: 'b', versionNumber: 1, description: 'ERP Pecuário — visitante x' }]), 'b');
  const pkg = JSON.parse(fs.readFileSync(path.join(RAIZ, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts['gas:push:visitante'], 'node scripts/manifesto-visitante.js');
});

test('nenhum e-mail real no código, nos testes e nos guias do visitante (só @example.com e o marcador do guia)', () => {
  const arquivos = [path.join(__dirname, 'visitante.test.js'), path.join(RAIZ, 'scripts', 'manifesto-visitante.js'), path.join(RAIZ, 'docs', 'implantacao', 'GUIA_VISITANTE.md')]
    .concat(fs.readdirSync(SRC_DIR).map((f) => path.join(SRC_DIR, f)));
  for (const f of arquivos) {
    const t = fs.readFileSync(f, 'utf8');
    const emails = (t.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b/g) || []).filter((e) => !/@example\.com$/i.test(e) && !/^dono@gmail\.com$/.test(e));
    assert.deepEqual(emails, [], f);
  }
  assert.match(fs.readFileSync(path.join(RAIZ, 'docs', 'implantacao', 'GUIA_VISITANTE.md'), 'utf8'), /<e-mail do visitante>/);
});

test('harness: a conta do visitante (gas.leitor) recusa e conta cada tipo de gravação', () => {
  const gas = createGas();
  const ss = gas.planilhas.criar('x');
  gas.leitor.ligar();
  const tenta = (fn) => { try { gas.exec(fn); return 'passou'; } catch (e) { return e.details && e.details.code; } };
  assert.equal(tenta(() => gas.G.Sheets.Spreadsheets.Values.batchUpdate({ valueInputOption: 'RAW', data: [{ range: 'A1', values: [[1]] }] }, ss)), 403);
  assert.equal(tenta(() => gas.G.Sheets.Spreadsheets.batchUpdate({ requests: [{ addSheet: { properties: { title: 'B' } } }] }, ss)), 403);
  assert.equal(tenta(() => gas.G.SpreadsheetApp.openById(ss).getSheets()[0].getRange(1, 1).setValue(2)), 403);
  assert.equal(tenta(() => gas.G.Drive.Files.list({})), 403);
  assert.equal(tenta(() => gas.G.PropertiesService.getScriptProperties().setProperty('A', '1')), 403);
  assert.equal(tenta(() => gas.G.PropertiesService.getUserProperties().deleteProperty('A')), 403);
  assert.equal(tenta(() => gas.G.LockService.getScriptLock().tryLock(1)), 403);
  assert.equal(tenta(() => gas.G.ScriptApp.getProjectTriggers()), 403);
  assert.equal(tenta(() => gas.G.UrlFetchApp.fetch('https://www.googleapis.com/x')), 403);
  assert.equal(tenta(() => gas.G.Sheets.Spreadsheets.Values.batchGet(ss, { ranges: ['A1'] }).valueRanges.length), 'passou');
  assert.equal(gas.leitor.tentativas().length, 9);
  gas.leitor.desligar();
  assert.equal(tenta(() => gas.G.PropertiesService.getScriptProperties().setProperty('A', '1')), 'passou');
});
