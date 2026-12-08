# -*- coding: utf-8 -*-
"""BC17 — Infraestrutura pecuária e reforma de pastagem (cercas, currais e preparo de pasto). Dossiê: pesquisa/02_servicos_ao_produtor.md, seção 9.
Nenhum preço local foi confirmado na pesquisa: os preços e a produtividade das equipes são ESTIMATIVA e estão marcados nas premissas."""

CASO = dict(
    cod="BC17", aba="BC17_Infraestrutura_Pecuaria",
    nome="Empreiteira rural: cercas, currais e reforma de pastagem (2 equipes de cerca, 1 de curral e 1 trator)",
    segmento="Serviços ao agronegócio",
    resumo="Constrói cercas e currais e prepara pasto para pecuaristas com crédito aprovado. Demanda grande e medida, mas com duas equipes a empresa formal não cobre os custos.",
    descricao=dict(
        modelo="A empresa executa o que o pecuarista financia no banco: cercas de arame liso, currais com tronco e balança, cochos, bebedouros e o preparo "
               "mecanizado do pasto. Cobra pelo serviço (mão de obra, máquinas e gestão da obra) por quilômetro, por curral e por hectare. Os materiais são "
               "comprados em nome do cliente, com a empresa cotando e recebendo: assim o imposto incide só sobre o serviço.",
        problema="O banco libera o crédito de investimento por etapa e pede orçamento, nota fiscal e prazo. Quem faz cerca e curral na região é quase sempre "
                 "empreiteiro informal, sem nota, sem registro da equipe e sem prazo firme. O fazendeiro assume o risco trabalhista de quem trabalha na "
                 "terra dele e atrasa a liberação das parcelas.",
        publico="Pecuaristas médios e grandes com projeto de investimento aprovado. A lista de partida são os 202 estabelecimentos de Porto Velho com 500 ha ou "
                "mais e os 638 contratos de investimento fora do programa de agricultura familiar nos 14 municípios do norte do estado em 2025.",
        produtos="Cerca de arame liso de cinco fios: R$ 7.500 por quilômetro de serviço (obra completa perto de R$ 16 mil com materiais). Curral com tronco e "
                 "embarcadouro: R$ 63 mil de serviço (obra perto de R$ 180 mil). Preparo de pasto com grade, calcário e semeadura: R$ 450 por hectare, "
                 "com insumos por conta do cliente. Todos os preços são estimativa.",
        diferenciais="Os engenheiros assinam projeto e orçamento no padrão que o banco pede. Os advogados montam contrato, registro da equipe e alojamento "
                     "dentro da norma de trabalho rural, que é onde o informal expõe o fazendeiro. Finanças e dados fazem orçamento por obra e controle de "
                     "produtividade por equipe. A vantagem é de organização, não de preço.",
        expansao="Cada equipe de cerca bem ocupada deixa perto de R$ 10 mil por mês depois de salários, diesel e imposto. Com duas equipes isso não paga "
                 "escritório, veículos e pró-labore: a conta só fecha com quatro equipes ou mais, ou com preço 10% maior. Projeto de crédito rural (caso "
                 "BC13) e regularização ambiental (BC07) trariam o cliente antes da obra.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho tem 1,68 milhão de bovinos e os 14 municípios do norte do estado têm 6,99 milhões, 41% do rebanho de Rondônia. Cercas, currais "
                   "e cochos são o maior item de investimento financiado no estado depois da compra de animais.",
        demanda="O crédito rural financiou R$ 176 milhões em cercas, currais e cochos nos 14 municípios do norte em 2025 e R$ 34 milhões só em Porto Velho, "
                "valor estável há quatro anos. Pastagem recebeu R$ 45,5 milhões na região em onze meses de 2026. O caso executa por ano 119 km de cerca e "
                "6 currais, perto de R$ 3 milhões em obras com materiais: 1,7% do financiado na região e 8,7% do financiado em Porto Velho.",
        clientes="Fazendas de cria e de engorda com 500 ha ou mais. Decidem pelo preço e pela indicação de vizinhos e do gerente do banco. Pagam conforme o "
                 "banco libera cada etapa, o que costuma levar de 30 a 60 dias depois da medição.",
        concorrentes="Empreiteiros informais de cerca e curral, que são a forma usual de contratação e cobram de 30% a 40% menos na mão de obra (número não "
                     "verificado). Nenhuma empresa formal com nome foi encontrada na pesquisa (confirmar em campo). Fabricantes de currais pré-montados "
                     "vendem o equipamento e indicam montador.",
        barreiras="Responsável técnico no conselho de engenharia para currais e reservatórios. Alojamento, transporte e equipamentos de proteção conforme a "
                  "norma de trabalho rural. Madeira de mourão com documento de origem florestal. Capital para duas equipes, trator e veículos.",
        riscos_comerciais="O cliente pode preferir o informal mais barato: o prêmio que ele paga por nota e prazo não foi medido. O crédito rural de Porto Velho "
                          "caiu de R$ 663 milhões em 2023 para R$ 561 milhões em 2025. Nenhum preço local de cerca, curral ou preparo de pasto foi confirmado.",
    ),
    fontes=[
        ("Banco Central, SICOR: cercas, currais, cochos e porteiras financiados em Rondônia: R$ 465 milhões (2023), R$ 542 milhões (2024), R$ 416 milhões (2025); "
         "14 municípios do norte: R$ 176 milhões em 2025; Porto Velho: R$ 34,3 milhões",
         "https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272025%27", "alta"),
        ("Composição de obra pública (SICRO, abril de 2026): cerca de quatro fios com mourão a cada 2,5 m a R$ 26,15 por metro (R$ 26 mil por km; mais mourões que o padrão de fazenda)",
         "https://orcamentor.com/sicro/composicoes/3713613/", "alta"),
        ("Compre Rural: cerca de arame liso de cinco fios na região Norte perto de R$ 11 mil por km com mão de obra; custo: madeira 45%, mão de obra 35%, arame 20% "
         "(sem data, provavelmente antigo)", "https://comprerural.com/como-calcular-arame-e-mouroes-para-fazer-uma-cerca-rural/", "baixa"),
        ("Monitor Mercantil: recuperar um hectare de pasto com degradação moderada custa R$ 979 a R$ 1.541; reformar um hectare muito degradado, R$ 1.563 a R$ 2.101 "
         "(ano e região não confirmados)", "https://monitormercantil.com.br/r-383-bi-para-recuperar-pastagens-degradadas/", "baixa"),
        ("IBGE, Pesquisa da Pecuária Municipal 2025: 1.678.295 bovinos em Porto Velho e 6.989.240 nos 14 municípios do norte de Rondônia",
         "https://sidra.ibge.gov.br/tabela/3939", "alta"),
        ("IBGE, Censo Agropecuário 2017: 202 estabelecimentos com 500 ha ou mais e 310 mil ha de pasto plantado em Porto Velho",
         "https://sidra.ibge.gov.br/tabela/6754", "alta"),
        ("Preços locais de cerca por km, de curral e de preparo de pasto, e produtividade das equipes: nenhuma evidência encontrada. O dossiê (arquivo 02, seção 9) "
         "usa R$ 16 mil por km e R$ 180 mil por curral e estima margem bruta de 18%", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Pátio alugado com galpão pequeno na saída da cidade, para guardar trator, implementos e ferramentas. As equipes ficam alojadas na fazenda "
                  "durante a obra, em alojamento móvel da empresa com beliches, cozinha e sanitário.",
        equipamentos="Trator de 75 cv com perfurador de solo, caminhonete 4x4, esticadores, motosserras, gerador e solda. No mês 7 entram o distribuidor "
                     "de calcário e a grade; no mês 12, duas motocicletas. Frete de mourões e guindaste para currais são contratados por obra.",
        sistemas="Orçamento por obra com lista de materiais e cronograma por etapa de liberação do banco. Apontamento diário de metros de cerca por equipe no "
                 "celular. Mapa da fazenda por imagem de satélite para medir a cerca antes de orçar.",
        fornecedores="Serrarias com madeira tratada e documento de origem, distribuidores de arame e ferragens, fabricantes de tronco e balança, usinas de "
                     "calcário da região, transportadores e locadores de guindaste.",
        papel_socios="Um sócio em tempo integral vende, orça e acompanha as obras. O engenheiro dedica um dia por semana a projeto, medição e "
                     "responsabilidade técnica. Um advogado dedica duas horas por semana a contratos, registro da equipe e norma de trabalho rural.",
        especialistas="Dois encarregados de cerca e um carpinteiro montador de curral com experiência em fazenda: são as contratações que decidem a "
                      "produtividade. Técnico de segurança do trabalho por visita.",
        complexidade="Alta no campo: equipes alojadas a até 300 km, chuva de novembro a abril, material que precisa chegar antes da equipe e medição que "
                     "depende do banco. Um erro de alojamento ou de registro vira autuação trabalhista grave.",
    ),
    pessoal=[
        ("Encarregado de equipe de cerca", 1, 3500, 2, "ESTIMATIVA: sem dado local; acima do trabalhador rural (R$ 2.000)"),
        ("Encarregado da segunda equipe de cerca", 1, 3500, 13, "Segunda equipe no mês 13, na segunda estação seca"),
        ("Tratorista (perfurador de solo e preparo de pasto)", 1, 2800, 2, "ESTIMATIVA: próximo do motorista de caminhão (R$ 2.780)"),
        ("Trabalhador rural da primeira equipe de cerca", 3, 2000, 2, "Dossiê de parâmetros: R$ 2.000 em Rondônia (set/2026)"),
        ("Trabalhador rural da segunda equipe de cerca", 3, 2000, 13, "Segunda equipe no mês 13"),
        ("Carpinteiro montador de curral (encarregado)", 1, 3500, 13, "ESTIMATIVA. Equipe de curral no mês 13"),
        ("Ajudante da equipe de curral", 2, 2000, 13, "Dossiê de parâmetros: R$ 2.000"),
        ("Auxiliar administrativo e de compras", 1, 2200, 3, "ESTIMATIVA"),
    ],
    socios=[
        ("Gestor comercial e de obras (vende, orça e acompanha as equipes)", 1, 8000, 1.0, 1, "Tempo integral, com viagens às fazendas"),
        ("Engenheiro responsável técnico (projeto, orçamento e medição)", 1, 9700, 0.2, 1, "Um dia por semana"),
        ("Advogado (contratos, registro da equipe e norma de trabalho rural)", 1, 8000, 0.05, 1, "Duas horas por semana"),
    ],
    encargos=0.61, beneficio=1000, encargo_prolabore=0.20,
    investimento=[
        ("Equipamentos e máquinas", "Trator de 75 cv 4x4 com perfurador de solo hidráulico e carreta", 260000, 0, 10, 0.45,
         "Dossiê: R$ 260 mil. Faixa do trator: R$ 220 mil a R$ 300 mil, sem fonte verificada"),
        ("Veículos", "Caminhonete 4x4 usada para o gestor, o encarregado e o reboque", 150000, 0, 5, 0.40, "Dossiê: R$ 150 mil"),
        ("Veículos", "Duas motocicletas de trabalho para a segunda equipe e o curral", 40000, 12, 5, 0.30, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Ferramentas: esticadores, motosserras, gerador, solda, betoneira e furadeiras", 35000, 0, 5, 0.15, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Alojamento móvel de campo (beliches, cozinha e sanitário) e equipamentos de proteção", 45000, 0, 8, 0.25,
         "ESTIMATIVA: exigência da norma de trabalho rural"),
        ("Equipamentos e máquinas", "Distribuidor de calcário e grade aradora para o preparo de pasto", 130000, 7, 10, 0.40, "Dossiê: R$ 130 mil"),
        ("Licenças e pré-operacional", "Abertura, registro no conselho de engenharia, treinamentos de segurança e modelos de contrato", 15000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Visitas a fazendas, bancos e projetistas; obra demonstrativa com desconto", 12000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=845000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=180000, texto="Uma equipe de cerca de quatro pessoas com perfurador alugado e caminhonete usada, por uma estação seca (seis meses). "
                               "Testa as três dúvidas que decidem o caso: quantos metros a equipe faz por dia, quanto o fazendeiro paga a mais por nota "
                               "e prazo, e em quantos dias o banco libera a parcela."),
    drivers=[
        ("equipes", "Equipes de cerca (1 encarregado e 3 trabalhadores cada)", "equipes", 2, "Dossiê: dois encarregados no segundo ano", "int", True),
        ("km_dia", "Cerca construída por equipe por dia trabalhado", "km/dia", 0.31, "ESTIMATIVA: 310 m por dia com perfurador mecanizado. Sem medição local. VALIDAR", "num2", True),
        ("dias_mes", "Dias trabalhados por mês (média do ano, com chuva e deslocamento)", "dias/mês", 16, "ESTIMATIVA: a sazonalidade distribui entre seca e chuva", "int"),
        ("km_mes", "Cerca construída por mês em regime (derivado)", "km/mês", "={equipes}*{km_dia}*{dias_mes}", "Perto de 119 km por ano; o dossiê usa 120 km", "num2"),
        ("preco_km", "Preço do serviço por km de cerca (materiais por conta do cliente)", "R$/km", 7500.0,
         "ESTIMATIVA: obra de R$ 16 mil por km (dossiê) menos R$ 8.500 de madeira e arame. VALIDAR com cinco orçamentos", "brl", True),
        ("currais_mes", "Currais e instalações entregues por mês em regime", "currais/mês", 0.5, "Seis por ano; o dossiê usa oito", "num2"),
        ("preco_curral", "Preço do serviço por curral (materiais e equipamentos por conta do cliente)", "R$/curral", 63000.0,
         "ESTIMATIVA: 35% de uma obra de R$ 180 mil (dossiê)", "brl", True),
        ("ha_mes", "Pasto preparado por mês (média do ano; concentra de outubro a dezembro)", "ha/mês", 50, "ESTIMATIVA: 600 ha por ano com um trator; o dossiê usa 1.500 ha", "int"),
        ("preco_ha", "Preço do preparo mecanizado por hectare (grade, calcário e semeadura; insumos do cliente)", "R$/ha", 450.0,
         "ESTIMATIVA: parte de serviço dos R$ 1.500 por hectare da reforma completa", "brl"),
        ("diesel", "Diesel S10 em Porto Velho", "R$/L", 7.5, "Dossiê de parâmetros: R$ 7,25 a R$ 7,80", "brl2"),
    ],
    receitas=[
        ("Construção de cercas (serviço)", "km/mês", "={km_mes}", "={preco_km}"),
        ("Currais e instalações (serviço)", "currais/mês", "={currais_mes}", "={preco_curral}", 13),
        ("Preparo mecanizado de pasto", "ha/mês", "={ha_mes}", "={preco_ha}", 8),
    ],
    cvar=[
        ("Diesel do trator e deslocamento por km de cerca", "vol1", "=80*{diesel}+150", 0, "ESTIMATIVA: 80 litros por km e R$ 150 de peças de desgaste"),
        ("Frete de máquinas, guindaste e deslocamento por curral", "vol2", 6000, 0, "ESTIMATIVA"),
        ("Diesel e desgaste de implementos por hectare", "vol3", "=25*{diesel}+45", 0, "ESTIMATIVA: 25 litros por hectare nas três operações"),
        ("Refação, garantia e perdas de medição", "rec", 0.02, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel do pátio com galpão, energia, água e internet", 3200, 1, "ESTIMATIVA"),
        ("Combustível e manutenção da caminhonete e das motocicletas", 4500, 1, "ESTIMATIVA: 4.000 km por mês"),
        ("Manutenção do trator, dos implementos e das ferramentas", 2800, 2, "ESTIMATIVA: perto de 8% do valor por ano"),
        ("Seguros (trator, veículos, vida e responsabilidade civil)", 2200, 1, "Dossiê de parâmetros: 3% a 6% do valor do veículo por ano"),
        ("Segurança do trabalho, exames e técnico de segurança por visita", 1500, 2, "ESTIMATIVA"),
        ("Contabilidade, anuidades do conselho, software e telefone", 2300, 1, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=4, aliq_excesso=0.17,
                  nota="Construção de cercas e currais é obra: Simples Nacional, Anexo IV, com a contribuição patronal sobre a folha paga à parte (encargos de "
                       "61%). O imposto incide só sobre o serviço porque os materiais são comprados em nome do cliente. Se a empresa fornecesse os materiais, "
                       "pagaria imposto sobre a obra inteira e a margem desapareceria."),
    ncg=dict(pmr=45, pme=0, pmp=0,
             nota="O banco libera o crédito por etapa medida: 30 a 60 dias entre a medição e o dinheiro na conta. Salários, diesel e alimentação são pagos "
                  "no mês. Sem estoque: os materiais são do cliente."),
    maturacao=dict(inicio=3, meses=20, nivel_inicial=0.25, crescimento=(1.0, 1.0, 1.0),
                   nota="Dois meses para montar a primeira equipe, treinar e fechar a primeira obra. No primeiro ano só a primeira equipe de cerca trabalha; "
                        "a segunda equipe e o curral entram no mês 13 e o regime chega no mês 23. Sem crescimento depois disso: cada equipe nova de cerca "
                        "deixa perto de R$ 10 mil por mês e o caso não assume uma terceira equipe."),
    sazonalidade=[0.6, 0.6, 0.7, 0.8, 1.1, 1.3, 1.4, 1.4, 1.3, 1.2, 0.9, 0.7],
    cenarios=dict(
        P=dict(vol=0.70, preco=0.92, cvar=1.08, fixo=1.08, capex=1.15, atraso=4, dur=1.4),
        O=dict(vol=1.20, preco=1.05, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Demanda medida, mas preço e produtividade sem nenhuma confirmação local. O pessimista usa 30% menos volume (220 m de cerca por dia) e "
                      "preço 8% menor, que é ceder parte da diferença para o empreiteiro informal, com quatro meses de atraso por começar na estação de "
                      "chuva. O otimista usa 20% mais volume (370 m por dia) e 5% a mais de preço, o prêmio que um fazendeiro com parcela de banco travada "
                      "aceitaria pagar. Só no otimista a operação dá resultado positivo.",
    ),
    implantacao=dict(
        etapas="Mês 0: pedir cinco orçamentos reais de cerca e curral a fazendas da região e conversar com dois gerentes de crédito rural. Meses 1 e 2: "
               "abrir a empresa, contratar encarregado e equipe, treinar e montar o alojamento. Mês 3: primeira obra. Mês 7: implementos de pasto. "
               "Mês 13: segunda equipe de cerca e equipe de curral. NÃO ATRATIVO no cenário base: com os preços estimados a operação perde dinheiro "
               "mesmo em regime, e o capital de giro do caso cobre só os dois primeiros anos.",
        prazo="Sessenta dias até a primeira obra. Começar em março ou abril para pegar a estação seca inteira. Regime perto do mês 23.",
        primeiros_clientes="Fazendas com crédito de investimento já aprovado, indicadas por gerentes de banco e por projetistas de crédito rural. Primeira "
                           "obra com desconto em fazenda conhecida da região, para servir de vitrine e medir a produtividade real.",
        parcerias="Projetistas de crédito rural, gerentes do Banco da Amazônia e de cooperativas de crédito, serrarias com madeira documentada, fabricantes "
                  "de tronco e balança e uma usina de calcário.",
        mvp="Uma equipe com perfurador alugado por seis meses: R$ 180 mil. Se a equipe não passar de 250 m por dia ou o fazendeiro não pagar R$ 7 mil por "
            "km de serviço, o negócio formal não fecha a conta.",
    ),
    riscos=[
        ("Empreiteiro informal cobra de 30% a 40% menos na mão de obra", "Vender para quem tem parcela de banco a liberar e risco trabalhista a evitar; não disputar obra só por preço"),
        ("Autuação por condições de trabalho em fazenda (alojamento, transporte, registro)", "Alojamento próprio, registro de todos, técnico de segurança por visita e contrato revisado pelos advogados"),
        ("Chuva de novembro a abril paralisa obra", "Concentrar cercas e currais de maio a outubro; preparo de pasto e manutenção das máquinas na entrada das chuvas"),
        ("Produtividade da equipe abaixo de 310 m por dia", "Apontamento diário, prêmio por metro entregue e encarregado experiente; medir na primeira obra antes de contratar a segunda equipe"),
        ("Atraso do banco na liberação das parcelas", "Contrato com medição quinzenal, entrada de 20% e parada da obra após 45 dias sem pagamento"),
        ("Crédito rural em queda desde 2023 reduz obras financiadas", "Atender também obras pagas com recursos próprios e arrendatários de soja que precisam cercar áreas"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=4, tecnologia=2, nota="Responsável técnico e norma de trabalho rural; equipes alojadas longe, material e máquina em trânsito e obra parada na chuva."),
        risco=dict(mercado=3, preco=4, regulatorio=3, execucao=4, concentracao=3,
                   nota="Demanda medida, mas concorrente informal mais barato, risco trabalhista e dependência de clima e de liberação do banco."),
        escalabilidade=dict(replicabilidade=3, mercado=4, independencia=3,
                            nota="Novas equipes pedem pouco capital, mas cada uma depende de um encarregado bom e de supervisão próxima."),
        aderencia=dict(engenharia=4, juridico=4, financas=3, dados_ia=2, gestao=4,
                       nota="Engenharia para projeto e medição, advocacia para contrato e norma trabalhista, gestão para tocar equipes; dados ajudam pouco."),
    ),
)
