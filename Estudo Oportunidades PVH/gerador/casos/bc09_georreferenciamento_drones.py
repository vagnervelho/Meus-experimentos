# -*- coding: utf-8 -*-
"""BC09 — Georreferenciamento, topografia e aerolevantamento com drones (empresa de campo).
Dossiê: pesquisa/01_regularizacao_ambiental.md, seções 1 (parte de campo) e 6. Veredito do dossiê: MEDIO (serviço de campo é commodity)."""

CASO = dict(
    cod="BC09", aba="BC09_Georreferenciamento",
    nome="Georreferenciamento, topografia e aerolevantamento com drones (2 equipes de campo e 1 drone)",
    segmento="Serviços ao agronegócio",
    resumo="Empresa de campo: mede imóveis rurais, faz topografia de obras e mapeia com drone. Preço concorrido e margem curta: não paga o capital no caso-base.",
    descricao=dict(
        modelo="A empresa cobra por serviço de campo. Três fontes: medição de imóvel rural com certificação no Incra e cadastro ambiental (R$ 7 mil por imóvel), diária de equipe "
               "de topografia para obras, loteamentos e mineração (R$ 2.100) e mapeamento com drone (R$ 5.500 por projeto). Cada equipe tem um chefe de campo, um auxiliar, um "
               "veículo e um par de receptores de satélite de precisão. O resultado depende de quantos dias por mês cada equipe consegue faturar.",
        problema="O dono de terra precisa da medição certificada para vender, desmembrar, inventariar, tomar crédito ou titular a posse. Construtoras e loteadores precisam de "
                 "levantamento rápido e confiável antes de projetar e de medir a obra. Hoje compram de topógrafos autônomos, com prazo incerto e sem padrão de entrega.",
        publico="Pecuaristas e sojicultores médios e grandes, posseiros com chance real de título, compradores de terra, construtoras, loteadores, mineradoras e órgãos públicos. "
                "Rondônia tem mais de 173 mil cadastros ambientais rurais ativos. O número de imóveis rurais de Porto Velho e o volume de obras não foram encontrados na pesquisa.",
        produtos="Georreferenciamento de imóvel rural com certificação e retificação do Cadastro Ambiental Rural: R$ 7 mil por imóvel pequeno ou médio (áreas grandes: R$ 15 a R$ 60 "
                 "por hectare). Diária de topografia: R$ 2.100 (faixa de R$ 1.800 a R$ 3.000). Mapeamento com drone, com curvas de nível e cálculo de volume: R$ 5.500 "
                 "(faixa nacional de R$ 2.500 a R$ 12.000 até 50 hectares). Nenhum desses preços foi confirmado em Porto Velho.",
        diferenciais="Poucos. O serviço é parecido entre os concorrentes e o cliente compara preço. O grupo pode ganhar em prazo, em padrão de entrega e na venda para "
                     "construtoras conhecidas dos sócios. A força jurídica do grupo não é usada aqui. O dossiê recomenda este serviço como parte do BC07, não como negócio principal.",
        expansao="Terceira equipe se a ocupação passar de 80%. Drone com sensor a laser (cerca de R$ 300 mil) só com contrato firmado de mineração ou energia. Subir na cadeia: "
                 "processo fundiário e ambiental (BC07) e regularização urbana (BC10), onde está a margem.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho tem o maior rebanho de Rondônia, uma fila de titulação travada e obras e ativos citados no dossiê sem verificação: acesso ao porto novo, concessão "
                   "da BR-364, usinas do rio Madeira e mineração de cassiterita perto de Ariquemes. O governo estadual licitou em 2025 a regularização de um núcleo urbano de 348.980 m² na capital.",
        demanda="Não há medida do mercado. O prazo legal do georreferenciamento foi adiado para 2029, o que tirou a urgência: a demanda vem de venda, crédito, inventário e "
                "titulação. Uma missão do Incra fez 1.051 atendimentos e entregou 49 títulos, sinal de fila. O caso-base assume 50 imóveis rurais por ano, 180 diárias de obra e "
                "36 voos, com as duas equipes ocupadas em 70% dos dias úteis. O dossiê usa ocupação maior (18 diárias por equipe) e a chama de premissa frágil.",
        clientes="Produtor rural: decide por preço e indicação do cartório, do contador ou do vizinho; paga metade na contratação. Construtora e loteador: pagam em 30 a 45 dias e "
                 "querem prazo. Órgão público: compra por licitação, com atestado técnico e menor preço.",
        concorrentes="SOLO Topografia e Georreferenciamento e VK Agrimensura e Cartografia, que disputaram a licitação estadual de 2025. Js Topografia, Dutra Topografia e Gtop "
                     "Topografia, listadas em Porto Velho. Topógrafos autônomos em guerra de preço. O programa público GeoRondônia mede de graça os assentamentos. Competir "
                     "com prazo, padrão de entrega e pacote com drone; não disputar o pequeno produtor.",
        barreiras="Profissional credenciado no Incra, com registro no conselho de engenharia ou no conselho dos técnicos e anotação de responsabilidade por serviço. Para o "
                  "drone: inscrição no Ministério da Defesa para aerolevantamento, cadastro na agência de aviação civil e autorização de voo. O capital é baixo e a técnica é "
                  "conhecida: a barreira é relacionamento com construtoras, cartórios e cadastro de fornecedor de usinas e concessionárias.",
        riscos_comerciais="Guerra de preço com autônomos. Obra pública é cíclica. Chuva de novembro a abril reduz o campo e fumaça de junho a setembro atrapalha o voo. "
                          "Nova prorrogação do prazo do georreferenciamento é plausível. No caso-base a margem é de 10% no ano 3 e o valor presente é negativo: sozinho, o negócio não se justifica.",
    ),
    fontes=[
        ("Agência Brasil (outubro de 2025): prazo do georreferenciamento de imóveis rurais adiado para 21/10/2029",
         "https://agenciabrasil.ebc.com.br/politica/noticia/2025-10/governo-prorroga-prazo-para-georreferenciamento-de-imoveis-rurais", "alta"),
        ("Incra, Portaria 12/2025: tabela oficial de preços de georreferenciamento (valores ainda não lidos; abrir antes da reunião)",
         "https://www.gov.br/incra/pt-br/assuntos/governanca-fundiaria/portaria_12_2025_geo.pdf", "média"),
        ("Aegro (blog): média nacional de R$ 250 a R$ 350 por hectare, sem data nem método; parece valer só para imóveis pequenos",
         "https://aegro.com.br/blog/georreferenciamento-de-imoveis-rurais/?amp=1", "baixa"),
        ("Instituto Federal de Rondônia, relatório do GeoRondônia (2023): georreferenciamento gratuito de assentamentos",
         "https://georondonia.ifro.edu.br/wp-content/uploads/2023/10/Segundo-Relatorio-Parcial-do-Projeto-GeoRondonia-Agosto-de-2023.pdf", "média"),
        ("Governo de Rondônia, Concorrência Eletrônica 90546/2025: regularização do núcleo urbano Mariana (348.980 m²), com SOLO Topografia e VK Agrimensura",
         "https://rondonia.ro.gov.br/wp-content/uploads/2026/05/Analise-3-CE-90546-2025.pdf", "média"),
        ("Telelistas: empresas de topografia e agrimensura em Porto Velho (Js, Dutra, Gtop); cadastro pode estar desatualizado",
         "https://www.telelistas.net/ro/porto+velho/topografia+e+agrimensura", "baixa"),
        ("Ministério da Defesa: relação de empresas inscritas para aerolevantamento (julho de 2026); não foi possível confirmar se há alguma de Rondônia",
         "https://www.gov.br/defesa/pt-br/assuntos/aerolevantamento/arquivos/2026/relacao-de-empresas-de-aerolevantamento-categoria-a-31_07_2026.pdf", "média"),
        ("Pickdrones (site de fornecedor): faixas nacionais de preço de mapeamento com drone em 2026, de R$ 800 a R$ 12.000 até 50 hectares",
         "https://pickdrones.com/pt/fotogrametria-com-drone/", "baixa"),
        ("CNA (setembro de 2026): missão Incra, IFRO e Faperon com 1.051 atendimentos e 49 títulos",
         "https://cnabrasil.org.br/noticias/missao-entre-incra-ifro-e-faperon-realiza-mais-de-mil-atendimentos-de-regularizacao-fundiaria-em-tres-municipios-de-rondonia", "média"),
        ("Dossiê de pesquisa do estudo (regularização e meio ambiente, seções 1 e 6): conta de referência, preços de equipamento e diária (estimativas não verificadas)", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Sala comercial alugada de 60 m² (R$ 28 por m²) para processamento de dados, atendimento e guarda dos equipamentos. As equipes passam a maior parte do tempo em campo.",
        equipamentos="Equipe 1 (rural): caminhonete 4x4 seminova e um par de receptores de satélite de precisão. Equipe 2 (obras, a partir do mês 9): picape leve seminova, segundo "
                     "par de receptores e estação total. Um drone de mapeamento com posicionamento de precisão. Computadores com software de desenho, geoprocessamento e "
                     "fotogrametria. Sem drone a laser: custa cerca de R$ 300 mil e consumiria o capital.",
        sistemas="Agenda das equipes por rota, para reduzir deslocamento. Processamento das imagens do drone em nuvem. Modelos de planta e de memorial gerados a partir dos dados de "
                 "campo. Painel de dias faturados por equipe, que é o número que decide o resultado.",
        fornecedores="Revendas de receptores, estações e drones no Centro-Sul (frete e assistência técnica demorada: prever aluguel de equipamento reserva), fabricantes de marcos, "
                     "oficinas e postos na rota.",
        papel_socios="Um sócio em tempo integral como gestor e vendedor: visita construtoras, loteadores e cartórios, monta a agenda, fatura e cobra. Os demais sócios não têm "
                     "função fixa. Um sócio engenheiro pode abrir portas em construtoras.",
        especialistas="Agrimensor credenciado no Incra como responsável técnico e chefe da equipe rural; topógrafo chefe da equipe de obras; técnico de processamento que também "
                      "pilota o drone; dois auxiliares de campo.",
        complexidade="Média. A técnica é conhecida e os equipamentos são de prateleira. A dificuldade é comercial e logística: manter duas equipes ocupadas o ano todo, com chuva, "
                     "estrada ruim e obra que atrasa.",
    ),
    pessoal=[
        ("Agrimensor credenciado no Incra (responsável técnico, chefe da equipe 1)", 1, 6500, 2, "ESTIMATIVA: sem dado local"),
        ("Auxiliar de campo (equipe 1)", 1, 1900, 2, ""),
        ("Técnico de processamento e piloto de drone", 1, 3500, 3, "Parâmetros: piloto de drone de R$ 3.000 a R$ 5.000 (não verificado)"),
        ("Topógrafo (chefe da equipe 2)", 1, 4000, 9, "ESTIMATIVA: sem dado local"),
        ("Auxiliar de campo (equipe 2)", 1, 1900, 9, ""),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 1.0, 1, "Tempo integral; também faz o administrativo"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Veículos", "Caminhonete 4x4 seminova (equipe rural)", "={picape4x4}", 0, 5, 0.40, "ESTIMATIVA: zero km custa R$ 276 mil a R$ 305 mil; o dossiê orça R$ 250 mil"),
        ("Equipamentos e máquinas", "Par de receptores de satélite de precisão da equipe 1, com frete", "={gnss}", 0, 6, 0.25, "Dossiê: R$ 60 mil o par (não verificado) + frete"),
        ("Equipamentos e máquinas", "Drone de mapeamento com posicionamento de precisão", 47000, 0, 4, 0.20, "Dossiê: R$ 45 mil (não verificado) + frete"),
        ("Tecnologia e sistemas", "Computadores e software de desenho, geoprocessamento e fotogrametria", 40000, 0, 4, 0.0, "Dossiê: R$ 40 mil a R$ 50 mil"),
        ("Instalações e obras", "Adequação e mobília da sala", 8000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, registros, inscrição de aerolevantamento e cadastro do drone", 15000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Material, site e visitas a construtoras, cartórios e sindicatos", 10000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Veículos", "Picape leve seminova (equipe de obras)", "={picape_leve}", 9, 5, 0.45, "ESTIMATIVA: zero km custa R$ 115 mil a R$ 130 mil"),
        ("Equipamentos e máquinas", "Par de receptores da equipe 2, com frete", "={gnss}", 9, 6, 0.30, "Dossiê"),
        ("Equipamentos e máquinas", "Estação total, com frete", 36000, 9, 8, 0.30, "Dossiê: R$ 35 mil (não verificado)"),
    ],
    giro=520000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=220000, texto="Uma equipe (agrimensor credenciado e auxiliar), um par de receptores, o drone e caminhonete alugada por 6 meses. Testa o preço e a ocupação com "
                               "20 imóveis rurais e 5 clientes de obra antes de comprar veículos e montar a segunda equipe."),
    drivers=[
        ("imoveis_mes", "Imóveis rurais medidos por mês (maduro)", "imóveis/mês", 4.2, "Dossiê: 5 por equipe em 10 meses do ano = 4,2 por mês na média. ESTIMATIVA", "num2", True),
        ("ticket_geo", "Preço por imóvel rural (medição, certificação e cadastro ambiental)", "R$", 7000, "Dossiê: R$ 7 mil na conta de referência (faixa de R$ 3 mil a R$ 8 mil), sem preço local. Aqui inclui o cadastro", "brl", True),
        ("diarias_mes", "Diárias de topografia faturadas por mês (maduro)", "diárias/mês", 15, "Dossiê usa 18 e chama de premissa frágil; aqui 15 de 21 dias úteis. ESTIMATIVA", "int", True),
        ("diaria", "Preço da diária de equipe de topografia", "R$", 2100, "Dossiê: faixa de R$ 1.800 a R$ 3.000 (não verificado); referência de R$ 2.200", "brl", True),
        ("aero_mes", "Mapeamentos com drone por mês (maduro)", "projetos/mês", 3, "Dossiê usa 40 por ano; aqui 36. Demanda não medida. ESTIMATIVA", "num2"),
        ("ticket_aero", "Preço médio do mapeamento com drone", "R$", 5500, "Dossiê usa R$ 8 mil, teto de sites de fornecedor; faixa de R$ 2.500 a R$ 12.000", "brl"),
        ("dias_imovel", "Dias de campo por imóvel rural", "dias", 3.5, "ESTIMATIVA: inclui deslocamento", "num2"),
        ("ocupacao", "Ocupação das duas equipes (derivado)", "%", "=({imoveis_mes}*{dias_imovel}+{diarias_mes})/42", "Dias faturados ÷ 42 dias úteis das duas equipes", "pct"),
        ("campo_geo", "Custo de campo por imóvel rural (combustível, diárias, hospedagem)", "R$", 1300, "ESTIMATIVA: 600 km a R$ 0,83 por km e 3,5 dias de duas pessoas", "brl"),
        ("picape4x4", "Preço de uma caminhonete 4x4 seminova", "R$", 190000, "ESTIMATIVA: cerca de 65% de uma zero km", "brl"),
        ("picape_leve", "Preço de uma picape leve seminova", "R$", 95000, "ESTIMATIVA", "brl"),
        ("gnss", "Preço de um par de receptores de precisão, com frete", "R$", 63000, "Dossiê: R$ 60 mil (não verificado) + frete", "brl"),
    ],
    receitas=[
        ("Georreferenciamento de imóveis rurais", "imóveis/mês", "={imoveis_mes}", "={ticket_geo}"),
        ("Diárias de topografia (obras, loteamentos, mineração)", "diárias/mês", "={diarias_mes}", "={diaria}"),
        ("Mapeamento com drone", "projetos/mês", "={aero_mes}", "={ticket_aero}"),
    ],
    cvar=[
        ("Campo rural: combustível, diárias e hospedagem", "vol1", "={campo_geo}", 0, "Ver premissa"),
        ("Marcos e material de campo", "rec1", 0.06, 0, "ESTIMATIVA: cerca de 15 marcos por imóvel"),
        ("Campo de obras: combustível e alimentação", "vol2", 150, 0, "ESTIMATIVA: 80 km por dia"),
        ("Voo: deslocamento, baterias e processamento em nuvem", "vol3", 400, 0, "ESTIMATIVA"),
        ("Anotações de responsabilidade técnica e taxas", "rec", 0.015, 0, "ESTIMATIVA"),
        ("Indicações e comissão comercial", "rec", 0.03, 0, "ESTIMATIVA: cartórios, contadores e corretores"),
        ("Inadimplência", "rec", 0.02, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel da sala comercial (60 m²)", 1680, 1, "R$ 28 por m²"),
        ("Software de desenho, geoprocessamento e fotogrametria", 1800, 1, "ESTIMATIVA"),
        ("Contabilidade, sistema de gestão e telefonia", 1500, 1, "Parâmetros: contabilidade de R$ 900 a R$ 1.800"),
        ("Marketing e prospecção", 1500, 2, "ESTIMATIVA"),
        ("Seguro da caminhonete e dos equipamentos da equipe 1", 1000, 1, "ESTIMATIVA: cerca de 4% ao ano"),
        ("Manutenção da caminhonete e calibração (equipe 1)", 1200, 3, "ESTIMATIVA: estrada de terra"),
        ("Seguro e manutenção da picape e dos equipamentos da equipe 2", 1200, 9, "ESTIMATIVA"),
        ("Energia, água e internet", 700, 1, "ESTIMATIVA"),
        ("Anuidades de conselho, treinamentos e equipamentos de proteção", 700, 2, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=6, aliq_excesso=0.17,
                  nota="Topografia e agrimensura: Simples Nacional, Anexo V, que passa ao Anexo III quando salários e pró-labore somam 28% da receita ou mais (aqui somam cerca de 32%). "
                       "Com R$ 900 mil por ano a alíquota efetiva fica perto de 12%."),
    ncg=dict(pmr=35, pme=0, pmp=0, nota="Produtor paga metade na contratação e metade na entrega; construtoras pagam em 30 a 45 dias. Média estimada: 35 dias."),
    maturacao=dict(inicio=3, meses=18, nivel_inicial=0.15, crescimento=(1.03, 1.06, 1.08),
                   nota="Meses 1 e 2: abertura, registros e chegada dos equipamentos. Primeiros serviços no mês 3 (maio de 2027, começo da seca). A segunda equipe entra no mês 9. "
                        "Ocupação cheia no mês 21. Depois, só ganho de ocupação de 8% com as mesmas equipes."),
    sazonalidade=[0.70, 0.70, 0.80, 0.90, 1.10, 1.20, 1.25, 1.25, 1.20, 1.10, 0.95, 0.85],
    cenarios=dict(
        P=dict(vol=0.70, preco=0.90, cvar=1.08, fixo=1.06, capex=1.15, atraso=3, dur=1.4),
        O=dict(vol=1.25, preco=1.08, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Serviço de preço concorrido e demanda não medida. O pessimista ocupa as equipes em menos da metade dos dias, com preço 10% menor, como em guerra de preço "
                      "com autônomos. O otimista chega à ocupação da conta do dossiê (cerca de 18 diárias por equipe) com preço 8% maior, e mesmo assim não paga o custo de capital de 16,7% ao ano.",
    ),
    implantacao=dict(
        etapas="Mês 0: abrir a empresa, contratar o agrimensor credenciado, comprar caminhonete, receptores e drone. Meses 1 e 2: registro no conselho, inscrição de "
               "aerolevantamento no Ministério da Defesa, cadastro do drone e treinamento. Mês 3: primeiros serviços rurais, na seca. Mês 9: segunda equipe, para obras e "
               "loteamentos, se a primeira estiver com mais de 70% de ocupação.",
        prazo="Cerca de 3 meses até a primeira nota fiscal. A inscrição de aerolevantamento e a entrega dos equipamentos em Porto Velho são os itens mais demorados.",
        primeiros_clientes="Cartórios de registro de imóveis, contadores rurais e corretores de terra para a medição. Construtoras e loteadores conhecidos dos sócios para as "
                           "diárias. Voo de demonstração gratuito em uma obra e em uma fazenda para mostrar o mapa com curvas de nível.",
        parcerias="Escritórios de advocacia agrária e consultorias ambientais, que precisam de medição e não têm equipe. Construtoras com obra na BR-364 e no porto.",
        mvp="Uma equipe e caminhonete alugada por 6 meses (R$ 220 mil). Se a equipe não faturar ao menos 12 dias por mês na seca, com preço perto do caso-base, não montar a "
            "segunda equipe.",
    ),
    riscos=[
        ("Guerra de preço com topógrafos autônomos", "Vender prazo e padrão de entrega a construtoras e fazendas maiores; não disputar o pequeno produtor"),
        ("Equipes ociosas: a ocupação é a premissa mais frágil", "Segunda equipe só com a primeira acima de 70%; contratos de medição mensal de obra; campo rural na seca e obra urbana na chuva"),
        ("Chuva de novembro a abril e fumaça de junho a setembro", "Agenda por estação, processamento de dados nos dias parados e voo nas primeiras horas da manhã"),
        ("Dependência do agrimensor credenciado", "Segundo profissional habilitado na equipe 2 e contrato com cláusula de permanência"),
        ("Equipamento caro parado por defeito, com assistência no Centro-Sul", "Seguro, contrato de equipamento reserva alugado e manutenção preventiva antes da seca"),
        ("Programa público gratuito e nova prorrogação do prazo legal", "Foco em venda, crédito, inventário e obras, que não dependem do prazo"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=3, tecnologia=3,
                          nota="Credenciamento no Incra e inscrição de aerolevantamento; duas equipes em estrada de terra; técnica conhecida."),
        risco=dict(mercado=4, preco=4, regulatorio=2, execucao=3, concentracao=3,
                   nota="Demanda não medida, concorrentes instalados e preço comparado pelo cliente; obra pública é cíclica."),
        escalabilidade=dict(replicabilidade=4, mercado=3, independencia=3,
                            nota="Cada equipe nova custa cerca de R$ 200 mil e pode atuar em outras cidades, mas a margem por equipe é curta."),
        aderencia=dict(engenharia=4, juridico=1, financas=2, dados_ia=3, gestao=3,
                       nota="Usa a engenharia e um pouco de dados; direito e precificação quase não entram."),
    ),
)
