/**
 * Patrimonio — os preços de referência (TABELA_PRECOS) e o patrimônio pecuário numa data (Fase 4, E4.6; 03a, seção 4.14;
 * 07-financeiro-e-indicadores.md, seção 7; 05, RN-085 a RN-087; 08-ux-ui.md, seção 3, "Financeiro: patrimônio"). Puro.
 *
 * - `preco.salvar`: preço novo é linha nova (só de inserção; nenhuma coluna é editável): o preço de uma data passada continua
 *   o que valia nela. Preço vigente em D para um alvo: entre as linhas dele com início até D e fim vazio ou a partir de D, a de
 *   início mais recente; no mesmo início, a gravada depois (a linha nova com o mesmo início substitui a anterior). O rendimento
 *   de carcaça da base ARROBA fica gravado na linha (o padrão das configurações quando vem vazio): o valor de uma data passada
 *   não muda com o parâmetro mudado depois (fato congelado).
 * - O valor do animal em D (07, seção 7): o valor manual dele (escopo ANIMAL) vigente em D e dentro de
 *   `patrimonio_valor_manual_validade_dias` contados do início → o preço da categoria do animal em D → a linha geral → sem
 *   referência (o animal fica fora da soma e é contado; nunca vale zero). CABECA = o valor; KG_VIVO = peso vigente em D ×
 *   R$/kg; ARROBA = peso vigente em D × rendimento ÷ 100 ÷ `arroba_kg` × R$/@. O peso vigente em D é o mesmo da UA e do
 *   peso médio (AnimalService.pesoVigente: a última pesagem até D dentro da validade; vencida ou ausente, o de referência da
 *   categoria, estimado). Centavos inteiros: cada animal arredondado ao centavo (meio para cima) e o total é a soma deles.
 * - `financeiro.patrimonio` (rota extra; 08, seção 16: "rota própria, se criada, só troca a coluna de consultas"): o valor
 *   estimado do rebanho em D com a cobertura, por categoria e por pasto, e ao lado, nunca somados (RN-087), o custo (o custo de
 *   aquisição do rebanho ativo em D, o termo da conciliação) e o negociado (as vendas do período); a série mensal sem tabela de
 *   snapshots (cada ponto = o rebanho em D por replay × o preço vigente em D).
 * - `preco.aplicarAbertura`: o valor de abertura do rebanho inicial pela tabela de preços do marco zero (07, seção 6), num
 *   comando só: a correção de cada rebanho inicial com o modo TABELA_PRECOS (o motor de eventos calcula o valor de cada animal
 *   pela mesma conta do patrimônio no marco zero e congela). DESFAZER tira os valores da tabela (o rebanho volta a ficar sem
 *   valor de abertura). Auditado como toda correção de evento (o substituto aponta o original, com a justificativa).
 *
 * Regra de tempo (o número pedido numa data D): só os fatos até D (o rebanho, a categoria e o peso em D pela linha do tempo; o
 * preço com início até D) e, lidos como estão hoje por desenho, as regras e o peso de referência das categorias, os pastos, os
 * parâmetros `peso_validade_dias`, `patrimonio_valor_manual_validade_dias`, `arroba_kg` e o nome das contas.
 */
var Patrimonio = (function () {
  var ESCOPOS = ['ANIMAL', 'CATEGORIA', 'GERAL'];
  var BASES = ['CABECA', 'KG_VIVO', 'ARROBA'];
  var CAMPOS = ['escopo', 'animal_id', 'category_id', 'base', 'valor', 'rendimento_carcaca_pct', 'vigencia_inicio', 'vigencia_fim', 'fonte', 'observacoes'];
  /** R$ 1.000.000,00 por cabeça, kg ou arroba: o teto que mantém a conta do valor em inteiros exatos. */
  var VALOR_MAX = 100000000;
  var SERIE_PADRAO = 12;
  var SERIE_MAX = 36;
  var ACOES_ABERTURA = ['APLICAR', 'DESFAZER'];
  var SEXOS = ['M', 'F'];
  var FORA_DO_PATRIMONIO = { EXTERNO: true, ANULADO: true, PENDENTE: true };
  var ROTULO_ESCOPO = { ANIMAL: 'valor manual do animal', CATEGORIA: 'preço da categoria', GERAL: 'preço geral' };
  var ROTULO_BASE = { CABECA: 'por cabeça', KG_VIVO: 'por kg vivo', ARROBA: 'por arroba' };

  function vazio_(v) {
    return v === null || v === undefined || v === '';
  }
  function nulo_(v) {
    return vazio_(v) ? null : v;
  }
  function br_(d) {
    return Timeline.dataBr(d);
  }
  function det_(campo, codigo, mensagem) {
    return Validation.detalhe({ codigo: codigo, campo: campo, mensagem: mensagem });
  }
  function recusa_(mensagem, campo, codigo) {
    return Validation.erro('VALIDATION', mensagem, [det_(campo, codigo || 'FORMATO_INVALIDO', mensagem)]);
  }
  /** a × b ÷ c em inteiros, arredondado ao inteiro mais próximo (a metade para cima); a, b, c inteiros não negativos, c > 0. */
  function mulDiv_(n, d) {
    var q = Math.floor(n / d);
    var r = n - q * d;
    return 2 * r >= d ? q + 1 : q;
  }
  function pct_(n, d) {
    return d > 0 ? Utils.arredondar(n / d * 100, 1) : null;
  }

  // ------------------------------------------------------------------ a tabela de preços ----
  /**
   * As linhas de TABELA_PRECOS por alvo: {ANIMAL: {animal_id: [x]}, CATEGORIA: {category_id: [x]}, GERAL: [x], linhas: [x]},
   * x = {linha, pos} (pos = a ordem de gravação, o desempate da mesma vigência e da mesma hora).
   */
  function tabela(repo) {
    var T = { ANIMAL: {}, CATEGORIA: {}, GERAL: [], linhas: [] };
    if (!repo.carregada('TABELA_PRECOS')) return T;
    repo.vigentes('TABELA_PRECOS').forEach(function (r, i) {
      var x = { linha: r, pos: i };
      T.linhas.push(x);
      if (r.escopo === 'ANIMAL' && !vazio_(r.animal_id)) (T.ANIMAL[r.animal_id] = T.ANIMAL[r.animal_id] || []).push(x);
      else if (r.escopo === 'CATEGORIA' && !vazio_(r.category_id)) (T.CATEGORIA[r.category_id] = T.CATEGORIA[r.category_id] || []).push(x);
      else if (r.escopo === 'GERAL') T.GERAL.push(x);
    });
    return T;
  }
  /**
   * O que uma linha de TABELA_PRECOS precisa ter — o que `preco.salvar` grava —, conferido pela verificação de integridade e pela
   * trava (AuditService, checagem FINANCEIRO): [o problema, na linguagem do pecuarista]. O alvo de cada escopo (o animal só no
   * ANIMAL, a categoria só na CATEGORIA, nenhum no GERAL), a unidade da lista, o valor em centavos inteiros de 1 a VALOR_MAX, o
   * rendimento de carcaça só e sempre na ARROBA (entre 0 e 100, exclusivos: gravado na linha, o valor de uma data passada não
   * muda com o padrão mudado depois) e a vigência (o início uma data válida; o fim vazio ou a partir do início).
   */
  function problemasDaLinha(r) {
    var out = [];
    if (ESCOPOS.indexOf(r.escopo) < 0) out.push('a quem o preço vale ("' + r.escopo + '") não é um animal, uma categoria nem o rebanho todo');
    if (r.escopo === 'ANIMAL' && vazio_(r.animal_id)) out.push('o valor manual está sem o animal');
    if (r.escopo !== 'ANIMAL' && !vazio_(r.animal_id)) out.push('tem um animal, que só vai no valor manual');
    if (r.escopo === 'CATEGORIA' && vazio_(r.category_id)) out.push('o preço da categoria está sem a categoria');
    if (r.escopo !== 'CATEGORIA' && !vazio_(r.category_id)) out.push('tem uma categoria, que só vai no preço de uma categoria');
    if (BASES.indexOf(r.base) < 0) out.push('a unidade ("' + r.base + '") não é por cabeça, por kg vivo nem por arroba');
    if (typeof r.valor !== 'number' || Math.floor(r.valor) !== r.valor || r.valor <= 0 || r.valor > VALOR_MAX) out.push('o preço não fica entre R$ 0,01 e ' + Utils.formatarReais(VALOR_MAX) + ' por unidade');
    var rend = r.rendimento_carcaca_pct;
    if (r.base === 'ARROBA') {
      if (typeof rend !== 'number' || !(rend > 0 && rend < 100)) out.push('o preço por arroba está sem o rendimento de carcaça (entre 0 e 100%), que fica gravado no preço');
    } else if (!vazio_(rend)) out.push('tem rendimento de carcaça, que só vale no preço por arroba');
    if (typeof r.vigencia_inicio !== 'string' || !Utils.dataValida(r.vigencia_inicio)) out.push('o início da vigência não é uma data válida');
    else if (!vazio_(r.vigencia_fim) && (typeof r.vigencia_fim !== 'string' || !Utils.dataValida(r.vigencia_fim) || r.vigencia_fim < r.vigencia_inicio)) out.push('o fim da vigência não é uma data a partir do início (' + br_(r.vigencia_inicio) + ')');
    return out;
  }
  /** Vale em D: início até D e fim vazio ou a partir de D (os dois limites contam). */
  function valeEm_(r, D) {
    return !vazio_(r.vigencia_inicio) && r.vigencia_inicio <= D && (vazio_(r.vigencia_fim) || r.vigencia_fim >= D);
  }
  /** A ordem entre duas linhas do mesmo alvo que valem em D: a de início mais recente; no mesmo início, a gravada depois. */
  function maisNova_(a, b) {
    if (a.linha.vigencia_inicio !== b.linha.vigencia_inicio) return a.linha.vigencia_inicio > b.linha.vigencia_inicio;
    var ca = a.linha.created_at || '';
    var cb = b.linha.created_at || '';
    if (ca !== cb) return ca > cb;
    return a.pos > b.pos;
  }
  /** O preço vigente em D numa lista de linhas do mesmo alvo (03a, seção 4.14), ou null. */
  function vigenteEm(lista, D) {
    var melhor = null;
    (lista || []).forEach(function (x) { if (valeEm_(x.linha, D) && (!melhor || maisNova_(x, melhor))) melhor = x; });
    return melhor ? melhor.linha : null;
  }
  /**
   * A linha de preço do animal em D, pela ordem de busca (03a, seção 4.14; 07, seção 7): {linha, origem (ANIMAL, CATEGORIA,
   * GERAL ou null), manual_vencido (a linha do valor manual que passou da validade, ou null)}.
   */
  function precoDoAnimal(T, animalId, categoryId, D, validadeDias) {
    var manual = vazio_(animalId) ? null : vigenteEm(T.ANIMAL[animalId], D);
    var vencido = null;
    if (manual) {
      if (typeof validadeDias === 'number' && Utils.diffDias(manual.vigencia_inicio, D) > validadeDias) vencido = manual;
      else return { linha: manual, origem: 'ANIMAL', manual_vencido: null };
    }
    var cat = vazio_(categoryId) ? null : vigenteEm(T.CATEGORIA[categoryId], D);
    if (cat) return { linha: cat, origem: 'CATEGORIA', manual_vencido: vencido };
    var geral = vigenteEm(T.GERAL, D);
    if (geral) return { linha: geral, origem: 'GERAL', manual_vencido: vencido };
    return { linha: null, origem: null, manual_vencido: vencido };
  }
  /**
   * O valor por uma linha de preço e o peso vigente (BASE_PRECO, 03a, seção 2.2), em centavos inteiros: {valor, motivo,
   * usa_peso, arrobas, rendimento_pct}. Sem a linha → SEM_VALOR_DE_REFERENCIA; a base pede peso e não há → valor null,
   * motivo DADOS_INSUFICIENTES (`sem_peso`).
   */
  function valorPelaLinha(linha, kg, params) {
    if (!linha) return { valor: null, motivo: 'SEM_VALOR_DE_REFERENCIA', usa_peso: false, sem_peso: false, arrobas: null, rendimento_pct: null };
    if (linha.base === 'CABECA') return { valor: linha.valor, motivo: null, usa_peso: false, sem_peso: false, arrobas: null, rendimento_pct: null };
    if (typeof kg !== 'number' || !(kg > 0)) return { valor: null, motivo: 'DADOS_INSUFICIENTES', usa_peso: true, sem_peso: true, arrobas: null, rendimento_pct: null };
    var kg10 = Math.round(kg * 10);
    if (linha.base === 'KG_VIVO') return { valor: mulDiv_(kg10 * linha.valor, 10), motivo: null, usa_peso: true, sem_peso: false, arrobas: null, rendimento_pct: null };
    var p = params || {};
    var rend = typeof linha.rendimento_carcaca_pct === 'number' ? linha.rendimento_carcaca_pct : p.rendimento_carcaca_padrao_pct;
    var arroba = typeof p.arroba_kg === 'number' && p.arroba_kg > 0 ? p.arroba_kg : 15;
    if (typeof rend !== 'number' || !(rend > 0 && rend < 100)) return { valor: null, motivo: 'SEM_VALOR_DE_REFERENCIA', usa_peso: true, sem_peso: false, arrobas: null, rendimento_pct: null };
    var rend10 = Math.round(rend * 10);
    var arroba10 = Math.round(arroba * 10);
    return {
      valor: mulDiv_(kg10 * rend10 * linha.valor, 1000 * arroba10), motivo: null, usa_peso: true, sem_peso: false,
      arrobas: Utils.arredondar(kg10 * rend10 / (1000 * arroba10), 2), rendimento_pct: rend,
    };
  }
  /**
   * O valor estimado do animal em D (07, seção 7; RN-085): {valor (centavos | null), motivo, origem, preco_id, base, preco,
   * rendimento_pct, arrobas, peso_kg, peso_situacao, peso_estimado, usa_peso, sem_peso, manual_vencido}. `peso`: o peso
   * vigente em D (AnimalService.pesoVigente); `categoryId`: a categoria do animal em D.
   */
  function valorDoAnimal(T, animalId, categoryId, D, peso, params) {
    var p = params || {};
    var pr = precoDoAnimal(T, animalId, categoryId, D, p.patrimonio_valor_manual_validade_dias);
    var kg = peso && typeof peso.kg === 'number' ? peso.kg : null;
    var v = valorPelaLinha(pr.linha, kg, p);
    return {
      valor: v.valor, motivo: v.motivo, origem: pr.origem, preco_id: pr.linha ? pr.linha.preco_id : null, base: pr.linha ? pr.linha.base : null,
      preco: pr.linha ? pr.linha.valor : null, rendimento_pct: v.rendimento_pct, arrobas: v.arrobas,
      peso_kg: v.usa_peso ? kg : null, peso_situacao: v.usa_peso && peso ? peso.situacao : null, peso_estimado: v.usa_peso && v.valor !== null && !!(peso && peso.estimado),
      usa_peso: v.usa_peso, sem_peso: v.sem_peso, manual_vencido: pr.manual_vencido ? pr.manual_vencido.preco_id : null,
    };
  }

  // ------------------------------------------------------------------ o patrimônio numa data ----
  function filtros_(L, o) {
    var f = {};
    if (!vazio_(o.sexo)) {
      if (SEXOS.indexOf(o.sexo) < 0) throw recusa_('Escolha o sexo: macho ou fêmea.', 'sexo', 'VALOR_FORA_DA_LISTA');
      f.sexo = o.sexo;
    }
    if (!vazio_(o.pasture_id)) {
      if (!L.f.pasto(o.pasture_id)) throw Validation.erro('NOT_FOUND', 'Pasto não encontrado. Atualize a tela e tente de novo.');
      f.pasture_id = o.pasture_id;
    }
    if (!vazio_(o.property_id)) {
      if (!L.repo.porId('PROPRIEDADES', o.property_id)) throw Validation.erro('NOT_FOUND', 'Propriedade não encontrada. Atualize a tela e tente de novo.');
      f.property_id = o.property_id;
    }
    if (!vazio_(o.category_id)) {
      if (!L.categoriaPorId[o.category_id]) throw Validation.erro('NOT_FOUND', 'Categoria não encontrada. Atualize a tela e tente de novo.');
      f.category_id = o.category_id;
    }
    return f;
  }
  /** O animal do item de presença em D casa com os filtros (o pasto, a propriedade e a categoria em D; o sexo). */
  function casa_(L, f, x, D) {
    var a = x.registro;
    if (f.sexo && a.sexo !== f.sexo) return false;
    if (f.pasture_id && x.pasture_id !== f.pasture_id) return false;
    if (f.property_id && x.property_id !== f.property_id) return false;
    if (f.category_id) {
      var c = AnimalService.categoriaEm(L, a, D);
      if (!c || c.category_id !== f.category_id) return false;
    }
    return true;
  }
  function novaCobertura_() {
    return { cabecas: 0, valoradas: 0, por_manual: 0, por_categoria: 0, por_geral: 0, manual_vencido: 0, peso_medido: 0, peso_estimado: 0, sem_peso: 0, sem_referencia: 0 };
  }
  function somarCobertura_(c, v) {
    c.cabecas++;
    if (v.valor !== null) {
      c.valoradas++;
      if (v.origem === 'ANIMAL') c.por_manual++;
      else if (v.origem === 'CATEGORIA') c.por_categoria++;
      else if (v.origem === 'GERAL') c.por_geral++;
      if (v.peso_estimado) c.peso_estimado++;
      else if (v.usa_peso) c.peso_medido++;
    } else if (v.sem_peso) c.sem_peso++;
    else c.sem_referencia++;
    if (v.manual_vencido) c.manual_vencido++;
  }
  /** A cobertura ao lado do total (07, seção 7), com o percentual e a frase. */
  function fecharCobertura_(c) {
    c.pct = pct_(c.valoradas, c.cabecas);
    var tabela = c.por_categoria + c.por_geral;
    var partes = [];
    if (c.por_manual) partes.push(c.por_manual + ' por valor manual');
    if (tabela) partes.push(tabela + ' pela tabela');
    var frase = c.valoradas + ' de ' + c.cabecas + (c.cabecas === 1 ? ' cabeça valorada' : ' cabeças valoradas') + (c.cabecas ? ' (' + Utils.formatarNumero(c.pct, 1) + '%)' : '') + (partes.length ? ': ' + partes.join(', ') : '');
    var resto = [];
    if (c.peso_medido) resto.push(c.peso_medido + ' com pesagem recente');
    if (c.peso_estimado) resto.push(c.peso_estimado + ' com peso estimado');
    if (c.sem_peso) resto.push(c.sem_peso + ' sem peso para o preço por kg ou por arroba');
    if (c.sem_referencia) resto.push(c.sem_referencia + ' sem valor de referência');
    if (c.manual_vencido) resto.push(c.manual_vencido + ' com o valor manual vencido (vale o preço da categoria)');
    c.rotulo = frase + (resto.length ? '; ' + resto.join('; ') : '') + '.';
    return c;
  }
  /**
   * A valoração dos animais presentes em D que casam com os filtros: {motivo, itens: [{x, categoria, peso, v}], total,
   * cobertura}. Antes do marco zero (ou sem ele) → o motivo da presença, sem itens.
   */
  function valoracao(L, T, D, f) {
    var pr = InventoryService.presentes(L, D);
    if (pr.motivo) return { motivo: pr.motivo, itens: [], total: null, cobertura: fecharCobertura_(novaCobertura_()) };
    var itens = [];
    var c = novaCobertura_();
    var total = 0;
    pr.itens.forEach(function (x) {
      if (!casa_(L, f || {}, x, D)) return;
      var a = x.registro;
      var cat = AnimalService.categoriaEm(L, a, D);
      var peso = AnimalService.pesoVigente(L, a, D, cat);
      var v = valorDoAnimal(T, a.animal_id, cat ? cat.category_id : null, D, peso, L.params);
      somarCobertura_(c, v);
      if (v.valor !== null) total += v.valor;
      itens.push({ x: x, categoria: cat, peso: peso, v: v });
    });
    return { motivo: null, itens: itens, total: total, cobertura: fecharCobertura_(c) };
  }
  /** O que falta quando a cabeça sem valor só não tem o PESO (o preço existe e pede peso): a explicação do vazio (P9). */
  var EXPLICACAO_SEM_PESO = 'nenhuma cabeça com peso para o preço por kg ou por arroba: pese os animais ou informe o peso de referência da categoria';
  /**
   * O valor estimado no contrato P9 ({valor, motivo, n}): rebanho vazio vale 0,00; com cabeças e nenhuma valorada, null com o
   * motivo do que falta — a mesma regra dos grupos (agrupar_): todas as sem valor só sem o PESO (o preço existe e pede peso) →
   * DADOS_INSUFICIENTES com a `explicacao` (o vocabulário P9 não tem "sem peso"; revisão da Fase 5, rodada 1, achado 5); falta o
   * preço em alguma → SEM_VALOR_DE_REFERENCIA.
   */
  function estimado_(val) {
    if (val.motivo) return { valor: null, motivo: val.motivo, n: 0, rotulo: 'estimado' };
    var c = val.cobertura;
    if (c.cabecas > 0 && c.valoradas === 0) {
      if (c.sem_peso > 0 && c.sem_referencia === 0) return { valor: null, motivo: 'DADOS_INSUFICIENTES', explicacao: EXPLICACAO_SEM_PESO, n: 0, rotulo: 'estimado' };
      return { valor: null, motivo: 'SEM_VALOR_DE_REFERENCIA', n: 0, rotulo: 'estimado' };
    }
    return { valor: val.total, motivo: null, n: c.valoradas, rotulo: 'estimado', parcial: c.valoradas < c.cabecas };
  }
  /** Agrupa a valoração pelo atributo do animal em D (a categoria ou o pasto): [{chave, nome, cabecas, valoradas, valor}]. */
  function agrupar_(itens, chaveDe, nomeDe) {
    var g = {};
    var ordem = [];
    itens.forEach(function (it) {
      var k = chaveDe(it);
      var ks = k === null ? '' : k;
      if (!g[ks]) { g[ks] = { chave: k, nome: nomeDe(it, k), cabecas: 0, valoradas: 0, valor: 0, sem_referencia: 0, sem_peso: 0 }; ordem.push(ks); }
      var x = g[ks];
      x.cabecas++;
      if (it.v.valor !== null) { x.valoradas++; x.valor += it.v.valor; } else if (it.v.sem_peso) x.sem_peso++; else x.sem_referencia++;
    });
    // Grupo sem nenhuma cabeça valorada: sem referência, "—" (RN-085; P9), nunca R$ 0,00; com parte valorada, "parcial", como na série
    // (revisão da Fase 4, rodada 1, achado 16).
    return ordem.map(function (k) {
      var x = g[k];
      x.pct = pct_(x.valoradas, x.cabecas);
      if (!x.valoradas) { x.valor = null; x.motivo = x.sem_peso && !x.sem_referencia ? 'SEM_PESO' : 'SEM_VALOR_DE_REFERENCIA'; } else x.motivo = null;
      x.parcial = x.valoradas > 0 && x.valoradas < x.cabecas;
      return x;
    });
  }
  function porCategoria_(L, itens) {
    var lista = agrupar_(itens, function (it) { return it.categoria ? it.categoria.category_id : null; }, function (it) { return it.categoria ? it.categoria.nome : 'Sem categoria'; });
    return Utils.ordenarPor(lista, [function (x) { var c = x.chave ? L.categoriaPorId[x.chave] : null; return c && typeof c.prioridade === 'number' ? c.prioridade : 999999; }, 'nome']);
  }
  function porPasto_(L, itens) {
    var lista = agrupar_(itens, function (it) { return nulo_(it.x.pasture_id); }, function (it, k) { var p = k ? L.f.pasto(k) : null; return p ? PastureService.rotulo(L.repo, p) : 'Sem pasto'; });
    return Utils.ordenarPor(lista, [function (x) { return x.chave ? 0 : 1; }, 'nome']);
  }
  /**
   * O patrimônio estimado em D como a tela o mostra, para a trava comparar os números do período fechado (revisão da Fase 4, rodada 5,
   * achados 5, 6 e 11): {total: o valor, as cabeças e as valoradas; por_categoria e por_pasto: [chave, cabeças, valoradas, valor] de
   * cada grupo (07, seção 7: "a mesma soma, agrupada pelo atributo do animal em D")}, cada um como texto; null sem marco zero.
   */
  function retratoNaData(L, T, D) {
    var v = valoracao(L, T, D, {});
    if (v.motivo) return null;
    var g = function (lista) { return JSON.stringify(lista.map(function (x) { return [x.chave, x.cabecas, x.valoradas, x.valor]; })); };
    return { total: [v.total, v.cobertura.cabecas, v.cobertura.valoradas].join('|'), por_categoria: g(porCategoria_(L, v.itens)), por_pasto: g(porPasto_(L, v.itens)) };
  }
  /**
   * O custo ao lado do estimado (07, seção 7, "custo"; RN-087): o custo de aquisição do rebanho ativo em D — os animais da
   * valoração, a passagem aberta em D e as alocações de aquisição dela, pelo rateio que vale em D (Custos.contas: a mesma conta
   * do custo por animal; sem filtro, é o termo da conciliação). {valor, cabecas, com_custo, sem_custo, nascidos}.
   */
  function custo_(fx, itens, D) {
    var ids = {};
    itens.forEach(function (it) { ids[it.x.registro.animal_id] = true; });
    var alocs = Custos.alocacoesEm(fx, D, ids);
    var o = { valor: 0, cabecas: itens.length, com_custo: 0, sem_custo: 0, nascidos: 0, rotulo: 'custo' };
    itens.forEach(function (it) {
      var id = it.x.registro.animal_id;
      var p = Custos.passagemEm(fx, id, D);
      var lista = (alocs[id] || []).filter(function (x) { return p !== null && x.passagem === p; });
      var c = p ? Custos.contas(p, lista, D, null) : null;
      if (!c || c.aquisicao === null) { o.sem_custo++; return; }
      o.com_custo++;
      if (c.aquisicao_origem === 'NAO_SE_APLICA') o.nascidos++;
      o.valor += c.aquisicao;
    });
    // Sem nenhuma cabeça com custo conhecido, "—" (DADOS_INSUFICIENTES), nunca R$ 0,00 (revisão da Fase 4, rodada 1, achado 16); o
    // rebanho vazio custa 0,00.
    o.motivo = null;
    if (o.cabecas && !o.com_custo) { o.valor = null; o.motivo = 'DADOS_INSUFICIENTES'; }
    o.parcial = o.com_custo > 0 && o.sem_custo > 0;
    return o;
  }
  /**
   * O negociado ao lado do estimado (07, seção 7, "negociado"): as vendas que valem com a data no período [de, D] (a receita da
   * venda, bruto − desconto comercial, natureza RECEITA_VENDA_ANIMAIS), pelas alocações (o rateio que vale em D), com os
   * filtros pelo animal no dia da venda (o pasto antes da saída, a categoria daquele dia). {de, ate, valor, cabecas,
   * preco_medio_cabeca, vendas}.
   */
  function negociado_(L, fx, f, de, D) {
    var o = { de: de, ate: D, valor: 0, motivo: null, cabecas: 0, vendas: 0, preco_medio_cabeca: null, rotulo: 'negociado' };
    var temFiltro = !!(f.sexo || f.pasture_id || f.property_id || f.category_id);
    var vistos = {};
    var vendas = {};
    fx.lancamentos.forEach(function (l) {
      if (l.natureza !== 'RECEITA_VENDA_ANIMAIS' || l.data < de || l.data > D) return;
      var r = Conciliacao.rateioEm(l, D);
      (r ? r.alocacoes : []).forEach(function (a) {
        if (temFiltro && !naVendaCasa_(L, f, a.animal_id, l)) return;
        o.valor += a.valor;
        vendas[l.event_id] = true;
        if (!vistos[a.animal_id + '|' + l.event_id]) { vistos[a.animal_id + '|' + l.event_id] = true; o.cabecas++; }
      });
    });
    o.vendas = Object.keys(vendas).length;
    o.preco_medio_cabeca = o.cabecas ? mulDiv_(o.valor, o.cabecas) : null;
    return o;
  }
  function naVendaCasa_(L, f, animalId, l) {
    var a = L.repo.porId('ANIMAIS', animalId);
    if (!a) return false;
    if (f.sexo && a.sexo !== f.sexo) return false;
    if (f.pasture_id || f.property_id) {
      var s = Timeline.pastoAntesDaSaida(L.f.linhas(animalId), l.data, L.marcoZero);
      var pid = s && s.presente ? nulo_(s.pasture_id) : null;
      if (f.pasture_id && pid !== f.pasture_id) return false;
      if (f.property_id) {
        var p = pid ? L.f.pasto(pid) : null;
        var ev = L.f.evento(l.event_id);
        var prop = p ? p.property_id : ev ? nulo_(ev.property_id) : null;
        if (prop !== f.property_id) return false;
      }
    }
    if (f.category_id) {
      var c = AnimalService.categoriaEm(L, a, l.data);
      if (!c || c.category_id !== f.category_id) return false;
    }
    return true;
  }
  /** O peso vivo dos itens em D (o peso vigente da valoração, em kg com 1 casa): {kg (null com cabeças e nenhum peso), sem_peso, estimados}. */
  function peso_(itens) {
    var kg = 0;
    var com = 0;
    var estimados = 0;
    itens.forEach(function (it) {
      if (!it.peso || typeof it.peso.kg !== 'number') return;
      kg += it.peso.kg;
      com++;
      if (it.peso.estimado) estimados++;
    });
    return { kg: itens.length && !com ? null : Utils.arredondar(kg, 1), com_peso: com, sem_peso: itens.length - com, estimados: estimados };
  }
  /**
   * Os grupos do patrimônio pecuário em D (o relatório 17; 07, seções 7 e 10): a valoração da tela (`valoracao`) agrupada pela
   * categoria ou pelo pasto do animal em D (`porCategoria_`, `porPasto_`: as cabeças, as valoradas, o valor estimado e a cobertura que
   * `financeiro.patrimonio` mostra), com o peso vivo do grupo (`peso_`), o custo de aquisição dele (`custo_`) e o negociado no período
   * [de, D] pelo grupo (`negociado_` com a categoria ou o pasto do grupo no filtro: o animal no dia da venda). No grupo sem categoria
   * ou sem pasto o negociado fica vazio (FILTRO_NAO_APLICAVEL: a venda não se agrupa pelo que falta). E os totais da tela: o estimado
   * com a cobertura, o custo e o negociado. agrupar: CATEGORIA | PASTO. → {motivo, grupos: [{chave, nome, cabecas, valoradas, valor,
   * motivo, pct, parcial, peso, custo, negociado}], estimado, cobertura, peso, custo, negociado}.
   */
  function grupos(tx, L, D, f, agrupar, de) {
    var T = tabela(tx.repo);
    var val = valoracao(L, T, D, f || {});
    if (val.motivo) return { motivo: val.motivo, grupos: [], estimado: estimado_(val), cobertura: val.cobertura, peso: null, custo: null, negociado: null };
    var fx = Conciliacao.fatos(tx);
    var porPasto = agrupar === 'PASTO';
    var chaveDe = porPasto ? function (it) { return nulo_(it.x.pasture_id); } : function (it) { return it.categoria ? it.categoria.category_id : null; };
    var lista = porPasto ? porPasto_(L, val.itens) : porCategoria_(L, val.itens);
    lista.forEach(function (g) {
      var its = val.itens.filter(function (it) { return chaveDe(it) === g.chave; });
      g.peso = peso_(its);
      g.custo = custo_(fx, its, D);
      if (g.chave === null) g.negociado = { valor: null, motivo: 'FILTRO_NAO_APLICAVEL', cabecas: 0, vendas: 0 };
      else {
        var fg = Utils.clonar(f || {});
        fg[porPasto ? 'pasture_id' : 'category_id'] = g.chave;
        g.negociado = negociado_(L, fx, fg, de, D);
      }
    });
    return { motivo: null, grupos: lista, estimado: estimado_(val), cobertura: val.cobertura, peso: peso_(val.itens), custo: custo_(fx, val.itens, D), negociado: negociado_(L, fx, f || {}, de, D) };
  }
  function fimDoMes_(mes) {
    return Utils.somaDias(Utils.somaMeses(mes + '-01', 1), -1);
  }
  /** O primeiro dia do mês `n` meses antes do mês da data (n ≥ 0). */
  function inicioDoMes_(data, n) {
    var ano = Number(data.slice(0, 4));
    var mes = Number(data.slice(5, 7)) - n;
    while (mes < 1) { mes += 12; ano--; }
    return String(ano) + '-' + (mes < 10 ? '0' : '') + mes + '-01';
  }
  /**
   * A série mensal (07, seção 9, G9; seção 7, "série histórica sem tabela de snapshots"): os `n` meses até o de D, cada ponto no
   * fim do mês (o do mês de D, em D) = o rebanho em D por replay × o preço vigente em D. Mês antes do marco zero →
   * ANTERIOR_AO_MARCO_ZERO; mês com cabeças e nenhuma valorada → o motivo de estimado_ (DADOS_INSUFICIENTES com a explicação
   * quando só falta o peso; senão SEM_VALOR_DE_REFERENCIA).
   */
  function serie(L, T, D, f, n) {
    var meses = [];
    for (var i = n - 1; i >= 0; i--) meses.push(inicioDoMes_(D, i).slice(0, 7));
    return meses.map(function (mes) {
      var data = mes === D.slice(0, 7) ? D : fimDoMes_(mes);
      var val = valoracao(L, T, data, f);
      var e = estimado_(val);
      return {
        mes: mes, data: data, valor: e.valor, motivo: e.motivo, explicacao: e.explicacao || null, parcial: e.parcial === true, cabecas: val.cobertura.cabecas, valoradas: val.cobertura.valoradas, pct: val.cobertura.pct,
        peso_medido: val.cobertura.peso_medido, peso_estimado: val.cobertura.peso_estimado, sem_valor: val.cobertura.cabecas - val.cobertura.valoradas,
      };
    });
  }
  /** Um animal da valoração para a tela (o retrato em D: o brinco daquele dia). */
  function animalPublico_(it) {
    var a = it.x.animal;
    var v = it.v;
    return {
      animal_id: a.animal_id, codigo_interno: a.codigo_interno || null, brinco: nulo_(a.brinco), sexo: nulo_(a.sexo), pasture_id: nulo_(it.x.pasture_id),
      categoria_id: it.categoria ? it.categoria.category_id : null, categoria_nome: it.categoria ? it.categoria.nome : null,
      peso_kg: typeof it.peso.kg === 'number' ? it.peso.kg : null, peso_situacao: it.peso.situacao, peso_estimado: it.peso.estimado === true,
      valor: v.valor, motivo: v.motivo, origem: v.origem, preco_id: v.preco_id, base: v.base, preco: v.preco, rendimento_pct: v.rendimento_pct, arrobas: v.arrobas,
      usa_peso: v.usa_peso, sem_peso: v.sem_peso, manual_vencido: v.manual_vencido,
    };
  }
  /** Uma linha da tabela de preços para a tela: o alvo pelo nome (o animal pelo código e brinco de hoje; a categoria pelo nome). */
  function precoPublico_(repo, L, r) {
    var o = Utils.clonar(r);
    if (r.escopo === 'ANIMAL') {
      var a = repo.porId('ANIMAIS', r.animal_id);
      o.alvo = a ? (a.brinco ? 'Brinco ' + a.brinco + ' (' + a.codigo_interno + ')' : a.codigo_interno || 'animal') + (a.situacao_cadastral === 'ANULADO' ? ', anulado: o preço não vale para nada' : '') : 'animal que não está mais no rebanho';
    } else if (r.escopo === 'CATEGORIA') {
      var c = L.categoriaPorId[r.category_id] || repo.porId('CATEGORIAS', r.category_id);
      o.alvo = c ? c.nome : 'categoria';
    } else o.alvo = 'Todo o rebanho (geral)';
    o.escopo_rotulo = ROTULO_ESCOPO[r.escopo] || r.escopo;
    o.base_rotulo = ROTULO_BASE[r.base] || r.base;
    return o;
  }
  /**
   * As linhas da tabela: `vigentes` (as que valem em D, uma por alvo) e `todas` (a tabela inteira, como está hoje, com a marca de
   * qual vale em D e de qual foi substituída). Ordem: o escopo, o alvo, o início (mais novo primeiro).
   */
  function linhasDaTabela_(repo, L, T, D) {
    var vale = {};
    Object.keys(T.ANIMAL).forEach(function (k) { var r = vigenteEm(T.ANIMAL[k], D); if (r) vale[r.preco_id] = true; });
    Object.keys(T.CATEGORIA).forEach(function (k) { var r = vigenteEm(T.CATEGORIA[k], D); if (r) vale[r.preco_id] = true; });
    var g = vigenteEm(T.GERAL, D);
    if (g) vale[g.preco_id] = true;
    var todas = T.linhas.map(function (x) {
      var o = precoPublico_(repo, L, x.linha);
      o.vale_na_data = !!vale[x.linha.preco_id];
      o.ordem = x.pos;
      return o;
    });
    todas = Utils.ordenarPor(todas, [function (o) { return ESCOPOS.indexOf(o.escopo); }, 'alvo', { campo: 'vigencia_inicio', desc: true }, { campo: 'ordem', desc: true }]);
    todas.forEach(function (o) { delete o.ordem; });
    return { vigentes: todas.filter(function (o) { return o.vale_na_data; }), todas: todas };
  }
  /**
   * O estado do valor de abertura do rebanho inicial (hoje): os eventos ENTRADA_INICIAL que valem, quantos animais com valor
   * informado, pela tabela e sem valor, e o que o comando `preco.aplicarAbertura` pode fazer.
   */
  function estadoAbertura_(tx) {
    var repo = tx.repo;
    var o = { eventos: 0, animais: 0, informados: 0, pela_tabela: 0, sem_valor: 0, pode_aplicar: false, pode_desfazer: false, sem_preco_no_marco: false, mensagem: null };
    var L = null;
    var T = null;
    repo.vigentes('EVENTOS').forEach(function (ev) {
      if (ev.event_type !== 'ENTRADA_INICIAL' || !repo.eventoVigente(ev.event_id)) return;
      o.eventos++;
      var origem = (ev.payload_json || {}).valor_abertura_origem || null;
      var linhas = repo.por('EVENTO_ANIMAIS', 'event_id', ev.event_id).filter(function (l) { return Number(l.efeito_inventario) === 1; });
      var com = linhas.filter(function (l) { return typeof l.valor_individual === 'number'; }).length;
      o.animais += linhas.length;
      if (origem === 'TABELA_PRECOS') { o.pela_tabela += com; o.pode_desfazer = true; o.pode_aplicar = true; }
      else if (com) o.informados += com;
      else {
        // Sem nenhum preço da tabela que valha no marco zero para os animais dele, aplicar não muda nada (revisão da Fase 4, rodada 2,
        // achado 20): o botão não aparece, e a frase diz o caminho.
        if (!L) { L = AnimalService.leitor(tx); T = tabela(repo); }
        if (ganhaValorPelaTabela_(tx, L, T, ev)) o.pode_aplicar = true;
        else o.sem_preco_no_marco = true;
      }
      o.sem_valor += linhas.length - com;
    });
    if (o.sem_preco_no_marco && !o.pode_aplicar) o.mensagem = 'Nenhum preço da tabela vale no marco zero para os animais do rebanho inicial: grave os preços com a vigência desde o marco zero antes de aplicar.';
    return o;
  }
  /** Algum animal do rebanho inicial `ev` ganha valor pela tabela no dia dele (o marco zero). */
  function ganhaValorPelaTabela_(tx, L, T, ev) {
    return linhasDaEntrada_(tx.repo, ev).some(function (l) {
      var a = tx.repo.porId('ANIMAIS', l.animal_id);
      if (!a) return false;
      var cat = AnimalService.categoriaEm(L, a, ev.event_date);
      return valorDoAnimal(T, a.animal_id, cat ? cat.category_id : null, ev.event_date, AnimalService.pesoVigente(L, a, ev.event_date, cat), L.params).valor !== null;
    });
  }
  function leituras() {
    return Utils.unicos(Custos.leituras().concat(['TABELA_PRECOS', 'CATEGORIAS', 'CONFIGURACOES', 'PASTOS', 'PROPRIEDADES']));
  }
  function exigirData_(o, hoje) {
    var D = vazio_(o.data) ? hoje : o.data;
    if (typeof D !== 'string' || !Utils.dataValida(D)) throw recusa_('Informe a data como uma data válida (aaaa-mm-dd).', 'data');
    if (D > hoje) throw recusa_('O patrimônio é pedido até hoje: escolha hoje ou uma data passada.', 'data', 'DATA_FUTURA');
    return D;
  }
  /**
   * Consulta `financeiro.patrimonio`. dados: {data? (D; padrão hoje), property_id?, pasture_id?, sexo?, category_id? (o pasto, a
   * propriedade e a categoria do animal em D), serie_meses? (1 a 36; padrão 12; 0 = sem série), de? (o início do período do
   * negociado; padrão o 1º dia do mês 11 meses antes do de D), animais? (true: a lista por animal)}. Devolve {data, marco_zero,
   * motivo, mensagem, filtros, estimado: {valor, motivo, n, rotulo, parcial}, cobertura, por_categoria, por_pasto, custo,
   * negociado, serie, animais?, precos: {vigentes, todas}, abertura, parametros}. Data inválida → FORMATO_INVALIDO; futura →
   * DATA_FUTURA; `de` depois de D → PERIODO_INVERTIDO; série fora da faixa → VALOR_FORA_DA_FAIXA; sexo fora da lista →
   * VALOR_FORA_DA_LISTA; pasto, propriedade ou categoria inexistente → NOT_FOUND.
   */
  function consulta(dados) {
    var o = dados || {};
    return {
      rota: 'financeiro.patrimonio', dados: o, reads: leituras(), acessoCru: true,
      tratador: function (tx) {
        var L = AnimalService.leitor(tx);
        var D = exigirData_(o, tx.hoje);
        var f = filtros_(L, o);
        var n = vazio_(o.serie_meses) ? SERIE_PADRAO : o.serie_meses;
        if (typeof n !== 'number' || Math.floor(n) !== n || n < 0 || n > SERIE_MAX) throw recusa_('A série vai de 1 a ' + SERIE_MAX + ' meses (0 para não mostrar).', 'serie_meses', 'VALOR_FORA_DA_FAIXA');
        var de = vazio_(o.de) ? inicioDoMes_(D, 11) : o.de;
        if (typeof de !== 'string' || !Utils.dataValida(de)) throw recusa_('Informe o início do período das vendas como uma data válida (aaaa-mm-dd).', 'de');
        if (de > D) throw recusa_('O início do período das vendas (' + br_(de) + ') é depois da data (' + br_(D) + ').', 'de', 'PERIODO_INVERTIDO');
        var T = tabela(tx.repo);
        var val = valoracao(L, T, D, f);
        var mz = L.marcoZero || null;
        var out = {
          data: D, marco_zero: mz, motivo: val.motivo, filtros: Utils.clonar(f),
          mensagem: val.motivo === 'ANTERIOR_AO_MARCO_ZERO' ? 'A data é anterior ao marco zero (' + br_(mz) + '): o rebanho só é controlado a partir dele.' : val.motivo ? 'Sem o marco zero, o sistema ainda não tem o rebanho.' : null,
          estimado: estimado_(val), cobertura: val.cobertura,
          por_categoria: porCategoria_(L, val.itens), por_pasto: porPasto_(L, val.itens),
          precos: linhasDaTabela_(tx.repo, L, T, D), abertura: estadoAbertura_(tx),
          parametros: {
            patrimonio_valor_manual_validade_dias: nulo_(L.params.patrimonio_valor_manual_validade_dias), peso_validade_dias: nulo_(L.params.peso_validade_dias),
            rendimento_carcaca_padrao_pct: nulo_(L.params.rendimento_carcaca_padrao_pct), arroba_kg: nulo_(L.params.arroba_kg),
          },
        };
        var fx = val.motivo ? null : Conciliacao.fatos(tx);
        out.custo = fx ? custo_(fx, val.itens, D) : { valor: null, motivo: val.motivo, cabecas: 0, com_custo: 0, sem_custo: 0, nascidos: 0, rotulo: 'custo', parcial: false };
        var deEf = mz && de < mz ? mz : de;
        // Antes do marco zero (ou sem ele), sem o período das vendas: o motivo, não um período que termina antes de começar
        // (revisão da Fase 4, rodada 1, achado 23).
        out.negociado = fx ? negociado_(L, fx, f, deEf, D) : { de: null, ate: D, valor: null, motivo: val.motivo, cabecas: 0, vendas: 0, preco_medio_cabeca: null, rotulo: 'negociado' };
        out.serie = n && !vazio_(mz) ? serie(L, T, D, f, n) : [];
        if (o.animais === true) out.animais = val.itens.map(animalPublico_);
        return out;
      },
    };
  }
  function consultar(ctx, dados) {
    return UnitOfWork.read(ctx, consulta(dados));
  }

  // ------------------------------------------------------------------ preco.salvar ----
  function textoCampo_(v) {
    return typeof v === 'string' ? Utils.aparar(v) : v;
  }
  /** O preço que valia no início do novo para o mesmo alvo (o que ele substitui a partir dali), ou null. */
  function substituido_(T, campos) {
    var lista = campos.escopo === 'ANIMAL' ? T.ANIMAL[campos.animal_id] : campos.escopo === 'CATEGORIA' ? T.CATEGORIA[campos.category_id] : T.GERAL;
    return vigenteEm(lista, campos.vigencia_inicio);
  }
  function mesmaLinha_(r, c) {
    return ['escopo', 'animal_id', 'category_id', 'base', 'valor', 'rendimento_carcaca_pct', 'vigencia_inicio', 'vigencia_fim'].every(function (k) { return nulo_(r[k]) === nulo_(c[k]); });
  }
  function respostaSalvar_(tx, id, substitui) {
    var r = tx.repo.porId('TABELA_PRECOS', id);
    var L = { categoriaPorId: Utils.indexarPor(tx.repo.carregada('CATEGORIAS') ? tx.repo.vigentes('CATEGORIAS') : [], 'category_id') };
    var s = vazio_(substitui) ? null : tx.repo.porId('TABELA_PRECOS', substitui);
    return { preco_id: id, preco: r ? precoPublico_(tx.repo, L, r) : null, substitui: s ? precoPublico_(tx.repo, L, s) : null };
  }
  /**
   * Comando `preco.salvar` (rota canônica; 03a, seção 4.14). dados: {campos: {escopo (ANIMAL | CATEGORIA | GERAL), animal_id
   * (só no ANIMAL), category_id (só na CATEGORIA), base (CABECA | KG_VIVO | ARROBA), valor (centavos > 0), rendimento_carcaca_pct
   * (só na ARROBA; entre 0 e 100; vazio = o padrão das configurações, gravado na linha), vigencia_inicio, vigencia_fim?, fonte?,
   * observacoes?}, justificativa?}. Só de inserção: `preco_id` no pedido → VALIDATION PRECO_NAO_SE_EDITA. A linha nova com o
   * mesmo alvo e o mesmo início substitui a anterior a partir dali; igual a uma que já existe → aviso POSSIVEL_DUPLICIDADE.
   * Devolve {preco_id, preco, substitui}.
   */
  function comandoSalvar(pedido) {
    var p = pedido || {};
    return {
      rota: 'preco.salvar', idempotencyKey: p.idempotencyKey, dados: p.dados, avisosAceitos: p.avisosAceitos || [],
      dataVersionEsperada: p.dataVersionEsperada, reads: ['TABELA_PRECOS', 'ANIMAIS', 'CATEGORIAS', 'CONFIGURACOES'],
      tratador: function (tx) {
        var d = tx.dados || {};
        if (!vazio_(d.preco_id)) {
          throw recusa_('Preço gravado não se edita: grave um preço novo com o início certo — ele passa a valer no lugar do anterior a partir dali, e o patrimônio das datas de antes continua com o preço que valia nelas.', 'preco_id', 'PRECO_NAO_SE_EDITA');
        }
        var col = Validation.coletor();
        var params = Config.parametros(tx.repo);
        var campos = {};
        Object.keys(d.campos || {}).forEach(function (k) {
          if (CAMPOS.indexOf(k) < 0) { col.erro(det_(k, 'CAMPO_DESCONHECIDO', 'O preço não tem o campo "' + k + '".')); return; }
          var v = textoCampo_(d.campos[k]);
          if (!vazio_(v)) campos[k] = v;
        });
        if (ESCOPOS.indexOf(campos.escopo) < 0) col.erro(det_('escopo', vazio_(campos.escopo) ? 'CAMPO_OBRIGATORIO' : 'VALOR_FORA_DA_LISTA', 'Diga a quem o preço vale: a um animal (valor manual), a uma categoria ou ao rebanho todo (geral).'));
        if (BASES.indexOf(campos.base) < 0) col.erro(det_('base', vazio_(campos.base) ? 'CAMPO_OBRIGATORIO' : 'VALOR_FORA_DA_LISTA', 'Escolha a unidade do preço: por cabeça, por kg vivo ou por arroba.'));
        if (campos.escopo === 'ANIMAL') {
          if (vazio_(campos.animal_id)) col.erro(det_('animal_id', 'CAMPO_OBRIGATORIO', 'Escolha o animal do valor manual.'));
          else {
            var a = tx.repo.porId('ANIMAIS', campos.animal_id);
            if (!a || FORA_DO_PATRIMONIO[a.situacao_cadastral]) col.erro(det_('animal_id', 'NAO_ENCONTRADO', a && a.situacao_cadastral === 'EXTERNO' ? 'Este animal é só de referência (fora do rebanho): não entra no patrimônio.' : 'O animal informado não existe no rebanho.'));
          }
        } else if (!vazio_(campos.animal_id)) col.erro(det_('animal_id', 'CAMPO_NAO_SE_APLICA', 'O animal só vai no valor manual (preço de um animal).'));
        if (campos.escopo === 'CATEGORIA') {
          if (vazio_(campos.category_id)) col.erro(det_('category_id', 'CAMPO_OBRIGATORIO', 'Escolha a categoria do preço.'));
          else {
            var c = tx.repo.porId('CATEGORIAS', campos.category_id);
            if (!c) col.erro(det_('category_id', 'NAO_ENCONTRADO', 'A categoria informada não existe.'));
            else if (c.ativo === false) col.erro(det_('category_id', 'CATEGORIA_INATIVA', 'A categoria ' + c.nome + ' está desativada: nenhum animal é classificado nela.'));
          }
        } else if (!vazio_(campos.category_id)) col.erro(det_('category_id', 'CAMPO_NAO_SE_APLICA', 'A categoria só vai no preço de uma categoria.'));
        if (vazio_(campos.valor)) col.erro(det_('valor', 'CAMPO_OBRIGATORIO', 'Informe o preço.'));
        else if (typeof campos.valor !== 'number' || Math.floor(campos.valor) !== campos.valor || campos.valor <= 0) col.erro(det_('valor', 'VALOR_INVALIDO', 'O preço precisa ser maior que zero, em reais com até 2 casas.'));
        else if (campos.valor > VALOR_MAX) col.erro(det_('valor', 'VALOR_FORA_DA_FAIXA', 'O preço passa de ' + Utils.formatarReais(VALOR_MAX) + ' por unidade: confira o valor.'));
        if (campos.base === 'ARROBA') {
          if (vazio_(campos.rendimento_carcaca_pct)) {
            var padrao = params.rendimento_carcaca_padrao_pct;
            if (typeof padrao === 'number' && padrao > 0 && padrao < 100) campos.rendimento_carcaca_pct = padrao;
            else col.erro(det_('rendimento_carcaca_pct', 'CAMPO_OBRIGATORIO', 'Informe o rendimento de carcaça (as configurações não têm um padrão válido).'));
          } else if (typeof campos.rendimento_carcaca_pct !== 'number' || !(campos.rendimento_carcaca_pct > 0 && campos.rendimento_carcaca_pct < 100) || Utils.casasDecimais(campos.rendimento_carcaca_pct) > 1) {
            col.erro(det_('rendimento_carcaca_pct', 'VALOR_FORA_DA_FAIXA', 'O rendimento de carcaça fica entre 0 e 100%, com até 1 casa.'));
          }
        } else if (!vazio_(campos.rendimento_carcaca_pct)) col.erro(det_('rendimento_carcaca_pct', 'CAMPO_NAO_SE_APLICA', 'O rendimento de carcaça só vale no preço por arroba.'));
        if (vazio_(campos.vigencia_inicio)) col.erro(det_('vigencia_inicio', 'CAMPO_OBRIGATORIO', 'Informe desde quando o preço vale.'));
        else if (typeof campos.vigencia_inicio !== 'string' || !Utils.dataValida(campos.vigencia_inicio)) col.erro(det_('vigencia_inicio', 'FORMATO_INVALIDO', 'O início da vigência precisa ser uma data válida.'));
        if (!vazio_(campos.vigencia_fim)) {
          if (typeof campos.vigencia_fim !== 'string' || !Utils.dataValida(campos.vigencia_fim)) col.erro(det_('vigencia_fim', 'FORMATO_INVALIDO', 'O fim da vigência precisa ser uma data válida.'));
          else if (Utils.dataValida(campos.vigencia_inicio) && campos.vigencia_fim < campos.vigencia_inicio) col.erro(det_('vigencia_fim', 'VIGENCIA_INVERTIDA', 'O fim da vigência (' + br_(campos.vigencia_fim) + ') é antes do início (' + br_(campos.vigencia_inicio) + ').'));
        }
        if (col.temErros()) return { erros: col.erros };
        Validation.validarRegistro('TABELA_PRECOS', campos, { parcial: true }).forEach(function (x) { col.erro(x); });
        if (col.temErros()) return { erros: col.erros };
        var T = tabela(tx.repo);
        var avisos = [];
        var igual = T.linhas.filter(function (x) { return mesmaLinha_(x.linha, campos); })[0];
        if (igual) avisos.push(det_('valor', 'POSSIVEL_DUPLICIDADE', 'Já existe este mesmo preço (' + Utils.formatarReais(campos.valor) + ' ' + ROTULO_BASE[campos.base] + ', desde ' + br_(campos.vigencia_inicio) + '). Gravar de novo?'));
        avisos = Config.aplicarPolitica(params, avisos, col);
        if (col.temErros()) return { erros: col.erros };
        var sub = substituido_(T, campos);
        var id = tx.novoId();
        AuditService.criacao(tx, 'TABELA_PRECOS', id, campos, nulo_(d.justificativa));
        var subId = sub ? sub.preco_id : null;
        return { avisos: avisos, resumo: { preco_id: id, substitui: subId }, resposta: function (t) { return respostaSalvar_(t, id, subId); } };
      },
      reconstruir: function (tx, op) { return respostaSalvar_(tx, op.resumo.preco_id, op.resumo.substitui); },
    };
  }
  function salvar(ctx, pedido) {
    return UnitOfWork.run(ctx, comandoSalvar(pedido));
  }

  // ------------------------------------------------------------------ preco.aplicarAbertura ----
  /** As linhas do rebanho inicial de cada animal (efeito +1) de um evento, lidas cruas como evento.obter (a correção). */
  function linhasDaEntrada_(repo, ev) {
    return repo.por('EVENTO_ANIMAIS', 'event_id', ev.event_id).filter(function (l) { return Number(l.efeito_inventario) === 1; });
  }
  /**
   * Os rebanhos iniciais que valem e o que o comando faz em cada um: APLICAR — os sem nenhum valor de abertura e os que já
   * estão pela tabela (aplicar de novo com a tabela de hoje); os com valor informado animal a animal ficam como estão (um
   * evento usa um modo só: 03b, seção 2.6). DESFAZER — os que estão pela tabela. `ids`: só estes eventos.
   */
  function alvos_(tx, acao, ids) {
    var out = { alvos: [], informados: 0, eventos: 0 };
    var todos = tx.repo.vigentes('EVENTOS').filter(function (ev) { return ev.event_type === 'ENTRADA_INICIAL' && tx.repo.eventoVigente(ev.event_id); });
    var pedido = Array.isArray(ids) && ids.length ? ids : null;
    if (pedido) {
      pedido.forEach(function (id) {
        if (!todos.some(function (ev) { return ev.event_id === id; })) throw Validation.erro('NOT_FOUND', 'O rebanho inicial informado não existe ou não vale mais. Atualize a tela e tente de novo.');
      });
      todos = todos.filter(function (ev) { return pedido.indexOf(ev.event_id) >= 0; });
    }
    todos.forEach(function (ev) {
      out.eventos++;
      var origem = (ev.payload_json || {}).valor_abertura_origem || null;
      var com = linhasDaEntrada_(tx.repo, ev).some(function (l) { return typeof l.valor_individual === 'number'; });
      if (origem === 'TABELA_PRECOS') out.alvos.push(ev);
      else if (acao === 'APLICAR' && !com) out.alvos.push(ev);
      else if (com) out.informados++;
    });
    out.alvos = Utils.ordenarPor(out.alvos, 'event_seq');
    return out;
  }
  /**
   * Aplicar de novo um rebanho inicial que já está pela tabela só muda alguma coisa se a tabela de hoje dá outro valor a algum
   * animal: o valor de cada um no marco zero pela mesma conta (o estado de hoje é o que a correção do valor deixa) comparado com o
   * gravado. Sem diferença, o rebanho inicial fica como está (nenhuma correção vazia).
   */
  function mudaPelaTabela_(tx, L, T, ev, D0) {
    return linhasDaEntrada_(tx.repo, ev).some(function (l) {
      var a = tx.repo.porId('ANIMAIS', l.animal_id);
      if (!a) return true;
      var cat = AnimalService.categoriaEm(L, a, D0);
      var v = valorDoAnimal(T, a.animal_id, cat ? cat.category_id : null, D0, AnimalService.pesoVigente(L, a, D0, cat), L.params).valor;
      return v !== (typeof l.valor_individual === 'number' ? l.valor_individual : null);
    });
  }
  /** Os erros das correções juntos, sem repetir o que vale para o comando inteiro (a justificativa do aviso, por exemplo). */
  function semRepetir_(lista) {
    var vistos = {};
    return lista.filter(function (e) {
      var k = [e.codigo, e.campo, e.animal_id, e.mensagem].join('\u0000');
      if (vistos[k]) return false;
      vistos[k] = true;
      return true;
    });
  }
  function juntarAvisos_(lista) {
    var out = [];
    var periodo = false;
    lista.forEach(function (a) {
      if (a.codigo === 'PERIODO_BLOQUEADO') { if (periodo) return; periodo = true; }
      out.push(a);
    });
    return out;
  }
  function respostaAbertura_(tx, resumo) {
    var r = resumo || {};
    var eventos = (r.eventos || []).map(function (x) {
      var linhas = linhasDaEntrada_(tx.repo, { event_id: x.event_id });
      var com = linhas.filter(function (l) { return typeof l.valor_individual === 'number'; });
      return { event_id: x.event_id, substitui: x.substitui, animais: linhas.length, com_valor: com.length, total: com.reduce(function (s, l) { return s + l.valor_individual; }, 0) };
    });
    var tot = eventos.reduce(function (s, e) { return { animais: s.animais + e.animais, com_valor: s.com_valor + e.com_valor, total: s.total + e.total }; }, { animais: 0, com_valor: 0, total: 0 });
    return { acao: r.acao, eventos: eventos, animais: tot.animais, com_valor: tot.com_valor, sem_valor: tot.animais - tot.com_valor, total: tot.total, abertura: estadoAbertura_(tx) };
  }
  /**
   * O tratador de `preco.aplicarAbertura`: a correção de cada rebanho inicial alvo com a mudança do modo do valor de abertura
   * (APLICAR: TABELA_PRECOS, com o valor de cada animal refeito pela tabela de hoje; DESFAZER: sem modo — os valores da tabela
   * saem), pelo MESMO planejamento de `evento.corrigir` com `mudanca` (EventService.planejarCorrecao), numa operação só. Erros
   * de qualquer alvo recusam o comando inteiro (nada é gravado).
   */
  function planejarAbertura_(tx) {
    var d = tx.dados || {};
    var col = Validation.coletor();
    var acao = vazio_(d.acao) ? 'APLICAR' : d.acao;
    if (ACOES_ABERTURA.indexOf(acao) < 0) col.erro(det_('acao', 'VALOR_FORA_DA_LISTA', 'Escolha aplicar os preços do marco zero ou desfazer a aplicação.'));
    if (vazio_(d.justificativa)) col.erro(det_('justificativa', 'CAMPO_OBRIGATORIO', acao === 'DESFAZER' ? 'Diga por que desfazer o valor de abertura pela tabela.' : 'Diga por que aplicar o valor de abertura pela tabela de preços.'));
    if (d.event_ids !== undefined && d.event_ids !== null && !Array.isArray(d.event_ids)) col.erro(det_('event_ids', 'FORMATO_INVALIDO', 'Os rebanhos iniciais vão numa lista.'));
    if (col.temErros()) return { erros: col.erros };
    var params = Config.parametros(tx.repo);
    if (vazio_(params.data_marco_zero)) return { erros: [det_('acao', 'SEM_MARCO_ZERO', 'Defina o marco zero e lance o rebanho inicial antes.')] };
    var a = alvos_(tx, acao, d.event_ids);
    var iguais = 0;
    if (acao === 'APLICAR' && a.alvos.some(function (ev) { return (ev.payload_json || {}).valor_abertura_origem === 'TABELA_PRECOS'; })) {
      var L0 = AnimalService.leitor(tx, { parametros: params });
      var T0 = tabela(tx.repo);
      a.alvos = a.alvos.filter(function (ev) {
        var fica = (ev.payload_json || {}).valor_abertura_origem !== 'TABELA_PRECOS' || mudaPelaTabela_(tx, L0, T0, ev, ev.event_date);
        if (!fica) iguais++;
        return fica;
      });
    }
    var semPreco = 0;
    if (acao === 'APLICAR' && a.alvos.some(function (ev) { return (ev.payload_json || {}).valor_abertura_origem !== 'TABELA_PRECOS'; })) {
      var L1 = AnimalService.leitor(tx, { parametros: params });
      var T1 = tabela(tx.repo);
      a.alvos = a.alvos.filter(function (ev) {
        var fica = (ev.payload_json || {}).valor_abertura_origem === 'TABELA_PRECOS' || ganhaValorPelaTabela_(tx, L1, T1, ev);
        if (!fica) semPreco++;
        return fica;
      });
    }
    if (!a.alvos.length && iguais) return { erros: [det_('acao', 'NADA_A_APLICAR', 'O valor de abertura pela tabela de hoje é o mesmo já aplicado em todos os animais: não há o que mudar.')] };
    if (!a.alvos.length && semPreco) return { erros: [det_('acao', 'NADA_A_APLICAR', 'Nenhum preço da tabela vale no marco zero (' + br_(params.data_marco_zero) + ') para os animais do rebanho inicial: nenhum animal mudaria de valor. Grave os preços com a vigência desde o marco zero antes.')] };
    if (!a.alvos.length) {
      var msg = !a.eventos ? 'Não há rebanho inicial lançado.' : acao === 'DESFAZER' ? 'Nenhum rebanho inicial está com o valor de abertura pela tabela de preços: não há o que desfazer.'
        : 'O rebanho inicial já tem o valor de abertura informado animal a animal' + (a.informados > 1 ? ' (em ' + a.informados + ' lançamentos)' : '') + ': um lançamento usa um modo só. Para usar a tabela, corrija o lançamento tirando os valores digitados.';
      return { erros: [det_('acao', 'NADA_A_APLICAR', msg)] };
    }
    var avisos = [];
    var derivados = { animais: [], eventos: [], produtos: [] };
    var eventos = [];
    var impactos = [];
    var erros = [];
    a.alvos.forEach(function (ev) {
      var dd = { event_id: ev.event_id, justificativa: d.justificativa, mudanca: { campos: { valor_abertura_origem: acao === 'APLICAR' ? 'TABELA_PRECOS' : null } } };
      if (!vazio_(d.justificativa_aviso)) dd.justificativa_aviso = d.justificativa_aviso;
      var r = EventService.planejarCorrecao(tx, dd, { recalcularAbertura: acao === 'APLICAR' });
      if (r.erros) { erros = erros.concat(r.erros); return; }
      avisos = avisos.concat(r.avisos || []);
      ['animais', 'eventos', 'produtos'].forEach(function (k) { derivados[k] = derivados[k].concat((r.derivados || {})[k] || []); });
      eventos.push({ event_id: r.resumo.event_id, substitui: r.resumo.substitui });
      impactos.push(r.impactos || {});
    });
    if (erros.length) return { erros: semRepetir_(erros) };
    var resumo = { acao: acao, eventos: eventos };
    var ab = impactos.map(function (x) { return x.abertura || null; });
    var totais = ab.reduce(function (s, x) {
      var t = (x && x.tabela) || {};
      return { animais: s.animais + (t.animais || 0), valorados: s.valorados + (t.valorados || 0), sem_referencia: s.sem_referencia + (t.sem_referencia || 0), sem_peso: s.sem_peso + (t.sem_peso || 0), total: s.total + (x ? x.total || 0 : 0) };
    }, { animais: 0, valorados: 0, sem_referencia: 0, sem_peso: 0, total: 0 });
    return {
      avisos: juntarAvisos_(avisos), resumo: resumo,
      impactos: { acao: acao, eventos: eventos.length, data: params.data_marco_zero, animais: totais.animais, valorados: totais.valorados, sem_referencia: totais.sem_referencia, sem_peso: totais.sem_peso, total: totais.total, por_evento: ab },
      derivados: { animais: Utils.unicos(derivados.animais), eventos: Utils.unicos(derivados.eventos), produtos: Utils.unicos(derivados.produtos) },
      resposta: function (t) { return respostaAbertura_(t, resumo); },
    };
  }
  /**
   * Comando `preco.aplicarAbertura` (rota extra; 07, seção 6; 03b, seção 2.6). dados: {acao (APLICAR — padrão — | DESFAZER),
   * justificativa, event_ids? (só estes rebanhos iniciais), justificativa_aviso? (o período financeiro fechado)}. Devolve
   * {acao, eventos: [{event_id (o substituto), substitui, animais, com_valor, total}], animais, com_valor, sem_valor, total,
   * abertura}. Recusas: VALIDATION (NADA_A_APLICAR, SEM_MARCO_ZERO, CAMPO_OBRIGATORIO, VALOR_FORA_DA_LISTA e as da correção de
   * cada rebanho inicial), NEEDS_CONFIRMATION (PERIODO_BLOQUEADO), CONFLICT e NOT_FOUND.
   */
  function comandoAbertura(pedido) {
    var p = pedido || {};
    return {
      rota: 'preco.aplicarAbertura', idempotencyKey: p.idempotencyKey, dados: p.dados || {}, avisosAceitos: p.avisosAceitos || [],
      dataVersionEsperada: p.dataVersionEsperada, modo: p.modo, acessoCru: true,
      // As leituras de evento.corrigir (a correção lê as abas de todos os tipos: o motor, a trava e o projetor).
      reads: Utils.unicos(EventService.leiturasEvento(null).concat(['TABELA_PRECOS'])),
      tratador: planejarAbertura_,
      reconstruir: function (tx, op) { return respostaAbertura_(tx, op.resumo); },
    };
  }
  function aplicarAbertura(ctx, pedido) {
    return UnitOfWork.run(ctx, comandoAbertura(pedido));
  }
  /** A prévia do servidor (`preco.simularAbertura`): o mesmo tratador, sem gravar (os valores, o total, quem fica sem valor). */
  function simularAbertura(ctx, pedido) {
    var p = pedido || {};
    var c = comandoAbertura({ dados: p.dados, avisosAceitos: p.avisosAceitos, idempotencyKey: 'simulacao' });
    c.modo = 'SIMULAR';
    return UnitOfWork.run(ctx, c);
  }

  return {
    ESCOPOS: ESCOPOS,
    BASES: BASES,
    VALOR_MAX: VALOR_MAX,
    tabela: tabela,
    problemasDaLinha: problemasDaLinha,
    vigenteEm: vigenteEm,
    precoDoAnimal: precoDoAnimal,
    valorPelaLinha: valorPelaLinha,
    valorDoAnimal: valorDoAnimal,
    valoracao: valoracao,
    estimado: estimado_,
    retratoNaData: retratoNaData,
    // Fase 5, relatório 17 (CONTRATOS, seção 75): os grupos da valoração com o peso, o custo e o negociado.
    grupos: grupos,
    inicioDoMes: inicioDoMes_,
    serie: serie,
    leituras: leituras,
    consulta: consulta,
    consultar: consultar,
    comandoSalvar: comandoSalvar,
    salvar: salvar,
    comandoAbertura: comandoAbertura,
    aplicarAbertura: aplicarAbertura,
    simularAbertura: simularAbertura,
  };
})();
