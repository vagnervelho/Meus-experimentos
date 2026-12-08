# -*- coding: utf-8 -*-
"""BC15 — Agricultura de precisão: amostragem de solo georreferenciada e mapas de taxa variável.
Dossiê: pesquisa/02_servicos_ao_produtor.md, seção 3 (e panorama comum)."""

CASO = dict(
    cod="BC15", aba="BC15_Agricultura_Precisao",
    nome="Agricultura de precisão: amostragem de solo em grade e mapas de taxa variável (1 equipe de campo, 18 mil hectares por ano)",
    segmento="Serviços ao agronegócio",
    resumo="Amostragem de solo em grade, análise terceirizada e mapas de adubação em taxa variável para soja e milho. No caso-base não paga o custo de capital.",
    indicadores=dict(
        leitura="No cenário base o negócio NÃO paga o custo de capital: retorno real (TIR) negativo de 20,9% ao ano, contra taxa mínima de 16,7%, e valor presente "
                "líquido (VPL) negativo em R$ 701 mil. O investimento total é de R$ 926 mil, e mais da metade (R$ 490 mil) é capital de giro para atravessar dois "
                "anos de prejuízo operacional (R$ 448 mil somados) e a entressafra de outubro a abril. Na maturidade, com 18 mil hectares por ano a R$ 45, o "
                "resultado operacional é de só R$ 36 mil no ano 3 e R$ 87 mil no ano 5: o ponto de equilíbrio fica em 93% da receita madura. O otimista (22,5 mil "
                "hectares a R$ 48) rende 6,1% ao ano e o pessimista (12,6 mil hectares a R$ 40,50) dá prejuízo todos os anos. "
                "Como empresa isolada não se recomenda; o serviço só faz sentido como linha de apoio de um negócio de calcário ou de projetos de crédito rural, "
                "que dividiriam o agrônomo, a picape e a carteira de clientes.",
    ),
    descricao=dict(
        modelo="O produtor paga por hectare (R$ 45 no caso-base) por um pacote fechado: coleta de solo em grade de 5 hectares com quadriciclo e amostrador hidráulico, "
               "análise em laboratório terceirizado, mapas de fertilidade e mapas de aplicação de calcário e adubo em taxa variável. Uma equipe coleta 250 hectares por "
               "dia na seca, de maio a setembro. Uma segunda receita, menor, vem do acompanhamento anual de fertilidade em parte da área (R$ 12 por hectare por ano). "
               "Depois do laboratório, do campo e dos impostos sobram perto de R$ 25 por hectare para pagar a equipe fixa.",
        problema="Cerca de 66% dos solos de Rondônia têm baixa fertilidade natural, segundo a Embrapa, e calcário e adubo estão entre os maiores custos da lavoura. Quem "
                 "aplica dose única no talhão inteiro gasta demais onde o solo já está corrigido e de menos onde falta. A amostragem em grade mostra onde aplicar cada "
                 "dose. Hoje o produtor do norte do estado depende da revenda de insumos, que recomenda para vender adubo.",
        publico="Produtores de soja e milho dos sete municípios do norte de Rondônia (226.782 hectares de soja em 2025, dos quais 55.368 em Porto Velho) e dos vizinhos "
                "Machadinho D'Oeste, Nova Mamoré, Guajará-Mirim e Humaitá (AM). Em 2017 Porto Velho tinha 202 estabelecimentos rurais com 500 hectares ou mais e 358 "
                "entre 200 e 500. Para chegar a 18 mil hectares por ano é preciso atender também o resto do estado (692.908 hectares de soja).",
        produtos="Pacote de amostragem georreferenciada, análise e mapas de fertilidade e de taxa variável (R$ 45 por hectare, grade de 5 hectares). Acompanhamento anual "
                 "de fertilidade com conferência da aplicação (R$ 12 por hectare por ano). Na entressafra do serviço: amostragem convencional e laudo de recomendação "
                 "para projetos de correção de solo financiados pelo crédito rural.",
        diferenciais="O produto final é um mapa e uma recomendação, ou seja, dados. Os sócios de dados e tecnologia podem automatizar a geração dos mapas, entregar em "
                     "15 dias e mostrar ao produtor quanto calcário e adubo ele economizou. A empresa não vende insumo: a recomendação é independente da revenda. "
                     "O sócio de precificação define o preço por hectare conforme distância e tamanho do talhão.",
        expansao="Se a carteira passar de 20 mil hectares por ano, o caminho é somar serviços sobre a mesma base de clientes: venda e aplicação de calcário, projetos de "
                 "crédito rural e mapas de colheita. Uma segunda equipe de campo (cerca de R$ 330 mil) só se justifica com contratos no centro e no sul do estado. "
                 "Laboratório próprio fica fora do plano: pede R$ 600 mil a R$ 1,2 milhão e 15 mil a 20 mil amostras por ano, contra 3.600 amostras deste caso.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho é o segundo município de soja de Rondônia: a área passou de 7.200 hectares em 2015 para 55.368 em 2025. São áreas abertas há pouco tempo, "
                   "em solo pobre, que ainda estão sendo corrigidas. O setor formal de serviços ao produtor na cidade é minúsculo: 16 empresas de apoio à agricultura "
                   "com 30 pessoas (IBGE, 2024). Em 2017, empresas privadas de planejamento atendiam só 9 estabelecimentos rurais do município.",
        demanda="ESTIMATIVA do dossiê: 226.782 hectares de soja no norte do estado × 30% de adoção ÷ 3 anos entre amostragens = 22,7 mil hectares por ano, ou R$ 0,9 a "
                "1,4 milhão por ano para todos os prestadores. No estado inteiro, cerca de 69 mil hectares e R$ 3 milhões por ano. O caso-base assume 18 mil hectares por "
                "ano na maturidade: 79% do mercado estimado do norte ou 26% do estado. É uma fatia alta para uma empresa nova. O crédito rural financiou R$ 69 milhões "
                "em correção de solo em Rondônia em 2025, dos quais R$ 13,5 milhões em Porto Velho.",
        clientes="Produtores de soja de 300 a 5.000 hectares, que decidem na seca quanto calcário e adubo comprar para o plantio de outubro. Compram por indicação de "
                 "vizinhos, do agrônomo da revenda e do gerente do banco. Pagam cerca de 30 dias depois da entrega dos mapas; parte pede prazo até a colheita. Só 17% da "
                 "área de soja do estado tem custeio bancário: quem manda na relação com o produtor é a revenda de insumos e o comprador do grão.",
        concorrentes="Laboratório de Solos da Embrapa Rondônia, em Porto Velho, que atende clientes externos (situação atual não confirmada). Revendas de insumos, que "
                     "oferecem análise e recomendação de graça para vender adubo. Consultorias de agricultura de precisão e laboratórios privados em Ariquemes, "
                     "Ji-Paraná e Vilhena: nenhum identificado na pesquisa, mas é improvável que não existam (confirmar em campo). Competir com recomendação "
                     "independente da venda de insumo, prazo de entrega e mapa pronto para a máquina do produtor.",
        barreiras="Engenheiro agrônomo com registro no conselho de engenharia e agronomia (CREA) e anotação de responsabilidade técnica em cada recomendação. Não há "
                  "licença demorada. O capital em máquinas é baixo: cerca de R$ 300 mil em picape e quadriciclo com amostrador. A barreira real é a confiança do "
                  "produtor na recomendação, que se constrói em duas ou três safras.",
        riscos_comerciais="Nenhum preço local foi confirmado: os R$ 45 por hectare são hipótese dentro da faixa de R$ 35 a R$ 60. O mercado é pequeno e concentrado em "
                          "poucos produtores grandes, que já têm agrônomo. A revenda dá a análise de graça. A janela de campo dura quatro a cinco meses: seca perdida "
                          "é ano perdido.",
    ),
    fontes=[
        ("IBGE, Produção Agrícola Municipal 2025: soja em 692.908 hectares em Rondônia, 226.782 nos sete municípios do norte e 55.368 em Porto Velho",
         "https://apisidra.ibge.gov.br/values/t/5457/n6/in%20n3%2011/v/8331,214,215/p/2015,2020,2023,2024,2025/c782/40124?formato=json", "alta"),
        ("Banco Central, crédito rural 2025: R$ 69,0 milhões em correção intensiva do solo e R$ 46,3 milhões em adubação intensiva em Rondônia; R$ 13,5 milhões de correção em Porto Velho",
         "https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272025%27", "alta"),
        ("Embrapa, estudo de custo de amostragem georreferenciada e mapas: R$ 28 por hectare com análise a R$ 20 por amostra (sem data, valores defasados)",
         "https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1081571/1/Amostragemmapeamento.pdf", "baixa"),
        ("Sebrae, ficha Sebraetec 'Agricultura de Precisão: Mapa de Fertilidade de Solo' (11/12/2025): serviço subsidiado; o preço não apareceu",
         "https://datasebrae.com.br/wp-content/uploads/2025/12/Agricultura-de-Precisao-Mapa-de-Fertilidade-de-Solo-MMP14056-3.pdf", "média"),
        ("Embrapa Rondônia, folheto de coleta de solo com contato do Laboratório de Solos em Porto Velho (atende clientes externos)",
         "https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1031051/1/ColetaSolo.pdf", "média"),
        ("Revista Cultivar: Laboratório de Solos da Embrapa Rondônia recebeu certificação de qualidade em 2013",
         "https://revistacultivar.com.br/noticias/laboratorio-de-solos-da-embrapa-rondonia-recebe-certificacao-de-excelencia", "média"),
        ("Embrapa: cerca de 66% dos solos de Rondônia têm baixa fertilidade natural (ligação aproximada entre o número e o documento)",
         "https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1130333/1/18518.pdf", "média"),
        ("IBGE, Censo Agropecuário 2017: 202 estabelecimentos com 500 hectares ou mais em Porto Velho; empresas privadas de planejamento atendiam 9 estabelecimentos",
         "https://apisidra.ibge.gov.br/values/t/6872/n6/1100205,1100023/n3/11/v/183,9572/p/2017/c829/46302/c796/all/c12564/41145/c12771/45951?formato=json", "alta"),
        ("IBGE, cadastro de empresas 2024: 16 empresas de apoio à agricultura (30 pessoas) e 11 de testes e análises técnicas em Porto Velho",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Notícias Agrícolas: Embrapa projeta 717,6 mil hectares de soja em Rondônia na safra 2025/26",
         "https://www.noticiasagricolas.com.br/noticia/412322", "média"),
        ("Dossiê de pesquisa do estudo (serviços ao produtor, seção 3): conta por equipe, ponto de equilíbrio de 18.300 hectares e lacunas de preço", "", "média"),
    ],
    operacao=dict(
        estrutura="Sala alugada de 80 m² com depósito e garagem para o quadriciclo, a carreta e as caixas de amostras. Sem laboratório: as amostras seguem por "
                  "transportadora para um laboratório comercial com selo de controle de qualidade. Durante as campanhas de coleta a equipe dorme perto das fazendas.",
        equipamentos="Uma picape 4x4 a diesel seminova (R$ 180 mil), uma carreta, um quadriciclo com amostrador hidráulico (R$ 110 mil), receptor de satélite de precisão "
                     "(GNSS), tablets e trados manuais de reserva. Um conjunto coleta 250 hectares por dia em grade de 5 hectares, ou 25 mil hectares em 100 dias de seca.",
        sistemas="Programa de informação geográfica para desenhar a grade e gerar os mapas, aplicativo de coleta no tablet e exportação no formato dos distribuidores de "
                 "calcário e adubo do produtor. Onde dados e IA ajudam de verdade: gerar mapas e laudo automaticamente a partir do resultado do laboratório, cruzar com "
                 "imagens de satélite e mapas de colheita e guardar o histórico por talhão para vender a nova amostragem no terceiro ano.",
        fornecedores="Laboratório de análise de solo terceirizado (R$ 45 por amostra; cotar o Laboratório de Solos da Embrapa Rondônia e laboratórios comerciais de fora "
                     "do estado), fabricante do quadriciclo e do amostrador (vêm do Centro-Sul, com frete), fornecedor do receptor de satélite e do programa de mapas, "
                     "transportadora para as amostras.",
        papel_socios="Um sócio em 60% do tempo como gestor e vendedor: visita produtores, revendas e gerentes de banco, sobretudo de fevereiro a maio. Um sócio de dados em "
                     "40% do tempo monta e mantém o fluxo de mapas. Finanças e precificação entram por algumas horas no mês. Os advogados redigem o contrato de serviço "
                     "e o termo de uso dos dados do produtor.",
        especialistas="Engenheiro agrônomo com experiência em fertilidade de solo e taxa variável, contratado em tempo integral como responsável técnico: é a pessoa-chave "
                      "e a mais difícil de achar. Dois técnicos agrícolas para a coleta, o segundo a partir do mês 14.",
        complexidade="Média. A coleta é simples e mecanizada, mas tudo acontece em cinco meses, em fazendas a centenas de quilômetros, com chuva fora de hora e máquina "
                     "que quebra longe da oficina. A qualidade da recomendação depende de um agrônomo bom, e o erro aparece na colheita do cliente.",
    ),
    pessoal=[
        ("Engenheiro agrônomo responsável técnico", 1, 9700, 1, "Piso legal de engenheiros e agrônomos: R$ 9.726 (Lei 4.950-A); faixa de mercado R$ 6.000 a 9.726"),
        ("Técnico agrícola operador do amostrador", 1, 3300, 2, "Faixa do estudo: R$ 2.500 a 3.500 (confiança baixa)"),
        ("Técnico agrícola 2 (coleta e logística de amostras)", 1, 3300, 14, "Entra em abril de 2028, antes da segunda seca"),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 0.6, 1, "60% do tempo: venda direta a produtores, revendas e bancos no estado inteiro"),
        ("Dados e mapas (geoprocessamento e automação)", 1, 8000, 0.4, 2, "40% do tempo na média do ano; pico de maio a outubro. Ajuda a manter folha e pró-labore acima de 28% da receita"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Veículos", "Picape 4x4 a diesel seminova", "={picape}", 0, 5, 0.45, "Dossiê: R$ 180 mil. Zero km custa R$ 276 mil a R$ 305 mil"),
        ("Veículos", "Carreta para transporte do quadriciclo", 8000, 0, 5, 0.40, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Quadriciclo com amostrador hidráulico de solo", 110000, 0, 5, 0.25, "Dossiê (valor não verificado em cotação)"),
        ("Equipamentos e máquinas", "Frete do quadriciclo e do amostrador até Porto Velho", 5000, 0, 5, 0.0, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Trados manuais, caixas, balança e material de preparo de amostras", 6000, 0, 5, 0.10, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Receptor de satélite de precisão (GNSS), tablets e programa de mapas", 30000, 0, 4, 0.0, "Dossiê: R$ 30 mil"),
        ("Tecnologia e sistemas", "Computador para geoprocessamento e automação do laudo", 14000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Instalações e obras", "Bancadas, prateleiras e adequação da sala e do depósito", 8000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, registro no CREA, treinamento da equipe e viagens de prospecção antes da seca", 15000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Áreas de demonstração gratuitas (50 hectares por fazenda), dia de campo e material", 20000, 0, 0, 0.0, "ESTIMATIVA: 8 a 10 fazendas"),
    ],
    giro=490000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=280000, texto="Uma seca de teste (maio a setembro de 2027) com agrônomo contratado, picape alugada, quadriciclo com amostrador usado e laboratório "
                               "terceirizado. Valida o preço de R$ 45 por hectare, a produtividade de 250 hectares por dia e a disposição do produtor de pagar por uma "
                               "recomendação que a revenda dá de graça. Meta: 4 mil hectares vendidos antes de comprar a estrutura completa."),
    drivers=[
        ("ha_ano", "Hectares amostrados por ano na maturidade", "ha/ano", 18000, "Dossiê: capacidade de 25.000 por equipe, equilíbrio em 18.300 e 12.000 como realista no 2º ano. Base = 26% do mercado estimado do estado", "int", True),
        ("preco_ha", "Preço do pacote por hectare (coleta, análise e mapas)", "R$/ha", 45.0, "Dossiê: faixa esperada de R$ 35 a R$ 60, sem preço local confirmado; a conta do dossiê usa R$ 40. VALIDAR", "brl2", True),
        ("grade", "Tamanho da grade (hectares por amostra)", "ha", 5, "Dossiê: grade de 3 a 5 hectares; grade menor aumenta o custo de laboratório", "num", False),
        ("lab_amostra", "Análise em laboratório terceirizado, por amostra", "R$", 45.0, "Dossiê: R$ 35 a R$ 60 por amostra de rotina; sem cotação local", "brl2", True),
        ("ha_dia", "Hectares coletados por dia de campo", "ha/dia", 250, "Dossiê (grade de 5 hectares; a validar)", "int", False),
        ("ha_consult", "Hectares em contrato de acompanhamento anual na maturidade", "ha", 10000, "ESTIMATIVA: menos de um quinto da área atendida em três anos; sem referência no dossiê", "int", True),
        ("preco_consult", "Preço do acompanhamento por hectare por mês", "R$/ha/mês", 1.0, "ESTIMATIVA: R$ 12 por hectare por ano; sem referência no dossiê. VALIDAR", "brl2", False),
        ("picape", "Preço da picape 4x4 seminova", "R$", 180000, "Dossiê", "brl", False),
        ("ha_mes", "Hectares por mês, média do ano (derivado)", "ha/mês", "={ha_ano}/12", "A coleta se concentra de maio a setembro: ver a sazonalidade", "int", False),
        ("dias_campo", "Dias de campo necessários por ano (derivado)", "dias", "={ha_ano}/{ha_dia}", "A seca oferece cerca de 100 dias úteis: sobra folga para chuva, quebra e deslocamento", "int", False),
        ("amostras_ano", "Amostras enviadas ao laboratório por ano (derivado)", "amostras", "={ha_ano}/{grade}", "Laboratório próprio pede 15 mil a 20 mil amostras por ano: não se paga", "int", False),
        ("custo_lab_ha", "Custo de laboratório por hectare (derivado)", "R$/ha", "={lab_amostra}/{grade}", "", "brl2", False),
    ],
    receitas=[
        ("Amostragem georreferenciada, análise e mapas (pacote por hectare)", "ha/mês", "={ha_mes}", "={preco_ha}"),
        ("Acompanhamento anual de fertilidade e taxa variável", "ha em contrato", "={ha_consult}", "={preco_consult}", 8),
    ],
    cvar=[
        ("Análise de solo em laboratório terceirizado", "vol1", "={custo_lab_ha}", 0, "Dossiê: R$ 45 por amostra, uma amostra a cada 5 hectares"),
        ("Combustível da picape e do quadriciclo", "vol1", 1.60, 0, "Dossiê: R$ 60 mil por ano de combustível e veículo para 25 mil ha; a parte fixa está nos custos fixos"),
        ("Diárias de hospedagem e alimentação da equipe em campo", "vol1", 1.80, 0, "ESTIMATIVA: 3 pessoas × R$ 150 por dia ÷ 250 hectares"),
        ("Frete e embalagem das amostras até o laboratório", "vol1", 0.60, 0, "ESTIMATIVA: R$ 3 por amostra"),
        ("Comissão de indicação (consultores e revendas parceiras)", "rec", 0.03, 0, "ESTIMATIVA"),
        ("Inadimplência", "rec", 0.01, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel da sala com depósito e garagem (80 m²)", 1600, 1, "ESTIMATIVA: R$ 20 por m²"),
        ("Programa de mapas, sinal de correção do receptor de satélite e nuvem", 2500, 2, "Dossiê: R$ 30 mil por ano"),
        ("Manutenção, pneus e licenciamento da picape e do quadriciclo", 1200, 2, "Parte fixa dos R$ 60 mil por ano do dossiê"),
        ("Seguros (picape, quadriciclo e responsabilidade civil profissional)", 1100, 1, "ESTIMATIVA: cerca de 4% do valor dos veículos ao ano"),
        ("Contabilidade, telefonia e sistema de gestão", 1500, 1, "Dossiê: administrativo de R$ 30 mil por ano"),
        ("Prospecção: viagens comerciais, dias de campo e feiras", 2000, 1, "ESTIMATIVA"),
        ("Anuidade do CREA, anotações de responsabilidade técnica e treinamentos", 400, 1, "ESTIMATIVA"),
        ("Energia, água e internet", 500, 1, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=6, aliq_excesso=0.17,
                  nota="Serviço de agronomia e consultoria: Simples Nacional, Anexo V, que passa ao Anexo III quando salários e pró-labore somam 28% ou mais da receita. "
                       "No caso-base somam R$ 292 mil por ano: 31% da receita no ano 3 e 28,5% no ano 5, por isso a alíquota fica perto de 12%. A folga é pequena. "
                       "Dois avisos: o modelo testa os 28% mês a mês e, nos meses de seca do ano 2, aplica o Anexo V, o que superestima o imposto em cerca de "
                       "R$ 43 mil (a regra real olha 12 meses). No cenário otimista a receita maior derruba a relação para 23% e o modelo aplica o Anexo V; com o "
                       "Anexo III o otimista chegaria perto da taxa mínima (17,5% ao ano), mas os sócios teriam de subir o pró-labore em cerca de R$ 57 mil por ano."),
    ncg=dict(pmr=45, pme=0, pmp=15, nota="O laboratório devolve o resultado em 15 a 20 dias e o produtor paga cerca de 30 dias depois da entrega dos mapas. Parte pede "
                                         "prazo até a colheita, o que aumentaria o capital de giro. Laboratório e transportadora cobram em 15 dias."),
    maturacao=dict(inicio=3, meses=20, nivel_inicial=0.12, crescimento=(1.0, 1.05, 1.10),
                   nota="Mês 1 é março de 2027: dois meses para abrir, contratar e comprar; as coletas pagas começam em maio (mês 3). Com a sazonalidade (82% do "
                        "volume de maio a setembro), a rampa dá cerca de 3 mil hectares na primeira seca, 11 mil na segunda (13,5 mil no segundo ano inteiro; o "
                        "dossiê trata 12 mil como realista) e 18 mil no ano 3. Os anos 4 e 5 crescem 5% e 10% com a mesma equipe, que comporta 25 mil hectares. O acompanhamento anual é cobrado o ano todo; o modelo aplica nele a mesma "
                        "sazonalidade, o que não muda o total do ano."),
    sazonalidade=[0.25, 0.25, 0.30, 0.50, 1.80, 2.10, 2.20, 2.10, 1.60, 0.50, 0.20, 0.20],
    cenarios=dict(
        P=dict(vol=0.70, preco=0.90, cvar=1.08, fixo=1.06, capex=1.15, atraso=4, dur=1.3),
        O=dict(vol=1.25, preco=1.07, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Mercado novo, sem preço local confirmado. O pessimista fica em 12,6 mil hectares por ano a R$ 40,50, que são os números que o dossiê trata como "
                      "realistas para o segundo ano, e o atraso de 4 meses equivale a perder quase toda a primeira seca. O otimista enche a equipe (22,5 mil hectares, "
                      "perto do teto de 25 mil) a R$ 48, o meio da faixa de preço do dossiê.",
    ),
    implantacao=dict(
        etapas="Com as premissas do caso-base o negócio não paga o custo de capital: este roteiro só vale se a pesquisa de preço e de volume vier melhor que o "
               "caso-base. Meses 1 e 2 (março e abril de 2027): abrir a empresa, registrar no CREA, contratar o agrônomo e o primeiro técnico, comprar picape, quadriciclo e "
               "amostrador, fechar o laboratório e fazer áreas de demonstração. Mês 3 (maio): primeiras coletas pagas. De outubro a abril: entrega de mapas, "
               "acompanhamento e venda da seca seguinte. Mês 14: segundo técnico. Metas: 3 mil hectares na primeira seca, 11 mil na segunda e 18 mil no ano 3.",
        prazo="Cerca de 60 a 90 dias entre a decisão e a primeira coleta. Não há licença demorada. O que manda é o calendário: a empresa precisa estar pronta em maio. "
              "Quem abre depois de julho perde a primeira seca e carrega um ano a mais de custo fixo.",
        primeiros_clientes="Lista dos produtores com mais de 500 hectares de lavoura no norte do estado. Amostragem gratuita de 50 hectares por fazenda para mostrar o "
                           "mapa, e preço de entrada para quem fechar o talhão inteiro. Indicação de gerentes do Banco da Amazônia e de cooperativas de crédito, que "
                           "pedem análise de solo nos projetos de correção. Usar o Sebraetec, programa do Sebrae que subsidia mapa de fertilidade para o médio produtor.",
        parcerias="Usinas e distribuidores de calcário (o mapa de taxa variável vira pedido de calcário), prestadores de aplicação em taxa variável, escritórios de "
                  "projeto de crédito rural, laboratório de solos e Sebrae. Revendas de insumo concorrem na recomendação, mas podem indicar quando não têm equipe de coleta.",
        mvp="Uma seca de teste com agrônomo contratado, picape alugada e amostrador usado: cerca de R$ 280 mil. Se a primeira seca ficar abaixo de 2,5 mil hectares ou "
            "o preço abaixo de R$ 40 por hectare, não comprar a estrutura completa. Mesmo com a meta cumprida, o caso-base não paga o custo de capital: o serviço faz "
            "mais sentido como porta de entrada de outro negócio do grupo (calcário ou projetos de crédito) do que como empresa isolada.",
    ),
    riscos=[
        ("Volume estaciona em 12 mil hectares por ano, abaixo do ponto de equilíbrio (perto de 17 mil hectares mais o acompanhamento anual)",
         "Vender no estado inteiro desde o primeiro ano; contratos de três anos com nova amostragem; somar acompanhamento anual; não contratar o segundo técnico antes de ter 10 mil hectares fechados"),
        ("Preço local abaixo de R$ 45 por hectare (faixa de R$ 35 a R$ 60, sem confirmação)",
         "Cotar três prestadores e cinco produtores por telefone antes de abrir; preço por distância e tamanho de talhão; vender a economia de calcário e adubo, não a amostra"),
        ("Revendas de insumo dão análise e recomendação de graça",
         "Posicionar a recomendação como independente de quem vende adubo; entregar mapa pronto para a máquina, que a revenda não entrega; parceria com usinas de calcário"),
        ("Perder a janela da seca (maio a setembro) por atraso na abertura, chuva ou quebra do amostrador",
         "Abrir até março; trado manual e peças de reposição na picape; o plano pede 72 dias de campo por ano, contra cerca de 100 dias úteis de seca"),
        ("Dependência de um único agrônomo",
         "Salário no piso legal mais bônus por hectare renovado; padronizar a recomendação em sistema; o segundo técnico é formado para assumir parte da rotina"),
        ("Erro de laboratório ou de recomendação derruba a produtividade do cliente",
         "Laboratório com selo de controle de qualidade, amostras de contraprova, seguro de responsabilidade civil profissional e contrato redigido pelos advogados do grupo"),
        ("Acompanhamento anual não vende (R$ 120 mil por ano de receita sem referência de preço; sem ele o resultado do ano 3 fica negativo)",
         "Testar a oferta com os clientes da primeira seca; incluir no contrato de três anos; se não vender, cortar o segundo técnico"),
        ("Produtor atrasa o pagamento até a colheita",
         "Entrada de 30% na coleta, boleto na entrega do mapa e limite de crédito por cliente"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=2, logistica=3, tecnologia=3,
                          nota="Só exige agrônomo responsável técnico; a dificuldade é operar em fazendas distantes dentro de uma janela de cinco meses."),
        risco=dict(mercado=4, preco=3, regulatorio=1, execucao=3, concentracao=4,
                   nota="Mercado pequeno (R$ 0,9 a 1,4 milhão por ano no norte do estado), preço não confirmado e poucos produtores grandes."),
        escalabilidade=dict(replicabilidade=3, mercado=2, independencia=2,
                            nota="Uma nova equipe custa cerca de R$ 330 mil, mas o mercado do estado inteiro soma perto de R$ 3 milhões por ano e tudo depende do agrônomo."),
        aderencia=dict(engenharia=3, juridico=2, financas=3, dados_ia=5, gestao=3,
                       nota="O produto é dado: mapas, laudos e histórico por talhão. É onde os sócios de dados e tecnologia fazem mais diferença."),
    ),
)
