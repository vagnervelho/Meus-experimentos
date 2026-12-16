# Guia do acesso de visitante (somente leitura)

O desenho completo está em `docs/CONTRATOS.md`, seção 88. Este guia é o passo a passo do dono.

Nenhum e-mail real entra no repositório, nem neste guia. Onde aparece `<e-mail do visitante>`, digite o e-mail de quem você
convidou, só na tela do Google. O e-mail não vai em arquivo nenhum.

## O que é

- É um **segundo projeto do Apps Script**, "ERP Pecuário — visitante", na sua conta. Ele usa o mesmo código de `src/` e um
  manifesto próprio, gerado pelo `npm run gas:push:visitante`:
  - roda **como quem acessa** (`USER_ACCESSING`);
  - fica aberto a **qualquer conta Google** (`ANYONE`);
  - tem só dois escopos: `spreadsheets.readonly` e `userinfo.email`.
- Ele só lê **a sua base de demonstração (DEMO)**. A base real e a de teste ficam fora.
- **A publicação principal não muda.** Ela continua "somente o dono" (`MYSELF` / `USER_DEPLOYING`). Sem a propriedade `MODO`, o
  sistema se comporta como antes.
- São três travas de escrita:
  1. a planilha DEMO compartilhada com o visitante **como Leitor**;
  2. o token do projeto do visitante, que só tem `spreadsheets.readonly`;
  3. o código: a lista branca de 28 consultas e o caminho de leitura sem nenhuma gravação.

  Nem você consegue gravar pelo app do visitante.

## 1. Criar o projeto

1. Em script.google.com, com a sua conta, clique em **Novo projeto** e dê o nome **ERP Pecuário — visitante**.
2. Em **Configurações do projeto** (engrenagem), copie o **ID do script**.

Não ligue esse projeto ao projeto do Google Cloud do principal. Fique com o projeto padrão, que o Apps Script cria sozinho. A única
exceção está no passo 7.

## 2. Enviar o código

No computador onde você roda o `npm run gas:push`, dentro do repositório:

```
npm run gas:push:visitante -- <ID do script do visitante>
```

O script faz o seguinte:

1. Monta a pasta de implantação **fora do repositório**. O padrão é `erp-pecuario-visitante`, ao lado da pasta do repositório; para
   escolher outra, use `--pasta <dir>`.
2. Copia `src/*.js` e `src/*.html` para essa pasta.
3. Grava nela o manifesto do visitante e um `.clasp.json` próprio.
4. Mostra a conta do clasp e pede confirmação.
5. Roda `clasp push --force` e `clasp create-deployment`, com a descrição "ERP Pecuário — visitante <commit> <data>".

O script **recusa** duas coisas:

- o ID do projeto principal;
- uma pasta dentro do repositório.

O script não mexe nas propriedades do projeto. Opções:

- `--no-deploy`: só envia o código, sem criar a implantação;
- `--yes`: não pede confirmação.

**Sem o script**, faça à mão:

1. Crie uma pasta fora do repositório e copie para ela `src/*.js` e `src/*.html`.
2. Gere o manifesto e grave-o na pasta como `appsscript.json`:
   `node -e "const m=require('./scripts/manifesto-visitante.js');console.log(JSON.stringify(m.manifestoVisitante(require('./src/appsscript.json')),null,2))"`
3. Crie o `.clasp.json` com `{"scriptId": "<ID do script do visitante>", "rootDir": "."}`.
4. Rode `npx @google/clasp@3.4.1 push --force` e depois `npx @google/clasp@3.4.1 create-deployment --description "ERP Pecuário — visitante"`.

**Atualizar o código.** O projeto do visitante só muda quando você roda o `gas:push:visitante` de novo. Faça isso sempre que
enviar uma versão nova ao principal, principalmente se ela criar colunas ou abas na DEMO.

## 3. Pôr as propriedades do script

No editor do projeto do visitante, abra **Configurações do projeto → Propriedades do script** e ponha estas propriedades:

| Propriedade | Valor |
|---|---|
| `MODO` | `VISITANTE` |
| `VISITANTES` | `<e-mail do visitante>` (para mais de um convidado, separe por vírgula) |
| `DEMO_SPREADSHEET_ID` | o mesmo valor da propriedade de mesmo nome no projeto **principal** |
| `OWNER_EMAIL` | o seu e-mail. É opcional: serve para você conferir o app com a sua conta |

**Não ponha** `SPREADSHEET_ID` nem `TEST_SPREADSHEET_ID`. Com qualquer uma delas, o app responde "O projeto do visitante não pode
apontar para a base real nem para a de teste". Estas propriedades não têm efeito no projeto do visitante: `ALLOW_EMPTY_ACTIVE_USER`,
`DRIVE_FOLDERS`, `TEST_PLAN`, `IO_PRIMITIVE:*` e `DATA_VERSION:*`.

**Nunca ponha `MODO` no projeto principal.** Se puser `VISITANTE` por engano, o principal passa a ler só a DEMO, sem gravar. Com
outro valor, ele nega tudo. Para voltar ao normal, apague a propriedade.

## 4. Compartilhar só a planilha DEMO

No Drive:

1. Abra a planilha da base DEMO. É o arquivo, não a pasta "Testes", que tem as outras bases.
2. Clique em **Compartilhar**, ponha `<e-mail do visitante>` e escolha **Leitor**.
3. Opcional: na engrenagem do compartilhamento, desmarque "Leitores e comentaristas podem baixar, imprimir e copiar".

Se a DEMO for recriada ou restaurada de um backup no principal, o ID dela muda. Quando isso acontecer:

1. atualize `DEMO_SPREADSHEET_ID` no projeto do visitante;
2. compartilhe o arquivo novo, também como Leitor.

## 5. Conferir a implantação

No editor do projeto do visitante, abra **Implantar → Gerenciar implantações** e confira:

- "Executar como": **usuário que acessa o app da Web**;
- "Quem pode acessar": **qualquer pessoa com Conta do Google**.

Se aparecer "Executar como: eu", o app nega todo mundo com "Este projeto do visitante foi publicado para rodar como o dono". Envie de
novo pelo passo 2.

## 6. Conferir com a sua conta (antes de mandar o link)

Para este passo, `OWNER_EMAIL` precisa estar posta.

1. Abra o link `/exec` da implantação, sem `?ambiente=`.
2. Confira a tela:
   - a faixa diz "Visitante — somente leitura (base de demonstração)";
   - o menu não tem Configurações nem Importação;
   - não há "Registrar evento" nem botão de editar, estornar, baixar, anexar ou gerar XLSX/PDF;
   - o CSV dos relatórios continua.
3. No console do navegador (F12), escolha o quadro do app (`userCodeAppPanel`) e rode:
   - `google.script.run.withSuccessHandler(console.log).api({rota: 'evento.registrar', idempotencyKey: 'conferencia', dados: {}})`
     deve voltar `ok: false` com `code: 'DENIED'`;
   - `google.script.run.withFailureHandler(console.log).setup()` deve falhar com "Este é o projeto do visitante (somente leitura):
     rode esta função no projeto principal.".
4. Em **Execuções** do projeto do visitante, devem aparecer só `doGet` e `api`.

## 7. A primeira vez do visitante

Mande o link `/exec` ao visitante. Na primeira vez, ele:

1. escolhe a conta Google (a de `<e-mail do visitante>`);
2. vê "O Google não verificou este app" e clica em **Avançado → Acessar ERP Pecuário — visitante (não seguro)**;
3. autoriza "Ver o seu endereço de e-mail" e "Ver todas as suas planilhas do Google Planilhas". O código só abre a planilha cujo ID
   está nas propriedades; nenhum ID vem do navegador;
4. vê o app abrir com a faixa de visitante.

Se o Google pedir a autorização de novo a cada ~7 dias, ligue o projeto do visitante ao projeto do Cloud do principal, que já está
"Em produção". Isso não traz de volta o problema das pastas de 09/12, porque o visitante não tem escopo de Drive.

## 8. Conferir que ele não grava

Depois do primeiro uso dele, confira:

- **a tela**: sem nenhum controle de gravação. Um endereço digitado como `#evento/novo` ou `#config/...` volta ao Início com o aviso
  "Somente leitura";
- **Execuções** do projeto do visitante: só `doGet` e `api`;
- **o histórico de versões da planilha DEMO** (Arquivo → Histórico de versões): nenhuma edição dele;
- **a planilha pelo Drive**: com a conta dele, ela abre como "Somente leitura".

Quando você estiver lançando na DEMO pelo principal, o visitante pode ver "A base de demonstração está sendo atualizada pelo dono.
Tente de novo em alguns segundos.". Se uma operação sua falhar na DEMO, o visitante fica nesse aviso até você abrir a DEMO pelo
principal (`?ambiente=DEMO`); essa abertura recupera a operação.

## 9. Desligar a cópia provisória de 09/12

A cópia de 09/12 está descrita em `docs/implantacao/resultados/2026-12-09_copia-demonstracao-visitante.md`. Faça nesta ordem:

1. Na cópia, apague a propriedade `ALLOW_EMPTY_ACTIVE_USER`. Isso fecha a porta na hora.
2. Apague os dois gatilhos da cópia (relógio, no editor dela).
3. Arquive a implantação da cópia (Implantar → Gerenciar implantações → Arquivar).
4. Mande o projeto da cópia para a lixeira (script.google.com → Meus projetos).
5. Mande para a lixeira a pasta "ERP Pecuário — demonstração do visitante", que guarda a base e os backups da cópia. **Confira o
   nome**: não toque na pasta "ERP Pecuário" do principal.
6. Abra o link antigo da cópia e confira que ele não responde mais.
7. Registre o desligamento em `docs/implantacao/resultados/`, sem e-mails nem IDs.

## 10. Os três pontos ainda não provados

Esta sessão não tem como rodar o Apps Script de verdade. Os testes provam o código com fakes (`tests/visitante.test.js` e
`tests/ui/visitante.test.js`). Três pontos ficam para a primeira conferência real (passos 6 e 7). Registre o resultado em
`docs/implantacao/resultados/`.

1. **A leitura pelo serviço avançado Sheets com o escopo só de leitura.** A documentação da Sheets API aceita
   `spreadsheets.readonly` em `spreadsheets.get` e `values.batchGet`. Se o app abrir com erro de permissão (`INTERNAL` ou
   "insufficient authentication scopes"), a saída é trocar, no manifesto da pasta de implantação, `spreadsheets.readonly` por
   `spreadsheets` e enviar de novo. As duas outras travas continuam valendo (Leitor e lista branca). Registre se precisar.
2. **O endereço do app** (`ScriptApp.getService().getUrl()`) sem o escopo de gatilhos. Ele já está protegido: se faltar, o botão
   "Recarregar" recarrega o próprio quadro. Nada a fazer, só anotar.
3. **A tela de consentimento** do app não verificado no projeto padrão do Cloud. Veja o passo 7: o aviso "não verificado" é
   esperado, e a ligação ao Cloud do principal é a saída se a autorização vencer.
