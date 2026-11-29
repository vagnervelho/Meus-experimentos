# Implantação no Apps Script por uma sessão local do Claude Code (Windows)

Para a sessão do Claude Code que roda **no PC do dono** (aberta pelo app Claude para desktop, ambiente *Local*). A sessão de
nuvem que desenvolve o sistema não alcança o PC (as pastas do Remote Control não ficam disponíveis para ela no Windows), então
quem envia o código e roda as funções no Apps Script é esta sessão local. O desenvolvimento e os testes continuam na nuvem.

## Regras (valem do começo ao fim)

1. **Nunca** grave no git, nem mostre no chat, `client_secret*.json`, `.clasprc.json` ou qualquer token. O `.gitignore` já
   ignora esses arquivos; confira com `git status` antes de cada commit.
2. **Nunca** rode `clasp create`, `clasp clone` nem `clasp pull` dentro de `erp-pecuario`: eles gravam o manifesto padrão por
   cima do nosso (veja `docs/GUIA_DE_IMPLANTACAO.md`, seção 2.1).
3. **Não altere nada em `src/`** nem nos testes. O código vem do ramo, já testado na nuvem. A única exceção é o ajuste do
   manifesto da seção 5.2, feito só na pasta de implantação e nunca commitado.
4. Commit e push **só** de arquivos em `docs/implantacao/resultados/`, no ramo `ccr-3352c4b0-ciu18z`.
5. O que só o dono pode fazer (login no Google, autorizar permissões, criar o projeto no Google Cloud) você **pede a ele**,
   com o passo exato, e espera a confirmação. Não tente contornar.
6. Nunca diga que algo funcionou sem ter visto a saída do comando.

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
   npx @google/clasp@3.4.1 login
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

1. Criar o projeto `erp-pecuario` e anotar o **número do projeto** (painel inicial).
2. **APIs e serviços** → ativar a **Apps Script API**.
3. **Tela de consentimento OAuth** → tipo **Externo** → incluir a própria conta como **usuário de teste**.
4. **Credenciais** → **Criar ID do cliente OAuth** → tipo **App para computador** → baixar o JSON e salvar como
   `client_secret.json` em `..\erp-implantacao\erp-pecuario`.
5. No editor do Apps Script: **Configurações do projeto** → **Projeto do Google Cloud** → **Alterar projeto** → colar o número
   do projeto.

### 5.2 Manifesto para execução pela API (só na pasta de implantação)

O `scripts.run` exige que o script seja publicado como *executável de API*. Acrescente ao `src/appsscript.json` **da pasta de
implantação** a chave abaixo (não commite; a nuvem incorpora isso ao repositório depois, com testes):

```json
"executionApi": { "access": "MYSELF" }
```

Envie de novo: `npm run gas:push -- --yes`.

### 5.3 Login do clasp com o cliente do projeto (o dono, no PowerShell dele)

Confira as opções exatas com `npx @google/clasp@3.4.1 login --help` e use as que fazem o login com o arquivo de credenciais e
com os escopos do manifesto do projeto (na 3.x: `--creds client_secret.json --use-project-scopes`). O dono autoriza no
navegador; aparecem as mesmas permissões do sistema (planilhas, arquivos criados pelo app, gatilhos, e-mail, serviço externo).

### 5.4 Rodar

Em `..\erp-implantacao\erp-pecuario`, uma função por vez, guardando a saída inteira:

```powershell
npx @google/clasp@3.4.1 run setup
npx @google/clasp@3.4.1 run runDiagnostics
npx @google/clasp@3.4.1 run runAcceptanceTests    # repita até vir "completo": true (cada execução pausa perto de 4 min)
```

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
