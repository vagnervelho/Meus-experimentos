# -*- coding: utf-8 -*-
"""BC11 — Compliance socioambiental e rastreabilidade bovina para pecuaristas. Dossiê: pesquisa/01_regularizacao_ambiental.md, seção 3."""

CASO = dict(
    cod="BC11", aba="BC11_Rastreabilidade_Bovina",
    nome="Compliance socioambiental e rastreabilidade bovina para pecuaristas (50 fazendas monitoradas, 30 casos de reinserção e 36 mil animais por ano)",
    segmento="Serviços ao agronegócio",
    resumo="Monitoramento de conformidade, reinserção de fazendas bloqueadas e identificação do gado. Não se paga até 2029 e depende da regra de 2030: não atrativo isolado.",
    descricao=dict(
        modelo="A empresa vende três serviços ao pecuarista de corte. Uma mensalidade de R$ 300 por fazenda para monitorar a conformidade: área própria, fornecedores de "
               "bezerro e documentos, com alerta antes de cada venda. O diagnóstico e o plano de reinserção da fazenda bloqueada pelos frigoríficos, a R$ 8 mil por caso. "
               "E a identificação individual do gado (aplicar o brinco, ler e lançar no sistema oficial), a R$ 3,50 por animal. Os dois primeiros pagam as contas. A "
               "identificação tem margem perto de zero e serve para abrir a porteira.",
        problema="Cerca de 40 mil propriedades de Rondônia não conseguem vender gado aos frigoríficos que assinaram acordo com o Ministério Público Federal (MPF). Desde "
                 "julho de 2026 a conta inclui os fornecedores indiretos, o que leva o bloqueio a quem faz cria e recria. O plano nacional de identificação de bovinos "
                 "(PNIB) começa em 2027 pelos protocolos privados, exige o brinco na primeira movimentação a partir de 2030 e cobre todo o rebanho em 2032. O pecuarista "
                 "médio não sabe se está bloqueado, por quê, nem de quem pode comprar bezerro sem herdar o problema.",
        publico="Pecuaristas de corte de Porto Velho e do norte de Rondônia: 1,68 milhão de cabeças no município e 6,66 milhões nos 13 municípios do norte (IBGE, 2025). "
                "O alvo são as fazendas médias e grandes. O Censo Agropecuário de 2017 contou em Porto Velho 202 estabelecimentos com 500 hectares ou mais e 358 entre "
                "200 e 500 hectares. Dos 5.177 estabelecimentos do município, 65,8% têm a pecuária como atividade principal.",
        produtos="Monitoramento mensal de conformidade (R$ 300 por fazenda): cruzamento do Cadastro Ambiental Rural (CAR), dos embargos e dos alertas de desmatamento, "
                 "checagem dos fornecedores de bezerro e relatório antes de cada venda. Diagnóstico e plano de reinserção (R$ 8 mil por caso): causa do bloqueio, mapa, "
                 "documentos e roteiro até a liberação. Identificação individual (R$ 3,50 por animal): aplicação do brinco, leitura e lançamento. O brinco é comprado "
                 "pelo produtor de fabricante habilitado: a revenda tem margem de 10% a 15% e é negócio de loja agropecuária.",
        diferenciais="O serviço é feito de dados, direito e processo, que é o que o grupo sabe fazer. O sócio de tecnologia automatiza as consultas às bases públicas e "
                     "reduz o custo por fazenda. Os advogados do grupo, em sociedade separada, conduzem os acordos com o MPF. A pesquisa não achou concorrente local. "
                     "A fraqueza é comercial: os frigoríficos entregam parte disso de graça.",
        expansao="Se a etapa de 2030 do PNIB for mantida, montar a segunda equipe de campo e levar o serviço a Ariquemes, Buritis e ao eixo da BR-364. Vender o "
                 "monitoramento a confinadores e compradores de gado que precisam checar fornecedores. O caminho mais provável é virar um módulo do escritório de "
                 "regularização ambiental e fundiária do grupo, que atende o mesmo cliente.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho tem o maior rebanho municipal de Rondônia (1.678.295 cabeças, 9,8% do estado) e fica no norte do estado, onde a pecuária cresceu sobre "
                   "áreas com passivo ambiental. O rebanho do município quase dobrou de 2016 a 2024. A pesquisa não encontrou frigorífico em Porto Velho: o gado segue "
                   "para plantas de outros municípios, que aplicam as regras de compra. Também não encontrou empresa local de rastreabilidade.",
        demanda="Reinserção (ESTIMATIVA do dossiê): 40 mil propriedades bloqueadas × 1% ao ano = 400 casos × R$ 8 mil = R$ 3,2 milhões por ano no estado. O caso assume "
                "30 casos por ano (7,5% do estado). Identificação: 25% do rebanho nasce por ano; em Porto Velho, 419.574 animais × R$ 3 = R$ 1,26 milhão por ano se tudo "
                "fosse terceirizado, o que só vira obrigação entre 2030 e 2032. O caso assume 36 mil animais por ano (8,6% dos nascimentos do município). Monitoramento: "
                "50 fazendas, 9% dos 560 estabelecimentos com 200 hectares ou mais. Nenhum desses números é demanda comprovada.",
        clientes="Pecuarista médio e grande, que decide sozinho e compra por indicação do sindicato rural, do contador ou da loja agropecuária. Só paga quando o "
                 "frigorífico recusa o gado ou o banco nega o crédito. Paga por boleto ou Pix, com atraso na entressafra. Quem está bloqueado tem urgência; quem não "
                 "está resiste a pagar mensalidade.",
        concorrentes="O concorrente principal é gratuito: os Escritórios Verdes da JBS regularizam o fornecedor sem cobrar e a empresa oferece consulta socioambiental por "
                     "WhatsApp, com Agrotools e Blip. Há ainda a plataforma de reinserção do instituto da carne de Mato Grosso (Imac) e a federação da agricultura (Faperon) com o "
                     "serviço de aprendizagem rural (Senar), canal natural do produtor. Nenhum concorrente local identificado na pesquisa (confirmar em campo). Competir atendendo quem vende a outros "
                     "frigoríficos, quem tem caso complexo e quem quer checar fornecedores antes de comprar bezerro.",
        barreiras="Poucas barreiras formais, o que facilita a entrada de outros. O brinco do PNIB segue padrão oficial e o sistema é o da agência estadual de defesa "
                  "sanitária (Idaron), que publicou em maio de 2026 uma portaria de credenciamento de empresas, de conteúdo não confirmado. A reinserção exige acordo "
                  "com o MPF ou adesão ao programa de regularização ambiental, com prova de recuperação da área. A barreira real é a confiança do produtor.",
        riscos_comerciais="Não está claro quem paga: o frigorífico subsidia a regularização e 64% do abate de Rondônia passa fora da auditoria do MPF, o que reduz a "
                          "pressão. O calendário do PNIB pode atrasar: o Pará adiou o prazo final em três anos. Os preços de R$ 300 por fazenda, R$ 8 mil por caso e "
                          "R$ 3,50 por animal não foram confirmados em Rondônia. O produtor tende a colocar o brinco no próprio gado, durante a vacinação.",
    ),
    fontes=[
        ("IBGE, Pesquisa da Pecuária Municipal 2025: 1.678.295 bovinos em Porto Velho e 17.089.633 em Rondônia",
         "https://apisidra.ibge.gov.br/values/t/3939/n6/in%20n3%2011/v/105/p/last%201/c79/2670?formato=json", "alta"),
        ("MPF em Rondônia (março de 2025): cerca de 40 mil propriedades do estado não podem vender gado a frigoríficos",
         "https://www.mpf.mp.br/o-mpf/unidades/pr-ro/noticias/mpf-discute-como-propriedades-rurais-embargadas-podem-voltar-a-vender-gado-para-frigorificos-em-rondonia", "média"),
        ("MPF, segundo ciclo unificado de auditorias: só 35,6% do gado de Rondônia passou por frigorífico auditado",
         "https://www.mpf.mp.br/o-mpf/unidades/pr-pa/noticias/docs/resultados-2o-ciclo-unificado-auditorias-tac-carne-legal-mpf.pdf", "média"),
        ("CNA: cronograma da identificação individual obrigatória (2027 protocolos privados, 2030 primeira movimentação, 2032 todo o rebanho)",
         "https://cnabrasil.org.br/noticias/governo-federal-define-cronograma-para-identificacao-individual-obrigatoria-de-bovinos-e-bubalinos", "média"),
        ("O Liberal: MPF passa a contar as vendas de fornecedores indiretos a partir de julho de 2026",
         "https://www.oliberal.com/politica/mpf-aprimora-regras-para-monitorar-fornecedores-indiretos-de-gado-na-amazonia-1.1095484", "média"),
        ("The Agribiz: Escritórios Verdes da JBS regularizam o fornecedor sem cobrar (informação da própria empresa)",
         "https://www.theagribiz.com/?p=307574", "média"),
        ("Baguete: JBS oferece consulta socioambiental gratuita por WhatsApp, com Blip e Agrotools (novembro de 2025)",
         "https://www.baguete.com.br/noticias/jbs-cria-chatbot-com-blip-e-agrotools", "média"),
        ("Forbes: Pará adia em três anos o prazo final de identificação do gado (dezembro de 2025)",
         "https://forbes.com.br/forbes-agro/2025/12/para-adia-prazo-final-para-identificacao-de-gado-em-tres-anos/", "média"),
        ("Portaria Idaron 405, de 28/05/2026: credenciamento de pessoas jurídicas (alcance sobre rastreabilidade não confirmado)",
         "https://www.legisweb.com.br/legislacao/?id=496395", "baixa"),
        ("Dossiê de pesquisa do estudo (regularização ambiental, seção 3): contas de mercado, preços de referência não verificados e lacunas", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Sala comercial alugada de 60 m² em Porto Velho, sem loja. O trabalho de campo é feito no curral do cliente, com os vaqueiros da fazenda. Não há "
                  "estoque: o brinco é do produtor.",
        equipamentos="Uma picape leve seminova, dois bastões leitores de brinco eletrônico, aplicadores, tablets de campo, GPS e uma estação de geoprocessamento. "
                     "O conjunto custa cerca de R$ 145 mil. No período de chuva a picape leve não entra em todas as estradas: a agenda de campo se concentra na seca.",
        sistemas="Plataforma própria que cruza toda semana o CAR, as listas de embargo do Ibama e do estado e os alertas de desmatamento por satélite, para cada "
                 "fazenda e para cada fornecedor de bezerro. É aqui que dados e IA ajudam de verdade: leitura automática de documentos, alerta antes da venda e "
                 "relatório pronto para o frigorífico. Aplicativo de campo para ler os brincos sem internet.",
        fornecedores="Fabricantes de brinco habilitados pelo Ministério da Agricultura (o produtor compra direto), fornecedores de leitores, imagens de satélite "
                     "públicas e pagas, e a sociedade de advogados dos sócios para os acordos com o MPF.",
        papel_socios="Um sócio em tempo integral como gestor e vendedor: visita sindicatos, fecha contratos e conduz os casos de reinserção com o analista. O sócio de "
                     "tecnologia dedica um quarto do tempo à plataforma. Os advogados atuam pela sociedade de advogados, paga por caso. O sócio de finanças define os "
                     "preços e acompanha a margem por serviço, sem pró-labore neste caso.",
        especialistas="Analista ambiental com prática em geoprocessamento e CAR; técnico agropecuário com experiência em manejo de curral; engenheiro agrônomo ou "
                      "florestal que assina os mapas, pago por caso. Na etapa de 2030, um auxiliar de campo e um segundo analista.",
        complexidade="Baixa na operação e alta na venda. O serviço é de escritório, com uma pessoa em campo. A dificuldade está em convencer o produtor a pagar por algo "
                     "que o frigorífico oferece de graça e em depender de um calendário do governo.",
    ),
    pessoal=[
        ("Analista ambiental e de geoprocessamento", 1, 4500, 2, "ESTIMATIVA: sem dado local de salário"),
        ("Técnico agropecuário de campo (identificação e leitura)", 1, 3200, 3, "Parâmetros do estudo: técnico agrícola de R$ 2.500 a R$ 3.500 (não verificado)"),
        ("Auxiliar de campo", 1, 2000, 49, "Trabalhador agropecuário em Rondônia: mediana de R$ 2.000 (CAGED, 2026). Entra no ano 5, quando o volume passa de 5 mil animais por mês"),
        ("Segundo analista ambiental", 1, 4500, 37, "Entra com a etapa de 2030"),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 1.0, 1, "Tempo integral: vendas, casos de reinserção e rotina"),
        ("Tecnologia e dados (plataforma de monitoramento)", 1, 8000, 0.25, 1, "Um quarto do tempo"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Veículos", "Picape leve seminova", "={picape}", 0, 5, 0.40, "ESTIMATIVA: zero km custa de R$ 115 mil a R$ 152 mil (Fiat Strada 2026)"),
        ("Equipamentos e máquinas", "Bastões leitores de brinco eletrônico, aplicadores, tablets de campo e GPS", 30000, 0, 5, 0.20, "ESTIMATIVA: sem cotação"),
        ("Tecnologia e sistemas", "Plataforma de monitoramento (cruzamento de bases públicas, alertas e painel do cliente)", 45000, 0, 4, 0.0,
         "ESTIMATIVA: desenvolvimento conduzido pelo sócio de tecnologia"),
        ("Tecnologia e sistemas", "Computadores e estação de geoprocessamento", 18000, 0, 4, 0.10, "ESTIMATIVA"),
        ("Instalações e obras", "Mobiliário e adequação da sala", 10000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, credenciamento na Idaron (se exigido) e treinamento em manejo e no sistema oficial", 15000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Dias de campo com sindicatos rurais, material e visitas", 20000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=390000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=150000, texto="Um sócio e um analista, sem picape nem equipe de campo, por 9 meses. Vendem diagnósticos e assinaturas com bases públicas e planilha; a "
                               "identificação é feita por técnico autônomo pago por diária. Testa se o pecuarista paga R$ 300 por mês e R$ 8 mil por caso."),
    drivers=[
        ("fazendas", "Fazendas com monitoramento mensal na maturidade", "fazendas", 50, "ESTIMATIVA: 9% dos 560 estabelecimentos com 200 ha ou mais de Porto Velho (Censo Agro 2017)", "int", True),
        ("mensal_monit", "Mensalidade de monitoramento por fazenda", "R$/mês", 300.0, "ESTIMATIVA: sem preço local; a JBS oferece consulta gratuita. VALIDAR", "brl2", True),
        ("casos_mes", "Diagnósticos de reinserção por mês", "casos", 2.5, "ESTIMATIVA: 30 por ano, 7,5% dos 400 casos que o dossiê estima para Rondônia", "num2", True),
        ("ticket_caso", "Preço do diagnóstico e plano de reinserção", "R$/caso", 8000, "Dossiê: R$ 8 mil por caso (estimativa não verificada)", "brl", True),
        ("animais_dia", "Animais identificados por dia de curral", "animais", 400, "ESTIMATIVA: 50 a 55 por hora, com os vaqueiros da fazenda", "int"),
        ("dias_curral", "Dias de curral por mês", "dias", 7.5, "ESTIMATIVA: demanda voluntária até 2029; o resto é deslocamento, chuva e ociosidade", "num2"),
        ("animais_mes", "Animais identificados por mês (derivado)", "animais", "={animais_dia}*{dias_curral}", "36 mil por ano: 8,6% dos nascimentos de Porto Velho", "int"),
        ("preco_cabeca", "Preço da identificação por animal (aplicação, leitura e lançamento)", "R$/animal", 3.50, "Dossiê: R$ 2 a R$ 5 por cabeça (não verificado); meio da faixa", "brl2"),
        ("picape", "Preço de uma picape leve seminova", "R$", 95000, "ESTIMATIVA: mesmo valor do caso-modelo", "brl"),
    ],
    receitas=[
        ("Monitoramento mensal de conformidade", "fazendas/mês", "={fazendas}", "={mensal_monit}"),
        ("Diagnóstico e plano de reinserção", "casos/mês", "={casos_mes}", "={ticket_caso}"),
        ("Identificação individual de bovinos", "animais/mês", "={animais_mes}", "={preco_cabeca}"),
    ],
    cvar=[
        ("Combustível e diárias de campo da identificação", "vol3", 1.20, 0, "ESTIMATIVA: 2.500 km por mês com gasolina a R$ 7,40 e 12 diárias de R$ 130, sobre 3.000 animais"),
        ("Visita à fazenda, anotação de responsabilidade técnica e taxas por caso", "vol2", 900, 0, "ESTIMATIVA: deslocamento e profissional que assina o mapa"),
        ("Apoio jurídico por caso (sociedade de advogados separada)", "rec2", 0.15, 0, "ESTIMATIVA: a advocacia não pode ficar na mesma empresa"),
        ("Comissão de indicação (sindicatos, lojas agropecuárias, contadores)", "rec", 0.03, 0, "ESTIMATIVA"),
        ("Inadimplência", "rec", 0.02, 0, "ESTIMATIVA: produtor rural atrasa na entressafra"),
    ],
    fixos=[
        ("Aluguel de sala comercial (60 m²)", 1800, 1, "ESTIMATIVA"),
        ("Energia, água e internet", 600, 1, "ESTIMATIVA"),
        ("Contabilidade, sistema de gestão e seguro de responsabilidade civil", 2100, 1, "ESTIMATIVA"),
        ("Imagens de satélite, licenças de geoprocessamento e hospedagem da plataforma", 2000, 3, "ESTIMATIVA"),
        ("Seguro, manutenção e licenciamento da picape", 1100, 3, "ESTIMATIVA: seguro de 4% do valor ao ano e R$ 800 por mês de manutenção"),
        ("Marketing, feiras e visitas a sindicatos rurais", 1500, 3, "ESTIMATIVA"),
        ("Equipamentos de proteção, treinamentos e manutenção dos leitores", 500, 3, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=6, aliq_excesso=0.17,
                  nota="Consultoria ambiental e serviços de apoio à pecuária no Simples Nacional. A folha com pró-labore passa de 28% da receita, o que leva a "
                       "consultoria ao Anexo III. Com R$ 550 mil por ano a alíquota efetiva fica perto de 10%."),
    ncg=dict(pmr=30, pme=0, pmp=0, nota="Mensalidades e casos pagos em 30 dias, em média; sem estoque (o brinco é comprado pelo produtor)."),
    maturacao=dict(inicio=3, meses=18, nivel_inicial=0.10, crescimento=(1.0, 1.4, 1.8),
                   nota="Meses 1 e 2: abertura, plataforma e contratações. A carteira leva 18 meses para encher. Os anos 4 e 5 (março de 2030 em diante) crescem "
                        "40% e 80% porque o PNIB passa a exigir o brinco na primeira movimentação; se o calendário atrasar, esse crescimento não vem."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.65, preco=0.90, cvar=1.08, fixo=1.06, capex=1.10, atraso=4, dur=1.4),
        O=dict(vol=1.25, preco=1.05, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Mercado novo, sem preço local e com concorrente gratuito: o pessimista corta 35% do volume e 10% do preço, atrasa 4 meses e alonga a "
                      "maturação em 40%. Equivale a 32 fazendas, 20 casos por ano e ao adiamento da etapa de 2030, como o Pará fez. O otimista supõe que a regra dos "
                      "fornecedores indiretos e a lei europeia antidesmatamento apertem o produtor mais cedo.",
    ),
    implantacao=dict(
        etapas="Mês 0: abrir a empresa, contratar o analista, montar a primeira versão da plataforma com bases públicas e consultar a Idaron sobre o credenciamento. "
               "Meses 1 e 2: comprar a picape e os leitores, contratar o técnico e fazer dias de campo com sindicatos. Mês 3: primeiros diagnósticos e assinaturas. "
               "Meses 4 a 20: formar a carteira de 50 fazendas. Em 2029: decidir sobre a segunda equipe conforme o calendário do PNIB.",
        prazo="Cerca de 90 dias até a primeira nota fiscal. Nenhuma licença demorada foi confirmada; o credenciamento da Idaron precisa ser verificado. A carteira "
              "leva 18 meses para encher, porque o produtor só contrata quando sente o bloqueio. Dos R$ 650 mil do caso, R$ 390 mil cobrem os prejuízos até a "
              "etapa de 2030.",
        primeiros_clientes="Oferecer consulta gratuita de situação (bloqueado ou não, e por quê) em parceria com o sindicato rural de Porto Velho e com lojas "
                           "agropecuárias, e converter os bloqueados em casos pagos. Procurar recriadores e confinadores que precisam checar fornecedores indiretos. "
                           "Meta: 5 casos e 10 assinaturas nos primeiros seis meses.",
        parcerias="Sindicato rural, Faperon e Senar, escritórios de contabilidade rural, lojas agropecuárias, leiloeiras, frigoríficos de médio porte sem estrutura "
                  "própria de regularização e a sociedade de advogados dos sócios.",
        mvp="Versão de R$ 150 mil: um sócio e um analista, sem picape nem equipe de campo, por 9 meses. Se nesse prazo não houver 15 assinaturas e 10 casos pagos, "
            "encerrar ou incorporar o serviço ao escritório de regularização ambiental do grupo. Como negócio isolado, o caso não é atrativo hoje: reavaliar em "
            "2028-2029, quando a etapa de 2030 estiver confirmada.",
    ),
    riscos=[
        ("O frigorífico regulariza de graça e o produtor não paga", "Atender quem a JBS não atende: fornecedor indireto, quem vende a frigoríficos menores e casos com "
                                                                     "embargo; cobrar parte do caso no êxito"),
        ("O calendário do PNIB atrasa, como no Pará", "Não contratar a segunda equipe antes de a etapa de 2030 estar confirmada; tratar a identificação como serviço acessório"),
        ("Preços não confirmados em Rondônia", "Testar preço com 20 pecuaristas antes de abrir; começar pela versão reduzida de R$ 150 mil"),
        ("A identificação por animal dá margem perto de zero", "Lote mínimo de 300 cabeças por visita, rota com várias fazendas e deslocamento cobrado à parte"),
        ("Plataformas nacionais com escala ocupam o monitoramento", "Vender atendimento local e solução do bloqueio, não software; usar bases públicas e manter o custo baixo"),
        ("Erro em diagnóstico gera responsabilidade", "Mapas assinados por profissional habilitado, contrato redigido pelos advogados e seguro de responsabilidade civil"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=2, tecnologia=3, nota="Depende de regras do MPF, do Ministério da Agricultura e da Idaron; uma picape, sem estoque; geoprocessamento e dados."),
        risco=dict(mercado=5, preco=4, regulatorio=5, execucao=2, concentracao=2,
                   nota="Mercado novo, com concorrente gratuito, preços não confirmados e crescimento preso a um calendário que já escorregou em outro estado."),
        escalabilidade=dict(replicabilidade=4, mercado=4, independencia=3,
                            nota="A plataforma atende outras regiões com pouco capital e o rebanho de Rondônia é dez vezes o de Porto Velho; a venda depende do sócio."),
        aderencia=dict(engenharia=2, juridico=5, financas=3, dados_ia=5, gestao=4,
                       nota="Direito ambiental e dados são o centro do serviço; engenharia quase não entra."),
    ),
)
