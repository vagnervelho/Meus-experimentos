# -*- coding: utf-8 -*-
"""BC18 — Granja de ovos: postura comercial na escala eficiente (20 mil aves, com FNO). Dossiê: pesquisa/03_producao_agroindustria.md, seção 3."""

CASO = dict(
    cod="BC18", aba="BC18_Granja_Ovos",
    nome="Granja de ovos: postura comercial na escala eficiente (20 mil aves em 4 lotes, com financiamento do FNO)",
    segmento="Produção agropecuária",
    resumo="Granja de 20 mil poedeiras perto de Porto Velho, com fábrica de ração e sala de ovos. A R$ 6,00 a dúzia não paga o custo de capital nem as parcelas do financiamento.",
    indicadores=dict(
        leitura="No cenário base o negócio NÃO paga o custo de capital: retorno real (TIR) negativo de 14,6% ao ano, contra taxa mínima de 19,7%, e valor presente "
                "líquido negativo em R$ 2,7 milhões. A margem operacional no ano 3 é de 7,0% (R$ 16 mil por mês) para R$ 3,3 milhões investidos. A operação não "
                "paga as parcelas do financiamento: dos R$ 960 mil de giro, R$ 810 mil são reserva para os anos 3 a 5, e o capital próprio vai a R$ 2,46 milhões. "
                "O ano 2 parece melhor porque ainda não há troca de lotes. O preço decide: o resultado operacional zera em R$ 5,55 a dúzia, as parcelas se pagam "
                "a partir de R$ 6,50 e o valor presente só zera perto de R$ 8,75, acima da média de R$ 7,76 do IBGE (com ela a TIR seria de 7,5%). Pessimista e "
                "otimista também ficam negativos. Leitura: não investir com estas premissas.",
    ),
    descricao=dict(
        modelo="A granja compra frangas de 17 semanas, produz ovos brancos em gaiolas, classifica e embala na própria sala de ovos e vende em caixas de 30 dúzias a "
               "mercados, padarias, restaurantes e redes de Porto Velho. São 20 mil aves em quatro galpões de 5 mil, com um lote novo a cada 4,4 meses, para a "
               "produção não oscilar. Com a granja cheia saem cerca de 37 mil dúzias por mês (1.240 caixas). Ganha a diferença entre o preço da dúzia (R$ 6,00 no "
               "caso-base) e o custo, perto de R$ 5,70 com ração, reposição das aves, folha, entrega e tributos. Sobram R$ 0,30 por dúzia para pagar R$ 3,3 milhões de investimento.",
        problema="Porto Velho produz só 39% dos ovos que consome (estimativa do dossiê com dados do IBGE). O resto vem de Vilhena, de Cacoal e de outros estados, a "
                 "500 km ou mais, com frete e ovo mais velho na prateleira. O varejo tem motivo para comprar ovo de Rondônia: o Decreto estadual 25.975 dá crédito de "
                 "12% de ICMS (imposto estadual sobre mercadorias) a quem revende ovo produzido no estado.",
        publico="Supermercados e atacarejos (Irmãos Gonçalves, Atacadão, Assaí, Nova Era), padarias, restaurantes e cozinhas industriais de Porto Velho, cidade de "
                "520 mil habitantes. As 1.240 caixas por mês pedem os dois canais: mercados de bairro, padarias e cozinhas, que compram de 5 a 50 caixas por semana "
                "e pagam melhor, e ao menos uma rede regional para dar volume.",
        produtos="Ovos brancos de granja classificados por tamanho, em caixas de 30 dúzias e em bandejas com marca própria, a R$ 6,00 a dúzia em média (R$ 180 a caixa), "
                 "já entregues. Subprodutos: galinhas de descarte ao fim de cada lote e esterco para hortas e lavouras (cerca de 3% da receita).",
        diferenciais="Finanças e precificação pesam neste negócio: o resultado depende de comprar milho na safra, travar o preço do farelo e acompanhar o custo por dúzia "
                     "toda semana. Os advogados cuidam da compra do terreno, das licenças, do contrato de crédito e do enquadramento no incentivo de ICMS. Nenhum sócio "
                     "é avicultor: sem um encarregado experiente e um veterinário, o grupo não tem vantagem técnica.",
        expansao="A granja média de Rondônia tem 71 mil aves. O custo fixo de R$ 1,50 por dúzia só cai com mais galpões de 5 mil aves (R$ 107 por ave, com o lote) "
                 "na mesma sala de ovos, na mesma fábrica de ração e com o mesmo caminhão. Outros caminhos: registro estadual para vender em outras cidades e ovos "
                 "caipiras, de preço maior. Com R$ 6,00 a dúzia não sobra caixa para expandir: qualquer ampliação depende de preço bem acima desse e de capital novo.",
    ),
    mercado=dict(
        porque_pvh="É o único caso do dossiê com falta local medida por dado oficial: a capital produziu 4,26 milhões de dúzias em 2025, 99 ovos por habitante, contra "
                   "238 em Rondônia e 323 no Brasil. O milho custa R$ 54 a saca em Porto Velho (outubro de 2026), dos mais baratos do país. O estado dá incentivo de "
                   "ICMS e prazo de validade maior ao ovo local.",
        demanda="ESTIMATIVA do dossiê: 520.379 habitantes × 250 ovos = 10,84 milhões de dúzias por ano; a produção local cobre 4,26 milhões (39%). Faltam 6,6 milhões de "
                "dúzias, o equivalente a 255 mil poedeiras. A granja de 20 mil aves vende 447 mil dúzias por ano, 6,8% dessa falta. Atenção: a oferta estadual cresceu "
                "24% em um ano e a produção da capital multiplicou por 8 desde 2016. A falta está diminuindo.",
        clientes="Compradores de redes e donos de padarias e restaurantes. Querem entrega duas ou três vezes por semana, ovo fresco, classificação correta e nota "
                 "fiscal. Redes pagam em 21 a 30 dias e negociam preço toda semana pela cotação nacional; padarias e mercados de bairro pagam em 7 a 14 dias.",
        concorrentes="Granja Aviron, em Porto Velho (porte desconhecido). Granjas de Vilhena e de Cacoal, que respondiam por 20,9% e 15,5% da produção estadual em 2023 "
                     "(nomes não identificados na pesquisa). Ovos de outros estados trazidos por atacadistas. A pesquisa não descobriu quem produz os 4,26 milhões de "
                     "dúzias da capital: é a primeira pergunta do trabalho de campo. Competir com ovo mais fresco, entrega frequente e o crédito de ICMS do ovo local.",
        barreiras="Registro da granja na Idaron (agência de defesa agropecuária de Rondônia), com tela, cerca e distâncias mínimas; registro da sala de ovos no serviço "
                  "de inspeção municipal (venda só em Porto Velho) ou estadual; licença ambiental e outorga do poço; veterinário responsável técnico. Capital: "
                  "R$ 4,56 milhões no total, com R$ 2,09 milhões do FNO (Fundo Constitucional de Financiamento do Norte) e R$ 2,46 milhões próprios. Falta "
                  "R$ 1,46 milhão além do R$ 1 milhão dos sócios, que teria de vir de sócios investidores ou de aporte extra dos cinco. O banco pede garantia "
                  "real: por isso o caso compra o terreno em vez de arrendar.",
        riscos_comerciais="O preço do ovo segue o ciclo nacional, que é violento: em 2026 a caixa foi de R$ 89 a R$ 175 conforme a praça e o mês. A pesquisa não achou o "
                          "preço de atacado em Porto Velho: os R$ 6,00 são hipótese. O resultado operacional zera perto de R$ 5,55 a dúzia (R$ 167 a caixa) e as "
                          "parcelas do financiamento só se pagam com a operação a partir de R$ 6,50. Granjas maiores do estado têm custo menor e podem baixar preço.",
    ),
    fontes=[
        ("IBGE, Pesquisa da Pecuária Municipal 2025 e pesquisa trimestral de ovos: Porto Velho produziu 4.260 mil dúzias (99 ovos por habitante); valor médio de "
         "R$ 7,76 a dúzia; Rondônia tinha 1.064.667 poedeiras em 15 granjas no 2º trimestre de 2026", "https://sidra.ibge.gov.br", "alta"),
        ("Governo de Rondônia e ABPA: consumo de 230 ovos por habitante no estado em 2019", "https://www.noticiasagricolas.com.br/noticia/271895", "média"),
        ("Decreto estadual 25.975: produtor de Rondônia não recolhe o ICMS destacado e o comprador fica com crédito de 12%; validade maior para o ovo local",
         "https://www.noticiasagricolas.com.br/noticia/285345", "média"),
        ("Cotações de 2026 da caixa de 30 dúzias: R$ 165 a R$ 175 em Ceasas em julho", "https://www.noticiasagricolas.com.br/cotacoes/ovos/ovos-extras-ceasas", "média"),
        ("Cotação de R$ 134,40 a caixa em 04/08/2026", "https://www.boca.com.br/cotacoes/ovos", "média"),
        ("Caixa a R$ 89 em janeiro de 2026 em Santa Maria de Jetibá (ES), depois de o preço quase dobrar no início do ano",
         "https://www.cnnbrasil.com.br/agro/precos-dos-ovos-quase-dobram-no-inicio-de-2026-mas-seguem-abaixo-de-2025/", "média"),
        ("Vilhena com 20,9% e Cacoal com 15,5% da produção estadual de ovos em 2023", "https://rondonianoar.com.br/?p=50783", "média"),
        ("Portaria 1.179/2024 do Ministério da Agricultura: regras para o beneficiamento de ovos",
         "https://wikisda.agricultura.gov.br/dipoa_baselegal/port_1179-2024_beneficiamento_de_ovos.pdf", "alta"),
        ("Embrapa: guia de legalização da atividade de produção de ovos",
         "https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1163737/1/Legalizacao-da-atividade-ovicola.pdf", "alta"),
        ("Rondônia declarou emergência zoossanitária preventiva contra a influenza aviária",
         "https://www.noticiasagricolas.com.br/noticias/granjeiros/360548-governo-de-rondonia-declara-emergencia-zoossanitaria-para-prevencao-da-influenza-aviaria.amp.html", "média"),
        ("Aviário de corte custa R$ 647 por m² em 2025 (única referência de custo de galpão com fonte)",
         "https://www.noticiasagricolas.com.br/noticias/granjeiros/421480-avicultura-de-corte-amplia-producao-mas-escala-nao-melhora-rentabilidade-do-produtor.amp.html", "média"),
        ("Granja Aviron em lista telefônica de Porto Velho (porte desconhecido)", "https://www.telelistas.net/ro/porto+velho/granjas", "baixa"),
        ("Globoaves atua em Rondônia com pintos e frango de corte, não com ovos de mesa", "https://www.noticiasagricolas.com.br/noticia/266373", "média"),
        ("Parâmetros do estudo (pesquisa/09): milho a R$ 54 a saca em Porto Velho em 05/10/2026 e R$ 75 na média de 2025; crédito rural de 8% a 9% ao ano", "", "média"),
        ("Dossiê de pesquisa do estudo (03, seção 3): conta do módulo de 20 mil aves, coeficientes técnicos não verificados e lacunas", "", "média"),
    ],
    operacao=dict(
        estrutura="Terreno próprio de 8 a 10 hectares a até 40 km de Porto Velho, com energia trifásica e acesso o ano todo (R$ 150 mil no dossiê). É exceção à regra "
                  "do estudo de arrendar: o banco pede garantia real e as obras somam R$ 0,9 milhão. Quatro galpões de postura de 5 mil aves, sala de ovos, fábrica "
                  "de ração, poço e casa do encarregado.",
        equipamentos="Gaiolas com comedouros e bebedouros, ventiladores e nebulizadores contra o calor, gerador com partida automática, classificadora e ovoscópio "
                     "(aparelho de luz que revela ovo trincado), triturador e misturador de ração com silos, e um caminhão leve usado com baú para as entregas.",
        sistemas="Controle diário de postura, consumo de ração, mortalidade e peso dos ovos por lote, com alerta quando um indicador sai da curva esperada para a idade. "
                 "Custo por dúzia recalculado toda semana pelo preço do milho e do farelo. Sensores de temperatura nos galpões ligados ao celular do encarregado. "
                 "Pedidos e rotas de entrega por aplicativo.",
        fornecedores="Frangas de 17 semanas de recriadores de Rondônia ou do Centro-Sul (a confirmar); milho de produtores e armazéns de Porto Velho; farelo de soja de "
                     "fora do norte do estado; núcleo e calcário de distribuidores; bandejas, gaiolas e classificadora de fabricantes nacionais, com frete.",
        papel_socios="Um sócio em meio período como gestor geral e comercial: compradores, compra de grãos, banco e licenças. Um sócio algumas horas por semana no "
                     "financeiro e na precificação. Os advogados fazem a compra do terreno, as licenças e o contrato de crédito. Os engenheiros acompanham a obra dos "
                     "galpões, a ventilação e o poço.",
        especialistas="Encarregado de granja com experiência em postura comercial (o cargo mais importante), veterinário responsável técnico com visitas semanais, "
                      "projetista de crédito rural e consultor de nutrição para as fórmulas de ração.",
        complexidade="Alta. É biologia todos os dias do ano: uma falha de ventilação ou de água em tarde quente mata aves em horas, e um foco de doença zera o plantel. "
                     "Obra, licenças e crédito levam 7 meses antes do primeiro ovo, e a granja só fica cheia no mês 22.",
    ),
    pessoal=[
        ("Encarregado da granja (mora na propriedade)", 1, 3500, 6, "ESTIMATIVA: acima do trabalhador rural (R$ 2.000) para atrair quem já tocou postura"),
        ("Tratador do lote 1 (manejo, coleta e fábrica de ração)", 1, 2000, 7, "CAGED RO: trabalhador rural R$ 2.000"),
        ("Tratador do lote 2", 1, 2000, 11, "Entra com o segundo lote"),
        ("Tratador dos lotes 3 e 4", 1, 2000, 16, "Entra com o terceiro lote"),
        ("Auxiliar da sala de ovos (classificação e embalagem)", 1, 1800, 8, "CAGED RO: auxiliar de serviços gerais R$ 1.741"),
        ("Segundo auxiliar da sala de ovos", 1, 1800, 14, "Quando a produção passa de metade"),
        ("Motorista entregador", 1, 2780, 8, "CAGED RO: motorista de caminhão R$ 2.780"),
        ("Auxiliar administrativo (pedidos, notas fiscais e cobrança)", 1, 2000, 12, "ESTIMATIVA"),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 0.5, 1, "Meio período: compradores, compra de milho e farelo, banco, licenças e obra"),
        ("Financeiro e precificação", 1, 6500, 0.15, 1, "Custo por dúzia, fluxo de caixa e prestação de contas do financiamento"),
    ],
    encargos=0.45, beneficio=500, encargo_prolabore=0.20,
    investimento=[
        ("Instalações e obras", "Terreno rural de 8 a 10 hectares com energia trifásica (compra)", 150000, 0, 0, 1.0,
         "Dossiê: R$ 150 mil (não verificado). Terra não deprecia. O banco não financia a terra: por isso o percentual financiado da aba é 0,67 e não 0,70"),
        ("Instalações e obras", "Quatro galpões de postura de 5 mil aves (estrutura, piso, cobertura, telas e cortinas)", "={aves}*{capex_ave}*0.45", 0, 15, 0.25,
         "ESTIMATIVA: 45% dos R$ 75 por ave. Em terra própria: revenda de 25% (ESTIMATIVA)"),
        ("Equipamentos e máquinas", "Gaiolas, comedouros, bebedouros, ventiladores e nebulizadores", "={aves}*{capex_ave}*0.55", 0, 10, 0.30,
         "ESTIMATIVA: 55% dos R$ 75 por ave, com frete do Centro-Sul"),
        ("Instalações e obras", "Sala de ovos no padrão do serviço de inspeção", 110000, 0, 15, 0.25, "Dossiê: sala e classificadora somam R$ 250 mil"),
        ("Equipamentos e máquinas", "Classificadora, ovoscópio e mesas de embalagem", 140000, 0, 10, 0.30, "Dossiê: sala e classificadora somam R$ 250 mil"),
        ("Equipamentos e máquinas", "Fábrica de ração (triturador, misturador, silos e balança)", 200000, 0, 10, 0.30, "Dossiê: R$ 200 mil"),
        ("Instalações e obras", "Poço, caixa d'água, cerca, tela e arco de desinfecção", 120000, 0, 15, 0.25, "Dossiê: R$ 120 mil"),
        ("Equipamentos e máquinas", "Gerador de energia com partida automática", 50000, 0, 10, 0.30, "ESTIMATIVA. Sem ventilação as aves morrem em horas"),
        ("Veículos", "Caminhão leve usado com baú para entregas", 200000, 0, 5, 0.40, "Dossiê: R$ 200 mil"),
        ("Equipamentos e máquinas", "Plantel inicial: 4 lotes de 5 mil frangas de 17 semanas", "={aves}*{franga}", 0, 0, 0.30,
         "Dossiê: R$ 640 mil. O crédito rural financia a compra de animais e libera por lote (meses 7, 11, 16 e 20); o modelo lança tudo no início, o que é "
         "conservador. Não deprecia: a troca dos lotes entra como custo a partir do mês 24"),
        ("Tecnologia e sistemas", "Controle zootécnico, sensores de temperatura e sistema de gestão", 15000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Projetos, licença ambiental, outorga do poço, registros sanitários e projeto de crédito", 75000, 0, 0, 0.0,
         "ESTIMATIVA: projeto de crédito perto de 1,25% do valor financiado (R$ 26 mil) mais projetos de engenharia e taxas"),
        ("Licenças e pré-operacional", "Ração do primeiro lote antes da postura (5 semanas)", "={aves}/4*0.09*35*{racao_kg}", 0, 0, 0.0,
         "As frangas comem desde a chegada; o modelo só lança ração por dúzia vendida"),
        ("Estoque inicial", "Milho, farelo, núcleo e embalagens para a partida", 30000, 0, 0, 0.8, "ESTIMATIVA: cerca de 25 dias do primeiro lote"),
        ("Marketing de lançamento", "Marca, embalagem e visitas a compradores", 15000, 0, 0, 0.0, ""),
    ],
    giro=960000, contingencia_pct=0.10, fin_pct=0.67,
    mvp=dict(valor=60000, texto="Não existe versão pequena que teste a produção: abaixo de 20 mil aves o custo fixo por dúzia não fecha. O teste barato é comercial: três "
                                "meses comprando ovos de uma granja de Rondônia e revendendo com marca própria a padarias e mercados de bairro, para medir preço, prazo "
                                "e fidelidade antes de construir. ESTIMATIVA de R$ 60 mil entre estoque, embalagem e entregas."),
    drivers=[
        ("aves", "Aves alojadas com os quatro galpões cheios", "aves", 20000,
         "Dossiê: módulo de 20 mil aves, a escala eficiente. Quatro lotes de 5 mil, um a cada 4,4 meses", "int", True),
        ("postura", "Postura média das aves vivas em produção", "ovos/ave/dia", 0.85,
         "Dossiê: 0,85 (não verificado), lido aqui como média do ciclo: pico perto de 0,93 entre as semanas 26 e 35 de idade e queda até 0,75 no descarte", "num2", True),
        ("mort", "Mortalidade acumulada por lote", "%", 0.08, "ESTIMATIVA: 8% do alojamento ao descarte, com folga para o calor de Porto Velho", "pct"),
        ("ciclo", "Meses entre a chegada de um lote e a do seguinte no mesmo galpão", "meses", 17.5,
         "Dossiê: 1,4 ano alojado (16,8 meses). ESTIMATIVA: mais 3 semanas de limpeza e galpão vazio", "num2"),
        ("meses_post", "Meses em postura dentro do ciclo", "meses", 16.1,
         "ESTIMATIVA: a franga chega com 17 semanas, começa a pôr perto da 20ª e é descartada com 90 semanas", "num2"),
        ("quebra", "Ovos trincados, sujos e quebrados (não vendidos)", "%", 0.02, "ESTIMATIVA", "pct"),
        ("ovo_ave", "Ovos vendidos por ave alojada por dia (derivado)", "ovos/dia", "={postura}*(1-{mort}/2)*{meses_post}/{ciclo}*(1-{quebra})",
         "Postura × aves vivas em média × parte do ciclo em postura × ovos vendáveis. O dossiê aplicava 0,85 direto sobre as 20 mil aves", "num2", True),
        ("preco_dz", "Preço médio de venda por dúzia, entregue em Porto Velho", "R$/dúzia", 6.00,
         "Dossiê: R$ 180 a caixa, entre o atacado nacional de 2026 (R$ 134 a R$ 175) e a média do IBGE em Porto Velho (R$ 7,76). VALIDAR com compradores", "brl2", True),
        ("milho", "Milho posto em Porto Velho", "R$/saca", 60.0, "R$ 54 em out/2026 e R$ 75 na média de 2025. ESTIMATIVA: R$ 60 para um horizonte de 5 anos", "brl2", True),
        ("farelo", "Farelo de soja posto na granja", "R$/kg", 2.20, "Dossiê (não verificado; vem de fora do norte do estado)", "brl2"),
        ("racao_kg", "Custo da ração feita na granja (derivado)", "R$/kg", "=0.62*{milho}/60+0.24*{farelo}+0.364",
         "Dossiê: 62% de milho e 24% de farelo; calcário, núcleo, mistura e frete somam R$ 0,364 por kg", "brl2"),
        ("consumo_g", "Consumo de ração por ave por dia", "gramas", 110, "Dossiê (não verificado)", "int"),
        ("aves_vivas", "Aves vivas na granja em média (derivado)", "aves", "={aves}*(1-{mort}/2)*({ciclo}-0.7)/{ciclo}",
         "Desconta a mortalidade média e as 3 semanas de galpão vazio entre lotes", "int"),
        ("franga", "Preço da franga de 17 semanas, vacinada", "R$/ave", 32.0, "Dossiê (não verificado)", "brl2"),
        ("capex_ave", "Galpões, gaiolas e equipamentos por ave alojada", "R$/ave", 75.0,
         "Dossiê: R$ 70 (não verificado). ESTIMATIVA: R$ 75 pelo frete até Porto Velho e por serem quatro galpões pequenos", "brl"),
        ("duzias", "Dúzias vendidas por mês com a granja cheia (derivado)", "dúzias", "={aves}*{ovo_ave}*30.4/12", "30,4 dias por mês. Cerca de 1.240 caixas de 30 dúzias", "int"),
        ("racao_dz", "Ração por dúzia vendida (derivado)", "R$/dúzia", "={aves_vivas}*{consumo_g}/1000*30.4*{racao_kg}/{duzias}",
         "Todas as aves comem, inclusive as que ainda não põem: 1,65 kg de ração por dúzia", "brl2"),
        ("descarte", "Aves descartadas por mês, em média (derivado)", "aves", "={aves}*(1-{mort})/{ciclo}", "Um lote de 5 mil sai a cada 4,4 meses", "int"),
        ("preco_desc", "Receita por ave descartada (ave viva mais esterco do lote)", "R$/ave", 7.0, "ESTIMATIVA conservadora: o dossiê não traz esse preço", "brl2"),
        ("repos_ave", "Custo de reposição por ave descartada (derivado)", "R$/ave", "={franga}/(1-{mort})",
         "Cada lote que sai é trocado por 5 mil frangas novas: R$ 160 mil a cada 4,4 meses", "brl2"),
    ],
    receitas=[
        ("Ovos brancos de granja (caixas de 30 dúzias)", "dúzias/mês", "={duzias}", "={preco_dz}"),
        ("Aves de descarte e esterco", "aves/mês", "={descarte}", "={preco_desc}", 24),
    ],
    cvar=[
        ("Ração (milho, farelo de soja, calcário e núcleo)", "vol1", "={racao_dz}", 1, "110 g por ave por dia; principal custo da granja"),
        ("Reposição do plantel (frangas de 17 semanas)", "vol2", "={repos_ave}", 0,
         "Dossiê: R$ 32 por franga. Começa na primeira troca de lote (mês 24); até lá o plantel inicial está no investimento"),
        ("Embalagem (bandejas e caixas)", "vol1", 0.30, 1, "Dossiê: R$ 155 mil para 517 mil dúzias"),
        ("Entrega (diesel e manutenção do caminhão)", "vol1", 0.18, 0, "Dossiê: R$ 0,29 por dúzia com motorista; aqui o motorista está na folha"),
        ("Sanidade (reforço de vacinas, desinfecção e análises)", "vol1", 0.09, 0, "Dossiê: R$ 40 mil por ano, R$ 2 por ave"),
        ("Devoluções, bonificações e inadimplência", "rec", 0.01, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Veterinário responsável técnico (visitas semanais e emergências)", 5000, 7, "Dossiê: R$ 60 mil por ano"),
        ("Energia elétrica: galpões 1 e 2, sala de ovos, fábrica de ração e poço", 3500, 7, "Dossiê: R$ 72 mil por ano com a granja cheia"),
        ("Energia elétrica: galpões 3 e 4", 2500, 16, "Entra com o terceiro lote"),
        ("Manutenção de galpões, gaiolas e equipamentos", 3200, 8, "ESTIMATIVA: 2% ao ano sobre R$ 1,9 milhão"),
        ("Contabilidade, sistema de gestão, telefone e internet", 2500, 1, "ESTIMATIVA. O dossiê reserva R$ 80 mil por ano para administração, o que inclui o auxiliar da folha"),
        ("Seguro do caminhão e das instalações", 2000, 7, "ESTIMATIVA. Seguro de plantel não incluído (cotar)"),
        ("Despesas comerciais e deslocamentos (visitas a compradores, amostras)", 1500, 7, "ESTIMATIVA"),
        ("Taxas e análises (defesa agropecuária, inspeção, licenças e água)", 800, 7, "ESTIMATIVA"),
    ],
    tributos=dict(regime=2, aliq_receita=0.0205, irpj_csll=0.0228,
                  nota="Regime 2 (alíquotas fixas): produção rural por pessoa jurídica. Funrural (contribuição previdenciária rural) de 2,05% da receita, no lugar dos "
                       "20% de contribuição patronal sobre a folha: por isso os encargos da folha são de 45% e não de 68%. PIS e Cofins (contribuições federais sobre a "
                       "receita) têm alíquota zero para ovos frescos. ICMS: pelo Decreto estadual 25.975 o produtor de Rondônia não recolhe o imposto destacado "
                       "(confirmar o texto vigente). Imposto de renda e contribuição social pelo lucro presumido: 2,28% da receita."),
    ncg=dict(pmr=21, pme=25, pmp=10, nota="Redes pagam em 21 a 30 dias e padarias em 7 a 14: média de 21 dias. Estoque de 25 dias de milho, farelo e embalagens, "
                                          "pagos em 10 dias. O plantel não entra aqui: está no investimento. O giro de R$ 960 mil tem duas partes: "
                                          "cerca de R$ 150 mil para formar a granja e R$ 810 mil de reserva para as parcelas do financiamento dos "
                                          "anos 3 a 5, que a operação não cobre a R$ 6,00 a dúzia."),
    maturacao=dict(inicio=8, meses=14, nivel_inicial=0.15, crescimento=(1.0, 1.0, 1.0),
                   nota="Meses 1 a 6: terreno, licenças, crédito e obra. O primeiro lote chega no mês 7 e a venda começa no mês 8. Os lotes seguintes chegam nos meses "
                        "11, 16 e 20: a granja enche em 14 meses, ritmo dado pela biologia e não pela venda. O nível inicial de 0,15 fica abaixo do físico (um quarto "
                        "das aves) porque os primeiros ovos são pequenos e a carteira ainda está em formação. Sem crescimento depois: as gaiolas têm capacidade fixa."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.75, preco=0.90, cvar=1.08, fixo=1.06, capex=1.15, atraso=4, dur=1.3),
        O=dict(vol=1.05, preco=1.08, cvar=0.93, fixo=1.0, capex=1.0, atraso=0, dur=1.0),
        justificativa="Pessimista com as âncoras do estudo para commodity. Volume de 75% equivale a um dos quatro galpões parado: lote perdido por doença, crédito que "
                      "atrasa ou mercado que não absorve ao preço. Preço de R$ 5,40 a dúzia (R$ 162 a caixa) é o nível do atacado nacional de 2026. Custos variáveis "
                      "8% maiores equivalem ao milho de volta aos R$ 75 a saca de 2025. Obra 15% mais cara e 4 meses de atraso refletem licença ambiental e crédito "
                      "rural. O otimista não pode vender mais que a capacidade das gaiolas: 5% a mais de volume é a postura no padrão da linhagem, com a mesma "
                      "ração. O ganho vem do preço de R$ 6,48, ainda 16% abaixo da média do IBGE para Porto Velho, e do milho a R$ 54.",
    ),
    implantacao=dict(
        etapas="Recomendação do caso-base: não construir com ovo a R$ 6,00 a dúzia. Se o trabalho de campo mudar o preço, o roteiro é este. Meses 0 a 2: trabalho de campo (preço de atacado com compradores, quem produz na capital, cotação de gaiolas com dois fabricantes), compra do terreno, "
               "projeto e pedido de crédito. Meses 2 a 6: licença ambiental, outorga do poço, obra dos galpões, da sala de ovos e da fábrica de ração. Mês 7: registro "
               "na Idaron e chegada do primeiro lote de 5 mil frangas. Mês 8: primeiras vendas. Meses 11, 16 e 20: lotes 2, 3 e 4. Mês 24: primeira troca de lote.",
        prazo="Cerca de 8 meses até a primeira venda e 22 meses até a granja cheia no caso-base. O cenário pessimista soma 4 meses, porque licença ambiental e "
              "aprovação de crédito costumam atrasar.",
        primeiros_clientes="Antes de construir, visitar 40 padarias, mercados de bairro e cozinhas industriais e duas redes regionais, e obter cartas de intenção para "
                           "600 caixas por mês com preço. Oferecer entrega três vezes por semana e ovo com menos de 3 dias. Usar com as redes o argumento do crédito "
                           "de 12% de ICMS do ovo local.",
        parcerias="Produtores de milho do entorno (compra direta na safra), Idaron e Emater (assistência técnica rural do estado) para a regularização, Banco da Amazônia "
                  "para o FNO (Fundo Constitucional de Financiamento do Norte) e uma granja de recria para garantir frangas na data.",
        mvp="Teste comercial de R$ 60 mil: revender por três meses ovos de uma granja de Rondônia com marca própria e cotar o atacado com as redes. Com R$ 6,00 a "
            "dúzia o caso-base NÃO paga o custo de capital nem as parcelas do financiamento e pede R$ 2,46 milhões próprios. Só reabrir a decisão se o teste "
            "mostrar preço firme acima de R$ 8,00 a dúzia para 600 caixas por mês. Entre R$ 6,50 e R$ 8,00 a granja se mantém, mas rende menos que o custo de capital.",
    ),
    riscos=[
        ("Preço abaixo do necessário: a R$ 6,00 a dúzia a granja não paga as parcelas do financiamento nem o custo de capital",
         "Só construir com preço de atacado confirmado em cartas de intenção. Pelos critérios do estudo o caso pede perto de R$ 8,75 a dúzia; a R$ 6,50 só paga as parcelas"),
        ("Capital próprio de R$ 2,46 milhões, mesmo com 70% das obras, dos equipamentos e das aves financiados: falta R$ 1,46 milhão",
         "Definir antes quem aporta a diferença (sócios investidores); crédito de custeio rural reduz o aporte, mas aumenta uma dívida que a operação já não paga"),
        ("Queda do preço do ovo no ciclo nacional (de R$ 89 a R$ 175 a caixa em 2026)",
         "Vender parte a padarias e cozinhas com preço mensal fixo, marca própria, e acompanhar a cotação para ajustar a data de descarte dos lotes"),
        ("Influenza aviária ou doença de Newcastle: um foco zera o plantel",
         "Biosseguridade exigida pela Idaron (tela, cerca, arco de desinfecção), vacinação em dia e visitas restritas; cotar seguro de plantel"),
        ("Calor derruba a postura e pode matar aves em uma tarde",
         "Ventilação, nebulização, cobertura isolante, gerador com partida automática e alarme de temperatura no celular"),
        ("Alta do milho e do farelo (o milho foi de R$ 75 em 2025 para R$ 54 em 2026 e pode voltar)",
         "Comprar milho na safra e armazenar, contratos com produtores vizinhos e repasse parcial ao preço"),
        ("Outras granjas fecham a falta local (produção estadual 24% maior em um ano)",
         "Confirmar em campo quem está ampliando e fechar compradores antes da obra"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=4, logistica=3, tecnologia=4,
                          nota="Defesa agropecuária, inspeção de ovos, licença ambiental e veterinário; produto perecível com entregas frequentes; biologia todos os dias."),
        risco=dict(mercado=2, preco=5, regulatorio=3, execucao=5, concentracao=3,
                   nota="A falta local é medida, mas o ovo é commodity de ciclo violento e a produção depende de sanidade e de calor sob controle."),
        escalabilidade=dict(replicabilidade=2, mercado=3, independencia=3,
                            nota="Cada galpão novo de 5 mil aves custa perto de R$ 0,5 milhão com o lote; o mercado local comporta 255 mil aves; roda com encarregado e veterinário."),
        aderencia=dict(engenharia=3, juridico=3, financas=4, dados_ia=3, gestao=3,
                       nota="Finanças, precificação e compra de grãos ajudam; falta ao grupo experiência em avicultura."),
    ),
)
