# -*- coding: utf-8 -*-
"""BC24 - Perfuração e manutenção de poços artesianos e semiartesianos. Dossiê: pesquisa/06_saneamento_construcao_locacao.md, seção 1."""

CASO = dict(
    cod="BC24", aba="BC24_Perfuracao_Pocos",
    nome="Perfuração e manutenção de poços artesianos e semiartesianos (1 sonda usada, 7 poços por mês)",
    segmento="Saneamento e meio ambiente",
    resumo="Uma sonda usada perfura poços de 50 m e vende bomba, licença e manutenção. Com 7 poços por mês a margem não cobre os custos fixos: não paga o custo de capital.",
    descricao=dict(
        modelo="A empresa perfura poços tubulares de 50 m em média com sonda própria e cobra por metro perfurado e revestido (R$ 230 no caso-base). Vende junto a "
               "bomba submersa instalada (R$ 4.500) e o licenciamento do poço na SEDAM, a secretaria ambiental do estado (R$ 2.000). Um poço completo sai por "
               "R$ 18.000. Uma segunda frente faz limpeza de poços e troca de bombas (R$ 900 por visita). Com 7 poços e 16 manutenções por mês a receita é de "
               "R$ 140 mil, mas a margem não cobre equipe, geólogo, impostos e pró-labore: o resultado operacional fica R$ 3,5 mil negativo por mês.",
        problema="Porto Velho tem a pior cobertura de saneamento entre as capitais e 84.278 domicílios sem ligação à rede de água. Quem usa poço raso ou cacimba "
                 "(40.273 domicílios) convive com 57.509 fossas rudimentares e com o risco de contaminação. O leilão da concessão de água e esgoto terminou sem "
                 "propostas em setembro de 2026, então a rede não deve crescer antes de 2029-2030. Quem contrata perfurador informal fica sem licença, sem "
                 "responsável técnico e sem garantia.",
        publico="Residências de bairros sem rede, condomínios, empresas e fazendas. São 93.487 domicílios abastecidos por poço em Porto Velho (53.214 com poço "
                "profundo e 40.273 com poço raso ou cacimba) e 157.673 nos 13 municípios do norte de Rondônia (Censo 2022). No campo, 5.177 estabelecimentos "
                "rurais em Porto Velho e 28.410 no norte do estado (2017).",
        produtos="Perfuração e revestimento de poço tubular (R$ 230 por metro; poço de 50 m = R$ 11.500). Bomba submersa com instalação elétrica e hidráulica "
                 "(R$ 4.500). Licenciamento na SEDAM, outorga de uso da água e teste de bombeamento assinado por geólogo (R$ 2.000). Manutenção: limpeza do poço e "
                 "troca de bomba (R$ 900 em média). Desativação de poço antigo sob orçamento.",
        diferenciais="Empresa formal em um setor de firmas muito pequenas e informais: poço licenciado, geólogo responsável, contrato claro sobre o que é garantido "
                     "e parcelamento no cartão. Os advogados do grupo cuidam do contrato e do licenciamento. Finanças e dados cuidam do orçamento por metro, do "
                     "custo real por poço e do cadastro dos poços atendidos, que alimenta a venda de manutenção. A vantagem é de gestão, não de técnica: a "
                     "perfuração depende do sondador contratado.",
        expansao="Pelo caso-base não há o que expandir: uma sonda não se paga. Uma segunda sonda só faria sentido se a primeira passasse de 10 poços por mês com "
                 "preço bem acima de R$ 230 por metro; aí ela diluiria geólogo, pátio e administração. O caminho mais leve é a parte recorrente (operação e "
                 "tratamento da água de poços, ver BC29) e os poços de 100 m dos distritos de Porto Velho, onde uma ata pública pagou R$ 410 por metro.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho ficou em último lugar entre as capitais em saneamento, com 12,18% do esgoto tratado (dado de 2023). São 93.487 domicílios "
                   "abastecidos por poço e 84.278 sem ligação à rede. A concessão estadual de água e esgoto não teve interessados em setembro de 2026, o que adia "
                   "a expansão da rede para 2029-2030 (estimativa do dossiê). A oferta local é de empresas muito pequenas: a classe de atividade que inclui a "
                   "perfuração de poços tem 114 empresas, 432 pessoas e salário médio de R$ 1.307.",
        demanda="ESTIMATIVA do dossiê, com confiança baixa: repor os 53.214 poços profundos a cada 20 anos (2.660 por ano) e trocar os 40.273 poços rasos em 15 anos "
                "(2.685 por ano) dá um teto de cerca de 5.300 poços por ano. Metade disso, a R$ 12 mil por poço, seria um mercado de R$ 32 milhões por ano. O caso "
                "assume 84 poços por ano (7 por mês): 1,6% do teto e 3,2% da metade. O dossiê usa 8 poços por mês como referência. Nenhuma contagem real de poços "
                "perfurados por ano foi encontrada.",
        clientes="Famílias e pequenos comércios compram por preço e indicação e pagam com entrada e cartão parcelado. Condomínios, empresas e fazendas compram "
                 "vazão e licença em ordem e pagam em até 30 dias. Órgãos públicos compram por ata de registro de preços (R$ 195 a R$ 410 por metro em 2025) e "
                 "exigem atestado técnico que uma empresa nova não tem.",
        concorrentes="Pedramar (bairro Nova Porto Velho) e Dois Irmãos (bairro Cohab) aparecem em diretório telefônico, sem confirmação de atividade ou porte. "
                     "Autônomos anunciam em plataforma de serviços. A maior parte da concorrência é informal, sem licença e sem responsável técnico, e é ela que "
                     "define o preço do cliente residencial. Competir onde a licença pesa: condomínios, empresas, fazendas e clientes que querem garantia.",
        barreiras="Capital: cerca de R$ 830 mil em sonda, compressor, caminhão, picape, ferramental e pré-operacional antes do primeiro poço. Técnica: um sondador experiente, "
                  "difícil de achar. Regulação: cada poço passa por licença prévia, de instalação e de operação na SEDAM e por outorga de uso da água. A empresa "
                  "precisa de geólogo ou engenheiro de minas como responsável técnico e de registro no conselho de engenharia (CREA-RO). O critério de dispensa de "
                  "outorga para uso pequeno não foi confirmado.",
        riscos_comerciais="Nenhum preço privado de Porto Velho foi confirmado: os R$ 230 por metro vêm de atas públicas. Se o informal cobra menos, o cliente "
                          "residencial não paga o poço licenciado. O poço é compra única, sem recorrência: todo mês a venda começa do zero. A Lei 11.445/2007 manda "
                          "ligar o imóvel à rede onde ela existir, risco adiado pelo leilão vazio. A chuva de novembro a abril dificulta o acesso a sítios e fazendas.",
    ),
    fontes=[
        ("IBGE, Censo 2022: 93.487 domicílios de Porto Velho dependem de poço (53.214 profundos e 40.273 rasos); 84.278 sem ligação à rede; 57.509 fossas rudimentares "
         "(arquivo do estudo: pesquisa/00_dados_ibge_bcb.md)", "", "alta"),
        ("TRT-14, mapa comparativo de preços: atas estaduais de poço tubular a R$ 195 e R$ 260 por metro; poço de 100 m nos distritos de Porto Velho a R$ 410 por metro (2025)",
         "https://trt14.jus.br/portal/sites/default/files/editais-licitacoes/2026-03/Mapa%20Comparativo%20de%20Pre%C3%A7os_2.pdf", "média"),
        ("TRT-14, pesquisa de preços: teste de bombeamento com anotação de responsabilidade técnica de geólogo por R$ 2.000 (2025)",
         "https://portal.trt14.jus.br/portal/sites/default/files/mapa-comparativo-precos/2025-04/003%20-%20DOCUMENTO%20-%20PESQUISA%20DE%20PRE%C3%87OS%20%281%29.pdf", "média"),
        ("Assembleia Legislativa de Rondônia, termo de referência de 2023: poço de 50 m em Porto Velho",
         "https://transparencia.al.ro.leg.br/media/arquivos_licitacao/TERMO_DE_REFERENCIA_POÇO_SEI_78404_21.9.23.pdf", "média"),
        ("Assembleia Legislativa de Rondônia, termo de referência de 2025: poço novo com bomba e desativação do antigo por R$ 93.000 (página exata não confirmada)",
         "https://transparencia.al.ro.leg.br/media/arquivos_licitacao/Termo_de_Referência_Rp4c03s.pdf", "baixa"),
        ("MF Rural, anúncios de perfuratriz de poço usada: R$ 110 mil a R$ 680 mil; compressor usado a R$ 35 mil",
         "https://www.mfrural.com.br/busca/perfuratriz-poco-artesiano/categoria/26-maquinas--equipamentos", "média"),
        ("Olhar Digital, 2026: projeto residencial completo de poço no Brasil custa de R$ 25 mil a R$ 80 mil (não é dado de Rondônia)",
         "https://olhardigital.com.br/2026/04/12/curiosidades/quanto-custa-perfurar-um-poco-artesiano-em-2026/", "média"),
        ("Monitor do Mercado, 2026: poço completo de R$ 18 mil a mais de R$ 100 mil no Brasil (não é dado de Rondônia)",
         "https://monitordomercado.com.br/economia-2/409236-quanto-custa-perfurar-um-poco-artesiano-e-quais-despesas-aparecem-depois-de-encontrar-agua/", "média"),
        ("SEDAM, roteiro de licenciamento de poço tubular (licenças prévia, de instalação e de operação) e outorga de água subterrânea",
         "https://rondonia.ro.gov.br/wp-content/uploads/2019/02/Roteiro_Licenciamento_de_Poço_e_Outorga.pdf", "média"),
        ("Diretório telefônico: Pedramar (Nova Porto Velho) e Dois Irmãos (Cohab) em perfuração de poços, sem confirmação de atividade",
         "https://www.telelistas.net/ro/porto+velho/em+nova+porto+velho/perfuracao+de+pocos+artesianos", "baixa"),
        ("NeoFeed, 2026: leilão da concessão de água e esgoto de Rondônia (40 municípios, R$ 8,47 bilhões) terminou sem propostas",
         "https://neofeed.com.br/economia/exclusivo-leilao-de-saneamento-em-rondonia-fica-sem-propostas-e-nao-e-um-caso-isolado/", "média"),
        ("Portal Amazônia: Porto Velho em último lugar entre as capitais em saneamento, com 12,18% do esgoto tratado (dado de 2023)",
         "https://portalamazonia.com/rondonia/porto-velho-saneamento-basico/", "média"),
        ("Dossiê de pesquisa do estudo (arquivo 06, seção 1): conta por equipe, preços, concorrentes e lacunas. Custos de materiais, bomba, manutenção e sondador "
         "são conhecimento não verificado", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Pátio alugado de 800 m² com 100 m² cobertos (R$ 3.200 por mês) para guardar a sonda, o caminhão, os tubos e as bombas, com um pequeno "
                  "escritório. Sem loja: a venda é por telefone, indicação e visita ao terreno do cliente.",
        equipamentos="Sonda perfuratriz usada (R$ 300 mil; anúncios de R$ 110 mil a R$ 680 mil), compressor usado (R$ 35 mil), caminhão de apoio usado para "
                     "hastes, tubos e água (R$ 200 mil), picape leve seminova (R$ 95 mil), hastes, brocas e bomba de lama (R$ 70 mil). No mês 9 entra o kit de manutenção de "
                     "poços (R$ 25 mil). Uma sonda nova custaria de R$ 1,5 a R$ 3,5 milhões.",
        sistemas="Orçamentos e ordens de serviço no celular, com o custo real de cada poço (metros, diesel, materiais e dias de sonda). Cadastro de cada poço "
                 "perfurado ou atendido (profundidade, vazão, bomba e data) para oferecer manutenção e renovar licenças. Controle dos processos na SEDAM por etapa "
                 "e prazo. Dados e IA ajudam na venda e no controle, pouco na perfuração em si.",
        fornecedores="Tubos de revestimento, filtros, bentonita, brocas e peças da sonda vêm do Centro-Sul: manter 30 dias de estoque. Bombas e cabos de "
                     "distribuidores. Laboratório parceiro para análise da água. Oficina de hidráulica e de motores a diesel em Porto Velho para a sonda e o "
                     "compressor.",
        papel_socios="Um sócio em meio período como gestor geral e comercial: orçamentos, visitas, equipe e processos de licença. Um sócio um dia por semana no "
                     "financeiro e na precificação. Os advogados do grupo redigem o contrato de perfuração (o que é pago por metro e o que é garantia) e "
                     "acompanham o licenciamento. A responsabilidade técnica pede geólogo ou engenheiro de minas: o caso supõe que nenhum sócio tem essa atribuição.",
        especialistas="Sondador com experiência comprovada (R$ 4.000, três vezes a média do setor), contratado antes da compra para ajudar a escolher a máquina. "
                      "Geólogo responsável técnico terceirizado (R$ 5.000 por mês) para a locação do poço, o teste de bombeamento e os processos na SEDAM. Um "
                      "dos ajudantes é instalador de bombas (R$ 2.600) e faz as manutenções com o motorista.",
        complexidade="Alta para o porte. Tudo depende de uma máquina usada e de uma pessoa: se a sonda quebra ou o sondador sai, a receita para e os custos fixos "
                     "continuam. Poço seco ou desmoronado é refeito por conta da empresa. Na chuva o caminhão não entra em muitos sítios.",
    ),
    pessoal=[
        ("Sondador (operador da sonda)", 1, 4000, 2, "Dossiê (não verificado): R$ 4.000; a média da classe de atividade é R$ 1.307"),
        ("Instalador de bombas e ajudante de sondagem", 1, 2600, 2, "ESTIMATIVA: eletricista de instalações ganha de R$ 1.637 a R$ 2.964; faz as manutenções com o motorista"),
        ("Ajudante de sondagem", 1, 1850, 2, "Servente no cadastro de empregos formais (CAGED) de Rondônia: R$ 1.741; ESTIMATIVA com pequeno adicional"),
        ("Motorista do caminhão de apoio", 1, 2780, 2, "Cadastro de empregos formais (CAGED) de Rondônia, mar/2026: R$ 2.780"),
        ("Auxiliar administrativo", 1, 2000, 12, "ESTIMATIVA: até o mês 11 o sócio gestor e o sistema fazem a rotina"),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 0.5, 1, "Meio período: orçamentos, visitas, equipe e licenças"),
        ("Financeiro e precificação", 1, 6500, 0.2, 1, "Um dia por semana"),
    ],
    encargos=0.61, beneficio=500, encargo_prolabore=0.20,
    investimento=[
        ("Equipamentos e máquinas", "Sonda perfuratriz usada", "={sonda}", 0, 8, 0.30, "Dossiê: R$ 300 mil (anúncios MF Rural de R$ 110 mil a R$ 680 mil)"),
        ("Equipamentos e máquinas", "Compressor de ar usado", 35000, 0, 6, 0.20, "Anúncio MF Rural"),
        ("Equipamentos e máquinas", "Hastes, brocas, bomba de lama e ferramental", 70000, 0, 5, 0.20, "Dossiê (não verificado): R$ 100 mil com o estoque"),
        ("Equipamentos e máquinas", "Frete do Centro-Sul e revisão mecânica da sonda, do compressor e do caminhão", 45000, 0, 8, 0.0, "ESTIMATIVA: parte dos R$ 130 mil de frete, licenças e giro do dossiê"),
        ("Equipamentos e máquinas", "Kit de manutenção de poços (compressor pequeno, tripé com guincho, bomba de limpeza)", 25000, 9, 5, 0.20, "ESTIMATIVA"),
        ("Veículos", "Caminhão de apoio usado (hastes, tubos e água)", 200000, 0, 5, 0.40, "Dossiê (não verificado)"),
        ("Veículos", "Picape leve seminova para visitas, orçamentos e manutenções", 95000, 0, 5, 0.40, "ESTIMATIVA: R$ 95 mil (zero km custa R$ 128 mil nos parâmetros do estudo)"),
        ("Estoque inicial", "Tubos de revestimento, filtros, bentonita, bombas e cabos", 30000, 0, 0, 0.8, "Dossiê (não verificado)"),
        ("Instalações e obras", "Adequação do pátio (cerca, cobertura e escritório)", 15000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Site, sistema de orçamentos e ordens de serviço, cadastro de poços", 10000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, registro no CREA-RO, cadastro na SEDAM, treinamentos de segurança", 18000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Identidade, placas de obra, anúncios e visitas de prospecção", 15000, 0, 0, 0.0, "ESTIMATIVA"),
    ],
    giro=480000, contingencia_pct=0.10, fin_pct=0.6,
    mvp=dict(valor=280000, texto="Versão sem sonda: picape, kit de manutenção, estoque de bombas, geólogo e técnico por 6 meses. Vende manutenção, licenciamento e "
                               "poços perfurados por terceiros. Testa o preço privado e o ritmo de vendas antes de imobilizar R$ 830 mil. Só comprar a sonda se o "
                               "teste mostrar algo como 10 poços por mês a R$ 350 por metro ou 12 poços a R$ 300: é onde o investimento começa a se pagar."),
    drivers=[
        ("pocos_mes", "Poços novos por mês na maturidade", "poços", 7, "Dossiê usa 8 como referência e mostra que com 5 o resultado some; o caso usa 7, pouco acima do meio da faixa", "idx", True),
        ("prof", "Profundidade média do poço", "metros", 50, "Edital da Assembleia Legislativa em Porto Velho: 50 m; nos distritos: 100 m", "int"),
        ("preco_m", "Preço por metro perfurado e revestido", "R$/metro", 230.0, "Atas estaduais de 2025: R$ 195 e R$ 260; distritos: R$ 410. Preço privado local não confirmado. VALIDAR", "brl2", True),
        ("bomba", "Bomba submersa instalada, por poço", "R$", 4500, "Dossiê (não verificado)", "brl"),
        ("regul", "Licenciamento, outorga e teste de bombeamento, por poço", "R$", 2000, "TRT-14, 2025: teste de bombeamento com geólogo por R$ 2.000", "brl"),
        ("manut_mes", "Manutenções por mês (limpeza e troca de bomba)", "serviços", 16, "Dossiê usa 20 (não verificado); ESTIMATIVA: 16", "int"),
        ("manut_preco", "Preço médio da manutenção", "R$", 900, "Dossiê (não verificado)", "brl"),
        ("mat_pct", "Materiais (% da receita)", "%", 0.37, "Dossiê (não verificado): tubos, filtros, bentonita, bomba e cabos", "pct", True),
        ("litros_m", "Diesel por metro perfurado", "litros", 5, "Dossiê: 2.000 litros para 400 m", "num"),
        ("diesel", "Preço do diesel S10 em Porto Velho", "R$/litro", 7.50, "Parâmetros do estudo: R$ 7,25 a R$ 7,80 (agência do petróleo, ANP)", "brl2"),
        ("sonda", "Preço da sonda perfuratriz usada", "R$", 300000, "Dossiê: anúncios de R$ 110 mil a R$ 680 mil", "brl"),
        ("metros", "Metros perfurados por mês (derivado)", "metros", "={pocos_mes}*{prof}", "", "int"),
        ("ticket", "Receita por poço completo (derivado)", "R$", "={prof}*{preco_m}+{bomba}+{regul}", "Perfuração + bomba + licenciamento", "brl"),
    ],
    receitas=[
        ("Perfuração e revestimento de poços", "metros/mês", "={metros}", "={preco_m}"),
        ("Bomba submersa instalada", "poços/mês", "={pocos_mes}", "={bomba}"),
        ("Licenciamento, outorga e teste de bombeamento", "poços/mês", "={pocos_mes}", "={regul}"),
        ("Manutenção de poços (limpeza e troca de bomba)", "serviços/mês", "={manut_mes}", "={manut_preco}"),
    ],
    cvar=[
        ("Materiais: tubos de revestimento, filtros, bentonita, bombas e cabos", "rec", "={mat_pct}", 1, "Dossiê (não verificado): 37% da receita"),
        ("Diesel da sonda, do compressor e do caminhão", "vol1", "={litros_m}*{diesel}", 0, "Dossiê: 5 litros por metro a R$ 7,50"),
        ("Desgaste de brocas, hastes e peças da sonda", "vol1", 10, 0, "Dossiê: manutenção de R$ 8 mil por mês com 400 m; metade tratada como variável"),
        ("Poço refeito por conta da empresa (seco ou desmoronado)", "rec1", 0.03, 0, "ESTIMATIVA: 1 poço refeito a cada 20, ao custo de materiais e diesel (cerca de 60% do preço)"),
        ("Comissão por indicação (lojas de bombas, pedreiros, eletricistas)", "rec", 0.02, 0, "ESTIMATIVA"),
        ("Taxas de cartão e inadimplência", "rec", 0.015, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel do pátio (800 m² de terreno e 100 m² cobertos)", 3200, 1, "Parâmetros do estudo: terreno a R$ 2,50 e galpão a R$ 12 por m²"),
        ("Geólogo responsável técnico (terceirizado)", 5000, 2, "Dossiê (não verificado)"),
        ("Manutenção fixa da sonda, do compressor e dos veículos", 4000, 3, "Dossiê: R$ 8 mil por mês; metade fixa"),
        ("Contabilidade, software de gestão e telefonia", 2500, 1, "ESTIMATIVA"),
        ("Marketing (anúncios de busca, placas nas obras, rádio)", 2500, 2, "ESTIMATIVA"),
        ("Seguros (caminhão, picape e responsabilidade civil)", 1500, 2, "ESTIMATIVA: cerca de 4% do valor dos veículos ao ano"),
        ("Combustível da picape (visitas, orçamentos e manutenções)", 1500, 2, "ESTIMATIVA: 2.000 km por mês, 10 km por litro, gasolina a R$ 7,40"),
        ("Licenças anuais, anuidade do conselho e treinamentos de segurança", 700, 1, "ESTIMATIVA"),
        ("Energia, água e internet do pátio", 600, 1, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=4, aliq_excesso=0.17,
                  nota="Perfuração de poços é obra de engenharia: Simples Nacional, Anexo IV, com contribuição patronal fora da guia (encargos de 61% e 20% sobre o "
                       "pró-labore). Com R$ 1,7 milhão por ano a alíquota efetiva fica perto de 11,6%, acima dos 9% usados na conta do dossiê."),
    ncg=dict(pmr=15, pme=30, pmp=20, nota="Famílias pagam entrada e cartão; empresas e condomínios em até 30 dias: média de 15 dias. Tubos e peças vêm do Centro-Sul: "
                                          "30 dias de estoque."),
    maturacao=dict(inicio=3, meses=18, nivel_inicial=0.15, crescimento=(1.0, 1.0, 1.0),
                   nota="Meses 1 e 2: compra, frete e revisão da sonda, registro no conselho e contratação da equipe. Primeiro poço pago no mês 3, com 1 poço por "
                        "mês, e 18 meses até 7 poços. Sem crescimento nos anos 3 a 5: o volume fica no meio da faixa do dossiê (5 a 8 poços) e nenhuma equipe extra "
                        "foi programada. Sazonalidade é ESTIMATIVA: "
                        "menos obra na chuva (dezembro a abril) e pico no fim da estiagem (agosto a outubro), quando o poço raso seca."),
    sazonalidade=[0.85, 0.85, 0.85, 0.90, 1.00, 1.05, 1.10, 1.15, 1.15, 1.15, 1.05, 0.90],
    cenarios=dict(
        P=dict(vol=0.72, preco=0.90, cvar=1.08, fixo=1.06, capex=1.15, atraso=3, dur=1.3),
        O=dict(vol=1.15, preco=1.08, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Demanda provável, mas preço privado não confirmado e concorrência informal. O pessimista equivale a 5 poços por mês (o piso citado no "
                      "dossiê) a R$ 207 por metro, perto da ata mais barata (R$ 195), com sonda usada 15% mais cara para pôr em ordem e 3 meses de atraso. O "
                      "otimista equivale a 8 poços por mês (a referência do dossiê) a R$ 248 por metro, abaixo da ata de R$ 260.",
    ),
    implantacao=dict(
        etapas="Antes de comprar a sonda: 3 cotações de preço privado e alguns meses vendendo poços com perfuração terceirizada (ver MVP). Mês 0: abrir a empresa, "
               "registrar no CREA-RO, contratar geólogo e sondador, inspecionar e comprar sonda, compressor e caminhão no Centro-Sul. Meses 1 e 2: frete, revisão, "
               "pátio, treinamento e poço de teste. Mês 3: primeiros poços pagos. Mês 9: kit de manutenção de poços. Mês 12: auxiliar administrativo.",
        prazo="Cerca de 90 dias entre a decisão e o primeiro poço pago; o prazo real do licenciamento de cada poço na SEDAM não foi levantado. O plano pede "
              "R$ 1,4 milhão: R$ 833 mil em bens e pré-operacional, R$ 83 mil de contingência e R$ 480 mil de giro para 24 meses. O caso supõe R$ 462 mil "
              "financiados pelo FNO (fundo constitucional do Norte, operado pelo Banco da Amazônia) e R$ 934 mil dos sócios. Como a operação não gera caixa, as "
              "parcelas e o prejuízo dos anos 3 a 5 pedem mais R$ 430 mil dos sócios. Crédito de fomento para máquina usada não é garantido.",
        primeiros_clientes="Condomínios e empresas de bairros sem rede, com proposta de poço licenciado e garantia por escrito. Lojas de bombas e de material de "
                           "construção, pedreiros e eletricistas, com comissão de 2% por indicação. Anúncios de busca e placas nas obras. Famílias com poço raso "
                           "que seca entre agosto e outubro: campanha no fim da estiagem.",
        parcerias="Lojas de bombas e material hidráulico, construtoras, loteadoras, administradoras de condomínios, sindicato rural e laboratório de análise de "
                  "água. Perfuradores locais para terceirizar poços no início e nos picos.",
        mvp="Versão sem sonda, R$ 280 mil: picape, kit de manutenção, estoque de bombas, geólogo e técnico por 6 meses, vendendo manutenção, licenciamento e poços "
            "perfurados por terceiros. Pelo caso-base a compra da sonda não se paga: o empate operacional só vem perto de 8 poços por mês e o custo de capital "
            "pede algo como 10 poços a R$ 350 por metro. Recomendação: não passar do MVP, salvo se o teste mostrar esse volume e esse preço.",
    ),
    riscos=[
        ("Vendas abaixo do ponto de equilíbrio (perto de 8 poços por mês, contra 7 do caso-base)", "Testar a demanda sem sonda (MVP) antes de comprar; definir meta de "
                                                                                                 "parada; só contratar o auxiliar administrativo quando a receita pedir"),
        ("Banco não financia máquina usada ou exige garantia pessoal dos sócios", "Consultar o Banco da Amazônia antes de comprar; sem crédito o capital próprio sobe "
                                                                                  "para R$ 1,34 milhão, acima do que o grupo tem: mais um motivo para não passar do MVP"),
        ("Preço privado abaixo de R$ 230 por metro por causa dos informais", "Três cotações por item antes de decidir; vender poço licenciado e com garantia a "
                                                                             "condomínios, empresas e fazendas, onde a licença pesa"),
        ("Dependência de um único sondador experiente", "Salário três vezes acima da média do setor; treinar um ajudante como segundo operador; manter contato com "
                                                        "sondadores do Centro-Sul"),
        ("Sonda usada quebra e a receita para (peças vêm do Centro-Sul)", "Inspeção mecânica antes da compra, revisão na chegada, estoque de peças críticas, "
                                                                          "contingência de 10% e perfurador parceiro para cobrir obras já vendidas"),
        ("Poço seco ou desmoronado, refeito por conta da empresa", "Locação do poço pelo geólogo, contrato que separa metro perfurado de garantia de vazão e provisão "
                                                                   "de 3% da receita de perfuração"),
        ("Rede pública chega e a lei obriga a ligação", "O leilão vazio de 2026 adia a expansão para 2029-2030; priorizar área rural, distritos e empresas que usam "
                                                        "muito volume"),
        ("Chuva de novembro a abril impede o acesso a sítios e fazendas", "Concentrar poços urbanos e manutenções na chuva e poços rurais na seca"),
        ("Acidente com a sonda ou com eletricidade na instalação da bomba", "Treinamentos obrigatórios, equipamento de proteção, seguro de responsabilidade civil e "
                                                                            "de vida"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=4, logistica=3, tecnologia=4, nota="Cada poço tem três licenças e outorga, com geólogo responsável; sonda e caminhão em estrada de "
                                                                       "terra; técnica que depende do sondador."),
        risco=dict(mercado=3, preco=4, regulatorio=3, execucao=4, concentracao=2,
                   nota="Demanda estrutural e pulverizada, mas preço privado não confirmado, concorrência informal e operação presa a uma máquina e a uma pessoa."),
        escalabilidade=dict(replicabilidade=2, mercado=3, independencia=2,
                            nota="Cada nova sonda pede cerca de R$ 650 mil e outro sondador; o norte de Rondônia tem 157.673 domicílios com poço."),
        aderencia=dict(engenharia=3, juridico=3, financas=3, dados_ia=2, gestao=3,
                       nota="Contratos, licenciamento e controle de custo por poço ajudam, mas não substituem o sondador nem o geólogo."),
    ),
)
