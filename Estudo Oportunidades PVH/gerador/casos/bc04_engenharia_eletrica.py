# -*- coding: utf-8 -*-
"""BC04 — Engenharia elétrica: laudos, SPDA, subestações e eficiência energética. Dossiê: pesquisa/05_servicos_tecnicos_prediais.md, seção 3."""

CASO = dict(
    cod="BC04", aba="BC04_Engenharia_Eletrica",
    nome="Engenharia elétrica: laudos, para-raios, subestações e eficiência energética (13 contratos e 9 laudos por mês)",
    segmento="Engenharia e serviços técnicos",
    resumo="Escritório de engenharia elétrica com equipe de campo: laudos obrigatórios, manutenção de subestações e geradores por contrato e projetos de economia de energia.",
    descricao=dict(
        modelo="A empresa ganha de quatro formas. Contratos mensais de manutenção de subestação, gerador e quadros (R$ 2.400 por mês). Laudos avulsos: para-raios "
               "(o sistema de proteção contra descargas atmosféricas, SPDA), prontuário de instalações elétricas exigido pela norma de segurança NR-10 e inspeção com "
               "câmera térmica (R$ 2.800 em média). Adequações apontadas nos laudos (R$ 5.000 em média). E projetos de eficiência energética pagos com parte da "
               "economia obtida. O caso é enxuto: um engenheiro, um técnico e uma dupla de eletricistas.",
        problema="Hospitais, supermercados e indústrias têm subestação própria, gerador e obrigação de manter laudos em dia, mas não têm engenheiro eletricista na "
                 "equipe. O TRE-RO registrou isso ao contratar o serviço em 2024: o órgão não tem o conhecimento técnico necessário. Com energia perto de R$ 1,00 por "
                 "kWh, um comércio que consome 20.000 kWh por mês gasta R$ 240 mil por ano e raramente mede onde perde.",
        publico="Quem tem subestação, gerador ou exigência de laudo: 812 indústrias de transformação, 55 hospitais, 53 hiper e supermercados, 13 empresas de geração "
                "de energia, órgãos públicos (TRE-RO e secretaria estadual de saúde já contrataram) e condomínios e escolas que precisam de laudo de para-raios "
                "(IBGE, 2024).",
        produtos="Contrato de manutenção preventiva e corretiva de subestação, gerador e quadros (R$ 2.400 por mês); laudo de para-raios com medição de aterramento "
                 "(R$ 1.500 a R$ 5.000); prontuário de instalações elétricas (R$ 5 mil a R$ 30 mil); inspeção com câmera térmica (R$ 1.500 a R$ 4.000 por diária); "
                 "adequações; eficiência energética com honorário de êxito; operação e manutenção de usinas solares como linha futura.",
        diferenciais="Engenheiro eletricista sócio, que assina e responde pelo serviço; relatórios com fotos térmicas e histórico por equipamento; dados de consumo "
                     "analisados pelo sócio de dados para achar desperdício; contratos de êxito redigidos pelos advogados do grupo. A pesquisa não achou nomes de "
                     "empresas de laudos elétricos em Porto Velho, o que não prova que não existam.",
        expansao="Operação e manutenção de usinas solares (R$ 30 a R$ 80 por quilowatt-pico instalado por ano; mercado estadual estimado em R$ 2,7 milhões a R$ 5,4 milhões por ano, pequeno "
                 "para negócio próprio); segunda dupla para obras e montagens (margem bruta de 25% no dossiê, que quase some depois do imposto); licitações de "
                 "manutenção elétrica com os atestados formados no setor privado. O dossiê recomenda o negócio como segunda linha da empresa integrada (BC02).",
    ),
    mercado=dict(
        porque_pvh="Energia cara (cerca de R$ 1,00 por kWh), calor que sobrecarrega as instalações, muitas descargas atmosféricas e uma capital que concentra "
                   "hospitais, indústrias e órgãos públicos com subestação própria. A oferta local é de instaladores pequenos: 106 empresas de instalações elétricas "
                   "com 3 pessoas cada, em média (IBGE, 2024).",
        demanda="Não há preço nem volume local confirmado. Universo: 812 indústrias, 55 hospitais, 53 hiper e supermercados e os órgãos públicos com subestação. O "
                "caso-base assume 13 contratos e 9 laudos por mês em 24 meses (o dossiê trata 15 contratos e 10 laudos como receita plausível). São 108 laudos por "
                "ano, perto de 4% a 5% das 2 mil a 3 mil edificações que o dossiê estima precisarem de responsável técnico todo ano.",
        clientes="Gerentes de manutenção de hospitais, supermercados e indústrias, síndicos e diretores de escolas (laudo de para-raios para o certificado dos "
                 "Bombeiros) e órgãos públicos, que compram por licitação. Pagam em 30 dias; governo, em 30 a 60 dias.",
        concorrentes="Nenhum nome de empresa de engenharia elétrica ou de laudos identificado na pesquisa (confirmar em campo; as contratadas do TRE-RO e da "
                     "secretaria de saúde não aparecem nos documentos lidos). Há 106 empresas de instalações elétricas, 15 empreiteiras de rede de porte maior, "
                     "17 de manutenção de máquinas elétricas e 11 de testes e análises técnicas, além de engenheiros autônomos.",
        barreiras="Engenheiro eletricista com registro no CREA-RO e anotação de responsabilidade técnica; cursos de segurança em eletricidade (básico e para alta "
                  "tensão) e em altura; instrumentos calibrados de R$ 120 mil a R$ 200 mil; aprovação de projetos de subestação na Energisa. A barreira real é o "
                  "engenheiro: o estudo não sabe se algum dos sócios é eletricista.",
        riscos_comerciais="Receita com pouca recorrência: laudos e adequações são avulsos e os contratos são poucos e grandes. Eficiência energética vende devagar, "
                          "porque o cliente desconfia de economia prometida. Todos os preços são faixas gerais, sem cotação em Porto Velho. No caso-base o negócio "
                          "não paga o capital investido.",
    ),
    fontes=[
        ("TRE-RO, termo de referência 5/2024: manutenção do sistema elétrico, subestação, gerador e para-raios; o órgão declara não ter o conhecimento técnico",
         "https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-contratos-celebrados-pelo-tribunal/arquivo-contratos-celebrados/tre-ro-tr-5-2024-semap-pdf", "média"),
        ("TRE-RO, Contrato 34/2024 de manutenção elétrica (valor não aparece no trecho lido)",
         "https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-contratos-celebrados-pelo-tribunal/arquivo-contratos-celebrados/tre-ro-ct-34-2024-icvec-pdf", "média"),
        ("Secretaria de saúde de RO, contrato de 2022 de manutenção de subestação e geradores (cópia em repositório)",
         "https://www.lawinsider.com/pt/contracts/eQowMOBIukT", "média"),
        ("IBGE, cadastro de empresas 2024: 106 empresas de instalações elétricas com 322 pessoas, 812 indústrias, 55 hospitais e 53 hiper e supermercados em Porto Velho",
         "https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json", "alta"),
        ("Canal Solar: Rondônia com 675 MW de geração solar distribuída em julho de 2026 (outras fontes dão números menores; usar como ordem de grandeza)",
         "https://canalsolar.com.br/brasil-estados-mais-de-um-gw-energia-solar-distribuida/", "média"),
        ("Canal Solar: Vivo inaugura usina solar de 2 MWp em Rondônia (exemplo de usina de porte médio)",
         "https://canalsolar.com.br/vivo-inaugura-usina-de-energia-solar-de-2-mwp-em-rondonia", "média"),
        ("Dossiê de pesquisa do estudo (seção 3): faixas de preço de laudos e contratos sem cotação local, conta de receita plausível e lacunas", "", "baixa"),
        ("Dossiê de parâmetros do estudo: eletricista em Rondônia ganha R$ 2.100 em média (CAGED, janeiro de 2026); engenheiro contratado, R$ 9.726", "", "média"),
    ],
    operacao=dict(
        estrutura="Sala alugada de 100 m² com depósito (R$ 12 por m²) para instrumentos, estoque de materiais e escritório. Sem loja: a venda é por visita técnica.",
        equipamentos="Uma picape leve seminova para a dupla de campo; o engenheiro e o técnico usam carro próprio reembolsado. Instrumentos calibrados comprados em duas "
                     "etapas: medidor de aterramento, medidor de isolamento e câmera térmica no início (R$ 70 mil); analisador de energia e ensaios de transformador e "
                     "de disjuntor no mês 7 (R$ 60 mil).",
        sistemas="Ordens de serviço no celular, histórico por equipamento e relatórios de termografia montados com apoio de IA (classificação das fotos térmicas e "
                 "texto do laudo). Para eficiência energética, leitura das contas e das curvas de carga do cliente em painel de dados.",
        fornecedores="Distribuidores de material elétrico de Porto Velho e do Centro-Sul, fabricantes de instrumentos (frete e calibração fora do estado), laboratório "
                     "de análise de óleo isolante e locadora de caminhão com guindaste para trocas de transformador.",
        papel_socios="Um sócio engenheiro eletricista em tempo integral: responsável técnico, laudos e chefia do campo. Um sócio dois dias por semana nas vendas. Um "
                     "sócio um dia por semana no financeiro, nos preços e na análise de dados de consumo.",
        especialistas="Técnico em eletrotécnica para medições e apoio aos laudos; eletricista com curso de alta tensão. Se nenhum sócio for engenheiro eletricista, é "
                      "preciso contratar um (R$ 13.227 por mês com encargos, contra R$ 9.700 de pró-labore) e o negócio passa a depender de um empregado.",
        complexidade="Média para alta. O serviço é especializado e de risco: trabalho em média tensão exige procedimento, desligamento programado e equipe treinada. "
                     "A logística é simples (um veículo, pouco estoque). O que limita é gente qualificada.",
    ),
    pessoal=[
        ("Técnico em eletrotécnica (medições e laudos)", 1, 3000, 3, "Dossiê: R$ 3.000"),
        ("Eletricista e auxiliar (dupla de campo)", 2, 2350, 4, "Eletricista a R$ 2.800 (média de RO no CAGED: R$ 2.100; faixa até R$ 2.964) e auxiliar a R$ 1.900"),
        ("Segundo eletricista", 1, 2800, 31, "Crescimento do ano 4"),
        ("Auxiliar administrativo", 1, 2000, 1, "Dossiê de parâmetros: R$ 1.700 a R$ 2.100"),
    ],
    socios=[
        ("Engenheiro eletricista responsável técnico", 1, 9700, 1.0, 1, "Tempo integral: o negócio depende dele"),
        ("Gestor comercial", 1, 8000, 0.4, 1, "Dois dias por semana"),
        ("Financeiro, precificação e dados de consumo", 1, 6500, 0.2, 1, "Um dia por semana"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Veículos", "Picape leve seminova da dupla de campo", "={picape}", 0, 5, 0.40, "ESTIMATIVA: mesma referência do BC01"),
        ("Equipamentos e máquinas", "Instrumentos para laudos (medidor de aterramento, medidor de isolamento, câmera térmica), com frete", 70000, 0, 5, 0.30,
         "Dossiê: R$ 120 mil a R$ 200 mil para o conjunto completo; primeira etapa"),
        ("Equipamentos e máquinas", "Instrumentos para subestações (analisador de energia, ensaios de transformador e de disjuntor)", 60000, 7, 5, 0.30,
         "Segunda etapa, quando os contratos de subestação entram"),
        ("Equipamentos e máquinas", "Ferramental, proteção para média tensão, bastões de manobra e escadas", 25000, 0, 5, 0.20, "ESTIMATIVA"),
        ("Tecnologia e sistemas", "Computadores, programas de projeto elétrico e de termografia, sistema de ordens de serviço", 25000, 0, 4, 0.0, "ESTIMATIVA"),
        ("Instalações e obras", "Adequação da sala e do depósito", 10000, 0, 10, 0.0, ""),
        ("Estoque inicial", "Cabos, disjuntores, hastes, conectores e peças de para-raios", 20000, 0, 0, 0.8, ""),
        ("Licenças e pré-operacional", "Registro no CREA, abertura e cursos de segurança em eletricidade e em altura", 15000, 0, 0, 0.0, ""),
        ("Marketing de lançamento", "Material comercial, site e visitas a indústrias, hospitais e supermercados", 12000, 0, 0, 0.0, ""),
    ],
    giro=385000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=220000, texto="Escritório de laudos: o sócio engenheiro, um técnico, os instrumentos da primeira etapa (R$ 70 mil) e carro próprio, sem dupla de campo "
                               "e sem contratos de subestação, por 9 meses. Valida o preço e o volume de laudos (meta de 6 por mês) e abre a porta dos primeiros "
                               "contratos antes de comprar a picape e os instrumentos de subestação."),
    drivers=[
        ("contratos", "Contratos de manutenção na maturidade", "contratos", 13,
         "Dossiê: 15 contratos como receita plausível; usamos 13. Sem dado local de quantas empresas terceirizam. VALIDAR", "int", True),
        ("preco_contrato", "Mensalidade de um contrato (subestação, gerador e quadros)", "R$/mês", 2400.0,
         "Dossiê: R$ 2.500 por mês, sem cotação local; usamos 4% abaixo. VALIDAR", "brl", True),
        ("laudos", "Laudos avulsos por mês", "laudos", 9, "Dossiê: 10 por mês; usamos 9", "int", True),
        ("preco_laudo", "Preço médio de um laudo", "R$", 2800.0,
         "Dossiê: R$ 3.000 em média (para-raios R$ 1.500 a R$ 5.000; prontuário R$ 5 mil a R$ 30 mil; termografia R$ 1.500 a R$ 4.000 por diária). Confiança baixa", "brl", True),
        ("adequacoes", "Adequações por mês", "serviços", 5, "ESTIMATIVA: cerca de metade dos laudos gera correção; a dupla tem 11 dias livres por mês depois dos contratos", "int"),
        ("ticket_adeq", "Valor médio de uma adequação", "R$", 5000.0, "ESTIMATIVA: aterramento, troca de captores, correção de quadros", "brl"),
        ("efic", "Projetos de eficiência energética concluídos por mês", "projetos", 0.5, "ESTIMATIVA: um a cada dois meses; o dossiê avisa que vende devagar", "num2"),
        ("honorario", "Honorário de êxito por projeto de eficiência", "R$", 10000.0,
         "ESTIMATIVA: 30% da economia do primeiro ano; o dossiê calcula economia de R$ 36 mil por ano em comércio que gasta R$ 240 mil", "brl"),
        ("picape", "Preço de uma picape leve seminova", "R$", 95000, "ESTIMATIVA: mesma referência do BC01", "brl"),
    ],
    receitas=[
        ("Contratos de manutenção de subestação, gerador e quadros", "contratos/mês", "={contratos}", "={preco_contrato}"),
        ("Laudos (para-raios, prontuário elétrico, termografia)", "laudos/mês", "={laudos}", "={preco_laudo}"),
        ("Adequações apontadas nos laudos", "serviços/mês", "={adequacoes}", "={ticket_adeq}", 4),
        ("Eficiência energética (honorário de êxito)", "projetos/mês", "={efic}", "={honorario}", 7),
    ],
    cvar=[
        ("Materiais de manutenção dos contratos (óleo isolante, filtros, baterias, conectores)", "vol1", 190.0, 1, "ESTIMATIVA: 8% da mensalidade"),
        ("Anotações de responsabilidade técnica e deslocamento dos laudos", "vol2", 110.0, 0, "ESTIMATIVA: 4% do preço médio"),
        ("Imposto a mais sobre laudos nos meses de folha baixa", "rec2", 0.02, 0,
         "ESTIMATIVA: laudo é serviço de engenharia e paga o Anexo V do Simples (cerca de 5 pontos a mais) quando folha e pró-labore ficam abaixo de 28% da receita"),
        ("Materiais das adequações (cabos, disjuntores, hastes, captores)", "vol3", 3000.0, 1,
         "ESTIMATIVA: 60% do valor; o dossiê usa 75% em obras e montagens grandes e adequações pequenas levam menos material"),
        ("Medição e verificação dos projetos de eficiência", "vol4", 1000.0, 0, "ESTIMATIVA: 10% do honorário"),
        ("Comissão por indicação", "rec", 0.02, 0, "ESTIMATIVA"),
        ("Inadimplência", "rec", 0.015, 0, "ESTIMATIVA"),
    ],
    fixos=[
        ("Aluguel da sala com depósito (100 m²)", 1200, 1, "R$ 12 por m², mesma referência do BC01"),
        ("Contabilidade, licenças de programas, telefonia, internet e energia", 2500, 1, "ESTIMATIVA; o dossiê usa R$ 5.000 para sala e despesas"),
        ("Combustível e manutenção da picape", 1810, 4, "Mesma referência do BC01"),
        ("Deslocamento do engenheiro e do técnico (carro próprio reembolsado)", 1200, 2, "ESTIMATIVA"),
        ("Seguros (veículo, responsabilidade civil profissional e vida)", 1800, 2, "ESTIMATIVA"),
        ("Calibração anual dos instrumentos, equipamentos de proteção e reciclagem de cursos", 1500, 2, "ESTIMATIVA"),
        ("Marketing e prospecção", 1500, 2, ""),
    ],
    tributos=dict(regime=1, anexo=3, aliq_excesso=0.17,
                  nota="Manutenção e instalação elétrica: Simples Nacional, Anexo III, com alíquota efetiva perto de 12,5% no ano 3. Laudos e consultoria são serviço de "
                       "engenharia: ficam no Anexo III enquanto folha e pró-labore somarem 28% da receita, o que acontece no caso-base por pouco. Há uma folga nos "
                       "custos variáveis para os meses em que isso não ocorrer."),
    ncg=dict(pmr=35, pme=30, pmp=25, nota="Empresas pagam em 30 dias e órgãos públicos em até 60: média de 35 dias. Materiais com 30 dias de estoque."),
    maturacao=dict(inicio=2, meses=22, nivel_inicial=0.10, crescimento=(1.0, 1.15, 1.20),
                   nota="Mês 1: abertura, registro no CREA e compra dos instrumentos. Laudos começam no mês 2; contratos de subestação entram devagar, porque o cliente "
                        "pede referências e a licitação pede atestado. Maturidade no mês 24. O segundo eletricista permite crescer 15% a 20% nos anos 4 e 5."),
    sazonalidade=None,
    cenarios=dict(
        P=dict(vol=0.70, preco=0.90, cvar=1.08, fixo=1.06, capex=1.15, atraso=4, dur=1.4),
        O=dict(vol=1.20, preco=1.06, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.85),
        justificativa="Demanda provável, mas sem nenhum preço ou volume local confirmado. O pessimista fica em 9 contratos a R$ 2.160 e 6 laudos por mês, com 4 meses "
                      "de atraso, o que acontece se os primeiros contratos dependerem de atestado. O otimista passa um pouco da receita plausível do dossiê: 15 a 16 "
                      "contratos a R$ 2.544 e 11 laudos a R$ 2.968.",
    ),
    implantacao=dict(
        etapas="Antes de investir: confirmar se algum sócio é engenheiro eletricista e pedir 3 a 5 orçamentos de laudo como cliente oculto. Mês 0: abrir a empresa, "
               "registrar no CREA-RO, comprar a picape e os instrumentos da primeira etapa. Mês 2: primeiros laudos. Mês 3: técnico. Mês 4: dupla de campo e "
               "adequações. Mês 7: instrumentos de subestação e primeiros projetos de eficiência.",
        prazo="Cerca de 60 dias entre a decisão e a primeira nota fiscal. Não há licença demorada; os instrumentos importados podem levar 30 a 45 dias para chegar.",
        primeiros_clientes="Inspeção com câmera térmica a preço de entrada em 30 hospitais, supermercados e indústrias: a foto de um ponto quente vende o contrato. "
                           "Laudo de para-raios para condomínios e escolas em parceria com quem renova o certificado dos Bombeiros (BC02 e BC03). Diagnóstico da conta "
                           "de energia sem custo para abrir projetos de eficiência.",
        parcerias="Empresas de manutenção predial e de incêndio (indicação cruzada), integradores de energia solar (manutenção das usinas), distribuidores de "
                  "material elétrico, corretoras de seguro e laboratório de análise de óleo isolante.",
        mvp="Escritório de laudos de R$ 220 mil, sem dupla de campo. Se em 9 meses não houver 6 laudos por mês a pelo menos R$ 2.500 e dois contratos assinados, "
            "manter o serviço como linha de outra empresa do grupo em vez de montar a estrutura completa.",
    ),
    riscos=[
        ("Nenhum sócio é engenheiro eletricista", "Confirmar antes de tudo; sem isso o custo sobe R$ 3,5 mil por mês e o negócio depende de um empregado: nesse caso, não abrir como empresa separada"),
        ("Acidente elétrico grave em média tensão", "Procedimento escrito de desligamento, cursos obrigatórios em dia, equipamentos de proteção, seguro de responsabilidade civil e de vida"),
        ("Poucos contratos e de valor alto: perder dois derruba a receita recorrente", "Contratos de 12 meses com renovação automática; ampliar a base com laudos anuais de para-raios, que se repetem"),
        ("Preços abaixo das faixas do dossiê (sem cotação local)", "Pedir orçamentos como cliente oculto antes de investir; o ponto de equilíbrio está na seção de indicadores"),
        ("Eficiência energética não vende", "Tratar como linha extra (6% da receita no caso-base); cobrar só por êxito e medir a economia com analisador próprio"),
        ("Licitações exigem atestado que a empresa nova não tem", "Formar atestados no setor privado no primeiro ano; entrar em pregões só depois"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=3, logistica=2, tecnologia=4,
                          nota="Responsável técnico e normas de segurança; um veículo e pouco estoque; engenharia especializada em média tensão."),
        risco=dict(mercado=3, preco=3, regulatorio=2, execucao=4, concentracao=4,
                   nota="Demanda provável sem preço confirmado; risco de acidente e dependência de um engenheiro; 13 contratos concentram um terço da receita."),
        escalabilidade=dict(replicabilidade=2, mercado=3, independencia=2,
                            nota="Cresce só com mais engenheiros e eletricistas qualificados; indústria e energia solar ampliam o mercado no estado."),
        aderencia=dict(engenharia=4, juridico=2, financas=3, dados_ia=4, gestao=3,
                       nota="Vantagem forte se houver engenheiro eletricista entre os sócios; dados e IA ajudam em termografia e eficiência energética."),
    ),
)
