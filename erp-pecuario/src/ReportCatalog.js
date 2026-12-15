/**
 * ReportCatalog — o catálogo declarativo dos relatórios (07, seção 10; 08, seção 13; 01, seção 6.1; CONTRATOS, seção 71).
 * Cada relatório é uma entrada: número (o da §13, 1 a 17), título, o que cada linha é, a fonte, os filtros aceitos (os oito
 * da tabela do 07 — P, D, Pr, Pa, S, C, An, Pc — e os dois que a tabela pede por relatório: E, a estação de monta do 12, e G,
 * o agrupamento do 17), as colunas com o tipo e as casas, os totais com a regra e o agrupamento. Não
 * há tela escrita por relatório: a tela (Reports.html) e a consulta (ReportService, `relatorio.obter`) leem daqui. Só entra
 * o relatório entregue, com a fonte, a consulta e os testes dos oráculos (tests/apoio-relatorios.js): o que ainda não existe
 * não aparece no catálogo nem na tela (§20).
 *
 * Tipos de coluna: texto, data (aaaa-mm-dd), inteiro, centavos (inteiro), kg, percentual e razao (número com as casas da
 * coluna). Regras de total, sobre TODAS as linhas da consulta (não só as da página): CONTAGEM (as linhas; com `se: {coluna,
 * valor}`, só as linhas com aquele valor na coluna), CONTAGEM_DISTINTA (os grupos distintos das linhas: `grupo` de cada linha,
 * ex.: os partos de um relatório de crias), SOMA (a soma da coluna, com as casas do total, arredondada uma vez no fim; sem linha
 * nenhuma, zero de verdade; com linhas e nenhum valor, null com o motivo), MEDIA (a soma ÷ o número de valores da coluna,
 * arredondada uma vez; nenhum valor → null com o motivo), RAZAO (a soma do numerador ÷ o divisor — um parâmetro da configuração
 * —, arredondada uma vez no fim, nunca a soma de valores já arredondados) e FONTE (o número que só a função de domínio sabe
 * fazer e que não sai das linhas — o GMD do rebanho, o custo acumulado do animal —, com a `explicacao` do que é; os oráculos
 * conferem a forma e os testes de consistência, o valor). `subtotais: {por, rotulo}`: os mesmos totais por grupo de linhas
 * (o valor da coluna `por`), pela mesma regra; o total FONTE só entra em subtotal marcado `por_grupo: true` (a fonte dá o
 * número de cada grupo: CONTRATOS, seção 75). Puro: sem globais do Apps Script e sem efeito na carga.
 */
var ReportCatalog = (function () {
  /**
   * Os filtros dos relatórios, na ordem em que a tela os mostra: os oito da tabela do 07 (seção 10) e os dois de um relatório só
   * (CONTRATOS, seção 75): E, a estação de monta do relatório 12 ("E ou P": sem ela, as estações que começaram no período), e G,
   * o agrupamento do relatório 17 ("categoria ou pasto"), com as `opcoes` fixas. `campos`: as chaves em `filtros`; `vazio`: o
   * texto da opção vazia na tela (a de cada filtro de seleção, com a concordância: "Todas", "Todos", "Machos e fêmeas"; revisão da
   * Fase 5, rodada 3, achado 13 — antes a tela juntava "Todos (" ao padrão, e saía "Todos (todas)").
   */
  var FILTROS = [
    { codigo: 'P', rotulo: 'Período', campos: ['data_inicio', 'data_fim'], tipo: 'periodo', padrao: 'os últimos 12 meses até hoje' },
    { codigo: 'D', rotulo: 'Data de posição', campos: ['data'], tipo: 'data', padrao: 'hoje' },
    { codigo: 'Pr', rotulo: 'Propriedade', campos: ['property_id'], tipo: 'propriedade', padrao: 'todas', vazio: 'Todas' },
    { codigo: 'Pa', rotulo: 'Pasto', campos: ['pasture_id'], tipo: 'pasto', padrao: 'todos', vazio: 'Todos' },
    { codigo: 'S', rotulo: 'Sexo', campos: ['sexo'], tipo: 'sexo', padrao: 'machos e fêmeas', vazio: 'Machos e fêmeas' },
    { codigo: 'C', rotulo: 'Categoria', campos: ['category_id'], tipo: 'categoria', padrao: 'todas', vazio: 'Todas' },
    { codigo: 'An', rotulo: 'Animal', campos: ['animal_id'], tipo: 'animal', padrao: 'todos', vazio: 'Todos' },
    { codigo: 'Pc', rotulo: 'Parceiro', campos: ['partner_id'], tipo: 'parceiro', padrao: 'todos', vazio: 'Todos' },
    { codigo: 'E', rotulo: 'Estação de monta', campos: ['estacao_id'], tipo: 'estacao', padrao: 'as que começaram no período', vazio: 'Todas (as que começaram no período)' },
    { codigo: 'G', rotulo: 'Agrupar por', campos: ['agrupar'], tipo: 'opcoes', padrao: 'categoria', vazio: 'Categoria (padrão)', opcoes: [{ valor: 'CATEGORIA', rotulo: 'Categoria' }, { valor: 'PASTO', rotulo: 'Pasto' }] },
  ];
  var TIPOS_COLUNA = ['texto', 'data', 'inteiro', 'centavos', 'kg', 'percentual', 'razao'];
  var REGRAS_TOTAL = ['CONTAGEM', 'CONTAGEM_DISTINTA', 'SOMA', 'MEDIA', 'RAZAO', 'FONTE'];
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
    // Relatórios 2 a 9 (CONTRATOS, seção 72).
    ESCOLHA_O_ANIMAL: 'escolha o animal no filtro',
    SEM_PROPRIEDADE: 'sem propriedade na data',
    SEM_AREA: 'pasto sem área cadastrada',
    SEM_CAPACIDADE: 'pasto sem capacidade informada',
    FORA_DO_REBANHO: 'fora do rebanho',
    SEM_DETALHE: 'sem detalhe registrado',
    SEM_PESO_NO_EVENTO: 'o evento não registrou peso do animal',
    SEM_VALOR_NO_EVENTO: 'sem valor do animal no evento',
    NATIMORTO: 'natimorto: não tem cadastro de animal',
    SEM_PAI: 'pai não informado',
    SEM_PESO_AO_NASCER: 'não pesado ao nascer',
    SEM_PARCEIRO: 'sem parceiro no lançamento',
    SEM_PESO_NA_NEGOCIACAO: 'sem peso na negociação',
    SEM_CARCACA: 'sem peso de carcaça (romaneio)',
    SEM_RENDIMENTO: 'sem rendimento na negociação',
    SEM_ARROBAS: 'sem arrobas: sem carcaça, sem rendimento e sem rendimento padrão guardado',
    SEM_PARAMETROS_DA_VENDA: 'venda gravada sem a arroba do dia (anterior a guardar os parâmetros)',
    PARAMETROS_QUEBRADOS: 'a arroba guardada na venda foi mexida à mão',
    PESAGEM_ESTIMADA: 'pesagem estimada: fora do ganho médio diário',
    PRIMEIRA_PESAGEM: 'sem pesagem individual anterior para comparar',
    OUTRA_NO_MESMO_DIA: 'outra pesagem no mesmo dia vale para o ganho',
    INTERVALO_CURTO: 'intervalo menor que o mínimo de dias do ganho médio diário',
    N_MINIMO: 'animais com ganho medido abaixo do mínimo do indicador',
    SEM_GANHO_MEDIDO: 'nenhum animal com ganho medido no período',
    SEM_AQUISICAO: 'custo de aquisição desconhecido',
    NAO_SE_APLICA: 'não se aplica à forma do preço',
    SEM_CABECAS: 'nenhuma cabeça na data',
    SEM_PESO_DA_UA: 'sem o peso da UA nas configurações',
    // Relatórios 10 a 17 (CONTRATOS, seção 75).
    SEM_PRODUTO: 'sem produto no registro',
    SEM_LOTE: 'lote não informado',
    SEM_DOSE: 'dose não informada',
    SEM_CARENCIA: 'sem carência no registro',
    SEM_CUSTO: 'nenhum custo do evento alocado ao animal',
    SEM_ESTACAO: 'nenhuma estação de monta no filtro',
    SEM_DIAGNOSTICO: 'sem diagnóstico de gestação na estação',
    SEM_DESFECHO: 'sem desfecho ainda (sem diagnóstico, parto, aborto ou vazia)',
    PARTO_PENDENTE: 'prenha, dentro da janela de parto',
    SEM_PARTO: 'janela de parto encerrada sem parto registrado',
    ABORTO: 'abortou na estação',
    VAZIA: 'diagnóstico negativo (vazia)',
    SAIU_SEM_DESFECHO: 'saiu do rebanho antes do desfecho na estação',
    PRIMEIRO_PARTO: 'primeiro parto registrado da matriz (sem intervalo)',
    SEM_CAUSA: 'sem causa registrada',
    NO_REBANHO: 'ainda no rebanho no fim do período',
    SO_NA_VENDA: 'a margem por arroba só existe na venda',
    SEM_RESULTADO: 'sem resultado (no rebanho ou sem custo de aquisição)',
    SEM_PESO_NA_VENDA: 'sem o peso do animal na venda',
    SEM_SALDO_INICIAL: 'sem o saldo de caixa inicial informado',
    SEM_LANCAMENTO: 'sem custo lançado no período',
    SEM_ANIMAIS_DIA: 'nenhum animal no pasto no período',
    SEM_PESO: 'sem peso para o preço por kg ou por arroba',
    // Revisão da Fase 5, rodada 1 (CONTRATOS, seção 83): o valor estimado vazio por falta do PREÇO (o relatório 17).
    SEM_PRECO_DE_REFERENCIA: 'sem preço de referência na data',
    SEM_ALOCACAO: 'nenhuma alocação de custo na passagem',
    SEM_CONTA: 'lançamento sem conta',
    CRIA_AO_PE: 'cria ao pé, ainda não desmamada',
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
    {
      id: 'pastos', numero: 2, titulo: 'Inventário por pasto',
      descricao: 'Os pastos ao fim do dia escolhido, um por linha, com a área, as cabeças (machos e fêmeas), o peso vivo, a UA, a UA por hectare e a ocupação, e os totais de cada propriedade.',
      fonte: 'A posição dos pastos em D (PastureService.pastosEm: os mesmos cartões da lista de pastos e do painel do pasto — a composição de InventoryService.compor e a lotação de PastureService.lotacao); os animais sem pasto, pela mesma composição.',
      filtros: ['D', 'Pr'],
      datado: 'D',
      linha: 'um pasto ao fim do dia (e os animais sem pasto de cada propriedade)',
      ordem: 'propriedade e nome do pasto (os sem pasto no fim da propriedade)',
      agrupamento: { por: 'pasto', rotulo: 'Pasto' },
      subtotais: { por: 'propriedade', rotulo: 'Propriedade' },
      colunas: [
        { id: 'propriedade', rotulo: 'Propriedade', tipo: 'texto' },
        { id: 'pasto', rotulo: 'Pasto', tipo: 'texto' },
        { id: 'area_ha', rotulo: 'Área (ha)', tipo: 'razao', casas: 2 },
        { id: 'machos', rotulo: 'Machos', tipo: 'inteiro', casas: 0 },
        { id: 'femeas', rotulo: 'Fêmeas', tipo: 'inteiro', casas: 0 },
        { id: 'cabecas', rotulo: 'Cabeças', tipo: 'inteiro', casas: 0 },
        { id: 'peso_kg', rotulo: 'Peso vivo (kg)', tipo: 'kg', casas: 1 },
        { id: 'estimado_pct', rotulo: 'Peso estimado (% das cabeças com peso)', tipo: 'percentual', casas: 1 },
        { id: 'ua', rotulo: 'UA', tipo: 'razao', casas: 2 },
        { id: 'ua_ha', rotulo: 'UA/ha', tipo: 'razao', casas: 2 },
        { id: 'ocupacao_pct', rotulo: 'Ocupação', tipo: 'percentual', casas: 1 },
        { id: 'base_ocupacao', rotulo: 'Ocupação por', tipo: 'texto' },
      ],
      totais: [
        { id: 'area_ha', rotulo: 'Área (ha)', tipo: 'razao', casas: 2, regra: 'SOMA', coluna: 'area_ha' },
        { id: 'machos', rotulo: 'Machos', tipo: 'inteiro', casas: 0, regra: 'SOMA', coluna: 'machos' },
        { id: 'femeas', rotulo: 'Fêmeas', tipo: 'inteiro', casas: 0, regra: 'SOMA', coluna: 'femeas' },
        { id: 'cabecas', rotulo: 'Cabeças', tipo: 'inteiro', casas: 0, regra: 'SOMA', coluna: 'cabecas' },
        { id: 'peso_kg', rotulo: 'Peso vivo total (kg)', tipo: 'kg', casas: 1, regra: 'SOMA', coluna: 'peso_kg', estimavel: true },
        { id: 'ua', rotulo: 'UA', tipo: 'razao', casas: 2, regra: 'RAZAO', numerador: 'peso_kg', divisor: { parametro: 'ua_peso_kg', rotulo: 'peso de uma UA (kg)' }, estimavel: true },
      ],
    },
    {
      id: 'movimentacoes', numero: 3, titulo: 'Histórico de movimentações',
      descricao: 'As entradas, saídas e mudanças de pasto do período, uma por animal, com a origem, o destino e o efeito no rebanho, na propriedade ou no pasto do filtro.',
      fonte: 'O replay da linha do tempo (Timeline.passos: a mesma regra do inventário em D), linha por linha, sobre os eventos vigentes: o saldo é a diferença das cabeças da posição do rebanho no fim do período e na véspera do início.',
      filtros: ['P', 'Pr', 'Pa', 'An'],
      datado: 'P',
      linha: 'uma movimentação de um animal (entrada, saída ou mudança de pasto)',
      ordem: 'data, a ordem do dia (entradas, movimentos, saídas) e o código do animal',
      agrupamento: null,
      colunas: [
        { id: 'data', rotulo: 'Data', tipo: 'data' },
        { id: 'tipo', rotulo: 'Tipo', tipo: 'texto' },
        { id: 'animal', rotulo: 'Animal', tipo: 'texto' },
        { id: 'origem', rotulo: 'Origem', tipo: 'texto' },
        { id: 'destino', rotulo: 'Destino', tipo: 'texto' },
        { id: 'efeito', rotulo: 'Efeito', tipo: 'inteiro', casas: 0 },
      ],
      totais: [
        { id: 'entradas', rotulo: 'Entradas', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM', se: { coluna: 'efeito', valor: 1 } },
        { id: 'saidas', rotulo: 'Saídas', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM', se: { coluna: 'efeito', valor: -1 } },
        { id: 'saldo', rotulo: 'Saldo', tipo: 'inteiro', casas: 0, regra: 'SOMA', coluna: 'efeito' },
      ],
    },
    {
      id: 'historico', numero: 4, titulo: 'Histórico individual',
      descricao: 'A linha do tempo de um animal: cada evento que vale (o corrigido na versão de hoje; o estornado fica fora), com o detalhe, o peso e o valor do animal, e o custo acumulado dele.',
      fonte: 'Os eventos da ficha do animal (AnimalService.eventosDoAnimal, o bloco I) e o custo pela conta da ficha (Custos.blocoFicha, o bloco H: as alocações de hoje e o custo acumulado da passagem).',
      filtros: ['An'],
      datado: null,
      linha: 'um evento do animal (ou um lançamento rateado a ele sem evento próprio)',
      ordem: 'data e a ordem do dia',
      agrupamento: null,
      colunas: [
        { id: 'data', rotulo: 'Data', tipo: 'data' },
        { id: 'evento', rotulo: 'Evento', tipo: 'texto' },
        { id: 'detalhe', rotulo: 'Detalhe', tipo: 'texto' },
        { id: 'peso_kg', rotulo: 'Peso (kg)', tipo: 'kg', casas: 1 },
        { id: 'valor', rotulo: 'Valor do animal', tipo: 'centavos' },
      ],
      totais: [
        { id: 'eventos', rotulo: 'Linhas', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM' },
        { id: 'custo_acumulado', rotulo: 'Custo acumulado', tipo: 'centavos', regra: 'FONTE', explicacao: 'aquisição + custeio da passagem atual pela fazenda (ou a última), pelo rateio de hoje: o bloco H da ficha' },
      ],
    },
    {
      id: 'nascimentos', numero: 5, titulo: 'Nascimentos',
      descricao: 'As crias de cada parto do período, uma por linha — as vivas e os natimortos —, com a mãe, o pai, o sexo e o peso ao nascer.',
      fonte: 'Os partos vigentes (REPRODUCAO, ReproductionService.partos: nascidos vivos e natimortos) e as crias da linha do tempo; o pasto e a propriedade são os da cria no nascimento (o mesmo dos fluxos da Visão geral).',
      filtros: ['P', 'Pr', 'Pa', 'S'],
      datado: 'P',
      linha: 'uma cria de um parto (viva ou natimorta)',
      ordem: 'data, a ordem do dia e o código da cria (os natimortos no fim do parto)',
      agrupamento: null,
      colunas: [
        { id: 'data', rotulo: 'Data', tipo: 'data' },
        { id: 'mae', rotulo: 'Mãe', tipo: 'texto' },
        { id: 'pai', rotulo: 'Pai', tipo: 'texto' },
        { id: 'cria', rotulo: 'Cria', tipo: 'texto' },
        { id: 'nasceu', rotulo: 'Nasceu', tipo: 'texto' },
        { id: 'sexo', rotulo: 'Sexo', tipo: 'texto' },
        { id: 'peso_kg', rotulo: 'Peso ao nascer (kg)', tipo: 'kg', casas: 1 },
      ],
      totais: [
        { id: 'partos', rotulo: 'Partos', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM_DISTINTA' },
        { id: 'nascidos_vivos', rotulo: 'Nascidos vivos', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM', se: { coluna: 'nasceu', valor: 'Vivo' } },
        { id: 'natimortos', rotulo: 'Natimortos', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM', se: { coluna: 'nasceu', valor: 'Natimorto' } },
      ],
    },
    {
      id: 'compras', numero: 6, titulo: 'Compras',
      descricao: 'As compras de animais do período, uma por linha, com o fornecedor, as cabeças, o peso, a forma do preço, o valor, o frete, o custo total e os preços médios.',
      fonte: 'As compras vigentes (COMPRAS, a negociação gravada) e os preços médios pela regra única do servidor (FinancialService.precosMedios).',
      filtros: ['P', 'Pr', 'Pc'],
      datado: 'P',
      linha: 'uma compra (o evento, na versão que vale)',
      ordem: 'data e a ordem do dia',
      agrupamento: null,
      colunas: [
        { id: 'data', rotulo: 'Data', tipo: 'data' },
        { id: 'fornecedor', rotulo: 'Fornecedor', tipo: 'texto' },
        { id: 'cabecas', rotulo: 'Cabeças', tipo: 'inteiro', casas: 0 },
        { id: 'peso_kg', rotulo: 'Peso vivo (kg)', tipo: 'kg', casas: 1 },
        { id: 'modalidade', rotulo: 'Forma do preço', tipo: 'texto' },
        { id: 'base_peso', rotulo: 'Base do peso', tipo: 'texto' },
        { id: 'valor_animais', rotulo: 'Valor dos animais', tipo: 'centavos' },
        { id: 'frete', rotulo: 'Frete', tipo: 'centavos' },
        { id: 'outros_custos', rotulo: 'Outros custos', tipo: 'centavos' },
        { id: 'custo_total', rotulo: 'Custo total', tipo: 'centavos' },
        { id: 'preco_cabeca', rotulo: 'Preço médio por cabeça', tipo: 'centavos' },
        { id: 'preco_kg', rotulo: 'Preço médio por kg vivo', tipo: 'centavos' },
      ],
      totais: [
        { id: 'compras', rotulo: 'Compras', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM' },
        { id: 'cabecas', rotulo: 'Cabeças', tipo: 'inteiro', casas: 0, regra: 'SOMA', coluna: 'cabecas' },
        { id: 'valor_animais', rotulo: 'Valor dos animais', tipo: 'centavos', regra: 'SOMA', coluna: 'valor_animais' },
        { id: 'frete', rotulo: 'Frete', tipo: 'centavos', regra: 'SOMA', coluna: 'frete' },
        { id: 'custo_total', rotulo: 'Custo total', tipo: 'centavos', regra: 'SOMA', coluna: 'custo_total' },
      ],
    },
    {
      id: 'vendas', numero: 7, titulo: 'Vendas',
      descricao: 'As vendas de animais do período, uma por linha, com o comprador, as cabeças, o peso vivo, a carcaça, o rendimento, o valor bruto, a receita, as deduções e o preço médio por arroba com a base dele.',
      fonte: 'As vendas vigentes (VENDAS, a negociação gravada), os totais da venda pela mesma conta do detalhe do evento (EventService.totaisDaVenda: FinancialService.totaisVenda) e o R$/@ pela regra única (FinancialService.precosMedios) com a arroba e o rendimento padrão guardados na venda.',
      filtros: ['P', 'Pr', 'Pc'],
      datado: 'P',
      linha: 'uma venda (o evento, na versão que vale)',
      ordem: 'data e a ordem do dia',
      agrupamento: null,
      colunas: [
        { id: 'data', rotulo: 'Data', tipo: 'data' },
        { id: 'comprador', rotulo: 'Comprador', tipo: 'texto' },
        { id: 'cabecas', rotulo: 'Cabeças', tipo: 'inteiro', casas: 0 },
        { id: 'peso_vivo_kg', rotulo: 'Peso vivo (kg)', tipo: 'kg', casas: 1 },
        { id: 'carcaca_kg', rotulo: 'Carcaça (kg)', tipo: 'kg', casas: 1 },
        { id: 'rendimento_pct', rotulo: 'Rendimento', tipo: 'percentual', casas: 1 },
        { id: 'rendimento_tipo', rotulo: 'Tipo do rendimento', tipo: 'texto' },
        { id: 'valor_bruto', rotulo: 'Valor bruto', tipo: 'centavos' },
        { id: 'receita', rotulo: 'Receita', tipo: 'centavos' },
        { id: 'deducoes', rotulo: 'Deduções', tipo: 'centavos' },
        { id: 'preco_arroba', rotulo: 'R$/@', tipo: 'centavos' },
        { id: 'base_arroba', rotulo: 'Base do R$/@', tipo: 'texto' },
      ],
      totais: [
        { id: 'vendas', rotulo: 'Vendas', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM' },
        { id: 'cabecas', rotulo: 'Cabeças', tipo: 'inteiro', casas: 0, regra: 'SOMA', coluna: 'cabecas' },
        { id: 'valor_bruto', rotulo: 'Valor bruto', tipo: 'centavos', regra: 'SOMA', coluna: 'valor_bruto' },
        { id: 'receita', rotulo: 'Receita', tipo: 'centavos', regra: 'SOMA', coluna: 'receita' },
        { id: 'deducoes', rotulo: 'Deduções', tipo: 'centavos', regra: 'SOMA', coluna: 'deducoes' },
      ],
    },
    {
      id: 'pesagens', numero: 8, titulo: 'Pesagens',
      descricao: 'As pesagens do período, uma por animal e pesagem, com o método e o ganho, os dias e o GMD do intervalo que termina nela (a regra do GMD da ficha).',
      fonte: 'As pesagens vigentes (PESAGENS, WeightService.serie) e o GMD de cada uma pela conta da ficha e do modo curral (WeightService.gmdDaPesagem: só entre pesagens individuais da mesma permanência, o intervalo mínimo, nunca antes do marco zero).',
      filtros: ['P', 'Pr', 'Pa', 'S', 'C', 'An'],
      datado: 'P',
      linha: 'uma pesagem de um animal',
      ordem: 'data, a ordem do dia e o código do animal',
      agrupamento: null,
      colunas: [
        { id: 'data', rotulo: 'Data', tipo: 'data' },
        { id: 'animal', rotulo: 'Animal', tipo: 'texto' },
        { id: 'peso_kg', rotulo: 'Peso (kg)', tipo: 'kg', casas: 1 },
        { id: 'metodo', rotulo: 'Método', tipo: 'texto' },
        { id: 'ganho_kg', rotulo: 'Ganho (kg)', tipo: 'kg', casas: 1 },
        { id: 'dias', rotulo: 'Dias', tipo: 'inteiro', casas: 0 },
        { id: 'gmd', rotulo: 'GMD (kg/dia)', tipo: 'razao', casas: 3 },
      ],
      totais: [
        { id: 'n', rotulo: 'Pesagens', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM' },
        { id: 'animais', rotulo: 'Animais', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM_DISTINTA' },
        { id: 'peso_medio', rotulo: 'Peso médio (kg)', tipo: 'kg', casas: 1, regra: 'MEDIA', coluna: 'peso_kg' },
      ],
    },
    {
      id: 'desempenho', numero: 9, titulo: 'Desempenho por categoria',
      descricao: 'Por categoria, no período: os animais com ganho medido, as cabeças e o peso médio no início e no fim, e o GMD do grupo; e o geral.',
      fonte: 'O desempenho do período (WeightService.ganhosDoPeriodo, a mesma conta dos grupos da tela de pesagens: o ganho de cada intervalo conta na categoria do animal no início dele, com o n mínimo) e a composição no início e no fim (InventoryService.compor, o peso vigente com a validade).',
      filtros: ['P', 'Pr', 'Pa', 'S'],
      datado: 'P',
      linha: 'uma categoria',
      ordem: 'a prioridade da categoria (Sem categoria no fim)',
      agrupamento: { por: 'categoria', rotulo: 'Categoria' },
      colunas: [
        { id: 'categoria', rotulo: 'Categoria', tipo: 'texto' },
        { id: 'n', rotulo: 'Animais com ganho medido', tipo: 'inteiro', casas: 0 },
        { id: 'cabecas_inicio', rotulo: 'Cabeças no início', tipo: 'inteiro', casas: 0 },
        { id: 'peso_inicio', rotulo: 'Peso médio inicial (kg)', tipo: 'kg', casas: 1 },
        { id: 'cabecas_fim', rotulo: 'Cabeças no fim', tipo: 'inteiro', casas: 0 },
        { id: 'peso_fim', rotulo: 'Peso médio final (kg)', tipo: 'kg', casas: 1 },
        { id: 'gmd', rotulo: 'GMD (kg/dia)', tipo: 'razao', casas: 3 },
      ],
      totais: [
        { id: 'n', rotulo: 'Animais com ganho medido (geral)', tipo: 'inteiro', casas: 0, regra: 'FONTE', explicacao: 'animais distintos com ganho medido no período (um animal que mudou de categoria conta uma vez)' },
        { id: 'cabecas_inicio', rotulo: 'Cabeças no início', tipo: 'inteiro', casas: 0, regra: 'SOMA', coluna: 'cabecas_inicio', explicacao: 'o rebanho do recorte no início do período: a posição ao fim da véspera (quem entra no 1º dia é entrada do período), a mesma da taxa de mortalidade' },
        { id: 'peso_inicio', rotulo: 'Peso médio inicial (geral, kg)', tipo: 'kg', casas: 1, regra: 'FONTE', explicacao: 'Σ peso vigente ÷ cabeças com peso no início do período (ao fim da véspera), o rebanho do recorte inteiro' },
        { id: 'cabecas_fim', rotulo: 'Cabeças no fim', tipo: 'inteiro', casas: 0, regra: 'SOMA', coluna: 'cabecas_fim' },
        { id: 'peso_fim', rotulo: 'Peso médio final (geral, kg)', tipo: 'kg', casas: 1, regra: 'FONTE', explicacao: 'Σ peso vigente ÷ cabeças com peso no fim do período, o rebanho do recorte inteiro' },
        { id: 'gmd', rotulo: 'GMD geral (kg/dia)', tipo: 'razao', casas: 3, regra: 'FONTE', explicacao: 'Σ ganho ÷ Σ dias de todos os animais com ganho medido, com o n mínimo' },
      ],
    },
    {
      id: 'desempenho_pasto', numero: 10, titulo: 'Desempenho por pasto',
      descricao: 'Por pasto, no período: os animais com ganho medido enquanto estavam nele, os dias-animal, o ganho atribuído e o GMD; e o geral.',
      fonte: 'O desempenho do período (WeightService.ganhosDoPeriodo, a mesma conta dos pastos da tela de pesagens): o ganho de cada intervalo entre pesagens repartido pelos dias passados em cada pasto, com o n mínimo.',
      filtros: ['P', 'Pr', 'S', 'C'],
      datado: 'P',
      linha: 'um pasto em que algum animal teve ganho medido no período (e os animais sem pasto)',
      ordem: 'a propriedade e o nome do pasto (Sem pasto no fim)',
      agrupamento: { por: 'pasto', rotulo: 'Pasto' },
      colunas: [
        { id: 'propriedade', rotulo: 'Propriedade', tipo: 'texto' },
        { id: 'pasto', rotulo: 'Pasto', tipo: 'texto' },
        { id: 'n', rotulo: 'Animais com ganho medido', tipo: 'inteiro', casas: 0 },
        { id: 'dias', rotulo: 'Dias-animal', tipo: 'inteiro', casas: 0 },
        { id: 'ganho_kg', rotulo: 'Ganho atribuído (kg)', tipo: 'kg', casas: 1 },
        { id: 'gmd', rotulo: 'GMD (kg/dia)', tipo: 'razao', casas: 3 },
      ],
      totais: [
        { id: 'n', rotulo: 'Animais com ganho medido (geral)', tipo: 'inteiro', casas: 0, regra: 'FONTE', explicacao: 'animais distintos com ganho medido no período (um animal que passou por dois pastos conta uma vez)' },
        { id: 'dias', rotulo: 'Dias-animal', tipo: 'inteiro', casas: 0, regra: 'SOMA', coluna: 'dias' },
        { id: 'ganho_kg', rotulo: 'Ganho no período (kg)', tipo: 'kg', casas: 1, regra: 'FONTE', explicacao: 'Σ ganho de todos os intervalos medidos no período, arredondado uma vez (a soma dos pastos, já arredondados, pode diferir no último décimo)' },
        { id: 'gmd', rotulo: 'GMD geral (kg/dia)', tipo: 'razao', casas: 3, regra: 'FONTE', explicacao: 'Σ ganho ÷ Σ dias-animal de todos os pastos, com o n mínimo' },
      ],
    },
    {
      id: 'sanitario', numero: 11, titulo: 'Histórico sanitário',
      descricao: 'Os registros sanitários do período (vacinas, vermífugos, tratamentos e exames), um por animal, com o produto, o lote, a dose, o fim da carência e o custo que coube ao animal.',
      fonte: 'Os registros que valem na aba SANIDADE pelo mesmo item da ficha do animal (HealthService.aplicacoesNoPeriodo: o fim da carência e o custo pelas alocações do evento que valem no fim do período), com o pasto, a propriedade e a categoria do animal no dia da aplicação.',
      filtros: ['P', 'Pr', 'Pa', 'C', 'An'],
      datado: 'P',
      linha: 'um registro sanitário de um animal',
      ordem: 'data, código do animal e a ordem do lançamento',
      agrupamento: null,
      colunas: [
        { id: 'data', rotulo: 'Data', tipo: 'data' },
        { id: 'animal', rotulo: 'Animal', tipo: 'texto' },
        { id: 'procedimento', rotulo: 'Procedimento', tipo: 'texto' },
        { id: 'produto', rotulo: 'Produto', tipo: 'texto' },
        { id: 'lote', rotulo: 'Lote', tipo: 'texto' },
        { id: 'dose', rotulo: 'Dose', tipo: 'razao', casas: 2 },
        { id: 'unidade', rotulo: 'Unidade da dose', tipo: 'texto' },
        { id: 'fim_carencia', rotulo: 'Fim da carência', tipo: 'data' },
        { id: 'custo', rotulo: 'Custo (R$)', tipo: 'centavos' },
      ],
      totais: [
        { id: 'aplicacoes', rotulo: 'Aplicações', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM' },
        { id: 'animais', rotulo: 'Animais', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM_DISTINTA' },
        { id: 'custo', rotulo: 'Custo (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'custo' },
      ],
    },
    {
      id: 'reproducao', numero: 12, titulo: 'Reprodução',
      descricao: 'As fêmeas expostas em cada estação de monta (a escolhida, ou as que começaram no período), uma por linha, com a exposição, o diagnóstico, o parto, as crias, a desmama e o intervalo entre partos; e os indicadores da estação no fim do período.',
      fonte: 'As expostas da estação e os indicadores da 8.3 pela mesma conta da tela Reprodução (ReproductionService.femeasDaEstacao e indicadoresDasEstacoes: o parto atribuído pela janela, a prenhez entre as diagnosticadas quando a cobertura do diagnóstico é baixa, a estação aberta "parcial"), com os fatos até o fim do período.',
      filtros: ['P', 'Pr', 'E'],
      datado: 'P',
      linha: 'uma fêmea exposta numa estação de monta',
      ordem: 'a estação (a que começou primeiro) e a matriz (brinco ou código)',
      agrupamento: null,
      subtotais: { por: 'estacao', rotulo: 'Estação' },
      colunas: [
        { id: 'estacao', rotulo: 'Estação', tipo: 'texto' },
        { id: 'matriz', rotulo: 'Matriz', tipo: 'texto' },
        { id: 'exposicao', rotulo: 'Exposição', tipo: 'data' },
        { id: 'dg', rotulo: 'Diagnóstico', tipo: 'texto' },
        { id: 'data_dg', rotulo: 'Data do diagnóstico', tipo: 'data' },
        { id: 'parto', rotulo: 'Parto', tipo: 'data' },
        { id: 'crias', rotulo: 'Crias nascidas vivas', tipo: 'inteiro', casas: 0 },
        { id: 'desmamados', rotulo: 'Desmamados', tipo: 'inteiro', casas: 0 },
        { id: 'iep_dias', rotulo: 'IEP (dias)', tipo: 'inteiro', casas: 0 },
      ],
      totais: [
        { id: 'expostas', rotulo: 'Expostas', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM' },
        { id: 'cobertura_dg', rotulo: 'Cobertura do diagnóstico (%)', tipo: 'percentual', casas: 1, regra: 'FONTE', por_grupo: true, explicacao: 'diagnosticadas ÷ expostas (sem as que saíram antes do diagnóstico)' },
        { id: 'prenhez', rotulo: 'Taxa de prenhez (%)', tipo: 'percentual', casas: 1, regra: 'FONTE', por_grupo: true, explicacao: 'prenhas ÷ expostas; com a cobertura do diagnóstico abaixo do mínimo, prenhas ÷ diagnosticadas (o aviso diz qual)' },
        { id: 'paricao', rotulo: 'Taxa de parição (%)', tipo: 'percentual', casas: 1, regra: 'FONTE', por_grupo: true, explicacao: 'paridas ÷ expostas (sem as que saíram sem desfecho); parcial com a estação aberta' },
        { id: 'natalidade', rotulo: 'Natalidade (%)', tipo: 'percentual', casas: 1, regra: 'FONTE', por_grupo: true, explicacao: 'nascidos vivos ÷ expostas (sem as que saíram sem desfecho); parcial com a estação aberta' },
        { id: 'perda_gestacional', rotulo: 'Perda gestacional (%)', tipo: 'percentual', casas: 1, regra: 'FONTE', por_grupo: true, explicacao: 'abortos e partos que não vieram ÷ prenhas' },
        { id: 'desmama', rotulo: 'Taxa de desmama (%)', tipo: 'percentual', casas: 1, regra: 'FONTE', por_grupo: true, explicacao: 'desmamados ÷ expostas (sem as que saíram sem desfecho)' },
        { id: 'mortalidade_ate_desmama', rotulo: 'Mortalidade até a desmama (%)', tipo: 'percentual', casas: 1, regra: 'FONTE', por_grupo: true, explicacao: 'crias mortas antes da desmama ÷ crias nascidas vivas registradas' },
        { id: 'iep_dias', rotulo: 'IEP médio (dias)', tipo: 'inteiro', casas: 0, regra: 'FONTE', por_grupo: true, explicacao: 'a média dos intervalos entre partos que terminam num parto da estação, com o n mínimo' },
      ],
    },
    {
      id: 'mortalidade', numero: 13, titulo: 'Mortalidade',
      descricao: 'As mortes do período, uma por linha, com a categoria, a causa, o pasto e o custo acumulado do animal; as mortes por causa e a taxa de mortalidade do período com o numerador e o denominador.',
      fonte: 'As mortes do período no recorte (InventoryService.mortalidade, as mesmas do painel), a causa da baixa (BAIXAS), o custo acumulado da passagem que a morte fechou (Custos.listaAnimais) e a taxa = mortes ÷ (cabeças no início do período + entradas nele).',
      filtros: ['P', 'Pr', 'Pa', 'S', 'C'],
      datado: 'P',
      linha: 'a morte de um animal',
      ordem: 'data e código do animal',
      agrupamento: null,
      subtotais: { por: 'causa', rotulo: 'Causa' },
      colunas: [
        { id: 'data', rotulo: 'Data', tipo: 'data' },
        { id: 'animal', rotulo: 'Animal', tipo: 'texto' },
        { id: 'categoria', rotulo: 'Categoria', tipo: 'texto' },
        { id: 'causa', rotulo: 'Causa', tipo: 'texto' },
        { id: 'pasto', rotulo: 'Pasto', tipo: 'texto' },
        { id: 'custo_acumulado', rotulo: 'Custo acumulado (R$)', tipo: 'centavos' },
      ],
      totais: [
        { id: 'mortes', rotulo: 'Mortes', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM' },
        { id: 'custo_acumulado', rotulo: 'Custo acumulado (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'custo_acumulado' },
        { id: 'expostos', rotulo: 'Cabeças expostas (início + entradas)', tipo: 'inteiro', casas: 0, regra: 'FONTE', por_grupo: true, explicacao: 'o denominador da taxa: as cabeças do recorte no início do período mais as que entraram nele (nascimento, compra, volta, transferência para dentro)' },
        { id: 'taxa', rotulo: 'Taxa de mortalidade (%)', tipo: 'percentual', casas: 2, regra: 'FONTE', por_grupo: true, explicacao: 'mortes ÷ cabeças expostas × 100' },
      ],
    },
    {
      id: 'custos_animal', numero: 14, titulo: 'Custos por animal',
      descricao: 'Cada passagem de animal pela fazenda (a aberta no fim do período e as que se fecharam nele), com a aquisição, o custeio por classe, o custo acumulado, o custo diário, as receitas, as despesas de venda, o resultado, a margem por arroba e o critério de cada alocação; os totais e o custeio do período não alocado.',
      fonte: 'O custo por animal no fim do período (Custos.listaAnimais, a mesma conta da tela Financeiro: custos), pelas alocações do rateio que vale nessa data, e o custeio não alocado do período (Conciliacao.custeioNaoAlocado).',
      filtros: ['P', 'Pr', 'Pa', 'S', 'C'],
      datado: 'P',
      linha: 'a passagem de um animal pela fazenda',
      ordem: 'código do animal e a data de entrada',
      agrupamento: null,
      colunas: [
        { id: 'animal', rotulo: 'Animal', tipo: 'texto' },
        { id: 'categoria', rotulo: 'Categoria', tipo: 'texto' },
        { id: 'pasto', rotulo: 'Pasto', tipo: 'texto' },
        { id: 'situacao', rotulo: 'Situação', tipo: 'texto' },
        { id: 'entrada', rotulo: 'Entrada', tipo: 'data' },
        { id: 'saida', rotulo: 'Saída', tipo: 'data' },
        { id: 'dias', rotulo: 'Dias no rebanho', tipo: 'inteiro', casas: 0 },
        { id: 'aquisicao', rotulo: 'Aquisição (R$)', tipo: 'centavos' },
        { id: 'origem_aquisicao', rotulo: 'Origem da aquisição', tipo: 'texto' },
        { id: 'sanitario', rotulo: 'Sanitário (R$)', tipo: 'centavos' },
        { id: 'alimentacao', rotulo: 'Alimentação (R$)', tipo: 'centavos' },
        { id: 'adicionais', rotulo: 'Adicionais (R$)', tipo: 'centavos' },
        { id: 'custeio', rotulo: 'Custeio (R$)', tipo: 'centavos' },
        { id: 'custo_acumulado', rotulo: 'Custo acumulado (R$)', tipo: 'centavos' },
        { id: 'custo_diario', rotulo: 'Custo diário (R$)', tipo: 'centavos' },
        { id: 'receitas', rotulo: 'Receitas (R$)', tipo: 'centavos' },
        { id: 'despesas_venda', rotulo: 'Despesas de venda (R$)', tipo: 'centavos' },
        { id: 'resultado', rotulo: 'Resultado (R$)', tipo: 'centavos' },
        { id: 'margem_arroba', rotulo: 'Margem por arroba (R$)', tipo: 'centavos' },
        { id: 'criterios', rotulo: 'Critério de cada alocação', tipo: 'texto' },
      ],
      totais: [
        { id: 'animais', rotulo: 'Passagens', tipo: 'inteiro', casas: 0, regra: 'CONTAGEM' },
        { id: 'aquisicao', rotulo: 'Aquisição (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'aquisicao' },
        { id: 'sanitario', rotulo: 'Sanitário (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'sanitario' },
        { id: 'alimentacao', rotulo: 'Alimentação (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'alimentacao' },
        { id: 'adicionais', rotulo: 'Adicionais (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'adicionais' },
        { id: 'custeio', rotulo: 'Custeio (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'custeio' },
        { id: 'custo_acumulado', rotulo: 'Custo acumulado (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'custo_acumulado' },
        { id: 'receitas', rotulo: 'Receitas (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'receitas' },
        { id: 'despesas_venda', rotulo: 'Despesas de venda (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'despesas_venda' },
        { id: 'resultado', rotulo: 'Resultado (R$)', tipo: 'centavos', casas: 0, regra: 'FONTE', explicacao: 'a soma do resultado de quem saiu com custo de aquisição conhecido; sem nenhum, vazio (o resultado é um indicador)' },
        { id: 'custeio_nao_alocado', rotulo: 'Custeio não alocado do período (R$)', tipo: 'centavos', casas: 0, regra: 'FONTE', explicacao: 'o custeio com competência no período que o rateio que vale no fim dele não alocou a nenhum animal (com a parte alocada a um dia fora da passagem); da fazenda inteira' },
      ],
    },
    {
      id: 'custos_pasto', numero: 15, titulo: 'Custos por pasto',
      descricao: 'Por pasto e conta, o custeio do período lançado no pasto, o alocado e o não alocado aos animais, o R$/ha e o R$/animal-dia; os totais por posse (próprio e arrendado) e o geral.',
      fonte: 'O custo por pasto (Custos.listaPastos, a mesma conta da tela Financeiro: custos por pasto): a competência no período dos lançamentos de custeio com o pasto, o alocado pelo rateio que vale no fim do período, os animais-dia ([entrada, saída)) e a área do cadastro.',
      filtros: ['P', 'Pr'],
      datado: 'P',
      linha: 'uma conta de um pasto (o pasto sem custo no período tem uma linha só)',
      ordem: 'a posse (próprio antes do arrendado), o nome do pasto e a ordem da conta',
      agrupamento: null,
      subtotais: { por: 'posse', rotulo: 'Posse' },
      colunas: [
        { id: 'pasto', rotulo: 'Pasto', tipo: 'texto' },
        { id: 'posse', rotulo: 'Posse', tipo: 'texto' },
        { id: 'conta', rotulo: 'Conta', tipo: 'texto' },
        { id: 'valor', rotulo: 'Valor (R$)', tipo: 'centavos' },
        { id: 'alocado', rotulo: 'Alocado (R$)', tipo: 'centavos' },
        { id: 'nao_alocado', rotulo: 'Não alocado (R$)', tipo: 'centavos' },
        { id: 'area_ha', rotulo: 'Área (ha)', tipo: 'razao', casas: 2 },
        { id: 'animais_dia', rotulo: 'Animais-dia', tipo: 'inteiro', casas: 0 },
        { id: 'custo_ha', rotulo: 'R$/ha', tipo: 'centavos' },
        { id: 'custo_animal_dia', rotulo: 'R$/animal-dia', tipo: 'centavos' },
      ],
      totais: [
        { id: 'valor', rotulo: 'Valor (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'valor' },
        { id: 'alocado', rotulo: 'Alocado (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'alocado' },
        { id: 'nao_alocado', rotulo: 'Não alocado (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'nao_alocado' },
        { id: 'area_ha', rotulo: 'Área (ha)', tipo: 'razao', casas: 2, regra: 'FONTE', por_grupo: true, explicacao: 'a soma das áreas dos pastos com área no cadastro (cada pasto uma vez)' },
        { id: 'animais_dia', rotulo: 'Animais-dia', tipo: 'inteiro', casas: 0, regra: 'FONTE', por_grupo: true, explicacao: 'a soma dos animais-dia dos pastos (cada pasto uma vez)' },
        { id: 'custo_ha', rotulo: 'R$/ha', tipo: 'centavos', casas: 0, regra: 'FONTE', por_grupo: true, explicacao: 'o custo dos pastos com área ÷ a soma das áreas deles (o pasto sem área fica fora)' },
        { id: 'custo_animal_dia', rotulo: 'R$/animal-dia', tipo: 'centavos', casas: 0, regra: 'FONTE', por_grupo: true, explicacao: 'o custo ÷ os animais-dia dos pastos' },
      ],
    },
    {
      id: 'fluxo_financeiro', numero: 16, titulo: 'Fluxo financeiro',
      descricao: 'Mês a mês no período, o recebido e o pago, o que ficou a receber e a pagar, os vencidos em aberto, o líquido, o acumulado e o saldo de caixa no fim do mês (só com o saldo inicial informado).',
      fonte: 'O fluxo de caixa no fim do período (Caixa.fluxo por mês, a mesma conta da tela Financeiro: caixa): as parcelas pagas até o fim (pelo valor pago, na data do pagamento) e as em aberto nele (pelo vencimento), a partir do saldo inicial informado.',
      filtros: ['P', 'Pr'],
      datado: 'P',
      linha: 'um mês do período',
      ordem: 'o mês',
      agrupamento: { por: 'mes', rotulo: 'Mês' },
      colunas: [
        { id: 'mes', rotulo: 'Mês', tipo: 'texto' },
        { id: 'recebido', rotulo: 'Recebido (R$)', tipo: 'centavos' },
        { id: 'pago', rotulo: 'Pago (R$)', tipo: 'centavos' },
        { id: 'a_receber', rotulo: 'A receber (R$)', tipo: 'centavos' },
        { id: 'a_pagar', rotulo: 'A pagar (R$)', tipo: 'centavos' },
        { id: 'vencido_receber', rotulo: 'Vencido a receber (R$)', tipo: 'centavos' },
        { id: 'vencido_pagar', rotulo: 'Vencido a pagar (R$)', tipo: 'centavos' },
        { id: 'liquido', rotulo: 'Líquido (R$)', tipo: 'centavos' },
        { id: 'acumulado', rotulo: 'Acumulado (R$)', tipo: 'centavos' },
        { id: 'saldo', rotulo: 'Saldo no fim do mês (R$)', tipo: 'centavos' },
      ],
      totais: [
        { id: 'recebido', rotulo: 'Recebido (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'recebido' },
        { id: 'pago', rotulo: 'Pago (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'pago' },
        { id: 'a_receber', rotulo: 'A receber (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'a_receber' },
        { id: 'a_pagar', rotulo: 'A pagar (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'a_pagar' },
        { id: 'vencido_receber', rotulo: 'Vencido a receber (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'vencido_receber' },
        { id: 'vencido_pagar', rotulo: 'Vencido a pagar (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'vencido_pagar' },
        { id: 'liquido', rotulo: 'Líquido do período (R$)', tipo: 'centavos', casas: 0, regra: 'SOMA', coluna: 'liquido' },
        { id: 'saldo', rotulo: 'Saldo de caixa no fim do período (R$)', tipo: 'centavos', casas: 0, regra: 'FONTE', explicacao: 'o saldo inicial informado mais o recebido e menos o pago até o fim do período; vazio sem o saldo inicial (e com a propriedade no filtro: o caixa é da fazenda inteira)' },
      ],
    },
    {
      id: 'patrimonio', numero: 17, titulo: 'Patrimônio pecuário',
      descricao: 'O rebanho no fim do dia escolhido por categoria (ou por pasto), com as cabeças, o peso vivo, o valor estimado e a cobertura dele, o custo de aquisição e o negociado nos últimos 12 meses; e o total com a cobertura.',
      fonte: 'A valoração do patrimônio em D (Patrimonio.grupos, a mesma da tela Financeiro: patrimônio): o preço vigente em D pela ordem da seção 7 (valor manual, categoria, geral), o peso vigente, o custo de aquisição pelo rateio que vale em D e as vendas do período até D.',
      filtros: ['D', 'Pr', 'Pa', 'S', 'C', 'G'],
      datado: 'D',
      linha: 'uma categoria (ou um pasto, no agrupamento por pasto) do rebanho no fim do dia',
      ordem: 'a prioridade da categoria (ou o nome do pasto); Sem categoria e Sem pasto no fim',
      agrupamento: { por: 'grupo', rotulo: 'Categoria ou pasto' },
      colunas: [
        { id: 'grupo', rotulo: 'Categoria ou pasto', tipo: 'texto' },
        { id: 'cabecas', rotulo: 'Cabeças', tipo: 'inteiro', casas: 0 },
        { id: 'peso_kg', rotulo: 'Peso vivo (kg)', tipo: 'kg', casas: 1 },
        { id: 'estimado', rotulo: 'Valor estimado (R$)', tipo: 'centavos' },
        { id: 'cobertura_pct', rotulo: 'Cobertura (%)', tipo: 'percentual', casas: 1 },
        { id: 'custo', rotulo: 'Custo de aquisição (R$)', tipo: 'centavos' },
        { id: 'negociado', rotulo: 'Negociado (R$)', tipo: 'centavos' },
      ],
      totais: [
        { id: 'cabecas', rotulo: 'Cabeças', tipo: 'inteiro', casas: 0, regra: 'SOMA', coluna: 'cabecas' },
        { id: 'peso_kg', rotulo: 'Peso vivo (kg)', tipo: 'kg', casas: 1, regra: 'FONTE', explicacao: 'Σ peso vigente das cabeças com peso, arredondado uma vez' },
        { id: 'estimado', rotulo: 'Valor estimado (R$)', tipo: 'centavos', casas: 0, regra: 'FONTE', explicacao: 'Σ valor das cabeças valoradas (a cobertura diz quantas); com cabeças e nenhuma valorada, vazio' },
        { id: 'cobertura_pct', rotulo: 'Cobertura (%)', tipo: 'percentual', casas: 1, regra: 'FONTE', explicacao: 'cabeças valoradas ÷ cabeças' },
        { id: 'custo', rotulo: 'Custo de aquisição (R$)', tipo: 'centavos', casas: 0, regra: 'FONTE', explicacao: 'Σ custo de aquisição das cabeças com custo conhecido (o nascido na fazenda custa zero)' },
        { id: 'negociado', rotulo: 'Negociado (R$)', tipo: 'centavos', casas: 0, regra: 'FONTE', explicacao: 'a receita das vendas do período até D no recorte (pelo animal no dia da venda), também a de quem já saiu' },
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
  /** A definição de um filtro pelo código (P, D, Pr, Pa, S, C, An, Pc, E, G), ou null. */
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
   * agrupamento, subtotais, filtros: [definição de cada filtro aceito, na ordem da tela], colunas, totais}], filtros (os dez),
   * tamanho: {padrao, maximo}, motivos}.
   */
  function serializar() {
    return {
      relatorios: listar().map(function (r) {
        return {
          id: r.id, numero: r.numero, titulo: r.titulo, descricao: r.descricao, fonte: r.fonte, linha: r.linha, ordem: r.ordem, datado: r.datado,
          agrupamento: r.agrupamento, subtotais: r.subtotais || null, colunas: r.colunas, totais: r.totais,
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
      r.filtros.forEach(function (c) {
        var fd = filtro(c);
        if (!fd) problemas.push(nome + ': filtro desconhecido ' + c);
        else if (fd.tipo === 'opcoes' && !(fd.opcoes && fd.opcoes.length && fd.opcoes.some(function (o) { return o.rotulo === fd.padrao || o.rotulo.toLowerCase() === fd.padrao; }))) problemas.push(nome + ': o filtro ' + c + ' de opções precisa das opções e do padrão entre elas');
      });
      if (r.datado !== null && r.filtros.indexOf(r.datado) < 0) problemas.push(nome + ': o filtro da data (' + r.datado + ') não está entre os aceitos');
      var colunas = {};
      r.colunas.forEach(function (c) {
        if (colunas[c.id]) problemas.push(nome + ': coluna repetida ' + c.id);
        colunas[c.id] = c;
        if (TIPOS_COLUNA.indexOf(c.tipo) < 0) problemas.push(nome + ': tipo de coluna desconhecido ' + c.tipo + ' em ' + c.id);
        if (['kg', 'percentual', 'razao'].indexOf(c.tipo) >= 0 && typeof c.casas !== 'number') problemas.push(nome + ': a coluna ' + c.id + ' (' + c.tipo + ') precisa das casas');
      });
      var numericas = ['inteiro', 'centavos', 'kg', 'percentual', 'razao'];
      var idsTotais = {};
      r.totais.forEach(function (t) {
        if (idsTotais[t.id]) problemas.push(nome + ': total repetido ' + t.id);
        idsTotais[t.id] = true;
        if (REGRAS_TOTAL.indexOf(t.regra) < 0) problemas.push(nome + ': regra de total desconhecida ' + t.regra);
        if (TIPOS_COLUNA.indexOf(t.tipo) < 0 || numericas.indexOf(t.tipo) < 0) problemas.push(nome + ': o total ' + t.id + ' tem de ser numérico (tipo ' + t.tipo + ')');
        var alvo = t.regra === 'SOMA' || t.regra === 'MEDIA' ? t.coluna : t.regra === 'RAZAO' ? t.numerador : null;
        if (alvo !== null && (!colunas[alvo] || numericas.indexOf(colunas[alvo].tipo) < 0)) problemas.push(nome + ': o total ' + t.id + ' aponta para uma coluna numérica que não existe (' + alvo + ')');
        if (t.regra === 'RAZAO' && !(t.divisor && t.divisor.parametro)) problemas.push(nome + ': o total ' + t.id + ' (razão) precisa do divisor');
        if (t.se && (t.regra !== 'CONTAGEM' || !colunas[t.se.coluna] || t.se.valor === undefined)) problemas.push(nome + ': o total ' + t.id + ' tem a condição `se` numa regra ou coluna que não a aceita');
        if (t.regra === 'FONTE' && !t.explicacao) problemas.push(nome + ': o total ' + t.id + ' (da fonte) precisa da explicação do que é');
        if (r.subtotais && t.regra === 'FONTE' && t.por_grupo !== true) problemas.push(nome + ': o total ' + t.id + ' é da fonte e o relatório tem subtotais sem a fonte dar o número de cada grupo (`por_grupo`)');
        if (t.por_grupo !== undefined && (t.regra !== 'FONTE' || !r.subtotais || t.por_grupo !== true)) problemas.push(nome + ': o total ' + t.id + ' marca `por_grupo` fora de um total da fonte num relatório com subtotais');
      });
      if (r.subtotais && (!colunas[r.subtotais.por] || colunas[r.subtotais.por].tipo !== 'texto' || !r.subtotais.rotulo)) problemas.push(nome + ': os subtotais precisam de uma coluna de texto existente e do rótulo');
    });
    return problemas;
  }

  // ------------------------------------------------------------------ regras dos totais ----
  function arredondar_(v, casas) {
    var f = Math.pow(10, casas || 0);
    var r = Math.round(Number((Math.abs(v) * f).toFixed(6))) / f;
    return v < 0 && r !== 0 ? -r : r;
  }
  function numeros_(linhas, coluna) {
    var out = [];
    linhas.forEach(function (l) { var v = l.valores[coluna]; if (typeof v === 'number') out.push(v); });
    return out;
  }
  /**
   * Um total pela regra do catálogo, sobre as linhas dadas (todas as da consulta, ou as de um grupo do subtotal): {valor, motivo, n}.
   * A regra única de arredondamento é a desta função: a conta inteira e um arredondamento só no fim, nas casas do total (meio para
   * longe do zero). `params`: a configuração (o divisor da razão). FONTE não sai das linhas: a fonte do relatório a dá.
   */
  function calcularTotal(t, linhas, params) {
    var ls = linhas || [];
    if (t.regra === 'CONTAGEM') {
      var n = t.se ? ls.filter(function (l) { return l.valores[t.se.coluna] === t.se.valor; }).length : ls.length;
      return { valor: n, motivo: null, n: n };
    }
    if (t.regra === 'CONTAGEM_DISTINTA') {
      var vistos = {};
      ls.forEach(function (l) { vistos[l.grupo === undefined || l.grupo === null ? '' : String(l.grupo)] = true; });
      var k = Object.keys(vistos).length;
      return { valor: k, motivo: null, n: k };
    }
    if (t.regra === 'SOMA' || t.regra === 'MEDIA' || t.regra === 'RAZAO') {
      var vals = numeros_(ls, t.regra === 'RAZAO' ? t.numerador : t.coluna);
      var soma = vals.reduce(function (a, b) { return a + b; }, 0);
      if (t.regra === 'MEDIA') return vals.length ? { valor: arredondar_(soma / vals.length, t.casas), motivo: null, n: vals.length } : { valor: null, motivo: 'DADOS_INSUFICIENTES', n: 0 };
      if (ls.length && !vals.length) return { valor: null, motivo: 'DADOS_INSUFICIENTES', n: 0 };
      if (t.regra === 'SOMA') return { valor: arredondar_(soma, t.casas), motivo: null, n: vals.length };
      var d = params ? params[t.divisor.parametro] : null;
      if (!(typeof d === 'number' && d > 0)) return { valor: null, motivo: 'SEM_VALOR_DE_REFERENCIA', n: vals.length };
      return { valor: arredondar_(soma / d, t.casas), motivo: null, n: vals.length };
    }
    return null;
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
    calcularTotal: calcularTotal,
  };
})();
