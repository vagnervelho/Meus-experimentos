# -*- coding: utf-8 -*-
"""BC34 — Gestão de energia e migração de empresas ao mercado livre. Dossiê: pesquisa/08_energia_tecnologia_servicos.md, seção 2."""

CASO = dict(
    cod="BC34", aba="BC34_Gestao_Energia",
    nome="Gestão de energia e migração de empresas ao mercado livre (24 unidades de média tensão e canal de baixa tensão)",
    segmento="Energia",
    resumo="Consultoria que audita faturas e leva empresas ao mercado livre de energia, como gestora e canal de comercializadoras. No cenário base mal cobre o custo de capital.",
    descricao=dict(
        modelo="A empresa não compra nem vende energia. O cliente de média e alta tensão (Grupo A) paga R$ 1.500 por mês por unidade consumidora para ter as faturas "
               "conferidas, a demanda contratada ajustada e o contrato no mercado livre acompanhado. A porta de entrada é a auditoria de faturas, paga com 20% da "
               "economia de 12 meses (cerca de R$ 3.000 por projeto). Depois da abertura da baixa tensão, em 25/11/2027, a empresa vende também como canal de "
               "comercializadoras varejistas e recebe comissão mensal por cliente migrado.",
        problema="O empresário não sabe ler a fatura. Paga demanda contratada que não usa, multas por ultrapassagem e não tem como comparar as ofertas do mercado "
                 "livre. Vendedores anunciam economia de até 30%, mas os preços do mercado livre subiram de 59% a 121% em dois anos. Falta em Porto Velho alguém "
                 "local e independente que faça a conta e responda por ela.",
        publico="Estimativa do dossiê, com confiança baixa: 500 a 800 unidades de média e alta tensão em Porto Velho e cerca de 1.500 em Rondônia; parte já migrou "
                "desde 2024. Na baixa tensão, a partir de novembro de 2027: 7.089 empresas de comércio, 812 indústrias e 1.036 de alojamento e alimentação (IBGE, "
                "2024). Órgãos públicos ficam fora do caso-base: compram da distribuidora sem licitação e teriam de licitar para migrar.",
        produtos="Auditoria de faturas e de demanda contratada com taxa de êxito (cerca de R$ 3.000); gestão mensal de energia por unidade (R$ 1.500); estudo e "
                 "condução da migração ao mercado livre; na baixa tensão, comparação de ofertas e contratação com comercializadora parceira, sem custo para o "
                 "cliente (a empresa recebe comissão). Segunda fase: estudos de energia solar e de eficiência para a mesma carteira.",
        diferenciais="Presença local e independência frente às comercializadoras ligadas às grandes distribuidoras. Engenharia para o estudo técnico, finanças e "
                     "precificação para comparar a tarifa regulada com as ofertas, advogados para ler contratos de energia e dados para ler centenas de faturas de "
                     "forma automática. A pesquisa não identificou gestora independente com sede em Rondônia.",
        expansao="Levar a carteira a 60 unidades do Grupo A, escala em que a conta do dossiê chega a 46% de margem antes do pró-labore. Atender Ariquemes, Ji-Paraná "
                 "e Rio Branco à distância. Em 25/11/2028 abre o restante da baixa tensão, inclusive residências. O caminho mais provável é virar a linha de gestão "
                 "de energia de uma empresa de engenharia elétrica do grupo (ver BC04), que divide sala, engenheiro e carteira de clientes.",
    ),
    mercado=dict(
        porque_pvh="A capital reúne 7.089 empresas de comércio, 812 indústrias e 1.036 de alojamento e alimentação, que poderão escolher o fornecedor de energia a "
                   "partir de 25/11/2027. A pesquisa não achou gestora independente com sede em Rondônia e contou só 3 empresas de comércio atacadista de energia "
                   "na cidade (IBGE, 2024). Quem tiver carteira e confiança local antes da abertura chega na frente dos vendedores de fora.",
        demanda="Grupo A: estimativa de 500 a 800 unidades em Porto Velho (700 mil unidades da distribuidora × 0,22%, números não verificados). O caso assume 24 "
                "unidades sob gestão perto do mês 24 e 31 no ano 5, de 3% a 6% do parque. Baixa tensão: 8.937 empresas elegíveis; o caso assume 150 clientes perto "
                "do mês 24 (1,7%) e 195 no ano 5. No Brasil, as migrações passaram de 7.397 unidades em 2023 para 26.834 em 2025 e o mercado livre já responde por "
                "44,8% do consumo.",
        clientes="Donos e diretores financeiros de supermercados, indústrias, hospitais, hotéis e faculdades com transformador próprio. Compram economia comprovada e "
                 "alguém que responda pela conta. Pagam por boleto em 30 dias. Na baixa tensão, o comerciante com conta de R$ 1 mil a R$ 5 mil por mês decide por "
                 "preço e simplicidade.",
        concorrentes="Nenhuma gestora independente com sede em Rondônia identificada na pesquisa (confirmar em campo). Há 3 empresas de comércio atacadista de energia "
                     "em Porto Velho, sem nome identificado. Um comentário de leitor em portal local diz que a comercializadora do grupo Energisa domina o mercado "
                     "livre no estado (evidência fraca). Na baixa tensão, a venda em massa será de bancos, distribuidoras e plataformas digitais. Competir com "
                     "independência, visita presencial e conta auditada.",
        barreiras="Consultoria e gestão não pedem autorização específica. Estudos e laudos elétricos pedem engenheiro eletricista com registro no conselho de "
                  "engenharia (CREA-RO): ponto não verificado. Ser comercializadora varejista exige autorização da agência reguladora (ANEEL), adesão à câmara de "
                  "comercialização de energia e capital da ordem de R$ 1 a 2 milhões: fica fora do caso. A barreira real é a confiança do cliente e um bom contrato "
                  "de canal com as comercializadoras.",
        riscos_comerciais="A remuneração não tem fonte verificada: a mensalidade de R$ 1.500 e a comissão de 2,5% da conta são hipóteses. Em conta de R$ 25 mil a "
                          "mensalidade leva 6% da fatura; se a economia real no mercado livre ficar perto de 10%, o cliente pressiona o preço. O cliente pode fazer "
                          "o estudo e migrar direto com a comercializadora. A economia tende a ser menor que a anunciada, porque os preços do mercado livre subiram.",
    ),
    fontes=[
        ("IBGE, cadastro de empresas 2024: 7.089 empresas de comércio, 812 indústrias, 1.036 de alojamento e alimentação e 3 de comércio atacadista de energia em Porto Velho",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Lei 15.269/2025: abertura do mercado livre para a baixa tensão comercial e industrial em 25/11/2027 e para os demais em 25/11/2028",
         "https://www.gov.br/mme/pt-br/acesso-a-informacao/legislacao/leis/lei-n-15-269-2025.pdf", "alta"),
        ("Decreto 13.097, de 12/08/2026: regras da abertura (volta ao mercado regulado com aviso de 1 ano; produto padrão a definir pela ANEEL)",
         "https://www.planalto.gov.br/ccivil_03/_Ato2023-2026/2026/decreto/d13097.htm", "alta"),
        ("Cenário Energia (02/12/2026): a baixa tensão não terá troca obrigatória de medidor",
         "https://cenarioenergia.com.br/2026/12/02/mercado-livre-de-energia-na-baixa-tensao-dispensara-troca-obrigatoria-de-medidor/", "média"),
        ("O Setor Elétrico: todo consumidor de média e alta tensão pode migrar desde janeiro de 2024",
         "https://www.osetoreletrico.com.br/mercado-livre-de-energia-entenda-como-funciona-a-migracao-e-as-regras-para-contratacao-de-energia/", "alta"),
        ("Diário do Nordeste (dados da câmara de comercialização): migrações no Brasil de 7.397 unidades em 2023 para 26.834 em 2025",
         "https://diariodonordeste.verdesmares.com.br/opiniao/colunistas/mariana-lemos/ceara-e-o-7-em-migracoes-ao-mercado-livre-de-energia-setor-preve-alta-com-abertura-a-residencias-1.3785782", "média"),
        ("Cenário Energia (12/08/2026): o mercado livre responde por 44,8% do consumo nacional",
         "https://cenarioenergia.com.br/2026/08/12/mercado-livre-ja-responde-por-448-do-consumo-de-energia-mas-gestao-vira-desafio-para-empresas/", "média"),
        ("Monitor Mercantil: preço da energia no mercado livre sobe 59% em dois anos (outra fonte fala em 121%)",
         "https://monitormercantil.com.br/preco-da-energia-no-mercado-livre-dispara-59-em-dois-anos/", "média"),
        ("Monitor Mercantil: estudo aponta concentração do mercado livre nas comercializadoras ligadas às grandes distribuidoras",
         "https://monitormercantil.com.br/estudo-revela-oligopolio-no-mercado-livre-de-energia-pelas-grandes-distribuidoras/", "média"),
        ("Monitor Mercantil (fonte de vendedor): economia de até 30% com comercializador varejista",
         "https://monitormercantil.com.br/empresas-podem-economizar-at-30-na-conta-de-energia-com-assessoria-do-comercializador-varejista/", "baixa"),
        ("Dossiê de pesquisa do estudo (dossiê 08, seção 2): conta de referência com 60 unidades, cenário prudente de 20 a 30 unidades e lacunas. "
         "Remuneração de gestoras e número de unidades do Grupo A em Rondônia não foram verificados", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Sala comercial alugada de 40 m² (R$ 28 por m², mais condomínio). Sem loja e sem estoque. O trabalho é de escritório, com visitas às unidades dos "
                  "clientes para medições e reuniões.",
        equipamentos="Um analisador de qualidade de energia trifásico, alicates e registradores para as medições em campo; notebooks e celulares. Sem veículo próprio: "
                     "os deslocamentos usam o carro dos sócios e do consultor, com reembolso por quilômetro.",
        sistemas="Leitor automático de faturas (extrai demanda, consumo, multas e tributos de cada conta), simulador que compara a tarifa regulada com as ofertas do "
                 "mercado livre e painel mensal para o cliente. É onde dados e IA ajudam de verdade: um analista acompanha dezenas de unidades. Sistema de "
                 "relacionamento com clientes para o funil da baixa tensão.",
        fornecedores="Comercializadoras varejistas parceiras (pelo menos duas, para manter a independência), plataforma de medição remota, fornecedor do analisador de "
                     "energia (vem do Centro-Sul, com frete) e contabilidade.",
        papel_socios="Um sócio como gestor e vendedor consultivo: meio período no começo e três quartos do tempo a partir da abertura da baixa tensão. Um sócio "
                     "engenheiro em um quarto do tempo, subindo para 40%, nos estudos tarifários e na responsabilidade técnica. Um sócio de finanças, precificação e "
                     "dados em um dia por semana. Os advogados revisam contratos de energia e de canal por demanda. Se nenhum sócio tiver atribuição em elétrica, o "
                     "mesmo valor paga um engenheiro eletricista por demanda.",
        especialistas="Engenheiro eletricista com registro no CREA-RO, analista de energia com experiência em faturas de média tensão e, de preferência, um consultor "
                      "que já tenha trabalhado em comercializadora ou distribuidora. Treinamento nas regras do mercado livre para toda a equipe.",
        complexidade="Baixa na operação e alta na venda. Não há estoque, frota nem obra. O difícil é convencer o cliente a pagar mensalidade por um serviço que a "
                     "comercializadora diz incluir no preço, e acompanhar regras que a ANEEL ainda vai detalhar.",
    ),
    pessoal=[
        ("Analista de energia (faturas, medição e relatórios)", 1, 4000, 3, "Dossiê: analista a R$ 5,4 mil por mês com encargos"),
        ("Consultor comercial (baixa tensão e pré-venda)", 1, 2800, 9, "ESTIMATIVA: fixo de vendedor externo; recebe também comissão variável"),
        ("Assistente de retaguarda (cadastros, migrações e cobrança)", 1, 2000, 19, "ESTIMATIVA: entra quando a carteira passa de 100 clientes; dá capacidade para os anos 3 a 5"),
    ],
    socios=[
        ("Gestor geral e vendedor consultivo", 1, 8000, 0.5, 1, "Meio período no começo"),
        ("Gestor geral: reforço na abertura da baixa tensão", 1, 8000, 0.25, 10, "Passa a três quartos do tempo"),
        ("Engenheiro: estudos tarifários e responsabilidade técnica", 1, 9700, 0.25, 2, "Um quarto do tempo"),
        ("Engenheiro: reforço com a carteira maior", 1, 9700, 0.15, 13, "Passa a 40% do tempo"),
        ("Finanças, precificação e dados", 1, 8000, 0.2, 1, "Um dia por semana"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Tecnologia e sistemas", "Leitor automático de faturas, simulador tarifário e painel do cliente", 35000, 0, 4, 0.0,
         "ESTIMATIVA: desenvolvimento pelos sócios de tecnologia com apoio de terceiros"),
        ("Equipamentos e máquinas", "Analisador de qualidade de energia, alicates e registradores, com frete", 28000, 0, 8, 0.30, "ESTIMATIVA: cotar"),
        ("Equipamentos e máquinas", "Notebooks, monitores e celulares (3 postos)", 21000, 0, 4, 0.10, "ESTIMATIVA: R$ 7 mil por posto"),
        ("Equipamentos e máquinas", "Postos de trabalho do consultor comercial e da retaguarda", 12000, 9, 4, 0.10, "ESTIMATIVA"),
        ("Instalações e obras", "Mobiliário e adequação da sala de 40 m²", 12000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, registro no CREA-RO, cursos sobre o mercado livre e contratos de canal", 18000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Site, material técnico e evento com associações empresariais", 15000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Campanha de pré-cadastro da baixa tensão (comércio e indústria)", 20000, 8, 0, 0.0,
         "ESTIMATIVA: três meses antes das primeiras migrações"),
    ],
    giro=300000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=120000, texto="Dois sócios em meio período e um analista, só com auditoria de faturas e ajuste de demanda no Grupo A, pagos por taxa de êxito, por "
                               "9 meses. Valida se o cliente aceita a mensalidade de R$ 1.500 e quantas auditorias viram contrato de gestão. Meta: 8 contratos "
                               "em 9 meses. Sem isso, não contratar o consultor da baixa tensão."),
    drivers=[
        ("unid_ga", "Unidades do Grupo A sob gestão na maturidade", "unidades", 24,
         "Dossiê: cenário prudente de 20 a 30 unidades em 3 anos; 3% a 5% das 500 a 800 unidades estimadas em Porto Velho", "int", True),
        ("mensal_ga", "Mensalidade de gestão por unidade do Grupo A", "R$/mês", 1500,
         "Dossiê (não verificado): faixa de R$ 800 a R$ 3.000; a conta de referência usa R$ 1.500. VALIDAR com 10 a 15 cotações", "brl", True),
        ("aud_mes", "Auditorias de faturas e de demanda por mês", "projetos", 3, "ESTIMATIVA: porta de entrada para o contrato de gestão", "num"),
        ("conta_ga", "Conta de energia média do cliente auditado", "R$/mês", 25000, "ESTIMATIVA: unidade pequena de média tensão", "brl"),
        ("econ_aud", "Economia média encontrada na auditoria", "%", 0.05, "ESTIMATIVA conservadora (demanda contratada, enquadramento tarifário e multas)", "pct"),
        ("taxa_exito", "Taxa de êxito sobre a economia de 12 meses", "%", 0.20, "Dossiê (não verificado): 10% a 30% da economia; meio da faixa", "pct"),
        ("preco_aud", "Receita por auditoria (derivado)", "R$", "={conta_ga}*{econ_aud}*12*{taxa_exito}", "Conta × economia × 12 meses × taxa de êxito", "brl"),
        ("cli_bt", "Clientes de baixa tensão na carteira do canal na maturidade", "clientes", 150,
         "ESTIMATIVA: 1,7% das 8.937 empresas elegíveis (IBGE 2024); venda em massa será de bancos e plataformas", "int", True),
        ("conta_bt", "Conta média do cliente de baixa tensão", "R$/mês", 2500, "Dossiê: R$ 1 mil a R$ 5 mil por mês; abaixo do meio da faixa", "brl"),
        ("comis_bt", "Comissão do canal sobre a conta do cliente", "%", 0.025,
         "ESTIMATIVA sem fonte: quem define é a comercializadora. VALIDAR em contrato antes de contratar equipe", "pct2", True),
        ("comis_cli", "Comissão mensal por cliente de baixa tensão (derivado)", "R$/mês", "={conta_bt}*{comis_bt}", "", "brl2"),
        ("telemetria", "Medição remota e plataforma por unidade do Grupo A", "R$/mês", 60, "ESTIMATIVA", "brl"),
    ],
    receitas=[
        ("Gestão mensal de unidades do Grupo A (média e alta tensão)", "unidades/mês", "={unid_ga}", "={mensal_ga}"),
        ("Auditoria de faturas e ajuste de demanda (taxa de êxito)", "projetos/mês", "={aud_mes}", "={preco_aud}"),
        ("Comissão de canal na baixa tensão (a partir de março de 2028)", "clientes/mês", "={cli_bt}", "={comis_cli}", 13),
    ],
    cvar=[
        ("Medição remota e plataforma por unidade do Grupo A", "vol1", "={telemetria}", 0, "ESTIMATIVA"),
        ("Comissão de indicação (contadores e parceiros)", "rec1", 0.05, 0, "ESTIMATIVA"),
        ("Custo de campo das auditorias (deslocamento e medições)", "rec2", 0.08, 0, "ESTIMATIVA"),
        ("Comissão do consultor comercial sobre a baixa tensão", "rec3", 0.15, 0, "ESTIMATIVA"),
        ("Inadimplência", "rec", 0.015, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel e condomínio da sala (40 m²)", 1500, 1, "Dossiê: sala a R$ 28 por m², mais condomínio"),
        ("Contabilidade", 900, 1, "ESTIMATIVA"),
        ("Informações de mercado, cursos e anuidade do CREA", 700, 1, "ESTIMATIVA"),
        ("Internet, telefonia e energia da sala", 600, 1, "ESTIMATIVA"),
        ("Marketing e prospecção (eventos e associações)", 2000, 2, "ESTIMATIVA"),
        ("Plataforma de faturas, sistema de clientes e assinaturas", 1800, 3, "ESTIMATIVA"),
        ("Deslocamentos com reembolso por quilômetro", 900, 3, "ESTIMATIVA: cerca de 1.200 km por mês; gasolina a R$ 7,40 por litro"),
        ("Seguro de responsabilidade civil profissional", 400, 3, "ESTIMATIVA"),
        ("Marketing contínuo da baixa tensão", 1500, 9, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=6, aliq_excesso=0.17,
                  nota="Consultoria e intermediação: Simples Nacional, Anexo V, que passa ao Anexo III quando folha e pró-labore somam 28% da receita ou mais. "
                       "É o caso aqui: a alíquota efetiva fica perto de 11% com R$ 700 mil por ano."),
    ncg=dict(pmr=30, pme=0, pmp=0, nota="Empresas pagam por boleto em 30 dias; comissões das comercializadoras entram no mês seguinte. Sem estoque."),
    maturacao=dict(inicio=3, meses=22, nivel_inicial=0.10, crescimento=(1.10, 1.20, 1.30),
                   nota="Meses 1 e 2: abertura, sistema e auditorias de demonstração. Vendas a partir de maio de 2027. Contratos de gestão entram um a um: 22 meses "
                        "até 24 unidades. A baixa tensão abre em 25/11/2027 (mês 9) e as comissões entram a partir do mês 13. Os anos 3 a 5 crescem até 31 unidades "
                        "e 195 clientes de baixa tensão, com a equipe já contratada (a conta do dossiê atende 60 unidades com engenheiro, analista e comercial)."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.70, preco=0.90, cvar=1.08, fixo=1.06, capex=1.10, atraso=4, dur=1.3),
        O=dict(vol=1.25, preco=1.05, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Mercado novo e remuneração sem fonte verificada. O pessimista fica com 17 unidades do Grupo A e 105 clientes de baixa tensão, mensalidade "
                      "de R$ 1.350, quatro meses de atraso e maturação 30% mais longa: é o que acontece se as comercializadoras nacionais ficarem com os melhores "
                      "clientes ou se a regra da baixa tensão atrasar. O otimista chega a 30 unidades, o teto do cenário prudente do dossiê, com mensalidade de R$ 1.575. "
                      "No pessimista o modelo mantém a equipe por 5 anos e pede R$ 607 mil além do planejado; na prática os sócios parariam antes, pelos "
                      "gatilhos da versão reduzida.",
    ),
    indicadores=dict(
        leitura="No cenário base a taxa de retorno real é de 21,0% ao ano, contra custo de capital de 16,7%, e o valor presente líquido é de só R$ 59 mil sobre "
                "R$ 442 mil investidos. Esse ganho vem do valor de venda da empresa no ano 5: sem ele a taxa cai para 3,3% ao ano. O investimento volta em 57 meses "
                "e o resultado operacional mensal só fica positivo no mês 21. Uma queda de 10% no preço ou no volume tira cerca de R$ 185 mil do valor presente e o "
                "torna negativo. O valor presente esperado, que pondera os três cenários, é negativo em R$ 44,5 mil. No pessimista o negócio não chega ao "
                "equilíbrio. Leitura honesta: o caso não paga o custo de capital com folga. Faz sentido como linha de uma empresa de engenharia do grupo, com "
                "custo fixo dividido, e não como negócio isolado."),
    implantacao=dict(
        etapas="Mês 0: abrir a empresa, registrar no CREA-RO, montar o leitor de faturas e assinar contrato de canal com duas comercializadoras. Meses 1 e 2: "
               "auditorias de demonstração em 5 a 8 empresas conhecidas. Mês 3 (maio de 2027): primeiras auditorias pagas e contratos de gestão. Mês 8: campanha de "
               "pré-cadastro da baixa tensão. Mês 9: abertura da baixa tensão, em 25/11/2027. Mês 13: primeiras comissões.",
        prazo="Cerca de 60 a 90 dias entre a decisão e a primeira nota fiscal. Não há licença demorada. A migração de cada cliente do Grupo A leva meses, por causa "
              "do aviso prévio à distribuidora (prazo a confirmar).",
        primeiros_clientes="Lista das empresas com transformador próprio: supermercados, hospitais, indústrias, hotéis e faculdades. Auditoria de faturas sem custo "
                           "fixo, paga só com parte da economia. Indicações de contadores e de associações empresariais. Na baixa tensão, pré-cadastro com simulação "
                           "de economia a partir da fatura enviada pelo celular.",
        parcerias="Comercializadoras varejistas (contrato de canal), escritórios de contabilidade, associações comerciais e industriais, integradores de energia "
                  "solar e empresas de manutenção elétrica.",
        mvp="Dois sócios em meio período e um analista, só com auditoria de faturas e ajuste de demanda no Grupo A: R$ 120 mil por 9 meses. Se a carteira não "
            "chegar a 8 contratos de gestão ou a mensalidade média ficar abaixo de R$ 1.200, parar antes de contratar o consultor da baixa tensão. "
            "Recomendação: começar por esta versão, porque o caso completo só empata o custo de capital (valor presente de R$ 59 mil no cenário base e "
            "negativo na média dos cenários).",
    ),
    riscos=[
        ("Cliente não aceita pagar mensalidade de R$ 1.500 pela gestão", "Fazer 10 a 15 cotações e entrevistas antes de abrir; começar por taxa de êxito; ver o ponto "
                                                                        "de equilíbrio na seção de indicadores"),
        ("Cliente faz o estudo e migra direto com a comercializadora", "Contrato que remunera o estudo; receber também como canal da comercializadora escolhida"),
        ("Economia real menor que a prometida, com preços do mercado livre em alta", "Prometer só o que o simulador mostra; vender auditoria e ajuste de demanda, que "
                                                                                    "não dependem do mercado livre"),
        ("Regras da baixa tensão ainda abertas na ANEEL (produto padrão e preços de referência)", "Tratar a baixa tensão como opção: campanha só no mês 8 e consultor "
                                                                                                 "só no mês 9; adiar os dois se a regra atrasar"),
        ("Comissão de canal menor que 2,5% da conta ou paga uma única vez", "Negociar com duas ou três comercializadoras antes de abrir; não contratar equipe fixa para "
                                                                           "a baixa tensão sem contrato assinado"),
        ("Mercado concentrado nas comercializadoras ligadas às distribuidoras", "Posicionar a empresa como independente e local; buscar contas de porte médio, que as "
                                                                               "grandes atendem à distância"),
        ("Dependência dos sócios e do engenheiro", "Método documentado, sistema próprio e analista treinado desde o mês 3"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=1, tecnologia=3, nota="Sem autorização específica, mas com regras da ANEEL ainda abertas e engenheiro eletricista; sem estoque nem frota."),
        risco=dict(mercado=4, preco=4, regulatorio=4, execucao=2, concentracao=3,
                   nota="Remuneração sem fonte verificada, concorrência de comercializadoras nacionais e regra da baixa tensão ainda em definição."),
        escalabilidade=dict(replicabilidade=4, mercado=3, independencia=2,
                            nota="Atende outras cidades à distância com pouco capital, mas a venda consultiva depende dos sócios e do engenheiro."),
        aderencia=dict(engenharia=4, juridico=4, financas=5, dados_ia=5, gestao=3,
                       nota="Ler faturas com dados, comparar tarifas e redigir contratos de energia é o que o grupo sabe fazer."),
    ),
)
