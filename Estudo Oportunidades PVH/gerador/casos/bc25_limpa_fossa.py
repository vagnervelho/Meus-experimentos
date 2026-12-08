# -*- coding: utf-8 -*-
"""BC25 — Limpa-fossa, desentupidora e banheiros químicos. Dossiê: pesquisa/06_saneamento_construcao_locacao.md, seção 2."""

CASO = dict(
    cod="BC25", aba="BC25_Limpa_Fossa",
    nome="Limpa-fossa, hidrojato e banheiros químicos (1 caminhão, crescendo para 2, e 60 cabines)",
    segmento="Saneamento e meio ambiente",
    resumo="Esgotamento de fossas, hidrojato e banheiros químicos com destino licenciado. Não atrativo no preço do dossiê: pede R$ 2,0 milhões e não paga o custo do capital.",
    descricao=dict(
        modelo="A empresa cobra por viagem de caminhão a vácuo para esgotar fossas e caixas de gordura (R$ 450 no caso-base), por serviço de desentupimento com "
               "hidrojato (R$ 450) e por mês de aluguel de banheiro químico com limpeza semanal (R$ 450 por cabine). O lodo vai para destino licenciado, e é isso que "
               "o cliente formal paga. Cada caminhão, com motorista e ajudante, faz 3,5 viagens por dia no caso-base. O ganho depende de manter os caminhões rodando: "
               "com menos de 3 viagens por dia o caminhão não ajuda a pagar os custos fixos. No caso-base a operação só empata depois do pró-labore e não devolve o capital.",
        problema="Em Porto Velho, 73,9% dos domicílios usam fossa e só 23,0% estão ligados à rede de esgoto (Censo 2022). Fossa cheia transborda, cheira e contamina o "
                 "poço do vizinho. Restaurantes, condomínios, hospitais e indústrias de alimentos precisam esgotar caixas de gordura e provar à fiscalização para onde "
                 "foi o resíduo. Obras e eventos precisam de banheiros químicos. A pesquisa não achou onde o caminhão descarrega legalmente na cidade.",
        publico="112.233 domicílios com fossa (54.724 sépticas e 57.509 rudimentares). Clientes empresariais (IBGE, 2024): 833 restaurantes, 369 condomínios, "
                "55 hospitais, 96 hotéis e 197 indústrias de alimentos. Construtoras (431 empresas de edifícios), organizadores de eventos e órgãos públicos alugam "
                "banheiros químicos. Prefeituras do interior de Rondônia licitam o serviço de limpa-fossa.",
        produtos="Esgotamento de fossa e de caixa de gordura com caminhão de 8 a 10 m³ (R$ 450 por viagem, com comprovante do destino do resíduo). Desentupimento de "
                 "redes e tubulações com hidrojato (R$ 450 por serviço). Locação de banheiro químico para obra, com limpeza semanal (R$ 450 por mês), e para eventos "
                 "(por diária). Contrato de limpeza periódica para condomínios e restaurantes.",
        diferenciais="A barreira do setor é a licença ambiental e o destino legal do lodo. O grupo tem advogado e engenheiro para conduzir o licenciamento e operar uma "
                     "unidade própria de recepção. Comprovante digital de cada carga, rastreamento dos caminhões e preço fechado por contrato atendem o cliente formal, "
                     "que o informal não consegue atender. Rotas e anúncios medidos por dados reduzem a ociosidade do caminhão.",
        expansao="Terceiro caminhão (R$ 380 mil) quando os dois primeiros passarem de 4 viagens por dia. Cobrar de outros limpa-fossas pela recepção do lodo na unidade "
                 "licenciada. Atender prefeituras e indústrias no eixo da BR-364 (Candeias do Jamari, Itapuã do Oeste, Ariquemes). Caçambas de entulho como linha "
                 "complementar para o mesmo cliente de obra: o dossiê avalia a caçamba como fraca sozinha e sem preço local confirmado.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho é a última capital em saneamento, com 12,18% do esgoto tratado (dado de 2023). O leilão da concessão de água e esgoto de Rondônia terminou "
                   "sem propostas em setembro de 2026, e a rede não deve crescer de forma relevante antes de 2029 ou 2030 (estimativa do dossiê). A fossa continua "
                   "sendo a regra por muitos anos. O setor formal é pequeno: 6 empresas e 29 pessoas na atividade de esgoto (IBGE, 2024).",
        demanda="ESTIMATIVA do dossiê, com confiança baixa: fossa séptica esgotada a cada 2 anos e rudimentar a cada 5 anos dão 38.864 serviços por ano; com corte de "
                "50% para quem nunca limpa, 78 serviços por dia útil e R$ 8,7 milhões por ano a R$ 450. Contraprova pelo setor formal: cerca de 10 caminhões e "
                "R$ 4,8 milhões por ano. O caso assume 168 viagens por mês com 2 caminhões (7 por dia útil), perto de 9% dos serviços estimados, mais 42 cabines "
                "alugadas e 36 desentupimentos por mês.",
        clientes="Famílias chamam quando a fossa enche, escolhem por preço e rapidez e pagam à vista ou no cartão. Restaurantes, condomínios, hotéis e hospitais "
                 "compram rotina e comprovante de destino, com pagamento em 30 dias. Construtoras alugam cabines por mês durante a obra. Órgãos públicos compram por "
                 "pregão e ata de registro de preços e pagam em 30 a 60 dias.",
        concorrentes="Nenhum concorrente identificado pelo nome na pesquisa (confirmar em campo). O IBGE registra 6 empresas formais na atividade, com salário médio de "
                     "R$ 2.112, além de informais não contados. Em banheiros químicos, o Estado mantém ata de registro de preços e o Tribunal Regional Eleitoral "
                     "registrou R$ 150 por unidade em 2024. Competir com destino licenciado, comprovante e contrato; não disputar preço com quem despeja em qualquer lugar.",
        barreiras="Licença ambiental para coleta e transporte na Secretaria Municipal de Meio Ambiente (SEMA) e na Secretaria de Estado do Desenvolvimento Ambiental "
                  "(SEDAM). Destino licenciado para o lodo: a pesquisa não achou nenhum ponto de recepção em Porto Velho, nem custo e prazo para licenciar uma unidade "
                  "própria. Capital: um caminhão usado custa R$ 380 mil. Trabalho insalubre, com adicional na folha e treinamento de segurança.",
        riscos_comerciais="O preço por viagem em Porto Velho não foi confirmado: R$ 450 é hipótese do dossiê dentro de uma faixa nacional de R$ 380 a R$ 890. O informal "
                          "que despeja sem licença cobra menos. O caminhão só se paga com muitas viagens: com 2,5 por dia o resultado do caminhão quase zera. Uma nova "
                          "concessão de esgoto reduziria as fossas em 10 a 15 anos. No preço do dossiê o ponto de equilíbrio fica em 92% da receita madura e o caso não paga o custo do capital.",
    ),
    fontes=[
        ("IBGE, Censo 2022: 112.233 domicílios com fossa em Porto Velho (73,9%), sendo 54.724 sépticas e 57.509 rudimentares; 23,0% ligados à rede (arquivo local do estudo)",
         "", "alta"),
        ("IBGE, cadastro de empresas 2024: 6 empresas e 29 pessoas na atividade de esgoto em Porto Velho, salário médio de R$ 2.112 (arquivo local do estudo)",
         "", "alta"),
        ("Portal Amazônia: Porto Velho em último lugar entre as capitais em saneamento, com 12,18% do esgoto tratado (dado de 2023)",
         "https://portalamazonia.com/rondonia/porto-velho-saneamento-basico/", "média"),
        ("NeoFeed: leilão da concessão de água e esgoto de Rondônia (R$ 8,47 bilhões, 35 anos) terminou sem propostas em setembro de 2026",
         "https://neofeed.com.br/economia/exclusivo-leilao-de-saneamento-em-rondonia-fica-sem-propostas-e-nao-e-um-caso-isolado/", "média"),
        ("Cronoshare: esgotamento de fossa no Brasil custa de R$ 380 a R$ 890 por serviço (sem data; nenhum preço de Porto Velho foi encontrado)",
         "https://cronoshare.com.br/quanto-custa/esvaziar-fossa-septica", "baixa"),
        ("MF Rural: caminhões limpa-fossa usados anunciados de R$ 229 mil a R$ 630 mil (preço pedido, 2026)",
         "https://www.mfrural.com.br/busca/limpa-fossa", "média"),
        ("Prefeituras de Rondônia licitaram limpa-fossa em 2026: Monte Negro (caminhão de 15 m³, R$ 239.621 estimados) e Vilhena (R$ 50.050), sem preço unitário (link de uma das licitações)",
         "https://alertalicitacao.com.br/!licitacao/PNCP-63761985000198-1-000050-2026", "média"),
        ("Tribunal Regional Eleitoral de Rondônia, ata de registro de preços 10/2024: banheiro químico a R$ 150 por unidade, entrega em Porto Velho (período não informado)",
         "https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/atas-de-registro-de-precos/arquivos/tre-ro-arp-10-2024-loc-maq-pdf", "baixa"),
        ("Prefeitura de Manaus: requisitos da licença ambiental para coleta e transporte de esgoto por limpa-fossa (referência; não há roteiro de Porto Velho)",
         "https://www.manaus.am.gov.br/semmas/wp-content/uploads/sites/26/2023/07/COLETA-E-TRANSPORTE-RODOVIARIO-DE-ESGOTO-SANITARIO-com-numero-de-veiculos-inferior-a-20-_-LIMPA-FOSSA-REQUISITOS.pdf", "média"),
        ("Dossiê de pesquisa do estudo (06, seção 2): conta por caminhão, pacote de R$ 980 mil e lacunas (destino do lodo e preço local)", "", "média"),
    ],
    operacao=dict(
        estrutura="Pátio alugado de 1.000 m² com 80 m² cobertos (R$ 3.400 por mês) para caminhões, cabines e lavagem, com piso e caixa separadora. Unidade de "
                  "recepção e secagem do lodo em área rural arrendada, fora do perímetro urbano. Sem loja: o cliente chama por telefone, mensagem e anúncio na internet.",
        equipamentos="Um caminhão a vácuo usado de 8 a 10 m³ no início e o segundo no mês 16. Conjunto de hidrojato rebocável. Picape seminova com reboque para o "
                     "hidrojato e a entrega de cabines. 60 banheiros químicos comprados em três lotes de 20, conforme a ocupação. A sucção das cabines é feita pelo "
                     "próprio caminhão em rota semanal.",
        sistemas="Ordens de serviço no celular com foto e assinatura do cliente, comprovante digital de cada carga (origem, volume e destino), rastreador nos veículos "
                 "e rota diária. Dados ajudam de verdade em três pontos: custo por viagem e por bairro, lembrete automático da próxima limpeza de cada cliente e "
                 "medição do retorno dos anúncios.",
        fornecedores="Caminhão usado e hidrojato comprados no Centro-Sul (somar traslado e frete). Cabines e produtos químicos de fabricantes de fora do estado. "
                     "Diesel, pneus e oficina mecânica locais. Laboratório para análise do efluente da unidade de recepção. Nenhum fornecedor foi cotado na pesquisa.",
        papel_socios="Um sócio em tempo integral como gestor geral e comercial a partir do mês 4: equipe, rotas e contratos com condomínios, restaurantes e "
                     "construtoras. O engenheiro dedica um dia por semana ao licenciamento, à unidade de recepção e à responsabilidade técnica. Um sócio de direito "
                     "ou finanças dedica 15% do tempo a licenças, contratos, preço e custo por viagem. Os outros dois ficam livres para outro negócio.",
        especialistas="Engenheiro ambiental ou sanitarista para o projeto e o estudo ambiental da unidade de recepção (contratado por projeto, dentro do item de "
                      "licenças). Motoristas com habilitação para caminhão. Mecânico de bomba de vácuo sob demanda. Contador para confirmar o enquadramento tributário.",
        complexidade="Média para alta. A técnica é simples, mas o negócio depende de uma licença ambiental sem prazo conhecido, de um destino para o lodo e de manter "
                     "caminhões usados rodando. O trabalho é insalubre e a rotatividade tende a ser alta. Um despejo irregular feito por um motorista compromete a "
                     "licença e a imagem.",
    ),
    pessoal=[
        ("Motorista-operador do caminhão 1", 1, 3400, 4, "Parâmetros do estudo: motorista R$ 2.780 + adicional de insalubridade de R$ 648 (40% do salário mínimo)"),
        ("Ajudante do caminhão 1", 1, 2400, 4, "Servente R$ 1.741 + adicional de insalubridade"),
        ("Operador de hidrojato e motorista da picape", 1, 3400, 8, "Até o mês 7 a equipe do caminhão 1 cobre o hidrojato e as cabines"),
        ("Auxiliar de hidrojato e montador de cabines", 1, 2400, 8, ""),
        ("Atendente e programador de rotas", 1, 2200, 5, "ESTIMATIVA"),
        ("Motorista-operador e ajudante do caminhão 2", 2, 2900, 16, "Média de R$ 3.400 e R$ 2.400"),
        ("Auxiliar de pátio e folguista", 1, 2400, 19, "Cobre folgas e férias; limpa e conserta cabines"),
    ],
    socios=[
        ("Gestor geral e comercial", 1, 8000, 1.0, 4, "Tempo integral a partir do mês 4"),
        ("Engenheiro: licenciamento, unidade de recepção e responsabilidade técnica", 1, 9700, 0.2, 1, "Um dia por semana"),
        ("Jurídico e financeiro: licenças, contratos, preço e indicadores", 1, 7000, 0.15, 1, "15% do tempo; referência entre R$ 6.500 e R$ 8.000"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Veículos", "Caminhão limpa-fossa usado de 8 a 10 m³ (caminhão 1)", "={caminhao_preco}", 0, 5, 0.40, "Dossiê: R$ 380 mil; anúncios de R$ 229 mil a R$ 630 mil"),
        ("Veículos", "Traslado do Centro-Sul, revisão e documentação do caminhão 1", 15000, 0, 5, 0.0, "ESTIMATIVA: o dossiê não levantou frete"),
        ("Veículos", "Caminhão limpa-fossa usado (caminhão 2), com traslado", "={caminhao_preco}+15000", 16, 5, 0.50, "Só comprar se o caminhão 1 passar de 4 viagens por dia"),
        ("Veículos", "Picape seminova com reboque (hidrojato e entrega de cabines)", 110000, 0, 5, 0.40, "ESTIMATIVA: picape R$ 95 mil (nova custa R$ 127 mil) + reboque R$ 15 mil"),
        ("Equipamentos e máquinas", "Conjunto de hidrojato rebocável, com frete", 158000, 0, 7, 0.30, "Dossiê: R$ 150 mil (não verificado) + frete de R$ 8 mil (ESTIMATIVA)"),
        ("Equipamentos e máquinas", "Banheiros químicos, lote 1 (20 cabines)", "=20*{cabine_preco}", 0, 6, 0.25, "Dossiê: R$ 5.000 por cabine (não verificado) + frete"),
        ("Equipamentos e máquinas", "Banheiros químicos, lote 2 (20 cabines)", "=20*{cabine_preco}", 11, 6, 0.30, "Quando o lote 1 passar de 90% de ocupação"),
        ("Equipamentos e máquinas", "Banheiros químicos, lote 3 (20 cabines)", "=20*{cabine_preco}", 18, 6, 0.35, ""),
        ("Equipamentos e máquinas", "Mangotes, bomba reserva, lavadora e equipamento de proteção", 12000, 0, 5, 0.10, "ESTIMATIVA"),
        ("Instalações e obras", "Unidade própria de recepção e secagem do lodo em área arrendada (primeira etapa)", 120000, 0, 10, 0.0,
         "ESTIMATIVA sem base no dossiê, que não achou custo nem prazo. Cai a zero se houver receptor licenciado de terceiro"),
        ("Instalações e obras", "Pátio: cerca, piso de lavagem com caixa separadora e escritório em contêiner", 22000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Ordens de serviço, comprovante digital de carga, rastreadores e site", 12000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Licenças ambientais (coleta, transporte e unidade de recepção), projeto, estudo ambiental, taxas e abertura", 45000, 0, 0, 0.0,
         "ESTIMATIVA: o dossiê não achou o custo da licença"),
        ("Marketing de lançamento", "Identidade visual dos veículos, site, anúncios iniciais e material para empresas", 10000, 0, 0, 0.0, ""),
    ],
    giro=1080000, contingencia_pct=0.10, fin_pct=0.6,
    mvp=dict(valor=600000, texto="Um caminhão usado (R$ 380 mil), licença de transporte, pátio simples e giro de 6 meses, descarregando em receptor licenciado de "
                               "terceiro, se existir. Em 9 meses mede o preço por viagem e as viagens por dia. Sem receptor de terceiro, o teste exige a unidade "
                               "própria (mais R$ 165 mil com licenças) e deixa de ser pequeno. Custa cerca de R$ 600 mil."),
    drivers=[
        ("caminhoes", "Caminhões limpa-fossa na maturidade", "caminhões", 2, "Um no início e o segundo no mês 16; cada um com motorista e ajudante", "idx", True),
        ("viagens_dia", "Viagens por caminhão por dia", "viagens", 3.5, "Dossiê: referência de 4; com 2,5 o caminhão quase zera. O caso usa 3,5 para dar folga de chuva, quebra e ociosidade. VALIDAR", "num2", True),
        ("dias_mes", "Dias de operação por mês", "dias", 24, "Dossiê: 24 dias (segunda a sábado)", "int"),
        ("preco_viagem", "Preço por viagem de esgotamento", "R$/viagem", 450.0, "Dossiê: hipótese de R$ 450 (não verificada); faixa nacional de R$ 380 a R$ 890; nenhum preço local encontrado. VALIDAR", "brl2", True),
        ("hidro_serv", "Serviços de hidrojato por mês", "serviços", 36, "ESTIMATIVA: 1,5 por dia de operação", "int"),
        ("preco_hidro", "Preço por serviço de hidrojato", "R$/serviço", 450.0, "ESTIMATIVA: 36 × R$ 450 = R$ 16,2 mil por mês, abaixo dos R$ 20 mil do dossiê (não verificado)", "brl2"),
        ("cabines", "Banheiros químicos na maturidade", "cabines", 60, "Dossiê: 60 cabines; aqui compradas em 3 lotes de 20", "int"),
        ("ocupacao", "Ocupação média das cabines", "%", 0.70, "Dossiê: 70%", "pct", True),
        ("aluguel_cabine", "Aluguel mensal por cabine com limpeza semanal", "R$/mês", 450.0, "Dossiê: R$ 400 a R$ 600 em obra (não verificado); ata do Tribunal Regional Eleitoral a R$ 150 por unidade, sem período", "brl2"),
        ("litros_viagem", "Diesel por viagem", "L", 10, "Dossiê: 40 L por dia em 4 viagens", "num"),
        ("diesel", "Preço do diesel S10 em Porto Velho", "R$/L", 7.50, "Parâmetros do estudo (preço de bomba; faixa de R$ 7,25 a R$ 7,80)", "brl2"),
        ("caminhao_preco", "Preço de um caminhão limpa-fossa usado", "R$", 380000, "Dossiê: R$ 380 mil; novo custa de R$ 500 mil a R$ 580 mil", "brl"),
        ("cabine_preco", "Preço de uma cabine posta em Porto Velho", "R$", 5400, "Dossiê: R$ 5.000 (não verificado) + 8% de frete (ESTIMATIVA)", "brl"),
        ("viagens_mes", "Viagens por mês na maturidade (derivado)", "viagens", "={caminhoes}*{viagens_dia}*{dias_mes}", "", "int"),
        ("cabines_alugadas", "Cabines alugadas por mês (derivado)", "cabines", "={cabines}*{ocupacao}", "", "int"),
    ],
    receitas=[
        ("Esgotamento de fossas e caixas de gordura", "viagens/mês", "={viagens_mes}", "={preco_viagem}"),
        ("Desentupimento com hidrojato", "serviços/mês", "={hidro_serv}", "={preco_hidro}"),
        ("Locação de banheiros químicos", "cabines/mês", "={cabines_alugadas}", "={aluguel_cabine}"),
    ],
    cvar=[
        ("Diesel do caminhão limpa-fossa", "vol1", "={litros_viagem}*{diesel}", 0, "Dossiê: 10 L por viagem a R$ 7,50"),
        ("Manutenção do caminhão e da bomba de vácuo", "vol1", 36, 0, "Dossiê: R$ 3 mil por caminhão por mês (não verificado) ÷ 84 viagens"),
        ("Operação da unidade de recepção e destino do lodo seco", "vol1", 25, 0, "Dossiê: R$ 40 por viagem (não verificado); aqui R$ 25 variáveis, mais arrendamento e análises nos custos fixos"),
        ("Diesel, bicos e mangueiras do hidrojato", "rec2", 0.18, 0, "ESTIMATIVA"),
        ("Limpeza semanal, produtos químicos, papel e entrega das cabines", "rec3", 0.20, 0, "ESTIMATIVA: 4 visitas por mês a R$ 22 cada"),
        ("Taxa de cartão e inadimplência", "rec", 0.02, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel do pátio (1.000 m² de terreno e 80 m² cobertos)", 3400, 1, "Parâmetros do estudo: terreno a R$ 2,50 e galpão a R$ 12 por m²"),
        ("Arrendamento da área da unidade de recepção do lodo", 1000, 1, "ESTIMATIVA"),
        ("Análises do efluente, relatórios e taxas ambientais", 1200, 5, "ESTIMATIVA"),
        ("Seguros (caminhão 1, picape e responsabilidade civil ambiental) e licenciamento dos veículos", 2200, 1, "Dossiê: R$ 1,5 mil por caminhão com licenças"),
        ("Seguro e licenciamento do caminhão 2", 1300, 16, ""),
        ("Anúncios na internet e prospecção", 3000, 4, "Dossiê: R$ 2 mil por caminhão"),
        ("Contabilidade, software de ordens, rastreadores e telefonia", 2300, 1, "ESTIMATIVA"),
        ("Energia, água e internet do pátio", 700, 1, ""),
        ("Equipamentos de proteção, uniformes, vacinas, exames e treinamentos", 900, 4, "ESTIMATIVA"),
        ("Manutenção da picape, dos reboques e conserto de cabines", 1000, 5, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=3, aliq_excesso=0.17,
                  nota="Simples Nacional, Anexo III (serviços). Com receita perto de R$ 1,3 milhão por ano a alíquota efetiva fica perto de 13%; a conta do dossiê usou 8%. "
                       "ESTIMATIVA a confirmar com contador: se o esgotamento for tratado como limpeza (Anexo IV), os encargos da folha sobem de 36% para 61%."),
    ncg=dict(pmr=20, pme=0, pmp=10, nota="Residências pagam à vista ou no cartão; empresas e obras em 30 dias; órgãos públicos em 30 a 60 dias. Sem estoque relevante."),
    maturacao=dict(inicio=5, meses=18, nivel_inicial=0.12, crescimento=(1.05, 1.10, 1.14),
                   nota="Meses 1 a 4: licença ambiental, unidade de recepção, caminhão e equipe (prazo da licença não confirmado). Vendas no mês 5. 18 meses até 2 caminhões "
                        "com 3,5 viagens por dia e 42 cabines alugadas. Nos anos 3 a 5 o volume sobe até 4 viagens por dia e 80% de ocupação das cabines, sem novo investimento."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.72, preco=0.90, cvar=1.08, fixo=1.06, capex=1.15, atraso=4, dur=1.3),
        O=dict(vol=1.20, preco=1.07, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="O preço local e o destino do lodo não foram confirmados. O pessimista usa R$ 405 por viagem, 72% do volume (2,5 viagens por dia por caminhão), "
                      "custos 6% a 8% maiores, investimento 15% maior (unidade de recepção mais cara) e 4 meses de atraso na licença. O otimista usa R$ 482 e "
                      "4,2 viagens por dia, ainda dentro da capacidade dos caminhões. Mesmo no otimista o valor presente líquido fica negativo.",
    ),
    implantacao=dict(
        etapas="O plano completo não cabe no R$ 1 milhão do grupo: pede R$ 1,61 milhão de capital próprio mesmo com R$ 562 mil financiados (60% dos equipamentos, "
               "pelo Fundo Constitucional de Financiamento do Norte, se o banco aceitar caminhão usado). Os R$ 609 mil que faltam viriam de um novo sócio, e o caixa "
               "do negócio não paga as parcelas. Por isso, antes de qualquer compra: consultar os órgãos ambientais do município (SEMA) e do estado (SEDAM) e a "
               "companhia estadual de saneamento (CAERD) sobre o destino legal do lodo e cotar preço com 3 empresas e 20 clientes. Se avançar: meses 1 a 4, "
               "licenças, unidade de recepção, caminhão, hidrojato e 20 cabines; mês 5, primeiras viagens; mês 16, segundo caminhão, só se o primeiro passar de "
               "4 viagens por dia.",
        prazo="Quatro meses entre a decisão e a primeira nota fiscal no caso-base. O prazo real depende da licença ambiental, que a pesquisa não conseguiu medir: o "
              "cenário pessimista soma mais 4 meses. Leitura do resultado: com R$ 450 por viagem e 3,5 viagens por dia o negócio não paga o custo do capital em "
              "nenhum cenário, nem no otimista. O valor presente líquido do caso-base é negativo em R$ 1,4 milhão e o investimento não volta em 5 anos.",
        primeiros_clientes="Anúncios de busca na internet e ficha no mapa para a chamada residencial, que enche o caminhão mais rápido. Visita a 100 restaurantes, "
                           "condomínios e hotéis com oferta de limpeza periódica da caixa de gordura com comprovante de destino. Visita às construtoras com obra em "
                           "andamento para as cabines. Cadastro nos portais de compras públicas para atas de banheiros químicos e de limpa-fossa de prefeituras vizinhas.",
        parcerias="Administradoras de condomínios, desentupidoras pequenas sem caminhão a vácuo, construtoras, produtores de eventos e outros limpa-fossas que precisem "
                  "de destino licenciado para o lodo (a receita de recepção de terceiros não está no caso).",
        mvp="Um caminhão usado, licença de transporte, pátio simples e giro de 6 meses: cerca de R$ 600 mil, descarregando em receptor licenciado de terceiro, se "
            "existir. Em 9 meses mede preço e viagens por dia. Não ampliar se o preço medido ficar perto de R$ 450: nas simulações do estudo, mesmo R$ 700 por "
            "viagem rende perto de 14% ao ano, abaixo do custo de capital. O teste só faz sentido se as cotações iniciais indicarem preço bem acima da hipótese "
            "do dossiê.",
    ),
    riscos=[
        ("O plano pede R$ 1,61 milhão de capital próprio, acima do R$ 1 milhão do grupo, e o caixa não paga o financiamento",
         "Não iniciar o plano completo; testar com um caminhão e só ampliar se o preço e as viagens medidos em campo ficarem muito acima do caso-base"),
        ("Não existir destino licenciado para o lodo em Porto Velho", "Resolver antes de comprar o caminhão: consulta formal aos órgãos ambientais do município e do estado e à companhia estadual de saneamento; se não houver "
                                                                      "receptor, licenciar a unidade própria e só então investir"),
        ("Preço local abaixo de R$ 450 por viagem ou menos de 3 viagens por dia por caminhão", "Cotar com 3 empresas e 20 clientes antes de abrir; começar com um "
                                                                                              "caminhão; contratos periódicos com empresas para dar base de viagens"),
        ("Concorrente informal que despeja sem licença cobra menos", "Vender para quem precisa de comprovante (restaurantes, condomínios, hospitais, obras e órgãos "
                                                                     "públicos); não entrar em guerra de preço na chamada residencial"),
        ("Licença ambiental demora mais que 4 meses", "Não contratar equipe nem comprar cabines antes do protocolo aceito; advogado e engenheiro do grupo acompanham o processo"),
        ("Quebra do caminhão usado ou da bomba de vácuo para a operação", "Revisão completa na compra, reserva de R$ 36 por viagem para manutenção, bomba reserva e "
                                                                          "oficina definida; o segundo caminhão reduz a dependência"),
        ("Despejo irregular ou acidente com funcionário", "Rastreador, comprovante de cada carga conferido na entrada da unidade, treinamento, equipamento de proteção, "
                                                          "vacinação e seguro de responsabilidade civil ambiental"),
        ("Enquadramento tributário como limpeza (Anexo IV), com encargos de 61% sobre a folha", "Consulta ao contador antes de abrir; o caso já inclui adicional de "
                                                                                               "insalubridade para a equipe de campo"),
        ("Nova concessão de esgoto reduz o número de fossas", "Efeito em 10 a 15 anos; no curto prazo as obras de rede aumentam a procura por hidrojato e cabines"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=4, logistica=3, tecnologia=2, nota="Licença ambiental e destino do lodo sem prazo nem custo conhecidos; frota pequena; técnica simples."),
        risco=dict(mercado=3, preco=4, regulatorio=4, execucao=3, concentracao=2,
                   nota="Demanda ampla e pulverizada, mas preço local não confirmado, concorrência informal e licença incerta."),
        escalabilidade=dict(replicabilidade=3, mercado=3, independencia=3,
                            nota="Cresce por caminhão (R$ 380 mil cada) e pode atender o eixo da BR-364; depende de licença e de motoristas confiáveis."),
        aderencia=dict(engenharia=4, juridico=4, financas=3, dados_ia=2, gestao=4,
                       nota="Advogado e engenheiro ajudam na barreira (licenciamento); dados ajudam em rota e custo por viagem, mas não mudam a economia do caminhão."),
    ),
)
