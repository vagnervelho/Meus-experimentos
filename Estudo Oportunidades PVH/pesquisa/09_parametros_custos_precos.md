# 09 — Parâmetros de custo e de preço para modelar negócios em Porto Velho (RO)

Data de fechamento: 07/12/2026. Este arquivo é uma tabela de referências, não um dossiê de candidatos.

## Como ler este arquivo

- **Buscas usadas: 24 de 24** (teto atingido). Não houve acesso às páginas: os valores "da web" vêm dos trechos devolvidos pela busca. Por isso, mesmo quando a fonte é oficial, a confiança máxima dada a um número de busca é "alta" só quando o trecho traz valor, praça e data explícitos.
- Quando o resumo da busca não indicou de qual resultado saiu o número, a tabela cita a URL mais provável entre os resultados; nesses casos a confiança não passa de "média" ou a linha diz "página exata não confirmada".
- **Dados locais do IBGE e do Banco Central**: parte do bloco F e do bloco G foi calculada diretamente dos arquivos já baixados em `pesquisa/dados/` (SIDRA/IBGE e SICOR/BCB). São médias anuais de 2025 (preço implícito = valor da produção / quantidade), não cotações do dia.
- **Marcações**:
  - `[conhecimento do modelo, não verificado]` = número de memória do modelo, sem fonte conferida nesta pesquisa. Usar só como ordem de grandeza e substituir por cotação.
  - `ESTIMATIVA` = conta própria, com a conta mostrada.
  - Confiança: alta / média / baixa.
- Preços de vendedores, anúncios e revendas são preços pedidos (otimistas para quem vende, pessimistas para quem compra). Estão sinalizados.

---

## Resumo: valores-base sugeridos para a planilha

| Parâmetro | Valor-base sugerido | Faixa para sensibilidade | Origem |
|---|---|---|---|
| Diesel S10 em Porto Velho | R$ 7,50/L | R$ 7,25 a 7,80 | ANP (nacional verificado; PVH com confiança baixa) |
| Gasolina comum em Porto Velho | R$ 7,40/L | R$ 6,99 a 7,50 | ANP via Brasil61 (fev/2026) e Síntese ANP 43/2026 |
| Motorista de caminhão (salário) | R$ 2.780/mês | R$ 2.686 a 3.397 | CAGED RO, mar/2026 |
| Eletricista de instalações | R$ 2.100/mês | R$ 1.637 a 2.964 | CAGED RO, jan/2026 |
| Servente / auxiliar de serviços gerais | R$ 1.741/mês | R$ 1.621 a 1.933 | CAGED RO, jan/2026 |
| Trabalhador rural | R$ 2.000/mês | R$ 1.621 a 2.300 | CAGED RO, set/2026 |
| Engenheiro (CLT, 6 h) | R$ 9.726/mês | R$ 6.000 a 13.778 | Lei 4.950-A (6 x R$ 1.621) e mediana CAGED Brasil |
| Encargos sobre salário, Simples (Anexos I, II, III, V) | 36% | 35% a 38% | ESTIMATIVA (conta no bloco A) |
| Encargos, Simples Anexo IV (obras, limpeza, vigilância) | 61% | 60% a 63% | ESTIMATIVA |
| Encargos, Lucro Presumido | 68% | 68% a 72% | ESTIMATIVA |
| Pró-labore por sócio em tempo integral | R$ 6.000/mês | R$ 4.000 a 10.000 | ESTIMATIVA (bloco B) |
| Boi gordo em Rondônia | R$ 376/@ | R$ 360 a 385 | Agrolink 01/12/2026; Safras 03/12/2026 |
| Vaca gorda | R$ 346,50/@ | R$ 336 a 350 | Agrolink 01/12/2026 |
| Bezerro Nelore 12 meses (240 kg) | R$ 3.436/cabeça | R$ 2.850 a 3.700 | Scot, 21/05/2026 |
| Tambaqui ao produtor (PVH) | R$ 12,20/kg | R$ 9,50 a 12,50 | IBGE PPM 2025 |
| Leite ao produtor (RO) | R$ 2,36/L | R$ 1,88 a 2,79 | IBGE Pesquisa Trimestral do Leite, 2º tri 2026 |
| Soja em Porto Velho | R$ 121/saca | R$ 113 a 125 | Agrolink 05/10/2026; IBGE 2025 |
| Milho em Porto Velho | R$ 54/saca | R$ 54 a 75 | Agrolink 05/10/2026; IBGE 2025 |
| Café robusta (Cacoal) | R$ 815/saca | R$ 815 a 1.318 | Agrolink 30/11/2026; IBGE 2025 |
| CUB-RO | R$ 2.367/m2 | corrigir por INCC até dez/2026 | MySide (mai/2026) |
| Galpão industrial pronto | R$ 1.500/m2 | R$ 1.040 a 1.800 | ESTIMATIVA (bloco E) |
| Custo de dívida, FNO não rural | 10% a.a. | 9,5% a 10,5% | estimativa do briefing, NÃO verificada |
| Custo de dívida, crédito rural (Pronamp) | 9% a.a. | 8% a 13% | Plano Safra 2026/2027 |
| Custo de dívida, mercado (Pronampe/Finame) | 18% a.a. | 16% a 20% | `[conhecimento do modelo, não verificado]` |

---

## A) Salários de mercado, encargos e benefícios

Salário mínimo de 2026: R$ 1.621 (dado do briefing). Fonte dominante: Novo CAGED (salário de admissão), lido por agregadores (numerando.com.br, salario.com.br). As páginas por cidade do salario.com.br são pagas; por isso quase tudo está no nível "Rondônia", não "Porto Velho".

### A.1 Salários verificados (CAGED)

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| Motorista de caminhão, Rondônia (mediana) | 2.780 | R$/mês | mar/2026 | https://numerando.com.br/salarios/motorista-de-caminhao/rondonia | alta |
| Motorista de caminhão, Rondônia (média; P90) | 2.686; 3.397 | R$/mês | mar/2026 | https://numerando.com.br/salarios/motorista-de-caminhao/rondonia | alta |
| Motorista de caminhão, Vilhena (média) | 2.851,71 | R$/mês | 2026 | https://www.salario.com.br/profissao/motorista-de-caminhao-cbo-782510/vilhena-ro/ | média |
| Eletricista de instalações, Rondônia (mediana; piso; teto) | 2.100; 1.637; 2.964 | R$/mês | jan/2026 | https://numerando.com.br/salarios/eletricista-de-instalacoes | alta |
| Eletricista de instalações, Brasil (mediana) | 2.212 | R$/mês | jan/2026 | https://numerando.com.br/salarios/eletricista-de-instalacoes | alta |
| Eletricista (ocupação geral), Brasil (mediana; faixa) | 2.582; 1.950 a 3.489 | R$/mês | 2026 | https://www.numerando.com.br/salarios/eletricista | média |
| Técnico eletricista, Brasil (mediana; faixa) | 2.979; 1.992 a 5.542 | R$/mês | 2026 | https://numerando.com.br/salarios/tecnico-eletricista | média |
| Servente de obras, Rondônia (mediana; piso; teto) | 1.741; 1.695; 1.933 | R$/mês | jan/2026 | https://numerando.com.br/salarios/servente-de-obras | alta |
| Servente de obras, Brasil (mediana) | 1.800 | R$/mês | jan/2026 | https://numerando.com.br/salarios/servente-de-obras | alta |
| Trabalhador agropecuário em geral, Rondônia (mediana) | 2.000 | R$/mês | set/2026 | https://numerando.com.br/salarios/trabalhador-agropecuario-em-geral | alta |
| Trabalhador agropecuário em geral, Brasil (mediana) | 1.874 | R$/mês | 2026 | https://numerando.com.br/salarios/trabalhador-agropecuario-em-geral | alta |
| Jardineiro, Rondônia (mediana) | 2.231 | R$/mês | jan/2026 | https://www.numerando.com.br/salarios/jardineiro | média |
| Técnico de edificações, Rondônia x Brasil | 2.528 x 3.710 (RO 31,9% abaixo) | R$/mês | 2026 | https://www.salario.com.br/profissao/tecnico-de-edificacoes-cbo-312105/ro/ | média |
| Engenheiro civil, Brasil (mediana; piso; teto; 2.358 admissões) | 9.726; 3.058; 15.000 | R$/mês | 2026 | https://www.numerando.com.br/salarios/engenheiro-civil | alta (nacional) |
| Engenheiro civil (rodovias), Brasil (faixa) | 5.107,77 a 17.175,08 | R$/mês | 2026 | https://www.salario.com.br/profissao/engenheiro-civil-rodovias-cbo-214255/ | média |
| Escritórios de engenharia em Porto Velho (CNAE 7112-0/00): aberturas x fechamentos em 12 meses | 77 x 24 (saldo +53) | empresas | até jul/2026 | https://www.salario.com.br/empresas/servicos-de-engenharia/porto-velho-ro-7112000/ | média |

Leitura: nas funções operacionais, Rondônia paga perto da mediana nacional (eletricista 95%, servente 97%, trabalhador rural 107%). Nas funções técnicas e de gestão, paga bem menos (técnico de edificações 68%, gerente administrativo 77% — ver bloco B).

### A.2 Piso profissional de engenheiros, agrônomos e veterinários (Lei 4.950-A/1966)

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| Piso para jornada de 6 h: 6 salários mínimos. ESTIMATIVA: 6 x R$ 1.621 | 9.726 | R$/mês | 2026 | conta própria; coincide com a mediana CAGED Brasil de engenheiro civil: https://www.numerando.com.br/salarios/engenheiro-civil | média |
| Piso para jornada de 8 h: 8,5 salários mínimos. ESTIMATIVA: (6 + 2 x 1,25) x R$ 1.621 | 13.778,50 | R$/mês | 2026 | conta própria `[regra de 8,5 SM: conhecimento do modelo, não verificado]` | média |
| Ressalva jurídica: o STF (ADPFs 53, 149 e 171, 2022) teria congelado a base do piso no salário mínimo de 2022 (R$ 1.212), o que daria R$ 7.272 (6 h) e R$ 10.302 (8 h), sem reajuste automático | 7.272; 10.302 | R$/mês | 2022 | `[conhecimento do modelo, não verificado]` — confirmar com o CREA-RO e com o advogado do grupo | baixa |

Não foi encontrada tabela própria do CREA-RO. O dado de mercado (mediana nacional de admissão = exatamente 6 x SM de 2026) indica que as empresas seguem contratando a 6 salários mínimos correntes.

### A.3 Funções sem dado local encontrado

Nenhuma evidência local encontrada para as funções abaixo. As faixas são `[conhecimento do modelo, não verificado]`, ancoradas no salário mínimo de R$ 1.621 e nas razões RO/Brasil da tabela A.1. Substituir por CAGED (CBO + município) antes da reunião.

| Item | Valor | Unidade | Data | Fonte | Confiança |
|---|---|---|---|---|---|
| Engenheiro eletricista (CLT) | 8.000 a 12.000 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]`; piso legal igual ao A.2 | baixa |
| Engenheiro agrônomo (CLT) | 6.000 a 9.726 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]`; piso legal igual ao A.2 | baixa |
| Médico veterinário (CLT) | 4.500 a 9.726 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]`; piso legal igual ao A.2 | baixa |
| Técnico agrícola | 2.500 a 3.500 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Técnico (mecânico) em refrigeração | 2.300 a 3.200 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Soldador / serralheiro | 2.300 a 3.200 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Operador de máquinas pesadas (retro, escavadeira) | 2.800 a 4.000 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]`; página local existe, mas é paga: https://www.salario.com.br/profissao/operador-de-maquinas-de-construcao-civil-e-mineracao-cbo-715125/porto-velho-ro/ | baixa |
| Piloto de drone agrícola | 3.000 a 5.000 fixo + R$ 2 a 5 por hectare | R$/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Técnico de segurança do trabalho | 3.000 a 4.200 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Auxiliar administrativo | 1.700 a 2.100 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Vendedor externo | 1.800 a 2.500 fixo + comissão de 1% a 3% | R$/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Auxiliar de serviços gerais | 1.621 a 1.750 | R$/mês | 2026 | salário mínimo + proxy do servente (A.1) | média |
| Pedreiro | 2.300 a 3.000 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]`; piso da convenção não obtido | baixa |
| Gerente operacional | 4.000 a 7.000 | R$/mês | 2026 | ESTIMATIVA (ver bloco B) | baixa |

### A.4 Convenções coletivas da construção em Rondônia

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| CCT construção pesada, STICCERO x SINICON, registro RO000133/2026 | vigência 01/05/2026 a 30/04/2027 | — | 2026 | https://www.pontotel.com.br/lp/analise-cct/convencao/RO000133-2026/ | alta |
| CCT construção leve, STICCERO, registro RO000134/2026 | vigência 01/05/2026 a 30/04/2027 | — | 2026 | https://www.pontotel.com.br/lp/analise-cct/convencoes/ro/ | alta |
| CCT anterior, SINDUSCON x STICCERO, registro RO000082/2025 | vigência 01/05/2025 a 30/04/2026 (encerrada) | — | 2025 | https://www.pontotel.com.br/lp/analise-cct/convencao/RO000082-2025/ | alta |
| Pisos (servente, meio oficial, oficial, operador) dessas convenções | nenhuma evidência encontrada | R$/mês | — | consultar o Sistema Mediador (MTE) pelos registros acima | — |

### A.5 Encargos sobre a folha (ESTIMATIVA; alíquotas `[conhecimento do modelo, não verificado]`)

| Componente | Simples (Anexos I, II, III, V) | Simples Anexo IV | Lucro Presumido / Real |
|---|---|---|---|
| INSS patronal | 0% (está no DAS) | 20,0% | 20,0% |
| RAT (1% a 3%; usado 2%) | 0% | 2,0% | 2,0% |
| Terceiros (Sistema S, salário-educação, Incra) | 0% | 0% | 5,8% |
| FGTS | 8,0% | 8,0% | 8,0% |
| Subtotal sobre o salário | 8,0% | 30,0% | 35,8% |
| 13º (8,33%) + férias com 1/3 (11,11%) | 19,44% | 19,44% | 19,44% |
| Incidência do subtotal sobre 13º e férias | 1,56% | 5,83% | 6,96% |
| Provisão da multa de 40% do FGTS | 3,8% | 3,8% | 3,8% |
| Aviso prévio e ausências | 2,0% | 2,0% | 2,0% |
| **Total sobre o salário** | **34,8% (usar 35% a 38%)** | **61,1% (usar 60% a 63%)** | **68,0% (usar 68% a 72%)** |

Notas:
- Anexo IV do Simples cobre construção de imóveis e obras de engenharia, limpeza e conservação, vigilância e serviços advocatícios: a contribuição patronal é paga por fora do DAS. Isso muda o custo de mão de obra de vários serviços técnicos da lista.
- Serviços do Anexo V migram para o Anexo III (alíquota menor) quando a folha, incluído o pró-labore, é igual ou superior a 28% da receita ("fator R").
- Exemplo (motorista a R$ 2.780): Simples = 2.780 x 1,36 = R$ 3.781; Lucro Presumido = 2.780 x 1,68 = R$ 4.670. Somar benefícios.

### A.6 Benefícios usuais

| Item | Valor | Unidade | Data | Fonte | Confiança |
|---|---|---|---|---|---|
| Vale-transporte: a empresa paga o que exceder 6% do salário-base. Custo = (44 viagens x tarifa) − 6% x salário | tarifa de ônibus de Porto Velho não verificada (R$ 3,00 a R$ 6,00) | R$/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Vale-alimentação ou refeição | 400 a 700 | R$/mês por empregado | 2026 | `[conhecimento do modelo, não verificado]`; conferir cláusula da convenção de cada categoria | baixa |

---

## B) Remuneração de gestores e pró-labore dos sócios

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| Gerente administrativo, Rondônia (mediana; média) | 2.500; 3.001 | R$/mês | jan/2026 | https://numerando.com.br/salarios/gerente-administrativo/rondonia | alta |
| Gerente administrativo, Brasil (mediana) | 3.242 | R$/mês | jan/2026 | https://numerando.com.br/salarios/gerente-administrativo/rondonia | alta |
| Gerente de vendas, Rondônia (mediana; média) | 2.903; 3.233 | R$/mês | 2026 | https://numerando.com.br/salarios/gerente-de-vendas/rondonia | alta |
| Gerente de loja e supermercado, Porto Velho (média, 44 h) | 2.655 (Brasil: 3.109; PVH 14,6% abaixo) | R$/mês | 12 meses até 2026 | https://www.salario.com.br/profissao/gerente-de-loja-e-supermercado-cbo-141415/porto-velho-ro/ | média |
| Gerente geral, comercial, financeiro e operacional em Porto Velho | nenhuma evidência encontrada (páginas pagas) | R$/mês | — | https://www.salario.com.br/profissao/gerente-comercial-cbo-142305/porto-velho-ro/ | — |
| ESTIMATIVA: gerente geral de pequena empresa (faturamento de R$ 2 a 10 milhões/ano) | 6.000 a 10.000 | R$/mês | 2026 | conta: 2 a 3 vezes a média CAGED de gerente administrativo em RO (R$ 3.001), com teto no piso de engenheiro (R$ 9.726) | baixa |
| ESTIMATIVA: gerente comercial | 4.500 a 7.500 + variável | R$/mês | 2026 | mesma lógica, sobre a média de gerente de vendas (R$ 3.233) | baixa |
| ESTIMATIVA: gerente financeiro-administrativo | 4.500 a 7.000 | R$/mês | 2026 | mesma lógica | baixa |
| **Pró-labore sugerido por sócio em tempo integral (cenário-base)** | **6.000** (sensibilidade 4.000 a 10.000) | R$/mês | 2026 | ESTIMATIVA a partir das linhas acima | baixa |
| Pró-labore mínimo legal | 1.621 | R$/mês | 2026 | salário mínimo | alta |

Por que o CAGED parece baixo: as medianas de "gerente" em Rondônia (R$ 2.500 a 2.900) são puxadas por gerentes de loja de pequeno varejo. Para substituir um sócio que de fato toca a operação, o custo de mercado é maior; por isso a estimativa usa 2 a 3 vezes a média. É o ponto mais frágil deste bloco.

Tributação do pró-labore `[conhecimento do modelo, não verificado]`: INSS de 11% retido do sócio (até o teto do INSS, valor de 2026 não verificado); no Lucro Presumido e no Anexo IV há mais 20% de contribuição patronal; nos Anexos I, II, III e V do Simples não há patronal por fora.

---

## C) Veículos e máquinas (2026)

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| Fiat Strada (linha 2026), faixa de preço sugerido | 114.990 a 151.990 | R$ | 2026 | https://www.webmotors.com.br/fiat/strada/2026 | alta |
| Fiat Strada Freedom cabine dupla 1.3 manual | 126.990 a 129.990 | R$ | 2026 | https://garagem360.com.br/?p=314063 ; https://www.autoo.com.br/fiat-lanca-linha-2026-da-strada-sem-mudancas-e-mais-cara-veja-precos/ (página exata não confirmada) | média |
| Chevrolet S10 WT cabine dupla automática 4x4, preço de tabela | 304.590 | R$ | 2026 (sem data exata) | https://garagem360.com.br/?p=314063 | média |
| Chevrolet S10 WT cabine dupla automática, oferta de concessionária (Rio Verde, GO) | 275.900 | R$ | 2026 (sem data exata) | https://garagem360.com.br/?p=314063 | média |
| Toyota Hilux cabine dupla 4x4 (SR/SRV) | nenhuma evidência de tabela encontrada; ordem de grandeza 290.000 a 340.000 | R$ | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| VW Delivery 11.180 4x2 (3/4), FIPE, modelo 2026 | 357.874 | R$ | nov/2026 | https://carzin.com.br/tabela-fipe/caminhoes/volkswagen/11/2026/180-delivery-4x2-2p-diesele6.html | alta |
| VW Delivery 11.180 4x2, FIPE, modelo 2025 | 343.392 | R$ | jul/2026 | https://www.tabelafipebrasil.com/caminhoes/VOLKSWAGEN/11-180-DELIVERY-4X2-2P-DIESEL-E6/2025 | alta |
| VW Delivery 11.180 4x4, FIPE (fontes divergem) | 486.968 (modelo 2027, nov/2026) ou 615.702 (zero km, jul/2026) | R$ | 2026 | https://carzin.com.br/tabela-fipe/caminhoes/volkswagen/11/2027/180-delivery-4x4-2p-diesele6.html ; https://www.tabelafipebrasil.com/caminhoes/VOLKSWAGEN/11-180-DELIVERY-4X4-2P-DIESEL-E6/Zero-Km-a-diesel | baixa |
| Mercedes-Benz Accelo 1017 (3/4) | nenhuma evidência encontrada; ordem de grandeza 360.000 a 400.000 | R$ | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Caminhão toco: VW Constellation 17.190 zero km (chassi) | cerca de 396.000 | R$ | início de 2026 | https://www.motoragora.com.br/?p=200823 | média |
| Caminhão truck: VW Constellation 26.260 (chassi). Parece alto; tratar como teto | cerca de 865.000 | R$ | início de 2026 | https://www.motoragora.com.br/?p=200823 | baixa |
| Caminhão a vácuo (limpa-fossa): tanque de 8 a 10 m3 com bomba, sem o chassi | 100.000 a 180.000 | R$ | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Caminhão a vácuo novo completo. ESTIMATIVA: toco 396.000 + tanque 100.000 a 180.000 | 500.000 a 580.000 | R$ | 2026 | conta própria sobre as duas linhas acima | baixa |
| Guindaste munck de 12 a 16 t.m instalado, com carroceria, sem o chassi | 150.000 a 280.000 | R$ | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Trator 75 cv 4x4 | 220.000 a 300.000 | R$ | 2026 | `[conhecimento do modelo, não verificado]` (sem busca disponível) | baixa |
| Trator 110 cv 4x4 | 380.000 a 480.000 | R$ | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Retroescavadeira Case 580N 4x4 usada, ano 2023 (preço pedido) | 250.000 a 275.000 | R$ | 2026 | https://www.mfrural.com.br/busca/retroescavadeira-retroescavadeira | média |
| Retroescavadeira Case 580N usada, ano 2025, 1.700 h (preço pedido) | 340.000 | R$ | 2026 | https://www.mfrural.com.br/detalhe/606194/retroescavadeira-case-580n | média |
| Retroescavadeira JCB 3CX usada (2013 a 2025 com 700 h) (preço pedido) | 150.000 a 351.000 | R$ | 2026 | https://lista.mercadolivre.com.br/veiculos/veiculos-pesados/_BRAND_40023 | média |
| Retroescavadeira nova de marca chinesa (TLM TL388 L 2026) (preço pedido) | 325.000 | R$ | 2026 | https://www.mfrural.com.br/busca/retroescavadeira-retroescavadeira | média |
| Retroescavadeira Case 580N ou JCB 3CX nova. ESTIMATIVA: usada 2025 (340.000) + 25% a 45% | 420.000 a 500.000 | R$ | 2026 | conta própria; nenhum preço de tabela encontrado | baixa |
| Escavadeira hidráulica de 20 t nova | nenhuma evidência encontrada; ordem de grandeza 650.000 a 1.000.000 | R$ | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Drone DJI Agras T50, só o drone | cerca de 135.000 | R$ | mar/2026 | https://pickdrones.com/pt/drone-agricola-brasil-guia/ | média |
| Drone DJI Agras T100, só o drone (fontes divergem muito) | 130.000 (preço sugerido da distribuidora geoAG, configuração base) a 265.000-300.000 | R$ | 2026 | https://pickdrones.com/pt/dji-agras-t55-t100-preco-brasil/ ; https://canaltech.com.br/drones/drone-da-dji-que-levanta-150-kg-e-liberado-para-venda-no-brasil-veja-precos/ ; https://pickdrones.com/pt/drone-agricola-brasil-guia/ | baixa |
| Kit completo (baterias extras, carregador, acessórios): acréscimo sobre o drone | +20% a +30% | % | mar/2026 | https://pickdrones.com/pt/drone-agricola-brasil-guia/ | média |
| ESTIMATIVA: kit completo do T50 = 135.000 x 1,20 a 1,30 (sem gerador nem veículo) | 162.000 a 176.000 | R$ | 2026 | conta própria | baixa |
| Perfuratriz de poços: rotopneumática sobre caminhão com compressor | nova 1,5 a 3,5 milhões; usada 0,5 a 1,5 milhão | R$ | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Perfuratriz hidráulica pequena (poços rasos) | 150.000 a 500.000 | R$ | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Vibroprensa de blocos: semiautomática hidráulica | 150.000 a 400.000 | R$ | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Vibroprensa de blocos: manual ou pneumática pequena | 30.000 a 90.000 | R$ | 2026 | `[conhecimento do modelo, não verificado]` | baixa |

Atenção: preços de revenda e de anúncios são preços pedidos. Para Porto Velho, somar frete de entrega (máquinas e caminhões vêm do Centro-Sul); nenhum valor de frete foi levantado.

---

## D) Combustíveis

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| Diesel S10, média Brasil (ANP) | 7,25 | R$/L | nov/2026 | https://timesbrasil.com.br/brasil/diesel-s-10-cai-08-em-novembro-registrando-maior-queda-de-preco-aponta-anp/ | alta |
| Diesel S10, média Brasil (Veloe/Fipe, outra metodologia) | 7,294 | R$/L | nov/2026 | https://cnnbrasil.com.br/infra/diesel-s-10-registra-alta-acumulada-de-18-em-2026-aponta-pesquisa | alta |
| Diesel S10, variação acumulada em 2026 | +18 | % | até nov/2026 | https://cnnbrasil.com.br/infra/diesel-s-10-registra-alta-acumulada-de-18-em-2026-aponta-pesquisa | alta |
| Gasolina comum, média Brasil (ANP) | 6,47 | R$/L | nov/2026 | https://timesbrasil.com.br/brasil/diesel-s-10-cai-08-em-novembro-registrando-maior-queda-de-preco-aponta-anp/ | alta |
| Gasolina comum em Porto Velho (ANP) | 6,99 | R$/L | semana de 01 a 07/02/2026 | https://brasil61.com/n/preco-da-gasolina-e-diesel-em-porto-velho-ro-veja-os-valores-medios-bras2615833 | alta |
| Gasolina C em Porto Velho (Síntese ANP 43/2026); média Brasil na mesma síntese: 6,49 | 7,49 | R$/L | out/2026 | https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-43.pdf | baixa (tabela do PDF lida por trecho; rótulo não confirmado) |
| Diesel S10 em Porto Velho (Síntese ANP 22/2026) | cerca de 7,49 | R$/L | 24 a 30/05/2026 | https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-22.pdf | baixa (idem) |
| Diesel S10 em Porto Velho (Síntese ANP 45/2026) | cerca de 7,51 | R$/L | nov/2026 | https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-45.pdf | baixa (idem) |
| Etanol em Porto Velho (Síntese ANP 43/2026) | cerca de 5,05 | R$/L | out/2026 | https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-43.pdf | baixa (idem) |

Leitura: Porto Velho paga cerca de R$ 1,00/L a mais que a média nacional na gasolina e R$ 0,25/L a mais no diesel (confiança baixa nos valores locais). A síntese mais recente listada é a 47/2026 (https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-47.pdf), que não pôde ser aberta.

---

## E) Custos gerais

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| CUB-RO (série do Sinduscon-RO reproduzida por agregador; padrão do projeto não informado no trecho) | 2.367,35 | R$/m2 | mai/2026 | https://myside.com.br/guia-imoveis/cub-ro | média |
| CUB-RO de novembro/2026 | nenhuma evidência encontrada | R$/m2 | — | consultar Sinduscon-RO ou CBIC | — |
| Referência: CUB R8-N, Paraná | 2.745,40 | R$/m2 | out/2026 | https://sindusconpr.com.br/wp-content/uploads/2026/11/2026-10-Relatorio-5-composicao-cub-m2-valores-em-reais.pdf | alta |
| Referência: CUB galpão industrial (GI), Paraná (materiais 601,46; mão de obra 875,97) | 1.479,85 | R$/m2 | out/2026 | https://sindusconpr.com.br/wp-content/uploads/2026/11/2026-10-Relatorio-5-composicao-cub-m2-valores-em-reais.pdf | alta |
| Referência: CUB Goiás (residencial) e galpão industrial | 2.857,85 e 1.259,50 | R$/m2 | ago/2026 | https://www.jornalopcao.com.br/ultimas-noticias/custo-da-construcao-em-goias-sobe-0529-em-agosto-e-chega-a-r-28-mil-por-m²-864408/ | média |
| ESTIMATIVA: CUB de galpão industrial em Rondônia = CUB-RO x razão GI/residencial de outros estados. Conta: 2.367,35 x (1.259,50 / 2.857,85 = 0,44) = 1.043; 2.367,35 x (1.479,85 / 2.745,40 = 0,54) = 1.276 | 1.040 a 1.280 | R$/m2 | mai/2026 | conta própria; supõe que o CUB-RO publicado é o residencial padrão | baixa |
| ESTIMATIVA: galpão industrial pronto (CUB GI + 20% a 40% de fundações, projetos, instalações especiais e BDI, que o CUB não inclui) | 1.300 a 1.800 | R$/m2 | 2026 | conta própria sobre a linha anterior | baixa |
| Galpão metálico: só estrutura, cobertura e fechamento, sem piso nem fundação | 450 a 800 | R$/m2 | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Honorário contábil: Simples sem empregados | 400 a 900 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Honorário contábil: Simples com 5 a 20 empregados | 900 a 1.800 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Honorário contábil: Lucro Presumido, pequeno porte | 1.500 a 3.500 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Seguro de frota: veículos leves e picapes | 3% a 6% do valor do veículo | % ao ano | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Seguro de frota: caminhões e máquinas | 2,5% a 5% do valor do bem | % ao ano | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Software de gestão (ERP em nuvem para pequena empresa) | 150 a 600 | R$/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Software de ordens de serviço e equipes de campo | 50 a 150 por usuário | R$/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |

Já conhecidos (briefing, não repetidos): energia de cerca de R$ 1,00/kWh; água de cerca de R$ 10/m3; aluguéis (loja R$ 25/m2, sala R$ 28/m2, galpão R$ 12/m2, terreno R$ 2,5/m2 por mês); ISS de 5%.

---

## F) Preços do agro em Rondônia

### F.1 Pecuária de corte

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| Boi gordo, Vilhena, a prazo (Safras & Mercado); semana anterior: 380,00 | 385,00 | R$/@ | 03/12/2026 | https://safras.com.br/?p=90984 ; https://www.canalrural.com.br/pecuaria/boi-gordo-escalas-confortaveis-limitam-altas-da-arroba-no-centro-sul/ (página exata não confirmada) | alta |
| Boi gordo, Ariquemes (Agrolink) | 376,00 | R$/@ | 01/12/2026 | https://www.agrolink.com.br/cotacoes/ro/ariquemes | alta |
| Boi gordo, Vilhena (Agrolink) | 373,00 | R$/@ | 30/11/2026 | https://www.agrolink.com.br/cotacoes/ro | alta |
| Boi gordo, Ariquemes | 363,00 | R$/@ | 13/11/2026 | https://www.agrolink.com.br/cotacoes/ro | média |
| Boi gordo, faixa estadual, com escalas de abate de cerca de 7 dias | 360 a 375 | R$/@ | sem data no trecho (2026) | https://www.canalrural.com.br/pecuaria/boi-gordo-escalas-confortaveis-limitam-altas-da-arroba-no-centro-sul/ | média |
| Vaca gorda, Ariquemes (Agrolink) | 346,50 | R$/@ | 01/12/2026 | https://www.agrolink.com.br/cotacoes/ro/ariquemes | alta |
| Vaca gorda, média de Rondônia (Agrolink) | 336,50 | R$/@ | sem data no trecho | https://www.agrolink.com.br/cotacoes/ro | média |
| Boi gordo, contrato futuro B3 de dezembro (não é preço físico de RO) | cerca de 410 | R$/@ | dez/2026 | https://comprerural.com/boi-gordo-ganha-forca-em-algumas-pracas-mas-frigorificos-seguram-altas-em-outras/ | média |
| Bezerro Nelore de 12 meses (240 kg, 8@), Rondônia (Scot Consultoria). ESTIMATIVA derivada: 3.436,13 / 240 = R$ 14,32/kg | 3.436,13 | R$/cabeça | 21/05/2026 | levantamento Scot citado por Compre Rural / Canal Rural; página exata não identificada entre: https://www.comprerural.com/bezerro-bate-r2-75559-cab-veja-onde-esta-mais-barato/ e https://www.canalrural.com.br/pecuaria/bezerro-mais-caro-exige-ate-20-mais-arrobas-no-pais-aponta-levantamento/ | média |
| Reposição em Rondônia por categoria: boi magro 3.850 (R$ 10,27/kg); garrote 3.200 (R$ 10,67/kg); bezerro 2.850 (R$ 11,88/kg); bezerro de desmama 2.600 (R$ 13,33/kg) | ver item | R$/cabeça | sem data (provavelmente anterior a 2026) | https://www.comprerural.com/vitoria-governo-reduz-icms-para-a-pecuaria-confira/ | baixa |
| Bezerro em Rondônia, preço por quilo vivo | 14,85 | R$/kg | julho, ano incerto | resultado de busca (Agrobrazil), sem URL confirmada | baixa |
| Bezerro de desmama (6 a 7@), referência nacional (Cepea) | cerca de 15,30 | R$/kg | 2026 | https://www.canalrural.com.br/pecuaria/preco-do-bezerro-sobe-mais-que-o-do-boi-gordo-em-2026-aponta-cepea/ | média |
| ESTIMATIVA: relação de troca. Boi de 18@ x R$ 376 = R$ 6.768; dividido por R$ 3.436 (datas diferentes) | 1,97 | bezerros por boi gordo | 2026 | conta própria | baixa |

### F.2 Grãos e café

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| Soja em grão, Porto Velho (Agrolink) | 121,09 | R$/saca de 60 kg | 05/10/2026 | https://www.agrolink.com.br/cotacoes/ro/porto-velho | alta (defasada 2 meses) |
| Soja, preço médio implícito de 2025, Porto Velho (R$ 1.933,80/t x 0,06) | 116,03 | R$/saca | 2025 | IBGE PAM, tabela 5457: https://sidra.ibge.gov.br/tabela/5457 (arquivo `dados/pam_5457_pvh_todos_produtos_2025.json`) | alta |
| Soja, preço médio implícito de 2025, Rondônia (R$ 1.888,86/t x 0,06) | 113,33 | R$/saca | 2025 | IBGE PAM 5457 (arquivo `dados/pam_5457_ro_todos_produtos_2025.json`) | alta |
| Soja, produtividade em Rondônia e em Porto Velho (2.592.885 t em 690.666 ha; PVH: 207.519 t em 55.368 ha) | 3,75 t/ha = 62,6 | sacas/ha | 2025 | IBGE PAM 5457 | alta |
| Milho seco, Porto Velho (Agrolink) | 54,10 | R$/saca de 60 kg | 05/10/2026 | https://www.agrolink.com.br/cotacoes/ro/porto-velho | alta (defasada 2 meses) |
| Milho, preço médio implícito de 2025: Porto Velho (R$ 1.253,84/t) e Rondônia (R$ 1.107,60/t) | 75,23 e 66,46 | R$/saca | 2025 | IBGE PAM 5457 | alta |
| Milho, produtividade em Rondônia (2.401.298 t em 490.315 ha) | 4,90 t/ha = 81,6 | sacas/ha | 2025 | IBGE PAM 5457 | alta |
| Café robusta tipo 6, Cacoal (Agrolink) | 815,00 | R$/saca de 60 kg | 30/11/2026 | https://www.agrolink.com.br/cotacoes/ro | alta |
| Café robusta tipo 6, média de Rondônia (Agrolink) | 910,00 | R$/saca | sem data no trecho | https://www.agrolink.com.br/cotacoes/ro | média |
| Café canéfora, preço médio implícito de 2025, Rondônia (R$ 21.970/t x 0,06); Porto Velho: 1.477,80 | 1.318,22 | R$/saca | 2025 | IBGE PAM 5457 | alta |
| Café canéfora, produtividade em Rondônia (145.746 t em 43.454 ha) | 3,35 t/ha = 55,9 | sacas/ha | 2025 | IBGE PAM 5457 | alta |
| Arroz em casca, preço médio implícito de 2025, Rondônia | 1,38 | R$/kg | 2025 | IBGE PAM 5457 | alta |

Atenção: o café caiu cerca de 30% a 40% entre a média de 2025 (R$ 1.318/saca) e novembro de 2026 (R$ 815 a 910/saca); o milho também recuou. Não modelar 2027 com as médias de 2025.

### F.3 Piscicultura, leite, ovos e mel

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| Tambaqui ao produtor, Porto Velho (1.615.280 kg; R$ 19,7 milhões) | 12,20 | R$/kg | 2025 | IBGE PPM, tabela 3940: https://sidra.ibge.gov.br/tabela/3940 (arquivo `dados/ppm_3940_aquicultura_regiao_2016_2025.json`) | alta |
| Tambaqui ao produtor, Porto Velho, anos anteriores | 12,50 (2024); 9,50 (2023) | R$/kg | 2024; 2023 | IBGE PPM 3940 | alta |
| Tambaqui ao produtor, Rondônia (57.378 t) | 11,89 | R$/kg | 2025 | IBGE PPM 3940 | alta |
| Tambaqui ao produtor, Ariquemes (13.828 t) | 11,45 | R$/kg | 2025 | IBGE PPM 3940 | alta |
| Tambaqui ao produtor, Candeias do Jamari e Itapuã do Oeste | 12,30 | R$/kg | 2025 | IBGE PPM 3940 | alta |
| Pirarucu e pintado/surubim ao produtor, Rondônia | 16,03 e 16,06 | R$/kg | 2025 | IBGE PPM 3940 | alta |
| Alevinos, Porto Velho; Rondônia: 336,96 | 553,28 | R$/milheiro | 2025 | IBGE PPM 3940 | alta |
| Tambaqui vivo, anúncio em Porto Velho; anúncio em Mirante da Serra: 18,00 (preço pedido, venda direta) | 12,00 | R$/kg | 2026 | https://www.mfrural.com.br/busca/peixe-tambaqui-vivo/estado/rondonia ; https://www.mfrural.com.br/busca/tambaqui-peixes/estado/rondonia | média |
| Tambaqui, cotação de frigorífico em 2026 | nenhuma evidência encontrada | R$/kg | — | — | — |
| Processamento: só 5% da produção é processada no estado; 3 frigoríficos com SIF/Sisbi (apresentação da Acripar, sem data) | 5%; 3 | —; unidades | sem data | resultado de busca (apresentação Acripar) | baixa |
| Leite cru pago pelos laticínios, Rondônia (IBGE, Pesquisa Trimestral do Leite) | 2,36 | R$/L | 2º tri 2026 | IBGE, tabela 1086: https://sidra.ibge.gov.br/tabela/1086 (arquivo `dados/trimestral_1086_leite_ro_ultimos8.json`) | alta |
| Leite cru, Rondônia, trimestres anteriores | 1,88 (1º tri 2026); 1,91 (4º tri 2025); 2,14 (3º tri 2025); 2,27 (2º tri 2025); 2,35 (1º tri 2025); 2,78 (4º tri 2024) | R$/L | 2024 a 2026 | IBGE, tabela 1086 | alta |
| Leite, preço médio implícito de 2025: Porto Velho; Rondônia: 2,14 | 2,35 | R$/L | 2025 | IBGE PPM, tabela 74: https://sidra.ibge.gov.br/tabela/74 (arquivo `dados/ppm_74_origem_animal_regiao_2016_2025.json`) | alta |
| Leite captado pelos laticínios em Rondônia | 123.194 | mil litros no trimestre | 2º tri 2026 | IBGE, tabela 1086 | alta |
| Ovos de galinha, Porto Velho (4.260 mil dúzias; R$ 33,1 milhões). ESTIMATIVA: 7,761 x 30 = R$ 232,83 por caixa de 30 dúzias | 7,76 | R$/dúzia | 2025 | IBGE PPM 74 | alta |
| Ovos de galinha, Rondônia. ESTIMATIVA: 7,634 x 30 = R$ 229,03 por caixa | 7,63 | R$/dúzia | 2025 | IBGE PPM 74 | alta |
| Referência: ovos brancos extra, Araçatuba (SP), caixa de 30 dúzias | 130,00 | R$/caixa | sem data no trecho (2026) | https://www.agrolink.com.br/cotacoes/diversos/ovos | média |
| Mel de abelha, Porto Velho (45.000 kg); Rondônia: 38,70 | 38,51 | R$/kg | 2025 | IBGE PPM 74 | alta |

Leitura: o ovo em Porto Velho vale cerca de 80% a mais que no atacado paulista (R$ 233 x R$ 130 a caixa; datas e conceitos diferentes, comparação grosseira). O leite em Rondônia oscilou de R$ 1,88 a R$ 2,79/L em dois anos: usar faixa, não ponto.

### F.4 Cacau, açaí e outros

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| Cacau em amêndoa, preço médio implícito de 2025: Rondônia (7.813 t); Porto Velho: 50,99 | 48,60 | R$/kg | 2025 | IBGE PAM 5457 | alta |
| Valor bruto da produção de cacau em Rondônia: 2025 x 2026 | 324,2 x 170,9 | R$ milhões | 2026 | https://www.agrolink.com.br/noticias/valor-bruto-da-producao-agropecuaria-de-rondonia-deve-chegar-a-30-bi-em-2026_512819.html | média |
| ESTIMATIVA: cacau em 2026 = 48,60 x (170,9 / 324,2), supondo volume estável | 25,60 | R$/kg | 2026 | conta própria | baixa |
| Cacau extrativo: preço mínimo de 2026 (vale para AC, AM, AP e PA; Rondônia não está na lista) | 11,56 | R$/kg | 2026 | https://www.gov.br/conab/pt-br/atuacao/sociobiodiversidade/boletins/boletins-2o-trimestre/boletim_cacau_2_trimestre_2026.pdf | média |
| Cacau em amêndoa, cotação de 2026 em Rondônia | nenhuma evidência encontrada | R$/kg | — | consultar Ceplac-RO | — |
| Açaí (fruto), Rondônia (Conab) | 5,24 (jan/2026); 4,20 (mar/2026) | R$/kg | 1º tri 2026 | https://www.gov.br/conab/pt-br/atuacao/sociobiodiversidade/boletins/boletins-1o-trimestre/boletim_acai.pdf | alta |
| Açaí cultivado, preço médio implícito de 2025: Porto Velho (1.080 t em 135 ha); Rondônia: 4,92 | 5,20 | R$/kg | 2025 | IBGE PAM 5457 | alta |
| Açaí extrativo, Porto Velho; Rondônia: 4,91 | 4,50 | R$/kg | 2025 | IBGE PEVS, tabela 289: https://sidra.ibge.gov.br/tabela/289 (arquivo `dados/pevs_289_extrativismo_regiao_2016_2025.json`) | alta |
| Açaí (fruto), preço mínimo federal (2025: 1,98) | 2,28 | R$/kg | 2026 | https://www.canalrural.com.br/agricultura/precos-minimos-para-produtos-extrativos-da-safra-2026-sao-publicados/ | alta |
| Castanha-do-pará, Porto Velho (416 t) | 10,50 | R$/kg | 2025 | IBGE PEVS 289 | alta |
| Madeira em tora (extrativa), Porto Velho (176.307 m3) | 160,00 | R$/m3 | 2025 | IBGE PEVS 289 | alta |
| Mandioca, Porto Velho (135.420 t em 7.130 ha) | 1,89 | R$/kg | 2025 | IBGE PAM 5457 | alta |
| Banana, Porto Velho (48.620 t em 2.670 ha) | 3,38 | R$/kg | 2025 | IBGE PAM 5457 | alta |
| Cupuaçu, Porto Velho | 6,00 | R$/kg | 2025 | IBGE PAM 5457 | alta |

### F.5 Terra e arrendamento

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| Arrendamento de pasto no norte de Rondônia | nenhuma evidência encontrada; ordem de grandeza 30 a 45 | R$/cabeça/mês | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Arrendamento para lavoura no norte de Rondônia | nenhuma evidência encontrada; ordem de grandeza 5 a 10 | sacas de soja/ha/ano | 2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Preço de terra em Porto Velho (tabela oficial) | nenhuma evidência obtida; o relatório do Incra tem a tabela por mercado regional, mas o trecho só trouxe o sumário | R$/ha | 2024/2025 | https://www.gov.br/incra/pt-br/assuntos/governanca-fundiaria/relatorio-de-analise-de-mercados-de-terras/RO_RAMT_2024_2025.pdf | — |
| Anúncio: fazenda de 342,72 ha perto de Alto Paraíso, com 272 ha de pasto formado, por R$ 11 milhões. ESTIMATIVA: 11.000.000 / 342,72 (preço pedido) | 32.096 | R$/ha | 2026 | https://www.mfrural.com.br/busca/pasto-rural/estado/rondonia | baixa (um único anúncio) |
| Referência de receita: valor bruto por hectare de soja em Porto Velho | 7.248 | R$/ha/ano | 2025 | IBGE PAM 5457 | alta |

---

## G) Crédito

### G.1 FNO (Banco da Amazônia)

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| FNO rural 2026/2027: taxa prefixada de referência usada no cálculo dos encargos | 7,73 | % a.a. | safra 2026/2027 | https://normativos.bcb.gov.br/Votos/CMN/202657/Voto_do_CMN_57_2026.pdf | média |
| FNO rural: projetos rurais sustentáveis, taxa a partir de | 7,52 | % a.a. | 15/07/2026 a 30/06/2027 | https://www.correiodamanha.com.br/economia/2026/07/amp/302403-projetos-rurais-sustentaveis-terao-juros-mais-baixos.html | média |
| Banco da Amazônia: crédito rural projetado para 2026/2027 (conteúdo patrocinado pelo banco: otimista) | 13 | R$ bilhões | 2026 | https://exame.com/negocios/capital-agro-norte/ | baixa |
| FNO não rural (empresas): taxas por porte para investimento e capital de giro | nenhuma evidência obtida em 3 buscas; a tabela está no PDF da Programação Financeira, que não pôde ser aberto | % a.a. | 2026 | https://www.gov.br/mdr/pt-br/assuntos/fundos-regionais-e-incentivos-fiscais/fundos-constitucionais-de-financiamento-fno-fne-e-fco/fundo-constitucional-de-financiamento-do-norte-fno/ProgramaoFinanceiraFNO2026.pdf | — |
| FNO não rural, pequena empresa: manter a estimativa do briefing | 9,5 a 10,5 | % a.a. | 2026 | estimativa do briefing, NÃO verificada nesta pesquisa | baixa |
| Mínimo legal de recursos dos fundos para MEI, micro e pequenas empresas | 30 | % dos recursos | 2026 | resultado de busca sobre a Programação FNO 2026 e a Resolução Condel/Sudam 133/2025 (documento exato não confirmado): https://www.gov.br/sudam/pt-br/assuntos/fno/Resolucao_Condel_133_2025_diretrizes_e_prioridades_do_FNO__2026_.pdf | média |
| Bônus de adimplência do FNO | 15% de desconto sobre os juros para quem paga em dia (percentual não confirmado; a sigla "BA" aparece na programação) | % | 2025/2026 | `[conhecimento do modelo, não verificado]` | baixa |
| Prazos, carência, limites e garantias do FNO empresarial | nenhuma evidência obtida; ordem de grandeza: investimento em até 12 anos com até 4 de carência; giro em até 24 a 36 meses; garantia real ou fundo garantidor | — | — | `[conhecimento do modelo, não verificado]` | baixa |
| Capital de giro do Banco da Amazônia para micro e pequenas empresas | linha existe; taxa não divulgada no trecho | — | 2026 | https://www.oliberal.com/estudio/amp/banco-da-amazonia-disponibiliza-capital-de-giro-para-fortalecer-micro-e-pequenas-empresas-1.1102848 | baixa |

### G.2 Crédito rural (Plano Safra 2026/2027)

| Item | Valor | Unidade | Data | Fonte (URL) | Confiança |
|---|---|---|---|---|---|
| Plano Safra empresarial 2026/2027, volume | 525,1 | R$ bilhões | jul/2026 | https://www.canalrural.com.br/agricultura/plano-safra-2026-27-tera-r-5251-bilhoes-e-juros-menos-entenda-o-que-muda-no-credito-rural | alta |
| Pronamp (médio produtor): volume e taxa máxima; redução de até 1 ponto com adicionais de sustentabilidade | 72,6; 9,0 | R$ bilhões; % a.a. | safra 2026/2027 | https://www.cnnbrasil.com.br/agro/entenda-detalhes-do-plano-safra-empresarial-com-valor-recorde/ | alta |
| Pronaf (agricultura familiar): volume | 85,2 | R$ bilhões | safra 2026/2027 | https://www.gov.br/mda/pt-br/noticias/2026/07/plano-safra-da-agricultura-familiar-2026-2027 | alta |
| Pronaf custeio: taxa de destaque; faixa completa de 0,5% a 7,5% | 2,0 | % a.a. | safra 2026/2027 | https://www.agrolink.com.br/noticias/pronaf-2026--taxas--limites-e-quanto-vale-um-credito-a-2%25_518338.html | média |
| Investimento, agricultura empresarial (conforme o programa) | 8,0 a 13,0 | % a.a. | safra 2026/2027 | https://www.agrolink.com.br/noticias/plano-safra-reduz-juros-e-libera-r--525-1-bilhoes-para-o-agro_516179.html | média |
| Moderfrota Pronamp (o trecho não deixa claro se é taxa) | 11,5 | % a.a. | safra 2026/2027 | https://faespsenar.com.br/wp-content/uploads/2026/09/Informe-tecnico-no-31-26-Plano-Safra-2026-27_compressed.pdf | baixa |
| Desconto no custeio: até 1 ponto, sendo 0,5 ponto para quem tem CAR regular | até 1,0 | ponto percentual | safra 2026/2027 | https://www.band.com.br/agro/noticias/cmn-reduz-juros-e-amplia-limites-em-linhas-do-credito-rural-para-202627-202607011228 | média |
| BNDES no Plano Safra 2026/2027 | 72 | R$ bilhões | 2026 | https://www.cnnbrasil.com.br/agro/bndes-libera-r-72-bilhoes-para-plano-safra-2026-27/ | alta |

### G.3 Volume de crédito rural contratado (Banco Central, SICOR)

Calculado dos arquivos `dados/bcb_sicor_credito_rural_municipios_ro_2024.json` e `..._2025.json` (https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros).

| Item | Valor | Unidade | Data | Fonte | Confiança |
|---|---|---|---|---|---|
| Rondônia, custeio: valor; contratos; valor médio | 4.702,2; 19.173; 245.253 | R$ milhões; nº; R$ | 2025 | BCB SICOR | alta |
| Rondônia, investimento: valor; contratos; valor médio | 2.117,3; 12.054; 175.648 | R$ milhões; nº; R$ | 2025 | BCB SICOR | alta |
| Porto Velho, custeio: valor; contratos; valor médio | 382,4; 1.578; 242.351 | R$ milhões; nº; R$ | 2025 | BCB SICOR | alta |
| Porto Velho, investimento: valor; contratos; valor médio | 149,9; 627; 239.110 | R$ milhões; nº; R$ | 2025 | BCB SICOR | alta |
| Rondônia, investimento rural: 2024 x 2025 (queda de 21%) | 2.683,2 x 2.117,3 | R$ milhões | 2024; 2025 | BCB SICOR | alta |
| Maior fonte de recursos em Rondônia: código 0501 (provavelmente FNO; descrição do código não verificada) | 2.685,8 (38,0% do total); em 2024: 2.131,9 (28,1%) | R$ milhões | 2025 | BCB SICOR | média |

O arquivo de 2026 do SICOR veio vazio (erro 500 na consulta): não há dado de 2026.

### G.4 Pronampe, BNDES Finame e cooperativas

| Item | Valor | Unidade | Data | Fonte | Confiança |
|---|---|---|---|---|---|
| Pronampe: teto de juros = Selic + 6% a.a. ESTIMATIVA: 13,75 + 6 | 19,75 | % a.a. | nov/2026 | regra: `[conhecimento do modelo, não verificado]`; nenhuma evidência de 2026 encontrada | baixa |
| Pronampe: limite por empresa | 30% da receita bruta do ano anterior, até R$ 150 mil | R$ | — | `[conhecimento do modelo, não verificado]` | baixa |
| Pronampe: prazo | até 72 meses, com até 12 de carência | meses | — | `[conhecimento do modelo, não verificado]` | baixa |
| BNDES Finame (máquinas e caminhões novos de fabricação nacional): custo final. ESTIMATIVA via Selic: 13,75 + 1,3 (BNDES) + 3 a 5 (banco) = 18 a 20; via TLP: 4,63 (IPCA) + 7,5 (juro real) + 1,3 + 3 a 5 = 16,4 a 18,4 | 16 a 20 | % a.a. | 2026 | spreads: `[conhecimento do modelo, não verificado]`; Selic e IPCA do briefing | baixa |
| BNDES Finame: participação e prazo | até 100% do bem para pequenas empresas; até 10 anos, com até 2 de carência | — | — | `[conhecimento do modelo, não verificado]` | baixa |
| BNDES: aprovações de crédito em Rondônia | 827,8 | R$ milhões | 1º semestre de 2026 | https://www.canalrural.com.br/economia/bndes-eleva-aprovacoes-de-credito-em-rondonia-para-r-8278-milhoes-no-semestre/ | alta |
| BNDES: aprovações de crédito em Rondônia | 330 | R$ milhões | 1º trimestre de 2026 | https://www.canalrural.com.br/economia/bndes-eleva-aprovacoes-de-credito-para-rondonia-a-r-330-milhoes-no-1o-trimestre/ | alta |
| Cooperativas de crédito em Rondônia (Sicoob, Sicredi, Cresol): taxas de capital de giro e de investimento | nenhuma evidência encontrada (sem busca disponível); ordem de grandeza para giro: 1,5% a 2,8% ao mês | % a.m. | 2026 | `[conhecimento do modelo, não verificado]` | baixa |

Custo de oportunidade (briefing): Selic de 13,75% e Tesouro IPCA+ de cerca de 7,7% real. O crédito rural (8% a 13% a.a.) e o FNO (se confirmado em torno de 10% a.a.) custam menos que a Selic; isso favorece alavancar as operações do agro e os investimentos financiáveis pelo FNO, e desfavorece dívida de mercado (16% a 20% a.a.).

---

## Fontes

### Dados locais (arquivos em `pesquisa/dados/`, baixados da API do IBGE e do Banco Central)

- IBGE, Pesquisa da Pecuária Municipal, tabela 3940 (aquicultura), 2016-2025: https://sidra.ibge.gov.br/tabela/3940
- IBGE, Pesquisa da Pecuária Municipal, tabela 74 (leite, ovos, mel), 2016-2025: https://sidra.ibge.gov.br/tabela/74
- IBGE, Produção Agrícola Municipal, tabela 5457, 2025: https://sidra.ibge.gov.br/tabela/5457
- IBGE, Produção da Extração Vegetal e da Silvicultura, tabela 289, 2016-2025: https://sidra.ibge.gov.br/tabela/289
- IBGE, Pesquisa Trimestral do Leite, tabela 1086, 3º tri 2024 a 2º tri 2026: https://sidra.ibge.gov.br/tabela/1086
- Banco Central, SICOR (crédito rural por município), 2024 e 2025: https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros
- Consultas exatas: `pesquisa/dados/_manifesto_consultas.tsv`

### Salários e trabalho

- https://numerando.com.br/salarios/motorista-de-caminhao/rondonia
- https://numerando.com.br/salarios/eletricista-de-instalacoes
- https://www.numerando.com.br/salarios/eletricista
- https://numerando.com.br/salarios/tecnico-eletricista
- https://numerando.com.br/salarios/servente-de-obras
- https://numerando.com.br/salarios/trabalhador-agropecuario-em-geral
- https://www.numerando.com.br/salarios/jardineiro
- https://www.numerando.com.br/salarios/engenheiro-civil
- https://numerando.com.br/salarios/gerente-administrativo/rondonia
- https://numerando.com.br/salarios/gerente-de-vendas/rondonia
- https://www.salario.com.br/profissao/gerente-de-loja-e-supermercado-cbo-141415/porto-velho-ro/
- https://www.salario.com.br/profissao/tecnico-de-edificacoes-cbo-312105/ro/
- https://www.salario.com.br/profissao/motorista-de-caminhao-cbo-782510/vilhena-ro/
- https://www.salario.com.br/profissao/engenheiro-civil-rodovias-cbo-214255/
- https://www.salario.com.br/empresas/servicos-de-engenharia/porto-velho-ro-7112000/
- https://www.pontotel.com.br/lp/analise-cct/convencao/RO000133-2026/
- https://www.pontotel.com.br/lp/analise-cct/convencoes/ro/
- https://www.pontotel.com.br/lp/analise-cct/convencao/RO000082-2025/

### Veículos e máquinas

- https://www.webmotors.com.br/fiat/strada/2026
- https://garagem360.com.br/?p=314063
- https://www.autoo.com.br/fiat-lanca-linha-2026-da-strada-sem-mudancas-e-mais-cara-veja-precos/
- https://carzin.com.br/tabela-fipe/caminhoes/volkswagen/11/2026/180-delivery-4x2-2p-diesele6.html
- https://carzin.com.br/tabela-fipe/caminhoes/volkswagen/11/2027/180-delivery-4x4-2p-diesele6.html
- https://www.tabelafipebrasil.com/caminhoes/VOLKSWAGEN/11-180-DELIVERY-4X2-2P-DIESEL-E6/2025
- https://www.tabelafipebrasil.com/caminhoes/VOLKSWAGEN/11-180-DELIVERY-4X4-2P-DIESEL-E6/Zero-Km-a-diesel
- https://www.motoragora.com.br/?p=200823
- https://www.mfrural.com.br/busca/retroescavadeira-retroescavadeira
- https://www.mfrural.com.br/detalhe/606194/retroescavadeira-case-580n
- https://lista.mercadolivre.com.br/veiculos/veiculos-pesados/_BRAND_40023
- https://pickdrones.com/pt/dji-agras-t55-t100-preco-brasil/
- https://pickdrones.com/pt/drone-agricola-brasil-guia/
- https://canaltech.com.br/drones/drone-da-dji-que-levanta-150-kg-e-liberado-para-venda-no-brasil-veja-precos/

### Combustíveis

- https://timesbrasil.com.br/brasil/diesel-s-10-cai-08-em-novembro-registrando-maior-queda-de-preco-aponta-anp/
- https://cnnbrasil.com.br/infra/diesel-s-10-registra-alta-acumulada-de-18-em-2026-aponta-pesquisa
- https://brasil61.com/n/preco-da-gasolina-e-diesel-em-porto-velho-ro-veja-os-valores-medios-bras2615833
- https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-22.pdf
- https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-43.pdf
- https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-45.pdf
- https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/arq-sintese-semanal/2026/sintese-precos-47.pdf

### Construção

- https://myside.com.br/guia-imoveis/cub-ro
- https://sindusconpr.com.br/wp-content/uploads/2026/11/2026-10-Relatorio-5-composicao-cub-m2-valores-em-reais.pdf
- https://www.jornalopcao.com.br/ultimas-noticias/custo-da-construcao-em-goias-sobe-0529-em-agosto-e-chega-a-r-28-mil-por-m²-864408/

### Agro

- https://www.agrolink.com.br/cotacoes/ro
- https://www.agrolink.com.br/cotacoes/ro/ariquemes
- https://www.agrolink.com.br/cotacoes/ro/porto-velho
- https://www.agrolink.com.br/cotacoes/diversos/ovos
- https://safras.com.br/?p=90984
- https://www.canalrural.com.br/pecuaria/boi-gordo-escalas-confortaveis-limitam-altas-da-arroba-no-centro-sul/
- https://comprerural.com/boi-gordo-ganha-forca-em-algumas-pracas-mas-frigorificos-seguram-altas-em-outras/
- https://www.comprerural.com/bezerro-bate-r2-75559-cab-veja-onde-esta-mais-barato/
- https://www.canalrural.com.br/pecuaria/bezerro-mais-caro-exige-ate-20-mais-arrobas-no-pais-aponta-levantamento/
- https://www.canalrural.com.br/pecuaria/preco-do-bezerro-sobe-mais-que-o-do-boi-gordo-em-2026-aponta-cepea/
- https://www.comprerural.com/vitoria-governo-reduz-icms-para-a-pecuaria-confira/
- https://www.mfrural.com.br/busca/tambaqui-peixes/estado/rondonia
- https://www.mfrural.com.br/busca/peixe-tambaqui-vivo/estado/rondonia
- https://www.mfrural.com.br/busca/pasto-rural/estado/rondonia
- https://www.gov.br/conab/pt-br/atuacao/sociobiodiversidade/boletins/boletins-1o-trimestre/boletim_acai.pdf
- https://www.gov.br/conab/pt-br/atuacao/sociobiodiversidade/boletins/boletins-2o-trimestre/boletim_cacau_2_trimestre_2026.pdf
- https://www.canalrural.com.br/agricultura/precos-minimos-para-produtos-extrativos-da-safra-2026-sao-publicados/
- https://www.agrolink.com.br/noticias/valor-bruto-da-producao-agropecuaria-de-rondonia-deve-chegar-a-30-bi-em-2026_512819.html
- https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1182185/1/INFORMATIVO-AGROPECUARIO-N-18-dez-2025.pdf
- https://www.gov.br/incra/pt-br/assuntos/governanca-fundiaria/relatorio-de-analise-de-mercados-de-terras/RO_RAMT_2024_2025.pdf

### Crédito

- https://www.gov.br/mdr/pt-br/assuntos/fundos-regionais-e-incentivos-fiscais/fundos-constitucionais-de-financiamento-fno-fne-e-fco/fundo-constitucional-de-financiamento-do-norte-fno/ProgramaoFinanceiraFNO2026.pdf
- https://www.gov.br/sudam/pt-br/assuntos/fno/Resolucao_Condel_133_2025_diretrizes_e_prioridades_do_FNO__2026_.pdf
- https://normativos.bcb.gov.br/Votos/CMN/202657/Voto_do_CMN_57_2026.pdf
- https://www.correiodamanha.com.br/economia/2026/07/amp/302403-projetos-rurais-sustentaveis-terao-juros-mais-baixos.html
- https://exame.com/negocios/capital-agro-norte/
- https://www.oliberal.com/estudio/amp/banco-da-amazonia-disponibiliza-capital-de-giro-para-fortalecer-micro-e-pequenas-empresas-1.1102848
- https://www.canalrural.com.br/agricultura/plano-safra-2026-27-tera-r-5251-bilhoes-e-juros-menos-entenda-o-que-muda-no-credito-rural
- https://www.cnnbrasil.com.br/agro/entenda-detalhes-do-plano-safra-empresarial-com-valor-recorde/
- https://www.cnnbrasil.com.br/agro/bndes-libera-r-72-bilhoes-para-plano-safra-2026-27/
- https://www.gov.br/mda/pt-br/noticias/2026/07/plano-safra-da-agricultura-familiar-2026-2027
- https://www.agrolink.com.br/noticias/pronaf-2026--taxas--limites-e-quanto-vale-um-credito-a-2%25_518338.html
- https://www.agrolink.com.br/noticias/plano-safra-reduz-juros-e-libera-r--525-1-bilhoes-para-o-agro_516179.html
- https://www.band.com.br/agro/noticias/cmn-reduz-juros-e-amplia-limites-em-linhas-do-credito-rural-para-202627-202607011228
- https://faespsenar.com.br/wp-content/uploads/2026/09/Informe-tecnico-no-31-26-Plano-Safra-2026-27_compressed.pdf
- https://www.canalrural.com.br/economia/bndes-eleva-aprovacoes-de-credito-em-rondonia-para-r-8278-milhoes-no-semestre/
- https://www.canalrural.com.br/economia/bndes-eleva-aprovacoes-de-credito-para-rondonia-a-r-330-milhoes-no-1o-trimestre/

---

## Lacunas

Itens pedidos que ficaram sem número verificado. Ordem: do que mais pesa nos modelos para o que menos pesa.

1. **FNO não rural (o custo de dívida de quase todos os negócios de serviços)**: taxas por porte, prazos, carência, limites, garantias e bônus de adimplência não foram obtidos em 3 buscas. Estão na tabela de taxas não rurais do PDF "Programação Financeira FNO 2026" (MIDR) e nas agências do Banco da Amazônia. A faixa de 9,5% a 10,5% a.a. continua sendo hipótese.
2. **Salários em Porto Velho por função**: só há dado estadual para 6 ocupações. Sem dado local para engenheiros, veterinário, técnicos (agrícola, refrigeração, segurança do trabalho), soldador, operador de máquinas, piloto de drone, auxiliar administrativo, vendedor externo e pedreiro. Caminho: Novo CAGED por CBO e município, ou assinatura do salario.com.br.
3. **Remuneração de gestores em Porto Velho**: nenhum dado de gerente geral, financeiro ou operacional. O pró-labore de R$ 6.000 é estimativa frágil.
4. **Pisos das convenções da construção de Rondônia 2026/2027** (registros RO000133/2026 e RO000134/2026): só a vigência foi confirmada.
5. **Piso do CREA**: não há tabela do CREA-RO; a aplicação da decisão do STF de 2022 precisa de confirmação jurídica.
6. **Combustíveis em Porto Velho**: diesel S10 e gasolina da semana mais recente têm confiança baixa (tabelas dos PDFs da ANP lidas por trecho). Conferir na Síntese 47/2026 ou no painel da ANP.
7. **Máquinas sem preço verificado**: Toyota Hilux, Mercedes Accelo 1017, trator de 75 a 110 cv, retroescavadeira nova, escavadeira de 20 t, tanque a vácuo, munck, perfuratriz e vibroprensa. Preços de caminhão toco e truck vêm de um único site, com data imprecisa. O preço do DJI Agras T100 diverge de R$ 130 mil a R$ 300 mil entre fontes; não há preço de kit completo com gerador.
8. **Terra e arrendamento**: nenhum valor de arrendamento de pasto ou de lavoura no norte de Rondônia; nenhum preço oficial de terra em Porto Velho (o relatório do Incra de 2024/2025 tem a tabela, mas não foi lido).
9. **Reposição bovina em dezembro/2026**: o bezerro mais recente com data é de maio/2026; boi magro e garrote não têm data.
10. **Tambaqui em 2026**: só a média de 2025 do IBGE e anúncios; sem cotação de frigorífico.
11. **Cacau em 2026**: sem cotação direta em Rondônia; o valor de R$ 25,60/kg é estimado pela queda do valor bruto da produção.
12. **CUB-RO de novembro/2026 e CUB de galpão industrial em Rondônia**: só o valor de maio/2026 por agregador; o galpão é estimado por razão de outros estados.
13. **Pronampe, Finame e cooperativas de crédito**: nenhuma condição de 2026 verificada; tudo de memória do modelo.
14. **Custos administrativos locais** (contador, seguro de frota, software, vale-transporte de Porto Velho, vale-alimentação): nenhum valor local verificado.
15. **Leite e ovos do 3º trimestre de 2026 em diante** e **crédito rural de 2026 no SICOR** (consulta retornou erro): não disponíveis.
16. **Frete de entrega de máquinas e veículos até Porto Velho**: não levantado.
