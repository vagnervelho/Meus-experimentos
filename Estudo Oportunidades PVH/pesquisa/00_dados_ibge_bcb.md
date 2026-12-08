# Dados oficiais do IBGE e do Banco Central: Porto Velho (RO) e norte de Rondônia

Levantamento feito em 07/12/2026 exclusivamente por API pública (SIDRA/IBGE, Serviço de Dados do IBGE, SICOR/Olinda e SGS do Banco Central). As tabelas e os fatos-chave são calculados por script a partir dos JSON brutos salvos em `pesquisa/dados/` (64 arquivos; índice no fim deste documento e em `dados/_manifesto_consultas.tsv`).

**Recorte territorial.** "Norte de RO (13 mun.)" = Porto Velho, Candeias do Jamari, Itapuã do Oeste, Nova Mamoré, Guajará-Mirim, Buritis, Campo Novo de Rondônia, Cujubim, Rio Crespo, Alto Paraíso, Ariquemes, Machadinho d'Oeste e Monte Negro. Humaitá (AM) aparece à parte. "Rondônia" é o total do estado.

**Convenções do IBGE nas tabelas.** `-` = zero absoluto; `..` = não se aplica; `...` = dado não disponível; `X` = dado omitido para não identificar o informante. Valores monetários em R$ mil correntes, salvo indicação.

## Fatos-chave (para avaliar negócios)

1. **Rebanho bovino (PPM 2025):** Porto Velho tem 1.678.295 cabeças, o maior rebanho municipal de RO (9,8% do estado, que tem 17.089.633). O norte de RO (13 mun.) soma 6.664.190 cabeças (39,0% do estado). O rebanho de PVH cresceu 99% de 2016 a 2024 e recuou 6,5% em 2025 (RO recuou 6,2%). [SIDRA 3939]
2. **Abate de bovinos em RO (2025):** 3.603.495 cabeças e 884,2 mil t de carcaça (8,4% do abate nacional); 90,1% sob inspeção federal. Vacas foram 36,3% dos animais abatidos em 2025, coerente com a queda do rebanho. No 2º tri/2026: 894.031 cabeças, 38 estabelecimentos informantes (14 com SIF). [SIDRA 1092]
3. **Leite em retração:** a produção de RO caiu de 1.160 milhões de litros (2018) para 584 milhões (2025), -50%; vacas ordenhadas: 843.671 para 291.772 (-65%). PVH produziu 27,2 milhões de litros em 2025 com 13.920 vacas ordenhadas. Laticínios de RO captaram 564 milhões de litros em 2025; preço médio ao produtor no 2º tri/2026: R$ 2,36/litro em RO contra R$ 2,70 no Brasil. [SIDRA 74, 94, 1086]
4. **Ovos: Porto Velho produz pouco para o seu tamanho.** PVH produziu 4.260 mil dúzias em 2025 (R$ 33,1 milhões; valor médio de R$ 7,76 por dúzia, obtido dividindo o valor da produção pela quantidade), o que equivale a 99 ovos por habitante/ano. A produção por habitante é de 238 em RO e 323 no Brasil (inclui ovos para incubação). O norte de RO (13 mun.) produz 100 ovos/hab. [SIDRA 74 e 6579; cálculo próprio]
5. **Postura comercial em expansão no estado:** RO tinha 1.064.667 poedeiras em 15 granjas informantes no 2º tri/2026 (eram 934.640 no 3º tri/2024) e produziu 6.129 mil dúzias no trimestre (+24% sobre o 2º tri/2025). Produção estadual total (PPM): 17.204 mil dúzias em 2016 para 34.746 mil em 2025 (+102%). [SIDRA 7524 e 74]
6. **Piscicultura: RO é o polo nacional do tambaqui, mas PVH é pequeno.** RO produziu 64.755 t de peixes em 2025 (8,3% do Brasil), das quais 57.378 t de tambaqui (46,1% do tambaqui nacional; R$ 683 milhões; R$ 11,89/kg). Ariquemes sozinho produz 16.265 t; Porto Velho, 1.701 t (valor da aquicultura R$ 23,5 milhões). O norte de RO (13 mun.) soma 35.421 t (54,7% do estado). [SIDRA 3940]
7. **Alevinos:** PVH registrou 4.730 milheiros em 2025 (R$ 2,6 milhões), 14,4% da produção de RO (32.942 milheiros; R$ 11,1 milhões). [SIDRA 3940]
8. **Soja avança sobre o norte de RO:** a área plantada em Porto Velho passou de 7.600 ha (2016) para 55.368 ha (2025), 7,3 vezes; PVH já é o 2º município do estado em área de soja (produção de 207.519 t; R$ 401 milhões). Nos 13 municípios do norte a área foi de 25.317 ha (2015) para 269.689 ha (2025): de 10,8% para 38,9% da soja de RO. [SIDRA 5457]
9. **Volume de grãos a movimentar:** RO colheu 2,59 milhões de t de soja (692.908 ha) e 2,40 milhões de t de milho (491.121 ha) em 2025. Só o norte de RO (13 mun.) colheu 992.766 t de soja e 670.326 t de milho. [SIDRA 5457]
10. **Mandioca é a lavoura tradicional de PVH:** 135.420 t em 2025 (46,6% de RO), R$ 256 milhões. A produção estadual caiu de 664.928 t (2016) para 290.409 t (2025), -56%. [SIDRA 5457]
11. **Banana, café e cacau:** PVH colheu 48.620 t de banana em 2025 (R$ 165 milhões; 43,9% do valor estadual; o salto sobre 22.867 t de 2024 pede confirmação). Café canephora em RO: 145.746 t e R$ 3,20 bilhões (PVH: 2.778 t, R$ 68 milhões, área em queda para 1.120 ha). Cacau em RO: valor de R$ 66 milhões (2023) para R$ 380 milhões (2025) com 7.813 t. [SIDRA 5457]
12. **Açaí e castanha são pequenos em RO; Humaitá (AM) é o polo vizinho.** RO: 2.576 t de açaí cultivado + 860 t extrativo (2025); PVH: 1.080 t cultivado (R$ 5,6 milhões) + 180 t extrativo. Humaitá: 17.000 t cultivado + 6.800 t extrativo. Castanha-do-pará: RO 916 t, PVH 416 t (R$ 4,4 milhões). [SIDRA 5457 e 289]
13. **Floresta plantada tem registro escasso no norte de RO:** RO tinha 12.135 ha de silvicultura em 31/12/2025, dos quais 11.250 ha em Vilhena; a PEVS não traz registro para Porto Velho desde 2020 (o Censo Agro 2017 apontava 10.923 ha de florestas plantadas no município e 29.890 ha em RO). Madeira nativa em tora (extrativismo): PVH 176.307 m³ em 2025 (R$ 28,2 milhões); a série estadual oscila de 3.008.405 m³ (2021) a 43.226 m³ (2022) e 661.814 m³ (2025), instável demais para projeção. [SIDRA 5930, 289]
14. **Estabelecimentos rurais (Censo Agro 2017):** PVH tinha 5.177 estabelecimentos em 778.218 ha; 72,8% de agricultura familiar; 65,8% com pecuária como atividade principal. Norte de RO (13 mun.): 28.410 estabelecimentos e 3,11 milhões de ha; RO: 91.438. [SIDRA 6754]
15. **Baixa mecanização e baixa assistência técnica (2017):** só 593 estabelecimentos de PVH tinham trator (772 tratores; 3.562 no norte de RO; 12.283 em RO, com 920 colheitadeiras). 76,0% dos estabelecimentos de PVH não recebiam orientação técnica (RO: 81,3%). Pessoal ocupado: 16.985 em PVH e 85.353 no norte. [SIDRA 6872, 6881, 6884]
16. **Pastagens (2017):** PVH tinha 297.478 ha de pastagem plantada em boas condições, 12.801 ha em más condições e 41.256 ha de pastagem natural; RO: 5,74 milhões de ha em boas condições e 120.815 ha declarados em más condições. [SIDRA 6881]
17. **Água por poço (Censo 2022):** dos 151.905 domicílios de Porto Velho, só 36,7% usam a rede geral como forma principal (Brasil: 83,9%). 53.214 domicílios (35,0%) usam poço profundo/artesiano e 40.273 (26,5%) poço raso/cacimba: 93.487 domicílios dependem de poço. 84.278 não têm sequer ligação à rede. No norte de RO (13 mun.) são 157.673 domicílios com poço. [SIDRA 6803]
18. **Esgoto por fossa (Censo 2022):** só 23,0% dos domicílios de PVH estão ligados à rede (Brasil: 64,7%). 54.724 usam fossa séptica não ligada à rede e 57.509 fossa rudimentar: 112.233 domicílios com fossa (73,9%). No norte de RO (13 mun.): 214.010 domicílios com fossa; em RO: 470.153. [SIDRA 6805]
19. **Tamanho do mercado urbano:** população estimada de PVH 520.379 (2026) e 517.709 (2025); Censo 2022: 460.434 habitantes (92,6% urbanos) em 151.905 domicílios (141.484 urbanos). 91,9% com lixo coletado. [SIDRA 6579, 9923, 9922, 6892]
20. **PIB:** Porto Velho gerou R$ 25,40 bilhões em 2023 (33,2% do PIB de RO, de R$ 76,46 bilhões; +42% nominal sobre 2019). Composição do valor adicionado de PVH em 2021 (último ano com abertura setorial na API): serviços privados 43,9%, indústria 26,9%, administração pública 23,2%, agropecuária 6,1%. [SIDRA 5938]
21. **Empresas (CEMPRE 2024):** PVH tem 20.167 empresas e outras organizações com sede no município (+10% sobre 2022) e 23.649 unidades locais, com 206.670 pessoas ocupadas e salário médio de R$ 4.700 (3,3 salários mínimos; RO: R$ 3.696). A administração pública responde por 72.139 ocupados (39,7% do pessoal das organizações sediadas). [SIDRA 9418, 9509]
22. **Serviços técnicos e B2B em PVH (2024):** 2.172 empresas em atividades profissionais, científicas e técnicas (+26% sobre 2022), das quais 500 em arquitetura, engenharia e testes técnicos; 1.700 em atividades administrativas e serviços complementares, que empregam 15.237 pessoas (vigilância, limpeza predial, locação de mão de obra). Em 2022 havia 30.246 MEIs em PVH. [SIDRA 9418, 9597]
23. **Crédito rural em RO (SICOR):** R$ 8,29 bilhões em 2023, R$ 7,58 bilhões em 2024, R$ 7,06 bilhões em 2025 (31.302 contratos) e R$ 5,11 bilhões de jan a nov/2026 (mesmo período de 2025: R$ 6,51 bilhões). Em 2025, 76,6% foi para pecuária; custeio R$ 4,70 bilhões e investimento R$ 2,12 bilhões. [BCB/SICOR]
24. **Crédito rural em Porto Velho (SICOR):** R$ 663 milhões (2023), R$ 576 milhões (2024), R$ 561 milhões (2025; 2.215 contratos; média de R$ 253 mil por contrato) e R$ 254 milhões de jan a nov/2026 (mesmo período de 2025: R$ 509 milhões). Custeio de bovinos: R$ 282 milhões em 2025. O PRONAF respondeu por 1.981 dos contratos de 2025 em PVH (R$ 251 milhões). Norte de RO (13 mun.): R$ 2,12 bilhões em 2025. [BCB/SICOR]
25. **Para onde vai o investimento rural financiado (RO, 2025):** aquisição de bovinos R$ 842 milhões; cercas, currais, cochos e porteiras R$ 412 milhões (R$ 34 milhões só em PVH). No custeio: bovinos R$ 3,73 bilhões, soja R$ 569 milhões, peixe R$ 67 milhões. [BCB/SICOR]
26. **Quem empresta:** em 2025 o Banco da Amazônia respondeu por 36,4% do crédito rural de RO (R$ 2,57 bilhões) e o Banco do Brasil por 28,8%; cooperativas de crédito (Sicoob, Cresol, CrediSIS, Sicredi) completam o grosso do restante. Em 2026 o Banco da Amazônia fez 11.208 contratos de microcrédito rural do PRONAF (Grupo B) em RO, R$ 164 milhões (jan-nov). [BCB/SICOR]
27. **Juros e inflação:** meta Selic em 13,75% a.a. (desde 17/09/2026; o pico do ciclo foi 15,00% a.a., de jun/2025 a mar/2026); IPCA acumulado em 12 meses de 4,63% (referência out/2026). [BCB/SGS 432 e 13522]

Observação: os itens marcados como "cálculo próprio" combinam duas séries oficiais (por exemplo, produção de ovos dividida pela população). As leituras de negócio ficam para os business cases; aqui só entram números e a origem deles.

## 1. Pecuária (Pesquisa da Pecuária Municipal, 2016 a 2025)

### 1.1 Rebanho bovino (cabeças)

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Var. 2016-25 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 900.419 | 969.745 | 1.043.523 | 1.141.763 | 1.267.441 | 1.353.947 | 1.685.258 | 1.772.153 | 1.794.590 | 1.678.295 | +86% |
| Candeias do Jamari | 203.176 | 219.785 | 230.988 | 243.416 | 269.105 | 286.074 | 357.005 | 391.425 | 400.031 | 392.255 | +93% |
| Itapuã do Oeste | 87.846 | 87.722 | 95.028 | 94.892 | 91.600 | 96.389 | 107.252 | 103.825 | 102.089 | 88.151 | +0% |
| Nova Mamoré | 610.056 | 651.221 | 701.104 | 730.528 | 769.264 | 807.820 | 1.011.353 | 1.042.736 | 1.019.780 | 958.540 | +57% |
| Guajará-Mirim | 124.906 | 125.663 | 123.155 | 128.580 | 136.716 | 141.386 | 162.086 | 172.219 | 170.870 | 158.486 | +27% |
| Buritis | 477.919 | 501.909 | 529.731 | 516.674 | 520.182 | 539.404 | 640.306 | 654.486 | 648.984 | 605.250 | +27% |
| Campo Novo de Rondônia | 403.091 | 433.288 | 443.867 | 436.781 | 437.296 | 441.603 | 527.453 | 528.831 | 538.355 | 514.998 | +28% |
| Cujubim | 180.316 | 197.405 | 209.176 | 212.325 | 214.798 | 221.345 | 277.002 | 298.121 | 304.182 | 278.120 | +54% |
| Rio Crespo | 123.673 | 126.550 | 123.522 | 124.462 | 120.602 | 123.859 | 136.542 | 136.636 | 137.750 | 125.540 | +2% |
| Alto Paraíso | 280.650 | 298.448 | 317.253 | 316.074 | 342.015 | 351.664 | 407.786 | 416.218 | 421.240 | 372.708 | +33% |
| Ariquemes | 449.108 | 477.322 | 491.414 | 477.665 | 499.067 | 509.210 | 589.542 | 615.978 | 618.967 | 580.302 | +29% |
| Machadinho D'Oeste | 317.606 | 349.247 | 374.578 | 389.409 | 407.629 | 416.642 | 497.182 | 546.726 | 547.050 | 509.425 | +60% |
| Monte Negro | 288.694 | 299.342 | 305.337 | 302.911 | 309.675 | 325.178 | 403.392 | 411.890 | 423.267 | 402.120 | +39% |
| Humaitá (AM) | 19.869 | 22.824 | 23.100 | 22.695 | 23.500 | 27.800 | 31.700 | 42.317 | 63.736 | 67.903 | +242% |
| Rondônia | 13.682.200 | 14.091.378 | 14.367.161 | 14.349.219 | 14.804.398 | 15.110.301 | 17.688.225 | 18.162.632 | 18.221.984 | 17.089.633 | +25% |

Norte de RO (13 mun.): 4.447.460 cabeças em 2016 e 6.664.190 em 2025 (+50%).

Fonte: IBGE, PPM, SIDRA tabela 3939 (variável 105, classificação 79).  
Consulta: `https://apisidra.ibge.gov.br/values/t/3939/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/105/p/last%2010/c79/2670,32794,32795,32796,32793,2672,2677?formato=json`  
Arquivo bruto: `dados/ppm_3939_rebanhos_regiao_2016_2025.json`

Dez maiores rebanhos bovinos municipais de RO em 2025:

| Posição | Município | Cabeças | % de RO |
| ---: | --- | ---: | ---: |
| 1 | Porto Velho | 1.678.295 | 9,8% |
| 2 | Nova Mamoré | 958.540 | 5,6% |
| 3 | Buritis | 605.250 | 3,5% |
| 4 | Jaru | 593.020 | 3,5% |
| 5 | Ariquemes | 580.302 | 3,4% |
| 6 | Alta Floresta D'Oeste | 566.000 | 3,3% |
| 7 | Campo Novo de Rondônia | 514.998 | 3,0% |
| 8 | Machadinho D'Oeste | 509.425 | 3,0% |
| 9 | Cacoal | 472.750 | 2,8% |
| 10 | São Francisco do Guaporé | 448.500 | 2,6% |

Fonte: IBGE, PPM, SIDRA tabela 3939.  
Consulta: `https://apisidra.ibge.gov.br/values/t/3939/n6/in%20n3%2011/v/105/p/last%201/c79/2670?formato=json`  
Arquivo bruto: `dados/ppm_3939_bovinos_todos_municipios_ro_2025.json`

### 1.2 Galináceos, galinhas e suínos (cabeças)

Galináceos (total):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 126.931 | 287.490 | 252.275 | 285.517 | 373.409 | 295.102 | 345.212 | 345.712 | 435.460 | 404.488 |
| Candeias do Jamari | 44.405 | 37.272 | 36.594 | 21.698 | 46.260 | 41.718 | 40.613 | 46.272 | 42.496 | 44.378 |
| Itapuã do Oeste | 18.372 | 21.132 | 17.836 | 11.723 | 15.634 | 14.402 | 20.343 | 35.119 | 33.220 | 30.926 |
| Nova Mamoré | 81.375 | 89.476 | 66.146 | 34.670 | 73.704 | 64.592 | 64.553 | 45.479 | 51.271 | 66.668 |
| Guajará-Mirim | 11.000 | 12.077 | 10.570 | 9.520 | 17.882 | 13.558 | 12.799 | 48.210 | 45.830 | 37.960 |
| Buritis | 61.230 | 83.907 | 75.166 | 45.858 | 53.792 | 63.238 | 64.483 | 39.592 | 53.622 | 71.832 |
| Campo Novo de Rondônia | 36.558 | 44.061 | 37.623 | 26.285 | 38.321 | 49.762 | 44.247 | 62.070 | 58.224 | 52.215 |
| Cujubim | 34.075 | 44.441 | 39.104 | 38.978 | 36.246 | 31.992 | 35.330 | 53.068 | 53.425 | 40.180 |
| Rio Crespo | 11.948 | 11.909 | 9.801 | 6.672 | 3.732 | 4.486 | 3.468 | 4.383 | 4.402 | 6.561 |
| Alto Paraíso | 23.795 | 30.635 | 28.262 | 53.261 | 41.849 | 41.894 | 38.578 | 83.597 | 42.601 | 47.714 |
| Ariquemes | 70.563 | 88.967 | 85.403 | 44.248 | 54.704 | 58.053 | 54.280 | 47.160 | 46.929 | 56.678 |
| Machadinho D'Oeste | 59.214 | 82.954 | 82.417 | 59.279 | 84.922 | 92.408 | 89.306 | 105.103 | 109.520 | 91.850 |
| Monte Negro | 45.034 | 57.264 | 47.719 | 18.333 | 34.551 | 42.295 | 44.809 | 39.041 | 39.680 | 43.424 |
| Humaitá (AM) | 9.035 | 12.000 | 12.500 | 12.300 | 12.150 | 12.300 | 15.042 | 52.000 | 49.000 | 46.000 |
| Rondônia | 3.028.613 | 4.987.777 | 4.697.945 | 3.156.296 | 3.190.408 | 5.756.838 | 6.246.765 | 6.298.199 | 7.898.751 | 10.712.100 |

Galinhas (fêmeas em postura):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 59.658 | 216.210 | 188.726 | 222.238 | 280.964 | 257.229 | 252.459 | 213.070 | 192.675 | 283.441 |
| Candeias do Jamari | 20.870 | 17.518 | 17.100 | 9.753 | 19.996 | 19.384 | 28.068 | 27.740 | 24.350 | 26.404 |
| Itapuã do Oeste | 8.635 | 9.932 | 8.254 | 5.690 | 7.266 | 6.868 | 11.556 | 20.591 | 18.750 | 18.522 |
| Nova Mamoré | 38.246 | 42.054 | 30.875 | 15.480 | 31.341 | 27.898 | 38.202 | 27.167 | 30.413 | 39.686 |
| Guajará-Mirim | 5.170 | 5.676 | 4.856 | 4.365 | 8.528 | 5.943 | 7.732 | 28.916 | 25.860 | 22.092 |
| Buritis | 28.778 | 39.436 | 34.327 | 21.842 | 24.880 | 29.216 | 36.620 | 23.605 | 32.073 | 41.250 |
| Campo Novo de Rondônia | 17.182 | 20.709 | 16.683 | 11.810 | 17.362 | 22.007 | 26.545 | 37.238 | 35.874 | 31.249 |
| Cujubim | 16.015 | 20.887 | 17.378 | 17.488 | 15.840 | 14.604 | 21.193 | 31.836 | 32.540 | 24.672 |
| Rio Crespo | 5.616 | 5.597 | 4.506 | 3.002 | 1.716 | 2.079 | 2.081 | 2.625 | 2.599 | 3.935 |
| Alto Paraíso | 11.184 | 14.398 | 13.156 | 31.062 | 17.814 | 25.228 | 23.254 | 54.989 | 30.080 | 33.688 |
| Ariquemes | 33.165 | 51.752 | 48.578 | 25.666 | 32.386 | 33.133 | 32.308 | 28.086 | 27.912 | 32.780 |
| Machadinho D'Oeste | 27.831 | 38.988 | 38.729 | 27.520 | 39.746 | 42.664 | 53.584 | 63.062 | 65.250 | 54.941 |
| Monte Negro | 21.166 | 25.786 | 20.987 | 8.022 | 14.476 | 18.539 | 26.785 | 23.335 | 20.767 | 23.040 |
| Humaitá (AM) | 4.000 | 4.500 | 5.000 | 5.000 | 4.900 | 5.100 | 12.597 | 40.000 | 36.000 | 34.800 |
| Rondônia | 1.493.953 | 2.065.764 | 1.950.691 | 1.640.014 | 1.720.060 | 1.760.004 | 2.233.905 | 2.246.276 | 2.348.310 | 2.629.935 |

Suínos (total):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 10.901 | 11.221 | 10.592 | 7.239 | 7.408 | 11.106 | 17.178 | 13.090 | 12.402 | 13.828 |
| Candeias do Jamari | 3.504 | 3.004 | 2.217 | 1.860 | 1.768 | 3.322 | 3.969 | 3.960 | 3.480 | 3.444 |
| Itapuã do Oeste | 1.253 | 1.473 | 1.388 | 614 | 597 | 1.341 | 1.428 | 779 | 804 | 595 |
| Nova Mamoré | 8.461 | 9.485 | 6.733 | 5.569 | 5.549 | 6.911 | 8.076 | 5.762 | 5.655 | 5.279 |
| Guajará-Mirim | 1.551 | 1.688 | 1.351 | 206 | 199 | 850 | 1.273 | 1.329 | 1.428 | 1.298 |
| Buritis | 6.524 | 7.455 | 3.873 | 2.038 | 1.970 | 4.294 | 7.139 | 6.100 | 6.183 | 6.185 |
| Campo Novo de Rondônia | 3.198 | 3.619 | 2.242 | 2.380 | 2.424 | 2.610 | 3.657 | 3.811 | 3.369 | 3.685 |
| Cujubim | 2.863 | 2.931 | 2.580 | 2.385 | 2.333 | 3.323 | 5.256 | 4.275 | 4.024 | 3.570 |
| Rio Crespo | 995 | 1.014 | 841 | 953 | 960 | 670 | 943 | 799 | 510 | 829 |
| Alto Paraíso | 2.066 | 2.104 | 1.408 | 2.679 | 2.750 | 2.102 | 2.011 | 1.796 | 1.921 | 2.898 |
| Ariquemes | 5.043 | 4.648 | 3.757 | 3.360 | 3.398 | 4.753 | 5.943 | 5.825 | 4.485 | 4.893 |
| Machadinho D'Oeste | 5.266 | 6.648 | 6.415 | 5.847 | 5.948 | 6.901 | 9.784 | 10.009 | 8.215 | 8.510 |
| Monte Negro | 3.352 | 3.749 | 3.056 | 748 | 751 | 2.186 | 3.117 | 2.774 | 1.507 | 2.593 |
| Humaitá (AM) | 700 | 838 | 1.300 | 1.450 | 1.490 | 1.279 | 1.715 | 2.740 | 2.270 | 2.750 |
| Rondônia | 224.176 | 221.132 | 190.235 | 163.631 | 163.084 | 192.749 | 258.538 | 211.765 | 186.499 | 197.962 |

Matrizes de suínos:

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 2.794 | 2.717 | 2.432 | 1.675 | 1.650 | 2.474 | 2.780 | 2.119 | 1.764 | 2.133 |
| Candeias do Jamari | 700 | 584 | 421 | 350 | 359 | 675 | 646 | 805 | 625 | 611 |
| Itapuã do Oeste | 239 | 278 | 258 | 114 | 113 | 254 | 259 | 122 | 131 | 87 |
| Nova Mamoré | 1.743 | 2.083 | 1.408 | 1.120 | 1.102 | 1.372 | 1.133 | 1.223 | 882 | 840 |
| Guajará-Mirim | 365 | 376 | 305 | 44 | 44 | 188 | 224 | 261 | 269 | 239 |
| Buritis | 1.440 | 1.659 | 851 | 438 | 424 | 924 | 930 | 1.056 | 880 | 802 |
| Campo Novo de Rondônia | 564 | 691 | 498 | 530 | 507 | 546 | 400 | 486 | 487 | 548 |
| Cujubim | 336 | 381 | 360 | 337 | 321 | 457 | 619 | 537 | 616 | 515 |
| Rio Crespo | 137 | 122 | 109 | 129 | 127 | 89 | 122 | 109 | 40 | 66 |
| Alto Paraíso | 343 | 352 | 215 | 394 | 401 | 307 | 218 | 255 | 304 | 413 |
| Ariquemes | 813 | 738 | 606 | 544 | 545 | 762 | 517 | 695 | 617 | 662 |
| Machadinho D'Oeste | 783 | 939 | 903 | 881 | 924 | 1.072 | 712 | 728 | 633 | 991 |
| Monte Negro | 417 | 405 | 368 | 88 | 88 | 256 | 411 | 423 | 263 | 386 |
| Humaitá (AM) | 162 | 192 | 230 | 250 | 260 | 285 | 315 | 343 | 338 | 363 |
| Rondônia | 37.312 | 36.439 | 30.699 | 25.977 | 26.017 | 30.869 | 31.451 | 29.947 | 26.368 | 28.972 |

Fonte: IBGE, PPM, SIDRA tabela 3939 (categorias 32796, 32793, 32794, 32795). O arquivo bruto também traz equinos e ovinos.  
Consulta: `https://apisidra.ibge.gov.br/values/t/3939/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/105/p/last%2010/c79/2670,32794,32795,32796,32793,2672,2677?formato=json`  
Arquivo bruto: `dados/ppm_3939_rebanhos_regiao_2016_2025.json`

### 1.3 Leite e vacas ordenhadas

Produção de leite (mil litros):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Var. 2018-25 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 24.706 | 41.797 | 60.170 | 53.931 | 42.541 | 36.582 | 31.226 | 29.536 | 26.221 | 27.233 | -55% |
| Candeias do Jamari | 7.012 | 12.692 | 16.627 | 12.250 | 13.501 | 15.217 | 7.253 | 7.893 | 8.403 | 7.925 | -52% |
| Itapuã do Oeste | 4.654 | 3.742 | 9.007 | 8.291 | 5.832 | 4.741 | 3.180 | 2.621 | 3.045 | 2.891 | -68% |
| Nova Mamoré | 31.685 | 59.567 | 49.686 | 63.343 | 51.576 | 37.358 | 37.815 | 27.099 | 32.876 | 28.350 | -43% |
| Guajará-Mirim | 2.531 | 2.774 | 2.766 | 3.539 | 3.084 | 2.286 | 2.535 | 2.135 | 2.012 | 1.826 | -34% |
| Buritis | 24.262 | 37.276 | 37.692 | 30.572 | 25.619 | 23.593 | 22.873 | 24.309 | 20.963 | 19.840 | -47% |
| Campo Novo de Rondônia | 21.319 | 39.867 | 45.678 | 40.250 | 33.025 | 23.962 | 22.847 | 23.416 | 21.434 | 23.305 | -49% |
| Cujubim | 10.315 | 15.499 | 17.612 | 18.327 | 18.312 | 13.633 | 14.069 | 15.249 | 14.348 | 14.427 | -18% |
| Rio Crespo | 2.333 | 2.974 | 3.269 | 2.743 | 2.173 | 990 | 1.379 | 1.311 | 1.456 | 1.948 | -40% |
| Alto Paraíso | 4.869 | 8.607 | 7.727 | 10.280 | 8.268 | 5.185 | 3.797 | 3.798 | 3.150 | 4.123 | -47% |
| Ariquemes | 15.350 | 14.497 | 15.442 | 15.667 | 15.242 | 14.119 | 15.905 | 15.464 | 14.890 | 15.275 | -1% |
| Machadinho D'Oeste | 26.034 | 54.545 | 72.406 | 81.497 | 71.331 | 50.151 | 37.735 | 38.168 | 31.155 | 31.772 | -56% |
| Monte Negro | 13.301 | 18.610 | 18.399 | 26.319 | 22.050 | 18.759 | 19.614 | 17.462 | 16.250 | 15.682 | -15% |
| Humaitá (AM) | 140 | 180 | 342 | 380 | 390 | 420 | 602 | 610 | 1.620 | 1.584 | +363% |
| Rondônia | 790.947 | 1.030.595 | 1.160.198 | 1.128.597 | 925.803 | 741.053 | 655.790 | 644.192 | 619.450 | 583.711 | -50% |

Valor da produção de leite (R$ mil):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 18.530 | 30.511 | 45.729 | 61.481 | 51.049 | 51.215 | 67.136 | 63.798 | 61.881 | 63.998 |
| Candeias do Jamari | 4.978 | 10.026 | 13.800 | 10.290 | 15.526 | 21.304 | 15.086 | 17.128 | 18.487 | 17.356 |
| Itapuã do Oeste | 3.304 | 3.181 | 8.016 | 7.213 | 6.649 | 6.637 | 6.679 | 5.661 | 6.942 | 7.226 |
| Nova Mamoré | 24.081 | 47.058 | 41.239 | 56.376 | 59.828 | 59.773 | 72.982 | 54.740 | 69.040 | 60.669 |
| Guajará-Mirim | 1.898 | 2.358 | 2.490 | 3.043 | 4.163 | 3.657 | 5.121 | 4.526 | 4.326 | 3.982 |
| Buritis | 18.924 | 29.820 | 31.661 | 28.127 | 28.437 | 34.918 | 46.890 | 50.319 | 50.101 | 40.672 |
| Campo Novo de Rondônia | 15.350 | 36.279 | 43.394 | 39.847 | 39.630 | 35.464 | 45.694 | 47.768 | 52.514 | 48.940 |
| Cujubim | 8.046 | 12.554 | 14.970 | 16.311 | 21.608 | 20.177 | 28.842 | 31.414 | 31.279 | 29.575 |
| Rio Crespo | 1.843 | 2.736 | 3.171 | 2.797 | 2.585 | 1.682 | 2.897 | 2.701 | 3.130 | 4.343 |
| Alto Paraíso | 3.652 | 7.918 | 7.418 | 10.588 | 9.756 | 7.673 | 8.163 | 7.900 | 7.308 | 9.276 |
| Ariquemes | 11.973 | 13.482 | 15.133 | 12.534 | 15.242 | 20.896 | 33.400 | 31.856 | 34.545 | 34.827 |
| Machadinho D'Oeste | 19.265 | 45.818 | 63.717 | 48.898 | 85.597 | 74.725 | 75.848 | 75.572 | 65.114 | 61.956 |
| Monte Negro | 9.577 | 16.563 | 17.295 | 22.634 | 23.373 | 27.763 | 40.012 | 39.812 | 40.625 | 33.716 |
| Humaitá (AM) | 210 | 315 | 684 | 418 | 437 | 483 | 723 | 1.342 | 3.240 | 3.089 |
| Rondônia | 592.001 | 871.278 | 1.030.373 | 1.020.284 | 1.084.738 | 1.147.323 | 1.339.691 | 1.334.565 | 1.424.169 | 1.251.098 |

Fonte: IBGE, PPM, SIDRA tabela 74 (variáveis 106 e 215, categoria 2682).  
Consulta: `https://apisidra.ibge.gov.br/values/t/74/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/106,215/p/last%2010/c80/2682,2685,2687?formato=json`  
Arquivo bruto: `dados/ppm_74_origem_animal_regiao_2016_2025.json`

Vacas ordenhadas (cabeças):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Var. 2018-25 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 18.830 | 29.531 | 43.531 | 42.009 | 24.798 | 21.325 | 18.664 | 17.036 | 15.100 | 13.920 | -68% |
| Candeias do Jamari | 5.093 | 8.796 | 12.662 | 9.203 | 6.850 | 7.721 | 4.370 | 4.232 | 4.485 | 3.482 | -73% |
| Itapuã do Oeste | 3.420 | 3.929 | 5.635 | 5.437 | 3.133 | 2.547 | 1.690 | 1.396 | 1.533 | 1.348 | -76% |
| Nova Mamoré | 33.191 | 40.331 | 39.191 | 52.528 | 29.090 | 20.888 | 21.469 | 15.121 | 18.233 | 14.304 | -64% |
| Guajará-Mirim | 1.807 | 1.880 | 1.935 | 2.409 | 2.032 | 1.182 | 1.457 | 1.188 | 1.120 | 934 | -52% |
| Buritis | 18.874 | 20.858 | 30.134 | 24.374 | 14.934 | 13.753 | 13.149 | 14.170 | 12.220 | 10.160 | -66% |
| Campo Novo de Rondônia | 16.799 | 24.201 | 31.862 | 30.443 | 18.465 | 13.398 | 13.127 | 13.449 | 12.311 | 11.890 | -63% |
| Cujubim | 7.584 | 10.179 | 14.512 | 15.800 | 10.034 | 7.470 | 7.784 | 8.814 | 8.278 | 7.299 | -50% |
| Rio Crespo | 1.492 | 1.906 | 2.390 | 1.923 | 1.453 | 468 | 552 | 536 | 595 | 667 | -72% |
| Alto Paraíso | 3.703 | 5.813 | 5.361 | 6.522 | 4.817 | 2.959 | 2.173 | 2.186 | 1.820 | 2.249 | -58% |
| Ariquemes | 10.844 | 9.117 | 11.744 | 11.126 | 8.031 | 7.439 | 7.588 | 7.109 | 6.843 | 5.919 | -50% |
| Machadinho D'Oeste | 19.202 | 38.109 | 47.675 | 52.940 | 46.151 | 28.041 | 20.601 | 21.040 | 17.171 | 16.233 | -66% |
| Monte Negro | 9.835 | 11.850 | 12.120 | 18.541 | 15.502 | 9.884 | 10.313 | 9.043 | 8.662 | 7.655 | -37% |
| Humaitá (AM) | 450 | 600 | 880 | 950 | 975 | 1.012 | 1.400 | 1.440 | 1.480 | 1.400 | +59% |
| Rondônia | 600.065 | 692.798 | 843.671 | 832.531 | 539.048 | 412.619 | 366.285 | 354.715 | 340.655 | 291.772 | -65% |

Fonte: IBGE, PPM, SIDRA tabela 94 (variável 107).  
Consulta: `https://apisidra.ibge.gov.br/values/t/94/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/107/p/last%2010?formato=json`  
Arquivo bruto: `dados/ppm_94_vacas_ordenhadas_regiao_2016_2025.json`

### 1.4 Ovos de galinha e mel

Produção de ovos de galinha (mil dúzias):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Var. 2016-25 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 513 | 1.859 | 1.623 | 2.199 | 4.146 | 4.320 | 3.820 | 3.791 | 3.455 | 4.260 | +730% |
| Candeias do Jamari | 179 | 151 | 147 | 84 | 172 | 167 | 212 | 210 | 201 | 212 | +18% |
| Itapuã do Oeste | 74 | 85 | 71 | 49 | 62 | 59 | 127 | 184 | 170 | 169 | +128% |
| Nova Mamoré | 329 | 362 | 266 | 133 | 270 | 240 | 320 | 211 | 250 | 317 | -4% |
| Guajará-Mirim | 44 | 49 | 42 | 38 | 73 | 51 | 59 | 218 | 200 | 171 | +289% |
| Buritis | 247 | 339 | 295 | 188 | 214 | 251 | 294 | 186 | 247 | 330 | +34% |
| Campo Novo de Rondônia | 148 | 177 | 143 | 102 | 149 | 189 | 199 | 280 | 266 | 239 | +61% |
| Cujubim | 138 | 180 | 149 | 150 | 136 | 126 | 159 | 239 | 246 | 185 | +34% |
| Rio Crespo | 48 | 48 | 39 | 26 | 15 | 18 | 18 | 20 | 20 | 30 | -38% |
| Alto Paraíso | 96 | 124 | 113 | 794 | 119 | 364 | 411 | 557 | 341 | 347 | +261% |
| Ariquemes | 285 | 445 | 418 | 221 | 279 | 285 | 298 | 224 | 225 | 265 | -7% |
| Machadinho D'Oeste | 239 | 335 | 333 | 237 | 342 | 367 | 402 | 473 | 489 | 423 | +77% |
| Monte Negro | 182 | 218 | 178 | 69 | 124 | 159 | 207 | 181 | 161 | 181 | -1% |
| Humaitá (AM) | 17 | 27 | 28 | 30 | 30 | 32 | 63 | 240 | 324 | 540 | +3.076% |
| Rondônia | 17.204 | 24.031 | 23.447 | 20.178 | 22.439 | 24.098 | 26.450 | 26.523 | 31.518 | 34.746 | +102% |

Valor da produção de ovos (R$ mil):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 2.442 | 9.167 | 8.391 | 6.904 | 21.971 | 22.681 | 26.204 | 28.280 | 26.600 | 33.061 |
| Candeias do Jamari | 851 | 691 | 709 | 429 | 886 | 900 | 1.586 | 1.706 | 1.590 | 1.884 |
| Itapuã do Oeste | 354 | 372 | 323 | 237 | 309 | 315 | 878 | 1.465 | 1.356 | 1.481 |
| Nova Mamoré | 1.569 | 1.649 | 1.264 | 672 | 1.388 | 1.296 | 2.343 | 1.766 | 2.012 | 2.862 |
| Guajará-Mirim | 210 | 242 | 218 | 173 | 363 | 266 | 422 | 1.773 | 1.569 | 1.516 |
| Buritis | 1.185 | 1.570 | 1.432 | 931 | 1.091 | 1.364 | 1.891 | 1.381 | 1.834 | 2.932 |
| Campo Novo de Rondônia | 696 | 813 | 688 | 516 | 764 | 1.047 | 1.285 | 2.083 | 1.951 | 2.152 |
| Cujubim | 661 | 828 | 726 | 749 | 715 | 671 | 1.032 | 1.889 | 1.943 | 1.669 |
| Rio Crespo | 230 | 220 | 186 | 128 | 75 | 95 | 117 | 152 | 143 | 268 |
| Alto Paraíso | 458 | 561 | 537 | 2.477 | 551 | 1.682 | 2.517 | 4.008 | 2.156 | 2.526 |
| Ariquemes | 1.355 | 2.070 | 2.047 | 1.105 | 1.420 | 1.496 | 1.896 | 1.667 | 1.663 | 2.325 |
| Machadinho D'Oeste | 1.135 | 1.623 | 1.699 | 1.278 | 1.760 | 1.989 | 2.600 | 3.661 | 3.632 | 3.757 |
| Monte Negro | 874 | 1.071 | 918 | 366 | 641 | 890 | 1.328 | 1.384 | 1.193 | 1.598 |
| Humaitá (AM) | 48 | 92 | 99 | 120 | 122 | 153 | 315 | 1.260 | 1.944 | 3.348 |
| Rondônia | 81.533 | 115.852 | 118.631 | 72.145 | 108.403 | 127.042 | 171.031 | 195.600 | 222.023 | 265.261 |

Ovos produzidos por habitante em 2025 (produção em unidades dividida pela população estimada de 2025):

| Território | Ovos (mil dúzias) | População 2025 | Ovos por habitante/ano |
| --- | ---: | ---: | ---: |
| Porto Velho | 4.260 | 517.709 | 99 |
| Norte de RO (13 mun.) | 7.129 | 855.887 | 100 |
| Rondônia | 34.746 | 1.751.950 | 238 |
| Brasil | 5.735.701 | 213.421.037 | 323 |

Fonte: IBGE, PPM (SIDRA 74) e Estimativas de População (SIDRA 6579); cálculo próprio. A produção inclui ovos para incubação.  
Consultas: `https://apisidra.ibge.gov.br/values/t/74/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/106,215/p/last%2010/c80/2682,2685,2687?formato=json`; `https://apisidra.ibge.gov.br/values/t/74/n1/all/v/106,215/p/last%201/c80/2682,2685,2687?formato=json`; `https://apisidra.ibge.gov.br/values/t/6579/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/9324/p/last%206?formato=json`; `https://apisidra.ibge.gov.br/values/t/6579/n1/all/v/9324/p/last%203?formato=json`

Mel de abelha (kg):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 1.381 | 4.330 | 4.870 | 3.400 | 3.559 | 4.000 | 5.000 | 30.000 | 33.000 | 45.000 |
| Candeias do Jamari | - | - | - | - | - | 3.600 | 3.000 | 2.690 | 2.200 | 2.000 |
| Itapuã do Oeste | 645 | 1.330 | 1.277 | 900 | 887 | 1.200 | 1.000 | 1.550 | 1.480 | 1.320 |
| Nova Mamoré | 134 | 690 | 675 | 300 | 312 | - | - | 50 | 55 | 720 |
| Guajará-Mirim | 88 | 140 | 147 | 270 | 269 | 100 | 90 | 80 | 82 | 95 |
| Buritis | - | 200 | 185 | 200 | 203 | 400 | 450 | 590 | 530 | 725 |
| Campo Novo de Rondônia | 363 | 299 | 275 | 270 | 277 | - | - | 30 | 60 | 645 |
| Cujubim | 1.273 | 560 | 512 | 720 | 754 | 1.650 | 1.480 | 1.290 | 1.300 | 1.250 |
| Rio Crespo | 277 | 1.050 | 1.175 | 600 | 594 | 800 | 1.000 | 900 | 912 | 920 |
| Alto Paraíso | 375 | 400 | 450 | 1.600 | 1.526 | 1.000 | 630 | 730 | 3.000 | 3.150 |
| Ariquemes | 930 | 1.000 | 960 | 1.210 | 1.251 | 460 | 630 | 870 | 1.560 | 3.050 |
| Machadinho D'Oeste | 740 | 600 | 634 | 400 | 387 | 386 | 800 | 730 | 810 | 885 |
| Monte Negro | 113 | 70 | 63 | 61 | 60 | - | - | 50 | 520 | 480 |
| Humaitá (AM) | 5.000 | 5.000 | 5.000 | 5.000 | 5.250 | 5.320 | 5.335 | 5.250 | 5.635 | 5.400 |
| Rondônia | 89.981 | 81.147 | 81.305 | 98.024 | 98.262 | 171.663 | 187.910 | 219.514 | 237.592 | 296.316 |

Valor da produção de mel em 2025: RO R$ 11.468 mil; PVH R$ 1.733 mil. O salto de PVH de 5.000 kg (2022) para 30.000 kg (2023) sugere revisão de cadastro e deve ser lido com cautela.

Fonte: IBGE, PPM, SIDRA tabela 74 (categorias 2685 e 2687).  
Consulta: `https://apisidra.ibge.gov.br/values/t/74/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/106,215/p/last%2010/c80/2682,2685,2687?formato=json`  
Arquivo bruto: `dados/ppm_74_origem_animal_regiao_2016_2025.json`

### 1.5 Aquicultura

Produção de peixes, soma de todas as espécies (toneladas):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 2.734 | 2.221 | 1.713 | 1.597 | 1.676 | 2.282 | 2.220 | 2.078 | 1.741 | 1.701 |
| Candeias do Jamari | 686 | 1.092 | 632 | 682 | 639 | 247 | 270 | 275 | 387 | 435 |
| Itapuã do Oeste | 490 | 271 | 282 | 270 | 264 | 308 | 371 | 323 | 436 | 525 |
| Nova Mamoré | 228 | 155 | 140 | 153 | 145 | 459 | 507 | 479 | 450 | 467 |
| Guajará-Mirim | 12 | 19 | 393 | 387 | 397 | 56 | 61 | 49 | 54 | 95 |
| Buritis | 503 | 697 | 535 | 521 | 527 | 747 | 824 | 978 | 878 | 1.001 |
| Campo Novo de Rondônia | 848 | 524 | 426 | 429 | 438 | 678 | 741 | 969 | 1.367 | 1.631 |
| Cujubim | 5.287 | 6.373 | 5.145 | 5.057 | 5.003 | 2.918 | 2.959 | 3.013 | 5.086 | 6.038 |
| Rio Crespo | 5.053 | 5.092 | 3.077 | 2.863 | 2.636 | 1.706 | 1.495 | 1.526 | 2.631 | 2.866 |
| Alto Paraíso | 1.129 | 1.330 | 695 | 655 | 610 | 350 | 369 | 349 | 695 | 808 |
| Ariquemes | 13.185 | 14.083 | 11.459 | 10.879 | 10.516 | 15.920 | 14.043 | 13.910 | 13.957 | 16.265 |
| Machadinho D'Oeste | 2.636 | 3.065 | 2.341 | 2.342 | 2.471 | 3.153 | 3.088 | 2.884 | 2.591 | 2.612 |
| Monte Negro | 1.959 | 1.779 | 2.714 | 2.498 | 2.378 | 1.249 | 1.041 | 1.006 | 831 | 978 |
| Humaitá (AM) | 120 | 120 | 142 | 150 | 165 | 185 | 190 | 154 | 150 | 170 |
| Rondônia | 59.266 | 58.704 | 50.181 | 48.766 | 48.356 | 59.125 | 56.412 | 54.571 | 59.597 | 64.755 |

A soma das espécies confere com a categoria agregada "Peixes" que o IBGE passou a publicar em 2025 (PVH 1.701 t; RO 64.755 t).

Fonte: IBGE, PPM, SIDRA tabela 3940 (variável 4146, soma das 18 categorias de peixes, convertida de kg para t).  
Consulta: `https://apisidra.ibge.gov.br/values/t/3940/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/4146/p/last%2010/c654/all?formato=json`  
Arquivo bruto: `dados/ppm_3940_aquicultura_todas_especies_regiao_2016_2025.json`

Tambaqui (toneladas):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 2.307 | 1.871 | 1.402 | 1.294 | 1.376 | 2.208 | 2.151 | 1.988 | 1.619 | 1.615 |
| Candeias do Jamari | 565 | 918 | 525 | 576 | 533 | 175 | 194 | 193 | 299 | 350 |
| Itapuã do Oeste | 411 | 227 | 238 | 229 | 223 | 237 | 296 | 278 | 382 | 447 |
| Nova Mamoré | 193 | 131 | 117 | 129 | 120 | 442 | 491 | 452 | 420 | 432 |
| Guajará-Mirim | 10 | 16 | 330 | 322 | 335 | 48 | 54 | 43 | 46 | 82 |
| Buritis | 293 | 394 | 324 | 308 | 300 | 706 | 784 | 825 | 735 | 836 |
| Campo Novo de Rondônia | 711 | 443 | 357 | 362 | 372 | 630 | 700 | 828 | 1.221 | 1.428 |
| Cujubim | 4.511 | 5.296 | 4.279 | 4.166 | 4.106 | 2.896 | 2.941 | 2.496 | 4.491 | 5.368 |
| Rio Crespo | 4.375 | 4.400 | 2.622 | 2.398 | 2.171 | 1.650 | 1.441 | 1.234 | 2.328 | 2.522 |
| Alto Paraíso | 950 | 1.124 | 587 | 543 | 490 | 266 | 296 | 264 | 609 | 698 |
| Ariquemes | 11.512 | 12.312 | 9.982 | 9.376 | 8.949 | 13.981 | 12.190 | 11.488 | 11.698 | 13.828 |
| Machadinho D'Oeste | 2.096 | 2.439 | 1.874 | 1.847 | 1.985 | 3.121 | 3.057 | 2.661 | 2.346 | 2.310 |
| Monte Negro | 1.538 | 1.407 | 2.163 | 1.970 | 1.839 | 1.230 | 1.023 | 980 | 732 | 856 |
| Humaitá (AM) | 120 | 120 | 142 | 150 | 165 | 185 | 190 | 154 | 150 | 170 |
| Rondônia | 49.640 | 49.210 | 41.554 | 40.141 | 39.661 | 53.019 | 50.671 | 47.141 | 52.929 | 57.378 |

Valor total da produção da aquicultura (R$ mil):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 16.944 | 13.915 | 11.390 | 11.378 | 12.289 | 19.080 | 18.354 | 21.685 | 23.050 | 23.541 |
| Candeias do Jamari | 4.407 | 6.749 | 4.130 | 4.803 | 4.632 | 2.297 | 2.800 | 3.005 | 5.002 | 5.497 |
| Itapuã do Oeste | 5.237 | 5.052 | 5.261 | 5.758 | 5.276 | 6.351 | 8.014 | 4.218 | 6.277 | 7.095 |
| Nova Mamoré | 1.415 | 1.001 | 949 | 1.123 | 1.040 | 4.001 | 4.670 | 4.967 | 5.655 | 5.849 |
| Guajará-Mirim | 79 | 127 | 2.685 | 2.805 | 2.976 | 488 | 580 | 554 | 693 | 1.174 |
| Buritis | 3.702 | 5.129 | 4.047 | 4.251 | 4.474 | 6.185 | 7.915 | 10.449 | 10.910 | 11.770 |
| Campo Novo de Rondônia | 5.628 | 3.402 | 2.846 | 3.094 | 3.217 | 5.561 | 6.985 | 10.536 | 17.173 | 19.673 |
| Cujubim | 36.864 | 46.601 | 39.654 | 42.371 | 40.249 | 23.878 | 28.242 | 32.618 | 64.040 | 72.929 |
| Rio Crespo | 31.740 | 33.219 | 21.221 | 21.205 | 20.203 | 14.094 | 14.634 | 16.502 | 33.180 | 34.622 |
| Alto Paraíso | 7.273 | 8.803 | 4.832 | 5.015 | 4.719 | 3.287 | 3.993 | 3.935 | 8.651 | 9.784 |
| Ariquemes | 83.684 | 87.997 | 75.303 | 77.345 | 75.924 | 144.122 | 150.806 | 147.443 | 177.521 | 190.781 |
| Machadinho D'Oeste | 18.736 | 21.982 | 17.472 | 18.775 | 19.495 | 24.696 | 28.155 | 30.671 | 32.340 | 31.561 |
| Monte Negro | 13.890 | 12.725 | 20.308 | 19.816 | 18.696 | 10.510 | 10.318 | 10.708 | 10.333 | 11.670 |
| Humaitá (AM) | 720 | 720 | 994 | 1.200 | 1.238 | 1.480 | 2.470 | 2.215 | 2.311 | 2.443 |
| Rondônia | 442.209 | 429.028 | 397.080 | 417.146 | 413.560 | 538.853 | 598.950 | 593.953 | 762.759 | 791.839 |

Espécies e alevinos em 2025, Porto Velho e Rondônia:

| Produto | Unidade | PVH quantidade | PVH valor (R$ mil) | RO quantidade | RO valor (R$ mil) |
| --- | --- | ---: | ---: | ---: | ---: |
| Tambaqui | kg | 1.615.280 | 19.706 | 57.378.014 | 682.508 |
| Tambacu, tambatinga | kg | 16.580 | 214 | 4.447.794 | 53.856 |
| Pirarucu | kg | 8.800 | 136 | 726.984 | 11.651 |
| Pintado, cachara, cachapira e pintachara, surubim | kg | 22.508 | 360 | 1.372.783 | 22.046 |
| Pirapitinga | kg | 8.720 | 112 | 339.259 | 4.030 |
| Tilápia | kg | 10.100 | 141 | 117.716 | 1.616 |
| Matrinxã | kg | 1.480 | 21 | 26.541 | 350 |
| Outros peixes | kg | 3.200 | 40 | 44.700 | 584 |
| Alevinos | milheiros | 4.730 | 2.617 | 32.942 | 11.100 |

Fonte: IBGE, PPM, SIDRA tabela 3940 (variáveis 4146 e 215, classificação 654).  
Consulta: `https://apisidra.ibge.gov.br/values/t/3940/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/4146,215/p/last%2010/c654/0,79366,32876,32875,32874,32873,32877,32872,32869,32881,32886?formato=json`  
Arquivo bruto: `dados/ppm_3940_aquicultura_regiao_2016_2025.json`

Doze maiores produtores de peixe de RO em 2025:

| Posição | Município | Peixes (t) | % de RO |
| ---: | --- | ---: | ---: |
| 1 | Ariquemes | 16.265 | 25,1% |
| 2 | Cujubim | 6.038 | 9,3% |
| 3 | Theobroma | 3.920 | 6,1% |
| 4 | Urupá | 3.154 | 4,9% |
| 5 | Rio Crespo | 2.866 | 4,4% |
| 6 | Ouro Preto do Oeste | 2.810 | 4,3% |
| 7 | Machadinho D'Oeste | 2.612 | 4,0% |
| 8 | Cacaulândia | 2.331 | 3,6% |
| 9 | Alta Floresta D'Oeste | 2.119 | 3,3% |
| 10 | Primavera de Rondônia | 1.785 | 2,8% |
| 11 | Jaru | 1.780 | 2,7% |
| 12 | Porto Velho | 1.701 | 2,6% |

Fonte: IBGE, PPM, SIDRA tabela 3940 (categoria 79366 Peixes).  
Consulta: `https://apisidra.ibge.gov.br/values/t/3940/n6/in%20n3%2011/v/4146,215/p/last%201/c654/79366,32876?formato=json`  
Arquivo bruto: `dados/ppm_3940_aquicultura_todos_municipios_ro_2025.json`

## 2. Agricultura (Produção Agrícola Municipal, 2016 a 2025)

### 2.1 Soja: expansão no norte de Rondônia

Área plantada de soja (hectares):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 7.600 | 9.650 | 9.650 | 10.650 | 17.871 | 13.100 | 31.100 | 52.336 | 46.994 | 55.368 |
| Candeias do Jamari | 1.000 | 5.000 | 5.000 | 6.000 | 9.343 | 1.200 | 23.100 | 45.541 | 30.894 | 32.131 |
| Itapuã do Oeste | 1.498 | 1.860 | 1.647 | 2.793 | 2.741 | 3.370 | 14.790 | 23.480 | 23.500 | 16.518 |
| Nova Mamoré | - | 300 | - | 300 | 1.000 | 3.200 | 4.540 | 8.893 | 11.551 | 12.560 |
| Guajará-Mirim | - | - | - | - | - | - | - | 5.410 | 9.625 | 9.736 |
| Buritis | - | - | - | - | - | 220 | 710 | 1.100 | 1.237 | 1.500 |
| Campo Novo de Rondônia | - | - | 10 | 174 | 175 | 240 | 211 | 500 | 914 | 1.328 |
| Cujubim | 3.500 | 5.995 | 8.446 | 16.414 | 24.710 | 19.868 | 20.189 | 22.814 | 27.291 | 29.890 |
| Rio Crespo | 7.600 | 12.575 | 16.146 | 21.850 | 33.916 | 26.410 | 32.571 | 32.571 | 35.494 | 35.568 |
| Alto Paraíso | 5.100 | 6.189 | 9.174 | 24.112 | 18.047 | 19.096 | 21.084 | 23.138 | 29.566 | 42.374 |
| Ariquemes | 2.078 | 3.321 | 5.600 | 7.893 | 7.782 | 6.979 | 9.191 | 13.106 | 15.980 | 14.933 |
| Machadinho D'Oeste | 4.180 | 4.941 | 8.300 | 9.300 | 14.438 | 14.209 | 17.049 | 18.821 | 15.500 | 17.783 |
| Monte Negro | - | - | - | - | - | - | - | - | - | - |
| Humaitá (AM) | - | - | - | 2.500 | 2.700 | 3.000 | 4.800 | 6.537 | 17.000 | 5.460 |
| Rondônia | 246.171 | 280.103 | 300.816 | 344.551 | 392.642 | 400.459 | 489.526 | 589.983 | 643.639 | 692.908 |

| Indicador | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Norte de RO (13 mun.), ha | 32.556 | 49.831 | 63.973 | 99.486 | 130.023 | 107.892 | 174.535 | 247.710 | 248.546 | 269.689 |
| Participação na área de RO | 13,2% | 17,8% | 21,3% | 28,9% | 33,1% | 26,9% | 35,7% | 42,0% | 38,6% | 38,9% |

Quantidade produzida de soja (toneladas):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 24.320 | 30.880 | 30.880 | 34.080 | 57.187 | 41.920 | 112.000 | 181.812 | 163.234 | 207.519 |
| Candeias do Jamari | 2.700 | 13.500 | 13.500 | 18.600 | 25.226 | 3.360 | 62.370 | 157.626 | 105.657 | 120.170 |
| Itapuã do Oeste | 4.044 | 6.696 | 4.446 | 7.820 | 7.491 | 9.210 | 48.807 | 79.703 | 81.075 | 55.861 |
| Nova Mamoré | - | 690 | - | 2.300 | 2.760 | 9.360 | 16.344 | 31.425 | 39.620 | 46.974 |
| Guajará-Mirim | - | - | - | - | - | - | - | 15.841 | 32.725 | 36.461 |
| Buritis | - | - | - | - | - | 726 | 2.343 | 4.180 | 4.057 | 5.770 |
| Campo Novo de Rondônia | - | - | 24 | 522 | 525 | 792 | 760 | 1.880 | 3.016 | 5.120 |
| Cujubim | 10.500 | 17.985 | 24.324 | 45.959 | 69.188 | 48.217 | 65.224 | 83.271 | 99.612 | 109.199 |
| Rio Crespo | 25.080 | 39.533 | 50.076 | 66.120 | 104.461 | 87.153 | 119.491 | 120.593 | 126.359 | 122.205 |
| Alto Paraíso | 16.106 | 21.882 | 29.966 | 83.593 | 64.052 | 71.940 | 84.751 | 87.238 | 101.116 | 160.274 |
| Ariquemes | 6.857 | 10.959 | 16.800 | 24.592 | 25.497 | 22.731 | 31.732 | 46.230 | 52.734 | 53.859 |
| Machadinho D'Oeste | 13.974 | 17.788 | 28.320 | 32.304 | 50.433 | 48.953 | 58.162 | 70.069 | 52.700 | 69.354 |
| Monte Negro | - | - | - | - | - | - | - | - | - | - |
| Humaitá (AM) | - | - | - | 7.500 | 8.000 | 10.000 | 10.000 | 18.000 | 46.818 | 17.745 |
| Rondônia | 759.928 | 913.454 | 1.000.311 | 1.190.195 | 1.348.724 | 1.352.087 | 1.750.249 | 2.131.535 | 2.221.610 | 2.592.885 |

Valor da produção de soja (R$ mil):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 29.792 | 38.600 | 38.600 | 42.600 | 72.438 | 67.072 | 292.891 | 420.655 | 273.396 | 401.300 |
| Candeias do Jamari | 2.760 | 13.500 | 14.625 | 20.150 | 30.624 | 5.544 | 165.281 | 367.280 | 175.232 | 229.885 |
| Itapuã do Oeste | 4.152 | 9.575 | 5.558 | 9.775 | 9.575 | 15.749 | 128.572 | 179.380 | 126.963 | 107.041 |
| Nova Mamoré | - | 1.006 | - | 2.990 | 2.528 | 17.622 | 43.377 | 71.669 | 64.378 | 91.036 |
| Guajará-Mirim | - | - | - | - | - | - | - | 37.486 | 54.005 | 70.443 |
| Buritis | - | - | - | - | - | 1.646 | 6.881 | 9.461 | 7.475 | 10.916 |
| Campo Novo de Rondônia | - | - | 19 | 557 | 1.050 | 1.959 | 2.179 | 4.268 | 5.359 | 9.462 |
| Cujubim | 17.500 | 16.187 | 27.567 | 49.406 | 80.662 | 123.025 | 186.310 | 190.829 | 173.325 | 206.954 |
| Rio Crespo | 27.170 | 39.533 | 58.422 | 77.140 | 124.804 | 222.980 | 329.439 | 266.240 | 222.813 | 233.167 |
| Alto Paraíso | 15.703 | 23.341 | 36.958 | 89.862 | 81.128 | 179.850 | 246.477 | 192.259 | 177.460 | 303.623 |
| Ariquemes | 6.686 | 11.324 | 18.480 | 26.232 | 29.360 | 58.506 | 91.584 | 106.682 | 93.540 | 101.686 |
| Machadinho D'Oeste | 14.404 | 17.788 | 31.152 | 35.534 | 61.833 | 118.926 | 154.714 | 160.381 | 89.238 | 131.322 |
| Monte Negro | - | - | - | - | - | - | - | - | - | - |
| Humaitá (AM) | - | - | - | 9.000 | 10.000 | 13.000 | 25.000 | 26.100 | 67.886 | 24.843 |
| Rondônia | 779.838 | 951.525 | 999.713 | 1.217.348 | 1.676.618 | 3.360.818 | 4.763.543 | 5.003.640 | 3.727.182 | 4.897.602 |

Fonte: IBGE, PAM, SIDRA tabela 5457 (variáveis 8331, 214 e 215; produto 40124).  
Consulta: `https://apisidra.ibge.gov.br/values/t/5457/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/8331,216,214,112,215/p/last%2010/c782/40124,40122,40141,40139,40138,40119,45982,40136,40102,40092,40120,0?formato=json`  
Arquivo bruto: `dados/pam_5457_lavouras_regiao_2016_2025.json`

Quinze maiores municípios de RO em área de soja (hectares) e produção em 2025 (t):

| Posição | Município | 2015 | 2020 | 2023 | 2024 | 2025 | Produção 2025 (t) |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Corumbiara | 39.450 | 40.500 | 47.557 | 54.743 | 56.895 | 194.581 |
| 2 | Porto Velho (norte) | 7.200 | 17.871 | 52.336 | 46.994 | 55.368 | 207.519 |
| 3 | Pimenteiras do Oeste | 24.000 | 37.352 | 50.000 | 64.000 | 51.726 | 206.704 |
| 4 | Chupinguaia | 25.000 | 35.500 | 37.262 | 44.269 | 50.000 | 192.000 |
| 5 | Vilhena | 48.050 | 54.000 | 43.211 | 42.514 | 43.221 | 166.401 |
| 6 | Alto Paraíso (norte) | 2.500 | 18.047 | 23.138 | 29.566 | 42.374 | 160.274 |
| 7 | Cerejeiras | 27.000 | 36.150 | 35.121 | 40.000 | 38.000 | 138.380 |
| 8 | Cabixi | 21.050 | 24.950 | 30.781 | 32.000 | 35.783 | 150.289 |
| 9 | Rio Crespo (norte) | 6.065 | 33.916 | 32.571 | 35.494 | 35.568 | 122.205 |
| 10 | São Miguel do Guaporé | 8.000 | 10.060 | 26.239 | 30.971 | 34.200 | 126.198 |
| 11 | Candeias do Jamari (norte) | 2.500 | 9.343 | 45.541 | 30.894 | 32.131 | 120.170 |
| 12 | Cujubim (norte) | 2.060 | 24.710 | 22.814 | 27.291 | 29.890 | 109.199 |
| 13 | Machadinho D'Oeste (norte) | 1.404 | 14.438 | 18.821 | 15.500 | 17.783 | 69.354 |
| 14 | São Francisco do Guaporé | 0 | 1.500 | 6.600 | 9.461 | 16.598 | 61.247 |
| 15 | Itapuã do Oeste (norte) | 1.260 | 2.741 | 23.480 | 23.500 | 16.518 | 55.861 |

Fonte: IBGE, PAM, SIDRA tabela 5457, todos os municípios de RO.  
Consulta: `https://apisidra.ibge.gov.br/values/t/5457/n6/in%20n3%2011/v/8331,214,215/p/2015,2020,2023,2024,2025/c782/40124?formato=json`  
Arquivo bruto: `dados/pam_5457_soja_todos_municipios_ro_2015_2020_2023_2024_2025.json`

### 2.2 Milho

Área plantada de milho (hectares):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 5.638 | 12.081 | 12.081 | 19.725 | 23.651 | 12.405 | 16.250 | 19.068 | 21.000 | 23.015 |
| Candeias do Jamari | 800 | 800 | 800 | 2.000 | 2.200 | 2.400 | 17.900 | 9.150 | 9.630 | 10.509 |
| Itapuã do Oeste | 800 | 740 | 770 | 850 | 300 | 367 | 7.920 | 3.050 | 8.005 | 11.119 |
| Nova Mamoré | 836 | 836 | 842 | 1.360 | 1.300 | 1.200 | 4.250 | 1.400 | 1.600 | 3.328 |
| Guajará-Mirim | 40 | 45 | 45 | 45 | 50 | 50 | 150 | 165 | 2.100 | 1.150 |
| Buritis | 220 | 220 | 220 | 280 | 250 | 900 | 1.035 | 2.035 | 2.175 | 1.878 |
| Campo Novo de Rondônia | 330 | 330 | 350 | 524 | 524 | 420 | 420 | 420 | 420 | 790 |
| Cujubim | 765 | 925 | 840 | 840 | 840 | 2.350 | 4.350 | 4.300 | 12.837 | 20.269 |
| Rio Crespo | 3.500 | 3.500 | 2.600 | 2.750 | 2.750 | 8.150 | 12.500 | 12.000 | 16.684 | 25.070 |
| Alto Paraíso | 1.080 | 580 | 184 | 3.080 | 1.080 | 10.728 | 5.060 | 9.080 | 12.100 | 20.150 |
| Ariquemes | 712 | 975 | 1.000 | 1.400 | 1.600 | 1.900 | 2.400 | 2.370 | 7.881 | 11.150 |
| Machadinho D'Oeste | 1.150 | 600 | 560 | 140 | 140 | 350 | 700 | 7.700 | 7.425 | 12.240 |
| Monte Negro | 60 | 30 | 45 | 65 | 80 | 110 | 150 | 155 | 70 | 75 |
| Humaitá (AM) | 30 | 30 | 260 | 250 | 250 | 240 | - | - | 2.500 | 3.223 |
| Rondônia | 166.818 | 215.716 | 185.413 | 225.372 | 246.609 | 295.980 | 322.237 | 356.552 | 349.695 | 491.121 |

Quantidade produzida de milho (toneladas):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 20.454 | 57.963 | 57.965 | 77.392 | 96.076 | 51.438 | 73.125 | 83.932 | 96.856 | 107.447 |
| Candeias do Jamari | 1.180 | 2.160 | 1.200 | 12.000 | 13.200 | 14.400 | 79.400 | 41.740 | 47.471 | 44.003 |
| Itapuã do Oeste | 1.870 | 2.175 | 2.198 | 2.390 | 895 | 1.087 | 37.890 | 16.350 | 39.856 | 53.362 |
| Nova Mamoré | 1.003 | 1.665 | 1.660 | 2.352 | 2.120 | 1.922 | 18.050 | 5.092 | 7.635 | 13.957 |
| Guajará-Mirim | 90 | 103 | 103 | 103 | 114 | 161 | 397 | 443 | 10.150 | 5.397 |
| Buritis | 431 | 433 | 433 | 587 | 544 | 2.127 | 3.126 | 7.651 | 8.410 | 7.730 |
| Campo Novo de Rondônia | 288 | 288 | 690 | 1.190 | 1.190 | 1.505 | 1.692 | 1.776 | 1.710 | 2.708 |
| Cujubim | 1.987 | 2.498 | 2.106 | 3.297 | 3.297 | 10.545 | 18.080 | 20.280 | 63.530 | 101.324 |
| Rio Crespo | 6.850 | 8.575 | 7.150 | 7.563 | 7.563 | 34.230 | 67.500 | 64.800 | 80.080 | 125.244 |
| Alto Paraíso | 2.834 | 1.484 | 419 | 10.164 | 3.564 | 30.264 | 21.204 | 32.688 | 53.315 | 96.525 |
| Ariquemes | 2.450 | 3.330 | 3.600 | 5.040 | 5.760 | 6.840 | 11.400 | 11.320 | 34.889 | 53.941 |
| Machadinho D'Oeste | 3.330 | 2.088 | 1.881 | 344 | 344 | 872 | 3.660 | 36.720 | 35.771 | 58.436 |
| Monte Negro | 60 | 45 | 68 | 87 | 108 | 219 | 387 | 630 | 237 | 252 |
| Humaitá (AM) | 60 | 60 | 550 | 500 | 480 | 477 | - | - | 7.500 | 10.500 |
| Rondônia | 602.411 | 933.956 | 735.150 | 1.004.717 | 1.036.905 | 1.232.783 | 1.485.546 | 1.705.199 | 1.721.713 | 2.401.298 |

Fonte: IBGE, PAM, SIDRA tabela 5457 (produto 40122).  
Consulta: `https://apisidra.ibge.gov.br/values/t/5457/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/8331,216,214,112,215/p/last%2010/c782/40124,40122,40141,40139,40138,40119,45982,40136,40102,40092,40120,0?formato=json`  
Arquivo bruto: `dados/pam_5457_lavouras_regiao_2016_2025.json`

### 2.3 Demais lavouras em Porto Velho e em Rondônia

Porto Velho: área colhida, ha

| Produto | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Café (em grão) Canephora | 5.314 | 2.297 | 2.297 | 2.357 | 2.940 | 3.223 | 2.150 | 3.640 | 2.595 | 1.120 |
| Cacau (em amêndoa) | 506 | 526 | 506 | 343 | 363 | 363 | 363 | 363 | 298 | 298 |
| Mandioca | 7.673 | 9.413 | 8.616 | 8.666 | 8.746 | 5.555 | 7.413 | 7.413 | 8.660 | 7.130 |
| Açaí | - | 17 | 94 | 66 | 165 | 70 | 96 | 88 | 125 | 135 |
| Banana (cacho) | 2.095 | 3.031 | 845 | 915 | 1.180 | 1.180 | 2.365 | 2.647 | 2.717 | 2.670 |
| Arroz (em casca) | 9.225 | 9.325 | 9.225 | 11.025 | 14.025 | 5.900 | 5.000 | 5.100 | 6.300 | 5.360 |
| Abacaxi* | 152 | 99 | 112 | 59 | 115 | 45 | 267 | 203 | 257 | 283 |
| Melancia | 330 | 77 | 79 | 107 | 198 | 170 | 217 | 180 | 200 | 50 |

Porto Velho: quantidade produzida, t; abacaxi em mil frutos

| Produto | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Café (em grão) Canephora | 6.376 | 8.268 | 3.216 | 3.300 | 5.012 | 5.408 | 4.330 | 10.061 | 6.837 | 2.778 |
| Cacau (em amêndoa) | 223 | 231 | 222 | 74 | 78 | 132 | 123 | 159 | 149 | 193 |
| Mandioca | 133.884 | 169.434 | 155.088 | 155.988 | 157.428 | 99.990 | 134.174 | 134.174 | 169.906 | 135.420 |
| Açaí | - | 134 | 590 | 539 | 1.154 | 419 | 642 | 758 | 1.030 | 1.080 |
| Banana (cacho) | 18.648 | 8.091 | 15.080 | 7.403 | 9.547 | 9.547 | 19.135 | 21.416 | 22.867 | 48.620 |
| Arroz (em casca) | 44.280 | 24.245 | 23.985 | 28.665 | 36.465 | 15.930 | 13.250 | 13.260 | 19.358 | 17.156 |
| Abacaxi* | 3.040 | 2.277 | 2.327 | 1.388 | 2.650 | 800 | 2.780 | 6.090 | 6.425 | 5.094 |
| Melancia | 4.280 | 1.262 | 1.356 | 2.964 | 4.135 | 3.740 | 4.722 | 3.497 | 4.000 | 1.000 |

Porto Velho: valor da produção, R$ mil

| Produto | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Café (em grão) Canephora | 29.648 | 30.310 | 14.526 | 14.905 | 19.571 | 20.782 | 50.648 | 104.071 | 115.133 | 68.422 |
| Cacau (em amêndoa) | 1.896 | 1.155 | 1.332 | 444 | 507 | 1.676 | 1.538 | 2.002 | 7.228 | 9.841 |
| Mandioca | 121.624 | 203.751 | 170.597 | 171.587 | 286.579 | 141.967 | 214.678 | 320.037 | 332.334 | 256.383 |
| Açaí | - | 201 | 1.180 | 1.186 | 2.181 | 792 | 1.284 | 1.850 | 3.296 | 5.616 |
| Banana (cacho) | 27.972 | 8.900 | 37.700 | 13.325 | 23.868 | 29.596 | 49.014 | 56.752 | 94.567 | 164.518 |
| Arroz (em casca) | 30.450 | 12.527 | 12.392 | 14.810 | 28.564 | 9.717 | 17.667 | 17.901 | 35.353 | 23.590 |
| Abacaxi* | 5.816 | 2.846 | 4.421 | 2.568 | 5.274 | 1.760 | 5.868 | 16.193 | 23.708 | 16.713 |
| Melancia | 11.466 | 1.136 | 1.356 | 2.608 | 4.549 | 8.228 | 7.319 | 6.819 | 8.480 | 2.250 |

Rondônia: área colhida, ha

| Produto | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Café (em grão) Canephora | 79.317 | 71.605 | 64.850 | 61.800 | 63.751 | 60.934 | 57.445 | 46.413 | 45.345 | 43.454 |
| Cacau (em amêndoa) | 11.932 | 11.767 | 8.578 | 9.352 | 9.208 | 8.262 | 7.559 | 7.431 | 6.870 | 6.422 |
| Mandioca | 29.095 | 29.163 | 24.808 | 22.286 | 22.428 | 18.656 | 18.968 | 17.876 | 17.597 | 14.207 |
| Açaí | - | 253 | 277 | 268 | 356 | 223 | 321 | 329 | 358 | 360 |
| Banana (cacho) | 7.748 | 8.808 | 6.528 | 6.350 | 6.630 | 6.807 | 7.082 | 7.275 | 7.220 | 7.095 |
| Arroz (em casca) | 43.848 | 36.726 | 39.063 | 43.325 | 40.859 | 40.041 | 40.051 | 35.785 | 41.487 | 50.483 |
| Abacaxi* | 808 | 705 | 810 | 766 | 937 | 784 | 1.007 | 815 | 1.095 | 1.013 |
| Melancia | 1.254 | 862 | 933 | 1.024 | 816 | 723 | 801 | 893 | 936 | 1.609 |

Rondônia: quantidade produzida, t; abacaxi em mil frutos

| Produto | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Café (em grão) Canephora | 90.331 | 140.836 | 136.251 | 137.180 | 144.439 | 162.482 | 201.574 | 158.667 | 165.175 | 145.746 |
| Cacau (em amêndoa) | 5.272 | 5.055 | 3.653 | 5.105 | 5.078 | 5.152 | 5.017 | 5.053 | 8.716 | 7.813 |
| Mandioca | 664.928 | 658.268 | 583.319 | 521.258 | 503.922 | 417.748 | 404.950 | 374.483 | 361.016 | 290.409 |
| Açaí | - | 1.152 | 1.858 | 2.242 | 2.260 | 1.441 | 2.115 | 2.664 | 2.629 | 2.576 |
| Banana (cacho) | 76.603 | 76.468 | 99.878 | 82.757 | 83.975 | 94.806 | 81.946 | 83.057 | 81.649 | 101.852 |
| Arroz (em casca) | 138.175 | 104.749 | 109.651 | 123.940 | 112.848 | 114.942 | 121.408 | 113.220 | 146.638 | 197.234 |
| Abacaxi* | 16.281 | 16.878 | 17.336 | 17.870 | 23.299 | 18.121 | 21.466 | 22.305 | 23.581 | 19.993 |
| Melancia | 22.218 | 15.435 | 18.603 | 19.956 | 17.141 | 14.762 | 16.563 | 19.014 | 19.583 | 45.870 |

Rondônia: valor da produção, R$ mil

| Produto | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Café (em grão) Canephora | 457.826 | 812.601 | 659.000 | 577.248 | 644.191 | 1.133.424 | 2.237.381 | 1.622.861 | 2.825.713 | 3.202.100 |
| Cacau (em amêndoa) | 47.567 | 40.089 | 28.795 | 41.373 | 46.319 | 54.257 | 55.894 | 66.485 | 408.600 | 379.675 |
| Mandioca | 563.104 | 610.201 | 589.366 | 415.020 | 604.146 | 493.828 | 610.591 | 786.086 | 719.044 | 593.915 |
| Açaí | - | 1.728 | 3.594 | 4.611 | 4.253 | 2.814 | 4.163 | 6.819 | 8.755 | 12.669 |
| Banana (cacho) | 125.523 | 135.238 | 202.353 | 143.645 | 155.827 | 213.754 | 217.709 | 240.686 | 308.324 | 374.458 |
| Arroz (em casca) | 95.252 | 73.498 | 78.230 | 86.198 | 97.989 | 140.972 | 160.126 | 151.245 | 278.556 | 271.906 |
| Abacaxi* | 42.207 | 23.691 | 29.024 | 29.630 | 46.439 | 41.530 | 52.622 | 60.680 | 80.324 | 77.373 |
| Melancia | 32.081 | 14.157 | 18.803 | 18.443 | 17.820 | 21.917 | 26.297 | 34.945 | 44.360 | 111.260 |

Em Porto Velho e em RO todo o café é canephora (robusta/conilon): a linha "Café total" é idêntica e foi omitida. O açaí desta tabela é o cultivado; o extrativo está na seção 3.

Fonte: IBGE, PAM, SIDRA tabela 5457 (variáveis 216, 214 e 215).  
Consulta: `https://apisidra.ibge.gov.br/values/t/5457/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/8331,216,214,112,215/p/last%2010/c782/40124,40122,40141,40139,40138,40119,45982,40136,40102,40092,40120,0?formato=json`  
Arquivo bruto: `dados/pam_5457_lavouras_regiao_2016_2025.json`

Retrato de 2025 por município (quantidade em t; valor em R$ mil):

| Território | Mandioca (t) | Mandioca (R$ mil) | Banana (t) | Banana (R$ mil) | Café (t) | Café (R$ mil) | Cacau (t) | Cacau (R$ mil) | Açaí (t) | Açaí (R$ mil) | Arroz (t) | Arroz (R$ mil) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 135.420 | 256.383 | 48.620 | 164.518 | 2.778 | 68.422 | 193 | 9.841 | 1.080 | 5.616 | 17.156 | 23.590 |
| Candeias do Jamari | 16.925 | 36.988 | 2.400 | 8.027 | 575 | 14.683 | 30 | 1.532 | 225 | 1.170 | 11.693 | 18.514 |
| Itapuã do Oeste | 1.498 | 3.954 | 213 | 681 | 86 | 2.020 | 9 | 466 | 210 | 1.155 | 6.160 | 8.521 |
| Nova Mamoré | 2.175 | 4.350 | 543 | 1.974 | 437 | 9.219 | 11 | 563 | 22 | 110 | 990 | 1.477 |
| Guajará-Mirim | 5.712 | 10.533 | 266 | 903 | 45 | 985 | - | - | 30 | 165 | 1.500 | 2.379 |
| Buritis | 4.985 | 7.375 | 5.960 | 22.338 | 2.958 | 62.366 | 893 | 41.501 | 400 | 1.520 | 204 | 211 |
| Campo Novo de Rondônia | 7.672 | 13.048 | 3.130 | 10.118 | 1.017 | 22.183 | 203 | 10.209 | 15 | 57 | 1.000 | 1.188 |
| Cujubim | 2.904 | 5.490 | 510 | 2.097 | 1.158 | 26.581 | 18 | 792 | 24 | 125 | 14.223 | 19.002 |
| Rio Crespo | 1.648 | 3.797 | 365 | 1.425 | 745 | 16.579 | 7 | 303 | 7 | 41 | 3.934 | 5.315 |
| Alto Paraíso | 750 | 1.292 | 4.200 | 15.687 | 2.776 | 58.759 | 6 | 271 | 10 | 38 | 7.932 | 10.704 |
| Ariquemes | 2.775 | 7.314 | 1.910 | 8.113 | 1.251 | 28.669 | 132 | 6.242 | 17 | 65 | 1.556 | 2.121 |
| Machadinho D'Oeste | 9.000 | 10.575 | 2.567 | 11.100 | 3.770 | 81.385 | 557 | 26.432 | - | - | 5.400 | 7.261 |
| Monte Negro | 11.000 | 13.433 | 5.849 | 22.314 | 622 | 13.539 | 294 | 13.216 | 32 | 179 | 9 | 13 |
| Humaitá (AM) | 25.400 | 41.910 | 5.600 | 21.280 | 450 | 3.285 | 12 | 156 | 17.000 | 44.200 | 13.750 | 34.375 |
| Rondônia | 290.409 | 593.915 | 101.852 | 374.458 | 145.746 | 3.202.100 | 7.813 | 379.675 | 2.576 | 12.669 | 197.234 | 271.906 |

Fonte: IBGE, PAM, SIDRA tabela 5457, ano 2025.  
Consulta: `https://apisidra.ibge.gov.br/values/t/5457/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/8331,216,214,112,215/p/last%2010/c782/40124,40122,40141,40139,40138,40119,45982,40136,40102,40092,40120,0?formato=json`  
Arquivo bruto: `dados/pam_5457_lavouras_regiao_2016_2025.json`

Quinze lavouras de maior valor em Porto Velho em 2025:

| Posição | Produto | Área colhida (ha) | Quantidade (t) | Valor (R$ mil) | % do valor das lavouras |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1 | Soja (em grão) | 55.368 | 207.519 | 401.300 | 36,1% |
| 2 | Mandioca | 7.130 | 135.420 | 256.383 | 23,0% |
| 3 | Banana (cacho) | 2.670 | 48.620 | 164.518 | 14,8% |
| 4 | Milho (em grão) | 23.015 | 107.447 | 134.721 | 12,1% |
| 5 | Café (em grão) Total | 1.120 | 2.778 | 68.422 | 6,2% |
| 6 | Café (em grão) Canephora | 1.120 | 2.778 | 68.422 | 6,2% |
| 7 | Arroz (em casca) | 5.360 | 17.156 | 23.590 | 2,1% |
| 8 | Abacaxi* | 283 | 5.094 | 16.713 | 1,5% |
| 9 | Cacau (em amêndoa) | 298 | 193 | 9.841 | 0,9% |
| 10 | Cupuaçu | 120 | 1.100 | 6.600 | 0,6% |
| 11 | Açaí | 135 | 1.080 | 5.616 | 0,5% |
| 12 | Limão | 142 | 1.278 | 3.578 | 0,3% |
| 13 | Mamão | 45 | 720 | 2.736 | 0,2% |
| 14 | Coco-da-baía* | 107 | 1.338 | 2.542 | 0,2% |
| 15 | Melancia | 50 | 1.000 | 2.250 | 0,2% |

Valor total das lavouras de Porto Velho em 2025: R$ 1.112.550 mil (RO: R$ 12.935.673 mil).

Fonte: IBGE, PAM, SIDRA tabela 5457, todos os produtos, Porto Velho, 2025. O equivalente para RO está em `dados/pam_5457_ro_todos_produtos_2025.json`.  
Consulta: `https://apisidra.ibge.gov.br/values/t/5457/n6/1100205/v/8331,216,214,215/p/last%201/c782/all?formato=json`  
Arquivo bruto: `dados/pam_5457_pvh_todos_produtos_2025.json`

## 3. Extrativismo vegetal e silvicultura (PEVS, 2016 a 2025)

### 3.1 Açaí e castanha-do-pará (extrativos)

Açaí extrativo (toneladas):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 97 | 95 | 87 | 100 | 92 | 96 | 187 | 250 | 200 | 180 |
| Candeias do Jamari | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 2 | 3 | 3 |
| Itapuã do Oeste | - | - | - | - | - | - | - | - | - | - |
| Nova Mamoré | 110 | 99 | 94 | 107 | 106 | 103 | 151 | 117 | 90 | 85 |
| Guajará-Mirim | 500 | 480 | 460 | 519 | 475 | 491 | 521 | 130 | 145 | 40 |
| Buritis | 630 | 581 | 539 | 612 | 560 | 601 | 637 | 516 | 450 | 430 |
| Campo Novo de Rondônia | - | - | - | - | ... | ... | ... | ... | - | ... |
| Cujubim | - | - | - | - | - | - | - | - | - | - |
| Rio Crespo | - | - | - | - | - | - | - | - | - | - |
| Alto Paraíso | - | - | - | - | - | - | - | - | - | - |
| Ariquemes | - | - | - | - | - | - | - | - | - | - |
| Machadinho D'Oeste | - | - | - | - | - | - | - | 5 | 6 | 9 |
| Monte Negro | - | - | - | - | - | - | - | ... | - | - |
| Humaitá (AM) | 2.135 | 2.200 | 2.800 | 3.500 | 4.000 | 4.750 | 6.800 | 7 | 6.500 | 6.800 |
| Rondônia | 1.605 | 1.503 | 1.410 | 1.601 | 1.482 | 1.542 | 1.738 | 1.189 | 1.038 | 860 |

Castanha-do-pará (toneladas):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 1.200 | 1.080 | 1.009 | 1.068 | 1.132 | 1.030 | 679 | 590 | 521 | 416 |
| Candeias do Jamari | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 1 | 1 |
| Itapuã do Oeste | - | - | - | - | - | - | - | - | - | - |
| Nova Mamoré | 55 | 57 | 55 | 58 | 61 | 60 | 50 | 60 | 50 | 45 |
| Guajará-Mirim | 670 | 600 | 571 | 623 | 603 | 583 | 548 | 112 | 90 | 56 |
| Buritis | - | - | - | - | - | - | - | - | - | - |
| Campo Novo de Rondônia | - | - | - | - | ... | ... | ... | ... | - | ... |
| Cujubim | - | - | - | - | - | - | - | - | - | - |
| Rio Crespo | - | - | - | - | - | - | - | - | - | - |
| Alto Paraíso | - | - | - | - | - | - | - | - | - | - |
| Ariquemes | - | - | - | - | - | - | - | - | - | - |
| Machadinho D'Oeste | - | - | - | - | - | - | - | 25 | 22 | 27 |
| Monte Negro | - | - | - | - | - | - | - | ... | - | - |
| Humaitá (AM) | 3.360 | 3.280 | 4.000 | 4.500 | 4.650 | 4.540 | 6.500 | 7 | 1.010 | 1.200 |
| Rondônia | 2.055 | 1.865 | 1.755 | 1.878 | 1.920 | 1.800 | 1.394 | 1.003 | 1.042 | 916 |

Valor da produção em 2025 (R$ mil):

| Território | Açaí extrativo | Castanha-do-pará | Óleo de copaíba | Madeira em tora | Total da extração vegetal |
| --- | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 810 | 4.366 | 1.600 | 28.209 | 36.350 |
| Candeias do Jamari | 11 | 8 | - | 9.169 | 9.216 |
| Itapuã do Oeste | - | - | - | 18.962 | 19.214 |
| Nova Mamoré | 425 | 383 | 120 | 90 | 1.032 |
| Guajará-Mirim | 180 | 416 | 112 | - | 869 |
| Buritis | 2.150 | - | - | 1.330 | 3.480 |
| Campo Novo de Rondônia | ... | ... | ... | ... | ... |
| Cujubim | - | - | - | 3.235 | 4.457 |
| Rio Crespo | - | - | - | 1.168 | 1.168 |
| Alto Paraíso | - | - | - | 374 | 488 |
| Ariquemes | - | - | - | 2.102 | 2.196 |
| Machadinho D'Oeste | 39 | 200 | 51 | 7.580 | 8.807 |
| Monte Negro | - | - | - | 228 | 228 |
| Humaitá (AM) | 10.540 | 3.408 | 190 | 27.247 | 43.342 |
| Rondônia | 4.222 | 8.847 | 1.930 | 108.580 | 131.672 |

Atenção: em Humaitá (AM) os valores de 2023 para açaí (7 t) e castanha (7 t) destoam dos anos vizinhos (milhares de toneladas) e parecem erro de registro na base.

Fonte: IBGE, PEVS, SIDRA tabela 289 (variáveis 144 e 145; categorias 3403, 3405, 3440, 3435 e total).  
Consulta: `https://apisidra.ibge.gov.br/values/t/289/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/144,145/p/last%2010/c193/0,3403,3405,3433,3434,3435,3440,3418?formato=json`  
Arquivo bruto: `dados/pevs_289_extrativismo_regiao_2016_2025.json`

### 3.2 Madeira em tora, lenha e carvão de origem nativa

Madeira em tora, extração vegetal (m³):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 421.106 | 356.942 | 329.235 | 346.250 | 280.783 | 936.212 | 10.455 | 119.489 | 198.186 | 176.307 |
| Candeias do Jamari | 225.097 | 228.018 | 212.649 | 241.684 | 76.860 | 251.025 | 6.178 | 84.199 | 109.720 | 57.309 |
| Itapuã do Oeste | 58.297 | 49.517 | 46.777 | 41.084 | 32.146 | 72.090 | 1.313 | 510 | 76.571 | 105.346 |
| Nova Mamoré | 8.587 | 8.243 | 7.954 | 8.786 | 2.024 | 14.635 | - | - | 3.767 | 603 |
| Guajará-Mirim | 1.345 | 1.207 | 1.125 | 1.267 | 1.967 | 3.284 | - | - | - | - |
| Buritis | 19.878 | 18.307 | 16.996 | 17.798 | 2.698 | 53.677 | - | - | - | 7.823 |
| Campo Novo de Rondônia | 37.922 | 33.273 | 30.285 | 32.380 | ... | ... | ... | ... | 7.932 | ... |
| Cujubim | 104.493 | 88.273 | 83.525 | 91.013 | 72.199 | 27.285 | 3.198 | 66.789 | 51.260 | 21.567 |
| Rio Crespo | 46.819 | 39.814 | 38.317 | 39.381 | 27.129 | 23.129 | 806 | 21.103 | 24.609 | 7.784 |
| Alto Paraíso | 21.742 | 20.119 | 18.983 | 20.983 | 256 | 91.591 | 302 | - | - | 2.338 |
| Ariquemes | 34.370 | 32.777 | 31.790 | 34.564 | 11.137 | 146.999 | 178 | 26.929 | 28.551 | 13.139 |
| Machadinho D'Oeste | 99.584 | 100.299 | 94.345 | 100.779 | 63.331 | 272.627 | 4.989 | 56.899 | 104.765 | 47.377 |
| Monte Negro | 12.135 | 10.307 | 9.934 | 10.702 | 3.879 | 6.865 | 98 | ... | 9.394 | 1.427 |
| Humaitá (AM) | 24.478 | 25.000 | 27.000 | 26.000 | 25.500 | 26.000 | 25.000 | 33.137 | 42.198 | 160.277 |
| Rondônia | 1.439.010 | 1.304.683 | 1.221.029 | 1.313.559 | 829.939 | 3.008.405 | 43.226 | 837.562 | 1.323.926 | 661.814 |

Lenha, extração vegetal (m³):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 329 | - | - | - | - | - | - | 16.790 | 12.617 | 3.220 |
| Candeias do Jamari | - | - | - | - | - | - | - | 10.858 | 19.408 | 66 |
| Itapuã do Oeste | - | - | - | - | - | - | - | - | 5.059 | - |
| Nova Mamoré | - | 1.810 | 1.744 | 1.944 | - | - | - | - | - | - |
| Guajará-Mirim | - | - | - | - | - | - | - | - | - | - |
| Buritis | - | - | - | - | - | - | - | - | - | - |
| Campo Novo de Rondônia | 329 | - | - | - | ... | ... | ... | ... | 25.180 | ... |
| Cujubim | - | - | - | - | - | - | - | - | - | 3.670 |
| Rio Crespo | 1.958 | - | - | - | - | - | - | - | 6.910 | - |
| Alto Paraíso | - | 4.130 | 3.871 | 4.337 | - | - | - | - | - | - |
| Ariquemes | 1.985 | - | - | - | - | - | - | - | - | - |
| Machadinho D'Oeste | - | - | - | - | 150 | - | - | - | 16.734 | 1.463 |
| Monte Negro | 1.503 | - | - | - | - | - | - | ... | - | - |
| Humaitá (AM) | - | - | - | - | - | - | - | 129 | 140 | 16.733 |
| Rondônia | 46.541 | 51.478 | 48.437 | 52.561 | 11.840 | - | 1.644 | 113.747 | 186.128 | 43.928 |

Carvão vegetal, extração vegetal (t):

| Território | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | - | - | - | - | - | - | 353 | 300 | 270 | 250 |
| Candeias do Jamari | - | - | - | - | - | - | 44 | 35 | 6 | 7 |
| Itapuã do Oeste | - | - | - | 256 | 5 | - | 49 | 41 | 28 | 24 |
| Nova Mamoré | - | - | - | - | - | - | - | - | - | - |
| Guajará-Mirim | - | - | - | - | - | - | - | - | - | - |
| Buritis | - | - | - | - | - | - | - | - | - | - |
| Campo Novo de Rondônia | - | - | - | - | ... | ... | ... | ... | - | ... |
| Cujubim | - | - | - | - | - | - | 674 | 571 | 307 | 281 |
| Rio Crespo | - | - | - | - | - | - | - | - | - | - |
| Alto Paraíso | - | - | - | - | - | - | 221 | 185 | 35 | 32 |
| Ariquemes | - | - | - | - | - | - | 57 | 47 | 24 | 27 |
| Machadinho D'Oeste | - | - | - | - | - | - | 100 | 81 | 75 | 72 |
| Monte Negro | - | - | - | - | - | - | - | ... | - | - |
| Humaitá (AM) | - | - | - | - | - | - | - | - | 10 | 14 |
| Rondônia | - | - | - | 256 | 5 | - | 1.635 | 1.375 | 869 | 811 |

A série de madeira nativa tem quebras fortes (2021 e 2022) que não parecem refletir a atividade real; usar só como ordem de grandeza.

Fonte: IBGE, PEVS, SIDRA tabela 289 (categorias 3435, 3434 e 3433).  
Consulta: `https://apisidra.ibge.gov.br/values/t/289/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/144,145/p/last%2010/c193/0,3403,3405,3433,3434,3435,3440,3418?formato=json`  
Arquivo bruto: `dados/pevs_289_extrativismo_regiao_2016_2025.json`

### 3.3 Silvicultura e florestas plantadas

Rondônia, produção da silvicultura:

| Produto | Unidade | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1.1 - Carvão vegetal | t | - | - | - | - | - | - | - | - | - | - |
| 1.2 - Lenha | m³ | 28.389 | 119.206 | 110.976 | 134.802 | 46.554 | - | - | 9.381 | 10.482 | 11.490 |
| 1.3 - Madeira em tora | m³ | 33.031 | 1.389.727 | 1.280.594 | 1.062.023 | 36.973 | 77.861 | 863 | 9.226 | 9.470 | 15.858 |
| 1.1 - Carvão vegetal | R$ mil | - | - | - | - | - | - | - | - | - | - |
| 1.2 - Lenha | R$ mil | 1.255 | 5.651 | 5.385 | 7.453 | 2.423 | - | - | 577 | 829 | 929 |
| 1.3 - Madeira em tora | R$ mil | 5.928 | 249.260 | 236.655 | 206.943 | 6.121 | 61.860 | 70 | 1.370 | 1.508 | 15.981 |
| Total | R$ mil | 7.183 | 254.911 | 242.040 | 214.396 | 8.544 | 61.860 | 70 | 1.947 | 2.337 | 18.626 |

Fonte: IBGE, PEVS, SIDRA tabela 291 (variáveis 142 e 143). Nos municípios do norte de RO quase todas as células de 2022 a 2025 vêm como `...` (sem registro); ver arquivo bruto.  
Consulta: `https://apisidra.ibge.gov.br/values/t/291/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/142,143/p/last%2010/c194/0,3455,3456,3457?formato=json`  
Arquivo bruto: `dados/pevs_291_silvicultura_regiao_2016_2025.json`

Área de florestas plantadas em Rondônia em 31/12 (hectares):

| Espécie | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Total | 28.000 | 26.435 | 26.318 | 27.319 | ... | ... | 0 | 7.285 | 7.475 | 12.135 |
| Acácia negra | ... | ... | ... | ... | ... | ... | ... | ... | ... | - |
| Cedro australiano | ... | ... | ... | ... | ... | ... | ... | ... | ... | - |
| Eucalipto | 2.600 | 7.000 | 6.686 | 7.091 | ... | ... | - | 621 | 656 | 5.054 |
| Mogno africano | ... | ... | ... | ... | ... | ... | ... | ... | ... | - |
| Pinus | 4.800 | 2.000 | 2.130 | 2.085 | ... | ... | - | 6.340 | 6.380 | 6.650 |
| Teca | ... | ... | ... | ... | ... | ... | ... | ... | ... | 45 |
| Outras espécies | 20.600 | 17.435 | 17.502 | 18.143 | ... | ... | 0 | 324 | 439 | 386 |

Municípios de RO com floresta plantada em 2025 (hectares):

| Município | Área total (ha) |
| --- | ---: |
| Vilhena | 11.250 |
| Pimenta Bueno | 347 |
| Ariquemes | 130 |
| Ouro Preto do Oeste | 90 |
| Buritis | 80 |
| Cerejeiras | 70 |
| Rolim de Moura | 45 |
| Theobroma | 30 |
| Ji-Paraná | 26 |
| Jaru | 25 |
| Seringueiras | 13 |
| Corumbiara | 12 |
| Vale do Paraíso | 10 |
| Alvorada D'Oeste | 7 |

Porto Velho e os demais municípios do norte de RO (exceto Ariquemes e Buritis) não têm área registrada em 2025 (células `...`), embora o Censo Agro 2017 apontasse 10.923 ha de florestas plantadas em Porto Velho (seção 4.5). A série estadual tem quebra entre 2019 (27.319 ha) e 2023 (7.285 ha), com 2020 e 2021 sem dado e 2022 zerado.

Fonte: IBGE, PEVS, SIDRA tabela 5930 (variável 6549).  
Consulta: `https://apisidra.ibge.gov.br/values/t/5930/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/6549/p/last%2010/c734/all?formato=json`  
Arquivo bruto: `dados/pevs_5930_area_florestas_plantadas_regiao_2016_2025.json`

Consulta por município: `https://apisidra.ibge.gov.br/values/t/5930/n6/in%20n3%2011/v/6549/p/last%201/c734/0,39326,83439?formato=json`

## 4. Censo Agropecuário 2017

### 4.1 Estabelecimentos e área, por atividade econômica principal

Número de estabelecimentos:

| Território | Total | Lav. temporárias | Horticultura | Lav. permanentes | Pecuária | Flor. plantadas | Flor. nativas | Aquicultura | Agric. familiar | % familiar |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 5.177 | 944 | 125 | 538 | 3.405 | 20 | 102 | 37 | 3.770 | 72,8% |
| Candeias do Jamari | 1.240 | 149 | 39 | 43 | 978 | 2 | 13 | 13 | 934 | 75,3% |
| Itapuã do Oeste | 764 | 66 | 26 | 30 | 609 | - | 21 | 9 | 622 | 81,4% |
| Nova Mamoré | 2.117 | 55 | 22 | 57 | 1.978 | - | 1 | 3 | 1.902 | 89,8% |
| Guajará-Mirim | 602 | 151 | 26 | 30 | 302 | - | 92 | 1 | 500 | 83,1% |
| Buritis | 2.830 | 103 | 15 | 239 | 2.462 | 2 | - | 9 | 2.365 | 83,6% |
| Campo Novo de Rondônia | 1.918 | 35 | 2 | 95 | 1.781 | - | - | 4 | 1.674 | 87,3% |
| Cujubim | 1.897 | 218 | 16 | 163 | 1.482 | 2 | 3 | 13 | 1.403 | 74,0% |
| Rio Crespo | 492 | 48 | 14 | 65 | 335 | - | 6 | 22 | 325 | 66,1% |
| Alto Paraíso | 2.619 | 262 | 68 | 402 | 1.863 | 1 | 3 | 14 | 2.234 | 85,3% |
| Ariquemes | 2.928 | 252 | 80 | 271 | 2.268 | 5 | - | 51 | 2.317 | 79,1% |
| Machadinho D'Oeste | 4.272 | 199 | 28 | 450 | 3.490 | 12 | 59 | 33 | 3.864 | 90,4% |
| Monte Negro | 1.554 | 37 | 11 | 103 | 1.386 | - | - | 17 | 1.257 | 80,9% |
| **Norte de RO (13 mun.)** | 28.410 | 2.519 | 472 | 2.486 | 22.339 | 44 | 300 | 226 | 23.167 | 81,5% |
| Humaitá (AM) | 768 | 326 | 11 | 155 | 137 | - | 105 | 11 | 650 | 84,6% |
| Rondônia | 91.438 | 5.329 | 1.319 | 10.993 | 72.573 | 89 | 434 | 646 | 74.329 | 81,3% |

Área dos estabelecimentos (hectares):

| Território | Total | Lav. temporárias | Horticultura | Lav. permanentes | Pecuária | Flor. plantadas | Flor. nativas | Aquicultura |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 778.218 | 60.682 | 854 | 19.725 | 597.125 | 5.725 | 89.881 | 3.015 |
| Candeias do Jamari | 182.933 | 19.926 | 584 | 1.855 | 155.754 | X | 302 | 3.404 |
| Itapuã do Oeste | 84.682 | 3.019 | 441 | 1.059 | 77.997 | - | 399 | 1.709 |
| Nova Mamoré | 251.318 | 2.237 | X | 1.832 | 246.008 | - | X | X |
| Guajará-Mirim | 70.487 | 3.882 | X | 482 | 64.905 | - | 1.104 | X |
| Buritis | 237.350 | 1.620 | 121 | 4.007 | 228.509 | X | - | X |
| Campo Novo de Rondônia | 196.865 | 3.400 | X | 2.288 | 188.145 | - | - | X |
| Cujubim | 194.385 | 12.136 | 252 | 4.325 | 151.557 | X | X | 25.180 |
| Rio Crespo | 136.003 | 6.473 | 73 | 1.257 | 118.584 | - | X | 9.443 |
| Alto Paraíso | 195.634 | 12.509 | 652 | 11.885 | 168.148 | X | 266 | X |
| Ariquemes | 334.256 | 13.575 | 1.028 | 6.578 | 284.972 | X | - | 27.113 |
| Machadinho D'Oeste | 300.762 | 8.256 | 694 | 13.938 | 267.027 | X | 2.712 | 5.703 |
| Monte Negro | 143.393 | 922 | X | 2.531 | 138.025 | - | - | X |
| Humaitá (AM) | 88.209 | 15.977 | X | 6.575 | 61.941 | - | 2.599 | X |
| Rondônia | 9.219.883 | 544.793 | 21.800 | 223.522 | 8.159.651 | 43.455 | 99.248 | 123.352 |

Fonte: IBGE, Censo Agropecuário 2017, SIDRA tabela 6754 (variáveis 183 e 184; classificações 829, 221, 12517 e 220).  
Consulta: `https://apisidra.ibge.gov.br/values/t/6754/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/183,184/p/2017/c829/46302,46304/c221/111195/c12517/all/c220/110085?formato=json`  
Arquivo bruto: `dados/censoagro2017_6754_estab_area_por_atividade_regiao.json`

### 4.2 Estabelecimentos por grupo de área total

| Grupo de área | PVH estab. | PVH % | PVH área (ha) | RO estab. | RO % | RO área (ha) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Menos de 10 ha | 1.270 | 24,5% | 3.040 | 19.167 | 21,0% | 87.518 |
| 10 a menos de 50 ha | 1.266 | 24,5% | 32.823 | 36.170 | 39,6% | 969.052 |
| 50 a menos de 100 ha | 1.261 | 24,4% | 78.093 | 18.411 | 20,1% | 1.195.344 |
| 100 a menos de 200 ha | 764 | 14,8% | 93.583 | 9.897 | 10,8% | 1.249.387 |
| 200 a menos de 500 ha | 358 | 6,9% | 103.608 | 4.798 | 5,2% | 1.422.050 |
| 500 a menos de 1.000 ha | 115 | 2,2% | 78.896 | 1.499 | 1,6% | 1.056.204 |
| 1.000 a menos de 2.500 ha | 53 | 1,0% | 77.505 | 865 | 0,9% | 1.347.634 |
| 2.500 ha e mais | 34 | 0,7% | X | 325 | 0,4% | 1.892.694 |
| Produtor sem área | 56 | 1,1% | - | 306 | 0,3% | - |
| Total | 5.177 | 100,0% | 778.218 | 91.438 | 100,0% | 9.219.883 |

As faixas acima agregam as 19 classes originais do IBGE (detalhe completo no arquivo bruto, que também cobre os demais municípios da região).

Fonte: IBGE, Censo Agropecuário 2017, SIDRA tabela 6754 (classificação 220).  
Consulta: `https://apisidra.ibge.gov.br/values/t/6754/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/183,184/p/2017/c829/46302/c221/111195/c12517/113601/c220/all?formato=json`  
Arquivo bruto: `dados/censoagro2017_6754_estab_area_por_grupo_area_regiao.json`

### 4.3 Tratores, implementos e máquinas

| Território | Estabelecimentos | Estab. com trator | % com trator | Tratores | Semeadeiras | Colheitadeiras | Adubadeiras/calcário |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 5.177 | 593 | 11,5% | 772 | 311 | 23 | 47 |
| Candeias do Jamari | 1.240 | 213 | 17,2% | 315 | 40 | 14 | 36 |
| Itapuã do Oeste | 764 | 129 | 16,9% | 168 | 12 | X | X |
| Nova Mamoré | 2.117 | 177 | 8,4% | 219 | 20 | 4 | 19 |
| Guajará-Mirim | 602 | 68 | 11,3% | 91 | X | - | X |
| Buritis | 2.830 | 202 | 7,1% | 243 | X | - | X |
| Campo Novo de Rondônia | 1.918 | 98 | 5,1% | 120 | 8 | X | X |
| Cujubim | 1.897 | 205 | 10,8% | 297 | 39 | X | X |
| Rio Crespo | 492 | 107 | 21,7% | 163 | 25 | 21 | 32 |
| Alto Paraíso | 2.619 | 178 | 6,8% | 257 | 42 | 32 | 20 |
| Ariquemes | 2.928 | 372 | 12,7% | 501 | 54 | 32 | 48 |
| Machadinho D'Oeste | 4.272 | 208 | 4,9% | 257 | 36 | 22 | 26 |
| Monte Negro | 1.554 | 140 | 9,0% | 159 | 9 | - | 10 |
| **Norte de RO (13 mun.)** | 28.410 | 2.690 | 9,5% | 3.562 | - | - | - |
| Humaitá (AM) | 768 | 45 | 5,9% | 77 | X | X | 13 |
| Rondônia | 91.438 | 8.907 | 9,7% | 12.283 | 2.127 | 920 | 1.280 |

Fonte: IBGE, Censo Agropecuário 2017, SIDRA tabela 6872 (variáveis 183 e 9572; classificação 796).  
Consulta: `https://apisidra.ibge.gov.br/values/t/6872/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/183,9572/p/2017/c829/46302/c796/all/c12564/41145/c12771/45951?formato=json`  
Arquivo bruto: `dados/censoagro2017_6872_tratores_maquinas_regiao.json`

### 4.4 Pessoal ocupado

| Território | Total | Lav. temporárias | Horticultura | Lav. permanentes | Pecuária | Flor. plantadas | Flor. nativas | Aquicultura |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 16.985 | 2.960 | 457 | 1.627 | 11.297 | 63 | 430 | 131 |
| Candeias do Jamari | 3.793 | 467 | 130 | 125 | 2.976 | X | 35 | 49 |
| Itapuã do Oeste | 3.079 | 223 | 90 | 108 | 2.510 | - | 50 | 87 |
| Nova Mamoré | 6.366 | 205 | X | 156 | 5.933 | - | X | X |
| Guajará-Mirim | 2.780 | 1.320 | X | 174 | 897 | - | 307 | X |
| Buritis | 9.261 | 286 | 43 | 779 | 8.107 | X | - | X |
| Campo Novo de Rondônia | 5.857 | 87 | X | 238 | 5.508 | - | - | X |
| Cujubim | 5.678 | 662 | 53 | 441 | 4.330 | X | X | 187 |
| Rio Crespo | 1.685 | 182 | 34 | 195 | 1.153 | - | X | 98 |
| Alto Paraíso | 6.989 | 670 | 153 | 1.094 | 4.980 | X | 4 | X |
| Ariquemes | 7.082 | 545 | 172 | 643 | 5.474 | X | - | 233 |
| Machadinho D'Oeste | 11.820 | 613 | 92 | 1.156 | 9.685 | X | 90 | 140 |
| Monte Negro | 3.978 | 80 | X | 211 | 3.570 | - | - | X |
| **Norte de RO (13 mun.)** | 85.353 | - | - | - | - | - | - | - |
| Humaitá (AM) | 2.571 | 1.073 | 40 | 511 | 476 | - | 358 | 35 |
| Rondônia | 270.812 | 18.387 | 4.148 | 31.710 | 211.381 | 268 | 1.424 | 3.269 |

Fonte: IBGE, Censo Agropecuário 2017, SIDRA tabela 6884 (variável 185).  
Consulta: `https://apisidra.ibge.gov.br/values/t/6884/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/10099,185/p/2017/c829/46302/c2/6794/c223/46571/c218/46502/c12517/all?formato=json`  
Arquivo bruto: `dados/censoagro2017_6884_pessoal_ocupado_regiao.json`

### 4.5 Utilização das terras (hectares)

| Território | Total | Lav. permanentes | Lav. temporárias | Past. naturais | Past. plantadas boas | Past. plantadas más | Matas APP/RL | Matas naturais | Flor. plantadas | Agroflorestal |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 778.218 | 4.879 | 9.575 | 41.256 | 297.478 | 12.801 | 308.009 | 9.050 | 10.923 | 46.297 |
| Candeias do Jamari | 182.933 | 2.112 | 13.180 | 2.303 | 78.781 | 4.792 | 73.242 | 3.115 | X | 584 |
| Itapuã do Oeste | 84.682 | 518 | 1.592 | 1.652 | 50.334 | 1.483 | 23.249 | 1.446 | X | 2.763 |
| Nova Mamoré | 251.318 | 1.622 | 777 | 14.917 | 168.229 | 3.039 | 53.153 | 2.267 | X | 602 |
| Guajará-Mirim | 70.487 | 771 | 1.069 | 1.887 | 42.950 | 1.887 | 17.248 | 1.018 | X | X |
| Buritis | 237.350 | 2.523 | 709 | 4.598 | 180.404 | 491 | 40.699 | 908 | 75 | X |
| Campo Novo de Rondônia | 196.865 | 1.749 | 615 | 1.011 | 147.704 | 1.724 | 36.204 | 3.569 | 54 | X |
| Cujubim | 194.385 | 1.904 | 14.952 | X | 111.848 | 4.694 | 54.249 | 1.077 | X | 546 |
| Rio Crespo | 136.003 | 600 | 6.300 | - | 73.316 | 874 | 50.388 | X | X | - |
| Alto Paraíso | 195.634 | 5.857 | 8.004 | 31.474 | 96.494 | 1.639 | 45.608 | 834 | X | 2.119 |
| Ariquemes | 334.256 | 5.235 | 5.341 | X | 219.168 | 2.618 | 79.674 | 9.191 | 615 | 1.573 |
| Machadinho D'Oeste | 300.762 | 5.872 | 4.729 | - | 192.015 | 7.336 | 63.059 | 14.429 | 833 | 1.988 |
| Monte Negro | 143.393 | 1.342 | 323 | 1.914 | 103.334 | 1.211 | 29.328 | 2.441 | - | X |
| Humaitá (AM) | 88.209 | 1.192 | 1.006 | 10.105 | 14.855 | 2.330 | 50.319 | 4.665 | - | X |
| Rondônia | 9.219.883 | 125.791 | 324.355 | 228.383 | 5.740.064 | 120.815 | 2.120.142 | 174.093 | 29.890 | 121.192 |

Fonte: IBGE, Censo Agropecuário 2017, SIDRA tabela 6881 (variável 184; classificação 222).  
Consulta: `https://apisidra.ibge.gov.br/values/t/6881/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/9587,184/p/2017/c829/46302/c222/all/c218/46502/c12517/113601/c12567/41151?formato=json`  
Arquivo bruto: `dados/censoagro2017_6881_utilizacao_terras_regiao.json`

### 4.6 Orientação técnica recebida (número de estabelecimentos)

| Território | Total | Recebe | Governo | Própria | Cooperativas | Integradoras | Empresas privadas | Não recebe | % não recebe |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 5.121 | 1.231 | 1.000 | 96 | 106 | 53 | 9 | 3.890 | 76,0% |
| Candeias do Jamari | 1.239 | 262 | 177 | 83 | - | - | 5 | 977 | 78,9% |
| Itapuã do Oeste | 759 | 325 | 308 | 22 | 1 | - | 3 | 434 | 57,2% |
| Nova Mamoré | 2.115 | 225 | 161 | 28 | 7 | 36 | 1 | 1.890 | 89,4% |
| Guajará-Mirim | 545 | 217 | 199 | 17 | 3 | - | - | 328 | 60,2% |
| Buritis | 2.830 | 237 | 182 | 49 | 2 | 2 | 4 | 2.593 | 91,6% |
| Campo Novo de Rondônia | 1.918 | 117 | 80 | 22 | 3 | 2 | 5 | 1.801 | 93,9% |
| Cujubim | 1.897 | 327 | 280 | 25 | 3 | 10 | 9 | 1.570 | 82,8% |
| Rio Crespo | 492 | 71 | 38 | 26 | 1 | 3 | 4 | 421 | 85,6% |
| Alto Paraíso | 2.617 | 215 | 145 | 73 | 3 | 2 | 1 | 2.402 | 91,8% |
| Ariquemes | 2.927 | 329 | 215 | 94 | 9 | 6 | 10 | 2.598 | 88,8% |
| Machadinho D'Oeste | 4.228 | 402 | 216 | 166 | 13 | 5 | 12 | 3.826 | 90,5% |
| Monte Negro | 1.554 | 317 | 274 | 35 | 9 | 1 | - | 1.237 | 79,6% |
| Humaitá (AM) | 725 | 99 | 87 | 12 | - | - | - | 626 | 86,3% |
| Rondônia | 91.132 | 17.042 | 12.977 | 3.343 | 379 | 456 | 197 | 74.090 | 81,3% |

Fonte: IBGE, Censo Agropecuário 2017, SIDRA tabela 6881 (variável 9587; classificação 12567).  
Consulta: `https://apisidra.ibge.gov.br/values/t/6881/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/9587,184/p/2017/c829/46302/c222/110087/c218/46502/c12517/113601/c12567/all?formato=json`  
Arquivo bruto: `dados/censoagro2017_6881_orientacao_tecnica_regiao.json`

## 5. Economia urbana

### 5.1 PIB municipal

PIB a preços correntes (R$ mil):

| Território | 2019 | 2020 | 2021 | 2022 | 2023 | Var. 2019-23 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 17.906.443 | 19.446.740 | 20.056.138 | 22.537.533 | 25.402.193 | +42% |
| Candeias do Jamari | 548.064 | 562.989 | 655.569 | 791.507 | 1.001.610 | +83% |
| Itapuã do Oeste | 184.657 | 192.750 | 209.927 | 289.967 | 340.162 | +84% |
| Nova Mamoré | 529.243 | 601.843 | 742.686 | 928.842 | 1.060.566 | +100% |
| Guajará-Mirim | 892.778 | 984.614 | 1.054.255 | 1.057.883 | 1.145.034 | +28% |
| Buritis | 726.351 | 781.528 | 966.556 | 1.104.420 | 1.221.008 | +68% |
| Campo Novo de Rondônia | 274.661 | 331.894 | 369.127 | 398.841 | 455.251 | +66% |
| Cujubim | 385.069 | 431.816 | 487.756 | 519.136 | 582.148 | +51% |
| Rio Crespo | 111.100 | 133.557 | 184.428 | 265.661 | 265.160 | +139% |
| Alto Paraíso | 358.407 | 396.387 | 510.740 | 605.617 | 667.923 | +86% |
| Ariquemes | 2.579.278 | 2.817.331 | 3.211.294 | 3.809.355 | 4.383.815 | +70% |
| Machadinho D'Oeste | 632.997 | 700.188 | 890.319 | 909.027 | 1.055.806 | +67% |
| Monte Negro | 291.812 | 340.931 | 389.781 | 452.939 | 526.990 | +81% |
| Humaitá (AM) | 721.855 | 780.339 | 860.168 | 960.741 | 926.065 | +28% |
| Rondônia | 47.091.336 | 51.598.741 | 58.170.096 | 66.795.454 | 76.456.179 | +62% |

Valor adicionado bruto por setor, Porto Velho e Rondônia (R$ mil). A API devolve `...` para a abertura setorial de 2022 e 2023:

| Território | Agregado | 2019 | 2020 | 2021 | 2022 | 2023 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | PIB | 17.906.443 | 19.446.740 | 20.056.138 | 22.537.533 | 25.402.193 |
| Porto Velho | Impostos líquidos sobre produtos | 2.224.883 | 2.257.182 | 2.851.169 | ... | ... |
| Porto Velho | VAB total | 15.681.560 | 17.189.559 | 17.204.969 | ... | ... |
| Porto Velho | VAB agropecuária | 647.447 | 797.348 | 1.041.285 | ... | ... |
| Porto Velho | VAB indústria | 4.308.943 | 4.978.478 | 4.625.035 | ... | ... |
| Porto Velho | VAB serviços (exceto adm. pública) | 7.191.793 | 7.773.757 | 7.555.290 | ... | ... |
| Porto Velho | VAB administração pública | 3.533.377 | 3.639.976 | 3.983.359 | ... | ... |
| Rondônia | PIB | 47.091.336 | 51.598.741 | 58.170.096 | 66.795.454 | 76.456.179 |
| Rondônia | Impostos líquidos sobre produtos | 5.053.962 | 5.360.627 | 7.115.001 | ... | ... |
| Rondônia | VAB total | 42.037.373 | 46.238.115 | 51.055.095 | ... | ... |
| Rondônia | VAB agropecuária | 5.852.814 | 6.891.412 | 10.581.030 | ... | ... |
| Rondônia | VAB indústria | 6.936.574 | 8.285.675 | 7.708.393 | ... | ... |
| Rondônia | VAB serviços (exceto adm. pública) | 17.482.423 | 19.060.688 | 19.662.492 | ... | ... |
| Rondônia | VAB administração pública | 11.765.562 | 12.000.339 | 13.103.179 | ... | ... |

| Composição do VAB em 2021 | Agropecuária | Indústria | Serviços privados | Administração pública |
| --- | ---: | ---: | ---: | ---: |
| Porto Velho | 6,1% | 26,9% | 43,9% | 23,2% |
| Rondônia | 20,7% | 15,1% | 38,5% | 25,7% |

Fonte: IBGE, PIB dos Municípios, SIDRA tabela 5938 (variáveis 37, 543, 498, 513, 517, 6575 e 525). PIB de todos os municípios de RO em 2023: `dados/pib_5938_todos_municipios_ro_2023.json`.  
Consulta: `https://apisidra.ibge.gov.br/values/t/5938/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/37,543,498,513,517,6575,525/p/last%205?formato=json`  
Arquivo bruto: `dados/pib_5938_municipios_regiao_2019_2023.json`

### 5.2 População e domicílios

População residente estimada (a série do IBGE não tem estimativa para 2022 e 2023):

| Território | 2019 | 2020 | 2021 | 2024 | 2025 | 2026 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 529.544 | 539.354 | 548.952 | 514.873 | 517.709 | 520.379 |
| Candeias do Jamari | 26.693 | 27.388 | 28.068 | 24.163 | 24.313 | 24.454 |
| Itapuã do Oeste | 10.458 | 10.641 | 10.819 | 9.209 | 9.228 | 9.247 |
| Nova Mamoré | 30.583 | 31.392 | 32.184 | 28.496 | 28.701 | 28.894 |
| Guajará-Mirim | 46.174 | 46.556 | 46.930 | 43.553 | 43.594 | 43.633 |
| Buritis | 39.654 | 40.356 | 41.043 | 30.729 | 30.649 | 30.573 |
| Campo Novo de Rondônia | 14.139 | 14.266 | 14.391 | 9.225 | 9.095 | 8.972 |
| Cujubim | 25.215 | 26.183 | 27.131 | 15.883 | 15.877 | 15.872 |
| Rio Crespo | 3.764 | 3.804 | 3.843 | 3.753 | 3.767 | 3.781 |
| Alto Paraíso | 21.428 | 21.847 | 22.258 | 17.463 | 17.467 | 17.471 |
| Ariquemes | 107.863 | 109.523 | 111.148 | 108.573 | 109.170 | 109.731 |
| Machadinho D'Oeste | 39.991 | 40.867 | 41.724 | 34.063 | 34.149 | 34.229 |
| Monte Negro | 15.852 | 16.007 | 16.158 | 12.241 | 12.168 | 12.100 |
| Humaitá (AM) | 55.080 | 56.144 | 57.195 | 62.312 | 63.454 | 64.390 |
| Rondônia | 1.777.225 | 1.796.460 | 1.815.278 | 1.746.227 | 1.751.950 | 1.757.338 |

Fonte: IBGE, Estimativas de População, SIDRA tabela 6579 (variável 9324).  
Consulta: `https://apisidra.ibge.gov.br/values/t/6579/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/9324/p/last%206?formato=json`  
Arquivo bruto: `dados/pop_6579_estimativas_regiao_ultimos6.json`

Censo 2022, população e domicílios particulares permanentes ocupados:

| Território | População | Pop. urbana | Pop. rural | Domicílios | Dom. urbanos | Dom. rurais | Moradores por domicílio |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 460.434 | 426.299 | 34.135 | 151.905 | 141.484 | 10.421 | 3,01 |
| Candeias do Jamari | 22.310 | 17.059 | 5.251 | 7.431 | 5.603 | 1.828 | 3,00 |
| Itapuã do Oeste | 8.548 | 5.916 | 2.632 | 2.910 | 1.998 | 912 | 2,94 |
| Nova Mamoré | 25.444 | 14.719 | 10.725 | 8.447 | 5.032 | 3.415 | 3,00 |
| Guajará-Mirim | 39.387 | 31.737 | 7.650 | 11.803 | 9.978 | 1.825 | 3,30 |
| Buritis | 27.992 | 19.414 | 8.578 | 9.905 | 6.969 | 2.936 | 2,81 |
| Campo Novo de Rondônia | 8.844 | 2.731 | 6.113 | 3.066 | 971 | 2.095 | 2,88 |
| Cujubim | 14.863 | 9.723 | 5.140 | 5.203 | 3.360 | 1.843 | 2,85 |
| Rio Crespo | 3.471 | 1.438 | 2.033 | 1.250 | 537 | 713 | 2,76 |
| Alto Paraíso | 16.320 | 8.158 | 8.162 | 5.762 | 2.980 | 2.782 | 2,83 |
| Ariquemes | 96.833 | 83.952 | 12.881 | 34.768 | 30.361 | 4.407 | 2,77 |
| Machadinho D'Oeste | 30.707 | 16.634 | 14.073 | 10.841 | 6.121 | 4.720 | 2,81 |
| Monte Negro | 11.548 | 5.267 | 6.281 | 4.223 | 1.974 | 2.249 | 2,73 |
| Humaitá (AM) | 57.473 | 42.212 | 15.261 | 14.416 | 11.110 | 3.306 | 3,98 |
| Rondônia | 1.581.196 | 1.241.672 | 339.524 | 555.099 | 438.916 | 116.183 | 2,83 |

Fonte: IBGE, Censo Demográfico 2022, SIDRA tabelas 9923 (população) e 9922 (domicílios).  
Consultas: `https://apisidra.ibge.gov.br/values/t/9923/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/93/p/2022/c1/all?formato=json`; `https://apisidra.ibge.gov.br/values/t/9922/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/381,382,5930/p/2022/c1/all?formato=json`  
Arquivos brutos: `dados/censo2022_9923_populacao_urbana_rural_regiao.json`; `dados/censo2022_9922_domicilios_moradores_regiao.json`

### 5.3 Abastecimento de água (Censo 2022)

Porto Velho, domicílios por ligação à rede e forma principal de abastecimento:

| Situação | Domicílios | % |
| --- | ---: | ---: |
| Total | 151.905 | 100,0% |
| Possui ligação à rede geral e a utiliza como forma principal | 55.783 | 36,7% |
| Possui ligação à rede geral, mas utiliza principalmente outra forma | 11.844 | 7,8% |
| Possui ligação à rede geral, mas utiliza principalmente outra forma - Poço profundo ou artesiano | 8.962 | 5,9% |
| Possui ligação à rede geral, mas utiliza principalmente outra forma - Poço raso, freático ou cacimba | 2.742 | 1,8% |
| Possui ligação à rede geral, mas utiliza principalmente outra forma - Fonte, nascente ou mina | 31 | 0,0% |
| Possui ligação à rede geral, mas utiliza principalmente outra forma - Carro-pipa | 6 | 0,0% |
| Possui ligação à rede geral, mas utiliza principalmente outra forma - Água da chuva armazenada | 9 | 0,0% |
| Possui ligação à rede geral, mas utiliza principalmente outra forma - Rios, açudes, córregos, lagos e igarapés | 46 | 0,0% |
| Possui ligação à rede geral, mas utiliza principalmente outra forma - Outra | 48 | 0,0% |
| Não possui ligação com a rede geral | 84.278 | 55,5% |
| Não possui ligação com a rede geral - Poço profundo ou artesiano | 44.252 | 29,1% |
| Não possui ligação com a rede geral - Poço raso, freático ou cacimba | 37.531 | 24,7% |
| Não possui ligação com a rede geral - Fonte, nascente ou mina | 648 | 0,4% |
| Não possui ligação com a rede geral - Carro-pipa | 32 | 0,0% |
| Não possui ligação com a rede geral - Água da chuva armazenada | 29 | 0,0% |
| Não possui ligação com a rede geral - Rios, açudes, córregos, lagos e igarapés | 613 | 0,4% |
| Não possui ligação com a rede geral - Outra | 1.173 | 0,8% |

Resumo por território (domicílios; poço = quem usa poço como forma principal, com ou sem ligação à rede):

| Território | Domicílios | Rede como principal | % | Poço profundo/artesiano | % | Poço raso/cacimba | % | Sem ligação à rede | % |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 151.905 | 55.783 | 36,7% | 53.214 | 35,0% | 40.273 | 26,5% | 84.278 | 55,5% |
| Candeias do Jamari | 7.431 | 3.973 | 53,5% | 1.053 | 14,2% | 2.204 | 29,7% | 3.226 | 43,4% |
| Itapuã do Oeste | 2.910 | 226 | 7,8% | 1.384 | 47,6% | 1.269 | 43,6% | 2.141 | 73,6% |
| Nova Mamoré | 8.447 | 783 | 9,3% | 1.342 | 15,9% | 6.064 | 71,8% | 7.471 | 88,4% |
| Guajará-Mirim | 11.803 | 4.776 | 40,5% | 3.778 | 32,0% | 2.742 | 23,2% | 6.359 | 53,9% |
| Buritis | 9.905 | 1.561 | 15,8% | 2.151 | 21,7% | 5.847 | 59,0% | 7.188 | 72,6% |
| Campo Novo de Rondônia | 3.066 | 583 | 19,0% | 389 | 12,7% | 1.852 | 60,4% | 2.288 | 74,6% |
| Cujubim | 5.203 | 558 | 10,7% | 1.044 | 20,1% | 3.253 | 62,5% | 4.347 | 83,5% |
| Rio Crespo | 1.250 | 124 | 9,9% | 269 | 21,5% | 828 | 66,2% | 926 | 74,1% |
| Alto Paraíso | 5.762 | 507 | 8,8% | 2.607 | 45,2% | 2.593 | 45,0% | 4.868 | 84,5% |
| Ariquemes | 34.768 | 18.892 | 54,3% | 6.972 | 20,1% | 8.613 | 24,8% | 12.042 | 34,6% |
| Machadinho D'Oeste | 10.841 | 4.379 | 40,4% | 3.118 | 28,8% | 2.223 | 20,5% | 5.816 | 53,6% |
| Monte Negro | 4.223 | 1.432 | 33,9% | 430 | 10,2% | 2.161 | 51,2% | 2.626 | 62,2% |
| **Norte de RO (13 mun.)** | 257.514 | 93.577 | 36,3% | 77.751 | 30,2% | 79.922 | 31,0% | 143.576 | 55,8% |
| Humaitá (AM) | 14.416 | 10.616 | 73,6% | 1.778 | 12,3% | 369 | 2,6% | 3.304 | 22,9% |
| Rondônia | 555.099 | 256.189 | 46,2% | 115.433 | 20,8% | 162.368 | 29,3% | 255.567 | 46,0% |
| Brasil | 72.456.368 | 60.775.085 | 83,9% | 6.136.108 | 8,5% | 2.151.064 | 3,0% | 9.108.144 | 12,6% |

Fonte: IBGE, Censo Demográfico 2022, SIDRA tabela 6803 (variável 381; classificação 1821).  
Consulta: `https://apisidra.ibge.gov.br/values/t/6803/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/n1/all/v/381,1000381/p/2022/c1821/all?formato=json`  
Arquivo bruto: `dados/censo2022_6803_abastecimento_agua_regiao.json`

### 5.4 Esgotamento sanitário (Censo 2022)

Porto Velho, domicílios por tipo de esgotamento:

| Tipo de esgotamento | Domicílios | % |
| --- | ---: | ---: |
| Total | 151.905 | 100,0% |
| Rede geral, rede pluvial ou fossa ligada à rede | 34.921 | 23,0% |
| Rede geral ou pluvial | 24.292 | 16,0% |
| Fossa séptica ou fossa filtro ligada à rede | 10.629 | 7,0% |
| Fossa séptica ou fossa filtro não ligada à rede | 54.724 | 36,0% |
| Fossa rudimentar ou buraco | 57.509 | 37,9% |
| Vala | 2.695 | 1,8% |
| Rio, lago, córrego ou mar | 867 | 0,6% |
| Outra forma | 934 | 0,6% |
| Não tinham banheiro nem sanitário | 255 | 0,2% |

Resumo por território (domicílios):

| Território | Domicílios | Rede ou fossa ligada à rede | % | Fossa séptica não ligada | % | Fossa rudimentar | % | Total com fossa | % |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 151.905 | 34.921 | 23,0% | 54.724 | 36,0% | 57.509 | 37,9% | 112.233 | 73,9% |
| Candeias do Jamari | 7.431 | 89 | 1,2% | 1.542 | 20,8% | 5.731 | 77,1% | 7.273 | 97,9% |
| Itapuã do Oeste | 2.910 | 16 | 0,5% | 1.072 | 36,8% | 1.812 | 62,3% | 2.884 | 99,1% |
| Nova Mamoré | 8.447 | 69 | 0,8% | 1.521 | 18,0% | 6.690 | 79,2% | 8.211 | 97,2% |
| Guajará-Mirim | 11.803 | 1.064 | 9,0% | 3.334 | 28,2% | 6.645 | 56,3% | 9.979 | 84,5% |
| Buritis | 9.905 | 45 | 0,5% | 2.099 | 21,2% | 7.717 | 77,9% | 9.816 | 99,1% |
| Campo Novo de Rondônia | 3.066 | 8 | 0,3% | 259 | 8,4% | 2.749 | 89,7% | 3.008 | 98,1% |
| Cujubim | 5.203 | 6 | 0,1% | 326 | 6,3% | 4.759 | 91,5% | 5.085 | 97,7% |
| Rio Crespo | 1.250 | 16 | 1,3% | 31 | 2,5% | 1.193 | 95,4% | 1.224 | 97,9% |
| Alto Paraíso | 5.762 | 8 | 0,1% | 1.700 | 29,5% | 4.028 | 69,9% | 5.728 | 99,4% |
| Ariquemes | 34.768 | 693 | 2,0% | 10.979 | 31,6% | 22.973 | 66,1% | 33.952 | 97,7% |
| Machadinho D'Oeste | 10.841 | 339 | 3,1% | 673 | 6,2% | 9.761 | 90,0% | 10.434 | 96,2% |
| Monte Negro | 4.223 | 7 | 0,2% | 51 | 1,2% | 4.132 | 97,8% | 4.183 | 99,1% |
| **Norte de RO (13 mun.)** | 257.514 | 37.281 | 14,5% | 78.311 | 30,4% | 135.699 | 52,7% | 214.010 | 83,1% |
| Humaitá (AM) | 14.416 | 1.664 | 11,5% | 1.839 | 12,8% | 7.515 | 52,1% | 9.354 | 64,9% |
| Rondônia | 555.099 | 75.633 | 13,6% | 143.877 | 25,9% | 326.276 | 58,8% | 470.153 | 84,7% |
| Brasil | 72.456.368 | 46.875.340 | 64,7% | 9.213.733 | 12,7% | 13.143.648 | 18,1% | 22.357.381 | 30,9% |

Fonte: IBGE, Censo Demográfico 2022, SIDRA tabela 6805 (variável 381; classificação 11558).  
Consulta: `https://apisidra.ibge.gov.br/values/t/6805/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/n1/all/v/381,1000381/p/2022/c11558/all?formato=json`  
Arquivo bruto: `dados/censo2022_6805_esgotamento_sanitario_regiao.json`

### 5.5 Destino do lixo (Censo 2022)

| Território | Domicílios | Lixo coletado | % | Queimado na propriedade | % |
| --- | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 151.905 | 139.603 | 91,9% | 10.760 | 7,1% |
| Candeias do Jamari | 7.431 | 5.149 | 69,3% | 2.019 | 27,2% |
| Itapuã do Oeste | 2.910 | 2.034 | 69,9% | 834 | 28,7% |
| Nova Mamoré | 8.447 | 4.158 | 49,2% | 4.009 | 47,5% |
| Guajará-Mirim | 11.803 | 9.223 | 78,1% | 2.346 | 19,9% |
| Buritis | 9.905 | 6.892 | 69,6% | 2.766 | 27,9% |
| Campo Novo de Rondônia | 3.066 | 981 | 32,0% | 1.877 | 61,2% |
| Cujubim | 5.203 | 3.300 | 63,4% | 1.756 | 33,7% |
| Rio Crespo | 1.250 | 545 | 43,6% | 656 | 52,5% |
| Alto Paraíso | 5.762 | 3.125 | 54,2% | 2.478 | 43,0% |
| Ariquemes | 34.768 | 31.436 | 90,4% | 2.872 | 8,3% |
| Machadinho D'Oeste | 10.841 | 6.147 | 56,7% | 3.852 | 35,5% |
| Monte Negro | 4.223 | 2.020 | 47,8% | 2.095 | 49,6% |
| Humaitá (AM) | 14.416 | 10.288 | 71,4% | 3.709 | 25,7% |
| Rondônia | 555.099 | 441.403 | 79,5% | 101.647 | 18,3% |
| Brasil | 72.456.368 | 66.449.487 | 91,7% | 5.151.186 | 7,1% |

Fonte: IBGE, Censo Demográfico 2022, SIDRA tabela 6892 (variável 381; classificação 67).  
Consulta: `https://apisidra.ibge.gov.br/values/t/6892/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/n1/all/v/381,1000381/p/2022/c67/all?formato=json`  
Arquivo bruto: `dados/censo2022_6892_destino_lixo_regiao.json`

### 5.6 Empresas e pessoal ocupado (CEMPRE)

Totais por unidade local, 2022 a 2024:

| Território | Ano | Unidades locais | Empresas atuantes | Pessoal ocupado | Assalariados | Salários (R$ mil) | Salário médio (SM) | Salário médio (R$) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 2022 | 21.548 | 19.973 | 187.551 | 164.432 | 8.531.428 | 3,3 | 4.006 |
| Porto Velho | 2023 | 22.778 | 21.171 | 205.904 | 181.548 | 9.390.258 | 3,1 | 4.027 |
| Porto Velho | 2024 | 23.649 | 22.054 | 206.670 | 181.169 | 11.050.263 | 3,3 | 4.700 |
| Ariquemes | 2022 | 4.730 | 4.533 | 24.810 | 19.196 | 594.355 | 2,0 | 2.433 |
| Ariquemes | 2023 | 5.022 | 4.816 | 25.784 | 19.891 | 706.052 | 2,1 | 2.764 |
| Ariquemes | 2024 | 5.154 | 4.946 | 25.852 | 19.904 | 775.074 | 2,1 | 2.979 |
| Candeias do Jamari | 2022 | 740 | 732 | 3.196 | 2.444 | 74.733 | 2,1 | 2.541 |
| Candeias do Jamari | 2023 | 765 | 754 | 3.539 | 2.767 | 96.098 | 2,1 | 2.720 |
| Candeias do Jamari | 2024 | 777 | 762 | 3.725 | 2.967 | 106.536 | 2,0 | 2.830 |
| Guajará-Mirim | 2022 | 1.518 | 1.441 | 6.348 | 5.017 | 152.292 | 2,0 | 2.481 |
| Guajará-Mirim | 2023 | 1.553 | 1.477 | 6.259 | 4.899 | 148.752 | 1,9 | 2.436 |
| Guajará-Mirim | 2024 | 1.531 | 1.451 | 6.188 | 4.898 | 171.913 | 2,0 | 2.809 |
| Humaitá (AM) | 2022 | 1.592 | 1.533 | 5.156 | 3.655 | 125.575 | 2,0 | 2.397 |
| Humaitá (AM) | 2023 | 1.678 | 1.612 | 4.837 | 3.237 | 104.375 | 1,9 | 2.505 |
| Humaitá (AM) | 2024 | 1.726 | 1.664 | 5.290 | 3.693 | 167.182 | 2,0 | 2.871 |
| Rondônia | 2022 | 68.471 | 65.098 | 437.397 | 362.206 | 14.540.208 | 2,6 | 3.127 |
| Rondônia | 2023 | 72.552 | 69.085 | 466.716 | 387.377 | 16.391.384 | 2,5 | 3.277 |
| Rondônia | 2024 | 75.246 | 71.781 | 472.859 | 391.878 | 18.866.152 | 2,6 | 3.696 |

Fonte: IBGE, Cadastro Central de Empresas, SIDRA tabela 9509 (variáveis 706, 367, 707, 708, 662, 1606 e 10143).  
Consulta: `https://apisidra.ibge.gov.br/values/t/9509/n6/1100205,1100023,1100809,1100106,1301704/n3/11/v/706,367,707,708,662,1606,10143/p/last%203?formato=json`  
Arquivo bruto: `dados/cempre_9509_pvh_regiao_totais_2022_2024.json`

Porto Velho, empresas e outras organizações com sede no município, por seção da CNAE 2.0:

| Seção CNAE | Empresas 2022 | Empresas 2023 | Empresas 2024 | Var. 2022-24 | Pessoal ocupado 2024 | Assalariados 2024 | Salários 2024 (R$ mil) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Total | 18.274 | 19.386 | 20.167 | +10% | 181.484 | 155.986 | 9.503.045 |
| A Agricultura, pecuária, produção florestal, pesca e aquicultura | 97 | 105 | 124 | +28% | 575 | 381 | 15.285 |
| B Indústrias extrativas | 79 | 69 | 66 | -16% | 381 | 266 | 11.907 |
| C Indústrias de transformação | 787 | 803 | 812 | +3% | 5.301 | 4.298 | 123.619 |
| D Eletricidade e gás | 16 | 19 | 18 | +12% | 1.721 | 1.682 | 95.580 |
| E Água, esgoto, atividades de gestão de resíduos e descontaminação | 54 | 59 | 62 | +15% | 1.562 | 1.470 | 84.094 |
| F Construção | 910 | 945 | 1.011 | +11% | 4.518 | 3.179 | 73.372 |
| G Comércio; reparação de veículos automotores e motocicletas | 6.939 | 7.168 | 7.089 | +2% | 29.166 | 20.473 | 633.423 |
| H Transporte, armazenagem e correio | 463 | 483 | 505 | +9% | 3.697 | 3.105 | 76.148 |
| I Alojamento e alimentação | 977 | 1.032 | 1.036 | +6% | 5.449 | 4.208 | 91.784 |
| J Informação e comunicação | 330 | 360 | 426 | +29% | 1.659 | 1.076 | 32.603 |
| K Atividades financeiras, de seguros e serviços relacionados | 331 | 373 | 413 | +25% | 1.904 | 1.192 | 43.458 |
| L Atividades imobiliárias | 264 | 304 | 346 | +31% | 924 | 291 | 6.447 |
| M Atividades profissionais, científicas e técnicas | 1.718 | 1.960 | 2.172 | +26% | 6.797 | 3.848 | 150.932 |
| N Atividades administrativas e serviços complementares | 1.469 | 1.570 | 1.700 | +16% | 15.237 | 13.534 | 386.541 |
| O Administração pública, defesa e seguridade social | 124 | 131 | 131 | +6% | 72.139 | 72.135 | 6.302.012 |
| P Educação | 626 | 653 | 646 | +3% | 9.159 | 8.283 | 590.412 |
| Q Saúde humana e serviços sociais | 1.147 | 1.302 | 1.443 | +26% | 16.068 | 13.653 | 697.469 |
| R Artes, cultura, esporte e recreação | 283 | 315 | 342 | +21% | 1.088 | 660 | 13.346 |
| S Outras atividades de serviços | 1.660 | 1.735 | 1.825 | +10% | 4.139 | 2.252 | 74.611 |
| T Serviços domésticos | - | - | - | - | - | - | - |
| U Organismos internacionais e outras instituições extraterritoriais | - | - | - | - | - | - | - |

Rondônia, 2024, mesmas variáveis:

| Seção CNAE | Empresas | Pessoal ocupado | Assalariados | Salários (R$ mil) |
| --- | ---: | ---: | ---: | ---: |
| Total | 65.317 | 425.459 | 344.476 | 16.269.747 |
| A Agricultura, pecuária, produção florestal, pesca e aquicultura | 888 | 3.481 | 2.039 | 71.375 |
| B Indústrias extrativas | 276 | X | X | X |
| C Indústrias de transformação | 3.780 | 27.822 | 23.064 | 681.152 |
| D Eletricidade e gás | 93 | 2.275 | 2.027 | 112.074 |
| E Água, esgoto, atividades de gestão de resíduos e descontaminação | 198 | 2.712 | 2.419 | 121.502 |
| F Construção | 3.016 | 10.720 | 6.877 | 176.565 |
| G Comércio; reparação de veículos automotores e motocicletas | 24.113 | 114.224 | 84.073 | 2.665.090 |
| H Transporte, armazenagem e correio | 2.668 | 15.363 | 12.090 | 382.283 |
| I Alojamento e alimentação | 2.872 | 13.525 | 10.078 | 218.088 |
| J Informação e comunicação | 1.105 | 6.249 | 4.711 | 138.892 |
| K Atividades financeiras, de seguros e serviços relacionados | 1.093 | 8.727 | 6.569 | 335.141 |
| L Atividades imobiliárias | 851 | 2.415 | 890 | 27.005 |
| M Atividades profissionais, científicas e técnicas | 5.583 | 16.102 | 8.761 | 280.879 |
| N Atividades administrativas e serviços complementares | 3.610 | 26.376 | 22.301 | 612.128 |
| O Administração pública, defesa e seguridade social | 540 | 112.617 | 112.605 | 8.352.825 |
| P Educação | 1.816 | 16.316 | 13.967 | 780.335 |
| Q Saúde humana e serviços sociais | 4.606 | 30.867 | 24.212 | 1.075.915 |
| R Artes, cultura, esporte e recreação | 958 | 2.589 | 1.409 | 29.054 |
| S Outras atividades de serviços | 7.250 | 10.996 | 4.754 | 132.281 |
| T Serviços domésticos | - | - | - | - |
| U Organismos internacionais e outras instituições extraterritoriais | 1 | X | X | X |

Fonte: IBGE, Cadastro Central de Empresas, SIDRA tabela 9418 (variáveis 2585, 707, 708 e 662; classificação 12762, seções). A tabela 9418 conta a empresa no município da sede; a 9509 conta unidades locais.  
Consulta: `https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/n3/11/v/2585,707,708,662/p/last%203/c12762/117897,116830,116880,116910,117296,117307,117329,117363,117484,117543,117555,117608,117666,117673,117714,117774,117788,117810,117838,117861,117888,117892?formato=json`  
Arquivo bruto: `dados/cempre_9418_pvh_secoes_cnae_2022_2024.json`

Porto Velho, 2024, por divisão da CNAE 2.0 (divisões com ao menos uma empresa):

| Divisão CNAE | Empresas | Pessoal ocupado | Assalariados | Salários (R$ mil) |
| --- | ---: | ---: | ---: | ---: |
| 01 Agricultura, pecuária e serviços relacionados | 70 | 461 | 340 | 14.635 |
| 02 Produção florestal | 47 | 96 | 34 | 431 |
| 03 Pesca e aquicultura | 7 | 18 | 7 | 220 |
| 07 Extração de minerais metálicos | 21 | 64 | 22 | 757 |
| 08 Extração de minerais não-metálicos | 40 | 310 | 244 | 11.151 |
| 09 Atividades de apoio à extração de minerais | 5 | 7 | - | - |
| 10 Fabricação de produtos alimentícios | 197 | 1.486 | 1.221 | 28.557 |
| 11 Fabricação de bebidas | 10 | 396 | 379 | 15.220 |
| 13 Fabricação de produtos têxteis | 7 | 13 | 6 | 103 |
| 14 Confecção de artigos do vestuário e acessórios | 53 | 234 | 172 | 4.126 |
| 15 Preparação de couros e fabricação de artefatos de couro, artigos para viagem e calçados | 3 | 314 | 311 | 11.782 |
| 16 Fabricação de produtos de madeira | 89 | 491 | 393 | 12.504 |
| 17 Fabricação de celulose, papel e produtos de papel | 10 | 43 | 33 | 987 |
| 18 Impressão e reprodução de gravações | 56 | 212 | 145 | 3.841 |
| 19 Fabricação de coque, de produtos derivados do petróleo e de biocombustíveis | 1 | X | X | X |
| 20 Fabricação de produtos químicos | 15 | 103 | 76 | 2.778 |
| 22 Fabricação de produtos de borracha e de material plástico | 8 | 65 | 57 | 1.834 |
| 23 Fabricação de produtos de minerais não-metálicos | 56 | 697 | 623 | 18.339 |
| 24 Metalurgia | 10 | 84 | 73 | 2.915 |
| 25 Fabricação de produtos de metal, exceto máquinas e equipamentos | 87 | 444 | 338 | 9.282 |
| 27 Fabricação de máquinas, aparelhos e materiais elétricos | 2 | X | X | X |
| 28 Fabricação de máquinas e equipamentos | 10 | 21 | 9 | 218 |
| 29 Fabricação de veículos automotores, reboques e carrocerias | 22 | 105 | 75 | 1.739 |
| 30 Fabricação de outros equipamentos de transporte, exceto veículos automotores | 4 | 9 | 6 | 148 |
| 31 Fabricação de móveis | 29 | 106 | 71 | 2.093 |
| 32 Fabricação de produtos diversos | 40 | 219 | 175 | 3.944 |
| 33 Manutenção, reparação e instalação de máquinas e equipamentos | 103 | 255 | 134 | 3.206 |
| 35 Eletricidade, gás e outras utilidades | 18 | 1.721 | 1.682 | 95.580 |
| 36 Captação, tratamento e distribuição de água | 7 | 1.075 | 1.053 | 71.875 |
| 37 Esgoto e atividades relacionadas | 7 | X | X | X |
| 38 Coleta, tratamento e disposição de resíduos; recuperação de materiais | 46 | 436 | 375 | 11.161 |
| 39 Descontaminação e outros serviços de gestão de resíduos | 2 | X | X | X |
| 41 Construção de edifícios | 526 | 1.716 | 965 | 25.993 |
| 42 Obras de infraestrutura | 61 | 1.118 | 1.038 | 15.550 |
| 43 Serviços especializados para construção | 424 | 1.684 | 1.176 | 31.829 |
| 45 Comércio e reparação de veículos automotores e motocicletas | 1.069 | 5.504 | 4.182 | 176.259 |
| 46 Comércio por atacado, exceto veículos automotores e motocicletas | 1.292 | 5.890 | 4.209 | 133.815 |
| 47 Comércio varejista | 4.728 | 17.772 | 12.082 | 323.349 |
| 49 Transporte terrestre | 346 | 2.678 | 2.274 | 42.666 |
| 50 Transporte aquaviário | 29 | 390 | 351 | 14.849 |
| 51 Transporte aéreo | 3 | 44 | 40 | 2.951 |
| 52 Armazenamento e atividades auxiliares dos transportes | 100 | 485 | 376 | 13.856 |
| 53 Correio e outras atividades de entrega | 27 | 100 | 64 | 1.826 |
| 55 Alojamento | 106 | 769 | 634 | 14.638 |
| 56 Alimentação | 930 | 4.680 | 3.574 | 77.147 |
| 58 Edição e edição integrada à impressão | 47 | 113 | 47 | 1.612 |
| 59 Atividades cinematográficas, produção de vídeos e de programas de televisão; gravação de som e edição de música | 50 | 97 | 32 | 1.165 |
| 60 Atividades de rádio e de televisão | 46 | 427 | 365 | 12.647 |
| 61 Telecomunicações | 42 | 224 | 172 | 4.601 |
| 62 Atividades dos serviços de tecnologia da informação | 172 | 411 | 162 | 4.251 |
| 63 Atividades de prestação de serviços de informação | 69 | 387 | 298 | 8.327 |
| 64 Atividades de serviços financeiros | 178 | 687 | 331 | 13.058 |
| 65 Seguros, resseguros, previdência complementar e planos de saúde | 18 | 611 | 569 | 21.263 |
| 66 Atividades auxiliares dos serviços financeiros, seguros, previdência complementar e planos de saúde | 217 | 606 | 292 | 9.138 |
| 68 Atividades imobiliárias | 346 | 924 | 291 | 6.447 |
| 69 Atividades jurídicas, de contabilidade e de auditoria | 944 | 2.669 | 1.386 | 42.034 |
| 70 Atividades de sedes de empresas e de consultoria em gestão empresarial | 148 | 460 | 238 | 19.020 |
| 71 Serviços de arquitetura e engenharia; testes e análises técnicas | 500 | 1.351 | 696 | 17.470 |
| 72 Pesquisa e desenvolvimento científico | 11 | 51 | 28 | 122 |
| 73 Publicidade e pesquisa de mercado | 259 | 553 | 229 | 5.759 |
| 74 Outras atividades profissionais, científicas e técnicas | 249 | 1.556 | 1.194 | 64.665 |
| 75 Atividades veterinárias | 61 | 157 | 77 | 1.861 |
| 77 Aluguéis não-imobiliários e gestão de ativos intangíveis não-financeiros | 233 | 828 | 512 | 15.393 |
| 78 Seleção, agenciamento e locação de mão-de-obra | 28 | 853 | 825 | 29.481 |
| 79 Agências de viagens, operadores turísticos e serviços de reservas | 111 | 273 | 138 | 3.375 |
| 80 Atividades de vigilância, segurança e investigação | 98 | 4.935 | 4.817 | 145.431 |
| 81 Serviços para edifícios e atividades paisagísticas | 492 | 4.516 | 4.354 | 100.209 |
| 82 Serviços de escritório, de apoio administrativo e outros serviços prestados às empresas | 738 | 3.832 | 2.888 | 92.651 |
| 84 Administração pública, defesa e seguridade social | 131 | 72.139 | 72.135 | 6.302.012 |
| 85 Educação | 646 | 9.159 | 8.283 | 590.412 |
| 86 Atividades de atenção à saúde humana | 1.399 | 15.383 | 13.023 | 671.844 |
| 87 Atividades de atenção à saúde humana integradas com assistência social, prestadas em residências coletivas e particulares | 22 | 97 | 66 | 2.206 |
| 88 Serviços de assistência social sem alojamento | 22 | 588 | 564 | 23.419 |
| 90 Atividades artísticas, criativas e de espetáculos | 46 | 98 | 44 | 247 |
| 91 Atividades ligadas ao patrimônio cultural e ambiental | 4 | X | X | X |
| 92 Atividades de exploração de jogos de azar e apostas | 1 | X | X | X |
| 93 Atividades esportivas e de recreação e lazer | 291 | 984 | 616 | 13.099 |
| 94 Atividades de organizações associativas | 1.416 | 2.840 | 1.457 | 54.656 |
| 95 Reparação e manutenção de equipamentos de informática e comunicação e de objetos pessoais e domésticos | 118 | 393 | 257 | 6.202 |
| 96 Outras atividades de serviços pessoais | 291 | 906 | 538 | 13.753 |

Fonte: IBGE, Cadastro Central de Empresas, SIDRA tabela 9418, todas as categorias da CNAE, Porto Velho, 2024. O arquivo bruto vai até o nível de classe CNAE (1.067 categorias).  
Consulta: `https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json`  
Arquivo bruto: `dados/cempre_9418_pvh_todas_classes_cnae_2024.json`

### 5.7 Microempreendedores individuais (2022)

| Grupamento / seção | MEIs em PVH | Entradas em PVH | Saídas em PVH | MEIs em RO |
| --- | ---: | ---: | ---: | ---: |
| Total | 30.246 | 6.838 | 2.296 | 87.982 |
| A Agricultura, pecuária, produção florestal, pesca e aquicultura | 93 | 31 | 10 | 404 |
| B – E Indústria geral | 2.383 | 549 | 158 | 8.331 |
| C Indústrias de transformação | 2.308 | 536 | 155 | 8.085 |
| E Água, esgoto, atividades de gestão de resíduos e descontaminação | 75 | 13 | 3 | 246 |
| F Construção | 2.344 | 557 | 154 | 8.481 |
| G Comércio; reparação de veículos automotores e motocicletas | 11.359 | 2.370 | 960 | 32.309 |
| H – U Serviços | 14.067 | 3.331 | 1.014 | 38.457 |
| H Transporte, armazenagem e correio | 1.854 | 457 | 127 | 5.457 |
| I Alojamento e alimentação | 3.799 | 846 | 279 | 9.993 |
| J – N Informação, comunicação e atividades financeiras, imobiliárias, profissionais e administrativas | 3.172 | 811 | 286 | 8.295 |
| J Informação e comunicação | 427 | 148 | 50 | 896 |
| M Atividades profissionais, científicas e técnicas | 1.499 | 371 | 148 | 4.053 |
| N Atividades administrativas e serviços complementares | 1.246 | 292 | 88 | 3.346 |
| O – Q Administração pública, defesa e seguridade social, educação, saúde humana e serviços sociais | 809 | 218 | 97 | 1.879 |
| P Educação | 740 | 190 | 88 | 1.723 |
| Q Saúde humana e serviços sociais | 69 | 28 | 9 | 156 |
| R – U Outros serviços | 4.433 | 999 | 225 | 12.833 |
| R Artes, cultura, esporte e recreação | 109 | 36 | 6 | 285 |
| S Outras atividades de serviços | 3.966 | 889 | 207 | 11.596 |
| T Serviços domésticos | 358 | 74 | 12 | 952 |

Fonte: IBGE, Estatísticas dos Cadastros de Microempreendedores Individuais, SIDRA tabela 9597 (ano 2022, único disponível).  
Consulta: `https://apisidra.ibge.gov.br/values/t/9597/n6/1100205/n3/11/v/allxp/p/2022/c956/all?formato=json`  
Arquivo bruto: `dados/mei_9597_pvh_ro_2022.json`

## 6. Pesquisas trimestrais em Rondônia (3º tri/2024 a 2º tri/2026)

### 6.1 Produção de ovos de galinha

| Território | Variável | 3T2024 | 4T2024 | 1T2025 | 2T2025 | 3T2025 | 4T2025 | 1T2026 | 2T2026 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Rondônia | Informantes | 12 | 13 | 14 | 14 | 15 | 15 | 15 | 15 |
| Rondônia | Galinhas poedeiras (cabeças) | 934.640 | 903.407 | 984.158 | 940.013 | 1.009.219 | 1.005.309 | 995.497 | 1.064.667 |
| Rondônia | Ovos produzidos (mil dúzias) | 5.214 | 5.105 | 5.313 | 4.938 | 5.565 | 5.811 | 5.812 | 6.129 |
| Brasil | Informantes | 2.062 | 2.051 | 2.119 | 2.120 | 2.101 | 2.115 | 2.130 | 2.119 |
| Brasil | Galinhas poedeiras (cabeças) | 206.883.587 | 206.606.704 | 213.328.947 | 216.337.442 | 217.410.844 | 218.059.756 | 216.722.703 | 218.460.537 |
| Brasil | Ovos produzidos (mil dúzias) | 1.205.391 | 1.209.554 | 1.210.262 | 1.243.047 | 1.241.639 | 1.259.173 | 1.227.686 | 1.252.461 |

RO, soma de 2025: 21.627 mil dúzias nas granjas pesquisadas; a PPM, que cobre todos os produtores, registra 34.746 mil dúzias no mesmo ano. Em RO todos os informantes produzem ovos para consumo (nenhum para incubação).

Fonte: IBGE, Produção de Ovos de Galinha, SIDRA tabela 7524 (variáveis 151, 1988 e 29; total do trimestre). A tabela 915, indicada no pedido, foi encerrada no 1º tri/2024; a 7524 é a sucessora.  
Consulta: `https://apisidra.ibge.gov.br/values/t/7524/n3/11/n1/all/v/151,1988,29/p/last%208/c12716/115236/c1835/all?formato=json`  
Arquivo bruto: `dados/trimestral_7524_ovos_ro_ultimos8.json`

Série encerrada (tabela 915), Rondônia, para encadear o histórico:

| Variável | 2T2022 | 3T2022 | 4T2022 | 1T2023 | 2T2023 | 3T2023 | 4T2023 | 1T2024 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Informantes | 9 | 9 | 9 | 10 | 10 | 10 | 10 | 10 |
| Galinhas poedeiras (cabeças) | 590.645 | 612.527 | 626.720 | 641.739 | 657.431 | 637.784 | 665.871 | 678.890 |
| Ovos produzidos (mil dúzias) | 3.335 | 3.379 | 3.373 | 3.412 | 3.460 | 3.739 | 3.859 | 4.026 |

Fonte: IBGE, Produção de Ovos de Galinha, SIDRA tabela 915 (série encerrada).  
Consulta: `https://apisidra.ibge.gov.br/values/t/915/n3/11/n1/all/v/151,1988,29/p/last%208/c12716/115236?formato=json`  
Arquivo bruto: `dados/trimestral_915_ovos_ro_ultimos8_serie_encerrada.json`

### 6.2 Abate de bovinos

| Território | Variável | 3T2024 | 4T2024 | 1T2025 | 2T2025 | 3T2025 | 4T2025 | 1T2026 | 2T2026 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Rondônia | Animais abatidos: Total | 836.155 | 760.434 | 848.515 | 881.283 | 981.243 | 892.454 | 862.983 | 894.031 |
| Rondônia | Animais abatidos: Bois | 451.881 | 432.067 | 344.658 | 339.781 | 423.912 | 475.704 | 356.544 | 364.667 |
| Rondônia | Animais abatidos: Vacas | 226.249 | 196.855 | 308.639 | 348.655 | 354.721 | 294.877 | 333.208 | 309.872 |
| Rondônia | Animais abatidos: Novilhos | X | X | X | X | X | X | X | 9.787 |
| Rondônia | Animais abatidos: Novilhas | X | X | X | X | X | X | X | 209.705 |
| Rondônia | Peso das carcaças (t) | 210.230 | 191.118 | 199.827 | 209.170 | 245.372 | 229.805 | 211.389 | 221.983 |
| Brasil | Animais abatidos: Total | 10.500.586 | 9.687.366 | 9.962.917 | 10.585.635 | 11.347.487 | 11.056.273 | 10.311.847 | 10.721.343 |
| Brasil | Animais abatidos: Bois | 5.822.351 | 5.400.413 | 4.634.958 | 4.844.558 | 5.623.594 | 5.875.889 | 4.726.647 | 5.015.553 |
| Brasil | Animais abatidos: Vacas | 2.929.932 | 2.667.098 | 3.327.970 | 3.605.549 | 3.499.815 | 3.129.438 | 3.461.797 | 3.423.504 |
| Brasil | Animais abatidos: Novilhos | 420.376 | 427.798 | 404.075 | 382.160 | 503.102 | 558.995 | 430.305 | 447.552 |
| Brasil | Animais abatidos: Novilhas | 1.327.927 | 1.192.057 | 1.595.914 | 1.753.368 | 1.720.976 | 1.491.951 | 1.693.098 | 1.834.734 |
| Brasil | Peso das carcaças (t) | 2.784.341 | 2.532.548 | 2.507.463 | 2.678.248 | 2.980.055 | 2.937.450 | 2.640.658 | 2.758.070 |

Rondônia por tipo de inspeção:

| Variável | 3T2024 | 4T2024 | 1T2025 | 2T2025 | 3T2025 | 4T2025 | 1T2026 | 2T2026 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Informantes: Total | 38 | 39 | 40 | 39 | 39 | 40 | 39 | 38 |
| Informantes: Federal | 14 | 14 | 14 | 14 | 14 | 15 | 15 | 14 |
| Informantes: Estadual | 8 | 8 | 8 | 7 | 7 | 7 | 7 | 7 |
| Informantes: Municipal | 16 | 17 | 18 | 18 | 18 | 18 | 17 | 17 |
| Animais abatidos: Federal | 761.387 | 685.772 | 774.192 | 795.199 | 885.789 | 791.222 | 774.103 | 808.129 |
| Animais abatidos: Estadual | 57.892 | 56.493 | 55.533 | 64.134 | 71.905 | 74.640 | 63.373 | 58.103 |
| Animais abatidos: Municipal | 16.876 | 18.169 | 18.790 | 21.950 | 23.549 | 26.592 | 25.507 | 27.799 |

RO em 2025: 3.603.495 cabeças abatidas, o equivalente a 19,8% do rebanho de 31/12/2024.

Fonte: IBGE, Pesquisa Trimestral do Abate de Animais, SIDRA tabela 1092 (variáveis 151, 284 e 285).  
Consulta: `https://apisidra.ibge.gov.br/values/t/1092/n3/11/n1/all/v/151,284,285/p/last%208/c12716/115236/c18/992,55,56,111734,111735/c12529/118225,111737,111738,111739?formato=json`  
Arquivo bruto: `dados/trimestral_1092_abate_bovinos_ro_ultimos8.json`

Abate de suínos e de frangos em Rondônia (complemento):

| Variável | 3T2024 | 4T2024 | 1T2025 | 2T2025 | 3T2025 | 4T2025 | 1T2026 | 2T2026 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Suínos: informantes | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 |
| Suínos: animais abatidos | 7.619 | 8.439 | 6.995 | 7.800 | 6.964 | 7.423 | 6.331 | 7.250 |
| Suínos: peso das carcaças (t) | 554 | 634 | 492 | 468 | 422 | 564 | 407 | 431 |
| Frangos: informantes | 4 | 4 | 4 | 4 | 5 | 7 | 7 | 7 |
| Frangos: animais abatidos | 4.108.059 | 4.338.233 | 4.377.639 | 4.393.590 | 4.549.582 | 4.527.934 | 4.545.041 | 4.419.002 |
| Frangos: peso das carcaças (t) | 10.351 | 10.406 | 10.666 | 11.046 | 11.154 | 11.327 | 11.446 | 10.989 |

Fonte: IBGE, Pesquisa Trimestral do Abate de Animais, SIDRA tabelas 1093 (suínos) e 1094 (frangos).  
Consultas: `https://apisidra.ibge.gov.br/values/t/1093/n3/11/v/151,284,285/p/last%208/c12716/115236/c12529/118225?formato=json`; `https://apisidra.ibge.gov.br/values/t/1094/n3/11/v/151,284,285/p/last%208/c12716/115236/c12529/118225?formato=json`

### 6.3 Leite adquirido pela indústria

| Território | Variável | 3T2024 | 4T2024 | 1T2025 | 2T2025 | 3T2025 | 4T2025 | 1T2026 | 2T2026 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Rondônia | Informantes | 58 | 66 | 72 | 72 | 71 | 70 | 69 | 69 |
| Rondônia | Leite cru adquirido (mil litros) | 104.934 | 145.061 | 153.618 | 134.768 | 117.204 | 158.164 | 137.562 | 123.194 |
| Rondônia | Preço médio (R$/litro) | 2,79 | 2,78 | 2,35 | 2,27 | 2,14 | 1,91 | 1,88 | 2,36 |
| Brasil | Informantes | 1.925 | 1.928 | 2.019 | 1.998 | 1.986 | 2.014 | 2.035 | 2.029 |
| Brasil | Leite cru adquirido (mil litros) | 6.358.355 | 6.783.999 | 6.608.360 | 6.549.388 | 7.087.761 | 7.367.508 | 6.786.539 | 6.613.992 |
| Brasil | Preço médio (R$/litro) | 2,80 | 2,76 | 2,76 | 2,74 | 2,57 | 2,21 | 2,24 | 2,70 |

Fonte: IBGE, Pesquisa Trimestral do Leite, SIDRA tabela 1086 (variáveis 151, 282, 283 e 2522).  
Consulta: `https://apisidra.ibge.gov.br/values/t/1086/n3/11/n1/all/v/151,282,283,2522/p/last%208/c12716/115236/c12529/118225?formato=json`  
Arquivo bruto: `dados/trimestral_1086_leite_ro_ultimos8.json`

## 7. Banco Central: crédito rural (SICOR) e indicadores macro

Notas de leitura. (1) Ano = ano de emissão do contrato (ano civil, não ano-safra). (2) 2026 cobre os meses 01 a 11 disponíveis em 07/12/2026; o último mês pode estar incompleto. (3) Atividade 1 = agrícola e 2 = pecuária, conforme o próprio retorno da API (soja vem com 1, bovinos com 2). (4) Valores em reais correntes.

### 7.1 Crédito rural contratado, por finalidade e atividade

Rondônia:

| Finalidade | 2023 contratos | 2023 R$ milhões | 2024 contratos | 2024 R$ milhões | 2025 contratos | 2025 R$ milhões | 2026 (jan-nov) contratos | 2026 (jan-nov) R$ milhões |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Custeio | 27.117 | 5.396,3 | 20.986 | 4.650,2 | 19.173 | 4.702,2 | 11.637 | 2.971,9 |
| Investimento | 13.011 | 2.730,8 | 14.370 | 2.683,2 | 12.054 | 2.117,3 | 23.047 | 1.984,9 |
| Comercialização | 63 | 131,1 | 79 | 195,9 | 63 | 172,6 | 44 | 88,2 |
| Industrialização | 13 | 36,7 | 16 | 50,4 | 12 | 68,6 | 12 | 60,2 |
| **Total** | 40.204 | 8.295,0 | 35.451 | 7.579,6 | 31.302 | 7.060,7 | 34.740 | 5.105,3 |
| Total agrícola | 3.152 | 2.342,4 | 2.834 | 1.915,4 | 3.686 | 1.653,8 | 9.124 | 1.390,7 |
| Total pecuária | 37.052 | 5.952,6 | 32.617 | 5.664,2 | 27.616 | 5.406,9 | 25.616 | 3.714,6 |

Porto Velho:

| Finalidade | 2023 contratos | 2023 R$ milhões | 2024 contratos | 2024 R$ milhões | 2025 contratos | 2025 R$ milhões | 2026 (jan-nov) contratos | 2026 (jan-nov) R$ milhões |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Custeio | 2.398 | 404,0 | 1.703 | 348,3 | 1.578 | 382,4 | 690 | 123,8 |
| Investimento | 899 | 243,3 | 695 | 193,5 | 627 | 149,9 | 1.192 | 123,8 |
| Comercialização | 4 | 13,9 | 7 | 30,9 | 9 | 25,4 | 1 | 4,5 |
| Industrialização | 5 | 1,7 | 8 | 3,4 | 1 | 3,5 | 4 | 1,7 |
| **Total** | 3.306 | 662,9 | 2.413 | 576,1 | 2.215 | 561,3 | 1.887 | 253,7 |
| Total agrícola | 201 | 232,8 | 131 | 180,3 | 186 | 166,7 | 444 | 62,6 |
| Total pecuária | 3.105 | 430,1 | 2.282 | 395,8 | 2.029 | 394,6 | 1.443 | 191,1 |

Norte de RO (13 mun.):

| Finalidade | 2023 contratos | 2023 R$ milhões | 2024 contratos | 2024 R$ milhões | 2025 contratos | 2025 R$ milhões | 2026 (jan-nov) contratos | 2026 (jan-nov) R$ milhões |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Custeio | 10.220 | 1.951,6 | 7.611 | 1.586,5 | 6.270 | 1.387,7 | 3.387 | 709,7 |
| Investimento | 3.961 | 946,0 | 4.206 | 892,7 | 3.311 | 654,8 | 6.240 | 604,2 |
| Comercialização | 34 | 55,2 | 39 | 80,0 | 31 | 69,7 | 2 | 5,0 |
| Industrialização | 5 | 1,7 | 8 | 3,4 | 3 | 12,1 | 6 | 12,2 |
| **Total** | 14.220 | 2.954,5 | 11.864 | 2.562,6 | 9.615 | 2.124,3 | 9.635 | 1.331,1 |
| Total agrícola | 994 | 964,4 | 713 | 742,9 | 771 | 555,6 | 1.993 | 309,2 |
| Total pecuária | 13.226 | 1.990,1 | 11.151 | 1.819,6 | 8.844 | 1.568,7 | 7.642 | 1.021,9 |

Comparação no mesmo período (janeiro a novembro), valor total contratado:

| Território | Jan-nov/2025 (R$ milhões) | Jan-nov/2026 (R$ milhões) | Variação | Contratos jan-nov/2025 | Contratos jan-nov/2026 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Rondônia | 6.511,7 | 5.105,3 | -22% | 28.108 | 34.740 |
| Porto Velho | 509,0 | 253,7 | -50% | 2.004 | 1.887 |
| Norte de RO (13 mun.) | 1.964,2 | 1.331,1 | -32% | 8.758 | 9.635 |

Em 2026 o número de contratos de investimento sobe enquanto o valor cai. O movimento vem do Banco da Amazônia, cujos contratos de investimento em RO passaram de 2.237 (2025) para 12.132 (jan-nov/2026); desses, 11.208 são do PRONAF, subprograma 0056 (Microcrédito Produtivo Rural, Grupo B), somando R$ 163,5 milhões (média de R$ 14,6 mil por contrato; em 2025 foram 270 contratos).

Fonte: Banco Central do Brasil, SICOR, recurso `CusteioInvestimentoComercialIndustrialSemFiltros` (Olinda, v2), filtro `nomeUF eq 'RO'`; agregação própria por `codMunicIbge`.  
Consulta 2023: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272023%27`  
Consulta 2024: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272024%27`  
Consulta 2025: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272025%27`  
Consulta 2026: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272026%27`  
Arquivos brutos: `dados/bcb_sicor_credito_rural_municipios_ro_{2023,2024,2025,2026}.json`

### 7.2 Crédito rural por município do norte de RO

| Município | 2023 (R$ mi) | 2024 (R$ mi) | 2025 (R$ mi) | 2026 jan-nov (R$ mi) | Contratos 2025 | Custeio 2025 (R$ mi) | Investimento 2025 (R$ mi) | % pecuária 2025 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Porto Velho | 662,9 | 576,1 | 561,3 | 253,7 | 2.215 | 382,4 | 149,9 | 70,3% |
| Candeias do Jamari | 236,9 | 169,4 | 148,0 | 93,0 | 689 | 88,4 | 50,2 | 73,7% |
| Itapuã do Oeste | 54,5 | 48,2 | 45,0 | 30,5 | 210 | 22,0 | 14,4 | 42,3% |
| Nova Mamoré | 324,5 | 247,9 | 186,4 | 155,8 | 934 | 135,0 | 47,5 | 88,4% |
| Guajará-Mirim | 64,9 | 61,3 | 39,2 | 26,2 | 114 | 24,4 | 14,8 | 90,6% |
| Buritis | 124,4 | 107,8 | 91,4 | 76,0 | 712 | 62,1 | 29,3 | 98,1% |
| Campo Novo de Rondônia | 114,4 | 114,0 | 94,5 | 91,5 | 643 | 63,2 | 31,3 | 93,9% |
| Cujubim | 171,1 | 138,6 | 96,0 | 75,8 | 339 | 56,7 | 39,3 | 40,8% |
| Rio Crespo | 215,4 | 204,5 | 130,9 | 62,8 | 186 | 94,4 | 21,3 | 41,1% |
| Alto Paraíso | 258,8 | 210,9 | 147,8 | 78,1 | 691 | 86,1 | 54,3 | 60,2% |
| Ariquemes | 335,3 | 286,8 | 260,2 | 163,7 | 828 | 166,8 | 88,2 | 77,1% |
| Machadinho D'Oeste | 261,5 | 249,6 | 189,9 | 118,1 | 1.215 | 128,2 | 58,6 | 80,7% |
| Monte Negro | 130,0 | 147,5 | 133,7 | 106,0 | 839 | 78,0 | 55,5 | 98,3% |

Fonte: Banco Central do Brasil, SICOR, mesmo recurso e consultas da seção 7.1.

### 7.3 Custeio por produto

Rondônia, doze maiores produtos de 2025 (R$ milhões):

| Produto | Atividade | 2023 | 2024 | 2025 | 2026 (jan-nov) | % do custeio 2025 | Área financiada 2025 (ha) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Bovinos | Pecuária | 3.948,2 | 3.489,5 | 3.726,8 | 2.240,9 | 79,3% | 728.454 |
| Soja | Agrícola | 841,9 | 699,7 | 568,7 | 400,1 | 12,1% | 116.546 |
| Milho | Agrícola | 329,5 | 284,9 | 221,1 | 114,8 | 4,7% | 58.339 |
| Café | Agrícola | 50,0 | 50,3 | 81,7 | 77,7 | 1,7% | 3.245 |
| Peixe | Pecuária | 98,3 | 78,5 | 67,1 | 46,3 | 1,4% | 2.499 |
| Aquisição de insumos para fornecimento aos cooperados | Agrícola | 52,0 | 10,0 | 22,0 | 52,7 | 0,5% | 0 |
| Galináceos | Pecuária | 3,4 | 10,3 | 10,3 | 1,1 | 0,2% | 67 |
| Mandioca (aipim, macaxeira) | Agrícola | 1,2 | 1,3 | 1,0 | 0,9 | 0,0% | 111 |
| Vacinas, sais minerais e medicamentos | Pecuária | 0,5 | 0,0 | 0,6 | 0,1 | 0,0% | 316 |
| Arroz | Agrícola | 3,3 | 6,8 | 0,5 | 1,1 | 0,0% | 174 |
| Banana | Agrícola | 0,9 | 0,6 | 0,5 | 0,1 | 0,0% | 30 |
| Cacau | Agrícola | 0,0 | 0,1 | 0,4 | 0,5 | 0,0% | 49 |

Porto Velho, doze maiores produtos de 2025 (R$ milhões):

| Produto | Atividade | 2023 | 2024 | 2025 | 2026 (jan-nov) | % do custeio 2025 | Área financiada 2025 (ha) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Bovinos | Pecuária | 258,2 | 256,2 | 282,2 | 103,7 | 73,8% | 53.580 |
| Soja | Agrícola | 108,2 | 66,4 | 79,4 | 15,7 | 20,8% | 15.993 |
| Milho | Agrícola | 32,7 | 22,8 | 18,3 | 2,6 | 4,8% | 4.213 |
| Café | Agrícola | 0,2 | 0,1 | 0,8 | 0,1 | 0,2% | 57 |
| Mandioca (aipim, macaxeira) | Agrícola | 0,9 | 0,8 | 0,8 | 0,8 | 0,2% | 83 |
| Peixe | Pecuária | 0,8 | 0,9 | 0,5 | 0,3 | 0,1% | 28 |
| Galináceos | Pecuária | 1,8 | 0,6 | 0,3 | 0,1 | 0,1% | 34 |
| Vacinas, sais minerais e medicamentos | Pecuária | 0,0 | 0,0 | 0,1 | 0,0 | 0,0% | 75 |
| Suínos | Pecuária | 0,1 | 0,0 | 0,0 | 0,2 | 0,0% | 3 |
| Cacau | Agrícola | 0,0 | 0,1 | 0,0 | 0,0 | 0,0% | 1 |
| Cupuaçu | Agrícola | 0,0 | 0,0 | 0,0 | 0,0 | 0,0% | 2 |

Fonte: Banco Central do Brasil, SICOR, recurso `CusteioMunicipioProduto` (Olinda, v2), filtro `cdEstado eq '22'` (código do BCB para RO); agregação própria.  
Consulta 2023: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272023%27`  
Consulta 2024: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272024%27`  
Consulta 2025: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272025%27`  
Consulta 2026: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272026%27`  
Arquivos brutos: `dados/bcb_sicor_custeio_municipio_produto_ro_{2023,2024,2025,2026}.json`. Este recurso traz valor e área, não o número de contratos.

### 7.4 Investimento por item financiado

Rondônia, quinze maiores itens de 2025 (R$ milhões):

| Item financiado | Atividade | 2023 | 2024 | 2025 | 2026 (jan-nov) | % do investimento 2025 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Bovinos | Pecuária | 1.167,3 | 1.239,4 | 842,3 | 883,8 | 39,8% |
| Terraços, porteiras, mata-burros, currais, cochos, cercas | Pecuária | 445,1 | 538,7 | 412,1 | 313,0 | 19,5% |
| Máquinas e implementos | Agrícola | 177,5 | 108,3 | 110,8 | 62,0 | 5,2% |
| Colheitadeiras, colhedeiras e arrancadeiras | Agrícola | 160,7 | 130,7 | 76,1 | 51,3 | 3,6% |
| Armazém, depósito, silo, galpão, paiol, estufa e instalações congêneres | Pecuária | 51,7 | 71,2 | 54,5 | 40,0 | 2,6% |
| Trator | Agrícola | 96,5 | 54,5 | 53,0 | 44,5 | 2,5% |
| Pastagem | Agrícola | 65,6 | 52,6 | 53,0 | 98,3 | 2,5% |
| Máquinas, aparelhos e instrumentos | Pecuária | 44,0 | 44,7 | 42,7 | 5,0 | 2,0% |
| Correção intensiva do solo | Agrícola | 72,0 | 50,1 | 42,3 | 20,3 | 2,0% |
| Trator | Pecuária | 36,3 | 37,0 | 41,5 | 26,6 | 2,0% |
| Armazém, depósito, silo, galpão, paiol, estufa e instalações congêneres | Agrícola | 76,9 | 73,3 | 40,9 | 54,1 | 1,9% |
| Adubação intensiva do solo | Agrícola | 43,2 | 35,7 | 37,8 | 13,8 | 1,8% |
| Café | Agrícola | 15,6 | 28,4 | 34,7 | 94,1 | 1,6% |
| Máquinas e implementos | Pecuária | 45,4 | 27,0 | 27,5 | 16,6 | 1,3% |
| Correção intensiva do solo | Pecuária | 17,8 | 16,1 | 26,6 | 21,8 | 1,3% |

Porto Velho, quinze maiores itens de 2025 (R$ milhões):

| Item financiado | Atividade | 2023 | 2024 | 2025 | 2026 (jan-nov) | % do investimento 2025 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Bovinos | Pecuária | 112,2 | 91,6 | 66,9 | 39,5 | 44,6% |
| Terraços, porteiras, mata-burros, currais, cochos, cercas | Pecuária | 42,7 | 34,2 | 34,1 | 34,8 | 22,8% |
| Correção intensiva do solo | Agrícola | 7,7 | 6,6 | 11,5 | 0,0 | 7,7% |
| Materiais industrializados | Agrícola | 0,0 | 0,0 | 8,4 | 0,0 | 5,6% |
| Máquinas e implementos | Agrícola | 10,5 | 9,2 | 6,7 | 2,2 | 4,5% |
| Pastagem | Agrícola | 16,5 | 0,5 | 3,8 | 16,8 | 2,6% |
| Colheitadeiras, colhedeiras e arrancadeiras | Agrícola | 10,5 | 11,7 | 3,1 | 4,3 | 2,1% |
| Trator | Pecuária | 1,8 | 0,5 | 2,9 | 0,2 | 1,9% |
| Trator | Agrícola | 1,9 | 0,2 | 2,4 | 0,1 | 1,6% |
| Correção intensiva do solo | Pecuária | 2,9 | 0,9 | 2,0 | 5,2 | 1,3% |
| Máquinas, aparelhos e instrumentos | Pecuária | 3,6 | 3,5 | 1,7 | 0,0 | 1,2% |
| Armazém, depósito, silo, galpão, paiol, estufa e instalações congêneres | Pecuária | 1,8 | 2,4 | 1,2 | 1,4 | 0,8% |
| Caminhões | Pecuária | 0,0 | 1,1 | 0,9 | 0,0 | 0,6% |
| Açaí | Agrícola | 0,0 | 0,0 | 0,5 | 0,3 | 0,3% |
| Café | Agrícola | 0,0 | 0,1 | 0,5 | 2,7 | 0,3% |

Fonte: Banco Central do Brasil, SICOR, recurso `InvestMunicipioProduto` (Olinda, v2), filtro `cdEstado eq '22'`; agregação própria.  
Consulta 2023: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/InvestMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272023%27`  
Consulta 2024: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/InvestMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272024%27`  
Consulta 2025: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/InvestMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272025%27`  
Consulta 2026: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/InvestMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272026%27`  
Arquivos brutos: `dados/bcb_sicor_investimento_municipio_produto_ro_{2023,2024,2025,2026}.json`

Crédito de comercialização em Rondônia, por produto (R$ milhões e contratos):

| Produto | 2023 R$ mi (contratos) | 2024 R$ mi (contratos) | 2025 R$ mi (contratos) | 2026 R$ mi (contratos) |
| --- | ---: | ---: | ---: | ---: |
| Milho | 42,2 (17) | 77,1 (38) | 39,1 (18) | 37,9 (12) |
| Soja | 54,7 (29) | 77,4 (18) | 54,6 (24) | 8,2 (2) |
| Café | 24,2 (14) | 31,0 (17) | 16,6 (10) | 22,1 (28) |
| Arroz | 10,0 (1) | 7,0 (2) | 31,3 (5) | 20,0 (2) |
| Leite | 0,0 (0) | 0,0 (0) | 20,0 (2) | 0,0 (0) |
| Adiantamentos a cooperados por conta de produtos entregues para venda | 0,0 (0) | 0,0 (0) | 10,0 (1) | 0,0 (0) |
| Algodão | 0,0 (0) | 3,0 (1) | 0,0 (0) | 0,0 (0) |
| Bovinos | 0,1 (2) | 0,3 (2) | 1,0 (3) | 0,0 (0) |

Fonte: Banco Central do Brasil, SICOR, recurso `ComercRegiaoUFProduto` (Olinda, v2).  
Consulta: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/ComercRegiaoUFProduto?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20ge%20%272023%27`

### 7.5 Crédito rural em Rondônia por instituição financeira

| Instituição | 2023 R$ mi | % | contratos | 2024 R$ mi | % | contratos | 2025 R$ mi | % | contratos | 2026 jan-nov R$ mi | % | contratos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| BCO DA AMAZONIA S.A. | 2.159,2 | 26,0% | 8.363 | 2.004,2 | 26,4% | 6.167 | 2.571,8 | 36,4% | 7.808 | 1.518,0 | 29,7% | 14.375 |
| BCO DO BRASIL S.A. | 3.031,4 | 36,5% | 19.706 | 2.587,9 | 34,1% | 16.766 | 2.033,3 | 28,8% | 11.944 | 1.472,0 | 28,8% | 9.896 |
| BCO BRADESCO S.A. | 268,6 | 3,2% | 968 | 368,0 | 4,9% | 1.460 | 358,7 | 5,1% | 871 | 236,4 | 4,6% | 636 |
| COOP SICOOB CREDIP | 366,0 | 4,4% | 1.752 | 427,7 | 5,6% | 1.828 | 351,5 | 5,0% | 1.773 | 339,9 | 6,7% | 1.642 |
| COOP CRESOL AMAZONIA | 189,4 | 2,3% | 1.363 | 300,4 | 4,0% | 2.121 | 266,0 | 3,8% | 2.083 | 274,4 | 5,4% | 2.327 |
| SICOOB CREDISUL | 311,5 | 3,8% | 434 | 251,8 | 3,3% | 377 | 235,0 | 3,3% | 301 | 162,9 | 3,2% | 182 |
| BANCO SICOOB S.A. | 153,4 | 1,8% | 789 | 172,5 | 2,3% | 1.124 | 219,6 | 3,1% | 1.252 | 174,5 | 3,4% | 1.010 |
| CAIXA ECONOMICA FEDERAL | 686,7 | 8,3% | 1.744 | 468,4 | 6,2% | 1.130 | 196,5 | 2,8% | 1.967 | 124,3 | 2,4% | 1.444 |
| SICOOB AMAZÔNIA | 178,6 | 2,2% | 999 | 166,3 | 2,2% | 883 | 136,7 | 1,9% | 667 | 153,4 | 3,0% | 737 |
| COOP SICOOB CENTRO | 215,5 | 2,6% | 1.389 | 207,8 | 2,7% | 1.305 | 134,3 | 1,9% | 663 | 122,5 | 2,4% | 851 |
| CCLA CREDISIS JICRED | 71,8 | 0,9% | 393 | 122,8 | 1,6% | 539 | 72,7 | 1,0% | 342 | 46,5 | 0,9% | 198 |
| CREDISIS CREDIARI COOP LTDA. | 60,9 | 0,7% | 139 | 41,4 | 0,5% | 85 | 69,6 | 1,0% | 110 | 25,3 | 0,5% | 70 |

Por segmento (R$ milhões):

| Segmento | 2023 | 2024 | 2025 | 2026 (jan-nov) |
| --- | ---: | ---: | ---: | ---: |
| Banco Comercial | 2.159,2 | 2.004,2 | 2.571,8 | 1.518,0 |
| Banco do Brasil - Banco Múltiplo | 3.031,4 | 2.587,9 | 2.033,3 | 1.472,0 |
| Cooperativa de Crédito | 1.666,4 | 1.691,3 | 1.439,2 | 1.331,6 |
| Banco Múltiplo | 542,3 | 570,7 | 532,2 | 363,3 |
| Banco Múltiplo Cooperativo | 203,3 | 255,3 | 280,3 | 295,5 |
| Caixa Econômica Federal | 686,7 | 468,4 | 196,5 | 124,3 |
| Sociedade de Crédito, Financiamento e Investimento | 5,5 | 1,8 | 7,5 | 0,6 |

O Banco da Amazônia é o operador do FNO; a API não devolve o nome da fonte de recursos junto com o código, por isso o FNO não aparece isolado (ver Lacunas).

Fonte: Banco Central do Brasil, SICOR, recurso `SegmentoIFRegiaoUF` (Olinda, v2), filtro `nomeUF eq 'RO' and AnoEmissao ge '2023'`; agregação própria.  
Consulta: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/SegmentoIFRegiaoUF?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20ge%20%272023%27`  
Arquivo bruto: `dados/bcb_sicor_SegmentoIFRegiaoUF_ro_2023_2026.json`

### 7.6 Crédito rural por programa

Rondônia (R$ milhões e contratos):

| Código | Programa | 2023 R$ mi | contratos | 2024 R$ mi | contratos | 2025 R$ mi | contratos | 2026 jan-nov R$ mi | contratos |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0999 | Sem programa | 4.557,6 | 6.891 | 3.814,8 | 5.695 | 3.555,1 | 4.593 | 2.314,1 | 3.291 |
| 0001 | PRONAF | 2.252,0 | 28.729 | 2.443,1 | 25.497 | 2.166,7 | 22.790 | 1.835,3 | 28.567 |
| 0050 | PRONAMP | 1.119,7 | 3.805 | 1.102,3 | 3.698 | 1.086,9 | 3.258 | 778,3 | 2.591 |
| 0154 | MODERFROTA | 101,6 | 168 | 56,7 | 112 | 67,0 | 208 | 20,2 | 48 |
| 0222 | RENOVAGRO | 61,3 | 36 | 45,0 | 42 | 62,4 | 112 | 77,6 | 89 |
| 0162 | INOVAGRO | 34,0 | 158 | 37,0 | 173 | 49,4 | 183 | 37,2 | 122 |
| 0163 | PCA | 52,9 | 31 | 9,3 | 4 | 33,0 | 38 | 32,5 | 1 |
| 0070 | nome não devolvido pela API | 9,9 | 19 | 10,8 | 9 | 13,1 | 11 | 3,3 | 7 |
| 0153 | nome não devolvido pela API | 83,7 | 345 | 54,5 | 189 | 10,9 | 57 | 0,0 | 0 |
| 0201 | PROGRAMA NACIONAL DE... | 1,8 | 11 | 5,2 | 29 | 9,7 | 47 | 6,6 | 23 |
| 0152 | PROIRRIGA | 1,2 | 2 | 1,1 | 3 | 6,4 | 5 | 0,3 | 1 |
| 0156 | nome não devolvido pela API | 19,3 | 9 | 0,0 | 0 | 0,0 | 0 | 0,0 | 0 |

Porto Velho (R$ milhões e contratos):

| Código | Programa | 2023 R$ mi | contratos | 2024 R$ mi | contratos | 2025 R$ mi | contratos | 2026 jan-nov R$ mi | contratos |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0999 | Sem programa | 316,6 | 277 | 276,0 | 186 | 262,4 | 140 | 64,7 | 53 |
| 0001 | PRONAF | 269,6 | 2.913 | 254,4 | 2.142 | 251,4 | 1.981 | 159,5 | 1.783 |
| 0050 | PRONAMP | 40,0 | 82 | 36,2 | 76 | 37,8 | 71 | 17,8 | 34 |
| 0162 | INOVAGRO | 0,0 | 0 | 0,0 | 0 | 3,9 | 9 | 4,4 | 10 |
| 0154 | MODERFROTA | 3,6 | 3 | 2,9 | 5 | 3,1 | 10 | 0,0 | 0 |
| 0222 | RENOVAGRO | 9,3 | 5 | 4,1 | 1 | 2,7 | 4 | 7,4 | 7 |
| 0070 | nome não devolvido pela API | 0,4 | 1 | 0,4 | 1 | 0,0 | 0 | 0,0 | 0 |
| 0163 | PCA | 12,1 | 4 | 0,0 | 0 | 0,0 | 0 | 0,0 | 0 |
| 0153 | nome não devolvido pela API | 2,9 | 10 | 2,1 | 2 | 0,0 | 0 | 0,0 | 0 |
| 0201 | PROGRAMA NACIONAL DE... | 0,8 | 5 | 0,0 | 0 | 0,0 | 0 | 0,0 | 0 |
| 0156 | nome não devolvido pela API | 7,7 | 6 | 0,0 | 0 | 0,0 | 0 | 0,0 | 0 |

Os nomes dos programas vêm truncados na API (por exemplo "PRONAF - PROGRAMA NA..."); a coluna usa a sigla do início do nome devolvido. O código 0201 vem como "PROGRAMA NACIONAL DE..." com subprogramas FTRA.

Fonte: Banco Central do Brasil, SICOR, recurso `CusteioInvestimentoComercialIndustrialSemFiltros` (valores) e `ProgramaSubprogramaRegiaoUF` (nomes dos programas).  
Consulta dos nomes: `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/ProgramaSubprogramaRegiaoUF?$format=json&$filter=AnoEmissao%20eq%20%272025%27%20and%20MesEmissao%20eq%20%2707%27`

### 7.7 Selic e IPCA

Meta Selic, datas de mudança desde janeiro de 2025 (% a.a.):

| Vigente a partir de | Meta Selic (% a.a.) |
| --- | ---: |
| 01/01/2025 (início da janela consultada) | 12,25 |
| 30/01/2025 | 13,25 |
| 20/03/2025 | 14,25 |
| 08/05/2025 | 14,75 |
| 19/06/2025 | 15,00 |
| 19/03/2026 | 14,75 |
| 30/04/2026 | 14,50 |
| 18/06/2026 | 14,25 |
| 06/08/2026 | 14,00 |
| 17/09/2026 | 13,75 |

Último valor da série: 13,75% a.a. em 07/12/2026.

Fonte: Banco Central do Brasil, SGS, série 432.  
Consultas: `https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados?formato=json&dataInicial=01/01/2025&dataFinal=07/12/2026`; `https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados/ultimos/20?formato=json`

IPCA (%):

| Mês de referência | IPCA no mês | IPCA acumulado em 12 meses |
| --- | ---: | ---: |
| 09/2025 | 0,48 | 5,17 |
| 10/2025 | 0,09 | 4,68 |
| 11/2025 | 0,18 | 4,46 |
| 12/2025 | 0,33 | 4,26 |
| 01/2026 | 0,33 | 4,44 |
| 02/2026 | 0,70 | 3,81 |
| 03/2026 | 0,88 | 4,14 |
| 04/2026 | 0,67 | 4,39 |
| 05/2026 | 0,58 | 4,72 |
| 06/2026 | 0,16 | 4,64 |
| 07/2026 | 0,07 | 4,44 |
| 08/2026 | -0,32 | 4,22 |
| 09/2026 | 0,82 | 4,58 |
| 10/2026 | 0,14 | 4,63 |

Fonte: Banco Central do Brasil, SGS, séries 433 (IPCA mensal) e 13522 (IPCA acumulado em 12 meses).  
Consultas: `https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados/ultimos/20?formato=json`; `https://api.bcb.gov.br/dados/serie/bcdata.sgs.13522/dados/ultimos/20?formato=json`

## Lacunas e ressalvas

- **PIB municipal por setor (SIDRA 5938):** a API devolve `...` para o valor adicionado por setor e para os impostos em 2022 e 2023; só o PIB total está disponível nesses anos. A composição setorial mais recente é a de 2021.
- **Tabela 915 (ovos):** série encerrada no 1º tri/2024. Foi usada a sucessora 7524 para os últimos 8 trimestres; a 915 ficou registrada só para encadear o histórico. Os níveis das duas séries não são diretamente comparáveis (o número de informantes em RO passa de 10, no fim da série antiga, para 12 a 15 na nova).
- **Pesquisas trimestrais (ovos, abate, leite):** só existem por UF; não há dado municipal. A pesquisa de ovos cobre apenas granjas maiores (a API informa só o número de informantes; o critério de corte não foi verificado aqui).
- **SICOR, recurso `ProgramaSubprogramaRegiaoUF`:** devolveu HTTP 500 para qualquer filtro por UF (`nomeUF` ou `cdEstado`). Contorno: valores por programa calculados a partir do recurso municipal, e nomes dos programas obtidos de uma consulta nacional de jul/2025 (nomes truncados pela própria API).
- **SICOR, fonte de recursos (FNO, poupança rural, recursos obrigatórios etc.):** os recursos por UF e por município trazem só o código `cdFonteRecurso`; o recurso `FonteRecursos` tem o nome mas não o código nem a UF, e respondeu HTTP 500 no teste. Não foi possível isolar o FNO; a participação do Banco da Amazônia (seção 7.5) serve de aproximação.
- **SICOR, taxas de juros:** a API não traz taxa por contrato; a taxa do FNO citada no contexto (9,5% a 10,5% a.a.) não pôde ser confirmada por API.
- **SICOR 2026:** dados de janeiro a novembro, extraídos em 07/12/2026; novembro pode estar incompleto. O serviço Olinda oscilou durante a coleta (HTTP 500 e 403 intermitentes); todas as consultas listadas no índice terminaram com HTTP 200.
- **Custeio e investimento por produto (SICOR):** esses recursos trazem valor e área, mas não o número de contratos por produto.
- **PEVS, madeira nativa (289) e silvicultura (291 e 5930):** séries com quebras bruscas (madeira em tora de RO: 3.008.405 m³ em 2021 e 43.226 m³ em 2022) e muitos `...` nos municípios do norte de RO a partir de 2020. Servem como ordem de grandeza, não como tendência.
- **Humaitá (AM), PEVS 2023:** açaí e castanha com 7 t cada, contra milhares de toneladas nos anos vizinhos; provável erro de registro na base do IBGE.
- **Aquicultura (3940):** a categoria agregada "Peixes" só existe a partir de 2025; para os anos anteriores o total foi calculado somando as 18 espécies. A variável de produção "Total" vem como `..` porque mistura unidades (kg e milheiros).
- **Matrizes bovinas de corte:** a PPM não publica matrizes de corte; só há vacas ordenhadas (tabela 94) e matrizes de suínos (tabela 3939). O abate de vacas da pesquisa trimestral é o melhor indicador indireto disponível.
- **Censo Agropecuário:** os dados são de 2017 e anteriores à expansão da soja no norte de RO; número de tratores, colheitadeiras e uso das terras estão defasados. Células com `X` foram omitidas pelo IBGE por sigilo.
- **CEMPRE por classe CNAE:** várias classes pequenas vêm com `X` (sigilo) em pessoal ocupado e salários; a contagem de empresas está sempre disponível. Os dados cobrem empresas e organizações formais ativas, não MEIs (para estes, só há 2022, tabela 9597).
- **Banana em Porto Velho (2025):** a produção passa de 22.867 t para 48.620 t com área colhida de 2.717 ha para 2.670 ha; convém confirmar na próxima revisão da PAM antes de usar em projeção.
- **Não levantado por falta de fonte nos hosts liberados:** preços correntes de mercado (boi, ovos, peixe, soja), frota, energia, CAGED/RAIS, comércio exterior e dados de licenciamento ambiental.

## Índice dos arquivos brutos e consultas

Todos em `pesquisa/dados/`. O mesmo índice está em `dados/_manifesto_consultas.tsv`.

| Arquivo | KB | URL da consulta |
| --- | ---: | --- |
| `bcb_sgs_13522_ipca_12m_ultimos20.json` | 1 | `https://api.bcb.gov.br/dados/serie/bcdata.sgs.13522/dados/ultimos/20?formato=json` |
| `bcb_sgs_432_meta_selic_2025_2026.json` | 26 | `https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados?formato=json&dataInicial=01/01/2025&dataFinal=07/12/2026` |
| `bcb_sgs_432_meta_selic_ultimos20.json` | 1 | `https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados/ultimos/20?formato=json` |
| `bcb_sgs_433_ipca_mensal_ultimos20.json` | 1 | `https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados/ultimos/20?formato=json` |
| `bcb_sicor_ComercRegiaoUFProduto_ro_2023_2026.json` | 36 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/ComercRegiaoUFProduto?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20ge%20%272023%27` |
| `bcb_sicor_ProgramaSubprogramaRegiaoUF_brasil_2025_07.json` | 587 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/ProgramaSubprogramaRegiaoUF?$format=json&$filter=AnoEmissao%20eq%20%272025%27%20and%20MesEmissao%20eq%20%2707%27` |
| `bcb_sicor_SegmentoIFRegiaoUF_ro_2023_2026.json` | 3.505 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/SegmentoIFRegiaoUF?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20ge%20%272023%27` |
| `bcb_sicor_credito_rural_municipios_ro_2023.json` | 3.363 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272023%27` |
| `bcb_sicor_credito_rural_municipios_ro_2024.json` | 3.386 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272024%27` |
| `bcb_sicor_credito_rural_municipios_ro_2025.json` | 3.118 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272025%27` |
| `bcb_sicor_credito_rural_municipios_ro_2026.json` | 2.817 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioInvestimentoComercialIndustrialSemFiltros?$format=json&$filter=nomeUF%20eq%20%27RO%27%20and%20AnoEmissao%20eq%20%272026%27` |
| `bcb_sicor_custeio_municipio_produto_ro_2023.json` | 2.146 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272023%27` |
| `bcb_sicor_custeio_municipio_produto_ro_2024.json` | 1.900 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272024%27` |
| `bcb_sicor_custeio_municipio_produto_ro_2025.json` | 1.707 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272025%27` |
| `bcb_sicor_custeio_municipio_produto_ro_2026.json` | 1.291 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/CusteioMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272026%27` |
| `bcb_sicor_investimento_municipio_produto_ro_2023.json` | 1.733 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/InvestMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272023%27` |
| `bcb_sicor_investimento_municipio_produto_ro_2024.json` | 2.074 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/InvestMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272024%27` |
| `bcb_sicor_investimento_municipio_produto_ro_2025.json` | 1.830 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/InvestMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272025%27` |
| `bcb_sicor_investimento_municipio_produto_ro_2026.json` | 2.198 | `https://olinda.bcb.gov.br/olinda/servico/SICOR/versao/v2/odata/InvestMunicipioProduto?$format=json&$filter=cdEstado%20eq%20%2722%27%20and%20AnoEmissao%20eq%20%272026%27` |
| `cempre_9418_pvh_secoes_cnae_2022_2024.json` | 128 | `https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/n3/11/v/2585,707,708,662/p/last%203/c12762/117897,116830,116880,116910,117296,117307,117329,117363,117484,117543,117555,117608,117666,117673,117714,117774,117788,117810,117838,117861,117888,117892?formato=json` |
| `cempre_9418_pvh_todas_classes_cnae_2024.json` | 1.114 | `https://apisidra.ibge.gov.br/values/t/9418/n6/1100205/v/2585,707,708,662/p/last%201/c12762/all?formato=json` |
| `cempre_9509_pvh_regiao_totais_2022_2024.json` | 23 | `https://apisidra.ibge.gov.br/values/t/9509/n6/1100205,1100023,1100809,1100106,1301704/n3/11/v/706,367,707,708,662,1606,10143/p/last%203?formato=json` |
| `censo2022_6803_abastecimento_agua_regiao.json` | 176 | `https://apisidra.ibge.gov.br/values/t/6803/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/n1/all/v/381,1000381/p/2022/c1821/all?formato=json` |
| `censo2022_6805_esgotamento_sanitario_regiao.json` | 84 | `https://apisidra.ibge.gov.br/values/t/6805/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/n1/all/v/381,1000381/p/2022/c11558/all?formato=json` |
| `censo2022_6892_destino_lixo_regiao.json` | 67 | `https://apisidra.ibge.gov.br/values/t/6892/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/n1/all/v/381,1000381/p/2022/c67/all?formato=json` |
| `censo2022_9922_domicilios_moradores_regiao.json` | 32 | `https://apisidra.ibge.gov.br/values/t/9922/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/381,382,5930/p/2022/c1/all?formato=json` |
| `censo2022_9923_populacao_urbana_rural_regiao.json` | 9 | `https://apisidra.ibge.gov.br/values/t/9923/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/93/p/2022/c1/all?formato=json` |
| `censoagro2017_6754_estab_area_por_atividade_regiao.json` | 203 | `https://apisidra.ibge.gov.br/values/t/6754/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/183,184/p/2017/c829/46302,46304/c221/111195/c12517/all/c220/110085?formato=json` |
| `censoagro2017_6754_estab_area_por_grupo_area_regiao.json` | 194 | `https://apisidra.ibge.gov.br/values/t/6754/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/183,184/p/2017/c829/46302/c221/111195/c12517/113601/c220/all?formato=json` |
| `censoagro2017_6872_tratores_maquinas_regiao.json` | 52 | `https://apisidra.ibge.gov.br/values/t/6872/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/183,9572/p/2017/c829/46302/c796/all/c12564/41145/c12771/45951?formato=json` |
| `censoagro2017_6881_orientacao_tecnica_regiao.json` | 117 | `https://apisidra.ibge.gov.br/values/t/6881/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/9587,184/p/2017/c829/46302/c222/110087/c218/46502/c12517/113601/c12567/all?formato=json` |
| `censoagro2017_6881_utilizacao_terras_regiao.json` | 141 | `https://apisidra.ibge.gov.br/values/t/6881/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/9587,184/p/2017/c829/46302/c222/all/c218/46502/c12517/113601/c12567/41151?formato=json` |
| `censoagro2017_6884_pessoal_ocupado_regiao.json` | 110 | `https://apisidra.ibge.gov.br/values/t/6884/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/10099,185/p/2017/c829/46302/c2/6794/c223/46571/c218/46502/c12517/all?formato=json` |
| `mei_9597_pvh_ro_2022.json` | 104 | `https://apisidra.ibge.gov.br/values/t/9597/n6/1100205/n3/11/v/allxp/p/2022/c956/all?formato=json` |
| `municipios_ro.json` | 22 | `https://servicodados.ibge.gov.br/api/v1/localidades/estados/11/municipios` |
| `pam_5457_lavouras_regiao_2016_2025.json` | 1.937 | `https://apisidra.ibge.gov.br/values/t/5457/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/8331,216,214,112,215/p/last%2010/c782/40124,40122,40141,40139,40138,40119,45982,40136,40102,40092,40120,0?formato=json` |
| `pam_5457_pvh_todos_produtos_2025.json` | 72 | `https://apisidra.ibge.gov.br/values/t/5457/n6/1100205/v/8331,216,214,215/p/last%201/c782/all?formato=json` |
| `pam_5457_ro_todos_produtos_2025.json` | 72 | `https://apisidra.ibge.gov.br/values/t/5457/n3/11/v/8331,216,214,215/p/last%201/c782/all?formato=json` |
| `pam_5457_soja_todos_municipios_ro_2015_2020_2023_2024_2025.json` | 171 | `https://apisidra.ibge.gov.br/values/t/5457/n6/in%20n3%2011/v/8331,214,215/p/2015,2020,2023,2024,2025/c782/40124?formato=json` |
| `pevs_289_extrativismo_regiao_2016_2025.json` | 558 | `https://apisidra.ibge.gov.br/values/t/289/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/144,145/p/last%2010/c193/0,3403,3405,3433,3434,3435,3440,3418?formato=json` |
| `pevs_289_extrativismo_todos_municipios_ro_2025.json` | 75 | `https://apisidra.ibge.gov.br/values/t/289/n6/in%20n3%2011/v/144,145/p/last%201/c193/3403,3405,3435?formato=json` |
| `pevs_291_silvicultura_regiao_2016_2025.json` | 267 | `https://apisidra.ibge.gov.br/values/t/291/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/142,143/p/last%2010/c194/0,3455,3456,3457?formato=json` |
| `pevs_5930_area_florestas_plantadas_regiao_2016_2025.json` | 293 | `https://apisidra.ibge.gov.br/values/t/5930/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/6549/p/last%2010/c734/all?formato=json` |
| `pevs_5930_area_florestas_plantadas_todos_municipios_ro_2025.json` | 27 | `https://apisidra.ibge.gov.br/values/t/5930/n6/in%20n3%2011/v/6549/p/last%201/c734/0,39326,83439?formato=json` |
| `pib_5938_municipios_regiao_2019_2023.json` | 118 | `https://apisidra.ibge.gov.br/values/t/5938/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/37,543,498,513,517,6575,525/p/last%205?formato=json` |
| `pib_5938_todos_municipios_ro_2023.json` | 59 | `https://apisidra.ibge.gov.br/values/t/5938/n6/in%20n3%2011/v/37,513,517,6575,525/p/last%201?formato=json` |
| `pop_6579_brasil_ultimos3.json` | 1 | `https://apisidra.ibge.gov.br/values/t/6579/n1/all/v/9324/p/last%203?formato=json` |
| `pop_6579_estimativas_regiao_ultimos6.json` | 17 | `https://apisidra.ibge.gov.br/values/t/6579/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/9324/p/last%206?formato=json` |
| `ppm_3939_bovinos_todos_municipios_ro_2025.json` | 11 | `https://apisidra.ibge.gov.br/values/t/3939/n6/in%20n3%2011/v/105/p/last%201/c79/2670?formato=json` |
| `ppm_3939_rebanhos_brasil_2025.json` | 1 | `https://apisidra.ibge.gov.br/values/t/3939/n1/all/v/105/p/last%201/c79/2670,32794,32796,32793?formato=json` |
| `ppm_3939_rebanhos_regiao_2016_2025.json` | 219 | `https://apisidra.ibge.gov.br/values/t/3939/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/105/p/last%2010/c79/2670,32794,32795,32796,32793,2672,2677?formato=json` |
| `ppm_3940_aquicultura_brasil_2025.json` | 1 | `https://apisidra.ibge.gov.br/values/t/3940/n1/all/v/4146,215/p/last%201/c654/79366,32876,32874?formato=json` |
| `ppm_3940_aquicultura_regiao_2016_2025.json` | 690 | `https://apisidra.ibge.gov.br/values/t/3940/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/4146,215/p/last%2010/c654/0,79366,32876,32875,32874,32873,32877,32872,32869,32881,32886?formato=json` |
| `ppm_3940_aquicultura_todas_especies_regiao_2016_2025.json` | 850 | `https://apisidra.ibge.gov.br/values/t/3940/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/4146/p/last%2010/c654/all?formato=json` |
| `ppm_3940_aquicultura_todos_municipios_ro_2025.json` | 44 | `https://apisidra.ibge.gov.br/values/t/3940/n6/in%20n3%2011/v/4146,215/p/last%201/c654/79366,32876?formato=json` |
| `ppm_74_origem_animal_brasil_2025.json` | 1 | `https://apisidra.ibge.gov.br/values/t/74/n1/all/v/106,215/p/last%201/c80/2682,2685,2687?formato=json` |
| `ppm_74_origem_animal_regiao_2016_2025.json` | 188 | `https://apisidra.ibge.gov.br/values/t/74/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/106,215/p/last%2010/c80/2682,2685,2687?formato=json` |
| `ppm_94_vacas_ordenhadas_regiao_2016_2025.json` | 26 | `https://apisidra.ibge.gov.br/values/t/94/n6/1100205,1100809,1101104,1100338,1100106,1100452,1100700,1100940,1100262,1100403,1100023,1100130,1101401,1301704/n3/11/v/107/p/last%2010?formato=json` |
| `trimestral_1086_leite_ro_ultimos8.json` | 17 | `https://apisidra.ibge.gov.br/values/t/1086/n3/11/n1/all/v/151,282,283,2522/p/last%208/c12716/115236/c12529/118225?formato=json` |
| `trimestral_1092_abate_bovinos_ro_ultimos8.json` | 268 | `https://apisidra.ibge.gov.br/values/t/1092/n3/11/n1/all/v/151,284,285/p/last%208/c12716/115236/c18/992,55,56,111734,111735/c12529/118225,111737,111738,111739?formato=json` |
| `trimestral_1093_abate_suinos_ro_ultimos8.json` | 7 | `https://apisidra.ibge.gov.br/values/t/1093/n3/11/v/151,284,285/p/last%208/c12716/115236/c12529/118225?formato=json` |
| `trimestral_1094_abate_frangos_ro_ultimos8.json` | 7 | `https://apisidra.ibge.gov.br/values/t/1094/n3/11/v/151,284,285/p/last%208/c12716/115236/c12529/118225?formato=json` |
| `trimestral_7524_ovos_ro_ultimos8.json` | 40 | `https://apisidra.ibge.gov.br/values/t/7524/n3/11/n1/all/v/151,1988,29/p/last%208/c12716/115236/c1835/all?formato=json` |
| `trimestral_915_ovos_ro_ultimos8_serie_encerrada.json` | 12 | `https://apisidra.ibge.gov.br/values/t/915/n3/11/n1/all/v/151,1988,29/p/last%208/c12716/115236?formato=json` |

