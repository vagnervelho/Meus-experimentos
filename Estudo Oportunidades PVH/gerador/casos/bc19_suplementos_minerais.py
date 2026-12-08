# -*- coding: utf-8 -*-
"""BC19 - Fábrica de suplementos minerais e proteinados para bovinos. Dossiê: pesquisa/03_producao_agroindustria.md, seção 1."""

CASO = dict(
    cod="BC19", aba="BC19_Suplementos_Minerais",
    nome="Fábrica de suplementos minerais e proteinados para bovinos (300 t por mês, crescendo para 360)",
    segmento="Agroindústria",
    resumo="Mistura e ensaca sal mineral e proteinado em Porto Velho para venda direta ao pecuarista. Não atrativo: margem fina, TIR negativa e R$ 3,2 milhões de capital próprio.",
    descricao=dict(
        modelo="A fábrica compra fosfato bicálcico, sal, ureia, farelos e microminerais, mistura em lotes de 2 toneladas, ensaca em sacos de 30 kg e vende direto ao "
               "pecuarista do norte de Rondônia, com entrega na fazenda. Ganha a diferença entre o preço de venda (R$ 2.900 por tonelada no caso-base) e a matéria-prima, "
               "que leva 80% desse preço. Sobram R$ 580 por tonelada para pagar frete, inadimplência, equipe, vendedores e impostos. É um negócio de volume: o equilíbrio "
               "operacional deste modelo fica perto de 280 toneladas por mês, e não nas 180 do dossiê, porque aqui entram encargos de 68% sobre a folha, pró-labore de "
               "mercado e custo de campo dos vendedores. No cenário base o caso não paga o custo de capital.",
        problema="O pecuarista de Porto Velho compra suplemento de marcas de fora, fabricado em Ji-Paraná (370 km), em Mato Grosso ou no Centro-Sul, por meio de revendas. "
                 "Paga frete e margem do revendedor, recebe pouca visita técnica e corre risco de falta de produto quando o fosfato escasseia, como alertou a federação "
                 "da agricultura de Mato Grosso em maio de 2026. Muita fazenda suplementa abaixo do recomendado: o dossiê estima 18 kg por cabeça por ano, contra 22 a "
                 "29 kg em quem faz direito.",
        publico="Pecuaristas de corte e de leite de Porto Velho (1.678.295 cabeças, IBGE 2025) e do norte do estado (6,66 milhões de cabeças). O cliente-alvo é a fazenda "
                "de 500 a 3.000 cabeças, que compra de 1 a 5 toneladas por mês e decide por preço, prazo e confiança no vendedor. Para vender 300 toneladas por mês são "
                "precisos cerca de 150 a 200 clientes ativos (ESTIMATIVA: 1,5 tonelada por mês para cada mil cabeças).",
        produtos="Sal mineral em saco de 30 kg (anúncios em Goiânia: R$ 75 o saco, ou R$ 2,50 por kg); suplementos proteinados e de engorda para a seca (R$ 90 a R$ 100 o "
                 "saco, ou R$ 3,00 a R$ 3,33 por kg); ração de semiconfinamento sob encomenda. O caso usa preço médio de R$ 2,90 por kg, meio da faixa. Preço em Rondônia "
                 "não foi encontrado na pesquisa e precisa ser levantado nas revendas.",
        diferenciais="Frete menor que o das marcas de fora e entrega em poucos dias com caminhão próprio. Preço e prazo definidos por dados: custo de fórmula atualizado a "
                     "cada compra de fosfato, limite de crédito por cliente e cobrança organizada, que é onde fábrica pequena costuma perder dinheiro. Advogados do grupo "
                     "cuidam do registro, do enquadramento no ICMS e das garantias da venda a prazo. O grupo não tem vendedor de campo nem técnico do setor: essa é a "
                     "fraqueza apontada no dossiê.",
        expansao="Passar de 400 toneladas por mês, escala em que o dossiê vê margem de 5% da receita; abrir Ariquemes, Humaitá e o sul do Amazonas; lançar ração para leite "
                 "e para peixe. Cada passo exige mais capital de giro: cada 100 toneladas a mais por mês prendem cerca de R$ 440 mil em estoque e contas a receber.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho tem o maior rebanho do estado (1,68 milhão de cabeças) e o norte de Rondônia soma 6,66 milhões. A pesquisa não encontrou fábrica de "
                   "suplementos em Porto Velho nem em Ariquemes: o produto vem de Ji-Paraná, de Mato Grosso e do Centro-Sul. A lista oficial de fábricas registradas no "
                   "Ministério da Agricultura não foi lida e é a checagem que falta antes de qualquer decisão.",
        demanda="ESTIMATIVA do dossiê, com confiança baixa: 1.678.295 cabeças × 18 kg por ano = 30,2 mil toneladas por ano em Porto Velho (2.500 toneladas por mês), cerca "
                "de R$ 90 milhões por ano a R$ 3,00 por kg. No norte do estado, 120 mil toneladas e R$ 360 milhões por ano. O caso-base assume 300 toneladas por mês depois "
                "de 20 meses de vendas: 12% do consumo estimado de Porto Velho ou 3% do norte do estado. É uma fatia alta para uma marca nova contra marcas nacionais.",
        clientes="Fazendas de cria, recria e engorda e produtores de leite. Compram todo mês, com mais proteinado na seca (junho a outubro). Pedem prazo: 30 a 45 dias é o "
                 "comum e há venda para pagar na venda dos bois. Quem decide é o dono ou o gerente da fazenda, depois de ouvir o vendedor técnico que visita a propriedade. "
                 "Revendas agropecuárias podem ser canal, mas ficam com parte da margem.",
        concorrentes="Bigsal, de Ji-Paraná, com cerca de 200 funcionários, comprada pela Nutreco em 2021 e integrada à Trouw Nutrition. Cargill, com fábrica em Primavera "
                     "do Leste (MT) declarada para atender Rondônia. Sal Boi Forte, citada em acórdão tributário de Rondônia (cidade não identificada). DSM/Tortuga, "
                     "Matsuda, Premix e Connan vendem por revendas (informação não verificada). Todos têm marca, crédito ao cliente e equipe de campo. Competir com frete "
                     "menor, entrega rápida e visita técnica, sem guerra de preço.",
        barreiras="Registro do estabelecimento e dos produtos no Ministério da Agricultura, boas práticas de fabricação, responsável técnico (zootecnista, veterinário ou "
                  "agrônomo) e rótulo com níveis de garantia. O decreto de alimentação animal teria mudado em 2024 e precisa ser conferido. A barreira real é dinheiro: o "
                  "pecuarista compra a prazo e o fosfato se compra em carga fechada. O caso prende cerca de R$ 1,3 milhão em estoque e contas a receber na maturidade.",
        riscos_comerciais="A margem bruta de 20% é estimativa não verificada do dossiê: se a matéria-prima levar 82% do preço em vez de 80%, o caso perde cerca de R$ 210 mil "
                          "por ano. Cada 1% a menos no preço, sem queda igual no fosfato, tira outros R$ 100 mil por ano. O fosfato bicálcico está em alta e o comprador "
                          "pequeno paga mais caro. As marcas nacionais podem baixar preço ou alongar prazo para defender a praça. Inadimplência acima de 1,5% consome o "
                          "pouco resultado que sobra.",
    ),
    fontes=[
        ("IBGE, Pesquisa da Pecuária Municipal 2025: 1.678.295 bovinos em Porto Velho, 6.664.190 no norte de Rondônia e 17.089.633 no estado",
         "https://sidra.ibge.gov.br", "alta"),
        ("Nutreco compra a Bigsal, de Ji-Paraná (RO), em 01/07/2021: cerca de 200 funcionários, integrada à Trouw Nutrition",
         "https://nutreco.com/en/news/nutreco-acquires-brazilian-animal-nutrition-company-bigsal-expanding-its-presence-in-northern-brazil", "alta"),
        ("Cargill inaugura fábrica de suplementos minerais em Primavera do Leste (MT), declarada para atender também Rondônia, Acre e sul do Pará",
         "https://agfeed.com.br/negocios/cargill-inaugura-planta-em-mt-e-acelera-presenca-no-mercado-de-suplementos-minerais-para-pecuaria", "média"),
        ("MF Rural, anúncios de 2026 em Goiânia: sal mineral em saco de 30 kg a R$ 75; suplementos de corte a R$ 90 e R$ 100 o saco (R$ 2,50 a R$ 3,33 por kg)",
         "https://www.mfrural.com.br/busca/sais-minerais", "baixa"),
        ("Famato (29/05/2026): alerta de risco de falta de sal mineral por escassez de fosfato bicálcico e alta de custos",
         "https://cnabrasil.org.br/noticias/famato-alerta-para-risco-de-falta-de-sal-mineral-e-alta-dos-custos-da-pecuaria-em-mt", "alta"),
        ("Scot Consultoria, carta de insumos de 2026: fósforo mais caro",
         "https://www.scotconsultoria.com.br/cartas/I/2026/271/Carta_Insumos_Fosforo_mais_caro_EN.html", "média"),
        ("Tribunal tributário de Rondônia, acórdão de 2025 (Sal Boi Forte): só o sal mineralizado tem isenção de ICMS como suplemento; sal comum não",
         "https://tate.sefin.ro.gov.br/storage/2025/10/20252700100100.pdf", "média"),
        ("Ministério da Agricultura: lista de estabelecimentos registrados de alimentação animal (existe, mas não foi lida; checagem pendente)",
         "https://www.gov.br/agricultura/pt-br/assuntos/insumos-agropecuarios/insumos-pecuarios/alimentacao-animal/listas-estabelecimentos-registrados/topico-5-a.pdf", "média"),
        ("Dossiê de pesquisa do estudo (arquivo 03, seção 1): conta de mercado, investimento de R$ 1,6 milhão, custos e equilíbrio (estimativas não verificadas)", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Galpão alugado de 800 m² (R$ 12 por m², R$ 9.600 por mês) em área industrial com acesso para carreta, de preferência perto da BR-364. Baias para "
                  "matéria-prima, área de mistura e ensaque, depósito de produto acabado e escritório. Os sócios não compram imóvel: a adequação custa R$ 120 mil.",
        equipamentos="Misturador de 2 toneladas, moega, elevador, ensacadeira com balança e costuradora (R$ 350 mil, valor do dossiê a confirmar por cotação), empilhadeira "
                     "usada (R$ 90 mil) e caminhão truck usado para entrega (R$ 280 mil). A linha faz cerca de 500 toneladas por mês em um turno (ESTIMATIVA), acima do "
                     "volume do caso: o limite é a venda e o capital de giro, não a máquina.",
        sistemas="Sistema de gestão com estoque, custo de fórmula e nota fiscal; cadastro de clientes com rebanho, consumo esperado e data da próxima compra; painel de "
                 "crédito com limite por cliente e atraso por vendedor. Planilha de formulação de custo mínimo, refeita a cada compra de fosfato. Dados e IA ajudam em três "
                 "pontos: previsão de recompra, limite de crédito e rota de entrega.",
        fornecedores="Fosfato bicálcico, sal, enxofre e microminerais vêm de fora do estado em carga fechada (origens e preços a confirmar por cotação). Ureia, milho e farelo "
                     "de soja podem vir de Rondônia e de Mato Grosso. Sacaria impressa vem de fabricante de fora. O preço do fosfato posto em Porto Velho é lacuna da "
                     "pesquisa. Comprador pequeno tem pouco prazo: o caso usa 20 dias.",
        papel_socios="Um sócio como gestor geral e comercial: meio período na implantação e tempo integral a partir da primeira venda, porque compra de matéria-prima, visita "
                     "a clientes grandes e cobrança não se delegam no começo. Um sócio em meio período no financeiro, no crédito ao cliente e na precificação. Advogados do "
                     "grupo cuidam do registro, do ICMS e das garantias. Os demais sócios não entram na operação.",
        especialistas="Responsável técnico (zootecnista ou veterinário) contratado por R$ 5.000 por mês para formular, assinar rótulos e responder ao Ministério da "
                      "Agricultura. Encarregado de produção com experiência em fábrica de ração. Vendedores técnicos com carteira de pecuaristas na região: é a contratação "
                      "mais difícil e a que decide o caso. O dossiê recomenda um sócio-operador vindo do setor.",
        complexidade="Média para alta. Misturar e ensacar é simples, mas erro de dosagem de ureia mata gado e gera indenização. O difícil é comercial e financeiro: vender "
                     "300 toneladas por mês contra marcas conhecidas, dar prazo sem levar calote e comprar fosfato bem. As entregas dependem de estradas de terra, piores "
                     "de novembro a abril.",
    ),
    pessoal=[
        ("Encarregado de produção", 1, 3200, 5, "ESTIMATIVA; entra um mês antes para montar a linha e as boas práticas"),
        ("Operadores de mistura e ensaque", 2, 1900, 6, "Auxiliar em Rondônia ganha R$ 1.741 (CAGED, jan/2026); paga-se um pouco acima"),
        ("Operador de mistura e ensaque (terceiro)", 1, 1900, 13, "Quando o volume passar de 120 t por mês"),
        ("Operador de mistura e ensaque (quarto)", 1, 1900, 37, "Crescimento do ano 4"),
        ("Operador de empilhadeira e almoxarife", 1, 2300, 6, "ESTIMATIVA"),
        ("Motorista de caminhão", 1, 2780, 6, "CAGED Rondônia, mar/2026"),
        ("Vendedor técnico 1", 1, 3500, 5, "Dossiê: R$ 80 mil por ano com encargos; inclui a parte variável média"),
        ("Vendedor técnico 2", 1, 3500, 10, "Dossiê: 100 t por mês por vendedor"),
        ("Vendedor técnico 3", 1, 3500, 17, ""),
        ("Auxiliar administrativo (faturamento e cobrança)", 1, 2200, 6, "ESTIMATIVA"),
    ],
    socios=[
        ("Gestor geral e comercial (implantação)", 1, 8000, 0.5, 1, "Meio período até o registro sair"),
        ("Gestor geral e comercial (complemento para tempo integral)", 1, 8000, 0.5, 6, "O mesmo sócio passa a tempo integral na primeira venda"),
        ("Financeiro, crédito ao cliente e precificação", 1, 6500, 0.5, 5, "Meio período"),
    ],
    encargos=0.68, beneficio=500, encargo_prolabore=0.20,
    investimento=[
        ("Equipamentos e máquinas", "Misturador de 2 t, moega, elevador, ensacadeira e balanças", 350000, 0, 10, 0.30, "Dossiê (não verificado): pedir cotação a dois fabricantes"),
        ("Equipamentos e máquinas", "Frete e montagem da linha em Porto Velho", 30000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Empilhadeira usada", 90000, 0, 7, 0.30, "Dossiê"),
        ("Equipamentos e máquinas", "Paletes, estantes, ferramentas e equipamentos de proteção", 20000, 0, 5, 0.10, "ESTIMATIVA"),
        ("Instalações e obras", "Adequação do galpão alugado (piso, baias, elétrica, exaustão de pó)", 120000, 0, 10, 0.0, "Dossiê"),
        ("Veículos", "Caminhão truck usado para entrega", "={truck}", 0, 5, 0.45, "Dossiê; entra no pacote financiado e chega perto da primeira venda"),
        ("Tecnologia e sistemas", "Sistema de gestão, nota fiscal, cadastro de clientes e painel de crédito", 20000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Estoque inicial", "Primeiras cargas fechadas de fosfato, sal, ureia e sacaria", 100000, 0, 0, 0.5, "ESTIMATIVA: cerca de 45 t; o lote mínimo de compra é a carga fechada"),
        ("Licenças e pré-operacional", "Registro no Ministério da Agricultura, projeto, licenças, marca e rótulos", 40000, 0, 0, 0.0, "Dossiê"),
        ("Marketing de lançamento", "Dias de campo, amostras e material da marca", 25000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=2600000, contingencia_pct=0.10, fin_pct=0.6,
    mvp=dict(valor=400000, texto="Vender 40 a 60 toneladas por mês com marca própria fabricada por encomenda em fábrica já registrada, ou como distribuidor de uma marca sem "
                               "representante em Porto Velho, com um vendedor técnico e frete terceirizado, por 9 a 12 meses. Testa preço, prazo, inadimplência e recompra "
                               "antes de comprar o misturador. ESTIMATIVA: R$ 250 mil de giro, R$ 100 mil de equipe e R$ 50 mil de marca e registro."),
    drivers=[
        ("ton_mes", "Vendas na maturidade", "t/mês", 300, "Meio da faixa do dossiê (200 a 400 t por mês); o dossiê só vê margem acima de 300 a 400", "int", True),
        ("preco_t", "Preço médio de venda por tonelada", "R$/t", 2900, "Meio da faixa de anúncios de Goiânia (R$ 2.500 a R$ 3.333; MF Rural 2026). Preço em Rondônia não encontrado. VALIDAR", "brl", True),
        ("custo_mp_t", "Matéria-prima e sacaria por tonelada", "R$/t", 2320, "Dossiê: 80% do preço (não verificado) = 0,80 × R$ 2.900. Fosfato bicálcico é o maior item. VALIDAR com cotação", "brl", True),
        ("mp_pct", "Matéria-prima e sacaria como parcela do preço (derivado)", "%", "={custo_mp_t}/{preco_t}", "Dossiê: 80%", "pct"),
        ("frete_pct", "Frete de entrega (% da receita)", "%", 0.03, "Dossiê: 3%. Conferência: caminhão de 14 t, 300 km ida e volta a R$ 3,70 por km = R$ 79 por t", "pct"),
        ("inad_pct", "Inadimplência (% da receita)", "%", 0.015, "Dossiê: 1,5%", "pct2"),
        ("margem_t", "Margem bruta por tonelada (derivado)", "R$/t", "={preco_t}-{custo_mp_t}", "Preço menos matéria-prima e sacaria", "brl"),
        ("sacos_mes", "Sacos de 30 kg por mês (derivado)", "sacos", "={ton_mes}*1000/30", "", "int"),
        ("rebanho", "Rebanho bovino de Porto Velho", "cabeças", 1678295, "IBGE 2025", "int"),
        ("kg_cab", "Consumo efetivo de suplemento por cabeça por ano", "kg", 18, "Dossiê: estimativa com desconto por baixa adoção (recomendado: 22 a 29 kg)", "int"),
        ("mercado_t", "Consumo estimado de Porto Velho (derivado)", "t/mês", "={rebanho}*{kg_cab}/1000/12", "Confiança baixa", "int"),
        ("fatia", "Vendas como parcela do consumo de Porto Velho (derivado)", "%", "={ton_mes}/{mercado_t}", "No norte do estado (6,66 milhões de cabeças) a parcela é de 3%", "pct"),
        ("capacidade", "Capacidade da linha em um turno", "t/mês", 500, "ESTIMATIVA: ensaque manual de cerca de 24 t por dia × 21 dias; o misturador de 2 t faz mais", "int"),
        ("campo", "Custo de campo por vendedor (combustível e diárias)", "R$/mês", 2500, "ESTIMATIVA: 2.500 km por mês em veículo próprio com reembolso", "brl"),
        ("truck", "Caminhão truck usado", "R$", 280000, "Dossiê (não verificado)", "brl"),
    ],
    receitas=[
        ("Suplementos minerais, proteinados e rações de semiconfinamento", "t/mês", "={ton_mes}", "={preco_t}"),
    ],
    cvar=[
        ("Matéria-prima e sacaria", "vol1", "={custo_mp_t}", 1, "Dossiê: 80% do preço (não verificado). Lançada em R$ por tonelada para o teste de preço e de custo aparecer inteiro"),
        ("Frete de entrega (diesel, pneus, manutenção e frete de terceiros)", "rec", "={frete_pct}", 0, "Dossiê: 3% da receita"),
        ("Inadimplência", "rec", "={inad_pct}", 0, "Dossiê: 1,5% da receita"),
    ],
    fixos=[
        ("Aluguel do galpão (800 m²)", 9600, 1, "Dossiê: 800 m² × R$ 12"),
        ("Responsável técnico (zootecnista ou veterinário, por contrato)", 5000, 3, "Dossiê: R$ 60 mil por ano; exigido já no pedido de registro"),
        ("Energia e manutenção da linha", 5000, 6, "Dossiê: R$ 60 mil por ano"),
        ("Contabilidade (Lucro Real), sistema de gestão e telefonia", 3500, 1, "ESTIMATIVA"),
        ("Seguros (estoque, caminhão e responsabilidade civil do produto)", 2500, 5, "ESTIMATIVA"),
        ("Análises de laboratório (matéria-prima e níveis de garantia)", 1200, 6, "ESTIMATIVA"),
        ("Marketing, dias de campo e amostras", 2500, 5, "ESTIMATIVA"),
        ("Custo de campo do vendedor 1", "={campo}", 5, "ESTIMATIVA"),
        ("Custo de campo do vendedor 2", "={campo}", 10, "ESTIMATIVA"),
        ("Custo de campo do vendedor 3", "={campo}", 17, "ESTIMATIVA"),
        ("Taxas, licenças anuais e despesas gerais", 1000, 1, "ESTIMATIVA"),
    ],
    tributos=dict(regime=2, aliq_receita=0.03, irpj_csll=0.01,
                  nota="Receita acima de R$ 4,8 milhões por ano: fora do Simples. O caso assume Lucro Real, melhor que o Presumido quando a margem é fina: PIS e Cofins de "
                       "9,25% com crédito sobre insumos, cerca de 3% da receita, e imposto de renda e contribuição social perto de 1% da receita. Total de 4%, igual ao do "
                       "dossiê (não verificado). No Lucro Presumido seriam 5,93% (3,65% + 2,28%). ICMS: assume-se isenção na venda interna de suplemento mineral, tema do "
                       "acórdão do tribunal tributário de Rondônia; sal comum não tem. Encargos de 68% sobre a folha."),
    ncg=dict(pmr=38, pme=30, pmp=20,
             nota="Dossiê: recebíveis de 30 a 45 dias (usa-se 38) e um mês de estoque de matéria-prima, que vem de fora do estado. Fornecedor dá cerca de 20 dias a "
                  "comprador pequeno (ESTIMATIVA)."),
    maturacao=dict(inicio=6, meses=20, nivel_inicial=0.10, crescimento=(1.0, 1.10, 1.20),
                   nota="Meses 1 a 5: obra, montagem e registro no Ministério da Agricultura. Primeira venda no mês 6 (agosto de 2027, na seca). A carteira cresce fazenda a "
                        "fazenda: 20 meses até 300 t por mês. Anos 4 e 5: 330 e 360 t por mês com um operador a mais; a linha comporta 500 t. Sazonalidade é ESTIMATIVA: "
                        "mais proteinado na seca, de junho a outubro."),
    sazonalidade=[0.92, 0.92, 0.92, 0.94, 1.00, 1.08, 1.12, 1.12, 1.10, 1.04, 0.96, 0.88],
    cenarios=dict(
        P=dict(vol=0.72, preco=0.96, cvar=1.04, fixo=1.06, capex=1.15, atraso=4, dur=1.3),
        O=dict(vol=1.20, preco=1.02, cvar=0.98, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Mercado disputado e produto parecido com commodity. Preço e fosfato andam juntos: o que varia é a margem entre os dois. Por isso o pessimista não "
                      "usa preço 10% menor com custo 8% maior, que daria margem bruta de 4% e fecharia a fábrica. Usa preço 4% menor e matéria-prima 4% mais cara: margem "
                      "bruta de 13% (R$ 371 por tonelada contra R$ 580). O volume fica em 72% (216 t por mês), o registro atrasa 4 meses e a maturação alonga 30%. O "
                      "otimista vende 20% a mais com margem bruta de 23% (R$ 684 por tonelada): fosfato estável e marca aceita.",
    ),
    implantacao=dict(
        etapas="Antes de tudo: ler a lista de fábricas registradas no Ministério da Agricultura, levantar o preço do saco em 10 revendas e cotar fosfato posto em Porto "
               "Velho. Mês 0: abrir a empresa, alugar o galpão, encomendar a linha e contratar o responsável técnico. Meses 1 a 3: obra, montagem e manual de boas "
               "práticas. Meses 3 a 5: pedido de registro, vistoria e registro dos produtos; primeiro vendedor em campo no mês 5. Mês 6: primeira venda. Vendedores 2 e 3 "
               "entram nos meses 10 e 17.",
        prazo="Cerca de 6 meses entre a decisão e a primeira nota fiscal. O gargalo é o registro do estabelecimento e dos produtos no Ministério da Agricultura, que só "
              "anda com a fábrica montada (prazo de 2 a 3 meses é ESTIMATIVA). Depois, 20 meses para chegar a 300 toneladas por mês. No cenário base o resultado "
              "operacional só fica positivo no terceiro ano e o caixa cai até o fim do quinto, por causa do giro que o crescimento pede e das parcelas do "
              "financiamento. O caso pede R$ 3,8 milhões: R$ 1,1 milhão em fábrica e caminhão, "
              "R$ 0,1 milhão de contingência e R$ 2,6 milhões de giro (prejuízo até o equilíbrio, estoque, contas a receber e parcelas do financiamento).",
        primeiros_clientes="Lista de 300 fazendas de Porto Velho, Candeias do Jamari e distritos da BR-364, montada com o sindicato rural e com indicações de veterinários. "
                           "Dia de campo com pesagem em duas ou três fazendas conhecidas. Oferta de entrada: entrega em 48 horas, visita técnica mensal e prazo de 30 dias "
                           "com limite de crédito pequeno, que cresce com o histórico de pagamento.",
        parcerias="Veterinários e zootecnistas autônomos (indicação), sindicato rural, leiloeiras e frigoríficos da região, revendas agropecuárias nas cidades onde o "
                  "vendedor não chega, e Banco da Amazônia para financiar as máquinas pelo Fundo Constitucional do Norte (FNO).",
        mvp="Não montar a fábrica de início. Rodar 9 a 12 meses com produto feito por encomenda ou como distribuidor, com R$ 400 mil. Só seguir se aparecerem três "
            "condições: margem bruta acima de 22%, inadimplência abaixo de 1,5% e carteira de pelo menos 60 toneladas por mês com um vendedor. O caso completo NÃO "
            "PAGA o custo de capital no cenário base: TIR real de 13% negativos ao ano contra 16,7% exigidos e valor presente líquido de R$ 2,0 milhões negativos. "
            "O financiamento de 60% das máquinas e do caminhão cobre R$ 546 mil. O capital próprio vai a R$ 3,2 milhões: faltam R$ 2,2 milhões além do R$ 1 milhão "
            "do grupo. Viriam de giro bancário (desconto de duplicatas ou giro do FNO, fora do modelo), de um sócio-operador do setor ou de novo aporte.",
    ),
    riscos=[
        ("Margem bruta abaixo de 20% (fosfato em alta e compra em pequena escala)", "Cotar fosfato posto em Porto Velho antes de decidir; fórmula de custo mínimo refeita a cada compra; "
                                                                                     "tabela de preço reajustada todo mês"),
        ("Capital de giro maior que o previsto (prazo de 38 dias vira 60)", "Limite de crédito por cliente, desconto para pagamento à vista, desconto de duplicatas no banco e "
                                                                            "bloqueio de pedido para cliente em atraso"),
        ("Volume não chega a 300 t por mês contra marcas nacionais", "Contratar vendedores com carteira; testar a venda antes com produto feito por encomenda; parar se a "
                                                                     "carteira não passar de 60 t por mês por vendedor"),
        ("Inadimplência e venda a prazo de safra", "Cadastro com consulta de crédito, nota promissória ou garantia nas vendas grandes e cobrança semanal a cargo do sócio financeiro"),
        ("Erro de formulação com ureia mata gado", "Responsável técnico, pesagem conferida por dois operadores, amostra guardada de cada lote e seguro de responsabilidade civil do produto"),
        ("Registro no Ministério da Agricultura demora mais que o previsto", "Consultor de registro, protocolo com a planta pronta e equipe de produção contratada só depois da vistoria"),
        ("Já existe fábrica no norte do estado (a lista oficial não foi lida)", "Ler a lista de estabelecimentos registrados antes de qualquer gasto"),
        ("Produto enquadrado como sal comum perde a isenção de ICMS", "Parecer do advogado do grupo sobre o enquadramento de cada fórmula antes do registro"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=4, logistica=4, tecnologia=3,
                          nota="Registro federal, responsável técnico e boas práticas; insumos de fora em carga fechada, estoque alto e entrega em fazendas."),
        risco=dict(mercado=4, preco=4, regulatorio=3, execucao=3, concentracao=2,
                   nota="Marcas nacionais com crédito e equipe de campo, fosfato com preço de commodity e margem de 20% não verificada; clientes pulverizados."),
        escalabilidade=dict(replicabilidade=2, mercado=4, independencia=2,
                            nota="O mercado do norte do estado é grande (R$ 360 milhões por ano), mas cada tonelada a mais pede capital de giro e vendedor com carteira."),
        aderencia=dict(engenharia=3, juridico=3, financas=5, dados_ia=3, gestao=4,
                       nota="Precificação, crédito e cobrança são o centro do negócio; falta ao grupo gente de campo e técnico do setor."),
    ),
)
