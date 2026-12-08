# -*- coding: utf-8 -*-
"""BC03 — Engenharia de segurança contra incêndio. Dossiê: pesquisa/05_servicos_tecnicos_prediais.md, seção 2."""

CASO = dict(
    cod="BC03", aba="BC03_Seguranca_Incendio",
    nome="Engenharia de segurança contra incêndio (200 contratos anuais, projetos, adequações e oficina de extintores)",
    segmento="Engenharia e serviços técnicos",
    resumo="Empresa que cuida do ciclo do certificado do Corpo de Bombeiros: projeto, adequação, renovação anual, extintores, hidrantes e treinamento de brigada.",
    descricao=dict(
        modelo="A receita principal é um contrato anual por edificação (R$ 5.400 por ano, cobrados em 12 parcelas de R$ 450) que cobre a renovação do certificado do "
               "Corpo de Bombeiros, inspeções de hidrantes, alarme e iluminação de emergência, recarga de extintores, teste de mangueiras e treinamento da brigada. "
               "Projetos de prevenção (R$ 3,50 por m²), adequações (R$ 25 mil em média, executadas por instaladoras parceiras) e turmas avulsas de brigada completam a "
               "receita. A recarga começa com um parceiro e passa para oficina própria no mês 10.",
        problema="Em Rondônia o certificado dos Bombeiros (Auto de Vistoria Contra Incêndio e Pânico) vale só um ano. Todo ano o dono do prédio precisa de extintores "
                 "recarregados, mangueiras testadas, brigada treinada e um responsável técnico que monte o processo. Hoje ele junta um projetista, uma casa de "
                 "extintores e um instrutor, e costuma lembrar disso quando o certificado já venceu.",
        publico="Edificações com mais de 750 m² ou de risco elevado, que não cabem no processo simplificado dos Bombeiros: condomínios (369 com CNPJ), hospitais (55), "
                "instituições de ensino (646), hotéis (96), postos de combustíveis (165), supermercados (53), indústrias e galpões. O dossiê estima, de forma muito "
                "grosseira, 2 mil a 3 mil edificações com renovação anual que exige engenheiro.",
        produtos="Contrato anual de conformidade (R$ 450 por mês); projeto de prevenção e combate a incêndio e regularização de prédio existente (R$ 3,50 por m²); "
                 "adequações: extintores, sinalização, iluminação de emergência, alarme e hidrantes (R$ 25 mil em média); treinamento de brigada (R$ 200 por aluno). "
                 "A empresa vende e gerencia a adequação; a mão de obra é de instaladoras parceiras, porque obra própria não deixa margem depois do imposto.",
        diferenciais="Engenheiro do grupo como responsável técnico, advogados para recursos e prazos junto ao Corpo de Bombeiros e um sistema que avisa o vencimento de "
                     "cada certificado, extintor e mangueira. O cliente compra um contrato com calendário, não um serviço avulso. A oficina própria de recarga tira da "
                     "conta o item mais caro do contrato.",
        expansao="Vender recarga de extintores no balcão para pequenos comércios (não está no caso: é guerra de preço); atender Ariquemes, Candeias do Jamari e Humaitá; "
                 "montar equipe própria de instalação se o volume de obras justificar. O dossiê conclui que o negócio funciona melhor como linha da empresa integrada (BC02) do que sozinho.",
    ),
    mercado=dict(
        porque_pvh="A validade de um ano do certificado cria demanda que se repete. A capital tem 20.167 empresas e organizações formais e concentra hospitais, escolas, "
                   "hotéis, postos e condomínios do estado. A pesquisa não achou em Porto Velho empresa de instalação de sprinklers e alarme nem escola de brigada "
                   "(pode ser falha da busca: confirmar em campo).",
        demanda="Não existe número oficial de vistorias ou certificados emitidos por ano: o tamanho do mercado é hipótese. Conta do dossiê: 10% a 15% das 20.167 "
                "organizações ocupam mais de 750 m² ou têm risco elevado, o que dá 2 mil a 3 mil edificações. O caso-base assume 200 contratos em 24 meses (7% a 10% "
                "desse universo) e 250 no ano 5. O dossiê trabalha com 300 na carteira madura.",
        clientes="Síndicos e administradoras, diretores de escolas e hospitais, donos de postos, hotéis e supermercados, indústrias. Compram quando o certificado vence, "
                 "quando o seguro exige ou quando chega a fiscalização. Órgãos públicos contratam recarga de extintores por licitação (governo de RO, Sebrae-RO, TRT-14), "
                 "com preço de pregão.",
        concorrentes="Extinserv Extintores (consultada pelo governo de RO em pesquisa de preços de recarga) e outras casas de extintores listadas em guias locais. Nos "
                     "projetos, a oferta é farta: 358 empresas de engenharia com 1.047 pessoas em Porto Velho, e qualquer engenheiro civil habilitado faz projeto de "
                     "incêndio. Competir com o contrato anual completo e com prazo, não com o projeto avulso.",
        barreiras="Engenheiro com atribuição (civil, mecânico ou de segurança do trabalho) e anotação de responsabilidade técnica no CREA-RO. A oficina de recarga "
                  "precisa de registro no Inmetro. A regra de credenciamento de instrutores de brigada nos Bombeiros de Rondônia não foi localizada. As barreiras "
                  "são baixas: por isso há tanta oferta.",
        riscos_comerciais="Projeto é serviço sem diferenciação e a recarga de extintor compete por centavos. Nenhum preço privado local foi confirmado: todos os valores "
                          "vêm de faixas gerais do dossiê. Se os Bombeiros ampliarem o processo simplificado (hoje até 750 m²), o mercado de engenharia encolhe. No caso-base o "
                          "negócio consome cerca de R$ 0,9 milhão até se pagar sozinho e não alcança a taxa mínima de retorno do estudo.",
    ),
    fontes=[
        ("Lei estadual 3.924/2016 (RO): segurança contra incêndio e pânico; certificado dos Bombeiros com validade de 1 ano",
         "https://www.normasbrasil.com.br/norma/lei-3924-2016-ro_329895.html", "alta"),
        ("Decreto estadual 21.425/2016 (RO): regulamento da lei de segurança contra incêndio",
         "https://www.normasbrasil.com.br/norma/decreto-21425-2016-ro_332470.html", "alta"),
        ("Resolução do Corpo de Bombeiros 79/2014 (RO): processo simplificado para áreas de até 750 m² (vigência atual não confirmada)",
         "https://www.normasbrasil.com.br/norma/resolucao-79-2014-ro_275997.html", "média"),
        ("TRT-14: certificado dos Bombeiros do Fórum Trabalhista de Porto Velho, válido até 11/07/2026 (exemplo da validade anual)",
         "https://portal.trt14.jus.br/portal/sites/default/files/cadastro_imoveis/laudos_cb-2025-11/3.AUTO%20DE%20VISTORIA%20CONTRA%20INC%C3%8ANDIO%20E%20P%C3%82NICO%20-%20AVCIP%20-%20F%C3%93RUM%20TRABALHISTA%20DE%20PORTO%20VELHO.RO_.pdf", "alta"),
        ("IBGE, cadastro de empresas 2024: 20.167 organizações formais, 369 condomínios, 646 instituições de ensino e 358 empresas de engenharia em Porto Velho",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Conab, preços de recarga de extintores em Porto Velho: R$ 65,48 (água, 10 L) e R$ 81,30 (CO2, 6 kg)",
         "https://antigo.conab.gov.br/agricultura-familiar/paanet/propostas/item/download/57354_b74a94cb8714916eabee465b655bf3fd", "baixa"),
        ("Governo de Rondônia, estudo técnico de recarga de extintores (2024): pesquisa de preços com a Extinserv",
         "https://rondonia.ro.gov.br/wp-content/uploads/2024/05/SEI_0047749345_Estudo_Tecnico_Preliminar_5.pdf", "média"),
        ("Inmetro, avaliação de 2026 da regra de inspeção e manutenção de extintores (a regra pode mudar)",
         "https://www.gov.br/inmetro/pt-br/assuntos/regulamentacao/avaliacao-de-resultado-regulatorio/2026/inspecao-tecnica-e-manutencao-de-extintores-de-incendio/sei_inmetro-2373600-relatorio-final.pdf", "média"),
        ("Dossiê de pesquisa do estudo (seção 2): faixas de preço sem cotação local, conta de 300 edificações e lacunas", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Galpão alugado de 200 m² (R$ 12 por m²) com sala de projetos, depósito e, a partir do mês 10, oficina de recarga de extintores e bancada de teste de "
                  "mangueiras. Sem loja de rua.",
        equipamentos="Duas picapes leves seminovas (uma para inspeções, outra para a coleta e entrega de extintores), kit de inspeção (bomba de teste de hidrantes, "
                     "manômetros, testador de alarme), material de treinamento de brigada e a oficina de recarga (R$ 200 mil, dentro da faixa de R$ 150 mil a "
                     "R$ 300 mil do dossiê).",
        sistemas="Cadastro de cada edificação com a data de vencimento do certificado, de cada extintor e de cada mangueira; avisos automáticos ao cliente 90 dias antes; "
                 "ordens de serviço no celular com fotos. IA ajuda a conferir o memorial e as plantas contra as instruções técnicas dos Bombeiros antes do protocolo.",
        fornecedores="Empresa de recarga parceira até a oficina abrir; distribuidores de extintores, pó químico, mangueiras, centrais de alarme e luminárias do "
                     "Centro-Sul (frete de 7 a 15 dias); instaladoras parceiras para as adequações (hidráulica, alarme e sprinklers).",
        papel_socios="Um sócio engenheiro em tempo integral: responsável técnico, projetos e processos nos Bombeiros. Um sócio em meio período na gestão e nas vendas. "
                     "Um sócio um dia por semana no financeiro. Advogados do grupo algumas horas por mês para recursos e contratos de obra.",
        especialistas="Dois técnicos de segurança do trabalho (inspeções, processos e brigada), um projetista, um vendedor e dois operadores de oficina. "
                      "Se nenhum sócio engenheiro tiver atribuição para incêndio, é preciso contratar um (R$ 13.227 por mês com encargos, contra R$ 9.700 de pró-labore).",
        complexidade="Média. A técnica é conhecida e as normas dos Bombeiros seguem em boa parte o modelo de São Paulo. O difícil é vender 200 contratos pequenos, "
                     "cumprir o calendário de cada um e manter o registro da oficina no Inmetro.",
    ),
    pessoal=[
        ("Técnico de segurança do trabalho (inspeções, processos e brigada)", 1, 3500, 2, "Dossiê de parâmetros: R$ 3.000 a R$ 4.200"),
        ("Segundo técnico de segurança do trabalho", 1, 3500, 13, "ESTIMATIVA: um técnico atende cerca de 90 edificações (2,5 dias por edificação por ano)"),
        ("Terceiro técnico de segurança do trabalho", 1, 3500, 31, "Crescimento do ano 4"),
        ("Projetista", 1, 3000, 6, "ESTIMATIVA; até lá o sócio engenheiro desenha"),
        ("Vendedor externo", 1, 2200, 4, "Dossiê de parâmetros: R$ 1.800 a R$ 2.500 fixos + comissão"),
        ("Operador e auxiliar da oficina de recarga", 2, 2000, 10, "ESTIMATIVA: R$ 2.200 e R$ 1.800"),
        ("Auxiliar administrativo", 1, 2000, 1, "Dossiê de parâmetros: R$ 1.700 a R$ 2.100"),
    ],
    socios=[
        ("Engenheiro responsável técnico", 1, 9700, 1.0, 1, "Tempo integral: o negócio depende dele"),
        ("Gestor comercial e administrativo", 1, 8000, 0.5, 1, "Meio período"),
        ("Financeiro e precificação", 1, 6500, 0.2, 1, "Um dia por semana"),
        ("Jurídico (recursos nos Bombeiros e contratos de obra)", 1, 8000, 0.1, 1, "Algumas horas por mês"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Veículos", "Picape leve seminova (técnico e engenheiro)", "={picape}", 0, 5, 0.40, "ESTIMATIVA: mesma referência do BC01"),
        ("Veículos", "Picape da oficina (coleta e entrega de extintores)", "={picape}", 10, 5, 0.45, ""),
        ("Equipamentos e máquinas", "Kit de inspeção e teste (bomba de teste de hidrantes, manômetros, testador de alarme)", 20000, 0, 5, 0.20, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Material de treinamento de brigada (extintores de treino, bandeja de fogo, manequim)", 12000, 0, 5, 0.10, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Oficina de recarga de extintores e teste de mangueiras, com registro no Inmetro e frete", 200000, 10, 10, 0.25,
         "Dossiê: R$ 150 mil a R$ 300 mil"),
        ("Tecnologia e sistemas", "Computadores, programas de projeto e sistema de controle de vencimentos", 30000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Instalações e obras", "Adequação do galpão (sala de projetos, depósito, piso e exaustão da oficina)", 25000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Estoque inicial", "Extintores de troca, sinalização, luminárias de emergência e conexões", 30000, 0, 0, 0.8, ""),
        ("Licenças e pré-operacional", "Registro no CREA, abertura, treinamentos de segurança e cadastro nos Bombeiros", 15000, 0, 0, 0.0, ""),
        ("Licenças e pré-operacional", "Recarga subcontratada a parceiro até a oficina abrir (meses 2 a 9)", 35000, 2, 0, 0.0,
         "ESTIMATIVA: 362 edificações-mês × R$ 94 de diferença entre o parceiro (R$ 150) e o custo próprio (R$ 56)"),
        ("Marketing de lançamento", "Material comercial, site e visitas de prospecção", 15000, 0, 0, 0.0, ""),
    ],
    giro=677000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=230000, texto="Escritório sem oficina: o sócio engenheiro, um técnico de segurança, um auxiliar e a recarga com parceiro, por 9 a "
                               "12 meses. Valida o preço do contrato anual, o ritmo de venda (meta de 60 contratos) e o volume de projetos antes de comprar a oficina "
                               "de R$ 200 mil e a segunda picape."),
    drivers=[
        ("edificacoes", "Edificações com contrato anual na maturidade", "edificações", 200,
         "ESTIMATIVA: 7% a 10% das 2 mil a 3 mil edificações estimadas no dossiê (o dossiê usa 300 na carteira madura). Não há número oficial de certificados. VALIDAR", "int", True),
        ("contrato_mes", "Parcela mensal do contrato anual", "R$/mês", 450.0,
         "Dossiê: contrato médio de R$ 6.000 por ano, sem cotação local; usamos 10% abaixo (R$ 5.400 por ano). VALIDAR", "brl", True),
        ("recarga", "Custo próprio de recarga e teste por edificação", "R$/mês", 56.0,
         "ESTIMATIVA: 25 extintores a R$ 70 e 8 mangueiras a R$ 60 por ano valem R$ 2.230 a preço avulso; material da oficina = 30% disso. Com parceiro custaria R$ 150", "brl", True),
        ("m2_mes", "Projetos de prevenção e regularização", "m²/mês", 5000, "ESTIMATIVA: 3 a 4 projetos de 1.500 m² por mês", "int"),
        ("preco_m2", "Preço do projeto por m²", "R$/m²", 3.50, "Dossiê: R$ 2 a R$ 6 por m² (sem cotação local); oferta farta de projetistas", "brl2", True),
        ("obras_mes", "Adequações vendidas por mês", "obras", 1.2, "ESTIMATIVA: executadas por instaladoras parceiras, com gestão e responsabilidade técnica da empresa", "num2"),
        ("ticket_obra", "Valor médio de uma adequação", "R$", 25000, "ESTIMATIVA: extintores, sinalização, iluminação, alarme e reparo de hidrantes em prédio de 1.500 m²", "brl"),
        ("alunos_mes", "Alunos de brigada em turmas avulsas", "alunos/mês", 40, "ESTIMATIVA: duas turmas de 20 alunos por mês", "int"),
        ("preco_aluno", "Preço do treinamento de brigada por aluno", "R$", 200.0, "Dossiê: R$ 150 a R$ 300 por aluno (sem cotação local)", "brl"),
        ("picape", "Preço de uma picape leve seminova", "R$", 95000, "ESTIMATIVA: mesma referência do BC01", "brl"),
    ],
    receitas=[
        ("Contratos anuais de conformidade (certificado, inspeções, extintores e brigada)", "edificações/mês", "={edificacoes}", "={contrato_mes}"),
        ("Projetos de prevenção e regularização", "m²/mês", "={m2_mes}", "={preco_m2}"),
        ("Adequações e instalações", "obras/mês", "={obras_mes}", "={ticket_obra}", 4),
        ("Treinamento de brigada em turmas avulsas", "alunos/mês", "={alunos_mes}", "={preco_aluno}", 4),
    ],
    cvar=[
        ("Material de recarga e de teste de mangueiras (oficina própria)", "vol1", "={recarga}", 1, "Ver a premissa de custo próprio de recarga"),
        ("Anotação de responsabilidade técnica e taxas por contrato", "vol1", 12.0, 0, "ESTIMATIVA: uma anotação por edificação por ano"),
        ("Plotagem, taxas e anotações dos projetos", "rec2", 0.05, 0, "ESTIMATIVA"),
        ("Imposto a mais sobre os projetos de engenharia", "rec2", 0.055, 0,
         "ESTIMATIVA: projeto paga o Anexo V do Simples (cerca de 5,5 pontos a mais) porque a folha fica abaixo de 28% da receita"),
        ("Materiais e instaladoras parceiras nas adequações", "vol3", 20000.0, 0,
         "Dossiê: margem bruta de 20% a 30% em instalações; usamos 20% (custo de R$ 20 mil em uma adequação de R$ 25 mil)"),
        ("Material de treinamento (carga dos extintores de treino, gás, apostilas)", "vol4", 20.0, 0, "ESTIMATIVA: 10% do preço por aluno"),
        ("Comissão do vendedor e de indicações", "rec", 0.03, 0, "Dossiê de parâmetros: 1% a 3%"),
        ("Inadimplência e glosas em obras", "rec", 0.02, 0, "ESTIMATIVA: o dossiê aponta risco de recebimento em obra"),
    ],
    fixos=[
        ("Aluguel do galpão (200 m²)", 2400, 1, "R$ 12 por m², mesma referência do BC01"),
        ("Contabilidade, licenças de programas de projeto, telefonia, internet e energia", 2800, 1, "ESTIMATIVA"),
        ("Combustível e manutenção da picape 1", 1810, 2, "Mesma referência do BC01"),
        ("Combustível e manutenção da picape da oficina", 1810, 10, ""),
        ("Deslocamento do vendedor e do segundo técnico (moto ou carro próprio reembolsado)", 1000, 4, "ESTIMATIVA"),
        ("Marketing e prospecção", 2000, 2, ""),
        ("Seguros (frota e responsabilidade civil profissional)", 1500, 2, "ESTIMATIVA"),
        ("Equipamentos de proteção e treinamentos de segurança", 800, 2, ""),
        ("Oficina: auditorias do Inmetro, calibração e energia", 1200, 10, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=3, aliq_excesso=0.17,
                  nota="Manutenção, inspeção, instalação e treinamento: Simples Nacional, Anexo III, com alíquota efetiva perto de 14% no ano 3. Projetos de engenharia "
                       "seguem o Anexo V enquanto a folha ficar abaixo de 28% da receita: a diferença está nos custos variáveis. Adequação tratada como obra pode cair no "
                       "Anexo IV: confirmar com o contador."),
    ncg=dict(pmr=25, pme=30, pmp=25, nota="Contratos pagos por boleto no próprio mês; projetos e adequações em 30 a 45 dias: média de 25 dias. Materiais com 30 dias de estoque."),
    maturacao=dict(inicio=2, meses=22, nivel_inicial=0.08, crescimento=(1.0, 1.15, 1.25),
                   nota="Mês 1: abertura e registro no CREA. Os contratos entram aos poucos, cerca de 8 por mês, até 200 no mês 24. O terceiro técnico permite chegar a "
                        "230 no ano 4 e 250 no ano 5."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.70, preco=0.92, cvar=1.08, fixo=1.06, capex=1.15, atraso=3, dur=1.4),
        O=dict(vol=1.25, preco=1.08, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.85),
        justificativa="O tamanho do mercado é hipótese (não há número de certificados emitidos) e nenhum preço local foi confirmado. O pessimista fica em 140 "
                      "contratos a R$ 414 por mês, com projeto a R$ 3,22 por m². O otimista chega a 250 contratos por volta do mês 21 a R$ 486, perto dos R$ 6.000 por ano e das "
                      "300 edificações que o dossiê usa.",
    ),
    implantacao=dict(
        etapas="Mês 0: abrir a empresa, registrar no CREA-RO, comprar a primeira picape, o kit de inspeção e o sistema de vencimentos. Mês 1: contratar o primeiro "
               "técnico e fechar com o parceiro de recarga e com duas instaladoras. Mês 2: primeiros contratos e projetos. Mês 4: vendedor, adequações e turmas de "
               "brigada. Mês 6: projetista e pedido de registro da oficina no Inmetro. Mês 10: oficina própria e segunda picape.",
        prazo="Cerca de 60 dias entre a decisão e a primeira nota fiscal. O registro da oficina no Inmetro é o item demorado; até lá a recarga fica com parceiro.",
        primeiros_clientes="Lista de edificações com certificado vencido ou perto de vencer (condomínios, escolas, postos e hotéis) e oferta de diagnóstico gratuito com "
                           "lista de pendências. Parceria com administradoras de condomínios, contadores e corretoras de seguro. Pedir aos Bombeiros, pela Lei de Acesso "
                           "à Informação, o número de vistorias e certificados por ano.",
        parcerias="Administradoras de condomínios, corretoras de seguro, construtoras (projeto e certificado de obra nova), instaladoras de sprinklers e a empresa de "
                  "recarga parceira dos primeiros meses.",
        mvp="Escritório de R$ 230 mil, sem oficina. Se em 9 meses a carteira não passar de 60 contratos ou o contrato médio ficar abaixo de R$ 400 por mês, "
            "não comprar a oficina e manter o negócio como linha de outra empresa do grupo.",
    ),
    riscos=[
        ("Mercado menor que o estimado (não há número oficial de certificados)", "Pedir os dados aos Bombeiros antes de investir; começar pelo escritório enxuto e só comprar a oficina com 60 contratos"),
        ("Contrato anual abaixo de R$ 450 por mês e projeto abaixo de R$ 3,50 por m²", "Pedir 3 a 5 orçamentos como cliente oculto; vender o contrato completo com calendário, não o projeto avulso"),
        ("Guerra de preço na recarga de extintores", "Usar a oficina para a carteira própria; não depender da venda de recarga no balcão nem de pregões"),
        ("Obra de adequação com atraso, retrabalho ou cliente que não paga", "Contrato com sinal de 40%, medições, limite de valor por obra e pagamento à instaladora parceira só após o recebimento"),
        ("Bombeiros ampliam o processo simplificado e parte dos clientes deixa de precisar de engenheiro", "Carteira concentrada em prédios grandes e de risco alto; acompanhar a regra com os advogados do grupo"),
        ("Regra do Inmetro para manutenção de extintores muda", "Acompanhar a avaliação aberta em 2026; equipamento de oficina de fabricante que atenda a norma nova"),
        ("Dependência de um engenheiro", "Segundo profissional habilitado como reserva (projetista sênior ou engenheiro parceiro) e processos documentados no sistema"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=4, logistica=3, tecnologia=3,
                          nota="Responsável técnico no CREA, normas dos Bombeiros e registro da oficina no Inmetro; frota pequena e logística de extintores; técnica conhecida."),
        risco=dict(mercado=4, preco=4, regulatorio=3, execucao=3, concentracao=2,
                   nota="Tamanho de mercado desconhecido, projeto sem diferenciação e recarga com guerra de preço; regras dos Bombeiros e do Inmetro podem mudar."),
        escalabilidade=dict(replicabilidade=3, mercado=2, independencia=2,
                            nota="Pode atender cidades vizinhas, mas o mercado local é limitado e tudo passa pelo engenheiro que assina."),
        aderencia=dict(engenharia=5, juridico=4, financas=3, dados_ia=3, gestao=3,
                       nota="Engenharia e advocacia são centrais; dados ajudam no controle de vencimentos, mas não mudam a margem."),
    ),
)
