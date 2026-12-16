/**
 * ERP Pecuário — AlertService (Fase 5, E5.4; CONTRATOS, seção 77): os alertas consolidados.
 *
 * Cada alerta nasceu no seu módulo e continua calculado lá, pela mesma conta da tela que o explica (InventoryService.alertas: o
 * cadastro, a sanidade, a reprodução, o backup, a integridade, a importação; Caixa.alertas: o financeiro). Aqui só se junta: a
 * lista única de `alerta.listar`, cada alerta com o tipo, o título, a gravidade, a data de referência, a contagem, o texto do
 * módulo e a AÇÃO (a tela e o filtro que resolvem), em ordem de gravidade e data; mais os alertas que o desenho-base (seção 6)
 * pede e que ainda não tinham lista — "sem pesagem há N dias" (WeightService, `alerta_sem_pesagem_dias`), "pasto acima da
 * capacidade" (PastureService.pastosEm, a regra RN-027 da lotação) e o produto abaixo do estoque mínimo (HealthService, a regra
 * da tela de produtos). O que não pôde ser avaliado vai para `nao_avaliados` com o motivo (P9), nunca some calado.
 *
 * O estado de ciência ("já vi") vem de quem chama (Maintenance.estado → alertas_estado.ciencia, fora da planilha): o alerta visto
 * continua na lista, com `ciente`, e sai da contagem de pendentes; volta quando muda (a assinatura: o código e os itens, ou o
 * texto). Alerta de gravidade ALTA não aceita ciência: só sai resolvido.
 *
 * Consulta só de hoje (CONTRATOS, seções 46 e 59.4): os alertas são a situação de agora (o backup, a integridade, os títulos em
 * aberto, as projeções), sem viagem no tempo; outra data é recusada. Lê cada aba uma vez (a leitura única do UnitOfWork) e, com o
 * painel (`dashboard.obter` com `com_alertas`), na mesma leitura do painel. Puro: sem globais do Apps Script.
 */
var AlertService = (function () {
  var GRAVIDADES = ['ALTA', 'MEDIA', 'BAIXA'];
  var NOVOS = ['SEM_PESAGEM', 'PASTO_ACIMA_DA_CAPACIDADE', 'ESTOQUE_ABAIXO_DO_MINIMO', 'VOLUMETRIA'];
  var DIAS_SEM_PESAGEM_PADRAO = 180;

  function vazio_(v) {
    return v === null || v === undefined || v === '';
  }
  function validacao_(mensagem, campo) {
    return Validation.erro('VALIDATION', mensagem, campo ? [{ codigo: 'FORMATO_INVALIDO', campo: campo, mensagem: mensagem }] : []);
  }
  function acao_(rota, rotulo, filtro) {
    return { rota: rota, rotulo: rotulo, filtro: filtro || null };
  }
  function tipo_(titulo, grupo, gravidade, acao) {
    return { titulo: titulo, grupo: grupo, gravidade: gravidade, acao: acao };
  }

  /**
   * O catálogo dos tipos, na ordem de desempate (a mesma gravidade e a mesma data): título, grupo, gravidade e a ação (a tela que
   * resolve; no rebanho, o filtro — o atalho da lista ou os animais do próprio alerta).
   */
  var ORDEM = [
    'INTEGRIDADE_COM_ERRO', 'IMPORTACAO_INCOMPLETA', 'BACKUP_ATRASADO', 'LANCAMENTO_SEM_CONTA', 'SALDO_PROJETADO_NEGATIVO',
    'PARCELA_VENCIDA', 'SANITARIO_VENCIDO', 'PARCELA_A_VENCER', 'SANITARIO_PROXIMO', 'EM_CARENCIA', 'PRENHEZ_VENCIDA',
    'PARTO_PREVISTO', 'NAO_LOCALIZADO', 'PASTO_ACIMA_DA_CAPACIDADE', 'ESTOQUE_ABAIXO_DO_MINIMO', 'RATEIO_DESATUALIZADO', 'VOLUMETRIA',
    'ATIVO_SEM_PASTO', 'SEM_CATEGORIA', 'SEM_BRINCO', 'SEM_PESAGEM',
  ];
  var TIPOS = {
    INTEGRIDADE_COM_ERRO: tipo_('Problema na conferência da base', 'SISTEMA', 'ALTA', acao_('config/sistema', 'Abrir a verificação de integridade')),
    IMPORTACAO_INCOMPLETA: tipo_('Importação interrompida', 'SISTEMA', 'ALTA', acao_('importar', 'Retomar ou desfazer a importação')),
    BACKUP_ATRASADO: tipo_('Cópia de segurança atrasada', 'SISTEMA', 'ALTA', acao_('config/sistema', 'Fazer o backup')),
    LANCAMENTO_SEM_CONTA: tipo_('Lançamento sem conta', 'FINANCEIRO', 'ALTA', acao_('financeiro/alertas', 'Ver os lançamentos sem conta')),
    SALDO_PROJETADO_NEGATIVO: tipo_('Caixa no vermelho', 'FINANCEIRO', 'ALTA', acao_('financeiro/fluxo', 'Ver o fluxo de caixa')),
    PARCELA_VENCIDA: tipo_('Contas vencidas', 'FINANCEIRO', 'ALTA', acao_('financeiro/alertas', 'Ver as contas vencidas')),
    SANITARIO_VENCIDO: tipo_('Sanidade atrasada', 'SANIDADE', 'ALTA', acao_('sanidade/agenda', 'Ver a agenda sanitária')),
    PARCELA_A_VENCER: tipo_('Contas a vencer', 'FINANCEIRO', 'MEDIA', acao_('financeiro/alertas', 'Ver as contas a vencer')),
    SANITARIO_PROXIMO: tipo_('Sanidade dos próximos dias', 'SANIDADE', 'MEDIA', acao_('sanidade/agenda', 'Ver a agenda sanitária')),
    EM_CARENCIA: tipo_('Animais em carência', 'SANIDADE', 'MEDIA', acao_('sanidade/agenda', 'Ver os animais em carência')),
    PRENHEZ_VENCIDA: tipo_('Prenhez com a previsão vencida', 'REPRODUCAO', 'MEDIA', acao_('reproducao/matrizes', 'Ver as fêmeas')),
    PARTO_PREVISTO: tipo_('Partos previstos', 'REPRODUCAO', 'MEDIA', acao_('reproducao/matrizes', 'Ver as fêmeas')),
    NAO_LOCALIZADO: tipo_('Animais não localizados', 'REBANHO', 'MEDIA', acao_('rebanho', 'Ver os animais', { ids_do_alerta: true, rotulo: 'Animais marcados como não localizados' })),
    PASTO_ACIMA_DA_CAPACIDADE: tipo_('Pasto acima da capacidade', 'PASTOS', 'MEDIA', acao_('pastos', 'Ver os pastos')),
    ESTOQUE_ABAIXO_DO_MINIMO: tipo_('Estoque abaixo do mínimo', 'SANIDADE', 'MEDIA', acao_('sanidade/produtos', 'Ver os produtos')),
    RATEIO_DESATUALIZADO: tipo_('Rateio desatualizado', 'FINANCEIRO', 'MEDIA', acao_('financeiro/alertas', 'Ver os lançamentos')),
    VOLUMETRIA: tipo_('Planilha perto do limite', 'SISTEMA', 'MEDIA', acao_('config/sistema', 'Abrir a verificação de integridade')),
    ATIVO_SEM_PASTO: tipo_('Animais sem pasto', 'REBANHO', 'BAIXA', acao_('rebanho', 'Ver os animais sem pasto', { atalho: 'SEM_PASTO' })),
    SEM_CATEGORIA: tipo_('Animais sem categoria', 'REBANHO', 'BAIXA', acao_('rebanho', 'Ver os animais sem categoria', { atalho: 'SEM_CATEGORIA' })),
    SEM_BRINCO: tipo_('Animais sem brinco', 'REBANHO', 'BAIXA', acao_('rebanho', 'Ver os animais sem brinco', { atalho: 'SEM_BRINCO' })),
    SEM_PESAGEM: tipo_('Animais sem pesagem', 'PESAGENS', 'BAIXA', acao_('rebanho', 'Ver os animais', { ids_do_alerta: true, rotulo: 'Animais sem pesagem recente' })),
  };
  /** A ação do "não avaliado": a tela onde se informa o que falta. */
  var ACAO_NAO_AVALIADO = {
    SALDO_PROJETADO_NEGATIVO: acao_('config/parametros', 'Informar o saldo inicial do caixa'),
    SANITARIO_VENCIDO: acao_('config/parametros', 'Informar o marco zero'),
    BACKUP_ATRASADO: acao_('config/sistema', 'Ver a situação do backup'),
    INTEGRIDADE_COM_ERRO: acao_('config/sistema', 'Verificar a integridade agora'),
    SEM_PESAGEM: acao_('config/parametros', 'Informar o limite de dias sem pesagem'),
    PASTO_ACIMA_DA_CAPACIDADE: acao_('pastos', 'Ver os pastos'),
    VOLUMETRIA: acao_('config/sistema', 'Verificar a integridade agora'),
  };
  /** Código sem catálogo (alerta novo de outro módulo): não some — entra com o padrão. */
  var PADRAO = tipo_('Aviso do sistema', 'SISTEMA', 'MEDIA', acao_('config/sistema', 'Ver o sistema'));

  /** O tipo de um código: {titulo, grupo, gravidade, acao, conhecido}. */
  function tipo(codigo) {
    var t = Object.prototype.hasOwnProperty.call(TIPOS, codigo) ? TIPOS[codigo] : null;
    var base = t || PADRAO;
    return { titulo: base.titulo, grupo: base.grupo, gravidade: base.gravidade, acao: Utils.clonar(base.acao), conhecido: !!t };
  }
  function leituras() {
    return Utils.unicos(InventoryService.consultaAlertas({}).reads.concat(PastureService.leiturasConsulta(), HealthService.leiturasAgenda()));
  }

  // ------------------------------------------------------------------ os alertas que ainda não tinham lista ----
  /**
   * Animal no rebanho hoje sem pesagem há mais de `alerta_sem_pesagem_dias` (03a: o parâmetro do WeightService): a referência é a
   * última pesagem depois da entrada no rebanho (InventoryService.presentes: `no_rebanho_desde`, a linha do tempo) e, sem ela, a
   * própria entrada (o animal nunca pesado conta desde que chegou). Fatos só até hoje (a projeção e a presença de hoje).
   */
  function semPesagem_(L) {
    var dias = L.params.alerta_sem_pesagem_dias;
    if (typeof dias !== 'number' || !(dias >= 1)) {
      return { nao: { codigo: 'SEM_PESAGEM', motivo: 'DADOS_INSUFICIENTES', mensagem: 'O limite de dias sem pesagem não está informado nas configurações (o padrão é ' + DIAS_SEM_PESAGEM_PADRAO + ' dias): o alerta de animal sem pesagem não é avaliado.' } };
    }
    var pres = InventoryService.presentes(L, L.hoje);
    if (pres.motivo) {
      if (!L.animais.some(function (a) { return a.situacao_cadastral === 'ATIVO'; })) return {};
      return { nao: { codigo: 'SEM_PESAGEM', motivo: pres.motivo, mensagem: 'Sem o marco zero (a data do rebanho inicial, nas configurações), não há como saber desde quando os animais estão sem pesagem.', acao: acao_('config/parametros', 'Informar o marco zero') } };
    }
    var ids = [];
    var refs = [];
    var nunca = 0;
    pres.itens.forEach(function (x) {
      var a = x.registro;
      var pesagem = vazio_(a.data_ultima_pesagem) ? null : a.data_ultima_pesagem;
      var desde = vazio_(x.no_rebanho_desde) ? null : x.no_rebanho_desde;
      var ref = pesagem !== null && (desde === null || pesagem >= desde) ? pesagem : desde;
      if (ref !== null && Utils.diffDias(ref, L.hoje) <= dias) return;
      ids.push(a.animal_id);
      if (ref !== null) refs.push(ref);
      if (pesagem === null) nunca += 1;
    });
    if (!ids.length) return {};
    return {
      alerta: {
        codigo: 'SEM_PESAGEM', nivel: 'AVISO', n: ids.length, ids: ids, entidade: 'ANIMAIS', data_referencia: refs.length ? refs.sort()[0] : null,
        mensagem: ids.length + ' animal(is) sem pesagem há mais de ' + dias + ' dias' + (nunca ? ' (' + nunca + ' nunca pesado(s))' : '') + '. Pese ou confira a lista.',
      },
    };
  }
  function descricaoPasto_(c) {
    var cap = c.capacidade || {};
    if (c.acima_da_capacidade.cabecas === true) return c.nome + ' (' + c.cabecas + ' cabeças; capacidade de ' + cap.cabecas + ')';
    return c.nome + ' (' + Utils.formatarNumero(c.ua_ha.valor, 2) + ' UA/ha; capacidade de ' + Utils.formatarNumero(cap.ua_ha, 2) + ' UA/ha)';
  }
  var FALTA_LOTACAO = {
    SEM_VALOR_DE_REFERENCIA: 'falta a área do pasto',
    DADOS_INSUFICIENTES: 'falta o peso dos animais',
    ANTERIOR_AO_MARCO_ZERO: 'hoje é antes do marco zero',
  };
  /**
   * Pasto acima da capacidade (desenho-base, seção 6; RN-027): os cartões da lista de pastos de hoje (PastureService.pastosEm, a
   * mesma `lotacao` do aviso LOTACAO_ACIMA_DA_CAPACIDADE). O pasto com a capacidade informada e sem como comparar (a capacidade em
   * UA/ha sem a área ou sem o peso) é não avaliado — ou, havendo pasto acima, vai no texto do alerta (um código numa lista só).
   */
  function pastos_(L) {
    var r = PastureService.pastosEm(L, L.hoje, {});
    var comCap = r.cartoes.filter(function (c) { return c.capacidade && (c.capacidade.ua_ha !== null || c.capacidade.cabecas !== null); });
    if (!comCap.length) return {};
    var acaoDe = function (lista) { return lista.length === 1 ? acao_('pasto/' + lista[0].pasture_id, 'Ver o pasto') : null; };
    if (r.presentes.motivo) {
      return { nao: { codigo: 'PASTO_ACIMA_DA_CAPACIDADE', motivo: r.presentes.motivo, mensagem: 'A lotação dos pastos não é calculada sem o marco zero (a data do rebanho inicial, nas configurações).', acao: acao_('config/parametros', 'Informar o marco zero') } };
    }
    var acima = comCap.filter(function (c) { return c.acima_da_capacidade.cabecas === true || c.acima_da_capacidade.ua_ha === true; });
    var semComo = comCap.filter(function (c) { return c.cabecas > 0 && c.acima_da_capacidade.cabecas === null && c.acima_da_capacidade.ua_ha === null; });
    var semComoTexto = semComo.map(function (c) { return c.nome + ' (' + (FALTA_LOTACAO[c.ua_ha.motivo] || 'sem a lotação') + ')'; }).join('; ');
    if (acima.length) {
      return {
        alerta: {
          codigo: 'PASTO_ACIMA_DA_CAPACIDADE', nivel: 'AVISO', n: acima.length, ids: acima.map(function (c) { return c.pasture_id; }), entidade: 'PASTOS',
          mensagem: acima.length + ' pasto(s) acima da capacidade: ' + acima.map(descricaoPasto_).join('; ') + '. Tire animais ou confira a capacidade do pasto.'
            + (semComo.length ? ' Sem como comparar: ' + semComoTexto + '.' : ''),
          acao: acaoDe(acima),
        },
      };
    }
    if (!semComo.length) return {};
    return {
      nao: {
        codigo: 'PASTO_ACIMA_DA_CAPACIDADE', motivo: semComo[0].ua_ha.motivo || 'DADOS_INSUFICIENTES',
        mensagem: 'A lotação não pôde ser comparada com a capacidade em UA/ha: ' + semComoTexto + '. Informe a área do pasto ou pese os animais.',
        acao: acaoDe(semComo),
      },
    };
  }
  /** Produto abaixo do estoque mínimo (HealthService.produtoPublico, a regra da tela de produtos). */
  function estoque_(L) {
    if (!L.repo.carregada('PRODUTOS')) return {};
    var baixos = Utils.ordenarPor(L.repo.vigentes('PRODUTOS'), ['nome', 'product_id']).filter(function (p) { return HealthService.produtoPublico(L.repo, p).abaixo_do_minimo; });
    if (!baixos.length) return {};
    return {
      alerta: {
        codigo: 'ESTOQUE_ABAIXO_DO_MINIMO', nivel: 'AVISO', n: baixos.length, ids: baixos.map(function (p) { return p.product_id; }), entidade: 'PRODUTOS',
        mensagem: baixos.length + ' produto(s) abaixo do estoque mínimo: ' + baixos.map(function (p) { return p.nome; }).join(', ') + '. Compre ou ajuste o mínimo do produto.',
      },
    };
  }

  /**
   * A volumetria da planilha (CONTRATOS, seções 76.6 e 87.a): a da ÚLTIMA verificação de integridade (`estado.volumetria`, o resumo
   * guardado pela Maintenance), com o texto da checagem VOLUMETRIA montado pela mesma função (AuditService.avisosVolumetria: o mesmo
   * limiar, o mesmo aviso de 80%). Um alerta só, com um item por aba perto do limiar e um para as células (a ciência vale até um
   * item entrar, sair ou mudar de situação). `estado.volumetria` ausente: quem chama não informou (não é presumido nada). null sem
   * verificação nenhuma: o não avaliado da integridade já pede a verificação. Resumo sem a volumetria, ou de antes da seção 87 (sem
   * o limiar e as células): não avaliada, com o motivo (R-14: nunca "nada perto" sem ter medido). Sem o limiar: não avaliada se
   * nada mais acusa; com o aviso das células, o alerta diz no texto que as abas não foram comparadas (seção 87.q).
   */
  function volumetria_(L, estado) {
    var e = estado || {};
    if (e.volumetria === undefined) return {};
    var v = e.volumetria;
    if (!v || !v.celulas) {
      if (!v && !e.integridade) return {};
      return { nao: { codigo: 'VOLUMETRIA', motivo: 'DADOS_INSUFICIENTES', mensagem: 'A última verificação de integridade não mediu o tamanho da planilha (é de uma versão anterior): verifique a integridade de novo para saber se alguma aba está perto do limiar de arquivamento.' } };
    }
    var avisos = AuditService.avisosVolumetria(v);
    var semLimiar = 'O limiar de arquivamento não está informado nas configurações: as abas não foram comparadas com ele.';
    if (!avisos.length) {
      if (v.limiar !== null) return {};
      return { nao: { codigo: 'VOLUMETRIA', motivo: 'DADOS_INSUFICIENTES', mensagem: semLimiar, acao: acao_('config/parametros', 'Informar o limiar de arquivamento') } };
    }
    // Sem o limiar e com o aviso das células: o mesmo código não pode estar nas duas listas (avaliar), e a falta de comparação das abas
    // vai no próprio texto do alerta (seção 87.q, R-14: nunca "nenhuma aba perto" sem ter comparado).
    var textos = avisos.map(function (a) { return a.mensagem; });
    if (v.limiar === null) textos.push(semLimiar);
    return {
      alerta: {
        codigo: 'VOLUMETRIA', nivel: 'AVISO', n: avisos.length, entidade: 'SISTEMA',
        ids: avisos.map(function (a) { return (a.tabela || 'CELULAS') + ':' + a.situacao; }),
        data_referencia: vazio_(v.verificado_em) || !Utils.instanteValido(v.verificado_em) || vazio_(L.tx.ctx && L.tx.ctx.fuso) ? null : Utils.hoje(v.verificado_em, L.tx.ctx.fuso),
        mensagem: textos.join(' '),
      },
    };
  }

  // ------------------------------------------------------------------ a lista consolidada ----
  function dataRef_(a, hoje) {
    if (Object.prototype.hasOwnProperty.call(a, 'data_referencia')) return a.data_referencia === undefined ? hoje : a.data_referencia;
    if (Utils.dataValida(a.data)) return a.data;
    return hoje;
  }
  /** A assinatura do alerta para a ciência: o código e os itens (ou o texto, sem itens); no não avaliado, o motivo e o texto. */
  function assinatura_(a, nao) {
    var base = nao ? { codigo: a.codigo, motivo: a.motivo, mensagem: a.mensagem }
      : a.ids && a.ids.length ? { codigo: a.codigo, ids: a.ids.slice().sort() } : { codigo: a.codigo, mensagem: a.mensagem };
    return hash_(Utils.jsonCanonico(base));
  }
  /** FNV-1a de 32 bits com duas sementes (64 bits em hexadecimal): só para comparar, nunca para proteger. */
  function hash_(s) {
    var h1 = 0x811c9dc5;
    var h2 = 0x050c5d1f;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193);
      h2 = Math.imul(h2 ^ c, 0x01000193);
    }
    return ('0000000' + (h1 >>> 0).toString(16)).slice(-8) + ('0000000' + (h2 >>> 0).toString(16)).slice(-8);
  }
  function enriquecer_(a, nao, hoje) {
    var t = tipo(a.codigo);
    var o = {};
    Object.keys(a).forEach(function (k) { if (k !== 'acao') o[k] = a[k]; });
    o.tipo = a.codigo;
    o.titulo = t.titulo;
    o.grupo = a.grupo || t.grupo;
    o.gravidade = t.gravidade;
    if (nao) o.acao = a.acao || ACAO_NAO_AVALIADO[a.codigo] || t.acao;
    else {
      o.data_referencia = dataRef_(a, hoje);
      o.contagem = a.n;
      o.acao = a.acao || acaoDoAlerta_(a, t);
    }
    return { item: o, nao: nao, chave: (nao ? 'N:' : 'A:') + a.codigo, assinatura: assinatura_(a, nao), pode: nao || t.gravidade !== 'ALTA' };
  }
  /** A ação do alerta: a do catálogo, com o identificador quando há um só (a importação). */
  function acaoDoAlerta_(a, t) {
    if (a.codigo === 'IMPORTACAO_INCOMPLETA' && a.ids && a.ids.length === 1) return acao_('importar/' + a.ids[0], t.acao.rotulo);
    return t.acao;
  }
  function ordem_(x) {
    var i = ORDEM.indexOf(x.item.codigo);
    return i < 0 ? ORDEM.length : i;
  }
  function comparar_(x, y) {
    var g = GRAVIDADES.indexOf(x.item.gravidade) - GRAVIDADES.indexOf(y.item.gravidade);
    if (g) return g;
    var dx = x.item.data_referencia === null || x.item.data_referencia === undefined ? '9999-12-31' : x.item.data_referencia;
    var dy = y.item.data_referencia === null || y.item.data_referencia === undefined ? '9999-12-31' : y.item.data_referencia;
    if (dx !== dy) return dx < dy ? -1 : 1;
    return ordem_(x) - ordem_(y) || (x.item.codigo < y.item.codigo ? -1 : x.item.codigo > y.item.codigo ? 1 : 0);
  }
  /**
   * A lista sem a ciência (a base): {data, geradoEm, itens: [{item, nao, chave, assinatura, pode}]}, em ordem. Um leitor só para
   * todos os módulos (a presença de hoje calculada uma vez: InventoryService.presentes com a memória do leitor).
   */
  function avaliar(tx, estado) {
    var L = AnimalService.leitor(tx);
    L.memoPresentes = {};
    var base = InventoryService.alertas(L, estado || {});
    [semPesagem_(L), pastos_(L), estoque_(L), volumetria_(L, estado)].forEach(function (r) {
      if (r.alerta) base.alertas.push(r.alerta);
      if (r.nao) base.nao_avaliados.push(r.nao);
    });
    var vistos = {};
    var itens = [];
    base.alertas.forEach(function (a) { itens.push(enriquecer_(a, false, L.hoje)); });
    base.nao_avaliados.forEach(function (a) { itens.push(enriquecer_(a, true, L.hoje)); });
    itens.forEach(function (x) {
      // Sem duplicata entre módulos (fonte única): o mesmo código numa lista só, uma vez.
      if (vistos[x.item.codigo]) throw Validation.erro('INTERNAL', 'Alerta repetido entre os módulos: ' + x.item.codigo + '.');
      vistos[x.item.codigo] = true;
    });
    // Modo visitante (CONTRATOS, 88.3 d): sem os alertas da categoria SISTEMA (backup, integridade, volumetria, importação), que
    // falam do sistema do dono e levam a telas que o visitante não abre.
    if (estado && estado.visitante) itens = itens.filter(function (x) { return x.item.grupo !== 'SISTEMA'; });
    itens.sort(comparar_);
    return { data: base.data, geradoEm: base.geradoEm, itens: itens };
  }
  /** O mapa de ciência do estado: {mapa, erro} (estado.ciencia null = ilegível; ausente = nada visto). */
  function cienciaDoEstado_(estado) {
    var c = estado ? estado.ciencia : undefined;
    if (c === null) return { mapa: {}, erro: 'Não foi possível ler o que já foi visto nos alertas: todos aparecem como pendentes até a próxima marcação.' };
    return { mapa: c && typeof c === 'object' ? c : {}, erro: null };
  }
  /** A resposta de `alerta.listar`: a base com a ciência aplicada e a contagem (o contador do menu não recalcula no aparelho). */
  function publicar(base, mapa, erro) {
    var out = { data: base.data, geradoEm: base.geradoEm, alertas: [], nao_avaliados: [], contagem: null, aviso_ciencia: erro || null };
    var cont = { alertas: 0, nao_avaliados: 0, vistos: 0, pendentes: 0, por_gravidade: { ALTA: 0, MEDIA: 0, BAIXA: 0 } };
    base.itens.forEach(function (x) {
      var o = Utils.clonar(x.item);
      var reg = x.pode && mapa && Object.prototype.hasOwnProperty.call(mapa, x.chave) ? mapa[x.chave] : null;
      o.ciente = !!(reg && reg.assinatura === x.assinatura);
      o.ciente_em = o.ciente ? reg.em || null : null;
      o.pode_ciencia = x.pode;
      if (x.nao) { out.nao_avaliados.push(o); cont.nao_avaliados += 1; } else { out.alertas.push(o); cont.alertas += 1; }
      if (o.ciente) cont.vistos += 1;
      else {
        cont.pendentes += 1;
        if (!x.nao) cont.por_gravidade[o.gravidade] += 1;
      }
    });
    out.contagem = cont;
    return out;
  }
  /** `dados` de alerta.listar: só `data` (hoje), conferida no tratador. */
  function lerDados_(dados) {
    var d = dados || {};
    Object.keys(d).forEach(function (k) {
      if (k !== 'data') throw validacao_('Filtro desconhecido nos alertas: "' + k + '".', k);
    });
    if (!vazio_(d.data) && !Utils.dataValida(d.data)) throw validacao_('Data inválida: use o formato aaaa-mm-dd.', 'data');
    return d;
  }
  function conferirHoje_(tx, d) {
    if (!vazio_(d.data) && d.data !== tx.hoje) {
      throw validacao_('Os alertas são só de hoje (' + Timeline.dataBr(tx.hoje) + '): a situação de outra data está nos relatórios e nas telas de cada módulo.', 'data');
    }
  }
  /** Consulta `alerta.listar` (a do bootstrap também): `estado` = Maintenance.estado(ctx).alertas_estado. */
  function consulta(estado, dados) {
    var d = lerDados_(dados);
    return {
      rota: 'alerta.listar', dados: d, reads: leituras(), acessoCru: true,
      tratador: function (tx) {
        conferirHoje_(tx, d);
        var c = cienciaDoEstado_(estado);
        return publicar(avaliar(tx, estado), c.mapa, c.erro);
      },
    };
  }
  function listar(ctx, estado, dados) {
    return UnitOfWork.read(ctx, consulta(estado, dados));
  }
  /**
   * `dashboard.obter` com `com_alertas: true`: o painel e os alertas numa leitura só (a união das abas; nada é relido). A resposta
   * é a do painel com `alertas` (a mesma de `alerta.listar`).
   */
  function consultaComPainel(dadosPainel, estado) {
    var d = {};
    Object.keys(dadosPainel || {}).forEach(function (k) { if (k !== 'com_alertas') d[k] = dadosPainel[k]; });
    var painel = DashboardService.consulta(d);
    var al = consulta(estado, {});
    return {
      rota: 'dashboard.obter', dados: d, reads: Utils.unicos(painel.reads.concat(al.reads)), acessoCru: true,
      tratador: function (tx) {
        var p = painel.tratador(tx);
        p.alertas = al.tratador(tx);
        return p;
      },
    };
  }

  // ------------------------------------------------------------------ ciência ----
  /** O pedido de `alerta.ciencia`: {codigo, nao_avaliado?: boolean, ciente?: boolean (false = mostrar de novo)}. */
  function lerPedidoCiencia(dados) {
    var d = dados || {};
    Object.keys(d).forEach(function (k) {
      if (['codigo', 'nao_avaliado', 'ciente'].indexOf(k) < 0) throw validacao_('Campo desconhecido: "' + k + '".', k);
    });
    if (typeof d.codigo !== 'string' || !/^[A-Z][A-Z0-9_]*$/.test(d.codigo)) throw validacao_('Diga qual alerta (o código).', 'codigo');
    if (d.nao_avaliado !== undefined && typeof d.nao_avaliado !== 'boolean') throw validacao_('"nao_avaliado" é sim ou não.', 'nao_avaliado');
    if (d.ciente !== undefined && typeof d.ciente !== 'boolean') throw validacao_('"ciente" é sim ou não.', 'ciente');
    return { codigo: d.codigo, nao: d.nao_avaliado === true, ciente: d.ciente !== false };
  }
  /** A leitura da ciência: a base de hoje (sem a ciência), para a Maintenance gravar a marcação contra a lista atual. */
  function consultaCiencia(estado, pedido) {
    return {
      rota: 'alerta.ciencia', dados: pedido, reads: leituras(), acessoCru: true,
      tratador: function (tx) { return avaliar(tx, estado); },
    };
  }
  /**
   * O mapa novo de ciência: marca (ou desmarca) o alerta pedido, contra a lista de agora, e tira o que não vale mais (o alerta
   * que sumiu ou mudou: se voltar, volta como pendente). Recusa o código fora da lista e a gravidade ALTA. Puro.
   */
  function novaCiencia(mapa, base, pedido, agora) {
    var chave = (pedido.nao ? 'N:' : 'A:') + pedido.codigo;
    var alvo = base.itens.filter(function (x) { return x.chave === chave; })[0];
    if (!alvo) {
      throw validacao_(pedido.nao ? 'Esse item não está entre os não avaliados de agora: atualize a lista.' : 'Esse alerta não está na lista de agora (talvez já tenha sido resolvido): atualize a lista.', 'codigo');
    }
    if (!alvo.pode) throw validacao_('"' + alvo.item.titulo + '" é de gravidade alta e não pode ser deixado de lado: só sai da lista quando for resolvido.', 'codigo');
    var out = {};
    base.itens.forEach(function (x) {
      var reg = mapa && Object.prototype.hasOwnProperty.call(mapa, x.chave) ? mapa[x.chave] : null;
      if (x.chave === chave) {
        if (pedido.ciente) out[x.chave] = { assinatura: x.assinatura, em: agora };
        return;
      }
      if (x.pode && reg && reg.assinatura === x.assinatura) out[x.chave] = { assinatura: reg.assinatura, em: reg.em || null };
    });
    return out;
  }
  /** O mapa guardado (texto JSON) → objeto; lança no texto ilegível (quem lê decide: o estado registra e segue). */
  function lerMapa(texto) {
    if (vazio_(texto)) return {};
    var m = JSON.parse(texto);
    if (!m || typeof m !== 'object' || Array.isArray(m)) throw new Error('a ciência guardada não é um objeto');
    Object.keys(m).forEach(function (k) {
      if (!/^[AN]:[A-Z][A-Z0-9_]*$/.test(k) || !m[k] || typeof m[k].assinatura !== 'string') throw new Error('registro de ciência inválido: ' + k);
    });
    return m;
  }

  return {
    GRAVIDADES: GRAVIDADES,
    NOVOS: NOVOS,
    ORDEM: ORDEM,
    tipo: tipo,
    leituras: leituras,
    avaliar: avaliar,
    publicar: publicar,
    consulta: consulta,
    listar: listar,
    consultaComPainel: consultaComPainel,
    lerPedidoCiencia: lerPedidoCiencia,
    consultaCiencia: consultaCiencia,
    novaCiencia: novaCiencia,
    lerMapa: lerMapa,
  };
})();
