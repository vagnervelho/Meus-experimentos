/**
 * ReportCatalog — o catálogo declarativo dos relatórios (07, seção 10; 08, seção 13; 01, seção 6.1; CONTRATOS, seção 71).
 * Cada relatório é uma entrada: número (o da §13, 1 a 17), título, o que cada linha é, a fonte, os filtros aceitos (dos oito
 * da tabela do 07: P, D, Pr, Pa, S, C, An, Pc), as colunas com o tipo e as casas, os totais com a regra e o agrupamento. Não
 * há tela escrita por relatório: a tela (Reports.html) e a consulta (ReportService, `relatorio.obter`) leem daqui. Só entra
 * o relatório entregue, com a fonte, a consulta e os testes dos oráculos (tests/apoio-relatorios.js): o que ainda não existe
 * não aparece no catálogo nem na tela (§20).
 *
 * Tipos de coluna: texto, data (aaaa-mm-dd), inteiro, centavos (inteiro), kg, percentual e razao (número com as casas da
 * coluna). Regras de total, sobre TODAS as linhas da consulta (não só as da página): CONTAGEM (as linhas), SOMA (a soma da
 * coluna, com as casas do total, arredondada uma vez no fim; sem linha nenhuma, zero de verdade; com linhas e nenhum valor,
 * null com o motivo) e RAZAO (a soma do numerador ÷ o divisor — um parâmetro da configuração —, arredondada uma vez no fim,
 * nunca a soma de valores já arredondados). Puro: sem globais do Apps Script e sem efeito na carga.
 */
var ReportCatalog = (function () {
  /** Os oito filtros da tabela do 07 (seção 10), na ordem em que a tela os mostra. `campos`: as chaves em `filtros`. */
  var FILTROS = [
    { codigo: 'P', rotulo: 'Período', campos: ['data_inicio', 'data_fim'], tipo: 'periodo', padrao: 'os últimos 12 meses até hoje' },
    { codigo: 'D', rotulo: 'Data de posição', campos: ['data'], tipo: 'data', padrao: 'hoje' },
    { codigo: 'Pr', rotulo: 'Propriedade', campos: ['property_id'], tipo: 'propriedade', padrao: 'todas' },
    { codigo: 'Pa', rotulo: 'Pasto', campos: ['pasture_id'], tipo: 'pasto', padrao: 'todos' },
    { codigo: 'S', rotulo: 'Sexo', campos: ['sexo'], tipo: 'sexo', padrao: 'machos e fêmeas' },
    { codigo: 'C', rotulo: 'Categoria', campos: ['category_id'], tipo: 'categoria', padrao: 'todas' },
    { codigo: 'An', rotulo: 'Animal', campos: ['animal_id'], tipo: 'animal', padrao: 'todos' },
    { codigo: 'Pc', rotulo: 'Parceiro', campos: ['partner_id'], tipo: 'parceiro', padrao: 'todos' },
  ];
  var TIPOS_COLUNA = ['texto', 'data', 'inteiro', 'centavos', 'kg', 'percentual', 'razao'];
  var REGRAS_TOTAL = ['CONTAGEM', 'SOMA', 'RAZAO'];
  /**
   * Página da prévia e da exportação (SP-06; 12, F-23: o tamanho máximo da resposta do google.script.run não tem número
   * oficial). A tela pede páginas de TAMANHO_PADRAO linhas; o CSV pede as páginas em sequência com TAMANHO_MAXIMO (algumas
   * centenas de KB por resposta), conferindo a versão dos dados de cada uma (CONTRATOS, seção 71).
   */
  var TAMANHO_PADRAO = 50;
  var TAMANHO_MAXIMO = 1000;
  /** Por que uma célula ou um total ficou vazio (R-14: vazio com o motivo, nunca zero inventado). */
  var MOTIVOS = {
    DADOS_INSUFICIENTES: 'dados insuficientes',
    ANTERIOR_AO_MARCO_ZERO: 'data anterior ao marco zero',
    SEM_VALOR_DE_REFERENCIA: 'sem pesagem e sem peso de referência da categoria',
    FILTRO_NAO_APLICAVEL: 'o filtro não se aplica',
    SEM_BRINCO: 'sem brinco na data',
    SEM_NOME: 'sem nome no cadastro',
    SEM_CATEGORIA: 'sem categoria na data',
    SEM_NASCIMENTO: 'sem data de nascimento',
    SEM_PASTO: 'sem pasto na data',
    SEM_PESAGEM: 'sem pesagem: peso de referência da categoria',
  };

  /**
   * Os relatórios entregues, na numeração da §13. `datado`: o filtro da data da consulta (D ou P), pelo qual a viagem no
   * tempo é conferida (CONTRATOS, seção 46); `linha`: o que cada linha é; `ordem`: a ordem estável das linhas (a mesma em
   * todas as páginas); `agrupamento`: null quando cada linha é um registro, ou {por, rotulo} quando a linha é um grupo.
   */
  var RELATORIOS = [
    {
      id: 'inventario', numero: 1, titulo: 'Inventário atual',
      descricao: 'Os animais no rebanho ao fim do dia escolhido, um por linha, com a categoria, a idade, o pasto e o peso vigente naquele dia.',
      fonte: 'O inventário em D (InventoryService.inventarioEm): os mesmos animais, cabeças, peso vivo e UA da posição do rebanho e da Visão geral.',
      filtros: ['D', 'Pr', 'Pa', 'S', 'C'],
      datado: 'D',
      linha: 'um animal no rebanho ao fim do dia',
      ordem: 'código do animal',
      agrupamento: null,
      colunas: [
        { id: 'codigo', rotulo: 'Código', tipo: 'texto' },
        { id: 'brinco', rotulo: 'Brinco', tipo: 'texto' },
        { id: 'nome', rotulo: 'Nome', tipo: 'texto' },
        { id: 'sexo', rotulo: 'Sexo', tipo: 'texto' },
        { id: 'categoria', rotulo: 'Categoria', tipo: 'texto' },
        { id: 'idade_meses', rotulo: 'Idade (meses)', tipo: 'inteiro', casas: 0 },
        { id: 'pasto', rotulo: 'Pasto', tipo: 'texto' },
        { id: 'peso_kg', rotulo: 'Peso vigente (kg)', tipo: 'kg', casas: 1 },
        { id: 'data_peso', rotulo: 'Data do peso', tipo: 'data' },
        { id: 'origem_peso', rotulo: 'Origem do peso', tipo: 'texto' },
      ],
      totais: [
        { id: 'cabecas', rotulo: 'Cabeças', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM' },
        { id: 'peso_kg', rotulo: 'Peso vivo total (kg)', tipo: 'kg', casas: 1, regra: 'SOMA', coluna: 'peso_kg' },
        { id: 'ua', rotulo: 'UA', tipo: 'razao', casas: 2, regra: 'RAZAO', numerador: 'peso_kg', divisor: { parametro: 'ua_peso_kg', rotulo: 'peso de uma UA (kg)' } },
      ],
    },
  ];

  function clonar_(v) {
    return JSON.parse(JSON.stringify(v));
  }
  /** O relatório pelo id (a entrada do catálogo, clonada), ou null. */
  function obter(id) {
    for (var i = 0; i < RELATORIOS.length; i++) if (RELATORIOS[i].id === id) return clonar_(RELATORIOS[i]);
    return null;
  }
  /** A definição de um filtro pelo código (P, D, Pr, Pa, S, C, An, Pc), ou null. */
  function filtro(codigo) {
    for (var i = 0; i < FILTROS.length; i++) if (FILTROS[i].codigo === codigo) return clonar_(FILTROS[i]);
    return null;
  }
  /** O filtro dono de uma chave de `filtros` (ex.: 'pasture_id' → Pa), ou null. */
  function filtroDoCampo(campo) {
    for (var i = 0; i < FILTROS.length; i++) if (FILTROS[i].campos.indexOf(campo) >= 0) return clonar_(FILTROS[i]);
    return null;
  }
  /** Os relatórios entregues, em ordem de número. */
  function listar() {
    return clonar_(RELATORIOS).sort(function (a, b) { return a.numero - b.numero; });
  }
  /**
   * O catálogo para a tela (rota `relatorio.catalogo`): {relatorios: [{id, numero, titulo, descricao, linha, ordem,
   * agrupamento, filtros: [definição de cada filtro aceito, na ordem da tela], colunas, totais}], filtros (os oito),
   * tamanho: {padrao, maximo}, motivos}.
   */
  function serializar() {
    return {
      relatorios: listar().map(function (r) {
        return {
          id: r.id, numero: r.numero, titulo: r.titulo, descricao: r.descricao, fonte: r.fonte, linha: r.linha, ordem: r.ordem, datado: r.datado,
          agrupamento: r.agrupamento, colunas: r.colunas, totais: r.totais,
          filtros: FILTROS.filter(function (f) { return r.filtros.indexOf(f.codigo) >= 0; }).map(clonar_),
        };
      }),
      filtros: clonar_(FILTROS),
      tamanho: { padrao: TAMANHO_PADRAO, maximo: TAMANHO_MAXIMO },
      motivos: clonar_(MOTIVOS),
    };
  }
  /**
   * O catálogo bem formado: id e número únicos (1 a 17), filtros conhecidos (D ou P como filtro da data), colunas com tipo
   * conhecido e id único, totais com regra conhecida apontando para colunas numéricas. Devolve a lista de problemas (vazia =
   * certo); o teste do catálogo a confere.
   */
  function conferir() {
    var problemas = [];
    var ids = {};
    var numeros = {};
    RELATORIOS.forEach(function (r) {
      var nome = 'relatório ' + r.numero + ' (' + r.id + ')';
      if (ids[r.id]) problemas.push(nome + ': id repetido');
      if (numeros[r.numero]) problemas.push(nome + ': número repetido');
      ids[r.id] = true;
      numeros[r.numero] = true;
      if (!(r.numero >= 1 && r.numero <= 17 && Math.floor(r.numero) === r.numero)) problemas.push(nome + ': o número é o da §13 (1 a 17)');
      if (!r.titulo || !r.descricao || !r.linha || !r.ordem || !r.fonte) problemas.push(nome + ': falta título, descrição, linha, ordem ou fonte');
      r.filtros.forEach(function (c) { if (!filtro(c)) problemas.push(nome + ': filtro desconhecido ' + c); });
      if (r.datado !== null && r.filtros.indexOf(r.datado) < 0) problemas.push(nome + ': o filtro da data (' + r.datado + ') não está entre os aceitos');
      var colunas = {};
      r.colunas.forEach(function (c) {
        if (colunas[c.id]) problemas.push(nome + ': coluna repetida ' + c.id);
        colunas[c.id] = c;
        if (TIPOS_COLUNA.indexOf(c.tipo) < 0) problemas.push(nome + ': tipo de coluna desconhecido ' + c.tipo + ' em ' + c.id);
        if (['kg', 'percentual', 'razao'].indexOf(c.tipo) >= 0 && typeof c.casas !== 'number') problemas.push(nome + ': a coluna ' + c.id + ' (' + c.tipo + ') precisa das casas');
      });
      var numericas = ['inteiro', 'centavos', 'kg', 'percentual', 'razao'];
      r.totais.forEach(function (t) {
        if (REGRAS_TOTAL.indexOf(t.regra) < 0) problemas.push(nome + ': regra de total desconhecida ' + t.regra);
        if (TIPOS_COLUNA.indexOf(t.tipo) < 0) problemas.push(nome + ': tipo de total desconhecido ' + t.tipo);
        var alvo = t.regra === 'SOMA' ? t.coluna : t.regra === 'RAZAO' ? t.numerador : null;
        if (t.regra !== 'CONTAGEM' && (!colunas[alvo] || numericas.indexOf(colunas[alvo].tipo) < 0)) problemas.push(nome + ': o total ' + t.id + ' aponta para uma coluna numérica que não existe (' + alvo + ')');
        if (t.regra === 'RAZAO' && !(t.divisor && t.divisor.parametro)) problemas.push(nome + ': o total ' + t.id + ' (razão) precisa do divisor');
      });
    });
    return problemas;
  }

  return {
    TIPOS_COLUNA: TIPOS_COLUNA,
    REGRAS_TOTAL: REGRAS_TOTAL,
    TAMANHO_PADRAO: TAMANHO_PADRAO,
    TAMANHO_MAXIMO: TAMANHO_MAXIMO,
    MOTIVOS: MOTIVOS,
    obter: obter,
    filtro: filtro,
    filtroDoCampo: filtroDoCampo,
    listar: listar,
    serializar: serializar,
    conferir: conferir,
  };
})();
