# Dossiê 08 — Energia, tecnologia/IA e serviços profissionais escaláveis a partir de Porto Velho (RO)

Data de referência: 07/12/2026. Área de estudo: Porto Velho (RO) e região.

## Como ler este dossiê

- **Método:** 26 buscas na web (o teto), lendo só os trechos devolvidos pela busca. Nenhuma página foi aberta na íntegra.
- **O que as buscas não entregaram:** nenhum preço praticado em Porto Velho, para nenhum candidato. Concorrentes locais com nome só apareceram em energia solar e em BPO financeiro. Volume de compras públicas, número de consumidores do Grupo A e indicadores de qualidade da Energisa Rondônia não apareceram. Tudo isso está em "Lacunas".
- **Dados locais usados sem gastar busca:** CEMPRE/IBGE 2024 por classe CNAE em Porto Velho (`dados/cempre_9418_pvh_todas_classes_cnae_2024.json`) e Censo Agropecuário 2017 por faixa de área (`dados/censoagro2017_6754_estab_area_por_grupo_area_regiao.json`). O CEMPRE conta empresas formais ativas e não inclui MEI `[CM-NV]`.
- **`[CM-NV]`** = "[conhecimento do modelo, não verificado]". Vale como hipótese a cotar, não como dado.
- **ESTIMATIVA** = conta minha, com a fórmula ao lado. Quase todas usam algum preço `[CM-NV]`.
- **Fontes de vendedor** (fabricantes de software, plataformas de chatbot, consultorias de licitação, associações do setor solar) são otimistas e estão sinalizadas.
- **Datas do Canal Solar:** o buscador mostra a data de captura da página, não a da matéria. Onde a data real é incerta, a confiança cai para "média" ou "baixa".
- Parâmetros de custo vêm do dossiê 09 e do briefing: energia a R$ 1,00/kWh com impostos, engenheiro a R$ 9.726/mês, eletricista a R$ 2.100/mês, encargos de 36% (Simples, Anexo III), sala a R$ 28/m2, galpão a R$ 12/m2, Selic de 13,75%.

## Resumo dos vereditos

| # | Candidato | Veredito | Em uma linha |
|---|-----------|----------|--------------|
| 1a | Integradora solar (comércio e agro) | FRACO | Volume nacional caiu 23% no 1º semestre de 2026, 65% dos integradores apontam guerra de preço e a conta dá margem perto de zero |
| 1b | Operação e manutenção solar (O&M, limpeza) | FRACO | Mercado estadual estimado em R$ 2,7 a 5,4 milhões por ano (dossiê 05); só serve como linha complementar |
| 1c | Locação de sistemas solares no telhado do cliente (B2B) | MEDIO | Retorno estimado de 20% a 30% ao ano sobre o capital, com lastro em equipamento; risco de crédito, de conexão e de seleção adversa |
| 2 | Gestão de energia e migração ao mercado livre | MEDIO | Baixa tensão comercial e industrial abre em 25/11/2027; local entra como canal e consultoria, não como comercializador (capital e risco) |
| 3 | Agência de automação e IA para PMEs e escritórios | MEDIO | Investimento baixo e encaixe com os sócios; barreira de entrada quase nula e nenhum preço local confirmado |
| 4 | BPO financeiro, CFO como serviço e controladoria (inclui produtor rural) | FORTE | Só 4 a 6 parceiros certificados de BPO na cidade contra 20.167 empresas; reforma tributária cria demanda datada (2027); capital baixo |
| 5a | Software e dados para o agro local | FRACO | O líder nacional de software pecuário fatura cerca de R$ 10 milhões por ano; não há espaço para produto local |
| 5b | Consultoria de pricing e BI para varejo e atacado | MEDIO | 4.728 varejistas e 1.292 atacadistas em Porto Velho; nenhuma evidência de preço ou concorrente; funciona como linha do candidato 4 |
| 6 | Advocacia dentro do negócio (limites legais) | FRACO como veículo | Sociedade de advogados não pode ter sócio não advogado nem forma empresária; precisa ficar em pessoa jurídica separada |
| 7a | Consultoria em licitações | MEDIO | Modelo de mensalidade + 3% a 10% de êxito; nenhum concorrente local encontrado; vale mais como competência interna dos negócios dos sócios |
| 7b | Recuperação de créditos tributários | FRACO | A OAB trata o serviço como consultoria jurídica privativa; mercado de êxito dominado por redes nacionais |
| 8 | Conectividade rural | FRACO | 42 empresas de telecomunicações em Porto Velho, acesso via satélite virou produto de prateleira; nenhuma evidência de demanda não atendida |
| 9 (novo) | Adequação à reforma tributária e reprecificação | MEDIO | Produto de entrada com prazo (2027 a 2033) que usa direito, finanças e precificação dos sócios; alimenta o candidato 4 |

**Leitura geral.** O tema tem um candidato FORTE: o escritório de BPO financeiro, CFO e controladoria com vertical rural (4). É o único com oferta local medida e pequena, demanda com data marcada e investimento que cabe em R$ 300 mil. Os candidatos 3, 5b, 7a e 9 não se sustentam sozinhos, mas são linhas naturais da mesma empresa (mesmo cliente, mesma equipe). Em energia, o negócio de vender e instalar sistemas está saturado; o que sobra é (i) consultoria de energia como linha de serviço e (ii) locação de sistemas em telhado como aplicação de capital, a testar com um piloto pequeno. A advocacia fica em sociedade separada.

---

## 1. Energia solar: integradora, O&M e locação de sistemas em telhado

### Tese
Três modelos diferentes: (a) vender e instalar sistemas para comércio e fazendas; (b) manter e limpar sistemas já instalados; (c) instalar sistema próprio no telhado do cliente e cobrar aluguel mensal (o cliente economiza sem investir).

### Demanda em Porto Velho/RO

| Fato | Valor | Data | Fonte | Confiança |
|---|---|---|---|---|
| Geração distribuída solar instalada em Rondônia | 675 MW | 2026 (matéria de mai-jul/2026, cita ANEEL) | [3] | média |
| Conexões de solar em telhados em RO | "mais de 50 mil" | sem data no trecho (ABSOLAR) | [4] | baixa |
| Recorte de Porto Velho (MW, sistemas) | nenhuma evidência encontrada | | | |
| Geração distribuída no Brasil | 53 GW; +3,97 GW no 1º sem/2026, 23% abaixo do 1º sem/2025 | jun/2026 (Greener) | [5] | alta |
| Importação de módulos para geração distribuída | de 8,2 para 5 GWp (-39%) | 1º sem/2026 | [5] | média |
| Investimento em geração distribuída solar | -12% em 2025 | 2025 | [8] | média |
| Tarifa da Energisa RO: reajuste com efeito médio de 15,72% (14,64% residencial) | | data não confirmada no trecho (provável dez/2023) | [16] | baixa |
| Perdas totais da Energisa RO | 19,62% | ago/2026 | [17] | alta |
| Energia distribuída pela Energisa RO | 313,4 GWh no mês; 637,8 GWh em jan-fev (+1,2%) | fev/2026 | [18] | média (o trecho não deixa claro se é o total ou só consumidores livres) |

ESTIMATIVA do mercado anual de sistemas novos em RO: RO tem 675/53.000 = 1,3% da base nacional; se o Brasil instalar 8 GW em 2026 (2 x 3,97), RO instala cerca de 100 MW; a R$ 2,50/Wp, R$ 250 milhões por ano. Porto Velho, com 33% do PIB estadual, ficaria perto de R$ 80 milhões. Confiança baixa.

### Clientes e preços praticados
- **Preço final de sistema (Brasil, jun/2026, kit + integração; Greener):** R$ 3,62/Wp (2 kWp), R$ 2,91/Wp (4 kWp), R$ 2,02/Wp (50 kWp comercial). Alta de 7% de janeiro a junho para projetos até 300 kW ([6]; confiança alta para o Brasil). Preço em Porto Velho: nenhuma evidência encontrada. `[CM-NV]` Frete e logística costumam acrescentar 10% a 15% no Norte.
- **Locação/assinatura:** reportagem de outra região fala em desconto de 10% a 20% na conta ([15]; confiança baixa para RO). Oferta de assinatura ou locação em Porto Velho: nenhuma evidência encontrada.
- **O&M:** R$ 30 a R$ 80 por kWp por ano (dossiê 05, `[CM-NV]`).
- ESTIMATIVA do retorno para quem compra um sistema de 50 kWp em Porto Velho: investimento de 50.000 x R$ 2,22 (2,02 + 10%) = R$ 111 mil; geração de 1.300 kWh/kWp/ano `[CM-NV]` = 65.000 kWh; economia de R$ 0,94/kWh (R$ 1,00 menos o Fio B sobre a parcela injetada) = R$ 61 mil/ano. **Retorno em 1,8 ano.** Com conta tão favorável, quem tem caixa ou crédito compra; isso explica os 675 MW e limita a locação a quem não consegue financiar.

### Concorrentes reais
- **Porto Velho:** Forth Solar (bairro Lagoa; diz atender RO, AM e AC), Rec Solar (Cohab; também Ariquemes), T W Energia Solar (Nossa Senhora das Graças) ([13]; diretórios, confiança baixa). VoltBrasil Energia Solar Ltda teve contrato de instalação com o TRE-RO em 2023 ([14]; confiança alta; sede não confirmada).
- **Ariquemes, atendendo Porto Velho:** Suporte Solar Rondônia, Novo Sol Energia Solar ([13]).
- **Número de integradores em RO/Porto Velho:** nenhuma evidência encontrada. Dado indireto: Porto Velho tem 106 empresas de instalações elétricas, com 322 pessoas (CEMPRE 2024; [1]; alta), e parte delas instala solar.
- **Sinais de saturação (Brasil, Greener):** 63% a 65% dos integradores citam a concorrência de preço como principal obstáculo, 58% os juros e 49% a dificuldade de aprovar crédito ([5]; média). Só 10% das integradoras fundadas antes de 2016 continuam ativas ([7]; média).

### Barreiras de entrada e regulação
- **Fio B:** em 2026, 60% do Fio B da energia injetada deixa de ser compensado; o escalonamento da Lei 14.300 vai até 2028 e a regra de 2029 em diante é incerta ([11]; alta). `[CM-NV]` 75% em 2027 e 90% em 2028. O valor do Fio B da Energisa RO não apareceu.
- **Inversão de fluxo:** a REN 1.000/2021 (art. 73) permite à distribuidora condicionar ou negar a conexão; as distribuidoras já cancelaram ou suspenderam mais de 3 mil pedidos no país, segundo a ABSOLAR ([9][10]; média; fonte setorial). Negativas da Energisa RO: nenhuma evidência encontrada.
- **Baterias:** não achei regra específica para armazenamento em micro e minigeração; o debate de 2026 é sobre leilão de capacidade com baterias em escala de sistema ([12]; média).
- `[CM-NV]` Projeto e instalação exigem registro da empresa no CREA e engenheiro eletricista responsável técnico. Na locação, o aluguel não pode ser cobrado em R$ por kWh (vedação da ANEEL); o contrato precisa ter valor fixo mensal.
- Usinas maiores precisam de licenciamento ambiental estadual (instrução normativa de 2026; dossiê 05).

### Unit economics de referência
- **(a) Integradora, ESTIMATIVA:** 40 projetos de 50 kWp por ano = 2 MW (2% do mercado estadual estimado) x R$ 2,02/Wp = R$ 4,04 milhões. Margem bruta de 20% `[CM-NV]` = R$ 808 mil. Custos fixos: engenheiro 9.726 x 1,36 = 13,2 mil; duas equipes (1 eletricista + 2 ajudantes) = 15,2 mil; dois vendedores com comissão = 14,9 mil; dois veículos 7 mil; galpão 2,4 mil; marketing e administrativo 8 mil = R$ 60,7 mil/mês (R$ 728 mil/ano). **EBITDA de R$ 80 mil (2% da receita), antes do pró-labore.**
- **(b) O&M:** mercado estadual de R$ 2,7 a 5,4 milhões por ano (675.000 kWp x R$ 40 x 10% a 20% com contrato; dossiê 05). Uma empresa com 10% disso fatura R$ 270 mil a R$ 540 mil.
- **(c) Locação no telhado do cliente, ESTIMATIVA com R$ 1 milhão:** 450 kWp (R$ 2,22/Wp), por exemplo 9 sistemas de 50 kWp; geração de 585.000 kWh/ano; aluguel fixo equivalente a R$ 0,75/kWh (desconto de 20% para o cliente) = **R$ 439 mil/ano**. Custos: manutenção e limpeza a R$ 50/kWp = 22,5 mil; seguro (0,5%) = 5 mil; tributos (8% `[CM-NV]`) = 35 mil; inadimplência e vacância (8%) = 35 mil; comercial e administrativo = 40 mil. **Resultado de R$ 300 mil/ano (30% sobre o capital); retorno em 3,3 anos.** Cenário ruim (economia efetiva de R$ 0,85/kWh e sistema a R$ 2,60/Wp): 385 kWp, receita de R$ 320 mil, resultado perto de R$ 200 mil (20%). Reserva: troca de inversores no ano 10 a 12 (R$ 0,25/Wp `[CM-NV]`).

### Riscos
- Integradora: guerra de preço, queda de volume, crédito caro ao cliente, Fio B crescente.
- Locação: inadimplência de pequeno comércio; cliente que aluga o imóvel e sai; negativa de conexão; seleção adversa (aluga quem não consegue crédito); regra pós-2028; "usina solar para aluguel" já foi estudada pelo grupo, e esta é a variante no telhado do cliente.
- A tarifa de R$ 1,00/kWh é premissa do briefing; a tarifa homologada por classe não foi verificada.

### Veredito preliminar
- **1a Integradora: FRACO.** Mercado em contração, margem estimada de 2% e nenhum diferencial dos sócios.
- **1b O&M: FRACO** como negócio; útil como linha de uma empresa de serviços elétricos (dossiê 05).
- **1c Locação: MEDIO.** A conta fecha com folga sobre a Selic e o capital fica lastreado em equipamento. Falta confirmar a tarifa real, o Fio B e o comportamento da Energisa RO na conexão. Sugestão: piloto de R$ 100 mil a R$ 200 mil em 1 ou 2 clientes de bom crédito (posto, supermercado, clínica) antes de alocar mais.

---

## 2. Gestão de energia e migração ao mercado livre

### Tese
Consultoria que audita faturas, ajusta demanda contratada e enquadramento tarifário e conduz a migração de empresas ao mercado livre, como gestora independente ou canal de um comercializador varejista. A abertura da baixa tensão amplia o público.

### Demanda em Porto Velho/RO

| Fato | Valor | Data | Fonte | Confiança |
|---|---|---|---|---|
| Todos os consumidores de média e alta tensão (Grupo A) podem migrar | desde jan/2024 (Portaria MME 50/2022) | 2024 | [31] | alta |
| Baixa tensão comercial e industrial pode migrar | a partir de 25/11/2027 | Lei 15.269/2025; Decreto 13.097, de 12/08/2026 | [19][20][21] | alta |
| Demais consumidores de baixa tensão (inclui residencial) | a partir de 25/11/2028 | idem | [20][21] | alta |
| Regras do decreto: sem troca obrigatória de medidor; volta ao mercado regulado com aviso de 1 ano; ANEEL deve definir produto padrão e preços de referência | | ago-dez/2026 | [21][22] | média |
| Migrações no Brasil | 7.397 unidades (2023) para 26.834 (2025) | CCEE | [23] | média |
| Clientes no mercado livre no Brasil | 82,5 mil (+41% em 12 meses) | 2025 | [24] (página exata não confirmada) | baixa |
| Participação do mercado livre no consumo nacional | 44,8% | ago/2026 | [25] | média |
| Preços no mercado livre | alta de 59% a 121% em dois anos, conforme a fonte | 2026 | [26] | média |
| Consumidores do Grupo A em Rondônia e migrados em RO | nenhuma evidência encontrada | | | |

ESTIMATIVA do Grupo A em RO: `[CM-NV]` o Brasil tem cerca de 200 mil unidades do Grupo A em 90 milhões (0,22%); a Energisa RO tem cerca de 700 mil unidades `[CM-NV]`; 700.000 x 0,22% = **cerca de 1.500 unidades no estado e 500 a 800 em Porto Velho**. Confiança baixa. Parte já migrou desde 2024.

Público da baixa tensão em Porto Velho a partir de nov/2027: 7.089 empresas de comércio, 812 indústrias e 1.036 de alojamento e alimentação (CEMPRE 2024; [1]; alta).

### Clientes e preços praticados
- Economia anunciada: "até 30%" com varejista ([29]) e "até 18%" na baixa tensão ([22]). São números de vendedores; com os preços do mercado livre em alta ([26]) e a "tempestade perfeita" descrita pelo setor em abr/2026 ([27]), a economia real tende a ser menor.
- Remuneração de gestoras: nenhuma evidência encontrada. `[CM-NV]` Taxa mensal de R$ 800 a R$ 3.000 por unidade consumidora ou 10% a 30% da economia; canais de venda de comercializadoras recebem comissão por MWh contratado.
- Órgãos públicos compram da distribuidora por inexigibilidade (Polícia Federal em RO, processo 31/2026; [30]); para migrar precisam licitar.

### Concorrentes reais
- Porto Velho tem 3 empresas de comércio atacadista de energia elétrica (CNAE 35.13-1; CEMPRE 2024; [1]; alta); nomes não identificados.
- Um comentário de leitor em portal local diz que a comercializadora do grupo Energisa domina o mercado livre em RO (evidência fraca; [24]). Estudo citado pela imprensa aponta concentração do mercado livre nas comercializadoras ligadas às grandes distribuidoras ([28]; média).
- Gestoras independentes com sede em RO: nenhuma evidência encontrada.

### Barreiras de entrada e regulação
- Consultoria e gestão: sem autorização específica; `[CM-NV]` laudos e estudos elétricos pedem engenheiro eletricista com registro no CREA.
- Ser comercializador varejista: `[CM-NV]` exige autorização da ANEEL, adesão à CCEE, capital mínimo da ordem de R$ 1 a 2 milhões e garantias financeiras. Há ainda taxa de fiscalização nova de 0,4% sobre comercializadoras, retroativa a fev/2026 (trecho de busca; fonte exata não confirmada; baixa). Não cabe em R$ 1 milhão com segurança.

### Unit economics de referência (ESTIMATIVA)
- Gestora com 60 unidades do Grupo A a R$ 1.500/mês = R$ 90 mil/mês (R$ 1,08 milhão/ano). Custos: engenheiro 13,2 mil + analista 5,4 mil + comercial 8 mil + sistemas, sala e tributos 22 mil = R$ 48,6 mil/mês. **EBITDA de R$ 41 mil/mês (R$ 500 mil/ano; 46%), antes do pró-labore.** Investimento: R$ 150 mil.
- O problema é chegar a 60 unidades: seriam 8% a 12% do Grupo A estimado em Porto Velho, contra comercializadoras nacionais. Cenário prudente: 20 a 30 unidades em 3 anos, R$ 360 mil a R$ 540 mil de receita.
- Baixa tensão (nov/2027): conta pequena (R$ 1 mil a R$ 5 mil/mês), venda em massa por bancos, distribuidoras e plataformas digitais. O papel local é o de canal comissionado.

### Riscos
Economia menor que a prometida; cliente migra direto com a comercializadora; regulação da ANEEL ainda aberta; volatilidade de preço.

### Veredito preliminar: MEDIO
Capital baixo e bom encaixe com engenharia, finanças e dados. Não é negócio para R$ 1 milhão nem para ser comercializador. Faz sentido como linha de "gestão de energia" dentro de uma empresa de serviços (auditoria de faturas, demanda, mercado livre, solar), com meta de estar pronta como canal quando a baixa tensão abrir, em 25/11/2027.

---

## 3. Agência de automação e IA para PMEs, escritórios e agro

### Tese
Implantar atendimento por WhatsApp com IA, automação de rotinas (cobrança, agendamento, documentos, triagem de processos) e painéis de BI, cobrando implantação e mensalidade. Vender primeiro por vertical: escritórios de advocacia e de contabilidade, clínicas, revendas agropecuárias.

### Demanda em Porto Velho/RO (CEMPRE 2024; [1]; confiança alta)
- 20.167 empresas no total. Verticais: 658 escritórios jurídicos (1.193 pessoas), 281 de contabilidade (1.444 pessoas), 912 consultórios e clínicas ambulatoriais (2.681 pessoas), 122 imobiliárias, 129 corretoras de seguros, 4.728 varejistas.
- Adoção de IA pelas empresas locais: nenhuma evidência encontrada.

### Clientes e preços praticados
- Plataformas de chatbot para PME (1.000 a 5.000 conversas/mês): R$ 99 a R$ 1.200/mês; implantação de R$ 500 a R$ 5.000 ([32]; fornecedor; média). Projetos sob medida: US$ 5 mil a US$ 25 mil iniciais ([33][34]; fornecedores; baixa).
- Desde 1º/10/2026 a Meta cobraria cada resposta de serviço além das primeiras 1.000 por número por mês ([35]; baixa, confirmar).
- Custo de infraestrutura própria (servidor, API de WhatsApp, orquestrador, tokens) é baixo ([36]), o que facilita a entrada de qualquer freelancer.
- Preço de agência em Porto Velho: nenhuma evidência encontrada. `[CM-NV]` Implantação de R$ 3 mil a R$ 15 mil e mensalidade de R$ 800 a R$ 3.000; projetos de BI de R$ 15 mil a R$ 40 mil.

### Concorrentes reais
- Agência de IA com sede em Porto Velho ou RO: nenhuma evidência encontrada.
- Oferta local de TI (CEMPRE 2024; [1]): 172 empresas de serviços de TI com 411 pessoas (2,4 por empresa); 47 de desenvolvimento sob encomenda com 67 pessoas e 1 assalariado; 48 de consultoria em TI; 86 agências de publicidade (184 pessoas). São microempresas; qualquer uma pode revender chatbot.
- Concorrência nacional por plataforma (SleekFlow, Digisac, AiSensy e similares), vendida online.

### Barreiras de entrada e regulação
Praticamente nenhuma. LGPD e sigilo profissional (advocacia, saúde) pedem contrato e desenho de dados cuidadosos; é onde o sócio advogado diferencia a oferta.

### Unit economics de referência (ESTIMATIVA, preços `[CM-NV]`)
- Investimento: R$ 200 mil (6 a 9 meses de equipe até o equilíbrio).
- Ano 2: 50 clientes recorrentes a R$ 1.500 = R$ 75 mil + projetos R$ 25 mil = **R$ 100 mil/mês**. Custos: 2 desenvolvedores 16,3 mil; sucesso do cliente 4,1 mil; comercial com comissão 8,4 mil; nuvem, modelos e mensagens (8%) 8 mil; marketing 6 mil; sala e outros 5 mil; tributos (10%) 10 mil = R$ 58 mil. **EBITDA de R$ 42 mil/mês (R$ 500 mil/ano), antes do pró-labore de dois sócios.**
- Sensível ao cancelamento: com perda de 3% dos clientes ao mês `[CM-NV]`, é preciso repor 18 clientes por ano só para ficar parado.

### Riscos
Comoditização rápida (as plataformas embutem IA), ticket baixo, cancelamento alto, dependência de dois ou três técnicos.

### Veredito preliminar: MEDIO
Usa a competência de tecnologia dos sócios, pede pouco capital e pode vender para fora de Rondônia. Sozinha, tende a virar revenda de plataforma com margem em queda. Vale mais como (i) motor interno de produtividade do candidato 4 e (ii) produto vertical para escritórios jurídicos e contábeis, vendido junto.

---

## 4. BPO financeiro, CFO como serviço e controladoria (inclui produtor rural)

### Tese
Assumir o financeiro de PMEs e fazendas por mensalidade: contas a pagar e a receber, conciliação, emissão de notas, fluxo de caixa, relatórios, formação de preço e, no nível acima, direção financeira em tempo parcial. No campo: livro caixa, notas fiscais, custo por arroba ou por saca e preparação para a reforma tributária.

### Demanda em Porto Velho/RO
- 20.167 empresas, 206.670 ocupados (dossiê 00). 281 escritórios de contabilidade com 1.444 pessoas e folha de R$ 34,3 milhões/ano; 148 consultorias de gestão com 460 pessoas (CEMPRE 2024; [1]; alta). ESTIMATIVA: 34.314 mil / 1.075 assalariados / 13,3 = salário médio de R$ 2.400/mês nos escritórios contábeis, sinal de mão de obra barata e serviço de baixo valor agregado.
- **Produtor rural (Censo Agro 2017; [2]; alta):** estabelecimentos com 500 ha ou mais: 202 em Porto Velho, 875 no norte de RO (13 municípios) e 2.689 no estado; com 1.000 ha ou mais: 87, 353 e 1.190. Crédito rural: 2.215 contratos em Porto Velho em 2025, média de R$ 253 mil (dossiê 00).
- **Reforma tributária no campo:** produtor com receita anual acima de R$ 3,6 milhões passa a ser contribuinte de IBS e CBS; abaixo disso a adesão é opcional ([40][41]; alta). O teto será corrigido pelo IPCA a partir de jan/2027 e receitas de atividades diferentes (gado e grãos) podem ter de ser somadas ([42]; média). As fontes divergem sobre a obrigação de CNPJ para o produtor pessoa física em 2027 ([41][43]). Sebrae e CNA estão orientando produtores a se planejar ([44]).
- ESTIMATIVA de quem passa do teto: R$ 3,6 milhões equivalem a cerca de 530 bois gordos por ano (18 arrobas x R$ 376) ou 500 ha de soja (60 sacas x R$ 121). Isso corresponde, grosso modo, às fazendas de 1.000 ha ou mais na pecuária e de 500 ha ou mais na soja: **entre 350 e 600 produtores no norte de RO**. Confiança baixa.

### Clientes e preços praticados
- BPO financeiro no Brasil em 2026: R$ 1.500 a R$ 8.000 por cliente por mês, conforme volume e complexidade ([37]; fabricante de ERP, otimista; baixa). Modelos: mensalidade fixa, pacote por volume de lançamentos ou híbrido ([38]).
- Preço em Porto Velho: nenhuma evidência encontrada. `[CM-NV]` CFO em tempo parcial: R$ 4 mil a R$ 10 mil/mês; pacote rural (fiscal, livro caixa, custos): R$ 1.500 a R$ 4.000/mês.

### Concorrentes reais
- Diretório da Conta Azul: 4 parceiros certificados de BPO financeiro em Porto Velho (6 na lista de contabilidade + BPO), entre eles **Agile Gestão Empresarial**, **DGUR** e **WF Contabilidade**; 11 a 12 em Rondônia (21 na lista ampla) ([39]; média: é o cadastro de uma só plataforma).
- Franquias de BPO presentes em Porto Velho: nenhuma evidência encontrada.
- Concorrente potencial: os 281 escritórios contábeis, que podem acrescentar BPO à carteira.
- Especialistas em contabilidade rural em RO: nenhuma evidência encontrada.

### Barreiras de entrada e regulação
- `[CM-NV]` Rotina financeira (pagar, receber, conciliar, relatórios gerenciais) não é privativa de contador. Escrituração contábil e fiscal, inclusive do produtor rural, exige contador e organização registrada no CRC. Caminho: ter contador como responsável técnico ou fazer parceria com escritório contábil.
- Acesso a contas bancárias de clientes pede seguro, segregação de funções e contrato de responsabilidade.

### Unit economics de referência (ESTIMATIVA)
- Ticket de R$ 2.000/mês (abaixo do meio da faixa nacional, por prudência). Um analista cuida de 10 clientes `[CM-NV]`.
- **Com 100 clientes: receita de R$ 200 mil/mês (R$ 2,4 milhões/ano).** Custos: 10 analistas (3.000 x 1,36) = 40,8 mil; 2 coordenadores = 13,6 mil; software (R$ 250 por cliente) = 25 mil; comercial = 10 mil; sala de 120 m2 e despesas = 9,4 mil; tributos (11% `[CM-NV]`) = 22 mil. Total de R$ 121 mil. **EBITDA de R$ 79 mil/mês (39%); depois do pró-labore de dois sócios (R$ 12 mil), R$ 67 mil/mês ou R$ 800 mil/ano.**
- Ponto de equilíbrio com dois sócios na operação: cerca de 30 clientes. Tempo estimado até 100 clientes: 30 a 36 meses.
- Investimento: R$ 300 mil (sistemas, marca e 12 a 18 meses de rampa).
- Camadas de maior valor: 10 clientes de CFO a R$ 6 mil = R$ 60 mil/mês; 60 fazendas a R$ 2.500 = R$ 150 mil/mês.

### Riscos
Disposição a pagar em Porto Velho não verificada; escritórios contábeis reagindo com preço; rotatividade de analistas; responsabilidade por erro em pagamento; dependência da reputação dos sócios.

### Veredito preliminar: FORTE (condicionado)
É o candidato do tema com melhor combinação de fatos: oferta local pequena e medida, demanda puxada por uma mudança legal com data, receita recorrente, investimento de R$ 300 mil e uso direto de finanças, precificação, dados, tecnologia e direito. Condições: (1) cotar e vender 10 clientes-piloto antes de contratar equipe; (2) resolver o contador responsável; (3) definir a vertical rural com 5 fazendas de referência.

---

## 5. Software e dados para o agro local; consultoria de pricing e BI

### Tese
(a) Criar produto digital para a pecuária e a soja do norte de RO (gestão, rastreabilidade, inteligência de mercado). (b) Vender projetos e mensalidades de precificação e BI para redes de varejo e atacadistas regionais.

### Demanda e fatos
- Rebanho de 1,68 milhão de cabeças em Porto Velho e 17,1 milhões em RO; 76% dos estabelecimentos de Porto Velho sem orientação técnica (dossiê 00).
- Varejo e atacado em Porto Velho (CEMPRE 2024; [1]; alta): 4.728 varejistas (17.772 pessoas), 1.292 atacadistas (5.890 pessoas), 53 supermercados e hipermercados, 562 minimercados e mercearias, 597 lojas de material de construção, 213 farmácias, 165 postos.

### Players e preços
- **iRancho:** software de gestão pecuária e rastreabilidade (SafeBeef); projeta faturar R$ 10 a 11 milhões em 2026, alta de 48% ([45]; média); teve aporte com participação do Banco do Brasil ([46]; valor não confirmado no trecho).
- **JetBov:** modelo gratuito com planos pagos; o único preço encontrado é de 2016 (R$ 159,90/mês para até três fazendas; [47]; desatualizado). **Databoi** e **Agtrace** atuam em rastreabilidade ([49]). A Embrapa mapeou as agtechs de pecuária em 2025 ([48]).
- Agtech com sede em Rondônia: nenhuma evidência encontrada.
- Preço atual por cabeça ou por fazenda e disposição a pagar: nenhuma evidência encontrada.
- Consultoria de pricing e BI em Porto Velho: nenhuma evidência de concorrente nem de preço. `[CM-NV]` Projeto de precificação: R$ 30 mil a R$ 150 mil; BI recorrente: R$ 3 mil a R$ 10 mil/mês.

### Barreiras e regulação
Software: sem barreira legal; a barreira é distribuição e suporte no campo. Rastreabilidade oficial passa pelo sistema do órgão estadual (dossiê 01).

### Unit economics de referência
- **Software (ESTIMATIVA):** se o líder nacional fatura cerca de R$ 10 milhões por ano depois de 7 anos, um produto local que conquiste 300 fazendas a R$ 300/mês `[CM-NV]` fatura R$ 1,08 milhão/ano e gasta mais do que isso com equipe de produto e suporte. O frigorífico e as agtechs nacionais oferecem parte disso de graça (dossiê 01).
- **Pricing e BI (ESTIMATIVA):** 6 projetos por ano a R$ 50 mil + 10 mensalidades de R$ 5 mil = R$ 900 mil/ano, com 2 analistas e 1 sócio. Margem alta, volume pequeno.

### Riscos
Software: ciclo longo, capital queimado antes da receita, concorrentes capitalizados. Pricing: mercado local raso, venda dependente de relacionamento.

### Veredito preliminar
- **5a Software agro: FRACO.** Mercado nacional pequeno e já ocupado; R$ 1 milhão não sustenta produto e distribuição. Dados e gestão de fazenda entram como serviço dentro do candidato 4.
- **5b Pricing e BI: MEDIO.** Competência rara na praça e base de 6 mil empresas de comércio, mas sem nenhuma evidência de demanda paga. Linha premium do candidato 4, não empresa separada.

---

## 6. Limites legais: o que não pode ser sociedade empresária

### Tese
Definir o desenho societário: o que entra na empresa dos cinco sócios e o que precisa ficar com o sócio advogado em sociedade própria.

### Fatos (Lei 8.906/1994, Estatuto da Advocacia; [50]; confiança alta para o texto legal)
- **Art. 1º, II:** consultoria, assessoria e direção jurídicas são atividades privativas da advocacia. **Art. 4º:** atos privativos praticados por não inscrito na OAB são nulos, com sanções civis, penais e administrativas.
- **Arts. 15 e 16:** a sociedade de advogados é registrada na OAB e não pode ter forma ou características de sociedade empresária ([53]). `[CM-NV]` Também não pode ter sócio não advogado, nome de fantasia nem exercer atividade estranha à advocacia; a publicidade é restrita (Provimento 205/2021: informativa, sem captação de clientela e sem divulgação conjunta com outra atividade).
- **Precedentes:** a OAB-RJ considerou irregular a Studio Fiscal, que analisava documentos e emitia pareceres sobre créditos tributários, por ser consultoria jurídica; a Fradema Consultores Tributários foi tratada do mesmo modo ([51]; 2013; média). Decisão em Blumenau tratou a negociação extrajudicial de dívida bancária como atividade privativa de advogado ([52]; 2017; média; íntegra não conferida).

### O que a empresa pode fazer (com advogados no quadro, sem vender serviço jurídico)
- **Licitações:** monitorar editais, cadastrar o cliente, montar documentação e planilhas de custo, operar o pregão, gerir contratos e calcular reajustes e reequilíbrios. `[CM-NV]` O licitante pode assinar impugnações e recursos administrativos em nome próprio; o que a empresa não pode é vender parecer ou patrocínio jurídico.
- **Créditos tributários:** revisão de apurações e de obrigações acessórias e pedidos administrativos de restituição e compensação são trabalho contábil (pede contador; `[CM-NV]` CRC). Tese jurídica, parecer e ação judicial são do advogado.
- **Regularização e engenharia:** `[CM-NV]` pedem registro da empresa no CREA e responsável técnico; contabilidade pede registro no CRC.

### Desenho recomendado
Duas pessoas jurídicas: (1) a empresa de serviços dos cinco sócios; (2) a sociedade de advogados do sócio advogado (com outros advogados, se quiser), com contrato, honorários e comunicação separados. O cliente contrata as duas. Nada de "pacote jurídico" no material comercial da empresa.

### Riscos
Representação na OAB/RO por exercício irregular ou captação; nulidade de contrato de êxito; conflito entre sócios sobre a divisão de honorários que não podem ser repartidos com não advogados `[CM-NV]`.

### Veredito preliminar: FRACO como veículo de investimento
A advocacia não pode receber o capital dos cinco sócios nem ser vendida pela empresa. Entra como sociedade satélite que dá suporte aos candidatos 4, 7 e 9.

---

## 7. Consultoria em licitações e recuperação de créditos tributários

### Tese
(a) Assessorar empresas locais a vender para o poder público, por mensalidade e taxa de êxito. (b) Revisar tributos pagos a maior e cobrar percentual do valor recuperado.

### Demanda em Porto Velho/RO
- A administração pública ocupa 72.139 pessoas em Porto Velho, 39,7% do pessoal das organizações sediadas (dossiê 00). Compradores com sede na cidade: SUPEL (estado), Superintendência Municipal de Licitações, tribunais, Assembleia, órgãos federais ([55][56]).
- A SUPEL aderiu em 2026 à plataforma Contrata+Brasil para credenciar fornecedores (IN 04 e 05/2026) e editou norma de apuração de infrações de licitantes (IN 06/2026) ([55]; alta). Mais pequenos fornecedores entrando e mais risco de sanção significam mais demanda por orientação.
- Valor total licitado por ano em RO e em Porto Velho: nenhuma evidência encontrada.

### Clientes e preços praticados
- Modelo dominante: mensalidade fixa (monitoramento, análise e acompanhamento de sessões) + comissão de êxito sobre o valor homologado: 3% a 5% em contratos grandes e 5% a 10% em contratos menores ([54]; blog de fornecedor de software de licitações; baixa; a mesma fonte diz que não há percentual oficial).
- Valor da mensalidade: nenhuma evidência encontrada. `[CM-NV]` R$ 1.500 a R$ 5.000/mês.
- Recuperação tributária: `[CM-NV]` êxito de 15% a 30% do crédito recuperado.

### Concorrentes reais
Consultoria de licitações com sede em Porto Velho: nenhuma evidência encontrada (a busca só devolveu editais). O pregão é eletrônico e nacional, então consultorias e plataformas de fora (como a Effecti) atendem clientes locais à distância. Em recuperação tributária, as redes citadas pela OAB (Studio Fiscal, Fradema) são nacionais ([51]).

### Barreiras de entrada e regulação
- Licitações: nenhuma licença. Limite da OAB para a parte jurídica (seção 6). `[CM-NV]` Assessorar dois concorrentes no mesmo certame expõe a acusação de fraude; exige regra interna de exclusividade por objeto.
- Recuperação tributária: contador responsável e o risco OAB descrito na seção 6.

### Unit economics de referência (ESTIMATIVA)
- 30 clientes a R$ 2.500 = R$ 75 mil/mês (R$ 900 mil/ano) + êxito de 3% sobre R$ 20 milhões homologados = R$ 600 mil. **Receita de R$ 1,5 milhão/ano.** Equipe de 5 analistas e 1 coordenador, sala e sistemas: R$ 55 mil/mês (R$ 660 mil/ano); tributos de 11%: R$ 165 mil. **EBITDA de R$ 675 mil (45%), antes do pró-labore.** Investimento: R$ 150 mil.
- A parte de êxito é a frágil: depende de o cliente ganhar, executar, receber do órgão e então pagar a comissão. Sem ela, o EBITDA cai para R$ 140 mil.

### Riscos
Inadimplência da taxa de êxito; atraso de pagamento do poder público repassado ao consultor; risco reputacional e penal em ambiente de licitação; dependência de poucos clientes grandes.

### Veredito preliminar
- **7a Licitações: MEDIO.** Encaixe perfeito com os sócios e capital baixo, mas receita de êxito incerta e nenhuma medida do mercado local. O uso mais valioso da competência é interno: ganhar contratos para os negócios operacionais do grupo (dossiê 05). Como serviço a terceiros, é linha da empresa do candidato 4.
- **7b Recuperação tributária: FRACO.** Atrito com a OAB, concorrência de redes nacionais e base local dominada por empresas do Simples, com créditos pequenos `[CM-NV]`.

---

## 8. Conectividade rural (breve)

### Tese
Levar internet e telemetria a fazendas: provedor regional, integração de internet via satélite, redes internas, câmeras e sensores.

### Demanda e concorrentes
- Porto Velho tem 42 empresas de telecomunicações com 224 pessoas: 19 por fio, 3 sem fio, nenhuma por satélite e 19 em outras atividades (CEMPRE 2024; [1]; alta).
- Provedores regionais citados em rankings de RO em 2026: SpeedTravel Telecom, Ollá Telecom, Rolim Net, Faar Turbonet ([57]; média; rankings de velocidade urbanos).
- Cobertura rural, número de fazendas sem conexão e preços de integração em RO: nenhuma evidência encontrada.
- `[CM-NV]` O acesso por satélite de órbita baixa é vendido direto ao produtor, com equipamento barato e mensalidade na faixa de R$ 200 a R$ 300, o que esvaziou o papel do provedor rural.

### Barreiras e regulação
`[CM-NV]` Provedor precisa de outorga da Anatel (dispensada para os muito pequenos), torres, enlaces e equipe de campo: capital intensivo e margem apertada.

### Unit economics de referência (ESTIMATIVA, `[CM-NV]`)
Integração por fazenda (antena, rede interna, câmeras, balança conectada): R$ 8 mil a R$ 25 mil por projeto, com margem de 25%; 60 projetos por ano = R$ 900 mil de receita e R$ 225 mil de margem bruta, que mal paga dois técnicos e um veículo.

### Riscos
Produto de prateleira, cliente disperso, deslocamento caro.

### Veredito preliminar: FRACO
Sem evidência de demanda não atendida e sem diferencial dos sócios. No máximo, um item do pacote rural do candidato 4 (fazenda conectada para lançar dados).

---

## 9 (novo). Adequação à reforma tributária e reprecificação para PMEs e produtores

### Tese
Produto de entrada com prazo: diagnóstico do impacto de IBS e CBS, revisão de preços e contratos, escolha de regime e ajuste de sistemas. Usa ao mesmo tempo direito (pela sociedade de advogados), finanças, precificação e tecnologia. Cada diagnóstico vira cliente recorrente do candidato 4.

### Demanda em Porto Velho/RO
- Todas as 20.167 empresas são afetadas em algum grau; 7.089 de comércio e 2.172 de serviços profissionais (CEMPRE 2024; [1]).
- No campo, o corte de R$ 3,6 milhões de receita define quem vira contribuinte; a correção pelo IPCA começa em jan/2027 e há dúvida prática sobre soma de atividades e CNPJ ([40][41][42][43]). Sebrae e CNA já fazem orientação gratuita ([44]).
- `[CM-NV]` Cronograma: 2026 foi o ano de teste, com alíquotas simbólicas; em 2027 a CBS substitui PIS e Cofins; de 2029 a 2032 o IBS substitui gradualmente ICMS e ISS; regime pleno em 2033. Empresas do Simples precisam decidir se recolhem IBS e CBS por fora para dar crédito aos clientes.

### Clientes e preços praticados
Preço de diagnóstico em Porto Velho: nenhuma evidência encontrada. `[CM-NV]` R$ 8 mil a R$ 25 mil por empresa média; R$ 3 mil a R$ 8 mil por produtor.

### Concorrentes reais
Os 281 escritórios contábeis, os fabricantes de ERP (conteúdo gratuito) e o sistema Sebrae/CNA. Oferta local estruturada de diagnóstico com reprecificação: nenhuma evidência encontrada.

### Barreiras de entrada e regulação
Parecer tributário é atividade jurídica (seção 6) e a apuração é contábil: o produto precisa ser entregue em conjunto por empresa, contador e sociedade de advogados, com contratos separados.

### Unit economics de referência (ESTIMATIVA)
40 diagnósticos por ano a R$ 12 mil = R$ 480 mil, com 2 analistas e horas de sócios (custo de R$ 200 mil): margem de R$ 280 mil. O ganho maior é indireto: se metade vira cliente de BPO a R$ 2.000/mês, são R$ 480 mil/ano de receita recorrente.

### Riscos
Janela limitada; orientação gratuita de entidades; mudanças de regra no meio do caminho; concorrência de contadores.

### Veredito preliminar: MEDIO
Não é negócio permanente, mas é a melhor porta de entrada comercial do tema em 2027. Recomendo tratá-lo como campanha de aquisição de clientes do candidato 4.

---

## Fontes

1. IBGE, CEMPRE 2024, tabela 9418, Porto Velho por classe CNAE (arquivo local `dados/cempre_9418_pvh_todas_classes_cnae_2024.json`): https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json
2. IBGE, Censo Agropecuário 2017, tabela 6754, estabelecimentos por grupo de área (arquivo local `dados/censoagro2017_6754_estab_area_por_grupo_area_regiao.json`): https://sidra.ibge.gov.br/tabela/6754
3. Canal Solar, estados com mais de 1 GW de geração distribuída (cita 675 MW em RO): https://canalsolar.com.br/brasil-estados-mais-de-um-gw-energia-solar-distribuida/
4. Click Petróleo e Gás, RO com mais de 50 mil conexões de solar (ABSOLAR): https://clickpetroleoegas.com.br/rondonia-possui-mais-de-50-mil-conexoes-de-energia-solar-em-telhados-aponta-absolar/
5. Canal Solar, desempenho da geração distribuída no 1º semestre de 2026 (Greener): https://canalsolar.com.br/gd-desempenho-primeiro-semestre-atencao-integradores/
6. pv magazine, preços de sistemas sobem 7% no 1º semestre (26/09/2026): https://www.pv-magazine.com/2026/09/26/pv-system-costs-increase-7-percent-brazil-h1/
7. Canal Solar, só 10% das integradoras anteriores a 2016 seguem ativas: https://canalsolar.com.br/10-integradoras-antes-2016-seguem-ativas-setor-solar/
8. TAGD Law, investimento em geração distribuída recua 12% em 2025: https://tagdlaw.com.br/investimento-em-gd-solar-recua-12-em-2025-e-empresas-diversificam-atuacao/
9. Canal Solar, distribuidoras cancelaram e suspenderam mais de 3 mil pedidos de conexão (ABSOLAR): https://canalsolar.com.br/distribuidoras-ja-cancelaram-e-suspenderam-mais-de-3-mil-pedidos-de-conexao-diz-absolar/
10. Canal Solar, reprovação de projetos por inversão de fluxo: https://canalsolar.com.br/reprovacao-de-projetos-a-inversao-de-fluxo-de-potencia-e-de-fato-um-problema/ ; Eixos, quando a distribuidora pode negar a conexão: https://eixos.com.br/solar/inversao-de-fluxo-quando-a-distribuidora-pode-negar-a-conexao-da-geracao-distribuida/
11. Canal Solar, 60% do Fio B em 2026: https://canalsolar.com.br/consumidores-60-do-fio-b-2026/
12. GESEL/UFRJ, TDSE 155, armazenamento (mar/2026): https://gesel.ie.ufrj.br/wp-content/uploads/2026/03/TDSE-155-armazenamento.pdf
13. Diretórios de empresas de energia solar: https://www.telelistas.net/ro/porto+velho/energia+solar ; https://www.solutudo.com.br/forth-solar-22416990 ; https://www.solutudo.com.br/rec-solar-23136122 ; https://www.solutudo.com.br/t-w-energia-solar-21650970 ; https://www.solutudo.com.br/suporte-solar-rondonia-23129761 ; https://www.solutudo.com.br/empresas/ro/ariquemes/energia-solar/novo-sol-energia-solar-23125968
14. TRE-RO, Contrato 31/2023, VoltBrasil Energia Solar Ltda: https://www.tre-ro.jus.br/transparencia-e-prestacao-de-contas/licitacoes-e-contratos/integra-dos-termos-aditivos/arquivos-1/tre-ro-contrato_31_2023___voltbrasil_energia_solar_ltda
15. Folha Vitória, energia alugada reduz conta em 20%: https://www.folhavitoria.com.br/economia/energia-alugada-reduz-conta-em-20
16. Canal Solar, reajustes da ANEEL para Acre e Rondônia: https://canalsolar.com.br/aneel-novos-reajustes-acre-rondonia/ ; proposta de alta de 14,36%: https://canalsolar.com.br/consumidores-da-energisa-rondonia-podem-ter-alta-de-1436-na-conta-de-luz/
17. Acionista, Energisa em agosto de 2026 (perdas da Energisa RO): https://acionista.com.br/energisa-engi3-reporta-crescimento-de-consumo-de-energia-em-agosto-de-2026/
18. Investidor10, comunicado da Energisa de fev/2026: https://investidor10.com.br/acoes/link_comunicado/ENGI11/35152
19. Lei 15.269/2025 (MME): https://www.gov.br/mme/pt-br/acesso-a-informacao/legislacao/leis/lei-n-15-269-2025.pdf
20. Decreto 13.097, de 12/08/2026 (Planalto): https://www.planalto.gov.br/ccivil_03/_Ato2023-2026/2026/decreto/d13097.htm
21. Canal Solar, mercado livre na baixa tensão, falta um ano: https://canalsolar.com.br/mercado-livre-na-baixa-tensao-falta-um-ano-como-se-preparar/ ; Mayer Brown, análise do decreto: https://www.mayerbrown.com/pt/insights/publications/2026/08/decree-no-13097-2026-opening-of-the-free-electricity-market
22. Cenário Energia, baixa tensão sem troca obrigatória de medidor (02/12/2026): https://cenarioenergia.com.br/2026/12/02/mercado-livre-de-energia-na-baixa-tensao-dispensara-troca-obrigatoria-de-medidor/ ; redução de até 18% (08/07/2026): https://cenarioenergia.com.br/2026/07/08/abertura-da-baixa-tensao-inaugura-nova-era-do-mercado-livre-e-pode-reduzir-conta-de-luz-em-ate-18/
23. Diário do Nordeste, migrações ao mercado livre (dados da CCEE): https://diariodonordeste.verdesmares.com.br/opiniao/colunistas/mariana-lemos/ceara-e-o-7-em-migracoes-ao-mercado-livre-de-energia-setor-preve-alta-com-abertura-a-residencias-1.3785782
24. Canal Solar, empresas que decidiram migrar (página provável do dado de 82,5 mil clientes; não confirmada): https://canalsolar.com.br/mais-de-14-mil-empresas-ja-decidiram-migrar-para-o-mercado-livre-de-energia/ ; comentário de leitor sobre RO em: https://rondoniaovivo.com/pesquisa/?q=Energisa
25. Cenário Energia, mercado livre responde por 44,8% do consumo (12/08/2026): https://cenarioenergia.com.br/2026/08/12/mercado-livre-ja-responde-por-448-do-consumo-de-energia-mas-gestao-vira-desafio-para-empresas/
26. Monitor Mercantil, preço no mercado livre sobe 59% em dois anos: https://monitormercantil.com.br/preco-da-energia-no-mercado-livre-dispara-59-em-dois-anos/ ; Gazeta do Povo, alta de 121%: https://www.gazetadopovo.com.br/energia/precos-no-mercado-livre-de-energia-sobem-121-em-dois-anos/
27. GESEL (clipping do CanalEnergia, 30/04/2026), "tempestade perfeita" no mercado livre: https://gesel.ie.ufrj.br/wp-content/uploads/2026/05/Agencia-CanalEnergia-_Tempestade-perfeita_-coloca-mercado-livre-de-energia-sob-ameaca_-30.04.2026.pdf
28. Monitor Mercantil, estudo aponta oligopólio das grandes distribuidoras no mercado livre: https://monitormercantil.com.br/estudo-revela-oligopolio-no-mercado-livre-de-energia-pelas-grandes-distribuidoras/
29. Monitor Mercantil, economia de até 30% com comercializador varejista: https://monitormercantil.com.br/empresas-podem-economizar-at-30-na-conta-de-energia-com-assessoria-do-comercializador-varejista/
30. Polícia Federal em RO, inexigibilidade 31/2026, fornecimento de energia: https://www.gov.br/pf/pt-br/assuntos/licitacoes/2025/rondonia/inexigibilidade-de-licitacao/inexigibilidade-no-31-2026-fornecimento-de-energia-eletrica/termo-de-referencia.pdf
31. O Setor Elétrico, como funciona a migração ao mercado livre: https://www.osetoreletrico.com.br/mercado-livre-de-energia-entenda-como-funciona-a-migracao-e-as-regras-para-contratacao-de-energia/
32. Digisac, quanto custa um chatbot para WhatsApp: https://digisac.com.br/blog/quanto-custa-um-chatbot-para-whatsapp-e-como-calcular-o-retorno
33. SleekFlow, quanto custa um agente de IA: https://sleekflow.io/pt-br/blog/quanto-custa-agente-IA
34. Aurora Inbox, custo de automatizar o WhatsApp com IA em 2026: https://www.aurorainbox.com/pt/2026/05/25/quanto-custara-automatizar-a-ia-do-whatsapp-ate-2026/
35. eesel, chatbot de IA para WhatsApp em 2026 e regras da Meta: https://www.eesel.ai/pt/blog/whatsapp-ai-chatbot
36. Hora de Codar, custo mensal de atendimento com IA no WhatsApp: https://horadecodar.com.br/custo-atendimento-ia-whatsapp/
37. Ledware, BPO financeiro para contadores (19/06/2026): https://www.ledware.com.br/2026/06/19/bpo-financeiro-contadores-multiplicar-faturamento/
38. CLM Controller, quanto custa terceirizar o financeiro: https://clmcontroller.com.br/en/financeiro/quanto-custa-terceirizar-o-financeiro/ ; Conta Azul, processo de BPO financeiro: https://contaazul.com/blog/parceiros/processo-bpo-financeiro/
39. Conta Azul, parceiros de BPO financeiro: Porto Velho https://contaazul.com/encontre-contador/bpo-financeiro/ro/porto-velho/ ; Rondônia https://contaazul.com/encontre-contador/bpo-financeiro/ro/ ; listas https://contaazul.com/encontre-contador/lista/RO/porto-velho/ e https://contaazul.com/encontre-contador/lista/RO/
40. CNA, impactos da reforma tributária para os produtores: https://cnabrasil.org.br/noticias/reforma-tributaria-cna-explica-os-impactos-para-os-produtores
41. Omie, reforma tributária e produtor rural em 2027: https://www.omie.com.br/blog/reforma-tributaria-produtor-rural-2027/
42. Compre Rural, soma de receitas de gado e grãos: https://comprerural.com/produtor-que-vende-gado-e-graos-pode-ter-que-somar-receitas-para-nova-regra-tributaria/
43. Times Brasil, reforma exige adaptação de produtores: https://timesbrasil.com.br/brasil/reforma-tributaria-exige-adaptacao-de-produtores-rurais-e-pode-mudar-custos-do-agro/
44. Agência Sebrae, Sebrae e CNA orientam produtores: https://agenciasebrae.com.br/economia-e-politica/sebrae-e-cna-orientam-produtores-rurais-a-se-planejar-sobre-reforma-tributaria/
45. CNN Brasil, iRancho projeta crescimento de 48%: https://www.cnnbrasil.com.br/agro/irancho-projeta-crescimento-de-48-e-aposta-em-ia-para-acelerar-expansao/
46. The AgriBiz, iRancho atrai Banco do Brasil em rodada: https://www.theagribiz.com/agtechs/irancho-atrai-banco-do-brasil-em-rodada-de-r-72-milhoes
47. Baguete, JetBov (2016): https://www.baguete.com.br/noticias/jetbov-gestao-para-bovinocultura
48. Embrapa Pecuária Sudeste, caracterização das agtechs de pecuária (2025): https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1177550/1/2025-cppse-doc-149-cm-estudo-caracterizacao-agtechs-atuacao-setor-pecuaria.pdf
49. AgFeed, Agtrace: https://agfeed.com.br/agtech/agtrace-de-rastreabilidade-aposta-em-associacoes-para-ir-alem-do-algodao-e-do-boi ; Databoi (página exata não confirmada), provável: https://forbes.com.br/forbesagro/2025/05/com-ia-e-rastreamento-em-tempo-real-startup-quer-reinventar-o-manejo-de-gado-no-brasil/
50. Lei 8.906/1994, Estatuto da Advocacia (Planalto): https://planalto.gov.br/ccivil_03/LEIS/L8906.htm
51. Contábeis, para a OAB-RJ empresa de consultoria tributária é irregular: https://www.contabeis.com.br/noticias/13215/para-oab-rj-empresa-de-consultoria-tributaria-e-irregular/
52. ConJur, assessorar endividado junto a banco é atividade privativa de advogado (28/01/2017): https://www.conjur.com.br/2017-jan-28/assessorar-endividado-junto-banco-atividade-privativa-advogado/
53. Migalhas, artigo "A sociedade de advogados" (2026): https://arq.migalhas.com.br/arquivos/2026/6/f7c7b4faef383f_asociedadedeadvogados(1).pdf
54. Effecti, comissão e contrato de consultoria em licitações: https://effecti.com.br/comissao-consultoria-licitacoes/ ; https://effecti.com.br/contrato-de-servico-consultoria-em-licitacoes/
55. SUPEL/RO, Instrução Normativa 05/2026 (Contrata+Brasil): https://rondonia.ro.gov.br/wp-content/uploads/2026/04/SEI_71497460_Instrucao_Normativa_5.pdf ; Instrução Normativa 06/2026: https://rondonia.ro.gov.br/wp-content/uploads/2026/05/SEI_71721778_Instrucao_Normativa_6.pdf
56. Prefeitura de Porto Velho (SML), edital do Pregão Eletrônico 90061/2025: https://anexos.portovelho.ro.gov.br/compras/7804/24680/5.-EDITAL---PE-90061.2025.ASSINADO.pdf
57. Minha Conexão, ranking de internet em RO: https://www.minhaconexao.com.br/ranking/ro/guajara-mirim ; MelhorPlano, prêmio 2026 em RO: https://melhorplano.net/melhor-internet-banda-larga/rondonia
58. Dossiês internos do estudo: `00_dados_ibge_bcb.md`, `05_servicos_tecnicos_prediais.md`, `09_parametros_custos_precos.md`.

## Lacunas

1. **Preços praticados em Porto Velho:** nenhum encontrado (BPO, CFO, agência de IA, consultoria de licitações, gestão de energia, sistema solar instalado, locação solar). Todas as contas usam referência nacional, de vendedor ou `[CM-NV]`. Ação: 10 a 15 cotações por candidato, começando pelo 4.
2. **Solar em Porto Velho:** potência e número de sistemas no município, número de integradores ativos, Fio B e tarifa homologada da Energisa RO por classe, negativas de conexão por inversão de fluxo. Ação: baixar os dados abertos de geração distribuída da ANEEL por município e a resolução tarifária mais recente (o reajuste anual da Energisa RO costuma sair em dezembro `[CM-NV]`).
3. **Grupo A em RO:** número de unidades, quantas já migraram e quem são as comercializadoras ativas no estado. Ação: painel da CCEE por estado e release trimestral da Energisa.
4. **Capital e garantias para comercializador varejista:** não verificado.
5. **Compras públicas:** valor anual licitado pelo estado e pela prefeitura e participação de fornecedores locais. Ação: PNCP e portais de transparência (a rede desta sessão bloqueia a consulta direta).
6. **Concorrentes locais sem nome:** agências de IA, consultorias de licitação, gestoras de energia, contabilidade rural e as 3 comercializadoras de energia registradas em Porto Velho.
7. **Reforma tributária:** obrigação de CNPJ para produtor pessoa física em 2027 (fontes divergem), regras do livro caixa digital do produtor rural e cronograma oficial; conferir na Lei Complementar 214/2025 e nas normas da Receita.
8. **Regras de armazenamento (baterias) para micro e minigeração e regra do Fio B a partir de 2029:** não encontradas.
9. **Conectividade rural:** cobertura, base de assinantes por satélite em RO e preços de integração.
10. **Datas de várias matérias do Canal Solar** (reajuste de 15,72%, 675 MW) não foram confirmadas; conferir na fonte original antes de usar na planilha.
