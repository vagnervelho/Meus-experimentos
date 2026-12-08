# -*- coding: utf-8 -*-
"""BC05 — Manutenção predial e pequenas obras por licitação. Dossiê: pesquisa/05_servicos_tecnicos_prediais.md, seção 4."""

CASO = dict(
    cod="BC05", aba="BC05_Manutencao_Licitacao",
    nome="Manutenção predial e pequenas obras por licitação (2 contratos contínuos e 9 obras pequenas por ano)",
    segmento="Engenharia e serviços técnicos",
    resumo="Empresa de engenharia que disputa manutenção predial e pequenas reformas de órgãos públicos. No caso-base a margem não paga a estrutura: não atrativo.",
    descricao=dict(
        modelo="A empresa vence licitações e dispensas de órgãos públicos e recebe de três formas: um valor mensal por posto de trabalho residente (eletricista, "
               "encanador, pedreiro), serviços e materiais sob demanda pagos pela tabela oficial de custos de obras (SINAPI) com o desconto ofertado, e pequenas "
               "reformas de preço fechado. O lucro é o que sobra depois da folha, dos materiais e dos tributos: 5% a 10% do contrato, segundo o dossiê. O caso assume "
               "2 contratos contínuos de 6 postos e 9 obras pequenas por ano, cerca de R$ 1,7 milhão de receita.",
        problema="Os 131 órgãos públicos de Porto Velho ocupam centenas de prédios que pedem reparo elétrico, hidráulico e civil todos os dias. O órgão não pode "
                 "contratar cada conserto em separado: precisa de uma empresa com responsável técnico, equipe fixa e preço de tabela. Para o gestor público, a dor "
                 "é a empresa que ganha barato e depois abandona o contrato ou atrasa salários.",
        publico="Administração federal, estadual e municipal e Judiciário em Porto Velho: 131 organizações com 72.139 pessoas ocupadas (IBGE, 2024). Compradores "
                "citados no dossiê: Polícia Federal, TRT-14, Assembleia Legislativa e Prefeitura. No primeiro ano, também empresas e condomínios privados, para "
                "formar atestados de capacidade técnica.",
        produtos="Contrato contínuo com postos residentes (R$ 5.450 por posto por mês no caso-base); serviços sob demanda e materiais pagos pelo SINAPI com desconto "
                 "(30% do valor dos postos); pequenas obras e reformas de R$ 75 mil em média (pintura, telhado, elétrica, hidráulica, acessibilidade).",
        diferenciais="Licitação se ganha com planilha de custos certa, documentação sem falha e recurso bem escrito: engenharia, advocacia, finanças e precificação "
                     "são as competências do grupo. Isso reduz erro, mas não cria margem, porque o preço é o do menor lance. A vantagem possível é evitar "
                     "contratos ruins e executar sem multas nem glosas.",
        expansao="Crescer dentro do Simples não ajuda: acima de R$ 1,8 milhão em 12 meses, cada real novo paga 22% de tributo no Anexo IV e a margem do contrato "
                 "some. O caminho que o dossiê aponta é usar esta linha como segunda etapa de uma empresa de serviços prediais já montada (ver BC01), que divide "
                 "a estrutura, o engenheiro e os atestados. Simulação com 4 contratos e 15 obras por ano (R$ 3,4 milhões): o tributo sobe para 16,6% da receita e o "
                 "prejuízo aumenta. Fora do Simples, só com receita várias vezes maior e mais capital de giro do que o grupo tem.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho é capital: a administração pública é o maior empregador da cidade, com 72.139 pessoas em 131 organizações, e gera 23% do valor "
                   "adicionado do município. As compras são recorrentes e publicadas: a Polícia Federal contratou manutenção predial com postos em 2026 (cerca de "
                   "R$ 1,2 milhão) e o TRT-14 fez dois contratos de serviços de engenharia sob demanda no mesmo ano.",
        demanda="O volume total de contratações de manutenção predial em Porto Velho não foi levantado (o portal nacional de compras não pôde ser consultado). "
                "Evidências pontuais: Polícia Federal, Contrato 10/2026, cerca de R$ 1,2 milhão em postos (prazo não confirmado); TRT-14, Contrato 13/2026, "
                "R$ 131.725 por um prédio de 1.543 m² (R$ 85,36 por m²). O caso assume R$ 1,7 milhão por ano na maturidade: 2 contratos de R$ 510 mil e 9 obras "
                "de R$ 75 mil. É menos que um contrato e meio do porte do da Polícia Federal. ESTIMATIVA a validar nos editais dos últimos 24 meses.",
        clientes="Quem decide é o edital: menor preço entre os habilitados. O fiscal do contrato quer equipe presente, resposta rápida e documentação em dia. O "
                 "pagamento sai depois da medição e do atesto: o dossiê recomenda contar com 45 a 60 dias (o único dado concreto é de 13 dias em uma autarquia "
                 "estadual, em junho de 2026). No primeiro ano, empresas e condomínios compram reformas pequenas por orçamento.",
        concorrentes="Os nomes das contratadas da Polícia Federal e do TRT-14 não aparecem na pesquisa (confirmar no portal de compras). A oferta é grande e "
                     "pulverizada: 431 construtoras de edifícios, 65 empresas de acabamento, 114 de serviços especializados de construção, 19 de apoio a edifícios "
                     "e 2.344 microempreendedores da construção em Porto Velho (IBGE, 2024 e 2022). Empresas de fora disputam os pregões eletrônicos federais. "
                     "Não há como competir por diferenciação: ganha o menor preço. Resta escolher editais com exigência técnica e orçar sem erro.",
        barreiras="Registro da empresa e do engenheiro no CREA-RO e atestados de capacidade técnica, que uma empresa nova não tem: o dossiê estima 1 a 2 anos até o "
                  "primeiro contrato contínuo. Saídas: engenheiro com acervo, dispensas e obras pequenas, ou compra de empresa existente. Depois de ganhar: garantia "
                  "de até 5% do contrato, retenção de 11% de INSS na nota e conta vinculada para provisões trabalhistas (regras a conferir pelo advogado do grupo).",
        riscos_comerciais="Margem fina: um erro de planilha, uma repactuação negada ou uma glosa zera o lucro do contrato. Aventureiros derrubam o preço nos pregões. "
                          "Atraso de pagamento consome o giro (uma empresa de Rondônia ficou dois meses sem receber de um órgão federal em Roraima). Um contrato "
                          "perdido na renovação tira 30% da receita de uma vez. No caso-base faltam cerca de R$ 115 mil por ano para pagar a estrutura: o "
                          "empate exige preço de posto perto de 2,85 vezes o salário, acima da faixa de 2,3 a 2,6 usada como referência.",
    ),
    fontes=[
        ("IBGE, cadastro de empresas 2024: 131 órgãos públicos com 72.139 pessoas ocupadas em Porto Velho; 431 construtoras de edifícios e 358 empresas de engenharia",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Polícia Federal em RO, Contrato 10/2026: manutenção predial com postos em quatro cidades; subtotal dos postos de cerca de R$ 1.207.011 (prazo e contratada não confirmados)",
         "https://www.gov.br/pf/pt-br/assuntos/licitacoes/2026/rondonia/contratos/contrato-10-2026-manutencao-predial/sei_147583437_contrato.pdf", "média"),
        ("TRT-14, Contrato 13/2026: serviços de engenharia sob demanda, R$ 85,36 por m² no prédio de Buritis (R$ 131.724,60)",
         "https://portal.trt14.jus.br/portal/sites/default/files/contratos-aditivos/2026-06/014%20-%20CONTRATO%20-%2013-2026%20e%20ANEXOS%20%283%29.pdf", "média"),
        ("TRT-14, Contrato 01/2026: serviços comuns de engenharia sob demanda para manutenção predial",
         "https://portal.trt14.jus.br/portal/sites/default/files/contratos-aditivos/2026-02/8%20030%20-%20CONTRATO%20N%C2%BA%2001-2026.pdf", "média"),
        ("Governo de Rondônia (SOPH), ordem cronológica de pagamentos de junho de 2026: notas pagas em 13 dias (um órgão, um mês)",
         "https://rondonia.ro.gov.br/wp-content/uploads/2026/08/ORDEM-CRONOLOGICA-DE-PAGAMENTO-DE-JUNHO-DE-2026.pdf", "média"),
        ("Governo de Rondônia, Instrução Normativa 009/2023: ordem cronológica de pagamentos (conteúdo não lido)",
         "https://transparencia.ro.gov.br/file/IN-0092023.pdf", "média"),
        ("Folha BV: empresa de Rondônia ficou dois meses sem receber de instituto federal em Roraima (data não confirmada)",
         "https://www.folhabv.com.br/?p=11828", "baixa"),
        ("IBGE, microempreendedores individuais 2022: 2.344 MEIs da construção em Porto Velho",
         "https://apisidra.ibge.gov.br/values/t/9597/n6/1100205/n3/11/v/allxp/p/2022/c956/all?formato=json", "alta"),
        ("CAGED via Numerando (jan/2026): eletricista de instalações R$ 2.100 e servente de obras R$ 1.741 em Rondônia",
         "https://numerando.com.br/salarios/eletricista-de-instalacoes", "alta"),
        ("Dossiê de pesquisa do estudo (seção 4): divisão de custos do contrato, margem de 5% a 10%, prazo de pagamento e lacunas. Parte é conhecimento do modelo, "
         "não verificado", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Galpão alugado de 120 m² (R$ 12 por m²) para almoxarifado, ferramentas e um pequeno escritório. Os postos residentes trabalham dentro dos "
                  "prédios do cliente. Sem loja e sem equipe comercial: a venda é a proposta no portal de compras.",
        equipamentos="Uma picape leve seminova para obras, compras e fiscalização; ferramental de obra (andaimes, betoneira, furadeiras, serras, escadas e "
                     "equipamento para trabalho em altura e com eletricidade) e um conjunto de ferramentas e instrumentos por contrato. Estoque pequeno de materiais "
                     "elétricos e hidráulicos de uso recorrente.",
        sistemas="Software de orçamento com a base SINAPI e planilha de custos de postos no padrão dos editais; monitoramento automático de editais no portal "
                 "nacional de compras; controle de ordens de serviço e de medições por contrato; painel de margem por contrato e por obra. IA ajuda a ler editais "
                 "e a conferir exigências de habilitação, mas a decisão de preço é do engenheiro e do sócio de precificação.",
        fornecedores="Lojas de material de construção e distribuidores elétricos e hidráulicos de Porto Velho (compra por obra, com cerca de 20 dias de prazo "
                     "depois do cadastro); microempreendedores e pequenas empreiteiras para mão de obra complementar nas obras; seguradora para o seguro-garantia; "
                     "escritório de contabilidade com departamento de pessoal.",
        papel_socios="Um sócio engenheiro como responsável técnico e gestor (meio período no primeiro ano, integral a partir do primeiro contrato contínuo): "
                     "orçamentos, medições e fiscalização das equipes. Um sócio advogado ou financeiro em 25% do tempo: habilitação, recursos, contratos, "
                     "repactuações e faturamento. Os outros três sócios não são necessários na operação.",
        especialistas="Engenheiro com acervo técnico compatível com os editais (se o do sócio não bastar, contratar um profissional com certidões de acervo, por "
                      "obra); mestre de obras experiente; um encarregado entre os postos de cada contrato; técnico de segurança do trabalho por hora, para os "
                      "programas obrigatórios e os treinamentos de eletricidade e altura.",
        complexidade="Alta para a margem que entrega. A operação é gestão de gente: 14 funcionários, folha que vence todo mês, convenção coletiva da construção, "
                     "passivo trabalhista e fiscalização diária do órgão. Os 12 oficiais residentes são contratados e dispensados junto com cada contrato; por "
                     "isso o salário deles está nos custos variáveis (por posto faturado) e o quadro abaixo traz só a contagem e os benefícios.",
    ),
    pessoal=[
        ("Mestre de obras (equipe própria de reformas)", 1, 3500, 8,
         "ESTIMATIVA: acima do técnico de edificações em RO (R$ 2.528, CAGED 2026). Entra quando há obra todo mês; antes disso, só empreiteiros"),
        ("Servente de obras", 1, 1741, 13, "CAGED RO, jan/2026. Entra com o primeiro contrato contínuo"),
        ("Oficiais residentes do contrato 1 (aqui só contagem e benefícios)", 6, 0, 13,
         "Salário e encargos destes postos estão nos custos variáveis (R$ por posto faturado): entram e saem com o contrato"),
        ("Oficiais residentes do contrato 2 (aqui só contagem e benefícios)", 6, 0, 20, "Idem"),
    ],
    socios=[
        ("Engenheiro responsável técnico e gestor (meio período no ano 1)", 1, 9700, 0.5, 1, "Referência do estudo para engenheiro responsável técnico"),
        ("Engenheiro responsável técnico e gestor (outra metade do tempo, desde o primeiro contrato contínuo)", 1, 9700, 0.5, 13,
         "É o mesmo sócio: tempo integral a partir do mês 13"),
        ("Licitações, contratos e financeiro (advogado ou financeiro do grupo)", 1, 8000, 0.25, 1, "Habilitação, recursos, repactuações e faturamento"),
    ],
    encargos=0.61, beneficio=500, encargo_prolabore=0.20,
    investimento=[
        ("Veículos", "Picape leve seminova (obras, compras e fiscalização)", 95000, 0, 5, 0.40, "ESTIMATIVA: mesma referência do BC01 (zero km custa R$ 115 mil a R$ 130 mil)"),
        ("Equipamentos e máquinas", "Ferramental de obra (andaimes, betoneira, furadeiras, serras, escadas, altura e eletricidade)", 30000, 0, 5, 0.20, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Ferramentas e instrumentos dos postos do contrato 1", 12000, 13, 5, 0.25, "ESTIMATIVA: R$ 2 mil por posto"),
        ("Equipamentos e máquinas", "Ferramentas e instrumentos dos postos do contrato 2", 12000, 20, 5, 0.30, ""),
        ("Tecnologia e sistemas", "Computadores, software de orçamento (SINAPI) e de medições", 15000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Instalações e obras", "Adequação do galpão alugado (almoxarifado e escritório)", 12000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Estoque inicial", "Materiais elétricos e hidráulicos de uso recorrente", 10000, 0, 0, 0.8, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, registro no CREA-RO, cadastros de fornecedor, certidões e treinamentos de segurança", 16000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Caixa preso em conta vinculada do contrato 1 (provisões de férias, 13º e rescisão)", 20000, 13, 0, 1.0,
         "ESTIMATIVA: 1,5 salário por posto; volta no fim do contrato. A garantia de 5% é coberta por seguro"),
        ("Licenças e pré-operacional", "Caixa preso em conta vinculada do contrato 2", 20000, 20, 0, 1.0, ""),
        ("Marketing de lançamento", "Portfólio técnico, site e visitas a órgãos e a clientes privados", 6000, 0, 0, 0.0, ""),
    ],
    giro=640000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=350000, texto="Um ano só de obras pequenas (dispensas eletrônicas e clientes privados), com o engenheiro em meio período, o mestre de obras e a "
                               "picape: R$ 184 mil de investimento inicial mais o prejuízo do primeiro ano. Testa se a empresa consegue atestados e se a margem real das obras passa de 8% antes do pró-labore. Só depois disso "
                               "assumir contrato com postos, que é onde o giro e o passivo trabalhista crescem."),
    drivers=[
        ("contratos", "Contratos contínuos de manutenção predial na maturidade", "contratos", 2,
         "Dossiê: R$ 1 milhão financia 3 a 4 contratos; aqui 2 contratos médios, para a receita ficar na 4ª faixa do Simples (até R$ 1,8 milhão em 12 meses)", "idx", True),
        ("postos_contrato", "Postos residentes por contrato", "postos", 6, "ESTIMATIVA: 1 encarregado, 2 eletricistas, 1 encanador, 1 pedreiro-pintor e 1 auxiliar", "idx"),
        ("sal_posto", "Salário médio dos postos", "R$/mês", 2225,
         "Dossiê 09 (CAGED RO 2026): eletricista R$ 2.100, servente R$ 1.741, técnico de edificações R$ 2.528; pedreiro e encanador R$ 2.300 a R$ 3.000 (não verificado)", "brl"),
        ("enc_posto", "Encargos sobre o salário dos postos (Anexo IV)", "%", 0.61, "Dossiê 09: 61% no Anexo IV, com INSS patronal por fora do Simples", "pct"),
        ("fator_k", "Preço do posto dividido pelo salário (fator K)", "vezes", 2.45,
         "ESTIMATIVA: o dossiê cita 2,3 a 2,6 para postos de limpeza; não há preço local de posto de manutenção. Equivale a mão de obra de 60% da receita do contrato "
         "(dossiê: 55% a 65%). VALIDAR em contratos publicados", "num2", True),
        ("preco_posto", "Preço mensal por posto (derivado)", "R$/mês", "={sal_posto}*{fator_k}", "Salário médio × fator K", "brl"),
        ("custo_posto", "Salário e encargos por posto (derivado)", "R$/mês", "={sal_posto}*(1+{enc_posto})", "Os benefícios de R$ 500 por pessoa estão no quadro de funcionários", "brl"),
        ("sob_demanda", "Serviços sob demanda e materiais (% do valor dos postos)", "%", 0.30,
         "ESTIMATIVA: com custo de 78%, os materiais ficam em 18% da receita do contrato (dossiê: 15% a 20%)", "pct"),
        ("obras_mes", "Pequenas obras e reformas por mês na maturidade", "obras/mês", 0.75,
         "ESTIMATIVA: 9 por ano, por dispensa eletrônica, pregões pequenos e clientes privados", "num2", True),
        ("ticket_obra", "Valor médio de uma obra pequena", "R$", 75000,
         "ESTIMATIVA: abaixo do limite de dispensa para obras e serviços de engenharia (da ordem de R$ 125 mil; conhecimento do modelo, a conferir). "
         "Referência do dossiê: item de R$ 131.725 do TRT-14", "brl"),
        ("postos", "Postos faturados na maturidade (derivado)", "postos", "={contratos}*{postos_contrato}", "", "int"),
    ],
    receitas=[
        ("Contratos contínuos: postos residentes", "posto/mês", "={postos}", "={preco_posto}", 13),
        ("Contratos contínuos: serviços sob demanda e materiais (SINAPI com desconto)", "posto/mês", "={postos}", "={preco_posto}*{sob_demanda}", 13),
        ("Pequenas obras e reformas (dispensas, pregões pequenos e clientes privados)", "obra/mês", "={obras_mes}", "={ticket_obra}"),
    ],
    cvar=[
        ("Salário e encargos dos oficiais residentes", "vol1", "={custo_posto}", 0, "Salário médio de R$ 2.225 + 61% de encargos; contratados e dispensados com o contrato"),
        ("Uniformes, ferramentas de mão e equipamentos de proteção por posto", "vol1", 150, 0, "ESTIMATIVA"),
        ("Materiais e serviços de terceiros dos serviços sob demanda", "vol2", "={preco_posto}*{sob_demanda}*0.78", 1,
         "ESTIMATIVA: 78% do valor faturado no caso-base. A tabela SINAPI menos o desconto do pregão deixa pouca margem sobre o material"),
        ("Materiais das obras", "vol3", "={ticket_obra}*0.42", 1, "ESTIMATIVA: 42% do valor da obra no caso-base"),
        ("Mão de obra empreitada e serviços especializados nas obras", "vol3", "={ticket_obra}*0.20", 0,
         "ESTIMATIVA: 20% do valor da obra. A equipe própria (mestre e servente) é completada por empreiteiros a cada obra"),
        ("Glosas de medição, retrabalho e multas contratuais", "rec", 0.005, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel do galpão (120 m²)", 1440, 1, "R$ 12 por m² (parâmetro do estudo)"),
        ("Contabilidade com departamento de pessoal", 1800, 1, "Dossiê 09: R$ 900 a R$ 1.800 no Simples com 5 a 20 empregados (não verificado)"),
        ("Software de orçamento, monitoramento de editais, certificados digitais e telefonia", 900, 1, "ESTIMATIVA"),
        ("Combustível e manutenção da picape", 1810, 4, "Dossiê (seção 1): R$ 1.810 por veículo por mês"),
        ("Seguros (veículo, responsabilidade civil, vida em grupo e seguro-garantia dos contratos)", 1200, 4, "ESTIMATIVA: veículo a 4% do valor ao ano; garantia de 5% coberta por seguro"),
        ("Segurança do trabalho (programas obrigatórios, exames e treinamentos de eletricidade e altura)", 900, 4, "ESTIMATIVA"),
        ("CREA (anuidades e anotações de responsabilidade técnica) e certidões", 400, 1, "ESTIMATIVA"),
        ("Energia, água e internet", 500, 1, ""),
        ("Visitas a órgãos e prospecção de clientes privados", 300, 2, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=4, aliq_excesso=0.17,
                  nota="Obras e serviços de engenharia com cessão de mão de obra: Simples Nacional, Anexo IV. A contribuição patronal de 20% é paga por fora (por isso "
                       "encargos de 61% e 20% sobre o pró-labore). Com R$ 1,7 milhão em 12 meses a alíquota efetiva fica em 11,7%; acima de R$ 1,8 milhão cada real "
                       "novo paga 22%. O dossiê usou tributos de 6% a 10%, o que só vale abaixo de R$ 1 milhão por ano."),
    ncg=dict(pmr=60, pme=15, pmp=20,
             nota="Órgão público paga depois da medição e do atesto: 60 dias entre o serviço e o dinheiro (dossiê: 45 a 60 dias; o guia do estudo fala em 60 a 90). "
                  "A folha vence todo mês. Materiais comprados por obra, com cerca de 20 dias de prazo."),
    maturacao=dict(inicio=4, meses=24, nivel_inicial=0.15, crescimento=(1.0, 1.0, 1.0),
                   nota="Meses 1 a 3: abertura, CREA, cadastros e primeiras propostas. Do mês 4 ao 12 só entram obras pequenas, que formam os atestados. O primeiro "
                        "contrato contínuo entra no mês 13 e o segundo perto do mês 20. Sem crescimento depois: acima de R$ 1,8 milhão o Anexo IV cobra 22% sobre a "
                        "receita nova."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.65, preco=0.90, cvar=1.05, fixo=1.08, capex=1.15, atraso=6, dur=1.4),
        O=dict(vol=1.20, preco=1.05, cvar=0.98, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Licitação: o volume depende de vencer editais e o preço é o do menor lance. O pessimista corta o volume em 35% (um contrato contínuo em vez "
                      "de dois), reduz o preço em 10% (fator de 2,2 sobre o salário, abaixo da faixa do dossiê) e atrasa 6 meses o primeiro contrato, o que "
                      "equivale aos 2 anos de espera por atestados citados no dossiê. O otimista soma 20% de volume e 5% de preço, mas ganha pouco no volume: a "
                      "receita extra passa de R$ 1,8 milhão e paga 22% de tributo.",
    ),
    implantacao=dict(
        etapas="Mês 0: abrir a empresa, registrar no CREA-RO, cadastrar nos sistemas de fornecedores da União, do Estado e da Prefeitura, comprar a picape e o "
               "ferramental. Meses 1 a 3: mapear editais, montar a planilha de custos padrão e fazer as primeiras propostas de dispensa. Meses 4 a 12: executar "
               "obras pequenas públicas e privadas e registrar os atestados. Mês 13 em diante: disputar contratos contínuos com postos. Aviso: no caso-base "
               "o negócio não se sustenta nem maduro (EBITDA negativo todos os anos). Só faz sentido como segunda etapa de uma empresa predial já montada.",
        prazo="A empresa fica pronta para propor em 60 a 90 dias. O prazo que importa é outro: 12 a 24 meses até ter atestados para o primeiro contrato contínuo. "
              "Entre a medição e o pagamento passam cerca de 60 dias.",
        primeiros_clientes="Dispensas eletrônicas de pequeno valor, onde o atestado pesa menos; reformas para empresas, clínicas e condomínios conhecidos dos sócios, "
                           "com atestado registrado no CREA; subcontratação em obras de construtoras maiores. Usar as preferências legais de microempresa e de "
                           "empresa de pequeno porte nos pregões.",
        parcerias="Engenheiro com acervo técnico para compor a equipe nos editais; contador com experiência em planilha de custos e retenções de contratos "
                  "públicos; seguradora para as garantias; empreiteiros de confiança para os picos de obra. Alternativa a estudar: comprar uma construtora pequena "
                  "que já tenha atestados.",
        mvp="Um ano só de obras pequenas, com o engenheiro em meio período, o mestre de obras e a picape: cerca de R$ 350 mil, contando o prejuízo do período. Se em 12 meses não houver ao menos "
            "R$ 400 mil em obras atestadas e margem de 8% antes do pró-labore, parar antes de assumir contrato com postos.",
    ),
    riscos=[
        ("A margem do contrato é menor que o custo de mercado de quem toca a empresa (no caso-base o pró-labore não é coberto)",
         "Não abrir empresa só para isso: tratar como segunda etapa de uma empresa predial já montada, que divide estrutura, engenheiro e atestados"),
        ("Preço do posto abaixo de 2,45 vezes o salário (não há preço local confirmado)",
         "Levantar 5 contratos publicados antes de decidir; recusar editais em que a planilha não fecha com 8% de margem"),
        ("Atraso de pagamento com folha vencendo todo mês (cada 30 dias a mais de prazo prendem cerca de R$ 140 mil)",
         "Escolher órgãos com histórico de pagamento em dia; evitar quem paga por precatório, como a Caerd; manter reserva de dois meses de folha"),
        ("Sem atestados, o primeiro contrato contínuo demora mais de 12 meses",
         "Engenheiro com acervo, obras privadas atestadas no primeiro ano ou compra de empresa que já tenha atestados"),
        ("Passivo trabalhista e multas na troca de contratos",
         "Cumprir a convenção coletiva, provisionar rescisões e usar a conta vinculada; o advogado do grupo acompanha"),
        ("Crescer e passar de R$ 1,8 milhão: o Anexo IV cobra 22% sobre a receita nova e, acima de R$ 4,8 milhões, a empresa sai do Simples",
         "Planejar a receita por faixa e simular o regime tributário antes de cada proposta grande"),
        ("Acidente de trabalho em altura ou com eletricidade",
         "Treinamentos obrigatórios, equipamento de proteção, seguro de vida e de responsabilidade civil"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=2, tecnologia=2,
                          nota="Exige CREA, responsável técnico, atestados e habilitação em cada edital; pouca frota e pouco estoque; técnica conhecida."),
        risco=dict(mercado=4, preco=4, regulatorio=3, execucao=3, concentracao=5,
                   nota="Só governo, dois contratos, preço definido pelo menor lance e margem de 5% a 10% antes do custo dos sócios."),
        escalabilidade=dict(replicabilidade=3, mercado=4, independencia=2,
                            nota="O mercado é o estado inteiro, mas cada contrato novo pede giro e atestados, e a faixa do Simples pune o crescimento."),
        aderencia=dict(engenharia=5, juridico=5, financas=5, dados_ia=2, gestao=3,
                       nota="Engenharia, direito e precificação são o que decide uma licitação; tecnologia ajuda pouco."),
    ),
)
