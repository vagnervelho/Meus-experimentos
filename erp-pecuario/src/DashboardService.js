/**
 * DashboardService — o painel da tela Início, rota `dashboard.obter` (07, seção 9: a matriz do dashboard INTEIRA; 08, seção 11;
 * CONTRATOS, seção 73): os 16 itens e as 9 séries (G1 a G9) com os 6 filtros (Di e Df, o período; Pr, a propriedade; Pa, o pasto;
 * S, o sexo; C, a categoria) e o tratamento de cada item quando o filtro não se aplica: E (o item ignora o filtro e diz isso numa
 * etiqueta), A (só a parte alocada a animais do filtro, pelos atributos na data de competência, com o não atribuído ao lado) e N
 * (null com FILTRO_NAO_APLICAVEL).
 *
 * Fonte única: nenhum número é recontado aqui. A posição (itens 1 a 3, 8 a 10, 15 e 16) é a do InventoryService (`presentes`,
 * `casa`, `compor`, a mesma conta da posição do rebanho e do painel do pasto); o valor estimado (item 11 e G9) é o do Patrimonio
 * (`valoracao`, `estimado`, `serie`); o movimento (itens 4 a 7, G6 e G7), o de `InventoryService.fluxos`; o financeiro (itens 12 a
 * 14 e G8), o de `Conciliacao.recorte` (as linhas do demonstrativo e o caixa); a evolução do peso (G5), a de `WeightService.evolucao`
 * (a de `peso.desempenho`). As séries mensais saem do replay em memória: uma consulta só, cada aba lida uma vez, num lote.
 *
 * Regras de tempo e de dado ausente (P9; R-14): Df depois de hoje → VALIDATION; Df antes do marco zero (ou sem ele) → todos os
 * itens e pontos null com o motivo; o período que começa antes do marco zero conta os fluxos dele em diante, com etiqueta; nos
 * fluxos, zero é informação. Puro: lê pelo leitor do AnimalService e pelos fatos da Conciliacao.
 */
var DashboardService = (function () {
  var ROTA = 'dashboard.obter';
  /** As etiquetas do tratamento E e do recorte (a tela mostra o texto como vem). */
  var ETIQUETA = {
    SEXO: 'todos os sexos', PASTO: 'todos os pastos', CATEGORIA: 'todas as categorias',
    ALOCACOES: 'pelas alocações aos animais do filtro',
  };

  function vazio_(v) {
    return v === null || v === undefined || v === '';
  }
  function br_(d) {
    return Timeline.dataBr(d);
  }
  /** As abas que o painel lê, todas num lote só (a posição, o financeiro, o patrimônio e as pesagens). */
  function leituras() {
    return Utils.unicos(InventoryService.leiturasPosicao().concat(Conciliacao.leituras(), Patrimonio.leituras(), WeightService.leituras()));
  }
  /** Um item no contrato P9: {numero, tipo, valor, motivo, n, etiquetas, ...extra}; valor null sem motivo é DADOS_INSUFICIENTES. */
  function item_(numero, tipo, valor, motivo, n, extra) {
    var o = { numero: numero, tipo: tipo, valor: valor, motivo: valor === null ? motivo || 'DADOS_INSUFICIENTES' : null, n: n === undefined ? null : n, etiquetas: [] };
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    return o;
  }
  /** Um indicador já pronto (o de `compor`, o do Patrimonio) com o número e o tipo do item. */
  function comoItem_(numero, tipo, ind, extra) {
    var o = { numero: numero, tipo: tipo };
    Object.keys(ind).forEach(function (k) { o[k] = ind[k]; });
    if (!o.etiquetas) o.etiquetas = [];
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    return o;
  }
  function temAtribuicao_(f) {
    return !vazio_(f.pasture_id) || !vazio_(f.sexo) || !vazio_(f.category_id);
  }

  // ------------------------------------------------------------------ período ----
  /**
   * O período do painel (07, seção 9: Di e Df; 08, seção 11: padrão = os últimos 12 meses até hoje): o de InventoryService.periodo
   * (a mesma validação da visão geral), com os meses que ele toca. Mais de 120 meses → VALIDATION (VALOR_FORA_DA_FAIXA), o mesmo
   * limite do demonstrativo.
   */
  function periodo_(L, d) {
    var p = InventoryService.periodo(L, d);
    var meses = InventoryService.meses(p.inicio, p.fim);
    if (meses.length > Conciliacao.MAX_COLUNAS) {
      throw Validation.erro('VALIDATION', 'Período longo demais: o painel mostra até ' + Conciliacao.MAX_COLUNAS + ' meses.', [Validation.detalhe({ codigo: 'VALOR_FORA_DA_FAIXA', campo: 'data_inicio', mensagem: 'Período longo demais.' })]);
    }
    p.meses = meses.length;
    p.etiqueta = p.parcial ? 'desde ' + br_(p.inicio_efetivo) + ' (marco zero)' : null;
    return { p: p, meses: meses };
  }

  // ------------------------------------------------------------------ posição em Df (itens 1 a 3, 8 a 11, 15 e 16) ----
  /**
   * O percentual do peso vivo total que é estimado (07, seção 8.2): o mesmo para a UA (item 8) e para o peso vivo total (item 10),
   * que saem do mesmo peso (revisão da Fase 5, rodada 2, achado 5).
   */
  function pctEstimadoUa_(ua) {
    if (ua.valor === null || !ua.partes) return null;
    var p = ua.partes;
    var total = p.pesada.peso_kg + p.estimativa_visual.peso_kg + p.pesagem_vencida.peso_kg + p.sem_pesagem.peso_kg;
    if (!(total > 0)) return null;
    return Utils.arredondar((p.estimativa_visual.peso_kg + p.pesagem_vencida.peso_kg + p.sem_pesagem.peso_kg) / total * 100, 1);
  }
  /** Cabeças e UA de cada pasto em Df (item 15; a mesma `compor` do painel do pasto), dos itens já recortados. */
  function porPasto_(L, itens, Df) {
    var g = {};
    var sem = [];
    itens.forEach(function (x) {
      if (vazio_(x.pasture_id)) { sem.push(x); return; }
      (g[x.pasture_id] = g[x.pasture_id] || []).push(x);
    });
    var lista = Object.keys(g).map(function (id) {
      var p = L.f.pasto(id);
      var c = InventoryService.compor(L, g[id], Df);
      return { pasture_id: id, nome: p ? p.nome : null, rotulo: p ? PastureService.rotulo(L.repo, p) : null, cabecas: c.cabecas, ua: { valor: c.ua.valor, motivo: c.ua.motivo, n: c.ua.n, estimado: c.ua.estimado } };
    });
    var cs = InventoryService.compor(L, sem, Df);
    return { lista: Utils.ordenarPor(lista, ['nome', 'pasture_id']), sem: { cabecas: cs.cabecas, ua: { valor: cs.cabecas ? cs.ua.valor : null, motivo: cs.cabecas ? cs.ua.motivo : null, n: cs.ua.n, estimado: cs.ua.estimado } } };
  }
  function posicao_(L, T, Df, f) {
    var posEm = 'posição em ' + br_(Df);
    var pr = InventoryService.presentes(L, Df);
    var out = {};
    if (pr.motivo) {
      [['cabecas', 1], ['machos', 2], ['femeas', 3], ['ua', 8], ['peso_medio', 9], ['peso_vivo_total', 10], ['valor_estimado', 11], ['por_pasto', 15], ['por_categoria', 16]].forEach(function (x) {
        out[x[0]] = item_(x[1], 'P', null, pr.motivo, 0, { data: Df });
      });
      return { itens: out, presentes: pr };
    }
    var itens = pr.itens;
    var casa = function (ignorar) { return function (x) { return InventoryService.casa(L, f, x, Df, ignorar); }; };
    var filt = itens.filter(casa());
    var comp = InventoryService.compor(L, filt, Df);
    var sx = itens.filter(casa(['sexo']));
    var etS = vazio_(f.sexo) ? [] : [ETIQUETA.SEXO];
    out.cabecas = item_(1, 'P', comp.cabecas, null, comp.cabecas, { data: Df });
    out.machos = item_(2, 'P', sx.filter(function (x) { return x.registro.sexo === 'M'; }).length, null, sx.length, { data: Df, etiquetas: etS.slice() });
    out.femeas = item_(3, 'P', sx.filter(function (x) { return x.registro.sexo === 'F'; }).length, null, sx.length, { data: Df, etiquetas: etS.slice() });
    out.ua = comoItem_(8, 'P', comp.ua, { data: Df, pct_estimado: pctEstimadoUa_(comp.ua) });
    out.peso_medio = comoItem_(9, 'P', comp.peso_medio, { data: Df });
    out.peso_vivo_total = comoItem_(10, 'P', comp.peso_vivo_total, { data: Df, pct_estimado: pctEstimadoUa_(comp.ua) });
    var val = Patrimonio.valoracao(L, T, Df, f);
    out.valor_estimado = comoItem_(11, 'P', Patrimonio.estimado(val), { data: Df, cobertura: val.cobertura, unidade: 'centavos' });
    var pp = porPasto_(L, itens.filter(casa(['pasture_id'])), Df);
    out.por_pasto = item_(15, 'P', pp.lista, null, pp.lista.reduce(function (t, x) { return t + x.cabecas; }, 0) + pp.sem.cabecas, { data: Df, sem_pasto: pp.sem, etiquetas: vazio_(f.pasture_id) ? [] : [ETIQUETA.PASTO] });
    var cats = InventoryService.contarCategorias(L, itens.filter(casa(['category_id'])), Df);
    out.por_categoria = item_(16, 'P', cats.por_categoria, null, cats.por_categoria.reduce(function (t, x) { return t + x.cabecas; }, 0) + cats.sem_categoria, { data: Df, sem_categoria: cats.sem_categoria, etiquetas: vazio_(f.category_id) ? [] : [ETIQUETA.CATEGORIA] });
    Object.keys(out).forEach(function (k) { out[k].etiquetas.unshift(posEm); });
    return { itens: out, presentes: pr };
  }

  // ------------------------------------------------------------------ movimento (itens 4 a 7, G6 e G7) ----
  function movimento_(p, linhas) {
    var extra = function (o) {
      var x = { de: p.motivo ? null : p.inicio_efetivo, ate: p.fim, etiquetas: p.etiqueta ? [p.etiqueta] : [] };
      Object.keys(o || {}).forEach(function (k) { x[k] = o[k]; });
      return x;
    };
    if (p.motivo) {
      return {
        nascimentos: item_(4, 'F', null, p.motivo, 0, extra()),
        compras: item_(5, 'F', null, p.motivo, 0, extra({ reais: { valor: null, motivo: p.motivo } })),
        vendas: item_(6, 'F', null, p.motivo, 0, extra({ reais: { valor: null, motivo: p.motivo }, descartes: null })),
        mortes: item_(7, 'F', null, p.motivo, 0, extra({ baixas_divergencia: null })),
      };
    }
    var s = InventoryService.somarFluxos(linhas, null);
    // O valor em reais (R-14; CONTRATOS, 80.6 e 87.k): a cabeça sem valor no lançamento principal fica de fora com a cobertura;
    // nenhuma com valor, vazio com o motivo. Tudo com valor: só {valor, motivo}, como antes.
    var reais = function (x) {
      var o = { valor: x.valor, motivo: x.valor === null ? x.motivo_valor : null };
      if (x.sem_valor) o.cobertura = { cabecas: x.cabecas, com_valor: x.cabecas - x.sem_valor, sem_valor: x.sem_valor, motivo: x.motivo_valor };
      return o;
    };
    return {
      nascimentos: item_(4, 'F', s.nascimentos.cabecas, null, s.nascimentos.eventos, extra()),
      compras: item_(5, 'F', s.compras.cabecas, null, s.compras.eventos, extra({ reais: reais(s.compras) })),
      vendas: item_(6, 'F', s.vendas.cabecas, null, s.vendas.eventos, extra({ reais: reais(s.vendas), descartes: { cabecas: s.descartes.cabecas, eventos: s.descartes.eventos } })),
      mortes: item_(7, 'F', s.mortes.cabecas, null, s.mortes.eventos, extra({ baixas_divergencia: s.baixas_contagem.cabecas })),
    };
  }

  // ------------------------------------------------------------------ financeiro (itens 12 a 14 e G8) ----
  /**
   * O filtro do recorte financeiro (Conciliacao.recorte): Pr pela propriedade gravada no lançamento; Pa, S e C (tratamento A) pelos
   * atributos do animal na data de competência — o pasto em que estava naquele dia (antes das saídas dele: o de origem na venda),
   * o sexo e a categoria do dia; a saída (o custo de aquisição de quem saiu e o "parcial"), pelos atributos no dia da saída e, com
   * Pr, pela propriedade de onde saiu.
   */
  function filtroFinanceiro_(L, f) {
    var casaAnimal = function (id, data, comPasto) {
      var a = L.repo.porId('ANIMAIS', id);
      if (!a) return false;
      if (!vazio_(f.sexo) && a.sexo !== f.sexo) return false;
      if (comPasto && !vazio_(f.pasture_id) && Timeline.pastoAntesDaSaida(L.f.linhas(id), data, L.marcoZero).pasture_id !== f.pasture_id) return false;
      if (!vazio_(f.category_id)) {
        var c = AnimalService.categoriaEm(L, a, data);
        if (!c || c.category_id !== f.category_id) return false;
      }
      return true;
    };
    var o = {};
    if (!vazio_(f.property_id)) o.lancamento = function (l) { return l.property_id === f.property_id; };
    if (temAtribuicao_(f)) {
      o.atribuir = {
        pasto: vazio_(f.pasture_id) ? null : f.pasture_id, porAnimal: !vazio_(f.sexo) || !vazio_(f.category_id), animal: casaAnimal,
        saida: function (id, saida) { return casaAnimal(id, saida.data, true); },
      };
    }
    if (o.lancamento || o.atribuir) {
      o.saida = function (id, saida) {
        if (!vazio_(f.property_id)) {
          var pasto = Timeline.pastoAntesDaSaida(L.f.linhas(id), saida.data, L.marcoZero).pasture_id;
          if (InventoryService.propriedadeDe(L, pasto, saida.event_id) !== f.property_id) return false;
        }
        return !o.atribuir || casaAnimal(id, saida.data, true);
      };
    }
    return o;
  }
  function financeiro_(tx, L, p, f) {
    var at = temAtribuicao_(f);
    var etA = at ? [ETIQUETA.ALOCACOES] : [];
    var ets = (p.etiqueta ? [p.etiqueta] : []).concat(etA);
    if (p.motivo) {
      return {
        rc: null,
        receita_vendas: item_(12, 'F', null, p.motivo, null, { etiquetas: ets, nao_atribuida: null, base: null, unidade: 'centavos' }),
        custos_operacionais: item_(13, 'F', null, p.motivo, null, { etiquetas: ets, grupos: null, despesas_venda: null, nao_atribuida: null, unidade: 'centavos' }),
        resultado: item_(14, 'F', null, p.motivo, null, { etiquetas: ets, parcial: null, caixa_liquido: { valor: null, motivo: p.motivo }, nao_atribuida: null, linhas: null, unidade: 'centavos' }),
      };
    }
    var rc = Conciliacao.recorte(Conciliacao.fatos(tx), p.inicio_efetivo, p.fim, filtroFinanceiro_(L, f));
    var na = rc.nao_atribuida;
    var naoAtrib = function (v) { return na ? { valor: v, motivo: null } : null; };
    var linhas = {};
    ['receita_venda', 'outras_receitas', 'despesas_venda', 'custo_aquisicao', 'custeio', 'juros', 'descontos'].forEach(function (k) { linhas[k] = rc[k].total; });
    var caixa = rc.caixa ? { valor: rc.caixa.periodo.liquido, motivo: null, entradas: rc.caixa.periodo.entradas, saidas: rc.caixa.periodo.saidas } : { valor: null, motivo: 'FILTRO_NAO_APLICAVEL', entradas: null, saidas: null };
    return {
      rc: rc,
      receita_vendas: item_(12, 'F', rc.receita_venda.total, null, null, { de: p.inicio_efetivo, ate: p.fim, etiquetas: ets.slice(), nao_atribuida: naoAtrib(na ? na.receita_venda.total : null), base: at ? 'ALOCACOES' : 'LANCAMENTOS', unidade: 'centavos' }),
      custos_operacionais: item_(13, 'F', rc.custeio.total + rc.despesas_venda.total, null, null, {
        de: p.inicio_efetivo, ate: p.fim, etiquetas: ets.slice(), unidade: 'centavos',
        grupos: rc.custeio.grupos.map(function (g) { return { grupo: g.grupo, rotulo: g.rotulo, valor: g.total }; }), despesas_venda: rc.despesas_venda.total,
        nao_atribuida: naoAtrib(na ? na.custeio.total + na.despesas_venda.total : null),
      }),
      resultado: item_(14, 'F', rc.resultado.total, null, null, {
        de: p.inicio_efetivo, ate: p.fim, etiquetas: ets.slice(), unidade: 'centavos', linhas: linhas,
        parcial: rc.parcial ? rc.parcial.mensagem : null, parcial_cabecas: rc.parcial ? rc.parcial.cabecas : 0, caixa_liquido: caixa,
        nao_atribuida: naoAtrib(na ? na.resultado.total : null),
      }),
    };
  }

  // ------------------------------------------------------------------ séries ----
  /** A frase da série de linha com menos de 2 pontos (08, seção 11): a tela não desenha a linha e mostra esta frase. */
  function insuficiente_(pontos, campo, p) {
    var n = pontos.filter(function (x) { return x[campo] !== null && x[campo] !== undefined; }).length;
    if (n >= 2) return null;
    return 'Dados insuficientes desde ' + br_(p.motivo ? p.inicio : p.inicio_efetivo) + ' para desenhar a linha' + (n === 1 ? ' (só um mês com valor).' : '.');
  }
  function antesDoMarco_(L, m) {
    return vazio_(L.marcoZero) ? 'DADOS_INSUFICIENTES' : m.fim < L.marcoZero ? 'ANTERIOR_AO_MARCO_ZERO' : null;
  }
  function series_(tx, L, T, ctx) {
    var p = ctx.p;
    var f = ctx.f;
    var meses = ctx.meses;
    var at = temAtribuicao_(f);
    var etP = p.etiqueta ? [p.etiqueta] : [];
    // G1: as cabeças no fim de cada mês (no de Df, em Df), com os filtros, pelo replay (a posição de cada data).
    var rebanho = meses.map(function (m) {
      var motivo = antesDoMarco_(L, m);
      if (motivo) return { mes: m.mes, data: m.fim, valor: null, motivo: motivo };
      var pr = m.fim === p.fim ? ctx.presentes : InventoryService.presentes(L, m.fim);
      if (pr.motivo) return { mes: m.mes, data: m.fim, valor: null, motivo: pr.motivo };
      return { mes: m.mes, data: m.fim, valor: pr.itens.filter(function (x) { return InventoryService.casa(L, f, x, m.fim); }).length, motivo: null };
    });
    // G5: a média das pesagens individuais do mês, com o n (a mesma de peso.desempenho); a projeção nunca entra.
    var evo = {};
    if (!p.motivo) WeightService.evolucao(L, p.inicio_efetivo, p.fim, f).forEach(function (x) { evo[x.mes] = x; });
    var peso = meses.map(function (m) {
      var motivo = p.motivo || antesDoMarco_(L, m);
      var x = motivo ? null : evo[m.mes];
      if (!x) return { mes: m.mes, valor: null, motivo: motivo || 'DADOS_INSUFICIENTES', n: 0, animais: 0, explicacao: motivo ? null : 'Nenhuma pesagem individual no mês.' };
      return { mes: m.mes, valor: x.valor, motivo: x.motivo, n: x.n, animais: x.animais, explicacao: x.explicacao };
    });
    // G6 e G7: os itens 4 a 7 de cada mês (zero é informação; o mês antes do marco zero é null).
    var porMes = {};
    (ctx.linhas || []).forEach(function (x) { (porMes[x.mes] = porMes[x.mes] || []).push(x); });
    var nm = [];
    var cv = [];
    meses.forEach(function (m) {
      var motivo = p.motivo || antesDoMarco_(L, m);
      var s = InventoryService.somarFluxos(porMes[m.mes] || [], motivo);
      var parcial = !motivo && !vazio_(L.marcoZero) && m.inicio < L.marcoZero;
      nm.push({ mes: m.mes, inicio: m.inicio, fim: m.fim, parcial: parcial, nascimentos: s.nascimentos.cabecas, mortes: s.mortes.cabecas, motivo: motivo });
      // CONTRATOS, 87.k: o valor do mês sem as cabeças sem valor no lançamento principal (quantas e o motivo ao lado; nenhuma com
      // valor, vazio com o motivo).
      cv.push({ mes: m.mes, inicio: m.inicio, fim: m.fim, parcial: parcial, compras: s.compras.cabecas, valor_compras: s.compras.valor, sem_valor_compras: s.compras.sem_valor, motivo_valor_compras: s.compras.motivo_valor,
        vendas: s.vendas.cabecas, valor_vendas: s.vendas.valor, sem_valor_vendas: s.vendas.sem_valor, motivo_valor_vendas: s.vendas.motivo_valor, motivo: motivo });
    });
    // G8: receitas (venda + outras) e custos operacionais (o item 13) de cada mês, pela competência (Conciliacao.recorte).
    var col = {};
    if (ctx.rc) ctx.rc.colunas.forEach(function (c, k) { col[c.chave] = k; });
    var rc = ctx.rc;
    var na = rc ? rc.nao_atribuida : null;
    var rcs = meses.map(function (m) {
      var motivo = p.motivo || antesDoMarco_(L, m);
      var k = col[m.mes];
      if (motivo || k === undefined) return { mes: m.mes, receitas: null, custos: null, motivo: motivo || 'DADOS_INSUFICIENTES', parcial: false, nao_atribuida: null };
      return {
        mes: m.mes, receitas: rc.receita_venda.valores[k] + rc.outras_receitas.valores[k], custos: rc.custeio.valores[k] + rc.despesas_venda.valores[k], motivo: null,
        parcial: m.inicio < L.marcoZero,
        nao_atribuida: na ? { receitas: na.receita_venda.valores[k] + na.outras_receitas.valores[k], custos: na.custeio.valores[k] + na.despesas_venda.valores[k] } : null,
      };
    });
    // G9: o item 11 no fim de cada mês, pelo replay × o preço vigente na data (Patrimonio.serie, a série do Financeiro).
    var valor = vazio_(L.marcoZero) ? meses.map(function (m) { return { mes: m.mes, data: m.fim, valor: null, motivo: 'DADOS_INSUFICIENTES', parcial: false, cabecas: 0, valoradas: 0, pct: null }; })
      : Patrimonio.serie(L, T, p.fim, f, meses.length).map(function (x) { return { mes: x.mes, data: x.data, valor: x.valor, motivo: x.motivo, explicacao: x.explicacao, parcial: x.parcial, cabecas: x.cabecas, valoradas: x.valoradas, pct: x.pct }; });
    var pos = ctx.itens;
    return {
      rebanho: { numero: 'G1', tipo: 'Pm', pontos: rebanho, etiquetas: [], insuficiente: insuficiente_(rebanho, 'valor', p) },
      sexo: { numero: 'G2', tipo: 'P', data: p.fim, valor: pos.machos.valor === null ? null : { M: pos.machos.valor, F: pos.femeas.valor }, motivo: pos.machos.motivo, etiquetas: pos.machos.etiquetas.slice() },
      categoria: { numero: 'G3', tipo: 'P', data: p.fim, valor: pos.por_categoria.valor, sem_categoria: pos.por_categoria.sem_categoria === undefined ? null : pos.por_categoria.sem_categoria, motivo: pos.por_categoria.motivo, etiquetas: pos.por_categoria.etiquetas.slice() },
      pasto: { numero: 'G4', tipo: 'P', data: p.fim, valor: pos.por_pasto.valor, sem_pasto: pos.por_pasto.sem_pasto || null, motivo: pos.por_pasto.motivo, etiquetas: pos.por_pasto.etiquetas.slice() },
      peso: { numero: 'G5', tipo: 'Fm', pontos: peso, etiquetas: etP.slice(), insuficiente: insuficiente_(peso, 'valor', p), n_minimo: typeof L.params.indicador_n_minimo === 'number' ? L.params.indicador_n_minimo : 5 },
      nascimentos_mortes: { numero: 'G6', tipo: 'Fm', pontos: nm, etiquetas: etP.slice() },
      compras_vendas: { numero: 'G7', tipo: 'Fm', pontos: cv, etiquetas: etP.slice() },
      receitas_custos: { numero: 'G8', tipo: 'Fm', pontos: rcs, etiquetas: etP.concat(at ? [ETIQUETA.ALOCACOES] : []), insuficiente: insuficiente_(rcs, 'receitas', p) },
      valor_estimado: { numero: 'G9', tipo: 'Pm', pontos: valor, etiquetas: [], insuficiente: insuficiente_(valor, 'valor', p) },
    };
  }

  // ------------------------------------------------------------------ a consulta ----
  /**
   * O painel inteiro, no tratador de uma consulta (tx: a transação de leitura). dados: {data_inicio?, data_fim? (Df; padrão hoje),
   * property_id?, pasture_id?, sexo?, category_id?}. → {geradoEm, marco_zero, motivo, mensagem, periodo: {inicio, fim,
   * inicio_efetivo, parcial, motivo, meses, etiqueta}, filtros, itens: {cabecas, machos, femeas, nascimentos, compras, vendas,
   * mortes, ua, peso_medio, peso_vivo_total, valor_estimado, receita_vendas, custos_operacionais, resultado, por_pasto,
   * por_categoria}, series: {rebanho, sexo, categoria, pasto, peso, nascimentos_mortes, compras_vendas, receitas_custos,
   * valor_estimado}}. Cada item: {numero, tipo (P, F), valor (null com o motivo), motivo, n, etiquetas, ...}. Data inválida ou
   * futura, período invertido ou de mais de 120 meses, sexo fora da lista → VALIDATION; pasto, propriedade ou categoria que não
   * existe → NOT_FOUND.
   */
  function obter(tx, dados) {
    var d = dados || {};
    var L = AnimalService.leitor(tx);
    // A presença de cada fim de mês é feita uma vez (o G1, o G9 e a posição em Df leem a mesma; InventoryService.presentes).
    L.memoPresentes = {};
    var per = periodo_(L, d);
    var p = per.p;
    var f = InventoryService.lerFiltros(L, d);
    var T = Patrimonio.tabela(tx.repo);
    var pos = posicao_(L, T, p.fim, f);
    var linhas = p.motivo ? [] : InventoryService.fluxos(L, p, f);
    var mov = movimento_(p, linhas);
    var fin = financeiro_(tx, L, p, f);
    var itens = {
      cabecas: pos.itens.cabecas, machos: pos.itens.machos, femeas: pos.itens.femeas,
      nascimentos: mov.nascimentos, compras: mov.compras, vendas: mov.vendas, mortes: mov.mortes,
      ua: pos.itens.ua, peso_medio: pos.itens.peso_medio, peso_vivo_total: pos.itens.peso_vivo_total, valor_estimado: pos.itens.valor_estimado,
      receita_vendas: fin.receita_vendas, custos_operacionais: fin.custos_operacionais, resultado: fin.resultado,
      por_pasto: pos.itens.por_pasto, por_categoria: pos.itens.por_categoria,
    };
    var mz = L.marcoZero || null;
    return {
      geradoEm: tx.agora, marco_zero: mz, motivo: p.motivo,
      mensagem: p.motivo === 'ANTERIOR_AO_MARCO_ZERO' ? 'O período termina antes do marco zero (' + br_(mz) + '): o rebanho só é controlado a partir dele.'
        : p.motivo ? 'Sem o marco zero, o sistema ainda não tem o rebanho: defina a data do marco zero nas configurações.' : null,
      periodo: p, filtros: Utils.clonar(f), itens: itens,
      series: series_(tx, L, T, { p: p, f: f, meses: per.meses, presentes: pos.presentes, linhas: linhas, rc: fin.rc, itens: pos.itens }),
    };
  }
  /** Consulta `dashboard.obter` (rota canônica): uma leitura de cada aba, num lote só (`leituras`). */
  function consulta(dados) {
    var d = dados || {};
    return {
      rota: ROTA, dados: d, reads: leituras(), acessoCru: true,
      tratador: function (tx) { return obter(tx, d); },
    };
  }
  function consultar(ctx, dados) {
    return UnitOfWork.read(ctx, consulta(dados));
  }

  return {
    ETIQUETA: ETIQUETA,
    leituras: leituras,
    obter: obter,
    consulta: consulta,
    consultar: consultar,
  };
})();
