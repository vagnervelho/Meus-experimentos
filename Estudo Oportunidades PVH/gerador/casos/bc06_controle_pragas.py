# -*- coding: utf-8 -*-
"""BC06 — Controle de pragas e limpeza de caixas d'água por contrato. Dossiê: pesquisa/05_servicos_tecnicos_prediais.md, seção 5."""

CASO = dict(
    cod="BC06", aba="BC06_Controle_Pragas",
    nome="Controle de pragas e limpeza de caixas d'água por contrato (4 equipes, crescendo para 5)",
    segmento="Engenharia e serviços técnicos",
    resumo="Controladora de pragas com contratos mensais e trimestrais para alimentação, saúde, ensino e condomínios, mais limpeza de caixas d'água e serviços avulsos.",
    descricao=dict(
        modelo="A empresa vende contratos de controle de pragas (baratas, ratos, cupins, mosquitos) com visitas mensais ou trimestrais a restaurantes, mercados, "
               "clínicas, escolas, hotéis e condomínios, e entrega a cada visita o comprovante que a vigilância sanitária pede. Soma a limpeza e desinfecção de "
               "caixas d'água a cada seis meses e atende chamados avulsos de residências e comércios pequenos. Cada equipe (um aplicador, um auxiliar e um "
               "utilitário leve) faz cerca de 72 serviços por mês, a R$ 304 em média. O ganho vem de encher a rota das equipes com clientes recorrentes.",
        problema="Quem serve comida, atende pacientes ou recebe alunos precisa mostrar à vigilância sanitária o comprovante de controle de pragas e de limpeza do "
                 "reservatório em dia. Em uma cidade quente, úmida, de casas térreas e com saneamento precário, a pressão de pragas é alta o ano todo. O gestor "
                 "quer alguém que apareça na data combinada, não contamine alimentos e deixe o papel pronto. Hoje ele compra por telefone, sem preço publicado "
                 "(os guias locais não informam valores) e, muitas vezes, de autônomos sem licença.",
        publico="Cerca de 4.000 estabelecimentos com obrigação sanitária em Porto Velho (IBGE, 2024): 833 restaurantes, 91 padarias, 53 supermercados, "
                "562 minimercados, 197 indústrias de alimentos, 55 hospitais, 912 clínicas, 646 instituições de ensino, 96 hotéis, 213 farmácias e 369 condomínios. "
                "Em segundo plano, os 151.905 domicílios da cidade (117.403 são casas) e os órgãos públicos, que compram por dispensa ou pregão.",
        produtos="Contrato de controle de pragas com visita mensal ou trimestral (R$ 330 por visita no caso-base); limpeza e desinfecção de caixas d'água e "
                 "cisternas com certificado (R$ 400); dedetização, desratização e descupinização avulsas para residências e comércios pequenos (R$ 240); "
                 "sanitização de ambientes. Faixas do dossiê, não verificadas em Porto Velho: contrato mensal de R$ 300 a R$ 1.500 e caixa d'água de R$ 250 a R$ 800.",
        diferenciais="Gestão e venda ativa em um setor que não publica preço: agenda de renovações automática, certificado digital com QR code, relatório de pontos "
                     "críticos a cada visita, contrato redigido pelos advogados do grupo e preço calculado pelo tempo de rota. A vantagem é de organização, não "
                     "de técnica: nenhum sócio tem a formação exigida do responsável técnico, que será contratado.",
        expansao="Quinta equipe no ano 4 (já está no modelo). Depois: indústrias de alimentos e frigoríficos, que pedem monitoramento com armadilhas e relatórios; "
                 "atendimento a Candeias do Jamari e Ariquemes; venda no mesmo contrato com ar-condicionado e outros serviços prediais (ver BC01), que é onde o "
                 "dossiê vê mais sentido para esta linha. Outra entrada possível: comprar uma controladora pequena já licenciada e com carteira.",
    ),
    mercado=dict(
        porque_pvh="Clima quente e úmido, cidade de casas térreas (117.403 das 151.905 moradias) e saneamento precário mantêm a pressão de pragas alta o ano "
                   "inteiro. A capital concentra os estabelecimentos fiscalizados de alimentação, saúde e ensino. O setor público também compra: o TRE-RO "
                   "contratou dedetização e desratização por 60 meses (2025 a 2029), com 4 empresas na disputa, e a Prefeitura preparou em 2026 a contratação de "
                   "limpeza de caixas d'água. Nenhuma das quatro franquias nacionais buscadas apareceu na cidade.",
        demanda="O setor formal tem 25 empresas, 324 pessoas e R$ 8,61 milhões de salários por ano (IBGE, 2024). ESTIMATIVA do dossiê para o faturamento: R$ 23 a "
                "33 milhões por ano, tratada como teto, porque a classe deve incluir empresas de outro perfil. O caso assume, na maturidade, 288 serviços por mês e "
                "R$ 1,05 milhão por ano: 3% a 5% desse teto. São 144 visitas de contrato (cerca de 180 clientes, se a média for de 0,8 visita por mês: 4,5% dos 4.027 "
                "estabelecimentos com obrigação sanitária), 35 limpezas de caixa d'água e 109 serviços avulsos (1.300 por ano, menos de 1% dos domicílios). É o porte de uma empresa média do "
                "setor: meta exigente para quem entra agora.",
        clientes="Donos e gerentes de restaurantes, padarias, mercados, clínicas e escolas, e síndicos. Compram por indicação, preço e presença na data combinada. "
                 "Pagam por boleto ou Pix, à vista ou em até 30 dias. Empresas de alimentação pedem visita mensal ou trimestral; residências, uma aplicação a "
                 "cada 6 meses (frequência recomendada por fonte comercial). Órgãos públicos compram por menor preço e pagam em 30 a 60 dias.",
        concorrentes="Imunizadora Protege (contratada do TRE-RO em 2024) é o único nome que aparece na pesquisa. São 25 empresas formais na classe de controle de "
                     "pragas, mais autônomos em plataformas de serviços. Franquias (Astral, Insetan, D.D.Drin, Desinservice): nenhuma evidência de presença em "
                     "Porto Velho. Competir com contrato, agenda cumprida e documentação pronta para a fiscalização, e não com preço: o informal sempre cobra menos.",
        barreiras="Licença sanitária e licença ambiental; responsável técnico de nível superior habilitado (biólogo, agrônomo, engenheiro florestal ou químico, "
                  "farmacêutico, veterinário ou químico) registrado no conselho; imóvel de uso exclusivo, fora de prédio residencial; produtos registrados na "
                  "Anvisa; destinação das embalagens. A norma é a Resolução 622/2022 da Anvisa, citada de memória no dossiê: conferir o texto e as exigências da "
                  "vigilância de Porto Velho. Limpeza de reservatórios pede treinamento de espaço confinado e de altura. São barreiras baixas: a barreira real é "
                  "formar carteira.",
        riscos_comerciais="Nenhum preço local foi confirmado: os R$ 304 por serviço são hipótese, e 10% a menos no preço elimina o resultado da empresa madura. "
                          "Mercado já ocupado: a entrada é por venda ativa, não por demanda reprimida. O serviço residencial é sazonal e sensível a preço. "
                          "Cliente pequeno cancela quando a fiscalização afrouxa. Com 4 equipes a 60% de ocupação sobra pouco depois de pagar o sócio que toca a "
                          "empresa; com 3 equipes não sobra nada. No caso-base o retorno em 5 anos fica abaixo do custo do capital: o negócio isolado não é "
                          "atrativo para o grupo.",
    ),
    fontes=[
        ("IBGE, cadastro de empresas 2024: 25 empresas de controle de pragas em Porto Velho, com 324 pessoas e R$ 8,61 milhões de salários; contagem de "
         "restaurantes, mercados, clínicas, escolas, hotéis e condomínios",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("IBGE, Censo 2022: 151.905 domicílios ocupados em Porto Velho, dos quais 117.403 casas e 24.589 apartamentos",
         "https://apisidra.ibge.gov.br/values/t/6326/n6/1100205/v/all/p/last%201/c125/all?formato=json", "alta"),
        ("TRE-RO, Contrato 38/2024: dedetização e desratização com a Imunizadora Protege (valor não aparece na pesquisa)",
         "https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-contratos-celebrados-pelo-tribunal/arquivo-contratos-celebrados/tre-ro-ct-38-2024-imuzadora-protege-odt",
         "média"),
        ("TRE-RO, termo de referência 49/2024: dedetização dos prédios de Porto Velho por 60 meses, por dispensa, com 4 propostas",
         "https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-contratos-celebrados-pelo-tribunal/arquivo-contratos-celebrados/tre-ro-tr-49-2024-seap-pdf",
         "média"),
        ("Prefeitura de Porto Velho, estudo técnico preliminar de 2026 para limpeza e desinfecção de caixas d'água",
         "https://anexos.portovelho.ro.gov.br/compras/8155/28599/ESTUDO-T%C3%89CNICO-PRELIMINAR---ETP.pdf", "média"),
        ("GetNinjas, dedetizadores em Rondônia: aplicação a cada 6 meses em residências e a cada 3 meses em empresas (fonte comercial)",
         "https://www.getninjas.com.br/reformas-e-reparos/dedetizador/ro", "média"),
        ("Correio Braziliense (2026): dedetização de apartamento de um ou dois quartos custa de R$ 180 a R$ 300 em Brasília (referência de fora)",
         "https://www.correiobraziliense.com.br/aqui/?p=25211", "média"),
        ("FreelaSemCrise (2026): dedetizador autônomo em Porto Velho cobraria de R$ 26 a R$ 79 por hora (estimativa de site)",
         "https://www.freelasemcrise.com.br/quanto-cobra/dedetizador/porto-velho", "baixa"),
        ("GuiaMais, dedetizadoras e controle de pragas em Porto Velho: lista empresas, mas não publica preços",
         "https://www.guiamais.com.br/porto-velho-ro/profissionais-diversos/dedetizadoras-e-controle-de-pragas", "baixa"),
        ("Dossiê de pesquisa do estudo (seção 5): conta por equipe, faixas de preço, exigências da Anvisa e lacunas. Preços e regras são conhecimento do modelo, "
         "não verificado", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Imóvel comercial alugado de uso exclusivo (casa ou galpão pequeno, fora de prédio residencial), com depósito ventilado e trancado para os "
                  "produtos, vestiário com chuveiro, área de lavagem dos equipamentos e vaga para os utilitários: R$ 2.500 por mês. Sem loja: a venda é por "
                  "visita, telefone e internet.",
        equipamentos="Um utilitário leve seminovo por equipe (R$ 55 mil), pulverizadores costais e elétricos, atomizador, termonebulizador, polvilhadeira, "
                     "porta-iscas e equipamento de proteção. Para os reservatórios: bombas, lavadora de pressão, escadas, detector de gases, tripé e cintos "
                     "para espaço confinado.",
        sistemas="Ordens de serviço no celular, com fotos e assinatura do cliente; agenda automática de renovações e de revisitas dentro da garantia; "
                 "certificado digital com QR code; roteirização das visitas por bairro; painel de ocupação por equipe e de margem por contrato. Um assistente de "
                 "IA responde pedidos de orçamento por WhatsApp e agenda visitas. A decisão técnica (produto e dose) é do responsável técnico.",
        fornecedores="Distribuidores de produtos de uso profissional registrados na Anvisa, quase todos do Centro-Sul (ESTIMATIVA: frete de uma a duas semanas, "
                     "por isso um mês de estoque); empresa licenciada para recolher as embalagens vazias; laboratório para análise da água depois da limpeza "
                     "dos reservatórios, quando o cliente exigir.",
        papel_socios="Um sócio em tempo integral como gestor geral e vendedor: visita clientes, fecha contratos, monta as rotas e cuida das equipes. Um sócio "
                     "de finanças ou advogado em cerca de 4 horas por semana: contrato padrão, tabela de preços e indicadores. Os outros três não são "
                     "necessários. Sozinho, o negócio não ocupa nem remunera cinco sócios.",
        especialistas="Responsável técnico de nível superior (biólogo, químico, agrônomo, farmacêutico ou veterinário) contratado em meio período por R$ 2.500 por "
                      "mês: nenhum sócio tem essa formação. Aplicadores treinados, com um líder pago acima da média para reduzir rotatividade. Técnico de "
                      "segurança do trabalho por hora, para os treinamentos de espaço confinado e de altura.",
        complexidade="Baixa a média. A técnica é conhecida e o capital é pequeno. O difícil é comercial: encher quatro rotas em um mercado com 25 empresas formais. "
                     "Há risco toxicológico (produto errado em cozinha ou creche) e de acidente em reservatório, que pedem procedimento escrito, treinamento e "
                     "seguro.",
    ),
    pessoal=[
        ("Aplicador líder (equipe 1)", 1, 2600, 3, "Dossiê: aplicador a R$ 2.200. ESTIMATIVA: o líder recebe mais para treinar os demais"),
        ("Auxiliar de aplicação (equipe 1)", 1, 1741, 3, "Dossiê 09: auxiliar de serviços gerais, CAGED RO, jan/2026"),
        ("Aplicador e auxiliar (equipe 2)", 2, 1970, 8, "Média de R$ 2.200 e R$ 1.741. Entra quando a equipe 1 passa de 75% de ocupação"),
        ("Aplicador e auxiliar (equipe 3)", 2, 1970, 15, ""),
        ("Aplicador e auxiliar (equipe 4)", 2, 1970, 22, ""),
        ("Aplicador e auxiliar (equipe 5)", 2, 1970, 37, "Crescimento do ano 4"),
        ("Auxiliar administrativo e de agendamento", 1, 2000, 3, "Dossiê: R$ 2.720 por mês com encargos"),
    ],
    socios=[
        ("Gestor geral e comercial (meio período na fase de licenças)", 1, 8000, 0.5, 1, "Referência do estudo para gestor geral"),
        ("Gestor geral e comercial (outra metade do tempo, desde o mês 3)", 1, 8000, 0.5, 3, "É o mesmo sócio: tempo integral a partir da contratação da equipe 1"),
        ("Financeiro, contratos e precificação (apoio)", 1, 6500, 0.1, 1, "Cerca de 4 horas por semana"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Veículos", "Utilitário leve seminovo da equipe 1", "={veiculo}", 0, 5, 0.40, "ESTIMATIVA: o dossiê usa R$ 50 mil por veículo usado e R$ 90 mil por novo"),
        ("Veículos", "Utilitário da equipe 2", "={veiculo}", 8, 5, 0.45, ""),
        ("Veículos", "Utilitário da equipe 3", "={veiculo}", 15, 5, 0.50, ""),
        ("Veículos", "Utilitário da equipe 4", "={veiculo}", 22, 5, 0.50, ""),
        ("Veículos", "Utilitário da equipe 5", "={veiculo}", 37, 5, 0.65, ""),
        ("Equipamentos e máquinas", "Pulverizadores, atomizador, termonebulizador e proteção individual (equipe 1)", 10000, 0, 5, 0.20,
         "Dossiê: R$ 30 mil de equipamentos para 3 equipes"),
        ("Equipamentos e máquinas", "Kit de limpeza de reservatórios (bombas, lavadora, escadas, detector de gases, tripé e cintos)", 15000, 0, 5, 0.20, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Equipamentos das equipes 2 a 4", 30000, 15, 5, 0.25, "Compra escalonada; lançado no mês médio"),
        ("Equipamentos e máquinas", "Equipamentos da equipe 5", 10000, 37, 5, 0.40, ""),
        ("Instalações e obras", "Adequação do imóvel exclusivo (depósito de produtos, vestiário com chuveiro, área de lavagem)", 18000, 0, 10, 0.0,
         "Dossiê: licenças e adequação do imóvel somam R$ 30 mil"),
        ("Tecnologia e sistemas", "Computadores, sistema de ordens de serviço, certificado com QR code e site", 12000, 0, 4, 0.0, "ESTIMATIVA: sistema de mercado configurado"),
        ("Estoque inicial", "Inseticidas, raticidas, iscas, cupinicidas e cloro", 8000, 0, 0, 0.8, "ESTIMATIVA: cerca de um mês de consumo na maturidade"),
        ("Licenças e pré-operacional", "Abertura, licença sanitária e ambiental, registro do responsável técnico e treinamentos de segurança", 14000, 0, 0, 0.0,
         "Dossiê (parte dos R$ 30 mil)"),
        ("Marketing de lançamento", "Identidade visual, adesivos dos veículos, site, anúncios e material de visita", 12000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=435000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=300000, texto="Uma equipe, um utilitário seminovo e o sócio no comercial, só com contratos de empresas e condomínios, por 9 a 12 meses. O valor "
                               "inclui R$ 144 mil de investimento e o prejuízo do período. Testa o preço de R$ 330 por visita, o número de contratos fechados por "
                               "mês e a taxa de renovação antes de comprar o segundo veículo."),
    drivers=[
        ("equipes", "Equipes de campo na maturidade", "equipes", 4,
         "Uma equipe = 1 aplicador + 1 auxiliar + 1 utilitário. O dossiê calculou 3 equipes; aqui 4, para diluir os custos fixos e o pró-labore", "idx", True),
        ("cap_equipe", "Capacidade de uma equipe (serviços por mês)", "serviços", 120, "Dossiê: 5 a 6 serviços por dia × 22 dias (estimativa a validar)", "int"),
        ("ocupacao", "Ocupação das equipes na maturidade", "%", 0.60,
         "Dossiê: 60% é o cenário realista e 80% o bom. Cobre chuva, deslocamento, revisitas de garantia e agenda vazia", "pct", True),
        ("part_contrato", "Parcela dos serviços que são visitas de contrato", "%", 0.50, "ESTIMATIVA: foco em empresas com visita mensal ou trimestral", "pct"),
        ("part_caixa", "Parcela dos serviços que são limpezas de caixa d'água", "%", 0.12, "ESTIMATIVA: venda para os mesmos clientes, a cada 6 meses", "pct"),
        ("ticket_contrato", "Preço médio por visita de contrato", "R$", 330.0,
         "ESTIMATIVA: perto do piso da faixa do dossiê (R$ 300 a R$ 1.500 por mês para restaurante ou supermercado), que não foi verificada em Porto Velho. VALIDAR",
         "brl2", True),
        ("ticket_caixa", "Preço médio por limpeza de caixa d'água", "R$", 400.0, "ESTIMATIVA: faixa do dossiê de R$ 250 a R$ 800 (não verificada)", "brl2"),
        ("ticket_avulso", "Preço médio do serviço avulso (residência e comércio pequeno)", "R$", 240.0,
         "ESTIMATIVA: residência de R$ 180 a R$ 350 (dossiê); em Brasília, R$ 180 a R$ 300 por apartamento", "brl2"),
        ("prod_serv", "Produtos e descartáveis por serviço", "R$", 30.0, "Dossiê: 10% da receita, com serviço médio de R$ 300", "brl2"),
        ("comb_serv", "Combustível e manutenção do utilitário por serviço", "R$", 25.0,
         "ESTIMATIVA: R$ 1.800 por veículo por mês (mesma conta do BC01) ÷ 72 serviços. O dossiê usa R$ 2.800 por veículo, com a depreciação", "brl2"),
        ("veiculo", "Preço de um utilitário leve seminovo", "R$", 55000, "ESTIMATIVA: dossiê usa R$ 50 mil (usado) e R$ 90 mil (novo)", "brl"),
        ("servicos", "Serviços por mês na maturidade (derivado)", "serviços", "={equipes}*{cap_equipe}*{ocupacao}", "72 serviços por equipe", "int"),
    ],
    receitas=[
        ("Visitas de contratos recorrentes (alimentação, saúde, ensino e condomínios)", "visitas/mês", "={servicos}*{part_contrato}", "={ticket_contrato}"),
        ("Limpeza e desinfecção de caixas d'água", "serviços/mês", "={servicos}*{part_caixa}", "={ticket_caixa}"),
        ("Serviços avulsos (residências e comércio pequeno)", "serviços/mês", "={servicos}*(1-{part_contrato}-{part_caixa})", "={ticket_avulso}"),
    ],
    cvar=[
        ("Produtos (inseticidas, raticidas e iscas) e descartáveis das visitas de contrato", "vol1", "={prod_serv}", 1, "Dossiê: 10% da receita (R$ 30 por serviço)"),
        ("Produtos (cloro) e descartáveis das limpezas de caixa d'água", "vol2", "={prod_serv}", 1, "Mesmo valor por serviço (simplificação)"),
        ("Produtos e descartáveis dos serviços avulsos", "vol3", "={prod_serv}", 1, ""),
        ("Combustível e manutenção dos utilitários nas visitas de contrato", "vol1", "={comb_serv}", 0, "R$ 1.800 por veículo por mês ÷ 72 serviços"),
        ("Combustível e manutenção dos utilitários nas limpezas de caixa d'água", "vol2", "={comb_serv}", 0, ""),
        ("Combustível e manutenção dos utilitários nos serviços avulsos", "vol3", "={comb_serv}", 0, ""),
        ("Comissão por indicação e por contrato fechado", "rec1", 0.04, 0, "ESTIMATIVA"),
        ("Taxas de cartão e inadimplência", "rec", 0.015, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel do imóvel de uso exclusivo", 2500, 1, "Dossiê"),
        ("Responsável técnico de nível superior (meio período)", 2500, 2, "Dossiê: R$ 1.500 a R$ 3.000 por mês (não verificado)"),
        ("Marketing digital e prospecção", 4000, 3, "Dossiê"),
        ("Contabilidade, sistema de ordens de serviço e telefonia", 1800, 1, "ESTIMATIVA (o dossiê soma R$ 3.000 de outros custos)"),
        ("Seguros (frota e responsabilidade civil)", 1000, 3, "ESTIMATIVA: cerca de 4% do valor dos veículos ao ano, mais responsabilidade civil"),
        ("Equipamentos de proteção, exames, treinamentos, taxas de licença e destinação de embalagens", 900, 3, "ESTIMATIVA"),
        ("Energia, água e internet", 500, 1, ""),
    ],
    tributos=dict(regime=1, anexo=3, aliq_excesso=0.17,
                  nota="Controle de pragas: Simples Nacional, Anexo III (ESTIMATIVA de enquadramento: confirmar com o contador; a limpeza de reservatórios pode ser "
                       "tratada como limpeza e conservação, do Anexo IV, com encargos de 61% sobre a folha). Com R$ 1,05 milhão em 12 meses a alíquota efetiva "
                       "fica perto de 12,6%."),
    ncg=dict(pmr=20, pme=30, pmp=20,
             nota="Contratos pagam por boleto em até 30 dias e avulsos pagam na hora: média de 20 dias. Um mês de estoque de produtos, que vêm do Centro-Sul."),
    maturacao=dict(inicio=4, meses=20, nivel_inicial=0.15, crescimento=(1.0, 1.12, 1.25),
                   nota="Meses 1 a 3: imóvel, licença sanitária e ambiental, responsável técnico e treinamento (ESTIMATIVA de prazo: confirmar com a vigilância "
                        "sanitária de Porto Velho). Vendas a partir do mês 4, com 15% do volume maduro, entre avulsos e os primeiros contratos; 20 meses até "
                        "encher 4 equipes (mês 24). A quinta equipe entra no mês 37 e enche ao longo do ano 4."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.75, preco=0.90, cvar=1.08, fixo=1.06, capex=1.10, atraso=3, dur=1.4),
        O=dict(vol=1.20, preco=1.05, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.85),
        justificativa="Demanda provável, mas não testada, e nenhum preço local confirmado. O pessimista equivale a 45% de ocupação (três equipes cheias em vez de "
                      "quatro) e a R$ 274 por serviço, perto do piso das faixas do dossiê; as licenças atrasam 3 meses e a carteira demora 40% a mais para "
                      "encher. O otimista usa 72% de ocupação (o dossiê trata 80% como o cenário bom) e preço 5% maior.",
    ),
    implantacao=dict(
        etapas="Mês 0: abrir a empresa, alugar e adequar o imóvel exclusivo, contratar o responsável técnico, comprar o primeiro utilitário e os equipamentos. "
               "Meses 1 a 3: obter a licença sanitária e a ambiental, treinar a primeira equipe (aplicação segura, espaço confinado e altura) e pré-vender "
               "contratos. Mês 4: primeiros serviços. Novas equipes nos meses 8, 15 e 22, sempre depois que as anteriores passarem de 75% de ocupação. "
               "Quinta equipe no ano 4.",
        prazo="Cerca de 90 a 120 dias entre a decisão e a primeira nota fiscal. O prazo das licenças sanitária e ambiental em Porto Velho não foi levantado na "
              "pesquisa (ESTIMATIVA: 2 a 3 meses). Confirmar com a vigilância sanitária antes de assinar o aluguel.",
        primeiros_clientes="Lista de 400 restaurantes, padarias, mercados, clínicas, escolas e condomínios, visitados pelo sócio com inspeção gratuita e relatório "
                           "de pontos críticos. Contrato de 12 meses com a primeira visita pela metade do preço. Indicações de contadores, administradoras de "
                           "condomínio e consultores de vigilância sanitária. Anúncios de busca para captar serviços avulsos desde o primeiro mês, que ocupam a "
                           "equipe enquanto a carteira se forma. Dispensas de órgãos públicos para formar atestados.",
        parcerias="Administradoras de condomínios, contadores e consultorias de alimentos; empresas de manutenção predial e de ar-condicionado, para vender no "
                  "mesmo contrato (ver BC01); distribuidor de produtos com apoio técnico; empresa licenciada de recolhimento de embalagens. Alternativa a "
                  "estudar: comprar uma controladora pequena já licenciada e com carteira, em vez de começar do zero.",
        mvp="Uma equipe, um utilitário e o sócio vendendo, por 9 a 12 meses: cerca de R$ 300 mil, contando o prejuízo do período. Se em 9 meses a carteira não "
            "passar de 40 contratos ativos ou o preço médio por visita ficar abaixo de R$ 280, parar antes de comprar o segundo veículo.",
    ),
    riscos=[
        ("Preço local abaixo do assumido (nenhum preço de Porto Velho foi confirmado na pesquisa)",
         "Pedir de 3 a 5 orçamentos por serviço como cliente oculto antes de abrir; vender contrato com agenda e certificado, não aplicação avulsa"),
        ("Carteira demora a encher: mercado ocupado por 25 empresas formais e por autônomos",
         "Sócio dedicado à venda ativa; começar com uma equipe e só contratar a seguinte acima de 75% de ocupação; estudar a compra de uma controladora pequena"),
        ("Intoxicação de cliente ou de funcionário, ou contaminação de alimentos",
         "Procedimentos escritos pelo responsável técnico, produtos registrados, treinamento, equipamento de proteção e seguro de responsabilidade civil"),
        ("Acidente em caixa d'água (espaço confinado e altura)",
         "Treinamentos obrigatórios, detector de gases, tripé e cinto; nunca entrar sozinho; recusar reservatório sem acesso seguro"),
        ("Licença sanitária ou ambiental demora ou exige obra maior no imóvel",
         "Consultar a vigilância sanitária antes de alugar; escolher imóvel que já tenha abrigado atividade parecida"),
        ("Saída do responsável técnico ou de aplicadores treinados",
         "Contrato com o responsável técnico e um substituto mapeado; salário acima da média e bônus por carteira mantida"),
        ("Cliente pequeno cancela quando a fiscalização afrouxa; o residencial é sazonal",
         "Priorizar alimentação, saúde e ensino, que são fiscalizados; contrato anual com renovação automática; caixa d'água no mesmo pacote"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=2, tecnologia=2,
                          nota="Licença sanitária e ambiental, responsável técnico e imóvel exclusivo; frota pequena e pouco estoque; técnica conhecida."),
        risco=dict(mercado=3, preco=3, regulatorio=2, execucao=2, concentracao=1,
                   nota="Demanda recorrente e pulverizada, mas mercado já ocupado, preço local não confirmado e ocupação das equipes incerta."),
        escalabilidade=dict(replicabilidade=4, mercado=2, independencia=3,
                            nota="Cada equipe nova custa cerca de R$ 65 mil, mas o mercado local é pequeno (teto de R$ 23 a 33 milhões) e outra cidade pede "
                                 "nova licença e novo imóvel."),
        aderencia=dict(engenharia=2, juridico=3, financas=3, dados_ia=3, gestao=4,
                       nota="Gestão, venda ativa e contratos ajudam; nenhum sócio tem a formação do responsável técnico e a engenharia do grupo pesa pouco."),
    ),
)
