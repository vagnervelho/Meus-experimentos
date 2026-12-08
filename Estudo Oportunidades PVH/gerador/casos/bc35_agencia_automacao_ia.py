# -*- coding: utf-8 -*-
"""BC35 — Agência de automação e inteligência artificial para pequenas e médias empresas. Dossiê: pesquisa/08_energia_tecnologia_servicos.md, seção 3."""

CASO = dict(
    cod="BC35", aba="BC35_Agencia_IA",
    nome="Agência de automação e inteligência artificial para pequenas e médias empresas (50 clientes recorrentes e projetos sob medida)",
    segmento="Tecnologia e serviços profissionais",
    resumo="Implanta atendimento por WhatsApp com inteligência artificial, automação de rotinas e painéis de indicadores para escritórios, clínicas e revendas, "
           "com taxa de implantação e mensalidade. PLACEHOLDER_RESUMO",
    indicadores=dict(
        leitura="PLACEHOLDER_LEITURA",
    ),
    descricao=dict(
        modelo="O cliente paga uma taxa de implantação (R$ 5.000 no caso-base) e uma mensalidade (R$ 1.500) para ter atendimento por WhatsApp com inteligência "
               "artificial (IA) e rotinas automáticas de cobrança, agendamento, documentos e triagem de processos. A agência monta tudo sobre infraestrutura própria "
               "de baixo custo e cuida da manutenção. Projetos sob medida, como painéis de indicadores, são vendidos à parte por R$ 20 mil em média. Com 50 clientes "
               "a receita chega a R$ 97,5 mil por mês, 77% dela recorrente.",
        problema="Escritórios de advocacia e de contabilidade, clínicas e revendas perdem horas em tarefas repetidas: responder as mesmas perguntas, cobrar, agendar, "
                 "conferir documentos e prazos. As plataformas prontas custam de R$ 99 a R$ 1.200 por mês, mas o dono não tem tempo nem técnica para configurar, ligar "
                 "ao sistema que já usa e manter. A pesquisa não achou evidência de adoção de IA pelas empresas locais: a dor existe, a disposição de pagar ainda não "
                 "foi medida.",
        publico="Porto Velho tem 20.167 empresas formais (IBGE, 2024). Os setores-alvo somam 2.102: 658 escritórios jurídicos, 281 de contabilidade, 912 consultórios "
                "e clínicas, 122 imobiliárias e 129 corretoras de seguros. Há ainda 4.728 varejistas, entre eles as revendas agropecuárias. A maioria é muito pequena: "
                "os escritórios jurídicos têm 1,8 pessoa em média e os de contabilidade, 5,1.",
        produtos="Atendente virtual no WhatsApp com IA e passagem para atendente humano (implantação de R$ 5.000 e mensalidade de R$ 1.500); automação de cobrança, "
                 "agendamento, emissão de documentos e triagem de processos, dentro da mensalidade; projetos sob medida de painéis de indicadores e integrações "
                 "(R$ 20 mil em média); contrato e desenho de dados de acordo com a Lei Geral de Proteção de Dados (LGPD) e com o sigilo profissional.",
        diferenciais="O grupo reúne tecnologia e IA, advocacia, finanças, dados e precificação. Isso permite vender um produto pronto por setor, começando pelo que os "
                     "sócios conhecem por dentro: o escritório de advocacia e o de contabilidade. O sócio advogado resolve o que trava a compra nesses setores: sigilo, "
                     "contrato e tratamento de dados. A vantagem é frágil: a técnica não é exclusiva e qualquer profissional autônomo monta algo parecido com custo baixo.",
        expansao="Vender os mesmos produtos por setor para fora de Rondônia, pela internet, sem abrir filial. Usar a equipe como motor de produtividade dos outros "
                 "negócios do grupo, em especial o de gestão financeira terceirizada estudado no mesmo dossiê. Se a mensalidade cair com a comoditização, migrar a "
                 "receita para projetos de dados e automações de maior valor.",
    ),
    mercado=dict(
        porque_pvh="Capital com 20.167 empresas formais e muitos escritórios e clínicas pequenos, que atendem por WhatsApp e não têm equipe de tecnologia. A pesquisa "
                   "não identificou nenhuma agência de IA com sede em Porto Velho ou em Rondônia. A proximidade conta na venda para advogados, contadores e médicos, "
                   "que compram de quem conhecem. Mas o serviço é digital: o concorrente de fora vende aqui pela internet, e a agência também pode vender para fora.",
        demanda="Setores-alvo: 2.102 empresas (658 escritórios jurídicos, 281 de contabilidade, 912 clínicas, 122 imobiliárias e 129 corretoras de seguros), fora "
                "4.728 varejistas (IBGE, 2024). O caso-base assume 50 clientes recorrentes ao fim de 20 meses de venda, 2,4% dos setores-alvo, e 9 projetos sob medida "
                "por ano. Com cancelamento de 3% ao mês (não verificado), é preciso vender 18 contratos por ano só para manter a base. ESTIMATIVA: a pesquisa não "
                "achou nenhuma evidência de adoção de IA nem de preço pago por empresas locais.",
        clientes="Donos e sócios de escritórios, clínicas e revendas com 5 a 30 pessoas. Compram menos trabalho repetido, resposta mais rápida ao cliente deles e "
                 "cobrança em dia. Decidem rápido, mas cancelam rápido se não virem resultado em dois ou três meses. Pagam a mensalidade por boleto ou Pix.",
        concorrentes="Nenhuma agência de IA com sede em Porto Velho ou em Rondônia foi identificada na pesquisa (confirmar em campo). A oferta local de tecnologia é "
                     "de microempresas: 172 empresas de serviços de tecnologia com 411 pessoas, 47 de desenvolvimento sob encomenda, 48 de consultoria e 86 agências de "
                     "publicidade. Qualquer uma pode revender um atendente virtual. Pela internet concorrem plataformas nacionais e estrangeiras como SleekFlow, Digisac "
                     "e AiSensy. Competir com produto pronto por setor, contrato de dados e atendimento presencial.",
        barreiras="Praticamente nenhuma. Não há licença, o capital é baixo e a infraestrutura própria (servidor, conexão oficial do WhatsApp, orquestrador de "
                  "automações e modelos de IA) custa pouco. A Lei Geral de Proteção de Dados e o sigilo profissional de advogados e de profissionais de saúde pedem "
                  "contrato e desenho de dados cuidadosos: é a única barreira que o grupo levanta melhor que um autônomo. A dificuldade real é reter clientes e os "
                  "dois ou três técnicos.",
        riscos_comerciais="Nenhum preço local foi confirmado: a mensalidade de R$ 1.500 e a implantação de R$ 5.000 são hipóteses. As plataformas embutem IA e "
                          "empurram o preço para baixo. O valor por cliente é baixo e o cancelamento é alto: a 3% ao mês a base inteira gira em menos de três anos. "
                          "A Meta, dona do WhatsApp, passaria a cobrar cada resposta de serviço além das 1.000 primeiras por número por mês desde outubro de 2026 "
                          "(fonte de baixa confiança, confirmar).",
    ),
    fontes=[
        ("IBGE, cadastro de empresas 2024, Porto Velho: 20.167 empresas; 658 escritórios jurídicos, 281 de contabilidade, 912 clínicas, 122 imobiliárias, 129 corretoras "
         "de seguros e 4.728 varejistas; 172 empresas de serviços de tecnologia com 411 pessoas",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Digisac (fornecedor): plataformas de atendente virtual para pequenas empresas custam de R$ 99 a R$ 1.200 por mês e a implantação, de R$ 500 a R$ 5.000",
         "https://digisac.com.br/blog/quanto-custa-um-chatbot-para-whatsapp-e-como-calcular-o-retorno", "média"),
        ("SleekFlow (fornecedor): projetos de agente de IA sob medida custam de US$ 5 mil a US$ 25 mil iniciais",
         "https://sleekflow.io/pt-br/blog/quanto-custa-agente-IA", "baixa"),
        ("Aurora Inbox (fornecedor): custo de automatizar o WhatsApp com IA em 2026, mesma faixa de US$ 5 mil a US$ 25 mil para projetos sob medida",
         "https://www.aurorainbox.com/pt/2026/05/25/quanto-custara-automatizar-a-ia-do-whatsapp-ate-2026/", "baixa"),
        ("eesel: desde 1º/10/2026 a Meta cobraria cada resposta de serviço além das primeiras 1.000 por número por mês (confirmar)",
         "https://www.eesel.ai/pt/blog/whatsapp-ai-chatbot", "baixa"),
        ("Hora de Codar: o custo mensal de infraestrutura própria (servidor, conexão do WhatsApp, orquestrador e modelos) é baixo, o que facilita a entrada de autônomos",
         "https://horadecodar.com.br/custo-atendimento-ia-whatsapp/", "média"),
        ("Dossiê de pesquisa do estudo (arquivo 08, seção 3): conta de referência com 50 clientes a R$ 1.500 e R$ 25 mil de projetos por mês; preços de agência não "
         "verificados (implantação de R$ 3 mil a R$ 15 mil, mensalidade de R$ 800 a R$ 3.000, projetos de R$ 15 mil a R$ 40 mil); nenhum preço local encontrado", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Sala comercial alugada de 40 m² (R$ 28 por m², mais condomínio) para seis postos de trabalho e reuniões com clientes. Não há loja nem estoque. "
                  "Parte da equipe técnica pode trabalhar de fora de Porto Velho.",
        equipamentos="Seis notebooks de trabalho (três no início e três com as contratações do primeiro ano), monitores, mobiliário e dois links de internet. "
                     "Sem veículo: as visitas são feitas com carro próprio e reembolso.",
        sistemas="Aqui a tecnologia é o próprio produto. Servidor em nuvem, conexão oficial do WhatsApp, orquestrador de automações e modelos de IA pagos por uso "
                 "(8% da receita no caso-base). Um modelo de produto por setor reaproveita a maior parte do trabalho de um cliente para o outro. Painel interno com "
                 "uso por cliente, custo de mensagens e sinais de cancelamento, para agir antes de o cliente sair.",
        fornecedores="Provedores de nuvem e de modelos de IA, provedor oficial de mensagens do WhatsApp (regras e preços definidos pela Meta), ferramentas de automação "
                     "e de gestão de clientes. Todos cobram por uso, parte em dólar. Contabilidade terceirizada.",
        papel_socios="Um sócio de tecnologia em tempo integral desde o mês 1: desenha os produtos, entrega os primeiros clientes e lidera os desenvolvedores. Um sócio "
                     "em meio período na gestão e na venda consultiva, que também cuida do financeiro e dos preços. O sócio advogado dedica cerca de 4 horas por "
                     "semana a contratos, proteção de dados e sigilo. Os demais ficam no conselho, sem pró-labore.",
        especialistas="Dois desenvolvedores de automação e integrações (R$ 6.000 cada, um no mês 4 e outro no mês 14), um executivo de vendas com comissão (mês 8) e um "
                      "analista de sucesso do cliente (mês 10). Porto Velho tem pouca gente formada nisso: as 47 empresas de desenvolvimento sob encomenda somam "
                      "67 pessoas. Contratar em regime remoto é a saída provável.",
        complexidade="Baixa na parte física e média na técnica. O difícil não é montar: é vender todo mês, provar resultado em 60 dias para o cliente não cancelar e "
                     "não depender de duas ou três pessoas.",
    ),
    pessoal=[
        ("Desenvolvedor de automação e integrações (1)", 1, 6000, 4, "Dossiê: 2 desenvolvedores por R$ 16,3 mil com encargos, cerca de R$ 6.000 de salário cada"),
        ("Executivo de vendas (fixo + comissão)", 1, 3000, 8, "ESTIMATIVA; dossiê: comercial com comissão por R$ 8,4 mil. A comissão está nos custos variáveis"),
        ("Analista de sucesso do cliente e suporte", 1, 3000, 10, "Dossiê: R$ 4,1 mil com encargos"),
        ("Desenvolvedor de automação e integrações (2)", 1, 6000, 14, "Entra quando a base passa de 25 clientes"),
    ],
    socios=[
        ("Tecnologia, produto e entrega", 1, 8000, 1.0, 1, "Tempo integral: constrói os produtos e entrega os primeiros clientes"),
        ("Gestão, comercial e financeiro", 1, 8000, 0.5, 1, "Meio período no começo"),
        ("Jurídico: contratos, proteção de dados e sigilo", 1, 8000, 0.1, 1, "Cerca de 4 horas por semana"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Equipamentos e máquinas", "Notebooks e monitores (3 postos: dois sócios e o primeiro desenvolvedor)", "={notebook}*3", 0, 4, 0.15, "ESTIMATIVA: R$ 7.000 por posto"),
        ("Equipamentos e máquinas", "Notebooks e monitores (3 postos: vendas, sucesso do cliente e segundo desenvolvedor)", "={notebook}*3", 8, 4, 0.20, "Compra escalonada; lançado no mês da primeira contratação"),
        ("Instalações e obras", "Mobiliário, rede e adequação da sala de 40 m²", 10000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Ambiente técnico inicial: nuvem, conexão do WhatsApp, orquestrador, monitoramento e teste de segurança externo", 20000, 0, 4, 0.0,
         "ESTIMATIVA. O desenvolvimento dos produtos é feito pelo sócio e está no pró-labore dos meses 1 e 2"),
        ("Licenças e pré-operacional", "Abertura da empresa, registro de marca, contratos-padrão e política de proteção de dados", 8000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Site, identidade visual, casos-piloto documentados e eventos com advogados e contadores", 18000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=290000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=120000, texto="Seis meses em um só setor (escritórios de contabilidade e de advocacia da rede dos sócios). Sócio de tecnologia em tempo integral, "
                               "sócio comercial em meio período, um desenvolvedor por contrato de serviço, sem sala e sem vendedor. Meta: 10 clientes pagando "
                               "R$ 1.500 por mês, cancelamento abaixo de 3% ao mês e 2 projetos vendidos. Com menos de 6 clientes pagantes no mês 6, parar."),
    drivers=[
        ("clientes", "Clientes recorrentes na maturidade", "clientes", 50, "Dossiê (ESTIMATIVA): 50 clientes no ano 2; 2,4% das 2.102 empresas dos setores-alvo", "int", True),
        ("mensalidade", "Mensalidade média por cliente", "R$/mês", 1500, "ESTIMATIVA sem preço local: faixa não verificada de R$ 800 a R$ 3.000; terço inferior, igual à conta do dossiê. VALIDAR com 10 a 15 cotações", "brl", True),
        ("cancelamento", "Cancelamento mensal de clientes", "%", 0.03, "Dossiê (não verificado). Define as vendas de reposição abaixo. Se a venda não repuser, a base cai: teste reduzindo 'clientes'", "pct", True),
        ("novos_mes", "Clientes novos por mês para manter a base (derivado)", "clientes", "={clientes}*{cancelamento}", "18 por ano. Na subida a venda real é maior (cerca de 3 por mês); o modelo não conta essa receita nem essa comissão", "num2"),
        ("implantacao", "Taxa de implantação por cliente novo", "R$", 5000, "ESTIMATIVA: faixa não verificada de R$ 3 mil a R$ 15 mil; terço inferior. Plataformas cobram de R$ 500 a R$ 5.000 (Digisac)", "brl"),
        ("projetos_mes", "Projetos sob medida por mês", "projetos", 0.75, "ESTIMATIVA: 9 por ano (painéis de indicadores e integrações), R$ 15 mil por mês contra R$ 25 mil do dossiê", "num2", True),
        ("ticket_projeto", "Preço médio de um projeto sob medida", "R$", 20000, "ESTIMATIVA: faixa não verificada de R$ 15 mil a R$ 40 mil; terço inferior", "brl"),
        ("nuvem_pct", "Nuvem, modelos de IA e mensagens (% da receita)", "%", 0.08, "Dossiê: 8% da receita", "pct"),
        ("notebook", "Preço de um posto de trabalho (notebook e monitor)", "R$", 7000, "ESTIMATIVA", "brl"),
        ("receita_madura", "Receita mensal na maturidade (derivado)", "R$/mês", "={clientes}*{mensalidade}+{novos_mes}*{implantacao}+{projetos_mes}*{ticket_projeto}", "Dossiê: R$ 100 mil por mês no ano 2", "brl"),
    ],
    receitas=[
        ("Mensalidades de automação e atendimento com IA", "clientes/mês", "={clientes}", "={mensalidade}"),
        ("Implantação de clientes novos", "implantações/mês", "={novos_mes}", "={implantacao}"),
        ("Projetos sob medida (painéis de indicadores e integrações)", "projetos/mês", "={projetos_mes}", "={ticket_projeto}"),
    ],
    cvar=[
        ("Nuvem, modelos de IA e mensagens de WhatsApp", "rec", "={nuvem_pct}", 0, "Dossiê: 8% da receita. Parte em dólar; a cobrança da Meta por resposta pode elevar"),
        ("Comissão de venda por cliente novo (2 mensalidades)", "vol2", "=2*{mensalidade}", 0, "ESTIMATIVA: com o salário fixo, soma perto dos R$ 8,4 mil do dossiê para o comercial"),
        ("Terceiros em projetos sob medida (design e especialistas)", "rec3", 0.10, 0, "ESTIMATIVA"),
        ("Inadimplência e descontos", "rec", 0.02, 0, "ESTIMATIVA: clientes pequenos, cobrança mensal"),
    ],
    fixos=[
        ("Aluguel e condomínio da sala comercial (40 m²)", 1600, 1, "R$ 28 por m² (parâmetros do estudo) = R$ 1.120, mais condomínio (ESTIMATIVA)"),
        ("Energia, água e dois links de internet", 700, 1, "ESTIMATIVA"),
        ("Contabilidade", 900, 1, "ESTIMATIVA"),
        ("Ferramentas de trabalho (repositório de código, gestão de clientes, monitoramento, assistentes de programação)", 2000, 1, "ESTIMATIVA: cerca de R$ 300 por pessoa por mês"),
        ("Marketing e geração de contatos", 6000, 3, "Dossiê: R$ 6 mil por mês"),
        ("Seguro de responsabilidade civil profissional e de dados", 500, 3, "ESTIMATIVA"),
        ("Deslocamentos, eventos de classe e visitas a clientes", 800, 3, "ESTIMATIVA"),
        ("Treinamento da equipe", 500, 4, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=6, aliq_excesso=0.17,
                  nota="Serviços de tecnologia: Simples Nacional, Anexo V, que passa ao Anexo III quando folha e pró-labore somam 28% da receita ou mais. É o caso aqui "
                       "(perto de 40% na maturidade). Com R$ 1,2 milhão por ano a alíquota efetiva fica perto de 13%; o dossiê usou 10%."),
    ncg=dict(pmr=25, pme=0, pmp=15, nota="ESTIMATIVA: mensalidade paga no mês por boleto ou Pix; projetos com metade na assinatura e metade na entrega. Nuvem e "
                                        "ferramentas pagas no cartão, no mês seguinte. Sem estoque."),
    maturacao=dict(inicio=3, meses=20, nivel_inicial=0.10, crescimento=(1.0, 1.0, 1.0),
                   nota="Meses 1 e 2: construção dos produtos e pilotos. Mês 3: 5 clientes pagantes da rede dos sócios. Vinte meses até 50 clientes. Depois, receita "
                        "estável em R$ constantes: o ganho com clientes de fora de Rondônia é anulado pela queda de preço que as plataformas provocam (ESTIMATIVA)."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.70, preco=0.90, cvar=1.08, fixo=1.06, capex=1.10, atraso=3, dur=1.3),
        O=dict(vol=1.20, preco=1.05, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Mercado novo, sem preço local e sem evidência de adoção. O pessimista usa 70% do volume (35 clientes), preço 10% menor (mensalidade de "
                      "R$ 1.350), custos 6% a 8% maiores, 3 meses de atraso e maturação 30% mais longa. Equivale a cancelamento acima de 3% ao mês ou a venda mais "
                      "lenta. O otimista assume 60 clientes e preço 5% maior, o que só acontece se o produto por setor vender também fora de Rondônia.",
    ),
    implantacao=dict(
        etapas="Mês 0: abrir a empresa, redigir contratos e política de dados, montar o ambiente técnico. Meses 1 e 2: o sócio de tecnologia constrói os dois "
               "produtos por setor (escritório jurídico e escritório contábil) e instala 3 a 5 pilotos na rede dos sócios. Mês 3: primeiras mensalidades. Mês 4: "
               "primeiro desenvolvedor. Mês 8: vendedor. Mês 10: sucesso do cliente. Mês 14: segundo desenvolvedor, se a base passar de 25 clientes.",
        prazo="Cerca de 90 dias entre a decisão e a primeira mensalidade. Não há licença. O gargalo é vender: chegar a 50 clientes em 20 meses pede cerca de "
              "3 contratos novos por mês, contando a reposição de quem cancela. PLACEHOLDER_PRAZO",
        primeiros_clientes="Começar pelos escritórios de advocacia e de contabilidade que os sócios conhecem: 5 pilotos com implantação a preço de custo em troca de "
                           "caso documentado com números (horas poupadas, tempo de resposta, cobrança recuperada). Depois, palestras e demonstrações na Ordem dos "
                           "Advogados, no conselho de contabilidade e em associações comerciais. Clínicas e revendas agropecuárias ficam para a segunda onda.",
        parcerias="Escritórios de contabilidade como canal de indicação para os clientes deles, com comissão. Fornecedores dos sistemas de gestão que escritórios e "
                  "clínicas já usam, para integrar em vez de substituir. O negócio de gestão financeira terceirizada do mesmo dossiê, como primeiro cliente interno.",
        mvp="Seis meses, um setor, sem sala e sem vendedor: R$ 120 mil. Se no mês 6 houver menos de 6 clientes pagando perto de R$ 1.500, ou se o cancelamento "
            "passar de 3% ao mês, parar ou manter a equipe só como apoio interno dos outros negócios do grupo.",
    ),
    riscos=[
        ("Comoditização: as plataformas embutem IA e a mensalidade cai", "Vender resultado por setor (cobrança recuperada, horas poupadas), não a ferramenta; migrar receita "
                                                                          "para projetos de dados; rever o preço a cada 6 meses"),
        ("Cancelamento acima de 3% ao mês", "Analista de sucesso do cliente a partir do mês 10, painel de uso por cliente, contrato mínimo de 6 meses e relatório mensal "
                                            "de resultado para o dono"),
        ("Preço local não confirmado (R$ 1.500 e R$ 5.000 são hipóteses)", "Fazer 10 a 15 cotações e 5 pilotos pagos antes de contratar; a versão reduzida de R$ 120 mil "
                                                                          "existe para testar isso"),
        ("Dependência de dois ou três técnicos", "Produtos padronizados e documentados por setor, dois desenvolvedores que conhecem o trabalho um do outro, contratação "
                                                 "remota e participação nos resultados"),
        ("Vazamento de dados ou quebra de sigilo de cliente de advogado ou de clínica", "Contrato e desenho de dados feitos pelo sócio advogado, dados separados por "
                                                                                      "cliente, teste de segurança externo e seguro de responsabilidade civil"),
        ("Mudança de regra ou de preço do WhatsApp e dos modelos de IA, parte em dólar", "Franquia de mensagens no contrato, com repasse do excedente; manter mais de um "
                                                                                       "fornecedor de modelo"),
        ("Barreira de entrada quase nula: autônomos e agências de publicidade copiam a oferta", "Especialização por setor, casos documentados e canal com contadores; "
                                                                                              "a vantagem é de execução, não de tecnologia"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=2, logistica=1, tecnologia=3, nota="Sem licença, sem estoque e sem frota; exige técnica de integração e cuidado com proteção de dados e sigilo."),
        risco=dict(mercado=4, preco=4, regulatorio=2, execucao=3, concentracao=2,
                   nota="Mercado novo, sem preço local confirmado, com barreira de entrada quase nula e preço em queda; base pulverizada em 50 clientes."),
        escalabilidade=dict(replicabilidade=4, mercado=4, independencia=2,
                            nota="Vende para fora de Rondônia sem capital novo, mas depende do sócio de tecnologia e de dois ou três técnicos."),
        aderencia=dict(engenharia=2, juridico=4, financas=3, dados_ia=5, gestao=4,
                       nota="É o negócio mais próximo da competência de tecnologia e IA do grupo; o advogado diferencia a oferta em proteção de dados e sigilo."),
    ),
)
