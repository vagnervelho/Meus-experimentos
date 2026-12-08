# -*- coding: utf-8 -*-
"""BC32: Portaria remota e segurança eletrônica para condomínios. Dossiê: pesquisa/07_sst_treinamento_seguranca.md, seção 4."""

CASO = dict(
    cod="BC32", aba="BC32_Portaria_Remota",
    nome="Portaria remota e segurança eletrônica para condomínios (central 24 horas, 20 condomínios crescendo para 26)",
    segmento="Segurança e facilities",
    resumo="Central 24 horas que troca a portaria presencial de condomínios por atendimento remoto, com comodato. No caso-base NÃO paga o custo de capital.",
    indicadores=dict(
        leitura="No cenário base o negócio NÃO paga o custo de capital: retorno real (TIR) negativo de 19,1% ao ano, contra taxa mínima de 19,7%, e valor "
                "presente líquido (VPL) negativo em R$ 1,26 milhão. O investimento total é de R$ 1,94 milhão: R$ 900 mil em kits de comodato e cerca de "
                "R$ 530 mil de prejuízo operacional nos dois primeiros anos, porque a central 24 horas tem equipe mínima e a venda por assembleia é lenta. "
                "O resultado operacional só fica positivo no ano 3 (R$ 159 mil) e chega a R$ 376 mil no ano 5, com 26 condomínios. Nenhuma premissa isolada "
                "muda o quadro: 10% a mais de preço melhora o VPL em R$ 275 mil. Só mudaria com o condomínio comprando o equipamento ou com bem mais "
                "condomínios por operador.",
    ),
    descricao=dict(
        modelo="O condomínio paga uma mensalidade (R$ 6.000 no caso-base) para trocar os porteiros por uma central 24 horas em Porto Velho. A central abre portões, "
               "atende visitantes e entregadores por vídeo e aciona o síndico ou a polícia. A empresa instala câmeras, leitores faciais, leitura de placas e nobreak "
               "em comodato: o equipamento é dela e fica emprestado ao cliente (R$ 45 mil por condomínio). Cada posição de operador atende 10 condomínios. "
               "Alarmes e câmeras de pequenos clientes usam a mesma central.",
        problema="A portaria presencial 24 horas custa cerca de R$ 15,1 mil por mês em Porto Velho (ESTIMATIVA do dossiê: 4,5 porteiros com encargos, adicional "
                 "noturno e benefícios). É a maior despesa de um condomínio pequeno ou médio, e ainda traz faltas, férias e ações trabalhistas. A portaria remota "
                 "promete cortar essa conta em cerca de 60% e registrar todo acesso em vídeo.",
        publico="Condomínios pequenos e médios com portaria 24 horas (o caso de referência do dossiê tem 60 apartamentos). Porto Velho tem 369 condomínios com CNPJ, "
                "24.589 apartamentos e 9.556 casas em vila ou condomínio (IBGE). Ninguém mediu quantos têm portaria 24 horas: o dossiê estima de 100 a 250. "
                "A decisão passa pelo síndico, pela administradora (52 na cidade) e por assembleia.",
        produtos="Portaria remota 24 horas com equipamentos em comodato (R$ 6.000 por mês; faixa do dossiê de R$ 4.500 a R$ 8.500). Monitoramento de alarmes e câmeras "
                 "para condomínios sem porteiro e comércios (R$ 130 por ponto por mês, com equipamento comprado pelo cliente). Fora da conta: rastreamento de "
                 "veículos, que o dossiê avaliou como fraco, e venda avulsa de equipamentos.",
        diferenciais="Tecnologia e dados: reconhecimento facial, leitura de placas e vídeo analítico para o morador entrar sem falar com o operador. É isso que define "
                     "quantos condomínios cada posição atende. Advogados para a autorização da Polícia Federal, os contratos de comodato, as assembleias e a Lei "
                     "Geral de Proteção de Dados (LGPD). Preço calculado pelo tráfego de cada condomínio. O dossiê só achou um operador local que anuncia portaria virtual.",
        expansao="Passar de 20 para 26 condomínios até o ano 5, com a terceira posição de operador de dia e mais 6 kits. O negócio só melhora de verdade com mais "
                 "condomínios por posição de operador, o que depende de automação. Outras frentes: condomínios de casas, cidades do interior atendidas pela mesma "
                 "central e venda do equipamento ao condomínio em vez de comodato, que reduz muito o capital.",
    ),
    mercado=dict(
        porque_pvh="Porto Velho tem 369 condomínios com CNPJ, que empregam 1.294 pessoas e pagam R$ 33,9 milhões de salários por ano (IBGE, 2024). O dossiê só encontrou "
                   "um operador local que anuncia portaria virtual. Contra: o salário local é baixo, então a economia do condomínio é menor que em São Paulo, e "
                   "queda de energia e de internet é um risco conhecido na cidade.",
        demanda="Não há contagem de condomínios com portaria 24 horas. ESTIMATIVA grosseira do dossiê: 100 a 250 condomínios-alvo (154 postos próprios estimados mais "
                "as portarias terceirizadas). O caso assume 20 condomínios no mês 28, ou 8% a 20% desse alvo, e 26 no ano 5 (10% a 26%). No Brasil, a associação "
                "do setor (ABESE) fala em mais de 12 mil condomínios com portaria remota. Em alarmes e câmeras o caso assume só 80 pontos, em um mercado com 65 empresas.",
        clientes="Síndicos, conselhos e administradoras. Compram economia na folha, menos problema trabalhista e registro dos acessos. A troca precisa de aprovação em "
                 "assembleia, o que alonga a venda para 2 a 4 meses (ESTIMATIVA). Pagam por boleto mensal, junto com as demais contas do condomínio.",
        concorrentes="Portaria remota: a Solução em Portaria e Terceirizações anuncia portaria virtual junto com portaria presencial, ronda e alarmes (autodeclarado). "
                     "Nenhum outro operador local apareceu na pesquisa (confirmar em campo). Alarmes e câmeras: Ass Alarmes, Gil Segurança Eletrônica, Anti Roubo, "
                     "PH Eletricidade e Segurança e Infoco, entre 65 empresas de monitoramento. Competir com central local, contrato com prazo de atendimento e "
                     "relatório mensal ao síndico. Operadores nacionais podem entrar.",
        barreiras="Autorização, controle e fiscalização da Polícia Federal (Lei 14.967/2024 e Decreto 13.012/2026) para monitorar sistemas eletrônicos de segurança. "
                  "Capital social mínimo da ordem de R$ 100 mil (não verificado). Operadores com o curso previsto pela Polícia Federal. Capital: R$ 45 mil de "
                  "equipamento por condomínio. Central com energia e internet redundantes. Responsável técnico no conselho de engenharia (CREA) para as "
                  "instalações (não verificado).",
        riscos_comerciais="Mercado estreito e não medido. Preço local desconhecido: os R$ 6.000 são hipótese do dossiê. A assembleia pode recusar por medo de "
                          "insegurança. Há projetos de lei que restringem a portaria remota. Uma invasão em condomínio atendido derruba as vendas seguintes.",
    ),
    fontes=[
        ("IBGE, cadastro de empresas 2024: 369 condomínios prediais com 1.294 pessoas e R$ 33,9 milhões de salários por ano em Porto Velho; 65 empresas de "
         "monitoramento de sistemas de segurança; 52 administradoras de imóveis",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("SíndicoNet: casos de São Paulo com portaria presencial de R$ 22 mil contra remota de R$ 8,5 mil por mês (com comodato); economia declarada de 40% a 60%",
         "https://www.sindiconet.com.br/guias/como-funciona-a-portaria-virtual-condominios-manutencao-portaria-virtual/economia-para-condominios-manutencao-portaria-virtual", "média"),
        ("SíndicoNet: custo inicial de R$ 20 mil a R$ 30 mil na modalidade de comodato (página exata não confirmada)",
         "https://www.sindiconet.com.br/Informese/26778/Portaria-Virtual/Portaria-Remota-x-Presencial-tecnologia-custo-e-seguranca-em-jogo", "baixa"),
        ("SíndicoNet: mais de 12 mil condomínios com portaria remota no Brasil, segundo a associação do setor (ABESE)",
         "https://www.sindiconet.com.br/informese/portaria-remota-12-mil-condominios-noticias-mercado", "média"),
        ("OHub: Solução em Portaria e Terceirizações, de Porto Velho, anuncia portaria virtual (autodeclarado)",
         "https://www.ohub.com.br/empresa/solucao-em-portaria-e-terceirizacoes-porto-velho-ro-339280", "baixa"),
        ("Telelistas: empresas de alarmes em Porto Velho (Ass Alarmes, Gil Segurança Eletrônica, Anti Roubo)",
         "https://www.telelistas.net/ro/porto+velho/alarmes", "baixa"),
        ("Lei 14.967/2024, Estatuto da Segurança Privada: serviços dependem de autorização e fiscalização da Polícia Federal",
         "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/L14967.htm", "alta"),
        ("Decreto 13.012, de 09/06/2026, que regulamenta o Estatuto da Segurança Privada",
         "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/D13012.htm", "alta"),
        ("Polícia Federal: caderno de formação do operador de sistema eletrônico de segurança",
         "https://www.gov.br/pf/pt-br/assuntos/seguranca-privada/escolas-formacao/portarias-cursos/caderno-didatico-formacao-e-atualizacao-do-operador-de-sistema-eletronico.pdf", "alta"),
        ("SíndicoNet: projetos de lei que restringem a portaria remota em condomínios",
         "https://www.sindiconet.com.br/informese/projetos-lei-orcamento-condominios-colunistas-laura-suarez/amp", "média"),
        ("Dossiê de pesquisa do estudo (dossiê 07, seção 4): conta com 20 condomínios, custo local da portaria presencial, concorrentes e lacunas", "", "média"),
    ],
    operacao=dict(
        estrutura="Sala comercial alugada de 60 m² (R$ 28 por m²) para a central, com três posições de operador, sala de equipamentos, gerador e climatização "
                  "24 horas. Sem loja. Um kit de demonstração fica montado na central para as visitas de síndicos.",
        equipamentos="Central: servidores e armazenamento de vídeo, estações de operador, telefonia pela internet, nobreaks e gerador (R$ 160 mil com a sala). "
                     "Em cada condomínio, em comodato: câmeras, leitores faciais, leitura de placas ou controle nos portões, interfone por vídeo, nobreak e rack "
                     "(R$ 45 mil). Uma picape leve seminova e, depois, uma moto para os técnicos.",
        sistemas="Plataforma de portaria remota de mercado (R$ 400 por condomínio por mês), com aplicativo do morador. A inteligência artificial ajuda em três "
                 "pontos: reconhecimento facial e leitura de placas para o morador entrar sozinho; vídeo analítico que filtra alarmes falsos; painel de chamadas "
                 "por condomínio e por horário para dimensionar turnos e preço.",
        fornecedores="Fabricantes e distribuidores nacionais de câmeras, controle de acesso e nobreaks, com frete do Centro-Sul (por isso o estoque de peças). "
                     "Fornecedor da plataforma. Duas operadoras de internet na central e chip 4G de contingência em cada condomínio. Empresa de vigilância "
                     "parceira para atender ocorrências no local, se o contrato pedir (fora da conta).",
        papel_socios="Um sócio em tempo integral a partir do mês 3 vende a síndicos, administradoras e assembleias e coordena a central no primeiro ano. Um sócio de "
                     "tecnologia dedica um quarto do tempo à plataforma, às integrações e à redundância. Um advogado dedica 15% do tempo à autorização da Polícia "
                     "Federal, aos contratos e à LGPD. Um sócio de finanças dedica 15% à cobrança e ao preço. Um engenheiro do grupo pode assumir a "
                     "responsabilidade técnica das instalações.",
        especialistas="Coordenador de central com experiência em monitoramento (mês 12). Técnicos de redes e de controle de acesso. Engenheiro eletricista para a "
                      "responsabilidade técnica, pago por anotação. Apoio de quem já montou processo de segurança privada na Polícia Federal. Curso de operador "
                      "de sistema eletrônico de segurança para toda a equipe da central.",
        complexidade="Alta. A central não pode parar: exige escala 24 horas, energia e internet redundantes e um procedimento para quando o condomínio fica sem luz. "
                     "Cada falha vira risco de invasão e de processo. A regra federal é de 2026 e o estudo ainda não a leu na íntegra.",
    ),
    pessoal=[
        ("Operador de central (1ª posição 24 horas: 4 em escala de 12 por 36 horas + 1 folguista)", 5, 2100, 5,
         "Dossiê: R$ 2.000 (não verificado) + adicional noturno médio (ESTIMATIVA). Entram um mês antes para treinar"),
        ("Operador de central (2ª posição, turno do dia)", 2, 2100, 13, "Quando a carteira passa de 8 condomínios"),
        ("Operador de central (2ª posição, turno da noite)", 2, 2100, 20, "Quando a carteira passa de 13 condomínios; fecha os 9 operadores do dossiê"),
        ("Operador de central (3ª posição, turno do dia)", 2, 2100, 37, "Crescimento dos anos 4 e 5 (23 e 26 condomínios)"),
        ("Técnico de instalação e manutenção", 1, 2500, 4, "Dossiê: R$ 2.500"),
        ("Segundo técnico de instalação e manutenção", 1, 2500, 14, ""),
        ("Coordenador da central", 1, 4500, 12, "Dossiê: R$ 4.500. Até o mês 11 o sócio gestor coordena"),
    ],
    socios=[
        ("Gestor geral e comercial (síndicos, administradoras e assembleias)", 1, 8000, 1.0, 3, "Tempo integral desde o mês 3"),
        ("Tecnologia e dados (plataforma, integrações, redundância)", 1, 8000, 0.25, 1, "Um quarto do tempo"),
        ("Jurídico (Polícia Federal, contratos de comodato, LGPD)", 1, 8000, 0.15, 1, "15% do tempo"),
        ("Financeiro e precificação", 1, 6500, 0.15, 6, "15% do tempo, desde a primeira cobrança"),
    ],
    encargos=0.61, beneficio=500, encargo_prolabore=0.20,
    nota_encargos="Simples Nacional, Anexo IV (vigilância): o INSS patronal é pago fora da guia, por isso 61% (parâmetro do estudo).",
    investimento=[
        ("Tecnologia e sistemas", "Central: servidores, armazenamento de vídeo, 3 estações de operador e telefonia pela internet", 70000, 0, 4, 0.0,
         "ESTIMATIVA: parte dos R$ 150 mil de central do dossiê; inclui frete"),
        ("Equipamentos e máquinas", "Central: gerador, nobreaks e climatização", 40000, 0, 8, 0.30, "ESTIMATIVA"),
        ("Instalações e obras", "Adequação da sala (elétrica, cabeamento, controle de acesso, mobiliário)", 30000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Implantação da plataforma, integrações e painel de indicadores", 20000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Veículos", "Picape leve seminova para os técnicos", "={picape}", 0, 5, 0.40, "ESTIMATIVA: R$ 95 mil (zero km custa R$ 128 mil)"),
        ("Veículos", "Moto do segundo técnico", 20000, 14, 5, 0.45, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Ferramental de instalação e kit de demonstração", 25000, 0, 5, 0.20, "ESTIMATIVA"),
        ("Equipamentos e máquinas", "Kits em comodato dos condomínios 1 e 2", "={kit}*2", 5, 5, 0.10, "Compra só com contrato assinado; revenda baixa porque o kit fica instalado"),
        ("Equipamentos e máquinas", "Kits em comodato dos condomínios 3 a 5", "={kit}*3", 6, 5, 0.10, ""),
        ("Equipamentos e máquinas", "Kits em comodato dos condomínios 6 a 8", "={kit}*3", 9, 5, 0.10, ""),
        ("Equipamentos e máquinas", "Kits em comodato dos condomínios 9 a 11", "={kit}*3", 13, 5, 0.15, ""),
        ("Equipamentos e máquinas", "Kits em comodato dos condomínios 12 a 14", "={kit}*3", 16, 5, 0.15, ""),
        ("Equipamentos e máquinas", "Kits em comodato dos condomínios 15 a 17", "={kit}*3", 20, 5, 0.20, ""),
        ("Equipamentos e máquinas", "Kits em comodato dos condomínios 18 a 20", "={kit}*3", 24, 5, 0.20, ""),
        ("Equipamentos e máquinas", "Kits em comodato dos condomínios 21 a 23", "={kit}*3", 37, 5, 0.35, "Crescimento do ano 4"),
        ("Equipamentos e máquinas", "Kits em comodato dos condomínios 24 a 26", "={kit}*3", 49, 5, 0.50, "Crescimento do ano 5"),
        ("Estoque inicial", "Peças de reposição (câmeras, leitores, fontes, nobreaks)", 20000, 0, 0, 0.8, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, processo de autorização na Polícia Federal, curso dos operadores, contratos e LGPD", 35000, 0, 0, 0.0,
         "ESTIMATIVA: taxas e prazos não estão no dossiê"),
        ("Marketing de lançamento", "Site, material para assembleias e eventos com síndicos e administradoras", 20000, 0, 0, 0.0, ""),
    ],
    giro=1550000, contingencia_pct=0.10, fin_pct=0.6,
    mvp=dict(valor=160000, texto="Fase de validação de 5 meses, antes de comprar a central: abrir a empresa, pedir a autorização na Polícia Federal, contar com as "
                               "administradoras quantos condomínios têm portaria 24 horas, montar um kit de demonstração e buscar 5 contratos aprovados em "
                               "assembleia a R$ 6.000. Sem esses 5 contratos, parar aqui."),
    drivers=[
        ("condominios", "Condomínios com portaria remota na maturidade", "condomínios", 20, "Dossiê: escala de referência; 8% a 20% dos 100 a 250 condomínios-alvo estimados", "int", True),
        ("mensalidade", "Mensalidade da portaria remota (com equipamentos em comodato)", "R$/mês", 6000,
         "Dossiê: hipótese de R$ 6.000 (faixa de 4.500 a 8.500); portaria presencial local estimada em R$ 15,1 mil. Sem preço local: VALIDAR", "brl", True),
        ("kit", "Equipamentos em comodato por condomínio (com frete e instalação)", "R$", 45000,
         "Dossiê (não verificado); o SíndicoNet cita R$ 20 mil a R$ 30 mil de custo inicial em comodato", "brl", True),
        ("cond_posicao", "Condomínios por posição de operador 24 horas", "condomínios", 10,
         "Dossiê: 2 posições para 20 condomínios (não verificado). Define o quadro de operadores", "int", True),
        ("posicoes", "Posições de operador 24 horas na maturidade (derivado)", "posições", "={condominios}/{cond_posicao}", "", "num"),
        ("operadores", "Operadores na maturidade (derivado: 4,5 pessoas por posição)", "pessoas", "={posicoes}*4.5", "Confere com o quadro de pessoal: 9 operadores", "num"),
        ("pontos", "Pontos de alarme e câmera monitorados na maturidade", "pontos", 80, "ESTIMATIVA: fatia pequena de um mercado com 65 empresas", "int"),
        ("preco_ponto", "Mensalidade por ponto monitorado", "R$/mês", 130, "Dossiê: R$ 100 a R$ 250 (não verificado); terço inferior", "brl"),
        ("plataforma", "Licença da plataforma de portaria remota por condomínio", "R$/mês", 400, "Dossiê (não verificado)", "brl"),
        ("manut_pct", "Manutenção e reposição dos equipamentos em comodato (% do kit ao ano)", "%", 0.05, "ESTIMATIVA: raios, chuva e vandalismo", "pct"),
        ("picape", "Preço de uma picape leve seminova", "R$", 95000, "ESTIMATIVA (mesma referência do BC01)", "brl"),
    ],
    receitas=[
        ("Portaria remota 24 horas (mensalidade com comodato)", "condomínios/mês", "={condominios}", "={mensalidade}"),
        ("Monitoramento de alarmes e câmeras", "pontos/mês", "={pontos}", "={preco_ponto}", 9),
    ],
    cvar=[
        ("Licença da plataforma de portaria remota", "vol1", "={plataforma}", 0, "Dossiê: R$ 400 por condomínio (não verificado)"),
        ("Manutenção e reposição dos equipamentos em comodato", "vol1", "={kit}*{manut_pct}/12", 1, "ESTIMATIVA: 5% do valor do kit ao ano"),
        ("Chip 4G de contingência e deslocamento técnico", "vol1", 120, 0, "ESTIMATIVA"),
        ("Comunicação e visitas técnicas dos pontos de alarme e câmera", "rec2", 0.20, 0, "ESTIMATIVA"),
        ("Comissão de indicação (administradoras e síndicos profissionais)", "rec", 0.02, 0, "ESTIMATIVA"),
        ("Inadimplência", "rec", 0.015, 0, "ESTIMATIVA: condomínio paga por boleto"),
    ],
    fixos=[
        ("Aluguel da sala da central (60 m²)", 1680, 2, "R$ 28 por m² (parâmetros do estudo)"),
        ("Contabilidade, sistema de gestão e telefonia", 2500, 1, "ESTIMATIVA"),
        ("Internet redundante da central (duas operadoras e contingência)", 2000, 4, "ESTIMATIVA"),
        ("Energia da central (climatização e servidores 24 horas) e água", 1500, 4, "ESTIMATIVA"),
        ("Combustível, manutenção e seguro dos veículos técnicos", 1500, 5, "ESTIMATIVA"),
        ("Seguro de responsabilidade civil e dos equipamentos em comodato", 2000, 6, "ESTIMATIVA"),
        ("Marketing e prospecção (demonstrações e eventos de síndicos)", 1500, 3, ""),
        ("Responsável técnico das instalações (engenheiro eletricista, por anotação)", 1200, 5, "ESTIMATIVA; zera se um sócio engenheiro assumir"),
        ("Taxas da Polícia Federal e reciclagem dos operadores (anual ÷ 12)", 700, 6, "ESTIMATIVA: valores não estão no dossiê"),
        ("Manutenção de gerador, nobreaks e climatização da central", 500, 6, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=4, aliq_excesso=0.17,
                  nota="Monitoramento de segurança tratado como vigilância: Simples Nacional, Anexo IV, com INSS patronal pago à parte (encargos de 61% e 20% sobre "
                       "o pró-labore). Enquadramento a confirmar com contador: no Anexo III o imposto sobe e a folha cai, com efeito líquido pequeno."),
    ncg=dict(pmr=30, pme=30, pmp=15, nota="Condomínios pagam por boleto mensal; 30 dias de peças de reposição."),
    maturacao=dict(inicio=6, meses=22, nivel_inicial=0.10, crescimento=(1.0, 1.15, 1.30),
                   nota="Meses 1 a 5: autorização da Polícia Federal (prazo é ESTIMATIVA), central e pré-venda. Mês 6: 2 condomínios. A venda por assembleia é lenta: "
                        "22 meses até 20 condomínios (mês 28). Anos 4 e 5: 23 e 26 condomínios, com a terceira posição de operador e mais 6 kits."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.70, preco=0.90, cvar=1.08, fixo=1.06, capex=1.15, atraso=4, dur=1.3),
        O=dict(vol=1.20, preco=1.06, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Mercado novo na cidade, não medido e sem preço local. O pessimista para em 14 condomínios a R$ 5.400, com a autorização da Polícia Federal "
                      "4 meses mais lenta e a maturação 30% mais longa. O otimista chega a 24 condomínios a R$ 6.360. O modelo mantém as compras de kits e as "
                      "contratações do plano mesmo no pessimista, o que exagera a perda: na prática os sócios parariam de comprar kits e de contratar.",
    ),
    implantacao=dict(
        etapas="Meses 1 e 2: abrir a empresa, integralizar o capital, pedir a autorização na Polícia Federal e contar com as administradoras quantos condomínios têm "
               "portaria 24 horas. Meses 3 a 5: montar a central, treinar cinco operadores e levar a proposta a assembleias. Mês 6: dois primeiros condomínios no ar. "
               "Depois, um lote de 3 kits a cada 3 ou 4 meses, só com contrato assinado. Segunda posição de dia no mês 13 e de noite no mês 20.",
        prazo="Seis meses até a primeira mensalidade (os 4 a 5 meses de autorização da Polícia Federal são ESTIMATIVA) e 28 meses até 20 condomínios. O plano "
              "completo pede R$ 1,77 milhão de capital próprio: faltam R$ 773 mil além do R$ 1 milhão dos sócios. Viriam de financiamento dos kits a cada contrato "
              "assinado (Fundo Constitucional do Norte ou crédito de fornecedor, fora deste modelo) e de um investidor, ou da venda do equipamento ao condomínio. "
              "Com as premissas atuais o caso NÃO paga o custo de capital: não vale tomar dívida para isso.",
        primeiros_clientes="Mapear com as 52 administradoras os condomínios com portaria 24 horas e folha alta. Levar a cada síndico a conta da economia (R$ 15,1 mil "
                           "contra R$ 6.000) e uma demonstração na central. Fechar dois pilotos com contrato de 60 meses e multa proporcional ao comodato. Usar os "
                           "pilotos como referência nas assembleias seguintes.",
        parcerias="Administradoras de condomínios e síndicos profissionais (indicação com comissão de 2%). Construtoras, para entregar prédios novos já sem guarita. "
                  "Fornecedor da plataforma. Operadoras de internet. Empresa de vigilância para atendimento no local.",
        mvp="Fase de validação de R$ 160 mil em 5 meses, sem comprar a central: autorização da Polícia Federal, contagem dos condomínios com portaria "
            "24 horas, kit de demonstração e pré-venda. Se não houver 5 contratos aprovados em assembleia a R$ 6.000, parar e perder só essa fase.",
    ),
    riscos=[
        ("Capital acima do R$ 1 milhão dos sócios e retorno abaixo do custo de capital no caso-base",
         "Só avançar depois da fase de validação; testar venda do equipamento ao condomínio e taxa de adesão, que reduzem o capital; financiar os kits"),
        ("Queda de energia ou de internet no condomínio ou na central (a portaria remota para)",
         "Nobreak e chip 4G em cada condomínio, gerador e duas operadoras na central, procedimento de contingência com o zelador"),
        ("Venda lenta por assembleia e mercado menor que o estimado",
         "Contar os condomínios com portaria 24 horas com as 52 administradoras antes de investir; pré-venda de 5 contratos"),
        ("Preço local abaixo de R$ 6.000 (o salário de porteiro em Porto Velho é baixo)",
         "Três cotações de concorrentes e proposta a 10 síndicos antes de abrir; contrato de 60 meses"),
        ("Autorização da Polícia Federal demora ou a regra de 2026 muda; projetos de lei contra a portaria remota",
         "Consulta formal à Polícia Federal antes de investir; advogados do grupo acompanham a regulamentação"),
        ("Responsabilidade por invasão ou furto em condomínio atendido",
         "Contrato com limites claros, seguro de responsabilidade civil, gravação de todo atendimento e protocolo de acionamento"),
        ("Dano aos equipamentos em comodato (raios, chuva, vandalismo) ou rescisão antecipada",
         "Protetores de surto, seguro, estoque de peças e multa contratual proporcional ao saldo do comodato"),
        ("Rotatividade e falta de operadores na escala 24 horas",
         "Folguista desde o início, treinamento interno e painel de qualidade por operador"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=5, logistica=2, tecnologia=4, nota="Autorização e fiscalização federal, central 24 horas com redundância e equipamentos espalhados por 20 condomínios."),
        risco=dict(mercado=4, preco=3, regulatorio=4, execucao=4, concentracao=3,
                   nota="Mercado estreito e não medido, preço local desconhecido, regra federal de 2026 e operação que não pode falhar."),
        escalabilidade=dict(replicabilidade=3, mercado=2, independencia=3,
                            nota="A mesma central atende mais condomínios e outras cidades, mas cada cliente novo pede R$ 45 mil e o alvo local é de 100 a 250."),
        aderencia=dict(engenharia=3, juridico=4, financas=4, dados_ia=5, gestao=4,
                       nota="Tecnologia e dados definem a produtividade da central; direito pesa na autorização, nos contratos e na proteção de dados."),
    ),
)
