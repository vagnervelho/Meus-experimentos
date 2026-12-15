# Cópia de demonstração para o visitante (09/12/2026)

Todos os horários em UTC. Nenhum e-mail, ID de arquivo, de script ou de implantação aparece aqui.

## O que é e por quê

Em 09/12 o dono pediu prioridade total para o pai dele poder abrir o app, mexer e fuçar, numa versão de demonstração, antes do
fim da Fase 5. O acesso de visitante definitivo (`docs/DECISOES_DO_DONO.md`) precisa de código novo, e esta sessão não altera
`src/`. A saída aprovada pelo dono foi uma **cópia separada**:

- um **segundo projeto do Apps Script**, na conta do dono, com o código de `d3aaaf8` (a versão de `VERSAO.txt`) e só dados de
  demonstração. A publicação principal não mudou: continua "somente o dono" e continua na versão de antes (`7ef1dee`);
- na pasta de implantação da cópia (fora do git), uma única diferença no manifesto: `webapp.access = "ANYONE"` ("qualquer pessoa com
  conta Google"). `executeAs` continua `USER_DEPLOYING` e `executionApi.access` continua `MYSELF`. Conferi o manifesto que ficou no
  projeto com um `clasp pull` numa pasta temporária;
- o envio foi com `clasp push --force` e `clasp create-deployment`, os mesmos comandos do `npm run gas:push`, que recusa esse
  manifesto de propósito. **Exceção aprovada pelo dono em 09/12, só para a cópia**;
- propriedades da cópia: `ALLOW_EMPTY_ACTIVE_USER = true` (com Gmail pessoal o visitante chega sem e-mail ativo e entra como dono
  da cópia, `Api.assertOwner`) e `TEST_PLAN = DEMO`;
- a cópia está ligada ao mesmo projeto do Google Cloud do sistema principal, para o `clasp run` funcionar.

## O que rodou

| Horário | Função | Resultado |
|---|---|---|
| 19:19 | `setup` | base nova da cópia, 34 abas, 2 gatilhos, integridade sem erro; **adotou as pastas do principal** (abaixo) |
| 20:45 | `setup` | depois do ajuste das pastas: 5 pastas novas, todas diferentes das do principal; base da cópia mantida; integridade sem erro |
| 20:47 a 21:38 | `runAcceptanceTests` (DEMO) | **12 execuções, nenhuma falha**: 11 pausas normais de cerca de 4 min e a última completa. 304 cabeças, 6 pastos, 582 comandos, integridade "sem erro" (`2026-12-09_2134_runAcceptanceTests_copia-visitante.json`) |

Na versão `7ef1dee`, o mesmo plano DEMO levou 88 chamadas, com 84 falhas pela cota (`2026-12-06_notas-da-sessao-local.md`).
Com as correções de cota da Fase 4, nenhuma execução falhou.

## Achado: dois projetos no mesmo projeto do Cloud dividem as pastas do Drive

O primeiro `setup` da cópia não criou pastas: adotou as cinco do sistema principal (raiz, Backups, Exportações, Anexos, Testes).
A base da cópia era outra planilha, mas foi criada dentro da raiz do principal.

- **Causa.** Com `DRIVE_FOLDERS` vazio, `garantirPastas` (`src/FileService.js:103`) reencontra a raiz pelo **nome** ("ERP Pecuário"
  em Meu Drive, `acharPasta_`, :90). Com o escopo `drive.file`, os dois projetos no mesmo projeto do Cloud enxergam os arquivos um do
  outro.
- **O que aconteceria se ficasse assim:**
  - `listarBackups` (`src/Maintenance.js:158`) também filtra por `erp_ambiente`. A tela de backups da cópia listaria os backups de
    PRODUCAO do principal, e o visitante poderia restaurar um deles dentro da cópia;
  - a retenção (`aplicarRetencao`, :184) contaria os backups dos dois sistemas juntos e cortaria a do principal;
  - `limparExportacoes` (:275) apaga por idade tudo o que está na pasta. A regra é a mesma nos dois, então não haveria efeito novo.
- **Conserto, sem mudar código.** O dono renomeou a pasta principal por alguns minutos e apagou `DRIVE_FOLDERS` da cópia. O `setup`
  das 20:45 criou a árvore nova. Depois pedi ao dono para mover a planilha-base da cópia para a pasta nova, renomear a raiz da cópia
  para "ERP Pecuário — demonstração do visitante" e voltar o nome da principal. Os dois sistemas acham as pastas pelo ID guardado;
  a raiz não confere nome nem pai, e as subpastas só conferem o pai.
- **Sugestões para a sessão de desenvolvimento:**
  - (h) não reencontrar a raiz só pelo nome: marcá-la com `appProperties` do próprio projeto, como o ID do script, e procurar por isso;
  - (i) `listarBackups` sem `todos` filtrar só pelo banco (ou pelo projeto), para que dois projetos no mesmo Cloud não vejam os
    backups um do outro.

## Riscos aceitos pelo dono

- **A cópia roda com as permissões do dono** (escopos `spreadsheets` e `drive.file`). Pela leitura do código de `d3aaaf8`, nenhuma
  rota aceita ID de arquivo ou de planilha vindo do navegador: os bancos vêm das propriedades da cópia, e os anexos vêm dos registros
  que a própria cópia criou (`FileService.lerBytes`, :237, só recebe o `drive_file_id` de `ANEXOS`). Isso foi conferido pela leitura
  do código, não por teste.
  - **Correção da sessão de desenvolvimento (09/12):** há uma rota que recebe ID de arquivo do navegador,
    `sistema.restaurarBackup` (`backup_id`; `src/Settings.html:360` → `src/Api.js:94` → `Maintenance.restaurar`, `:225`).
    Ela abre o arquivo com `files.obter(id)` **sem conferir se ele está na pasta Backups desta cópia**: só confere
    `erp_tipo = BACKUP` e se o `erp_ambiente` é o da base aberta. Com `drive.file` e o mesmo projeto do Cloud, a cópia consegue
    abrir os arquivos do principal. Quem estiver na base PRODUCAO da cópia e souber o ID de um backup de PRODUCAO do principal
    conseguiria restaurá-lo dentro da cópia e ver os dados reais.
    - O risco prático é baixo: o ID não dá para adivinhar e não aparece na lista de backups da cópia (`FileService.listar` só
      procura dentro da pasta Backups da própria cópia).
    - Mesmo assim, fica como pendência (j): `restaurar` só aceita backup que esteja na pasta Backups do próprio sistema. Será
      feita junto com (h), (i) e o acesso de visitante definitivo.
    - Até lá, o visitante deve usar só a base DEMO da cópia.
- **Quem tiver o link e uma conta Google entra na cópia como dono dela.**
- **A cota é a mesma.** O uso da cópia conta na mesma cota por usuário (60 leituras por minuto) do sistema principal, porque os dois
  rodam como o dono. Os gatilhos da cópia rodam nos mesmos horários dos do principal (03h diário e 05h de domingo,
  America/Porto_Velho).

## Pendências

- **Do dono, situação em 15/12/2026 (13:00 UTC):** pastas renomeadas (a raiz da cópia como "ERP Pecuário — demonstração do visitante", a
  principal de volta a "ERP Pecuário"). O dono disse ter aberto o app da cópia e autorizado. A planilha-base da cópia **ainda está na
  raiz do principal**, ao lado da base principal e com o mesmo título; não atrapalha (os dois sistemas a acham pelo ID), mas convém
  movê-la para a raiz da cópia.
- **Gatilhos da cópia:** o backup diário rodou todos os dias de 10/12 a 15/12, às 03h56 (America/Porto_Velho), na pasta Backups
  da própria cópia. Conferido pela listagem da pasta no Drive.
- **Link do visitante:** o da base DEMO (`/exec?ambiente=DEMO`), como pede a correção da sessão de desenvolvimento até a pendência (j).
- **Não testado aqui:** a entrada do visitante sem e-mail ativo. O navegador desta sessão não tem conta Google. Conferir no primeiro
  acesso do pai.
- **Quando o acesso de visitante definitivo existir,** a cópia pode ser desligada: arquivar a implantação dela e mandar o projeto e a
  pasta da cópia para a lixeira.
