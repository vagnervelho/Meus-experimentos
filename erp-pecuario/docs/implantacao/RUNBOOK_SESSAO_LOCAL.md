# Implantação no Apps Script por uma sessão local do Claude Code (Windows)

Para a sessão do Claude Code que roda **no PC do dono** (aberta pelo app Claude para desktop, ambiente *Local*). A sessão de
nuvem que desenvolve o sistema não alcança o PC (as pastas do Remote Control não ficam disponíveis para ela no Windows), então
quem envia o código e roda as funções no Apps Script é esta sessão local. O desenvolvimento e os testes continuam na nuvem.

## Regras (valem do começo ao fim)

1. **Nunca** grave no git, nem mostre no chat, `client_secret*.json`, `creds*.json`, `.clasp*.json` (o `.clasp.json` e o
   `.clasprc.json` inclusive) ou qualquer token. O `.gitignore` de `erp-pecuario` ignora esses três padrões (um teste confere);
   confira com `git status` antes de cada commit.
2. **Nunca** rode `clasp create`, `clasp clone` nem `clasp pull` dentro de `erp-pecuario`: eles gravam o manifesto padrão por
   cima do nosso (veja `docs/GUIA_DE_IMPLANTACAO.md`, seção 2.1).
3. **Não altere nada em `src/`** nem nos testes. O código vem do ramo, já testado na nuvem. (O ajuste do manifesto que a seção
   5.2 pedia já está no repositório desde 08/12/2026.)
4. Commit e push **só** de arquivos em `docs/implantacao/resultados/`, no ramo `ccr-3352c4b0-ciu18z`.
5. O que só o dono pode fazer (login no Google, autorizar permissões, criar o projeto no Google Cloud) você **pede a ele**,
   com o passo exato, e espera a confirmação. Não tente contornar.
6. Nunca diga que algo funcionou sem ter visto a saída do comando.

**No PowerShell, use `npx.cmd`, não `npx`.** Com a política de execução padrão do Windows, `npx` falha porque o `npx.ps1` fica
bloqueado; o `npx.cmd` funciona sem mudar a política. No Git Bash, `npx` funciona. Os comandos abaixo usam `npx.cmd`; se o
`npm` falhar do mesmo jeito, use `npm.cmd`.

## 1. Pré-requisitos

```powershell
node -v      # precisa ser v22 ou mais novo
git --version
```

Se faltar algum, peça ao dono para instalar (ou, com a autorização dele: `winget install OpenJS.NodeJS.LTS` e
`winget install Git.Git`) e reabrir a sessão.

## 2. Código

Na pasta de trabalho do dono (a pasta `GitHub`):

```powershell
git clone -b ccr-3352c4b0-ciu18z https://github.com/vagnervelho/Meus-experimentos.git   # se ainda não existir
cd Meus-experimentos
git pull
```

A versão a implantar está em `erp-pecuario/docs/implantacao/VERSAO.txt` (um commit já verificado na nuvem). Monte uma pasta
de implantação separada, para não misturar com o ramo:

```powershell
$v = (Get-Content erp-pecuario\docs\implantacao\VERSAO.txt -TotalCount 1).Trim()
git worktree add ..\erp-implantacao $v      # na próxima vez: cd ..\erp-implantacao; git checkout --detach <novo commit>
```

## 3. Ações do dono no Google (peça e espere)

1. Ativar a **Google Apps Script API**: <https://script.google.com/home/usersettings>.
2. Criar o projeto: <https://script.google.com> → **Novo projeto** → renomear para `ERP Pecuário (teste)` → **Configurações do
   projeto** → copiar o **ID do script** e passar para você (o ID não é segredo).
3. No PowerShell **dele** (não no seu terminal, porque o login abre o navegador e espera a volta), dentro de
   `..\erp-implantacao\erp-pecuario`:
   ```powershell
   npx.cmd @google/clasp@3.4.1 login
   ```
   Ele escolhe a conta pessoal e clica em **Permitir**. A credencial fica só no PC.

## 4. Enviar o código

Em `..\erp-implantacao\erp-pecuario`:

```powershell
npm run gas:push -- <ID do script> --yes
```

O script confere o manifesto, envia os arquivos e publica o Web App (acesso: somente o dono). Guarde a URL `/exec` que ele
mostra. Confira no editor, em **Serviços**, que aparecem `Sheets` e `Drive`.

## 5. Opção B: rodar as funções pelo `clasp run`

### 5.1 Ações do dono no Google Cloud (peça e espere)

Em <https://console.cloud.google.com>, com a conta pessoal:

1. Criar o projeto `erp-pecuario` e anotar o **número do projeto** e o **ID do projeto** (painel inicial).
2. **APIs e serviços** → ativar a **Apps Script API**, a **Google Sheets API** e a **Google Drive API** (as três). Num projeto do
   Cloud escolhido à mão, a API de cada serviço avançado é ativada à mão (página "Advanced Google services", "Step 2: Enable the
   Google Cloud API"). Sem a Drive API, o `setup` para nas pastas; sem a Sheets API, a gravação tipada falha por erro de serviço e
   o `setup` tenta a forma do SpreadsheetApp, que nesta conta diverge em 4 casos do corpus (SP-01) e para com CONFIG.
3. **Tela de consentimento OAuth** → tipo **Externo** → incluir a própria conta como **usuário de teste**.
4. **Credenciais** → **Criar ID do cliente OAuth** → tipo **App para computador** (não "Aplicativo da Web": com ele o login do
   passo 5.3 falha com `Invalid redirect URL`, porque o JSON não traz `redirect_uris`) → baixar o JSON e salvar como
   `client_secret.json` em `..\erp-implantacao\erp-pecuario`.
5. No editor do Apps Script: **Configurações do projeto** → **Projeto do Google Cloud** → **Alterar projeto** → colar o número
   do projeto.
6. A cota da **Google Sheets API** (página de cotas da API): "Read requests per minute per user" fica em **60**, e o console não
   aceita valor maior; o de 300 é do projeto inteiro. Não peça aumento: o sistema foi ajustado às 60 (seção 5.4 e
   `docs/CONTRATOS.md`, seção 69).

### 5.2 Manifesto para execução pela API

O `scripts.run` exige que o script seja publicado como *executável de API*. Desde 08/12/2026 o `src/appsscript.json` do
repositório já traz a chave, só para o dono:

```json
"executionApi": { "access": "MYSELF" }
```

O `npm run gas:push` confere isso e recusa o envio se a chave faltar ou estiver aberta ("API executável (clasp run) não restrita
a \"Somente eu\""). Não edite o manifesto na pasta de implantação.

### 5.3 Login do clasp com o cliente do projeto (o dono, no PowerShell dele)

Use uma **credencial nomeada**, para não substituir o login padrão que o `gas:push` usa:

```powershell
npx.cmd @google/clasp@3.4.1 --user erp-run login --creds client_secret.json --use-project-scopes
```

Confira as opções com `npx.cmd @google/clasp@3.4.1 login --help` se a versão mudar. O dono autoriza no navegador; aparecem as
mesmas permissões do sistema (planilhas, arquivos criados pelo app, gatilhos, e-mail, serviço externo).

Para ler o registro de execuções pelo terminal (`clasp tail-logs`), o `.clasp.json` da pasta de implantação precisa do ID do
projeto do Cloud: acrescente `"projectId": "<ID do projeto>"` (o ID, não o número). O `.clasp.json` fica fora do git.

### 5.4 Rodar

Em `..\erp-implantacao\erp-pecuario`, uma função por vez, guardando a saída inteira. Toda execução leva `--user erp-run` (a
credencial do passo 5.3) e o `--json` global (sem ele o clasp imprime com `util.inspect`, corta os objetos aninhados e não sai
JSON):

```powershell
npx.cmd @google/clasp@3.4.1 --user erp-run --json run setup
npx.cmd @google/clasp@3.4.1 --user erp-run --json run runDiagnostics
npx.cmd @google/clasp@3.4.1 --user erp-run --json run runAcceptanceTests    # repita até vir "completo": true
npx.cmd @google/clasp@3.4.1 --user erp-run --json run runPerformanceCheck   # repita até vir "completo": true
```

- **O clasp sai com código 0 mesmo quando a função lança erro.** Confira sempre o campo `error` do JSON antes de dizer que
  funcionou; o código de saída não basta.
- **Gatilhos.** A página "Execute Functions with the Apps Script API" diz que a API não cria gatilhos; mesmo assim, em
  06/12/2026 o `setup` pela API criou os dois do sistema (o SP-09 listou 2). Confira em **Acionadores**, no editor, que eles
  estão lá e, depois do primeiro dia, que dispararam.
- **A cota (60 leituras e 60 gravações por minuto por usuário).** O `runAcceptanceTests` anda no ritmo da cota e leva de **7 a
  10 execuções** para o plano de aceitação (umas 1.700 leituras: ~29 min de cota); cada execução pausa perto de 4 min com
  `"completo": false`. Feche o app no navegador enquanto o teste roda (ele gasta a mesma cota) e não rode duas funções ao mesmo
  tempo. Se uma execução voltar com `"pausa": "COTA"` ("Nada falhou nem foi pulado…"), espere **um minuto** e rode de novo: o
  cenário interrompido roda do começo numa base de teste nova (passo `base-nova`), sem virar FALHOU. Uma recusa de cota aparece
  no registro como aviso (`console.warn`), não em `ERROS_LOG`.
- Pausa entre cenários (opcional): a propriedade do script `TEST_PAUSA_MS` (0 a 60000 ms) espera esse tempo antes de cada
  cenário.
- **Medição de desempenho (`runPerformanceCheck`, Fase 5, E5.5; CONTRATOS, seções 76 e 83).** Só consultas, na base de produção
  (nada é gravado na planilha do sistema): a abertura do app (`sistema.bootstrap` e o painel com os alertas numa ida, como a tela
  Início pede), o painel com 60 meses, o relatório de pesagens na prévia e na página de 1.000 linhas (a parte que o CSV do
  aparelho pede), a exportação dele em XLSX e em PDF (o arquivo gerado vai para a lixeira do Drive logo depois de medido; a
  conversão do XLSX grava numa planilha temporária, 1 gravação por vez) e o patrimônio com a série de 36 meses, cada consulta
  **duas vezes** (a primeira fria), com o tempo em ms, as leituras e gravações da Sheets API, o tamanho da resposta e, na
  exportação, o do arquivo; e a volumetria (linhas de cada aba do sistema × o limiar de arquivamento, células da planilha × 10
  milhões). Gasta umas 34 leituras e 2 gravações da cota, com pausa
  de 5 s entre as medições e a espera da janela de 1 minuto antes de cada uma; se o tempo da execução apertar, devolve
  `"completo": false` e guarda o cursor (`DESEMPENHO_CURSOR`): rode de novo até vir `"completo": true`. Para medir a base de teste, passe o
  parâmetro: `npx.cmd @google/clasp@3.4.1 --user erp-run --json run runPerformanceCheck --params '[\"TESTE\"]'`. O relatório
  final também fica na pasta `ERP Pecuário/Testes` do Drive (`ERP Pecuário — desempenho <instante>.json`). Ele não leva nome,
  e-mail, ID de arquivo nem dado do rebanho (só rotas, números e nomes de aba), mas confira antes de gravar em `resultados`
  como na seção 6. Feche o app no navegador enquanto mede: ele disputa a mesma cota e muda os tempos.

Se `clasp run` falhar por permissão ou configuração, mostre ao dono a mensagem exata e o passo da seção 5.1 que a resolve. Se
não houver como, use o caminho manual: o dono escolhe a função no editor e clica em **Executar** (guia, seções 4 a 6), e você
pede a ele o JSON do relatório que fica na pasta `ERP Pecuário/Testes` do Drive.

## 6. Devolver os resultados para a nuvem

Grave cada saída em `docs/implantacao/resultados/AAAA-MM-DD_HHMM_<funcao>.json` **na pasta do ramo** (`Meus-experimentos`,
não na de implantação), sem e-mail nem IDs de arquivo (troque por `<omitido>`). Depois:

```powershell
git add erp-pecuario/docs/implantacao/resultados
git status            # confira que só entram arquivos de resultados
git commit -m "ERP Pecuário: resultados da implantação no Apps Script (<funcao>)"
git push origin ccr-3352c4b0-ciu18z
```

Se o push for recusado porque o ramo andou, faça `git pull --no-rebase` e tente de novo (os arquivos de resultados nunca
conflitam com o código).

## 7. O que fica para o dono, no navegador

- Página de concorrência: URL `/dev` com `?pagina=concorrencia` → **Executar o teste** → captura da tela (guia, seção 6.4).
- Base de demonstração, se quiser ver o sistema cheio: propriedade `TEST_PLAN` = `DEMO` e `runAcceptanceTests` até
  `completo: true` (guia, seção 6).
- Abrir o app no celular, com um perfil de navegador só com a conta dona (guia, seção 7).
