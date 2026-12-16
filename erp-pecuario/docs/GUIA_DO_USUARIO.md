# Guia do usuário — ERP Pecuário

Este guia é para quem usa o app no dia a dia: o pecuarista, no curral, no escritório ou no celular. Ele está organizado
pelo que você quer fazer, não pelas telas. Os nomes de menus, botões, campos e mensagens estão em **negrito**, escritos
como aparecem no app.

> A instalação do sistema, a conta dona, os backups automáticos e a atualização para versões novas estão no
> [Guia de implantação](GUIA_DE_IMPLANTACAO.md). Este guia começa com o app já instalado.

Nos exemplos, a fazenda tem o *Pasto do Açude* e o *Pasto da Sede*, a vaca *0457*, o garrote *12* e uma bezerra ainda
sem brinco.

Sumário:

1. [Primeiros passos](#1-primeiros-passos)
2. [Como todo registro funciona](#2-como-todo-registro-funciona)
3. [Rotina do dia: nascimento, morte, transferência, compra e venda](#3-rotina-do-dia)
4. [No curral: pesagem, vacinação e tratamentos, reprodução](#4-no-curral)
5. [Rotina do mês: lançamentos, baixas, rateio, conciliação e fechamento](#5-rotina-do-mês)
6. [O painel do Início e os filtros](#6-o-painel-do-início-e-os-filtros)
7. [Relatórios e exportação (CSV, XLSX e PDF)](#7-relatórios-e-exportação)
8. [Alertas: o que fazer com cada um](#8-alertas-o-que-fazer-com-cada-um)
9. [Corrigir e estornar sem medo](#9-corrigir-e-estornar-sem-medo)
10. [Importação de planilha](#10-importação-de-planilha)
11. [Backup e restauração](#11-backup-e-restauração)
12. [O que quer dizer "—", "parcial", "estimativa", "não atribuído", "não avaliado" e "em dd/mm"](#12-o-que-quer-dizer)
13. [Mensagens de erro e o que fazer](#13-mensagens-de-erro-e-o-que-fazer)
14. [Celular ou computador?](#14-celular-ou-computador)

---

## 1. Primeiros passos

### 1.1 Abrir o app

O app abre por um link que quem instalou o sistema passou a você. Só a conta Google dona do sistema entra.

- *No computador*: abra o link no navegador, com a conta dona.
- *No celular*: abra o mesmo link no navegador do celular. Para achar o app rápido depois, use a opção do próprio
  navegador de pôr o link na tela inicial (no Chrome, *Adicionar à tela inicial*).
- Tem mais de uma conta Google no aparelho? Use um perfil do navegador só com a conta dona. Com a conta errada, o Google
  mostra uma página de erro, ou o app mostra **Acesso não confirmado**.

Se aparecer no topo a faixa **BASE DE TESTE — estes dados não são os da fazenda**, você abriu o link de teste. Nada do
que você lançar ali vale para a fazenda. Feche e abra o link de sempre. Os arquivos exportados da base de teste (CSV,
planilha e PDF) têm o nome começando por **base-de-teste-** e, na primeira linha, **BASE DE TESTE (…): dados de teste,
não os da fazenda.**

### 1.2 O menu

*No computador*, o menu fica à esquerda: **Visão geral** (a tela Início), **Rebanho**, **Pastos**, **Eventos**,
**Pesagens**, **Sanidade**, **Reprodução**, **Financeiro**, **Relatórios** e **Configurações**. O número ao lado de
**Visão geral** é quantas pendências estão em aberto. No alto, à direita, ficam a busca **Brinco** (digite o brinco e
tecle Enter para abrir a ficha do animal) e o botão **REGISTRAR EVENTO**.

*No celular*, o menu fica embaixo: **Início**, **Rebanho**, **Registrar**, **Pastos** e **Mais**. O **Mais** abre o
resto: Eventos, Pesagens, Sanidade, Reprodução, Financeiro, Relatórios e Configurações. No celular não há a busca do
topo: para achar um animal pelo brinco, use a busca do **Rebanho**.

### 1.3 A tela Início

É a primeira tela. De cima para baixo:

- **Dados de dd/mm/aaaa hh:mm** e o botão **Atualizar**: a hora em que os números foram calculados. Se outra pessoa
  lançou algo agora há pouco, toque em **Atualizar**.
- Os **filtros** (veja a [seção 6](#6-o-painel-do-início-e-os-filtros)).
- **Pendências**: o que pede a sua atenção, do mais grave para o mais leve (veja a [seção 8](#8-alertas-o-que-fazer-com-cada-um)).
- **Rebanho em dd/mm/aaaa**, **Movimento de … a …**, **Financeiro de … a … (por competência)**, **Distribuição em …**
  e **Gráficos**.

### 1.4 O primeiro uso (base vazia)

Com o sistema novo, o Início mostra a nota **Para começar: cadastre a propriedade e os pastos, defina a data do marco
zero nas configurações e registre o rebanho inicial (ou importe a planilha dos animais).** Faça nesta ordem:

1. **Configurações → Propriedades → Nova propriedade**: o nome da fazenda e, se quiser, a área total.
2. **Pastos → Novo pasto**: o nome (por exemplo, *Pasto do Açude*), a área, o capim, a **Capacidade estimada** (você
   informa; o sistema não deduz pela área) e se o pasto é **Próprio** ou **Arrendado (alugado)**. Ao salvar aparece
   *Pasto "Pasto do Açude" cadastrado.*
3. **Configurações → Parâmetros → Geral**: preencha **Marco zero (data do rebanho inicial)**, o dia em que você contou
   o gado, e a **Propriedade principal**. Toque em **Salvar** do grupo.
4. Ponha o rebanho que já existe:
   - poucos animais: **Rebanho → Cadastrar animal → "Como o animal entrou?" → Já estava no rebanho**. O formulário
     **Rebanho inicial (marco zero)** pede, para cada animal, brinco, sexo, nascimento (ou a idade em meses), origem e
     pasto. Use **+ Outro animal**, **Preencher em série** (vários iguais, com brincos em sequência) ou **Colar da
     planilha**;
   - muitos animais: importe a planilha ([seção 10](#10-importação-de-planilha)).

O **marco zero** é a "fotografia" do rebanho. Antes dele, o app guarda a história do animal só como informação. Depois
dele, todo movimento é um registro.

---

## 2. Como todo registro funciona

Todo registro segue os mesmos passos, seja um parto, uma venda ou uma vacina.

1. *Abrir o formulário*. Há três caminhos, e todos levam ao mesmo formulário:
   - **REGISTRAR EVENTO** (computador) ou **Registrar** (celular): a lista **Mais usados**, **Movimentação**,
     **Manejo**, **Reprodução**, **Financeiro** e **Correções**;
   - a **ficha do animal**: os botões **Pesar**, **Vacinar ou tratar**, **Transferir**, **Vender**, **Registrar
     morte**, **Registrar parto** e **Mais registros**. O animal já vem escolhido;
   - o **painel do pasto** (em **Pastos → Abrir painel**): **Transferir daqui**, **Vender daqui**, **Pesar** e
     **Vacinar**. Os animais do pasto já vêm escolhidos.
2. *Escolher os animais*. No campo **Animais**: **Buscar** (brinco, nome ou código), **Filtros**, **Todos do pasto**
   ou **Colar lista**. Animal sem brinco? Digite o código dele (por exemplo, A-000123) ou o brinco da mãe para ver as
   crias. Para tirar um animal da lista, toque em **Tirar**.
3. *Preencher e tocar em* **Revisar**. Faltou algo? O campo fica marcado e aparece, por exemplo, **1 campo para
   corrigir.**
4. *Conferir*. Abre a folha **Confira antes de gravar**, com o resumo do que vai acontecer. Em compras, vendas e
   lançamentos, as contas vêm do servidor: **Calculado pelo servidor com os dados de agora. Ao confirmar, ele confere
   de novo.** Achou um erro? **Voltar e corrigir**.
5. *Gravar*. O botão diz o que vai ser feito: **Gravar o parto**, **Registrar a morte de 1 animal**, **Transferir de 3
   animais** e assim por diante.

*Avisos.* Às vezes a revisão mostra **Confira o aviso antes de gravar**, por exemplo um possível lançamento
repetido. Leia, marque **Vi e confirmo** e grave. Quando o registro mexe num mês já fechado, o app também pede a
**Justificativa (período bloqueado)** ([seção 9.3](#93-o-mês-fechado)).

*Depois de gravar.* No rebanho inicial, na compra, na venda, na morte, no descarte e em todo registro de vários
animais, aparece a tela **Gravado**, com o resumo e os botões **Ver evento**, **Registrar outro**, **Desfazer** e **Ir para o início**. Nos
outros casos, aparece um aviso curto e o app volta para onde você estava.

*Rascunho.* O que você digita fica guardado no aparelho enquanto você preenche: **Rascunho guardado neste aparelho.
Continue depois pelo Registrar.** Se fechar o app no meio, o Início mostra, nas Pendências, *… — registro não
concluído*, com **Continuar** e **Descartar**. Para jogar fora um formulário começado, use **Descartar o rascunho**.

*Documentos e fotos.* Todo formulário tem **Anexar nota fiscal, GTA, laudo ou foto**. Os arquivos sobem logo
depois de gravar. Também dá para anexar depois, no detalhe do registro (**Ver evento**).

---

## 3. Rotina do dia

### 3.1 Nascimento

Exemplo: a vaca 0457 pariu uma bezerra no dia 10.

1. Abra a ficha da 0457 (busca **Brinco** no computador, ou **Rebanho** no celular) e toque em **Registrar parto**.
2. Preencha **Data do parto**. O **Pasto das crias** pode ficar vazio: a cria vai para o pasto em que a mãe estava no
   dia. O **Pai (touro)** é opcional (**Achar** ajuda a encontrar).
3. Na cria: **Nasceu** (Vivo ou Natimorto), **Sexo**, **Brinco**, nome, raça e **Peso ao nascer**, se tiver.
   Gêmeos? **+ Outra cria (gêmeos)**.
4. **Revisar** → confira (**Crias: 1 viva**, **Pasto das crias: o pasto em que a mãe está no dia**) → **Gravar o
   parto**. Resultado: *Parto gravado: 1 cria entrou no rebanho.*

### 3.2 Morte

1. Na ficha do animal, **Registrar morte**.
2. **Data da morte** e **Causa da morte** (obrigatória): Doença, Acidente ou trauma, Picada de cobra, Raio,
   Complicação de parto, Intoxicação, Ataque de predador, Causa desconhecida ou Outra. Se quiser: **Diagnóstico ou
   laudo**, **Custos associados** e **Quem constatou**.
3. A revisão avisa: **1 animal sai do rebanho de vez (não pode voltar)**. Confira e toque em **Registrar a morte de 1
   animal**.

O animal morto não some: a ficha e o histórico continuam. Ele só deixa de contar no rebanho.

Com mais de uma propriedade, os **Custos associados** ficam na propriedade do pasto de onde o animal saiu: deixe
**Propriedade** em branco. O mesmo vale para a receita do descarte.

### 3.3 Transferência de pasto

Exemplo: passar todo o gado do Pasto do Açude para o Pasto da Sede.

1. **Pastos** → no cartão do Pasto do Açude, **Abrir painel** → **Transferir daqui**. Os animais do pasto já vêm
   escolhidos (tire os que não vão com **Tirar**).
2. **Data**, **Pasto de destino** e, se o destino for outra propriedade, o **Número da GTA**.
3. Revise (**Movimento: Pasto do Açude → Pasto da Sede**) e toque em **Transferir de N animais**.

Para mover um animal só, use **Transferir** na ficha dele. Para escolher alguns de vários pastos, marque-os no
**Rebanho** e use **Registrar evento com N selecionados**.

Uma transferência com data passada (ou o estorno de uma transferência, ou desfazer uma importação de transferências) pode
mudar o pasto em que os animais estavam no dia de uma aplicação, de um manejo ou de uma ocorrência com custo já lançados. Se isso leva o registro para um pasto de outra
propriedade, o app pede confirmação (**Com esta mudança, … passa a ter os animais em …**). Confirmando, depois corrija
aquele registro deixando **Propriedade** em branco: o custo vai para a propriedade certa. Uma transferência lançada no
mesmo dia, depois da aplicação, não muda a aplicação.

### 3.4 Compra

Exemplo: dois garrotes comprados da Fazenda Boa Vista a R$ 2.400,00 a cabeça.

1. **REGISTRAR EVENTO → Comprar animais**.
2. **Data da compra**, **Fornecedor (quem vendeu)** (não está na lista? **+ Novo**), **Para que foram comprados**,
   **Como foi o preço** (Por cabeça, Por kg vivo, Por arroba ou Lote fechado), o preço e o **Valor dos animais
   (nota)**. Escolha o **Pasto de destino**.
3. Cada animal comprado é um cartão: **Brinco da fazenda**, **Sexo**, nascimento ou idade (meses), **Peso vivo na
   chegada**. Para muitos animais iguais: **Preencher em série**. Tem a lista numa planilha? **Colar da planilha**.
4. **Parcelas do valor dos animais**: o vencimento e o valor de cada parcela. **Dividir em parcelas** monta várias de
   uma vez (por exemplo, 3 parcelas, todo mês). **Já pago em** é só para o que já foi pago.
5. Frete ou comissão? **Frete e outros custos → + Frete ou outro custo**. Entram no custo dos animais.
6. **Revisar**. O servidor mostra o **Custo total da compra**, a **Conta pelo preço (conferência)** e o **Custo de
   aquisição por animal**. Confira e grave. Resultado: *Compra gravada: 2 animais entraram no rebanho, custo total de
   R$ 4.800,00.*

Se as parcelas não somam o valor da compra, o app recusa e mostra as duas contas (por exemplo, *As parcelas somam R$ 4.700,00 e a compra vale R$ 4.800,00*).

Com mais de uma propriedade, a compra fica na propriedade do pasto de destino: deixe **Propriedade** em branco. Outra
propriedade é recusada, e animais para pastos de duas propriedades pedem uma compra para cada uma.

### 3.5 Venda

Exemplo: a vaca 0391 vendida para o frigorífico a R$ 11,00 o kg vivo, com comissão.

1. Na ficha, **Vender** (ou **Vender daqui** no painel do pasto, para um lote).
2. **Comprador**, **Para que foram vendidos** (Abate, Recria e engorda ou Outra), **Como foi o preço**, o preço, o
   **Valor bruto da venda (nota ou romaneio)** e o peso de cada animal.
3. **Parcelas do recebimento**: quando o comprador vai pagar.
4. **Deduções (frete, comissão, impostos) → + Frete, comissão ou imposto**.
5. **Revisar**. Confira **Receita da venda**, as deduções, **Resultado da negociação** e **Depósito esperado do
   comprador**. O **Equivalente em arrobas** é só referência. Grave. Resultado: *Venda gravada: 1 animal saiu do
   rebanho, valor bruto de R$ 5.280,00.*

Com mais de uma propriedade, a venda fica na propriedade do pasto de onde os animais saem (deixe **Propriedade** em
branco); animais de pastos de duas propriedades pedem uma venda para cada uma.

Atenção: *Abate: animal em carência sanitária não pode ser vendido.* Em **Configurações → Parâmetros → Avisos**,
escolha se o app **Bloqueia** ou **Avisa e pede confirmação**.

### 3.6 Outros registros do rebanho

Pela ficha (**Mais registros**) ou pelo **REGISTRAR EVENTO**: **Pôr brinco**, **Trocar o brinco**, **Tirar o brinco
sem pôr outro**, **Marcar para descarte**, **Marcar como não localizado**, **Mudar a categoria**, **Descartar
(consumo, doação, sacrifício)**, **Desmama**, **Castração**, **Ocorrência** e **Outra entrada (doação, permuta,
achado)**.

---

## 4. No curral

### 4.1 Pesagem coletiva (modo curral)

Feito para o tronco: um campo para o brinco, outro para o peso, e o Enter passa de um para o outro.

1. **Pesagens → Pesar no curral**.
2. **Data da pesagem**, **Como foi pesado** (Balança, Fita ou Estimativa visual), **Momento da pesagem** (Rotina,
   Chegada à fazenda, Desmama ou Saída) e, se quiser, **Pesados em jejum**.
3. **Pasto do lote (opcional)**: com o pasto, a tela conta quantos faltam e avisa quem é de outro pasto.
4. **Começar a pesar**. Para cada animal: brinco, Enter, peso, Enter. O contador mostra, por exemplo, *1 de 3 ·
   faltam 2*.
5. Cada peso entra na lista **na fila (guardada no aparelho)**. Pode cair o sinal: nada se perde.
6. **Enviar N pesagens** quando quiser (pode ser no fim). A linha passa a **gravada** e mostra o ganho desde a última
   pesagem.
7. **Terminar a pesagem** mostra o resumo: *2 pesagens gravadas em 13/11/2026.*

Problemas comuns:

- **brinco não encontrado**: a linha fica pendente e impede o envio. Use **Corrigir o brinco** ou **Tirar**.
- O mesmo animal duas vezes: o app pergunta **Substituir o peso** ou **Manter o anterior**.
- Errou o último? **Desfazer o último**.
- Peso fora do esperado: o servidor avisa na linha. Se o peso está certo, toque em **Está certo**.
- Brinco com letras: **Brinco com letras** troca o teclado.

Para pesar pelo formulário comum (um lote, ou colar uma lista), use **Pesagem pelo formulário (lote, colar)**.

### 4.2 Vacinação e tratamentos

- **Sanidade → Agenda**: **Doses atrasadas e próximas**. **Aplicar em N animais** abre o formulário com os animais da
  dose já escolhidos.
- Ou **Registrar aplicação**, ou **Vacinar ou tratar** na ficha, ou **Vacinar** no painel do pasto.

No formulário **Sanidade (vacina, vermífugo, tratamento)**:

1. **O que foi feito**: Vacinação, Vermifugação (controle de parasitas), Medicação, Tratamento, Exame ou Registro de
   doença.
2. O produto: escolha em **Produto do cadastro** (o app dá baixa no estoque e o consumo vira custo dos animais) ou
   escreva **Ou o nome do produto (sem cadastro)**.
3. **Lote aplicado**, **Validade**, **Como foi a dose** (Por cabeça, Por peso ou Só o total do frasco), **Via**,
   **Carência (dias)** e **Próxima aplicação**.
4. Pagou o veterinário ou o produto na hora? **Serviço ou produto pago no ato (opcional)**.

Os produtos e o estoque ficam em **Sanidade → Produtos e estoque** (**Novo produto**, **Entrada**, **Acertar**). Os
protocolos (por exemplo, aftosa em maio e novembro) ficam em **Protocolos**.

Com mais de uma propriedade, o custo da aplicação fica na propriedade do pasto em que os animais estavam no dia: deixe
**Propriedade** em branco. Outra propriedade é recusada, e animais de duas propriedades com custo pedem uma aplicação
para cada uma. O mesmo vale para a despesa da reprodução, da castração e da ocorrência. Ao corrigir um registro sem custo
para acrescentar o custo, deixe **Propriedade** em branco: ele vai para a propriedade do pasto.

### 4.3 Reprodução

- **Reprodução → Fêmeas**: a situação de cada fêmea e a **Previsão (estimativa)** de parto. Escolha as fêmeas e use
  **Exposição ao touro**, **Cobertura**, **Inseminação**, **Diagnóstico** ou **Aborto**.
- **Diagnóstico no tronco**: o mesmo jeito do curral, para o toque. Preencha **Data do diagnóstico**, **Como foi o
  diagnóstico** (Palpação, Ultrassom, Observação ou Informado (sem exame)), a **Estação de monta** e quem diagnosticou.
  Toque em **Começar**. Para cada vaca: brinco e o resultado, com as letras **p** (prenhe; **p90** = 90 dias de
  gestação), **v** (vazia) ou **d** (duvidosa), ou os botões **Prenhe**, **Vazia** e **Duvidosa**. Depois, **Enviar** e
  **Terminar**.
- **Indicadores** e **Estações de monta**: as taxas de prenhez, parição, natalidade e desmama por estação.

---

## 5. Rotina do mês

Tudo no **Financeiro**: **Lançamentos**, **A pagar e a receber**, **Fluxo de caixa**, **Resultado**, **Custos**,
**Patrimônio**, **Alertas** e **Fechamento**.

### 5.1 Lançar uma despesa ou receita

Compra e venda de animais, as despesas de compra e venda e a compra de insumos **não** entram aqui: elas são lançadas
no próprio registro (comprar, vender, entrada de estoque). Aqui entra o resto: diesel, salário, conta de luz,
arrendamento.

1. **Financeiro → Novo lançamento**.
2. **Data (competência)**: o dia a que a despesa pertence (a conta de luz de outubro é de outubro, mesmo paga em
   novembro).
3. **Conta**, **Valor** e **Descrição** (por exemplo, *Conta de luz de outubro*).
4. Se quiser: **Parceiro**, **Período: de** (arrendamento ou salário de vários meses, dividido pelos dias de cada
   mês), **Pasto** (custo de um pasto: obrigatório no arrendamento de pasto) e **Categoria de animais**.
5. **Parcelas do pagamento ou do recebimento**: o vencimento. **Já pago em** só se já foi pago.
6. **Revisar** → **Gravar lançamento financeiro**.

Com **Pasto** escolhido e mais de uma propriedade, o lançamento fica na propriedade do pasto: deixe **Propriedade** em
branco.

O campo **Refere-se ao registro** não se escolhe por aqui. O gasto que faz parte de um registro (o frete da compra, o
veterinário da vacinação) vai no próprio registro.

### 5.2 Dar baixa (pagar e receber)

1. **Financeiro → A pagar e a receber**. No alto, **A pagar** e **A receber**, com o que está vencido.
2. Na linha da parcela: **Pagar** (ou **Receber**). Na folha **Pagar a parcela**: **Data do pagamento (ou do
   recebimento)**, **Forma**, e, se for o caso, **Valor baixado** (menos que a parcela: o resto fica em aberto),
   **Juros e multa** e **Desconto**.
3. **Conferir o valor pago** mostra a conta antes. Depois, **Dar baixa**. Aparece *Baixa gravada.*

Outras ações: **Dividir** (partir uma parcela em duas datas), marcar várias e dar baixa de uma vez, e **Desfazer
baixa** (no detalhe do lançamento, se pagou na data errada).

### 5.3 Rateio (dividir um custo entre os animais)

Exemplo: o sal mineral do mês, para todos os animais.

1. **Financeiro → Lançamentos** → abra o lançamento → **Ratear entre os animais**.
2. **Data do rateio**, **Entre** (O rebanho todo, Os animais de um pasto, Os animais de uma categoria ou Os animais
   escolhidos) e **Dividir** (Igual por cabeça, Pelo peso vivo, Pelos dias de permanência ou Pelo valor digitado de
   cada animal).
3. **Valor a ratear** vazio = o lançamento inteiro. **Revisar** mostra quanto vai para cada animal.

O custo rateado aparece na ficha de cada animal (aba **Financeiro**) e nos custos por animal e por pasto. Ratear de
novo substitui o rateio dali em diante. Se depois entrar uma pesagem, uma entrada ou uma saída que mudaria a divisão, o
alerta **Rateio desatualizado** avisa. Ratear de novo é decisão sua.

### 5.4 Conciliação

O app confere sozinho se o caixa, o resultado e os estoques batem.

- **Financeiro → Resultado**: o cartão **Conciliação** mostra **Fecha ao centavo** ou **Não fecha**, e a seção
  **Conciliação: caixa × resultado** mostra mês a mês por quê.
- **Financeiro → Fechamento**: **Três visões** mostra **Conciliadas** ou **Não conciliam**, com o motivo.

"Não fecha" quase sempre é um lançamento esquecido ou uma baixa com valor errado. Confira os lançamentos do mês.

### 5.5 Fechar o mês

Fechar o mês protege os números já conferidos.

1. Lance tudo do mês, dê as baixas e confira a conciliação.
2. **Financeiro → Fechamento** → na linha do mês, **Fechar**.
3. Em **Por que fechar (fica na auditoria)**, escreva o motivo (por exemplo, *Conferido com o extrato de outubro*) e
   toque em **Fechar o mês**.

Fechar um mês fecha tudo até o fim dele. O mês corrente aparece como **Em andamento** e **fecha quando terminar**.
Precisa mexer num mês fechado? Veja a [seção 9.3](#93-o-mês-fechado).

---

## 6. O painel do Início e os filtros

### 6.1 Os filtros

**De**, **Até**, **Propriedade**, **Pasto**, **Sexo** e **Categoria**. Escolha e toque em **Aplicar**; **Limpar** volta
ao padrão (os últimos 12 meses até hoje). No celular, toque em **Filtros**: abre a folha **Filtros do painel**. O botão
mostra quantos filtros estão ligados, por exemplo **Filtros (1)**. Abaixo dos filtros, uma linha resume o que está
valendo, por exemplo *De 01/12/2025 a 13/11/2026 · Machos*. Os campos **De** e **Até** mostram o período que vale; se
você mudar só um deles, o painel usa o outro como estava no campo.

### 6.2 O que cada faixa mostra

- **Rebanho em dd/mm/aaaa**: a posição no último dia do período. **Cabeças**, **Machos**, **Fêmeas**, **Unidades
  animais**, **Peso médio**, **Peso vivo total** e **Valor estimado do rebanho**. Embaixo da UA e do peso vivo total, o
  app diz quanto do peso é estimado e quantas cabeças sem peso ficaram de fora.
- **Movimento de … a …**: o que aconteceu no período. **Nascimentos** (nascidos vivos), **Compras** e **Vendas**
  (cabeças e valor dos animais; os descartes aparecem à parte) e **Mortes**. Aqui, zero é zero mesmo: não houve.
- **Financeiro de … a … (por competência)**: **Receita de vendas**, **Custos operacionais** (com a divisão) e
  **Resultado financeiro**, com o **Caixa líquido** ao lado.
- **Distribuição em …**: **Animais por pasto** (com a UA de cada pasto) e **Rebanho por categoria**.
- **Gráficos**: evolução do rebanho, machos e fêmeas, evolução do peso, nascimentos e mortes por mês, compras e vendas
  por mês, receitas e custos, e valor estimado do rebanho. Cada gráfico tem **Ver tabela**, com os mesmos números.

### 6.3 Quando o filtro não vale para um número

Alguns números não se dividem pelo filtro. O cartão então diz isso numa etiqueta:

- com o filtro **Sexo** em **Fêmeas**, o cartão **Machos** continua mostrando os machos, com a etiqueta **todos os sexos**.
  O mesmo vale para **todos os pastos** e **todas as categorias**;
- com filtro de pasto, sexo ou categoria, o financeiro conta só a parte rateada aos animais do filtro (**pelas
  alocações aos animais do filtro**). O que não foi rateado a nenhum animal aparece como **Não atribuído**;
- o caixa não é de um animal, pasto, sexo ou categoria. Com esses filtros, ele mostra **—**. Toque no **—** para ler o
  motivo.

Se o período começa antes do marco zero, o app avisa: *O período começa antes do marco zero (01/01/2026): os fluxos
contam a partir dele.*

---

## 7. Relatórios e exportação

**Relatórios** tem 17 relatórios: 1 Inventário atual, 2 Inventário por pasto, 3 Histórico de movimentações, 4
Histórico individual, 5 Nascimentos, 6 Compras, 7 Vendas, 8 Pesagens, 9 Desempenho por categoria, 10 Desempenho por
pasto, 11 Histórico sanitário, 12 Reprodução, 13 Mortalidade, 14 Custos por animal, 15 Custos por pasto, 16 Fluxo
financeiro e 17 Patrimônio pecuário.

1. Abra o relatório. Cada um explica, no topo, o que traz.
2. Escolha os filtros (por exemplo, **Data de posição**, **Pasto**, **Sexo**) e toque em **Ver relatório**. Aparecem
   os filtros usados, os **Totais** e a tabela; embaixo dela, a página e o total de linhas (por exemplo,
   *Página 1 de 3 · 250 linhas*), com **Anterior** e **Próxima** para trocar de página. Se nenhuma linha bater com os
   filtros, a tela avisa. Quem usa leitor de tela ouve o resumo ("Relatório pronto" e o número de linhas).
3. Para levar o relatório:
   - **Baixar CSV**: o arquivo é montado no próprio aparelho e baixa na hora. Abre no Excel ou no Google Planilhas;
   - **Gerar planilha (XLSX)** ou **Gerar PDF**: o arquivo é gerado no Google Drive. A tela mostra **Gerando arquivo…**
     (pode levar até um minuto). Depois, o nome do arquivo e o botão **Abrir o arquivo**. O arquivo fica na pasta
     **ERP Pecuário/Exportações** do seu Google Drive por pelo menos 7 dias; a limpeza é diária, e ele vai para a lixeira
     do Drive na primeira limpeza depois de completar 7 dias.

Na primeira opção de cada filtro aparece o que ele traz vazio (**Todas** as propriedades, **Todos** os pastos, **Machos e
fêmeas**). Dois pastos com o mesmo nome em propriedades diferentes aparecem com a propriedade entre parênteses, no
filtro, nas linhas e nos subtotais dos relatórios e no gráfico **Animais por pasto** do Início. No filtro
**Animal** estão também os que já saíram do rebanho, com a situação (por exemplo, *(vendido)* ou *(morto)*): o histórico,
as pesagens e o custo deles continuam consultáveis. No **Desempenho por categoria**, as cabeças e o peso do início são
os do fim da véspera do período (com o período a partir do marco zero, os do saldo inicial, contando também quem morreu,
foi vendido ou mudou de pasto no próprio dia do marco zero).

O arquivo traz exatamente o que a tela mostrou, com a hora dos dados, inclusive a mesma data de posição ou o mesmo
período quando eles ficaram vazios (passada a meia-noite, o arquivo não muda de dia); **Anterior**, **Próxima** e
**Tentar de novo** também. Se você trocar os filtros e tocar **Ver
relatório** enquanto o arquivo é gerado, a mensagem do arquivo pronto avisa que ele foi pedido antes da prévia de agora
e mostra os filtros dele. Se a planilha ou o PDF passar de 10 MB, o app
avisa e oferece **Baixar CSV**, que não tem esse limite. Também dá para estreitar os filtros.

A lista do **Rebanho** também tem **Exportar CSV**, com os animais do filtro.

---

## 8. Alertas: o que fazer com cada um

As **Pendências** do Início vêm por gravidade: **Gravidade alta**, **Gravidade média** e **Gravidade baixa**. Cada uma
tem um botão que leva direto à tela onde se resolve. O mesmo número aparece ao lado de **Visão geral** no menu (e no
**Início** da barra do celular).

| Alerta | O que fazer | Botão |
|---|---|---|
| **Problema na conferência da base** | Abra a verificação e siga o "Como corrigir" de cada linha. Se não entender, chame quem instalou. | **Abrir a verificação de integridade** |
| **Importação interrompida** | Termine ou desfaça a importação. Enquanto isso, os registros ficam bloqueados. | **Retomar ou desfazer a importação** |
| **Cópia de segurança atrasada** | Faça um backup agora. Se repetir, avise quem instalou: a rotina automática parou. | **Fazer o backup** |
| **Lançamento sem conta** | Abra o lançamento e escolha a conta. | **Ver os lançamentos sem conta** |
| **Caixa no vermelho** | O saldo previsto fica negativo. Veja o fluxo de caixa e reprograme pagamentos ou recebimentos. | **Ver o fluxo de caixa** |
| **Contas vencidas** | Dê a baixa no que já foi pago ou recebido; pague o resto. | **Ver as contas vencidas** |
| **Sanidade atrasada** | Aplique as doses atrasadas e registre. | **Ver a agenda sanitária** |
| **Contas a vencer** | Programe o pagamento. | **Ver as contas a vencer** |
| **Sanidade dos próximos dias** | Separe o produto e o lote. | **Ver a agenda sanitária** |
| **Animais em carência** | Não venda para abate até a carência acabar. | **Ver os animais em carência** |
| **Prenhez com a previsão vencida** | Registre o parto ou o aborto. | **Ver as fêmeas** |
| **Partos previstos** | Prepare o pasto maternidade. É uma estimativa. | **Ver as fêmeas** |
| **Animais não localizados** | Procure; achou, use **Foi encontrado (tirar a marca de não localizado)** na ficha. | **Ver os animais** |
| **Pasto acima da capacidade** | Tire animais ou confira a capacidade informada do pasto. | **Ver os pastos** |
| **Estoque abaixo do mínimo** | Compre o insumo e lance a **Entrada**. | **Ver os produtos** |
| **Rateio desatualizado** | Uma pesagem, entrada ou saída lançada depois mudaria a divisão. Se quiser, rateie de novo. | **Ver os lançamentos** |
| **Animais sem pasto**, **sem categoria**, **sem brinco** | Abra a lista e corrija um por um (transferir, mudar a categoria, pôr brinco). | **Ver os animais …** |
| **Animais sem pesagem** | Pese no curral ou confira a lista. | **Ver os animais** |

**Já vi.** Alertas de gravidade média e baixa têm **Já vi**. O alerta sai da contagem e vai para **Já vistos (n)**, no
fim da lista. Ele volta sozinho se mudar (por exemplo, mais um animal sem brinco). Alerta de gravidade alta não tem
**Já vi**: só sai quando for resolvido.

**Não avaliado.** Às vezes o app não consegue conferir algo porque falta um dado. Ele diz o que falta, com o botão
para informar. Exemplos: *Sem o saldo inicial do caixa informado (o valor e a data, nas configurações), o saldo
projetado não é calculado.* → **Informar o saldo inicial do caixa**; *A agenda sanitária não é calculada sem o marco
zero* → **Informar o marco zero**.

Os dias de antecedência de cada alerta ficam em **Configurações → Parâmetros → Alertas**.

---

## 9. Corrigir e estornar sem medo

Nada que você grava é apagado. Corrigir e estornar deixam o registro antigo no histórico, marcado como **Não vale
(estornado ou corrigido)**, e anotam quem fez, quando e por quê (**Configurações → Auditoria**). O código do animal
(A-000001) nunca muda.

### 9.1 Errei um registro

Abra o registro: **Eventos** (filtre por **Tipo**, **De** e **Até**), ou **Ver evento** na tela de resultado, ou a
**Linha do tempo** da ficha. No detalhe há dois botões:

- **Corrigir**: abre o mesmo formulário, já preenchido. O topo explica: *O lançamento original deixa de valer e este
  entra no lugar dele, com os mesmos animais.* Mude o que estava errado, escreva **Por que corrigir** e grave. A
  revisão mostra a diferença. Use para data, peso, valor, pasto errados.
- **Estornar**: desfaz o registro inteiro. Escreva o **Motivo do estorno**. A revisão diz **Será desfeito** e o que
  volta (por exemplo, os animais voltam ao pasto de antes). Use quando o registro não devia existir.

Acabou de gravar e viu o erro? Na tela **Gravado**, o botão **Desfazer** abre o estorno já com o registro escolhido.

Se um registro posterior depende do que você quer desfazer (por exemplo, a vaca foi transferida de novo depois), o
app recusa e mostra qual registro impede, com o link para abri-lo. Estorne primeiro o mais novo.

Se uma parcela do lançamento já foi paga, mantenha o valor e o vencimento dela na correção, ou desfaça a baixa antes.

### 9.2 Errei o cadastro de um animal

Na ficha, **Editar cadastro**. Nome, raça e observações mudam direto. Sexo, nascimento, mãe, pai, castração e origem pedem a
**Justificativa da correção** e viram um registro de ajuste. Brinco lançado errado, pasto errado ou animal não
encontrado na contagem: **Mais registros → Corrigir brinco lançado errado**, **Corrigir o pasto** ou **Não encontrado
na contagem (baixa)**.

### 9.3 O mês fechado

Depois que um mês é fechado ([seção 5.5](#55-fechar-o-mês)), todo registro que muda um número até o fim dele pede
confirmação: na revisão aparece o aviso, a caixa **Vi e confirmo** e a **Justificativa (período bloqueado)**. Na baixa,
o campo é **Justificativa (só no período financeiro fechado)**. Isso vale para lançar ou cancelar um lançamento, dar ou
desfazer baixa, dividir parcela, ratear, mudar preço; registrar, corrigir ou estornar nascimento, morte, pesagem e os
outros registros com data até lá; importar registros com data até lá; corrigir o cadastro de um animal; e mudar o saldo
inicial do caixa, os parâmetros do patrimônio, uma categoria ou a posse e a área de um pasto.

Muita coisa para mexer? **Financeiro → Fechamento → Reabrir** no mês, com o motivo. Reabrir devolve o fechamento à
véspera do mês. Corrija e feche de novo.

---

## 10. Importação de planilha

Serve para trazer o rebanho que já existe, ou o histórico de compras, vendas, transferências, nascimentos, mortes,
sanidade, reprodução e ocorrências. Nada é gravado sem a sua confirmação, e a importação pode ser desfeita.

**Configurações → Importação → Nova importação**. São 5 passos:

1. **Arquivo**: em **O que importar**, escolha o tipo. **Baixar o modelo da planilha** traz as colunas certas; **O que
   cada coluna significa** explica cada uma. Mande o **Arquivo CSV** (no Excel: *Salvar como › CSV*) ou use **Colar da
   planilha**. Confira o separador, a codificação, o formato das datas e o separador decimal. **Ler o arquivo**. Até
   20.000 linhas por arquivo.
2. **Colunas**: confira qual coluna vai para qual campo. Quando a planilha não diz, informe se as datas e a mãe e o pai
   são confirmados, estimados ou desconhecidos.
3. **Validação**: **Validar o arquivo** mostra as linhas válidas, com erro e repetidas, com o motivo de cada erro.
   Corrija na sua planilha e mande de novo, se quiser.
4. **Confirmação**: confira os totais. Se há linhas com erro, só dá para importar marcando que quer importar só as
   válidas.
5. **Importação**: os blocos gravam com progresso. Antes de concluir, o app faz um backup. O relatório final mostra o
   que entrou e o que ficou de fora e, no histórico, a conferência com o marco zero (pasto diferente, brinco sem
   animal).

Se a conexão cair no meio, aparece a faixa da importação incompleta (*… Os registros ficam bloqueados até terminar ou
desfazer.*) com **Ver importação**. Lá, **Retomar** ou **Desfazer**.

Desfazer uma importação de transferências pode mudar o pasto em que os animais estavam no dia de uma aplicação, de um
manejo ou de uma ocorrência com custo já lançados. Se isso leva o registro para um pasto de outra propriedade, a folha mostra
**Confira antes de desfazer**, com o aviso (**Com esta mudança, … passa a ter os animais em …**). Marque **Vi e confirmo** e
toque de novo em **Desfazer a importação**. Depois, corrija aquele registro como na seção 3.3.

---

## 11. Backup e restauração

O app faz um backup sozinho todo dia, de madrugada, e guarda os mais recentes. Você não precisa fazer nada no dia a
dia.

*Fazer um backup na hora* (antes de uma importação grande, por exemplo): **Configurações → Sistema → Fazer backup
agora**. A tabela **Backups** mostra a data e o motivo de cada um. **Último backup** mostra o mais novo.

**Restaurar** (voltar a base para como estava num dia):

1. **Configurações → Sistema → Backups** → **Restaurar** no backup escolhido.
2. Leia a folha **Restaurar o backup de …**: *Os dados atuais do sistema serão substituídos pela cópia … O que foi
   gravado depois deixa de aparecer. A planilha atual fica guardada no Drive.*
3. Digite **RESTAURAR** (para confirmar), escreva **Por que restaurar** e toque em **Restaurar o backup**.
4. Recarregue o app nos outros aparelhos.

Se o Google limitar o ritmo no meio da restauração (a mensagem *O Google limitou o ritmo…*), o app tenta de novo sozinho, e
você pode tocar de novo em **Restaurar o backup** na mesma folha: a restauração não é feita duas vezes.

Tudo o que foi lançado depois daquele backup some da tela (a planilha anterior continua guardada no Drive). Antes de
restaurar, anote o que foi lançado depois, para lançar de novo.

**Verificar a integridade agora** confere a base inteira. O normal é *Tudo certo: nenhum erro de integridade.* Se
aparecer problema, siga o "Como corrigir" da linha ou chame quem instalou. **Rodar o diagnóstico** é para quem cuida
do sistema.

Não mexa na planilha-banco do Google Drive. Correções se fazem pelo app (seção 9). O porquê está no [Guia de
implantação, seção 10](GUIA_DE_IMPLANTACAO.md#10-o-que-nunca-fazer-na-planilha-banco).

---

## 12. O que quer dizer

| Na tela | Quer dizer | O que fazer |
|---|---|---|
| **—** | Não há dado para calcular. O app não inventa zero. Toque no **—** para ler o motivo (por exemplo, *Dados insuficientes*, com o que faltou, *Data anterior ao marco zero*, *Sem preço de referência na data para nenhuma cabeça: cadastre o preço em Financeiro › Patrimônio*). Nos relatórios, o motivo vem embaixo, por exemplo *(sem brinco na data)*. | Informe o dado que falta, se for o caso. |
| **parcial** | O número existe, mas não cobre tudo. O app diz o que ficou de fora. Ex.: *Parcial: 2 cabeça(s) sem pesagem e sem peso de referência da categoria ficaram fora do peso vivo e da UA.* No valor do rebanho, a cobertura: *304 de 304 cabeças valoradas (100,0%)*. | Pese ou cadastre o que falta para o número ficar completo. |
| **estimativa**, **(estimado)**, **≈** | Não foi medido: foi calculado. Peso vencido ou de fita é estimado; a previsão de parto é estimativa; *≈ 2a 3m* é a idade de quem tem o nascimento estimado. Ex.: *30,4% do peso estimado*. | Use como referência. Para um número medido, pese. |
| **não atribuído** | Com filtro de pasto, sexo ou categoria: a parte do dinheiro que não foi rateada a nenhum animal do filtro. | Para entrar no filtro, rateie o lançamento entre os animais (seção 5.3). |
| **não avaliado** | O alerta não pôde ser conferido porque falta um dado. | Toque no botão ao lado e informe o dado (seção 8). |
| **em dd/mm** e **posição em dd/mm/aaaa** | A data do valor. *415,0 kg em 13/11* é o peso pesado nesse dia. *posição em 13/11/2026* é como o rebanho estava nesse dia. **(vencido)** no peso: a última pesagem passou da validade (o padrão é 180 dias) e o peso vira estimado. | Pese de novo para atualizar. |
| **Sem dado (…)** nos pastos | Falta algo para calcular a lotação: *nenhum animal no pasto* ou *o pasto não tem capacidade informada*. | Informe a capacidade no cadastro do pasto. |

---

## 13. Mensagens de erro e o que fazer

O app nunca grava duas vezes o mesmo formulário: enviar de novo é seguro.

| Mensagem | O que aconteceu | O que fazer |
|---|---|---|
| **O Google limitou o ritmo** / *O Google limitou o ritmo; tentando de novo em 10 s (1 de 3)…* | O Google limita quantas vezes por minuto o app pode ler a planilha (por exemplo, duas pessoas lançando ao mesmo tempo). O app tenta sozinho. | Espere. Se aparecer *Aguarde alguns segundos e toque em "Enviar de novo": o lançamento não é duplicado.*, espere um minuto e toque em **Enviar de novo**. Numa consulta: *é só uma consulta, nada foi gravado.* Tente de novo em um minuto. |
| **Sistema ocupado** / *Sistema ocupado, tentando de novo (1 de 3)…* | Outra gravação estava em andamento. | Espere. Se continuar: *Nada foi gravado; tente de novo em instantes.* → **Tentar de novo**. |
| **Sem conexão** — *O que você digitou está guardado neste aparelho.* | Caiu o sinal. | Quando o sinal voltar, toque em **Enviar de novo**. |
| *Sem conexão. O que você digitou continua nesta tela, mas não pôde ser guardado…* | Caiu o sinal e o aparelho não deixou guardar o rascunho. | Não feche nem recarregue a página. Envie quando o sinal voltar. |
| **Sem resposta do servidor** — *ainda não sabemos se gravou* | O servidor demorou mais de 45 segundos. | Toque em **Verificar agora** ou abra o formulário de novo: o app pergunta ao servidor antes. Se gravou, não grava outra vez. |
| Faixa *Sem conexão com o servidor. Os dados na tela são de …* | A tela mostra o que tinha antes de o sinal cair. | **Tentar de novo** quando o sinal voltar. |
| **Acesso não confirmado** | O Google não confirmou a sua conta. | **Entrar de novo**, com a conta dona. O que você digitou fica guardado. |
| **Confira os dados** / *N campos para corrigir.* | Faltou um campo ou um valor não passou na regra. | Corrija os campos marcados em vermelho. |
| **Os dados mudaram** | Alguém gravou algo entre a sua revisão e a confirmação. | **Revisar de novo** e confira. |
| **Não dá para gravar** | Uma regra impede (por exemplo, um registro posterior depende deste). | Leia o motivo e use o link para o registro que impede. |
| **Este formulário já foi gravado** | O mesmo formulário foi enviado com outro conteúdo. | **Começar um formulário novo**. Para mudar o que foi gravado, abra o evento e use **Corrigir**. |
| Faixa *Nova versão disponível. O que você digitou fica guardado.* | O app foi atualizado. | **Recarregar**. |
| Faixa da importação incompleta | Uma importação parou no meio. | **Ver importação** → **Retomar** ou **Desfazer**. |
| *… passou de 10 MB, o limite do Google para gerar planilha e PDF.* | O relatório é grande demais para XLSX ou PDF. | **Baixar CSV**, ou estreite os filtros. |
| **O sistema precisa de um ajuste** | Falta uma configuração do sistema. | Chame quem instalou e mostre a mensagem. |
| **Algo deu errado** | Falha inesperada. | Abra o detalhe técnico da mensagem, copie e mande para quem instalou. Tente de novo depois. |

---

## 14. Celular ou computador?

Tudo funciona nos dois. A diferença é o que é mais cômodo.

| No celular | No computador |
|---|---|
| Curral e tronco: **Pesar no curral** e **Diagnóstico no tronco**, com teclado numérico e Enter. | Compras e vendas com muitos animais: **Colar da planilha** e **Preencher em série**. |
| Parto, morte, vacina e transferência no campo, pela ficha ou pelo painel do pasto. | Rotina do mês: lançamentos, baixas, rateio e fechamento. |
| Conferir as **Pendências** do Início. | Relatórios, gráficos com **Ver tabela** e exportação. |
| Fotos e documentos: **Anexar nota fiscal, GTA, laudo ou foto** aceita foto e PDF. | Importação de planilha e **Configurações**. |

No celular:

- o menu fica embaixo (**Início**, **Rebanho**, **Registrar**, **Pastos**, **Mais**);
- os filtros do Início ficam na folha **Filtros do painel**;
- no **Registrar**, no curral e no tronco, a tela ocupa tudo e aparece a seta de voltar no alto;
- o rascunho fica guardado no aparelho, mesmo sem sinal. Em geral ele fica só no aparelho em que você começou:
  termine o registro nele.
