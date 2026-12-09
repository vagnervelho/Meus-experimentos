# Relatório da Fase 4 — Financeiro

Data: 29/11/2026 (a entrega; as execuções dela rodaram entre 28 e 29/11/2026), atualizado em 08 e 09/12/2026 com a convergência da
revisão (seção 6.6), a etapa da cota da Sheets API e o que rodou na conta do dono (seção 3). Versão do app: 0.1.0. Plano: `docs/fase-0/10-plano-de-implementacao.md`, seção 4 (entregas E4.1 a E4.7) e seção 8
(checklist). Relatório da fase anterior: `docs/RELATORIO_FASE3.md`.

## Em resumo

- **O código da Fase 4 está completo no repositório** (`erp-pecuario/src/`: 32 arquivos `.js`, 14 `.html` e o manifesto; entraram
  `Caixa`, `Rateio`, `Conciliacao`, `Custos`, `Patrimonio`, `Fechamento` e a tela `Financial`) e passou em todos os testes que rodam
  aqui, inclusive os das Fases 1 a 3: **`npm test` com 1.155 testes, 1.155 aprovados, 0 falhas** e **`npm run ui:check` com 276
  testes de navegador, 276 aprovados, 0 falhas** (execução de 08 e 09/12/2026, na etapa do relatório da convergência, sobre o código
  final da convergência da revisão, o do commit `4ec59dd`; nessa etapa só mudaram documentos). Na entrega (29/11/2026), eram 1.090 e
  258.
- O dinheiro da fazenda fica em **três visões que fecham entre si ao centavo** (07, seção 2): o caixa (o que entrou e saiu,
  realizado e previsto), o resultado gerencial por competência (do mês e do ano, por natureza e por conta) e o custo e o resultado
  por animal, com a posição no custo (o custo do rebanho ativo, os insumos em estoque, o a receber e o a pagar). A identidade do 07,
  seção 2.1, com a despesa e a receita antecipadas, é uma função pura conferida depois de todo comando dos testes de sistema, em
  cada passo do teste aleatório (contra um modelo do próprio teste) e em todo fim de mês da base de demonstração. Ao lado, o
  **patrimônio** (07, seção 7): o valor estimado do rebanho em qualquer data, com a cobertura, e o custo e o negociado, nunca
  somados. O estimado é uma leitura de referência e, por desenho (RN-087), não entra na identidade.
- Entraram o lançamento avulso e o plano de contas; a baixa (inteira, em parte, em lote, com juros e desconto), o desfazer, a
  divisão da parcela e o encontro de contas da venda; o fluxo de caixa numa data; o rateio dos custos compartilhados por cabeça,
  peso vivo, dias de permanência ou valor digitado, com re-rateio e o aviso de rateio desatualizado, e **o arrendamento de pasto
  rateado pelos dias de permanência no pasto arrendado** (o "às vezes" do dono, PR-12); o custo por animal e por pasto e o resultado
  de cada animal que saiu, por passagem pela fazenda; os preços de referência, o patrimônio e o valor de abertura pelo preço do marco
  zero, reversível; o fechamento do mês e os alertas financeiros.
- Cada comando novo passa por **um tratador só** em todo caminho (registrar, simular, retroativo, mesmo dia, corrigir, corrigir o
  substituto, estornar, importar e desfazer quando houver, base de demonstração), e o que ele grava é conferido pela mesma função
  da verificação de integridade e da trava única (`AuditService.conferirDominio_`). Todo número pedido numa data usa só os fatos até
  ela e o rateio que valia nela (o oráculo de viagem no tempo cobre cada consulta datada nova), e a correção mantém o que foi
  congelado (a tabela do CONTRATOS 50.4 passou de 23 para 34 valores: 32 na entrega, mais os parâmetros da arroba guardados na venda e
  na compra, da convergência).
- **Telas sob demanda (risco R-31).** Para dar folga à página inicial, `Events` e `Settings` também passaram a vir sob demanda. A
  página inicial tem 373 KB de 450 KB (382.417 bytes de 460.800: sobram 78.383); sob demanda, Financial 89 KB, Events 31 KB,
  Settings 41 KB, Import 48 KB, Weights 64 KB, Health 24 KB e Reproduction 67 KB, de 150 KB cada (medido em 09/12/2026). Que o
  quadro (iframe) do HtmlService rode a tela injetada continua hipótese (NV), e agora pesa também no histórico e nas configurações.
- **A versão da entrega (`7ef1dee`) foi implantada na conta do dono em 06/12/2026**, pela sessão local, num projeto de teste: o
  `setup`, o `runDiagnostics` e a base de demonstração rodaram (seção 3). A demonstração esbarrou no limite de 60 leituras por minuto
  da Sheets API, que a etapa da cota tratou (seção 6.6.4). **A versão da convergência ainda não foi implantada.** Continuam
  **PENDENTES NA CONTA DO DONO** os itens das Fases 1 a 3 e, da Fase 4: **conferir as três visões com um mês real**, **definir os
  preços de referência**, `runAcceptanceTests` no plano ACEITACAO com os 27 cenários, abrir o Financeiro, o histórico e as
  configurações no app real, e os tempos no Sheets. Pela regra de honestidade, **a Fase 4 não está fechada** até esses resultados
  chegarem.
- O **teste aleatório** rodou 7.062 sementes novas na fase (5.562 até a entrega e 1.500 nas rodadas extras e na etapa da cota),
  mais as 46 fixas, e achou 28 defeitos do sistema e 11 do próprio modelo ou oráculo, todos corrigidos e fixados em teste. A
  **revisão independente** teve seis rodadas: as três da entrega, com **24**, **22** e **17** achados (8, 5 e 2 altos), e as três da
  convergência, com **16**, **17** e **7** (2, 3 e 0 altos). São 103 no total (87 distintos, 20 altos): 102 corrigidos com teste do
  caminho conferido falhando no código de antes e 1 refutado pelo conserto (baixo, de acordo com o desenho), nenhum adiado. Nas
  rodadas 4 a 6, a verificação independente não refutou nem rebaixou nenhum (as rodadas 1 a 3 não a registraram à parte).
- **A última rodada terminou sem achado ALTO confirmado.** A rodada 6 teve 7 achados (5 médios e 2 baixos), todos corrigidos, e
  nenhum alto; a verificação não rebaixou nada para chegar a esse zero. O critério da convergência foi cumprido. Mas os 7 consertos
  da rodada 6 não passaram por outra revisão, e de 71% a 82% dos achados das rodadas 4 a 6 eram de consertos da rodada anterior. A
  classe do rateio e da passagem do animal pela fazenda numa data teve achado nas seis rodadas (alto nas quatro primeiras). Os altos
  das rodadas extras vieram de fato congelado novo sem checagem na integridade e na trava (seção 6.6.6).
- Como atualizar a implantação: `docs/GUIA_DE_IMPLANTACAO.md`, seção 11.3, com o roteiro do fechamento do mês.

## Regra de honestidade (09-plano-de-testes.md, seção 1)

Cada item deste relatório tem um de quatro estados:

| Estado | Significado |
|---|---|
| `EXECUTADO AQUI` | Rodou neste repositório; o comando e as contagens estão copiados da saída real |
| `EXECUTADO PELO DONO` | Rodou na conta do dono, com o arquivo de resultado. Desde 06/12/2026, três itens: o `setup`, o `runDiagnostics` e a base de demonstração (plano DEMO), rodados pela sessão local do dono com a versão da entrega (`7ef1dee`), com os arquivos em `docs/implantacao/resultados/` (seção 3) |
| `PENDENTE NA CONTA DO DONO` | Só pode ser executado na conta Google do dono; o roteiro está pronto |
| `NÃO SE APLICA` | Não se aplica a esta fase, com o motivo |

O nível 3 (Playwright) é `EXECUTADO AQUI` porque o navegador rodou neste ambiente. Ele roda contra um mock de `google.script.run`
ligado ao backend real do harness, não dentro do quadro (iframe) do HtmlService, e não num celular. O nível 2 (`runAcceptanceTests`)
também roda aqui, mas sobre os fakes do harness (`tests/acceptance.test.js`); com os serviços reais do Google, só na conta do dono.
Os números de etapas anteriores citados neste relatório (as levas do teste aleatório, as contagens de cada rodada) são os dos
registros dessas etapas (`docs/CHANGELOG.md`, `docs/CONTRATOS.md`); só os da seção 2, a medida da trava (seção 5, item 9) e a
confirmação da seção 6.5 foram executados na etapa da documentação da entrega (28 e 29/11/2026), e os da seção 2.0 na
etapa do relatório da convergência (08 e 09/12/2026). Os números das rodadas 4 a 6 e da cota (seção 6.6) são os dos registros
dessas etapas.

## 1. Entregas

| Entrega | O que foi entregue | Arquivos | Testes que cobrem | Estado |
|---|---|---|---|---|
| E4.1 LANCAMENTO_FINANCEIRO avulso; edição do plano de contas | O lançamento avulso (receita ou despesa fora de evento de animal) com conta de custeio, outra receita ou não operacional, parceiro, competência, período (só custeio e outra receita, a partir da data), quantidade, pasto, categoria, registro a que se refere, documento e parcelas em aberto ou "Já pago em", num tratador só (`EventService.lancamentoAvulso_`) para registrar, simular, corrigir, corrigir o substituto e estornar; as naturezas que nascem nos próprios eventos (compra e venda de animais, despesa de venda, insumo, saldo de abertura) recusadas com a tela certa (`CONTA_INVALIDA`); o arrendamento de pasto com o pasto arrendado e o arrendador obrigatórios (`PASTO_NAO_ARRENDADO`, `CAMPO_OBRIGATORIO`); o plano de contas (`conta.salvar`: criar, renomear, reordenar, desativar e reativar; o código não muda; a classificação trava depois do primeiro lançamento; a conta do sistema não se desativa; conta não se apaga) | `EventCatalog`, `EventService`, `Correcao` (`entradaAvulso_`), `FinancialService` (invariante 21), `Config` (`conta.salvar`), `AuditService`, `Api`, `Financial` (novo, sob demanda), `Settings` ("Plano de contas"), `JavaScript` | `financeiro.caixa.test.js`, `estorno.test.js`, `events.test.js`, `api.test.js`, `regras.fase4.test.js` (RN-075 e RN-076), `revisao1.fase4.telas.test.js` (achados 19 e 20), `revisao2.fase4.rateio.test.js` (achado 11), `revisao3.fase4.caixa.test.js` (achado 4), `ui/fase4.caixa.test.js` | `EXECUTADO AQUI`; plano de contas da fazenda real: `PENDENTE NA CONTA DO DONO` |
| E4.2 Parcelas: baixa, desfazer, desdobramento, encontro de contas; fluxo de caixa | `parcela.baixar` (inteira, em parte — que divide a parcela —, em lote até 200, com juros, multa e desconto; o valor pago conferido, RN-081; não antes da competência nem no futuro), `parcela.desfazerBaixa`, `parcela.desdobrar` e a prévia `parcela.simular` (extras); o encontro de contas da venda (a dedução descontada pelo comprador sai na baixa do recebimento; um recebimento só no dia de uma dedução retida; o desconto não deixa o depósito negativo); a baixa transportada pela correção (RN-046, CT-15) e a divisão do título refeita no substituto com o dia congelado; os títulos a pagar e a receber numa data (`financeiro.titulos`, extra) e o fluxo de caixa realizado e previsto por dia, semana ou mês (`financeiro.fluxoCaixa`), com os vencidos à parte e o saldo a partir do saldo inicial informado (uma observação com data); invariantes 22 a 24 | `Caixa` (novo), `EventService` (`transportarBaixas_`, `transportarDesdobramentos_`, `encontroMudado_`), `Correcao` (`PARCELAS.baixa`, `PARCELAS.desdobramento`), `FinancialService` (`tituloLivre`, `parcelas_livres`, invariantes 22 a 24), `AuditService` (`avisoDasBaixas_`, `conferirDesdobramentos_`), `Api`, `Financial` ("A pagar e a receber", baixa em lote, "Fluxo de caixa"), `Components` (`envio`, gráficos) | `financeiro.caixa.test.js`, `financeiro.lancamentos.test.js`, `acceptance.test.js` (CT-15 e FINANCEIRO), `revisao1.fase4.caixa.test.js` (achados 1, 4 e 9, 10), `revisao2.fase4.caixa.test.js` (achados 4, 5 e 7), `revisao3.fase4.caixa.test.js` (achados 1, 3 e 6, 4, 14), `fase4.fuzz.regressoes.test.js` (as parcelas gêmeas), `unitofwork.adversarial.test.js` (`parcela.baixar`, o comando-modelo das quedas), `ui/fase4.caixa.test.js`, `ui/revisao1.fase4.test.js`, `ui/revisao2.fase4.test.js` (achados 12, 14, 15 e 19), `ui/revisao3.fase4.test.js` (achados 8, 9 e 17) | `EXECUTADO AQUI`; a baixa de um título real e o fluxo com o saldo do banco: `PENDENTE NA CONTA DO DONO` |
| E4.3 RATEIO de custos compartilhados | O evento RATEIO, ativo: o lançamento (ou parte dele) dividido entre os animais por cabeça, peso vivo (o peso vigente na data-base, com o aviso do peso estimado), dias de permanência (07, seção 3.3) ou valor digitado (soma fechada, RN-071), entre os animais do registro, do rebanho, de um pasto, de uma categoria ou os escolhidos; data-base (padrão: a competência) e período (padrão: o do lançamento); base zero com o aceite e o motivo gravado; re-rateio como evento novo que vale dali em diante (as linhas antigas intactas); o rateio que vale numa data (`Repository.rateioEm`); o rateio desatualizado só como alerta; **o arrendamento de pasto rateado pelos dias de permanência no pasto arrendado, dentro do período do aluguel**; o lançamento do próprio registro só entre os animais dele e por inteiro; a composição da base por dias gravada (quem saiu e voltou); invariante 25 | `Rateio` (novo), `Repository` (`rateioEm`, `alocacoesEm`, `versaoQueVale`, `alocacoesDaCadeia`), `EventCatalog` (RATEIO, `mostrar_se`), `EventService` (`rateio_`, `rateiosDependentes`, `rateioDoEstorno_`), `Correcao` (`RATEIO.bases`, `RATEIO.descricao`), `FinancialService` (invariante 25, `conferirMaiorResto_`), `AuditService`, `ImportService` (o desfazer com o rateio dependente), `TestRunner` (CT-13 inteiro), `Financial`, `Events`, `Components` | `financeiro.rateio.test.js`, `acceptance.test.js` (CT-13 com os 1.000 sorteios), `estorno.test.js`, `import.manejo.test.js`, `fase4.fuzz.regressoes.test.js`, `revisao1.fase4.rateio.test.js`, `revisao2.fase4.rateio.test.js`, `revisao3.fase4.rateio.test.js`, `ui/fase4.rateio.test.js` | `EXECUTADO AQUI`; o arrendamento real rateado num mês com o gado entrando e saindo do pasto: `PENDENTE NA CONTA DO DONO` |
| E4.4 Custos por animal e por pasto; resultado por animal | `financeiro.custosAnimal`: numa data D, o custo de cada animal por passagem pela fazenda (aquisição, sanitário, alimentação com manutenção e arrendamento de pasto, adicionais, custo acumulado, custeio por dia, receita, despesas de venda, resultado de quem saiu e margem por arroba, esta rotulada estimada quando o rendimento é estimado), o detalhe de um animal com o critério de cada valor, e o custo por pasto (posse, alocado e sem alocar, animais-dia, R$/ha, R$/animal-dia); totais como indicadores (sem valor, com o motivo, em vez de zero); o bloco H da ficha pela mesma conta | `Custos` (novo), `Conciliacao` (`passagemNaLista`, `alocadasEm`, `partesPorDias`), `AnimalService` (bloco H), `Timeline`, `HealthService` (`custoSanitario` pela regra única), `Api`, `Financial` (Custos), `Animals` | `financeiro.custos.test.js`, `financeiro.resultado.test.js` (CT-19 por animal), `animals.test.js`, `revisao1.fase4.telas.test.js` (achado 7), `revisao2.fase4.rateio.test.js` (achados 1 e 2, 8, 17), `revisao2.fase4.telas.test.js` (achado 13), `revisao3.fase4.telas.test.js` (achado 5), `revisao3.fase4.rateio.test.js` (achado 2), `ui/fase4.custos.test.js`, `ui/revisao1.fase4.test.js` | `EXECUTADO AQUI`; o custo de um lote real conferido pelo dono: `PENDENTE NA CONTA DO DONO` |
| E4.5 Resultado gerencial por competência; conciliação com o caixa | `financeiro.resultado`: o ano ou um mês, por natureza e por conta, com o caixa ao lado, o custeio não alocado, o que ficou fora do resultado, os estoques no custo, a ponte de cada mês e a identidade acumulada; `financeiro.conciliacao` (extra, só consulta); **a identidade das três visões do 07, seção 2.1, como função pura** (`Conciliacao.identidade`), com despesa antecipada e receita antecipada, conferida no fim de cada mês e no período depois de todo comando dos testes de sistema, em cada passo do teste aleatório (contra um modelo do teste) e em todo fim de mês da base de demonstração; a perda de insumo como custeio não alocado | `Conciliacao` (novo), `FinancialService` (lista e detalhe dos lançamentos), `EventService` (a perda do insumo), `Api`, `Financial` (Lançamentos, Resultado) | `conciliacao.test.js`, `financeiro.resultado.test.js` (CT-19 inteiro, também depois de estornar a venda), `apoio-ct19.js`, `financeiro.lancamentos.test.js`, `jornada.fase4.test.js`, `acceptance.test.js` (CT-19, CT-03 passo 4 e a demonstração), `revisao2.fase4.caixa.test.js` (achado 7), `revisao2.fase4.telas.test.js` (achado 18), `ui/fase4.custos.test.js` | `EXECUTADO AQUI`; **as três visões conferidas com um mês real: `PENDENTE NA CONTA DO DONO`** |
| E4.6 TABELA_PRECOS e patrimônio | `preco.salvar` (o preço de referência por animal, por categoria ou geral, por cabeça, kg vivo ou arroba, com a vigência; só inserção; o rendimento gravado na linha); `financeiro.patrimonio` (extra): o valor estimado em qualquer data, cabeças × peso vigente × preço vigente pela ordem do 07, seção 7, com a cobertura ("N com pesagem recente, N com peso estimado, N sem valor de referência"), por categoria, por pasto e por animal, e ao lado, nunca somados, o custo do rebanho ativo e o negociado nas vendas; a série mensal sem tabela de retratos; o valor de abertura do rebanho inicial pelo preço do marco zero, no próprio registro e em massa (`preco.aplicarAbertura`, `preco.simularAbertura`), auditado e reversível | `Patrimonio` (novo), `EventService` (`abertura_`, `aberturaPelaTabela_`, `planejarCorrecao`), `EventCatalog` (`valor_abertura_origem`), `Correcao` (`ENTRADA_INICIAL.valor_tabela`), `AuditService` (`conferirPrecos_`), `Api`, `Financial` (Patrimônio) | `patrimonio.test.js`, `acceptance.test.js` (PATRIMONIO: 085 a 087), `revisao1.fase4.telas.test.js` (achados 16 e 23), `revisao2.fase4.telas.test.js` (achado 20), `revisao3.fase4.telas.test.js` (achado 11), `ui/fase4.patrimonio.test.js`, `ui/revisao1.fase4.test.js` | `EXECUTADO AQUI`; **os preços de referência da fazenda: `PENDENTE NA CONTA DO DONO`** |
| E4.7 Bloqueio de período; alertas financeiros | O fechamento do mês como comando auditado (`financeiro.fechamento`, extra: fechar e reabrir com a justificativa, cumulativo; o parâmetro `fin_bloqueio_ate` gravado direto passa pela mesma regra) e a consulta dos meses (`financeiro.periodos`, extra); a política do período fechado (PERIODO_BLOQUEADO com justificativa) em todo caminho pela trava única: lançamento, baixa, divisão, rateio, preço, valor de abertura e, desde as revisões, também o registro sem lançamento que muda número fechado (morte, pesagem, nascimento, entrada sem valor), os parâmetros (saldo inicial do caixa, arroba) e a correção de cadastro; os alertas calculados na leitura (vencidos, a vencer, saldo projetado negativo, rateio desatualizado, lançamento sem conta) no Início e no Financeiro | `Fechamento` (novo), `Config`, `AuditService` (`avisoDoRebanho_`, `avisoDosParametros_`, `avisoDosPrecos_`), `UnitOfWork` (`avisosDaTravaAntecipados_`), `Caixa` (`alertas`, `projecao`), `InventoryService` (`alerta.listar`), `Api`, `Financial` (Alertas, Fechamento), `Dashboard`, `Settings` | `financeiro.fechamento.test.js`, `config.test.js`, `acceptance.test.js` (FINANCEIRO: o caso 082 de 09, seção 4.1), `revisao1.fase4.rateio.test.js` (achados 2, 11, 12 e 17), `revisao2.fase4.rateio.test.js` (achado 6), `revisao3.fase4.telas.test.js` (achados 7, 11 e 12), `fase2.fuzz.regressoes.test.js` (semente 12400018), `ui/fase4.fechamento.test.js`, `ui/revisao2.fase4.test.js` (achado 19) | `EXECUTADO AQUI`; o fechamento do primeiro mês real: `PENDENTE NA CONTA DO DONO` |
| Transversal: folga na página inicial e telas sob demanda (R-31) | `Events` e `Settings` saíram da página inicial e vêm sob demanda (módulos EVENTOS e CONFIGURACOES); o registro de evento continua na página inicial; o `Financial` nasce sob demanda; a meta de 380 KB da página inicial virou asserção de teste | `EventCatalog`, `Api` (`TELAS_SOB_DEMANDA`), `Index`, `scripts/ui-check.js` | `telas.sobdemanda.test.js`, `interface.test.js`, `ui/fase4.base.test.js`, `ui/sobdemanda.test.js`, `ui/interface.test.js` | `EXECUTADO AQUI`; a injeção no iframe real: `PENDENTE NA CONTA DO DONO` (NV) |
| Transversal: aceitação, demonstração, jornada e regras | `runAcceptanceTests` com os 4 cenários novos (CT-15, CT-19, FINANCEIRO, PATRIMONIO), o CT-03 inteiro e o CT-13 com os sorteios (27 cenários no total); a base de demonstração com o ano financeiro e as baixas de toda a demonstração (577 comandos, nenhuma recusa nem aviso aceito), conferida pelo servidor no fim (a conciliação em todo fim de mês); a jornada de um ano só pela `api()`; o mapa RN-075 a RN-087 → teste | `TestRunner`, `Caixa` | `acceptance.test.js`, `jornada.fase4.test.js`, `regras.fase4.test.js`, `regras.fase2.test.js`, `regras.fase3.test.js` | `EXECUTADO AQUI` (fakes); na conta: `PENDENTE NA CONTA DO DONO` |
| Transversal: trava, correção e teste aleatório | Cada fato novo conferido por `AuditService.conferirDominio_` (a mesma função da verificação e da trava); a tabela da correção (CONTRATOS 50.4) de 23 para 32 valores; o teste aleatório com o gerador e o oráculo de cada comando novo, o modelo independente das três visões, a viagem no tempo com os grupos do financeiro (`conc`, `lanc`, `fluxo`, `tit`, `res`, `resD`, `custo`, `custoA`, `custoP`, `pat`) e o oráculo da correção (b1 a b4) com os lançamentos e eventos novos | `AuditService`, `UnitOfWork`, `Correcao`; `tests/apoio-fuzz.js`, `tests/apoio-oraculos.js`, `tests/apoio-sistema.js`, `tests/apoio-eventos.js` | `fase2.fuzz.test.js` (46 sementes fixas), `fase4.fuzz.regressoes.test.js`, `fase2.fuzz.regressoes.test.js`, `fase3.fuzz.regressoes.test.js`, `correcao.contrato.test.js`, `convergencia2.r2.test.js`, `unitofwork.adversarial.test.js` | `EXECUTADO AQUI` |
| Transversal: três rodadas de revisão | 63 achados (15 altos), todos corrigidos com teste do caminho conferido falhando no código de antes | ver seção 6 | `revisao1.fase4.*`, `revisao2.fase4.*`, `revisao3.fase4.*` (servidor e `ui/`) | `EXECUTADO AQUI` |
| Transversal: convergência da revisão (rodadas 4 a 6) e a cota da Sheets API | 40 achados (5 altos; a última rodada sem alto): 39 corrigidos com teste do caminho conferido falhando no código de antes e 1 refutado (baixo, de acordo com o desenho). Entre as rodadas 5 e 6, a etapa da cota (CONTRATOS 69), achada na implantação da entrega na conta do dono | seção 6.6; CONTRATOS 67 a 70 | `revisao4.fase4.*`, `revisao5.fase4.*`, `revisao6.fase4.*` (servidor e `ui/`), `cota.test.js`, `cota.orcamento.test.js` | `EXECUTADO AQUI`; a cota na conta real com a versão nova: `PENDENTE NA CONTA DO DONO` |

## 2. Resultados dos testes executados aqui

### 2.0 A execução da etapa do relatório da convergência (08 e 09/12/2026)

Ambiente: Node 22.23.4 (Linux, 4 núcleos), Playwright 1.63.0 com Chromium. As execuções rodaram sobre o código final da convergência
da revisão: o `src/` e os testes do commit `4ec59dd` (o fim do conserto da rodada 6). Ordem: o `npm test` completo (das 23:26 às
23:47 de 08/12, UTC); o `npm run ui:check`, logo depois (até as 00:00 de 09/12), sem outro processo de teste ao lado; e os 11
arquivos novos desde a entrega, cada um num processo próprio (09/12). Durante as execuções só mudaram este relatório e o
`CHANGELOG`, que nenhum teste lê (nenhum arquivo de `tests/`, `scripts/` ou `src/` os cita). O commit `ebddbe7` ("WIP"), um
salvamento automático do fluxo de trabalho feito durante o `ui:check`, levou só documentos; o `src/` e os testes continuam os do
`4ec59dd` (`git diff 4ec59dd` fora de `docs/` vazio).

| Suíte | Arquivos | Testes | Aprovados | Falhas | Cancelados | Pulados | Duração |
|---|---:|---:|---:|---:|---:|---:|---|
| `npm test` (`node --test tests/*.test.js`) | 115 | 1.155 | 1.155 | 0 | 0 | 0 | 1.295,7 s (21 min 36 s de relógio) |
| `npm run ui:check`, parte Playwright (`tests/ui/*.test.js`) | 43 | 276 | 276 | 0 | 0 | 0 | 783,7 s (13 min 4 s de relógio com a parte estática) |
| `npm run ui:check`, parte estática | 14 páginas `.html` | — | verde | 0 | — | — | — |

- Saída do `npm test`: `# tests 1155 · # pass 1155 · # fail 0 · # cancelled 0 · # skipped 0 · # todo 0`, saída 0. As 46 sementes
  fixas do teste aleatório, dentro dele: `FUZZ: 46 sementes × 60 passos: 1773 aceitos, 782 recusados, 0 falhas`, iguais às da
  entrega.
- Saída do Playwright: `# tests 276 · # pass 276 · # fail 0 · # cancelled 0 · # skipped 0 · # todo 0`, saída 0, com as 6 sementes
  fixas da tela do curral e do tronco.
- Parte estática, pela linha do `ui:check`: 14 arquivos `.html` conferidos (a página inicial montada pelo `doGet` e as telas sob
  demanda), sem recurso externo e dentro do orçamento; página inicial montada com 373 KB de 450 KB; sob demanda, Import 48 KB,
  Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 89 KB, Events 31 KB e Settings 41 KB, de 150 KB cada. Em bytes, pelas
  mesmas funções (`doGet` e `sistema.tela` pelo harness): a página inicial tem **382.417 bytes** (373 KB) de 460.800, e sobram **78.383** (82.022 na entrega). Sob demanda, de 153.600 cada: Financial
  91.405 (85.545 na entrega), Weights 65.950, Reproduction 68.246, Import 49.584, Settings 41.948, Events 31.328 e Health 25.078.
- Pelos registros das etapas da convergência, o fim de cada uma deu, em testes de Node e de navegador: rodada 4, 1.103 e 263; rodada
  5, 1.123 e 266; a cota, 1.145 e 267; rodada 6, 1.155 e 276.

Os arquivos novos desde a entrega, cada um rodado sozinho nesta etapa, depois do `ui:check` (`node --test <arquivo>`; os de
navegador com `--test-concurrency=1`, como o `ui:check` roda):

| Arquivo | Testes | Aprovados | Falhas | O que cobre |
|---|---:|---:|---:|---|
| `tests/revisao4.fase4.rateio.test.js` | 6 | 6 | 0 | Rodada 4: o trecho da composição fora de passagem em D é custeio não alocado; a composição gravada diferente da refeita deixa o rateio desatualizado; a trava compara as passagens encerradas no mês fechado |
| `tests/revisao4.fase4.periodo.test.js` | 5 | 5 | 0 | Rodada 4: o período fechado e o tempo pelo cadastro (a categoria nova, o bloco importado com pesagem do histórico, a margem por arroba de venda passada, a posse e a área do pasto) |
| `tests/revisao5.fase4.arroba.test.js` | 9 | 9 | 0 | Rodada 5: `parametros_arroba` na integridade e na trava (a forma, a cadeia da correção, o valor pela AUDITORIA); a venda gravada antes dos parâmetros; a compra por arroba |
| `tests/revisao5.fase4.periodo.test.js` | 4 | 4 | 0 | Rodada 5: os animais-dia e o R$ por animal-dia, o patrimônio por categoria e o custo e o patrimônio por pasto no mês fechado |
| `tests/revisao5.fase4.rateio.test.js` | 7 | 7 | 0 | Rodada 5: a parte sem passagem como sem alocar (ficha, custo do animal, detalhe do lançamento); o rateio por dias sem a composição; a data do alocado na lista |
| `tests/revisao6.fase4.rateio.test.js` | 10 | 10 | 0 | Rodada 6: o rateio antigo do escopo CATEGORIA pelos dias de presença; cada trecho da composição repartido pelos dias em D |
| `tests/cota.test.js` | 18 | 18 | 0 | Cota: a nova tentativa só para a recusa de cota, os tetos da espera, o código QUOTA no cliente, o reenvio com a mesma chave |
| `tests/cota.orcamento.test.js` | 2 | 2 | 0 | Cota: o orçamento medido de leituras e gravações da Sheets API por comando |
| `tests/ui/revisao4.fase4.test.js` | 5 | 5 | 0 | Rodada 4, pela tela: o "Motivo da mudança" da categoria e do pasto como a justificativa do aviso do mês fechado |
| `tests/ui/revisao5.fase4.test.js` | 3 | 3 | 0 | Rodada 5, pela tela: os valores do Financeiro sem quebra a 1280 px; a data do "Sem alocar"; a ficha com a parte sem passagem |
| `tests/ui/revisao6.fase4.test.js` | 9 | 9 | 0 | Rodada 6, pela tela: o alocado em D no detalhe do lançamento; o custo do animal numa data passada; a espera da cota nas consultas; a frase da margem a 1280 px |

Somam 61 testes de Node e 17 de navegador, todos aprovados (em segundos de relógio, sozinhos: `cota.test.js` 88 e
`ui/revisao5.fase4.test.js` 132; os outros, até 7). Da entrega para cá, o `npm test` passou de 1.090 para 1.155 testes (+65) e o
Playwright de 258 para 276 (+18); os outros 4 de Node e o outro de navegador estão em arquivos que já existiam.

As tabelas por arquivo das seções 2.1 e 2.2 são as da entrega (29/11/2026, 1.090 e 258 testes) e não foram refeitas. As expectativas
mudadas de propósito em arquivos que já existiam estão no `CHANGELOG` de cada rodada e no CONTRATOS, seções 67 a 70.

### 2.0.1 A execução da entrega (28 e 29/11/2026)

Ambiente: Node 22.23.4 (Linux, 4 núcleos), Playwright 1.63.0 com Chromium. As execuções desta parte e das seções 2.1 a 2.3 são de 28 e
29/11/2026, na etapa da documentação da entrega ("esta etapa", nelas), sobre o código final da fase: o `src/` e os testes do commit
`21b6330` (o último salvamento automático da orquestração, no conserto da rodada 3); nesta etapa só mudaram documentos. Ordem: o
`npm test` completo, antes de mexer em documento; as mudanças nos documentos que os testes leem (`CONTRATOS.md` e os da
`docs/fase-0/`); o `npm run ui:check`, sozinho; o `npm test` completo de novo (a execução final), com a primeira metade da leva de
confirmação do teste aleatório ao lado; cada arquivo de Node novo ou alterado num processo próprio, com a segunda metade da leva ao
lado; cada arquivo de navegador novo ou alterado, sozinho; e a medida da trava (`npm run trava:medir`), sozinha. Depois disso só
mudaram documentos que nenhum teste lê (este relatório, o
`CHANGELOG`, o guia e o `README`). Os salvamentos automáticos da orquestração durante esta etapa (do `7a4a6a4` em diante) levaram
só documentos; o `src/` e os testes são os mesmos do `21b6330`. Pelos registros das etapas, o fim de cada uma deu, em testes de Node e de
navegador:
- BASE: 926 e 217;
- E4.1 e E4.2: 943 e 224;
- E4.3: 962 e 227;
- E4.4 e E4.5: 978 e 231;
- E4.7: 1.006 e 240; E4.6: 1.007 e 240;
- aceitação: 1.013 e 240;
- passadas 1, 2 e 3 do teste aleatório: 1.021, 1.026 e 1.031, e 240;
- rodadas 1, 2 e 3 da revisão: 1.050 e 246, 1.069 e 254, 1.090 e 258.

### 2.1 Nível 1 — `npm test` (`node --test tests/*.test.js`)

Saída da execução final: `# tests 1090 · # pass 1090 · # fail 0 · # cancelled 0 · # skipped 0 · # todo 0` (duração 1.473,0 s; 24 min
33 s de relógio). Ao lado, num processo, rodava a primeira metade da leva de confirmação do teste aleatório (seção 6.5). As 46
sementes fixas do teste aleatório, com 60 passos cada, deram: `FUZZ: 46 sementes × 60 passos: 1773 aceitos, 782 recusados, 0
falhas` (na Fase 3, 23 sementes: 831 aceitos e 440 recusados). As sementes fixas exigem também que cada oráculo novo confira algo.
A primeira execução desta etapa, antes das mudanças nos documentos que os testes leem, deu o mesmo: 1.090 de 1.090, 0 falhas
(1.124,8 s; 18 min 45 s, sozinha), com as sementes fixas iguais (1.773 aceitos, 782 recusados).

Contagem por arquivo nesta etapa:
- **Os 44 arquivos da tabela abaixo rodaram cada um sozinho**, num processo próprio (`node --test <arquivo>`), depois de todas as
  mudanças de documento desta etapa: os 20 novos e os 22 alterados desde o relatório da Fase 3 (commit `8e1f0f9`), mais `static` e
  `revisao4.interface`, que não mudaram mas leem o `CONTRATOS.md` e o desenho mudados nesta etapa. Resultado: **44 arquivos, 467 testes, 467 aprovados, 0
  falhas**, todos com saída 0 (dois arquivos de cada vez, com a segunda metade da leva de confirmação do teste aleatório ao lado;
  1.282 s de relógio no todo; o tempo de cada um está na tabela).
- **A contagem de todos os 107 arquivos** foi tirada também sem rodar os corpos: um registrador no lugar de `node:test` conta os
  `test()` de cada arquivo. A soma, 1.090, é a da suíte; na Fase 3, o mesmo registrador dá 914 nos 87 arquivos de então.
- Dos 22 alterados, 6 ganharam testes (`convergencia2.r2` 12 → 13, `estoque` 6 → 7, `estorno` 44 → 46, `fase2.fuzz.regressoes` 13 →
  14, `import.manejo` 10 → 11, `unitofwork.adversarial` 59 → 62); os outros 16 mudaram sem mudar a contagem (o catálogo da Fase 4,
  o menu, as rotas entregues, o nome do teste de aceitação, o aviso do período fechado que a regra nova pede). Cada ajuste está no
  `CHANGELOG` e não afrouxa o que o teste confere.
- Os apoios que mudaram (`apoio-fuzz`, `apoio-oraculos`, `apoio-sistema`, `apoio-eventos`) e o novo `apoio-ct19` só são usados pelos
  testes e não declaram teste.

A soma confere com o total da suíte: 914 da Fase 3 + 167 dos 20 arquivos novos + 9 a mais em 6 alterados = 1.090.

**Arquivos novos ou alterados na Fase 4, e os dois que leem os documentos desta etapa** (cada um rodado sozinho):

| Arquivo | Testes | Aprovados | Falhas | Tempo (s) | O que cobre |
|---|---:|---:|---:|---:|---|
| `tests/acceptance.test.js` | 6 | 6 | 0 | 427 | Os cenários do `runAcceptanceTests` no fake, nas duas ordens de carga: os 27 das Fases 1 a 4 (com CT-15, CT-19, FINANCEIRO, PATRIMONIO, o CT-03 inteiro e o CT-13 com os sorteios); a retomada, a falha relatada e a base de demonstração completa com o ano financeiro e `demonstracao.financeiro` (a conciliação em todo fim de mês) (alterado) |
| `tests/animals.test.js` | 10 | 10 | 0 | 2 | Lista, ficha A a J (o bloco H pela conta do custo por animal), árvore, edição, animal externo (alterado) |
| `tests/api.test.js` | 14 | 14 | 0 | 1 | Envelope, guarda de dono, roteador, carga condicional (o catálogo da Fase 4), as rotas da Fase 4 entregues e as de fase futura (alterado) |
| `tests/conciliacao.test.js` | 11 | 11 | 0 | 4 | A identidade das três visões como função pura: o caso do 07, seção 2.2, mês a mês e nas três datas; o arrendamento anual da 1.1; a parte até o dia; o que a identidade acusa; a regra de tempo; a ponte e o demonstrativo; 400 bases sorteadas; o desempate da competência por período (novo) |
| `tests/config.test.js` | 8 | 8 | 0 | 1 | Parâmetros, listas, categorias e parceiros; `fin_bloqueio_ate` pela regra do fechamento, com a justificativa (alterado) |
| `tests/convergencia2.r2.test.js` | 13 | 13 | 0 | 3 | Rodada 2 da segunda convergência da Fase 3; na E4.4, o contrato da certeza apagada junto com o dado (semente 9980092) (alterado: 12 → 13) |
| `tests/correcao.contrato.test.js` | 3 | 3 | 0 | 1 | A tabela B do CONTRATOS (seção 50.4) igual à do código: 32 valores, 18 COPIA, 8 DERIVADO e 6 REGRA (lê o `CONTRATOS.md` desta etapa) (alterado) |
| `tests/estoque.test.js` | 7 | 7 | 0 | 2 | ESTOQUE e PRODUTOS; na Fase 4, o produto que sai na correção da entrada (o aviso do saldo) e a perda do insumo como custeio não alocado (alterado: 6 → 7) |
| `tests/estorno.test.js` | 46 | 46 | 0 | 9 | Estorno e substituição de todo tipo ativo, agora com o lançamento avulso e o RATEIO (alterado: 44 → 46) |
| `tests/events.test.js` | 21 | 21 | 0 | 3 | Catálogo (`FASE_ATUAL` 4; o lançamento financeiro e o rateio ativos; os módulos e o menu), entradas, estorno e correção (alterado) |
| `tests/fase2.fuzz.regressoes.test.js` | 14 | 14 | 0 | 14 | As sequências mínimas das passadas das Fases 1 e 2; o parâmetro do fechamento com a justificativa; a semente 12400018 (o desfazer da importação de mortes num mês fechado) (alterado: 13 → 14) |
| `tests/fase2.fuzz.test.js` | 2 | 2 | 0 | 774 | Teste aleatório de todos os comandos das Fases 1 a 4 pela `api()`: 46 sementes fixas × 60 passos (1.773 aceitos, 782 recusados, 0 falhas), com a cobertura mínima de cada tipo e de cada oráculo; e o registro (todo tipo ativo tem gerador e oráculo, todo importável tem arquivo) (alterado) |
| `tests/fase3.fuzz.regressoes.test.js` | 3 | 3 | 0 | 3 | As sequências mínimas das falhas do modelo das Fases 1 a 3; o parâmetro do fechamento com a justificativa (alterado) |
| `tests/fase4.fuzz.regressoes.test.js` | 19 | 19 | 0 | 15 | O modelo das três visões contra os números do 07 e as sequências mínimas das falhas das três passadas e das rodadas (o DIRETO parcial, o parto corrigido depois da data-base, o valor digitado sem mudança, a compra antiga importada, o registro referido corrigido e estornado, o re-rateio com animal anulado, o rateio substituído da cadeia, a troca de brinco, a bezerra nascida antes do marco zero, as parcelas gêmeas) (novo) |
| `tests/financeiro.caixa.test.js` | 15 | 15 | 0 | 4 | O avulso, o plano de contas, a baixa (inteira, em parte, em lote, juros, desconto, encontro de contas), o desfazer, a divisão, o transporte na correção, o fluxo e os títulos numa data, o CT-15 inteiro e as invariantes 21 a 24, por todos os caminhos (novo) |
| `tests/financeiro.custos.test.js` | 8 | 8 | 0 | 3 | O custo por animal numa data, o detalhe, o custo por pasto, o CT-19 por animal, o bloco H e a cria nascida antes do marco zero (semente 9700001) (novo) |
| `tests/financeiro.fechamento.test.js` | 14 | 14 | 0 | 4 | O comando do mês e as recusas, a auditoria, o parâmetro pela mesma regra, a tela dos meses, nenhum número mudado, a política em cada caminho com BLOQUEIA e IGNORA, os alertas por todo caminho, as rotas e a confirmação única (lê o `CONTRATOS.md`) (novo) |
| `tests/financeiro.lancamentos.test.js` | 4 | 4 | 0 | 1 | As rotas da lista, do detalhe e da conciliação por todo caminho que grava lançamento, e a regra de tempo (novo) |
| `tests/financeiro.rateio.test.js` | 19 | 19 | 0 | 5 | RATEIO: o CT-13 (a a f e os 1.000 sorteios), os critérios × escopos, a data-base, a base zero, o re-rateio, o estorno, o arrendamento pelos dias, a dependência, o período fechado e o número numa data (novo) |
| `tests/financeiro.resultado.test.js` | 4 | 4 | 0 | 2 | O CT-19 inteiro pela api (também depois de estornar a venda), o resultado do ano e do mês e a ponte (novo) |
| `tests/import.manejo.test.js` | 11 | 11 | 0 | 4 | Importação de manejo; o desfazer com o consumo importado re-rateado por um rateio de fora (DEPENDENTE) (alterado: 10 → 11) |
| `tests/interface.test.js` | 8 | 8 | 0 | 0 | Página do `doGet` (compactada, sem as telas sob demanda — agora também sem Events e Settings), sintaxe, contraste, alvos de toque, regras estáticas (alterado) |
| `tests/jornada.fase3.test.js` | 1 | 1 | 0 | 5 | Um ano de manejo só pela `api()` contra o modelo; o custo sanitário do período com a perda das doses como custeio não alocado (alterado) |
| `tests/jornada.fase4.test.js` | 1 | 1 | 0 | 6 | Um ano financeiro só pela `api()`, com o relógio andando, contra um modelo independente: o caixa, o resultado e os termos da identidade em cada fim de mês, o fluxo, o resultado do ano com a ponte, o resultado de cada animal, o patrimônio mensal e a conciliação que não muda com os fatos de depois (novo) |
| `tests/patrimonio.test.js` | 14 | 14 | 0 | 3 | Os exemplos do 03a e do 07, a cobertura, P9, `preco.salvar`, a regra de tempo, os três rótulos, o valor de abertura (registro, correção, em massa, desfazer), o período fechado, a importação em blocos e a integridade da tabela de preços (novo) |
| `tests/regras.fase2.test.js` | 8 | 8 | 0 | 1 | Mapa RN → teste das Fases 1 e 2 (o nome do teste de aceitação das Fases 1 a 4) (alterado) |
| `tests/regras.fase3.test.js` | 5 | 5 | 0 | 1 | Mapa RN-049 a RN-066 → teste (o nome do teste de aceitação) (alterado) |
| `tests/regras.fase4.test.js` | 2 | 2 | 0 | 0 | O mapa RN-075 a RN-087 → teste, verificável, com os casos de 09, seção 4.1, e os testes da Fase 4 de 09, seção 8; RN-075 e RN-076 nos comandos da Fase 4 (lê o `05-regras-de-negocio.md` desta etapa) (novo) |
| `tests/revisao1.fase4.caixa.test.js` | 3 | 3 | 0 | 2 | Rodada 1 da revisão: achados 1, 4 e 9, 10 (novo) |
| `tests/revisao1.fase4.rateio.test.js` | 8 | 8 | 0 | 2 | Rodada 1 da revisão: achados 2, 3 e 5, 6, 8, 11 e 17, 12, 18 (novo) |
| `tests/revisao1.fase4.telas.test.js` | 8 | 8 | 0 | 2 | Rodada 1 da revisão: achados 7, 13, 14, 15, 16 e 23, 19 e 20, 22, 24 (lê o `CONTRATOS.md`) (novo) |
| `tests/revisao2.fase4.caixa.test.js` | 5 | 5 | 0 | 3 | Rodada 2 da revisão: achados 4 (dois caminhos), 5 e 7 (dois caminhos) (novo) |
| `tests/revisao2.fase4.rateio.test.js` | 10 | 10 | 0 | 2 | Rodada 2 da revisão: achados 1 e 2, 6, 8, 9, 10, 11 e 17 (novo) |
| `tests/revisao2.fase4.telas.test.js` | 3 | 3 | 0 | 2 | Rodada 2 da revisão: achados 13, 18 e 20 (novo) |
| `tests/revisao3.fase4.caixa.test.js` | 5 | 5 | 0 | 2 | Rodada 3 da revisão: achados 1, 3 e 6, 4 e 14 (novo) |
| `tests/revisao3.fase4.rateio.test.js` | 8 | 8 | 0 | 2 | Rodada 3 da revisão: os cinco caminhos do achado 2, e os achados 10, 13 e 15 (novo) |
| `tests/revisao3.fase4.telas.test.js` | 6 | 6 | 0 | 1 | Rodada 3 da revisão: achados 5, 7 (três caminhos), 11 e 12 (novo) |
| `tests/revisao4.interface.test.js` | 7 | 7 | 0 | 2 | Rodada 4 da Fase 2, INTERFACE E REGRAS (lê o `CONTRATOS.md` desta etapa) (sem mudança) |
| `tests/revisao5.interface.test.js` | 4 | 4 | 0 | 0 | Rodada 5 da Fase 2; o rebanho montado no período fechado agora com o aviso aceito e a justificativa (alterado) |
| `tests/static.test.js` | 19 | 19 | 0 | 2 | Lint de camadas, superfície pública, rotas (as extras com contrato), includes (lê o `CONTRATOS.md` e o `01-arquitetura.md` desta etapa) (sem mudança) |
| `tests/telas.sobdemanda.test.js` | 6 | 6 | 0 | 1 | `sistema.tela`, a página inicial (até 380 KB) e cada tela no orçamento, Events e Settings sob demanda, catálogo × arquivos × `Index` (alterado) |
| `tests/telas.test.js` | 7 | 7 | 0 | 1 | Rotas acrescentadas pelas telas e regras puras do cliente; a conversão de cada linha do Registro com o cabeçalho (o modo do valor de abertura) (alterado) |
| `tests/unitofwork.adversarial.test.js` | 62 | 62 | 0 | 773 | Morte depois de cada escrita, agora também em `parcela.baixar` (o comando-modelo das quedas da Fase 4) nas três primitivas, nas portas e nos subconjuntos densos (alterado: 59 → 62) |
| `tests/venda.test.js` | 15 | 15 | 0 | 2 | VENDA; o rebanho montado no período fechado agora com o aviso aceito e a justificativa (alterado) |
| **Soma** | **467** | **467** | **0** | | |

**Arquivos sem mudança desde a Fase 3** (passaram na suíte completa; a descrição de cada um está em `docs/RELATORIO_FASE3.md`, seção
2.1, ou em `docs/RELATORIO_FASE2.md`): `anexos` (9), `cliente.naocalcula` (3), `compra` (14), `convergencia2.r1` (12),
`correcao.regressoes` (21), `database` (21), `fase2.adversarial` (11), `files` (5), `financeiro` (8), `graficos` (6), `harness` (25),
`identificacao` (10), `import.eventos` (7), `import` (9), `integrity.fase2` (11), `integrity` (7), `inventory` (4), `jornada.fase1`
(1), `jornada.fase2` (1), `lotacao` (14), `maintenance` (5), `manejo` (4), `movimentos` (12), `nascimento` (16), `pastures` (7),
`pesagem.desempenho` (10), `pesagem` (12), `regras.fase1` (13), `repository` (10), `reproducao.indicadores` (5), `reproducao` (8),
`resolvedor.unico` (2), `revisao.fase3.motor` (8), `revisao.fase3.regras` (6), `revisao.fase3.zootecnia` (8), `revisao.final.fase3`
(8), `revisao1.financeiro` (6), `revisao1.motor` (14), `revisao2.fase3.motor` (7), `revisao2.fase3.zootecnia` (7),
`revisao2.financeiro` (3), `revisao2.motor` (13), `revisao3.fase3.motor` (9), `revisao3.fase3.zootecnia` (5), `revisao3.financeiro`
(6), `revisao3.interface` (2), `revisao3.motor` (24), `revisao4.financeiro` (5), `revisao4.motor` (20), `revisao5.financeiro` (6),
`revisao5.motor` (13), `sanidade.agenda` (5), `sanidade` (9), `schema` (13), `setup` (5), `telas.fase2` (6),
`telas.pastos-importacao` (4), `tempo.regressoes` (16), `timeline` (12), `trava.integridade` (16), `unitofwork` (32), `utils` (18),
`validation` (14) — 63 arquivos, soma 623. Com `static` (19) e `revisao4.interface` (7), que estão na tabela: 65 arquivos sem
mudança, 649 testes. Conta: 441 (os 42 novos ou alterados) + 649 = 1.090.

### 2.2 Nível 3 — `npm run ui:check`

Parte estática: `ui:check — 14 arquivo(s) .html conferidos (a página inicial montada pelo doGet e as telas sob demanda), sem
recurso externo e dentro do orçamento (página inicial montada: 370 KB de 450 KB; sob demanda: Import 48 KB, Weights 64 KB, Health 24
KB, Reproduction 67 KB, Financial 84 KB, Events 31 KB, Settings 41 KB, de 150 KB cada).` Parte Playwright: `# tests 258 · # pass 258 ·
# fail 0 · # cancelled 0 · # skipped 0 · # todo 0` (duração 569,9 s; 9 min 30 s de relógio com a parte estática), com as 6 sementes
fixas do teste aleatório da tela do curral e do tronco (11 a 16, 40 ações cada). Rodou sozinho, sem outro processo ao lado, entre a
primeira execução do `npm test` e a final.

Tamanho do que vai ao aparelho, em bytes medidos pelas mesmas funções do `ui:check` (`paginaMontada`, `conferirModulos`): a página
inicial montada pelo `doGet` tem **378.778 bytes** (370 KB) de 460.800 (450 KB), e sobram **82.022 bytes**. A margem foi assim: no
fim da Fase 3, 22.573 (428 KB); na etapa BASE, com `Events` e `Settings` sob demanda, 89.366 (363 KB); depois, as telas de uso diário
cresceram com os consertos (o registro, o detalhe do lançamento na ficha) até os 370 KB de agora. Sob demanda, de 153.600 bytes (150
KB) cada:

| Tela | Bytes | KB | Na Fase 3 |
|---|---:|---:|---|
| `Financial` | 85.545 | 84 | (nova; 12 KB na etapa BASE, 31 na E4.2, 56 na E4.5, 81 na E4.7) |
| `Events` | 31.328 | 31 | (na página inicial) |
| `Settings` | 41.657 | 41 | (na página inicial) |
| `Import` | 49.584 | 48 | 49.584 |
| `Weights` | 65.924 | 64 | 65.924 |
| `Health` | 25.078 | 24 | 25.078 |
| `Reproduction` | 68.215 | 67 | 68.215 |

Contagem por arquivo: a dos 40 arquivos foi tirada pelo registrador (soma 258, a da suíte), e a suíte inteira passou. Os 12
arquivos novos ou alterados desde o relatório da Fase 3 rodaram cada um sozinho, depois do `ui:check` completo e sem outro processo
ao lado (`node --test --test-concurrency=1 <arquivo>`, como o `ui:check` roda). Resultado: **12 arquivos, 70 testes, 70 aprovados, 0 falhas**, todos com saída 0 (105 s
  somados). São 9 novos e 3 alterados sem mudar a
contagem (`importacao-periodo`, `interface` e `sobdemanda`: o parâmetro do fechamento com a justificativa, o menu com o Financeiro, as
Configurações pedidas sob demanda). A soma confere com o total: 212 da Fase 3 + 46 nos 9 novos = 258.

| Arquivo | Testes | Aprovados | Falhas | Tempo (s) | O que cobre |
|---|---:|---:|---:|---:|---|
| `tests/ui/fase4.base.test.js` | 5 | 5 | 0 | 5 | Eventos e Configurações sob demanda, a falha de rede e a volta; o Financeiro a 1280 e 360 px (novo) |
| `tests/ui/fase4.caixa.test.js` | 7 | 7 | 0 | 13 | Novo lançamento, A pagar e a receber (totais, filtros, ações, baixa em lote), a folha da baixa com a conferência do servidor e o fluxo de caixa, a 1280 e 360 px (novo) |
| `tests/ui/fase4.custos.test.js` | 4 | 4 | 0 | 3 | Resultado (o ano, o mês, a conciliação) e Custos (por animal e por pasto), e o bloco H, a 1280 e 360 px (novo) |
| `tests/ui/fase4.fechamento.test.js` | 5 | 5 | 0 | 11 | Alertas e Fechamento (fechar e reabrir com a frase do servidor), a 1280 e 360 px (novo) |
| `tests/ui/fase4.patrimonio.test.js` | 4 | 4 | 0 | 4 | Patrimônio: o estimado com a cobertura, a série, os grupos, a tabela de preços e o valor de abertura com a prévia, aplicar e desfazer (novo) |
| `tests/ui/fase4.rateio.test.js` | 3 | 3 | 0 | 17 | Ratear pela tela, pelo detalhe do lançamento, com a revisão do servidor, a 1280 e 360 px (novo) |
| `tests/ui/importacao-periodo.test.js` | 3 | 3 | 0 | 4 | A importação com o período fechado; o parâmetro com a justificativa que a regra pede (alterado) |
| `tests/ui/interface.test.js` | 17 | 17 | 0 | 24 | Carga, navegação, formulário do catálogo, leiaute a 360 e 1280 px; o menu com o Financeiro e as Configurações pedidas sob demanda (alterado) |
| `tests/ui/revisao1.fase4.test.js` | 6 | 6 | 0 | 4 | Rodada 1 da revisão na tela: custos e patrimônio, títulos e detalhe, fechamento, alertas e ficha (1280 e 360 px) (novo) |
| `tests/ui/revisao2.fase4.test.js` | 8 | 8 | 0 | 12 | Rodada 2 da revisão na tela: achados 3, 12, 14 e 15, 13, 16, 18, 20 e 21, 19 (1280 e 360 px) (novo) |
| `tests/ui/revisao3.fase4.test.js` | 4 | 4 | 0 | 4 | Rodada 3 da revisão na tela: achados 8 (1280 e 360 px), 9 e 17 (novo) |
| `tests/ui/sobdemanda.test.js` | 4 | 4 | 0 | 4 | Telas sob demanda: pedidas uma vez pelo menu, falha de rede, endereço direto, outra versão; as Configurações sob demanda (alterado) |
| **Soma** | **70** | **70** | **0** | | |

**Arquivos sem mudança desde a Fase 3**: `anexos` (1), `compra` (4), `convergencia2.r1` (11), `convergencia2.r2` (11),
`curral.fuzz.regressoes` (11), `curral.fuzz` (6), `eventos.fase2` (9), `graficos` (8), `importacao-manejo` (3), `importacao` (2),
`lotacao` (4), `movimentos` (8), `pastos-importacao` (6), `pesagem` (8), `reproducao` (2), `resolvedor` (2), `revisao.fase3` (13),
`revisao.final.fase3` (13), `revisao1` (6), `revisao2.fase3` (10), `revisao2` (6), `revisao3.fase3` (13), `revisao3` (4), `revisao4`
(4), `revisao5` (4), `sanidade` (4), `telas` (12), `venda` (3) — 28 arquivos, soma 188. Conta: 70 + 188 = 258.

### 2.3 Cenários da Fase 4 por nível

| Cenário (09-plano-de-testes.md) | Nível 1 (Node) | Nível 2 (conta do dono) | Nível 3 (navegador) |
|---|---|---|---|
| CT-13 completo (rateio com centavos: a a f e os 1.000 sorteios) | `EXECUTADO AQUI` (`financeiro.rateio.test.js`: 33,34/33,33/33,33; 394,74/493,42/611,84; 489,47/252,63/157,90; base zero com o motivo; o valor digitado que soma 99,99 recusado; o re-rateio com as linhas antigas intactas; a soma exata nos sorteios; `acceptance.test.js`) | `PENDENTE NA CONTA DO DONO` | `EXECUTADO AQUI` (ratear pela tela: `ui/fase4.rateio.test.js`) |
| CT-15 (estorno × parcela liquidada) | `EXECUTADO AQUI` (`financeiro.caixa.test.js`, `acceptance.test.js`: o valor pago que não fecha, a baixa, o estorno recusado, a correção que transporta a baixa e leva o custo de R$ 3.010,00 a R$ 3.100,00, a parcela paga que não muda, o desfazer e o estorno) | `PENDENTE NA CONTA DO DONO` (o 09, seção 8, o pede no nível 2) | `EXECUTADO AQUI` (a baixa de parcela: `ui/fase4.caixa.test.js`) |
| CT-19 (conciliação caixa × resultado) | `EXECUTADO AQUI` (`financeiro.resultado.test.js`, `financeiro.custos.test.js`, `conciliacao.test.js`, `acceptance.test.js`: março 0,00, junho −3.733,33, novembro +5.495,73; por animal 2.675,54, 2.352,65 e −3.074,79; a identidade nas três datas, −3.787,33 e 1.708,40, também depois de estornar a venda) | `PENDENTE NA CONTA DO DONO` (no fake, nos dez meses que cabem no ano da base de teste) | `EXECUTADO AQUI` (o Resultado com a conciliação: `ui/fase4.custos.test.js`) |
| CT-03 passo 4 (o resultado do mês da compra não muda) | `EXECUTADO AQUI` (`acceptance.test.js`; deixou de ser `NÃO SE APLICA`) | `PENDENTE NA CONTA DO DONO` | — |
| 09, 4.1 — RN-082 (baixa em 15/06 com o fechamento em 30/06: PERIODO_BLOQUEADO) | `EXECUTADO AQUI` (`acceptance.test.js`, cenário FINANCEIRO; `financeiro.fechamento.test.js` em cada caminho) | `PENDENTE NA CONTA DO DONO` | `EXECUTADO AQUI` (`ui/fase4.fechamento.test.js`, `ui/revisao2.fase4.test.js`, achado 19) |
| 09, 4.1 — RN-081 e RN-083 (data futura, antes da competência, desconto do tamanho da parcela, parcela já paga; o aporte fora do resultado) | `EXECUTADO AQUI` (`acceptance.test.js`, cenário FINANCEIRO; `financeiro.caixa.test.js`; `regras.fase4.test.js`) | `PENDENTE NA CONTA DO DONO` | — |
| 09, 4.1 — RN-085 a RN-087 (o valor manual vencido cai para a categoria; sem referência, vazio; peso vencido estimado; a cobertura) | `EXECUTADO AQUI` (`patrimonio.test.js`; `acceptance.test.js`, cenário PATRIMONIO) | `PENDENTE NA CONTA DO DONO` | `EXECUTADO AQUI` (`ui/fase4.patrimonio.test.js`) |
| 09, seção 8 — conciliação sobre a base do seed | `EXECUTADO AQUI` (`acceptance.test.js`: a demonstração inteira, a conciliação em todo fim de mês do marco zero a hoje pelo servidor) | `PENDENTE NA CONTA DO DONO` (plano DEMO) | — |
| Um ano financeiro pela `api()` contra um modelo independente | `EXECUTADO AQUI` (`jornada.fase4.test.js`) | `NÃO SE APLICA`: roda sobre os fakes | — |
| Mapa RN-075 a RN-087 → teste | `EXECUTADO AQUI` (`regras.fase4.test.js`) | `NÃO SE APLICA`: lê o código e o desenho | — |
| Quedas no meio da baixa (09, seção 5: `parcela.baixar` como comando-modelo) | `EXECUTADO AQUI` (`unitofwork.adversarial.test.js`) | `PENDENTE NA CONTA DO DONO` (a recuperação no Sheets real, das Fases 1 e 2) | — |
| Trava única com os fatos novos, em todo caminho | `EXECUTADO AQUI` (`financeiro.caixa`, `financeiro.rateio`, `financeiro.fechamento`, `patrimonio`, os testes das três rodadas, o teste aleatório) | `PENDENTE NA CONTA DO DONO` (o tempo dos comandos com mês fechado no Sheets) | — |
| Consultas datadas do financeiro numa data passada (a viagem no tempo) | `EXECUTADO AQUI` (o oráculo nas sementes fixas de `fase2.fuzz.test.js` e nas levas; `financeiro.lancamentos.test.js`; `jornada.fase4.test.js`) | `PENDENTE NA CONTA DO DONO` (o custo da consulta numa data passada no Apps Script) | — |
| A correção de um lançamento passado (o fato congelado) | `EXECUTADO AQUI` (`correcao.contrato.test.js` com os 32 valores; o oráculo da correção nas sementes fixas e nas levas; os testes das três rodadas) | `PENDENTE NA CONTA DO DONO` | — |
| O cliente não calcula (as telas do Financeiro) | `EXECUTADO AQUI` (`cliente.naocalcula.test.js`, que lê o código do aparelho, agora com `Financial`) | `NÃO SE APLICA`: lê o código | — |
| Telas sob demanda (Financeiro, Eventos, Configurações) | `EXECUTADO AQUI` (`telas.sobdemanda.test.js`) | `PENDENTE NA CONTA DO DONO` (NV: o `<script>` injetado no iframe) | `EXECUTADO AQUI` (`ui/fase4.base.test.js`, `ui/sobdemanda.test.js`, com o mock) |
| Cenários das Fases 1 a 3, de novo com o código da Fase 4 | `EXECUTADO AQUI` (toda a suíte; `acceptance.test.js` nas duas ordens de carga) | `PENDENTE NA CONTA DO DONO` | `EXECUTADO AQUI` |
| CT-16 (exportação XLSX e PDF) | `NÃO SE APLICA`: Fase 5 | `NÃO SE APLICA` | — |

## 3. O que só o dono pode executar (PENDENTE)

O roteiro está em `docs/GUIA_DE_IMPLANTACAO.md` (seção 11.3 para quem já tem a Fase 3, com o roteiro do fechamento do mês).

**Atualização de 08/12/2026.** Em 06/12/2026, a sessão local do dono implantou a versão da entrega (`7ef1dee`) na conta do dono, num
projeto de teste do Apps Script, e rodou três itens, com os arquivos em `docs/implantacao/resultados/`:
- o `setup`: 34 abas, integridade sem erro;
- o `runDiagnostics`: `ok`, com SP-01 a SP-05 e SP-09 ok; a gravação `SPREADSHEET_APP` divergiu em 4 casos do corpus, e o `setup`
  ficou com `SHEETS_TYPED`, sem divergência;
- a base de demonstração (plano DEMO): completa em 88 chamadas, por causa da cota da Sheets API (seção 6.6.4). Terminou com 304
  cabeças, a integridade sem erro e a conciliação das três visões fechando em 37 fins de mês, conferida pelo servidor.

Isso não conta como conferir as três visões com um mês real: a base é a de demonstração. A versão implantada não tem os consertos das
rodadas 4 a 6 nem a etapa da cota, e o plano ACEITACAO ainda não rodou. O resto da tabela continua sem execução.

| Item | Como | Evidência a devolver | Estado |
|---|---|---|---|
| Itens das Fases 1 a 3 ainda abertos: implantar, `setup`, `runDiagnostics` (SP-01 a SP-10, fuso), a página de concorrência (CT-10 passo 6), o marco zero, as fórmulas de compra e venda com um caso real, PR-06, PR-07, PR-09, PR-10 e PR-11, o modo curral no curral, produtos e protocolos com o veterinário, e ratificar as decisões das fases anteriores | `docs/RELATORIO_FASE1.md`, `RELATORIO_FASE2.md` e `RELATORIO_FASE3.md`, seção 3 | Os arquivos e as respostas de lá | `PENDENTE NA CONTA DO DONO` |
| Atualizar o código (47 arquivos: entraram `Caixa`, `Conciliacao`, `Custos`, `Fechamento`, `Patrimonio`, `Rateio` e a tela `Financial`) e rodar `setup` | Guia, seção 11.3, passos 1 a 3 | A linha `setup: {...}` do registro (sem aba nem coluna nova; integridade sem erro) | Com a versão da entrega: `EXECUTADO PELO DONO` em 06/12/2026 (o `VERSAO.txt` passou a `7ef1dee`; `setup` sem erro, `docs/implantacao/resultados/2026-12-06_1547_setup.json`). Com a versão da convergência (os consertos das rodadas 4 a 6 e a etapa da cota): `PENDENTE NA CONTA DO DONO`; ela precisa da verificação independente da sessão de nuvem antes de entrar no `VERSAO.txt` (seção 6.6.6). O esquema não muda: as 34 abas e os parâmetros financeiros já vieram na Fase 1 (os campos novos ficam no payload). A verificação passa a conferir os lançamentos avulsos, as baixas, as divisões, o encontro de contas, o maior resto de cada rateio pelas bases gravadas, a composição por dias, a competência de cada lançamento contra a data do evento e as linhas da tabela de preços: numa base em que esses dados foram mexidos à mão, ela dá ERRO sem oferecer o reparo |
| **Abrir as telas sob demanda no app real**: Financeiro, Eventos (Histórico) e Configurações, que nesta fase saíram da página inicial | Guia, seção 11.3, passo 5 | "Abriu" ou a mensagem que apareceu | `PENDENTE NA CONTA DO DONO`. A hipótese NV da Fase 3 vale agora também para o histórico e as configurações, de uso diário: se o quadro do HtmlService não rodar a tela injetada, a contingência (CONTRATOS, seção 37) é voltar `Events` e `Settings` ao `Index` (cabem: a página inicial tem 82 KB livres) |
| `runAcceptanceTests` com os 27 cenários das Fases 1 a 4, nos planos ACEITACAO e DEMO (nível 2) | Guia, seção 6, até `completo: true` (várias execuções) | Os arquivos `ERP Pecuário — relatório de aceitação <instante>.json` | ACEITACAO: `PENDENTE NA CONTA DO DONO`. DEMO: `EXECUTADO PELO DONO` em 06/12/2026, com a versão da entrega (`7ef1dee`), completo em 88 chamadas sob a cota (`docs/implantacao/resultados/2026-12-06_2315_runAcceptanceTests.json`). A base de demonstração gravada antes desta fase não segue o plano novo: apague a propriedade `DEMO_SPREADSHEET_ID` antes de rodar o plano DEMO |
| CT-15 no nível 2 (09, seção 8) | Faz parte do `runAcceptanceTests` | O mesmo relatório | `PENDENTE NA CONTA DO DONO` |
| **Conferir as três visões com um mês real** (o plano, "O dono faz") | Guia, seção 11.3, "Roteiro do fechamento do mês": escolher um mês já encerrado, lançar o que faltar, dar as baixas pelo extrato, conferir o caixa do mês com o extrato do banco, o resultado com o que você esperava e a conciliação ("caixa, resultado e estoques no custo batem") | Os três números do mês, o extrato e o que não bateu | `PENDENTE NA CONTA DO DONO` |
| **Definir os preços de referência** (o plano, "O dono faz") | Financeiro → Patrimônio → Tabela de preços (o preço geral por kg e os das categorias, com o início da vigência); depois, se o rebanho inicial não tem valor de abertura, **Aplicar o preço do marco zero** | Os preços escolhidos e a cobertura que aparece ("N de M valoradas") | `PENDENTE NA CONTA DO DONO`. Sem preço, o patrimônio fica "—" com o motivo (nunca R$ 0,00) |
| Informar o saldo inicial do caixa (`caixa_saldo_inicial` e a data dele) | Configurações → Parâmetros | O valor e a data usados | `PENDENTE NA CONTA DO DONO`. Sem ele, o fluxo mostra o movimento mas não o saldo, e o alerta do saldo projetado fica "não avaliado" |
| Revisar o plano de contas | Configurações → Plano de contas | As contas criadas, renomeadas ou desativadas | `PENDENTE NA CONTA DO DONO` (opcional; as 29 contas-semente já servem) |
| Tempo no Google Sheets com o financeiro: a lista de títulos com muitas parcelas, o fluxo de caixa do ano, o resultado do ano com a conciliação de cada mês, o custo por animal, a série do patrimônio, um comando com mês fechado (a trava compara os números de cada mês fechado antes e depois) e a verificação de integridade | Abrir cada tela com a base real e anotar o tempo; registrar uma baixa com um mês fechado | Os tempos | `PENDENTE NA CONTA DO DONO`; no Node, os tempos estão na seção 5, item 9 |
| **Ratificar as decisões da Fase 4** que mais pesam no uso (seção 4): o fechamento por mês e cumulativo; o período fechado protegendo também a morte, a pesagem, o nascimento e os parâmetros que mudam números fechados; um recebimento só no dia de uma dedução descontada pelo comprador; a baixa em parte e a divisão só nos títulos que se refazem parcela a parcela; o arrendamento só no pasto arrendado e rateado pelos dias do período do aluguel; o rateio que segura o animal até ser estornado; a perda de insumo como custeio não alocado; o patrimônio com as categorias e os parâmetros de hoje | Ler e responder | A resposta | `PENDENTE NA CONTA DO DONO` |

Com esses resultados, o próximo passo é: corrigir o que divergir (fake, código ou regra), com registro no `CHANGELOG`; marcar a
validação da Fase 4 no checklist do plano; e só então dar a Fase 4 por fechada.

## 4. Decisões tomadas durante a implementação

Além das decisões do desenho (seções 16 e 17 do desenho-base). O detalhe de cada uma está em `docs/CHANGELOG.md` e nos contratos
(`docs/CONTRATOS.md`, seções 21.1 e 55 a 66). As que contrariam ou estendem um trecho da Fase 0 foram levadas a ele nesta etapa
(item 13); as outras completam o que o desenho deixava em aberto, e cada uma cita o trecho que completa.

1. **Catálogo, telas e rotas.** `EventCatalog.FASE_ATUAL = 4`. Para dar folga à página inicial (428 KB de 450 KB no fim da Fase 3),
   `Events` e `Settings` saíram dela e vêm sob demanda, pelo mesmo mecanismo da seção 37 do CONTRATOS (módulos EVENTOS, rotas
   `eventos` e `evento`, e CONFIGURACOES, rota `config`), em vez de fatiar o registro do `Components`. O registro de evento (o
   botão global) continua na página inicial, porque a rota `evento/novo` é do `Components` e ganha da raiz `evento`. A tela
   `Financial` nasce sob demanda. **Contraria `01-arquitetura.md`, seção 6.2** (Events e Settings na página inicial): atualizado.
   `Api.rotas()` tem 78 rotas: as 51 canônicas (2 ainda de fase futura, `relatorio.obter` e `relatorio.exportar`) e 27 extras, 11
   delas da Fase 4, cada uma documentada no CONTRATOS: `financeiro.lancamentos`, `financeiro.lancamento` e `financeiro.conciliacao`
   (seção 55), `parcela.desdobrar`, `parcela.simular` e `financeiro.titulos` (56), `financeiro.fechamento` e `financeiro.periodos`
   (59), `financeiro.patrimonio`, `preco.aplicarAbertura` e `preco.simularAbertura` (60). O 08, seção 16, previa ler os lançamentos
   por `financeiro.resultado` e o patrimônio por `inventario.posicao`, e permite a rota própria.
2. **A identidade das três visões** (07, seção 2.1). As três visões do 07, seção 2, são o caixa, o resultado gerencial e o custo e
   o resultado por animal; o objetivo da fase chama a terceira de "patrimônio". A identidade concilia ao centavo a posição no custo
   (o custo do rebanho ativo, os insumos, o a receber, o a pagar, a despesa antecipada); o patrimônio estimado do 07, seção 7, fica
   ao lado, com a cobertura, e não entra nela, porque o estimado nunca se soma ao custo (RN-087). Escrita como função pura
   (`Conciliacao.identidade`, `termosEm`, `conferir`) e conferida no fim de cada mês e no período. Regra de tempo: em D só contam o lançamento com competência até D, a parcela paga até D
   e a saída do rebanho até D; cadastro nenhum entra (natureza e tipo são cópias gravadas). Os lançamentos de evento anterior ao
   marco zero ficam fora das três visões (foram pagos antes do controle). A despesa antecipada líquida de receita antecipada vale
   para toda natureza de resultado com período (com as regras do 07, só custeio e outra receita têm período; o resultado é o mesmo).
   Dentro do mês, a competência por período usa o maior resto em dois níveis (os meses, como o 07 manda, e os dias do mês, com os
   centavos que sobram nos primeiros dias), para o valor no fim de cada mês ser a soma dos meses. A alocação de aquisição pertence à
   passagem aberta pelo registro de negócio do lançamento; o custeio alocado antes da primeira passagem do animal vai para a
   primeira; sem passagem até D, a alocação fica fora do custo por animal e entra no não alocado de D.
3. **O lançamento avulso** (E4.1). Sem rateio entre animais no registro (o custo de pasto fica no lançamento; o rateio é o evento
   RATEIO). As naturezas que nascem nos próprios eventos são recusadas com a tela em que cada uma é lançada. O período só existe em
   custeio e outra receita, a partir da data. O arrendamento de pasto exige o pasto com a posse ARRENDADO e o arrendador; a posse é
   cadastro sem vigência, por isso a exigência é só do tratador (a correção do mesmo arrendamento de um pasto revisto depois continua
   aceita), e a invariante 21 exige o arrendador. A correção que troca a conta de um avulso já pago de despesa para receita (ou o
   contrário) é recusada (`TIPO_DA_PARCELA_PAGA`): o pagamento passado não muda de lado.
4. **Títulos e caixa** (E4.2). Caixa único: a "conta ou caixa" da baixa é a forma de pagamento (07, seção 11). O saldo inicial do
   caixa é uma observação com data: antes da véspera dela não há saldo (DADOS_INSUFICIENTES), e um pagamento lançado depois com data
   anterior muda só o movimento de antes do saldo; ele pode ser negativo (a conta no vermelho). Depois do registro, o pagamento entra
   só pela baixa: a correção transporta a baixa (`PARCELAS.baixa`) e aceita "Já pago em" só quando repete essa baixa. A baixa não
   tem data antes da competência (`PAGAMENTO_ANTES_DA_COMPETENCIA`). A baixa em parte e a divisão valem só no título que a correção
   refaz parcela a parcela (a compra, a receita da venda e o avulso); nos títulos de parcelas iguais, `TITULO_EM_PARTES_IGUAIS`
   (invariante 23). A divisão do título é fato do título, como a baixa: a correção sem mudança refaz no substituto a cadeia do
   original, com o dia do registro de cada divisão congelado (`PARCELAS.desdobramento`); a correção que muda o título não a leva.
   Entre parcelas iguais, a baixa transportada vai para a do mesmo número. O saldo projetado (fluxo e alerta) conta os vencidos em
   aberto como devidos em D (07, 2.1); a coluna dos vencidos continua à parte. O vencimento antes da data do lançamento é aceito (o
   desenho regra o pagamento, não o vencimento); o texto do CONTRATOS que dizia o contrário foi corrigido.
5. **O encontro de contas.** A dedução descontada pelo comprador sai na baixa do recebimento (07 e 03b). Em vez de ligar a dedução a
   uma parcela (pediria coluna nova), vale **um recebimento só no dia de uma dedução retida** (`RETENCAO_EM_DOIS_RECEBIMENTOS`, na
   venda, na correção e na divisão; invariante 24). O desconto da baixa não deixa o depósito negativo (`RETENCAO_MAIOR_QUE_RECEBIMENTO`,
   a mesma regra do registro da venda). A correção que muda as deduções retidas do dia de um recebimento já pago é recusada no
   tratador (`ENCONTRO_DE_CONTAS`, com o caminho: desfazer a baixa antes). A marca de retida e o registro a que se refere só valem nos
   lançamentos em que o 03b, seção 10.2, os permite (a integridade acusa a marca fora deles).
6. **O rateio** (E4.3). É um evento do motor, sem rota nova; a tela parte do lançamento. O que vale numa data D é o último na ordem da
   cadeia com data até D; a correção fica no lugar do original e o re-rateio vale dali em diante. Padrões do servidor: data-base = a
   competência; período = o do lançamento; arrendamento sem critério = dias no pasto do lançamento; lançamento do próprio registro =
   escopo do registro e por inteiro. Base zero grava com o aceite e o motivo à parte (`motivo_base_zero`), salvo o lançamento 100% do
   registro. Re-rateio e valor digitado exigem justificativa. No valor digitado de um lançamento do próprio registro, todo animal que
   recebeu o lançamento precisa estar na lista (`FALTA_NO_RATEIO`). O arrendamento só se rateia pelos dias do período do aluguel
   (`ARRENDAMENTO_FORA_DO_PERIODO`). A correção sem mudança fica com as bases gravadas (`RATEIO.bases`, também no valor digitado e
   na composição por dias); o rateio desatualizado só alerta e nunca é refeito sozinho. O rateio corrigido para depois de um
   re-rateio que o substituiu é recusado (`RATEIO_SUBSTITUIDO`: não valeria em data nenhuma). Todo rateio da cadeia segura o animal
   (o de hoje e os substituídos): o estorno ou a correção do registro rateado e o desfazer da importação são recusados até o rateio
   ser estornado (`RATEIO_DEPENDENTE`, `DEPENDENTE`). O registro a que o lançamento se refere é lido na versão que vale hoje (a
   correção é o mesmo registro). O rateio por dias de quem saiu e voltou é repartido entre as passagens pelos trechos gravados na
   base (`RATEIO.composicao_dias`), pelo maior resto, e não muda com um fato posterior. `mostrar_se` é metadado só da tela.
7. **Custo, resultado e conciliação** (E4.4 e E4.5). Duas rotas canônicas e nenhuma extra para elas: `financeiro.custosAnimal`
   (o custo por animal, o detalhe e o custo por pasto) e `financeiro.resultado` (o ano, o mês e a conciliação linha a linha). O
   resultado por animal é por passagem pela fazenda (03a, DL-08), e a passagem de cada alocação é uma regra só, a mesma da
   conciliação. A variação dos estoques de rebanho e de insumos fica fora do resultado (aparece nos estoques no custo e na ponte). O
   custo diário e a margem por arroba são razões arredondadas ao centavo e rotuladas; na venda por kg vivo, a margem usa as arrobas
   estimadas pelo peso vivo e pelo rendimento padrão, marcada estimada. Os totais (aquisição, custo acumulado, resultado de quem
   saiu) são indicadores: sem base, valor vazio com o motivo, nunca R$ 0,00. A posse e a área do pasto são cadastro sem vigência e
   são lidas como estão hoje (exceção documentada da viagem no tempo, CONTRATOS 46 e 58.6). **A conciliação ganhou tela** (Financeiro
   → Resultado, só com o que o servidor conferiu) e a rota de consulta `financeiro.conciliacao`: **contraria o 07, seção 2.1** ("sem
   tela no MVP"), atualizado. A perda, o vencimento e a contagem a menor de insumo viram custeio sem parcela e não alocado, pelo
   custo da unidade congelado no movimento; a sobra na contagem não vira receita (lacuna do desenho, decidida pelo 07, seção 5:
   levada a ele). A ficha do animal que saiu mostra o bloco Financeiro pelo rateio de hoje (o resultado da passagem inclui o que foi
   rateado depois da saída, como no 07, 2.2), com a nota do servidor quando difere do da data da saída.
8. **Patrimônio** (E4.6). Uma rota canônica (`preco.salvar`) e três extras. A aplicação em massa do valor de abertura é a correção
   de cada rebanho inicial pelo mesmo planejamento de `evento.corrigir`, numa operação, e o desfazer é a mesma correção com o modo
   tirado: o custo, o resultado e a conciliação de toda data voltam ao de antes. Sem nenhum animal que ganhe valor, a aplicação é
   recusada (`NADA_A_APLICAR`). O valor pela tabela é fato congelado (`ENTRADA_INICIAL.valor_tabela`). O peso de referência, as
   regras das categorias e os parâmetros (validade do peso e do valor manual, arroba) são lidos como estão hoje (as categorias não
   têm vigência); o rendimento de carcaça fica gravado em cada preço. A importação de ANIMAIS não tem o modo pela tabela (aplica-se
   em massa depois). A linha da tabela de preços é conferida na checagem FINANCEIRO, sem checagem nova (continuam 26). Grupo sem
   referência e custo sem dado ficam vazios com o motivo; antes do marco zero, o negociado vem com o motivo `ANTERIOR_AO_MARCO_ZERO`.
9. **Fechamento e alertas** (E4.7). O fechamento é a alteração auditada do parâmetro `fin_bloqueio_ate` (03a, seção 4.12), sem
   evento novo: um comando por mês (FECHAR, REABRIR), cumulativo (fechar um mês fecha tudo até o fim dele; reabrir devolve à véspera
   do mês), com a justificativa nos dois sentidos, que fica na AUDITORIA; o mês em andamento não fecha; o parâmetro gravado direto
   passa pela mesma regra. As "reversões de fechamento" que o 07, seção 11, deixa fora do MVP ficam fora: reabrir só move a data. O
   preço de referência e a divisão da parcela no dia fechado entram na política pela trava única. **Extensão da RN-082** (que fala
   de criar ou cancelar lançamento e de mexer em baixa): pelas revisões 2 e 3, todo comando que muda um número do período fechado
   pede PERIODO_BLOQUEADO, inclusive o registro sem lançamento (a morte sem custo, a baixa na contagem, a pesagem, o nascimento, a
   entrada sem valor; o registro, o retroativo, a correção, o estorno, o bloco importado e o desfazer: `AuditService.avisoDoRebanho_`,
   que compara os números de cada mês fechado antes e depois do comando), os parâmetros que mudam o saldo ou o patrimônio de um fim
   de mês fechado (o saldo inicial do caixa e a data dele, a arroba, a categoria revista: `avisoDosParametros_`) e a correção de
   cadastro (`animal.editar`, desde o marco zero); o bloco só com o histórico anterior ao marco zero não pede. Levada à RN-082 e ao
   desenho-base, seção 4.4. Os alertas financeiros são calculados na leitura, cada um pela mesma conta da tela a que leva; o
   lançamento sem conta é de nível ERRO (planilha mexida à mão); sem o saldo inicial informado, o saldo projetado fica "não
   avaliado"; a dedução retida fica fora dos alertas de títulos.
10. **Aceitação e demonstração.** O CT-19 do nível 2 roda nos dez meses que cabem no ano da base de teste (o marco zero é hoje −
    365), com o mês do arrendamento de 30 dias ou mais e o período do dia 1 ao 30, o que preserva os números do 07 (276,92; 184,62;
    138,46). Na base compartilhada, cada número do financeiro é a diferença entre a consulta de antes do cenário e a de depois. Os
    casos 082 e 085 a 087 do 09, seção 4.1, ganharam os cenários FINANCEIRO e PATRIMONIO. Na demonstração, o ano financeiro tem
    sorteio próprio (semente 20261127), o arrendamento só entra nos meses que começam com gado no pasto arrendado (o "às vezes" do
    dono, PR-12), e as baixas são em lote nos dias 10 e 25. `parcela.baixar` é o comando-modelo das quedas da Fase 4 (09, seção 5).
11. **A correção e o fato congelado** (CONTRATOS 50). A tabela dos valores que a correção mantém do original passou de 23 para 32
    (18 cópias, 8 derivados, 6 regras): `PARCELAS.baixa`, `PARCELAS.desdobramento`, `RATEIO.bases` (com a composição por dias),
    `RATEIO.descricao`, `ENTRADA_INICIAL.valor_tabela`, `IDENTIFICACAO.troca` (achado do teste aleatório na regra da Fase 2) e
    `ESTOQUE.custo_perda`, `conta_perda` e `nome_perda`.
12. **Integridade.** Invariantes novas 21 a 25 (o avulso, a parcela paga, o desdobramento, o encontro de contas, o rateio com a
    composição) em `FinancialService.conferir`, a mesma na verificação e na trava; o maior resto refeito pelas bases gravadas em
    todo rateio da cadeia (`conferirMaiorResto_`), o valor individual contra o rateio do evento (`conferirValorIndividual_`), a
    competência do lançamento contra a data do evento (`COPIAS_DATA`), o dia congelado da divisão (`conferirDesdobramentos_`), as
    linhas da tabela de preços (`conferirPrecos_`) e as marcas de retida e de referência, todos como fonte quebrada (o reparo fica
    impedido, para não transformar em verdade o valor mexido à mão). Continuam 26 checagens.
13. **Documentos da Fase 0 atualizados nesta etapa** (as etapas anteriores não podiam mexer em `docs/fase-0/`):
    `01-arquitetura.md`, seções 6.1 (os arquivos novos e a divisão do `FinancialService`) e 6.2 (a página inicial sem `Events` e
    `Settings`); `07-financeiro-e-indicadores.md`, seções 2.1 (a conciliação com tela) e 5 (a perda do insumo);
    `05-regras-de-negocio.md`, RN-082 (a extensão do item 9); o desenho-base, seções 4.4 (a mesma extensão) e 7 (a perda do insumo e o
    encontro de contas); `08-ux-ui.md`, seções 3 e 16 (as rotas e as telas do Financeiro como foram feitas);
    `10-plano-de-implementacao.md` (os arquivos da Fase 4 e o checklist da seção 8); `11-riscos-e-premissas.md` (R-13, R-14 e R-31).

## 5. Limitações conhecidas

1. **Nada foi validado no ambiente real.** Valem as hipóteses dos fakes das Fases 1 a 3 (`CONTRATOS.md`, seção 6.5) e, na Fase 4:
   que o quadro do HtmlService rode a tela injetada (NV), agora também para o histórico de eventos e as configurações; o tempo das
   consultas financeiras no Sheets; e o tempo da trava com as conferências novas (a mais cara é a do período fechado pelo rebanho,
   que refaz os números de cada mês fechado antes e depois do comando).
2. **Caixa único.** Não há contas bancárias separadas nem conciliação com o extrato do banco (07, seção 11; desenho-base, seção 7:
   fora do MVP). A "conta" da baixa é a forma de pagamento. O saldo do fluxo parte de um saldo inicial informado à mão.
3. **Fechamento.** Reabrir só move a data do fechamento; não há "reversão de fechamento" com lançamentos de ajuste (07, seção 11).
   O fechamento é por mês inteiro e cumulativo; não se fecha um mês deixando um anterior aberto.
4. **Cadastro sem vigência.** A posse e a área do pasto, as regras das categorias, o peso de referência e os parâmetros (validade
   do peso e do valor manual, arroba) são lidos como estão hoje também numa data passada: o custo por pasto (R$/ha, posse) e o
   patrimônio de uma data passada mudam se esses cadastros mudarem (exceções documentadas nas seções 46, 58.6 e 60 do CONTRATOS; o
   período fechado pede o aviso quando o parâmetro ou a categoria revista mudam um número fechado).
5. **Importação.** Não há importador de lançamentos avulsos, de baixas nem de rateios (o enum `TIPO_IMPORTACAO` do desenho tem dez
   tipos, nenhum financeiro): o financeiro anterior ao marco zero só entra pelos lançamentos que as compras e vendas importadas
   trazem, e fica fora das três visões. A importação de ANIMAIS não aplica o valor de abertura pela tabela (aplica-se em massa depois).
6. **Telas.** Pelos registros das etapas, nenhum teste de navegador cobre o título de parcelas iguais (sem "Dividir" nem "Valor
   baixado"); essa regra é conferida no Node (`acoes`, `parcelas_livres`) e pelo teste aleatório. A tela da conciliação mostra só o
   que o servidor conferiu; não há tela de auditoria específica do financeiro além da AUDITORIA geral e do histórico do fechamento.
7. **Cobertura do teste aleatório.** Algumas interações saem pouco nas levas (pelos registros das passadas): o desfazer da importação
   com rateio dependente (1 vez numa leva final), a divisão da parcela no dia fechado (exige o fechamento em hoje; 0 na leva da E4.7),
   as recusas `FORMATO_INVALIDO` do comando do mês, o encontro de contas da venda e a pesagem retroativa sob o rateio pelo peso.
   Esses caminhos têm teste fixo. Duas mutações não foram pegas pelo oráculo na passada 1: o estorno da compra com parcela paga
   recusado por outro código (a trava recusa com `INTEGRIDADE_FINANCEIRO`) e o desempate da competência por período para o mês mais
   novo (o empate de resto é raro; o desempate do servidor tem teste próprio em `tests/conciliacao.test.js`).
8. **O patrimônio não entra na identidade.** A conciliação confere o caixa, o resultado e os estoques no custo; o valor estimado do
   rebanho é uma terceira visão de leitura, sempre com a cobertura e nunca somada ao custo nem ao negociado (RN-087).
9. **Desempenho.** No Node, a suíte inteira rodou em 1.124,8 s sozinha e 1.473,0 s com a leva do teste aleatório ao lado (seção
   2.1). `npm run trava:medir -- --vezes 1`, sem outro processo, nesta etapa: os 601 comandos medidos na base de demonstração (na
   Fase 3, 430) com média de 162,8 ms (p50 145,7; p95 362,4) e 28,8 s de 97,8 s na trava (29%; na Fase 3, 31%). É CPU do Node sobre
   a planilha falsa: a leitura das abas no Google Sheets não entra. No Apps Script, nenhum tempo foi medido (seção 3).
10. **Orçamento da página.** A página inicial tem 370 KB de 450 KB (sobram 82.022 bytes, a maior folga desde a Fase 2). O
    `Financial` tem 84 KB de 150 KB e cresceu em cada etapa e rodada (12 KB na etapa BASE).

## 6. Revisão adversarial

### 6.1 Teste aleatório baseado em modelo

O teste aleatório das fases anteriores (`tests/apoio-fuzz.js`, `tests/fase2.fuzz.test.js`) passou a cobrir todos os comandos da
Fase 4: o avulso (com parcelas iguais e digitadas, com o registro a que se refere), a baixa inteira, em parte e em lote, com juros e
desconto, o desfazer, a divisão, o encontro de contas, o plano de contas, o rateio (cada critério × escopo, o re-rateio, o estorno, a
base zero), o preço, o valor de abertura (no registro, em massa e o desfazer), o fechamento e a reabertura do mês e o parâmetro do
fechamento com e sem justificativa. Depois de cada passo, além do que já se conferia, entram:
- **o modelo independente das três visões** (funções puras do teste, sem o código do servidor): a identidade em todo fim de mês e no
  período contra a conciliação do servidor, os termos contra as linhas cruas, o custo do rebanho ativo contra a projeção;
- o custo por animal, por pasto e o demonstrativo contra o modelo; o patrimônio contra o modelo das linhas cruas de TABELA_PRECOS;
- as alocações imutáveis e ao centavo em todo rateio que vale; o rateio desatualizado pelo modelo; o caixa e o não alocado numa data
  passada pelo modelo;
- o efeito de cada comando novo, o período fechado (o aviso pedido quando, e só quando, um número fechado muda), os alertas;
- **a viagem no tempo** (CONTRATOS 46) com as consultas datadas novas: a conciliação, a lista de lançamentos, o fluxo, os títulos, o
  resultado (do ano e do mês), o custo por animal, o detalhe e o custo por pasto, e o patrimônio;
- **o oráculo da correção** (CONTRATOS 50): b1 (corrigir sem mudança não muda nada, também depois do comando seguinte de caixa), b2 e
  b3 (mudar um campo só muda o que depende dele), b4 com os grupos do financeiro, e as cópias congeladas nunca vindas do cadastro de
  hoje;
- o registro de cada tipo novo na tabela da seção 50 e no oráculo, com a recusa esperada de cada regra nova.

As interações da Fase 4 saem de um gerador à parte (`r4`), para as sequências das sementes antigas só mudarem a partir do primeiro
comando trocado. As sementes fixas passaram de 23 para 46 e exigem que cada oráculo novo confira de verdade.

| Etapa | Sementes novas × passos | Comandos aceitos / recusados (a leva final) | Falhas do sistema | Falhas do modelo do teste |
|---|---|---|---:|---:|
| BASE (a conciliação) | 200 × 100 (8100000 a 8100199) | 11.927 / 6.654 | 0 | 0 |
| E4.1 e E4.2 (avulso, títulos, fluxo) | 380 × 100 (276 exploratórias: 9100004 a 9100015, 9200000 a 9200055, 9300000 a 9300103, 9400000 a 9400103; final: 9500000 a 9500103) | 5.728 / 3.481 | 5 (nas exploratórias: a parcela dividida na entrada da correção; a divisão em título de parcelas iguais; a baixa na parcela errada entre duas iguais; a forma de pagamento nas parcelas em aberto; e um da Fase 3, a entrada de estoque corrigida para outro produto sem o aviso do saldo) | 0 |
| E4.3 (rateio) | 105 × 100 na final (9900000 a 9900104), mais levas exploratórias sem contagem registrada | 6.379 / 3.242 | 4 (o rateio de hoje na lista e no painel numa data; o estorno do re-rateio sem refazer o custo de aquisição; o período fechado numa segunda confirmação; a ficha do baixado com o custo da aplicação pelo rateio de hoje) | 1 (a dose digitada da aplicação por peso, desacordo anterior à etapa) |
| E4.4 e E4.5 (custos, resultado) | 104 × 100 na final (9990000 a 9990103), mais as exploratórias a partir de 9950000, 9960000, 9970000 e 9980000 | 6.132 / 3.332 | 4 (o arrendamento de quem chegou no meio do mês fora do bloco H; a origem do custo "não informado" depois do re-rateio da abertura, 9950003 e 9950005; as arrobas da venda futura na margem, 9960031 e 9960035; a descrição do rateio regravada, 9970030) | 1 (9980092: a certeza apagada junto com o dado) |
| E4.7 (fechamento, alertas) | 105 × 100 (10700000 a 10700104) | 6.043 / 3.544 | 1 (10300005: o aviso da trava numa segunda confirmação) | 0 |
| E4.6 (preços, patrimônio) | 236 × 100 (exploratórias: 26 a partir de 9700000 e 105 a partir de 9710000; final: 9720000 a 9720104) | 5.997 / 3.479 | 1 (9700001: o custo em D da cria nascida antes do marco zero e comprada depois) | 1 (9710033: o gerador refazia a cópia de um comando já enviado) |
| Aceitação | 105 × 100 (9740000 a 9740104) | 6.222 / 3.413 | 0 | 0 |
| Passada 1 das Fases 1 a 4 | 1.127 × 100 (27 de prova a partir de 4400000; 4500000 a 4500499; 4600000 a 4600299; final 4700500 a 4700799) | 18.412 / 9.074 | 4 (o DIRETO parcial recusado pela trava, 4400205; a alocação antes da primeira passagem sumia, 4500182, alta; o valor digitado corrigido sem mudança recusado, 4500198; o primeiro conserto da passagem largo demais, 4600061, alta) | 0 |
| Passada 2 | 1.300 × 100 (4900000 a 4900499; 6100000 a 6100399; final 6300000 a 6300399) | 25.341 / 11.705 | 4 (o registro referido corrigido apontava a versão substituída, 4800251, alta; o registro estornado recusado antes da base gravada, 6200319; o desfazer da importação re-rateada recusado só pela trava, 4900391; o estorno do re-rateio com animal anulado recusado só pela trava, 6100328) | 1 (4800147: a lista do custo em D) |
| Passada 3 | 900 × 100 (7500000 a 7500499; final 7700000 a 7700399), mais 163 de prova do gerador | 25.577 / 11.485 | 2 (o rateio substituído da cadeia dava custo a animal anulado, alta; a troca de brinco corrigida sem mudança recusada, 7500367) | 1 (o preparo do gerador novo sorteava dentro da busca, 7200000 a 7200039) |
| Revisão, rodada 1 | 300 × 100 (12300000 a 12300299) | 19.462 / 8.555 | 0 | 0 |
| Revisão, rodada 2 | 300 × 100 (12400000 a 12400299, refeita depois do conserto) | 19.189 / 8.793 | 1 (12400018, na primeira leva com as mesmas sementes: o desfazer da importação de mortes num mês fechado sem o aviso) | 0 |
| Revisão, rodada 3 | 300 × 100 (13200000 a 13200299), depois de uma leva interrompida a partir de 13100000 | 19.329 / 8.728 | 0 | 1 (13100039: o estorno da chegada da bezerra nascida antes do marco zero; o oráculo esperava a recusa) |
| Esta etapa (documentação): confirmação | 100 × 100 (13300000 a 13300099, 2 processos de 50) | 6.407 / 2.947 | 0 | 0 |
| **Total** | **5.562 sementes novas** | | **26** | **6** |

Cada falha do sistema virou teste do caminho, escrito antes do conserto e conferido falhando sem ele (a maior parte em
`tests/fase4.fuzz.regressoes.test.js`, que guarda a sequência mínima). As recusas da trava nas levas finais das passadas foram
conferidas uma a uma (26 na passada 1, 32 na 2, 26 na 3): nenhuma veio de comando da Fase 4 depois dos consertos; todas são regras
das Fases 1 a 3 que a trava guarda por desenho (genealogia, marco zero com registro antigo, mãe da desmama).

**O que esta tabela não mostra.** Como nas fases anteriores, os oráculos acharam defeitos de coerência interna e de regra de tempo,
mas a revisão independente achou depois outros: 24 na rodada 1, logo depois das três passadas, que não acharam nenhum desses. A
diferença diminuiu ao longo da fase. As levas das três rodadas de conserto (900 sementes) acharam só 1 falha do sistema (a 12400018,
da regra nova da rodada 2), e a rodada seguinte achou menos que a anterior (22 e depois 17). Cada rodada acrescentou oráculos para o
que achou (o b1 depois do comando seguinte de caixa, o caixa realizado do registro igual depois da correção, a passagem encerrada
igual depois de um fato posterior, a composição gravada igual à do modelo, o retrato do fechado), conferidos por mutação onde o
registro diz (a semente 13000402 para a composição por dias; a 5102 para o dia da divisão).

### 6.2 Revisão independente da Fase 4, rodada 1

24 achados (pela leitura desta etapa, 20 distintos: o 4 e o 9 são o mesmo defeito; o 2, o 11 e o 17 são a mesma regra; o 3 e o 5,
também), todos confirmados e **CORRIGIDOS**, cada um com teste do caminho: `tests/revisao1.fase4.caixa.test.js`,
`tests/revisao1.fase4.rateio.test.js`, `tests/revisao1.fase4.telas.test.js` e `tests/ui/revisao1.fase4.test.js`.

| Lente | ALTA | MÉDIA | BAIXA | Total |
|---|---:|---:|---:|---:|
| FINANCEIRO | 3 | 2 | 0 | 5 |
| MOTOR | 3 | 2 | 2 | 7 |
| INTERFACE E REGRAS | 1 | 4 | 3 | 8 |
| REGRESSÕES E CORREÇÕES | 1 | 2 | 1 | 4 |
| **Total** | **8** | **10** | **6** | **24** |

| # | Gravidade | Lente | Achado | Decisão |
|---:|---|---|---|---|
| 1 | ALTA | FINANCEIRO | Corrigir sem mudança um título com parcela dividida mudava o fluxo e os títulos numa data passada (o vencido sumia) | Corrigido: o substituto refaz a cadeia da divisão, com o dia congelado |
| 2 | ALTA | FINANCEIRO | Re-rateio datado depois do fechamento mudava o resultado do mês fechado sem o aviso | Corrigido: `Rateio.mudaNoFechamento`, no tratador e na trava |
| 3 | ALTA | FINANCEIRO | Alocação mexida à mão sem mudar a soma passava; o reparo gravava o custo adulterado | Corrigido: o maior resto refeito pelas bases gravadas, como fonte quebrada |
| 4 | ALTA | MOTOR | Dois recebimentos da venda no dia da dedução retida: a dedução em dobro e a venda travada | Corrigido: um recebimento só no dia (`RETENCAO_EM_DOIS_RECEBIMENTOS`; invariante 24) |
| 5 | ALTA | MOTOR | A integridade não conferia cada alocação contra o maior resto | Corrigido (mesmo conserto do 3) |
| 6 | ALTA | MOTOR | A competência do lançamento de evento mexida à mão mudava o mês do resultado sem achado | Corrigido: `COPIAS_DATA` |
| 7 | ALTA | INTERFACE | "Custo acumulado" com R$ 0,00 inventado e total diferente da soma mostrada | Corrigido: os totais como indicadores, sem zero inventado |
| 8 | ALTA | REGRESSÕES | Numa data passada, o custeio do animal com a entrada corrigida para depois do rateio sumia | Corrigido: sem passagem em D, vai ao não alocado de D (regra única) |
| 9 | MÉDIA | FINANCEIRO | Dois recebimentos no mesmo dia: a taxa inteira no primeiro e a prévia em dobro | Corrigido (mesmo conserto do 4) |
| 10 | MÉDIA | FINANCEIRO | Corrigir a venda recebida para pôr ou tirar a dedução retida só era recusado pela trava, com texto enganoso | Corrigido: `ENCONTRO_DE_CONTAS` no tratador, com o caminho |
| 11 | MÉDIA | MOTOR | Re-rateio da compra datado depois do fechamento mudava o mês fechado | Corrigido (a regra do 2) |
| 12 | MÉDIA | MOTOR | Estorno ou correção de rateio do fechado substituído antes do fechamento não pedia o aviso | Corrigido: a regra compara cada data da cadeia até o fechamento |
| 13 | MÉDIA | INTERFACE | O detalhe oferecia "Dividir" e baixa em parte no recebimento com dedução retida | Corrigido: as ações de cada parcela vêm do servidor |
| 14 | MÉDIA | INTERFACE | Os cartões de "A pagar e a receber" ignoravam o filtro de vencimento | Corrigido: os totais pelo filtro |
| 15 | MÉDIA | INTERFACE | O saldo projetado e o alerta deixavam de fora os vencidos em aberto | Corrigido: os vencidos como devidos em D |
| 16 | MÉDIA | INTERFACE | Patrimônio com R$ 0,00 em grupo sem preço e no custo sem dado | Corrigido: vazio com o motivo |
| 17 | MÉDIA | REGRESSÕES | Re-rateio de lançamento do fechado datado depois mudava o mês fechado | Corrigido (a regra do 2) |
| 18 | MÉDIA | REGRESSÕES | A recusa `REFERENCIA_RATEIO` mandava "ratear de novo", que não libera o animal | Corrigido: a frase diz corrigir ou estornar o rateio |
| 19 | BAIXA | MOTOR | O CONTRATOS dizia vencimento ≥ data, e o servidor não conferia | Corrigido o contrato (o desenho regra o pagamento) |
| 20 | BAIXA | MOTOR | Arrendamento aceito sem arrendador e em pasto próprio | Corrigido: arrendador e pasto arrendado exigidos |
| 21 | BAIXA | INTERFACE | O fechamento dizia "caixa, resultado e patrimônio" conciliados | Corrigido: "caixa, resultado e estoques no custo" |
| 22 | BAIXA | INTERFACE | O alerta de lançamento sem conta mostrava o identificador interno | Corrigido: a mensagem do servidor |
| 23 | BAIXA | INTERFACE | Patrimônio antes do marco zero com o período do negociado invertido | Corrigido: o motivo `ANTERIOR_AO_MARCO_ZERO` |
| 24 | BAIXA | REGRESSÕES | A ficha do baixado mostrava dois custos para a mesma aplicação depois de um re-rateio | Corrigido: a nota do servidor (o bloco segue o rateio de hoje) |

O fuzz da etapa (300 × 100) deu 0 falhas. Os consertos 1 a 5 entraram no gerador como interações novas e o b4 ganhou `fluxo` e `tit`.

### 6.3 Revisão independente da Fase 4, rodada 2

A rodada 2 examinou os consertos da rodada 1 e os caminhos que eles tocam. Achou **22** (pela leitura desta etapa, 21 distintos: o 1
e o 2 são o mesmo defeito). Seis trazem no título "correção incompleta" de um achado da rodada 1 (4, 8, 12, 13, 17 e 18), e dois são
peças da rodada 1 sem garantia (5: o dia congelado sem checagem; 22: o teste que não provava o que dizia). Todos **CORRIGIDOS**, com
teste do caminho conferido falhando no código de antes: `tests/revisao2.fase4.caixa.test.js`, `rateio`, `telas` e
`tests/ui/revisao2.fase4.test.js`.

| Lente | ALTA | MÉDIA | BAIXA | Total |
|---|---:|---:|---:|---:|
| FINANCEIRO | 1 | 2 | 0 | 3 |
| MOTOR | 1 | 4 | 0 | 5 |
| INTERFACE E REGRAS | 1 | 5 | 4 | 10 |
| REGRESSÕES E CORREÇÕES | 2 | 1 | 1 | 4 |
| **Total** | **5** | **12** | **5** | **22** |

| # | Gravidade | Lente | Achado | Decisão |
|---:|---|---|---|---|
| 1 | ALTA | FINANCEIRO | Rateio por dias de quem saiu e voltou ia inteiro para a passagem nova | Corrigido: `Conciliacao.partesPorDias` reparte pelos dias de cada estada |
| 2 | ALTA | MOTOR | O mesmo: o custo dos dias da passagem vendida ia para a nova | Corrigido (mesmo conserto) |
| 3 | ALTA | INTERFACE | Os gráficos de dinheiro do Financeiro com o eixo em centavos (100 vezes o valor) | Corrigido: o eixo em reais |
| 4 | ALTA | REGRESSÕES | O dia da divisão congelado levava junto a data de um pagamento; desfeita a baixa, a correção sem mudança mudava datas passadas | Corrigido: congela só o dia do registro da divisão |
| 5 | ALTA | REGRESSÕES | O dia da divisão congelado, mexido à mão, mudava o vencido de datas passadas sem achado | Corrigido: `conferirDesdobramentos_` na checagem COPIAS |
| 6 | MÉDIA | FINANCEIRO | Morte, baixa na contagem, pesagem, a correção da data e o estorno mudavam números fechados sem o aviso | Corrigido: `avisoDoRebanho_` (fecha a lacuna da passada 1 do teste aleatório) |
| 7 | MÉDIA | FINANCEIRO | A perda e o vencimento de insumo nunca chegavam ao resultado | Corrigido: custeio não alocado pelo custo da unidade (lacuna do desenho) |
| 8 | MÉDIA | MOTOR | A lista dos lançamentos até D contava como alocado o valor de animal que ainda não estava no rebanho | Corrigido: a regra única `alocadasEm` |
| 9 | MÉDIA | MOTOR | O re-rateio pelo valor digitado que deixava um animal da compra de fora deixava o custo dele desconhecido | Corrigido: `FALTA_NO_RATEIO` |
| 10 | MÉDIA | MOTOR | A base zero em pasto com ". " no nome cortava o motivo gravado | Corrigido: o motivo gravado à parte |
| 11 | MÉDIA | MOTOR | `PASTO_NAO_ARRENDADO` só valia no registro | Corrigido: também na correção, salvo o mesmo arrendamento |
| 12 | MÉDIA | INTERFACE | No lote com uma parcela retida, a folha ainda oferecia a baixa em parte | Corrigido: as ações de cada item vêm do servidor |
| 13 | MÉDIA | INTERFACE | "Resultado de quem saiu" com R$ 0,00 sem nenhum resultado | Corrigido: vazio com o motivo |
| 14 | MÉDIA | INTERFACE | Duplo clique em "Filtrar" ou rede lenta duplicavam os cartões | Corrigido: a resposta velha é descartada |
| 15 | MÉDIA | INTERFACE | A prévia velha da baixa cobria a nova | Corrigido: só a resposta do último pedido |
| 16 | MÉDIA | INTERFACE | Os filtros de conta e parceiro escondiam os desativados | Corrigido: com a marca "(desativado)" |
| 17 | MÉDIA | REGRESSÕES | O custo sanitário da Sanidade contava como alocado o que o Financeiro diz não alocado | Corrigido: a regra única |
| 18 | BAIXA | INTERFACE | "Batem até hoje" com a conciliação quebrada; diferença em centavos crus | Corrigido: a frase do servidor, em reais |
| 19 | BAIXA | INTERFACE | O aviso do período fechado confirmado duas vezes na folha da baixa | Corrigido |
| 20 | BAIXA | INTERFACE | "Aplicar o preço do marco zero" sem preço gravava uma correção vazia | Corrigido: `NADA_A_APLICAR` |
| 21 | BAIXA | INTERFACE | "Ordenar por" com uma opção só a 360 px | Corrigido |
| 22 | BAIXA | REGRESSÕES | O modelo do fuzz lia o dia congelado gravado pelo próprio código, e o b1 só conferia logo depois da correção | Corrigido: o dia tirado da fonte e o b1 depois do comando seguinte |

O fuzz da etapa achou mais um defeito do sistema (a semente 12400018, a regra nova do achado 6 no desfazer da importação), consertado
e fixado; a leva refeita deu 0 falhas.

### 6.4 Revisão independente da Fase 4, rodada 3

A rodada 3 examinou os consertos da rodada 2. Achou **17** (pela leitura desta etapa, 16 distintos: o 3 e o 6 são o mesmo defeito).
Quatro trazem no título "correção incompleta" ou "correção errada" de um achado da rodada 2 (2, 10, 11 e 17); o 12 é efeito da regra
nova do achado 6 da rodada 2 (a frase falsa no bloco do histórico). Todos **CORRIGIDOS**, com teste do caminho conferido falhando no
código de antes (19 de servidor e 4 de navegador): `tests/revisao3.fase4.caixa.test.js`, `rateio`, `telas` e
`tests/ui/revisao3.fase4.test.js`.

| Lente | ALTA | MÉDIA | BAIXA | Total |
|---|---:|---:|---:|---:|
| FINANCEIRO | 0 | 3 | 1 | 4 |
| MOTOR | 1 | 2 | 3 | 6 |
| INTERFACE E REGRAS | 0 | 2 | 1 | 3 |
| REGRESSÕES E CORREÇÕES | 1 | 3 | 0 | 4 |
| **Total** | **2** | **10** | **5** | **17** |

| # | Gravidade | Lente | Achado | Decisão |
|---:|---|---|---|---|
| 1 | ALTA | MOTOR | A integridade não conferia a marca de retida nem a referência fora dos lançamentos que o 03b permite; a receita marcada à mão ficava sem como ser recebida | Corrigido: fonte quebrada, também na trava |
| 2 | ALTA | REGRESSÕES | O rateio por dias de quem saiu e voltou repartia pelos dias recontados em D: o resultado da passagem vendida mudava com um fato posterior | Corrigido: a composição da base gravada (`composicao_dias`) |
| 3 | MÉDIA | FINANCEIRO | A baixa com desconto deixava o depósito da venda negativo | Corrigido: `RETENCAO_MAIOR_QUE_RECEBIMENTO` na baixa |
| 4 | MÉDIA | FINANCEIRO | A correção da conta de um avulso pago, de despesa para receita, invertia o lado de um pagamento passado | Corrigido: `TIPO_DA_PARCELA_PAGA` |
| 5 | MÉDIA | FINANCEIRO | A margem por arroba saía nula na venda por kg vivo com o peso de cada animal | Corrigido: as arrobas estimadas pelo rendimento padrão |
| 6 | MÉDIA | MOTOR | O mesmo do 3 (o caso do 07, 2.2) | Corrigido (mesmo conserto) |
| 7 | MÉDIA | MOTOR | Mudar o saldo inicial, a data dele ou a arroba mudava números fechados sem o aviso | Corrigido: `avisoDosParametros_` |
| 8 | MÉDIA | INTERFACE | As tabelas do Financeiro paravam em "Linhas por página" sem a paginação | Corrigido |
| 9 | MÉDIA | INTERFACE | "Vencidos em aberto" com R$ 0,00 quando só havia a receber vencido | Corrigido: dois cartões |
| 10 | MÉDIA | REGRESSÕES | `FALTA_NO_RATEIO` obrigava a ratear o saldo de abertura a quem não tinha valor | Corrigido: só os que receberam o lançamento |
| 11 | MÉDIA | REGRESSÕES | A correção de cadastro mudava o patrimônio de meses fechados sem o aviso | Corrigido: desde o marco zero |
| 12 | MÉDIA | REGRESSÕES | O bloco do histórico (antes do marco zero) pedia o aviso dizendo que mudava números do fechado | Corrigido: não pede; os outros dizem "podem mudar" |
| 13 | BAIXA | FINANCEIRO | O rateio corrigido para depois do re-rateio que o substituiu não valia em data nenhuma | Corrigido: `RATEIO_SUBSTITUIDO` |
| 14 | BAIXA | MOTOR | A recusa `ENCONTRO_DE_CONTAS` falava em encontro de contas numa baixa comum | Corrigido: frase própria |
| 15 | BAIXA | MOTOR | O arrendamento aceitava o rateio pelos dias de outro período | Corrigido: `ARRENDAMENTO_FORA_DO_PERIODO` e a invariante 25 |
| 16 | BAIXA | MOTOR | Falso positivo do oráculo b1 (parcelas gêmeas, semente 77700107) | Corrigido no oráculo, com a sequência fixa |
| 17 | BAIXA | INTERFACE | A 360 px, as marcas do eixo das barras ainda se sobrepunham | Corrigido |

O fuzz da etapa (300 × 100) deu 0 falhas; uma leva interrompida antes achou um falso positivo do oráculo (13100039), consertado no
oráculo e fixado.

### 6.5 Balanço das três primeiras rodadas, antes da convergência: a rodada 3 terminou sem achado alto? Não

Este balanço é o da entrega (29/11/2026). A convergência (seção 6.6) fez mais três rodadas depois dele.

| Rodada | Achados | Distintos | ALTA | MÉDIA | BAIXA | Conserto incompleto ou regressão (pelo título) |
|---|---:|---:|---:|---:|---:|---:|
| 1 (a entrega e as três passadas) | 24 | 20 | 8 | 10 | 6 | — |
| 2 (os consertos da 1) | 22 | 21 | 5 | 12 | 5 | 6 (27%), mais 2 de peças da rodada 1 |
| 3 (os consertos da 2) | 17 | 16 | 2 | 10 | 5 | 4 (24%) |
| **Total** | **63** | **57** | **15** | **32** | **16** | |

**A rodada 3, a última da entrega, terminou sem achado alto? Não.** A rodada 3 achou 2 altos: a integridade que não conferia a marca de retida e a
referência fora dos lançamentos em que o 03b as permite (MOTOR), e a correção incompleta do rateio por dias de quem saiu e voltou,
que repartia pelos dias recontados em D (REGRESSÕES). Os dois foram corrigidos e têm teste que falha no código de antes. **Nenhuma
revisão examinou os 17 consertos da rodada 3**: a orquestração previa três rodadas.

O que os números mostram:
- **A tendência é de queda em todas as medidas**: o total (24, 22, 17), os altos (8, 5, 2) e a parte de conserto incompleto (27% e
  24%). Na Fase 3, as três primeiras rodadas também caíram nos altos (14, 8, 5), e as três revisões seguintes ficaram em 17 achados
  cada, com 7, 7 e 10 altos. Sem uma rodada depois da terceira, a queda desta fase não está demonstrada como convergência.
- **Uma classe repetiu nas três rodadas com alto**: o rateio e a passagem pela fazenda numa data (rodada 1, achado 8: a alocação sem
  passagem em D; rodada 2, achados 1 e 2: quem saiu e voltou; rodada 3, achado 2: os dias recontados). Cada conserto foi para a regra
  única (`Conciliacao.alocadasEm`, `partesPorDias`, a composição gravada), e a rodada seguinte achou um caso que ela não cobria.
- **A integridade das cópias e marcas** teve alto nas rodadas 1 (achados 3, 5 e 6) e 3 (achado 1): a verificação não conferia um
  fato novo do financeiro. A lição (a) das fases anteriores — fato novo, checagem nova — continuou sendo violada pela própria fase.
- **O período fechado** teve achados nas três rodadas (rodada 1: 2, 11, 12 e 17; rodada 2: 6; rodada 3: 7, 11 e 12), mas só alto na
  1. A regra foi estendida a todo comando que muda um número fechado; a lacuna registrada pelo teste aleatório desde a passada 1 (a
  saída retroativa num mês fechado sem o aviso) foi fechada na rodada 2 (`avisoDoRebanho_`).
- **O encontro de contas** teve alto só na rodada 1 (achado 4) e médios na 3 (o desconto que deixa o depósito negativo).

**A etapa da documentação (29/11/2026): confirmação com o código da entrega.** O `src/` não mudou naquela etapa (só documentos).
Com ele, a leva de confirmação: **100 sementes novas × 100 passos** (13300000 a 13300099, 2 processos de 50, cada um ao lado de
outra execução daquela etapa: o `npm test` final e os arquivos rodados sozinhos): 6.407 aceitos, 2.947 recusados, **0 falhas**. Pelo `FUZZ_COBERTURA`, foram conferidos: a conciliação em
6.095 passos (62.326 fins de mês pelo modelo das três visões), 26.916 rateios ao centavo, 81.163 animais no patrimônio contra o
modelo e 23.044 no custo contra as linhas cruas; o caixa numa data passada em 6.093 passos (1.570 com a parcela dividida depois de
D); 1.409 passagens encerradas iguais depois de um fato posterior a elas; 3.630 correções sem mudança aceitas e conferidas (2.130
pela entrada do servidor e 1.500 pela do gerador), com 199.321 consultas conferidas depois delas, e 1.344 mudanças de um campo; a
viagem no tempo comparou 891.516 unidades. Das interações da Fase 4: 185 baixas aceitas (44 em parte, 31 em lote, 17 pelo
encontro de contas), 50 desfeitas e 37 transportadas na correção; 49 arrendamentos; pelo oráculo do período fechado, 151 rateios
que mudaram uma data fechada, 25 que mudaram o custo de quem saiu no fechado, 76 registros do rebanho com o aviso, 5 divisões no
dia fechado, 115 preços com vigência no fechado, 5 mudanças do saldo inicial e 382 comandos de cadastro sem aviso com os números
do fechado iguais; e as recusas esperadas `TIPO_DA_PARCELA_PAGA` (91), `RATEIO_SUBSTITUIDO` (33), `REFERENCIA_RATEIO` (26) e
`ARRENDAMENTO_FORA_DO_PERIODO` (24). Como nas etapas anteriores, uma leva limpa mostra que os oráculos não acham defeito com este
código; não mostra que não haja defeito que eles não enxerguem (seção 6.1, "O que esta tabela não mostra").

### 6.6 Convergência da revisão

**Por quê.** A entrega terminou com 2 altos na rodada 3 e os 17 consertos dela sem revisão (seção 6.5). A orquestração passou a
fazer rodadas extras, cada uma sobre os consertos da anterior e os caminhos que eles tocam, com as mesmas quatro lentes (FINANCEIRO,
MOTOR, INTERFACE E REGRAS, REGRESSÕES E CORREÇÕES), até uma rodada sem achado ALTO confirmado. Cada achado passou por uma
verificação independente antes do conserto, que podia refutá-lo ou rebaixar a gravidade. Depois dela, o conserto decidia, achado a
achado, entre corrigir (com o teste do caminho escrito antes e conferido falhando no código de antes), refutar com o motivo ou adiar.

Rodaram três rodadas extras, a 4, a 5 e a 6. Entre a 5 e a 6, uma etapa fora da revisão mudou código: a cota da Google Sheets API
(CONTRATOS 69), achada na implantação na conta real em 06/12/2026 (seção 6.6.4). A rodada 6 examinou o código já com ela.

| Rodada | O que examinou | Achados | Distintos | ALTA | MÉDIA | BAIXA | Refutados ou rebaixados pela verificação | Decisão do conserto |
|---|---|---:|---:|---:|---:|---:|---:|---|
| 4 | os 17 consertos da rodada 3 | 16 | 13 | 2 | 11 | 3 | 0 | 15 corrigidos, 1 refutado (o 14, BAIXA) |
| 5 | os consertos da rodada 4 | 17 | 11 | 3 | 12 | 2 | 0 | 17 corrigidos |
| 6 | os consertos da rodada 5 e a etapa da cota | 7 | 6 | 0 | 5 | 2 | 0 | 7 corrigidos |
| **Total** | | **40** | **30** | **5** | **28** | **7** | **0** | **39 corrigidos, 1 refutado** |

**Os ALTOS refutados ou rebaixados pela verificação independente: nenhum.** Nas três rodadas, a verificação não refutou nem
rebaixou achado nenhum, alto ou não. Os 5 altos (2 na rodada 4 e 3 na rodada 5, estes o mesmo defeito visto por três lentes) foram
confirmados e corrigidos. O zero da rodada 6 também não veio de rebaixamento: os revisores não classificaram nenhum achado como
alto. A única recusa foi do conserto, não da verificação: o achado 14 da rodada 4 (BAIXA), refutado porque o comportamento
apontado é o que o desenho pede (seção 6.6.2).

#### 6.6.1 Como ler as tabelas

- "Distintos" junta o mesmo defeito visto por lentes diferentes, pela leitura do conserto (os pares estão em cada rodada).
- "Conserto incompleto ou regressão (pelo título)" conta os achados cujo título cita um conserto da rodada anterior ("[R3 achado
  2, correção incompleta]", "[R4 incompleto]", "Regressão do conserto do R5 achado 13"). A partir da rodada 4, os revisores passaram a
  marcar no título o conserto a que o achado se refere. Por isso a parte das rodadas 4 a 6 não se compara de igual para igual com a
  das rodadas 2 e 3, em que a marca era menos sistemática.
- Cada achado corrigido tem o teste do caminho em `tests/revisao4.fase4.*`, `tests/revisao5.fase4.*` e `tests/revisao6.fase4.*` (servidor) e
  em `tests/ui/revisao4.fase4.test.js`, `tests/ui/revisao5.fase4.test.js` e `tests/ui/revisao6.fase4.test.js` (navegador). O
  detalhe de cada conserto está no CONTRATOS, seções 67 (rodada 4), 68 (rodada 5) e 70 (rodada 6), e no `CHANGELOG`.

#### 6.6.2 Rodada 4 (os consertos da rodada 3)

**16 achados (2 altos, 11 médios e 3 baixos), 13 distintos**: três pares são o mesmo defeito visto por lentes diferentes (5 e 12, 6 e
8, 9 e 13). O 10 recebeu o mesmo conserto do 4. **15 CORRIGIDOS e 1 REFUTADO** (o 14); nenhum adiado. Pelo título, 13 dos 16 (81%)
são conserto incompleto ou regressão da rodada 3: 5 citam o achado 7 (o período fechado pelo cadastro) e 3 o achado 2 (o rateio
por dias de quem saiu e voltou).

| Lente | ALTA | MÉDIA | BAIXA | Total |
|---|---:|---:|---:|---:|
| FINANCEIRO | 1 | 2 | 1 | 4 |
| MOTOR | 1 | 3 | 0 | 4 |
| INTERFACE E REGRAS | 0 | 4 | 2 | 6 |
| REGRESSÕES E CORREÇÕES | 0 | 2 | 0 | 2 |
| **Total** | **2** | **11** | **3** | **16** |

| # | Gravidade | Lente | Achado | Decisão |
|---:|---|---|---|---|
| 1 | ALTA | FINANCEIRO | Conserto incompleto da rodada 3, achado 2: estornar a volta ao rebanho, ou corrigi-la para depois do período, jogava o custo dos dias da passagem nova na passagem já vendida e mudava o resultado de uma venda de mês fechado, sem PERIODO_BLOQUEADO | Corrigido: o trecho sem passagem em D é custeio não alocado de D, nunca da passagem encerrada (`Conciliacao.partesDaAlocacao`); a trava pede o aviso pelas passagens encerradas no fechado (`avisoDasPassagens_`) |
| 2 | ALTA | MOTOR | Conserto incompleto da rodada 3, achado 2: a integridade conferia só a forma e a soma da composição dos dias; os dias passados à mão de um trecho para outro, com a mesma soma, não eram acusados e mudavam o resultado da venda | Corrigido: `Rateio.desatualizado` compara a composição refeita com a gravada (RATEIO_DESATUALIZADO e BASE_RATEIO, com a marca `trechos`). Decisão: não é fonte quebrada, porque não se distingue de um fato posterior legítimo |
| 3 | MÉDIA | FINANCEIRO | A composição gravada ficava velha sem alerta: o rateio desatualizado só comparava os dias totais de cada animal | Corrigido (a mesma comparação do 2) |
| 4 | MÉDIA | FINANCEIRO | O conserto da rodada 3, achado 5, pegava o parâmetro de hoje: a margem por arroba de uma venda passada mudava com o rendimento padrão de hoje | Corrigido: a venda guarda a arroba e o rendimento do dia do registro (`VENDA.parametros_arroba`, fato congelado, na tabela da correção) |
| 5 | MÉDIA | MOTOR | Regressão do conserto da rodada 3, achado 12: o bloco importado com uma pesagem anterior ao marco zero não pedia PERIODO_BLOQUEADO e mudava o patrimônio de meses fechados | Corrigido: o bloco com registro do histórico pede o aviso (fora a transferência); a frase cita a data real do registro |
| 6 | MÉDIA | MOTOR | Conserto incompleto da rodada 3, achado 7: a categoria nova reclassificava animais em toda data e mudava o patrimônio do fechado sem o aviso | Corrigido: a criação da categoria entra no escopo da trava (`avisoDosParametros_`) |
| 7 | MÉDIA | MOTOR | Rateio por dias datado dentro do período: numa data antes da volta, a passagem vendida recebia também os dias da passagem seguinte | Corrigido (a regra do 1) |
| 8 | MÉDIA | INTERFACE | O mesmo do 6 | Corrigido com o 6 |
| 9 | MÉDIA | INTERFACE | A folha da categoria não tinha justificativa: com o mês fechado, a edição que pede PERIODO_BLOQUEADO não se gravava pela tela | Corrigido: o "Motivo da mudança" na folha da categoria |
| 10 | MÉDIA | INTERFACE | A margem por arroba de quem saiu em mês fechado mudava com a arroba e o rendimento de hoje, sem aviso | Corrigido com o 4 |
| 11 | MÉDIA | INTERFACE | O custo por pasto do mês fechado era reclassificado pela posse de hoje: `pasto.salvar` passava um pasto de "arrendados" para "próprios" sem aviso | Corrigido: `avisoDosPastos_` pede o aviso quando muda a posse ou a área de um pasto com custeio no fechado; o motivo na folha do pasto. A posse e a área continuam sem vigência (03a) |
| 12 | MÉDIA | REGRESSÕES | O mesmo do 5 | Corrigido com o 5 |
| 13 | MÉDIA | REGRESSÕES | O mesmo do 9 | Corrigido com o 9 |
| 14 | BAIXA | FINANCEIRO | `RATEIO_SUBSTITUIDO` olhava só os rateios posteriores: um re-rateio datado antes do que ele substitui era aceito | **REFUTADO** pelo conserto: é o re-rateio retroativo que o desenho pede (CONTRATOS 57 e 67.7; CT-13 f, o re-rateio no mesmo dia); a recusa quebrava dois testes do desenho e foi desfeita |
| 15 | BAIXA | INTERFACE | Os avisos do período fechado pelo cadastro usavam o nome interno do parâmetro e tinham frase truncada | Corrigido: os nomes da tela ("Mudar o saldo inicial do caixa muda…", "Mudar a categoria Boi muda…") |
| 16 | BAIXA | INTERFACE | As frases das telas não acompanharam os consertos dos achados 5 e 9 da rodada 3 | Corrigido: as notas do fluxo, da margem e do fechamento |

Testes do caminho: `tests/revisao4.fase4.rateio.test.js` (6), `tests/revisao4.fase4.periodo.test.js` (5) e
`tests/ui/revisao4.fase4.test.js` (5 de navegador, a 1280 e a 360 px), mais as duas sequências do achado 1 em
`tests/fase4.fuzz.regressoes.test.js`. Pelo registro da rodada, os testes novos falham numa cópia do código de antes (`365b015`). O teste
aleatório ganhou o modelo pela regra nova, o oráculo da passagem encerrada sem a isenção e o retrato das passagens do fechado.
Leva da rodada, com o código final: 300 sementes × 100 passos (13410000 a 13410299), 19.319 aceitos, 8.646 recusados, **0 falhas**.
A leva anterior, interrompida, acusou dois falsos positivos do oráculo novo (sementes 13400008 e 13400194: a política IGNORA do
aviso), e a primeira versão do retrato do fechado, outro (o pasto novo nas sementes fixas). Os dois foram consertados no oráculo.
Suíte no fim da rodada: `npm test` 1.103 de 1.103 e `ui:check` 263 de 263.

#### 6.6.3 Rodada 5 (os consertos da rodada 4)

**17 achados (3 altos, 12 médios e 2 baixos), 11 distintos**: os três altos são o mesmo defeito, de três lentes (1, 2 e 3); também
são iguais o 4, o 7 e o 10; o 5 e o 11; o 8 e o 15. **17 CORRIGIDOS**, nenhum refutado nem adiado. Pelo título, 14 dos 17 (82%) são
conserto incompleto ou regressão da rodada 4.

| Lente | ALTA | MÉDIA | BAIXA | Total |
|---|---:|---:|---:|---:|
| FINANCEIRO | 1 | 3 | 0 | 4 |
| MOTOR | 1 | 3 | 1 | 5 |
| INTERFACE E REGRAS | 0 | 4 | 0 | 4 |
| REGRESSÕES E CORREÇÕES | 1 | 2 | 1 | 4 |
| **Total** | **3** | **12** | **2** | **17** |

| # | Gravidade | Lente | Achado | Decisão |
|---:|---|---|---|---|
| 1 | ALTA | FINANCEIRO | Conserto incompleto da rodada 4 (achados 4 e 10): `VENDA.parametros_arroba`, o fato congelado criado na rodada 4, não tinha checagem na integridade nem na trava. Mexido à mão, mudava a margem por arroba, também a de mês fechado, sem achado, e a correção da venda copiava o valor adulterado | Corrigido: `AuditService.conferirParametrosArroba_` na checagem COPIAS, a mesma `conferirDominio_` da trava. Acusa a chave fora da venda, a forma errada e o valor diferente do de CONFIGURACOES no instante do registro do primeiro da cadeia, pela AUDITORIA (o mesmo instante ordenado pelas operações). A correção que copiaria o valor mexido é recusada (INTEGRIDADE_COPIAS) |
| 2 | ALTA | MOTOR | O mesmo do 1 | Corrigido com o 1 |
| 3 | ALTA | REGRESSÕES | O mesmo do 1 | Corrigido com o 1 |
| 4 | MÉDIA | FINANCEIRO | Conserto incompleto da rodada 4, achado 11: mudar a posse de um pasto sem custeio no mês fechado mudava os animais-dia e o R$ por animal-dia de "próprios" e "arrendados" desse mês sem PERIODO_BLOQUEADO | Corrigido: `avisoDosPastos_` compara o retrato do custo por pasto de cada mês fechado (`retratoDosPastos_`) |
| 5 | MÉDIA | FINANCEIRO | Conserto incompleto da rodada 4, achados 6 e 8: a categoria nova mudava o patrimônio por categoria do mês fechado sem o aviso quando o total não mudava | Corrigido: `Patrimonio.retratoNaData`; a trava compara os grupos por categoria e por pasto (`patrimonioMudou_`) |
| 6 | MÉDIA | FINANCEIRO | A transferência retroativa dentro do mês fechado mudava o custo por pasto e o patrimônio por pasto sem o aviso | Corrigido: os números do fechado que a trava compara incluem o custo por pasto e os grupos do patrimônio |
| 7 | MÉDIA | MOTOR | O mesmo do 4 | Corrigido com o 4 |
| 8 | MÉDIA | MOTOR | Conserto da rodada 4, achados 1 e 7: a parte da alocação sem passagem aparecia na ficha como "lançamento de passagem anterior", e o detalhe do lançamento listava o valor inteiro do animal | Corrigido: `sem_passagem` no item, no bloco H e no custo do animal, com a nota do sem alocar; no detalhe, `alocado_em_d` e `nao_alocado`, que somam o lançamento |
| 9 | MÉDIA | MOTOR | Conserto incompleto da rodada 4, achado 1: o rateio por dias sem composição (gravado antes da rodada 3, ou com a composição apagada à mão) ainda dava à passagem vendida o aluguel dos dias depois da saída | Corrigido: sem a composição, os dias que em D não estão em passagem nenhuma ficam sem passagem, limitados aos dias fora de toda passagem. O teste aleatório ganhou o gerador do rateio antigo |
| 10 | MÉDIA | INTERFACE | O mesmo do 4 | Corrigido com o 4 |
| 11 | MÉDIA | INTERFACE | O mesmo do 5 | Corrigido com o 5 |
| 12 | MÉDIA | INTERFACE | Lista dos lançamentos: com o filtro "Competência até", a coluna "Sem alocar aos animais" mostrava o valor naquela data sem dizer a data, e contradizia o detalhe do mesmo lançamento | Corrigido: `alocado_em`; a lista e o detalhe dizem a data |
| 13 | MÉDIA | INTERFACE | A 1280 px, os valores em dinheiro quebravam no meio do número | Corrigido: a coluna numérica sem quebra de linha; a tabela rola dentro da caixa dela |
| 14 | MÉDIA | REGRESSÕES | Conserto incompleto da rodada 4: a venda anterior à rodada 4, corrigida "sem mudar nada", gravava a arroba e o rendimento de hoje | Corrigido: sem os parâmetros no original, os do instante do registro do primeiro da cadeia, pela AUDITORIA |
| 15 | MÉDIA | REGRESSÕES | O mesmo do 8 (a ficha, bloco H) | Corrigido com o 8 |
| 16 | BAIXA | MOTOR | Conserto incompleto da rodada 4: a compra por arroba continuava conferida com a arroba de hoje, e a correção só da nota fiscal pedia VALOR_DIVERGENTE com uma conta falsa | Corrigido: `Correcao 'COMPRA.parametros_arroba'`, pela AUDITORIA, também com a mudança no mesmo instante do relógio |
| 17 | BAIXA | REGRESSÕES | Falso "rateio desatualizado" do conserto da rodada 4: trechos que mudam dentro da mesma passagem acendiam o alerta e o BASE_RATEIO | Corrigido: compara os dias de cada passagem (`Conciliacao.diasPorPassagem`) |

Testes do caminho: `tests/revisao5.fase4.arroba.test.js` (9), `tests/revisao5.fase4.periodo.test.js` (4),
`tests/revisao5.fase4.rateio.test.js` (7) e `tests/ui/revisao5.fase4.test.js` (3 de navegador). Pelo registro da rodada, os 20 de
Node e os 3 de navegador falham numa cópia do código de antes (`9d658f0`). Levas com o código final: 300 sementes × 100 passos
(13590000 a 13590299), 19.179 aceitos, 8.736 recusados, **0 falhas**; e, antes das retomadas de 08/12/2026, 300 × 100 (13530000 a
13530299), 19.058 aceitos, 8.978 recusados, 0 falhas. As levas interrompidas acharam um falso positivo do oráculo (13510151) e **um
defeito do sistema anterior à rodada** (13520240): a cria de mãe conhecida, sem data de nascimento, cadastrada numa entrada de junho,
reclassificava a mãe em janeiro fechado sem PERIODO_BLOQUEADO. Foi consertado com o teste do caminho. Suíte no fim da rodada:
`npm test` 1.123 de 1.123 e `ui:check` 266 de 266.

#### 6.6.4 Entre as rodadas 5 e 6: a cota da Google Sheets API (fora da revisão)

A implantação da entrega (`7ef1dee`) na conta real, em 06/12/2026, pela sessão local do dono (`docs/implantacao/resultados/`), achou
a causa do `INTERNAL` da base de demonstração: a cota de 60 leituras e 60 gravações por minuto por usuário da Sheets API. A etapa de
08/12/2026 (CONTRATOS 69) mudou o `Database`, o `UnitOfWork`, a `Api`, o `TestRunner` e o cliente: as leituras por comando caíram
de 8 a 13 para 3, a recusa de cota passou a ser repetida com espera, e entrou o código QUOTA. A etapa não teve rodada de revisão
própria. A rodada 6 examinou o código com ela e achou um defeito dela (o achado 6, BAIXA).

A leva da etapa (300 sementes × 100 passos, 13620000 a 13620299, contando as requisições) achou **um defeito do sistema anterior
à etapa** (13620147): a correção sem mudança da compra que traz de volta um animal histórico, transferido depois, era recusada com
"animal não encontrado". Também achou duas falhas do próprio oráculo: o teto de leituras da recusa da importação e a margem de
outra passagem (13620173). Tudo foi consertado com teste, e a leva refeita deu 300 de 300. Suíte no fim da etapa: `npm test` 1.145 de
1.145 e `ui:check` 267 de 267.

#### 6.6.5 Rodada 6 (os consertos da rodada 5 e a etapa da cota)

**7 achados (nenhum alto, 5 médios e 2 baixos), 6 distintos**: o 3 e o 5 são o mesmo defeito, de duas lentes. **7 CORRIGIDOS**,
nenhum refutado nem adiado. Pelo título, 5 dos 7 (71%) são conserto incompleto ou regressão da rodada 5; o 6 é da etapa da cota.

| Lente | ALTA | MÉDIA | BAIXA | Total |
|---|---:|---:|---:|---:|
| FINANCEIRO | 0 | 1 | 0 | 1 |
| MOTOR | 0 | 1 | 0 | 1 |
| INTERFACE E REGRAS | 0 | 2 | 2 | 4 |
| REGRESSÕES E CORREÇÕES | 0 | 1 | 0 | 1 |
| **Total** | **0** | **5** | **2** | **7** |

| # | Gravidade | Lente | Achado | Decisão |
|---:|---|---|---|---|
| 1 | MÉDIA | FINANCEIRO | Conserto incompleto da rodada 5 (o período fechado e a categoria): com o mês fechado, mudar a faixa de idade de uma categoria mudava o custo e o resultado de um animal que saiu nesse mês, sem PERIODO_BLOQUEADO. Acontecia no rateio por dias antigo, sem composição, do escopo CATEGORIA, que recontava os dias pela categoria de hoje | Corrigido: esse rateio reparte pelos dias de presença no rebanho; a categoria de hoje não entra em conta nenhuma do rateio gravado. O gerador do rateio antigo passou a incluir o escopo CATEGORIA |
| 2 | MÉDIA | MOTOR | Conserto incompleto da rodada 5, achado 9: no rateio por dias com composição, uma saída lançada depois com data anterior (a morte descoberta depois, a venda corrigida para antes) deixava na passagem encerrada o aluguel dos dias depois da saída; o mesmo rateio sem composição dava outro número | Corrigido: `Conciliacao.diasDoTrecho_`, cada dia do trecho vai para a passagem que o contém em D, e o dia fora de toda passagem fica sem alocar. Com e sem a composição, os mesmos fatos dão o mesmo número; o modelo do teste aleatório reparte dia a dia |
| 3 | MÉDIA | INTERFACE | Conserto incompleto da rodada 5, achado 8: no detalhe do lançamento, a coluna "Valor do animal" mostrava o valor gravado, não o que está alocado na data; a soma dava o lançamento inteiro, não o "Distribuído" | Corrigido: a coluna "No custo do animal em <data>" (o alocado em D); com parte fora do rebanho, "Pelo rateio" e "Sem alocar (fora do rebanho)" ao lado |
| 4 | MÉDIA | INTERFACE | "Custo por animal" numa data passada: a nota mandava tocar no animal "para ver cada valor", mas o toque abria a ficha com os números de hoje, sem dizer a data | Corrigido: a tela nova do custo do animal naquela data e naquela passagem, com a ficha a um toque; `financeiro.custosAnimal` aceita `entrada` |
| 5 | MÉDIA | REGRESSÕES | O mesmo do 3, visto pela ficha do animal | Corrigido com o 3 |
| 6 | BAIXA | INTERFACE | CONTRATOS 69.5 contra o código (a etapa da cota): as consultas do Financeiro não mostravam "O Google limitou o ritmo; tentando de novo…", e o erro final de uma consulta falava em "não duplica o lançamento" | Corrigido: a faixa da espera nas consultas e na tela sob demanda; a mensagem própria da consulta; a seção 69.5 reescrita |
| 7 | BAIXA | INTERFACE | Regressão do conserto da rodada 5, achado 13: a coluna numérica sem quebra de linha punha numa linha só as mensagens longas da margem por arroba, e a tabela de custos ficava com 2.424 px | Corrigido: `UI.semValor` (o traço e o motivo embaixo, em linhas); o dinheiro continua numa linha |

Testes do caminho: `tests/revisao6.fase4.rateio.test.js` (10 de Node) e `tests/ui/revisao6.fase4.test.js` (9 de navegador). Pelo
registro da rodada, 7 dos 10 de Node e os 9 de navegador falham numa cópia do código de antes (`8271439`). Os outros 3 de Node são o
roteiro do achado 2 no rateio sem composição, que o código de antes já fazia certo e que o conserto tinha de igualar. Leva da rodada,
com o código final: 300 sementes × 100 passos (13700000 a 13700299), 19.165 aceitos, 8.791 recusados, **0 falhas**. A mesma leva
sobre o código de antes (`8271439`) falhou em 3 das 9 primeiras sementes terminadas (`CUSTOS:MODELO`): os oráculos novos pegam o
defeito. Suíte no fim da rodada: `npm test` 1.155 de 1.155 e `ui:check` 276 de 276.

#### 6.6.6 Balanço: a última rodada terminou sem achado ALTO confirmado? Sim — e isso ainda não fecha a fase

| Rodada | Achados | Distintos | ALTA | MÉDIA | BAIXA | Conserto incompleto ou regressão (pelo título) | Refutados ou rebaixados pela verificação |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 (a entrega e as três passadas) | 24 | 20 | 8 | 10 | 6 | — | — |
| 2 (os consertos da 1) | 22 | 21 | 5 | 12 | 5 | 6 (27%) | — |
| 3 (os consertos da 2) | 17 | 16 | 2 | 10 | 5 | 4 (24%) | — |
| 4 (os consertos da 3) | 16 | 13 | 2 | 11 | 3 | 13 (81%) | 0 |
| 5 (os consertos da 4) | 17 | 11 | 3 | 12 | 2 | 14 (82%) | 0 |
| 6 (os consertos da 5 e a cota) | 7 | 6 | 0 | 5 | 2 | 5 (71%) | 0 |
| **Total** | **103** | **87** | **20** | **60** | **23** | | **0 nas rodadas 4 a 6** |

As rodadas 1 a 3 não registraram a verificação à parte; os achados delas foram todos confirmados pelo conserto. Nas seis rodadas, o
conserto refutou um achado (o 14 da rodada 4, BAIXA) e não adiou nenhum: 102 corrigidos, cada um com o teste do caminho.

**A última rodada terminou sem achado ALTO confirmado? Sim.** A rodada 6 não teve nenhum achado alto, e a verificação independente
não rebaixou nada para chegar a esse zero. O critério da convergência foi cumprido na terceira rodada extra. Os 7 achados dela (5
médios e 2 baixos) foram corrigidos, com teste que falha no código de antes.

O que isso não quer dizer:
1. **Os 7 consertos da rodada 6 não foram revisados.** A orquestração para na primeira rodada sem alto. Nas rodadas 4 a 6, de 71% a
   82% dos achados eram de consertos da rodada anterior. Pelo histórico, é provável que algum conserto da 6 esteja incompleto. O que
   ela mudou: a regra dos trechos do rateio por dias (`diasDoTrecho_`), na classe que teve achado nas seis rodadas; o rateio antigo
   do escopo CATEGORIA; uma tela nova (o custo do animal numa data) com um parâmetro novo de consulta (`entrada`); a espera da cota
   nas consultas; e o motivo do "—" nas colunas numéricas.
2. **Uma rodada sem alto é uma amostra.** Os totais foram 24, 22, 17, 16, 17 e 7, e os altos 8, 5, 2, 2, 3 e 0. A queda para 7 é a
   maior da fase, mas aconteceu uma vez. Na Fase 3, a queda das três primeiras rodadas foi seguida de alta (seção 6.5).
3. **Os médios da rodada 6 mexiam em dinheiro.** O 1 e o 2 davam o custo e o resultado errados de quem saiu, um deles em mês fechado
   sem o aviso. Ficaram médios porque exigem o rateio antigo, sem composição, ou uma saída lançada depois com data anterior.

Pela leitura desta etapa, os achados das rodadas extras se distribuem assim:

| Classe | Rodada 4 | Rodada 5 | Rodada 6 |
|---|---|---|---|
| O rateio e a passagem do animal numa data (a composição, a parte sem passagem, o rateio antigo) | 4 (1, 3, 7, 14), 1 alto | 4 (8, 9, 15, 17), nenhum alto | 1 (2), nenhum alto |
| O fato congelado novo sem checagem na integridade e na trava | 1 (2: a composição criada na rodada 3), 1 alto | 3 (1, 2 e 3: a arroba guardada na venda, criada na rodada 4), 3 altos | nenhum |
| O período fechado: o que a trava compara | 5 (5, 6, 8, 11, 12) | 6 (4, 5, 6, 7, 10, 11) | nenhum |
| A regra de tempo: o parâmetro ou o cadastro de hoje num número passado | 2 (4, 10) | 2 (14, 16) | 1 (1) |
| Telas e frases | 4 (9, 13, 15, 16) | 2 (12, 13) | 5 (3, 4, 5, 6, 7) |
| **Total** | **16** | **17** | **7** |

- **O fato congelado novo é o que deu alto nas rodadas extras.** Cada vez que um conserto criou um fato congelado, a rodada seguinte
  achou o fato sem checagem na integridade e na trava. A composição dos dias, criada na rodada 3, gerou o alto 2 da rodada 4. A
  arroba guardada na venda, criada na rodada 4, gerou os altos da rodada 5. É a lição (a) das fases anteriores (fato novo, checagem
  nova), violada pela própria convergência. As rodadas 5 e 6 não criaram campo de payload novo, e a rodada 6 não teve achado dessa
  classe. O próximo conserto que criar um fato congelado precisa da checagem na mesma etapa.
- **O rateio e a passagem numa data teve achado nas seis rodadas**, com alto nas rodadas 1 a 4 e só médios na 5 e na 6. Cada
  conserto refez a regra única (`alocadasEm`, `partesPorDias`, a composição gravada, a parte sem passagem, os trechos dia a dia), e a
  rodada seguinte achou um caso que ela não cobria. O conserto da rodada 6 junta os dois caminhos (com e sem composição) num número
  só, conferido pelo modelo do teste aleatório. Nenhuma revisão o examinou.
- **O período fechado teve 5 e 6 médios nas rodadas 4 e 5, e nenhum na 6**, depois de a trava passar a comparar os números como a
  tela os mostra: o custo por pasto, os animais-dia e o patrimônio por categoria e por pasto. O achado 1 da rodada 6 pede o aviso,
  mas a causa é a regra de tempo: o rateio antigo lia a categoria de hoje.
- **A rodada 6 foi sobretudo de telas** (5 de 7): dois consertos de tela da rodada 5 incompletos ou com regressão (3/5 e 7), a
  tela que levava aos números de hoje (4) e a espera da cota, da etapa que não teve revisão (6).

**O teste aleatório e a revisão.** As levas das rodadas extras e da etapa da cota (1.500 sementes contadas: 300 da rodada 4, 600 da
5, 300 da cota e 300 da 6, mais as levas interrompidas, sem contagem registrada) acharam 2 defeitos do sistema, os dois anteriores
à rodada em que apareceram (13520240 e 13620147), e 4 falhas do próprio oráculo (13400008 e 13400194, a mesma; 13510151; o teto
de leituras da recusa da importação; 13620173); as sementes fixas acharam mais uma (o pasto novo no retrato do fechado, rodada 4).
As três rodadas acharam 40. Como antes, uma leva limpa mostra que os oráculos não acham defeito no código;
não mostra que não haja defeito que eles não enxerguem. Cada rodada acrescentou oráculos para o que achou. Na rodada 6, a
leva rodada sobre o código de antes pegou o defeito do achado 2.

**O que continua em aberto:**
1. Os 7 consertos da rodada 6, sem revisão (item 1 acima). Se houver mais uma rodada, o foco é a regra dos trechos
   (`diasDoTrecho_`) e o rateio antigo, a tela do custo do animal numa data e a espera da cota nas consultas.
2. **A versão implantada na conta do dono é a da entrega** (`7ef1dee`, `docs/implantacao/VERSAO.txt`), sem os consertos das rodadas
   4 a 6 nem a etapa da cota. A versão desta convergência ainda precisa da verificação independente da sessão de nuvem antes de entrar
   no `VERSAO.txt`. Por causa da cota, a base de demonstração levou 88 chamadas na conta real (06/12/2026).
3. Os itens da conta do dono da seção 3: conferir as três visões com um mês real, definir os preços de referência, o
   `runAcceptanceTests` no plano ACEITACAO (o DEMO terminou na conta real, com a versão da entrega), o tempo no Sheets com o
   financeiro e a trava, e as telas sob demanda no app real.
4. As limitações da seção 5 continuam. A posse e a área do pasto, as regras das categorias e os parâmetros continuam sem vigência.
   Desde as rodadas 4 e 5, mudar algum deles quando muda um número de mês fechado pede PERIODO_BLOQUEADO; num mês aberto, o número
   de uma data passada ainda muda. A margem por arroba de uma venda deixou de ser exceção: ela usa os parâmetros do dia do registro.

## 7. Veredito (09, seção 10)

```text
RELATÓRIO DE TESTES, FASE 4, 08 e 09/12/2026 (com as três passadas do teste aleatório, as três rodadas da revisão
da entrega, as três rodadas da convergência e a etapa da cota da Sheets API): o código de comportamento e os testes
são os do commit 4ec59dd, salvamento automático da orquestração no fim do conserto da rodada 6; esta etapa só
mudou documentos e não rodou commit nem push (o ebddbe7, "WIP", é um salvamento automático do fluxo de trabalho
feito durante ela, só com documentos)

1. EXECUTADO AQUI (Node)
   comando: npm test      resultado: 1.155/1.155 (1.295,7 s; 46 sementes fixas do teste aleatório: 1.773 aceitos, 0 falhas)
   cenários: CT-13 completo ok | CT-15 ok | CT-19 ok | CT-03 passo 4 ok | RN-081 a RN-083 e o caso 082 ok |
             085 a 087 ok | a conciliação sobre a base do seed ok | um ano financeiro pela api ok |
             as Fases 1 a 3 ok | consultas datadas do financeiro numa data passada ok | correção sem mudança e
             fato congelado ok | o cliente não calcula ok | o orçamento de leituras da cota por comando ok
   interface (Playwright): executado, 276/276 (783,7 s; 6 sementes fixas da tela do curral e do tronco);
             página inicial 373 KB de 450 KB; Financial 89 KB de 150 KB
   teste aleatório das rodadas extras e da cota: 1.500 sementes × 100 passos, a leva final de cada uma com 0
             falhas

2. EXECUTADO PELO DONO (pela sessão local, 06/12/2026, com a versão da ENTREGA, 7ef1dee)
   setup                        ok          34 abas, integridade sem erro
   runDiagnostics               ok          SP-01 a SP-05 e SP-09 ok; SPREADSHEET_APP com 4 divergências (não adotada)
   base de demonstração (DEMO)  completa    88 chamadas sob a cota; 304 cabeças; integridade sem erro; a
                                            conciliação das três visões fechando em 37 fins de mês

3. A EXECUTAR NA CONTA DO DONO (nível 2)
   implantar a versão da convergência         PENDENTE   depois da verificação da sessão de nuvem (VERSAO.txt)
   conferir as três visões com um mês real    PENDENTE   os três números e o extrato
   definir os preços de referência            PENDENTE   os preços e a cobertura
   runAcceptanceTests() no plano ACEITACAO    PENDENTE   relatório JSON (27 cenários), com a versão nova
   CT-15 no nível 2                           PENDENTE   o mesmo relatório
   saldo inicial do caixa e o 1º fechamento   PENDENTE   o valor, a data e o mês fechado
   telas sob demanda no app real              PENDENTE   Financeiro, Eventos e Configurações abrem
   tempos no Sheets e a espera da cota        PENDENTE   títulos, fluxo, resultado, custos, patrimônio, trava
   decisões da Fase 4                         PENDENTE   ratificar (seção 4; duas contrariam a Fase 0, uma estende a RN-082)
   itens das Fases 1 a 3                      PENDENTE   (CT-10 passo 6, modo curral, PRs: seção 3)

4. HIPÓTESES NÃO CONFERIDAS NA PLATAFORMA
   tela sob demanda no iframe (NV), agora também para o histórico e as configurações; tempo do Sheets com
   o financeiro e com a trava do período fechado; a nova tentativa e a espera da cota com o Google de
   verdade (a versão implantada é anterior à etapa da cota); as das Fases 1 a 3

5. FALHAS CONHECIDAS E DECISÃO
   nenhuma falha de teste; limitações na seção 5
   revisão: 6 rodadas, 103 achados (20 altos), 102 corrigidos com teste do caminho e 1 refutado (baixo, de
   acordo com o desenho), nenhum adiado; nas rodadas 4 a 6, a verificação independente não refutou nem
   rebaixou nenhum (as rodadas 1 a 3 não a registraram à parte)
   a última rodada (6): 0 altos, 5 médios e 2 baixos, todos corrigidos; os 7 consertos dela não foram
   revisados (seção 6.6.6)

6. VEREDITO
   a convergência da revisão terminou? sim — a rodada 6 terminou sem achado ALTO confirmado, e o zero não
   veio de rebaixamento (seção 6.6.6)
   a fase fecha? não — depende da execução na conta do dono (seção 3), sobretudo de implantar a versão da
   convergência, conferir as três visões com um mês real e definir os preços de referência; e convém uma
   revisão dos 7 consertos da rodada 6, sobretudo da regra dos trechos do rateio por dias (diasDoTrecho_),
   a classe que teve achado nas seis rodadas
```

O veredito da entrega (29/11/2026) dizia que a rodada 3 terminou com 2 altos e pedia a revisão dos 17 consertos dela. As rodadas 4
a 6 (seção 6.6) são essa revisão e as duas seguintes; o pedido passou para os 7 consertos da rodada 6.
