# -*- coding: utf-8 -*-
"""BC30: Sondagem de solo (SPT) e controle tecnológico de concreto e solos. Dossiê: pesquisa/06_saneamento_construcao_locacao.md, seção 10.
Hipótese gerada pelos dados do IBGE, sem pesquisa de preços na web: quase todo preço e volume é ESTIMATIVA."""

CASO = dict(
    cod="BC30", aba="BC30_Sondagem_Ensaios",
    nome="Sondagem de solo (SPT) e laboratório de controle de concreto e solos (1 equipe de sondagem e 1 laboratório)",
    segmento="Engenharia e serviços técnicos",
    resumo="Sondagens de solo e ensaios de concreto para construtoras. Nicho pequeno, preços só estimados: paga a equipe, mas não devolve o capital em 5 anos.",
    descricao=dict(
        modelo="A empresa vende três serviços para quem constrói. Sondagem de solo pelo método SPT (ensaio de penetração padrão, que mede a resistência do terreno "
               "metro a metro para o projeto de fundações), cobrada por metro perfurado mais uma taxa de mobilização e relatório. Rompimento de corpos de prova de "
               "concreto, cobrado por unidade, com coleta na obra. Controle de solo e compactação em obra, cobrado por diária de técnico. Um sócio engenheiro assina "
               "os laudos como responsável técnico.",
        problema="Toda fundação precisa de sondagem e toda estrutura de concreto precisa de ensaio de resistência, por norma técnica. Em Porto Velho o IBGE registra "
                 "só 2 empresas formais de sondagem e 11 de testes e análises técnicas para 526 construtoras e incorporadoras. A hipótese, ainda não confirmada em "
                 "campo, é que o construtor espera semanas por uma equipe, recebe laudo em papel e depende de laboratório ligado à própria concreteira.",
        publico="431 construtoras, 95 incorporadoras, 61 empresas de obras de infraestrutura e 358 escritórios de engenharia e arquitetura em Porto Velho (IBGE, 2024). "
                "Os escritórios de projeto estrutural e de fundações indicam quem faz a sondagem. Órgãos públicos entram depois, quando a empresa tiver atestados.",
        produtos="Sondagem SPT a R$ 110 por metro, mais R$ 950 de mobilização, relatório e anotação de responsabilidade técnica por obra. Rompimento de corpo de prova "
                 "de concreto a R$ 30, com coleta. Diária de controle de solo e compactação a R$ 500 (a partir do mês 8). Todos os preços são ESTIMATIVA: o dossiê "
                 "traz faixas não verificadas (R$ 90 a R$ 140 por metro; R$ 25 a R$ 40 por corpo de prova).",
        diferenciais="Engenheiro responsável técnico dentro da sociedade, sem custo de terceiro. Laudo digital em 48 horas, com boletim de sondagem padronizado e "
                     "histórico de resistência do concreto por obra em painel. Contratos e limites de responsabilidade redigidos pelos advogados do grupo. "
                     "Preço por obra calculado com dados de produtividade da equipe. Nada disso foi testado com clientes.",
        expansao="Se a demanda aparecer: segundo conjunto de sondagem com segunda frente de campo, ensaios de asfalto para obras de pavimentação, atendimento a "
                 "Candeias do Jamari, Ariquemes e Humaitá por mobilização, e acreditação do laboratório no Inmetro se clientes públicos exigirem.",
    ),
    mercado=dict(
        porque_pvh="Capital com 526 construtoras e incorporadoras e pouca oferta formal: 2 empresas de perfurações e sondagens e 11 de testes e análises técnicas, com "
                   "41 pessoas ao todo (IBGE, 2024). O limite é o tamanho da construção local: 1.011 empresas e 4.518 pessoas ocupadas, 2,2% dos ocupados do município. "
                   "O leilão de água e esgoto de Rondônia ficou sem propostas em setembro de 2026, o que adia as grandes obras de saneamento que pediriam ensaios de solo.",
        demanda="Não há medição do mercado: a hipótese veio dos dados do IBGE e não teve pesquisa de preços nem de clientes. ESTIMATIVA do caso: 168 metros de "
                "sondagem por mês (cerca de 5 obras por mês, 58 por ano), 10 canteiros com controle de concreto (2% das 526 construtoras e incorporadoras) e "
                "14 diárias de controle de solo. Isso dá R$ 48 mil por mês, dentro da meta de R$ 40 mil a R$ 60 mil do dossiê, e R$ 576 mil por ano. "
                "Nenhum desses volumes foi confirmado com clientes.",
        clientes="Construtoras e incorporadoras de porte médio, que compram prazo e laudo confiável e pagam por boleto em 30 dias. Escritórios de projeto, que indicam "
                 "o prestador. Pequenos construtores de casas, que contratam sondagem avulsa e pagam na entrega. Empreiteiras de obras públicas, que exigem atestado "
                 "de capacidade técnica.",
        concorrentes="Nenhum concorrente identificado pelo nome na pesquisa (confirmar em campo). O IBGE conta 2 empresas formais de sondagem e 11 de testes e análises "
                     "técnicas, classe que também inclui laboratórios de outros ramos. Falta mapear microempreendedores, empresas de fora que mobilizam equipes e "
                     "laboratórios das concreteiras. Competir com prazo curto, laudo digital e independência em relação a quem vende o concreto.",
        barreiras="Registro da empresa e do responsável técnico no Conselho Regional de Engenharia (CREA-RO) e anotação de responsabilidade técnica por obra. "
                  "Calibração periódica da prensa e das balanças. Sondador e laboratorista experientes, que são poucos. A pesquisa não verificou se clientes ou órgãos "
                  "exigem laboratório acreditado pelo Inmetro. Capital baixo: a barreira real é técnica e de reputação.",
        riscos_comerciais="Todos os preços e volumes são estimativas sem cotação local. O mercado é pequeno e segue o ciclo da construção. Construtoras maiores podem "
                          "ter laboratório próprio ou usar o da concreteira (não verificado). A chuva de novembro a abril reduz o trabalho de campo. Poucos clientes "
                          "concentram a receita de concreto: perder 2 dos 10 canteiros tira cerca de 7% do faturamento.",
    ),
    fontes=[
        ("IBGE, cadastro de empresas 2024, Porto Velho: 2 empresas de perfurações e sondagens, 11 de testes e análises técnicas (41 pessoas, salário médio de R$ 3.756), "
         "431 construtoras, 95 incorporadoras, 61 de infraestrutura e 358 escritórios de engenharia (tabela 9418)", "https://sidra.ibge.gov.br/tabela/9418", "alta"),
        ("IBGE, cadastro de empresas 2024: construção formal de Porto Velho com 1.011 empresas e 4.518 pessoas, 2,2% dos 206.670 ocupados (tabela 9418)", "https://sidra.ibge.gov.br/tabela/9418", "alta"),
        ("Dossiê do estudo, seção 10: investimento de R$ 270 mil, sondagem de R$ 90 a R$ 140 por metro, corpo de prova de R$ 25 a R$ 40 e meta de R$ 40 mil a R$ 60 mil "
         "por mês com 4 pessoas. Tudo conhecimento do modelo, não verificado, sem busca na web", "", "baixa"),
        ("Dossiê de parâmetros do estudo: Fiat Strada R$ 128 mil, galpão a R$ 12 por m², engenheiro R$ 9.726, servente R$ 1.741 e gasolina a R$ 7,40 por litro", "", "média"),
        ("Leilão da concessão de água e esgoto de Rondônia (R$ 8,47 bilhões, 40 municípios) sem propostas em setembro de 2026: grandes obras de saneamento adiadas",
         "https://neofeed.com.br/economia/exclusivo-leilao-de-saneamento-em-rondonia-fica-sem-propostas-e-nao-e-um-caso-isolado/", "média"),
        ("Departamento de Estradas de Rondônia, tabela referencial de preços de obras rodoviárias de abril de 2026: PDF citado no dossiê e não lido; a consultar na pesquisa de preços",
         "https://rondonia.ro.gov.br/wp-content/uploads/2026/09/TABELA-REFERENCIAL-DE-PRECOS-REGIONAIS-DE-OBRAS-RODOVIARIAS-DERRO-ABRIL2026.pdf", "baixa"),
    ],
    operacao=dict(
        estrutura="Galpão alugado de 120 m² (R$ 12 por m²) com sala da prensa, tanque de cura dos corpos de prova, bancada de solos, depósito das hastes e um escritório "
                  "pequeno. Sem loja: a venda é por visita a construtoras e escritórios de projeto.",
        equipamentos="Um conjunto de sondagem SPT com tripé, guincho motorizado, martelo de 65 kg, hastes, amostrador e bomba. Prensa hidráulica, moldes, retífica e "
                     "tanque de cura. Uma picape leve. No mês 7, kit de ensaios de solo. No mês 12, utilitário seminovo para a coleta. No mês 30, segundo conjunto de "
                     "sondagem, só se a ocupação justificar.",
        sistemas="Boletim de sondagem gerado por software a partir dos dados digitados no celular em campo. Laudos de concreto emitidos automaticamente com a curva de "
                 "resistência por obra. Agenda de coletas por rota. Painel de produtividade (metros por dia, custo por metro, prazo de laudo). A inteligência artificial "
                 "ajuda na redação e na conferência dos laudos; a assinatura é sempre do engenheiro.",
        fornecedores="Fabricantes de equipamentos de sondagem e de laboratório do Sul e do Sudeste (frete de 15 a 30 dias). Empresa de calibração credenciada, que vem de "
                     "fora de Rondônia uma vez por ano (ESTIMATIVA). Peças de desgaste e consumíveis comprados em lote por causa do frete.",
        papel_socios="Um sócio engenheiro civil em meio período como responsável técnico: assina laudos, supervisiona a equipe e faz a venda técnica. Um sócio em um "
                     "dia por semana no financeiro, na cobrança e na precificação. Os advogados redigem contratos e cláusulas de limite de responsabilidade. O sócio de "
                     "dados monta os modelos de laudo e o painel. Os demais não trabalham na operação.",
        especialistas="Sondador experiente e laboratorista de concreto e solos, ambos difíceis de achar em Porto Velho. Se nenhum sócio for engenheiro civil com registro "
                      "ativo, é preciso contratar o responsável técnico e o caso piora. Consultoria pontual de engenheiro geotécnico para solos difíceis.",
        complexidade="Média. A técnica é normatizada e o investimento é baixo, mas o serviço depende de duas pessoas raras, de equipamento calibrado e do clima. "
                     "Um laudo de fundação errado gera responsabilidade civil e técnica para o engenheiro que assina.",
    ),
    pessoal=[
        ("Sondador", 1, 3200, 2, "ESTIMATIVA: profissional raro; a classe de testes e análises paga R$ 3.756 em média (IBGE 2024)"),
        ("Laboratorista de concreto e solos", 1, 3400, 2, "ESTIMATIVA: próximo da média de R$ 3.756 da classe"),
        ("Auxiliar de sondagem", 1, 1900, 3, "Dossiê de parâmetros: servente R$ 1.741; pago um pouco acima"),
        ("Auxiliar de laboratório e coleta", 1, 1900, 12, "Entra com o segundo veículo; reforça a sondagem nos furos profundos"),
    ],
    socios=[
        ("Engenheiro civil responsável técnico (laudos, supervisão e venda técnica)", 1, 9700, 0.5, 1, "Meio período; referência de R$ 9.700 em tempo integral"),
        ("Administrativo-financeiro e precificação", 1, 6500, 0.2, 1, "Um dia por semana"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Equipamentos e máquinas", "Conjunto de sondagem SPT nº 1 (tripé, guincho motorizado, martelo, hastes, amostrador, bomba e trados)", 40000, 0, 8, 0.25,
         "Dossiê: 2 conjuntos por R$ 80 mil (valor não verificado)"),
        ("Equipamentos e máquinas", "Prensa hidráulica, moldes, retífica e tanque de cura", 60000, 0, 10, 0.25, "Dossiê: R$ 60 mil (valor não verificado)"),
        ("Equipamentos e máquinas", "Frete dos equipamentos até Porto Velho", 9000, 0, 10, 0.0, "ESTIMATIVA: 9% do valor dos equipamentos"),
        ("Veículos", "Picape leve (Fiat Strada) da equipe de sondagem", 128000, 0, 5, 0.45, "Dossiê de parâmetros: R$ 128 mil"),
        ("Instalações e obras", "Adequação do galpão (sala da prensa, tanque de cura, bancadas, elétrica e escritório)", 22000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Computadores, software de boletim de sondagem e sistema de laudos", 12000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, registro no CREA-RO, calibração inicial, normas técnicas e treinamentos de segurança", 14000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Site, material técnico e visitas a construtoras e escritórios de projeto", 8000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Kit de ensaios de solo (compactação, peneiras, estufa, balanças e densidade em campo)", 32000, 7, 10, 0.25,
         "ESTIMATIVA: não consta do dossiê; inclui frete"),
        ("Veículos", "Utilitário leve seminovo para a coleta de corpos de prova", 58000, 12, 5, 0.50, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Conjunto de sondagem SPT nº 2 (reserva e segunda frente de campo)", 44000, 30, 8, 0.40,
         "Dossiê: segundo conjunto, R$ 40 mil + frete; comprar só se a ocupação passar de 12 dias por mês"),
    ],
    giro=350000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=220000, texto="Só sondagem por 9 meses: um conjunto SPT (R$ 44 mil com frete), picape seminova (R$ 95 mil, ESTIMATIVA), abertura e registro (R$ 12 mil) "
                               "e cerca de R$ 70 mil para pagar sondador, auxiliar e meio período do engenheiro. Os ensaios de concreto ficam para depois. Testa o preço "
                               "por metro e o número de obras por mês antes de montar o laboratório."),
    drivers=[
        ("dias_sond", "Dias de perfuração por mês na maturidade", "dias", 12, "ESTIMATIVA: 21 dias úteis menos chuva, deslocamento, manutenção e ociosidade", "int", True),
        ("m_dia", "Metros perfurados por dia", "m", 14, "ESTIMATIVA: equipe de 2 pessoas com guincho motorizado; sem medição local", "int", False),
        ("preco_m", "Preço da sondagem por metro", "R$/m", 110.0, "Dossiê: R$ 90 a R$ 140 (não verificado); usado abaixo do meio da faixa. VALIDAR com 3 cotações", "brl2", True),
        ("m_obra", "Metros de sondagem por obra (média)", "m", 35, "ESTIMATIVA: 3 furos de cerca de 12 metros", "int", False),
        ("mobiliz", "Mobilização, relatório e anotação técnica por obra", "R$", 950, "ESTIMATIVA: o dossiê cita mobilização à parte, sem valor", "brl", False),
        ("obras_conc", "Canteiros com controle de concreto na maturidade", "obras", 10, "ESTIMATIVA: 2% das 526 construtoras e incorporadoras", "int", True),
        ("cp_obra", "Corpos de prova por canteiro por mês", "un", 60, "ESTIMATIVA: 15 caminhões-betoneira por mês × 4 corpos de prova", "int", False),
        ("preco_cp", "Preço por corpo de prova rompido (com coleta)", "R$", 30.0, "Dossiê: R$ 25 a R$ 40 (não verificado); terço inferior da faixa. VALIDAR", "brl2", True),
        ("diarias_solo", "Diárias de controle de solo em obra por mês", "diárias", 14, "ESTIMATIVA: sem dado de demanda", "int", False),
        ("preco_diaria", "Preço da diária de controle de solo (técnico, veículo e ensaios)", "R$", 500.0, "ESTIMATIVA: sem referência no dossiê", "brl", False),
        ("custo_m", "Custo variável por metro perfurado", "R$/m", 14.0,
         "ESTIMATIVA: combustível e desgaste de hastes e amostradores (R$ 10) + ajudante em contrato intermitente nos furos profundos (R$ 4)", "brl2", False),
        ("metros", "Metros de sondagem por mês (derivado)", "m", "={dias_sond}*{m_dia}", "", "int", False),
        ("obras_sond", "Obras de sondagem por mês (derivado)", "obras", "={metros}/{m_obra}", "", "num2", False),
        ("cps", "Corpos de prova por mês (derivado)", "un", "={obras_conc}*{cp_obra}", "", "int", False),
    ],
    receitas=[
        ("Sondagem SPT (metros perfurados)", "m/mês", "={metros}", "={preco_m}"),
        ("Mobilização e relatório de sondagem", "obras/mês", "={obras_sond}", "={mobiliz}"),
        ("Rompimento de corpos de prova de concreto", "un/mês", "={cps}", "={preco_cp}"),
        ("Controle de solo e compactação em obra", "diárias/mês", "={diarias_solo}", "={preco_diaria}", 8),
    ],
    cvar=[
        ("Combustível, desgaste de hastes e ajudante intermitente da sondagem", "vol1", "={custo_m}", 0, "Ver a premissa de custo por metro"),
        ("Anotação de responsabilidade técnica e impressão por obra de sondagem", "rec2", 0.12, 0, "ESTIMATIVA: cerca de R$ 110 por obra"),
        ("Coleta, capeamento e descarte dos corpos de prova", "rec3", 0.12, 0, "ESTIMATIVA: R$ 3,60 por corpo de prova (combustível da coleta, consumíveis e caçamba)"),
        ("Combustível e consumíveis do controle de solo", "rec4", 0.10, 0, "ESTIMATIVA"),
        ("Inadimplência", "rec", 0.015, 0, "ESTIMATIVA: carteira de construtoras pequenas e médias"),
    ],
    fixos=[
        ("Aluguel do galpão do laboratório (120 m²)", 1440, 1, "Dossiê de parâmetros: R$ 12 por m²"),
        ("Energia, água e internet", 800, 1, "ESTIMATIVA"),
        ("Contabilidade, software de laudos e telefonia", 1500, 1, "ESTIMATIVA"),
        ("Anuidades do CREA-RO e atualização de normas técnicas", 250, 1, "ESTIMATIVA"),
        ("Calibração anual da prensa e das balanças e manutenção dos equipamentos", 800, 3, "ESTIMATIVA: R$ 9.600 por ano; o técnico de calibração vem de fora de Rondônia"),
        ("Seguros (picape, responsabilidade civil profissional e vida da equipe)", 900, 3, "ESTIMATIVA: 4% do valor da picape ao ano + apólices"),
        ("Manutenção e licenciamento da picape", 700, 3, "ESTIMATIVA"),
        ("Equipamentos de proteção, exames e treinamentos de segurança", 400, 3, "ESTIMATIVA"),
        ("Marketing e prospecção", 800, 3, "ESTIMATIVA"),
        ("Seguro, manutenção e licenciamento do segundo veículo", 450, 12, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=6, aliq_excesso=0.17,
                  nota="Simples Nacional. Ensaios e serviços de engenharia ficam no Anexo V e passam ao Anexo III quando folha e pró-labore somam 28% da receita ou mais, "
                       "o que ocorre aqui (o modelo calcula mês a mês). ESTIMATIVA: confirmar com o contador se a sondagem pode ser enquadrada como obra (Anexo IV); "
                       "nesse caso os encargos da equipe de campo sobem de 36% para 61%."),
    ncg=dict(pmr=35, pme=0, pmp=0, nota="Construtoras pagam em 30 dias e algumas atrasam; sondagem avulsa é paga na entrega do laudo. Sem estoque relevante."),
    maturacao=dict(inicio=3, meses=20, nivel_inicial=0.12, crescimento=(1.0, 1.06, 1.12),
                   nota="Meses 1 e 2: abertura, registro no CREA-RO, chegada e calibração dos equipamentos e treino da equipe. Primeiras obras no mês 3 (maio de 2027, "
                        "começo da seca). 20 meses até a carteira cheia, porque a empresa nasce sem atestados. Anos 4 e 5: 6% e 12% a mais com obras públicas e "
                        "a segunda frente de sondagem, dentro da folga da equipe."),
    sazonalidade=[0.80, 0.80, 0.85, 0.95, 1.05, 1.10, 1.15, 1.15, 1.15, 1.10, 1.00, 0.90],
    cenarios=dict(
        P=dict(vol=0.70, preco=0.90, cvar=1.08, fixo=1.06, capex=1.15, atraso=4, dur=1.3),
        O=dict(vol=1.20, preco=1.06, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="A hipótese veio só dos dados do IBGE: demanda provável, mas nunca testada, em um nicho pequeno. O pessimista usa 70% do volume (118 metros de "
                      "sondagem e 7 canteiros), preço 10% menor (R$ 99 por metro e R$ 27 por corpo de prova), 4 meses de atraso e maturação 30% mais longa. O otimista "
                      "usa 20% a mais de volume e preço 6% maior (R$ 117 por metro), ainda dentro da faixa do dossiê.",
    ),
    implantacao=dict(
        etapas="Antes de tudo: 3 cotações de preço por serviço e conversa com 20 construtoras e escritórios de projeto (30 dias, custo baixo). Mês 0: abrir a empresa, "
               "registrar no CREA-RO, encomendar o conjunto de sondagem e a prensa, alugar e adequar o galpão. Meses 1 e 2: receber e calibrar os equipamentos, "
               "contratar sondador e laboratorista. Mês 3: primeiras obras. Mês 7: kit de solos. Mês 12: segundo veículo e auxiliar de laboratório.",
        prazo="Cerca de 90 dias entre a decisão e o primeiro laudo. Não há licença demorada identificada: o registro no CREA-RO e o frete dos equipamentos (15 a 30 dias) "
              "definem o prazo. A exigência de acreditação do laboratório não foi verificada.",
        primeiros_clientes="Lista das 95 incorporadoras e das construtoras de porte médio. Visita aos escritórios de projeto estrutural e de fundações, que indicam o "
                           "prestador. Primeira sondagem com prazo garantido de laudo em 48 horas. Pacote de sondagem mais controle de concreto para a mesma obra.",
        parcerias="Escritórios de projeto de fundações e de estruturas, concreteiras que queiram laudo independente, engenheiros fiscais de obras e laboratório de fora "
                  "do estado para ensaios especiais.",
        mvp="Só sondagem por 9 meses, com R$ 220 mil. Se nesse prazo o volume não chegar a 100 metros por mês ou o preço ficar abaixo de R$ 100 por metro, parar antes "
            "de comprar a prensa. Mesmo com o caso-base confirmado, o projeto completo não devolve o capital em 5 anos: só faz sentido como atividade de um sócio "
            "engenheiro ou como linha complementar de outro negócio de engenharia do grupo.",
    ),
    riscos=[
        ("Demanda menor que a estimada: nenhum volume foi confirmado com clientes", "Pesquisa com 20 construtoras e escritórios antes de investir; começar pela versão reduzida, só com sondagem"),
        ("Preço local abaixo de R$ 110 por metro e de R$ 30 por corpo de prova", "Três cotações por serviço antes de abrir; o ponto de equilíbrio do caso está na seção de indicadores"),
        ("Dependência de um sondador e de um laboratorista, profissionais raros", "Pagar acima do mercado, treinar os auxiliares para substituir e manter o sócio engenheiro apto a operar a prensa"),
        ("Chuva de novembro a abril reduz sondagens e concretagens", "Sazonalidade já está no caixa; concentrar férias, calibração e manutenção nesses meses"),
        ("Exigência de laboratório acreditado em obras públicas ou financiadas (não verificada)", "Confirmar com clientes e órgãos antes de investir; começar pelo cliente privado e orçar a acreditação"),
        ("Erro em laudo de fundação ou de concreto gera responsabilidade do engenheiro e da empresa", "Procedimentos pelas normas técnicas, revisão dupla dos laudos, seguro de responsabilidade civil profissional e contratos com limite de responsabilidade"),
        ("Construtoras maiores com laboratório próprio ou atendidas pela concreteira (não verificado)", "Focar em construtoras médias e escritórios de projeto; vender independência do laudo e prazo"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=2, tecnologia=3,
                          nota="Exige responsável técnico, registro no conselho e equipamento calibrado; logística leve, com dois veículos e sem estoque."),
        risco=dict(mercado=4, preco=3, regulatorio=2, execucao=3, concentracao=3,
                   nota="Nicho pequeno, com demanda e preços não pesquisados; depende de dois técnicos raros e de poucas construtoras."),
        escalabilidade=dict(replicabilidade=3, mercado=2, independencia=2,
                            nota="Uma nova frente de sondagem custa pouco, mas o mercado local é limitado e a operação depende do engenheiro que assina."),
        aderencia=dict(engenharia=5, juridico=2, financas=3, dados_ia=3, gestao=3,
                       nota="É um negócio de engenheiro: a assinatura técnica do sócio é o principal ativo; laudos automatizados e precificação ajudam, mas não mudam a escala."),
    ),
)
