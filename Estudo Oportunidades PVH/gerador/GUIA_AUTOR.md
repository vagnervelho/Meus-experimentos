# Guia do autor de business case

Cada business case é um arquivo Python em `gerador/casos/` com uma variável `CASO` (um dicionário). O gerador transforma esse dicionário em uma aba da planilha, com fórmulas vivas. Este guia define o formato, as regras de modelagem e o padrão de qualidade. **Leia inteiro antes de escrever.**

## 1. Contexto do estudo

Cinco sócios (engenharia, advocacia, empreendedorismo, finanças, análise de dados, precificação, tecnologia e IA) vão investir **R$ 1.000.000** (5 × R$ 200 mil) em Porto Velho (RO). Podem trabalhar na operação. A planilha será usada em uma reunião real de decisão. O leitor é um sócio inteligente que não conhece o setor: seja específico, honesto e conservador.

Tudo é modelado em **R$ constantes** (sem inflação) por 60 meses: 24 meses mensais + anos 3, 4 e 5.

## 2. Processo

1. Leia o dossiê de pesquisa indicado na sua tarefa (pasta `pesquisa/`) e o arquivo `pesquisa/09_parametros_custos_precos.md` (salários, veículos, preços do agro, crédito). Use também os "Fatos-chave" (linhas 9 a 37) de `pesquisa/00_dados_ibge_bcb.md` quando o tema pedir; não leia esse arquivo inteiro.
2. Leia o caso-modelo `gerador/casos/bc01_*.py` (formato e nível de detalhe esperados).
3. Escreva `gerador/casos/bcNN_slug.py`.
4. Rode, dentro de `gerador/`: `python3 validar_caso.py casos/bcNN_slug.py`. Corrija todos os ERROS. Para cada AVISO: ajuste a premissa ou confirme que ela se sustenta na pesquisa.
5. Olhe os números como um investidor cético: a margem é crível para o setor? O payback é bom demais? O pessimista é de fato ruim? Ajuste e rode de novo.

Não faça buscas na web (a cota acabou). Trabalhe com os dossiês. O que não estiver neles é **premissa sua**: diga isso no texto da premissa ("ESTIMATIVA: ...") e seja conservador.

## 3. Regras de honestidade

- Não invente dados de demanda, faturamento, concorrentes ou margens. Concorrentes: só os que aparecem no dossiê; se o dossiê não achou nenhum, escreva "nenhum concorrente identificado na pesquisa (confirmar em campo)".
- Todo número importante da aba tem origem: na nota da premissa escreva a fonte curta ("PNCP 2025-26: contratos de R$ X", "IBGE PPM 2025", "anúncio MF Rural") ou "ESTIMATIVA: conta ...".
- Dado de franqueadora, fornecedor ou vendedor é otimista: use abaixo dele.
- `fontes` lista as evidências principais com URL (copie as URLs do dossiê; não crie URLs).

## 4. Escala e capital

- Dimensione o negócio para caber no capital: **capital próprio ideal entre R$ 250 mil e R$ 800 mil**; nunca acima de R$ 1 milhão sem financiamento. Se o negócio natural é maior, modele a primeira fase (implantação gradual) e programe a expansão como investimento em mês futuro, paga pelo caixa.
- `giro` (capital de giro) precisa cobrir o vale de caixa do cenário base: o validador dá ERRO se o caixa ficar negativo. Comece com 3 a 6 meses de custos fixos + folha e ajuste. Exceção: se o negócio não se sustenta nem na maturidade (EBITDA ou caixa do ano 5 negativo no base), primeiro reveja escala, preço e custos dentro da faixa do dossiê; se continuar negativo, não aumente o giro sem fim: basta cobrir os 24 primeiros meses, o validador aceita com AVISO e o caso entra na planilha como não atrativo (diga isso com clareza nos textos).
- `contingencia_pct`: 0,10 (padrão).
- `fin_pct` (financiamento): deixe 0,0, salvo quando o capital próprio passaria de R$ 1 milhão (aí use até 0,6 da base financiável e explique).
- `mvp`: a menor versão que testa o negócio (valor e texto).

## 5. Formato do dicionário `CASO`

```python
CASO = dict(
    cod="BC07", aba="BC07_Nome_Curto",            # aba: até 31 caracteres, sem espaços
    nome="Nome do negócio (com a escala entre parênteses)",
    segmento="Serviços ao agronegócio",          # um dos segmentos da lista do validador
    resumo="Uma linha que explica o modelo de negócio.",
    descricao=dict(modelo=..., problema=..., publico=..., produtos=..., diferenciais=..., expansao=...),
    mercado=dict(porque_pvh=..., demanda=..., clientes=..., concorrentes=..., barreiras=..., riscos_comerciais=...),
    fontes=[("O que a fonte informa (com o número)", "https://...", "alta"), ...],     # confiança: alta | média | baixa
    operacao=dict(estrutura=..., equipamentos=..., sistemas=..., fornecedores=..., papel_socios=..., especialistas=..., complexidade=...),
    pessoal=[("Cargo", quantidade, salario_mensal, mes_inicio, "observação"), ...],     # funcionários CLT
    socios=[("Função do sócio", n_socios, pro_labore_mensal, dedicacao_0_a_1, mes_inicio, "observação"), ...],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[("Categoria", "Item", valor, mes, vida_util_anos, revenda_ano5, "observação"), ...],
    giro=150000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=..., texto="..."),
    drivers=[("chave", "Rótulo", "unidade", valor_ou_formula, "fonte / lógica", "formato", destaque), ...],
    receitas=[("Linha de receita", "unidade/mês", "=fórmula do volume mensal maduro", "=fórmula do preço", mes_inicio_da_linha), ...],
    cvar=[("Custo variável", base, valor_ou_formula, estocavel_0_ou_1, "fonte / lógica"), ...],
    fixos=[("Custo fixo", valor_mensal_ou_formula, mes_inicio, "fonte / lógica"), ...],
    tributos=dict(regime=1, anexo=3, aliq_excesso=0.17, nota="..."),
    ncg=dict(pmr=30, pme=0, pmp=0, nota="..."),
    maturacao=dict(inicio=3, meses=15, nivel_inicial=0.15, crescimento=(1.0, 1.05, 1.10), nota="..."),
    sazonalidade=None,                              # ou 12 fatores (jan..dez) com média 1,00
    cenarios=dict(P=dict(vol=0.75, preco=0.95, cvar=1.08, fixo=1.08, capex=1.15, atraso=4, dur=1.3),
                  O=dict(vol=1.15, preco=1.03, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
                  justificativa="..."),
    implantacao=dict(etapas=..., prazo=..., primeiros_clientes=..., parcerias=..., mvp=...),
    riscos=[("Risco", "Mitigador"), ...],          # ao menos 4
    avaliacao=dict(complexidade=dict(regulacao=3, logistica=2, tecnologia=3, nota="..."),
                   risco=dict(mercado=3, preco=2, regulatorio=2, execucao=3, concentracao=2, nota="..."),
                   escalabilidade=dict(replicabilidade=4, mercado=3, independencia=3, nota="..."),
                   aderencia=dict(engenharia=4, juridico=3, financas=3, dados_ia=3, gestao=4, nota="...")),
)
```

### Fórmulas

- Em `drivers`, `receitas`, `cvar`, `fixos`, `pessoal` (quantidade e salário) e `investimento` (valor), um texto começado por `=` é fórmula. Use `{chave}` para citar um driver desta aba e `[chave]` para um parâmetro global (`[tarifa_kwh]` não existe aqui; globais disponíveis: `[capital]`, `[n_socios]`). Operadores: `+ - * / ^ ( )`, `MIN( )`, `MAX( )`.
- Um driver pode citar drivers definidos antes dele. Drivers derivados ("Hectares por mês (derivado)") deixam a conta auditável: prefira `={equipes}*{ha_dia}*{dias_mes}` a um número pronto.
- Formatos de driver: `"num"`, `"num2"`, `"int"`, `"idx"`, `"brl"`, `"brl2"`, `"pct"`, `"pct2"`, `"mult"`. `destaque=True` nas 2 a 4 premissas que mais movem o resultado.

### Como o motor usa cada bloco

- **Receita do período** = volume mensal maduro × fator de maturação × sazonalidade × crescimento × preço. O **volume mensal maduro** é o de um mês médio com a operação em regime (com a equipe e os equipamentos do quadro).
- **Maturação**: as vendas começam no mês `inicio` (antes disso só há custos: fase pré-operacional), partem de `nivel_inicial` e sobem em linha reta até 100% em `meses` meses. `crescimento` = volume dos anos 3, 4 e 5 em relação ao maduro (só use > 1 se a capacidade existir: programe gente e equipamentos).
- **Sazonalidade**: 12 fatores de janeiro a dezembro, média 1,00 (o mês 1 do modelo é março de 2027). Use em negócios de safra, chuva ou calendário público.
- **Linhas de receita**: 1 a 4. O 5º campo (mês de início da linha) é opcional.
- **Custos variáveis** (`cvar`): `base` = `"vol1"` (R$ por unidade da linha 1), `"rec1"` (% da receita da linha 1) ou `"rec"` (% da receita total). `estocavel=1` para materiais que ficam em estoque (entra no capital de giro).
- **Custos fixos**: R$/mês com mês de início (aluguel desde o mês 1; o que depende de operar, desde `inicio`). Inclua tudo: aluguel, energia, água, internet, software, contabilidade, seguro, manutenção de veículos, combustível fixo, marketing, responsável técnico terceirizado, licenças anuais (÷ 12), inadimplência se não estiver em `cvar`.
- **Pessoal**: funcionários CLT com mês de início (contratações futuras entram no mês previsto). `encargos`: 0,36 no Simples (Anexos I, II, III e V); 0,61 no Anexo IV (construção, limpeza, vigilância); 0,68 fora do Simples. `beneficio`: R$ 500 por funcionário/mês (vale-transporte, alimentação, EPI).
- **Sócios**: quem trabalha recebe **pró-labore de mercado** (custo do negócio, não lucro). Referências: gestor geral R$ 8.000; engenheiro responsável técnico R$ 9.700; comercial R$ 6.500; administrativo-financeiro R$ 6.500; jurídico R$ 8.000; tecnologia e dados R$ 8.000. `dedicacao` de 0 a 1. Use só os sócios que o negócio de fato exige (o resto do tempo deles vale dinheiro em outro negócio). `encargo_prolabore`: 0,0 no Simples (exceto Anexo IV); 0,20 no Anexo IV e fora do Simples.
- **Investimento**: categorias aceitas: "Equipamentos e máquinas", "Instalações e obras", "Tecnologia e sistemas", "Veículos", "Estoque inicial", "Licenças e pré-operacional", "Marketing de lançamento". `mes` = 0 para o desembolso inicial ou o mês futuro de uma expansão. `vida_util_anos`: máquinas 5 a 10; veículos 5; informática 3 a 4; obras em imóvel alugado 10; 0 para o que não deprecia (estoque, licenças, marketing). **O modelo recompra sozinho o item ao fim da vida útil.** `revenda_ano5`: fração do valor que se recupera vendendo o bem usado no ano 5 (veículos 0,40 a 0,50; máquinas 0,20 a 0,40; obras e software 0; estoque 0,5 a 1,0). Os sócios **não têm terreno nem imóvel**: sempre aluguel ou arrendamento. Inclua frete de equipamentos até Porto Velho.
- **Tributos**: `regime=1` (Simples) com `anexo`: 1 comércio; 2 indústria; 3 serviços em geral (manutenção, instalação, transporte, agências, medicina); 4 construção civil, limpeza e vigilância; 5 serviços intelectuais (engenharia, consultoria, tecnologia, perícia) **quando a folha é menor que 28% da receita**; **6** = serviço do Anexo V que vai para o III quando folha + pró-labore ≥ 28% da receita (o modelo calcula mês a mês: use 6 para engenharia e consultoria); 7 = locação de bens móveis (sem ISS). `regime=2` (alíquotas fixas) para Lucro Presumido ou produção rural: informe `aliq_receita` (PIS/Cofins + ISS ou ICMS efetivo + Funrural) e `irpj_csll` (% da receita) e explique na `nota`. Referências do regime 2: serviços no Presumido = 0,0865 + 0,0768; comércio/indústria = 0,0365 + ICMS efetivo, e 0,0228 de IRPJ/CSLL; produção rural (pessoa jurídica) = Funrural 0,0205 e IRPJ/CSLL 0,0228 (PIS/Cofins com alíquota zero para vários produtos: explique).
- **Capital de giro** (`ncg`): `pmr` = dias para receber (à vista 0-5; empresas 30; governo 60-90; cartão 30); `pme` = dias de estoque; `pmp` = dias para pagar fornecedores. Produção com ciclo longo (gado, peixe) = estoque em formação: use `pme` do tamanho do ciclo e ponha a compra do primeiro lote em "Estoque inicial". O modelo mantém o estoque no mínimo igual ao estoque inicial do mês 0 (ele não volta ao caixa no mês 1) e devolve o capital de giro no valor residual; por isso a `revenda_ano5` do estoque do mês 0 não é usada.
- **Cenários**: `P` e `O` são multiplicadores sobre o base. `vol`, `preco`, `cvar` (custos variáveis unitários), `fixo` (custos fixos e folha), `capex`, `atraso` (meses a mais até a primeira venda), `dur` (duração da maturação). Calibre pela incerteza do negócio e explique na `justificativa`:
  - contratos recorrentes com demanda comprovada: P vol 0,85 / O vol 1,10;
  - demanda provável mas não testada: P vol 0,75 / O vol 1,15;
  - mercado novo, commodity ou licitação: P vol 0,65 / O vol 1,25, com preço 0,88 a 0,92 no pessimista.
  O pessimista sempre piora custos (1,05 a 1,10), investimento (1,10 a 1,20) e prazo (atraso de 3 a 6 meses, `dur` 1,3 a 1,5).

## 6. Conservadorismo (o que o revisor vai cobrar)

- Participação de mercado modesta e justificada com o tamanho do mercado do dossiê (mostre a conta em `mercado.demanda`).
- Maturação de 12 a 24 meses para negócios novos; contratos públicos demoram.
- Preço igual ou abaixo do praticado pelos concorrentes do dossiê.
- Produtividade com folga para chuva (novembro a abril), deslocamento, quebra e ociosidade.
- Margem EBITDA no ano 3 acima de 35-40% é exceção e precisa de explicação. Serviços com mão de obra: 10% a 25%. Indústria leve e agro: 8% a 20%. Locação de equipamentos e serviços com ativo caro: 25% a 45%.
- Depois de pagar pró-labore de mercado. Sem "sócio trabalha de graça".

## 7. Textos

Português do Brasil, frases curtas, sem jargão e sem siglas não explicadas. Cada texto: 2 a 5 frases (até ~900 caracteres), específico para Porto Velho, com números do dossiê. Não use travessão. Não escreva "robusto", "sinergia", "alavancar" e semelhantes.

- `descricao.modelo`: quem paga, pelo quê e como a empresa ganha dinheiro. `problema`: a dor do cliente. `publico`: quem são e quantos são. `produtos`: lista de serviços/produtos com preços. `diferenciais`: por que estes cinco sócios ganhariam. `expansao`: próximos passos se der certo.
- `mercado.porque_pvh`, `demanda` (tamanho do mercado com conta e fonte; a fatia que o caso assume), `clientes`, `concorrentes` (nomes reais do dossiê e como competir), `barreiras` (licenças, capital, técnica, relacionamento), `riscos_comerciais`.
- `operacao`: estrutura física (alugada), equipamentos e veículos, sistemas e automação (onde IA e dados ajudam de verdade), fornecedores, o que cada sócio faz, especialistas a contratar (responsável técnico, conselho), e por que a operação é simples ou difícil.
- `implantacao`: etapas com prazos, licenças e seu tempo, como conquistar os 3 a 10 primeiros clientes, parcerias, e a versão reduzida.
- `riscos`: lista de pares (risco, mitigador) concretos.

## 8. Notas qualitativas (1 a 5)

- **Complexidade** (5 = mais difícil): `regulacao` (1 sem licença especial; 3 licença sanitária/ambiental e responsável técnico; 5 autorizações federais e fiscalização pesada), `logistica` (1 sem estoque nem frota; 3 frota pequena ou estoque moderado; 5 cadeia fria, frota grande ou safra), `tecnologia` (1 serviço simples; 3 técnica especializada; 5 engenharia complexa ou biologia). A nota de equipe é automática.
- **Risco** (5 = mais arriscado): `mercado` (1 demanda contratada; 3 demanda provável com concorrentes; 5 mercado novo ou saturado), `preco` (1 preço estável; 5 commodity), `regulatorio` (1 estável; 5 depende de regra que pode mudar ou de licença incerta), `execucao` (1 simples; 5 depende de técnica rara, clima ou biologia), `concentracao` (1 centenas de clientes; 5 um ou dois clientes ou só governo).
- **Escalabilidade** (5 = melhor): `replicabilidade` (novas equipes/cidades com pouco capital), `mercado` (tamanho além de Porto Velho), `independencia` (roda sem os sócios e sem gente rara).
- **Aderência** (5 = melhor): quanto cada competência do grupo vira vantagem: `engenharia`, `juridico`, `financas` (inclui precificação), `dados_ia`, `gestao`.

Cada dimensão tem um campo `nota` com a justificativa em uma frase.
