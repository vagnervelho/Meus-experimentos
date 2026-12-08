# -*- coding: utf-8 -*-
"""BC33 — Locação de sistemas solares no telhado do cliente (empresas). Dossiê: pesquisa/08_energia_tecnologia_servicos.md, seção 1 (modelo c)."""

CASO = dict(
    cod="BC33", aba="BC33_Locacao_Solar",
    nome="Locação de sistemas solares no telhado de empresas (8 sistemas de 50 kWp, 400 kWp)",
    segmento="Energia",
    resumo="Sistemas solares próprios no telhado de empresas, alugados por valor mensal fixo. Renda estável, mas não paga o custo de capital em 5 anos.",
    indicadores=dict(
        leitura="No cenário base a TIR real é de 6,0% ao ano, contra taxa mínima de 16,7%. O VPL é negativo em R$ 257 mil e o caixa livre acumulado em 5 anos "
                "ainda é negativo: o capital não volta no horizonte. Com a carteira cheia, o EBITDA de R$ 192 mil por ano equivale a quase 20% do capital, mas o "
                "horizonte pega só 3 anos cheios de um ativo que dura 20 ou mais. Sem valor residual a TIR é de 12,4% negativos: o resultado depende de quanto "
                "valem os sistemas no ano 5 (o caso usa 50% a 65% do custo). Mesmo revendendo tudo pelo valor pago, o VPL seguiria negativo, perto de R$ 70 mil "
                "(conta à parte). O aluguel teria de subir mais de 30% para zerar o VPL. No pessimista falta caixa: aporte extra de R$ 230 mil. Não atrativo como "
                "negócio principal. Serve, no máximo, como aplicação de longo prazo lastreada em equipamento, e só depois de um piloto."),
    descricao=dict(
        modelo="A empresa compra o sistema solar, contrata uma integradora local para instalar no telhado do cliente e continua dona do equipamento. O cliente paga "
               "um aluguel mensal fixo (R$ 3.750 por sistema de 50 kWp, a potência de pico dos painéis) e fica com a energia, que abate a conta da Energisa. O aluguel "
               "equivale a R$ 0,72 por kWh gerado, 20% abaixo da economia estimada de R$ 0,90. Segundo o dossiê (não verificado), a agência reguladora ANEEL "
               "proíbe cobrar por kWh: o contrato tem valor fixo. O caso supõe prazo de 10 anos, multa de saída e opção de compra.",
        problema="A energia em Porto Velho custa perto de R$ 1,00 por kWh com impostos (premissa do estudo; a tarifa por classe não foi verificada). Quem compra um "
                 "sistema de 50 kWp gasta cerca de R$ 115 mil e recupera em uns 2 anos, mas nem toda empresa tem caixa ou crédito: no Brasil, 58% dos integradores "
                 "citam os juros e 49% a dificuldade de aprovar crédito como obstáculo (Greener, 2026). A locação entrega a economia sem investimento e sem dívida "
                 "para o cliente.",
        publico="Empresas de Porto Velho com imóvel próprio, consumo de dia e conta de luz acima de R$ 6 mil por mês: postos de combustível, supermercados de "
                "bairro, clínicas, escolas particulares, padarias e pequenas indústrias. O cadastro de empresas do IBGE (2024) lista na cidade 912 clínicas e "
                "consultórios, 646 instituições de ensino, 833 restaurantes, 213 farmácias e 96 hotéis. Quantas têm telhado adequado, bom crédito e ainda não "
                "compraram sistema próprio não foi medido. O caso precisa de 8 clientes.",
        produtos="Locação de sistema solar de 50 kWp com manutenção, limpeza, seguro e monitoramento incluídos: R$ 3.750 por mês (R$ 75 por kWp). O cliente "
                 "economiza cerca de R$ 940 por mês sem investir. Sistemas sob medida de 30 a 75 kWp, faixa de microgeração, com conexão mais simples (a confirmar "
                 "com a Energisa). Opção de compra do sistema pelo cliente a partir do ano 5.",
        diferenciais="O negócio é de capital, contrato e crédito, não de instalação. O grupo tem engenheiro para fiscalizar projeto e conexão, advogados para amarrar "
                     "o contrato (valor fixo, garantia, multa e direito de retirar o equipamento) e finanças e dados para analisar o crédito do cliente e monitorar "
                     "a geração de cada telhado. A pesquisa não achou oferta de locação ou assinatura solar em Porto Velho.",
        expansao="Com a carteira cheia, o caixa livre de cerca de R$ 190 mil por ano compra um sistema novo a cada 7 meses. Se a inadimplência ficar baixa, financiar "
                 "novos sistemas pelo FNO, o fundo constitucional do Norte (custo estimado de 10% ao ano, não verificado). Não usar crédito de mercado a 18% ao ano: "
                 "o equipamento rende menos que isso. Depois, vender sistemas maduros aos próprios clientes para girar o capital e atender Ariquemes e Humaitá.",
    ),
    mercado=dict(
        porque_pvh="Rondônia tem 675 MW de geração solar distribuída (dado da ANEEL citado em 2026) e mais de 50 mil conexões em telhados, sinal de que a conta fecha "
                   "para quem compra. A tarifa é alta, o ar-condicionado funciona o ano inteiro e o consumo do comércio é de dia, o que casa com a geração. A pesquisa "
                   "não achou oferta de locação em Porto Velho. O recorte do município (potência e número de sistemas) também não foi encontrado.",
        demanda="ESTIMATIVA do dossiê (confiança baixa): Rondônia instala cerca de 100 MW por ano e Porto Velho compraria perto de R$ 80 milhões por ano em sistemas "
                "novos. O caso assume 400 kWp em 22 meses: R$ 920 mil, pouco mais de 1% de um ano desse mercado. O mercado nacional encolheu: instalou 23% menos no "
                "1º semestre de 2026. O limite não é o tamanho do mercado. É achar 8 clientes de bom crédito que prefiram alugar a comprar.",
        clientes="Donos de postos, supermercados de bairro, clínicas, escolas e pequenas indústrias com imóvel próprio. Compram economia imediata sem investir e pagam "
                 "por boleto mensal. O ponto fraco é a seleção adversa: quem tem caixa compra o sistema, porque recupera o dinheiro em cerca de 2 anos, e quem procura "
                 "aluguel tende a ser quem não conseguiu crédito.",
        concorrentes="Locação: nenhum concorrente identificado na pesquisa (confirmar em campo). O concorrente real é a venda financiada pelas integradoras: Forth Solar, "
                     "Rec Solar e T W Energia Solar em Porto Velho; Suporte Solar Rondônia e Novo Sol, de Ariquemes; VoltBrasil, que instalou no TRE-RO em 2023. "
                     "Elas são também as fornecedoras naturais da instalação. A abertura do mercado livre de energia para a baixa tensão pode trazer ofertas de "
                     "desconto de até 18% na conta, sem obra.",
        barreiras="Capital (R$ 115 mil por sistema) e paciência: o dinheiro volta em mais de 5 anos. Parecer de acesso da Energisa: a distribuidora pode condicionar ou "
                  "negar a conexão quando a energia injetada inverte o fluxo da rede (mais de 3 mil pedidos cancelados ou suspensos no país, segundo a associação do "
                  "setor solar, ABSOLAR). Contrato bem amarrado. A instalação exige integradora registrada no conselho de engenharia (CREA) e engenheiro eletricista "
                  "responsável.",
        riscos_comerciais="Tarifa, preço local do sistema e geração não foram confirmados: tudo usa referência nacional. O Fio B, parcela da tarifa que deixa de ser "
                          "compensada na energia injetada na rede, sobe até 2028 e a regra de 2029 em diante é incerta. Cliente que aluga o imóvel pode sair e deixar "
                          "o sistema para remover. Queda do preço dos sistemas ou crédito mais barato fazem o cliente pedir desconto ou comprar o próprio.",
    ),
    fontes=[
        ("Canal Solar: Rondônia com 675 MW de geração distribuída solar (cita ANEEL, 2026)",
         "https://canalsolar.com.br/brasil-estados-mais-de-um-gw-energia-solar-distribuida/", "média"),
        ("Click Petróleo e Gás: mais de 50 mil conexões de solar em telhados em Rondônia (ABSOLAR, sem data)",
         "https://clickpetroleoegas.com.br/rondonia-possui-mais-de-50-mil-conexoes-de-energia-solar-em-telhados-aponta-absolar/", "baixa"),
        ("pv magazine (Greener, jun/2026): sistema comercial de 50 kWp a R$ 2,02 por Wp no Brasil, alta de 7% no semestre",
         "https://www.pv-magazine.com/2026/09/26/pv-system-costs-increase-7-percent-brazil-h1/", "alta"),
        ("Canal Solar (Greener): geração distribuída instalou 3,97 GW no 1º semestre de 2026, 23% menos; 58% dos integradores citam juros e 49% o crédito",
         "https://canalsolar.com.br/gd-desempenho-primeiro-semestre-atencao-integradores/", "alta"),
        ("Folha Vitória: energia alugada reduz a conta em 10% a 20% (outra região)",
         "https://www.folhavitoria.com.br/economia/energia-alugada-reduz-conta-em-20", "baixa"),
        ("Canal Solar: em 2026, 60% do Fio B da energia injetada deixa de ser compensado; escalonamento até 2028",
         "https://canalsolar.com.br/consumidores-60-do-fio-b-2026/", "alta"),
        ("Canal Solar: distribuidoras cancelaram ou suspenderam mais de 3 mil pedidos de conexão por inversão de fluxo (ABSOLAR)",
         "https://canalsolar.com.br/distribuidoras-ja-cancelaram-e-suspenderam-mais-de-3-mil-pedidos-de-conexao-diz-absolar/", "média"),
        ("Diretório de empresas de energia solar em Porto Velho (Forth Solar, Rec Solar, T W Energia Solar)",
         "https://www.telelistas.net/ro/porto+velho/energia+solar", "baixa"),
        ("TRE-RO, Contrato 31/2023: instalação de sistema solar pela VoltBrasil Energia Solar Ltda",
         "https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-termos-aditivos/arquivos-1/tre-ro-contrato_31_2023___voltbrasil_energia_solar_ltda", "alta"),
        ("Cenário Energia: abertura do mercado livre na baixa tensão pode reduzir a conta em até 18% (08/07/2026)",
         "https://cenarioenergia.com.br/2026/07/08/abertura-da-baixa-tensao-inaugura-nova-era-do-mercado-livre-e-pode-reduzir-conta-de-luz-em-ate-18/", "média"),
        ("Dossiê de pesquisa do estudo (arquivo 08, seção 1, modelo c): conta da locação, riscos e lacunas", "", "média"),
    ],
    operacao=dict(
        estrutura="Sem sede própria: endereço fiscal e sala compartilhada. Os ativos ficam no telhado dos clientes. Não há estoque além de um inversor e alguns "
                  "módulos de reserva, guardados com a integradora parceira.",
        equipamentos="Oito sistemas de 50 kWp (módulos, inversores, estrutura, cabos e proteção), comprados já instalados de integradora local a R$ 2,30 por watt de pico (Wp): "
                     "R$ 115 mil cada. Os dois primeiros no mês 0 (piloto) e um novo a cada 3 meses, do mês 4 ao 19. Um inversor e módulos de reserva (R$ 20 mil) "
                     "para não deixar um cliente parado à espera de peça do Centro-Sul. Nenhum veículo.",
        sistemas="Monitoramento remoto de cada inversor, com alerta de queda de geração, comparação com a geração esperada e relatório mensal ao cliente mostrando a "
                 "economia. Cobrança por boleto recorrente. Análise de crédito com balanço, 12 contas de luz e consultas a birôs: é onde finanças e dados reduzem "
                 "a inadimplência.",
        fornecedores="Integradoras de Porto Velho para instalação e manutenção (Forth Solar, Rec Solar e T W Energia Solar aparecem em diretórios; cotar ao menos "
                     "três), distribuidores de kits do Centro-Sul, seguradora para o equipamento e a Energisa Rondônia, que dá o parecer de acesso e troca o medidor.",
        papel_socios="Um sócio dedica um quarto do tempo à gestão: prospecção, análise de crédito, cobrança e finanças. Um sócio engenheiro dedica 15% do tempo a "
                     "dimensionar, fiscalizar a instalação e acompanhar a conexão e o monitoramento. Um sócio advogado dedica 5% a contratos e garantias. Os demais "
                     "não trabalham na operação. A dedicação é maior nos 22 meses de implantação e cai depois: o caso usa a média.",
        especialistas="Integradora com engenheiro eletricista responsável técnico em cada instalação, corretor de seguros e contador. Nenhum funcionário: manutenção "
                      "e limpeza são terceirizadas a R$ 50 por kWp por ano.",
        complexidade="Baixa na operação e alta na seleção. Depois de instalado, o sistema pede limpeza, monitoramento e cobrança. O que decide o resultado é escolher "
                     "bem o cliente, o telhado e o contrato, e conseguir a conexão com a Energisa. A margem EBITDA passa de 50% porque quase todo o custo é o "
                     "equipamento, que não entra no EBITDA: o número que importa aqui é o retorno sobre o capital.",
    ),
    pessoal=[],
    socios=[
        ("Gestor comercial e financeiro (prospecção, crédito e cobrança)", 1, 8000, 0.25, 1, "Um quarto do tempo, na média dos 5 anos"),
        ("Engenheiro (projeto, fiscalização da instalação, conexão e monitoramento)", 1, 9700, 0.15, 1, "Mais na implantação, menos depois"),
        ("Jurídico (contratos, garantias e cobrança judicial)", 1, 8000, 0.05, 1, "Cerca de 2 horas por semana"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Equipamentos e máquinas", "Sistemas 1 e 2 (piloto): 2 × 50 kWp instalados", "=2*{sistema_rs}", 0, 20, 0.50,
         "Módulos duram 25 anos e inversores 10 a 12. Revenda: ESTIMATIVA de perda de 10% do valor por ano (venda ao cliente ou a outro investidor)"),
        ("Equipamentos e máquinas", "Sistema 3 (50 kWp)", "={sistema_rs}", 4, 20, 0.53, "Encomendado depois de o piloto conectar e pagar"),
        ("Equipamentos e máquinas", "Sistema 4 (50 kWp)", "={sistema_rs}", 7, 20, 0.55, ""),
        ("Equipamentos e máquinas", "Sistema 5 (50 kWp)", "={sistema_rs}", 10, 20, 0.58, ""),
        ("Equipamentos e máquinas", "Sistema 6 (50 kWp)", "={sistema_rs}", 13, 20, 0.60, ""),
        ("Equipamentos e máquinas", "Sistema 7 (50 kWp)", "={sistema_rs}", 16, 20, 0.63, ""),
        ("Equipamentos e máquinas", "Sistema 8 (50 kWp)", "={sistema_rs}", 19, 20, 0.65, ""),
        ("Equipamentos e máquinas", "Inversor e módulos de reserva", 20000, 4, 10, 0.30, "ESTIMATIVA: peça do Centro-Sul demora 7 a 15 dias"),
        ("Tecnologia e sistemas", "Plataforma de monitoramento, painel de geração e cobrança recorrente", 12000, 0, 4, 0.0, "ESTIMATIVA: configuração de sistemas de mercado"),
        ("Licenças e pré-operacional", "Abertura da empresa, modelo de contrato, registros em cartório e análise de crédito dos primeiros clientes", 15000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Simulador de economia, material comercial e visitas a 60 empresas", 8000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=680000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=300000, texto="Piloto com 2 sistemas de 50 kWp (R$ 230 mil) em clientes de bom crédito, mais abertura, contratos e despesas de 9 meses. Testa a "
                               "conexão com a Energisa, o custo real por Wp, a geração por kWp e a pontualidade do cliente antes de encomendar o terceiro sistema."),
    drivers=[
        ("sistemas", "Sistemas alugados na carteira cheia", "sistemas", 8, "O que cabe em R$ 1 milhão com entrada escalonada (o dossiê calculou 9 sistemas, 450 kWp, sem contingência nem despesas)", "idx", False),
        ("kwp_sistema", "Potência de cada sistema", "kWp", 50, "Dossiê: porte comercial (posto, supermercado, clínica)", "int", False),
        ("custo_wp", "Custo do sistema instalado em Porto Velho", "R$/Wp", 2.30, "Greener jun/2026: R$ 2,02 por Wp (Brasil) + 14% de frete e logística (dossiê: 10% a 15%, não verificado). Cenário ruim do dossiê: R$ 2,60. COTAR", "brl2", True),
        ("geracao", "Geração anual por kWp instalado", "kWh/kWp/ano", 1250, "Dossiê: 1.300 (não verificado). ESTIMATIVA: 4% abaixo por sujeira, paradas e perda de 0,5% ao ano", "int", True),
        ("economia_kwh", "Economia do cliente por kWh gerado", "R$/kWh", 0.90, "Dossiê: R$ 0,94 em 2026 (tarifa de R$ 1,00 menos o Fio B); cenário ruim R$ 0,85. O Fio B sobe até 2028: usa-se o meio. VALIDAR", "brl2", True),
        ("desconto", "Desconto dado ao cliente sobre a economia", "%", 0.20, "Dossiê: locação em outra região dá 10% a 20%; usa-se o maior desconto para atrair bom pagador", "pct", True),
        ("aluguel_kwh", "Aluguel equivalente por kWh gerado (derivado)", "R$/kWh", "={economia_kwh}*(1-{desconto})", "Dossiê: R$ 0,75 no caso bom e perto de R$ 0,64 no ruim", "brl2", False),
        ("aluguel_kwp", "Aluguel mensal fixo por kWp (derivado)", "R$/kWp/mês", "={geracao}/12*{aluguel_kwh}", "Contrato em valor fixo mensal, não por kWh", "brl2", False),
        ("kwp_total", "Potência alugada na carteira cheia (derivado)", "kWp", "={sistemas}*{kwp_sistema}", "", "int", False),
        ("sistema_rs", "Custo de um sistema de 50 kWp (derivado)", "R$", "={kwp_sistema}*1000*{custo_wp}", "", "brl", False),
        ("om_kwp", "Manutenção e limpeza por kWp por ano", "R$/kWp/ano", 50, "Dossiê: R$ 30 a R$ 80 (não verificado)", "brl", False),
        ("seguro_pct", "Seguro do equipamento (% do valor por ano)", "%", 0.005, "Dossiê: 0,5% ao ano", "pct2", False),
    ],
    receitas=[
        ("Aluguel mensal fixo dos sistemas", "kWp alugados/mês", "={kwp_total}", "={aluguel_kwp}"),
    ],
    cvar=[
        ("Manutenção preventiva e limpeza (integradora terceirizada)", "vol1", "={om_kwp}/12", 0, "Dossiê: R$ 50 por kWp por ano"),
        ("Seguro dos equipamentos", "vol1", "={custo_wp}*1000*{seguro_pct}/12", 0, "Dossiê: 0,5% do valor por ano"),
        ("Reserva para troca de inversores (ano 10 a 12)", "vol1", 1.90, 0, "Dossiê: R$ 0,25 por Wp (não verificado) ÷ 11 anos ÷ 12 meses"),
        ("Inadimplência e vacância", "rec", 0.08, 0, "Dossiê: 8% da receita"),
    ],
    fixos=[
        ("Contabilidade e obrigações fiscais", 800, 1, "ESTIMATIVA"),
        ("Endereço fiscal e sala compartilhada", 400, 1, "ESTIMATIVA: sem sede própria"),
        ("Sistema de cobrança, consultas de crédito e cartório", 400, 1, "ESTIMATIVA"),
        ("Prospecção e visitas (combustível e material)", 600, 1, "ESTIMATIVA"),
        ("Monitoramento remoto e internet dos inversores", 400, 3, "ESTIMATIVA: R$ 50 por sistema"),
        ("Reserva para remover e reinstalar um sistema a cada 3 anos", 600, 13, "ESTIMATIVA: R$ 0,40 por Wp × 50 kWp = R$ 20 mil a cada 3 anos"),
    ],
    tributos=dict(regime=1, anexo=7, aliq_excesso=0.17,
                  nota="Locação de bens móveis no Simples Nacional: tabela do Anexo III sem a parcela do ISS (código 7 do modelo). Com R$ 360 mil por ano a alíquota "
                       "efetiva fica perto de 6%; o dossiê usou 8% (não verificado). Se o fisco tratar a manutenção incluída como serviço, parte da receita paga ISS."),
    ncg=dict(pmr=30, pme=0, pmp=0, nota="Aluguel cobrado por boleto, recebido em até 30 dias. Sem estoque. A integradora é paga na entrega: já está no investimento."),
    maturacao=dict(inicio=3, meses=22, nivel_inicial=0.10, crescimento=(1.0, 1.0, 1.0),
                   nota="Cada sistema leva cerca de 3 meses entre a encomenda e o primeiro aluguel (projeto, parecer da Energisa, instalação e troca do medidor). "
                        "O piloto de 2 sistemas é pago no mês 0 e rende a partir do mês 3. Depois entra um sistema a cada 3 meses (meses 4 a 19) e a carteira "
                        "enche no mês 25. A rampa de receita fica sempre igual ou abaixo da potência já paga. Sem crescimento nos anos 3 a 5: novos sistemas "
                        "dependeriam de reinvestir o caixa."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.75, preco=0.90, cvar=1.08, fixo=1.06, capex=1.15, atraso=4, dur=1.3),
        O=dict(vol=1.15, preco=1.05, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="No pessimista, 2 dos 8 sistemas ficam parados ou sem receber (conexão negada, cliente que sai ou não paga): volume de 75%. O aluguel cai 10%, "
                      "para R$ 0,65 por kWh, igual ao cenário ruim do dossiê. O sistema custa 15% mais (R$ 2,65 por Wp, contra R$ 2,60 do dossiê) e a primeira "
                      "conexão atrasa 4 meses. No otimista a potência é a mesma: o ganho vem de geração medida 15% maior (1.440 kWh por kWp), que permite aluguel "
                      "maior por kWp, e de desconto de 16% em vez de 20%.",
    ),
    implantacao=dict(
        etapas="Mês 0: abrir a empresa, fechar o modelo de contrato, cotar três integradoras, analisar o crédito e assinar com os 2 clientes do piloto, pedir o "
               "parecer de acesso à Energisa e encomendar os 2 sistemas. Meses 1 e 2: instalação, vistoria e troca do medidor. Mês 3: primeiro aluguel. Do mês 4 "
               "ao 19: um sistema novo a cada 3 meses, só depois que o anterior estiver conectado e pagando. Mês 25: carteira cheia, com 8 sistemas.",
        prazo="Cerca de 90 dias entre a assinatura e o primeiro aluguel de cada sistema. O prazo real da Energisa Rondônia para o parecer de acesso e a troca do "
              "medidor não foi verificado e é o maior risco de atraso. Sistemas deste porte em telhado não devem exigir licença ambiental (a confirmar).",
        primeiros_clientes="Lista de 60 empresas com imóvel próprio, consumo de dia e conta acima de R$ 6 mil por mês: postos, supermercados de bairro, clínicas e "
                           "escolas. Chegar por contadores e pela rede dos sócios, pedir 12 contas de luz e balanço e apresentar a simulação de economia. Priorizar "
                           "quem tem bom crédito e prefere guardar o caixa para o próprio negócio. Recusar quem teve crédito negado por restrição.",
        parcerias="Uma ou duas integradoras locais (instalação, manutenção e indicação de clientes, sempre com filtro de crédito próprio), escritórios de "
                  "contabilidade, corretora de seguros e, mais adiante, banco com linha do FNO para financiar a expansão.",
        mvp="Piloto de R$ 300 mil com 2 sistemas. Em 6 meses ele responde quatro perguntas: a Energisa conecta sem exigir obra, o sistema instalado custa perto de "
            "R$ 2,30 por Wp, a geração passa de 1.250 kWh por kWp ao ano e o cliente paga em dia. Se duas respostas forem ruins, parar e vender os 2 sistemas aos "
            "próprios clientes. Mesmo com tudo certo, o caso não paga o custo de capital em 5 anos: só vale para quem aceita retorno lento em troca de lastro em "
            "equipamento.",
    ),
    riscos=[
        ("Energisa nega ou condiciona a conexão por inversão de fluxo", "Pedir o parecer de acesso antes de comprar o equipamento; preferir clientes com consumo de dia alto, "
                                                                     "que injetam pouco na rede; cláusula que cancela o contrato sem multa se a conexão for negada"),
        ("Inadimplência ou saída do cliente (aluga quem não consegue crédito)", "Análise de crédito com balanço e contas de luz; só imóvel próprio ou locação longa com anuência do "
                                                                              "dono; fiador ou garantia; multa de saída; direito de retirar o sistema; reserva mensal para remoção"),
        ("Fio B maior e regra incerta a partir de 2029 reduzem a economia do cliente", "Dimensionar o sistema para o consumo de dia (pouca injeção); o desconto de 20% dá folga; "
                                                                                     "contrato de valor fixo com reajuste pela inflação"),
        ("Sistema instalado custa mais que R$ 2,30 por Wp em Porto Velho", "Três cotações antes do piloto; comprar kits em lote para os sistemas 3 a 8; o cenário pessimista usa R$ 2,65"),
        ("Tarifa real menor que R$ 1,00 por kWh, ou desconto do mercado livre na baixa tensão", "Conferir a tarifa homologada por classe antes do piloto; contrato com valor fixo e multa; "
                                                                                             "vender também a previsibilidade de 10 anos"),
        ("Capital preso: o dinheiro volta em mais de 5 anos e fica em 8 telhados", "Opção de compra pelo cliente a partir do ano 5; crescer só com o caixa gerado; "
                                                                                 "não tomar dívida de mercado a 18% ao ano"),
        ("Furto, raio, vendaval ou dano ao telhado do cliente", "Seguro de 0,5% do valor por ano; laudo do telhado antes de instalar; integradora responde pela instalação"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=1, tecnologia=2,
                          nota="Depende do parecer de acesso da Energisa e das regras da ANEEL; sem frota nem estoque; técnica conhecida e terceirizada."),
        risco=dict(mercado=3, preco=2, regulatorio=4, execucao=2, concentracao=4,
                   nota="Aluguel fixo em contrato, mas só 8 clientes, seleção adversa de crédito, Fio B crescente e regra incerta depois de 2028."),
        escalabilidade=dict(replicabilidade=2, mercado=3, independencia=4,
                            nota="Roda quase sem os sócios, mas cada sistema novo pede R$ 115 mil: só cresce com capital ou dívida barata."),
        aderencia=dict(engenharia=4, juridico=4, financas=5, dados_ia=3, gestao=2,
                       nota="Negócio de contrato, crédito e precificação, com engenharia para fiscalizar a conexão; pouca gestão de pessoas."),
    ),
)
