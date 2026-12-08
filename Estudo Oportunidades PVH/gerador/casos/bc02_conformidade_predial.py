# -*- coding: utf-8 -*-
"""BC02 — Conformidade e manutenção predial por assinatura. Dossiê: pesquisa/05_servicos_tecnicos_prediais.md, seção 8."""

CASO = dict(
    cod="BC02", aba="BC02_Conformidade_Predial",
    nome="Conformidade e manutenção predial por assinatura (108 imóveis, 6 equipes de campo e 1 de pragas)",
    segmento="Engenharia e serviços técnicos",
    resumo="Assinatura mensal por imóvel que cobre ar-condicionado com PMOC, certificado dos Bombeiros, laudos elétricos, controle de pragas e caixas d'água, com um só responsável.",
    descricao=dict(
        modelo="O cliente paga uma mensalidade por imóvel (R$ 2.200 no caso-base, para um prédio do porte de uma torre de 80 apartamentos) e a empresa assume todas as "
               "obrigações técnicas: manutenção do ar-condicionado com PMOC (o plano de manutenção exigido por lei), renovação anual do certificado do Corpo de Bombeiros, "
               "extintores e hidrantes, laudo do para-raios, inspeção elétrica, bombas e gerador, controle de pragas e limpeza de caixas d'água. Corretivas, peças e "
               "adequações são cobradas à parte e somam cerca de 25% da assinatura. Equipes próprias executam quase tudo; a recarga de extintores fica com parceiro "
               "registrado no Inmetro.",
        problema="O síndico ou o dono de clínica lida hoje com cinco ou seis fornecedores pequenos, cada um com um prazo. Descobre que o certificado dos Bombeiros venceu "
                 "quando chega a fiscalização ou quando o seguro questiona um sinistro. Ninguém assina a responsabilidade técnica pelo conjunto. As 52 administradoras de "
                 "imóveis da cidade coordenam fornecedores, mas não assinam laudos.",
        publico="Cerca de 4.800 organizações nos segmentos com mais obrigações (IBGE, 2024): 369 condomínios, 55 hospitais, 912 clínicas, 646 instituições de ensino, "
                "96 hotéis, 53 supermercados, 833 restaurantes, 213 farmácias, 165 postos e 115 academias. O alvo são os prédios de porte médio: condomínios verticais, "
                "clínicas grandes, escolas, hotéis e redes de varejo.",
        produtos="Assinatura por imóvel com calendário anual, pasta digital de laudos e um responsável técnico. Conteúdo de referência, com os preços avulsos estimados no "
                 "dossiê: PMOC de 10 aparelhos (R$ 8.400 por ano), bombas e gerador (R$ 6.000), extintores e mangueiras (R$ 3.760), laudo do para-raios (R$ 2.500), "
                 "controle de pragas (R$ 2.400), certificado dos Bombeiros (R$ 2.000), inspeção elétrica com câmera térmica (R$ 2.000) e caixas d'água (R$ 1.600). "
                 "Soma: R$ 28.660 por ano, ou R$ 2.388 por mês. A assinatura sai 8% abaixo da soma.",
        diferenciais="O formato usa as competências do grupo: engenheiro que assina a responsabilidade técnica, advogados que redigem o contrato e defendem o cliente em "
                     "autuações, preço por ativo calculado com dados e uma plataforma que agenda visitas e gera relatórios. A pesquisa não achou empresa local que venda o "
                     "pacote técnico por assinatura. Atenção: os números desta aba mostram que a vantagem estratégica ainda não vira retorno nesta escala.",
        expansao="O caso para em 108 imóveis porque a receita chega perto de R$ 3,6 milhões por ano, faixa em que o imposto do Simples já pesa 17% e sobe mais se a empresa "
                 "crescer. Caminhos para melhorar o retorno: vender um plano só de conformidade (Bombeiros, laudos e pragas, sem ar-condicionado), que usa melhor os "
                 "engenheiros; nascer de dentro do BC01, somando linhas a uma carteira que já existe; ou comprar uma empresa pequena com acervo técnico e clientes "
                 "(R$ 300 mil a R$ 600 mil, ordem de grandeza do dossiê).",
    ),
    mercado=dict(
        porque_pvh="Capital com calor o ano todo, 369 condomínios com CNPJ, 24.589 apartamentos e uma rede de saúde, ensino e varejo sujeita a Bombeiros, vigilância "
                   "sanitária e normas elétricas. A oferta é dividida por especialidade: 81 empresas de refrigeração, 106 de instalações elétricas e só 19 de serviços "
                   "combinados para edifícios, com 199 pessoas ao todo (IBGE, 2024).",
        demanda="Público-alvo de cerca de 4.800 organizações (soma do IBGE; não é número de prédios). O caso-base assume 108 imóveis sob contrato em 25 meses: 2% do "
                "público, ou 29% dos condomínios se a carteira fosse só de condomínios. O dossiê fala em 150 clientes em 24 a 36 meses; usamos 72% disso. Não há dado "
                "local de quantos prédios compram manutenção por contrato nem de quanto pagam.",
        clientes="Síndicos e administradoras, donos de clínicas, diretores de escolas, gerentes de hotéis e de redes de farmácia e supermercado. Compram tranquilidade: "
                 "documento em dia, um telefone só e alguém que assine. Decidem devagar e comparam com a soma dos fornecedores atuais. Pagam por boleto em 30 dias.",
        concorrentes="Nenhum concorrente identificado na pesquisa no formato de assinatura (confirmar em campo). A disputa é com os especialistas de cada linha: FG Tecno "
                     "Center, Ventosul e Prosistem na climatização, Extinserv nos extintores e Imunizadora Protege no controle de pragas, além de informais. As 52 "
                     "administradoras de imóveis são canal de venda. Competir com calendário, relatório e responsabilidade técnica, não com o menor preço por item.",
        barreiras="Registro no CREA-RO com responsáveis técnicos de duas modalidades (mecânica e elétrica), licença sanitária e responsável técnico próprio para o controle "
                  "de pragas, parceiro registrado no Inmetro para extintores e treinamentos de segurança em eletricidade, altura e espaço confinado. Essa soma protege o "
                  "negócio depois de montado. Para quem entra, é o que encarece a estrutura desde o primeiro mês.",
        riscos_comerciais="Todos os preços do pacote são hipóteses sem cotação local. A venda é consultiva e lenta: o síndico troca de fornecedor devagar e compara preço "
                          "item a item. Com fiscalização fraca, o cliente adia. No caso-base o investimento não se paga: o valor presente só fica positivo com assinatura perto de "
                          "R$ 2.350, quase a soma dos preços avulsos (R$ 2.388).",
    ),
    fontes=[
        ("IBGE, cadastro de empresas 2024: 369 condomínios, 912 clínicas, 646 instituições de ensino, 52 administradoras de imóveis e 19 empresas de serviços combinados para edifícios em Porto Velho",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("IBGE, Censo 2022: 24.589 apartamentos e 9.556 casas em condomínio ou vila em Porto Velho",
         "https://apisidra.ibge.gov.br/values/t/6326/n6/1100205/v/all/p/last%201/c125/all?formato=json", "alta"),
        ("Lei estadual 3.924/2016 (RO): segurança contra incêndio; certificado dos Bombeiros com validade de 1 ano",
         "https://www.normasbrasil.com.br/norma/lei-3924-2016-ro_329895.html", "alta"),
        ("Decreto estadual 21.425/2016 (RO): regulamento da segurança contra incêndio",
         "https://www.normasbrasil.com.br/norma/decreto-21425-2016-ro_332470.html", "alta"),
        ("Assembleia Legislativa de RO, termo de referência de 2025 que exige PMOC na manutenção de climatização",
         "https://transparencia.al.ro.leg.br/media/arquivos_licitacao/NOVO_TR_0407763_02.04.25.pdf", "média"),
        ("Conab, preços de recarga de extintores em Porto Velho: R$ 65,48 (água, 10 L) e R$ 81,30 (CO2, 6 kg)",
         "https://antigo.conab.gov.br/agricultura-familiar/paanet/propostas/item/download/57354_b74a94cb8714916eabee465b655bf3fd", "baixa"),
        ("GetNinjas, dedetizadores em Rondônia: referência de preço e de frequência trimestral em alimentação",
         "https://www.getninjas.com.br/reformas-e-reparos/dedetizador/ro", "baixa"),
        ("TRE-RO, Contrato 38/2024 de dedetização (Imunizadora Protege)",
         "https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-contratos-celebrados-pelo-tribunal/arquivo-contratos-celebrados/tre-ro-ct-38-2024-imuzadora-protege-odt", "média"),
        ("Dossiê de pesquisa do estudo (seção 8): pacote de referência de R$ 28.660 por ano, conta de 150 clientes e lacunas de preço", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Galpão alugado de 250 m² com escritório (R$ 12 por m²): estoque de peças, depósito trancado para os produtos de controle de pragas, bancada e "
                  "estacionamento. Sem loja: a venda é por visita, indicação e administradoras de condomínios.",
        equipamentos="Sete picapes leves alugadas (uma por equipe), porque a frota própria custaria R$ 665 mil e não cabe no capital. Ferramental de refrigeração, "
                     "instrumentos calibrados para os laudos (medidor de aterramento, medidor de isolamento, câmera térmica), bomba de teste de hidrantes e equipamento "
                     "de aplicação para controle de pragas. O caso financia 60% dos instrumentos, da plataforma e da adequação do galpão (linha do Banco da Amazônia) para o "
                     "capital próprio não passar de R$ 1 milhão.",
        sistemas="Plataforma com cadastro de cada ativo do imóvel (aparelho, extintor, quadro elétrico, bomba), calendário de obrigações com alerta de vencimento, ordens "
                 "de serviço no celular, pasta digital do cliente com laudos e certificados, roteirização e cobrança recorrente. Os dados de quebra por ativo alimentam o "
                 "preço de cada contrato. IA ajuda a redigir relatórios e a conferir fotos de inspeção.",
        fornecedores="Empresa de recarga de extintores registrada no Inmetro, distribuidores de peças e gás do Centro-Sul (frete de 7 a 15 dias: manter estoque), "
                     "fornecedores de produtos de controle de pragas, locadora de veículos, laboratório de análise de água e de ar e laboratório de calibração.",
        papel_socios="Um sócio em tempo integral na gestão e nas vendas. Um sócio engenheiro em tempo integral como responsável técnico e chefe das equipes. Um sócio em "
                     "meio período no financeiro, na precificação e na plataforma. Um advogado do grupo algumas horas por mês para contratos e defesa em autuações.",
        especialistas="Engenheiro da modalidade que o sócio não tiver (mecânica ou elétrica), contratado em meio período; responsável técnico do controle de pragas "
                      "(biólogo ou químico) em meio período; técnico de segurança do trabalho para o processo nos Bombeiros e o treinamento de brigada; coordenador de "
                      "operações a partir do mês 16.",
        complexidade="Alta. São cinco disciplinas, três responsáveis técnicos, sete veículos e um calendário por imóvel que não pode falhar. Um erro em uma linha atinge "
                     "a marca inteira. A estrutura de engenharia custa caro desde o primeiro mês, antes de a carteira existir.",
    ),
    pessoal=[
        ("Técnico de refrigeração (equipe 1)", 1, 3000, 2, "Dossiê: pagar R$ 2.800 a R$ 3.200 para reter"),
        ("Auxiliar técnico (equipe 1)", 1, 1900, 2, ""),
        ("Eletricista e auxiliar (equipe 2: elétrica, bombas, geradores e hidrantes)", 2, 2450, 5, "Eletricista a R$ 3.000 (média de RO no CAGED: R$ 2.100) e auxiliar a R$ 1.900"),
        ("Técnico e auxiliar (equipe 3)", 2, 2450, 9, "Média de R$ 3.000 e R$ 1.900"),
        ("Técnico e auxiliar (equipe 4)", 2, 2450, 13, ""),
        ("Técnico e auxiliar (equipe 5)", 2, 2450, 17, ""),
        ("Técnico e auxiliar (equipe 6)", 2, 2450, 21, ""),
        ("Técnico de segurança do trabalho", 1, 3500, 6, "Dossiê de parâmetros: R$ 3.000 a R$ 4.200. Processo nos Bombeiros e treinamento de brigada"),
        ("Aplicador e auxiliar (equipe de pragas e caixas d'água)", 2, 2000, 10, "ESTIMATIVA: R$ 2.200 e R$ 1.800"),
        ("Coordenador de operações", 1, 4500, 16, ""),
        ("Auxiliar administrativo (agenda e atendimento)", 1, 2000, 1, "Dossiê de parâmetros: R$ 1.700 a R$ 2.100"),
        ("Auxiliar administrativo (cobrança e documentos)", 1, 2000, 19, ""),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 1.0, 1, "Tempo integral: vendas, carteira e equipes"),
        ("Engenheiro responsável técnico", 1, 9700, 1.0, 1, "Tempo integral: assina laudos e PMOC e chefia as equipes"),
        ("Financeiro, precificação e plataforma", 1, 6500, 0.5, 1, "Meio período"),
        ("Jurídico (contratos e defesa em autuações)", 1, 8000, 0.1, 1, "Algumas horas por mês"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Equipamentos e máquinas", "Ferramental de refrigeração e segurança (equipe 1)", 25000, 0, 5, 0.20, "Dossiê: R$ 25 mil por equipe"),
        ("Equipamentos e máquinas", "Instrumentos calibrados para laudos (aterramento, isolamento, câmera térmica) e bomba de teste de hidrantes", 60000, 0, 5, 0.25,
         "ESTIMATIVA: conjunto básico com frete; o dossiê cita R$ 120 mil a R$ 200 mil para um laboratório elétrico completo"),
        ("Equipamentos e máquinas", "Ferramental das equipes 2 a 6", 100000, 13, 5, 0.25, "R$ 20 mil por equipe; compra escalonada, lançada no mês médio"),
        ("Equipamentos e máquinas", "Equipamento de controle de pragas e de limpeza de caixas d'água", 20000, 10, 5, 0.20, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Plataforma: cadastro de ativos, calendário de obrigações e pasta digital do cliente", 40000, 0, 4, 0.0,
         "Dossiê: R$ 80 mil para plataforma própria; aqui sistema de mercado configurado e integrações feitas pelos sócios"),
        ("Instalações e obras", "Adequação do galpão (bancada, estoque, depósito de produtos, escritório)", 25000, 0, 10, 0.0, ""),
        ("Estoque inicial", "Peças de reposição, gás, extintores de troca e produtos", 40000, 0, 0, 0.8, ""),
        ("Licenças e pré-operacional", "Registro no CREA, licença sanitária, cadastro no Ibama, treinamentos de segurança e abertura", 35000, 0, 0, 0.0, ""),
        ("Licenças e pré-operacional", "Controle de pragas e caixas d'água subcontratados até a equipe própria entrar (meses 3 a 9)", 40000, 3, 0, 0.0,
         "ESTIMATIVA: 149 imóveis-mês × R$ 267 (80% do preço avulso do dossiê)"),
        ("Marketing de lançamento", "Material comercial, site, diagnósticos gratuitos e visitas de prospecção", 20000, 0, 0, 0.0, ""),
    ],
    giro=815000, contingencia_pct=0.10, fin_pct=0.6,
    mvp=dict(valor=380000, texto="Antes de tudo, 20 a 30 cotações reais com condomínios, clínicas e redes (recomendação do dossiê). Depois, piloto de 9 a 12 meses com uma "
                               "equipe, o sócio engenheiro, um segundo engenheiro em meio período e o resto subcontratado, até 25 a 30 imóveis. Valida o preço de R$ 2.200, "
                               "o tempo de venda e os dias de equipe por imóvel antes de montar a estrutura completa."),
    drivers=[
        ("equipes", "Equipes de campo na maturidade (sem a de pragas)", "equipes", 6, "Uma equipe = 1 técnico ou eletricista + 1 auxiliar + 1 picape alugada", "idx", True),
        ("im_equipe", "Imóveis atendidos por equipe", "imóveis", 18,
         "ESTIMATIVA: o imóvel de referência consome 13 dias de equipe por ano (8,6 de ar-condicionado a 14 aparelhos por dia, como no BC01; 3 de bombas e gerador; 1,5 de laudos). 20 dias úteis ÷ 1,09. VALIDAR", "int", True),
        ("mensalidade", "Assinatura mensal por imóvel", "R$/mês", 2200.0,
         "ESTIMATIVA: 8% abaixo dos R$ 2.388 da soma de preços avulsos do dossiê (torre de 80 apartamentos). O dossiê usa tíquete médio de R$ 2.000. Sem cotação local. VALIDAR", "brl", True),
        ("extras", "Corretivas, peças e adequações (% da assinatura)", "%", 0.25,
         "ESTIMATIVA: o BC01 usa 40% só na climatização, que é um terço do pacote; adequações elétricas e de incêndio completam", "pct", True),
        ("parceiro", "Custo do parceiro de extintores e mangueiras por imóvel", "R$/mês", 250.0, "Dossiê: R$ 3.760 por ano a preço avulso; parceiro cobra 80% disso", "brl"),
        ("locacao", "Locação mensal de uma picape leve (com manutenção e seguro)", "R$/mês", 3000.0,
         "ESTIMATIVA: cerca de 2,4% ao mês do preço de uma Fiat Strada nova (R$ 127 mil). Pedir proposta de locadora", "brl"),
        ("imoveis", "Imóveis sob contrato na maturidade (derivado)", "imóveis", "={equipes}*{im_equipe}", "", "int"),
    ],
    receitas=[
        ("Assinaturas de conformidade e manutenção", "imóveis/mês", "={imoveis}", "={mensalidade}"),
        ("Corretivas, peças e adequações", "imóveis/mês", "={imoveis}", "={mensalidade}*{extras}"),
    ],
    cvar=[
        ("Recarga de extintores e teste de mangueiras (parceiro registrado no Inmetro)", "vol1", "={parceiro}", 0, "Dossiê: itens subcontratados rendem 15% a 20%"),
        ("Materiais da preventiva e produtos de controle de pragas e de limpeza", "vol1", 88.0, 1, "ESTIMATIVA: 4% da assinatura"),
        ("Peças e materiais das corretivas e adequações", "vol2", 220.0, 1, "ESTIMATIVA: 40% dos R$ 550 de extras por imóvel; o BC01 usa 35% na climatização e adequação elétrica e de incêndio leva mais material"),
        ("Combustível das picapes", "vol1", 78.0, 0, "ESTIMATIVA: R$ 1.200 por veículo por mês × 7 veículos ÷ 108 imóveis"),
        ("Anotações de responsabilidade técnica no conselho de engenharia", "vol1", 25.0, 0, "ESTIMATIVA: três anotações por imóvel por ano"),
        ("Imposto a mais sobre os laudos de engenharia", "rec1", 0.01, 0,
         "ESTIMATIVA: laudos são 23% da assinatura e pagam o Anexo V do Simples (cerca de 4 pontos a mais) porque a folha fica abaixo de 28% da receita"),
        ("Comissão comercial e indicações de administradoras", "rec", 0.03, 0, "ESTIMATIVA"),
        ("Inadimplência", "rec", 0.015, 0, "ESTIMATIVA: condomínios e pequenas empresas"),
    ],
    fixos=[
        ("Aluguel do galpão com escritório (250 m²)", 3000, 1, "R$ 12 por m², mesma referência do BC01"),
        ("Locação da picape da equipe 1", "={locacao}", 2, ""),
        ("Locação da picape da equipe 2", "={locacao}", 5, ""),
        ("Locação das picapes da equipe 3 e da equipe de pragas", "=2*{locacao}", 9, ""),
        ("Locação da picape da equipe 4", "={locacao}", 13, ""),
        ("Locação da picape da equipe 5", "={locacao}", 17, ""),
        ("Locação da picape da equipe 6", "={locacao}", 21, ""),
        ("Engenheiro responsável técnico da segunda modalidade (meio período)", 5000, 2, "Mecânica ou elétrica, a que o sócio não tiver; mesma referência do BC01"),
        ("Responsável técnico do controle de pragas (meio período)", 2500, 10, "ESTIMATIVA: biólogo ou químico"),
        ("Plataforma, sistema de ordens de serviço e cobrança", 4500, 2, "Dossiê: R$ 5.000 por mês com plataforma própria"),
        ("Contabilidade, telefonia, internet, energia e água", 3500, 1, "Dossiê: contabilidade e outros R$ 5.000"),
        ("Marketing e prospecção", 3000, 2, ""),
        ("Equipamentos de proteção, treinamentos de segurança e calibração de instrumentos", 2000, 2, ""),
        ("Seguro de responsabilidade civil profissional e seguro de vida das equipes", 1500, 2, "ESTIMATIVA"),
        ("Deslocamento do engenheiro e do técnico de segurança (carro próprio reembolsado)", 1200, 3, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=3, aliq_excesso=0.17,
                  nota="Manutenção, instalação e controle de pragas: Simples Nacional, Anexo III. Com R$ 3,5 milhões por ano a alíquota efetiva fica perto de 17%, e cada "
                       "real a mais de receita paga 21%. Acima de R$ 3,6 milhões o imposto municipal sai do Simples e a conta piora: por isso o caso não cresce além de 108 imóveis."),
    ncg=dict(pmr=20, pme=45, pmp=20, nota="Assinatura cobrada por boleto no dia 10 do próprio mês; extras em 30 dias: média de 20 dias. Peças vêm do Centro-Sul: 45 dias de estoque."),
    maturacao=dict(inicio=3, meses=22, nivel_inicial=0.07, crescimento=(1.0, 1.0, 1.0),
                   nota="Meses 1 e 2: abertura, registros, licença sanitária e primeira equipe. Os contratos entram um a um, cerca de 4,5 imóveis novos por mês, até 108 no "
                        "mês 25. Sem crescimento depois: o limite é o teto do Simples."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.75, preco=0.92, cvar=1.08, fixo=1.06, capex=1.15, atraso=4, dur=1.4),
        O=dict(vol=1.05, preco=1.085, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.85),
        justificativa="Demanda provável mas não testada e preço sem cotação local. O pessimista fica em 81 imóveis a R$ 2.024 (o tíquete médio do dossiê), com 4 meses de "
                      "atraso e maturação 40% mais longa, como acontece em venda consultiva a síndicos. O otimista cobra R$ 2.387, a soma dos preços avulsos, e enche a "
                      "carteira mais cedo.",
    ),
    implantacao=dict(
        etapas="Antes de investir: 20 a 30 cotações reais. Mês 0: abrir a empresa, registrar no CREA-RO, contratar o segundo engenheiro, pedir a licença sanitária, "
               "comprar instrumentos e configurar a plataforma. Meses 1 e 2: primeira equipe e treinamentos. Mês 3: primeiros contratos, com pragas e caixas d'água "
               "subcontratados. Mês 10: equipe própria de pragas. Nova equipe de campo a cada 4 meses, quando a anterior passar de 80% de ocupação.",
        prazo="Cerca de 90 dias entre a decisão e a primeira mensalidade. A licença sanitária do controle de pragas é o item mais demorado; por isso essa linha começa "
              "subcontratada.",
        primeiros_clientes="Diagnóstico gratuito de conformidade (certificado dos Bombeiros, PMOC, para-raios, laudos vencidos) em 60 condomínios e clínicas, com relatório "
                           "de riscos para o síndico. Parceria com 3 a 5 das 52 administradoras de imóveis, pagas por indicação. Contrato de 12 meses com renovação automática.",
        parcerias="Administradoras de condomínios, corretoras de seguro (o seguro exige documentos em dia), empresa de recarga de extintores registrada no Inmetro, "
                  "construtoras (pós-obra) e laboratório de análise de água e de ar.",
        mvp="Piloto de R$ 380 mil: uma equipe, sócio engenheiro, segundo engenheiro em meio período e o resto subcontratado. Se em 9 meses a carteira não chegar a 25 "
            "imóveis ou o preço médio ficar abaixo de R$ 2.000, parar antes de montar a estrutura completa.",
    ),
    riscos=[
        ("Preço da assinatura abaixo de R$ 2.200 (hipótese sem cotação local)", "Fazer 20 a 30 cotações antes de abrir; vender responsabilidade técnica e calendário, não a soma de itens; "
                                                                             "ver o ponto de equilíbrio na seção de indicadores"),
        ("Venda lenta: síndico troca de fornecedor devagar", "Entrar por um item vencido (certificado dos Bombeiros ou PMOC) e ampliar o contrato; usar as administradoras como canal"),
        ("Estrutura de engenharia cara antes de a carteira existir", "Fase piloto com uma equipe e serviços subcontratados; contratar o coordenador e a equipe de pragas só com carteira formada"),
        ("Menos de 18 imóveis por equipe (deslocamento, chuva, corretivas)", "Roteirização por bairro; medir dias de equipe por imóvel desde o piloto e ajustar o preço por ativo"),
        ("Acidente ou falha técnica (incêndio, choque, intoxicação) atinge a marca inteira", "Seguro de responsabilidade civil profissional, treinamentos obrigatórios, listas de verificação na plataforma e revisão dos laudos pelo engenheiro"),
        ("Imposto do Simples sobe com o tamanho e limita o crescimento", "Planejamento tributário antes de passar de R$ 3,6 milhões; avaliar Lucro Presumido só com escala de 200 imóveis ou mais"),
        ("Falta e rotatividade de técnicos e eletricistas", "Pagar acima do mercado, treinar auxiliares e dar bônus por carteira mantida"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=4, logistica=3, tecnologia=3,
                          nota="Três responsáveis técnicos, licença sanitária e parceiro do Inmetro; sete veículos e estoque moderado; técnicas conhecidas, mas cinco ao mesmo tempo."),
        risco=dict(mercado=3, preco=3, regulatorio=2, execucao=4, concentracao=2,
                   nota="Obrigações legais sustentam a demanda, mas preço e ritmo de venda não foram testados e a operação junta cinco disciplinas."),
        escalabilidade=dict(replicabilidade=3, mercado=3, independencia=2,
                            nota="Cresce por equipe, mas esbarra no teto do Simples e depende dos engenheiros que assinam."),
        aderencia=dict(engenharia=5, juridico=4, financas=4, dados_ia=4, gestao=4,
                       nota="Usa todas as competências do grupo: responsabilidade técnica, contratos, preço por ativo e plataforma."),
    ),
)
