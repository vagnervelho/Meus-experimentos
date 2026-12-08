# -*- coding: utf-8 -*-
"""Texto da aba Instrucoes (metodologia e limites do estudo)."""

INSTRUCOES = [
    ("h", "1. PARA QUE SERVE"),
    ("p", "Apoiar a decisão de cinco sócios sobre onde investir R$ 1 milhão em Porto Velho (RO). Cada aba BC é um business case completo e comparável: "
          "descrição, mercado, operação, investimento, projeção de 24 meses + anos 3 a 5, indicadores de retorno, sensibilidade, implantação e avaliação qualitativa. "
          "O Dashboard compara e ordena; o Portfolio simula combinações dentro do capital e do tempo dos sócios; a aba Sinergias mostra os grupos que podem virar uma só empresa."),
    ("h", "2. COMO USAR NA REUNIÃO"),
    ("p", "1) Dashboard: leia o comparativo e os rankings. Ajuste os pesos do ranking geral (células amarelas) ao que o grupo valoriza."),
    ("p", "2) Abra os business cases dos primeiros colocados (clique no código). O painel do topo mostra os três cenários; as seções 1 a 9 contam a história e mostram as premissas."),
    ("p", "3) Mude as premissas que vocês conhecem melhor que o estudo (células azuis em fundo amarelo): preço, volume, salários, prazo de maturação, investimento. Tudo recalcula."),
    ("p", "4) Portfolio: marque 1 nos negócios candidatos e veja se cabem no capital e no tempo dos cinco sócios, e como fica o caixa conjunto."),
    ("p", "5) Premissas: taxa de desconto por classe de risco, múltiplos de saída, probabilidades dos cenários e condições de financiamento valem para todas as abas."),
    ("h", "3. CÓDIGO DE CORES"),
    ("p", "Fonte AZUL em fundo AMARELO-CLARO: entrada editável. Fundo AMARELO FORTE: premissa-chave. Fonte PRETA: fórmula da própria aba. Fonte VERDE: fórmula que busca "
          "dado em outra aba. Fundo CINZA: totais e auxiliares (não editar). Fundo VERDE-CLARO: resultado em destaque. No Dashboard, a TIR fica verde quando supera a TMA do "
          "negócio, amarela entre o Tesouro IPCA+ e a TMA, vermelha abaixo do Tesouro. Guias: verde = saídas; amarela = premissas; azul = negócios; vermelha = checks."),
    ("h", "4. COMO CADA NEGÓCIO É MODELADO (mesmo motor em todas as abas)"),
    ("p", "Moeda constante: todos os valores estão em reais de hoje, sem inflação. As taxas (TMA, TIR, juros) são reais. A TIR nominal equivalente aparece no painel para "
          "comparar com o CDI."),
    ("p", "Tempo: 24 meses mensais e depois os anos 3, 4 e 5. O mês 0 concentra o desembolso inicial. A data de início fica na aba Premissas e define a sazonalidade."),
    ("p", "Receita = volume mensal na maturidade × fator de maturação × sazonalidade × crescimento × preço. A maturação começa no mês em que as vendas começam "
          "(antes disso há só custos), parte de um nível inicial e sobe em linha reta até 100%. Cada aba tem de 1 a 4 linhas de receita."),
    ("p", "Tributos: Simples Nacional com alíquota efetiva recalculada mês a mês pela receita dos últimos 12 meses (tabelas dos Anexos I a V na aba Premissas, com a regra do "
          "fator R para serviços intelectuais) ou alíquotas fixas sobre a receita (Lucro Presumido e atividade rural). Acima de R$ 4,8 milhões por ano o modelo aplica a "
          "alíquota 'fora do Simples' informada na aba."),
    ("p", "Custos: variáveis por unidade vendida ou por % da receita; fixos mensais com mês de início; folha com encargos e benefícios; pró-labore de mercado para cada sócio "
          "que trabalha no negócio. EBITDA = receita − tributos − custos variáveis − custos fixos − folha − pró-labore."),
    ("p", "Caixa: fluxo de caixa livre = EBITDA − IRPJ/CSLL (fora do Simples) − variação do capital de giro − investimentos. O capital de giro vem dos prazos de recebimento, "
          "estoque e pagamento; o estoque nunca fica abaixo do estoque inicial comprado no mês 0 (ele não volta ao caixa enquanto o negócio opera). Os equipamentos são "
          "recomprados automaticamente ao fim da vida útil. O saldo de caixa parte do capital de giro e da contingência aportados."),
    ("p", "Valor residual no ano 5: o maior entre liquidar os ativos (valor de revenda dos bens + capital de giro, que já inclui o estoque) e vender o negócio por um múltiplo do fluxo de caixa livre do ano 5. "
          "O múltiplo depende da classe de risco (3,0x na classe 1 até 1,0x na classe 5). O painel mostra também a TIR sem valor residual."),
    ("p", "Taxa de desconto (TMA): juro real do Tesouro IPCA+ mais um prêmio pela classe de risco do negócio (5 a 15 pontos). A classe vem da média das cinco notas de risco "
          "da seção 9 de cada aba. Negócio mais arriscado precisa render mais para ter VPL positivo."),
    ("p", "Financiamento: opcional. O padrão é capital próprio. Na aba Premissas dá para testar o FNO em todas as abas de uma vez; cada aba também aceita um percentual próprio. "
          "A dívida é tratada em termos reais, com carência e amortização constante."),
    ("h", "5. INDICADORES"),
    ("p", "VPL e TIR: funções XNPV e XIRR sobre o fluxo de caixa livre com datas (mês a mês até o mês 24 e no fim de cada ano depois). Payback simples e descontado: meses "
          "até o fluxo acumulado ficar positivo, sem valor residual. ROI de 5 anos: caixa gerado menos o desembolso, sobre o investimento total. ROIC do ano 3: EBIT após "
          "tributos sobre o capital investido. Ponto de equilíbrio: custos fixos, folha e pró-labore divididos pela margem de contribuição. Autofinanciamento: quantas "
          "vezes o caixa de um ano paga o desembolso inicial."),
    ("p", "Lucro não é caixa: o lucro líquido desconta depreciação e juros, mas ignora o dinheiro preso em clientes e estoques e as compras de equipamentos. As decisões "
          "devem olhar o fluxo de caixa livre e o saldo de caixa."),
    ("p", "Remuneração dos sócios: pró-labore é o salário de mercado de quem trabalha no negócio e já está nos custos. A distribuição de lucros sai do caixa que sobra acima "
          "do capital de giro (linha do resumo anual de cada aba). Quem só investe recebe apenas distribuição."),
    ("h", "6. CENÁRIOS E SENSIBILIDADE"),
    ("p", "Cada aba tem três cenários completos (pessimista, base e otimista) que mudam volume, preço, custos variáveis, custos fixos, investimento, atraso no início das "
          "vendas e duração da maturação. Os multiplicadores são próprios de cada negócio e estão justificados na seção 7. O VPL esperado pondera os três (25%, 50% e 25%)."),
    ("p", "Como ler o cenário pessimista: ele piora tudo ao mesmo tempo e supõe reação só parcial da gestão. Metade da folha de funcionários acompanha a "
          "queda de volume (parâmetro 'Reação da gestão' na aba Premissas: 0% = a empresa contrata pelo plano mesmo vendendo menos; 100% = a folha varia na "
          "proporção do volume). Pró-labore, aluguel e demais custos fixos não se ajustam. Em negócios com margem de 10% a 20%, receita 30% menor com corte "
          "parcial de custos ainda dá prejuízo; por isso quase todos os pessimistas são negativos. Use esse cenário como teste de sobrevivência e para "
          "combinar o gatilho de parada: a exposição máxima de caixa mostra quanto se perde sem encerrar a operação. No otimista vale o inverso: metade "
          "do volume adicional pede equipe adicional."),
    ("p", "O tornado piora uma variável por vez em 10% (ou atrasa 3 meses) e mede a perda de VPL: mostra qual premissa merece mais validação em campo."),
    ("h", "7. RANKING GERAL"),
    ("p", "Em cada critério o negócio recebe uma nota de 0 a 1 pela posição relativa entre todos os negócios: (n − posição) ÷ (n − 1). Quem não atinge o "
          "mínimo do critério recebe zero nele: TIR abaixo do Tesouro IPCA+, VPL esperado negativo, ponto de equilíbrio acima de 100% da receita, sem "
          "payback em 60 meses ou caixa acumulado negativo. A nota geral é a média ponderada pelos pesos do Dashboard: TIR base 20%, VPL esperado sobre "
          "o investimento 15%, margem de segurança (ponto de equilíbrio) 15%, payback simples 10%, caixa acumulado 10%, risco 10%, complexidade 5%, "
          "escalabilidade 10% e aderência às competências 5%. Pesos e mínimos são editáveis. A TIR do cenário pessimista não entra na nota porque ela "
          "deixa de existir quando o fluxo nunca fica positivo; ela aparece no comparativo e em um ranking próprio."),
    ("h", "8. COMO A PESQUISA FOI FEITA"),
    ("p", "Etapa 1 (pesquisa e triagem): 65 ideias avaliadas em oito dossiês temáticos; cada uma recebeu veredito FORTE, MÉDIO ou FRACO (aba Longlist). Etapa 2: as "
          "aprovadas e algumas referências (gado e imóvel para aluguel) viraram business cases."),
    ("p", "Dados oficiais baixados por API em 07/12/2026: IBGE (pecuária, lavouras, extrativismo, Censo Agropecuário 2017, Censo 2022, PIB municipal, cadastro de empresas, "
          "frota de veículos) e Banco Central (crédito rural por município, Selic, IPCA). Pesquisa de mercado em fontes abertas: órgãos estaduais e municipais, licitações "
          "publicadas, ANEEL, associações setoriais, imprensa local e nacional, anúncios e tabelas de preços. Os dossiês completos, com todas as fontes, estão na pasta "
          "'pesquisa' do repositório."),
    ("p", "Cada premissa das abas traz a origem na coluna de observação. 'ESTIMATIVA' ou 'premissa' significa conta própria, sem dado público. Números de franqueadoras e "
          "vendedores foram tratados como otimistas. Concorrentes citados são os encontrados na pesquisa; a lista não é exaustiva."),
    ("h", "9. LIMITES (leia antes de decidir)"),
    ("p", "As buscas na web tiveram cota limitada e a maioria dos sites não pôde ser aberta na íntegra: vários números vêm de trechos de resultados de busca. Preços locais "
          "sem fonte publicada foram estimados e estão marcados. Antes de investir, validem em campo, para os finalistas: preço praticado, três a cinco clientes dispostos a "
          "contratar, concorrentes reais, licenças e seus prazos, e cotação firme dos equipamentos."),
    ("p", "Simplificações do modelo: anos 3 a 5 anuais; receita anual como base do Simples nesses anos; juros do financiamento pela média do saldo; perdas e inadimplência "
          "como percentuais fixos; sem imposto sobre ganho na venda do negócio; sem correção monetária. O pró-labore de mercado é cobrado em cada negócio mesmo quando o mesmo "
          "sócio atende a mais de um (no Portfolio isso deixa o conjunto conservador)."),
    ("h", "10. COMO REGERAR OU AUDITAR"),
    ("p", "A planilha é produzida por código (pasta 'gerador'): um arquivo por negócio em 'gerador/casos'. O arquivo 'motor.py' refaz todos os cálculos em Python e "
          "'verificar.py' compara a planilha recalculada com esse motor, célula a célula. Mudanças de premissa se fazem no Excel; mudanças de estrutura, no código."),
]
