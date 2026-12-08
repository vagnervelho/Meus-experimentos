# -*- coding: utf-8 -*-
"""BC26 — Locação de equipamentos leves para construção e eventos. Dossiê: pesquisa/06_saneamento_construcao_locacao.md, seção 4."""

CASO = dict(
    cod="BC26", aba="BC26_Locacao_Equipamentos",
    nome="Locação de equipamentos leves para construção e eventos (loja com frota de R$ 480 mil)",
    segmento="Construção e locação",
    resumo="Loja que aluga andaimes, betoneiras, compactadores e ferramentas, com entrega e montagem de andaime com projeto de engenharia.",
    descricao=dict(
        modelo="A empresa compra andaimes, betoneiras, compactadores e ferramentas e aluga por dia, semana ou mês a pedreiros, pequenas construtoras, empresas de "
               "manutenção e organizadores de eventos. Ganha no giro da frota: no caso-base, cada R$ 100 de equipamento rende perto de R$ 6 por mês em aluguel. "
               "Dois serviços são cobrados à parte: entrega e retirada, e montagem de andaime com projeto e anotação de responsabilidade técnica (ART) do engenheiro do grupo.",
        problema="Quem faz reforma, pintura de fachada ou conserto de telhado usa o equipamento por poucos dias e não quer comprar. O andaime é o item de maior risco: "
                 "as normas de segurança em obras (NR-18) e de trabalho em altura (NR-35) pedem projeto e responsável técnico, e a locadora comum entrega as peças "
                 "e deixa a montagem por conta do cliente.",
        publico="1.011 empresas de construção com 4.518 pessoas ocupadas em Porto Velho (IBGE, 2024), além de pedreiros autônomos, pintores, empresas de manutenção "
                "predial, síndicos e 101 organizadoras de eventos. A construção formal é pequena: só 2,2% dos ocupados do município.",
        produtos="Andaime tubular (R$ 12 por painel por mês); betoneira de 400 litros (cerca de R$ 400 por mês); compactador de solo (cerca de R$ 1.500 por mês); "
                 "vibradores, marteletes, cortadoras e escoras; entrega e retirada (R$ 70); montagem e desmontagem de andaime com projeto e ART (R$ 1.300 por serviço, "
                 "em média). Nenhum desses preços foi confirmado em Porto Velho: são hipóteses do dossiê ou estimativas.",
        diferenciais="Poucos. O grupo abriria a 46ª locadora formal da cidade. A vantagem possível está no andaime com engenharia: projeto, montagem e ART no mesmo "
                     "contrato, para clientes fiscalizados (indústria, órgãos públicos, condomínios e construtoras). Controle da frota por QR code e preço definido "
                     "por dados de ocupação ajudam, mas não mudam o jogo.",
        expansao="Se a ocupação passar de 65% por seis meses, comprar mais andaimes e entrar em plataformas elevatórias e geradores, que custam de R$ 110 mil a "
                 "R$ 120 mil por unidade e levam de 36 a 40 meses para se pagar. Outra saída é virar frota de apoio de outros negócios do grupo, como manutenção "
                 "predial e estruturas metálicas.",
    ),
    mercado=dict(
        porque_pvh="Não há lacuna clara. O setor existe e é formal: 45 locadoras de máquinas para construção sem operador, com 247 pessoas e salário médio de "
                   "R$ 2.457, mais 38 empresas que alugam equipamentos diversos (IBGE, 2024). A cidade já tem uma unidade da franquia nacional Casa do Construtor. "
                   "O único argumento a favor é o nicho de acesso em altura, que pede engenheiro.",
        demanda="ESTIMATIVA do dossiê, com confiança baixa: o setor fatura perto de R$ 33 milhões por ano (folha de R$ 6,07 milhões × 1,36 ÷ 25% da receita), ou "
                "R$ 0,7 milhão por empresa. O caso assume R$ 0,55 milhão por ano na maturidade: abaixo da média das locadoras e perto de 1,7% do setor. Locação e entrega "
                "somam 7,5% do valor da frota por mês, o ponto médio dos dois cenários do dossiê (5% e 10%); a montagem é receita à parte. O giro real das "
                "locadoras locais não foi medido.",
        clientes="Pedreiros e pequenos empreiteiros alugam por dia e pagam no balcão, em Pix ou cartão. Construtoras, empresas de manutenção e condomínios alugam por "
                 "mês, pedem entrega e pagam em 30 dias. Compram disponibilidade imediata, equipamento que funciona e preço. A fidelidade é baixa: o cliente liga "
                 "para duas ou três locadoras antes de fechar.",
        concorrentes="Casa do Construtor (unidade no bairro Roque), Construloc, Croácia Locadora, Loc Maq e Akiles Andaimes, todos tirados de diretório telefônico, "
                     "sem confirmação de porte. Ao todo são 45 locadoras formais. Competir em preço contra frotas já pagas é perder dinheiro: o caminho é vender "
                     "andaime montado com projeto e ART e atender rápido.",
        barreiras="Baixas. Não há licença especial para alugar equipamento. Montagem de andaime e uso de plataforma pedem projeto, ART e treinamento de trabalho em "
                  "altura, o que favorece quem tem engenheiro registrado no conselho de engenharia (CREA-RO). A barreira real é o capital parado na frota e o "
                  "ponto já conhecido dos concorrentes.",
        riscos_comerciais="No cenário base o negócio não devolve o capital em cinco anos: sobram perto de R$ 5 mil por mês depois de salários e pró-labore. "
                          "Guerra de preço com 45 concorrentes. Ocupação abaixo de 50%, sobretudo nas chuvas (novembro a abril). Inadimplência, furto e devolução "
                          "de equipamento quebrado. Os preços de locação de Porto Velho não foram confirmados: todos os valores do caso são hipóteses a validar "
                          "com três cotações por item.",
    ),
    fontes=[
        ("IBGE, cadastro de empresas 2024: 45 locadoras de máquinas para construção sem operador (247 pessoas, salário médio de R$ 2.457), 38 de equipamentos "
         "diversos, 101 organizadoras de eventos e 1.011 empresas de construção em Porto Velho",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Diretório telefônico: Casa do Construtor (Roque), Construloc, Croácia Locadora, Loc Maq e Akiles Andaimes em Porto Velho",
         "https://www.telelistas.net/ro/porto+velho/andaimes", "baixa"),
        ("Franquia Casa do Construtor (portal de franquias): investimento a partir de R$ 549 mil, faturamento de R$ 80 mil a R$ 100 mil por mês, margem de 40%, "
         "royalties de 8% mais 2% de marketing. Dado de franqueadora, otimista",
         "https://www.idinheiro.com.br/negocios/franquias/franquia-casa-do-construtor/", "baixa"),
        ("Associação Brasileira de Franchising: ficha da franquia Casa do Construtor (investimento de R$ 455 mil a R$ 985 mil, retorno em 36 meses)",
         "https://franquias.portaldofranchising.com.br/franquia-casa-do-construtor-construcao/", "baixa"),
        ("Casa do Construtor: modelo compacto de R$ 325 mil para municípios menores (2023)",
         "https://mercadoeconsumo.com.br/06/04/2023/noticias-varejo/casa-do-construtor-aposta-em-modelo-de-negocio-para-municipios-menores/", "baixa"),
        ("Loja do Mecânico: betoneira de 400 litros nova por R$ 5.200 a R$ 6.100 (2026)",
         "https://www.lojadomecanico.com.br/produto/147417/31/284/betoneira-rental-400-litros-monofasico-com-kit-de-seguranca-110v-menegotti-400ren", "alta"),
        ("Cronoshare: diária de locação de betoneira no Brasil de R$ 50 a R$ 150 (sem data)",
         "https://www.cronoshare.com.br/servicos/aluguel-betoneira", "baixa"),
        ("Dossiê de pesquisa do estudo (seção 4): tabela de meses para o equipamento se pagar, conta da loja independente e lacunas", "", "média"),
    ],
    operacao=dict(
        estrutura="Galpão alugado de 300 m² com pátio de 500 m² em avenida de acesso fácil para caminhonetes (R$ 5.000 por mês, valor do dossiê). Balcão de "
                  "atendimento, oficina de manutenção e área de lavagem. O ponto importa: boa parte do cliente de diária chega pela fachada.",
        equipamentos="1.200 painéis de andaime tubular com pisos, rodízios, sapatas e guarda-corpos (R$ 202 mil); betoneiras, compactadores, placas vibratórias, "
                     "vibradores, marteletes, cortadoras e escoras (R$ 280 mil); uma picape leve usada com reboque para entregas.",
        sistemas="Sistema de locação de mercado (contrato, caução, cobrança e devolução), etiqueta com QR code em cada equipamento, painel de ocupação e receita por "
                 "item para decidir o que comprar e o que vender. Atendimento e orçamento por WhatsApp com resposta automática fora do horário.",
        fornecedores="Fabricantes e distribuidores do Centro-Sul (andaimes, betoneiras e compactadores), com frete de 15 a 30 dias até Porto Velho. Peças de reposição "
                     "em estoque mínimo. Montadores autônomos de andaime para picos de serviço. Freteiro parceiro para cargas acima da capacidade da picape.",
        papel_socios="Um sócio em 30% do tempo cuida da gestão, das vendas a construtoras e dos preços. Um engenheiro do grupo, em 10% do tempo, assina projetos e "
                     "ARTs de andaime e treina a equipe. O dia a dia fica com um gerente de loja contratado.",
        especialistas="Gerente de loja com experiência em locadora, auxiliar de pátio que faça manutenção básica (motores, correias, elétrica simples), "
                      "motorista que também monte andaime e um montador com treinamento de trabalho em altura.",
        complexidade="Baixa na técnica, alta no controle. O lucro some em equipamento parado, devolvido quebrado ou não devolvido. Exige cadastro e caução bem "
                     "feitos, manutenção a cada devolução e cobrança diária dos atrasos.",
    ),
    pessoal=[
        ("Gerente de loja e atendimento", 1, 3500, 2, "ESTIMATIVA: acima da média do setor (R$ 2.457, IBGE 2024)"),
        ("Auxiliar de pátio e manutenção", 1, 2300, 3, "ESTIMATIVA: perto da média do setor"),
        ("Motorista entregador e montador", 1, 2780, 3, "Dossiê 09: motorista de caminhão em RO (CAGED, mar/2026)"),
        ("Montador de andaime", 1, 2300, 6, "ESTIMATIVA: entra quando a montagem ganhar volume"),
    ],
    socios=[
        ("Gestão, vendas a construtoras e preços", 1, 8000, 0.3, 1, "30% do tempo; o gerente contratado toca a loja"),
        ("Engenheiro: projetos e ART de andaime", 1, 9700, 0.1, 1, "10% do tempo"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Equipamentos e máquinas", "Andaimes tubulares com acessórios (1.200 painéis)", "={paineis}*{preco_painel}*(1+{acessorios})", 0, 10, 0.40,
         "Dossiê: R$ 140 por painel (não verificado). ESTIMATIVA: 20% a mais em pisos, rodízios, sapatas e guarda-corpos"),
        ("Equipamentos e máquinas", "Equipamentos leves (betoneiras, compactadores, vibradores, marteletes, cortadoras, escoras)", "={frota_leve}", 0, 6, 0.25,
         "Betoneira de 400 L: R$ 5.700 (Loja do Mecânico, 2026); compactador: R$ 15 mil (dossiê, não verificado)"),
        ("Equipamentos e máquinas", "Frete da frota até Porto Velho", "=({paineis}*{preco_painel}*(1+{acessorios})+{frota_leve})*{frete_pct}", 0, 10, 0.0,
         "ESTIMATIVA: 6% do valor da frota; nenhum frete foi cotado"),
        ("Veículos", "Picape leve usada com reboque", 90000, 0, 5, 0.40, "ESTIMATIVA: R$ 80 mil da picape (zero km custa R$ 115 mil a R$ 152 mil) + R$ 10 mil do reboque"),
        ("Instalações e obras", "Adequação do galpão (balcão, prateleiras, oficina, lavagem, fachada)", 25000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Sistema de locação, etiquetas QR code e painel de ocupação", 8000, 0, 4, 0.0, "ESTIMATIVA: configuração de sistema de mercado"),
        ("Licenças e pré-operacional", "Abertura, alvará, registro no CREA-RO e treinamentos de trabalho em altura", 10000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Fachada, site, anúncios locais e visitas a construtoras", 10000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=150000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=300000, texto="Só o nicho de andaime com engenharia: 700 painéis com acessórios (R$ 118 mil), R$ 80 mil em equipamentos leves, picape usada, "
                               "galpão menor e dois funcionários, por 9 a 12 meses. Testa a ocupação de 60%, o preço de R$ 12 por painel e se o cliente paga "
                               "pela montagem com projeto e ART antes de comprar o resto da frota."),
    drivers=[
        ("paineis", "Painéis de andaime na frota", "painéis", 1200, "Dimensionado pelo capital; cada painel pesa cerca de 12 kg", "int", False),
        ("preco_painel", "Preço de compra de um painel de andaime", "R$", 140.0, "Dossiê (conhecimento do modelo, não verificado). Cotar com frete", "brl2", False),
        ("acessorios", "Acessórios de andaime sobre o valor dos painéis", "%", 0.20, "ESTIMATIVA: pisos metálicos, rodízios, sapatas, guarda-corpos e escadas", "pct", False),
        ("ocup_and", "Ocupação média dos andaimes", "%", 0.60, "Dossiê: 60% (hipótese). Sem medida local", "pct", True),
        ("aluguel_painel", "Aluguel mensal por painel de andaime", "R$/mês", 12.0, "Dossiê (não verificado): o painel se paga em 12 meses alugado. VALIDAR com 3 cotações", "brl2", True),
        ("frota_leve", "Valor da frota de equipamentos leves", "R$", 280000, "Dimensionado pelo capital. Exemplo: 14 betoneiras, 6 compactadores, 5 placas, vibradores, marteletes, cortadoras e 350 escoras", "brl", False),
        ("tarifa_leve", "Aluguel mensal dos equipamentos leves (% do valor de compra, com 100% de ocupação)", "% ao mês", 0.14,
         "ESTIMATIVA: betoneira de R$ 5.700 rende 7% no aluguel mensal de R$ 400 e 23% em 22 diárias de R$ 60 (piso nacional: R$ 50 a R$ 150). Mistura de 55% mensal e 45% diária", "pct", True),
        ("ocup_leve", "Ocupação média dos equipamentos leves", "%", 0.50, "Dossiê: 50% a 60% (hipótese). Usado o piso por causa da diária", "pct", True),
        ("montagens", "Montagens de andaime com projeto e ART por mês", "serviços", 8, "ESTIMATIVA: dois montadores fazem até 13 por mês; 60% de uso", "int", False),
        ("ticket_mont", "Preço médio de uma montagem com desmontagem, projeto e ART", "R$", 1300.0, "ESTIMATIVA: 3 diárias de montador a R$ 350 + R$ 250 de projeto e ART. Sem preço local", "brl", False),
        ("entregas", "Entregas e retiradas cobradas por mês", "viagens", 110, "ESTIMATIVA: cerca de 5 por dia útil", "int", False),
        ("preco_entrega", "Preço de uma entrega ou retirada", "R$", 70.0, "ESTIMATIVA. Sem preço local", "brl2", False),
        ("frete_pct", "Frete da frota até Porto Velho (% do valor)", "%", 0.06, "ESTIMATIVA", "pct", False),
        ("diesel", "Combustível e manutenção da picape por viagem", "R$/viagem", 22.0, "ESTIMATIVA: 20 km por viagem a R$ 1,10 por km (gasolina a R$ 7,40, pneus e manutenção)", "brl2", False),
        ("frota", "Valor total da frota de locação (derivado)", "R$", "={paineis}*{preco_painel}*(1+{acessorios})+{frota_leve}", "", "brl"),
        ("rec_loc", "Receita de locação por mês na maturidade (derivado)", "R$/mês", "={paineis}*{ocup_and}*{aluguel_painel}+{frota_leve}*{tarifa_leve}*{ocup_leve}", "", "brl"),
        ("giro_frota", "Receita de locação e entrega sobre o valor da frota (derivado)", "% ao mês", "=({rec_loc}+{entregas}*{preco_entrega})/{frota}", "Dossiê: 5% no cenário fraco e 10% no cenário forte", "pct2"),
    ],
    receitas=[
        ("Locação de andaimes", "painéis alugados/mês", "={paineis}*{ocup_and}", "={aluguel_painel}"),
        ("Locação de equipamentos leves", "R$ de frota alugada/mês", "={frota_leve}*{ocup_leve}", "={tarifa_leve}"),
        ("Montagem de andaime com projeto e ART", "serviços/mês", "={montagens}", "={ticket_mont}", 6),
        ("Entrega e retirada", "viagens/mês", "={entregas}", "={preco_entrega}"),
    ],
    cvar=[
        ("Manutenção e peças dos andaimes", "rec1", 0.10, 0, "Dossiê: manutenção de 10% da receita"),
        ("Manutenção e peças dos equipamentos leves", "rec2", 0.10, 1, "Dossiê: manutenção de 10% da receita"),
        ("Perdas, furto e inadimplência", "rec", 0.03, 0, "ESTIMATIVA: risco citado no dossiê, sem medida"),
        ("Taxas de cartão e cobrança", "rec", 0.01, 0, "ESTIMATIVA"),
        ("Combustível e manutenção da picape nas entregas", "vol4", "={diesel}", 0, "ESTIMATIVA: R$ 22 por viagem"),
        ("Imposto municipal sobre serviços (ISS) da montagem", "rec3", 0.035, 0, "ESTIMATIVA: a locação não paga ISS, a montagem paga"),
    ],
    fixos=[
        ("Aluguel do galpão de 300 m² com pátio", 5000, 1, "Dossiê: R$ 5 mil (galpão a R$ 12 por m² + pátio a R$ 2,50 por m²)"),
        ("Contabilidade, sistema de locação e telefonia", 1600, 1, "ESTIMATIVA"),
        ("Seguro da frota, da picape e de responsabilidade civil", 1200, 3, "ESTIMATIVA: 3% a 6% do valor do veículo ao ano (dossiê 09) + apólice da frota"),
        ("Marketing local e anúncios", 1000, 3, "ESTIMATIVA"),
        ("Energia, água e internet", 800, 1, "ESTIMATIVA"),
        ("Equipamentos de proteção e treinamentos de trabalho em altura", 400, 3, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=7, aliq_excesso=0.17,
                  nota="Locação de bens móveis no Simples Nacional: tabela do Anexo III sem a parcela do imposto municipal sobre serviços (ISS). A montagem de andaime "
                       "é serviço e paga ISS: por isso há uma linha de 3,5% sobre essa receita nos custos variáveis. Confirmar o enquadramento com o contador."),
    ncg=dict(pmr=20, pme=30, pmp=15, nota="Balcão paga na hora; construtoras e condomínios pagam em 30 dias: média de 20 dias. Peças de reposição: 30 dias de estoque."),
    maturacao=dict(inicio=3, meses=15, nivel_inicial=0.20, crescimento=(1.0, 1.05, 1.10),
                   nota="Meses 1 e 2: ponto, reforma e chegada da frota (frete de 15 a 30 dias). A carteira cresce por 15 meses. Anos 4 e 5: a ocupação sobe "
                        "de 60% para 63% e 66% com a mesma frota e a mesma equipe."),
    sazonalidade=[0.88, 0.88, 0.92, 0.96, 1.02, 1.08, 1.12, 1.12, 1.10, 1.04, 0.96, 0.92],
    cenarios=dict(
        P=dict(vol=0.72, preco=0.92, cvar=1.08, fixo=1.06, capex=1.12, atraso=3, dur=1.4),
        O=dict(vol=1.20, preco=1.06, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="A incerteza está no giro da frota, que a pesquisa não mediu. O pessimista (72% do volume e 92% do preço) leva locação e entrega a 5% do "
                      "valor da frota por mês, o cenário fraco do dossiê. O otimista chega a 9,5%, perto do cenário forte (10%). No pessimista o "
                      "frete e a frota custam 12% a mais e a carteira demora 40% mais para se formar.",
    ),
    implantacao=dict(
        etapas="Mês 0: três cotações por item em Porto Velho, escolha do ponto, abertura da empresa e compra da frota. Meses 1 e 2: reforma, chegada dos "
               "equipamentos, sistema, contratação e treinamento de trabalho em altura. Mês 3: loja aberta. Mês 6: segundo montador e venda ativa de andaime montado.",
        prazo="Cerca de 90 dias entre a decisão e a primeira locação. Alvará de funcionamento e registro no CREA-RO saem em 30 a 45 dias. O prazo crítico é o "
              "frete da frota.",
        primeiros_clientes="Visitar 50 construtoras, empresas de pintura e manutenção predial e administradoras de condomínio com a oferta de andaime montado com "
                           "projeto e ART. Para o balcão: fachada visível, anúncio local e parceria com lojas de material de construção do bairro.",
        parcerias="Lojas de material de construção (indicação com comissão), empresas de pintura e impermeabilização, administradoras de condomínio e montadores "
                  "autônomos de andaime.",
        mvp="Versão de R$ 300 mil só com andaime e poucos equipamentos leves. Se em 9 meses a ocupação ficar abaixo de 50% ou o painel alugar por menos de "
            "R$ 10 por mês, vender a frota (andaime usado tem mercado) e encerrar.",
    ),
    riscos=[
        ("Ocupação abaixo de 60% nos andaimes e de 50% nos equipamentos leves", "Comprar a frota em lotes, medir a ocupação por item toda semana e vender o que ficar parado por 90 dias"),
        ("Guerra de preço com 45 locadoras e uma franquia nacional", "Não disputar a diária de betoneira; vender andaime montado com projeto e ART a clientes fiscalizados"),
        ("Furto, inadimplência e devolução de equipamento quebrado", "Cadastro com consulta de crédito, caução no cartão, contrato redigido pelos advogados do grupo e rastreador nos itens caros"),
        ("Acidente com andaime montado pela empresa", "Projeto e ART em toda montagem, equipe treinada em trabalho em altura, vistoria com fotos e seguro de responsabilidade civil"),
        ("Preços de locação locais abaixo das hipóteses do dossiê", "Três cotações por item antes de comprar; o caso só empata perto dos valores do cenário base"),
        ("Chuvas de novembro a abril reduzem as obras", "Reforçar manutenção predial, eventos e clientes industriais nesses meses; férias da equipe na chuva"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=2, logistica=3, tecnologia=2, nota="Sem licença especial; andaime pede projeto e ART; frota espalhada em dezenas de obras exige controle."),
        risco=dict(mercado=4, preco=4, regulatorio=1, execucao=2, concentracao=2,
                   nota="Mercado ocupado por 45 locadoras, preço local não confirmado e giro da frota desconhecido."),
        escalabilidade=dict(replicabilidade=3, mercado=2, independencia=4,
                            nota="Cresce comprando frota, mas cada real de receita pede muito capital e a construção formal da cidade é pequena."),
        aderencia=dict(engenharia=3, juridico=2, financas=3, dados_ia=3, gestao=3,
                       nota="A engenharia só pesa no andaime com projeto; o resto é varejo de balcão, onde o grupo não tem vantagem."),
    ),
)
