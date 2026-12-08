# -*- coding: utf-8 -*-
"""BC28 — Estruturas metálicas: galpões rurais e currais. Dossiê: pesquisa/06_saneamento_construcao_locacao.md, seção 7."""

CASO = dict(
    cod="BC28", aba="BC28_Estruturas_Metalicas",
    nome="Estruturas metálicas: galpões rurais e currais (oficina de 600 m², cerca de 10 toneladas por mês)",
    segmento="Construção e locação",
    resumo="Oficina com engenharia própria que projeta, fabrica e monta galpões, coberturas e currais para produtores rurais e empresas.",
    descricao=dict(
        modelo="A empresa vende a obra pronta: projeto, fabricação na oficina e montagem no local. Cobra por quilo de estrutura montada nos galpões (R$ 22 por kg "
               "no caso-base, perto de R$ 550 por m²) e por unidade nos currais (R$ 180 mil). Ganha a diferença entre o preço e o custo do aço, da mão de obra "
               "e da montagem. O cliente rural paga com crédito de investimento, e a empresa ajuda a montar o orçamento que o banco exige.",
        problema="O produtor que abre área de soja ou intensifica a pecuária precisa de galpão de máquinas, armazém e curral. Hoje compra de serralherias pequenas, "
                 "sem projeto, sem responsável técnico e sem prazo firme, ou traz de Ji-Paraná, Ariquemes e Vilhena. O banco pede projeto e orçamento assinados "
                 "para liberar o financiamento.",
        publico="Produtores de grãos e pecuaristas do norte de Rondônia (soja de 25 mil para 270 mil hectares em dez anos; rebanho de 6,66 milhões de cabeças, "
                "1,68 milhão em Porto Velho), empresas que precisam de galpão ou cobertura na cidade e prefeituras, por licitação.",
        produtos="Galpão de máquinas, armazém e cobertura em estrutura metálica com telhas (R$ 22 por kg montado); curral completo para 300 a 500 cabeças com "
                 "tronco de contenção e balança (R$ 150 mil a R$ 400 mil na hipótese do dossiê; R$ 180 mil no caso-base); porteiras, mezaninos e pequenas "
                 "estruturas. Preço local por kg não foi encontrado na pesquisa.",
        diferenciais="Engenheiro do grupo como responsável técnico e vendedor: projeto, cálculo e anotação de responsabilidade técnica (ART) dentro de casa. "
                     "Orçamento e documentos prontos para o crédito rural. Contrato de preço fechado com cláusula de reajuste do aço, redigido pelos advogados. "
                     "Custo por obra medido em dados, o que serralheria pequena não faz.",
        expansao="Comprar caminhão munck usado (cerca de R$ 250 mil) quando a carteira passar de 10 toneladas por mês; padronizar três modelos de galpão e dois de "
                 "curral; atender Humaitá e o eixo da BR-364. Linha complementar rural: revender cochos, bebedouros e mourões de concreto das fábricas locais, "
                 "sem fábrica própria (o dossiê avalia a fábrica de artefatos de cimento como fraca).",
    ),
    mercado=dict(
        porque_pvh="Há dinheiro financiado todo ano. Em 2025 o crédito rural pagou R$ 95,4 milhões em armazéns, silos e galpões em Rondônia (R$ 40,5 milhões no "
                   "norte do estado) e R$ 416,2 milhões em currais, cercas, cochos e porteiras (R$ 167,6 milhões no norte; R$ 34,3 milhões em Porto Velho). A "
                   "oferta local é de oficinas pequenas: 11 fabricantes de estruturas e 12 serralherias com 84 pessoas.",
        demanda="O caso assume R$ 2,0 milhões por ano em galpões: 4,9% do que o crédito rural financiou em galpões no norte de Rondônia, se todos os clientes "
                "fossem rurais. E 3 currais por ano (R$ 540 mil): 0,3% da linha de currais e cercas, em que a maior parte é cerca. Obras urbanas e públicas "
                "não foram medidas. Atenção: o crédito rural caiu de R$ 6,51 bilhões para R$ 5,11 bilhões em Rondônia de janeiro a novembro de 2026.",
        clientes="Produtor rural médio e grande decide por indicação, prazo e confiança de que a obra sai; paga sinal e o saldo quando o banco libera. Empresas "
                 "urbanas pedem três orçamentos e escolhem preço. Prefeituras compram por licitação: Nova Mamoré licitou em 2026 um galpão metálico padronizado "
                 "por R$ 2,4 milhões.",
        concorrentes="Serralheria Ferro Norte (bairro Tancredo Neves), de diretório telefônico. No cadastro do IBGE: 11 fabricantes de estruturas metálicas, "
                     "12 serralherias, 16 fábricas de esquadrias e 12 montadoras de estruturas (171 pessoas, salário médio de R$ 2.031). Fabricantes de Ji-Paraná, "
                     "Ariquemes e Vilhena também atendem a região. A ociosidade deles não foi medida.",
        barreiras="Registro no conselho de engenharia (CREA-RO) e ART de projeto e de execução; soldadores qualificados; capital de giro para comprar aço antes de "
                  "receber; treinamento de trabalho em altura. Em licitação, atestado de capacidade técnica.",
        riscos_comerciais="O preço local por kg não foi confirmado e o caso é muito sensível a ele: a R$ 22 a margem é fina e abaixo de R$ 21 some. Obra a preço "
                          "fechado com aço subindo. Crédito rural em queda. Concorrentes instalados podem ter oficina ociosa e baixar preço.",
    ),
    fontes=[
        ("Banco Central, crédito rural por município e produto (base SICOR, agregação do estudo): R$ 95,4 milhões em armazéns, silos e galpões e R$ 416,2 milhões em "
         "currais, cercas, cochos e porteiras em Rondônia em 2025; R$ 40,5 milhões e R$ 167,6 milhões no norte do estado", "", "alta"),
        ("IBGE, cadastro de empresas 2024: 11 fabricantes de estruturas metálicas, 12 serralherias (84 pessoas), 16 fábricas de esquadrias (93 pessoas) e "
         "12 montadoras de estruturas (171 pessoas, salário médio de R$ 2.031) em Porto Velho",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Prefeitura de Nova Mamoré: licitação de galpão metálico padronizado por R$ 2.409.335 (2026; área não informada)",
         "https://alertalicitacao.com.br/!licitacao/PNCP-22855183000160-1-000049-2026", "média"),
        ("Cronoshare: galpão em estrutura metálica no Brasil de R$ 250 a R$ 900 por m² (sem data)",
         "https://www.cronoshare.com.br/quanto-custa/construir-galpao-industrial", "baixa"),
        ("Embrapa: projeto de referência de curral para 500 bovinos de corte (seringa, brete, tronco, apartadouro e embarcadouro)",
         "https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/319846/1/Curralparabovinosdecorte.pdf", "alta"),
        ("Diretório telefônico: Serralheria Ferro Norte, bairro Tancredo Neves, Porto Velho",
         "https://www.telelistas.net/ro/porto+velho/em+tancredo+neves/estruturas+metalicas+e+de+madeira", "baixa"),
        ("Dossiê de pesquisa do estudo (seção 7): conta com 6 e 10 toneladas por mês, hipóteses de preço por kg e lacunas", "", "média"),
    ],
    operacao=dict(
        estrutura="Galpão alugado de 600 m² com energia trifásica e pátio para carga (R$ 7.200 por mês, a R$ 12 por m²). Área de corte e furação, bancadas de solda, "
                  "pintura e estoque de aço.",
        equipamentos="Máquinas de oficina (serra, policorte, dobradeira, furadeiras, quatro máquinas de solda, compressor, pintura e talha): R$ 150 mil. Picape "
                     "seminova para visitas e apoio à montagem. Ferramental de montagem e de segurança. Caminhão munck e guindaste são alugados por obra no "
                     "início, para não imobilizar R$ 250 mil.",
        sistemas="Programa de cálculo estrutural e de detalhamento que gera a lista de corte; orçamento por kg com preço do aço atualizado; custo real por obra "
                 "(horas, aço, perdas) comparado ao orçado; modelos padronizados de galpão e de curral para vender mais rápido.",
        fornecedores="Distribuidores de aço e de telhas do Centro-Sul e de Rondônia (frete de 7 a 20 dias: manter estoque de perfis mais usados); fabricantes de "
                     "tronco de contenção e balança para os currais; locadoras de caminhão munck e guindaste; fretes de terceiros para as peças.",
        papel_socios="Um engenheiro em tempo integral é o responsável técnico: projeta, orça, acompanha a oficina e a montagem. Um sócio em meio período vende a "
                     "produtores e empresas, redige contratos e prepara os documentos do crédito rural. Finanças e precificação entram nas horas desse sócio.",
        especialistas="Encarregado de produção com experiência em estrutura metálica (R$ 4.200), soldadores qualificados (R$ 2.900; faixa estimada de R$ 2.300 a "
                      "R$ 3.200) e montadores com treinamento de trabalho em altura. Se o engenheiro do grupo for civil, confirmar no CREA-RO as atribuições "
                      "para estrutura metálica.",
        complexidade="Média para alta. Cada obra é um projeto com preço fechado: erro de orçamento, retrabalho na montagem ou chuva na obra comem a margem. A "
                     "qualidade depende de soldador e de encarregado bons, difíceis de contratar.",
    ),
    pessoal=[
        ("Encarregado de produção", 1, 4200, 2, "ESTIMATIVA: mestre serralheiro com experiência em estrutura"),
        ("Soldador serralheiro (primeiro)", 1, 2900, 3, "Dossiê 09: R$ 2.300 a R$ 3.200 (não verificado)"),
        ("Ajudante de serralheria (primeiro)", 1, 1800, 3, "Dossiê 09: servente em RO ganha R$ 1.741 (CAGED, jan/2026)"),
        ("Montador de estruturas (primeiro)", 1, 2300, 4, "IBGE 2024: salário médio das montadoras de Porto Velho é R$ 2.031"),
        ("Auxiliar administrativo e de compras", 1, 2000, 6, "Dossiê 09: R$ 1.700 a R$ 2.100"),
        ("Soldador e ajudante (segunda dupla)", 2, 2350, 9, "Média de R$ 2.900 e R$ 1.800"),
        ("Montador de estruturas (segundo)", 1, 2300, 13, ""),
        ("Soldador (ampliação do ano 4)", 1, 2900, 37, "Para o crescimento de 8% e 15% dos anos 4 e 5"),
    ],
    socios=[
        ("Engenheiro responsável técnico, projetos e orçamentos", 1, 9700, 1.0, 1, "Tempo integral"),
        ("Vendas, contratos e apoio ao crédito rural do cliente", 1, 8000, 0.5, 1, "Meio período"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Equipamentos e máquinas", "Máquinas de oficina (corte, dobra, furação, solda, compressor, pintura e talha)", 150000, 0, 10, 0.30, "Dossiê: R$ 150 mil (não verificado). Cotar"),
        ("Equipamentos e máquinas", "Frete das máquinas até Porto Velho", 10000, 0, 10, 0.0, "ESTIMATIVA: nenhum frete foi cotado"),
        ("Equipamentos e máquinas", "Ferramental de montagem e de segurança (andaimes, talhas, cintos, parafusadeiras, gerador)", 20000, 0, 5, 0.20, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Segunda linha de solda e bancadas (ampliação do ano 4)", 25000, 37, 10, 0.50, "ESTIMATIVA"),
        ("Veículos", "Picape leve seminova", 95000, 0, 5, 0.40, "ESTIMATIVA: zero km custa R$ 115 mil a R$ 152 mil"),
        ("Instalações e obras", "Adequação do galpão (rede trifásica, bancadas, área de pintura, escritório)", 30000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Programas de cálculo e detalhamento, computadores e sistema de orçamento", 15000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Estoque inicial", "Aço, telhas e consumíveis de solda para as primeiras obras", 50000, 0, 0, 0.8, "Dossiê: giro de aço de R$ 120 mil; o restante está no capital de giro"),
        ("Licenças e pré-operacional", "Abertura, registro no CREA-RO, licença ambiental municipal, treinamentos e qualificação de soldadores", 18000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Portfólio de modelos, site e visitas a produtores, cooperativas e bancos", 12000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=430000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=280000, texto="Oficina de 250 m² com o engenheiro, um soldador, um ajudante e um montador, só para currais, porteiras e coberturas pequenas, com "
                               "munck alugado, por 12 meses. Testa o preço por kg com 10 orçamentos reais e a taxa de fechamento antes de alugar o galpão "
                               "grande e contratar a segunda dupla de solda."),
    drivers=[
        ("t_galpao", "Galpões e coberturas fabricados e montados por mês", "toneladas", 7.5, "Dossiê: conta de referência com 10 t e cenário fraco com 6 t. Somando os currais, o caso fica perto de 9,5 t", "num", True),
        ("preco_kg", "Preço por kg de estrutura montada, com telhas", "R$/kg", 22.0, "Dossiê: hipótese de R$ 18 a R$ 28 (não verificada); a conta de referência usa R$ 22. VALIDAR com 5 a 10 cotações", "brl2", True),
        ("currais_ano", "Currais completos vendidos por ano", "currais", 3, "ESTIMATIVA: 0,3% do crédito para currais e cercas no norte de Rondônia", "int", True),
        ("ticket_curral", "Preço de um curral completo para 300 cabeças", "R$", 180000, "Dossiê: R$ 150 mil a R$ 400 mil para 300 a 500 cabeças (não verificado). Usado perto do piso", "brl", False),
        ("mat_galpao", "Aço, telhas e insumos dos galpões (% do preço)", "%", 0.45, "Dossiê: 45% (não verificado). Equivale a R$ 9,90 por kg", "pct", True),
        ("mat_curral", "Aço, tronco e balança dos currais (% do preço)", "%", 0.50, "ESTIMATIVA: tronco de contenção e balança são comprados prontos", "pct", False),
        ("kg_m2", "Peso da estrutura por m² de galpão", "kg/m²", 25.0, "Dossiê (não verificado)", "num", False),
        ("m2_mes", "Área de galpão entregue por mês (derivado)", "m²", "={t_galpao}*1000/{kg_m2}", "", "int"),
        ("preco_m2", "Preço equivalente por m² de galpão (derivado)", "R$/m²", "={preco_kg}*{kg_m2}", "Dossiê 09: R$ 450 a R$ 800 por m² de estrutura, cobertura e fechamento", "brl"),
        ("rec_mes", "Receita mensal na maturidade (derivado)", "R$/mês", "={t_galpao}*1000*{preco_kg}+{currais_ano}/12*{ticket_curral}", "", "brl"),
        ("fatia", "Fatia dos galpões financiados pelo crédito rural no norte de Rondônia (derivado)", "%", "={t_galpao}*1000*{preco_kg}*12/40500000", "Banco Central 2025: R$ 40,5 milhões", "pct2"),
    ],
    receitas=[
        ("Galpões, coberturas e armazéns em estrutura metálica", "kg/mês", "={t_galpao}*1000", "={preco_kg}"),
        ("Currais e estruturas de manejo", "currais/mês", "={currais_ano}/12", "={ticket_curral}", 6),
    ],
    cvar=[
        ("Aço, telhas, parafusos, tinta e consumíveis de solda (galpões)", "rec1", "={mat_galpao}", 1, "Dossiê: 45% da receita"),
        ("Aço, tronco de contenção, balança e porteiras (currais)", "rec2", "={mat_curral}", 1, "ESTIMATIVA"),
        ("Locação de caminhão munck e guindaste por obra", "rec", 0.045, 0, "ESTIMATIVA: 6 diárias por mês a R$ 1.500. Sem preço local"),
        ("Frete das peças, combustível e diárias da equipe de montagem", "rec", 0.03, 0, "ESTIMATIVA: obras a 100 a 300 km de Porto Velho"),
        ("Retrabalho, garantia e inadimplência", "rec", 0.015, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel do galpão de 600 m²", 7200, 1, "Dossiê: R$ 12 por m²"),
        ("Energia elétrica da oficina, água e internet", 2200, 2, "ESTIMATIVA: solda e compressor"),
        ("Contabilidade, programas de engenharia e telefonia", 2200, 1, "ESTIMATIVA"),
        ("Combustível e manutenção da picape", 2000, 2, "ESTIMATIVA: 2.500 km por mês em visitas a fazendas"),
        ("Manutenção das máquinas e gases de solda", 1500, 3, "ESTIMATIVA"),
        ("Prospecção, feiras agropecuárias e material comercial", 1200, 2, "ESTIMATIVA"),
        ("Seguros (picape, responsabilidade civil e risco de montagem)", 1000, 2, "ESTIMATIVA"),
        ("Equipamentos de proteção, exames e treinamentos", 800, 2, "ESTIMATIVA"),
        ("Taxas do CREA e anotações de responsabilidade técnica", 400, 2, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=2, aliq_excesso=0.17,
                  nota="Fabricação de estruturas metálicas sob encomenda: Simples Nacional, Anexo II (indústria). Com R$ 2,5 milhões por ano a alíquota efetiva fica "
                       "perto de 11%, acima dos 8% usados no dossiê. Confirmar com o contador se a parcela de montagem no local segue o mesmo anexo."),
    ncg=dict(pmr=20, pme=30, pmp=15, nota="Sinal de 30% na assinatura e saldo na entrega ou na liberação do banco: média de 20 dias. Aço: 30 dias de estoque e obra em "
                                          "andamento; fornecedor dá 15 dias a empresa nova."),
    maturacao=dict(inicio=3, meses=18, nivel_inicial=0.20, crescimento=(1.0, 1.08, 1.15),
                   nota="Meses 1 e 2: galpão, máquinas e primeiros orçamentos. As obras entram uma a uma e o crédito rural do cliente leva de 2 a 4 meses para "
                        "sair: 18 meses até a carteira cheia. Anos 4 e 5: mais 8% e 15%, com um soldador a mais."),
    sazonalidade=[0.80, 0.80, 0.85, 0.95, 1.05, 1.15, 1.20, 1.20, 1.15, 1.05, 0.95, 0.85],
    cenarios=dict(
        P=dict(vol=0.72, preco=0.90, cvar=1.06, fixo=1.06, capex=1.15, atraso=4, dur=1.4),
        O=dict(vol=1.20, preco=1.07, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.85),
        justificativa="Preço e carteira são as duas incógnitas apontadas no dossiê. O pessimista usa R$ 19,80 por kg, abaixo do piso de R$ 20 que o dossiê pede, e "
                      "72% do volume (perto de 7 toneladas por mês). O otimista usa R$ 23,50 e 11,4 toneladas. No pessimista o aço custa 6% a mais, a "
                      "implantação atrasa 4 meses e a carteira leva 40% mais tempo para encher.",
    ),
    implantacao=dict(
        etapas="Mês 0: 5 a 10 cotações de concorrentes para medir o preço por kg, abertura da empresa, registro no CREA-RO e compra das máquinas. Meses 1 e 2: "
               "galpão, instalação, encarregado e primeiros orçamentos. Mês 3: primeira obra. Mês 6: primeiro curral. Mês 9: segunda dupla de solda, se a "
               "carteira tiver três meses de serviço.",
        prazo="Cerca de 90 dias até a primeira obra faturada. A licença ambiental municipal e o alvará saem em 30 a 60 dias. O que demora é o crédito rural "
              "do cliente: de 2 a 4 meses entre o orçamento e a liberação.",
        primeiros_clientes="Lista de produtores que tomaram crédito de investimento, por meio de escritórios de projeto rural, revendas de máquinas e gerentes "
                           "de banco. Três modelos de galpão com preço fechado por m². Primeiras obras urbanas pequenas (coberturas e mezaninos) para formar "
                           "portfólio e treinar a equipe.",
        parcerias="Escritórios de projeto de crédito rural, revendas de máquinas agrícolas, cooperativas, fabricantes de tronco e balança, locadoras de munck. "
                  "Alternativa a avaliar: entrar como sócio de uma serralheria que já tem equipe e clientes, o que encurta a curva de aprendizado.",
        mvp="Oficina pequena para currais, porteiras e coberturas: R$ 280 mil. Se em 12 meses o preço fechado médio ficar abaixo de R$ 21 por kg ou a "
            "carteira não passar de 4 toneladas por mês, não ampliar.",
    ),
    riscos=[
        ("Preço local abaixo de R$ 22 por kg (a R$ 21 a margem some)", "Medir o preço com 5 a 10 cotações antes de investir; vender projeto, prazo e documentação para o banco, não só o quilo"),
        ("Aço sobe depois do contrato a preço fechado", "Cláusula de reajuste do aço, validade de orçamento de 15 dias e compra do aço na assinatura, com o sinal do cliente"),
        ("Carteira demora a encher e a folha já está contratada", "Contratar por etapas, conforme a carteira; começar pela versão reduzida; usar montadores por empreitada nos picos"),
        ("Acidente na montagem (trabalho em altura e içamento)", "Plano de içamento, treinamentos obrigatórios, equipamento de proteção, seguro de responsabilidade civil e de vida"),
        ("Inadimplência ou atraso na liberação do crédito rural", "Sinal de 30%, entrega por etapas pagas e contrato com reserva de domínio redigido pelos advogados do grupo"),
        ("Crédito rural em queda (de R$ 6,51 bilhões para R$ 5,11 bilhões em Rondônia em 2026)", "Dividir a carteira com obras urbanas e públicas; acompanhar o Plano Safra antes de ampliar"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=3, tecnologia=3, nota="Registro no CREA, ART por obra e licença ambiental; aço em estoque e obras a até 300 km; cálculo estrutural."),
        risco=dict(mercado=3, preco=4, regulatorio=2, execucao=4, concentracao=3,
                   nota="Demanda financiada todo ano, mas preço por kg não confirmado, obra a preço fechado e poucas obras grandes por mês."),
        escalabilidade=dict(replicabilidade=3, mercado=4, independencia=2,
                            nota="O mercado vai além de Porto Velho, mas crescer pede soldadores, encarregado e o engenheiro presente."),
        aderencia=dict(engenharia=5, juridico=3, financas=4, dados_ia=3, gestao=4,
                       nota="Engenharia é o centro do negócio; contratos, precificação por dados e apoio ao crédito do cliente somam."),
    ),
)
