# -*- coding: utf-8 -*-
"""BC16 - Entreposto e aplicação de calcário para o norte de Rondônia. Dossiê: pesquisa/02_servicos_ao_produtor.md, seção 8b."""

CASO = dict(
    cod="BC16", aba="BC16_Calcario",
    nome="Entreposto e aplicação de calcário para o norte de Rondônia (20 mil t por ano e 2 conjuntos de aplicação)",
    segmento="Comercialização e logística",
    resumo="Compra calcário nas usinas do sul de Rondônia, vende no norte e aplica na fazenda; com a margem do dossiê (R$ 20 por tonelada) só empata e não paga o capital.",
    descricao=dict(
        modelo="A empresa compra calcário agrícola em três usinas de Pimenta Bueno e Parecis, a cerca de 520 km, e vende ao produtor do norte de Rondônia por R$ 275 a "
               "tonelada. Cargas fechadas vão direto da usina à fazenda; lotes pequenos e pedidos urgentes saem de um pátio alugado em Candeias do Jamari. A margem da "
               "revenda é de R$ 20 por tonelada, a mesma da conta do dossiê. A segunda receita é aplicar o calcário na fazenda com trator e distribuidor próprios, a "
               "R$ 80 por hectare. Na maturidade são 20 mil toneladas vendidas e 7.200 hectares aplicados por ano.",
        problema="O produtor do norte do estado precisa corrigir o solo na seca, entre junho e setembro, e depende de usinas a 520 km. Quem compra pouco não consegue "
                 "frete bom nem carga fechada, e o caminhão some quando a soja está sendo escoada. Muitos não têm distribuidor e aplicam tarde ou com dose errada.",
        publico="Produtores de soja e milho e pecuaristas que reformam pasto nos sete municípios do norte do estado (recorte do dossiê): 226.782 ha de soja em 2025, dos "
                "quais 55.368 ha em Porto Velho. O alvo são áreas médias, de 100 a 1.000 ha. Em 2017 Porto Velho tinha 764 estabelecimentos de 100 a 200 ha, 358 de 200 a "
                "500 ha e 202 acima de 500 ha (Censo Agropecuário). Os grandes tendem a comprar direto da usina.",
        produtos="Calcário posto no pátio ou entregue em carga fechada na fazenda: R$ 275 por tonelada. Aplicação com distribuidor de 10 toneladas, guia por GPS e "
                 "controle de dose: R$ 80 por hectare. Pacote de calcário mais aplicação com data marcada. Segunda fase: aplicação em taxa variável a partir de mapa de "
                 "fertilidade e venda de gesso agrícola.",
        diferenciais="Compra e frete negociados em volume, fora do pico da soja, com custo calculado por rota. Finanças e precificação cuidam do que decide este negócio: "
                     "margem por tonelada, prazo ao cliente e estoque. Os advogados do grupo redigem os contratos de fornecimento e de frete. O rastreio por GPS dá ao "
                     "produtor a prova do serviço feito. Nenhuma dessas vantagens é exclusiva: a usina ou uma revenda podem copiar.",
        expansao="Terceiro conjunto de aplicação e segundo pátio no eixo de Ariquemes. Aplicação em taxa variável ligada ao serviço de análise de solo estudado em outro "
                 "caso. Gesso agrícola no mesmo frete. Só faz sentido expandir se a margem real passar de R$ 50 por tonelada.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho é o segundo município de soja de Rondônia (55.368 ha em 2025) e o norte do estado planta um terço da soja estadual. Todo o calcário sai de "
                   "três usinas no sul, a cerca de 520 km pela BR-364, e o frete pesa mais que o produto. A pesquisa não achou entreposto de calcário em Porto Velho. O "
                   "crédito rural financiou R$ 13,5 milhões de correção de solo no município em 2025.",
        demanda="ESTIMATIVA do dossiê para os sete municípios do norte: manutenção de 226.782 ha × 0,7 t por hectare = 159 mil t, mais abertura de 17.063 ha × 4 t = 68 mil "
                "t. São cerca de 230 mil t por ano, sem contar pastagem. Conferência pelo crédito: R$ 34,6 milhões financiados nos 14 municípios do norte ÷ R$ 300 por "
                "tonelada = 115 mil t. O caso assume 20 mil t na maturidade, 9% da primeira conta e 17% da segunda. Os 7.200 ha aplicados são cerca de 8% da área que "
                "recebe calcário por ano (ESTIMATIVA: 230 mil t ÷ 2,5 t por hectare = 92 mil ha).",
        clientes="Produtores médios de grãos e pecuaristas. Decidem pela conta do preço posto na fazenda e pela certeza de ter o produto na seca. Parte paga à vista, como "
                 "já faz na usina, e parte com o crédito de investimento do banco. A venda é concentrada: dois terços do volume saem de junho a setembro.",
        concorrentes="As próprias usinas, que vendem direto: a Companhia de Mineração de Rondônia (estatal, usina Félix Fleury, em Pimenta Bueno) e a César Cassol (duas "
                     "usinas, uma em Parecis). Transportadores autônomos e as 10 atacadistas de defensivos, adubos e corretivos de Porto Velho (IBGE, 2024). O programa "
                     "estadual Mais Produção/Calcário atende o pequeno produtor e pode incluir o transporte. Entreposto de calcário em Porto Velho: nenhum concorrente "
                     "identificado na pesquisa (confirmar em campo). Competir com produto disponível na seca, lote pequeno e aplicação incluída.",
        barreiras="Comércio, transporte e aplicação são livres, segundo o dossiê (não verificado). O pátio precisa de licença ambiental municipal. A barreira real é capital "
                  "de giro e relacionamento: contrato de volume com as usinas, caminhão na hora certa e carteira de produtores. Em 2017 havia 47 distribuidoras de calcário "
                  "nas fazendas de Porto Velho: parte dos produtores aplica com máquina própria.",
        riscos_comerciais="Preço posto em Porto Velho e frete não foram confirmados: toda a conta usa faixas de memória do dossiê. A margem de R$ 20 por tonelada é 7% do "
                          "preço, e um erro de R$ 10 no frete corta essa margem pela metade. A usina pode vender direto com frete e tirar o intermediário. Se o produtor "
                          "exigir prazo de safra, o capital de giro dobra.",
    ),
    fontes=[
        ("Portaria Conjunta Emater/Seagri 29/2025 (programa Mais Produção/Calcário): o calcário de Rondônia sai de três usinas, a Félix Fleury (estatal, Pimenta Bueno) "
         "e duas da César Cassol; o programa pode incluir o transporte",
         "https://www.normasbrasil.com.br/norma/portaria-conjunta-29-2025-ro_478359.html", "alta"),
        ("Banco Central, crédito rural 2025: correção intensiva do solo financiou R$ 69,0 milhões em Rondônia, R$ 34,6 milhões nos 14 municípios do norte e "
         "R$ 13,5 milhões em Porto Velho",
         "https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272025%27",
         "alta"),
        ("IBGE, Produção Agrícola Municipal 2025: soja em 226.782 ha nos sete municípios do norte e em 55.368 ha em Porto Velho, segundo município do estado",
         "https://apisidra.ibge.gov.br/values/t/5457/n6/in%20n3%2011/v/8331,214,215/p/2015,2020,2023,2024,2025/c782/40124?formato=json", "alta"),
        ("IBGE, Censo Agropecuário 2017: 47 distribuidoras de calcário nos estabelecimentos de Porto Velho; 764 estabelecimentos de 100 a 200 ha, 358 de 200 a 500 ha e "
         "202 com 500 ha ou mais (dado com nove anos)",
         "https://apisidra.ibge.gov.br/values/t/6872/n6/1100205,1100023/n3/11/v/183,9572/p/2017/c829/46302/c796/all/c12564/41145/c12771/45951?formato=json", "média"),
        ("IBGE, cadastro de empresas 2024: 10 atacadistas de defensivos, adubos e corretivos em Porto Velho, com 38 pessoas",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Serviço Geológico do Brasil, informe de recursos minerais de Rondônia: registro antigo de uma única unidade de calcário, em Pimenta Bueno",
         "https://rigeo.sgb.gov.br/bitstream/doc/15383/1/IRM_RC_Rondonia.pdf", "média"),
        ("Embrapa Rondônia, roteiro de escoamento do calcário rondoniense (2002): referência antiga sobre a logística a partir do sul do estado",
         "https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/705147/1/cpafro-8076-doc66.pdf", "baixa"),
        ("Argus: o escoamento da soja causa fila de caminhões em Rondônia, sinal de frete disputado na safra",
         "https://www.argusmedia.com/pt/news-and-insights/latest-market-news/2669925-escoamento-de-soja-causa-fila-de-caminhoes-em-rondonia", "média"),
        ("Dossiê de pesquisa do estudo (02, seção 8b): faixas de memória, não confirmadas (calcário R$ 80 a 130 na usina, frete R$ 130 a 200, R$ 220 a 330 posto, "
         "aplicação R$ 60 a 100 por hectare) e conta de referência com margem de R$ 20 por tonelada", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Terreno alugado de 2.000 m² em Candeias do Jamari ou na saída sul de Porto Velho, à beira da BR-364, por R$ 5.000 por mês (R$ 2,5 por m²). Piso de "
                  "cascalho, cerca, drenagem, lonas para cobrir as pilhas, balança rodoviária usada e um contêiner como escritório. O pátio comporta cerca de 4.000 t "
                  "(ESTIMATIVA); o estoque médio fica perto de 1.000 t.",
        equipamentos="Pá carregadeira usada no pátio (R$ 250 mil). Dois conjuntos de aplicação, cada um com trator usado de 110 a 140 cv (R$ 250 mil) e distribuidor de "
                     "10 t (R$ 80 mil); o segundo conjunto entra no mês 14. Um trator de 75 cv com concha frontal carrega o distribuidor na fazenda. Picape seminova com "
                     "tanque para abastecer as máquinas no campo. O frete da usina é todo terceirizado: a empresa não tem caminhão.",
        sistemas="Sistema de gestão com emissão de notas, estoque controlado por pesagem e contas a receber. Planilha de custo por rota e por época, para decidir quando "
                 "contratar frete. Guia por GPS e controlador de dose no distribuidor, com mapa do que foi aplicado entregue ao cliente. Painel de margem por tonelada e "
                 "por cliente, que é o indicador que decide o negócio.",
        fornecedores="Três usinas: Félix Fleury, da Companhia de Mineração de Rondônia, em Pimenta Bueno, e duas da César Cassol, uma delas em Parecis. Transportadoras e "
                     "caminhoneiros autônomos com carretas graneleiras ou basculantes. Laboratório para o laudo do poder de neutralização de cada lote. Revendas de "
                     "máquinas e peças de Porto Velho para a manutenção.",
        papel_socios="Um sócio como gestor geral e comercial: tempo integral de abril a outubro e um a dois dias por semana na chuva (60% do tempo na média). Um sócio um "
                     "dia por semana em compras, frete, crédito a clientes e caixa. Os advogados redigem os contratos com usinas, transportadores e clientes. Engenharia "
                     "e dados entram na roteirização do frete e no controle de dose, sem dedicação fixa.",
        especialistas="Operador de trator experiente, que lidera a aplicação e cuida da manutenção. Operador de pá carregadeira que também pesa os caminhões. Agrônomo "
                      "parceiro, pago por mês, para recomendar a dose e conferir a qualidade do calcário. Operador e ajudantes contratados só na seca, por contrato de safra.",
        complexidade="Média para alta. A técnica é simples, mas a operação é de logística e de caixa: cerca de 540 carretas por ano vindas de 520 km, dois terços delas em "
                     "quatro meses, com frete que muda de preço toda semana. A aplicação depende de tempo seco e de máquinas que quebram longe da oficina.",
    ),
    pessoal=[
        ("Operador de pá carregadeira e balanceiro (pátio)", 1, 3200, 2, "Parâmetros do estudo: operador de máquinas pesadas R$ 2.800 a 4.000 (confiança baixa)"),
        ("Operador de trator líder (aplicação e manutenção)", 1, 3600, 3, "Acima do meio da faixa para reter; fora da seca faz manutenção e cobre o pátio"),
        ("Auxiliar administrativo (pedidos, notas e agenda de fretes)", 1, 2200, 13, "ESTIMATIVA; no primeiro ano os sócios fazem esse trabalho"),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 0.6, 1, "Tempo integral de abril a outubro; um a dois dias por semana na chuva"),
        ("Financeiro, compras e frete", 1, 6500, 0.2, 1, "Um dia por semana: compra na usina, frete, crédito a clientes e caixa"),
    ],
    encargos=0.68, beneficio=500, encargo_prolabore=0.20,
    investimento=[
        ("Equipamentos e máquinas", "Pá carregadeira usada para o pátio", 250000, 0, 8, 0.30, "Dossiê: R$ 250 mil; inclui o frete até Porto Velho"),
        ("Equipamentos e máquinas", "Trator usado de 110 a 140 cv (conjunto 1)", "={trator}", 0, 8, 0.35, "Dossiê: R$ 250 mil (novo de 110 cv custa R$ 380 a 480 mil)"),
        ("Equipamentos e máquinas", "Distribuidor de calcário de 10 t (conjunto 1)", "={distribuidor}", 0, 6, 0.20, "Dossiê: dois distribuidores por R$ 160 mil"),
        ("Equipamentos e máquinas", "Trator usado de 75 cv com concha frontal (carrega o distribuidor na fazenda)", 130000, 0, 8, 0.30,
         "ESTIMATIVA: novo custa R$ 220 a 300 mil; o dossiê não lista este item"),
        ("Equipamentos e máquinas", "Balança rodoviária usada, instalada", 60000, 0, 10, 0.20, "Dossiê: balança e pátio R$ 100 mil"),
        ("Instalações e obras", "Preparo do pátio: cascalho, cerca, drenagem, lonas e contêiner-escritório", 40000, 0, 10, 0.0, "Dossiê: balança e pátio R$ 100 mil"),
        ("Veículos", "Picape seminova com tanque de abastecimento", 100000, 0, 5, 0.40, "ESTIMATIVA: R$ 95 mil mais o tanque (zero km custa R$ 115 a 152 mil)"),
        ("Tecnologia e sistemas", "Guia por GPS e controlador de dose do distribuidor; sistema de gestão", 30000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Estoque inicial", "Estoque de segurança de 400 t no pátio", 100000, 0, 0, 0.9, "400 t × R$ 250 (usina mais frete)"),
        ("Licenças e pré-operacional", "Licença ambiental municipal do pátio, abertura da empresa, alvará e projeto", 20000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Dia de campo, material e visitas antes da primeira seca", 15000, 0, 0, 0.0, ""),
        ("Equipamentos e máquinas", "Trator usado (conjunto 2)", "={trator}", 14, 8, 0.45, "Expansão antes da segunda seca, só se a primeira confirmar a margem"),
        ("Equipamentos e máquinas", "Distribuidor de calcário com guia por GPS (conjunto 2)", "={distribuidor}+15000", 14, 6, 0.30, ""),
    ],
    giro=1255000, contingencia_pct=0.10, fin_pct=0.6,
    mvp=dict(valor=350000, texto="Uma seca sem pátio e sem trator próprio: vender 3.000 t em cargas fechadas direto da usina para a fazenda e aplicar com um distribuidor "
                               "próprio puxado por trator alugado. Quase todo o valor é capital de giro recuperável. Testa o que o dossiê não confirmou: preço na usina, "
                               "frete, margem real por tonelada e preço da aplicação."),
    drivers=[
        ("t_ano", "Calcário vendido por ano na maturidade", "t/ano", 20000, "Dossiê: 20.000 t, 9% da demanda estimada dos sete municípios do norte (230 mil t por ano)", "int"),
        ("preco_calc", "Preço de venda do calcário posto no norte de Rondônia", "R$/t", 275.0,
         "Meio da faixa do dossiê (R$ 220 a 330). NÃO confirmado: validar com 3 cotações", "brl2", True),
        ("preco_usina", "Preço do calcário na usina (Pimenta Bueno ou Parecis)", "R$/t", 100.0,
         "Dossiê: R$ 80 a 130, não confirmado. ESTIMATIVA: R$ 100 com contrato de volume", "brl2"),
        ("frete_longo", "Frete da usina ao norte do estado (cerca de 520 km)", "R$/t", 150.0,
         "Dossiê: R$ 130 a 200, não confirmado. ESTIMATIVA: R$ 150 contratando fora do pico da soja", "brl2", True),
        ("perda", "Perda no transporte e no pátio", "%", 0.02, "ESTIMATIVA: umidade, vento e sobra de piso", "pct"),
        ("margem_t", "Margem bruta do calcário por tonelada (derivado)", "R$/t", "={preco_calc}-({preco_usina}+{frete_longo})*(1+{perda})",
         "Igual aos R$ 20 por tonelada da conta do dossiê", "brl2", True),
        ("conjuntos", "Conjuntos de aplicação na maturidade (trator + distribuidor)", "conjuntos", 2, "Dossiê: dois distribuidores; o segundo entra no mês 14", "idx"),
        ("ha_dia", "Hectares aplicados por conjunto por dia", "ha/dia", 40, "ESTIMATIVA: distribuidor de 10 t, dose de 2,5 t por hectare, 10 cargas por dia", "int"),
        ("dias_ano", "Dias de aplicação por conjunto por ano", "dias", 90, "ESTIMATIVA: seca de maio a outubro, com folga para chuva, quebra e mudança de fazenda", "int"),
        ("ha_ano", "Hectares aplicados por ano na maturidade (derivado)", "ha/ano", "={conjuntos}*{ha_dia}*{dias_ano}", "O dossiê usa 8.000 ha; aqui 7.200", "int"),
        ("preco_aplic", "Preço da aplicação por hectare", "R$/ha", 80.0, "Meio da faixa do dossiê (R$ 60 a 100; a conta do dossiê usa 90). Não confirmado", "brl2", True),
        ("diesel", "Diesel S10 em Porto Velho", "R$/L", 7.5, "Parâmetros do estudo (ANP, 2026; confiança baixa no valor local)", "brl2"),
        ("litros_ha", "Diesel por hectare aplicado (trator e carga)", "L/ha", 3.0, "ESTIMATIVA: 120 litros por dia por conjunto ÷ 40 ha", "num2"),
        ("trator", "Preço de um trator usado de 110 a 140 cv", "R$", 250000, "Dossiê", "brl"),
        ("distribuidor", "Preço de um distribuidor de calcário de 10 t", "R$", 80000, "Dossiê", "brl"),
    ],
    receitas=[
        ("Venda de calcário (no pátio ou em carga fechada na fazenda)", "t/mês", "={t_ano}/12", "={preco_calc}"),
        ("Aplicação de calcário com distribuidor próprio", "ha/mês", "={ha_ano}/12", "={preco_aplic}"),
    ],
    cvar=[
        ("Calcário comprado na usina", "vol1", "={preco_usina}*(1+{perda})", 1, "Preço na usina mais 2% de perda"),
        ("Frete da usina até o pátio ou a fazenda", "vol1", "={frete_longo}*(1+{perda})", 1, "Frete terceirizado; entra no custo do estoque"),
        ("Diesel e manutenção da pá carregadeira no pátio", "vol1", 2.0, 0, "ESTIMATIVA: R$ 5,70 por tonelada movimentada × 35% do volume, que passa pelo pátio"),
        ("Diesel da aplicação", "vol2", "={litros_ha}*{diesel}", 0, "3 litros por hectare × R$ 7,50"),
        ("Manutenção, pneus e peças de desgaste dos conjuntos", "vol2", 5.0, 0, "ESTIMATIVA: calcário é abrasivo e corrói o distribuidor"),
        ("Transporte das máquinas entre fazendas (prancha terceirizada)", "vol2", 3.0, 0, "ESTIMATIVA"),
        ("Operador e ajudantes safristas (contrato de safra, 6 meses)", "vol2", 12.0, 0,
         "ESTIMATIVA: 1 operador (R$ 3.200) e 2 ajudantes (R$ 2.200) com encargos por 6 meses = R$ 86 mil ÷ 7.200 ha"),
        ("Inadimplência", "rec", 0.005, 0, "ESTIMATIVA: venda à vista ou com cadastro e limite"),
    ],
    fixos=[
        ("Aluguel do terreno do pátio (2.000 m²)", 5000, 1, "Dossiê: R$ 2,5 por m² por mês"),
        ("Contabilidade (Lucro Real), sistema de gestão e telefonia", 3500, 1, "Parâmetros do estudo: contabilidade fora do Simples R$ 1.500 a 3.500"),
        ("Seguro das máquinas e da picape e responsabilidade civil", 2300, 2, "ESTIMATIVA: 3% ao ano sobre cerca de R$ 900 mil em bens"),
        ("Picape: combustível e manutenção (visitas e apoio de campo)", 2800, 2, "ESTIMATIVA: 3.000 km por mês"),
        ("Energia, água, internet e vigilância eletrônica do pátio", 1200, 1, "ESTIMATIVA"),
        ("Agrônomo parceiro e laudos de qualidade do calcário", 1800, 3, "ESTIMATIVA: recomendação de dose e laudo do poder de neutralização por lote"),
        ("Marketing, dias de campo e visitas", 1200, 2, "ESTIMATIVA"),
        ("Manutenção fixa da pá carregadeira e aferição da balança", 1200, 3, "ESTIMATIVA"),
        ("Licença ambiental, alvará e taxas (rateio mensal)", 400, 1, "ESTIMATIVA"),
    ],
    tributos=dict(regime=2, aliq_receita=0.0085, irpj_csll=0.002,
                  nota="Receita acima de R$ 4,8 milhões por ano: fora do Simples. O caso usa Lucro Real, porque a margem é fina. ESTIMATIVA a confirmar com contador: "
                       "calcário agrícola tem PIS e Cofins (contribuições federais) com alíquota zero e isenção de ICMS (imposto estadual) na venda dentro do estado. "
                       "Sobre a aplicação, 9% da receita, incidem ISS (imposto municipal) de 5% e PIS e Cofins: 0,85% da receita total. Imposto de renda e contribuição "
                       "social são 24% do lucro; como o caso-base não dá lucro tributável nos cinco anos, o modelo usa só 0,2% da receita, por prudência. No cenário "
                       "otimista o imposto real seria perto de 0,8% da receita. No Lucro Presumido seriam 2,8% da receita, cerca de R$ 170 mil por ano."),
    ncg=dict(pmr=15, pme=12, pmp=5,
             nota="ESTIMATIVA. Recebimento: 60% do calcário à vista ou antecipado, como nas usinas, e o resto em 30 dias (média de 15 dias). Estoque: um terço do volume "
                  "passa pelo pátio e fica cerca de 30 dias; o resto vai direto da usina à fazenda (média de 12 dias), além das 400 t de segurança. Pagamento: usina quase "
                  "à vista e frete na descarga (5 dias). No pico de julho e agosto o giro passa de R$ 750 mil."),
    maturacao=dict(inicio=3, meses=20, nivel_inicial=0.15, crescimento=(1.0, 1.05, 1.10),
                   nota="Meses 1 e 2 (março e abril de 2027): licença do pátio, máquinas e estoque. Vendas a partir de maio, no começo da seca. Com 20 meses de maturação, "
                        "a primeira seca vende cerca de 25% do volume maduro, a segunda 75% e a terceira 100%. O crescimento de 5% e 10% nos anos 4 e 5 cabe nos dois "
                        "conjuntos (até 100 dias de trabalho cada)."),
    sazonalidade=[0.2, 0.2, 0.3, 0.6, 1.3, 2.0, 2.2, 2.2, 1.7, 0.8, 0.3, 0.2],
    cenarios=dict(
        P=dict(vol=0.70, preco=0.96, cvar=1.03, fixo=1.06, capex=1.10, atraso=3, dur=1.3),
        O=dict(vol=1.15, preco=1.05, cvar=1.0, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Leitura: com a margem do dossiê o caso não paga o custo de capital em nenhum cenário; só se paga com margem perto de R$ 50 por tonelada. Em "
                      "revenda de produto barato o que oscila é a margem, não o preço cheio: por isso o pessimista usa preço 4% menor e custo 3% maior, o que zera a "
                      "margem do calcário, como aconteceria se o frete subisse uns R$ 20 ou a usina vendesse direto. A queda de 10% no preço usada nos outros casos "
                      "daria margem negativa de R$ 28 por tonelada, que ninguém sustenta. Volume de 70% e atraso de 3 meses equivalem a perder a primeira seca. O "
                      "otimista (preço 5% maior e volume 15% maior) leva a margem a R$ 34 por tonelada e ainda fica abaixo da taxa mínima de retorno.",
    ),
    implantacao=dict(
        etapas="Antes de qualquer gasto: três cotações de calcário e de frete e dez conversas com produtores (uma semana). Mês 0: abrir a empresa, alugar o terreno, pedir "
               "a licença ambiental do pátio e comprar as máquinas usadas. Meses 1 e 2 (março e abril de 2027): preparar o pátio, instalar a balança, fechar contrato com "
               "as usinas e formar o estoque de 400 t. Mês 3 (maio): primeiras vendas e aplicações. Mês 13: auxiliar administrativo. Mês 14: segundo conjunto, só se a "
               "primeira seca confirmar a margem.",
        prazo="Cerca de 90 dias entre a decisão e a primeira venda. O ponto crítico é a licença ambiental municipal do pátio (prazo não confirmado na pesquisa) e o "
              "calendário: quem não estiver pronto em maio perde a seca e espera um ano. O plano completo pede R$ 2,4 milhões, sendo R$ 1,9 milhão de capital próprio "
              "mesmo com 60% das máquinas financiadas pelo Fundo Constitucional de Financiamento do Norte (FNO). Falta cerca de R$ 0,9 milhão além do R$ 1 milhão do "
              "grupo. Teria de vir de crédito bancário de giro para a seca, e a operação não gera caixa para pagar essa dívida.",
        primeiros_clientes="Lista de produtores médios de soja de Porto Velho, Candeias do Jamari e Itapuã do Oeste, montada com agrônomos, revendas e projetistas de "
                           "crédito rural. Visita com a conta do preço posto na fazenda comparada à compra direta na usina. Oferta de lançamento: calcário mais aplicação "
                           "com data marcada. Dia de campo em uma fazenda conhecida para mostrar a aplicação com controle de dose.",
        parcerias="Usinas (contrato de volume com preço fixo por safra), duas transportadoras de grãos para contratar frete fora do pico da soja, agrônomos e escritórios "
                  "de projeto de crédito, que indicam a correção de solo, e o laboratório de solos da Embrapa Rondônia.",
        mvp="Uma seca sem pátio e sem trator: vender 3.000 t em cargas fechadas direto da usina e aplicar com um distribuidor próprio puxado por trator alugado. Custa "
            "cerca de R$ 350 mil, quase tudo capital de giro recuperável. Se a margem real ficar abaixo de R$ 50 por tonelada depois do frete, não montar o entreposto: "
            "com os R$ 20 do dossiê o caso completo não paga o capital.",
    ),
    riscos=[
        ("Margem real abaixo de R$ 20 por tonelada, porque preço e frete não foram confirmados",
         "Três cotações de usina e de frete antes de investir; contrato de volume com preço fixo por safra; não abrir o entreposto se a margem cotada ficar abaixo de "
         "R$ 50 por tonelada"),
        ("Frete dispara quando a soja está sendo escoada e falta caminhão",
         "Trazer o calcário fora do pico; contrato com duas transportadoras; estoque de segurança no pátio"),
        ("Usina passa a vender direto com frete incluído",
         "Atender o lote pequeno e o pedido urgente, que a usina não atende; vender o pacote com aplicação"),
        ("Venda concentrada em quatro meses exige capital de giro alto e deixa a estrutura parada na chuva",
         "Venda à vista ou com crédito do banco; equipe de campo por contrato de safra; limite bancário para o pico de julho e agosto"),
        ("Inadimplência ou pedido de prazo de safra", "Cadastro e limite por cliente; prazo só com garantia ou com liberação do banco"),
        ("Reclamação de qualidade (poder de neutralização abaixo do prometido)", "Laudo por lote, amostra guardada e contrato com a usina prevendo devolução"),
        ("Chuva fora de época ou quebra de máquina no meio da seca", "Agenda com folga de 40% dos dias; peças de desgaste em estoque; segundo conjunto como reserva"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=2, logistica=4, tecnologia=2,
                          nota="Só licença ambiental do pátio; o difícil é frete de 520 km, estoque a granel e venda concentrada na seca."),
        risco=dict(mercado=3, preco=5, regulatorio=2, execucao=3, concentracao=3,
                   nota="Produto sem diferenciação, margem de 7% e preços não confirmados; três usinas fornecedoras que também vendem direto."),
        escalabilidade=dict(replicabilidade=3, mercado=3, independencia=3,
                            nota="Cada novo conjunto custa R$ 345 mil e cada tonelada a mais pede giro; o mercado vai até Ariquemes e Humaitá."),
        aderencia=dict(engenharia=2, juridico=2, financas=4, dados_ia=3, gestao=4,
                       nota="Negócio de compra, frete e caixa: finanças, precificação e gestão pesam; engenharia e direito ajudam pouco."),
    ),
)
