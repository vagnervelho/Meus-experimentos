# -*- coding: utf-8 -*-
"""BC38 — Construção de kitnets para renda de aluguel (caso de referência). Dossiê: pesquisa/06_servicos_empresariais_urbanos.md, seção 8; custo de obra: pesquisa/09_parametros_custos_precos.md."""

CASO = dict(
    cod="BC38", aba="BC38_Kitnets_Renda",
    nome="Construção de kitnets para renda de aluguel (8 unidades de 28 m², caso de referência)",
    segmento="Construção e locação",
    resumo="Compra um lote, constrói 8 kitnets e vive do aluguel administrado por imobiliária. Referência: renda estável e baixa, que não ocupa os sócios.",
    descricao=dict(
        modelo="A empresa compra um lote de cerca de 300 m² em bairro com asfalto e ônibus, constrói 8 kitnets de 28 m² e aluga cada uma por R$ 800 por mês. "
               "Uma imobiliária cuida de anúncio, contrato, cobrança e vistoria por 10% do aluguel. O ganho é o aluguel menos administração, manutenção, "
               "imposto predial e impostos sobre a receita. No fim, o imóvel continua valendo perto do que custou.",
        problema="Não resolve uma dor nova: é uma aplicação de capital em imóvel. Entra na planilha como referência porque é o destino mais comum da poupança "
                 "local e serve de régua para os outros casos. O dossiê classifica como fraco: rende de 8,0% a 9,6% ao ano antes de impostos e contabilidade.",
        publico="Estudantes, trabalhadores do comércio e dos serviços e recém-chegados que procuram moradia de um quarto perto de linha de ônibus. O Censo 2022 "
                "contou 151.905 domicílios em Porto Velho, dos quais 24.589 apartamentos. O caso oferece 8 unidades.",
        produtos="Aluguel mensal de kitnet nova de 28 m² (quarto e cozinha conjugados, banheiro e área de serviço), com medidor individual de energia e água de "
                 "poço. Preço do caso: R$ 800 por mês, dentro da faixa de R$ 600 a R$ 1.000 dos anúncios (mediana perto de R$ 750).",
        diferenciais="Poucos. Os engenheiros projetam e fiscalizam a obra sem pagar administração de construtora, e os advogados cuidam da compra do lote e dos "
                     "contratos. Isso reduz o risco da obra, mas não muda o aluguel de mercado. Finanças e dados quase não têm o que fazer aqui.",
        expansao="Crescer exige capital na mesma proporção: cada novo bloco de 8 unidades pede perto de R$ 800 mil. Com financiamento imobiliário o retorno do "
                 "capital próprio melhora pouco, porque os juros ficam perto do rendimento do aluguel. Não há caminho para virar negócio operacional.",
    ),
    mercado=dict(
        porque_pvh="A cidade tem procura constante por moradia pequena e barata e lotes de 250 a 300 m² anunciados de R$ 60 mil a R$ 130 mil em bairros "
                   "afastados. O custo de construção de referência em Rondônia é de R$ 2.367 por m² (maio de 2026).",
        demanda="Os anúncios mostram kitnets de R$ 600 a R$ 1.000 por mês e apartamentos de R$ 1.500 a R$ 2.500. O estudo não encontrou taxa de vacância local: "
                "o caso assume 8% (cerca de um mês vazio por unidade por ano), o mesmo número do dossiê. Oito unidades são uma fração mínima do mercado: a "
                "dúvida não é alugar, é a que preço e com quanto de inadimplência.",
        clientes="Inquilinos pessoa física, com contrato de 12 a 30 meses, caução ou fiador. Pagam até o dia 5 ou 10 de cada mês. A imobiliária seleciona o "
                 "inquilino, cobra e faz a vistoria de entrada e de saída.",
        concorrentes="Centenas de pequenos proprietários que anunciam direto em sites de classificados. O cadastro de empresas do IBGE registra 172 empresas de "
                     "aluguel de imóveis próprios, 431 construtoras e 95 incorporadoras em Porto Velho. Ninguém dita preço: o caso apenas acompanha o mercado.",
        barreiras="Capital (perto de R$ 900 mil), alvará de construção, habite-se e respeito ao zoneamento do bairro. Onde não há rede de água e esgoto, o "
                  "imóvel precisa de poço e fossa próprios, que o custo de referência da construção não inclui.",
        riscos_comerciais="Vacância e inadimplência acima do previsto em bairro mal escolhido. Obra mais cara que o custo de referência (o número disponível é "
                          "de maio de 2026 e não informa o padrão do projeto). Aluguel abaixo de R$ 800: cada R$ 50 a menos tira perto de 0,5 ponto do rendimento.",
    ),
    fontes=[
        ("Anúncios de aluguel de imóveis de um quarto em Porto Velho: kitnets de R$ 600 a R$ 1.000 por mês, mediana perto de R$ 750",
         "https://www.olx.com.br/imoveis/aluguel/1-quarto/estado-ro/rondonia/porto-velho", "média"),
        ("Anúncios de aluguel de kitnets em Rondônia (mesma faixa de preço)", "https://www.mgfimoveis.com.br/aluguel/kitnet/ro", "média"),
        ("Preço médio do aluguel de apartamentos em Porto Velho: R$ 1.500 a R$ 2.500 por mês",
         "https://seucreditodigital.com.br/preco-medio-do-aluguel-em-porto-velho/", "média"),
        ("Anúncios de lotes de 250 a 300 m² em bairros afastados de Porto Velho: R$ 60 mil a R$ 130 mil",
         "https://www.olx.com.br/imoveis/terrenos/estado-ro/rondonia/porto-velho", "média"),
        ("Custo unitário básico da construção em Rondônia: R$ 2.367,35 por m² em maio de 2026 (série do sindicato da construção reproduzida por agregador)",
         "https://myside.com.br/guia-imoveis/cub-ro", "média"),
        ("IBGE, Censo 2022 e cadastro de empresas 2024: 151.905 domicílios e 24.589 apartamentos em Porto Velho; 172 empresas de aluguel de imóveis próprios",
         "https://sidra.ibge.gov.br", "alta"),
        ("Vacância, inadimplência e despesas de kitnets em Porto Velho: nenhuma evidência local encontrada. O dossiê (arquivo 06, seção 8) usa 8% de vacância e "
         "12% de despesas e chega a 8,0% a 9,6% ao ano antes de impostos", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Um lote de cerca de 300 m² com um bloco de dois pavimentos e 8 kitnets, muro, portão, poço e fossa com filtro. Sem escritório: a "
                  "administração fica com uma imobiliária e os documentos na casa de um sócio.",
        equipamentos="Nenhum equipamento de operação. Medidores individuais de energia, bomba do poço, caixa d'água e iluminação da área comum fazem parte da obra.",
        sistemas="Planilha de aluguéis, vacância e despesas por unidade, e o extrato mensal da imobiliária. Não há ganho relevante com automação nesta escala.",
        fornecedores="Empreiteiro e lojas de material durante a obra. Depois: imobiliária (10% do aluguel), encanador, eletricista e pintor por chamado, "
                     "seguradora e contador.",
        papel_socios="Um sócio engenheiro com duas horas por semana: fiscaliza a obra nos primeiros 10 meses e depois confere o extrato da imobiliária e "
                     "autoriza reparos. Os outros quatro não têm função. É o ponto fraco do caso: não ocupa nem remunera o grupo.",
        especialistas="Durante a obra, mestre de obras e empreiteiro contratados por etapa (dentro do custo de construção). Depois, só a imobiliária e "
                      "prestadores de manutenção por chamado.",
        complexidade="Baixa depois de pronta. A fase difícil é a obra: escolha do lote, aprovação do projeto, compras e prazo. Uma obra com atraso de quatro "
                     "meses custa quatro meses de aluguel de todas as unidades.",
    ),
    pessoal=[],
    socios=[
        ("Gestor do imóvel (fiscaliza a obra, contrata a imobiliária e confere as contas)", 1, 8000, 0.05, 1, "Duas horas por semana"),
    ],
    encargos=0.68, beneficio=500, encargo_prolabore=0.20,
    investimento=[
        ("Instalações e obras", "Lote de cerca de 300 m² em bairro com asfalto e linha de ônibus", 100000, 0, 0, 1.0,
         "Anúncios: R$ 60 mil a R$ 130 mil. Terreno não se deprecia; revenda pelo valor de compra em R$ de hoje"),
        ("Instalações e obras", "Construção de 8 kitnets (28 m² privativos mais 15% de área comum) pelo custo de referência", "={unidades}*{area_constr}*{cub}", 0, 25, 0.95,
         "CUB-RO de maio de 2026. Revenda de 95% do custo no ano 5, em R$ de hoje: prédio pronto e alugado, menos desgaste e corretagem. ESTIMATIVA"),
        ("Instalações e obras", "Poço, fossa com filtro, muro, portão e medidores individuais", 35000, 0, 20, 0.50,
         "ESTIMATIVA: itens fora do custo de referência da construção"),
        ("Licenças e pré-operacional", "Projetos, alvará de construção, habite-se, escritura e registro", "={unidades}*4000+8000", 0, 0, 0.0,
         "Dossiê: R$ 4 mil por unidade em projetos; R$ 8 mil de escritura e registro do lote são ESTIMATIVA"),
    ],
    giro=30000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=120000, texto="Não existe versão pequena de uma obra. O teste barato é comprar e reformar uma kitnet ou casa pequena já pronta, perto de "
                               "R$ 120 mil, e medir por um ano o aluguel, a vacância e o custo de manutenção antes de construir um bloco. Só faz sentido "
                               "como destino de caixa ocioso, não como negócio do grupo."),
    drivers=[
        ("unidades", "Kitnets construídas", "unidades", 8, "Dossiê: 10 unidades por R$ 900 mil; o caso usa 8 para caber no capital com contingência de 10%", "int", True),
        ("area_constr", "Área construída por kitnet (28 m² mais 15% de área comum)", "m²", 32.2, "Dossiê (arquivo 06, seção 8)", "num2"),
        ("cub", "Custo de construção por m²", "R$/m²", 2367.0, "CUB-RO de maio de 2026 (agregador). Não inclui lote, projetos, fundações especiais, poço e fossa", "brl", True),
        ("aluguel", "Aluguel mensal por kitnet", "R$/mês", 800.0, "Anúncios: R$ 600 a R$ 1.000, mediana perto de R$ 750. Unidade nova: pouco acima da mediana", "brl", True),
        ("ocupacao", "Ocupação média depois de alugado o bloco", "%", 0.92, "Dossiê: vacância de 8% (sem evidência local). VALIDAR com imobiliárias", "pct", True),
        ("adm", "Taxa de administração da imobiliária sobre o aluguel", "% da receita", 0.10, "Prática de mercado; ESTIMATIVA", "pct"),
        ("inadimpl", "Perda com inadimplência e reparos de saída não cobertos pela caução", "% da receita", 0.03, "ESTIMATIVA", "pct"),
    ],
    receitas=[
        ("Aluguel das kitnets", "unidades alugadas/mês", "={unidades}*{ocupacao}", "={aluguel}"),
    ],
    cvar=[
        ("Administração da imobiliária", "rec", "={adm}", 0, "10% do aluguel recebido"),
        ("Inadimplência e reparos de saída", "rec", "={inadimpl}", 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Contabilidade e obrigações fiscais da empresa", 500, 1, "ESTIMATIVA: empresa no lucro presumido, sem funcionários"),
        ("Imposto predial, taxa de lixo e seguro do prédio", 300, 1, "ESTIMATIVA"),
        ("Manutenção e reposição (pintura, hidráulica, elétrica, bomba do poço)", 400, 11,
         "ESTIMATIVA: perto de 0,8% do valor da obra por ano"),
        ("Energia da área comum e da bomba, limpeza quinzenal", 300, 11, "ESTIMATIVA"),
    ],
    tributos=dict(regime=2, aliq_receita=0.0365, irpj_csll=0.0768,
                  nota="Aluguel de imóvel próprio não pode entrar no Simples Nacional. No lucro presumido a empresa paga 3,65% de PIS e Cofins e 7,68% de imposto "
                       "de renda e contribuição social (24% sobre 32% da receita): 11,33% do aluguel. Na pessoa física o aluguel entra na tabela do imposto de "
                       "renda, com alíquota de até 27,5%: comparar com o contador."),
    ncg=dict(pmr=0, pme=0, pmp=0,
             nota="O aluguel é pago no começo do mês e a imobiliária repassa em poucos dias. Não há estoque nem compras a prazo."),
    maturacao=dict(inicio=11, meses=4, nivel_inicial=0.5, crescimento=(1.0, 1.0, 1.0),
                   nota="Dez meses de projeto, aprovação e obra sem receita. No mês 11 metade das unidades já está alugada e o bloco enche até o mês 15. "
                        "O modelo lança toda a obra no mês 0, o que é conservador: na prática o desembolso acompanha as etapas. Sem crescimento: 8 unidades."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.88, preco=0.92, cvar=1.10, fixo=1.10, capex=1.15, atraso=4, dur=1.5),
        O=dict(vol=1.05, preco=1.08, cvar=1.0, fixo=1.0, capex=1.0, atraso=0, dur=0.8),
        justificativa="O pessimista usa ocupação de 81% (dois meses vazios por unidade por ano), aluguel de R$ 736 (perto da mediana dos anúncios), obra 15% "
                      "mais cara e quatro meses de atraso, o que é comum em obra pequena. O otimista usa ocupação de 97% e aluguel de R$ 864, ainda dentro da "
                      "faixa anunciada. A faixa é estreita porque aluguel residencial varia pouco.",
    ),
    implantacao=dict(
        etapas="Mês 0: escolher o bairro com dados de anúncios e conversa com três imobiliárias, comprar o lote com certidões conferidas pelos advogados e "
               "aprovar o projeto. Meses 1 a 10: obra por etapas, com medição do engenheiro do grupo. Mês 10: habite-se e contrato com a imobiliária. "
               "Meses 11 a 15: locação das unidades. O caso é FRACO e fica como referência: rende menos que o título público.",
        prazo="Sessenta a noventa dias para lote, projeto e alvará. Oito a dez meses de obra. O primeiro aluguel chega perto do mês 11.",
        primeiros_clientes="A imobiliária anuncia e seleciona os inquilinos. Entregar as unidades em dois lotes (térreo antes do andar de cima) antecipa "
                           "parte da receita. Preço de entrada na mediana do bairro para encher rápido e reajustar na renovação.",
        parcerias="Imobiliária com carteira de locação no bairro, empreiteiro com obra parecida já entregue e um corretor para a compra do lote.",
        mvp="Comprar uma kitnet ou casa pequena pronta por cerca de R$ 120 mil e alugar por um ano. Se o rendimento líquido ficar abaixo de 6% ao ano "
            "depois de impostos, construir o bloco não compensa frente ao título público.",
    ),
    riscos=[
        ("Obra mais cara ou mais demorada que o previsto (o custo de referência é de maio de 2026)", "Orçamento fechado por etapa com empreiteiro, contingência de 10% e fiscalização do engenheiro do grupo"),
        ("Vacância e inadimplência acima de 8% em bairro mal escolhido", "Escolher o lote pelos dados de anúncios e pela opinião de três imobiliárias; exigir caução ou seguro-fiança"),
        ("Aluguel abaixo de R$ 800 por excesso de oferta de kitnets no bairro", "Entregar unidade nova com medidor individual e segurança; aceitar a mediana do bairro em vez de deixar vazio"),
        ("Lote com problema de documento, zoneamento ou alagamento", "Certidões, consulta de zoneamento e visita no período de chuva antes da compra"),
        ("Imposto sobre o aluguel maior que o previsto conforme a forma jurídica", "Simular pessoa física e empresa com o contador antes de comprar o lote"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=2, logistica=1, tecnologia=1, nota="Alvará e habite-se na obra; depois de pronta, a operação é da imobiliária."),
        risco=dict(mercado=2, preco=2, regulatorio=2, execucao=2, concentracao=2,
                   nota="Demanda estável e aluguel pouco volátil; o risco está na obra e na escolha do bairro. O imóvel preserva o capital."),
        escalabilidade=dict(replicabilidade=2, mercado=3, independencia=5,
                            nota="Roda sem os sócios, mas crescer pede capital na mesma proporção, sem ganho de escala."),
        aderencia=dict(engenharia=4, juridico=3, financas=2, dados_ia=1, gestao=2,
                       nota="Engenharia e advocacia reduzem o risco da obra e da compra; as demais competências ficam sem uso."),
    ),
)
