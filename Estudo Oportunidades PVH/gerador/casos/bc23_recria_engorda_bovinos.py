# -*- coding: utf-8 -*-
"""BC23 — Recria e engorda de bovinos em pasto arrendado (caso de referência). Dossiê: pesquisa/03_producao_agroindustria.md, seção 7; preços: pesquisa/09_parametros_custos_precos.md, bloco F."""

CASO = dict(
    cod="BC23", aba="BC23_Recria_Engorda",
    nome="Recria e engorda de bovinos em pasto arrendado (130 cabeças em rotação, caso de referência)",
    segmento="Produção agropecuária",
    resumo="Compra bezerros, engorda 20 meses em pasto arrendado e vende boi gordo ao frigorífico. Referência: rende pouco para o risco de preço e não ocupa os sócios.",
    descricao=dict(
        modelo="A empresa compra bezerros Nelore de 12 meses (240 kg, R$ 3.436 por cabeça), paga arrendamento de pasto por cabeça por mês e vende o boi com 18 arrobas "
               "ao frigorífico, cerca de 20 meses depois (R$ 376 por arroba em Ariquemes em dezembro de 2026). Ganha a diferença entre o boi gordo (R$ 6.768) e o "
               "custo do bezerro mais pasto, suplemento, sanidade e frete (R$ 5.056). Cada venda paga a reposição do bezerro.",
        problema="Não resolve dor de cliente: é uma aplicação de capital em gado. Entra na planilha como referência porque é o investimento mais comum em Rondônia e "
                 "serve de régua para os outros casos. O dossiê classifica como fraco: rende pouco acima dos juros básicos, com risco de preço.",
        publico="Frigoríficos de Rondônia, que abateram 3,6 milhões de cabeças em 2025. Compram qualquer lote com guia de trânsito e origem sem embargo ambiental. "
                "O caso vende 78 cabeças por ano.",
        produtos="Boi gordo de 18 arrobas (540 kg vivo), vendido por arroba ao frigorífico mais próximo. Sem marca e sem prêmio: o preço é o do dia.",
        diferenciais="Quase nenhum. Finanças e dados ajudam a escolher a hora de comprar e vender e a travar preço; advogados ajudam no contrato de arrendamento e na "
                     "checagem ambiental da área. O ganho de peso depende do pasto e do manejo, que não são competência do grupo.",
        expansao="Mais capital compra mais cabeças na mesma proporção, sem ganho de escala relevante. Semiconfinamento ou boitel encurtam o ciclo, mas a conta do "
                 "dossiê para o boitel deixa só R$ 166 por cabeça em 100 dias. Não há caminho claro para virar negócio maior.",
    ),
    mercado=dict(
        porque_pvh="Rondônia tem um dos maiores rebanhos do país, frigoríficos em Porto Velho e no eixo da BR-364, pasto formado e cotação diária da arroba. "
                   "Pasto arrendado dispensa comprar terra (um anúncio de 2026 pede R$ 32 mil por hectare perto de Alto Paraíso).",
        demanda="A demanda não é a dúvida: os frigoríficos compram tudo. Rondônia abateu 3,6 milhões de cabeças em 2025; o caso vende 78 por ano. Em 2025, 36,3% "
                "do abate foi de vacas e o rebanho caiu 6,2%, o que costuma anteceder bezerro caro. O Cepea registra o bezerro subindo mais que o boi gordo em 2026.",
        clientes="Compradores de gado dos frigoríficos. Pagam à vista ou em até 30 dias, pelo peso da carcaça e pela cotação do dia. Exigem guia de trânsito "
                 "animal e fazenda de origem sem embargo.",
        concorrentes="Milhares de pecuaristas, quase todos com terra própria e custo menor. O Grupo Rovema faz terminação intensiva na Fazenda Serra Verde, em "
                     "Porto Velho (resultado de busca, confiança baixa). Não há como competir em custo: o caso apenas acompanha o mercado.",
        barreiras="Baixas: cadastro na agência de defesa agropecuária (Idaron), guia de trânsito e um contrato de arrendamento. A barreira real é achar pasto bom "
                  "em área sem embargo e um parceiro de confiança para o manejo diário.",
        riscos_comerciais="Preço da arroba (faixa de R$ 360 a R$ 385 em Rondônia no fim de 2026): com a arroba 10% menor o retorno cai quase pela metade. "
                          "Reposição cara: o bezerro variou de R$ 2.850 a R$ 3.700. O arrendamento por cabeça não tem nenhuma evidência local: R$ 45 é ordem de grandeza.",
    ),
    fontes=[
        ("Agrolink, Ariquemes, 01/12/2026: boi gordo a R$ 376 por arroba e vaca gorda a R$ 346,50", "https://www.agrolink.com.br/cotacoes/ro/ariquemes", "alta"),
        ("Safras & Mercado, Vilhena, 03/12/2026: boi gordo a R$ 385 por arroba a prazo (R$ 380 na semana anterior)", "https://safras.com.br/?p=90984", "alta"),
        ("Scot Consultoria, 21/05/2026: bezerro Nelore de 12 meses (240 kg) em Rondônia a R$ 3.436 (citado por Compre Rural; página exata não confirmada)",
         "https://www.comprerural.com/bezerro-bate-r2-75559-cab-veja-onde-esta-mais-barato/", "média"),
        ("Cepea: preço do bezerro sobe mais que o do boi gordo em 2026",
         "https://www.canalrural.com.br/pecuaria/preco-do-bezerro-sobe-mais-que-o-do-boi-gordo-em-2026-aponta-cepea/", "média"),
        ("Simulação nacional de aluguel de pasto em 2026: R$ 60 e R$ 90 por cabeça a cada 30 dias (não é preço de Rondônia)",
         "https://comprerural.com/aluguel-de-pasto-compensa-veja-como-calcular-o-custo-e-a-margem-na-engorda-do-gado/", "baixa"),
        ("Contrato futuro do boi gordo na B3 para dezembro de 2026: cerca de R$ 410 por arroba (não é preço físico de Rondônia)",
         "https://comprerural.com/boi-gordo-ganha-forca-em-algumas-pracas-mas-frigorificos-seguram-altas-em-outras/", "média"),
        ("IBGE, dados oficiais reunidos no estudo: 3,6 milhões de cabeças abatidas em Rondônia em 2025, 36,3% de vacas; rebanho 6,2% menor", "https://sidra.ibge.gov.br", "alta"),
        ("Arrendamento de pasto no norte de Rondônia: nenhuma evidência encontrada; ordem de grandeza de R$ 30 a R$ 45 por cabeça por mês (arquivo 09 do estudo, "
         "não verificado). Dossiê (arquivo 03, seção 7): conta de referência com margem de R$ 1.510 por cabeça em 20 meses", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Sem imóvel próprio. Pasto arrendado por cabeça no eixo Porto Velho, Candeias do Jamari e Itapuã do Oeste, em fazenda com curral, água e cerca "
                  "em ordem. Escritório na casa de um sócio.",
        equipamentos="Balança móvel, cochos de suplemento e material de manejo e identificação. Fretes de compra e venda em caminhões boiadeiros de terceiros.",
        sistemas="Planilha de pesagens por animal a cada 60 dias, custo acumulado por lote e ponto de venda. Acompanhamento diário da arroba e do bezerro. "
                 "Consulta de embargos e de sobreposição com áreas protegidas antes de assinar o arrendamento.",
        fornecedores="Criadores e leilões de bezerros da região, dono do pasto (arrendamento e vaqueiro), lojas agropecuárias (sal mineral, vacinas e vermífugos) "
                     "e transportadores de gado.",
        papel_socios="Um sócio com seis horas por semana: compra e venda dos lotes, duas visitas por mês, pesagens e contas. Os outros quatro não têm função. "
                     "É o ponto fraco do caso: não ocupa nem remunera o grupo.",
        especialistas="Veterinário ou zootecnista por visita para o protocolo sanitário e a suplementação (dentro do custo por cabeça). Vaqueiro do dono do pasto "
                      "ou diarista para o manejo.",
        complexidade="Baixa na gestão e alta no campo: o resultado depende de pasto, chuva e manejo que os sócios não controlam no dia a dia. Seca e fumaça de "
                     "agosto a outubro reduzem o ganho de peso.",
    ),
    pessoal=[],
    socios=[
        ("Gestor do rebanho (compra, venda, visitas e contas)", 1, 8000, 0.15, 1, "Seis horas por semana"),
    ],
    encargos=0.68, beneficio=500, encargo_prolabore=0.20,
    investimento=[
        ("Estoque inicial", "Compra do lote inicial: 130 bezerros Nelore de 12 meses (240 kg)", "={cabecas}*{bezerro}", 0, 0, 0.0,
         "Scot, 21/05/2026: R$ 3.436 por cabeça. Revenda zero aqui porque o valor do rebanho no ano 5 já está no capital de giro final"),
        ("Equipamentos e máquinas", "Balança móvel, cochos de suplemento e material de manejo e identificação", 25000, 0, 8, 0.20, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Cadastro na Idaron, contrato de arrendamento, checagem ambiental da área e abertura", 10000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=265000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=200000, texto="Um lote de 40 bezerros (uma carreta) em pasto arrendado por um ciclo: R$ 137 mil de bezerros e R$ 65 mil de pasto, suplemento, "
                               "sanidade e frete. Testa o ganho de peso real, o custo do arrendamento e o parceiro de manejo. Só faz sentido como destino de "
                               "caixa ocioso, não como negócio do grupo."),
    drivers=[
        ("cabecas", "Cabeças em rotação no pasto", "cabeças", 130, "Dossiê: com R$ 1 milhão cabem cerca de 200; o caso usa menos para sobrar reserva", "int", True),
        ("ciclo_meses", "Duração do ciclo (240 a 540 kg)", "meses", 20, "Dossiê: ganho de 0,5 kg por dia (sem fonte verificada)", "int", True),
        ("vendas_mes", "Cabeças vendidas por mês em regime (derivado)", "cabeças/mês", "={cabecas}/{ciclo_meses}", "Média; na prática a venda sai em lotes", "num2"),
        ("arrobas", "Peso de venda por cabeça", "arrobas", 18, "Dossiê: 540 kg vivo", "int"),
        ("arroba", "Preço da arroba do boi gordo", "R$/@", 376.0, "Agrolink, Ariquemes, 01/12/2026. Faixa em Rondônia: R$ 360 a 385", "brl2", True),
        ("bezerro", "Preço do bezerro Nelore de 12 meses (240 kg)", "R$/cabeça", 3436.0, "Scot, 21/05/2026. Faixa: R$ 2.850 a 3.700", "brl", True),
        ("arrend", "Arrendamento de pasto por cabeça por mês", "R$/cabeça/mês", 45.0,
         "Arquivo 09: R$ 30 a 45, sem evidência local; usado o teto. O dossiê 03 usa R$ 50. VALIDAR", "brl2", True),
        ("suplemento", "Suplemento mineral e proteinado por cabeça no ciclo", "R$/cabeça", 330.0, "Dossiê (sem fonte verificada)", "brl"),
        ("sanidade", "Sanidade, mão de obra e fretes por cabeça no ciclo", "R$/cabeça", 330.0, "Dossiê (sem fonte verificada)", "brl"),
        ("mortalidade", "Perda por mortalidade por cabeça vendida", "R$/cabeça", 60.0, "Dossiê: perto de 1,5% do valor do animal", "brl"),
    ],
    receitas=[
        ("Boi gordo vendido ao frigorífico", "cabeças/mês", "={vendas_mes}", "={arrobas}*{arroba}"),
    ],
    cvar=[
        ("Bezerro de reposição", "vol1", "={bezerro}", 1, "Cada boi vendido é reposto por um bezerro"),
        ("Arrendamento de pasto no ciclo", "vol1", "={arrend}*{ciclo_meses}", 1, "R$ 45 por cabeça por mês durante 20 meses"),
        ("Suplemento mineral e proteinado", "vol1", "={suplemento}", 1, "Dossiê"),
        ("Sanidade, mão de obra e fretes", "vol1", "={sanidade}", 1, "Dossiê"),
        ("Mortalidade", "vol1", "={mortalidade}", 1, "Dossiê"),
    ],
    fixos=[
        ("Contabilidade rural e obrigações fiscais", 900, 1, "ESTIMATIVA"),
        ("Visitas à fazenda (duas por mês) e pesagens", 900, 1, "ESTIMATIVA: cerca de 400 km por visita, gasolina a R$ 7,40 por litro"),
        ("Seguro, taxas da Idaron e identificação dos animais", 400, 1, "ESTIMATIVA"),
    ],
    tributos=dict(regime=2, aliq_receita=0.0205, irpj_csll=0.0228,
                  nota="Atividade rural em pessoa jurídica: contribuição previdenciária rural de 2,05% da receita e imposto de renda e contribuição social de "
                       "2,28% (Lucro Presumido). PIS e Cofins ficam suspensos na venda de boi vivo ao frigorífico. Como pessoa física a contribuição seria de "
                       "1,5% (valor usado no dossiê), com imposto de renda sobre o resultado: comparar com o contador."),
    ncg=dict(pmr=15, pme=600, pmp=0,
             nota="O rebanho é estoque em formação: 20 meses (600 dias) entre a compra do bezerro e a venda do boi. Bezerro e pasto são pagos à vista. "
                  "O frigorífico paga à vista ou em até 30 dias."),
    maturacao=dict(inicio=21, meses=1, nivel_inicial=1.0, crescimento=(1.0, 1.0, 1.0),
                   nota="Vinte meses sem receita até o primeiro boi gordo. O modelo trata as vendas como média mensal de 6,5 cabeças a partir do mês 21 e lança o "
                        "custo do rebanho em formação (bezerro, pasto, suplemento e sanidade) no capital de giro nesse mês; na prática a venda sai em lotes e "
                        "o custeio é pago mês a mês. Sem crescimento: o capital fica todo no rebanho."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.92, preco=0.90, cvar=1.06, fixo=1.05, capex=1.08, atraso=3, dur=1.0),
        O=dict(vol=1.03, preco=1.08, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=1.0),
        justificativa="O risco é de preço, não de volume: o gado engordado sempre tem comprador. O pessimista usa arroba a R$ 338 (10% menor, o teste do dossiê), "
                      "bezerro e pasto 6% mais caros (bezerro a R$ 3.640, perto do teto da faixa), ciclo de 23 meses por seca e 8% menos cabeças vendidas. "
                      "O otimista usa arroba a R$ 406, perto do contrato futuro de dezembro, e custos 3% menores.",
    ),
    implantacao=dict(
        etapas="Mês 0: escolher a área (consulta de embargos, cadastro ambiental e vistoria de pasto, água e curral), assinar o arrendamento por cabeça, "
               "cadastrar na Idaron e comprar o lote de bezerros. Meses 1 a 20: suplementação, vacinas e pesagem a cada 60 dias. Do mês 21 em diante: venda dos "
               "bois gordos e reposição. O caso é FRACO e fica como referência: retorno abaixo da taxa mínima do estudo.",
        prazo="Trinta a sessenta dias entre a decisão e os bezerros no pasto. A primeira receita só chega cerca de 20 meses depois.",
        primeiros_clientes="Não há venda a conquistar: cotar com dois ou três frigoríficos na semana do embarque e vender pelo melhor preço de carcaça. "
                           "Avaliar venda a termo de parte do lote quando o mercado futuro pagar acima do orçamento.",
        parcerias="Dono do pasto (arrendamento com vaqueiro), um comprador de gado de confiança para a escolha dos bezerros, veterinário e loja agropecuária.",
        mvp="Um lote de 40 bezerros por um ciclo: R$ 200 mil. Serve para medir ganho de peso e custo real do pasto. Se o ganho ficar abaixo de 0,45 kg por dia "
            "ou o pasto acima de R$ 55 por cabeça por mês, o retorno não cobre o risco.",
    ),
    riscos=[
        ("Queda da arroba (10% a menos corta o retorno quase pela metade)", "Venda a termo ou trava no mercado futuro de parte do lote; não vender na safra de pasto"),
        ("Bezerro caro na reposição (subiu mais que o boi gordo em 2026)", "Comprar garrotes ou bois magros quando a relação de troca piorar; alongar o intervalo entre lotes"),
        ("Arrendamento sem preço local verificado (R$ 30 a 45 por cabeça por mês)", "Cotar três áreas antes de comprar o gado; contrato por 24 meses com preço fixo"),
        ("Área arrendada com embargo ou passivo ambiental (o frigorífico recusa o lote)", "Consulta de embargos e análise do cadastro ambiental pelos advogados antes do contrato"),
        ("Roubo de gado, seca e fumaça", "Área com vaqueiro residente, seguro do rebanho, suplementação reforçada de agosto a outubro"),
        ("Ganho de peso abaixo de 0,5 kg por dia alonga o ciclo", "Pesagens a cada 60 dias e troca de pasto ou venda antecipada se o ganho não vier"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=2, logistica=2, tecnologia=2, nota="Cadastro sanitário e guia de trânsito; manejo simples, feito por terceiros no pasto arrendado."),
        risco=dict(mercado=2, preco=5, regulatorio=3, execucao=3, concentracao=3,
                   nota="Venda garantida, mas a preço de commodity; depende de clima, do pasto de terceiros e de área sem embargo."),
        escalabilidade=dict(replicabilidade=2, mercado=5, independencia=4,
                            nota="Mercado enorme, mas crescer exige capital na mesma proporção, sem ganho de escala; roda quase sem os sócios."),
        aderencia=dict(engenharia=1, juridico=2, financas=3, dados_ia=2, gestao=2,
                       nota="Só finanças (trava de preço) e advocacia (arrendamento e checagem ambiental) agregam; o resto do grupo fica sem função."),
    ),
)
