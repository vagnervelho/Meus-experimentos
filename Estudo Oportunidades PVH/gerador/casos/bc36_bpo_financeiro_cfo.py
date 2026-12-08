# -*- coding: utf-8 -*-
"""BC36 — BPO financeiro, CFO como serviço e controladoria, com vertical rural e linhas de precificação e de reforma tributária.
Dossiê: pesquisa/08_energia_tecnologia_servicos.md, seções 4, 5 (item 5b), 6 e 9."""

CASO = dict(
    cod="BC36", aba="BC36_BPO_Financeiro_CFO",
    nome="BPO financeiro, CFO como serviço e controladoria, com vertical rural (66 contratos no mês 24, 99 no ano 5)",
    segmento="Tecnologia e serviços profissionais",
    resumo="Cuida do financeiro de empresas e fazendas por mensalidade, com diretor financeiro em tempo parcial e projetos de reforma tributária e de preços.",
    descricao=dict(
        modelo="O cliente paga uma mensalidade para a empresa cuidar do seu financeiro: contas a pagar e a receber, conciliação bancária, emissão de notas, fluxo de caixa "
               "e relatórios. É o chamado BPO financeiro (terceirização de processos). O caso-base cobra R$ 2.000 por empresa e R$ 2.300 por fazenda. Acima disso há a "
               "direção financeira em tempo parcial (CFO como serviço) com painéis de indicadores (R$ 5.500 por mês) e os projetos avulsos: diagnóstico da reforma tributária e precificação. "
               "Cada analista cuida de 10 empresas ou de 8 fazendas.",
        problema="A pequena e média empresa de Porto Velho deixa o financeiro com o dono ou com um auxiliar e só enxerga o resultado quando o contador fecha o mês. "
                 "Não sabe a margem por produto nem o caixa da semana seguinte. A reforma tributária muda preços, contratos e créditos de imposto entre 2027 e 2033. "
                 "No campo, o produtor que fatura mais de R$ 3,6 milhões por ano passa a recolher os novos impostos sobre consumo (IBS e CBS) e precisa de livro caixa, "
                 "notas e custo por arroba em ordem.",
        publico="Empresas com faturamento suficiente para pagar R$ 2.000 por mês e sem equipe financeira própria: Porto Velho tem 20.167 empresas, das quais 7.089 de "
                "comércio e 2.172 de serviços profissionais (IBGE, 2024). No campo, fazendas grandes: 202 estabelecimentos com 500 hectares ou mais em Porto Velho e 875 "
                "no norte de Rondônia; com 1.000 hectares ou mais, 87 e 353 (Censo Agropecuário 2017).",
        produtos="Terceirização do financeiro de empresas (R$ 2.000 por mês); pacote rural com rotina fiscal, livro caixa e custo por arroba ou por saca (R$ 2.300 por mês); "
                 "diretor financeiro em tempo parcial com painéis de indicadores e inteligência de preços (R$ 5.500 por mês); diagnóstico da reforma tributária "
                 "(R$ 12.000 por empresa média e R$ 4.500 por produtor); projeto de precificação (R$ 40.000). Pareceres jurídicos ficam fora: são da sociedade de advogados.",
        diferenciais="O grupo já tem as competências que o serviço pede: finanças, precificação, dados, tecnologia e direito. Os escritórios contábeis da cidade pagam em média "
                     "R$ 2.400 de salário e vendem serviço de baixo valor. Aqui o cliente recebe relatório gerencial, preço calculado e leitura da reforma tributária "
                     "na mesma mesa. A automação da conciliação e dos painéis reduz as horas por cliente.",
        expansao="Passar de 100 contratos com atendimento remoto a Ariquemes, Humaitá e ao restante de Rondônia; ampliar a vertical rural (o dossiê estima 350 a 600 produtores "
                 "acima do teto de R$ 3,6 milhões no norte do estado); vender os painéis de preços como assinatura para redes de varejo e atacado.",
    ),
    mercado=dict(
        porque_pvh="A oferta estruturada é pequena e foi medida: o diretório da Conta Azul lista 4 parceiros certificados de BPO financeiro em Porto Velho e 11 a 12 em Rondônia. "
                   "Nenhuma franquia do setor foi encontrada na cidade, nem especialista em contabilidade rural no estado. A reforma tributária tem calendário de 2027 a 2033 "
                   "e alcança todas as 20.167 empresas em algum grau.",
        demanda="Não há medida de quantas empresas pagariam pelo serviço: a demanda é provável, não comprovada. O caso-base assume 48 empresas no mês 24 (0,24% das 20.167) e "
                "72 no ano 5; 12 fazendas no mês 24 e 18 no ano 5 (5% das 353 com 1.000 hectares ou mais no norte de Rondônia); 6 clientes de direção financeira, chegando a 9. "
                "O dossiê estima 100 clientes em 30 a 36 meses; aqui os 99 contratos só chegam no ano 5. Diagnósticos: 20 por ano, metade dos 40 do dossiê.",
        clientes="Donos de comércios, clínicas, construtoras, distribuidoras e prestadores de serviço com 10 a 100 funcionários, e produtores de gado e soja com fazenda grande. "
                 "Compram tempo, controle do caixa e segurança diante do fisco. Pagam por boleto mensal. Chegam por indicação de contadores, bancos, cooperativas de crédito, "
                 "sindicatos rurais e associações comerciais.",
        concorrentes="Agile Gestão Empresarial, DGUR e WF Contabilidade, parceiros certificados de BPO financeiro no diretório da Conta Azul. Concorrente potencial: os 281 "
                     "escritórios contábeis, que podem somar o serviço à carteira e reagir com preço. Na reforma tributária, o Sebrae e a Confederação da Agricultura e Pecuária (CNA) dão orientação gratuita e os "
                     "fabricantes de sistemas publicam conteúdo. Competir com relatório gerencial, precificação e parceria com contadores, não com a contabilidade deles.",
        barreiras="Rotina financeira não é privativa de contador, mas a escrituração fiscal e contábil, inclusive do produtor, exige contador e registro da empresa no "
                  "Conselho Regional de Contabilidade (ponto do dossiê ainda não verificado). Parecer tributário é atividade privativa de advogado (Lei 8.906/1994): fica "
                  "na sociedade de advogados, com contrato separado. Acesso a contas bancárias pede seguro, segregação de funções e contrato de responsabilidade. "
                  "A barreira real é a confiança do dono da empresa.",
        riscos_comerciais="Nenhum preço praticado em Porto Velho foi encontrado: todas as mensalidades vêm de referência nacional de fabricante ou de hipótese não verificada. "
                          "O salário médio de R$ 2.400 nos escritórios contábeis indica um mercado acostumado a pagar pouco. A venda depende da reputação dos sócios e o "
                          "cliente demora a entregar senhas e rotinas a um escritório novo. O caso empata com cerca de três quartos da receita prevista "
                          "(perto de R$ 160 mil por mês no ano 3). Com mensalidades 10% menores ou carteira 12% menor, o ganho sobre o custo de capital some.",
    ),
    fontes=[
        ("IBGE, cadastro de empresas 2024: 20.167 empresas em Porto Velho, 281 escritórios de contabilidade com 1.444 pessoas e 148 consultorias de gestão",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("IBGE, Censo Agropecuário 2017: 202 estabelecimentos com 500 hectares ou mais em Porto Velho e 875 no norte de Rondônia; 87 e 353 com 1.000 hectares ou mais",
         "https://sidra.ibge.gov.br/tabela/6754", "alta"),
        ("Conta Azul, diretório de parceiros: 4 parceiros certificados de BPO financeiro em Porto Velho (Agile, DGUR e WF Contabilidade entre eles)",
         "https://contaazul.com/encontre-contador/bpo-financeiro/ro/porto-velho/", "média"),
        ("Ledware (fabricante de sistema, fonte otimista): BPO financeiro custa de R$ 1.500 a R$ 8.000 por cliente por mês em 2026",
         "https://www.ledware.com.br/2026/06/19/bpo-financeiro-contadores-multiplicar-faturamento/", "baixa"),
        ("CLM Controller: modelos de cobrança do BPO financeiro (mensalidade fixa, pacote por volume de lançamentos ou híbrido)",
         "https://clmcontroller.com.br/en/financeiro/quanto-custa-terceirizar-o-financeiro/", "média"),
        ("CNA: produtor com receita anual acima de R$ 3,6 milhões passa a ser contribuinte de IBS e CBS; abaixo disso a adesão é opcional",
         "https://cnabrasil.org.br/noticias/reforma-tributaria-cna-explica-os-impactos-para-os-produtores", "alta"),
        ("Compre Rural: receitas de gado e de grãos podem ter de ser somadas para o teto de R$ 3,6 milhões",
         "https://comprerural.com/produtor-que-vende-gado-e-graos-pode-ter-que-somar-receitas-para-nova-regra-tributaria/", "média"),
        ("Agência Sebrae: Sebrae e CNA orientam produtores rurais sobre a reforma tributária (orientação gratuita, concorre com o diagnóstico pago)",
         "https://agenciasebrae.com.br/economia-e-politica/sebrae-e-cna-orientam-produtores-rurais-a-se-planejar-sobre-reforma-tributaria/", "média"),
        ("Lei 8.906/1994 (Estatuto da Advocacia): consultoria jurídica é privativa de advogado e a sociedade de advogados não pode ter forma empresária",
         "https://planalto.gov.br/ccivil_03/LEIS/L8906.htm", "alta"),
        ("Contábeis: para a Ordem dos Advogados do Rio de Janeiro, empresa de consultoria tributária que emite pareceres é irregular (2013)",
         "https://www.contabeis.com.br/noticias/13215/para-oab-rj-empresa-de-consultoria-tributaria-e-irregular/", "média"),
        ("Dossiê de pesquisa do estudo (arquivo 08, seções 4, 5, 6 e 9): conta por cliente, concorrentes, limites legais e lacunas", "", "média"),
    ],
    operacao=dict(
        estrutura="Sala comercial alugada de 60 m² no começo (R$ 28 por m²), ampliada para 120 m² no mês 13 e para 180 m² no ano 4. Sem loja e sem frota. "
                  "As visitas a fazendas usam carro próprio com reembolso ou carro alugado.",
        equipamentos="Um posto de trabalho por pessoa (notebook, segundo monitor e periféricos, R$ 5.500 cada), mobiliário, ar-condicionado, rede e uma sala de reunião. "
                     "Começa com 6 postos e chega a 21 no ano 3.",
        sistemas="Sistema financeiro em nuvem de mercado para cada cliente (R$ 250 por cliente por mês), integração com os bancos, leitura automática de extratos e notas, "
                 "robôs de conciliação e painéis de indicadores. A inteligência artificial classifica lançamentos e monta a primeira versão dos relatórios; o analista confere. "
                 "Cofre de senhas, controle de acessos e trilha de auditoria para tudo que toca conta bancária.",
        fornecedores="Fabricantes de sistemas financeiros em nuvem (programa de parceiros), bancos e cooperativas de crédito, seguradora de responsabilidade civil profissional, "
                     "escritórios contábeis parceiros e a sociedade de advogados do sócio advogado, contratada em separado pelo cliente.",
        papel_socios="Sócio de finanças em tempo integral: gestor geral e diretor financeiro dos clientes. Sócio de precificação e dados em meio período até o mês 18 e "
                     "integral depois: diagnósticos, projetos de preço e painéis. Sócio de tecnologia em 30% do tempo: automação e segurança. Sócio comercial em meio período. "
                     "Sócio advogado em 10% do tempo: contratos e limites de responsabilidade. Os pareceres dele são cobrados pela sociedade de advogados.",
        especialistas="Contador com registro no Conselho Regional de Contabilidade como responsável técnico, contratado desde o mês 3. Analistas financeiros pagos a R$ 3.000 "
                      "(a média dos escritórios contábeis é R$ 2.400) para reduzir a rotatividade. Coordenador de operações a partir do mês 13. Analista de dados no mês 6.",
        complexidade="Média. O serviço é conhecido e não tem estoque nem obra. A dificuldade está em padronizar rotinas de clientes diferentes, não errar pagamento, "
                     "segurar os analistas e vender um serviço que exige confiança. Crescer significa contratar um analista a cada 10 clientes.",
    ),
    pessoal=[
        ("Analista financeiro 1", 1, 3000, 3, "Dossiê: R$ 3.000, acima da média de R$ 2.400 dos escritórios contábeis. Um analista para 10 empresas"),
        ("Contador responsável técnico", 1, 6000, 3, "ESTIMATIVA de salário. Assina a parte contábil, cuida das primeiras fazendas e dos diagnósticos"),
        ("Analista de dados e precificação 1", 1, 4000, 6, "ESTIMATIVA de salário. Painéis, diagnósticos e projetos de preço"),
        ("Analista financeiro 2", 1, 3000, 7, "Entra quando a carteira urbana passa de 12 empresas"),
        ("Analista fiscal rural 1", 1, 3500, 10, "ESTIMATIVA de salário. Um analista para 8 fazendas"),
        ("Analista financeiro 3", 1, 3000, 11, ""),
        ("Coordenador de operações 1", 1, 5000, 13, "Dossiê: R$ 6.800 de custo mensal por coordenador"),
        ("Auxiliar administrativo", 1, 1900, 13, "Dossiê 09: R$ 1.700 a R$ 2.100"),
        ("Analista financeiro 4", 1, 3000, 15, ""),
        ("Analista financeiro 5", 1, 3000, 19, ""),
        ("Analista fiscal rural 2", 1, 3500, 20, ""),
        ("Analista financeiro 6", 1, 3000, 25, "Crescimento do ano 3 (58 empresas)"),
        ("Analista de dados e precificação 2", 1, 4000, 25, "Crescimento do ano 3"),
        ("Analista financeiro 7", 1, 3000, 37, "Crescimento do ano 4 (67 empresas)"),
        ("Coordenador de operações 2", 1, 5000, 37, "Dossiê: 2 coordenadores para 10 analistas"),
        ("Analista financeiro 8", 1, 3000, 49, "Crescimento do ano 5 (72 empresas)"),
        ("Analista fiscal rural 3", 1, 3500, 49, "Crescimento do ano 5 (18 fazendas)"),
    ],
    socios=[
        ("Finanças: gestor geral e diretor financeiro dos clientes", 1, 8000, 1.0, 1, "Tempo integral desde a abertura"),
        ("Precificação e dados: diagnósticos, projetos de preço e painéis", 1, 8000, 0.5, 1, "Meio período na fase de rampa"),
        ("Precificação e dados: segunda metade do tempo", 1, 8000, 0.5, 19, "Passa a tempo integral quando a carteira de direção financeira enche"),
        ("Tecnologia e inteligência artificial: automação, integrações e segurança", 1, 8000, 0.3, 1, "30% do tempo"),
        ("Comercial: prospecção e parcerias de indicação", 1, 6500, 0.5, 1, "Meio período"),
        ("Advogado: contratos e limites de responsabilidade", 1, 8000, 0.1, 1, "10% do tempo. Pareceres são cobrados pela sociedade de advogados, fora desta empresa"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Tecnologia e sistemas", "Configuração do sistema financeiro em nuvem, integrações bancárias, robôs de conciliação, painéis e simulador da reforma tributária",
         50000, 0, 4, 0.0, "ESTIMATIVA: sistema de mercado configurado, sem software próprio"),
        ("Tecnologia e sistemas", "Segurança da informação: cofre de senhas, cópias de segurança e controle de acessos", 12000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Notebooks, monitores e periféricos (6 postos)", 33000, 0, 4, 0.10, "ESTIMATIVA: R$ 5.500 por posto, com frete até Porto Velho"),
        ("Equipamentos e máquinas", "Mais 5 postos de trabalho", 27500, 10, 4, 0.10, "Pago pelo caixa"),
        ("Equipamentos e máquinas", "Mais 5 postos de trabalho", 27500, 19, 4, 0.15, "Pago pelo caixa"),
        ("Equipamentos e máquinas", "Mais 5 postos de trabalho (anos 3 a 5)", 27500, 31, 4, 0.25, "Pago pelo caixa"),
        ("Instalações e obras", "Mobiliário, ar-condicionado, rede e sala de reunião (60 m²)", 30000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Instalações e obras", "Ampliação da sala para 120 m²", 25000, 13, 10, 0.0, "ESTIMATIVA"),
        ("Instalações e obras", "Ampliação da sala para 180 m²", 20000, 37, 10, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura da empresa, registro no Conselho Regional de Contabilidade, contratos-padrão, política de proteção de dados e certificações de plataforma",
         20000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Marca, site, material comercial e ciclo de palestras sobre a reforma tributária", 35000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=360000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=180000, texto="Seis a nove meses só com os sócios, um analista e um contador parceiro pago por serviço. Meta: vender 10 clientes-piloto de terceirização do "
                               "financeiro, 5 fazendas de referência e 8 diagnósticos da reforma tributária antes de contratar equipe e ampliar a sala. Testa o preço de R$ 2.000 "
                               "e a capacidade de 10 clientes por analista."),
    drivers=[
        ("cli_bpo", "Empresas com o financeiro terceirizado na maturidade (mês 24)", "clientes", 48,
         "Dossiê: 100 clientes em 30 a 36 meses. Aqui 66 contratos no mês 24, líquidos de cancelamentos: 0,24% das 20.167 empresas", "int", True),
        ("mens_bpo", "Mensalidade média por empresa", "R$/mês", 2000,
         "Dossiê: faixa nacional de R$ 1.500 a R$ 8.000 (fonte de fabricante, otimista); terço inferior. Preço em Porto Velho não verificado. VALIDAR", "brl", True),
        ("cli_rural", "Fazendas no pacote rural na maturidade (mês 24)", "fazendas", 12,
         "Censo Agropecuário 2017: 353 fazendas com 1.000 hectares ou mais no norte de Rondônia; 12 são 3,4%. ESTIMATIVA", "int", False),
        ("mens_rural", "Mensalidade média do pacote rural", "R$/mês", 2300,
         "Hipótese do dossiê, não verificada: R$ 1.500 a R$ 4.000. Topo do terço inferior (o dossiê usa R$ 2.500)", "brl", False),
        ("cli_cfo", "Clientes de direção financeira e painéis na maturidade (mês 24)", "clientes", 6,
         "Dossiê cita 10 clientes como camada possível; aqui 6. ESTIMATIVA", "int", False),
        ("mens_cfo", "Mensalidade média de direção financeira e painéis", "R$/mês", 5500,
         "Hipótese do dossiê, não verificada: R$ 4 mil a R$ 10 mil. Terço inferior (o dossiê usa R$ 6.000)", "brl", True),
        ("diag_ano", "Diagnósticos da reforma tributária por ano", "diagnósticos", 20, "Dossiê estima 40 por ano; o caso usa a metade", "int", False),
        ("ticket_diag", "Preço médio do diagnóstico", "R$", 9000,
         "Hipótese do dossiê, não verificada: R$ 8 mil a R$ 25 mil por empresa e R$ 3 mil a R$ 8 mil por produtor. Conta: 60% a R$ 12.000 + 40% a R$ 4.500", "brl", False),
        ("preco_ano", "Projetos de precificação por ano", "projetos", 3, "Dossiê: 6 projetos por ano; o caso usa a metade", "int", False),
        ("ticket_preco", "Preço médio do projeto de precificação", "R$", 40000,
         "Hipótese do dossiê, não verificada: R$ 30 mil a R$ 150 mil. Terço inferior (o dossiê usa R$ 50 mil)", "brl", False),
        ("proj_mes", "Projetos avulsos por mês (derivado)", "projetos", "=({diag_ano}+{preco_ano})/12", "Diagnósticos + projetos de precificação", "num2", False),
        ("ticket_proj", "Preço médio do projeto avulso (derivado)", "R$", "=({diag_ano}*{ticket_diag}+{preco_ano}*{ticket_preco})/({diag_ano}+{preco_ano})",
         "Média ponderada", "brl", False),
        ("cli_analista", "Empresas atendidas por analista financeiro", "clientes", 10, "Dossiê (hipótese não verificada). O quadro de pessoal segue esta razão", "int", True),
        ("faz_analista", "Fazendas atendidas por analista fiscal rural", "fazendas", 8, "ESTIMATIVA: a rotina rural tem nota de produtor, livro caixa e custo por lote", "int", False),
        ("analistas_nec", "Analistas financeiros necessários na maturidade (derivado)", "analistas", "={cli_bpo}/{cli_analista}", "O quadro tem 5 no mês 24", "num2", False),
        ("cli_total", "Contratos recorrentes na maturidade (derivado)", "contratos", "={cli_bpo}+{cli_rural}+{cli_cfo}", "", "int", False),
        ("cancel", "Cancelamento de contratos por ano", "%", 0.15, "ESTIMATIVA: sem dado local. As carteiras acima já são líquidas de cancelamento", "pct", False),
        ("reposicao", "Contratos novos por mês só para repor cancelamentos (derivado)", "contratos", "={cli_total}*{cancel}/12",
         "Somados aos 2,8 de crescimento líquido, pedem 3,6 vendas por mês", "num2", False),
        ("custo_entrada", "Custo de implantar um cliente novo", "R$", 1500, "ESTIMATIVA: migração de dados, configuração do sistema e treinamento do cliente", "brl", False),
        ("sw_cliente", "Sistema financeiro em nuvem por cliente", "R$/mês", 250, "Dossiê: R$ 250 por cliente por mês", "brl", False),
    ],
    receitas=[
        ("Terceirização do financeiro de empresas (mensalidade)", "clientes/mês", "={cli_bpo}", "={mens_bpo}"),
        ("Pacote rural: fiscal, livro caixa e custos (mensalidade)", "fazendas/mês", "={cli_rural}", "={mens_rural}", 6),
        ("Direção financeira em tempo parcial e painéis (mensalidade)", "clientes/mês", "={cli_cfo}", "={mens_cfo}"),
        ("Projetos avulsos: diagnóstico da reforma tributária e precificação", "projetos/mês", "={proj_mes}", "={ticket_proj}"),
    ],
    cvar=[
        ("Sistema financeiro em nuvem das empresas", "vol1", "={sw_cliente}", 0, "Dossiê: R$ 250 por cliente por mês"),
        ("Sistema financeiro em nuvem das fazendas", "vol2", "={sw_cliente}", 0, "Mesmo valor por cliente"),
        ("Deslocamento a fazendas", "vol2", 200, 0, "ESTIMATIVA: uma visita por trimestre, 400 km a R$ 1,50 por km"),
        ("Licenças de painéis e bases de dados por cliente de direção financeira", "vol3", 400, 0, "ESTIMATIVA"),
        ("Terceiros e deslocamentos nos projetos avulsos", "rec4", 0.10, 0, "ESTIMATIVA: especialistas pontuais e viagens"),
        ("Comissão de indicação (contadores, cooperativas e sindicatos)", "rec", 0.02, 0, "ESTIMATIVA; dossiê 09 cita 1% a 3%"),
        ("Inadimplência", "rec", 0.02, 0, "ESTIMATIVA"),
        ("Provisão para erro operacional e retrabalho", "rec", 0.005, 0, "ESTIMATIVA: franquia do seguro e correção de falhas"),
    ],
    fixos=[
        ("Aluguel da sala comercial (60 m²)", 1680, 1, "R$ 28 por m²"),
        ("Aluguel da ampliação para 120 m²", 1680, 13, "R$ 28 por m²"),
        ("Aluguel da ampliação para 180 m²", 1680, 37, "R$ 28 por m²"),
        ("Condomínio, energia, água, internet e limpeza", 1800, 1, "ESTIMATIVA"),
        ("Condomínio e despesas da ampliação para 120 m²", 1500, 13, "ESTIMATIVA"),
        ("Condomínio e despesas da ampliação para 180 m²", 1000, 37, "ESTIMATIVA"),
        ("Sistemas internos (gestão de tarefas, cadastro de clientes, assinatura digital, segurança)", 1500, 1, "ESTIMATIVA"),
        ("Contabilidade da própria empresa", 1200, 1, "Dossiê 09: R$ 900 a R$ 1.800 para Simples com 5 a 20 empregados"),
        ("Marketing, eventos e prospecção", 4000, 2, "ESTIMATIVA. Com comissões e sócio comercial soma perto dos R$ 10 mil do dossiê"),
        ("Seguro de responsabilidade civil profissional e de riscos digitais", 1500, 3, "ESTIMATIVA: sem cotação local"),
        ("Treinamento, certificações e anuidades de conselho", 1000, 3, "ESTIMATIVA"),
        ("Implantação de clientes que repõem cancelamentos", "={reposicao}*{custo_entrada}", 12, "Ver premissas de cancelamento"),
    ],
    tributos=dict(regime=1, anexo=6, aliq_excesso=0.17,
                  nota="Simples Nacional. Serviço de escritório cai no Anexo III; consultoria de gestão e precificação cai no Anexo V e volta ao III quando folha e pró-labore "
                       "passam de 28% da receita, o que ocorre aqui (o modelo calcula mês a mês). Com R$ 2,2 a 3,3 milhões por ano a alíquota efetiva fica entre 15% e 17%, "
                       "acima dos 11% que o dossiê usou sem verificar."),
    ncg=dict(pmr=20, pme=0, pmp=0, nota="ESTIMATIVA: mensalidade por boleto com vencimento no dia 10 do mês seguinte; projetos com 40% de entrada. Sem estoque."),
    maturacao=dict(inicio=3, meses=21, nivel_inicial=0.10, crescimento=(1.20, 1.40, 1.50),
                   nota="Meses 1 e 2: abertura, sistemas e pré-venda dos clientes-piloto. Carteira sobe em linha reta até 66 contratos no mês 24 (2,8 por mês, líquidos). "
                        "Anos 3 a 5: 79, 92 e 99 contratos, com analistas contratados nos meses 25, 37 e 49. O dossiê previa 100 clientes em 30 a 36 meses."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.75, preco=0.90, cvar=1.08, fixo=1.06, capex=1.15, atraso=3, dur=1.3),
        O=dict(vol=1.15, preco=1.05, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Demanda provável, mas sem nenhum preço local verificado. O pessimista equivale a 50 contratos no fim da rampa com mensalidade de R$ 1.800, "
                      "início três meses depois e rampa 30% mais longa: é o caso em que o mercado paga como paga aos contadores. O modelo mantém a equipe do caso-base, "
                      "então o pessimista é severo: na prática as contratações seriam adiadas e a perda seria menor. O otimista equivale a 76 contratos no mês 22 "
                      "e preço 5% maior, usando a folga da equipe; ainda fica abaixo do ritmo de 100 clientes em 36 meses do dossiê.",
    ),
    implantacao=dict(
        etapas="Antes de abrir: 10 a 15 cotações de preço e conversas com 30 empresas e 10 produtores. Mês 1: abrir a empresa e a relação formal com a sociedade de advogados, "
               "contratar o seguro, configurar os sistemas. Mês 2: pré-venda dos clientes-piloto e primeiras palestras sobre a reforma tributária. Mês 3: analista e contador "
               "contratados, primeiras mensalidades. Mês 6: pacote rural com 5 fazendas de referência. A cada 10 empresas, um analista novo.",
        prazo="Cerca de 60 a 90 dias entre a decisão e a primeira nota fiscal. Não há licença demorada. O registro no Conselho Regional de Contabilidade e a contratação "
              "do contador responsável precisam estar prontos antes de vender o pacote rural e os diagnósticos.",
        primeiros_clientes="Rede de contatos dos cinco sócios; palestras sobre a reforma tributária em associações comerciais e sindicatos rurais; diagnóstico vendido a preço "
                           "de entrada e convertido em mensalidade (o dossiê supõe que metade converte, sem verificar); acordo de indicação com 5 a 10 escritórios contábeis "
                           "que não querem montar o serviço.",
        parcerias="Escritórios contábeis (indicação com comissão de 2%), fabricantes de sistemas financeiros em nuvem (certificação e diretório de parceiros), cooperativas "
                  "de crédito e bancos, sindicatos rurais, e a sociedade de advogados para os pareceres, sempre com contrato e honorários separados.",
        mvp="Versão reduzida de R$ 180 mil: sócios, um analista e um contador parceiro por 6 a 9 meses. Se nesse prazo não houver 10 clientes pagando R$ 2.000 "
            "e 5 fazendas de referência, parar antes de contratar a equipe e ampliar a sala. Leitura dos números: no caso-base o negócio paga o custo de capital "
            "com folga, mas no pessimista perde dinheiro em todos os anos. O teste de preço vem antes da equipe porque o resultado depende dele. "
            "O capital de R$ 558 mil supera os R$ 300 mil do dossiê porque aqui os sócios recebem pró-labore de mercado desde o mês 1.",
    ),
    riscos=[
        ("O mercado de Porto Velho não paga R$ 2.000 por mês (nenhum preço local foi encontrado; a R$ 1.800 o ganho sobre o custo de capital some)",
         "Fazer 10 a 15 cotações e vender 10 clientes-piloto antes de contratar equipe; ter um pacote de entrada menor e subir o preço com relatórios e precificação"),
        ("Os 281 escritórios contábeis reagem com preço ou passam a oferecer o mesmo serviço",
         "Tratar o contador como parceiro de indicação, não disputar a contabilidade e vender o que ele não entrega: caixa projetado, margem por produto e preço"),
        ("Erro ou fraude em pagamento com acesso a contas de clientes",
         "Analista prepara e o cliente aprova no banco; cofre de senhas e trilha de auditoria; seguro de responsabilidade civil; contrato com limite de responsabilidade"),
        ("Rotatividade de analistas, que leva o conhecimento do cliente embora",
         "Salário de R$ 3.000 contra a média de R$ 2.400, rotinas documentadas por cliente, analista titular e reserva, plano de carreira até coordenador"),
        ("Cancelamentos acima de 15% ao ano",
         "Contrato de 12 meses, reunião mensal de resultados com o dono e indicadores de uso; cada ponto a mais de cancelamento exige mais vendas para manter a carteira"),
        ("Venda e direção financeira dependem do tempo e da reputação dos sócios",
         "Método documentado, coordenadores a partir do mês 13 e limite de clientes de direção financeira por sócio; segundo sócio em tempo integral no mês 19"),
        ("A regra da reforma tributária muda no caminho ou a orientação gratuita do Sebrae e da CNA esvazia o diagnóstico pago",
         "Projetos avulsos são cerca de 14% da receita; o diagnóstico é porta de entrada e o resultado do caso depende das mensalidades"),
        ("Autuação por exercício irregular de advocacia ou de contabilidade",
         "Duas pessoas jurídicas com contratos separados, contador registrado como responsável técnico e nenhum pacote jurídico no material comercial"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=1, tecnologia=3,
                          nota="Pede contador responsável e separação formal da advocacia; sem estoque nem frota; técnica financeira e de dados especializada."),
        risco=dict(mercado=3, preco=4, regulatorio=2, execucao=3, concentracao=2,
                   nota="Demanda provável e oferta pequena, mas nenhum preço local foi verificado e os contadores podem reagir; carteira de dezenas de clientes."),
        escalabilidade=dict(replicabilidade=4, mercado=4, independencia=2,
                            nota="Cresce com um analista a cada 10 clientes e atende o interior à distância; a venda e a direção financeira dependem dos sócios."),
        aderencia=dict(engenharia=1, juridico=4, financas=5, dados_ia=5, gestao=4,
                       nota="É o caso que mais usa finanças, precificação, dados e tecnologia do grupo; o direito entra pela sociedade de advogados."),
    ),
)
