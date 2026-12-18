/**
 * Code — as únicas funções globais públicas do projeto (01-arquitetura.md, seção 4.1). Toda função global sem "_" no
 * fim é chamável do navegador por google.script.run; por isso a lista é fechada nestas nove e cada uma começa pela
 * guarda de dono. A lógica fica nos namespaces (Api, Maintenance, TestRunner...).
 *
 *  - doGet: a página do app (ou a de acesso negado); no projeto do visitante (MODO = VISITANTE), a página só leitura;
 *  - api: a única porta de negócio (todas as rotas; devolve sempre o envelope, nunca lança);
 *  - setup, runAcceptanceTests, runDiagnostics, runPerformanceCheck, verifyIntegrity: o dono roda no editor do Apps Script
 *    (ou pelo clasp run, RUNBOOK_SESSAO_LOCAL, seção 5);
 *  - trgManutencaoDiaria, trgIntegridadeSemanal: gatilhos de tempo (reconhecidos pelo triggerUid).
 *
 * Cada uma começa uma execução do Apps Script: logo depois da guarda, abre a cota da execução
 * (Database.iniciarExecucao), com o teto de espera por cota do Google do perfil: WEB (a página e a api) ou LONGA
 * (editor e gatilhos).
 */

/**
 * Guarda de dono: {usuario, props} ou, com `semLancar` (a página e a api), {usuario: null, erro, props} em vez de lançar DENIED.
 * Sem `semLancar` (as funções do editor e os gatilhos), confere antes o modo visitante (CONTRATOS, 88.3 j): no projeto do visitante
 * elas recusam com DENIED antes de qualquer outra coisa (sem ler gatilhos nem criar arquivo). As propriedades do script são lidas
 * uma vez só, e a página as reaproveita.
 */
function assertOwner_(evento, semLancar) {
  var props = null;
  try {
    props = Database.props().ler();
    if (!semLancar) Api.assertForaDoVisitante(props);
    return { usuario: Api.assertOwner({ evento: evento, props: props }), erro: null, props: props };
  } catch (e) {
    if (!semLancar) throw e;
    return { usuario: null, erro: e, props: props };
  }
}

/** Para os templates HTML: `<?!= include_('Styles') ?>` (só arquivos da lista branca de Api.INCLUDES). */
function include_(nome) {
  return Api.incluir(nome);
}

function doGet(e) {
  var guarda = assertOwner_(null, true);
  Database.iniciarExecucao({ perfil: 'WEB' });
  if (guarda.erro) return Api.paginaNegada(guarda.erro);
  return Api.pagina(e, guarda.props);
}

function api(pedido) {
  var guarda = assertOwner_(null, true);
  Database.iniciarExecucao({ perfil: 'WEB' });
  return Api.tratar(pedido, guarda);
}

function setup() {
  var guarda = assertOwner_();
  Database.iniciarExecucao({ perfil: 'LONGA' });
  return Api.executarNoEditor('setup', function () {
    return Maintenance.setup({ usuario: guarda.usuario, fuso: Session.getScriptTimeZone() });
  });
}

function runAcceptanceTests() {
  var guarda = assertOwner_();
  Database.iniciarExecucao({ perfil: 'LONGA' });
  return Api.executarNoEditor('runAcceptanceTests', function () {
    return TestRunner.runAcceptanceTests({ usuario: guarda.usuario });
  });
}

function runDiagnostics() {
  var guarda = assertOwner_();
  Database.iniciarExecucao({ perfil: 'LONGA' });
  return Api.executarNoEditor('runDiagnostics', function () {
    return TestRunner.runDiagnostics({ usuario: guarda.usuario });
  });
}

/**
 * Medição de desempenho na base do dono (E5.5): tempos e requisições da abertura, do painel, de um relatório e de uma consulta
 * pesada, só com consultas. `ambiente`: 'PRODUCAO' (padrão) ou 'TESTE'. Repita enquanto vier `completo: false`.
 */
function runPerformanceCheck(ambiente) {
  var guarda = assertOwner_();
  Database.iniciarExecucao({ perfil: 'LONGA' });
  return Api.executarNoEditor('runPerformanceCheck', function () {
    return TestRunner.runPerformanceCheck({ usuario: guarda.usuario, ambiente: ambiente === 'TESTE' ? 'TESTE' : 'PRODUCAO' });
  });
}

function verifyIntegrity() {
  var guarda = assertOwner_();
  Database.iniciarExecucao({ perfil: 'LONGA' });
  return Api.executarNoEditor('verifyIntegrity', function () {
    return AuditService.verificarIntegridade(Api.contexto({ usuario: guarda.usuario })).dados;
  });
}

function trgManutencaoDiaria(e) {
  var guarda = assertOwner_(e);
  Database.iniciarExecucao({ perfil: 'LONGA' });
  return Api.executarNoEditor('trgManutencaoDiaria', function () {
    return Maintenance.manutencaoDiaria(Api.contexto({ usuario: guarda.usuario }));
  });
}

function trgIntegridadeSemanal(e) {
  var guarda = assertOwner_(e);
  Database.iniciarExecucao({ perfil: 'LONGA' });
  return Api.executarNoEditor('trgIntegridadeSemanal', function () {
    return Maintenance.integridadeSemanal(Api.contexto({ usuario: guarda.usuario }));
  });
}
