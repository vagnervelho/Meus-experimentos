/**
 * ReportService — a consulta dos relatórios (rota `relatorio.obter`; 07, seção 10; 08, seção 13; CONTRATOS, seção 71).
 * Um caminho só para todos: confere o pedido ({id, filtros, pagina, tamanho}) pelo catálogo (ReportCatalog), lê e confere os
 * filtros aceitos (os não aceitos ficam de fora, com o aviso FILTRO_NAO_APLICAVEL), pede as linhas e os totais à fonte do
 * relatório (a função de domínio que já faz aquela conta: o número tem uma fonte só) e devolve a página pedida com os totais
 * de TODAS as linhas, os filtros aplicados com rótulos legíveis, os avisos, a hora em que os dados foram lidos (no fuso da
 * fazenda) e a versão dos dados. Consulta pura: uma leitura validada (UnitOfWork.read: cada aba lida uma vez, num lote só) e
 * nenhuma gravação. Célula vazia vem null com o motivo (R-14: nunca zero inventado).
 */
var ReportService = (function () {
  var SEXOS = { M: 'Macho', F: 'Fêmea' };
  var SEXOS_FILTRO = { M: 'machos', F: 'fêmeas' };
  /** A origem do peso vigente na data (AnimalService.pesoVigente), como o pecuarista lê. */
  var ORIGEM_PESO = {
    PESADO: 'Pesagem',
    ESTIMATIVA_VISUAL: 'Estimativa visual',
    PESAGEM_VENCIDA: 'Pesagem vencida (estimado)',
    SEM_PESAGEM: 'Referência da categoria (estimado)',
    SEM_PESO: 'Sem peso',
  };

  function vazio_(v) {
    return v === null || v === undefined || v === '';
  }
  function nulo_(v) {
    return vazio_(v) ? null : v;
  }
  function validacao_(mensagem, campo, codigo) {
    return Validation.erro('VALIDATION', mensagem, [Validation.detalhe({ codigo: codigo || 'FORMATO_INVALIDO', campo: campo, mensagem: mensagem })]);
  }
  function ehObjeto_(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }
  function inteiro_(v) {
    return typeof v === 'number' && isFinite(v) && Math.floor(v) === v;
  }
  function indicador_(valor, motivo, n, extra) {
    var o = { valor: valor, motivo: valor === null ? motivo || 'DADOS_INSUFICIENTES' : null, n: n };
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    return o;
  }

  // ------------------------------------------------------------------ fontes ----
  /**
   * A fonte de cada relatório do catálogo: as abas que ela lê e a função que monta {motivo, linhas: [{chave, valores,
   * motivos, grupo?, estimado?}], totais: {id do total: {valor, motivo, n, ...}}, avisos}. As linhas vêm na ordem estável do
   * catálogo; o total que a fonte dá vem da mesma função de domínio que faz a conta para as outras telas, e o que ela não dá sai
   * das linhas pela regra do catálogo (ReportCatalog.calcularTotal). Os relatórios 2 a 9 ficam em ReportSources (CONTRATOS,
   * seção 72). Funções: nada é lido na carga do arquivo.
   */
  function deReportSources_(id) {
    return { leituras: function () { return ReportSources.leituras(id); }, montar: function (L, v) { return ReportSources[id](L, v); } };
  }
  function deReportSources2_(id) {
    return { leituras: function () { return ReportSources2.leituras(id); }, montar: function (L, v) { return ReportSources2[id](L, v); } };
  }
  var FONTES = {
    inventario: { leituras: function () { return InventoryService.leiturasPosicao(); }, montar: inventario_ },
    pastos: deReportSources_('pastos'),
    movimentacoes: deReportSources_('movimentacoes'),
    historico: deReportSources_('historico'),
    nascimentos: deReportSources_('nascimentos'),
    compras: deReportSources_('compras'),
    vendas: deReportSources_('vendas'),
    pesagens: deReportSources_('pesagens'),
    desempenho: deReportSources_('desempenho'),
    // Relatórios 10 a 17 (CONTRATOS, seção 75).
    desempenho_pasto: deReportSources2_('desempenho_pasto'),
    sanitario: deReportSources2_('sanitario'),
    reproducao: deReportSources2_('reproducao'),
    mortalidade: deReportSources2_('mortalidade'),
    custos_animal: deReportSources2_('custos_animal'),
    custos_pasto: deReportSources2_('custos_pasto'),
    fluxo_financeiro: deReportSources2_('fluxo_financeiro'),
    patrimonio: deReportSources2_('patrimonio'),
  };

  /**
   * Relatório 1, Inventário atual (07, seção 10): os animais no rebanho ao fim do dia D com os filtros Pr, Pa, S e C, pela
   * fonte do inventário em D (InventoryService.inventarioEm: os animais da posição e a composição de `compor`). O brinco, a
   * categoria, a idade, o pasto e o peso vigente são os da data; o nome, o do cadastro (sem histórico); o nome do pasto e o
   * da categoria, os de hoje (cadastro sem vigência). Totais: cabeças, peso vivo e UA da composição — os mesmos da posição do
   * rebanho e da Visão geral.
   */
  function inventario_(L, v) {
    var inv = InventoryService.inventarioEm(L, v.data, v.filtros);
    if (inv.motivo) {
      return { motivo: inv.motivo, linhas: [], avisos: [], totais: { cabecas: indicador_(null, inv.motivo, 0), peso_kg: indicador_(null, inv.motivo, 0), ua: indicador_(null, inv.motivo, 0) } };
    }
    var c = inv.composicao;
    var linhas = c.animais.map(function (a) {
      var cad = L.repo.porId('ANIMAIS', a.animal_id) || {};
      var cat = vazio_(a.categoria_id) ? null : L.categoriaPorId[a.categoria_id] || null;
      var pasto = vazio_(a.pasture_id) ? null : L.f.pasto(a.pasture_id);
      var pv = a.peso;
      var valores = {
        codigo: a.codigo_interno, brinco: nulo_(a.brinco), nome: nulo_(cad.nome), sexo: SEXOS[a.sexo] || null,
        categoria: cat ? cat.nome : null, idade_meses: typeof a.idade_meses === 'number' ? a.idade_meses : null, pasto: pasto ? pasto.nome : null,
        peso_kg: typeof pv.kg === 'number' ? pv.kg : null, data_peso: nulo_(pv.data_pesagem), origem_peso: ORIGEM_PESO[pv.situacao] || null,
      };
      var motivos = {};
      if (valores.brinco === null) motivos.brinco = 'SEM_BRINCO';
      if (valores.nome === null) motivos.nome = 'SEM_NOME';
      if (valores.sexo === null) motivos.sexo = 'DADOS_INSUFICIENTES';
      if (valores.categoria === null) motivos.categoria = 'SEM_CATEGORIA';
      if (valores.idade_meses === null) motivos.idade_meses = 'SEM_NASCIMENTO';
      if (valores.pasto === null) motivos.pasto = 'SEM_PASTO';
      if (valores.peso_kg === null) motivos.peso_kg = 'SEM_VALOR_DE_REFERENCIA';
      if (valores.data_peso === null) motivos.data_peso = pv.situacao === 'SEM_PESAGEM' ? 'SEM_PESAGEM' : 'SEM_VALOR_DE_REFERENCIA';
      if (valores.origem_peso === null) motivos.origem_peso = 'DADOS_INSUFICIENTES';
      return { chave: a.animal_id, valores: valores, motivos: motivos };
    });
    var avisos = [];
    if (c.ua.estimado) {
      var p = c.ua.partes;
      var estimadas = p.estimativa_visual.cabecas + p.pesagem_vencida.cabecas + p.sem_pesagem.cabecas;
      avisos.push({ codigo: 'COBERTURA', mensagem: 'Peso e UA estimados em parte: ' + p.pesada.cabecas + ' de ' + c.cabecas + ' cabeça(s) com pesagem dentro da validade; ' + estimadas + ' com peso estimado (' + [
        p.estimativa_visual.cabecas ? p.estimativa_visual.cabecas + ' por estimativa visual' : null,
        p.pesagem_vencida.cabecas ? p.pesagem_vencida.cabecas + ' com pesagem vencida' : null,
        p.sem_pesagem.cabecas ? p.sem_pesagem.cabecas + ' sem pesagem, pelo peso de referência da categoria' : null,
      ].filter(Boolean).join('; ') + ').' });
    }
    if (c.ua.sem_peso > 0) avisos.push({ codigo: 'PARCIAL', mensagem: 'Parcial: ' + c.ua.sem_peso + ' cabeça(s) sem pesagem e sem peso de referência da categoria ficaram fora do peso vivo e da UA (a contagem de cabeças as inclui).' });
    return {
      motivo: null, linhas: linhas, avisos: avisos,
      totais: { cabecas: indicador_(c.cabecas, null, c.cabecas), peso_kg: c.peso_vivo_total, ua: c.ua },
    };
  }

  // ------------------------------------------------------------------ pedido e filtros ----
  /**
   * Confere o pedido antes de abrir a planilha: {id (do catálogo), filtros (objeto; chaves dos filtros do catálogo), pagina (inteiro
   * ≥ 1; padrão 1), tamanho (1 a TAMANHO_MAXIMO; padrão TAMANHO_PADRAO)}. Relatório que não existe → NOT_FOUND; o resto →
   * VALIDATION, no campo.
   */
  function conferirPedido_(dados) {
    var d = dados || {};
    if (typeof d.id !== 'string' || d.id === '') throw validacao_('Escolha o relatório.', 'id', 'CAMPO_OBRIGATORIO');
    var def = ReportCatalog.obter(d.id);
    if (!def || !FONTES[def.id]) throw Validation.erro('NOT_FOUND', 'Relatório não encontrado: "' + d.id + '". Atualize a tela e escolha de novo na lista de relatórios.');
    var filtros = d.filtros === undefined || d.filtros === null ? {} : d.filtros;
    if (!ehObjeto_(filtros)) throw validacao_('Os filtros do relatório vieram num formato que o sistema não entende. Atualize a tela e tente de novo.', 'filtros');
    Object.keys(filtros).forEach(function (campo) {
      if (!ReportCatalog.filtroDoCampo(campo)) throw validacao_('O filtro "' + campo + '" não existe nos relatórios.', 'filtros.' + campo, 'CAMPO_DESCONHECIDO');
    });
    var pagina = d.pagina === undefined || d.pagina === null ? 1 : d.pagina;
    if (!inteiro_(pagina) || pagina < 1) throw validacao_('A página do relatório é um número inteiro a partir de 1.', 'pagina');
    var tamanho = d.tamanho === undefined || d.tamanho === null ? ReportCatalog.TAMANHO_PADRAO : d.tamanho;
    if (!inteiro_(tamanho) || tamanho < 1 || tamanho > ReportCatalog.TAMANHO_MAXIMO) throw validacao_('Cada página do relatório tem de 1 a ' + ReportCatalog.TAMANHO_MAXIMO + ' linhas.', 'tamanho', 'FAIXA_INVALIDA');
    return { def: def, filtros: filtros, pagina: pagina, tamanho: tamanho };
  }
  /**
   * As abas da consulta, cada uma lida uma vez num lote só: as do leitor dos animais (os filtros são conferidos por ele), as
   * da fonte e as dos filtros aceitos (o nome da propriedade e do parceiro).
   */
  function leituras_(def) {
    var abas = AnimalService.leituras().concat(FONTES[def.id].leituras());
    // O pasto leva o nome da propriedade quando outro tem o mesmo nome (rotuloPasto_).
    if (def.filtros.indexOf('Pr') >= 0 || def.filtros.indexOf('Pa') >= 0) abas.push('PROPRIEDADES');
    if (def.filtros.indexOf('Pc') >= 0) abas.push('PARCEIROS');
    if (def.filtros.indexOf('E') >= 0) abas.push('ESTACOES_MONTA');
    return Utils.unicos(abas);
  }
  /**
   * O nome do pasto no texto do filtro: com a propriedade entre parênteses quando outro pasto (ativo ou não) tem o mesmo nome — o
   * sistema aceita o nome repetido em propriedades diferentes (ESPECIFICACAO, seção 21), e o cabeçalho da prévia e dos arquivos não
   * pode dizer "Pasto: Pasto A" para os dois (revisão da Fase 5, rodada 3, achado 11; a mesma regra do WeightService.painel).
   */
  function rotuloPasto_(L, pa) {
    var chave = Utils.normalizarTexto(pa.nome || '');
    var repetido = L.repo.vigentes('PASTOS').some(function (x) { return x.pasture_id !== pa.pasture_id && Utils.normalizarTexto(x.nome || '') === chave; });
    var pr = repetido && !vazio_(pa.property_id) && L.repo.carregada('PROPRIEDADES') ? L.repo.porId('PROPRIEDADES', pa.property_id) : null;
    return pr ? pa.nome + ' (' + pr.nome + ')' : pa.nome;
  }
  function aplicado_(fd, valores, texto) {
    return { codigo: fd.codigo, rotulo: fd.rotulo, valores: valores, texto: texto };
  }
  /**
   * Lê os filtros do pedido para o relatório (dentro da leitura, com o leitor L). Os filtros aceitos são conferidos pelas
   * mesmas regras das outras consultas (InventoryService: data inválida ou futura e sexo fora da lista → VALIDATION; pasto,
   * propriedade, categoria, animal ou parceiro inexistente → NOT_FOUND) e voltam com o rótulo legível; filtro preenchido que
   * o relatório não aceita fica de fora, com o aviso FILTRO_NAO_APLICAVEL. → {valores: {data?, periodo?, filtros: {Pr, Pa, S,
   * C}, animal_id?, partner_id?, estacao_id?, agrupar?}, aplicados: [{codigo, rotulo, valores: {campo: valor}, texto}], avisos}.
   * E (a estação de monta): inexistente → NOT_FOUND. G (o agrupamento): fora das opções do catálogo → VALIDATION
   * VALOR_FORA_DA_LISTA; vazio → o padrão (a primeira opção).
   */
  function lerFiltros(L, def, filtros) {
    var aceitos = def.filtros;
    var avisos = [];
    var ja = {};
    Object.keys(filtros).forEach(function (campo) {
      var fd = ReportCatalog.filtroDoCampo(campo);
      if (vazio_(filtros[campo]) || aceitos.indexOf(fd.codigo) >= 0 || ja[fd.codigo]) return;
      ja[fd.codigo] = true;
      avisos.push({ codigo: 'FILTRO_NAO_APLICAVEL', filtro: fd.codigo, mensagem: 'O filtro ' + fd.rotulo.toLowerCase() + ' não vale para o relatório ' + def.titulo + ' e ficou de fora.' });
    });
    var basicos = {};
    ['Pr', 'Pa', 'S', 'C'].forEach(function (cod) {
      if (aceitos.indexOf(cod) < 0) return;
      var campo = ReportCatalog.filtro(cod).campos[0];
      if (!vazio_(filtros[campo])) basicos[campo] = filtros[campo];
    });
    var lidos = InventoryService.lerFiltros(L, basicos);
    var valores = { filtros: lidos };
    var aplicados = [];
    aceitos.slice().sort(function (a, b) { return ordem_(a) - ordem_(b); }).forEach(function (cod) {
      var fd = ReportCatalog.filtro(cod);
      if (cod === 'P') {
        var per = InventoryService.periodo(L, { data_inicio: filtros.data_inicio, data_fim: filtros.data_fim });
        valores.periodo = per;
        aplicados.push(aplicado_(fd, { data_inicio: per.inicio, data_fim: per.fim }, Timeline.dataBr(per.inicio) + ' a ' + Timeline.dataBr(per.fim)));
        if (per.parcial) avisos.push({ codigo: 'PERIODO_PARCIAL', mensagem: 'O período começa antes do marco zero: conta de ' + Timeline.dataBr(per.inicio_efetivo) + ' em diante.' });
      } else if (cod === 'D') {
        var data = InventoryService.conferirData(L, filtros.data, 'data');
        valores.data = data;
        aplicados.push(aplicado_(fd, { data: data }, Timeline.dataBr(data)));
      } else if (cod === 'Pr') {
        var pr = vazio_(lidos.property_id) ? null : L.repo.porId('PROPRIEDADES', lidos.property_id);
        aplicados.push(aplicado_(fd, { property_id: pr ? lidos.property_id : null }, pr ? pr.nome : fd.padrao));
      } else if (cod === 'Pa') {
        var pa = vazio_(lidos.pasture_id) ? null : L.f.pasto(lidos.pasture_id);
        aplicados.push(aplicado_(fd, { pasture_id: pa ? lidos.pasture_id : null }, pa ? rotuloPasto_(L, pa) : fd.padrao));
      } else if (cod === 'S') {
        aplicados.push(aplicado_(fd, { sexo: nulo_(lidos.sexo) }, vazio_(lidos.sexo) ? fd.padrao : SEXOS_FILTRO[lidos.sexo]));
      } else if (cod === 'C') {
        var cat = vazio_(lidos.category_id) ? null : L.categoriaPorId[lidos.category_id];
        aplicados.push(aplicado_(fd, { category_id: cat ? lidos.category_id : null }, cat ? cat.nome : fd.padrao));
      } else if (cod === 'An') {
        var an = null;
        if (!vazio_(filtros.animal_id)) {
          an = L.repo.porId('ANIMAIS', filtros.animal_id);
          if (!an || ['ANULADO', 'PENDENTE'].indexOf(an.situacao_cadastral) >= 0) throw Validation.erro('NOT_FOUND', 'Animal não encontrado. Atualize a tela e tente de novo.');
          valores.animal_id = an.animal_id;
        }
        aplicados.push(aplicado_(fd, { animal_id: an ? an.animal_id : null }, an ? (an.brinco || an.codigo_interno) : fd.padrao));
      } else if (cod === 'Pc') {
        var pc = null;
        if (!vazio_(filtros.partner_id)) {
          pc = L.repo.porId('PARCEIROS', filtros.partner_id);
          if (!pc) throw Validation.erro('NOT_FOUND', 'Parceiro não encontrado. Atualize a tela e tente de novo.');
          valores.partner_id = pc.partner_id;
        }
        aplicados.push(aplicado_(fd, { partner_id: pc ? pc.partner_id : null }, pc ? pc.nome : fd.padrao));
      } else if (cod === 'E') {
        var es = null;
        if (!vazio_(filtros.estacao_id)) {
          es = L.repo.porId('ESTACOES_MONTA', filtros.estacao_id);
          if (!es) throw Validation.erro('NOT_FOUND', 'A estação de monta não existe mais. Atualize a tela e tente de novo.');
          valores.estacao_id = es.estacao_id;
        }
        aplicados.push(aplicado_(fd, { estacao_id: es ? es.estacao_id : null }, es ? es.nome : fd.padrao));
      } else if (cod === 'G') {
        var op = vazio_(filtros.agrupar) ? fd.opcoes[0] : fd.opcoes.filter(function (o) { return o.valor === filtros.agrupar; })[0];
        if (!op) throw validacao_('Agrupe por ' + fd.opcoes.map(function (o) { return o.rotulo.toLowerCase(); }).join(' ou ') + '.', 'filtros.agrupar', 'VALOR_FORA_DA_LISTA');
        valores.agrupar = op.valor;
        aplicados.push(aplicado_(fd, { agrupar: op.valor }, op.rotulo));
      }
    });
    return { valores: valores, aplicados: aplicados, avisos: avisos };
  }
  function ordem_(codigo) {
    return ['P', 'D', 'E', 'Pr', 'Pa', 'S', 'C', 'G', 'An', 'Pc'].indexOf(codigo);
  }

  // ------------------------------------------------------------------ resposta ----
  /** O aviso do relatório que não tem dado na data ou no período (antes do marco zero, ou sem ele; sem o animal escolhido). */
  function avisoDoMotivo_(L, motivo) {
    if (motivo === 'ANTERIOR_AO_MARCO_ZERO') return { codigo: motivo, mensagem: 'A data pedida é anterior ao marco zero (' + Timeline.dataBr(L.marcoZero) + '): o sistema não tem o rebanho desse dia.' };
    if (motivo === 'ESCOLHA_O_ANIMAL') return { codigo: motivo, mensagem: 'Escolha o animal no filtro para ver o histórico dele.' };
    return { codigo: motivo, mensagem: 'O rebanho inicial (marco zero) ainda não foi registrado: não há dado para este relatório.' };
  }
  /**
   * Um total de TODAS as linhas: o que a fonte deu (a função de domínio) ou, sem ele, a regra do catálogo sobre as linhas
   * (ReportCatalog.calcularTotal: a regra única de arredondamento). Com o motivo do relatório (antes do marco zero, sem o animal),
   * vazio com ele. O total marcado `estimavel` é estimado quando alguma linha é. FONTE que a fonte não deu é erro de programação.
   */
  function totalDe_(L, t, r, linhas) {
    if (r.motivo) return indicador_(null, r.motivo, 0);
    if (r.totais && r.totais[t.id]) return r.totais[t.id];
    var v = ReportCatalog.calcularTotal(t, linhas, L.params);
    if (!v) throw Validation.erro('INTERNAL', 'O relatório não trouxe o total "' + t.rotulo + '" da fonte.');
    v.estimado = t.estimavel === true && v.valor !== null && linhas.some(function (l) { return l.estimado === true; });
    return v;
  }
  /**
   * Os subtotais por grupo de linhas (o valor da coluna `subtotais.por`, na ordem da primeira linha de cada grupo), pela regra do
   * catálogo de cada total sobre as linhas do grupo; o total FONTE marcado `por_grupo` vem da fonte, em `r.subtotais[valor do
   * grupo]` (a chave '\u0000' para o grupo vazio; o que a fonte não deu é erro de programação). → {por, rotulo, grupos: [{valor,
   * n_linhas, totais: [{id, valor, motivo, n, estimado}]}]}.
   */
  function subtotais_(L, def, r) {
    var ordem = [];
    var porValor = {};
    r.linhas.forEach(function (l) {
      var v = l.valores[def.subtotais.por];
      var k = v === null || v === undefined ? '\u0000' : String(v);
      if (!porValor[k]) { porValor[k] = { valor: v === undefined ? null : v, linhas: [] }; ordem.push(k); }
      porValor[k].linhas.push(l);
    });
    return {
      por: def.subtotais.por, rotulo: def.subtotais.rotulo,
      grupos: ordem.map(function (k) {
        var g = porValor[k];
        return {
          valor: g.valor, n_linhas: g.linhas.length,
          totais: def.totais.map(function (t) {
            var daFonte = t.regra === 'FONTE' && r.subtotais && r.subtotais[k] ? r.subtotais[k] : null;
            var v = totalDe_(L, t, { motivo: r.motivo, totais: daFonte }, g.linhas);
            return { id: t.id, valor: v.valor, motivo: v.valor === null ? v.motivo || 'DADOS_INSUFICIENTES' : null, n: typeof v.n === 'number' ? v.n : null, estimado: v.estimado === true };
          }),
        };
      }),
    };
  }
  /**
   * A resposta de `relatorio.obter`: a página pedida das linhas (na ordem estável da fonte), os totais de TODAS as linhas (os
   * da fonte, com a regra do catálogo e, na razão, o valor do divisor), os filtros aplicados, os avisos, a legenda dos motivos
   * usados, a hora da leitura (instante UTC e no fuso da fazenda) e a versão dos dados.
   */
  function responder_(tx, L, pedido, f, r) {
    var def = pedido.def;
    var n = r.linhas.length;
    var nPaginas = Math.max(1, Math.ceil(n / pedido.tamanho));
    if (pedido.pagina > nPaginas) throw validacao_('O relatório tem ' + nPaginas + ' página(s) de ' + pedido.tamanho + ' linha(s): a página ' + pedido.pagina + ' não existe. Atualize a tela.', 'pagina', 'FAIXA_INVALIDA');
    var inicio = (pedido.pagina - 1) * pedido.tamanho;
    var linhas = r.linhas.slice(inicio, inicio + pedido.tamanho);
    var totais = def.totais.map(function (t) {
      var v = totalDe_(L, t, r, r.linhas);
      var o = { id: t.id, rotulo: t.rotulo, tipo: t.tipo, casas: t.casas, regra: t.regra, valor: v.valor, motivo: v.valor === null ? v.motivo || 'DADOS_INSUFICIENTES' : null, n: typeof v.n === 'number' ? v.n : null, estimado: v.estimado === true };
      if (t.regra === 'SOMA' || t.regra === 'MEDIA') o.coluna = t.coluna;
      if (t.se) o.se = { coluna: t.se.coluna, valor: t.se.valor };
      if (t.regra === 'FONTE') o.explicacao = t.explicacao;
      if (t.regra === 'RAZAO') {
        var dv = L.params[t.divisor.parametro];
        o.numerador = t.numerador;
        o.divisor = { parametro: t.divisor.parametro, rotulo: t.divisor.rotulo, valor: typeof dv === 'number' ? dv : null };
      }
      return o;
    });
    var subtotais = def.subtotais ? subtotais_(L, def, r) : null;
    var avisos = (r.motivo ? [avisoDoMotivo_(L, r.motivo)] : []).concat(f.avisos, r.avisos);
    var usados = {};
    if (r.motivo) usados[r.motivo] = true;
    totais.forEach(function (t) { if (t.motivo) usados[t.motivo] = true; });
    (subtotais ? subtotais.grupos : []).forEach(function (g) { g.totais.forEach(function (t) { if (t.motivo) usados[t.motivo] = true; }); });
    linhas.forEach(function (l) { Object.keys(l.motivos).forEach(function (k) { usados[l.motivos[k]] = true; }); });
    var motivos = {};
    Object.keys(usados).sort().forEach(function (k) { motivos[k] = ReportCatalog.MOTIVOS[k] || k; });
    return {
      id: def.id, numero: def.numero, titulo: def.titulo, descricao: def.descricao, linha: def.linha, ordem: def.ordem, agrupamento: def.agrupamento,
      colunas: def.colunas, linhas: linhas, totais: totais, subtotais: subtotais,
      n_linhas: n, pagina: pedido.pagina, tamanho: pedido.tamanho, n_paginas: nPaginas,
      filtros: f.aplicados, avisos: avisos, motivo: r.motivo || null, motivos: motivos,
      geradoEm: tx.agora, gerado_em_local: Utils.instanteNoFuso(tx.agora, tx.ctx.fuso), fuso: tx.ctx.fuso,
      dataVersion: tx.dataVersion,
    };
  }

  /**
   * Consulta `relatorio.obter`. dados: {id, filtros?, pagina?, tamanho?} → {id, numero, titulo, descricao, linha, ordem,
   * agrupamento, colunas: [{id, rotulo, tipo, casas?}], linhas: [{chave, valores: {coluna: valor | null}, motivos: {coluna:
   * motivo}}] (só a página), totais: [{id, rotulo, tipo, casas, regra, coluna? | numerador e divisor?, valor, motivo, n,
   * estimado}] (de todas as linhas), n_linhas, pagina, tamanho, n_paginas, filtros: [{codigo, rotulo, valores, texto}],
   * avisos: [{codigo, mensagem}], motivo, motivos: {codigo: texto}, geradoEm, gerado_em_local, fuso, dataVersion}.
   */
  function consultaObter(dados) {
    var pedido = conferirPedido_(dados);
    return { rota: 'relatorio.obter', dados: dados || {}, reads: leituras_(pedido.def), acessoCru: true, tratador: tratador_(pedido, false) };
  }
  /**
   * O tratador da consulta: o leitor dos animais, os filtros, a fonte e a resposta. `inteira`: a página única com TODAS as
   * linhas (a exportação no servidor), em vez da página pedida.
   */
  function tratador_(pedido, inteira) {
    return function (tx) {
      var L = AnimalService.leitor(tx);
      var f = lerFiltros(L, pedido.def, pedido.filtros);
      var r = FONTES[pedido.def.id].montar(L, f.valores);
      var p = inteira ? { def: pedido.def, filtros: pedido.filtros, pagina: 1, tamanho: Math.max(1, r.linhas.length) } : pedido;
      return responder_(tx, L, p, f, r);
    };
  }
  /**
   * A mesma consulta de `relatorio.obter` com TODAS as linhas numa resposta só (a exportação XLSX e PDF no servidor; CONTRATOS,
   * seção 74): as mesmas leituras (cada aba uma vez, num lote), os mesmos filtros, totais, subtotais, avisos e motivos; página 1
   * de 1. dados: {id, filtros} (a página e o tamanho do pedido não contam).
   */
  function consultaInteira(dados) {
    var d = dados || {};
    var pedido = conferirPedido_({ id: d.id, filtros: d.filtros });
    return { rota: 'relatorio.exportar', dados: d, reads: leituras_(pedido.def), acessoCru: true, tratador: tratador_(pedido, true) };
  }
  function obter(ctx, dados) { return UnitOfWork.read(ctx, consultaObter(dados)); }
  /** Os ids com fonte (o teste confere que é exatamente o catálogo). */
  function fontes() { return Object.keys(FONTES).sort(); }

  return {
    lerFiltros: lerFiltros,
    consultaObter: consultaObter,
    consultaInteira: consultaInteira,
    obter: obter,
    fontes: fontes,
  };
})();
