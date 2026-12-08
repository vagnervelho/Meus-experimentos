# -*- coding: utf-8 -*-
"""BC21 — Beneficiamento de tambaqui em cortes (entreposto de pescado). Dossiê: pesquisa/03_producao_agroindustria.md, seção 10 (e seção 2 para oferta e preço do peixe)."""

CASO = dict(
    cod="BC21", aba="BC21_Beneficiamento_Tambaqui",
    nome="Beneficiamento de tambaqui em cortes (entreposto de 600 kg de peixe por dia, com financiamento do FNO)",
    segmento="Agroindústria",
    resumo="Entreposto que compra tambaqui do Vale do Jamari e vende cortes a redes e restaurantes. Não atrativo: só empata no preço estimado e não cabe no capital.",
    descricao=dict(
        modelo="A empresa compra tambaqui inteiro de piscicultores de Ariquemes e região (R$ 11,45 por kg em 2025, mais frete e gelo), corta, embala a vácuo e vende "
               "resfriado ou congelado. Ganha a diferença entre o peixe inteiro e o corte pronto: cerca de R$ 35 por kg de banda e costela e R$ 58 por kg de filé sem "
               "espinha (preços estimados, não verificados). A planta processa 600 kg de peixe por dia, com câmaras para 800 kg.",
        problema="Só 5% do peixe de Rondônia é processado no estado. O consumidor de Porto Velho compra o peixe inteiro na feira e limpa em casa. Restaurantes e "
                 "supermercados que querem corte padronizado, sem espinha e com inspeção sanitária dependem de poucas plantas ou de produto de fora.",
        publico="Supermercados e atacarejos da capital (213 mil domicílios, cerca de 520 mil consumidores), restaurantes (833 com CNPJ em Porto Velho, IBGE 2024), "
                "peixarias e cozinhas industriais. Em uma segunda fase, merenda escolar e distribuidores de outros estados.",
        produtos="Banda e costela de tambaqui embaladas a vácuo (R$ 35 por kg no atacado, estimativa); filé sem espinha (R$ 58 por kg, estimativa); cabeça e espinhaço "
                 "para caldo (R$ 5 por kg). Todos com rótulo, lote rastreável e selo de origem Vale do Jamari quando o fornecedor for da área reconhecida.",
        diferenciais="Poucos. O grupo traz gestão, precificação por rendimento de cada lote, contratos com piscicultores e desenho tributário (o pescado tem benefícios "
                     "fiscais que o Simples não aproveita). Não traz o que mais pesa: experiência em cadeia fria, relação com compradores de varejo e mão de obra de filetagem.",
        expansao="Se o preço de venda se confirmar acima de R$ 37 por kg, encher a planta até 800 kg por dia, buscar a equivalência federal de inspeção (Sisbi) "
                 "para vender a outros estados e lançar empanados e polpa para merenda escolar. Antes disso, não ampliar.",
    ),
    mercado=dict(
        porque_pvh="Rondônia produziu 57.378 t de tambaqui em 2025 (46% do Brasil) e Ariquemes, a 200 km, respondeu por 13.828 t. A matéria-prima é abundante e tem "
                   "Indicação de Procedência reconhecida (Vale do Jamari). A capital é o maior mercado consumidor do estado. Em 2024, 2.846 t saíram inteiras para "
                   "frigoríficos de outros estados por meio da associação de criadores.",
        demanda="Não há dado de consumo de cortes em Porto Velho. O caso assume 14,4 t de peixe por mês (173 t por ano), o que dá 7,9 t de cortes por mês: "
                "0,3% do tambaqui de Rondônia e cerca de 15 gramas de corte por morador da capital por mês. A fatia parece pequena, mas é ESTIMATIVA: a pesquisa não "
                "achou preço de venda, volume comprado pelas redes nem a ociosidade das três plantas com inspeção federal do estado.",
        clientes="Compradores de redes de supermercado (exigem regularidade, código de barras, verba de promoção e pagam em 30 dias), donos de restaurantes e "
                 "peixarias (compram toda semana e pagam em 7 a 14 dias). O hábito local é comprar peixe inteiro e fresco, o que limita o prêmio pelo corte.",
        concorrentes="Três frigoríficos de peixe com inspeção federal em Rondônia e 16 frigoríficos de fora cadastrados para comprar no estado (apresentação da "
                     "associação de criadores, sem nomes). Nenhum concorrente local de cortes foi identificado pelo nome na pesquisa (confirmar em campo). O concorrente "
                     "de fato é a feira, que vende o peixe inteiro e limpa na hora.",
        barreiras="Registro do entreposto na inspeção sanitária estadual (Idaron) ou na equivalência federal (Sisbi), projeto aprovado antes da obra, veterinário "
                  "responsável, licença ambiental da Sedam com tratamento de efluentes e outorga de água. Capital alto para pouco volume. Entrar em rede de "
                  "supermercado leva meses.",
        riscos_comerciais="O preço de venda dos cortes é hipótese. O caso só empata com banda e costela a R$ 35 por kg; a R$ 32 (e filé a R$ 53) perde perto de R$ 17 mil por mês na maturidade. "
                          "Se as três plantas com inspeção federal estão ociosas, falta mercado e não capacidade. O preço do peixe variou de R$ 9,50 a R$ 12,50 por "
                          "kg em três anos e a venda se concentra na Semana Santa.",
    ),
    fontes=[
        ("IBGE, Pesquisa da Pecuária Municipal 2025: 57.378 t de tambaqui em Rondônia a R$ 11,89 por kg; Ariquemes 13.828 t a R$ 11,45; Porto Velho 1.615 t a R$ 12,20",
         "https://sidra.ibge.gov.br/tabela/3940", "alta"),
        ("Apresentação da associação de criadores (Acripar), sem data: 5% do peixe processado no estado, 3 plantas com inspeção federal, 16 frigoríficos de fora, 2.846 t "
         "intermediadas em 2024", "https://res.cloudinary.com/dqwhihry8/image/upload/v1765201366/lecture-files/htp89a1fmxwphugwc0ov.pdf", "baixa"),
        ("Indicação de Procedência Vale do Jamari para o tambaqui, reconhecida pelo INPI",
         "https://portalamazonia.com/noticias/meio-ambiente/primeira-indicacao-de-procedencia-de-rondonia-e-reconhecida-pelo-inpi", "alta"),
        ("Anúncios de tambaqui em Rondônia em 2026: R$ 12 por kg em Porto Velho e R$ 18 em Mirante da Serra (preço pedido)",
         "https://www.mfrural.com.br/busca/tambaqui-peixes/estado/rondonia", "baixa"),
        ("Anuário da Peixe BR 2026: pouco mais de 55 mil t de peixes em Rondônia em 2025, queda de 2,67% (diverge do IBGE)",
         "https://opresenterural.com.br/producao-de-peixes-em-rondonia-ultrapassa-55-mil-toneladas/", "média"),
        ("Dossiê de pesquisa do estudo (arquivo 03, seção 10): investimento de R$ 1,5 a 3 milhões para 500 a 1.000 kg por dia e rendimentos de corte, sem fonte "
         "verificada; preço de venda dos cortes: nenhuma evidência", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Galpão alugado de 400 m² em área industrial de Porto Velho, adaptado ao fluxo sanitário: recepção com gelo, sala de cortes climatizada, embalagem, "
                  "câmara de resfriados, túnel e câmara de congelados, expedição, vestiários com barreira sanitária e tratamento de efluentes.",
        equipamentos="Câmaras e túnel de congelamento para 800 kg por dia, fábrica de gelo em escamas, mesas e pias de inox, descamadora, serra fita, duas embaladoras "
                     "a vácuo, balanças com etiqueta, gerador e um utilitário seminovo com baú refrigerado para as entregas na cidade. O peixe chega em caminhão "
                     "isotérmico de terceiros.",
        sistemas="Sistema de gestão com rastreabilidade por lote (produtor, data de abate, rendimento, validade). Planilha de rendimento por lote e por filetador, que "
                 "define o preço máximo a pagar pelo peixe. Registro de temperatura das câmaras com alarme no celular. Previsão de pedidos para a Semana Santa.",
        fornecedores="Piscicultores de Ariquemes, Cujubim, Rio Crespo, Candeias do Jamari e Itapuã do Oeste, com contrato de fornecimento semanal. Fabricantes de "
                     "câmaras, embalagens a vácuo e etiquetas no Centro-Sul (frete de 10 a 20 dias: manter estoque de embalagens).",
        papel_socios="Um sócio em tempo integral como gestor geral e comercial (compra do peixe, redes e restaurantes). Um sócio em um quarto do tempo no financeiro e "
                     "na precificação por rendimento. Engenheiros acompanham a obra, o frio e os efluentes na implantação. Advogados cuidam do registro, dos contratos "
                     "com produtores e do regime tributário.",
        especialistas="Veterinário responsável técnico (meio período), encarregado de produção com experiência em frigorífico de peixe e consultor de inspeção sanitária "
                      "para o projeto e os manuais de boas práticas. Filetadores treinados são raros na capital: prever treinamento.",
        complexidade="Alta. Cadeia fria do viveiro à gôndola, produto perecível, energia a R$ 1,00 por kWh, fiscalização sanitária permanente e margem que depende de "
                     "um ou dois pontos de rendimento no corte. Qualquer falha de frio vira perda de lote.",
    ),
    pessoal=[
        ("Encarregado de produção e qualidade", 1, 3800, 5, "ESTIMATIVA: profissional com experiência em frigorífico"),
        ("Auxiliar administrativo e de faturamento", 1, 2000, 5, ""),
        ("Auxiliares de produção e filetadores (primeira turma)", 5, 1850, 6, "Servente em Rondônia: R$ 1.741 (CAGED); filetador ganha um pouco mais"),
        ("Motorista entregador", 1, 2780, 7, "CAGED RO, mar/2026"),
        ("Auxiliares de produção e filetadores (segunda turma)", 3, 1850, 13, "Entram quando o volume passar de 60% da meta"),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 1.0, 1, "Tempo integral desde a obra"),
        ("Financeiro e precificação por rendimento", 1, 6500, 0.25, 1, "Um quarto do tempo"),
    ],
    encargos=0.68, beneficio=500, encargo_prolabore=0.20,
    investimento=[
        ("Instalações e obras", "Adequação sanitária do galpão alugado (piso, drenos, painéis laváveis, barreira sanitária, vestiários, sala de cortes climatizada)",
         280000, 0, 10, 0.0, "ESTIMATIVA: cerca de 280 m² de área de processo a R$ 1.000 por m²"),
        ("Equipamentos e máquinas", "Câmara de resfriados, câmara de congelados e túnel de congelamento (800 kg por dia)", 270000, 0, 10, 0.25, "ESTIMATIVA sem cotação"),
        ("Equipamentos e máquinas", "Fábrica de gelo em escamas e caixas isotérmicas", 60000, 0, 10, 0.25, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Linha de cortes: mesas e pias de inox, descamadora, serra fita, embaladoras a vácuo, balanças e etiquetadora", 150000, 0, 8, 0.25, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Tratamento de efluentes (peneira, caixa de gordura, tanque e filtro)", 80000, 0, 10, 0.0, "ESTIMATIVA; exigência da licença ambiental"),
        ("Equipamentos e máquinas", "Gerador usado e padrão de entrada de energia", 80000, 0, 10, 0.25, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Frete e montagem dos equipamentos até Porto Velho", 40000, 0, 10, 0.0, "ESTIMATIVA: 6% dos equipamentos"),
        ("Veículos", "Utilitário leve seminovo com baú refrigerado (entregas na cidade)", 150000, 0, 5, 0.40, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Sistema de gestão com rastreabilidade de lotes, etiquetas e sensores de temperatura", 20000, 0, 4, 0.0, ""),
        ("Licenças e pré-operacional", "Projeto sanitário, registro na inspeção, licença ambiental, outorga, manuais de boas práticas e abertura", 65000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Marca, rótulos, degustações em supermercados e amostras para restaurantes", 30000, 0, 0, 0.0, ""),
        ("Estoque inicial", "Embalagens a vácuo, etiquetas e caixas", 30000, 0, 0, 0.8, ""),
    ],
    giro=1160000, contingencia_pct=0.10, fin_pct=0.6,
    mvp=dict(valor=180000, texto="Antes de construir: seis meses vendendo cortes com marca própria, feitos por encomenda em uma das três plantas com inspeção federal de "
                               "Rondônia (se alguma aceitar; não verificado), com um utilitário refrigerado e um vendedor. Testa o preço de R$ 35 por kg, a recompra das "
                               "redes e o rendimento real do corte. Se o preço médio ficar abaixo de R$ 35, não construir a planta."),
    drivers=[
        ("kg_dia", "Peixe inteiro processado por dia na maturidade", "kg/dia", 600, "ESTIMATIVA: dossiê cita plantas de 500 a 1.000 kg por dia; câmaras para 800", "int", True),
        ("dias_mes", "Dias de produção por mês", "dias", 24, "Segunda a sábado, com folga para higienização geral e falta de peixe", "int"),
        ("peixe_mes", "Peixe inteiro processado por mês (derivado)", "kg/mês", "={kg_dia}*{dias_mes}", "", "int"),
        ("frac_banda", "Parte do peixe destinada a banda e costela", "%", 0.70, "ESTIMATIVA: o restante vira filé sem espinha", "pct"),
        ("rend_banda", "Rendimento em banda e costela", "%", 0.60, "Dossiê: 60% a 65%, sem fonte verificada; usado o piso", "pct", True),
        ("rend_file", "Rendimento em filé sem espinha", "%", 0.35, "Dossiê: 35% a 40%, sem fonte verificada; usado o piso", "pct"),
        ("preco_peixe", "Preço do tambaqui inteiro ao produtor", "R$/kg", 11.45, "IBGE 2025, Ariquemes. Faixa em Porto Velho: R$ 9,50 (2023) a R$ 12,50 (2024)", "brl2", True),
        ("frete_peixe", "Frete e gelo do viveiro até a planta", "R$/kg", 0.55, "ESTIMATIVA: 200 km em caminhão isotérmico de terceiros", "brl2"),
        ("custo_peixe", "Peixe posto na planta (derivado)", "R$/kg", "={preco_peixe}+{frete_peixe}", "", "brl2"),
        ("preco_banda", "Preço de venda da banda e da costela (atacado)", "R$/kg", 35.0,
         "ESTIMATIVA NÃO VERIFICADA e favorável ao caso: cerca de 3 vezes o preço do peixe inteiro. A pesquisa não achou preço de corte. VALIDAR antes de qualquer gasto", "brl2", True),
        ("preco_file", "Preço de venda do filé sem espinha (atacado)", "R$/kg", 58.0, "ESTIMATIVA NÃO VERIFICADA: cerca de 5 vezes o preço do peixe inteiro", "brl2", True),
        ("frac_sub", "Cabeça e espinhaço vendidos (parte do peso do peixe)", "%", 0.12, "ESTIMATIVA: a cabeça pesa perto de 20% do peixe; nem tudo se vende", "pct"),
        ("preco_sub", "Preço da cabeça e do espinhaço", "R$/kg", 5.0, "ESTIMATIVA", "brl2"),
    ],
    receitas=[
        ("Banda e costela de tambaqui a vácuo", "kg/mês", "={peixe_mes}*{frac_banda}*{rend_banda}", "={preco_banda}"),
        ("Filé de tambaqui sem espinha", "kg/mês", "={peixe_mes}*(1-{frac_banda})*{rend_file}", "={preco_file}"),
        ("Cabeça e espinhaço para caldo", "kg/mês", "={peixe_mes}*{frac_sub}", "={preco_sub}"),
    ],
    cvar=[
        ("Tambaqui inteiro para banda e costela", "vol1", "={custo_peixe}/{rend_banda}", 1, "Peixe posto na planta dividido pelo rendimento: R$ 20,00 por kg de corte"),
        ("Tambaqui inteiro para filé sem espinha", "vol2", "={custo_peixe}/{rend_file}", 1, "Peixe posto na planta dividido pelo rendimento: R$ 34,29 por kg de filé"),
        ("Embalagens a vácuo, etiquetas e caixas", "rec", 0.035, 1, "ESTIMATIVA: cerca de R$ 1,30 por kg de produto"),
        ("Verba de promoção e comissão de venda", "rec", 0.02, 0, "ESTIMATIVA: redes cobram verba de entrada e de promoção"),
        ("Perdas, devoluções e inadimplência", "rec", 0.015, 0, "ESTIMATIVA: produto perecível"),
    ],
    fixos=[
        ("Aluguel do galpão (400 m²)", 5200, 1, "ESTIMATIVA: R$ 13 por m²"),
        ("Energia elétrica (câmaras, túnel, gelo e climatização)", 11000, 7, "ESTIMATIVA: 11 mil kWh por mês a R$ 1,00 por kWh (tarifa do dossiê)"),
        ("Água, tratamento de efluentes e destinação de resíduos", 3000, 7, "ESTIMATIVA"),
        ("Veterinário responsável técnico (meio período)", 4500, 5, "ESTIMATIVA"),
        ("Análises de laboratório e taxas de inspeção", 1800, 7, "ESTIMATIVA"),
        ("Contabilidade, sistema de gestão e telefonia", 3000, 1, ""),
        ("Manutenção das câmaras e dos equipamentos", 3500, 7, "ESTIMATIVA: cerca de 6% do valor dos equipamentos ao ano"),
        ("Combustível e manutenção do utilitário de entregas", 2800, 7, "Diesel a R$ 7,50 por litro"),
        ("Seguros (planta, estoque e veículo)", 1800, 6, "ESTIMATIVA"),
        ("Marketing, degustações e promotor de vendas", 3000, 7, ""),
        ("Uniformes, equipamentos de proteção e material de higienização", 2500, 6, ""),
    ],
    tributos=dict(regime=2, aliq_receita=0.03, irpj_csll=0.0228,
                  nota="ESTIMATIVA NÃO VERIFICADA: Lucro Presumido. Peixe fresco, congelado e em filé tem PIS e Cofins com alíquota zero (Lei 10.925/2004, a confirmar); o caso "
                       "supõe 3% de ICMS efetivo, porque o tratamento do tambaqui de cativeiro em Rondônia não foi confirmado, mais 2,28% de imposto de renda e "
                       "contribuição social. No Simples (Anexo II) a carga passaria de 11% da receita e o caso ficaria negativo. Em troca, os encargos da folha sobem "
                       "para 68%. Confirmar com contador antes de qualquer decisão."),
    ncg=dict(pmr=28, pme=12, pmp=7, nota="Redes pagam em 30 dias e restaurantes em 7 a 14; produto congelado e embalagens: 12 dias de estoque; o piscicultor recebe em "
                                         "até 7 dias (dossiê: compra à vista, venda a 30 dias)."),
    maturacao=dict(inicio=7, meses=18, nivel_inicial=0.15, crescimento=(1.0, 1.0, 1.0),
                   nota="Seis meses de projeto, obra, montagem e registro na inspeção antes da primeira venda. Entrar em redes e restaurantes leva tempo: 18 meses até "
                        "600 kg por dia. Sem crescimento nos anos 3 a 5: nada na pesquisa sustenta um mercado maior. O capital de giro cobre só os 24 primeiros meses, "
                        "porque o caso não se sustenta depois disso."),
    sazonalidade=[0.95, 1.00, 1.25, 1.20, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95],
    cenarios=dict(
        P=dict(vol=0.70, preco=0.90, cvar=1.06, fixo=1.06, capex=1.20, atraso=6, dur=1.5),
        O=dict(vol=1.20, preco=1.08, cvar=0.95, fixo=1.0, capex=1.0, atraso=0, dur=0.85),
        justificativa="Mercado não testado e preço sem nenhuma evidência. O pessimista usa banda e costela a R$ 31,50, volume de 420 kg por dia, peixe 6% mais caro "
                      "(perto de R$ 12,15 ao produtor, dentro da faixa de 2024), obra 20% acima e seis meses de atraso no registro sanitário. O otimista usa "
                      "R$ 37,80, 720 kg por dia e peixe 5% mais barato.",
    ),
    implantacao=dict(
        etapas="Antes de tudo: pesquisa de preço com 10 compradores de redes e 20 restaurantes e visita às três plantas do estado (4 a 6 semanas, custo baixo). "
               "Meses 0 a 2: projeto sanitário e ambiental, contrato do galpão, pedido do FNO. Meses 2 a 5: obra e montagem. Meses 5 e 6: vistoria, registro, "
               "contratação e treinamento. Mês 7: primeiras vendas. Com os preços estimados o caso NÃO É ATRATIVO: só empata na maturidade e pede R$ 1,86 milhão de capital "
               "próprio, mais que o R$ 1 milhão do grupo, mesmo com 60% da obra e dos equipamentos no FNO. Só seguir se a pesquisa de preço mudar essa conta.",
        prazo="Seis a nove meses entre a decisão e a primeira nota fiscal. O registro na inspeção e a licença ambiental são o gargalo e podem atrasar a obra pronta.",
        primeiros_clientes="Dez restaurantes de peixe e duas peixarias com entrega duas vezes por semana; depois uma rede local de supermercados com degustação em loja. "
                           "Contrato de fornecimento com três piscicultores do Vale do Jamari para garantir peixe de 2,5 a 3 kg toda semana.",
        parcerias="Associação de criadores de Ariquemes (fornecimento e selo de origem), Idaron e Sebrae (registro e boas práticas), Banco da Amazônia (FNO) e "
                  "uma das plantas existentes para a fase de teste por encomenda.",
        mvp="Marca própria com produção por encomenda em planta existente e um utilitário refrigerado: R$ 180 mil e seis meses. Critério de parada: preço médio "
            "abaixo de R$ 35 por kg de banda e costela ou menos de 2 t de cortes por mês ao fim do teste. Nesse caso o negócio não é atrativo e a planta não deve "
            "ser construída.",
    ),
    riscos=[
        ("Preço de venda abaixo de R$ 35 por kg (ponto em que o caso apenas empata)", "Pesquisa de preço e teste com marca própria antes da obra; vender direto a "
                                                                                    "restaurantes, que pagam mais que as redes"),
        ("O capital próprio de R$ 1,86 milhão não cabe no R$ 1 milhão do grupo, mesmo com FNO (dossiê: R$ 1,5 a 3 milhões)",
         "Fase de teste sem planta; buscar sócio do setor ou arrendar planta ociosa em vez de construir"),
        ("Alta do tambaqui ao produtor (variou de R$ 9,50 a R$ 12,50 em três anos)", "Contratos com piscicultores com preço atrelado ao de venda; congelar estoque na safra"),
        ("Falha de frio ou de energia com perda de lote", "Gerador, sensores com alarme, seguro de estoque e manutenção preventiva das câmaras"),
        ("Atraso do registro sanitário ou da licença ambiental", "Aprovar o projeto antes da obra; consultor de inspeção e veterinário desde o projeto"),
        ("Regime tributário diferente do suposto (ICMS e benefícios do pescado não confirmados)", "Parecer de contador e dos advogados do grupo antes de assinar o galpão"),
        ("Hábito de comprar peixe inteiro e fresco na feira", "Focar em restaurantes e em quem paga pela praticidade; filé sem espinha como produto de entrada"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=4, logistica=5, tecnologia=3, nota="Inspeção sanitária, licença ambiental com efluentes, veterinário responsável e cadeia fria completa."),
        risco=dict(mercado=4, preco=4, regulatorio=3, execucao=4, concentracao=3,
                   nota="Preço de venda sem evidência, matéria-prima volátil, produto perecível e poucas redes compradoras."),
        escalabilidade=dict(replicabilidade=2, mercado=4, independencia=3,
                            nota="Crescer exige nova planta ou inspeção federal; o mercado fora do estado existe, mas já é atendido por frigoríficos maiores."),
        aderencia=dict(engenharia=3, juridico=3, financas=4, dados_ia=2, gestao=4,
                       nota="Engenharia ajuda na obra e no frio, advocacia no registro e nos tributos, finanças no rendimento por lote; falta experiência no setor."),
    ),
)
