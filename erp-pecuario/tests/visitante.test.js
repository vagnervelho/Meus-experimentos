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
const MSG_VISITANTES_SEM_MODO = 'Configuração incompleta: a propriedade VISITANTES só vale no projeto do visitante, com MODO = VISITANTE. No projeto do visitante, ponha MODO = VISITANTE; no principal, apague VISITANTES.';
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
  // VISITANTES no projeto principal, sem MODO: o convidado continua negado. Mudança deliberada de 16/12/2026 (CONTRATOS 88.13, achado 1):
  // VISITANTES posta sem MODO = VISITANTE é configuração incompleta e nega todo mundo, o dono também; sem VISITANTES, a guarda de hoje.
  gas.props.script.setProperty('VISITANTES', CONVIDADO);
  gas.session.activeEmail = CONVIDADO;
  gas.session.effectiveEmail = CONVIDADO;
  assert.deepEqual(erro(api({ rota: 'animal.listar', dados: {} })), ['DENIED', MSG_VISITANTES_SEM_MODO]);
  gas.session.activeEmail = gas.session.effectiveEmail = S.USUARIO;
  assert.deepEqual(erro(api({ rota: 'animal.listar', dados: {} })), ['DENIED', MSG_VISITANTES_SEM_MODO]);
  gas.props.script.deleteProperty('VISITANTES');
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
    // A pasta vazia é montada; um arquivo velho numa pasta já montada pelo script sai no envio seguinte. (Mudança deliberada de
    // 16/12/2026, CONTRATOS 88.13, achado 2: antes o arquivo velho era posto numa pasta não montada, que agora é recusada.)
    MV.montarPasta({ pasta, scriptId: ID, idPrincipal: PRINCIPAL });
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

// ------------------------------------------------------------------ 9. revisão de 16/12/2026 (CONTRATOS 88.13) ----
const GUIA = () => fs.readFileSync(path.join(RAIZ, 'docs', 'implantacao', 'GUIA_VISITANTE.md'), 'utf8');
/** O trecho do guia de um título "## n." até o próximo "## ". */
function passoDoGuia(n) {
  const t = GUIA();
  const i = t.indexOf('\n## ' + n + '.');
  assert.ok(i >= 0, 'o guia tem o passo ' + n);
  const j = t.indexOf('\n## ', i + 4);
  return t.slice(i, j < 0 ? undefined : j);
}

test('revisão, achado 1: projeto do visitante SEM MODO (esquecida, nome errado) e com VISITANTES → DENIED em tudo, sem cair no usuário efetivo', () => {
  for (const props of [{ MODO: null }, { MODO: null, Modo: 'VISITANTE' }, { MODO: null, 'MODO ': 'VISITANTE' }]) {
    const b = visitante({ props, email: 'intruso@example.com' });
    const { gas, G, api } = b;
    const nome = JSON.stringify(props);
    assert.equal(gas.props.script.getProperty('OWNER_EMAIL'), null, 'sem OWNER_EMAIL: a guarda normal cairia no efetivo = quem abre');
    assert.throws(() => gas.exec(() => G.Api.assertOwner({})), (e) => e.code === 'DENIED' && e.message === MSG_VISITANTES_SEM_MODO, nome);
    assert.deepEqual(erro(api({ rota: 'evento.registrar', ambiente: 'DEMO', idempotencyKey: 'x', dados: {} })), ['DENIED', MSG_VISITANTES_SEM_MODO], nome);
    assert.deepEqual(erro(api({ rota: 'rascunho.salvar', dados: { chave: 'x', conteudo: { a: 1 } } })), ['DENIED', MSG_VISITANTES_SEM_MODO], nome);
    assert.deepEqual(erro(api({ rota: 'animal.listar', dados: {} })), ['DENIED', MSG_VISITANTES_SEM_MODO], nome);
    const html = gas.exec(() => G.doGet({ parameter: {} })).getContent();
    assert.match(html, /Acesso negado/, nome);
    assert.match(html, /Configuração incompleta/, nome);
    assert.doesNotMatch(html, /<div id="app"/, nome + ': nada da página do app');
    for (const f of ['setup', 'verifyIntegrity', 'runDiagnostics']) {
      const r = gas.tentar(() => G[f]());
      assert.deepEqual(r.ok ? 'rodou' : [r.erro.code, r.erro.message], ['DENIED', MSG_VISITANTES_SEM_MODO], nome + ' ' + f);
    }
    // O convidado também é negado: sem MODO o projeto não é o do visitante.
    gas.session.activeEmail = gas.session.effectiveEmail = CONVIDADO;
    assert.deepEqual(erro(api({ rota: 'animal.listar', dados: {} })), ['DENIED', MSG_VISITANTES_SEM_MODO], nome);
    assert.deepEqual(tentativas(b), [], nome);
    assert.deepEqual(Array.from(gas.props.user._data.keys()), [], nome + ': nenhum rascunho gravado');
  }
});

test('revisão, achado 1: o guia põe as propriedades antes de publicar e exige OWNER_EMAIL; o envio só cria a implantação com --publicar', () => {
  const p2 = passoDoGuia(2);
  const p3 = passoDoGuia(3);
  assert.match(p2, /npm run gas:push:visitante -- <ID do script do visitante>\n/);
  assert.match(p2, /não publica/i);
  assert.match(p3, /--publicar/);
  assert.match(p3, /^\| `OWNER_EMAIL` \| o seu e-mail[^|]*\|$/m);
  assert.doesNotMatch(p3, /OWNER_EMAIL` \| [^\n]*opcional/i);
  assert.match(p3, /VISITANTES[^\n]*sem `MODO`|sem `MODO`[^\n]*VISITANTES/);
});

/** Um clasp de mentira para o envio: grava as chamadas e responde por uma tabela. */
function claspDeMentira(respostas) {
  const chamadas = [];
  const fn = (pasta, args) => {
    chamadas.push({ pasta, args: args.slice() });
    const r = (respostas || {})[args[0]];
    return typeof r === 'function' ? r(args) : r || { status: 0, stdout: '' };
  };
  return { fn, chamadas, comandos: () => chamadas.map((c) => c.args[0]) };
}
const QUEM = { status: 0, stdout: JSON.stringify({ loggedIn: true, email: 'dono@example.com' }) };

test('revisão, achado 2: montarPasta recusa a pasta que já existe e não foi montada pelo script, sem apagar nada; planejarPasta não grava', () => {
  const ID = '1' + 'c'.repeat(56);
  const PRINCIPAL = '1' + 'd'.repeat(56);
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'erp-visitante-alheia-'));
  try {
    const alheia = path.join(base, 'outro-clasp');
    fs.mkdirSync(alheia);
    fs.writeFileSync(path.join(alheia, 'meu-script.js'), 'var meu = 1;');
    fs.writeFileSync(path.join(alheia, 'pagina.html'), '<p>minha</p>');
    fs.writeFileSync(path.join(alheia, '.clasp.json'), JSON.stringify({ scriptId: 'OUTRO' }));
    assert.throws(() => MV.montarPasta({ pasta: alheia, scriptId: ID, idPrincipal: PRINCIPAL }), /não foi montada pelo gas:push:visitante/);
    assert.throws(() => MV.planejarPasta({ pasta: alheia, scriptId: ID, idPrincipal: PRINCIPAL }), /não foi montada pelo gas:push:visitante/);
    assert.deepEqual(fs.readdirSync(alheia).sort(), ['.clasp.json', 'meu-script.js', 'pagina.html']);
    assert.equal(fs.readFileSync(path.join(alheia, '.clasp.json'), 'utf8'), JSON.stringify({ scriptId: 'OUTRO' }));
    // Uma pasta só com arquivos soltos (sem .clasp.json) também é recusada.
    const solta = path.join(base, 'solta');
    fs.mkdirSync(solta);
    fs.writeFileSync(path.join(solta, 'notas.js'), '1');
    assert.throws(() => MV.montarPasta({ pasta: solta, scriptId: ID, idPrincipal: PRINCIPAL }), /não foi montada/);
    assert.ok(fs.existsSync(path.join(solta, 'notas.js')));
    // A pasta montada para OUTRO projeto do visitante também (o .clasp.json dela é de outro ID).
    const outra = path.join(base, 'outra-visitante');
    MV.montarPasta({ pasta: outra, scriptId: '1' + 'e'.repeat(56), idPrincipal: PRINCIPAL });
    assert.throws(() => MV.montarPasta({ pasta: outra, scriptId: ID, idPrincipal: PRINCIPAL }), /não foi montada/);
    // planejarPasta valida sem criar a pasta nova.
    const nova = path.join(base, 'nova');
    const plano = MV.planejarPasta({ pasta: nova, scriptId: ID, idPrincipal: PRINCIPAL });
    assert.equal(plano.pasta, nova);
    assert.equal(fs.existsSync(nova), false);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test('revisão, achado 2: o envio pergunta ANTES de montar a pasta (N = nada escrito, nada enviado); primeira publicação só com --publicar', async () => {
  const ID = '1' + 'f'.repeat(56);
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'erp-visitante-envio-'));
  const pasta = path.join(base, 'visitante');
  const saidas = [];
  const deps = (o) => Object.assign({ isTTY: true, ask: async () => 'n', log: (m) => saidas.push(m), idPrincipal: null }, o);
  try {
    // 1) Resposta N: a pasta nem é criada e o clasp só foi chamado para mostrar a conta.
    const c1 = claspDeMentira({ 'show-authorized-user': QUEM });
    const r1 = await MV.executar(deps({ argv: [ID, '--pasta', pasta], clasp: c1.fn }));
    assert.deepEqual([r1.codigo, r1.mensagem], [0, 'Nada foi enviado.']);
    assert.equal(fs.existsSync(pasta), false, 'nada escrito antes do s');
    assert.deepEqual(c1.comandos(), ['show-authorized-user']);
    // 2) Uma pasta alheia é recusada antes de qualquer pergunta ou chamada ao clasp.
    const alheia = path.join(base, 'alheia');
    fs.mkdirSync(alheia);
    fs.writeFileSync(path.join(alheia, 'meu.js'), '1');
    const c2 = claspDeMentira({ 'show-authorized-user': QUEM });
    const r2 = await MV.executar(deps({ argv: [ID, '--pasta', alheia], clasp: c2.fn, ask: async () => 's' }));
    assert.equal(r2.codigo, 1);
    assert.match(r2.mensagem, /não foi montada/);
    assert.deepEqual(c2.comandos(), []);
    assert.deepEqual(fs.readdirSync(alheia), ['meu.js']);
    // 3) Primeira vez (nenhuma implantação do visitante), resposta s, sem --publicar: envia o código e NÃO publica.
    const c3 = claspDeMentira({ 'show-authorized-user': QUEM, 'list-deployments': { status: 0, stdout: JSON.stringify([{ deploymentId: 'HEAD', description: '' }]) } });
    const r3 = await MV.executar(deps({ argv: [ID, '--pasta', pasta], clasp: c3.fn, ask: async () => 's' }));
    assert.equal(r3.codigo, 0);
    assert.deepEqual(c3.comandos(), ['show-authorized-user', 'push', 'list-deployments']);
    assert.match(r3.mensagem, /sem publicar/);
    assert.match(r3.mensagem, /--publicar/);
    assert.ok(fs.existsSync(path.join(pasta, '.clasp.json')));
    // 4) Primeira vez com --publicar: cria a implantação nova.
    const c4 = claspDeMentira({
      'show-authorized-user': QUEM, 'list-deployments': { status: 0, stdout: '[]' },
      'create-deployment': { status: 0, stdout: JSON.stringify({ deploymentId: 'DEP1', versionNumber: 1 }) },
    });
    const r4 = await MV.executar(deps({ argv: [ID, '--pasta', pasta, '--publicar', '--yes'], clasp: c4.fn }));
    assert.equal(r4.codigo, 0, r4.mensagem);
    assert.deepEqual(c4.comandos(), ['show-authorized-user', 'push', 'list-deployments', 'create-deployment']);
    assert.equal(c4.chamadas[3].args.indexOf('--deploymentId'), -1);
    // 5) Com a implantação do visitante já existente: atualiza sem precisar de --publicar.
    const c5 = claspDeMentira({
      'show-authorized-user': QUEM,
      'list-deployments': { status: 0, stdout: JSON.stringify([{ deploymentId: 'DEP1', versionNumber: 1, description: MV.DEPLOY_DESC + ' abc' }]) },
      'create-deployment': { status: 0, stdout: JSON.stringify({ deploymentId: 'DEP1', versionNumber: 2 }) },
    });
    const r5 = await MV.executar(deps({ argv: [ID, '--pasta', pasta, '--yes'], clasp: c5.fn }));
    assert.equal(r5.codigo, 0, r5.mensagem);
    const criar = c5.chamadas[3].args;
    assert.equal(criar[criar.indexOf('--deploymentId') + 1], 'DEP1');
    // 6) --no-deploy: só o envio.
    const c6 = claspDeMentira({ 'show-authorized-user': QUEM });
    const r6 = await MV.executar(deps({ argv: [ID, '--pasta', pasta, '--no-deploy', '--yes'], clasp: c6.fn }));
    assert.equal(r6.codigo, 0);
    assert.deepEqual(c6.comandos(), ['show-authorized-user', 'push']);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test('revisão, achado 3: o guia manda abrir o link numa janela anônima (ou só com a conta convidada) e traz o sintoma de várias contas', () => {
  assert.match(passoDoGuia(6), /janela anônima/);
  assert.match(passoDoGuia(7), /janela anônima/);
  assert.match(passoDoGuia(7), /só com a conta convidada/);
  const prob = passoDoGuia(11);
  assert.match(prob, /mais de uma conta Google/);
  assert.match(prob, /google\.script\.run/);
});

test('revisão, achado 4: publicado como o dono com visitante Gmail → o visitante vê "Não foi possível identificar a sua conta" e o dono entra; o guia diz isso e o passo 6 confere com outra conta', () => {
  const b = visitante({ props: { OWNER_EMAIL: DONO_EX } });
  const { gas, api } = b;
  // USER_DEPLOYING: o efetivo é sempre o dono; o Google entrega o ativo vazio para a conta Gmail de outra pessoa.
  gas.session.activeEmail = '';
  gas.session.effectiveEmail = DONO_EX;
  assert.deepEqual(erro(api({ rota: 'animal.listar', dados: {} })), ['DENIED', 'Não foi possível identificar a sua conta Google. Entre com a conta que o dono convidou.']);
  gas.session.activeEmail = DONO_EX;
  assert.equal(api({ rota: 'animal.listar', dados: {} }).ok, true, 'o dono entra: a conferência dele não pega a publicação errada');
  const p5 = passoDoGuia(5);
  assert.doesNotMatch(p5, /nega todo mundo/);
  assert.match(p5, /Não foi possível identificar a sua conta Google/);
  const p6 = passoDoGuia(6);
  assert.match(p6, /outra conta sua/);
  assert.match(p6, /Acesso negado: esta demonstração é só para quem o dono convidou/);
  assert.deepEqual(tentativas(b), []);
});

test('revisão, achado 5a: no visitante, planilha não compartilhada (403) e escopo insuficiente → CONFIG que manda avisar o dono, com a resposta do Google na tela; o principal não muda', () => {
  const erroGoogle = (gas, mensagem, codigo) => {
    const e = gas.run('(function (m) { return new Error(m); })')('GoogleJsonResponseException: API call to sheets.spreadsheets.get failed with error: ' + mensagem);
    e.details = { code: codigo, message: mensagem };
    return e;
  };
  const b = visitante();
  const { gas, G, api } = b;
  const original = G.Sheets.Spreadsheets.get;
  const com = (e) => { G.Sheets.Spreadsheets.get = () => { throw e; }; try { return api({ rota: 'animal.listar', dados: {} }); } finally { G.Sheets.Spreadsheets.get = original; } };
  const semPermissao = com(erroGoogle(gas, 'The caller does not have permission', 403));
  assert.equal(semPermissao.error.code, 'CONFIG');
  assert.match(semPermissao.error.message, /^Não foi possível abrir a base de demonstração com a sua conta: ela não está compartilhada com você \(como Leitor\), perdeu a permissão ou foi apagada\. Avise o dono\./);
  assert.match(semPermissao.error.message, /Resposta do Google: The caller does not have permission/);
  assert.doesNotMatch(semPermissao.error.message, /restaure um backup|lixeira/);
  const escopo = com(erroGoogle(gas, 'Request had insufficient authentication scopes.', 403));
  assert.equal(escopo.error.code, 'CONFIG');
  assert.match(escopo.error.message, /^A publicação do visitante não tem a permissão de leitura que o Google pediu\. Avise o dono/);
  assert.match(escopo.error.message, /insufficient authentication scopes/);
  const interno = com(erroGoogle(gas, 'Internal error encountered.', 500));
  assert.match(interno.error.message, /^Não foi possível abrir a base de demonstração agora: o Google não respondeu\./);
  assert.match(interno.error.message, /Resposta do Google: Internal error encountered\./);
  assert.deepEqual(tentativas(b), []);
  // O guia (10.1) aponta para a "Resposta do Google" na tela e para as Execuções.
  assert.match(passoDoGuia(10), /Resposta do Google/);
});

test('revisão, achado 5b: a conta negada no modo visitante vai para o log de execuções (não para a página)', () => {
  const b = visitante({ email: 'intruso@example.com' });
  const { gas, G, api } = b;
  assert.equal(api({ rota: 'animal.listar', dados: {} }).error.code, 'DENIED');
  assert.ok(gas.logs.some((l) => l[0] === 'warn' && /Modo visitante: acesso negado à conta intruso@example\.com/.test(String(l[1][0]))), 'a conta que chegou está no log');
  const negada = gas.exec(() => G.doGet({ parameter: {} })).getContent();
  assert.doesNotMatch(negada, /example\.com/);
  assert.match(passoDoGuia(11), /acesso negado à conta/);
});

test('revisão, achado 6: o esconder dos controles de gravação não depende de :is() (navegador antigo)', () => {
  const css = fs.readFileSync(path.join(SRC_DIR, 'Styles.html'), 'utf8');
  const regras = css.split('}').filter((r) => /\[data-visitante\]/.test(r) && /display:\s*none/.test(r));
  assert.ok(regras.length >= 1, 'a regra de esconder existe');
  for (const r of regras) assert.doesNotMatch(r, /:is\(|:where\(/, r.trim());
  const sel = regras.map((r) => r.slice(0, r.indexOf('{'))).join(',');
  for (const alvo of ['[data-grava]', '[data-ciencia]', '[data-atalho-ficha]', '[data-rota^="evento/novo"]', '[data-rota^=config]', '[data-rota^=importar]', '[data-rota$=curral]', '[data-rota$=tronco]']) {
    assert.ok(sel.includes('[data-visitante] ' + alvo), alvo);
  }
});

// ------------------------------------------------------------------ 10. o primeiro acesso real (17/12/2026, CONTRATOS 88.14) ----
/**
 * O fato de 17/12/2026: o visitante passou pela guarda e viu "…não está compartilhada com você (como Leitor)…", com a resposta do
 * Google abaixo. É a mensagem do Apps Script de escopo NÃO CONCEDIDO na execução (o consentimento granular: na tela de permissões, a
 * caixa "Ver todas as suas planilhas do Google Planilhas" ficou desmarcada), não a da planilha não compartilhada (o 403 "The caller
 * does not have permission" da Sheets API). O texto é o da tela, que o próprio configVisitante_ corta em 200 caracteres.
 */
const ESCOPO_PT = 'Você não tem permissão para chamar sheets.spreadsheets.get. Permissões necessárias: https://www.googleapis.com/auth/spreadsheets.readonly. Para mais informações, acesse https://developers.google.com/a';
const ESCOPO_EN = 'You do not have permission to call sheets.spreadsheets.get. Required permissions: https://www.googleapis.com/auth/spreadsheets.readonly';
const MSG_FALTA_AUTORIZAR = 'Falta autorizar a leitura das planilhas. Numa aba anônima, entre em myaccount.google.com/connections com a conta convidada, remova o acesso do "ERP Pecuário — visitante" e abra o link de novo na mesma aba; na tela de permissões do Google, marque "Ver todas as suas planilhas do Google Planilhas" (ou "Selecionar tudo"). Se continuar, avise o dono.';
const URL_AUTORIZACAO = 'https://accounts.google.com/o/oauth2/auth?client_id=visitante&scope=https://www.googleapis.com/auth/spreadsheets.readonly';
/** A abertura da DEMO (Sheets.Spreadsheets.get, o fuso de Api.contexto) lança `e` durante um pedido. */
function abrirComErro(b, e, pedido) {
  const { G, api } = b;
  const original = G.Sheets.Spreadsheets.get;
  G.Sheets.Spreadsheets.get = () => { throw e; };
  try { return api(pedido || { rota: 'animal.listar', dados: {} }); } finally { G.Sheets.Spreadsheets.get = original; }
}
/** O erro como o Apps Script lança o escopo não concedido: uma Exception só com a mensagem (sem `details`). */
const excecaoApps = (gas, msg) => gas.run('(function (m) { return new Error(m); })')(msg);
/** O erro da Sheets API pelo serviço avançado (GoogleJsonResponseException), com `details`. */
const erroDaApi = (gas, mensagem, codigo) => {
  const e = gas.run('(function (m) { return new Error(m); })')('GoogleJsonResponseException: API call to sheets.spreadsheets.get failed with error: ' + mensagem);
  e.details = { code: codigo, message: mensagem };
  return e;
};

test('17/12, (a): escopo não concedido na execução (a mensagem do Apps Script em PT e em EN) → CONFIG que diz ao visitante o que ELE faz, com a resposta do Google no fim; a planilha não compartilhada continua com a de compartilhamento; o principal não muda', () => {
  const b = visitante();
  const { gas } = b;
  for (const msg of [ESCOPO_PT, ESCOPO_EN, 'Exception: ' + ESCOPO_PT]) {
    const r = abrirComErro(b, excecaoApps(gas, msg));
    assert.equal(r.error.code, 'CONFIG', msg);
    assert.equal(r.error.message, MSG_FALTA_AUTORIZAR + ' (Resposta do Google: ' + msg.slice(0, 200) + ')', msg);
    assert.doesNotMatch(r.error.message, /não está compartilhada|restaure um backup/);
  }
  // Só o nome do escopo (outra redação do Google) também é escopo não concedido; a mesma coisa vinda em `details`.
  const soEscopo = abrirComErro(b, excecaoApps(gas, 'Faltam autorizações: https://www.googleapis.com/auth/spreadsheets.readonly'));
  assert.ok(soEscopo.error.message.startsWith(MSG_FALTA_AUTORIZAR), soEscopo.error.message);
  const comDetalhes = excecaoApps(gas, 'Exception');
  comDetalhes.details = { message: ESCOPO_EN };
  assert.ok(abrirComErro(b, comDetalhes).error.message.startsWith(MSG_FALTA_AUTORIZAR));
  // A mensagem real da planilha não compartilhada (403 da Sheets API) e a da apagada (404) continuam com a de compartilhamento.
  for (const [mensagem, codigo] of [['The caller does not have permission', 403], ['Requested entity was not found.', 404]]) {
    const r = abrirComErro(b, erroDaApi(gas, mensagem, codigo));
    assert.equal(r.error.code, 'CONFIG');
    assert.equal(r.error.message, 'Não foi possível abrir a base de demonstração com a sua conta: ela não está compartilhada com você (como Leitor), perdeu a permissão ou foi apagada. Avise o dono. (Resposta do Google: ' + mensagem + ')');
  }
  // O escopo que a Sheets API recusa (o manifesto, ponto 1 da seção 10 do guia) continua com a mensagem que manda avisar o dono.
  assert.match(abrirComErro(b, erroDaApi(gas, 'Request had insufficient authentication scopes.', 403)).error.message, /^A publicação do visitante não tem a permissão de leitura que o Google pediu\. Avise o dono/);
  assert.deepEqual(tentativas(b), []);
  // O principal (sem MODO): a mesma exceção dá a mensagem e a classificação de antes, sem o texto do visitante.
  const p = montarDemo();
  for (const msg of [ESCOPO_PT, ESCOPO_EN]) {
    const r = abrirComErro(p, excecaoApps(p.gas, msg));
    assert.deepEqual(erro(r), ['CONFIG', 'Não foi possível abrir a planilha-banco: ela foi apagada, está na lixeira ou perdeu a permissão. Tire-a da lixeira do Drive ou restaure um backup pelo sistema.'], msg);
  }
});

test('17/12, (b): doGet do visitante com a autorização pendente (REQUIRED) → a página "Falta uma permissão", com o botão para o endereço do Google (target _top), a caixa das planilhas e o caminho de myaccount; nada do app', () => {
  const b = visitante();
  const { gas, G } = b;
  gas.autorizacao.definir({ status: 'REQUIRED', url: URL_AUTORIZACAO });
  for (const params of [{}, { ambiente: 'PRODUCAO' }]) {
    const saida = gas.exec(() => G.doGet({ parameter: params }));
    const html = saida.getContent();
    assert.equal(saida.getTitle(), 'ERP Pecuário');
    assert.match(html, /<h1>Falta uma permissão<\/h1>/);
    const botao = html.match(/<a [^>]*href="(https:\/\/accounts\.google\.com\/[^"]*)"[^>]*>([^<]+)<\/a>/);
    assert.ok(botao, 'o botão para a autorização do Google');
    assert.equal(botao[1], URL_AUTORIZACAO.replace(/&/g, '&amp;'), 'o endereço do Google, escapado');
    assert.match(botao[0], /target="_top"/);
    assert.match(html, /Ver todas as suas planilhas do Google Planilhas/);
    assert.match(html, /Selecionar tudo/);
    assert.match(html, /myaccount\.google\.com\/connections/);
    assert.match(html, /remova o acesso do "ERP Pecuário — visitante"/);
    assert.match(html, /abra o link do app de novo/);
    assert.match(html, /numa aba anônima[^<]*<strong>myaccount\.google\.com\/connections<\/strong> com a conta convidada/);
    assert.doesNotMatch(html, /<div id="app"/, 'nada da página do app');
    assert.doesNotMatch(html, /example\.com/, 'sem e-mail na página');
  }
  assert.deepEqual(gas.autorizacao.chamadas(), [{ authMode: 'FULL', escopos: null }, { authMode: 'FULL', escopos: null }], 'getAuthorizationInfo(FULL), uma vez por abertura');
  // Endereço que não é https (ou nulo): sem botão, com o caminho de myaccount.
  for (const url of ['javascript:alert(1)', null]) {
    gas.autorizacao.definir({ status: 'REQUIRED', url });
    const html = gas.exec(() => G.doGet({ parameter: {} })).getContent();
    assert.match(html, /Falta uma permissão/);
    assert.doesNotMatch(html, /javascript:|href="null"/);
    assert.match(html, /myaccount\.google\.com\/connections/);
  }
  // A guarda vem antes: o não convidado vê "Acesso negado", sem a consulta.
  gas.autorizacao.definir({ status: 'REQUIRED', url: URL_AUTORIZACAO });
  const antes = gas.autorizacao.chamadas().length;
  gas.session.activeEmail = gas.session.effectiveEmail = 'intruso@example.com';
  const negada = gas.exec(() => G.doGet({ parameter: {} })).getContent();
  assert.match(negada, /Acesso negado: esta demonstração é só para quem o dono convidou/);
  assert.equal(gas.autorizacao.chamadas().length, antes);
  assert.deepEqual(tentativas(b), []);
  // Sem ScriptApp.requireAllScopes / requireScopes (encerram a execução com uma exceção que um try/catch engoliria) e sem escopo novo.
  for (const f of fs.readdirSync(SRC_DIR).filter((x) => x.endsWith('.js'))) assert.doesNotMatch(fs.readFileSync(path.join(SRC_DIR, f), 'utf8'), /require(All)?Scopes\s*\(/, f);
  assert.deepEqual(MV.manifestoVisitante(JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'appsscript.json'), 'utf8'))).oauthScopes.slice().sort(), ['https://www.googleapis.com/auth/spreadsheets.readonly', 'https://www.googleapis.com/auth/userinfo.email']);
});

test('17/12, (b): doGet do visitante com tudo autorizado (NOT_REQUIRED) → o app; getAuthorizationInfo lançando ou ausente → o app (o erro fica no log)', () => {
  const b = visitante();
  const { gas, G } = b;
  const app = () => {
    const html = gas.exec(() => G.doGet({ parameter: {} })).getContent();
    assert.match(html, /<div id="app"[^>]* data-visitante="1">/);
    assert.doesNotMatch(html, /Falta uma permissão/);
  };
  app();
  assert.deepEqual(gas.autorizacao.chamadas(), [{ authMode: 'FULL', escopos: null }]);
  gas.autorizacao.definir({ lanca: 'You do not have permission to call ScriptApp.getAuthorizationInfo. Required permissions: https://www.googleapis.com/auth/script.scriptapp' });
  app();
  assert.ok(gas.logs.some((l) => /getAuthorizationInfo/.test(String(l[1][0]))), 'a falha da consulta vai para o log');
  gas.autorizacao.definir({ status: 'REQUIRED' });
  const original = G.ScriptApp.getAuthorizationInfo;
  G.ScriptApp.getAuthorizationInfo = undefined;
  try { app(); } finally { G.ScriptApp.getAuthorizationInfo = original; }
  assert.deepEqual(tentativas(b), []);
});

test('17/12, (b): no principal (sem MODO) getAuthorizationInfo nunca é chamado, nem com a autorização pendente no fake: a página é a de hoje', () => {
  const b = montarDemo();
  const { gas, G, api } = b;
  gas.autorizacao.definir({ status: 'REQUIRED', url: URL_AUTORIZACAO });
  const html = gas.exec(() => G.doGet({ parameter: {} })).getContent();
  assert.match(html, /<div id="app"/);
  assert.doesNotMatch(html, /<div id="app"[^>]*data-visitante/);
  assert.doesNotMatch(html, /Falta uma permissão/);
  assert.match(gas.exec(() => G.doGet({ parameter: { ambiente: 'demo' } })).getContent(), /data-ambiente="DEMO"/);
  assert.match(gas.exec(() => G.doGet({ parameter: { pagina: 'concorrencia' } })).getTitle(), /teste de concorrência/);
  assert.equal(api({ rota: 'animal.listar', dados: {} }).ok, true);
  assert.equal(api({ rota: 'sistema.bootstrap', dados: {} }).ok, true);
  assert.deepEqual(gas.autorizacao.chamadas(), []);
});

test('17/12, (e): o guia manda marcar a caixa das planilhas (passo 7), traz o conserto na seção 11 e registra na seção 10 que o escopo só leitura basta', () => {
  const p7 = passoDoGuia(7);
  assert.match(p7, /marca[^\n]*a caixa[^\n]*"Ver todas as suas planilhas do Google Planilhas"[^\n]*"Selecionar tudo"/);
  const p11 = passoDoGuia(11);
  const linha = p11.split('\n').find((l) => /^\| [^|]*Falta autorizar a leitura das planilhas/.test(l));
  assert.ok(linha, 'a linha da mensagem nova na seção 11');
  assert.match(linha, /Você não tem permissão para chamar/);
  assert.match(linha, /myaccount\.google\.com\/connections/);
  assert.match(linha, /Ver todas as suas planilhas/);
  const p10 = passoDoGuia(10);
  assert.match(p10, /17\/12\/2026/);
  assert.match(p10, /spreadsheets\.readonly/);
  assert.match(p10, /caixa/);
});

// ------------------------------------------------------------------ 11. a revisão do conserto de 17/12 (CONTRATOS 88.15) ----
const MSG_MANIFESTO = 'A publicação do visitante não tem a permissão de leitura que o Google pediu. Avise o dono (guia do visitante, seção 10).';
const MSG_COMPARTILHAMENTO = 'Não foi possível abrir a base de demonstração com a sua conta: ela não está compartilhada com você (como Leitor), perdeu a permissão ou foi apagada. Avise o dono.';
/**
 * A outra redação do Apps Script: o oauthScopes do manifesto não cobre a chamada ("Specified permissions are not sufficient…"). É o
 * manifesto, do lado do dono: refazer a autorização não resolve. A versão em português segue a tradução do Google do resto da
 * mensagem ("Permissões necessárias").
 */
const INSUFICIENTE_EN = 'Specified permissions are not sufficient to call Sheets.Spreadsheets.get. Required permissions: https://www.googleapis.com/auth/spreadsheets.readonly';
const INSUFICIENTE_PT = 'As permissões especificadas não são suficientes para chamar Sheets.Spreadsheets.get. Permissões necessárias: https://www.googleapis.com/auth/spreadsheets.readonly';
const AVISE_NA_PAGINA = 'Se a página continuar aparecendo depois de marcar a caixa, avise o dono.';
const PROP_CONSULTA = 'CONSULTA_AUTORIZACAO';
/** O texto de uma página, sem o estilo e sem as marcas. */
const textoDaPagina = (html) => html.replace(/<style>[\s\S]*?<\/style>/, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const logsCom = (gas, re) => gas.logs.filter((l) => re.test(l[1].map(String).join(' ')));

test('revisão de 17/12, achado 2: "Specified permissions are not sufficient" (o manifesto sem o escopo) → a mensagem do manifesto, que manda avisar o dono, e não a que manda o visitante refazer a autorização; as outras causas não mudam', () => {
  const b = visitante();
  const { gas } = b;
  for (const msg of [INSUFICIENTE_EN, 'Exception: ' + INSUFICIENTE_EN, INSUFICIENTE_PT, INSUFICIENTE_PT.normalize('NFD'), 'Exception: Specified permissions are not sufficient to perform the action.']) {
    const r = abrirComErro(b, excecaoApps(gas, msg));
    assert.deepEqual(erro(r), ['CONFIG', MSG_MANIFESTO + ' (Resposta do Google: ' + msg.slice(0, 200) + ')'], msg);
  }
  const comDetalhes = excecaoApps(gas, 'Exception');
  comDetalhes.details = { message: INSUFICIENTE_EN };
  assert.deepEqual(erro(abrirComErro(b, comDetalhes)), ['CONFIG', MSG_MANIFESTO + ' (Resposta do Google: ' + INSUFICIENTE_EN + ')']);
  // O escopo não concedido pela conta continua com a mensagem que diz ao visitante o que ele faz: as redações de 17/12, também com
  // os acentos decompostos (NFD) e sem o endereço do escopo no texto.
  for (const msg of [ESCOPO_PT, ESCOPO_EN, ESCOPO_PT.normalize('NFD'), 'Você não tem permissão para chamar sheets.spreadsheets.get.', 'Você não tem permissão para chamar sheets.spreadsheets.get.'.normalize('NFD')]) {
    assert.deepEqual(erro(abrirComErro(b, excecaoApps(gas, msg))), ['CONFIG', MSG_FALTA_AUTORIZAR + ' (Resposta do Google: ' + msg.slice(0, 200) + ')'], msg);
  }
  // A planilha não compartilhada ou apagada continua com a de compartilhamento: o documento sem acesso (EN e PT, que não são o
  // "chamar X"), o 403 e o 404 da Sheets API.
  for (const msg of ['You do not have permission to access the requested document.', 'Você não tem permissão para acessar o documento solicitado.']) {
    assert.deepEqual(erro(abrirComErro(b, excecaoApps(gas, msg))), ['CONFIG', MSG_COMPARTILHAMENTO + ' (Resposta do Google: ' + msg + ')'], msg);
  }
  for (const [mensagem, codigo] of [['The caller does not have permission', 403], ['Requested entity was not found.', 404]]) {
    assert.deepEqual(erro(abrirComErro(b, erroDaApi(gas, mensagem, codigo))), ['CONFIG', MSG_COMPARTILHAMENTO + ' (Resposta do Google: ' + mensagem + ')'], mensagem);
  }
  assert.deepEqual(erro(abrirComErro(b, erroDaApi(gas, 'Request had insufficient authentication scopes.', 403))), ['CONFIG', MSG_MANIFESTO + ' (Resposta do Google: Request had insufficient authentication scopes.)']);
  assert.match(abrirComErro(b, erroDaApi(gas, 'The service is currently unavailable.', 503)).error.message, /^Não foi possível abrir a base de demonstração agora: o Google não respondeu\./);
  assert.deepEqual(tentativas(b), []);
  // O principal (sem MODO): a mesma exceção dá a mensagem e a classificação de antes (planilhaSumiu_, que acha "permission" no texto
  // em inglês e não acha "permissão" em "permissões").
  const p = montarDemo();
  const principal = [
    [INSUFICIENTE_EN, 'Não foi possível abrir a planilha-banco: ela foi apagada, está na lixeira ou perdeu a permissão. Tire-a da lixeira do Drive ou restaure um backup pelo sistema.'],
    [INSUFICIENTE_PT, 'Não foi possível abrir a planilha-banco agora: o Google não respondeu. Tente de novo em instantes; se continuar, confira no Drive se ela existe e, se foi apagada, restaure um backup pelo sistema.'],
  ];
  for (const [msg, esperada] of principal) assert.deepEqual(erro(abrirComErro(p, excecaoApps(p.gas, msg))), ['CONFIG', esperada], msg);
});

test('revisão de 17/12, achado 1: a página "Falta uma permissão" manda avisar o dono se continuar (com o botão e sem ele), e o log de execuções diz ao dono como desligar a consulta', () => {
  const b = visitante();
  const { gas, G } = b;
  for (const url of [URL_AUTORIZACAO, null]) {
    gas.autorizacao.definir({ status: 'REQUIRED', url });
    const html = gas.exec(() => G.doGet({ parameter: {} })).getContent();
    assert.match(html, /<h1>Falta uma permissão<\/h1>/);
    assert.ok(textoDaPagina(html).includes(AVISE_NA_PAGINA), String(url) + ': ' + textoDaPagina(html));
    assert.doesNotMatch(html, /example\.com/, 'sem e-mail na página');
  }
  const avisos = logsCom(gas, /Falta uma permissão/);
  assert.equal(avisos.length, 2, 'um aviso por abertura');
  for (const l of avisos) {
    assert.equal(l[0], 'warn');
    assert.match(l[1].join(' '), new RegExp(PROP_CONSULTA + ' = DESLIGADA'), 'a saída do dono no log');
    assert.match(l[1].join(' '), /guia do visitante, seção 11/);
  }
  assert.deepEqual(tentativas(b), []);
});

test('revisão de 17/12, achado 1: CONSULTA_AUTORIZACAO = DESLIGADA no projeto do visitante desliga a consulta sem mudar o código (o app abre com REQUIRED, sem chamar getAuthorizationInfo); a guarda e as mensagens de erro continuam; outro valor não desliga e vai para o log; no principal, a propriedade não muda nada', () => {
  for (const valor of ['DESLIGADA', ' desligada ']) {
    const b = visitante({ props: { [PROP_CONSULTA]: valor } });
    const { gas, G } = b;
    gas.autorizacao.definir({ status: 'REQUIRED', url: URL_AUTORIZACAO });
    for (const params of [{}, { ambiente: 'PRODUCAO' }]) {
      const html = gas.exec(() => G.doGet({ parameter: params })).getContent();
      assert.match(html, /<div id="app"[^>]* data-ambiente="DEMO"[^>]* data-visitante="1">/, JSON.stringify(valor));
      assert.doesNotMatch(html, /Falta uma permissão/, JSON.stringify(valor));
    }
    assert.deepEqual(gas.autorizacao.chamadas(), [], JSON.stringify(valor) + ': a consulta não roda');
    assert.match(gas.exec(() => G.doGet({ parameter: { pagina: 'concorrencia' } })).getContent(), /Página indisponível na demonstração/);
    // A leitura que falha pelo escopo não concedido continua com a mensagem de 88.14 (o visitante ainda tem o que fazer).
    const r = abrirComErro(b, excecaoApps(gas, ESCOPO_PT), { rota: 'sistema.bootstrap', dados: {} });
    assert.deepEqual(erro(r), ['CONFIG', MSG_FALTA_AUTORIZAR + ' (Resposta do Google: ' + ESCOPO_PT.slice(0, 200) + ')']);
    // A guarda vem antes: o não convidado continua negado.
    gas.session.activeEmail = gas.session.effectiveEmail = 'intruso@example.com';
    assert.match(gas.exec(() => G.doGet({ parameter: {} })).getContent(), /Acesso negado: esta demonstração é só para quem o dono convidou/);
    assert.deepEqual(gas.autorizacao.chamadas(), []);
    assert.deepEqual(tentativas(b), []);
  }
  // Vazia: como ausente (a consulta roda). Outro valor (DESLIGADO, um "não", "true"): a consulta roda, e o log diz o valor aceito.
  for (const valor of ['', '   ', 'DESLIGADO', 'NAO', 'true']) {
    const b = visitante({ props: { [PROP_CONSULTA]: valor } });
    const { gas, G } = b;
    gas.autorizacao.definir({ status: 'REQUIRED', url: URL_AUTORIZACAO });
    assert.match(gas.exec(() => G.doGet({ parameter: {} })).getContent(), /<h1>Falta uma permissão<\/h1>/, JSON.stringify(valor));
    assert.equal(gas.autorizacao.chamadas().length, 1, JSON.stringify(valor));
    const ignorada = logsCom(gas, new RegExp(PROP_CONSULTA + ' com o valor'));
    if (valor.trim() === '') assert.equal(ignorada.length, 0, JSON.stringify(valor));
    else {
      assert.equal(ignorada.length, 1, JSON.stringify(valor));
      assert.equal(ignorada[0][0], 'warn');
      assert.match(ignorada[0][1].join(' '), /o único valor aceito é DESLIGADA/);
    }
    gas.autorizacao.definir();
    assert.match(gas.exec(() => G.doGet({ parameter: {} })).getContent(), /<div id="app"[^>]* data-visitante="1">/, JSON.stringify(valor) + ': com tudo autorizado, o app');
  }
  // No principal (sem MODO), a propriedade não muda nada: a página e as rotas de hoje, sem consulta.
  const p = montarDemo();
  p.gas.props.script.setProperty(PROP_CONSULTA, 'DESLIGADA');
  p.gas.autorizacao.definir({ status: 'REQUIRED', url: URL_AUTORIZACAO });
  const html = p.gas.exec(() => p.G.doGet({ parameter: {} })).getContent();
  assert.match(html, /<div id="app"/);
  assert.doesNotMatch(html, /<div id="app"[^>]*data-visitante/);
  assert.match(p.gas.exec(() => p.G.doGet({ parameter: { ambiente: 'demo' } })).getContent(), /data-ambiente="DEMO"/);
  assert.equal(p.api({ rota: 'animal.listar', dados: {} }).ok, true);
  assert.deepEqual(p.gas.autorizacao.chamadas(), []);
});

test('revisão de 17/12, achado 1: o guia dá a saída quando a página "Falta uma permissão" continua (seção 11) e lista a propriedade opcional (passo 3)', () => {
  const p11 = passoDoGuia(11);
  const linha = p11.split('\n').find((l) => /^\| [^|]*"Falta uma permissão" continua/.test(l));
  assert.ok(linha, 'a linha da página que continua, na seção 11');
  assert.match(linha, /CONSULTA_AUTORIZACAO/);
  assert.match(linha, /DESLIGADA/);
  assert.match(linha, /Falta autorizar a leitura das planilhas/, 'o que aparece depois, se a permissão faltar mesmo');
  assert.match(linha, /Workspace/);
  const p3 = passoDoGuia(3);
  assert.match(p3, /`CONSULTA_AUTORIZACAO`[^\n]*`DESLIGADA`[^\n]*seção 11/);
});
