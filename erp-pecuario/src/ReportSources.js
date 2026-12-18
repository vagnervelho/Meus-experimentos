/**
 * ReportSources — as fontes dos relatórios 2 a 9 do catálogo (07, seção 10; 08, seção 13; CONTRATOS, seção 72). Cada fonte é
 * a montagem das linhas de um relatório a partir da função de domínio que já faz aquela conta para as outras telas (o número
 * tem uma fonte só): a posição dos pastos (PastureService.pastosEm), o replay da linha do tempo (Timeline.passos), os eventos
 * e o custo da ficha (AnimalService.eventosDoAnimal, Custos.blocoFicha), os partos (REPRODUCAO) e as crias da linha do tempo,
 * as negociações gravadas (COMPRAS, VENDAS) com os totais e os preços médios das funções da venda
 * (EventService.totaisDaVenda, FinancialService.precosMedios), as pesagens e o GMD da ficha (WeightService.serie,
 * gmdDaPesagem) e o desempenho dos grupos da tela de pesagens (WeightService.ganhosDoPeriodo, InventoryService.compor).
 *
 * Cada fonte: montar(L, v) → {motivo, linhas: [{chave, valores, motivos, grupo?, estimado?}], totais: {id: {valor, motivo, n,
 * estimado?}} (só os de regra FONTE; os outros saem das linhas pela regra do catálogo, em ReportService), avisos}. `v`: os
 * filtros lidos (ReportService.lerFiltros). Só os eventos que valem entram (o estornado e o substituído ficam fora; o corrigido
 * vem na versão de hoje). Célula vazia vem null com o motivo (R-14). Uma data D (ou o fim do período) só usa fatos até D e o
 * cadastro como o 46 manda. Puro: sem globais do Apps Script e sem efeito na carga.
 */
var ReportSources = (function () {
  var SEXOS = { M: 'Macho', F: 'Fêmea' };
  var MODALIDADE = { CABECA: 'Por cabeça', KG_VIVO: 'Por kg vivo', ARROBA: 'Por arroba', LOTE: 'Lote fechado (valor total)' };
  var BASE_PESO = { VIVO: 'Peso vivo', CARCACA: 'Carcaça' };
  var METODO = { BALANCA: 'Balança', FITA: 'Fita', ESTIMATIVA_VISUAL: 'Estimativa visual', MEDIA_LOTE: 'Média do lote' };
  var RENDIMENTO_TIPO = { NEGOCIADO: 'Negociado', ESTIMADO: 'Estimado', APURADO: 'Apurado no romaneio' };
  var NATUREZA = { CUSTEIO: 'Custo rateado', AQUISICAO_ANIMAIS: 'Aquisição', RECEITA_VENDA_ANIMAIS: 'Receita de venda', OUTRA_RECEITA: 'Outra receita', DESPESA_VENDA: 'Despesa de venda' };

  function vazio_(v) {
    return v === null || v === undefined || v === '';
  }
  function nulo_(v) {
    return vazio_(v) ? null : v;
  }
  function numero_(v) {
    return typeof v === 'number' && isFinite(v) ? v : null;
  }
  /** Uma linha do relatório; a célula vazia leva o motivo (R-14). celulas: {coluna: [valor, motivo do vazio]}. */
  function linha_(chave, celulas, extra) {
    var valores = {};
    var motivos = {};
    Object.keys(celulas).forEach(function (k) {
      var c = celulas[k];
      var v = c[0] === undefined || c[0] === '' ? null : c[0];
      valores[k] = v;
      if (v === null) motivos[k] = c[1] || 'DADOS_INSUFICIENTES';
    });
    var l = { chave: chave, valores: valores, motivos: motivos };
    Object.keys(extra || {}).forEach(function (k) { l[k] = extra[k]; });
    return l;
  }
  function semDados_(motivo) {
    return { motivo: motivo, linhas: [], totais: {}, avisos: [] };
  }
  function indicador_(valor, motivo, n, extra) {
    var o = { valor: valor, motivo: valor === null ? motivo || 'DADOS_INSUFICIENTES' : null, n: n };
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    return o;
  }
  /** O animal como o pecuarista o chama na data: o brinco em uso naquele dia (Timeline.brincoEm) ou, sem brinco, o código. */
  function rotuloAnimal_(L, id, data) {
    if (vazio_(id)) return null;
    var a = L.repo.porId('ANIMAIS', id) || (L.f.animal ? L.f.animal(id) : null);
    var b = Timeline.brincoEm(L.f, id, data);
    if (!vazio_(b)) return String(b);
    return a ? nulo_(a.codigo_interno) : null;
  }
  /** O pasto como as telas o mostram: o rótulo único (o homônimo com a propriedade; PastureService.rotulo, seção 86.5). */
  function nomePasto_(L, id) {
    var p = vazio_(id) ? null : L.f.pasto(id);
    return p ? PastureService.rotulo(L.repo, p) : null;
  }
  function nomePropriedade_(L, id) {
    var p = vazio_(id) ? null : L.repo.porId('PROPRIEDADES', id);
    return p ? p.nome : null;
  }
  function nomeParceiro_(L, id) {
    var p = vazio_(id) || !L.repo.carregada('PARCEIROS') ? null : L.repo.porId('PARCEIROS', id);
    return p ? p.nome : null;
  }
  function rotuloEvento_(tipo, subtipo) {
    if (!EventCatalog.existe(tipo)) return tipo;
    var def = EventCatalog.tipo(tipo);
    var sub = def.subtipos && !vazio_(subtipo) ? def.subtipos[subtipo] : null;
    return def.rotulo + (sub ? ' (' + sub.rotulo + ')' : '');
  }
  /** O período lido (P) com o motivo do vazio (antes do marco zero, sem marco zero). */
  function noPeriodo_(per, data) {
    return data >= per.inicio_efetivo && data <= per.fim;
  }

  // ------------------------------------------------------------------ 2. Inventário por pasto ----
  /**
   * O motivo do peso, da parte estimada e da UA vazios de um grupo pela composição (InventoryService.compor), na palavra do
   * pecuarista: nenhuma cabeça no grupo (o peso é zero de verdade; a média e a parte estimada não existem), cabeças sem pesagem e
   * sem peso de referência da categoria, ou a UA sem o peso da UA nas configurações.
   */
  function motivoDoPeso_(c, motivo, ehUa) {
    if (!c || !c.cabecas) return 'SEM_CABECAS';
    if (motivo === 'DADOS_INSUFICIENTES') return 'SEM_VALOR_DE_REFERENCIA';
    if (ehUa && motivo === 'SEM_VALOR_DE_REFERENCIA') return 'SEM_PESO_DA_UA';
    return motivo;
  }
  /**
   * Relatório 2, Inventário por pasto (D, Pr): os cartões da lista de pastos em D (PastureService.pastosEm, a mesma conta da lista
   * e do painel do pasto) — cabeças, machos, fêmeas, peso vivo, UA, UA/ha e ocupação — e, por propriedade, os animais sem pasto
   * (a mesma presença e a mesma composição). O pasto vazio em D que só foi cadastrado depois de D fica fora (cadastro novo não
   * muda o passado: a regra de pastosEm, a mesma da lista de pastos; CONTRATOS, seções 46, 72 e 83). Os totais e os subtotais por
   * propriedade saem das linhas pela regra do catálogo.
   */
  function pastos(L, v) {
    var D = v.data;
    var pr = vazio_(v.filtros.property_id) ? null : v.filtros.property_id;
    var pe = PastureService.pastosEm(L, D, { property_id: pr });
    if (pe.presentes.motivo) return semDados_(pe.presentes.motivo);
    var linhas = [];
    var estimadas = 0;
    var semPeso = 0;
    pe.cartoes.forEach(function (c) {
      var semArea = typeof c.area_hectares !== 'number' || !(c.area_hectares > 0);
      var semCapacidade = c.capacidade.ua_ha === null && c.capacidade.cabecas === null;
      var motivoOcup = semCapacidade ? 'SEM_CAPACIDADE' : semArea && c.capacidade.cabecas === null ? 'SEM_AREA' : c.ocupacao_pct.motivo;
      if (c.peso_vivo_total.estimado) estimadas++;
      semPeso += c.ua.sem_peso || 0;
      linhas.push(linha_(c.pasture_id, {
        propriedade: [c.propriedade_nome, 'SEM_PROPRIEDADE'], pasto: [c.nome], area_ha: [semArea ? null : c.area_hectares, 'SEM_AREA'],
        machos: [c.machos], femeas: [c.femeas], cabecas: [c.cabecas],
        peso_kg: [c.peso_vivo_total.valor, motivoDoPeso_(c, c.peso_vivo_total.motivo)], estimado_pct: [c.peso_medio.pct_estimado, motivoDoPeso_(c, c.peso_medio.motivo)],
        ua: [c.ua.valor, motivoDoPeso_(c, c.ua.motivo, true)], ua_ha: [c.ua_ha.valor, semArea ? 'SEM_AREA' : c.ua.valor === null ? motivoDoPeso_(c, c.ua.motivo, true) : c.ua_ha.motivo],
        ocupacao_pct: [c.ocupacao_pct.valor, motivoOcup],
        base_ocupacao: [c.ocupacao_pct.base === 'UA_HA' ? 'UA/ha' : c.ocupacao_pct.base === 'CABECAS' ? 'Cabeças' : null, motivoOcup],
      }, { estimado: c.peso_vivo_total.estimado === true, ord_: [c.propriedade_nome, 0, c.nome, c.pasture_id] }));
    });
    // Os animais sem pasto em D, por propriedade (a da entrada deles: InventoryService.propriedadeDe), pela mesma composição.
    var semPasto = {};
    pe.presentes.itens.forEach(function (x) {
      if (!vazio_(x.pasture_id) || (pr !== null && x.property_id !== pr)) return;
      var k = vazio_(x.property_id) ? '' : x.property_id;
      (semPasto[k] = semPasto[k] || []).push(x);
    });
    Object.keys(semPasto).forEach(function (k) {
      var c = InventoryService.compor(L, semPasto[k], D);
      var nome = k === '' ? null : nomePropriedade_(L, k);
      if (c.peso_vivo_total.estimado) estimadas++;
      semPeso += c.ua.sem_peso || 0;
      linhas.push(linha_('SEM_PASTO:' + k, {
        propriedade: [nome, 'SEM_PROPRIEDADE'], pasto: [null, 'SEM_PASTO'], area_ha: [null, 'SEM_PASTO'],
        machos: [c.machos], femeas: [c.femeas], cabecas: [c.cabecas],
        peso_kg: [c.peso_vivo_total.valor, motivoDoPeso_(c, c.peso_vivo_total.motivo)], estimado_pct: [c.peso_medio.pct_estimado, motivoDoPeso_(c, c.peso_medio.motivo)],
        ua: [c.ua.valor, motivoDoPeso_(c, c.ua.motivo, true)], ua_ha: [null, 'SEM_PASTO'], ocupacao_pct: [null, 'SEM_PASTO'], base_ocupacao: [null, 'SEM_PASTO'],
      }, { estimado: c.peso_vivo_total.estimado === true, ord_: [nome, 1, null, k] }));
    });
    linhas = Utils.ordenarPor(linhas, [function (l) { return l.ord_[0]; }, function (l) { return l.ord_[1]; }, function (l) { return l.ord_[2]; }, function (l) { return l.ord_[3]; }]);
    linhas.forEach(function (l) { delete l.ord_; });
    var avisos = [];
    if (estimadas) avisos.push({ codigo: 'COBERTURA', mensagem: 'Peso e UA estimados em parte em ' + estimadas + (estimadas === 1 ? ' linha' : ' linhas') + ': a coluna "Peso estimado" mostra a parte das cabeças com peso que tem o peso estimado (estimativa visual, pesagem vencida ou peso de referência da categoria).' });
    if (semPeso) avisos.push({ codigo: 'PARCIAL', mensagem: 'Parcial: ' + semPeso + ' cabeça(s) sem pesagem e sem peso de referência da categoria ficaram fora do peso vivo e da UA (a contagem de cabeças as inclui).' });
    return { motivo: null, linhas: linhas, totais: {}, avisos: avisos };
  }

  // ------------------------------------------------------------------ 3. Histórico de movimentações ----
  /**
   * Relatório 3, Histórico de movimentações (P, Pr, Pa, An): cada linha vigente do período que muda o estado do animal no replay
   * da linha do tempo (Timeline.passos, a regra do inventário em D) — a entrada, a saída e a mudança de pasto —, com o efeito no
   * recorte: +1 quando o animal passa a estar no rebanho (na propriedade, no pasto do filtro), −1 quando deixa de estar, 0 no
   * movimento dentro do recorte. O saldo (a soma dos efeitos) é a diferença das cabeças do recorte no fim do período e na véspera
   * do início.
   */
  function movimentacoes(L, v) {
    var per = v.periodo;
    if (per.motivo) return semDados_(per.motivo);
    var pa = nulo_(v.filtros.pasture_id);
    var pr = nulo_(v.filtros.property_id);
    var noRecorte = function (e) {
      if (!e.presente) return false;
      if (pa !== null && e.pasture_id !== pa) return false;
      if (pr !== null && InventoryService.propriedadeDe(L, e.pasture_id, e.entrada ? e.entrada.event_id : null) !== pr) return false;
      return true;
    };
    var porAnimal = Utils.agruparPor(L.f.todasAsLinhas(), 'animal_id');
    var ids = vazio_(v.animal_id) ? Object.keys(porAnimal) : [v.animal_id];
    var linhas = [];
    ids.forEach(function (id) {
      var a = L.repo.porId('ANIMAIS', id);
      Timeline.passos(porAnimal[id] || []).forEach(function (p) {
        var l = p.linha;
        if (!noPeriodo_(per, l.event_date)) return;
        if (p.antes.presente === p.depois.presente && p.antes.pasture_id === p.depois.pasture_id) return;
        var r0 = noRecorte(p.antes);
        var r1 = noRecorte(p.depois);
        if (!r0 && !r1) return;
        var lugar = function (e) { return e.presente ? [nomePasto_(L, e.pasture_id), 'SEM_PASTO'] : [null, 'FORA_DO_REBANHO']; };
        linhas.push(linha_(l.event_animal_id, {
          data: [l.event_date], tipo: [rotuloEvento_(l.event_type, l.event_subtype)], animal: [rotuloAnimal_(L, id, l.event_date)],
          origem: lugar(p.antes), destino: lugar(p.depois), efeito: [(r1 ? 1 : 0) - (r0 ? 1 : 0)],
        }, { ord_: [l.event_date, Timeline.classe(l), l.ordem_seq || 0, l.event_seq || 0, a ? a.codigo_interno : id] }));
      });
    });
    linhas = Utils.ordenarPor(linhas, [0, 1, 2, 3, 4].map(function (k) { return function (x) { return x.ord_[k]; }; }));
    linhas.forEach(function (l) { delete l.ord_; });
    return { motivo: null, linhas: linhas, totais: {}, avisos: [] };
  }

  // ------------------------------------------------------------------ 4. Histórico individual ----
  var CONFIANCA = { CONFIRMADA: 'Confirmada', ESTIMADA: 'Estimada', DESCONHECIDA: 'Não se sabe' };
  var ORIGEM = { NASCIDO: 'Nasceu na fazenda', COMPRADO: 'Comprado', DESCONHECIDA: 'Não se sabe' };
  /** O nome de cada campo das correções de cadastro (o da tela de correção; os três dos outros ajustes, como na ficha). */
  var CAMPO_AJUSTE = { categoria_manual_id: 'Categoria', pasto_atual_id: 'Pasto', brinco: 'Brinco' };
  var LISTA_AJUSTE = { sexo: SEXOS, data_nascimento_confianca: CONFIANCA, mae_confianca: CONFIANCA, pai_confianca: CONFIANCA, data_entrada_confianca: CONFIANCA, origem: ORIGEM };
  function dataBr_(d) {
    return d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4);
  }
  /** O valor de uma correção em palavras (como Store.valorLegivel na ficha): o nome do pasto, da categoria e do animal, nunca o identificador. */
  function valorAjuste_(L, campo, v, data) {
    if (vazio_(v)) return campo === 'categoria_manual_id' ? 'automática' : '—';
    if (campo === 'pasto_atual_id') return nomePasto_(L, v) || 'outro pasto';
    if (campo === 'categoria_manual_id') { var c = L.categoriaPorId[v]; return c ? c.nome : 'outra categoria'; }
    if (campo === 'mae_id' || campo === 'pai_id') return rotuloAnimal_(L, v, data) || 'outro animal';
    if (v === 'S' || v === true) return 'sim';
    if (v === 'N' || v === false) return 'não';
    if (LISTA_AJUSTE[campo]) return LISTA_AJUSTE[campo][v] || String(v);
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return dataBr_(v);
    return String(v);
  }
  function rotuloCampo_(campo) {
    var def = EventCatalog.CAMPOS_CORRIGIVEIS[campo];
    return CAMPO_AJUSTE[campo] || (def ? def.rotulo : campo);
  }
  /** O parto em palavras: na mãe, as crias vivas (com o brinco ou o código) e os natimortos; na cria, de quem é cria. */
  function textoNascimento_(L, x, a) {
    var r = L.repo.por('REPRODUCAO', 'event_id', x.event_id).filter(function (y) { return y.tipo_evento === 'PARTO'; })[0] || null;
    if (x.papel === 'CRIA') {
      var mae = r ? r.animal_id : a.mae_id;
      var rm = rotuloAnimal_(L, mae, x.event_date);
      return rm ? 'cria da ' + rm : null;
    }
    var vivas = L.repo.por('EVENTO_ANIMAIS', 'event_id', x.event_id).filter(function (l) { return l.papel === 'CRIA'; }).map(function (l) { return rotuloAnimal_(L, l.animal_id, x.event_date) || '?'; });
    var natimortos = r && typeof r.qtd_natimortos === 'number' ? r.qtd_natimortos : 0;
    var partes = [];
    if (vivas.length) partes.push((vivas.length === 1 ? '1 cria viva' : vivas.length + ' crias vivas') + ' (' + vivas.join(', ') + ')');
    if (natimortos) partes.push(natimortos === 1 ? '1 natimorto' : natimortos + ' natimortos');
    return partes.length ? 'pariu: ' + partes.join(' e ') : null;
  }
  /**
   * O detalhe de um evento do animal (bloco I da ficha), em palavras: o subtipo, o parto, o pasto (a entrada, a mudança e a saída),
   * as correções de cadastro (o campo e os valores legíveis) e a descrição.
   */
  function detalhe_(L, x, a) {
    var partes = [];
    if (x.rotulo_subtipo) partes.push(x.rotulo_subtipo);
    if (x.event_type === 'NASCIMENTO') { var tn = textoNascimento_(L, x, a); if (tn) partes.push(tn); }
    var origem = vazio_(x.pasto_origem_id) ? null : nomePasto_(L, x.pasto_origem_id) || '?';
    if (!vazio_(x.pasto_destino_id)) partes.push('pasto: ' + (origem ? origem + ' → ' : '') + (nomePasto_(L, x.pasto_destino_id) || '?'));
    else if (x.efeito === -1 && origem) partes.push('saiu do pasto: ' + origem);
    (x.ajustes || []).forEach(function (j) {
      if (vazio_(j.campo) || j.campo === 'pasto_atual_id' && !vazio_(x.pasto_destino_id)) return;
      partes.push(rotuloCampo_(j.campo) + ': ' + valorAjuste_(L, j.campo, j.valor_anterior, x.event_date) + ' → ' + valorAjuste_(L, j.campo, j.valor_novo, x.event_date));
    });
    if (!vazio_(x.description)) partes.push(x.description);
    return partes.length ? partes.join(' · ') : null;
  }
  /**
   * Relatório 4, Histórico individual (An): os eventos do animal que valem (AnimalService.eventosDoAnimal, o bloco I da ficha: o
   * estornado, o substituído e o próprio estorno ficam fora; o corrigido vem na versão de hoje), com o peso registrado no evento e o
   * valor do animal no evento (as alocações dele nos lançamentos do evento, pelo rateio de hoje, sem as despesas de venda); os
   * lançamentos rateados ao animal sem evento dele entram como linhas próprias. O custo acumulado é o do bloco H da ficha
   * (Custos.blocoFicha: aquisição + custeio da passagem atual, ou da última). Sem o animal no filtro: nenhuma linha
   * (ESCOLHA_O_ANIMAL).
   */
  function historico(L, v) {
    if (vazio_(v.animal_id)) return semDados_('ESCOLHA_O_ANIMAL');
    var a = L.repo.porId('ANIMAIS', v.animal_id);
    var evs = AnimalService.eventosDoAnimal(L.tx, L, a).filter(function (x) { return x.vigente && x.event_type !== 'ESTORNO'; });
    var h = Custos.blocoFicha(L.tx, L, a);
    var doEvento = {};
    evs.forEach(function (x) { doEvento[x.event_id] = true; });
    var valorDo = {};
    var soltos = [];
    h.lancamentos.forEach(function (x) {
      if (doEvento[x.event_id]) {
        if (x.natureza !== 'DESPESA_VENDA') valorDo[x.event_id] = (valorDo[x.event_id] || 0) + (x.valor_alocado || 0);
      } else soltos.push(x);
    });
    var pesos = {};
    L.f.pesagens(a.animal_id).forEach(function (p) { if (typeof p.peso_kg === 'number') pesos[p.event_id] = p.peso_kg; });
    var linhas = evs.map(function (x, i) {
      return linha_(x.event_id, {
        data: [x.event_date], evento: [rotuloEvento_(x.event_type, null)], detalhe: [detalhe_(L, x, a), 'SEM_DETALHE'],
        peso_kg: [numero_(pesos[x.event_id]), 'SEM_PESO_NO_EVENTO'], valor: [x.event_id in valorDo ? valorDo[x.event_id] : null, 'SEM_VALOR_NO_EVENTO'],
      }, { ord_: [x.event_date, 0, i] });
    });
    soltos.forEach(function (x, i) {
      linhas.push(linha_('lancamento:' + x.financial_id + ':' + (x.rateio_event_id || ''), {
        data: [x.data_competencia || x.event_date], evento: [NATUREZA[x.natureza] || x.natureza],
        detalhe: [[x.conta_nome, x.descricao].filter(function (t) { return !vazio_(t); }).join(' · '), 'SEM_DETALHE'],
        peso_kg: [null, 'SEM_PESO_NO_EVENTO'], valor: [numero_(x.valor_alocado), 'SEM_VALOR_NO_EVENTO'],
      }, { ord_: [x.data_competencia || x.event_date, 1, i] }));
    });
    linhas = Utils.ordenarPor(linhas, [0, 1, 2].map(function (k) { return function (x) { return x.ord_[k]; }; }));
    linhas.forEach(function (l) { delete l.ord_; });
    var custo = indicador_(h.custo_acumulado, h.desde ? 'SEM_AQUISICAO' : 'FORA_DO_REBANHO', h.lancamentos.length);
    var avisos = h.nota_rateio ? [{ codigo: 'RATEIO_DEPOIS_DA_SAIDA', mensagem: h.nota_rateio }] : [];
    if (h.custo_acumulado === null && h.desde) avisos.push({ codigo: 'PARCIAL', mensagem: 'Custo acumulado vazio: o custo de aquisição deste animal não é conhecido (a entrada sem valor).' });
    return { motivo: null, linhas: linhas, totais: { custo_acumulado: custo }, avisos: avisos };
  }

  // ------------------------------------------------------------------ 5. Nascimentos ----
  /**
   * Relatório 5, Nascimentos (P, Pr, Pa, S): uma linha por cria dos partos vigentes do período — as nascidas vivas (as linhas CRIA
   * da linha do tempo, com o sexo e o peso ao nascer da pesagem do parto) e os natimortos (REPRODUCAO, qtd_natimortos: sem
   * cadastro de animal). O pasto e a propriedade são os da cria no nascimento (o destino dela; o natimorto, o das crias vivas do
   * parto ou o da mãe naquele dia). Com o filtro de sexo, os natimortos (sem sexo) ficam fora. `grupo` = o parto (o evento).
   */
  function nascimentos(L, v) {
    var per = v.periodo;
    if (per.motivo) return semDados_(per.motivo);
    var f = v.filtros;
    var crias = {};
    L.f.todasAsLinhas().forEach(function (l) {
      if (l.event_type !== 'NASCIMENTO' || l.papel !== 'CRIA' || l.efeito !== 1 || l.pre_marco_zero || !noPeriodo_(per, l.event_date)) return;
      (crias[l.event_id] = crias[l.event_id] || []).push(l);
    });
    var partos = {};
    L.repo.vigentes('REPRODUCAO').forEach(function (r) {
      if (r.tipo_evento !== 'PARTO' || !L.f.vale(r.event_id)) return;
      var ev = L.f.evento(r.event_id);
      if (!ev || ev.pre_marco_zero === true || !noPeriodo_(per, ev.event_date)) return;
      partos[r.event_id] = r;
    });
    var casa = function (pasto, propriedade, sexo) {
      if (!vazio_(f.pasture_id) && pasto !== f.pasture_id) return false;
      if (!vazio_(f.property_id) && propriedade !== f.property_id) return false;
      if (!vazio_(f.sexo) && sexo !== f.sexo) return false;
      return true;
    };
    var linhas = [];
    Utils.unicos(Object.keys(crias).concat(Object.keys(partos))).forEach(function (eid) {
      var ev = L.f.evento(eid);
      var r = partos[eid] || null;
      var vivas = crias[eid] || [];
      var data = ev.event_date;
      var maeId = r ? r.animal_id : null;
      var cad0 = vivas.length ? L.repo.porId('ANIMAIS', vivas[0].animal_id) : null;
      if (maeId === null && cad0 && !vazio_(cad0.mae_id)) maeId = cad0.mae_id;
      var paiId = r && !vazio_(r.touro_id) ? r.touro_id : cad0 && !vazio_(cad0.pai_id) ? cad0.pai_id : null;
      var mae = [rotuloAnimal_(L, maeId, data), 'DADOS_INSUFICIENTES'];
      var pai = [rotuloAnimal_(L, paiId, data), 'SEM_PAI'];
      var ordem = [data, L.f.ordemSeq(eid) || ev.event_seq || 0];
      var pastoDoParto = null;
      Utils.ordenarPor(vivas.map(function (l) { return { l: l, a: L.repo.porId('ANIMAIS', l.animal_id) || {} }; }), function (x) { return x.a.codigo_interno; }).forEach(function (x, i) {
        var pasto = nulo_(x.l.pasto_destino_id);
        if (pastoDoParto === null) pastoDoParto = pasto;
        if (!casa(pasto, InventoryService.propriedadeDe(L, pasto, eid), x.a.sexo)) return;
        var peso = null;
        L.f.pesagens(x.l.animal_id).forEach(function (p) { if (p.event_id === eid && typeof p.peso_kg === 'number') peso = p.peso_kg; });
        linhas.push(linha_(x.l.animal_id, {
          data: [data], mae: mae, pai: pai, cria: [rotuloAnimal_(L, x.l.animal_id, data)], nasceu: ['Vivo'], sexo: [SEXOS[x.a.sexo] || null], peso_kg: [peso, 'SEM_PESO_AO_NASCER'],
        }, { grupo: eid, ord_: ordem.concat([0, i]) }));
      });
      var natimortos = r && typeof r.qtd_natimortos === 'number' ? r.qtd_natimortos : 0;
      if (!natimortos || !vazio_(f.sexo)) return;
      var pastoN = pastoDoParto !== null ? pastoDoParto : maeId ? Timeline.pastoAntesDaSaida(L.f.linhas(maeId), data, L.marcoZero).pasture_id : null;
      if (!casa(nulo_(pastoN), InventoryService.propriedadeDe(L, pastoN, eid), null)) return;
      for (var k = 0; k < natimortos; k++) {
        linhas.push(linha_(eid + ':natimorto:' + (k + 1), {
          data: [data], mae: mae, pai: pai, cria: [null, 'NATIMORTO'], nasceu: ['Natimorto'], sexo: [null, 'NATIMORTO'], peso_kg: [null, 'NATIMORTO'],
        }, { grupo: eid, ord_: ordem.concat([1, k]) }));
      }
    });
    linhas = Utils.ordenarPor(linhas, [0, 1, 2, 3].map(function (k) { return function (x) { return x.ord_[k]; }; }));
    linhas.forEach(function (l) { delete l.ord_; });
    return { motivo: null, linhas: linhas, totais: {}, avisos: [] };
  }

  // ------------------------------------------------------------------ 6 e 7. Compras e vendas ----
  /** As negociações vigentes do período (COMPRAS ou VENDAS, o evento que vale) com o filtro de propriedade e de parceiro. */
  function negociacoes_(L, v, tabela) {
    var per = v.periodo;
    var out = [];
    L.repo.vigentes(tabela).forEach(function (row) {
      var ev = L.f.evento(row.event_id);
      if (!ev || !L.f.vale(row.event_id) || !noPeriodo_(per, ev.event_date)) return;
      if (!vazio_(v.filtros.property_id) && ev.property_id !== v.filtros.property_id) return;
      if (!vazio_(v.partner_id) && ev.partner_id !== v.partner_id) return;
      out.push({ row: row, ev: ev });
    });
    return Utils.ordenarPor(out, [function (x) { return x.ev.event_date; }, function (x) { return L.f.ordemSeq(x.ev.event_id) || x.ev.event_seq || 0; }]);
  }
  /**
   * Relatório 6, Compras (P, Pr, Pc): as compras vigentes do período (a negociação gravada em COMPRAS), com o fornecedor, as
   * cabeças, o peso vivo do lote, a forma do preço, o valor dos animais, o frete, os outros custos (o vazio da compra sem frete é
   * zero de verdade: o custo total da compra soma os três), o custo total e os preços médios por cabeça e por kg vivo, pela regra
   * única (FinancialService.precosMedios sobre o valor dos animais).
   */
  function compras(L, v) {
    var per = v.periodo;
    if (per.motivo) return semDados_(per.motivo);
    var linhas = negociacoes_(L, v, 'COMPRAS').map(function (x) {
      var c = x.row;
      var peso = numero_(c.peso_total_kg);
      var pm = FinancialService.precosMedios({ valor: c.valor_animais, cabecas: c.qtd_animais, peso_vivo_total: peso, peso_carcaca_total: null, base_peso: nulo_(c.base_peso), rendimento_pct: numero_(c.rendimento_carcaca_pct), rendimento_tipo: nulo_(c.rendimento_tipo) }, {});
      return linha_(x.ev.event_id, {
        data: [x.ev.event_date], fornecedor: [nomeParceiro_(L, x.ev.partner_id), 'SEM_PARCEIRO'], cabecas: [numero_(c.qtd_animais)],
        peso_kg: [peso, 'SEM_PESO_NA_NEGOCIACAO'], modalidade: [MODALIDADE[c.modalidade] || nulo_(c.modalidade)],
        base_peso: [c.modalidade === 'ARROBA' ? BASE_PESO[c.base_peso] || nulo_(c.base_peso) : null, c.modalidade === 'ARROBA' ? 'DADOS_INSUFICIENTES' : 'NAO_SE_APLICA'],
        valor_animais: [numero_(c.valor_animais)], frete: [numero_(c.frete) === null ? 0 : c.frete], outros_custos: [numero_(c.outros_custos) === null ? 0 : c.outros_custos],
        custo_total: [numero_(c.valor_total)], preco_cabeca: [pm.preco_medio_cabeca], preco_kg: [pm.preco_medio_kg, 'SEM_PESO_NA_NEGOCIACAO'],
      });
    });
    return { motivo: null, linhas: linhas, totais: {}, avisos: [] };
  }
  /** O texto da base do R$/@ (07, seção 4.1: todo R$/@ mostra a base). */
  function textoBase_(base, rend, padrao) {
    var pct = typeof rend === 'number' ? Utils.formatarNumero(rend, 1) + '%' : null;
    if (padrao) return '@ estimada pelo rendimento padrão' + (pct ? ' de ' + pct : '') + ' (só referência)';
    if (base === 'CARCACA') return '@ de carcaça';
    if (base === 'NEGOCIADA') return '@ negociada' + (pct ? ' a ' + pct : '');
    return '@ estimada' + (pct ? ' a ' + pct : '');
  }
  /**
   * Relatório 7, Vendas (P, Pr, Pc): as vendas vigentes do período (a negociação gravada em VENDAS), com o comprador, as cabeças, o
   * peso vivo, a carcaça (o romaneio), o rendimento e o tipo dele, o valor bruto, a receita (bruto − desconto) e as deduções
   * (EventService.totaisDaVenda: a conta do detalhe do evento) e o R$/@ pela regra única (FinancialService.precosMedios) com a
   * arroba e o rendimento padrão GUARDADOS na venda (payload `parametros_arroba`, nunca os de hoje) e a base dele. A venda gravada
   * antes de guardar os parâmetros, ou com eles mexidos à mão, fica sem o R$/@, com o motivo.
   */
  function vendas(L, v) {
    var per = v.periodo;
    if (per.motivo) return semDados_(per.motivo);
    var linhas = negociacoes_(L, v, 'VENDAS').map(function (x) {
      var vd = x.row;
      var tot = EventService.totaisDaVenda(L.repo, x.ev);
      var pa = x.ev.payload_json && typeof x.ev.payload_json === 'object' ? x.ev.payload_json.parametros_arroba : undefined;
      var vivo = numero_(vd.peso_vivo_total_kg);
      var carcaca = numero_(vd.peso_carcaca_total_kg);
      var rend = numero_(vd.rendimento_carcaca_pct);
      var arroba = [null, 'SEM_PARAMETROS_DA_VENDA'];
      var base = [null, 'SEM_PARAMETROS_DA_VENDA'];
      if (pa !== undefined && pa !== null && !Config.formaParametrosArroba(pa)) { arroba = [null, 'PARAMETROS_QUEBRADOS']; base = [null, 'PARAMETROS_QUEBRADOS']; }
      else if (pa !== undefined && pa !== null) {
        var pm = FinancialService.precosMedios({ valor: tot.receita, cabecas: vd.qtd_animais, peso_vivo_total: vivo, peso_carcaca_total: carcaca, base_peso: nulo_(vd.base_peso), rendimento_pct: rend, rendimento_tipo: nulo_(vd.rendimento_tipo) }, pa);
        if (pm.preco_medio_arroba !== null) { arroba = [pm.preco_medio_arroba]; base = [textoBase_(pm.arroba_base, rend, false)]; }
        else if (pm.equivalente_arroba) { arroba = [pm.equivalente_arroba.preco_arroba]; base = [textoBase_('ESTIMADA', pm.equivalente_arroba.rendimento_pct, true)]; }
        else { arroba = [null, 'SEM_ARROBAS']; base = [null, 'SEM_ARROBAS']; }
      }
      return linha_(x.ev.event_id, {
        data: [x.ev.event_date], comprador: [nomeParceiro_(L, x.ev.partner_id), 'SEM_PARCEIRO'], cabecas: [numero_(vd.qtd_animais)],
        peso_vivo_kg: [vivo, 'SEM_PESO_NA_NEGOCIACAO'], carcaca_kg: [carcaca, 'SEM_CARCACA'], rendimento_pct: [rend, 'SEM_RENDIMENTO'],
        rendimento_tipo: [RENDIMENTO_TIPO[vd.rendimento_tipo] || nulo_(vd.rendimento_tipo), 'SEM_RENDIMENTO'],
        valor_bruto: [tot.valor_bruto], receita: [tot.receita], deducoes: [tot.deducoes], preco_arroba: arroba, base_arroba: base,
      });
    });
    return { motivo: null, linhas: linhas, totais: {}, avisos: [] };
  }

  // ------------------------------------------------------------------ 8. Pesagens ----
  /** O motivo da célula vazia do ganho, dos dias e do GMD pela causa de WeightService.gmdDaPesagem. */
  var MOTIVO_GMD = { INTERVALO_CURTO: 'INTERVALO_CURTO', FORA_DO_REBANHO: 'FORA_DO_REBANHO', ANTERIOR_AO_MARCO_ZERO: 'ANTERIOR_AO_MARCO_ZERO', PESAGEM_ESTIMADA: 'PESAGEM_ESTIMADA', OUTRA_NO_MESMO_DIA: 'OUTRA_NO_MESMO_DIA', PRIMEIRA_PESAGEM: 'PRIMEIRA_PESAGEM' };
  /**
   * Relatório 8, Pesagens (P, Pr, Pa, S, C, An): as pesagens vigentes do período (WeightService.serie: as da curva de peso da
   * ficha), com o método, e o ganho, os dias e o GMD do intervalo que termina nela pela conta da ficha e do modo curral
   * (WeightService.gmdDaPesagem: só entre pesagens individuais da mesma permanência, a última de cada dia, com o intervalo mínimo;
   * nunca antes do marco zero), sobre os fatos até o fim do período (Timeline.fonteAte). O pasto, a propriedade e a categoria do
   * filtro são os do animal no dia da pesagem (o pasto antes das saídas do dia). `grupo` = o animal.
   */
  function pesagens(L, v) {
    var per = v.periodo;
    if (per.motivo) return semDados_(per.motivo);
    var f = v.filtros;
    var fD = Timeline.fonteAte(L.f, per.fim);
    var animais = vazio_(v.animal_id) ? L.animais : [L.repo.porId('ANIMAIS', v.animal_id)];
    var linhas = [];
    animais.forEach(function (a) {
      if (!a || (!vazio_(f.sexo) && a.sexo !== f.sexo)) return;
      var s = WeightService.serie(fD, a.animal_id, L.params);
      if (!s.length) return;
      var periodos = null;
      s.forEach(function (x, i) {
        if (!noPeriodo_(per, x.data)) return;
        if (!vazio_(f.pasture_id) || !vazio_(f.property_id)) {
          var ls = fD.linhas(a.animal_id);
          var pasto = Timeline.pastoAntesDaSaida(ls, x.data, L.marcoZero).pasture_id;
          if (!vazio_(f.pasture_id) && pasto !== f.pasture_id) return;
          if (!vazio_(f.property_id)) {
            var ent = Timeline.situacaoEm(ls, x.data, L.marcoZero).entrada;
            if (InventoryService.propriedadeDe(L, pasto, ent ? ent.event_id : null) !== f.property_id) return;
          }
        }
        if (!vazio_(f.category_id)) { var c = AnimalService.categoriaEm(L, a, x.data); if (!c || c.category_id !== f.category_id) return; }
        if (periodos === null) periodos = WeightService.permanencias(fD, a.animal_id);
        var g = WeightService.gmdDaPesagem(s, i, periodos, L.params);
        var motivo = MOTIVO_GMD[g.causa] || 'DADOS_INSUFICIENTES';
        var comIntervalo = g.intervalo && g.conta;
        linhas.push(linha_(x.weight_id, {
          data: [x.data], animal: [rotuloAnimal_(L, a.animal_id, x.data)], peso_kg: [x.peso_kg], metodo: [METODO[x.metodo] || nulo_(x.metodo)],
          ganho_kg: [comIntervalo ? g.intervalo.ganho_kg : null, motivo], dias: [comIntervalo ? g.intervalo.dias : null, motivo], gmd: [g.gmd_kg_dia, motivo],
        }, { grupo: a.animal_id, ord_: [x.data, x.ord, x.seq, a.codigo_interno] }));
      });
    });
    linhas = Utils.ordenarPor(linhas, [0, 1, 2, 3].map(function (k) { return function (x) { return x.ord_[k]; }; }));
    linhas.forEach(function (l) { delete l.ord_; });
    var estimadas = linhas.filter(function (l) { return l.motivos.gmd === 'PESAGEM_ESTIMADA'; }).length;
    var avisos = estimadas ? [{ codigo: 'COBERTURA', mensagem: estimadas + ' de ' + linhas.length + ' pesagem(ns) estimada(s) (estimativa visual, média do lote' + (L.params.gmd_aceita_fita === true ? '' : ' ou fita') + '): entram no peso médio e ficam fora do ganho médio diário.' }] : [];
    return { motivo: null, linhas: linhas, totais: {}, avisos: avisos };
  }

  // ------------------------------------------------------------------ 9. Desempenho por categoria ----
  /**
   * Os presentes em D no recorte (sexo pelo cadastro, pasto e propriedade em D), por categoria em D: {geral, porCat}. `soInicial`:
   * o saldo inicial no lugar logo depois da ENTRADA_INICIAL (InventoryService.rebanhoInicial, a fonte do relatório 13), o início
   * do período que começa no marco zero; não a posição ao fim do marco zero, que perde quem morreu, foi vendido ou mudou de pasto
   * nele (revisão da Fase 5, rodada 4, achado 1; CONTRATOS, seção 86.1).
   */
  function composicoes_(L, data, f, soInicial) {
    var pr = soInicial ? InventoryService.rebanhoInicial(L) : InventoryService.presentes(L, data);
    if (pr.motivo) return null;
    var itens = pr.itens.filter(function (x) {
      if (!vazio_(f.sexo) && x.registro.sexo !== f.sexo) return false;
      if (!vazio_(f.pasture_id) && x.pasture_id !== f.pasture_id) return false;
      if (!vazio_(f.property_id) && x.property_id !== f.property_id) return false;
      return true;
    });
    var grupos = {};
    itens.forEach(function (x) { var c = AnimalService.categoriaEm(L, x.registro, data); var k = c ? c.category_id : 'SEM_CATEGORIA'; (grupos[k] = grupos[k] || []).push(x); });
    var porCat = {};
    Object.keys(grupos).forEach(function (k) { porCat[k] = InventoryService.compor(L, grupos[k], data); });
    return { geral: InventoryService.compor(L, itens, data), porCat: porCat };
  }
  /**
   * A composição no início do período (relatório 9): a posição ao fim da véspera do início efetivo; se a véspera fica antes do
   * marco zero (o período começa nele, ou antes), o rebanho inicial — a regra de InventoryService.mortalidade, em que a entrada
   * inicial do marco zero é o início e as outras entradas do dia são entradas.
   */
  function inicioDoPeriodo_(L, per, f) {
    var vespera = Utils.somaDias(per.inicio_efetivo, -1);
    return vespera >= L.marcoZero ? composicoes_(L, vespera, f) : composicoes_(L, L.marcoZero, f, true);
  }
  function motivoGmd_(ind, L) {
    var nMin = typeof L.params.indicador_n_minimo === 'number' ? L.params.indicador_n_minimo : 5;
    if (!ind || !ind.n) return 'SEM_GANHO_MEDIDO';
    if (ind.n < nMin) return 'N_MINIMO';
    return ind.motivo || 'DADOS_INSUFICIENTES';
  }
  /**
   * Relatório 9, Desempenho por categoria (P, Pr, Pa, S): por categoria, os animais com ganho medido e o GMD do período pela conta
   * dos grupos da tela de pesagens (WeightService.ganhosDoPeriodo: Σ ganho ÷ Σ dias, o ganho de cada intervalo na categoria do
   * animal no início dele, o n mínimo `indicador_n_minimo`), e as cabeças e o peso médio (o peso vigente, com a validade e a
   * referência: InventoryService.compor) no início do período e no fim do último dia. O geral (n, pesos médios e GMD) vem da
   * fonte: um animal que mudou de categoria conta uma vez. "No início" é a posição na véspera do período (inicioDoPeriodo_), a
   * mesma da mortalidade (relatório 13) e do saldo do relatório 3: quem entra no 1º dia é entrada do período, e quem sai nele
   * estava no início (revisão da Fase 5, rodada 3, achado 1; CONTRATOS, seção 85.1).
   */
  function desempenho(L, v) {
    var per = v.periodo;
    if (per.motivo) return semDados_(per.motivo);
    var f = { sexo: nulo_(v.filtros.sexo), pasture_id: nulo_(v.filtros.pasture_id), property_id: nulo_(v.filtros.property_id) };
    var g = WeightService.ganhosDoPeriodo(L, per.inicio_efetivo, per.fim, f);
    var ini = inicioDoPeriodo_(L, per, f);
    var fim = composicoes_(L, per.fim, f);
    var ids = Utils.unicos(Object.keys(g.por_categoria).concat(Object.keys(ini.porCat), Object.keys(fim.porCat)));
    var prioridade = function (k) { var c = k === 'SEM_CATEGORIA' ? null : L.categoriaPorId[k]; return c && typeof c.prioridade === 'number' ? c.prioridade : 9999; };
    var linhas = Utils.ordenarPor(ids, [prioridade, function (k) { return k; }]).map(function (k) {
      var ind = g.por_categoria[k] || null;
      var ci = ini.porCat[k] || null;
      var cf = fim.porCat[k] || null;
      var cat = k === 'SEM_CATEGORIA' ? null : L.categoriaPorId[k];
      return linha_(k, {
        categoria: [k === 'SEM_CATEGORIA' ? 'Sem categoria' : cat ? cat.nome : k], n: [ind ? ind.n : 0],
        cabecas_inicio: [ci ? ci.cabecas : 0], peso_inicio: [ci ? ci.peso_medio.valor : null, motivoDoPeso_(ci, ci ? ci.peso_medio.motivo : null)],
        cabecas_fim: [cf ? cf.cabecas : 0], peso_fim: [cf ? cf.peso_medio.valor : null, motivoDoPeso_(cf, cf ? cf.peso_medio.motivo : null)],
        gmd: [ind ? ind.valor : null, motivoGmd_(ind, L)],
      });
    });
    var avisos = [];
    [['início', ini.geral], ['fim', fim.geral]].forEach(function (x) {
      var pm = x[1].peso_medio;
      if (pm.estimado) avisos.push({ codigo: 'COBERTURA', mensagem: 'Peso médio do ' + x[0] + ' estimado em parte: ' + Utils.formatarNumero(pm.pct_estimado, 1) + '% das cabeças com peso têm o peso estimado (estimativa visual, pesagem vencida ou peso de referência da categoria).' });
    });
    return {
      motivo: null, linhas: linhas, avisos: avisos,
      totais: {
        n: indicador_(g.geral.n, null, g.geral.n),
        peso_inicio: indicador_(ini.geral.peso_medio.valor, motivoDoPeso_(ini.geral, ini.geral.peso_medio.motivo), ini.geral.peso_medio.n, { estimado: ini.geral.peso_medio.estimado === true }),
        peso_fim: indicador_(fim.geral.peso_medio.valor, motivoDoPeso_(fim.geral, fim.geral.peso_medio.motivo), fim.geral.peso_medio.n, { estimado: fim.geral.peso_medio.estimado === true }),
        gmd: indicador_(g.geral.valor, motivoGmd_(g.geral, L), g.geral.n),
      },
    };
  }

  // ------------------------------------------------------------------ leituras ----
  /** As abas de cada fonte (além das do leitor dos animais e das dos filtros; ReportService junta tudo num lote só). */
  var LEITURAS = {
    pastos: function () { return PastureService.leiturasConsulta(); },
    movimentacoes: function () { return ['PROPRIEDADES']; },
    historico: function () { return Custos.leituras(); },
    nascimentos: function () { return ['PROPRIEDADES']; },
    compras: function () { return ['COMPRAS', 'PARCEIROS', 'PROPRIEDADES']; },
    vendas: function () { return ['VENDAS', 'FINANCEIRO', 'PLANO_CONTAS', 'PARCEIROS', 'PROPRIEDADES']; },
    pesagens: function () { return WeightService.leituras(); },
    desempenho: function () { return WeightService.leituras(); },
  };
  function leituras(id) {
    return LEITURAS[id]();
  }

  return {
    // Os apoios das fontes, também os das fontes dos relatórios 10 a 17 (ReportSources2): a linha com o motivo de cada célula
    // vazia, o relatório sem dado, o indicador, o animal pelo brinco da data, os nomes e o porquê do GMD vazio.
    apoio: { linha: linha_, semDados: semDados_, indicador: indicador_, rotuloAnimal: rotuloAnimal_, nomePasto: nomePasto_, nomePropriedade: nomePropriedade_, motivoGmd: motivoGmd_ },
    leituras: leituras,
    pastos: pastos,
    movimentacoes: movimentacoes,
    historico: historico,
    nascimentos: nascimentos,
    compras: compras,
    vendas: vendas,
    pesagens: pesagens,
    desempenho: desempenho,
  };
})();
