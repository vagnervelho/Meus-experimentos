# Estudo de oportunidades de investimento em Porto Velho (RO)

Cinco sócios, R$ 1.000.000 de capital (5 × R$ 200 mil). 38 modelos de negócio pesquisados, modelados com a mesma régua e comparados. Este relatório é gerado pelo mesmo código que gera a planilha: todos os números abaixo são os do cenário base da planilha, salvo indicação.

## 1. Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| `Oportunidades_PVH.xlsx` | Planilha: Dashboard, Portfolio, Sinergias, Instruções, Premissas, Checks, Longlist, Fontes e 38 abas de business case (uma por negócio), todas com fórmulas |
| `pesquisa/` | Dossiês de pesquisa por tema, com fontes e links, e os dados oficiais baixados (IBGE, Banco Central) |
| `gerador/casos/` | Um arquivo por negócio com textos, premissas e fontes (entrada do gerador) |
| `gerador/build.py` | Gera a planilha com fórmulas a partir dos casos |
| `gerador/verificar.py` | Compara a planilha recalculada com o motor de referência em Python (`motor.py`) |
| `gerador/auditar.py` | Auditoria independente: refaz as contas a partir das células, sem usar o motor |
| `gerador/relatorio.py` | Gera este relatório |

## 2. Resposta curta

Dos 38 negócios modelados, 6 pagam o custo de capital no cenário base, já depois de remunerar os sócios que trabalham com pró-labore de mercado: BC36 BPO financeiro, CFO como serviço e controladoria, com vertical rural (47%); BC37 Consultoria e operação de licitações para fornecedores do governo (33%); BC35 Agência de automação e inteligência artificial para pequenas e médias empresas (31%); BC07 Escritório integrado de regularização rural (25%); BC01 Manutenção de ar-condicionado e PMOC por contrato (22%); BC34 Gestão de energia e migração de empresas ao mercado livre (21%). Outros 2 ficam entre o Tesouro IPCA+ (7,7% real) e a taxa mínima do negócio (BC08, BC03). Os demais 30 destroem valor com as premissas adotadas. Nenhum resiste ao cenário pessimista, que combina queda de volume e de preço, custo maior e atraso ao mesmo tempo, com reação só parcial da gestão. A recomendação é começar pequeno, pelos serviços de gestão para empresas, validar preço e demanda com clientes reais antes de desembolsar e manter reserva.

### Como ler os números

Tudo está em reais de hoje, sem inflação. A TIR é real e se compara com a taxa mínima de cada negócio: Tesouro IPCA+ de 7,7% mais um prêmio de 5 a 15 pontos conforme a classe de risco. O pró-labore de mercado já saiu do resultado: VPL positivo significa que o negócio paga os sócios que trabalham e ainda remunera o capital acima da taxa mínima. O investimento total inclui o caixa para atravessar de 18 a 24 meses de formação da carteira, que nos serviços é a maior parte do dinheiro. O cenário pessimista é um choque conjunto (volume de 25% a 35% menor, preço 10% menor, custos maiores e de 3 a 6 meses de atraso) em que a gestão reage só em parte: metade da folha de funcionários acompanha a queda de vendas, e pró-labore e custos fixos seguem o plano (parâmetro editável na aba Premissas). Serve como teste de sobrevivência, não como previsão. A coluna de renda dos sócios soma pró-labore e caixa livre e mostra quanto o negócio sustenta de fato.

## 3. Comparação estruturada

Negócios em ordem do ranking geral. Valores em R$ mil, em reais de hoje. TIR real ao ano. Taxa mínima (TMA) = Tesouro IPCA+ de 7,7% mais prêmio pela classe de risco. VPL esperado pondera pessimista, base e otimista em 25%, 50% e 25%.

| # | Cód. | Negócio | Invest. total | Capital próprio | Receita/mês (ano 3) | EBITDA/mês (ano 3) | Margem EBITDA | Payback (meses) | TIR base | TIR pessim. | TMA | VPL base | VPL esperado | Func. (mês 24) | Sócios dedicados | Nota | Veredito |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | BC36 | BPO financeiro, CFO como serviço e controladoria, com vertica… | 558 | 558 | 218 | 38 | 17% | 39 | 47% | -90% | 16,7% | 728 | 517 | 11 | 2,9 | 94 | ATRATIVO COM RISCO |
| 2 | BC35 | Agência de automação e inteligência artificial para pequenas… | 375 | 375 | 98 | 17 | 17% | 43 | 31% | n/d | 16,7% | 174 | 33 | 4 | 1,6 | 89 | ATRATIVO COM RISCO |
| 3 | BC01 | Manutenção de ar-condicionado e PMOC por contrato | 916 | 916 | 157 | 22 | 14% | 56 | 22% | -27% | 16,7% | 142 | 79 | 12 | 1,5 | 87 | ATRATIVO COM RISCO |
| 4 | BC37 | Consultoria e operação de licitações para fornecedores do gov… | 390 | 390 | 84 | 13 | 16% | 49 | 33% | -62% | 16,7% | 238 | 122 | 5 | 1,4 | 86 | ATRATIVO COM RISCO |
| 5 | BC07 | Escritório integrado de regularização rural | 741 | 741 | 185 | 31 | 17% | 55 | 25% | -55% | 16,7% | 194 | -52 | 6 | 2,5 | 70 | ATRATIVO COM RISCO |
| 6 | BC34 | Gestão de energia e migração de empresas ao mercado livre | 442 | 442 | 60 | 11 | 19% | 57 | 21% | -71% | 16,7% | 59 | -38 | 3 | 1,4 | 66 | ATRATIVO COM RISCO |
| 7 | BC08 | Consultoria ambiental, licenciamento e desembargo de áreas | 662 | 662 | 104 | 14 | 14% | > 60 | 9% | -73% | 16,7% | -150 | -276 | 5 | 1,4 | 51 | MARGINAL |
| 8 | BC03 | Engenharia de segurança contra incêndio | 943 | 943 | 146 | 16 | 11% | > 60 | 13% | -51% | 16,7% | -110 | -132 | 7 | 1,8 | 47 | MARGINAL |
| 9 | BC38 | Construção de kitnets para renda de aluguel | 893 | 893 | 6 | 3 | 50% | > 60 | 0% | -1% | 14,7% | -371 | -394 | 0 | 0,1 | 46 | NÃO ATRATIVO |
| 10 | BC33 | Locação de sistemas solares no telhado de empresas | 972 | 972 | 30 | 16 | 53% | > 60 | 6% | -8% | 16,7% | -257 | -319 | 0 | 0,5 | 38 | NÃO ATRATIVO |
| 11 | BC22 | Biomassa: cavaco e lenha com origem legal para secadores, fri… | 1.852 | 1.102 | 269 | 16 | 6% | > 60 | -5% | -51% | 19,7% | -1.092 | -994 | 6 | 1,2 | 36 | NÃO ATRATIVO |
| 12 | BC23 | Recria e engorda de bovinos em pasto arrendado | 795 | 795 | 44 | 7 | 15% | > 60 | 4% | -6% | 16,7% | -281 | -300 | 0 | 0,1 | 36 | NÃO ATRATIVO |
| 13 | BC26 | Locação de equipamentos leves para construção e eventos | 869 | 869 | 46 | 5 | 12% | > 60 | -11% | -38% | 16,7% | -567 | -600 | 4 | 0,4 | 35 | NÃO ATRATIVO |
| 14 | BC29 | Água de poço como serviço: operação, tratamento, análises e o… | 755 | 755 | 148 | 11 | 7% | > 60 | 4% | -56% | 16,7% | -265 | -288 | 6 | 1,6 | 33 | NÃO ATRATIVO |
| 15 | BC10 | Regularização fundiária urbana para prefeituras, Estado e lot… | 860 | 860 | 133 | 15 | 12% | > 60 | 0% | -77% | 19,7% | -386 | -524 | 7 | 1,4 | 29 | NÃO ATRATIVO |
| 16 | BC18 | Granja de ovos: postura comercial na escala eficiente | 4.556 | 2.462 | 231 | 16 | 7% | > 60 | -15% | -36% | 19,7% | -2.732 | -2.932 | 8 | 0,7 | 28 | NÃO ATRATIVO |
| 17 | BC04 | Engenharia elétrica: laudos, para-raios, subestações e eficiê… | 684 | 684 | 86 | 10 | 12% | > 60 | 8% | -61% | 16,7% | -184 | -244 | 4 | 1,6 | 28 | NÃO ATRATIVO |
| 18 | BC27 | Locação de máquinas pesadas com operador | 1.008 | 777 | 76 | 7 | 9% | > 60 | -4% | -25% | 16,7% | -531 | -584 | 3 | 0,5 | 28 | NÃO ATRATIVO |
| 19 | BC06 | Controle de pragas e limpeza de caixas d'água por contrato | 593 | 593 | 88 | 6 | 7% | > 60 | 2% | -70% | 14,7% | -207 | -244 | 9 | 1,1 | 26 | NÃO ATRATIVO |
| 20 | BC31 | Medicina e segurança do trabalho por assinatura | 1.265 | 1.265 | 182 | 12 | 6% | > 60 | -10% | n/d | 16,7% | -765 | -711 | 7 | 1,8 | 26 | NÃO ATRATIVO |
| 21 | BC09 | Georreferenciamento, topografia e aerolevantamento com drones | 930 | 930 | 80 | 8 | 10% | > 60 | -13% | -58% | 16,7% | -601 | -673 | 5 | 1,0 | 25 | NÃO ATRATIVO |
| 22 | BC13 | Escritório de projetos de crédito rural, seguro rural e consó… | 572 | 572 | 50 | 4 | 7% | > 60 | -11% | -86% | 16,7% | -364 | -382 | 2 | 1,0 | 25 | NÃO ATRATIVO |
| 23 | BC14 | Pulverização agrícola com drones | 927 | 927 | 66 | 8 | 12% | > 60 | -23% | -85% | 19,7% | -700 | -746 | 3 | 0,5 | 25 | NÃO ATRATIVO |
| 24 | BC28 | Estruturas metálicas: galpões rurais e currais | 880 | 880 | 210 | 7 | 3% | > 60 | -9% | -69% | 16,7% | -523 | -562 | 8 | 1,5 | 24 | NÃO ATRATIVO |
| 25 | BC02 | Conformidade e manutenção predial por assinatura | 1.084 | 994 | 297 | 18 | 6% | > 60 | 0% | n/d | 16,7% | -437 | -620 | 18 | 2,6 | 23 | NÃO ATRATIVO |
| 26 | BC30 | Sondagem de solo (SPT) e laboratório de controle de concreto… | 672 | 672 | 48 | 6 | 13% | > 60 | -6% | -45% | 16,7% | -366 | -430 | 4 | 0,7 | 23 | NÃO ATRATIVO |
| 27 | BC25 | Limpa-fossa, hidrojato e banheiros químicos | 2.171 | 1.609 | 116 | 5 | 5% | > 60 | -17% | -41% | 16,7% | -1.420 | -1.526 | 8 | 1,4 | 22 | NÃO ATRATIVO |
| 28 | BC16 | Entreposto e aplicação de calcário para o norte de Rondônia | 2.438 | 1.874 | 506 | 2 | 0% | > 60 | -19% | -62% | 16,7% | -1.521 | -1.536 | 3 | 0,8 | 21 | NÃO ATRATIVO |
| 29 | BC11 | Compliance socioambiental e rastreabilidade bovina para pecua… | 646 | 646 | 46 | -1 | -3% | > 60 | -18% | n/d | 19,7% | -459 | -507 | 2 | 1,2 | 20 | NÃO ATRATIVO |
| 30 | BC20 | Engorda de tambaqui em viveiros escavados arrendados | 1.156 | 1.156 | 80 | 5 | 7% | > 60 | -10% | -39% | 16,7% | -715 | -807 | 4 | 0,3 | 20 | NÃO ATRATIVO |
| 31 | BC15 | Agricultura de precisão: amostragem de solo em grade e mapas… | 926 | 926 | 78 | 3 | 4% | > 60 | -21% | -75% | 16,7% | -701 | -761 | 3 | 1,0 | 18 | NÃO ATRATIVO |
| 32 | BC19 | Fábrica de suplementos minerais e proteinados para bovinos | 3.782 | 3.236 | 870 | 8 | 1% | > 60 | -13% | -68% | 16,7% | -2.049 | -2.174 | 10 | 1,5 | 16 | NÃO ATRATIVO |
| 33 | BC17 | Empreiteira rural: cercas, currais e reforma de pastagem | 1.414 | 1.414 | 128 | -4 | -3% | > 60 | -28% | -93% | 16,7% | -1.217 | -1.355 | 13 | 1,2 | 16 | NÃO ATRATIVO |
| 34 | BC32 | Portaria remota e segurança eletrônica para condomínios | 1.940 | 1.772 | 130 | 13 | 10% | > 60 | -19% | -69% | 19,7% | -1.280 | -1.407 | 12 | 1,6 | 16 | NÃO ATRATIVO |
| 35 | BC05 | Manutenção predial e pequenas obras por licitação | 842 | 842 | 141 | -10 | -7% | > 60 | -39% | n/d | 19,7% | -763 | -816 | 14 | 1,2 | 15 | NÃO ATRATIVO |
| 36 | BC21 | Beneficiamento de tambaqui em cortes | 2.540 | 1.862 | 308 | 6 | 2% | > 60 | -31% | n/d | 19,7% | -2.082 | -2.125 | 11 | 1,2 | 14 | NÃO ATRATIVO |
| 37 | BC24 | Perfuração e manutenção de poços artesianos e semiartesianos | 1.396 | 934 | 140 | -4 | -2% | > 60 | -32% | -77% | 16,7% | -1.225 | -1.321 | 5 | 0,7 | 9 | NÃO ATRATIVO |
| 38 | BC12 | Viveiro de mudas e execução de restauração florestal | 954 | 954 | 94 | 2 | 2% | > 60 | -15% | n/d | 19,7% | -603 | -647 | 8 | 1,2 | 7 | NÃO ATRATIVO |

Notas qualitativas (1 a 5; em complexidade e risco, menor é melhor), ponto de equilíbrio e renda dos sócios:

| # | Cód. | Negócio | Segmento | Complexidade | Risco | Escalabilidade | Aderência | Ponto de equilíbrio (% da receita) | FCL anos 1-5 | Renda anual dos sócios (anos 3-5) | Reserva do R$ 1 mi |
| ---: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | BC36 | BPO financeiro, CFO como serviço e controladori… | Tecnologia e serviços profissionais | 2,5 | 2,8 | 3,3 | 3,8 | 74% | 1.023 | 714 | 442 |
| 2 | BC35 | Agência de automação e inteligência artificial… | Tecnologia e serviços profissionais | 2,0 | 3,0 | 3,3 | 3,6 | 76% | 320 | 335 | 625 |
| 3 | BC01 | Manutenção de ar-condicionado e PMOC por contra… | Engenharia e serviços técnicos | 3,0 | 2,6 | 3,3 | 4,0 | 78% | 404 | 458 | 84 |
| 4 | BC37 | Consultoria e operação de licitações para forne… | Tecnologia e serviços profissionais | 2,0 | 3,2 | 3,0 | 4,2 | 80% | 367 | 322 | 610 |
| 5 | BC07 | Escritório integrado de regularização rural | Serviços ao agronegócio | 3,0 | 3,2 | 3,0 | 4,6 | 73% | 365 | 489 | 259 |
| 6 | BC34 | Gestão de energia e migração de empresas ao mer… | Energia | 2,0 | 3,4 | 3,0 | 4,2 | 76% | 182 | 290 | 558 |
| 7 | BC08 | Consultoria ambiental, licenciamento e desembar… | Saneamento e meio ambiente | 2,5 | 3,0 | 2,7 | 3,6 | 80% | 50 | 285 | 338 |
| 8 | BC03 | Engenharia de segurança contra incêndio | Engenharia e serviços técnicos | 3,0 | 3,2 | 2,3 | 3,6 | 80% | 115 | 447 | 57 |
| 9 | BC38 | Construção de kitnets para renda de aluguel | Construção e locação | 1,2 | 2,0 | 3,3 | 2,4 | 40% | 105 | 35 | 107 |
| 10 | BC33 | Locação de sistemas solares no telhado de empre… | Energia | 1,8 | 3,0 | 3,0 | 3,6 | 31% | -64 | 234 | 28 |
| 11 | BC22 | Biomassa: cavaco e lenha com origem legal para… | Agroindústria | 2,8 | 3,6 | 3,0 | 3,4 | 76% | 240 | 349 | -102 |
| 12 | BC23 | Recria e engorda de bovinos em pasto arrendado | Produção agropecuária | 1,8 | 3,2 | 3,7 | 2,0 | 36% | -82 | 84 | 205 |
| 13 | BC26 | Locação de equipamentos leves para construção e… | Construção e locação | 2,2 | 2,6 | 3,0 | 2,8 | 85% | 94 | 122 | 131 |
| 14 | BC29 | Água de poço como serviço: operação, tratamento… | Saneamento e meio ambiente | 2,5 | 3,0 | 3,3 | 3,8 | 83% | -105 | 277 | 245 |
| 15 | BC10 | Regularização fundiária urbana para prefeituras… | Tecnologia e serviços profissionais | 2,8 | 3,6 | 3,7 | 4,0 | 80% | -321 | 285 | 140 |
| 16 | BC18 | Granja de ovos: postura comercial na escala efi… | Produção agropecuária | 3,2 | 3,6 | 2,7 | 3,2 | 78% | 230 | 196 | -1.462 |
| 17 | BC04 | Engenharia elétrica: laudos, para-raios, subest… | Engenharia e serviços técnicos | 2,8 | 3,2 | 2,3 | 3,2 | 81% | 90 | 329 | 316 |
| 18 | BC27 | Locação de máquinas pesadas com operador | Construção e locação | 2,2 | 3,4 | 2,7 | 2,6 | 82% | 160 | 136 | 223 |
| 19 | BC06 | Controle de pragas e limpeza de caixas d'água p… | Engenharia e serviços técnicos | 2,5 | 2,2 | 3,0 | 3,0 | 89% | -206 | 180 | 407 |
| 20 | BC31 | Medicina e segurança do trabalho por assinatura | Saúde e segurança do trabalho | 2,8 | 2,8 | 2,7 | 4,0 | 85% | -369 | 307 | -265 |
| 21 | BC09 | Georreferenciamento, topografia e aerolevantame… | Serviços ao agronegócio | 2,8 | 3,2 | 3,3 | 2,6 | 86% | -299 | 165 | 70 |
| 22 | BC13 | Escritório de projetos de crédito rural, seguro… | Serviços ao agronegócio | 1,5 | 3,0 | 2,7 | 3,8 | 90% | -257 | 134 | 428 |
| 23 | BC14 | Pulverização agrícola com drones | Serviços ao agronegócio | 2,8 | 3,6 | 3,3 | 3,0 | 81% | -501 | 25 | 73 |
| 24 | BC28 | Estruturas metálicas: galpões rurais e currais | Construção e locação | 2,8 | 3,2 | 3,0 | 3,8 | 90% | -198 | 235 | 120 |
| 25 | BC02 | Conformidade e manutenção predial por assinatura | Engenharia e serviços técnicos | 3,5 | 2,8 | 2,7 | 4,2 | 88% | -200 | 464 | 6 |
| 26 | BC30 | Sondagem de solo (SPT) e laboratório de control… | Engenharia e serviços técnicos | 2,5 | 3,0 | 2,3 | 3,2 | 83% | -104 | 149 | 328 |
| 27 | BC25 | Limpa-fossa, hidrojato e banheiros químicos | Saneamento e meio ambiente | 2,8 | 3,2 | 3,0 | 3,4 | 92% | -741 | 223 | -609 |
| 28 | BC16 | Entreposto e aplicação de calcário para o norte… | Comercialização e logística | 2,2 | 3,2 | 3,0 | 3,0 | 95% | -953 | 37 | -874 |
| 29 | BC11 | Compliance socioambiental e rastreabilidade bov… | Serviços ao agronegócio | 2,2 | 3,6 | 3,7 | 3,8 | 105% | -297 | 138 | 354 |
| 30 | BC20 | Engorda de tambaqui em viveiros escavados arren… | Produção agropecuária | 3,0 | 3,4 | 3,0 | 2,6 | 84% | -498 | 78 | -156 |
| 31 | BC15 | Agricultura de precisão: amostragem de solo em… | Serviços ao agronegócio | 2,2 | 3,0 | 2,3 | 3,2 | 93% | -436 | 110 | 74 |
| 32 | BC19 | Fábrica de suplementos minerais e proteinados p… | Agroindústria | 3,5 | 3,2 | 2,7 | 3,6 | 93% | -2.234 | 72 | -2.236 |
| 33 | BC17 | Empreiteira rural: cercas, currais e reforma de… | Serviços ao agronegócio | 3,0 | 3,4 | 3,3 | 3,4 | 104% | -1.093 | 81 | -414 |
| 34 | BC32 | Portaria remota e segurança eletrônica para con… | Segurança e facilities | 3,5 | 3,6 | 2,7 | 4,0 | 86% | -1.210 | 291 | -772 |
| 35 | BC05 | Manutenção predial e pequenas obras por licitaç… | Engenharia e serviços técnicos | 2,5 | 3,8 | 3,0 | 4,0 | 133% | -1.045 | 35 | 158 |
| 36 | BC21 | Beneficiamento de tambaqui em cortes | Agroindústria | 3,8 | 3,6 | 3,0 | 3,2 | 94% | -1.274 | 114 | -862 |
| 37 | BC24 | Perfuração e manutenção de poços artesianos e s… | Saneamento e meio ambiente | 3,2 | 3,2 | 2,3 | 2,8 | 107% | -661 | 27 | 66 |
| 38 | BC12 | Viveiro de mudas e execução de restauração flor… | Saneamento e meio ambiente | 3,2 | 3,6 | 2,3 | 2,6 | 97% | -282 | 161 | 46 |

## 4. Ranking

### Critérios e pesos do ranking geral

A nota de cada critério é a posição relativa do negócio entre os 38 (o melhor recebe 1, o pior 0). Quem não atinge o mínimo do critério recebe zero nele. A nota geral é a soma ponderada, de 0 a 100. Pesos e mínimos são editáveis no Dashboard.

| Critério | Peso | Sentido | Mínimo para pontuar |
| --- | ---: | --- | --- |
| Retorno: TIR real no cenário base | 20% | maior é melhor | Tesouro IPCA+ (7,7%) |
| Criação de valor: VPL esperado ÷ investimento total | 15% | maior é melhor | 0 |
| Margem de segurança: ponto de equilíbrio em % da receita estabilizada | 15% | menor é melhor | 100% |
| Liquidez: payback simples (meses) | 10% | menor é melhor | 60 |
| Geração de caixa: FCL dos anos 1 a 5 (sem o desembolso inicial) | 10% | maior é melhor | 0 |
| Risco (nota 1-5) | 10% | menor é melhor | — |
| Complexidade operacional (nota 1-5) | 5% | menor é melhor | — |
| Escalabilidade (nota 1-5) | 10% | maior é melhor | — |
| Aderência às competências dos sócios (nota 1-5) | 5% | maior é melhor | — |

### Rankings temáticos (10 primeiros)

**Ranking geral** (Nota): 1º BC36 BPO financeiro, CFO como serviço e cont… (94); 2º BC35 Agência de automação e inteligência art… (89); 3º BC01 Manutenção de ar-condicionado e PMOC po… (87); 4º BC37 Consultoria e operação de licitações pa… (86); 5º BC07 Escritório integrado de regularização r… (70); 6º BC34 Gestão de energia e migração de empresa… (66); 7º BC08 Consultoria ambiental, licenciamento e… (51); 8º BC03 Engenharia de segurança contra incêndio (47); 9º BC38 Construção de kitnets para renda de alu… (46); 10º BC33 Locação de sistemas solares no telhado… (38).

**Melhores retornos** (TIR real base): 1º BC36 BPO financeiro, CFO como serviço e cont… (47%); 2º BC37 Consultoria e operação de licitações pa… (33%); 3º BC35 Agência de automação e inteligência art… (31%); 4º BC07 Escritório integrado de regularização r… (25%); 5º BC01 Manutenção de ar-condicionado e PMOC po… (22%); 6º BC34 Gestão de energia e migração de empresa… (21%); 7º BC03 Engenharia de segurança contra incêndio (13%); 8º BC08 Consultoria ambiental, licenciamento e… (9%); 9º BC04 Engenharia elétrica: laudos, para-raios… (8%); 10º BC33 Locação de sistemas solares no telhado… (6%).

**Maior geração de caixa** (FCL anos 1-5, sem o desembolso inicial (R$ mil)): 1º BC36 BPO financeiro, CFO como serviço e cont… (1.023); 2º BC01 Manutenção de ar-condicionado e PMOC po… (404); 3º BC37 Consultoria e operação de licitações pa… (367); 4º BC07 Escritório integrado de regularização r… (365); 5º BC35 Agência de automação e inteligência art… (320); 6º BC22 Biomassa: cavaco e lenha com origem leg… (240); 7º BC18 Granja de ovos: postura comercial na es… (230); 8º BC34 Gestão de energia e migração de empresa… (182); 9º BC27 Locação de máquinas pesadas com operador (160); 10º BC03 Engenharia de segurança contra incêndio (115).

**Menor investimento** (Investimento total (R$ mil)): 1º BC35 Agência de automação e inteligência art… (375); 2º BC37 Consultoria e operação de licitações pa… (390); 3º BC34 Gestão de energia e migração de empresa… (442); 4º BC36 BPO financeiro, CFO como serviço e cont… (558); 5º BC13 Escritório de projetos de crédito rural… (572); 6º BC06 Controle de pragas e limpeza de caixas… (593); 7º BC11 Compliance socioambiental e rastreabili… (646); 8º BC08 Consultoria ambiental, licenciamento e… (662); 9º BC30 Sondagem de solo (SPT) e laboratório de… (672); 10º BC04 Engenharia elétrica: laudos, para-raios… (684).

**Menor complexidade** (Nota 1-5): 1º BC38 Construção de kitnets para renda de alu… (1,2); 2º BC13 Escritório de projetos de crédito rural… (1,5); 3º BC23 Recria e engorda de bovinos em pasto ar… (1,8); 4º BC33 Locação de sistemas solares no telhado… (1,8); 5º BC34 Gestão de energia e migração de empresa… (2,0); 6º BC35 Agência de automação e inteligência art… (2,0); 7º BC37 Consultoria e operação de licitações pa… (2,0); 8º BC11 Compliance socioambiental e rastreabili… (2,2); 9º BC15 Agricultura de precisão: amostragem de… (2,2); 10º BC16 Entreposto e aplicação de calcário para… (2,2).

**Maior escalabilidade** (Nota 1-5): 1º BC10 Regularização fundiária urbana para pre… (3,7); 2º BC11 Compliance socioambiental e rastreabili… (3,7); 3º BC23 Recria e engorda de bovinos em pasto ar… (3,7); 4º BC01 Manutenção de ar-condicionado e PMOC po… (3,3); 5º BC09 Georreferenciamento, topografia e aerol… (3,3); 6º BC14 Pulverização agrícola com drones (3,3); 7º BC17 Empreiteira rural: cercas, currais e re… (3,3); 8º BC29 Água de poço como serviço: operação, tr… (3,3); 9º BC35 Agência de automação e inteligência art… (3,3); 10º BC36 BPO financeiro, CFO como serviço e cont… (3,3).

**Melhor aproveitamento das competências** (Nota 1-5): 1º BC07 Escritório integrado de regularização r… (4,6); 2º BC02 Conformidade e manutenção predial por a… (4,2); 3º BC34 Gestão de energia e migração de empresa… (4,2); 4º BC37 Consultoria e operação de licitações pa… (4,2); 5º BC01 Manutenção de ar-condicionado e PMOC po… (4,0); 6º BC05 Manutenção predial e pequenas obras por… (4,0); 7º BC10 Regularização fundiária urbana para pre… (4,0); 8º BC31 Medicina e segurança do trabalho por as… (4,0); 9º BC32 Portaria remota e segurança eletrônica… (4,0); 10º BC11 Compliance socioambiental e rastreabili… (3,8).

Os rankings de menor investimento, menor complexidade e maior escalabilidade não olham retorno: vários dos primeiros colocados têm VPL negativo. Leia sempre junto com o veredito.

## 5. Recomendação

### Merecem aprofundamento

BC36 BPO financeiro, CFO como serviço e controladoria, com vertical rural: investimento de R$ 558 mil, TIR real de 47% ao ano, VPL de R$ 728 mil e renda de R$ 714 mil por ano para os sócios na maturidade. Validar: mensalidade de R$ 2 mil e ritmo de 3 a 4 contratos novos por mês, com 15 empresários e 5 fazendas. BC37 Consultoria e operação de licitações para fornecedores do governo: investimento de R$ 390 mil, TIR real de 33% ao ano, VPL de R$ 238 mil e renda de R$ 322 mil por ano para os sócios na maturidade. Validar: mensalidade e comissão de êxito com 10 fornecedores que já vendem ao governo. BC35 Agência de automação e inteligência artificial para pequenas e médias empresas: investimento de R$ 375 mil, TIR real de 31% ao ano, VPL de R$ 174 mil e renda de R$ 335 mil por ano para os sócios na maturidade. Validar: mensalidade de R$ 1,5 mil e cancelamento, com 5 pilotos pagos em escritórios conhecidos. BC07 Escritório integrado de regularização rural: investimento de R$ 741 mil, TIR real de 25% ao ano, VPL de R$ 194 mil e renda de R$ 489 mil por ano para os sócios na maturidade. Validar: pacote de R$ 40 mil com 10 a 15 produtores embargados e o prazo real de desembargo. BC01 Manutenção de ar-condicionado e PMOC por contrato: investimento de R$ 916 mil, TIR real de 22% ao ano, VPL de R$ 142 mil e renda de R$ 458 mil por ano para os sócios na maturidade. Validar: R$ 80 por aparelho por mês e produtividade de 280 aparelhos por equipe, com 10 cotações. BC34 Gestão de energia e migração de empresas ao mercado livre: investimento de R$ 442 mil, TIR real de 21% ao ano, VPL de R$ 59 mil e renda de R$ 290 mil por ano para os sócios na maturidade. Validar: comissão paga pelas comercializadoras e mensalidade de gestão com 10 empresas de média tensão.

### Prova de robustez

Duas provas feitas fora da planilha com o mesmo modelo, para os negócios que pagam o custo de capital. BC36: 47% no caso base, 29% sem crescimento depois do mês 24 e 26% com a carteira demorando 50% mais para encher; BC37: 33% no caso base, 24% sem crescimento depois do mês 24 e 19% com a carteira demorando 50% mais para encher; BC35: 31% no caso base, 31% sem crescimento depois do mês 24 e 13% com a carteira demorando 50% mais para encher; BC07: 25% no caso base, 29% sem crescimento depois do mês 24 e 12% com a carteira demorando 50% mais para encher; BC01: 22% no caso base, 18% sem crescimento depois do mês 24 e 11% com a carteira demorando 50% mais para encher; BC34: 21% no caso base, -5% sem crescimento depois do mês 24 e 11% com a carteira demorando 50% mais para encher. Só merece prioridade quem fica acima da taxa mínima (16,7% na classe de risco 3) nas duas provas. Quem depende de crescer depois do segundo ano, ou de encher a carteira no prazo, deve começar pela versão reduzida.

### Não recomendados agora

10 negócios pedem mais capital próprio que o R$ 1 milhão dos sócios, alguns já contando com financiamento de parte dos equipamentos: BC19 Fábrica de suplementos minerais e proteinados para bovinos (R$ 3,24 milhões); BC18 Granja de ovos (R$ 2,46 milhões); BC16 Entreposto e aplicação de calcário para o norte de Rondônia (R$ 1,87 milhão); BC21 Beneficiamento de tambaqui em cortes (R$ 1,86 milhão); BC32 Portaria remota e segurança eletrônica para condomínios (R$ 1,77 milhão); BC25 Limpa-fossa (R$ 1,61 milhão); BC17 Empreiteira rural (R$ 1,41 milhão); BC31 Medicina e segurança do trabalho por assinatura (R$ 1,27 milhão); BC20 Engorda de tambaqui em viveiros escavados arrendados (R$ 1,16 milhão); BC22 Biomassa (R$ 1,10 milhão). Os negócios de ativo pesado, de produto agrícola ou de obra (calcário, pescado, biomassa, ovos, poços, limpa-fossa, máquinas, estruturas metálicas) pedem escala e capital de giro maiores que R$ 1 milhão ou entregam margem de 0% a 10%, que não paga o risco. As alternativas passivas usadas como régua rendem menos que o custo de capital: BC23 Recria e engorda de bovinos em pasto arrendado com TIR real de 4%; BC33 Locação de sistemas solares no telhado de empresas com TIR real de 6%; BC38 Construção de kitnets para renda de aluguel com TIR real de 0%. Para comparação, o Tesouro IPCA+ paga 7,7% real sem trabalho e sem risco de negócio.

### Alocação sugerida do R$ 1 milhão

A carteira marcada na aba Portfolio (BC36 + BC37) é a combinação de maior VPL que cabe no capital e no tempo dos cinco sócios: usa R$ 948 mil, ocupa o equivalente a 4,2 sócios em tempo integral, soma VPL de R$ 966 mil no cenário base (R$ 639 mil no esperado, que pondera os três cenários) e sustenta renda de R$ 1,04 milhão por ano na maturidade. Não desembolse tudo de uma vez. Fase 1 (até 6 meses): versões reduzidas, cerca de R$ 290 mil ao todo, para confirmar preço e ritmo de venda. Fase 2: completar o plano só do que confirmou. O plano base já prevê consumir R$ 830 mil até o mês 12, entre implantação e formação da carteira. No cenário pessimista o consumo chegaria a R$ 1,11 milhão no mês 12 e o caixa planejado da carteira acabaria no mês 10; desse consumo, R$ 297 mil são pró-labore pago aos próprios sócios. O sinal aparece cedo: no mês 9 a receita mensal do pessimista é de R$ 31 mil, contra R$ 97 mil no plano. Regra sugerida, a combinar por escrito antes de começar: se no mês 9 a receita estiver abaixo de 60% do plano, corta-se custo fixo e pró-labore ou encerra-se a frente, em vez de aportar mais.

### Próximos 90 dias

1) Entrevistar de 10 a 15 clientes-alvo de cada negócio escolhido e pedir proposta de preço de dois concorrentes: quase todos os preços das abas são estimativas sem confirmação local. 2) Vender antes de montar: fechar de 3 a 5 contratos-piloto pagos. 3) Trocar na planilha as premissas destacadas em amarelo pelos valores apurados e reler veredito, TIR e caixa. 4) Decidir quais sócios trabalham em tempo integral e o pró-labore de cada um. 5) Abrir a empresa no Simples Nacional com o contador e confirmar o anexo de cada serviço. 6) Fixar por escrito os gatilhos de parada e a regra de novos aportes.

## 6. Oportunidades combináveis em um grupo empresarial

### GRUPO 1 — ESCRITÓRIO DE GESTÃO PARA EMPRESAS (recomendado como ponto de partida)

Negócios: BC36 BPO financeiro, CFO como serviço e controladoria,… (TIR 47%, VPL R$ 728 mil); BC37 Consultoria e operação de licitações para fornece… (TIR 33%, VPL R$ 238 mil); BC35 Agência de automação e inteligência artificial pa… (TIR 31%, VPL R$ 174 mil); BC34 Gestão de energia e migração de empresas ao merca… (TIR 21%, VPL R$ 59 mil).

- **Tese:** Um só escritório vende quatro serviços à mesma carteira de pequenas e médias empresas de Porto Velho: financeiro terceirizado e direção financeira, operação de licitações, automação com inteligência artificial e gestão de energia. São os negócios de menor capital do estudo e os que mais usam o que os cinco sócios já sabem fazer: finanças, precificação, dados, tecnologia, direito e engenharia.
- **O que compartilham:** Sala, recepção, contabilidade, sistemas internos, marca, vendedor e, principalmente, a carteira: o cliente do financeiro é o candidato natural à assessoria de licitações, à automação e à auditoria de energia. O sócio de tecnologia atende as quatro frentes; o advogado cuida dos contratos de todas.
- **Efeito econômico:** A economia de estrutura é pequena em reais, porque são escritórios leves. O ganho maior não está na planilha: custo de venda menor (um cliente compra o segundo serviço sem nova prospecção) e menos cancelamento. Use a premissa editável abaixo para testar de 10% a 30%.
- **Ordem de implantação:** 1º o financeiro terceirizado, que gera receita recorrente e conhece os números do cliente. 2º a operação de licitações, entre os meses 6 e 12, vendida primeiro à própria carteira. 3º automação com IA, como produto para os clientes já atendidos. 4º gestão de energia, só se aparecer demanda na carteira: no caso isolado ela depende de crescer depois do mês 24 para pagar o custo de capital.
- **Riscos do conjunto:** Todos dependem de vender serviço novo a empresários conservadores, com preços que o estudo não conseguiu confirmar em Porto Velho. Abrir as quatro frentes ao mesmo tempo dispersa os sócios: o mesmo sócio aparece em mais de um caso (finanças, precificação e tecnologia), e a soma das dedicações precisa ser conferida pessoa a pessoa, não só no total.

### GRUPO 2 — REGULARIZAÇÃO RURAL E AMBIENTAL (segunda frente, para engenharia e advocacia)

Negócios: BC07 Escritório integrado de regularização rural (TIR 25%, VPL R$ 194 mil); BC08 Consultoria ambiental, licenciamento e desembargo… (TIR 9%, VPL R$ -150 mil); BC13 Escritório de projetos de crédito rural, seguro r… (TIR -11%, VPL R$ -364 mil); BC09 Georreferenciamento, topografia e aerolevantament… (TIR -13%, VPL R$ -601 mil); BC11 Compliance socioambiental e rastreabilidade bovin… (TIR -18%, VPL R$ -459 mil).

- **Tese:** Um escritório técnico tira o produtor do embargo e mantém a fazenda regular: medição, cadastro ambiental, licenciamento, projeto de crédito e rastreabilidade do rebanho. É a forma de entrar no agronegócio com serviço, sem terra, sem rebanho e sem risco de safra.
- **O que compartilham:** Engenheiros, equipe de campo, caminhonete, drone e receptores de satélite, base de imagens e o mesmo cliente, o pecuarista médio. Os honorários jurídicos de defesa e desembargo ficam em uma sociedade de advogados separada, como manda a regra da advocacia, e não entram nos números destas abas.
- **Efeito econômico:** Os casos isolados de georreferenciamento, crédito rural e rastreabilidade não pagam o custo de capital. Como linhas do escritório integrado, usam a equipe e os equipamentos já pagos: a economia de estrutura aqui é maior que no Grupo 1 (teste de 20% a 40%).
- **Ordem de implantação:** 1º o escritório integrado de regularização (pacote técnico por propriedade). 2º consultoria e licenciamento ambiental com a mesma equipe. 3º projetos de crédito rural e rastreabilidade como serviços adicionais ao cliente já regularizado, sem estrutura própria.
- **Riscos do conjunto:** Preço do pacote sem confirmação local, recebimento lento de cliente descapitalizado e risco de anistia ou mudança de regra dos embargos. Exige engenheiro agrônomo ou florestal e agrimensor credenciado, que o grupo precisa contratar.

### GRUPO 3 — SERVIÇOS TÉCNICOS PREDIAIS POR CONTRATO (só com gestor de operações forte)

Negócios: BC01 Manutenção de ar-condicionado e PMOC por contrato (TIR 22%, VPL R$ 142 mil); BC03 Engenharia de segurança contra incêndio (TIR 13%, VPL R$ -110 mil); BC04 Engenharia elétrica: laudos, para-raios, subestaç… (TIR 8%, VPL R$ -184 mil); BC06 Controle de pragas e limpeza de caixas d'água por… (TIR 2%, VPL R$ -207 mil); BC02 Conformidade e manutenção predial por assinatura (TIR 0%, VPL R$ -437 mil).

- **Tese:** Uma empresa de manutenção e conformidade para prédios: ar-condicionado com plano de manutenção, certificado dos Bombeiros, laudos elétricos e controle de pragas. O cliente é o mesmo (clínicas, escolas, varejo, condomínios e órgãos públicos) e a obrigação legal se renova todo ano.
- **O que compartilham:** Galpão, picapes, técnico de segurança, engenheiro responsável, sistema de ordens de serviço, vendedor e contratos.
- **Efeito econômico:** O caso que junta tudo em uma assinatura única (BC02) sai pior que a climatização sozinha: a estrutura completa custa caro antes de a carteira encher. O caminho é começar por uma especialidade e acrescentar as outras à carteira já conquistada.
- **Ordem de implantação:** 1º climatização por contrato. 2º segurança contra incêndio, que tem a mesma lista de clientes. 3º laudos elétricos. 4º controle de pragas por parceiro, sem equipe própria.
- **Riscos do conjunto:** É negócio de gente e de frota: muitos funcionários, rotatividade de técnicos e margem apertada. Consome quase todo o capital dos sócios para um retorno pouco acima do custo de capital e concorre com dezenas de empresas já instaladas.

### GRUPO 4 — SERVIÇOS DE CAMPO AO PRODUTOR (registrado para comparação; não recomendado com os números atuais)

Negócios: BC14 Pulverização agrícola com drones (TIR -23%, VPL R$ -700 mil); BC15 Agricultura de precisão: amostragem de solo em gr… (TIR -21%, VPL R$ -701 mil); BC09 Georreferenciamento, topografia e aerolevantament… (TIR -13%, VPL R$ -601 mil); BC17 Empreiteira rural: cercas, currais e reforma de p… (TIR -28%, VPL R$ -1.217 mil).

- **Tese:** Drones de pulverização, amostragem de solo, georreferenciamento e obras de cercas e currais usam a mesma frota, os mesmos operadores e visitam o mesmo produtor. Em tese um grupo só dilui a ociosidade da entressafra.
- **O que compartilham:** Caminhonetes, drones, receptores de satélite, operadores de campo e o relacionamento com produtores, revendas e cooperativas.
- **Efeito econômico:** Mesmo com estrutura compartilhada o grupo não fecha a conta: a área de lavoura ao alcance de Porto Velho é pequena para ocupar as equipes o ano inteiro e o preço por hectare é disputado por prestadores sem custo fixo.
- **Ordem de implantação:** Só faria sentido como extensão do Grupo 2, usando equipe e equipamentos já pagos, e depois de contratos firmados com dois ou três produtores grandes.
- **Riscos do conjunto:** Sazonalidade forte, chuva de novembro a abril, equipamento que perde valor rápido e dependência de poucos clientes.

A aba Sinergias da planilha simula cada grupo com um percentual editável de economia nos custos fixos compartilhados. A aba Portfolio soma qualquer combinação marcada e mostra capital, sócios ocupados, caixa conjunto e TIR do conjunto.

## 7. Método

- **Duas etapas.** Primeiro a pesquisa: 65 ideias na lista longa (aba Longlist), dossiês por tema em `pesquisa/` com fontes e links, e seleção dos 38 modelos. Depois a planilha.
- **Projeção.** 24 meses mensais e anos 3, 4 e 5, em reais constantes. Cada aba traz volume, preço, receita bruta, tributos, receita líquida, custos variáveis e fixos, folha, pró-labore, EBITDA, depreciação, EBIT, resultado financeiro, lucro líquido, capital de giro, investimentos, fluxo de caixa livre e saldo de caixa.
- **Pró-labore, salários e lucros.** Sócio que trabalha recebe pró-labore de mercado, lançado como custo. Funcionários têm salário, encargos e benefícios. A distribuição de lucros é o caixa que sobra acima do capital de giro. Lucro contábil e caixa aparecem em linhas separadas.
- **Taxa de desconto.** Tesouro IPCA+ de 7,7% real mais prêmio de 5, 7, 9, 12 ou 15 pontos conforme a classe de risco do negócio (média das notas de risco). VPL e TIR usam datas (XNPV e XIRR).
- **Valor residual.** No ano 5, o maior entre liquidar os ativos mais o capital de giro e vender o negócio por um múltiplo do fluxo de caixa livre (de 1 a 3 vezes, conforme o risco). A TIR sem valor residual também é mostrada.
- **Cenários.** Pessimista, base e otimista por negócio, com multiplicadores de volume, preço, custos, investimento, atraso e duração da maturação. Nos cenários, metade da folha de funcionários acompanha a variação de volume (parâmetro editável). Tornado com seis choques de 10%.
- **Tributos.** Simples Nacional por anexo, com fator R, ou alíquotas fixas de lucro presumido e atividade rural, conforme o negócio.
- **Capital.** Investimento total = desembolso inicial + contingência de 10% + capital de giro para atravessar a formação da carteira. A planilha mostra reserva remanescente do R$ 1 milhão, aporte adicional em cada cenário, versão reduzida (fase 1) e capacidade de autofinanciar.

## 8. Validação

A planilha foi recalculada no LibreOffice e conferida por dois caminhos independentes entre si.

| Verificação | O que confere | Resultado |
| --- | --- | --- |
| `verificar.py` | Painéis dos três cenários, tornado, todas as linhas do bloco base, resumo anual, notas, Dashboard e Portfolio contra o motor em Python | 24.757 comparações, 0 falhas, 0 células com erro |
| `auditar.py` | Identidades contábeis linha a linha nos 342 blocos (receita, tributos, margens, EBITDA, EBIT, lucro, capital de giro, fluxo de caixa, caixa(t) = caixa(t−1) + fluxo do acionista); VPL, TIR e paybacks refeitos das células; cada célula do Dashboard aponta para a aba e o indicador certos; nota e ranking refeitos; fórmulas com o mesmo padrão em todas as colunas; nenhuma referência quebrada | 744.960 verificações sobre 380 mil fórmulas, 0 falhas |
| Teste dinâmico | Troca do juro sem risco, da reação da equipe, de um preço e da carteira marcada; recálculo e nova auditoria | Dashboard, Portfolio e abas mudaram de forma coerente; 0 falhas |

A auditoria encontrou uma inconsistência de convenção, já corrigida: o fator de desconto do payback descontado usava meses ÷ 12 e o VPL usava dias ÷ 365. Hoje os dois usam a mesma base de dias.

Para repetir: `python3 build.py saida.xlsx`, abrir e salvar no LibreOffice ou no Excel, `python3 verificar.py recalculada.xlsx` e `python3 auditar.py saida.xlsx recalculada.xlsx`, dentro de `gerador/`.

## 9. Limites

Pesquisa feita em fontes públicas, sem visita a campo e sem cotação formal. Demanda e concorrência vêm de bases oficiais (IBGE, Banco Central, portais de compras) e de páginas de empresas; preços e produtividade são, na maioria, estimativas marcadas como tal em cada aba. A tributação segue as regras atuais do Simples Nacional e do Lucro Presumido, sem a transição da reforma tributária de 2027 a 2033. O modelo não trata imposto de renda da pessoa física dos sócios. Nenhum resultado é promessa de retorno: a planilha serve para comparar alternativas com a mesma régua e para testar premissas.

- Quase todos os preços e produtividades são estimativas sem cotação local. Estão marcados como ESTIMATIVA ou VALIDAR nas premissas de cada aba.
- No Excel, a função de TIR por datas pode não convergir em fluxos muito negativos; nesses casos a célula mostra "n/d". Isso não muda veredito nem ranking, porque TIR abaixo do Tesouro já não pontua.
- O cenário pessimista é um teste de estresse conjunto, não uma previsão.
