# Guia de implantação — ERP Pecuário, Fases 1 a 4

Para o dono do sistema. Não é preciso conhecer Apps Script: cada passo diz onde clicar, o que deve aparecer e o que
fazer quando aparece outra coisa. A primeira implantação deve levar menos de uma hora, mais o tempo da importação do
rebanho (estimativa, ainda não medida na sua conta).

> **Já tem a Fase 1 implantada?** Vá direto à seção 11.1 (atualização para a Fase 2) e depois à 11.2.
>
> **Já tem a Fase 2 implantada?** Vá direto à seção 11.2 (atualização para a Fase 3, com o roteiro do modo curral) e depois
> à 11.3.
>
> **Já tem a Fase 3 implantada?** Vá direto à seção 11.3 (atualização para a Fase 4, com o roteiro do fechamento do mês).

> **Já implantou e quer saber como usar?** O passo a passo de cada tarefa do dia a dia está no
> [Guia do usuário](GUIA_DO_USUARIO.md).

> Faça tudo com a **conta Google pessoal que será a dona do sistema**. Só essa conta abre o app; a planilha-banco,
> os backups e as fotos ficam no Google Drive dela.

Sumário: 1 Criar o projeto · 2 Enviar o código · 3 Os arquivos, um a um · 4 `setup` · 5 `runDiagnostics` ·
6 `runAcceptanceTests` · 7 Abrir o aplicativo · 8 Marco zero e importação do rebanho · 9 Backup e restauração ·
10 O que nunca fazer na planilha · 11 Atualizar o sistema depois (11.1 Fase 2; 11.2 Fase 3 e o modo curral; 11.3 Fase 4 e o
fechamento do mês) · 12 Quando algo der errado.

---

## 1. Criar o projeto do Apps Script

1. Abra [script.google.com](https://script.google.com), clique em **Novo projeto** e renomeie para `ERP Pecuário`
   (clique no título "Projeto sem título", no alto).
2. Em **Configurações do projeto** (ícone de engrenagem, à esquerda) → **IDs**, copie o **ID do script** (cerca de 57
   letras e números). Ele é usado no passo 2.
3. Ainda nas configurações, confira **Fuso horário**: o manifesto do projeto já traz `America/Porto_Velho` e o envio do
   código ajusta isso; não precisa mexer.
4. **Uma vez só, na sua conta:** ative a *Google Apps Script API* em
   [script.google.com/home/usersettings](https://script.google.com/home/usersettings). Sem isso, o envio pelo clasp
   falha. (Na cópia manual não é necessário.)

Mantenha o projeto no **projeto Cloud padrão** que o Apps Script cria. Não é preciso criar nada no Google Cloud.

**A cota da Google Sheets API (vista na implantação de 06/12/2026).** O Google aceita **60 leituras e 60 gravações por minuto
por usuário** na planilha (o limite de 300 por minuto da página de cotas é do projeto; a linha "por usuário" não aceita valor
maior que 60 no console, e não adianta pedir aumento). O excesso é recusado antes de gravar. O sistema foi ajustado a isso
(`CONTRATOS.md`, seção 69): cada lançamento novo gasta 3 leituras e de 4 a 6 gravações, e uma consulta 2 leituras — uns 10 a 12
lançamentos por minuto com a tela atualizando depois de cada um (antes do ajuste, uns 5). Se o Google limitar o ritmo mesmo
assim, o servidor espera alguns segundos e tenta de novo; se não bastar, a tela diz "O Google limitou o ritmo; tentando de novo
em 10 s (1 de 3)…" e manda o mesmo formulário de novo sozinha (o reenvio não duplica o lançamento).

## 2. Enviar o código

Há dois caminhos. O recomendado é o `clasp`, a ferramenta oficial do Google, pelo script `npm run gas:push` (o mesmo
fluxo que você já usou no Inbox Intelligence). A cópia manual funciona, mas são 47 arquivos e cada atualização exige
repetir tudo.

### 2.1 Pelo `npm run gas:push` (recomendado)

1. Abra um terminal com **Node 22 ou mais novo**. O mais simples é o **Cloud Shell**: no console do Google Cloud, botão
   *Ativar o Cloud Shell* (ícone `>_`, no alto). É gratuito, roda no navegador e já tem Node e git. Não use o modo
   temporário (*ephemeral*), que apaga a pasta pessoal.
2. Baixe o código e entre na pasta do projeto. Troque `NOME_DO_RAMO` pelo ramo do PR da Fase 1 (aparece no alto da
   página do PR no GitHub; depois que o PR for juntado, use `main`):
   ```bash
   git clone --depth 1 --branch NOME_DO_RAMO https://github.com/vagnervelho/Meus-experimentos.git
   cd Meus-experimentos/erp-pecuario
   npm run gas:push -- COLE_AQUI_O_ID_DO_SCRIPT
   ```
   Não é preciso `npm install`: o script baixa o clasp na versão fixa 3.4.1 pelo `npx`.
3. **Conferência do manifesto.** Antes de qualquer coisa, o script confere se `src/appsscript.json` é o manifesto deste
   projeto (cinco permissões, serviços avançados Sheets v4 e Drive v3, Web App "executar como você" e "somente você",
   V8). Se não for, ele se recusa a enviar e diz como restaurar: `git checkout -- src/appsscript.json`.
4. **Login.** Na primeira vez, o script mostra um link. Abra, escolha a conta dona do sistema e autorize. No fim, o
   navegador mostra um erro de conexão em `localhost`: é esperado. Copie a URL inteira da barra de endereço e cole no
   terminal, na mesma execução.
5. O script mostra a conta e o projeto e pergunta *"Enviar src/ para esse projeto, substituindo todos os arquivos dele,
   e publicar o Web App (acesso: somente você)? [s/N]"*. Confira e responda `s`.
6. O clasp envia os 47 arquivos (os 32 `.js` viram `.gs`, mais os 14 `.html` e o manifesto), apaga o `Código.gs` vazio
   do projeto novo e publica o Web App. No fim aparece a URL `https://script.google.com/macros/s/…/exec`. Guarde-a.
7. Recarregue o editor do Apps Script e abra **Serviços** na barra lateral: devem aparecer **Sheets** e **Drive**. Se
   algum faltar, adicione-o ali (*Google Sheets API* v4 com o nome `Sheets`; *Drive API* v3 com o nome `Drive`).

Opções do script: `--no-deploy` só envia o código, sem publicar versão nova (use no dia a dia e teste pela URL `/dev`;
cada publicação gasta uma das 200 versões que o Apps Script guarda); `--yes` pula a pergunta. O ID fica guardado em
`.clasp.json`, fora do git. Para remover o login do clasp depois: `npx @google/clasp@3.4.1 logout`.

> **Nunca rode `clasp create`, `clasp clone` nem `clasp pull` nesta pasta.** Os três gravam o manifesto padrão por cima
> do nosso, e o projeto ficaria sem as permissões e sem os serviços Sheets e Drive. Se acontecer,
> `git checkout -- src/appsscript.json` restaura o arquivo.

### 2.2 Cópia manual (sem terminal)

1. Em **Configurações do projeto**, marque *Mostrar arquivo de manifesto "appsscript.json" no editor*. Volte ao
   **Editor**, abra `appsscript.json` e substitua todo o conteúdo pelo de `src/appsscript.json`. Salve (Ctrl+S).
2. Para cada arquivo `src/*.js` da tabela da seção 3: no editor, **+** ao lado de *Arquivos* → **Script** → digite o
   nome **sem** `.js` (o editor acrescenta `.gs`) → apague o conteúdo de exemplo → cole o arquivo inteiro → Ctrl+S.
3. Para cada arquivo `src/*.html`: **+** → **HTML** → o nome **sem** `.html`, com as maiúsculas exatamente como na
   tabela (`Index`, `Styles`, `JavaScript`...: a página carrega as partes pelo nome) → cole → Ctrl+S.
4. Apague o `Código.gs` inicial (três pontinhos ao lado do nome → *Excluir*).
5. Copie cada arquivo da visualização *Raw* do GitHub, para não levar formatação junto. Confira no fim: 32 arquivos
   `.gs`, 14 `.html` e o manifesto.
6. Confira os **Serviços** como no passo 2.1.7.
7. Publique o Web App: **Implantar** → **Nova implantação** → tipo **App da Web** → *Executar como*: **Eu** → *Quem
   pode acessar*: **Somente eu** → **Implantar**. Nunca escolha "Qualquer pessoa".

A ordem em que os arquivos são criados não importa: nenhum arquivo depende de outro no momento em que é carregado
(isso é testado nas duas ordens).

## 3. Os arquivos, um a um

Todos ficam na lista *Arquivos* do editor, no mesmo nível (o Apps Script não tem pastas). Coluna "Tipo no editor":
**Script** cria um `.gs`; **HTML** cria um `.html`. "Depende de" lista os outros arquivos que ele usa quando roda:
todos precisam estar presentes; um que falte faz a função parar com erro.

### 3.1 Manifesto

| Arquivo | Onde | Conteúdo |
|---|---|---|
| `appsscript.json` | Manifesto (seção 2.2, passo 1) | Fuso `America/Porto_Velho`, runtime V8, as cinco permissões, serviços avançados Sheets v4 e Drive v3, acesso à rede só a `https://www.googleapis.com/`, Web App executando como o dono e acessível só por ele, e a API executável (`executionApi`, a que o `clasp run` usa para rodar `setup` e os testes do terminal) também só para o dono (`MYSELF`) — o `npm run gas:push` confere as duas e recusa o envio se uma delas estiver aberta |

### 3.2 Servidor (Script → `.gs`)

| Arquivo em `src/` | Nome no editor | O que faz | Depende de |
|---|---|---|---|
| `Code.js` | `Code` | As oito funções que você executa ou que o Google chama: `doGet`, `api`, `setup`, `runAcceptanceTests`, `runDiagnostics`, `verifyIntegrity`, `trgManutencaoDiaria`, `trgIntegridadeSemanal`; cada uma confere primeiro se quem chama é o dono | Api, AuditService, Maintenance, TestRunner |
| `Api.js` | `Api` | Porta única do aplicativo: confere o dono, encaminha cada pedido da tela ao serviço certo, devolve sempre uma resposta padronizada, guarda rascunhos, monta a página inicial (compactada) e entrega as telas carregadas sob demanda (Importação, Pesagens, Sanidade, Reprodução, Financeiro, Histórico de eventos e Configurações) | AnimalService, AuditService, Caixa, Conciliacao, Config, Custos, Database, EventCatalog, EventService, Fechamento, FileService, FinancialService, HealthService, Identificacao, ImportService, InventoryService, Maintenance, PastureService, Patrimonio, ReproductionService, TestRunner, UnitOfWork, Utils, Validation, WeightService |
| `Config.js` | `Config` | Parâmetros, listas, categorias, parceiros e o plano de contas (cadastros das Configurações); a data do fechamento passa pela mesma regra do Financeiro | AuditService, EventService, Fechamento, Schema, Timeline, UnitOfWork, Utils, Validation |
| `Schema.js` | `Schema` | Gerado automaticamente: as 34 abas da planilha-banco, colunas, tipos, listas fechadas e valores iniciais. Não edite à mão | — |
| `Database.js` | `Database` | Leitura e gravação na planilha pelas três formas de gravação, conversão de tipos, teste de ida e volta dos valores, trava (lock), relógio, identificadores e propriedades | Schema, Utils, Validation |
| `Repository.js` | `Repository` | Quais linhas valem, índices em memória, contadores (número do evento, código do animal) | Schema, Validation |
| `UnitOfWork.js` | `UnitOfWork` | Toda gravação: trava, registro da operação, as três fases, recuperação de operação interrompida, proteção contra envio repetido, leitura conferida | AuditService, Repository, Schema, Utils, Validation |
| `AuditService.js` | `AuditService` | Trilha de auditoria (eventos, ajustes e alterações), verificação de integridade (26 conferências, inclusive linha do tempo, partos, genealogia, as contas do financeiro e, desde a Fase 3, pesagens, aplicações, estoque de insumos e registros reprodutivos e, desde a Fase 4, lançamentos avulsos, baixas, divisões de parcela, rateios e preços), reparo, a trava que confere cada gravação antes de gravar e o aviso do mês fechado | AnimalService, Caixa, Conciliacao, EventCatalog, EventService, FinancialService, HealthService, Patrimonio, Rateio, Repository, ReproductionService, Schema, Timeline, UnitOfWork, Utils, Validation |
| `EventCatalog.js` | `EventCatalog` | A definição dos tipos de evento (campos, regras, quem aparece no formulário, nome de cada lançamento) | Utils, Validation |
| `EventService.js` | `EventService` | Registrar, corrigir, estornar e simular eventos: entradas, nascimento, compra, venda, transferência, morte, descarte, identificação, marcação e ajustes; na Fase 3, pesagem, sanidade, estoque de insumos, reprodução, desmama, castração e ocorrência; na Fase 4, lançamento financeiro avulso, rateio e valor de abertura pela tabela de preços; brinco único, genealogia, avisos com confirmação, guarda de duplicidade, histórico importado | AnimalService, AuditService, Caixa, Correcao, EventCatalog, FileService, FinancialService, HealthService, InventoryService, PastureService, Patrimonio, Rateio, ReproductionService, Schema, Timeline, UnitOfWork, Utils, Validation, WeightService |
| `Correcao.js` | `Correcao` | Desde a Fase 3: o ponto único da correção de um lançamento (a entrada sem mudança, o que muda e o que fica do original, como o custo e a baixa já gravados) | EventCatalog, FinancialService, Rateio, Timeline, Utils, Validation |
| `Identificacao.js` | `Identificacao` | Desde a Fase 3: o resolvedor único do brinco numa data (o curral, o tronco, o seletor, as buscas e a importação acham o animal pelo brinco que ele usava naquele dia) | AnimalService, EventCatalog, InventoryService, Timeline, UnitOfWork, Utils, Validation |
| `FinancialService.js` | `FinancialService` | O dinheiro de cada evento: lançamentos, parcelas (a pagar e a receber), rateio entre os animais ao centavo, a conta da negociação de compra e de venda (por cabeça, kg, arroba de peso vivo ou de carcaça, lote), deduções da venda, as conferências que garantem que os valores fecham, a lista e o detalhe dos lançamentos do Financeiro | AnimalService, Caixa, Conciliacao, EventCatalog, FileService, Rateio, Timeline, UnitOfWork, Utils, Validation |
| `Caixa.js` | `Caixa` | Desde a Fase 4: contas a pagar e a receber, baixa (inteira, em parte, em lote), desfazer, divisão da parcela, encontro de contas da venda, fluxo de caixa realizado e previsto e os alertas financeiros | AnimalService, AuditService, Config, FinancialService, Rateio, UnitOfWork, Utils, Validation |
| `Rateio.js` | `Rateio` | Desde a Fase 4: o rateio de custos compartilhados entre os animais (por cabeça, peso vivo, dias de permanência ou valor digitado), o arrendamento pelos dias no pasto e o rateio desatualizado | AnimalService, InventoryService, Timeline, Utils |
| `Conciliacao.js` | `Conciliacao` | Desde a Fase 4: as três visões do dinheiro (caixa, resultado e estoques no custo), a conferência de que fecham ao centavo e o resultado do mês e do ano por competência | AnimalService, Rateio, Timeline, UnitOfWork, Utils, Validation |
| `Custos.js` | `Custos` | Desde a Fase 4: custo por animal e por pasto, resultado de cada animal que saiu e o bloco Financeiro da ficha | AnimalService, Conciliacao, Timeline, UnitOfWork, Utils, Validation |
| `Patrimonio.js` | `Patrimonio` | Desde a Fase 4: preços de referência, o valor estimado do rebanho em qualquer data com a cobertura e o valor de abertura do rebanho inicial pela tabela | AnimalService, AuditService, Conciliacao, Config, Custos, EventService, InventoryService, Timeline, UnitOfWork, Utils, Validation |
| `Fechamento.js` | `Fechamento` | Desde a Fase 4: fechar e reabrir o mês do financeiro, com a justificativa, e a lista dos meses com a situação de cada um | AuditService, Caixa, Conciliacao, Config, UnitOfWork, Utils, Validation |
| `HealthService.js` | `HealthService` | Sanidade: cadastro de produtos (insumos) e protocolos, estoque, dose, consumo e custo da aplicação, carência, agenda sanitária e alertas | AnimalService, AuditService, Conciliacao, Config, InventoryService, Schema, Timeline, UnitOfWork, Utils, Validation |
| `ReproductionService.js` | `ReproductionService` | Reprodução: partos, estações de monta, situação de cada fêmea, previsão de parto, indicadores da estação, lista de fêmeas e alertas, regras de manejo (touro castrado, desmama e castração repetidas) | AnimalService, AuditService, Config, Timeline, UnitOfWork, Utils, Validation |
| `WeightService.js` | `WeightService` | Pesagens: ganho, ganho médio diário (GMD), curva, projeção de peso e a tela de desempenho (por pasto, por categoria, por lote, evolução mensal) | AnimalService, Config, EventCatalog, InventoryService, Timeline, UnitOfWork, Utils, Validation |
| `Timeline.js` | `Timeline` | Linha do tempo de cada animal (ordem dos eventos e o que pode vir depois do quê), situação atual calculada pelos eventos, rebanho e pasto numa data, dias de permanência, situação reprodutiva e saldo de insumos | Config, FinancialService, HealthService, Repository, Schema, Utils, Validation |
| `AnimalService.js` | `AnimalService` | Lista do rebanho, ficha do animal (inclusive peso, sanidade, reprodução, custo de aquisição e lançamentos), árvore genealógica, edição com auditoria, animal de fora do rebanho (touro de sêmen, mãe de outra fazenda) | AuditService, Config, Custos, EventCatalog, EventService, HealthService, ReproductionService, Schema, Timeline, UnitOfWork, Utils, Validation, WeightService |
| `PastureService.js` | `PastureService` | Propriedades, pastos (próprios e arrendados), lista e painel do pasto em qualquer data | AnimalService, AuditService, Config, InventoryService, Schema, Timeline, UnitOfWork, Utils, Validation |
| `InventoryService.js` | `InventoryService` | Posição do rebanho hoje e numa data, quem pode receber cada lançamento, números da Visão geral (movimento do período, a pagar e a receber), alertas (inclusive os sanitários, os de parto e, desde a Fase 4, os financeiros) | AnimalService, Caixa, EventCatalog, FinancialService, HealthService, Identificacao, ReproductionService, Timeline, UnitOfWork, Utils, Validation |
| `ImportService.js` | `ImportService` | Importação de planilhas de animais, do histórico (compras, vendas, transferências, nascimentos e mortes) e do manejo (pesagens, sanidade, reprodução e ocorrências): leitura, colunas, validação, duplicidades, aprovação, lotes, conclusão, desfazer, relatório e conferência com o marco zero | AuditService, EventCatalog, EventService, Identificacao, Maintenance, Repository, Schema, Timeline, UnitOfWork, Utils, Validation |
| `FileService.js` | `FileService` | Google Drive: pastas do sistema, planilhas, cópias, lixeira, leitura de arquivos; fotos e documentos do animal, do lançamento e dos lançamentos financeiros (nota fiscal, GTA, boleto) | AuditService, Schema, UnitOfWork, Utils, Validation |
| `Maintenance.js` | `Maintenance` | Configuração inicial (`setup`), backup, retenção, restauração, rotina diária e semanal, gatilhos, estado do sistema | AuditService, Database, FileService, Schema, Timeline, UnitOfWork, Utils, Validation |
| `TestRunner.js` | `TestRunner` | Testes de aceitação, base de demonstração, diagnóstico e página de concorrência, sempre numa base de teste separada | Api, Database, FileService, FinancialService, Maintenance, Schema, UnitOfWork, Utils, Validation |
| `Utils.js` | `Utils` | Datas `aaaa-mm-dd`, dinheiro em centavos, rateio, brinco, textos e números no formato brasileiro, identificadores | Validation |
| `Validation.js` | `Validation` | Erros do sistema e mensagens, validação de cada valor pelo tipo da coluna | Schema, Utils |

### 3.3 Interface (HTML → `.html`)

| Arquivo em `src/` | Nome no editor | O que faz | Depende de |
|---|---|---|---|
| `Index.html` | `Index` | A página do app; inclui nesta ordem: Styles, JavaScript, Components, Dashboard, Animals, Pastures. As telas Events, Settings, Import, Weights, Health, Reproduction e Financial não entram nela: o app as pede ao servidor quando o menu as abre (carga sob demanda) | todas as abaixo |
| `Styles.html` | `Styles` | Aparência (cores, tamanhos de letra e de toque, celular e computador) | — |
| `JavaScript.html` | `JavaScript` | Núcleo da tela: conversa com o servidor, dados guardados no aparelho, navegação, rascunhos, menu | Styles |
| `Components.html` | `Components` | Peças das telas: botões, tabelas, gráficos, formulários do catálogo, seletor de animais, registrar evento | JavaScript |
| `Dashboard.html` | `Dashboard` | Tela Início (Visão geral) | JavaScript, Components |
| `Animals.html` | `Animals` | Rebanho (lista, filtros, CSV) e ficha do animal (linha do tempo, peso com a curva, sanidade, reprodução, financeiro com o custo e o resultado, árvore, edição, fotos) | JavaScript, Components |
| `Pastures.html` | `Pastures` | Pastos e painel do pasto, também numa data passada | JavaScript, Components |
| `Events.html` | `Events` | Histórico de eventos, detalhe (com o financeiro, o rateio e os documentos), estorno e correção de qualquer lançamento. Carregada sob demanda desde a Fase 4 | JavaScript, Components |
| `Settings.html` | `Settings` | Configurações: parâmetros, listas, categorias, propriedades, parceiros, plano de contas, sistema (backup, restauração, integridade, diagnóstico) e auditoria. Carregada sob demanda desde a Fase 4 | JavaScript, Components |
| `Import.html` | `Import` | Assistente de importação de animais, do histórico de eventos e do manejo (5 telas), com a conferência com o marco zero. Carregada sob demanda | JavaScript, Components |
| `Weights.html` | `Weights` | Pesagens: desempenho (peso e GMD por pasto, por categoria e por lote, curvas) e o modo curral. Carregada sob demanda | JavaScript, Components |
| `Health.html` | `Health` | Sanidade: agenda, aplicações, produtos e estoque, protocolos. Carregada sob demanda | JavaScript, Components |
| `Reproduction.html` | `Reproduction` | Reprodução: fêmeas, diagnóstico no tronco, indicadores, estações de monta; a aba Reprodução da ficha. Carregada sob demanda | JavaScript, Components |
| `Financial.html` | `Financial` | Financeiro: lançamentos (e o novo lançamento), a pagar e a receber (baixa, baixa em lote, divisão), fluxo de caixa, resultado com a conciliação, custos por animal e por pasto, patrimônio com a tabela de preços, alertas e fechamento do mês. Carregada sob demanda | JavaScript, Components |

## 4. Executar `setup` (configuração inicial)

1. No editor, abra `Code.gs`. Na barra de cima, escolha a função **`setup`** e clique em **Executar**.
2. Na primeira vez, o Google pede autorização. Como o app é seu e não passou por verificação do Google, aparece "O
   Google não verificou este app": clique em **Avançado** → **Acessar ERP Pecuário (não seguro)** e marque **todas** as
   permissões da lista:
   - ver, editar e criar planilhas (`spreadsheets`): ler e gravar a planilha-banco;
   - ver e gerenciar **somente os arquivos do Drive que este app criou** (`drive.file`): banco, backups, fotos;
   - gerenciar os gatilhos do script (`script.scriptapp`): backup diário e verificação semanal;
   - ver seu e-mail (`userinfo.email`): reconhecer o dono;
   - conectar a serviço externo (`script.external_request`): só `www.googleapis.com`, para ler fotos e arquivos.
3. Espere terminar (pode levar alguns minutos; o Google interrompe qualquer execução aos 6). Abra o **Registro de execução** (aparece embaixo): a linha
   `setup: {...}` mostra o resultado.

O que o `setup` faz, nesta ordem, e que pode ser repetido sem estragar nada: registra você como dono (`OWNER_EMAIL`);
cria no Drive a pasta `ERP Pecuário` com `Backups`, `Exportações`, `Anexos` e `Testes`; testa as operações do Drive;
faz backup do banco se ele já existir; **escolhe a forma de gravação** (seção 5.1); cria a planilha
`ERP Pecuário — Banco de dados` com as 34 abas; preenche os valores iniciais (parâmetros, listas, categorias, plano de
contas) sem sobrescrever o que você já mudou; fixa fuso e idioma `pt_BR`; instala os dois gatilhos; liga a proteção
"somente aviso" nas abas; roda a verificação de integridade.

No resultado, confira: `banco_criado: true` (só na primeira vez), `primitiva.primitiva` (a forma de gravação escolhida),
`gatilhos` com os dois gatilhos e `integridade` sem erros. Em **Acionadores** (ícone de relógio, à esquerda) devem
existir exatamente `trgManutencaoDiaria` (diário, por volta das 3 h) e `trgIntegridadeSemanal` (domingo, por volta das
5 h).

Se aparecer erro, veja a seção 12.

## 5. Executar `runDiagnostics` (o roteiro do spike)

O diagnóstico confere, na sua conta, o que não dá para confirmar fora dela. Ele trabalha só em planilhas temporárias
na pasta `Testes` (vão para a lixeira no fim), não lê nem grava a base real, e o relatório não contém e-mail nem
identificador de arquivo.

1. No editor, função **`runDiagnostics`** → **Executar**. Pode levar alguns minutos.
2. O resultado aparece no registro e fica salvo em `ERP Pecuário/Testes/ERP Pecuário — diagnóstico <data e hora>.json`.
   **Envie esse arquivo** para quem acompanha o desenvolvimento: é a evidência que fecha os itens do spike (E1.0).
3. `"ok": true` quer dizer que nenhum item FALHOU. Cada item tem `situacao`: `OK`, `ALERTA`, `FALHOU` ou
   `NAO_SE_APLICA`.

| Item | O que confere | OK | ALERTA | FALHOU |
|---|---|---|---|---|
| SP-01 | As três formas de gravação: cada valor do corpus de tipos (`=1+1`, `0012`, `13/11/2026`, `1.234,56`, `TRUE`…) volta idêntico? O `batchUpdate` é tudo ou nada? | Nada a fazer | A forma preferida não passou, ou o `batchUpdate` não foi tudo ou nada. O sistema continua seguro (o protocolo de gravação não depende disso). Confira na tela **Configurações → Sistema** que a *Forma de gravação* é uma das que deram `ok: true` em `corpus`; se não for, rode `setup` de novo | Nenhuma forma preservou os tipos. **Não cadastre nem importe o rebanho**; envie o relatório |
| SP-02 | Drive com a permissão `drive.file`: criar, copiar, ler, listar, mandar para a lixeira; a planilha criada pelo Drive abre | Nada a fazer | — | Aplique a **contingência do escopo do Drive** (seção 5.2) |
| SP-03 | A trava (lock): obter e soltar | Nada a fazer | — | Outra execução segurava a trava (um `setup` ou gatilho rodando). Espere um minuto e rode de novo; se repetir, envie o relatório |
| SP-04 | Seu e-mail chega ao sistema? | Nada a fazer | O e-mail veio vazio. Se o app abrir com "acesso negado" pedindo `ALLOW_EMPTY_ACTIVE_USER`, aplique a contingência da seção 12.2 | — |
| SP-05 | Tempo de gravar e ler 10 mil linhas, de anexar 5 linhas e de ler as propriedades | Compare `leitura_ms` e `anexar_5_ms` com o orçamento (comando ≤ 5 s com 10 mil linhas) e envie o relatório | — | A leitura não devolveu todas as linhas: envie o relatório |
| SP-06, SP-07, SP-08, SP-10 | Decididos sem depender da conta (rascunho no aparelho com alternativa no servidor; CSV na Fase 1; gráficos próprios; formato de texto só na forma `SPREADSHEET_APP`) | — | — | Aparecem como `NAO_SE_APLICA`. SP-06 e SP-07 você confere no celular (seção 7) |
| SP-09 | Os dois gatilhos do sistema existem, sem duplicata | Nada a fazer | Falta ou sobra gatilho: rode `setup` de novo (ele cria o que falta e apaga duplicata) | — |
| RUNTIME | O fuso do servidor bate com o do Google | Nada a fazer | — | As datas poderiam sair trocadas perto da meia-noite: envie o relatório antes de usar |

### 5.1 A escolha automática da forma de gravação

Uma planilha do Google "adivinha" o tipo do que se digita: `0012` vira 12, `13/11/2026` vira data, `=1+1` vira fórmula.
Para o sistema, isso seria perda de dado. Por isso há três formas de gravar, em ordem de preferência:

1. `SHEETS_TYPED` — Sheets API com valores tipados (cada valor vai com o tipo declarado; preferida);
2. `SHEETS_RAW` — Sheets API com entrada "crua" (sem interpretação);
3. `SPREADSHEET_APP` — o serviço comum de planilhas, com formato de texto aplicado antes de gravar.

O `setup` grava o corpus de tipos numa planilha temporária com cada forma, relê e **adota a primeira que devolve tudo
idêntico**. A escolha fica na propriedade `IO_PRIMITIVE` (o resumo, em `IO_PRIMITIVE_RELATORIO`) e aparece em
**Configurações → Sistema → Forma de gravação**. Se nenhuma passar, o `setup` para com a mensagem "Nenhuma forma de
gravação preservou os tipos dos dados nesta conta" e não mexe na planilha-banco. Não troque `IO_PRIMITIVE` à mão: se o
diagnóstico indicar outra forma, rode `setup` de novo.

### 5.2 Contingência do escopo do Drive (se SP-02 ou o `setup` reclamarem do Drive)

Sinal: o `setup` para com "O Google Drive recusou uma operação de que o sistema precisa (...). Autorize o acesso
completo ao Drive (escopo "drive")..." ou o SP-02 sai `FALHOU`. O que fazer:

1. Em `src/appsscript.json`, troque a linha `"https://www.googleapis.com/auth/drive.file",` por
   `"https://www.googleapis.com/auth/drive",` (só essa troca; as duas juntas são recusadas).
2. Envie de novo: `npm run gas:push` (ele avisa que o manifesto usa o escopo completo, o que é esperado). Na cópia
   manual, faça a mesma troca no `appsscript.json` do editor e salve.
3. Rode `setup` de novo: o Google pede nova autorização, agora com "ver, editar, criar e excluir todos os arquivos do
   Drive". Autorize. Depois rode `runDiagnostics` e confira o SP-02.
4. Avise quem acompanha o desenvolvimento: o repositório continua com `drive.file`, e o teste do manifesto em
   `npm test` acusa a troca de propósito, até a contingência ser registrada no repositório.

## 6. Executar `runAcceptanceTests` (testes de aceitação)

Os testes de aceitação rodam os 27 cenários das Fases 1 a 4 (nascimento, transferência, compra, venda, estorno, inventário em
data, integridade, rateio na compra, venda por arroba, lançamento retroativo, correção de compra, importação com a
reconciliação, concorrência, `setup` repetido, corpus de tipos e restauração; na Fase 3, pesagem e ganho de peso, vacinação
coletiva com estoque e custo, agenda sanitária e carência, estoque de insumos e os indicadores da estação de monta; na Fase 4,
a baixa de parcela que não se perde na correção, a conciliação do caixa com o resultado, a baixa, o fechamento do mês e o
patrimônio) com os serviços reais do Google, numa base de
teste nova (`ERP Pecuário — BASE DE TESTE`, na pasta `Testes`). A base real não é tocada; o último cenário confere isso.

1. Função **`runAcceptanceTests`** → **Executar**.
2. O Apps Script limita cada execução a 6 minutos. Perto de 4 minutos o teste pausa e devolve `"completo": false` com
   o próximo cenário. **Rode de novo** até vir `"completo": true`: ele continua de onde parou.
   **Conte com 7 a 10 execuções.** O plano inteiro faz umas 1.700 leituras e 1.200 gravações na planilha, e o Google aceita 60
   de cada por minuto (seção 1): são uns 29 minutos de cota. O teste anda no ritmo da cota (espera antes de cada pedido até ele
   caber no minuto), e não fica recusado no meio de uma gravação. Feche o app no navegador enquanto o teste roda: o uso do app
   gasta a mesma cota.
   Se o Google limitar o ritmo mesmo assim (o app aberto, outra execução), o teste espera e tenta de novo (20, 40 e 60 s) com a
   mesma chave; se não couber na execução, ele **pausa** com `"completo": false`, `"pausa": "COTA"` e a mensagem "Nada falhou nem
   foi pulado: aguarde um minuto e rode runAcceptanceTests de novo…". A cota nunca vira cenário FALHOU nem pula cenário: o
   cenário interrompido no meio roda de novo, do começo, numa base de teste nova (o primeiro passo dele, `base-nova`, diz isso).
   **Pausa entre cenários (opcional):** em **Propriedades do script**, `TEST_PAUSA_MS` com um número de milissegundos de 0 a
   60000 (por exemplo `5000`) espera esse tempo antes de cada cenário; valor fora disso é recusado antes de o plano começar.
3. O relatório fica em `ERP Pecuário/Testes/ERP Pecuário — relatório de aceitação <data e hora>.json`. **Envie esse
   arquivo.** No resumo: `cenarios.PASSOU` e `cenarios.FALHOU`; nos passos, `NAO_SE_APLICA` marca o que depende de
   evento das fases seguintes (com o motivo) e `PENDENTE_NA_CONTA_DO_DONO` marca a página de concorrência.
4. **Página de concorrência** (o único passo que precisa de você no navegador): abra a URL `/dev` do app (seção 7)
   acrescentando `?pagina=concorrencia` no fim, e clique em **Executar o teste**. Ela envia ao mesmo tempo 5 gravações com chaves
   diferentes e 2 com a mesma chave na base de teste e confere: 7 respostas boas, 1 marcada como duplicada e 6 eventos
   com números distintos. Mande uma captura da tela do resultado.
5. Cenário que FALHOU: o relatório traz o passo e o detalhe. Envie o arquivo; não use o sistema com dados reais até
   entender a falha.

**Base de demonstração (opcional).** Para ver o sistema com 304 animais e 3 anos de eventos (cerca de 580 lançamentos:
partos, compras, vendas, transferências, mortes, descartes, identificações, correções e estornos; pesagens a cada 120 dias,
vacinações e vermifugações pelos protocolos, três estações de monta com diagnóstico, desmama, castração e ocorrências; e, na
Fase 4, um ano financeiro com energia, diesel, salários, contabilidade, sal rateado, roçada, o arrendamento do pasto do vizinho
nos meses em que ele tem gado, os preços de referência, as baixas de todos os títulos nos dias 10 e 25 e o penúltimo mês
fechado) sem tocar a base real:
em **Configurações do projeto → Propriedades do script**, crie `TEST_PLAN` com o valor `DEMO`; rode `runAcceptanceTests`
de novo até `completo: true` (são várias execuções: cada uma grava o que cabe em uns 4 minutos e a seguinte continua do
lançamento em que parou); abra a URL do app com `?ambiente=DEMO` no fim (aparece a faixa "BASE DE TESTE"). Depois apague
a propriedade `TEST_PLAN` para voltar aos testes de aceitação. Se uma execução parar com `"ok": false`, o campo `falha`
diz o lançamento recusado: envie o relatório. No relatório final, `demonstracao.manejo` traz o ganho médio diário do
rebanho, as taxas de cada estação de monta e a cobertura dos protocolos, e `demonstracao.financeiro` traz a conciliação de
todo fim de mês, o resultado do ano, o patrimônio mensal e o fechamento, conferidos pelo próprio teste. Se você já tinha
uma base de demonstração de uma versão anterior, apague a propriedade `DEMO_SPREADSHEET_ID` antes (o plano mudou e a base
antiga não continua).

## 7. Abrir o aplicativo

- **URL de desenvolvimento (`/dev`)**: no editor, **Implantar → Testar implantações → App da Web** → copie a URL que
  termina em `/dev`. Ela sempre roda o código mais recente enviado, sem gastar versão. Use para conferir depois de cada
  envio.
- **URL publicada (`/exec`)**: a que o `npm run gas:push` mostrou (ou **Implantar → Gerenciar implantações**). É a do dia
  a dia e a que vai para a tela inicial do celular. Ela só muda de código quando você publica (envio sem
  `--no-deploy`), e o endereço continua o mesmo.

Use um **perfil de navegador só com a conta dona**, principalmente no celular: com várias contas Google logadas, o link
pode abrir com a conta errada e cair numa página de erro do Google.

Na primeira abertura, o app mostra **Início** com a nota "Para começar". Ao fazer a importação (seção 8), confira
também no celular os dois itens que só podem ser vistos lá: um formulário começado sobrevive a fechar e reabrir o
navegador (SP-06), e o CSV exportado do **Rebanho** abre no aparelho (SP-07). Em **Configurações → Sistema → Rodar o
diagnóstico**, a tela mostra também como este aparelho guarda rascunhos e navega.

Para usar o app no dia a dia (registrar nascimento, morte, compra e venda, pesar no curral, fazer a rotina do mês, ler o
painel e os relatórios, resolver os alertas, corrigir um registro), siga o [Guia do usuário](GUIA_DO_USUARIO.md). Ele
pode ser passado a quem lança os dados na fazenda.

## 8. Marco zero e importação do rebanho

O **marco zero** é a data da contagem do rebanho inicial: a "fotografia" a partir da qual o sistema conta o inventário.
Antes dela, a história do animal (nascimento, mãe, chegada) fica registrada como informação; depois dela, todo
movimento é evento.

1. **Configurações → Propriedades**: cadastre a fazenda.
2. **Pastos**: cadastre os pastos (área, se é próprio ou arrendado; o arrendado pede o arrendador).
3. **Configurações → Parâmetros**: preencha *Marco zero (data do rebanho inicial)* com o dia da contagem (não pode ser
   uma data que ainda não chegou) e *Propriedade principal*. Salve. Confira também *Fuso horário da fazenda*.
4. Escolha como o rebanho entra:
   - **Poucos animais**: **Rebanho → Cadastrar animal → "Como o animal entrou?" → Já estava no rebanho**, um por um.
   - **Planilha**: **Configurações → Importação → Nova importação**:
     1. *Arquivo*: baixe o modelo, preencha uma linha por animal (sexo e pasto são obrigatórios; o pasto pode vir de
        um valor padrão), salve em CSV e envie, ou cole as linhas. Até 20.000 linhas.
     2. *Colunas*: confira a ligação de cada coluna com o campo do sistema e diga a confiança das datas e da mãe e do
        pai quando a planilha não diz (confirmada, estimada ou desconhecida). A validação roda em blocos, com progresso.
     3. *Validação*: veja as linhas válidas, com erro e duplicadas, com o texto original ao lado do interpretado; baixe
        o CSV dos erros, corrija na sua planilha e envie de novo se quiser.
     4. *Confirmação*: confira totais, marco zero e propriedade. Havendo linhas reprovadas, só dá para importar
        marcando "importar só as N válidas e ignorar M" (fica registrado quem aprovou).
     5. *Importação*: os blocos gravam com progresso real. Antes de concluir, o sistema faz um backup. Se a conexão
        cair, a faixa "importação incompleta" oferece **Retomar** ou **Desfazer**; enquanto isso, os demais registros
        ficam bloqueados. O relatório final mostra o que entrou e o que ficou de fora.
5. Confira: **Início** (cabeças por pasto e categoria), **Rebanho** e, em **Configurações → Sistema**, **Verificar a
   integridade agora** (deve dar "Tudo certo").

6. **Histórico (opcional, desde a Fase 2).** Compras, vendas, transferências, nascimentos e mortes, inclusive de antes
   do marco zero, entram pelo mesmo assistente: em *Nova importação*, escolha o tipo, baixe o modelo dele e siga as
   mesmas 5 telas. Cada lançamento passa pelas mesmas regras do formulário; o que é de antes do marco zero fica como
   histórico (não muda o inventário, e o financeiro dele não entra no caixa). No relatório final, a **conferência com o
   marco zero** lista o que não bate com a fotografia (pasto diferente, animal vendido no histórico que está na
   fotografia, brinco sem animal), com o que fazer em cada caso. Ela não bloqueia nada. Só uma importação grava por vez.

Errou na importação? **Desfazer** cancela a importação inteira enquanto nenhum evento posterior depender dos animais.
Errou um animal? Corrija pela ficha (campos sensíveis pedem justificativa e viram ajuste) ou pelo evento (**Eventos →
detalhe → Corrigir** ou **Estornar**).

## 9. Backup e restauração

**Rotina automática.** Todo dia, por volta das 3 h no fuso da fazenda, o gatilho `trgManutencaoDiaria` faz o backup
(uma cópia da planilha-banco em `ERP Pecuário/Backups`), apaga as exportações com mais de 7 dias e limpa anexos
temporários. Ficam guardados os 30 backups diários mais recentes e um por mês dos últimos 12 meses (ajustável em
**Configurações → Parâmetros**). Aos domingos, por volta das 5 h, `trgIntegridadeSemanal` confere a integridade.

**Backups extras**, feitos sozinhos: antes de cada `setup` com banco existente e antes de concluir uma importação.
**Sob demanda**: **Configurações → Sistema → Fazer backup agora** (faça antes de qualquer mudança grande).

**Como acompanhar.** A tela **Configurações → Sistema** mostra o último backup, a última verificação semanal e as
rotinas instaladas. Se o backup atrasar mais que o parâmetro *Alertar backup atrasado há (dias)*, o Início mostra o
alerta. Uma vez por mês, abra a pasta `Backups` no Drive e confira que há arquivos recentes.

**Restaurar** (só pelo sistema):

1. **Configurações → Sistema → Backups** → **Restaurar** no backup desejado.
2. Leia a consequência: o que foi gravado depois daquele backup deixa de aparecer. Digite `RESTAURAR` e diga o motivo.
3. O sistema copia o backup pelo Drive, passa a usar a cópia como banco, conclui ou anula operações que estavam pela
   metade, refaz as situações dos animais e roda a verificação de integridade. A planilha anterior **não é apagada**:
   fica na pasta `ERP Pecuário` com o nome original.
4. Recarregue o app nos outros aparelhos.

Nunca restaure copiando o arquivo à mão (*Arquivo → Fazer uma cópia* no Sheets ou cópia no Drive) nem trocando
`SPREADSHEET_ID` nas propriedades: com a permissão `drive.file`, o sistema não alcança arquivo que ele mesmo não criou,
e backup, fotos e exportações deixariam de funcionar.

**Segunda linha de defesa: o histórico de versões do Sheets** (*Arquivo → Histórico de versões*), só se nenhum backup
servir. Depois de restaurar uma versão por ali, faça **Fazer backup agora** e restaure esse backup pelo sistema: é o
que refaz as situações, confere a integridade e avisa todos os aparelhos de que os dados mudaram.

**O que não está no backup** (e por que não faz falta): as propriedades do script (nada essencial vive lá) e as fotos e
documentos, que continuam na pasta `Anexos`, ligados pelo identificador.

## 10. O que nunca fazer na planilha-banco

Você pode abrir a planilha `ERP Pecuário — Banco de dados` para ler. As abas têm proteção "somente aviso": se o Sheets
perguntar se quer mesmo editar, a resposta é **Cancelar**.

| Pode | Não faça |
|---|---|
| Ler, procurar, copiar dados para **outra** planilha | Editar, apagar ou inserir linhas, em qualquer aba |
| Filtrar e ordenar por **Dados → Visualizações de filtro → Criar nova visualização de filtro** (não muda a ordem para o sistema) | Usar **Classificar página/intervalo** ou um filtro comum que reordene as linhas |
| Acrescentar uma coluna sua **ao final** de uma aba (o sistema preserva) | Renomear, apagar, reordenar ou ocultar colunas e abas; mudar a primeira linha (cabeçalhos) |
| | Corrigir peso, data, valor ou situação na célula: corrija pelo app (ficha, Corrigir, Estornar). Mudança na célula não fica na auditoria |
| | Mudar formato das células, fuso ou idioma da planilha (*Arquivo → Configurações*) |
| | Compartilhar a planilha com outras pessoas como editoras; mover para a lixeira, renomear para "testar" ou fazer cópias para usar no lugar |
| | Apagar ou mover as pastas `ERP Pecuário`, `Backups`, `Anexos`, `Testes`, ou os arquivos dentro delas |
| | Apagar ou editar as propriedades do script (`SPREADSHEET_ID`, `IO_PRIMITIVE`, `DATA_VERSION:…`, `PENDING_OP:…`) e os gatilhos (se sumir um gatilho, rode `setup`) |
| | Editar o código no editor do Apps Script (o próximo envio apaga tudo); rodar `clasp create`, `clone` ou `pull` |

Se algo assim acontecer, rode **Verificar a integridade agora**: ela aponta o que divergiu. Situação de animal alterada
na célula se conserta com **Reparar** (refaz pelos eventos); linha apagada ou coluna mexida se conserta restaurando um
backup.

## 11. Atualizar o sistema depois

`git pull` na pasta `Meus-experimentos/erp-pecuario` e `npm run gas:push` (ou `npm run gas:push -- --no-deploy` e teste
pela `/dev` antes de publicar). Depois de atualizar, rode `setup` uma vez: ele acrescenta colunas e valores iniciais
novos (nunca remove nem sobrescreve o que é seu) e faz backup antes. O app aberto mostra a faixa "Nova versão
disponível" com **Recarregar**. Quando o script avisar que passou de 150 versões, apague versões antigas em
**Implantar → Gerenciar implantações**.

### 11.1 Atualização para a Fase 2 (motor de eventos)

O que muda para você: o app passa a registrar **parto, compra, venda, transferência, morte, descarte, identificação
(brinco), marcação (para descarte, não localizado), mudança de categoria e baixa na contagem**, cada um com estorno e
correção; compra e venda já gravam o financeiro do próprio lançamento (parcelas a pagar e a receber, rateio entre os
animais ao centavo, custo de aquisição na ficha); pastos e rebanho podem ser vistos numa data passada; o histórico pode
ser importado. A planilha-banco não muda de forma: as 34 abas, as colunas e os valores iniciais já vieram completos na
Fase 1.

1. **Antes de tudo, um backup.** No app: **Configurações → Sistema → Fazer backup agora**. Anote a data e a hora.
2. **Envie o código de novo**, como na seção 2 (o envio substitui todos os arquivos). Pelo terminal:
   `git pull` na pasta `Meus-experimentos/erp-pecuario` e `npm run gas:push -- --no-deploy` (testa pela `/dev` antes de
   publicar). São agora **34 arquivos**: entrou o `HealthService` (regra de carência da venda). Na cópia manual, crie o
   `HealthService` como Script e substitua o conteúdo de todos os outros.
3. **Rode `setup` uma vez** (seção 4). Nesta atualização o esquema não mudou, então ele não deve criar aba, coluna nem
   valor inicial novo; ele faz backup, confere cabeçalhos e valores iniciais (acrescenta o que faltar, nunca sobrescreve
   o que é seu), reinstala os gatilhos se faltar algum e roda a verificação de integridade, agora com **26
   conferências**. No resultado, confira `banco_criado: false`, `abas` e `sementes` sem criação (ou só o que faltava),
   `gatilhos` com os dois gatilhos e `integridade` sem erros.
4. **Rode `runAcceptanceTests`** até `"completo": true` (seção 6). São 18 cenários das Fases 1 e 2, em várias execuções
   de até 6 minutos. Envie o relatório JSON. Faça também a página de concorrência (seção 6, passo 4).
5. **Confira no app** (pela `/dev`; o app aberto mostra "Nova versão disponível" → **Recarregar**):
   - **Registrar** mostra os tipos novos nos grupos Movimentação (comprar, vender, transferir, morte, descarte),
     Reprodução (nascimento), Manejo (identificação, marcação) e Correções.
   - **Configurações → Parceiros**: cadastre o fornecedor e o comprador antes da primeira compra e da primeira venda.
   - **Configurações → Sistema → Verificar a integridade agora**: "Tudo certo", e anote o tempo que a verificação levou
     (aparece na tela). Mande esse tempo: ele mostra se a verificação semanal cabe nos 6 minutos com a sua base.
   - **Valide as contas com um caso real** (o que só você pode fazer): lance uma compra e uma venda que você já tem no
     papel, com a nota fiscal e o romaneio na mão, e compare na revisão e no detalhe o valor de cada animal, o custo de
     aquisição na ficha, as parcelas, o frete e as deduções (Funrural, comissão) e o depósito esperado. Se algo não
     bater, não estorne ainda: mande o lançamento e a nota.
   - **Diga como você vende** (premissa PR-09): para frigorífico por arroba de carcaça, para reposição por cabeça ou
     por kg vivo, ou outra forma. Todas as formas já existem; a resposta só decide qual fica sugerida.
6. Publique (`npm run gas:push`, sem `--no-deploy`) quando a `/dev` estiver conferida.

**Base de demonstração da Fase 1?** Ela não continua com o plano novo: apague a propriedade `DEMO_SPREADSHEET_ID` antes
de gerar a nova (seção 6, "Base de demonstração"). São cerca de 380 lançamentos, em várias execuções de uns 4 minutos.

**Como voltar atrás.** O código e os dados voltam juntos; nunca só um deles.

- **Antes de gravar qualquer lançamento novo** (compra, venda, parto...): basta enviar de novo o código da Fase 1.
  `git log --oneline | grep "Fase 1" | head -1` mostra o último commit da Fase 1; `git checkout <esse commit>` e
  `npm run gas:push`, depois `git checkout -` para voltar ao ramo. Só para a URL `/exec`, também dá para reapontar a
  implantação para a versão anterior em **Implantar → Gerenciar implantações → editar (lápis) → Versão**; a `/dev` e
  as funções do editor continuam com o código enviado por último.
- **Depois de gravar lançamentos da Fase 2**, a versão da Fase 1 não sabe ler esses tipos. Ainda com o código da Fase 2,
  restaure pelo sistema o backup do passo 1 (seção 9: **Configurações → Sistema → Backups → Restaurar**, com o motivo) e só então
  envie o código da Fase 1. O que foi lançado depois do backup se perde e precisa ser lançado de novo quando você
  voltar à Fase 2; anote antes.

### 11.2 Atualização para a Fase 3 (manejo)

O que muda para você: o menu ganha **Pesagens**, **Sanidade** e **Reprodução**. O app passa a registrar **pesagem**
(individual, coletiva, por lote e no curral pelo celular), com ganho médio diário, curva de peso e projeção; **sanidade**
(produtos, estoque opcional por produto, protocolos, aplicações com o consumo e o custo, carência, agenda e alertas);
**reprodução** (estações de monta, exposição aos touros, cobertura, inseminação, diagnóstico de gestação — também no
tronco, pelo celular —, aborto e os indicadores da estação); **desmama, castração e ocorrências**; e a importação do
histórico de pesagens, sanidade, reprodução e ocorrências. A ficha do animal ganha as abas de peso, sanidade e reprodução,
com gráficos. O sistema registra o que você e o veterinário decidem: ele não sugere tratamento. A planilha-banco não muda
de forma: as 34 abas, as colunas, os parâmetros e as listas da Fase 3 já vieram na Fase 1.

1. **Antes de tudo, um backup.** **Configurações → Sistema → Fazer backup agora**. Anote a data e a hora.
2. **Envie o código de novo**, como na seção 2 (`git pull` e `npm run gas:push -- --no-deploy`). São agora **38
   arquivos**: entraram o `WeightService` (Script) e as telas `Weights`, `Health` e `Reproduction` (HTML). Na cópia
   manual, crie esses quatro com o nome exato e substitua o conteúdo de todos os outros.
3. **Rode `setup` uma vez** (seção 4). Ele não deve criar aba, coluna nem valor inicial. Confira `banco_criado: false`,
   `abas` e `sementes` sem criação, os dois gatilhos e `integridade` sem erros. A verificação agora confere também as
   pesagens, as aplicações, o estoque de insumos e os registros reprodutivos e, nos dados que você já tem, o peso copiado
   das pesagens da entrada, da compra, da venda e do parto: se aparecer erro em **Cópias** sem a opção de reparar, alguém
   mexeu num peso na planilha à mão; restaure o backup do passo 1 ou mande o relatório.
4. **Rode `runAcceptanceTests`** até `"completo": true` (seção 6). São 23 cenários das Fases 1 a 3 (os novos: pesagem,
   vacinação coletiva, sanidade, estoque de insumos e reprodução), em várias execuções. Envie o relatório JSON e faça a
   página de concorrência (seção 6, passo 4), se ainda não fez.
5. **Confira no app** (pela `/dev`; o app aberto mostra "Nova versão disponível" → **Recarregar**):
   - **As telas novas abrem.** Toque em **Pesagens**, **Sanidade**, **Reprodução** e em **Configurações → Importação**.
     Essas quatro telas não vêm com a página: o app as pede ao servidor na primeira vez que você abre cada uma (aparece
     um esqueleto cinza por um instante) e depois as guarda enquanto a página estiver aberta. **Isto ainda não foi visto
     no Google de verdade.** Se alguma ficar em branco, ou mostrar "Não foi possível abrir…" mesmo com sinal bom e depois
     de **Tentar de novo**, mande uma captura da tela: o resto do app continua funcionando, e a correção vem numa versão
     nova (não é preciso voltar atrás).
   - **Sanidade → Produtos e estoque** e **Sanidade → Protocolos**: cadastre, **com o veterinário**, as vacinas, os
     vermífugos e os medicamentos que você usa (unidade da dose, carência, se quer controlar o estoque daquele produto) e
     os protocolos (para quais animais, de quanto em quanto tempo ou em quais meses). Depois, **Sanidade → Agenda** mostra
     o que está atrasado e o que vence logo, com **Aplicar em N animais**.
   - **Reprodução → Estações de monta**: cadastre a estação, se você trabalha com estação (opcional).
   - A ficha de um animal com pesagens: a aba **Peso** mostra a curva; as abas **Sanidade** e **Reprodução**, o histórico.
   - **Configurações → Sistema → Verificar a integridade agora**: "Tudo certo", e anote o tempo que aparece na tela.
6. **Responda quatro perguntas** (premissas): **PR-06**, você vai pesar e vacinar no curral pelo celular, ou vai anotar e
   lançar no escritório? **PR-07**, a monta é natural, com ou sem estação? Usa inseminação? **PR-10**, de quais produtos
   você quer controlar o estoque (o padrão é nenhum)? **PR-11**, o custo do insumo entra quando ele é aplicado no animal
   (o padrão) ou quando é comprado? Todas já têm um padrão; as respostas ajustam o que fica sugerido.
7. **Teste o modo curral no curral** (roteiro abaixo) e conte como foi.
8. Publique (`npm run gas:push`, sem `--no-deploy`) quando a `/dev` estiver conferida.

**Roteiro do modo curral (pesagem).** Faça uma vez num dia de pesagem de verdade, com o celular que vai ficar no curral.

1. **Ainda com sinal** (no Wi-Fi da sede, por exemplo), abra o app no celular e toque em **Pesagens**, para a tela
   ficar carregada. Se a página recarregar sem sinal nenhum, o app não abre (isso vale para o app inteiro); as pesagens
   já digitadas continuam guardadas no celular.
2. **Pesar no curral** → escolha a data, **como foi pesado** (balança, fita ou estimativa), o **pasto do lote**
   (opcional: com ele aparece o contador "37 de 80 · faltam 43") e se os animais estão em jejum → **Começar a pesar**.
3. Para cada animal: **brinco** (teclado numérico) → **Enter** → **peso** → **Enter**. Confira a linha que aparece
   (categoria, pasto, último peso). Brinco que não existe fica pendente, com **Corrigir** ou **Tirar**; animal já pesado
   nesta pesagem pergunta se o peso novo substitui o anterior. **Desfazer o último** apaga a última linha que ainda não
   saiu.
4. A cada **20 animais** o app manda um bloco sozinho. Sem sinal, aparece "Sem sinal: as pesagens ficaram guardadas
   neste aparelho." Continue pesando; quando o sinal voltar, toque em **Enviar**.
5. **Peso fora do esperado** (diferença grande em relação à última pesagem): a linha volta marcada pelo sistema. Confira
   a balança e o número: **Está certo** grava assim; se foi erro de digitação, corrija o peso. Uma linha recusada fica
   com o motivo, para corrigir ou tirar; as outras seguem.
6. No fim, **Enviar** e **Terminar a pesagem**. Se algo não foi gravado, o app pergunta antes de descartar.
7. **Se o celular fechar o app ou recarregar a página**: abra o app de novo. O **Início** mostra "Pesagem no curral de
   dd/mm não concluída" → **Continuar**. O app confere com o servidor o que já foi gravado antes de mandar de novo: nada
   é gravado duas vezes.
8. De volta ao escritório: **Pesagens** mostra o ganho médio diário por pasto e por categoria (com menos de 28 dias entre
   duas pesagens, o ganho médio diário fica em branco, com o motivo: não é erro).

O **diagnóstico de gestação no tronco** segue o mesmo jeito: **Reprodução → Diagnóstico no tronco** → data, método,
estação e quem diagnosticou → **Começar**; para cada vaca, brinco → Enter → resultado → Enter, com **p** para prenhe
(**p90** = 90 dias de gestação), **v** para vazia e **d** para duvidosa.

**O que contar depois** (é a evidência que fecha a Fase 3): quantos animais, quanto tempo levou, se o sinal caiu e
quantas vezes, se o rascunho voltou certo, e o que atrapalhou (tamanho da letra, teclado, botões, luz do sol na tela).

**Base de demonstração da Fase 2?** Ela não continua com o plano novo: apague a propriedade `DEMO_SPREADSHEET_ID` antes
de gerar a nova (seção 6, "Base de demonstração"). São cerca de 410 lançamentos, em várias execuções de uns 4 minutos.

**Como voltar atrás.** O código e os dados voltam juntos; nunca só um deles.

- **Antes de gravar qualquer lançamento ou cadastro da Fase 3** (pesagem, aplicação, entrada de estoque, produto,
  protocolo, estação, registro reprodutivo, desmama, castração, ocorrência, importação de manejo): basta enviar de novo
  o código da Fase 2. `git log --oneline | grep "Fase 2" | head -1` mostra o último commit da Fase 2; `git checkout
  <esse commit>` e `npm run gas:push`, depois `git checkout -` para voltar ao ramo.
- **Depois de gravar lançamentos ou cadastros da Fase 3**, a versão da Fase 2 não sabe ler esses tipos. Ainda com o
  código da Fase 3, restaure pelo sistema o backup do passo 1 (seção 9: **Configurações → Sistema → Backups →
  Restaurar**, com o motivo) e só então envie o código da Fase 2. O que foi lançado depois do backup se perde e precisa
  ser lançado de novo quando você voltar à Fase 3; anote antes.
- **Se só as telas novas não abrirem** (passo 5), não volte atrás: mande a captura; o resto do app funciona.

### 11.3 Atualização para a Fase 4 (financeiro)

O que muda para você: o menu ganha **Financeiro**, com as abas **Lançamentos**, **A pagar e a receber**, **Fluxo de caixa**,
**Resultado**, **Custos**, **Patrimônio**, **Alertas** e **Fechamento**. O app passa a registrar **lançamentos avulsos** (energia,
diesel, salários, contabilidade, arrendamento de pasto, aportes e retiradas), a **dar baixa** nos títulos (inteira, em parte ou em
lote, com juros, multa e desconto; desfazer; dividir uma parcela), a **ratear** os custos entre os animais (por cabeça, peso vivo,
dias de permanência ou valor digitado; o arrendamento pelos dias que cada animal passou no pasto arrendado) e a **fechar o mês**.
Ele mostra o fluxo de caixa realizado e previsto, o resultado do mês e do ano com a conciliação, o custo e o resultado de cada
animal e de cada pasto e o patrimônio do rebanho com a cobertura. O **Histórico de eventos** e as **Configurações** passam a ser
carregados quando você os abre (como as telas da Fase 3). A planilha-banco não muda de forma: as 34 abas, as colunas e os
parâmetros do financeiro já vieram na Fase 1.

1. **Antes de tudo, um backup.** **Configurações → Sistema → Fazer backup agora**. Anote a data e a hora.
2. **Envie o código de novo**, como na seção 2 (`git pull` e `npm run gas:push -- --no-deploy`). São agora **47 arquivos**:
   entraram `Caixa`, `Conciliacao`, `Custos`, `Fechamento`, `Patrimonio` e `Rateio` (Script) e a tela `Financial` (HTML); se você
   ainda está com a Fase 2, entram também `WeightService`, `Identificacao` e `Correcao` (Script) e `Weights`, `Health` e
   `Reproduction` (HTML). Na cópia manual, crie os que faltam com o nome exato e substitua o conteúdo de todos os outros.
3. **Rode `setup` uma vez** (seção 4). Ele não deve criar aba, coluna nem valor inicial. Confira `banco_criado: false`, `abas` e
   `sementes` sem criação, os dois gatilhos e `integridade` sem erros. A verificação agora confere também o dinheiro que já está
   gravado (as parcelas, as baixas, o rateio de cada compra e venda refeito ao centavo pelas bases gravadas, a data de cada
   lançamento contra a do evento): se aparecer erro sem a opção de reparar, alguém mexeu num valor na planilha à mão; restaure o
   backup do passo 1 ou mande o relatório.
4. **Rode `runAcceptanceTests`** até `"completo": true` (seção 6). São 27 cenários das Fases 1 a 4 (os novos: a baixa que não se
   perde na correção, a conciliação do caixa com o resultado, a baixa com o mês fechado e o patrimônio). Envie o relatório JSON e
   faça a página de concorrência (seção 6, passo 4), se ainda não fez.
5. **Confira no app** (pela `/dev`; o app aberto mostra "Nova versão disponível" → **Recarregar**):
   - **As telas abrem.** Toque em **Financeiro**, em **Eventos** (o histórico) e em **Configurações**. Elas não vêm com a página:
     o app as pede ao servidor na primeira vez (aparece um esqueleto cinza por um instante). **Isto ainda não foi visto no Google
     de verdade**, e agora vale também para o histórico e as configurações, que você usa todo dia. Se alguma ficar em branco, ou
     mostrar "Não foi possível abrir…" mesmo com sinal bom e depois de **Tentar de novo**, mande uma captura da tela: o registro
     de eventos (o botão do topo) continua funcionando, e a correção vem numa versão nova.
   - **Configurações → Parâmetros**: informe o **Saldo inicial do caixa** e a **Data do saldo inicial do caixa** (o saldo da
     conta da fazenda num dia que você tem no extrato). Sem ele, o fluxo de caixa mostra o movimento, mas não o saldo.
   - **Configurações → Plano de contas**: confira as contas (as 29 que vêm prontas costumam bastar). Dá para criar, renomear e
     desativar; o código de uma conta não muda, e depois do primeiro lançamento a classificação dela trava.
   - **Financeiro → Patrimônio → Tabela de preços**: **defina os preços de referência** (o que só você pode fazer): o preço geral
     por kg vivo ou por arroba e, se quiser, o de cada categoria (bezerro, vaca, boi), com a data de início. Se o rebanho inicial
     entrou sem valor de abertura, **Aplicar o preço do marco zero** dá a ele o valor pela tabela daquele dia (a tela mostra antes
     o que vai mudar, e dá para desfazer).
   - **Pastos**: no pasto arrendado, confira que a posse está "Arrendado (alugado)" e que o arrendador está informado; o lançamento do
     arrendamento só é aceito nesse pasto.
   - **Configurações → Sistema → Verificar a integridade agora**: "Tudo certo", e anote o tempo que aparece na tela.
6. **Confira as três visões com um mês real** (o roteiro abaixo) e conte o que bateu e o que não bateu. É a evidência que fecha a
   Fase 4.
7. Publique (`npm run gas:push`, sem `--no-deploy`) quando a `/dev` estiver conferida.

**Roteiro do fechamento do mês.** Faça no começo de cada mês, para o mês que acabou. Da primeira vez, escolha um mês já encerrado
que você tenha no papel (extrato do banco, notas e recibos) e use-o para conferir as três visões.

1. **Lance o que falta.** Em **Financeiro → Lançamentos → Novo lançamento**, lance as despesas e receitas do mês que não vieram de
   um evento de animal (energia, diesel, salários, contabilidade, manutenção de pasto, o arrendamento do pasto do vizinho, a venda
   de esterco, um aporte). Use a **data de competência** do mês a que a despesa pertence, e **Já pago em** quando ela já foi paga.
   Compras, vendas, mortes com custo e aplicações já trouxeram os seus lançamentos.
2. **Rateie os custos compartilhados.** No detalhe de um lançamento (sal, arrendamento, roçada), **Ratear entre os animais**: o
   arrendamento vai sozinho pelos dias de permanência no pasto arrendado; o sal, por cabeça no pasto. A tela mostra o valor de
   cada animal antes de gravar. Se você lançar depois um fato do mesmo período (uma pesagem, uma transferência), o rateio aparece
   como **desatualizado** nos alertas: confira e, se for o caso, **Ratear de novo** (com a justificativa). O sistema nunca refaz
   um rateio sozinho.
3. **Dê as baixas pelo extrato.** Em **Financeiro → A pagar e a receber**, filtre o mês e, para cada linha do extrato, **Dar
   baixa** no título com a data do pagamento e o valor pago (com juros ou desconto, se houve). **Conferir o valor pago** mostra a
   conta do servidor antes de gravar. Vários títulos pagos no mesmo dia: marque-os e dê baixa em lote. Pagou só uma parte: baixa
   em parte (a parcela se divide). No recebimento de uma venda em que o comprador descontou taxas, a baixa já tira o que ele
   descontou e mostra o **depósito esperado**. Errou uma baixa: **Desfazer a baixa** e dê de novo.
4. **Confira o caixa.** **Financeiro → Fluxo de caixa**, por mês: o realizado do mês tem de ser o que entrou menos o que saiu no
   extrato, e o saldo do fim do mês tem de ser o do extrato. Se não bater, procure o pagamento que falta ou a baixa com a data
   errada.
5. **Confira o resultado e a conciliação.** **Financeiro → Resultado**, o mês: as receitas e os custos por conta, o caixa ao lado e
   o que explica a diferença entre os dois (compras de animais e de insumos, a receber, a pagar, a despesa paga antes). O cartão
   **Conciliação** tem de dizer "Fecha ao centavo" ("caixa, resultado e estoques batem"). Se disser "Não fecha", não feche o mês:
   mande a captura e o relatório da verificação de integridade.
6. **Veja os alertas.** **Financeiro → Alertas**: títulos vencidos e a vencer, saldo projetado negativo, rateio desatualizado e
   lançamento sem conta. Resolva o que for do mês antes de fechar.
7. **Feche o mês.** **Financeiro → Fechamento** → o mês → **Fechar o mês**, com a justificativa (por exemplo, "conferido com o
   extrato de outubro"). Fechar um mês fecha também os anteriores; o mês em andamento não fecha. Depois de fechado, **qualquer
   lançamento que mude um número do mês** (uma baixa, um lançamento, um rateio, uma morte ou pesagem com data no mês, a mudança
   do saldo inicial ou de um preço) pede uma confirmação com justificativa, que fica na auditoria. Se precisar mexer de verdade,
   **Reabrir o mês** (também com justificativa), corrija e feche de novo.

**O que contar depois** (é a evidência que fecha a Fase 4): o mês escolhido, o caixa do mês e o saldo do fim do mês comparados com
o extrato, o resultado do mês comparado com o que você esperava, se a conciliação fechou, os preços de referência que você
definiu e a cobertura que apareceu no Patrimônio ("N de M valoradas"), e o que atrapalhou.

**Base de demonstração da Fase 3?** Ela não continua com o plano novo: apague a propriedade `DEMO_SPREADSHEET_ID` antes de gerar a
nova (seção 6, "Base de demonstração"). São cerca de 580 lançamentos, em várias execuções de uns 4 minutos.

**Como voltar atrás.** O código e os dados voltam juntos; nunca só um deles.

- **Antes de gravar qualquer lançamento ou cadastro da Fase 4** (lançamento avulso, baixa, divisão, rateio, preço, valor de
  abertura pela tabela, conta nova, fechamento): basta enviar de novo o código da Fase 3. `git log --oneline | grep "Fase 3" |
  head -1` mostra o último commit da Fase 3; `git checkout <esse commit>` e `npm run gas:push`, depois `git checkout -` para voltar
  ao ramo.
- **Depois de gravar lançamentos ou cadastros da Fase 4**, a versão da Fase 3 não sabe ler esses tipos. Ainda com o código da Fase
  4, restaure pelo sistema o backup do passo 1 (seção 9: **Configurações → Sistema → Backups → Restaurar**, com o motivo) e só
  então envie o código da Fase 3. O que foi lançado depois do backup se perde e precisa ser lançado de novo quando você voltar à
  Fase 4; anote antes.
- **Se só as telas sob demanda não abrirem** (passo 5), não volte atrás: mande a captura.

## 12. Quando algo der errado

### 12.1 Mensagens do `setup`

| Mensagem (início) | O que fazer |
|---|---|
| "O Google limitou o ritmo de acesso à planilha" | A cota de 60 leituras por minuto acabou (seção 1; o app aberto ao mesmo tempo gasta a mesma cota). Espere um minuto e rode de novo: o `setup` continua de onde parou e nunca escolhe outra forma de gravação por causa da cota |
| "Acesso negado" / outra conta | Rode com a conta dona (a que rodou o primeiro `setup`) |
| "O sistema está ocupado gravando outra operação" | Outra execução estava gravando; espere um minuto e rode de novo |
| "O Google Drive recusou uma operação de que o sistema precisa" | Seção 5.2 |
| "A planilha-banco registrada (...) não foi encontrada" | Tire a planilha da lixeira do Drive, ou restaure um backup pelo sistema. Para começar do zero (só se não há dado real), apague a propriedade `SPREADSHEET_ID` e rode `setup` |
| "Nenhuma forma de gravação preservou os tipos" | Não use o sistema; envie o conteúdo da propriedade `IO_PRIMITIVE_RELATORIO` e o relatório do `runDiagnostics` |
| "Não foi possível copiar a planilha para a pasta de backups" | A planilha foi copiada ou criada fora do sistema: restaure um backup pelo sistema; se continuar, seção 5.2 |
| Serviço `Sheets` ou `Drive` não definido | Passo 2.1.7 (adicionar os serviços) e rode de novo |

### 12.2 O app abre com "acesso negado"

- Abriu com outra conta: use um perfil do navegador só com a conta dona.
- A mensagem fala em `ALLOW_EMPTY_ACTIVE_USER` (o Google não informou o e-mail; o SP-04 sai `ALERTA`): em
  **Configurações do projeto → Propriedades do script**, crie `ALLOW_EMPTY_ACTIVE_USER` com o valor `true`. Isso não
  abre o app para mais ninguém: com "Somente eu", o próprio Google barra outras contas antes de o código rodar.

### 12.3 "Este app está bloqueado", sem a opção Avançado

Tente autorizar numa janela anônima com só a conta dona logada. Se continuar, avise: a saída é vincular o script a um
projeto do Google Cloud com tela de consentimento própria, uma troca que não tem volta.

### 12.4 Erro dentro do app

Toda falha inesperada fica na aba `ERROS_LOG` da planilha-banco e no registro de execuções do Apps Script
(**Execuções**, à esquerda). A tela mostra a mensagem e um detalhe técnico expansível: copie esse detalhe ao relatar.

"O Google limitou o ritmo de acesso à planilha; aguarde alguns segundos e tente de novo" não é defeito: é a cota da seção 1
(por exemplo, duas pessoas lançando ao mesmo tempo, ou o app aberto enquanto um teste roda). A tela tenta de novo sozinha três
vezes; se ainda assim aparecer o botão, espere um minuto e envie de novo — o mesmo formulário não duplica o lançamento. Não
vai para `ERROS_LOG` (só para o registro de execuções, como aviso).
