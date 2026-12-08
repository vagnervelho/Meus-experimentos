# -*- coding: utf-8 -*-
"""BC08 — Consultoria ambiental, licenciamento e desembargo de áreas.
Dossiê: pesquisa/01_regularizacao_ambiental.md, seção 2.
A aba modela só a consultoria técnica. A defesa e as ações judiciais são atos privativos de advogado e ficam fora da conta."""

CASO = dict(
    cod="BC08", aba="BC08_Consultoria_Ambiental",
    nome="Consultoria ambiental, licenciamento e desembargo de áreas (equipe de 5 pessoas, 70 projetos por ano)",
    segmento="Saneamento e meio ambiente",
    resumo="Consultoria técnica que tira a propriedade do embargo, obtém licenças e outorgas e acompanha as condicionantes por mensalidade.",
    descricao=dict(
        modelo="A consultoria cobra por projeto e por mensalidade. São três fontes. Primeira: a parte técnica da regularização de área embargada (retificação do Cadastro "
               "Ambiental Rural, projeto de recuperação da área e laudo), R$ 14 mil por caso. Segunda: licenças ambientais e outorgas de água para empresas e produtores, "
               "R$ 9 mil em média. Terceira: mensalidade de R$ 2 mil para acompanhar condicionantes de licença e termos de compromisso. A defesa do auto de infração e as "
               "ações na Justiça são atos privativos de advogado: ficam com a sociedade de advogados dos sócios e não entram nesta conta.",
        problema="O embargo trava a venda de gado e, pela regra de crédito citada no dossiê (a conferir), o financiamento rural. A secretaria estadual de meio ambiente (SEDAM) declara que o desembargo não tem prazo fixado em norma e que ele "
                 "não extingue a multa. O Ministério Público Federal atribui a atuação intensa do Ibama à falta de estrutura da SEDAM. Processo lento aumenta o valor de quem "
                 "entrega o pedido bem instruído. Na cidade, todo empreendimento precisa de cadastro na secretaria municipal de meio ambiente.",
        publico="Pecuaristas embargados e produtores que precisam do cadastro em ordem para tomar crédito. Postos de combustível, indústrias, loteamentos, mineração e piscicultura, "
                "que precisam de licença e de outorga. Órgãos públicos: o Tribunal Regional Eleitoral contratou um projeto de recuperação de área em 2024. "
                "Rondônia tem 6.033 embargos estaduais em 778,7 mil hectares e cerca de 567,6 mil hectares embargados pelo Ibama.",
        produtos="Regularização de área embargada, parte técnica (R$ 14 mil; o serviço completo com defesa custa de R$ 15 mil a R$ 40 mil no dossiê). Licenciamento na SEDAM e na "
                 "secretaria municipal (R$ 5 mil a R$ 50 mil por processo). Outorga de água e licença de poço (R$ 3 mil a R$ 10 mil). Acompanhamento mensal de condicionantes e "
                 "de termos de compromisso (R$ 1 mil a R$ 3 mil por mês). Todos os preços são faixas estimadas, sem confirmação local.",
        diferenciais="Engenharia e direito trabalhando no mesmo caso, cada um na sua empresa. Triagem por imagem de satélite antes de aceitar o cliente. Preço fechado por tipo de "
                     "caso e controle de prazos por órgão. O investimento é baixo: sala, uma picape, drone e software.",
        expansao="Somar georreferenciamento e requalificação junto a frigoríficos, o que leva ao pacote integrado do BC07 (os dois casos disputam o mesmo cliente: escolher um). "
                 "Gestão da execução dos plantios de recuperação. Licenciamento em Candeias do Jamari, Ariquemes e Humaitá.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho é a sede da SEDAM, do Ibama e da secretaria municipal de meio ambiente, e tem o maior rebanho do estado (1,68 milhão de cabeças). Um deputado citou "
                   "mais de 800 notificações do Ibama no município, com embargos por edital coletivo. Quem está perto dos órgãos acompanha melhor os processos.",
        demanda="Teto teórico do dossiê: 6.033 embargos estaduais × R$ 20 mil = R$ 120,7 milhões, uma única vez, sem contar os embargos do Ibama. O caso-base faz 40 regularizações "
                "por ano na maturidade, 0,7% dos embargos estaduais, e 30 licenças ou outorgas por ano. São os volumes que o dossiê põe no ano 2. O número de licenças emitidas por "
                "ano em Porto Velho não foi encontrado: a linha de licenciamento é estimativa.",
        clientes="Produtor que perdeu o crédito ou o frigorífico: paga entrada e parcelas por etapa. Empresa que precisa da licença para operar ou financiar: paga por etapa, em "
                 "30 dias. Chegam por indicação de contadores, sindicatos rurais, bancos, advogados e construtoras.",
        concorrentes="Agroflora Projetos & Consultoria, de Porto Velho, que cotou serviço ambiental para o Tribunal Regional do Trabalho em 2025. Ecoporé e Rioterra, organizações "
                     "que fazem adequação ambiental com recursos de projetos. O Instituto Mato-grossense da Carne apresentou sua plataforma de reinserção ao Ministério Público. "
                     "Outras consultorias locais certamente existem, mas não apareceram na pesquisa: levantar no cadastro de consultores da SEDAM e no CREA-RO.",
        barreiras="Cadastro técnico federal do Ibama, cadastro de consultores na SEDAM, registro no conselho de engenharia (CREA-RO) e anotação de responsabilidade técnica por "
                  "projeto. Equipe com mais de uma formação (florestal, agronomia, biologia). A defesa jurídica exige sociedade de advogados separada. A barreira real é "
                  "conhecer o rito e os analistas dos órgãos.",
        riscos_comerciais="Nenhum preço local foi confirmado. Uma anistia dos embargos, em discussão no Congresso, reduz a demanda; um endurecimento aumenta, mas alonga prazos. "
                          "O cliente embargado está descapitalizado. A regra que veda crédito rural a imóvel embargado foi citada de memória no dossiê e precisa ser conferida "
                          "antes de virar argumento de venda. Sem os honorários jurídicos e com pró-labore de mercado, a margem fica em 14% no ano 3: serve a um "
                          "sócio que opera o negócio, mas rende pouco como investimento dos cinco.",
    ),
    fontes=[
        ("Senado, respostas da SEDAM (2025): 6.033 embargos estaduais em 778.652 hectares; desembargo sem prazo em norma e sem extinção da multa",
         "https://legis.senado.leg.br/sdleg-getter/documento/download/bb26d9d8-d532-4518-948f-0ffcdb478d81", "média"),
        ("Senado, apresentação de agosto de 2025: cerca de 567.568 hectares embargados pelo Ibama em Rondônia",
         "https://legis.senado.leg.br/sdleg-getter/documento/download/10994ac6-324b-4627-a373-dea7278c4b0b", "média"),
        ("Câmara dos Deputados: mais de 800 notificações do Ibama em Porto Velho (fala de parlamentar) e busca de saída legislativa para os embargos",
         "https://www.camara.leg.br/noticias/1188409-parlamentares-buscam-saida-para-embargos-do-ibama-na-amazonia-legal", "baixa"),
        ("Ministério Público Federal em Rondônia: atuação do Ibama ligada à falta de recursos da SEDAM",
         "https://www.mpf.mp.br/o-mpf/unidades/pr-ro/noticias/mpf-defende-assistencia-tecnica-ao-produtor-rural-em-rondonia-como-forma-de-proteger-o-meio-ambiente", "média"),
        ("Lei Complementar de Rondônia 1.193/2023: programa permanente de regularização ambiental (cadastro, termo de compromisso e projeto de recuperação)",
         "https://www.legisweb.com.br/legislacao/?id=446739", "média"),
        ("Tribunal Regional do Trabalho da 14ª Região, pesquisa de preços de 2025 com cotação da Agroflora (concorrente local)",
         "https://portal.trt14.jus.br/portal/sites/default/files/mapa-comparativo-precos/2025-08/8%20-%2013%20-%20DOCUMENTO%20-%20Pesquisa%20de%20Pre%C3%A7os.pdf", "média"),
        ("Tribunal Regional Eleitoral de Rondônia, Termo de Referência 10/2024: contratação de projeto de recuperação de área com equipe multidisciplinar",
         "https://tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/contratacoes-diretas/arquivos/tre-ro-termo-de-referencia-10-2024-assenge-odf", "média"),
        ("Secretaria municipal de meio ambiente de Porto Velho, carta ao usuário: todo empreendimento precisa de cadastro ambiental municipal",
         "https://sema.portovelho.ro.gov.br/uploads/arquivos/2018/11/28822/1543186014carta-ao-usuario.pdf", "média"),
        ("SEDAM, roteiro de licenciamento de poço e outorga de água",
         "https://rondonia.ro.gov.br/wp-content/uploads/2019/02/Roteiro_Licenciamento_de_Poço_e_Outorga.pdf", "média"),
        ("Dossiê de pesquisa do estudo (regularização e meio ambiente, seção 2): faixas de preço, conta de referência e lacunas. Preços são estimativa não verificada", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Sala comercial alugada de 80 m² em Porto Velho (R$ 28 por m²). Não há laboratório nem depósito: análises de solo e de água vão para laboratórios parceiros.",
        equipamentos="Uma picape leve seminova para as vistorias, um drone de mapeamento, receptor de navegação, câmeras e trado para coleta de solo, computadores com software de "
                     "geoprocessamento. Na chuva, estrada ruim pede caminhonete 4x4 alugada.",
        sistemas="Triagem por imagem de satélite e bases públicas de embargo antes da proposta. Controle de processos com prazos por órgão e alerta de vencimento de licença e de "
                 "condicionante. Modelos de projeto e de relatório preenchidos com apoio de IA, revisados pelo responsável técnico.",
        fornecedores="Laboratórios de solo e de água, topógrafos para medições que exigem precisão, sondagem para licenças de poço, viveiros e empresas de plantio (contratados pelo "
                     "cliente) e a sociedade de advogados parceira.",
        papel_socios="Um sócio em tempo integral como gestor geral e comercial. Um sócio engenheiro um dia por semana na revisão técnica. O sócio de finanças cuida de "
                     "preço e cobrança (15% do tempo). Os sócios advogados atuam pela sociedade de advogados e são pagos por ela.",
        especialistas="Engenheiro florestal, ambiental ou agrônomo como responsável técnico; dois analistas ambientais (biologia ou gestão ambiental); técnico de campo e "
                      "geoprocessamento. Se o sócio engenheiro tiver a atribuição, parte do custo do responsável técnico cai.",
        complexidade="Média. O trabalho é de escritório e de vistoria, sem estoque e com pouca frota. A dificuldade está no prazo dos órgãos, que ninguém controla, e em manter a "
                     "equipe ocupada enquanto os processos esperam análise.",
    ),
    pessoal=[
        ("Engenheiro florestal, ambiental ou agrônomo (responsável técnico)", 1, 8500, 2, "Dossiê de parâmetros: R$ 6.000 a R$ 9.726"),
        ("Auxiliar administrativo", 1, 2000, 4, "Faixa de R$ 1.700 a R$ 2.100"),
        ("Técnico de campo e geoprocessamento", 1, 3200, 7, "Faixa do técnico agrícola: R$ 2.500 a R$ 3.500"),
        ("Analista ambiental", 1, 4000, 11, "ESTIMATIVA: sem dado local"),
        ("Segundo analista ambiental", 1, 4000, 17, "ESTIMATIVA"),
        ("Terceiro analista ambiental", 1, 4000, 31, "Crescimento dos anos 4 e 5"),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 1.0, 1, "Tempo integral"),
        ("Engenheiro: revisão técnica dos projetos", 1, 9700, 0.2, 1, "Um dia por semana"),
        ("Finanças, precificação e cobrança", 1, 6500, 0.15, 1, ""),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Veículos", "Picape leve seminova para vistorias", "={picape}", 0, 5, 0.40, "ESTIMATIVA: zero km custa R$ 115 mil a R$ 130 mil"),
        ("Equipamentos e máquinas", "Drone de mapeamento, receptor de navegação, câmeras e trado", 35000, 0, 4, 0.20, "ESTIMATIVA: o drone de precisão custa R$ 45 mil no dossiê; aqui um modelo mais simples"),
        ("Tecnologia e sistemas", "Computadores e software de geoprocessamento", 30000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Triagem por satélite e controle de processos", 15000, 0, 4, 0.0, "ESTIMATIVA: feito pelos sócios; custo de nuvem e integração"),
        ("Instalações e obras", "Adequação e mobília da sala", 15000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, registros, cadastros nos órgãos e cotação de preços com 3 a 5 consultorias", 15000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Material, site e visitas a sindicatos, contadores e bancos", 15000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=420000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=110000, texto="Seis meses com o sócio gestor, um responsável técnico contratado e veículo alugado, sem picape nem drone. Meta: 8 casos pagos, entre "
                               "regularizações e licenças, e a confirmação dos preços de R$ 14 mil e R$ 9 mil."),
    drivers=[
        ("reg_mes", "Regularizações de área embargada por mês (maduro)", "casos/mês", 3.3, "40 por ano = 0,7% dos 6.033 embargos estaduais; é o volume do dossiê para o ano 2. ESTIMATIVA", "num2", True),
        ("ticket_reg", "Preço do serviço completo de desembargo (técnico + jurídico)", "R$", 20000, "Dossiê: faixa de R$ 15 mil a R$ 40 mil, sem preço local. VALIDAR", "brl", True),
        ("parte_tecnica", "Parte técnica, faturada por esta empresa", "%", 0.70, "ESTIMATIVA: cadastro, projeto de recuperação e laudo. Os outros 30% são honorários de advogado, fora desta conta", "pct", True),
        ("ticket_tec", "Receita técnica por regularização (derivado)", "R$", "={ticket_reg}*{parte_tecnica}", "", "brl"),
        ("lic_mes", "Licenças e outorgas por mês (maduro)", "processos/mês", 2.5, "30 por ano, como a conta do dossiê. Volume do mercado não encontrado. ESTIMATIVA", "num2", True),
        ("ticket_lic", "Preço médio de licença ou outorga", "R$", 9000, "Dossiê usa R$ 10 mil; faixas de R$ 5 mil a R$ 50 mil (licença) e de R$ 3 mil a R$ 10 mil (outorga)", "brl"),
        ("contratos", "Contratos de acompanhamento mensal (maduro)", "contratos", 14, "Dossiê usa 15 no ano 2. ESTIMATIVA", "int"),
        ("mensalidade", "Mensalidade de acompanhamento", "R$/mês", 2000, "Dossiê: faixa de R$ 1 mil a R$ 3 mil, sem preço local", "brl"),
        ("campo_reg", "Custo de vistoria por regularização (combustível, diárias)", "R$", 1800, "ESTIMATIVA: 3 dias, 2 pessoas, 600 km", "brl"),
        ("picape", "Preço de uma picape leve seminova", "R$", 95000, "ESTIMATIVA", "brl"),
        ("projetos_ano", "Projetos por ano na maturidade (derivado)", "projetos", "=({reg_mes}+{lic_mes})*12", "Para 4 técnicos: cerca de 17 projetos por pessoa por ano, mais os contratos mensais", "int"),
    ],
    receitas=[
        ("Regularização de área embargada (parte técnica)", "casos/mês", "={reg_mes}", "={ticket_tec}"),
        ("Licenças e outorgas", "processos/mês", "={lic_mes}", "={ticket_lic}"),
        ("Mensalidades de acompanhamento", "contratos/mês", "={contratos}", "={mensalidade}", 12),
    ],
    cvar=[
        ("Vistorias das regularizações: combustível e diárias", "vol1", "={campo_reg}", 0, "Ver premissa"),
        ("Vistorias de licenças e outorgas", "vol2", 600, 0, "ESTIMATIVA: a maior parte fica em Porto Velho"),
        ("Terceiros: laboratório, topografia de precisão e 4x4 alugada", "rec", 0.05, 0, "ESTIMATIVA: cerca de R$ 500 por regularização, R$ 1.000 por licença e 20 diárias de 4x4 por ano"),
        ("Anotações de responsabilidade técnica e taxas não repassadas", "rec", 0.01, 0, "ESTIMATIVA"),
        ("Indicações e comissão comercial sobre regularizações", "rec1", 0.03, 0, "ESTIMATIVA: contadores, sindicatos e bancos"),
        ("Indicações e comissão comercial sobre licenças", "rec2", 0.03, 0, "ESTIMATIVA"),
        ("Inadimplência e descontos em renegociação", "rec", 0.03, 0, "ESTIMATIVA: cliente descapitalizado pelo embargo"),
    ],
    fixos=[
        ("Aluguel da sala comercial (80 m²)", 2240, 1, "R$ 28 por m²"),
        ("Software de geoprocessamento, imagens e nuvem", 1500, 1, "ESTIMATIVA"),
        ("Contabilidade, sistema de gestão e telefonia", 1800, 1, "Parâmetros: contabilidade de R$ 900 a R$ 1.800"),
        ("Marketing e prospecção", 2500, 2, "ESTIMATIVA"),
        ("Seguro da picape e de responsabilidade civil", 700, 1, "ESTIMATIVA: cerca de 4% ao ano sobre a picape, mais apólice profissional"),
        ("Manutenção da picape e dos equipamentos", 700, 3, "ESTIMATIVA"),
        ("Energia, água, internet e limpeza", 900, 1, "ESTIMATIVA"),
        ("Anuidades de conselho e treinamentos", 600, 2, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=6, aliq_excesso=0.17,
                  nota="Consultoria e engenharia: Simples Nacional, Anexo V, que passa ao Anexo III quando salários e pró-labore somam 28% da receita ou mais (o modelo calcula mês a "
                       "mês; aqui a folha fica acima de 28%). Com R$ 1,2 milhão por ano a alíquota efetiva fica perto de 13%."),
    ncg=dict(pmr=45, pme=0, pmp=0, nota="Empresas pagam por etapa em 30 dias; produtor paga entrada e parcelas, com parte no êxito. Média estimada: 45 dias."),
    maturacao=dict(inicio=3, meses=20, nivel_inicial=0.10, crescimento=(1.08, 1.15, 1.20),
                   nota="Meses 1 e 2: abertura, registros e cadastros nos órgãos. Primeiros contratos no mês 3. Venda por indicação: 20 meses até 40 regularizações e 30 licenças por "
                        "ano. Crescimento de 20% até o ano 5, com o terceiro analista."),
    sazonalidade=[0.92, 0.92, 0.95, 0.98, 1.03, 1.06, 1.08, 1.08, 1.06, 1.02, 0.96, 0.94],
    cenarios=dict(
        P=dict(vol=0.72, preco=0.90, cvar=1.08, fixo=1.07, capex=1.15, atraso=4, dur=1.4),
        O=dict(vol=1.15, preco=1.08, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Demanda provável, com preço não testado e concorrentes locais que a pesquisa não mapeou. O pessimista faz 29 regularizações e 22 licenças por ano, com preço "
                      "10% menor, 4 meses de atraso e maturação 40% mais longa. O otimista faz 46 regularizações com preço 8% maior. Com queda de 10% no preço ou no volume, o caso-base perde mais R$ 270 mil a R$ 300 mil de valor presente.",
    ),
    implantacao=dict(
        etapas="Antes de investir: cotar preços com 3 a 5 consultorias de Porto Velho e levantar os concorrentes no cadastro da SEDAM e no CREA-RO. Mês 0: abrir a empresa e "
               "contratar o responsável técnico. Meses 1 e 2: registro no CREA, cadastro técnico federal do Ibama, cadastro de consultores na SEDAM, compra da picape e do drone. "
               "Mês 3: primeiros contratos. Mês 12: primeiras mensalidades.",
        prazo="Cerca de 3 meses até a primeira nota fiscal. Os cadastros saem em semanas. Um desembargo leva de 6 a 18 meses e uma licença, de 2 a 8 meses (estimativa).",
        primeiros_clientes="Clientes dos sócios advogados com auto de infração ou embargo. Contadores rurais e gerentes de crédito, que sabem quem perdeu o financiamento. "
                           "Postos, loteadores e piscicultores com licença a vencer. Oferta inicial: triagem gratuita com imagem de satélite e proposta de preço fechado.",
        parcerias="Sociedade de advogados dos sócios, sindicatos rurais, contadores, bancos, laboratórios e topógrafos.",
        mvp="Versão de R$ 110 mil por 6 meses, sem picape nem drone. Se não fechar 8 casos pagos perto dos preços do caso-base, não seguir.",
    ),
    riscos=[
        ("Preço local não confirmado e concorrentes não mapeados", "Cotar com 3 a 5 consultorias e levantar o cadastro da SEDAM antes de investir; começar pela versão reduzida"),
        ("Anistia ou flexibilização dos embargos reduz a demanda", "Manter licenciamento, outorgas e mensalidades como metade da receita"),
        ("Cliente embargado descapitalizado e recebimento no êxito", "Entrada de 30%, parcelas por etapa e análise de patrimônio antes de aceitar o caso"),
        ("Prazo dos órgãos fora do controle da empresa", "Pedido bem instruído, acompanhamento semanal e contrato que separa o prazo da empresa do prazo do órgão"),
        ("Risco de imagem e ético: parte dos embargados desmatou ilegalmente", "Critério escrito de aceitação: não atuar em terra indígena, unidade de conservação ou floresta pública"),
        ("Dependência do responsável técnico contratado", "Sócio engenheiro na revisão, modelos padronizados e segundo profissional habilitado a partir do ano 2"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=2, tecnologia=3,
                          nota="Cadastros nos órgãos ambientais e responsável técnico; pouca frota e nenhum estoque; técnica especializada."),
        risco=dict(mercado=3, preco=3, regulatorio=4, execucao=3, concentracao=2,
                   nota="Passivo grande, mas preço não confirmado, risco de anistia e prazos que dependem dos órgãos."),
        escalabilidade=dict(replicabilidade=3, mercado=3, independencia=2,
                            nota="Cresce contratando analistas, mas depende de responsável técnico e de relacionamento local."),
        aderencia=dict(engenharia=4, juridico=4, financas=3, dados_ia=3, gestao=4,
                       nota="Engenharia e direito no mesmo caso; a parte jurídica rende fora desta empresa."),
    ),
)
