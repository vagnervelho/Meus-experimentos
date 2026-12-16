# ERP Pecuário

Sistema de gestão de rebanho de corte que roda na conta Google do próprio pecuarista: Google Apps Script (runtime V8)
no servidor, uma planilha do Google Sheets como banco de dados e uma interface web (HtmlService) que funciona no
computador e no celular. Cada animal tem ficha, linha do tempo, genealogia e fotos; tudo o que muda o rebanho é um
evento registrado, auditado e reversível por estorno ou correção.

O desenho técnico (Fase 0) está em [`docs/fase-0/`](docs/fase-0/README.md); o resumo canônico é
[`docs/fase-0/00-desenho-base.md`](docs/fase-0/00-desenho-base.md).

## Estado atual (16/12/2026)

**Fases 1 (Fundação), 2 (Motor de eventos), 3 (Manejo), 4 (Financeiro) e 5 (Inteligência gerencial): código entregue neste
repositório, testado em Node e no navegador do ambiente de desenvolvimento.** A conta Google do dono roda, numa base de teste, a
versão da Fase 4 depois da convergência da revisão (`docs/implantacao/VERSAO.txt`); a Fase 5 ainda não foi implantada. A revisão
independente da Fase 5 convergiu: quatro rodadas, 42 achados confirmados, todos corrigidos, e a última sem achado alto. As fases
só fecham depois das execuções na conta do dono: `runDiagnostics` e `runAcceptanceTests` em todas; na Fase 2, validar as contas de
compra e venda com um caso real e confirmar a forma de venda (PR-09); na Fase 3, abrir as telas novas no app real, testar o modo
curral no celular, no curral, cadastrar produtos e protocolos com o veterinário e confirmar PR-06, PR-07, PR-10 e PR-11; na Fase 4,
conferir as três visões do dinheiro (caixa, resultado e custo por animal) com um mês real, definir os preços de referência, informar
o saldo inicial do caixa e fechar o primeiro mês; na Fase 5, o CT-16 (XLSX e PDF no Drive real), a medição com `runPerformanceCheck`
e o painel e os relatórios no celular e no computador. Detalhes em [`docs/RELATORIO_FASE1.md`](docs/RELATORIO_FASE1.md),
[`docs/RELATORIO_FASE2.md`](docs/RELATORIO_FASE2.md), [`docs/RELATORIO_FASE3.md`](docs/RELATORIO_FASE3.md),
[`docs/RELATORIO_FASE4.md`](docs/RELATORIO_FASE4.md) e [`docs/RELATORIO_FASE5.md`](docs/RELATORIO_FASE5.md).

O que a Fase 1 faz:

- `setup()` idempotente: cria a planilha-banco com as 34 abas, sementes, gatilhos e proteção de aviso, e escolhe
  sozinho a forma de gravação que preserva os tipos dos dados nesta conta.
- Gravação em três fases com registro de operações: nada fica pela metade, reenvio não duplica, queda no meio é
  recuperada sozinha.
- Entrada do rebanho: cadastro pelo formulário (rebanho inicial e outras entradas) ou importação de planilha de
  animais com validação, duplicidades, aprovação parcial, desfazer e relatório.
- Correções: ajuste de cadastro, de identificação e de localização; estorno e correção das entradas.
- Rebanho (lista com filtros, exportação CSV), ficha do animal, árvore genealógica, fotos e documentos.
- Propriedades, pastos próprios e arrendados com painel, categorias, listas e parâmetros.
- Visão geral com números reais; backup diário e sob demanda, restauração pelo sistema, verificação de integridade.
- Testes de aceitação e base de demonstração que rodam na conta do dono, sem tocar a base real.

O que a Fase 2 acrescenta (o inventário só se movimenta por eventos e pode ser refeito em qualquer data desde o marco
zero):

- Parto (simples, gêmeos, natimorto, peso ao nascer, histórico da vaca), transferência entre pastos, morte e descarte,
  identificação (pôr, trocar e tirar brinco), marcação (para descarte, não localizado), mudança de categoria e baixa na
  contagem; cada um com estorno e correção, inclusive retroativos e com lançamento posterior que dependa deles.
- Compra e venda completas, com o financeiro do próprio lançamento: por cabeça, kg vivo, arroba de peso vivo ou de
  carcaça e lote; frete, comissão, Funrural e outras deduções (inclusive a descontada pelo comprador); parcelas a pagar
  e a receber; rateio entre os animais ao centavo; custo de aquisição e resultado na ficha; aviso de carência na venda.
- Rebanho e pastos numa data passada (quem estava, desde quando, UA, UA/ha e ocupação); Visão geral com o movimento do
  período; documentos e fotos em qualquer lançamento (nota fiscal, GTA, boleto).
- Importação do histórico (compras, vendas, transferências, nascimentos e mortes, também de antes do marco zero) com a
  conferência contra o marco zero; na Fase 3, também das pesagens, da sanidade, da reprodução e das ocorrências (o animal
  achado pelo brinco que ele usava na data); verificação de integridade com 26 conferências.

O que a Fase 3 acrescenta (o manejo registrado no curral, com indicadores zootécnicos; o sistema registra o que o
veterinário e o dono decidem, sem prescrever tratamento):

- Pesagem individual, coletiva e por lote, e o **modo curral** no celular (brinco, Enter, peso, Enter; o que foi
  digitado fica guardado no aparelho e sai em blocos que não se repetem quando o sinal cai); ganho médio diário, curva
  de peso, projeção sempre marcada como estimativa e a tela de desempenho por pasto, categoria e lote.
- Sanidade: produtos (insumos) com estoque opcional por produto, protocolos, vacinação, vermifugação, medicação,
  tratamento, exame e doença, com a dose por cabeça ou por peso, o consumo e o custo no momento da aplicação, a carência
  conferida na venda, a agenda (atrasados e próximos) e os alertas.
- Reprodução: estações de monta, exposição aos touros, cobertura, inseminação, diagnóstico de gestação (também no tronco,
  pelo celular) e aborto; a situação de cada fêmea, a previsão de parto e os indicadores da estação (prenhez, parição,
  natalidade, desmama, perdas), sem número quando falta base; desmama, castração e ocorrências.
- Importação do histórico de pesagens, sanidade, reprodução e ocorrências; gráficos em SVG próprio, cada um com a tabela
  equivalente.
- As telas novas e a importação são carregadas quando o menu as abre, para a página inicial continuar leve no celular.

O que a Fase 4 acrescenta (o dinheiro da fazenda em três visões que fecham entre si ao centavo: o caixa, o resultado e o
custo por animal; e, ao lado, o valor estimado do rebanho):

- Lançamentos avulsos (energia, diesel, salários, contabilidade, arrendamento de pasto, aportes e retiradas) com parcelas, e o
  plano de contas editável.
- Contas a pagar e a receber: baixa inteira, em parte ou em lote, com juros, multa e desconto; desfazer a baixa; dividir uma
  parcela; o encontro de contas da venda (o que o comprador desconta sai do depósito); o fluxo de caixa realizado e previsto,
  com o saldo a partir do saldo inicial informado.
- Rateio dos custos compartilhados entre os animais por cabeça, peso vivo, dias de permanência ou valor digitado, com re-rateio
  e o aviso de rateio desatualizado; o arrendamento de pasto rateado pelos dias que cada animal passou no pasto arrendado.
- Custo por animal e por pasto, resultado de cada animal que saiu (por passagem pela fazenda) e o resultado gerencial do mês e do
  ano por competência, com o caixa ao lado e a conciliação linha a linha.
- Preços de referência com vigência e o patrimônio do rebanho em qualquer data, com a cobertura ("quantos valorados, quantos com
  peso estimado, quantos sem referência"), o custo e o negociado ao lado, nunca somados; o valor de abertura do rebanho inicial
  pelo preço do marco zero, reversível.
- O fechamento do mês (com justificativa, reversível pela reabertura): depois de fechado, qualquer lançamento que mude um número
  do mês pede confirmação com justificativa; alertas de títulos vencidos e a vencer, saldo projetado negativo, rateio desatualizado
  e lançamento sem conta.
- O histórico de eventos, as configurações e o Financeiro são carregados quando o menu os abre, para a página inicial continuar
  leve no celular.

O que a Fase 5 acrescenta (decisão apoiada em painel, relatórios e alertas; todo número vem do servidor, e sem dado o app mostra o
motivo, nunca um zero inventado):

- O painel do Início com os 16 indicadores, os 9 gráficos (cada um com a tabela) e os 6 filtros (período, propriedade, pasto, sexo
  e categoria), com a etiqueta de cada número que o filtro não divide.
- Os 17 relatórios (inventário, pastos, movimentações, histórico individual, nascimentos, compras, vendas, pesagens, desempenho por
  categoria e por pasto, sanitário, reprodução, mortalidade, custos por animal e por pasto, fluxo financeiro e patrimônio), com
  filtros, totais e subtotais, numa data passada ou num período.
- A exportação em CSV, planilha (XLSX) e PDF, com o que a tela mostrou; os arquivos ficam na pasta Exportações do Drive.
- Os alertas consolidados por grupo, com a ciência; o alerta de volumetria das abas na verificação de integridade.
- O custo e a receita de cada fato ficam na propriedade do pasto dos animais no dia; a mudança desse lugar pede confirmação.
- O guia do usuário ([`docs/GUIA_DO_USUARIO.md`](docs/GUIA_DO_USUARIO.md)) e a medição de desempenho na conta real
  (`runPerformanceCheck`).

As cinco fases do plano ([`docs/fase-0/10-plano-de-implementacao.md`](docs/fase-0/10-plano-de-implementacao.md)) estão no código. O
menu mostra tudo o que foi entregue.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/` | O que vai para o Apps Script: 40 arquivos `.js` (viram `.gs`), 15 `.html` e o manifesto `appsscript.json` |
| `tests/` | Testes em Node (`*.test.js`), harness `vm` com fakes fiéis das APIs do Google (`harness.js`, `fakes/`) e testes de interface com Playwright (`ui/`) |
| `scripts/` | `push-gas.js` (envio com clasp), `gen-schema.js` (gera `src/Schema.js` dos dicionários de dados), `ui-check.js`, `medir-trava.js` (tempo dos comandos da base de demonstração no Node), `medir-desempenho.js` e `medir-painel.js` (tempo das consultas numa base sintética de 5 anos, no Node) |
| `docs/` | Desenho (`fase-0/`), contratos entre módulos (`CONTRATOS.md`), guias de implantação e do usuário, relatórios das Fases 1 a 5, registro de alterações |

## Como rodar os testes

Requisitos: Node 22 ou mais novo. Não há dependência de execução; `npm install` só traz os tipos do Apps Script
(usados para conferir assinaturas).

```bash
cd erp-pecuario
npm install            # uma vez
npm test               # nível 1: node --test tests/*.test.js (lógica, persistência sob queda, setup, importação, API, interface sem navegador)
npm run ui:check       # páginas sem recurso externo, página inicial em até 450 KB e cada tela sob demanda em até 150 KB + nível 3 (Playwright, Chromium)
npm run gen:schema -- --check   # confere se src/Schema.js está em dia com os dicionários
```

`npm run ui:check` precisa do Playwright com o Chromium instalados no ambiente (não são dependências declaradas do
projeto; aqui foi usado o Playwright 1.63.0). Sem eles, `npm run ui:check -- --so-estatica` faz só a parte estática.

Última execução (16/12/2026, Node 22.23.5): `npm test` com @@NPM_TOTAL@@ testes, @@NPM_PASS@@ aprovados, @@NPM_FAIL@@ falhas
(@@NPM_DUR@@ neste ambiente); `npm run ui:check` com @@UI_TOTAL@@ testes de navegador, @@UI_PASS@@ aprovados, @@UI_FAIL@@ falhas
(@@UI_DUR@@), a página inicial com 395 KB de 450 KB e as telas sob demanda com Financial 89 KB, Reproduction 67 KB, Weights
64 KB, Import 48 KB, Settings 41 KB, Events 31 KB, Health 24 KB e Reports 21 KB, de 150 KB cada. Contagem por arquivo em
[`docs/RELATORIO_FASE5.md`](docs/RELATORIO_FASE5.md).

## Como implantar (resumo)

O passo a passo completo, para quem não é especialista em Apps Script, está em
[`docs/GUIA_DE_IMPLANTACAO.md`](docs/GUIA_DE_IMPLANTACAO.md). Em resumo:

1. Criar um projeto vazio em script.google.com e ativar a Google Apps Script API nas configurações do usuário.
2. Enviar o código: `npm run gas:push -- <ID do script>` (clasp em versão fixa, pelo Cloud Shell ou por um terminal
   com Node 22+), ou copiar os 56 arquivos à mão.
3. No editor: executar `setup`, autorizar, depois `runDiagnostics` e `runAcceptanceTests`, e guardar os relatórios.
4. Abrir o app pela URL de desenvolvimento (`/dev`) ou pela publicada (`/exec`), cadastrar propriedade e pastos,
   informar a data do marco zero e importar o rebanho.

Depois de implantado, o uso do dia a dia (registros, curral, rotina do mês, painel, relatórios, alertas, correções,
importação, backup e as mensagens da tela) está em [`docs/GUIA_DO_USUARIO.md`](docs/GUIA_DO_USUARIO.md).

Regras que valem sempre: o Web App executa como o dono e só o dono acessa; não se edita código no editor do
navegador (o envio substitui tudo); a planilha-banco não é editada à mão (o guia lista o que nunca fazer).

## Documentos

- [`docs/GUIA_DO_USUARIO.md`](docs/GUIA_DO_USUARIO.md) — para quem usa o app: o passo a passo de cada tarefa (nascimento, morte, transferência, compra, venda, curral, vacinação, reprodução, rotina do mês, painel, relatórios e exportação, alertas, correção e estorno, importação, backup), o que quer dizer cada sinal da tela e o que fazer com cada mensagem de erro.
- [`docs/GUIA_DE_IMPLANTACAO.md`](docs/GUIA_DE_IMPLANTACAO.md) — implantação, atualização para as fases seguintes (com o roteiro do modo curral e o do fechamento do mês), diagnóstico, aceitação, rotina de backup e restauração.
- [`docs/RELATORIO_FASE1.md`](docs/RELATORIO_FASE1.md), [`docs/RELATORIO_FASE2.md`](docs/RELATORIO_FASE2.md), [`docs/RELATORIO_FASE3.md`](docs/RELATORIO_FASE3.md), [`docs/RELATORIO_FASE4.md`](docs/RELATORIO_FASE4.md) e [`docs/RELATORIO_FASE5.md`](docs/RELATORIO_FASE5.md) — o que foi entregue, resultados dos testes, pendências, decisões, limitações e (nas Fases 2 a 5) a revisão adversarial e o teste aleatório.
- [`docs/CONTRATOS.md`](docs/CONTRATOS.md) — interfaces de cada módulo de `src/`.
- [`docs/CHANGELOG.md`](docs/CHANGELOG.md) — registro de alterações.
- [`docs/ESPECIFICACAO_MESTRE.md`](docs/ESPECIFICACAO_MESTRE.md) — a especificação original.
