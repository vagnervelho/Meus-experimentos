# -*- coding: utf-8 -*-
"""BC18 — Granja de ovos: primeiro módulo de postura comercial. Dossiê: pesquisa/03_producao_agroindustria.md, seção 3."""

CASO = dict(
    cod="BC18", aba="BC18_Granja_Ovos",
    nome="Granja de ovos: primeiro módulo de postura comercial (8 mil aves em gaiolas, com FNO)",
    segmento="Produção agropecuária",
    resumo="Granja de postura em área arrendada perto de Porto Velho, com fábrica de ração e sala de ovos próprias. O módulo que cabe no capital (8 mil aves) "
           "não paga os custos fixos e os juros: o negócio só se justifica com 20 mil aves ou mais.",
    descricao=dict(
        modelo="A granja compra frangas de 17 semanas, produz ovos brancos em gaiolas, classifica e embala na própria sala de ovos e vende em caixas de 30 dúzias a "
               "mercados, padarias e restaurantes de Porto Velho. Ganha a diferença entre o preço da dúzia (R$ 6,00 no caso-base) e o custo de ração, reposição das "
               "aves, embalagem e entrega (perto de R$ 3,90 por dúzia). O módulo modelado tem 8 mil aves e vende cerca de 16,5 mil dúzias por mês (550 caixas).",
        problema="Porto Velho produz só 39% dos ovos que consome (estimativa do dossiê com dados do IBGE). O resto vem de Vilhena, de Cacoal e de outros estados, a "
                 "500 km ou mais, com frete e ovo mais velho na prateleira. O varejo tem motivo para comprar ovo de Rondônia: o Decreto estadual 25.975 dá crédito de "
                 "12% de ICMS (imposto estadual sobre mercadorias) a quem revende ovo produzido no estado.",
        publico="Supermercados e atacarejos (Irmãos Gonçalves, Atacadão, Assaí, Nova Era), padarias, restaurantes e cozinhas industriais de Porto Velho, cidade de "
                "520 mil habitantes. Um módulo de 8 mil aves é pequeno para as grandes redes: o alvo inicial são mercados de bairro, padarias e cozinhas, que compram "
                "de 5 a 50 caixas por semana.",
        produtos="Ovos brancos de granja classificados por tamanho, em caixas de 30 dúzias e em bandejas com marca própria, a R$ 6,00 a dúzia em média (R$ 180 a caixa). "
                 "Subprodutos: galinhas de descarte ao fim de cada lote e esterco para hortas e lavouras (cerca de 3% da receita).",
        diferenciais="Finanças e precificação pesam neste negócio: o resultado depende de comprar milho na safra, travar o preço do farelo e acompanhar o custo por dúzia "
                     "toda semana. Os advogados cuidam do arrendamento de longo prazo, das licenças e do enquadramento no incentivo de ICMS. Nenhum sócio é avicultor: "
                     "sem um encarregado experiente e um veterinário, o grupo não tem vantagem técnica.",
        expansao="O negócio só fica interessante com escala. O dossiê calcula o módulo de 20 mil aves e a média de Rondônia é de 71 mil aves por granja. O caminho é "
                 "repetir galpões de 8 a 10 mil aves (R$ 107 por ave, com o lote) usando a mesma sala de ovos, a mesma fábrica de ração e o mesmo veículo. Com "
                 "financiamento de 60% do investimento fixo, 20 mil aves pedem perto de R$ 1,8 milhão de capital próprio: mais sócios, crédito acima de 60% ou "
                 "reinvestimento lento.",
    ),
    mercado=dict(
        porque_pvh="É o único caso do dossiê com falta local medida por dado oficial: a capital produziu 4,26 milhões de dúzias em 2025, 99 ovos por habitante, contra "
                   "238 em Rondônia e 323 no Brasil. O milho custa R$ 54 a saca em Porto Velho (outubro de 2026), dos mais baratos do país. O estado dá incentivo de "
                   "ICMS e prazo de validade maior ao ovo local.",
        demanda="ESTIMATIVA do dossiê: 520.379 habitantes × 250 ovos = 10,84 milhões de dúzias por ano; a produção local cobre 4,26 milhões. Faltam 6,6 milhões de "
                "dúzias, o equivalente a 255 mil poedeiras. O módulo de 8 mil aves vende 198 mil dúzias por ano, 3% dessa falta. Atenção: a oferta estadual cresceu "
                "24% em um ano e a produção da capital multiplicou por 8 desde 2016. A falta está diminuindo.",
        clientes="Compradores de redes e donos de padarias e restaurantes. Querem entrega duas ou três vezes por semana, ovo fresco, classificação correta e nota "
                 "fiscal. Redes pagam em 21 a 30 dias e negociam preço toda semana pela cotação nacional; padarias e mercados de bairro pagam em 7 a 14 dias.",
        concorrentes="Granja Aviron, em Porto Velho (porte desconhecido). Granjas de Vilhena e de Cacoal, que respondiam por 20,9% e 15,5% da produção estadual em 2023 "
                     "(nomes não identificados na pesquisa). Ovos de outros estados trazidos por atacadistas. A pesquisa não descobriu quem produz os 4,26 milhões de "
                     "dúzias da capital: é a primeira pergunta do trabalho de campo. Competir com ovo mais fresco, entrega frequente e o crédito de ICMS do ovo local.",
        barreiras="Registro da granja na Idaron (agência de defesa agropecuária de Rondônia), com tela, cerca e distâncias mínimas; registro da sala de ovos no serviço "
                  "de inspeção municipal (venda só em Porto Velho) ou estadual; licença ambiental e outorga do poço; veterinário responsável técnico. Capital alto por "
                  "ave e garantia real para o banco, difícil de dar em terra arrendada.",
        riscos_comerciais="O preço do ovo segue o ciclo nacional, que é violento: em 2026 a caixa foi de R$ 89 a R$ 175 conforme a praça e o mês. A pesquisa não achou o "
                          "preço de atacado em Porto Velho: os R$ 6,00 são hipótese. Neste módulo o resultado operacional só fica positivo acima de R$ 6,30 a dúzia, e "
                          "os juros pedem mais. Granjas maiores do estado têm custo menor e podem baixar preço.",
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
        ("Parâmetros do estudo (pesquisa/09): milho a R$ 54 a saca em Porto Velho em 05/10/2026 e R$ 75 na média de 2025; crédito rural de 8% a 9% ao ano", "", "média"),
        ("Dossiê de pesquisa do estudo (03, seção 3): conta do módulo de 20 mil aves, coeficientes técnicos não verificados e lacunas", "", "média"),
    ],
    operacao=dict(
        estrutura="Área arrendada de 5 a 8 hectares a até 40 km de Porto Velho, com energia trifásica e acesso o ano todo, em contrato de 15 anos registrado em cartório. "
                  "Um galpão de postura para 8 mil aves, sala de ovos, fábrica de ração, poço e casa do encarregado. Tudo o que for construído fica em terra de "
                  "terceiro: o contrato precisa prever indenização.",
        equipamentos="Gaiolas com comedouros e bebedouros, ventiladores e nebulizadores contra o calor, gerador, classificadora de pequeno porte e ovoscópio (aparelho "
                     "de luz que revela ovo trincado), triturador e misturador de ração com silos, e um utilitário usado com baú para as entregas.",
        sistemas="Controle diário de postura, consumo de ração, mortalidade e peso dos ovos, com alerta quando um indicador sai da curva esperada. Custo por dúzia "
                 "recalculado toda semana pelo preço do milho e do farelo. Sensores de temperatura no galpão ligados ao celular do encarregado. Pedidos e rotas de "
                 "entrega por aplicativo.",
        fornecedores="Frangas de 17 semanas de recriadores de Rondônia ou do Centro-Sul (a confirmar); milho de produtores e armazéns de Porto Velho; farelo de soja de "
                     "fora do norte do estado; núcleo e calcário de distribuidores; bandejas, gaiolas e classificadora de fabricantes nacionais, com frete.",
        papel_socios="Um sócio em meio período como gestor geral e comercial: compradores, compra de grãos, banco e licenças. Um sócio algumas horas por semana no "
                     "financeiro e na precificação. Os advogados fazem o arrendamento, as licenças e o processo de crédito. Os engenheiros acompanham a obra do galpão, "
                     "a ventilação e o poço.",
        especialistas="Encarregado de granja com experiência em postura comercial (o cargo mais importante), veterinário responsável técnico com visitas quinzenais, "
                      "projetista de crédito rural e consultor de nutrição para as fórmulas de ração.",
        complexidade="Alta. É biologia todos os dias do ano: uma falha de ventilação ou de água em tarde quente mata aves em horas, e um foco de doença zera o plantel. "
                     "Obra, licenças e crédito levam de 6 a 8 meses antes do primeiro ovo.",
    ),
    pessoal=[
        ("Encarregado da granja (mora na propriedade)", 1, 3200, 6, "ESTIMATIVA: acima do trabalhador rural para atrair quem já tocou postura"),
        ("Tratadores (manejo, coleta, classificação e fábrica de ração)", 2, 2000, 6, "CAGED RO: trabalhador rural R$ 2.000"),
        ("Motorista entregador", 1, 2780, 7, "CAGED RO: motorista de caminhão R$ 2.780"),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 0.5, 1, "Meio período: compradores, compra de milho e farelo, banco e licenças"),
        ("Financeiro e precificação", 1, 6500, 0.15, 1, "Custo por dúzia, fluxo de caixa e prestação de contas do financiamento"),
    ],
    encargos=0.45, beneficio=500, encargo_prolabore=0.20,
    investimento=[
        ("Instalações e obras", "Galpão de postura (estrutura, piso, cobertura, telas e cortinas)", "={aves}*{capex_ave}*0.45", 0, 10, 0.0,
         "ESTIMATIVA: 45% dos R$ 75 por ave. Obra em terra arrendada: sem revenda"),
        ("Equipamentos e máquinas", "Gaiolas, comedouros, bebedouros, ventiladores e nebulizadores", "={aves}*{capex_ave}*0.55", 0, 10, 0.30,
         "ESTIMATIVA: 55% dos R$ 75 por ave, com frete do Centro-Sul"),
        ("Instalações e obras", "Sala de ovos no padrão do serviço de inspeção", 60000, 0, 10, 0.0, "Dossiê: sala e classificadora R$ 250 mil para 20 mil aves"),
        ("Equipamentos e máquinas", "Classificadora de pequeno porte, ovoscópio e mesas", 80000, 0, 10, 0.30, "ESTIMATIVA proporcional ao dossiê"),
        ("Equipamentos e máquinas", "Fábrica de ração (triturador, misturador de 500 kg, silos e balança)", 100000, 0, 10, 0.30, "Dossiê: R$ 200 mil para 20 mil aves"),
        ("Instalações e obras", "Poço, caixa d'água, cerca, tela e arco de desinfecção", 70000, 0, 10, 0.0, "Dossiê: R$ 120 mil com biosseguridade para 20 mil aves"),
        ("Equipamentos e máquinas", "Gerador de energia com partida automática", 35000, 0, 10, 0.30, "ESTIMATIVA. Sem ventilação as aves morrem em horas"),
        ("Veículos", "Utilitário usado com baú para entregas", 110000, 0, 5, 0.40, "ESTIMATIVA. O dossiê previa caminhão usado de R$ 200 mil para 20 mil aves"),
        ("Equipamentos e máquinas", "Primeiro lote de frangas de 17 semanas (plantel)", "={aves}*{franga}", 0, 0, 0.30,
         "Ativo biológico: o crédito rural financia a compra de animais. Não deprecia aqui porque a reposição entra no custo por dúzia"),
        ("Tecnologia e sistemas", "Controle zootécnico, sensores de temperatura e sistema de gestão", 10000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Projeto, licença ambiental, outorga do poço, registros sanitários e projeto de crédito", 45000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Ração do lote antes do pico de postura (45 dias)", "={aves}*{consumo_g}/1000*45*{racao_kg}", 0, 0, 0.0,
         "As aves comem desde a chegada; o modelo só lança ração por dúzia vendida"),
        ("Marketing de lançamento", "Marca, embalagem e visitas a compradores", 15000, 0, 0, 0.0, ""),
    ],
    giro=300000, contingencia_pct=0.10, fin_pct=0.60,
    mvp=dict(valor=60000, texto="Não existe versão pequena que teste a produção: abaixo de 8 mil aves o custo fixo não fecha. O teste barato é comercial: três meses "
                                "comprando ovos de uma granja de Rondônia e revendendo com marca própria a padarias e mercados de bairro, para medir preço, prazo e "
                                "fidelidade antes de construir. ESTIMATIVA de R$ 60 mil entre estoque, embalagem e entregas."),
    drivers=[
        ("aves", "Aves alojadas no primeiro módulo", "aves", 8000, "Escala definida pelo capital: o que cabe em menos de R$ 1 milhão próprio com 60% de financiamento", "int", True),
        ("postura", "Ovos por ave alojada por dia (média do ciclo)", "ovos/dia", 0.83,
         "Dossiê usa 0,85 (não verificado). ESTIMATIVA: 0,83 por calor sem climatização, mortalidade e intervalo entre lotes", "num2", True),
        ("quebra", "Ovos trincados e quebrados (não vendidos)", "%", 0.02, "ESTIMATIVA", "pct"),
        ("preco_dz", "Preço médio de venda por dúzia", "R$/dúzia", 6.00,
         "Dossiê: R$ 180 a caixa, entre o atacado nacional (R$ 134 a R$ 175) e a média do IBGE em Porto Velho (R$ 7,76). VALIDAR com compradores", "brl2", True),
        ("milho", "Milho posto em Porto Velho", "R$/saca", 60.0, "R$ 54 em out/2026 e R$ 75 na média de 2025. ESTIMATIVA: R$ 60 para um horizonte de 5 anos", "brl2", True),
        ("farelo", "Farelo de soja posto na granja", "R$/kg", 2.20, "Dossiê (não verificado; vem de fora do norte do estado)", "brl2"),
        ("racao_kg", "Custo da ração feita na granja (derivado)", "R$/kg", "=0.62*{milho}/60+0.24*{farelo}+0.364",
         "Dossiê: 62% de milho e 24% de farelo; calcário, núcleo, mistura e frete somam R$ 0,364 por kg", "brl2"),
        ("consumo_g", "Consumo de ração por ave por dia", "gramas", 110, "Dossiê (não verificado)", "int"),
        ("franga", "Preço da franga de 17 semanas, vacinada", "R$/ave", 32.0, "Dossiê (não verificado)", "brl2"),
        ("ciclo", "Meses de postura de cada lote", "meses", 17, "Dossiê: 1,4 ano", "int"),
        ("capex_ave", "Galpão, gaiolas e equipamentos por ave alojada", "R$/ave", 75.0,
         "Dossiê: R$ 70 (não verificado). ESTIMATIVA: R$ 75 pela escala menor e pelo frete até Porto Velho", "brl"),
        ("duzias", "Dúzias vendidas por mês (derivado)", "dúzias", "={aves}*{postura}*(1-{quebra})*30.4/12", "30,4 dias por mês", "int"),
        ("racao_dz", "Ração por dúzia vendida (derivado)", "R$/dúzia", "={aves}*{consumo_g}/1000*30.4*{racao_kg}/{duzias}", "", "brl2"),
        ("repos_dz", "Reposição do plantel por dúzia vendida (derivado)", "R$/dúzia", "={aves}*{franga}/{ciclo}/{duzias}", "Um lote novo a cada 17 meses", "brl2"),
        ("descarte", "Aves de descarte vendidas por mês (derivado)", "aves", "={aves}*0.92/{ciclo}", "ESTIMATIVA: 8% de mortalidade no ciclo", "int"),
        ("preco_desc", "Receita por ave de descarte (ave viva mais esterco do lote)", "R$/ave", 7.0, "ESTIMATIVA conservadora: o dossiê não traz esse preço", "brl2"),
    ],
    receitas=[
        ("Ovos brancos de granja (caixas de 30 dúzias)", "dúzias/mês", "={duzias}", "={preco_dz}"),
        ("Aves de descarte e esterco", "aves/mês", "={descarte}", "={preco_desc}", 24),
    ],
    cvar=[
        ("Ração (milho, farelo de soja, calcário e núcleo)", "vol1", "={racao_dz}", 1, "110 g por ave por dia; todas as aves comem, inclusive as que não põem"),
        ("Reposição do plantel (frangas de 17 semanas)", "vol1", "={repos_dz}", 0, "R$ 32 por ave a cada 17 meses, rateado por dúzia"),
        ("Embalagem (bandejas e caixas)", "vol1", 0.30, 1, "Dossiê: R$ 155 mil para 517 mil dúzias"),
        ("Entrega (combustível e manutenção do utilitário)", "vol1", 0.20, 0, "Dossiê: R$ 0,29 por dúzia com motorista; aqui o motorista está na folha"),
        ("Devoluções, bonificações e inadimplência", "rec", 0.01, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Arrendamento da área (5 a 8 hectares, contrato de 15 anos)", 2500, 1, "ESTIMATIVA: o dossiê não achou preço de arrendamento"),
        ("Veterinário responsável técnico (visitas quinzenais)", 3000, 6, "Dossiê: R$ 5.000 por mês para 20 mil aves"),
        ("Energia elétrica (ventilação, classificadora, fábrica de ração e poço)", 3000, 6, "Dossiê: R$ 72 mil por ano para 20 mil aves"),
        ("Sanidade: reforço de vacinas, desinfecção e análises", 1400, 6, "Dossiê: R$ 2 por ave por ano"),
        ("Manutenção de galpão, gaiolas e equipamentos", 1800, 7, "ESTIMATIVA: 2% do valor ao ano"),
        ("Contabilidade, sistema de gestão, telefone e internet", 2200, 1, "ESTIMATIVA"),
        ("Seguro do veículo e das instalações", 1000, 6, "ESTIMATIVA"),
        ("Taxas e análises (defesa agropecuária, inspeção, água)", 500, 6, "ESTIMATIVA"),
    ],
    tributos=dict(regime=2, aliq_receita=0.0205, irpj_csll=0.0228,
                  nota="Regime 2 (alíquotas fixas): produção rural por pessoa jurídica. Funrural (contribuição previdenciária rural) de 2,05% da receita, no lugar dos "
                       "20% de contribuição patronal sobre a folha: por isso os encargos da folha são de 45% e não de 68%. PIS e Cofins têm alíquota zero para ovos "
                       "frescos. ICMS: pelo Decreto estadual 25.975 o produtor de Rondônia não recolhe o imposto destacado (confirmar o texto vigente). Imposto de "
                       "renda e contribuição social pelo lucro presumido: 2,28% da receita."),
    ncg=dict(pmr=21, pme=25, pmp=10, nota="Redes pagam em 21 a 30 dias e padarias em 7 a 14: média de 21 dias. Estoque de 25 dias de milho, farelo e embalagens, "
                                          "pagos em 10 dias. O plantel não entra aqui: está no investimento."),
    maturacao=dict(inicio=7, meses=3, nivel_inicial=0.50, crescimento=(1.0, 1.0, 1.0),
                   nota="Meses 1 a 6: arrendamento, licenças, crédito e obra. As frangas chegam no mês 6 e a venda começa no mês 7 com metade da postura; o pico vem "
                        "em 3 meses. Sem crescimento depois: o galpão tem capacidade fixa."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.92, preco=0.85, cvar=1.08, fixo=1.05, capex=1.20, atraso=4, dur=1.5),
        O=dict(vol=1.03, preco=1.10, cvar=0.96, fixo=1.0, capex=1.0, atraso=0, dur=1.0),
        justificativa="Na granja o volume é a postura, não a demanda: o pessimista usa 0,76 ovo por ave por dia (calor ou doença) e o otimista 0,85, o número do "
                      "dossiê. O preço pessimista de R$ 5,10 a dúzia (R$ 153 a caixa) é o nível do atacado nacional de 2026; o otimista de R$ 6,60 ainda fica 15% "
                      "abaixo da média do IBGE para Porto Velho. Custos variáveis 8% maiores equivalem ao milho de volta aos R$ 75 de 2025. Obra 20% mais cara e 4 meses "
                      "de atraso refletem licença ambiental e crédito rural, que costumam demorar.",
    ),
    implantacao=dict(
        etapas="Meses 0 a 2: trabalho de campo (preço de atacado, quem produz na capital, cotação de gaiolas), escolha da área, contrato de arrendamento, projeto e "
               "pedido de crédito. Meses 2 a 6: licença ambiental, outorga do poço, obra do galpão, da sala de ovos e da fábrica de ração. Mês 6: registro na Idaron "
               "e chegada das frangas. Mês 7: primeiras vendas. Mês 10: postura no pico.",
        prazo="Cerca de 7 meses até a primeira venda no caso-base. O cenário pessimista soma 4 meses, porque licença ambiental e aprovação de crédito costumam atrasar.",
        primeiros_clientes="Antes de construir, visitar 30 padarias, mercados de bairro e cozinhas industriais e obter cartas de intenção para 400 caixas por mês. Oferecer "
                           "entrega três vezes por semana e ovo com menos de 3 dias. Depois, procurar uma rede regional com o argumento do crédito de 12% de ICMS.",
        parcerias="Produtores de milho do entorno (compra direta na safra), Idaron e Emater (assistência técnica rural do estado) para a regularização, Banco da Amazônia "
                  "para o FNO (fundo constitucional de financiamento do Norte) e uma granja de recria para garantir frangas na data.",
        mvp="Teste comercial de R$ 60 mil: revender por três meses ovos de uma granja de Rondônia com marca própria. Se o preço médio ficar abaixo de R$ 6,30 a dúzia "
            "ou se não houver compradores firmes para 400 caixas por mês, não construir. Mesmo com o teste aprovado, este módulo sozinho não remunera o capital: só "
            "seguir com plano e dinheiro para 20 mil aves.",
    ),
    riscos=[
        ("Escala abaixo da mínima: com 8 mil aves e R$ 6,00 a dúzia a granja não cobre custos fixos e juros",
         "Só entrar com plano e capital para chegar a 20 mil aves em até 3 anos (mais sócios ou crédito acima de 60%); caso contrário, não investir"),
        ("Queda do preço do ovo no ciclo nacional (de R$ 89 a R$ 175 a caixa em 2026)",
         "Vender parte a padarias e cozinhas com preço mensal fixo, marca própria, e acompanhar a cotação para ajustar a data de descarte dos lotes"),
        ("Influenza aviária ou doença de Newcastle: um foco zera o plantel",
         "Biosseguridade exigida pela Idaron (tela, cerca, arco de desinfecção), vacinação em dia e visitas restritas; cotar seguro de plantel"),
        ("Calor derruba a postura e pode matar aves em uma tarde",
         "Ventilação, nebulização, cobertura isolante, gerador com partida automática e alarme de temperatura no celular"),
        ("Alta do milho e do farelo (o milho foi de R$ 75 em 2025 para R$ 54 em 2026 e pode voltar)",
         "Comprar milho na safra e armazenar, contratos com produtores vizinhos e repasse parcial ao preço"),
        ("Garantia do financiamento e benfeitorias em terra de terceiro",
         "Contrato de 15 anos com cláusula de indenização ou direito de superfície registrado; ouvir o banco antes de assinar o arrendamento"),
        ("Outras granjas fecham a falta local (produção estadual 24% maior em um ano)",
         "Confirmar em campo quem está ampliando e fechar compradores antes da obra"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=4, logistica=3, tecnologia=4,
                          nota="Defesa agropecuária, inspeção de ovos, licença ambiental e veterinário; produto perecível com entregas frequentes; biologia todos os dias."),
        risco=dict(mercado=2, preco=5, regulatorio=3, execucao=5, concentracao=3,
                   nota="A falta local é medida, mas o ovo é commodity de ciclo violento e a produção depende de sanidade e de calor sob controle."),
        escalabilidade=dict(replicabilidade=2, mercado=3, independencia=3,
                            nota="Cada galpão novo custa perto de R$ 0,9 milhão; o mercado local comporta 255 mil aves; roda com encarregado e veterinário."),
        aderencia=dict(engenharia=3, juridico=3, financas=4, dados_ia=3, gestao=3,
                       nota="Finanças, precificação e compra de grãos ajudam; falta ao grupo experiência em avicultura."),
    ),
)
