# -*- coding: utf-8 -*-
"""BC07 — Escritório integrado de regularização rural (fundiário + ambiental + reinserção comercial).
Dossiê: pesquisa/01_regularizacao_ambiental.md, seção 7 (com dados das seções 1, 2 e 3)."""

CASO = dict(
    cod="BC07", aba="BC07_Regularizacao_Rural",
    nome="Escritório integrado de regularização rural (1 equipe de campo, 42 pacotes por ano na maturidade)",
    segmento="Serviços ao agronegócio",
    resumo="Um pacote por propriedade para tirar o pecuarista do embargo e devolvê-lo ao frigorífico e ao crédito: diagnóstico, medição, cadastro ambiental, plano de recuperação e monitoramento mensal.",
    descricao=dict(
        modelo="O produtor contrata um pacote fechado por propriedade (R$ 40 mil no caso-base) e depois paga mensalidade de monitoramento (R$ 2 mil). O pacote tem dois contratos. "
               "A empresa de engenharia e consultoria, modelada nesta aba, fatura a parte técnica (65% do pacote): diagnóstico por satélite, georreferenciamento, Cadastro Ambiental "
               "Rural (CAR), projeto de recuperação da área e laudos. A defesa, as ações na Justiça e a consultoria jurídica são atos privativos de advogado: ficam em uma sociedade de "
               "advogados separada, só dos sócios advogados, e os 35% de honorários dela estão fora desta conta.",
        problema="O pecuarista com embargo ambiental ou cadastro pendente não vende gado para frigorífico que segue os acordos com o Ministério Público Federal e perde o crédito rural. "
                 "Para sair, ele precisa de topógrafo, engenheiro florestal, advogado e despachante, cada um com seu prazo e seu preço. Ninguém responde pelo resultado final. "
                 "A secretaria estadual de meio ambiente (SEDAM) declara que o desembargo não tem prazo fixado em norma.",
        publico="Pecuarista médio, de 500 a 5.000 cabeças, com embargo ou bloqueio e patrimônio para pagar. Rondônia tem 6.033 embargos estaduais (778,7 mil hectares), mais 567,6 mil "
                "hectares embargados pelo Ibama e mais de 173 mil cadastros ambientais ativos. Porto Velho tem o maior rebanho do estado: 1,68 milhão de cabeças (IBGE, 2025). "
                "O recorte do município não existe na pesquisa: há só a fala de um deputado sobre mais de 800 notificações do Ibama.",
        produtos="Pacote de regularização por propriedade (R$ 40 mil, faixa do dossiê de R$ 25 mil a R$ 80 mil): diagnóstico, georreferenciamento, retificação do CAR, projeto de "
                 "recuperação de área degradada, laudo para o desembargo e requalificação junto ao frigorífico. Serviços avulsos (medição, CAR, laudo para compra de terra): R$ 6 mil. "
                 "Monitoramento mensal por satélite com relatório anual do termo de compromisso: R$ 2 mil por mês.",
        diferenciais="O grupo junta o que o mercado vende separado: engenharia, direito, dados e precificação. O diagnóstico por satélite separa casos simples de casos difíceis antes "
                     "de dar preço. Os advogados do grupo atuam pela sociedade deles no mesmo fluxo. A pesquisa não achou ninguém vendendo o pacote completo em Porto Velho "
                     "(confirmar em campo).",
        expansao="Segunda equipe de campo própria quando passar de 50 pacotes por ano; base em Ariquemes ou Ji-Paraná; sul do Amazonas (Humaitá e Lábrea). Depois do primeiro "
                 "atestado, regularização fundiária urbana para prefeituras (ver BC10). Convênio com frigoríficos e bancos para receber casos indicados.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho é a capital, sede da SEDAM, do Incra e do Ibama no estado, e tem o maior rebanho municipal de Rondônia (9,8% do total). O Ministério Público Federal "
                   "discute desde março de 2025 como a propriedade embargada volta a vender gado. O caminho institucional existe. Falta quem execute para o produtor.",
        demanda="Mercado: 6.033 embargos estaduais, fora os do Ibama. O Ministério Público Federal fala em cerca de 40 mil propriedades sem acesso a frigorífico (base diferente, não "
                "somar). O caso-base assume 42 pacotes por ano na maturidade, 0,7% dos embargos estaduais, e chega a 50 por ano só no ano 5. O dossiê usa 50 já no ano 3. "
                "Não há número de imóveis nem de embargos só de Porto Velho. O prazo legal do georreferenciamento foi para 2029: a demanda vem de eventos (venda, crédito, embargo), "
                "não de prazo.",
        clientes="Pecuaristas médios que perderam o frigorífico ou o banco. Compram a solução do problema, não horas de técnico. Pagam entrada, parcelas por etapa e uma parte no "
                 "êxito. Chegam por indicação de sindicato rural, contador, corretor de terras, gerente de banco e comprador de gado.",
        concorrentes="Nenhum concorrente com o pacote completo foi identificado na pesquisa (confirmar em campo). Concorrência parcial: Escritórios Verdes da JBS (grátis, só para "
                     "fornecedor da JBS), Agroflora Projetos & Consultoria, topógrafos locais (Js Topografia, Dutra Topografia, Gtop Topografia), SOLO Topografia, VK Agrimensura e "
                     "advogados agraristas que não apareceram na busca. O programa público GeoRondônia mede de graça os assentamentos e tira o pequeno produtor do mercado pago.",
        barreiras="Profissional credenciado no Incra para certificar a medição, registro no conselho de engenharia (CREA-RO), cadastro técnico federal do Ibama e cadastro de "
                  "consultores na SEDAM. Duas pessoas jurídicas com contrato de parceria, porque advocacia não pode ser sócia de outra atividade. A barreira real é reputação com "
                  "produtores, cartórios e analistas dos órgãos.",
        riscos_comerciais="Nenhum preço local foi confirmado: todos os valores vêm de faixas estimadas. Uma anistia ou flexibilização dos embargos, em discussão no Congresso, reduz a "
                          "demanda. O cliente está descapitalizado justamente por estar embargado. O resultado depende de poucos analistas da SEDAM e do Ibama.",
    ),
    fontes=[
        ("Senado, respostas da SEDAM (2025): 6.033 embargos estaduais em 778.652 hectares; mais de 173 mil cadastros ambientais ativos, 105 mil já analisados; desembargo sem prazo em norma",
         "https://legis.senado.leg.br/sdleg-getter/documento/download/bb26d9d8-d532-4518-948f-0ffcdb478d81", "média"),
        ("Senado, apresentação de agosto de 2025: cerca de 567.568 hectares embargados pelo Ibama em Rondônia",
         "https://legis.senado.leg.br/sdleg-getter/documento/download/10994ac6-324b-4627-a373-dea7278c4b0b", "média"),
        ("Ministério Público Federal em Rondônia (março de 2025): discussão de como propriedades embargadas voltam a vender gado; cerca de 40 mil propriedades sem acesso a frigorífico",
         "https://www.mpf.mp.br/o-mpf/unidades/pr-ro/noticias/mpf-discute-como-propriedades-rurais-embargadas-podem-voltar-a-vender-gado-para-frigorificos-em-rondonia", "média"),
        ("IBGE, Pesquisa da Pecuária Municipal 2025: 1.678.295 bovinos em Porto Velho, 9,8% do rebanho de Rondônia",
         "https://apisidra.ibge.gov.br/values/t/3939/n6/in%20n3%2011/v/105/p/last%201/c79/2670?formato=json", "alta"),
        ("Agência Brasil (outubro de 2025): Decreto 12.689/2025 levou o prazo do georreferenciamento para 21/10/2029",
         "https://agenciabrasil.ebc.com.br/politica/noticia/2025-10/governo-prorroga-prazo-para-georreferenciamento-de-imoveis-rurais", "alta"),
        ("CNA (setembro de 2026): missão Incra, IFRO e Faperon com 1.051 atendimentos e só 49 títulos, sinal de fila travada",
         "https://cnabrasil.org.br/noticias/missao-entre-incra-ifro-e-faperon-realiza-mais-de-mil-atendimentos-de-regularizacao-fundiaria-em-tres-municipios-de-rondonia", "média"),
        ("The Agribiz: Escritórios Verdes da JBS, atendimento gratuito restrito a fornecedores da empresa",
         "https://www.theagribiz.com/?p=307574", "média"),
        ("Câmara dos Deputados: parlamentares buscam saída para os embargos do Ibama (risco de anistia); fala sobre mais de 800 notificações em Porto Velho",
         "https://www.camara.leg.br/noticias/1188409-parlamentares-buscam-saida-para-embargos-do-ibama-na-amazonia-legal", "baixa"),
        ("Incra, Portaria 12/2025: tabela oficial de preços de georreferenciamento (valores ainda não lidos; abrir antes da reunião)",
         "https://www.gov.br/incra/pt-br/assuntos/governanca-fundiaria/portaria_12_2025_geo.pdf", "média"),
        ("Dossiê de pesquisa do estudo (regularização e meio ambiente, seções 1, 2 e 7): faixas de preço, conta de referência e lacunas. Preços são estimativa não verificada", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Sala comercial alugada de 120 m² em Porto Velho (R$ 28 por m²), com espaço para atendimento, equipe técnica e guarda dos equipamentos. A sociedade de advogados "
                  "tem contrato, caixa e endereço fiscal próprios.",
        equipamentos="Uma caminhonete 4x4 seminova, um par de receptores de satélite de precisão (GNSS RTK), um drone de mapeamento, computadores para geoprocessamento. "
                     "O campo que passar da capacidade da equipe própria vai para topógrafos parceiros, que cobram preço de mercado concorrido.",
        sistemas="Diagnóstico automático por propriedade: cruza o perímetro do CAR com imagens de satélite, embargos do Ibama e da SEDAM e alertas de desmatamento. Sai uma nota de "
                 "risco, que define preço e chance de êxito. Esteira de casos com prazos por órgão. No monitoramento, alerta mensal e relatório gerado com apoio de IA. "
                 "É onde os sócios de dados e tecnologia criam vantagem.",
        fornecedores="Topógrafos parceiros para picos de campo, laboratório de solo, viveiros de mudas e empresas de plantio para executar a recuperação (contratados pelo cliente), "
                     "provedores de imagem de satélite e cartórios de registro de imóveis.",
        papel_socios="Um sócio em tempo integral como gestor geral e comercial. Um sócio engenheiro em meio período na coordenação técnica e na revisão dos projetos. O sócio de dados "
                     "monta o diagnóstico e o monitoramento (30% do tempo). O sócio de finanças define o preço por risco e cuida da cobrança (25%). Os sócios advogados trabalham "
                     "pela sociedade de advogados e são pagos por ela: não entram na folha desta aba.",
        especialistas="Engenheiro florestal ou agrônomo como responsável técnico ambiental, agrimensor credenciado no Incra para a medição, analista de geoprocessamento e assistente "
                      "de processos para protocolos na SEDAM, no Incra e nos cartórios. Se o sócio engenheiro tiver a atribuição, parte desse custo cai.",
        complexidade="Alta. Cada caso passa por três órgãos lentos, dura de 6 a 18 meses e mistura campo, projeto e processo. Gerir duas pessoas jurídicas e honorário de êxito "
                     "pede controle fino de contrato e de caixa. A chuva de novembro a abril reduz o campo.",
    ),
    pessoal=[
        ("Engenheiro florestal ou agrônomo (responsável técnico ambiental)", 1, 8500, 2, "Dossiê de parâmetros: R$ 6.000 a R$ 9.726"),
        ("Agrimensor credenciado no Incra (chefe de campo)", 1, 6000, 2, "ESTIMATIVA: sem dado local"),
        ("Auxiliar de campo", 1, 1900, 3, ""),
        ("Analista de geoprocessamento e cadastro ambiental", 1, 4000, 3, "ESTIMATIVA: sem dado local"),
        ("Assistente de processos (protocolos e cartórios)", 1, 2800, 6, "ESTIMATIVA"),
        ("Segundo analista (monitoramento e projetos)", 1, 4000, 25, "Entra com o crescimento do ano 3"),
        ("Auxiliar administrativo", 1, 2000, 1, "Faixa de R$ 1.700 a R$ 2.100"),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 1.0, 1, "Tempo integral"),
        ("Engenheiro: coordenação técnica e revisão", 1, 9700, 0.5, 1, "Meio período"),
        ("Dados e tecnologia: diagnóstico e monitoramento", 1, 8000, 0.3, 1, ""),
        ("Finanças, precificação por risco e cobrança", 1, 6500, 0.25, 1, ""),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Veículos", "Caminhonete 4x4 seminova", "={picape}", 0, 5, 0.40, "ESTIMATIVA: zero km custa R$ 276 mil a R$ 305 mil (S10 4x4)"),
        ("Equipamentos e máquinas", "Par de receptores de satélite de precisão (GNSS RTK), com frete", 63000, 0, 6, 0.25, "Dossiê: R$ 60 mil o par (não verificado) + frete"),
        ("Equipamentos e máquinas", "Drone de mapeamento com posicionamento de precisão", 47000, 0, 4, 0.20, "Dossiê: R$ 45 mil (não verificado) + frete"),
        ("Tecnologia e sistemas", "Computadores e software de geoprocessamento", 40000, 0, 4, 0.0, "Dossiê: R$ 40 mil"),
        ("Tecnologia e sistemas", "Plataforma de diagnóstico por satélite e esteira de casos", 40000, 0, 4, 0.0, "ESTIMATIVA: feita pelos sócios; custo de nuvem, dados e integração"),
        ("Instalações e obras", "Adequação e mobília da sala", 20000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, registros, credenciamentos e validação de preço com 10 a 15 produtores", 25000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Dias de campo, material e visitas a sindicatos rurais", 25000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=300000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=160000, texto="Seis meses sem comprar caminhonete nem receptor: um engenheiro contratado, campo com topógrafo parceiro e veículo alugado, diagnóstico por satélite "
                               "feito pelos sócios. Meta: conversar com 10 a 15 produtores, fechar 5 pacotes e confirmar o preço de R$ 40 mil e a divisão entre parte técnica e "
                               "jurídica."),
    drivers=[
        ("pacotes_mes", "Pacotes de regularização fechados por mês (maduro)", "pacotes/mês", 3.5, "42 por ano = 0,7% dos 6.033 embargos estaduais. Dossiê usa 50 no ano 3. ESTIMATIVA", "num2", True),
        ("ticket_pacote", "Preço total do pacote por propriedade (os dois contratos)", "R$", 40000, "Dossiê: faixa de R$ 25 mil a R$ 80 mil, sem preço local. VALIDAR com 10 a 15 produtores", "brl", True),
        ("parte_tecnica", "Parte técnica do pacote, faturada por esta empresa", "%", 0.65, "ESTIMATIVA: os outros 35% são honorários da sociedade de advogados, fora desta conta", "pct", True),
        ("ticket_tecnico", "Receita técnica por pacote (derivado)", "R$", "={ticket_pacote}*{parte_tecnica}", "", "brl"),
        ("avulsos_mes", "Serviços avulsos por mês (medição, CAR, laudos)", "serviços/mês", 1.5, "ESTIMATIVA: porta de entrada, sem disputar preço com topógrafos", "num2"),
        ("ticket_avulso", "Preço médio do serviço avulso", "R$", 6000, "Dossiê: R$ 7 mil na conta de referência; faixa de R$ 3 mil a R$ 8 mil por imóvel pequeno", "brl"),
        ("contratos_monit", "Contratos de monitoramento ativos (maduro)", "contratos", 26, "ESTIMATIVA: dossiê usa 40 no ano 3; aqui 26 no mês 24 e 31 no ano 5", "int", True),
        ("mensalidade", "Mensalidade de monitoramento", "R$/mês", 2000, "Dossiê: faixa de R$ 1 mil a R$ 3 mil, sem preço local", "brl"),
        ("campo_pacote", "Custo de campo por pacote (combustível, diárias, hospedagem)", "R$", 3000, "ESTIMATIVA: 5 dias, 2 pessoas, 1.000 km a R$ 0,83 por km (diesel a R$ 7,50)", "brl"),
        ("campo_avulso", "Custo de campo por serviço avulso", "R$", 1200, "ESTIMATIVA: 2 dias de campo", "brl"),
        ("picape", "Preço de uma caminhonete 4x4 seminova", "R$", 190000, "ESTIMATIVA: cerca de 65% de uma zero km", "brl"),
        ("campo_ano", "Trabalhos de campo por ano na maturidade (derivado)", "trabalhos", "=({pacotes_mes}+{avulsos_mes})*12", "Uma equipe faz cerca de 50 imóveis por ano (dossiê); o excesso vai para parceiros", "int"),
        ("honorarios_fora", "Honorários da sociedade de advogados por ano, fora desta conta (derivado)", "R$/ano", "={pacotes_mes}*12*{ticket_pacote}*(1-{parte_tecnica})", "Só para informação: pertencem aos sócios advogados", "brl"),
    ],
    receitas=[
        ("Pacotes de regularização (parte técnica)", "pacotes/mês", "={pacotes_mes}", "={ticket_tecnico}"),
        ("Serviços avulsos (medição, CAR, laudos)", "serviços/mês", "={avulsos_mes}", "={ticket_avulso}"),
        ("Mensalidades de monitoramento", "contratos/mês", "={contratos_monit}", "={mensalidade}", 8),
    ],
    cvar=[
        ("Campo dos pacotes: combustível, diárias e hospedagem", "vol1", "={campo_pacote}", 0, "Ver premissa"),
        ("Campo dos serviços avulsos", "vol2", "={campo_avulso}", 0, "Ver premissa"),
        ("Topógrafos parceiros nos picos de campo", "rec1", 0.06, 0, "ESTIMATIVA: 12 a 16 medições por ano a cerca de R$ 4 mil"),
        ("Marcos, análises de solo, taxas e anotações de responsabilidade técnica", "rec", 0.04, 0, "ESTIMATIVA"),
        ("Indicações e comissão comercial", "rec1", 0.04, 0, "ESTIMATIVA: sindicatos, contadores e corretores"),
        ("Inadimplência e descontos em renegociação", "rec", 0.03, 0, "ESTIMATIVA: cliente descapitalizado pelo embargo"),
        ("Imagens de satélite e processamento por contrato monitorado", "vol3", 120, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel da sala comercial (120 m²)", 3360, 1, "R$ 28 por m²"),
        ("Software de geoprocessamento, imagens e nuvem", 2500, 1, "ESTIMATIVA"),
        ("Contabilidade, sistema de gestão e telefonia", 2200, 1, "Parâmetros: contabilidade de R$ 900 a R$ 1.800"),
        ("Marketing, dias de campo e visitas a sindicatos rurais", 3500, 3, "ESTIMATIVA"),
        ("Seguro da caminhonete, dos equipamentos e de responsabilidade civil", 1400, 3, "ESTIMATIVA: cerca de 4% ao ano sobre os bens"),
        ("Manutenção da caminhonete e calibração dos equipamentos", 1500, 4, "ESTIMATIVA"),
        ("Energia, água, internet e limpeza", 1200, 1, "ESTIMATIVA"),
        ("Anuidades de conselho, treinamentos e equipamentos de proteção", 900, 2, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=6, aliq_excesso=0.17,
                  nota="Engenharia e consultoria: Simples Nacional, Anexo V, que passa ao Anexo III quando folha e pró-labore somam 28% da receita ou mais (o modelo calcula mês a mês). "
                       "A sociedade de advogados tem tributação própria (Anexo IV) e não entra aqui."),
    ncg=dict(pmr=75, pme=0, pmp=0, nota="Pacote pago em entrada, parcelas por etapa e parte no êxito, que demora; mensalidade em 30 dias. Média estimada: 75 dias."),
    maturacao=dict(inicio=4, meses=20, nivel_inicial=0.10, crescimento=(1.08, 1.15, 1.20),
                   nota="Meses 1 a 3: abertura das duas empresas, credenciamentos e contratações. Primeiros pacotes no mês 4 (junho de 2027, começo da seca). "
                        "Venda por indicação é lenta: 20 meses até 42 pacotes por ano. O ano 5 chega a 50 pacotes, com campo extra em parceiros."),
    sazonalidade=[0.88, 0.88, 0.92, 0.96, 1.04, 1.10, 1.12, 1.12, 1.10, 1.04, 0.94, 0.90],
    cenarios=dict(
        P=dict(vol=0.70, preco=0.90, cvar=1.08, fixo=1.07, capex=1.15, atraso=4, dur=1.4),
        O=dict(vol=1.15, preco=1.08, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Demanda provável, mas preço e disposição a pagar não foram testados. O pessimista fecha 29 pacotes por ano a R$ 36 mil, atrasa 4 meses e alonga a maturação "
                      "em 40%, como aconteceria com órgãos lentos e venda difícil. O otimista chega perto da conta do dossiê: 48 pacotes a R$ 43 mil.",
    ),
    implantacao=dict(
        etapas="Antes de investir: conversar com 10 a 15 produtores e abrir a tabela de preços do Incra. Mês 0: abrir a empresa de engenharia e a sociedade de advogados, com contrato "
               "de parceria revisado pela seccional da Ordem dos Advogados (OAB-RO). Meses 1 a 3: registros no CREA, no Ibama e na SEDAM, contratação da equipe, compra dos "
               "equipamentos e montagem do diagnóstico. Mês 4: primeiros pacotes. Mês 8: primeiras mensalidades.",
        prazo="Cerca de 4 meses até a primeira nota fiscal. Um caso leva de 6 a 18 meses até o desembargo, porque a SEDAM não tem prazo fixado.",
        primeiros_clientes="Diagnóstico gratuito de uma página para produtores indicados por sindicatos rurais, pela federação da agricultura (Faperon), por contadores e por "
                           "corretores de terra. Palestras em dias de campo. Meta: 5 pacotes nos primeiros 6 meses, com casos simples para formar histórico de êxito.",
        parcerias="Sindicatos rurais e Faperon, frigoríficos que precisam requalificar fornecedores, gerentes de crédito rural, cartórios, topógrafos locais e viveiros.",
        mvp="Versão de R$ 160 mil por 6 meses, com campo terceirizado. Se em 6 meses não fechar 5 pacotes perto de R$ 40 mil, parar antes de comprar veículo e equipamentos.",
    ),
    riscos=[
        ("Preço e disposição a pagar não confirmados (todos os valores são estimativa)", "Validar com 10 a 15 produtores antes de investir; começar pela versão reduzida; preço por risco do caso"),
        ("Anistia ou flexibilização dos embargos reduz a demanda", "Receita também de crédito, venda de terra e monitoramento; contratos com entrada e parcelas por etapa, não só êxito"),
        ("Recebimento demorado e cliente descapitalizado", "Entrada de 30%, parcelas por etapa, análise de patrimônio antes de aceitar o caso e capital de giro para 75 dias"),
        ("Limite da advocacia: divisão de honorários com não advogados é vedada", "Duas pessoas jurídicas, contratos separados com o cliente e consulta prévia à OAB-RO sobre a parceria e a divulgação"),
        ("Risco de imagem: regularizar área de desmatamento ilegal ou grilagem", "Regra escrita de aceitação: não atuar em terra indígena, unidade de conservação ou floresta pública; diagnóstico antes do contrato"),
        ("Dependência de poucos analistas e da lentidão dos órgãos", "Processos bem instruídos, acompanhamento semanal e carteira dividida entre SEDAM, Ibama e Incra"),
        ("Chuva de novembro a abril trava o campo", "Concentrar campo de maio a outubro e deixar projetos e processos para a estação chuvosa"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=4, logistica=3, tecnologia=3,
                          nota="Credenciamento no Incra, cadastros ambientais, duas pessoas jurídicas por causa da regra da advocacia e campo em estrada de terra."),
        risco=dict(mercado=3, preco=3, regulatorio=4, execucao=4, concentracao=2,
                   nota="Passivo grande e medido, mas preço não confirmado, risco de anistia e resultado que depende de órgãos lentos."),
        escalabilidade=dict(replicabilidade=3, mercado=4, independencia=2,
                            nota="O mercado vai de Rondônia ao sul do Amazonas, mas cada caso exige técnico credenciado e a mão dos sócios."),
        aderencia=dict(engenharia=5, juridico=5, financas=4, dados_ia=5, gestao=4,
                       nota="É o caso que mais usa o perfil do grupo: engenharia, direito, dados e precificação por risco no mesmo fluxo."),
    ),
)
