/**
 * Api — fronteira do Web App (01-arquitetura.md, seções 3 a 5; desenho-base, seções 2, 15.3, 16.3 e 17).
 *
 * Guarda de dono (com a contingência ALLOW_EMPTY_ACTIVE_USER e o reconhecimento de gatilho por triggerUid), roteador
 * de TODAS as rotas da lista canônica (todas entregues desde a Fase 5, E5.3: relatorio.exportar foi a última), montagem do
 * contexto de execução (banco de produção, de TESTE ou de DEMO, escolhido pelo campo `ambiente` do pedido e nunca por
 * ID vindo do cliente) e envelope {ok, data | error, meta: {dataVersion, appVersion, serverTime}}, sempre serializado
 * por JSON (nenhum Date escapa). Comandos vão pela UnitOfWork (dentro dos serviços); consultas, pela leitura otimista.
 * Também: carga inicial condicional, estado da operação por chave, rascunho no servidor (propriedades do USUÁRIO, fora
 * da planilha; seção 17, SP-06) e inclusão de arquivos HTML por lista branca.
 */
var Api = (function () {
  /** Versão do app no envelope (o cliente mostra "nova versão — recarregar" quando muda). = package.json. */
  var APP_VERSION = '0.1.0';
  var TITULO = 'ERP Pecuário';
  var VIEWPORT = 'width=device-width, initial-scale=1';
  var PAGINA = 'Index';
  /** Arquivos HTML que um template pode incluir (01-arquitetura.md, seção 6.2). Outro nome → VALIDATION. */
  var INCLUDES = Object.freeze(['Styles', 'JavaScript', 'Components', 'Dashboard', 'Animals', 'Pastures', 'Events', 'Weights', 'Health', 'Reproduction', 'Financial', 'Reports', 'Settings', 'Import']);
  /**
   * Telas carregadas sob demanda (01, seção 6.2; risco R-31): não entram na página inicial e vão ao aparelho pela rota
   * `sistema.tela` quando o menu abre o módulo. Arquivo → módulo do EventCatalog (que declara `tela` e `sob_demanda`
   * quando o módulo é entregue). As das Fases 3 a 5, a importação e, desde a Fase 4 (folga na página inicial), Eventos e Configurações.
   */
  var TELAS_SOB_DEMANDA = Object.freeze({ Import: 'IMPORTACAO', Weights: 'PESAGENS', Health: 'SANIDADE', Reproduction: 'REPRODUCAO', Financial: 'FINANCEIRO', Reports: 'RELATORIOS', Events: 'EVENTOS', Settings: 'CONFIGURACOES' });
  var AMBIENTES = Object.freeze(['PRODUCAO', 'TESTE', 'DEMO']);
  var FAIXA_TESTE = 'BASE DE TESTE';
  var PROP_DONO = 'OWNER_EMAIL';
  var PROP_SEM_EMAIL = 'ALLOW_EMPTY_ACTIVE_USER';
  /**
   * Modo visitante (CONTRATOS, seção 88): liga só com a propriedade do script MODO = VISITANTE, no projeto do Apps Script do
   * visitante (outro projeto, com o manifesto variante de scripts/manifesto-visitante.js). Sem ela, nada muda.
   */
  var PROP_MODO = 'MODO';
  var PROP_VISITANTES = 'VISITANTES';
  var MODO_VISITANTE = 'VISITANTE';
  var FAIXA_VISITANTE = 'Visitante — somente leitura (base de demonstração)';
  var MSG_SO_LEITURA = 'Modo visitante: somente leitura. Esta função grava ou mexe no sistema e não está disponível na demonstração.';
  /**
   * O escopo que falta no MANIFESTO do visitante (88.13, achado 5; 88.15, achado 2), do lado do dono: refazer a autorização não
   * resolve. A recusa da Sheets API ("insufficient authentication scopes") e a mensagem do Apps Script quando o oauthScopes do
   * manifesto não cobre a chamada ("Specified permissions are not sufficient to call X"; em português, "As permissões especificadas
   * não são suficientes"). Testada no texto sem acentos e em minúsculas (Utils.normalizarTexto).
   */
  var ESCOPO_DO_MANIFESTO = /insufficient authentication scopes|access_token_scope_insufficient|insufficientpermissions|permissions are not sufficient|permissoes especificadas nao sao suficientes/;
  /**
   * O escopo que a conta do visitante não concedeu (88.14): a mensagem do Apps Script na execução, "You do not have permission to
   * call X. Required permissions: Y" (em português, "Você não tem permissão para chamar X. Permissões necessárias: Y"), ou o nome de
   * um escopo do Google. Testada depois de ESCOPO_DO_MANIFESTO, que também traz "Required permissions", no mesmo texto normalizado.
   */
  var ESCOPO_NAO_CONCEDIDO = /nao tem permissao para chamar|permissoes necessarias|do not have permission to call|required permissions|https:\/\/www\.googleapis\.com\/auth\//;
  /**
   * A saída do dono quando a página "Falta uma permissão" não some (88.15, achado 1): CONSULTA_AUTORIZACAO = DESLIGADA nas
   * propriedades do projeto do visitante desliga a consulta de autorizacaoPendente_, sem mudar o código nem enviar de novo. Outro
   * valor não desliga (a consulta roda, e o log diz o valor aceito). No principal não tem efeito: lá a consulta nunca roda.
   */
  var PROP_CONSULTA_AUTORIZACAO = 'CONSULTA_AUTORIZACAO';
  var CONSULTA_DESLIGADA = 'DESLIGADA';
  /** O nome do projeto do visitante (guia do visitante, passo 1), como aparece em myaccount.google.com/connections. */
  var NOME_APP_VISITANTE = 'ERP Pecuário — visitante';
  var CAIXA_PLANILHAS = 'Ver todas as suas planilhas do Google Planilhas';
  var MSG_FALTA_AUTORIZAR = 'Falta autorizar a leitura das planilhas. Numa aba anônima, entre em myaccount.google.com/connections com a conta convidada, remova o acesso do "' + NOME_APP_VISITANTE +
    '" e abra o link de novo na mesma aba; na tela de permissões do Google, marque "' + CAIXA_PLANILHAS + '" (ou "Selecionar tudo"). Se continuar, avise o dono.';
  /**
   * As rotas do visitante: lista branca EXPLÍCITA (88.2), só consultas que não gravam nada. Rota nova fica de fora até ser posta
   * aqui de propósito, com teste (tests/visitante.test.js confere que toda rota daqui é CONSULTA).
   */
  var ROTAS_VISITANTE = Object.freeze([
    'sistema.bootstrap', 'sistema.tela', 'relatorio.catalogo', 'relatorio.obter', 'dashboard.obter', 'alerta.listar',
    'animal.listar', 'animal.ficha', 'animal.resolver', 'inventario.posicao', 'inventario.elegiveis', 'pasto.listar', 'pasto.painel',
    'evento.listar', 'evento.obter', 'peso.desempenho', 'sanidade.agenda', 'reproducao.indicadores', 'reproducao.matrizes',
    'financeiro.lancamentos', 'financeiro.lancamento', 'financeiro.titulos', 'financeiro.fluxoCaixa', 'financeiro.resultado',
    'financeiro.custosAnimal', 'financeiro.patrimonio', 'financeiro.conciliacao', 'financeiro.periodos',
  ]);
  /** As telas sob demanda que o visitante pode abrir (Configurações e Importação ficam de fora). */
  var TELAS_VISITANTE = Object.freeze(['Events', 'Weights', 'Health', 'Reproduction', 'Financial', 'Reports']);
  var CHAVE_MAX = 200;
  /** Rascunho no servidor: até 96 KB, em partes de 8 KB (um valor das Properties tem 9 KB); no máximo 40 guardados; vencem em 30 dias. */
  // Um rascunho grande (o lote de 80 animais do 08-ux-ui, seção 9) não cabe num valor das propriedades (9 KB): vai em
  // partes de até `parteBytes`, até `maxBytes` no total; os rascunhos juntos ficam abaixo de `totalBytes` (a cota do
  // store do usuário é 500 KB).
  var RASCUNHO = Object.freeze({ prefixo: 'RASCUNHO:', maxBytes: 96000, parteBytes: 8000, totalBytes: 400000, max: 40, validadeDias: 30 });
  var DIA_MS = 86400000;
  /** Rotas canônicas (desenho-base, seção 15.3), na ordem do desenho. Toda uma tem tratador ou NOT_FOUND explícito. */
  var ROTAS_CANONICAS = Object.freeze([
    'sistema.bootstrap', 'sistema.backup', 'sistema.restaurarBackup', 'sistema.integridade', 'operacao.status',
    'evento.simular', 'evento.registrar', 'evento.corrigir', 'evento.estornar', 'evento.listar', 'evento.obter',
    'animal.listar', 'animal.ficha', 'animal.editar', 'animal.cadastrarExterno', 'inventario.posicao',
    'inventario.elegiveis', 'pasto.listar', 'pasto.painel', 'pasto.salvar', 'propriedade.salvar', 'parceiro.salvar',
    'produto.salvar', 'protocolo.salvar', 'estacao.salvar', 'categoria.salvar', 'lista.salvar', 'conta.salvar',
    'preco.salvar', 'config.salvar', 'parcela.baixar', 'parcela.desfazerBaixa', 'financeiro.fluxoCaixa',
    'financeiro.resultado', 'financeiro.custosAnimal', 'sanidade.agenda', 'reproducao.indicadores', 'peso.desempenho',
    'dashboard.obter', 'alerta.listar', 'relatorio.obter', 'relatorio.exportar', 'importacao.criar',
    'importacao.validarBloco', 'importacao.importarBloco', 'importacao.concluir', 'importacao.desfazer',
    'anexo.adicionar', 'anexo.remover', 'anexo.obter', 'auditoria.listar',
  ]);

  function vazio_(v) {
    return v === null || v === undefined || v === '';
  }
  function texto_(e) {
    return String(e && e.message ? e.message : e);
  }
  function validacao_(mensagem, campo) {
    return Validation.erro('VALIDATION', mensagem, campo ? [{ codigo: 'FORMATO_INVALIDO', campo: campo, mensagem: mensagem }] : []);
  }

  // ------------------------------------------------------------------ rotas ----
  // As funções `executar(ctx, pedido, info)` só citam os serviços quando chamadas (nada é lido na carga). Devolvem
  // {dados, dataVersion?, duplicado?, opId?, semAlteracao?, recuperada?}: a forma de UnitOfWork.run/read.
  function consulta_(fn) {
    return { tipo: 'CONSULTA', fase: 1, chave: false, executar: fn };
  }
  function comando_(fn, semChave) {
    return { tipo: 'COMANDO', fase: 1, chave: !semChave, executar: fn };
  }
  function manutencao_(fn) {
    return { tipo: 'MANUTENCAO', fase: 1, chave: false, executar: fn };
  }
  /** Consulta que não abre a planilha-banco (a tela sob demanda): sem contexto e sem versão dos dados no envelope. */
  function semBanco_(fn) {
    return { tipo: 'CONSULTA', fase: 1, chave: false, semBanco: true, executar: fn };
  }
  function rascunho_(acao) {
    return { tipo: 'RASCUNHO', fase: 1, chave: false, executar: function (ctx, p, info) { return rascunho(acao, p.dados, info); } };
  }
  function semDados_(r) {
    return { dados: r };
  }

  var ROTAS = {
    // Sistema
    'sistema.bootstrap': consulta_(function (ctx, p, info) { return bootstrap_(ctx, p, info); }),
    'sistema.estado': consulta_(function (ctx) { return semDados_(Maintenance.estado(ctx)); }),
    'sistema.diagnostico': consulta_(function (ctx) { return semDados_(diagnosticoSistema_(ctx)); }),
    'sistema.tela': semBanco_(function (ctx, p) { return semDados_(tela(p.dados)); }),
    'sistema.backup': manutencao_(function (ctx) { return semDados_(Maintenance.backup(ctx, { motivo: 'SOB_DEMANDA' })); }),
    'sistema.restaurarBackup': manutencao_(function (ctx, p) {
      var r = Maintenance.restaurar(ctx, { dados: p.dados });
      return { dados: r, dataVersion: r.dataVersion };
    }),
    'sistema.integridade': manutencao_(function (ctx, p) {
      if (p.dados.reparar === true) return semDados_(AuditService.repararIntegridade(ctx, p.dados.justificativa || null));
      return AuditService.verificarIntegridade(ctx);
    }),
    'operacao.status': consulta_(function (ctx, p) { return semDados_(UnitOfWork.status(ctx, p.dados.chave)); }),
    // Evento
    'evento.simular': consulta_(function (ctx, p) {
      var acao = vazio_(p.dados.acao) ? 'registrar' : p.dados.acao;
      if (['registrar', 'corrigir', 'estornar'].indexOf(acao) < 0) throw validacao_('A prévia é de registrar, corrigir ou estornar um evento (acao = "' + acao + '").', 'acao');
      return EventService.simular(ctx, { acao: acao, dados: p.dados.dados || {}, avisosAceitos: p.avisosAceitos });
    }),
    'evento.registrar': comando_(function (ctx, p) { return EventService.registrar(ctx, p); }),
    'evento.corrigir': comando_(function (ctx, p) { return EventService.corrigir(ctx, p); }),
    'evento.estornar': comando_(function (ctx, p) { return EventService.estornar(ctx, p); }),
    'evento.listar': consulta_(function (ctx, p) { return EventService.listar(ctx, p.dados); }),
    'evento.obter': consulta_(function (ctx, p) { return EventService.obter(ctx, p.dados); }),
    // Animal e inventário
    'animal.listar': consulta_(function (ctx, p) { return AnimalService.listar(ctx, p.dados); }),
    'animal.ficha': consulta_(function (ctx, p) { return AnimalService.ficha(ctx, p.dados); }),
    'animal.editar': comando_(function (ctx, p) { return AnimalService.editar(ctx, p); }),
    'animal.cadastrarExterno': comando_(function (ctx, p) { return AnimalService.cadastrarExterno(ctx, p); }),
    'inventario.posicao': consulta_(function (ctx, p) { return InventoryService.posicaoEm(ctx, p.dados); }),
    'inventario.elegiveis': consulta_(function (ctx, p) { return InventoryService.elegiveis(ctx, p.dados); }),
    'animal.resolver': consulta_(function (ctx, p) { return Identificacao.resolverRota(ctx, p.dados); }),
    // Pastos, propriedades e cadastros de apoio
    'pasto.listar': consulta_(function (ctx, p) { return PastureService.listar(ctx, p.dados); }),
    'pasto.painel': consulta_(function (ctx, p) { return PastureService.painel(ctx, p.dados); }),
    'pasto.salvar': comando_(function (ctx, p) { return PastureService.salvarPasto(ctx, p); }),
    'propriedade.salvar': comando_(function (ctx, p) { return PastureService.salvarPropriedade(ctx, p); }),
    'parceiro.salvar': comando_(function (ctx, p) { return Config.salvarParceiro(ctx, p); }),
    'produto.salvar': comando_(function (ctx, p) { return HealthService.salvarProduto(ctx, p); }),
    'protocolo.salvar': comando_(function (ctx, p) { return HealthService.salvarProtocolo(ctx, p); }),
    'estacao.salvar': comando_(function (ctx, p) { return ReproductionService.salvarEstacao(ctx, p); }),
    'categoria.salvar': comando_(function (ctx, p) { return Config.salvarCategoria(ctx, p); }),
    'lista.salvar': comando_(function (ctx, p) { return Config.salvarLista(ctx, p); }),
    // Fase 4, E4.1 (CONTRATOS, seção 56): o plano de contas (criar, renomear, reordenar, desativar).
    'conta.salvar': comando_(function (ctx, p) { return Config.salvarConta(ctx, p); }),
    // Fase 4, E4.6 (CONTRATOS, seção 60): o preço de referência com vigência (só de inserção) e o valor de abertura do rebanho
    // inicial pela tabela do marco zero, aplicado em massa e desfeito (com a prévia do servidor).
    'preco.salvar': comando_(function (ctx, p) { return Patrimonio.salvar(ctx, p); }),
    'preco.aplicarAbertura': comando_(function (ctx, p) { return Patrimonio.aplicarAbertura(ctx, p); }),
    'preco.simularAbertura': consulta_(function (ctx, p) { return Patrimonio.simularAbertura(ctx, { dados: p.dados, avisosAceitos: p.avisosAceitos }); }),
    'config.salvar': comando_(function (ctx, p) { return salvarConfig_(ctx, p); }),
    // Financeiro, manejo e gerencial
    // Fase 4, E4.2 (CONTRATOS, seção 56): a baixa (inteira, parcial ou em lote, com o encontro de contas), o desfazer, o
    // desdobramento (extra) e o fluxo de caixa previsto e realizado numa data; os títulos a pagar e a receber (extra).
    'parcela.baixar': comando_(function (ctx, p) { return Caixa.baixar(ctx, p); }),
    'parcela.desfazerBaixa': comando_(function (ctx, p) { return Caixa.desfazerBaixa(ctx, p); }),
    'parcela.desdobrar': comando_(function (ctx, p) { return Caixa.desdobrar(ctx, p); }),
    // A prévia do servidor (o valor pago, o depósito esperado, o que resta, as parcelas novas): o mesmo tratador, sem gravar.
    'parcela.simular': consulta_(function (ctx, p) { var d = p.dados || {}; return Caixa.simular(ctx, { acao: d.acao, dados: d.dados || {}, avisosAceitos: p.avisosAceitos }); }),
    'financeiro.fluxoCaixa': consulta_(function (ctx, p) { return Caixa.fluxoCaixa(ctx, p.dados); }),
    'financeiro.titulos': consulta_(function (ctx, p) { return Caixa.listarTitulos(ctx, p.dados); }),
    // Fase 4, E4.4 e E4.5 (CONTRATOS, seção 58): o custo por animal e por pasto numa data (Custos) e o resultado gerencial por
    // competência, mês a mês, com o caixa ao lado e a ponte entre os dois (Conciliacao).
    'financeiro.resultado': consulta_(function (ctx, p) { return Conciliacao.resultadoGerencial(ctx, p.dados); }),
    'financeiro.custosAnimal': consulta_(function (ctx, p) { return Custos.custosAnimal(ctx, p.dados); }),
    // Fase 4, E4.6 (CONTRATOS, seção 60): o patrimônio numa data — o valor estimado com a cobertura, o custo e o negociado ao
    // lado, a série mensal e a tabela de preços (08, seção 16: a rota própria só troca a coluna de consultas).
    'financeiro.patrimonio': consulta_(function (ctx, p) { return Patrimonio.consultar(ctx, p.dados); }),
    // Os vencimentos do "Dividir em parcelas" (o aparelho não soma dias; CONTRATOS, seção 51).
    'financeiro.vencimentos': consulta_(function (ctx, p) { return semDados_(FinancialService.vencimentos(p.dados)); }),
    // Fase 4, etapa BASE (CONTRATOS, seção 55): a lista e o detalhe dos lançamentos (tela Financeiro) e a conciliação das três
    // visões (07, seção 2.1; sem tela no MVP: o teste CT-19, o teste aleatório e a conferência do dono).
    'financeiro.lancamentos': consulta_(function (ctx, p) { return FinancialService.listarLancamentos(ctx, p.dados); }),
    'financeiro.lancamento': consulta_(function (ctx, p) { return FinancialService.obterLancamento(ctx, p.dados); }),
    'financeiro.conciliacao': consulta_(function (ctx, p) { return Conciliacao.consultar(ctx, p.dados); }),
    // Fase 4, E4.7 (CONTRATOS, seção 59): fechar e reabrir o mês (a data do período financeiro fechado, auditada e com a
    // justificativa) e a tela do fechamento (os meses, o que fechar e reabrir faria, o histórico).
    'financeiro.fechamento': comando_(function (ctx, p) { return Fechamento.fechar(ctx, p); }),
    'financeiro.periodos': consulta_(function (ctx) { return Fechamento.periodos(ctx); }),
    'sanidade.agenda': consulta_(function (ctx, p) { return HealthService.agenda(ctx, p.dados); }),
    'reproducao.indicadores': consulta_(function (ctx, p) { return ReproductionService.indicadores(ctx, p.dados); }),
    'reproducao.matrizes': consulta_(function (ctx, p) { return ReproductionService.matrizes(ctx, p.dados); }),
    'peso.desempenho': consulta_(function (ctx, p) { return WeightService.desempenho(ctx, p.dados); }),
    // Fase 5, E5.4 (CONTRATOS, seção 77): a lista única dos alertas (AlertService), só de hoje; o "já vi" fora da planilha
    // (`alerta.ciencia`, manutenção sem chave); e o painel com os alertas numa leitura só (`com_alertas: true`).
    'dashboard.obter': consulta_(function (ctx, p) { return painelComAlertas_(ctx, p.dados); }),
    'alerta.listar': consulta_(function (ctx, p) { return AlertService.listar(ctx, Maintenance.estado(ctx).alertas_estado, p.dados); }),
    'alerta.ciencia': manutencao_(function (ctx, p) { return Maintenance.cienciaDeAlerta(ctx, p.dados); }),
    // Fase 5, base (CONTRATOS, seção 71): a consulta única dos relatórios (a página pedida, os totais de todas as linhas, os
    // filtros aplicados e os avisos) e o catálogo declarativo, que não abre a planilha. Fase 5, E5.3 (CONTRATOS, seção 74): a
    // exportação XLSX e PDF no servidor, genérica para todo relatório do catálogo, gravada em ERP Pecuário/Exportações (o CSV
    // continua montado no aparelho, sem rota).
    'relatorio.obter': consulta_(function (ctx, p) { return ReportService.obter(ctx, p.dados); }),
    'relatorio.catalogo': semBanco_(function () { return semDados_(ReportCatalog.serializar()); }),
    'relatorio.exportar': consulta_(function (ctx, p) { return ReportExport.exportar(ctx, p.dados); }),
    // Importação (as chaves de importarBloco, concluir e desfazer são derivadas do import_id pelo ImportService)
    'importacao.criar': comando_(function (ctx, p) { return ImportService.criar(ctx, p); }),
    'importacao.validarBloco': comando_(function (ctx, p) { return ImportService.validarBloco(ctx, p); }),
    'importacao.importarBloco': comando_(function (ctx, p) { return ImportService.importarBloco(ctx, p); }, true),
    'importacao.concluir': comando_(function (ctx, p) { return ImportService.concluir(ctx, p); }, true),
    'importacao.desfazer': comando_(function (ctx, p) { return ImportService.desfazer(ctx, p); }, true),
    'importacao.obter': consulta_(function (ctx, p) { return ImportService.obter(ctx, p.dados); }),
    'importacao.previa': consulta_(function (ctx, p) { return ImportService.previaArquivo(ctx, p.dados); }),
    'importacao.linhas': consulta_(function (ctx, p) { return UnitOfWork.read(ctx, ImportService.consultaLinhas(p.dados)); }),
    'importacao.relatorio': consulta_(function (ctx, p) { return UnitOfWork.read(ctx, ImportService.consultaRelatorio(p.dados)); }),
    'importacao.listar': consulta_(function (ctx) { return UnitOfWork.read(ctx, ImportService.consultaListar()); }),
    'importacao.modelo': consulta_(function (ctx, p) { return semDados_(ImportService.modelo((p.dados || {}).tipo)); }),
    'importacao.reconciliacao': consulta_(function (ctx) { return UnitOfWork.read(ctx, ImportService.consultaReconciliacao()); }),
    // Anexos e auditoria
    'anexo.adicionar': comando_(function (ctx, p) { return FileService.adicionarAnexo(ctx, p); }),
    'anexo.remover': comando_(function (ctx, p) { return FileService.removerAnexo(ctx, p); }),
    'anexo.obter': consulta_(function (ctx, p) { return FileService.obterAnexo(ctx, p.dados); }),
    'auditoria.listar': consulta_(function (ctx, p) { return AuditService.listarAuditoria(ctx, p.dados); }),
    // Rascunho no servidor (seção 17, SP-06): propriedades do usuário, fora da planilha.
    'rascunho.salvar': rascunho_('salvar'),
    'rascunho.obter': rascunho_('obter'),
    'rascunho.remover': rascunho_('remover'),
  };

  /** Tabela das rotas para conferência: {rota: {tipo, fase, modulo, exigeChave}}. */
  function rotas() {
    var out = {};
    Object.keys(ROTAS).forEach(function (r) {
      var d = ROTAS[r];
      out[r] = { tipo: d.tipo, fase: d.fase, modulo: d.modulo || null, exigeChave: d.chave };
    });
    return out;
  }

  // ------------------------------------------------------------------ guarda de dono ----
  /**
   * Defesa em profundidade (o Web App já é "executar como eu, acesso só meu"; 01, seção 4.2). Devolve o e-mail de
   * quem executa (minúsculas). o: {props (retrato já lido), evento (objeto do gatilho)}. Erro: DENIED.
   *  - gatilho: `evento.triggerUid` precisa ser de um gatilho instalado do projeto → usuário = dono;
   *  - e-mail ativo igual ao dono (OWNER_EMAIL; na falta, o usuário efetivo, que é quem implantou) → passa;
   *  - e-mail ativo vazio → só com ALLOW_EMPTY_ACTIVE_USER = true (contingência ligada à mão), e o usuário é o dono.
   * VISITANTES posta sem MODO = VISITANTE (o projeto do visitante com MODO esquecida ou com o nome errado) → DENIED para todos, antes
   * de tudo: lá o efetivo é quem abre a página e a queda nele faria de qualquer conta o dono (CONTRATOS 88.13, achado 1).
   */
  function assertOwner(opcoes) {
    var o = opcoes || {};
    var props = o.props || Database.props().ler();
    if (modo(props) === MODO_VISITANTE) return assertVisitante_(props, o.evento);
    if (String(props[PROP_VISITANTES] || '').trim() !== '') throw Validation.erro('DENIED', 'Configuração incompleta: a propriedade VISITANTES só vale no projeto do visitante, com MODO = VISITANTE. No projeto do visitante, ponha MODO = VISITANTE; no principal, apague VISITANTES.');
    var dono = String(props[PROP_DONO] || Session.getEffectiveUser().getEmail() || '').trim().toLowerCase();
    var ev = o.evento;
    if (ev && typeof ev === 'object' && !vazio_(ev.triggerUid)) {
      var uid = String(ev.triggerUid);
      var conhecido = ScriptApp.getProjectTriggers().some(function (t) { return t.getUniqueId() === uid; });
      if (!conhecido) throw Validation.erro('DENIED', 'Chamada de rotina automática não reconhecida: o gatilho não pertence a este sistema.');
      if (!dono) throw Validation.erro('DENIED', 'O dono do sistema não está registrado. Execute a configuração inicial (setup).');
      return dono;
    }
    var ativo = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
    if (!ativo) {
      if (String(props[PROP_SEM_EMAIL] || '').trim().toLowerCase() === 'true' && dono) return dono;
      throw Validation.erro('DENIED', 'Não foi possível identificar a conta Google que abriu o sistema. Abra o link num perfil do navegador só com a conta dona; se continuar, siga o guia de implantação (opção ALLOW_EMPTY_ACTIVE_USER).');
    }
    if (!dono || ativo !== dono) throw Validation.erro('DENIED', 'Acesso negado: este sistema é de uso exclusivo do dono.');
    return ativo;
  }

  // ------------------------------------------------------------------ modo visitante (CONTRATOS, seção 88) ----
  /**
   * O modo do projeto pela propriedade MODO: null (o normal: propriedade ausente ou vazia) ou 'VISITANTE' (sem diferença de
   * maiúsculas, sem espaços nas pontas). Outro valor → DENIED em tudo (falha fechada: quem pôs a propriedade quis algo diferente).
   */
  function modo(props) {
    var bruto = (props || {})[PROP_MODO];
    var m = vazio_(bruto) ? '' : String(bruto).trim().toUpperCase();
    if (m === '') return null;
    if (m === MODO_VISITANTE) return MODO_VISITANTE;
    throw Validation.erro('DENIED', 'Configuração inválida (MODO): o único valor aceito é VISITANTE, no projeto do visitante. No projeto principal, apague a propriedade.');
  }
  function ehVisitante(props) {
    return modo(props) === MODO_VISITANTE;
  }
  /**
   * A regra de acesso do modo visitante (88.6): gatilho → DENIED (sem ler gatilhos); e-mail ativo vazio → DENIED (a contingência
   * ALLOW_EMPTY_ACTIVE_USER não vale); efetivo diferente do ativo (publicado para rodar como o dono) → DENIED; passa o ativo que
   * está em VISITANTES ou é o OWNER_EMAIL. Sem a queda no usuário efetivo. Devolve o e-mail ativo (minúsculas).
   */
  function assertVisitante_(props, ev) {
    if (ev && typeof ev === 'object' && !vazio_(ev.triggerUid)) throw Validation.erro('DENIED', 'O projeto do visitante não tem rotinas automáticas.');
    var ativo = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
    if (!ativo) throw Validation.erro('DENIED', 'Não foi possível identificar a sua conta Google. Entre com a conta que o dono convidou.');
    var efetivo = String(Session.getEffectiveUser().getEmail() || '').trim().toLowerCase();
    if (efetivo !== ativo) throw Validation.erro('DENIED', 'Este projeto do visitante foi publicado para rodar como o dono. Refaça a publicação com o manifesto do visitante.');
    var convidados = String(props[PROP_VISITANTES] || '').split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(function (x) { return x !== ''; });
    var dono = String(props[PROP_DONO] || '').trim().toLowerCase();
    if (convidados.indexOf(ativo) >= 0 || (dono !== '' && ativo === dono)) return ativo;
    // Só no log de execuções do projeto do visitante (a página não mostra e-mails): o dono confere qual conta chegou (88.13, achado 5).
    console.warn('Modo visitante: acesso negado à conta ' + ativo + ' (não está em VISITANTES nem é o OWNER_EMAIL).');
    throw Validation.erro('DENIED', 'Acesso negado: esta demonstração é só para quem o dono convidou.');
  }
  /**
   * As funções do editor e os gatilhos (Code.js) chamam antes da guarda: no projeto do visitante elas não rodam (são chamáveis do
   * navegador por google.script.run). MODO inválido → DENIED também.
   */
  function assertForaDoVisitante(props) {
    if (ehVisitante(props || Database.props().ler())) throw Validation.erro('DENIED', 'Este é o projeto do visitante (somente leitura): rode esta função no projeto principal.');
  }
  /** As propriedades do projeto do visitante que precisam estar certas a cada pedido (88.5). Erro: CONFIG. */
  function conferirConfigVisitante_(props) {
    if (!vazio_(props.SPREADSHEET_ID) || !vazio_(props.TEST_SPREADSHEET_ID)) {
      throw Validation.erro('CONFIG', 'O projeto do visitante não pode apontar para a base real nem para a de teste. Apague a propriedade ' + (vazio_(props.SPREADSHEET_ID) ? 'TEST_SPREADSHEET_ID' : 'SPREADSHEET_ID') + '.');
    }
    if (vazio_(props.DEMO_SPREADSHEET_ID)) throw Validation.erro('CONFIG', 'A base de demonstração não está configurada neste projeto.');
  }

  // ------------------------------------------------------------------ contexto ----
  /**
   * Contexto de execução de um pedido: banco do ambiente (PRODUCAO = SPREADSHEET_ID; TESTE e DEMO = TEST_/DEMO_
   * SPREADSHEET_ID), forma de gravação do banco, portas reais (Maintenance.contexto) e o fuso de "hoje" = o fuso da
   * planilha-banco, que o setup e o config.salvar mantêm igual a CONFIGURACOES.fuso (a integridade confere). O fuso
   * sai da estrutura da planilha que a porta guarda (uma leitura por execução, reaproveitada pelas gravações).
   * o: {ambiente, usuario, props}. Erros: QUOTA (o Google limitou o ritmo: retentável), CONFIG (sem banco; planilha
   * apagada ou sem permissão; planilha que não respondeu), VALIDATION (ambiente).
   */
  function contexto(opcoes) {
    var o = opcoes || {};
    var ambiente = o.visitante ? 'DEMO' : vazio_(o.ambiente) ? 'PRODUCAO' : o.ambiente;
    var ctx = Maintenance.contexto(o.visitante ? { ambiente: ambiente, usuario: o.usuario, props: o.props, visitante: true } : { ambiente: ambiente, usuario: o.usuario, props: o.props });
    try {
      ctx.fuso = ctx.io.fuso();
    } catch (e) {
      if (Database.ehCota(e)) throw comoCota_(e);
      if (Validation.ehAppError(e)) throw e;
      if (o.visitante) throw configVisitante_(e);
      var sumiu = planilhaSumiu_(e);
      console.error('Api.contexto: planilha-banco inacessível (' + (sumiu ? 'apagada ou sem permissão' : 'sem resposta') + '): ' + texto_(e));
      var qual = 'a planilha-banco' + (ambiente === 'PRODUCAO' ? '' : ' da base de teste');
      var cfg = Validation.erro('CONFIG', sumiu
        ? 'Não foi possível abrir ' + qual + ': ela foi apagada, está na lixeira ou perdeu a permissão. Tire-a da lixeira do Drive ou restaure um backup pelo sistema.'
        : 'Não foi possível abrir ' + qual + ' agora: o Google não respondeu. Tente de novo em instantes; se continuar, confira no Drive se ela existe e, se foi apagada, restaure um backup pelo sistema.');
      cfg.causa = texto_(e);
      throw cfg;
    }
    ctx.session = { usuario: o.usuario, ambiente: ambiente, base_de_teste: ambiente !== 'PRODUCAO' };
    return ctx;
  }
  /**
   * A DEMO que não abriu no projeto do visitante (88.13, achado 5): a conta é a do visitante, que não restaura backup. CONFIG com a
   * causa provável e a resposta do Google na tela, para o dono diagnosticar. As causas, nesta ordem, no texto sem acentos:
   *  - o escopo que falta no manifesto (ESCOPO_DO_MANIFESTO): a recusa da Sheets API ("insufficient authentication scopes") e, desde
   *    88.15, a mensagem do Apps Script "Specified permissions are not sufficient to call X" (guia do visitante, seção 10, ponto 1);
   *  - o escopo NÃO CONCEDIDO pela conta na execução (88.14): a mensagem do próprio Apps Script, "Você não tem permissão para chamar
   *    X. Permissões necessárias: Y" ("You do not have permission to call X. Required permissions: Y"), com o nome do escopo. No
   *    consentimento granular do Google, o visitante pode deixar desmarcada a caixa das planilhas; a mensagem diz o que ELE faz. Vem
   *    antes de planilhaSumiu_, que a tomaria pela planilha não compartilhada por causa da palavra "permissão";
   *  - a planilha não compartilhada ou apagada (403/404 da Sheets API, planilhaSumiu_);
   *  - o resto: o Google sem resposta.
   */
  function configVisitante_(e) {
    var d = (e && e.details) || {};
    var bruto = String(d.message || texto_(e));
    var i = bruto.indexOf('failed with error: ');
    var resposta = (i >= 0 ? bruto.slice(i + 19) : bruto).replace(/\s+/g, ' ').trim().slice(0, 200);
    var chave = Utils.normalizarTexto(bruto + ' ' + texto_(e));
    var escopo = ESCOPO_DO_MANIFESTO.test(chave);
    var naoConcedido = !escopo && ESCOPO_NAO_CONCEDIDO.test(chave);
    console.error('Api.contexto (visitante): base de demonstração inacessível: ' + texto_(e));
    var msg = escopo
      ? 'A publicação do visitante não tem a permissão de leitura que o Google pediu. Avise o dono (guia do visitante, seção 10).'
      : naoConcedido
        ? MSG_FALTA_AUTORIZAR
        : planilhaSumiu_(e)
        ? 'Não foi possível abrir a base de demonstração com a sua conta: ela não está compartilhada com você (como Leitor), perdeu a permissão ou foi apagada. Avise o dono.'
        : 'Não foi possível abrir a base de demonstração agora: o Google não respondeu. Tente de novo em instantes; se continuar, avise o dono.';
    var cfg = Validation.erro('CONFIG', msg + ' (Resposta do Google: ' + resposta + ')');
    cfg.causa = texto_(e);
    return cfg;
  }
  /** A planilha não existe mais para o dono: 404 (apagada), 403 (sem permissão) ou a mensagem do serviço que diz isso. */
  function planilhaSumiu_(e) {
    var d = (e && e.details) || {};
    if (d.code === 404 || d.code === 403) return true;
    return /not found|não encontrad|permission|permissão|trash|lixeira|deleted|apagad/i.test(texto_(e) + ' ' + String(d.message || ''));
  }
  /** Recusa de cota do Google → QUOTA (retentável pelo cliente com a mesma chave), com a recusa original em `causa`. */
  function comoCota_(e) {
    if (Validation.ehAppError(e)) return e;
    var q = Validation.erro('QUOTA', Database.MSG_COTA);
    q.causa = texto_(e);
    return q;
  }
  /**
   * O ambiente da sessão como a tela e os arquivos o mostram: a faixa "BASE DE TESTE" das telas (09, seção 18) e, nos arquivos
   * exportados (XLSX, PDF e os CSV montados no aparelho), a marca da primeira linha e o prefixo do nome — o arquivo da base de teste
   * vai para a mesma pasta Exportações e não pode ser tomado pelo da base real (revisão da Fase 5, rodada 3, achado 5). Na base
   * real, tudo null.
   */
  function ambienteInfo(ambiente, visitante) {
    var codigo = visitante ? 'DEMO' : vazio_(ambiente) ? 'PRODUCAO' : ambiente;
    var teste = codigo !== 'PRODUCAO';
    var info = {
      codigo: codigo, base_de_teste: teste, faixa: teste ? FAIXA_TESTE : null,
      marca_arquivo: teste ? FAIXA_TESTE + ' (' + codigo + '): dados de teste, não os da fazenda.' : null,
      prefixo_arquivo: teste ? 'base-de-teste-' : null,
    };
    // Modo visitante (88.7): a faixa fixa da demonstração; a marca e o prefixo dos arquivos, os da DEMO.
    if (visitante) {
      info.visitante = true;
      info.faixa = FAIXA_VISITANTE;
    }
    return info;
  }
  var ambienteInfo_ = ambienteInfo;

  // ------------------------------------------------------------------ pedido e envelope ----
  function normalizarPedido_(b) {
    if (!b || typeof b !== 'object' || Array.isArray(b)) throw validacao_('O pedido chegou vazio ou malformado. Recarregue a página e tente de novo.');
    var rota = typeof b.rota === 'string' ? b.rota.trim() : '';
    if (!rota) throw validacao_('Pedido sem rota.', 'rota');
    var dados = b.dados === undefined || b.dados === null ? {} : b.dados;
    if (typeof dados !== 'object' || Array.isArray(dados)) throw validacao_('Os dados do pedido precisam ser um objeto.', 'dados');
    var chave = b.idempotencyKey === undefined || b.idempotencyKey === null ? '' : b.idempotencyKey;
    if (typeof chave !== 'string' || chave.length > CHAVE_MAX) throw validacao_('Chave de idempotência inválida (texto de até ' + CHAVE_MAX + ' caracteres).', 'idempotencyKey');
    var brutos = b.avisosAceitos === undefined || b.avisosAceitos === null ? [] : b.avisosAceitos;
    if (!Array.isArray(brutos)) throw validacao_('avisosAceitos precisa ser uma lista.', 'avisosAceitos');
    var avisos = [];
    brutos.forEach(function (a) {
      var codigo = typeof a === 'string' ? a : a && typeof a === 'object' ? a.codigo : null;
      if (typeof codigo !== 'string' || !/^[A-Z][A-Z0-9_]*$/.test(codigo)) throw validacao_('Aviso aceito inválido: cada item é o código do aviso ou {codigo, animal_id, justificativa}.', 'avisosAceitos');
      if (avisos.indexOf(codigo) < 0) avisos.push(codigo);
    });
    var dv = b.dataVersionEsperada;
    if (dv !== undefined && dv !== null && (typeof dv !== 'number' || !isFinite(dv) || Math.floor(dv) !== dv || dv < 0)) throw validacao_('dataVersionEsperada precisa ser um número inteiro.', 'dataVersionEsperada');
    var ambiente = vazio_(b.ambiente) ? 'PRODUCAO' : b.ambiente;
    if (AMBIENTES.indexOf(ambiente) < 0) throw validacao_('Ambiente desconhecido: use PRODUCAO, TESTE ou DEMO.', 'ambiente');
    return { rota: rota, dados: dados, idempotencyKey: chave || null, avisosAceitos: avisos, dataVersionEsperada: dv === undefined || dv === null ? null : dv, ambiente: ambiente };
  }
  /** O pedido do visitante sem o campo `ambiente` (88.1: o visitante nunca escolhe ambiente; o valor nem é conferido). */
  function semAmbiente_(b) {
    if (!b || typeof b !== 'object' || Array.isArray(b)) return b;
    var out = {};
    Object.keys(b).forEach(function (k) { if (k !== 'ambiente') out[k] = b[k]; });
    return out;
  }
  /** Cópia por JSON: nenhum Date, função ou undefined sai do servidor (P6). */
  function plano_(v) {
    return v === undefined ? null : JSON.parse(JSON.stringify(v));
  }
  /**
   * Exceção inesperada (ou INTERNAL): detalhe no log de execuções e em ERROS_LOG, nunca para o cliente — com a causa
   * original e o erro da recuperação, quando o erro os traz. QUOTA vai só para o log de execuções (aviso): gravar em
   * ERROS_LOG gastaria mais uma requisição da cota que acabou de faltar. ERROS_LOG que não pôde ser gravado também vai
   * para o log, com o motivo (o lock ocupado ou a falha da gravação).
   */
  function registrarFalha_(ctx, rota, e, erro) {
    var onde = 'api ' + (rota || '?');
    if (Validation.ehAppError(e) && e.code === 'QUOTA') {
      console.warn(onde + ': o Google limitou o ritmo (QUOTA)' + extrasDoErro_(e));
      return;
    }
    if (Validation.ehAppError(e) && e.code !== 'INTERNAL') return;
    var detalhe = texto_(e) + extrasDoErro_(e);
    console.error(onde + ': ' + detalhe + (e && e.stack ? '\n' + String(e.stack).split('\n').slice(0, 6).join('\n') : ''));
    if (!ctx) return;
    try {
      UnitOfWork.anotarErro(ctx, { contexto: 'api:' + (rota || '?'), codigo: 'API_' + erro.code, mensagem: detalhe, erro: e });
      var d = UnitOfWork.descarregarErros(ctx);
      if (d && d.descartados) console.error(onde + ': ' + d.descartados + ' registro(s) não foram gravados em ERROS_LOG (motivo: ' + d.motivo + ').');
    } catch (falha) {
      console.error(onde + ': não foi possível gravar em ERROS_LOG: ' + texto_(falha));
    }
  }
  /** " [causa: ...; recuperação: ...]" quando o erro traz a falha original e a da recuperação; senão, vazio. */
  function extrasDoErro_(e) {
    var partes = [];
    if (e && e.causa !== undefined && e.causa !== null && e.causa !== '') partes.push('causa: ' + texto_(e.causa));
    if (e && e.recuperacao !== undefined && e.recuperacao !== null && e.recuperacao !== '') partes.push('recuperação: ' + texto_(e.recuperacao));
    return partes.length ? ' [' + partes.join('; ') + ']' : '';
  }
  function versaoDe_(ctx) {
    try {
      return UnitOfWork.versao(ctx);
    } catch (e) {
      console.error('api: versão dos dados ilegível: ' + texto_(e));
      return null;
    }
  }

  /**
   * Trata um pedido de `google.script.run.api(...)`. `guarda` = {usuario} já conferido pelo Code.js (ou {erro}: o
   * DENIED vira envelope); sem guarda, confere aqui. Nunca lança: devolve o envelope.
   */
  function tratar(pedidoBruto, guarda) {
    var meta = { dataVersion: null, appVersion: APP_VERSION, serverTime: null };
    var ctx = null;
    var rota = null;
    var env;
    try {
      if (guarda && guarda.erro) throw guarda.erro;
      var props = Database.props().ler();
      var usuario = guarda && guarda.usuario ? guarda.usuario : assertOwner({ props: props });
      var visitante = ehVisitante(props);
      var p = normalizarPedido_(visitante ? semAmbiente_(pedidoBruto) : pedidoBruto);
      rota = p.rota;
      // Modo visitante (88.2): a lista branca antes de abrir a planilha; rota desconhecida também é DENIED (sem NOT_FOUND).
      if (visitante) {
        if (ROTAS_VISITANTE.indexOf(p.rota) < 0) throw Validation.erro('DENIED', MSG_SO_LEITURA);
        if (p.rota === 'sistema.tela' && TELAS_VISITANTE.indexOf(p.dados.nome) < 0) throw Validation.erro('DENIED', MSG_SO_LEITURA);
        conferirConfigVisitante_(props);
        p.ambiente = 'DEMO';
      }
      var def = Object.prototype.hasOwnProperty.call(ROTAS, p.rota) ? ROTAS[p.rota] : null;
      if (!def) throw Validation.erro('NOT_FOUND', 'Função desconhecida: "' + p.rota + '". Recarregue a página; se continuar, a versão do app pode estar desatualizada.');
      if (def.chave && vazio_(p.idempotencyKey)) throw validacao_('Pedido de gravação sem chave de idempotência. Recarregue o formulário e tente de novo.', 'idempotencyKey');
      var pedido = { idempotencyKey: p.idempotencyKey, dados: p.dados, avisosAceitos: p.avisosAceitos, dataVersionEsperada: p.dataVersionEsperada };
      var info = { usuario: usuario, ambiente: p.ambiente, props: props };
      if (visitante) info.visitante = true;
      if (def.tipo !== 'RASCUNHO' && !def.semBanco) ctx = contexto(visitante ? { ambiente: p.ambiente, usuario: usuario, props: props, visitante: true } : { ambiente: p.ambiente, usuario: usuario, props: props });
      var r = def.executar(ctx, pedido, info) || {};
      meta.dataVersion = typeof r.dataVersion === 'number' ? r.dataVersion : ctx ? versaoDe_(ctx) : null;
      if (def.tipo === 'COMANDO') {
        meta.duplicado = r.duplicado === true;
        meta.opId = r.opId || null;
        if (r.semAlteracao) meta.semAlteracao = true;
        if (r.recuperada) meta.recuperada = true;
      }
      env = { ok: true, data: r.dados === undefined ? null : r.dados, meta: meta };
    } catch (e0) {
      // Recusa de cota que chegou crua (fora da porta Cota) também é QUOTA, não INTERNAL.
      var e = Database.recusaDeCota(e0) ? comoCota_(e0) : e0;
      var erro = Validation.serializarErro(e);
      registrarFalha_(ctx, rota, e, erro);
      if (ctx) meta.dataVersion = versaoDe_(ctx);
      env = { ok: false, error: erro, meta: meta };
    }
    meta.serverTime = Database.clock().agora();
    try {
      return plano_(env);
    } catch (e) {
      console.error('api ' + (rota || '?') + ': resposta não serializável: ' + texto_(e));
      return { ok: false, error: Validation.serializarErro(e), meta: { dataVersion: meta.dataVersion, appVersion: APP_VERSION, serverTime: meta.serverTime } };
    }
  }

  // ------------------------------------------------------------------ rotas com lógica própria ----
  /** `dashboard.obter`: com `com_alertas: true`, o painel e a lista dos alertas na mesma leitura (o Início, sem reler as abas). */
  function painelComAlertas_(ctx, dados) {
    var d = dados || {};
    if (d.com_alertas !== undefined && typeof d.com_alertas !== 'boolean') throw validacao_('"com_alertas" é sim ou não.', 'com_alertas');
    if (d.com_alertas !== true) {
      if (d.com_alertas === undefined) return DashboardService.consultar(ctx, d);
      var sem = {};
      Object.keys(d).forEach(function (k) { if (k !== 'com_alertas') sem[k] = d[k]; });
      return DashboardService.consultar(ctx, sem);
    }
    return UnitOfWork.read(ctx, AlertService.consultaComPainel(d, Maintenance.estado(ctx).alertas_estado));
  }
  /**
   * `sistema.bootstrap` (desenho-base, seção 8): com `dados.dataVersion` igual à versão atual e sem gravação em
   * curso, devolve só {atual: true} (o cache do cliente vale). Senão, numa leitura validada: configurações, listas,
   * categorias (com a cobertura), parceiros, propriedades, pastos (cartões de hoje, inclusive inativos), animais
   * ATIVOS + EXTERNOS em colunas, alertas; mais catálogo de eventos, módulos ativos, ambiente e estado do sistema.
   */
  function bootstrap_(ctx, p, info) {
    var d = p.dados;
    var props = ctx.props.ler();
    var versao = parseInt(props[UnitOfWork.chaveVersao(ctx.banco)], 10) || 0;
    var marcador = props[UnitOfWork.chaveMarcador(ctx.banco)];
    var ambiente = ambienteInfo_(info.ambiente, info.visitante);
    // Modo visitante (88.3 f): sem o atalho — a versão da DEMO mora nas propriedades do principal; o bootstrap é sempre o completo.
    if (!info.visitante && typeof d.dataVersion === 'number' && d.dataVersion === versao && vazio_(marcador)) {
      return { dados: { atual: true, dataVersion: versao, appVersion: APP_VERSION, ambiente: ambiente }, dataVersion: versao };
    }
    var estado = Maintenance.estado(ctx);
    var partes = {
      pastos: PastureService.consultaListar({ incluir_inativos: true }),
      animais: AnimalService.consultaCargaInicial(),
      alertas: AlertService.consulta(estado.alertas_estado, {}),
    };
    var reads = Config.LEITURAS_CADASTROS.concat(['PROPRIEDADES', 'ESTACOES_MONTA'], HealthService.LEITURAS_CADASTRO);
    var cru = false;
    Object.keys(partes).forEach(function (k) {
      reads = reads.concat(partes[k].reads || []);
      cru = cru || !!partes[k].acessoCru;
    });
    var r = UnitOfWork.read(ctx, {
      rota: 'sistema.bootstrap', reads: Utils.unicos(reads), acessoCru: cru,
      tratador: function (tx) {
        var out = { atual: false };
        var c = Config.cadastros(tx.repo);
        Object.keys(c).forEach(function (k) { out[k] = c[k]; });
        // Produtos (com o saldo) e protocolos sanitários: os cadastros da sanidade que alimentam os formulários (08, seção 16).
        var h = HealthService.cadastros(tx.repo);
        out.produtos = h.produtos;
        out.protocolos = h.protocolos;
        // Estações de monta: o formulário de reprodução sugere a estação da data (03a, seção 4.10).
        out.estacoes = ReproductionService.cadastros(tx.repo).estacoes;
        out.propriedades = Utils.ordenarPor(tx.repo.vigentes('PROPRIEDADES'), ['nome', 'property_id']).map(Utils.clonar);
        Object.keys(partes).forEach(function (k) { out[k] = partes[k].tratador(tx); });
        return out;
      },
    });
    var dados = r.dados;
    var catalogo = EventCatalog.serializar();
    dados.catalogo = catalogo;
    dados.modulos = catalogo.modulos;
    dados.dataVersion = r.dataVersion;
    dados.appVersion = APP_VERSION;
    dados.ambiente = ambiente;
    dados.usuario = info.usuario;
    dados.sistema = { primitiva: estado.primitiva, ultimo_backup: estado.ultimo_backup, integridade: estado.integridade, gatilhos: estado.gatilhos.length };
    if (info.visitante) dados.visitante = { somente_leitura: true, rotas: ROTAS_VISITANTE.slice() };
    return { dados: dados, dataVersion: r.dataVersion };
  }
  /**
   * `sistema.diagnostico` (tela de sistema): o que se confere sem planilha temporária nem dado sensível — sessão
   * (SP-04, `diagnosticoSessao`), forma de gravação, gatilhos esperados × instalados, fuso do script × da planilha,
   * versão dos dados e marcador de gravação em curso. O roteiro completo (SP-01 a SP-10) é o `runDiagnostics` do editor.
   */
  function diagnosticoSistema_(ctx) {
    var props = ctx.props.ler();
    var instalados = ScriptApp.getProjectTriggers().map(function (t) { return t.getHandlerFunction(); });
    var esperados = Maintenance.GATILHOS.map(function (g) { return g.funcao; });
    var fusoPlanilha = null;
    try {
      fusoPlanilha = ctx.io.fuso();
    } catch (e) {
      console.error('diagnóstico: fuso da planilha ilegível: ' + texto_(e));
    }
    return {
      sessao: diagnosticoSessao(), primitiva: Maintenance.primitivaDoBanco(props, ctx.banco),
      gatilhos: { esperados: esperados, instalados: instalados, faltando: esperados.filter(function (f) { return instalados.indexOf(f) < 0; }) },
      fuso: { script: Session.getScriptTimeZone(), planilha: fusoPlanilha },
      data_version: parseInt(props[UnitOfWork.chaveVersao(ctx.banco)], 10) || 0, gravacao_em_curso: !vazio_(props[UnitOfWork.chaveMarcador(ctx.banco)]),
      app_version: APP_VERSION, editor: 'runDiagnostics',
    };
  }
  /** `config.salvar` + o fuso da planilha-banco acompanhando CONFIGURACOES.fuso (o "hoje" do servidor vem dele). */
  function salvarConfig_(ctx, p) {
    var r = Config.salvar(ctx, p);
    var chaves = r.dados && r.dados.chaves ? r.dados.chaves : [];
    if (chaves.indexOf('fuso') >= 0 && !r.duplicado) {
      var novo = Config.normalizar('fuso', p.dados.valores.fuso).texto;
      ctx.io.definirPropriedades({ fuso: novo, locale: 'pt_BR' });
      ctx.io.flush();
    }
    return r;
  }

  // ------------------------------------------------------------------ rascunho no servidor ----
  function bytesUtf8_(s) {
    var n = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c < 0x80) n += 1;
      else if (c < 0x800) n += 2;
      else if (c >= 0xd800 && c <= 0xdbff) { n += 4; i++; }
      else n += 3;
    }
    return n;
  }
  /** O texto em partes de até `max` bytes em UTF-8 (sem partir um caractere). */
  function partesUtf8_(texto, max) {
    var out = [];
    var ini = 0;
    var n = 0;
    for (var i = 0; i < texto.length; i++) {
      var c = texto.charCodeAt(i);
      var par = c >= 0xd800 && c <= 0xdbff;
      var b = c < 0x80 ? 1 : c < 0x800 ? 2 : par ? 4 : 3;
      if (n + b > max && i > ini) { out.push(texto.slice(ini, i)); ini = i; n = 0; }
      n += b;
      if (par) i++;
    }
    out.push(texto.slice(ini));
    return out;
  }
  /** Chave da parte p (1, 2, …) de um rascunho guardado em partes. */
  function parteRascunho_(k, p) { return k + '#' + p; }
  /**
   * A versão do rascunho guardado em `k` (o número que o aparelho mandou ao guardar ou remover; o removido fica como marca com a
   * versão), ou null (nada guardado, ou guardado sem versão).
   */
  function versaoGuardada_(store, k) {
    var t = store.getProperty(k);
    if (t === null) return null;
    try {
      var o = JSON.parse(t);
      return typeof o.versao === 'number' && isFinite(o.versao) ? o.versao : null;
    } catch (e) {
      return null;
    }
  }
  /** A resposta do rascunho com a versão guardada, quando há (o rascunho guardado sem versão responde como antes). */
  function comVersao_(dados, o) {
    if (o && typeof o.versao === 'number') dados.versao = o.versao;
    return dados;
  }
  /** Apaga o rascunho e as partes dele (as de uma gravação anterior maior também). */
  function apagarRascunho_(store, k, todos) {
    store.deleteProperty(k);
    Object.keys(todos || store.getProperties()).forEach(function (chave) { if (chave.indexOf(k + '#') === 0) store.deleteProperty(chave); });
  }
  /**
   * Rascunho de formulário guardado no servidor quando o `localStorage` do iframe não serve (seção 17, SP-06):
   * propriedades do USUÁRIO (fora da planilha e do journal; não mudam a versão dos dados), chave
   * `RASCUNHO:<ambiente>:<chave>`; acima de um valor das propriedades, o texto vai em partes (`<chave>#1`, `#2`…) e a
   * chave guarda só quantas são. dados: {chave (letras, números, . _ : -; até 100), conteudo (salvar), versao (salvar e
   * remover: o número crescente que o aparelho dá a cada envio)}. A versão mais nova vence, não o pedido que chega por último:
   * o pedido atrasado com versão igual ou menor que a guardada não muda nada ({obsoleto: true}); o removido fica como marca
   * com a versão, para o salvar atrasado não o ressuscitar (CONTRATOS, seção 53).
   * salvar → {chave, salvo_em, bytes, partes} | {chave, obsoleto, versao}; obter → {chave, existe, conteudo, salvo_em,
   * versao (quando guardada)}; remover → {chave, removido} | {chave, removido: false, obsoleto}.
   * Erros VALIDATION: chave inválida, sem conteúdo, acima de 96 KB, mais de 40 rascunhos guardados, rascunhos juntos
   * acima de 400 KB.
   */
  function rascunho(acao, dados, info) {
    var d = dados || {};
    if (typeof d.chave !== 'string' || !/^[A-Za-z0-9._:-]{1,100}$/.test(d.chave)) throw validacao_('Identificação do rascunho inválida.', 'chave');
    var ambiente = info && info.ambiente ? info.ambiente : 'PRODUCAO';
    var k = RASCUNHO.prefixo + ambiente + ':' + d.chave;
    var store = PropertiesService.getUserProperties();
    var versao = typeof d.versao === 'number' && isFinite(d.versao) ? d.versao : null;
    if (acao === 'obter') {
      var t = store.getProperty(k);
      if (t === null) return { dados: { chave: d.chave, existe: false, conteudo: null, salvo_em: null } };
      var o;
      try {
        o = JSON.parse(t);
        if (o.removido === true) return { dados: comVersao_({ chave: d.chave, existe: false, conteudo: null, salvo_em: null }, o) };
        if (typeof o.partes === 'number') {
          var juntas = '';
          for (var p = 1; p <= o.partes; p++) {
            var parte = store.getProperty(parteRascunho_(k, p));
            if (parte === null) throw new Error('parte ' + p + ' ausente');
            juntas += parte;
          }
          o = JSON.parse(juntas);
        }
      } catch (e) {
        throw Validation.erro('INTERNAL', 'O rascunho guardado está ilegível. Descarte-o e preencha o formulário de novo.');
      }
      return { dados: comVersao_({ chave: d.chave, existe: true, conteudo: o.conteudo, salvo_em: o.salvo_em }, o) };
    }
    var guardada = versaoGuardada_(store, k);
    if (versao !== null && guardada !== null && versao <= guardada) return { dados: acao === 'remover' ? { chave: d.chave, removido: false, obsoleto: true } : { chave: d.chave, obsoleto: true, versao: guardada } };
    if (acao === 'remover') {
      var antes = store.getProperty(k);
      var existia = antes !== null;
      try { existia = existia && JSON.parse(antes).removido !== true; } catch (e) { existia = antes !== null; }
      apagarRascunho_(store, k);
      if (versao !== null) store.setProperty(k, JSON.stringify({ removido: true, salvo_em: Database.clock().agora(), versao: versao }));
      return { dados: { chave: d.chave, removido: existia } };
    }
    if (acao !== 'salvar') throw Validation.erro('INTERNAL', 'Ação de rascunho desconhecida: ' + acao + '.');
    if (d.conteudo === undefined || d.conteudo === null) throw validacao_('Não há nada para guardar no rascunho.', 'conteudo');
    var agora = Database.clock().agora();
    var texto = JSON.stringify(versao !== null ? { conteudo: d.conteudo, salvo_em: agora, versao: versao } : { conteudo: d.conteudo, salvo_em: agora });
    var bytes = bytesUtf8_(texto);
    if (bytes > RASCUNHO.maxBytes) throw validacao_('O rascunho ficou grande demais para guardar no servidor (' + Math.ceil(bytes / 1024) + ' KB; o limite é ' + Math.floor(RASCUNHO.maxBytes / 1000) + ' KB). Grave o lançamento em partes menores.', 'conteudo');
    var todos = store.getProperties();
    var limite = Date.parse(agora) - RASCUNHO.validadeDias * DIA_MS;
    var restantes = 0;
    var ocupado = 0;
    Object.keys(todos).forEach(function (chave) {
      if (chave.indexOf(RASCUNHO.prefixo) !== 0 || chave === k || chave.indexOf(k + '#') === 0 || chave.indexOf('#') >= 0) return;
      var salvo = null;
      var marca = false;
      try {
        var lido = JSON.parse(todos[chave]);
        salvo = Date.parse(lido.salvo_em);
        marca = lido.removido === true;
      } catch (e) {
        console.error('rascunho ilegível descartado (' + chave + '): ' + texto_(e));
      }
      if (!isFinite(salvo) || salvo < limite) { apagarRascunho_(store, chave, todos); return; }
      // A marca do removido (só a versão) não é rascunho: não conta no limite.
      if (marca) return;
      restantes += 1;
      ocupado += bytesUtf8_(todos[chave]);
      Object.keys(todos).forEach(function (x) { if (x.indexOf(chave + '#') === 0) ocupado += bytesUtf8_(todos[x]); });
    });
    if (restantes >= RASCUNHO.max) throw validacao_('Há rascunhos demais guardados no servidor (' + RASCUNHO.max + '). Conclua ou descarte alguns formulários abertos.', 'chave');
    if (ocupado + bytes > RASCUNHO.totalBytes) throw validacao_('Os rascunhos guardados no servidor já ocupam o espaço que ele tem (' + Math.ceil(ocupado / 1024) + ' KB). Conclua ou descarte alguns formulários abertos.', 'conteudo');
    var partes = bytes > RASCUNHO.parteBytes ? partesUtf8_(texto, RASCUNHO.parteBytes) : null;
    apagarRascunho_(store, k, todos);
    if (!partes) store.setProperty(k, texto);
    else {
      partes.forEach(function (x, i) { store.setProperty(parteRascunho_(k, i + 1), x); });
      store.setProperty(k, JSON.stringify(versao !== null ? { partes: partes.length, salvo_em: agora, versao: versao } : { partes: partes.length, salvo_em: agora }));
    }
    return { dados: { chave: d.chave, salvo_em: agora, bytes: bytes, partes: partes ? partes.length : 1 } };
  }

  // ------------------------------------------------------------------ páginas ----
  function escaparHtml_(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function paginaAviso_(titulo, texto) {
    var html = '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>body{font:16px/1.5 system-ui,sans-serif;margin:24px;color:#1b1b1b;background:#fff}h1{font-size:22px}</style></head>' +
      '<body><main><h1>' + escaparHtml_(titulo) + '</h1><p>' + escaparHtml_(texto) + '</p></main></body></html>';
    return HtmlService.createHtmlOutput(html).setTitle(TITULO).addMetaTag('viewport', VIEWPORT);
  }
  /**
   * doGet: a SPA (`Index.html`, template com includes) com título e viewport; `?pagina=concorrencia` serve a página
   * do teste de concorrência real (CT-10, passo 6), que só fala com a base de TESTE.
   */
  function pagina(evento, propsLidas) {
    var params = (evento && evento.parameter) || {};
    var props = propsLidas || Database.props().ler();
    if (ehVisitante(props)) return paginaVisitante_(params, props);
    if (params.pagina === 'concorrencia') {
      return HtmlService.createHtmlOutput(TestRunner.paginaConcorrencia()).setTitle(TITULO + ' — teste de concorrência').addMetaTag('viewport', VIEWPORT);
    }
    var ambiente = vazio_(params.ambiente) ? 'PRODUCAO' : String(params.ambiente).toUpperCase();
    if (AMBIENTES.indexOf(ambiente) < 0) {
      return paginaAviso_('Endereço do app inválido', 'O ambiente "' + String(params.ambiente) + '" não existe. Abra o endereço do app sem parâmetros, ou com ?ambiente=DEMO para a base de demonstração.');
    }
    var t;
    try {
      t = HtmlService.createTemplateFromFile(PAGINA);
    } catch (e) {
      console.error('doGet: ' + texto_(e));
      return paginaAviso_('A interface ainda não foi instalada', 'Os arquivos de tela (.html) não estão no projeto do Apps Script. Envie o projeto de novo (npm run gas:push) e recarregue esta página.');
    }
    t.appVersion = APP_VERSION;
    t.ambiente = ambiente;
    t.urlApp = urlDoApp_(ambiente);
    t.attrVisitante = '';
    return t.evaluate().setTitle(TITULO).addMetaTag('viewport', VIEWPORT);
  }
  /**
   * A página do modo visitante (88.7): sempre a base de demonstração (qualquer ?ambiente= é ignorado), com `data-visitante="1"` no
   * template (a tela some com os controles de gravação já no primeiro desenho); a página do teste de concorrência não existe aqui.
   * Antes do template, a consulta da autorização (88.14), a não ser que o dono a tenha desligado (CONSULTA_AUTORIZACAO, 88.15).
   */
  function paginaVisitante_(params, props) {
    if (params.pagina === 'concorrencia') return paginaAviso_('Página indisponível na demonstração', 'Esta página só existe no sistema do dono.');
    var pendente = consultaDesligada_(props) ? null : autorizacaoPendente_();
    if (pendente) return paginaPermissao_(pendente.url);
    var t;
    try {
      t = HtmlService.createTemplateFromFile(PAGINA);
    } catch (e) {
      console.error('doGet: ' + texto_(e));
      return paginaAviso_('A interface ainda não foi instalada', 'Os arquivos de tela (.html) não estão no projeto do Apps Script do visitante. Envie o projeto de novo (npm run gas:push:visitante) e recarregue esta página.');
    }
    t.appVersion = APP_VERSION;
    t.ambiente = 'DEMO';
    t.urlApp = urlDoApp_('PRODUCAO');
    t.attrVisitante = ' data-visitante="1"';
    return t.evaluate().setTitle(TITULO).addMetaTag('viewport', VIEWPORT);
  }
  /**
   * Modo visitante (88.14): a conta autorizou todos os escopos do manifesto? No consentimento granular do Google, quem abre o app pode
   * deixar desmarcada a caixa das planilhas; o app abriria e a primeira leitura falharia ("Você não tem permissão para chamar…"). Com
   * a autorização pendente (REQUIRED), devolve {url} (o endereço de autorização do Google, só https; senão ''); senão null. Qualquer
   * falha da consulta (o método ausente, um escopo que ela exija) → null e o fluxo normal: o erro de configVisitante_ cobre o resto.
   * Sem ScriptApp.requireAllScopes: ele encerra a execução com uma exceção especial, que um try/catch engoliria.
   */
  function autorizacaoPendente_() {
    try {
      var info = ScriptApp.getAuthorizationInfo(ScriptApp.AuthMode.FULL);
      var status = info.getAuthorizationStatus();
      var exigida = ScriptApp.AuthorizationStatus.REQUIRED;
      if (status !== exigida && String(status) !== String(exigida)) return null;
      var url = '';
      try {
        url = String(info.getAuthorizationUrl() || '');
      } catch (e2) {
        url = '';
      }
      console.warn('Modo visitante: a conta ainda não autorizou todos os escopos do manifesto; página "Falta uma permissão". Se a conta já ' +
        'marcou todas as caixas e a página continua, ponha ' + PROP_CONSULTA_AUTORIZACAO + ' = ' + CONSULTA_DESLIGADA +
        ' nas propriedades do script do visitante (guia do visitante, seção 11).');
      return { url: /^https:\/\/[^\s"'<>]+$/.test(url) ? url : '' };
    } catch (e) {
      console.warn('doGet (visitante): ScriptApp.getAuthorizationInfo indisponível, segue o fluxo normal: ' + texto_(e));
      return null;
    }
  }
  /**
   * A consulta da autorização desligada pelo dono (88.15, achado 1): CONSULTA_AUTORIZACAO = DESLIGADA (sem diferença de maiúsculas,
   * sem espaços nas pontas). Ausente ou vazia → false. Outro valor → false, e o log de execuções diz o valor aceito: a página
   * continua, que é o comportamento de quem não pôs nada.
   */
  function consultaDesligada_(props) {
    var bruto = (props || {})[PROP_CONSULTA_AUTORIZACAO];
    var v = vazio_(bruto) ? '' : String(bruto).trim().toUpperCase();
    if (v === '') return false;
    if (v === CONSULTA_DESLIGADA) return true;
    console.warn('Modo visitante: ' + PROP_CONSULTA_AUTORIZACAO + ' com o valor "' + String(bruto).trim() + '" não desliga a consulta da autorização: o único valor aceito é ' + CONSULTA_DESLIGADA + '.');
    return false;
  }
  /**
   * A página "Falta uma permissão" do modo visitante (88.14): o botão abre a autorização do Google na janela de cima (target _top: o
   * quadro do HtmlService não a navega por script), o texto diz qual caixa marcar, e o caminho alternativo (remover o acesso em
   * myaccount.google.com/connections e abrir o link de novo) serve quando o botão não vem ou não funciona. O endereço de myaccount vai
   * como texto, não como link: o código não cita host fora da lista do manifesto (tests/static.test.js). Se a página continuar depois
   * de marcar a caixa, o visitante avisa o dono (88.15, achado 1), que tem a saída de CONSULTA_AUTORIZACAO.
   */
  function paginaPermissao_(url) {
    var marcar = 'na tela de permissões do Google, marque a caixa <strong>"' + escaparHtml_(CAIXA_PLANILHAS) + '"</strong> (ou <strong>"Selecionar tudo"</strong>) e confirme';
    var remover = 'numa aba anônima, entre no endereço <strong>myaccount.google.com/connections</strong> com a conta convidada, remova o acesso do "' + escaparHtml_(NOME_APP_VISITANTE) + '" e abra o link do app de novo na mesma aba';
    var html = '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>body{font:16px/1.5 system-ui,sans-serif;margin:24px;color:#1b1b1b;background:#fff}h1{font-size:22px}' +
      '.botao{display:inline-block;min-height:44px;box-sizing:border-box;padding:10px 20px;border-radius:8px;background:#1f5f30;color:#fff;font-weight:600;text-decoration:none}' +
      '.botao:focus{outline:3px solid #0a4fc4;outline-offset:2px}</style></head><body><main>' +
      '<h1>Falta uma permissão</h1>' +
      '<p>Para mostrar a base de demonstração, o app precisa ler as planilhas, e essa permissão ainda não foi dada.</p>' +
      (url
        ? '<p>Toque no botão abaixo e, ' + marcar + '. Depois, abra o link do app de novo.</p>' +
          '<p><a class="botao" href="' + escaparHtml_(url) + '" target="_top">Autorizar a leitura das planilhas</a></p>' +
          '<p>Se o botão não funcionar: ' + remover + '; na tela de permissões, marque a mesma caixa.</p>'
        : '<p>Para dar a permissão: ' + remover + '; ' + marcar + '.</p>') +
      '<p>Se a página continuar aparecendo depois de marcar a caixa, avise o dono.</p>' +
      '<p>O app só lê a planilha que o dono compartilhou com você e não grava nada.</p>' +
      '</main></body></html>';
    return HtmlService.createHtmlOutput(html).setTitle(TITULO).addMetaTag('viewport', VIEWPORT);
  }
  /**
   * Endereço do app para o "Recarregar" e o "Entrar de novo" da página (link com target=_top: o iframe do HtmlService
   * não recarrega a janela de cima por script). Sem implantação publicada, `getUrl` falha ou vem vazio: a página usa
   * então o recarregamento do próprio quadro, e a causa fica no log.
   */
  function urlDoApp_(ambiente) {
    var url = '';
    try {
      url = ScriptApp.getService().getUrl() || '';
    } catch (e) {
      console.error('doGet: endereço do app indisponível: ' + texto_(e));
      return '';
    }
    return url && ambiente !== 'PRODUCAO' ? url + '?ambiente=' + ambiente : url;
  }
  function paginaNegada(erro) {
    return paginaAviso_('Acesso negado', erro && erro.code === 'DENIED' ? erro.message : 'Não foi possível conferir o acesso. Tente de novo.');
  }
  /**
   * Conteúdo de um arquivo HTML da lista branca, para `<?!= include_('Styles') ?>` nos templates, como vai ao
   * aparelho: compactado (`compactar`), para a página caber no orçamento de ~450 KB (01, seção 6.2).
   */
  function incluir(nome) {
    var n = String(nome);
    if (INCLUDES.indexOf(n) < 0) throw validacao_('Arquivo de tela não permitido: ' + n + '.', 'nome');
    return compactar(HtmlService.createHtmlOutputFromFile(n).getContent());
  }
  /**
   * Rota `sistema.tela` (01, seção 6.2; risco R-31): o arquivo de uma tela carregada sob demanda, compactado como o doGet
   * entrega os includes (`incluir`). dados: {nome} (o arquivo, como o EventCatalog o declara em `tela`). Não abre a
   * planilha-banco: a guarda de dono do `tratar` já passou e o arquivo é do projeto. → {nome, modulo, conteudo, bytes}.
   * Erros: VALIDATION (nome que não é de tela sob demanda), NOT_FOUND (módulo ainda não entregue, com a fase; arquivo que
   * não está no projeto do Apps Script).
   */
  function tela(dados) {
    var nome = dados && typeof dados.nome === 'string' ? dados.nome : '';
    if (!Object.prototype.hasOwnProperty.call(TELAS_SOB_DEMANDA, nome)) throw validacao_('Tela desconhecida para esta versão do app. Recarregue a página; se continuar, a versão do app pode estar desatualizada.', 'nome');
    var id = TELAS_SOB_DEMANDA[nome];
    var m = EventCatalog.modulosAtivos().filter(function (x) { return x.id === id && x.tela === nome && x.sob_demanda === true; })[0];
    if (!m) {
      var d = EventCatalog.modulo(id);
      throw Validation.erro('NOT_FOUND', 'Esta tela faz parte do módulo ' + d.rotulo + ', que chega na fase ' + d.fase + ' e ainda não foi entregue.');
    }
    var conteudo;
    try {
      conteudo = incluir(nome);
    } catch (e) {
      if (Validation.ehAppError(e)) throw e;
      console.error('sistema.tela ' + nome + ': ' + texto_(e));
      throw Validation.erro('NOT_FOUND', 'A tela de ' + m.rotulo + ' não está no projeto do Apps Script. Envie o projeto de novo (npm run gas:push) e recarregue a página.');
    }
    return { nome: nome, modulo: m.id, conteudo: conteudo, bytes: bytesUtf8_(conteudo) };
  }
  /**
   * Tira de um include (`<script>` ou `<style>`) o que só serve a quem lê o código: o recuo do começo das linhas, as
   * linhas vazias e as linhas que são só comentário (`// ...` e blocos que começam e terminam numa linha `/* ... *\/`).
   * Comentário no fim de uma linha de código fica (a linha não muda). Seguro porque os includes não têm template literal
   * nem texto que continue de uma linha para a outra (conferido por tests/interface.test.js).
   */
  function compactar(texto) {
    var out = [], bloco = false;
    String(texto).split(/\r?\n/).forEach(function (linha) {
      var t = linha.trim();
      if (bloco) { if (t.indexOf('*/') >= 0) bloco = false; return; }
      if (t === '' || t.indexOf('//') === 0) return;
      if (t.indexOf('/*') === 0) {
        var fim = t.indexOf('*/', 2);
        if (fim < 0) { bloco = true; return; }
        if (fim === t.length - 2) return;
      }
      out.push(t);
    });
    return out.join('\n');
  }

  // ------------------------------------------------------------------ funções do editor e gatilhos ----
  /**
   * Corpo comum das funções públicas que o dono roda no editor e dos gatilhos: executa, registra um resumo no log de
   * execuções e devolve o resultado em JSON simples. Erro: registrado no log e relançado (a execução aparece com falha).
   */
  function executarNoEditor(nome, fn) {
    try {
      var r = plano_(fn());
      console.log(nome + ': ' + JSON.stringify(r).slice(0, 4000));
      return r;
    } catch (e) {
      console.error(nome + ': ' + texto_(e) + extrasDoErro_(e) + (e && e.relatorio ? ' ' + JSON.stringify(e.relatorio).slice(0, 2000) : ''));
      throw e;
    }
  }
  /** SP-04 sem dado sensível: o e-mail ativo veio? é o do dono? a contingência está ligada? */
  function diagnosticoSessao() {
    var props = Database.props().ler();
    var ativo = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
    var efetivo = String(Session.getEffectiveUser().getEmail() || '').trim().toLowerCase();
    var dono = String(props[PROP_DONO] || efetivo).trim().toLowerCase();
    return {
      email_ativo_preenchido: !!ativo, email_ativo_e_do_dono: !!ativo && ativo === dono, email_efetivo_preenchido: !!efetivo,
      dono_registrado: !vazio_(props[PROP_DONO]), contingencia_email_vazio: String(props[PROP_SEM_EMAIL] || '').trim().toLowerCase() === 'true',
    };
  }

  return {
    APP_VERSION: APP_VERSION,
    TITULO: TITULO,
    INCLUDES: INCLUDES,
    TELAS_SOB_DEMANDA: TELAS_SOB_DEMANDA,
    tela: tela,
    compactar: compactar,
    ROTAS_CANONICAS: ROTAS_CANONICAS,
    FAIXA_TESTE: FAIXA_TESTE,
    FAIXA_VISITANTE: FAIXA_VISITANTE,
    ROTAS_VISITANTE: ROTAS_VISITANTE,
    TELAS_VISITANTE: TELAS_VISITANTE,
    modo: modo,
    ehVisitante: ehVisitante,
    assertForaDoVisitante: assertForaDoVisitante,
    ambienteInfo: ambienteInfo,
    RASCUNHO: RASCUNHO,
    rotas: rotas,
    assertOwner: assertOwner,
    contexto: contexto,
    tratar: tratar,
    rascunho: rascunho,
    pagina: pagina,
    paginaNegada: paginaNegada,
    incluir: incluir,
    executarNoEditor: executarNoEditor,
    diagnosticoSessao: diagnosticoSessao,
  };
})();
