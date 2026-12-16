# Relatório da Fase 5 — Inteligência gerencial

Data: 16/12/2026 (a entrega, depois da convergência da revisão; as etapas da fase rodaram de 09 a 16/12/2026). Versão do app: 0.1.0.
Plano: `docs/fase-0/10-plano-de-implementacao.md`, seção 4 (entregas E5.1 a E5.5) e seção 8 (checklist). Relatório da fase anterior:
`docs/RELATORIO_FASE4.md`.

## Em resumo

- **O código da Fase 5 está completo no repositório** (`erp-pecuario/src/`: 40 arquivos `.js`, 15 `.html` e o manifesto; entraram
  `ReportCatalog`, `ReportService`, `ReportSources`, `ReportSources2`, `ReportExport`, `LeitorPdf`, `DashboardService`, `AlertService` e
  a tela `Reports`) e passou em todos os testes que rodam aqui, inclusive os das Fases 1 a 4: **`npm test` com 1.370 testes,
  1.370 aprovados, 0 falhas** e **`npm run ui:check` com 335 testes de navegador, 335 aprovados,
  0 falhas** (execução de 16/12/2026, nesta etapa, sobre o código do commit `1e88e87`; nesta etapa só mudaram documentos). No
  fim da Fase 4 eram 1.155 e 276.
- **O painel do Início** tem os 16 itens, as 9 séries e os 6 filtros do 07, seção 9 (De, Até, Propriedade, Pasto, Sexo e
  Categoria), numa ida ao servidor com 2 leituras da Sheets API. **Os 17 relatórios** saem de um catálogo declarativo, com filtros,
  totais, subtotais e paginação, e cada número vem da mesma função que a tela correspondente usa. **A exportação** sai em CSV, montado
  no aparelho, e em XLSX e PDF, gerados no Drive. O que a tela mostra é o que o arquivo traz, conferido célula a célula nos 17
  relatórios, e o PDF é lido de volta pelo `LeitorPdf`. **Os alertas** ficam numa lista consolidada por grupo, com a ciência. **A E5.5**
  mediu o desempenho numa base sintética de 5 anos e consertou três gargalos; a volumetria projetada não pede arquivamento nesta fase, e
  no lugar dele entrou o alerta de volumetria. A mesma entrega trouxe o guia do usuário (`docs/GUIA_DO_USUARIO.md`).
- **Indicador sem dado é vazio com o motivo (R-14)**: o painel, os relatórios e os arquivos levam `null` com o motivo (antes do marco
  zero, sem preço, abaixo do mínimo de pesagens, sem o saldo inicial, filtro que não se aplica), e o cenário INDICADORES do
  `runAcceptanceTests` confere os cinco casos. Nos fluxos, zero é zero de verdade.
- **Regras de tempo e de lugar**: cada número numa data usa a categoria e o lugar do dia do fato. O pasto cadastrado depois de D não
  aparece em D, e a pesagem do dia de uma saída fica no pasto de antes. Desde a revisão, **o custo e a receita de todo fato com
  lançamento ficam na propriedade do pasto dos animais no dia** (compra, venda, sanidade, morte, descarte, reprodução, castração,
  ocorrência e o avulso com pasto). O filtro Propriedade dá o mesmo número no painel, nos relatórios e no caixa. O lugar do fato segue
  a ordem do dia, e a mudança dele pede a confirmação `LUGAR_DO_FATO_MUDOU`.
- O **teste aleatório** rodou as levas das sete etapas, as três passadas próprias da fase e as levas das quatro rodadas da revisão.
  As levas finais somam **2.436 sementes, todas com 0 falhas** (as 6 sementes dos relatórios 2 a 9 que pararam no
  oráculo do painel rodaram de novo depois do conserto, limpas). As levas acharam **8 defeitos do sistema** e 9 falhas do próprio
  teste ou oráculo (seção 3). Todos foram consertados com teste e fixados como regressão.
- A **revisão independente** teve quatro rodadas, com **14, 9, 13 e 6 achados confirmados** (1, 2, 1 e 0 altos). São 42 no total, e
  todos foram corrigidos com um teste escrito antes do conserto e vermelho no código de antes. Nenhum foi refutado nem adiado, e a
  verificação independente das rodadas 2 a 4 não refutou nem rebaixou nenhum. **A rodada 4 terminou sem achado ALTO confirmado**, e o
  critério da convergência foi cumprido. Os 6 consertos dela não passaram por outra revisão (seção 7).
- **A página inicial está a 4 bytes da meta de teste.** Ela tem 404.476 bytes, contra a meta de 395 KB (404.480 bytes) de
  `tests/telas.sobdemanda.test.js` e o orçamento de 450 KB do `ui:check`, que deixa 56.324 bytes de folga. A próxima mudança de tela
  na página inicial precisa ou de enxugar código, ou de rever a meta com a justificativa (seção 8).
- **Nada da Fase 5 foi implantado na conta do dono.** O `docs/implantacao/VERSAO.txt` aponta a Fase 4 depois da convergência
  (`d3aaaf8`). Continuam **PENDENTES NA CONTA DO DONO**: implantar esta versão, rodar o `runAcceptanceTests` com o CT-16 no nível 2 e
  a **medição com `runPerformanceCheck`** (o tempo da Sheets API e do Apps Script, que o Node não mede). Também falta abrir o painel e
  os relatórios no celular e no computador e conferir as frases novas. Pela regra de honestidade, **a Fase 5 não está fechada** até
  esses resultados chegarem.

## Regra de honestidade (09-plano-de-testes.md, seção 1)

Cada item deste relatório tem um de quatro estados:

| Estado | Significado |
|---|---|
| `EXECUTADO AQUI` | Rodou neste repositório; o comando e as contagens estão copiados da saída real |
| `EXECUTADO PELO DONO` | Rodou na conta do dono, com o arquivo de resultado. Na Fase 5, nenhum item: a versão implantada é a da Fase 4 |
| `PENDENTE NA CONTA DO DONO` | Só pode ser executado na conta Google do dono; o roteiro está pronto |
| `NÃO SE APLICA` | Não se aplica a esta fase, com o motivo |

O nível 3 (Playwright) é `EXECUTADO AQUI` porque o navegador rodou neste ambiente. Ele roda contra um mock de `google.script.run`
ligado ao backend real do harness, não dentro do quadro (iframe) do HtmlService, e não num celular. O nível 2 (`runAcceptanceTests`)
também roda aqui, mas sobre os fakes do harness (`tests/acceptance.test.js`); com os serviços reais do Google, só na conta do dono. Os
números das etapas anteriores citados aqui (as levas do teste aleatório, as contagens de cada rodada, as medições de desempenho) são os
dos registros dessas etapas (`docs/CHANGELOG.md`, `docs/CONTRATOS.md`, seções 71 a 86). Só os da seção 2 e os tamanhos das telas
foram executados nesta etapa (16/12/2026).

## 1. Entregas

| Entrega | O que foi entregue | Arquivos | Testes que cobrem | Estado |
|---|---|---|---|---|
| E5.1 Dashboard completo: 16 indicadores, 6 filtros, 9 gráficos | `dashboard.obter` por `DashboardService.consultar`: os 16 itens da matriz do 07, seção 9 (posição em Df e fluxos do período), as 9 séries (G1 a G9, cada uma com **Ver tabela**), os 6 filtros com o tratamento de cada um (E: o número não se divide e leva a etiqueta; A: pelas alocações aos animais do filtro, com o **não atribuído**; N: o caixa com filtro fica vazio com `FILTRO_NAO_APLICAVEL`). O período padrão são os 12 meses até hoje, sem ficar preso no dia em que a tela abriu. Usa 2 leituras da Sheets API, com e sem filtro, de 12 ou de 60 meses. O financeiro sai do `Conciliacao.recorte` (o mês repartido pelo maior resto). O G4 mostra a UA e o motivo de cada pasto, e os pastos homônimos levam o rótulo com a propriedade | `DashboardService` (novo), `InventoryService`, `Conciliacao` (`recorte`), `Patrimonio`, `WeightService` (`evolucao`), `PastureService` (`rotulo`), `Dashboard`, `Components` (`UI.grafico`) | `dashboard.test.js`, `ui/painel.test.js`, `cota.orcamento.test.js`, `revisao1.fase5.test.js`, `revisao2.fase5.test.js`, `revisao4.fase5.test.js`, `ui/revisao1.fase5.test.js` a `ui/revisao4.fase5.test.js`; no teste aleatório, o modelo independente do painel | `EXECUTADO AQUI`; no app real e no celular: `PENDENTE NA CONTA DO DONO` |
| E5.2 Catálogo de relatórios e os 17 relatórios da §13 | `ReportCatalog` (puro e declarativo: as colunas, os totais, os subtotais, os filtros, o vazio de cada filtro e os motivos) e `ReportService` (`relatorio.obter`, `relatorio.catalogo`). A paginação vai até 1.000 linhas, e o CSV traz todas. As fontes dos relatórios 2 a 17 estão em `ReportSources` e `ReportSources2`, sempre pela função da tela que faz a mesma conta: a posição, `pasto.listar`, os lançamentos, `peso.desempenho`, `sanidade.agenda`, `reproducao.indicadores`, os custos, o fluxo e o patrimônio. O relatório 9 começa na véspera do período e, no marco zero, no saldo inicial (`InventoryService.rebanhoInicial`, a fonte do 13). O filtro Animal traz quem saiu do rebanho | `ReportCatalog`, `ReportService`, `ReportSources`, `ReportSources2` (novos), `Reports` (nova, sob demanda) | `relatorios.test.js`, `relatorios.2a9.test.js`, `relatorios.10a17.test.js`, `apoio-relatorios.js` (os sete oráculos), `ui/relatorios*.test.js`, `revisao1.fase5.test.js` a `revisao4.fase5.test.js` | `EXECUTADO AQUI`; os relatórios com a base real: `PENDENTE NA CONTA DO DONO` |
| E5.3 Exportação XLSX e PDF | `relatorio.exportar`: XLSX com as células tipadas (passa por uma planilha temporária, que vai para a lixeira) e PDF em A4 deitado, gravados na pasta **ERP Pecuário/Exportações**. A exportação aplica o saneamento contra fórmula (RN-106), tem o teto de 10 MB (F-36) com a oferta do CSV e trata os erros do Drive e da cota. O arquivo leva os filtros da prévia, também passada a meia-noite. Na base de teste, sai com a marca e o prefixo `base-de-teste-`. A limpeza diária leva os arquivos com mais de 7 dias | `ReportExport` (novo), `FileService`, `Maintenance`, `Api` (`ambienteInfo`), `Reports` | `relatorios.exportacao.test.js`, `exportacao.tela.fase5.test.js`, `leitorpdf.test.js`, `ui/relatorios.exportacao.test.js`, `ui/fase5.exportacao.tela.test.js`, `acceptance.test.js` (CT-16 nível 2 no fake) | `EXECUTADO AQUI`; **CT-16 no Drive real: `PENDENTE NA CONTA DO DONO`** |
| E5.4 Alertas consolidados | `alerta.listar` por `AlertService`: o catálogo por grupo (REBANHO, SANIDADE, REPRODUCAO, PESAGENS, PASTOS, FINANCEIRO e SISTEMA), o "não avaliado" com o motivo e a ciência (`alerta.ciencia`). O painel recebe os alertas na mesma ida (`com_alertas`), e o menu mostra o contador | `AlertService` (novo), `InventoryService`, `Caixa`, `Maintenance`, `Api`, `Dashboard`, `JavaScript` | `alertas.consolidados.test.js`, `ui/alertas.test.js`; no teste aleatório, `oraculoAlertasConsolidados` | `EXECUTADO AQUI`; `PENDENTE NA CONTA DO DONO` |
| E5.5 Desempenho, arquivamento, guia | A base sintética de 5 anos e o medidor (`npm run desempenho:medir`). Entraram três consertos: os índices por aba, a presença agrupada por leitor e a decodificação sem cópia. Com eles, toda consulta de tela ficou abaixo de 3 s de CPU no Node e todo comando abaixo de 3,1 s. Pela volumetria projetada, **não há arquivamento nesta fase**; no lugar dele entrou a checagem VOLUMETRIA (alerta a partir de 80% do limiar). A medição na conta real é `runPerformanceCheck`, a nona função pública. O guia do usuário (`docs/GUIA_DO_USUARIO.md`) foi conferido contra o código e contra o app no ambiente de teste | `Repository`, `Timeline`, `InventoryService`, `Database`, `AuditService` (`volumetria`), `TestRunner` (`runPerformanceCheck`), `Code`; `scripts/medir-desempenho.js`, `scripts/medir-painel.js`; `docs/GUIA_DO_USUARIO.md` | `desempenho.indices.test.js`, `volumetria.test.js`, `ui/guia.textos.test.js` | `EXECUTADO AQUI` (CPU do Node); **o tempo na conta real (`runPerformanceCheck`): `PENDENTE NA CONTA DO DONO`** |
| Transversal: aceitação | O CT-16 inteiro no nível 2 (com o passo 5, o conteúdo do PDF lido pelo `LeitorPdf`). O cenário INDICADORES, com os cinco casos de dado ausente do R-14. A base de demonstração com o painel completo, as pendências dos seis grupos e os 17 relatórios com linhas (578 comandos, nenhuma recusa). A exportação × tela nos 17 relatórios, no Node e no navegador (o PDF de verdade do Chromium). A jornada de um ano pela `api()`, o mapa das regras e a acessibilidade a 360 e a 1280 px | `TestRunner`, `LeitorPdf` (novo), `Dashboard`, `Reports`, `Styles` | `acceptance.test.js`, `jornada.fase5.test.js`, `regras.fase5.test.js`, `exportacao.tela.fase5.test.js`, `ui/fase5.exportacao.tela.test.js`, `ui/fase5.acessibilidade.test.js` | `EXECUTADO AQUI` (fakes); na conta: `PENDENTE NA CONTA DO DONO` |
| Transversal: teste aleatório das Fases 1 a 5 | Três passadas próprias da fase. A primeira trouxe o modelo do painel, os relatórios com filtros, a fonte única e os alertas × o modelo. A segunda, os modelos dos relatórios 2 a 9 e 11 e do G5, mais a segunda propriedade. A terceira, o GMD, a reprodução, o patrimônio e o oráculo dirigido do dia do fato. A revisão acrescentou os oráculos `PR_NEGOCIO`, `ARREDONDAMENTO`, `VIRADA`, `PASTOS_EM_D`, `LUGAR_SEM_AVISO`, `UMA_FONTE_INICIO` e `ROTULO_PASTO` | `tests/apoio-fuzz.js` | `fase2.fuzz.test.js` (46 sementes fixas), `fase5.fuzz.regressoes.test.js`, `fase5.fuzz.passagem.test.js`, `fase5.fuzz.g5.test.js`, `fase5.fuzz.caixa.test.js` | `EXECUTADO AQUI` |
| Transversal: quatro rodadas de revisão | 42 achados confirmados (4 altos), todos corrigidos com teste vermelho no código de antes; a última rodada sem alto | seção 7; CONTRATOS 83 a 86 | `revisao1.fase5.test.js` a `revisao4.fase5.test.js` (servidor e `ui/`) | `EXECUTADO AQUI` |

## 2. Resultados dos testes executados aqui

Ambiente: Node 22.23.5 (Linux, 4 núcleos), Playwright 1.63.0 com Chromium. As execuções rodaram sobre o código do
commit `1e88e87` (o fim do conserto da rodada 4: o `src/` e os testes). Depois dele, só mudaram documentos: `docs/CONTRATOS.md` e
`docs/CHANGELOG.md` com as seções 86.7 e 86.8 e a entrada da rodada 4, e os documentos desta etapa. O `ec537db` ("WIP"), um
salvamento automático da sessão principal feito durante o `npm test`, levou só documentos (`git diff 1e88e87 ec537db` fora de
`docs/` e do `README.md`: vazio). Ordem: o `npm test` completo,
sozinho (das 03:10 às 03:26 de 16/12, UTC); depois, o `npm run ui:check`, sozinho (das 03:27 às 03:37). Durante as execuções mudaram só
documentos: o guia (seções 3.3 e 10, durante o `npm test`), o `README.md`, o `CHANGELOG` e este relatório. Nenhum teste de Node os
lê; no navegador, só `tests/ui/revisao1.fase5.test.js` lê o guia, a seção 7, que não mudou. A contagem por arquivo vem de um registrador de eventos do `node:test` ligado às duas execuções
(`--test-reporter`, ao lado da saída TAP normal): cada teste aprovado ou reprovado, com o arquivo dele.

| Suíte | Arquivos | Testes | Aprovados | Falhas | Cancelados | Pulados | Duração |
|---|---:|---:|---:|---:|---:|---:|---|
| `npm test` (`node --test tests/*.test.js`) | 135 | 1.370 | 1.370 | 0 | 0 | 0 | 890,7 s (14 min 50 s de relógio) |
| `npm run ui:check`, parte Playwright (`tests/ui/*.test.js`) | 56 | 335 | 335 | 0 | 0 | 0 | 629,1 s (10 min 29 s de relógio com a parte estática) |
| `npm run ui:check`, parte estática | 15 páginas `.html` | — | verde | 0 | — | — | — |

- Saída do `npm test`: `# tests 1370 · # pass 1370 · # fail 0 · # cancelled 0 · # skipped 0 · # todo 0`, saída 0. As 46 sementes
  fixas do teste aleatório, dentro dele: `FUZZ: 46 sementes × 60 passos: 1763 aceitos, 780 recusados, 0 falhas`. O último registro
  dessa linha era da etapa BASE (CONTRATOS 71.13: 1.773 e 782, os mesmos da Fase 4). A diferença vem das mudanças da fase no
  gerador do teste aleatório e nas regras do servidor; esta etapa não isolou qual.
- Saída do Playwright: `# tests 335 · # pass 335 · # fail 0 · # cancelled 0 · # skipped 0 · # todo 0`, saída 0, com as 6 sementes fixas da tela do curral e do tronco.
- Parte estática, pela linha do `ui:check`: `15 arquivo(s) .html conferidos (a página inicial montada pelo doGet e as telas sob
  demanda), sem recurso externo e dentro do orçamento (página inicial montada: 395 KB de 450 KB; sob demanda: Import 48 KB, Weights
  64 KB, Health 24 KB, Reproduction 67 KB, Financial 89 KB, Reports 21 KB, Events 31 KB, Settings 41 KB, de 150 KB cada)`. Os bytes
  estão na seção 4.
- Pelos registros das etapas, o fim de cada uma deu, em testes de Node e de navegador: Fase 4, 1.155 e 276; BASE, 1.166 e 281;
  relatórios 2 a 9, 1.201 e 289; E5.1, 1.203 e 289; E5.3 e relatórios 10 a 17, 1.255 e 296; E5.5 (desempenho) e E5.4, 1.279 e 301;
  aceitação, 1.292 e 308; guia, 1.292 e 310; passadas 1, 2 e 3 do teste aleatório, 1.300, 1.312 e 1.319, e 310; rodadas 1, 2, 3 e 4
  da revisão, 1.333 e 317, 1.345 e 325, 1.358 e 331, 1.370 e 335.

### 2.1 Nível 1 — `npm test`, por arquivo

Da Fase 4 para cá, o `npm test` passou de 1.155 para 1.370 testes (+215): **211 nos 20 arquivos novos** e, na soma, 4 a mais nos 30
que mudaram. São 135 arquivos: os 115 da Fase 4 e os 20 novos. Os apoios (`apoio-*.js`, `harness.js`, `fakes/`) não declaram teste.

**Os 20 arquivos novos da Fase 5** (211 testes, todos aprovados):

| Arquivo | Testes | Aprovados | Falhas | O que cobre |
|---|---:|---:|---:|---|
| `tests/relatorios.test.js` | 11 | 11 | 0 | O catálogo, o relatório 1 e os sete oráculos em todo relatório do catálogo, com a exportação |
| `tests/relatorios.2a9.test.js` | 23 | 23 | 0 | Os relatórios 2 a 9: as regras de cada um, os totais, os subtotais e a viagem no tempo |
| `tests/relatorios.10a17.test.js` | 30 | 30 | 0 | Os relatórios 10 a 17 na massa de 1.017 animais: os filtros E e G, o total por grupo, os custos, o fluxo e o patrimônio |
| `tests/relatorios.exportacao.test.js` | 19 | 19 | 0 | XLSX e PDF: as células tipadas, o saneamento, a temporária, o teto de 10 MB, os erros do Drive, o PDF comprimido |
| `tests/exportacao.tela.fase5.test.js` | 2 | 2 | 0 | Os 17 relatórios: CSV, XLSX e PDF lido de volta = `relatorio.obter`; a célula trocada aparece |
| `tests/leitorpdf.test.js` | 5 | 5 | 0 | O `LeitorPdf`: inflate, fluxos de objetos, ToUnicode, a ordem das páginas, o índice ilegível |
| `tests/dashboard.test.js` | 13 | 13 | 0 | Os 16 itens, as 9 séries e os 6 filtros do painel; a partição do `recorte` no centavo |
| `tests/alertas.consolidados.test.js` | 14 | 14 | 0 | A lista consolidada, o "não avaliado", a ciência e o painel com os alertas |
| `tests/desempenho.indices.test.js` | 4 | 4 | 0 | Os índices em memória por aba (o gargalo dos comandos na base de 5 anos) |
| `tests/volumetria.test.js` | 6 | 6 | 0 | A volumetria pura, a checagem VOLUMETRIA e o estado da manutenção |
| `tests/jornada.fase5.test.js` | 1 | 1 | 0 | Um ano só pela `api()`, com o relógio andando: os cadastros, o marco zero, a compra, os salários, os partos, as pesagens, a morte, a venda e a correção dela |
| `tests/regras.fase5.test.js` | 5 | 5 | 0 | O mapa das regras e dos critérios da fase → teste |
| `tests/fase5.fuzz.regressoes.test.js` | 27 | 27 | 0 | As sequências mínimas das falhas do teste aleatório e as provas de que os oráculos pegam |
| `tests/fase5.fuzz.passagem.test.js` | 2 | 2 | 0 | O centavo da passagem encerrada (passada 1) |
| `tests/fase5.fuzz.g5.test.js` | 2 | 2 | 0 | A pesagem do dia da saída no pasto de origem (passada 2) |
| `tests/fase5.fuzz.caixa.test.js` | 1 | 1 | 0 | O pagamento da neta no caixa de uma data passada (passada 2) |
| `tests/revisao1.fase5.test.js` | 13 | 13 | 0 | Revisão, rodada 1 |
| `tests/revisao2.fase5.test.js` | 11 | 11 | 0 | Revisão, rodada 2 |
| `tests/revisao3.fase5.test.js` | 11 | 11 | 0 | Revisão, rodada 3 |
| `tests/revisao4.fase5.test.js` | 11 | 11 | 0 | Revisão, rodada 4 |

**Os 30 arquivos que mudaram desde a Fase 4** (305 testes, todos aprovados; o que mudou em cada um, inclusive as expectativas mudadas de
propósito, está no CONTRATOS, seções 71.12, 72.11, 73.10, 74.13, 75.11, 76.12, 77.11, 78.10, 80.9, 83.8, 84.6, 85.10 e 86.6): `acceptance` (6); `api` (14); `compra` (14); `cota.orcamento` (2); `events` (21); `fase2.adversarial` (11); `fase4.fuzz.regressoes` (26); `financeiro.caixa` (15); `financeiro.custos` (8); `financeiro.rateio` (19); `graficos` (6); `harness` (26); `integrity.fase2` (11); `integrity` (7); `inventory` (4); `jornada.fase1` (1); `jornada.fase2` (1); `lotacao` (14); `maintenance` (5); `pastures` (7); `regras.fase2` (8); `regras.fase3` (5); `regras.fase4` (2); `revisao1.financeiro` (6); `revisao4.fase4.rateio` (6); `static` (19); `telas.pastos-importacao` (4); `telas.sobdemanda` (6); `tempo.regressoes` (16); `venda` (15).

**Os 85 arquivos sem mudança** (854 testes, todos aprovados): `anexos` (9), `animals` (10), `cliente.naocalcula` (3), `conciliacao` (11), `config` (8), `convergencia2.r1` (12), `convergencia2.r2` (13), `correcao.contrato` (3), `correcao.regressoes` (21), `cota` (18), `database` (21), `estoque` (7), `estorno` (46), `fase2.fuzz.regressoes` (14), `fase2.fuzz` (2), `fase3.fuzz.regressoes` (3), `files` (5), `financeiro.fechamento` (14), `financeiro.lancamentos` (4), `financeiro.resultado` (4), `financeiro` (8), `identificacao` (10), `import.eventos` (7), `import.manejo` (11), `import` (9), `interface` (8), `jornada.fase3` (1), `jornada.fase4` (1), `manejo` (4), `movimentos` (12), `nascimento` (16), `patrimonio` (14), `pesagem.desempenho` (10), `pesagem` (12), `regras.fase1` (13), `repository` (10), `reproducao.indicadores` (5), `reproducao` (8), `resolvedor.unico` (2), `revisao.fase3.motor` (8), `revisao.fase3.regras` (6), `revisao.fase3.zootecnia` (8), `revisao.final.fase3` (8), `revisao1.fase4.caixa` (3), `revisao1.fase4.rateio` (8), `revisao1.fase4.telas` (8), `revisao1.motor` (14), `revisao2.fase3.motor` (7), `revisao2.fase3.zootecnia` (7), `revisao2.fase4.caixa` (5), `revisao2.fase4.rateio` (10), `revisao2.fase4.telas` (3), `revisao2.financeiro` (3), `revisao2.motor` (13), `revisao3.fase3.motor` (9), `revisao3.fase3.zootecnia` (5), `revisao3.fase4.caixa` (5), `revisao3.fase4.rateio` (8), `revisao3.fase4.telas` (6), `revisao3.financeiro` (6), `revisao3.interface` (2), `revisao3.motor` (24), `revisao4.fase4.periodo` (5), `revisao4.financeiro` (5), `revisao4.interface` (7), `revisao4.motor` (20), `revisao5.fase4.arroba` (9), `revisao5.fase4.periodo` (4), `revisao5.fase4.rateio` (7), `revisao5.financeiro` (6), `revisao5.interface` (4), `revisao5.motor` (13), `revisao6.fase4.rateio` (10), `sanidade.agenda` (5), `sanidade` (9), `schema` (13), `setup` (5), `telas.fase2` (6), `telas` (7), `timeline` (12), `trava.integridade` (16), `unitofwork.adversarial` (62), `unitofwork` (32), `utils` (18), `validation` (14).

Conta: 211 + 305 + 854 = 1.370.

### 2.2 Nível 3 — `npm run ui:check`, por arquivo

Da Fase 4 para cá, o Playwright passou de 276 para 335 testes (+59): os 59 dos 13 arquivos novos. Nos 6
arquivos que mudaram, a soma ficou a mesma. O `ui:check` roda os arquivos um de cada vez (`--test-concurrency=1`).

**Os 13 arquivos novos da Fase 5** (59 testes, todos aprovados):

| Arquivo | Testes | Aprovados | Falhas | O que cobre |
|---|---:|---:|---:|---|
| `tests/ui/alertas.test.js` | 5 | 5 | 0 | A faixa Pendências do Início numa ida só, a ação de cada alerta, o contador do menu, o "Já vi" e o "Mostrar de novo", a 1280 e a 360 px |
| `tests/ui/fase5.acessibilidade.test.js` | 4 | 4 | 0 | O painel e os relatórios com a exportação: os rótulos, a ordem do Tab e o foco visível, o contraste, a 1280 e a 360 px |
| `tests/ui/fase5.exportacao.tela.test.js` | 3 | 3 | 0 | A prévia dos 17 relatórios e o CSV da tela = `relatorio.obter`; o PDF de verdade do Chromium lido pelo `LeitorPdf` |
| `tests/ui/guia.textos.test.js` | 2 | 2 | 0 | Os textos de tela conferidos ao escrever o guia (o lançamento avulso), a 1280 e a 360 px |
| `tests/ui/painel.test.js` | 4 | 4 | 0 | O painel com os números contados à mão, os 9 gráficos com "Ver tabela", os filtros (E, A e N), a folha do celular, Df antes do marco zero, a falha de rede e a QUOTA |
| `tests/ui/relatorios.10a17.test.js` | 4 | 4 | 0 | Os relatórios 10 a 17 na tela |
| `tests/ui/relatorios.2a9.test.js` | 4 | 4 | 0 | Os relatórios 2 a 9 na tela |
| `tests/ui/relatorios.exportacao.test.js` | 3 | 3 | 0 | XLSX e PDF pelo servidor: os botões, o "Gerando arquivo…", o CT-16 no celular e os erros (QUOTA, Drive, mais de 10 MB) |
| `tests/ui/relatorios.test.js` | 5 | 5 | 0 | A tela dos relatórios sob demanda: a lista, o Inventário, o CT-16 nível 1 no celular, o CSV em várias partes, os filtros e os estados |
| `tests/ui/revisao1.fase5.test.js` | 7 | 7 | 0 | Revisão, rodada 1, na tela |
| `tests/ui/revisao2.fase5.test.js` | 8 | 8 | 0 | Revisão, rodada 2, na tela |
| `tests/ui/revisao3.fase5.test.js` | 6 | 6 | 0 | Revisão, rodada 3, na tela |
| `tests/ui/revisao4.fase5.test.js` | 4 | 4 | 0 | Revisão, rodada 4, na tela (o G4 e o resumo do filtro com o pasto homônimo, a restauração repetida pela cota) |

**Os 6 arquivos que mudaram desde a Fase 4** (37 testes, todos aprovados; o que mudou em cada um está nas seções "Testes com a expectativa
mudada de propósito" de cada etapa do CONTRATOS, 71 a 86, e no `CHANGELOG`): `compra` (4); `fase4.fechamento` (5); `importacao` (2); `interface` (18); `lotacao` (4); `sobdemanda` (4).

**Os 37 arquivos sem mudança** (239 testes, todos aprovados): `anexos` (1), `convergencia2.r1` (11), `convergencia2.r2` (11), `curral.fuzz.regressoes` (11), `curral.fuzz` (6), `eventos.fase2` (9), `fase4.base` (5), `fase4.caixa` (7), `fase4.custos` (4), `fase4.patrimonio` (4), `fase4.rateio` (3), `graficos` (8), `importacao-manejo` (3), `importacao-periodo` (3), `movimentos` (8), `pastos-importacao` (6), `pesagem` (8), `reproducao` (2), `resolvedor` (2), `revisao.fase3` (13), `revisao.final.fase3` (13), `revisao1.fase4` (6), `revisao1` (6), `revisao2.fase3` (10), `revisao2.fase4` (8), `revisao2` (6), `revisao3.fase3` (13), `revisao3.fase4` (4), `revisao3` (4), `revisao4.fase4` (5), `revisao4` (4), `revisao5.fase4` (3), `revisao5` (4), `revisao6.fase4` (9), `sanidade` (4), `telas` (12), `venda` (3).

Conta: 59 + 37 + 239 = 335.

### 2.3 Cenários da Fase 5 por nível

| Cenário (09-plano-de-testes.md) | Nível 1 (Node) | Nível 2 (conta do dono) | Nível 3 (navegador) |
|---|---|---|---|
| CT-16 (exportação XLSX e PDF) | `EXECUTADO AQUI` (`relatorios.exportacao.test.js`, `exportacao.tela.fase5.test.js`, `leitorpdf.test.js`; `acceptance.test.js`, o CT-16 do `runAcceptanceTests` no fake, com o passo 5 lido pelo `LeitorPdf`) | `PENDENTE NA CONTA DO DONO` (o conversor e o Drive do Google) | `EXECUTADO AQUI` (`ui/relatorios.exportacao.test.js`, `ui/fase5.exportacao.tela.test.js`: o PDF de verdade do Chromium) |
| Indicadores `null` com motivo (R-14) | `EXECUTADO AQUI` (`acceptance.test.js`, cenário INDICADORES; `dashboard.test.js`; os relatórios; o oráculo `PAINEL5:R14_REAIS`) | `PENDENTE NA CONTA DO DONO` | `EXECUTADO AQUI` (`ui/painel.test.js`, `ui/revisao1.fase5.test.js`) |
| Exportação × tela nos 17 relatórios | `EXECUTADO AQUI` (`exportacao.tela.fase5.test.js`) | `PENDENTE NA CONTA DO DONO` | `EXECUTADO AQUI` (`ui/fase5.exportacao.tela.test.js`) |
| Testes de interface em celular e desktop (360 e 1280 px) | — | `PENDENTE NA CONTA DO DONO` (num celular de verdade) | `EXECUTADO AQUI` (`ui/fase5.acessibilidade.test.js`, `ui/painel.test.js`, `ui/relatorios*.test.js`, os de cada rodada) |
| O painel e os relatórios pela `api()` num ano | `EXECUTADO AQUI` (`jornada.fase5.test.js`) | `NÃO SE APLICA`: roda sobre os fakes | — |
| A base de demonstração com o painel e os 17 relatórios | `EXECUTADO AQUI` (`acceptance.test.js`, 578 comandos) | `PENDENTE NA CONTA DO DONO` (plano DEMO com a versão nova) | — |
| A cota (2 leituras por consulta) | `EXECUTADO AQUI` (`cota.orcamento.test.js`, folga zero) | `PENDENTE NA CONTA DO DONO` (`runPerformanceCheck` conta as leituras) | — |
| Desempenho e volumetria (R-18) | `EXECUTADO AQUI` (CPU do Node, seção 4; `volumetria.test.js`) | `PENDENTE NA CONTA DO DONO` (`runPerformanceCheck`) | — |
| O cliente não calcula (as telas novas) | `EXECUTADO AQUI` (`cliente.naocalcula.test.js`, `static.test.js`) | `NÃO SE APLICA`: lê o código | — |
| Cenários das Fases 1 a 4, de novo com o código da Fase 5 | `EXECUTADO AQUI` (toda a suíte) | `PENDENTE NA CONTA DO DONO` | `EXECUTADO AQUI` |


## 3. Teste aleatório

Cada etapa rodou a sua leva com os oráculos dela e os das etapas anteriores, que rodam juntos em cada passo. A partir da passada 1,
cada semente tem 100 passos, com os oráculos da Fase 5 a cada 5 passos e no fim. Uma leva que falhou foi parada, a causa foi
consertada (com o teste do caminho escrito antes e a sequência mínima como regressão) e uma leva nova rodou no código final. A tabela
mostra as levas registradas no CONTRATOS.

| Etapa (CONTRATOS) | Levas com falha ou interrompidas | Leva final (sementes × passos) | Aceitos / recusados na leva final | Falhas na leva final | O que a etapa achou |
|---|---|---|---|---|---|
| BASE (71) | — | 120 × 60 (15000000 a 15000119) | 4.536 / 2.067 | 0 | — |
| Relatórios 2 a 9 (72) | — | 106 × 100 (15720000 a 15720105) | 6.636 / 3.002 | 6 paradas no oráculo do painel, da etapa E5.1; no código com o conserto dela, as 6 rodaram inteiras e limpas (73.12) | o mesmo defeito da semente 16730052 (E5.1) |
| E5.1 painel (73) | 16730000 a 16730099: 2 falhas | 100 × 100 (16740000 a 16740099) | 6.328 / 3.017 | 0 | 2 do sistema: o centavo da partição do `recorte` (16730052) e a carência da agenda no empate do dia, da Fase 3 (16730050) |
| E5.3 exportação (74) | — | 110 × 100 (17530000 a 17530109) | 7.138 / 3.210 | 0 | — |
| Relatórios 10 a 17 (75) | 13750000 a 13750099: 4 falhas; a seguinte, interrompida com 2 | 100 × 100 (13760000 a 13760099) | 6.419 / 2.932 | 0 | 1 do sistema (13750055) e 5 do oráculo |
| E5.5 desempenho (76) | — | 100 × 100 (14550000 a 14550099) | 6.416 / 2.883 | 0 | — |
| E5.4 alertas (77) | — | 100 × 60 (14540000 a 14540099; 21 refeitas, que caíram no preparo enquanto a outra etapa gravava arquivos) | contagem parcial: 2.877 / 1.105 em 71 sementes | 0 | — |
| Aceitação (78) | — | 110 × 100 (18100000 a 18100109) | 7.100 / 3.196 | 0 | — |
| Passada 1 (80) | 500 (sorteio enviesado, 0 falhas) e 256 (1 falha) | 150 × 100 (14840000 a 14840149) | 9.514 / 4.493 | 0 | 1 do sistema: o centavo da passagem encerrada mudava com um fato depois da saída (14820429); 2 do próprio teste (o sorteio enviesado e a pureza sem efeito) |
| Passada 2 (81) | 66 e 500 (1 falha) | 120 × 100 (14870000 a 14870119) | 7.815 / 3.386 | 0 | 2 do sistema: a pesagem do dia da saída fora do pasto de origem no G5 (numa sondagem) e o pagamento de uma neta fora do caixa numa data passada (14860151) |
| Passada 3 (82) | 500 (0 falhas) | 120 × 100 (14910000 a 14910119) | 8.206 / 3.074 | 0 | — |
| Revisão, rodada 1 (83) | 300 (1 falha) | as mesmas 300 × 100 (19140000 a 19140299), com o oráculo final | 21.005 / 7.292 | 0 | 1 do oráculo (19140149: a base estimada da venda no modelo do rateio desatualizado) |
| Revisão, rodada 2 (84) | 59 sementes, com 1 falha | 300 × 100 (19250000 a 19250299) | 20.808 / 7.441 | 0 | 1 do sistema: a correção sem mudança de um fato com custo recusada (19250080) |
| Revisão, rodada 3 (85) | 97 limpas (parada: o gerador não chegava à causa); a leva 1 falhou na 19350166 depois de 81 limpas, e a leva 2, de novo nela, depois de 69 | 300 × 100 (19350000 a 19350299) | 21.194 / 7.087 | 0 | 1 do sistema: o texto do aviso mandava uma correção que é recusada (19350166); o oráculo ajustado junto |
| Revisão, rodada 4 (86) | 33 limpas (parada para as suítes rodarem sozinhas); a leva 1 falhou na 19450089 depois de 132 limpas | 300 × 100 (19450000 a 19450299) | 21.768 / 6.689 | 0 | 1 do próprio teste: a marca da correção sem mudança ficava no comando trocado (19450089) |
| **Levas finais** | | **2.436 sementes** | | **0** | **8 do sistema; 9 do teste ou do oráculo** |

- **Os oráculos pegam o defeito.** Em cada etapa da revisão, o conserto desfeito numa cópia fora do repositório fez o oráculo novo
  falhar. Os registros: a semente 19090005 sem a propriedade do negócio; `PASTOS_EM_D` em 8 de 8 sementes; `VIRADA` em 4 de 4;
  `PR_NEGOCIO:REGISTRO` em 2 de 8 sementes curtas; `LUGAR_SEM_AVISO` na 19349980; `ROTULO_PASTO` e `DIRIGIDO5:DESEMPENHO_MODELO` em
  6 de 6 sementes. As exceções estão na seção 8.
- **As sementes fixas do `npm test`**: as 46 de `tests/fase2.fuzz.test.js` com 60 passos (seção 2.1) e as bases fixas de
  `tests/fase5.fuzz.regressoes.test.js`, com as sequências mínimas de cada falha desta fase.
- **Os indicadores da reprodução conferidos** (pendências pós-entrega, CONTRATOS 87.l; medido em 16/12/2026): cada semente
  devolve em `stats.indicadoresReproducao` quantas vezes o modelo conferiu cada indicador do relatório 12, com número e vazio. Em 41
  sementes da leva final da passada 3 (entre 14910000 e 14910107, 100 passos), com número / vazio:

  | Indicador | 41 sementes da passada 3 | Leva curta do `npm test` (14910090 e 14910034) |
  |---|---|---|
  | Cobertura do diagnóstico | 140 / 562 | 13 / 27 |
  | Prenhez | 1 / 701 | 1 / 39 |
  | Parição | 9 / 693 | 5 / 35 |
  | Natalidade | 9 / 693 | 5 / 35 |
  | Perda gestacional | 0 / 702 | 0 / 40 |
  | Desmama | 9 / 693 | 5 / 35 |
  | Mortalidade até a desmama | 0 / 702 | 0 / 40 |
  | IEP | 0 / 702 | 0 / 40 |

  O teste `tests/pendencias.fase5.numeros.test.js` exige os 8 conferidos e 5 deles com número: a cobertura do diagnóstico,
  a prenhez, a parição, a natalidade e a desmama (CONTRATOS 87.p). A perda gestacional, a
  mortalidade até a desmama e o IEP só são conferidos vazios: o gerador não chega ao n mínimo deles (pendência em 87.l).
- Uma leva limpa mostra que os oráculos não acham defeito no código; não mostra que não haja defeito que eles não enxerguem.

## 4. Desempenho medido

Tudo nesta seção é CPU do Node sobre a planilha falsa (`EXECUTADO AQUI`). A leitura das abas no Google Sheets, a rede e a CPU do Apps
Script não entram; elas são o que `runPerformanceCheck` mede na conta do dono (`PENDENTE NA CONTA DO DONO`).

**Base sintética de 5 anos** (CONTRATOS 76.4; `npm run desempenho:medir`): 2.255 comandos, 879 cabeças, 50.237 linhas em
ALOCACOES_FINANCEIRAS e 27.774 em EVENTO_ANIMAIS. É a mediana de 3 repetições, numa máquina de 4 CPUs dividida com outras suítes;
diferenças abaixo de uns 25% são ruído.

| Medida | Antes dos consertos (ms de CPU) | Depois (ms de CPU) | Leituras / gravações da Sheets API |
|---|---:|---:|---:|
| Abertura do Início (`dashboard.obter` com os alertas, numa ida) | 7.199 | 2.854 | 2 / 0 |
| `sistema.bootstrap` | 5.674 | 2.131 | 2 / 0 |
| `alerta.listar` | 5.474 | 1.731 | 2 / 0 |
| Painel de 60 meses com propriedade, fêmeas e VACA | 5.017 | 2.871 | 2 / 0 |
| `financeiro.patrimonio` (série de 36 meses) | 3.203 | 1.958 | 2 / 0 |
| `relatorio.obter` mais pesado (pesagens) | 1.249 | 940 | 2 / 0 |
| Maior comando (RATEIO por cabeça do rebanho inteiro, cerca de 880 alocações) | 2.975 | 3.038 | 3 / 4 |
| VENDA (10 bois, kg vivo), dentro da sequência | 1.089 | 1.587 | 3 / 4 |

- A maior chamada de tela caiu de 7.199 ms para 2.871 ms, e todo comando ficou abaixo de 3,1 s. A maior chamada é menos de 1% do
  limite de 6 minutos do Apps Script.
- A venda mediu mais dentro da sequência de comandos e menos medida sozinha (913 a 1.272 ms depois, 1.087 a 1.687 antes). Ela lê as
  mesmas abas nas duas árvores; fica registrada como pendência (76.13).
- **O painel numa base de cerca de 500 cabeças e 5 anos** (73.9; `scripts/medir-painel.js`, depois do conserto do `recorte`): 563 ms
  de CPU no pedido padrão (12 meses), 348 ms com pasto e fêmeas, 1.283 ms com 60 meses e 1.155 ms com 60 meses, fêmeas e VACA; sempre 2
  leituras.
- **Uma página de 1.000 linhas** de relatório: 310.214 bytes de envelope (303 KB), medidos no harness com nomes de 25 letras (71.13).
  Desde a rodada 1 da revisão, `runPerformanceCheck` mede também essa página e a exportação em XLSX e PDF na conta real (83.6).
- **A volumetria projetada** (76.5): para 500 cabeças, só ALOCACOES_FINANCEIRAS chega ao limiar de 60 mil linhas em 10 anos (cerca
  de 8,1 anos no ritmo medido; 4,5 anos com dois rateios por cabeça por mês). EVENTO_ANIMAIS fica em 69% em 10 anos, e as células em
  19% do limite. Decisão: sem arquivamento nesta fase. O alerta de volumetria avisa a partir de 80% do limiar, pelo ritmo real da
  conta.
- **A cota** (`tests/cota.orcamento.test.js`, com folga zero): toda consulta nova da fase usa 2 leituras (o painel, os 17 relatórios,
  os alertas e o catálogo, este com 0), e a exportação tem o orçamento próprio (74.9).

**Tamanho do que vai ao aparelho** (medido nesta etapa pelas mesmas funções do `ui:check`, `paginaMontada` e `conferirModulos`):

| Página | Bytes | KB | No fim da Fase 4 |
|---|---:|---:|---|
| Página inicial montada pelo `doGet` | 404.476 | 395 | 382.417 (373 KB) |
| Meta de teste da página inicial (`tests/telas.sobdemanda.test.js`) | 404.480 | 395 | 389.120 (380 KB) |
| Orçamento da página inicial (`ui:check`) | 460.800 | 450 | 460.800 |
| `Dashboard` servido (dentro da página inicial) | 31.285 | 31 | 14.760 |
| `Reports` (sob demanda, nova) | 21.242 | 21 | — |
| `Financial` (sob demanda) | 91.545 | 89 | 91.405 |
| `Reproduction` (sob demanda) | 68.246 | 67 | 68.246 |
| `Weights` (sob demanda) | 65.950 | 64 | 65.950 |
| `Import` (sob demanda) | 49.584 | 48 | 49.584 |
| `Settings` (sob demanda) | 42.002 | 41 | 41.948 |
| `Events` (sob demanda) | 31.328 | 31 | 31.328 |
| `Health` (sob demanda) | 25.078 | 24 | 25.078 |

Cada tela sob demanda tem o orçamento de 153.600 bytes (150 KB). A página inicial cresceu 22.059 bytes na fase, quase todos do painel
completo. A meta de teste passou de 380 KB para 395 KB na E5.1 (CONTRATOS 73.8, expectativa mudada de propósito) e hoje está a 4
bytes do limite (seção 8).

## 5. O que só o dono pode executar (PENDENTE)

O roteiro de atualização está em `docs/GUIA_DE_IMPLANTACAO.md` e o da sessão local em `docs/implantacao/RUNBOOK_SESSAO_LOCAL.md`
(seção 5.4 para a medição). A versão implantada é a da Fase 4 (`d3aaaf8`, `docs/implantacao/VERSAO.txt`). A cópia de demonstração para
o visitante, de 09/12/2026, também roda o código da Fase 4.

| Item | Como | Evidência a devolver | Estado |
|---|---|---|---|
| Implantar a versão da Fase 5 (o código deste commit, depois da verificação independente da sessão de nuvem e do `VERSAO.txt`) e rodar `setup` | Guia de implantação, atualização; `npm run gas:push` | A linha `setup: {...}` (sem aba nova; integridade sem erro) | `PENDENTE NA CONTA DO DONO` |
| `runAcceptanceTests` nos planos ACEITACAO e DEMO, até `completo: true` | Guia, seção 6; RUNBOOK | Os arquivos JSON do relatório de aceitação | `PENDENTE NA CONTA DO DONO` |
| **CT-16 no nível 2**: o XLSX e o PDF no Drive real, o PDF lido de volta (o conversor do Google, as fontes subconjunto, as páginas comprimidas), a pasta Exportações e a limpeza depois de 7 dias | Faz parte do `runAcceptanceTests` | O mesmo relatório; o arquivo aberto no Drive | `PENDENTE NA CONTA DO DONO` |
| **Medição na conta real: `runPerformanceCheck()`** (e `runPerformanceCheck('TESTE')`): a abertura do Início, o painel de 60 meses, o relatório mais pesado, a página de 1.000 linhas, a exportação em XLSX e PDF, o patrimônio de 36 meses e a volumetria da planilha | RUNBOOK, seção 5.4 (`clasp run`), até `completo: true` | O JSON `ERP Pecuário — desempenho <instante>.json` em `docs/implantacao/resultados/` | `PENDENTE NA CONTA DO DONO` |
| Abrir o Início e os Relatórios no celular e no computador; a tela sob demanda `Reports` no quadro do HtmlService (NV, R-31) | O app real | "Abriu" ou a mensagem que apareceu; o tempo da abertura | `PENDENTE NA CONTA DO DONO` |
| Conferir as frases novas da revisão: as recusas `PROPRIEDADE_DO_PASTO` e `PROPRIEDADES_DIFERENTES` nos fatos, o aviso `LUGAR_DO_FATO_MUDOU`, o prazo da planilha temporária, a marca da base de teste e as notas do painel | O app real, com a base de teste | O que apareceu, com a foto da tela se divergir do guia | `PENDENTE NA CONTA DO DONO` |
| Decidir o que ficou para o dono (seção 8, "Decisões do dono") | Ler e responder | A resposta | `PENDENTE NA CONTA DO DONO` |
| Itens das Fases 1 a 4 ainda abertos | `docs/RELATORIO_FASE1.md` a `RELATORIO_FASE4.md`, seção 3 | Os arquivos e as respostas de lá | `PENDENTE NA CONTA DO DONO` |

## 6. Decisões tomadas durante a implementação

Além das decisões do desenho. O detalhe de cada uma está nos contratos (`docs/CONTRATOS.md`, seções 71 a 86) e no `CHANGELOG`.
Nenhuma mudou o `docs/fase-0/` nesta fase. As lacunas de desenho achadas ficam anotadas para a próxima entrega que alterar o desenho
(seção 8).

1. **A Fase 5 não traz tipo de evento** (`EventCatalog.FASE_ATUAL = 5`; `tiposAtivos()` igual ao da Fase 4). O módulo RELATORIOS
   nasce sob demanda; o Início continua na página inicial, porque é a tela da abertura (71.1, 73.8).
2. **Uma fonte só**: cada relatório usa a função de domínio da tela que faz a mesma conta. O oráculo genérico e os oráculos
   específicos conferem o relatório contra essa tela (72.4, 75.4).
3. **O CSV é montado no aparelho**, com todas as linhas, pela mesma regra de texto do PDF. O XLSX e o PDF são gerados no servidor, e
   nenhum arquivo é compartilhado: nenhum escopo OAuth novo (RN-105) (71.6, 74.1).
4. **O PDF pelo conversor do Google** (o HTML do relatório convertido pelo Drive), lido de volta pelo `LeitorPdf` próprio. Não entrou
   biblioteca de PDF (74.5, 78.2).
5. **O tratamento dos filtros do painel** (E, A, N) é o do 07, seção 9. No financeiro, a propriedade é a gravada no lançamento; na
   posição e nos fluxos, a do pasto do animal no dia (73.2).
6. **Sem arquivamento nesta fase.** O alerta de volumetria entra no lugar, e o comando de arquivamento fica para quando o alerta
   disparar (76.5).
7. **A propriedade do lançamento é a do pasto dos animais no dia do fato** (revisão, rodadas 1 a 4; 83.1, 84.1, 85.6, 85.7). Outra é
   recusada; duas propriedades com custo também; a correção sem mudança mantém a gravada; a mudança do lugar pede
   `LUGAR_DO_FATO_MUDOU`; a verificação acusa a divergência (`PROPRIEDADE_DO_NEGOCIO`).
8. **A divisão em inteiros** (`Utils.dividir`) nos preços médios, nas divisões do custo por pasto e no custo unitário da entrada; a
   verificação aceita o custo unitário gravado pela regra de antes (84.4, 85.8).
9. **O rótulo único do pasto** (`PastureService.rotulo`): o nome, com a propriedade entre parênteses quando há homônimo, em todas as
   telas e relatórios. A exceção é o relatório 10, que tem a coluna Propriedade (86.5).
10. **A restauração idempotente pelo `pedido_id`** da janela, registrado nas propriedades do script antes de trocar o banco (86.2).

## 7. Convergência da revisão

**Como rodou.** A orquestração fez rodadas de revisão independente com quatro lentes: NÚMEROS, EXPORTAÇÃO E PLATAFORMA, INTERFACE E
REGRAS, REGRESSÕES E CORREÇÕES. A rodada 1 examinou a entrega, e cada rodada seguinte, os consertos da anterior e os caminhos que eles
tocam. Cada achado passou por uma verificação independente antes do conserto, que podia refutá-lo ou rebaixar a gravidade. O conserto
escrevia primeiro o teste do caminho e o conferia vermelho no código de antes, depois consertava na causa. O critério de parada era
uma rodada sem achado ALTO confirmado.

| Rodada | O que examinou | Reportados | Confirmados | ALTA | MÉDIA | BAIXA | Distintos | Refutados ou rebaixados pela verificação | Consertados | Conserto incompleto ou regressão (pelo título) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|---:|
| 1 | a entrega (E5.1 a E5.5, a aceitação, o guia, as três passadas do teste aleatório) | 14 ¹ | 14 | 1 | 8 | 5 | 12 | — ¹ | 14 corrigidos | — |
| 2 | os consertos da rodada 1 | 9 | 9 | 2 | 3 | 4 | 8 | 0 | 9 corrigidos | 4 (44%) |
| 3 | os consertos da rodada 2 | 13 | 13 | 1 | 6 | 6 | 13 | 0 | 13 corrigidos | 3 (23%) |
| 4 | os consertos da rodada 3 | 6 | 6 | **0** | 5 | 1 | 6 | 0 | 6 corrigidos | 3 (50%) |
| **Total** | | | **42** | **4** | **22** | **16** | **39** | **0 nas rodadas 2 a 4** | **42 corrigidos, nenhum refutado nem adiado** | |

¹ A rodada 1 está registrada pelo conserto (CONTRATOS 83): 14 achados, nenhum refutado nem adiado. O registro dela não separa os
reportados da verificação. Nas rodadas 2 a 4, os reportados e os confirmados são os mesmos números: a verificação não refutou nem
rebaixou nenhum.

- "Distintos" junta o mesmo defeito visto por lentes diferentes: na rodada 1, o 7 repete o 2 e o 14 repete o 11; na rodada 2, o 3
  repete o 1. Na rodada 4, o 5 (o painel) e o 6 (os relatórios) têm a mesma causa, o rótulo do pasto homônimo, mas ficam em lugares
  diferentes e contam como dois.
- "Conserto incompleto ou regressão (pelo título)" conta os títulos que citam um conserto da rodada anterior ("o conserto 83.1 só
  cobriu…", "Conserto 84.2 incompleto", "o conserto 85.7 deixou esse caminho de fora"). Pelo campo "onde", outros também tocam um
  conserto da rodada anterior: o 6 e o 8 da rodada 2 (83.3 e 83.4), o 7 e o 8 da rodada 3 (84.1) e o 3 da rodada 4 (a marca do 85.4).
  Contados assim, são 6 de 9, 5 de 13 e 4 de 6.

### 7.1 Por rodada e lente (rodadas 2 a 4)

| Lente | R2 ALTA | R2 MÉDIA | R2 BAIXA | R3 ALTA | R3 MÉDIA | R3 BAIXA | R4 ALTA | R4 MÉDIA | R4 BAIXA |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| NÚMEROS | 1 | 0 | 0 | 0 | 1 | 2 | 0 | 1 | 0 |
| EXPORTAÇÃO E PLATAFORMA | 0 | 0 | 1 | 0 | 2 | 1 | 0 | 1 | 1 |
| INTERFACE E REGRAS | 0 | 3 | 2 | 0 | 2 | 2 | 0 | 2 | 0 |
| REGRESSÕES E CORREÇÕES | 1 | 0 | 1 | 1 | 1 | 1 | 0 | 1 | 0 |
| **Total** | **2** | **3** | **4** | **1** | **6** | **6** | **0** | **5** | **1** |

### 7.2 Os achados

**Rodada 1** (CONTRATOS 83; 14 achados, 1 alto). O alto (1): a compra e a venda iam para a propriedade padrão, e o filtro Propriedade
dava um número no painel e outro nos relatórios 6 e 7 e no caixa. Os outros, por tema: o valor estimado vazio que pedia o preço
quando faltava o peso (5, 6, 11 e 14); o arquivo diferente da tela (a coluna Notas dos subtotais, o CSV na virada da meia-noite e o
motivo da célula vazia: 2, 3, 7 e 8); o período do painel preso no dia em que a tela abriu (4); o pasto cadastrado depois de D na
lista de D (9); a divisão arredondada pelo quociente com ruído binário (10); a medição na conta real sem a página de 1.000 linhas e sem
a exportação (12); e o guia, que descrevia o texto que só o leitor de tela lê (13). Testes: `tests/revisao1.fase5.test.js` (13) e
`tests/ui/revisao1.fase5.test.js` (7).

**Rodada 2** (CONTRATOS 84; 9 achados, 2 altos, o mesmo defeito):

| # | Gravidade | Lente | Achado | Decisão |
|---:|---|---|---|---|
| 1 | ALTA | NÚMEROS | O custo e a receita da sanidade, da morte, do descarte e do avulso com pasto continuavam na propriedade padrão; o painel e os relatórios 11, 14 e 15 divergiam (o 83.1 só cobriu a compra e a venda) | Corrigido: `EventService.propriedadeDoFato_`, a propriedade do pasto no dia por `Timeline.lugarDoFato` (a regra do relatório 11) |
| 2 | BAIXA | EXPORTAÇÃO | O aviso da planilha temporária prometia a limpeza, que só leva o arquivo depois de 7 dias | Corrigido: o aviso diz o prazo |
| 3 | ALTA | REGRESSÕES | O mesmo do 1 (a checagem `PROPRIEDADE_DO_NEGOCIO` só olhava a compra e a venda) | Corrigido com o 1: `AuditService.conferirPropriedadeDoFato_` |
| 4 | BAIXA | REGRESSÕES | A regra única de arredondamento do 83.5 subia um quociente a menos de 5e-7 da metade | Corrigido: `Utils.dividir`, em inteiros |
| 5 | MÉDIA | INTERFACE | O cartão "Peso vivo total" não dizia o estimado nem as cabeças sem peso | Corrigido: as notas vêm do servidor |
| 6 | MÉDIA | INTERFACE | "Arquivo XLSX pronto" debaixo de uma prévia com outros filtros | Corrigido: o aviso e os filtros do arquivo |
| 7 | BAIXA | INTERFACE | Anterior e Próxima resolviam "hoje" de novo na virada do dia | Corrigido: os filtros resolvidos na página 1 |
| 8 | MÉDIA | INTERFACE | No Início, com só o "Até" mudado, o "De" mostrado era descartado | Corrigido: as duas datas vão no pedido |
| 9 | BAIXA | INTERFACE | No G4, "UA: —" sem o motivo | Corrigido: "UA: — (motivo)" |

**Rodada 3** (CONTRATOS 85; 13 achados, 1 alto):

| # | Gravidade | Lente | Achado | Decisão |
|---:|---|---|---|---|
| 1 | MÉDIA | NÚMEROS | O relatório 9 contava o início no fim do 1º dia do período; os relatórios 3 e 13, na véspera | Corrigido: `ReportSources.inicioDoPeriodo_` |
| 2 | BAIXA | NÚMEROS | As arrobas da mesma venda: 17,18 @ na margem e 17,19 @ na conferência | Corrigido: `Utils.arredondar` na margem |
| 3 | BAIXA | NÚMEROS | O rendimento padrão com 2 casas era aceito e depois recusava todo preço por arroba | Corrigido: 1 casa nas configurações |
| 4 | MÉDIA | EXPORTAÇÃO | O XLSX, o PDF e o CSV pedidos depois da meia-noite saíam de outra data que a prévia | Corrigido: `filtrosDaPrevia()` nos três |
| 5 | MÉDIA | EXPORTAÇÃO | O arquivo da base de teste era igual ao da base real | Corrigido: a marca e o prefixo `base-de-teste-` |
| 6 | BAIXA | EXPORTAÇÃO | Conserto 84.2 incompleto: a temporária fica até 8 dias, não "até 7" | Corrigido: o texto do prazo |
| 7 | ALTA | REGRESSÕES | A correção que ACRESCENTA custo a um fato sem lançamento escapava da regra da propriedade do fato | Corrigido: `mantemAPropriedade_` só com lançamento no original |
| 8 | MÉDIA | REGRESSÕES | A propriedade do custo mudava sem aviso com uma transferência no mesmo dia ou um estorno (o lugar do fim do dia) | Corrigido: `lugarDoFato` na ordem canônica do dia; o aviso `LUGAR_DO_FATO_MUDOU` |
| 9 | BAIXA | REGRESSÕES | O 84.4 trocou o custo unitário sem atualizar a verificação: a entrada gravada antes virava ERRO | Corrigido: `custoUnitarioConfere` aceita a regra de antes |
| 10 | MÉDIA | INTERFACE | O filtro Animal só oferecia os ativos | Corrigido: quem saiu, com a situação |
| 11 | MÉDIA | INTERFACE | Pastos de mesmo nome iguais no filtro e no cabeçalho | Corrigido: a propriedade entre parênteses |
| 12 | BAIXA | INTERFACE | "Tentar de novo" resolvia "hoje" de novo (caminho que o 84.3 deixou) | Corrigido: `pedir(pagina, mesma)` |
| 13 | BAIXA | INTERFACE | "Todos (todas)" na primeira opção dos filtros | Corrigido: o vazio de cada filtro |

**Rodada 4** (CONTRATOS 86; 6 achados, nenhum alto):

| # | Gravidade | Lente | Achado | Decisão |
|---:|---|---|---|---|
| 1 | MÉDIA | NÚMEROS | Conserto 85.1 incompleto: no período que começa no marco zero, o início do relatório 9 era a posição no fim do marco zero e contradizia o 13 | Corrigido: `InventoryService.rebanhoInicial`, a fonte única dos dois |
| 2 | MÉDIA | EXPORTAÇÃO | A restauração do backup era refeita pela QUOTA depois da troca do banco: duas cópias e o banco anterior errado | Corrigido: o `pedido_id` da janela; `concluirRestauracao_` |
| 3 | BAIXA | EXPORTAÇÃO | PDF da base de teste: a marca deslocava as classes do cabeçalho (regressão do 85.4) | Corrigido: `papeis` no documento |
| 4 | MÉDIA | REGRESSÕES | Desfazer uma importação de transferências mudava o lugar de um fato com lançamento sem o aviso (caminho que o 85.7 deixou) | Corrigido: `EventService.avisosLugarDoFatoSem` no desfazer |
| 5 | MÉDIA | INTERFACE | No G4 do Início, dois pastos de mesmo nome viravam uma barra | Corrigido: `PastureService.rotulo` |
| 6 | MÉDIA | INTERFACE | Conserto 85.9 incompleto: os relatórios 1, 3, 4, 15 e 17 com o pasto homônimo sem a propriedade | Corrigido com o 5, em todos os relatórios e no Financeiro |

Os testes do caminho de cada rodada: `tests/revisao2.fase5.test.js` (11) e `tests/ui/revisao2.fase5.test.js` (8);
`tests/revisao3.fase5.test.js` (11) e `tests/ui/revisao3.fase5.test.js` (6); `tests/revisao4.fase5.test.js` (11: 8 vermelhos no código
de antes e 3 controles) e `tests/ui/revisao4.fase5.test.js` (4). Mais as regressões do teste aleatório em
`tests/fase5.fuzz.regressoes.test.js`.

### 7.3 As classes que voltaram

| Classe | Rodada 1 | Rodada 2 | Rodada 3 | Rodada 4 |
|---|---|---|---|---|
| A propriedade do lançamento × o lugar dos animais no dia | 1 (1), alto | 2 (1, 3), altos | 2 (7, 8), 1 alto | 1 (4) |
| A data resolvida ("hoje") e os filtros entre a prévia, as páginas e o arquivo | 2 (3, 4) | 3 (6, 7, 8) | 2 (4, 12) | nenhum |
| O arredondamento e a divisão | 1 (10) | 1 (4) | 2 (2, 9) | nenhum |
| O início do período (relatórios 9 e 13) | nenhum | nenhum | 1 (1) | 1 (1) |
| O pasto homônimo | nenhum | nenhum | 1 (11) | 2 (5, 6) |
| O arquivo levado para fora (as notas dos subtotais, o prazo, a marca) | 2 (2, 7) | 1 (2) | 2 (5, 6) | 1 (3) |
| O valor vazio e o motivo na tela | 5 (5, 6, 8, 11, 14) | 2 (5, 9) | nenhum | nenhum |
| Outros | 3 (9, 12, 13) | nenhum | 3 (3, 10, 13) | 1 (2: a restauração) |
| **Total** | **14** | **9** | **13** | **6** |

- **A propriedade do lançamento teve achado nas quatro rodadas**, com alto nas três primeiras. Cada conserto estendeu a regra a um
  caminho: a compra e a venda; os outros fatos e a verificação; a correção que acrescenta custo e a ordem do dia; o desfazer da
  importação. É a classe mais provável de ter mais um caminho de fora. O que a sustenta hoje: uma função só para o lugar do fato
  (`Timeline.lugarDoFato`), a verificação `PROPRIEDADE_DO_NEGOCIO`, o aviso nos quatro caminhos que mudam o lugar (registro, correção,
  estorno e desfazer) e os oráculos `PR_NEGOCIO`.
- **A data resolvida teve achado nas três primeiras rodadas e nenhum na quarta**, depois de a prévia, as páginas, o "Tentar de novo"
  e os três arquivos passarem a usar os mesmos filtros resolvidos na página 1.
- **De 23% a 50% dos achados citam no título um conserto da rodada anterior**, e de 38% a 67% tocam um, pelo campo "onde". É menos
  que na convergência da Fase 4 (71% a 82%), mas o padrão se repete: o conserto cobre o caminho apontado, e a rodada seguinte acha o
  vizinho.

### 7.4 Veredito da convergência

**A última rodada terminou sem achado ALTO confirmado? Sim.** A rodada 4 teve 6 achados (5 médios e 1 baixo), todos corrigidos com teste
vermelho no código de antes. A verificação independente não refutou nem rebaixou nenhum achado nas rodadas 2 a 4: o zero não veio de
rebaixamento. Os totais caíram de 14 para 9, subiram para 13 e caíram para 6; os altos foram 1, 2, 1 e 0.

O que isso não quer dizer:
1. **Os 6 consertos da rodada 4 não foram revisados.** A orquestração para na primeira rodada sem alto. O que eles mudaram:
   - uma fonte nova do início no marco zero (`rebanhoInicial`);
   - um estado novo nas propriedades do script (`RESTAURACAO_PEDIDO:<id>`), sem limpeza e sem checagem na verificação;
   - os `papeis` do cabeçalho do PDF;
   - o aviso no desfazer da importação;
   - o rótulo único do pasto em todas as telas e relatórios.
   Pelo histórico, é provável que algum esteja incompleto. O mais largo é o rótulo, que tocou o painel, sete relatórios e o Financeiro.
2. **Uma rodada sem alto é uma amostra.** A rodada 3 teve um alto depois de uma rodada 2 com dois, e a classe da propriedade do
   lançamento teve achado em todas.
3. **Os médios da rodada 4 mexiam em número e em dado.** O 1 dava o início errado num relatório. O 2 deixava a auditoria da restauração
   com o banco anterior errado e duas cópias no Drive. O 4 deixava o custo numa propriedade e o relatório 11 noutra, sem aviso.

## 8. Riscos aceitos e pendências

**Riscos aceitos**

1. **Nada foi validado no ambiente real.** Valem as hipóteses dos fakes das fases anteriores (`CONTRATOS.md`, seção 6.5) e, na Fase 5:
   - o conversor de PDF do Google, imitado no fake pelo que o `LeitorPdf` precisa;
   - a exportação XLSX pela planilha temporária;
   - o tempo das consultas e da exportação no Sheets;
   - a tela sob demanda `Reports` no quadro do HtmlService (NV, R-31).
2. **A página inicial a 4 bytes da meta de teste** (404.476 de 404.480 bytes). O orçamento do `ui:check` (450 KB) tem folga de 56.324
   bytes, mas a meta de 395 KB de `tests/telas.sobdemanda.test.js` é a que segura a contingência do R-31. Pela conta de 73.8, voltar
   `Events` (31 KB) ou `Settings` (41 KB) ao `Index` ainda cabe nos 450 KB; as duas juntas, não. Qualquer texto a mais no Início, no
   registro de evento ou nos componentes comuns pede enxugar ou rever a meta, com a justificativa no CONTRATOS.
3. **O arredondamento da metade exata só tem teste dirigido** (CONTRATOS 83.10). O oráculo `ARREDONDAMENTO` conferiu dezenas de
   milhares de divisões nas levas, mas a metade exata com o ruído binário (o pasto de 4,4 ha, um valor da classe certa e o período só
   com ele) não saiu nas sementes aleatórias com o código de antes. A guarda dela é a prova dirigida e o teste "achado 10" de
   `tests/revisao1.fase5.test.js`. O mesmo vale para o caso de 84.4 (112.894.051 ÷ 112.500,3), coberto por `tests/revisao2.fase5.test.js`.
4. **O desempenho medido é CPU do Node** (seção 4). A medição na conta real, com a rede da Sheets API e a CPU do Apps Script, depende de
   `runPerformanceCheck` (seção 5).
5. **A propriedade do lançamento pode divergir do lugar dos animais depois do registro.** Isso acontece quando uma transferência é
   lançada depois com data de antes, um estorno ou o desfazer de uma importação muda o lugar. O app pede `LUGAR_DO_FATO_MUDOU`, e a
   verificação acusa a divergência até a correção. O lançamento não segue o lugar sozinho (decisão do dono, abaixo).
6. **Cadastro sem vigência** (da Fase 4): a posse e a área do pasto, as regras das categorias e os parâmetros são lidos como estão
   hoje também numa data passada, salvo as exceções do CONTRATOS (46, 58.6, 60). Isso vale para o painel e para os relatórios de custo
   e de patrimônio.

**Decisões do dono (registradas no CONTRATOS, sem conserto nesta fase)**

- Gravar o pasto na aplicação sanitária, para o lançamento seguir sozinho o lugar (84.8, 85.13). O `LUGAR_DO_FATO_MUDOU` cobre a
  sanidade, a reprodução, a castração e a ocorrência; a morte, o descarte e o avulso guardam o pasto.
- A base estimada do rateio da venda (`FinancialService.basesEstimadas`) segue com `Utils.arredondar`. A troca pede migrar as bases
  gravadas (84.8).
- A `ENTRADA_INICIAL` com valor de abertura e o rebanho do marco zero em mais de uma propriedade: um lançamento por propriedade ou a
  recusa do marco zero misto (84.8).
- O rendimento padrão de 2 casas gravado antes da rodada 3 não é reescrito (85.13).
- Dois pastos de mesmo nome na mesma propriedade ganham o mesmo rótulo: recusar o nome repetido ou numerar (86.9).

**Pendências técnicas**

- **A medição na conta real com `runPerformanceCheck`** (76.13): a fazer, e o JSON vai para `docs/implantacao/resultados/`.
- **O alerta de volumetria no Início** (76.13): a aba perto do limiar aparece na verificação de integridade e no estado da
  manutenção, mas ainda não na lista consolidada de `alerta.listar`.
- **A venda dentro da sequência de comandos** mediu mais CPU depois dos consertos de desempenho, sem ler aba a mais (76.13).
- **A correção que mantém a propriedade gravada** deixa a divergência à vista só na verificação; o formulário não avisa na hora (84.8).
- **`LUGAR_DO_FATO_MUDOU` fora da política de avisos** (`Config.CODIGOS_AVISO`): fica sempre como AVISA (85.13).
- **Os registros `RESTAURACAO_PEDIDO:`** nas propriedades do script se acumulam, um por restauração pela tela, sem limpeza (86.9).
- **O pedido de restauração repetido depois de outra restauração**, feita noutra janela, não volta o banco em uso. Esse caminho não sai
  da tela (86.9).
- **A lista de pastos do filtro do painel** segue a regra antiga (a propriedade quando há mais de uma), e o resumo usa o rótulo (86.9).
- **`InventoryService.somarFluxos_` soma `valor || 0`**: hoje nenhum caminho leva a uma cabeça sem valor. O oráculo
  `PAINEL5:R14_REAIS` é a guarda (80.8).
- **A cobertura da reprodução no teste aleatório**: dos oito indicadores, só a prenhez tem contagem de quantas vezes saiu com número
  (140 na passada 3); a parição, a natalidade, a desmama e o IEP são conferidos com o vazio e o motivo, sem contador próprio (82.8).
- **A segunda propriedade e o GMD medido só nas sementes novas**: as sementes fixas do `npm test` não os sorteiam; no `npm test`,
  são cobertos pelas bases fixas de `tests/fase5.fuzz.regressoes.test.js` (81.6, 82.8).
- **Lacunas do desenho para a próxima entrega que alterar `docs/fase-0/`**: a regra da parte de cada passagem no rateio por dias (07,
  3.3; 80.8); o lugar da aplicação sanitária e o da pesagem no 07, seção 9 (81.6); e o efeito do Início na contingência do R-31 (73.8).
- **Textos de tela** (79.5):
  - a ajuda de alguns parâmetros mostra referências do desenho ("(PR-02)", "(DV-17)");
  - a 360 px, sem as fontes do ambiente, os rótulos da barra de baixo quebram no meio da palavra;
  - um endereço de relatório inexistente mostra os botões de exportação;
  - o guia foi conferido no ambiente de teste, não numa conta Google nem num celular.

## 9. Veredito (09, seção 10)

```text
RELATÓRIO DE TESTES, FASE 5, 16/12/2026 (com as etapas E5.1 a E5.5, a aceitação, o guia, as três passadas do
teste aleatório e as quatro rodadas da revisão): o código de comportamento e os testes são os do commit
1e88e87, o fim do conserto da rodada 4; esta etapa só mudou documentos e não rodou commit nem push (o
ec537db, "WIP", é um salvamento automático da sessão principal, só com documentos)

1. EXECUTADO AQUI (Node)
   comando: npm test      resultado: 1.370/1.370 (890,7 s; 46 sementes fixas do teste aleatório: 1.763
             aceitos, 780 recusados, 0 falhas)
   cenários: CT-16 no fake (com o PDF lido de volta) ok | indicadores null com motivo (INDICADORES) ok |
             exportação × tela nos 17 relatórios ok | um ano pela api ok | o mapa das regras ok |
             a demonstração com o painel e os 17 relatórios ok | a cota, 2 leituras por consulta, ok |
             as Fases 1 a 4 ok
   interface (Playwright): executado, 335/335 (629,1 s; 6 sementes fixas da tela do curral e do tronco);
             página inicial 395 KB de 450 KB (404.476 bytes; a meta de teste é 404.480); Reports 21 KB e
             Financial 89 KB de 150 KB
   desempenho (CPU do Node, base de 5 anos): toda tela abaixo de 3 s, todo comando abaixo de 3,1 s
   teste aleatório: as levas finais das etapas, passadas e rodadas, 2.436 sementes, 0 falhas; as levas
             acharam 8 defeitos do sistema e 9 do próprio teste, todos consertados e fixados

2. EXECUTADO PELO DONO
   nenhum item da Fase 5 (a versão implantada é a da Fase 4, d3aaaf8)

3. A EXECUTAR NA CONTA DO DONO (nível 2)
   implantar a versão da Fase 5               PENDENTE   depois da verificação da sessão de nuvem (VERSAO.txt)
   runAcceptanceTests() ACEITACAO e DEMO      PENDENTE   relatório JSON, até completo: true
   CT-16 no nível 2                           PENDENTE   XLSX e PDF no Drive real, o PDF lido de volta
   runPerformanceCheck()                      PENDENTE   o JSON de desempenho em docs/implantacao/resultados
   painel e relatórios no celular e no PC     PENDENTE   abriu; o tempo da abertura
   as frases novas da revisão                 PENDENTE   o que apareceu na tela
   decisões do dono (seção 8)                 PENDENTE   ler e responder
   itens das Fases 1 a 4                      PENDENTE   (seção 3 de cada relatório)

4. HIPÓTESES NÃO CONFERIDAS NA PLATAFORMA
   o conversor de PDF e a exportação XLSX do Drive; o tempo das consultas e da exportação no Sheets; a tela
   sob demanda Reports no iframe (NV); as das Fases 1 a 4

5. FALHAS CONHECIDAS E DECISÃO
   nenhuma falha de teste; riscos e pendências na seção 8
   revisão: 4 rodadas, 42 achados confirmados (4 altos, 22 médios e 16 baixos), 42 corrigidos com teste do
   caminho vermelho no código de antes; nenhum refutado nem adiado; nas rodadas 2 a 4, a verificação
   independente não refutou nem rebaixou nenhum
   a última rodada (4): 0 altos, 5 médios e 1 baixo, todos corrigidos; os 6 consertos dela não foram
   revisados (seção 7.4)
   a página inicial a 4 bytes da meta de teste de 395 KB (seção 8)

6. VEREDITO
   a convergência da revisão terminou? sim — a rodada 4 terminou sem achado ALTO confirmado, e o zero não
   veio de rebaixamento (seção 7.4)
   a fase fecha? não — depende da execução na conta do dono (seção 5): implantar a versão da Fase 5, o
   CT-16 no Drive real e a medição com runPerformanceCheck; e convém uma revisão dos 6 consertos da
   rodada 4, sobretudo do rótulo único do pasto (o mais largo) e da restauração pelo pedido_id (estado
   novo nas propriedades do script); a classe da propriedade do lançamento teve achado nas quatro rodadas
```
