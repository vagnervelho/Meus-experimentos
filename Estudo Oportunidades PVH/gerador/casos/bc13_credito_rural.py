# -*- coding: utf-8 -*-
"""BC13 — Projetos de crédito rural, seguro rural e consórcios. Dossiê: pesquisa/02_servicos_ao_produtor.md, seção 5; dados do Banco Central em pesquisa/00_dados_ibge_bcb.md."""

CASO = dict(
    cod="BC13", aba="BC13_Credito_Rural",
    nome="Escritório de projetos de crédito rural, seguro rural e consórcios (84 projetos por ano na maturidade)",
    segmento="Serviços ao agronegócio",
    resumo="Escritório de projetos de crédito rural por honorário, com seguro rural e consórcio. Honorário não confirmado e crédito em queda: resultado modesto, não atrativo isolado.",
    descricao=dict(
        modelo="O escritório elabora o projeto técnico que o banco exige para financiar o produtor e cobra um percentual do valor financiado: 1,25% nos projetos de "
               "investimento e 0,5% no custeio. Corrige a documentação que trava o crédito e acompanha a aplicação do dinheiro. Com o cliente na carteira, vende "
               "seguro rural e consórcio de máquinas e recebe comissão. Na maturidade são 24 projetos de investimento e 60 custeios por ano, com R$ 51 milhões "
               "financiados e R$ 345 mil de honorários.",
        problema="O produtor médio de Porto Velho perde crédito por falta de projeto, de documento e de quem acompanhe o pedido no banco. Em 2017 só 24% dos "
                 "estabelecimentos do município recebiam orientação técnica, e escritórios privados de planejamento atendiam 9 estabelecimentos. O crédito rural do "
                 "município caiu de R$ 663 milhões (2023) para R$ 254 milhões em onze meses de 2026. A causa não foi identificada: pode ser juro alto, embargo "
                 "ambiental ou inadimplência.",
        publico="Pecuaristas e produtores médios fora do Pronaf (o programa da agricultura familiar), que pagam honorário. Em 2025 foram 234 contratos e R$ 310 milhões "
                "em Porto Velho (R$ 1,32 milhão por contrato) e 1.899 contratos e R$ 1,32 bilhão em 14 municípios do norte de Rondônia, dos quais 638 de investimento. "
                "A pecuária recebe 76,6% do crédito rural do estado. O sojicultor grande não é o alvo: só 17% da área de soja teve custeio bancário.",
        produtos="Projeto de investimento (cercas, currais, pastagem, correção de solo, máquinas, compra de bovinos): 1,25% do valor financiado, R$ 6.250 em média. "
                 "Projeto de custeio pecuário e agrícola: 0,5%, R$ 3.250 em média. Seguro rural, em parceria com corretora habilitada: comissão de 15% do prêmio. "
                 "Consórcio de máquinas e veículos: 3,5% do valor da carta. Renegociação de dívidas e garantias ficam com a sociedade de advogados dos sócios, fora "
                 "deste caso.",
        diferenciais="É o tema que mais usa o que os sócios sabem: finanças, precificação, dados e contratos. Os dados abertos do Banco Central mostram, por município "
                     "e por produto, onde o crédito é tomado e ajudam a escolher clientes. O escritório enxerga primeiro o orçamento de cada investimento do produtor "
                     "e pode indicar os outros negócios do grupo: regularização ambiental, cercas e currais. Falta o agrônomo com nome nos bancos, que será contratado.",
        expansao="Chegar a 134 projetos por ano no ano 5, com o custeio renovado a cada safra. Abrir ponto de atendimento em Ariquemes ou Buritis. Montar corretora de "
                 "seguros própria. Entrar no crédito para compra de bovinos (R$ 842 milhões financiados em Rondônia em 2025). O melhor uso é como frente comercial "
                 "do escritório integrado de regularização fundiária e ambiental.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho sedia as superintendências dos bancos e tem o maior rebanho municipal do estado. O Banco da Amazônia respondeu por 36,4% do crédito "
                   "rural de Rondônia em 2025 e o Banco do Brasil por 28,8%; cooperativas como Sicoob, Cresol, CrediSIS e Sicredi fazem quase todo o resto. O setor "
                   "formal de serviços ao produtor na cidade é minúsculo: 16 empresas de apoio à agricultura e 4 de apoio à pecuária (IBGE, 2024).",
        demanda="Crédito rural em Rondônia: R$ 7,06 bilhões em 31.302 contratos em 2025 e R$ 5,11 bilhões de janeiro a novembro de 2026 (queda de 21,5% sobre o mesmo "
                "período). Porto Velho: R$ 561 milhões em 2025 e R$ 254 milhões em onze meses de 2026 (queda de 50%). ESTIMATIVA do dossiê: honorários possíveis de "
                "R$ 8 milhões por ano em 14 municípios do norte, metade disputável. O caso assume 84 projetos por ano na maturidade, 4,4% dos 1.899 contratos fora do "
                "Pronaf de 2025, e R$ 345 mil de honorários, 9% da parte disputável.",
        clientes="O pecuarista médio, que financia custeio todo ano e investimento a cada dois ou três anos. Escolhe o projetista por indicação do gerente do banco, "
                 "da revenda ou do vizinho. O honorário costuma entrar no próprio financiamento e é pago na liberação, 30 a 90 dias depois do projeto pronto. Se o "
                 "crédito é negado, o escritório não recebe.",
        concorrentes="Emater-RO, a assistência técnica do governo estadual, que faz o projeto do pequeno produtor: o governo era a origem da orientação técnica de 1.000 dos 1.231 estabelecimentos assistidos em "
                     "Porto Velho (2017). Bancos e cooperativas, que fazem o custeio simples no balcão, sem honorário. Escritórios privados de planejamento: atendiam "
                     "197 estabelecimentos no estado em 2017; a pesquisa não achou nomes nem o número atual (confirmar em campo). Corretoras de seguro: 129 empresas em "
                     "Porto Velho, de todos os ramos.",
        barreiras="Cada projeto precisa de profissional habilitado (agrônomo, veterinário ou zootecnista) com anotação de responsabilidade técnica. Os bancos precisam "
                  "aceitar o escritório. Seguro só pode ser intermediado por corretor habilitado na Susep, o órgão que fiscaliza seguros, e consórcio por "
                  "representante de administradora autorizada pelo Banco Central. A advocacia fica em sociedade separada. A barreira real é o relacionamento com "
                  "gerentes e o histórico de projetos aprovados.",
        riscos_comerciais="Os percentuais de honorário (0,5% e 1,25%) vêm de referência antiga do Manual de Crédito Rural e não foram confirmados em Rondônia. Banco e "
                          "cooperativa fazem de graça o que é simples. O volume de crédito cai desde 2023, e cai mais em Porto Velho. A taxa básica de juros de "
                          "13,75% ao ano encarece o crédito livre. O negócio depende do orçamento público do Plano Safra e do fundo constitucional do Norte.",
    ),
    fontes=[
        ("Banco Central, SICOR (registro oficial das operações de crédito rural): crédito rural em Rondônia de R$ 7,06 bilhões em 31.302 contratos (2025) e R$ 5,11 bilhões de janeiro a novembro de 2026; "
         "Porto Velho com R$ 561 milhões (2025) e R$ 254 milhões (janeiro a novembro de 2026)",
         "https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272025%27", "alta"),
        ("Banco Central, SICOR 2025 (recorte do dossiê): fora do Pronaf, 234 contratos e R$ 310 milhões em Porto Velho; 1.899 contratos e R$ 1,32 bilhão em 14 "
         "municípios do norte; Banco da Amazônia com 36,4% e Banco do Brasil com 28,8% do crédito do estado",
         "https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272025%27", "alta"),
        ("IBGE, Censo Agropecuário 2017: 24% dos estabelecimentos de Porto Velho com orientação técnica; empresas privadas de planejamento atendiam 9 no município e 197 no estado",
         "https://apisidra.ibge.gov.br/values/t/6872/n6/1100205,1100023/n3/11/v/183,9572/p/2017/c829/46302/c796/all/c12564/41145/c12771/45951?formato=json", "alta"),
        ("IBGE, cadastro de empresas 2024: 16 empresas de apoio à agricultura, 4 de apoio à pecuária e 129 corretoras de seguro em Porto Velho",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Banco Central, Manual de Crédito Rural: o trecho sobre honorários de projeto e assistência técnica não foi obtido (0,5% e 2% são referência não verificada)",
         "https://www3.bcb.gov.br/mcr/word/09021771806f44f7", "baixa"),
        ("Aegro, guia de projeto de crédito rural: exige profissional habilitado e anotação de responsabilidade técnica",
         "https://aegro.com.br/tags/elaboracao-de-projeto-de-credito-rural/", "média"),
        ("Agrolink: seguro rural subvencionado cobriu 3,3% da área cultivada do Brasil em 2025, contra meta de 11,79%",
         "https://www.agrolink.com.br/noticias/categoria/agricultura/seguro-rural-subvencionado-encolhe-e-alcanca-apenas-3-3--da-area-cultivada_517128.html", "média"),
        ("Dossiê de pesquisa do estudo (serviços ao produtor, seção 5): conta de receita e custos, percentuais não verificados e lacunas", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Sala comercial alugada de 70 m² em Porto Velho, perto das agências que atendem o produtor. Sem estoque. As visitas a fazendas são feitas com uma "
                  "picape leve.",
        equipamentos="Uma picape leve seminova, computadores, GPS, drone pequeno para vistoria e licenças de geoprocessamento. O investimento fixo fica abaixo de "
                     "R$ 200 mil.",
        sistemas="Painel de prospecção com os dados abertos do Banco Central (crédito por município, programa e produto), carteira de clientes com alerta de "
                 "vencimento de custeio e de seguro, modelos de projeto por atividade e leitura automática dos documentos do imóvel. Aqui dados e IA reduzem as "
                 "horas de escritório por projeto.",
        fornecedores="Corretora de seguros parceira, administradora de consórcio, bancos e cooperativas de crédito (que são canal, não fornecedor), cartórios e a "
                     "sociedade de advogados dos sócios.",
        papel_socios="O sócio de finanças trabalha em tempo integral como gestor e vendedor: visita gerentes, revendas e sindicatos, estrutura as operações e cuida "
                     "da carteira. Os sócios de dados montam o painel de prospecção na implantação. Os advogados atendem renegociações e garantias pela sociedade "
                     "de advogados, fora deste caso.",
        especialistas="Engenheiro agrônomo com experiência em crédito rural e trânsito nos bancos, que assina os projetos: é a contratação que decide o negócio. "
                      "Analista de crédito e documentação a partir do mês 10. No ano 4, um técnico agrícola para vistorias e laudos.",
        complexidade="Baixa. É serviço de escritório, com visitas a campo. A dificuldade é comercial: formar a carteira leva duas safras e o honorário é disputado por "
                     "quem faz de graça.",
    ),
    pessoal=[
        ("Engenheiro agrônomo responsável técnico", 1, 7500, 2, "Parâmetros do estudo: R$ 6.000 a R$ 9.726 (não verificado); o piso legal é discutido"),
        ("Analista de crédito e documentação", 1, 3500, 10, "ESTIMATIVA: sem dado local. Entra quando o volume passa de 4 projetos por mês; antes, o sócio faz a documentação"),
        ("Técnico agrícola (vistorias e laudos)", 1, 3000, 37, "Parâmetros do estudo: R$ 2.500 a R$ 3.500. Entra no ano 4, quando a carteira passa de 110 projetos por ano"),
    ],
    socios=[
        ("Gestor geral, comercial e estruturação de crédito (sócio de finanças)", 1, 8000, 1.0, 1, "Tempo integral"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Veículos", "Picape leve seminova", "={picape}", 0, 5, 0.40, "ESTIMATIVA: zero km custa de R$ 115 mil a R$ 152 mil (Fiat Strada 2026)"),
        ("Tecnologia e sistemas", "Computadores, GPS, drone de vistoria e licenças de geoprocessamento", 28000, 0, 4, 0.10, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Sistema de carteira e painel de prospecção com dados do Banco Central", 20000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Instalações e obras", "Mobiliário e adequação da sala", 15000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, registro no conselho profissional, cadastro em bancos e cooperativas, contratos de seguro e consórcio", 15000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Material, eventos em sindicatos e visitas a gerentes de banco e revendas", 15000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=365000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=150000, texto="O sócio de finanças e um agrônomo pago por projeto, sem picape nem sala própria, por duas safras de custeio (12 meses). Testa o "
                               "honorário que o produtor de fato paga, a taxa de aprovação nos bancos e se os gerentes indicam clientes."),
    drivers=[
        ("proj_inv_ano", "Projetos de investimento por ano na maturidade", "projetos/ano", 24, "ESTIMATIVA: 3,8% dos 638 contratos de investimento fora do Pronaf em 14 municípios do norte (SICOR 2025)", "int", True),
        ("valor_inv", "Valor médio do projeto de investimento", "R$", 500000, "SICOR 2025: média de R$ 549 mil no norte; reduzida porque a média estadual caiu de R$ 575 mil para R$ 530 mil em 2026", "brl"),
        ("hon_inv", "Honorário do projeto de investimento", "% do valor", 0.0125, "Dossiê: 0,5% a 2% (não verificado); meio da faixa, abaixo do 1,5% da conta do dossiê. VALIDAR", "pct2", True),
        ("proj_cust_ano", "Projetos de custeio por ano na maturidade", "projetos/ano", 60, "ESTIMATIVA: 4,8% dos 1.261 contratos de custeio e comercialização fora do Pronaf no norte (SICOR 2025)", "int", True),
        ("valor_cust", "Valor médio do custeio", "R$", 650000, "SICOR 2025: média de R$ 768 mil no norte; reduzida em 15%", "brl"),
        ("hon_cust", "Honorário do custeio", "% do valor", 0.005, "Dossiê: referência antiga do Manual de Crédito Rural (não verificada); custeio simples muitas vezes não paga. VALIDAR", "pct2", True),
        ("premio_mes", "Prêmios de seguro rural intermediados por mês", "R$/mês", 40000, "ESTIMATIVA: R$ 480 mil por ano, cerca de R$ 6,9 milhões segurados a 7%", "brl"),
        ("com_seguro", "Comissão sobre o prêmio de seguro", "%", 0.15, "Dossiê: 10% a 20% (não verificado)", "pct"),
        ("cartas_ano", "Cartas de consórcio vendidas por ano", "cartas/ano", 10, "ESTIMATIVA: R$ 2,5 milhões por ano, 3% das máquinas financiadas no norte em 2025 (R$ 76 milhões)", "int"),
        ("valor_carta", "Valor médio da carta de consórcio", "R$", 250000, "ESTIMATIVA: trator pequeno ou picape", "brl"),
        ("com_consorcio", "Comissão sobre a carta de consórcio", "%", 0.035, "Dossiê: 3% a 5%, pagos ao longo do plano (não verificado)", "pct2"),
        ("picape", "Preço de uma picape leve seminova", "R$", 95000, "ESTIMATIVA: mesmo valor do caso-modelo", "brl"),
    ],
    receitas=[
        ("Projetos de investimento", "projetos/mês", "={proj_inv_ano}/12", "={valor_inv}*{hon_inv}"),
        ("Projetos de custeio", "projetos/mês", "={proj_cust_ano}/12", "={valor_cust}*{hon_cust}"),
        ("Comissão de seguro rural", "R$ de prêmio/mês", "={premio_mes}", "={com_seguro}"),
        ("Comissão de consórcio", "cartas/mês", "={cartas_ano}/12", "={valor_carta}*{com_consorcio}"),
    ],
    cvar=[
        ("Vistoria, anotação de responsabilidade técnica e deslocamento por projeto de investimento", "vol1", 500, 0, "ESTIMATIVA"),
        ("Anotação de responsabilidade técnica e documentos por custeio", "vol2", 150, 0, "ESTIMATIVA"),
        ("Repasse à corretora de seguros parceira", "rec3", 0.40, 0, "ESTIMATIVA: a empresa atua como parceira de corretora habilitada"),
        ("Comissão de indicação (revendas, contadores, sindicatos)", "rec", 0.04, 0, "ESTIMATIVA"),
        ("Honorários não recebidos (crédito negado ou cliente inadimplente)", "rec", 0.03, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel de sala comercial (70 m²)", 2200, 1, "ESTIMATIVA"),
        ("Energia, água, internet e telefonia", 700, 1, "ESTIMATIVA"),
        ("Contabilidade, sistema de carteira e licenças de geoprocessamento", 1800, 1, "ESTIMATIVA"),
        ("Seguro, manutenção e licenciamento da picape", 1100, 2, "ESTIMATIVA: seguro de 4% do valor ao ano e R$ 800 por mês de manutenção"),
        ("Combustível das visitas a agências, revendas e sindicatos", 800, 2, "ESTIMATIVA"),
        ("Marketing, eventos e visitas", 1500, 2, "ESTIMATIVA"),
        ("Anuidades do conselho profissional, certificações e treinamentos", 500, 2, "ESTIMATIVA"),
        ("Seguro de responsabilidade civil profissional", 400, 2, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=6, aliq_excesso=0.17,
                  nota="Consultoria agronômica e intermediação no Simples Nacional. A folha com pró-labore passa de 28% da receita, o que leva a consultoria ao "
                       "Anexo III. Com R$ 500 mil a R$ 800 mil por ano a alíquota efetiva fica entre 10% e 12%."),
    ncg=dict(pmr=60, pme=0, pmp=0, nota="O honorário é pago na liberação do crédito, 30 a 90 dias depois do projeto pronto; a comissão de consórcio entra ao longo do plano."),
    maturacao=dict(inicio=3, meses=18, nivel_inicial=0.10, crescimento=(1.2, 1.4, 1.6),
                   nota="Meses 1 e 2: abertura e cadastro nos bancos. A carteira leva duas safras para se formar (18 meses). Nos anos 3 a 5 o custeio se renova e a "
                        "carteira acumula: 101, 118 e 134 projetos por ano, com o mesmo agrônomo e, a partir do ano 4, mais um técnico. O dossiê supõe crescimento maior (310 projetos "
                        "no ano 4), que este caso não adota porque o crédito está em queda."),
    sazonalidade=[0.8, 0.8, 0.9, 0.9, 0.9, 0.9, 1.3, 1.3, 1.3, 1.2, 0.9, 0.8],
    cenarios=dict(
        P=dict(vol=0.70, preco=0.85, cvar=1.05, fixo=1.06, capex=1.10, atraso=3, dur=1.4),
        O=dict(vol=1.20, preco=1.15, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="A maior incerteza é o honorário, que a pesquisa não confirmou: o pessimista usa 1,06% no investimento e 0,43% no custeio, e o otimista 1,44% "
                      "e 0,58%, perto da conta do dossiê. O volume pessimista (59 projetos por ano) reflete a queda do crédito rural, que em Porto Velho chegou a "
                      "50% em 2026; a carteira demora 40% mais para se formar e começa 3 meses depois.",
    ),
    implantacao=dict(
        etapas="Mês 0: abrir a empresa, contratar o agrônomo e visitar o Banco da Amazônia, o Banco do Brasil e as cooperativas para saber quem são os projetistas e "
               "quanto cobram. Meses 1 e 2: cadastro nos bancos, parceria com corretora e administradora de consórcio, painel de prospecção. Mês 3: primeiros "
               "projetos. Julho de 2027: primeira safra de custeio com o Plano Safra novo. Meses 3 a 20: formar a carteira.",
        prazo="Cerca de 90 dias até o primeiro projeto entregue e mais 30 a 90 dias até o primeiro honorário, pago na liberação do crédito. Não há licença demorada. "
              "A carteira leva duas safras para se formar. Dos R$ 570 mil do caso, R$ 365 mil cobrem os prejuízos dos dois primeiros anos: o investimento fixo é "
              "baixo, mas a formação da carteira é cara.",
        primeiros_clientes="Começar por 30 pecuaristas conhecidos dos sócios e das revendas parceiras. Oferecer revisão gratuita da documentação que trava o crédito "
                           "(cadastro ambiental, matrícula, certidões) e cobrar só no projeto aprovado. Pedir indicações a gerentes de cooperativas, que têm meta "
                           "de crédito e pouco pessoal técnico.",
        parcerias="Gerentes de cooperativas de crédito e de bancos, revendas de insumos e de máquinas, sindicato rural, contadores rurais, corretora de seguros e "
                  "administradora de consórcio.",
        mvp="Versão de R$ 150 mil: o sócio de finanças e um agrônomo pago por projeto, sem picape nem sala própria, por 12 meses. Meta: 25 projetos aprovados e "
            "honorário médio confirmado. Se o honorário real ficar abaixo de 0,4% no custeio ou os bancos não indicarem clientes, manter o serviço só como apoio "
            "comercial do escritório de regularização do grupo.",
    ),
    riscos=[
        ("Honorário real menor que o suposto, ou custeio sem honorário", "Confirmar os percentuais em uma semana de visitas a bancos e cooperativas antes de abrir; "
                                                                          "priorizar investimento e casos com documentação travada"),
        ("Crédito rural em queda, mais forte em Porto Velho", "Atender os 14 municípios do norte; somar seguro e consórcio; manter custos fixos baixos"),
        ("Projeto que não se paga gera responsabilidade técnica", "Critério próprio de capacidade de pagamento, seguro de responsabilidade civil e recusa de operações frágeis"),
        ("Dependência de um agrônomo com trânsito nos bancos", "Participação no resultado e formação de um segundo profissional a partir do ano 4"),
        ("Dependência do Plano Safra, do fundo constitucional e da subvenção ao seguro", "Carteira dividida entre bancos e cooperativas e entre custeio, investimento, "
                                                                                        "seguro e consórcio"),
        ("O honorário só entra na liberação do crédito", "Capital de giro para 60 dias de recebimento e taxa de abertura de processo não reembolsável"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=2, logistica=1, tecnologia=2, nota="Responsável técnico por projeto e parceiros habilitados em seguro e consórcio; sem estoque; técnica conhecida."),
        risco=dict(mercado=4, preco=4, regulatorio=3, execucao=2, concentracao=2,
                   nota="Crédito em queda, honorário não confirmado e dependência de orçamento público; a carteira é pulverizada."),
        escalabilidade=dict(replicabilidade=3, mercado=3, independencia=2,
                            nota="Abrir outra praça custa pouco, mas cada uma depende de um agrônomo conhecido dos gerentes e do sócio vendedor."),
        aderencia=dict(engenharia=2, juridico=4, financas=5, dados_ia=4, gestao=4,
                       nota="Finanças, precificação, dados e contratos são o centro do serviço; falta a agronomia, que é contratada."),
    ),
)
