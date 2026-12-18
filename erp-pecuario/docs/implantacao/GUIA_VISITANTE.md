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

1. Confere o ID e a pasta, sem escrever nada. A pasta de implantação fica **fora do repositório**. O padrão é
   `erp-pecuario-visitante`, ao lado da pasta do repositório; para escolher outra, use `--pasta <dir>` com uma pasta **nova ou
   vazia**.
2. Mostra a conta do clasp e pede confirmação. Se você responder N, nada é escrito nem enviado.
3. Só depois do "s": copia `src/*.js` e `src/*.html` para a pasta e grava nela o manifesto do visitante e um `.clasp.json` próprio.
4. Roda `clasp push --force`.
5. **Na primeira vez, não publica.** Enquanto o projeto não tem a implantação do visitante, o script para aqui e pede que você ponha
   as propriedades (passo 3) e rode de novo com `--publicar`. Assim o link aberto a qualquer conta Google só passa a existir quando o
   projeto já sabe que é o do visitante e quem pode entrar.
6. Nas vezes seguintes, atualiza a implantação "ERP Pecuário — visitante" que já existe (`clasp create-deployment --deploymentId`),
   com a descrição "ERP Pecuário — visitante <commit> <data>". O link não muda.

O script **recusa** três coisas:

- o ID do projeto principal;
- uma pasta dentro do repositório;
- uma pasta que já existe e não foi montada por ele para este projeto (por exemplo, uma pasta sua de outro projeto do clasp). O
  envio apagaria os `.js`/`.html` dela e trocaria o `.clasp.json`; a recusa vem antes de qualquer pergunta.

O script não mexe nas propriedades do projeto. Opções:

- `--publicar`: cria a primeira implantação (só depois do passo 3);
- `--no-deploy`: só envia o código, sem criar nem atualizar a implantação;
- `--yes`: não pede confirmação.

**Sem o script**, faça à mão:

1. Crie uma pasta fora do repositório e copie para ela `src/*.js` e `src/*.html`.
2. Gere o manifesto e grave-o na pasta como `appsscript.json`:
   `node -e "const m=require('./scripts/manifesto-visitante.js');console.log(JSON.stringify(m.manifestoVisitante(require('./src/appsscript.json')),null,2))"`
3. Crie o `.clasp.json` com `{"scriptId": "<ID do script do visitante>", "rootDir": "."}`.
4. Rode `npx @google/clasp@3.4.1 push --force`.
5. Só depois do passo 3 (as propriedades postas), rode `npx @google/clasp@3.4.1 create-deployment --description "ERP Pecuário — visitante"`.

**Atualizar o código.** O projeto do visitante só muda quando você roda o `gas:push:visitante` de novo. Faça isso sempre que
enviar uma versão nova ao principal, principalmente se ela criar colunas ou abas na DEMO.

## 3. Pôr as propriedades do script

No editor do projeto do visitante, abra **Configurações do projeto → Propriedades do script** e ponha estas propriedades:

| Propriedade | Valor |
|---|---|
| `MODO` | `VISITANTE` |
| `VISITANTES` | `<e-mail do visitante>` (para mais de um convidado, separe por vírgula) |
| `DEMO_SPREADSHEET_ID` | o mesmo valor da propriedade de mesmo nome no projeto **principal** |
| `OWNER_EMAIL` | o seu e-mail. Ponha sempre: é com ela que você confere o app (passo 6) |

Confira o nome de cada propriedade letra por letra, sem espaço no fim: `MODO`, não `Modo`. Com `VISITANTES` posta e sem `MODO`
(esquecida ou com o nome errado), o app nega todo mundo, você também, com "Configuração incompleta: a propriedade VISITANTES só vale
no projeto do visitante, com MODO = VISITANTE". Sem essa recusa, o projeto do visitante, que roda como quem abre a página, aceitaria
qualquer conta Google como dona.

Com as propriedades postas, publique:

```
npm run gas:push:visitante -- <ID do script do visitante> --publicar
```

O script mostra o link `/exec`. Guarde-o: é o que você manda ao visitante depois do passo 6.

Há uma propriedade opcional, só para a solução de problemas, que não se põe no começo:
`CONSULTA_AUTORIZACAO` = `DESLIGADA` desliga a página "Falta uma permissão" (seção 11).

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

Se aparecer "Executar como: eu", a implantação está errada: o app rodaria com as suas permissões. **Este é o único lugar onde dá para
ver isso.** Com o visitante de Gmail, o Google não informa ao app a conta de quem abre, e ele vê
"Não foi possível identificar a sua conta Google. Entre com a conta que o dono convidou.", como se tivesse escolhido a conta errada. Você, ao contrário, entra normalmente,
porque a sua conta é a mesma da implantação. (A mensagem "Este projeto do visitante foi publicado para rodar como o dono" só aparece
com contas do mesmo Google Workspace.) Arquive essa implantação e publique de novo pelo passo 3 (`--publicar`).

## 6. Conferir com a sua conta (antes de mandar o link)

Para este passo, `OWNER_EMAIL` precisa estar posta. Abra o link sempre numa **janela anônima**, entrando só com a conta que vai
testar: com mais de uma conta Google conectada no navegador, as chamadas do app saem pela conta padrão, e não pela que você escolheu
(seção 11).

1. Abra o link `/exec` da implantação, sem `?ambiente=`. Na tela de permissões do Google, marque todas as caixas (ou "Selecionar
   tudo"), como o visitante fará no passo 7.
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
5. Numa nova janela anônima, abra o link com **outra conta sua**, que não está em `VISITANTES`. Deve aparecer
   "Acesso negado: esta demonstração é só para quem o dono convidou". Se aparecer "Não foi possível identificar a sua conta Google", a implantação roda
   como você: volte ao passo 5.

## 7. A primeira vez do visitante

Mande o link `/exec` ao visitante, com dois pedidos:

- **abrir o link numa janela anônima** (no celular, numa aba anônima) e entrar só com a conta convidada. Se ele usa o navegador com
  mais de uma conta Google conectada, o app pode abrir e depois negar ou dar erro, porque as chamadas saem pela conta padrão do
  navegador (seção 11);
- **na tela de permissões do Google, marcar a caixa "Ver todas as suas planilhas do Google Planilhas"** (ou "Selecionar tudo").

Na primeira vez, ele:

1. escolhe a conta Google (a de `<e-mail do visitante>`);
2. vê "O Google não verificou este app" e clica em **Avançado → Acessar ERP Pecuário — visitante (não seguro)**;
3. na tela de permissões, **marca a caixa "Ver todas as suas planilhas do Google Planilhas" (ou "Selecionar tudo")** e continua.
   O Google mostra cada permissão com uma caixa de marcar, e ela pode vir desmarcada. Sem essa caixa, o app abre mas não lê a base:
   aparece a página "Falta uma permissão" (seção 11). Foi o que aconteceu no primeiro acesso, em 17/12/2026. Se aparecer uma caixa
   para "Ver o seu endereço de e-mail", ela também fica marcada. O código só abre a planilha cujo ID está nas propriedades; nenhum
   ID vem do navegador;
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
   `spreadsheets.readonly` em `spreadsheets.get` e `values.batchGet`. Se o escopo não bastar, a tela do visitante mostra "A publicação
   do visitante não tem a permissão de leitura que o Google pediu", seguida de "(Resposta do Google: … insufficient authentication
   scopes …)". O texto completo também fica em **Execuções** do projeto do visitante. A saída é trocar, no manifesto da pasta de implantação, `spreadsheets.readonly` por
   `spreadsheets` e enviar de novo. As duas outras travas continuam valendo (Leitor e lista branca). Registre se precisar.

   **Visto na prática em 17/12/2026**, no primeiro acesso do visitante. A resposta do Google foi "Você não tem permissão para chamar
   sheets.spreadsheets.get. Permissões necessárias: https://www.googleapis.com/auth/spreadsheets.readonly". A chamada pede
   `spreadsheets.readonly`: o escopo só de leitura é o que basta, e **não** é preciso trocar para `spreadsheets`. O problema foi a
   caixa das planilhas desmarcada na tela de permissões (passo 7, item 3; seção 11). Falta só ver a base abrir depois que ele marcar
   a caixa.
2. **O endereço do app** (`ScriptApp.getService().getUrl()`) sem o escopo de gatilhos. Ele já está protegido: se faltar, o botão
   "Recarregar" recarrega o próprio quadro. Nada a fazer, só anotar.
3. **A tela de consentimento** do app não verificado no projeto padrão do Cloud. Veja o passo 7: o aviso "não verificado" é
   esperado, e a ligação ao Cloud do principal é a saída se a autorização vencer.

## 11. Solução de problemas

| O que aparece | Causa provável | O que fazer |
|---|---|---|
| A página e a faixa abrem, mas o quadro dá erro, fica carregando ou diz "Acesso negado: esta demonstração é só para quem o dono convidou" com a conta certa | O navegador tem **mais de uma conta Google** conectada e a convidada não é a padrão. O app (que roda como quem acessa) abre com a conta escolhida, mas as chamadas `google.script.run` do quadro saem pela conta padrão do navegador | Abrir o link numa janela anônima e entrar só com a conta convidada (ou sair das outras contas) |
| "Não foi possível identificar a sua conta Google. Entre com a conta que o dono convidou." | A implantação roda como o dono ("Executar como: eu"), ou a conta não informou o e-mail | Passo 5. Se a implantação estiver certa, janela anônima com a conta convidada |
| "Acesso negado: esta demonstração é só para quem o dono convidou." com a conta que parece a certa | O e-mail em `VISITANTES` é diferente do que o Google informa (um ponto a mais ou a menos, um apelido, uma conta Google com e-mail que não é do Gmail) | A página não mostra e-mails. Em **Execuções** do projeto do visitante, abra a execução negada: o log traz "Modo visitante: acesso negado à conta …", com a conta que chegou. Se o log não aparecer para você, pergunte ao visitante qual conta aparece no canto da tela do Google. Corrija `VISITANTES` |
| "Configuração incompleta: a propriedade VISITANTES só vale no projeto do visitante, com MODO = VISITANTE" | `MODO` faltando ou com o nome errado no projeto do visitante (ou `VISITANTES` posta no principal) | Passo 3 |
| A página "Falta uma permissão", ou "Falta autorizar a leitura das planilhas" na tela de erro. Na versão de 16/12, a tela dizia "…não está compartilhada com você (como Leitor)…" com "(Resposta do Google: Você não tem permissão para chamar sheets.spreadsheets.get. Permissões necessárias: …spreadsheets.readonly…)" | Na tela de permissões do Google, a caixa "Ver todas as suas planilhas do Google Planilhas" ficou desmarcada: a conta dele não deu ao app a leitura das planilhas (aconteceu em 17/12/2026). Não é o compartilhamento do passo 4 | Numa aba anônima, o visitante entra em myaccount.google.com/connections com a conta convidada (no celular com várias contas, numa aba normal aparece a conta padrão, onde o app não está), remove o acesso do "ERP Pecuário — visitante", abre o link de novo na mesma aba e, na tela de permissões, marca a caixa "Ver todas as suas planilhas do Google Planilhas" (ou "Selecionar tudo"). Na página "Falta uma permissão", o botão "Autorizar a leitura das planilhas" leva direto a essa tela |
| A página "Falta uma permissão" continua aparecendo depois de o visitante marcar a caixa (ou "Selecionar tudo") e abrir o link de novo | A caixa ficou desmarcada outra vez; a conta dele é de uma organização (Google Workspace) cujo administrador não deixa apps lerem as planilhas; ou o Google diz que falta autorizar mesmo com tudo marcado (não é o esperado) | Confira com ele se a caixa ficou marcada e, se ficou, ponha a propriedade `CONSULTA_AUTORIZACAO` = `DESLIGADA` no projeto do visitante (passo 3; não precisa enviar o código de novo). O app passa a abrir sem a consulta: se a permissão faltar mesmo, aparece "Falta autorizar a leitura das planilhas" na tela de erro, com a "Resposta do Google". Com conta Workspace bloqueada, o administrador dela precisa liberar o app, ou você convida outra conta dele em `VISITANTES`. Depois que a base abrir, pode apagar a propriedade |
| "Não foi possível abrir a base de demonstração com a sua conta: ela não está compartilhada com você (como Leitor), perdeu a permissão ou foi apagada" | Falta o passo 4, ou a DEMO foi recriada e o ID mudou. Se a "Resposta do Google" começar com "Você não tem permissão para chamar", é a caixa desmarcada (linha de cima) | Passo 4 (e `DEMO_SPREADSHEET_ID`) |
| "A publicação do visitante não tem a permissão de leitura que o Google pediu" | O escopo `spreadsheets.readonly` não bastou ("insufficient authentication scopes" na "Resposta do Google"), ou o manifesto enviado não tem o escopo ("Specified permissions are not sufficient"). É do seu lado: o visitante refazer a autorização não resolve | Seção 10, ponto 1. Com "Specified permissions are not sufficient", confira o manifesto da pasta de implantação e envie de novo pelo `gas:push:visitante` (passo 2), que gera o manifesto certo |
| "Não foi possível abrir a base de demonstração agora: o Google não respondeu" | Falha passageira do Google | Tentar de novo; se continuar, ver a "Resposta do Google" na tela e em Execuções |
