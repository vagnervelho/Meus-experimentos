# -*- coding: utf-8 -*-
"""BC01 — Climatização e PMOC por contrato (caso-modelo do estudo). Dossiê: pesquisa/05_servicos_tecnicos_prediais.md, seção 1."""

CASO = dict(
    cod="BC01", aba="BC01_Climatizacao_PMOC",
    nome="Manutenção de ar-condicionado e PMOC por contrato (5 equipes, crescendo para 6)",
    segmento="Engenharia e serviços técnicos",
    resumo="Contratos mensais de manutenção de ar-condicionado com PMOC para clínicas, escolas, varejo, condomínios e órgãos com sistemas complexos.",
    descricao=dict(
        modelo="A empresa cobra uma mensalidade por aparelho (R$ 80 no caso-base) para fazer a manutenção preventiva e emitir o PMOC, o plano de manutenção que a "
               "Lei 13.589/2018 exige de todo prédio de uso coletivo com ar-condicionado. Corretivas, peças, gás e instalações são cobradas à parte e somam cerca de "
               "40% da receita recorrente. Cada equipe (um técnico, um auxiliar e uma picape) atende 280 aparelhos por mês.",
        problema="Em Porto Velho o ar-condicionado funciona o ano inteiro, quebra mais e suja mais. O cliente empresarial precisa de aparelho funcionando e de papel em "
                 "ordem para a vigilância sanitária, mas hoje compra de oficinas de três pessoas, sem contrato, sem histórico por aparelho e sem responsável técnico.",
        publico="Empresas e instituições com muitos aparelhos: 55 hospitais, 912 clínicas e consultórios, 646 instituições de ensino, 96 hotéis, 833 restaurantes, "
                "213 farmácias, 115 academias e 369 condomínios com CNPJ (IBGE, 2024). No setor público, só os contratos que exigem técnica (chiller e VRF).",
        produtos="Contrato de manutenção preventiva com PMOC digital (R$ 80 por split por mês); corretivas com peças; instalação e remanejamento; higienização de dutos; "
                 "laudo de qualidade do ar com laboratório parceiro. Segunda fase: câmaras frias e balcões de supermercados.",
        diferenciais="Gestão e tecnologia em um setor de oficinas pequenas: etiqueta com QR code e histórico por aparelho, relatório pronto para a vigilância sanitária, "
                     "preço por aparelho definido por dados de quebra e contratos redigidos pelos advogados do grupo. Engenheiro responsável técnico dentro de casa.",
        expansao="Chegar a 8 a 10 equipes, escala em que os custos fixos se diluem; abrir frio alimentar (supermercados e frigoríficos); atender Ariquemes e Humaitá; somar incêndio, elétrica e controle de pragas "
                 "no mesmo contrato (ver BC02).",
    ),
    mercado=dict(
        porque_pvh="Calor o ano todo, capital com 131 órgãos públicos e 72 mil pessoas trabalhando neles, e uma rede privada de saúde, ensino e varejo que precisa do PMOC. "
                   "A oferta é pulverizada: 81 empresas formais de instalação e refrigeração com 3,2 pessoas cada, em média, e nenhuma franquia identificada.",
        demanda="ESTIMATIVA do dossiê: 12 mil a 18 mil aparelhos só nos órgãos públicos (72.139 pessoas ÷ 4 a 6 por aparelho); o parque privado não foi medido. O caso-base "
                "assume 1.400 aparelhos sob contrato em 22 meses (5 equipes), algo como 3% a 4% do parque comercial e institucional. Licitações recentes: Procuradoria do "
                "Município, R$ 396 mil em 60 meses; DNIT/RO, R$ 212 mil em 20 meses; TRT-14, R$ 24,2 mil por mês.",
        clientes="Gestores de clínicas, escolas, redes de farmácia, hotéis e síndicos: compram regularidade, resposta rápida e documento em ordem. Pagam por boleto em "
                 "30 dias. Órgãos públicos pagam em 30 a 60 dias e escolhem por menor preço.",
        concorrentes="FG Tecno Center (contratada do DNIT/RO em 2020 e 2026), Ventosul (VRF do TRE-RO), Prosistem (pregão municipal de 2021), Norte Sul Climatizadores, "
                     "Max Refrigeração, Tuboar, Faustino, E&R e PRG, além de MEIs e informais. Competir no cliente privado com contrato, prazo de atendimento e relatório; "
                     "evitar o pregão de split comum, onde houve lance de R$ 22,54 por aparelho por mês em 2026.",
        barreiras="Responsável técnico (engenheiro mecânico) com registro no CREA-RO e anotação de responsabilidade do PMOC; cadastro no Ibama para fluidos refrigerantes; "
                  "treinamentos de segurança (eletricidade e altura). Em licitação, atestado de capacidade técnica, que uma empresa nova não tem. A barreira real é formar "
                  "e reter técnicos.",
        riscos_comerciais="Preço privado local não foi confirmado: os R$ 80 por aparelho são hipótese (faixa de R$ 50 a R$ 110) e o negócio só empata perto de R$ 70. Se a vigilância sanitária não fiscaliza o PMOC, "
                          "o cliente pequeno só chama quando quebra. Guerra de preço com informais.",
    ),
    fontes=[
        ("IBGE, cadastro de empresas 2024: 81 empresas de instalação e refrigeração com 257 pessoas em Porto Velho; contagem de hospitais, clínicas, escolas e condomínios",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Procuradoria Geral do Município de Porto Velho, Edital 245/2026: climatização com PMOC, R$ 396.151 em 60 meses",
         "https://alertalicitacao.com.br/!licitacao/PNCP-05903125000145-1-000190-2026", "alta"),
        ("DNIT/RO, Contrato 100/2026: manutenção de ar-condicionado, R$ 212.345 em 20 meses (FG Tecno Center)",
         "https://www.gov.br/dnit/pt-br/assuntos/licitacoes/contratos-superintendencias/rondonia/2026/contrato-no-100-2026-00/1002026.pdf", "média"),
        ("TRT-14, Contrato 35/2024: chiller e splits por R$ 24.156,70 por mês, 20% abaixo do estimado no edital",
         "https://www.trt14.jus.br/portal/sites/default/files/contratos-aditivos/2024-11/CONTRATO%20N%C2%BA%2035-2024.pdf", "alta"),
        ("Justiça Federal em Rondônia, mapa de preços: R$ 145 a R$ 182 por aparelho por intervenção (2022)",
         "https://trf1.jus.br/sjro/conteudo/files/SEI_TRF1%20-%2016035057%20-%20Mapa.pdf", "média"),
        ("Governo de Rondônia, licitação de 2026 com lance de R$ 22,54 por aparelho por mês, tratado como inexequível",
         "https://rondonia.ro.gov.br/wp-content/uploads/2026/05/resposta.pdf", "média"),
        ("Dossiê de pesquisa do estudo (seção 1): conta por equipe, concorrentes e lacunas", "", "média"),
    ],
    operacao=dict(
        estrutura="Galpão alugado de 150 m² (R$ 12 por m²) para estoque de peças, bancada e estacionamento das picapes. Sem loja: a venda é ativa, por visita e indicação.",
        equipamentos="Uma picape leve seminova por equipe, ferramental de refrigeração (bombas de vácuo, manifolds, recolhedora de gás, lavadoras, escadas e equipamento de "
                     "segurança) e estoque de capacitores, placas, motores e gás.",
        sistemas="Sistema de ordens de serviço no celular, PMOC digital com QR code por aparelho, roteirização das visitas e painel de indicadores (quebras por marca, custo "
                 "por aparelho, margem por contrato). Cobrança recorrente automática.",
        fornecedores="Distribuidores de peças e gás do Centro-Sul (frete de 7 a 15 dias: manter estoque mínimo), locadora de plataformas para trabalho em altura e "
                     "laboratório parceiro para laudos de qualidade do ar.",
        papel_socios="Um sócio em tempo integral como gestor geral e comercial (carteira de contratos e equipes). Um sócio em meio período no financeiro, na precificação e "
                     "nos indicadores. Advogados do grupo redigem contratos e cuidam de licitações quando valer a pena. Se um dos engenheiros for mecânico, assume a "
                     "responsabilidade técnica e economiza R$ 5.000 por mês.",
        especialistas="Engenheiro mecânico responsável técnico (contratado em meio período no caso-base), coordenador técnico com experiência em VRF e chiller a partir do "
                      "mês 6, técnicos de refrigeração pagos acima do mercado (R$ 3.000 contra média de R$ 1.920 no setor) para reduzir rotatividade.",
        complexidade="Média. O serviço é conhecido, mas a qualidade depende de gente em campo, de rota bem feita e de peça em estoque. Crescer significa contratar e treinar "
                     "uma equipe a cada 3 ou 4 meses.",
    ),
    pessoal=[
        ("Técnico de refrigeração (equipe 1)", 1, 3000, 2, "Dossiê: pagar R$ 2.800 a R$ 3.200 para reter"),
        ("Auxiliar técnico (equipe 1)", 1, 1900, 2, ""),
        ("Técnico e auxiliar (equipe 2)", 2, 2450, 5, "Média de R$ 3.000 e R$ 1.900"),
        ("Técnico e auxiliar (equipe 3)", 2, 2450, 9, ""),
        ("Técnico e auxiliar (equipe 4)", 2, 2450, 14, ""),
        ("Técnico e auxiliar (equipe 5)", 2, 2450, 19, ""),
        ("Técnico e auxiliar (equipe 6)", 2, 2450, 31, "Crescimento do ano 4"),
        ("Coordenador técnico", 1, 4500, 13, ""),
        ("Auxiliar administrativo", 1, 2000, 1, ""),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 1.0, 1, "Tempo integral"),
        ("Financeiro, precificação e indicadores", 1, 6500, 0.5, 1, "Meio período"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Veículos", "Picape leve seminova da equipe 1", "={picape}", 0, 5, 0.40, "ESTIMATIVA: R$ 95 mil (zero km custa R$ 115 mil a R$ 130 mil)"),
        ("Veículos", "Picape da equipe 2", "={picape}", 5, 5, 0.45, ""),
        ("Veículos", "Picape da equipe 3", "={picape}", 9, 5, 0.50, ""),
        ("Veículos", "Picape da equipe 4", "={picape}", 14, 5, 0.50, ""),
        ("Veículos", "Picape da equipe 5", "={picape}", 19, 5, 0.55, ""),
        ("Veículos", "Picape da equipe 6", "={picape}", 31, 5, 0.65, ""),
        ("Equipamentos e máquinas", "Ferramental de refrigeração e segurança (equipe 1)", 25000, 0, 5, 0.20, "Dossiê: R$ 25 mil por equipe"),
        ("Equipamentos e máquinas", "Ferramental das equipes 2 a 5", 100000, 10, 5, 0.25, "Compra escalonada; lançado no mês médio"),
        ("Equipamentos e máquinas", "Ferramental da equipe 6", 25000, 31, 5, 0.40, ""),
        ("Tecnologia e sistemas", "PMOC digital, ordens de serviço e painel de indicadores", 25000, 0, 4, 0.0, "Configuração de sistema de mercado + integrações"),
        ("Instalações e obras", "Adequação do galpão (bancada, estoque, escritório)", 25000, 0, 10, 0.0, ""),
        ("Estoque inicial", "Peças de reposição e gás", 40000, 0, 0, 0.8, "Dossiê"),
        ("Licenças e pré-operacional", "Registro no CREA, cadastro no Ibama, treinamentos de segurança, abertura", 20000, 0, 0, 0.0, ""),
        ("Marketing de lançamento", "Material comercial, site e visitas de prospecção", 15000, 0, 0, 0.0, ""),
    ],
    giro=646000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=330000, texto="Fase 1 com duas equipes e veículos seminovos, só no cliente privado (clínicas, escolas e condomínios), por 9 a 12 meses. Valida o preço de "
                               "R$ 80 por aparelho, a taxa de renovação e a produtividade de 280 aparelhos por equipe antes de comprar a terceira picape."),
    drivers=[
        ("equipes", "Equipes de campo na maturidade", "equipes", 5, "Uma equipe = 1 técnico + 1 auxiliar + 1 picape", "idx", True),
        ("ap_equipe", "Aparelhos atendidos por equipe por mês", "aparelhos", 280, "Dossiê: 14 aparelhos por dia × 20 dias (estimativa a validar)", "int", True),
        ("mensalidade", "Mensalidade por aparelho (preventiva + PMOC)", "R$/mês", 80.0, "ESTIMATIVA: contrato público de R$ 48 (2021) corrigido dá ~R$ 62; cliente privado paga mais. Faixa do dossiê: 50 a 110. VALIDAR", "brl2", True),
        ("corretiva", "Receita de corretivas, peças e instalações (% da recorrente)", "%", 0.40, "Dossiê (estimativa)", "pct"),
        ("picape", "Preço de uma picape leve seminova", "R$", 95000, "ESTIMATIVA", "brl"),
        ("aparelhos", "Aparelhos sob contrato na maturidade (derivado)", "aparelhos", "={equipes}*{ap_equipe}", "", "int"),
    ],
    receitas=[
        ("Contratos de manutenção preventiva e PMOC", "aparelhos/mês", "={aparelhos}", "={mensalidade}"),
        ("Corretivas, peças e instalações", "aparelhos/mês", "={aparelhos}", "={mensalidade}*{corretiva}"),
    ],
    cvar=[
        ("Peças e gás das corretivas", "rec2", 0.35, 1, "Dossiê: 35% da receita de corretivas"),
        ("Combustível e manutenção das picapes", "vol1", 6.5, 0, "Dossiê: R$ 1.810 por equipe por mês ÷ 280 aparelhos"),
        ("Material de limpeza e consumíveis da preventiva", "vol1", 2.1, 1, "Dossiê: R$ 600 por equipe por mês"),
        ("Comissão comercial", "rec", 0.03, 0, "ESTIMATIVA"),
        ("Inadimplência", "rec", 0.01, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel do galpão (150 m²)", 1800, 1, "R$ 12 por m²"),
        ("Engenheiro mecânico responsável técnico (meio período)", 5000, 2, "Zera se um sócio for engenheiro mecânico"),
        ("Contabilidade, software de gestão e telefonia", 3000, 1, "Dossiê"),
        ("Marketing e prospecção", 2000, 2, ""),
        ("Seguros (frota e responsabilidade civil)", 1500, 2, "ESTIMATIVA: ~4% do valor dos veículos ao ano"),
        ("Equipamentos de proteção e treinamentos", 800, 2, ""),
        ("Energia, água e internet do galpão", 700, 1, ""),
    ],
    tributos=dict(regime=1, anexo=3, aliq_excesso=0.17,
                  nota="Instalação e manutenção de ar-condicionado: Simples Nacional, Anexo III. Com R$ 2 milhões por ano a alíquota efetiva fica perto de 15%."),
    ncg=dict(pmr=30, pme=45, pmp=20, nota="Clientes privados pagam em 30 dias; peças vêm do Centro-Sul: 45 dias de estoque."),
    maturacao=dict(inicio=2, meses=20, nivel_inicial=0.10, crescimento=(1.0, 1.2, 1.2),
                   nota="Mês 1: abertura, registro e contratação. Contratos entram um a um: 20 meses até encher 5 equipes; a sexta equipe entra no ano 4."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.80, preco=0.875, cvar=1.08, fixo=1.06, capex=1.10, atraso=3, dur=1.3),
        O=dict(vol=1.15, preco=1.10, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.85),
        justificativa="A maior incerteza é o preço privado, que a pesquisa não confirmou: o pessimista usa R$ 70 por aparelho e o otimista R$ 88. O volume pessimista "
                      "(80%) equivale a encher 4 equipes; a maturação alonga 30% e atrasa 3 meses, como acontece quando os primeiros contratos demoram.",
    ),
    implantacao=dict(
        etapas="Mês 0: abrir a empresa, registrar no CREA-RO, contratar o responsável técnico, comprar a primeira picape e o ferramental, configurar o PMOC digital. Mês 1: "
               "contratar e treinar a primeira equipe. Mês 2: primeiros contratos. A cada 3 ou 4 meses, nova equipe quando a anterior passar de 80% de ocupação.",
        prazo="Cerca de 60 dias entre a decisão e a primeira nota fiscal. Não há licença demorada: o gargalo é contratar técnicos.",
        primeiros_clientes="Lista de 300 clínicas, escolas, redes de farmácia e condomínios; diagnóstico gratuito do parque de aparelhos com relatório de riscos; "
                           "contrato de 12 meses com 3 meses de preço promocional. Indicações via contadores e administradoras de condomínio.",
        parcerias="Administradoras de condomínios, construtoras (pós-obra), distribuidores de aparelhos (instalação e garantia) e laboratório de qualidade do ar.",
        mvp="Duas equipes, veículos seminovos e cliente privado apenas: R$ 330 mil. Se em 9 meses a carteira não passar de 400 aparelhos ou o preço médio ficar abaixo de "
            "R$ 65, parar antes de comprar a terceira picape.",
    ),
    riscos=[
        ("Preço privado abaixo de R$ 80 por aparelho (o caso empata perto de R$ 70)", "Pesquisar preço com 20 clientes antes de abrir; vender contrato com prazo de atendimento e relatório, não visita; "
                                                        "o ponto de equilíbrio do caso está na seção de indicadores"),
        ("Falta e rotatividade de técnicos", "Pagar acima do mercado, plano de carreira para auxiliares, treinamento interno e bônus por carteira mantida"),
        ("Cliente pequeno não renova porque ninguém fiscaliza o PMOC", "Focar em saúde, ensino e redes, que são fiscalizados; contrato anual com renovação automática"),
        ("Guerra de preço em licitação", "Só disputar contratos com exigência técnica (chiller, VRF) depois de formar atestados no setor privado"),
        ("Acidente de trabalho em altura ou com eletricidade", "Treinamentos obrigatórios, equipamento de proteção, seguro de responsabilidade civil e de vida"),
        ("Peças demoram a chegar do Centro-Sul", "Estoque mínimo por marca definido pelos dados de quebra; dois distribuidores homologados"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=3, tecnologia=3, nota="Exige responsável técnico, frota de picapes e estoque de peças; técnica conhecida."),
        risco=dict(mercado=3, preco=3, regulatorio=2, execucao=3, concentracao=2,
                   nota="Demanda obrigatória por lei e pulverizada, mas com preço local não confirmado e concorrência informal."),
        escalabilidade=dict(replicabilidade=4, mercado=3, independencia=3,
                            nota="Cresce por equipe (R$ 120 mil cada) e pode ir a Ariquemes e Humaitá; depende de técnicos."),
        aderencia=dict(engenharia=4, juridico=3, financas=4, dados_ia=4, gestao=5,
                       nota="Gestão, precificação por dados e contratos bem feitos são o diferencial frente a oficinas de três pessoas."),
    ),
)
