# -*- coding: utf-8 -*-
"""BC22 — Biomassa: cavaco e lenha de resíduo de serraria com origem legal. Dossiê: pesquisa/03_producao_agroindustria.md, seção 8."""

CASO = dict(
    cod="BC22", aba="BC22_Biomassa",
    nome="Biomassa: cavaco e lenha com origem legal para secadores, frigoríficos e cerâmicas (2.500 m³ por mês, com FNO)",
    segmento="Agroindústria",
    resumo="Pica resíduo de serraria com origem legal e entrega cavaco e lenha a secadores e caldeiras. Não atrativo no caso-base: margem de 6% e preço local não verificado.",
    descricao=dict(
        modelo="A empresa compra resíduo de serrarias de Porto Velho (costaneiras, refilos e destopos) e lenha legalizada, pica em um pátio alugado e entrega o cavaco "
               "em caminhão de 60 m³. Cobra por metro cúbico entregue: R$ 110 no caso-base (valor do dossiê, sem preço local verificado). Vende também lenha em metro "
               "a quem não queima cavaco. Não planta floresta: a matéria-prima é de terceiros.",
        problema="Secadores de grãos, caldeiras de frigoríficos e laticínios e fornos de cerâmicas queimam lenha o ano todo. A oferta local é lenha nativa informal, "
                 "sem documento de origem e sem regularidade. Comprador com política ambiental (frigorífico exportador, trading de grãos) precisa de origem "
                 "comprovada e de entrega programada na safra.",
        publico="Armazéns e secadores do norte de Rondônia (992.766 t de soja e 670.326 t de milho colhidas em 2025), 38 estabelecimentos de abate e laticínios do "
                "estado com caldeira e cerâmicas da região de Porto Velho. A pesquisa não identificou nenhum comprador pelo nome.",
        produtos="Cavaco de madeira com documento de origem, entregue a granel (R$ 110 por m³ até 100 km); lenha em metro com origem legal (R$ 90 por m³, estimativa); "
                 "contrato de safra com volume e janela de entrega; laudo de umidade por carga.",
        diferenciais="Engenheiros para dimensionar picador, logística e adaptação da fornalha do cliente. Advogados para o documento de origem florestal, a licença "
                     "do pátio e os contratos de fornecimento com as serrarias. É a barreira que o fornecedor informal não passa.",
        expansao="Se o preço e o volume se confirmarem: segundo caminhão, pátio em Ariquemes e contratos de fornecimento com floresta plantada de terceiros. "
                 "Briquetes e plantio próprio de eucalipto (primeiro corte em 6 a 7 anos) ficam fora deste caso.",
    ),
    mercado=dict(
        porque_pvh="A soja em Porto Velho foi de 7,6 mil para 55,4 mil hectares em nove anos e quase não há floresta plantada: Rondônia tem 12.135 ha de silvicultura, "
                   "11.250 deles em Vilhena, e nenhum registro em Porto Velho desde 2020. O município extraiu 176.307 m³ de tora nativa em 2025, o que deixa cerca de "
                   "97 mil m³ de resíduo nas serrarias por ano (estimativa do dossiê, com perda de 55%).",
        demanda="ESTIMATIVA do dossiê, confiança baixa: 1 m³ de lenha seca cerca de 18 t de grão; o norte de Rondônia colheu 1,66 milhão de t, o que dá um teto de "
                "92 mil m³ por ano só em secagem (R$ 12 a 14 milhões). O consumo de caldeiras e cerâmicas não foi medido. O caso assume 30 mil m³ por ano "
                "(2.500 por mês), cerca de um terço desse teto se tudo fosse para secadores: fatia alta, que depende de um frigorífico ou armazém âncora.",
        clientes="Gerentes de armazéns e de utilidades de frigoríficos e laticínios: compram por contrato de safra ou mensal, pagam em 30 dias e exigem nota e "
                 "documento de origem. Donos de cerâmicas compram por preço. Secador com fornalha de tora precisa de adaptação para queimar cavaco.",
        concorrentes="Nenhum fornecedor de cavaco ou briquete identificado em Porto Velho na pesquisa (confirmar em campo). O concorrente provável é a lenha nativa "
                     "informal das serrarias, mais barata e sem documento. Competir com origem comprovada, entrega programada e combustível padronizado.",
        barreiras="Licença ambiental da Sedam para o pátio, cadastro no sistema de origem florestal e engenheiro florestal responsável. Capital de R$ 1,2 milhão em "
                  "máquinas. Fornecimento: a serraria precisa ter origem regular, o que reduz o número de fornecedores.",
        riscos_comerciais="Não há um único preço ou comprador local verificado: os R$ 110 por m³ são hipótese. Em outros estados o cavaco de eucalipto sai por "
                          "R$ 141 a R$ 152 por m³, mas em Rondônia o resíduo nativo informal é barato. Demanda concentrada na colheita (fevereiro a julho), poucos "
                          "clientes grandes e secadores que podem migrar para outros combustíveis.",
    ),
    fontes=[
        ("IBGE, Produção Agrícola Municipal 2025: norte de Rondônia colheu 992.766 t de soja e 670.326 t de milho; soja em Porto Velho com 55.368 ha",
         "https://sidra.ibge.gov.br/tabela/5457", "alta"),
        ("IBGE, extração vegetal e silvicultura 2025: 176.307 m³ de tora nativa em Porto Velho a R$ 160 por m³; 12.135 ha de silvicultura no estado",
         "https://sidra.ibge.gov.br/tabela/289", "alta"),
        ("Índice de preços de Goiás, janeiro de 2024: cavaco a R$ 141,30 por m³ ou R$ 471 por tonelada",
         "https://sistemafaeg.com.br/storage/arquivos/03-Boletim-mensal-de-Silvicultura-março-24.pdf", "média"),
        ("Anúncios de cavaco de eucalipto em 2026: R$ 150 por m³ em Goiânia, R$ 152,50 em Minas Gerais e R$ 480 por tonelada em Mato Grosso do Sul",
         "https://www.mfrural.com.br/busca/cavaco-eucalipto", "baixa"),
        ("Anúncios de lenha de eucalipto em 2026: R$ 120 a R$ 230 por m³ (outros estados)", "https://www.mfrural.com.br/busca/lenha-eucaliptos", "baixa"),
        ("Embrapa: a madeira de Rondônia ainda vem do extrativismo",
         "https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1080777/1/SP35Sistemadeproduc807a771odoEucalipto.pdf", "média"),
        ("Embrapa Rondônia: bons resultados de clones de eucalipto em Porto Velho e Vilhena",
         "https://www.revistacultivar.com.br/noticias/pesquisas-da-embrapa-rondonia-revelam-potencial-do-estado-para-a-eucaliptocultura", "média"),
        ("Anúncios de retroescavadeira usada em 2026: Case 580N de 2023 por R$ 250 a 275 mil", "https://www.mfrural.com.br/busca/retroescavadeira-retroescavadeira", "média"),
        ("Dossiê de pesquisa do estudo (arquivo 03, seção 8): conta de referência com R$ 110 por m³ entregue, resíduo a R$ 20, diesel e manutenção a R$ 30 e frete a "
         "R$ 25, tudo sem fonte verificada; preço em Rondônia: nenhuma evidência", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Pátio alugado de 5.000 m² perto da BR-364 e das serrarias, com piso de cascalho, cerca, cobertura para o cavaco seco e escritório em contêiner. "
                  "Sem galpão industrial.",
        equipamentos="Picador a tambor de médio porte com motor a diesel (30 a 40 m³ por hora, bem acima dos 15 m³ por hora que o volume pede), retroescavadeira usada "
                     "com garfo para alimentar o picador e carregar, e um caminhão usado com caixa de 60 m³. O picador descarrega direto na caixa do caminhão.",
        sistemas="Controle de cada carga com origem, volume, umidade e cliente, ligado ao documento de origem florestal. Planilha de custo por m³ e por rota. "
                 "Programação das entregas da safra com os armazéns. Previsão de demanda pela área plantada e pela chuva na colheita.",
        fornecedores="Serrarias de Porto Velho e distritos com plano de manejo e documento de origem regulares (contrato de retirada do resíduo), produtores com lenha "
                     "legalizada, fabricantes de picador no Sul (entrega em 60 a 90 dias), freteiros locais para os picos e para a coleta do resíduo.",
        papel_socios="Um sócio em tempo integral como gestor geral e comercial (serrarias, armazéns e frigoríficos). Um sócio engenheiro em um quinto do tempo na "
                     "operação, na manutenção e nas adaptações de fornalha. Advogados cuidam da origem florestal, da licença e dos contratos, sem pró-labore fixo.",
        especialistas="Engenheiro florestal responsável (terceirizado), operador de picador com experiência e mecânico de máquinas pesadas sob demanda.",
        complexidade="Média. A técnica é simples, mas o resultado depende de logística: o frete e o diesel somam quase 30% do preço. Chuva de novembro a abril "
                     "atrapalha a coleta e encharca o cavaco. Uma quebra do picador ou do caminhão na safra custa o contrato.",
    ),
    pessoal=[
        ("Auxiliar administrativo (notas, documentos de origem e cobrança)", 1, 2000, 2, ""),
        ("Operador de picador e líder de pátio", 1, 3200, 3, "ESTIMATIVA"),
        ("Operador de retroescavadeira", 1, 3000, 3, "ESTIMATIVA"),
        ("Motorista de caminhão", 1, 2780, 4, "CAGED RO, mar/2026"),
        ("Ajudante de pátio", 1, 1741, 4, "CAGED RO: servente"),
        ("Segundo ajudante de pátio", 1, 1741, 12, ""),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 1.0, 1, "Tempo integral"),
        ("Engenharia: operação, manutenção e fornalhas dos clientes", 1, 9700, 0.2, 1, "Um dia por semana"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Equipamentos e máquinas", "Picador a tambor de médio porte com motor a diesel, sobre chassi rebocável", 420000, 0, 8, 0.30,
         "ESTIMATIVA sem cotação; o dossiê cita R$ 600 mil para um picador florestal maior que o necessário"),
        ("Equipamentos e máquinas", "Retroescavadeira usada com garfo e concha de grande volume", 280000, 0, 6, 0.35, "Anúncios MF Rural 2026: R$ 250 a 275 mil, mais o garfo"),
        ("Veículos", "Caminhão usado com caixa de 60 m³", 450000, 0, 5, 0.40, "Dossiê (sem cotação)"),
        ("Equipamentos e máquinas", "Frete das máquinas até Porto Velho e ferramental de oficina", 40000, 0, 8, 0.0, "ESTIMATIVA"),
        ("Instalações e obras", "Pátio: cascalho, cerca, cobertura para cavaco seco e escritório em contêiner", 45000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Controle de cargas e de origem, medidor de umidade e rastreador", 15000, 0, 4, 0.0, ""),
        ("Licenças e pré-operacional", "Licença ambiental do pátio, cadastro de origem florestal, abertura e treinamento de operadores", 35000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Visitas técnicas e cargas de teste para 10 clientes", 15000, 0, 0, 0.0, ""),
        ("Estoque inicial", "Primeira pilha de resíduo e de cavaco", 20000, 0, 0, 0.8, ""),
    ],
    giro=400000, contingencia_pct=0.10, fin_pct=0.6,
    mvp=dict(valor=450000, texto="Primeiro, as dez entrevistas com armazéns e frigoríficos que o dossiê recomenda e três cartas de intenção. Depois, uma safra com picador "
                               "usado (R$ 250 mil, estimativa), carregadeira alugada e frete de terceiros, para um frigorífico e dois armazéns. Valida o preço de R$ 110 "
                               "por m³, o custo real por m³ e a oferta de resíduo legal antes de comprar o caminhão."),
    drivers=[
        ("vol_cavaco", "Cavaco entregue por mês na maturidade", "m³/mês", 2200, "ESTIMATIVA: o dossiê usa 3.000 m³; o caso assume menos por não haver comprador verificado", "int", True),
        ("preco_cavaco", "Preço do cavaco entregue", "R$/m³", 110.0, "Dossiê (sem fonte verificada). Outros estados: R$ 141 a 152. Nenhum preço local. VALIDAR", "brl2", True),
        ("vol_lenha", "Lenha em metro entregue por mês", "m³/mês", 300, "ESTIMATIVA: cerâmicas e fornalhas de tora", "int"),
        ("preco_lenha", "Preço da lenha em metro entregue", "R$/m³", 90.0, "ESTIMATIVA: abaixo dos R$ 120 a 230 da lenha de eucalipto em outros estados", "brl2"),
        ("residuo", "Resíduo de serraria com origem legal", "R$/m³", 20.0, "Dossiê (sem fonte verificada)", "brl2", True),
        ("diesel", "Diesel S10 em Porto Velho", "R$/L", 7.50, "ANP 2026 (valor-base do estudo)", "brl2"),
        ("litros_m3", "Diesel do picador e da carregadeira por m³", "L/m³", 1.7, "ESTIMATIVA: 1,2 L no picador e 0,5 L na carregadeira", "num2"),
        ("frete_terc", "Frete de terceiros por m³ (até 100 km)", "R$/m³", 25.0, "Dossiê (sem fonte verificada)", "brl2"),
        ("frete_proprio", "Custo variável do caminhão próprio por m³", "R$/m³", 13.0,
         "ESTIMATIVA: viagem de 160 km com 60 m³: 73 L de diesel mais R$ 1,30 por km de pneus e manutenção", "brl2"),
        ("frac_proprio", "Parte do cavaco entregue no caminhão próprio", "%", 0.70, "ESTIMATIVA: 26 viagens por mês; picos de safra vão por terceiros", "pct"),
        ("frete_medio", "Custo médio de entrega por m³ (derivado)", "R$/m³", "={frac_proprio}*{frete_proprio}+(1-{frac_proprio})*{frete_terc}", "", "brl2", True),
    ],
    receitas=[
        ("Cavaco com origem legal, entregue", "m³/mês", "={vol_cavaco}", "={preco_cavaco}"),
        ("Lenha em metro com origem legal, entregue", "m³/mês", "={vol_lenha}", "={preco_lenha}"),
    ],
    cvar=[
        ("Resíduo de serraria ou lenha legalizada", "vol1", "={residuo}", 1, "Dossiê: R$ 20 por m³"),
        ("Coleta do resíduo nas serrarias até o pátio", "vol1", 8.0, 0, "ESTIMATIVA: caçambas de terceiros"),
        ("Diesel do picador e da carregadeira", "vol1", "={litros_m3}*{diesel}", 0, "1,7 L por m³ a R$ 7,50"),
        ("Facas, peças e manutenção das máquinas", "vol1", 9.0, 0, "ESTIMATIVA; com coleta e diesel soma os R$ 30 por m³ do dossiê"),
        ("Entrega do cavaco (caminhão próprio e terceiros)", "vol1", "={frete_medio}", 0, "70% no caminhão próprio e 30% com freteiros"),
        ("Costaneira e refilo selecionados para lenha", "vol2", 25.0, 1, "ESTIMATIVA"),
        ("Corte, manuseio e frete da lenha", "vol2", 35.0, 0, "ESTIMATIVA: R$ 10 de corte e R$ 25 de frete de terceiros"),
        ("Inadimplência e comissão de venda", "rec", 0.02, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel do pátio (5.000 m²)", 4000, 1, "ESTIMATIVA"),
        ("Engenheiro florestal responsável (origem florestal e licença)", 3000, 2, "ESTIMATIVA"),
        ("Contabilidade, sistema de gestão e telefonia", 2500, 1, ""),
        ("Seguros (máquinas, caminhão e responsabilidade civil)", 3000, 2, "ESTIMATIVA: cerca de 3% do valor das máquinas ao ano"),
        ("Licenciamento, imposto do veículo e rastreador do caminhão", 700, 3, ""),
        ("Deslocamentos comerciais e veículo de apoio", 1500, 2, "Reembolso por km; gasolina a R$ 7,40 por litro"),
        ("Marketing e visitas técnicas a clientes", 1000, 2, ""),
        ("Energia, água, internet e vigilância do pátio", 1800, 2, ""),
        ("Equipamentos de proteção e treinamentos de operação de máquinas", 700, 3, ""),
    ],
    tributos=dict(regime=1, anexo=2, aliq_excesso=0.17,
                  nota="Picagem de madeira é atividade industrial: Simples Nacional, Anexo II. Com R$ 3,2 milhões por ano a alíquota efetiva fica perto de 12%. "
                       "O caso para em 2.700 m³ por mês para a receita ficar abaixo de R$ 3,6 milhões por ano, limite em que o ICMS sai do Simples."),
    ncg=dict(pmr=30, pme=30, pmp=20, nota="Armazéns e frigoríficos pagam em 30 dias; pilha de resíduo e de cavaco para a safra: 30 dias; serrarias e freteiros recebem em 20 dias."),
    maturacao=dict(inicio=4, meses=18, nivel_inicial=0.25, crescimento=(1.0, 1.05, 1.08),
                   nota="Três meses para licença do pátio, cadastro de origem florestal e entrega das máquinas. As máquinas só são compradas com um contrato âncora "
                        "assinado (uma caldeira de 600 m³ por mês), por isso a operação começa em 25% do volume. Mercado novo: 18 meses até 2.500 m³ por mês, "
                        "passando por duas safras. Depois cresce pouco, até 2.700 m³, que um caminhão e freteiros atendem."),
    sazonalidade=[0.85, 1.15, 1.25, 1.15, 0.95, 1.10, 1.20, 1.05, 0.85, 0.80, 0.80, 0.85],
    cenarios=dict(
        P=dict(vol=0.65, preco=0.90, cvar=1.08, fixo=1.06, capex=1.15, atraso=4, dur=1.4),
        O=dict(vol=1.20, preco=1.15, cvar=0.95, fixo=1.0, capex=1.0, atraso=0, dur=0.85),
        justificativa="Mercado novo, sem preço nem comprador local verificado. O pessimista usa 1.625 m³ por mês a R$ 99 (pressão da lenha informal), custos 8% "
                      "maiores (diesel e resíduo), máquinas 15% mais caras e quatro meses de atraso na licença. O otimista usa os 3.000 m³ do dossiê a R$ 126,50, "
                      "ainda abaixo do cavaco de eucalipto em Goiás.",
    ),
    implantacao=dict(
        etapas="Antes de gastar: dez entrevistas com armazéns, frigoríficos e cerâmicas do eixo Porto Velho a Ariquemes e levantamento das serrarias com origem "
               "regular (4 a 6 semanas). Mês 0: contratos de resíduo, pedido de licença e de FNO, compra das máquinas. Meses 1 a 3: pátio, cadastro de origem "
               "florestal, entrega e teste do picador. Mês 4: primeiras cargas. Só comprar as máquinas com um contrato âncora assinado. No caso-base o negócio NÃO É ATRATIVO: margem de 6%, retorno negativo e "
               "R$ 1,10 milhão de capital próprio. O valor presente só fica positivo com preço perto de R$ 130 por m³.",
        prazo="Três a cinco meses entre a decisão e a primeira carga. O gargalo é a licença ambiental do pátio e a entrega do picador (60 a 90 dias).",
        primeiros_clientes="Um frigorífico ou laticínio com caldeira (consumo o ano todo) como âncora, com contrato de 12 meses; dois ou três armazéns com fornalha "
                           "a cavaco para a safra de fevereiro a julho; cargas de teste sem custo e medição do consumo junto com o cliente.",
        parcerias="Serrarias com plano de manejo regular (contrato de retirada de resíduo), sindicato das indústrias madeireiras, fabricantes de fornalhas e "
                  "secadores (adaptação para cavaco) e Banco da Amazônia (FNO).",
        mvp="Uma safra com picador usado, carregadeira alugada e frete de terceiros: R$ 450 mil. Se o preço entregue ficar abaixo de R$ 105 por m³ ou o volume "
            "contratado abaixo de 1.200 m³ por mês, parar: o caso-base já rende menos que a taxa mínima do estudo e não suporta preço menor.",
    ),
    riscos=[
        ("Preço local abaixo de R$ 110 por m³ por causa da lenha nativa informal", "Entrevistas e contratos antes das máquinas; vender a quem exige origem comprovada"),
        ("Capital próprio de R$ 1,10 milhão, acima do R$ 1 milhão do grupo, mesmo com 60% das máquinas no FNO (dossiê: R$ 1,55 milhão de investimento)",
         "Picador usado, FNO sobre fatia maior das máquinas ou primeira safra com frete de terceiros; decidir só depois das entrevistas"),
        ("Dependência de um ou dois clientes grandes", "Contrato de 12 meses com volume mínimo; carteira com caldeiras (ano todo) e secadores (safra)"),
        ("Resíduo de origem irregular contamina a empresa e o cliente", "Só comprar de serraria com documento de origem em dia; auditoria dos advogados do grupo"),
        ("Quebra do picador ou do caminhão na safra", "Estoque de cavaco para 15 dias, peças críticas no pátio e freteiros de reserva"),
        ("Alta do diesel (frete e picagem somam quase 30% do preço)", "Cláusula de reajuste pelo diesel nos contratos; raio de entrega limitado a 100 km"),
        ("Secadores migram para outros combustíveis ou continuam na lenha de tora", "Apoio de engenharia na adaptação da fornalha; lenha em metro como segunda linha"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=4, tecnologia=2, nota="Licença do pátio e documento de origem florestal; máquinas pesadas, frete e pico de safra."),
        risco=dict(mercado=4, preco=4, regulatorio=3, execucao=3, concentracao=4,
                   nota="Mercado novo, sem preço local, com poucos clientes grandes e concorrência de lenha informal barata."),
        escalabilidade=dict(replicabilidade=3, mercado=3, independencia=3,
                            nota="Um novo pátio repete o modelo em Ariquemes, mas cada um pede R$ 1,2 milhão em máquinas e um cliente âncora."),
        aderencia=dict(engenharia=4, juridico=4, financas=3, dados_ia=2, gestao=4,
                       nota="Engenharia na máquina e na fornalha e advocacia na origem legal são a vantagem sobre o informal."),
    ),
)
