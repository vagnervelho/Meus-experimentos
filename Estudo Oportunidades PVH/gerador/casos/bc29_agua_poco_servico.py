# -*- coding: utf-8 -*-
"""BC29: Água de poço como serviço (operação, tratamento, análises e outorga por contrato mensal, sem sonda).
Dossiê: pesquisa/06_saneamento_construcao_locacao.md, seção 9 (e seção 1 para o contexto de poços)."""

CASO = dict(
    cod="BC29", aba="BC29_Agua_Poco_Servico",
    nome="Água de poço como serviço: operação, tratamento, análises e outorga por contrato mensal (2 equipes, crescendo para 3)",
    segmento="Saneamento e meio ambiente",
    resumo="Contrato mensal para cuidar do poço de condomínios, empresas e instituições, sem sonda própria. Com R$ 900 por contrato, não paga o custo de capital.",
    descricao=dict(
        modelo="A empresa assume a água de quem depende de poço. O cliente paga uma mensalidade (R$ 900 no caso-base) e recebe visita mensal, cloração e filtragem, "
               "análises de potabilidade em laboratório acreditado, limpeza do reservatório e a outorga em dia na secretaria ambiental do estado (SEDAM). Outorga nova, "
               "troca de bomba e limpeza de poço são cobradas à parte e somam cerca de 37% da receita recorrente. A empresa não tem sonda: quando o cliente precisa de "
               "poço novo, a perfuração é subcontratada.",
        problema="A rede de água só chega a 36,7% dos domicílios de Porto Velho. Condomínios, hospitais, hotéis, escolas e indústrias de alimentos usam água de poço e "
                 "respondem por ela, mas quase nenhum tem técnico, rotina de análise ou outorga em dia. A cidade tem 40.273 poços rasos convivendo com 57.509 fossas "
                 "rudimentares, o que torna a contaminação um risco concreto. Hoje o síndico ou o gerente chama um perfurador quando a bomba queima e ninguém cuida do resto.",
        publico="Estabelecimentos de uso coletivo com poço próprio: 369 condomínios (24.589 apartamentos), 55 hospitais, 96 hotéis, 197 indústrias de alimentos, "
                "833 restaurantes, 646 instituições de ensino e 165 postos de combustível (IBGE, 2024). São 2.361 estabelecimentos. A pesquisa não mediu quantos usam "
                "poço; como a rede atende pouco mais de um terço dos domicílios, é provável que seja a maioria. Fazendas e chácaras ficam para uma segunda fase.",
        produtos="Contrato mensal de operação e tratamento (R$ 900 em média; faixa de R$ 600 a R$ 1.500 conforme o porte). Outorga e licenciamento do poço na SEDAM "
                 "(R$ 5.000 por processo). Troca de bomba, limpeza e desinfecção de poço e de reservatório (R$ 1.400 por serviço). Teste de bombeamento com laudo de "
                 "geólogo (único preço público encontrado: R$ 2.000). Poço novo sob encomenda, com perfuração subcontratada. Os preços privados são hipóteses a validar.",
        diferenciais="A pesquisa não encontrou empresa que opere poços por contrato em Porto Velho: perfuradores fazem manutenção avulsa, laboratórios só analisam e "
                     "controladoras de pragas só limpam caixas d'água. O grupo junta o que falta: engenharia para o tratamento, advogados para a outorga e para o contrato "
                     "de responsabilidade, preço por porte de cliente e um painel com o histórico de qualidade da água de cada poço, pronto para a vigilância sanitária.",
        expansao="Chegar a 150 contratos com a terceira equipe (ano 4) e depois a 250, escala em que a gestão e o responsável técnico se diluem. Vender poço novo com "
                 "perfuração subcontratada e medição remota de nível e vazão. Somar limpeza de fossas e tratamento de efluentes (candidato vizinho do dossiê). Atender os "
                 "13 municípios do norte de Rondônia, que somam 157.673 domicílios com poço.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho ficou em último lugar entre as capitais em saneamento, com 12,18% do esgoto tratado, e tem 84.278 domicílios sem ligação à rede de água "
                   "(Censo 2022). O leilão da concessão de água e esgoto de Rondônia terminou sem propostas em setembro de 2026. A rede não deve crescer de forma "
                   "relevante antes de 2029 ou 2030 (estimativa do dossiê), então quem usa poço vai continuar usando.",
        demanda="Base instalada: 53.214 domicílios com poço profundo e 2.361 estabelecimentos de uso coletivo no público-alvo. O caso-base assume 120 contratos em "
                "22 meses, 5% desses estabelecimentos, e 150 no ano 5 (6,4%). Receita madura de R$ 148 mil por mês: R$ 108 mil de contratos e R$ 40 mil de serviços à "
                "parte, a mesma conta do dossiê. Não há dado de quantos estabelecimentos usam poço nem de quanto pagam hoje: a demanda é provável, não comprovada.",
        clientes="Síndicos e administradoras de condomínio, gestores de hospitais, hotéis, escolas e indústrias de alimentos, donos de postos. Compram tranquilidade: "
                 "água dentro do padrão, laudo na mão e bomba funcionando. Pagam por boleto em 30 dias. O setor público compra poço e teste de bombeamento por licitação "
                 "e fica fora do caso-base.",
        concorrentes="Nenhuma empresa de operação de poços por contrato foi identificada na pesquisa (confirmar em campo). Perfuradores listados em diretório telefônico, "
                     "como Pedramar e Dois Irmãos, fazem manutenção avulsa; a atividade deles não foi confirmada. Há 11 empresas de testes e análises técnicas, com "
                     "41 pessoas, e 25 controladoras de pragas que limpam reservatórios. Competir com contrato, responsável técnico e relatório mensal, não com preço de visita.",
        barreiras="Responsável técnico geólogo para o poço e engenheiro ou químico para o tratamento, com registro da empresa no conselho de engenharia (CREA-RO). "
                  "Laboratório parceiro acreditado. Rotina de processos na SEDAM (licenças e outorga) e na vigilância sanitária. O capital é baixo. A barreira real é "
                  "comercial: convencer o cliente a pagar todo mês por algo que hoje ele só compra quando quebra.",
        riscos_comerciais="Nenhum preço privado local foi encontrado: os R$ 900 por contrato são hipótese do dossiê. Com ela o caso não paga o custo de capital; passa a pagar "
                          "com mensalidade média perto de R$ 965 ou com 70 contratos por equipe. Se a vigilância sanitária e a SEDAM não fiscalizam, o cliente adia a "
                          "contratação. Depois de regularizado, o cliente pode trocar o contrato por serviço avulso. "
                          "Onde a rede pública chegar, a lei manda ligar o prédio a ela (risco de longo prazo, adiado pelo leilão sem propostas).",
    ),
    fontes=[
        ("IBGE, Censo 2022: 53.214 domicílios com poço profundo, 40.273 com poço raso e 84.278 sem ligação à rede em Porto Velho (arquivo do estudo: pesquisa/00_dados_ibge_bcb.md)",
         "", "alta"),
        ("IBGE, cadastro de empresas 2024: 2.361 estabelecimentos no público-alvo (condomínios, hospitais, hotéis, indústrias de alimentos, restaurantes, ensino, postos) "
         "e 11 empresas de testes e análises técnicas com 41 pessoas",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Leilão da concessão de água e esgoto de Rondônia (40 municípios, R$ 8,47 bilhões) termina sem propostas em setembro de 2026",
         "https://neofeed.com.br/economia/exclusivo-leilao-de-saneamento-em-rondonia-fica-sem-propostas-e-nao-e-um-caso-isolado/", "média"),
        ("Porto Velho em último lugar entre as capitais em saneamento: 12,18% do esgoto tratado (SNIS 2023)",
         "https://portalamazonia.com/rondonia/porto-velho-saneamento-basico/", "média"),
        ("SEDAM, roteiro único para licenciamento de poço tubular (licenças prévia, de instalação e de operação) e outorga de água subterrânea",
         "https://rondonia.ro.gov.br/wp-content/uploads/2019/02/Roteiro_Licenciamento_de_Poço_e_Outorga.pdf", "média"),
        ("SEDAM, Manual de Outorga (2017), com seção de dispensa de outorga cujo critério não foi lido",
         "https://rondonia.ro.gov.br/wp-content/uploads/2019/02/Manual_de_Outorga.pdf", "média"),
        ("TRT-14, pesquisa de preços de 2025: teste de bombeamento com anotação de responsabilidade técnica de geólogo por R$ 2.000 (único preço público do serviço)",
         "https://portal.trt14.jus.br/portal/sites/default/files/mapa-comparativo-precos/2025-04/003%20-%20DOCUMENTO%20-%20PESQUISA%20DE%20PRE%C3%87OS%20%281%29.pdf", "média"),
        ("Diretório telefônico: perfuradores de poços em Porto Velho (Pedramar e Dois Irmãos), sem confirmação de atividade",
         "https://www.telelistas.net/ro/porto+velho/em+nova+porto+velho/perfuracao+de+pocos+artesianos", "baixa"),
        ("Dossiê de pesquisa do estudo (06, seção 9): conta de referência com 120 contratos a R$ 900, preços não verificados e lacunas", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Sala com depósito alugada de 100 m² (R$ 12 por m²) para produtos químicos, bombas de reposição e bancada de medição. Sem loja e sem laboratório "
                  "próprio: as análises vão para laboratório acreditado. A venda é ativa, por visita e indicação.",
        equipamentos="Uma picape leve seminova por equipe. Guincho para sacar bombas, compressor para limpeza de poço, lavadora de alta pressão, bomba de esgotamento, "
                     "medidores de cloro, pH, turbidez e nível, e equipamento de segurança para espaço confinado e altura. Dosadoras de cloro cedidas em comodato a cerca "
                     "de metade dos clientes. Estoque de cloro, filtros e bombas submersas.",
        sistemas="Ordens de serviço no celular, com foto e medição por poço. Painel por cliente com histórico de cloro, turbidez, laudos e vencimento da outorga, com "
                 "alerta antes do prazo. Roteirização das visitas e cobrança recorrente automática. Dados ajudam de verdade em dois pontos: prever a troca de bomba pelo "
                 "histórico de vazão e precificar por porte e risco do poço. Medição remota fica para a segunda fase.",
        fornecedores="Laboratório de análises acreditado (há 11 empresas de testes e análises em Porto Velho; confirmar quais têm acreditação). Distribuidores de cloro, "
                     "filtros e bombas submersas do Centro-Sul, com entrega demorada: manter estoque mínimo. Perfuradores locais para poço novo.",
        papel_socios="Um sócio em tempo integral como gestor geral e comercial: vender contratos é o gargalo. Um sócio engenheiro em cerca de 30% do tempo, responsável "
                     "pelo tratamento e pelos procedimentos de campo. Um sócio em 25% do tempo no financeiro, na precificação e nos indicadores. Os advogados redigem o "
                     "contrato de prestação e de responsabilidade e revisam os processos de outorga sob demanda.",
        especialistas="Geólogo responsável técnico, terceirizado em meio período (R$ 5.000 por mês, valor não verificado). Se nenhum sócio tiver atribuição no conselho "
                      "para tratamento de água, contratar químico ou engenheiro sanitarista pelo mesmo custo do pró-labore previsto. Técnicos de tratamento pagos a "
                      "R$ 3.000 para reter. Analista de regularização ambiental a partir do mês 9.",
        complexidade="Média. A técnica é conhecida e o capital em equipamentos é pequeno. A dificuldade está em três pontos: vender um serviço que o cliente ainda não "
                     "compra, responder pela qualidade da água sem controlar o poço nem a caixa do cliente, e manter a rotina de visitas e laudos sem falha. Uma análise "
                     "fora do padrão exige resposta no mesmo dia.",
    ),
    pessoal=[
        ("Técnico de tratamento de água (equipe 1)", 1, 3000, 2, "Dossiê: 4 técnicos por R$ 16 mil com encargos; pago acima para reter. Mês 2 é treinamento"),
        ("Auxiliar de campo (equipe 1)", 1, 1900, 2, "Parâmetros do estudo: servente a R$ 1.741; pago um pouco acima"),
        ("Técnico e auxiliar (equipe 2)", 2, 2450, 11, "Média de R$ 3.000 e R$ 1.900; entra quando a equipe 1 passa de 50 contratos"),
        ("Técnico e auxiliar (equipe 3)", 2, 2450, 31, "Crescimento do ano 4"),
        ("Auxiliar administrativo", 1, 2000, 5, "ESTIMATIVA: agenda, cobrança e envio de laudos"),
        ("Analista de regularização ambiental", 1, 3500, 9, "ESTIMATIVA: monta os processos de outorga; antes disso, geólogo e sócios"),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 1.0, 1, "Tempo integral: a venda de contratos é o gargalo"),
        ("Engenheiro responsável pelo tratamento e pelos procedimentos", 1, 9700, 0.3, 2, "Cerca de 12 horas por semana"),
        ("Financeiro, precificação e indicadores", 1, 6500, 0.25, 1, "Um quarto do tempo"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Veículos", "Picape leve seminova da equipe 1", "={picape}", 0, 5, 0.40, "ESTIMATIVA: R$ 95 mil; zero km custa R$ 128 mil (parâmetros do estudo)"),
        ("Veículos", "Picape da equipe 2", "={picape}", 11, 5, 0.45, "Paga pelo caixa"),
        ("Veículos", "Picape da equipe 3", "={picape}", 31, 5, 0.60, "Paga pelo caixa"),
        ("Equipamentos e máquinas", "Guincho de bombas, compressor, lavadora e medidores (equipe 1)", 35000, 0, 6, 0.20, "Dossiê: R$ 60 mil para duas equipes (não verificado)"),
        ("Equipamentos e máquinas", "Equipamentos da equipe 2", 25000, 11, 6, 0.25, ""),
        ("Equipamentos e máquinas", "Equipamentos da equipe 3", 25000, 31, 6, 0.40, ""),
        ("Equipamentos e máquinas", "Dosadoras de cloro cedidas em comodato (60 clientes)", 48000, 10, 5, 0.10, "ESTIMATIVA: R$ 800 por dosadora, metade dos clientes; compra escalonada, lançada no mês médio"),
        ("Tecnologia e sistemas", "Ordens de serviço, painel de qualidade da água por cliente e cobrança recorrente", 20000, 0, 4, 0.0, "ESTIMATIVA: sistema de mercado configurado + integrações"),
        ("Instalações e obras", "Adequação do depósito (produtos químicos, bancada, escritório)", 12000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Estoque inicial", "Cloro, filtros, bombas submersas de reposição e peças", 30000, 0, 0, 0.8, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, registro no CREA-RO, licença sanitária e treinamentos de segurança", 15000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Site, material comercial e 40 diagnósticos gratuitos com análise de água", 20000, 0, 0, 0.0, "ESTIMATIVA: 40 análises a R$ 150 + material e visitas"),
    ],
    giro=505000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=360000, texto="Fase 1 com uma equipe e picape alugada, só em condomínios, hospitais, hotéis e indústrias de alimentos, por 10 meses. Valida a mensalidade "
                               "(o caso precisa de R$ 965, não dos R$ 900 do caso-base), a disposição de pagar todo mês e quantos contratos uma equipe atende, antes de "
                               "montar a segunda equipe."),
    drivers=[
        ("equipes", "Equipes de campo na maturidade", "equipes", 2, "Uma equipe = 1 técnico + 1 auxiliar + 1 picape", "idx", True),
        ("ct_equipe", "Contratos atendidos por equipe", "contratos", 60, "Dossiê: 120 contratos com 4 técnicos e 2 picapes (ESTIMATIVA a validar)", "int", True),
        ("mensalidade", "Mensalidade média por contrato", "R$/mês", 900.0, "ESTIMATIVA sem preço local: faixa do dossiê de R$ 600 a R$ 1.500 (não verificada); usado o terço inferior, igual à conta do dossiê. VALIDAR com 20 cotações", "brl2", True),
        ("reg_mes", "Processos de outorga e licenciamento por mês", "processos", 4, "ESTIMATIVA: clientes novos sem outorga e renovações; soma com os avulsos os R$ 40 mil do dossiê", "num"),
        ("preco_reg", "Preço de um processo de outorga e licenciamento", "R$", 5000, "ESTIMATIVA: faixa do dossiê de R$ 3 mil a R$ 10 mil (não verificada); terço inferior", "brl"),
        ("avulsos_mes", "Serviços avulsos por mês (troca de bomba, limpeza de poço)", "serviços", 14, "ESTIMATIVA: cerca de um serviço por mês a cada 9 contratos", "num"),
        ("preco_avulso", "Preço médio do serviço avulso", "R$", 1400, "ESTIMATIVA: faixa do dossiê de R$ 800 a R$ 2.500 (não verificada); abaixo do meio", "brl"),
        ("analise", "Análises de laboratório por contrato", "R$/mês", 150.0, "Dossiê: R$ 18 mil por mês para 120 contratos (não verificado)", "brl2", True),
        ("insumos", "Cloro, filtros e reagentes por contrato", "R$/mês", 160.0, "ESTIMATIVA: com as peças dos avulsos soma 23% da receita (dossiê: 25%)", "brl2"),
        ("picape", "Preço de uma picape leve seminova", "R$", 95000, "ESTIMATIVA", "brl"),
        ("contratos", "Contratos na maturidade (derivado)", "contratos", "={equipes}*{ct_equipe}", "5% dos 2.361 estabelecimentos do público-alvo", "int"),
    ],
    receitas=[
        ("Contratos mensais de operação e tratamento", "contratos/mês", "={contratos}", "={mensalidade}"),
        ("Outorga e licenciamento de poços", "processos/mês", "={reg_mes}", "={preco_reg}"),
        ("Serviços avulsos (bombas e limpeza de poço)", "serviços/mês", "={avulsos_mes}", "={preco_avulso}"),
    ],
    cvar=[
        ("Análises de potabilidade em laboratório acreditado", "vol1", "={analise}", 0, "Dossiê: R$ 18 mil por mês para 120 contratos"),
        ("Cloro, elementos filtrantes e reagentes", "vol1", "={insumos}", 1, "ESTIMATIVA"),
        ("Combustível e manutenção das picapes", "vol1", 50, 0, "Dossiê: R$ 8 mil por mês para 2 picapes, menos o seguro (lançado nos custos fixos)"),
        ("Taxas, anotações de responsabilidade e despesas dos processos", "rec2", 0.20, 0, "ESTIMATIVA"),
        ("Bombas, peças e materiais dos serviços avulsos", "rec3", 0.50, 1, "ESTIMATIVA"),
        ("Comissão por indicação", "rec", 0.03, 0, "ESTIMATIVA"),
        ("Inadimplência", "rec", 0.01, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel de sala com depósito (100 m²)", 1200, 1, "R$ 12 por m² (parâmetros do estudo)"),
        ("Geólogo responsável técnico (meio período, terceirizado)", 5000, 2, "Dossiê: R$ 5 mil (não verificado)"),
        ("Contabilidade, software de gestão e telefonia", 2500, 1, "ESTIMATIVA"),
        ("Marketing e prospecção", 1500, 3, "ESTIMATIVA"),
        ("Seguros (picapes e responsabilidade civil)", 1200, 2, "ESTIMATIVA: cerca de 4% do valor dos veículos ao ano + apólice de responsabilidade civil"),
        ("Equipamentos de proteção, treinamentos e calibração de medidores", 700, 2, "ESTIMATIVA"),
        ("Energia, água e internet", 500, 1, "ESTIMATIVA"),
        ("Anuidades de conselhos e licença sanitária (÷ 12)", 300, 1, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=3, aliq_excesso=0.17,
                  nota="Operação, tratamento e manutenção de sistemas de água: Simples Nacional, Anexo III. Com R$ 1,8 milhão por ano a alíquota efetiva fica perto de 14% "
                       "(o dossiê usou 10%). A parte de licenciamento pode ser vista como consultoria, com imposto maior se a folha ficar abaixo de 28% da receita: confirmar com o contador."),
    ncg=dict(pmr=30, pme=45, pmp=20, nota="Clientes pagam por boleto em 30 dias; cloro, filtros e bombas vêm do Centro-Sul: 45 dias de estoque."),
    maturacao=dict(inicio=3, meses=20, nivel_inicial=0.10, crescimento=(1.0, 1.15, 1.25),
                   nota="Meses 1 e 2: abertura, registro, laboratório e treinamento. Contratos entram um a um (5 a 6 por mês): 20 meses até 120 contratos. A terceira "
                        "equipe entra no mês 31 e leva a 150 contratos no ano 5."),
    sazonalidade=None,
    indicadores=dict(
        leitura="No cenário base o negócio NÃO paga o custo de capital: retorno real de 3,9% ao ano contra 16,7% exigidos, valor presente negativo em R$ 262 mil e "
                "investimento que não volta em 5 anos. A margem operacional no ano 3 é de 7,4% (R$ 11 mil por mês) e o ponto de equilíbrio fica em 83% da receita "
                "madura: gestão, responsável técnico e imposto de 14% consomem a margem de 31% que o dossiê calculou sem pró-labore. O resultado vira com pouco: "
                "mensalidade média de R$ 965 ou 70 contratos por equipe zeram o valor presente, e com R$ 1.050 (meio da faixa do dossiê) o retorno passa de 30% ao "
                "ano. No pessimista o negócio não se sustenta. Leitura: não aportar o valor cheio antes de validar o preço com 20 cotações e a fase reduzida.",
    ),
    cenarios=dict(
        P=dict(vol=0.72, preco=0.90, cvar=1.08, fixo=1.06, capex=1.10, atraso=4, dur=1.3),
        O=dict(vol=1.20, preco=1.08, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Demanda provável, mas nunca testada, e preço sem nenhuma referência local. O pessimista usa 86 contratos a R$ 810, com 4 meses de atraso e "
                      "maturação 30% mais longa, como acontece quando o cliente demora a aceitar a mensalidade. O otimista usa 144 contratos a R$ 972, ainda abaixo do "
                      "meio da faixa do dossiê (R$ 1.050).",
    ),
    implantacao=dict(
        etapas="Com as premissas do caso-base o negócio não paga o custo de capital, então a primeira etapa é um teste de preço. Antes de abrir: 20 cotações e "
               "30 diagnósticos gratuitos em condomínios, hospitais e indústrias (R$ 15 mil a R$ 20 mil). "
               "Mês 0: abrir a empresa, contratar o geólogo, registrar no CREA-RO, fechar com o laboratório, comprar a primeira picape e os equipamentos. Mês 2: contratar "
               "e treinar a equipe 1. Mês 3: primeiros contratos. Mês 11: segunda equipe, quando a primeira passar de 50 contratos. Mês 31: terceira equipe.",
        prazo="Cerca de 90 dias entre a decisão e a primeira mensalidade. A empresa não depende de licença demorada. O que demora é a outorga de cada cliente na SEDAM, "
              "cujo prazo a pesquisa não levantou. O contrato começa pela operação e pelas análises enquanto o processo corre.",
        primeiros_clientes="Lista dos 369 condomínios, 55 hospitais, 96 hotéis e 197 indústrias de alimentos. Oferta de entrada: diagnóstico gratuito com análise da água "
                           "e situação da outorga, e relatório de riscos para o síndico ou o gestor. Contrato de 12 meses, com a regularização parcelada na mensalidade. "
                           "Indicações de administradoras de condomínio, contadores e perfuradores.",
        parcerias="Laboratório acreditado (preço por volume), administradoras de condomínio, perfuradores locais (indicam clientes e recebem as perfurações novas), "
                  "controladoras de pragas que limpam reservatórios e a empresa de manutenção predial do estudo (BC01), que visita os mesmos clientes.",
        mvp="Uma equipe com picape alugada, por 10 meses: R$ 360 mil. Se no mês 9 a carteira não passar de 35 contratos ou a mensalidade média ficar abaixo de R$ 900, "
            "parar. Com R$ 900 e 60 contratos por equipe o negócio não paga o custo de capital (retorno real de 3,9% ao ano contra 16,7% exigidos). Só montar a "
            "segunda equipe se o teste mostrar mensalidade média de R$ 965 ou mais, ou 70 contratos por equipe.",
    ),
    riscos=[
        ("Mensalidade abaixo de R$ 900 ou cliente que não aceita pagar todo mês", "Fazer 20 cotações e 30 diagnósticos antes de abrir; preço por porte (R$ 600 a R$ 1.500); "
                                                                                  "começar por hospitais, indústrias de alimentos e condomínios grandes"),
        ("Fiscalização fraca da vigilância sanitária e da SEDAM reduz a disposição de pagar", "Focar em clientes com auditoria, selo de qualidade ou síndico profissional; "
                                                                                             "vender com o laudo da água do próprio cliente na mão"),
        ("Cliente regulariza a outorga e troca o contrato por serviço avulso", "Contrato de 12 meses com renovação automática; regularização parcelada na mensalidade; "
                                                                             "dosadora em comodato e histórico no painel"),
        ("Responsabilidade por água fora do padrão", "Contrato redigido pelos advogados com limites claros; registro de cada visita; seguro de responsabilidade civil; "
                                                     "resposta no mesmo dia a qualquer laudo ruim"),
        ("Escala pequena: com 120 contratos, gestão e responsável técnico consomem a margem", "Só abrir a segunda equipe com preço validado; buscar 70 contratos ou mais por equipe "
                                                                                           "com roteiro e visita de um técnico só; dividir estrutura com outro negócio do grupo"),
        ("Dependência do geólogo e de técnicos treinados", "Dois geólogos credenciados; procedimentos escritos; formação interna de auxiliares"),
        ("Rede pública chega e a lei obriga a ligação do prédio", "Acompanhar a nova modelagem da concessão; diversificar para efluentes, fossas e clientes rurais"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=2, tecnologia=3, nota="Exige responsável técnico, laboratório acreditado e rotina na secretaria ambiental; frota de duas picapes e estoque pequeno."),
        risco=dict(mercado=4, preco=3, regulatorio=3, execucao=3, concentracao=2,
                   nota="Serviço que o cliente ainda não compra por contrato, sem preço local e dependente de fiscalização; carteira pulverizada."),
        escalabilidade=dict(replicabilidade=4, mercado=3, independencia=3,
                            nota="Cresce por equipe (R$ 130 mil cada) e pode ir ao norte de Rondônia; depende de geólogo e de técnicos treinados."),
        aderencia=dict(engenharia=4, juridico=4, financas=4, dados_ia=3, gestao=4,
                       nota="Engenharia no tratamento, advogados na outorga e no contrato, precificação por porte e painel de dados por poço."),
    ),
)
