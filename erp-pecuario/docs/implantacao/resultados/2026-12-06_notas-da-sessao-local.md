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
| `2026-12-06_2315_runAcceptanceTests.json` | Última chamada do plano DEMO, a 88ª contando as três primeiras (veja "Como a base de demonstração foi concluída"). `completo: true`, `ok: true`. 304 cabeças, 6 pastos, 585 comandos, integridade "sem erro". Os totais batem com `DEMO_META` (`src/TestRunner.js:1950`): d0 240, nascimentos 255, compras 70, vendas 240, mortes 15, descartes 5, divergências 1, ativos 304. `iniciado_em` (15:52:02) é o início do plano na 1ª chamada, guardado no cursor; `terminado_em` (23:16:28) é o fim da 88ª. |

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
- **O momento.** O clasp foi lançado às 15:51:47. O script começou às 15:52:02, conforme o `iniciado_em` do relatório DEMO. A cota estourou às 15:53:01, pelo log do servidor, cerca de 59 s depois do início do script. Nesse tempo rodaram o setup da base DEMO, a carga, a propriedade, o arrendador e o 1º pasto.
- **Onde estourou.** A pilha no log mostra que o `spreadsheets.get` falhou no `catch` de `lerIntervalos_` (`src/Database.js:269-271`), depois que um `Values.batchGet` já tinha sido recusado. O `ids_()` do `catch` chama `meta()`. O erro original do `batchGet` se perde, e essa recuperação gasta mais uma leitura justamente quando a cota acabou.
- **O que não existe no código.** Não há espera nem nova tentativa para 429/cota em `src/`, e não há `Utilities.sleep`. As novas tentativas que existem são outras:
  - para LOCKED, no cliente: esperas de 2, 5 e 10 s em `JavaScript.html`;
  - na releitura otimista do servidor: `UnitOfWork`, até 3 tentativas.
- **Efeito no app.** O `INTERNAL` não é repetido, e o dono vê só "Não foi possível concluir. Tente de novo". O uso real em sequência rápida (uns 6 comandos novos por minuto), como no modo curral, bate nas 60 leituras por minuto; veja "Efeitos colaterais vistos".

### O limite que vale é o de 60 leituras por minuto por usuário

- **No console.** O dono tentou subir a cota na página de cotas da Sheets API.
  - "Read requests per minute", o total do projeto, está em 300.
  - "Read requests per minute per user" está em 60, e o console não aceita valor maior que 60 nessa linha.
  - Não há pedido de aumento em andamento: o formulário de pedido não foi usado.
- **Segunda chamada DEMO, às 19:49:32.** Retomou do ponto onde a primeira parou, repassando como duplicados os passos já gravados. Criou os pastos 2 a 6, um a cada ~3,5 s, e parou no `config.salvar` (chave `seed:config`, o "marco zero") com `INTERNAL`.
  - A mensagem foi a de "nada foi alterado". A pilha passou por `aposFalha_` (`src/UnitOfWork.js:653`): a própria recuperação falhou, ainda na fase A.
  - Não ficou linha de `seed:config` em `OPERACOES`, e `ERROS_LOG` continuou vazia.
  - O log não traz a causa, porque `.causa` e `.recuperacao` não são registradas (veja abaixo).
- **Terceira chamada, às 19:55:09.**
  - Primeiro a recuperação limpou o marcador: uma linha `MARCADOR_SEM_OPERACAO` em `ERROS_LOG`.
  - Depois gravou `seed:config` e os parceiros "Fazenda Vizinha" e "Recriador".
  - Parou no "Frigorífico", com a mensagem "pode já valer" (fase B ou C). O log mostrou de novo `Database.conferirPosicoes: ... values.batchGet failed ... 'Read requests per minute per user'`.
  - A chamada seguinte confirmou essa operação sem gravar `FALHOU`, ou seja, o commit tinha chegado.
  - A análise feita com o estado anterior a essa chamada tinha estimado que `seed:config` passaria e que a falha seguinte viria alguns comandos depois. Foi o que aconteceu.
- **Contagem.** Pelas contagens medidas no harness, as duas primeiras falhas vieram com 62-64 leituras acumuladas, em menos de 60 s desde o início do script.
  - Um limite de 300 por usuário não teria disparado.
  - Uma janela fixa de "minuto do relógio" também não explica as duas. Um balde que reabastece 1 leitura por segundo também não.
  - O que se encaixa é uma janela móvel de ~60 s. Isso é inferência, porque o Google não publica o formato da janela. O limite a respeitar é 60.

### Quantas leituras o sistema faz (medido no harness, `SHEETS_TYPED`)

A medição contou cada chamada aos serviços falsos do harness, sem mudar `src/` nem `tests/`. Supõe que uma chamada ao serviço avançado conta como uma requisição na cota; isso não foi conferido no Google.

| O quê | Leituras | Gravações |
|---|---|---|
| Comando novo de pasto, parceiro, estação ou protocolo | 10 | 5 |
| `config.salvar` | 11 | 5 |
| `produto.salvar` | 12 | 5 |
| `propriedade.salvar` | 11 | 6 |
| Comando repetido (duplicado) ou `sistema.bootstrap` | 2 | 0 |
| `setup` da base DEMO | 27 | 10 |
| Preparo da demonstração inteiro (`prepararDemo_`: o setup acima, o bootstrap e 23 comandos `seed:*`) | 266 | 126 |
| Plano DEMO inteiro | 6.077 | 2.515 |

- **Ritmo.** Os pastos 2 a 6 levaram 16,3 s na conta real. Pela contagem do harness (10 leituras por pasto), fizeram ~50 leituras nesse tempo, o que dá ~184 leituras por minuto. Nesse ritmo, o limite de 60 é atingido em ~20 s de uso contínuo.
- **De onde vêm as leituras.** `spreadsheets.get` (o `meta()`) responde por 56% delas no plano inteiro (3.386 de 6.077).
  - Em `SHEETS_TYPED`, toda gravação (`appendCells` ou `updateCells`) chama antes `ids_()` → `meta()`, só para achar o `sheetId` (`src/Database.js:245-258`, `:306`, `:333`). Nada fica em cache.
  - O `Api.contexto` faz mais um `get` pelo fuso (`src/Api.js:252`).
  - Um comando novo de pasto, parceiro, estação ou protocolo faz ainda 4 `batchGet`: a carga do repositório, o cabeçalho e duas conferências de posição. `config.salvar` faz 5, e `produto.salvar` faz 6.

### Efeitos colaterais vistos

- **A linha de `ERROS_LOG` de uma falha some sem aviso quando a cota acaba na hora de gravá-la.** `descarregarErros` captura a própria falha e só devolve `{motivo}` (`src/UnitOfWork.js:106-107`). `registrarFalha_` ignora esse retorno (`src/Api.js:302`), então a linha "não foi possível gravar em ERROS_LOG" (`src/Api.js:304`) praticamente nunca aparece.
  - Na segunda chamada, a base ficou sem nenhuma linha.
  - No laço abaixo, 75 falhas `INTERNAL` deixaram só 16 linhas `API_INTERNAL`. A diferença sugere que a maioria se perdeu, mas isso é inferência.
- **A causa real se perde quando a própria recuperação falha** (`src/UnitOfWork.js:653`). `falha_` guarda `.causa` e `.recuperacao` no erro (`src/UnitOfWork.js:477-480`), mas `registrarFalha_` registra só a mensagem e a pilha.
  - Quando a recuperação funciona e a operação estava `INICIADA`, o motivo vai para `OPERACOES.erro` e para a linha `OPERACAO_INTERROMPIDA` (`src/UnitOfWork.js:250-253`).
  - As exceções cruas (`MENSAGEM_INTERNA`) têm a mensagem do Google no log.
- **A mensagem `CONFIG` engana.** Qualquer falha não `AppError` no `get` do `Api.contexto` vira "Não foi possível abrir a planilha-banco ... Se ela foi apagada ou está na lixeira, restaure um backup" (`src/Api.js:251-258`).
  - No laço abaixo foram 9 das 84 falhas, com a planilha no lugar. Provavelmente foi cota, mas o log dessas chamadas não foi guardado.
  - A causa vai para o log, em `Api.contexto: planilha-banco inacessível: ...`.
- **No uso real**, uns 6 comandos por minuto já batem no limite (cerca de 10 leituras cada). O modo curral, ou o dono e mais uma pessoa usando ao mesmo tempo, devem ver "Não foi possível concluir".

### Como a base de demonstração foi concluída

Sem mudar código: uma chamada por vez de `runAcceptanceTests`, pelo `clasp run`, de 20:32:02 a 23:16:28 UTC. Depois de cada falha, uma espera de 75 s para a janela da cota esvaziar.

- **Chamadas.** Foram 85, da 4ª à 88ª (as três primeiras estão descritas acima), com 84 falhas:
  - 2 lançadas no preparo e 82 com `ok: false` nos passos;
  - pelas mensagens:
    - 31 `INTERNAL` genérico (`MENSAGEM_INTERNA`, `src/Validation.js:15`);
    - 28 "pode já valer" (`MSG_INCERTA`: o commit pode ter chegado);
    - 16 "nada foi alterado" (`MSG_FALHA`; as duas em `src/UnitOfWork.js:21-22`);
    - 9 `CONFIG`.
- **Como cada falha se resolve.** No preparo, `prepararDemo_` repete os passos já feitos como duplicados (2 leituras cada). Depois do preparo, o cursor fica no passo que falhou (`src/TestRunner.js:2898-2904`) e só avança.
- **Conferência da base DEMO, depois do fim.** Leitura somente de consulta, pela conta do dono:
  - **`OPERACOES`:** 629 linhas, sendo 609 `CONFIRMADA`, todas com `aplicada_em`, e nenhuma chave repetida entre elas. As outras 20 são `FALHOU`, e cada uma tem depois uma `CONFIRMADA` com a mesma chave.
  - **`ERROS_LOG`:** 64 linhas. São 48 da recuperação (20 `FASE_C_REFEITA`, 20 `OPERACAO_INTERROMPIDA` e 8 `MARCADOR_SEM_OPERACAO`) e 16 `API_INTERNAL`.
- **O que isso confirma.** A recuperação e a idempotência aguentam bem falhas repetidas no meio da gravação. Apesar das 84 falhas, não houve duplicidade.

### Sugestões para a nuvem decidir

- (a) Espera exponencial com nova tentativa nas chamadas Sheets/Drive (`Values.batchGet` incluído) que recebem 429 ou "Quota exceeded". Cuidado com o tempo de lock e com o limite de 6 min por execução.
- (b) No `catch` de `lerIntervalos_`, não mascarar o erro original.
- (c) Guardar em cache o resultado de `meta()` (`sheetId` e fuso), uma vez por instância de `ctx.io` (uma por execução), e invalidar quando as abas mudarem, em vez de chamar `meta()` antes de cada gravação. Em `SHEETS_TYPED`, pela medição, isso tira cerca de metade das leituras.
- (d) Registrar o limite de 60/min por usuário em `docs/fase-0/12-fatos-de-plataforma.md` e avisar no guia que o console não deixa subir esse valor.
- (e) Registrar `.causa` e `.recuperacao` no `console.error` de `registrarFalha_`, além do `motivo` devolvido por `descarregarErros`.
- (f) Distinguir cota de planilha apagada na mensagem `CONFIG` do `Api.contexto`.
- (g) **Antes de rodar o plano `ACEITACAO` nesta conta.** Lá, um cenário que falha é gravado como `FALHOU` e o cursor segue (`src/TestRunner.js:2925-2931`), e uma falha de PREPARO pula todos os cenários (`:2933`). Com 60 leituras por minuto, o relatório sairia cheio de falhas por cota, não por defeito. Melhor rodar depois de (a) e (c), ou depois de acrescentar pausas entre cenários; hoje essa opção não existe.

Nesta sessão, a prévia local (o harness, que não simula cota) também rodou o plano DEMO até o fim: 304 cabeças, 6 pastos, integridade "sem erro". Esses três números coincidem com os da conta real. Os demais campos não foram comparados, e a saída do harness não foi guardada em arquivo.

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
6. **Ordem dos planos.** A pedido do dono, a base de demonstração (`TEST_PLAN = DEMO`) rodou pelo `clasp run` antes do plano de aceitação. O roteiro deixava a demonstração para o dono, na seção 7. Com a cota de 60 leituras por minuto por usuário, foram 88 chamadas (veja "Como a base de demonstração foi concluída").
7. **Logs pelo clasp.** O `tail-logs` precisa do ID do projeto do Cloud em `projectId`, no `.clasp.json` local. O login padrão do clasp já tem `logging.read`.
8. **Pasta de implantação.** Ela precisa ignorar `client_secret*.json`, `creds*.json` e `.clasp*.json` antes do `clasp login --creds`, pelo `.gitignore` ou pelo `.git/info/exclude`.

## Pendências

- **Validade da autorização.** Resolvida em 07/12/2026. Ao abrir Público-alvo, o Google mandou o dono completar primeiro a página Branding. Depois o dono publicou o app OAuth, que passou de "Em teste" para "Em produção" e fica como não verificado, o que basta para uso pessoal. O login `erp-run` foi renovado às 17:32 UTC. Às 17:33 UTC, um `run` de uma função que não existe voltou `FUNCTION_NOT_FOUND`, sem erro de autorização: o `scripts.run` aceita a credencial nova, e nada foi executado. Em 15/12/2026, 8 dias depois do login, o mesmo `run` de função inexistente ainda voltou `FUNCTION_NOT_FOUND`, sem erro de autorização: a credencial não venceu nos 7 dias do modo de teste. Se nesses dias o site ou um gatilho pedir autorização de novo, autorize: pode ser uma autorização antiga, do modo de teste, vencendo.
- **`list-deployments` com o `erp-run`.** Volta "Request had insufficient authentication scopes", porque o login com `--use-project-scopes` só traz os escopos do sistema. Para listar ou mudar publicações, use o login padrão do clasp.
- **Base de demonstração.** Concluída na conta real (`2026-12-06_2315_runAcceptanceTests.json`). O dono vê em `/exec?ambiente=DEMO`.
- **Plano de aceitação.** Ainda não rodou. Antes, o dono precisa voltar `TEST_PLAN` para `ACEITACAO` ou apagar essa propriedade do script (Configurações do projeto > Propriedades do script). Com o limite de 60 leituras por minuto por usuário, convém esperar as sugestões (a) e (c); veja a (g).
- **A página de concorrência** fica com o dono, no navegador.
