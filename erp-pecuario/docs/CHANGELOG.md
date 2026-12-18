# Registro de alterações

Cada entrada diz o que mudou, por quê e o que foi verificado. "Verificado em Node" significa testes executados neste
repositório; "a verificar na conta do dono" significa que só o roteiro de diagnóstico no ambiente Google pode confirmar.

## 14/11/2026 — Fase 0 aprovada

- O dono aprovou o desenho técnico e autorizou a execução das fases seguintes com autonomia total.
- Resposta à premissa PR-12: não há gado de terceiros nem parceria; às vezes o gado fica em pasto arrendado. O modelo
  ganhou `PASTOS.posse`, `PASTOS.arrendador_id` e a conta "Arrendamento de pasto" (DV-20).
- O desenho-base passou a ser versionado em `docs/fase-0/00-desenho-base.md`, com as decisões posteriores à revisão
  (seção 16) e as decisões de execução autônoma para os itens do spike (seção 17).

## 14/11/2026 — Início da Fase 1 (Fundação)

- Decisões tomadas sem o spike na conta do dono (detalhe na seção 17 do desenho-base): três primitivas de E/S atrás de uma
  porta única, com escolha automática pelo corpus de tipos no `setup()`; gráficos em SVG próprio, sem CDN; rascunho em
  `localStorage` com alternativa no servidor.

## 14/11/2026 — Fase 1, etapa PERSISTÊNCIA (E1.3 e E1.4)

- `Database`: porta de E/S com as três primitivas (`SHEETS_TYPED`, `SHEETS_RAW`, `SPREADSHEET_APP`), codec único por
  tipo de coluna com relato de células coercidas, corpus de ida e volta com escolha automática da primitiva
  (`escolherPrimitiva`) e as portas reais Lock, Clock, IdGen, Hash e Props.
- `Repository`: predicado de vigência numa função só, vigentes por regra de aba, leitura memoizada das abas
  declaradas, índices em memória, contadores e plano de escrita; acesso cru só pela fachada de leitura crua.
- `UnitOfWork`: comando em três fases com commit numa célula, idempotência por OPERACOES, recuperação reentrante e
  `recoverAll`, leitura otimista validada, estado da operação, exceção tratada durante a gravação, ERROS_LOG fora do
  journal, modo SIMULAR e recusa de comandos de negócio com importação em curso.
- `AuditService` (parte 1): linhas de AUDITORIA como registro de refazer e trilha só de operações confirmadas.
- Verificado em Node: todas as quedas de 06, seções 5.1 e 5.2 (morte antes de cada escrita, nas três primitivas, com
  subconjuntos de escritas pendentes), reentrância da recuperação, intercalações de 06, seção 7, e a tabela de
  idempotência de 06, seção 8. A verificar na conta do dono: corpus, atomicidade e lock reais (SP-01, SP-03).

## 14/11/2026 — Fase 1, ataque à persistência

- `tests/unitofwork.adversarial.test.js`: morte depois de cada escrita (de serviço e de porta) com todas as combinações
  relevantes de escritas pendentes, recuperação morta e repetida, intercalações em cada ponto de troca, dois bancos,
  exceção tratável e resposta perdida em cada escrita, estado da operação com a original viva ou morta, banco
  restaurado no meio de uma operação, corpus e células hostis nas três primitivas.
- Defeitos corrigidos: operação terminada sem `finished_at` ou FALHOU sem `erro` (ordem das escritas); mensagem
  "nada foi alterado" com a operação já confirmada; estado da operação que perdia a trilha de ERROS_LOG; leitura que
  servia estado parcial com órfã sem marcador; texto de AUDITORIA de número ≥ 1e21 que travava a recuperação para
  sempre; leitura de célula hostil (dinheiro enorme, data fora do calendário) que derrubava a aba inteira ou passava
  como "coercida"; dinheiro acima de 15 dígitos aceito sem voltar exato.

## 14/11/2026 — Fase 1, motor de eventos (E1.6)

- `EventCatalog`: os 21 tipos com fase; definições completas de ENTRADA_INICIAL, OUTRA_ENTRADA, AJUSTE_INVENTARIO
  (correção de cadastro, identificação incorreta, correção de localização) e ESTORNO; módulos por fase; serialização
  para o cliente; validação de campos pelo catálogo.
- `Timeline`: ordem canônica com o substituto na posição do original; validador único (evento novo, retroativo,
  estorno, substituição, integridade); fatos independentes; marco zero; projetor de ANIMAIS, IDENTIFICACOES.data_fim e
  FINANCEIRO (porta `ctx.projecoes`); `conferir` (projeção × reconstrução); inventário e pasto em data.
- `EventService`: registrar, corrigir (mesmos `animal_id`), estornar, simular, listar, obter; unicidade de brinco com
  normalização e a exceção do brinco corrigido; genealogia (sexo, datas, ciclo, RN-012); avisos com aceite e política;
  guarda de duplicidade; valor de abertura sem parcela com rateio e alocações; classificação e cobertura de categorias.
- Verificado em Node: exemplos (i) a (v) de 04, seção 5.2; CT-09, CT-10 e CT-18 da Fase 1; projeção = reconstrução
  depois de cada comando de todos os testes; o comando real entrou na varredura de quedas (três primitivas), que
  achou e fez corrigir dois defeitos do projetor (linha órfã da fase A virando EXTERNO; linha filha sem o evento).

## 14/11/2026 — Fase 1, operação do sistema (E1.10 e E1.11, backend)

- `FileService`: porta de arquivos sobre o Drive v3 (pastas `ERP Pecuário`, `Backups`, `Exportações`, `Anexos` e
  `Testes` reencontradas ou recriadas; planilha nova, cópia, lixeira, listagem filtrada e paginada; bytes por
  `alt=media`; texto em UTF-8/Latin-1/Windows-1252; sonda do escopo `drive.file`) e os comandos `anexo.adicionar`,
  `anexo.remover`, `anexo.obter` (data URL) e a promoção de anexo temporário.
- `Maintenance`: `setup()` idempotente com os 11 passos de 06, seção 4 (backup cru antes; forma de gravação escolhida
  pelo corpus numa planilha temporária; sementes por chave natural; SCHEMA_META; gatilhos; proteção de aviso;
  integridade); backup sob demanda e diário (banco parado: lock e recuperação antes da cópia); retenção 30 diários +
  12 mensais; restauração por comando com `recoverAll`; rotina diária (backup → exportações → anexos temporários e
  órfãos) e verificação semanal.
- `AuditService` (parte 2): verificação de integridade com 20 checagens, severidade e reparo oferecido (reconstruir,
  auditado); `auditoria.listar` paginado.
- `ImportService`: importação de ANIMAIS (criar com o original guardado e o hash; CSV e linhas coladas; mapeamento com
  confiança e padrões explícitos; validação em blocos com duplicidades no arquivo e na base e genealogia em duas
  passadas; pré-visualização; confirmação TOTAL ou PARCIAL_APROVADO registrada; lotes de chave determinística com
  ENTRADA_INICIAL pelas regras do formulário; conclusão com backup antes; desfazer; relatório final).
- `EventService`: `planejarEntradaImportada` (o mesmo planejamento da ENTRADA_INICIAL dentro do lote de importação,
  aceitando como mãe ou pai os animais ainda pendentes de lotes anteriores).
- Verificado em Node: CT-11 (setup repetido, desativação preservada, esquema da fase seguinte), escolha da primitiva
  com falha simulada, CT-12 nas partes da Fase 1 (erros, duplicatas, TOTAL recusado, PARCIAL aprovado, queda após o
  lote 1, recusa de outros lançamentos, retomar, concluir, desfazer), queda em cada fronteira do lote e da conclusão,
  ensaio completo de restauração, cada checagem de integridade disparada por adulteração à mão. A verificar na conta do
  dono: sonda real do Drive (SP-02), corpus real (SP-01), gatilhos reais (SP-09).

## 14/11/2026 — Fase 1, etapa API E PONTOS DE ENTRADA (E1.5 e parte da E1.12)

- `Api`: guarda de dono (com `ALLOW_EMPTY_ACTIVE_USER` e o reconhecimento de gatilho por `triggerUid`), roteador das 51
  rotas canônicas (as de fase futura respondem `NOT_FOUND` dizendo a fase), contexto por ambiente (produção, TESTE ou DEMO,
  nunca por ID vindo do cliente) com o fuso da planilha-banco, envelope copiado por JSON, carga inicial condicional pela
  versão dos dados, estado da operação, rascunho nas propriedades do usuário (SP-06) e includes por lista branca.
- `Code`: as oito funções públicas, cada uma começando pela guarda de dono.
- `TestRunner`: `runAcceptanceTests` (base de teste temporária pela Drive API, cenários da Fase 1 pela Api, retomável,
  relatório em JSON, isolamento da base real conferido), base de demonstração (304 ativos só por comandos, `TEST_PLAN =
  DEMO`), `runDiagnostics` (itens do spike, sem dado sensível) e a página de concorrência (CT-10, passo 6).
- `Maintenance`: setup e contexto por ambiente; a forma de gravação de um banco de teste fica em `IO_PRIMITIVE:<banco>`.
  `Database`: funções de diagnóstico (coerção Geral no formato do fixture, atomicidade do `batchUpdate`, fuso do V8).
- Verificado em Node: `tests/api.test.js`, `tests/acceptance.test.js` (os mesmos cenários do nível 2) e o teste estático
  ampliado. A verificar na conta do dono: `runDiagnostics`, `runAcceptanceTests` e a página de concorrência.

## 15/11/2026 — Fase 1, etapa INTERFACE — TELAS (E1.9 parte 2, E1.8 e E1.10 na tela)

- Telas: Visão geral (`dashboard.obter` e `alerta.listar`, com "dados de dd/mm hh:mm"), Rebanho (10 colunas da §5,
  busca, filtros, ordenação, paginação, seleção múltipla, CSV; "Como entrou?"; ficha A a J com linha do tempo, árvore
  genealógica, edição num formulário só e fotos/documentos), Pastos (lista, cadastro com posse e arrendador, painel),
  Eventos (histórico, detalhe, estorno e correção com simulação), Configurações (parâmetros, listas, categorias com
  cobertura, propriedades, parceiros, sistema e auditoria) e o assistente de importação de 5 telas.
- Servidor: rotas extras `importacao.modelo` e `sistema.diagnostico`; `Config.listar` traz os códigos de aviso.
- Componentes: correção de evento no `Registro`, `Cadastro` (envio com aceite de avisos), `Exportar` (CSV com
  saneamento), abas e indicadores; rota literal vale antes de rota com parâmetro; "+ Novo" parceiro pede o tipo.
- Verificado em Node (`npm test`) e em navegador com o backend do harness (`npm run ui:check`). A abertura dos
  arquivos baixados dentro do quadro do HtmlService no celular é item do spike (SP-07), a verificar na conta do dono.

## 15/11/2026 — Fase 1, REVISÃO ADVERSARIAL

- Jornada de ponta a ponta só pela `api()` (`tests/jornada.fase1.test.js`) e regras RN da Fase 1 sem teste próprio
  (`tests/regras.fase1.test.js`, com o mapa RN → teste).
- Backups: passam a levar `erp_ambiente`; a lista, a retenção, o último backup e o alerta BACKUP_ATRASADO enxergam os
  backups dos bancos anteriores do mesmo ambiente (antes, depois de uma restauração a lista ficava vazia e o alerta
  acendia); restaurar exige o motivo (a tela já exigia) e recusa backup de outra base (teste ou demonstração).
- Integridade: toda verificação completa atualiza `INTEGRIDADE:<banco>` (antes, só a semanal: depois de um reparo o
  alerta INTEGRIDADE_COM_ERRO ficava até uma semana aceso).
- Importação: progenitor sem brinco (animal de referência, ex.: touro de sêmen) é achado pelo nome ou pelo código
  interno, como pede a saída "cadastrar como animal de referência" do RN-094.
- Categorias: idade máxima < 1 mês e prioridade negativa são recusadas no servidor, como na tela. Formulários de pasto,
  propriedade e categoria recusam 0 onde o servidor exige "maior que 0" (`min_exclusivo`).
- Falhas tratadas que eram silenciosas (pastas do Drive ilegíveis, conferência de posições) vão para o log.

## 15/11/2026 — Fase 1, DOCUMENTAÇÃO DE ENTREGA (E1.12 e §20)

- `README.md` do projeto (o que é, estado, testes, implantação em resumo), `docs/GUIA_DE_IMPLANTACAO.md` (projeto Apps
  Script, envio por `npm run gas:push` ou cópia manual, os 31 arquivos um a um com conteúdo, dependências e onde
  inserir, `setup`, `runDiagnostics` com o que fazer em cada resultado, contingência do escopo do Drive, escolha
  automática da forma de gravação, `runAcceptanceTests` e página de concorrência, URL `/dev` e `/exec`, marco zero e
  importação, backup e restauração, o que nunca fazer na planilha) e `docs/RELATORIO_FASE1.md` (entregas E1.0 a E1.12
  com estado pela regra de honestidade, contagens reais dos testes, pendências na conta do dono, decisões, limitações).
- Checklist do plano (`10-plano-de-implementacao.md`, seção 8): E1.1 a E1.12 marcadas; E1.0 fica aberta até o dono
  rodar o diagnóstico. A Fase 1 não está fechada: diagnóstico e aceitação na conta do dono estão pendentes.
- `TestRunner`: dois textos do diagnóstico corrigidos — SP-05 não manda mais "rodar com linhas maiores" (a função do
  editor mede sempre 10 mil linhas) e SP-03 não atribui à página de concorrência a medida da liberação do lock na morte
  da execução.
- Verificado em Node: `npm test` (327 testes, 327 aprovados, 0 falhas) e `npm run ui:check` (29 testes de navegador,
  29 aprovados, 0 falhas). A verificar na conta do dono: tudo o que está na seção 3 do relatório.

## 15/11/2026 — Fase 2, etapa MOVIMENTOS E SAÍDAS (E2.1, E2.2 e E2.5)

- `EventCatalog.FASE_ATUAL = 2`. Entram no motor NASCIMENTO, TRANSFERENCIA, MORTE e DESCARTE, com campos, validação,
  efeitos, estorno, correção e testes. COMPRA, VENDA, IDENTIFICACAO, MARCACAO e os subtipos RECLASSIFICACAO e
  DIVERGENCIA_CONTAGEM continuam sem campos e, por isso, inativos (subtipo passou a exigir `campos_animal` para valer:
  antes bastava a fase, e o FASE_ATUAL = 2 teria ligado dois subtipos sem campos).
- NASCIMENTO: parto simples, gemelar e natimorto (crias como grupo repetível), peso ao nascer em PESAGENS, cria sem
  brinco, pai opcional (touro do rebanho ou externo), REPRODUCAO PARTO sempre, pasto da mãe no dia por padrão, raça da
  mãe por padrão; avisos IDADE_REPRODUTIVA e INTERVALO_PARTO_CURTO uma vez por parto; parto antes do marco zero como
  registro histórico (efeito 0, cria HISTORICO). Novo `ReproductionService` (partos, número de partos, histórico, bloco G).
- TRANSFERENCIA coletiva, tudo ou nada, com origem conferida pela linha do tempo na data, destino ativo e diferente,
  aviso de lotação e GTA opcional no payload. MORTE e DESCARTE com BAIXAS (causa e diagnóstico; motivo e destino),
  origem da saída tirada da linha do tempo (`Timeline.pastoAntesDaSaida`), MORTO terminal.
- `inventario.elegiveis` deixa de ser rota de fase futura: posição na data pela linha do tempo, usada pelo "Todos do
  pasto" do seletor quando a data do lançamento não é hoje.
- Ficha: bloco D com o evento que abriu e fechou cada período e os dias em cada pasto; bloco G com a parte de partos.
- Telas: formulários, revisão, resultado, correção e detalhe dos quatro tipos; atalhos "Registrar parto" e "Descartar".
- Base de demonstração: transferências no lugar das correções de localização, 12 partos, 1 morte e 1 descarte (314 ativos).
- Verificado em Node (`npm test`) e no navegador com o backend real (`npm run ui:check`); nada validado na conta do dono.

## 15/11/2026 — Fase 2, etapa FINANCEIRO DO EVENTO E COMPRA (E2.3)

- `FinancialService` (novo, puro): lançamento completo no plano do evento (FINANCEIRO, PARCELAS, RATEIOS e
  ALOCACOES_FINANCEIRAS), parcelas que somam o valor (valor vazio = divisão igual do que falta), rateio pelo maior resto
  com os critérios do dicionário (DIRETO com um animal), a conta da negociação por modalidade × base de peso
  (conferência com tolerância, arrobas, rendimento apurado, critério e bases), a conferência das 20 invariantes de 03b,
  seção 14 (exportada para a etapa de integridade), os totais a pagar e a receber e o bloco H da ficha.
- COMPRA no motor (`EventCatalog`, `EventService`): fornecedor, finalidade, modalidade, base de peso, rendimento, preço,
  peso do lote, valor da nota, critério (só no lote), pasto do lote; grade de animais novos (brinco da fazenda e do
  vendedor, sexo, raça, nascimento ou idade, peso, carcaça, valor individual, peso no rateio manual) ou que voltam ao
  rebanho; parcelas do valor dos animais e frete e outros custos, um lançamento por item com parceiro e vencimento
  próprios, todos 100% rateados; COMPRAS, PESAGENS (COMPRA), IDENTIFICACOES (BRINCO e BRINCO_ORIGEM); custo de
  aquisição só pelas alocações. Estorno com CONFLICT se um animal comprado tem evento posterior; correção com os mesmos
  animal_id; lançamentos do original cancelados pela vigência (parcelas não regravadas, desenho-base 16.11).
- MORTE e DESCARTE: custos associados (conta de custeio escolhida) e receita simples (outras receitas operacionais), com
  um título e rateio por cabeça, estorno e correção.
- Parceiros: inativo é recusado como contraparte nova de evento (aceito na correção do evento que já o usava).
  Plano de contas no bootstrap; `ref:PLANO_CONTAS` com `naturezas` no catálogo. Visão geral com os títulos a pagar e a
  receber. `AuditService` (BASE_RATEIO): DIRETO confere a base pelo valor do lançamento.
- Telas: formulário da compra (grade, parcelas, frete), revisão pelo servidor com a negociação e o valor por animal,
  correção e detalhe da compra (negociação, lançamentos, títulos e rateio), custo e receita na morte e no descarte,
  aba Financeiro da ficha (custo de aquisição e lançamentos do animal).
- Base de demonstração: as 8 entradas ao longo dos três anos passam a ser compras (valor por animal, frete e duas
  parcelas). Correção de compra entra como modelo na varredura de quedas (`tests/unitofwork.adversarial.test.js`).
- Verificado em Node (`npm test`: 379 testes, 379 aprovados) e no navegador com o backend real (`npm run ui:check`: 40
  testes, 40 aprovados): CT-03 completo, CT-13 na parte da compra, o exemplo de 03b, seção 15.1, linha a linha, as
  invariantes de 03b, seção 14, depois de cada comando de todos os testes do motor. A varredura de quedas com a correção
  de compra levou o `npm test` a cerca de 3 minutos. Nada validado na conta do dono.

## 15/11/2026 — Fase 2, etapa VENDA (E2.4)

- VENDA no motor (`EventCatalog`, `EventService`), com o financeiro do próprio evento (P11): comprador, finalidade,
  pasto de onde o lote sai (opcional, conferido animal a animal), modalidade × base de peso (cabeça, kg vivo, arroba de
  peso vivo com rendimento negociado ou estimado — padrão `rendimento_carcaca_padrao_pct` —, arroba de carcaça pelo
  romaneio de cada animal ou só pelo total, lote fechado), valor bruto da nota (a conta pelo preço é conferência),
  desconto comercial, parcelas do recebimento e deduções (frete, comissão, taxas e retenções; uma despesa de venda por
  item, na conta do tipo, com parceiro e título próprios; a retida pelo comprador nasce com `retida_pelo_comprador` = S e
  vence num recebimento da venda, para o encontro de contas da Fase 4). Receita e deduções 100% rateadas pelo mesmo
  critério; sem o peso de cada animal, a última pesagem escalada para o lote (estimada, registrada no rateio) ou por
  cabeça, com aviso. Saída (−1) com a origem pela linha do tempo, VENDIDO com o histórico preservado, PESAGENS (VENDA) só
  com peso vivo individual, carcaça nunca vira pesagem, VENDAS com os totais, `payload_json.deducoes` com o tipo.
- Carência (RN-072): `HealthService` (novo, puro) calcula o fim da carência das aplicações de SANIDADE; a venda avisa por
  animal (CARENCIA_ATIVA) e, na finalidade ABATE, segue a política (padrão: bloqueia); nas demais é sempre aviso.
- Estorno e correção da venda: o animal volta à posição certa da linha do tempo; recompra posterior, correção de data para
  depois dela ou tirar da venda um animal recomprado → CONFLICT com o evento; lançamentos cancelados pela vigência.
  A origem de saída que o servidor tira da linha do tempo não vira erro próprio (o problema mostrado é o registro que a
  quebrou). `FinancialService`: contas das deduções, totais da venda, negociação com romaneio total, bruto como conferência
  e base estimada; invariantes 15 e 16 da venda completas (por conta, valor do evento, quantidade).
- Aceitação de nível 2: o CT-09 roda inteiro (venda de animal vendido, transferência de animal morto, compra de animal
  vendido antes e depois da saída). Varredura de quedas com a venda do CT-04 como modelo (9 abas). Base de demonstração:
  venda de 6 garrotes por kg vivo, com comissão, ao comprador `seed:comprador` (308 ativos).
- Telas: formulário da venda (atalho "Vender" da ficha), revisão pelo servidor com bruto, deduções, resultado da negociação,
  depósito esperado, preços médios e arrobas sempre com a base; correção pelo detalhe (os animais baixados são carregados
  antes; os do original não aparecem como inelegíveis); detalhe com a seção "Venda"; a diferença da correção ignora campo
  oculto e formata o dinheiro.
- Verificado em Node (`npm test`: 399 testes, 399 aprovados) e no navegador com o backend real (`npm run ui:check`: 43
  testes, 43 aprovados): CT-04 e CT-14 com os números de 09, os exemplos de 07, seção 4.3, e os exemplos 4 e 5 de 03b,
  seção 4.4, o resultado por animal do caso de 07, seção 2.2, e as invariantes de 03b, seção 14, depois de cada comando.
  A varredura de quedas com a venda levou o `npm test` a cerca de 4,6 minutos neste ambiente. Nada validado na conta do
  dono.

## 15/11/2026 — Fase 2, etapa IDENTIFICAÇÃO, MARCAÇÃO, AJUSTES E ESTORNO GERAL (E2.6 e E2.7, backend)

- IDENTIFICACAO no motor (`EventCatalog`, `EventService`, `Timeline`): primeira identificação, troca (com motivo) e
  retirada (com motivo), coletivas, de brinco, chip, SISBOV, tatuagem ou outra (o brinco do vendedor só sai). Fato
  independente (o dia da saída conta). Cada animal ganha uma linha de IDENTIFICACOES; a projeção fecha o código anterior em
  `data_fim`; a linha da retirada guarda o código tirado e o motivo e fecha a si mesma. A ordem das identificações é
  conferida por tipo (`Timeline.validarIdentificacoes`): primeira só sem código em uso, troca e retirada só com. O bloqueio
  de reuso de brinco aposentado (RN-004), que já existia, ficou alcançável e testado, com a exceção do brinco lançado
  errado (desenho-base 16.2) e a troca de números entre dois animais no mesmo lançamento (recusada com o reuso desligado).
- MARCACAO: marcar e desmarcar "para descarte" (motivo no payload) e "não localizado"; não mexe no inventário; marcar o
  marcado e desmarcar o desmarcado são recusados (`Timeline.validarMarcacoes`); alerta NAO_LOCALIZADO em `alerta.listar`.
- AJUSTE_INVENTARIO: RECLASSIFICACAO (categoria manual ativa e do sexo do animal, ou volta à automática; AJUSTES com o
  valor que valia antes) — a regra CATEGORIA_EM_USO de `categoria.salvar` ficou testável e testada — e DIVERGENCIA_CONTAGEM
  (baixa com BAIXAS, sem AJUSTES; BAIXADO_AJUSTE fora do inventário e dos elegíveis, mas dono do brinco; reaparecimento =
  estorno; reentrada por outra entrada ou compra).
- Estorno e correção de qualquer evento (E2.7): o mecanismo é o mesmo para todos os tipos e subtipos ativos, provado por um
  caso de cada; estorno e correção revalidam também as sequências de identificação e de marcação e o que a anulação
  devolve ao animal (brinco que hoje é de outro, sexo ou nascimento que não cabem com os filhos — RN-012 —, categoria
  manual desativada): CONFLICT com o evento que impede. Tipo com subtipos exige o subtipo. Identificações e
  reclassificações seguem a posição na cadeia de substituição (desenho-base 16.1).
- Consultas: `evento.listar` com filtro de subtipo e, no histórico do animal, os estornos dos eventos dele; rótulo do
  subtipo na lista e no detalhe. `auditoria.listar` passou a ser a trilha completa (EVENTOS + AJUSTES + AUDITORIA, 03a,
  seção 5.2), com filtros por entidade, registro, período (data na fazenda ou instante) e operação; a tela de auditoria
  usa a chave nova de cada item. A verificação de integridade confere a ordem das identificações e das marcações.
- Cenários: CT-07, CT-08, CT-09 completo pela `api()` (o brinco do vendido, a identificação do morto) e na aceitação de
  nível 2, CT-17 (b) com a identificação e CT-18 da Fase 2 (compra com a identificação e a transferência). Varredura de
  quedas com o estorno de transferência como comando-modelo (09, seção 8).
- Verificado em Node (`npm test`: 439 testes, 439 aprovados, cerca de 5 minutos neste ambiente) e no navegador com o
  backend real (`npm run ui:check`: 43 testes, 43 aprovados; o seletor de tipos ganhou o grupo Manejo). Os formulários
  próprios de identificação e marcação (o campo de cabeçalho do subtipo, o modo curral) e a tela de auditoria com a trilha
  completa ficam para a etapa de telas. Nada validado na conta do dono.

## 15/11/2026 — Fase 2, etapa ATAQUE AO MOTOR E AO FINANCEIRO

Etapa adversária sobre o que as anteriores escreveram (nascimento, transferência, morte, descarte, compra, venda,
identificação, marcação, ajustes, estorno e substituição, `FinancialService`). Três oráculos escritos à parte, sem usar
`Timeline` nem `FinancialService` (`tests/apoio-oraculos.js` e o modelo de `tests/fase2.adversarial.test.js`): um modelo de
referência do rebanho que prevê, para cada comando, aceito, VALIDATION ou CONFLICT e QUAIS eventos impedem; um replay das
linhas cruas da planilha (vigência P3 reescrita) que dá o inventário em cada data, por pasto, e a situação de cada animal;
e as invariantes de 03b, seção 14, conferidas de novo sobre as linhas cruas. Defeitos achados e corrigidos, cada um com o
teste que falhava antes:

- `inventario.elegiveis` (InventoryService): para parto, identificação e marcação (fatos), o animal que saiu do rebanho no
  dia D não era elegível em D, embora o servidor aceite o fato no dia da saída (RN-017; a vaca que morre no parto, o brinco
  do vendido). Agora fato = no rebanho em algum momento de D, no pasto de antes das saídas do dia (`presentesNoDia`);
  movimento e saída continuam pelo fim do dia.
- Correção de uma correção de localização (EventService): a origem vinha do fim do dia, não da posição do lançamento; o
  substituto, que fica no lugar do original (desenho-base 16.1), antes de uma transferência posterior do mesmo dia, era
  recusado com uma mensagem sem sentido ("parte do pasto C, mas estaria no A"), mesmo sem mudar nada. Agora a origem é a da
  posição (`pastoNaPosicao_`); no dia de uma venda, a correção de localização dá CONFLICT com a venda, não "fora do rebanho".
- Consultas que reproduzem a linha do tempo sem acesso cru (`inventario.posicao`, `inventario.elegiveis`,
  `dashboard.obter`, `alerta.listar`, `pasto.painel`, `pasto.listar`, `animal.listar` e a carga inicial do
  `sistema.bootstrap`): o evento anulado não aparece e a cadeia de substituição parava no substituto, que caía no fim do
  dia — com duas movimentações do mesmo animal no mesmo dia e a primeira corrigida, o painel e a posição mostravam o pasto
  errado. Todas declaram `acessoCru`; `Timeline.fonte` sem acesso cru lança `INTERNAL` ao achar um substituto, em vez de
  errar em silêncio.
- Mensagens ao pecuarista (EventCatalog, FinancialService, EventService): números do servidor com ponto decimal ("a
  partir de 0.0001", "999.6 kg") e "aceita no máximo 4 casa decimal" — agora no formato brasileiro (`Utils.formatarNumero`,
  novo) e no plural; base zero ou com casas demais num rateio manual dava dois erros (um no campo errado, o valor da
  compra); agora um erro, no campo do animal; rendimento de carcaça que arredonda para 100% ou 0% era chamado de "carcaça
  maior que o vivo" (falso); `VALOR_DIVERGENTE` no limite dizia "difere em 1%, acima da tolerância de 1%" — agora "mais de 1%".

Testes novos: `tests/fase2.adversarial.test.js` (sequências aleatórias com três sementes fixas e casos dirigidos: fato no dia
da saída, mesmo dia com as classes 0, 1 e 2, substituição em cadeia, estorno de compra com venda posterior, gêmeos com
natimorto, correção de localização, centavos patológicos, arroba e carcaça com arredondamento, parcelas que diferem de 1
centavo, reenvio com a mesma chave); em `tests/unitofwork.adversarial.test.js`, os oráculos independentes no desfecho dos
três comandos-modelo da Fase 2 e os subconjuntos densos das pendentes antes de cada flush (SpreadsheetApp); em
`tests/utils.test.js`, `formatarNumero`.
- Verificado em Node (`npm test`: 452 testes, 452 aprovados, cerca de 6 minutos neste ambiente; o arquivo novo leva cerca de
  40 s) e no navegador com o backend real (`npm run ui:check`: 43 testes, 43 aprovados). Fora da suíte, a mesma geração
  aleatória rodou com mais 26 sementes de 220 passos sem divergência entre modelo e sistema. Nada validado na conta do dono.

## 15/11/2026 — Fase 2, etapa ANEXOS DE EVENTO (E2.9)

- Anexos de evento (FileService, `anexo.*`): nota fiscal, GTA, laudo (DOCUMENTO, rótulo "Documento ou laudo") e foto de
  qualquer evento que vale, ligados ao `event_id` (03a, seção 5.1); nova entidade FINANCEIRO para o arquivo de um
  lançamento financeiro do evento (boleto do frete, romaneio na receita, recibo da comissão), com o `event_id` do evento
  que o criou. A linha é filha do evento (vale enquanto ele vale) e, com o evento estornado ou corrigido, continua
  consultável como histórico (`vigente = false` em `anexo.obter` e `evento.obter`); o evento anulado não recebe nem perde
  arquivo (`JA_ANULADO`); o ESTORNO não recebe (`ESTORNO_SEM_ANEXO`). Linha inerte de gravação que falhou não aparece.
- `evento.obter` devolve `anexos` (do evento e dos lançamentos dele, com `financial_id`).
- Correção de evento (EventService): os anexos ativos do original passam ao substituto na mesma operação (linhas filhas
  dele, mesmo arquivo do Drive); o de lançamento vai para o lançamento correspondente pelo papel (frete → frete, comissão
  → comissão, outros custos → outros custos) ou, sem par, para o evento; a simulação mostra quantos (`impactos.anexos`).
- Remoção (`anexo.remover`): justificativa obrigatória no servidor (antes só na tela); o arquivo só vai para a lixeira se
  nenhuma outra linha consultável o usa (o histórico do evento corrigido). A limpeza diária (Maintenance) também ignora a
  linha inerte de uma gravação que não confirmou ao decidir se um arquivo ainda está em uso.
- Tipos de arquivo: o servidor passa a aceitar só imagem (JPEG, PNG, WEBP, GIF) e PDF em anexo de animal, evento e
  lançamento (antes, qualquer tipo com formato válido), e FOTO só imagem (`TIPO_ARQUIVO_INVALIDO`); o aparelho recusa outro
  tipo antes de enviar. Limite de 5 MB como antes.
- Interface: componente `Anexos` (Components) usado pela ficha do animal (bloco J, sem mudança de comportamento) e pela
  nova seção "Documentos e fotos" do detalhe do evento (anexar ao lançamento todo ou a um lançamento financeiro, abrir,
  remover com justificativa; no anulado, só o histórico); cada lançamento financeiro mostra os seus arquivos.

Testes novos: `tests/anexos.test.js` (compra, venda, transferência, morte; estorno com e sem dependente; correção de compra,
venda e morte, retroativa e em cadeia; limites e tipos; queda na fase A da correção; rotas pela `api()`) e
`tests/ui/anexos.test.js` (detalhe da compra a 360 px).
- Verificado em Node (`npm test`: 475 testes, 475 aprovados, com os da etapa de inventário que corria em paralelo) e no
  navegador com o backend real (`npm run ui:check`: 48 testes, 48 aprovados). Nada validado na conta do dono nem no Drive
  real (o fake do Drive reproduz as hipóteses de `CONTRATOS.md`, seção 6.5).

## 15/11/2026 — Fase 2, etapa INVENTÁRIO HISTÓRICO E LOTAÇÃO (E2.8)

- `Timeline`: situação do animal na data (`situacaoEm`: ATIVO, VENDIDO, MORTO, DESCARTADO, BAIXADO_AJUSTE ou "ainda não
  entrou", com o pasto e o "desde quando"), estadas por pasto (`estadas`, a regra única do bloco D da ficha, do "desde
  quando" e dos dias de permanência), presentes em D (`presentesEm`), inventário com a contagem por situação e os dias de
  permanência num período por rebanho, pasto, lista ou categoria (`diasPermanencia`, 05, seção 4.6: a base do rateio
  DIAS_PERMANENCIA da Fase 4), conferidos com os exemplos dos documentos (base 57 e 65, com o rateio pelo maior resto).
- `inventario.posicao`: filtros de propriedade, pasto, sexo e categoria (por sexo, por pasto e por categoria ignoram o
  próprio filtro, com etiqueta), peso médio e situação na data; com `animal_id`, a situação, o pasto, o "desde quando", a
  categoria, a idade e o peso vigente do animal naquele dia.
- `pasto.painel`: peso médio, "acima da capacidade" em UA/ha e em cabeças, o "desde quando" de cada animal e, com um
  período, os dias de permanência de cada animal no pasto.
- `dashboard.obter`: período (padrão dos últimos 12 meses; Df antes do marco zero devolve null com o motivo), filtros, a
  posição em Df, o movimento do período (nascimentos, compras e vendas com valor, mortes, descartes, baixas na contagem),
  a receita de vendas por competência (com filtro de animal, só a parte alocada) e as séries mensais (evolução do
  rebanho, nascimentos e mortes, compras e vendas).
- Aviso LOTACAO_ACIMA_DA_CAPACIDADE também em UA/ha (RN-027), com a UA das consultas e o peso do próprio lançamento; um
  aviso por pasto. Os testes de pastos que montavam um pasto acima da capacidade em UA/ha passaram a aceitar o aviso.
- Interface: Início com o período, o peso médio, o movimento e os gráficos mensais; painel do pasto com o peso médio, a
  coluna "No pasto desde" e os dias de permanência num período.

Testes novos: `tests/lotacao.test.js` e `tests/ui/lotacao.test.js`.

## 15/11/2026 — Fase 2, etapa VERIFICAÇÃO DE INTEGRIDADE COMPLETA (E2.11)

- `AuditService`: 25 checagens (eram 20). Novas: `BAIXADO_SEM_POSTERIOR` (evento vigente depois da saída do rebanho, até a
  volta; depois da morte, qualquer um; também o detalhe de identificação, pesagem ou reprodução que cita o animal fora do
  rebanho), `PARTOS` (NASCIMENTO × REPRODUCAO PARTO × crias: uma mãe fêmea nascida antes do parto, um registro de parto
  na mãe com a data e os nascidos vivos certos, cada cria com a mãe, o pai, a data e a origem do parto; parto fora de um
  nascimento), `IDENTIFICACOES_ATIVAS` (nenhum brinco ativo repetido nas identificações), `FINANCEIRO` e `CUSTO_AQUISICAO`
  (reparo: reconstruir).
- As invariantes de 03b, seção 14, vêm agora da conferência do próprio `FinancialService.conferir` (a integridade não
  reescreve a regra): cada invariante na sua checagem (`ALOCACOES`, `PARCELAS`, `FINANCEIRO`, `ALOCACAO_DIRETA`,
  `CUSTO_AQUISICAO`), sem contar duas vezes a divergência que a reconstrução também vê.
- `FinancialService`: o 100% alocado vale também no custo da morte e na receita do descarte (o rateio CABECAS que o
  próprio evento grava; 03b, seção 10.3); a soma das parcelas ignora a parcela CANCELADA (desenho-base 16.11); mensagens
  das invariantes 3, 8 e 10 na linguagem do pecuarista (o evento pelo nome e data, os valores alocados).
- O relatório traz `duracao_ms` (leitura, recuperação e conferência); a tela de sistema mostra o tempo da verificação.
- A reconstrução cobre cada campo de projeção do esquema (teste que adultera um por um), menos `PRODUTOS.estoque_atual`
  (Fase 3) e `EVENTOS.confirmed_at` (instante da fase C).
- Tempo medido no fake, base de demonstração (317 animais, 34 eventos, 367 linhas de EVENTO_ANIMAIS, 380 alocações):
  cerca de 55 ms por verificação completa pela `api()` (só CPU do Node; a leitura real das abas no Sheets fica para o
  diagnóstico na conta do dono).

Testes novos: `tests/integrity.fase2.test.js`.
- Verificado em Node (`npm test`: 498 testes, 498 aprovados, com os da etapa de importadores que corria em paralelo) e no
  navegador (`npm run ui:check`: 48 testes, 48 aprovados).
  Nada validado na conta do dono: o tempo real da verificação no Sheets aparece em `duracao_ms` na tela de sistema.

## 15/11/2026 — Fase 2, etapa IMPORTADORES DE EVENTOS HISTÓRICOS (E2.10)

- `ImportService`: importação de COMPRAS, VENDAS, TRANSFERENCIAS, NASCIMENTOS e MORTES nos 10 passos da §14, com modelo
  de colunas por tipo (`importacao.modelo` com `tipo`), mapeamento com obrigatórios e valores padrão, agrupamento das
  linhas num evento (número do lançamento explícito; sem ele, a chave natural do tipo), referência ao animal pelo brinco
  ou pelo código interno, ordem cronológica e lotes de eventos inteiros com a chave `imp:<import_id>:<n>`. Cada evento
  passa pelo planejamento do formulário (`EventService.planejarEventoImportado`; RN-090) num ensaio em memória em que os
  eventos anteriores do arquivo (e os lotes já gravados) valem: a validação e cada lote enxergam as dependências (a
  segunda transferência parte do destino da primeira) sem gravar nada fora do plano. Duplicidade no arquivo e na base,
  `DEPENDE_DE_LINHA_IGNORADA` ao deixar de fora um lançamento de que outro depende, desfazer bloqueado por registro de
  fora que dependa dos eventos importados.
- Relatório de reconciliação (RN-095; 04, seção 6): posição no marco zero recalculada pelo histórico × declarada na
  fotografia, divergências por animal (saída antiga de animal que está no marco zero, pasto diferente, animal do histórico
  fora do marco zero) e por pasto, brincos citados em evento sem animal, cada um com a explicação e o que fazer; no
  relatório final de toda importação e na rota extra `importacao.reconciliacao`. Não bloqueia nada.
- `EventService`: data anterior ao marco zero em COMPRA, VENDA, TRANSFERENCIA e MORTE entra pela importação (e na correção
  de um registro já histórico) como registro informativo: `pre_marco_zero`, efeito 0, sem lotação, financeiro do próprio
  evento sem caixa (sem parcela: o pagamento é anterior ao controle; parcela informada → `PARCELA_ANTES_DO_MARCO_ZERO`).
  No formulário, como antes, só o parto aceita data antiga. `FinancialService`: a quantidade de animais da compra e da
  venda histórica confere com as linhas de efeito 0.
- Interface: a importação escolhe o tipo, baixa o modelo dele, mapeia as colunas do tipo (confianças e valores padrão do
  modelo) e o relatório final mostra a reconciliação.
- Testes: `tests/import.eventos.test.js` (os cinco tipos, histórico, financeiro, lotes, estorno e correção com dependente e
  retroativo, desfazer, reconciliação, recusas, rotas; integridade limpa e projeção = reconstrução depois de cada comando);
  `tests/unitofwork.adversarial.test.js` ganhou a varredura de quedas do lote de importação (animais e compras) nas três
  primitivas, com o invariante (2) aceitando o animal PENDENTE do lote confirmado; `tests/ui/importacao.test.js` (importação
  de transferências na tela, a 1280 e a 360 px, com a reconciliação no relatório final).


## 15/11/2026 — Fase 2, etapa INTERFACE DOS EVENTOS (E2.1 a E2.7 na tela)

- Registrar evento, para todo tipo e subtipo ativo do catálogo: o subtipo é o primeiro campo, com a pergunta do tipo ("O que
  fazer", "Marcar como", "O que corrigir"); os campos de cabeçalho do subtipo (o motivo do descarte na marcação) passaram a
  ser desenhados e enviados (antes ficavam de fora e o motivo nunca chegava ao servidor); o brinco do vendedor só aparece na
  retirada; a baixa por divergência é operação crítica (subtipo `critico: true` no catálogo: botão de perigo e tela de
  resultado); verbos e resultados próprios da identificação, da marcação, da reclassificação e da baixa.
- Grade de animais novos (compra e entradas): "Preencher em série" (N animais com brincos em sequência e os dados do lote) e
  "Colar da planilha" (Brinco · Sexo · Idade ou nascimento · Peso · Valor, com os problemas pelo número da linha). Parcelas:
  "Dividir em parcelas" (N vencimentos, todo mês ou a cada 30, 15 ou 7 dias) com o valor em branco — o servidor divide e a
  revisão mostra.
- Revisão: o valor de cada animal calculado pelo servidor ("Ver os animais"), o que muda em cada animal nos tipos com subtipo
  e, no estorno, o financeiro que deixa de valer (`impactos.cancelados`, novo na simulação do estorno). Problema de
  CONFLICT traz o link para o lançamento que impede.
- Detalhe e histórico: "Corrigir" para todo tipo e subtipo (identificação, marcação e os cinco ajustes passaram a ter o
  pré-preenchimento da correção; a correção de cadastro compara um item por campo), seções de marcação, identificação
  (retirada), correções com os valores em palavras, motivo do ajuste, a baixa por divergência e, em cada lançamento
  financeiro, as alocações por animal. Tela de auditoria com a trilha completa: filtros por o que mudou (inclui
  lançamentos) e o que foi feito, período pela data na fazenda, o lançamento com link e o motivo.
- Ficha: atalhos à vista (Transferir, Vender, Registrar morte, Registrar parto) e "Mais registros" (descarte, pôr, trocar e
  tirar brinco, marcar e desmarcar descarte e não localizado, mudar a categoria, não encontrado na contagem, corrigir brinco
  e pasto). Painel do pasto: "Vender daqui", como o "Transferir daqui".
- Defeito corrigido no motor: a baixa por divergência de contagem com observação do animal perdia a justificativa do
  lançamento (não há linha de AJUSTES nesse subtipo); agora fica em `payload_json.motivo_ajuste` e aparece na trilha.
- Página: o doGet entrega cada include compactado (`Api.compactar`: sem recuo, linhas vazias e linhas só de comentário). Com
  as telas desta etapa o fonte passou de 470 KB; a página montada ficou em cerca de 411 KB (antes, 441 KB). O `ui:check`
  mede o orçamento no que vai ao aparelho e continua procurando recurso externo no fonte inteiro; `tests/interface.test.js`
  confere que os includes não têm o que a compactação quebraria (template literal, linha que continua).
- Testes novos: `tests/telas.fase2.test.js` e `tests/ui/eventos.fase2.test.js` (CT-03 e CT-04 inteiros pela tela, a 1280 e a
  360 px, colar da planilha, estorno com dependente e auditoria, manejo pela ficha com as correções); apoio
  `tests/apoio-telas.js` (cliente e Store mínimo, antes dentro de `tests/telas.test.js`).
- Verificado em Node (`npm test`: 504 testes, 504 aprovados, 0 falhas, cerca de 6,4 minutos neste ambiente) e no navegador
  com o backend real (`npm run ui:check`: 59 testes, 59 aprovados, 0 falhas; página montada com 411 KB de 450 KB). O modo
  curral (identificação no brete) chega com a pesagem, na Fase 3 (E3.1); nesta fase a identificação usa o seletor e o
  cartão de cada animal. Nada validado na conta do dono.

## 15/11/2026 — Fase 2, etapa INTERFACE DE PASTOS, IMPORTAÇÃO E ANEXOS (E2.8 a E2.10 na tela)

- Pastos: a lista ganhou a "Posição em [data]" (do marco zero a hoje): numa data passada, `pasto.listar` com a data
  (novo parâmetro, a mesma regra do painel: replay das linhas que valem hoje; antes do marco zero, os nulos com o motivo;
  data futura ou inválida recusada) devolve todos os pastos naquele dia. Cartões com cabeças, UA, UA/ha, ocupação e a
  marca "acima da capacidade". A data escolhida vale também para o painel (memória da tela, nunca na rota). Indicador sem
  valor aparece como "Sem dado" e o motivo em palavras: sem área, sem capacidade informada (nunca deduzida da área),
  nenhum animal com peso, pasto vazio, data anterior ao marco zero; o painel sugere informar área e capacidade.
- Importação: o título acompanha o tipo; "Como o sistema entendeu" mostra cada campo do modelo do tipo em palavras e as
  linhas do mesmo lançamento (`importacao.linhas` passou a devolver `lancamento`, pela chave de agrupamento da
  validação). "Deixar de fora" em linha válida (a pendência `ignorar_linhas` da Fase 1, que o servidor aceitava e a tela
  não oferecia): marca o lançamento inteiro, resume as linhas escolhidas e leva à confirmação parcial com os números
  certos (`TelaImportacao.planoConfirmacao`). Reconciliação com o marco zero em tabela (o que diz a fotografia, o que diz
  o histórico, o que fazer, o registro que explica, com links), no relatório final e, sem gravar, na lista de importações.
- Anexos no formulário de evento (08, seção 4.3): "Documentos e fotos" depois das observações, em todo tipo menos o
  estorno; nota fiscal na compra e na venda, GTA na transferência como tipo sugerido (também no detalhe). Os arquivos ficam
  na memória do formulário e vão por `anexo.adicionar` ao lançamento gravado, um por um, com a chave de cada arquivo; a
  tela de resultado mostra o estado de cada envio e "Tentar de novo" sem duplicar.
- Testes novos: `tests/telas.pastos-importacao.test.js` e `tests/ui/pastos-importacao.test.js` (a 1280 e a 360 px).
- Verificado em Node (`npm test`: 508 testes, 508 aprovados, 0 falhas) e no navegador com o backend real (`npm run
  ui:check`: 65 testes, 65 aprovados, 0 falhas; página montada com 427 KB de 450 KB). Nada validado na conta do dono.

## 15/11/2026 — Fase 2, etapa ACEITAÇÃO (nível 2 e jornada)

- `runAcceptanceTests` (plano ACEITACAO) ganhou os cenários da Fase 2, pela `Api` na base de teste temporária, retomáveis
  e no relatório JSON: CT-01, CT-02, CT-03, CT-04, CT-07, CT-08, CT-13 (na compra), CT-14, CT-17 e CT-18 (compra com
  identificação e transferência, mais a variante da Fase 1). Cada cenário usa os seus pastos e parceiros (contagem por pasto
  exata na base compartilhada), as datas do 09 contadas do marco zero, e termina com a verificação de integridade sem erro
  (projeção = reconstrução e invariantes do financeiro). O CT-12 passou a conferir a reconciliação (transferência histórica
  que diverge da fotografia e brinco sem animal, sem bloquear). Ficam `NAO_SE_APLICA`, com o motivo, só o resultado gerencial
  (CT-03, Fase 4), o rateio por evento RATEIO (CT-13 c a f, Fase 4) e a pesagem (CT-10 passo 3, Fase 3).
- Base de demonstração completa (09, seções 7 e 8): 240 em D0, 255 nascidos vivos (gêmeos e natimortos), 70 comprados, 240
  vendidos (por cabeça, kg vivo, arroba de carcaça e arroba de peso vivo estimada), 15 mortes, 5 descartes, 1 baixa na
  contagem, transferências, campanhas de identificação e uma troca de brinco, correções e estornos → 304 ativos. Semente
  fixa, só por comandos, sem nenhuma recusa (o gerador simula o rebanho dia a dia); um passo por comando com chave
  `seed:<n>` (retomável; reexecutar não grava de novo); conferência final pelo inventário, pelas saídas no cadastro e pela
  integridade. O relatório lista o que da seção 7 chega nas fases 3 e 4.
- `tests/jornada.fase2.test.js`: um ano de manejo só pela `api()`, a partir do rebanho importado, com o inventário em 11
  datas contra um modelo independente, a pagar e a receber, ficha, trilha e integridade; projeção = reconstrução e
  invariantes depois de cada comando.
- `tests/regras.fase2.test.js`: o mapa RN → teste verificável (toda RN de 05 na Fase 2 com os testes que a exercitam, no
  mapa da Fase 1 ou nas fases seguintes com o motivo; cada teste citado existe) e os testes das RN 006, 037, 049, 065, 071,
  075 e 094 (importação de nascimentos).
- Correções que os testes novos acharam: valor zero, negativo ou com fração de centavo dava até três erros iguais no mesmo
  campo (catálogo, lançamento e parcela), em português quebrado ("O valor de a compra"); agora um erro só, e o lançamento não
  segue para parcelas e rateio (`FinancialService.planejar`). Sem parcela, "Informe como a compra será paga". O desconto da
  venda não é mais acusado quando o bruto já foi recusado. O erro de campo de um animal já cadastrado (peso da venda,
  carcaça, campos da transferência, da saída, da identificação...) passou a trazer `animal_id` e brinco, e a carcaça recusada
  não leva mais o erro do "rendimento de 0%" no cabeçalho (`EventService`).
- Guia de implantação: os cenários das Fases 1 e 2 e a base de demonstração em várias execuções.
- Testes novos: `tests/jornada.fase2.test.js` e `tests/regras.fase2.test.js`; ampliados `tests/acceptance.test.js` (cenários da
  Fase 2, projeção = reconstrução na base de teste, conta errada do servidor que derruba os cenários, demonstração completa
  e retomável) e `tests/integrity.fase2.test.js` (integridade sobre a demonstração de 304 ativos).
- Verificado em Node (`npm test`: 518 testes, 518 aprovados, 0 falhas, cerca de 7,8 minutos neste ambiente) e no navegador
  com o backend real (`npm run ui:check`: 65 testes, 65 aprovados, 0 falhas; página montada com 427 KB de 450 KB). Os
  cenários de nível 2 e a base de demonstração rodaram aqui sobre os fakes do harness; na conta do dono continuam
  pendentes. Nada validado na conta do dono.

## 15/11/2026 — Fase 2, conserto da revisão independente (rodada 1)

Cada achado confirmado virou primeiro um teste que falhava (`tests/revisao1.motor.test.js`,
`tests/revisao1.financeiro.test.js`, `tests/ui/revisao1.test.js`, conferidos contra o código de antes do conserto) e
depois o conserto da causa.

- Motor: correção de cadastro ou de brinco depois do marco zero não transforma mais o animal do histórico em ANULADO
  (só linha de inventário decide as ordens 2 e 3 de 03a, 4.3.4); registro anterior ao marco zero se confere com a
  chegada declarada (`Timeline.chegadaDeclarada`), não com a volta mais recente, no comando, na integridade e no
  desfazer da importação, e a chegada declarada se corrige depois de uma volta; o número de partos conta da primeira
  entrada; corrigir só o texto ou o valor de uma volta ou de uma recompra não esbarra mais na morte ou venda posterior
  (a linha do tempo final decide); corrigir só o motivo de uma retirada de brinco não "devolve" o número que foi para
  outro animal (e a retirada levada para depois disso é recusada); mãe de parto só de natimorto não deixa de ser fêmea
  (`SEXO_DA_MATRIZ`, `PARTO_DA_MATRIZ`).
- Importação: uma importação em curso por vez (`IMPORTACAO_EM_CURSO`); gêmeos de linha idêntica em NASCIMENTOS não são
  mais "linha repetida"; o desfazer fica bloqueado enquanto valer a correção de um evento importado; a reconciliação
  ordena o histórico pela ordem canônica; os motivos do bloqueio citam o lançamento em palavras.
- Financeiro: o bloco H da ficha soma numa base só (a passagem atual); `EVENTOS.total_value` de todo tipo é conferido
  contra os lançamentos; o estorno bloqueado por valor alocado aponta o evento dono, uma vez só, sem mandar refazer um
  rateio que não existe; frete e outros custos da compra, custo da morte e receita do descarte em uma ou mais parcelas
  mensais (`parcelas_qtd`); a visão geral lê o valor de compras e vendas pelas alocações.
- Contrato: `conflito = {event_id, tipo (sempre o event_type), subtipo, data, nome}` e `EventCatalog.nomeEvento`; o
  catálogo serializado leva `nome` por tipo e subtipo; `evento.obter` devolve `papeis` e `totais_venda`; o estorno simulado
  traz `corrige` quando o alvo é uma correção.
- Interface: "Registrar" com rascunho ENVIANDO pergunta ao servidor antes de apagar; o resultado de uma correção não
  oferece "Desfazer" e a revisão do estorno de um substituto avisa que o original não volta; o botão diz "Estornar a
  transferência de 2 animais"; o seletor com data retroativa usa a posição na data e remarca os escolhidos quando a data
  muda; o link do conflito diz "Abrir a marcação para descarte de 01/05/2026"; a trilha de auditoria fala em palavras
  (campo, parâmetro e valores pelo nome); subtipos e avisos aceitos pelos rótulos certos; o detalhe da venda e a correção
  da compra não calculam nada no aparelho.
- Testes atualizados ao contrato novo, sem afrouxar: `conflito.tipo` passa a ser o tipo e o subtipo vem à parte
  (`identificacao.test.js`, `validation.test.js`); os textos de tela "Abrir a transferência…", "Estornar a entrada de 2
  animais", "Será desfeito: O rebanho inicial…" e "Abrir a compra de 15/03/2025" (`tests/ui`); a consulta da posição na
  data quando a data muda (`tests/ui/movimentos.test.js`).
- Verificado em Node (`npm test`: 538 testes, 538 aprovados, 0 falhas, cerca de 7 minutos neste ambiente) e no navegador
  com o backend real (`npm run ui:check`: 71 testes, 71 aprovados, 0 falhas; página montada com 433 KB de 450 KB). Nada
  validado na conta do dono.

## 15/11/2026 — Fase 2, conserto da revisão independente (rodada 2)

- Motor: o estorno e a correção conferem também a mãe e o pai que a anulação devolve (progenitor anulado, mãe macho, pai
  fêmea, nascido depois do filho, ciclo: `REFERENCIA_GENEALOGICA`, CONFLICT com a correção que impede); o brinco devolvido
  não esbarra no de um animal que o próprio comando anula; o desfazer de uma importação de eventos concluída faz as mesmas
  conferências sobre os animais que ela só tocou (`EventService.conferirRestauracao`): dois animais não ficam mais com o
  mesmo brinco. Fatos do mesmo dia (peso atual, situação reprodutiva, partos, correções de cadastro, base estimada da
  venda) seguem a posição do substituto na cadeia (desenho-base 16.1): corrigir só um valor não troca mais o peso nem a
  situação reprodutiva. Correção de cadastro de cria nascida na fazenda não muda mais mãe, nascimento, origem nem o pai do
  parto (`NAO_SE_APLICA`: corrija o parto). Retroativo que deixa a origem de uma saída posterior errada continua em
  CONFLICT (03b: origem imutável; 04, 5.2 ii), agora com o caminho que funciona (estornar, lançar, registrar de novo). O
  aviso de possível duplicidade usa o nome do lançamento ("Já existe a transferência de 01/04/2026 com este animal") e
  `conflito` com tipo, subtipo e nome. A regra de data antes do marco zero passou ao catálogo (`aceita_historico`).
- Integridade: checagem nova `GENEALOGIA` (26 checagens); `COPIAS` confere o tipo da linha de detalhe com o tipo e o
  subtipo do evento (BAIXAS, AJUSTES, REPRODUCAO); `PARTOS` confere também o cadastro reconstruído da cria.
- Financeiro: a revisão do estorno separa receita e deduções (`cancelados.receitas`/`despesas`; `total` só numa natureza);
  a correção aceita o item de lista desativado que o original já usava (desativado novo é recusado pelo nome);
  `desconto_comercial` aceita 0,00. Importação: frete, outros custos, desconto e deduções 0,00 = "não houve"; VENDAS
  ganhou a marca "descontado pelo comprador" por dedução (coluna ou valor para todas as linhas), gravada como no
  formulário (retida, comprador como parceiro, título no recebimento); TRANSFERENCIAS só fica DUPLICADA com a mesma origem
  e o mesmo destino.
- Interface: `Registro.abrir` trata as próprias falhas (sem conexão, rascunho no servidor ilegível): todo atalho avisa em
  vez de não fazer nada; a nota da correção diz o que acontece com o animal tirado pelo tipo de linha; a nota de data
  antes do marco zero segue o catálogo; o aviso de duplicidade ganhou o link para o lançamento existente; o pasto vazio
  oferece "Transferir para cá" e a folha "Como o animal entrou?" com o pasto escolhido (nunca o rebanho inicial direto);
  o parto histórico diz que a cria fica no histórico; o detalhe de um lançamento cancelado mostra títulos e rateio "sem
  efeito".
- Testes novos: `tests/revisao2.motor.test.js`, `tests/revisao2.financeiro.test.js`, `tests/ui/revisao2.test.js` e casos
  em `tests/telas.fase2.test.js`; atualizados ao contrato novo, sem afrouxar: a contagem de checagens em
  `tests/integrity.fase2.test.js` (25 → 26, com GENEALOGIA no contrato), a mensagem de possível duplicidade em
  `tests/events.test.js` ("Já existe a entrada de…", com o `conflito` conferido) e `cancelados` com receita e despesa em
  `tests/telas.fase2.test.js`.
- Verificado em Node (`npm test`: 555 testes, 555 aprovados, 0 falhas, cerca de 7 minutos neste ambiente) e no navegador
  com o backend real (`npm run ui:check`: 77 testes, 77 aprovados, 0 falhas; página montada com 437 KB de 450 KB). Nada
  validado na conta do dono.

## 15/11/2026 — Fase 2, DOCUMENTAÇÃO DE ENTREGA (E2.1 a E2.11 e §20)

Nenhuma linha de código mudou nesta etapa: só documentos, conferidos contra o código.

- `docs/RELATORIO_FASE2.md` (novo), com a estrutura e a regra de honestidade do relatório da Fase 1: entregas E2.1 a E2.11
  com arquivos, testes e estado; contagens reais de `npm test` e `npm run ui:check`, por arquivo (cada um rodado
  sozinho); cenários da Fase 2 por nível; o que só o dono pode executar (inclusive validar as fórmulas de compra e venda
  com um caso real, confirmar a PR-09 e rodar `runAcceptanceTests` com os cenários da Fase 2); decisões; limitações; a
  revisão adversarial (ataque interno e as duas rodadas independentes, por lente e gravidade, com o que foi corrigido,
  refutado em parte e adiado).
- `docs/GUIA_DE_IMPLANTACAO.md`: título das Fases 1 e 2; seção 11.1, atualização para a Fase 2 (backup antes, enviar o
  código de novo, `setup` — o esquema não mudou nesta fase, então ele só confere, faz backup e roda as 26 conferências —,
  `runAcceptanceTests`, o que conferir no app, validar as contas com um caso real, PR-09, publicar, e como voltar atrás:
  código e dados juntos, restaurando pelo sistema o backup do passo 1 antes de enviar o código antigo); 34 arquivos (23
  `.gs`); a tabela de arquivos com o `HealthService` e as dependências de hoje (tiradas do código); importação do
  histórico na seção 8.
- `README.md`: estado das Fases 1 e 2, o que a Fase 2 acrescenta, contagens e documentos.
- `docs/CONTRATOS.md`: estado com as rodadas de revisão; conferido por amostra contra o código (superfície pública de
  cada módulo e as 63 rotas de `Api.rotas()`: 51 canônicas e 12 extras, todas documentadas); acrescentados os membros
  públicos que não estavam citados: `EventCatalog.subtipos`, `Timeline.dataBr`, `FinancialService.MODALIDADES`,
  `CRITERIOS_LOTE` e `SEM_RATEIO`, as formas `x(ctx, dados)` do `InventoryService` e `ImportService.TIPOS_EVENTO`.
  Nenhum contrato mudou.
- Documentos da Fase 0 (permitido nesta etapa), onde a implementação contrariou ou estendeu o texto:
  - `10-plano-de-implementacao.md`: seção 8 com uma linha por entrega E2.1 a E2.11 e o estado real, e uma linha aberta
    para a validação na conta do dono; seção 4, os arquivos que a fase também tocou (`HealthService` antecipado da Fase 3).
  - `11-riscos-e-premissas.md`: R-02, R-12, R-13, R-24, R-25, R-27 e R-30 com o que a Fase 2 fez; risco novo R-31
    (orçamento da página: 437 KB de 450 KB); limitações do MVP (consequências de evento sem hora, títulos sempre em aberto
    antes da baixa, um critério de rateio por evento, histórico só pela importação); PR-09 entregue sem modalidade
    sugerida, confirmação pendente.
  - `03a-dicionario-cadastros-suporte.md`: 4.3.4, só linha de inventário decide as ordens 2 e 3 (por quê: lida ao pé da
    letra, a tabela levava a ANULADO o animal do histórico com uma correção de cadastro depois do marco zero; achado
    ALTA da revisão 1) e o animal EXTERNO não entra pela compra (estornar a compra o deixaria ANULADO); 5.1, o anexo
    enviado depois do registro leva o `event_id` e a entidade FINANCEIRO é aceita (o anexo de evento é filho dele). O
    `Schema` não muda: `npm run gen:schema -- --check` confere.
  - `03b-dicionario-eventos-financeiro.md`: 2.6, chave `motivo_ajuste` na baixa por divergência (a justificativa
    obrigatória não tinha onde ficar: esse subtipo não grava AJUSTES); 14, invariantes 10 (100% alocado também na
    abertura, no custo da morte e na receita do descarte) e 16 (`EVENTOS.total_value` em todo tipo) estendidas como o
    código confere.
  - `04-motor-de-eventos.md`, seção 6: a chegada declarada, o histórico só pela importação (fora o parto) com o
    financeiro sem caixa, o custo de aquisição pelas alocações da permanência atual (a compra histórica não vira custo do
    animal do marco zero; fica para a Fase 4) e a reconciliação sem tabela de decisão (o relatório não bloqueia; a ação
    é pelos próprios lançamentos).
  - `06-persistencia-e-integridade.md`, seção 9: as checagens da Fase 2 (saída com evento posterior, partos, genealogia,
    brinco ativo nas identificações, demais invariantes do financeiro) e o 100% alocado estendido.
  - `08-ux-ui.md`, 4.2: Nascimento no grupo Reprodução, como o `EventCatalog` ficou.
  - `09-plano-de-testes.md`, seção 5: a varredura de quedas como foi executada (todos os subconjuntos até 5 escritas e 24
    sorteados nos pontos de buffer cheio), com o critério original de 1.024 e 500 como meta fora da suíte.
  - `fase-0/README.md`: a contagem de riscos (31).
- Verificado em Node (`npm test`: 555 testes, 555 aprovados, 0 falhas, cerca de 8 minutos; cada arquivo rodado sozinho
  dá a mesma soma) e no navegador com o backend real (`npm run ui:check`: 77 testes, 77 aprovados, 0 falhas; página
  montada com 437 KB de 450 KB); `npm run gen:schema -- --check` confere depois das mudanças em `03a` e `03b`. Nada
  validado na conta do dono.

## 15/11/2026 — Fase 2, conserto da revisão independente (rodada 3)

23 achados (8 de gravidade alta; o da descrição e do vencimento propostos na prévia da correção veio em duas lentes),
todos reproduzidos por um teste que falhava antes do conserto e corrigidos; nenhum refutado nem adiado. Testes novos:
`tests/revisao3.motor.test.js`, `tests/revisao3.financeiro.test.js`, `tests/revisao3.interface.test.js` e
`tests/ui/revisao3.test.js`.

- Motor: o pai do parto só de natimorto passa pela mesma conferência da cria viva (existe, não anulado, macho, nascido
  antes do parto); corrigir ou estornar o sexo ou o nascimento de quem é touro de um registro reprodutivo é recusado
  (RN-012, RN-060). O estorno e a correção conferem os registros anteriores ao marco zero com o nascimento e a chegada que
  voltam, a correção de quem criou o animal usa a chegada do conjunto final, e o nascimento corrigido do filho fica depois
  do da mãe e do pai (VALIDATION no comando, CONFLICT no estorno). Um número de brinco fica em um animal por vez: a
  primeira identificação retroativa, a troca ou a retirada levada para depois e a entrada com o número que outro usava no
  período dão CONFLICT com o registro do outro animal (`conferirPeriodosDeBrinco_`); o brinco de criação igual ao do
  original não é proposta nova na correção. Conflitos de genealogia e de touro com o tipo, a data e o nome do lançamento,
  uma vez por lançamento.
- Importação: o brinco é resolvido pela identificação em uso na data do evento; desfazer uma importação concluída com
  outra em curso é recusado (`IMPORTACAO_EM_CURSO`); o desfazer confere o touro dos partos e o valor alocado por outro
  lançamento; o rebanho inicial importado não recebe o número que outro animal usava no marco zero; a reconciliação usa a
  correção de localização e a baixa na contagem datadas do marco zero.
- Integridade: evento vigente sem o detalhe que o tipo grava (COMPRAS, VENDAS, BAIXAS, AJUSTES, IDENTIFICACOES) é acusado;
  GENEALOGIA confere o touro dos registros reprodutivos; IDENTIFICACOES_ATIVAS acusa o número em dois animais ao mesmo
  tempo; a dedução retida precisa vencer num recebimento da venda; BASE_RATEIO recalcula também peso vivo, carcaça e
  cabeças. Continuam 26 checagens.
- Interface e financeiro: a prévia da correção não fixa como digitado o que o servidor propôs (descrição, vencimento à
  vista, parceiro e vencimento da dedução retida, parcela única) e trata o critério DIRETO de um animal só; o item de lista,
  o parceiro, a conta e a categoria desativados depois de usados aparecem pelo nome com "— desativado" e são aceitos pelo
  formulário; o rascunho no servidor vai em partes (até 96 KB) e a falha do envio adiado aparece (faixa e aviso de saída
  verdadeiro); a confirmação do desfazer da importação diz o que acontece pelo tipo; a Visão geral não chama de "não
  concluído" o rascunho enviado sem resposta e pergunta ao servidor antes de descartá-lo.
- Testes atualizados ao contrato novo, sem afrouxar: o parto citado uma vez como `PARTO_DA_MATRIZ` em
  `tests/estorno.test.js`; o número em dois animais ao mesmo tempo agora acusado em `tests/integrity.fase2.test.js`; o
  rascunho grande guardado em partes em `tests/api.test.js` (o limite passou de 8 KB a 96 KB); o vencimento à vista que
  a prévia já deixa vazio em `tests/ui/venda.test.js`.
- Verificado em Node (`npm test`: 587 testes, 587 aprovados, 0 falhas, cerca de 8 minutos neste ambiente) e no navegador
  com o backend real (`npm run ui:check`: 81 testes, 81 aprovados, 0 falhas; página montada com 443 KB de 450 KB). Os 35
  testes novos de achado falham no código anterior à rodada (o 36º, "a importação em curso ainda pode ser desfeita", é a
  guarda do que precisa continuar valendo). Nada validado na conta do dono.

## 15/11/2026 — Fase 2, conserto da revisão independente (rodada 4)

29 achados (6 de gravidade alta; os de brinco no estorno vieram em duas lentes e foram tratados uma vez), todos
reproduzidos por um teste que falhava antes do conserto e corrigidos; nenhum refutado nem adiado. Testes novos:
`tests/revisao4.motor.test.js`, `tests/revisao4.financeiro.test.js`, `tests/revisao4.interface.test.js` e
`tests/ui/revisao4.test.js`.

- Motor (conjunto final em todo caminho): a conferência dos períodos de uso do brinco vale também no estorno, na correção
  que tira a linha de brinco do original e no desfazer da importação (CONFLICT `BRINCO_DUPLICADO` com o registro do outro
  animal); a chegada declarada não fica antes do nascimento na correção de quem criou o animal (com as correções vigentes)
  nem no que volta com o estorno ou o desfazer (`ENTRADA_ANTES_DO_NASCIMENTO`); a mãe e o pai do conjunto final valem na
  correção de quem criou o filho; a mãe de parto só de natimorto nasce antes do parto (registro, correção e estorno); a
  categoria manual que continua valendo serve ao sexo final (`CATEGORIA_INCOMPATIVEL` com a reclassificação); o parto não
  passa a informar um pai diferente do que uma correção de cadastro pôs na cria (`PAI_DA_CRIA`); pasto, propriedade e
  categoria desativados depois do uso valem na correção; o conflito de genealogia aponta a correção que criou o vínculo.
- Integridade e reconciliação: COPIAS confere a fonte de cada evento vigente (linhas dos animais com o papel e o efeito do
  tipo, pasto do movimento, `pre_marco_zero` pela data, detalhe só de animal com linha) e o achado continua depois do
  reparo; LINHA_DO_TEMPO acusa a chegada antes do nascimento e a categoria manual de outro sexo; BASE_RATEIO refaz a base
  estimada da venda. A reconciliação não quebra com a mãe de parto antigo baixada no marco zero, aceita a outra entrada
  datada do marco zero como decisão do dono e dá em FORA_DA_FOTOGRAFIA só os caminhos que funcionam. Continuam 26
  checagens.
- Financeiro: o animal que só existe no histórico tem o custo da compra histórica e o resultado na ficha
  (`Timeline.entradaDoCusto`, a mesma fronteira no projetor, na ficha e na invariante 18); o tipo de cada custo da compra
  sai da ordem do `financial_id` (os fretes recebem os menores), não da ordem física das linhas: classificar a aba não muda
  nada; a prévia do lote de um animal com carcaça e a do registro histórico se corrigem pela tela.
- Interface: prévia do parto sem fixar o pasto e a raça propostos (`evento.obter.propostas`); revisão da correção sem
  "anulados" falsos (`impactos.voltam`) nem "Animais" repetido, com os documentos do original (`impactos.anexos_nomes`) e o
  custo ou a receita de cada animal pelo nome; subtipo só para leitura na correção; linha do tempo da ficha pelo nome e na
  ordem canônica, como a lista de eventos; seletor com data passada pelo sexo; pasto desativado sem ações impossíveis;
  ajudas e contrato do rascunho (96 KB em partes) corrigidos.
- Testes atualizados ao contrato novo, sem afrouxar: em `tests/financeiro.test.js`, `tiposDosCustos` agora pela ordem do
  identificador, com o caso das linhas embaralhadas; em `tests/ui/telas.test.js`, a linha do tempo da ficha mostra a data
  corrigida em dd/mm/aaaa (antes a asserção reproduzia o código cru que o achado 17 apontou) e não mostra mais o código cru.
- Verificado em Node (`npm test`: 619 testes, 619 aprovados, 0 falhas, cerca de 7 minutos neste ambiente) e no navegador
  com o backend real (`npm run ui:check`: 85 testes, 85 aprovados, 0 falhas; página montada com 446 KB de 450 KB). Dos 36
  testes novos, 35 falham no código anterior à rodada (o 36º, "sem falso positivo" na conferência das linhas dos eventos, é
  a guarda do que precisa continuar valendo). Nada validado na conta do dono.

## 15/11/2026 — Fase 2, relatório com as rodadas 3 e 4 da revisão

Nenhuma linha de código mudou nesta etapa: só documentos.

- `docs/RELATORIO_FASE2.md`, seção 6: as rodadas 3 (23 achados, 22 distintos) e 4 (29 achados, 28 distintos), por lente
  e gravidade, com a decisão de cada achado (corrigido, refutado em parte com o motivo, resíduo adiado) e, na rodada 3,
  qual conserto a rodada 4 achou incompleto; o balanço das quatro rodadas (94 achados, 91 distintos, 25 correções
  incompletas); e a seção 6.7, que diz que a última rodada **não** terminou sem achado alto ou médio. Ela teve 6 altos,
  todos correções incompletas, e 14 médios. A seção recomenda uma revisão curta desses consertos antes da Fase 3.
- O mesmo relatório, números e textos: contagens refeitas (`npm test` com 619 testes, 619 aprovados, 0 falhas, em 423,9 s;
  `npm run ui:check` com 85 testes, 85 aprovados, 0 falhas, em 223,7 s; página montada com 446 KB de 450 KB), com os 14
  arquivos novos ou alterados desde a entrega rodados sozinhos. A soma por arquivo confere com o total. Também mudaram as
  decisões (itens 2, 4, 6, 7, 8, 9, 11, 12 e 14), as limitações (itens 5, 6, 7, 9, 11, 12 e 13, e os novos 15 e 16)
  e as entregas, com os testes das rodadas. Em "O que só o dono pode executar" entraram a verificação de integridade
  logo depois de atualizar o código (bases antigas podem passar a dar ERRO) e a ratificação das duas decisões da
  rodada 4 (custo do animal só do histórico; tipo de cada custo da compra).
- Classificação feita nesta etapa, diferente do registro da rodada 3 ("nenhum refutado nem adiado"). O achado da dedução
  retida conta como refutado em parte, porque a regra "parceiro = comprador" não entrou na integridade, com o motivo. O
  do rascunho no servidor conta como resíduo adiado, porque acima de 96 KB ele continua recusado.
- `docs/CHANGELOG.md`, rodada 3: eram 8 achados de gravidade alta, não 7.
- `docs/CONTRATOS.md`: o estado ganhou a frase da rodada 4. O arquivo foi conferido por amostra contra o código nas funções
  que as rodadas 3 e 4 mudaram, sem divergência: `Timeline.entradaDoCusto` e `ultimaPesagem`;
  `FinancialService.tiposDosCustos`, `basesEstimadas` e `planejar` com o `financial_id`; `evento.obter.propostas`;
  `impactos.voltam` e `impactos.anexos_nomes`; o rascunho em partes do `Api`; o desfazer com `IMPORTACAO_EM_CURSO`;
  `Campos.opcoesDe`, `Registro.descartarVerificando` e `TelaImportacao.consequenciaDesfazer`; os cadastros desativados
  do original na correção.
- `docs/fase-0/10-plano-de-implementacao.md`, seção 8: as rodadas 3 e 4 não mudaram nenhum estado de entrega. E2.1 a
  E2.11 continuam entregues, com 26 checagens, e a validação na conta do dono continua aberta. O arquivo não mudou.
- Ficaram com números antigos, fora desta etapa: `README.md` (555 e 77 testes, 437 KB) e
  `docs/fase-0/11-riscos-e-premissas.md` (R-12 com duas rodadas e 42 achados; R-31 com 437 KB).

## 15/11/2026 — Trava única de integridade antes de gravar

- Por quê: nas quatro rodadas de revisão da Fase 2, quase metade dos achados eram correções incompletas. O defeito
  consertado no registro voltava pela correção, pelo estorno, pela importação, pelo desfazer ou pela correção de
  cadastro, porque cada caminho tinha a sua lista de conferências. As conferências de cada caminho continuam, e agora todos
  passam também por uma conferência final do estado que deixariam gravado.
- `AuditService`: as checagens de domínio da verificação de integridade viraram uma função só, sobre um retrato e um escopo
  opcional (BRINCO, IDENTIFICACOES_ATIVAS, FK, ENTRADA_ABERTA, LINHA_DO_TEMPO, BAIXADO_SEM_POSTERIOR, PARTOS, GENEALOGIA,
  PROJECAO, ALOCACOES, PARCELAS, FINANCEIRO, ALOCACAO_DIRETA, CUSTO_AQUISICAO, COPIAS). A verificação de integridade usa a
  mesma função, sobre tudo; o relatório não mudou de forma. GENEALOGIA passou a conferir também a fêmea de cada registro
  reprodutivo que não é parto (diagnóstico de gestação), que precisa ser fêmea e ter nascido antes dele. Ganhou ainda
  `sementesDaTrava`, `travar` e `leiturasTrava` (CONTRATOS, seções 10.5 e 11).
- `UnitOfWork`: entre o tratador e a fase A de todo comando, também no SIMULAR, monta o retrato DEPOIS. O retrato é o estado
  lido, mais o plano como se a operação estivesse confirmada, mais a auditoria refeita, mais as projeções pelo mesmo
  projetor. A trava confere esse retrato no escopo afetado e com os vizinhos, e confere o de ANTES quando há erro. Achado
  de ERRO novo recusa com `VALIDATION`/`CONFLICT` e `INTEGRIDADE_<CHECAGEM>`; nada é gravado e a chave fica livre. A fase C
  grava as projeções do retrato.
- `Repository`: `bifurcar()` (o retrato em memória, com cópia na escrita) e `alterar` que refaz só a memória da aba alterada,
  salvo quando o campo decide a vigência de outras abas. `FinancialService.conferir(tx, escopo)`.
- Caminhos sem conferência própria que a trava agora fecha, com teste:
  - a correção do sexo ou do nascimento do touro externo de um parto só de natimorto;
  - a correção de cadastro da fêmea que entrou prenhe;
  - a troca do sexo de uma categoria escolhida à mão;
  - ligar "ignorar zeros à esquerda" com 012 e 12 em dois animais;
  - mudar o marco zero depois de um histórico importado.
- Recusas da trava nos testes que já existiam: uma só causa, real. O comando de exemplo dos testes de persistência gravava
  um evento que apontava para uma propriedade inexistente (ERRO de chave estrangeira). O banco desses testes passou a ter a
  propriedade (`tests/apoio-persistencia.js`, opção `propriedade`). Nenhuma expectativa de teste mudou. Nenhuma recusa foi
  falso positivo.
- Desempenho (`npm run trava:medir`, base de demonstração, 391 comandos, mediana de três execuções alternadas): sem a trava
  42,9 ms por comando, com a trava 49,8 ms (+16 %).
- Verificado em Node: `tests/trava.integridade.test.js` (16 testes); `npm test` completo com 635 testes, 635 aprovados e
  0 falhas (523 s); `npm run ui:check` com 85 testes, 85 aprovados e 0 falhas (223 s), página montada com 446 KB de 450 KB.

## 15/11/2026 — Teste aleatório de todos os comandos da Fase 2 (etapa 2, passada 1)

- Por quê: a trava única fecha o estado que cada caminho deixa gravado; faltava provar, comando a comando e por todos os
  caminhos, que nenhum deixa o banco errado, sem depender da lista de casos de cada um.
- `tests/fase2.fuzz.test.js` e `tests/apoio-fuzz.js`: teste aleatório baseado em modelo pela `api()`. O gerador escolhe a cada
  passo um comando válido ou inválido entre todos os da Fase 2 (os 10 tipos ativos e os subtipos, corrigir, estornar,
  `animal.editar`, reuso de brinco e zeros à esquerda, marco zero, importação de ANIMAIS e dos 5 tipos de evento com validar,
  importar, concluir e desfazer, reenvio e versão velha). Depois de cada passo: integridade sem erro, projeção =
  reconstrução, financeiro (do sistema e nas linhas cruas), replay independente da linha do tempo, inventário e elegíveis,
  e o efeito pedido; a recusa não grava nada e fala português. Em falha, a sequência mínima encolhida e repetível (símbolos
  no lugar dos identificadores). `npm test` roda 16 sementes fixas; `FUZZ_SEMENTES`/`FUZZ_INICIO` rodam sementes novas
  (CONTRATOS, seção 36).
- Defeito achado e consertado na causa: o "brinco lançado errado" (AJUSTE_INVENTARIO/IDENTIFICACAO_INCORRETA) corrigido
  para antes de uma troca de brinco do mesmo dia ficava gravado trocando o número da troca, e esse número continuava no
  animal. O registro passou a conferir a posição (`ANTES_DA_IDENTIFICACAO`); os outros caminhos (troca levada para antes,
  identificação registrada ou estornada em volta, brinco de criação corrigido) ficaram fechados pela verificação de
  integridade (LINHA_DO_TEMPO: todo brinco lançado errado troca o número em uso na posição dele) e, com ela, pela trava.
  Os dois casos estão em `tests/fase2.fuzz.regressoes.test.js` e falham no código de antes.
- Modelo do teste corrigido (não o sistema): `tests/apoio-oraculos.js` passou a aceitar eventos importados (vigência com
  IMPORTADO), o lançamento sem parcela de evento anulado SEM_CAIXA (03b, 10.4), a importação desfeita sem anulador (02, 5.1)
  e a quantidade de animais do registro anterior ao marco zero. Nenhuma expectativa de teste antigo mudou.
- Sementes rodadas nesta passada, com o oráculo completo: 1.700 sementes novas em levas (1.500 de 60 passos e 200 de 120),
  além de cerca de 740 durante a montagem do oráculo. A leva final, depois dos consertos, foi de 400 sementes novas (20000 a
  20399) × 60 passos: 13.162 comandos aceitos, 9.663 recusados, 0 falhas.
- Verificado em Node: `tests/fase2.fuzz.test.js` (16 sementes fixas, cerca de 28 s) e `tests/fase2.fuzz.regressoes.test.js`
  (2 casos); `npm test` completo com 638 testes, 638 aprovados e 0 falhas (531 s); `npm run ui:check` com 85 testes, 85
  aprovados e 0 falhas (220 s), página montada com 446 KB de 450 KB.

## 15/11/2026 — Teste aleatório de todos os comandos da Fase 2 (etapa 2, passada 2: gerador ampliado)

- Por quê: a passada 1 ficou limpa; o gerador precisava gerar o que ainda não gerava. Lacunas achadas na leitura de
  `tests/apoio-fuzz.js`: cadastro desativado no meio (pasto, parceiro, categoria); correção de evento importado (sem a
  especificação do gerador); correção para outro tipo; a mesma chave com outro conteúdo; versão velha fora do registro de
  transferência; correção de cadastro e `animal.editar` com vários campos ou animais; compra com mais de uma volta; outra
  entrada com vários animais e a volta com um novo junto; linha repetida no arquivo importado; sequências mais longas.
  Tudo isso entrou (`tests/apoio-fuzz.js`: Pasto D vazio na montagem, `gerarAcao`, `specDoGravado`, `outraChave`), com o
  oráculo de cadastro desativado (nenhum animal no rebanho em pasto desativado, nenhum em categoria desativada escolhida à
  mão) e o efeito de `pasto.salvar`, `parceiro.salvar` e `categoria.salvar` (CONTRATOS, seção 36).
- Defeito achado e consertado na causa, por todos os caminhos: o animal voltava ao rebanho dentro de um pasto desativado
  (semente 61101: o estorno da morte de um animal do pasto depois desativado; o mesmo pelo estorno da transferência, da
  venda, do descarte, da baixa, pela correção e pelo desfazer da importação) e a correção que muda a ordem das
  reclassificações devolvia o animal a uma categoria desativada (o estorno já recusava com `CATEGORIA_INATIVA`; a correção
  não). As duas regras entraram na checagem LINHA_DO_TEMPO do `AuditService` (um achado por animal, com o lançamento que
  o pôs lá e o "Reative…"), e a trava única fecha qualquer caminho (`CONFLICT` `INTEGRIDADE_LINHA_DO_TEMPO`). Três casos
  novos em `tests/fase2.fuzz.regressoes.test.js` (falham no código de antes) e um de adulteração em
  `tests/integrity.fase2.test.js`.
- Modelo do teste corrigido (não o sistema): a mesma chave com outro conteúdo precisa mudar um campo que o comando leva (a
  importação monta os dados dela e ignora a justificativa; as chaves de `importarBloco`, `concluir` e `desfazer` vêm do
  `import_id`): 13 sementes de 62000 a 62159 acusavam o duplicado legítimo. `reproduzir` pula o reenvio cujo comando
  original ficou fora (o encolhimento chegava a outra falha com a mesma assinatura). Nenhuma expectativa de teste antigo
  mudou.
- Sementes rodadas nesta passada: 806 sementes novas. Com o gerador da passada 1, 100 sementes (60000 a 60099) × 120
  passos, 0 falhas. Com o gerador ampliado, 386 na triagem (61000 a 61005, 61100 a 61107, 62000 a 62159, 63000 a 63199 com
  100 passos e 64000 a 64011 com 120). A leva final, depois dos consertos, foi de 320 sementes novas (65000 a 65319) × 100
  passos: 16.604 comandos aceitos, 14.198 recusados, 0 falhas.
- Verificado em Node: `npm test` completo com 642 testes, 642 aprovados e 0 falhas (529 s); `npm run ui:check` com 85
  testes, 85 aprovados e 0 falhas (224 s), página montada com 446 KB de 450 KB. Na primeira execução do `ui:check`, um
  tempo esgotado em `tests/ui/movimentos.test.js` ("transferência com data passada", espera de 30 s pela conferência da
  posição na data); sozinho passou duas vezes e a execução completa seguinte passou inteira.

## 15/11/2026 — Teste aleatório de todos os comandos da Fase 2 (etapa 2, passada 3: gerador ampliado e oráculos metamórficos)

- Por quê: a passada 2 ficou limpa; o gerador ainda não gerava. Lacunas achadas na leitura de `tests/apoio-fuzz.js`:
  cadastros só desativados, nunca criados ou editados (pasto, parceiro, categoria com outro sexo, faixa, condição ou
  prioridade, item de lista, touro de referência, propriedade), e os comandos só usavam os da montagem; a entrada gravada
  sem especificação do gerador (o rebanho de base e a entrada da importação de ANIMAIS) nunca era corrigida; anexos
  (E2.9) fora do teste; reenvio e mesma chave só do último comando; a causa, o motivo, o destino, o tipo de parto e a raça
  fixos; o tamanho do lote da importação e as faixas etárias fixos; a importação de ANIMAIS sem pai, chegada e raça, e a
  de NASCIMENTOS sem pai; uma propriedade só. E o oráculo não via recusa indevida.
- Tudo isso entrou (`gerarCadastro`, `specDoGravado` com ENTRADA_INICIAL e OUTRA_ENTRADA, ação `anexo`, `antigo()` no
  reenvio, `lote`, `faixas`), com o efeito de cada cadastro e anexo, a propriedade atual = a do pasto, e três oráculos
  metamórficos: o estorno logo depois do registro devolve cada animal ao que era; a correção logo depois com a mesma
  especificação não muda nenhum animal; desfazer a importação logo depois de concluí-la devolve tudo (CONTRATOS, seção 36).
  As rotas `importacao.*` não levam `dataVersionEsperada` e ficaram fora da versão velha.
- Nenhum defeito do sistema. Três do modelo do teste, consertados na causa: o reenvio refazia a especificação memorizada
  sem os animais criados (sementes 73261 e 73364: a correção idêntica saía sem `animal_id`); a mesma chave do anexo com
  outra justificativa, campo que o `anexo.adicionar` não leva (sementes 74134, 74280, 74292, 74322, 74343, 74370 e 74406:
  o sistema tratava, certo, como o mesmo pedido); a correção que mantinha a modalidade LOTE ou ARROBA de peso vivo sem o
  critério, o lote ou o rendimento mandava `valor_animais` NaN (sementes 75247 e 75341). Dois casos novos em
  `tests/fase2.fuzz.regressoes.test.js`. Nenhuma expectativa de teste antigo mudou.
- Sementes rodadas nesta passada: 2.085 sementes novas (70000 a 77039, em levas de 100 a 150 passos). Triagem: 320 × 100
  com o gerador ampliado (71000 a 71319), 320 × 150 com as propriedades (72100 a 72419), 320 × 120 com os oráculos
  metamórficos (73100 a 73419), 320 × 120 com os anexos (74100 a 74419) e 320 × 120 (75100 a 75419). A leva final, depois
  dos consertos, foi de 440 sementes novas × 120 passos (76000 a 76399 e, pelo `FUZZ_SEMENTES`, 77000 a 77039): 27.203
  comandos aceitos, 21.573 recusados, 0 falhas.
- Verificado em Node: `tests/fase2.fuzz.test.js` (16 sementes fixas, 484 aceitos e 374 recusados) e
  `tests/fase2.fuzz.regressoes.test.js` (7 casos); `npm test` completo com 644 testes, 644 aprovados e 0 falhas (543 s);
  `npm run ui:check` com 85 testes, 85 aprovados e 0 falhas (221 s).

## 16/11/2026 — Teste aleatório de todos os comandos da Fase 2 (etapa 2, passada 4: período fechado, política de avisos e correção composta)

- Por quê: a passada 3 ficou limpa; o gerador ainda não gerava. Lacunas achadas na leitura de `tests/apoio-fuzz.js`: o
  período financeiro fechado (`fin_bloqueio_ate`) nunca ligado; a política de avisos (`avisos_politica`) nunca mudada; os
  parâmetros de regra e de projeção fixos (idade da desmama, idade reprodutiva, gestação, tolerância do parto, arroba,
  rendimento, tolerância da conferência, brinco só de números); nenhum brinco com letra ou hífen; a correção mudava uma
  coisa só, e nunca o parceiro, a propriedade, o subtipo da identificação e da marcação, a origem da venda e da
  transferência; reclassificação, brinco lançado errado e correção de localização sempre com um animal (nunca vários, nem
  o mesmo duas vezes); `dataVersionEsperada` só velha, nunca a atual; arquivo de compras com uma compra por cabeça, sem
  frete nem parcelas, e de vendas com uma venda; o mesmo arquivo nunca enviado de novo.
- Tudo isso entrou (ações `parametro`, `bloqueio`, `politica`, `versaoAtual`; `maisAjustes`, `mutarVarias`; compras e
  vendas importadas com mais de um grupo, kg, frete e parcelas; "importar o mesmo arquivo de novo"), com três oráculos que
  valem para todo caminho: o período fechado (`oraculoPeriodo`: quem cria ou cancela lançamento do período passou pelo
  aviso, foi recusado pela política ou a política o ignora; o aviso só aparece quando há lançamento do período; o pedido
  sem a justificativa é recusado), a política de avisos (`oraculoPolitica`, `oraculoPoliticaGravada`) e a versão atual
  (CONTRATOS, seção 36).
- Dois defeitos do sistema, consertados na causa, para todo caminho, na UnitOfWork (CONTRATOS, seção 10.5, item 6):
  (1) o desfazer da importação cancelava os lançamentos de compras e vendas importadas dentro do período fechado sem o
  aviso `PERIODO_BLOQUEADO` nem a justificativa (RN-082; sementes 82004, 82019, 82084, 82087, 82094, 82095, 82189, 82261,
  82270 e 83005). Agora o retrato de antes e o de depois da trava dão o aviso a qualquer comando que crie ou cancele
  lançamento do período (`AuditService.avisosDaTrava`), salvo quando o tratador já o pediu; aceito, exige
  `justificativa_aviso`, que fica em `OPERACOES.resumo_json.avisos_aceitos`. (2) O aviso `POSSIVEL_DUPLICIDADE` do arquivo
  de importação enviado de novo não seguia a política de avisos (cada caminho aplicava a sua; a importação não). Agora a
  UnitOfWork aplica a política a todo aviso de todo tratador (`AuditService.politicaDosAvisos`; a carência fica como a
  venda a deixa). A tela da importação mostra o "Vi e confirmo" e a justificativa do período no desfazer e no bloco
  (`src/Import.html`; `tests/ui/importacao-periodo.test.js`, novo). `ImportService.desfazer` leva `justificativa_aviso` e
  os avisos aceitos.
- Um terceiro defeito do sistema, achado na primeira leva final (semente 85086, por isso a leva foi refeita): no mesmo
  "brinco lançado errado", o brinco 2 passa a 7 e o 7 (digitado errado) passa a B-4; o registro aceitava, a correção
  idêntica recusava com `BRINCO_APOSENTADO` (no substituto, o 7 aparecia encerrado pela projeção gravada do original, e a
  correção do original, que o tirava, ficava de fora). `EventService.reusoDeBrinco_` passa a contar como corrigidos os
  números que as correções de brinco do próprio lançamento tiram, como o registro já fazia.
- Quatro defeitos do modelo do teste (não do sistema): o lançamento do bloco importado nasce sem status e o oráculo do
  período só contava o ATIVO (semente 81101); a simulação responde pela primeira chamada e o pedido sem a justificativa é
  recusado na segunda (sementes 82012, 82022, 82030, 82082, 82085); os oráculos metamórficos iam às vezes sem a
  justificativa (sementes 82099, 82101, 82202, 82265); o comando pede a confirmação antes da trava e a simulação, sem
  confirmar, chega à recusa da trava (semente 84252). Seis casos novos em `tests/fase2.fuzz.regressoes.test.js` (os três
  do sistema falham no código de antes). Nenhuma expectativa de teste antigo mudou.
- Sementes rodadas nesta passada (todas novas, de 80000 em diante): com o gerador da passada 3, 100 × 150 passos (80000 a
  80099), 0 falhas. Com o gerador ampliado, 28 sementes de exploração × 150 (81000 a 81005, 81100 a 81111, 83000 a 83009);
  a triagem de 320 × 150 (82000 a 82319), interrompida depois de 18 falhas, todas nas classes acima; 320 × 150 depois dos
  primeiros consertos (84000 a 84319: 1 falha, do modelo); a primeira leva final, 400 × 150 (85000 a 85399: 31.783
  aceitos, 24.416 recusados, 1 falha, a semente 85086). A leva final, depois do último conserto, foi de 400 sementes novas
  × 150 passos (86000 a 86399): 31.540 comandos aceitos, 24.479 recusados, 0 falhas.
- Verificado em Node: `tests/fase2.fuzz.test.js` (16 sementes fixas, 428 aceitos e 383 recusados) e
  `tests/fase2.fuzz.regressoes.test.js` (13 casos); `npm test` completo com 650 testes, 650 aprovados e 0 falhas (734 s,
  junto da leva final); `npm run ui:check` com 88 testes, 88 aprovados e 0 falhas (226 s), página montada com 448 KB de
  450 KB.

## 16/11/2026 — Revisão final da Fase 2 (rodada 5): conserto pelas garantias de todo caminho

17 achados (4 altos, 8 médios, 5 baixos), todos CORRIGIDOS, cada um com teste que falhava no código de antes
(`tests/revisao5.motor.test.js`, `tests/revisao5.financeiro.test.js`, `tests/revisao5.interface.test.js` e
`tests/ui/revisao5.test.js`: 27 testes, 23 no Node e 4 no navegador; rodados sobre a cópia do código de antes, os 27
falharam). Em vez de uma conferência nova por caminho, as garantias ficaram na trava e na verificação:
- **Fonte quebrada à mão** (achados 2 e 6): COPIAS, FILHAS_SEM_PAI e os achados novos do financeiro (lançamento com efeito
  de caixa sem parcela, parcela CANCELADA sem desdobramento, dedução retida sem recebimento) marcam a fonte da
  reconstrução como quebrada. A verificação não oferece o reparo (`reparo_impedido`), `repararIntegridade` recusa, a
  trava recusa o comando que lançaria para o que a fonte cita e põe em quarentena o que só a reconstrução alcança (a vaca
  morta sem a linha da morte continua morta; a dívida apagada não vira "sem caixa").
- **Trava no ensaio da importação** (achado 5): cada evento da validação e do bloco passa pela trava; o que só ela recusa
  vira motivo da linha. A conclusão recusada diz que só o desfazer resolve. Conferências próprias novas: pasto das crias
  que vem da mãe desativado (`PASTO_INATIVO`) e fêmea prenhe nascida no dia da entrada (`PRENHA_SEM_IDADE`, também na
  validação de ANIMAIS).
- **Cria em dobro** (achado 3): GENEALOGIA acusa a cria de parto e o filho sem parto da mesma mãe com o mesmo nascimento;
  o motor recusa o parto de quem já está no cadastro (`CRIA_JA_NO_CADASTRO`), pede confirmação quando o candidato não tem
  mãe informada e a reconciliação aponta o animal da fotografia (`mesmo_animal`) em vez de "Outra entrada".
- **Uma regra, todos os caminhos**: a duplicidade de linha na importação só com identificação (achado 1: garrotes sem
  brinco de COMPRAS); a mãe e o pai de ANIMAIS pelo brinco no marco zero (achado 4); o reuso desligado no período que o
  estorno devolve (achado 10); a conversão BLOQUEIA → erro numa função só, `Validation.bloqueado` (achado 8); a
  reativação de pasto exige a propriedade ativa e LINHA_DO_TEMPO acusa a propriedade desativada (achado 17); os anexos
  passam ao substituto pelo parceiro e pelo valor, com `impactos.anexos_soltos` (achado 12).
- **Mensagens**: a categoria manual × sexo manda estornar ou corrigir a reclassificação (achado 11); as frases da trava no
  condicional, o touro de fora pelo nome e o conselho do brinco corrigido para qualquer identificação (achado 16); os
  rótulos dos campos na correção de cadastro (achado 15); a coluna da planilha no lugar de "Dedução k"/"Custo k" (achado
  14); "Custo de aquisição por animal" na revisão da compra (achado 13); "Não dá para gravar" e o link "Abrir …" em toda
  recusa fora do formulário de evento, por `UI.estadoErro(e, {detalhes})` (achado 7); o erro de cada dado no cartão dele
  e a contagem por animal na correção de cadastro (achado 9).
- Expectativas de testes antigos ajustadas porque reproduziam o comportamento que os achados apontam como errado:
  `tests/integrity.test.js` (o relatório ganhou `reparo_impedido`), `tests/revisao4.motor.test.js` (os dois casos do
  achado 3 da rodada 4 rodavam o reparo sobre a fonte quebrada; agora conferem que ele é recusado e a vaca continua
  morta), `tests/trava.integridade.test.js` (quatro frases no presente — "não é macho pelo cadastro" — viraram o
  condicional, e a da categoria escolhida à mão deixou de mandar "voltar à categoria automática", que não resolve), `tests/venda.test.js` (a carência bloqueada ganhou a frase de quem bloqueia), `tests/ui/compra.test.js` e
  `tests/ui/eventos.fase2.test.js` ("Valor por animal" → "Custo de aquisição por animal (com frete e outros custos)").
- Teste aleatório: 200 sementes novas × 60 passos (93000 a 93199, depois dos consertos): 6.374 comandos aceitos, 4.620
  recusados, 0 falhas. Trava na base de demonstração (1 execução de cada, `npm run trava:medir`): 19.108 ms nos 391
  comandos (2.184 ms na trava) contra 18.637 ms (1.754 ms) no código de antes desta etapa.
- Verificado em Node: `npm test` com 673 testes, 673 aprovados e 0 falhas (535 s); `npm run ui:check` com 92 testes, 92
  aprovados e 0 falhas (227 s), página montada com 449 KB de 450 KB.

## 16/11/2026 — Fase 2, relatório da convergência

Nenhuma linha de código mudou nesta etapa: só documentos.
- `docs/RELATORIO_FASE2.md`, seção 6.8 (nova), "Convergência":
  - por que as quatro rodadas não convergiam (23, 19, 23, 29 achados; 0 %, 5 %, 35 % e 55 % de correções incompletas);
  - a trava única: o que confere, onde roda, o custo medido e o que ela não garante;
  - o teste aleatório: as sementes e os passos de cada passada, os 8 defeitos do sistema e os 14 do modelo, e as
    levas finais;
  - a revisão final (rodada 5): 17 achados por lente e gravidade, com a decisão de cada um;
  - o balanço das cinco rodadas, que diz que a convergência **não** está demonstrada.
- O mesmo relatório, outras seções: o resumo, as entregas, os números da seção 2, o que só o dono pode executar (a
  ratificação das decisões da convergência, o custo da trava no Sheets, o desfazer com o período fechado), as decisões
  (itens 12, 14 e o novo 15) e as limitações (itens 11, 12, 13, 15 e 16, e os novos 17 a 22).
- Execuções desta etapa, sobre o código final:
  - `npm test` com 673 testes, 673 aprovados e 0 falhas (508 s);
  - `npm run ui:check` com 92 testes, 92 aprovados e 0 falhas (224 s), página montada com 449 KB de 450 KB;
  - rodados sozinhos, todos aprovados com a contagem da tabela: os 11 arquivos do Node novos ou alterados, mais os 2
    que leem o `CONTRATOS.md`, e os 4 de navegador;
  - a contagem dos 74 arquivos de teste conferida sem rodar os corpos (um registrador no lugar de `node:test`);
  - teste aleatório com 200 sementes novas × 150 passos (96000 a 96199): 15.581 comandos aceitos, 12.441 recusados,
    0 falhas;
  - `npm run trava:medir`, mediana de 3 pares alternados com a cópia do commit `0cb6b07`, de antes da trava: 17.168 →
    20.779 ms nos 391 comandos (+21 %; 43,9 → 53,1 ms por comando; 2.340 ms dentro da trava).
- `docs/CONTRATOS.md`, conferido por amostra contra o código (trava: `CHECAGENS_DOMINIO`, `conferirDominio_`,
  `sementesDaTrava`, `travar`, `avisosDaTrava`, `politicaDosAvisos`, `propriosDoLote`, `Repository.bifurcar`,
  `UnitOfWork.retratoDepois_`, `ImportService.travarNoEnsaio_`, `Validation.bloqueado`, as mensagens da recusa e os três
  parâmetros que conferem o banco inteiro; teste aleatório: as funções e os oráculos de `tests/apoio-fuzz.js`, as variáveis
  `FUZZ_*`, as 16 sementes fixas de 60 passos, os 13 casos de regressão e as probabilidades do gerador). Três
  imprecisões foram corrigidas no texto, sem mudança de contrato:
  - FILHAS_SEM_PAI é alerta e fica fora da trava; só impede o reparo na verificação (seções 10.5 e 11);
  - `reparo_impedido` conta qualquer achado da fonte quebrada junto de um ERRO com reparo, e não só "achado de ERRO";
  - a quarentena refaz o retrato até 3 vezes, e a volta que pede mais quarentena não confere os achados novos.
  A seção 10.5 ganhou a medida de custo desta etapa.
- `CHANGELOG`: uma entrada por etapa da convergência (a trava, as passadas 1 a 4 e a revisão final), conferidas contra
  o registro de cada etapa.
- `docs/fase-0/10-plano-de-implementacao.md`, seção 8: a convergência não mudou nenhum estado de entrega (E2.1 a E2.11
  continuam entregues, a verificação continua com 26 checagens e a validação na conta do dono continua aberta). O
  arquivo não mudou.
- Continuam com números antigos, fora desta etapa: `README.md` (555 e 77 testes, 437 KB) e
  `docs/fase-0/11-riscos-e-premissas.md` (R-12 e R-31).

## 16/11/2026 — Fase 3, etapa BASE

- **Fase 3 aberta.** `EventCatalog.FASE_ATUAL = 3`. Os tipos da Fase 3 (PESAGEM, SANIDADE, REPRODUCAO, DESMAMA,
  CASTRACAO, OCORRENCIA, ESTOQUE) continuam inativos até terem campos: `tiposAtivos()` = `tiposAtivos(2)`, e o catálogo que
  vai ao cliente diz `fase: 3`. Como o tipo só fica ativo com campos, o **módulo só fica ativo com a tela entregue**: cada
  módulo do catálogo declara `tela` (o arquivo HTML) quando ela existe, e `modulosAtivos` traz só os da fase com tela.
  Pesagens, Sanidade e Reprodução são da Fase 3, mas ainda sem tela: fora do menu, do bootstrap e da rota da tela.
  `EventCatalog.modulos()` e `modulo(id)` dão os dados de qualquer módulo (a ficha deixou de usar `modulosAtivos(99)`).
  Testes da Fase 1 e 2 atualizados à fase nova sem enfraquecer: `tests/events.test.js` (`FASE_ATUAL` 3, os mesmos tipos da
  Fase 2, os tipos da Fase 3 inativos, os 10 itens do menu no catálogo até a Fase 5, cada um ativo só com a tela) e
  `tests/api.test.js` (`catalogo.fase` 3; os módulos do bootstrap continuam os 6 entregues).
- **Telas sob demanda (risco R-31; 01, seção 6.2).** A página montada estava em 449 KB de 450 KB. As telas das Fases 3 a 5
  e a importação (tarefa de desktop, pouco usada na abertura) não entram mais na página inicial:
  - rota extra `sistema.tela` `{nome}` → `{nome, modulo, conteudo, bytes}` (`Api.tela`, `Api.TELAS_SOB_DEMANDA`): guarda de
    dono, só as telas da lista, só de módulo entregue (o da fase futura responde `NOT_FOUND` com a fase), o arquivo
    compactado como o doGet entrega os includes, sem abrir a planilha-banco;
  - no catálogo, o módulo sob demanda declara `sob_demanda: true` e `rotas` (as raízes de rota); a importação é a primeira;
  - no cliente, `Modulos` pede a tela quando a rota dela abre (uma vez; pedidos ao mesmo tempo viram um), mostra o esqueleto,
    injeta o `<script>` como nó (sem innerHTML), guarda em memória e abre a rota; falha de rede → "Não foi possível abrir
    Importação" com "Tentar de novo"; outra versão do app no servidor → a tela nova não entra na página antiga, e a tela pede
    para recarregar (`NOVA_VERSAO`); `Telas.existe` conta a rota do módulo sob demanda ainda não carregado;
  - `Index` sem a importação: a página inicial foi de 449 KB para 406 KB;
  - `npm run ui:check` mede a página inicial montada (≤ 450 KB, sem nenhuma tela sob demanda) e cada tela sob demanda como
    a rota a entrega (≤ 150 KB por módulo; Import, 47 KB), e acusa a tela sob demanda posta no Index;
  - contingência (NV, a verificar na conta do dono): se o iframe do HtmlService não rodar o `<script>` injetado, a tela
    volta ao Index e o módulo perde `sob_demanda`, sem outra mudança.
  Testes: `tests/telas.sobdemanda.test.js` (novo), `tests/interface.test.js` (sintaxe das telas sob demanda, nenhuma no
  Index), `tests/apoio-telas.js` (o cliente do vm carrega as telas sob demanda pela rota) e `tests/ui/sobdemanda.test.js`
  (novo: abrir pela aba de Configurações, uma vez só, ir e voltar, falha de rede a 360 px, endereço direto, menu, versão
  nova). Os testes de navegador da importação que já existiam passam pela carga sob demanda sem mudança.
- **Teste instável** ("transferência com data passada: Todos do pasto…", `tests/ui/movimentos.test.js`). Causa: a corrida
  era da tela. A mudança de data dispara `inventario.elegiveis` sem pasto; quando a resposta chegava depois do "Incluir
  todos", `Seletor.dataMudou` redesenhava o painel do modo, e o resultado ("Posição em 01/03/2026") e o pasto escolhido
  sumiam — a espera de 30 s esgotava. Conserto no `Seletor`: a posição na data é uma promessa por (tipo, data, versão),
  a resposta de uma data que já mudou é descartada, cada desenho do painel é uma vez (a resposta de "Incluir todos", da
  busca, da lista colada e dos filtros que chega depois de o painel mudar fica de fora) e `dataMudou` só redesenha o painel
  desenhado noutra data. O teste espera o estado (os dois pedidos registrados, todas as respostas entregues e o resultado
  na tela), nunca um tempo fixo, com a asserção de antes. Teste novo com a corrida forçada (`__gas.atrasar`: a resposta da
  data chega 1,5 s depois da do pasto), que falha no código de antes exatamente como o instável (espera de 30 s esgotada)
  e passa no novo. O mock conta os pedidos em curso (`__gas.emCurso`) e o apoio ganhou `esperarServidor(page)`. Os outros
  testes de navegador foram lidos à procura do mesmo padrão (consulta assíncrona disparada e asserção logo depois): os
  demais já esperam um estado que depende da resposta.
- **Teste aleatório pronto para crescer.** `tests/apoio-fuzz.js` reorganizado num registro único: cada tipo de evento
  declara gerador e oráculo do efeito em `registrarTipo` (proposta, montagem, o que a correção muda, a especificação pelas
  linhas gravadas, os animais criados e o efeito) e cada tipo de importação o seu arquivo em `registrarImportador`; o
  sorteio, a correção, a correção para outro tipo, a correção pelo gravado, a memória e o oráculo só consultam os
  registros. Nada se perdeu: 24 sementes × 60 passos deram a mesma sequência de comandos e os mesmos desfechos antes e
  depois (as 16 fixas e mais 8). `tests/fase2.fuzz.test.js` confere que todo tipo e subtipo ativo do catálogo tem entrada e
  é aceito ao menos uma vez nas sementes fixas, que nenhuma entrada é de tipo inativo e que todo tipo importável tem
  arquivo: o tipo que ficar ativo sem a sua entrada falha no `npm test`. `FUZZ_SEMENTES` e `FUZZ_INICIO` continuam valendo.
- `docs/CONTRATOS.md`: seções 12, 19, 22 e 36, e a nova seção 37 (telas sob demanda).
- Execuções desta etapa, verificadas em Node e no Playwright deste repositório:
  - antes de mudar o código, `npm test` com 673 testes, 673 aprovados e 0 falhas (518 s);
  - no fim, `npm test` com 680 testes, 680 aprovados e 0 falhas (534 s), e `npm run ui:check` com 97 testes, 97
    aprovados e 0 falhas (235 s), página inicial com 406 KB de 450 KB e a importação com 47 KB de 150 KB;
  - `npm run ui:check` três vezes seguidas, sem falha (97 de 97 em cada, cerca de 230 s cada), antes de a mensagem da tela
    desconhecida deixar de citar o nome do arquivo (a última mudança de código, coberta pela execução final acima);
  - teste aleatório com 120 sementes novas × 100 passos (310000 a 310119): 6.227 comandos aceitos, 4.850 recusados,
    0 falhas;
  - a injeção da tela sob demanda no iframe do HtmlService continua a verificar na conta do dono (NV).

## 16/11/2026 — Fase 3, etapa E3.1 (pesagem e modo curral)

- **PESAGEM no motor, por um tratador só.** O tipo PESAGEM e o módulo PESAGENS ficaram ativos (`EventCatalog`: momento
  da pesagem, método, jejum, peso total e cabeças do lote; por animal, o peso e as observações). Individual, coletiva e por
  lote passam pelo mesmo caminho do `EventService` em todo comando — registro, retroativo, mesmo dia, correção (também a
  do substituto), estorno, importação e desfazer —: uma linha de PESAGENS por animal com a data do evento e a linha do
  animal com efeito 0 (um fato, que precisa caber numa permanência do animal no rebanho). Por lote, cada animal fica com a
  média (1 casa, MEDIA_LOTE) e as cabeças precisam bater com a lista. Peso fora de 0,1 a 2.000 kg ou com duas casas é
  recusado (RN-049); variação diária contra a pesagem anterior — ou, no retroativo, contra a seguinte — fora de −1,0 a
  2,0 kg/dia pede confirmação (PESO_IMPLAUSIVEL, RN-050), e a pesagem do animal já pesado no dia por outro lançamento
  também (POSSIVEL_DUPLICIDADE). O peso atual e a data da última pesagem continuam projeção.
- **Integridade.** PESAGENS conferida pela trava e pela verificação (`AuditService.conferirDominio_`): a data = a do
  evento e dentro da permanência (LINHA_DO_TEMPO), o momento da lista e igual em todo o lançamento, uma por animal, o peso
  na faixa e igual ao da linha do animal, a média do lote = total ÷ cabeças (COPIAS).
- **Desempenho no servidor** (`WeightService`, novo, puro): ganho, dias, GMD (3 casas) e variação (2 casas) entre
  pesagens, só entre métodos individuais e dentro da mesma permanência; intervalo abaixo de 28 dias sem GMD
  (DADOS_INSUFICIENTES, nunca zero, RN-052); GMD do período, por pasto (pelos dias em cada um), por categoria (a do início
  do intervalo) e de lote; projeção a partir da última pesagem com o GMD de referência, rotulada "Estimativa" (P10); peso
  ao nascer de referência só como ponto estimado da curva. Rota `peso.desempenho` (antes futura). A lotação e o peso médio
  do pasto em data já usavam a pesagem mais recente até a data, com a validade, e ganharam teste.
- **Telas.** `Weights.html` sob demanda (41 KB de 150 KB): o desempenho (filtros, indicadores, por pasto e categoria, as
  pesagens com o GMD de lote ou o motivo, curvas de até 5 animais) e o modo curral (brinco no teclado numérico, Enter,
  peso, Enter; contador do pasto e os que faltam; não encontrado como pendência; repetido; desfazer o último; fila no
  rascunho do aparelho e do servidor; envio em blocos de 20 com a chave guardada antes de sair; sem sinal, o bloco espera;
  resposta perdida conferida pela chave; aviso do servidor aceito na linha). A ficha ganhou o bloco de peso com a curva em
  SVG próprio (`UI.curvaPeso`: medidos, estimados, ao nascer, projeção tracejada e a tabela equivalente). O formulário, a
  revisão, o resultado, a correção pelo detalhe e o detalhe do evento conhecem a pesagem; a visão geral lista a pesagem do
  curral em andamento. A página inicial foi a 421 KB de 450 KB.
- **Aceitação.** `runAcceptanceTests` com o CT-05 inteiro (91 dias, 72,8 kg, 0,800 kg/dia, 24,27%; o intervalo de 10
  dias sem GMD; peso 0 recusado; 7,00 kg/dia com aviso) e o passo 3 do CT-10 (pesagem repetida no dia), que deixou de ser
  NAO_SE_APLICA; CT-17 com a pesagem no dia da venda (vale) e no seguinte (recusada) e CT-18 com a pesagem dos comprados, que segue válida na correção da compra e está entre os lançamentos que impedem a retirada. A base de demonstração ganhou 22
  pesagens coletivas de rotina (1.392 animais pesados), sem aviso: 401 comandos.
- **Teste aleatório.** Entrada PESAGEM no registro único (`tests/apoio-fuzz.js`), PESO_IMPLAUSIVEL na lista de avisos e o
  oráculo `REPLAY:PESO_ATUAL`. Com a PESAGEM no sorteio, a primeira identificação deixou de ser aceita nas 16 sementes
  fixas: o gerador da identificação sorteia o subtipo antes e a semente 57 entrou nas fixas (17).
- **A resposta dos outros tipos não mudou.** A primeira execução completa do `npm test` nesta etapa acusou 21 falhas: as
  varreduras de queda de `tests/unitofwork.adversarial.test.js` comparam a resposta inteira do reenvio, e a resposta de
  todo comando passara a levar `pesagem: null`. A chave `pesagem` agora só existe na resposta da PESAGEM; as outras duas
  falhas eram de comportamento novo (abaixo).
- **Testes que mudaram com o comportamento** (sem afrouxar): as listas de tipos e módulos ativos (`events`, `api`), os
  menus com Pesagens (`tests/ui/interface.test.js`, `tests/ui/sobdemanda.test.js`), o CT-10 fora do NAO_SE_APLICA e a
  ordem dos cenários (`acceptance`), o bloco de peso da ficha entregue, com o motivo de cada valor vazio
  (`tests/animals.test.js`), e o caso da PESAGEM no estorno e na correção de todo tipo ativo (`tests/estorno.test.js`,
  E2.7). Novos: `tests/pesagem.test.js` (12), `tests/pesagem.desempenho.test.js` (10) e
  `tests/ui/pesagem.test.js` (8, a 360 px, com a rede cortada e o reenvio).
- `docs/CONTRATOS.md`: seções 11, 12, 14, 15.2, 19, 21, 36 e 37, e a nova seção 38.
- Execuções desta etapa, verificadas em Node e no Playwright deste repositório:
  - `npm test` na primeira execução completa da etapa: 702 testes, 681 aprovados e 21 falhas (as da resposta acima e as
    duas de comportamento novo); depois do conserto, 703 testes, 703 aprovados e 0 falhas (582 s);
  - `npm run ui:check` com 105 testes, 105 aprovados e 0 falhas (240 s), página inicial com 421 KB de 450 KB, a
    importação com 47 KB e as pesagens com 41 KB de 150 KB;
  - teste aleatório com 120 sementes novas × 100 passos (330000 a 330119): 6.336 comandos aceitos, 4.733 recusados,
    0 falhas; depois do conserto da resposta, mais 120 sementes novas × 100 passos (340000 a 340119): 6.320 aceitos,
    4.727 recusados, 0 falhas;
  - a verificar na conta do dono: a tela sob demanda no iframe do HtmlService (NV, desde a etapa BASE), o teclado
    numérico e o rascunho no celular de verdade com sinal fraco, e o tempo real do Sheets com as pesagens da base de
    demonstração.

## 16/11/2026 — Fase 3, etapas E3.2 e E3.3 (insumos, protocolos e sanidade)

- **Cadastros.** `produto.salvar` e `protocolo.salvar` deixaram de ser rotas futuras (`HealthService`): produto com
  categoria, unidade de dose (que não muda depois do primeiro uso), embalagem, custo por unidade, doses e carência padrão,
  estoque controlado só quando pedido (PR-10, padrão N) e mínimo; protocolo com procedimento, sexo, faixa de idade,
  categoria e recorrência (uma vez, a cada N dias, campanha em meses do ano), antecedência e tolerância. O saldo
  (`PRODUTOS.estoque_atual`) é projeção dos movimentos vigentes, refeita pelo projetor e conferida pela trava.
- **ESTOQUE, por um tratador só.** Entrada (embalagens × quantidade por embalagem ou a quantidade na unidade; a compra é
  sempre um lançamento COMPRA_INSUMOS com parcelas, e o movimento de entrada só existe com o controle — decisão 16.9) e
  acerto (contagem pela diferença do saldo na data, perda, vencimento; só com o controle). Sem animais.
- **SANIDADE, por um tratador só.** Seis subtipos (vacinação, vermifugação, medicação, tratamento, exame, doença),
  individual e coletiva, com produto do cadastro, nome livre ou, na doença, sem produto. Dose por cabeça, por peso (pelo
  peso atual com a validade e o peso de referência da categoria) ou só o total do frasco; a dose de um animal pode diferir.
  O consumo e o custo nascem na aplicação (PR-11): a saída do estoque (a quantidade informada ou a soma das doses) e, com
  custo por unidade, um CUSTEIO sem parcela rateado aos tratados (por cabeça, ou pela dose de cada um na dose por peso),
  na conta da categoria do produto; o serviço pago no ato vira outro CUSTEIO com parcelas. Carência (fim = aplicação +
  dias) alimenta o RN-072 a partir da SANIDADE real, também quando a aplicação retroativa cobre uma venda para abate já
  gravada. Avisos: PRODUTO_VENCIDO, ESTOQUE_INSUFICIENTE (o menor saldo ao longo do tempo cai abaixo de zero; com a
  política BLOQUEIA, recusa — o estoque negativo é aviso ou bloqueio por parâmetro) e a duplicidade do mesmo produto no dia.
- **Agenda e alertas.** `sanidade.agenda`: as doses atrasadas e próximas por protocolo (e pela próxima informada sem
  protocolo), os animais em carência, a cobertura de cada protocolo e o custo sanitário do período; alertas
  SANITARIO_VENCIDO, SANITARIO_PROXIMO e EM_CARENCIA; `carencia_ate` na lista leve dos animais.
- **Integridade.** `AuditService.conferirInsumos_` (COPIAS, sem reparo): SANIDADE coerente com o payload, o produto, a
  carência e as alocações; a saída e o consumo iguais à quantidade; a entrada igual à compra; o acerto com um movimento;
  nenhum outro tipo com movimento ou lançamento com produto. A trava refaz e confere o saldo dos produtos que o comando
  toca.
- **Telas.** `Health.html` sob demanda (23 KB de 150 KB): agenda (com "Aplicar em N animais", que abre o lançamento com o
  protocolo, o produto, a dose, a carência e os animais pendentes), aplicações, produtos e estoque (cadastro pela folha,
  entrada e acerto) e protocolos. O Registro conhece os dois tipos (produto que sugere o padrão, revisão do servidor com a
  dose, o frasco, o estoque, o custo, a carência e a próxima); a ficha ganhou o bloco sanitário (F); o cartão da venda
  mostra a carência; o detalhe do evento e a correção (`previaSanidade_`, `previaEstoque_`) mostram e trazem o lançamento
  como foi digitado. A página inicial foi a 439 KB de 450 KB.
- **Aceitação.** CT-06 e o cenário SANIDADE (lote vencido e estoque insuficiente com aceite; carência na venda para abate
  dentro, no último dia e depois; protocolo de aplicação única) no `runAcceptanceTests`; a base de demonstração ganhou a
  vacina, o vermífugo e o protocolo semestral: 6 entradas de estoque, 6 vacinações e 9 vermifugações, sem aviso (422
  comandos, 3.154 aplicações), e saíram os manejos sanitários de `fora_desta_fase`.
- **Teste aleatório.** Entradas SANIDADE e ESTOQUE no registro único, os produtos e o protocolo na montagem (depois do
  rebanho de base, para não mudar os identificadores que as regressões fixas citam: a primeira montagem, com eles antes,
  fez falhar a regressão "estorno no período fechado de uma morte…", que cita crua a entrada do rebanho de base), os
  cadastros de produto e protocolo no meio da sequência, ESTOQUE_INSUFICIENTE e PRODUTO_VENCIDO nos avisos e na política e
  o oráculo global `REPLAY:ESTOQUE`. As 17 sementes fixas aceitam os seis subtipos e os dois do estoque.
- **Testes que mudaram com o comportamento** (sem afrouxar): listas de tipos e módulos ativos (`events`, `api`), o bloco
  sanitário entregue (`animals`), a SANIDADE real na venda em vez de linhas escritas à mão (`venda`), os dois tipos no
  estorno e na correção de todo tipo ativo (`estorno`), o saldo de estoque na projeção conferida (`integrity.fase2`), os
  cenários da aceitação, a Sanidade no menu e fora da página inicial (`telas.sobdemanda`, `tests/ui/interface.test.js`,
  `tests/ui/sobdemanda.test.js`; a rota de módulo não entregue passou a ser a da Reprodução). Novos: `tests/sanidade.test.js`
  (9), `tests/estoque.test.js` (6), `tests/sanidade.agenda.test.js` (5) e `tests/ui/sanidade.test.js` (4).
- `docs/CONTRATOS.md`: seções 1 (resumo), 11, 12, 14, 15.2, 19, 21, 22, 26, 28, 36 e 37, e a nova seção 39.
- Execuções desta etapa, verificadas em Node e no Playwright deste repositório:
  - `npm test` na primeira execução completa da etapa: 731 testes, 730 aprovados e 1 falha (a regressão do teste
    aleatório acima); depois de mover os produtos da montagem, 731 testes, 731 aprovados e 0 falhas (616 s);
  - `npm run ui:check` com 109 testes, 109 aprovados e 0 falhas (261 s), página inicial com 439 KB de 450 KB, a
    importação com 47 KB, as pesagens com 41 KB e a sanidade com 23 KB de 150 KB;
  - teste aleatório com 120 sementes novas × 100 passos (316000 a 316119): 6.404 comandos aceitos, 4.675 recusados,
    0 falhas; depois de mover os produtos para depois do rebanho de base, mais 120 sementes novas × 100 passos (317000 a
    317119): 6.470 aceitos, 4.640 recusados, 0 falhas;
  - a verificar na conta do dono: a tela de sanidade no iframe do HtmlService e o tempo real do Sheets com as 3.154
    aplicações da base de demonstração.

## 16/11/2026 — Fase 3, etapas E3.4 e E3.5 (reprodução, desmama, castração e ocorrência)

- **Estação de monta.** `estacao.salvar` deixou de ser rota futura (`ReproductionService`): nome único na propriedade,
  início, fim (no início ou depois), tipo MONTA_NATURAL, IA ou MISTA; a edição é auditada e mudar as datas não mexe nos
  registros já lançados (cada registro fica com a estação dele).
- **REPRODUCAO, por um tratador só.** Exposição do lote (as fêmeas e os touros na mesma lista; linha TOURO para cada touro;
  o touro único gravado em cada fêmea, nenhum com dois), cobertura (o touro do rebanho com a linha TOURO, o de fora sem),
  inseminação (o touro do sêmen, a partida, o tipo), diagnóstico em lote (positivo, negativo, duvidoso; a idade da gestação
  e a previsão informada só no positivo) e aborto; a estação conferida contra a data no lançamento novo; o macho fora da
  exposição recusado (RN-060); a fêmea jovem com aviso (RN-061); a despesa paga no ato em todos os subtipos.
- **Situação reprodutiva e previsão de parto.** A situação é o último fato (o duvidoso e a desmama não decidem), coerente
  com os partos da Fase 2. A previsão nos quatro níveis de 03b, seção 7.3 (informada; inseminação ou cobertura + 290;
  diagnóstico + 290 − idade; a janela da exposição), sempre rotulada como estimativa; alertas PARTO_PREVISTO e
  PRENHEZ_VENCIDA.
- **DESMAMA, CASTRACAO e OCORRENCIA.** A desmama da cria (nascida na fazenda ou que entrou abaixo da idade de desmama, DL-06),
  com o peso (a pesagem DESMAMA) e o pasto de destino (o movimento), a linha MATRIZ e o registro DESMAMA uma vez por mãe; a
  castração do macho inteiro (castrado e não mais reprodutor); a ocorrência com o tipo da lista e a descrição. As três com a
  despesa paga no ato (CUSTEIO rateado por cabeça).
- **Regras de manejo e trava.** Touro castrado, castração de fêmea ou repetida, desmama repetida e parto dentro da gestação
  de um diagnóstico positivo, numa função só (`ReproductionService.problemasDoAnimal`), conferidas antes e depois de todo
  comando (o problema do próprio lançamento é `VALIDATION`; o que ele quebra num lançamento gravado, `CONFLICT` com ele),
  pela verificação de integridade (`AuditService.conferirReproducao_`: colunas do registro coerentes com o tipo, cabeçalho
  igual entre as fêmeas, touro do lote, detalhe obrigatório) e pela trava; o registro reprodutivo só de fêmea também na
  GENEALOGIA.
- **Indicadores (07, seção 8.3).** `reproducao.indicadores`: por estação e por categoria, com numerador, denominador, n e
  "parcial" — prenhez (entre as diagnosticadas com a cobertura do diagnóstico abaixo de 90%), parição, natalidade, perda
  gestacional, desmama, mortalidade até a desmama (com o corte da idade padrão), IEP e idade ao primeiro parto; a forma
  anual sem estação (PR-07); denominador zero ou abaixo do mínimo → `null` com DADOS_INSUFICIENTES. Decisão desta etapa para
  quem saiu no meio da estação: antes de um diagnóstico conclusivo, fora do denominador da prenhez; antes do fim da janela sem
  desfecho, fora do da parição, da natalidade, da desmama e da perda; a vazia descartada continua. O exemplo de 07 (80
  expostas) e o de 09, RN-066 (40 expostas), conferidos número a número.
- **Telas.** `Reproduction.html` sob demanda (49 KB de 150 KB): fêmeas com a situação, a previsão, os alertas e os botões de
  registro para as escolhidas (no celular, o cartão sem link colado à marca de seleção); diagnóstico no tronco a 360 px no
  modelo do modo curral (brinco e resultado com Enter, `p90`, blocos de 20 com chave própria, rascunho no aparelho, sem
  sinal sem duplicar); indicadores; estações pela folha. A ficha ganhou o bloco G inteiro (o do macho mostra os lançamentos
  como touro e a castração). A rota extra `reproducao.matrizes` alimenta a lista. A página inicial ficou em 441 KB de 450 KB.
- **Aceitação.** Cenário REPRODUCAO no `runAcceptanceTests` (RN-060, RN-061, RN-064 e RN-066 de 09, seção 4.1, mais a
  desmama, a castração e a ocorrência); a base de demonstração ganhou as três estações de monta (exposição das fêmeas aptas
  com os touros e o diagnóstico 150 dias depois, sem aviso) e saiu delas de `fora_desta_fase`.
- **Teste aleatório.** Entradas REPRODUCAO (cinco subtipos), DESMAMA, CASTRACAO e OCORRENCIA no registro único, com o
  oráculo do efeito de cada uma (registro, linhas, touro, pesagem da desmama, mães, despesa rateada); o cadastro e a edição
  da estação no meio da sequência; os replays globais `REPLAY:SITUACAO_REPRODUTIVA` e `REPLAY:CASTRADO`. Com os tipos novos
  no sorteio, nenhuma das 17 sementes fixas aceitava uma exposição nem um diagnóstico de doença: entraram as sementes 8 e 1.
- **Testes que mudaram com o comportamento** (sem afrouxar): o bloco G entregue (`animals`, `nascimento`, `tests/ui/movimentos`),
  os tipos e módulos ativos (`events`, `api`, `telas.sobdemanda`, `tests/ui/interface`, `tests/ui/sobdemanda`; a rota de módulo
  não entregue passou a ser a do Financeiro), os tipos novos no estorno e na correção de todo tipo ativo (`estorno`), a lista
  de cenários e a base de demonstração (`acceptance`). Novos: `tests/reproducao.test.js` (8),
  `tests/reproducao.indicadores.test.js` (5), `tests/manejo.test.js` (4) e `tests/ui/reproducao.test.js` (2).
- `docs/CONTRATOS.md`: estado, seções 19 e 24, e a nova seção 40.
- Execuções desta etapa, verificadas em Node e no Playwright deste repositório:
  - `npm test` (execução completa final): 756 testes, 756 aprovados e 0 falhas (689 s); na primeira execução completa da etapa, 756 testes, 751 aprovados e 5 falhas (as expectativas antigas do bloco G parcial, os tipos novos sem entrada no teste aleatório e a rota extra ainda sem contrato), corrigidas como descrito acima;
  - `npm run ui:check` com 111 testes, 111 aprovados e 0 falhas (261 s), página inicial com 441 KB de 450 KB, a importação com 47 KB, as pesagens com 41 KB, a sanidade com 23 KB e a reprodução com 49 KB de 150 KB;
  - teste aleatório: as 19 sementes fixas × 60 passos: 631 comandos aceitos, 437 recusados, 0 falhas; 60 sementes novas
    × 60 passos (1 a 60), sem falha, para achar as sementes que cobrem os subtipos; 120 sementes novas × 60 passos (730000 a 730119): 3.850 comandos aceitos,
    2.701 recusados, 0 falhas;
  - a verificar na conta do dono: a tela de reprodução e o tronco no iframe do HtmlService e o tempo real do Sheets com as
    estações da base de demonstração.

## 16/11/2026 — Fase 3, etapa E3.7 (gráficos)

- **Kit de gráficos em SVG próprio (SP-08), em `Components`.** O desenho pede os gráficos em `Components` (01, seção 6.2), e
  a lista de includes do desenho não tem arquivo próprio para eles: o kit ficou lá, na página inicial, sem biblioteca nem
  CDN. `UI.grafico` desenha linha, barras (horizontais, uma série ou agrupadas, com o zero no meio para valor negativo) e
  barras empilhadas (o total do servidor na ponta); `UI.curvaPeso` passou para o mesmo quadro. Todo gráfico tem `<title>` e
  `<desc>` ligados por `aria-labelledby`, os eixos com a unidade ("Peso (kg)", "Ganho médio diário (kg/dia)", "Taxa (%)",
  "Custo (R$)", "Cabeças"), a escala "redonda" (`UI.escalaGrafico`), a dica e o `data-valor` em cada marca, a tabela
  equivalente ("Ver tabela") com o mesmo texto do rótulo e o estado vazio (`data-vazio`, ícone e texto) quando não há o que
  desenhar. Barras: o nome curto (mês, pasto de nome curto) à esquerda da barra, o longo em cima dela; contagem e centavos
  com o eixo sem fração ("0,5 cabeça" não existe). O desenho tem a largura útil da área (o texto de 12 px sai com 12 px a 360 px; antes, a 360 px, o SVG de 600
  unidades encolhia o texto para cerca de 6 px) e é refeito quando a tela muda de tamanho. Pizza e rosca não entraram: o
  desenho só pede linha e barras.
- **Consertos que o kit trouxe:** a amostra da legenda saía na cor do texto (as classes das séries só pintavam `fill` e
  `stroke`): agora a cor é a da série; 8 cores de série (eram 4), todas com contraste de 4,5:1 com o branco; o ícone do
  estado vazio dentro de um gráfico não é mais esticado (`.grafico-area svg`).
- **Servidor (`peso.desempenho`).** `evolucao`: o G5 de 07, seção 9 (a média das pesagens individuais de cada mês, com o n;
  o mês abaixo do mínimo fica null com o porquê; estimativa visual, média do lote e projeção nunca entram; pasto e categoria
  pela data da pesagem). `por_pasto[].por_categoria` e `sem_categoria`: as cabeças de cada categoria em cada pasto no fim do
  período (o gráfico do rebanho por categoria). Nada é gravado: é leitura.
- **Telas.** Pesagens (desempenho): peso médio de cada mês (linha), GMD por pasto, por categoria e de cada pesagem de lote
  (barras) e rebanho por categoria em cada pasto (empilhadas). Reprodução (indicadores): as taxas da estação e as quatro
  taxas por categoria (barras; "(parcial)" no nome; o "—" com o motivo e o n). Sanidade (agenda): cobertura por protocolo
  (barras) e custo sanitário por conta (empilhadas: atribuído aos animais e sem animal). Ficha: a curva com eixos, título e
  descrição. Início: os cinco gráficos com o eixo "Cabeças". Nenhum gráfico refaz conta: os números são os do servidor.
- **Testes.** Novos: `tests/graficos.test.js` (6: G5 número a número, as categorias de cada pasto, a escala, as regras
  estáticas — todo SVG pelo kit, title e desc, tabela equivalente, título e unidade em cada chamada, nenhuma conta nos
  gráficos das telas da Fase 3 — e o contraste das cores) e `tests/ui/graficos.test.js` (8: a 360 e a 1280 px, com a
  captura de cada tela, o componente, a ficha, o desempenho, os indicadores reprodutivos e a agenda sanitária: o SVG existe,
  tem título e descrição, os números do desenho são os da tabela e os do servidor, texto legível a 360 px, sem rolagem
  horizontal, e o redesenho quando a tela muda). Nenhum teste anterior mudou.
- `docs/CONTRATOS.md`: estado, seções 22, 37 e 38, e a nova seção 41.
- Execuções desta etapa, verificadas em Node e no Playwright deste repositório:
  - `npm test` (execução completa final): 778 testes, 778 aprovados e 0 falhas (851 s); na execução completa anterior, 776
    testes, 773 aprovados e 3 falhas, todas da etapa paralela dos importadores (o registro do teste aleatório sem os tipos
    importáveis novos, as recusas de `import.test.js` e o `importacao.modelo` de `telas.test.js`), que ela corrigiu; na
    primeira execução, antes desta etapa, 756 testes e 1 falha passageira (um arquivo de `src/` lido enquanto era gravado);
  - `npm run ui:check` com 122 testes, 122 aprovados e 0 falhas (295 s), página inicial com 447 KB de 450 KB (eram 441 KB:
    o kit de gráficos), as pesagens com 44 KB, a sanidade com 24 KB e a reprodução com 50 KB de 150 KB;
  - teste aleatório: nenhum tipo de evento novo nesta etapa (a mudança do servidor é só leitura); 100 sementes novas × 60
    passos (770000 a 770099): 3.131 comandos aceitos, 2.294 recusados, 0 falhas;
  - a verificar na conta do dono: os gráficos no iframe do HtmlService, no celular e no computador.

## 16/11/2026 — Fase 3, etapa E3.6 (importadores de manejo)

- **Quatro importadores novos no mesmo assistente.** PESAGENS, SANIDADE, REPRODUCAO e OCORRENCIAS entraram no
  `ImportService` com as mesmas 5 telas, os mesmos 10 passos, as mesmas chaves, a mesma reconciliação e o mesmo desfazer
  das importações da Fase 2: cada lançamento é planejado pelo tratador único do tipo (`planejarEventoImportado`) num
  ensaio em memória, com a trava de integridade no ensaio, nos blocos, na conclusão e no desfazer. Agora os dez tipos do
  enum `TIPO_IMPORTACAO` são importáveis.
- **Modelos de planilha.** Pesagens (data, momento, método, jejum, pesagem por lote com o peso total e as cabeças, peso de
  cada animal); sanidade (procedimento, produto do cadastro pelo nome ou nome sem cadastro, protocolo, lote, validade, modo
  e dose, quantidade do frasco, via, motivo, diagnóstico, carência, próxima, veterinário; dose e resultado do exame por
  animal); reprodução (registro, estação pelo nome, touro pelo brinco na data, pelo código ou pelo nome do animal de
  referência, sêmen, método, retirada; resultado, idade da gestação e previsão por fêmea; na exposição, os touros do lote
  nas linhas); ocorrências (tipo da lista e descrição). Leituras novas: produto, protocolo e estação pelo nome (o ativo vale
  sobre o desativado de mesmo nome; dois iguais ficam ambíguos), com a mensagem que diz onde cadastrar.
- **Agrupamento.** Sem o número do lançamento, a chave natural mais os campos opcionais do lançamento (`agrupamento.opcionais`
  no modelo): a mesma data, momento e método fazem uma pesagem coletiva; a mesma data, procedimento e produto, uma
  aplicação; a mesma data, registro, estação e touro, um lançamento reprodutivo; a mesma data, tipo e descrição, uma
  ocorrência com vários animais.
- **O animal pelo brinco na data** (lição da Fase 2): o dono do número em uso na data de cada lançamento, ou o código
  interno; testado com o brinco que trocou de animal no meio do ano.
- **Linhas idênticas e duplicidade (decisão desta etapa).** A linha repetida que identifica o animal fica DUPLICADA. O fato
  já gravado na base fica DUPLICADA (`EVENTO_JA_REGISTRADO`): a pesagem do animal na mesma data com o mesmo peso (de
  qualquer lançamento), a aplicação do mesmo procedimento com o mesmo produto, o mesmo registro reprodutivo, a ocorrência
  do mesmo tipo. Duas pesagens legítimas do mesmo animal no mesmo dia são dois lançamentos (números diferentes na coluna
  "Nº da pesagem"), e a segunda pede a confirmação de `POSSIVEL_DUPLICIDADE`, como no formulário; o mesmo animal duas vezes
  no mesmo lançamento é recusado com a dica da coluna. No manejo, a linha duplicada pela base sai do lançamento e as outras
  entram (cada linha é um fato); nas compras e vendas o lançamento continua entrando só inteiro.
- **Histórico anterior ao marco zero** (04, seção 6: pesagens, vacinações e a reprodução antigas contam para a curva, o
  histórico sanitário e a reprodução): os quatro tipos entraram em `EventService.HISTORICO_IMPORTADO`. No tratador único,
  valendo também para a correção do registro histórico: a aplicação antiga não baixa o estoque nem gera consumo (o estoque
  e o custo do insumo começam no marco zero), e a despesa paga no ato do manejo antigo nasce sem caixa, como a compra e a
  morte históricas. A verificação de integridade e a trava conferem isso (`conferirInsumos_`: `HISTORICO_ESTOQUE`,
  `HISTORICO_CONSUMO`). A pesagem antiga entra na curva e no peso atual e fica fora do GMD, com a explicação "Pesagem
  anterior ao marco zero…" (`WeightService`). A situação reprodutiva declarada na entrada passou a valer como o fato da
  data da entrada (`Timeline`): o diagnóstico de 2025 importado não desfaz a vaca declarada vazia no marco zero; sem
  situação declarada, o histórico decide (o replay do teste aleatório segue a mesma regra).
- **Registro gerado por linha** (03a, seção 5.5): a pesagem, a aplicação ou o registro reprodutivo; na ocorrência e no touro
  da exposição, a linha do animal no evento.
- **Desfazer.** As conferências do estorno, como nas importações da Fase 2; a correção de fora de um lançamento importado
  bloqueia até ser estornada. O desfazer da importação de ANIMAIS com manejo importado depois manda desfazer antes a
  importação que o trouxe (com o nome do arquivo).
- **Tela.** `Import.html`: os dez tipos em palavras; as opções lidas e os valores para todas as linhas em palavras (momento,
  método, procedimento e registro pelo rótulo do subtipo, modo da dose, resultado), o produto, o protocolo e a estação pelo
  nome; o texto das obrigatórias diz como o animal é achado e que o histórico da sanidade não mexe no estoque; o relatório
  final do manejo sem as pendências de animais criados e com o atalho para o módulo (pesagens, aplicações, fêmeas,
  lançamentos).
- **Testes que mudaram com o comportamento** (sem afrouxar): `import.eventos` e `import` (o tipo "de outra fase" deixou de
  existir: as pesagens são importáveis; o tipo desconhecido continua recusado), `telas` (os dez tipos do modelo), o replay
  da situação reprodutiva do teste aleatório (a regra da situação declarada). Novos: `tests/import.manejo.test.js`,
  `tests/ui/importacao-manejo.test.js`, a varredura de quedas do bloco de PESAGENS e de SANIDADE nas três primitivas
  (`unitofwork.adversarial`), os quatro importadores no teste aleatório com o oráculo do fato de cada linha importada e as
  sementes fixas 31 e 56 (com os tipos novos no sorteio, nenhuma das anteriores aceitava uma medicação nem uma primeira
  identificação).
- `docs/CONTRATOS.md`: estado, seções 18.2, 38, 39 e 40 e a nova seção 42; `README.md` e `docs/GUIA_DE_IMPLANTACAO.md`
  (os módulos de importação).
- **O que o teste aleatório achou nesta etapa:** na leva com o peso dos importadores de manejo aumentado (só no roteiro da
  leva), a semente 361048 corrigiu pelo formulário uma ocorrência histórica importada pondo a despesa paga no ato: o sistema
  gravou a despesa sem caixa (a regra nova do histórico), e o oráculo do efeito ainda esperava as parcelas. O oráculo da
  despesa do manejo e o do serviço pago na sanidade passaram a seguir a regra (o histórico sem parcela e SEM_CAIXA; a
  aplicação histórica sem saída nem consumo), e o caminho ganhou um teste fixo em `tests/import.manejo.test.js`.
- Execuções desta etapa, verificadas em Node e no Playwright deste repositório:
  - `npm test` (execução completa final): 778 testes, 778 aprovados e 0 falhas (786 s); na primeira execução completa
    depois do código, 777 testes, 777 aprovados e 0 falhas; antes de começar, 756 testes, 756 aprovados;
  - `npm run ui:check`: 122 testes, 122 aprovados e 0 falhas; página inicial montada com 447 KB de 450 KB; sob demanda,
    Import com 48 KB de 150 KB;
  - teste aleatório: as 21 sementes fixas × 60 passos: 699 comandos aceitos, 479 recusados, 0 falhas; 120 sementes novas
    × 60 passos (360000 a 360119): 3.854 aceitos, 2.650 recusados, 0 falhas; 120 sementes novas × 80 passos com os
    importadores de manejo mais frequentes (361000 a 361059 e 362000 a 362059): 5.176 aceitos, 3.561 recusados, 1 falha (a
    do oráculo, acima; a semente refeita depois do conserto passa), e 141 linhas de manejo importadas conferidas pelo
    oráculo da conclusão (pesagens 38, sanidade 15, reprodução 39, ocorrências 49);
  - varredura de quedas do bloco de PESAGENS e de SANIDADE nas três primitivas: 6 testes, 6 aprovados;
  - a verificar na conta do dono: a importação de planilhas grandes de pesagens (milhares de linhas) no tempo real do
    Sheets e a tela de importação no iframe do HtmlService.

## 16/11/2026 — Fase 3, etapa ACEITAÇÃO (nível 2, demonstração, jornada e mapa RN)

- **`runAcceptanceTests` com os cenários da Fase 3**, pela `Api` na base de teste temporária, retomáveis e no relatório JSON:
  CT-05 e CT-06 (já entregues nas etapas E3.1 e E3.3), SANIDADE ampliado (a carência de RN-072 também na `sanidade.agenda`
  — no dia, no último dia e livre no seguinte —, o aceite da carência gravado com a venda para recria e o exemplo de 05,
  seção 4.7, com a bezerra nascida no cenário: fora antes dos 3 meses, elegível e em dia aos 3, próxima com o vencimento aos 8
  meses, cumprida depois da aplicação), o cenário novo ESTOQUE (o exemplo de 03a, seção 4.7: entrada por embalagem, compra
  de insumo no caixa e sem rateio, consumo de R$ 54,00 sem caixa rateado a R$ 1,80 por animal, perda, contagem e o estorno
  da aplicação que devolve as doses; saldo = soma dos movimentos vigentes) e REPRODUCAO com os desfechos da estação (aborto,
  morte de cria e desmama: desmama 75,0%, mortalidade até a desmama 3,2%, perda gestacional 3,1% parcial, sem mudar as taxas
  de RN-066). Todos terminam em `sistema.integridade` sem erro.
- **Base de demonstração completa da Fase 3** (semente fixa, só por comandos, nenhuma recusa nem aviso aceito; 410
  comandos, 304 ativos): os partos saem das três estações de monta (a fêmea exposta emprenha no plano e pare na janela da
  estação, com intervalo mínimo entre partos; o diagnóstico 150 dias depois é positivo para a que emprenhou); a desmama é o
  evento DESMAMA com o pasto de destino e o peso de cada bezerro (16 lançamentos, 270 bezerros), no lugar das transferências
  do dia da desmama; castração dos garrotes inteiros do marco zero com a visita paga à veterinária e rateada, e dos machos
  desmamados que ficam na recria (41 animais); 5 ocorrências do curral; as vermifugações pelo protocolo novo da recria (8 a
  30 meses, 120 dias) e as vacinações pelo semestral; 21 pesagens coletivas com 1.237 pesos. As vendas de vacas e novilhas
  do terceiro ano saíram em duas levas (D0+780 e D0+900; D0+800 e D0+950), e o gerador recusa o plano que cortaria um parto
  de estação encerrada (viraria perda gestacional sem ter havido perda). A conferência final passou a ler do servidor e conferir com a faixa do plano o GMD do
  rebanho (0,3 a 0,8 kg/dia), a prenhez de cada estação (70% a 98%), as taxas das estações encerradas e a cobertura dos
  protocolos (pelo menos 80%), e põe esses números no relatório (`demonstracao.manejo`): na conta do dono, a própria
  execução mostra se o manejo da demonstração saiu plausível. Na execução desta etapa: GMD 0,437 kg/dia (n 400); estações
  com prenhez de 93,6%, 92,2% e 90,0% (a terceira, parcial); cobertura de 91,1% (vacina) e 89,6% (vermifugação).
- **`tests/jornada.fase3.test.js`**: um ano de manejo só pela `api()` (insumos, protocolos, estações, pesagens, sanidade,
  estoque, reprodução, desmama, castração, ocorrências, carência na venda, pesagem importada, correções e estornos), com o
  inventário por pasto em várias datas, o peso e o GMD de cada animal da recria, os indicadores da estação, a agenda, o
  estoque e o custo sanitário conferidos contra um modelo independente; projeção = reconstrução e invariantes depois de cada
  comando; integridade sem erro no fim.
- **`tests/regras.fase3.test.js`**: o mapa RN → teste verificável de 05, seções 2.7 a 2.9 (RN-049 a RN-066) e do algoritmo
  4.7 — cada teste citado existe; as RN que o mapa da Fase 2 deixou para a Fase 3 têm lugar; cada caso da Fase 3 de 09, seção
  4.1, tem o passo no cenário do `TestRunner` e o teste do nível 1 — e os testes das RN sem caso próprio: RN-051 em todo
  caminho (PESAGENS só cresce), RN-053 (projeção, média calculada e carcaça nunca viram pesagem), RN-058 pelos quatro
  critérios da elegibilidade e RN-065 com a situação vinda dos registros da Fase 3.
- **Conserto num teste**: a conferência das aplicações da demonstração filtrava SANIDADE por uma coluna que não existe
  (`procedimento`; a coluna é `tipo_procedimento`): a checagem das vacinações passava sem conferir nada e a das
  vermifugações falhava. Agora confere as duas, com a contagem mínima de cada uma. `tests/acceptance.test.js` também
  confere que os números de `demonstracao.manejo` são os das rotas e que um GMD fora da faixa (a conta do servidor errada)
  derruba a conferência da demonstração, que a execução seguinte refaz. `tests/regras.fase2.test.js`: o nome do teste de
  aceitação citado no mapa (Fases 1 a 3).
- `docs/CONTRATOS.md`: estado e seção 21 (cenários da Fase 3, composição da demonstração, `demonstracao.manejo`, testes);
  notas nas seções 39 e 40. `docs/GUIA_DE_IMPLANTACAO.md`, seção 6: os cenários da Fase 3 e a demonstração com o manejo.
- Nenhum tipo de evento novo nem mudança no motor nesta etapa (só `TestRunner` e testes).
- Execuções desta etapa, verificadas em Node e no Playwright deste repositório:
  - `npm test` (execução completa final): 784 testes, 784 aprovados e 0 falhas (650 s); na primeira execução desta
    retomada, 784 testes, 783 aprovados e 1 falha (a da coluna, acima);
  - `npm run ui:check`: 122 testes, 122 aprovados e 0 falhas (272 s); página inicial montada com 447 KB de 450 KB; sob
    demanda, Import 48 KB, Weights 44 KB, Health 24 KB e Reproduction 50 KB de 150 KB;
  - teste aleatório: 120 sementes novas × 60 passos (880000 a 880119): 3.892 comandos aceitos, 2.620 recusados, 0 falhas;
  - a verificar na conta do dono: os cenários da Fase 3 e a base de demonstração (cerca de 410 lançamentos, em várias
    execuções) com o tempo real do Sheets.

## 16/11/2026 — Fuzz das Fases 1 a 3, passada 1 (gerador da Fase 3 e oráculos novos)

- **Lacunas do gerador** (leitura de `tests/apoio-fuzz.js`): os tipos da Fase 3 tinham entrada, mas o modo curral e o
  tronco em blocos com reenvio nunca eram mandados; a dose por kg só era conferida como positiva; o controle de estoque
  quase nunca alternava; havia um protocolo só e a agenda não era consultada; a estação de monta quase sempre recusava a
  data; o parto nunca era da prenhe nem corrigido depois do diagnóstico; as interações com a Fase 2 (venda na carência,
  aplicação retroativa sobre a venda, pesagem e diagnóstico de quem saiu, estorno da compra de insumo já consumido) só
  por acaso; o arquivo de sanidade sem carência, próxima e dose por kg; nenhum oráculo para a agenda, o GMD, os
  indicadores e as consultas de manejo.
- **Gerador ampliado**: o curral e o tronco (`gerarLida`: blocos com a chave própria `lida:<passo>:<n>`, bloco sem sinal,
  reenvio com a mesma chave, conferência por `operacao.status`, aviso aceito na linha, peso substituído, animal repetido
  no bloco, "terminar"); as interações (`gerarInteracao`: venda na carência para abate e para recria, também importada;
  aplicação retroativa e importada com carência sobre a venda; pesagem, aplicação, ocorrência, diagnóstico e aborto de
  quem saiu; saída corrigida para antes da pesagem ou do registro reprodutivo; parto da prenhe, parto corrigido ou
  estornado depois do diagnóstico, aborto; estorno e correção para menos da compra de insumo consumido; desmama das
  crias; castração do touro do lote; dose por kg; reprodução dentro e na borda da estação); o estoque ligado e desligado
  (`estoqueLiga`); o protocolo novo (intervalo, aplicação única, campanha, faixa de idade, sexo) e editado na recorrência;
  a aplicação com o protocolo do mesmo procedimento; o arquivo de sanidade com carência, próxima e dose por kg.
- **Oráculos novos**: a chave do bloco (reenvio gravado = duplicado com o mesmo evento; `operacao.status` CONFIRMADA ou
  INEXISTENTE, pelo que o sistema gravou); a dose por kg exata pelo peso vigente na data e o rateio do consumo pela dose;
  os avisos de transição em todo caminho (`oraculoAvisosDeTransicao`: estoque controlado abaixo de zero e mais baixo que
  antes → ESTOQUE_INSUFICIENTE com a política; venda que passa a estar na carência → CARENCIA_ATIVA, com a política na
  venda para abate; também no bloco importado e no desfazer); a agenda sanitária e o GMD por modelos independentes; os
  indicadores reprodutivos de cada estação (expostas contadas, taxas nunca zero sem denominador) e as consultas de
  manejo; `COBERTURA` conta o que cada oráculo novo conferiu, e as sementes fixas exigem cada um (a semente 262 entrou).
- **Medidas** (mutações numa cópia do projeto): sem o aviso de estoque e com a dose em duas casas, 20 de 32 sementes
  falham; sem a carência contra a venda gravada, 1 de 40; com a idade mínima do protocolo contada errado, 2 de 24.
- **Achados**: nenhum defeito do sistema. No modelo do teste, um (semente 7106): no período fechado, o pedido aceito de
  volta sem a justificativa do aviso para antes da trava, e a simulação chega à trava; o oráculo da simulação passou a
  aceitar esse par. Caso em `tests/fase3.fuzz.regressoes.test.js` (novo).
- `docs/CONTRATOS.md`: estado e seção 36 (passada 1 das Fases 1 a 3). Nenhuma linha de `src/` mudou nesta etapa.
- **Retomada** (o contêiner reiniciou com a passada quase pronta; o gerador e `src/` ficaram como estavam): conferido, pela
  leitura de `tests/apoio-fuzz.js` e pelas contagens da leva final, que cada item da lista é mandado e aceito ao menos uma
  vez (cada tipo e subtipo; curral e tronco em blocos, com reenvio e conferência da chave; dose por kg; estoque ligado e
  desligado; protocolo e agenda; estação com diagnóstico, parto e aborto; desmama; castração; importadores de manejo e
  desfazer; venda na carência, pesagem de quem saiu, diagnóstico da fêmea que saiu, parto corrigido depois do
  diagnóstico, estorno da compra de insumo consumido), salvo a venda levada para a véspera da pesagem ou do parto, que a
  regra recusa (FORA_DA_PERMANENCIA). As 24 recusas da trava em 160 sementes da leva são todas de regras que ela guarda por
  desenho (castração repetida, registro reprodutivo de quem passaria a macho, pasto desativado, mãe de cria desmamada).
- Execuções desta passada, verificadas em Node e no Playwright deste repositório:
  - teste aleatório, `FUZZ_PASSOS=100`: 1.640 sementes novas na passada, sem falha do sistema (1.240 antes da retomada,
    das quais a leva 950000 a 950499 com 27.297 aceitos, 17.064 recusados e 0 falhas); a leva nova final, depois da
    retomada: 400 sementes (970000 a 970399), 22.618 comandos aceitos, 13.390 recusados, 0 falhas;
  - `npm test`: 785 testes, 785 aprovados e 0 falhas (607 s); as 22 sementes fixas de 60 passos: 706 aceitos, 451
    recusados, 0 falhas;
  - `npm run ui:check`: 122 testes, 122 aprovados e 0 falhas (264 s); página inicial montada com 447 KB de 450 KB; sob
    demanda, Import 48 KB, Weights 44 KB, Health 24 KB e Reproduction 50 KB de 150 KB.

## 17/11/2026 — Fuzz das Fases 1 a 3, passada 2 (preparo das interações, interações novas e oráculos novos)

- **Lacunas do gerador** (leitura de `tests/apoio-fuzz.js` e contagens de 30 sementes com o gerador da passada 1): cerca
  de 70% das interações sorteadas voltavam vazias (a reprodução na estação foi aceita 1 vez em 30 sementes, a venda na
  carência nenhuma); a venda e a aplicação corrigidas para a carência, o consumo acima do estoque, o acerto retroativo, o
  parto da não prenhe, a mãe em volta do parto, a cria ao pé e a desmama com a venda, a pesagem fora da permanência, a
  importação de manejo de quem saiu e a estação com registros mudada no cadastro nunca eram montadas; o produto nunca era
  criado; os parâmetros da Fase 3 nunca mudavam; a categoria não tinha peso de referência; a estação só mudava o fim; o
  estoque não era corrigido pelas linhas gravadas; a campanha ficava fora do modelo da agenda e todo protocolo nascia
  "hoje" (relógio fixo); a cria ao pé não tinha replay; nenhuma correção era conferida tempo depois do registro.
- **Gerador ampliado** (`tests/apoio-fuzz.js`): o preparo de cada interação (`preparoDe`, com a interação pendente que
  volta logo) e o negócio sem erro de propósito nas vendas delas (`negocioLimpo`); nove interações novas; o produto novo
  nas cinco categorias; a categoria com peso de referência; a estação editada no início, no nome, no tipo e na
  propriedade; o protocolo de campanha mais frequente, com tolerância e meses editados; oito parâmetros da Fase 3 no meio;
  o relógio do pedido (`relogio`: a vermifugação de campanha `@q:campanha` da montagem cadastrada no marco zero e metade
  dos protocolos novos num dia do passado); `doGravado` do ESTOQUE (`specDoGravado` aceita o lançamento sem linha de
  animal); a ação `correcaoTardia`.
- **Oráculos novos**: a campanha no modelo da agenda (a perdida devida até abrir a janela da seguinte); `REPLAY:CRIA_AO_PE`
  pelas linhas cruas; a correção sem mudança, mais tarde, de um lançamento de manejo (de preferência com o cadastro que ele
  usa mudado depois) é aceita, salvo as recusas que o que mudou no meio explica por desenho. As sementes fixas exigem as
  quatro contagens novas (`tests/fase2.fuzz.test.js`; as 22 sementes cumprem sem mudar a lista).
- **Medidas** (mutações numa cópia do projeto): a campanha perdida esquecida, 30 de 30 sementes falham; a cria ao pé que
  não sai com a desmama, 6 de 30 (a integridade não vê); o cadastro do original deixando de valer na correção, 6 de 30.
- **Achados**: nenhum defeito do sistema. No modelo do teste, dois, da correção tardia: a mesma chave com outro conteúdo
  copiava a marca dela (semente 1210049) e o acerto de estoque do produto com o controle desligado depois é recusado por
  `PRODUTO_SEM_ESTOQUE`, como manda o desenho (semente 1320022). Casos em `tests/fase3.fuzz.regressoes.test.js`.
- Execuções: 1.600 sementes novas × 100 passos; a leva final com o gerador final, depois dos consertos do modelo, 500
  sementes (1400000 a 1400499): 29.681 aceitos, 16.499 recusados, 0 falhas; mais 160 contadas (1500000 a 1500159), 0 falhas.
- `docs/CONTRATOS.md`: estado e seção 36 (passada 2 das Fases 1 a 3). Nenhuma linha de `src/` mudou nesta etapa.
- Verificado no fim: `npm test`, 787 testes, 787 aprovados e 0 falhas (671 s), com as 22 sementes fixas de 60 passos (747
  aceitos, 435 recusados, 0 falhas); `npm run ui:check`, 122 testes, 122 aprovados e 0 falhas (267 s), página inicial com
  447 KB de 450 KB; sob demanda, Import 48 KB, Weights 44 KB, Health 24 KB e Reproduction 50 KB de 150 KB.

## 17/11/2026 — Fase 3, conserto da revisão (29 achados: 14 altos, 10 médios e 5 baixos)

Cada achado tem teste por caminho, que falha com o `src/` de antes do conserto e passa agora (conferido rodando os testes
novos sobre uma cópia com o `src/` anterior). Os testes ficam em `tests/revisao.fase3.motor.test.js`,
`tests/revisao.fase3.regras.test.js`, `tests/revisao.fase3.zootecnia.test.js` e `tests/ui/revisao.fase3.test.js`. Todos os
29 foram corrigidos; os achados 3 e 6 são o mesmo defeito, visto por duas lentes. Contratos em `docs/CONTRATOS.md`, seção 43.

- **Fato congelado na correção** (achados 3, 6 e 7; `EventService`, no tratador único, o que vale para a correção, a correção
  do substituto, a simulação e o estorno da correção): a aplicação corrigida com o mesmo produto usa o custo unitário da
  saída do original e a conta do consumo dele. A próxima aplicação proposta pelo protocolo usa o intervalo gravado no payload
  (`intervalo_protocolo_dias`), conferido pela verificação. A entrada de estoque corrigida usa o fator do payload do original
  e grava o movimento se o original o tinha.
- **Custo em dobro** (achado 4): o produto do cadastro com custo pago também no ato numa conta de insumo é recusado
  (`CUSTO_EM_DOBRO`) no registro, na simulação e na correção, e a ajuda do campo diz o caminho.
- **Integridade e trava** (achados 8, 13 e 14): a cópia do peso das pesagens de entrada, compra, venda e parto entra na
  verificação (COPIAS, sem reparo). O saldo do insumo entra na quarentena da fonte quebrada: o comando que movimenta o produto
  é recusado, e a conclusão e o desfazer da importação seguem sem regravar o saldo. A faixa da idade da gestação pelo
  parâmetro sai da verificação e fica só no motor; a correção que mantém a idade do original é aceita.
- **Indicadores na data** (achados 1, 2 e 9; `Timeline.reproducaoEm`): a situação e a marca de descarte na data D, pela
  regra da projeção, servem a projeção, a lista de fêmeas e os indicadores. Os indicadores da estação usam só os fatos até
  D. A natalidade anual não passa de 100% por uma marcação posterior.
- **GMD do curral** (achado 5): a resposta do registro traz o GMD pela conta da ficha, ou vazio com o porquê. A linha do
  curral mostra só o ganho e os dias no intervalo curto.
- **Agenda** (achado 10): a aplicação com protocolo cumpre a pendência sem protocolo do mesmo produto.
- **Curral e tronco** (achados 11, 12, 17 e 22): a recusa fica na linha (ERRO, motivo, "Corrigir" e "Tirar") ou na área de
  status. O bloco é criado na hora de sair, e nenhuma linha fica presa num bloco que não saiu. O tronco não diz que
  "substitui" a fêmea já gravada. O curral com data passada usa a posição do servidor (`inventario.elegiveis`).
- **Motor, médios e baixos** (achados 15, 16, 17, 23, 24, 25, 26 e 29): a lista "Animais" do desempenho segue o filtro.
  Ligar o controle de estoque com saldo negativo pede confirmação e manda acertar pela contagem, e o aviso de estoque não
  manda lançar de novo a compra já paga. Há aviso `POSSIVEL_DUPLICIDADE` por animal na reprodução, na sanidade e na
  ocorrência, com a chave da importação. A venda histórica não confere carência, nas duas ordens de importação. A resposta
  do `animal.editar` traz a carência, e a falta da aba é erro (INTERNAL). A mãe trocada com desmama vigente recebe o caminho
  da solução. O lote de pesagem não é duplicado pela pesagem individual, e o lote em parte fica com `LOTE_EM_PARTE`. O GMD
  do período explica por que nenhum intervalo conta.
- **Telas, médios e baixos** (achados 18 a 21, 27 e 28): o gráfico do ganho de lote tem um item por lançamento, e o das
  taxas, um item por categoria, com "(parcial)" no valor. A lista de aplicações mostra o produto ou o diagnóstico vindos do
  servidor. O rascunho do tronco aparece no Início. A ficha com versão nova oferece "Recarregar a página". O total de
  expostas ou inseminadas e a cobertura do diagnóstico vêm do servidor.
- **Teste aleatório** (`tests/apoio-fuzz.js`): na correção, o oráculo do efeito da SANIDADE e do ESTOQUE espera o custo,
  a conta, o intervalo do protocolo, o fator e o movimento do original, e a saída com o custo congelado. O oráculo
  `oraculoEfeitoCongelado` confere a correção tardia sem mudança. O preparo dela agora revê o custo ou a categoria do produto,
  o intervalo do protocolo, ou o fator e o controle de estoque do produto de uma entrada, e a correção que vem logo é a do
  lançamento preparado (`sis.tardiaAlvo`). O gerador de cadastro muda também a categoria e o fator. A agenda segue o modelo
  novo sem protocolo. O frasco pago no ato vai à conta Vacinas (os de 333,33 e de 99,99 em duas vezes), com o oráculo do
  aceite (nunca em dobro) e o da recusa (`CUSTO_EM_DOBRO` só com o produto do cadastro numa conta de insumo). As 22 sementes
  fixas continuam cumprindo todas as contagens exigidas.
- **Medidas** (mutações numa cópia do projeto, 40 sementes de 100 passos, 1820000 a 1820039): sem o custo e a entrada
  congelados na correção, 6 de 40 sementes falham (1 de 40 antes do preparo novo); sem a recusa do custo em dobro, 2 de 40.
- **Achados do teste aleatório**: nenhum defeito do sistema. No modelo, um: o oráculo do efeito da entrada esperava o
  controle de estoque de agora na correção (semente 1800003), e foi corrigido para o desenho do achado 7.
- Execuções do teste aleatório: 20 sementes de prova (1800000 a 1800019), com a falha do modelo acima; 300 sementes novas ×
  100 passos com o gerador intermediário (1810000 a 1810299): 17.936 aceitos, 9.739 recusados, 0 falhas; e a leva final,
  com o gerador final, 300 sementes novas × 100 passos (1830000 a 1830299): 17.874 aceitos, 9.877 recusados, 0 falhas.
- Testes anteriores ajustados ao contrato novo, sem enfraquecer: `tests/estoque.test.js` (ligar o controle com saldo
  negativo pede a confirmação), `tests/pesagem.test.js` (a resposta traz `gmd_motivo` e `gmd_explicacao`),
  `tests/reproducao.test.js` (o resumo traz `expostas_ou_inseminadas`) e `tests/ui/graficos.test.js` (a taxa parcial leva
  "(parcial)" junto do valor do servidor, e o teste exige que o cenário tenha uma).
- Verificado no fim: `npm test`, 809 testes, 809 aprovados e 0 falhas (638 s), com as 22 sementes fixas de 60 passos (741
  aceitos, 439 recusados, 0 falhas); `npm run ui:check`, 135 testes, 135 aprovados e 0 falhas (271 s), página inicial com
  448 KB de 450 KB; sob demanda, Import 48 KB, Weights 48 KB, Health 24 KB e Reproduction 52 KB de 150 KB.

## 17/11/2026 — Fase 3, DOCUMENTAÇÃO DE ENTREGA (E3.1 a E3.7 e §20)

Só documentos, conferidos contra o código, e dois comentários de código desatualizados (nenhum comportamento mudou): o
título da lista de cenários em `src/TestRunner.js` ("Fases 1 e 2" → "Fases 1 a 3") e o número de comandos da base de
demonstração no cabeçalho de `scripts/medir-trava.js` (391 → 430, o que `npm run trava:medir` contou nesta etapa: média de 121,3 ms por comando no Node, 29% na trava).

- `docs/RELATORIO_FASE3.md` (novo), com a estrutura e a regra de honestidade do relatório da Fase 2: entregas E3.1 a E3.7
  e as transversais (telas sob demanda, aceitação, trava e teste aleatório), com arquivos, testes e estado; contagens reais
  de `npm test` e `npm run ui:check`, por arquivo (os novos e alterados rodados sozinhos; todos conferidos pelo
  registrador); o tamanho da página inicial e de cada tela sob demanda; os cenários da Fase 3 por nível; o que só o dono
  pode executar (PR-06, PR-07, PR-10, PR-11, produtos e protocolos com o veterinário, o modo curral no curral, as telas sob
  demanda no app real, `runAcceptanceTests` com os 23 cenários); decisões; limitações; o teste aleatório (5.100 sementes
  novas na fase, por etapa, 0 falhas do sistema e 5 do modelo do teste) e a revisão independente (29 achados por lente e
  gravidade, todos corrigidos, e o balanço: convergência não demonstrada); o veredito no modelo de 09, seção 10.
- `docs/GUIA_DE_IMPLANTACAO.md`: título das Fases 1 a 3; 38 arquivos (24 `.gs`, 13 `.html`); as tabelas da seção 3 com o
  `WeightService`, as telas `Weights`, `Health` e `Reproduction` (carregadas sob demanda), o `Index` sem a importação e as
  dependências de hoje (tiradas do código); a seção 11.2, atualização para a Fase 3 (backup, enviar o código, `setup` — o
  esquema não muda, e a verificação passa a conferir a cópia do peso das pesagens antigas —, aceitação, o que conferir no
  app, as quatro premissas, como voltar atrás) e o roteiro do modo curral e do diagnóstico no tronco.
- `README.md`: estado das Fases 1 a 3, o que a Fase 3 acrescenta, estrutura e as contagens da última execução.
- `docs/CONTRATOS.md`: conferido por amostra contra o código (a superfície pública de cada namespace e as 65 rotas de
  `Api.rotas()`: 51 canônicas e 14 extras, todas citadas); acrescentadas as funções públicas que não estavam citadas
  (`WeightService.gmdLote` e `origemDaPesagem`; cinco do `HealthService`; oito do `ReproductionService`; os `salvar…(ctx,
  pedido)` de lista, categoria, parceiro e propriedade). Nenhum contrato mudou.
- Documentos da Fase 0 (permitido nesta etapa), onde a implementação contrariou ou estendeu o texto:
  - `00-desenho-base.md`, seção 8, e `08-ux-ui.md` (resumo, seções 5 e 6): o modo curral sai em blocos de até 20 animais,
    cada um um evento com chave própria, e não num evento único ao final (decisão da E3.1: o que já foi pesado não se perde
    quando o sinal cai no meio); entregue para a pesagem e, no mesmo padrão, para o diagnóstico no tronco; a sanidade no
    formulário comum com a revisão pelo servidor; a desmama e a identificação no formulário comum; o que não entrou dentro
    do curral ("Todos do pasto" em grade e "Colar brinco;peso"); as idas ao servidor da pesagem e da vacinação.
  - `01-arquitetura.md`, seção 6.2: a página inicial e as telas sob demanda (risco R-31), com os dois orçamentos; o modo
    curral e o tronco em `Weights` e `Reproduction`, não em `Components`.
  - `10-plano-de-implementacao.md`: seção 4, os arquivos que a Fase 3 também tocou; seção 8, uma linha por entrega E3.1 a
    E3.7 com o estado real e uma linha aberta para a validação na conta do dono; a nota do E2.6 (o modo curral da
    identificação não chegou com a pesagem).
  - `11-riscos-e-premissas.md`: R-08 (gráficos SVG próprios, sem CDN), R-14 (indicadores sem valor com o motivo, n,
    parcial, estimativas rotuladas), R-23 (rascunho e blocos com chave no curral e no tronco), R-24 (o que a Fase 3 fez e
    o modo curral que faltou), R-30 (a identificação), R-31 (as telas sob demanda adotadas: 448 KB de 450 KB na página
    inicial, a contingência NV); PR-06, PR-07, PR-10 e PR-11 entregues com o padrão, confirmação pendente; a tabela de
    decisões.
- Verificado no fim desta etapa: `npm test`, 809 testes, 809 aprovados e 0 falhas (598 s), com as 22 sementes fixas de 60 passos (741 aceitos, 439 recusados, 0 falhas); `npm run ui:check`, 135 testes, 135 aprovados e 0 falhas (268 s), página inicial com 448 KB de
  450 KB (sobram 2.511 bytes); sob demanda, Import 48 KB, Weights 48 KB, Health 24 KB e Reproduction 52 KB de 150 KB. Os 32
  arquivos de teste novos ou alterados na Fase 3, mais `static` e `revisao4.interface`, rodados sozinhos (375 testes, 0
  falhas), e os 9 de navegador novos ou alterados (67 testes, 0 falhas); a contagem dos 98 arquivos conferida pelo
  registrador. No começo da etapa, antes de qualquer mudança, as duas suítes tinham dado o mesmo (809 e 135, 0 falhas).
  Nada validado na conta do dono.

## 17/11/2026 — Fase 3, conserto da revisão (rodada 2: 25 achados, 8 altos, 15 médios e 2 baixos)

Cada achado tem teste por caminho que falha com o `src/` de antes da rodada (conferido rodando os testes novos sobre uma cópia
do commit `e056bf6`: os 14 de Node e os 10 de navegador falham lá) e passa agora. Os testes ficam em
`tests/revisao2.fase3.motor.test.js`, `tests/revisao2.fase3.zootecnia.test.js` e `tests/ui/revisao2.fase3.test.js`. Os 25
foram corrigidos; seis grupos são o mesmo defeito visto por mais de uma lente (1 e 4; 2 e 5; 6 e 11; 13 e 21; 15 e 23; 7, 16
e 22): 18 distintos.
Contratos em `docs/CONTRATOS.md`, seção 44.

- **Dose por peso congelada na correção** (achados 1 e 4; `EventService.doseDoOriginal_`): corrigir outro campo da aplicação por
  peso (o veterinário, o lote) mantém a dose gravada de cada animal, a saída, o custo e o saldo, mesmo com a pesagem lançada
  depois ou o peso de referência e a validade do peso mudados; mudar a dose por kg, a data ou o produto refaz pelo peso na data.
  A revisão diz "a dose gravada no original".
- **Contagem do estoque** (achados 2 e 5): o acerto pela contagem vale como o saldo do fim do dia contado. O movimento que mudaria
  esse saldo (a aplicação esquecida, a entrada retroativa, a perda ou a contagem anteriores, o estorno e a correção da
  quantidade) é recusado com `CONTAGEM_POSTERIOR` e o caminho (estornar a contagem, lançar, contar de novo), também na importação;
  a verificação confere o saldo contado (COPIAS sem "dado mexido à mão"), e a trava recusa o desfazer da importação que o mudaria.
- **Quantidade do frasco em parte** (achado 3): na importação de sanidade com a quantidade que saiu do frasco e uma linha já
  lançada, as outras ficam com `QUANTIDADE_EM_PARTE`.
- **Entrada de estoque apagada à mão** (achado 8): a entrada congela `com_movimento` no payload; sem o movimento previsto, a
  verificação acusa a fonte quebrada (sem reparo), o produto entra na quarentena e o aviso não fala mais em "compra lançada
  antes de ligar o controle".
- **Na data** (achados 6, 11, 7, 16 e 22): `reproducao.matrizes` diz quem tinha cria ao pé na data (`Timeline.criaAoPeEm`); o
  `inventario.elegiveis` devolve o brinco em uso na data (`Timeline.brincoEm`) e o de hoje. O curral e o tronco com data passada
  acham o animal pelo brinco daquele dia na posição do servidor (o tronco passou a consultá-la), nunca entregam o número livre no
  dia à dona de hoje, e "Corrigir o brinco" confere pela mesma posição.
- **Agenda numa data passada** (achado 10): só os protocolos que já valiam (o cadastro, ou a primeira aplicação com ele se antes).
  O vencimento segue o de 03a, seção 4.9 (o nunca aplicado deve desde que ficou elegível, também no dia do cadastro). A tela diz
  que os protocolos são os ativos hoje.
- **Peso** (achados 12, 13, 21, 19 e 20): a estimativa visual fica estimada no peso médio e na UA (parte própria, rotulada) e na
  ficha; o GMD da resposta do registro é o do intervalo da ficha (a média do lote no meio e a segunda pesagem do dia não o
  escondem), com o porquê verdadeiro quando vazio; as pesagens e o ganho de lote do desempenho seguem os filtros; a linha gravada
  do curral rotula o ganho "contra peso estimado".
- **Desmama** (achado 14): a correção da desmama legítima é aceita depois de mudar a idade de desmama de referência.
- **Produto sem custo** (achado 9): a revisão da entrada e a da aplicação dizem que o que foi pago nunca vira custo e mandam
  preencher o custo no cadastro (a regra de 03a, seção 4.6, e do desenho-base 16.9 fica).
- **Curral e tronco** (achados 15, 23, 17, 25, 18): "Desfazer o último" num bloco com aviso devolve as outras linhas à fila, e a
  mensagem diz o que aconteceu; "Está certo" sem bloco devolve a linha à fila; o aviso geral do lançamento é um "Está certo" só;
  o animal sem brinco é achado pelo código interno e por "Pesar este"; a Início traz em segundo plano as telas do curral e do
  tronco, que abrem depois sem sinal, e avisa quando não vieram.
- **Reprodução** (achado 24): a tabela dos indicadores por categoria rotula "(parcial)".
- **Aceitação** (`TestRunner`): o cenário ESTOQUE estorna a contagem antes da vacinação anterior a ela (com a recusa primeiro), e o
  SANIDADE lança a primeira aplicação do protocolo de brucelose em D0+41, para a agenda das datas passadas contar com ele.
- **Teste aleatório** (`tests/apoio-fuzz.js`): oráculos novos da dose por peso congelada (na correção e na correção tardia, com o
  preparo "pesagem lançada depois da aplicação por peso"), da cria ao pé de cada fêmea hoje e numa data passada, do GMD da
  resposta do registro (pelo `intervalosModelo`) e da agenda com o protocolo que já valia.
- Testes anteriores ajustados ao contrato novo, sem enfraquecer: `tests/estoque.test.js` e `tests/revisao.fase3.motor.test.js` (o
  payload da entrada traz `com_movimento`), `tests/pesagem.test.js` (a anterior traz `metodo` e `estimado`),
  `tests/pastures.test.js` (a parte `estimativa_visual` da UA), `tests/regras.fase3.test.js` (os protocolos do RN-058 cadastrados
  antes das datas consultadas), `tests/ui/sobdemanda.test.js` (a Início traz as telas do curral e do tronco).
- Antes de terminar, a regra do achado 10 foi reconferida contra 03a, seção 4.9, e contra o teste de tela da agenda
  (`tests/ui/sanidade.test.js`, "os 4 animais nunca vacinados: atrasados desde que ficaram elegíveis"): o vencimento do
  INTERVALO_DIAS nunca aplicado ficou o do animal (o dia em que ficou elegível), sem a data do cadastro do protocolo; o conserto
  do achado é só não contar, numa data passada, o protocolo que ainda não valia nela. `tests/sanidade.agenda.test.js` voltou ao
  original.
- Teste aleatório, 300 sementes novas de 100 passos no código final (1960000 a 1960299): 17.839 comandos aceitos, 9.884 recusados
  e 0 falhas (três levas de 100, 736 a 739 s cada). A leva anterior (1950000 a 1950299, antes da reconferência da agenda) também
  deu 0 falhas (17.277 aceitos, 9.999 recusados).
- Verificado no fim: `npm test`, 823 testes, 823 aprovados e 0 falhas (908 s, com o teste aleatório rodando ao lado), com as 22
  sementes fixas de 60 passos (743 aceitos, 438 recusados, 0 falhas); `npm run ui:check`, 145 testes, 145 aprovados e 0 falhas
  (286 s), página inicial com 448 KB de 450 KB; sob demanda, Import 48 KB, Weights 52 KB, Health 25 KB e Reproduction 58 KB de
  150 KB. Os 14 testes Node novos (`tests/revisao2.fase3.motor.test.js` e `tests/revisao2.fase3.zootecnia.test.js`) e os 10 de
  tela (`tests/ui/revisao2.fase3.test.js`) falham no código anterior (e056bf6) e passam agora.

## 17/11/2026 — Fase 3, conserto da revisão (rodada 3: 25 achados, 5 altos, 14 médios e 6 baixos)

Cada achado tem teste por caminho que falha com o `src/` de antes da rodada (conferido rodando os testes novos sobre uma cópia
do commit `f2cb5fb`: os 14 de Node e os 13 de navegador falham lá) e passa agora. Os testes ficam em
`tests/revisao3.fase3.motor.test.js`, `tests/revisao3.fase3.zootecnia.test.js` e `tests/ui/revisao3.fase3.test.js`. Os 25
foram corrigidos; nenhum refutado nem adiado. Três pares são o mesmo defeito visto por duas lentes (8 e 25; 11 e 18; 21 e 23).
Contratos em `docs/CONTRATOS.md`, seção 45.

- **Carência padrão do produto** (achado 1; `EventService.cabecalhoSanidade_`): sem os dias informados, a aplicação com produto do
  cadastro usa `carencia_padrao_dias` — no formulário, na API, na correção e na importação sem a coluna da carência; o 0 é "sem
  carência". A venda para abate dentro dela volta a ser bloqueada (`CARENCIA_ATIVA`).
- **Curral e tronco** (achados 2, 3, 4, 5, 9, 8/25, 22): "Mudar data, método ou pasto/estação" some assim que um bloco sai (é
  refeito a cada desenho); cada bloco guarda o cabeçalho de quando foi criado e reenvia sempre o mesmo conteúdo; a recusa que não é
  falta de sinal (IDEMPOTENCY_MISMATCH, DENIED, NOT_FOUND, INTERNAL) vira pendência com o motivo e a mensagem do servidor, sem
  travar a fila. Com data passada e sem a posição do servidor (sem sinal), o brinco não é resolvido pela posição de hoje: a linha
  fica pendente, "Tentar de novo" traz a posição e confere as que esperavam; com a data sem posição por motivo do servidor (antes do
  marco zero), o servidor decide. O botão "Prenhe" grava prenhe. O código interno acha só o animal sem brinco na data (escrito
  inteiro). A conferência com data passada descreve o animal naquele dia (`inventario.elegiveis` traz a categoria e o último peso
  até a data). A linha gravada escreve o GMD com o intervalo dele (`resultadoDoEvento.gmd_intervalo`) e o porquê do GMD vazio
  sempre que há anterior.
- **Na data e mesma conta** (achados 6, 7, 11/18, 20): as próximas doses da ficha usam a entrada no rebanho da linha do tempo (a
  da agenda); os partos da lista de Fêmeas são os da ficha (`contarPartos`); `Timeline.brincoEm` trata o número corrigido por
  IDENTIFICACAO_INCORRETA como vigente desde o início do errado; a fêmea apta com NAO_APTA gravado aparece como "Sem histórico
  reprodutivo" (e o filtro "Não apta" não a traz).
- **Integridade e recusas** (achados 10, 12): a checagem da desmama lê a mãe pela reconstrução (a projeção mexida à mão é PROJECAO,
  reparável); a morte ou venda retroativa da mãe posta na desmama diz o caminho que funciona (estornar a desmama, gravar, desmamar
  de novo).
- **Estoque e custo** (achados 16, 17, 19): a contagem vale na posição dela dentro do dia (a ordem de registro; o substituto no lugar
  do original) — o movimento do mesmo dia gravado depois dela é aceito; o mesmo na correção da contagem, no estorno, na importação
  e na verificação. A revisão da correção diz o que o servidor grava: a entrada sem movimento continua fora do saldo
  (`fora_do_estoque`), e a aplicação gravada sem custo mantém o custo daquele dia (`consumo.porque_sem_custo`).
- **Telas de indicadores e desempenho** (achados 13, 14, 15): a lista da estação diz "(parcial)" na natalidade, na desmama e na
  mortalidade até a desmama, com o motivo do servidor; pastos com o mesmo nome em propriedades diferentes têm rótulo único
  (`por_pasto[].rotulo`) e não se fundem no gráfico; "Comparar a curva" acha a vaca pelo brinco inteiro mesmo com bezerro sem
  brinco.
- **Fuso e textos** (achados 21/23, 24): o dia do cadastro do protocolo e o da mensagem de arquivo repetido na importação são os do
  fuso da fazenda; o aviso de lotação diz de onde vem a parte estimada da UA (`ua.rotulo`).
- **Teste aleatório** (`tests/apoio-fuzz.js`): oráculos novos da carência padrão do produto (no efeito da SANIDADE e na
  importação), da contagem pela posição no dia, do intervalo do GMD da resposta da pesagem (GMD = ganho ÷ dias do mesmo
  intervalo do modelo), das próximas doses da ficha iguais às pendências da agenda, dos partos da lista de Fêmeas iguais aos da
  ficha, do rótulo único dos pastos no desempenho, do último peso na data em `inventario.elegiveis` e do dia do cadastro do
  protocolo no fuso da fazenda; as interações novas "movimento do mesmo dia depois da contagem" e "aplicação sem os dias de
  carência, com a carência do cadastro" (com o preparo de cada uma); as sementes fixas passam a 23 (entrou a 29: com as
  interações novas no sorteio, nenhuma das 22 chegava à correção tardia com o cadastro mudado) e exigem também que a ficha ×
  agenda, os partos, o último peso na data e o GMD da resposta confiram algo; `FUZZ_COBERTURA=1` imprime a cobertura dos
  oráculos.
- Testes anteriores ajustados ao contrato novo, sem enfraquecer: `tests/pesagem.test.js` (a resposta traz `gmd_intervalo`) e
  `tests/pastures.test.js` (o aviso de lotação diz "UA estimada em parte: 1 cabeça(s) sem pesagem, pelo peso de referência da
  categoria", o rótulo da composição).
- Teste aleatório, 300 sementes novas de 100 passos no gerador final (2050000 a 2050299, três levas de 100 em paralelo, 712 a
  759 s cada): 17.190 comandos aceitos, 10.199 recusados e 0 falhas; nelas, 22 aplicações com a carência do cadastro, 26
  interações da carência e 13 do movimento depois da contagem (2 contagens corrigidas com movimento do mesmo dia gravado depois),
  1.749 GMD de resposta conferidos (6 com o intervalo antes da pesagem anterior), 40.903 conferências ficha × agenda, 34.481 de
  partos e 52.478 de último peso na data. Antes, 300 sementes (2040000 a 2040299) com o gerador intermediário (a edição de produto
  também mudava a carência; voltou ao original para as sementes fixas manterem a cobertura): 17.587 aceitos, 10.013 recusados, 0
  falhas; e duas levas de prova (2030000 a 2030011 e 2031000 a 2031015, 100 passos): 0 falhas.
- Durante a rodada, um processo de salvamento automático fora desta sessão gravou commits intermediários ("salva revisão em
  andamento"); esta etapa não fez commit nem push.
- Verificado no fim: `npm test`, 837 testes, 837 aprovados e 0 falhas (826 s), com as 23 sementes fixas de 60 passos (826
  aceitos, 443 recusados, 0 falhas); `npm run ui:check`, 158 testes, 158 aprovados e 0 falhas (309 s), página inicial com 448 KB
  de 450 KB; sob demanda, Import 48 KB, Weights 55 KB, Health 25 KB e Reproduction 62 KB de 150 KB. No começo da etapa, antes de qualquer mudança (cópia do commit `f2cb5fb`): `npm test`,
  823 testes, 823 aprovados e 0 falhas (698 s).

## 17/11/2026 — Fase 3, relatório com as rodadas 2 e 3 da revisão

Nenhuma linha de código mudou nesta etapa: só documentos.

- `docs/RELATORIO_FASE3.md`, seção 6: as rodadas 2 (25 achados, 18 distintos; 8 altos, 15 médios e 2 baixos) e 3 (25
  achados, 22 distintos; 5 altos, 14 médios e 6 baixos), por lente e gravidade, com a decisão de cada achado (todos
  corrigidos; nenhum refutado nem adiado) e, para as rodadas 1 e 2, quais consertos a rodada seguinte achou incompletos
  (5 de 28 e 10 de 18); o teste aleatório das duas rodadas (1.228 sementes novas, 0 falhas; 6.328 na fase); e o balanço
  (seção 6.5, nova): a última rodada **não** terminou sem achado alto (5 altos, quatro deles no curral e no tronco), os
  consertos dela não foram revisados, 40% e 52% dos achados das rodadas 2 e 3 eram conserto incompleto ou regressão da
  rodada anterior, e a convergência não está demonstrada. O que continua em aberto está listado lá.
- O mesmo relatório, outras seções: o resumo; as entregas (os testes das rodadas 2 e 3 em cada uma); os números da seção 2;
  o que só o dono pode executar (os casos novos do modo curral e a ratificação das decisões das rodadas 2 e 3); as decisões
  (item 6, porque o servidor passou a preencher a carência padrão do produto; item 14, as 23 sementes fixas; e o novo item
  15, as decisões das rodadas 2 e 3); as limitações (itens 3, 6, 9, 10, 11 e 13, e o novo 15); o veredito.
- Execuções desta etapa, sobre o código da rodada 3 (`src/` do commit `d81c6fd`, testes do `a2828b5`):
  - `npm test` com 837 testes, 837 aprovados e 0 falhas (771,8 s), com as 23 sementes fixas de 60 passos (826 aceitos, 443
    recusados, 0 falhas);
  - `npm run ui:check` com 158 testes, 158 aprovados e 0 falhas (303,1 s); a página inicial com 459.213 bytes (448 KB) de
    460.800, sobrando 1.587 bytes (2.511 na entrega); sob demanda, Import 48 KB, Weights 55 KB, Health 25 KB e Reproduction
    62 KB, de 150 KB cada;
  - rodados sozinhos, todos aprovados com a contagem da tabela: os 37 arquivos do Node novos ou alterados na Fase 3, mais
    `static` e `revisao4.interface`, que leem o `CONTRATOS.md` (410 testes, depois da frase nova do `CONTRATOS.md`), e os 11
    de navegador (90 testes);
  - a contagem dos 104 arquivos de teste (79 do Node e 25 de navegador) conferida sem rodar os corpos (um registrador no
    lugar de `node:test`): 837 e 158;
  - os testes novos das rodadas sobre o `src/` de antes de cada uma: os 14 de Node e os 10 de navegador da rodada 2 falham
    com o `src/` do commit `e056bf6`, e os 14 de Node e os 13 de navegador da rodada 3, com o do `f2cb5fb` (por asserção ou
    pela espera de um elemento que a tela de então não tinha), como as rodadas tinham registrado;
  - `npm run trava:medir -- --vezes 3`: 430 comandos, média de 147,8 ms por comando (p50 141,4; p95 324,2), 18,9 s de
    63,6 s na trava; na entrega, com a mesma base, 121,3 ms.
- `docs/CONTRATOS.md`: o estado ganhou a frase da rodada 3. O arquivo foi conferido por amostra contra o código nas funções
  e campos das seções 44 e 45, sem divergência: `EventService.doseDoOriginal_`, `contagemPosterior_`, `cabecalhoSanidade_`
  com `carencia_padrao_dias`, `itemDesmama_` com `jaDesmamadaNoOriginal`; `HealthService.contagensDoProduto`, `saldoNaPosicao`,
  `contagemAfetada(contagens, antes, depois, ordem)`, `compraSemMovimento` e o `inicio_vigencia` com `Utils.hoje(created_at,
  fuso)` (também no `ImportService`); `AuditService.ordemDoEvento_`, `ENTRADA_SEM_MOVIMENTO` e `ENTRADA_ALHEIA`;
  `Timeline.criaAoPeEm(f, filhos, data)` e `brincoEm(f, id, data)`; `inventario.elegiveis` com `brinco_hoje`, `categoria` e
  `ultimo_peso: {kg, data, estimado}`; `ReproductionService.contarPartos`; `QUANTIDADE_EM_PARTE`; `impactos` com
  `dose_do_original`, `produto_sem_custo`, `fora_do_estoque` e `porque_sem_custo`; `gmd_intervalo`; a parte
  `estimativa_visual` da UA; nas telas, `[data-gmd-explicacao]`, `[data-aceitar-geral]`, `[data-pre-carga]`,
  `[data-posicao-tentar]`, `[data-tronco-posicao]`, `data-conferencia="SEM_POSICAO"`, `prenheDoCampo` e `pctParcial`; as 23
  sementes fixas (com a 29) e `FUZZ_COBERTURA`.
- `docs/CHANGELOG.md`, rodada 2: "seis são o mesmo defeito visto por duas lentes" passou a "seis grupos são o mesmo defeito
  visto por mais de uma lente (...): 18 distintos" (o grupo 7, 16 e 22 tem três lentes).
- `docs/fase-0/10-plano-de-implementacao.md`, seção 8: as rodadas 2 e 3 não mudaram nenhum estado de entrega (E3.1 a E3.7
  continuam entregues, e a validação da Fase 3 na conta do dono continua aberta). O arquivo não mudou.
- Ficaram com números antigos, fora desta etapa: `README.md` (809 e 135 testes; Weights 48 KB, Health 24 KB, Reproduction
  52 KB) e `docs/fase-0/11-riscos-e-premissas.md`, R-31 (Weights 48, Health 24, Reproduction 52 KB e "sobram cerca de 2,5 KB").
- Durante a etapa, o salvamento automático de fora dela gravou parte destes documentos (commit `c17c627`, 10:10, só
  documentos); esta etapa não fez commit nem push.

## 17/11/2026 — Fase 3, conserto pela garantia, etapa 1: viagem no tempo (o estado em D)

Por quê: as três rodadas de revisão da Fase 3 (29, 25 e 25 achados; 14, 8 e 5 altos) repetiram duas classes de defeito, consertadas
caso a caso. Esta etapa trata a primeira — número ou estado pedido numa data passada calculado com o dado de hoje — por uma
propriedade conferida em todos os caminhos de consulta com data, um ponto único de leitura do estado em D e um oráculo no teste
aleatório (`docs/CONTRATOS.md`, seção 46). A segunda classe (os estados do curral e do tronco) fica para a etapa seguinte.

- Inventário (seção 46): as 29 rotas CONSULTA — as que recebem data (`inventario.posicao`, `inventario.elegiveis`,
  `pasto.listar`, `pasto.painel`, `sanidade.agenda`, `reproducao.indicadores`, `reproducao.matrizes`, `peso.desempenho`,
  `dashboard.obter`, `evento.listar`), a ficha (a data de referência: hoje no rebanho, a da saída para quem saiu), as que são de
  hoje por desenho (`animal.listar`, `evento.obter`, `alerta.listar`) e as que só mostram registros —, a importação (a data da
  linha e o marco zero) e os cálculos do servidor com data; para cada uma, o que é "em D" e o que o desenho manda ler como está
  hoje, com a fonte no desenho (desenho-base 4.3 e 16.2; 02, política `escrita`; 03a, seções 4.9, 4.10, 4.12 e DL-08; 05,
  RN-058 e seção 4.9; 07, seção 8.1).
- Propriedade: a resposta numa data D é função só dos fatos até D (com as correções que valem para todo o histórico) e dos
  cadastros que o desenho manda ler como estão hoje; um fato depois de D (também estorno e correção) e um cadastro que não vale
  para o passado não a mudam; um fato retroativo muda só o que alcança; ela não depende da data de hoje; e em D = hoje o caminho
  sem data é o mesmo que o caminho com a data.
- Ponto único: `Timeline.fonteAte(f, data)` (a fonte restrita aos fatos até D), `Timeline.retratoEm(f, id, data, filhos)` (o
  MESMO projetor do estado de hoje sobre os fatos até D, com o brinco e a cria ao pé de D), `Timeline.periodosDeBrinco(f, id)` (os
  períodos de cada número pela sequência de `brincoEm`, com a regra 16.2) e `AnimalService.retratoEm(L, a, data)` (memorizado;
  em D = hoje, a projeção gravada). `InventoryService.presentes`/`presentesNoDia` entregam `animal` (o retrato, calculado na
  primeira leitura) e `registro` (a projeção de hoje); as contas de cabeças, categoria e peso leem `registro` e não pagam o
  retrato.
- Consertos (cada um com teste em `tests/tempo.regressoes.test.js` que falha com o `src/` de antes, commit `d72e518`):
  o brinco de hoje nas listas de uma data passada (painel e dias de permanência do pasto, agenda, fêmeas, linhas do desempenho);
  a situação e o pasto de hoje nas linhas do desempenho de um período passado; a estação padrão dos indicadores e a lista de
  fêmeas da estação contando registros depois de D; o pasto desativado depois que sumia da lista de pastos da data em que tinha
  animal; a ficha de quem saiu com a carência pelo relógio e a cria ao pé de hoje (agora as da data da saída); e a importação
  (manejo, eventos e a mãe e o pai do rebanho inicial) achando o dono do número pelos períodos gravados de IDENTIFICACOES, sem a
  regra 16.2 (agora `Timeline.periodosDeBrinco`, o mesmo animal que a posição daquela data; a validação da importação de ANIMAIS
  passou a ler EVENTOS com acesso cru). O arquivo de regressão tem 16 testes (8 cenários pela api e 8 sequências mínimas do teste
  aleatório): com o `src/` de antes, 14 falham; os 2 do modelo do teste (a volta ao rebanho e o estorno imediato com a política
  do estoque, abaixo) passam nos dois.
- Oráculo de viagem no tempo (`tests/apoio-fuzz.js`, `oraculoTempo`; seção 36): num passo sorteado por um gerador à parte (as
  sequências das sementes não mudaram: as 23 sementes fixas dão os mesmos 826 aceitos e 443 recusados), o retrato de uma bateria
  de consultas em D, por unidade (a consulta ou a linha de um animal) com a impressão digital do que ela pode ler; depois de cada
  passo que grava, a comparação das unidades com a impressão inalterada; no passo do retrato, o relógio adiantado (1, 31, 200 ou
  400 dias), o caminho padrão em D = hoje, a lista de pastos da data e a ficha cruzada com as consultas da data; e, a cada passo
  que grava, o retrato de hoje = a projeção em todo campo projetado. As exceções por desenho estão no oráculo e na seção 46. As
  sementes fixas exigem os onze contadores principais do oráculo (`FUZZ_COBERTURA=1`); nelas, 109 retratos, 23.425 unidades com o
  relógio adiantado, 97.205 unidades comparadas e 6.449 retratos de hoje conferidos com a projeção.
- Leva de busca (3110000 a 3110039, 40 sementes × 100 passos, com o código de antes dos consertos): 1.797 aceitos, 997 recusados
  e 15 falhas — 13 do código em 6 classes (o brinco de hoje no painel, 3; as fêmeas da estação, 2; a situação e o pasto de hoje no
  desempenho, 5; a carência da ficha pelo relógio, 1; o pasto que sumia, 1; a cria ao pé da ficha, 1) e 2 do modelo do teste (a
  volta ao rebanho leva a ficha para hoje, por desenho: refutadas, e o oráculo passou a pôr a situação e a saída de hoje na
  impressão da ficha). As 15 sequências, as mínimas e as inteiras, se repetem sem falha com o código final (7 delas fixas no
  arquivo de regressão). Depois dos consertos, com o código de então: 3120000 a 3120079 (80 × 100): 4.590 aceitos, 2.738
  recusados, 0 falhas.
- Custo: o retrato só é calculado para o animal que a consulta mostra numa data passada (`itemPresente_`); a visão geral (com a
  série mensal), a posição e os cartões dos pastos não calculam nenhum. Na base de demonstração (304 cabeças), numa data de
  2025: os elegíveis calculam 294 retratos, a lista de fêmeas 138, o desempenho 360 e a agenda 18.
- Uma leva de 1.000 sementes começada às 11:14 com o código intermediário (3200000 a 3200999) abortou aos 40 minutos nas
  quatro partes, com INTERNAL na montagem do sistema de uma semente: uma edição em curso de `InventoryService` (a contagem por
  categoria lendo `registro`, que o item montado pelo aviso de lotação do motor não tem; a versão final lê `semData_`) entrou
  nas sementes que começaram naquele minuto (o teste aleatório lê o `src/` a cada semente). Nenhuma falha foi registrada nas
  sementes que ela rodou, mas o resumo só sai no fim: a leva foi descartada e refeita inteira com o código final congelado
  (abaixo).
- Leva de 1.000 sementes com o código final congelado (o `src/` de 11:55, sem mudança desde então; 3400000 a 3400999, 100 passos,
  4 processos, 65 minutos): 58.341 aceitos, 33.470 recusados e 1 falha. Na viagem no tempo: 7.254 retratos, 1.646.617 unidades
  conferidas com o relógio adiantado, 1.038 caminhos padrão em D = hoje, 7.008.184 unidades comparadas (depois de fato posterior
  a D, 14.241 vezes; de estorno ou correção posterior a D, 6.480; de cadastro, 14.847; de fato retroativo noutros animais,
  18.447), 5.493 fichas de hoje e 7.037 fichas de quem saiu cruzadas com as consultas da data e 418.487 retratos de hoje
  conferidos com a projeção — nenhuma falha do tempo. A falha (semente 3400390, `ESTORNO_IMEDIATO:RECUSADO`) é do modelo do teste
  e fora da viagem no tempo: o consumo acima do estoque aceito com a política AVISA, a política de ESTOQUE_INSUFICIENTE mudada
  para BLOQUEIA, a entrada do produto registrada e estornada logo em seguida; sem a entrada, o estoque volta a -10 mL em 13/11,
  mais baixo que agora, e o servidor recusa o estorno como o desenho manda (RN-057 com a política; `docs/CONTRATOS.md`, seção 39).
  Refutada como defeito do sistema: o oráculo do estorno imediato passou a aceitar essa recusa quando o modelo a confirma
  (`estornoBloqueadoPeloEstoque`; seções 36 e 46), e a sequência mínima (4 passos) entrou no arquivo de regressão, com a recusa
  fixada (`VALIDATION:ESTOQUE_INSUFICIENTE`).
- Leva nova limpa, com o código final e o oráculo corrigido (3500000 a 3500199, 200 sementes × 100 passos): 11.985 aceitos,
  6.531 recusados, 0 falhas; na viagem no tempo, 1.470 retratos, 335.270 unidades com o relógio adiantado, 1.454.080 unidades
  comparadas e 89.258 retratos de hoje conferidos com a projeção.
- Verificado no fim, com o código final: `npm test`, 853 testes, 853 aprovados e 0 falhas (873,7 s), com as 23 sementes fixas de
  60 passos (826 aceitos, 443 recusados, 0 falhas, e os onze contadores do oráculo do tempo); `npm run ui:check`, 158 testes,
  158 aprovados e 0 falhas (302,9 s), a página inicial com 448 KB de 450 KB e, sob demanda, Import 48 KB, Weights 55 KB,
  Health 25 KB e Reproduction 62 KB de 150 KB (nenhuma tela mudou nesta etapa). Antes da etapa: 837 e 158.
- `docs/CONTRATOS.md`: o estado ganhou a frase desta etapa; seção 46 nova (a propriedade, o ponto único, o inventário das rotas
  e dos cálculos com data, as exceções por desenho, os consertos e o oráculo); os contratos de `pasto.listar`,
  `inventario.elegiveis`, `reproducao.indicadores`, da validação das importações (o dono do brinco na data) e do oráculo do
  estorno imediato (seção 36) dizem o que mudou. `docs/fase-0/` não mudou.
- Durante a etapa, o salvamento automático de fora dela gravou estados intermediários (commits `9194f61`, `7336a70`, `da538ec`,
  `a9e05b6`, `e4a7e11` e `8dc5c35`, "salva convergência em andamento"); esta etapa não fez commit nem push.

## 17/11/2026 — Fase 3, conserto pela garantia, etapa 2: resolvedor único da posição na data

Por quê: os achados "conserto incompleto dos achados 7, 16 e 22" voltaram nas três rodadas de revisão — o brinco, o pasto, a
categoria e o último peso de um animal numa data passada resolvidos de jeitos diferentes no curral, no tronco, no seletor, na
importação e na conferência (a consulta que falhava sem sinal, o número lançado errado, o código interno parecido com brinco, o
reuso). Esta etapa troca o caso a caso por UM resolvedor no servidor e faz todos os caminhos usarem só ele
(`docs/CONTRATOS.md`, seção 47).

- `src/Identificacao.js` (novo, puro): `indice` (os períodos de cada número pela regra única de `Timeline.periodosDeBrinco`,
  os números lançados errado, os códigos internos e os nomes dos animais de referência), `resolver` (texto e data → ACHADO,
  VARIOS ou RECUSADO com o porquê: o número em uso em D; o código interno inteiro, ou o atalho só do animal sem brinco em D; o
  histórico de antes do marco zero pelo número do marco zero; ANTES_DO_USO, SEM_USO, LANCADO_ERRADO, CODIGO_DE_ANIMAL_COM_BRINCO,
  NAO_ENCONTRADO), `descrever` e `estadoEm` (animal e data → brinco, pasto, categoria, situação, presença, último peso e o
  porquê de não servir) e a rota `animal.resolver` (CONSULTA). `Timeline.brincosLancadosErrado` (da mesma cadeia da regra única).
- `inventario.elegiveis` monta cada item por `Identificacao.descrever` (a mesma descrição da conferência do curral e do tronco).
- `ImportService`: o rebanho inicial (a mãe e o pai no marco zero), os importadores de eventos e de manejo e a conferência do fato
  já gravado acham o animal pelo resolvedor único (antes, `donoDoBrinco_`/`acharAnimal_`/`referencia_`/`progenitorNaBase_`, com
  regras próprias). Na compra, a coluna do brinco é o número do animal comprado: o texto lido como código ou nome é um brinco novo.
- Cliente: `Store.resolverBrinco` e os índices por brinco do aparelho saíram; `Store.resolver` (a rota, guardada por versão dos
  dados, data e tipo), `Store.buscar` (o texto pelo servidor; o nome pela lista do aparelho só quando o servidor responde "não
  encontrado") e `Store.doEstado`. O curral e o tronco perguntam ao servidor no Enter do brinco e o lançamento espera a resposta;
  sem resposta, a linha fica pendente (`SEM_POSICAO`) e vai ao servidor no "Tentar de novo", no botão novo "Conferir os brincos
  pendentes no servidor" e na próxima conferência respondida — nunca pela lista de hoje. "Corrigir o brinco" também. O seletor
  (busca e "Colar lista"), a busca do topo, o campo de animal dos formulários (na data do lançamento) e o "Comparar a curva" usam o
  mesmo pedido. Decisão: o desenho (08, seção 5) resolvia o brinco "no store, sem ida"; esta etapa manda o contrário (seção 47).
- Testes novos: `tests/resolvedor.unico.test.js` (2 testes: 19 casos difíceis × curral, tronco e seletor pela rota, a
  conferência pela posição da data com a mesma descrição e a importação de verdade; e a rota), `tests/ui/resolvedor.test.js`
  (2 testes: a mesma tabela no curral, no tronco e no seletor da tela) e o apoio comum `tests/apoio-resolvedor.js`. Com o `src/`
  de antes (`8dc5c35`), a importação divergia do resolvedor em 5 dos 19 casos (a pesagem do 1457 de 10/11 na vaca que só o recebeu
  em 11/11; a vaca pelo código inteiro e a cria sem brinco pelo código, não achadas; a cria achada pelo 0901 antes de nascer).
- Testes de tela ajustados ao pedido ao servidor (nenhum enfraquecido): `A.enter` (o Enter que espera a resposta) no curral e no
  tronco; os dois "sem sinal" da rodada 3 cortam também a conferência do brinco (`falharTransporte = 2`); os dois "achado 12"
  conferem o 20º brinco com sinal antes de o sinal cair; o "Colar lista" espera a resposta.
- Oráculo novo do teste aleatório (`tests/apoio-fuzz.js`; seção 36): `oraculoResolucao` no passo sorteado da viagem no tempo, em D
  e hoje (os textos difíceis do modelo pelos quatro caminhos da rota — `RESOLVER:CAMINHOS` —, cada número da posição da data no
  animal do resolvedor e com a mesma descrição — `RESOLVER:POSICAO`, `RESOLVER:CONFERENCIA`) e `oraculoResolucaoImportacao` ao
  concluir uma importação (`RESOLVER:IMPORTACAO`). As sementes fixas exigem os quatro contadores novos; as sequências não mudaram.
- Leva nova com o oráculo (3600000 a 3600199, 200 sementes × 100 passos, 4 processos): 11.651 aceitos, 6.731 recusados, 0
  falhas; o resolvedor conferido em 121.556 textos pelos quatro caminhos, 14.716 números da posição, 15.332 animais descritos
  igual na posição e 93 linhas importadas no animal do resolvedor (1.476 retratos da viagem no tempo). Nas 23 sementes fixas de
  60 passos (826 aceitos, 443 recusados, 0 falhas, as mesmas sequências de antes): 8.735 textos, 1.346 números da posição, 1.420
  animais descritos e 6 linhas importadas.
- Verificado no fim, com o código final: `npm test`, 855 testes, 855 aprovados e 0 falhas (814,9 s); `npm run ui:check`, 160
  testes, 160 aprovados e 0 falhas (311,3 s), a página inicial com 460.759 bytes de 460.800 (450 KB; sobram 41 bytes: o
  resolvedor do aparelho saiu, a pergunta ao servidor entrou) e, sob demanda, Import 48 KB, Weights 54 KB, Health 25 KB e
  Reproduction 61 KB de 150 KB. Antes da etapa: 853 e 158.
- `docs/CONTRATOS.md`: o estado ganhou a frase desta etapa; seção 47 nova (a regra, o índice, o animal em D, a rota, a tabela dos
  caminhos, a decisão da ida ao servidor, os testes e o oráculo); a tabela da seção 46 diz que a importação acha o animal pelo
  resolvedor e traz a linha de `animal.resolver`. `docs/fase-0/` não mudou.
- Durante a etapa, o salvamento automático de fora dela gravou um estado intermediário (commit `390a790`, "salva etapa de
  posição em andamento"); esta etapa não fez commit nem push.

## 17/11/2026 — Fase 3, conserto pela garantia, etapa 3: fuzz de interface do curral e do tronco

Por quê: o cliente do curral e do tronco (a tela de lote com fila no aparelho, blocos idempotentes e rede caindo) teve achado alto
nas três rodadas de revisão, consertado caso a caso. Esta etapa troca o caso a caso por um teste aleatório da tela de verdade
contra um modelo, com as garantias da fila de lote escritas e conferidas a cada ação (`docs/CONTRATOS.md`, seção 48).

- `tests/ui/curral.fuzz.test.js` (novo): Playwright contra o mock de `google.script.run` ligado ao backend real; gerador com semente
  de ações do usuário no curral e no tronco (brinco válido, sem zeros, trocado, de outro pasto, de quem saiu, inválido, código
  interno; peso e resultado pelo teclado e pelo botão, válidos e inválidos; o lote depressa com o bloco de 20; desfazer, tirar,
  corrigir, "Está certo", enviar, mudar data, método, pasto ou estação, terminar, recarregar, sair e voltar, o tempo passar,
  outro usuário gravando) intercaladas com falhas de rede decididas no Node (resposta perdida depois de gravar, pedido perdido
  antes de chegar, transporte antes e depois de gravar, resposta e pedido segurados e soltos fora de ordem, servidor ocupado,
  falha interna); modelo do que deve estar gravado e na fila; oráculo a cada ação (tela = aparelho = rascunho; as linhas digitadas,
  com o valor e o animal do texto na data da sessão; nada gravado duas vezes, nada gravado que a tela diga não gravado; a mensagem
  de cada recusa na tela; nada preso depois de o tempo passar) e no fim (banco = modelo, integridade sem erro, projeção =
  reconstrução, nada no console). Nada depende do tempo real (o teste anda o relógio da página). `tests/ui/apoio-curral.js`
  (novo): o rebanho, a rede e a leitura da tela. `tests/ui/apoio.js`: `abrir(s, {servidor})`; `tests/ui/mock-gas.js`: as respostas
  `{"__mock":"perdida"}` e `{"__mock":"transporte"}` vindas do Node.
- Defeitos achados e consertados pela causa (`Weights.html` e `Reproduction.html`), cada um com regressão em
  `tests/ui/curral.fuzz.regressoes.test.js` (7 testes; todos falham com o `src/` de antes da etapa, commit `ee1b2cd`, e passam
  com o de agora):
  1. "Mudar data" com linhas na fila mantinha o animal resolvido na data antiga (curral e tronco; achado na primeira semente): com
     o 0457 trocado em 11/11 e reaproveitado em 12/11, a pesagem de 04/11 ia para a vaca B. Agora cada linha guarda o texto
     digitado e a data em que foi resolvida; mudar a data confere de novo, no servidor e na data nova, toda linha não gravada
     (`sessaoMudou`), e nenhuma linha resolvida em outra data entra num bloco (`naFila`). Mudar a sessão também desfaz os blocos com
     aviso (levavam o cabeçalho de antes).
  2. A falha interna do servidor no reenvio de um bloco que uma tentativa anterior já tinha gravado virava "recusada": a chave era
     solta e a linha, corrigida, saía com outra chave e gravava duas vezes. Agora só VALIDATION, NEEDS_CONFIRMATION e CONFLICT
     (que provam que a chave não foi gravada) soltam o bloco; IDEMPOTENCY_MISMATCH (a chave está gravada) deixa só "Tirar"; as
     demais deixam o bloco sem confirmação, com a chave e a mensagem do servidor (`[data-recusa-incerta]`). Decisão: muda a regra
     da seção 45 (soltar em toda recusa que não fosse falta de sinal).
  3. O "Está certo" dado enquanto outro bloco estava no ar deixava as linhas na fila com o "Enviar" desligado (o envio em curso
     tinha a lista de blocos de antes, e a conta do botão não via o bloco com o aviso aceito). Agora o envio escolhe o próximo
     bloco pronto a cada volta, e o botão conta esse bloco.
  4. Sair e voltar com o envio no ar: a resposta não redesenhava a tela nova, e a volta conferia o mesmo bloco por outro caminho
     ao mesmo tempo (achado na leitura do código para o modelo). Agora o envio redesenha a tela aberta (`telaAtual`), e a
     conferência na volta espera o envio no ar (um envio de cada vez).
  5. Tronco: a recusa do servidor à conferência de um bloco (`operacao.status`) ia ao console como erro e não aparecia; agora fica
     na tela com a mensagem (curral e tronco).
  6. A linha pendente barrada por outra linha do mesmo animal ficava pendente para sempre, dizendo "tire um dos dois" depois de a
     outra sair; agora continua esperando e entra na fila quando a outra é tirada.
- Testes de tela ajustados à decisão 2 (nenhum enfraquecido): o "achado 2" do curral (`tests/ui/revisao3.fase3.test.js`) exige a
  mensagem nova e a ausência de "Corrigir o peso" na linha da chave já gravada; o do tronco exige a falha interna com a mensagem
  do servidor, sem "Sem sinal", sem "Tirar" nem "Corrigir" na linha e o reenvio com a mesma chave gravando uma vez.
- Erros do modelo do teste, refutados como defeito do sistema (o oráculo corrigido): a resposta que chega depois do prazo de 45 s
  não é ouvida pelo aparelho (a recusa dela não precisa aparecer); as linhas na fila de um bloco com aviso esperam a decisão do
  aviso; o bloco cheio de 20 sai sozinho (a linha nova pode já estar saindo); a pendência resolvida durante a ação conta como
  linha já existente; a recusa geral (a data antes do marco zero) se resolve mudando a data; e o tempo real (a nova tentativa do
  servidor ocupado e o prazo de 45 s corriam sozinhos e mudavam a sequência entre execuções) passou a ser andado pelo teste.
- Levas durante a etapa: as primeiras (sementes 1 a 16, 1 a 60, 100 a 147, 200 a 259 e 300 a 419, de 40 ações) acharam os defeitos
  1, 2, 3 e 6 acima e os erros do modelo; 500 a 619 e 700 a 819 (40 ações) saíram limpas; 900 a 935 (100 ações) achou o tempo real
  correndo sozinho no teste (7 falhas em duas rodadas, todas do teste: refutadas e corrigidas).
- Leva final, com o código final (`src/` e testes congelados): sementes 1000 a 1149, 150 × 40 ações, 6 processos: 150 aprovadas, 0
  falhas; 7.237 conferências do oráculo (1.883 com o tempo passado, sem nada preso), 3.221 linhas gravadas, 3.790 lançamentos na
  fila, 667 substituições, 236 "Pesar de novo", 229 lotes depressa, 424 envios, 297 recargas, 215 saídas e voltas, 94 mudanças de
  sessão, 274 "Terminar"; recusas do servidor conferidas na tela: 375 avisos, 106 validações e 38 falhas internas; falhas de rede:
  120 respostas perdidas depois de gravar, 63 pedidos perdidos antes, 104 transportes antes e 65 depois de gravar, 72 respostas e
  58 pedidos segurados, 48 servidor ocupado e 83 falhas internas. Sementes 2000 a 2035, 36 × 100 ações: 36 aprovadas, 0 falhas;
  3.968 conferências, 1.190 linhas gravadas.
- Verificado no fim, com o código final: `npm test`, 855 testes, 855 aprovados e 0 falhas (797,1 s; nenhum teste de Node mudou);
  `npm run ui:check` rodado duas vezes seguidas: 173 testes, 173 aprovados e 0 falhas nas duas (399,4 s e 396,2 s), com as 6
  sementes fixas de 40 ações e as 7 regressões; a página inicial com 460.759 bytes de 460.800 (não mudou) e, sob demanda, Import
  48 KB, Weights 56 KB, Health 25 KB e Reproduction 63 KB de 150 KB. Antes da etapa: 855 e 160.
- `docs/CONTRATOS.md`: o estado ganhou a frase desta etapa; seção 48 nova (as garantias da fila de lote e como o código as
  garante, a regra das recusas e a decisão, o redesenho, o teste, o apoio, as regressões e o que o teste não cobre); a seção 38
  diz que a recusa que não prova nada deixa o bloco com a chave, e a 45 aponta a mudança. `docs/fase-0/` não mudou.
- Durante a etapa, o salvamento automático de fora dela gravou estados intermediários (commits `eefe77a`, `c80f3eb`, `a3af10e`,
  `c560bb0` e `63c3ddd`); esta etapa não fez commit nem push.

## 17/11/2026 — Fase 3, conserto da revisão final (17 achados: 7 altos, 9 médios e 1 baixo)

Por quê: a revisão final da Fase 3 achou de novo as duas classes que as rodadas anteriores repetiam — número ou estado numa data
passada calculado com o dado de hoje, e o curral e o tronco com estados inconsistentes — e mais o fato congelado na correção que
ainda copiava o cadastro de hoje. Cada achado foi reproduzido por teste que falha com o `src/` de antes (commit `11b744a`) e
consertado pela causa, apoiado no estado em D (seção 46), no resolvedor único (seção 47) e no teste aleatório da tela (seção 48),
estendidos onde o defeito escapou deles (`docs/CONTRATOS.md`, seção 49). Nenhum achado refutado nem adiado.

- Data passada: a agenda do protocolo restrito a uma categoria vence no dia em que o animal entrou na categoria
  (`AnimalService.naCategoriaDesde`; A CADA N DIAS nunca aplicado, CAMPANHA, ÚNICA; a ficha e o alerta da Início seguem a agenda);
  o histórico de antes do marco zero cita o animal pelo número do marco zero (`Timeline.brincoNaData_`: o desempenho, a descrição
  e os elegíveis iguais ao resolvedor); as mensagens do servidor citam o brinco da data do lançamento (`nomeNaData_`); os
  indicadores anuais recusam o ano que ainda não começou na data (`DATA_FUTURA`); a agenda da tela usa o brinco da data que o
  servidor manda; a lista de pastos de uma data mostra o pasto desativado depois que tinha animal nela; a prévia da correção da
  aplicação reconhece a próxima proposta pelo intervalo congelado no payload.
- Fato congelado na correção: com o mesmo produto, a carência (vazio = a do original, nunca a padrão de hoje), o nome e o
  fabricante do original; o protocolo que o original cumpria continua aceito na correção sem mudança. Decisão: `protocolo.salvar`
  recusa trocar o procedimento de um protocolo já cumprido (`PROTOCOLO_EM_USO`).
- Números com o porquê verdadeiro: o vazio do GMD por categoria e por pasto explica que o ganho conta na categoria do início do
  intervalo (ou nos pastos pelos dias), e a tela diz de onde vêm as cabeças e o ganho; o bezerro descartado antes da desmama conta
  à parte (`descartados_ao_pe`), nunca como vendido ao pé.
- Curral e tronco, garantia nova "o bloco que saiu é intocável no aparelho": `desfazerBloco` recusa o bloco que saiu; toda ação
  confere a linha na hora do clique (o "Substituir o peso" refaz a pergunta se a anterior saiu ou foi gravada enquanto ela estava
  na tela); a tela mostra o bloco saindo antes de guardar a chave no rascunho do servidor; "Mudar data" recusa mudar a sessão com
  bloco que saiu. A conferência do brinco vale só na data em que o servidor deu o animal (a linha carimba essa data; mudar a sessão
  zera a conferência). As pendentes vão na mesma pergunta da conferência e são resolvidas antes da decisão do repetido (o
  resultado não depende da ordem das respostas; o tronco avisa a substituição); a pendente do animal que já tem pesagem gravada
  pede "Está certo" ou "Tirar" sem barrar o envio das outras. A linha cita o brinco da data, e "Corrigir o resultado" confere o
  texto digitado.
- Testes novos: `tests/revisao.final.fase3.test.js` (8 testes) e `tests/ui/revisao.final.fase3.test.js` (13 testes); todos
  falham com o `src/` de `11b744a` e passam agora. A regressão 6 de `tests/ui/curral.fuzz.regressoes.test.js` (instável: dependia
  da ordem das respostas) passou para a sequência determinística das duas pendentes resolvidas juntas, com a mesma garantia.
- Teste aleatório do motor (`tests/apoio-fuzz.js`): o modelo da agenda cobre os protocolos por categoria (a categoria do sistema e o
  trecho nela por força bruta, dia a dia); o efeito da correção da aplicação espera as cópias do original (e confere o fabricante);
  a correção tardia só aceita CARENCIA_ATIVA quando a carência do próprio original cobria a venda; o preparo muda também a carência
  padrão, o nome, o fabricante e o procedimento do protocolo; `oraculoProcedimentoProtocolo` novo. As 23 sementes fixas dão as
  mesmas sequências de antes.
- Teste aleatório da tela (`tests/ui/curral.fuzz.test.js`): o oráculo confere a garantia nova a cada ação; ações novas (as respostas
  chegam com a pergunta do repetido na tela; o brinco conferido sem lançar antes de mudar a sessão); 25% das sementes sem
  `localStorage`, com o rascunho no servidor segurado enquanto o bloco sai (`apoio-curral`: classe de rota `rascunho`).
- Leva do teste aleatório do motor com o código final (sementes 3800000 a 3800299, 300 × 100 passos, 3 processos): 17.747
  aceitos, 9.872 recusados, 0 falhas; a agenda conferida com protocolo por categoria 171 vezes (147 com o animal que entrou na
  categoria depois de entrar no rebanho), 329 correções de aplicação conferidas pelas cópias do original, 395 correções sem
  mudança mais tarde aceitas, 230.015 pendências da agenda e 2.097.389 unidades da viagem no tempo comparadas. O procedimento do
  protocolo trocado foi sorteado 1 vez, num protocolo sem aplicação (aceito); a troca no protocolo cumprido e a correção tardia
  barrada pela carência do próprio original não apareceram na leva — ficam cobertas pelos testes determinísticos (achados 11 e 2).
  Antes, uma leva de busca com o código intermediário (3700000 a 3700039, 40 × 100) deu 2.274 aceitos, 1.406 recusados e 0 falhas.
  As 23 sementes fixas de 60 passos dão as mesmas sequências de antes (826 aceitos, 443 recusados, 0 falhas).
- Leva do teste aleatório da tela (sementes 3000 a 3049, 50 × 40 ações): 49 aprovadas e 1 falha do modelo do teste, refutada como
  defeito do sistema — a semente 3040 (sem `localStorage`) segurou a gravação do rascunho no servidor além do prazo, e o aparelho
  registrou a falha no console ("[ERP] rascunho no servidor: O servidor demorou demais…", avisada na faixa), como deve; o oráculo
  passou a aceitar esse registro nesse modo, e a semente 3040 passa. Nas 49: 2.434 conferências, 2.688 blocos que saíram
  conferidos intocados, 1.119 linhas gravadas, 15 sementes sem `localStorage` (19 rascunhos segurados), 161 substituições, 142
  "Pesar de novo", 7 brincos conferidos antes de mudar a sessão; a decisão refeita no meio não apareceu na leva (fica no teste do
  achado 3). As 6 sementes fixas passam.
- Verificado no fim, com o código final: `npm test`, 863 testes, 863 aprovados e 0 falhas (908,6 s), com as 23 sementes fixas de 60
  passos (826 aceitos, 443 recusados, 0 falhas); `npm run ui:check`, 186 testes, 186 aprovados e 0 falhas (438,6 s), a página
  inicial com 460.755 bytes de 460.800 (450 KB) e, sob demanda, Import 48 KB, Weights 59 KB, Health 25 KB e Reproduction 65 KB de
  150 KB. Antes da etapa: 855 e 173.
- `docs/CONTRATOS.md`: o estado ganhou a frase desta etapa; seção 49 nova (os consertos por classe, a decisão do procedimento do
  protocolo em uso, a garantia nova da fila de lote, a decisão da regressão 6, os testes e os oráculos estendidos); a seção 48 diz
  que o rascunho no servidor passou a ser coberto. `docs/fase-0/` não mudou.
- Durante a etapa, o salvamento automático de fora dela gravou estados intermediários (commits "salva convergência em andamento
  (conserto da revisão final)"); esta etapa não fez commit nem push.

## 17/11/2026 — Fase 3, relatório da convergência

Por quê: a convergência da Fase 3 (as três etapas pela garantia e o conserto da revisão final) precisava entrar no relatório
da fase, com os números de uma execução feita agora e um balanço honesto: a revisão final terminou sem achado alto? Não
terminou (7 altos). Esta etapa não mudou código.

- `docs/RELATORIO_FASE3.md`: seção 6.6 nova, "Convergência da Fase 3". Ela traz:
  - por que: as três rodadas sem queda e as duas classes de defeito;
  - o oráculo de viagem no tempo: as consultas cobertas, as exceções por desenho, as levas e os 10 defeitos;
  - o resolvedor único: a regra, a decisão que contraria 08, seção 5, e os 5 defeitos;
  - o teste aleatório da tela do curral e do tronco: as ações, as falhas de rede, as garantias, as levas e os 9 defeitos;
  - a revisão final: os 17 achados por lente e gravidade, as decisões e por onde cada um passou pelas garantias;
  - o balanço: a revisão final não terminou sem achado alto (7 altos, 4 no curral e no tronco; 8 dos 17 eram conserto
    incompleto ou regressão, 6 deles das próprias etapas da convergência), e a convergência não está demonstrada.
- Também no relatório, todos os números atualizados: o resumo; as entregas, com a linha da convergência; a seção 2, com a
  execução desta etapa e a contagem por arquivo (82 de Node, 29 de navegador); os cenários por nível; o que fica com o dono
  (as decisões da convergência a ratificar, uma delas contra o desenho); a decisão 16; as limitações 1, 3, 10, 11, 13, 15 e 16
  (nova); a tabela do teste aleatório; e o veredito. A seção 6.5 passou a ser o balanço das três rodadas antes da
  convergência.
- Executado nesta etapa, com o código final (`src/` de `bfbdca6`, testes de `d0033b6`):
  - `npm test`: 863 testes, 863 aprovados e 0 falhas (825,4 s), com as 23 sementes fixas (826 aceitos, 443 recusados, 0
    falhas);
  - `npm run ui:check`: 186 testes, 186 aprovados e 0 falhas (433,9 s). A página inicial tem 460.755 bytes de 460.800 (sobram
    45); sob demanda, Import tem 49.608 bytes, Weights 60.822, Health 25.149 e Reproduction 66.937;
  - depois da mudança no `CONTRATOS.md`, `static` e `revisao4.interface` de novo: 26 de 26;
  - a contagem por arquivo pelo registrador (o `node:test` trocado por um contador de `test()`): os 82 arquivos de Node somam
    863, e os 29 de navegador, 186.
- `npm run trava:medir -- --vezes 3`, sem outro processo: 430 comandos, média de 167,8 ms (p50 152,9; p95 358,2), 21,3 s de
  72,2 s na trava (29%). Na etapa das rodadas 2 e 3, a média era 147,8 ms. As três execuções variaram de 149,9 a 169,6 ms.
- Conferido de novo nesta etapa, com os testes de hoje sobre o `src/` de antes de cada etapa:
  - revisão final (`11b744a`): os 8 testes de Node falham por asserção; os 13 de navegador falham, 10 por asserção e 3 pela
    espera de um estado que a tela de então não tinha;
  - viagem no tempo (`d72e518`): os 16 falham. Os 7 cenários de comportamento falham por asserção. O do retrato e as 8
    sequências falham porque o oráculo de hoje usa `Timeline.retratoEm`, que lá não existia; o registro da etapa contava 14,
    com as duas sequências do modelo do teste passando nos dois códigos;
  - resolvedor (`8dc5c35`): os 2 falham, porque não havia a rota;
  - tela do curral (`ee1b2cd`): as 7 regressões falham, 5 por asserção ou espera e 2 do tronco porque `TelaReproducao.sessao()`,
    que o teste lê, ainda não existia.
- Leva de confirmação do motor, com o código final (3900000 a 3900099, 100 sementes × 100 passos, 2 processos): 5.878
  aceitos, 3.290 recusados e 0 falhas. Na viagem no tempo, 741 retratos, 714.564 unidades comparadas, 167.939 com o relógio
  adiantado e 44.905 retratos de hoje conferidos; no resolvedor, 59.497 textos pelos quatro caminhos; a agenda com protocolo
  por categoria, 84 vezes; 96 correções de aplicação conferidas pelas cópias do original. A troca do procedimento de um
  protocolo cumprido e a correção tardia barrada pela carência do original não apareceram de novo.
- Leva de confirmação da tela do curral e do tronco, com o código final (4000 a 4029, 30 sementes × 40 ações, 1 processo):
  30 aprovadas e 0 falhas; 7 sementes sem `localStorage` (8 rascunhos segurados), 1.426 conferências do oráculo, 1.662 blocos
  que saíram conferidos intocados e 607 linhas gravadas.
- `docs/CONTRATOS.md`: a frase do estado desta etapa. Na seção 46, as rotas CONSULTA passam a ser 30 (com `animal.resolver`), e
  `importacao.linhas` entrou na lista das que só mostram registros. Na seção 47, o caminho da rota no código
  (`Identificacao.resolverRota` e `consultaResolver`, que eram exportadas e não estavam citadas). Sem mudança de contrato.
  `docs/fase-0/` não mudou.
- Ficaram de fora desta etapa: o `README.md` ("Última execução" com 809 e 135 testes, "38 arquivos") e o
  `docs/GUIA_DE_IMPLANTACAO.md` continuam com números antigos.
- Durante a etapa, o salvamento automático de fora dela gravou estados intermediários: o commit `752e06c`, com a entrada
  anterior deste arquivo (o conserto da revisão final), e o `b23e823`, com o `CONTRATOS.md` desta etapa. O `src/` e os testes
  não mudaram desde o `d0033b6`. Esta etapa não fez commit nem push.

## 17/11/2026 — Fase 3, conserto pela garantia: a correção e o fato congelado

- O contrato (CONTRATOS, seção 50): por tipo, o que é informado pelo usuário, o que o servidor deriva (e de quê) e o que o
  registro copia do cadastro (tabela A); o que a correção mantém do original enquanto as entradas de que depende não mudam
  (tabela B, `Correcao.CONGELADOS`: 22 valores — 12 cópias, 6 derivados e 4 regras); as garantias b1 a b4 e as regras de
  desenho que valem também para a correção sem mudança.
- `src/Correcao.js` (novo): o ponto único da correção. `entrada(L, ev, propostas)` monta, só das linhas gravadas, a entrada sem
  mudança do evento que vale (o que o servidor propôs vem vazio; o digitado, como foi gravado); `montar(entrada, mudanca)`
  monta o evento corrigido; `contexto`/`congelado` dão o valor do original a todo tratador do motor. As leituras próprias do
  original no `EventService` saíram.
- API: `evento.obter` devolve `correcao` (a entrada sem mudança) e `propostas`; `evento.corrigir` aceita `dados.mudanca` (só o
  que muda), pelo mesmo caminho de validação e efeito do formulário inteiro.
- Tela: a prévia da correção (`TelaEventos.previaCorrecao`) só formata a entrada do servidor pelo tipo do campo — não calcula
  número nem data (a soma do intervalo da próxima aplicação saiu); a prévia própria da reprodução saiu. Página inicial montada:
  de 460.759 para 435.471 bytes (orçamento 460.800).
- Oráculo da correção no teste aleatório (`tests/apoio-fuzz.js`, `oraculoCorrecao`): num passo sorteado à parte, com o estado
  guardado e devolvido (`gas.estado.salvar`/`restaurar` nos fakes), muda de 1 a 4 cadastros e corrige sem mudança até 4 eventos
  de tipos diferentes pelas entradas do servidor e do gerador (b1), compara a bateria da viagem no tempo em hoje e na data do
  evento e a lista dos lançamentos (b4), e corrige um campo só pela mudança (b2; com a data, b3). As sementes fixas exigem
  cobertura do oráculo.
- Defeitos achados e consertados pela causa, cada um com um teste em `tests/correcao.regressoes.test.js` que falha com o `src/`
  de antes da etapa (`b8c513b`) e passa agora:
  - ALTA: a aplicação refazia a conta e a descrição do consumo pela categoria de hoje do produto; o protocolo que deixou de ser
    "a cada N dias" apagava a próxima aplicação proposta; o parto refazia o pasto das crias pela linha do tempo de hoje da mãe
    (e era recusado quando a cria já tinha saído); a venda sem o peso de cada animal refazia a divisão estimada pela pesagem
    retroativa lançada depois;
  - MEDIA: a raça da cria pela raça de hoje da mãe; a correção de cadastro recusada (VALOR_IGUAL) pelo estado de hoje; a prévia
    da correção montada no cliente; o parto só de natimorto sem a certeza do pai gravada (e com o pasto da mãe conferido); a
    correção de cadastro para "não castrado" seguida de castração (CASTRACAO_REPETIDA: o castrado de origem depois do comando
    não contava o próprio comando); a identificação recusada pela regra do número de hoje (reuso, só números); a certeza
    apagada junto com o nascimento perdida; o acerto de brinco lançado errado recusado depois de uma troca posterior; o touro
    de um lote com vários touros que virava fêmea pela correção de cadastro (agora a linha de touro é de um macho, na
    verificação e na trava); a propriedade padrão de hoje no lançamento sem propriedade; a mãe que o bezerro só ganhou depois
    entrando na desmama; a correção de cadastro do nascimento recusada pela certeza que uma correção posterior apagou, e as
    regras entre campos (castrado, reprodutor, partos, a chegada) conferidas com o sexo ou o nascimento que uma correção
    posterior mudou;
  - BAIXA: o nome de hoje do produto na compra do insumo; o nome de hoje do tipo na dedução da venda; o pasto informado que
    nenhum animal recebe (o do lote da compra, o do parto só de natimorto, o da desmama do bezerro que já estava nele)
    conferido como se recebesse animais.
- `tests/correcao.contrato.test.js` (novo): a correção que muda a entrada de que um valor congelado depende — a data refaz o
  valor de antes da reclassificação na posição nova; outro produto copia o cadastro de hoje do produto novo e mantém a carência
  informada —, e a tabela B do contrato é a do código (`Correcao.tabela()`: as 22 chaves, com a mesma natureza).
- `tests/reproducao.test.js`: a correção de cadastro que tornaria castrado o touro de uma cobertura é recusada já pelo motor,
  com o código da regra (`TOURO_CASTRADO`), e não só pela trava (`INTEGRIDADE_LINHA_DO_TEMPO`), com a mesma mensagem — efeito
  do castrado de origem que conta o próprio comando.
- Testes existentes ajustados ao contrato novo, sem afrouxar o que conferem: `tests/fase2.adversarial.test.js` (o modelo
  independente: na correção do parto com a mesma mãe e a mesma data, o pasto vazio das crias é o do original, como a tabela B
  manda); `tests/fase3.fuzz.regressoes.test.js` (a correção do rebanho que declara castrado o macho já castrado por uma
  castração lançada é recusada já pelo motor, CONFLICT `CASTRACAO_REPETIDA`, antes de pedir a justificativa do período fechado
  — a mesma resposta da simulação); `tests/revisao1.financeiro.test.js` (a tela lê `o.correcao`, com o tipo de cada dedução
  vindo do servidor, em vez de remontar pelos papéis; a conferência ganhou a do tipo das deduções na entrada).
- `tests/ui/pastos-importacao.test.js`: a leitura das linhas validadas e do relatório espera o servidor responder
  (`esperarServidor`); sob carga, a seção ainda dizia "Buscando as linhas…" e o teste falhava por tempo, não por defeito.
- Mudanças de contrato além do ponto único: o payload do parto só de natimorto grava `pai_confianca`; o da aplicação com
  protocolo, `recorrencia_protocolo`; a verificação de integridade acusa a linha de touro de um animal que não é macho
  (GENEALOGIA `TOURO_LINHA`; a trava recusa a correção de cadastro que a criaria); o pasto informado (o do lote da compra, o do
  parto, o da desmama) só é conferido como desativado quando recebe animal; o parto sem cria viva não pede nem confere o pasto
  da mãe; `ReproductionService.castradoDeOrigem(f, id, plano)` conta o que o comando grava.
- Leva de busca do oráculo (610000 a 610999, 1.000 sementes × 100 passos, 4 processos): 59.078 aceitos, 32.921 recusados e 8
  falhas, todas triadas e consertadas (os defeitos 11 a 18 da seção 50.8; o 19 veio da primeira leva de confirmação); 37.255
  correções sem mudança aceitas (22.074 pela entrada do servidor, 15.181 pela do gerador), 170 recusas documentadas, 1.665.515
  consultas comparadas, 19.484 correções de um campo (5.296 da data). Antes dela, as sementes fixas acharam o parto só de
  natimorto.
- Primeira leva de confirmação (a partir de 611000): parada na semente 611819 (o par do nascimento e da certeza), depois de 284
  sementes; consertada pela causa, com a regressão, e pela mesma causa as regras entre campos da correção de cadastro. Segunda
  leva de confirmação (a partir de 612000): parada na semente 612769 (o pasto informado do parto só de natimorto), depois de
  108 sementes; consertada pela causa, com a regressão, e pela mesma causa o pasto da desmama.
- Leva nova, limpa, com o código final (613000 a 613999, 1.000 sementes × 100 passos, 4 processos): 58.266 aceitos, 33.396
  recusados e 0 falhas; 36.975 correções sem mudança aceitas (21.907 pela entrada do servidor, 15.068 pela do gerador), 116
  recusas documentadas, 1.709.406 consultas comparadas, 19.320 correções de um campo (5.178 da data).
- Verificado em Node, depois da leva limpa e com estes documentos: `npm test` com 887 testes, 887 passando (84 arquivos; o
  teste aleatório das sementes fixas: 23 sementes × 60 passos, 831 aceitos, 440 recusados, 0 falhas); `npm run ui:check` verde:
  a conferência estática (13 arquivos .html, sem recurso externo; página inicial montada com 435.471 bytes de 460.800; sob
  demanda Import 48 KB, Weights 59 KB, Health 25 KB e Reproduction 62 KB, de 150 KB cada) e 186 testes de navegador, 186
  passando.
- Durante a etapa, o salvamento automático de fora dela gravou estados intermediários (os commits `1aae96d`, `db29996`,
  `71ace1f`, `406cdb0`, `0df68a8`, `b25e4d4`, `9caac72` e `f74267a`, este com a seção 50.10 do `CONTRATOS.md`). Esta etapa não
  fez commit nem push; `docs/fase-0/` não mudou.

## 18/11/2026 — Fase 3, segunda convergência, etapa 2: curral e tronco sem estado escondido, e nenhum cálculo no aparelho

- **O cliente não calcula** (CONTRATOS, seção 51): `tests/cliente.naocalcula.test.js` (novo), com o leitor
  `tests/apoio-naocalcula.js` (novo), lê os `<script>` de todo `src/*.html` e acusa a aritmética de data (somar dias, diferença de
  datas, `Date.parse`/`new Date`/`getDate` e afins, o dia em milissegundos, o ano tirado do texto da data) e a conta com número de
  domínio pelo nome (GMD, ganho, carência, UA, idade, dias, centavos, valor, total, peso, dose, custo, quantidade e outros). O que
  pode ficar é uma lista de 11 entradas, cada uma com o porquê (formatação do instante, do peso e do dinheiro; leitura da data
  digitada; o desvio do relógio para o do servidor; o carimbo do rascunho e da cópia local; a ordenação da tabela; o desenho dos
  gráficos); o teste falha com conta fora da lista e com entrada da lista sem uso, e tem um autoteste do leitor.
- O que virou dado do servidor: os vencimentos do "Dividir em parcelas" (rota nova `financeiro.vencimentos`,
  `FinancialService.vencimentos`: MES, D30, D15, D7, de 1 a 120 parcelas, recusa com o campo); `Fmt.diasEntre` saiu (sem uso);
  "Dados de …" nos arquivos exportados e na faixa sem conexão formatam o instante pelo `Fmt.instante(ms)`, sem `new Date` na tela.
  A prévia da correção da sanidade e a agenda já vinham do servidor (seções 50 e 49); o teste confere que nenhuma tela de domínio
  tem conta. `tests/telas.fase2.test.js`: os vencimentos conferidos pela rota (inclusive D15 e as recusas), não mais pela função
  do aparelho.
- **Curral e tronco sem estado escondido** (CONTRATOS, seção 52), dois defeitos do modo sem localStorage (o rascunho no servidor,
  SP-06), consertados pela causa, cada um com a regressão em `tests/ui/curral.fuzz.regressoes.test.js` que falha com o `src/` de
  antes da etapa (`8b6b4c3`):
  - ALTA: o bloco saía sem a chave guardada quando o rascunho no servidor falhava (só a faixa avisava); se a página fosse embora,
    a linha voltava sem a chave e saía com outra — gravada duas vezes. Agora o bloco que ainda não saiu só sai com a chave
    guardada: senão volta à fila com a chave e o porquê (`[data-nao-guardado]`), e o envio para. O que já saiu antes sai de novo
    com a chave dele (regressão 7, curral e tronco);
  - MEDIA: a falha do rascunho adiado não aparecia no curral nem no tronco (só o formulário de registro ouvia) e o rascunho não ia
    de novo sem outra mudança na tela. Agora `App` põe a faixa em qualquer tela (`Rascunhos.aoFalhar`) e a tira quando o servidor
    confirma (`Rascunhos.aoGuardar`, novo), e `Rascunhos` tenta de novo sozinho 5 s depois da falha (regressão 8, curral e tronco).
- **O teste aleatório do curral e do tronco** (`tests/ui/curral.fuzz.test.js`, `tests/ui/apoio-curral.js`) gera agora: o modo do
  rascunho fixo por `FUZZ_MODO=semLS|comLS`; sem localStorage, o rascunho no servidor que falha (transporte, falha interna,
  ocupado, resposta perdida, pedido perdido, segurado) e a página que vai embora de repente (`rede.rascunhoBloqueado`); as datas
  das trocas do 0457 mais sorteadas; o brinco repetido de uma linha em qualquer estado (`repetir`: na fila, no ar, sem
  confirmação, gravada, com aviso, recusada, pendente); o brinco conferido e não lançado antes de "Mudar", com a resposta chegando
  na sessão nova e o brinco lançado de novo; a queda de sinal em várias conferências (`semSinal`). O oráculo confere também: nenhuma
  linha de bloco no ar ou gravado oferece "Corrigir o brinco" (além das outras ações) nem muda de animal ou de valor; o bloco que
  volta sem resposta só quando nada com a chave dele saiu, e com o porquê na tela; a linha, a mensagem do servidor e a conferência
  com o brinco, a categoria e o pasto do servidor NA DATA da sessão (`animal.resolver` com `ids`, fora da rede da página); "Corrigir
  o resultado" com o texto digitado; o aviso "o novo resultado substituiu o anterior" e "Substituir pelo peso novo" em todo caminho
  que substitui; a pendente com resposta do servidor resolvida (ou barrada por outra linha do mesmo animal); sem localStorage, o
  rascunho do servidor igual à tela antes de recarregar, sair e terminar, a faixa quando o rascunho falhou e a página recarregada
  igual ao rascunho do servidor. O modelo foi acertado onde estava errado (a conferência pergunta junto as pendentes; a chave e a
  recusa que chegam enquanto o rascunho assenta antes de "Terminar"), sem afrouxar o oráculo.
- Levas, com o código final: 152 sementes × 40 ações sem localStorage, 152 × 40 com localStorage, 32 × 100 sem e 32 × 100 com
  (4 processos): 368 sementes, 0 falhas, 7.216 linhas gravadas e 21.609 verificações do oráculo (os números por garantia estão na
  seção 52.7 do CONTRATOS). As levas de busca antes dela (160 sementes × 40) só acharam erros do modelo do teste.
- Verificado em Node, com o código final e estes documentos: `npm test` com 890 testes, 890 passando (85 arquivos; o teste
  aleatório das sementes fixas: 23 sementes × 60 passos, 831 aceitos, 440 recusados, 0 falhas); `npm run ui:check` verde duas
  vezes seguidas: a conferência estática (13 arquivos .html, sem recurso externo; página inicial montada com 435.895 bytes de
  460.800; sob demanda Import 48 KB, Weights 60 KB, Health 25 KB e Reproduction 63 KB, de 150 KB cada) e 190 testes de navegador,
  190 passando, nas duas vezes.
- Durante a etapa, o salvamento automático de fora dela gravou estados intermediários (os commits `8b6b4c3`, no reinício do
  contêiner, e `c250a07` e seguintes). Esta etapa não fez commit nem push; `docs/fase-0/` não mudou.

## 18/11/2026 — Fase 3, segunda convergência, conserto da rodada 1 da revisão

- A revisão depois da primeira convergência achou 17 problemas (7 altos), de duas classes: o fato congelado na correção e
  estados do curral, do tronco e do rascunho que o teste aleatório da interface não gerava. Cada um tem um teste que falha com o
  `src/` de antes (commit `67ac9de`) e passa agora — `tests/convergencia2.r1.test.js` (novo, 12 testes: os achados do servidor)
  e `tests/ui/convergencia2.r1.test.js` (novo, 11 testes de navegador: os da interface) —, o conserto pela causa e o oráculo que
  deixou passar, estendido (CONTRATOS, seção 53, com a tabela dos achados).
- ALTA: o diagnóstico sem estação (o padrão do tronco) é da exposição mais recente da fêmea antes dele, como o parto — não conta
  mais para a estação anterior (prenhez e perda gestacional falsas); a dose de um animal digitada na aplicação por peso fica no
  payload (`doses_informadas`) e vem na entrada da correção — a correção da data ou da dose por kg não a refaz pelo peso nem é
  recusada por SEM_PESO; o lote e a validade na entrada de insumo sem controle de estoque são recusados (CAMPO_NAO_SE_APLICA), não
  descartados; sem localStorage, o rascunho no servidor vale pela versão (o pedido atrasado não apaga a chave do bloco gravado; o
  removido fica como marca); o formulário de registro só envia com a chave guardada (a regra 52.1 em todo caminho); a mudança da
  correção de cadastro acha o item pelo animal e pelo campo (`MUDANCA_AMBIGUA` sem o campo).
- MEDIA: a agenda vence o nunca aplicado no dia em que o protocolo passou a valer; a entrada da correção do parto lê do payload se
  o pasto e a raça das crias foram digitados (`pasto_crias_informado`, `racas_informadas`) — `propostas` saiu do `evento.obter`; a
  estação do original vale só com a mesma data (`REPRODUCAO.estacao` na tabela B: 23 chaves, 5 REGRA); a compra do insumo conta
  como uso do produto (`PRODUTO_EM_USO`); "Corrigir o brinco" passa pela regra do repetido (`darAnimal`, a mesma da pendente
  conferida); a pendente sem sinal se lê "pendente: a conferir no servidor", com o porquê, e o toque em "Conferir os brincos
  pendentes no servidor" sem resposta avisa; o índice dos rascunhos que falhou sozinho vai de novo.
- BAIXA: a previsão de parto só pela exposição tem a margem (a janela dos indicadores); o comando que tira o movimento de um dia
  contado (o desfazer da importação, a correção para outro produto ou para o nome livre) é recusado pelo motor com
  CONTAGEM_POSTERIOR e o caminho do comando; o contador do tronco conta as fêmeas achadas.
- Achado pelo teste aleatório do curral estendido (semente 70005), a mesma causa do "Corrigir o brinco" por outro caminho: a linha
  que voltava de um bloco desfeito e a de "Pesar de novo" do mesmo animal saíam no mesmo bloco (ANIMAL_REPETIDO). Consertado no
  ponto em que o bloco nasce (`uidsDoBloco`, curral e tronco: um animal por lançamento), com a regressão.
- Achado pela leva do teste aleatório do curral (semente 80028), a mesma causa do botão das pendentes por outro caminho: com a
  resposta do servidor perdida, o toque em "Conferir os brincos pendentes no servidor" ficava sem resposta na tela até o prazo do
  aparelho (45 s), e o toque repetido pedia de novo. Agora o botão diz "Conferindo os brincos pendentes no servidor…", travado,
  até a resposta ou o prazo (curral e tronco), com a regressão (achado 13, a resposta perdida).
- Achado pela leva do teste aleatório de domínio (sementes 720208, 720241 e 720043), uma lacuna do oráculo de tempo, não do
  sistema: com o achado 8, o vencimento do nunca aplicado depende do início do protocolo, que a aplicação retroativa (ou o estorno
  dela) noutro animal move — por desenho (05, RN-058). A impressão digital do protocolo (`protocolosEm`) passou a levar o início
  de vigência, e a leva foi refeita do começo com o oráculo estendido.
- Oráculos estendidos: no teste aleatório de domínio (`tests/apoio-fuzz.js`), a correção da dose por kg, a dose digitada por peso
  e o pasto das crias na correção da data, a mudança de um dado (e tirar um dado) da correção de cadastro com dois dados do mesmo
  animal, a agenda desde o início do protocolo e o lote da entrada de estoque; no do curral e do tronco
  (`tests/ui/curral.fuzz.test.js`, `tests/ui/apoio-curral.js`), o rascunho que chega atrasado ao servidor (`segurarAntes`), a falha
  só do índice (a falha mira rota e chave), "Corrigir o brinco" com o brinco de outra linha, nenhum bloco com o animal repetido, o
  rótulo da pendente, o contador do tronco, a resposta do botão das pendentes, e nada preso depois de o servidor voltar.
- Testes existentes ajustados ao contrato novo, sem afrouxar o que conferem: `tests/reproducao.test.js` (a janela do nível 3 com
  a margem da seção 40), `tests/sanidade.agenda.test.js` e `tests/revisao.final.fase3.test.js` (o nunca aplicado vence no início
  do protocolo), `tests/sanidade.test.js` (o payload com `doses_informadas`), `tests/correcao.contrato.test.js` (a tabela B com
  23 chaves, 5 REGRA), `tests/ui/sanidade.test.js` (o protocolo da agenda cadastrado antes das doses atrasadas) e o cenário de
  aceitação da sanidade (`src/TestRunner.js`, passo 058-059: o protocolo de dose única praticado desde a primeira aplicação, no
  S1, e a pendência do S3 vencida desde então, com a data conferida). Na retomada depois do reinício do contêiner, o `npm test`
  completo achou mais três testes do contrato de antes, ajustados sem afrouxar o que conferem: `tests/revisao2.fase3.motor.test.js`
  (o desfazer da importação que mudaria o saldo de uma contagem posterior é recusado já pelo motor — CONFLICT CONTAGEM_POSTERIOR,
  a contagem no conflito e "desfaça a importação e conte de novo" — e não só pela trava; achado 16),
  `tests/revisao2.fase3.zootecnia.test.js` e `tests/revisao3.fase3.zootecnia.test.js` (o nunca aplicado vence no dia em que o
  protocolo passou a valer: o cadastro, ou a primeira aplicação com ele, se antes; a ficha continua igual à agenda; achado 8).
- Retomada depois do reinício do contêiner (cerca de 04:40 UTC): o que estava em disco foi salvo nos commits `c1387fc` e `198bb8f`;
  cada achado foi conferido de novo — os 12 testes de `tests/convergencia2.r1.test.js` e os 11 de `tests/ui/convergencia2.r1.test.js`
  falham todos com o `src/` de antes (`67ac9de`), cada um pelo motivo do achado, e passam com o de agora; os roteiros da revisão
  (os do servidor) dão o resultado certo. As levas, que o reinício matou, foram rodadas de novo do começo.
- Achado pela leva do teste aleatório de domínio (semente 7600019), uma lacuna do oráculo estendido nesta etapa, não do sistema: a
  correção da dose por kg de uma medicação de 18/09 (0,01 → 0,03 mL/kg) mudaria o saldo do frasco num dia contado (13/11) e foi
  recusada com CONFLICT CONTAGEM_POSTERIOR, como o desenho manda (CONTRATOS, seções 44 e 50.5); o oráculo só aceitava a recusa
  VALIDATION. Agora aceita e conta essa recusa (`soContagemPosterior`), e a leva foi refeita do começo com o oráculo acertado.
- Teste aleatório do curral e do tronco, com o código final (40 ações por semente, 2 processos): 50 sementes sem localStorage
  (91000 a 91049) e 50 com localStorage (92000 a 92049), 100 aprovadas e 0 falhas; 4.722 verificações do oráculo e 1.603 linhas
  gravadas; sem localStorage, 23 rascunhos que chegaram atrasados ao servidor, 12 falhas só do índice, 5 blocos que não saíram por
  falta da chave guardada e 589 conferências de "nada preso depois de o servidor voltar"; 71 "Corrigir o brinco" (22 barrados por
  outra linha do mesmo animal, 16 com o aviso de pesar de novo), 757 rótulos de pendente sem sinal e 1.982 contadores do tronco
  conferidos (os números por modo estão na seção 53.5 do CONTRATOS).
- Teste aleatório de domínio, com o código final e o oráculo acertado (7600000 a 7600299, 300 sementes × 100 passos, 4
  processos): 17.395 aceitos, 9.949 recusados e 0 falhas; 11.342 correções sem mudança aceitas (6.714 pela entrada do servidor e
  4.628 pela do gerador), 4.343 mudanças de um campo (1.588 da data), 508.977 consultas comparadas depois da correção, 96.831
  vencimentos da agenda no início do protocolo e 2.031.536 unidades da viagem no tempo.
- Verificado em Node, com o código final: `npm test` com 902 testes, 902 passando (86 arquivos; 696,3 s; o teste aleatório das
  sementes fixas: 23 sementes × 60 passos, 831 aceitos, 440 recusados, 0 falhas); `npm run ui:check` verde: a conferência
  estática (13 arquivos .html, sem recurso externo; página inicial montada com 437.393 bytes de 460.800; sob demanda Import 48 KB,
  Weights 62 KB, Health 25 KB e Reproduction 64 KB, de 150 KB cada) e 201 testes de navegador, 201 passando (475,2 s).
- `docs/CONTRATOS.md`: o estado ganhou a frase da segunda convergência; seção 53 com a tabela dos achados, as regras novas, os
  oráculos estendidos (também a recusa da dose por kg pela contagem posterior), as decisões e as levas (53.5).
- Durante a etapa, o salvamento automático de fora dela gravou estados intermediários (os commits `c1387fc`, `198bb8f`, no
  reinício do contêiner, e `53fdbad`). Esta etapa não fez commit nem push; `docs/fase-0/` não mudou.

## 18/11/2026 — Fase 3, segunda convergência, conserto da rodada 2 da revisão

- A revisão depois da rodada 1 achou 17 problemas (10 altos, 6 médios e 1 baixo), das mesmas duas classes: o fato congelado na correção (o valor que o
  original copiou, derivou ou recebeu digitado, refeito pelo estado de hoje ou pela entrada errada) e estados do curral e do
  tronco que o teste aleatório da interface não gerava. Cada um tem um teste que falha com o `src/` de antes (commit `5e69ebf`) e
  passa agora — `tests/convergencia2.r2.test.js` (novo, 12 testes: os achados do servidor) e `tests/ui/convergencia2.r2.test.js`
  (novo, 11 testes de navegador: os da interface e os 3 do teste aleatório estendido) —, o conserto pela causa e o oráculo que
  deixou passar, estendido (CONTRATOS, seção 54, com a tabela dos achados).
- ALTA: o aborto é do dono da prenhez que ele encerra (a regra do parto e do diagnóstico sem estação), e a exposição em curso no
  parto ou no aborto continua na previsão; a verificação confere a cópia na mesma linha do lançamento — o cabeçalho da aplicação
  (lote, fabricante, via, veterinário e os demais), a dose × a base do rateio do consumo, a soma das doses × a saída do frasco, o
  lote da saída, o rateio × o modo e o método da pesagem e da desmama — e a trava recusa a correção do lançamento cuja fonte que ela
  lê foi mexida à mão; o pasto de destino da desmama fica gravado também com o bezerro já nele (o estorno da transferência que o
  pôs lá é conflito, não muda a desmama em silêncio); a correção do lançamento que criou o animal não desfaz a raça corrigida na
  ficha; trocar o produto (ou o protocolo) na aplicação troca o que veio do anterior, e a carência fica com o servidor; a estação
  do diagnóstico vem do filtro da lista de Fêmeas, nunca da data de hoje; a venda dividida por cabeça continua por cabeça na
  correção; os valores congelados leem a marca do digitado (apagar a dose, o pasto, a raça ou a carência digitados os refaz como
  no registro).
- MEDIA: o pasto do parto só de natimorto fica no payload e vem na entrada da correção; a certeza apagada junto com o dado fica fora
  da entrada da correção de cadastro, e tirar o que o lançamento não tem é recusado (`MUDANCA_SEM_ITEM`); o intervalo do protocolo
  continua congelado com a próxima aplicação digitada (`proxima_informada`); sem localStorage, "Terminar" só termina com o rascunho
  do servidor apagado (a faixa da falha só de remoção diz que é a remoção); a recusa do servidor ao resolvedor (a data futura) não
  é falta de sinal no curral e no tronco; a pendente barrada por outra linha do mesmo animal se lê "barrada" e pede para tirar uma
  das duas.
- BAIXA: as mensagens do par do dado e da certeza na correção de cadastro em português do pecuarista, com o conselho certo.
- Payload novo (marcas do digitado): `quantidade_informada`, `carencia_informada`, `fabricante_informado`, `proxima_informada` (com
  o intervalo do protocolo sempre que ele é "a cada N dias") e `pasto_destino_id` no parto sem cria viva. Indicadores da estação:
  `abortos` (as fêmeas com o desfecho do aborto).
- Oráculos estendidos: no teste aleatório de domínio (`tests/apoio-fuzz.js`), a soma das estações conta cada parto, aborto e
  diagnóstico uma vez só (`INDICADORES:DONO`), a ficha corrige também a raça (pelo mesmo sorteio do nome: a sequência das sementes
  fixas não mudou — 831 aceitos e 440 recusados, como antes), o efeito da desmama exige o pasto informado gravado, o da sanidade
  lê as marcas da carência e do fabricante, e a correção da data mantém a próxima digitada; no do curral e do tronco
  (`tests/ui/curral.fuzz.test.js`), o "Terminar" com a remoção do rascunho que falha, o rascunho do servidor depois do "Terminar"
  e o rótulo da pendente barrada (o oráculo de antes exigia "a conferir no servidor" também dela); e a rede do teste passou a
  gerar a recusa do servidor à conferência do brinco (nenhuma ação a gerava), com o oráculo do lançamento, das pendentes, do
  "Corrigir o brinco" e do rótulo. Com ele, dois defeitos a mais: o "Corrigir o brinco" do curral dizia "sem resposta, corrija com
  sinal" diante da recusa (o achado 15 num caminho que o conserto não tinha coberto) e, sem localStorage, o envio que não saía por
  falta da chave guardada (só o índice do rascunho falhou) voltava à fila na tela sem ser guardado de novo — o servidor ficava com o
  bloco "saindo" (defeito da etapa 2, achado pela semente fixa 14 com a sequência nova); e a linha que não entrava na data antiga
  (a fêmea morta), recusada na conferência da data nova, se lia "não entra" (a marca velha ficava; semente 95022). Os três
  consertados, com teste que falha sem o conserto.
- Testes existentes ajustados ao contrato novo, sem afrouxar o que conferem: `tests/sanidade.test.js` (o payload com as marcas
  `quantidade_informada` e `carencia_informada`), `tests/pesagem.test.js` (a linha "média do lote" sem o lote também é o método
  diferente do das outras linhas: dois achados), `tests/correcao.regressoes.test.js` (a carência copiada do produto vem em branco na
  entrada; a desmama do bezerro que já estava no pasto informado grava o pasto com origem = destino), `tests/manejo.test.js` (a
  mesma desmama: a linha com origem = destino, e o bezerro continua no pasto),
  `tests/ui/sanidade.test.js` (a aplicação dos pendentes deixa a carência em branco; a revisão mostra a do produto) e
  `tests/ui/reproducao.test.js` (sem o filtro da estação, o diagnóstico abre sem estação).
- Levas com o código final: teste aleatório de domínio, 300 sementes novas × 100 passos (7700000 a 7700299): 18.273 aceitos,
  9.577 recusados, 0 falhas (11.574 correções sem mudança e 4.401 mudanças de um campo conferidas; 206 conferências de
  `INDICADORES:DONO`; 2.299.599 unidades da viagem no tempo; 185.786 textos do resolvedor). Teste aleatório do curral e do
  tronco, 40 ações: 50 sementes sem localStorage (95000 a 95049) e 50 com (96000 a 96049), 0 falhas (36 recusas do servidor à
  conferência geradas; 225 rótulos de recusada e 186 de barrada conferidos; 82 "Terminar" sem localStorage com o rascunho do
  servidor apagado e 33 com a remoção sem confirmação, avisada). `npm test`: 914 testes, 0 falhas. `npm run ui:check`: 212
  testes, 0 falhas; a página inicial com 428 KB de 450 KB.

## 18/11/2026 — Fase 3, relatório da segunda convergência

Por quê: a segunda convergência teve duas etapas pela garantia e duas rodadas de revisão. A correção e o fato congelado estão na
seção 50, o curral e o tronco sem estado escondido e o cliente que não calcula nas seções 51 e 52, e as duas rodadas nas seções 53
e 54. Isso precisava entrar no relatório da fase com os números de uma execução feita agora e com um balanço honesto. A última
rodada terminou sem achado alto? Não terminou: teve 10 altos. Esta etapa não mudou código.

- `docs/RELATORIO_FASE3.md`: subseção nova 6.6.7, "Segunda convergência", dentro de "Convergência da Fase 3". Ela traz:
  - por que: os 17 achados da revisão final (7 altos) e as duas classes que continuaram;
  - o oráculo da correção e do fato congelado: as tabelas A e B (23 valores), o ponto único, as garantias b1 a b4, o oráculo, as
    levas e os 21 defeitos, com a origem de cada um;
  - o curral e o tronco sem estado escondido e o cliente que não calcula: o gerador e o oráculo ampliados, as regras novas, as
    levas e os 3 defeitos. Os dois do curral saíram da leitura do código, e não de uma semente;
  - as duas rodadas: 17 achados (7 altos) e 17 (10 altos), por lente e gravidade, as decisões, os defeitos que o teste aleatório
    estendido achou e por onde cada achado passou pelas garantias;
  - o balanço, com a curva de achados por rodada (29, 25, 25, 17, 17 e 17; altos 14, 8, 5, 7, 7 e 10) e a classificação das
    duas rodadas. A última rodada não terminou sem achado alto; o curral e o tronco tiveram, pela primeira vez, uma rodada sem
    alto; o fato congelado na correção não caiu; os 17 consertos da rodada 2 não foram revisados. A convergência não está
    demonstrada.
- Também no relatório, todos os números foram atualizados:
  - o resumo e as entregas, com a linha da segunda convergência;
  - a seção 2, com a execução desta etapa e a contagem por arquivo (87 de Node, 31 de navegador);
  - os cenários por nível (a correção de um fato passado; o cliente não calcula);
  - o que fica com o dono (40 arquivos; a verificação nova das cópias; as decisões a ratificar);
  - a decisão 17 nova, e as 6 a 9 com o que ela mudou;
  - as limitações 3, 6, 9, 10, 11, 12, 13 e 15;
  - a tabela do teste aleatório e o veredito.
- Executado nesta etapa, com o código final (`src/` de `c4721eb`, testes de `b9a2072`):
  - `npm test`: 914 testes, 914 aprovados e 0 falhas (903,0 s), com as 23 sementes fixas (831 aceitos, 440 recusados, 0
    falhas);
  - `npm run ui:check`: 212 testes, 212 aprovados e 0 falhas (527,5 s). A página inicial tem 438.227 bytes de 460.800 (sobram
    22.573); sob demanda, Import tem 49.584 bytes, Weights 65.924, Health 25.078 e Reproduction 68.215;
  - depois da mudança no `CONTRATOS.md`, `static`, `revisao4.interface` e `correcao.contrato` de novo: 29 de 29;
  - a contagem por arquivo pelo registrador: os 87 arquivos de Node somam 914, e os 31 de navegador, 212.
- `npm run trava:medir -- --vezes 3`, sem outro processo: 430 comandos, média de 176,4 ms (p50 172,8; p95 382,6), 23,7 s de
  75,9 s na trava (31%). No relatório da primeira convergência, a média era 167,8 ms (21,3 s de 72,2 s na trava). As três
  execuções variaram de 174,3 a 188,9 ms.
- Conferido de novo nesta etapa, com os testes de hoje sobre o `src/` de antes de cada etapa:
  - correção (`b8c513b`): os 21 de `correcao.regressoes` falham, 20 por asserção e 1 porque `evento.obter` ainda não trazia a
    entrada da correção;
  - rodada 1 (`67ac9de`): os 12 de `convergencia2.r1` falham por asserção;
  - rodada 2 (`5e69ebf`): os 12 de `convergencia2.r2` falham por asserção.
- Levas de confirmação com o código final, nesta etapa:
  - teste aleatório de domínio, 7800000 a 7800099 (100 sementes × 100 passos, 2 processos): 5.925 aceitos, 3.253 recusados e
    0 falhas. Foram 3.866 correções sem mudança aceitas (2.280 pela entrada do servidor e 1.586 pela do gerador; 6 recusas
    documentadas), 1.514 mudanças de um campo (492 da data) e 175.403 consultas comparadas. Também houve 74 conferências de
    `INDICADORES:DONO`, 720.445 unidades da viagem no tempo e 59.415 textos do resolvedor;
  - teste aleatório do curral e do tronco, 40 ações: 15 sementes sem localStorage (98000 a 98014) e 15 com ele (99000 a
    99014), 30 aprovadas e 0 falhas. Foram 1.476 verificações do oráculo, 684 linhas gravadas e 1.438 blocos conferidos
    intocados. Sem localStorage: 97 rascunhos do servidor conferidos com a tela, 17 páginas que foram embora de repente e 24
    "Terminar" com o rascunho apagado.
- `docs/CONTRATOS.md`:
  - a frase do estado desta etapa;
  - na seção 54, o número de altos da rodada 2 era 7 e passou a 10, com 6 médios e 1 baixo; os achados 2 e 6 são o mesmo
    defeito;
  - na seção 46, as rotas CONSULTA passam a ser 31, com `financeiro.vencimentos`, que não lê fato e fica fora da tabela.

  Sem mudança de contrato. `docs/fase-0/` não mudou.
- Neste arquivo, a entrada do conserto da rodada 2 dizia "17 problemas (7 altos)", e o certo é 10 altos, 6 médios e 1 baixo.
- Ficaram de fora desta etapa: o `README.md` ("Última execução" com 809 e 135 testes, "38 arquivos") e o
  `docs/GUIA_DE_IMPLANTACAO.md` (38 arquivos) continuam com números antigos. Esta etapa não fez commit nem push.

## 18/11/2026 — Fase 4, etapa BASE: folga na página inicial, tela Financeiro e a conciliação das três visões

Por quê: a Fase 4 começa. Antes das telas e dos comandos financeiros (E4.1 a E4.7), a etapa abre a fase sem quebrar as
anteriores, dá folga à página inicial (428 KB de 450 KB depois das convergências da Fase 3), liga o esqueleto da tela Financeiro aos
lançamentos que já existem desde a Fase 2 e põe a identidade das três visões (07, seção 2.1) como função pura conferida depois de
cada comando, de cada passo do teste aleatório e na base de demonstração. Contrato na seção 55 de `docs/CONTRATOS.md`.

- `EventCatalog.FASE_ATUAL = 4`. Os tipos da Fase 4 (lançamento financeiro, rateio) seguem inativos até terem campos; os das fases
  anteriores não mudam (`tiposAtivos()` = `tiposAtivos(3)`). O módulo Financeiro entra no menu com a tela `Financial`, sob demanda.
  As rotas da Fase 4 sem tratador continuam `NOT_FOUND` com a fase.
- Folga na página inicial: `Events` (lista, detalhe, prévia da correção e estorno) e `Settings` (Configurações) saíram do `Index` e
  vêm sob demanda (módulos EVENTOS, `rotas: ['eventos', 'evento']`, e CONFIGURACOES, `rotas: ['config']`; `Api.TELAS_SOB_DEMANDA`),
  pelo mesmo mecanismo da seção 37. A página inicial caiu de 428 KB para 363 KB (meta ≤ 380 KB, conferida em
  `tests/telas.sobdemanda.test.js`). O registro de evento (o botão global) continua na página inicial: a rota `evento/novo` é do
  `Components` e ganha da raiz `evento` do módulo. Para o usuário, só o carregamento curto na primeira vez.
- Tela `Financial.html` (sob demanda): a lista dos lançamentos com os filtros (competência, tipo, natureza, conta, parceiro, pasto,
  situação, pagamento, busca), os totais e as páginas do servidor, e o detalhe de cada um (parcelas com a situação de hoje e os dias
  de atraso, o rateio e o valor de cada animal, o que ficou sem alocar, o evento que o criou e o que o anulou, os documentos). Nenhum
  número calculado no aparelho.
- Rotas novas (consultas, seção 55): `financeiro.lancamentos`, `financeiro.lancamento` (`FinancialService.consultaLancamentos`,
  `consultaLancamento`) e `financeiro.conciliacao` (`Conciliacao.consulta`).
- `src/Conciliacao.js` (novo, puro): `fatos(tx)` lê uma vez as linhas vigentes; `caixa` (visão 1), `resultado` (visão 2, com o custo
  de aquisição de quem saiu em três linhas e a competência por período pelo maior resto por mês e por dia), `posicao` (a receber, a
  pagar, custo do rebanho ativo, insumos, despesa antecipada líquida de receita antecipada, saldo de abertura, não operacional),
  `identidade(t)` (a aritmética da 2.1), `termosEm` e `conferir` (a identidade no fim de cada mês e no período, e os meses somando o
  período). Regra de tempo: só o lançamento com competência até D, a parcela paga até D e a saída até D; o histórico anterior ao
  marco zero fica fora das três visões.
- Testes: `tests/conciliacao.test.js` (o caso do 07, seção 2.2, mês a mês e nas três datas da conciliação; o arrendamento anual da
  1.1; a parte até o dia; o que a identidade acusa; a regra de tempo; 400 bases sorteadas), `tests/financeiro.lancamentos.test.js`
  (as três rotas por todo caminho que grava lançamento — rebanho inicial com abertura, compra importada e a histórica, venda com
  retenção, morte com custo e o estorno, entrada de estoque e consumo, correção sem mudança, desfazer da importação — e a regra de
  tempo pela rota), `tests/ui/fase4.base.test.js` (Playwright: Eventos e Configurações sob demanda, falha de rede e volta;
  Financeiro a 1280 e 360 px). A identidade passou a ser conferida também depois de cada comando dos testes que usam
  `tests/apoio-sistema.js` e `tests/apoio-eventos.js` (conferida por mutação: tirar o consumo dos insumos derruba os testes de
  estoque) e na base de demonstração (`tests/acceptance.test.js`: três anos, todo fim de mês fecha). Testes ajustados ao que mudou de
  propósito, sem enfraquecer: a fase e os módulos (`events`, `api`, `telas.sobdemanda`, `interface`, `ui/interface`,
  `ui/sobdemanda`: o Financeiro no menu; Relatórios como o módulo ainda não entregue; as Configurações pedidas sob demanda).
- Teste aleatório (`tests/apoio-fuzz.js`): `oraculoConciliacao` depois de todo passo que grava (a identidade em todo fim de mês e no
  período, a soma dos meses, e os termos de hoje contra um modelo das linhas cruas, com o custo do rebanho ativo = a soma da projeção
  `custo_aquisicao`); a viagem no tempo ganhou os grupos `conc` e `lanc`; o oráculo da correção, a conciliação na bateria b4.
  As sementes fixas passam a exigir que o oráculo novo confira de verdade (custo do rebanho ativo, saldo de abertura, insumos e custo
  de aquisição de quem saiu). Leva nova com o código final: 200 sementes × 100 passos (8100000 a 8100199), 11.927 aceitos, 6.654
  recusados, 0 falhas; a conciliação conferida em 11.043 passos (102.437 fins de mês). Por mutação (a saída do dia D fora do rebanho
  ativo), a semente 8100003 falha no passo 53 com `CONCILIACAO:IDENTIDADE`.
- Executado com o código final: `npm test` 926 testes, 926 aprovados, 0 falhas (907,7 s; sementes fixas 831 aceitos, 440 recusados, 0
  falhas); `npm run ui:check` 217 testes de navegador, 217 aprovados, 0 falhas (507 s), página inicial com 371.434 bytes (363 KB) de
  450 KB, Financial 12 KB, Events 29 KB e Settings 36 KB sob demanda. Antes de mudar o código, `npm test` deu 914 de 914.
- Ficou para as próximas etapas (seção 55, "Premissas"): a baixa não antes da competência (E4.2), o avulso de aquisição rateado 100% e
  o período só em custeio e outra receita (E4.1), o rateio vigente em D (E4.3). `docs/fase-0/` não mudou (o 01, seção 6.2, ainda diz
  que Events e Settings ficam na página inicial; atualizar na entrega da fase). Esta etapa não fez commit nem push.

## 18/11/2026 — Fase 4, E4.1 e E4.2: lançamento avulso, plano de contas, parcelas e fluxo de caixa

- LANCAMENTO_FINANCEIRO ativo (`EventCatalog`): receita ou despesa fora de evento de animal, com conta (custeio, outra receita ou
  não operacional), parceiro, competência, período opcional (só custeio e outra receita, a partir da data), quantidade, pasto
  (obrigatório no arrendamento), categoria, registro a que se refere, documento e parcelas — em aberto ou "Já pago em". Um tratador
  (`EventService.lancamentoAvulso_`) no registro, na simulação, na correção (`Correcao.entradaAvulso_`) e no estorno; sem rateio
  entre animais nesta etapa (o pasto fica no lançamento). As naturezas que nascem nos próprios eventos são recusadas com o caminho.
- Plano de contas: `conta.salvar` (`Config`) cria, renomeia, reordena, desativa e reativa; a combinação natureza × tipo × grupo ×
  classe segue 03a, 4.13; o código não muda; a classificação trava depois do primeiro lançamento; a conta do sistema não se
  desativa; conta não se apaga. Tela em Configurações → "Plano de contas".
- Títulos (`src/Caixa.js`, novo): `parcela.baixar` (inteira, parcial = desdobramento, em lote até 200, juros, multa e desconto, o
  valor pago conferido — RN-081 —, não antes da competência nem no futuro, o encontro de contas da venda com as deduções retidas),
  `parcela.desfazerBaixa`, e as extras `parcela.desdobrar` e `parcela.simular`. O período fechado pede o aviso pela trava única
  (`AuditService.avisoDasBaixas_`). Na correção de qualquer evento, a baixa vai para a parcela correspondente do substituto
  (RN-046; `Correcao` tabela B `PARCELAS.baixa`), e sem ela é CONFLICT `PARCELA_LIQUIDADA` (o CT-15 inteiro passa).
- Fluxo de caixa (`financeiro.fluxoCaixa`): realizado e previsto por dia, semana ou mês numa data D qualquer, os vencidos à parte e
  o saldo a partir do saldo inicial informado, que é uma observação com data (antes dela, sem saldo; o pagamento lançado depois com
  data anterior muda só o movimento anterior). Títulos a pagar e a receber (`financeiro.titulos`, extra) com a situação em D.
- Integridade: invariantes 21 (avulso), 22 (parcela paga), 23 (desdobramento, também só no título que se divide) e 24 (encontro de
  contas) em `FinancialService.conferir`, as mesmas na verificação e na trava.
- Telas (Financeiro, sob demanda): "Novo lançamento", "A pagar e a receber" (totais, filtros, ações por linha, baixa em lote) e
  "Fluxo de caixa" (indicadores, gráfico de barras do líquido e de linha do saldo do kit, tabela); a folha da baixa confere o valor
  pago pelo servidor; o detalhe do lançamento ganha as ações de cada parcela.
- Achados do teste aleatório, cada um com o teste do caminho escrito antes do conserto (e conferido falhando sem ele):
  a entrada da correção (`evento.obter`) trazia a parcela dividida (CANCELADA) junto com as que nasceram dela (as parcelas não
  somavam); a baixa parcial e a divisão em título de parcelas iguais (frete, custo da morte, entrada de estoque…) que a
  correção sem mudança não refazia — agora só no título que se refaz parcela a parcela (`TITULO_EM_PARTES_IGUAIS`, invariante
  23 na integridade); a baixa levada à parcela errada entre duas iguais (a paga no pedido, depois a de mesma forma); a forma
  do pagamento passada às parcelas em aberto do título de parcelas iguais (a entrada usa a forma das em aberto; o desfazer
  devolve a prevista); e, da Fase 3, a correção da entrada de estoque para outro produto sem o aviso do saldo negativo do
  produto que sai (`tests/estoque.test.js`).
- Testes: `tests/financeiro.caixa.test.js` (novo, 15 testes), `tests/ui/fase4.caixa.test.js` (novo, 7 testes de navegador),
  `tests/estoque.test.js` (o produto que sai na correção), `tests/estorno.test.js` (o avulso), `tests/events.test.js`,
  `tests/api.test.js` e `tests/ui/interface.test.js` (a fase, o catálogo, as rotas e o seletor de eventos com o lançamento
  financeiro, ajustados ao que mudou de propósito), `tests/correcao.contrato.test.js`
  (a tabela B com `PARCELAS.baixa`: 24 valores, 13 COPIA), `tests/fase2.fuzz.test.js` (sementes fixas 445, 505 e 611; os
  oráculos novos precisam conferir de verdade).
- Teste aleatório (`tests/apoio-fuzz.js`): o gerador do avulso e as ações de baixa, desfazer, divisão e plano de contas; os
  oráculos do efeito, da correção (com a baixa transportada), do período fechado, do estorno imediato e da viagem no tempo
  (grupos `fluxo` e `tit`). Levas exploratórias (9100004 a 9100015, 9200000 a 9200055, 9300000 a 9300103, 9400000 a 9400103)
  acharam os defeitos acima; a leva final com o código final, 104 sementes × 100 passos (9500000 a 9500103, 4 processos de 26):
  5.728 aceitos, 3.481 recusados, **0 falhas** — 98 avulsos, 102 baixas inteiras, 15 em parte, 9 em lote, 1 encontro de contas,
  20 desfeitas, 26 divisões e 11 baixas transportadas na correção conferidas pelo oráculo do efeito; 3.540 correções sem mudança
  aceitas e conferidas (2.134 pela entrada do servidor e 1.406 pela do gerador); a conciliação em 5.251 passos; a viagem no
  tempo comparou 675.006 unidades.
- Executado com o código final: `npm test` 943 testes, 943 aprovados, 0 falhas (908,1 s; sementes fixas 903 aceitos, 495
  recusados, 0 falhas); `npm run ui:check` 224 testes de navegador, 224 aprovados, 0 falhas, página inicial com 363 KB de 450 KB,
  Financial 31 KB e Settings 40 KB sob demanda. Antes desta etapa, `npm test` dava 926 de 926.
- Decisões (CONTRATOS, seção 56.7): o avulso sem rateio entre animais nesta etapa (o pasto fica no lançamento; o rateio é da
  E4.3); a "conta ou caixa" da baixa é a forma de pagamento (caixa único); o pagamento depois do registro só pela baixa (a
  correção transporta a baixa e não aceita "Já pago em" novo); baixa em parte e divisão só no título que a correção refaz parcela
  a parcela. `docs/fase-0/` não mudou. Esta etapa não fez commit nem push.

## 18/11/2026 — Fase 4, E4.3: rateio de custos compartilhados

- Evento RATEIO ativo (CONTRATOS, seção 57): o lançamento (ou a parte dele) dividido entre os animais por cabeça, peso vivo (o
  peso vigente na data-base pelas regras da Fase 3, com o aviso do peso estimado), dias de permanência (07, seção 3.3) ou valor
  digitado (soma fechada, RN-071), entre os animais do registro, do rebanho, de um pasto, de uma categoria ou os escolhidos; a
  data-base (padrão: a competência) e o período (padrão: o do lançamento); a base zero com o aviso e o motivo gravado; o re-rateio
  como evento novo que vale dali em diante (as linhas antigas intactas, com o porquê); o arrendamento de pasto pelos dias no pasto
  arrendado; o lançamento do próprio registro só entre os animais dele e por inteiro. Um tratador para registrar, simular, corrigir
  e estornar; maior resto em centavos (desempate pela maior base e pelo menor código); as alocações como única fonte.
- Novo `Rateio` (puro: as bases, a descrição, o rateio desatualizado). `Repository`: o rateio vigente pela ordem da cadeia
  (`rateioEm`, `rateiosDoLancamento`, `alocacoesEm`: o que valia numa data). `Correcao`: a entrada do rateio e a base congelada
  (`RATEIO.bases`; a tabela B com 25 valores). `FinancialService`: a invariante 25, `exigeCemPorCento`, o `ratear` e os `rateios`
  do detalhe do lançamento, a lista na data. `AuditService`: o `BASE_RATEIO` do evento RATEIO, o período fechado do rateio na
  trava, o escopo da trava. `EventService`: a dependência (`RATEIO_DEPENDENTE` no estorno e na correção do registro rateado; o
  desfazer da importação, `DEPENDENTE`), o período fechado pedido junto com os outros avisos. `Conciliacao`, `InventoryService` e
  `HealthService`: o número numa data com o rateio que valia nela. `TestRunner`: o CT-13 inteiro (c, d, e, f) na aceitação.
- Tela: no detalhe do lançamento, "Ratear entre os animais" / "Ratear de novo" (o formulário do catálogo, com o lançamento
  escolhido e só as opções que o servidor deu; os campos que não se aplicam somem, `mostrar_se`), a revisão da simulação com o
  valor de cada animal, o aviso do rateio desatualizado e o histórico dos rateios; no detalhe do evento, a seção "Rateio" e a
  correção pelo mesmo formulário. Página inicial 367 KB de 450 KB; Financial 33 KB, Events 31 KB sob demanda.
- Achados do teste aleatório, cada um com o teste do caminho conferido falhando sem o conserto: a lista dos lançamentos até uma
  data e o painel numa data usavam o rateio de hoje; o estorno do re-rateio que deixou um animal de fora não refazia o custo de
  aquisição dele (a trava recusava); o período fechado do rateio vinha numa segunda confirmação; a ficha do baixado mostrava o
  custo da aplicação pelo rateio de hoje. E o oráculo da aplicação por peso, que não seguia a dose digitada da seção 53
  (desacordo anterior a esta etapa, conferido no código da E4.2).
- Testes: `tests/financeiro.rateio.test.js` (novo, 18 testes), `tests/ui/fase4.rateio.test.js` (novo, 3 testes de navegador,
  1280 e 360 px), `tests/estorno.test.js` (o RATEIO), `tests/acceptance.test.js` (o CT-13 inteiro), `tests/fase2.fuzz.test.js`
  (semente fixa 503 e os oráculos do rateio), `tests/events.test.js`, `tests/api.test.js`, `tests/correcao.contrato.test.js`
  (ajustados ao tipo novo ativo e à tabela B). Teste aleatório (`tests/apoio-fuzz.js`, `tests/apoio-oraculos.js`): o gerador do
  RATEIO, o oráculo do efeito (`efeitoRateio`), a correção, o período, a conciliação, a viagem no tempo (também a ficha com os
  rateios do animal) e o replay independente com o rateio vigente pela ordem da cadeia.
- Executado com o código final: teste aleatório com 105 sementes novas × 100 passos (9900000 a 9900104): 6.379 aceitos, 3.242
  recusados, **0 falhas** (o registro do rateio aceito 114 vezes, 81 conferidos pelo oráculo do efeito em 10 combinações de
  critério × escopo); `npm test` 962 testes, 962 aprovados, 0 falhas (1.005,2 s; sementes fixas 968 aceitos, 490 recusados, 0
  falhas); `npm run ui:check` 227 testes de navegador, 227 aprovados, 0 falhas (582 s). Na entrega da E4.2, `npm test` dava 943
  de 943 e o `ui:check` 224 de 224.
- Decisões (CONTRATOS, seção 57.6): o rateio é evento, sem rota nova; o vigente numa data é o último da cadeia com data até ela;
  base zero grava com o aceite (salvo no lançamento 100% do registro); o estorno ou a correção do registro rateado é recusado até
  o rateio ser estornado; o rateio desatualizado só alerta; `mostrar_se` é só da tela. `docs/fase-0/` não mudou. Esta etapa não
  fez commit nem push.

## 18/11/2026 — Fase 4, E4.4 e E4.5: custo por animal e por pasto, resultado gerencial e conciliação

- Rotas canônicas entregues (consultas; sem comando nem tipo de evento novo): `financeiro.custosAnimal` (o custo por animal numa
  data — aquisição, sanitário, alimentação com a manutenção e o arrendamento de pasto, adicionais, custo acumulado, custeio por
  dia, receita, despesas de venda, resultado de quem saiu e margem por arroba; o detalhe de um animal com o critério de cada valor;
  o custo por pasto no período com a posse, o alocado e o sem alocar, os animais-dia, o R$/ha e o R$/animal-dia) e
  `financeiro.resultado` (o resultado por competência mês a mês, por natureza e por conta, com o caixa ao lado, o custeio não
  alocado, o que ficou fora do resultado, os estoques no custo, a ponte de cada mês e a identidade acumulada; o rótulo "parcial").
- Novo `Custos` (puro). `Conciliacao`: `fatos` com a conta, o grupo, a classe, o pasto, as bases dos rateios, as passagens de todos
  os animais e a histórica; a passagem de cada alocação numa regra só (`passagemNaLista`); `ponte` (a identidade aplicada às
  variações, função pura), `demonstrativo`, `custeioNaoAlocado`, `posicao`/`termosEm` pedidos em `em`. O bloco H da ficha é a mesma
  conta da rota (`Custos.blocoFicha`; `FinancialService.blocoFicha` saiu), com as classes, os dias, o custeio por dia e a margem.
- Telas no Financeiro (sob demanda): Resultado (o ano ou um mês, o demonstrativo, o caixa ao lado, os estoques, a conciliação linha
  a linha e o que compõe o mês) e Custos (por animal e por pasto); o bloco H da ficha com as classes. Página inicial 368 KB de 450
  KB; Financial 56 KB de 150 KB.
- Achados, cada um com o teste do caminho escrito e conferido falhando sem o conserto: o arrendamento do mês rateado pelos dias a
  quem chegou no meio dele ficava fora do custo do animal no bloco H (a regra "competência ≥ a entrada"); o re-rateio do valor de
  abertura deixava a origem do custo de aquisição "não informado" na projeção (sementes 9950003 e 9950005; anterior à etapa, da
  E4.3); numa data antes da venda, a margem trazia as arrobas da venda futura (sementes 9960031 e 9960035); a correção sem mudança
  do RATEIO depois de renomear a conta regravava a descrição com o nome de hoje (semente 9970030; da E4.3): `RATEIO.descricao`
  entrou na tabela B (cópia congelada; 26 valores: 14 COPIA, 7 DERIVADO e 5 REGRA). E um achado no oráculo, não no servidor (semente
  9980092): a correção de cadastro que apagou o pai e mudou o nascimento, corrigida para tirar o pai, grava só o nascimento — a
  certeza do pai, apagada junto com ele, fica com o pai (seção 54, achado 12); o oráculo de "tirar o dado" esperava a certeza
  apagada sem o dado e passou a tirá-la com ele. O contrato do servidor ficou escrito em `tests/convergencia2.r2.test.js`; a
  semente falhava antes do conserto do oráculo e passa depois. Na tela: o link "Ver o custo de todos os animais" do bloco H ficava
  colado aos botões da paginação dos lançamentos do animal (0 px de respiro a 360 px); `tests/ui/compra.test.js` e
  `tests/ui/venda.test.js` (360 px) falhavam e passam com o link numa barra de ações (`.acoes`, 16 px).
- Testes: `tests/financeiro.custos.test.js` (novo), `tests/financeiro.resultado.test.js` (novo, o CT-19 inteiro pela api, também
  depois de estornar a venda), `tests/apoio-ct19.js` (novo: o caso do 07, seção 2.2, comando a comando), `tests/conciliacao.test.js`
  (a ponte, o demonstrativo do 2.2 e 400 bases sorteadas), `tests/ui/fase4.custos.test.js` (novo, Playwright a 1280 e 360 px),
  `tests/acceptance.test.js` (a base de demonstração: o resultado de cada ano fecha, o custo de aquisição da lista = a projeção, os
  pastos mais o custeio sem pasto = o custeio), `tests/animals.test.js`, `tests/api.test.js`, `tests/financeiro.caixa.test.js`
  (as rotas entregues). Teste aleatório: o oráculo `oraculoCustos` (o custo por animal contra o modelo das linhas cruas, contra a
  projeção e contra a ficha; o demonstrativo, a conciliação e o custo dos pastos entre si) e os grupos `res`, `resD`, `custo`,
  `custoA` e `custoP` da viagem no tempo (`res`, `custo` e `custoP` também no b4 da correção); as sementes fixas exigem que o
  oráculo novo confira. Também `tests/financeiro.rateio.test.js` e `tests/correcao.contrato.test.js` (a descrição do rateio
  congelada; a tabela B com 26 valores) e `tests/convergencia2.r2.test.js` (a outra ponta do achado 12).
- Executado com o código final: teste aleatório com 104 sementes novas × 100 passos (9990000 a 9990103, 4 processos de 26): 6.132
  aceitos, 3.332 recusados, **0 falhas** — o custo conferido em 5.641 passos (17.547 animais contra o modelo das linhas cruas,
  10.503 fichas contra a rota, 46.187 custos de aquisição contra a projeção, 4.037 demonstrativos com resultado, 528 pastos com
  custo), a conciliação em 5.643 passos (51.547 fins de mês), 4.001 correções sem mudança aceitas e conferidas (194.682 consultas
  conferidas depois delas), 1.470 mudanças de um campo, e a viagem no tempo comparou 807.713 unidades. As levas exploratórias da
  etapa (a partir de 9950000, 9960000, 9970000 e 9980000) acharam os defeitos acima. Depois da leva só mudou o `Animals.html` (o
  respiro do link), que o teste aleatório do servidor não carrega. `npm test`: 978 testes, 978 aprovados, 0 falhas (1.073,8 s; as
  27 sementes fixas: 968 aceitos, 490 recusados, 0 falhas). `npm run ui:check`: 231 testes de navegador, 231 aprovados, 0 falhas
  (537 s); página inicial montada com 368 KB de 450 KB; sob demanda, Financial 56 KB, Events 31 KB, Settings 40 KB, Import 48 KB,
  Weights 64 KB, Health 24 KB e Reproduction 67 KB, de 150 KB cada. Na entrega da E4.3, `npm test` dava 962 de 962 e o `ui:check`
  227 de 227; na retomada desta etapa, antes de mexer, `npm test` deu 977 de 977, e o primeiro `ui:check` deu 229 de 231 (as duas
  falhas do respiro, consertadas acima).
- Decisões (CONTRATOS, seção 58.6): duas rotas canônicas, sem rota extra (o custo por animal, o detalhe de um animal e o custo por
  pasto numa; o resultado do ano e do mês e a conciliação linha a linha na outra); o resultado por animal é por passagem pela
  fazenda; a passagem de cada alocação é uma regra só, a mesma da conciliação; a variação dos estoques de rebanho e de insumos
  aparece nos estoques no custo e na ponte, fora do resultado; o custo diário e a margem por arroba são razões arredondadas ao
  centavo e rotuladas; a posse e a área do pasto são cadastro sem vigência (exceção documentada da viagem no tempo).
  `docs/fase-0/` não mudou. Esta etapa não fez commit nem push.

## 27/11/2026 — Fase 4, E4.7: o fechamento do período financeiro e os alertas financeiros

- O fechamento passou a ser um comando auditado: `financeiro.fechamento` (rota extra; `Fechamento.comando`) fecha um mês (o
  `fin_bloqueio_ate` vai ao último dia dele; cumulativo: fechar outubro fecha tudo até 31/10) ou reabre (volta à véspera do mês, ou a
  nenhum mês fechado antes do marco zero), sempre com a justificativa, que fica na AUDITORIA ao lado do valor de antes e do novo. Sem
  evento: é a alteração auditada do parâmetro (03a, seção 4.12). Recusas: o mês em andamento (`DATA_FUTURA`), o já fechado
  (`JA_FECHADO`), reabrir o aberto (`PERIODO_ABERTO`), sem a justificativa (`CAMPO_OBRIGATORIO`), o mês ou a ação mal escritos. Um
  caminho só: `config.salvar` com `fin_bloqueio_ate` passa pela mesma regra (`Fechamento.conferir`), e Configurações mostram a data só
  para leitura, com o caminho para o Financeiro. A consulta `financeiro.periodos` (rota extra) dá os meses do marco zero até hoje com a
  situação, o resultado e o caixa do mês (a conciliação pedida hoje), os títulos do mês em aberto, o que fechar e reabrir fariam (a
  mesma conta do comando) e o histórico. Fechar e reabrir não mudam número nenhum.
- A política do período fechado (PERIODO_BLOQUEADO com justificativa, a política de `avisos_politica` aplicada) em todo caminho novo da
  fase, pela trava única (`AuditService.avisosDaTrava`): o avulso (registro, retroativo, mesmo dia, correção, correção do substituto,
  estorno com e sem dependente, estorno da correção), a baixa, o desfazer e a baixa em parte, a divisão da parcela no dia fechado, o
  rateio que vale na data do fechamento, o preço de referência com vigência até ela (por `preco.salvar` ou por qualquer comando que
  grave a tabela) e o valor de abertura do rebanho inicial (o lançamento do saldo de abertura nasce no marco zero). O aviso vem na mesma
  confirmação dos avisos do próprio comando (`UnitOfWork.avisosDaTravaAntecipados_`; achado do teste aleatório, semente 10300005).
- Alertas financeiros calculados na leitura (`Caixa.alertas`, no `alerta.listar`: o Início e a aba Alertas do Financeiro), cada um
  pela mesma conta da tela a que leva: títulos vencidos (`PARCELA_VENCIDA`) e a vencer até `alerta_parcela_a_vencer_dias`
  (`PARCELA_A_VENCER`, padrão 7), sem as deduções descontadas pelo comprador; saldo de caixa projetado negativo
  (`SALDO_PROJETADO_NEGATIVO`, as funções do fluxo de caixa; sem o saldo inicial informado, "não avaliado", só no Financeiro); rateio
  desatualizado (`RATEIO_DESATUALIZADO`, a mesma função do alerta BASE_RATEIO da verificação; nunca refeito sozinho); lançamento sem
  conta no plano (`LANCAMENTO_SEM_CONTA`, de ERRO: a planilha mexida à mão). No Início, cada um tem a ação para o Financeiro.
- Telas (sob demanda, no módulo Financeiro): Alertas e Fechamento; a folha do fechamento mostra a frase do servidor. Página inicial
  368 KB de 450 KB; Financial 81 KB de 150 KB.
- Testes: `tests/financeiro.fechamento.test.js` (novo, 14 testes pela api: o comando e as recusas, a auditoria, o parâmetro pela mesma
  regra, a tela dos meses, nenhum número mudado, a política em cada caminho com BLOQUEIA e IGNORA, os alertas por todo caminho, o
  painel e o bootstrap, as rotas, a confirmação única), `tests/ui/fase4.fechamento.test.js` (novo, Playwright a 1280 e 360 px),
  `tests/config.test.js`, `tests/financeiro.caixa.test.js`, `tests/financeiro.rateio.test.js`, `tests/fase2.fuzz.regressoes.test.js`,
  `tests/fase3.fuzz.regressoes.test.js` e `tests/ui/importacao-periodo.test.js` (o parâmetro com a justificativa que a regra pede).
  Teste aleatório: `escolherFechamento` no gerador (o comando do mês, o parâmetro com e sem justificativa, o saldo inicial do caixa),
  os oráculos `oraculoFechamento` e `oraculoAlertas`, `oraculoPeriodo` com a divisão no dia fechado e o preço, e os grupos `alert` e
  `per` no b4 da correção; as sementes fixas exigem que os oráculos novos confiram.
- Executado na retomada desta etapa (27/11/2026), com o código final do servidor e do oráculo: `npm test` antes de mexer, 1.002 testes,
  1.002 aprovados, 0 falhas (1.410 s, com o teste aleatório da etapa paralela rodando ao lado). Teste aleatório com 105 sementes novas ×
  100 passos (10700000 a 10700104, 3 processos de 35): 6.043 aceitos, 3.544 recusados, **0 falhas**; os números de cada oráculo estão
  em CONTRATOS, seção 59.7. O primeiro `npm run ui:check` deu 240 testes de navegador, 237 aprovados e 3 falhas, todas da etapa
  paralela (E4.6, em andamento): o campo novo `valor_abertura_origem` da ENTRADA_INICIAL aparecia como "de vazio para Informado em
  cada animal" na correção sem mudança do rebanho inicial semeado sem ele (`tests/ui/telas.test.js`, "estornar e corrigir uma
  entrada…", a 1280 e a 360 px) e a linha a mais na revisão punha o "Ver os animais" sob os botões a 360 px
  (`tests/ui/interface.test.js`, "leiaute a 360 px"); conferido numa cópia de trabalho à parte (sem esse campo do catálogo, os três
  passam) e deixado à outra etapa, que o consertou. Execução final: `npm test` com 1.006 testes, 1.006 aprovados, 0 falhas (1.340,5 s;
  as 29 sementes fixas: 989 aceitos, 550 recusados, 0 falhas); `npm run ui:check` com a estática verde (página inicial montada com 369
  KB de 450 KB; sob demanda, Financial 81 KB, Events 31 KB, Settings 41 KB, Import 48 KB, Weights 64 KB, Health 24 KB e Reproduction
  67 KB, de 150 KB cada) e 240 testes de navegador, 240 aprovados, 0 falhas (669 s).
- Decisões (CONTRATOS, seção 59.6): o fechamento é a alteração auditada do parâmetro, sem evento; cumulativo; a justificativa nos dois
  sentidos; o mês em andamento não fecha; o preço de referência e a divisão da parcela entram na política pela trava; "lançamento sem
  conta" é a conta vazia ou fora do plano; o saldo projetado segue a regra do fluxo; as duas rotas extras ficam documentadas.
  `docs/fase-0/` não mudou. Esta etapa não fez commit nem push.

## 27/11/2026 — Fase 4, E4.6: preços de referência e patrimônio

- Rota canônica entregue: `preco.salvar` (comando; TABELA_PRECOS só de inserção, 03a, seção 4.14: o preço de referência por
  animal, por categoria ou geral, por cabeça, por kg vivo ou por arroba, com a vigência; o preço novo com o mesmo início
  substitui o anterior dali em diante e o passado fica; o rendimento de carcaça fica gravado na linha). Rotas extras, documentadas
  em CONTRATOS, seção 60: `financeiro.patrimonio` (consulta: o valor estimado do rebanho em qualquer data — cabeças × peso vigente
  × preço vigente na data, pela ordem de busca do 07, seção 7 —, com a cobertura, por categoria, por pasto e por animal, e ao lado,
  nunca somados, o custo do rebanho ativo e o negociado nas vendas; a série mensal sem tabela de snapshots), `preco.aplicarAbertura`
  (comando: o valor de abertura do rebanho inicial pelo preço do marco zero, numa operação, como a correção de cada rebanho
  inicial — auditado e reversível pelo DESFAZER) e `preco.simularAbertura` (a prévia do servidor, o mesmo tratador sem gravar).
- Novo `Patrimonio` (puro). Motor: o rebanho inicial com o modo `valor_abertura_origem` (INFORMADO · TABELA_PRECOS) num tratador
  só (registro, simulação, correção, substituto, importação e aplicação em massa); o valor pela tabela é fato congelado
  (`Correcao.CONGELADOS['ENTRADA_INICIAL.valor_tabela']`, seção 50). Tela no Financeiro (sob demanda): Patrimônio, com o estimado
  e a cobertura, o custo e o negociado, a série (gráfico e tabela), os grupos, cada animal, a tabela de preços com o preço novo e o
  valor de abertura com a prévia, aplicar e desfazer.
- Nesta retomada: a cobertura ganhou `peso_medido` (quanto do rebanho valorado por kg ou por arroba tem pesagem recente, ao lado
  do "com peso estimado"; na frase, em cada ponto da série e nas colunas da tabela da série); a linha da tela marca "(peso
  estimado)" pelo campo do servidor, não pela situação do peso.
- Achados, cada um com o teste do caminho escrito e conferido falhando sem o conserto: (1) a linha de TABELA_PRECOS só tinha a
  conferência da chave estrangeira — a linha mexida à mão (a arroba sem o rendimento, a vigência invertida, o alvo que não é do
  escopo) passava na verificação e na trava; agora `AuditService.conferirPrecos_`, dentro de `conferirDominio_` (a mesma função da
  trava), confere cada linha por `Patrimonio.problemasDaLinha`, na checagem FINANCEIRO (continuam 26 checagens); (2) do teste
  aleatório, semente 9700001 (anterior à etapa, da E4.4): o custo numa data D da cria nascida antes do marco zero (só no
  histórico) mudava quando ela era comprada depois de D (a passagem histórica sumia); agora `Custos.passagens` olha a data e
  `Conciliacao.fatos` monta a passagem histórica também de quem entrou depois.
  (3) da primeira parte desta etapa: a correção do rebanho inicial sem valor de abertura acusava na revisão uma alteração que não
  houve ("Valor de abertura: de vazio para Informado em cada animal": a entrada sem mudança trazia o modo vazio e a tela punha o
  padrão), e a linha "Informado em cada animal" do rebanho inicial sem valor empurrava o "Ver os animais" para baixo da barra de
  botões a 360 px (`tests/ui/telas.test.js` e `tests/ui/interface.test.js` falhavam); agora `Correcao.entrada` traz INFORMADO quando
  o evento não gravou modo, e a revisão só mostra o modo quando ele diz algo. No gerador do teste aleatório, não no servidor
  (semente 9710033): o rebanho inicial pela tabela refazia os dados também da cópia de um comando já enviado (a mesma chave com
  outro conteúdo voltava ao conteúdo do original); a cópia agora fica como foi gerada, com o mesmo sorteio.
- Testes: `tests/patrimonio.test.js` (14: os exemplos do 03a e do 07, a cobertura com a pesagem recente, P9, `preco.salvar`, a
  regra de tempo, os três rótulos, o valor de abertura no registro, na correção e em massa, o período fechado, a importação em
  blocos, os caminhos do valor numa data — a pesagem, a transferência, a morte e a venda no próprio dia, a correção da pesagem e o
  estorno dela, o estorno do rebanho inicial com dependente —, o rebanho inicial pela tabela corrigido com um animal a mais e um a
  menos e com o cadastro mudado, a integridade da tabela de preços e a entrada sem mudança do rebanho inicial sem valor), `tests/financeiro.custos.test.js` (a semente 9700001),
  `tests/ui/fase4.patrimonio.test.js` (4, a 1280 e 360 px; as colunas da cobertura na série). Teste aleatório: `oraculoRecusaAbertura`
  (a recusa NADA_A_APLICAR pelo modelo do estado de antes) e, no efeito, aplicar de novo muda o valor de algum animal (nenhuma
  correção vazia); o modelo da cobertura conta `peso_medido`.
- Executado com o código final: teste aleatório com 105 sementes novas × 100 passos (9720000 a 9720104, 3 processos de 35):
  5.997 aceitos, 3.479 recusados, **0 falhas** — o patrimônio conferido em 10.912 passos (73.939 animais contra o modelo das linhas
  cruas de TABELA_PRECOS: 7.376 por cabeça, 3.652 por kg, 2.581 por arroba, 3.289 com pesagem recente, 955 com o valor manual
  vencido; o custo ao lado = o da conciliação nos 10.912), o valor de abertura pela tabela em 13 registros e 39 aplicações (4 de
  novo com mudança) e 14 desfazer, 189 animais conferidos com o patrimônio no marco zero, 46 prévias = o gravado, 208 recusas
  NADA_A_APLICAR conferidas pelo modelo; a viagem no tempo comparou 838.692 unidades, e 193.142 consultas foram conferidas depois
  das correções sem mudança. As levas exploratórias da etapa (26 sementes a partir de 9700000 e 105 a partir de 9710000, com o
  código de antes dos últimos consertos) acharam as sementes 9700001 e 9710033. `npm test`: 1.007 testes, 1.007 aprovados, 0 falhas
  (1.515 s, com o teste aleatório rodando ao lado; as 29 sementes fixas: 989 aceitos, 550 recusados, 0 falhas). `npm run ui:check`:
  240 testes de navegador, 240 aprovados, 0 falhas (612 s); página inicial montada com 369 KB de 450 KB; sob demanda, Financial
  81 KB, Events 31 KB, Settings 41 KB, Import 48 KB, Weights 64 KB, Health 24 KB e Reproduction 67 KB, de 150 KB cada. Na retomada,
  antes de mexer, `npm test` deu 1.004 de 1.004; o primeiro `ui:check` deu 237 de 240 (as três falhas do rebanho inicial, acima).
- Decisões (CONTRATOS, seção 60): uma rota canônica (`preco.salvar`) e três extras documentadas (`financeiro.patrimonio`,
  `preco.aplicarAbertura`, `preco.simularAbertura`); a aplicação em massa é a correção de cada rebanho inicial pelo mesmo
  planejamento de `evento.corrigir`, numa operação, e o desfazer é a mesma correção com o modo tirado; a importação de ANIMAIS não
  tem o modo da tabela (aplica-se em massa depois); o peso de referência e as regras das categorias e os parâmetros são lidos como
  estão hoje (a exceção documentada da viagem no tempo, seção 46), e o rendimento da arroba fica gravado no preço; a conferência da
  linha de preço entra na checagem FINANCEIRO, sem checagem nova. `docs/fase-0/` não mudou. Esta etapa não fez commit nem push.

## 27/11/2026 — Fase 4, ACEITAÇÃO: cenários de nível 2, base de demonstração com o ano financeiro, jornada e mapa RN → teste

- `runAcceptanceTests` com os cenários da Fase 4 (CONTRATOS, seção 21.1), depois do CT-18 e antes do CT-10, cada um com pastos e
  parceiros próprios e o fim em `sistema.integridade` sem erro; na base compartilhada, cada número do financeiro é a diferença entre
  a consulta de antes do cenário e a de depois: **CT-15** inteiro (o valor pago que não fecha, a baixa, o estorno recusado, a correção
  que transporta a baixa e leva o custo de R$ 3.010,00 a R$ 3.100,00, a parcela paga que não muda, o desfazer e o estorno); **CT-19**
  inteiro (o caso do 07, seção 2.2, nos dez meses que cabem no ano da base de teste, com o mês do arrendamento de 30 dias ou mais e o
  período do dia 1 ao 30: o resultado de cada mês, o caixa ao lado, o resultado de cada animal, os nove termos da identidade nas três
  datas e tudo de novo depois de estornar a venda); **FINANCEIRO** (RN-081 — data futura, antes da competência, desconto do tamanho
  da parcela, parcela já paga —, RN-082 pelo caso de 09, seção 4.1 — o mês fechado pelo comando, a baixa no dia 15 com o aviso e a
  justificativa, a reabertura —, a baixa em parte, o desdobramento, juros, desconto, o desfazer e a nova baixa, RN-083 — o aporte no
  caixa e fora do resultado — e o fluxo de caixa realizado igual ao caixa do resultado); **PATRIMONIO** (085 a 087 de 09, seção 4.1:
  o valor manual vencido que cai para a categoria, a vaca sem referência fora da soma e contada, o peso vencido estimado, a frase da
  cobertura, os três rótulos nunca somados, o preço geral retroativo). O **CT-03** roda inteiro (o resultado do mês da compra) e o
  **CT-13** ganhou os 1.000 sorteios com semente fixa pela conta do servidor. Nenhum passo da Fase 4 fica `NAO_SE_APLICA`.
- Base de demonstração (`TEST_PLAN = DEMO`): o **ano financeiro** — os 12 meses inteiros antes do fim do plano, com sorteio próprio
  (semente 20261127) — com o sal da recria rateado por cabeça no pasto, a energia, o diesel, os salários (e o 13º), a contabilidade
  e a roçada de um pasto por trimestre (rateada pelos dias), o arrendamento do pasto do vizinho nos meses em que ele tem gado
  (rateado pelos dias no dia 1 do mês seguinte), os preços de referência do mês e das categorias; as **baixas de toda a
  demonstração** em lote nos dias 10 e 25 (compras, vendas, doses, vermífugo — comprado agora antes de cada vermifugação —, a visita
  da veterinária, a receita do descarte e os avulsos), uma baixa em parte, um desdobramento, uma baixa desfeita e refeita, juros e
  desconto, e o penúltimo mês fechado no fim. 577 comandos (eram 410), sem nenhuma recusa nem aviso aceito; a conferência final lê do
  servidor a conciliação em todo fim de mês do marco zero a hoje, o resultado do ano, o patrimônio mensal, o fechamento e os títulos
  (`demonstracao.financeiro`); `fora_desta_fase` ficou vazio. Marcadores novos `@k`, `@c`, `@l`, `@t`, `@u`; o comando de título já
  gravado não é refeito na reexecução (`estado: true`). A base de demonstração gravada antes desta etapa não segue o plano novo
  (os números `seed:<n>` mudaram): para refazê-la, apague a propriedade `DEMO_SPREADSHEET_ID` antes de rodar.
- `tests/jornada.fase4.test.js` (novo): um ano só pela `api()`, com o relógio andando dia a dia, conferido contra um modelo
  independente que refaz o maior resto, os dias de permanência e a competência por período: o caixa, o resultado e os nove termos da
  identidade em cada fim de mês (e hoje), o fluxo com o saldo inicial, o resultado do ano com a ponte e o custeio não alocado, o
  resultado de cada garrote do lote vendido e do que morreu, o patrimônio mensal com o custo ao lado e a conciliação de junho que
  não muda com os fatos de depois; projeção = reconstrução, invariantes e a identidade depois de cada comando.
- `tests/regras.fase4.test.js` (novo): o mapa RN-075 a RN-087 (e RN-046) → teste, verificável; os casos 082 e 085 a 087 de 09, seção
  4.1, como passos dos cenários; os testes da Fase 4 de 09, seção 8 (CT-13, CT-15 e CT-19 nos níveis 1 e 2, a baixa e o rateio na
  tela, a conciliação sobre a base de demonstração); e o teste novo de RN-075 e RN-076 nos comandos da Fase 4.
- Achado do teste novo de RN-075 (escrito antes do conserto e conferido falhando sem ele): o valor pago da baixa com fração de
  centavo ou em texto derrubava `parcela.baixar` (e a prévia, `parcela.simular`) com INTERNAL; agora é VALIDATION
  `VALOR_FORA_DA_FAIXA` no campo `valor_pago` (`Caixa`), e as mensagens de juros e desconto dizem "zero ou mais, em reais com até 2
  casas".
- `tests/unitofwork.adversarial.test.js`: `parcela.baixar` entra como o comando-modelo da Fase 4 das quedas (09, seção 5:
  `baixaParcela`) na varredura das três primitivas, na das portas e nos subconjuntos densos.
- Teste aleatório (nenhum comando nem consulta nova nesta etapa; o conserto do valor pago é do tratador que o gerador já usa):
  105 sementes novas × 100 passos (9740000 a 9740104, 3 processos de 35): 6.222 aceitos, 3.413 recusados, **0 falhas**; a
  conciliação conferida em 5.901 passos (55.269 fins de mês), o patrimônio em 11.622 (79.934 animais contra o modelo), 144 baixas
  (16 em lote, 20 em parte), 28 desfeitas, 23 parcelas divididas, 8 baixas transportadas na correção, 19 meses fechados e 3
  reabertos; a viagem no tempo comparou 869.153 unidades e 188.153 consultas foram conferidas depois das correções sem mudança.
- Executado com o código final: `npm test` antes de mexer, 1.007 testes, 1.007 aprovados, 0 falhas (978 s); no fim, **1.013 testes,
  1.013 aprovados, 0 falhas** (1.024 s; a aceitação no fake em 29 s, a base de demonstração em 185 s e a retomada dela em 111 s, a
  jornada da Fase 4 em 5 s). `npm run ui:check`: estática verde (página inicial montada com 369 KB de 450 KB; sob demanda, Import
  48 KB, Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 81 KB, Events 31 KB e Settings 41 KB, de 150 KB cada) e **240
  testes de navegador, 240 aprovados, 0 falhas** (613 s). Nenhuma tela mudou nesta etapa.
- Decisões (CONTRATOS, seção 21.1): o CT-19 do nível 2 roda nos dez meses que cabem no ano da base de teste, com o período do
  arrendamento do dia 1 ao 30 (os números do 07 valem em qualquer mês de 30 dias ou mais), e cada número da base compartilhada é a
  diferença entre antes e depois do cenário; os casos de 09, seção 4.1, da Fase 4 ganharam os cenários FINANCEIRO e PATRIMONIO; na
  demonstração, o arrendamento só nos meses que começam com gado no pasto arrendado ("às vezes", PR-12), as baixas nos dias 10 e 25
  (o título é pago até 15 dias depois do vencimento, sem juros, salvo o que o plano marca), e o comando de título já gravado não é
  refeito na reexecução (a parcela dele já não está como estava); o saldo inicial do caixa pode ser negativo (é a observação de uma
  conta no vermelho: RN-075 vale para os valores dos lançamentos, das parcelas, das baixas, dos preços e dos rateios); `parcela.baixar`
  é o comando-modelo das quedas da Fase 4. Nenhuma rota nova (78: 51 canônicas e 27 extras). `docs/fase-0/` não mudou. Esta etapa
  não fez commit nem push.

## 27/11/2026 — Fuzz das Fases 1 a 4, passada 1: o modelo das três visões, as interações da Fase 4 e três consertos do servidor

- **O que o gerador não gerava** (lido em `tests/apoio-fuzz.js` antes de mexer): o avulso só com parcelas iguais (nunca com os valores
  digitados) e nunca com o registro a que se refere (`ref_event_id`); o rateio quase nunca pela carcaça, pelo valor de cada um, pelo
  digitado entre os escolhidos ou por qualquer critério na categoria; o re-rateio e o estorno dele só por acaso; o arrendamento sem
  pasto arrendado nem arrendador (todos os pastos da montagem eram próprios); e nenhuma das interações pedidas — a venda depois do
  rateio, a pesagem e a transferência retroativas sob o rateio, o estorno da compra com parcela paga, a aplicação de insumo no período
  fechado, a correção do lançamento rateado. A baixa (inteira, em parte, em lote, com juros e desconto), o desfazer, o desdobramento,
  o encontro de contas, o preço e o valor de abertura e o fechamento e a reabertura já eram gerados (E4.2, E4.6, E4.7). Nos oráculos:
  a conciliação conferia a identidade pelo próprio servidor (`fecha`) e só os termos de hoje contra as linhas cruas; as alocações, só
  o rateio de hoje (não os substituídos, que valem nas datas passadas); o rateio desatualizado, o alerta contra a verificação (o
  servidor contra ele mesmo); o custo por pasto, as somas entre consultas; e a viagem no tempo deixava a conciliação fora da
  comparação depois de qualquer mudança no plano de contas.
- **Gerador** (CONTRATOS, seção 61.3): `escolherFase4` num gerador à parte (`r4`; as sequências não mudam até o primeiro comando
  trocado) troca perto de 1 em 7 passos por uma das 13 interações — o pasto arrendado e a posse revista, o arrendamento ao arrendador
  rateado pelos dias, cada critério × escopo (17 combinações), o re-rateio e o estorno dele, a venda depois do rateio (também dentro
  do período dos dias), a pesagem retroativa sob o rateio pelo peso, a transferência retroativa para dentro e para fora do pasto do
  rateio, o estorno do registro com parcela paga e o desfazer da baixa antes, a aplicação de insumo e a venda retroativa no período
  fechado, a baixa e o desfazer no período fechado, a correção e o estorno do registro rateado e a correção do rateio, o avulso com o
  registro a que se refere e o avulso em parcelas digitadas — ou pelo preparo do que falta (o arrendador, o pasto arrendado, o gado
  nele, o rateio, a pesagem, a baixa, o mês fechado).
- **Oráculos** (seções 61.1 e 61.2): o modelo independente das três visões (a identidade como função pura, `identidadeDasVisoes`; a
  competência por período mês a mês e dentro do mês; o custo de aquisição de quem saiu pela passagem de cada alocação) conferido em
  todo fim de mês contra a conciliação do servidor (os nove termos, o caixa e o resultado de cada mês, cada linha do resultado do
  período), com a identidade do modelo fechando em cada data e os meses somando o período; o custo por pasto pelo modelo (a
  competência no período, o custeio sem pasto, os animais-dia pelas estadas, os totais por posse); as alocações imutáveis e ao centavo
  pelo maior resto em todo rateio que vale, também os substituídos; o rateio desatualizado refeito das linhas cruas contra o
  `BASE_RATEIO`, nos dois sentidos; o estorno e a correção com parcela paga e com rateio dependente (a recusa certa, e só ela) e a
  baixa transportada na correção; e o cadastro, o parâmetro, o fechamento, o preço e o anexo que não mudam número nenhum das visões
  nem do custo de cada animal.
- **Achados do sistema** (seção 61.4), cada um com o teste do caminho em `tests/fase4.fuzz.regressoes.test.js` (novo), escrito antes
  do conserto e conferido falhando sem ele:
  1. o rateio de parte do lançamento a um animal só (DIRETO parcial) era recusado pela trava (`INTEGRIDADE_ALOCACAO_DIRETA`): o
     projetor do lançamento (`Timeline.projetarLancamento_`) punha o animal direto sem conferir que a alocação era do valor inteiro
     (03b, 14, invariante 12) — semente 4400205, na prova do gerador;
  2. a alocação de antes da primeira passagem do animal (o parto corrigido para depois da data-base do rateio) sumia do custo por
     animal e da ficha (`Custos.alocacoesEm`) — semente 4500182 (`CUSTOS:MODELO`); o primeiro conserto, largo demais, levava também a
     compra antiga (de antes do marco zero) do animal do rebanho inicial para a passagem do marco zero, e a leva de confirmação o
     achou — semente 4600061 (`CUSTOS:AQUISICAO_X_PROJECAO`, sequência mínima de 4 comandos): agora só o custeio, a receita e a
     despesa de venda vão para a primeira passagem;
  3. a correção sem mudança do rateio pelo valor digitado era recusada (`FORA_DO_ESCOPO`) depois da morte retroativa de um escolhido:
     o MANUAL não tinha a base gravada na correção (`Correcao`, `RATEIO.bases`) — semente 4500198 (`CORRECAO:B1:RECUSA:RATEIO`).
  Nenhuma falha do modelo do teste.
- **Medido com mutações** (numa cópia do projeto, `src/` errado de propósito, 6 a 12 sementes cada): sem o alerta do rateio por dias
  desatualizado, 2 de 6 sementes falham (`RATEIO:DESATUALIZADO`); com o custo de aquisição pelo rateio de hoje numa data passada, 1 de
  6 (`VISOES:TERMO:RESULTADO_ACUMULADO`); com os centavos de dentro do mês para os últimos dias, 1 de 12 (o mesmo termo, em hoje); com
  o desempate do maior resto da competência para o mês mais novo, 0 de 6 (o empate de resto só aparece em meses de mesmo tamanho com o
  valor certo; o desempate do servidor tem o teste próprio em `tests/conciliacao.test.js`); e sem a conferência da parcela paga no
  estorno da compra, 0 de 18 — a trava recusa o estorno do mesmo jeito (`INTEGRIDADE_FINANCEIRO`: o lançamento cancelado com parcela
  paga), e o oráculo só acusa a recusa por `PARCELA_LIQUIDADA` sem motivo ou o estorno aceito.
- Testes: `tests/fase4.fuzz.regressoes.test.js` (novo, 8 testes: o modelo das três visões contra os números do 07, seções 1.1 e 2.2, e
  as seis sequências dos achados — o DIRETO parcial pelo registro, pela correção com a simulação e pelo estorno do re-rateio, o parto
  corrigido depois da data-base, o MANUAL corrigido sem mudança e a compra antiga importada); `tests/fase2.fuzz.test.js` (as sementes
  fixas 5022, 5032, 5003, 5014 e 5051 — com o gerador novo, nenhuma das 29 anteriores chegava a uma primeira identificação, a uma
  correção de cadastro, à venda na carência, à baixa transportada, ao parâmetro do fechamento, aos títulos a vencer nem à correção
  tardia com o cadastro mudado — e 21 contadores novos exigidos nelas: o modelo das visões, as alocações, o rateio desatualizado, as
  dependências, o cadastro sem número mudado, o custo por pasto pelo modelo, o pasto arrendado e as interações da Fase 4).
- Teste aleatório: a leva da etapa, 500 sementes novas × 100 passos (4500000 a 4500499, 4 processos de 125): 31.021 aceitos, 14.826
  recusados, **2 falhas** (os achados 2 e 3; o 1 saiu das levas de prova do gerador, 27 sementes de 4400000 a 4400301) — a conciliação
  conferida em 29.187 passos contra o modelo (289.054 fins de mês), 97.958 rateios conferidos ao centavo, 18.890 rateios
  desatualizados conferidos pelo modelo (3.430 acusados), 310 estornos recusados pela parcela paga (30 da compra), 181 estornos e 187
  correções recusados pelo rateio dependente, 132 baixas transportadas conferidas, 5.799 comandos só de cadastro sem número mudado,
  2.849 conferências do pasto arrendado com custo, 1.427 rateios aceitos conferidos pelo modelo (as 17 combinações), 115 avulsos com o
  registro a que se refere; a viagem no tempo comparou 4.055.786 unidades e 17.690 correções sem mudança foram aceitas e conferidas.
  As 43 recusas da trava da leva foram conferidas uma a uma: todas das Fases 1 a 3 e de regras que ela guarda por desenho (a
  genealogia, o marco zero com registro antigo, a mãe da desmama). Depois dos consertos 1 a 3, a leva de confirmação, 300 sementes
  novas × 100 passos (4600000 a 4600299, 3 processos de 100): 18.908 aceitos, 8.915 recusados, **1 falha** (4600061: o primeiro
  conserto do achado 2, largo demais; consertado com a sequência mínima fixada). Depois, a leva final, com o código final congelado:
  300 sementes novas × 100 passos (4700500 a 4700799, 3 processos de 100): 18.412 aceitos, 9.074 recusados, **0 falhas** — a
  conciliação conferida em 17.345 passos contra o modelo (168.831 fins de mês), 62.014 rateios conferidos ao centavo, 12.648 rateios
  desatualizados conferidos pelo modelo (2.227 acusados), 220 estornos recusados pela parcela paga (25 da compra), 129 estornos e 155
  correções recusados pelo rateio dependente, 90 baixas transportadas conferidas, 3.510 comandos só de cadastro sem número mudado,
  1.142 pastos com custo e animais-dia conferidos pelo modelo e 1.523 conferências do pasto arrendado com custo, 857 rateios aceitos
  conferidos pelo modelo; das interações, 244 rateios por critério × escopo, 114 arrendamentos, 107 transferências e 34 pesagens
  retroativas sob o rateio, 98 vendas depois do rateio, 100 correções ou estornos do registro rateado, 87 estornos com parcela paga,
  74 re-rateios, 71 aplicações e 43 baixas no período fechado, 59 avulsos com o registro a que se refere e 94 em parcelas digitadas,
  38 posses revistas; a viagem no tempo comparou 2.440.226 unidades e 10.417 correções sem mudança foram aceitas e conferidas; as 26
  recusas da trava, todas das Fases 1 a 3 e por desenho. O `src/` e o motor do teste não mudaram durante a leva (conferido pelo resumo
  dos arquivos).
- Executado com o código final: `npm test` antes de mexer, 1.013 testes, 1.013 aprovados, 0 falhas (1.147 s); no fim, **1.021 testes,
  1.021 aprovados, 0 falhas** (1.483 s, com a leva final do teste aleatório rodando ao lado; as 34 sementes fixas × 60 passos: 1.292
  aceitos, 583 recusados, 0 falhas). `npm run ui:check`: estática verde (página inicial montada com 369 KB de 450 KB; sob demanda,
  Import 48 KB, Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 81 KB, Events 31 KB e Settings 41 KB, de 150 KB cada) e
  **240 testes de navegador, 240 aprovados, 0 falhas** (601 s). A primeira execução, com a leva final do teste aleatório nos outros
  três processadores, deu 239 de 240: "importar pesagens" a 360 px leu a pré-visualização ainda em "Buscando as linhas…" (o tempo, não
  o código: a tela da importação não mudou); o arquivo sozinho passou (3 de 3), e a execução inteira de novo, sem a leva ao lado, deu
  240 de 240. Nenhuma tela mudou nesta etapa.
- Decisões (CONTRATOS, seção 61): o modelo das três visões é do teste (funções puras do motor do teste, sem o código do servidor) e
  repete as decisões documentadas do servidor que o desenho deixou abertas (dentro do mês, os centavos da competência por período para
  os primeiros dias; a passagem de cada alocação pelo registro de negócio ou pela data de referência do rateio); o custeio alocado
  antes da primeira passagem do animal vai para a primeira (a alocação é do animal; a de aquisição sem passagem continua acusada na
  identidade); o MANUAL também fica com a base gravada na correção com a mesma entrada (o mesmo valor em cada animal); o DIRETO
  parcial aloca pelo rateio sem animal direto no lançamento. A morte ou a saída retroativa num mês fechado muda o custo de aquisição
  de quem saiu naquele mês sem pedir o aviso do período fechado — RN-082 fala de lançamento e baixa, não de saída sem lançamento —
  (conferido pela api: com março fechado, a morte de 10/03 do garrote de R$ 3.000,00 é aceita sem a confirmação, e o resultado de
  março passa a −R$ 3.000,00): fica registrado como lacuna do desenho (pendência), sem mudança nesta etapa. Nenhuma rota nova (78).
  `docs/fase-0/` não mudou. Esta etapa não fez commit nem push.

## 28/11/2026 — Fuzz das Fases 1 a 4, passada 2: oito interações novas, o custo e os números numa data passada, e dois consertos do servidor

- **O que o gerador ainda não gerava** (lido em `tests/apoio-fuzz.js` antes de mexer): todos os comandos da Fase 4 já saíam do gerador
  comum ou das interações da passada 1; faltavam as combinações — o encontro de contas da venda (raro: a retida só em parte das
  vendas, nenhuma interação ia atrás dele), a correção e o estorno do registro com o título dividido, o estorno e a correção do rateio
  que já não vale (o antigo da cadeia), a morte, o estorno e a correção da pesagem e o estorno da transferência que mudam a base de
  um rateio depois dele, o valor de abertura pela tabela com o marco zero no período fechado e o estorno e a correção da aplicação do
  período fechado. Nos oráculos: o custo por animal e por pasto só era conferido contra o modelo hoje, e o cadastro que não muda
  número só olhava os fins de mês da conciliação e o custo de hoje.
- **Gerador** (CONTRATOS, seção 62.2): oito interações no mesmo sorteio da passada 1 (`interacaoF4P2`, `preparoF4P2`; perto de 1 em 5
  passos) — `encontroDeContas`, `tituloDivididoCorrigido`, `rateioAntigoNaCadeia`, `retroativoSobRateio`, `aberturaNoFechado`,
  `insumoDoFechadoDesfeito` e, depois dos achados, `registroReferidoMexido` e `desfazerComRateio` —, cada uma com o preparo do que falta.
- **Oráculos** (seção 62.3): a recusa que a interação manda (`PARCELA_RETIDA`, `BAIXA_PARCIAL_COM_RETENCAO`, `DEPENDENTE`); os títulos
  iguais na correção sem mudança pela entrada do servidor; a cadeia do rateio (o estorno ou a correção do antigo não troca o que vale;
  a correção do que vale põe o substituto no lugar); o custo numa data passada pelo modelo das linhas cruas (o custo de cada animal
  com as alocações até D pelo rateio que valia em D, a lista de D completa, o custo por pasto nos 90 dias até D); e os números do
  financeiro numa data (a conciliação, a lista dos lançamentos, o fluxo, os títulos, o resultado, o custo por animal e por pasto, o
  patrimônio) antes e depois de todo comando que só mexe em cadastro, fora o que o desenho manda ler do cadastro de hoje. O modelo
  das visões passa a seguir a cadeia das correções do registro a que o lançamento se refere.
- **Achados do sistema** (seção 62.4), cada um com o teste do caminho escrito antes do conserto e conferido falhando sem ele:
  1. o registro a que o avulso se refere, corrigido, deixava o lançamento apontando para a versão substituída: a correção sem mudança
     do rateio pelo registro e todo rateio novo por ele eram recusados (`JA_ANULADO`), a base refeita lia os animais da versão velha
     (sem o alerta do rateio desatualizado) e a âncora da passagem não casava — semente 4800251 (`CORRECAO:B1:RECUSA:RATEIO`); agora
     `Repository.versaoQueVale` dá a versão que vale hoje, usada pelo escopo do rateio, pela base refeita, pelo detalhe do lançamento,
     pelas três visões e pela projeção (`tests/fase4.fuzz.regressoes.test.js`, 2 testes);
  2. o desfazer da importação com um lançamento importado re-rateado por um evento RATEIO de fora só era recusado pela trava
     (`INTEGRIDADE_FINANCEIRO`, sem o dependente na lista e sem o link) — semente 4900391, das recusas da trava da leva da etapa; agora
     a conferência do estorno é uma conta só (`EventService.rateiosDependentes`), também no desfazer (`DEPENDENTE` com o link do rateio;
     `tests/import.manejo.test.js`);
  3. o estorno do re-rateio que traria de volta um rateio com o custo num animal anulado só era recusado pela trava
     (`INTEGRIDADE_FK`, "estorne antes o que depende dele") — semente 6100328, das recusas da trava da leva de confirmação; agora o
     estorno confere o rateio que volta a valer (`CONFLICT RATEIO_ANTERIOR_INVALIDO`, com o link do rateio a estornar antes;
     `tests/fase4.fuzz.regressoes.test.js`).
  4. a correção sem mudança do rateio pelo registro estornado era recusada (`JA_ANULADO`) antes de olhar a base gravada — semente
     6200319 (`CORRECAO:B1:RECUSA:RATEIO`), na leva final; agora só a base refeita hoje recusa o registro estornado (ratear de novo
     por ele, mudar uma entrada da base), e a correção com as mesmas entradas grava a base do original
     (`tests/fase4.fuzz.regressoes.test.js`).
  Achado do oráculo, não do sistema: o custo numa data passada exigia na lista de D quem tinha saído antes do início do ano de D (a
  lista traz a passagem aberta em D e a fechada desde o início do ano) — semente 4800147 (`CUSTOS_D:FALTA_NA_LISTA`), consertado no
  oráculo.
- Testes: `tests/fase4.fuzz.regressoes.test.js` (4 testes novos: o registro referido corrigido depois do rateio, com e sem ratear de
  novo; o registro referido estornado depois do rateio; o estorno do re-rateio que traria de volta o rateio com animal anulado);
  `tests/import.manejo.test.js` (o desfazer com o consumo importado re-rateado); `tests/fase2.fuzz.test.js` (as sementes fixas 5241,
  5103, 5102, 5114, 5451 e 5514 — com as interações novas, as anteriores deixaram de chegar à primeira identificação, ao valor de
  abertura desfeito e ao diagnóstico de doença — e 8 contadores novos exigidos nelas).
- Teste aleatório: a leva de prova (4800000 a 4800499, interrompida depois dos achados 1 e do oráculo); a da etapa, **500 sementes
  novas × 100 passos** (4900000 a 4900499: 31.566 aceitos, 14.620 recusados, 0 falhas; o achado 2 saiu da conferência das 33 recusas
  da trava); a de confirmação, 400 × 100 (6100000 a 6100399: 25.335 aceitos, 11.574 recusados, 0 falhas; o achado 3 saiu das 22
  recusas da trava); a primeira final, 400 × 100 (6200000 a 6200399), interrompida depois da falha 6200319 (o achado 4); e a final,
  com o código final congelado, **400 sementes novas × 100 passos** (6300000 a 6300399: 25.341 aceitos, 11.705 recusados, **0
  falhas**): o modelo das três visões em 23.998 passos (240.521 fins de mês), 95.471 rateios ao centavo, 18.478 rateios
  desatualizados pelo modelo (3.886 acusados), o custo numa data passada em 23.981 passos (56.295 animais e 770 pastos pelo modelo),
  129.993 unidades de números em D depois do cadastro, a cadeia do rateio em 398 estornos e correções de rateio, 45 correções sem
  mudança com os mesmos títulos (14 com parcela dividida), 20 recusas esperadas, 370 interações novas montadas; a viagem no tempo
  comparou 3.291.256 unidades e 14.810 correções sem mudança foram aceitas e conferidas; as 32 recusas da trava, todas das Fases 1 a
  3 e por desenho. O `src/` e o motor do teste não mudaram durante a leva (conferido pelo resumo dos arquivos).
- Executado com o código final: `npm test` antes de mexer, 1.021 testes, 1.021 aprovados, 0 falhas (1.134 s); no fim, **1.026 testes,
  1.026 aprovados, 0 falhas** (1.392 s, com a leva final do teste aleatório rodando ao lado; as 40 sementes fixas × 60 passos: 1.564
  aceitos, 682 recusados, 0 falhas). `npm run ui:check`: estática verde (página inicial montada com 369 KB de 450 KB; sob demanda,
  Import 48 KB, Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 81 KB, Events 31 KB e Settings 41 KB, de 150 KB cada) e
  **240 testes de navegador, 240 aprovados, 0 falhas** (614 s, sozinho). Nenhuma tela mudou nesta etapa.
- Decisões (CONTRATOS, seção 62.5): o registro a que o lançamento se refere é lido na versão que vale hoje (a correção é o mesmo
  registro; o `ref_event_id` gravado não muda); estornado, o rateio pelo registro fica desatualizado sem como ser refeito, e a
  correção com as mesmas entradas da base grava a base do original (o valor a ratear não é entrada da base); o estorno do re-rateio
  não deixa voltar a valer um rateio com animal anulado; o desfazer da importação confere o rateio de fora como o estorno confere; o
  oráculo dos números depois do cadastro deixa de fora o que o desenho manda ler do cadastro de hoje (o patrimônio depois de
  categoria, parâmetro ou preço; o fluxo depois do saldo inicial; a posse, a área e a contagem dos pastos; a margem por arroba). A
  lacuna da passada 1 (a saída retroativa num mês fechado sem o aviso) continua registrada, sem mudança. Nenhuma rota nova (78);
  códigos novos: `RATEIO_ANTERIOR_INVALIDO` (o estorno do re-rateio) e `JA_ANULADO` no problema da base refeita. `docs/fase-0/` não
  mudou. Esta etapa não fez commit nem push.

## 28/11/2026 — Fuzz das Fases 1 a 4, passada 3: oito interações novas, o caixa e o não alocado numa data passada pelo modelo, e dois consertos do servidor

- **O que o gerador ainda não gerava** (lido em `tests/apoio-fuzz.js` antes de mexer): todos os comandos da Fase 4 já saíam do gerador
  comum ou das interações das passadas 1 e 2; faltavam a baixa em lote com itens mistos (em parte, juros e desconto por item, o
  encontro de contas dentro do lote) e o lote que não passa por um item (tudo ou nada), o rateio de lançamento do período fechado, a
  divisão no dia fechado, o registro que criou um animal com custo de rateio de outro lançamento (o estorno, o desfazer da
  importação, o re-rateio sem ele), a entrada lançada depois dentro da base do rateio, a saída do animal com o valor de abertura e o
  valor de abertura depois dela, o arrendamento rateado mexido e o pagamento lançado antes do saldo de caixa informado. Nos oráculos:
  o fluxo de caixa e os títulos numa data passada só pela impressão digital da viagem no tempo, o saldo observado sem conferência
  própria, o não alocado e o demonstrativo só hoje, e as alocações sem o animal de cada uma.
- **Gerador** (CONTRATOS, seção 63.2): oito interações no mesmo sorteio das passadas 1 e 2 (`interacaoF4P3`, `preparoF4P3`; perto
  de 1 em 4 passos) — `loteMisto`, `rateioNoFechado`, `divisaoNoDiaFechado`, `criadorDoRateado`, `entradaSobRateio`,
  `aberturaComSaida`, `arrendamentoMexido` e `pagamentoAntesDoSaldo` —, cada uma com o preparo do que falta.
- **Oráculos** (seção 63.3): o caixa numa data passada pelo modelo das linhas cruas (`oraculoCaixaNaData`: o fluxo mês a mês, o
  realizado, o previsto, os vencidos, o saldo, o movimento antes do saldo e os títulos, com as parcelas como estavam em D; e o saldo
  no fim da véspera da data do saldo informado = o informado, a regra de tempo da observação); o não alocado e o demonstrativo numa
  data passada (`oraculoNaoAlocadoNaData`); o animal de toda alocação da cadeia do rateio (`ALOCACOES:ANIMAL_ANULADO`); e os códigos
  novos da recusa que a interação manda (`PARCELA_REPETIDA`, `REFERENCIA_RATEIO`, `DEPENDENTE`, `ARRENDAMENTO_POR_DIAS`).
- **Achados do sistema** (seção 63.4), cada um com o teste do caminho escrito antes do conserto e conferido falhando sem ele:
  1. o estorno do registro que criou um animal (e a correção que o tira, e o desfazer da importação) só conferia o rateio que vale
     hoje: com o animal num rateio substituído pelo re-rateio — o que vale nas datas de antes dele —, o animal era anulado e o custo
     que esse rateio deu a ele sumia do custo por animal e do custeio não alocado daquelas datas (R$ 450,00 em 22/05 no caso
     mínimo), na prova do gerador, pelo oráculo novo das alocações; agora `Repository.alocacoesDaCadeia` é a conta única do estorno e
     da correção (`REFERENCIA_RATEIO`, "estorne esse rateio antes", com o link), do desfazer da importação (`DEPENDENTE`) e da chave
     estrangeira da integridade (a trava recusa o mesmo estado com `INTEGRIDADE_FK`) (`tests/fase4.fuzz.regressoes.test.js`, 4 testes);
  2. a troca de brinco corrigida sem mudança era recusada (`VALOR_IGUAL`) depois da troca retroativa de antes para o mesmo número
     (os zeros à esquerda ignorados) — semente 7500367 (`CORRECAO:B1:RECUSA:IDENTIFICACAO/SUBSTITUICAO`), na leva da etapa; agora a
     troca do original com o mesmo animal, número e data continua sendo o fato gravado (`Correcao`, `IDENTIFICACAO.troca`, REGRA; a
     tabela B com 28 valores) (`tests/fase4.fuzz.regressoes.test.js`, `tests/correcao.contrato.test.js`).
- Testes: `tests/fase4.fuzz.regressoes.test.js` (5 testes novos: o estorno do parto com o bezerro no rateio substituído, o rateio da
  cadeia que hoje não vale em data nenhuma, a correção do parto de gêmeos que tira a cria, o desfazer da importação da compra, a troca
  de brinco corrigida sem mudança depois da troca retroativa; e o caso da semente 6100328 da passada 2 refeito como o caminho do dono,
  porque o estado que ele montava não se monta mais pelos comandos); `tests/correcao.contrato.test.js` (a tabela B com 28 valores);
  `tests/fase2.fuzz.test.js` (15 contadores novos exigidos nas sementes fixas; nenhuma semente fixa nova: as 40 continuam chegando a
  todo tipo e a todo oráculo).
- Teste aleatório: as levas de prova do gerador (7100000 a 7100002, 7200000 a 7200039 — que achou um erro do gerador novo, consertado
  —, 7300000 a 7300059, interrompida no conserto, e 7400000 a 7400059: 60 × 100, 0 falhas); a da etapa, **500 sementes novas × 100
  passos** (7500000 a 7500499: 32.078 aceitos, 14.183 recusados, 1 falha, o achado 2); e a final, com o código final congelado, **400
  sementes novas × 100 passos** (7700000 a 7700399: 25.577 aceitos, 11.485 recusados, **0 falhas**): o modelo das três visões em
  24.191 passos, 103.103 rateios ao centavo, o caixa numa data passada pelo modelo em 24.167 passos (6.284 com a parcela dividida
  depois de D, 1.764 com o saldo observado, 873 com movimento antes do saldo), o não alocado numa data passada em 24.167, 128.740
  unidades de números em D depois do cadastro, 558 rateios de uma data fechada mudados, 135 recusas esperadas, 563 interações novas
  montadas; a viagem no tempo comparou 3.338.312 unidades e 14.659 correções sem mudança foram aceitas e conferidas; as 26 recusas da
  trava, todas das Fases 1 a 3 e por desenho. O `src/` e o motor do teste não mudaram durante as levas contadas (conferido pelo resumo
  dos arquivos).
- Executado com o código final: `npm test` antes de mexer, 1.026 testes, 1.026 aprovados, 0 falhas (1.068 s); no fim, **1.031 testes,
  1.031 aprovados, 0 falhas** (1.183 s; as 40 sementes fixas × 60 passos: 1.493 aceitos, 704 recusados, 0 falhas). `npm run ui:check`:
  estática verde (página inicial montada com 369 KB de 450 KB; sob demanda, Import 48 KB, Weights 64 KB, Health 24 KB, Reproduction
  67 KB, Financial 81 KB, Events 31 KB e Settings 41 KB, de 150 KB cada) e **240 testes de navegador, 240 aprovados, 0 falhas** (621 s).
  Nenhuma tela mudou nesta etapa.
- Decisões (CONTRATOS, seção 63.5): todo rateio da cadeia de um lançamento que vale segura o animal (o de hoje e os substituídos, que
  valem nas datas de antes do re-rateio e voltam a valer se ele sair), e o dono estorna antes o rateio substituído; a conferência do
  estorno do re-rateio (`RATEIO_ANTERIOR_INVALIDO`, passada 2) fica para o estado gravado antes deste conserto, que a integridade
  acusa; a regra VALOR_IGUAL da identificação é do pedido, não do fato (a correção da mesma troca não a refaz pelo estado de hoje,
  como no ajuste); o modelo do caixa numa data repete as decisões documentadas do servidor (a parcela dividida até o dia da divisão,
  o saldo informado no começo do dia dele). Continua registrada, sem mudança, a lacuna da passada 1 (a saída retroativa num mês
  fechado sem o aviso), que vale também para o valor de abertura desfeito depois da saída num mês fechado com o marco zero aberto.
  Nenhuma rota nova (78); nenhum código novo; a tabela B ganha `IDENTIFICACAO.troca`. `docs/fase-0/` não mudou. Esta etapa não fez
  commit nem push.

## 28/11/2026 — Fase 4, conserto da revisão (rodada 1: 24 achados, 8 altos, 10 médios e 6 baixos)

- **O título dividido na correção** (achado 1; CONTRATOS, seção 64.1): a correção sem mudança de um título com parcela dividida
  (o desdobramento, a baixa em parte) gravava as parcelas que nasceram da divisão como raízes, e numa data de antes da divisão os
  títulos e o fluxo mostravam o título novo (o vencido sumia). O substituto refaz a cadeia do original (as parcelas de origem
  CANCELADA, a origem e o número de cada uma) quando o título não muda, com o dia de cada divisão congelado no payload
  (`desdobramentos`; `Correcao.congelado('PARCELAS.desdobramento')`, a tabela B com 29 valores; `Caixa.diaDoDesdobramento`). O b4 da
  correção do teste aleatório ganha os grupos `fluxo` e `tit`.
- **O rateio no período fechado** (achados 2, 11, 12 e 17; seção 64.2): uma regra só (`Rateio.mudaNoFechamento`) no tratador e na
  trava — o rateio que vale em cada data até o fechamento (também o estorno de um rateio substituído antes dele) e, depois dele, o
  valor de quem saiu até o fechamento (o custo e o resultado de quem saiu no mês fechado). O re-rateio de depois que mudava o resultado
  de um mês fechado passa a pedir `PERIODO_BLOQUEADO`. `oraculoPeriodo` modela a mesma regra.
- **O caixa** (achados 4, 9, 10, 13, 14 e 15; seção 64.3): um recebimento só no dia da dedução retida (`RETENCAO_EM_DOIS_RECEBIMENTOS`
  na venda e na divisão; a invariante 24); a correção da venda recebida que muda a dedução retida recusada no tratador com o caminho
  (`ENCONTRO_DE_CONTAS`); as ações de cada parcela no detalhe do lançamento pela mesma conta dos títulos (`Caixa.acoesDaParcela`); os
  totais dos títulos pelo filtro (e, nos pagos, o pago e o recebido); o saldo projetado e o alerta com os vencidos em aberto.
- **A integridade** (achados 3, 5 e 6; seção 64.4): o maior resto refeito pelas bases gravadas em todo rateio da cadeia
  (`conferirMaiorResto_`), o valor individual da compra e da venda contra o rateio do evento (`conferirValorIndividual_`) e a
  competência do lançamento = a data do evento (`COPIAS_DATA`) — os três da fonte (o reparo fica impedido).
- **As regras e as frases** (achados 18, 19, 20, 21, 22, 23 e 24; seções 64.4 e 64.5): a frase do `REFERENCIA_RATEIO` com o caminho
  que libera o animal; o contrato das parcelas sem a regra de vencimento que o servidor não tem; o arrendamento com o arrendador e o
  pasto arrendado (`PASTO_NAO_ARRENDADO`; a invariante 21); "caixa, resultado e estoques no custo" no fechamento; a frase de cada
  lançamento sem conta pelo servidor; o negociado antes do marco zero com o motivo; a nota do bloco Financeiro do animal que saiu.
- **Os números das telas** (achados 7, 8 e 16; seção 64.5): o custeio rateado a quem ainda não estava no rebanho em D vai para o não
  alocado de D (`Conciliacao.temPassagemEm`, uma regra só); o total do custo acumulado como indicador (null sem aquisição conhecida, a
  soma que a frase mostra); o patrimônio sem R$ 0,00 inventado nos grupos e no custo.
- Testes: `tests/revisao1.fase4.caixa.test.js` (3 testes: o título dividido corrigido sem mudança, numa data antes da divisão, com a
  correção do substituto, o estorno da correção e a correção que muda o título; os dois recebimentos no dia da retida e o recebimento
  remarcado; a correção da venda recebida pelo encontro de contas), `tests/revisao1.fase4.rateio.test.js` (8 testes: o re-rateio do
  frete depois do fechamento de junho; o rateio da compra depois do fechamento; o estorno do rateio substituído; a alocação mexida à
  mão na compra, no arrendamento e no rateio por cabeça; a competência mexida à mão; o custeio de quem ainda não estava no rebanho
  numa data; a frase do `REFERENCIA_RATEIO` seguida até o estorno), `tests/revisao1.fase4.telas.test.js` (8 testes: o total do custo
  acumulado, as ações de cada parcela no detalhe, os totais do filtro, o saldo projetado com os vencidos, o patrimônio sem zero
  inventado e o negociado antes do marco zero, o contrato das parcelas e o arrendamento, o lançamento sem conta, a nota da ficha do
  animal que saiu), `tests/ui/revisao1.fase4.test.js` (Playwright, 3 testes a 1280 e a 360 px), todos escritos antes do conserto e
  conferidos falhando numa cópia do código de antes; `tests/correcao.contrato.test.js` (a tabela B com 29 valores); ajustados ao
  desenho `tests/financeiro.caixa.test.js` (o arrendamento com o arrendador e o pasto arrendado; o saldo projetado com o vencido),
  `tests/financeiro.custos.test.js`, `tests/financeiro.fechamento.test.js`, `tests/financeiro.rateio.test.js`,
  `tests/financeiro.resultado.test.js` e `tests/ui/fase4.rateio.test.js` (o arrendamento), `tests/patrimonio.test.js` (o custo "—").
- Teste aleatório (`tests/apoio-fuzz.js`): os grupos `fluxo` e `tit` no b4 da correção (os títulos sem os identificadores); o dia da
  divisão congelado no modelo do caixa numa data; o rateio do período fechado pela regra nova (`rateioMexeNoFechadoModelo`); os
  vencidos no saldo projetado do fluxo e do alerta; a alocação de quem ainda não estava no rebanho no não alocado de D; o total do
  custo acumulado; o "—" dos grupos e do custo do patrimônio; o gerador da venda com dois recebimentos no dia da retida e do
  recebimento remarcado para ele (recusas esperadas, na faixa do sorteio que ia para o estorno), e o do arrendamento pelo pasto
  arrendado com o arrendador. As sementes fixas (`tests/fase2.fuzz.test.js`) ganham a 5716: com o arrendamento só no pasto arrendado,
  nenhuma das 40 anteriores chegava a aceitar uma primeira identificação (procurada nas sementes 5601 a 5756).
- Teste aleatório da etapa, com o código final congelado (o resumo de `src/*.js` e do motor do teste igual antes e depois):
  **300 sementes novas × 100 passos** (12300000 a 12300299, 4 processos de 75): 19.462 aceitos, 8.555 recusados, **0 falhas** (os
  números de cada oráculo na seção 64.7 do CONTRATOS). Uma leva anterior, com o gerador de antes do ajuste da faixa do sorteio do
  encontro de contas, foi interrompida e não conta. Depois da leva mudou só o `Financial.html` (o motivo na lista dos títulos só no
  título sem ação), que o teste aleatório do servidor não carrega.
- Executado com o código final: `npm test` **1.050 testes, 1.050 aprovados, 0 falhas** (18 min 2 s; as 41 sementes fixas × 60
  passos: 1.534 aceitos, 721 recusados, 0 falhas). `npm run ui:check`: estática verde (página inicial montada com 369 KB de 450 KB;
  sob demanda, Import 48 KB, Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 82 KB, Events 31 KB e Settings 41 KB, de 150 KB
  cada) e **246 testes de navegador, 246 aprovados, 0 falhas** (10 min 40 s).
- Decisões (CONTRATOS, seção 64.6): a divisão do título é fato do título e vai no substituto quando a correção não muda o título; o
  período fechado protege também o custo e o resultado de quem saiu nele; um recebimento só no dia da dedução retida; os vencidos em
  aberto entram no saldo projetado como devidos hoje; o bloco Financeiro do animal que saiu é pelo rateio de hoje, com a nota do
  servidor; sem regra de vencimento × data (o contrato foi corrigido). Códigos novos: `RETENCAO_EM_DOIS_RECEBIMENTOS`,
  `ENCONTRO_DE_CONTAS`, `PASTO_NAO_ARRENDADO`; a tabela B ganha `PARCELAS.desdobramento`. Nenhuma rota nova (78). `docs/fase-0/` não
  mudou. Esta etapa não fez commit nem push.

## 28/11/2026 — Fase 4, conserto da revisão (rodada 2: 22 achados, 5 altos, 12 médios e 5 baixos)

- **O rateio por dias de quem saiu e voltou** (achados 1 e 2; CONTRATOS, seção 65.1): a alocação por dias de permanência do animal
  que saiu e voltou ia inteira para a passagem nova (o resultado da passagem vendida ou baixada perdia o custo dos dias dela, e mudava
  com a volta). Agora `Conciliacao.partesPorDias` reparte a alocação entre as passagens pelos dias de cada uma no escopo (contados
  como em D), pelo maior resto, sem criar nem perder centavo — no custo por animal, no custo diário, no resultado da saída e no bloco
  H da ficha. Teste aleatório: o custo por passagem de quem saiu e voltou pelo modelo (`custoPorPassagemModelo`) e a interação nova
  da volta sob o rateio por dias (`escolherVoltaPorDias`, gerador à parte).
- **O gráfico de dinheiro em reais** (achado 3; 65.6): o eixo do fluxo de caixa e do patrimônio vinha em centavos (100 vezes o valor);
  o eixo de baixo do gráfico de linha não cola as datas a 360 px.
- **O dia da divisão congelado** (achados 4, 5 e 22; 65.2): a correção sem mudança congela só o dia do registro da divisão
  (`Caixa.diaDoRegistroDaDivisao`), sem o pagamento de uma das parcelas (desfeita a baixa, os títulos e o fluxo de uma data passada
  mudavam); a integridade confere o dia congelado contra o registro corrigido (COPIAS, fonte quebrada). O modelo do teste aleatório
  deriva o dia da fonte, e o b1 da correção confere o comando seguinte de caixa com e sem a correção.
- **O período fechado pelo rebanho** (achado 6; 65.3): a morte, a baixa na contagem, a pesagem e o nascimento com data num mês
  fechado (e a correção e o estorno deles) pedem PERIODO_BLOQUEADO quando mudam o resultado, o custo do rebanho ou o patrimônio do
  fechado (`AuditService.avisoDoRebanho_`, pelos retratos de antes e de depois).
- **A perda do insumo** (achado 7; 65.4): a perda, o vencimento e a contagem a menor viram custeio não alocado pelo custo da unidade
  (o estoque contábil de insumos acompanha o físico); a tabela B ganha `ESTOQUE.custo_perda`, `ESTOQUE.conta_perda` e
  `ESTOQUE.nome_perda` (32 valores).
- **O alocado numa data** (achados 8 e 17; 65.5): a lista dos lançamentos até D e o custo sanitário do período pela regra única
  `Conciliacao.alocadasEm`.
- **O rateio da compra pelo valor digitado** (achado 9): todo animal do registro fica na lista (`FALTA_NO_RATEIO`).
- **O motivo da base zero** (achado 10) à parte no payload (`motivo_base_zero`); **o arrendamento na correção** (achado 11) só com o
  original que já era o arrendamento do pasto.
- **As telas** (achados 12 a 16, 18 a 21; 65.6): o lote com as ações do servidor; o resultado de quem saiu "—" com o motivo; a
  resposta velha descartada (os filtros e as prévias); os filtros com a conta e o parceiro desativados; a frase do fechamento pelo
  servidor e as frases da conciliação em reais; o aviso do período fechado confirmado uma vez na folha da baixa; o valor de abertura
  sem preço no marco zero recusado e sem o botão; sem "Ordenar por" vazio.
- **Achados do teste aleatório da etapa** (sementes fixas): a baixa transportada pela correção entre duas parcelas iguais ia para a
  primeira (a correção sem mudança trocava qual estava paga; o b1 depois do comando seguinte acusou, semente 1): agora vai para a do
  mesmo número; o registro do bloco importado com data até o fechamento pede o aviso no bloco (a conclusão da importação não o pede,
  semente 4242); e o desfazer da importação de mortes de um mês fechado pede o aviso (semente 12400018 da leva, a regressão em
  `tests/fase2.fuzz.regressoes.test.js`). As sementes fixas ganham a 5814 e a 5831 (nenhuma das anteriores chegava a aceitar um tratamento nem um diagnóstico
  de doença com o gerador novo).
- Testes alterados pela decisão nova (não enfraquecidos): `tests/estoque.test.js` e o passo `saida-perda` da aceitação
  (`TestRunner`) conferem a perda como custeio; `tests/jornada.fase3.test.js` conta a perda das 4 doses no custo sanitário (não
  alocado); `tests/financeiro.rateio.test.js` confere a recusa de deixar um animal de fora e o estorno do re-rateio com R$ 0,02;
  `tests/correcao.contrato.test.js` com a tabela B de 32 valores; `tests/venda.test.js` e `tests/revisao5.interface.test.js` (achados
  pelo `npm test` completo da etapa: montavam o rebanho do marco zero dentro do período fechado sem o aviso, que a regra do rebanho no
  fechado agora pede) conferem que o aviso é pedido e o aceitam com a justificativa, com as asserções de antes.
- Conferido que cada teste do caminho falha no código de antes (`955a76e`, com os testes de agora) pela asserção do achado: os 18 de
  servidor e os 8 de navegador (nos cenários que juntam achados, as asserções conferidas uma a uma). O achado 22 conferido por
  mutação: com só o conserto do achado 4 desfeito, as sementes fixas acusam a correção sem mudança (semente 5102, passo 37,
  `CORRECAO:B1:SEGUINTE:tit`).
- Teste aleatório da etapa, com o código final: **300 sementes novas × 100 passos** (12400000 a 12400299, 4 processos de 75): 19.189
  aceitos, 8.793 recusados, **0 falhas** (os números de cada oráculo na seção 65.8 do CONTRATOS). A primeira leva com essas sementes
  acusou a 12400018, consertada; a leva foi refeita inteira. Depois dela mudaram só dois comentários fora de lugar (`EventService` e
  `tests/apoio-fuzz.js`).
- Executado com o código final: `npm test` **1.069 testes, 1.069 aprovados, 0 falhas** (22 min 22 s; as 43 sementes fixas × 60 passos: 1.574 aceitos, 784
  recusados, 0 falhas). `npm run ui:check`: estática verde (página inicial montada com 369 KB de 450 KB; sob
  demanda, Import 48 KB, Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 83 KB, Events 31 KB e Settings 41 KB, de 150 KB
  cada) e **254 testes de navegador, 254 aprovados, 0 falhas** (11 min 17 s).
- Nenhuma rota nova (78), nenhum tipo de evento nem coluna nova; código novo `FALTA_NO_RATEIO`; a tabela B ganha `ESTOQUE.custo_perda`,
  `ESTOQUE.conta_perda` e `ESTOQUE.nome_perda`. `docs/fase-0/` não mudou. Esta etapa não fez commit nem push.

## 28/11/2026 — Fase 4, conserto da revisão (rodada 3: 17 achados, 2 altos, 10 médios e 5 baixos)

Detalhe no CONTRATOS, seção 66. Todos os 17 achados CORRIGIDOS; nenhum refutado nem adiado.

- **As marcas de um lançamento só** (achado 1, alto; 66.1): a integridade (e a trava única) acusa, como fonte quebrada, a marca de
  descontada pelo comprador fora da dedução da venda, a referência a outro registro fora do lançamento avulso e a marca da dedução
  diferente da gravada no payload da venda (`deducoes[].retida`, gravada desde agora).
- **A parte de cada passagem no rateio por dias** (achado 2, alto; 66.2): o rateio grava a composição da base (os trechos de cada
  animal no dia do rateio, `composicao_dias`), e a parte de cada passagem de quem saiu e voltou é a dos trechos dela — nunca os dias
  recontados numa data. A volta lançada depois do rateio, a transferência retroativa da passagem nova e a volta com o mês da saída
  fechado não mudam mais o resultado da venda; também no rateio pelos dias com um animal só (DIRETO). A correção sem mudança leva a
  composição; a integridade a confere.
- **O caixa** (achados 3, 4, 6 e 14; 66.3): a baixa com desconto não deixa o depósito do dia negativo
  (`RETENCAO_MAIOR_QUE_RECEBIMENTO`, também na integridade); a correção que troca despesa por receita num lançamento pago é recusada
  (`TIPO_DA_PARCELA_PAGA`); a frase da correção sobre o recebimento baixado sem dedução não fala mais em encontro de contas.
- **A margem por arroba** (achado 5; 66.4): na venda por kg vivo e por cabeça com o peso, pelas arrobas estimadas pelo rendimento
  padrão (marcada estimada); sem peso, "—" com a frase certa.
- **O período fechado pelo cadastro** (achados 7, 12 e 11; 66.5): o saldo inicial do caixa, a data dele, os parâmetros do patrimônio e
  a categoria revista pedem PERIODO_BLOQUEADO quando mudam o saldo ou o patrimônio de um fim de mês fechado; a correção de cadastro
  mexe desde o marco zero; o bloco do histórico (antes do marco zero) não pede o aviso, e a frase do bloco não afirma a mudança; a
  justificativa do pedido vale como a do aviso no `config.salvar`, no `categoria.salvar` e no `animal.editar`.
- **O rateio** (achados 10, 13 e 15; 66.6): o re-rateio pelo valor digitado cobra só os animais que receberam o lançamento no registro
  (o saldo de abertura não cobra quem não tinha valor de abertura); o rateio substituído não é corrigido para depois do re-rateio
  (`RATEIO_SUBSTITUIDO`); o arrendamento só se rateia pelos dias do período do aluguel (`ARRENDAMENTO_FORA_DO_PERIODO`, também na
  integridade).
- **As telas** (achados 8, 9 e 17; 66.7): as tabelas do Financeiro não cortam mais linhas em "Linhas por página" (as
  listas paginam, o demonstrativo e a série aparecem inteiros; os alertas com mais de 50 itens dizem quantos são); os vencidos do
  fluxo em dois cartões; o eixo das barras sem marcas coladas a 360 px e com a faixa negativa do tamanho do menor valor.
- **O teste aleatório** (achados 2 e 16; 66.8): as propriedades novas (a passagem encerrada não muda com fato posterior a ela; a
  composição gravada = a do modelo; o caixa do registro não muda na correção; o fechado não muda por cadastro sem o aviso), o
  `oraculoPeriodo` com o saldo inicial e a correção de cadastro, as interações da rodada (`rodada3` e o desconto grande no encontro de
  contas, num gerador à parte) e o rateio por dias antes da volta; a chave das parcelas gêmeas com a forma de pagamento (o falso
  positivo da semente 77700107, que entra nas fixas). As fixas ganham também a 5941 e a 5906 (a exposição à monta e a inseminação,
  que nenhuma das anteriores aceitava com o gerador novo). O oráculo da passagem encerrada conferido por mutação: com a composição
  desligada numa cópia do código (`Rateio.trechosDe` sem os trechos), ele acusa a compra de volta que muda a passagem vendida
  (semente 13000402, com a interação da volta mais frequente na cópia); com o conserto, a mesma semente passa.
- **A retomada da etapa** (o trabalho foi interrompido pelo reinício do contêiner no meio da leva do teste aleatório): a leva
  interrompida acusou a semente 13100039 (passo 81, `RECUSA_ESPERADA:ACEITO`), um falso positivo do oráculo — o estorno da chegada da
  bezerra nascida antes do marco zero, com custo de rateio, é aceito pelo sistema (o parto histórico a mantém, com o custo), e o gerador
  esperava a recusa porque `criadorUnico` só olhava as linhas desde o marco zero; consertado o oráculo e fixado em
  `tests/fase4.fuzz.regressoes.test.js`. O achado 16 ganhou a sequência fixa das parcelas gêmeas no mesmo arquivo (com o gerador de
  hoje a semente 77700107 não passa mais por elas: numa cópia com a chave sem a forma, ela passa). Os dois testes novos falham sem o
  conserto do oráculo (conferido por mutação). Um comentário do eixo das barras citava o achado errado (`Components`).
- Conferido de novo na retomada que cada teste do caminho falha no código de antes (`0a558ef`, com os testes de agora), pela asserção
  do achado: os 19 de servidor (`tests/revisao3.fase4.caixa.test.js`, `rateio` e `telas`) e os 4 de navegador
  (`tests/ui/revisao3.fase4.test.js`, com só o `data-tabela` da raiz da tabela posto na cópia).
- Teste aleatório da etapa, com o código final: **300 sementes novas × 100 passos** (13200000 a 13200299): 19.329 aceitos, 8.728
  recusados, **0 falhas** (os números de cada oráculo na seção 66.8 do CONTRATOS).
- Executado com o código final: `npm test` **1.090 testes, 1.090 aprovados, 0 falhas** (30 min 8 s, junto com a leva; as 46 sementes
  fixas × 60 passos: 1.773 aceitos, 782 recusados, 0 falhas). `npm run ui:check`: estática verde (página inicial montada com 370 KB de
  450 KB; sob demanda, Import 48 KB, Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 84 KB, Events 31 KB e Settings 41 KB,
  de 150 KB cada) e **258 testes de navegador, 258 aprovados, 0 falhas** (9 min 41 s).
- Nenhuma rota nova (78), nenhum tipo de evento nem coluna nova; códigos novos `TIPO_DA_PARCELA_PAGA`, `RATEIO_SUBSTITUIDO` e
  `ARRENDAMENTO_FORA_DO_PERIODO`; campos novos de payload `VENDA.deducoes[].retida` e `RATEIO.composicao_dias`. `docs/fase-0/` não
  mudou. Esta etapa não fez commit nem push.

## 29/11/2026 — Fase 4, DOCUMENTAÇÃO DE ENTREGA (E4.1 a E4.7, as três rodadas da revisão e o relatório da fase)

Por quê: a Fase 4 teve as etapas das sete entregas, a aceitação, três passadas do teste aleatório e três rodadas de revisão
independente. Faltava o relatório da fase, com os números de uma execução feita agora e um balanço honesto, o guia atualizado (com
o roteiro do fechamento do mês) e os trechos da Fase 0 que a implementação contrariou ou estendeu. A última rodada terminou sem
achado alto? Não: a rodada 3 teve 2 altos, corrigidos, e os 17 consertos dela não foram revisados. Esta etapa não mudou código.

- `docs/RELATORIO_FASE4.md` (novo), com a estrutura e a regra de honestidade do da Fase 3: as entregas E4.1 a E4.7 e as
  transversais (arquivos, testes, estado); os resultados executados nesta etapa, com a contagem por arquivo novo ou alterado, cada um
  rodado sozinho, e o tamanho da página inicial e de cada tela; os cenários por nível; o que só o dono pode executar (conferir as três
  visões com um mês real, definir os preços de referência, `runAcceptanceTests`, os tempos no Sheets); as 13 decisões; as 10
  limitações; o teste aleatório por etapa (sementes, falhas do sistema × do modelo); as três rodadas da revisão (63 achados, 15
  altos, por lente e gravidade, com a decisão de cada um) e o balanço; o veredito.
- `docs/GUIA_DE_IMPLANTACAO.md`: título das Fases 1 a 4; a seção 3 com os 32 arquivos de servidor (entraram os que faltavam desde a
  Fase 3, `Identificacao` e `Correcao`, e os seis da Fase 4; a coluna "Depende de" refeita pelo código) e os 14 de interface (o
  `Financial`; `Events` e `Settings` sob demanda); 47 arquivos na seção 2; a seção 6 com os 27 cenários e a demonstração com o ano
  financeiro; a seção 11.3 nova, a atualização para a Fase 4, com o **roteiro do fechamento do mês** (lançar o que falta, ratear,
  dar as baixas pelo extrato, conferir o caixa e a conciliação, ver os alertas, fechar o mês) e o que contar depois.
- `README.md`: o estado de 28/11/2026, o que a Fase 4 acrescenta, os 32 `.js` e 14 `.html`, 47 arquivos, a última execução.
- `docs/CONTRATOS.md`: o título (Fases 1 a 4) e a frase do estado com as passadas 2 e 3, as três rodadas e esta etapa; as seções 55
  a 66 conferidas com o código por amostra (as 100 funções `Modulo.funcao` citadas existem; os 111 códigos citados existem em
  `src/`, salvo os compostos na hora e duas constantes do teste; os arquivos de teste citados existem; a tabela B tem os 32 valores
  do código); na seção 64.6, a nota da lacuna do período fechado diz que ela foi fechada na rodada 2 (seção 65.3). Sem mudança de
  contrato.
- **Trechos da Fase 0 que a implementação contrariou ou estendeu, atualizados nesta etapa** (cada um com a nota "Na implementação
  (Fase 4)"):
  - `01-arquitetura.md`, seção 6.2: `Events` e `Settings` saíram da página inicial e vêm sob demanda (contrariava "a página inicial
    leva … `Events` e `Settings`"); seção 6.1: os arquivos de domínio novos (`Identificacao` e `Correcao` da Fase 3; `Caixa`,
    `Rateio`, `Conciliacao`, `Custos`, `Patrimonio` e `Fechamento` da Fase 4) e o que ficou no `FinancialService`;
  - `07-financeiro-e-indicadores.md`, seção 2.1: a conciliação ganhou tela (contrariava "sem tela no MVP") e a identidade é função
    pura conferida em todo comando; seção 5: a perda, o vencimento e a contagem a menor de insumo viram custeio não alocado (lacuna
    do desenho, decidida pelo princípio do custo no consumo);
  - `05-regras-de-negocio.md`, depois da tabela 2.11: a RN-082 estendida a todo comando que muda um número do período fechado (o
    texto falava só de lançamento e baixa) e o fechamento por mês, cumulativo; as funções nos arquivos novos;
  - `00-desenho-base.md`, seção 4.4 (a mesma extensão da RN-082) e seção 7 (a perda do insumo; o encontro de contas com um
    recebimento só no dia da retida e o depósito nunca negativo; a identidade completa e a tela da conciliação);
  - `08-ux-ui.md`, seção 16: as rotas próprias do Financeiro (lançamentos, títulos, patrimônio), `#/financeiro/titulos` no lugar
    de `#/financeiro/parcelas`, a tabela de preços no Financeiro (não em Configurações), as abas Alertas e Fechamento, o rateio a
    partir do lançamento;
  - `10-plano-de-implementacao.md`: os arquivos da Fase 4 como foram feitos; no checklist da seção 8, uma linha por entrega E4.1 a
    E4.7 com o estado real (todas `[x]`, com o que fica para a conta do dono) e a linha `[ ]` da validação da Fase 4 na conta do dono;
  - `11-riscos-e-premissas.md`: R-13 (a identidade conferida em todo comando, no teste aleatório e na demonstração; os três casos de
    dupla contagem ou de valor sumido que a revisão achou), R-14 (os números do financeiro sem zero inventado, a cobertura, a
    margem estimada, o saldo "não avaliado"; os quatro zeros que a revisão achou) e R-31 (a página inicial com 370 KB e as telas sob
    demanda da Fase 4; a hipótese NV pesa mais com o histórico e as configurações).
- Executado nesta etapa, com o código final (`src/` e testes do commit `21b6330`; os salvamentos automáticos da orquestração durante
  esta etapa, do `7a4a6a4` em diante, levaram só documentos):
  - `npm test` antes de mexer em documento: **1.090 testes, 1.090 aprovados, 0 falhas** (1.124,8 s; as 46 sementes fixas × 60
    passos: 1.773 aceitos, 782 recusados, 0 falhas);
  - `npm run ui:check`, sozinho: estática verde (página inicial montada com 370 KB de 450 KB — 378.778 bytes, sobram 82.022 —; sob
    demanda, Import 48 KB, Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 84 KB, Events 31 KB e Settings 41 KB, de 150
    KB cada) e **258 testes de navegador, 258 aprovados, 0 falhas** (569,9 s);
  - `npm test` final, depois de todas as mudanças nos documentos que os testes leem (`CONTRATOS.md` e `docs/fase-0/`): **1.090
    testes, 1.090 aprovados, 0 falhas** (1.473,0 s, com metade da leva de confirmação ao lado; as sementes fixas iguais);
  - cada arquivo novo ou alterado desde o relatório da Fase 3, num processo próprio: os 42 de Node mais `static` e
    `revisao4.interface` (que leem os documentos mudados), **44 arquivos, 467 testes, 467 aprovados, 0 falhas**; os 12 de navegador,
    sozinhos, **70 testes, 70 aprovados, 0 falhas**; a contagem dos 107 arquivos de Node (1.090) e dos 40 de navegador (258) pelo
    registrador, e a do commit `8e1f0f9` (914 e 212);
  - teste aleatório de confirmação, **100 sementes novas × 100 passos** (13300000 a 13300099, 2 processos de 50): 6.407 aceitos,
    2.947 recusados, **0 falhas** (a viagem no tempo comparou 891.516 unidades; 3.630 correções sem mudança conferidas, com 199.321
    consultas depois delas; a conciliação em 6.095 passos);
  - `npm run trava:medir -- --vezes 1`, sozinho: 601 comandos da base de demonstração, média de 162,8 ms (p50 145,7; p95 362,4),
    28,8 s de 97,8 s na trava (29%; na Fase 3, 430 comandos e 31%).
- Ficam para o dono e para a próxima etapa: a validação na conta do dono (relatório, seção 3); o `docs/implantacao/VERSAO.txt`
  continua apontando o commit `48ac987` (com os consertos das rodadas 1 e 2): o código com a rodada 3 (o `src/` do `21b6330`, igual
  no `7a4a6a4`, salvamentos automáticos da orquestração) ainda não passou pela verificação independente da sessão de nuvem, e esta
  documentação ainda não tem commit. Esta etapa não fez commit nem push.

## 29/11/2026 — Fase 4, conserto da revisão (rodada 4: 16 achados, 2 altos, 11 médios e 3 baixos)

Detalhe no CONTRATOS, seção 67. 15 achados CORRIGIDOS e 1 REFUTADO (o 14, de acordo com o desenho); nenhum adiado. Três pares eram o
mesmo defeito visto por lentes diferentes (5 e 12, 6 e 8, 9 e 13).

- **O trecho sem passagem e a alocação de um dia fora da passagem** (achados 1, alto, e 7; 67.1): na regra única das partes de uma
  alocação (`Conciliacao.partesDaAlocacao`, usada pelo custo por animal e pelo alocado em D das três visões), o trecho da composição que
  não cai em passagem nenhuma em D — a volta estornada, corrigida para depois do período, ou que em D ainda não aconteceu — é custeio não
  alocado de D, nunca a parte da passagem vendida; o estorno da volta e a correção dela para depois do período com o mês da venda
  fechado não mudam mais o resultado da venda (nem pedem aviso, porque não mexem no fechado). A alocação de um dia só (a data-base, a
  competência) não vai para a passagem que se fechou antes do dia dela.
- **A composição na base desatualizada** (achados 2, alto, e 3; 67.2): os mesmos dias em outras passagens (duas datas corrigidas pelo
  mesmo número de dias, ou a composição mexida à mão com a mesma soma) deixam o rateio desatualizado, com o alerta e o BASE_RATEIO.
- **As passagens encerradas no fechado pela trava** (achado 1; 67.3): o comando que muda as contas de quem saiu no período fechado pede
  PERIODO_BLOQUEADO, qualquer que seja a data dele (o rateio gravado antes da composição, com os dias recontados em D).
- **A margem por arroba** (achados 4 e 10; 67.4): a venda guarda a arroba e o rendimento padrão do dia do registro
  (`parametros_arroba`; `Correcao 'VENDA.parametros_arroba'`); mudar os parâmetros depois não muda a margem de venda nenhuma.
- **O período fechado pelo cadastro e pela importação** (achados 5, 6, 8, 11 e 12; 67.5): a categoria criada que pega animais, a posse e
  a área de um pasto com custeio no fechado e o bloco importado com registro do histórico (a pesagem, o parto; fora a transferência)
  pedem PERIODO_BLOQUEADO; a frase do desfazer cita a data do registro, não o marco zero.
- **As telas** (achados 9, 13, 15 e 16; 67.6): o "Motivo da mudança" na folha da categoria e na do pasto (a revisão com o mês fechado se
  grava pela tela); as frases do aviso com os nomes da tela ("Mudar o saldo inicial do caixa muda …", "Mudar a categoria Boi muda …"); a
  descrição do parâmetro com "na tabela de preços"; a margem sem valor com o motivo do servidor na lista e na ficha; as notas do fluxo e
  do fechamento.
- **REFUTADO, o re-rateio datado antes do que ele substitui** (achado 14; 67.7): é o re-rateio retroativo que o desenho pede (seção 57; o
  teste "a correção da posição" e o CT-13 f, o re-rateio no mesmo dia); a primeira versão da recusa foi desfeita.
- **A lista e o detalhe dos lançamentos** (67.1): o alocado e o não alocado pela mesma regra, em `ate` ou hoje (a lista sem a data é a
  pedida com a data de hoje: a viagem no tempo acusou a diferença nas sementes fixas 3213 e 3318 com a primeira versão do conserto).
- **O teste aleatório** (67.8): o modelo pela regra nova (`passagemDoTrechoModelo`, `naoAlocadoModelo`, os trechos no rateio
  desatualizado do modelo); `oraculoPassagemEncerrada` sem a isenção; `PERIODO:PASSAGEM_SEM_AVISO` (as passagens do fechado iguais depois de todo registro, correção, estorno, bloco e desfazer
  aceito sem o aviso); o retrato do fechado com as passagens, a margem e o custo por pasto; a margem e as arrobas de volta à comparação
  da bateria numérica depois do `config.salvar`; as duas sequências do achado 1 fixadas em `tests/fase4.fuzz.regressoes.test.js`.
- Testes novos, cada um escrito antes do conserto e conferido falhando no código de antes (uma cópia do `HEAD` `365b015` com os testes
  novos), pela asserção do achado: `tests/revisao4.fase4.rateio.test.js` (6), `tests/revisao4.fase4.periodo.test.js` (5) e
  `tests/ui/revisao4.fase4.test.js` (5 de navegador, a 1280 e a 360 px); mais as duas sequências do achado 1 no teste aleatório fixo. Expectativas mudadas de propósito: a tabela B com 33 valores
  (`tests/correcao.contrato.test.js`), a frase do aviso da categoria (`tests/revisao3.fase4.telas.test.js`) e o payload da venda com
  `parametros_arroba` (`tests/venda.test.js`, também na correção).
- Nenhuma rota nova (78), nenhum tipo de evento nem coluna nova; campo novo de payload `VENDA.parametros_arroba`. `docs/fase-0/` não
  mudou. Esta etapa não fez commit nem push.
- Teste aleatório da etapa, com o código final: **300 sementes novas × 100 passos** (13410000 a 13410299, 4 processos): 19.319 aceitos,
  8.646 recusados, **0 falhas** (os números de cada oráculo na seção 67.8 do CONTRATOS). A leva anterior, interrompida, achou dois falsos
  positivos do oráculo novo (a política IGNORA do aviso), consertados.
- Executado com o código final: `npm test` **1.103 testes, 1.103 aprovados, 0 falhas** (1.253,8 s; as 46 sementes fixas × 60 passos:
  1.773 aceitos, 782 recusados, 0 falhas). `npm run ui:check`: estática verde (página inicial montada com 370 KB de 450 KB; sob demanda,
  Import 48 KB, Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 84 KB, Events 31 KB e Settings 41 KB, de 150 KB cada) e
  **263 testes de navegador, 263 aprovados, 0 falhas** (596,9 s). `npm run trava:medir -- --vezes 1`: 601 comandos da base de
  demonstração, média de 158,6 ms (p95 340,4), 28,5 s de 95,3 s na trava.

## 06/12/2026 — Fase 4, conserto da revisão, rodada 5 (convergência)

17 achados (3 altos, 12 médios e 2 baixos; os três altos são o mesmo, de três lentes; outros pares iguais: 4, 7 e 10; 5 e 11; 8 e 15):
**17 CORRIGIDOS**, nenhum refutado nem adiado. Detalhe em `docs/CONTRATOS.md`, seção 68.

- **A arroba guardada na venda, conferida** (achados 1, 2 e 3, ALTO; 68.1): `VENDA.parametros_arroba` entra na checagem COPIAS da
  integridade e da trava (a mesma `conferirDominio_`), lida pela correção: a chave fora da venda, a forma errada (texto, arroba ≤ 0,
  rendimento fora de 0 a 100) e o valor diferente do de CONFIGURACOES no instante do registro do primeiro da cadeia, pela trilha da
  AUDITORIA (`Config.valoresNoInstante`, `Config.parametrosArrobaNoInstante`: o trecho da trilha em que o instante cai; a mudança no
  mesmo instante, pela ordem das operações em OPERACOES; a aba mexida à mão fora da trilha, sem data, deixa valer o valor da trilha e o
  da aba, sem acusar a venda certa). Mexida à mão, a arroba da venda é acusada e a correção que a copiaria para o substituto é recusada;
  guardada fora da forma, a margem fica sem valor com o motivo da edição à mão (não a frase da venda antiga nem "sem o peso").
  `evento.corrigir` passou a ler a AUDITORIA.
- **A venda antiga e a compra por arroba** (achados 14 e 16; 68.2): a correção da venda gravada antes de guardar os parâmetros grava os do
  instante do registro (não os de hoje); a correção da compra por arroba confere a negociação com a arroba do instante do registro
  (`Correcao 'COMPRA.parametros_arroba'`), sem o VALOR_DIVERGENTE falso — também com a arroba mudada pelo comando seguinte no mesmo
  instante do relógio (o roteiro do revisor, consertado na última retomada). A compra não guarda os parâmetros (o payload do 03b, 15.1,
  fica).
- **O período fechado como a tela o mostra** (achados 4 a 7, 10 e 11; 68.3): a trava compara também os animais-dia e o R$ por animal-dia de
  cada pasto e de cada posse (`retratoDosPastos_`) e o patrimônio por categoria e por pasto (`Patrimonio.retratoNaData`): a posse de um
  pasto sem custeio mas com bois no mês fechado, a categoria nova com o preço geral e a transferência retroativa dentro do mês fechado
  pedem PERIODO_BLOQUEADO.
- **A parte sem passagem** (achados 8, 9 e 15; 68.4): a ficha e o custo do animal marcam `sem_passagem` (não "de passagem anterior"), com a
  nota do sem alocar; o detalhe do lançamento mostra, por animal, o alocado hoje e o sem alocar, que somam o lançamento; o rateio por
  dias sem a composição deixa sem passagem os dias que em D não estão em passagem nenhuma (o atalho `semRecontar` saiu) — só até os
  dias do período fora de toda passagem do animal em D: os dias que faltam dentro de uma passagem (a transferência para outro pasto
  lançada depois do rateio antigo) continuam das passagens, pelos dias de cada uma com o animal fora do escopo, e a passagem vendida não
  recebe dia de outra (o limite foi achado e consertado na retomada da etapa, com dois testes do caminho). A expectativa do teste da
  rodada 4 "achado 1, a trava" mudou de propósito: o estorno da volta sob o rateio antigo não muda mais junho fechado e não pede o aviso.
- **A data do alocado e os trechos da mesma passagem** (achados 12 e 17; 68.5): a lista e o detalhe dos lançamentos dizem a data em que o
  sem alocar foi contado (`alocado_em`); o rateio desatualizado compara os dias de cada passagem, não os trechos crus.
- **O dinheiro inteiro a 1280 px** (achado 13; 68.6): `.tabela td.num` sem quebra de linha; a tabela rola dentro da caixa dela.
- **O teste aleatório** (68.7): `oraculoParametrosArroba` (a venda registrada guarda os parâmetros de agora; a correção, os do primeiro
  registro da cadeia, pelo modelo); `retratoPastosDoFechado` (o custo por pasto e o patrimônio por pasto e por categoria do fechado iguais
  depois de todo registro, correção, estorno, bloco e desfazer aceito sem o aviso: `PERIODO:PASTOS_SEM_AVISO`; e no retrato do fechado do
  cadastro); a posse e a área do pasto e a cria de mãe conhecida justificam o aviso no `oraculoPeriodo`; o rateio desatualizado do modelo
  pelos dias de cada passagem; o rateio antigo num gerador à parte (`escolherLegado`: logo depois de um rateio por dias aceito, às vezes
  a composição sai do payload, como na base implantada antes da rodada 3), conferido pelo modelo das linhas cruas
  (`partesLegadoModelo`: o custo por animal e por passagem e o não alocado em D) — com o código sem o conserto do achado 9 ele falha na
  semente 13540001 (`CUSTOS:MODELO`). O oráculo novo achou um defeito de antes da rodada (semente 13520240): a cria de mãe conhecida sem data de
  nascimento, cadastrada numa entrada de junho, reclassificava a mãe em janeiro fechado sem PERIODO_BLOQUEADO; consertado
  (`primeiroDiaDoComando_` conta a cria cadastrada, corrigida ou tirada) com o teste do caminho. E um falso positivo do oráculo da recusa
  esperada com a política BLOQUEIA (semente 13510151), consertado no oráculo.
- Testes novos, cada um escrito antes do conserto e conferido falhando numa cópia do código de antes (o `HEAD` `9d658f0` com os testes
  novos: 15 de 15 em Node e 3 de 3 de navegador falham), pela asserção do achado: `tests/revisao5.fase4.arroba.test.js` (6),
  `tests/revisao5.fase4.periodo.test.js` (4, um deles o da semente 13520240), `tests/revisao5.fase4.rateio.test.js` (5, mais os 2 do
  limite do achado 9 escritos na retomada: 7) e `tests/ui/revisao5.fase4.test.js` (3 de navegador). Conferido de novo na retomada, com o
  código final: os 17 testes de Node e os 3 de navegador passam, e numa cópia do `9d658f0` os 17 e os 3 falham. Na retomada, o teste "com
  junho fechado, o mesmo estorno da volta" ficou mais estrito (aceitava o aviso ou o estorno sem ele; agora exige o estorno sem o aviso e
  a venda de junho com os 9 dias: no código de antes ele falha pelo PERIODO_BLOQUEADO do defeito). Nas retomadas finais (08/12/2026),
  três testes de Node entraram em `tests/revisao5.fase4.arroba.test.js` ("a frase da margem", "o roteiro do revisor" do achado 16 e "o
  parâmetro mexido à mão em CONFIGURACOES"), e o do mesmo instante ficou mais estrito (o valor de depois, dado pelo comando seguinte no
  mesmo instante, passou a ser acusado; a correção da venda antiga grava o de antes); cada um falha no código de antes do conserto dele.
  Com o código final, os 20 testes de Node da rodada (9 da arroba, 4 do período e 7 do rateio) falham todos numa cópia do `9d658f0` e
  passam aqui. Expectativas mudadas de propósito: a tabela B com 34 valores, 20 COPIA (`tests/correcao.contrato.test.js`), "achado 1, a
  trava" (`tests/revisao4.fase4.rateio.test.js`), o do mesmo instante da venda (mais estrito) e o detalhe do lançamento rateado na tela
  (`tests/ui/fase4.rateio.test.js`: "Distribuído em 13/11/2026 … Sem alocar em 13/11/2026", a data do achado 12).
- Nenhuma rota nova (78), nenhum tipo de evento, coluna nem campo de payload novo; campos novos de resposta (`alocado_em`, `alocado_em_d`,
  `nao_alocado` da alocação, `sem_passagem`). `docs/fase-0/` não mudou. Esta etapa não fez commit nem push.
- Teste aleatório da etapa, com o código final: **300 sementes novas × 100 passos** (13590000 a 13590299, 4 processos, 58 min): 19.179
  aceitos, 8.736 recusados, **0 falhas** (os números de cada oráculo na seção 68.7 do CONTRATOS), com as sondas novas da arroba mexida à
  mão na venda (438 vezes) e na aba CONFIGURACOES (222 vezes), cada uma conferida falhando no código de antes do conserto dela. A leva
  anterior (13530000 a 13530299, com o código antes das retomadas de 08/12/2026): 19.058 aceitos, 8.978 recusados, 0 falhas. As levas
  interrompidas acharam a semente 13510151 (falso positivo do oráculo) e a 13520240 (o defeito da cria de mãe conhecida), consertadas.
- Executado com o código final (08/12/2026): `npm test` **1.123 testes, 1.123 aprovados, 0 falhas** (1.359,9 s; as 46 sementes fixas × 60
  passos: 1.773 aceitos, 782 recusados, 0 falhas). `npm run ui:check`: estática verde (página inicial montada com 371 KB de 450 KB; sob
  demanda, Import 48 KB, Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 84 KB, Events 31 KB e Settings 41 KB, de 150 KB cada)
  e **266 testes de navegador, 266 aprovados, 0 falhas** (748,2 s). A primeira execução do `ui:check` acusou 2 falhas: o teste do rateio
  pela tela (1280 e 360 px) esperava "Distribuído R$ 900,00", e o detalhe passou a dizer a data (achado 12); a expectativa foi mudada de
  propósito, e a execução seguinte, a registrada aqui, ficou verde.


## 08/12/2026 — Plataforma: cota da Google Sheets API (60 leituras e 60 gravações por minuto por usuário)

A implantação na conta real (06/12/2026, `docs/implantacao/resultados/2026-12-06_notas-da-sessao-local.md`) achou a causa do
`INTERNAL` da base de demonstração: a cota da Sheets API. O limite que vale é "Read requests per minute per user" = 60 (e 60
gravações), numa janela móvel de ~60 s; o console não deixa subir, e o limite do projeto é 300. O excesso volta com HTTP 429 "Quota
exceeded". Detalhe em `docs/CONTRATOS.md`, seção 69.

- **Medido e travado** (69.1): o harness conta toda requisição aos serviços avançados (Sheets e, à parte, Drive) por serviço e método;
  `tests/cota.orcamento.test.js` compara cada passo com o orçamento com folga ZERO (subir ou descer falha). Leituras por comando novo:
  **de 8 a 13 para 3** (propriedade 11 → 3; parceiro 10 → 3; pasto e configuração 11 → 3; evento registrar e corrigir 9 → 3; estorno 8
  → 3; baixa de parcela 11 → 3; setup 27 → 19); consulta, duplicado e recusa continuam com 2, sem gravação; gravações iguais (4 a 6). O
  plano DEMO inteiro: 6.083 → 2.349 leituras. **Cabem 20 comandos novos por minuto pelas leituras** (eram 5 a 7) e 10 a 15 pelas
  gravações; 30 consultas por minuto; cerca de 12 ciclos de comando e atualização da tela por minuto.
- **O cache da estrutura e a junção de leituras** (69.2): a estrutura da planilha (título, fuso, `sheetId` das abas) é lida uma vez por
  porta e renovada por quem muda as abas (`criarAbas`, `definirPropriedades`, `esquecerEstrutura` no setup); a grade nunca é guardada; o
  fuso do "hoje" sai dela; a carga sob o lock leva junto as abas da trava e das projeções e os cabeçalhos de AUDITORIA e ERROS_LOG; a
  conferência das posições é adiada na fase C e na recuperação até a primeira gravação por índice. Cada decisão, com o porquê, em 69.2.
- **Nova tentativa só para a cota** (69.3): a porta `cota` repete só a recusa de cota (429, "Quota exceeded", "Rate Limit Exceeded",
  "User rate limit"; no Drive, 403 `userRateLimitExceeded`) em toda chamada Sheets e Drive (`batchGet`, `get`, `batchUpdate`, `append`,
  `values.update`, `files.*`), com espera exponencial de 2, 4, 8 e 16 s e variação determinística (relógio, espera e variação
  injetáveis), num teto por execução: 20 s no Web App, 120 s no editor e nos gatilhos, 20 s enquanto segura o lock, nunca além de 5 min
  do início. Outro erro sobe na hora. O Google (e o fake) recusa antes de aplicar: a gravação recusada não chega à planilha (teste). O
  fake ganhou a cota simulada, uma janela móvel no relógio falso.
- **Achado desta etapa**: `escolherPrimitiva` adotava a forma de gravação seguinte quando a cota recusava a sondagem (a base ficaria com
  `IO_PRIMITIVE` errada para sempre) e `conferirPosicoes` caía para reler as abas inteiras sob a cota. Os dois deixam a cota subir
  (`QUOTA`), com o teste do caminho e conferidos por mutação.
- **O erro original e o log** (69.4): `lerIntervalos_` não chama mais o `meta()` no `catch` (o erro do `batchGet` sobe como veio; só o
  intervalo desconhecido vira CONFIG); `registrarFalha_` registra a causa, a recuperação e o motivo de ERROS_LOG não ter sido gravado.
- **O código QUOTA** (69.5): "O Google limitou o ritmo de acesso à planilha; aguarde alguns segundos e tente de novo." O cliente repete
  como no LOCKED, com a mesma chave, em 10, 20 e 30 s ("O Google limitou o ritmo; tentando de novo em 10 s (1 de 3)…"); o
  `Api.contexto` distingue a cota da planilha apagada (CONFIG "restaure um backup") e da que não respondeu.
- **O plano ACEITACAO sob a cota** (69.6): a cota não vira FALHOU nem pula cenário; o comando e a consulta esperam fora do lock e vão de
  novo (20, 40 e 60 s); sem tempo, o plano pausa (`completo: false`, `pausa: 'COTA'`) e a chamada seguinte refaz o MESMO cenário numa
  base de teste nova; o plano anda no ritmo do limite por minuto; `TEST_PAUSA_MS` (0 a 60 000 ms) espaça os cenários. Simulado com a
  cota da conta real: 8 chamadas sem outro uso; 10 chamadas, 77 recusas e 0 FALHOU com outro uso de 40 leituras e 40 gravações no
  começo de cada chamada. Limitação: com outro uso sustentado de 45 leituras ou mais, o PREPARO não cabe e o plano pausa sempre (fechar o
  app durante o plano).
- **Manifesto** (69.7): `executionApi` só do dono (`MYSELF`), conferido pelo `gas:push` e pelos testes estáticos; o `.gitignore` ignora
  `client_secret*.json`, `creds*.json` e `.clasp*.json`.
- **A coerção da conta real** (69.8): 16 de 19 casos confirmados (os dois com sinal na frente voltaram como texto e corrigiram o fake); as
  três datas e horas divergiram por causa do próprio diagnóstico (formatava o `Date` com fuso); `diagnosticoCoercao` lê agora o serial
  pela Sheets API, sem fuso. O fixture marca `confirmado_na_conta_real` caso a caso e guarda o que veio (`conta_real`, `divergencia`).
- **Documentos**: `12-fatos-de-plataforma.md` (F-14), 01 e 03a (`QUOTA`), o GUIA (seções 1, 3.1, 6, 12.1 e 12.4) e o
  `RUNBOOK_SESSAO_LOCAL` (as diferenças 1 a 8 da sessão local). `VERSAO.txt` não muda aqui.
- **O que a leva de 300 sementes achou** (69.11; 13620000 a 13620299 × 100 passos, contando as requisições): nenhum defeito da cota.
  O teto da recusa do `importacao.criar` passou de 3 para 4 leituras (a releitura da situação antes de mandar para a lixeira o arquivo
  que já tinha ido para o Drive; 13 sementes); o oráculo da margem por arroba passou a olhar só a passagem que a venda fechou (falso
  positivo, semente 13620173, que já acontecia antes da etapa); e um **defeito do sistema que já existia antes da etapa** (semente
  13620147): a correção sem mudança da compra que traz de volta um animal HISTORICO, transferido depois, era recusada com "animal não
  encontrado" (sem o original, a projeção dava o animal como ANULADO). `EventService.reentrada_` passa a deixar a linha do tempo final
  decidir também esse caso (RN-045), com o teste da sequência mínima em `tests/fase4.fuzz.regressoes.test.js`; a correção para depois da
  transferência continua recusada (`FORA_DO_REBANHO`). E o teste do fake que esperava fórmula com erro no telefone e no peso negativo
  com sinal (`tests/database.test.js`) agora confere que ficam texto, como a conta real mostrou.
- **Números**: as 300 sementes de novo, no código final: 300 passaram, 0 falharam; 30.786 envios, 82.236 leituras e 79.311 gravações;
  nos comandos comuns, no máximo 3 leituras por envio aceito e 2 por recusa ou duplicado; toda recusa com 0 gravações. `npm test`: 1.145
  testes, 1.145 passaram, 0 falharam (2.048,5 s; o teste aleatório de sementes fixas: 46 × 60 passos, 1.773 aceitos, 782 recusados, 0
  falhas). `npm run ui:check`: 267 testes, 267 passaram, 0 falharam (755,9 s). O primeiro `npm test` depois dos consertos (1.145 testes,
  1.144 passaram) pegou o teste do fake que ainda esperava a hipótese refutada da coerção; a execução registrada aqui é a seguinte.

## 08/12/2026 — Fase 4, conserto da revisão, rodada 6 (convergência)

7 achados (nenhum alto, 5 médios e 2 baixos; o 3 e o 5 são o mesmo, de duas lentes): **7 CORRIGIDOS**, nenhum refutado nem adiado.
Detalhe em `docs/CONTRATOS.md`, seção 70.

- **O rateio antigo do escopo CATEGORIA** (achado 1; 70.1): o rateio por dias sem a composição contava os dias pela categoria de hoje (as
  faixas de idade não têm data de início), e mudar a faixa mudava o custo e o resultado de quem saiu num mês fechado sem o aviso. Agora
  ele conta os dias de presença no rebanho; a categoria de hoje não entra em conta nenhuma do rateio gravado.
- **Cada dia de um trecho da composição na passagem que o tem em D** (achado 2; 70.2): a morte descoberta depois e a venda corrigida
  para antes deixavam na passagem encerrada o aluguel dos dias depois da saída quando o rateio tinha a composição; agora esses dias ficam
  sem alocar, como no rateio sem a composição — os mesmos fatos dão o mesmo número com e sem ela. Expectativa mudada de propósito:
  `tests/revisao4.fase4.rateio.test.js`, "achado 3: as duas datas corrigidas…" (os dias 20 a 22/07, fora do rebanho em D, sem alocar).
- **O detalhe do lançamento** (achados 3 e 5; 70.3): a coluna do valor de cada animal é "No custo do animal em <data>" (o alocado em D,
  que soma o "Distribuído"); com parte fora do rebanho, "Pelo rateio" e "Sem alocar (fora do rebanho)" ao lado. A frase da rodada 5 ("o
  detalhe do lançamento mostra, por animal, o alocado hoje e o sem alocar") passou a ser verdade na tela.
- **O custo do animal numa data** (achado 4; 70.4): na lista "Custo por animal" numa data passada, o toque abre o custo do animal naquela
  data e naquela passagem (tela nova `financeiro/custos/animal/<id>/<data>/<entrada>`, os números da linha e os lançamentos com o
  critério), com a ficha (valores de hoje) a um toque; `financeiro.custosAnimal` com `animal_id` aceita `entrada` (a passagem pedida).
  Expectativas mudadas de propósito: `tests/ui/fase4.custos.test.js` e `tests/ui/revisao4.fase4.test.js` (o toque leva ao custo na data,
  e dali à ficha).
- **A espera da cota nas consultas** (achado 6; 70.5): as telas de consulta e o carregamento da tela sob demanda mostram "O Google limitou
  o ritmo; tentando de novo em 10 s (1 de 3)…" numa faixa do sistema enquanto esperam; esgotadas as tentativas, a mensagem é a da consulta
  ("… é só uma consulta, nada foi gravado."), sem falar em formulário. CONTRATOS 69.5 corrigido.
- **O motivo do "—" na coluna numérica** (achado 7; 70.6): `UI.semValor` põe a frase do servidor embaixo do traço, quebrando em linhas; a
  margem por arroba (custo por animal) e o GMD do lote (Pesagens) não esticam mais a tabela; o valor em dinheiro continua numa linha só.
  O teste de largura da rodada 5 passou a medir também o custo por animal.
- **O teste aleatório** (70.7): o modelo reparte os trechos da composição dia a dia (`diasDoTrechoModelo`); o gerador do rateio antigo
  passou a incluir o escopo CATEGORIA, e os oráculos do cadastro (números em D e período fechado) passam pelo caminho do achado 1.
- Testes novos, cada um escrito antes do conserto: `tests/revisao6.fase4.rateio.test.js` (10 de Node: 7 falham numa cópia do código de
  antes da rodada, o `8271439`; os outros 3 são o roteiro do achado 2 no rateio sem a composição, que o código de antes já fazia certo e
  que o conserto tinha de igualar) e `tests/ui/revisao6.fase4.test.js` (9 de navegador: os 9 falham no `8271439` e passam no final).
- Nenhuma rota nova de servidor (78), nenhum tipo de evento, coluna nem campo de payload novo; um parâmetro opcional (`entrada`) e uma tela
  do cliente. `docs/fase-0/` não mudou. Esta etapa não rodou commit nem push; os commits `bea21d3`, `b9eae64` e
  `4ec59dd` são os pontos de retomada salvos pelo fluxo de trabalho.
- O teste aleatório final, rodado sobre a cópia do código de antes da rodada (`8271439`), pega o defeito: das 9 primeiras sementes
  terminadas (13700000 em diante, 4 processos), 3 falharam no oráculo do custo em D (`CUSTOS:MODELO`); no código final, as 300 passam.
- Teste aleatório da etapa, com o código final: **300 sementes novas × 100 passos** (13700000 a 13700299, 4 processos): 19.165 aceitos,
  8.791 recusados, **0 falhas** (os caminhos dos achados exercitados: 172 rateios com a composição apagada, 11 do escopo CATEGORIA; 287
  conferências do custo em D pelos trechos gravados; 98 números em D iguais depois de `categoria.salvar`).
- Uma corrida de teste exposta pela carga: `tests/ui/importacao-manejo.test.js` lia a seção das linhas antes de `importacao.linhas`
  responder; os dois testes do arquivo passaram a esperar o servidor (`A.esperarServidor`, como em `tests/ui/pastos-importacao.test.js`),
  sem mudar asserção.
- Executado com o código final (08/12/2026): `npm test` **1.155 testes, 1.155 aprovados, 0 falhas** (1.982,0 s; as 46 sementes fixas × 60
  passos: 1.773 aceitos, 782 recusados, 0 falhas). `npm run ui:check`: estática verde (página inicial montada com 373 KB de 450 KB; sob
  demanda, Financial 89 KB de 150 KB) e **276 testes de navegador, 276 aprovados, 0 falhas** (753,3 s). A execução anterior do
  `ui:check`, ao lado da leva de sementes, teve 275 de 276 (a corrida acima); a registrada aqui é a seguinte.

## 08 e 09/12/2026 — Fase 4, relatório da convergência da revisão (rodadas 4 a 6)

Só documentos: `docs/RELATORIO_FASE4.md` e este `CHANGELOG`. Nenhuma mudança de código, de teste, do `CONTRATOS.md` nem de
`docs/fase-0/`. Esta etapa não rodou commit nem push; o `ebddbe7` ("WIP") é um salvamento automático do fluxo de trabalho feito
durante ela, só com documentos.

- **Seção 6.6 nova, "Convergência da revisão"**: as três rodadas extras sobre os consertos da rodada anterior, até uma sem achado
  ALTO confirmado. Rodada 4: 16 achados (2 altos, 11 médios e 3 baixos), 15 corrigidos e 1 refutado pelo conserto (o 14, baixo, de
  acordo com o desenho). Rodada 5: 17 (3 altos, o mesmo defeito de três lentes; 12 médios e 2 baixos), 17 corrigidos. Rodada 6: 7
  (nenhum alto, 5 médios e 2 baixos), 7 corrigidos. Para cada rodada: os achados por lente e gravidade, os pares iguais e a decisão
  do conserto, com os testes do caminho. A etapa da cota da Sheets API, entre as rodadas 5 e 6, está registrada à parte (6.6.4).
- **Nenhum achado refutado ou rebaixado pela verificação independente** nas rodadas 4 a 6 (`refutados` vazio e nenhum
  `rebaixado_de` nos registros das três rodadas): os 5 altos foram confirmados e corrigidos, e o zero da rodada 6 não veio de
  rebaixamento.
- **O veredito reescrito** (6.6.6 e seção 7): a última rodada (a 6) terminou sem achado ALTO confirmado, e o critério da
  convergência foi cumprido. Os 7 consertos dela não foram revisados; nas rodadas 4 a 6, de 71% a 82% dos achados eram de consertos
  da rodada anterior. A classe do rateio e da passagem numa data teve achado nas seis rodadas. Os altos das rodadas extras vieram
  de fato congelado novo sem checagem na integridade e na trava (a composição dos dias, a arroba guardada na venda). A fase continua
  sem fechar: depende da conta do dono e da implantação da versão da convergência (o `VERSAO.txt` aponta a entrega, `7ef1dee`).
- **O que rodou na conta do dono** (seção 3 e a regra de honestidade): o `setup`, o `runDiagnostics` e a base de demonstração,
  em 06/12/2026, com a versão da entrega (`docs/implantacao/resultados/`). O relatório dizia que nada tinha rodado lá.
- A seção 6.5 passou a ser o balanço das três primeiras rodadas. O "Em resumo", a seção 1 (a linha da convergência) e a seção 2
  (a 2.0 nova, a execução desta etapa, com os 11 arquivos de teste novos desde a entrega rodados um a um: 61 testes de Node e 17 de
  navegador, todos aprovados) foram atualizados com os números abaixo. As tabelas por arquivo das seções 2.1 e 2.2 continuam as da
  entrega.
- Executado nesta etapa (08 e 09/12/2026), com o código final da convergência (o `src/` e os testes do commit `4ec59dd`): `npm test`
  **1.155 testes, 1.155 aprovados, 0 falhas** (1.295,7 s; as 46 sementes fixas × 60 passos: 1.773 aceitos, 782 recusados, 0 falhas).
  `npm run ui:check`: estática verde (página inicial montada com 373 KB de 450 KB; sob demanda, Financial 89 KB, Reproduction 67 KB,
  Weights 64 KB, Import 48 KB, Settings 41 KB, Events 31 KB e Health 24 KB, de 150 KB cada) e **276 testes de navegador, 276
  aprovados, 0 falhas** (783,7 s).

## 09/12/2026 — Fase 5, etapa BASE: o catálogo de relatórios e o Inventário atual de ponta a ponta

Detalhe em `docs/CONTRATOS.md`, seção 71. Sem commit nem push; sem mudança em `docs/fase-0/`; nenhum escopo OAuth novo.

- **Fase 5 aberta**: `EventCatalog.FASE_ATUAL = 5`, sem tipo de evento novo (`tiposAtivos()` = `tiposAtivos(4)`, com teste). O módulo
  Relatórios fica ativo, sob demanda (`Reports`, 14 KB) e no menu, entre Financeiro e Configurações.
- **`ReportCatalog`** (novo, declarativo): os oito filtros (P, D, Pr, Pa, S, C, An, Pc) com o campo, o rótulo e o padrão do 08; cada
  relatório com o número do 08, seção 13, título, descrição, fonte, linha, ordem, filtros aceitos, colunas tipadas (texto, data, inteiro,
  centavos, kg, percentual, razão) e totais com regra (CONTAGEM, SOMA, RAZAO pelo parâmetro); `conferir()` vazio por teste.
- **`ReportService`** (novo): a consulta única `relatorio.obter({id, filtros, pagina, tamanho})`, com o pedido conferido antes de abrir a
  planilha, os filtros pelas regras das outras consultas (os não aceitos ficam de fora com o aviso), a página pedida, os totais de TODAS
  as linhas vindos da fonte, os filtros aplicados com rótulo, os avisos, `geradoEm` e `gerado_em_local` (no fuso da fazenda,
  `Utils.instanteNoFuso`) e `dataVersion`; célula vazia `null` com o motivo. Uma leitura validada: 2 leituras da Sheets API, cada aba uma
  vez, nenhuma gravação.
- **Rotas**: `relatorio.obter` entregue; `relatorio.catalogo` (extra, sem abrir a planilha); `relatorio.exportar` continua NOT_FOUND, agora
  com a mensagem da etapa que falta (`futura_` aceita a mensagem). `Api.rotas()`: 79 (51 canônicas, 1 de fase futura; 28 extras).
- **Relatório 1, Inventário atual**: pela mesma composição da posição do rebanho e da Visão geral (`InventoryService.inventarioEm`), um
  animal por linha com código, brinco, nome, sexo, categoria, idade, pasto, peso vigente, data e origem do peso; totais de cabeças, peso
  vivo e UA. Teste de valores à mão (hoje: 6 cabeças, 1.520 kg, 3,38 UA; em 15/06/2026: 7, 1.270 kg, 2,82 UA; com os filtros), de
  consistência com a lista de animais, a posição e a Visão geral, e o CT-16 nível 1 na massa do CT-08 com o animal "=SOMA(A1)" de brinco
  "0012": 97 linhas, CSV = `relatorio.obter`, a célula "=" neutralizada só no arquivo e intacta no banco.
- **Tela Relatórios** (`Reports.html`): a lista com a numeração do §13 (só os que existem); os filtros aceitos com os padrões; a prévia
  paginada pelo servidor (no celular, a tabela rola de lado com a primeira coluna fixa, sem rolar a página); os totais do servidor; o CSV
  montado no aparelho com todas as linhas (partes de 1000 linhas, a versão dos dados conferida entre elas, recomeça uma vez e desiste com
  "Os dados mudaram"), com BOM e ";", o título, os filtros, "Dados de", os avisos, os totais e a legenda das células vazias; estados de
  carregando, vazio, recusa (o campo marcado), falha de rede e QUOTA. `Exportar.csv` ganhou o rodapé.
- **Oráculos reutilizáveis** (`tests/apoio-relatorios.js`, novo): totais, paginação, viagem no tempo, pureza, orçamento de leituras (cada
  aba no máximo uma vez: o medidor do harness ganhou `porAba`) e CSV × obter, para qualquer id do catálogo. Um teste percorre o catálogo
  inteiro com os seis; outro prova que cada um acusa o relatório adulterado.
- **Teste aleatório**: `oraculoRelatorios` depois de cada passo que grava (todas as páginas medidas, os totais, as páginas de outro
  tamanho, o replay do inventário pelo modelo, a ordem, os totais = a posição do rebanho, a pureza) e o grupo `rel` na viagem no tempo e
  no b4 da correção sem mudança.
- **Cota**: `consulta relatorio.obter` = 2 leituras e `consulta relatorio.catalogo` = 0 em `tests/cota.orcamento.test.js` (folga zero).
- **Testes com a expectativa mudada de propósito** (a fase e o módulo novos): `tests/api.test.js` (o exemplo de rota futura passou a ser
  `relatorio.exportar`; RELATORIOS na lista; fase 5), `tests/events.test.js` (`FASE_ATUAL` 5, RELATORIOS ativo e sob demanda),
  `tests/financeiro.caixa.test.js` (`relatorio.obter` responde; `relatorio.exportar` NOT_FOUND), `tests/telas.sobdemanda.test.js`
  (`Reports` servida e fora da página inicial), `tests/ui/interface.test.js` (o menu e a folha "Mais" com Relatórios; a rota de módulo
  inativo passou a ser a de um módulo fora do catálogo) e `tests/ui/sobdemanda.test.js` (Relatórios no menu; rota desconhecida sem
  pedir tela).
- Achado no caminho, pelo teste do navegador a 360 px: o texto oculto das células (`.oculto-visual`, absoluto) escapava da caixa da
  tabela e esticava a página para 1000 px; a caixa ganhou `position: relative`.
- Executado nesta etapa, com o código final: `npm test` **1.166 testes, 1.166 aprovados, 0 falhas** (1.586,7 s; as 46 sementes fixas ×
  60 passos: 1.773 aceitos, 782 recusados, 0 falhas). `npm run ui:check`: estática verde (página inicial montada com 375 KB de 450 KB;
  Reports 14 KB; os outros módulos sob demanda sem mudança, de 150 KB cada) e **281 testes de navegador, 281 aprovados, 0 falhas**
  (695,3 s). Teste aleatório com o relatório: **120 sementes novas × 60 passos** (15000000 a 15000119), 4.536 aceitos, 2.067 recusados,
  0 falhas.

## 09/12/2026 — Fase 5, E5.1: o painel completo da tela Início (16 itens, 9 gráficos e 6 filtros)

Detalhe em `docs/CONTRATOS.md`, seção 73. Sem commit nem push; sem mudança em `docs/fase-0/`; nenhum escopo OAuth novo.

- **`dashboard.obter` pelo `DashboardService`** (novo; a "Visão geral" do `InventoryService` saiu): os 16 itens e as 9 séries (G1 a G9) da
  matriz do 07, seção 9, com os 6 filtros (Di, Df, Pr, Pa, S, C) e o tratamento de cada item quando o filtro não se aplica — E (ignora e
  diz: "todos os sexos", "todos os pastos", "todas as categorias"), A (o financeiro pelas alocações aos animais do filtro, com o não
  atribuído ao lado) e N (o caixa líquido com filtro de animal: null com FILTRO_NAO_APLICAVEL). Cada item no P9 (`{valor | null, motivo,
  n, etiquetas}`), com os tipos P (posição em Df, "posição em dd/mm/aaaa"), F (fluxo no período) e Pm/Fm nas séries; `geradoEm`.
- **Regras de tempo**: Df antes do marco zero → todo item e todo ponto null com ANTERIOR_AO_MARCO_ZERO e a mensagem; o período que começa
  antes do marco zero conta dele em diante, com a etiqueta; o mês antes dele é null nas séries (nunca zero, R-14); G5 com o n de cada mês
  e null abaixo do mínimo (5); G9 pelo replay × o preço vigente em cada fim de mês (SEM_VALOR_DE_REFERENCIA sem preço); o item 8 com o %
  estimado; o item 11 com a cobertura; o item 14 com o caixa líquido ao lado e o "parcial". As linhas com menos de 2 pontos trazem a frase
  "Dados insuficientes desde dd/mm/aaaa…".
- **Fonte única**: a posição pelo `InventoryService` (a mesma da posição do rebanho e do painel do pasto), o valor estimado e o G9 pelo
  `Patrimonio`, o financeiro por `Conciliacao.recorte` (novo: o demonstrativo só com o que o filtro alcança; sem filtro, igual ao
  demonstrativo coluna a coluna), o G5 por `WeightService.evolucao` (a mesma média de `peso.desempenho`). Uma leitura de cada aba, num
  lote só: 2 leituras da Sheets API com e sem filtro, de 12 e de 60 meses.
- **Tela Início** (`Dashboard.html`, reescrita; 08, seção 11): Topo com os 6 filtros (no desktop, a barra com "Aplicar"; no celular, a
  folha "Filtros" com "Aplicar", uma ida ao servidor), "Dados de dd/mm/aaaa hh:mm" no fuso da fazenda e "Atualizar"; as faixas
  Pendências (os alertas como vêm e os rascunhos), Rebanho (7 cartões), Movimento (4), Financeiro (3, com o caixa líquido ao lado e o não
  atribuído com filtro), Distribuição (por pasto e por categoria, barras horizontais) e Gráficos (os 9, cada um uma vez, linha nas
  evoluções e barras no resto, com "Ver tabela"); "—" com o motivo ao toque (botão de 48 px); cartões em 4 colunas e gráficos em 2 no
  desktop, 2 colunas e gráficos empilhados no celular. A resposta fica guardada por (versão dos dados, filtros); o cliente não calcula.
  Saíram do Início, por não estarem nas faixas do 08: "Contas a pagar e a receber" (os vencidos e a vencer seguem nas Pendências, pelos
  alertas) e o cartão "Sem pasto" (o alerta ATIVO_SEM_PASTO). `UI.grafico` aceita `insuficiente` (a frase do servidor).
- **Página inicial**: 389 KB de 450 KB (era 375 KB); `Dashboard` servido com 28 KB. O Início continua na página inicial (é a tela da
  abertura); a meta da etapa passou de 380 para 395 KB.
- **Tempo** (`scripts/medir-painel.js`, novo; 500 cabeças × 5 anos): numa base de 546 cabeças, 237 comandos e 6.145 pesagens, a mediana de CPU do Node foi de 462 ms no pedido padrão (12 meses) e de
  1.456 ms com 60 meses, sempre com 2 leituras da Sheets API; o tempo no Apps Script fica a medir na conta do dono.
- **Testes**: `tests/dashboard.test.js` (novo, 13 testes: os 16 itens e as 9 séries contados à mão, os filtros E/A/N, Di/Df, Df antes do
  marco zero, R-14, a viagem no tempo, a fonte única, o recorte × o demonstrativo, as leituras); `tests/cota.orcamento.test.js` (o painel
  com filtros e com 60 meses: 2 leituras); `oraculoDashboard` no teste aleatório (o painel com Df, Di e filtros sorteados a cada passo
  que grava: a cota, a pureza, R-14, a fonte única e a partição do tratamento A); `tests/ui/painel.test.js` (novo, Playwright a 1280 e
  360 px: os números, as colunas, os 9 gráficos com "Ver tabela" = o desenho, os filtros na barra e na folha com uma ida, as etiquetas, o
  "—" com o motivo ao toque, Df antes do marco zero, a série de um ponto, a memória, "Atualizar", a falha de rede e a QUOTA).
- **Testes com a expectativa mudada de propósito**: `tests/graficos.test.js` (9 gráficos no Início; eram 5), `tests/telas.sobdemanda.test.js`
  (a meta de 380 para 395 KB), `tests/ui/compra.test.js` (o vencido pelo alerta nas Pendências, a compra no Movimento),
  `tests/ui/lotacao.test.js` (o período pelos filtros do painel; o aviso do marco zero no alto e a etiqueta na faixa), e a forma nova do
  painel (`itens`, `series`; os títulos por `financeiro.titulos`) em `tests/lotacao.test.js`, `tests/inventory.test.js`,
  `tests/jornada.fase1.test.js`, `tests/jornada.fase2.test.js`, `tests/financeiro.rateio.test.js`, `tests/revisao1.financeiro.test.js`,
  `tests/relatorios.test.js`, `tests/compra.test.js`, `tests/venda.test.js`, `tests/api.test.js`, `tests/fase2.adversarial.test.js` e
  `src/TestRunner.js` (`t.titulos`). Os números de antes continuam os mesmos.
- **Achados do teste aleatório** (CONTRATOS, 73.11; regressões fixadas): (1) semente 16730052, do painel — com os filtros de pasto e de
  sexo, fêmeas + machos + não atribuído davam um centavo a menos que o valor sem o sexo: `Conciliacao.recorte` reparte agora a parte
  alocada de cada mês entre as alocações pelo maior resto (a mesma repartição com qualquer filtro); (2) semente 16730050, da agenda
  sanitária (código da Fase 3) — duas aplicações no mesmo dia com o mesmo fim de carência: a correção sem mudança de uma trocava a
  carência mostrada; `HealthService.carenciaEm` desempata pela ordem do dia (a cadeia de substituição), na agenda, na ficha e no aviso
  CARENCIA_ATIVA da venda.
- **Executado com o código final**: `npm test` **1.203 testes, 1.203 aprovados, 0 falhas** (22 min 11 s); `npm run ui:check` **289
  testes, 289 aprovados, 0 falhas** (10 min 18 s; a página inicial com 389 KB de 450 KB); teste aleatório da etapa com o oráculo do
  painel, **100 sementes novas × 100 passos** (16740000 a 16740099): 6.328 aceitos, 3.017 recusados, **0 falhas** (5.978 painéis
  conferidos, 2.037 partições por sexo); as sementes dos dois achados, de novo: 0 falhas; as seis sementes da leva dos relatórios
  que pararam no oráculo do painel (CONTRATOS, 72.12; o mesmo achado do centavo) rodam inteiras no código final: 0 falhas.

## 09/12/2026 — Fase 5, relatórios 2 a 9 (E5.2, primeira metade)

Detalhe em `docs/CONTRATOS.md`, seção 72. Sem commit nem push; sem mudança em `docs/fase-0/`; nenhum escopo OAuth novo; nenhuma rota
nova (`relatorio.obter` serve os nove).

- **Oito relatórios novos no catálogo**, cada um com a fonte na função de domínio que já faz a conta para outra tela (uma fonte só):
  2 Inventário por pasto (D, Pr; os cartões de `pasto.listar`, `PastureService.pastosEm`; os sem pasto por propriedade; subtotais por
  propriedade), 3 Histórico de movimentações (P, Pr, Pa, An; o replay `Timeline.passos`, com o efeito no recorte e o saldo = posição no
  fim − na véspera), 4 Histórico individual (An; o bloco I da ficha com o detalhe em palavras, o peso e o valor do animal no evento; o
  custo acumulado do bloco H), 5 Nascimentos (P, Pr, Pa, S; uma linha por cria, o natimorto sem cadastro; partos distintos), 6 Compras
  (P, Pr, Pc; a negociação gravada e os preços médios por `FinancialService.precosMedios`), 7 Vendas (P, Pr, Pc; os totais do detalhe do
  evento por `EventService.totaisDaVenda` e o R$/@ com a arroba GUARDADA na venda), 8 Pesagens (P, Pr, Pa, S, C, An; a curva de peso da
  ficha e o GMD por `WeightService.gmdDaPesagem`) e 9 Desempenho por categoria (P, Pr, Pa, S; `WeightService.ganhosDoPeriodo`, a conta
  dos grupos de `peso.desempenho`, e a composição no início e no fim). Estornado e substituído fora; o corrigido na versão de hoje.
- **Catálogo**: as regras CONTAGEM com `se`, CONTAGEM_DISTINTA (pelo `grupo` da linha), MEDIA e FONTE com `explicacao`; `subtotais`;
  `estimavel`; `conferir()` mais rigoroso; 28 motivos novos de célula vazia, entre eles SEM_CABECAS e SEM_PESO_DA_UA (R-14: o vazio diz
  por quê; o pasto vazio pesa zero de verdade). Os totais que a fonte não dá saem das linhas por `ReportCatalog.calcularTotal` (um
  arredondamento, no fim).
- **Uma fonte só**: a tela de venda passou a usar `FinancialService.precosMedios` (a mesma regra dos relatórios 6 e 7) e a lista de
  pastos, `PastureService.pastosEm` (a mesma do relatório 2).
- **Tela** (`Reports.html`): os subtotais do servidor numa tabela própria (e no CSV), a explicação do total da fonte; teste de navegador
  do Inventário por pasto, das Pesagens e das Vendas a 1280 e a 360 px, sem rolagem lateral da página.
- **Testes**: `tests/relatorios.2a9.test.js` (23: o valor esperado à mão de cada relatório sobre a massa conhecida, os filtros, a
  consistência com a tela que faz a mesma conta, a viagem no tempo — fatos depois de D não mudam nada; a transferência retroativa muda só
  os pastos e as movimentações —, os seis oráculos genéricos em 20 casos e a fonte declarada que existe no código) e
  `tests/ui/relatorios.2a9.test.js` (4). Cota com folga zero: cada relatório, 2 leituras e 0 gravações.
- **Achados no caminho** (o teste escrito antes, falhando sem o conserto): os vazios do peso e da UA vinham "dados insuficientes" em vez
  de SEM_VALOR_DE_REFERENCIA/SEM_CABECAS/SEM_PESO_DA_UA; o detalhe do histórico mostrava o identificador da categoria
  ("categoria_manual_id: — → <id>") e o parto sem detalhe; a fonte declarada do relatório 9 citava uma função que não existe
  (`WeightService.desempenhoNoPeriodo`).
- **Teste aleatório**: `ESPECIFICOS_RELATORIO` (cada relatório × a tela que faz a mesma conta, sobre a base sorteada) e o grupo `rel2` na
  viagem no tempo e no b4. Executado: **106 sementes novas × 100 passos** (15720000 a 15720105), 6.636 aceitos, 3.002 recusados, **0
  falhas nos oráculos dos relatórios** (12.562 conferências de cada um dos relatórios 2, 3, 5, 6, 7 e 9 com a tela, 6.281 das pesagens
  com a curva de peso da ficha, 10.815 comparações da viagem no tempo dos relatórios 2 a 9 em D). Seis sementes (15720042, 15720046,
  15720050, 15720077, 15720098 e 15720100) pararam no oráculo do painel da outra etapa (`DASHBOARD:PARTICAO`: em
  `custos_operacionais`, fêmeas + machos + não atribuído difere do total por 1 a 7 centavos, por exemplo 14.409 + 14.409 + 0 ≠
  28.819); não é desta etapa e não foi mexido aqui (CONTRATOS, seção 72.12). As outras 100 rodaram inteiras.
- **Testes com a expectativa mudada de propósito**: `tests/ui/relatorios.test.js` (a lista com os nove relatórios; o relatório de teste
  injetado passou do número 7, agora Vendas, para o 17).
- Executado nesta etapa, com o código final: `npm test` **1.201 testes, 1.201 aprovados, 0 falhas** (1.684,4 s). `npm run ui:check`:
  estática verde (página inicial montada com 389 KB de 450 KB; Reports 15 KB; os outros módulos sob demanda sem mudança, de 150 KB cada)
  e **289 testes de navegador, 289 aprovados, 0 falhas** (789,0 s).

## 09/12/2026 — Fase 5, E5.3: a exportação XLSX e PDF pelo servidor

Detalhe em `docs/CONTRATOS.md`, seção 74. Sem commit nem push; sem mudança em `docs/fase-0/`; nenhum escopo OAuth novo (o arquivo nasce
pelo Drive v3 no `drive.file`, os bytes vão e vêm pela rota REST com o token do script no `script.external_request`, dentro do
`urlFetchWhitelist` de `https://www.googleapis.com/`, e a planilha temporária recebe as células pela Sheets API no `spreadsheets`).

- **`relatorio.exportar({id, filtros, formato: 'XLSX' | 'PDF'})`** (`ReportExport`, novo; consulta sem chave): GENÉRICA sobre o
  catálogo, sem linha de código por relatório. Lê o relatório pela MESMA consulta de `relatorio.obter` com todas as linhas numa resposta
  (`ReportService.consultaInteira`: cada aba lida uma vez, num lote) e monta o arquivo pelo tipo e pelas casas que o catálogo dá a cada
  coluna e a cada total: o título, "Filtros: ...", "Dados de dd/mm/aaaa hh:mm" no fuso da fazenda, os avisos, os rótulos, TODAS as
  linhas, os totais do servidor (vazio com o motivo entre parênteses, R-14; "estimado"), os subtotais do servidor e a legenda das células
  vazias — o desenho do CSV do aparelho. Os relatórios 10 a 17 da etapa em paralelo saem exportáveis sem mexer aqui. A rota FUTURA saiu
  da Api (não sobra rota de fase futura).
- **XLSX** (12, F-35): células tipadas numa planilha TEMPORÁRIA na pasta `ERP Pecuário/Exportações` (data como data `dd/mm/yyyy`,
  centavos como reais com formato `"R$" #,##0.00`, kg, razão e percentual como número com as casas da coluna, texto como texto: "0012"
  segue texto), convertida pela rota REST `GET /drive/v3/files/{id}/export` com o token do script (`UrlFetchApp`; o
  `Drive.Files.export` tem o defeito relatado), gravada na mesma pasta; a temporária vai para a lixeira no fim, também quando algo falha
  no meio (sobe a falha original; a da lixeira vai para o log; lixeira que falha depois do sucesso dá o aviso TEMPORARIA_NAO_REMOVIDA e a
  limpeza diária de 7 dias, `Maintenance.limparExportacoes`, a leva). Lotes de até 20 000 células por `batchUpdate`.
- **PDF**: HTML convertido pelo Apps Script (`getAs('application/pdf')`, 12, F-38) em paisagem (`@page A4 landscape`), com os valores
  como a tela os mostra, o cabeçalho da tabela repetido por página e os filtros e a data no topo. Escolhido porque o `files.export` do
  Drive v3 não tem parâmetro de página (sairia em retrato) e a URL do `docs.google.com` que tem é a F-37 (não documentada, pede o escopo
  `drive` inteiro); sem planilha temporária. O risco da F-38 (fidelidade do CSS) é medido na conta do dono pelo SP-07 e pelo CT-16
  nível 2 (as `/MediaBox` do arquivo gravado).
- **Saneamento contra fórmula** (RN-106) só no arquivo e só nas células de texto: o que começa com `=`, `+`, `-`, `@`, tabulação ou
  retorno e não é número escrito ganha o apóstrofo — a mesma regra do CSV (`Exportar.celula`); o banco fica intacto ("=SOMA(A1)" segue
  como foi digitado).
- **Teto de 10 MB** (F-36): `VALIDATION` `ARQUIVO_GRANDE_DEMAIS` no campo `formato`, com a mensagem que oferece "Baixar CSV"; nada fica
  na pasta e a temporária vai para a lixeira. **Cota**: toda chamada ao Drive e à Sheets API pela porta `cota`; esgotada, `QUOTA`. Outra
  falha do Drive: `INTERNAL` com a mensagem do que não deu certo e o "use Baixar CSV".
- **Pureza e orçamento** (`tests/cota.orcamento.test.js`, folga zero): XLSX = 2 leituras e 1 gravação da Sheets API (a gravação na
  TEMPORÁRIA), 6 leituras e 3 gravações do Drive; PDF = 2 leituras, 0 gravações, 5 leituras e 1 gravação do Drive. A planilha-banco
  não muda (célula por célula) e a versão dos dados também não.
- **Tela** (`Reports.html`): "Gerar planilha (XLSX)" e "Gerar PDF" ao lado de "Baixar CSV"; "Gerando arquivo…" sem o prazo de 45 s;
  pronto com "Abrir o arquivo" em nova aba (`target="_blank"`, `rel="noopener"`; nunca download no iframe, F-20); QUOTA com as três
  esperas e "Tentar de novo"; falha do Drive com a mensagem do servidor; mais de 10 MB com o "Baixar CSV" ali. Reports servido com 18 KB
  (de 150 KB); a página inicial não muda (389 KB de 450 KB).
- **Fakes**: o Drive exporta um XLSX de verdade (`tests/fakes/zip.js`, novo: zip com deflate), com falhas combinadas e o tamanho
  declarado; o Sheets ganhou `autoResizeDimensions` e a primeira aba com outro id; o harness, `getAs('application/pdf')` (a `/MediaBox`
  pela orientação do `@page`) e `Utilities.unzip`.
- **Testes**: o oráculo 7 (`oraculoExportacao`, em `tests/apoio-relatorios.js`) passa por TODO relatório registrado (export × obter: as
  linhas, as colunas tipadas, os totais, os subtotais, o cabeçalho, a legenda, o saneamento, a temporária na lixeira, o PDF em paisagem, a
  pureza e o orçamento); `tests/relatorios.exportacao.test.js` (novo, 19 testes, com o CT-16 nível 1 inteiro no XLSX e no PDF);
  `tests/ui/relatorios.exportacao.test.js` (novo, 3 testes de navegador a 1280 e 360 px); a exportação × obter no `oraculoRelatorios` do
  teste aleatório (um relatório por passo, XLSX e PDF alternados); o **CT-16 nível 2** e o **SP-07** no `runAcceptanceTests` e no
  `runDiagnostics` (o arquivo real no Drive, na pasta certa, lido de volta e conferido; a temporária na lixeira; a paisagem; a pausa por
  cota do plano ACEITACAO com `RITMO.EXPORTACAO`).
- **Prova de que os testes pegam o defeito** (lição h): com o `src/` de antes (a rota FUTURA), os 19 testes do arquivo novo falham; as
  mutações do servidor (sem saneamento, a temporária que fica quando algo falha no meio, o dinheiro sem ÷ 100, o lote sem a linha de
  início, o PDF em retrato, sem o teto no PDF, sem a nova tentativa na aba de outro id, a data como texto) e da tela (o prazo de 45 s, o
  link sem nova aba, os 10 MB sem o CSV) são pegas. Refeitas nesta retomada, numa cópia do repositório: sem o saneamento, 4 dos 19
  testes falham; com a temporária fora da lixeira quando algo falha no meio, 6 dos 19.
- **Testes com a expectativa mudada de propósito** (CONTRATOS, 74.13): `tests/relatorios.test.js`, `tests/api.test.js` e
  `tests/financeiro.caixa.test.js` (`relatorio.exportar` passou de FUTURA/NOT_FOUND a consulta que responde; sem formato → VALIDATION no
  campo `formato`); `tests/acceptance.test.js` (o CT-16 na lista, depois do PATRIMONIO; o título das Fases 1 a 5; o SP-07);
  `tests/regras.fase2.test.js`, `tests/regras.fase3.test.js` e `tests/regras.fase4.test.js` (a citação da aceitação "das Fases 1 a 5").
- **Teste aleatório com a exportação**: **110 sementes novas × 100 passos** (17530000 a 17530109), 7.138 aceitos, 3.210 recusados, **0
  falhas**; 3.388 exportações XLSX e 3.368 PDF conferidas contra `relatorio.obter` pelo oráculo 7, com os 17 relatórios no catálogo.
- **Limitações**: a abertura do arquivo no celular pelo link e a fidelidade do PDF convertido (F-38) só se conferem na conta do dono (SP-07
  e CT-16 nível 2; o passo 4 fica PENDENTE se o PDF vier com as páginas comprimidas); o arquivo exportado fica 7 dias na pasta
  Exportações e a limpeza diária o leva para a lixeira (o link deixa de abrir depois disso).
- **Executado com o código final** (o `src/` e os testes com os relatórios 10 a 17 da etapa em paralelo já no catálogo): `npm test`
  **1.255 testes, 1.255 aprovados, 0 falhas** (1.459,2 s); `npm run ui:check`: estática verde (página inicial montada com 389 KB de 450
  KB; Reports 18 KB; os outros módulos sob demanda de 150 KB cada) e **296 testes de navegador, 296 aprovados, 0 falhas** (650,6 s).

## 09/12/2026 — Fase 5, relatórios 10 a 17 (E5.2, segunda metade)

Detalhe em `docs/CONTRATOS.md`, seção 75. Sem commit nem push; sem mudança em `docs/fase-0/`; nenhum escopo OAuth novo; nenhuma rota
nova (`relatorio.obter` serve os 17).

- **Oito relatórios novos no catálogo**, cada um com a fonte na função de domínio que já faz a conta para a tela (uma fonte só; a que
  faltava foi criada no serviço de domínio e a tela passou a usá-la): 10 Desempenho por pasto (P, Pr, S, C; o ganho atribuído por pasto
  de `WeightService.ganhosDoPeriodo`, o geral contando cada animal uma vez), 11 Histórico sanitário (P, Pr, Pa, C, An; o item da ficha
  por `HealthService.aplicacoesNoPeriodo`), 12 Reprodução (E ou P, Pr; as fêmeas e os indicadores da 8.3 por
  `ReproductionService.femeasDaEstacao` e `indicadoresDasEstacoes`, o subtotal por estação, a prenhez entre as diagnosticadas com a
  cobertura e o "parcial"), 13 Mortalidade (P, Pr, Pa, S, C; `InventoryService.mortalidade`, a taxa com numerador e denominador, por
  causa), 14 Custos por animal (P, Pr, Pa, S, C; as colunas da seção 6 do 07 com o critério de cada alocação e o custeio NÃO ALOCADO do
  período), 15 Custos por pasto (P, Pr; R$/ha, R$/animal-dia, alocado × não alocado, total por posse), 16 Fluxo financeiro (P, Pr; mês a
  mês, o saldo só com o saldo inicial, o zero escrito) e 17 Patrimônio pecuário (D, Pr, Pa, S, C, G; por categoria ou por pasto, a
  cobertura, SEM_VALOR_DE_REFERENCIA e ANTERIOR_AO_MARCO_ZERO).
- **Catálogo**: os filtros E (estação de monta) e G (agrupamento, com as opções no catálogo); o total FONTE `por_grupo` (o subtotal da
  fonte, sem zero inventado); 26 motivos novos de célula vazia.
- **Regra mudada de propósito**: o "parcial" da reprodução (na tela e no relatório) vale também antes do diagnóstico, enquanto a exposta
  sem desfecho tem a janela de parto aberta — a parição de 0% antes do diagnóstico não é final (CONTRATOS, seção 40, com a nota, e 75.8).
- **Achados no caminho** (o teste escrito antes, falhando sem o conserto): o pasto cadastrado depois do fim do período aparecia nos custos
  por pasto do período (relatório 15 e tela); a estação criada depois de D mudava o relatório 12 em D; antes do diagnóstico, a parição
  vinha como final; a matriz com a cria ainda ao pé aparecia com 0 desmamados no relatório 12 (agora vazio, CRIA_AO_PE, pela regra
  única da cria ao pé em `ReproductionService`); o custo sanitário vazio do relatório 11 dizia "sem custo lançado no evento" também
  quando o custo foi rateado entre outros animais (agora "nenhum custo do evento alocado ao animal"); e, pelo teste aleatório (semente
  13750055), o grupo de pastos sem nenhum pasto com área tinha 0 ha na tela e vazio no relatório — agora vazio nos dois, pela regra do
  domínio (`Custos.listaPastos`).
- **Tela** (`Reports.html`): o filtro E com as estações do cadastro e o G com as opções do catálogo; teste de navegador do Fluxo
  financeiro, do Patrimônio pecuário, da Reprodução e da Mortalidade a 1280 e a 360 px.
- **Testes**: `tests/relatorios.10a17.test.js` (novo, 30 testes: o valor esperado à mão de cada relatório, os filtros, a consistência
  com a tela que faz a mesma conta — o fluxo também × `financeiro.conciliacao` —, a viagem no tempo com o rateio que vale na data e o período fechado, a R-14, os oráculos genéricos e
  a fonte declarada), `tests/apoio-relatorios-10a17.js` (novo, a massa), `tests/ui/relatorios.10a17.test.js` (novo, 4). Cota com
  folga zero: cada relatório, 2 leituras e 0 gravações.
- **Teste aleatório**: `ESPECIFICOS_RELATORIO` dos oito (cada um × a tela; o fluxo também × `financeiro.conciliacao`) e os grupos
  `rel3:<id>` na viagem no tempo e no b4; a área do pasto (cadastro sem vigência, 03a 4.2) e os dois campos derivados dela (`sem_area`,
  `custo_com_area`) isentos por desenho, como já eram `area_hectares` e `custo_ha` (sementes 13750104 e 13750107, achado no oráculo).
  Três sequências mínimas novas em `tests/fase4.fuzz.regressoes.test.js` (13750055, 13750049, 13750104).
  Leva final, no código e no oráculo finais: **100 sementes novas (13760000 a 13760099) × 100 passos, 6.419 comandos aceitos e 2.932
  recusados, 0 falhas**; cada relatório conferido com a tela 12.076 vezes (o histórico sanitário × ficha 2.069; o fluxo ×
  conciliação 6.038; a reprodução × `reproducao.indicadores` só 37, pela raridade da estação no período sorteado) e a viagem no tempo
  dos oito comparada em D 11.172 vezes.
- **Testes com a expectativa mudada de propósito**: `tests/relatorios.test.js` (os filtros do catálogo com E e G),
  `tests/ui/relatorios.test.js` (a lista com os 17; o relatório de teste injetado passou para o número 18) e
  `tests/financeiro.custos.test.js` (a margem por arroba vazia diz também a `causa`); em `tests/relatorios.10a17.test.js`, desta etapa,
  o texto do vazio SEM_CUSTO do relatório 11 e os desmamados da matriz com cria ao pé (vazio com CRIA_AO_PE).
- Executado nesta etapa, com o código final: `npm test` **1.255 testes, 1.255 aprovados, 0 falhas** (1.224,5 s). `npm run ui:check`:
  estática verde (página inicial montada com 389 KB de 450 KB; Reports 18 KB de 150 KB) e **296 testes de navegador, 296 aprovados,
  0 falhas** (660,9 s).

## 09/12/2026 — Fase 5, E5.5 (primeira parte): desempenho, volumetria e a medição na conta real

Detalhe em `docs/CONTRATOS.md`, seção 76. Sem commit nem push; sem mudança em `docs/fase-0/`; nenhum escopo OAuth novo; nenhuma rota
nova; nenhum número mudou.

- **Uma base grande de verdade**: `tests/apoio-volume.js` monta, pela `api()` e com semente fixa, cinco anos de uso de um rebanho de
  500 cabeças (manejo de curral, sanidade, reprodução, compras, vendas, o financeiro com rateios e o fechamento mensal): 2.255
  comandos, 879 cabeças no fim, 50 mil linhas de alocação e 28 mil de movimentação de animais. `npm run desempenho:medir` mede a CPU, as
  leituras e as gravações de 41 consultas de tela e de um comando de cada tipo, também numa outra árvore do código (o "antes").
- **Os gargalos consertados, sem mudar número** (com índices e memória dentro da execução): o repositório não joga mais fora toda a
  memória a cada linha anexada nem a cada aba lida no meio do comando; a presença em várias datas (a série do painel e do patrimônio,
  o alerta de rateio desatualizado, que refazia a presença do rebanho inteiro para cada rateio) agrupa as linhas por animal uma vez;
  a decodificação das células não refaz conta nem cópia. Na base de 5 anos, a maior consulta de tela caiu de 7,2 s para 2,9 s de CPU
  no Node (a abertura com os alertas; o `sistema.bootstrap`, de 5,7 s para 2,1 s; o painel de 60 meses, de 4,7 s para 2,8 s) e o maior
  comando, de 3,5 s para 3,0 s; leituras e gravações iguais (2 por consulta; 3 e 4 por comando). As 40 consultas, a abertura com os
  alertas e as 34 abas, depois de 14 comandos, iguais byte a byte no código de antes e no de depois.
- **Volumetria e a decisão**: projetada por cabeça-ano para 500 cabeças, só ALOCACOES_FINANCEIRAS chega ao limiar de 60 mil linhas
  em 10 anos (80% em cerca de 6,4 anos, o limiar em cerca de 8,1); EVENTO_ANIMAIS fica em 69%; as células, em 19% do limite de 10
  milhões. **Sem arquivamento nesta fase**; entra o **alerta de volumetria**: a checagem VOLUMETRIA (a 27ª da verificação de
  integridade, alerta a partir de 80% do limiar, com o ritmo da conta e os anos até o limiar; também para as células), no relatório da
  verificação, no resumo guardado e em `alertas_estado.volumetria`.
- **A medição na conta real**: `runPerformanceCheck` (a nona função pública, pelo `clasp run` da opção B; RUNBOOK, 5.4) mede a
  abertura, o painel de 60 meses, o relatório de pesagens e o patrimônio com a série de 36 meses, duas vezes cada, com o tempo, as
  leituras e as gravações, mais a volumetria; só consultas, umas 22 leituras, pausas de 5 s, `completo: false` com o cursor perto do
  limite de tempo, nenhum dado sensível no relatório (que fica na pasta Testes do Drive).
- **Cota**: 20 entradas novas, com folga zero, em `tests/cota.orcamento.test.js`.
- **Testes**: `tests/desempenho.indices.test.js` (novo, 4; escrito antes dos consertos: 3 falham no código de antes),
  `tests/volumetria.test.js` (novo, 6); no teste aleatório, `oraculoVolumetria` e `oraculoPresencaAgrupada` (conferidos por mutação).
  Leva final: **100 sementes novas (14550000 a 14550099) × 100 passos, 6.416 comandos aceitos e 2.883 recusados, 0 falhas**; a
  volumetria conferida 9.138 vezes e a presença agrupada em 78.340 datas.
- **Testes com a expectativa mudada de propósito** (CONTRATOS, 76.12): `tests/static.test.js` e `tests/harness.test.js` (a função
  pública nova), `tests/integrity.fase2.test.js` (27 checagens), `tests/integrity.test.js` (a chave `volumetria` no relatório),
  `tests/maintenance.test.js` (`volumetria` no resumo e em `alertas_estado`).
- Executado nesta etapa, com o código final: `npm test` **1.279 testes, 1.279 aprovados, 0 falhas** (1.220,0 s). `npm run ui:check`:
  estática verde (página inicial montada com 393 KB de 450 KB; Financeiro, a maior sob demanda, 89 KB de 150 KB) e **301 testes de
  navegador, 301 aprovados, 0 falhas** (640,4 s).

## 09/12/2026 — Fase 5, E5.4: os alertas consolidados

- **O que mudou**: `alerta.listar` devolve a lista única dos alertas de todos os módulos (cadastro, sanidade, reprodução, peso, pastos,
  estoque, financeiro e sistema), cada um com o tipo, o título, a gravidade (ALTA, MÉDIA, BAIXA), a data de referência, a contagem, o
  texto do módulo e a ação (a tela e o filtro que resolvem), em ordem de gravidade e data, mais a `contagem` dos pendentes (o número
  do contador do menu). Cada alerta continua calculado no seu módulo, pela conta da tela que o explica; nenhuma regra mudou
  (`AlertService` só junta, cataloga e ordena; CONTRATOS, seção 77).
- **Por quê**: cada alerta tinha nascido no seu módulo, com o texto e a ação espalhados no aparelho (o mapa de ações do Início), sem
  gravidade, sem data e sem como dizer "já vi"; o desenho-base (seção 6) pedia ainda o animal sem pesagem, o pasto acima da
  capacidade e o estoque abaixo do mínimo.
- **Alertas novos** (pelas funções de domínio que já fazem a conta da tela): `SEM_PESAGEM` (o parâmetro `alerta_sem_pesagem_dias`, que
  existia sem uso; a referência é a última pesagem depois da entrada no rebanho, ou a entrada), `PASTO_ACIMA_DA_CAPACIDADE` (a lotação
  dos cartões de `pasto.listar`, RN-027) e `ESTOQUE_ABAIXO_DO_MINIMO` (a marca da tela de produtos).
- **Não avaliado**: o que não pôde ser avaliado aparece com o motivo e a ação de informar o que falta, nunca some calado; novo: o
  sanitário sem o marco zero (antes a agenda vazia escondia o vencido), o sem pesagem e a lotação sem o marco zero ou sem a área.
- **Ciência** (`alerta.ciencia`, rota de manutenção nova): "Já vi" e "Mostrar de novo", guardados nas propriedades do script, fora da
  planilha (não muda a versão dos dados); o alerta visto volta sozinho quando muda (outros animais, outros títulos); gravidade alta não
  aceita; a guardada ilegível dá a lista inteira com o aviso.
- **Leituras**: a consulta lê cada aba uma vez; o Início pede o painel e os alertas numa ida e numa leitura só (`dashboard.obter` com
  `com_alertas`); antes eram duas consultas em paralelo. Orçamento de cota com folga zero para as duas consultas novas.
- **Tela**: a faixa Pendências do Início com o ícone da gravidade, o título, o texto e a ação do servidor (o Rebanho filtrado pelos
  animais do alerta ou pelo atalho; o link para as outras telas), "Já vi", "Já vistos (n)" com "Mostrar de novo", os "não avaliados"
  (o do saldo também, com o "Já vi"); o contador de pendências no item Início do menu lateral e da barra inferior (a contagem do
  servidor, sem conta no aparelho); o filtro "animais do alerta" no Rebanho, com "Tirar o filtro".
- **Testes**: `tests/alertas.consolidados.test.js` (novo, 14 testes, escrito antes do código e conferido falhando: por tipo, aparece,
  some quando resolvido, ciência, não avaliado, sem duplicata; a fonte única; a regra de tempo; o catálogo), `tests/ui/alertas.test.js`
  (novo, 5 testes de navegador a 1280 e 360 px), `oraculoAlertasConsolidados` no teste aleatório e as duas entradas novas em
  `tests/cota.orcamento.test.js`.
- **Teste aleatório**: 100 sementes novas (14540000 a 14540099) × 60 passos com `oraculoAlertasConsolidados`, 0 falhas no código
  final (14540079 a 14540099 rodadas de novo: na primeira passada caíram no preparo, INVENTARIO:FALHOU INTERNAL, enquanto a etapa de
  desempenho gravava `InventoryService` e `Timeline` ao mesmo tempo; na segunda, 0 falhas); a lista consolidada conferida 3.820 vezes,
  o painel com os alertas = `alerta.listar` 990 vezes (CONTRATOS, 77.12).
- **Testes com a expectativa mudada de propósito** (CONTRATOS, 77.11): `tests/maintenance.test.js` (`alertas_estado.ciencia`),
  `tests/ui/fase4.fechamento.test.js` (o "não avaliado" do saldo agora também no Início, com o "Já vi"), `tests/ui/interface.test.js`
  (o contador no item Início do menu e da barra, três expectativas) e `tests/ui/painel.test.js` (o "Atualizar" é uma ida só, uma
  falha de rede em vez de duas).
- Executado nesta etapa, com o código final: `npm test` **1.279 testes, 1.279 aprovados, 0 falhas** (1.916,6 s). `npm run ui:check`:
  estática verde (página inicial montada com 393 KB de 450 KB; Financial, o maior sob demanda, 89 KB de 150 KB) e **301 testes de
  navegador, 301 aprovados, 0 falhas** (672,9 s).

## 09/12/2026 — Fase 5, aceitação: CT-16 inteiro, indicadores sem dado, demonstração completa, exportação × tela e acessibilidade

- **O que mudou**: o teste de aceitação de nível 2 (`runAcceptanceTests`) confere agora o **conteúdo** do PDF exportado (o passo 5 do
  CT-16: o texto das páginas, lido de volta, tem o relatório de `relatorio.obter` na ordem) e ganhou o cenário **INDICADORES** (R-14: o
  painel e os relatórios com o período antes do marco zero, o animal sem preço de referência, o mês com menos pesagens que o mínimo, o
  fluxo sem o saldo inicial do caixa e o filtro que não se aplica — null com o motivo, nunca zero; nos fluxos, zero é informação). A base
  de demonstração confere no fim o painel com os 16 itens e os 9 gráficos com dados, as pendências com um alerta de cada grupo do domínio
  (rebanho, sanidade, reprodução, pesagens, pastos, financeiro), nada "não avaliado" e os 17 relatórios com linhas (CONTRATOS, 21.2 e 78).
- **Por quê**: a aceitação da Fase 5 (09, seção 8: "CT-16; indicadores `null` com motivo | XLSX e PDF | Dashboard, relatórios,
  acessibilidade | Exportação × tela nos 17 relatórios"). O CT-16 parava na orientação do PDF: o conversor do Apps Script grava as páginas
  comprimidas, e o conteúdo não se conferia.
- **`LeitorPdf`** (novo, puro): o inflate em JavaScript, os objetos soltos e os de dentro de fluxos de objetos, as páginas na ordem da
  árvore com a `/MediaBox` herdada, as fontes pelo mapa ToUnicode e o texto de cada página; o que não se lê vira dado (`sem_fonte`,
  `sem_mapa`, `problemas`), nunca some. `FileService.lerPdf` usa ele (devolve também as páginas e o texto). Achado pelo teste: o fluxo
  de objetos com o índice ilegível lia lixo; agora fica anotado como problema e o resto segue.
- **Demonstração**: o saldo do caixa no marco zero (R$ 150.000,00), a idade da gestação informada na palpação (o parto previsto nas
  pendências) e o contrato do pasto arrendado renovado no fim para 25 cabeças (o pasto acima da capacidade), sem nenhum lançamento antigo
  mudar e sem recusa; 578 comandos.
- **Acessibilidade** (cada conserto com o teste escrito antes e conferido falhando): o foco aparece também no botão do calendário do
  campo de data; o painel pronto e o relatório pronto são anunciados ao leitor de tela ("Dados de …" numa região viva; "Relatório pronto:
  N linhas." ou o vazio com o motivo); a tabela dos subtotais tem legenda; o campo corrigido perde a marca de erro.
- **Testes novos**: `tests/leitorpdf.test.js` (5: o inflate contra o zlib do Node em 400 fluxos, a árvore das páginas, os fluxos de
  objetos, as fontes Type0, o ilegível e a busca na ordem), `tests/exportacao.tela.fase5.test.js` (2: nos 17, o CSV do aparelho, o XLSX e o
  PDF — também o texto lido de volta — = `relatorio.obter`, e uma célula trocada aparece em cada um), `tests/jornada.fase5.test.js` (um ano
  pela `api()`, mês a mês, a Visão geral × as telas × os relatórios × um modelo, também depois da correção da venda e da compra
  retroativa), `tests/regras.fase5.test.js` (5: o mapa RN-105, RN-106, §12, §13 e R-14 → teste, e os testes de RN-105 e dos três critérios
  da §12), `tests/ui/fase5.exportacao.tela.test.js` (3 de navegador: a prévia dos 17 a 1280 e 360 px = `relatorio.obter`, e o PDF de
  verdade impresso pelo Chromium e lido de volta) e `tests/ui/fase5.acessibilidade.test.js` (4 de navegador: o painel e os relatórios com
  a exportação a 1280 e 360 px — rótulos, ordem do Tab e foco visível, contraste calculado do texto, dos cartões e do kit de gráficos,
  `title` e `desc` nos SVG, tabelas com `th` e `scope`, os estados anunciados).
- **Testes com a expectativa mudada de propósito** (CONTRATOS, 78.10): `tests/relatorios.exportacao.test.js` ("o leitor de PDF": a forma
  nova de `lerPdf`, a caixa de cada página em vez de cada `/MediaBox` do arquivo) e `tests/acceptance.test.js` (o cenário INDICADORES e o
  passo 5 do CT-16).
- **Fake** (`tests/harness.js`): o PDF convertido tem as páginas comprimidas numa fonte Type0 com ToUnicode, como o conversor de verdade;
  `getDataAsString('ISO-8859-1')` é o Latin-1 de verdade.
- **Teste aleatório**: 110 sementes novas (18100000 a 18100109) × 100 passos, 7.100 comandos aceitos, 3.196 recusados, 0 falhas; a
  exportação × `relatorio.obter` conferida 3.412 vezes no XLSX e 3.321 no PDF, agora com o texto lido de volta (CONTRATOS, 78.11).
- Executado nesta etapa, com o código final: `npm test` **1.292 testes, 1.292 aprovados, 0 falhas** (1.476,8 s). `npm run ui:check`:
  estática verde (página inicial montada com 394 KB de 450 KB; Relatórios 19 KB e Financeiro, o maior sob demanda, 89 KB de 150 KB) e
  **308 testes de navegador, 308 aprovados, 0 falhas** (648,1 s).

## 09/12/2026 — Fase 5, E5.5 (segunda parte): o guia do usuário

- **O que mudou**: novo `docs/GUIA_DO_USUARIO.md`, para quem usa o app no dia a dia, organizado por tarefa: primeiros passos (computador,
  celular, menu, Início), como todo registro funciona (revisar, gravar, a tela Gravado, o rascunho), a rotina do dia (nascimento, morte,
  transferência, compra, venda), o curral (pesagem coletiva, vacinação e tratamentos, reprodução e diagnóstico no tronco), a rotina do mês
  (lançamento, baixa, rateio, conciliação, fechamento), o painel e os filtros, os relatórios e a exportação (CSV, XLSX, PDF), o que fazer
  com cada alerta, corrigir e estornar (também no mês fechado), a importação, o backup e a restauração, o que quer dizer "—", "parcial",
  "estimativa", "não atribuído", "não avaliado" e "em dd/mm", as mensagens de erro (também "O Google limitou o ritmo") e celular ×
  computador. O README (em "Documentos" e depois do resumo da implantação) e o `GUIA_DE_IMPLANTACAO.md` (no topo e na seção 7) apontam
  para ele (CONTRATOS, 79).
- **Por quê**: a E5.5 do plano (10: "Revisão de desempenho, arquivamento se necessário, guia do usuário"); a primeira parte foi o
  desempenho (CONTRATOS, 76).
- **Como foi conferido**: cada nome de menu, botão, campo e mensagem saiu do código (`src/`) e foi visto na tela por um passeio
  Playwright próprio, fora do repositório, sobre a página real e o servidor real do ambiente de teste: 18 fluxos (do formulário à revisão
  e ao resultado) a 1280 e a 360 px, sem erro no console, mais as telas da base de demonstração. Um conferidor procurou os 530 negritos
  do guia no código e no texto das telas: todos achados (16 montados com um valor, conferidos pela parte fixa).
- **Dois textos de tela consertados** (no **Novo lançamento** do Financeiro, cada um com o teste escrito antes e visto falhando): o bloco
  das parcelas se chamava "Parcelas do valor dos animais" (o título da compra) e passou a "Parcelas do pagamento ou do recebimento"; o
  campo "Refere-se ao registro" mostrava a nota do estorno ("use Estornar ou Desfazer") e passou a dizer que ele não se escolhe ali e que
  o gasto de um registro vai no próprio registro. A compra, a venda e o estorno continuam como eram. Teste novo:
  `tests/ui/guia.textos.test.js` (2 de navegador, a 1280 e a 360 px). Nenhuma expectativa de teste existente mudou.
- **Pendências** (CONTRATOS, 79.5): a ajuda de alguns parâmetros mostra referências do desenho ("(PR-02)", "(§7)"), vindas do
  `Schema.js` gerado da Fase 0; a 360 px os rótulos da barra de baixo quebram no meio da palavra no navegador de teste; um endereço de
  relatório inexistente mostra os botões de exportação; o guia não foi conferido numa conta Google nem num celular de verdade.
- Executado nesta etapa, com o código final: `npm test` **1.292 testes, 1.292 aprovados, 0 falhas** (909,4 s). `npm run ui:check`:
  estática verde (página inicial montada com 394 KB de 450 KB; Financeiro, o maior sob demanda, 89 KB de 150 KB) e **310 testes de
  navegador, 310 aprovados, 0 falhas** (636,4 s; eram 308).

## 09/12/2026 — Fuzz das Fases 1 a 5, passada 1: os oráculos de consulta da Fase 5 e o centavo da passagem encerrada

- **O que mudou nos testes**: o teste aleatório (`tests/apoio-fuzz.js`) ganhou um modelo do painel escrito sobre as linhas cruas, sem o
  código do servidor (a categoria e o peso na data, quem está no rebanho e em que pasto, a composição, os fluxos com o valor de cada
  cabeça, o resultado gerencial com os filtros e o tratamento A), e três oráculos (`oraculoPainelModelo`, `oraculoRelatoriosFiltrados`,
  `oraculoAlertasModelo`) que rodam a cada 5 passos e no fim de cada semente e conferem: o painel × o modelo com datas e filtros
  sorteados (Df no passado, antes do marco zero, período que começa antes dele, cada filtro com o tratamento E, A ou N; os itens 1 a
  10, 12 a 16 e as séries G1 a G8), a fonte única (item 15 = `pasto.listar`, G5 = `peso.desempenho`; os relatórios 1, 4, 13, 14, 15, 16
  e 17 = as telas deles com os mesmos filtros), os 17 relatórios com filtros sorteados (totais = linhas, paginação, CSV, pureza,
  exportação × consulta, cota) e os alertas de carência, sanitário vencido e rateio desatualizado × o modelo. A viagem no tempo passou
  a pedir cada relatório datado também com um filtro, o painel com a propriedade e com o sexo e um pasto, e o Inventário com a
  propriedade e com a categoria (CONTRATOS, 80).
- **O que mudou no sistema** (`src/Conciliacao.js`, `repartir_`): no rateio por dias de permanência, a parte de cada passagem do animal
  que saiu e voltou é o acumulado arredondado até ela menos o até a anterior, na ordem das passagens (o acumulado de C dos T dias é |V|
  × C ÷ T em centavos, meio para cima), e a parte sem passagem (o custeio não alocado) fica com o resto — antes, o maior resto entre
  todas as partes. Cada parte muda no máximo um centavo (as duas regras dão o piso ou o teto da parte exata); o valor de cada animal no
  rateio (o maior resto entre os animais, RN-078) não muda. Nenhuma rota nem tela muda.
- **Por quê**: os oráculos da Fase 5 conferiam o sistema contra ele mesmo (a fonte única) e só sem filtro nos relatórios; o erro numa
  conta comum a duas consultas passava nas duas. E, pelo maior resto entre todas as partes, o centavo da passagem encerrada dependia de
  como os dias depois da saída se repartiam: a volta do animal no dia seguinte à venda mudava em R$ 0,01 o resultado da venda (regra de
  tempo (b)(2)).
- **Achados** (CONTRATOS, 80.6): (1) o sorteio dos oráculos enviesado pelo passo — o painel de hoje nunca era conferido (do teste;
  consertado); (2) a pureza dos relatórios filtrados pulada quando havia exportação (do teste; consertado); (3) a parte da passagem
  encerrada mudava com um fato posterior à saída (do sistema, semente 14820429, mínima de 5 comandos; consertado). O R-14 do valor em
  reais não tem caminho hoje (o RATEIO recusa deixar uma cabeça da compra ou da venda fora do lançamento principal): o oráculo fica
  como guarda.
- **Testes novos**: `tests/fase5.fuzz.regressoes.test.js` (6 testes): na base final de uma semente, os oráculos novos limpos em todos
  os sorteios e falhando com cada um de quatro erros de conta comum enxertados no servidor do teste (a categoria do filtro avaliada
  hoje, o tratamento A no fim do período, a mortalidade sem o sexo, a carência sem um animal), e a sequência mínima da semente
  14820429; `tests/fase5.fuzz.passagem.test.js` (2 testes, escritos antes do conserto e falhando sem ele): a volta no dia seguinte à
  venda, a volta corrigida e estornada, com as contas à mão. Expectativa existente mudada de propósito, só uma:
  `tests/revisao4.fase4.rateio.test.js` (o achado 3 da rodada 4: o centavo da sobra passa da parte sem passagem para a volta — R$
  133,91 e R$ 44,63 sem alocar, eram R$ 133,90 e R$ 44,64).
- Levas do teste aleatório (100 passos por semente; CONTRATOS, 80.9): 500 sementes na leva 1 (14810000 a 14810499, 0 falhas), 256 na
  leva 2 (1 falha: a 14820429, achado 3) e 150 sementes novas na leva 3, no código final (14840000 a 14840149): **0 falhas**.
  Executado nesta etapa, com o código final: `npm test` **1.300 testes, 1.300 aprovados, 0 falhas** (1.037,2 s; eram 1.292). `npm
  run ui:check`: estática verde (página inicial montada com 394 KB de 450 KB; Financeiro, o maior sob demanda, 89 KB de 150 KB) e
  **310 testes de navegador, 310 aprovados, 0 falhas** (703,2 s).

## 09/12/2026 — Fuzz das Fases 1 a 5, passada 2: os relatórios com filtros × o modelo, o G5 pelo modelo, a pesagem do dia da saída e o caixa da parcela dividida duas vezes

- **O que mudou nos testes**: o teste aleatório (`tests/apoio-fuzz.js`) ganhou o modelo das linhas cruas dos relatórios 2 (Pastos), 3
  (Movimentações: o saldo pelo replay), 5 (Nascimentos), 6 e 7 (Compras e Vendas), 8 (Pesagens), 9 (Desempenho) e 11 (Sanitário) com
  os filtros sorteados — antes, com filtro, eles só eram conferidos na forma —, o modelo do G5 (a média das pesagens individuais de
  cada mês com o sexo, o pasto, a propriedade e a categoria do dia da pesagem, também com a propriedade, que `peso.desempenho` não
  aceita) e a fonte única do caixa do item 14 (= o realizado de `financeiro.fluxoCaixa` no mesmo período e com a mesma propriedade).
  A montagem do teste ganhou, em metade das sementes novas (a partir de 14850000), a segunda propriedade com um pasto e três animais:
  antes, todas as bases finais tinham uma propriedade só, e o filtro de propriedade de todos os oráculos dava a fazenda inteira. As
  sementes fixas do `npm test` e as bases das regressões não mudam (CONTRATOS, 81).
- **O que mudou no sistema** (`src/WeightService.js`): no G5, na evolução de peso e na lista das pesagens de `peso.desempenho`, o pasto e
  a propriedade de uma pesagem com o filtro de pasto ou de propriedade são os do dia da pesagem **antes da saída** do animal (o de
  origem, 07, seção 9), como no relatório 8 — antes, o do fim do dia, e a pesagem do animal pesado e vendido no mesmo dia sumia da
  média do pasto de onde ele saiu. Nenhuma rota nova; o G5 e a tela das pesagens com o filtro de pasto mudam só nesse caso.
  E `src/Caixa.js`: numa data passada, a parcela dividida dá lugar às que nasceram dela desde o primeiro pagamento **em qualquer
  geração abaixo** (antes, só entre as filhas) ou do registro da divisão (CONTRATOS, 56.4): o pagamento com data passada de uma parcela
  que nasceu de outra dividida duas vezes (a baixa em parte de uma das que nasceram da divisão) entra no realizado do fluxo de caixa,
  dos títulos e do relatório 16 na data dele, como no painel e no resultado, e a parcela de origem deixa de aparecer vencida inteira.
- **Por quê**: o erro de um filtro na fonte de um relatório (o filtro ignorado, ou avaliado hoje em vez de na data do fato) passava na
  forma e na fonte única, porque nenhuma outra tela repete essas fontes com os mesmos filtros; e o G5 era conferido só contra a tela das
  pesagens, que usa a mesma conta. O modelo do G5 achou a pesagem do dia da venda contada num lugar no painel e em outro no relatório 8.
- **Achados** (CONTRATOS, 81.5): (1) a pesagem do dia da saída fora do pasto de origem no G5 e na tela das pesagens (do sistema;
  consertado); (2) o pagamento de uma neta (a parcela dividida, e a que nasceu dela dividida de novo) fora do fluxo de caixa de uma
  data passada, com o painel contando-o (do sistema, e a mesma lacuna no modelo do teste aleatório; consertado nos dois). E, do lado
  do teste: o filtro de propriedade que nunca separava nada (a montagem com uma propriedade só; a segunda propriedade nas sementes
  novas) e a repetição que divergia na baixa que cita parcelas (as parcelas ganharam nome no registro; o encolhimento da semente
  14860151 passou a andar).
- **Testes novos**: `tests/fase5.fuzz.g5.test.js` (2 testes, escritos antes do conserto; o primeiro falhava com [300, 2] no G5 do
  Pasto A, contra [313,3, 3]); `tests/fase5.fuzz.regressoes.test.js` (8 testes novos com o achado 1: as mutações das fontes dos
  relatórios 3, 5, 6, 8 e 9 pegas pelos modelos novos, a cobertura dos modelos na base final, o achado 1 e, numa base com a segunda
  propriedade, os oráculos limpos e as vendas, os pastos e o caixa sem o filtro de propriedade pegos); depois, mais 1 (15 ao todo): a
  sequência mínima da semente 14860151 (5 comandos, encolhida de 53). `tests/fase5.fuzz.caixa.test.js` (1 teste, escrito antes do
  conserto do caixa: falhava com [0, 0] no realizado de 16/03, contra [0, 10000]). Nenhuma expectativa existente mudou.
- **Números** (CONTRATOS, 81.7): 686 sementes × 100 passos — a leva 1 (66, parada para entrar o modelo do G5 e o caixa), a leva 2
  (as 500 sementes 14860000 a 14860499: 1 falha nas 135 primeiras, o achado 2; 0 nas 365 depois do conserto) e a leva 3, a nova, com
  o código final (120 sementes 14870000 a 14870119: **0 falhas**). `npm test`: **1.312 testes, 1.312 aprovados, 0 falhas**
  (1.708 s). `npm run ui:check`: **310 testes de navegador, 310 aprovados, 0 falhas** (753 s).

## 10/12/2026 — Fuzz das Fases 1 a 5, passada 3: o GMD, a reprodução e o patrimônio × o modelo, e o oráculo dirigido do dia do fato

- **O que mudou nos testes**: o teste aleatório (`tests/apoio-fuzz.js`) ganhou o modelo das linhas cruas do GMD (o n, os dias, o ganho
  e o GMD de cada categoria no relatório 9 e de cada pasto no relatório 10, com os filtros sorteados), da reprodução (as fêmeas da
  estação, os oito indicadores e os subtotais do relatório 12, só com os registros até D) e da valoração (o item 11 e o G9 do painel e
  os grupos do relatório 17, pelo preço das linhas cruas da tabela de preços) — antes, esses números eram conferidos só contra outra
  tela que faz a mesma conta —, e um oráculo dirigido que consulta os relatórios 8 a 13 e 17 com a categoria e o pasto **do dia do
  fato** e com os **de hoje**, nos registros de animais que mudaram depois do fato. Em 60% das sementes novas (a partir de 14890000),
  um gerador à parte faz o dado desses modelos crescer: a segunda pesagem de balança de um lote (o GMD medido), a estação de monta com
  5 a 8 fêmeas expostas e diagnosticadas, e a vacinação seguida da transferência ou da reclassificação. As sementes fixas do
  `npm test` e as bases das regressões não mudam (CONTRATOS, 82).
- **O que mudou no sistema**: nada. As levas não acharam falha.
- **Por quê**: o erro comum ao relatório e à tela que mostra o mesmo número (a mesma função de domínio dos dois lados) passava na fonte
  única; e a regra "a categoria e o lugar do dia do fato" quase nunca era posta à prova pelos filtros sorteados (o sanitário pela
  categoria de hoje não tinha sido pego por mutação em nenhuma base da passada 2).
- **Prova de que os modelos pegam** (CONTRATOS, 82.4): mutações temporárias das fontes do servidor (o GMD e a valoração pela categoria
  de hoje na conta comum, o relatório 10 sem o sexo e sem a categoria, o 12 com os registros depois de D e sem a estação, o sanitário e
  a mortalidade pela categoria de hoje, o sanitário pelo pasto de hoje), todas pegas e fixadas em `tests/fase5.fuzz.regressoes.test.js`
  (7 testes novos, 22 ao todo). Nenhuma expectativa existente mudou.
- **Números** (CONTRATOS, 82.6): 620 sementes × 100 passos — a leva 1 (as 500 sementes 14900000 a 14900499, retomada
  depois de um reinício do contêiner: **0 falhas**) e a leva 2, a nova, com o código final (120 sementes 14910000 a 14910119: **0
  falhas**). `npm test`: **1.319 testes, 1.319 aprovados, 0 falhas** (1.946 s). `npm run ui:check`: estática verde (página inicial
  montada com 394 KB de 450 KB) e **310 testes de navegador, 310 aprovados, 0 falhas** (743 s).

## 10/12/2026 — Revisão da Fase 5, rodada 1: o conserto dos 14 achados

- **A compra e a venda na propriedade do pasto dos animais** (achado 1, ALTA; CONTRATOS, 83.1): sem a propriedade escolhida, iam para a
  propriedade padrão das configurações, e o filtro "Propriedade" dava uma resposta no painel (pela propriedade do pasto) e outra nos
  relatórios 6 e 7 e no caixa (pela do lançamento). Agora a propriedade da compra é a do pasto de destino e a da venda, a do pasto de
  onde os animais saem; outra é recusada (`PROPRIEDADE_DO_PASTO`), e pastos de duas propriedades num lançamento só também
  (`PROPRIEDADES_DIFERENTES`: uma venda por propriedade). O que já estava gravado aparece na verificação de integridade (a checagem
  `PROPRIEDADE_DO_NEGOCIO`, alerta) e a correção sem a propriedade o acerta.
- **O valor estimado vazio diz o que falta** (achados 5, 6, 11 e 14; CONTRATOS, 83.2): com o preço por kg ou por arroba e nenhuma cabeça
  pesada, o painel e o Financeiro pediam para cadastrar o preço — faltava o peso. Agora dizem que falta o peso (com a cobertura), contam
  as cabeças sem preço e as sem peso no caso misto, e os cartões de peso vazios dizem "nenhuma cabeça com peso na data". O relatório 17
  diz "sem preço de referência na data" quando falta o preço (antes saía o texto da pesagem). O vocabulário do motivo do docs/fase-0 não
  mudou: a falta do peso vai como "dados insuficientes" com a explicação.
- **O arquivo é o da tela** (achados 2, 3, 7 e 8; CONTRATOS, 83.3): os subtotais do CSV, da planilha e do PDF levam a coluna "Notas" (o
  motivo do subtotal vazio e o "estimado"); o CSV montado no aparelho não mistura dois períodos quando a meia-noite passa entre as
  páginas; e a prévia mostra o motivo da célula de texto vazia.
- **O painel do dia** (achado 4; CONTRATOS, 83.4): o período padrão não fica preso no dia em que a tela abriu ("Atualizar" e a volta ao
  Início no dia seguinte mostram o dia novo).
- **Os pastos numa data e o arredondamento** (achados 9 e 10; CONTRATOS, 83.5): a lista de pastos numa data passada não mostra o pasto
  cadastrado depois dela (a mesma regra do relatório 2 e do custo por pasto); o R$/ha, o custo diário, a margem e os preços médios da
  negociação arredondam pela regra única (100.001 ÷ 4,4 = 22.728, não 22.727).
- **A medição e o guia** (achados 12 e 13; CONTRATOS, 83.6): `runPerformanceCheck` mede também a página de 1.000 linhas do relatório e a
  exportação em XLSX e PDF (os arquivos vão para a lixeira logo depois); o guia (seção 7, passo 2) descreve o que se vê ao tocar em "Ver
  relatório", não o texto que só o leitor de tela lê.
- **Testes**: `tests/revisao1.fase5.test.js` (13 testes, todos escritos antes do conserto e falhando pela causa do achado) e
  `tests/ui/revisao1.fase5.test.js` (novo, 7 testes de navegador); o teste aleatório ganhou os oráculos `PR_NEGOCIO` (a propriedade da
  compra e da venda pelas linhas cruas, o pedido com a propriedade de outro pasto, os itens 5 e 6 do painel = os relatórios 6 e 7 com a
  propriedade sorteada), que pegam o código de antes (a semente 19090005), e, na retomada, os oráculos que faltavam para os achados de
  número e de tempo (CONTRATOS, 83.7): `PASTOS_EM_D` (quais pastos aparecem em D, pelas linhas cruas, no relatório 2 e em
  `pasto.listar`), `ARREDONDAMENTO` (as divisões do relatório 15 e os preços médios do relatório 6 pela conta exata em inteiros; o
  gerador ganhou a área de 4,4 ha e o lançamento de 1.001 centavos, que caem na metade exata) e `VIRADA` (o pedido das páginas
  seguintes do CSV com os filtros resolvidos na página 1 e a consulta depois da meia-noite da virada do mês; `TelaRelatorios` expõe
  `filtrosResolvidos`). Cada um pega o conserto desfeito numa cópia (`PASTOS_EM_D` em 8 de 8 sementes, `VIRADA` em 4 de 4;
  o do arredondamento, numa prova dirigida com o mesmo oráculo, porque a metade exata com ruído não saiu nas sementes aleatórias). A
  única falha das 300 sementes novas (a 19140149) era do oráculo: o modelo do "rateio desatualizado" não refazia a base estimada da
  venda só com o peso do lote, que uma pesagem lançada depois muda (o sistema estava certo). O modelo agora a refaz, nos dois oráculos do
  rateio desatualizado, e a sequência virou regressão em `tests/fase5.fuzz.regressoes.test.js`. Expectativas mudadas de propósito (CONTRATOS, 83.8):
  `tests/relatorios.10a17.test.js` (e o cenário INDICADORES de `runAcceptanceTests`), `tests/integrity.fase2.test.js`,
  `tests/tempo.regressoes.test.js` e `tests/telas.pastos-importacao.test.js` (o pasto vazio cadastrado depois da data saiu da lista
  dela), `tests/ui/painel.test.js`, `tests/volumetria.test.js` e a base com duas propriedades de `tests/fase5.fuzz.regressoes.test.js`
  (a semente 14869000, que pelo gerador novo ficou sem venda, deu lugar à 14869033; a premissa agora é conferida).
- **Números** (CONTRATOS, 83.9): 300 sementes novas × 100 passos (19140000 a 19140299), em duas levas — a leva 1, com o gerador
  final e os oráculos novos menos o modelo da base estimada: 1 falha, do oráculo (a semente 19140149), 20.959 aceitos e 7.274
  recusados; a leva 2, as mesmas 300 com o oráculo final e o código do `npm test` final: **0 falhas**, 21.005 aceitos e 7.292
  recusados. Cobertura da leva 2: a propriedade do negócio em 16.313 lançamentos (77 recusas `PROPRIEDADE_DO_PASTO`, 6
  `PROPRIEDADES_DIFERENTES`), os itens 5 e 6 do painel = os relatórios 6 e 7 em 1.604 sorteios, as divisões do relatório 15 pela
  conta exata em 44.820 consultas e os preços médios do relatório 6 em 682, a virada do mês entre as páginas do CSV em 23.562, os
  pastos em D em 4.688 (2.145 com pasto cadastrado depois de D) e 141 bases estimadas de venda refeitas pelo modelo do rateio
  desatualizado. `npm test`: 1.333 testes, 1.333 aprovados, 0 falhas (eram 1.319). `npm run ui:check`: a estática verde (página
  inicial montada com 395 KB de 450 KB) e 317 testes de navegador, 317 aprovados, 0 falhas (eram 310). A primeira rodada do
  `ui:check`, junto com o fuzz, pegou uma espera que faltava em `tests/ui/importacao.test.js` (a seção das linhas lida antes de a
  consulta `importacao.linhas` voltar): o teste ganhou a mesma espera do servidor dos testes irmãos da importação; nenhuma
  expectativa mudou.

## 15/12/2026 — Revisão da Fase 5, rodada 2: o conserto dos 9 achados

- **O custo e a receita dos fatos na propriedade do pasto dos animais** (achados 1, ALTA, e 3; CONTRATOS, 84.1): a sanidade com custo,
  a morte e o descarte com custos ou receita, a despesa da reprodução, da castração e da ocorrência e o lançamento avulso com pasto iam
  para a propriedade padrão das configurações, e o filtro "Propriedade" dava uma resposta nos relatórios 11 e 15 (pelo pasto) e outra
  no painel, no relatório 14 e no caixa (pelo lançamento). Agora, como a compra e a venda (83.1), o lançamento fica na propriedade do
  pasto dos animais no dia do fato (o de origem na morte e no descarte; o do avulso); outra é recusada (`PROPRIEDADE_DO_PASTO`), e
  animais de duas propriedades num lançamento com custo também (`PROPRIEDADES_DIFERENTES`). Sem lançamento nada muda. A checagem
  `PROPRIEDADE_DO_NEGOCIO` da verificação acusa também esses fatos (o gravado antes e o que uma transferência lançada depois mudou de
  propriedade); a correção sem a propriedade acerta, e a correção sem mudança (a entrada do servidor) é aceita e mantém a gravada. O
  lugar do dia é uma função só (`Timeline.lugarDoFato`), a mesma do relatório 11.
- **O prazo da planilha temporária** (achado 2; 84.2): o aviso diz que a limpeza diária a leva para a lixeira em até 7 dias.
- **As telas** (achados 5 a 9; 84.3): o cartão "Peso vivo total" diz a parte estimada e as cabeças sem peso (do servidor, como a UA);
  o "Arquivo XLSX pronto" debaixo de outra prévia avisa que foi pedido antes dela e mostra os filtros dele; Anterior e Próxima usam a
  data resolvida na página 1; no Início, mudar só um dos campos De/Até leva os dois; no G4, "UA: —" diz o motivo.
- **A divisão em inteiros** (achado 4; 84.4): `Utils.dividir` divide em inteiros e o resto decide a metade; os preços médios, as
  divisões dos relatórios de custo e o custo unitário da entrada de estoque não sobem mais um quociente a menos de 5e-7 da metade
  (112.894.051 ÷ 112.500,3 = 1.003, não 1.004). A base estimada do rateio da venda ficou de fora, de propósito (pendência).
- **Testes**: `tests/revisao2.fase5.test.js` (11) e `tests/ui/revisao2.fase5.test.js` (8), vermelhos antes do conserto; o teste
  aleatório ganhou o oráculo `PR_NEGOCIO:REGISTRO`/`PR_NEGOCIO:VERIFICACAO` nos fatos, a área de 12.000,01 ha e o valor de 12.006.010
  centavos; a regressão da semente 19250080 (a correção sem mudança recusada, achada na leva 1) em
  `tests/fase5.fuzz.regressoes.test.js`. Expectativas mudadas de propósito (84.6): `tests/relatorios.10a17.test.js` e
  `tests/ui/relatorios.10a17.test.js` (o fluxo do Sítio Novo com a cerca do Pasto C), `tests/pastures.test.js` (o `sem_peso` do peso vivo total) e `tests/fase5.fuzz.regressoes.test.js`
  (a base com duas propriedades passa à semente 14869059; o remendo do pasto de hoje vai em `Timeline.lugarDoFato`).

## 15/12/2026 — Revisão da Fase 5, rodada 3: o conserto dos 13 achados

- **O início do relatório 9 na véspera** (achado 1; CONTRATOS, 85.1): "Cabeças no início" e o peso médio inicial passaram a ser os do
  fim da véspera do período (no marco zero, os do saldo inicial), como o 13 e o 3: fim − início bate com o saldo das movimentações.
- **As arrobas da margem e o rendimento padrão** (achados 2 e 3; 85.2): a margem por arroba arredonda as arrobas pela regra única
  (17,19, não 17,18), e as configurações aceitam o rendimento de carcaça padrão só com 1 casa.
- **O arquivo e o "Tentar de novo" com os filtros da prévia** (achados 4 e 12; 85.3): o CSV, o XLSX e o PDF saem da mesma data de
  posição e do mesmo período da prévia na tela, também passada a meia-noite; o "Tentar de novo" de uma página refaz o mesmo pedido.
- **A marca da base de teste nos arquivos** (achado 5; 85.4): na base de teste, o XLSX, o PDF e os CSV começam por "BASE DE TESTE
  (…): dados de teste, não os da fazenda." e o nome leva o prefixo "base-de-teste-".
- **O prazo da planilha temporária** (achado 6; 85.5): o aviso diz "na primeira limpeza diária depois que ela completa 7 dias na
  pasta".
- **A propriedade do fato** (achados 7 e 8; 85.6 e 85.7): a correção que acrescenta custo a um fato sem lançamento segue a regra da
  propriedade dos pastos; o lugar do fato respeita a ordem de registro no dia (a transferência lançada depois, no mesmo dia, não leva
  a aplicação junto); e o registro, a correção ou o estorno que leva um fato com lançamento para pastos de outra propriedade pede a
  confirmação `LUGAR_DO_FATO_MUDOU`, que diz o conserto (a correção com a propriedade em branco ou, com animais de duas propriedades,
  um registro por propriedade).
- **O custo unitário gravado pela regra antiga** (achado 9; 85.8): a verificação aceita o custo unitário da entrada de insumo gravado
  pela regra de antes do 84.4.
- **Os filtros na tela** (achados 10, 11 e 13; 85.9): o filtro Animal traz também quem saiu do rebanho, com a situação; os pastos de
  mesmo nome levam a propriedade na lista e no texto do filtro; a primeira opção diz o vazio de cada filtro (Todas, Todos, Machos e
  fêmeas).
- **Testes**: `tests/revisao3.fase5.test.js` (11) e `tests/ui/revisao3.fase5.test.js` (6), vermelhos antes do conserto; o teste
  aleatório ganhou os geradores `mesmoDia`, `transferenciaDesfeita` e `custoAcrescido` (num sorteio à parte, a partir da semente
  19350000) e o oráculo `PR_NEGOCIO:LUGAR_SEM_AVISO`; as regressões das sementes 19349980 e 19350166 em
  `tests/fase5.fuzz.regressoes.test.js`. Expectativas mudadas de propósito (85.10): `tests/revisao2.fase5.test.js`,
  `tests/ui/relatorios.test.js`, `tests/api.test.js` e `tests/acceptance.test.js` (com o CT-16 do `TestRunner`).
- **Verificado em Node**: `npm test` com 1.358 testes, 1.358 aprovados, 0 falhas (eram 1.345). `npm run ui:check`: a estática verde
  (página inicial montada com 395 KB de 450 KB) e 331 testes de navegador, 331 aprovados, 0 falhas (eram 325). O teste aleatório: as
  300 sementes 19350000 a 19350299 com 100 passos, 0 falhas na leva final (21.194 comandos aceitos e 7.087 recusados), depois de duas
  levas paradas pela semente 19350166 (85.12).

## 16/12/2026 — Revisão da Fase 5, rodada 4: o conserto dos 6 achados

- **O início no marco zero** (achado 1; CONTRATOS, 86.1): com o período começando no marco zero, o relatório 9 conta o início pelo
  saldo inicial no lugar da entrada (`InventoryService.rebanhoInicial`), a mesma fonte do 13: quem morre, é vendido ou muda de pasto
  no próprio marco zero estava no início.
- **A restauração não se repete** (achado 2; 86.2): a janela de restauração manda um `pedido_id`; a nova tentativa pela QUOTA (ou o
  toque de novo na mesma janela) termina a restauração já feita, sem outra cópia do backup e com o banco anterior certo.
- **As classes do PDF da base de teste** (achado 3; 86.3): a marca não desloca mais as classes dos filtros, do "Dados de" e dos avisos.
- **Desfazer a importação pede o aviso do lugar do fato** (achado 4; 86.4): desfazer a importação de transferências que leva um fato
  com lançamento para outra propriedade pede `LUGAR_DO_FATO_MUDOU`, como o estorno.
- **O pasto homônimo com a propriedade** (achados 5 e 6; 86.5): o rótulo único (`PastureService.rotulo`) no G4, no item 15 e no
  resumo do filtro do painel, nos relatórios 1, 3, 4, 13, 14, 15 e 17, no Financeiro e nas listas de filtro; o relatório 10 fica com
  o nome (tem a coluna Propriedade).
- **Testes**: `tests/revisao4.fase5.test.js` (11) e `tests/ui/revisao4.fase5.test.js` (4), vermelhos antes do conserto (salvo os 3
  controles); o teste aleatório ganhou os geradores `fatoNoMarcoZero`, `desfazerTransferencia` e `pastoHomonimo` (num sorteio à parte,
  a partir da semente 19450000), os oráculos do início no marco zero (`UMA_FONTE_INICIO`) e do rótulo do pasto (`ROTULO_PASTO`) e o
  `LUGAR_SEM_AVISO` no desfazer da importação. A falha da semente 19450089 na leva 1 era do próprio teste aleatório (a marca da
  correção sem mudança ficava no comando trocado pelo gerador da rodada 3) e ganhou regressão em `tests/fase5.fuzz.regressoes.test.js`.
  Expectativa mudada de propósito (86.6): `tests/fase5.fuzz.regressoes.test.js` (o remendo da mortalidade agora é pego primeiro por
  `UMA_FONTE_INICIO`).
- **Verificado em Node**: `npm test` com 1.370 testes, 1.370 aprovados, 0 falhas (eram 1.358). `npm run ui:check`: a estática verde
  (página inicial montada com 395 KB de 450 KB) e 335 testes de navegador, 335 aprovados, 0 falhas (eram 331). O teste aleatório: as
  300 sementes 19450000 a 19450299 com 100 passos, 0 falhas na leva final (21.768 comandos aceitos e 6.689 recusados), depois de uma
  leva parada pela semente 19450089 (86.8).

## 16/12/2026 — Fase 5, DOCUMENTAÇÃO DE ENTREGA (E5.1 a E5.5, a convergência da revisão e o relatório da fase)

Só documentos: `docs/RELATORIO_FASE5.md` (novo), este `CHANGELOG`, o `README.md` e o `docs/GUIA_DO_USUARIO.md`. Nenhuma mudança de
código, de teste nem de `docs/fase-0/`; esta etapa não rodou commit nem push (o `ec537db`, "WIP", é um salvamento automático da
sessão principal feito durante ela, só com documentos).

- **`docs/RELATORIO_FASE5.md`**, no formato do relatório da Fase 4: as entregas E5.1 a E5.5 com a aceitação e o guia; os testes
  desta etapa, contados por arquivo; o teste aleatório de cada etapa, passada e rodada, com as levas finais (2.436 sementes, 0
  falhas) e o que as levas acharam (8 defeitos do sistema e 9 do próprio teste ou oráculo, todos consertados); o desempenho medido
  no Node e os tamanhos das telas; o que só o dono pode executar; as decisões; a **convergência da revisão** (quatro rodadas: 14, 9,
  13 e 6 achados confirmados, com 1, 2, 1 e 0 altos; 42 corrigidos, nenhum refutado nem adiado; a verificação independente não
  refutou nem rebaixou nenhum nas rodadas 2 a 4) e o veredito; os riscos aceitos e as pendências.
- **O veredito**: a convergência terminou (a rodada 4 sem achado ALTO confirmado, sem rebaixamento). A fase não fecha: falta implantar
  esta versão na conta do dono (o `VERSAO.txt` aponta a Fase 4), o CT-16 no Drive real, a medição com `runPerformanceCheck` e o
  painel e os relatórios no celular. Os 6 consertos da rodada 4 não passaram por outra revisão.
- **Riscos e pendências registrados no relatório**: a página inicial com 404.476 bytes, a 4 bytes da meta de 395 KB de
  `tests/telas.sobdemanda.test.js` (56.324 bytes abaixo do orçamento de 450 KB); o arredondamento da metade exata só coberto por
  teste dirigido (CONTRATOS 83.10); as decisões do dono e as pendências de CONTRATOS 76.13, 80.8, 82.8 e 84.8 a 86.9.
- **As sementes fixas do teste aleatório** (`tests/fase2.fuzz.test.js`, 46 × 60 passos) deram 1.763 aceitos e 780 recusados, 0
  falhas. O último registro dessa linha era da etapa BASE (CONTRATOS 71.13: 1.773 e 782, os mesmos da Fase 4). A diferença vem das
  mudanças da fase no gerador do teste aleatório e nas regras do servidor (por exemplo, a propriedade da compra e da venda, 83.7); esta
  etapa não isolou qual.
- **`docs/GUIA_DO_USUARIO.md`**: as seções 3.3 e 10 dizem que desfazer uma importação de transferências pede a confirmação do lugar do
  fato (**Confira antes de desfazer**, com **Vi e confirmo**), como o estorno (rodada 4, achado 4). As outras mudanças de tela das
  rodadas 2 a 4 já estavam no guia.
- **`README.md`**: o estado de 16/12/2026 (as cinco fases no código; a Fase 5 não implantada), o que a Fase 5 acrescenta, a estrutura
  (40 `.js`, 15 `.html`) e a última execução.
- Executado nesta etapa (16/12/2026), com o código do commit `1e88e87`: `npm test` **1.370 testes, 1.370 aprovados, 0 falhas**
  (890,7 s, sozinho). `npm run ui:check`: estática verde (página inicial montada com 395 KB de 450 KB; sob demanda, Financial 89 KB,
  Reproduction 67 KB, Weights 64 KB, Import 48 KB, Settings 41 KB, Events 31 KB, Health 24 KB e Reports 21 KB, de 150 KB cada) e
  **335 testes de navegador, 335 aprovados, 0 falhas** (629,1 s, sozinho, depois do `npm test`).

## 16/12/2026 — Pendências pós-entrega da Fase 5: backups e pastas por projeto (CONTRATOS 87.h a 87.j)

- **Por quê**: a cópia de demonstração de 09/12 é um segundo projeto do Apps Script na mesma conta. No primeiro `setup`, ela adotou
  pelo nome as pastas do sistema principal
  (`docs/implantacao/resultados/2026-12-09_copia-demonstracao-visitante.md`).
- **`FileService.garantirPastas`** (87.h): a raiz é achada nesta ordem: pelo ID guardado nas propriedades do próprio projeto, depois
  pela marca `erp_projeto` (o ID do script) nas `appProperties`, e pelo nome só quando não há nada guardado. Nunca adota uma raiz
  marcada por outro projeto. A raiz achada é marcada na primeira vez.
- **`Maintenance.listarBackups`** (87.i): o backup novo leva `erp_projeto`. Sem `todos`, a lista (e a retenção, que usa a lista) deixa
  de fora:
  - o backup de outro projeto;
  - o backup sem marca de um banco que este projeto nunca serviu.
- **`Maintenance.restaurar`** (87.j; também pela rota `sistema.restaurarBackup`): só aceita um backup que esteja na pasta Backups do
  próprio sistema e não esteja marcado por outro projeto. Outro arquivo é recusado com `VALIDATION` `BACKUP_DE_OUTRO_SISTEMA`.
- **Harness**: `createGas({scriptId})` e `gas.projetos.trocar(id)` simulam dois projetos com o mesmo Drive e propriedades e gatilhos
  separados. **Testes novos**: `tests/pendencias.fase5.backups.test.js` (5), conferidos falhando no código de antes.
- Verificado em Node: os 5 testes novos e os 28 arquivos de teste que tocam arquivos, backups, restauração e configuração (304
  testes, 0 falhas). O `npm test` completo fica com a última etapa da leva. A verificar na conta do dono: a marca na raiz do principal
  na primeira execução da versão nova (implantar primeiro no principal, 87.h).

## 16/12/2026 — Pendências pós-entrega da Fase 5: alertas e manutenção (CONTRATOS 87.a e 87.m)

- **Por quê**: o alerta de volumetria da E5.5 ficava só no relatório da verificação de integridade. Ele não chegava à lista de
  alertas. E os registros dos pedidos de restauração da rodada 4 (86.2) nunca eram limpos (86.9).
- **`AlertService`** (87.a): o tipo `VOLUMETRIA` ("Planilha perto do limite", SISTEMA, MEDIA) entra em `alerta.listar`. O texto é o
  da checagem VOLUMETRIA, montado pela mesma função (`AuditService.avisosVolumetria`, nova), com o limiar e o aviso de 80% só em
  `AuditService.volumetria`. O resumo guardado da verificação e o `alertas_estado.volumetria` levam o limiar, as células e o ritmo
  das abas perto. O resumo antigo, sem a medição, deixa a volumetria **não avaliada**, nunca "nada perto".
- **`Maintenance`** (87.m): a restauração concluída (a auditoria gravada) marca `concluida_em` no registro do pedido. A rotina diária
  ganhou a etapa `restauracoes`, que remove os registros concluídos há mais de 7 dias (o prazo das exportações). O registro sem
  conclusão, que pode ser o único rastro de uma restauração sem auditoria, e o registro ilegível ficam.
- **Testes novos**: `tests/pendencias.fase5.alertas.test.js` (5), conferidos falhando no código de antes. Expectativa mudada de
  propósito, mais estrita: `tests/volumetria.test.js` e `tests/maintenance.test.js` (os campos novos do resumo e do estado).
- Verificado em Node: os 5 testes novos e os arquivos afetados (volumetria, manutenção, integridade, alertas consolidados, revisão 4,
  api, inventário). O `npm test` completo fica com a última etapa da leva.

## 16/12/2026 — Pendências pós-entrega da Fase 5: números e testes aleatórios (CONTRATOS 87.k e 87.l)

- **Por quê**: a soma do valor em reais dos fluxos ainda lia a cabeça sem valor como zero (80.8, R-14), e o teste aleatório não
  dizia quais indicadores da reprodução conferia com número (82.8).
- **`InventoryService.somarFluxos_`** (87.k): na compra e na venda, a cabeça sem valor no lançamento principal fica de fora da soma,
  com `sem_valor` e `motivo_valor`. Nenhuma com valor: `null` com SEM_VALOR_NO_EVENTO. A alocação com a célula do valor vazia também
  conta como sem valor (`valoresDoPrincipal_`). **Painel** (`DashboardService`, `Dashboard.html`): os itens 5 e 6 levam
  `reais.cobertura` quando falta valor, e o G7 leva a contagem e o motivo por mês. A tela diz quantas cabeças ficaram fora do valor e
  por quê, ou mostra o "—" com o motivo, nunca R$ 0,00. Sem efeito na base que os comandos produzem: só a planilha mexida à mão chega
  a esse caso.
- **Teste aleatório** (87.l): o contador de cada um dos 8 indicadores da reprodução (com número e vazio) fica em
  `stats.indicadoresReproducao` de cada semente. A busca em 41 sementes da passada 3 mostrou que a perda gestacional, a mortalidade até
  a desmama e o IEP nunca saem com número. Fica registrado como pendência do gerador.
- **Testes novos**: `tests/pendencias.fase5.numeros.test.js` (5; o "(l)" roda as sementes fixas 14910090 e 14910034, cerca de 2 min)
  e `tests/ui/pendencias.fase5.numeros.test.js` (1). Os de comportamento (painel e tela) foram conferidos falhando no código de
  antes. Expectativa mudada de propósito: o modelo `somarFluxosModelo` do teste aleatório (nenhuma cabeça com valor → null).
- Verificado em Node: os 6 testes novos; `dashboard`, `lotacao`, `inventory`, `revisao1.financeiro`, `financeiro.rateio`,
  `cliente.naocalcula`, `static` e `graficos` (84 testes); `fase5.fuzz.regressoes`, `jornada.fase5`, `compra`, `regras.fase5`, `api` e
  `acceptance` (67 testes); `fase2.fuzz` (46 sementes × 60 passos, 0 falhas); `tests/ui/painel.test.js` (4) e a parte estática do
  `ui:check`. O `npm test` e o `ui:check` completos ficam com a última etapa da leva.

## 16/12/2026 — Pendências pós-entrega da Fase 5: o 07 com as regras que o código já segue (CONTRATOS 87.b e 87.b2)

- **Por quê**: o 07 não dizia a parte de cada passagem no rateio por dias (80.8) nem o lugar da aplicação sanitária e o da pesagem
  (81.6, 84.8). Ficou para a primeira entrega que alterasse o `docs/fase-0`.
- **`docs/fase-0/07-financeiro-e-indicadores.md`**, seção 3.3 (87.b): o acumulado na ordem das passagens (`Conciliacao.repartir_`),
  com o exemplo de `tests/fase5.fuzz.passagem.test.js`. Seção 9 (87.b2): a aplicação pelo lugar do fato na ordem do dia
  (`Timeline.lugarDoFato`: relatório 11 e propriedade do lançamento), a pesagem pelo pasto antes da saída do dia
  (`Timeline.pastoAntesDaSaida`: relatório 8, G5 e desempenho), e o tratamento A do painel pela regra da pesagem.
- **Decisão do dono** (87.b2): com a transferência do mesmo dia registrada depois da aplicação, o relatório 11 põe o custo no pasto
  de origem, e o painel com o filtro Pasto põe no de destino. As duas leituras estão em CONTRATOS 87.b2. Nada foi escolhido.
- Sem mudança de código nem de teste por 87.b e 87.b2.
- **O `npm test` completo da leva** (87.n): 1.383 de 1.385. As duas falhas eram orçamentos com folga zero que os grupos anteriores
  não rodaram. O `setup` faz 1 leitura do Drive a mais (a busca da raiz pela marca do projeto, 87.h), e o orçamento passa a 8. A
  nota da cabeça sem valor (87.k) passou a página inicial da meta de 395 KB. O código dela foi enxugado em `Dashboard.html`
  (`cabecas`; 105 bytes a menos, a mesma tela), e a meta passa a 396 KB. As duas são expectativas mudadas de propósito, registradas
  em CONTRATOS 87.n.
- Verificado, cada suíte sozinha: `npm run ui:check` 336/336 (página inicial com 396 KB de 450 KB); `npm test` 1.385/1.385.

## 16/12/2026 — Pendências pós-entrega da Fase 5: os achados da revisão da leva (CONTRATOS 87.o a 87.r)

- **Restauração** (87.o): a nova tentativa do mesmo pedido confere o banco em uso. Se a troca do banco não foi gravada (o
  PropertiesService falhou ou a execução morreu entre o registro do pedido e a troca), ela é refeita, sem outra cópia e com a versão
  de dados acima da servida. Antes, a resposta dizia "restaurado", o banco em uso continuava o original e a auditoria ia para a
  cópia. A janela velha reenviada depois de outra restauração é recusada (`PEDIDO_REPETIDO`) em vez de responder "restaurado".
- **Restaurar pela regra da lista** (87.r): o backup sem marca de projeto só é restaurado se o banco dele foi servido por este
  projeto, a mesma regra de `listarBackups` (87.i). A cópia que adotou a raiz sem marca do principal (o resíduo de 87.h) não restaura
  mais os backups de PRODUCAO dele. O resto do resíduo (o principal que roda depois perde a lista dos backups antigos) não tem
  conserto no código, porque nada na raiz sem marca diz de quem ela é. CONTRATOS 87.r o descreve por inteiro, com a ordem de
  implantação (primeiro o principal) e o que o dono faz se acontecer (mover os backups para a pasta Backups nova).
- **Volumetria** (87.q, R-14): sem o limiar de arquivamento e com as células perto do limite, o alerta das células diz no texto que
  as abas não foram comparadas. Antes, isso só aparecia com as células OK.
- **RELATORIO_FASE5** (87.p): o parágrafo dos indicadores da reprodução lista pelo nome os 5 que o teste exige com número. O texto
  anterior ("os 5 primeiros") incluía, pela tabela, a perda gestacional.
- **Testes novos**: `tests/pendencias.fase5.posentrega.test.js` (6). Cinco foram conferidos falhando no código de antes, cada um pela
  causa. O sexto é o controle da QUOTA de 86.2 e já passava.
- Verificado, cada suíte sozinha: `npm test` 1.391/1.391, 0 falhas (18 min 43 s); `npm run ui:check` 336/336 (10 min 49 s; página
  inicial com 396 KB de 450 KB).

## 16/12/2026 — Acesso de visitante somente leitura (CONTRATOS 88)

O pedido está em `docs/DECISOES_DO_DONO.md`. O desenho e os desvios estão em CONTRATOS 88.1 a 88.12.

**Como funciona**

- É um projeto separado do Apps Script, ligado só pela propriedade `MODO = VISITANTE`.
- Ele usa o mesmo código de `src/` e um manifesto variante:
  - `USER_ACCESSING`, `ANYONE` e `executionApi` `MYSELF`;
  - só os escopos `spreadsheets.readonly` e `userinfo.email`;
  - só o Sheets v4.
- O manifesto é gerado por `scripts/manifesto-visitante.js` e enviado por `npm run gas:push:visitante -- <ID>`. O envio monta a
  pasta fora do repositório e recusa o ID do principal.
- O visitante lê só a DEMO do principal, compartilhada com ele como Leitor.

**Sem a propriedade, nada muda**

- `src/appsscript.json` continua `MYSELF` / `USER_DEPLOYING`.
- `scripts/push-gas.js` não mudou.
- `tests/visitante.test.js` prova que a guarda, as rotas, o bootstrap, a página e as funções do editor são as de hoje.

**No modo visitante**

- **Acesso.** Entra só quem está em `VISITANTES` (sem diferença de maiúsculas, sem espaços) ou em `OWNER_EMAIL`. São negados:
  - o e-mail vazio, mesmo com `ALLOW_EMPTY_ACTIVE_USER`;
  - o efetivo diferente do ativo;
  - o gatilho.
- **Rotas.**
  - Uma lista branca explícita de 28 consultas, conferida antes de abrir a planilha.
  - O ambiente é sempre a DEMO.
  - `SPREADSHEET_ID` ou `TEST_SPREADSHEET_ID` postas → `CONFIG`.
- **Nenhuma gravação no caminho de leitura:**
  - sem lock e sem recuperação;
  - a operação em aberto → `LOCKED`;
  - ERROS_LOG só no log;
  - sem Drive e sem gatilhos;
  - a primitiva sempre `SHEETS_TYPED`;
  - sem o atalho do bootstrap;
  - sem os alertas de SISTEMA.
- **Funções do editor e gatilhos** → `DENIED`.
- **A tela:**
  - a faixa "Visitante — somente leitura (base de demonstração)";
  - o menu sem Configurações, Importação e Registrar;
  - os controles de gravação escondidos (`data-grava` e uma regra de CSS);
  - os anexos sem o arquivo;
  - os rascunhos desligados;
  - o `Cliente` recusa no aparelho a rota fora da lista.

**Outras mudanças**

- `tests/harness.js` ganhou `gas.leitor`, a conta só leitura do fake. Ligada, ela recusa com o 403 do Google e conta cada tentativa
  de gravar.
- Guia novo: `docs/implantacao/GUIA_VISITANTE.md`. Traz a criação do projeto, o envio, as propriedades, o compartilhamento, as
  conferências, o desligamento da cópia de 09/12 e os três pontos não provados.
- A meta da página inicial passou de 396 KB para 398 KB, de propósito (CONTRATOS 88.11, item 6). O orçamento de 450 KB não muda.

**Testes novos**

- `tests/visitante.test.js`: 16 testes.
- `tests/ui/visitante.test.js`: 2 testes.

Os testes do modo visitante falharam no código de antes, cada um pela causa.

**Verificado**

- Em Node: as suítes afetadas, 17 arquivos com 232/232 (inclusive `unitofwork.adversarial`, `static`, `api`, `telas.sobdemanda`) e
  `graficos`, `regras.fase1` e `volumetria` com 25/25.
- `npm run ui:check`: 338/338 em 10 min 51 s. A página inicial montada tem 397 KB de 450 KB.
- O `npm test` completo fica para a sessão principal.
- A verificar na conta do dono: os três pontos de 88.4 (guia, seção 10).

## 16/12/2026 — Visitante: revisão da implementação (CONTRATOS 88.13)

Seis achados, cada um com teste escrito antes que falhou pela causa (`tests/visitante.test.js`, seção 9: 9 testes novos).

- **Sem `MODO`, o projeto do visitante aceitava qualquer conta como dono.** `Api.assertOwner`: `VISITANTES` posta sem
  `MODO = VISITANTE` → `DENIED` "Configuração incompleta" para todos (página, `api`, funções do editor). Sem `VISITANTES` e sem
  `MODO`, a guarda é a de hoje. `DEMO_SPREADSHEET_ID` não serve de marca (o principal também a tem).
- **O `gas:push:visitante` apagava a pasta antes de perguntar.** Agora valida sem escrever (`planejarPasta`), recusa pasta que já
  existe e não foi montada por ele para este projeto, pergunta e só então monta. A primeira implantação só com `--publicar`, depois
  de o dono pôr as propriedades.
- **Guia** (`docs/implantacao/GUIA_VISITANTE.md`): ordem envio → propriedades → `--publicar`; `OWNER_EMAIL` sempre; janela anônima
  (várias contas Google no navegador); o passo 5 com o sintoma real da publicação "como eu" com Gmail; o passo 6 com a conferência
  por outra conta; seção 11 nova, solução de problemas.
- **Erro de abrir a DEMO no visitante**: mensagens próprias (escopo, não compartilhada ou apagada, sem resposta), com a "Resposta do
  Google" na tela. No principal, nada muda. A conta negada vai para o log de execuções (`console.warn`), não para a página.
- **CSS**: a regra que esconde os controles de gravação sem `:is()` (navegador antigo).
- **Mudanças deliberadas de teste** (CONTRATOS 88.13, itens 1 e 2): o teste 1 confere a recusa de `VISITANTES` sem `MODO` e, depois
  de apagá-la, as asserções de antes; o teste 14 monta a pasta antes de pôr o arquivo velho. Nada afrouxado.
- `src/appsscript.json` e `scripts/push-gas.js` não mudaram.
- Verificado, uma suíte depois da outra: `npm test` 1.416/1.416, 0 falhas (19 min 4 s); `npm run ui:check` 338/338 (11 min 8 s;
  página inicial com 397 KB de 450 KB).

## 17/12/2026 — Visitante: o primeiro acesso real (CONTRATOS 88.14)

**O fato.** No primeiro uso, o visitante passou pela guarda e viu "…não está compartilhada com você (como Leitor)…", com a resposta
do Google "Você não tem permissão para chamar sheets.spreadsheets.get. Permissões necessárias: …/auth/spreadsheets.readonly". É a
mensagem do Apps Script de escopo não concedido na execução, não a de planilha não compartilhada. A causa provável é o
consentimento granular: a caixa "Ver todas as suas planilhas do Google Planilhas" ficou desmarcada. O manifesto do visitante tem o
escopo.

**O que mudou:**

- **`Api.configVisitante_`**: a mensagem do Apps Script (português e inglês) e o nome de um escopo do Google contam como escopo não
  concedido, antes do teste de planilha sumida. A mensagem nova diz ao visitante o que ele faz: "Falta autorizar a leitura das
  planilhas. Abra myaccount.google.com/connections, remova o acesso do "ERP Pecuário — visitante" e abra o link de novo; na tela de
  permissões do Google, marque "Ver todas as suas planilhas do Google Planilhas" (ou "Selecionar tudo"). Se continuar, avise o
  dono." A "(Resposta do Google: …)" continua no fim. As outras três mensagens e as do principal não mudaram.
- **A página "Falta uma permissão"** (`Api.paginaVisitante_`, `autorizacaoPendente_`, `paginaPermissao_`): no modo visitante, antes
  de servir o app, o doGet consulta `ScriptApp.getAuthorizationInfo(FULL)`. Com `REQUIRED`, mostra o botão para a autorização do
  Google (`target="_top"`), a caixa a marcar e o caminho de myaccount. Consulta com falha ou ausente → o app, como antes. Sem
  `requireAllScopes` e sem escopo novo no manifesto. Fora do modo visitante, a consulta não roda.
- **`tests/harness.js`**: `ScriptApp.getAuthorizationInfo` e `ScriptApp.AuthorizationStatus`, configuráveis por
  `gas.autorizacao.definir({status, url, lanca})` (`NOT_REQUIRED` por padrão), com `gas.autorizacao.chamadas()`.
- **Guia** (`docs/implantacao/GUIA_VISITANTE.md`): passo 7 com a caixa a marcar (e o passo 6 para o dono); seção 10, o ponto 1
  visto na prática (o escopo só leitura basta; o problema foi a caixa); seção 11, a linha desta mensagem com o conserto.
- **Registro** em `docs/implantacao/resultados/2026-12-16_projeto-visitante.md` ("17/12: primeiro acesso do visitante").

**Testes novos**, escritos antes do código: `tests/visitante.test.js`, seção 10 (5 testes), e `tests/harness.test.js` (1 teste).
Quatro dos cinco do visitante e o do harness falharam pela causa no código de antes. O do principal ("getAuthorizationInfo nunca é
chamado") é de invariância e passa antes e depois, de propósito. Nenhum teste existente mudou.

**Verificado**

- Em Node: `visitante`, `static`, `api`, `telas.sobdemanda`, `cota.orcamento`, `harness`, `cota`, `correcao.contrato` e
  `revisao4.interface`, 126/126.
- `tests/ui/visitante.test.js`: 2/2. `npm run ui:check -- --so-estatica`: a página inicial com 397 KB de 450 KB.
- O `npm test` e o `npm run ui:check` completos ficam para a sessão principal.
- `src/appsscript.json` e `scripts/push-gas.js` não mudaram.
- A verificar na conta do dono (CONTRATOS 88.14): que `getAuthorizationInfo` responde `REQUIRED` com a caixa desmarcada; que o
  botão leva à tela de permissões; e que a base abre depois de o visitante marcar a caixa.

## 17/12/2026 — Visitante: a revisão do conserto do primeiro acesso (CONTRATOS 88.15)

Dois achados da revisão do conserto de 88.14, cada um com teste escrito antes, que falhou pela causa no código de 88.14.

- **A página "Falta uma permissão" não tinha saída** quando o Google continua dizendo que falta autorizar (um `REQUIRED` falso com
  tudo marcado, uma conta Workspace com o escopo de Planilhas bloqueado, a caixa desmarcada de novo). Agora a página diz "Se a página
  continuar aparecendo depois de marcar a caixa, avise o dono.", e o dono tem a saída sem mudar o código: a propriedade
  `CONSULTA_AUTORIZACAO = DESLIGADA` no projeto do visitante (`Api.consultaDesligada_`). O aviso do log de execuções que acompanha a
  página diz isso ao dono. Outro valor não desliga e vai para o log. No principal, a propriedade não tem efeito.
- **"Specified permissions are not sufficient"** (o manifesto sem o escopo, erro do dono) ia para a mensagem que manda o visitante
  refazer a autorização. Agora vai para a do manifesto ("A publicação do visitante não tem a permissão de leitura que o Google
  pediu. Avise o dono"). As listas de redações (`ESCOPO_DO_MANIFESTO`, nova, e `ESCOPO_NAO_CONCEDIDO`) são testadas no texto sem
  acentos (`Utils.normalizarTexto`). As outras classificações não mudaram. Que essa redação seja só do manifesto vem do conhecimento
  do Apps Script, não da conta real.
- **O caminho por myaccount** (na mensagem, na página e no guia) diz agora "numa aba anônima, com a conta convidada … abra o link de
  novo na mesma aba": no celular com várias contas, numa aba normal aparece a conta padrão, onde o app não está.
- **Guia**: passo 3, a propriedade opcional; seção 11, a linha da página que continua e a linha da mensagem do manifesto com as duas
  redações. **Registro**: a saída anotada em `docs/implantacao/resultados/2026-12-16_projeto-visitante.md`.

**Testes novos**, escritos antes do código: `tests/visitante.test.js`, seção 11 (4 testes). Os quatro falharam pela causa no código
de 88.14. Nenhum teste existente mudou.

**Verificado**, uma suíte depois da outra:

- `npm test` 1.426/1.426, 0 falhas (17 min 15 s). Inclui os 6 testes de 88.14 e os 4 de 88.15;
- `npm run ui:check` 338/338 (9 min 50 s; página inicial com 397 KB de 450 KB);
- `src/appsscript.json` e `scripts/push-gas.js` não mudaram. Sem escopo novo no manifesto do visitante.
