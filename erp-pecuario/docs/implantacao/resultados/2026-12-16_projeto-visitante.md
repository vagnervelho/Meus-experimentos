# 16/12/2026: versão 52b4312 no principal e projeto do visitante

Sessão local, horários em UTC. Sem e-mails nem IDs: o ID do script do visitante, o da implantação e o valor das propriedades ficam
só com o dono.

## A. Sistema principal (versão 52b4312)

| Passo | Quando | Resultado |
|---|---|---|
| `npm run gas:push -- --yes` | 14:23 | 56 arquivos enviados; a implantação existente do app da web passou para a versão 4 (o link `/exec` não mudou) |
| `setup` | 14:24 | sem erro: nenhuma aba ou coluna nova, 2 gatilhos, integridade sem erro, backup "antes da configuração" feito ([resultado](2026-12-16_1424_setup.json)) |
| `runDiagnostics` | 14:24 | todos os itens OK; SP-06, SP-08 e SP-10 "não se aplica", como antes ([resultado](2026-12-16_1424_runDiagnostics.json)) |
| `runAcceptanceTests` | 16:52–17:33 | plano ACEITACAO completo em 9 chamadas (1 pausa por cota, 7 por tempo, 0 erros): 29/29 cenários, 175 passos passaram, 2 "não se aplica", 1 pendente na conta do dono ([resultado](2026-12-16_1733_runAcceptanceTests.json)) |
| `runPerformanceCheck` | 17:33–17:35 | completo em 1 chamada: 6 medidas, 0 recusas de cota, 34 abas com volumetria OK ([resultado](2026-12-16_1733_runPerformanceCheck.json)) |

Antes do teste de aceitação, o dono conferiu as propriedades do principal: `TEST_PLAN` = `ACEITACAO` e nenhuma `MODO` ou
`VISITANTES`.

O passo pendente é o 6 do CT-10, a página de concorrência (`?pagina=concorrencia`), que só roda no navegador do dono.

A cópia de demonstração de 09/12 não foi tocada: continua na versão d3aaaf8.

## B. Projeto do visitante (GUIA_VISITANTE.md)

1. **Criar o projeto** (17:36): `clasp create-script --type standalone --title "ERP Pecuário — visitante"`, numa pasta de rascunho
   fora do repositório. O projeto ficou no projeto padrão do Cloud, sem ligação com o do principal.
2. **Enviar o código** (17:36): `npm run gas:push:visitante -- <ID> --yes`, rodado da pasta de implantação do principal em 52b4312.
   - Foram 56 arquivos para a pasta `erp-pecuario-visitante`, ao lado do repositório.
   - O manifesto ficou com `USER_ACCESSING`, `ANYONE`, `spreadsheets.readonly` e `userinfo.email`.
   - Sem `--publicar`, o script parou como o guia descreve: "Código enviado sem publicar: este projeto ainda não tem a
     implantação do visitante".
3. **Propriedades**: o dono pôs `MODO`, `VISITANTES`, `DEMO_SPREADSHEET_ID` (o mesmo do principal) e `OWNER_EMAIL`.
4. **Publicar** (17:41): `npm run gas:push:visitante -- <ID> --publicar --yes` criou a implantação, versão 1, com a descrição
   "ERP Pecuário — visitante 52b4312 2026-12-16".
   - O código já estava igual ("Script is already up to date").
   - O manifesto enviado confere: `webapp` = `{executeAs: USER_ACCESSING, access: ANYONE}`, `executionApi` = `MYSELF`, só os 2
     escopos de leitura.

Observação: o `clasp list-deployments --json` (3.4.1) só traz o ID, a versão e a descrição, sem "Executar como". Por isso o passo 5
do guia (conferir no editor, em Gerenciar implantações) continua sendo o único jeito de ver isso.

## Pendente (com o dono)

- Passo 4 do guia: compartilhar a planilha DEMO com o visitante como Leitor.
- Passo 5: conferir, no editor do visitante, "Executar como: usuário que acessa" e "qualquer pessoa com Conta do Google".
- Passo 6: conferir com a conta do dono numa janela anônima, antes de mandar o link.
- Passos 7 e 8: o primeiro uso do visitante e a conferência de que ele não grava.
- Seção 10: registrar os três pontos ainda não provados depois da primeira conferência real.
- Seção 9: desligar a cópia de 09/12, só depois de o visitante usar o projeto novo.

## 17/12: primeiro acesso do visitante

Sem e-mails nem IDs.

**O que aconteceu.** O visitante abriu o link `/exec` no celular e passou pela guarda: a conta dele está em `VISITANTES`. O app
abriu e mostrou, na tela de erro:

> O sistema precisa de um ajuste — Não foi possível abrir a base de demonstração com a sua conta: ela não está compartilhada com
> você (como Leitor), perdeu a permissão ou foi apagada. Avise o dono. (Resposta do Google: Você não tem permissão para chamar
> sheets.spreadsheets.get. Permissões necessárias: https://www.googleapis.com/auth/spreadsheets.readonly. Para mais informações,
> acesse https://developers.google.com/a)

**O que isso quer dizer** (CONTRATOS 88.14):

- A "Resposta do Google" é a mensagem do Apps Script de **escopo não concedido** na execução. Não é a de planilha não
  compartilhada, que seria "The caller does not have permission". A frase da tela, "não está compartilhada com você", deu a causa
  errada: o código tomou a mensagem pela de compartilhamento por causa da palavra "permissão".
- O manifesto enviado em 16/12 tem `spreadsheets.readonly` (seção B, item 4). A causa provável é o consentimento granular do Google:
  na tela de permissões, a caixa "Ver todas as suas planilhas do Google Planilhas" ficou desmarcada, e o token dele ficou sem a
  leitura das planilhas. Não foi confirmado com o visitante.
- **Seção 10 do guia, ponto 1, visto na prática:** a chamada pede `spreadsheets.readonly`. O escopo só leitura é o que basta; não é
  preciso trocar para `spreadsheets`.

**O que mudou no código** (sem mudança na publicação principal):

- a mensagem certa para o visitante: "Falta autorizar a leitura das planilhas…", com o que ele faz;
- a página "Falta uma permissão" na abertura do app, quando o Google diz que a conta não autorizou tudo, com o botão para a tela de
  permissões;
- o guia: o passo 7 pede para marcar a caixa, e a seção 11 traz esta mensagem com o conserto.

**Pendente (com o dono):**

- Enviar a versão nova ao projeto do visitante (`npm run gas:push:visitante -- <ID>`).
- Pedir ao visitante: abrir myaccount.google.com/connections, remover o acesso do "ERP Pecuário — visitante", abrir o link de novo
  e marcar "Ver todas as suas planilhas do Google Planilhas" (ou "Selecionar tudo").
- Registrar aqui se a base abriu, se a página "Falta uma permissão" apareceu e o que o passo 8 do guia mostrou (nenhuma gravação
  dele).
- Se a página "Falta uma permissão" continuar depois de ele marcar a caixa: guia do visitante, seção 11 (a propriedade
  `CONSULTA_AUTORIZACAO` = `DESLIGADA`, sem enviar o código de novo; CONTRATOS 88.15). Registrar aqui se precisou.

**18/12, 04:22 UTC: versão 30abb48 enviada ao projeto do visitante.** `npm run gas:push:visitante -- <ID>`, sem `--publicar`, enviou 56 arquivos e atualizou a implantação existente da versão 1 para a 2. Nenhuma implantação nova foi criada: o projeto tem só a de 16/12 e a HEAD. O link `/exec` é o mesmo de 16/12. A descrição da implantação diz `8ba7708`, o commit de onde o comando rodou; entre ele e `30abb48` nada mudou em `src/` nem em `scripts/`. O manifesto é o mesmo de 16/12 (`USER_ACCESSING`, `ANYONE`, só os 2 escopos de leitura). O projeto principal não foi tocado e o setup não foi rodado.
