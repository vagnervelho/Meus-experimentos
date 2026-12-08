# Dossiê 05 — Serviços técnicos prediais e industriais com contratos recorrentes em Porto Velho (RO)

Data de referência: 07/12/2026. Área de estudo: Porto Velho (RO) e região.

## Como ler este dossiê

- **Método:** 21 buscas na web (teto de 22), lendo apenas os trechos devolvidos pela busca. Nenhuma página foi aberta na íntegra. Por isso, um número "da web" só recebe confiança "alta" quando o trecho trouxe valor, órgão e data explícitos; nos demais casos fica em "média" ou "baixa".
- **Dados locais do IBGE (sem gastar busca):** boa parte dos números de demanda e de concorrência vem do arquivo já baixado `pesquisa/dados/cempre_9418_pvh_todas_classes_cnae_2024.json` (Cadastro Central de Empresas, CEMPRE 2024, por classe CNAE, município de Porto Velho) e de duas consultas novas à API do IBGE (Censo 2022, tabelas 6326 e 4711). O CEMPRE conta empresas e organizações formais ativas; não inclui MEI `[CM-NV]`. O número de MEIs vem da tabela 9597 (2022), só por seção de atividade.
- **`[CM-NV]`** = "[conhecimento do modelo, não verificado]". É o que eu sabia antes da pesquisa e não consegui confirmar nos trechos. Vale como hipótese a cotar, não como dado.
- **ESTIMATIVA** = conta minha, com a fórmula ao lado. Quase todos os preços privados usados nas contas são `[CM-NV]`: a pesquisa só encontrou preços de contratos públicos (ver Lacunas).
- **Parâmetros de custo** (salários, encargos, veículos, combustível, aluguel) vêm do dossiê `09_parametros_custos_precos.md` e do briefing: eletricista R$ 2.100/mês, servente R$ 1.741/mês, engenheiro R$ 9.726/mês, encargos de 36% (Simples, Anexo III) ou 61% (Anexo IV), Fiat Strada a R$ 128 mil, gasolina a R$ 7,40/L, galpão a R$ 12/m2, ISS de 5%.
- Tentei consultar o PNCP e o CNES direto por API: a rede da sessão bloqueou os dois. Nomes de contratadas e valores unitários de vários contratos ficaram sem confirmação.

## Resumo dos vereditos

| # | Candidato | Veredito | Em uma linha |
|---|-----------|----------|--------------|
| 1 | Climatização, PMOC e refrigeração comercial | FORTE | Obrigação legal + calor o ano todo + 81 empresas formais com média de 3 pessoas cada; investimento baixo e escalável por equipe. Pregão público tem preço predatório |
| 2 | Segurança contra incêndio (projeto, instalação, manutenção, brigada) | MEDIO | Certificado do CBMRO vale 1 ano, o que gera recorrência; mas não achei volume de vistorias nem preços locais, e recarga de extintor é commodity |
| 3 | Elétrica, subestações, SPDA, laudos NR-10/NR-12, eficiência energética | MEDIO | Energia a R$ 1,00/kWh dá argumento de venda; receita é mais por projeto que recorrente e exige engenheiro eletricista sócio ou contratado |
| 4 | Manutenção predial e pequenas obras por licitação | MEDIO | Volume grande (72 mil servidores em 131 órgãos), mas margem de 5% a 10%, exigência de atestados e capital de giro pesado |
| 5 | Controle de pragas e limpeza de caixas d'água | MEDIO | Investimento baixo e recorrência real; mercado local já tem 25 empresas com 296 empregados. Bom como linha complementar, pequeno como negócio único |
| 6 | Lavanderia hospitalar e hoteleira | FRACO | A rede estadual lava dentro de casa (compra insumos e terceiriza só a operação interna); planta hospitalar passa de R$ 1 milhão; demanda privada não confirmada |
| 7 | Limpeza e conservação terceirizada | FRACO | 61 empresas, 2.591 empregados, margem de 3% a 7% e passivo trabalhista; R$ 1 milhão só financia o giro de cerca de 150 postos |
| 8 (novo) | Empresa integrada de conformidade e manutenção predial por assinatura | FORTE | Junta 1, 2, 3 e 5 num contrato mensal para condomínios, clínicas, escolas e varejo; é onde engenharia + direito + tecnologia dos sócios vale mais |

---

## 1. Climatização (instalação, manutenção, PMOC) e refrigeração comercial

### Tese
Montar uma empresa de manutenção de ar-condicionado e frio comercial voltada a contratos mensais com pessoa jurídica: PMOC assinado por responsável técnico, manutenção preventiva e corretiva de splits, VRF e chillers, e, numa segunda fase, câmaras frias e balcões de supermercados, restaurantes e frigoríficos. O cliente compra regularidade legal (Lei 13.589/2018) e disponibilidade, não a visita avulsa. O diferencial possível dos sócios é gestão: PMOC digital por aparelho (QR code, histórico, relatório para a vigilância sanitária), preço por aparelho e indicadores.

### Demanda em Porto Velho/RO (fatos e números)
- **Setor público como base instalada.** A seção "Administração pública, defesa e seguridade social" tinha 131 organizações e 72.139 pessoas ocupadas em Porto Velho (2024; CEMPRE/IBGE [1]; confiança alta). ESTIMATIVA do parque: 72.139 ÷ 4 a 6 pessoas por aparelho `[CM-NV]` = **12 mil a 18 mil aparelhos** só em órgãos públicos.
- **Clientes privados com ambiente de uso coletivo** (2024; [1]; confiança alta): 55 hospitais (10.396 pessoas ocupadas), 912 clínicas e consultórios, 86 serviços de diagnóstico, 646 instituições de ensino, 96 hotéis, 833 restaurantes, 213 farmácias, 115 academias, 369 condomínios com CNPJ.
- **Clientes de frio alimentar** (2024; [1]; confiança alta): 53 hiper e supermercados, 562 minimercados e mercearias, 91 padarias, 20 empresas de abate e produtos de carne (9 de abate de bovinos), 14 fábricas de sorvete, 10 fábricas de bebidas (396 pessoas ocupadas).
- **Licitações recentes em Porto Velho:**
  - Procuradoria Geral do Município, Edital 245/2026: manutenção preventiva e corretiva de climatização com PMOC, 60 meses, valor de **R$ 396.151,00**, sessão em 17/07/2026 ([5]; confiança alta). ESTIMATIVA: 396.151 ÷ 60 = R$ 6.603/mês.
  - Prefeitura, Pregão Eletrônico 90080/2025/SMCL: manutenção de climatização da Superintendência de TI, com julgamento de recurso em dez/2025 ([16]; confiança média; vencedor não aparece no trecho).
  - Prefeitura, estudo técnico preliminar da SEMIAS para manutenção de ar-condicionado ([17]; confiança média; sem valor no trecho).
  - DNIT/RO, Contrato 100/2026: manutenção de ar-condicionado, **R$ 212.345,00** para 20 meses ([6]; confiança média-alta). ESTIMATIVA: R$ 10.617/mês.
  - TRT-14, Contrato 35/2024: manutenção de chiller (compressor parafuso, condensação a água) e splits em RO e AC, **R$ 24.156,70/mês**, total de R$ 724.701,13 ([8]; confiança alta). ESTIMATIVA: 724.701 ÷ 24.157 = 30 meses. O edital estimava R$ 30.181,86/mês ([9]): o contrato saiu 20% abaixo.
  - TRE-RO, Contrato 29/2023: manutenção de sistema VRF Mitsubishi ([15]; confiança média).
- **Clima:** Porto Velho usa ar-condicionado o ano inteiro `[CM-NV]`, o que aumenta a frequência de limpeza e de quebra em relação ao Centro-Sul.
- **Número de aparelhos instalados na cidade e número de PMOCs registrados:** nenhuma evidência encontrada.

### Clientes e preços praticados
| Referência | Valor | Data | Fonte | Confiança |
|---|---|---|---|---|
| Justiça Federal em Rondônia, mapa de preços: split convencional de 12 mil a 18 mil BTU | R$ 145,00 por aparelho (periodicidade não confirmada no trecho) | 2022 | [11] | média-baixa |
| Idem, split de 22 mil a 30 mil BTU | R$ 181,66 por aparelho | 2022 | [11] | média-baixa |
| Idem, split inverter de 12 mil a 18 mil BTU | R$ 168,33 por aparelho | 2022 | [11] | média-baixa |
| Justiça Federal, subseção de Vilhena, Contrato 01/2021: split de 9 mil a 24 mil BTU | R$ 48,00 por aparelho por mês (estimado) | 2021 | [12] | média |
| UNIR, Pregão 15/2018: preventiva de split de 7 mil a 18 mil BTU | R$ 179,45 por aparelho (por intervenção) | 2018 | [13] | média-baixa |
| UNIR, idem, split de 20 mil a 30 mil BTU | R$ 196,33 por aparelho | 2018 | [13] | média-baixa |
| Governo de RO, licitação de 2026: lance equivalente a R$ 22,54 por aparelho por mês, tratado no próprio processo como inexequível | R$ 22,54 | 2026 | [14] (página exata não confirmada) | média |

Leitura: no setor público de Rondônia o preço por aparelho varia de R$ 48/mês (contrato de 2021) a cerca de R$ 145 a R$ 180 por intervenção. Existe lance predatório (R$ 22,54), o que confirma que pregão puro por menor preço destrói margem. Preço privado local (empresa, clínica, condomínio): nenhuma evidência encontrada. **Hipótese de trabalho para a planilha: R$ 70 por split por mês, com peças à parte** (ESTIMATIVA: R$ 48 de 2021 corrigidos em cerca de 25% dão R$ 60; o teto de R$ 145 é de mapa de 2022; faixa de sensibilidade R$ 50 a R$ 110).

### Concorrentes reais
- **FG Tecno Center Serviços de Manutenção** (Av. Calama, 6.339, Aponiã, Porto Velho): contratada do DNIT/RO em 2020 (Contrato 780/2020) e de novo em 2026 (Contrato 100/2026) ([6][7]; confiança média-alta).
- **Ventosul**: contratada do TRE-RO para o sistema VRF (Contrato 29/2023) ([15]; confiança média; sede não confirmada).
- **Prosistem**: venceu pregão municipal de climatização em 2021, citado em parecer de 2025 ([16]; confiança média).
- Empresas listadas em guias locais (porte e situação não verificados): **Norte Sul Climatizadores** (atende também Ariquemes, Ji-Paraná e Humaitá) [18], **Max Refrigeração** (única com menção a câmaras frias e refrigeração industrial) [19], **Tuboar Refrigeração**, **Faustino Climatização**, **E&R Refrigeração** [19], **PRG Refrigeração** [20].
- Contagem: 81 empresas formais na classe CNAE 43.22-3 (instalações hidráulicas, de ventilação e refrigeração), com 257 pessoas ocupadas, 159 assalariados e R$ 3,97 milhões de salários no ano (2024; [1]; confiança alta). ESTIMATIVA: 257 ÷ 81 = **3,2 pessoas por empresa**. Um guia lista 62 empresas de ar-condicionado e outro, 27 de manutenção de refrigeração ([20][21]; confiança baixa). Fora dessa conta estão os MEIs e os informais: a construção tinha 2.344 MEIs em Porto Velho em 2022 ([2]; confiança alta; não há abertura por classe).
- Franquias de climatização presentes: nenhuma evidência encontrada.

### Barreiras de entrada e regulação
- Lei 13.589/2018: PMOC obrigatório em edifícios de uso público e coletivo com climatização artificial; parâmetros na Portaria MS 3.523/1998 e na Resolução RE 09/2003 da ANVISA; fiscalização pela vigilância sanitária `[CM-NV]`. Termos de referência públicos de Rondônia já exigem PMOC e a NBR 13971 ([22]; confiança média).
- Responsável técnico: engenheiro mecânico com registro no CREA-RO e ART do PMOC; há disputa sobre a atribuição de técnicos registrados no CFT para sistemas menores `[CM-NV]`. O grupo tem engenheiros, mas a modalidade (mecânica) precisa ser conferida; se não houver, contratar RT.
- Registro da empresa no CREA-RO; cadastro no Ibama para manuseio de fluidos refrigerantes controlados `[CM-NV]`; NR-10, NR-35 e NR-33 para as equipes `[CM-NV]`.
- Em licitação: atestado de capacidade técnica compatível (na Lei 14.133/2021, até 50% do quantitativo `[CM-NV]`). Empresa nova não tem atestado; o caminho é começar pelo setor privado ou comprar uma empresa com acervo.
- Barreira real: mão de obra. Não encontrei dado de escassez de técnicos em Rondônia (nenhuma evidência encontrada), mas o salário médio do setor é baixo: ESTIMATIVA de R$ 3.972 mil ÷ 159 assalariados ÷ 13 = **R$ 1.920/mês** em 2024 ([1]), o que indica mão de obra pouco qualificada e espaço para reter gente pagando R$ 2.800 a R$ 3.200.

### Unit economics de referência
ESTIMATIVA, por equipe (1 técnico + 1 auxiliar + 1 picape):

| Linha | Conta | R$/mês |
|---|---|---|
| Carteira | 14 aparelhos/dia x 20 dias = 280 aparelhos `[CM-NV]` | — |
| Receita recorrente | 280 x R$ 70 | 19.600 |
| Corretivas, peças, gás e instalações | +40% da recorrente `[CM-NV]` | 7.840 |
| **Receita por equipe** | | **27.440** |
| Salários com encargos | (3.000 + 1.900) x 1,36 | 6.664 |
| Benefícios | 2 x 600 | 1.200 |
| Veículo | depreciação 128.000 x 15% ÷ 12 = 1.600; combustível 1.500 km ÷ 10 km/L x 7,40 = 1.110; seguro e manutenção 700 | 3.410 |
| Peças e consumíveis | 35% das corretivas (2.744) + 600 | 3.344 |
| Simples Nacional | 11,5% da receita `[CM-NV]` | 3.156 |
| **Margem de contribuição** | 27.440 − 17.774 | **9.666 (35%)** |

Empresa com 4 equipes: receita de R$ 109.760/mês (R$ 1,32 milhão/ano). Custos fixos: RT em meio período 5.000 + coordenador 4.500 x 1,36 = 6.120 + administrativo 2.000 x 1,36 = 2.720 + galpão de 150 m2 a R$ 12 = 1.800 + contabilidade, software e telefone 3.000 + comercial 2.000 = R$ 20.640/mês. **EBITDA antes do pró-labore: 4 x 9.666 − 20.640 = R$ 18.024/mês (R$ 216 mil/ano; 16% da receita).** Com 10 equipes e custos fixos de R$ 35 mil: 96.660 − 35.000 = R$ 61.660/mês (R$ 740 mil/ano; 22% de R$ 3,3 milhões).

Investimento (4 equipes): 4 picapes R$ 512 mil (ou locação) + ferramental 4 x R$ 25 mil = R$ 100 mil `[CM-NV]` + estoque R$ 40 mil + giro de 2 meses R$ 180 mil + abertura R$ 20 mil = **cerca de R$ 850 mil** (R$ 400 mil com veículos usados ou alugados).

Participação necessária: 2.800 aparelhos (10 equipes) equivalem a 16% a 23% do parque público estimado, ou a algo como 3% a 5% do parque comercial e institucional da cidade (ESTIMATIVA grosseira; o parque total não foi medido).

Frio alimentar (segunda fase): contrato de manutenção de supermercado na faixa de R$ 3 mil a R$ 10 mil por loja por mês `[CM-NV]`, com plantão 24 horas e técnico mais caro. Não há preço local confirmado.

### Riscos
- Guerra de preço em pregão (lance de R$ 22,54 por aparelho por mês em 2026) e concorrência informal no cliente pequeno.
- Fiscalização do PMOC pela vigilância sanitária de Porto Velho: intensidade desconhecida. Se ninguém fiscaliza, o cliente privado compra por quebra, não por contrato.
- Dependência de técnicos; rotatividade alta; acidente de trabalho em altura.
- Peças e gás chegam do Centro-Sul; estoque mal dimensionado atrasa corretivas.
- O modelo de 4 equipes não remunera 5 sócios. O negócio só faz sentido com meta de 8 a 10 equipes ou dentro da empresa integrada (candidato 8).

### Veredito preliminar: FORTE
Demanda obrigatória e contínua, base pública enorme, concorrência pulverizada (3 pessoas por empresa) e investimento que cabe com folga em R$ 1 milhão. O ponto fraco é a margem em licitação: o plano deve mirar hospitais, clínicas, redes de varejo e condomínios, e usar o setor público só onde houver exigência técnica (chiller, VRF) que afaste o aventureiro.

---

## 2. Engenharia de segurança contra incêndio (projeto, instalação, manutenção, brigada)

### Tese
Empresa que cuida do ciclo completo do certificado do Corpo de Bombeiros: projeto, execução das medidas (extintores, hidrantes, alarme, iluminação de emergência, sprinklers), renovação anual, manutenção e treinamento de brigada. A recorrência vem da validade de um ano do certificado.

### Demanda em Porto Velho/RO (fatos e números)
- **Regra central:** a Lei estadual 3.924/2016 e o Decreto 21.425/2016 regem a segurança contra incêndio em RO; o Auto de Vistoria Contra Incêndio e Pânico (AVCIP) vale **1 ano** a partir da emissão ([24][25]; confiança alta). Exemplo real: o AVCIP do Fórum Trabalhista de Porto Velho tem validade até 11/07/2026 ([29]; confiança alta).
- **Processo simplificado:** a Resolução CBM 79/2014 trata como baixo risco as atividades em área construída de até **750 m2** e emite Auto de Conformidade de Processo Simplificado no lugar do certificado comum ([26]; confiança média; vigência atual não confirmada). Efeito: a maior parte dos pequenos comércios não precisa de engenheiro; o mercado de projeto está nas edificações maiores e de maior risco.
- **Taxa:** a Lei 853/1999 criou a taxa dos serviços do Corpo de Bombeiros (TFUSBM), calculada em UPF-RO e paga antes do serviço ([27][28]; confiança média; valores da tabela não aparecem nos trechos).
- **Número de vistorias, projetos analisados e certificados por ano:** nenhuma evidência encontrada (duas buscas dedicadas, sem resultado).
- **Base potencial** (2024; [1]; confiança alta): 20.167 empresas e organizações formais no município; 369 condomínios; 55 hospitais; 646 instituições de ensino; 96 hotéis; 165 postos de combustíveis; 53 hiper e supermercados. ESTIMATIVA muito grosseira do mercado de engenharia: se 10% a 15% das organizações ocupam mais de 750 m2 ou têm risco elevado `[CM-NV]`, são **2 mil a 3 mil edificações** com renovação anual que exige responsável técnico.
- Órgãos públicos contratam recarga e manutenção de extintores com regularidade: governo de RO (estudo técnico de 2024), Sebrae-RO e TRT-14 (termos de referência de 2024) ([30][32][33]; confiança média).

### Clientes e preços praticados
| Referência | Valor | Data | Fonte | Confiança |
|---|---|---|---|---|
| Recarga de extintor de água pressurizada de 10 L, contrato de órgão federal em Porto Velho | R$ 65,48 | data não identificada | [31] | baixa |
| Recarga de extintor de CO2 de 6 kg, mesmo contrato | R$ 81,30 | data não identificada | [31] | baixa |
| Projeto de prevenção e combate a incêndio | R$ 2 a R$ 6 por m2 | 2026 | `[CM-NV]` | baixa |
| Assessoria de renovação anual do certificado | R$ 800 a R$ 3.000 por edificação | 2026 | `[CM-NV]` | baixa |
| Treinamento de brigada | R$ 150 a R$ 300 por aluno | 2026 | `[CM-NV]` | baixa |

Preços privados locais de projeto, instalação e brigada: nenhuma evidência encontrada.

### Concorrentes reais
- **Extinserv Extintores** (Porto Velho): consultada pelo governo de RO em pesquisa de preços de recarga ([30]; confiança média).
- Guia local lista a categoria "hidrantes e extintores" em Porto Velho, sem nomes no trecho ([35]).
- Projetistas: 358 empresas de engenharia (CNAE 71.12-0) com 1.047 pessoas ocupadas em Porto Velho (2024; [1]; confiança alta); em 12 meses até jul/2026 abriram 77 escritórios de engenharia e fecharam 24 (fonte no dossiê 09; confiança média). Projeto de incêndio é serviço que qualquer engenheiro civil habilitado oferece: oferta farta.
- Empresas de instalação de sprinklers e alarme e escolas de brigada em Porto Velho: nenhuma evidência encontrada.

### Barreiras de entrada e regulação
- Projeto e execução: engenheiro com atribuição (civil, mecânico ou de segurança do trabalho) e ART no CREA-RO `[CM-NV]`.
- Manutenção e recarga de extintores: empresa precisa de registro no Inmetro ([34] e trecho de norma de bombeiros citada na busca; confiança média). O Inmetro publicou em 2026 uma avaliação de resultado regulatório sobre inspeção e manutenção de extintores ([34]): a regra pode mudar; acompanhar.
- Credenciamento de empresas e de instrutores de brigada no CBMRO: regra não localizada (nenhuma evidência encontrada).
- As Instruções Técnicas do CBMRO seguem em boa parte o modelo de São Paulo `[CM-NV]`.

### Unit economics de referência
ESTIMATIVA de carteira madura (todos os tíquetes `[CM-NV]`):
- 300 edificações com contrato anual médio de R$ 6.000 (renovação do certificado + recarga + inspeção de hidrantes e alarme + treinamento) = R$ 1,8 milhão/ano.
- Projetos e instalações avulsos: R$ 1,0 milhão/ano, com margem bruta de 20% a 30%.
- Receita de R$ 2,8 milhões; EBITDA de 15% a 20% = **R$ 420 mil a R$ 560 mil/ano**.
- Equipe: 1 engenheiro (sócio), 1 técnico de segurança, 2 duplas de instaladores, 1 administrativo.
- Investimento: oficina de recarga com registro no Inmetro R$ 150 mil a R$ 300 mil + 2 picapes R$ 256 mil + giro R$ 150 mil = **R$ 550 mil a R$ 700 mil**. Sem oficina própria (terceirizando a recarga), R$ 300 mil a R$ 400 mil.

### Riscos
- Não há número de vistorias do CBMRO: o tamanho do mercado é hipótese.
- Projeto é commodity; recarga de extintor compete por centavos.
- Obra de instalação tem risco de execução e de recebimento.
- Se o processo simplificado for ampliado (autodeclaração), o mercado de engenharia encolhe.

### Veredito preliminar: MEDIO
A validade anual do certificado cria recorrência e os sócios têm engenharia e advocacia para tratar com o Corpo de Bombeiros. Mas faltam dados de volume e preço, a oferta de projetistas é grande e a parte de extintores é guerra de preço. Funciona melhor como linha da empresa integrada (candidato 8) do que sozinha.

---

## 3. Instalações elétricas, subestações, SPDA, laudos (NR-10, NR-12) e eficiência energética

### Tese
Escritório de engenharia elétrica com equipe de campo: laudos obrigatórios (SPDA, prontuário NR-10, NR-12), manutenção preventiva de subestações e grupos geradores por contrato, termografia e, como venda consultiva, eficiência energética (energia a cerca de R$ 1,00/kWh) e operação e manutenção de usinas solares.

### Demanda em Porto Velho/RO (fatos e números)
- **Contratos públicos de manutenção elétrica:** o TRE-RO contratou em 2024 manutenção preventiva e corretiva do sistema elétrico (entrada de energia, subestação, grupo gerador, no-breaks) e itens de SPDA (aterramento, para-raios), registrando que o serviço exige conhecimento técnico que o tribunal não tem ([36][37]; confiança média). A SESAU teve contrato de manutenção de subestação abaixadora e geradores em 2022 ([38]; confiança média). Valores: não aparecem nos trechos.
- **Indústria e grandes consumidores** (2024; [1]; confiança alta): 812 indústrias de transformação (5.301 pessoas ocupadas), 55 hospitais, 53 hiper e supermercados, 13 empresas de geração de energia. São os que têm subestação própria, gerador e exigência de NR-10/NR-12.
- **Solar:** Rondônia tinha 675 MW de geração distribuída em jul/2026, segundo matéria que cita a ANEEL ([39]; confiança média). Outras fontes dão números bem menores e mais antigos: 247,3 MW e 19.186 sistemas (ranking ABSOLAR; [41]) e "mais de 50 mil conexões" (ABSOLAR, sem data; [40]). Os números conflitam; usar 675 MW só como ordem de grandeza. Recorte de Porto Velho: nenhuma evidência encontrada. Há usinas de porte médio (a Vivo inaugurou uma de 2 MWp em RO em 2026; [43]) e o estado publicou instrução normativa de licenciamento ambiental para usinas fotovoltaicas em 2026 ([42]).
- **Custo da energia:** cerca de R$ 1,00/kWh (briefing). ESTIMATIVA: um comércio que gasta 20.000 kWh/mês paga R$ 240 mil/ano; um projeto que corte 15% economiza R$ 36 mil/ano, o que sustenta honorário de êxito.

### Clientes e preços praticados
Preços locais: nenhuma evidência encontrada. Faixas `[CM-NV]`, todas com confiança baixa:
- Laudo de SPDA com medição de aterramento: R$ 1.500 a R$ 5.000.
- Prontuário de instalações elétricas (NR-10): R$ 5 mil a R$ 30 mil, conforme o porte.
- Manutenção preventiva anual de subestação de cliente (com desligamento): R$ 3 mil a R$ 10 mil por parada.
- Termografia: R$ 1.500 a R$ 4.000 por diária.
- Operação e manutenção de usina solar: R$ 30 a R$ 80 por kWp por ano.
- ESTIMATIVA do mercado de manutenção solar em RO: 675.000 kWp x R$ 40 x 10% a 20% de usinas com contrato = **R$ 2,7 milhões a R$ 5,4 milhões/ano no estado inteiro**. É pouco para ser negócio próprio; serve como linha adicional.

### Concorrentes reais
- 106 empresas formais de instalações elétricas (CNAE 43.21-5) em Porto Velho, com 322 pessoas ocupadas, 195 assalariados e R$ 6,1 milhões de salários (2024; [1]; confiança alta). ESTIMATIVA: 3,0 pessoas por empresa; salário médio de 6.096 mil ÷ 195 ÷ 13 = R$ 2.405/mês.
- 15 empresas de obras para geração e distribuição de energia e telecomunicações (CNAE 42.21-9), com 463 pessoas ocupadas (2024; [1]): são as empreiteiras de rede, de porte maior.
- 17 empresas de manutenção de máquinas e equipamentos elétricos (CNAE 33.13-9) e 11 de testes e análises técnicas (CNAE 71.20-1) (2024; [1]).
- Nomes de empresas de engenharia elétrica, de laudos ou de integradores solares em Porto Velho: nenhuma evidência encontrada nos trechos (as contratadas do TRE-RO e da SESAU não aparecem).

### Barreiras de entrada e regulação
- Engenheiro eletricista com registro no CREA-RO e ART para laudos, projetos e subestações; técnico em eletrotécnica (CFT) tem atribuição limitada por potência `[CM-NV]`. O briefing fala em sócios de engenharia sem dizer a modalidade: confirmar.
- NR-10 (curso básico e SEP para quem trabalha em média tensão), NR-35, NR-12 `[CM-NV]`.
- Projetos de subestação e de conexão de geração passam por aprovação da Energisa Rondônia `[CM-NV]`.
- NBR 5419 (SPDA) prevê inspeções periódicas; NR-10 exige prontuário para instalações com carga acima de 75 kW `[CM-NV]`. É isso que gera a recorrência de laudos.
- Instrumentos calibrados (terrômetro, megômetro, termovisor, analisador de energia): R$ 120 mil a R$ 200 mil `[CM-NV]`.

### Unit economics de referência
ESTIMATIVA (preços `[CM-NV]`):
- Equipe: 1 engenheiro eletricista (sócio ou CLT a R$ 9.726 x 1,36 = R$ 13.227), 2 duplas de eletricistas (4 x 2.100 x 1,36 = R$ 11.424), 1 técnico (3.000 x 1,36 = R$ 4.080), 1 administrativo (R$ 2.720), 2 picapes (R$ 6.820), sala e despesas (R$ 5.000). Custo fixo: cerca de R$ 43 mil/mês com engenheiro CLT.
- Receita plausível: 15 contratos de manutenção (subestação, gerador, laudos) a R$ 2.500/mês = R$ 37.500 + laudos avulsos 10 x R$ 3.000 = R$ 30.000 + obras e montagens R$ 80.000 (margem bruta de 25%) = R$ 147.500/mês (R$ 1,77 milhão/ano).
- Margem: 37.500 + 30.000 + 20.000 (margem das obras) = 87.500 − 43.000 fixos − Simples de cerca de 10% sobre 147.500 (14.750) = **R$ 29.750/mês (R$ 357 mil/ano; 20% da receita)**.
- Investimento: instrumentos R$ 150 mil + 2 picapes R$ 256 mil + giro R$ 150 mil = **cerca de R$ 550 mil**.

### Riscos
- Receita concentrada em obras e laudos avulsos; recorrência menor que na climatização.
- Risco de acidente elétrico grave e responsabilidade técnica pessoal do engenheiro.
- Eficiência energética vende devagar: o cliente desconfia de economia prometida.
- Dados de solar conflitantes; mercado de manutenção solar ainda pequeno.

### Veredito preliminar: MEDIO
Serviço de valor alto por hora e com poucos concorrentes qualificados, mas depende de um engenheiro eletricista dedicado e tem menos receita recorrente. Vale como segunda linha da empresa integrada e como porta de entrada na indústria e nos hospitais.

---

## 4. Manutenção predial, facilities e pequenas obras por licitação

### Tese
Empresa de engenharia que disputa contratos contínuos de manutenção predial (postos fixos de oficiais de manutenção e serviços sob demanda pagos por tabela SINAPI com desconto) e pequenas reformas de prefeitura, Estado, União e Judiciário.

### Demanda em Porto Velho/RO (fatos e números)
- **Tamanho do cliente:** 131 organizações de administração pública com 72.139 pessoas ocupadas em Porto Velho (2024; [1]; confiança alta). É o maior empregador da cidade e ocupa centenas de prédios.
- **Contratos recentes:**
  - Polícia Federal em RO, Contrato 10/2026: manutenção predial preventiva, preditiva e corretiva com postos em Porto Velho, Ji-Paraná, Guajará-Mirim e Vilhena; subtotal "valor dos postos" de cerca de **R$ 1.207.011,36** ([44]; confiança média; não sei se é anual ou global, nem quem é a contratada).
  - TRT-14, Contratos 01/2026 e 13/2026: serviços comuns de engenharia sob demanda para manutenção predial; o 13/2026 traz item de R$ 85,3621/m2 para o prédio de Buritis (1.543,13 m2; R$ 131.724,60) ([45][46]; confiança média).
  - Assembleia Legislativa de RO: termo de referência de manutenção predial ([47]; confiança baixa quanto ao conteúdo).
  - Prefeitura de Porto Velho, 2026: estudo técnico para limpeza e desinfecção de caixas d'água ([62]) e contrato de manutenção de piscinas (044/PGM/2026), exemplos de serviços prediais comprados em separado.
- **Volume total de contratações de manutenção predial em Porto Velho:** nenhuma evidência encontrada (o PNCP não pôde ser consultado).

### Clientes e preços praticados
- **Modelo de preço:** posto de trabalho (planilha de custos da mão de obra) + materiais e serviços eventuais pagos pela tabela SINAPI com o desconto ofertado no pregão `[CM-NV]`.
- **BDI de referência:** 20,34% a 25,00% para construção de edifícios, com mediana de 22,12% (Acórdão TCU 2.622/2013) `[CM-NV]`. Depois do desconto de pregão, a margem líquida típica fica em **5% a 10%** `[CM-NV]`. Desconto médio dos pregões em RO: nenhuma evidência encontrada.
- **Prazo de pagamento:**
  - O Estado tem instrução normativa de ordem cronológica de pagamentos (IN 009/2023) e publica relatórios mensais ([48][49]; confiança média).
  - Único dado concreto: na SOPH (autarquia portuária estadual), notas recebidas em 02/06/2026 foram pagas em 15/06/2026, ou seja, **13 dias** ([49]; confiança média; um órgão, um mês).
  - Não encontrei notícia de atraso sistemático do governo de RO ou da prefeitura em 2026 (nenhuma evidência encontrada; ausência de notícia não prova pontualidade).
  - Sinal de alerta: uma empresa de Rondônia ficou dois meses sem receber de um instituto federal em Roraima ([51]; confiança baixa quanto à data). A Caerd (saneamento estadual) paga dívidas judiciais por precatório ([noticias do STF na busca]; evitar como cliente).
  - Para a planilha: usar **45 a 60 dias** entre a execução do serviço e o dinheiro em caixa (medição + atesto + até 30 dias) `[CM-NV]`.

### Concorrentes reais
- Contratadas da PF e do TRT-14: nomes não aparecem nos trechos (nenhuma evidência encontrada).
- Contagem em Porto Velho (2024; [1]; confiança alta): 431 construtoras de edifícios (1.487 pessoas ocupadas), 65 empresas de obras de acabamento (364), 114 de outros serviços especializados de construção (432), 19 de serviços combinados de apoio a edifícios (199), 358 empresas de engenharia. Mais 2.344 MEIs da construção (2022; [2]).
- Empresas de fora disputam os pregões eletrônicos federais `[CM-NV]`.

### Barreiras de entrada e regulação
- Registro da empresa e do responsável técnico no CREA-RO; atestados de capacidade técnico-operacional e certidões de acervo técnico (CAT) do profissional `[CM-NV]`. **Empresa nova não tem atestado**: precisa contratar engenheiro com acervo, entrar por dispensas e obras pequenas, ou comprar empresa existente.
- Garantia contratual de até 5%; retenção de 11% de INSS na cessão de mão de obra; conta vinculada para provisões trabalhistas em contratos com dedicação exclusiva `[CM-NV]`.
- Simples Nacional, Anexo IV, para obras (contribuição patronal por fora; encargos de 61% sobre a folha, conforme dossiê 09).
- Benefícios de microempresa e empresa de pequeno porte nas licitações (empate ficto, cotas) `[CM-NV]` ajudam no início.

### Unit economics de referência
ESTIMATIVA para um contrato do porte do da Polícia Federal (R$ 1,2 milhão/ano):
- Custos: mão de obra residente 55% a 65%; materiais 15% a 20%; administração local e veículo 5% a 8%; tributos 6% a 10%. **Lucro líquido de 5% a 10% = R$ 60 mil a R$ 120 mil/ano por contrato.**
- Capital de giro: 2 a 3 meses de custo = R$ 200 mil a R$ 300 mil por contrato.
- Com R$ 1 milhão: 3 a 4 contratos, receita de R$ 4 milhões a R$ 5 milhões/ano, lucro de **R$ 250 mil a R$ 450 mil/ano**, com todo o capital preso em giro e garantias.

### Riscos
- Margem fina: um erro de planilha ou uma repactuação negada zera o lucro do contrato.
- Passivo trabalhista e responsabilidade solidária; rotatividade na troca de contratos.
- Atraso de pagamento consome o giro; contingenciamento federal.
- Crescer rápido tira a empresa do Simples e muda toda a conta de encargos.
- Disputa com empresas experientes em pregão e com aventureiros que derrubam o preço.

### Veredito preliminar: MEDIO
O mercado é grande e os sócios têm o perfil certo (engenharia, direito, finanças e precificação são exatamente as competências de quem ganha licitação). Em compensação, a margem é baixa, a barreira de atestados atrasa o início em 1 a 2 anos e o retorno sobre o capital é limitado pelo giro. Faz sentido como segunda etapa, depois de formar acervo no setor privado.

---

## 5. Controle de pragas (dedetização, descupinização, sanitização, limpeza de caixas d'água)

### Tese
Controladora de pragas com foco em contratos mensais e trimestrais para o setor de alimentação, saúde, condomínios e órgãos públicos, com venda cruzada de limpeza de reservatórios.

### Demanda em Porto Velho/RO (fatos e números)
- **Clientes com obrigação sanitária** (2024; [1]; confiança alta): 833 restaurantes, 91 padarias, 53 hiper e supermercados, 562 minimercados, 197 indústrias de alimentos, 55 hospitais, 912 clínicas, 646 instituições de ensino, 96 hotéis, 213 farmácias, 369 condomínios.
- **Domicílios:** 151.905 domicílios ocupados, dos quais 117.403 casas, 24.589 apartamentos e 9.556 casas em vila ou condomínio (Censo 2022; [3]; confiança alta). Cidade de casas térreas, com clima quente e úmido e saneamento precário: pressão de pragas alta `[CM-NV]`.
- **Frequência recomendada:** a cada 6 meses em residências e a cada 3 meses em empresas, sobretudo de alimentação ([57]; confiança média; fonte comercial).
- **Setor público compra:** o TRE-RO contratou dedetização e desratização para seus prédios em Porto Velho por 60 meses (2025 a 2029), por dispensa, com 4 empresas apresentando proposta ([54][55][56]; confiança média). A prefeitura preparou em 2026 a contratação de limpeza e desinfecção de caixas d'água ([62]; confiança média).
- **Tamanho do setor local:** 25 empresas na classe CNAE 81.22-2 (imunização e controle de pragas urbanas), com 324 pessoas ocupadas, 296 assalariados e R$ 8,61 milhões de salários (2024; [1]; confiança alta). ESTIMATIVA do faturamento do setor: 8,61 x 1,36 (encargos) ÷ 35% a 50% de peso da mão de obra na receita `[CM-NV]` = **R$ 23 milhões a R$ 33 milhões/ano**. Ressalva: 13 pessoas por empresa é muito para dedetizadora; é provável que empresas maiores de limpeza ou de serviços para as usinas e a indústria estejam registradas nessa classe. Tratar o valor como teto.

### Clientes e preços praticados
- Preços praticados em Porto Velho (residencial, comercial, contrato mensal, caixa d'água): **nenhuma evidência encontrada** (três buscas). Os guias locais não publicam preço ([60][61]).
- Referência de fora: em Brasília, apartamento de um ou dois quartos custa de R$ 180 a R$ 300 por aplicação ([59]; 2026; confiança média).
- Referência de mão de obra: dedetizador autônomo em Porto Velho cobraria de R$ 26 a R$ 79 por hora ([58]; 2026; confiança baixa; estimativa de site).
- Valor do contrato do TRE-RO: não aparece no trecho.
- Faixas `[CM-NV]` para a planilha: residência R$ 180 a R$ 350; comércio pequeno R$ 250 a R$ 600 por aplicação; contrato mensal de restaurante ou supermercado R$ 300 a R$ 1.500; condomínio R$ 500 a R$ 1.500 por aplicação; limpeza de caixa d'água R$ 250 a R$ 800.

### Concorrentes reais
- **Imunizadora Protege**: contratada do TRE-RO (Contrato 38/2024) ([54]; confiança média).
- 25 empresas formais na classe (acima), mais autônomos em plataformas ([57][58]).
- Franquias (Astral, Insetan, D.D.Drin, Desinservice): **nenhuma evidência de presença em Porto Velho** nas buscas.

### Barreiras de entrada e regulação
- RDC ANVISA 622/2022 (substituiu a RDC 52/2009): licença sanitária e ambiental; responsável técnico de nível superior habilitado (biólogo, engenheiro agrônomo, florestal ou químico, farmacêutico, médico veterinário ou químico) registrado no conselho; instalações de uso exclusivo, fora de prédio residencial; produtos registrados na ANVISA; comprovante de execução com prazo de assistência técnica; destinação de embalagens `[CM-NV]`. Conferir o texto e as exigências da vigilância sanitária de Porto Velho.
- Nenhum sócio descrito no briefing tem essas formações: contratar RT em meio período (R$ 1.500 a R$ 3.000/mês `[CM-NV]`).
- Limpeza de reservatórios: NR-33 (espaço confinado) e NR-35 (altura) `[CM-NV]`.

### Unit economics de referência
ESTIMATIVA por equipe (1 aplicador + 1 auxiliar + veículo leve), preços `[CM-NV]`:
- Capacidade: 5 a 6 serviços por dia x 22 dias = 120 serviços/mês x tíquete médio de R$ 300 = R$ 36.000/mês a 100% de ocupação. Cenário realista de 60%: **R$ 21.600/mês**.
- Custos diretos: salários (2.200 + 1.741) x 1,36 = 5.360 + benefícios 1.200 + veículo 2.800 + produtos a 10% da receita 2.160 = R$ 11.520. Simples a cerca de 10%: R$ 2.160.
- Margem de contribuição a 60% de ocupação: 21.600 − 13.680 = **R$ 7.920/mês por equipe (37%)**.
- 3 equipes: receita de R$ 64.800/mês (R$ 778 mil/ano); custos fixos (RT 2.500 + administrativo 2.720 + imóvel exclusivo 2.500 + marketing digital 4.000 + outros 3.000) = R$ 14.720; **EBITDA de R$ 9.040/mês (R$ 108 mil/ano)**. A 80% de ocupação: receita de R$ 86.400, EBITDA de cerca de R$ 22 mil/mês (R$ 265 mil/ano).
- Investimento: 3 veículos leves R$ 270 mil (ou usados R$ 150 mil) + equipamentos R$ 30 mil + licenças e adequação do imóvel R$ 30 mil + giro R$ 60 mil = **R$ 270 mil a R$ 390 mil**.

### Riscos
- Mercado já ocupado (25 empresas formais) e sem preço público: a entrada é por venda ativa, não por demanda reprimida.
- Serviço residencial é sazonal e sensível a preço; a recorrência depende de contrato com pessoa jurídica.
- Risco toxicológico e de responsabilidade civil; exigência de imóvel exclusivo.
- Sozinho, não ocupa nem remunera 5 sócios.

### Veredito preliminar: MEDIO
Capital baixo, recorrência verdadeira e venda cruzada natural com condomínios e alimentação. Mas o setor local já é estruturado e o negócio isolado gera de R$ 100 mil a R$ 270 mil de EBITDA por ano. Entra melhor como linha da empresa integrada (candidato 8) ou por compra de uma controladora pequena já licenciada.

---

## 6. Lavanderia industrial: hospitalar e hoteleira

### Tese
Planta de processamento de roupas hospitalares com barreira sanitária, atendendo hospitais públicos e privados por quilo, e hotéis como segunda linha, possivelmente com locação de enxoval.

### Demanda em Porto Velho/RO (fatos e números)
- **Leitos:** tabela do Conselho Federal de Medicina com dados do CNES mostra os leitos de internação do SUS em Porto Velho subindo de cerca de 850 (2010) para cerca de **1.350** (provavelmente 2023) ([70]; confiança média-baixa; cabeçalho da tabela não legível no trecho). Leitos privados e número por hospital: nenhuma evidência encontrada (duas buscas; o CNES não pôde ser consultado). Os relatórios quadrimestrais de saúde do município têm a seção "Leitos hospitalares", mas o trecho não traz os números ([71]).
- **Estrutura hospitalar:** 55 organizações de atendimento hospitalar com 10.396 pessoas ocupadas (2024; [1]; confiança alta). Há projeto de hospital municipal com 100 leitos ([72]; confiança média; estágio não confirmado).
- **Como a rede estadual lava hoje:**
  - A SESAU compra insumos de lavanderia por registro de preços para lavanderias próprias dos hospitais ([66]; 2021; confiança média). Ou seja, processa internamente.
  - Pregão Eletrônico 90494/2025 (SUPEL): contratação de empresa para **operar lavanderia hospitalar interna**, com fornecimento de equipamentos, utensílios, insumos e manutenção; item único; média projetada de **49.800 kg/ano**; equipe mínima de 4 auxiliares de lavanderia e 1 costureira; preço por valor mensal total, não por quilo ([64][65]; 2025-2026; confiança média). ESTIMATIVA: 49.800 ÷ 365 = 136 kg/dia, volume de uma unidade pequena.
  - Lavanderia externa só apareceu em situações pontuais: CEMETRON (termo de referência de 2021; [67]), hospital de campanha da Covid (2021; [68]) e contratação emergencial em 2023 ([69]; objeto não confirmado).
- **Hotéis:** 96 empresas de hotelaria com 747 pessoas ocupadas (2024; [1]; confiança alta). ESTIMATIVA: 7,8 pessoas por hotel; são hotéis pequenos, que tendem a lavar internamente `[CM-NV]`. Número de quartos: nenhuma evidência encontrada.
- **ESTIMATIVA do volume hospitalar total:** (1.350 leitos SUS + 300 a 500 privados `[CM-NV]`) x 80% de ocupação x 5 kg por leito por dia `[CM-NV]` = **6,6 a 7,4 toneladas por dia**. O volume realmente aberto a uma lavanderia externa (privados + pontuais) seria de 400 leitos x 80% x 5 kg = 1,6 tonelada por dia, ou 584 toneladas por ano.

### Clientes e preços praticados
- Preço por quilo em contratos de Rondônia: **nenhuma evidência encontrada** (três buscas; o modelo local é valor mensal).
- Faixa `[CM-NV]`: R$ 5 a R$ 9 por quilo para processamento hospitalar sem locação de enxoval; com locação, mais. A EBSERH tem estudo de prospecção de mercado desse serviço ([74]), não lido.
- ESTIMATIVA do mercado aberto: 584 t/ano x R$ 5 a R$ 9 = **R$ 2,9 milhões a R$ 5,3 milhões/ano**, a dividir com quem já atende os hospitais privados (não identificado).

### Concorrentes reais
- 32 lavanderias e tinturarias em Porto Velho, com 179 pessoas ocupadas e 128 assalariados (2024; [1]; confiança alta). ESTIMATIVA: 5,6 pessoas por empresa; predominam lavanderias domésticas.
- **Lacqua Lavanderias** (Rua Afonso Pena, 1.542) aparece em guia local; não sei se atende hospitais ou hotéis ([73]; confiança baixa).
- Lavanderia hospitalar externa em operação em Porto Velho e prestador dos hospitais privados: nenhuma evidência encontrada.

### Barreiras de entrada e regulação
- RDC ANVISA 6/2012 e manual da ANVISA de processamento de roupas de serviços de saúde: barreira física entre área suja e área limpa, lavadoras de barreira, fluxo unidirecional, licença sanitária `[CM-NV]`. A vigilância sanitária municipal fiscaliza, com supervisão da SESAU ([73] e trecho de guia; confiança baixa).
- Licença ambiental e tratamento de efluentes (a cidade tem esgotamento precário; a planta precisa de solução própria) `[CM-NV]`.
- Transporte em veículo dedicado, com separação de roupa suja e limpa `[CM-NV]`.

### Unit economics de referência
ESTIMATIVA de custo por quilo (consumos `[CM-NV]`; tarifas do briefing):
- Água: 20 a 25 L/kg x R$ 10/m3 = R$ 0,20 a R$ 0,25 (poço próprio reduz).
- Energia elétrica: 0,3 a 0,5 kWh/kg x R$ 1,00 = R$ 0,30 a R$ 0,50.
- Energia térmica (GLP ou biomassa): R$ 0,30 a R$ 0,80.
- Produtos químicos: R$ 0,40 a R$ 0,70.
- Mão de obra: (1.741 x 1,36 + 600) ÷ (80 kg por empregado por dia x 26 dias) = R$ 1,43.
- Logística e manutenção: R$ 0,40 a R$ 0,60. Depreciação: R$ 0,50 a R$ 0,80.
- **Custo total: R$ 3,50 a R$ 5,10 por quilo**, contra preço de R$ 5 a R$ 9. A margem existe só com a planta cheia.
- Investimento `[CM-NV]`: planta hospitalar de 1,5 a 2 toneladas por dia (lavadoras de barreira, secadores, calandra, caldeira, tratamento de efluentes, obra civil, veículo): **R$ 1,5 milhão a R$ 3,0 milhões**. Acima do orçamento sem financiamento do FNO.
- Alternativa leve: disputar a operação de lavanderias internas do Estado (modelo do PE 90494/2025), que é contrato de mão de obra com equipamentos; margem parecida com a de terceirização.

### Riscos
- Demanda cativa: a rede estadual lava dentro dos hospitais; o volume externo é pequeno e incerto.
- Energia e água caras; esgoto sem rede.
- Concentração em poucos clientes; perda de um contrato esvazia a planta.
- Investimento maior que o capital do grupo.

### Veredito preliminar: FRACO
O maior comprador potencial processa a própria roupa e só terceiriza a operação interna. O mercado aberto estimado (R$ 3 milhões a R$ 5 milhões por ano) não sustenta uma planta de R$ 1,5 milhão ou mais. Reavaliar apenas se um hospital privado ou o hospital municipal novo assinar contrato de longo prazo antes da obra.

---

## 7. Limpeza e conservação terceirizada (breve)

### Tese
Terceirização de serventes e encarregados para órgãos públicos e empresas, por posto ou por metro quadrado.

### Demanda em Porto Velho/RO (fatos e números)
- 61 empresas de limpeza em prédios e domicílios (CNAE 81.21-4), com 2.655 pessoas ocupadas, 2.591 assalariados e R$ 54,4 milhões de salários (2024; [1]; confiança alta). ESTIMATIVA do faturamento do setor: 54,4 x 2,4 (preço do posto ÷ salário `[CM-NV]`) = **cerca de R$ 130 milhões/ano**. Média de 43 pessoas por empresa.
- Licitações de 2026 em Porto Velho: Defensoria Pública do Estado, Pregão 90020/2026, limpeza e conservação com insumos, valor estimado de **R$ 2.290.872,00** ([75]; confiança alta); Ibama/RO, Pregão 90002/2026, **R$ 454.695,00** ([76]; confiança alta).
- Para comparação, a vigilância privada emprega 4.699 pessoas em 32 empresas (2024; [1]).

### Clientes e preços praticados
- Preço por posto ou por metro quadrado em Rondônia: nenhuma evidência encontrada.
- ESTIMATIVA: posto de servente = 2,3 a 2,6 x salário de R$ 1.741 = **R$ 4.000 a R$ 4.500/mês** `[CM-NV]`. Produtividade de referência federal: 800 a 1.200 m2 por servente em área interna `[CM-NV]`.

### Concorrentes reais
- **Ebenezer Serviços Ltda**: contrato contínuo de limpeza com o TRE-RO ([77]; confiança média; página exata não confirmada).
- 61 empresas na classe (acima); 28 empresas de seleção e locação de mão de obra com 853 pessoas (2024; [1]).

### Barreiras de entrada e regulação
- Baixas para entrar, altas para ficar: atestados de gestão de mão de obra, capital social mínimo ou patrimônio líquido de 10% do valor estimado, garantia, conta vinculada `[CM-NV]`.
- Simples Nacional, Anexo IV; acima de R$ 4,8 milhões/ano sai do Simples. Convenção coletiva do asseio de RO: piso não localizado.

### Unit economics de referência
ESTIMATIVA:
- Lucro previsto nas planilhas públicas: 3% a 7% `[CM-NV]`. Por posto: R$ 4.250 x 3% a 7% = **R$ 128 a R$ 298/mês**.
- 150 postos: receita de R$ 7,65 milhões/ano; lucro de **R$ 230 mil a R$ 535 mil/ano**.
- Capital de giro: 2 folhas completas = 150 x R$ 3.300 x 2 = **R$ 990 mil**. O R$ 1 milhão do grupo financia só esse tamanho, e nada sobra para garantias e provisões.

### Riscos
- Passivo trabalhista, glosas, repactuação atrasada, retenções em conta vinculada.
- Atraso de pagamento com folha vencendo todo mês (ver o caso da empresa de Rondônia sem receber de órgão federal; [51]).
- Concorrência de empresas grandes e de aventureiros.

### Veredito preliminar: FRACO
Mercado grande (cerca de R$ 130 milhões por ano), mas é negócio de escala e de gestão de passivo, com margem de 3% a 7% e todo o capital preso em folha. Não usa a competência técnica dos sócios e deixa pouco retorno por real investido.

---

## 8. (Novo) Empresa integrada de conformidade e manutenção predial por assinatura

### Tese
Em vez de cinco empresas pequenas, uma só, que vende ao síndico, ao dono de clínica, à escola e à rede de varejo um contrato mensal que cobre todas as obrigações técnicas do prédio: certificado do Corpo de Bombeiros (renovação anual), extintores e hidrantes, PMOC e manutenção de climatização, laudo de SPDA e inspeção elétrica, controle de pragas, limpeza de caixas d'água, bombas e gerador, treinamento de brigada. O cliente recebe um calendário, um responsável técnico e uma pasta digital com todos os laudos; a empresa executa com equipes próprias o que tem margem (climatização, incêndio, elétrica) e subcontrata o resto no começo (pragas, recarga). É a combinação exata das competências do grupo: engenharia (responsabilidade técnica), advocacia (contratos, defesa em autuações), precificação e dados (preço por ativo), tecnologia e IA (plataforma, agendamento, relatórios).

### Demanda em Porto Velho/RO (fatos e números)
- **Organizações nos segmentos de maior carga regulatória** (2024; [1]; confiança alta): 369 condomínios, 55 hospitais, 912 clínicas, 86 serviços de diagnóstico, 96 hotéis, 53 hiper e supermercados, 562 minimercados, 833 restaurantes, 91 padarias, 213 farmácias, 165 postos de combustíveis, 646 instituições de ensino, 115 academias, 476 organizações religiosas, 131 órgãos públicos. ESTIMATIVA: soma de **cerca de 4.800 organizações** (não é número de prédios).
- **Condomínios:** 369 condomínios com CNPJ, que empregam 1.263 pessoas e pagam R$ 33,9 milhões de salários por ano (2024; [1]); 24.589 apartamentos e 9.556 casas em condomínio ou vila (Censo 2022; [3]; confiança alta). Há 52 administradoras de imóveis (CNAE 68.22-6; [1]), que são canal de venda.
- **Obrigações recorrentes confirmadas na pesquisa:** certificado dos bombeiros com validade de 1 ano ([24][25]); PMOC exigido nos editais locais ([5][22]); dedetização trimestral em alimentação ([57]).
- **Concorrência direta nesse formato:** só 19 empresas de "serviços combinados para apoio a edifícios" (CNAE 81.11-7), com 199 pessoas ocupadas (2024; [1]). Nenhuma evidência encontrada de empresa local que venda o pacote técnico por assinatura.

### Clientes e preços praticados
ESTIMATIVA do pacote para um condomínio de uma torre com 80 apartamentos (preços unitários `[CM-NV]`):

| Item | Conta | R$/ano |
|---|---|---|
| Recarga de extintores | 40 x R$ 70 | 2.800 |
| Teste de mangueiras | 16 x R$ 60 | 960 |
| Renovação do certificado dos bombeiros (assessoria) | 1 x R$ 2.000 | 2.000 |
| Laudo de SPDA | 1 x R$ 2.500 | 2.500 |
| Controle de pragas | 4 x R$ 600 | 2.400 |
| Limpeza de caixas d'água | 2 x R$ 800 | 1.600 |
| PMOC e manutenção das áreas comuns | 10 aparelhos x R$ 70 x 12 | 8.400 |
| Bombas e gerador | R$ 500 x 12 | 6.000 |
| Inspeção elétrica com termografia | 1 x R$ 2.000 | 2.000 |
| **Total** | | **28.660 (R$ 2.388/mês)** |

Preço local de pacote equivalente: nenhuma evidência encontrada.

### Concorrentes reais
- Os especialistas de cada linha citados nos candidatos 1, 2, 3 e 5 (FG Tecno Center, Ventosul, Prosistem, Extinserv, Imunizadora Protege e os listados em guias).
- Administradoras de condomínios (52 empresas de gestão imobiliária) coordenam fornecedores, mas não assinam responsabilidade técnica `[CM-NV]`.

### Barreiras de entrada e regulação
Soma das barreiras dos candidatos 1, 2, 3 e 5: registro no CREA-RO com responsáveis técnicos por modalidade (mecânica, elétrica, civil ou segurança), registro no Inmetro para recarga de extintores (ou subcontratação), licença sanitária e RT próprio para pragas (ou subcontratação), treinamentos de NR-10, NR-33 e NR-35. A barreira que protege o negócio depois de montado é justamente essa soma: poucos concorrentes locais conseguem assinar tudo.

### Unit economics de referência
ESTIMATIVA (cenário de 24 a 36 meses):
- 150 clientes com tíquete médio de R$ 2.000/mês = R$ 300 mil/mês (**R$ 3,6 milhões/ano**).
- Margem de contribuição de 35% (a mesma da equipe de climatização do candidato 1; itens subcontratados rendem 15% a 20%) = R$ 105 mil/mês.
- Custos fixos: 2 engenheiros RT (um sócio, um CLT a R$ 13.227) + coordenador R$ 6.120 + 2 administrativos R$ 5.440 + comercial R$ 6.000 + galpão e sala R$ 4.000 + software e plataforma R$ 5.000 + contabilidade e outros R$ 5.000 = cerca de R$ 45 mil/mês.
- **EBITDA antes do pró-labore: R$ 60 mil/mês (R$ 720 mil/ano; 20% da receita).**
- Investimento: 5 equipes (picapes R$ 640 mil ou locação, ferramental e instrumentos R$ 250 mil), plataforma R$ 80 mil, giro e queima de caixa dos 12 primeiros meses R$ 300 mil = **R$ 0,9 milhão a R$ 1,3 milhão**; com veículos alugados, R$ 650 mil a R$ 800 mil.
- Participação necessária: 150 clientes equivalem a 3% das 4.800 organizações do público-alvo, ou a 40% dos condomínios se a carteira fosse só de condomínios. A meta é plausível, mas depende de vender para vários segmentos.
- Atalho: comprar uma empresa pequena de climatização ou de incêndio com acervo no CREA e carteira (ordem de grandeza de R$ 300 mil a R$ 600 mil `[CM-NV]`) e construir o pacote em cima dela.

### Riscos
- Venda consultiva e lenta: síndico troca de fornecedor devagar e compra por preço.
- Complexidade operacional de cinco disciplinas; qualidade dos subcontratados.
- Todos os preços do pacote são hipóteses sem cotação local.
- Responsabilidade técnica concentrada: um acidente (incêndio, choque) atinge a marca inteira.
- Fiscalização fraca reduz a urgência do cliente; o argumento de venda passa a ser seguro, responsabilidade civil do síndico e economia.

### Veredito preliminar: FORTE
É o formato em que R$ 1 milhão e cinco sócios com perfis complementares rendem mais: demanda obrigatória em milhares de estabelecimentos, concorrência fragmentada por especialidade, receita mensal e barreira regulatória que se acumula. O risco principal é comercial; a recomendação é validar com 20 a 30 cotações reais (condomínios, clínicas, redes de farmácia e de supermercado) antes de investir.

---

## Fontes

1. IBGE, Cadastro Central de Empresas (CEMPRE) 2024, tabela 9418, Porto Velho, todas as classes CNAE (arquivo local `pesquisa/dados/cempre_9418_pvh_todas_classes_cnae_2024.json`): https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json
2. IBGE, microempreendedores individuais 2022, tabela 9597 (arquivo local `pesquisa/dados/mei_9597_pvh_ro_2022.json`): https://apisidra.ibge.gov.br/values/t/9597/n6/1100205/n3/11/v/allxp/p/2022/c956/all?formato=json
3. IBGE, Censo 2022, tabela 6326 (domicílios por tipo), Porto Velho: https://apisidra.ibge.gov.br/values/t/6326/n6/1100205/v/all/p/last%201/c125/all?formato=json
4. IBGE, Censo 2022, tabela 4711 (domicílios recenseados por espécie), Porto Velho: https://apisidra.ibge.gov.br/values/t/4711/n6/1100205/v/all/p/last%201/c3/all?formato=json
5. Alerta Licitação, Edital 245/2026 da Procuradoria Geral do Município de Porto Velho (climatização com PMOC): https://alertalicitacao.com.br/!licitacao/PNCP-05903125000145-1-000190-2026
6. DNIT/RO, Contrato 100/2026 (manutenção de ar-condicionado): https://www.gov.br/dnit/pt-br/assuntos/licitacoes/contratos-superintendencias/rondonia/2026/contrato-no-100-2026-00/1002026.pdf
7. DNIT/RO, Contrato 780/2020: https://www.gov.br/dnit/pt-br/assuntos/licitacoes/contratos-superintendencias/rondonia/2020/contrato-no-780-2020-00/780202005.pdf
8. TRT-14, Contrato 35/2024 (chiller e splits): https://www.trt14.jus.br/portal/sites/default/files/contratos-aditivos/2024-11/CONTRATO%20N%C2%BA%2035-2024.pdf
9. TRT-14, Edital 18/2024: https://www.trt14.jus.br/portal/sites/default/files/editais-licitacoes/2024-06/043%20-%20DOCUMENTO%20-%20Edital%20n%C2%BA%2018-2024.pdf
10. TRT-14, estudo técnico preliminar de climatização (2024): https://portal.trt14.jus.br/portal/sites/default/files/2024-06/025%20-%20DOCUMENTO%20-%20Estudo%20T%C3%A9cnico%20Preliminar%20-%20ETP.pdf
11. Justiça Federal em Rondônia (TRF1), mapa de preços de manutenção de ar-condicionado: https://trf1.jus.br/sjro/conteudo/files/SEI_TRF1%20-%2016035057%20-%20Mapa.pdf
12. Justiça Federal em Rondônia, Contrato 01/2021 (Vilhena): https://trf1.jus.br/sjro/conteudo/files/Contrato%20n.%2001-2021%20-%20Servi_o%20de%20Manuten__o%20preventiva%20e%20corretiva%20de%20ar%20condicionado%20-%20VHA%20-%20PA%20SEI%20n.%200003533-55.2019.4.01.8012.pdf
13. UNIR, termo de referência do Pregão 15/2018: https://licitacoes.unir.br/uploads/licitacao/1/TERMO_DE_REFER_NCIA___PE_TRAD____15_2018___Servi_o_de_Manuten__o_de_Ar_Condicionado_184923179.pdf
14. Governo de Rondônia, documentos de licitação de climatização de 2026 (o lance de R$ 22,54 está em um destes; página exata não confirmada): https://rondonia.ro.gov.br/wp-content/uploads/2026/05/resposta.pdf ; https://rondonia.ro.gov.br/wp-content/uploads/2026/03/Analise.pdf ; https://rondonia.ro.gov.br/wp-content/uploads/2026/03/SEI_68154205_Informacao_11.pdf
15. TRE-RO, Contrato 29/2023 (Ventosul): https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-termos-aditivos/arquivos-1/tre-ro-contrato-29-2023-ventosul
16. Prefeitura de Porto Velho, Pregão 90080/2025/SMCL, julgamento de recurso e parecer: https://anexos.portovelho.ro.gov.br/compras/7948/27251/JULGAMENTO-DE-RECURSO.pdf ; https://anexos.portovelho.ro.gov.br/compras/7948/27252/PARECER.pdf
17. Prefeitura de Porto Velho, estudo técnico preliminar (SEMIAS, ar-condicionado): https://anexos.portovelho.ro.gov.br/compras/8083/27578/ETP.pdf
18. Solutudo, Norte Sul Climatizadores: https://www.solutudo.com.br/norte-sul-climatizadores-6260911
19. Telelistas, ar-condicionado em Porto Velho: https://www.telelistas.net/ro/porto+velho/ar+condicionado?gads=no
20. GuiaTelefone, manutenção de refrigeração e ventilação em Porto Velho: https://www.guiatelefone.com/empresas/porto-velho-ro/comercio-de-produtos-e-servicos/manutencao-e-assistencia-para-refrigeracao-e-ventilacao
21. Página Amarela, ar-condicionado em Porto Velho: https://paginaamarela.com.br/empresas/ar-condicionado/porto-velho/ro
22. Assembleia Legislativa de RO, termo de referência com exigência de PMOC (2025): https://transparencia.al.ro.leg.br/media/arquivos_licitacao/NOVO_TR_0407763_02.04.25.pdf
23. Alerta Licitação, licitações de ar-condicionado em Rondônia: https://alertalicitacao.com.br/licitacoes/ar-condicionado/RO
24. Lei estadual 3.924/2016 (RO): https://www.normasbrasil.com.br/norma/lei-3924-2016-ro_329895.html
25. Decreto estadual 21.425/2016 (RO): https://www.normasbrasil.com.br/norma/decreto-21425-2016-ro_332470.html
26. Resolução CBM 79/2014 (RO), processo simplificado: https://www.normasbrasil.com.br/norma/resolucao-79-2014-ro_275997.html
27. Lei 853/1999 (RO), taxa dos serviços dos bombeiros: https://sefin.ro.gov.br/portalsefin/anexos/523.2191363313789L99-853-TX.%20FISCALIIZ.%20E%20UTILIZ.%20BOMBEIROS%20.PDF
28. Decreto 8.985 (RO), regulamento da Lei 853/1999: https://www.sefin.ro.gov.br/portalsefin/anexos/327.91832080541207D00-8985-REGULAMENTA%20LEI%20853-99.PDF
29. TRT-14, AVCIP do Fórum Trabalhista de Porto Velho: https://portal.trt14.jus.br/portal/sites/default/files/cadastro_imoveis/laudos_cb-2025-11/3.AUTO%20DE%20VISTORIA%20CONTRA%20INC%C3%8ANDIO%20E%20P%C3%82NICO%20-%20AVCIP%20-%20F%C3%93RUM%20TRABALHISTA%20DE%20PORTO%20VELHO.RO_.pdf
30. Governo de Rondônia, estudo técnico preliminar de recarga de extintores (2024): https://rondonia.ro.gov.br/wp-content/uploads/2024/05/SEI_0047749345_Estudo_Tecnico_Preliminar_5.pdf
31. Conab, documento com preços de recarga de extintores em Porto Velho (página exata não confirmada): https://antigo.conab.gov.br/agricultura-familiar/paanet/propostas/item/download/57354_b74a94cb8714916eabee465b655bf3fd
32. Sebrae-RO, termo de referência de recarga e aquisição de extintores: https://sebrae.com.br/Sebrae/Portal%20Sebrae/UFs/RO/Anexos/TR-Servi%C3%A7o%20de%20recarga%20e%20aquisi%C3%A7%C3%A3o%20extintor%20para%20publica%C3%A7%C3%A3o%20.pdf
33. TRT-14, termo de referência (2024): https://portal.trt14.jus.br/portal/sites/default/files/editais-licitacoes/2024-05/035%20-%20DOCUMENTO%20-%20TERMO%20DE%20REFER%C3%8ANCIA.pdf
34. Inmetro, avaliação de resultado regulatório de inspeção e manutenção de extintores (2026): https://www.gov.br/inmetro/pt-br/assuntos/regulamentacao/avaliacao-de-resultado-regulatorio/2026/inspecao-tecnica-e-manutencao-de-extintores-de-incendio/sei_inmetro-2373600-relatorio-final.pdf
35. GuiaMais, hidrantes e extintores em Porto Velho: https://www.guiamais.com.br/porto-velho-ro/projetos-e-solucoes-de-seguranca/hidrantes-e-extintores-de-incendio
36. TRE-RO, termo de referência 5/2024 (sistema elétrico, subestação, gerador): https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-contratos-celebrados-pelo-tribunal/arquivo-contratos-celebrados/tre-ro-tr-5-2024-semap-pdf
37. TRE-RO, Contrato 34/2024: https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-contratos-celebrados-pelo-tribunal/arquivo-contratos-celebrados/tre-ro-ct-34-2024-icvec-pdf
38. Contrato da SESAU-RO de manutenção de subestação e geradores (2022), cópia em repositório: https://www.lawinsider.com/pt/contracts/eQowMOBIukT
39. Canal Solar, estados com mais de 1 GW de geração distribuída (cita 675 MW em RO; jul/2026): https://canalsolar.com.br/brasil-estados-mais-de-um-gw-energia-solar-distribuida/
40. Click Petróleo e Gás, "Rondônia possui mais de 50 mil conexões de energia solar em telhados, aponta ABSOLAR": https://clickpetroleoegas.com.br/rondonia-possui-mais-de-50-mil-conexoes-de-energia-solar-em-telhados-aponta-absolar/
41. Canal Solar (edição em espanhol), energia solar no Acre e em Rondônia: https://canalsolar.com.br/es/El-uso-de-energ%C3%ADa-solar-est%C3%A1-creciendo-en-los-estados-de-Acre-y-Rond%C3%B4nia/
42. Canal Solar, RO publica instrução normativa de licenciamento para usinas fotovoltaicas: https://canalsolar.com.br/ro-publica-instrucao-normativa-para-licenciamento-ambiental-para-usinas-fv/
43. Canal Solar, Vivo inaugura usina solar de 2 MWp em Rondônia: https://canalsolar.com.br/vivo-inaugura-usina-de-energia-solar-de-2-mwp-em-rondonia
44. Polícia Federal em RO, Contrato 10/2026 (manutenção predial): https://www.gov.br/pf/pt-br/assuntos/licitacoes/2026/rondonia/contratos/contrato-10-2026-manutencao-predial/sei_147583437_contrato.pdf
45. TRT-14, Contrato 13/2026: https://portal.trt14.jus.br/portal/sites/default/files/contratos-aditivos/2026-06/014%20-%20CONTRATO%20-%2013-2026%20e%20ANEXOS%20%283%29.pdf
46. TRT-14, Contrato 01/2026: https://portal.trt14.jus.br/portal/sites/default/files/contratos-aditivos/2026-02/8%20030%20-%20CONTRATO%20N%C2%BA%2001-2026.pdf
47. Assembleia Legislativa de RO, termo de referência 0723423: https://transparencia.al.ro.leg.br/media/arquivos_licitacao/Termo_de_Refer%C3%AAncia_0723423.pdf
48. Governo de Rondônia, Instrução Normativa 009/2023 (ordem cronológica de pagamentos): https://transparencia.ro.gov.br/file/IN-0092023.pdf
49. Governo de Rondônia (SOPH), ordem cronológica de pagamento de junho de 2026: https://rondonia.ro.gov.br/wp-content/uploads/2026/08/ORDEM-CRONOLOGICA-DE-PAGAMENTO-DE-JUNHO-DE-2026.pdf
50. Governo de Rondônia, Manual de Gestão e Fiscalização de Contratos 2025: https://rondonia.ro.gov.br/wp-content/uploads/2026/06/Manual_de_Gestao_e_Fiscalizacao_de_Contratos_2025.pdf
51. Folha BV, terceirizados de instituto federal em Roraima sem receber (empresa de Rondônia; página exata não confirmada): https://www.folhabv.com.br/?p=11828 ; https://www.folhabv.com.br/?p=49046
52. STF, regime de precatórios para dívidas da Caerd: https://noticias.stf.jus.br/?p=160001
53. Prefeitura de Porto Velho, Contrato 044/PGM/2026 (manutenção de piscinas): https://anexos.portovelho.ro.gov.br/contratos/4080/contrato-no-044pgm2026.pdf
54. TRE-RO, Contrato 38/2024 (Imunizadora Protege): https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-contratos-celebrados-pelo-tribunal/arquivo-contratos-celebrados/tre-ro-ct-38-2024-imuzadora-protege-odt
55. TRE-RO, termo de referência 49/2024 (dedetização, 60 meses): https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-contratos-celebrados-pelo-tribunal/arquivo-contratos-celebrados/tre-ro-tr-49-2024-seap-pdf
56. TRE-RO, Despacho 1183/2024: https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-contratos-celebrados-pelo-tribunal/arquivo-contratos-celebrados/tre-ro-despacho-1183-2024-pdf
57. GetNinjas, dedetizadores em Rondônia: https://www.getninjas.com.br/reformas-e-reparos/dedetizador/ro
58. FreelaSemCrise, quanto cobra um dedetizador em Porto Velho: https://www.freelasemcrise.com.br/quanto-cobra/dedetizador/porto-velho
59. Correio Braziliense, preços de dedetização em Brasília: https://www.correiobraziliense.com.br/aqui/?p=25211
60. ListaMais, dedetizadoras em Porto Velho: https://www.listamais.com.br/categoria/XBfZ-3372/dedetizadoras-em-porto-velho-ro
61. GuiaMais, dedetizadoras e controle de pragas em Porto Velho: https://www.guiamais.com.br/porto-velho-ro/profissionais-diversos/dedetizadoras-e-controle-de-pragas
62. Prefeitura de Porto Velho, estudo técnico preliminar de limpeza e desinfecção de caixas d'água (2026): https://anexos.portovelho.ro.gov.br/compras/8155/28599/ESTUDO-T%C3%89CNICO-PRELIMINAR---ETP.pdf
63. Alerta Licitação, Contratação Direta 281/2026 da PGM de Porto Velho (apareceu na busca de dedetização; objeto não confirmado): https://alertalicitacao.com.br/!licitacao/PNCP-05903125000145-1-000224-2026
64. SUPEL/RO, Pregão Eletrônico 90494/2025 (lavanderia hospitalar interna): https://rondonia.ro.gov.br/wp-content/uploads/2025/09/PDF-PE-90494-2025.pdf
65. SUPEL/RO, resposta a impugnação do pregão de lavanderia (2026): https://rondonia.ro.gov.br/wp-content/uploads/2026/04/Resposta-impugnacao.pdf
66. SUPEL/RO, Pregão 015/2021, registro de preços de insumos de lavanderia hospitalar: https://rondonia.ro.gov.br/wp-content/uploads/2021/02/PE-015-2021-R.P.-INSUMOS-LAVANDERIA-AMPLA.pdf
67. SESAU/RO, termo de referência de lavanderia externa do CEMETRON (2021): https://rondonia.ro.gov.br/wp-content/uploads/2021/11/Termo-de-Referencia-LAVANDERIA-EXTRENA-Cemetron-mesclado.pdf
68. Governo de Rondônia, edital de lavanderia hospitalar externa do hospital de campanha (2021): https://rondonia.ro.gov.br/wp-content/uploads/2021/05/BRPC_EPP_RFQ_2021_15-Edital-Servicos-de-Lavanderia-Hospitalar-Externa.pdf
69. SESAU/RO, aviso de contratação emergencial 007/2023: https://rondonia.ro.gov.br/wp-content/uploads/2023/03/AVISO-DE-CONTRATACAO-EMERGENCIAL-no-007-GECOMP-SESAU-RO-2023.pdf
70. Conselho Federal de Medicina, leitos SUS por capital de 2010 a 2023 (dados do CNES): https://portal.cfm.org.br/wp-content/uploads/2024/04/Leitos-SUS-por-capital-2010-a-2023.pdf
71. Prefeitura de Porto Velho, relatório quadrimestral de saúde de 2025: https://www.portovelho.ro.gov.br/uploads/arquivos/2025/12/63571/17649470321-rdqa-2025-versao-digisus-com-anexos.pdf
72. SEMUSA Porto Velho, projeto do Hospital Municipal (100 leitos): https://semusa.portovelho.ro.gov.br/uploads/editor/files/Hospital%20Municipal%20de%20Porto%20Velho.pdf
73. Telelistas, Lacqua Lavanderias: https://www.telelistas.net/locais/ro/porto+velho/lavanderias+e+tinturarias/bu-4239545/lacqua+lavanderias?amp=1
74. EBSERH, prospecção de mercado de processamento e gestão de enxoval hospitalar: https://www.gov.br/hubrasil/pt-br/acesso-a-informacao/institucional/legislacao-e-normas/hotelaria/publicacoes-tecnicas/prospeccao-e-avaliacao-de-mercado-para-contratacao-dos-servicos-de-processamento-e-gestao-de-enxoval-hospitalar.pdf
75. Alerta Licitação, Pregão 90020/2026 da Defensoria Pública de RO (limpeza e conservação): https://alertalicitacao.com.br/!licitacao/PNCP-01072076000195-1-000063-2026
76. Alerta Licitação, Pregão 90002/2026 do Ibama/RO (limpeza predial): https://alertalicitacao.com.br/!licitacao/PNCP-03659166001931-1-000143-2026
77. TRE-RO, Contrato 27/2025 (limpeza; página exata não confirmada): https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-contratos-celebrados-pelo-tribunal/arquivo-contratos-celebrados/tre-ro-ct27-2025-pe37-2022

Referência interna: `pesquisa/09_parametros_custos_precos.md` (salários, encargos, veículos, combustíveis).

## Lacunas

1. **Preços privados locais:** não encontrei nenhum preço praticado no mercado privado de Porto Velho para PMOC, manutenção de split, projeto de incêndio, laudo de SPDA, dedetização, limpeza de caixa d'água ou lavanderia por quilo. Todas as contas usam contratos públicos ou hipóteses `[CM-NV]`. Ação: pedir de 3 a 5 orçamentos por serviço, como cliente oculto.
2. **CBMRO:** número de vistorias, projetos analisados e certificados emitidos por ano; valores atuais da taxa em UPF; vigência da Resolução 79/2014 (limite de 750 m2); regras de credenciamento de empresas e instrutores de brigada. Ação: pedido pela Lei de Acesso à Informação à Diretoria de Atividades Técnicas.
3. **Leitos hospitalares:** total atual do CNES (SUS e não SUS) e por hospital; a única referência é a tabela do CFM com cerca de 1.350 leitos SUS, de leitura incerta. Ação: consulta ao TabNet/CNES por município.
4. **Lavanderia:** quem lava para os hospitais privados; resultado e valor do Pregão 90494/2025; preço por quilo em qualquer contrato de Rondônia.
5. **Contratadas e valores:** nome da contratada e valor global do Contrato 10/2026 da Polícia Federal; contratada do TRT-14 (Contratos 35/2024, 01/2026 e 13/2026); vencedores dos pregões municipais de climatização (Edital 245/2026 e Pregão 90080/2025); valor do contrato do TRE-RO de dedetização; descontos médios sobre o SINAPI. Ação: consulta ao PNCP (bloqueado nesta sessão).
6. **Volume total** de contratações públicas de manutenção predial, climatização e limpeza em Porto Velho por ano: não levantado.
7. **Prazo de pagamento:** só um dado pontual (SOPH, 13 dias, jun/2026). Não há série do Estado nem da prefeitura; o conteúdo da IN 009/2023 não foi lido.
8. **Mão de obra:** nenhuma evidência sobre escassez de técnicos de refrigeração e eletricistas qualificados, nem salário local dessas funções (o dossiê 09 também não achou). Os salários médios calculados do CEMPRE são aproximações (massa salarial anual ÷ assalariados em 31/12 ÷ 13).
9. **Parque de aparelhos:** número de aparelhos de ar-condicionado instalados em Porto Velho e intensidade da fiscalização do PMOC pela vigilância sanitária.
10. **Franquias:** não confirmei presença nem ausência de franquias de climatização, de incêndio ou de limpeza em Porto Velho; para controle de pragas, as quatro marcas buscadas não apareceram.
11. **Solar:** os números de geração distribuída em RO conflitam (675 MW; 247,3 MW e 19.186 sistemas; "mais de 50 mil conexões"); não há recorte de Porto Velho.
12. **Regulação citada de memória:** Lei 13.589/2018 e normas da ANVISA, RDC 622/2022, RDC 6/2012, NR-10, NBR 5419, Acórdão TCU 2.622/2013 e regras da Lei 14.133/2021 estão marcadas `[CM-NV]`; o advogado do grupo deve conferir os textos vigentes.
13. **Setor de pragas no CEMPRE:** os 296 empregados em 25 empresas parecem altos para dedetizadoras; pode haver empresas de outro perfil na classe. Conferir a lista de CNPJs ativos na Receita.
14. **Formação dos sócios:** o briefing não diz a modalidade de engenharia. Mecânica e elétrica mudam o custo de responsabilidade técnica dos candidatos 1, 3 e 8.
