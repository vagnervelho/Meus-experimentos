# -*- coding: utf-8 -*-
"""BC14 — Pulverização agrícola com drones (soja, milho e pastagem). Dossiê: pesquisa/02_servicos_ao_produtor.md, seção 1."""

CASO = dict(
    cod="BC14", aba="BC14_Pulverizacao_Drones",
    nome="Pulverização agrícola com drones (1 equipe com 2 drones, 17.600 ha por ano)",
    segmento="Serviços ao agronegócio",
    resumo="Aplicação de defensivos em soja e milho, herbicida em pasto e semeadura com dois drones, cobrada por hectare. "
           "A R$ 45 por hectare não se sustenta: não atrativo sozinho.",
    descricao=dict(
        modelo="O produtor paga por hectare aplicado (R$ 45 no caso-base). A empresa leva ao talhão dois drones de 40 litros, gerador, misturador de calda e uma "
               "equipe de três pessoas, e entrega o relatório da aplicação assinado por agrônomo. A equipe faz cerca de 160 hectares por dia e trabalha 110 dias "
               "por ano, o que dá 17.600 hectares. O ganho vem de manter os drones voando: dia parado por chuva, fumaça ou falta de cliente não volta.",
        problema="A soja do norte de Rondônia recebe cerca de cinco aplicações por safra, muitas com o solo encharcado, quando o pulverizador de arrasto atola e amassa "
                 "a lavoura. Em pastagem, a planta invasora aparece em manchas e em relevo onde o trator não entra. O avião agrícola não compensa em áreas pequenas "
                 "e médias. O drone resolve esses casos, mas quase não há oferta local de serviço formal, com registro e agrônomo.",
        publico="Produtores de soja e milho do Norte-7 (Porto Velho, Candeias do Jamari, Itapuã do Oeste, Alto Paraíso, Rio Crespo, Cujubim e Ariquemes), que plantaram "
                "226.782 ha de soja e 121.282 ha de milho em 2025 (IBGE). Pecuaristas da região: só Porto Velho tinha 297 mil ha de pasto plantado em 2017. O alvo são "
                "propriedades de 200 a 2.000 ha, grandes o bastante para pagar o serviço e pequenas demais para ter avião ou equipe própria de drone.",
        produtos="Aplicação de fungicida, inseticida e dessecante em soja e milho; herbicida localizado em pastagem; semeadura a lanço de capim e de plantas de cobertura "
                 "sobre a soja antes da colheita. Tudo a R$ 45 por hectare, com receituário, relatório de voo e mapa da área aplicada. O preço é hipótese: a pesquisa não "
                 "achou preço praticado em Rondônia (faixa nacional de R$ 25 a R$ 80).",
        diferenciais="Operação regular em um mercado em que a Idaron (agência de defesa agropecuária de Rondônia) já alertou para drones sem registro e operadores sem "
                     "curso: registro no Ministério da Agricultura, agrônomo responsável, seguro e contrato redigido pelos advogados do grupo. Agenda e rotas "
                     "planejadas com dados de clima e relatório digital por talhão. São vantagens de gestão, não de técnica: um concorrente com R$ 400 mil monta "
                     "a mesma equipe.",
        expansao="Segunda equipe (cerca de R$ 390 mil) só depois de duas safras com agenda cheia e preço acima de R$ 45 por hectare. O caminho mais sensato é ser uma "
                 "linha de uma empresa de serviços agronômicos, junto com amostragem de solo (BC15) e calcário (BC16), que usam a mesma caminhonete e a mesma "
                 "carteira de clientes na seca, quando o drone fica parado.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho é o segundo município de soja de Rondônia (55.368 ha em 2025, contra 7.200 ha em 2015) e o Norte-7 soma um terço da soja do estado. "
                   "Chove muito de novembro a abril, justo na época das aplicações, o que favorece o drone sobre a máquina de arrasto. O setor formal de apoio à "
                   "agricultura na cidade é mínimo: 16 empresas com 30 pessoas (IBGE, 2024).",
        demanda="ESTIMATIVA do dossiê: 226.782 ha de soja × 5 aplicações + 121.282 ha de milho × 2,5 = 1,44 milhão de hectares-aplicação por ano no Norte-7. Se os "
                "drones ficarem com 5% a 10%, são 72 mil a 144 mil ha por ano para todos os prestadores. O caso assume 17.600 ha, um quarto deles em pastagem e "
                "semeadura: 1,2% das aplicações da região, mas 9% a 18% da fatia dos drones em lavoura. É participação alta para um entrante, e o número de "
                "aplicações por safra é estimativa não verificada.",
        clientes="Produtores médios de grãos e pecuaristas. Decidem por preço por hectare, por disponibilidade no dia certo e pela confiança de que a aplicação não vai "
                 "causar deriva. Pagam em 30 dias; parte pede prazo até a colheita, o que o caso não concede. O crédito rural financiou R$ 18,1 milhões em drones em Rondônia de 2023 a "
                 "novembro de 2026: parte dos clientes vira dona do próprio drone.",
        concorrentes="Nenhum prestador com nome foi identificado em Porto Velho ou Ariquemes (confirmar em campo e na Idaron). O dossiê achou a Ascenergy, de Porto "
                     "Velho, que importa e vende drones agrícolas (fornecedora, não prestadora), e um anúncio de serviço em Cujubim, sem nome do anunciante. Concorrem "
                     "também o avião agrícola, o pulverizador do próprio produtor, o drone próprio e operadores informais. A defesa é preço em linha com o mercado, "
                     "agenda cumprida e documentação em ordem.",
        barreiras="Registro do operador no Ministério da Agricultura (sistema SIPEAGRO), cadastro do drone na ANAC e cadastro na Idaron; curso de aplicador "
                  "aeroagrícola remoto para os pilotos; agrônomo responsável técnico e receituário para cada aplicação (exigência citada de memória no dossiê: "
                  "conferir); seguro de responsabilidade civil. A barreira de capital é baixa, e por isso a concorrência cresce rápido.",
        riscos_comerciais="O preço local não foi confirmado: o dossiê calcula prejuízo abaixo de R$ 39 por hectare antes de pagar sócio, e neste modelo, com pró-labore e "
                          "imposto completo, R$ 45 ainda não devolve o capital. O preço tende a cair quando o equipamento barateia e entram operadores. O bom cliente "
                          "compra o próprio drone. A janela de trabalho coincide com a chuva, e de junho a setembro quase não há serviço.",
    ),
    fontes=[
        ("IBGE, Produção Agrícola Municipal 2025: 226.782 ha de soja e 121.282 ha de milho no Norte-7; 55.368 ha de soja em Porto Velho",
         "https://apisidra.ibge.gov.br/values/t/5457/n6/in%20n3%2011/v/8331,214,215/p/2015,2020,2023,2024,2025/c782/40124?formato=json", "alta"),
        ("Banco Central, SICOR: crédito rural financiou R$ 1,6 mi (2023), R$ 3,7 mi (2024), R$ 5,7 mi (2025) e R$ 7,0 mi (jan-nov/2026) em drones em Rondônia",
         "https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272025%27", "alta"),
        ("Pickdrones (site de comércio de drones): serviço de R$ 25 a R$ 80 por hectare no Brasil em 2026; 15 ha por hora com drone de 40 litros",
         "https://pickdrones.com/pt/custo-pulverizacao-drone-por-hectare/", "média"),
        ("Pickdrones, guia de março de 2026: DJI Agras T50 por cerca de R$ 135 mil, kit completo 20% a 30% acima",
         "https://pickdrones.com/pt/drone-agricola-brasil-guia/", "média"),
        ("Ministério da Agricultura: lista de documentos para registro de operadores de drones no SIPEAGRO (versão de 16/04/2026)",
         "https://www.gov.br/agricultura/pt-br/assuntos/insumos-agropecuarios/aviacao-agricola/registro/listadedocumentospararegistronosipeagroarpdronesv16042026.pdf", "alta"),
        ("Idaron alerta para uso irregular de drones agrícolas em Rondônia (equipamento sem registro, operador sem curso)",
         "https://pickdrones.com/pt/idaron-drones-agricolas-irregulares-agrocom/", "média"),
        ("Ascenergy, de Porto Velho, importa e vende drones agrícolas (fornecedora de equipamento)",
         "https://anba.com.br/en/ascenergy-sells-brazils-largest-drone-for-agriculture", "média"),
        ("MF Rural: anúncio de pulverização aérea com drone em Cujubim (RO), anunciante não identificado",
         "https://www.mfrural.com.br/detalhe/639022/pulverizacao-aerea-via-drone", "baixa"),
        ("Revista Cultivar: outra faixa de preço, de R$ 100 a R$ 400 por hectare, sem data (mostra a incerteza do preço)",
         "https://revistacultivar.com.br/index.php/noticias/drones-avancam-na-pulverizacao-agricola-no-brasil", "baixa"),
        ("Dossiê de pesquisa do estudo (02, seção 1): conta por equipe, ponto de equilíbrio de R$ 39/ha e lacunas", "", "média"),
    ],
    operacao=dict(
        estrutura="Depósito alugado de 60 m² em Porto Velho ou Candeias do Jamari para guardar drones, baterias, gerador e reboque. Não há estoque de defensivos: o "
                  "produto é do cliente. A operação acontece na fazenda, com a caminhonete e o reboque de apoio.",
        equipamentos="Dois drones DJI Agras T50 com kit completo (baterias extras e carregador), gerador, misturador de calda, tanque de água e reboque, uma "
                     "caminhonete 4x4 usada e um drone pequeno de mapeamento. O primeiro drone é comprado na abertura e o segundo só antes da segunda safra (mês 19). O "
                     "modelo troca cada drone depois de três anos de uso.",
        sistemas="Planejamento de voo e mapas no aplicativo do fabricante; agenda e roteiro das fazendas ajustados pela previsão de chuva; relatório digital por talhão "
                 "(área, dose, vazão, horário e vento), enviado ao cliente e guardado para a fiscalização; controle de horas de voo e de ciclos de bateria para prever "
                 "trocas. É onde os sócios de dados ajudam de fato.",
        fornecedores="Distribuidores de drones agrícolas (há importadora em Porto Velho, a Ascenergy, e revendas da DJI no Centro-Sul), assistência técnica e peças "
                     "(bicos, bombas, hélices e baterias). Os defensivos são comprados pelo produtor nas revendas.",
        papel_socios="Um sócio em meio período cuida da venda, da agenda e da cobrança. Os advogados montam o contrato de prestação de serviço, com cláusulas de deriva e "
                     "de responsabilidade, e os registros. O sócio de dados monta os relatórios e o controle de produtividade. Nenhum sócio pilota.",
        especialistas="Dois pilotos com curso de aplicador aeroagrícola remoto (R$ 4.200 fixos mais R$ 2 por hectare), um auxiliar de campo que prepara a calda e um "
                      "engenheiro agrônomo responsável técnico em tempo parcial (R$ 4.000 por mês).",
        complexidade="Média para alta. A técnica se aprende em semanas, mas a operação depende de clima, de logística de água e baterias no campo e de pilotos que não "
                     "deixem a empresa no meio da safra. Um erro de deriva sobre a lavoura do vizinho custa mais que o lucro do ano.",
    ),
    pessoal=[
        ("Piloto de drone agrícola (1º)", 1, 4200, 3, "Parâmetros: R$ 3.000 a R$ 5.000 fixos + R$ 2 a 5 por ha (não verificado)"),
        ("Auxiliar de campo e preparador de calda", 1, 2400, 3, "ESTIMATIVA: 20% acima do trabalhador rural em RO (R$ 2.000, CAGED)"),
        ("Piloto de drone agrícola (2º)", 1, 4200, 19, "Entra com o segundo drone, antes da segunda safra"),
    ],
    socios=[
        ("Gestor comercial e de operações", 1, 8000, 0.5, 1, "Meio período: venda, agenda, cobrança e registros"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Equipamentos e máquinas", "Drone DJI Agras T50 com kit completo (1º)", "={drone}", 0, 3, 0.35, "Dossiê: R$ 135 mil + 25% do kit = R$ 169 mil; troca a cada 3 anos"),
        ("Equipamentos e máquinas", "Drone DJI Agras T50 com kit completo (2º)", "={drone}", 19, 3, 0.75, "Comprado antes da segunda safra, se a primeira confirmar preço e rendimento; a troca cai no mês 55"),
        ("Equipamentos e máquinas", "Gerador, misturador de calda, tanque e reboque", 45000, 0, 5, 0.20, "Dossiê (valor de memória, não verificado)"),
        ("Veículos", "Caminhonete 4x4 usada", 180000, 0, 5, 0.45, "Dossiê (não verificado); zero km custa de R$ 276 mil a R$ 305 mil"),
        ("Tecnologia e sistemas", "Drone de mapeamento e software de relatórios e agenda", 25000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Cursos de aplicador, registros (Ministério da Agricultura, ANAC, Idaron) e abertura", 15000, 0, 0, 0.0, "Dossiê"),
        ("Marketing de lançamento", "Demonstrações em fazendas e dias de campo", 12000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=435000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=420000, texto="Um drone, um piloto e um auxiliar, com caminhonete usada, durante uma safra. Mede o preço que o produtor aceita e os hectares por dia "
                               "de fato. Se a média ficar abaixo de R$ 42 por hectare ou de 60 ha por dia, não comprar o segundo drone e vender o equipamento."),
    drivers=[
        ("drones", "Drones em operação na maturidade", "drones", 2, "Dossiê: uma equipe com dois drones de 40 litros", "idx", True),
        ("ha_dia", "Hectares por drone por dia de operação", "ha/dia", 80, "Dossiê: 15 ha/h (fonte de vendedor) × 5,5 h efetivas ≈ 80. VALIDAR em campo", "int", True),
        ("dias", "Dias de operação por ano", "dias", 110, "Dossiê: a chuva de novembro a abril e a seca sem lavoura limitam a 110 dias", "int", True),
        ("preco_ha", "Preço por hectare aplicado", "R$/ha", 45.0, "HIPÓTESE do dossiê: sem preço local; faixa nacional de R$ 25 a R$ 80. VALIDAR com três cotações", "brl2", True),
        ("drone", "Preço de um drone T50 com kit completo, posto em Porto Velho", "R$", 170000, "Dossiê: R$ 135 mil (mar/2026) + 20% a 30% do kit", "brl"),
        ("ha_ano", "Hectares aplicados por ano na maturidade (derivado)", "ha", "={drones}*{ha_dia}*{dias}", "", "int"),
        ("ha_mes", "Hectares em um mês médio (derivado)", "ha", "={ha_ano}/12", "", "int"),
    ],
    receitas=[
        ("Aplicação por hectare (lavoura, pastagem e semeadura)", "ha/mês", "={ha_mes}", "={preco_ha}"),
    ],
    cvar=[
        ("Combustível, diárias e deslocamento da equipe", "vol1", 6.0, 0, "Dossiê: R$ 6 por ha"),
        ("Baterias e peças de reposição", "vol1", 4.0, 0, "Dossiê: R$ 4 por ha"),
        ("Bônus dos pilotos por hectare", "vol1", 2.0, 0, "Parâmetros: R$ 2 a 5 por ha (não verificado)"),
        ("Inadimplência e descontos", "rec", 0.02, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Agrônomo responsável técnico (tempo parcial)", 4000, 3, "Dossiê: R$ 48 mil por ano"),
        ("Seguros (responsabilidade civil dos drones, casco e veículo)", 1700, 3, "Dossiê: R$ 20 mil por ano"),
        ("Contabilidade, software de gestão e telefonia", 1800, 1, "Parâmetros: contador de R$ 900 a R$ 1.800"),
        ("Aluguel do depósito (60 m²), energia e internet", 1500, 1, "Galpão a R$ 12/m² + energia da carga de baterias"),
        ("Licenciamento, pneus e manutenção preventiva da caminhonete e do reboque", 1300, 2, "ESTIMATIVA"),
        ("Marketing, demonstrações e visitas", 1000, 2, "ESTIMATIVA"),
        ("Renovação de registros, cursos e equipamentos de proteção", 400, 3, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=3, aliq_excesso=0.17,
                  nota="Serviço de pulverização e controle de pragas agrícolas: Simples Nacional, Anexo III (enquadramento a confirmar com o contador). Com R$ 790 mil "
                       "por ano a alíquota efetiva fica perto de 11,5%; o dossiê usou 8%."),
    ncg=dict(pmr=30, pme=0, pmp=0, nota="Produtor paga em 30 dias; quem pede prazo até a colheita paga preço maior ou fica de fora. Sem estoque: o defensivo é do cliente."),
    maturacao=dict(inicio=4, meses=24, nivel_inicial=0.10, crescimento=(1.0, 1.0, 1.0),
                   nota="Meses 1 a 3 (março a maio de 2027): registros, cursos e contratação. Do mês 4 ao 7 é seca: só demonstrações e pastagem. A primeira safra de "
                        "soja (meses 9 a 13) roda com um drone, a 25% a 35% da capacidade final (metade a 70% de um drone); a segunda, com dois drones, a 65% a 80%; "
                        "a terceira, cheia. "
                        "Sem crescimento depois: a capacidade é a da equipe."),
    sazonalidade=[1.55, 1.55, 1.50, 1.10, 0.85, 0.35, 0.20, 0.20, 0.55, 1.00, 1.50, 1.65],
    cenarios=dict(
        P=dict(vol=0.75, preco=0.80, cvar=1.08, fixo=1.06, capex=1.15, atraso=3, dur=1.4),
        O=dict(vol=1.10, preco=1.20, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.85),
        justificativa="A maior incerteza é o preço, que a pesquisa não achou em Rondônia: o pessimista usa R$ 36 por hectare e o otimista R$ 54, a mesma faixa de "
                      "sensibilidade do dossiê (R$ 35 a R$ 55). O volume pessimista (75%) equivale a 82 dias de trabalho ou a 60 ha por drone por dia, o que acontece "
                      "com chuva acima da média ou com clientes comprando drone próprio. O otimista é limitado pela capacidade: 10% a mais de dias.",
    ),
    implantacao=dict(
        etapas="Meses 1 e 2 (março e abril de 2027): abrir a empresa, comprar o primeiro drone e a caminhonete, contratar o agrônomo, fazer os cursos e pedir os "
               "registros. Mês 3: contratar e treinar piloto e auxiliar. Meses 4 a 7 (junho a setembro, seca): demonstrações e primeiros serviços em pastagem. "
               "Meses 9 a 13: primeira safra de soja, com um drone. Mês 19: segundo drone e segundo piloto, se a primeira safra confirmar preço e rendimento.",
        prazo="Cerca de 90 dias entre a decisão e o primeiro serviço pago, se os registros no Ministério da Agricultura, na ANAC e na Idaron saírem sem exigências "
              "(prazo não verificado). A primeira safra cheia só chega em novembro de 2027.",
        primeiros_clientes="Demonstrações gratuitas de 20 a 30 ha em fazendas de Candeias do Jamari, Itapuã do Oeste e do distrito de União Bandeirantes durante a "
                           "seca; parceria com revendas de insumos e agrônomos autônomos, que indicam o serviço; pacotes fechados por safra (número de aplicações "
                           "combinado) com desconto por pagamento antecipado.",
        parcerias="Revendas de defensivos e de sementes de capim, consultores agronômicos, cooperativas de crédito (que conhecem quem planta) e a importadora de drones, "
                  "para assistência técnica e peças.",
        mvp="Um drone, um piloto e um auxiliar por uma safra: R$ 420 mil, dos quais cerca de R$ 250 mil se recuperam vendendo drone e caminhonete. Se o preço médio "
            "ficar abaixo de R$ 42 por hectare ou a produção abaixo de 60 ha por dia, parar antes do segundo drone. Aviso: no caso-base o negócio não se "
            "sustenta. O caixa da operação madura (cerca de R$ 91 mil por ano) não paga a troca dos dois drones a cada três anos (R$ 113 mil por ano), e "
            "mesmo a R$ 54 por hectare o retorno fica abaixo do exigido. Só faz sentido como linha de uma empresa maior de serviços agronômicos.",
    ),
    riscos=[
        ("Preço por hectare abaixo de R$ 45 (não há preço local confirmado e a tendência é de queda)",
         "Cotar três prestadores e ouvir dez produtores antes de comprar; vender pacote por safra com relatório e garantia de agenda, não hectare avulso"),
        ("O cliente compra o próprio drone (o crédito rural já financia R$ 7 milhões por ano em Rondônia)",
         "Focar no produtor médio, para quem o equipamento fica ocioso; oferecer operação e manutenção do drone do cliente como serviço"),
        ("Janela curta: chuva na safra e quase nenhum serviço de junho a setembro",
         "Pastagem e semeadura a lanço para alongar a temporada; na seca, usar equipe e caminhonete em amostragem de solo (BC15)"),
        ("Deriva de herbicida sobre lavoura ou casa vizinha",
         "Regras de vento e distância no procedimento, relatório de cada voo, seguro de responsabilidade civil e contrato com limites claros"),
        ("Perda de piloto treinado no meio da safra", "Bônus por hectare pago no fim da safra; auxiliar em formação para assumir como piloto; dois pilotos a partir da segunda safra"),
        ("Equipamento obsoleto em dois a três anos e preço de revenda baixo", "Depreciar em três anos (já no modelo) e só trocar quando o ganho de rendimento pagar a troca"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=4, logistica=3, tecnologia=3,
                          nota="Registros em três órgãos, agrônomo responsável e receituário; logística de campo na chuva; técnica aprendida em curso."),
        risco=dict(mercado=4, preco=4, regulatorio=3, execucao=4, concentracao=3,
                   nota="Preço local desconhecido e em queda, clientes comprando drone próprio, clima decidindo a agenda e poucas dezenas de clientes."),
        escalabilidade=dict(replicabilidade=4, mercado=3, independencia=3,
                            nota="Nova equipe custa cerca de R$ 390 mil e pode ir a Ariquemes e ao sul do Amazonas, mas depende de pilotos e a margem não melhora com a escala."),
        aderencia=dict(engenharia=2, juridico=3, financas=3, dados_ia=4, gestao=3,
                       nota="Contratos, registros e relatórios por dados ajudam; nenhum sócio é agrônomo nem piloto, e o serviço não exige engenharia."),
    ),
)
