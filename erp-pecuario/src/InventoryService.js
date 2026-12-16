/**
 * InventoryService — posição do rebanho hoje e na data D (desenho-base 4.3: inventário em D = Σ efeito das linhas
 * vigentes até D, a partir do marco zero), o período e os fluxos que o painel da tela Início usa (DashboardService;
 * CONTRATOS, seção 73) e alertas da Fase 1 (desenho-base, seção 6; RN-005, RN-098, RN-107).
 *
 * Contrato P9: dado ausente nunca vira zero. Antes do marco zero (ou sem ele) os números voltam `null` com o
 * `motivo` (ANTERIOR_AO_MARCO_ZERO, DADOS_INSUFICIENTES). Puro: lê pelo leitor do AnimalService.
 */
var InventoryService = (function () {
  /** Alertas entregues até a Fase 2 (lista fechada do desenho-base, seção 6, no recorte das fases entregues). */
  var ALERTAS = ['ATIVO_SEM_PASTO', 'SEM_BRINCO', 'SEM_CATEGORIA', 'NAO_LOCALIZADO', 'SANITARIO_VENCIDO', 'SANITARIO_PROXIMO', 'EM_CARENCIA', 'PARTO_PREVISTO', 'PRENHEZ_VENCIDA', 'BACKUP_ATRASADO', 'INTEGRIDADE_COM_ERRO', 'IMPORTACAO_INCOMPLETA',
    // Fase 4, E4.7: os alertas financeiros (Caixa.ALERTAS).
    'PARCELA_VENCIDA', 'PARCELA_A_VENCER', 'SALDO_PROJETADO_NEGATIVO', 'RATEIO_DESATUALIZADO', 'LANCAMENTO_SEM_CONTA'];
  var DIA_MS = 86400000;
  var CHAVE_GRUPOS = 'presenca:grupos'; // a memória do leitor com as linhas agrupadas por animal (gruposDePresenca_)
  /**
   * Tipos cujas linhas são movimento ou saída: o elegível em D é quem está no rebanho ao fim do dia (depois das saídas
   * de D). Nos demais tipos de animais do rebanho (fatos: parto, identificação, marcação e, nas fases seguintes, pesagem,
   * sanidade...) vale quem esteve no rebanho em algum momento de D — o dia da saída conta (RN-017), como na validação.
   */
  var MOVIMENTO_OU_SAIDA = ['TRANSFERENCIA', 'VENDA', 'MORTE', 'DESCARTE'];
  var SEXOS = ['M', 'F'];
  /** Filtros da posição e do painel (07, seção 9): Pr, Pa, S e C. */
  var FILTROS = ['property_id', 'pasture_id', 'sexo', 'category_id'];

  function vazio_(v) {
    return v === null || v === undefined || v === '';
  }
  function arred_(v, casas) {
    return v === null ? null : Utils.arredondar(v, casas);
  }
  function indicador_(valor, motivo, n, extra) {
    var o = { valor: valor, motivo: valor === null ? motivo || 'DADOS_INSUFICIENTES' : null, n: n };
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    return o;
  }
  function nulo_(v) {
    return vazio_(v) ? null : v;
  }
  function leituras() {
    return AnimalService.leituras();
  }
  function leiturasPosicao_() {
    return Utils.unicos(leituras().concat(['PROPRIEDADES']));
  }
  function conferirData_(L, data, campo) {
    var c = campo || 'data';
    var d = vazio_(data) ? L.hoje : data;
    if (!Utils.dataValida(d)) throw Validation.erro('VALIDATION', 'Informe uma data válida (aaaa-mm-dd).', [Validation.detalhe({ codigo: 'FORMATO_INVALIDO', campo: c, mensagem: 'Data inválida.' })]);
    if (d > L.hoje) throw Validation.erro('VALIDATION', 'A data ' + Timeline.dataBr(d) + ' ainda não chegou: a posição do rebanho é de hoje ou de um dia passado.', [Validation.detalhe({ codigo: 'DATA_FUTURA', campo: c, mensagem: 'Data futura.' })]);
    return d;
  }

  // ------------------------------------------------------------------ filtros ----
  /**
   * Filtros da posição e da visão geral (07, seção 9: Pr, Pa, S e C): {property_id?, pasture_id?, sexo?, category_id?}.
   * Pasto e categoria são os do animal na data (na posição, o fim do dia D; no fluxo, o dia do evento, com o pasto de
   * destino na entrada e o de origem na saída). Filtro inexistente → NOT_FOUND; sexo fora de M/F → VALIDATION.
   */
  function lerFiltros_(L, d) {
    var f = {};
    if (!vazio_(d.sexo)) {
      if (SEXOS.indexOf(d.sexo) < 0) throw Validation.erro('VALIDATION', 'Escolha o sexo: macho ou fêmea.', [Validation.detalhe({ codigo: 'VALOR_FORA_DA_LISTA', campo: 'sexo', mensagem: 'Sexo inválido.' })]);
      f.sexo = d.sexo;
    }
    if (!vazio_(d.pasture_id)) {
      if (!L.f.pasto(d.pasture_id)) throw Validation.erro('NOT_FOUND', 'Pasto não encontrado. Atualize a tela e tente de novo.');
      f.pasture_id = d.pasture_id;
    }
    if (!vazio_(d.property_id)) {
      if (!L.repo.porId('PROPRIEDADES', d.property_id)) throw Validation.erro('NOT_FOUND', 'Propriedade não encontrada. Atualize a tela e tente de novo.');
      f.property_id = d.property_id;
    }
    if (!vazio_(d.category_id)) {
      if (!L.categoriaPorId[d.category_id]) throw Validation.erro('NOT_FOUND', 'Categoria não encontrada. Atualize a tela e tente de novo.');
      f.category_id = d.category_id;
    }
    return f;
  }
  function temFiltro_(f) {
    return FILTROS.some(function (k) { return !vazio_(f[k]); });
  }
  /** Propriedade do animal no lugar dado: a do pasto; sem pasto, a do evento que o pôs lá (a entrada). */
  function propriedadeDe_(L, pastureId, eventId) {
    var p = L.f.pasto(pastureId);
    if (p) return p.property_id;
    var ev = vazio_(eventId) ? null : L.f.evento(eventId);
    return ev ? nulo_(ev.property_id) : null;
  }
  /** O item ({animal, pasture_id, property_id}) casa com os filtros na data, menos os listados em `ignorar`. */
  function casa_(L, f, x, data, ignorar) {
    var ig = ignorar || [];
    var usa = function (k) { return !vazio_(f[k]) && ig.indexOf(k) < 0; };
    if (usa('sexo') && semData_(x).sexo !== f.sexo) return false;
    if (usa('pasture_id') && x.pasture_id !== f.pasture_id) return false;
    if (usa('property_id') && x.property_id !== f.property_id) return false;
    if (usa('category_id')) {
      var c = AnimalService.categoriaEm(L, semData_(x), data);
      if (!c || c.category_id !== f.category_id) return false;
    }
    return true;
  }

  // ------------------------------------------------------------------ presença e composição ----
  /**
   * Animais no rebanho ao fim do dia D, pela linha do tempo (Timeline.presentesEm, o replay das linhas vigentes):
   * {motivo, itens: [{animal, registro, pasture_id, property_id, no_rebanho_desde, no_pasto_desde}]} (ordem de código
   * interno). `animal` é o animal como estava em D (AnimalService.retratoEm: brinco, situação reprodutiva, marcas, peso e
   * cria ao pé daquele dia; CONTRATOS, seção 46), e `registro` a projeção de hoje (o que a consulta mostra como "hoje").
   * Sem marco zero → DADOS_INSUFICIENTES; D antes dele → ANTERIOR_AO_MARCO_ZERO (itens null).
   */
  function presentes(L, data) {
    // Fase 5, E5.1: o painel liga a memória por leitor (`L.memoPresentes`), para o G1 e o G9 não refazerem a presença do mesmo
    // fim de mês (CONTRATOS, seção 73); quem a liga só lê os itens, nunca os altera.
    if (L.memoPresentes && L.memoPresentes[data]) return L.memoPresentes[data];
    var out = presentesSemMemoria_(L, data);
    if (L.memoPresentes) L.memoPresentes[data] = out;
    return out;
  }
  /**
   * As linhas da fonte agrupadas por animal (Timeline.grupos), uma vez por leitor e lista de linhas (E5.5): a série mensal do
   * painel e os rateios conferidos no alerta pedem a presença em muitas datas sobre as mesmas linhas. A lista da fonte é a mesma
   * enquanto a fonte vive (Timeline.fonte guarda `todasAsLinhas`); outra lista (outra fonte), outro agrupamento.
   */
  function gruposDePresenca_(L) {
    var linhas = L.f.todasAsLinhas();
    var guardado = L.memo ? L.memo[CHAVE_GRUPOS] : null;
    if (guardado && guardado.linhas === linhas) return guardado.grupos;
    var gr = Timeline.grupos(linhas);
    if (L.memo) L.memo[CHAVE_GRUPOS] = { linhas: linhas, grupos: gr };
    return gr;
  }
  function presentesSemMemoria_(L, data) {
    var pr = Timeline.presentesEmGrupos(function () { return gruposDePresenca_(L); }, data, L.marcoZero);
    if (pr.motivo) return { motivo: pr.motivo, itens: null };
    var itens = [];
    pr.itens.forEach(function (x) {
      var a = L.repo.porId('ANIMAIS', x.animal_id);
      if (!a) return;
      itens.push(itemPresente_(L, a, data, {
        pasture_id: x.pasture_id, property_id: propriedadeDe_(L, x.pasture_id, x.entrada ? x.entrada.event_id : null),
        no_rebanho_desde: x.no_rebanho_desde, no_pasto_desde: x.no_pasto_desde,
      }));
    });
    return { motivo: null, itens: Utils.ordenarPor(itens, function (x) { return x.registro.codigo_interno; }) };
  }
  /**
   * O saldo inicial: os animais que entraram pela ENTRADA_INICIAL do marco zero, no lugar logo depois dela (Timeline.passos: o
   * estado depois do passo da entrada, antes de qualquer outro fato do dia), com a mesma forma de `presentes` (o retrato em D0).
   * O início do período que começa no marco zero, a fonte única do relatório 9 (ReportSources.inicioDoPeriodo_) e do 13
   * (`mortalidade`): quem morre, é vendido ou muda de pasto no próprio marco zero estava no início; quem chega a um pasto nele é
   * entrada (revisão da Fase 5, rodada 4, achado 1; CONTRATOS, seção 86.1). Sem marco zero → DADOS_INSUFICIENTES.
   */
  function rebanhoInicial(L) {
    if (vazio_(L.marcoZero)) return { motivo: 'DADOS_INSUFICIENTES', itens: null };
    var porAnimal = Utils.agruparPor(L.f.todasAsLinhas(), 'animal_id');
    var itens = [];
    Object.keys(porAnimal).forEach(function (id) {
      var a = L.repo.porId('ANIMAIS', id);
      if (!a) return;
      Timeline.passos(porAnimal[id]).forEach(function (p) {
        if (p.linha.event_date !== L.marcoZero || p.linha.event_type !== 'ENTRADA_INICIAL' || p.antes.presente || !p.depois.presente) return;
        var e = p.depois;
        itens.push(itemPresente_(L, a, L.marcoZero, {
          pasture_id: e.pasture_id, property_id: propriedadeDe_(L, e.pasture_id, e.entrada ? e.entrada.event_id : null),
          no_rebanho_desde: L.marcoZero, no_pasto_desde: L.marcoZero,
        }));
      });
    });
    return { motivo: null, itens: Utils.ordenarPor(itens, function (x) { return x.registro.codigo_interno; }) };
  }
  /**
   * Um item de presença em D: `registro` (a projeção de hoje) e `animal` (o retrato em D), calculado na primeira leitura e
   * guardado no item. Quem só conta cabeças, sexo, categoria e peso em D (a posição, os cartões dos pastos, a série mensal
   * da visão geral, os grupos do desempenho) lê `registro`: o sexo e o código não mudam com a data, e a categoria e o peso
   * em D saem da linha do tempo (AnimalService.categoriaEm, pesoVigente), não dos campos do objeto; quem descreve o animal
   * naquele dia (brinco, situação, cria ao pé) lê `animal` e paga o retrato só dos animais que mostra.
   */
  function itemPresente_(L, a, data, campos) {
    var retrato = null;
    campos.registro = a;
    Object.defineProperty(campos, 'animal', {
      enumerable: true,
      get: function () { if (!retrato) retrato = AnimalService.retratoEm(L, a, data) || a; return retrato; },
    });
    return campos;
  }
  /**
   * O animal do item para o que não depende da data (o código, o sexo; a categoria e o peso em D, que saem da linha do
   * tempo): a projeção do item de presença (`registro`, sem calcular o retrato) ou o animal do item montado por quem chama.
   */
  function semData_(x) {
    return x.registro || x.animal;
  }
  /**
   * Animais no rebanho em algum momento do dia D (o dia da entrada e o da saída contam: RN-017), com o pasto em que
   * estavam antes das saídas do dia (Timeline.pastoAntesDaSaida): os que podem receber um fato datado de D. Mesma
   * forma e mesmos motivos de `presentes` (o animal, o retrato no fim do dia D).
   */
  function presentesNoDia(L, data) {
    if (vazio_(L.marcoZero)) return { motivo: 'DADOS_INSUFICIENTES', itens: null };
    if (data < L.marcoZero) return { motivo: 'ANTERIOR_AO_MARCO_ZERO', itens: null };
    var porAnimal = Utils.agruparPor(L.f.todasAsLinhas(), 'animal_id');
    var itens = [];
    Object.keys(porAnimal).forEach(function (id) {
      var p = Timeline.pastoAntesDaSaida(porAnimal[id], data, L.marcoZero);
      if (!p.presente) return;
      var a = L.repo.porId('ANIMAIS', id);
      if (a) itens.push(itemPresente_(L, a, data, { pasture_id: p.pasture_id }));
    });
    return { motivo: null, itens: Utils.ordenarPor(itens, function (x) { return x.registro.codigo_interno; }) };
  }
  /** Cabeças por categoria em D (em ordem de prioridade) e as sem categoria: {por_categoria, sem_categoria}. */
  function contarCategorias_(L, itens, data) {
    var cats = {};
    var sem = 0;
    itens.forEach(function (x) {
      var cat = AnimalService.categoriaEm(L, semData_(x), data);
      if (!cat) { sem++; return; }
      var c = cats[cat.category_id] = cats[cat.category_id] || { category_id: cat.category_id, codigo: cat.codigo, nome: cat.nome, cabecas: 0 };
      c.cabecas++;
    });
    var lista = Utils.ordenarPor(Object.keys(cats).map(function (k) { return cats[k]; }), function (c) {
      var def = L.categoriaPorId[c.category_id];
      return def && typeof def.prioridade === 'number' ? def.prioridade : 0;
    });
    return { por_categoria: lista, sem_categoria: sem };
  }
  /**
   * Composição de um grupo de animais em D: cabeças, machos, fêmeas, categorias (calculadas em D), peso vivo total,
   * peso médio e UA com o peso vigente em D (desenho-base, seção 6; 07, seção 8.2: o último peso conhecido até D — o
   * da entrada, da compra, do nascimento e, na Fase 3, das pesagens —, dentro da validade; vencido ou ausente, o
   * peso de referência da categoria, estimado). UA = Σ peso vigente ÷ `ua_peso_kg`; a parte estimada vem separada em
   * "sem pesagem" e "pesagem vencida"; cabeça sem peso nenhum fica fora da UA e do peso médio e é contada. Grupo
   * vazio → peso vivo e UA zero de verdade (peso médio null); cabeças sem nenhum peso → null (DADOS_INSUFICIENTES).
   * opcoes: {animais: true} inclui a lista por animal (com `no_pasto_desde` e `no_rebanho_desde` quando o item traz).
   */
  function compor(L, itens, data, opcoes) {
    var o = opcoes || {};
    var r = { cabecas: itens.length, machos: 0, femeas: 0 };
    var partes = { pesada: { cabecas: 0, peso_kg: 0 }, estimativa_visual: { cabecas: 0, peso_kg: 0 }, pesagem_vencida: { cabecas: 0, peso_kg: 0 }, sem_pesagem: { cabecas: 0, peso_kg: 0 } };
    var semPeso = 0;
    var lista = [];
    itens.forEach(function (x) {
      // As contas pelo que não depende da data (o retrato em D só para a lista, que mostra o brinco daquele dia).
      var a = semData_(x);
      if (a.sexo === 'M') r.machos++;
      else if (a.sexo === 'F') r.femeas++;
      var cat = AnimalService.categoriaEm(L, a, data);
      var pv = AnimalService.pesoVigente(L, a, data, cat);
      if (pv.situacao === 'PESADO') { partes.pesada.cabecas++; partes.pesada.peso_kg += pv.kg; }
      else if (pv.situacao === 'ESTIMATIVA_VISUAL') { partes.estimativa_visual.cabecas++; partes.estimativa_visual.peso_kg += pv.kg; }
      else if (pv.situacao === 'PESAGEM_VENCIDA') { partes.pesagem_vencida.cabecas++; partes.pesagem_vencida.peso_kg += pv.kg; }
      else if (pv.situacao === 'SEM_PESAGEM') { partes.sem_pesagem.cabecas++; partes.sem_pesagem.peso_kg += pv.kg; }
      else semPeso++;
      if (o.animais) {
        var em = x.animal;
        lista.push({
          animal_id: em.animal_id, codigo_interno: em.codigo_interno, brinco: em.brinco || null, sexo: em.sexo || null, idade_meses: AnimalService.idadeEm(em, data),
          categoria_id: cat ? cat.category_id : null, pasture_id: x.pasture_id, peso: pv,
          no_pasto_desde: x.no_pasto_desde || null, no_rebanho_desde: x.no_rebanho_desde || null,
        });
      }
    });
    var cats = contarCategorias_(L, itens, data);
    r.por_categoria = cats.por_categoria;
    r.sem_categoria = cats.sem_categoria;
    var comPeso = r.cabecas - semPeso;
    var total = partes.pesada.peso_kg + partes.estimativa_visual.peso_kg + partes.pesagem_vencida.peso_kg + partes.sem_pesagem.peso_kg;
    var estimadas = partes.estimativa_visual.cabecas + partes.pesagem_vencida.cabecas + partes.sem_pesagem.cabecas;
    var uaKg = L.params.ua_peso_kg;
    var valorPeso = r.cabecas === 0 ? 0 : comPeso === 0 ? null : arred_(total, 1);
    r.peso_vivo_total = indicador_(valorPeso, 'DADOS_INSUFICIENTES', comPeso, { estimado: estimadas > 0, unidade: 'kg', sem_peso: semPeso });
    r.peso_medio = indicador_(comPeso === 0 ? null : arred_(total / comPeso, 1), 'DADOS_INSUFICIENTES', comPeso, {
      estimado: estimadas > 0, pct_estimado: comPeso === 0 ? null : arred_(estimadas / comPeso * 100, 1), unidade: 'kg',
    });
    var ua = valorPeso === null ? null : typeof uaKg === 'number' && uaKg > 0 ? arred_(total / uaKg, 2) : null;
    Object.keys(partes).forEach(function (k) {
      partes[k].peso_kg = arred_(partes[k].peso_kg, 1);
      partes[k].ua = typeof uaKg === 'number' && uaKg > 0 ? arred_(partes[k].peso_kg / uaKg, 2) : null;
    });
    var rotulo = null;
    if (estimadas > 0) {
      var trechos = [];
      if (partes.estimativa_visual.cabecas) trechos.push(partes.estimativa_visual.cabecas + ' cabeça(s) por estimativa visual');
      if (partes.sem_pesagem.cabecas) trechos.push(partes.sem_pesagem.cabecas + ' cabeça(s) sem pesagem, pelo peso de referência da categoria');
      if (partes.pesagem_vencida.cabecas) trechos.push(partes.pesagem_vencida.cabecas + ' com pesagem vencida (mais de ' + L.params.peso_validade_dias + ' dias)');
      rotulo = 'UA estimada em parte: ' + trechos.join(' e ') + '.';
    }
    if (semPeso > 0) rotulo = (rotulo ? rotulo + ' ' : '') + semPeso + ' cabeça(s) sem peso ficaram fora da UA.';
    r.ua = indicador_(ua, valorPeso === null ? 'DADOS_INSUFICIENTES' : 'SEM_VALOR_DE_REFERENCIA', comPeso, {
      estimado: estimadas > 0, ua_peso_kg: typeof uaKg === 'number' ? uaKg : null, partes: partes, sem_peso: semPeso, rotulo: rotulo,
    });
    if (o.animais) r.animais = lista;
    return r;
  }

  // ------------------------------------------------------------------ posição ----
  function porPasto_(L, itens) {
    var g = {};
    var sem = 0;
    itens.forEach(function (x) {
      if (vazio_(x.pasture_id)) { sem++; return; }
      g[x.pasture_id] = (g[x.pasture_id] || 0) + 1;
    });
    var lista = Object.keys(g).map(function (id) {
      var p = L.f.pasto(id);
      return { pasture_id: id, nome: p ? p.nome : null, cabecas: g[id] };
    });
    return { lista: Utils.ordenarPor(lista, ['nome', 'pasture_id']), sem: sem };
  }
  /** Etiquetas do tratamento E (07, seção 9): o item ignora o filtro e diz isso. */
  function etiquetasPosicao_(f) {
    var e = {};
    if (!vazio_(f.sexo)) e.por_sexo = 'todos os sexos';
    if (!vazio_(f.pasture_id)) e.por_pasto = 'todos os pastos';
    if (!vazio_(f.category_id)) e.por_categoria = 'todas as categorias';
    if (temFiltro_(f)) e.por_situacao = 'rebanho inteiro, sem os filtros';
    return e;
  }
  /**
   * Posição do rebanho ao fim do dia D (padrão hoje; 04, seção 5.2 (v); 07, seção 9, itens 1 a 3, 8 a 10, 15 e 16):
   * {data, marco_zero, motivo, filtros, etiquetas, cabecas, por_sexo: {M, F}, por_pasto: [{pasture_id, nome,
   * cabecas}], sem_pasto, por_categoria: [{category_id, codigo, nome, cabecas}], sem_categoria, peso_vivo_total, ua,
   * peso_medio, por_situacao: {ATIVO, VENDIDO, MORTO, DESCARTADO, BAIXADO_AJUSTE}}. Os filtros (`lerFiltros_`) valem
   * para cabeças, peso e UA; por sexo ignora o de sexo, por pasto o de pasto e por categoria o de categoria (tratamento
   * E, com etiqueta); a situação na data é a do rebanho inteiro (quem já tinha entrado até D). Antes do marco zero:
   * tudo null, com o motivo. Sempre recalculada dos eventos vigentes hoje: um estorno muda o passado.
   */
  function posicao(L, data, filtros) {
    var f = filtros || {};
    var pr = presentes(L, data);
    var base = { data: data, marco_zero: L.marcoZero || null, motivo: pr.motivo, filtros: Utils.clonar(f), etiquetas: etiquetasPosicao_(f) };
    if (pr.motivo) {
      ['cabecas', 'por_sexo', 'por_pasto', 'sem_pasto', 'por_categoria', 'sem_categoria', 'por_situacao'].forEach(function (k) { base[k] = null; });
      base.peso_vivo_total = indicador_(null, pr.motivo, 0);
      base.ua = indicador_(null, pr.motivo, 0);
      base.peso_medio = indicador_(null, pr.motivo, 0);
      return base;
    }
    var itens = pr.itens;
    var c = compor(L, filtrados_(L, itens, f, data), data);
    var sx = itens.filter(function (x) { return casa_(L, f, x, data, ['sexo']); });
    var pp = porPasto_(L, itens.filter(function (x) { return casa_(L, f, x, data, ['pasture_id']); }));
    var cats = contarCategorias_(L, itens.filter(function (x) { return casa_(L, f, x, data, ['category_id']); }), data);
    base.cabecas = c.cabecas;
    base.por_sexo = { M: sx.filter(function (x) { return semData_(x).sexo === 'M'; }).length, F: sx.filter(function (x) { return semData_(x).sexo === 'F'; }).length };
    base.por_pasto = pp.lista;
    base.sem_pasto = pp.sem;
    base.por_categoria = cats.por_categoria;
    base.sem_categoria = cats.sem_categoria;
    base.peso_vivo_total = c.peso_vivo_total;
    base.ua = c.ua;
    base.peso_medio = c.peso_medio;
    base.por_situacao = Timeline.inventario(L.f.todasAsLinhas(), data, L.marcoZero).porSituacao;
    return base;
  }
  /** Os itens de presença que casam com todos os filtros na data: o recorte das cabeças, do peso e da UA da posição. */
  function filtrados_(L, itens, f, data) {
    return itens.filter(function (x) { return casa_(L, f, x, data); });
  }
  /**
   * O inventário em D com os filtros (Pr, Pa, S, C; `lerFiltros`), animal por animal: a fonte do relatório 1, Inventário
   * atual (07, seção 10; CONTRATOS, seção 71). Os animais são os mesmos da posição (`presentes` + o recorte dos filtros, a
   * mesma função) e a composição é a de `compor` com a lista por animal: cabeças, peso vivo e UA saem da mesma conta da
   * posição do rebanho e da Visão geral (fonte única do número). → {data, motivo, composicao: null | compor(...,
   * {animais: true})}. Antes do marco zero, ou sem ele: composicao null, com o motivo.
   */
  function inventarioEm(L, data, filtros) {
    var pr = presentes(L, data);
    if (pr.motivo) return { data: data, motivo: pr.motivo, composicao: null };
    return { data: data, motivo: null, composicao: compor(L, filtrados_(L, pr.itens, filtros || {}, data), data, { animais: true }) };
  }
  /** Um animal na data D: onde estava, desde quando, em que situação, categoria, idade e peso vigente naquele dia. */
  function animalNaData_(L, a, data) {
    var s = Timeline.situacaoEm(L.f.linhas(a.animal_id), data, L.marcoZero);
    var cat = s.presente ? AnimalService.categoriaEm(L, a, data) : null;
    return {
      data: data, animal_id: a.animal_id, presente: s.presente, pasture_id: s.pasture_id, situacao: s.situacao,
      no_rebanho_desde: s.no_rebanho_desde, no_pasto_desde: s.no_pasto_desde, entrada: s.entrada, saida: s.saida,
      sexo: nulo_(a.sexo), idade_meses: s.presente ? AnimalService.idadeEm(a, data) : null,
      categoria: cat ? { category_id: cat.category_id, codigo: cat.codigo, nome: cat.nome, manual: cat.manual } : null,
      peso: s.presente ? AnimalService.pesoVigente(L, a, data, cat) : null, motivo: s.motivo,
    };
  }
  /**
   * Consulta `inventario.posicao`. dados: {data?, property_id?, pasture_id?, sexo?, category_id?} → `posicao`;
   * {data?, animal_id} → o animal na data (`animalNaData_`: {data, animal_id, presente, pasture_id, situacao,
   * no_rebanho_desde, no_pasto_desde, entrada, saida, sexo, idade_meses, categoria, peso, motivo}). Data futura ou
   * inválida e sexo inválido → VALIDATION; animal, pasto, propriedade ou categoria inexistente → NOT_FOUND.
   */
  function consultaPosicao(dados) {
    var d = dados || {};
    return {
      rota: 'inventario.posicao', dados: d, reads: leiturasPosicao_(), acessoCru: true,
      tratador: function (tx) {
        var L = AnimalService.leitor(tx);
        var data = conferirData_(L, d.data);
        if (!vazio_(d.animal_id)) {
          var a = tx.repo.porId('ANIMAIS', d.animal_id);
          if (!a) throw Validation.erro('NOT_FOUND', 'Animal não encontrado.');
          return animalNaData_(L, a, data);
        }
        return posicao(L, data, lerFiltros_(L, d));
      },
    };
  }

  // ------------------------------------------------------------------ período, meses e fluxos (usados pelo painel, DashboardService) ----
  function dois_(n) {
    return (n < 10 ? '0' : '') + n;
  }
  /** Primeiro dia do mês `n` meses antes do mês da data. */
  function inicioDoMes_(data, n) {
    var ano = Number(data.slice(0, 4));
    var mes = Number(data.slice(5, 7)) - (n || 0);
    while (mes < 1) { mes += 12; ano--; }
    return String(ano) + '-' + dois_(mes) + '-01';
  }
  /** Meses que o período toca: [{mes: 'aaaa-mm', inicio, fim}], recortados ao período. */
  function meses_(inicio, fim) {
    var out = [];
    var m = inicioDoMes_(inicio, 0);
    while (m <= fim) {
      var prox = Utils.somaDias(m, 32).slice(0, 8) + '01';
      var ultimo = Utils.somaDias(prox, -1);
      out.push({ mes: m.slice(0, 7), inicio: m < inicio ? inicio : m, fim: ultimo > fim ? fim : ultimo });
      m = prox;
    }
    return out;
  }
  /**
   * Período da visão geral (07, seção 9: Di e Df; 08, seção 11: padrão = os últimos 12 meses, do primeiro dia do mês
   * 11 meses antes do de Df até Df; Df padrão = hoje). Df futura, data inválida ou início depois do fim → VALIDATION.
   * Devolve {inicio, fim, inicio_efetivo, parcial, motivo}: Df antes do marco zero → ANTERIOR_AO_MARCO_ZERO; sem marco
   * zero → DADOS_INSUFICIENTES; período que começa antes dele conta os fluxos dele em diante (`parcial`).
   */
  function periodo_(L, d) {
    var fim = conferirData_(L, d.data_fim, 'data_fim');
    var inicio = vazio_(d.data_inicio) ? inicioDoMes_(fim, 11) : d.data_inicio;
    if (!Utils.dataValida(inicio)) throw Validation.erro('VALIDATION', 'Informe uma data de início válida (aaaa-mm-dd).', [Validation.detalhe({ codigo: 'FORMATO_INVALIDO', campo: 'data_inicio', mensagem: 'Data inválida.' })]);
    if (inicio > fim) throw Validation.erro('VALIDATION', 'O início do período (' + Timeline.dataBr(inicio) + ') é depois do fim (' + Timeline.dataBr(fim) + ').', [Validation.detalhe({ codigo: 'FAIXA_INVALIDA', campo: 'data_inicio', mensagem: 'Período invertido.' })]);
    var out = { inicio: inicio, fim: fim, inicio_efetivo: inicio, parcial: false, motivo: null };
    if (vazio_(L.marcoZero)) out.motivo = 'DADOS_INSUFICIENTES';
    else if (fim < L.marcoZero) out.motivo = 'ANTERIOR_AO_MARCO_ZERO';
    else if (inicio < L.marcoZero) { out.inicio_efetivo = L.marcoZero; out.parcial = true; }
    return out;
  }
  /**
   * Linhas de fluxo do período (07, seção 9, itens 4 a 7): cada linha vigente de NASCIMENTO (cria nascida viva),
   * COMPRA (entrada), VENDA, MORTE, DESCARTE e baixa na contagem (saídas), de D0 em diante, com o animal, o pasto
   * (destino na entrada, origem na saída) e a propriedade do dia do evento, filtradas. [{tipo, data, mes, event_id,
   * valor (o que coube ao animal no lançamento principal: compra dos animais ou receita da venda, pelas alocações
   * vigentes; desenho-base §7: valor_individual é só base de rateio)}].
   */
  function fluxos_(L, periodo, f) {
    var out = [];
    var porEvento = {};
    function valor(l, tipo) {
      if (!COM_VALOR[tipo]) return null;
      if (!porEvento[l.event_id]) porEvento[l.event_id] = valoresDoPrincipal_(L, l.event_id, tipo, periodo.fim);
      var v = porEvento[l.event_id][l.animal_id];
      return typeof v === 'number' ? v : null;
    }
    L.f.todasAsLinhas().forEach(function (l) {
      if (l.pre_marco_zero || l.event_date < periodo.inicio_efetivo || l.event_date > periodo.fim) return;
      var tipo = null;
      if (l.efeito === 1 && l.event_type === 'NASCIMENTO' && l.papel === 'CRIA') tipo = 'nascimentos';
      else if (l.efeito === 1 && l.event_type === 'COMPRA') tipo = 'compras';
      else if (l.efeito === -1 && l.event_type === 'VENDA') tipo = 'vendas';
      else if (l.efeito === -1 && l.event_type === 'MORTE') tipo = 'mortes';
      else if (l.efeito === -1 && l.event_type === 'DESCARTE') tipo = 'descartes';
      else if (l.efeito === -1 && l.event_type === 'AJUSTE_INVENTARIO' && l.event_subtype === 'DIVERGENCIA_CONTAGEM') tipo = 'baixas_contagem';
      if (!tipo) return;
      var a = L.repo.porId('ANIMAIS', l.animal_id);
      if (!a) return;
      var pasto = l.efeito === 1 ? l.pasto_destino_id
        : !vazio_(l.pasto_origem_id) ? l.pasto_origem_id : Timeline.pastoAntesDaSaida(L.f.linhas(l.animal_id), l.event_date, L.marcoZero).pasture_id;
      var x = { animal: a, pasture_id: nulo_(pasto), property_id: propriedadeDe_(L, pasto, l.event_id) };
      if (!casa_(L, f, x, l.event_date)) return;
      out.push({ tipo: tipo, data: l.event_date, mes: l.event_date.slice(0, 7), event_id: l.event_id, valor: valor(l, tipo), animal_id: l.animal_id, pasture_id: x.pasture_id, property_id: x.property_id });
    });
    return out;
  }
  /**
   * Mortalidade de P (07, seção 8.4; o relatório 13): as mortes do período no recorte — as mesmas do painel (item 7, `fluxos_`:
   * o pasto de origem, a propriedade e a categoria no dia da morte) — e a taxa = mortes ÷ (cabeças no início de P + entradas em
   * P), em %, 2 casas. As cabeças no início são as do recorte no fim da véspera do início (com P começando no marco zero, o rebanho
   * inicial, que entra nele); as entradas, cada passagem de fora para dentro do recorte no período pela linha do tempo
   * (Timeline.passos, a regra do Histórico de movimentações: nascimento, compra, volta e, com o pasto ou a propriedade no filtro, a
   * transferência para dentro). Taxa vazia: P começa antes do marco zero (ANTERIOR_AO_MARCO_ZERO; 07, 8.4), categoria no filtro
   * (FILTRO_NAO_APLICAVEL: a categoria muda com a idade, sem fato, e o recorte não tem entrada contável) ou denominador zero
   * (DADOS_INSUFICIENTES). f: {sexo?, pasture_id?, property_id?, category_id?}. `grupoDe` (opcional): a chave do grupo de cada
   * morte (o relatório 13 agrupa pela causa da baixa); com ele, `grupos: {chave: {mortes, taxa}}` — a taxa de cada grupo com o
   * mesmo denominador e a mesma regra. → {motivo, mortes: [linha de fluxo], inicio, entradas, taxa: {valor, motivo, numerador,
   * denominador, n}, grupos?}.
   */
  function mortalidade(L, periodo, f, grupoDe) {
    var o = f || {};
    if (periodo.motivo) return { motivo: periodo.motivo, mortes: [], inicio: null, entradas: null, taxa: { valor: null, motivo: periodo.motivo, numerador: null, denominador: null, n: 0 }, grupos: grupoDe ? {} : undefined };
    var mortes = fluxos_(L, periodo, o).filter(function (x) { return x.tipo === 'mortes'; });
    var taxaDe = function (num, motivo, den) {
      var v = motivo ? null : arred_(num / den * 100, 2);
      return { valor: v, motivo: v === null ? motivo : null, numerador: num, denominador: den, n: den === null ? 0 : den };
    };
    var fechar = function (inicio, entradas, motivo, den) {
      var out = { motivo: null, mortes: mortes, inicio: inicio, entradas: entradas, taxa: taxaDe(mortes.length, motivo, den) };
      if (grupoDe) {
        out.grupos = {};
        mortes.forEach(function (m) { var k = grupoDe(m); (out.grupos[k] = out.grupos[k] || { mortes: 0 }).mortes++; });
        Object.keys(out.grupos).forEach(function (k) { out.grupos[k].taxa = taxaDe(out.grupos[k].mortes, motivo, den); });
      }
      return out;
    };
    if (periodo.parcial) return fechar(null, null, 'ANTERIOR_AO_MARCO_ZERO', null);
    if (!vazio_(o.category_id)) return fechar(null, null, 'FILTRO_NAO_APLICAVEL', null);
    var recorte = function (e) {
      if (!e.presente) return false;
      var a = { pasture_id: e.pasture_id, property_id: propriedadeDe_(L, e.pasture_id, e.entrada ? e.entrada.event_id : null) };
      if (!vazio_(o.pasture_id) && a.pasture_id !== o.pasture_id) return false;
      if (!vazio_(o.property_id) && a.property_id !== o.property_id) return false;
      return true;
    };
    var vespera = Utils.somaDias(periodo.inicio, -1);
    var inicio = 0;
    if (vespera >= L.marcoZero) {
      presentes(L, vespera).itens.forEach(function (x) { if (casa_(L, o, x, vespera)) inicio++; });
    } else {
      // P começa no marco zero: o início é o saldo inicial (rebanhoInicial, a mesma fonte do relatório 9).
      rebanhoInicial(L).itens.forEach(function (x) { if (casa_(L, o, x, L.marcoZero)) inicio++; });
    }
    var entradas = 0;
    var porAnimal = Utils.agruparPor(L.f.todasAsLinhas(), 'animal_id');
    Object.keys(porAnimal).forEach(function (id) {
      var a = L.repo.porId('ANIMAIS', id);
      if (!a || (!vazio_(o.sexo) && a.sexo !== o.sexo)) return;
      Timeline.passos(porAnimal[id]).forEach(function (p) {
        var d = p.linha.event_date;
        if (d < periodo.inicio || d > periodo.fim) return;
        // P que começa no marco zero: o rebanho inicial é o do início de P (contado acima), não entrada.
        if (!recorte(p.antes) && recorte(p.depois) && !(d === L.marcoZero && p.linha.event_type === 'ENTRADA_INICIAL' && !p.antes.presente)) entradas++;
      });
    });
    var den = inicio + entradas;
    return fechar(inicio, entradas, den > 0 ? null : 'DADOS_INSUFICIENTES', den);
  }
  /**
   * {animal_id: valor alocado} do lançamento principal do evento (conta COMPRA_ANIMAIS na compra, VENDA_ANIMAIS na
   * venda), pelo rateio que valia nele em `data` (o fim do período): o re-rateio (Fase 4, E4.3) muda o valor por animal sem
   * estornar o evento, dali em diante.
   */
  function valoresDoPrincipal_(L, eventId, tipo, data) {
    var codigo = tipo === 'compras' ? FinancialService.CONTAS.COMPRA : FinancialService.CONTAS.VENDA;
    var conta = L.repo.carregada('PLANO_CONTAS') ? L.repo.vigentes('PLANO_CONTAS').filter(function (c) { return c.codigo === codigo; })[0] : null;
    var natureza = tipo === 'compras' ? 'AQUISICAO_ANIMAIS' : 'RECEITA_VENDA_ANIMAIS';
    var fin = L.repo.por('FINANCEIRO', 'event_id', eventId).filter(function (x) {
      return x.status !== 'CANCELADO' && (conta ? x.conta_id === conta.conta_id : x.natureza === natureza);
    })[0];
    var out = {};
    // A alocação sem o valor (a célula vazia, mexida à mão) deixa o animal sem valor: null, nunca zero (R-14; CONTRATOS, 87.k).
    if (fin) alocacoesEm_(L, fin.financial_id, data).forEach(function (a) {
      var v = typeof a.valor_alocado === 'number' ? a.valor_alocado : null;
      out[a.animal_id] = v === null || out[a.animal_id] === null ? null : (out[a.animal_id] || 0) + v;
    });
    return out;
  }
  var TIPOS_FLUXO = ['nascimentos', 'compras', 'vendas', 'mortes', 'descartes', 'baixas_contagem'];
  var COM_VALOR = { compras: true, vendas: true };
  /**
   * A soma dos fluxos por tipo (itens 4 a 7, G6 e G7): {tipo: {cabecas, eventos, motivo}}; na compra e na venda, também `valor` (a soma
   * do que coube a cada cabeça no lançamento principal), `sem_valor` (as cabeças sem valor nele) e `motivo_valor`. A cabeça sem valor
   * não entra como zero (R-14; CONTRATOS, 80.6 e 87.k): nenhuma com valor → `valor` null com SEM_VALOR_NO_EVENTO; parte delas → o
   * valor das que têm, com `sem_valor` e o motivo do que ficou de fora. Sem cabeça, zero é informação. `motivo` (o do período):
   * tudo vazio com ele.
   */
  function somarFluxos_(linhas, motivo) {
    var out = {};
    TIPOS_FLUXO.forEach(function (t) {
      var ls = linhas.filter(function (x) { return x.tipo === t; });
      var item = { cabecas: motivo ? null : ls.length, eventos: motivo ? null : Utils.unicos(ls.map(function (x) { return x.event_id; })).length, motivo: motivo || null };
      if (COM_VALOR[t]) {
        var com = ls.filter(function (x) { return typeof x.valor === 'number'; });
        var sem = ls.length - com.length;
        item.valor = motivo || (sem && !com.length) ? null : com.reduce(function (s, x) { return s + x.valor; }, 0);
        item.sem_valor = motivo ? null : sem;
        item.motivo_valor = motivo || (sem ? 'SEM_VALOR_NO_EVENTO' : null);
      }
      out[t] = item;
    });
    return out;
  }
  /**
   * Alocações do rateio que valia no lançamento na data (03b, RATEIOS; o predicado único do Repository: `alocacoesEm`, pela
   * ordem da cadeia e pela data do rateio — regra de tempo, CONTRATOS, seção 57.2).
   */
  function alocacoesEm_(L, financialId, data) {
    return L.repo.alocacoesEm(financialId, data);
  }
  // ------------------------------------------------------------------ alertas ----
  function pendenciasCadastro_(L) {
    var out = { ATIVO_SEM_PASTO: [], SEM_BRINCO: [], SEM_CATEGORIA: [] };
    L.animais.forEach(function (a) {
      if (a.situacao_cadastral !== 'ATIVO') return;
      if (vazio_(a.pasto_atual_id)) out.ATIVO_SEM_PASTO.push(a.animal_id);
      if (vazio_(a.brinco)) out.SEM_BRINCO.push(a.animal_id);
      if (!AnimalService.categoriaEm(L, a, L.hoje)) out.SEM_CATEGORIA.push(a.animal_id);
    });
    return out;
  }
  /** `dataRef` (Fase 5, E5.4): a data de referência do alerta (o vencimento mais antigo, a previsão, o último backup); sem ela, hoje. */
  function alerta_(codigo, nivel, mensagem, ids, entidade, dataRef) {
    var o = { codigo: codigo, nivel: nivel, mensagem: mensagem, n: ids.length, ids: ids, entidade: entidade };
    if (dataRef !== undefined) o.data_referencia = dataRef;
    return o;
  }
  /** O dia (no fuso da base) de um instante ISO; null sem instante. */
  function diaDo_(L, instante) {
    return vazio_(instante) || !Utils.instanteValido(instante) || vazio_(L.tx.ctx && L.tx.ctx.fuso) ? null : Utils.hoje(instante, L.tx.ctx.fuso);
  }
  function menor_(lista) {
    return lista.reduce(function (m, x) { return vazio_(x) || (m !== null && m <= x) ? m : x; }, null);
  }
  function naoAvaliado_(codigo, mensagem) {
    return { codigo: codigo, motivo: 'DADOS_INSUFICIENTES', mensagem: mensagem };
  }
  /**
   * Alertas da Fase 1 (`alerta.listar`). `estado` vem de quem chama (Maintenance/Api), fora da planilha:
   * {backup: {ultimo_em: instante ISO | null}, integridade: {verificado_em, erros} | null}. Parte ausente do
   * estado não é presumida: o alerta vai para `nao_avaliados` com o motivo (P9).
   * Devolve {data, geradoEm, alertas: [{codigo, nivel (AVISO | ERRO), mensagem, n, ids, entidade}], nao_avaliados}.
   */
  function alertas(L, estado) {
    var e = estado || {};
    var lista = [];
    var nao = [];
    var pend = pendenciasCadastro_(L);
    if (pend.ATIVO_SEM_PASTO.length) lista.push(alerta_('ATIVO_SEM_PASTO', 'AVISO', pend.ATIVO_SEM_PASTO.length + ' animal(is) no rebanho sem pasto informado.', pend.ATIVO_SEM_PASTO, 'ANIMAIS'));
    if (pend.SEM_BRINCO.length) lista.push(alerta_('SEM_BRINCO', 'AVISO', pend.SEM_BRINCO.length + ' animal(is) no rebanho sem brinco.', pend.SEM_BRINCO, 'ANIMAIS'));
    if (pend.SEM_CATEGORIA.length) lista.push(alerta_('SEM_CATEGORIA', 'AVISO', pend.SEM_CATEGORIA.length + ' animal(is) que nenhuma categoria cobre. Confira as categorias nas configurações.', pend.SEM_CATEGORIA, 'ANIMAIS'));
    // Marcação "não localizado" (MARCACAO/NAO_LOCALIZADO): pendência até a baixa na contagem ou a desmarcação.
    var naoLocalizados = L.animais.filter(function (a) { return a.situacao_cadastral === 'ATIVO' && a.nao_localizado === true; }).map(function (a) { return a.animal_id; });
    if (naoLocalizados.length) lista.push(alerta_('NAO_LOCALIZADO', 'AVISO', naoLocalizados.length + ' animal(is) marcado(s) como não localizado(s): confirme a falta (baixa na contagem) ou desmarque quando aparecer(em).', naoLocalizados, 'ANIMAIS'));
    // Sanidade (RN-059; desenho-base, seção 6, alertas): procedimento vencido ou próximo pela agenda de hoje e animais em
    // carência (a mesma conta de `sanidade.agenda`, HealthService.agendaEm).
    var ag = HealthService.agendaEm(L, L.hoje, null);
    var porSit = { VENCIDA: {}, PROXIMA: {} };
    (ag.pendencias || []).forEach(function (p) { porSit[p.situacao][p.animal_id] = true; });
    var vencidos = Object.keys(porSit.VENCIDA);
    var proximos = Object.keys(porSit.PROXIMA).filter(function (id) { return !porSit.VENCIDA[id]; });
    var vencimentoDe = function (sit) { return menor_((ag.pendencias || []).filter(function (p) { return p.situacao === sit; }).map(function (p) { return p.vencimento; })); };
    if (vencidos.length) lista.push(alerta_('SANITARIO_VENCIDO', 'AVISO', ag.resumo.vencidas + ' procedimento(s) sanitário(s) vencido(s) em ' + vencidos.length + ' animal(is). Veja a agenda sanitária.', vencidos, 'ANIMAIS', vencimentoDe('VENCIDA')));
    if (proximos.length || ag.resumo.proximas) {
      var comProxima = Object.keys(porSit.PROXIMA);
      lista.push(alerta_('SANITARIO_PROXIMO', 'AVISO', ag.resumo.proximas + ' procedimento(s) sanitário(s) para os próximos dias em ' + comProxima.length + ' animal(is). Veja a agenda sanitária.', comProxima, 'ANIMAIS', vencimentoDe('PROXIMA')));
    }
    if (ag.carencia && ag.carencia.length) lista.push(alerta_('EM_CARENCIA', 'AVISO', ag.carencia.length + ' animal(is) em carência sanitária hoje: não podem ser abatidos até o fim dela.', ag.carencia.map(function (c) { return c.animal_id; }), 'ANIMAIS', menor_(ag.carencia.map(function (c) { return c.fim; }))));
    // Sem a presença de hoje (sem o marco zero), a agenda não é calculada: o alerta sanitário vai para os não avaliados (P9).
    if (ag.motivo) nao.push({ codigo: 'SANITARIO_VENCIDO', motivo: ag.motivo, mensagem: ag.motivo === 'ANTERIOR_AO_MARCO_ZERO' ? 'A agenda sanitária de hoje não é calculada: hoje é antes do marco zero.' : 'A agenda sanitária não é calculada sem o marco zero (a data do rebanho inicial, nas configurações).' });
    // Reprodução (desenho-base, seção 6, alertas: "parto previsto; prenhez com previsão vencida"): pela previsão de parto
    // das prenhas (ReproductionService, a mesma conta da tela de reprodução), sempre estimativa salvo a informada.
    if (L.repo.carregada('REPRODUCAO')) {
      var rep = ReproductionService.alertasHoje(L);
      var ids = function (cod) { return rep.itens.filter(function (x) { return x.codigo === cod; }).map(function (x) { return x.animal_id; }); };
      var previsao = function (cod) { return menor_(rep.itens.filter(function (x) { return x.codigo === cod; }).map(function (x) { return x.data_prevista; })); };
      if (rep.PARTO_PREVISTO) lista.push(alerta_('PARTO_PREVISTO', 'AVISO', rep.PARTO_PREVISTO + ' parto(s) previsto(s) para os próximos ' + L.params.alerta_parto_previsto_dias + ' dias (estimativa). Veja a tela de reprodução.', ids('PARTO_PREVISTO'), 'ANIMAIS', previsao('PARTO_PREVISTO')));
      if (rep.PRENHEZ_VENCIDA) lista.push(alerta_('PRENHEZ_VENCIDA', 'AVISO', rep.PRENHEZ_VENCIDA + ' prenhez(es) com a previsão de parto vencida, sem parto nem aborto registrado. Confira as vacas e registre o parto ou o aborto.', ids('PRENHEZ_VENCIDA'), 'ANIMAIS', previsao('PRENHEZ_VENCIDA')));
    }
    var limite = L.params.alerta_backup_atrasado_dias;
    if (e.backup === undefined) nao.push(naoAvaliado_('BACKUP_ATRASADO', 'A situação do backup não foi informada.'));
    else {
      var ultimo = e.backup && !vazio_(e.backup.ultimo_em) ? e.backup.ultimo_em : null;
      if (ultimo !== null && !Utils.instanteValido(ultimo)) throw Validation.erro('INTERNAL', 'Instante de backup inválido: ' + ultimo + '.');
      if (ultimo === null) lista.push(alerta_('BACKUP_ATRASADO', 'ERRO', 'Ainda não há nenhuma cópia de segurança da base. Faça um backup agora.', [], 'SISTEMA', null));
      else {
        var dias = Math.floor((Date.parse(L.tx.agora) - Date.parse(ultimo)) / DIA_MS);
        if (typeof limite === 'number' && dias > limite) lista.push(alerta_('BACKUP_ATRASADO', 'ERRO', 'O último backup foi há ' + dias + ' dias (o limite é ' + limite + '). Faça um backup agora.', [], 'SISTEMA', diaDo_(L, ultimo)));
      }
    }
    if (e.integridade === undefined) nao.push(naoAvaliado_('INTEGRIDADE_COM_ERRO', 'O resultado da verificação de integridade não foi informado.'));
    else if (e.integridade === null) nao.push(naoAvaliado_('INTEGRIDADE_COM_ERRO', 'A verificação de integridade ainda não foi feita.'));
    else if (typeof e.integridade.erros === 'number' && e.integridade.erros > 0) {
      lista.push(alerta_('INTEGRIDADE_COM_ERRO', 'ERRO', 'A última verificação de integridade' + (vazio_(e.integridade.verificado_em) ? '' : ' (' + Timeline.dataBr(String(e.integridade.verificado_em).slice(0, 10)) + ')') + ' encontrou ' + e.integridade.erros + ' problema(s). Abra o relatório em Configurações › Sistema.', [], 'SISTEMA', diaDo_(L, e.integridade.verificado_em)));
    }
    var importando = L.repo.vigentes('IMPORTACOES').filter(function (i) { return i.status === 'IMPORTANDO'; });
    if (importando.length) {
      lista.push(alerta_('IMPORTACAO_INCOMPLETA', 'ERRO', 'Importação incompleta' + (importando.length > 1 ? ' (' + importando.length + ')' : '') + ': ' + importando.map(function (i) { return i.arquivo_nome || i.tipo; }).join(', ') + '. Retome ou desfaça antes de lançar outros dados.', importando.map(function (i) { return i.import_id; }), 'IMPORTACOES', menor_(importando.map(function (i) { return diaDo_(L, i.created_at); }))));
    }
    // Fase 4, E4.7: os alertas financeiros (títulos vencidos e a vencer, saldo projetado negativo, rateio desatualizado,
    // lançamento sem conta), pela mesma conta das telas do Financeiro (Caixa.alertas).
    var fin = Caixa.alertas(L.tx, L);
    fin.alertas.forEach(function (a) { lista.push(a); });
    fin.nao_avaliados.forEach(function (a) { nao.push(a); });
    return { data: L.hoje, geradoEm: L.tx.agora, alertas: lista, nao_avaliados: nao };
  }
  /** Consulta `alerta.listar`: `estado` como em `alertas`. */
  function consultaAlertas(estado) {
    return {
      rota: 'alerta.listar', reads: Utils.unicos(leituras().concat(['IMPORTACOES', 'ESTACOES_MONTA'], HealthService.leiturasAgenda(), Caixa.leiturasAlertas())), acessoCru: true,
      tratador: function (tx) { return alertas(AnimalService.leitor(tx), estado); },
    };
  }

  /**
   * Consulta `inventario.elegiveis` (08, seção 7): os animais que podem entrar num lançamento do tipo na data D,
   * resolvidos pela linha do tempo (o store do aparelho só sabe a posição de hoje). dados: {tipo, data?, pasture_id?}.
   * Vale para os tipos cujo filtro de elegíveis pede animal no rebanho (ATIVO): elegível = no rebanho ao fim do dia D
   * (movimentos e saídas) ou em algum momento de D (fatos: parto, identificação, marcação — o dia da saída conta, como
   * na validação), no pasto pedido nessa data e com o sexo que o tipo exige (`filtro_elegiveis.sexo`). Devolve {data, tipo,
   * pasture_id, motivo, n, itens: [{animal_id, codigo_interno, brinco (o em uso na data), brinco_hoje, sexo, pasture_id, categoria
   * (o nome na data), ultimo_peso: {kg, data, estimado} | null (a última pesagem até a data)}]};
   * antes do marco zero (ou
   * sem ele) n e itens voltam null com o motivo. VALIDATION: tipo indisponível ou sem elegíveis por presença, data
   * inválida ou futura; NOT_FOUND: pasto inexistente.
   */
  function consultaElegiveis(dados) {
    var d = dados || {};
    return {
      rota: 'inventario.elegiveis', dados: d, reads: leituras(), acessoCru: true,
      tratador: function (tx) {
        var tipo = d.tipo;
        var def = !vazio_(tipo) && EventCatalog.existe(tipo) && EventCatalog.ativo(tipo, d.subtipo || null) ? EventCatalog.tipo(tipo) : null;
        var filtro = def ? def.filtro_elegiveis : null;
        if (!def || !filtro || filtro.situacao !== 'ATIVO') {
          throw Validation.erro('VALIDATION', 'Escolha um tipo de lançamento de animais que estão no rebanho (transferência, nascimento, venda, morte, descarte).', [Validation.detalhe({ codigo: 'TIPO_SEM_ELEGIVEIS', campo: 'tipo', mensagem: 'Tipo sem lista de elegíveis por data.' })]);
        }
        var L = AnimalService.leitor(tx);
        var data = conferirData_(L, d.data);
        if (!vazio_(d.pasture_id) && !L.f.pasto(d.pasture_id)) throw Validation.erro('NOT_FOUND', 'Pasto não encontrado. Atualize a tela e tente de novo.');
        var pres = MOVIMENTO_OU_SAIDA.indexOf(tipo) >= 0 ? presentes(L, data) : presentesNoDia(L, data);
        var base = { data: data, tipo: tipo, pasture_id: vazio_(d.pasture_id) ? null : d.pasture_id, motivo: pres.motivo, n: null, itens: null };
        if (pres.motivo) return base;
        base.itens = pres.itens.filter(function (x) {
          if (!vazio_(d.pasture_id) && x.pasture_id !== d.pasture_id) return false;
          return !filtro.sexo || semData_(x).sexo === filtro.sexo;
        }).map(function (x) {
          // O animal descrito NA DATA pelo resolvedor único (Identificacao.descrever, a mesma conferência do curral e do tronco;
          // CONTRATOS, seção 47): o brinco em uso em D e o de hoje, a categoria em D e a última pesagem até D.
          return Identificacao.descrever(L, x.registro, data, x.pasture_id);
        });
        base.n = base.itens.length;
        return base;
      },
    };
  }

  function posicaoEm(ctx, dados) { return UnitOfWork.read(ctx, consultaPosicao(dados)); }
  function elegiveis(ctx, dados) { return UnitOfWork.read(ctx, consultaElegiveis(dados)); }
  function listarAlertas(ctx, estado) { return UnitOfWork.read(ctx, consultaAlertas(estado)); }

  return {
    ALERTAS: ALERTAS,
    FILTROS: FILTROS,
    leituras: leituras,
    leiturasPosicao: leiturasPosicao_,
    conferirData: conferirData_,
    lerFiltros: lerFiltros_,
    periodo: periodo_,
    inventarioEm: inventarioEm,
    presentes: presentes,
    rebanhoInicial: rebanhoInicial,
    presentesNoDia: presentesNoDia,
    compor: compor,
    posicao: posicao,
    // Fase 5, E5.1 (o painel, DashboardService; CONTRATOS, seção 73): as mesmas contas da posição e do movimento.
    casa: casa_,
    propriedadeDe: propriedadeDe_,
    contarCategorias: contarCategorias_,
    porPasto: porPasto_,
    meses: meses_,
    fluxos: fluxos_,
    somarFluxos: somarFluxos_,
    // Fase 5, relatório 13 (CONTRATOS, seção 75): a taxa de mortalidade de P.
    mortalidade: mortalidade,
    alertas: alertas,
    consultaPosicao: consultaPosicao,
    consultaAlertas: consultaAlertas,
    consultaElegiveis: consultaElegiveis,
    posicaoEm: posicaoEm,
    elegiveis: elegiveis,
    listarAlertas: listarAlertas,
  };
})();
