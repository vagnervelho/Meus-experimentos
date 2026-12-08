# -*- coding: utf-8 -*-
"""BC27 — Locação de máquinas pesadas com operador. Dossiê: pesquisa/06_saneamento_construcao_locacao.md, seção 5."""

CASO = dict(
    cod="BC27", aba="BC27_Maquinas_Pesadas",
    nome="Locação de máquinas pesadas com operador (2 retroescavadeiras e 1 caminhão basculante usados)",
    segmento="Construção e locação",
    resumo="Frota pequena de máquinas usadas alugada por hora, com operador e diesel, a construtoras, produtores rurais e prefeituras.",
    descricao=dict(
        modelo="A empresa compra duas retroescavadeiras e um caminhão basculante usados e vende horas de máquina com operador e diesel incluídos: R$ 210 por hora "
               "de retroescavadeira e R$ 200 por hora de caminhão no caso-base. O ganho é a diferença entre a hora vendida e o custo de diesel, operador e "
               "manutenção. Tudo depende das horas vendidas na seca, de maio a outubro: na chuva a máquina para e o operador continua na folha.",
        problema="Construtoras pequenas, loteadores e produtores rurais precisam de máquina por dias ou semanas para valas, fundações, limpeza de terreno, estradas "
                 "internas, bebedouros e tanques. Não compensa comprar um equipamento de R$ 250 mil a R$ 500 mil para usar pouco. Quem aluga reclama de máquina "
                 "que quebra e de operador que falta.",
        publico="35 empresas de terraplenagem e 1.011 de construção em Porto Velho (IBGE, 2024); produtores de soja, que passaram de 7.600 hectares em 2016 para "
                "55.368 em 2025 no município; pecuaristas (rebanho de 1,68 milhão de cabeças) e piscicultores; prefeituras e órgãos estaduais, por licitação.",
        produtos="Hora de retroescavadeira com operador (R$ 210); hora de caminhão basculante de 6 m³ com motorista (R$ 200); diária ou empreitada fechada para "
                 "serviços pequenos, como vala, limpeza de lote e cascalhamento de acesso. Transporte da máquina em prancha cobrado à parte fora da cidade.",
        diferenciais="Poucos. Controle de horas por rastreador com horímetro, medição transparente para o cliente, manutenção preventiva e contratos com mínimo de "
                     "horas redigidos pelos advogados do grupo. O engenheiro ajuda em licitações e em pequenas empreitadas. Nada disso muda o essencial: hora de "
                     "máquina é produto de preço.",
        expansao="Só faz sentido como frota de apoio de outro negócio do grupo (obras, estruturas metálicas, saneamento): a máquina trabalha para dentro nos meses "
                 "fracos. Se as horas passarem de 150 por máquina por mês durante dois anos, comprar uma escavadeira hidráulica usada com financiamento.",
    ),
    mercado=dict(
        porque_pvh="A soja no norte de Rondônia chegou a 269.689 hectares e pede abertura de áreas, estradas internas e armazéns. A construção urbana é pequena "
                   "(2,2% dos ocupados do município). O ponto contra: as prefeituras compram frota própria. Pimenta Bueno abriu pregão de R$ 10,05 milhões para "
                   "máquinas pesadas em 2026 e a secretaria de agricultura de Porto Velho formalizou compra em 2024.",
        demanda="Não há medida de horas contratadas na cidade: atas municipais de hora-máquina não foram encontradas. O caso assume 125 horas por mês por "
                "retroescavadeira e 120 do caminhão, na média do ano: perto de 160 horas na seca e 90 na chuva. O dossiê usa 110 horas como referência e 160 como "
                "teto. A receita madura é de R$ 0,9 milhão por ano. ESTIMATIVA sem base local.",
        clientes="Empreiteiras e construtoras contratam por hora ou diária e pagam em 30 dias. Produtores rurais contratam por empreitada na seca. Prefeituras e o "
                 "departamento estadual de estradas (DER-RO) contratam por ata de registro de preços, pelo menor preço, e pagam em 60 a 90 dias.",
        concorrentes="Nenhum nome foi identificado na pesquisa (confirmar em campo). Há 35 empresas de terraplenagem com 244 pessoas e 45 locadoras de máquinas em "
                     "Porto Velho (IBGE, 2024), além de proprietários que operam a própria máquina e cobram menos porque não têm folha nem escritório.",
        barreiras="Capital (cada máquina usada custa R$ 250 mil ou mais), operadores habilitados e experientes, registro no conselho de engenharia (CREA-RO) para "
                  "terraplenagem e atestados técnicos para licitar, que uma empresa nova não tem.",
        riscos_comerciais="No cenário base o negócio paga os custos, mas não devolve o capital em cinco anos: o ponto de equilíbrio fica perto de 100 horas por máquina por mês, na média do ano. O preço "
                          "privado local não foi confirmado (R$ 200 a R$ 250 por hora é hipótese do dossiê). As chuvas de novembro a abril derrubam as horas e o "
                          "setor público atrasa pagamento.",
    ),
    fontes=[
        ("IBGE, cadastro de empresas 2024: 35 empresas de terraplenagem (244 pessoas, salário médio de R$ 3.824) e 45 locadoras de máquinas para construção em Porto Velho",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Tabela federal de custos rodoviários (SICRO), abr/2026: retroescavadeira de pneus a R$ 152,56 por hora produtiva e R$ 78,05 parada; basculante de 14 m³ a "
         "R$ 315,99. É custo, sem lucro, e o valor de Rondônia não ficou visível",
         "https://orcamentor.com/sicro/equipamentos/E9526/", "média"),
        ("DER-RO, tabela de preços de obras rodoviárias de abril de 2022: basculante de 6 m³ a R$ 191,67 por hora; escavadeira de 1,56 m³ a R$ 340,41",
         "https://rondonia.ro.gov.br/wp-content/uploads/2022/08/TABELA-REFERENCIAL-DE-PRECOS-REGIONAIS-DE-OBRAS-RODOVIARIAS-DER-RO-ABRIL-2022.pdf", "média"),
        ("DER-RO, tabela de abril de 2026: existe, mas os valores não foram lidos. Abrir antes da decisão",
         "https://rondonia.ro.gov.br/wp-content/uploads/2026/09/TABELA-REFERENCIAL-DE-PRECOS-REGIONAIS-DE-OBRAS-RODOVIARIAS-DERRO-ABRIL2026.pdf", "baixa"),
        ("MF Rural, anúncios de 2026: retroescavadeira Case 580N 4x4 usada, ano 2023, de R$ 250 mil a R$ 275 mil (preço pedido)",
         "https://www.mfrural.com.br/busca/retroescavadeira-retroescavadeira", "média"),
        ("Prefeitura de Pimenta Bueno: pregão de R$ 10,05 milhões para compra de máquinas pesadas (2026)",
         "https://atlaspublico.com.br/noticias/prefeitura-de-pimenta-bueno-ro-abre-pregao-eletronico-para-52856", "média"),
        ("Secretaria de agricultura de Porto Velho: formalização de compra de máquinas (out/2024)",
         "https://anexos.portovelho.ro.gov.br/compras/7714/23003/1DOCUMENTODEFORMALIZACAODADEMANDA18.10.2024.pdf", "média"),
        ("Dossiê de pesquisa do estudo (seção 5): conta por máquina com 110 e 160 horas, soja e rebanho (IBGE) e lacunas", "", "média"),
    ],
    operacao=dict(
        estrutura="Terreno alugado de 600 m² com cobertura simples para guardar as máquinas, o tanque de diesel e as ferramentas (R$ 1.500 por mês). Sem escritório: "
                  "a gestão é feita por celular e pelo painel dos rastreadores.",
        equipamentos="Duas retroescavadeiras 4x4 usadas, ano 2023 (R$ 250 mil cada, piso dos anúncios), um caminhão basculante toco usado de 6 m³ (R$ 230 mil, "
                     "estimativa), tanque de diesel de 1.000 litros com bomba e ferramentas. O transporte entre obras é feito em prancha de terceiros. O caso financia 30% do "
                     "investimento fixo para o capital próprio ficar abaixo de R$ 1 milhão.",
        sistemas="Rastreador com horímetro em cada máquina, registro de horas assinado pelo cliente no celular, custo por hora e por máquina e alerta de manutenção "
                 "por horas trabalhadas. São dados simples, mas mostram qual cliente e qual serviço dão margem.",
        fornecedores="Revendas e anúncios do Centro-Sul para as máquinas (frete até Porto Velho não cotado), distribuidor de diesel com entrega no pátio, oficina "
                     "de máquinas pesadas, mecânico volante e transportador com prancha.",
        papel_socios="Um sócio em 40% do tempo vende horas, programa as máquinas, redige os contratos e cobra. Um engenheiro em 10% do tempo responde pelo registro "
                     "no CREA-RO, pelas medições e pelas licitações.",
        especialistas="Dois operadores de retroescavadeira experientes (R$ 3.200 por mês; a faixa local estimada vai de R$ 2.800 a R$ 4.000) e um motorista de "
                      "caminhão (R$ 2.780). Mecânico de máquinas pesadas terceirizado por chamada.",
        complexidade="Média. A técnica é simples, mas máquina usada quebra, operador bom é disputado e a chuva para o serviço por meses. A margem some com poucas "
                     "horas a menos por mês.",
    ),
    pessoal=[
        ("Operador de retroescavadeira", "={retros}", 3200, 2, "Dossiê 09: R$ 2.800 a R$ 4.000 (não verificado). Fica na folha também na chuva"),
        ("Motorista do caminhão basculante", 1, 2780, 2, "Dossiê 09: motorista de caminhão em RO (CAGED, mar/2026)"),
    ],
    socios=[
        ("Gestão, vendas de horas e programação das máquinas", 1, 8000, 0.4, 1, "40% do tempo"),
        ("Engenheiro responsável técnico e licitações", 1, 9700, 0.1, 1, "10% do tempo"),
    ],
    encargos=0.61, beneficio=500, encargo_prolabore=0.20,
    investimento=[
        ("Equipamentos e máquinas", "Retroescavadeiras 4x4 usadas, ano 2023 (2 unidades)", "={retros}*{compra_retro}", 0, 8, 0.50,
         "MF Rural 2026: R$ 250 mil a R$ 275 mil (preço pedido). Revenda: máquinas de 2013 ainda são anunciadas por R$ 150 mil"),
        ("Veículos", "Caminhão basculante toco usado (6 m³)", "={compra_basc}", 0, 7, 0.50,
         "ESTIMATIVA: caminhão de 8 a 10 anos; o chassi toco zero km custa cerca de R$ 396 mil sem a caçamba. O dossiê usa R$ 300 mil (não verificado)"),
        ("Equipamentos e máquinas", "Frete das três máquinas até Porto Velho", "=({retros}+1)*{frete_maq}", 0, 8, 0.0, "ESTIMATIVA: nenhum frete foi cotado"),
        ("Equipamentos e máquinas", "Tanque de diesel de 1.000 L com bomba, ferramentas e caçambas extras", 15000, 0, 8, 0.20, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Rastreadores com horímetro e painel de horas", 5000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, registro no CREA-RO, laudo e revisão de entrada das máquinas, treinamento dos operadores", 14000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Material comercial e visitas a empreiteiras e fazendas", 4000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=140000, contingencia_pct=0.10, fin_pct=0.30,
    mvp=dict(valor=330000, texto="Uma retroescavadeira usada com um operador durante uma seca inteira (maio a outubro). Se a máquina não vender 150 horas por mês "
                               "de junho a setembro a R$ 200 ou mais por hora, vender o equipamento e encerrar: máquina usada tem mercado e a perda fica limitada."),
    drivers=[
        ("retros", "Retroescavadeiras na frota", "máquinas", 2, "Dimensionado pelo capital", "idx", False),
        ("h_retro", "Horas vendidas por retroescavadeira por mês (média do ano)", "horas", 125, "Dossiê: 110 de referência e 160 de teto. Equivale a 160 na seca e 90 na chuva", "int", True),
        ("preco_retro", "Preço da hora de retroescavadeira com operador e diesel", "R$/hora", 210.0,
         "ESTIMATIVA: 70% privado a R$ 220 (faixa do dossiê: 200 a 250, não verificada) e 30% público a R$ 183 (custo SICRO de R$ 152,56 + 20%). VALIDAR", "brl2", True),
        ("h_basc", "Horas vendidas do caminhão basculante por mês (média do ano)", "horas", 120, "ESTIMATIVA: acompanha as retroescavadeiras", "int", True),
        ("preco_basc", "Preço da hora do caminhão basculante de 6 m³ com motorista", "R$/hora", 200.0,
         "ESTIMATIVA: custo do DER-RO de abril de 2022 era R$ 191,67, sem correção nem lucro. Sem preço privado local", "brl2", False),
        ("diesel_l", "Preço do diesel S10 em Porto Velho", "R$/litro", 7.50, "Dossiê 09: R$ 7,25 a R$ 7,80", "brl2", False),
        ("cons_retro", "Consumo da retroescavadeira", "litros/hora", 7.0, "Dossiê", "num", False),
        ("cons_basc", "Consumo do caminhão basculante", "litros/hora", 8.0, "ESTIMATIVA", "num", False),
        ("manut_retro", "Manutenção, pneus e peças da retroescavadeira", "R$/hora", 28.0, "Dossiê: R$ 25; somados R$ 3 por ser máquina usada", "brl2", False),
        ("manut_basc", "Manutenção e pneus do caminhão", "R$/hora", 22.0, "ESTIMATIVA", "brl2", False),
        ("compra_retro", "Preço de uma retroescavadeira usada, ano 2023", "R$", 250000, "MF Rural 2026: piso da faixa de R$ 250 mil a R$ 275 mil", "brl", False),
        ("compra_basc", "Preço do caminhão basculante usado", "R$", 230000, "ESTIMATIVA", "brl", False),
        ("frete_maq", "Frete de cada máquina até Porto Velho", "R$", 7000, "ESTIMATIVA", "brl", False),
        ("h_seca", "Horas por retroescavadeira no pico da seca, julho e agosto (derivado)", "horas", "={h_retro}*1.4", "Um turno cheio tem 176 horas por mês", "int"),
        ("h_total", "Horas vendidas por mês, três máquinas (derivado)", "horas", "={retros}*{h_retro}+{h_basc}", "", "int"),
    ],
    receitas=[
        ("Horas de retroescavadeira com operador", "horas/mês", "={retros}*{h_retro}", "={preco_retro}"),
        ("Horas de caminhão basculante com motorista", "horas/mês", "={h_basc}", "={preco_basc}"),
    ],
    cvar=[
        ("Diesel das retroescavadeiras", "vol1", "={cons_retro}*{diesel_l}", 1, "Dossiê: 7 litros por hora a R$ 7,50"),
        ("Manutenção, pneus e peças das retroescavadeiras", "vol1", "={manut_retro}", 0, "Dossiê: R$ 25 por hora + folga para máquina usada"),
        ("Diesel do caminhão basculante", "vol2", "={cons_basc}*{diesel_l}", 1, "ESTIMATIVA: 8 litros por hora"),
        ("Manutenção e pneus do caminhão", "vol2", "={manut_basc}", 0, "ESTIMATIVA"),
        ("Transporte das retroescavadeiras em prancha de terceiros", "rec1", 0.04, 0, "ESTIMATIVA: parte dos R$ 1,8 mil por máquina por mês do dossiê (transporte e seguro)"),
        ("Inadimplência e horas glosadas", "rec", 0.015, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Seguro das máquinas e do caminhão", 2100, 1, "Dossiê 09: 2,5% a 5% do valor ao ano; usado 3,5% sobre R$ 730 mil"),
        ("Terreno alugado de 600 m² com cobertura simples", 1500, 1, "Dossiê: R$ 2,50 por m² por mês"),
        ("Contabilidade, rastreadores e telefonia", 1600, 1, "ESTIMATIVA"),
        ("Veículo de apoio: quilometragem paga ao sócio e abastecimento em campo", 1500, 2, "ESTIMATIVA: 1.300 km por mês"),
        ("Licenciamento, imposto do caminhão e taxas do CREA", 500, 1, "ESTIMATIVA: valor anual dividido por 12"),
        ("Prospecção e material comercial", 500, 1, "ESTIMATIVA"),
        ("Equipamentos de proteção, exames e treinamento dos operadores", 400, 2, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=4, aliq_excesso=0.17,
                  nota="Máquina com operador em obra é serviço de terraplenagem: Simples Nacional, Anexo IV (construção), com contribuição patronal fora da guia. "
                       "Por isso os encargos são de 61% sobre salários e 20% sobre o pró-labore, como no dossiê. Com R$ 0,9 milhão por ano a alíquota fica perto de 9,5%."),
    ncg=dict(pmr=40, pme=10, pmp=10, nota="Cliente privado paga em 30 dias; a parte pública, em 60 a 90. Diesel e peças: 10 dias de estoque."),
    maturacao=dict(inicio=3, meses=12, nivel_inicial=0.45, crescimento=(1.0, 1.04, 1.08),
                   nota="Meses 1 e 2 (março e abril): compra, frete e revisão das máquinas. O mês 3 é maio, início da seca. A carteira leva 12 meses para "
                        "encher. Nos anos 4 e 5 as horas sobem para 130 e 135, com sábados na seca."),
    sazonalidade=[0.60, 0.60, 0.70, 0.85, 1.10, 1.30, 1.40, 1.40, 1.35, 1.15, 0.85, 0.70],
    cenarios=dict(
        P=dict(vol=0.75, preco=0.93, cvar=1.08, fixo=1.06, capex=1.12, atraso=4, dur=1.4),
        O=dict(vol=1.18, preco=1.07, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.85),
        justificativa="O que decide são as horas vendidas na seca. O pessimista vende 94 horas por máquina por mês a R$ 195, perto do preço de contrato público, e "
                      "perde a primeira seca por atraso de 4 meses. O otimista vende 147 horas a R$ 225, o patamar em que o dossiê diz que o retorno aparece. "
                      "No pessimista o diesel e a manutenção custam 8% a mais, como acontece com máquina usada.",
    ),
    implantacao=dict(
        etapas="Mês 0: cotar a hora de máquina com 10 clientes, comprar as máquinas com laudo de mecânico, abrir a empresa e registrar no CREA-RO. Meses 1 e 2 "
               "(março e abril): frete, revisão de entrada, contratação dos operadores e visitas a empreiteiras e fazendas. Mês 3 (maio): início da seca e das "
               "primeiras horas vendidas.",
        prazo="De 60 a 90 dias entre a decisão e a primeira hora faturada. O que demora é achar máquina usada boa e trazê-la até Porto Velho. Perder o início "
              "da seca compromete o primeiro ano.",
        primeiros_clientes="Oferecer as máquinas como reforço às empresas de terraplenagem e às construtoras na seca, com contrato de mínimo de horas. Visitar "
                           "fazendas de soja e de gado do eixo da BR-364 antes de maio. Cadastro nos portais de compras para as atas municipais.",
        parcerias="Empresas de terraplenagem (subcontratação), lojas agropecuárias e escritórios de projeto rural (indicação), transportador com prancha e "
                  "oficina de máquinas pesadas.",
        mvp="Uma retroescavadeira usada com um operador por uma seca: R$ 330 mil. Se não vender 150 horas por mês de junho a setembro a R$ 200 ou mais, "
            "vender a máquina e encerrar.",
    ),
    riscos=[
        ("Poucas horas vendidas na seca (o caso empata perto de 100 horas por máquina por mês, na média do ano)", "Contrato com mínimo de horas, subcontratação para empresas de terraplenagem e começar com uma máquina só"),
        ("Chuvas de novembro a abril param o serviço e a folha continua", "Serviços urbanos nesses meses (valas, limpeza de lotes), férias e banco de horas dos operadores na chuva, manutenção pesada na entressafra"),
        ("Quebra de máquina usada no meio da seca", "Laudo de mecânico antes da compra, revisão de entrada, manutenção preventiva pelo horímetro e reserva de R$ 28 por hora"),
        ("Atraso de pagamento do setor público", "Limitar o setor público a 30% da receita e medir o cliente privado a cada 15 dias"),
        ("Concorrência de proprietários que operam a própria máquina e de frotas das prefeituras", "Vender disponibilidade, medição por rastreador e nota fiscal a empresas; não disputar preço em serviço simples"),
        ("Acidente com máquina ou rompimento de rede enterrada", "Operadores treinados, seguro de responsabilidade civil e consulta de interferências antes de escavar"),
        ("Crédito para máquina usada não sai, ou sai acima dos 10% ao ano do modelo", "Consultar o banco antes da compra; sem crédito, começar com duas máquinas e capital próprio de cerca de R$ 700 mil"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=2, logistica=4, tecnologia=2, nota="Registro no CREA e atestados para licitar; máquinas pesadas em campo, prancha, diesel e chuva."),
        risco=dict(mercado=4, preco=4, regulatorio=2, execucao=4, concentracao=3,
                   nota="Horas dependem do clima e de poucos contratantes; preço local não confirmado; máquina usada quebra."),
        escalabilidade=dict(replicabilidade=2, mercado=3, independencia=3,
                            nota="Cada máquina a mais custa R$ 250 mil ou mais e depende de operador experiente."),
        aderencia=dict(engenharia=3, juridico=2, financas=3, dados_ia=2, gestao=3,
                       nota="Engenharia e contratos ajudam em licitações e medições, mas o negócio é de preço e de horas vendidas."),
    ),
)
