# Notas da sessão local: implantação no Apps Script em 06/12/2026

Estas notas são da sessão local do Claude Code no PC do dono, seguindo `RUNBOOK_SESSAO_LOCAL.md`.

Os arquivos JSON desta pasta trazem a saída do `clasp --json run <funcao>`, com duas mudanças:
- e-mails, IDs de arquivo/pasta/planilha/script/implantação, URLs com ID, o número do projeto do Google Cloud e tokens viraram `<omitido>`;
- foi acrescentado um bloco `_implantacao` com a função, o commit, a hora de início e o comando.

Todos os horários estão em UTC.

## Situação

- O commit implantado é `7ef1dee`, como manda o `VERSAO.txt`. O projeto do Apps Script é "ERP Pecuário (teste)".
- O Web App está publicado na versão 3, com acesso "somente o dono".
- O manifesto leva `"executionApi": {"access": "MYSELF"}` só na pasta de implantação, conforme a seção 5.2. Esse ajuste não foi commitado.

| Arquivo | Resultado |
|---|---|
| `2026-12-06_1547_setup.json` | `setup` pela API: banco criado com 34 abas e sementes (CONFIGURACOES 45, LISTAS 69, PLANO_CONTAS 29, CATEGORIAS 9). Gravação `SHEETS_TYPED`, com 0 divergências no corpus. 34 proteções, 2 gatilhos criados e as 5 pastas criadas. Integridade `ok`: 0 erros, 0 alertas, 26 checagens OK, 577 ms. |
| `2026-12-06_1550_runDiagnostics.json` | `ok: true`. Deram OK: SP-01 a SP-05, SP-09 (2 gatilhos listados) e RUNTIME. Deram NAO_SE_APLICA: SP-06, SP-07, SP-08 e SP-10. No corpus do SP-01, `SHEETS_TYPED` e `SHEETS_RAW` deram ok com 0 divergências; `SPREADSHEET_APP` deu **ok false, com 4 divergências**. O `coercao_geral` veio com os 19 casos; a comparação com o fixture está logo abaixo. |
| `2026-12-06_1551_runAcceptanceTests.json` | Primeira chamada com `TEST_PLAN = DEMO`, feita a pedido do dono antes do plano de aceitação. Parou em `prepararDemo_`, no 2º pasto ("Pasto do Córrego", chave `seed:pasto:1`), com `INTERNAL`. A causa está abaixo. |

### `coercao_geral` real × `tests/fixtures/coercao.json`

O fixture tem `confirmado_na_conta_real: false`. Comparando pela entrada, **5 dos 19 casos divergem** na conta real:

| Entrada | Na conta real | No fixture |
|---|---|---|
| `+55 69 99999-0000` | texto | fórmula `#ERROR!` |
| `-10 kg` | texto | fórmula `#ERROR!` |
| `2026-11-13` | data 2026-11-12 | data 2026-11-13 |
| `13/11/2026` | data 2026-11-12 | data 2026-11-13 |
| `12:30` | hora 04:30:00 | hora 12:30:00 |

O deslocamento das datas e da hora pode ser efeito de fuso no próprio `diagnosticoCoercao`, e não um comportamento do Sheets. Convém conferir isso antes de mudar o fake.

## Achado principal: cota da Google Sheets API

O `INTERNAL` da demonstração veio de cota esgotada. O registro de execuções, lido no Cloud Logging, traz a mensagem do `registrarFalha_` (`src/Api.js:298`):

> api pasto.salvar: API call to sheets.spreadsheets.get failed with error: Quota exceeded for quota metric 'Read requests'
> and limit 'Read requests per minute per user' of service 'sheets.googleapis.com' for consumer 'project_number:<omitido>'.

- **A cota padrão.** Pela página oficial de limites, a Sheets API permite 60 leituras e 60 gravações por minuto por usuário, e 300 por minuto por projeto. A cota se renova a cada minuto, e o excesso recebe HTTP 429.
- **O momento.** A chamada começou às 15:51:47, pelo relógio do PC ao lançar o clasp. A cota estourou às 15:53:01, pelo log do servidor, cerca de 73 s depois. Nesse tempo rodaram o setup da base DEMO, a carga, a propriedade, o arrendador e o 1º pasto.
- **Onde estourou.** A pilha no log mostra que o `spreadsheets.get` falhou no `catch` de `lerIntervalos_` (`src/Database.js:269-271`), depois que um `Values.batchGet` já tinha sido recusado. O `ids_()` do `catch` chama `meta()`. O erro original do `batchGet` se perde, e essa recuperação gasta mais uma leitura justamente quando a cota acabou.
- **O que não existe no código.** Não há espera nem nova tentativa para 429/cota em `src/`, e não há `Utilities.sleep`. As novas tentativas que existem são outras:
  - para LOCKED, no cliente: esperas de 2, 5 e 10 s em `JavaScript.html`;
  - na releitura otimista do servidor: `UnitOfWork`, até 3 tentativas.
- **Efeito no app.** O `INTERNAL` não é repetido, e o dono vê só "Não foi possível concluir. Tente de novo". O uso real em sequência rápida, como no modo curral, também pode bater nas 60 leituras por minuto.

Sugestões para a nuvem decidir:
- (a) Espera exponencial com nova tentativa nas chamadas Sheets/Drive, `Values.batchGet` incluído, que recebem 429 ou "Quota exceeded".
- (b) No `catch` de `lerIntervalos_`, não mascarar o erro original.
- (c) Guardar em cache, por execução, os metadados das abas. Nas primitivas `SHEETS_TYPED` e `SHEETS_RAW`, `ids_()` chama `meta()` (um `Sheets.Spreadsheets.get`) a cada chamada (`src/Database.js:245-258`).
- (d) Registrar o limite por usuário em `docs/fase-0/12-fatos-de-plataforma.md` e orientar no guia o pedido de aumento de cota.

O plano `ACEITACAO` provavelmente bate na mesma cota.

Nesta sessão, a prévia local (o harness, que não simula cota) rodou o mesmo plano DEMO até o fim: 304 cabeças, 6 pastos, integridade "sem erro", em cerca de 150 s. Essa medida não foi guardada em arquivo.

## Diferenças em relação ao roteiro (para incorporar)

1. **Seção 5.1: ativar também a Google Sheets API e a Google Drive API.** Além da Apps Script API, as duas precisam estar ativadas no projeto do Cloud. Num projeto padrão do Cloud, a API de cada serviço avançado é ativada à mão; veja a página "Advanced Google services", em "Step 2: Enable the Google Cloud API".
   - Sem a Drive API, o `setup` para nas pastas.
   - Sem a Sheets API, `SHEETS_TYPED` e `SHEETS_RAW` falham por erro de serviço e o `setup` tenta `SPREADSHEET_APP`. Nesta conta essa forma diverge em 4 casos do corpus (SP-01), então o `setup` pararia com CONFIG.
   - Numa conta em que `SPREADSHEET_APP` passasse no corpus, ela seria adotada. Só o relatório (`primitiva.resultados`) mostraria a falha das outras.
2. **Seção 5.1, passo 4: confirmar o tipo do cliente.** O roteiro já pede "App para computador". Vale acrescentar o sintoma quando se cria um cliente "Aplicativo da Web": o `clasp login --creds` falha com `Invalid redirect URL`, porque o JSON não tem `redirect_uris`.
3. **Seções 5.3 e 5.4: usar uma credencial nomeada.** Fiz o login com nome próprio, para não substituir o login padrão que o `gas:push` usa:
   `--user erp-run login --creds client_secret.json --use-project-scopes`
   Por isso a execução precisa de `--user erp-run`. Precisa também do `--json` global, porque sem ele o clasp imprime com `util.inspect`, corta os objetos aninhados e não sai JSON. Fica assim:
   `npx @google/clasp@3.4.1 --user erp-run --json run <funcao>`
   Rodei os comandos no Git Bash, onde o `npx` funciona. O clasp sai com código 0 mesmo quando o script lança erro, então é preciso olhar o campo `error`.
4. **Windows: usar `npx.cmd`.** No PowerShell com a política de execução padrão, `npx` falha porque o `npx.ps1` fica bloqueado. O `npx.cmd` funciona sem mudar a política. Nos comandos do roteiro para PowerShell, use `npx.cmd`.
5. **Gatilhos criados pela API.** A página "Execute Functions with the Apps Script API" diz que a API "cannot create Apps Script triggers". Mesmo assim, o `setup` pela API encontrou o projeto sem os gatilhos do sistema e criou os dois. O SP-09 os listou (total 2). Ainda não vi os gatilhos dispararem; confira em Acionadores, no editor.
6. **Ordem dos planos.** A pedido do dono, a base de demonstração (`TEST_PLAN = DEMO`) roda pelo `clasp run` antes do plano de aceitação. O roteiro deixava a demonstração para o dono, na seção 7.
7. **Logs pelo clasp.** O `tail-logs` precisa do ID do projeto do Cloud em `projectId`, no `.clasp.json` local. O login padrão do clasp já tem `logging.read`.
8. **Pasta de implantação.** Ela precisa ignorar `client_secret*.json`, `creds*.json` e `.clasp*.json` antes do `clasp login --creds`, pelo `.gitignore` ou pelo `.git/info/exclude`.

## Pendências

- **Validade da autorização.** A tela de consentimento está em modo de teste. Nesse modo o Google costuma vencer os tokens de atualização em cerca de 7 dias. Falta decidir o modo de publicação do app OAuth. Não verificado aqui.
- **Base de demonstração.** Pode ser retomada, porque cada comando do preparo tem chave de idempotência `seed:*` e a base DEMO não é recriada se já existir (`src/TestRunner.js:2788-2799`). Ela aguarda uma de duas coisas:
  - o aumento da cota de leitura e gravação por usuário da Sheets API, pedido pelo dono no console do Google Cloud;
  - ou o código com espera e nova tentativa.
- **Depois da demonstração.**
  - Voltar `TEST_PLAN` para `ACEITACAO`, ou apagar a propriedade.
  - Rodar o plano de aceitação.
  - A página de concorrência fica com o dono, no navegador.
