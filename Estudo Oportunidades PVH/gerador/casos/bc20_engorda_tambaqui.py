# -*- coding: utf-8 -*-
"""BC20 — Engorda de tambaqui em viveiros arrendados. Dossiê: pesquisa/03_producao_agroindustria.md, seção 2; preços: pesquisa/09_parametros_custos_precos.md.
Produtividade por hectare e custo do arrendamento não têm fonte verificada no dossiê: estão marcados como ESTIMATIVA."""

CASO = dict(
    cod="BC20", aba="BC20_Engorda_Tambaqui",
    nome="Engorda de tambaqui em viveiros escavados arrendados (12 ha de lâmina d'água, 84 t por ano)",
    segmento="Produção agropecuária",
    resumo="Arrenda viveiros ociosos, engorda tambaqui por 11 meses e vende a frigoríficos e atravessadores. A conta fecha com o preço de 2025, mas depende de manejo diário.",
    descricao=dict(
        modelo="A empresa arrenda 12 ha de viveiros escavados já existentes no eixo Porto Velho, Itapuã do Oeste e Ariquemes, povoa com juvenis de tambaqui e "
               "vende o peixe de 2,5 a 3 kg cerca de 11 meses depois. Ganha a diferença entre o preço ao produtor (R$ 11,50 por kg no caso) e o custo de "
               "ração, alevinos, energia, equipe e arrendamento. A ração é mais de metade do custo.",
        problema="Não resolve dor de cliente: é produção de commodity regional. Há viveiros parados por falta de capital e de gestão dos donos, e frigoríficos "
                 "de fora que buscam peixe em Rondônia. A aposta é que compra de ração em volume, controle de conversão alimentar e venda programada "
                 "rendam mais que a média dos produtores.",
        publico="Frigoríficos com inspeção federal (3 no estado e 16 de fora cadastrados para comprar em Rondônia), atravessadores que levam peixe para "
                "Manaus, feiras e peixarias de Porto Velho. O caso vende 84 toneladas por ano, 5% da produção de Porto Velho em 2025.",
        produtos="Tambaqui inteiro fresco de 2,5 a 3 kg, vendido na beira do viveiro por quilo. Preço do caso: R$ 11,50 por kg. O IBGE registrou R$ 12,20 em "
                 "Porto Velho em 2025, R$ 12,50 em 2024 e R$ 9,50 em 2023.",
        diferenciais="Finanças e dados fazem o que o piscicultor médio não faz: custo por viveiro, curva de crescimento por biometria, compra de ração por "
                     "cotação e trava de venda com frigorífico. Advogados cuidam do arrendamento e da licença ambiental. Nenhum sócio é piscicultor: "
                     "o manejo depende de um gerente técnico contratado.",
        expansao="Com um ciclo bem executado, dobrar para 20 a 25 ha com crédito rural de custeio, que financiou R$ 67 milhões em peixe em Rondônia em 2025. "
                 "A escala dilui gerente e vigia. O passo seguinte seria vender ao frigorífico do caso BC21 ou a compradores de fora com contrato.",
    ),
    mercado=dict(
        porque_pvh="Rondônia produziu 57.378 toneladas de tambaqui em 2025, 46% do Brasil. Há viveiros prontos, fábricas de ração, laboratórios de alevinos "
                   "e compradores de fora que já vêm ao estado. O tambaqui do Vale do Jamari tem indicação de procedência reconhecida.",
        demanda="A demanda não é a dúvida: só 5% do peixe é processado no estado e uma associação de Ariquemes intermediou 2.846 toneladas para frigoríficos "
                "de outros estados em 2024. As 84 toneladas do caso são 0,15% da produção estadual. A dúvida é o preço: o anuário do setor registra queda "
                "de 2,67% na produção de 2025, enquanto o IBGE mostra alta.",
        clientes="Compradores de frigoríficos e atravessadores, que buscam o peixe no viveiro com caminhão e gelo. Pagam pelo peso na despesca, em geral em "
                 "até 30 dias. Não foi encontrada cotação de frigorífico em 2026; anúncios pedem R$ 12 por kg em Porto Velho.",
        concorrentes="Não é mercado de concorrente, e sim de vizinho: Ariquemes, Cujubim e Rio Crespo somam 25,2 mil toneladas de peixes. A associação de "
                     "criadores de Ariquemes (Acripar) é a referência de venda coletiva. Produtor com terra e viveiro próprios tem custo menor que o do caso.",
        barreiras="Licença ambiental e outorga de água do viveiro, cadastro na agência de defesa agropecuária e guia de trânsito. A regularização é do dono do "
                  "viveiro, mas a multa alcança quem opera. Capital para um ciclo inteiro de ração antes da primeira venda: o caso pede R$ 1,15 milhão, "
                  "acima do capital do grupo sem crédito rural de custeio.",
        riscos_comerciais="Preço ao produtor oscilou de R$ 9,50 a R$ 12,50 em três anos: com o preço de 2023 o resultado some. Comprador que atrasa pagamento. "
                          "O custo de arrendar viveiro não tem nenhuma evidência local.",
    ),
    fontes=[
        ("IBGE, Pesquisa da Pecuária Municipal 2025: 57.378 t de tambaqui em Rondônia (R$ 11,89 por kg); Porto Velho 1.615 t; preço ao produtor em Porto Velho "
         "de R$ 9,50 (2023), R$ 12,50 (2024) e R$ 12,20 (2025)", "https://sidra.ibge.gov.br/tabela/3940", "alta"),
        ("Anuário do setor (Peixe BR) de 2026: pouco mais de 55 mil t de peixes em Rondônia em 2025, queda de 2,67%",
         "https://opresenterural.com.br/producao-de-peixes-em-rondonia-ultrapassa-55-mil-toneladas/", "média"),
        ("Confederação da agricultura (CNA), 2025: conversão alimentar de 1,70 e ração a R$ 2,70 por kg no exemplo de custo",
         "https://cnabrasil.org.br/publicacoes/equeivalencia-peixe-racao-um-indicador-chave-para-a-gestao-aquicola", "média"),
        ("Licitação federal de 2025: saco de 25 kg de ração com 28% e 32% de proteína a R$ 90 e R$ 94 (R$ 3,60 a R$ 3,77 por kg)",
         "https://editais2025.codevasf.gov.br/licitacoes/sede-brasilia-df/pregao_eletronico/editais-publicados-em-2025/edital-no-90057-2025/anexo-ii-do-tr.pdf", "média"),
        ("Anúncios de tambaqui em Rondônia em 2026: R$ 12 por kg em Porto Velho e R$ 18 em Mirante da Serra (preço pedido)",
         "https://www.mfrural.com.br/busca/tambaqui-peixes/estado/rondonia", "baixa"),
        ("Indicação de procedência Vale do Jamari para o tambaqui reconhecida pelo instituto de propriedade industrial",
         "https://portalamazonia.com/noticias/meio-ambiente/primeira-indicacao-de-procedencia-de-rondonia-e-reconhecida-pelo-inpi", "alta"),
        ("Produtividade de 7 t por hectare por ano e arrendamento de R$ 3.000 por hectare por ano: sem fonte verificada (conhecimento geral do setor, dossiê "
         "arquivo 03, seção 2). Cotação de frigorífico em 2026 e custo local de arrendar viveiro: nenhuma evidência encontrada", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Viveiros escavados arrendados em uma ou duas propriedades vizinhas, com energia elétrica, casa de apoio e depósito de ração. Nada de terra "
                  "própria. A reforma de taludes e drenagem é feita antes do povoamento.",
        equipamentos="Aeradores de pás com quadro elétrico, gerador de emergência, barco, redes de despesca, balança e medidor de oxigênio. Sem veículo próprio: paga-se por quilômetro rodado. "
                     "Caminhão e gelo na despesca são do comprador.",
        sistemas="Planilha por viveiro com biometria quinzenal, ração fornecida, conversão alimentar e custo acumulado. Sensor de oxigênio com alerta no "
                 "celular. Cotação mensal de ração com três fábricas.",
        fornecedores="Laboratórios de alevinos e juvenis da região, fábricas de ração de Rondônia, loja de equipamentos de aquicultura e o dono dos viveiros.",
        papel_socios="Um sócio com 30% do tempo: compra de ração, venda dos lotes, contas e visita semanal. Os demais ajudam em contrato de arrendamento e "
                     "licenças no começo. O manejo diário fica com o gerente técnico.",
        especialistas="Gerente técnico de piscicultura com experiência em tambaqui (a contratação que decide o caso), dois tratadores e um vigia noturno. "
                      "Veterinário ou engenheiro de pesca por visita para sanidade.",
        complexidade="Alta no manejo: falta de oxigênio numa madrugada pode matar um viveiro inteiro. Exige presença diária, energia confiável e controle de "
                     "furto. Para os sócios a rotina é leve, mas o risco fica na mão de terceiros.",
    ),
    pessoal=[
        ("Gerente técnico de piscicultura", 1, 4200, 1, "Dossiê: R$ 72 mil por ano com encargos"),
        ("Tratador", 2, 2000, 1, "Dossiê de parâmetros: trabalhador rural R$ 2.000 em Rondônia. O dossiê usa 3 tratadores para 20 ha"),
        ("Vigia noturno", 1, 2000, 4, "ESTIMATIVA: furto de peixe é risco citado no dossiê"),
    ],
    socios=[
        ("Gestor (compra de ração, venda dos lotes, contas e visita semanal)", 1, 8000, 0.3, 1, "Doze horas por semana"),
    ],
    encargos=0.45, beneficio=500, encargo_prolabore=0.20,
    investimento=[
        ("Equipamentos e máquinas", "Aeradores, quadro elétrico, gerador de emergência, barco, redes, balança e medidor de oxigênio", "={lamina}*12500", 0, 8, 0.25,
         "Dossiê: R$ 250 mil para 20 ha (R$ 12.500 por ha)"),
        ("Instalações e obras", "Reforma dos viveiros arrendados (taludes, drenagem, depósito de ração)", "={lamina}*7500", 0, 10, 0.0,
         "Dossiê: R$ 150 mil para 20 ha. Benfeitoria em imóvel de terceiro: sem valor de revenda"),
        ("Licenças e pré-operacional", "Contrato de arrendamento, licença ambiental e outorga em nome da empresa, cadastro sanitário", 20000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Estoque inicial", "Juvenis, calagem e ração da primeira metade do primeiro ciclo", "={kg_mes}*{ciclo_meses}*{custo_var_kg}*0.5", 0, 0, 0.0,
         "Metade do custo do peixe em formação. A outra metade entra no capital de giro quando as vendas começam"),
    ],
    giro=606000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=250000, texto="Um ciclo em 3 ha arrendados com um tratador e um técnico por visita: R$ 250 mil, dos quais R$ 130 mil de ração. Mede as três "
                               "premissas sem fonte (toneladas por hectare, conversão alimentar e arrendamento) e o preço que o comprador paga de fato "
                               "na despesca."),
    drivers=[
        ("lamina", "Lâmina d'água arrendada", "ha", 12, "O dossiê usa 20 ha (R$ 1,2 a 1,3 milhão). Com 12 ha, o mínimo que paga gerente e vigia, o caso ainda pede R$ 1,15 milhão sem crédito de custeio", "int", True),
        ("produtividade", "Produção por hectare por ano", "kg/ha/ano", 7000, "ESTIMATIVA do dossiê, sem fonte verificada. VALIDAR com produtores do Vale do Jamari", "int", True),
        ("kg_mes", "Peixe vendido por mês em regime (derivado)", "kg/mês", "={lamina}*{produtividade}/12", "84 t por ano em média; na prática a venda sai em lotes", "int"),
        ("preco_kg", "Preço do tambaqui ao produtor", "R$/kg", 11.5, "Dossiê: R$ 11,50. IBGE em Porto Velho: R$ 12,20 em 2025 e R$ 9,50 em 2023", "brl2", True),
        ("conversao", "Conversão alimentar (kg de ração por kg de peixe)", "kg/kg", 1.7, "CNA, 2025. O dossiê testa 2,0", "num2", True),
        ("racao_kg", "Preço da ração por kg", "R$/kg", 3.2, "Dossiê: entre R$ 2,70 (exemplo da CNA) e R$ 3,60 a 3,77 (licitação de 2025)", "brl2", True),
        ("alevinos_kg", "Alevinos, juvenis e recria por kg de peixe vendido", "R$/kg", 0.29, "Dossiê: R$ 40 mil para 140 t (milheiro a R$ 553 em Porto Velho)", "brl2"),
        ("energia_kg", "Energia dos aeradores, calagem e despesca por kg", "R$/kg", 0.5, "Dossiê: R$ 0,50 por kg", "brl2"),
        ("custo_var_kg", "Custo variável por kg de peixe (derivado)", "R$/kg", "={conversao}*{racao_kg}+{alevinos_kg}+{energia_kg}", "Ração é 87% deste custo", "brl2"),
        ("ciclo_meses", "Duração do ciclo de engorda", "meses", 11, "Dossiê: 10 a 12 meses", "int"),
        ("arrend_ha", "Arrendamento do viveiro por hectare por ano", "R$/ha/ano", 3000.0, "ESTIMATIVA do dossiê, sem nenhuma evidência local. VALIDAR", "brl"),
    ],
    receitas=[
        ("Tambaqui inteiro vendido na beira do viveiro", "kg/mês", "={kg_mes}", "={preco_kg}"),
    ],
    cvar=[
        ("Ração", "vol1", "={conversao}*{racao_kg}", 1, "Conversão de 1,7 e ração a R$ 3,20 por kg"),
        ("Alevinos, juvenis e recria", "vol1", "={alevinos_kg}", 1, "Dossiê"),
        ("Energia dos aeradores, calagem e despesca", "vol1", "={energia_kg}", 1, "Dossiê"),
    ],
    fixos=[
        ("Arrendamento dos viveiros", "={lamina}*{arrend_ha}/12", 1, "R$ 3.000 por hectare por ano, sem evidência local"),
        ("Veículo do gerente e do sócio por quilômetro rodado (combustível e desgaste)", 3000, 1, "ESTIMATIVA: 2.500 km por mês a R$ 1,20; sem compra de picape"),
        ("Manutenção de aeradores, redes e taludes", 1500, 1, "ESTIMATIVA: perto de 8% do valor dos equipamentos por ano"),
        ("Contabilidade rural, licenças, análises de água e assistência técnica por visita", 2000, 1, "ESTIMATIVA"),
        ("Internet, telefone e monitoramento por câmeras", 600, 1, "ESTIMATIVA"),
    ],
    tributos=dict(regime=2, aliq_receita=0.0205, irpj_csll=0.0228,
                  nota="Atividade rural em pessoa jurídica: contribuição previdenciária rural de 2,05% da receita, no lugar da contribuição patronal sobre a "
                       "folha (por isso os encargos de 45%), e imposto de renda e contribuição social de 2,28% (lucro presumido). Peixe fresco tem alíquota "
                       "zero de PIS e Cofins. Confirmar com o contador o imposto estadual na venda para fora de Rondônia."),
    ncg=dict(pmr=30, pme=330, pmp=15,
             nota="O peixe no viveiro é estoque em formação: 11 meses (330 dias) entre o povoamento e a despesca. O comprador paga em até 30 dias. "
                  "As fábricas de ração dão cerca de 15 dias de prazo."),
    maturacao=dict(inicio=12, meses=5, nivel_inicial=0.4, crescimento=(1.0, 1.0, 1.0),
                   nota="Onze meses sem receita. Os viveiros são povoados em sequência nos primeiros meses; por isso as vendas começam no mês 12 com 40% do "
                        "volume e chegam ao regime no mês 17. O modelo lança a segunda metade do custo do peixe em formação no capital de giro quando as "
                        "vendas começam; na prática a ração é paga mês a mês. Sem crescimento: 12 ha."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.85, preco=0.85, cvar=1.10, fixo=1.05, capex=1.15, atraso=3, dur=1.3),
        O=dict(vol=1.08, preco=1.06, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=1.0),
        justificativa="O pessimista usa preço de R$ 9,78 por kg (perto dos R$ 9,50 de 2023), produção de 6 t por hectare por mortalidade ou furto e custo "
                      "variável 10% maior, que equivale a conversão de 1,87 ou ração a R$ 3,50. O otimista usa o preço de 2025 (R$ 12,20), 7,6 t por "
                      "hectare e ração 3% mais barata. O preço já oscilou 30% em três anos: a faixa é larga de propósito.",
    ),
    implantacao=dict(
        etapas="Mês 0: visitar produtores e a associação de Ariquemes, cotar arrendamento em três propriedades, conferir licença e outorga dos viveiros e "
               "contratar o gerente técnico. Meses 1 a 3: reforma, calagem e povoamento em sequência. Meses 4 a 11: engorda com biometria quinzenal. "
               "Do mês 12 em diante: despesca por lote e novo povoamento. Dobrar a área só depois de um ciclo com conversão abaixo de 1,8.",
        prazo="Sessenta a noventa dias entre a decisão e o primeiro viveiro povoado. A primeira receita chega perto do mês 12.",
        primeiros_clientes="Cotar com dois frigoríficos e dois atravessadores três meses antes da primeira despesca. Entrar na associação de criadores para "
                           "vender em lote com outros produtores. Fechar preço mínimo com um comprador para pelo menos metade do volume.",
        parcerias="Dono dos viveiros (arrendamento de três a cinco anos), fábrica de ração com preço por volume, laboratório de juvenis, associação de "
                  "criadores e um engenheiro de pesca de referência.",
        mvp="Um ciclo em 3 ha: R$ 250 mil. Se a produção ficar abaixo de 6 t por hectare, a conversão acima de 1,9 ou o arrendamento acima de R$ 5 mil por "
            "hectare, o caso não paga o risco.",
    ),
    riscos=[
        ("Queda do preço ao produtor (R$ 9,50 em 2023 contra R$ 12,20 em 2025)", "Preço mínimo combinado com frigorífico para parte do volume; despesca escalonada para não vender tudo na baixa"),
        ("Mortalidade por falta de oxigênio ou parasitas", "Aeradores com gerador de emergência, sensor com alerta, densidade conservadora e visita técnica mensal"),
        ("Furto de peixe", "Vigia noturno, câmeras e viveiros perto da casa de apoio"),
        ("Gerente técnico fraco ou que sai no meio do ciclo", "Remuneração com prêmio por conversão e sobrevivência; rotina documentada; engenheiro de pesca de apoio"),
        ("Viveiro arrendado sem licença ou outorga em dia", "Conferência dos documentos pelos advogados antes do contrato e cláusula de responsabilidade do dono"),
        ("Ração mais cara ou conversão pior que 1,7", "Cotação mensal com três fábricas, biometria quinzenal e ajuste da quantidade de ração por viveiro"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=3, tecnologia=4, nota="Licença ambiental e outorga; ração em volume e despesca com comprador; biologia e qualidade de água exigem técnica."),
        risco=dict(mercado=2, preco=4, regulatorio=3, execucao=5, concentracao=3,
                   nota="Venda garantida a preço que já oscilou 30%; mortalidade, furto e dependência de um gerente técnico."),
        escalabilidade=dict(replicabilidade=3, mercado=4, independencia=2,
                            nota="Há viveiros para arrendar e mercado fora do estado, mas cada hectare pede capital de ração e gente de manejo rara."),
        aderencia=dict(engenharia=2, juridico=2, financas=3, dados_ia=3, gestao=3,
                       nota="Finanças e dados melhoram compra de ração e controle por viveiro; nenhum sócio domina o manejo do peixe."),
    ),
)
