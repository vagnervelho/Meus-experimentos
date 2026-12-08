# -*- coding: utf-8 -*-
"""BC37: Consultoria e operação de licitações para fornecedores do governo. Dossiê: pesquisa/08_energia_tecnologia_servicos.md, seções 6 e 7."""

CASO = dict(
    cod="BC37", aba="BC37_Consultoria_Licitacoes",
    nome="Consultoria e operação de licitações para fornecedores do governo (24 clientes mensais, crescendo para 30)",
    segmento="Tecnologia e serviços profissionais",
    resumo="Assessoria mensal a empresas locais que vendem ao poder público: monitora editais, monta documentos e planilhas e opera o pregão, com mensalidade e "
           "comissão de êxito.",
    descricao=dict(
        modelo="O cliente é uma empresa local que vende ou quer vender para o governo. Paga mensalidade de R$ 2.300 para a consultoria monitorar editais, cuidar de "
               "cadastros e certidões, montar a proposta e a planilha de custos, operar o pregão eletrônico e acompanhar o contrato. Quando ganha e recebe do órgão, "
               "paga comissão de êxito de 4% sobre o valor homologado. No caso-base a mensalidade responde por dois terços da receita e a comissão recebida por um terço.",
        problema="Vender para o governo exige ler editais todos os dias, manter dezenas de certidões em dia, formar preço sem errar e disputar lances em tempo real. "
                 "A empresa pequena perde prazo, é inabilitada por documento vencido ou ganha com preço que dá prejuízo. Em 2026 a Superintendência Estadual de "
                 "Licitações (SUPEL) editou norma para apurar infrações de licitantes: o erro passou a custar multa e impedimento de licitar.",
        publico="Empresas de Porto Velho que fornecem bens e serviços a órgãos públicos: comércio, manutenção, limpeza, alimentação, tecnologia e pequenas construtoras. "
                "O dossiê não mediu quantas são nem quanto vendem ao governo. O alvo são empresas com R$ 300 mil a R$ 3 milhões por ano em contratos públicos "
                "(ESTIMATIVA), sem setor de licitações próprio. Microempreendedores e empresas muito pequenas não pagam a mensalidade.",
        produtos="Plano mensal (R$ 2.300): monitoramento diário de editais, cadastro e certidões, análise do edital, proposta e planilha de custos, operação do pregão e "
                 "acompanhamento do contrato, com cálculo de reajuste e de reequilíbrio de preços. Comissão de êxito de 4% sobre o valor homologado, cobrada conforme o "
                 "órgão paga o cliente. Parecer, recurso com tese jurídica e ação judicial ficam com a sociedade de advogados, contratada à parte: essa receita não "
                 "entra neste caso.",
        diferenciais="O grupo reúne o que uma boa assessoria de licitações precisa: advogados que conhecem a Lei 14.133, um sócio de precificação para as planilhas de "
                     "custo, engenheiros para objetos técnicos e tecnologia para ler editais com inteligência artificial. Atendimento presencial em Porto Velho, perto "
                     "dos órgãos compradores, é algo que as consultorias de fora não oferecem. A base de preços homologados em Rondônia vira ferramenta para formar o lance.",
        expansao="Chegar a 30 clientes com o quinto analista no ano 4. Atender à distância fornecedores de Ariquemes, Ji-Paraná e Vilhena, já que o pregão é eletrônico. "
                 "Usar a mesma célula para disputar contratos para os negócios operacionais do grupo, que é o uso mais valioso segundo o dossiê. Vender o robô de "
                 "monitoramento como assinatura mais barata para empresas menores.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho é capital e concentra os compradores: Superintendência Estadual de Licitações (SUPEL), Superintendência Municipal de Licitações, "
                   "tribunais, Assembleia Legislativa e órgãos federais. A administração pública ocupa 72.139 pessoas na cidade, 39,7% do pessoal das organizações com "
                   "sede aqui. Em 2026 o estado aderiu à plataforma federal Contrata+Brasil para credenciar pequenos fornecedores. Mais empresas pequenas entrando e "
                   "mais risco de sanção significam mais procura por orientação.",
        demanda="O valor licitado por ano em Rondônia e em Porto Velho não foi encontrado na pesquisa, nem o número de fornecedores locais. Não há, portanto, conta de "
                "fatia de mercado. O caso assume 24 clientes em 22 meses e 30 no ano 5, com R$ 50 mil homologados por cliente por mês (ESTIMATIVA). Isso soma "
                "R$ 14 milhões por ano em contratos ganhos pela carteira na maturidade e R$ 18 milhões no ano 5, abaixo dos R$ 20 milhões da conta de referência do "
                "dossiê. Antes de investir, levantar no Portal Nacional de Contratações Públicas quanto estado e prefeitura homologam por ano e quantos fornecedores "
                "locais vencem.",
        clientes="Donos de empresas pequenas e médias que tratam a venda ao governo como canal importante, mas não têm equipe para isso. Compram tempo, segurança de não "
                 "ser inabilitado e mais disputas por mês. Pagam a mensalidade por boleto em 30 dias. A comissão de êxito só é paga depois que o órgão paga, o que leva "
                 "60 a 90 dias ou mais. Somando mensalidade e comissão, o cliente gasta cerca de 7% do que vende ao governo: é caro para quem trabalha com margem apertada.",
        concorrentes="Nenhuma consultoria de licitações com sede em Porto Velho foi identificada na pesquisa (confirmar em campo: a busca só devolveu editais). Como o "
                     "pregão é eletrônico e nacional, consultorias e plataformas de fora, como a Effecti, atendem clientes locais à distância. É provável que contadores "
                     "e profissionais autônomos façam esse serviço de modo informal (não verificado). Competir com presença local, conhecimento dos órgãos de Rondônia "
                     "e planilha de custos bem feita.",
        barreiras="Não há licença nem registro profissional para assessorar licitantes. O limite é a Ordem dos Advogados do Brasil (OAB): consultoria jurídica, parecer "
                  "e patrocínio de recursos são atividades privativas de advogado e não podem ser vendidos pela empresa. Por isso o desenho tem duas pessoas jurídicas, "
                  "a consultoria e a sociedade de advogados, com contratos separados. A barreira real é reputação: o cliente entrega o lance e os documentos a quem confia.",
        riscos_comerciais="Nenhum preço praticado em Porto Velho foi encontrado: mensalidade e comissão são hipóteses. A comissão de êxito é a parte frágil, porque "
                          "depende de o cliente ganhar, executar, receber do órgão e então pagar. Cliente que aprende o processo tende a levar a operação para dentro "
                          "de casa. Assessorar dois concorrentes no mesmo pregão expõe a acusação de fraude e limita o número de clientes por ramo.",
    ),
    fontes=[
        ("Effecti (fornecedor de software de licitações): mensalidade fixa mais comissão de êxito de 3% a 5% em contratos grandes e 5% a 10% em contratos menores; "
         "não há percentual oficial", "https://effecti.com.br/comissao-consultoria-licitacoes/", "baixa"),
        ("Effecti: contrato de serviço de consultoria em licitações (modelo de mensalidade mais êxito)",
         "https://effecti.com.br/contrato-de-servico-consultoria-em-licitacoes/", "baixa"),
        ("SUPEL/RO, Instrução Normativa 05/2026: adesão à plataforma Contrata+Brasil para credenciar fornecedores",
         "https://rondonia.ro.gov.br/wp-content/uploads/2026/04/SEI_71497460_Instrucao_Normativa_5.pdf", "alta"),
        ("SUPEL/RO, Instrução Normativa 06/2026: apuração de infrações de licitantes",
         "https://rondonia.ro.gov.br/wp-content/uploads/2026/05/SEI_71721778_Instrucao_Normativa_6.pdf", "alta"),
        ("Prefeitura de Porto Velho, Superintendência Municipal de Licitações: edital do Pregão Eletrônico 90061/2025",
         "https://anexos.portovelho.ro.gov.br/compras/7804/24680/5.-EDITAL---PE-90061.2025.ASSINADO.pdf", "alta"),
        ("Lei 8.906/1994 (Estatuto da Advocacia), artigos 1º, 4º, 15 e 16: consultoria jurídica é privativa de advogado e a sociedade de advogados não pode ser empresária",
         "https://planalto.gov.br/ccivil_03/LEIS/L8906.htm", "alta"),
        ("Contábeis: a OAB do Rio de Janeiro considerou irregular empresa de consultoria que emitia pareceres (2013)",
         "https://www.contabeis.com.br/noticias/13215/para-oab-rj-empresa-de-consultoria-tributaria-e-irregular/", "média"),
        ("IBGE, cadastro de empresas 2024: a administração pública ocupa 72.139 pessoas em Porto Velho, 39,7% do pessoal das organizações sediadas",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Dossiê de pesquisa do estudo (tecnologia e serviços, seções 6 e 7): conta de referência com 30 clientes, limites da advocacia e lacunas", "", "média"),
    ],
    operacao=dict(
        estrutura="Sala comercial alugada de 60 m² (R$ 28 por m²) na região central, perto dos órgãos compradores, com 6 postos de trabalho e sala de reunião. Sem loja "
                  "e sem estoque. Os pregões são eletrônicos: o trabalho é feito do escritório.",
        equipamentos="Computadores com dois monitores, internet com redundância (queda de conexão durante o lance custa o contrato), nobreak e certificados digitais. "
                     "Nenhum veículo.",
        sistemas="Robô próprio que lê todos os dias o Portal Nacional de Contratações Públicas e os portais do estado e da prefeitura, filtra editais pelo ramo do "
                 "cliente e resume as exigências com inteligência artificial. Base de preços homologados em Rondônia para orientar o lance mínimo. Painel do cliente "
                 "com editais, certidões a vencer e contratos em execução. No começo, a assinatura de uma plataforma de mercado cobre o monitoramento.",
        fornecedores="Plataforma de monitoramento e de disputa de pregões (assinatura), certificadora digital, contador e programador terceirizado para o robô. A "
                     "sociedade de advogados do sócio advogado é contratada direto pelo cliente quando há recurso ou tese jurídica.",
        papel_socios="Um sócio como gestor geral e comercial: meio período no primeiro ano e tempo integral a partir do mês 13. O sócio de precificação dedica um dia "
                     "por semana às planilhas de custo e aos pedidos de reequilíbrio. O sócio de tecnologia dedica cerca de 15% do tempo ao robô e à base de preços. "
                     "Os advogados não recebem pró-labore desta empresa: atuam pela sociedade de advogados, com honorários próprios. Os engenheiros apoiam, sob "
                     "demanda, propostas de obras e serviços técnicos.",
        especialistas="Um coordenador de operações com anos de prática em pregão eletrônico é a primeira contratação e a mais difícil. Analistas de licitação entram um "
                      "a um, a cada 5 ou 6 clientes novos. Contador externo. Não há responsável técnico nem conselho profissional.",
        complexidade="Baixa em estrutura e alta em atenção. Não há máquina, estoque nem licença. O risco está no detalhe: um documento vencido ou um lance errado "
                     "inabilita o cliente ou o prende a um contrato com prejuízo. Exige rotina, conferência dupla e regra escrita para não atender dois concorrentes "
                     "no mesmo pregão.",
    ),
    pessoal=[
        ("Coordenador de operações (analista sênior)", 1, 5500, 1, "ESTIMATIVA: dentro da faixa de gerente operacional do estudo (R$ 4.000 a R$ 7.000); atende sozinho os primeiros clientes"),
        ("Analista de licitações 1", 1, 3300, 6, "ESTIMATIVA: sem dado local; acima do auxiliar administrativo (R$ 1.700 a R$ 2.100)"),
        ("Analista de licitações 2", 1, 3300, 11, ""),
        ("Analista de licitações 3", 1, 3300, 15, ""),
        ("Analista de licitações 4", 1, 3300, 19, ""),
        ("Analista de licitações 5", 1, 3300, 31, "Crescimento para 30 clientes"),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 0.5, 1, "Meio período no primeiro ano: venda e relacionamento com os primeiros clientes"),
        ("Gestor geral e comercial (complemento para tempo integral)", 1, 8000, 0.5, 13, "Mesmo sócio: passa a tempo integral quando a carteira passa de 12 clientes"),
        ("Precificação e planilhas de custo", 1, 6500, 0.2, 3, "Um dia por semana: modelos de formação de preço e pedidos de reequilíbrio"),
        ("Tecnologia e dados", 1, 8000, 0.15, 1, "Robô de monitoramento de editais e base de preços homologados"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Tecnologia e sistemas", "Computadores, monitores, nobreak e rede para 3 postos", 21000, 0, 4, 0.10, "ESTIMATIVA: R$ 7 mil por posto"),
        ("Tecnologia e sistemas", "Postos de trabalho dos analistas 2 a 4", 21000, 11, 4, 0.15, "Compra escalonada; lançada no mês do analista 2"),
        ("Tecnologia e sistemas", "Posto de trabalho do analista 5", 7000, 31, 4, 0.30, ""),
        ("Tecnologia e sistemas", "Robô de monitoramento de editais, base de preços homologados e painel do cliente", 40000, 0, 4, 0.0,
         "ESTIMATIVA: desenvolvimento com programador terceirizado"),
        ("Instalações e obras", "Móveis, divisórias e ar-condicionado da sala (60 m²)", 22000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura da empresa, certificados digitais, contratos-padrão e treinamento na Lei 14.133", 15000, 0, 0, 0.0,
         "ESTIMATIVA; atividade sem licença especial"),
        ("Marketing de lançamento", "Site, material comercial e palestras com associações empresariais", 20000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=260000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=110000, texto="Seis meses com um sócio em meio período e o coordenador, em escritório compartilhado e com plataforma de mercado no lugar do robô "
                               "próprio. Meta: 6 clientes pagando R$ 2.300 e ao menos R$ 1 milhão homologado. Em paralelo, a célula disputa pregões para os "
                               "negócios do próprio grupo. Valida o preço, a taxa de vitória e o prazo real de recebimento da comissão."),
    drivers=[
        ("analistas", "Analistas de licitação na maturidade", "pessoas", 4, "Contratados um a um, conforme a carteira; o quinto entra no ano 4", "idx", True),
        ("cli_analista", "Clientes atendidos por analista", "clientes", 6, "Dossiê: 30 clientes para 5 analistas e 1 coordenador (conta de referência)", "int"),
        ("clientes", "Clientes com contrato mensal na maturidade (derivado)", "clientes", "={analistas}*{cli_analista}", "24 clientes; 30 no ano 5", "int"),
        ("mensalidade", "Mensalidade por cliente", "R$/mês", 2300,
         "ESTIMATIVA: faixa não verificada de R$ 1.500 a R$ 5.000; terço inferior, abaixo dos R$ 2.500 da conta do dossiê. VALIDAR com 10 a 15 cotações", "brl", True),
        ("homologado", "Valor homologado por cliente por mês", "R$/mês", 50000,
         "ESTIMATIVA: o dossiê usa R$ 20 milhões por ano para 30 clientes (R$ 55,6 mil por cliente por mês); aqui 10% abaixo", "brl", True),
        ("taxa_exito", "Comissão de êxito contratada", "%", 0.04,
         "Effecti (fonte de vendedor): 3% a 5% em contratos grandes e 5% a 10% nos menores; usado perto do piso", "pct"),
        ("realizacao", "Parte do valor homologado que vira comissão recebida", "%", 0.60,
         "ESTIMATIVA: ata de registro de preços não é comprada por inteiro, o órgão atrasa e parte dos clientes não paga", "pct", True),
        ("exito_cli", "Comissão de êxito recebida por cliente por mês (derivado)", "R$/mês", "={homologado}*{taxa_exito}*{realizacao}",
         "R$ 1.200: 2,4% do valor homologado, abaixo dos 3% da conta do dossiê", "brl"),
        ("m2", "Área da sala comercial", "m²", 60, "ESTIMATIVA: 6 postos de trabalho e sala de reunião", "int"),
        ("aluguel_m2", "Aluguel de sala comercial", "R$/m²", 28, "Parâmetros do estudo: sala a R$ 28 por m²", "brl"),
    ],
    receitas=[
        ("Mensalidades de assessoria e operação de pregões", "clientes/mês", "={clientes}", "={mensalidade}"),
        ("Comissão de êxito sobre contratos homologados", "clientes/mês", "={clientes}", "={exito_cli}", 9),
    ],
    cvar=[
        ("Indicações e comissão comercial", "rec1", 0.05, 0, "ESTIMATIVA: contadores e associações que indicam clientes"),
        ("Bônus de êxito da equipe", "rec2", 0.10, 0, "ESTIMATIVA: 10% da comissão recebida vai para os analistas"),
        ("Inadimplência das mensalidades", "rec1", 0.03, 0, "ESTIMATIVA; a perda da comissão de êxito já está na premissa de realização"),
        ("Certidões, deslocamentos e assinaturas digitais por cliente", "vol1", 60, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel da sala comercial (60 m²)", "={m2}*{aluguel_m2}", 1, "Parâmetros do estudo: R$ 28 por m²"),
        ("Condomínio, energia, água e internet com redundância", 1300, 1, "ESTIMATIVA"),
        ("Plataforma de monitoramento de editais e de disputa de pregões", 1500, 2, "ESTIMATIVA: assinatura de sistema de mercado; preço não levantado no dossiê"),
        ("Software de gestão, armazenamento, assinatura digital e ferramentas de IA", 1200, 1, "ESTIMATIVA"),
        ("Contabilidade", 1200, 1, "ESTIMATIVA"),
        ("Marketing e prospecção (palestras, conteúdo e visitas)", 2500, 2, "ESTIMATIVA"),
        ("Seguro de responsabilidade civil profissional", 600, 3, "ESTIMATIVA: erro em proposta pode gerar pedido de indenização"),
        ("Cursos e atualização da equipe (Lei 14.133 e normas locais)", 700, 2, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=6, aliq_excesso=0.17,
                  nota="Consultoria: Simples Nacional, Anexo V, que passa ao Anexo III quando folha mais pró-labore chegam a 28% da receita. Aqui ficam perto de 40%, "
                       "então vale o Anexo III: alíquota efetiva de 10% a 13% com receita de R$ 0,5 milhão a R$ 1,3 milhão por ano."),
    ncg=dict(pmr=50, pme=0, pmp=0, nota="A mensalidade vence em 30 dias. A comissão de êxito só entra depois que o órgão paga o cliente: 60 a 90 dias ou mais. "
                                        "Média ponderada de 50 dias. Sem estoque."),
    maturacao=dict(inicio=3, meses=20, nivel_inicial=0.12, crescimento=(1.0, 1.15, 1.25),
                   nota="Meses 1 e 2: abertura, modelos e prospecção. Os contratos entram a um por mês: 3 clientes no mês 3 e 24 no mês 23. A comissão de êxito só "
                        "começa a ser recebida no mês 9. O quinto analista leva a carteira a 30 clientes no ano 5."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.70, preco=0.90, cvar=1.08, fixo=1.06, capex=1.10, atraso=4, dur=1.3),
        O=dict(vol=1.20, preco=1.06, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Não há medida do mercado local nem preço praticado em Porto Velho, e um terço da receita depende de o cliente ganhar e receber. O pessimista "
                      "equivale a 17 clientes pagando 10% menos (mensalidade de R$ 2.070 e comissão recebida de R$ 1.080), com 4 meses de atraso na primeira venda "
                      "e maturação 30% mais longa. O otimista equivale a 29 clientes na maturidade com preço 6% maior, perto da conta de referência do dossiê.",
    ),
    implantacao=dict(
        etapas="Mês 0: abrir a empresa, separar em contrato o que é da consultoria e o que é da sociedade de advogados, alugar a sala e contratar o coordenador. "
               "Meses 1 e 2: montar modelos de proposta e de planilha de custos, configurar a plataforma de monitoramento e prospectar. Mês 3: primeiros contratos "
               "mensais. Mês 9: primeiras comissões de êxito recebidas. Um analista novo a cada 5 ou 6 clientes: meses 6, 11, 15 e 19.",
        prazo="Cerca de 60 a 90 dias entre a decisão e a primeira mensalidade. Não há licença. O que demora é a comissão de êxito: da assinatura do cliente ao "
              "primeiro recebimento passam uns 6 meses.",
        primeiros_clientes="Começar pelos fornecedores que já vendem ao governo e aparecem como vencedores nos portais de compras: a lista é pública. Palestras sobre a "
                           "Lei 14.133 e a plataforma Contrata+Brasil com associações empresariais e contadores. Diagnóstico gratuito: editais perdidos nos últimos "
                           "12 meses e certidões em risco. Contrato de 12 meses, com os 3 primeiros meses de mensalidade reduzida.",
        parcerias="Escritórios de contabilidade (indicação remunerada), associações empresariais e a sociedade de advogados do grupo para recursos. Os negócios "
                  "operacionais do grupo são os primeiros usuários da célula.",
        mvp="Seis meses com um sócio em meio período e o coordenador, em escritório compartilhado e com plataforma de mercado: R$ 110 mil. Meta: 6 clientes pagando "
            "R$ 2.300 e ao menos R$ 1 milhão homologado. Se não chegar a isso, manter a célula só para os negócios do grupo e não contratar analistas.",
    ),
    riscos=[
        ("Comissão de êxito não entra: o cliente perde, a ata não é comprada, o órgão atrasa ou o cliente não paga",
         "Cláusula de êxito vinculada a cada pagamento do órgão, com cobrança mensal; premissa de receber só 60% do contratado; a mensalidade sozinha paga a folha"),
        ("Preço local desconhecido: a mensalidade de R$ 2.300 pode não ser aceita",
         "Fazer 10 a 15 cotações e entrevistas antes de abrir; plano de entrada com mensalidade menor e comissão de êxito maior"),
        ("Representação na OAB por exercício irregular da advocacia ou captação de clientela",
         "Duas pessoas jurídicas, com contratos, honorários e comunicação separados; nada de pacote jurídico no material da consultoria"),
        ("Acusação de fraude por atender dois concorrentes no mesmo pregão; sanção ao cliente por erro da consultoria",
         "Regra interna de exclusividade por objeto, conferência dupla de documentos e lances, seguro de responsabilidade civil profissional"),
        ("Dependência de poucos clientes grandes e de um coordenador experiente",
         "Limite de 15% da receita por cliente; bônus de êxito para a equipe; rotinas documentadas e robô próprio"),
        ("Cliente aprende e leva a operação para dentro de casa; consultorias de fora atendem à distância por menos",
         "Contrato anual, base de preços de Rondônia que só a consultoria tem e presença junto aos órgãos locais"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=2, logistica=1, tecnologia=3,
                          nota="Sem licença, estoque ou frota; exige domínio da Lei 14.133 e cuidado com o limite da advocacia."),
        risco=dict(mercado=4, preco=3, regulatorio=3, execucao=3, concentracao=3,
                   nota="Mercado local não medido, preço não confirmado e um terço da receita preso ao êxito e ao pagamento do governo."),
        escalabilidade=dict(replicabilidade=4, mercado=3, independencia=2,
                            nota="O pregão eletrônico permite atender outras cidades com pouco capital, mas o serviço depende de analistas experientes e da confiança no sócio."),
        aderencia=dict(engenharia=3, juridico=5, financas=5, dados_ia=4, gestao=4,
                       nota="Direito de licitações, precificação e leitura de editais com IA são exatamente as competências do grupo."),
    ),
)
