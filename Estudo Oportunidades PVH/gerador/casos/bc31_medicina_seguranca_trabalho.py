# -*- coding: utf-8 -*-
"""BC31 — Medicina e segurança do trabalho por assinatura. Dossiê: pesquisa/07_sst_treinamento_seguranca.md, seções 1 e 2."""

CASO = dict(
    cod="BC31", aba="BC31_Medicina_Seg_Trabalho",
    nome="Medicina e segurança do trabalho por assinatura (clínica própria, 4.500 vidas no mês 24, rumo a 7.000)",
    segmento="Saúde e segurança do trabalho",
    resumo="Assinatura por trabalhador com programas legais, exames em clínica própria e eSocial, mais treinamentos. A R$ 30 por vida não paga o custo de capital.",
    descricao=dict(
        modelo="A empresa cliente paga uma assinatura mensal por trabalhador (R$ 30 por vida no caso-base). O pacote cobre o programa de gerenciamento de riscos (PGR), "
               "o programa de controle médico de saúde ocupacional (PCMSO), o laudo das condições ambientais do trabalho (LTCAT), os exames admissionais, periódicos e "
               "demissionais em clínica própria e o envio dos dados de saúde e segurança ao eSocial, o sistema do governo que recebe as informações trabalhistas. "
               "Treinamentos obrigatórios das normas de segurança são vendidos à parte, por aluno. O ganho depende de escala: cada vida deixa perto de R$ 15 por mês "
               "depois de médicos, laboratório, software e impostos, contra R$ 70 mil a R$ 80 mil de custos fixos mensais.",
        problema="Toda empresa com empregado precisa manter programas, exames e envios ao eSocial em dia. A pequena empresa de Porto Velho compra isso picado: um laudo "
                 "aqui, um exame ali, e o contador cobra o que falta. Quando chega a fiscalização ou uma ação trabalhista, falta documento. Desde 26/05/2026 o PGR "
                 "também precisa tratar riscos psicossociais, o que aumentou a dúvida dos empresários.",
        publico="Empresas privadas de Porto Velho: cerca de 95 mil trabalhadores com carteira fora da administração pública (faixa de 84 mil a 103 mil; IBGE, 2024). "
                "Prioridade para os setores de maior risco: construção (1.011 empresas e 4.518 pessoas), indústria (812 e 5.301), transporte (505 e 3.697), vigilância "
                "(32 e 4.699), limpeza predial (61 e 2.655) e saúde (16.068 pessoas). Micro e pequenas empresas de baixo risco compram só exames e eSocial.",
        produtos="Assinatura por vida (R$ 30 por mês) com PGR, PCMSO, LTCAT, exames clínicos e complementares e envio ao eSocial. Treinamentos em turma fechada, na "
                 "empresa do cliente (trabalho em altura, eletricidade, espaço confinado, máquinas, brigada), a R$ 150 por aluno. Fora do modelo, como ganho possível: "
                 "laudos avulsos de insalubridade e periculosidade, avaliação de riscos psicossociais e exames avulsos para quem não assina.",
        diferenciais="Três competências do grupo entram direto no serviço: engenharia nos laudos, advocacia nos contratos e na defesa de autuações, tecnologia e dados no "
                     "portal do cliente e na integração com o eSocial. A formação de preço por risco e por porte evita vender barato para quem gera muito exame. O que "
                     "o grupo não tem é o médico do trabalho, e sem ele o negócio não abre.",
        expansao="Passar de 7 mil para 10 mil vidas, escala em que o dossiê estima resultado de R$ 0,8 milhão a R$ 1,0 milhão por ano antes do pró-labore (conta "
                 "grosseira). Unidade móvel para obras, frigoríficos e fazendas (R$ 350 mil a R$ 450 mil, não incluída). Laudos avulsos e avaliação psicossocial. "
                 "Venda conjunta com a empresa de conformidade predial do estudo (BC02), que atende o mesmo cliente.",
    ),
    mercado=dict(
        porque_pvh="A obrigação é nacional, mas Porto Velho concentra a base do estado: 155.986 assalariados em organizações com sede na cidade, 83.851 deles fora da "
                   "administração pública (IBGE, 2024). A pesquisa achou quatro clínicas ocupacionais em catálogos e nenhuma franquia do setor na cidade. Há 281 "
                   "escritórios de contabilidade que já cuidam da folha e do eSocial das pequenas empresas e podem indicar clientes. O ponto fraco é o emprego formal: "
                   "a cidade perdeu 260 vagas em abril de 2026, o pior saldo entre as capitais.",
        demanda="Base de trabalho do dossiê: 95 mil vidas no setor privado de Porto Velho (piso de 83.851 e teto perto de 103 mil). A R$ 30 por vida por mês, o mercado "
                "local seria de R$ 34 milhões por ano (95.000 x 30 x 12; ESTIMATIVA). O caso assume 4.500 vidas no mês 24 (4,7% da base, cerca de 300 empresas de 15 "
                "vidas), 6.000 perto do mês 36, como no cenário do dossiê, e 7.000 no ano 5 (7,3%). O dossiê calcula o equilíbrio em 4.750 vidas, antes do pró-labore.",
        clientes="Donos e gerentes de empresas de 5 a 200 empregados e seus contadores. Compram regularidade legal, rapidez no exame admissional e menos risco "
                 "trabalhista. Pagam por boleto mensal. Órgãos públicos (TRE-RO, TRT-14 e a sociedade de portos do estado) contratam por pregão e pagam pouco: um "
                 "contrato inteiro do TRE-RO foi estimado em R$ 8.591. O caso não conta com eles.",
        concorrentes="Clínicas que aparecem em catálogos (existência atual a confirmar): Exame Centro de Diagnóstico Ocupacional, Check Up Ocupacional, Grupo Prevenção e "
                     "Aptus Clínica Ocupacional. O Hospital Santa Marcelina tem serviço próprio. O SESI de Rondônia não apareceu na pesquisa, mas costuma atender a "
                     "indústria com preço subsidiado: cotar antes de investir. Franquias como Mednet, Brumed e Sessma não têm presença identificada na cidade. "
                     "Competir com preço fixo por vida, portal com tudo em dia e atendimento ao contador.",
        barreiras="Médico do trabalho responsável pelo PCMSO e diretor técnico da clínica, com registro no conselho de medicina (CRM-RO). Alvará sanitário. Engenheiro "
                  "de segurança com registro no conselho de engenharia (CREA-RO) para os laudos: um sócio engenheiro com pós-graduação na área resolve. Fonoaudiólogo e "
                  "cabine para audiometria. O gargalo é o médico do trabalho, e a pesquisa não levantou quantos há em Rondônia.",
        riscos_comerciais="Nenhum preço privado de Porto Velho foi encontrado: os R$ 30 por vida saem de preços públicos e de uma tabela de São Paulo. A R$ 20 por vida, "
                          "o equilíbrio do dossiê sobe para perto de 8.700 vidas. Clínicas antigas têm carteira e relação com os contadores. O SESI pode ter na "
                          "indústria um preço que a empresa não alcança. Emprego formal fraco reduz as vidas da carteira mesmo sem perder cliente.",
    ),
    fontes=[
        ("IBGE, cadastro de empresas 2024: 155.986 assalariados em Porto Velho, 72.135 na administração pública; pessoal por setor de risco; 281 escritórios de contabilidade",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("TRE-RO, Termo de Referência 11/2025: PGR a R$ 1.040,75 e PCMSO a R$ 850,00 por unidade, exame periódico a R$ 73,76, relatório anual a R$ 243,05",
         "https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-contratos-celebrados-pelo-tribunal/arquivo-contratos-celebrados/tre-ro-tr-11-2025-sames-pdf", "alta"),
        ("TRE-RO, Contrato 23/2025: valor total estimado de R$ 8.591,10, com contratada de Cacoal (escopo não confirmado)",
         "https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-contratos-celebrados-pelo-tribunal/arquivo-contratos-celebrados/tre-ro-ct-23-2025-odt", "média"),
        ("Climec (São Paulo), tabela de 2026: PGR a partir de R$ 690, PCMSO de R$ 720 e LTCAT de R$ 990 por ano para até 5 funcionários; eSocial a R$ 7 a R$ 8 por vida por mês",
         "https://climec.com.br/?p=6775", "média"),
        ("RSData (fornecedor): software de gestão de saúde e segurança do trabalho a R$ 4,50 por trabalhador por mês",
         "https://www.rsdata.com.br/pcmso-quanto-vale-gestao-saude-ocupacional/", "baixa"),
        ("Ministério do Trabalho, perguntas e respostas sobre o PGR (maio/2026): riscos psicossociais entram no programa desde 26/05/2026",
         "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/manuais-e-publicacoes/2026/perguntas-e-respostas-gro-pgr-maio-2026", "média"),
        ("CBIC/Seconci, apresentação sobre a norma de saúde ocupacional: micro e pequenas empresas são dispensadas do PCMSO, mas custeiam exames a cada dois anos",
         "https://cbic.org.br/wp-content/uploads/2021/11/apresentacaodra-gilda-mariaseconci-rio-e-dr-giancarlo-brandaoseconci-sao-paulo.pdf", "média"),
        ("Sebrae/BA, relatório do Caged de abril/2026: Porto Velho com saldo de 260 vagas a menos, o pior entre as capitais",
         "https://datasebrae.com.br/wp-content/uploads/2025/02/RELATORIO-CAGED-Abril-2026-Brasil-Nordeste-BA-Regionais.pdf", "média"),
        ("GuiaTelefone: Exame Centro de Diagnóstico Ocupacional e Grupo Prevenção em Porto Velho (catálogo; existência atual não confirmada)",
         "https://www.guiatelefone.com/porto-velho-ro/clinicas-medicos-e-terapias/2394674/exame-centro-de-diagnmostico-ocupacional", "baixa"),
        ("GuiaTelefone: Check Up Ocupacional, bairro Industrial (catálogo)",
         "https://www.guiatelefone.com/porto-velho-ro/clinicas-medicos-e-terapias/2389687/check-up-ocupacional", "baixa"),
        ("Catálogo Med: médicos do trabalho em Porto Velho, cita a Aptus Clínica Ocupacional (sem contagem de médicos)",
         "https://www.catalogo.med.br/medicos/medicos-do-trabalho/em-porto-velho-ro/", "baixa"),
        ("Portal do Franchising: franquia Mednet com investimento a partir de R$ 120 mil (dado da franqueadora, otimista)",
         "https://franquias.portaldofranchising.com.br/franquia-mednet-medicina-e-seguranca-do-trabalho/", "baixa"),
        ("Engehall: treinamento de trabalho em altura entre R$ 100 e R$ 400 por colaborador (faixa nacional de fornecedor)",
         "https://engehall.com.br/curso-nr-35-valor/", "média"),
        ("OHub, anúncio sem cidade: treinamento de 8 horas por R$ 1.800 a turma de até 10 pessoas",
         "https://www.ohub.com.br/anuncio/treinamento-nr35-nr18-nr06-nr33-e-muito-mais--64847", "baixa"),
        ("Portal da Indústria: SENAI com cursos gratuitos, inclusive em Porto Velho (concorrente dos treinamentos)",
         "https://noticias.portaldaindustria.com.br/noticias/educacao/matricule-se-senai-esta-com-vagas-abertas-em-cursos-para-todas-as-idades/", "média"),
        ("Dossiê de pesquisa do estudo (arquivo 07, seções 1 e 2): conta do preço por vida, equipe, investimento, equilíbrio e lacunas", "", "média"),
    ],
    operacao=dict(
        estrutura="Clínica em imóvel alugado de 200 m² (R$ 28 por m²), reformada com recepção, dois consultórios, sala de audiometria, coleta e uma sala de aula para a "
                  "parte teórica dos treinamentos. A parte prática dos treinamentos acontece na empresa do cliente.",
        equipamentos="Na clínica: cabine e audiômetro, eletrocardiógrafo, aparelho de acuidade visual e espirômetro. Em campo: medidores de ruído, de calor e de luz e "
                     "bombas de amostragem de ar. Uma picape leve para as visitas técnicas. A compra é feita em duas fases: dois terços no início e o resto no mês 13.",
        sistemas="Software de gestão de saúde e segurança do trabalho contratado por vida e integrado ao eSocial. Sobre ele o grupo monta o portal do cliente "
                 "(documentos, vencimento de exames, agendamento), a cobrança recorrente e um painel de margem por contrato. IA ajuda a redigir programas e laudos a "
                 "partir das medições e a conferir pendências antes do envio. A meta é pagar R$ 3,25 por vida, contra R$ 4,50 de tabela.",
        fornecedores="Laboratório de análises clínicas parceiro para os exames complementares, fornecedor do software, médicos examinadores e fonoaudiólogo pagos por "
                     "atendimento, empresa de calibração dos instrumentos e instrutores autônomos para os treinamentos. Equipamentos vêm do Centro-Sul, com frete no "
                     "orçamento.",
        papel_socios="Um sócio em tempo integral na gestão e nas vendas (contadores, construtoras, transportadoras). Um sócio engenheiro em meio período assina laudos e "
                     "revisa os programas; precisa de pós-graduação em engenharia de segurança, senão contrata-se um engenheiro pelo mesmo custo. Um sócio em um quarto "
                     "do tempo cuida de tecnologia, dados e preços. Os advogados redigem contratos e defendem autuações sob demanda.",
        especialistas="Médico do trabalho coordenador, associado ao negócio: R$ 8.000 fixos por mês, mais R$ 25 por exame para os médicos examinadores. Sem ele a clínica "
                      "não tem registro nem PCMSO. Técnicos de segurança (R$ 3.600), técnicos de enfermagem (R$ 2.200) e fonoaudiólogo pago por audiometria. Segundo "
                      "engenheiro de segurança em meio período a partir do ano 4.",
        complexidade="Média para alta. O serviço é padronizado, mas junta clínica médica, medição em campo e envio de dados com prazo legal. Erro em laudo ou em atestado "
                     "de saúde gera responsabilidade civil e criminal. A operação depende de um profissional raro, o médico do trabalho.",
    ),
    pessoal=[
        ("Técnico de segurança do trabalho 1", 1, 3600, 4, "Dossiê: R$ 3.600; 2 técnicos para 6.000 vidas"),
        ("Técnico de segurança do trabalho 2", 1, 3600, 12, "Entra com cerca de 2.000 vidas"),
        ("Técnico de segurança do trabalho 3", 1, 3600, 37, "Acima de 6.000 vidas (ano 4)"),
        ("Técnico de enfermagem 1", 1, 2200, 4, "Dossiê: R$ 2.200 (não verificado)"),
        ("Técnico de enfermagem 2", 1, 2200, 16, "Segundo consultório"),
        ("Recepção e agendamento", 1, 1900, 3, "Dossiê: administrativo a R$ 1.900"),
        ("Administrativo de eSocial e faturamento", 1, 1900, 12, ""),
        ("Administrativo 3 (agendamento e treinamentos)", 1, 1900, 37, "Acima de 6.000 vidas (ano 4)"),
        ("Vendedor", 1, 2500, 3, "Dossiê: R$ 2.500 mais comissão de 2%"),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 1.0, 1, "Tempo integral: obra, licenças, equipe e carteira"),
        ("Engenheiro responsável pelos laudos", 1, 9700, 0.5, 3, "Meio período; exige pós-graduação em engenharia de segurança"),
        ("Tecnologia, dados e formação de preço", 1, 8000, 0.25, 1, "Um quarto do tempo: integração, portal e margem por contrato"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Instalações e obras", "Reforma da clínica alugada (200 m²: consultórios, audiometria, coleta, sala de aula)", 150000, 0, 10, 0.0, "Dossiê: R$ 150 mil (não verificado)"),
        ("Equipamentos e máquinas", "Equipamentos de clínica, fase 1 (cabine e audiômetro, eletrocardiógrafo, acuidade visual, mobiliário)", 100000, 0, 8, 0.25, "Dossiê: R$ 150 mil no total (não verificado), com frete"),
        ("Equipamentos e máquinas", "Equipamentos de clínica, fase 2 (espirômetro, segundo consultório, coleta)", 50000, 13, 8, 0.30, "Compra paga pelo caixa"),
        ("Equipamentos e máquinas", "Instrumentos de medição em campo, fase 1 (ruído, calor, luz)", 35000, 0, 6, 0.20, "Dossiê: R$ 60 mil no total (não verificado)"),
        ("Equipamentos e máquinas", "Instrumentos de medição em campo, fase 2 (bombas de amostragem, segundo jogo de medidores)", 25000, 13, 6, 0.25, "Compra paga pelo caixa"),
        ("Equipamentos e máquinas", "Kit de treinamentos na empresa do cliente (cintos, tripé, detector de gases, manequins, projetor)", 30000, 6, 5, 0.20, "ESTIMATIVA"),
        ("Veículos", "Picape leve para visitas técnicas (Fiat Strada)", 128000, 0, 5, 0.45, "Parâmetros do estudo: R$ 128 mil"),
        ("Tecnologia e sistemas", "Integração com o eSocial, portal do cliente, painel de margem e computadores", 45000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, registros no CRM-RO e no CREA-RO, alvará sanitário, projeto e treinamento da equipe", 25000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Site, material comercial e encontros com escritórios de contabilidade", 20000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=712000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=300000, texto="Começo enxuto do dossiê (R$ 250 mil a R$ 350 mil): vender programas, eSocial e treinamentos por 9 a 12 meses, com exames em clínica "
                               "parceira e sem reforma. Valida o preço por vida, o ritmo de entrada de contratos e o acordo com o médico do trabalho antes de montar "
                               "a clínica própria."),
    drivers=[
        ("vidas", "Vidas (trabalhadores) sob contrato na maturidade", "vidas", 4500,
         "Dossiê: 6.000 vidas em 36 meses. O caso usa 4.500 no mês 24 (4,7% das 95 mil vidas privadas) e passa de 6.000 no ano 4", "int", True),
        ("preco_vida", "Assinatura por vida por mês", "R$/mês", 30.0,
         "Dossiê: conta de R$ 34,60 com preços públicos (TRE-RO, 2025), arredondada para R$ 30; faixa de R$ 20 a R$ 40. Sem preço privado local: VALIDAR", "brl2", True),
        ("vidas_empresa", "Vidas por empresa cliente (média)", "vidas", 15, "Dossiê: empresa média de 15 vidas (hipótese)", "int"),
        ("empresas", "Empresas clientes na maturidade (derivado)", "empresas", "={vidas}/{vidas_empresa}", "", "int"),
        ("exames_vida", "Exames clínicos por vida por ano", "exames/ano", 1.8,
         "Dossiê: 1 periódico + 0,4 admissional + 0,4 demissional (rotatividade de 40%, não verificada)", "num2"),
        ("exames_mes", "Exames clínicos por mês na maturidade (derivado)", "exames", "={vidas}*{exames_vida}/12", "", "int"),
        ("medico_exame", "Pagamento ao médico examinador por exame", "R$", 25.0,
         "ESTIMATIVA: com os R$ 8.000 fixos do coordenador dá R$ 30,5 mil por mês em 6.000 vidas; o dossiê usa R$ 30 mil (não verificado)", "brl2"),
        ("lab_vida", "Laboratório terceirizado por vida por ano", "R$/ano", 25.0,
         "Dossiê: metade dos R$ 50 de exames complementares por vida por ano (não verificado)", "brl2"),
        ("software_vida", "Software de gestão e eSocial por vida por mês", "R$/mês", 3.25,
         "ESTIMATIVA: meio entre R$ 2,00 (plataforma negociada, dossiê) e R$ 4,50 (tabela de fornecedor, RSData)", "brl2", True),
        ("pct_trein", "Vidas que fazem um treinamento por ano", "%", 0.30, "Dossiê: 30% das vidas, um curso por ano (hipótese)", "pct"),
        ("preco_trein", "Preço do treinamento por aluno (turma fechada de 8 horas)", "R$", 150.0, "Dossiê: R$ 150 a R$ 250 por aluno; usado o piso", "brl2"),
        ("alunos_mes", "Alunos por mês na maturidade (derivado)", "alunos", "={vidas}*{pct_trein}/12", "", "int"),
    ],
    receitas=[
        ("Assinatura (programas legais, exames e eSocial)", "vidas/mês", "={vidas}", "={preco_vida}"),
        ("Treinamentos obrigatórios de segurança (turma fechada)", "alunos/mês", "={alunos_mes}", "={preco_trein}", 7),
    ],
    cvar=[
        ("Médicos examinadores (pagos por exame)", "vol1", "={exames_vida}/12*{medico_exame}", 0, "0,15 exame por vida por mês x R$ 25"),
        ("Laboratório terceirizado (exames complementares)", "vol1", "={lab_vida}/12", 0, "Dossiê: R$ 25 por vida por ano"),
        ("Fonoaudiólogo (pago por audiometria)", "vol1", 0.70, 0, "Dossiê: R$ 4.000 por mês para 6.000 vidas (não verificado)"),
        ("Software de gestão e envio ao eSocial", "vol1", "={software_vida}", 0, "Ver premissa"),
        ("Instrutores e material dos treinamentos", "rec2", 0.35, 0, "ESTIMATIVA: instrutor de R$ 5.000 x 1,36 para 10 turmas de R$ 2.000 (conta do dossiê) dá 34%"),
        ("Comissão comercial", "rec", 0.02, 0, "Dossiê: 2%"),
        ("Inadimplência", "rec", 0.015, 0, "ESTIMATIVA: carteira de pequenas empresas"),
    ],
    fixos=[
        ("Aluguel da clínica (200 m²)", 5600, 1, "Dossiê: 200 m² x R$ 28"),
        ("Energia, água e internet", 1800, 1, "ESTIMATIVA: ar-condicionado o dia todo"),
        ("Médico do trabalho coordenador (associado, parte fixa)", 8000, 3, "ESTIMATIVA; responsável pelo PCMSO e diretor técnico da clínica"),
        ("Contabilidade, telefonia e mensalidade mínima do software", 2500, 1, "ESTIMATIVA"),
        ("Marketing e prospecção", 2500, 3, "ESTIMATIVA"),
        ("Combustível, manutenção e seguro da picape", 1800, 4, "ESTIMATIVA: seguro de 4% ao ano mais R$ 1.400 de uso"),
        ("Materiais de clínica, calibração de instrumentos e limpeza", 1500, 4, "ESTIMATIVA"),
        ("Seguro de responsabilidade civil profissional e anuidades de conselhos", 1200, 3, "ESTIMATIVA"),
        ("Segundo engenheiro de segurança (meio período, terceirizado)", 5000, 37, "ESTIMATIVA: completa 1 engenheiro acima de 6.000 vidas, como no dossiê"),
    ],
    tributos=dict(regime=1, anexo=6, aliq_excesso=0.17,
                  nota="Simples Nacional. Medicina, engenharia e consultoria ficam no Anexo III só enquanto folha mais pró-labore somam 28% da receita; abaixo disso vale "
                       "o Anexo V, mais caro. O modelo calcula mês a mês. Médicos pagos como pessoa jurídica não entram nessa folha. O dossiê usou 15% (Anexo III)."),
    ncg=dict(pmr=25, pme=0, pmp=15, nota="Boleto mensal com vencimento no dia 10 do mês seguinte; médicos, laboratório e software pagos no mês seguinte."),
    maturacao=dict(inicio=4, meses=20, nivel_inicial=0.10, crescimento=(1.2, 1.4, 1.55),
                   nota="Meses 1 a 3: reforma, alvará sanitário, registro no conselho de medicina e contratação. Contratos entram a partir do mês 4, cerca de 200 vidas "
                        "(13 empresas) por mês, até 4.500 no mês 24. Ano 3: 5.400 vidas; ano 4: 6.300; ano 5: 7.000, com terceiro técnico e segundo engenheiro."),
    sazonalidade=None,
    indicadores=dict(
        leitura="No cenário base o negócio não paga o custo de capital em 5 anos. Texto provisório: os números finais entram depois da validação do caso.",
    ),
    cenarios=dict(
        P=dict(vol=0.72, preco=0.90, cvar=1.08, fixo=1.06, capex=1.12, atraso=3, dur=1.3),
        O=dict(vol=1.20, preco=1.08, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="A demanda é obrigatória por lei, mas o preço privado local e o ritmo de entrada de contratos não foram testados. O pessimista usa R$ 27 por vida, "
                      "72% das vidas (3.240 na maturidade), custos 6% a 8% maiores, 3 meses de atraso e maturação 30% mais longa. O otimista usa R$ 32,40 e 5.400 vidas. "
                      "O piso da faixa do dossiê (R$ 20 por vida) é pior que o pessimista e inviabiliza o negócio.",
    ),
    implantacao=dict(
        etapas="Antes de investir: fechar acordo com um médico do trabalho e colher 15 a 20 cotações reais em Porto Velho, inclusive do SESI. Meses 1 a 3: abrir a "
               "empresa, alugar e reformar o imóvel, pedir o alvará sanitário e o registro no conselho de medicina, contratar software e equipe, visitar contadores. Mês 4: "
               "primeiros contratos e exames. Mês 7: treinamentos. Meses 12 a 16: segundo técnico de segurança, segundo administrativo e segundo técnico de enfermagem. "
               "Mês 13: segunda fase de equipamentos.",
        prazo="De 90 a 120 dias entre a decisão e o primeiro exame na clínica própria, por causa da reforma, do alvará sanitário e do registro no conselho de medicina "
              "(prazo que é ESTIMATIVA). Programas, eSocial e treinamentos podem ser vendidos antes, com exames em clínica parceira.",
        primeiros_clientes="Visitar os 281 escritórios de contabilidade com uma oferta simples: diagnóstico gratuito das pendências de saúde e segurança no eSocial dos "
                           "clientes deles. Abordar construtoras, transportadoras e empresas de vigilância e de limpeza, que têm mais vidas e mais risco. Usar a rede "
                           "dos cinco sócios para os 10 primeiros contratos. Contrato de 12 meses com renovação automática.",
        parcerias="Escritórios de contabilidade (canal de indicação), laboratório de análises clínicas, sindicatos patronais da construção e do comércio, a empresa de "
                  "conformidade predial do estudo (mesmo cliente) e um médico do trabalho com carteira própria, que pode entrar como associado.",
        mvp="Começo enxuto de R$ 300 mil: programas, eSocial e treinamentos, com exames em clínica parceira, por 9 a 12 meses. Só reformar a clínica se o preço "
            "médio ficar em R$ 30 por vida ou mais e a carteira passar de 1.500 vidas. Se o preço real ficar perto de R$ 20, parar.",
    ),
    riscos=[
        ("Sem médico do trabalho associado, a clínica não abre", "Assinar o acordo com o médico antes de alugar o imóvel; remuneração fixa mais parte variável; ter um segundo nome mapeado"),
        ("Preço real abaixo de R$ 30 por vida (a R$ 20 o negócio não se paga)", "Colher 15 a 20 cotações antes de investir; preço por grau de risco e por porte; não disputar pregão público"),
        ("Entrada de contratos mais lenta que 200 vidas por mês", "Canal de contadores com indicação remunerada; foco em empresas com mais de 50 vidas; adiar contratações e a segunda fase de equipamentos"),
        ("SESI com preço subsidiado na indústria e clínicas antigas com carteira", "Cotar o SESI antes de abrir; focar em construção, transporte, comércio e serviços; vender portal e prazo de atendimento"),
        ("Erro em laudo ou em atestado de saúde gera processo civil e criminal", "Seguro de responsabilidade civil profissional, revisão dupla de laudos e modelos padronizados pelos advogados do grupo"),
        ("Imposto sobe quando a folha cai abaixo de 28% da receita", "Planejar folha e pró-labore com o contador a cada trimestre; o modelo já calcula o imposto maior"),
        ("Emprego formal fraco em Porto Velho reduz as vidas da carteira", "Contrato com valor mínimo mensal por empresa; diversificar setores"),
        ("Fiscalização incerta da regra de riscos psicossociais", "Não contar com essa receita no caso-base; oferecer como serviço extra"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=4, logistica=2, tecnologia=3,
                          nota="Clínica com registro no conselho de medicina, alvará sanitário e laudos com responsabilidade técnica; pouca logística."),
        risco=dict(mercado=3, preco=4, regulatorio=2, execucao=4, concentracao=1,
                   nota="Demanda obrigatória e pulverizada em centenas de empresas, mas preço local não confirmado e dependência de médico do trabalho."),
        escalabilidade=dict(replicabilidade=3, mercado=3, independencia=2,
                            nota="Cresce por vidas com pouco capital novo e pode ir ao interior com unidade móvel; cada clínica exige um médico do trabalho."),
        aderencia=dict(engenharia=4, juridico=4, financas=4, dados_ia=4, gestao=4,
                       nota="Laudos, defesa de autuações, formação de preço e software usam quatro perfis do grupo; falta o médico."),
    ),
)
