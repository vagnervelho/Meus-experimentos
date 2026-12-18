/**
 * PastureService — propriedades e pastos (03a, seções 4.1 e 4.2; §7): `propriedade.salvar`, `pasto.salvar` (com
 * posse e arrendador, DV-20), `pasto.listar` e `pasto.painel` (cabeças, machos, fêmeas, categorias, peso vivo
 * total, UA, UA/ha, capacidade e ocupação, com o peso vigente e a parcela estimada separada; 07, seção 8.2).
 *
 * P9: sem área, UA/ha é null; sem capacidade informada, ocupação é null (nunca deduzida da área); pasto com cabeças
 * e nenhum peso dá UA null. Comandos sem evento: AUDITORIA pela UnitOfWork. Puro.
 */
var PastureService = (function () {
  var CAMPOS_PROPRIEDADE = ['nome', 'descricao', 'localizacao', 'area_total_ha', 'status'];
  var CAMPOS_PASTO = ['property_id', 'nome', 'identificacao', 'area_hectares', 'tipo_capim', 'capacidade_estimada_ua_ha',
    'capacidade_estimada_cabecas', 'posse', 'arrendador_id', 'observacoes', 'status'];

  function vazio_(v) {
    return v === null || v === undefined || v === '';
  }
  function nulo_(v) {
    return vazio_(v) ? null : v;
  }
  function arred_(v, casas) {
    return v === null ? null : Utils.arredondar(v, casas);
  }
  function chaveNome_(t) {
    return Utils.normalizarTexto(t || '');
  }
  function camposDe_(col, d, permitidos, entidade) {
    var campos = {};
    Object.keys(d.campos || {}).forEach(function (c) {
      if (permitidos.indexOf(c) < 0) {
        col.erro({ codigo: Schema.temColuna(entidade, c) ? 'CAMPO_NAO_EDITAVEL' : 'CAMPO_DESCONHECIDO', campo: c, mensagem: 'O campo "' + c + '" não se altera por aqui.' });
        return;
      }
      var v = d.campos[c];
      v = typeof v === 'string' ? Utils.aparar(v) : v;
      campos[c] = vazio_(v) ? null : v;
    });
    return campos;
  }
  function validar_(col, tabela, campos) {
    var presentes = {};
    Object.keys(campos).forEach(function (c) { if (campos[c] !== null) presentes[c] = campos[c]; });
    Validation.validarRegistro(tabela, presentes, { parcial: true }).forEach(function (x) { col.erro(x); });
  }

  // ------------------------------------------------------------------ propriedade.salvar ----
  /**
   * Comando `propriedade.salvar`. dados: {property_id?, campos: {nome, descricao, localizacao, area_total_ha,
   * status}, justificativa?}. Nome obrigatório e único entre as propriedades; status padrão ATIVO; INATIVO só sem
   * pasto ativo e se não for a propriedade padrão. A primeira propriedade cadastrada vira `propriedade_padrao_id`
   * quando o parâmetro está vazio (mesma operação). Resposta: a propriedade gravada.
   */
  function comandoSalvarPropriedade(pedido) {
    var p = pedido || {};
    return {
      rota: 'propriedade.salvar', idempotencyKey: p.idempotencyKey, dados: p.dados, avisosAceitos: p.avisosAceitos || [],
      dataVersionEsperada: p.dataVersionEsperada, reads: ['PROPRIEDADES', 'PASTOS', 'CONFIGURACOES'],
      tratador: function (tx) {
        var d = tx.dados || {};
        var col = Validation.coletor();
        var atual = vazio_(d.property_id) ? null : tx.repo.porId('PROPRIEDADES', d.property_id);
        if (!vazio_(d.property_id) && !atual) throw Validation.erro('NOT_FOUND', 'A propriedade não existe mais. Atualize a tela e tente de novo.');
        var campos = camposDe_(col, d, CAMPOS_PROPRIEDADE, 'PROPRIEDADES');
        if (!atual && (campos.status === undefined || campos.status === null)) campos.status = 'ATIVO';
        var nome = campos.nome !== undefined ? campos.nome : atual ? atual.nome : null;
        if (vazio_(nome)) col.erro({ codigo: 'CAMPO_OBRIGATORIO', campo: 'nome', mensagem: 'Informe o nome da propriedade.' });
        if (campos.status === null) col.erro({ codigo: 'CAMPO_OBRIGATORIO', campo: 'status', mensagem: 'Diga se a propriedade está ativa.' });
        validar_(col, 'PROPRIEDADES', campos);
        var id = atual ? atual.property_id : tx.novoId();
        if (!vazio_(nome) && tx.repo.vigentes('PROPRIEDADES').some(function (x) { return x.property_id !== id && chaveNome_(x.nome) === chaveNome_(nome); })) {
          col.erro({ codigo: 'NOME_REPETIDO', campo: 'nome', mensagem: 'Já existe uma propriedade chamada "' + nome + '".' });
        }
        var params = Config.parametros(tx.repo);
        if (atual && campos.status === 'INATIVO' && atual.status !== 'INATIVO') {
          var ativos = tx.repo.por('PASTOS', 'property_id', id).filter(function (x) { return x.status === 'ATIVO'; });
          if (ativos.length) col.erro({ codigo: 'PROPRIEDADE_COM_PASTOS', campo: 'status', mensagem: 'A propriedade ainda tem ' + ativos.length + ' pasto(s) ativo(s) (' + ativos.map(function (x) { return x.nome; }).join(', ') + '). Desative-os antes.' });
          if (params.propriedade_padrao_id === id) col.erro({ codigo: 'PROPRIEDADE_PADRAO', campo: 'status', mensagem: 'Esta é a propriedade padrão dos lançamentos. Escolha outra propriedade padrão nas configurações antes de desativá-la.' });
        }
        if (col.temErros()) return { erros: col.erros };
        if (atual) AuditService.alteracao(tx, 'PROPRIEDADES', id, campos, d.justificativa);
        else {
          AuditService.criacao(tx, 'PROPRIEDADES', id, campos, d.justificativa);
          if (vazio_(params.propriedade_padrao_id)) Config.planejarParametro(tx, 'propriedade_padrao_id', id, 'Primeira propriedade cadastrada');
        }
        return { resumo: { property_id: id }, resposta: function (t) { return Utils.clonar(t.repo.porId('PROPRIEDADES', id)); } };
      },
      reconstruir: function (tx, op) { return Utils.clonar(tx.repo.porId('PROPRIEDADES', op.resumo.property_id)); },
    };
  }

  // ------------------------------------------------------------------ pasto.salvar ----
  /**
   * Comando `pasto.salvar`. dados: {pasture_id?, campos: {property_id (só na criação; imutável), nome,
   * identificacao, area_hectares, tipo_capim, capacidade_estimada_ua_ha, capacidade_estimada_cabecas, posse
   * (PROPRIO padrão | ARRENDADO), arrendador_id, observacoes, status}, justificativa?}.
   * Regras: propriedade existente e ativa; nome único entre os pastos ativos da propriedade; arrendador só com posse
   * ARRENDADO e precisa existir em PARCEIROS (opcional mesmo arrendado); INATIVO só sem animal no pasto.
   * Resposta: o pasto gravado.
   */
  /** A justificativa do pedido (o motivo da mudança) como a do aviso do período fechado, quando o pedido não traz a do aviso. */
  function comJustificativaDoAviso_(dados) {
    if (!dados || typeof dados !== 'object' || !vazio_(dados.justificativa_aviso) || vazio_(dados.justificativa)) return dados;
    var d = Utils.clonar(dados);
    d.justificativa_aviso = d.justificativa;
    return d;
  }
  function comandoSalvarPasto(pedido) {
    var p = pedido || {};
    return {
      // O motivo da mudança vale também como a justificativa do aviso do período fechado (a posse e a área mudam o custo por pasto de
      // um mês fechado; revisão da Fase 4, rodada 4, achado 11).
      rota: 'pasto.salvar', idempotencyKey: p.idempotencyKey, dados: comJustificativaDoAviso_(p.dados), avisosAceitos: p.avisosAceitos || [],
      dataVersionEsperada: p.dataVersionEsperada, reads: ['PASTOS', 'PROPRIEDADES', 'PARCEIROS', 'ANIMAIS'],
      tratador: function (tx) {
        var d = tx.dados || {};
        var col = Validation.coletor();
        var atual = vazio_(d.pasture_id) ? null : tx.repo.porId('PASTOS', d.pasture_id);
        if (!vazio_(d.pasture_id) && !atual) throw Validation.erro('NOT_FOUND', 'O pasto não existe mais. Atualize a tela e tente de novo.');
        var campos = camposDe_(col, d, CAMPOS_PASTO, 'PASTOS');
        var id = atual ? atual.pasture_id : tx.novoId();
        if (atual) {
          if (campos.property_id !== undefined && campos.property_id !== atual.property_id) col.erro({ codigo: 'CAMPO_IMUTAVEL', campo: 'property_id', mensagem: 'Um pasto não muda de propriedade: cadastre um pasto novo na outra propriedade.' });
          delete campos.property_id;
        } else {
          if (campos.posse === undefined || campos.posse === null) campos.posse = 'PROPRIO';
          if (campos.status === undefined || campos.status === null) campos.status = 'ATIVO';
          var prop = vazio_(campos.property_id) ? null : tx.repo.porId('PROPRIEDADES', campos.property_id);
          if (vazio_(campos.property_id)) col.erro({ codigo: 'CAMPO_OBRIGATORIO', campo: 'property_id', mensagem: 'Escolha a propriedade do pasto.' });
          else if (!prop) col.erro({ codigo: 'NAO_ENCONTRADO', campo: 'property_id', mensagem: 'A propriedade escolhida não existe.' });
          else if (prop.status !== 'ATIVO') col.erro({ codigo: 'PROPRIEDADE_INATIVA', campo: 'property_id', mensagem: 'A propriedade ' + prop.nome + ' está desativada.' });
        }
        var final = Utils.clonar(atual || {});
        Object.keys(campos).forEach(function (c) { final[c] = campos[c]; });
        if (vazio_(final.nome)) col.erro({ codigo: 'CAMPO_OBRIGATORIO', campo: 'nome', mensagem: 'Informe o nome do pasto.' });
        if (campos.posse === null) col.erro({ codigo: 'CAMPO_OBRIGATORIO', campo: 'posse', mensagem: 'Diga se o pasto é próprio ou arrendado.' });
        if (campos.status === null) col.erro({ codigo: 'CAMPO_OBRIGATORIO', campo: 'status', mensagem: 'Diga se o pasto está ativo.' });
        validar_(col, 'PASTOS', campos);
        if (!vazio_(final.arrendador_id)) {
          if (final.posse !== 'ARRENDADO') col.erro({ codigo: 'ARRENDADOR_SEM_ARRENDAMENTO', campo: 'arrendador_id', mensagem: 'Arrendador só se informa em pasto arrendado. Marque o pasto como arrendado ou tire o arrendador.' });
          else if (campos.arrendador_id !== undefined && !tx.repo.porId('PARCEIROS', final.arrendador_id)) col.erro({ codigo: 'NAO_ENCONTRADO', campo: 'arrendador_id', mensagem: 'O arrendador escolhido não está no cadastro de parceiros.' });
        }
        if (final.status === 'ATIVO' && !vazio_(final.nome) && !vazio_(final.property_id)) {
          var igual = tx.repo.por('PASTOS', 'property_id', final.property_id).filter(function (x) { return x.pasture_id !== id && x.status === 'ATIVO' && chaveNome_(x.nome) === chaveNome_(final.nome); })[0];
          if (igual) col.erro({ codigo: 'NOME_REPETIDO', campo: 'nome', mensagem: 'Já existe um pasto ativo chamado "' + igual.nome + '" nesta propriedade.' });
        }
        // Reativar o pasto exige a propriedade ativa, como criar (03a, seções 4.1 e 4.2: a propriedade só se desativa sem
        // pasto ativo; um pasto ativo dentro dela voltaria a receber animais numa propriedade desativada).
        if (atual && final.status === 'ATIVO' && atual.status !== 'ATIVO') {
          var dona = tx.repo.porId('PROPRIEDADES', atual.property_id);
          if (dona && dona.status !== 'ATIVO') col.erro({ codigo: 'PROPRIEDADE_INATIVA', campo: 'status', mensagem: 'O pasto ' + atual.nome + ' fica na propriedade ' + dona.nome + ', que está desativada: reative antes a propriedade (tela Pastos, propriedades).' });
        }
        if (atual && final.status === 'INATIVO' && atual.status !== 'INATIVO') {
          var dentro = tx.repo.por('ANIMAIS', 'pasto_atual_id', id).filter(function (a) { return a.situacao_cadastral === 'ATIVO'; });
          if (dentro.length) col.erro({ codigo: 'PASTO_COM_ANIMAIS', campo: 'status', mensagem: 'O pasto ' + atual.nome + ' ainda tem ' + dentro.length + ' animal(is). Transfira-os antes de desativá-lo.' });
        }
        if (col.temErros()) return { erros: col.erros };
        if (atual) AuditService.alteracao(tx, 'PASTOS', id, campos, d.justificativa);
        else AuditService.criacao(tx, 'PASTOS', id, campos, d.justificativa);
        return { resumo: { pasture_id: id }, resposta: function (t) { return Utils.clonar(t.repo.porId('PASTOS', id)); } };
      },
      reconstruir: function (tx, op) { return Utils.clonar(tx.repo.porId('PASTOS', op.resumo.pasture_id)); },
    };
  }

  // ------------------------------------------------------------------ lotação ----
  /**
   * Lotação de um pasto a partir da composição (07, seção 8.2): UA/ha = UA ÷ área (null sem área: SEM_VALOR_DE_
   * REFERENCIA); ocupação % = UA/ha ÷ capacidade em UA/ha; sem ela (ou sem UA/ha), cabeças ÷ capacidade em cabeças;
   * sem capacidade informada → null (SEM_VALOR_DE_REFERENCIA). Contas sobre o peso total, arredondando só no fim.
   * `acima_da_capacidade` (RN-027, a regra do aviso LOTACAO_ACIMA_DA_CAPACIDADE): {ua_ha, cabecas} = true quando a
   * conta passa da capacidade informada (UA/ha na precisão da capacidade, 4 casas, sem resíduo de ponto flutuante;
   * cabeças exatas), false quando não passa, null quando não há como comparar.
   * comp: {cabecas, peso_vivo_total: {valor}, ua: {valor, motivo, n, estimado, ua_peso_kg}} (InventoryService.compor).
   */
  function lotacao(pasto, comp) {
    var area = typeof pasto.area_hectares === 'number' && pasto.area_hectares > 0 ? pasto.area_hectares : null;
    var ua = comp.ua.valor;
    var uaBruta = ua === null || typeof comp.ua.ua_peso_kg !== 'number' ? ua : comp.peso_vivo_total.valor / comp.ua.ua_peso_kg;
    var uaHaBruta = ua === null || area === null ? null : uaBruta / area;
    var uaHa = arred_(uaHaBruta, 2);
    var motivoUaHa = ua === null ? comp.ua.motivo : area === null ? 'SEM_VALOR_DE_REFERENCIA' : null;
    var capUa = typeof pasto.capacidade_estimada_ua_ha === 'number' ? pasto.capacidade_estimada_ua_ha : null;
    var capCab = typeof pasto.capacidade_estimada_cabecas === 'number' ? pasto.capacidade_estimada_cabecas : null;
    var ocup = null;
    var base = null;
    var motivoOcup = null;
    if (capUa !== null && uaHa !== null) { ocup = arred_(uaHaBruta / capUa * 100, 1); base = 'UA_HA'; }
    else if (capCab !== null) { ocup = arred_(comp.cabecas / capCab * 100, 1); base = 'CABECAS'; }
    else motivoOcup = capUa === null ? 'SEM_VALOR_DE_REFERENCIA' : motivoUaHa;
    return {
      ua_ha: { valor: uaHa, motivo: uaHa === null ? motivoUaHa : null, n: comp.ua.n, estimado: comp.ua.estimado, area_hectares: area },
      capacidade: { ua_ha: capUa, cabecas: capCab },
      ocupacao_pct: { valor: ocup, motivo: ocup === null ? motivoOcup : null, n: comp.cabecas, base: base, estimado: base === 'UA_HA' && comp.ua.estimado },
      acima_da_capacidade: {
        ua_ha: capUa === null || uaHaBruta === null ? null : Utils.arredondar(uaHaBruta, 4) > capUa,
        cabecas: capCab === null ? null : comp.cabecas > capCab,
      },
    };
  }
  function cabecalhoPasto_(L, p) {
    var prop = L.repo.porId('PROPRIEDADES', p.property_id);
    var arr = vazio_(p.arrendador_id) ? null : L.repo.porId('PARCEIROS', p.arrendador_id);
    return {
      pasture_id: p.pasture_id, nome: p.nome, rotulo: rotulo(L.repo, p), identificacao: nulo_(p.identificacao), property_id: p.property_id, propriedade_nome: prop ? prop.nome : null,
      area_hectares: nulo_(p.area_hectares), tipo_capim: nulo_(p.tipo_capim), posse: p.posse, arrendador_id: nulo_(p.arrendador_id),
      arrendador_nome: arr ? arr.nome : null, status: p.status, capacidade_estimada_ua_ha: nulo_(p.capacidade_estimada_ua_ha),
      capacidade_estimada_cabecas: nulo_(p.capacidade_estimada_cabecas), observacoes: nulo_(p.observacoes),
    };
  }
  function vazioPorMotivo_(motivo) {
    var ind = { valor: null, motivo: motivo, n: 0 };
    return {
      cabecas: null, machos: null, femeas: null, por_categoria: null, sem_categoria: null,
      peso_vivo_total: ind, peso_medio: ind, ua: ind, ua_ha: ind, ocupacao_pct: { valor: null, motivo: motivo, n: 0, base: null },
      acima_da_capacidade: { ua_ha: null, cabecas: null }, animais: null,
    };
  }
  function painel_(L, p, data, pr, comAnimais) {
    var out = cabecalhoPasto_(L, p);
    out.data = data;
    out.motivo = pr.motivo;
    if (pr.motivo) {
      var v = vazioPorMotivo_(pr.motivo);
      Object.keys(v).forEach(function (k) { out[k] = v[k]; });
      out.capacidade = { ua_ha: out.capacidade_estimada_ua_ha, cabecas: out.capacidade_estimada_cabecas };
      return out;
    }
    var itens = pr.itens.filter(function (x) { return x.pasture_id === p.pasture_id; });
    var comp = InventoryService.compor(L, itens, data, { animais: comAnimais });
    var lot = lotacao(p, comp);
    ['cabecas', 'machos', 'femeas', 'por_categoria', 'sem_categoria', 'peso_vivo_total', 'peso_medio', 'ua'].forEach(function (k) { out[k] = comp[k]; });
    out.ua_ha = lot.ua_ha;
    out.capacidade = lot.capacidade;
    out.ocupacao_pct = lot.ocupacao_pct;
    out.acima_da_capacidade = lot.acima_da_capacidade;
    if (comAnimais) out.animais = comp.animais;
    return out;
  }
  /**
   * Dias de permanência de cada animal no pasto num período (05, seção 4.6: a base do rateio DIAS_PERMANENCIA), pela
   * função única da linha do tempo (Timeline.diasPermanencia, escopo PASTO). {inicio, fim, inicio_efetivo, parcial,
   * motivo, base_total, n, itens: [{animal_id, codigo_interno, brinco (o em uso no fim do período), sexo, dias, intervalos}]}.
   */
  function permanencia_(L, p, inicio, fim) {
    var r = Timeline.diasPermanencia(L.f.todasAsLinhas(), { inicio: inicio, fim: fim }, { tipo: 'PASTO', ref: p.pasture_id }, { marcoZero: L.marcoZero });
    var itens = r.itens === null ? null : Utils.ordenarPor(r.itens.map(function (x) {
      var g = L.repo.porId('ANIMAIS', x.animal_id);
      // O animal no fim do período (o retrato: o número trocado depois de `fim` não é o daquele período; CONTRATOS, seção 46).
      var a = (g && AnimalService.retratoEm(L, g, fim)) || g || {};
      return { animal_id: x.animal_id, codigo_interno: nulo_(a.codigo_interno), brinco: nulo_(a.brinco), sexo: nulo_(a.sexo), dias: x.dias, intervalos: x.intervalos.map(function (i) { return { inicio: i.inicio, fim: i.fim, dias: i.dias }; }) };
    }), [{ campo: 'dias', desc: true }, 'codigo_interno']);
    return { inicio: r.inicio, fim: r.fim, inicio_efetivo: r.inicio_efetivo, parcial: r.parcial, motivo: r.motivo, base_total: r.base_total, n: r.n, itens: itens };
  }
  function leiturasConsulta_() {
    return Utils.unicos(AnimalService.leituras().concat(['PROPRIEDADES', 'PARCEIROS']));
  }
  function dataConsulta_(L, data) {
    var d = vazio_(data) ? L.hoje : data;
    if (!Utils.dataValida(d)) throw Validation.erro('VALIDATION', 'Informe uma data válida (aaaa-mm-dd).', [Validation.detalhe({ codigo: 'FORMATO_INVALIDO', campo: 'data', mensagem: 'Data inválida.' })]);
    if (d > L.hoje) throw Validation.erro('VALIDATION', 'A data ' + Timeline.dataBr(d) + ' ainda não chegou.', [Validation.detalhe({ codigo: 'DATA_FUTURA', campo: 'data', mensagem: 'Data futura.' })]);
    return d;
  }
  /**
   * Consulta `pasto.painel`: a composição do pasto numa data (08, seção 3: "posição em [data]"; a data histórica é da
   * Fase 2). dados: {pasture_id, data? (padrão hoje; composição ao fim do dia D, a partir do marco zero),
   * periodo_inicio?, periodo_fim? (os dois juntos: dias de permanência de cada animal no pasto no período, até hoje)}.
   * Devolve o cabeçalho do pasto + {data, motivo, cabecas, machos, femeas, por_categoria, sem_categoria,
   * peso_vivo_total, peso_medio, ua (com partes pesada / pesagem_vencida / sem_pesagem, sem_peso e rótulo da
   * estimativa), ua_ha, capacidade, ocupacao_pct, acima_da_capacidade, animais (quem estava: categoria, idade e peso
   * vigente em D, `no_pasto_desde` e `no_rebanho_desde`), permanencia (só com o período), parametros}. Indicadores na
   * forma {valor, motivo, n}. NOT_FOUND para pasto inexistente; VALIDATION para data inválida ou futura e período
   * incompleto, invertido ou que termina depois de hoje.
   */
  function consultaPainel(dados) {
    var d = dados || {};
    return {
      rota: 'pasto.painel', dados: d, reads: leiturasConsulta_(), acessoCru: true,
      tratador: function (tx) {
        var L = AnimalService.leitor(tx);
        var data = dataConsulta_(L, d.data);
        var p = vazio_(d.pasture_id) ? null : tx.repo.porId('PASTOS', d.pasture_id);
        if (!p) throw Validation.erro('NOT_FOUND', 'Pasto não encontrado. Atualize a tela e tente de novo.');
        var comPeriodo = !vazio_(d.periodo_inicio) || !vazio_(d.periodo_fim);
        if (comPeriodo && (vazio_(d.periodo_inicio) || vazio_(d.periodo_fim))) {
          throw Validation.erro('VALIDATION', 'Para os dias de permanência, informe o início e o fim do período.', [Validation.detalhe({ codigo: 'CAMPO_OBRIGATORIO', campo: vazio_(d.periodo_inicio) ? 'periodo_inicio' : 'periodo_fim', mensagem: 'Período incompleto.' })]);
        }
        if (comPeriodo && Utils.dataValida(d.periodo_fim) && d.periodo_fim > L.hoje) {
          throw Validation.erro('VALIDATION', 'O período dos dias de permanência vai até hoje no máximo (' + Timeline.dataBr(L.hoje) + ').', [Validation.detalhe({ codigo: 'DATA_FUTURA', campo: 'periodo_fim', mensagem: 'Data futura.' })]);
        }
        var out = painel_(L, p, data, InventoryService.presentes(L, data), true);
        if (comPeriodo) out.permanencia = permanencia_(L, p, d.periodo_inicio, d.periodo_fim);
        out.parametros = { ua_peso_kg: L.params.ua_peso_kg, peso_validade_dias: L.params.peso_validade_dias };
        return out;
      },
    };
  }
  /**
   * Consulta `pasto.listar`. filtros: {property_id?, incluir_inativos? (padrão false), data? (padrão hoje: a posição
   * de todos os pastos ao fim do dia D, pelo mesmo replay do painel; antes do marco zero, os nulos com o motivo)}.
   * Cartões: o cabeçalho de cada pasto + cabeças, UA, UA/ha e ocupação (sem a lista de animais), em ordem de nome. Sem os
   * inativos, entra também o pasto desativado depois que tinha animal em D (02, política `escrita`: o histórico continua
   * válido, com a marca de inativo; CONTRATOS, seção 46): as cabeças por pasto da data fecham com o rebanho dela.
   * VALIDATION para data inválida ou futura.
   */
  function consultaListar(filtros) {
    var o = filtros || {};
    return {
      rota: 'pasto.listar', dados: o, reads: leiturasConsulta_(), acessoCru: true,
      tratador: function (tx) {
        var L = AnimalService.leitor(tx);
        return pastosEm(L, dataConsulta_(L, o.data), o).cartoes;
      },
    };
  }
  /**
   * O pasto já estava no cadastro no fim do dia D: o dia em que foi cadastrado (created_at no fuso da fazenda) é até D; sem o
   * registro (ou sem o fuso), sim. A regra única do "cadastro novo não muda o passado" para os pastos (a lista de pastos em D, o
   * relatório 2 e o custo por pasto do período; CONTRATOS, seções 46, 75 e 83).
   */
  function cadastradoAte(p, data, fuso) {
    if (vazio_(p.created_at) || vazio_(fuso)) return true;
    return Utils.hoje(p.created_at, fuso) <= data;
  }
  /**
   * A posição dos pastos ao fim do dia D (a regra única da lista de pastos e do relatório 2, Inventário por pasto; CONTRATOS,
   * seções 46, 72 e 83): os cartões (o cabeçalho de cada pasto + cabeças, machos, fêmeas, peso vivo, UA, UA/ha e ocupação, pela
   * composição de InventoryService.compor e pela `lotacao`), em ordem de nome, dos pastos ativos e dos desativados que tinham
   * animal em D; o pasto vazio em D que só foi cadastrado depois de D fica fora (cadastradoAte; revisão da Fase 5, rodada 1,
   * achado 9), salvo antes do marco zero (os cartões só com o motivo, nada contado). o: {property_id?, incluir_inativos?}. → {presentes (InventoryService.presentes em D, para quem conta os sem pasto
   * pela mesma presença), cartoes}.
   */
  function pastosEm(L, data, o) {
    var f = o || {};
    var pr = InventoryService.presentes(L, data);
    var comAnimais = {};
    (pr.itens || []).forEach(function (x) { if (!vazio_(x.pasture_id)) comAnimais[x.pasture_id] = true; });
    var fuso = L.tx && L.tx.ctx ? L.tx.ctx.fuso : null;
    var pastos = L.repo.vigentes('PASTOS').filter(function (p) {
      if (!vazio_(f.property_id) && p.property_id !== f.property_id) return false;
      if (comAnimais[p.pasture_id] === true) return true;
      // O pasto vazio em D cadastrado depois de D não existia em D (cadastro novo não muda o passado). Antes do marco zero nada é
      // contado: cada pasto vem com o motivo (ANTERIOR_AO_MARCO_ZERO), sem número a mudar.
      if (!pr.motivo && !cadastradoAte(p, data, fuso)) return false;
      return f.incluir_inativos === true || p.status === 'ATIVO';
    });
    return { presentes: pr, cartoes: Utils.ordenarPor(pastos, ['nome', 'pasture_id']).map(function (p) { return painel_(L, p, data, pr, false); }) };
  }

  function salvarPropriedade(ctx, pedido) { return UnitOfWork.run(ctx, comandoSalvarPropriedade(pedido)); }
  function salvarPasto(ctx, pedido) { return UnitOfWork.run(ctx, comandoSalvarPasto(pedido)); }
  function listar(ctx, filtros) { return UnitOfWork.read(ctx, consultaListar(filtros)); }
  function painel(ctx, dados) { return UnitOfWork.read(ctx, consultaPainel(dados)); }

  /**
   * O rótulo único do pasto (ESPECIFICACAO, seção 21: o nome se repete só em propriedades diferentes): o nome, e, quando outro pasto
   * (que vale) tem o mesmo nome, a propriedade entre parênteses ("Pasto A (Retiro)"). A regra do filtro (85.9), das células e dos
   * grupos dos relatórios e do G4 do painel, numa função só (revisão da Fase 5, rodada 4, achados 5 e 6; CONTRATOS, seção 86.5).
   * `repo`: o repositório da leitura (PASTOS e, para o nome da propriedade, PROPRIEDADES); `pasto`: a linha do pasto (ou null).
   */
  function rotulo(repo, pasto) {
    if (!pasto) return null;
    var chave = Utils.normalizarTexto(pasto.nome || '');
    var repetido = repo.vigentes('PASTOS').some(function (x) { return x.pasture_id !== pasto.pasture_id && Utils.normalizarTexto(x.nome || '') === chave; });
    var pr = repetido && !vazio_(pasto.property_id) && repo.carregada('PROPRIEDADES') ? repo.porId('PROPRIEDADES', pasto.property_id) : null;
    return pr ? pasto.nome + ' (' + pr.nome + ')' : nulo_(pasto.nome);
  }

  return {
    rotulo: rotulo,
    lotacao: lotacao,
    comandoSalvarPropriedade: comandoSalvarPropriedade,
    comandoSalvarPasto: comandoSalvarPasto,
    pastosEm: pastosEm,
    cadastradoAte: cadastradoAte,
    leiturasConsulta: leiturasConsulta_,
    consultaListar: consultaListar,
    consultaPainel: consultaPainel,
    salvarPropriedade: salvarPropriedade,
    salvarPasto: salvarPasto,
    listar: listar,
    painel: painel,
  };
})();
