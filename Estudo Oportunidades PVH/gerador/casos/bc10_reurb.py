# -*- coding: utf-8 -*-
"""BC10 — Regularização fundiária urbana (REURB) para prefeituras, Estado e loteadores.
Dossiê: pesquisa/01_regularizacao_ambiental.md, seção 8. Veredito do dossiê: MEDIO (risco de setor público; não é negócio de partida)."""

CASO = dict(
    cod="BC10", aba="BC10_REURB",
    nome="Regularização fundiária urbana para prefeituras, Estado e loteadores (cerca de 1.100 lotes por ano)",
    segmento="Tecnologia e serviços profissionais",
    resumo="Projetos de regularização de bairros informais, pagos por lote pelo poder público ou pelo loteador. Contrato grande, recebimento lento e margem curta.",
    descricao=dict(
        modelo="A empresa executa a regularização fundiária urbana prevista na Lei 13.465/2017 e recebe por lote regularizado: R$ 1.300 em contrato público e R$ 1.500 de loteadores "
               "e associações de moradores. O serviço inclui levantamento do bairro com drone, cadastro das famílias, projeto urbanístico, estudo ambiental e registro em "
               "cartório. O pagamento público sai por etapas medidas, com atraso. Os pareceres jurídicos são atos de advogado e ficam com a sociedade de advogados dos sócios, "
               "contratada como fornecedora.",
        problema="Bairros inteiros de Porto Velho e do interior não têm matrícula. O morador não vende, não financia e não herda com segurança. A prefeitura não cobra imposto "
                 "direito e não consegue levar obra. O poder público não tem equipe para levantar, cadastrar e registrar milhares de lotes, e contrata empresas para isso.",
        publico="Governo de Rondônia, pela secretaria estadual de patrimônio e regularização fundiária (SEPAT); prefeituras de Rondônia e do sul do Amazonas; loteadores com "
                "loteamento irregular; associações de moradores. A SEPAT licitou em 2025 a regularização do núcleo Mariana, de 348.980 m², em Porto Velho.",
        produtos="Regularização completa por lote: levantamento topográfico e com drone, cadastro social, projeto urbanístico, estudo técnico ambiental, certidão de regularização e "
                 "registro. Faixa estimada de R$ 800 a R$ 2.500 por lote em contratos públicos, sem preço local confirmado. Etapas avulsas (só levantamento ou só cadastro) "
                 "como subcontratada.",
        diferenciais="Engenharia e direito juntos, que é o que o serviço exige. Cadastro digital em tablet e geração automática de plantas e memoriais por lote, onde dados e IA "
                     "reduzem horas. Controle de medições e de recebíveis feito pelo sócio de finanças. Falta o principal: atestado de capacidade técnica, que a empresa nova "
                     "não tem.",
        expansao="Depois do primeiro atestado, disputar contratos maiores e atender prefeituras do interior e do sul do Amazonas. Dois contratos ao mesmo tempo diluem o custo fixo "
                 "e mudam a margem. O dossiê recomenda este serviço como segunda linha do BC07, não como negócio de partida.",
    ),
    mercado=dict(
        porque_pvh="A capital tem ocupação informal extensa e saneamento precário. O Estado licitou a regularização do núcleo Mariana em 2025 e o Ministério Público Federal cobra "
                   "da prefeitura e do Incra a regularização da comunidade Nova Colina. O programa estadual Título Já entregou 200 títulos urbanos em Cerejeiras e previa mais "
                   "1.900 famílias no mesmo município.",
        demanda="O mercado não foi medido: há uma licitação estadual identificada, um programa estadual e uma cobrança do Ministério Público. O valor do contrato do núcleo "
                "Mariana não foi encontrado. ESTIMATIVA: 348.980 m² equivalem a cerca de 1.000 lotes. O caso-base assume 840 lotes públicos por ano na maturidade (um núcleo "
                "desse porte a cada 14 meses) e 240 lotes privados. A conta do dossiê é um contrato de 1.000 lotes a R$ 1.500, executado em 12 a 18 meses.",
        clientes="Órgão público: compra por licitação, exige atestado, paga por medição em 60 a 90 dias e para em troca de governo. Loteador: quer vender os lotes com matrícula e "
                 "paga por etapa. Associação de moradores: paga em parcelas por família, com inadimplência.",
        concorrentes="SOLO Topografia e Georreferenciamento, classificada e habilitada na licitação estadual de 2025, e VK Agrimensura e Cartografia, que recorreu. A sede e o "
                     "porte das duas não foram confirmados. No começo, a saída é entrar em consórcio ou como subcontratada de quem já tem atestado.",
        barreiras="Atestado de capacidade técnica para licitar, equipe com várias formações (engenharia ou arquitetura, serviço social, direito), anotação de responsabilidade "
                  "técnica e fôlego de caixa para esperar o pagamento. A licitação de 2025 teve recurso administrativo que durou meses.",
        riscos_comerciais="Atraso de pagamento e paralisação por troca de governo (eleições municipais em outubro de 2028). Licitação por menor preço, com recurso de concorrente. "
                          "Poucos clientes: um contrato perdido ou atrasado derruba o ano. Preço por lote não confirmado. No caso-base a margem é de 11% no ano 3 e o valor presente é negativo.",
    ),
    fontes=[
        ("Governo de Rondônia, Concorrência Eletrônica 90546/2025 (análise de maio de 2026): regularização do núcleo urbano Mariana, 348.980 m², em Porto Velho; SOLO Topografia habilitada",
         "https://rondonia.ro.gov.br/wp-content/uploads/2026/05/Analise-3-CE-90546-2025.pdf", "média"),
        ("Governo de Rondônia, resposta a recurso na mesma licitação (março de 2026): disputa com VK Agrimensura",
         "https://rondonia.ro.gov.br/wp-content/uploads/2026/03/Resposta-Concorrencia-Eletronica-90546-2025.pdf", "média"),
        ("Instituto de Registro Imobiliário do Brasil: programa Título Já entrega 200 títulos urbanos em Cerejeiras e prevê mais 1.900 famílias (data não identificada)",
         "https://irib.org.br/noticias/detalhes/clipping-undefined-tudo-rondonia-imoveis-de-200-familias-carentes-de-cerejeiras-ro-sao-legalizados-com-titulos-definitivos-do-governo-estadual", "baixa"),
        ("Ministério Público Federal em Rondônia: cobrança da regularização fundiária da comunidade Nova Colina, em Porto Velho",
         "https://www.mpf.mp.br/o-mpf/unidades/pr-ro/noticias/mpf-cobra-da-prefeitura-de-porto-velho-ro-e-do-incra-regularizacao-fundiaria-da-comunidade-nova-colina", "média"),
        ("Dossiê de pesquisa do estudo (regularização e meio ambiente, seção 8): preço por lote de R$ 800 a R$ 2.500 e custo direto de 55% a 65% (estimativas não verificadas)", "", "baixa"),
    ],
    operacao=dict(
        estrutura="Sala comercial alugada de 80 m² em Porto Velho (R$ 28 por m²) para projeto, atendimento e arquivo de documentos. Em cada bairro, um ponto de atendimento cedido "
                  "pela prefeitura ou pela associação.",
        equipamentos="Computadores com software de desenho e geoprocessamento, tablets para o cadastro e uma picape leve seminova. A empresa não compra drone nem receptor de "
                     "satélite: contrata o levantamento por diária de topógrafos locais, que cobram preço concorrido.",
        sistemas="Cadastro social em tablet com foto dos documentos e posição do lote. Banco de dados por lote que gera planta, memorial descritivo e lista de beneficiários sem "
                 "redigitação. Painel de medições e de recebíveis por contrato. É onde os sócios de dados e tecnologia reduzem horas por lote.",
        fornecedores="Topógrafos e operadores de drone por diária, projetistas de drenagem quando o núcleo exigir, sociedade de advogados para a análise dos títulos e os pareceres, cartórios "
                     "de registro de imóveis e a empresa líder do consórcio nos primeiros contratos.",
        papel_socios="Um sócio em tempo integral como gestor: licitações, prefeituras, contratos e cobrança. Pode ser um dos advogados, desde que os pareceres saiam pela "
                     "sociedade de advogados. Um sócio engenheiro em 40% do tempo na revisão dos projetos e na formação dos atestados.",
        especialistas="Coordenador técnico, engenheiro ou arquiteto urbanista, como responsável técnico; projetistas de urbanismo e geoprocessamento; assistente social; "
                      "analista ambiental; cadastradores de campo.",
        complexidade="Alta na gestão, média na técnica. Cada lote é um pequeno processo com família, documento, planta e registro. O prazo depende da prefeitura, do cartório e "
                     "de conflitos entre vizinhos. O caixa depende de medições aprovadas pelo órgão.",
    ),
    pessoal=[
        ("Assistente administrativo e de licitações", 1, 2500, 5, "ESTIMATIVA"),
        ("Coordenador técnico, engenheiro ou arquiteto urbanista (responsável técnico)", 1, 8500, 4, "Parâmetros: engenheiro de R$ 6.000 a R$ 9.726"),
        ("Projetista de urbanismo e geoprocessamento", 1, 3500, 6, "ESTIMATIVA: sem dado local"),
        ("Assistente social (cadastro das famílias)", 1, 3500, 6, "ESTIMATIVA: sem dado local"),
        ("Cadastrador de campo", 1, 1800, 6, "Pouco acima do salário mínimo de R$ 1.621"),
        ("Segundo cadastrador de campo", 1, 1800, 12, ""),
        ("Analista ambiental (estudo técnico ambiental dos núcleos)", 1, 4000, 19, "ESTIMATIVA: entra com o primeiro contrato próprio e substitui o estudo contratado por fora"),
        ("Segundo projetista", 1, 3500, 31, "Crescimento do ano 4"),
        ("Auxiliar de atendimento e documentos", 1, 2000, 37, "Crescimento do ano 5"),
    ],
    socios=[
        ("Gestor geral, licitações e contratos", 1, 8000, 1.0, 1, "Tempo integral"),
        ("Engenheiro: revisão dos projetos e atestados", 1, 9700, 0.4, 1, "Dois dias por semana"),
    ],
    encargos=0.36, beneficio=500, encargo_prolabore=0.0,
    investimento=[
        ("Tecnologia e sistemas", "Computadores e software de desenho e geoprocessamento", 40000, 0, 4, 0.0, "Dossiê: R$ 40 mil no conjunto do candidato 1"),
        ("Tecnologia e sistemas", "Cadastro em tablet e banco de dados por lote (inclui 6 tablets)", 25000, 0, 4, 0.0, "ESTIMATIVA: feito pelos sócios; custo de aparelhos, nuvem e integração"),
        ("Instalações e obras", "Adequação e mobília da sala", 10000, 0, 10, 0.0, "ESTIMATIVA"),
        ("Licenças e pré-operacional", "Abertura, registros, certidões, cadastro de fornecedor e primeira garantia de contrato", 20000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Marketing de lançamento", "Visitas a prefeituras, material técnico e apresentação a loteadores", 10000, 0, 0, 0.0, "ESTIMATIVA"),
        ("Veículos", "Picape leve seminova para a equipe de cadastro", "={picape}", 6, 5, 0.45, "ESTIMATIVA: zero km custa R$ 115 mil a R$ 130 mil"),
    ],
    giro=745000, contingencia_pct=0.10, fin_pct=0.0,
    mvp=dict(valor=180000, texto="Nove meses para conseguir o primeiro atestado: entrar como subcontratada ou consorciada em um contrato público e fechar um loteamento privado de "
                               "100 a 200 lotes, com coordenador contratado, um projetista e levantamento por diária. Sem veículo próprio."),
    drivers=[
        ("lotes_pub", "Lotes regularizados por mês em contratos públicos (maduro)", "lotes/mês", 70, "840 por ano: um núcleo de 1.000 lotes a cada 14 meses (dossiê: 12 a 18 meses). ESTIMATIVA", "int", True),
        ("preco_pub", "Preço por lote em contrato público", "R$", 1300, "Dossiê: faixa de R$ 800 a R$ 2.500, referência de R$ 1.500, sem preço local. Licitação por menor preço: 13% abaixo", "brl", True),
        ("lotes_priv", "Lotes regularizados por mês para loteadores e associações (maduro)", "lotes/mês", 20, "ESTIMATIVA: 240 por ano, um ou dois loteamentos pequenos", "int", True),
        ("preco_priv", "Preço por lote de cliente privado", "R$", 1500, "ESTIMATIVA: igual à referência do dossiê para contrato público", "brl"),
        ("topo_lote", "Levantamento topográfico e com drone, por lote", "R$", 90, "ESTIMATIVA: 30 diárias de R$ 2.100 e 2 voos de R$ 5.500 para 1.000 lotes, com folga", "brl"),
        ("campo_lote", "Mobilização, deslocamento, impressão e marcos, por lote", "R$", 50, "ESTIMATIVA", "brl"),
        ("picape", "Preço de uma picape leve seminova", "R$", 95000, "ESTIMATIVA", "brl"),
        ("lotes_ano", "Lotes por ano na maturidade (derivado)", "lotes", "=({lotes_pub}+{lotes_priv})*12", "", "int"),
        ("contrato_ref", "Valor de um contrato público de 1.000 lotes (derivado)", "R$", "=1000*{preco_pub}", "Dossiê: R$ 1,5 milhão com o preço de referência", "brl"),
    ],
    receitas=[
        ("Contratos públicos (Estado e prefeituras)", "lotes/mês", "={lotes_pub}", "={preco_pub}"),
        ("Loteadores e associações de moradores", "lotes/mês", "={lotes_priv}", "={preco_priv}"),
    ],
    cvar=[
        ("Levantamento topográfico e com drone (lotes públicos)", "vol1", "={topo_lote}", 0, "Contratado por diária"),
        ("Mobilização, deslocamento, impressão e marcos (lotes públicos)", "vol1", "={campo_lote}", 0, "Ver premissa"),
        ("Levantamento topográfico e com drone (lotes privados)", "vol2", "={topo_lote}", 0, "Contratado por diária"),
        ("Mobilização, deslocamento, impressão e marcos (lotes privados)", "vol2", "={campo_lote}", 0, "Ver premissa"),
        ("Análise de títulos e pareceres da sociedade de advogados", "rec", 0.08, 0, "ESTIMATIVA: ato privativo de advogado, contratado por fora"),
        ("Projetos complementares de terceiros (drenagem, sondagem)", "rec", 0.01, 0, "ESTIMATIVA: o estudo ambiental é feito pela equipe própria"),
        ("Custas, anotações de responsabilidade técnica e seguro-garantia", "rec", 0.02, 0, "ESTIMATIVA"),
        ("Parte da empresa líder do consórcio, dona do atestado", "rec1", 0.05, 0, "ESTIMATIVA: pesa nos primeiros contratos; mantida como média dos 5 anos"),
        ("Glosas e retenções em medições públicas", "rec1", 0.02, 0, "ESTIMATIVA"),
        ("Inadimplência de clientes privados", "rec2", 0.06, 0, "ESTIMATIVA: parcelas de associações de moradores"),
    ],
    fixos=[
        ("Aluguel da sala comercial (80 m²)", 2240, 1, "R$ 28 por m²"),
        ("Software de desenho, geoprocessamento e nuvem", 1500, 1, "ESTIMATIVA"),
        ("Contabilidade, sistema de gestão e telefonia", 1800, 1, "Parâmetros: contabilidade de R$ 900 a R$ 1.800"),
        ("Custos de licitação: plataformas, certidões e viagens a prefeituras", 1200, 1, "ESTIMATIVA"),
        ("Seguro e manutenção da picape", 1000, 6, "ESTIMATIVA"),
        ("Energia, água, internet e limpeza", 900, 1, "ESTIMATIVA"),
        ("Anuidades de conselho e treinamentos", 500, 3, "ESTIMATIVA"),
    ],
    tributos=dict(regime=1, anexo=6, aliq_excesso=0.17,
                  nota="Engenharia, urbanismo e cadastro: Simples Nacional, Anexo V, que passa ao Anexo III quando salários e pró-labore somam 28% da receita ou mais. Por isso o "
                       "cadastro e o estudo ambiental são feitos com equipe própria registrada. Com R$ 1,5 milhão por ano a alíquota efetiva fica perto de 13,5%."),
    ncg=dict(pmr=75, pme=0, pmp=0, nota="Órgão público paga a medição em 60 a 90 dias, e a medição vem depois do trabalho feito; cliente privado paga em parcelas. Média estimada: 75 dias."),
    maturacao=dict(inicio=6, meses=18, nivel_inicial=0.10, crescimento=(1.10, 1.20, 1.25),
                   nota="Meses 1 a 5: abertura, cadastros de fornecedor, propostas e espera de licitação, sem receita. Mês 6: primeiro trabalho, como subcontratada ou para loteador. "
                        "Primeiro contrato próprio só no ano 2, depois do atestado. Ritmo cheio no mês 24. Crescimento de 25% até o ano 5, com segundo projetista e auxiliar de atendimento."),
    sazonalidade=[0.80, 0.85, 0.95, 1.00, 1.05, 1.10, 1.10, 1.10, 1.05, 1.05, 1.00, 0.95],
    cenarios=dict(
        P=dict(vol=0.65, preco=0.88, cvar=1.08, fixo=1.06, capex=1.10, atraso=6, dur=1.5),
        O=dict(vol=1.25, preco=1.05, cvar=0.97, fixo=1.0, capex=1.0, atraso=0, dur=0.9),
        justificativa="Licitação, poucos clientes e preço não confirmado. O pessimista perde uma licitação em cada três, aceita preço 12% menor e atrasa 6 meses, como aconteceu "
                      "com o recurso na licitação de 2025. O otimista executa perto de 1.350 lotes por ano com preço próximo da referência do dossiê, e só ele paga o custo de capital.",
    ),
    implantacao=dict(
        etapas="Mês 0: abrir a empresa, registrar no conselho de engenharia ou de arquitetura e cadastrar como fornecedora do Estado e das prefeituras. Meses 1 a 5: procurar "
               "consórcio com empresa que tenha atestado, visitar prefeituras e loteadores, montar o cadastro digital. Mês 6: primeiro trabalho. Ano 2: primeiro contrato próprio.",
        prazo="Seis meses até a primeira nota fiscal e de 12 a 18 meses até o primeiro atestado. Uma licitação leva de 3 a 6 meses e pode ter recurso. A execução de um núcleo "
              "leva de 12 a 18 meses.",
        primeiros_clientes="Um loteador ou uma associação de moradores com 100 a 200 lotes, que não exige atestado. Um contrato público como subcontratada ou consorciada, para "
                           "formar o atestado. Prefeituras menores do interior, com editais de menor porte.",
        parcerias="Empresa com atestado para consórcio, topógrafos locais, cartórios de registro de imóveis, defensoria pública e associações de moradores.",
        mvp="Versão de R$ 180 mil por 9 meses para buscar o primeiro atestado. Se não houver contrato público assinado nem loteamento privado em execução ao fim de 9 meses, parar.",
    ),
    riscos=[
        ("Atraso de pagamento do setor público", "Capital de giro para 75 dias, medições mensais, limite de exposição por órgão e parte da receita em clientes privados"),
        ("Empresa nova não tem atestado de capacidade técnica", "Consórcio ou subcontratação nos primeiros contratos; contratar coordenador com acervo técnico próprio"),
        ("Troca de governo paralisa contrato (eleições municipais de 2028)", "Preferir contratos do Estado e de mais de um município; cláusula de pagamento do serviço já executado"),
        ("Recurso administrativo atrasa ou anula a licitação", "Sócios advogados cuidam da habilitação e dos recursos; carteira com várias propostas ao mesmo tempo"),
        ("Conflito entre moradores, área de risco ou de preservação trava o núcleo", "Diagnóstico antes da proposta, estudo ambiental no começo e preço por lote efetivamente registrado só quando o risco for baixo"),
        ("Poucos contratos: perder um derruba a receita do ano", "Equipe de cadastro contratada conforme o contrato; levantamento por diária, sem equipamento próprio"),
    ],
    avaliacao=dict(
        complexidade=dict(regulacao=4, logistica=2, tecnologia=3,
                          nota="Licitação com atestado, lei própria de regularização, cartório e equipe de várias formações; pouca frota e nenhum estoque."),
        risco=dict(mercado=3, preco=4, regulatorio=3, execucao=4, concentracao=4,
                   nota="Demanda concreta mas não medida, menor preço em licitação, poucos clientes e recebimento público lento."),
        escalabilidade=dict(replicabilidade=4, mercado=4, independencia=3,
                            nota="O método serve a qualquer prefeitura de Rondônia e do sul do Amazonas e pede pouco equipamento; depende de atestado e de gestor de contratos."),
        aderencia=dict(engenharia=4, juridico=5, financas=3, dados_ia=4, gestao=4,
                       nota="Bom uso da dupla engenharia e direito, com cadastro e plantas automatizados por dados."),
    ),
)
