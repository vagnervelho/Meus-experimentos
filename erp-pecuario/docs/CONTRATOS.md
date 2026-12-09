# Contratos entre módulos (Fases 1 a 5)

Interfaces que cada etapa entrega para as seguintes. Uma seção curta por módulo: funções públicas, parâmetros,
retorno e erros. Quem acrescenta um módulo acrescenta a seção dele aqui. O desenho está em `docs/fase-0/`; este
arquivo descreve o que **existe no código**.

Estado: etapas BASE (E1.1 e parte da E1.2) — `Schema`, `Utils`, `Validation`, harness e estrutura —, PERSISTÊNCIA
(E1.3 e E1.4) — `Database`, `Repository`, `UnitOfWork` e `AuditService` (parte 1) — e MOTOR DE EVENTOS (E1.6) —
`EventCatalog`, `Timeline` e `EventService` — e SERVIÇOS DE CADASTRO E CONSULTA (E1.7 e E1.8) — `Config`, `AnimalService`,
`PastureService` e `InventoryService` (seção 15) — e OPERAÇÃO DO SISTEMA (E1.10 e E1.11, backend) — `FileService`,
`Maintenance`, `AuditService` (parte 2) e `ImportService` (seções 11, 16 a 18) — e API E PONTOS DE ENTRADA (E1.5 e parte
da E1.12) — `Api`, `Code` e `TestRunner` (seções 19 a 21) — e INTERFACE, NÚCLEO E COMPONENTES (E1.9, parte 1) — `Index`,
`Styles`, `JavaScript`, `Components` e `Dashboard` (seção 22) — e TELAS DA FASE 1 (E1.9 parte 2, E1.8 e E1.10 na tela) —
`Dashboard`, `Animals`, `Pastures`, `Events`, `Settings` e `Import` (seção 23). Fase 2, etapa MOVIMENTOS E SAÍDAS (E2.1, E2.2
e E2.5): NASCIMENTO, TRANSFERENCIA, MORTE e DESCARTE no motor (seções 12 a 14), `ReproductionService` (seção 24),
`inventario.elegiveis` (seção 15.4), ficha com os blocos D e G (parte de partos) e as telas (seção 25). Fase 2, etapa
FINANCEIRO DO EVENTO E COMPRA (E2.3): `FinancialService` (seção 26), COMPRA e os lançamentos opcionais da MORTE e do
DESCARTE no motor (seções 12 e 14), parceiros validados nos eventos, plano de contas no bootstrap (seção 15.1), ficha com
o bloco H (seção 15.2), títulos na visão geral (seção 15.4) e as telas (seção 27). Fase 2, etapa VENDA (E2.4): VENDA no
motor (seções 12 e 14) com o financeiro do próprio evento (`FinancialService`, seção 26: deduções, totais da venda,
carcaça do romaneio, base estimada), a carência na venda (`HealthService`, seção 28), o CT-09 inteiro na aceitação
(seção 21) e as telas (seção 29). Fase 2, etapa ATAQUE AO MOTOR E AO FINANCEIRO: o modelo de referência e os oráculos independentes (seções 6.6 e 31) e as
correções que eles acharam (elegíveis de fato no dia da saída, seção 15.4; origem da correção de localização na posição,
seção 14; consultas da linha do tempo com acesso cru, seção 13; mensagens com número brasileiro e um erro por causa na
negociação, seções 3 e 26). Fase 2, etapa IDENTIFICAÇÃO, MARCAÇÃO, AJUSTES E ESTORNO GERAL (E2.6 e E2.7, backend):
IDENTIFICACAO, MARCACAO e os subtipos RECLASSIFICACAO e DIVERGENCIA_CONTAGEM no motor (seções 12 a 14), as sequências de
identificação e de marcação e a retirada de brinco no projetor (seção 13), a trilha completa de `auditoria.listar` (seção
11), o alerta NAO_LOCALIZADO (seção 15.4) e o estorno e a correção de qualquer evento (seção 30). Fase 2, etapa ANEXOS DE
EVENTO (E2.9): anexos de evento e de lançamento financeiro de evento no `FileService` (seção 16), `evento.obter` com os
anexos e a correção que os passa ao substituto (seção 14), o componente `Anexos` e a seção "Documentos e fotos" do
detalhe do evento (seção 32). Fase 2, etapa INVENTÁRIO HISTÓRICO E LOTAÇÃO (E2.8): situação na data, estadas, presentes e
dias de permanência na `Timeline` (seção 13), o leitor com fonte própria e a categoria memorizada (seção 15.2), o painel do
pasto em data com o "desde quando", o peso médio e os dias de permanência (seção 15.3), a posição com filtros e situação
e a visão geral com o movimento do período (seção 15.4), o aviso de lotação também em UA/ha (seção 14) e as telas
(seção 33). Fase 2, etapa IMPORTADORES DE EVENTOS HISTÓRICOS (E2.10): COMPRAS, VENDAS,
TRANSFERENCIAS, NASCIMENTOS e MORTES no `ImportService` (seção 18.2: modelo por tipo, agrupamento, ensaio em memória com o
planejamento do formulário, lotes de eventos inteiros, desfazer, reconciliação e a rota `importacao.reconciliacao`), o
histórico anterior ao marco zero pela importação no motor (`planejarEventoImportado`, seção 14) e a tela de importação
por tipo (seção 23). Fase 2, etapa VERIFICAÇÃO DE INTEGRIDADE COMPLETA (E2.11): as checagens da Fase 2 no `AuditService` (saída com
evento posterior, partos, brinco ativo repetido, custo de aquisição e as invariantes do financeiro pela conferência do
`FinancialService`; seção 11) e o 100% alocado também na morte e no descarte (seção 26). Fase 2, etapa INTERFACE DOS
EVENTOS (E2.1 a E2.7 na tela): formulários de todos os tipos e subtipos ativos (campo de cabeçalho do subtipo, grade de
animais novos em série e colada de planilha, parcelas divididas em N, o valor de cada animal e o financeiro do estorno na
revisão, o conflito com o link do lançamento que impede), correção de todo tipo pelo detalhe, alocações no detalhe, atalhos
"Mais registros" da ficha e "Vender daqui" do pasto, a trilha completa na tela de auditoria (seção 34), a página compactada
no doGet (seção 19) e o motivo da baixa por divergência no evento (seção 14). Fase 2, etapa INTERFACE DE PASTOS, IMPORTAÇÃO
E ANEXOS (E2.8 a E2.10 na tela): `pasto.listar` com a data (seção 15.3) e a lista de pastos na "posição em [data]" com o
"Sem dado" e o motivo, as linhas de cada lançamento em `importacao.linhas` (seção 18), "Deixar de fora" (`ignorar_linhas`)
e a reconciliação em tabela no assistente de importação, e os documentos escolhidos no formulário de evento (seção 35). Fase 2,
etapa ACEITAÇÃO (nível 2 e jornada): os cenários da Fase 2 e a reconciliação do CT-12 em `runAcceptanceTests`, a base de
demonstração completa de 09, seção 7 (seção 21), a jornada e o mapa RN → teste (seção 21, testes), e as correções que eles
acharam: valor inválido com um erro só, em português, no lançamento (seção 26), e o erro de campo do animal já
cadastrado com `animal_id` e brinco, sem repetir no cabeçalho da negociação (seção 14). Fase 2, conserto da revisão
independente (rodadas 1 e 2): o contrato do conflito `{event_id, tipo, subtipo, data, nome}` e `EventCatalog.nomeEvento`
(seções 12 e 14), a chegada declarada (`Timeline.chegadaDeclarada`, seção 13), `EventService.conferirRestauracao` e a
genealogia devolvida pelo estorno (seção 14), a checagem GENEALOGIA (26 checagens, seção 11), `evento.obter` com `papeis`
e `totais_venda`, o estorno simulado com `corrige` e `cancelados` (receitas e despesas), as parcelas mensais dos custos
(`FinancialService.parcelasMensais`, seção 26) e uma importação em curso por vez (`IMPORTACAO_EM_CURSO`, seção 18).
Fase 2, conserto da revisão independente (rodada 3): o pai do parto conferido mesmo sem cria viva e o touro dos registros
reprodutivos no RN-012, no estorno, no desfazer da importação e na GENEALOGIA; o estorno e a correção conferindo os
registros antigos com o nascimento e a chegada que voltam; a chegada do conjunto final na correção de quem criou o animal;
o nascimento do filho conferido com os pais; um número de brinco em um animal por vez (`conferirPeriodosDeBrinco_`, com o
reuso ligado também); o conflito com o tipo e a data do lançamento, uma vez por lançamento (seção 14); o detalhe
obrigatório, a dedução retida e a base do rateio de todo critério na integridade (seção 11); o brinco pela identificação em
uso na data, o desfazer recusado com outra importação em curso e a reconciliação com as correções do marco zero (seção
18); o rascunho no servidor em partes e as falhas dele avisadas (seções 19 e 22); a prévia da correção sem os padrões do
servidor e com o item desativado do original (seções 22 e 34).
Fase 2, conserto da revisão independente (rodada 4): o conjunto final em todo caminho, com os períodos de brinco também no
estorno, na correção que tira a linha de brinco e no desfazer, a chegada que não fica antes do nascimento, a genealogia do
conjunto final, a categoria manual que serve ao sexo (`CATEGORIA_INCOMPATIVEL`), o pai do parto igual ao da cria
(`PAI_DA_CRIA`), o pasto, a propriedade e a categoria desativados do original na correção e o conflito que aponta a
correção que criou o vínculo; `evento.obter.propostas`, `impactos.voltam` e `impactos.anexos_nomes`; a ordem pela cadeia
de substituição na lista de eventos (seção 14); a fonte de cada evento em COPIAS, a chegada e a categoria em
LINHA_DO_TEMPO e a base estimada em BASE_RATEIO (seção 11); `Timeline.entradaDoCusto` e `ultimaPesagem` (seção 13);
`FinancialService.tiposDosCustos` pela ordem do `financial_id` e `basesEstimadas` (seção 26); a reconciliação com a outra
entrada do marco zero (seção 18); as telas da rodada (seção 34).
Fase 2, DOCUMENTAÇÃO DE ENTREGA: este arquivo conferido com o código por amostra (a superfície pública de cada módulo
contra as seções e as 63 rotas de `Api.rotas()`: 51 canônicas, 12 extras), sem mudança de contrato.
Etapa TRAVA ÚNICA DE INTEGRIDADE ANTES DE GRAVAR: as checagens de domínio da verificação de integridade numa função só,
com escopo (`AuditService`, seção 11), rodadas pela `UnitOfWork` sobre o retrato do que ficaria gravado, entre o tratador
e a fase A de todo comando, também no SIMULAR (seção 10.5); o retrato em memória com cópia na escrita e a memória refeita
só na aba alterada (`Repository.bifurcar`, seção 9); o financeiro conferido por escopo (`FinancialService.conferir(tx,
escopo)`, seção 26); a fêmea de cada registro reprodutivo que não é parto conferida na GENEALOGIA (seção 11); a medição
`npm run trava:medir` (seção 7).
Etapa TESTE ALEATÓRIO DE TODOS OS COMANDOS (passada 1): o motor do teste aleatório baseado em modelo, a gravação simbólica
da sequência e o encolhimento, as regressões fixas (seção 36); o brinco lançado errado conferido pela posição no registro
(seção 14) e, em todo caminho, pela verificação de integridade e pela trava (LINHA_DO_TEMPO, seções 10.5 e 11).
Fase 3, etapa BASE: `EventCatalog.FASE_ATUAL = 3`, com os tipos da Fase 2 até os da Fase 3 terem campos e o módulo ativo
só com a tela entregue (seção 12); as telas sob demanda — a rota `sistema.tela` (seção 19), o carregador `Modulos` no
cliente e a importação fora da página inicial (seções 22 e 37), o orçamento da página inicial e de cada módulo no
`ui:check` (seção 37) —; a corrida do seletor com data passada (seção 22) e o teste aleatório com o registro único dos tipos
(seção 36).
Fase 3, etapa E3.1 (PESAGEM E MODO CURRAL): o tipo PESAGEM e o módulo PESAGENS ativos no catálogo (seção 12), o tratador
único da pesagem individual, coletiva e por lote no `EventService` com os avisos POSSIVEL_DUPLICIDADE e PESO_IMPLAUSIVEL
(seção 14), `WeightService` (GMD, curva, projeção, desempenho; seção 38), a ficha com o bloco de peso (seção 15.2),
PESAGENS conferida pela trava e pela verificação de integridade (COPIAS, seção 11), a rota `peso.desempenho` (seção 19),
o CT-05 inteiro e o passo 3 do CT-10 na aceitação e as pesagens na base de demonstração (seção 21), a entrada PESAGEM do
teste aleatório (seção 36) e as telas — Pesagens sob demanda, com o desempenho e o modo curral, e a curva em SVG próprio
na ficha (seção 38).
Fase 3, etapas E3.2 e E3.3 (INSUMOS, PROTOCOLOS E SANIDADE): os tipos SANIDADE (seis subtipos) e ESTOQUE (entrada e acerto)
e o módulo SANIDADE ativos no catálogo (seção 12); os cadastros de produto e de protocolo, o estoque como projeção dos
movimentos, o consumo e o custo no momento da aplicação, a carência, a agenda e os alertas (`HealthService`, seção 39); o
tratador único dos dois tipos no `EventService` com os avisos ESTOQUE_INSUFICIENTE, PRODUTO_VENCIDO e CARENCIA_ATIVA
(seções 14 e 39); a conferência de SANIDADE, MOVIMENTOS_ESTOQUE e do lançamento com produto pela trava e pela verificação
(seção 11); as rotas `produto.salvar`, `protocolo.salvar` e `sanidade.agenda` (seção 19); o CT-06 e o cenário SANIDADE na
aceitação e as vacinações e vermifugações na base de demonstração (seção 21); as entradas SANIDADE e ESTOQUE do teste
aleatório (seção 36) e as telas — Sanidade sob demanda (agenda, aplicações, produtos e estoque, protocolos), o bloco F da
ficha, a carência no cartão da venda, a revisão, o detalhe e a correção dos dois tipos (seção 39).
Fase 3, etapas E3.4 e E3.5 (REPRODUÇÃO, DESMAMA, CASTRAÇÃO E OCORRÊNCIA): os tipos REPRODUCAO (cinco subtipos), DESMAMA,
CASTRACAO e OCORRENCIA e o módulo REPRODUCAO ativos no catálogo; o cadastro das estações de monta, a previsão de parto, os
indicadores de 07, seção 8.3, as fêmeas e os alertas (`ReproductionService`, seção 40); o tratador único dos quatro tipos no
`EventService` com as regras de manejo (touro castrado, castração repetida, desmama repetida, parto dentro da gestação de um
diagnóstico) conferidas antes e depois do comando, pela verificação e pela trava (seção 40); as rotas `estacao.salvar`,
`reproducao.indicadores` e a extra `reproducao.matrizes` (seção 19); o cenário REPRODUCAO na aceitação e as três estações
na base de demonstração (seção 21); as entradas dos quatro tipos, o cadastro da estação e o replay da situação reprodutiva
e da castração no teste aleatório (seção 36) e as telas — Reprodução sob demanda (fêmeas, diagnóstico no tronco,
indicadores, estações) e o bloco G inteiro da ficha (seção 40).
Fase 3, etapa E3.7 (GRÁFICOS): o kit de gráficos em SVG próprio de `Components` — linha, barras, barras empilhadas e a
curva de peso, com title e desc no SVG, eixos com a unidade, a tabela equivalente com os mesmos textos, o estado vazio e o
desenho na largura útil da tela — e os gráficos das telas da Fase 3 com os números do servidor; em `peso.desempenho`, a
evolução mensal do peso (G5 de 07, seção 9) e o rebanho por categoria em cada pasto (seção 41).
Fase 3, etapa E3.6 (IMPORTADORES DE MANEJO): PESAGENS, SANIDADE, REPRODUCAO e OCORRENCIAS no `ImportService` (seção 42: modelo
de cada tipo, leitura do produto, do protocolo e da estação pelo nome, o subtipo e o touro pela planilha, a linha DUPLICADA
que sai do lançamento de manejo, o registro gerado por linha); o histórico anterior ao marco zero dos quatro tipos no motor
(`HISTORICO_IMPORTADO`, seção 14: na sanidade, sem saída de estoque nem consumo, e a despesa paga no ato sem caixa), a
conferência dele na verificação (COPIAS, seção 11), a situação declarada na entrada que vale como o fato da data dela
(seção 40) e o GMD explicado da pesagem histórica (seção 38); a tela de importação com os tipos novos (seção 23) e as quedas,
o teste aleatório e o Playwright dos importadores (seção 42).
Fase 3, etapa ACEITAÇÃO: os cenários de nível 2 da Fase 3 em `runAcceptanceTests` — CT-05, CT-06, SANIDADE (agenda,
carência na agenda e na venda, o exemplo de 05, seção 4.7), ESTOQUE (o exemplo de 03a, seção 4.7) e REPRODUCAO (RN-060,
061, 064, 066 e os desfechos da estação) —, a base de demonstração com o manejo completo da Fase 3 conferido pelo servidor
no fim (`demonstracao.manejo`), a jornada de um ano da Fase 3 só pela `api()` e o mapa RN → teste da Fase 3 (seção 21).
Fuzz das Fases 1 a 3, passada 1: o gerador do teste aleatório com o curral e o tronco em blocos, as interações da Fase 3
com a Fase 2, o estoque ligado e desligado e os protocolos, e os oráculos novos (chave do bloco, dose por kg, avisos de
estoque e de carência pela transição, agenda, GMD e indicadores) (seção 36).
Fuzz das Fases 1 a 3, passada 2: o preparo das interações e as interações novas (venda e aplicação corrigidas para a
carência, consumo acima do estoque, acerto retroativo, parto da não prenhe, mãe em volta do parto, cria ao pé e desmama com
a venda, pesagem fora da permanência, importação de quem saiu, estação mudada), o produto novo, os parâmetros da Fase 3, o
relógio do pedido, o estoque pelas linhas gravadas, e os oráculos novos (campanha na agenda, cria ao pé, correção sem
mudança mais tarde) (seção 36).
Fase 3, CONSERTO DA REVISÃO: o fato congelado na correção (custo, conta e intervalo do protocolo da aplicação; fator e
movimento da entrada de estoque), o custo em dobro recusado, a duplicidade por animal, a cópia do peso e o saldo do insumo
na verificação e na quarentena, os indicadores reprodutivos e as matrizes na data, o GMD do curral pela conta da ficha, a
agenda sem protocolo, e na tela a recusa que fica na linha, o bloco criado na hora de sair, o curral retroativo pela posição
do servidor, o tronco no Início e os gráficos com um item por lançamento e por categoria (seção 43).
Fase 3, DOCUMENTAÇÃO DE ENTREGA: este arquivo conferido com o código por amostra — a superfície pública de cada namespace
de `src/` contra o texto (entraram as funções de apoio que as seções 38 a 40 não citavam: `WeightService.gmdLote` e
`origemDaPesagem`; `HealthService.fimPeloPeriodo`, `aplicacoesDoAnimal`, `movimentosDoProduto`, `pendenciasDoAnimal` e
`leiturasAgenda`; `ReproductionService.consultaIndicadores`, `consultaMatrizes`, `avisoIdade`, `ehCria`, `castracoes`,
`castradoDeOrigem`, `castradoEm` e `problemasNaFonte`; e, da Fase 1, os `salvar…(ctx, pedido)` de lista, categoria, parceiro
e propriedade nas seções 15.1 e 15.3) e as 65 rotas de `Api.rotas()`: 51 canônicas (9 ainda de fase futura, as das Fases 4
e 5) e 14 extras, todas citadas aqui. As rotas da Fase 3 (`produto.salvar`, `protocolo.salvar`, `estacao.salvar`,
`peso.desempenho`, `sanidade.agenda`, `reproducao.indicadores`) e as extras `sistema.tela` e `reproducao.matrizes` têm
tratador e contrato (seções 19 e 37 a 40). Sem mudança de contrato. Relatório da fase: `docs/RELATORIO_FASE3.md`.
Fase 3, CONSERTO DA REVISÃO (rodada 2): a dose por peso congelada na correção, a contagem do estoque que impede o movimento
anterior a ela (e a conferência do saldo contado), a quantidade do frasco em parte na importação, a entrada de estoque que
congela o movimento (`com_movimento`), a cria ao pé e o brinco na data, a agenda só com o protocolo que já valia, a
estimativa visual estimada no peso e na UA, o GMD da resposta pela conta da ficha, a desmama legítima depois de mudar o
parâmetro, as pesagens de lote dentro do filtro, o produto sem custo avisado, e na tela o curral e o tronco pela posição e
pelo brinco na data, o código interno, o "Desfazer" e o aviso geral, as telas do curral e do tronco trazidas pela Início e o
"(parcial)" da tabela (seção 44).
Fase 3, CONSERTO DA REVISÃO (rodada 3): a carência padrão do produto do cadastro, a contagem do estoque na posição dela dentro
do dia, a revisão da correção que diz o que o servidor grava (`fora_do_estoque`, `porque_sem_custo`), o brinco na data com a
identificação incorreta, a categoria e o último peso na data em `inventario.elegiveis`, as próximas doses da ficha e os partos
da lista de Fêmeas pela mesma conta da agenda e da ficha, a mãe da desmama pela reconstrução na verificação, a recusa da morte
da mãe com o caminho, o dia do cadastro do protocolo no fuso da fazenda, o `gmd_intervalo` e o rótulo único dos pastos, e na
tela o curral e o tronco com o cabeçalho guardado por bloco, a recusa inesperada como pendência, a espera pela posição sem
sinal, o código interno só escrito inteiro, o botão "Prenhe" e o "(parcial)" da lista da estação (seção 45).
Fase 3, CONSERTO PELA GARANTIA (etapa 1, viagem no tempo): a propriedade de toda consulta numa data D (função só dos fatos
até D e dos cadastros que o desenho manda ler como estão hoje), o ponto único do estado em D (`Timeline.fonteAte`,
`Timeline.retratoEm`, `Timeline.periodosDeBrinco`, `AnimalService.retratoEm`), o inventário das rotas e cálculos com data e
das exceções por desenho, os consertos que o oráculo de viagem no tempo do teste aleatório achou e o próprio oráculo (seção 46).
Fase 3, CONSERTO PELA GARANTIA (etapa 2, resolvedor único da posição na data): `Identificacao` (texto digitado e data → o
animal ou a recusa explicada; animal e data → brinco, pasto, categoria, situação, presença e último peso), a rota
`animal.resolver`, todos os caminhos que acham o animal por um texto (curral, tronco, seletor, buscas, importação, conferência)
só por ele, o cliente sem resolução de brinco própria, o teste tabelado e o oráculo do teste aleatório (seção 47).
Fase 3, CONSERTO PELA GARANTIA (etapa 3, fuzz de interface do curral e do tronco): o teste aleatório da tela de lote com ações do
usuário, falhas de rede decididas no Node e o modelo do que deve estar gravado e na fila (`tests/ui/curral.fuzz.test.js`,
`tests/ui/apoio-curral.js`), as quatro garantias da fila de lote que ele confere e os consertos de `Weights` e `Reproduction`
que ele achou (seção 48).
Fase 3, CONSERTO DA REVISÃO FINAL (17 achados): a agenda do protocolo por categoria conta do dia em que o animal entrou nela
(`AnimalService.naCategoriaDesde`), as cópias congeladas do cadastro na correção da aplicação (carência, nome, fabricante e o
protocolo do original) e o procedimento do protocolo em uso que não muda, os indicadores anuais e o desempenho com o vazio
explicado, o descarte ao pé à parte, o histórico de antes do marco zero pelo número do marco zero, a garantia nova da fila de
lote ("o bloco que saiu é intocável no aparelho") com a conferência do brinco presa à data e as pendentes resolvidas na mesma
pergunta, as telas pelo brinco da data, e os oráculos e o teste aleatório da tela estendidos onde os defeitos escaparam (seção 49).
Fase 3, RELATÓRIO DA CONVERGÊNCIA: as seções 46 a 49 conferidas com o código por amostra (as funções e as rotas citadas existem
e são exportadas; os nomes do curral e do tronco estão em `Weights` e `Reproduction`); corrigidos o número de rotas CONSULTA da
seção 46 (30, com `animal.resolver`; `importacao.linhas` entrou na lista das que só mostram registros) e o caminho da rota
`animal.resolver` no código (seção 47). `Api.rotas()` tem 66 rotas: 51 canônicas (9 ainda de fase futura) e 15 extras. Sem
mudança de contrato. Relatório: `docs/RELATORIO_FASE3.md`, seção 6.6.
Fase 3, CONSERTO PELA GARANTIA (a correção e o fato congelado): o inventário, por tipo, do que é informado pelo usuário,
derivado pelo servidor e copiado do cadastro, com as entradas de que cada um depende (o contrato), o ponto único `Correcao`
(a entrada sem mudança do evento que vale, o evento corrigido pela mudança e o valor que a correção mantém do original), a
correção só com a mudança (`dados.mudanca`), a prévia da correção montada pelo servidor (`evento.obter`: `correcao`), o
oráculo da correção no teste aleatório e os consertos que ele achou (seção 50).
Fase 3, SEGUNDA CONVERGÊNCIA: o cliente não calcula número nem data (seção 51); curral e tronco sem estado escondido — o bloco
só sai com a chave guardada e o rascunho no servidor que falha avisa e vai de novo sozinho (seção 52); e o conserto da rodada 1
da revisão (17 achados): o diagnóstico sem estação dado à exposição mais recente, o que foi digitado guardado no payload para a
entrada da correção (a dose por peso, o pasto e a raça das crias), a mudança da correção de cadastro pelo animal e pelo campo, a
estação do original só com a mesma data, a agenda desde o início do protocolo, o rascunho no servidor pela versão, nenhum
formulário sem a chave guardada e um animal por lançamento no curral e no tronco (seção 53); e o da rodada 2 (17 achados): o
aborto dado ao dono da prenhez que ele encerra, a cópia × fonte na mesma linha do lançamento (o cabeçalho da aplicação, a dose e a
base do rateio, a soma das doses, o método da pesagem e da desmama) com a correção recusada sobre o que ela lê quebrado, as marcas
do digitado lidas pelos valores congelados (a dose, o pasto, a raça, a carência, o fabricante, a quantidade e a próxima
aplicação), o pasto informado da desmama e do parto só de natimorto guardado, a raça da ficha mantida na correção, a venda por
cabeça congelada, a carência que a tela deixa para o servidor, a estação do diagnóstico pelo filtro da lista, o "Terminar" que só
termina com o rascunho do servidor apagado e a recusa do servidor separada da falta de sinal no curral e no tronco (seção 54).
Fase 3, RELATÓRIO DA SEGUNDA CONVERGÊNCIA: as seções 50 a 54 conferidas com o código por amostra (as funções, os códigos de
recusa e de integridade, as marcas do payload e as rotas citadas existem; a tabela B tem 23 valores — 12 COPIA, 6 DERIVADO e 5
REGRA — como `Correcao.tabela()`); corrigidos o número de altos da rodada 2 (seção 54: 10, não 7) e o de rotas CONSULTA da seção
46 (31, com `financeiro.vencimentos`). `Api.rotas()` tem 67 rotas: 51 canônicas (9 ainda de fase futura) e 16 extras. Sem
mudança de contrato. Relatório: `docs/RELATORIO_FASE3.md`, seção 6.6.7. Fase 4, etapa BASE: `FASE_ATUAL = 4`, Events e
Settings sob demanda, a tela Financeiro e a identidade das três visões (`Conciliacao`; seção 55). Fase 4, E4.1 e E4.2: o
lançamento avulso (LANCAMENTO_FINANCEIRO), o plano de contas (`conta.salvar`), a baixa inteira, parcial, em lote e o desfazer,
o desdobramento, o encontro de contas da venda, o transporte da baixa na correção, o fluxo de caixa previsto e realizado numa
data e os títulos a pagar e a receber (`Caixa`), as invariantes 21 a 24 e as telas (seção 56). `Api.rotas()` tem 73 rotas: 51
canônicas (5 ainda de fase futura: `preco.salvar`, `financeiro.resultado`, `financeiro.custosAnimal`, `relatorio.obter`,
`relatorio.exportar`) e 22 extras. Fase 4, E4.3: o evento RATEIO (o custo compartilhado dividido entre os animais por cabeça,
peso vivo, dias de permanência ou valor digitado; a data-base, a base zero, o re-rateio, o rateio vigente numa data, o rateio
desatualizado e o arrendamento pelos dias no pasto), a invariante 25, o CT-13 inteiro na aceitação e a tela (seção 57); sem rota
nova (`Api.rotas()` continua com 73). Fase 4, E4.4 e E4.5: o custo por animal e por pasto e o resultado por animal numa data
(`Custos`, rota `financeiro.custosAnimal`; o bloco H da ficha pela mesma conta), o resultado gerencial por competência mês a mês
por natureza e por conta, com o caixa ao lado, os estoques no custo e a conciliação linha a linha (`Conciliacao.demonstrativo` e
`ponte`, rota `financeiro.resultado`), o CT-19 inteiro pela api e as telas Resultado e Custos (seção 58). `Api.rotas()` continua
com 73: 51 canônicas (3 ainda de fase futura: `preco.salvar`, `relatorio.obter`, `relatorio.exportar`) e 22 extras.
Fase 4, E4.7: o fechamento do período financeiro como comando auditado — fechar e reabrir o mês com a justificativa, a mesma regra
no parâmetro gravado direto (`Fechamento`, rotas extras `financeiro.fechamento` e `financeiro.periodos`) —, a política do período
fechado também na divisão da parcela no dia fechado e no preço de referência (a trava única), e os alertas financeiros (títulos
vencidos e a vencer, saldo projetado negativo, rateio desatualizado, lançamento sem conta) no `alerta.listar`, no Início e na aba
Alertas do Financeiro (seção 59).
Fase 4, E4.6: os preços de referência com vigência (TABELA_PRECOS, só de inserção, rota canônica `preco.salvar`), o patrimônio
numa data — o valor estimado com a cobertura, o custo e o negociado ao lado, a série mensal, por categoria, por pasto e por animal
(`Patrimonio`, rota extra `financeiro.patrimonio`) —, o valor de abertura do rebanho inicial pela tabela do marco zero no próprio
rebanho inicial (o modo `valor_abertura_origem`, o congelado `ENTRADA_INICIAL.valor_tabela`) e em massa, auditado e reversível
(rotas extras `preco.aplicarAbertura` e `preco.simularAbertura`), e a tela Patrimônio do Financeiro (seção 60).
Fase 4, ACEITAÇÃO: os cenários de nível 2 da Fase 4 em `runAcceptanceTests` — CT-15, CT-19 (o caso do 07, seção 2.2, nos meses que
cabem no ano da base de teste), FINANCEIRO (RN-081 a RN-083 e o caso 082 de 09, seção 4.1) e PATRIMONIO (085 a 087), o CT-03 inteiro
e o CT-13 com os 1.000 sorteios —, a base de demonstração com o ano financeiro e as baixas de toda a demonstração, conferida pelo
servidor no fim (a conciliação em todo fim de mês, `demonstracao.financeiro`), a jornada de um ano da Fase 4 só pela `api()`, o mapa
RN → teste da Fase 4, `parcela.baixar` como comando-modelo das quedas e o valor pago da baixa validado como dinheiro (seção 21.1).
Nenhuma rota nova: `Api.rotas()` tem 78 rotas, 51 canônicas (2 ainda de fase futura: `relatorio.obter` e `relatorio.exportar`) e 27
extras (as 22 da E4.5 e as 5 da E4.6 e da E4.7).
Fuzz das Fases 1 a 4, passada 1: o teste aleatório com o modelo independente das três visões (a identidade como função pura, cada fim
de mês contra a conciliação do servidor), o custo por pasto pelo modelo, as alocações imutáveis e ao centavo em todo rateio que vale,
o rateio desatualizado pelo modelo, o estorno e a correção com parcela paga e com rateio dependente, o cadastro que não muda número
nenhum das visões, e as interações da Fase 4 num gerador à parte (o pasto arrendado e o arrendamento, cada critério × escopo, o
re-rateio, a venda e a pesagem e a transferência retroativas sob o rateio, o estorno com parcela paga, o período fechado, a correção
do registro rateado, o avulso com o registro a que se refere e em parcelas digitadas); o conserto do DIRETO parcial no projetor do
lançamento (seção 61). Nenhuma rota nova (78).
Fuzz das Fases 1 a 4, passadas 2 e 3: as interações novas no mesmo gerador `r4`, o custo, o caixa e o não alocado numa data passada
pelo modelo, os números numa data depois de um comando de cadastro, a cadeia do rateio (todo rateio da cadeia segura o animal), o
registro a que o lançamento se refere lido na versão que vale e a regra VALOR_IGUAL da identificação congelada na correção (seções 62
e 63). Conserto das três rodadas da revisão da Fase 4 (seções 64 a 66): a divisão do título refeita no substituto, o período fechado
estendido a todo comando que muda um número fechado (o rateio, o registro sem lançamento, os parâmetros, a correção de cadastro), um
recebimento só no dia de uma dedução retida, o maior resto e as marcas conferidos pela integridade, o rateio por dias de quem saiu e
voltou pelos trechos gravados, a perda de insumo como custeio não alocado e os totais sem zero inventado. Fase 4, DOCUMENTAÇÃO DE
ENTREGA: as seções 55 a 66 conferidas com o código por amostra (as 100 funções `Modulo.funcao` citadas existem no arquivo do módulo; os
111 códigos de recusa e de integridade citados existem em `src/`, salvo os nomes compostos na hora, `INTEGRIDADE_<checagem>`, e duas
constantes do teste; os arquivos de teste citados existem; a tabela B tem 32 valores — 18 COPIA, 8 DERIVADO e 6 REGRA — como
`Correcao.tabela()`); a nota da lacuna do período fechado na seção 64.6 passou a dizer que ela foi fechada na rodada 2 (seção 65.3).
`Api.rotas()` tem 78 rotas: 51 canônicas (2 ainda de fase futura: `relatorio.obter` e `relatorio.exportar`) e 27 extras. Sem
mudança de contrato. Relatório: `docs/RELATORIO_FASE4.md`. Fase 4, conserto da revisão, rodada 4 (seção 67): o trecho da composição e
a alocação de um dia fora da passagem como custeio não alocado de D, a composição na base desatualizada, as passagens encerradas no
período fechado conferidas pela trava, a arroba e o rendimento padrão guardados na venda, a categoria criada, a posse e a área do pasto
e o bloco do histórico no aviso do período fechado, o motivo na folha da categoria e do pasto; a tabela B passou a ter 33 valores (19 COPIA: entrou `VENDA.parametros_arroba`).
Fase 4, conserto da revisão, rodada 5 (seção 68): a arroba guardada na venda conferida pela integridade e pela trava (a forma, a cadeia e
o valor pela trilha da AUDITORIA de CONFIGURACOES), a venda antiga e a compra por arroba corrigidas com os parâmetros do instante do
registro, o período fechado comparado como a tela o mostra (os animais-dia e o R$ por animal-dia de cada pasto e de cada posse, o
patrimônio por categoria e por pasto), a parte sem passagem marcada na ficha e no detalhe do lançamento, o rateio antigo sem a composição
com a parte sem passagem, a data do alocado na lista, os trechos da mesma passagem fora do rateio desatualizado e o dinheiro inteiro nas
tabelas a 1280 px; a tabela B passou a ter 34 valores (20 COPIA: entrou `COMPRA.parametros_arroba`).
Fase 5, etapa BASE (seção 71): `FASE_ATUAL = 5` (nenhum tipo de evento novo), o módulo Relatórios sob demanda e no menu, o catálogo
declarativo de relatórios (`ReportCatalog`), a consulta única `relatorio.obter` (`ReportService`: a página pedida, os totais de todas as
linhas, os filtros aplicados com rótulo, os avisos, a hora no fuso da fazenda e a versão dos dados), a rota extra `relatorio.catalogo`, o
relatório 1 (Inventário atual) de ponta a ponta com o CSV montado no aparelho em partes de 1000 linhas, os seis oráculos reutilizáveis
(`tests/apoio-relatorios.js`) e o relatório no teste aleatório. `relatorio.exportar` continua de fase futura. `Api.rotas()` tem 79 rotas:
51 canônicas (1 de fase futura: `relatorio.exportar`) e 28 extras.

## 1. Regras que valem para todo arquivo de `src/`

Conferidas por `tests/static.test.js`; arquivo novo entra nas regras sem mexer no teste.

- Um arquivo `src/X.js` = um namespace `var X = (function () { ... return { ... }; })();`, com o nome do arquivo.
  Nada é executado na carga e nenhum arquivo cita outro em tempo de carga (só dentro de função): o teste carrega
  `src/` em ordem alfabética, na inversa e cada arquivo sozinho.
- Função de topo só em `Code.js`: as públicas `doGet`, `api`, `setup`, `runAcceptanceTests`, `runDiagnostics`,
  `verifyIntegrity`, `trgManutencaoDiaria`, `trgIntegridadeSemanal`; qualquer auxiliar de topo termina em `_`.
- Globais do Apps Script (`SpreadsheetApp`, `Sheets`, `Drive`, `LockService`, `PropertiesService`, `Session`,
  `ScriptApp`, `HtmlService`, `Utilities`, `UrlFetchApp`, `CacheService`) só em `Code`, `Api`, `Config`,
  `Database`, `FileService` e `Maintenance`. Os demais recebem portas (seção 5).
- Proibidos em qualquer arquivo: `DriveApp`, `SpreadsheetApp.create` e todo `.copy(` que não seja
  `Drive.Files.copy` (regra do escopo `drive.file`).
- Relógio: `new Date()` sem argumento e `Date.now()` só em `Database.js` (porta `Clock`). Construir data a partir
  de valor (`new Date(ms)`) é livre.
- Sem `import`/`export`/`require`; sem `TODO`/`FIXME`/`XXX`.
- Forma dos dados na LÓGICA (P6): ID, TEXTO, DATA (`yyyy-MM-dd`), TS (ISO-8601 UTC com milissegundos e `Z`) e
  ENUM são texto; INT, DEC1 e DEC4 são número; **DINHEIRO é inteiro em centavos**; BOOL é booleano; JSON é objeto
  ou lista. Vazio canônico = `null` (aceitos também `undefined` e `''`). A forma de CÉLULA (reais com 2 casas,
  `S`/`N`, JSON em texto) é assunto só do codec do `Database`.

## 2. `Schema` (gerado)

`src/Schema.js` é **gerado** por `npm run gen:schema` (`scripts/gen-schema.js`) a partir de
`03a-dicionario-cadastros-suporte.md` e `03b-dicionario-eventos-financeiro.md`, e conferido contra a seção 3 do
desenho-base. Não se edita à mão: muda-se o dicionário e gera-se de novo (`npm run gen:schema -- --check` só
confere). O teste falha se o arquivo gravado divergir do que o gerador produz.

| Membro | Conteúdo |
|---|---|
| `Schema.VERSAO` | Inteiro: versão do esquema (`SCHEMA_META.versao`). Hoje `1`; sobe no gerador quando o dicionário mudar |
| `Schema.SEMENTES_VERSAO` | Texto: versão do conjunto de sementes (`SCHEMA_META.sementes_versao`). Hoje `'1'` |
| `Schema.TIPOS` | `['ID','TEXTO','DATA','TS','INT','DEC1','DEC4','DINHEIRO','BOOL','ENUM','JSON']` |
| `Schema.MARCAS` | `['IMUTAVEL','PROJECAO','CTL','CAD']` |
| `Schema.TABELAS` | `{ABA: {nome, grupo, pk, colunas: [coluna...]}}`; `grupo` = `CADASTROS`, `EVENTOS`, `FINANCEIRO` ou `SUPORTE` |
| `Schema.ENUMS` | `{NOME: [valores]}` — 58 enums fechados; `EFEITO_INVENTARIO` é numérico (`[1, 0, -1]`) |
| `Schema.ENUMS_DEPENDENTES` | `{'EVENTOS.event_subtype': {por: 'event_type', valores: {SANIDADE: [...], ...}}, 'REPRODUCAO.metodo': {por: 'tipo_evento', valores: {...}}}` |
| `Schema.VOCABULARIOS` | Vocabulários que não são coluna: `CODIGO_ERRO`, `MOTIVO_INDICADOR_NULO`, `POLITICA_AVISO`, `SITUACAO_OPERACAO`, `UNIDADE_PESO_EXIBICAO` |
| `Schema.LISTAS_SEMENTE` | `{LISTA: [{codigo, rotulo, ordem, reservado?}]}` — 11 listas, 69 itens; `reservado: true` só em `FINALIDADE_NEGOCIO.ABATE` e `TIPO_DEDUCAO_VENDA.FRETE`/`COMISSAO` |
| `Schema.SEMENTES.CONFIGURACOES` | 45 × `{chave, grupo, tipo, padrao, descricao, formato?}`; `padrao` é o texto da célula (`'450'`, `'-1.0'`, `'S'`, `'[12,24,36]'`, `''` = não informado); `formato: 'DATA'` nas chaves de data |
| `Schema.SEMENTES.CATEGORIAS` | 9 × registro na forma da lógica, sem `category_id` |
| `Schema.SEMENTES.PLANO_CONTAS` | 29 × registro na forma da lógica, sem `conta_id` (`sistema` e `ativo` booleanos) |

Coluna (objeto congelado, sempre com todos os campos):

```js
{ nome, tipo, obrig: 'S' | 'N' | 'COND', marca, indice,        // indice = posição física, a partir de 0
  auto,            // true: preenchida pelo servidor, nunca enviada pelo cliente
  condicao,        // texto do dicionário quando obrig = 'COND' (ex.: 'COMPRA, VENDA'); senão null
  pk,              // true só na primeira coluna
  enum, valores,   // nome do enum; `valores` = recorte da coluna quando ela aceita só parte do enum
  multi,           // true: vários códigos do enum separados por vírgula (PARCEIROS.tipos)
  fk,              // {tabela, coluna} ou null
  lista,           // nome da lista aberta (LISTAS) ou null
  travaAposUso,    // true: [cad] que fica imutável depois do primeiro lançamento (PLANO_CONTAS)
  min, minExclusivo, max, maxExclusivo }   // faixa do dicionário ("> 0", "≥ 1", "0 < x < 100"); DINHEIRO em reais
```

Funções (puras; os objetos devolvidos são os próprios do Schema, congelados):

| Função | Devolve | Erro |
|---|---|---|
| `nomesTabelas()` | Cópia da lista das 34 abas, na ordem do desenho-base | — |
| `temTabela(nome)`, `temColuna(tabela, coluna)` | Booleano | — |
| `tabela(nome)` | Definição da aba | `Error` se a aba não existe (erro de programação) |
| `colunas(nome)` | Cópia dos NOMES das colunas, na ordem física (linha de cabeçalho) | idem |
| `coluna(tabela, coluna)` | Definição da coluna | `Error` se não existe |
| `pk(tabela)` | Nome da coluna de chave | idem |
| `enumValores(nome)` | Valores do enum | `Error` se não existe |
| `valoresDaColuna(tabela, coluna, registro?)` | Valores aceitos: recorte da coluna, conjunto do enum dependente (olhando `registro`) ou o enum inteiro; `null` se a coluna não tem enum | idem |

## 3. `Utils` (puro)

Entrada malformada lança `AppError` (seção 4): `INTERNAL` quando é erro de quem chamou, `VALIDATION` quando o
dado vem do usuário, `CONFIG` no fuso. `Utils` só cita `Validation` para lançar erro.

| Função | Contrato |
|---|---|
| `vazio(v)` | `true` para `null`, `undefined` e `''` (zero e `false` não são vazios) |
| `dataValida(s)` | Data de calendário real em `yyyy-MM-dd` |
| `diffDias(de, ate)` | Dias de `de` até `ate` (negativo se `ate` é anterior) |
| `somaDias(data, n)` | Data `n` dias depois (`n` inteiro, pode ser negativo) |
| `somaMeses(data, n)` | Data `n` meses depois (`n` inteiro ≥ 0), no mesmo dia; mês mais curto → o último dia dele (31/01 + 1 = 28/02 ou 29/02). Vencimentos mensais |
| `compararDatas(a, b)` | `-1`, `0` ou `1` |
| `idadeMeses(nascimento, naData)` | Meses completos (regra de `03a`, seção 4.5); negativo se `naData` é anterior |
| `hoje(instante, fuso)` | `yyyy-MM-dd` do instante (ISO ou ms) no fuso IANA; fuso inválido → `CONFIG`. O instante vem da porta `Clock` |
| `instanteValido(s)`, `instanteIso(ms)` | Formato `2026-11-14T01:30:00.000Z` |
| `dentroDoIntervalo(data, inicio, fim)` | Limites inclusivos; limite vazio = aberto |
| `diasNoIntervalo(inicio, fim)` | Dias contando os dois limites |
| `intersecaoIntervalos(iA, fA, iB, fB)` | `{inicio, fim, dias}` (`dias = null` se aberta) ou `null` se não se tocam |
| `arredondar(valor, casas)` | Meio para cima sobre o decimal informado (387,45 → 387,5) |
| `casasDecimais(valor)` | Casas realmente usadas, ignorando ruído binário |
| `reaisParaCentavos(reais)`, `centavosParaReais(centavos)` | Conversão do codec; vazio → `null` |
| `CENTAVOS_MAX` | `999999999999999`: maior valor em centavos (em módulo) que vai à planilha e volta exato (15 dígitos). Acima disso a `Validation` recusa DINHEIRO (`VALOR_FORA_DA_FAIXA`) e o codec também |
| `formatarReais(centavos)` | `'R$ 1.234,56'` para mensagens |
| `formatarNumero(valor, casas?)` | Número nas mensagens ao usuário, no formato brasileiro: `'1.234,5'`, `'0,0001'`; `casas` fixa as casas (meio para cima), sem ela as que o número usa. Não número → `INTERNAL`. Peso, percentual e limite de faixa nas mensagens do servidor passam por aqui (nunca `0.0001`) |
| `ratear(totalCentavos, itens)` | Ver abaixo |
| `aparar(texto)` | Sem espaços nas pontas; vazio → `''` |
| `normalizarBrinco(texto, manterZeros?)` | Forma canônica (`03a`, DL-04): `' 0012 '` → `'12'`; `'br 07'` → `'BR07'`; com `manterZeros`, `'0012'` |
| `normalizarTexto(texto)` | Chave de busca: sem acento, minúsculas, um espaço |
| `jsonCanonico(valor)` | Chaves ordenadas em todos os níveis, sem espaços, vazios omitidos, listas na ordem; `Date`, `NaN` e função → `VALIDATION` |
| `payloadHash(rota, dados, hash)` | SHA-256 hexadecimal de `jsonCanonico({rota, dados})`; `hash` é a porta de hash |
| `bytesParaHex(bytes)` | Bytes com sinal (`Utilities.computeDigest`) → hexadecimal; serve à implementação da porta de hash |
| `indexarPor(lista, campo)` | `{chave: item}`; chave repetida fica com o primeiro; `campo` é nome ou função |
| `agruparPor(lista, campo)`, `somar(lista, campo)`, `maximo(lista, campo)` | `maximo` devolve `null` em lista vazia (base do "máximo + 1") |
| `ordenarPor(lista, criterios)` | Cópia ordenada e estável; critério = nome, função ou `{campo, desc: true}`; vazio vai para o fim |
| `unicos(lista)`, `emBlocos(lista, tamanho)`, `clonar(valor)` | — |

**`ratear(totalCentavos, itens)`** — maior resto em inteiros exatos (`03b`, seção 13.3).
`itens = [{chave, base}]`, com `base ≥ 0` e até 4 casas. Devolve
`{itens: [{chave, base, valor}], baseTotal, totalAlocado}`, com `itens` na ordem recebida e `valor` em centavos.
Sobra: maior resto; empate, maior base; persistindo, menor `chave` em ordem de texto — passe o `codigo_interno`
como chave. O resultado não depende da ordem de entrada. Base total zero: ninguém recebe e `totalAlocado = 0`.
`VALIDATION` para chave repetida, base negativa ou com mais de 4 casas, total não inteiro ou negativo, e soma das
bases acima de ~4,5 × 10¹¹ (nunca arredonda em silêncio).

## 4. `Validation` (puro)

**Erro de aplicação.** `Validation.erro(code, message, details?)` cria um `AppError` (`throw Validation.erro(...)`);
`Validation.AppError` é o construtor. `code` ∈ `Validation.CODIGOS` (`VALIDATION`, `CONFLICT`,
`NEEDS_CONFIRMATION`, `IDEMPOTENCY_MISMATCH`, `LOCKED`, `DENIED`, `NOT_FOUND`, `CONFIG`, `INTERNAL`); código fora
da lista lança `Error`. `message` é escrita para o pecuarista. `details` é normalizado por `Validation.detalhe(d)`
para a forma de `01-arquitetura.md`, seção 3.3, com `null` no que não se aplica:

```js
{ codigo, animal_id, brinco, campo, mensagem, conflito: { event_id, tipo, subtipo, data, nome } | null }
```

| Função | Contrato |
|---|---|
| `ehAppError(e)` | Reconhece pelo `name` e pelo `code` (funciona entre arquivos) |
| `serializarErro(e)` | `{code, message, details}` para o envelope; exceção comum vira `INTERNAL` com texto genérico, sem vazar o detalhe |
| `validarValor(coluna, valor, opcoes?)` | Valor NÃO vazio contra a definição da coluna: `null` ou `{codigo, mensagem}` |
| `validarRegistro(tabela, registro, opcoes?)` | Lista de detalhes (vazia = certo), um por campo com problema |
| `exigirRegistro(tabela, registro, opcoes?)` | Como a anterior, mas lança `VALIDATION` com os detalhes |
| `validarTeto(texto, tetoCelula?)` | `null` ou `{codigo: 'TEXTO_LONGO_DEMAIS', mensagem}` |
| `coletor()` | `{erros, avisos, erro(d), aviso(d), temErros(), lancarSeErros(mensagem?)}` |
| `bloqueado(aviso)` / `NOME_AVISO` | (Revisão final, achado 8.) O aviso que `avisos_politica` marca BLOQUEIA vira erro com o mesmo código e a frase sem a pergunta ("Gravar mesmo assim?", "Confirme com uma justificativa.") mais "A configuração bloqueia este aviso ("<nome>"): resolva o motivo ou mude a política dele em Configurações › Avisos." (08, seção 8: "chega como erro, sem caixa"). A única conversão: o motor (`EventService`), os cadastros (`Config.aplicarPolitica`) e a UnitOfWork (`AuditService.politicaDosAvisos`) a usam; aplicar duas vezes dá o mesmo |

Opções de `validarRegistro`: `parcial` (só os campos presentes — edição `[cad]`); `semProjecoes` (não exige
coluna `*` obrigatória — linha anexada na fase A); `tetoCelula` (padrão `Validation.TETO_CELULA` = 40.000; passe
`json_celula_max_caracteres`); `listas` (`{LISTA: [códigos vigentes]}` para conferir coluna de lista aberta);
`animal_id` e `brinco` (copiados para cada detalhe).

O que `validarRegistro` confere: campo desconhecido; obrigatório (`obrig = 'S'`) vazio; tipo e formato; enum
(com recorte, dependência e multivalor); faixa do dicionário; teto de caracteres de TEXTO e de JSON serializado.
O que NÃO confere (é regra do evento ou do serviço): obrigatoriedade `COND`, existência de FK, unicidade, linha
do tempo. Códigos de detalhe (`Validation.DETALHE`): `CAMPO_OBRIGATORIO`, `CAMPO_DESCONHECIDO`, `TIPO_INVALIDO`,
`FORMATO_INVALIDO`, `VALOR_FORA_DA_LISTA`, `VALOR_FORA_DA_FAIXA`, `TEXTO_LONGO_DEMAIS`.

## 5. Portas e contexto de execução

O domínio puro nunca chama o Apps Script: recebe um **contexto** por execução, com portas. Em produção, a `Api`
monta o contexto com `Database.contexto(opcoes)`; nos testes, o mesmo objeto é montado sobre os fakes do harness
(`tests/apoio-persistencia.js`). Um contexto vale para UMA execução do Apps Script (não se guarda entre execuções).

| Campo | Contrato | Implementação real |
|---|---|---|
| `banco` | Id da planilha-banco. Sufixo das chaves `DATA_VERSION:<banco>` e `PENDING_OP:<banco>` | `SPREADSHEET_ID`, ou `TEST_`/`DEMO_SPREADSHEET_ID` com `ambiente` (Api) |
| `io` | Porta de E/S da planilha (seção 8) | `Database.abrir(banco, {primitiva})` |
| `lock` | `tentar(ms) → booleano` (espera até `ms`); `soltar()`; `tem() → booleano` | `LockService.getScriptLock()`: `tryLock`, `releaseLock`, `hasLock` |
| `clock` | `agoraMs() → number`; `agora() → instante ISO-8601 UTC`. "Hoje" = `Utils.hoje(clock.agora(), fuso)` | Único lugar com `new Date()` sem argumento |
| `idGen` | `uuid() → UUID minúsculo de 36 caracteres` | `Utilities.getUuid()` |
| `hash` | `sha256Hex(texto) → 64 caracteres hexadecimais minúsculos` (UTF-8) | `Utilities.computeDigest(SHA_256, texto, UTF_8)` + `Utils.bytesParaHex` |
| `props` | `ler() → {chave: texto}` (UM `getProperties()` por chamada: o retrato de um ponto de leitura); `gravar(chave, valor)`; `remover(chave)` | `PropertiesService.getScriptProperties()` |
| `files` | `FileStore` (Drive: pastas, banco, backups, anexos, exportações; seção 16) | `FileService.porta()` |
| `session` | Sessão do pedido: `{usuario, ambiente, base_de_teste}` | `Api.contexto`; `null` fora da Api (gatilho, setup) |
| `usuario` | E-mail de quem executa; obrigatório em `UnitOfWork.run` (vai para `OPERACOES.usuario`, `created_by`, `AUDITORIA.usuario`) | `Api` (o dono, também com `ALLOW_EMPTY_ACTIVE_USER`) |
| `fuso` | Fuso IANA de "hoje" | `Api.contexto`: o fuso da planilha-banco (`io.fuso()`), que o setup e o `config.salvar` mantêm igual a `CONFIGURACOES.fuso` (a integridade confere); padrão `Session.getScriptTimeZone()` |
| `projecoes` | Porta do projetor: `{reads: [abas], reconstruir(tx, escopo)}` (seção 10.4); `null` = a fase C só refaz `EVENTOS.status` e a auditoria | `Timeline.porta()` (seção 13) — a `Api` deve sempre passá-la |
| `errosPendentes` | Fila de registros de ERROS_LOG da execução (`UnitOfWork.anotarErro`) | — |

O tratador de comando ou consulta recebe da `UnitOfWork` o objeto **`tx`**:

| Campo | Conteúdo |
|---|---|
| `repo` | Fachada pública do `Repository`: só linhas VIGENTES das abas declaradas em `reads` (seção 9) |
| `cru` | Fachada de leitura crua (inclui linhas inertes) — só com `acessoCru: true` (recuperação, integridade) e na porta de projeções; senão `null` |
| `plano` | Plano de escrita (`Repository.plano()`): `anexar(tabela, registro)`, `auditar(mudanca)` |
| `rota`, `dados`, `avisosAceitos` | Do pedido |
| `usuario`, `agora`, `hoje` | Quem, o instante da unidade (ISO) e a data de hoje no fuso |
| `opId` | Id da operação que será aberta (comando) |
| `novoId()` | UUID novo (chave de registro criado no plano) |
| `simulacao` | `true` no modo `SIMULAR` |
| `dataVersion` | Versão dos dados lida pela unidade |
| `ctx` | O contexto (para `ctx.io.normalizarValor` e afins) |

### 5.1 Como um serviço de domínio escreve um comando e uma consulta

```js
// Comando SEM evento (cadastro [cad]): o tratador só valida e põe mudanças no plano; quem grava é a UnitOfWork.
function salvarPasto_(ctx, pedido) {
  return UnitOfWork.run(ctx, {
    rota: 'pasto.salvar', idempotencyKey: pedido.idempotencyKey, dados: pedido.dados,
    avisosAceitos: pedido.avisosAceitos, reads: ['PASTOS', 'PROPRIEDADES'],
    tratador: function (tx) {
      var d = tx.dados;
      var erros = Validation.validarRegistro('PASTOS', d.campos, { parcial: true });
      if (d.campos.property_id && !tx.repo.porId('PROPRIEDADES', d.campos.property_id)) erros.push(Validation.detalhe({ codigo: 'NAO_ENCONTRADO', campo: 'property_id', mensagem: 'Propriedade não encontrada.' }));
      if (erros.length) return { erros: erros };                       // VALIDATION, nada gravado
      var id = d.pasture_id || tx.novoId();
      if (d.pasture_id) AuditService.alteracao(tx, 'PASTOS', id, d.campos, d.justificativa); // ALTERAR/CONTROLE
      else AuditService.criacao(tx, 'PASTOS', id, d.campos);                                 // CRIAR (linha nasce na fase C)
      return {
        resumo: { pasture_id: id },                                    // OPERACOES.resumo_json (só cabeçalho)
        resposta: function (t) { return Utils.clonar(t.repo.porId('PASTOS', id)); },       // lida DEPOIS da fase C
      };
    },
    reconstruir: function (tx, op) { return Utils.clonar(tx.repo.porId('PASTOS', op.resumo.pasture_id)); }, // duplicado
  });
}

// Comando de EVENTO: linhas inertes na fase A (EVENTOS + filhas); a fase C projeta pelo escopo `derivados`.
tratador: function (tx) {
  var eventId = tx.novoId();
  tx.plano.anexar('EVENTOS', { event_id: eventId, event_seq: tx.repo.contador('EVENTOS', 'event_seq'),
    event_type: 'OUTRA_ENTRADA', event_date: d.data, registration_date: tx.hoje, property_id: d.property_id,
    source: 'APP', pre_marco_zero: false });                          // op_id, status, chave, created_* são carimbados
  tx.plano.anexar('EVENTO_ANIMAIS', { event_animal_id: tx.novoId(), event_id: eventId, animal_id: animalId,
    papel: 'SUJEITO', efeito_inventario: 1 });
  return { avisos: avisos, resumo: { event_id: eventId, event_type: 'OUTRA_ENTRADA', animais: 1 },
           derivados: { animais: [animalId] }, resposta: function (t) { return { event_id: eventId }; } };
}

// Consulta: sem lock, leitura otimista validada; só vigentes.
UnitOfWork.read(ctx, { rota: 'pasto.listar', reads: ['PASTOS'], tratador: function (tx) {
  return tx.repo.vigentes('PASTOS').map(Utils.clonar);
} });
```

Regras do tratador: lê só as abas de `reads` (outra aba → `INTERNAL`); não altera registro do `repo` (clone antes
de devolver); não grava nada direto; não abre outra unidade (`run`, `read`, `status`, `recoverAll`, `exclusivo`
dentro de tratador → `INTERNAL`); não lê relógio nem gera id fora de `tx.agora`/`tx.novoId()`. O mesmo tratador
serve ao modo `SIMULAR` (prévia = gravação).

## 6. Harness de testes (`tests/harness.js`)

`node --test tests/*.test.js`. Todo teste que toca serviço do Apps Script usa `createGas`:

```js
const { createGas, ORDENS } = require('./harness');
const gas = createGas({ order: 'alpha' });   // opções: email, order ('alpha' | 'reverse'), files, fakeClock, planilha, uuidAleatorio
const G = gas.G;                               // o contexto: G.Utils, G.Schema, G.SpreadsheetApp, G.Sheets, G.Drive...
const id = gas.planilhas.criar('Banco');       // planilha do app, criada pelo fake do Drive
const valor = gas.exec(() => G.api({ rota: 'x', dados: {} }));   // UMA execução do Apps Script
```

Padrões de propósito diferentes dos do app, para o teste acusar o que o `setup()` esquecer: planilha nova nasce
`en_US`, fuso `Etc/GMT`, com uma aba `Página1` de 1000 × 26. Relógio falso em 13/11/2026 10:00 de Porto Velho
(`2026-11-13T14:00:00.000Z`); `Utilities.sleep` e a espera do lock avançam o relógio. `Utilities.getUuid()` é
sequencial (`00000000-0000-4000-8000-000000000001`...). `CacheService` e `DriveApp` não existem no contexto.
Objetos que o harness devolve ao código são do próprio contexto (`instanceof Date` funciona); nos `assert` do
teste, compare com `JSON.parse(JSON.stringify(x))`.

### 6.1 Execuções, buffer e morte

| API | O que faz |
|---|---|
| `gas.exec(fn, {seLancar}?)` | Roda `fn` como uma execução. Fim normal: descarrega as escritas pendentes e solta o lock. Relança a exceção de `fn`. Na morte, lança erro com `execucaoMorta: true`, `pendentes` e `chegaram` |
| `gas.tentar(fn, {seLancar}?)` | Igual, mas nunca lança: `{ok, valor, erro, morta, pendentes, chegaram}`. Use dentro de ganchos |
| `gas.matar({chegam}?)` | Mata a execução corrente (dentro de `exec`/`tentar`). `chegam`: `'nenhuma'` (padrão), `'todas'`, número (prefixo), lista de índices, lista de booleanos ou função `(pendentes) → lista` |
| `gas.pendentes()` | Escritas de `SpreadsheetApp` ainda não descarregadas: `[{ss, aba, tipo, intervalo, numero}]` |
| `gas.fimDaExecucao()` | Encerra a execução "ambiente": o que o teste faz direto, fora de `exec`, também é uma execução, que termina (descarrega e solta o lock) aqui ou quando o próximo `exec`/`tentar` começa |
| `gas.falhas.falharNaEscrita(n, {aba, tipo, mensagem}?)` | A n-ésima escrita (contada a partir da chamada, entre as que casam com o filtro) lança erro TRATÁVEL e não é aplicada |
| `gas.falhas.matarNaEscrita(n, {aba, tipo, chegam, incluiAtual}?)` | A n-ésima escrita mata a execução; com `incluiAtual` ela é feita antes (API: gravada, resposta perdida) |
| `gas.falhas.limpar()`, `gas.falhas.escritas()` | Remove regras pendentes; total de escritas até agora |
| `gas.ganchos.em(evento, fn, {vezes}?)` | Eventos: `lock.tentar`, `lock.obtido`, `lock.liberado`, `flush`, `escrita`, `props.lido`, `props.gravar`. Uma vez por padrão. Dentro de `fn` pode-se rodar outra execução, segurar o lock ou matar |

`tipo` de escrita: `valores`, `formato`, `linhas`, `colunas`, `aba`, `propriedades` (SpreadsheetApp) e `api`
(cada chamada de `Sheets.Spreadsheets.batchUpdate` ou `Values.batchUpdate` conta uma escrita).

Regras do modelo:
- Escrita por `SpreadsheetApp` fica pendente até `SpreadsheetApp.flush()` ou o fim normal da execução; a própria
  execução enxerga o que escreveu. Escrita e leitura pelo serviço `Sheets` são imediatas e **não enxergam** o
  buffer pendente. `Drive.Files.copy` copia só o que já é durável. Properties gravam na hora e sobrevivem à morte.
- Depois de `matar`, todo serviço lança de novo, mesmo que o código capture a exceção: `catch` e `finally` não
  conseguem gravar nada.
- Execução aninhada (`gas.tentar` dentro de um gancho) é OUTRA execução: não vê as pendentes da primeira, que
  fica suspensa e depois reaplica as suas por cima.

### 6.2 Lock

`LockService.getScriptLock()`: `tryLock(ms)`, `waitLock(ms)`, `releaseLock()`, `hasLock()`. O dono é a execução
(reentrante). O lock cai ao fim da execução — normal, com exceção ou por morte. `getDocumentLock()` devolve `null`.

| API | O que faz |
|---|---|
| `gas.lock.segurarPorOutra({liberaEmMs}?)` | Outra execução (simulada) segura o lock; com `liberaEmMs`, solta sozinha depois desse tempo de relógio |
| `gas.lock.soltarOutra()`, `gas.lock.dono()` | `dono()` → `null`, `'outra'` ou o número da execução |
| `gas.lock.estatisticas()` | `{tentativas: [ms...], aquisicoes, liberacoes}` |

Intercalação "entre ler o marcador e obter o lock": `gas.ganchos.em('lock.tentar', () => gas.tentar(outraExecucao))`.

### 6.3 Planilha (`gas.planilhas`)

`criar(nome, pais?)`, `ids()`, `existe(id)`, `abas(id)`, `propriedades(id)` (`{nome, fuso, locale}`),
`dimensoes(id, aba)`, `matriz(id, aba)` (valores internos como a execução os vê), `matrizDuravel(id, aba)` (só o
que já é durável), `formatos(id, aba)`, `objetos(id, aba)` (linha 1 como cabeçalho), `gravar(id, aba, linha,
coluna, matriz, formato?)` (direto no estado durável, sem coerção), `digitar(id, aba, linha, coluna, texto)` (o
dono edita à mão: vale a coerção do formato da célula), `tornarInacessivel(id)`.
Valor interno: `''`, texto, número, booleano, `{data: serial}` (dias desde 30/12/1899) ou `{formula, valor}`.

Fachadas emuladas. `SpreadsheetApp`: `openById`, `flush`, `getActiveSpreadsheet` (`null`). Spreadsheet: `getId`,
`getName`, `rename`, `getSheets`, `getSheetByName`, `insertSheet`, `deleteSheet`, `get/setSpreadsheetTimeZone`,
`get/setSpreadsheetLocale`. Sheet: `getName`, `setName`, `getSheetId`, `getLastRow`, `getLastColumn`,
`getMaxRows`, `getMaxColumns`, `getRange` (números ou A1), `getDataRange`, `insertRowsAfter`, `insertRowsBefore`,
`insertColumnsAfter`, `deleteRows`, `deleteColumns`, `appendRow`, `setFrozenRows`, `protect().setWarningOnly`,
`getProtections`. Range: `getValues`, `getValue`, `getDisplayValues`, `getFormulas`, `getNumberFormats`,
`setValues`, `setValue`, `setNumberFormats`, `setNumberFormat`, `clearContent`.
`Sheets`: `Spreadsheets.get`; `Spreadsheets.batchUpdate` com `addSheet`, `appendCells`, `updateCells`,
`appendDimension`, `deleteDimension`, `updateSheetProperties`, `updateSpreadsheetProperties`;
`Spreadsheets.Values.batchGet`, `get` (`valueRenderOption` `UNFORMATTED_VALUE`, `FORMATTED_VALUE`, `FORMULA`) e
`batchUpdate` (`valueInputOption` `RAW` ou `USER_ENTERED`). Pedido ou método fora dessa lista lança erro.

### 6.4 Drive e UrlFetchApp (`gas.drive`, `gas.http`)

`Drive.Files.create(resource, mediaData?, optionalArgs?)`, `copy(resource, fileId, optionalArgs?)`,
`update(resource, fileId, mediaData?, optionalArgs?)` (`addParents`, `removeParents`), `get(fileId, {fields} |
{alt: 'media'})`, `list({q, orderBy, pageSize, pageToken, fields})`, `export(fileId, mimeType)` (devolve `void`,
como nos tipos), `remove(fileId)`. Campos padrão da resposta: `kind`, `id`, `name`, `mimeType`; os demais só com
`fields`. Cláusulas de `q` emuladas: `'<id>' in parents`, `name =`/`!=`/`contains`, `mimeType =`/`!=`,
`trashed =`, `appProperties has { key='k' and value='v' }`, `createdTime`/`modifiedTime` com `<`, `<=`, `>`, `>=`,
ligadas por `and`; outra cláusula lança erro.
REST por `UrlFetchApp` (exige `Authorization: Bearer <ScriptApp.getOAuthToken()>`):
`GET https://www.googleapis.com/drive/v3/files/{id}?alt=media` e `GET .../files/{id}/export?mimeType=...`
(`text/csv`, XLSX, `application/pdf`; acima de 10 MB responde 403). Outros hosts: `gas.http.handler = (req) => ({code, body})`.
Apoio: `gas.drive.arvore()`, `arquivo(id)`, `conteudo(id)`, `chamadas`, `plantarExterno({name, mimeType,
conteudo})` (arquivo que o app não criou: invisível sob `drive.file`, inclusive para `SpreadsheetApp.openById`),
`definirTamanhoExportado(id, bytes)`, `definirDatas(id, {createdTime, modifiedTime})`, `MIME_PASTA`,
`MIME_PLANILHA`, `MIME_XLSX`.

### 6.5 O que no fake é hipótese

Nada disto foi conferido na conta real; o `runDiagnostics` precisa medir e, onde divergir, corrige-se o fake.

| Comportamento emulado | Onde conferir |
|---|---|
| Coerção de célula "Geral" por `setValues` (tabela em `tests/fixtures/coercao.json`); texto preservado com formato `@` aplicado antes, inclusive o iniciado por `=`; número gravado em célula `@` vira texto | SP-01: o diagnóstico grava o corpus e devolve um JSON no MESMO formato do fixture (`{locale, casos: [{entrada, geral: {tipo, valor}}]}`) |
| `Spreadsheets.batchUpdate` atômico; `Values.batchUpdate` NÃO atômico entre intervalos | SP-01 |
| Gravar além da grade por `setValues` lança erro (não cresce sozinho); linha inserida herda o formato da linha de cima (`planilha: {herdaFormato: false}` inverte) | SP-10 |
| Escritas pendentes: chegam todas no fim normal e na exceção não tratada; na morte, qualquer subconjunto | SP-03 |
| Lock por execução, reentrante, liberado ao fim da execução | SP-03 |
| `Drive.Files.copy` leva as `appProperties` do original; planilha criada pelo Drive nasce com locale e fuso que não são os do app | SP-02 |
| `Intl.DateTimeFormat` com `timeZone` existe no runtime V8 (usado por `Utils.hoje`) | Diagnóstico: comparar `Utils.hoje` com `Utilities.formatDate` |

### 6.6 Apoio aos testes de persistência (`tests/apoio-persistencia.js`)

`ambiente({primitiva, order, projecoes, gas, nome, propriedade})` (`projecoes` aceita também `(G) => porta`, ex.: `G.Timeline.porta`) cria a planilha-banco com as 34 abas pela própria porta de
E/S e a propriedade que os comandos de exemplo citam (`PROPRIEDADE`; sem ela, o evento de exemplo seria um ERRO de chave
estrangeira e a trava de integridade o recusaria; `propriedade: false` quando o teste semeia o próprio cadastro) e devolve `{gas, G, banco, ctx(), run(cmd), tentarRun(cmd), read(q), status(chave), recoverAll(), marcador(),
versao(), tabela(aba), lido(abas), vigentes()}`. Comandos de exemplo: `cmdEvento({chave, animais, avisos, erros,
modo, ...})` e `cmdPasto(G, {chave, dados})`; `projetorDeTeste()` cumpre a porta de projeções (animal com entrada
vigente → ATIVO; sem → ANULADO). `rodarInstrumentado(amb, cmd, {antes: k | depois: k, chegam, antesDe(k, rotulo)})`
numera as chamadas de escrita do contexto (`io.anexar`, `io.atualizar`, `io.flush`, `props.gravar`, `props.remover`,
`lock.soltar`) e mata a execução na k-ésima — é assim que os testes percorrem todas as fronteiras de 06, seção 5.
`cmdPasto` devolve no duplicado a mesma forma da resposta original (edição `{pasture_id, campos}`; criação
`{pasture_id, existe}`).

`tests/unitofwork.adversarial.test.js` é o ataque ao protocolo: varre a morte DEPOIS de cada escrita de serviço
(`gas.falhas.matarNaEscrita(n, {incluiAtual: true, chegam})`) e de cada chamada de porta, com nenhuma, todas, cada
prefixo e subconjuntos aleatórios das pendentes; e confere, sobre o estado DURÁVEL, `conferirInvariantes` (marcador
removido, nenhuma órfã, operação terminada com `finished_at` e, se FALHOU, `erro`; uma confirmada por chave; chaves
primárias únicas; `EVENTOS.status` = predicado; projeção de ANIMAIS = reconstrução; nenhuma filha vigente órfã;
cadastro só de operação confirmada, com o último valor auditado). Comando novo que a etapa seguinte criar (e um
projetor real) deve entrar em `CENARIOS` desse arquivo — o cenário `motor` (OUTRA_ENTRADA real pelo `EventService`, com
`Timeline.porta()` e `Timeline.conferir` no desfecho) é o modelo; `cen.ambiente` dá as opções do `ambiente`. Nos cenários da
Fase 2 (venda, correção de compra, estorno de transferência) o desfecho roda também os oráculos de `apoio-oraculos.js`
(`oraculosIndependentes`), e o teste "subconjuntos densos" mata cada um deles ANTES de cada flush da primitiva
SpreadsheetApp (buffer cheio: 27 escritas pendentes na fase A da venda) com todos os subconjuntos até 5 escritas ou 24
sorteados (semente fixa; densidades de 10%, 50% e 90%).

`tests/apoio-oraculos.js` (oráculos independentes, sem Timeline nem FinancialService): `cru(m | amb)` (linhas cruas de
`ABAS_CRU`), `vigencia(r)` (P3 sobre OPERACOES e EVENTOS: `{vig, anuladoPor, confirmado, porId}`), `ordenar(linhas)`
(data, classe, raiz da cadeia, sequência), `replayCru(r)` (`{V, linhas, porAnimal}`), `inventarioDe(linhas, D)`
(`{total, porPasto, semPasto}` ao fim de D), `situacaoDe(linhasDoAnimal)` (`{situacao, pasto, saida, entrada}`),
`invariantesCruas(r)` (03b, seção 14, invariantes 1 a 18 e 20 sobre as linhas cruas; linha de operação que falhou é
inerte e fica de fora) e `maiorResto(V, [{animal, codigo, base}])` (05, seção 4.5, em inteiros).

`tests/apoio-eventos.js`: `ambienteEventos({primitiva, order, marcoZero, config, categorias})` = banco semeado
(propriedade, 5 pastos `PASTOS.A/B/C/INATIVO/PEQUENO` — o último com capacidade de 2 cabeças —, CONFIGURACOES com
`data_marco_zero = 2026-01-01`, LISTAS, PLANO_CONTAS, CATEGORIAS) e o projetor real. `m.run(acao, dados, {chave, avisos})`,
`m.tentar(...)` e `m.simular(...)` conferem, depois de CADA comando, que a projeção gravada = `Timeline.conferir` vazio
e que as invariantes financeiras de 03b, seção 14 fecham (`FinancialService.conferir` vazio); `m.invariantes()` devolve
só os achados financeiros. O cenário `correcaoCompra` da varredura de quedas é a correção de compra de 04, 5.2 (iv).
Construtores: `bicho(extra)`, `entradaInicial(animais, campos)`, `outraEntrada(data, animais, campos)`,
`ajuste(subtipo, data, animais, campos)`; `sementes(G, opcoes)` dá as linhas de semente.


## 7. Scripts e estrutura

| Comando | O que faz |
|---|---|
| `npm test` | `node --test tests/*.test.js` |
| `npm run gen:schema` | Regenera `src/Schema.js`; `-- --check` só confere e sai com 1 se estiver desatualizado |
| `npm run ui:check` | Confere `src/*.html`: nenhum recurso externo (no fonte inteiro) e página ≤ 450 KB medida no que vai ao aparelho (`conferirPaginas(arquivos, medidos)`; `servidas(paginas)` = cada include como o doGet o entrega, por `Api.compactar`) e na página montada pelo doGet; depois, os testes de navegador |
| `npm run gas:push` | Envia `src/` com o clasp (versão fixa por `npx`) e publica; `-- --no-deploy` só envia. Recusa manifesto que não seja o do projeto |
| `npm run trava:medir` | Tempo dos 391 comandos da base de demonstração (TestRunner, `TEST_PLAN = DEMO`) no harness e quanto dele fica em `AuditService.travar`; `-- <raiz>` mede outra cópia do projeto (a de antes da trava, para o "sem a trava"), `-- --vezes N` dá a mediana de N execuções (seção 10.5) |

`src/appsscript.json`: fuso `America/Porto_Velho`, V8, Web App `USER_DEPLOYING` + `MYSELF`, cinco escopos
(`spreadsheets`, `drive.file`, `script.scriptapp`, `userinfo.email`, `script.external_request`), serviços avançados
`Sheets` v4 e `Drive` v3, `urlFetchWhitelist` só com `https://www.googleapis.com/`. Mudar o manifesto exige mudar
`tests/static.test.js` e `scripts/push-gas.js` juntos (a contingência do escopo `drive` completo já é aceita pelo
`gas:push`, no lugar de `drive.file`).

Documentação de entrega (E1.12): `README.md`, `docs/GUIA_DE_IMPLANTACAO.md` e `docs/RELATORIO_FASE1.md`. O guia lista
cada arquivo de `src/` (seção 3: nome no editor, conteúdo, dependências); quem acrescenta, renomeia ou remove um
arquivo de `src/`, ou muda o manifesto, uma função pública ou um texto que o guia cita, atualiza o guia na mesma
entrega. O relatório de cada fase copia as contagens reais de `npm test` e `npm run ui:check`.

## 8. `Database` (adaptador `SheetsAdapter`, codec e portas reais)

Únicos pontos com serviço do Google na persistência. Três primitivas atrás da mesma porta, nunca misturadas no mesmo
comando (`Database.PRIMITIVAS`, em ordem de preferência): `SHEETS_TYPED` (Sheets API: `Values.batchGet` +
`Spreadsheets.batchUpdate` com `appendCells`/`updateCells` tipados — uma requisição por `anexar`/`atualizar`),
`SHEETS_RAW` (Sheets API: `appendDimension` + `Values.batchUpdate` `RAW` — duas requisições, sem atomicidade) e
`SPREADSHEET_APP` (`insertRowsAfter` → `setNumberFormats` no bloco exato → `setValues`, por aba; buffer até
`flush`). Nenhuma presume atomicidade: o protocolo de três fases vale para as três.

**`Database.abrir(banco, {primitiva, tabelas}?) → io`** (`primitiva` padrão `SHEETS_TYPED`; `tabelas` = definições
extras na forma do Schema `{nome, pk, colunas: [{nome, tipo}]}`, para corpus e diagnóstico). `CONFIG` se o banco é
vazio ou a primitiva é desconhecida. Nada é lido na abertura.

| Membro de `io` | Contrato |
|---|---|
| `banco`, `primitiva`, `definicao(aba)` | Identificação; definição da aba (Schema ou extra) |
| `ler(abas) → {ABA: {cabecalho, registros, linhas, ultimaLinha, alertas}}` | Várias abas numa requisição (Sheets API). `registros` na forma da lógica, uma propriedade por coluna da definição (falta = `null`); `linhas[i]` = número da linha de `registros[i]`; linha em branco é pulada; linha sem chave é ignorada com alerta. Mapeamento por NOME de cabeçalho (coluna do dono é preservada e ignorada) |
| `anexar({ABA: [registro]}) → {ABA: primeira linha gravada}` | Linhas novas ao fim. `null` quando a posição não é conhecida (aba não lida antes por esta porta, em `SHEETS_TYPED`); quem precisa da posição confere com `conferirPosicoes` |
| `atualizar([{tabela, linha, campos}]) → nº de células` | Por índice de linha (≥ 2); células vizinhas viram blocos retangulares |
| `conferirPosicoes([{tabela, linha, id}]) → booleano` | Uma leitura: a chave de cada linha é o `id` esperado. `false` ⇒ reler as abas |
| `criarTabelas(abas) → [criadas]` | Cria só as que faltam, na dimensão exata (cabeçalho congelado + 1 linha livre; colunas exatas) |
| `acrescentarColunas(abas) → {ABA: [acrescentadas]}` | Colunas da definição que faltam, AO FINAL do cabeçalho real; nunca remove, renomeia ou reordena |
| `lerCabecalhos(abas) → {ABA: [nomes] ou null}` | `null` = aba inexistente (setup e integridade) |
| `meta()`, `fuso()`, `definirPropriedades({fuso, locale})` | Abas e grade; fuso da planilha; fixa fuso e locale |
| `flush()` | Descarrega o buffer (`SpreadsheetApp.flush`; nada a fazer na Sheets API) |
| `esquecer()` | Descarta cabeçalhos e posições memorizados (obrigatório depois de escrita que falhou ou de outra execução) |
| `normalizar(aba, registro)`, `normalizarValor(aba, coluna, valor)` | O valor como voltaria da planilha (`decodificar(codificar(v))`) |
| `paraTexto(aba, coluna, valor)`, `deTexto(aba, coluna, texto)` | Texto de AUDITORIA no formato de célula do tipo (dinheiro `'20300.00'`, BOOL `'S'`) e volta exata |

Erros da porta: `CONFIG` para aba ou coluna ausente ("execute a configuração inicial") e banco não configurado;
`INTERNAL` para valor de tipo errado, coluna fora da definição e linha inválida. Erro de serviço sobe como veio.

**Codec** (`codificar(coluna, valor) → célula`; `decodificar(coluna, célula, fusoFn) → {valor, alerta}`): forma de
célula de `03a` / `06`, seção 3 (texto para ID, TEXTO, ENUM, DATA, TS, BOOL `S`/`N` e JSON; número para INT, DEC1,
DEC4 e DINHEIRO em reais). `codificar` recusa com `INTERNAL` objeto `Date`, tipo errado, centavos não inteiros e
centavos acima de `Utils.CENTAVOS_MAX` (não voltariam exatos). `decodificar` **nunca lança** por causa de uma célula:
dinheiro grande demais, inteiro com casas decimais e data/data e hora nativa que não cabe no calendário
(`0001-01-01` a `9999-12-31`) são `ERRO`; `COERCIDA` só com valor válido do tipo. `deTexto` aceita a notação
científica que `paraTexto` produz para números a partir de 1e21.
`alerta = {nivel, codigo, mensagem}`, com `nivel` `COERCIDA` (convertida sem perda: vira ERROS_LOG) ou `ERRO`
(integridade; o valor devolvido é o melhor possível ou `null`). Códigos: `TEXTO_VIROU_NUMERO`,
`TEXTO_VIROU_BOOLEANO`, `TEXTO_VIROU_DATA`, `DATA_INVALIDA`, `DATA_NATIVA`, `INSTANTE_INVALIDO`, `INSTANTE_NATIVO`,
`NUMERO_INVALIDO`, `NUMERO_COMO_TEXTO`, `BOOLEANO_NATIVO`, `BOOLEANO_INVALIDO`, `JSON_INVALIDO`; na leitura de aba,
também `LINHA_SEM_PK` e `COLUNA_AUSENTE`, com `{tabela, linha, coluna}`. Data nativa é lida no fuso da planilha
(objeto `Date` pelo SpreadsheetApp; número serial pela Sheets API).

**Corpus** (`06`, seção 2): `Database.CORPUS` (os 14 valores do desenho + formatos que o sistema grava);
`corpus(banco, primitiva, {aba}?)` grava (anexa e reescreve uma coluna), descarrega e relê com uma porta nova:
`{primitiva, aba, ok, casos, divergencias: [{id, coluna, esperado, lido, tipoLido}], alertas}`;
`escolherPrimitiva(banco) → {primitiva | null, resultados}` roda na ordem de preferência e para na primeira com
`ok` (falha de serviço vira `{primitiva, ok: false, erro}`). O `setup` roda numa planilha temporária e grava o
resultado. Também: `conferirCorpus`, `corpusDefinicao(aba)`, `corpusRegistros()`.

**Portas reais:** `lock()`, `clock()`, `idGen()`, `hash()`, `props()` (seção 5) e `contexto({banco, primitiva,
usuario, fuso, files, session, projecoes})`.

**Diagnóstico** (só `runDiagnostics`, sempre numa planilha TEMPORÁRIA, nunca no banco): `diagnosticoCoercao(banco,
entradas?) → {locale, casos: [{entrada, geral: {tipo, valor}}]}` (setValues em células Geral, pt_BR; `tipo` ∈ formula,
texto, numero, data, hora, booleano — o formato de `tests/fixtures/coercao.json`); `diagnosticoAtomicidade(banco) →
{atomico, recusou, lido, erro}` (um `batchUpdate` com uma escrita válida e um pedido inválido); `diagnosticoFuso(instante,
fuso) → {utilities, utils}`.

## 9. `Repository` (puro)

`Repository.abrir(ctx) → repositório INTERNO` de uma unidade (só a `UnitOfWork` o abre). Leitura memoizada:
`carregar(abas)` lê, numa chamada a `io.ler`, as abas pedidas e as de que a vigência delas depende
(`Repository.dependencias(abas)`, ex.: `ALOCACOES_FINANCEIRAS` → `RATEIOS`, `FINANCEIRO`, `EVENTOS`, `OPERACOES`,
`IMPORTACOES`); aba já lida não volta. Registros na forma da lógica: **não os altere**.

**Vigência (P3), numa função só:** `Repository.avaliarEvento(evento, fontes) → {status, vigente, anulador_id}`, com
`status` na ordem de `02`, seção 5.3 (FALHOU, PENDENTE, CANCELADO, PENDENTE de importação, ESTORNADO, CONFIRMADO) e
`vigente = status CONFIRMADO e event_type ≠ ESTORNO`. Regra por aba (`Repository.regra(aba)`):

| Regra | Abas | Linha vale se |
|---|---|---|
| `EVENTO` | EVENTOS | o predicado |
| `FILHA` | toda aba com `event_id` (EVENTO_ANIMAIS, detalhes, IDENTIFICACOES, MOVIMENTOS_ESTOQUE, ANEXOS, FINANCEIRO) | `event_id` vazio, ou o evento é vigente |
| `PARCELA` | PARCELAS | o lançamento vale e `status ≠ CANCELADA` |
| `RATEIO` | RATEIOS | o lançamento vale, o evento é vigente e é o último do `financial_id` na ordem da cadeia (o `event_seq` do primeiro evento da cadeia de substituição, depois o próprio; Fase 4, E4.3: `rateioEm(financialId, data?)` dá o que vale numa data, `alocacoesEm(financialId, data?)` as alocações dele e `rateiosDoLancamento(financialId)` o histórico — seção 57.2) |
| `ALOCACAO` | ALOCACOES_FINANCEIRAS | o rateio vale |
| `OPERACAO` | AUDITORIA | `OPERACOES.status = CONFIRMADA` |
| `ANIMAL` | ANIMAIS | `situacao_cadastral` não é PENDENTE nem ANULADO (projeção) |
| `SEMPRE` | cadastros, LISTAS, CONFIGURACOES, OPERACOES, IMPORTACOES, ERROS_LOG... | sempre |

| Fachada | Métodos |
|---|---|
| Pública (`tx.repo`) | `vigentes(aba)`; `porId(aba, id)`; `por(aba, campos, valor)` (índice múltiplo; `campos` nome ou lista, `valor` valor ou lista; devolve cópia da lista); `unico(aba, campos, valor)`; `agrupados(aba, campos)` (mapa inteiro; chave composta unida por `'\u0000'`); `eventoVigente(id)`; `versaoQueVale(id)` (a versão que vale hoje de um registro: o próprio evento quando vale, senão o substituto da correção que o anulou, seguindo a cadeia; `null` quando ela termina num estorno ou num registro que não vale — o "registro a que o lançamento se refere" como vale hoje; seção 62.4); `contador(aba, campo, extrair?)` (máximo + 1 sobre TODAS as linhas, inclusive inertes; cada chamada reserva um número); `carregada(aba)` |
| Crua (`tx.cru`) | a pública + `cru(aba)`, `cruPorId`, `cruPor`, `linhaDe(aba, id)`, `avaliar(eventId)`, `operacoesOrfas()`, `celulaCoercida(aba, linha, coluna)`, `alertas()`, `cabecalho(aba)` — nenhum método que altere a memória |
| Interna (UnitOfWork) | a crua + `carregar`, `carregadas`, `resolver(atualizacoes)` (por chave → por linha, só o que muda; célula coercida é regravada), `incluir(aba, registros, primeiraLinha)`, `alterar(aba, id, campos)`, `bifurcar()`, `publico()`, `leituraCrua()` |

Índices (`02`, seção 8) são montados sob demanda, uma vez por unidade, com uma passada sobre as linhas vigentes (ou
cruas, no acesso cru); chave vazia não indexa. Aba não declarada → `INTERNAL`. `incluir` refaz toda a memória (índices,
vigentes, avaliações); `alterar` refaz só a da aba alterada, salvo quando o campo decide a vigência de outras abas
(`OPERACOES.status`, `IMPORTACOES.status`; em EVENTOS `event_id`, `op_id`, `import_id`, `reversal_of_event_id`,
`event_type`, `event_seq`; as chaves de FINANCEIRO e RATEIOS): aí toda.

**Retrato** (trava de integridade, seção 10.5): `bifurcar()` devolve um repositório interno novo com as abas JÁ lidas,
que compartilha as linhas e copia cada uma antes da primeira mudança (`alterar` no retrato não toca no de origem;
`incluir` sem `primeiraLinha` põe as linhas depois da última); não lê a planilha (`carregar` de aba que faltava →
`INTERNAL`) e nada dele é gravado.

**Plano de escrita** `Repository.plano()`: `anexar(aba, registro)` (fase A), `auditar(mudanca)` (vira AUDITORIA na
fase A e é aplicada na C), `atualizar(aba, id, campos)` (só a porta de projeções, na fase C); `linhas()`,
`mudancas()`, `atualizacoes()`, `contagem()`, `vazio()`. Aba inexistente → `Error`; registro inválido → `INTERNAL`.

## 10. `UnitOfWork` (puro, só portas)

### 10.1 `UnitOfWork.run(ctx, comando)`

`comando = {rota, idempotencyKey, dados, avisosAceitos?, dataVersionEsperada?, modo?: 'EXECUTAR' | 'SIMULAR',
reads, tratador(tx) → resultado, reconstruir?(tx, operacao) → dados, acessoCru?, anexaSemPai?: [abas],
permiteDuranteImportacao?}`. `resultado = {erros?, avisos?, resumo?, derivados?, resposta?, impactos?}`:
`erros`/`avisos` são detalhes (`Validation.detalhe`); `resumo` vai para `OPERACOES.resumo_json` (só cabeçalho);
`derivados` é o escopo entregue a `ctx.projecoes.reconstruir` na fase C (`null`/ausente = nenhuma projeção);
`resposta` é valor ou `função(tx)` avaliada DEPOIS da fase C; `impactos` é a prévia do `SIMULAR`.

Sequência (`06`, seção 5; desenho-base 4.2 e 16.4): `lock.tentar(25 s)` (senão `LOCKED`) → recuperação
preventiva → idempotência por `OPERACOES` (mesma chave CONFIRMADA: mesmo `payload_hash` → `duplicado: true` com a
resposta de `reconstruir`; hash diferente → `IDEMPOTENCY_MISMATCH`) → importação em curso (`CONFLICT`, salvo
`permiteDuranteImportacao`) → `dataVersionEsperada` (`CONFLICT`) → tratador → avisos não aceitos
(`NEEDS_CONFIRMATION`, nada gravado, chave não consumida) → plano validado contra o esquema → **trava de integridade**
(seção 10.5: o retrato do que ficaria gravado pelas checagens de domínio; achado de ERRO novo → `VALIDATION`/`CONFLICT`
`INTEGRIDADE_<CHECAGEM>`, nada gravado, chave não consumida) → **fase A**
(`props` marcador, `anexar` OPERACOES INICIADA + EVENTOS + filhas + AUDITORIA, `flush`) → **fase B**
(`OPERACOES.status = CONFIRMADA`, `flush`) → **fase C** (refaz a auditoria, `EVENTOS.status`/`confirmed_at`/
`reversed_by_event_id`, projeções e `finished_at` na mesma gravação; `flush`; `aplicada_em`; `flush`) → `DATA_VERSION++` → remove o
marcador → grava ERROS_LOG pendente → solta o lock. As projeções da fase C são as que o projetor deu no retrato da trava
(o mesmo projetor, sobre o mesmo estado: as linhas lidas + as da operação + a auditoria refeita); a porta só roda de novo
na recuperação (que refaz todas).

Carimbos da UnitOfWork: EVENTOS `op_id`, `status = PENDENTE`, `idempotency_key`, `reversed_by_event_id`,
`confirmed_at` vazios, `created_by` = usuário se vazio; ANIMAIS `situacao_cadastral = PENDENTE`; `created_at` e
`updated_at` = `tx.agora` se vazios. Recusas de programação (`INTERNAL`): tratador que anexa em OPERACOES,
AUDITORIA ou ERROS_LOG; que anexa aba `SEMPRE` (cadastro nasce por `AuditService.criacao`) sem `anexaSemPai`; que
usa `plano.atualizar`; contexto sem porta ou sem usuário; unidade aninhada. Comando sem chave → `VALIDATION`.

Devolve `{dados, duplicado, opId, dataVersion}` (+ `semAlteracao: true` com plano vazio: nada gravado, sem
operação; + `recuperada: true` quando uma exceção depois do commit foi resolvida pela recuperação). `SIMULAR`
devolve `{dados: {simulacao: true, impactos, avisos, linhas: {ABA: n}}, dataVersion}`: mesmo tratador, mesmo
plano e a mesma trava de integridade, por leitura validada (que já lê as abas da trava), sem lock de escrita e sem
gravar; erro de validação e recusa da trava são lançados como no comando.

**Exceção tratada depois do início da fase A:** a UnitOfWork, ainda com o lock, aplica a recuperação à própria
operação relendo a planilha: CONFIRMADA → fase C refeita e sucesso (`recuperada`); INICIADA ou ausente → FALHOU
(motivo em `OPERACOES.erro`) e `INTERNAL` "nada foi alterado" (retentável com a mesma chave; `erro.causa` e,
se a recuperação também falhou, `erro.recuperacao`; aí o marcador fica e a chamada seguinte recupera). Se a
recuperação falhou depois de o commit poder ter chegado (exceção na fase B ou C), a mensagem NÃO diz que nada
mudou: diz que a gravação pode já valer e manda conferir antes de lançar de novo (reenviar o mesmo formulário é
seguro). A tela não deve oferecer "lançar de novo" com chave nova nesse caso: consulta `operacao.status`.

### 10.2 Consultas, estado da operação e manutenção

| Função | Contrato |
|---|---|
| `read(ctx, {rota, reads, tratador(tx), acessoCru?}) → {dados, dataVersion}` | Leitura otimista validada: marcador e versão → abas → marcador e versão; mudou → repete (até 3; depois `LOCKED`). Com marcador: `tentar(5 s)` → recupera e segue, ou `LOCKED`. Nunca serve dados com marcador presente, nem com operação órfã visível em OPERACOES sem marcador (backup restaurado, Script Properties apagadas): trata como marcador. A restauração deve, ainda assim, gravar o marcador do banco novo antes de trocá-lo e rodar `recoverAll`. Não grava dado de negócio |
| `status(ctx, chave) → {situacao, op_id, comando, resumo, erro, started_at, finished_at}` | `situacao` ∈ CONFIRMADA, EM_ANDAMENTO, FALHOU, INEXISTENTE. Com marcador ou operação pendente, tenta o lock sem esperar: ocupado → EM_ANDAMENTO (ou CONFIRMADA, se a da chave já está completa); livre → recupera (gravando em ERROS_LOG a trilha que a recuperação anotou) e responde o estado final. Nunca FALHOU enquanto a original está viva. Chave vazia → `VALIDATION` |
| `recoverAll(ctx) → {recuperou, marcador, falharam: [op_id], refeitas: [op_id], dataVersion}` | Recuperação sobre OPERACOES inteira, com reconstrução de TODAS as projeções, mesmo sem marcador (restauração de backup, verificação semanal). `LOCKED` |
| `exclusivo(ctx, {rota, reads, acessoCru, tratador}) → {dados, dataVersion}` | Gatilhos e manutenção: espera o lock (25 s), recupera e roda o tratador com o banco parado; não é recusado com importação em curso. O que precisar gravar em dado de negócio vai por `run` |
| `versao(ctx)`, `chaveVersao(banco)`, `chaveMarcador(banco)` | `DATA_VERSION:<banco>` e `PENDING_OP:<banco>` |
| `anotarErro(ctx, {contexto, codigo, mensagem, erro?, op_id?})`, `descarregarErros(ctx) → {gravados, descartados, motivo}` | ERROS_LOG fora do journal: linhas completas, sem operação, sem versão. `run` (no fim), `read` e `SIMULAR` descarregam sozinhos; com o lock de outra execução, descarta (motivo `LOCKED`) |

### 10.3 Recuperação (`06`, seção 6)

Com o lock e relendo tudo: INICIADA → FALHOU (`erro` e `finished_at` gravados e descarregados ANTES do status: uma
linha FALHOU nunca fica sem motivo); CONFIRMADA sem `aplicada_em` → fase C refeita (`finished_at` junto dos
derivados, antes de `aplicada_em`: operação aplicada sempre tem `finished_at`); com marcador (ou
`recoverAll`) reconstrói o cache de `EVENTOS.status` e TODAS as projeções (animal PENDENTE de operação que falhou
vira ANULADO pelo projetor); grava a trilha (ERROS_LOG sempre; AUDITORIA `RECUPERACAO` com o `op_id` quando refez a
fase C) antes de `aplicada_em`; `flush`; versão; remove o marcador. Sem marcador mas com órfã, põe um marcador
antes de trabalhar. Reentrante: morrer em qualquer ponto e recuperar de novo dá o mesmo estado. Códigos em
ERROS_LOG: `OPERACAO_INTERROMPIDA`, `FASE_C_REFEITA`, `MARCADOR_SEM_OPERACAO`, `AUDITORIA_SEM_ALVO`, e
`CELULA_COERCIDA` (leitura).

### 10.4 Porta de projeções (`ctx.projecoes`)

`{reads: [abas que o projetor lê], reconstruir(tx, escopo)}`. `escopo` = `derivados` do tratador (caminho normal)
ou `{tudo: true}` (recuperação). O projetor lê por `tx.repo` (vigentes) e `tx.cru` (inclusive PENDENTE) e põe
`tx.plano.atualizar(aba, id, campos)` para cada projeção; a UnitOfWork grava só o que difere do que está na
planilha. Tem de ser função determinística das linhas vigentes (pode rodar quantas vezes for preciso).

### 10.5 Trava única de integridade (antes da fase A)

Todo comando com plano não vazio passa por ela, qualquer que seja o caminho: evento registrado, simulado, corrigido ou
estornado; correção de cadastro (do animal, do animal de referência, da categoria, dos parâmetros); anexo; importação
(blocos, conclusão e desfazer). Ela fica depois do tratador e do plano validado contra o esquema e antes de qualquer
escrita (no SIMULAR, no mesmo ponto). As conferências próprias de cada caminho continuam, com as mensagens delas; a trava é
a conferência final do ESTADO RESULTANTE.

1. **Sementes** (`AuditService.sementesDaTrava(lote, mudancas, derivados)`, sem ler a planilha): o que o plano toca. São as
   linhas novas de cada aba (e a chave estrangeira de cada uma), as mudanças de auditoria e o escopo das projeções. Nas
   mudanças de auditoria contam o animal (criação, sexo e nascimento do animal de referência), a importação (`status`:
   concluir e desfazer), a categoria, o plano de contas e a parcela. Os parâmetros `data_marco_zero`,
   `brinco_ignora_zeros_esquerda` e `idade_desmama_padrao_meses` fazem a trava conferir o banco inteiro. Com animal, evento,
   lançamento ou parâmetro, a trava lê também `AuditService.leiturasTrava()` (as abas das checagens; o comando de evento e
   o desfazer e a conclusão da importação já leem todas). Sem eles, confere só a chave estrangeira das linhas citadas, com o
   que o comando já leu.
2. **Retrato DEPOIS** (`UnitOfWork`): `Repository.bifurcar()` do estado lido, mais o plano como se a operação estivesse
   CONFIRMADA (as linhas carimbadas como na fase A), mais a auditoria refeita (`AuditService.refazer`), mais as projeções do
   tratador pelo MESMO projetor (`ctx.projecoes.reconstruir(tx, derivados)`). A fase C grava exatamente essas projeções.
   O retrato de ANTES é o estado lido.
3. **Escopo** (resolvido nos dois retratos):
   - os animais **tocados**: os das sementes, os dos eventos gravados ou anulados e os dos lançamentos deles, mais os que a
     projeção muda;
   - os **vizinhos** que entram na genealogia: mãe, pai, crias, o touro e as fêmeas dos registros reprodutivos;
   - os **partos** em que um tocado é mãe ou cria;
   - os **números de brinco** dos tocados (quem tem ou teve o número entra pela checagem do número);
   - os **lançamentos** e as **linhas citadas**.

   Cada checagem olha só a parte do escopo que pode mudar:
   - a linha do tempo, a entrada aberta, a saída e o custo de cada tocado;
   - a genealogia dos tocados e dos vizinhos;
   - a FK das linhas gravadas, a do cadastro de cada tocado, a das linhas que apontam para um tocado que fica anulado e a
     dos eventos importados que passam a valer;
   - a PROJECAO só do que o comando grava e não projeta. A projeção de um animal só depende das linhas dele; a cria ao pé
     depende das crias, e o projetor refaz a mãe junto.
4. **Checagens**: as de domínio (`AuditService.CHECAGENS_DOMINIO`: BRINCO, IDENTIFICACOES_ATIVAS, FK, ENTRADA_ABERTA,
   LINHA_DO_TEMPO — com a categoria escolhida à mão × sexo e os registros antes do nascimento ou da chegada declarada —,
   BAIXADO_SEM_POSTERIOR, PARTOS, GENEALOGIA — com o touro e a fêmea de cada registro reprodutivo na data —, PROJECAO,
   ALOCACOES, PARCELAS, FINANCEIRO, ALOCACAO_DIRETA, CUSTO_AQUISICAO, COPIAS). É a mesma função da verificação de
   integridade (seção 11), aqui no retrato de DEPOIS e no escopo. Só quando ela dá ERRO a trava roda também o retrato de
   ANTES, no mesmo escopo.
   - Cada achado tem **chaves**: o problema e o registro, sem o texto. Onde um problema pode piorar sem mudar de registro,
     há um átomo por animal, período ou unidade (mais um animal com o brinco repetido; uma entrada a mais em aberto). Sem
     chave própria, valem a checagem, o registro, o campo e a frase sem os números.
   - Achado de ERRO com uma chave que o ANTES não tinha **recusa o comando**. O problema antigo, como uma adulteração à
     mão, não bloqueia o comando que não o piora; o que o piora é recusado.
   - Ficam fora, por construção: PK (chaves novas), CONTADORES (máximo + 1 sob o lock), CELULAS (o plano é validado
     contra o esquema), STATUS_EVENTOS (a fase C refaz o status de todos os eventos lidos) e INVENTARIO (é a soma das
     entradas em aberto por animal, que ENTRADA_ABERTA e PROJECAO conferem). Os alertas (BASE_RATEIO, PENDENCIAS) não
     bloqueiam.
5. **Recusa** (`AuditService.travar`):
   - `VALIDATION` quando todo achado novo é do próprio lançamento (aponta um evento ou uma linha que ele grava; no
     brinco, o número que ele dá); senão `CONFLICT`.
   - `details[]`: `codigo = INTEGRIDADE_<CHECAGEM>`, `animal_id` e `brinco` quando é de um animal, `conflito =
     {event_id, tipo, subtipo, data, nome}` do lançamento já gravado que impede, e a mensagem com o que ficaria errado e
     como resolver, na linguagem do pecuarista (a frase do achado sem o conselho da verificação, mais `COMO_RESOLVER` da
     checagem ou o do achado).
   - A mensagem do erro: "Não dá para gravar: os dados ficariam errados. … Nada foi gravado." (com mais de um: "… em N
     pontos (veja cada um abaixo)").
   - Nada é gravado: a operação nem começa e a chave de idempotência continua livre.

6. **Avisos da trava e política de avisos em todo caminho** (teste aleatório, passada 4). A política de
   `avisos_politica` (IGNORA some, BLOQUEIA vira `VALIDATION` com o código do aviso, AVISA pede aceite) é aplicada pela
   UnitOfWork aos avisos de qualquer tratador (`AuditService.politicaDosAvisos`, lendo CONFIGURACOES se o comando não a
   leu), antes dos avisos não aceitos; aplicá-la de novo onde o serviço já a aplicou dá o mesmo. A carência
   (`CARENCIA_ATIVA`) fica como o serviço da venda a deixou (a política dela vale só na finalidade ABATE). Depois da recusa
   de integridade, o retrato de antes e o de depois dão os **avisos da trava** (`AuditService.avisosDaTrava`): hoje o
   período financeiro fechado (RN-082). Comando que cria lançamento (o do bloco importado nasce sem status e conta) ou
   cancela um que valia (ATIVO → CANCELADO), com `data_competencia` até `fin_bloqueio_ate`, pede `PERIODO_BLOQUEADO` (um
   só por comando; "O lançamento "…", que este comando cancela (e mais N), cai em …, dentro do período financeiro fechado
   (até …). Confirme com uma justificativa."), salvo quando o tratador já o pediu (o motor de eventos, com a mensagem
   dele). Com a política: BLOQUEIA recusa, IGNORA não pede. Não aceito → `NEEDS_CONFIRMATION` (nada gravado, chave livre);
   aceito sem `dados.justificativa_aviso` → `VALIDATION` `CAMPO_OBRIGATORIO` (campo `justificativa_aviso`); aceito, a
   justificativa fica em `OPERACOES.resumo_json.avisos_aceitos` = `[{codigo, justificativa}]`. O `SIMULAR` devolve esses
   avisos junto dos do tratador; desde a Fase 4, E4.7, o comando também (com um aviso do tratador pendente, os da trava vêm no
   mesmo NEEDS_CONFIRMATION: seção 59.2). O caminho que não pedia e agora pede: o desfazer da importação (seção 18).

**Caminhos sem conferência própria fechados pela trava** (achados nesta etapa; `tests/trava.integridade.test.js`):
- a correção do cadastro de referência do touro externo de um parto só de natimorto (sexo e nascimento;
  `INTEGRIDADE_GENEALOGIA`);
- a correção de cadastro da fêmea que entrou prenhe (sexo e nascimento contra o diagnóstico do rebanho inicial;
  `INTEGRIDADE_GENEALOGIA`);
- a troca do sexo de uma categoria escolhida à mão (`INTEGRIDADE_LINHA_DO_TEMPO`);
- ligar "ignorar zeros à esquerda" com 012 e 12 em dois animais (`INTEGRIDADE_BRINCO`, `INTEGRIDADE_IDENTIFICACOES_ATIVAS`);
- mudar o marco zero depois de um histórico importado (`INTEGRIDADE_COPIAS`);
- (teste aleatório, seção 36) a troca de brinco levada por correção para antes de um "brinco lançado errado", ou estornada,
  ou o brinco de criação corrigido, quando a correção de brinco passaria a trocar um número que o animal não tinha naquela
  posição (`INTEGRIDADE_LINHA_DO_TEMPO`, achado do brinco corrigido; seção 11);
- (teste aleatório) a fêmea que entra prenhe (rebanho inicial, compra, outra entrada) com o nascimento no dia da entrada ou
  depois: o diagnóstico de gestação da entrada fica antes do nascimento (`VALIDATION` `INTEGRIDADE_GENEALOGIA`).
- (teste aleatório, passada 2) o animal que volta ao rebanho dentro de um pasto desativado: o estorno da morte, da venda, do
  descarte, da baixa ou da transferência que o tirou de lá, a correção que o tira da transferência, o desfazer da
  importação (`CONFLICT` `INTEGRIDADE_LINHA_DO_TEMPO`, com a linha que o pôs no pasto; "Reative o pasto…");
- (teste aleatório, passada 2) a correção que muda a ordem das reclassificações e devolve o animal a uma categoria
  desativada (o estorno já conferia `CATEGORIA_INATIVA`; a correção não): `CONFLICT` `INTEGRIDADE_LINHA_DO_TEMPO`.

**Revisão final da Fase 2 (rodada 5): garantias que valem para todo caminho.**
- **Fonte quebrada à mão** (`AuditService`, `fonte`): os achados de COPIAS e FILHAS_SEM_PAI e os do financeiro marcados
  `fonte` (lançamento com efeito de caixa sem parcela, parcela CANCELADA sem as do desdobramento, dedução retida sem
  recebimento) dizem que a fonte da reconstrução está quebrada. A trava só vê os de ERRO das checagens de domínio (COPIAS e
  os do financeiro); FILHAS_SEM_PAI é alerta e fica fora dela, e só impede o reparo na verificação (seção 11). Quando a
  trava os vê no escopo, o comando que lança para o
  que eles citam (o animal, os animais do evento, o lançamento; também os eventos importados que a conclusão faz valer) e
  regravaria a projeção dele é recusado com `CONFLICT` `INTEGRIDADE_<CHECAGEM>` e a mensagem "a planilha tem dados
  apagados ou mexidos à mão … Restaure o backup ou investigue a edição manual antes"; o que só o alcança pela
  reconstrução (conclusão ou desfazer de importação, parâmetro) segue com esse registro em **quarentena**: `travar`
  devolve `refazer_sem` = as chaves `ABA\u0000id`, a UnitOfWork refaz o retrato sem essas projeções (`retratoDepois_(…,
  quarentena)`), roda a trava de novo (até 3 voltas; a quarentena só cresce) e a fase C não as grava. A volta que devolve
  `refazer_sem` não confere os achados novos: quem os confere é a volta seguinte, sobre o retrato refeito. A vaca morta
  sem a linha da morte continua morta.
  O escopo da COPIAS inclui a fonte dos animais tocados (`esc.fonte`: os eventos das linhas e dos detalhes deles).
- **Ensaio da importação** (`ImportService.travarNoEnsaio_`): cada evento planejado na validação e no bloco passa pela
  trava, sobre um retrato bifurcado do ensaio (antes = o ensaio até o evento anterior; depois = com o evento valendo e os
  animais reprojetados), com as mesmas sementes, escopo e quarentena; a recusa vira motivo da linha (`INTEGRIDADE_*`).
  Assim, o que só a trava recusa aparece na validação, nunca numa conclusão impossível. `AuditService.propriosDoLote(lote)`
  (o que o lote grava) serve à UnitOfWork e ao ensaio.
- **Cria em dobro** (GENEALOGIA, `conferirCriaEmDobro_`): a cria de um parto e outro filho da mesma mãe, com o mesmo
  nascimento, que não veio de parto (o bezerro da fotografia, da compra ou da outra entrada) são o mesmo animal duas
  vezes; um achado por par, no escopo pelas mães. O motor tem a conferência própria (`CRIA_JA_NO_CADASTRO`, a seguir).
- **Propriedade desativada** (LINHA_DO_TEMPO): animal no rebanho em pasto ativo de propriedade desativada, com a linha que
  o pôs lá; `PastureService` não reativa pasto em propriedade desativada (`PROPRIEDADE_INATIVA`).
- **Frases da trava**: GENEALOGIA, PARTOS e o "brinco lançado errado" têm `oque` no condicional ("teria como pai Touro de
  sêmen (A-000001), que passaria a ser fêmea"); o animal de referência aparece pelo nome; o conselho do brinco corrigido
  serve a qualquer identificação ("dê a esta identificação uma data depois da correção"); a categoria manual × sexo
  manda estornar ou corrigir a reclassificação (voltar à automática não a tira do histórico).

**Desempenho** (`npm run trava:medir`; base de demonstração do TestRunner, 391 comandos; CPU do Node sobre a planilha
falsa; mediana de três execuções alternadas com a cópia do projeto de antes da trava):
- sem a trava: 16.757 ms, 42,9 ms por comando (p50 42,2, p95 70,2);
- com a trava: 19.462 ms, 49,8 ms por comando (p50 48,4, p95 85,2);
- **+16 %** (entre +6 % e +22 % nos três pares), com cerca de 1,8 s dentro de `AuditService.travar` e o resto no retrato;
- no relatório da convergência (16/11), contra a mesma cópia de antes da trava (commit `0cb6b07`), mediana de três pares
  alternados: 17.168 → 20.779 ms, 43,9 → 53,1 ms por comando, **+21 %** (os pares entre +20 % e +21 %), com 2.340 ms
  dentro de `AuditService.travar`. A diferença inclui as outras mudanças da convergência: as regras que entraram depois
  na verificação e o escopo maior da COPIAS.

A primeira versão, com as checagens de cada animal também nos vizinhos e a memória inteira refeita a cada mudança no
retrato, ficava entre +24 % e +28 %. O escopo foi restringido pelo papel de cada checagem, e a trava nunca desliga. A
leitura das abas no Google Sheets não entra na medida: o comando de evento já lê todas as abas que a trava confere, e só
a correção de categoria e de parâmetro e o cadastro de animal de referência passam a ler mais.

## 11. `AuditService` (parte 1, puro)

| Função | Contrato |
|---|---|
| `linhas(ctx, {op_id, usuario, timestamp}, mudancas) → [linha de AUDITORIA]` | `mudanca = {entidade, entity_id, acao, campo, valor_anterior, valor_novo, justificativa}` com valores na forma da LÓGICA; viram texto no formato de célula do tipo. `ALTERAR` só em coluna `[cad]`, `CONTROLE` só em `[ctl]`, `CRIAR` em qualquer uma; a chave nunca muda; `RECUPERACAO`/`MANUTENCAO` sem campo (`valor_novo` = descrição; entidade `SISTEMA` sem registro). Fora disso → `INTERNAL` |
| `alteracao(tx, aba, id, campos, justificativa?) → n` | Compara com o registro vigente e põe no plano uma mudança por campo que REALMENTE muda (marca `[ctl]` → CONTROLE; senão ALTERAR). Registro inexistente → `NOT_FOUND`. 6º argumento `{externo: true}`: sexo e nascimento do cadastro de referência de um animal EXTERNO (`ATRIBUTOS_EXTERNO`), aceitos só se o registro está EXTERNO (senão `INTERNAL`) |
| `criacao(tx, aba, id, campos, justificativa?) → n` | CRIAR, uma mudança por campo preenchido; a chave nasce no plano e fica em `entity_id`; a linha do cadastro é anexada só na fase C, se a chave ainda não existir |
| `refazer(repo, io, op, linhasDaOperacao) → {atualizar, criar, semAlvo}` | O que a fase C aplica (idempotente; `updated_at`/`created_at` = `op.started_at`). Usado pela UnitOfWork |
| `listar(tx, {entidade, entity_id, op_id, acao, de, ate}?) → [linhas]` | Trilha só de operações CONFIRMADAS, da mais recente para a mais antiga (cópias). A consulta declara `AuditService.LEITURAS` |
| `linhaErro(ctx, {contexto, codigo, mensagem, erro, op_id}) → linha de ERROS_LOG` | Mensagem até 2.000 caracteres; pilha resumida (6 linhas) quando há `erro` |
| `trilha(tx, filtros)` | A trilha COMPLETA (03a, seção 5.2; 05, seção 2.16): EVENTOS + AJUSTES + AUDITORIA, só de operações confirmadas (eventos anulados entram, com `status` e `vigente`), da mais recente para a mais antiga (instante; no empate EVENTO, AJUSTE, AUDITORIA). Item = a forma da linha de AUDITORIA (`audit_id` só nas de AUDITORIA) + `origem` (EVENTO \| AJUSTE \| AUDITORIA), `id`, `event_id`; nos de evento e de ajuste também `event_type`, `event_subtype` (no ajuste, o `tipo_ajuste`), `event_date`, `registration_date`, `reversal_of_event_id`, `status`, `vigente`, `descricao` ("Estorno de: Transferir de pasto de 10/04/2026"). Ações: REGISTRAR, CORRIGIR (substituto), ESTORNAR (o evento; `justificativa` = a do payload; na baixa por divergência sem correção, o `motivo_ajuste`), AJUSTAR (cada linha de AJUSTES: campo, anterior, novo, justificativa); as de AUDITORIA como estão. Filtros: `entidade` (EVENTOS = só eventos; ANIMAIS com `entity_id` = também os eventos do animal), `entity_id` (registro: de um animal traz os eventos dele e os estornos e correções desses eventos; de um evento, ele, quem o anulou e os ajustes dele), `op_id` (operação), `acao`, `origem`, `de`/`ate` (período: data `yyyy-MM-dd` comparada pela data do instante no fuso da fazenda, ou instante ISO). Período inválido ou origem desconhecida → `VALIDATION`. Precisa de `tx.cru` (`LEITURAS_TRILHA` = AUDITORIA, EVENTOS, EVENTO_ANIMAIS, AJUSTES) |
| `consultaListar(filtros)` / `listarAuditoria(ctx, filtros)` | Rota `auditoria.listar`: a `trilha` (acesso cru) com os filtros dela + `pagina`, `por_pagina` (padrão 50, teto 500) → `{total, pagina, por_pagina, itens}`. `listar(tx, ...)` continua sendo só a trilha de AUDITORIA (o registro de refazer) |

**Parte 2 — verificação de integridade (06, seção 9).** `verificarIntegridade(ctx) → {dados: relatório, dataVersion}`
(rota `sistema.integridade`; fim do setup; gatilho semanal): lê os cabeçalhos e a localidade pela porta e entra por
`UnitOfWork.exclusivo` (lock e recuperação ANTES de conferir) com acesso cru a todas as abas existentes. Com aba
ausente, só a estrutura é conferida (as demais checagens ficam `NAO_EXECUTADA`). Relatório: `{gerado_em, banco,
data_version, ok (nenhum ERRO), erros, alertas, reparavel, abas_ausentes, checagens: [{codigo, rotulo, severidade,
situacao (OK|ERRO|ALERTA|NAO_EXECUTADA), achados, correcao, reparo}], achados: [{checagem, severidade, tabela, id,
linha, campo, mensagem, reparo}] (até 300), truncado, duracao_ms}` (`duracao_ms` = leitura, recuperação e conferência
pelo relógio do contexto; a tela de sistema mostra). As checagens de domínio (`AuditService.CHECAGENS_DOMINIO`: BRINCO,
IDENTIFICACOES_ATIVAS, FK, ENTRADA_ABERTA, LINHA_DO_TEMPO, BAIXADO_SEM_POSTERIOR, PARTOS, GENEALOGIA, PROJECAO, ALOCACOES,
PARCELAS, FINANCEIRO, ALOCACAO_DIRETA, CUSTO_AQUISICAO, COPIAS) são UMA função sobre um retrato (tx com acesso cru) e um
escopo opcional — a verificação a roda sobre tudo, e a trava de integridade dos comandos (seção 10.5) sobre o retrato de
antes e o de depois, no escopo afetado; a PROJECAO usa a porta de projeções dada (na verificação, `Timeline.porta()`). As
demais (estrutura, células, chaves, contadores, operações, status dos eventos, inventário, pendências, base de rateio) são
só da verificação. As 26 checagens (`AuditService.CHECAGENS`, na ordem do relatório): `PK`, `BRINCO`,
`IDENTIFICACOES_ATIVAS` (Fase 2: nenhum BRINCO com `data_fim` vazio repetido entre as linhas vigentes, com a normalização
da unicidade de brinco; a retirada e o brinco trocado ficam fechados; revisão 3: nem o mesmo número em dois animais ao mesmo
tempo — períodos `[data_inicio, data_fim)` que se cruzam, fora o número corrigido por IDENTIFICACAO_INCORRETA), `FK`
(linhas vigentes; alvo inexistente ou animal ANULADO; ANEXOS pela entidade; ERROS_LOG só alerta), `ENTRADA_ABERTA`
(ATIVO ⇔ soma dos efeitos = 1), `LINHA_DO_TEMPO` (`Timeline.validar` sobre o histórico inteiro de cada animal, com a
ordem das identificações e das marcações: `Timeline.validarIdentificacoes`/`validarMarcacoes`; revisão 4: a chegada
declarada no rebanho inicial não fica antes do nascimento, e a categoria escolhida à mão de cada reclassificação vigente
serve ao sexo do animal pela reconstrução; teste aleatório, seção 36: o "brinco lançado errado" — AJUSTES IDENTIFICACAO_INCORRETA —
troca o número que estava em uso na posição dele, pela data, pela posição na cadeia de substituição e pela sequência, um
achado por ajuste, "Estorne antes a correção do brinco lançado errado, ou deixe a troca de brinco depois dela"; teste aleatório,
passada 2: o animal no rebanho não fica dentro de pasto desativado — 03a, seção 2.1 —, com a linha que o pôs lá como o
lançamento que impede, e o animal reclassificado à mão não fica em categoria desativada, com a última reclassificação
para ela; um achado por animal, "Reative o pasto…"/"Reative a categoria…"), `BAIXADO_SEM_POSTERIOR`
(Fase 2: na ordem canônica, linha vigente que não seja correção de cadastro depois de uma saída e antes da volta — depois
da morte, qualquer uma, volta inclusive —, e detalhe com data de IDENTIFICACOES, PESAGENS ou REPRODUCAO que cita o animal
fora do rebanho num evento em que ele não tem linha; um achado por evento, "Estorne um dos dois"), `PARTOS` (Fase 2: cada
NASCIMENTO vigente com uma linha MATRIZ — fêmea nascida antes do parto, pela reconstrução —, exatamente um REPRODUCAO
PARTO na mãe com `data_parto` = data do evento, `qtd_nascidos_vivos` = linhas CRIA e ao menos uma cria; cada CRIA com
`mae_id`, `data_nascimento`, `origem` NASCIDO e `pai_id` = touro do parto nos atributos da criação e também no cadastro
reconstruído (a projeção, com as correções vigentes: correção só na cria ou edição à mão; o pai só quando o parto o
informa); PARTO de evento que não é nascimento vigente), `GENEALOGIA` (revisão 2: de cada animal que vale, a mãe é fêmea,
o pai é macho, os dois nasceram antes dele e nenhum é ancestral dele mesmo — um achado por ciclo; RN-008 a RN-010; revisão 3:
o touro de cada REPRODUCAO vigente — o pai do parto, mesmo só de natimorto — é macho e nasceu antes do registro, RN-060; trava
de integridade: a fêmea de cada REPRODUCAO vigente que não é parto — o diagnóstico de gestação do rebanho inicial, da compra e
da outra entrada — é fêmea e nasceu antes do registro; a do parto é conferida em PARTOS),
`PROJECAO` e `STATUS_EVENTOS` (reparo `RECONSTRUIR`; a reconstrução cobre todo campo de projeção do
esquema, menos `PRODUTOS.estoque_atual`, da Fase 3, e `EVENTOS.confirmed_at`, instante da fase C), `INVENTARIO`
(total e por pasto, hoje), `ALOCACOES`, `PARCELAS`, `FINANCEIRO`, `ALOCACAO_DIRETA` (reparo) e `CUSTO_AQUISICAO` (Fase 2,
reparo) — as invariantes de 03b, seção 14, pela conferência do próprio `FinancialService.conferir` (seção 26), uma
checagem por invariante: 7, 8, 9, 10, 11 e 13 → `ALOCACOES`; 3 → `PARCELAS`; 12 → `ALOCACAO_DIRETA` e 18 →
`CUSTO_AQUISICAO`, que juntam a diferença da reconstrução em `FINANCEIRO.animal_id` e em `ANIMAIS.custo_aquisicao`/`custo_aquisicao_origem`
(um achado por registro); 6 é a projeção de FINANCEIRO e fica só em `PROJECAO`; as demais (1, 2, 4, 5, 14 a 17, 19 e 20)
→ `FINANCEIRO` (revisão 3: toda COMPRA e VENDA vigente com exatamente uma linha de COMPRAS/VENDAS, invariante 15; a dedução
retida pelo comprador vencendo num recebimento da venda, 16) —, `BASE_RATEIO` (alerta; todo critério de escopo EVENTO que a
linha do evento permite recalcular: VALOR_INDIVIDUAL pelo valor do animal, DIRETO pelo valor do lançamento, PESO_VIVO pelo
peso do evento, PESO_CARCACA pela carcaça, CABECAS = 1; revisão 4: a base estimada da venda só com o peso do lote — a
última pesagem individual até a data da venda, escalada para `VENDAS.peso_vivo_total_kg` com 4 casas, pela mesma conta da
gravação, `FinancialService.basesEstimadas` e `Timeline.ultimaPesagem` — também é refeita: diferente → "o rateio está
desatualizado"; sem a pesagem de algum animal até a data → "não pode mais ser refeita"; nunca recalcula em silêncio), `COPIAS`
(data de PESAGENS, REPRODUCAO e IDENTIFICACOES = data do evento; e o tipo da linha de detalhe = o do evento (06, seção 9;
03a, SUBTIPO_EVENTO): `AJUSTES.tipo_ajuste` = subtipo, `BAIXAS.tipo` = MORTE/DESCARTE ou DIVERGENCIA_CONTAGEM,
`REPRODUCAO.tipo_evento` = PARTO no nascimento, DIAGNOSTICO_GESTACAO nas entradas, o subtipo na reprodução; revisão 3: o
detalhe que o tipo grava existe — uma BAIXAS por animal na morte, no descarte e na baixa por divergência, ao menos um AJUSTES
por animal nas correções, uma IDENTIFICACOES por animal na identificação; revisão 4, a fonte de cada evento vigente: o
evento tem as linhas dos animais (EVENTO_ANIMAIS) que o tipo grava, cada uma com o papel e o efeito do tipo — entradas +1,
saídas e baixa na contagem −1, os demais 0, todas 0 no registro anterior ao marco zero; no parto, MATRIZ 0 e CRIA +1, e o
papel que falta é da checagem PARTOS —, o movimento (transferência, correção de localização) com o pasto de destino,
`pre_marco_zero` = (data antes do marco zero) e as linhas de BAIXAS, AJUSTES e IDENTIFICACOES só de animal que tem linha no
evento; Fase 3, E3.1 (`conferirPesagens_`): `PESAGENS.tipo` da PESAGEM é um dos momentos (ROTINA, ENTRADA, DESMAMA,
VENDA), o mesmo em todas as linhas do lançamento, e o das outras é o do evento (NASCIMENTO, COMPRA, VENDA, ENTRADA_INICIAL
→ ENTRADA, DESMAMA); uma PESAGENS por animal da PESAGEM (detalhe obrigatório), peso na faixa (> 0 e ≤ `PESO_MAX_KG`) e uma
pesagem por animal em qualquer lançamento; na PESAGEM, o peso igual ao da linha do animal (EVENTO_ANIMAIS), MEDIA_LOTE só
com o peso total e as cabeças no payload e, por lote, cada animal com a média = total ÷ cabeças (1 casa) e as cabeças = as
linhas; a data dentro da permanência é da LINHA_DO_TEMPO, como todo fato; Fase 3, E3.2 e E3.3 (`conferirInsumos_`, seção
39): SANIDADE (data = data do evento, procedimento do subtipo, detalhe obrigatório) com o mesmo produto, nome e protocolo
em todas as linhas, a DOENCA sem produto nem dose, a dose pelo modo do payload, a unidade do produto, `data_fim_carencia` =
aplicação + período, a cópia `custo` = Σ das alocações do animal, a saída = a quantidade do payload e o consumo =
quantidade × custo unitário em centavos; ESTOQUE sem linha de animal, a ENTRADA com um lançamento COMPRA_INSUMOS com o
produto e a quantidade (embalagens × quantidade por embalagem) e no máximo um movimento igual a ele, o AJUSTE sem lançamento
e com um movimento ≠ 0 (negativo na perda e no vencimento); nenhum outro tipo tem movimento nem lançamento com produto: o reparo (RECONSTRUIR) refaria a
situação a partir do dado quebrado, então o achado continua depois dele, com "Restaure o backup ou investigue a edição
manual"), `CELULAS` (COERCIDA = alerta; ERRO = erro),
`OPERACOES_ORFAS`, `FILHAS_SEM_PAI` (alerta: linha cujo evento, operação, importação, rateio ou lançamento não existe),
`CABECALHOS` (aba ou coluna ausente e coluna de SCHEMA_META sumida = erro; coluna do dono = alerta), `FUSO_LOCALE`,
`CONTADORES` (`event_seq` e `codigo_interno` repetidos), `PENDENCIAS` (alerta: ativo sem pasto, sem brinco ou sem
categoria). Revisão final: o relatório traz `reparo_impedido` (texto ou `null`): com um ERRO que tem reparo e algum
achado da fonte quebrada (de COPIAS, de FILHAS_SEM_PAI, que é alerta, ou do financeiro marcado `fonte`: lançamento com efeito de caixa — fora o consumo de insumo, o
saldo de abertura e o evento anterior ao marco zero — sem parcela; parcela CANCELADA sem as do desdobramento; dedução
descontada pelo comprador sem recebimento da venda), `reparavel` é `false`, a tela de sistema mostra o motivo e
`repararIntegridade` recusa com `CONFLICT` (o reparo refaria a situação a partir do dado quebrado). GENEALOGIA também
acusa a cria em dobro; LINHA_DO_TEMPO, o animal em propriedade desativada.
`repararIntegridade(ctx, justificativa?) → {recuperacao, integridade}`: o reparo oferecido —
`UnitOfWork.recoverAll` (status dos eventos e todas as projeções), AUDITORIA `MANUTENCAO` e nova verificação; fato
adulterado (lançamento, parcela, cabeçalho de compra, detalhe) continua acusado: só se corrige pelo sistema (RN-112). Erros:
LOCKED, CONFIG. Testes: `tests/integrity.test.js` (Fase 1), `tests/trava.integridade.test.js` (a trava, seção 10.5) e `tests/integrity.fase2.test.js` (cada checagem da Fase 2
disparada por adulteração à mão, cada campo de projeção do esquema, reparo, e o tempo sobre a base de demonstração:
cerca de 55 ms no fake para 317 animais, 34 eventos, 367 linhas de EVENTO_ANIMAIS e 380 alocações — só CPU do Node; a
leitura real das abas no Sheets não entra nessa medida).

Trava de integridade (seção 10.5), a mesma função das checagens de domínio: `CHECAGENS_DOMINIO`; `leiturasTrava()` (as abas
que ela lê quando o comando toca animal, evento, lançamento ou parâmetro); `sementesDaTrava(lote, mudancas, derivados) →
{animais, eventos, lancamentos, importacoes, categorias, contas, parcelas, linhas, tudo, dominio}` (puro, pelo plano);
`travar({antes, depois, sementes, lote, projecoes, derivados, projetor, proprios}) → {escopo, achados_depois,
achados_antes}` ou a recusa `VALIDATION`/`CONFLICT` com `INTEGRIDADE_<CHECAGEM>`. Só a `UnitOfWork` chama `travar`.

## 12. `EventCatalog` (puro, só dados)

Definição declarativa dos eventos (04, seção 7). Os 21 tipos estão no catálogo com `fase`; só passam pelo motor os
entregues na fase corrente E com campos (`FASE_ATUAL = 5`, desde a etapa BASE da Fase 5 — seção 71, sem tipo novo; era 4 desde a etapa BASE da Fase 4 — seção 55; era 3 desde a etapa BASE da Fase 3; os tipos dela ficam inativos
até terem campos — desde a E3.1, PESAGEM é ativa; desde a E3.2 e a E3.3, SANIDADE e ESTOQUE; REPRODUCAO, DESMAMA, CASTRACAO
e OCORRENCIA seguem inativos; desde a E4.1, LANCAMENTO_FINANCEIRO, seção 56): ENTRADA_INICIAL, OUTRA_ENTRADA, NASCIMENTO, COMPRA, VENDA, PESAGEM, SANIDADE (VACINACAO,
VERMIFUGACAO, MEDICACAO, TRATAMENTO, EXAME, DOENCA), ESTOQUE (ENTRADA, AJUSTE),
TRANSFERENCIA, MORTE, DESCARTE, IDENTIFICACAO (PRIMEIRA_IDENTIFICACAO, SUBSTITUICAO, REMOCAO), MARCACAO (DESCARTE,
NAO_LOCALIZADO), AJUSTE_INVENTARIO (CORRECAO_CADASTRO, IDENTIFICACAO_INCORRETA, CORRECAO_LOCALIZACAO, RECLASSIFICACAO,
DIVERGENCIA_CONTAGEM) e ESTORNO (subtipo só é ativo com `campos_animal`; os da fase 2 não aparecem em `serializar(1)`).
Subtipo pode ter campos de cabeçalho próprios em `subtipos[S].campos` (`camposEvento(tipo, subtipo)` junta os do tipo e
os do subtipo; a tela desenha os dois, seção 34) e `critico: true` (a operação crítica é a do subtipo: DIVERGENCIA_CONTAGEM,
a baixa por divergência de 08, 4.6). Vocabulário fechado de 04
mais quatro atributos de campo: `opcoes` (enum fechado), `lista` (lista aberta de LISTAS), `casas` (decimais) e
`naturezas` (em `ref:PLANO_CONTAS`: as naturezas de conta aceitas, para a tela filtrar as contas). No tipo, os campos de cabeçalho
ficam em `campos`, os por animal em `campos_animal` (ou em `subtipos[S].campos_animal`) e os de grupo repetível em
`grupos_repetiveis[g]` (NASCIMENTO: `crias`). `filtro_elegiveis` aceita `situacao`, `pasto: '$campo'` e `sexo`.
`aceita_historico: true` no resumo do tipo (só NASCIMENTO): o formulário aceita data anterior ao marco zero como registro
histórico (04, seção 6). O motor (`cabecalho_`) e a tela (nota da data, revisão e resultado do parto) leem esse atributo:
uma regra só. Nos demais tipos, data antes do marco zero → `ANTES_DO_MARCO_ZERO` (salvo importação e correção de registro
que já é histórico). `desconto_comercial` da VENDA aceita 0,00 (03b, 4.2: ≥ 0).

Tipos desta etapa (cabeçalho · por animal):
- PESAGEM (Fase 3, E3.1; `VARIOS`, ATIVO na data; `modo_entrada: CURRAL`; LOCAL; `frequente`; não crítico; lê também o
  que o financeiro lê): `event_date (padrão hoje), tipo_pesagem* (MOMENTOS_PESAGEM: ROTINA padrão, ENTRADA, DESMAMA,
  VENDA — NASCIMENTO e COMPRA são do parto e da compra), metodo_pesagem* (METODOS_PESAGEM: BALANCA padrão, FITA,
  ESTIMATIVA_VISUAL; MEDIA_LOTE só pelo lote), jejum (bool, padrão não; vai para o payload), peso_total_lote_kg (decimal,
  1 casa: a balança do lote inteiro), qtd_cabecas_lote (inteiro 1 a 1.000; visível e obrigatório com o peso total),
  property_id, responsible, notes` · `animal_id*, peso (0,1 a `PESO_MAX_KG` = 2.000, 1 casa; obrigatório na individual,
  proibido no lote), observacoes`. O módulo PESAGENS (fase 3, `tela: 'Weights'`, `sob_demanda`, `rotas: ['pesagens']`,
  ordem 5) fica no menu.
- SANIDADE (Fase 3, E3.3; `VARIOS`, ATIVO na data; `modo_entrada: FORM`; revisão SERVIDOR; `frequente`; não crítico; lê
  também o financeiro e os insumos, `LEITURAS_INSUMOS` = PRODUTOS, MOVIMENTOS_ESTOQUE, SANIDADE, PROTOCOLOS_SANITARIOS): o
  tipo não tem campos próprios; cada subtipo traz a lista inteira (`camposSanidade_`, `camposAnimalSanidade_`): `event_date*
  (padrão hoje), protocol_id, produto_id, nome_produto (sem cadastro), fabricante, lote, validade, modo_dose (MODOS_DOSE:
  POR_CABECA, POR_PESO, TOTAL), dose_referencia (4 casas; visível por cabeça e por peso), unidade_dose (só sem cadastro),
  quantidade_consumida_total (4 casas; obrigatória no TOTAL), via_aplicacao (LISTAS.VIA_APLICACAO), periodo_carencia_dias
  (0 a 3.650), data_proxima_aplicacao, veterinario, custo_valor + custo_conta_id (CUSTEIO; obrigatória com o valor),
  custo_partner_id, custo_vencimento, custo_parcelas_qtd (1 a 120), custo_forma_pagamento, custo_documento,
  custo_descricao, property_id, responsible, notes`; `motivo` (obrigatório no TRATAMENTO, opcional na MEDICACAO);
  `diagnostico*` (EXAME e DOENCA). A DOENCA não tem produto, dose, carência nem próxima. Por animal: `animal_id*, dose (4
  casas; não na DOENCA), resultado_exame (EXAME), observacoes`. O módulo SANIDADE (fase 3, `tela: 'Health'`,
  `sob_demanda`, `rotas: ['sanidade']`, ordem 6) fica no menu.
- ESTOQUE (Fase 3, E3.2; `NENHUM` animal; FORM; revisão SERVIDOR; não frequente; grupo Financeiro): ENTRADA `event_date*,
  product_id*, qtd_apresentacao (embalagens), quantidade (na unidade do produto; vazia = embalagens × quantidade por
  embalagem), valor* (dinheiro ≥ 0,01), partner_id, lote, validade, documento, vencimento, parcelas_qtd, forma_pagamento`;
  AJUSTE `event_date*, product_id*, motivo_ajuste* (MOTIVOS_AJUSTE_ESTOQUE: CONTAGEM, PERDA, VENCIMENTO), saldo_contado (≥ 0;
  visível e obrigatório na contagem), quantidade (> 0; visível e obrigatória na perda e no vencimento), lote, validade`.
  O tipo sem animais com subtipos de campos (só `campos`) está pronto (`subtipoPronto_`).
- NASCIMENTO (`selecao_animais: UM` = a matriz, fêmea ativa; revisão LOCAL): `event_date, pasto_destino_id (vazio = o
  da mãe no dia), pai_id, pai_confianca (obrigatória com pai), tipo_parto (LISTAS.TIPO_PARTO), property_id,
  responsible, notes` · crias: `situacao_nascimento (VIVO|NATIMORTO), sexo, brinco, nome, raca (vazio = a da mãe),
  peso, metodo_pesagem, observacoes` (só `situacao_nascimento` vale para natimorto).
- TRANSFERENCIA (`VARIOS`, ATIVO no pasto de origem; LOCAL): `event_date, pasto_origem_id, pasto_destino_id,
  gta_numero, property_id, responsible, notes` · nenhum campo por animal.
- MORTE (`VARIOS`, ATIVO; LOCAL; crítico): `event_date, causa (LISTAS.CAUSA_MORTE), diagnostico, custo_valor
  (dinheiro, opcional), custo_conta_id (ref:PLANO_CONTAS, naturezas CUSTEIO; obrigatória com valor), custo_partner_id,
  custo_vencimento (vazio = à vista), custo_forma_pagamento, custo_documento, custo_descricao, property_id, responsible,
  notes` · `observacoes`. A tela revisa pelo servidor quando há custo.
- DESCARTE (`VARIOS`, ATIVO; LOCAL; crítico): `event_date, destino (LISTAS.DESTINO_DESCARTE: consumo próprio, doação,
  permuta, sacrifício), motivo (LISTAS.MOTIVO_DESCARTE), receita_valor, receita_partner_id, receita_vencimento,
  receita_forma_pagamento, receita_documento, receita_descricao, property_id, responsible, notes` · `observacoes`. Sem
  `event_subtype` (03b, seção 2.4).
- IDENTIFICACAO (`VARIOS`, ATIVO; `modo_entrada: CURRAL`; LOCAL): `event_date, tipo_identificacao (BRINCO padrão, RFID,
  SISBOV, TATUAGEM, OUTRO, BRINCO_ORIGEM — este só na retirada), property_id, responsible, notes` · PRIMEIRA_IDENTIFICACAO:
  `animal_id*, codigo*, observacoes`; SUBSTITUICAO: `animal_id*, codigo*, motivo* (LISTAS.MOTIVO_IDENTIFICACAO),
  observacoes`; REMOCAO: `animal_id*, motivo*, observacoes`. `TIPOS_IDENTIFICACAO` = a lista do campo.
- MARCACAO (`VARIOS`, ATIVO; LOCAL): `event_date, acao* (MARCAR | DESMARCAR; vai para o payload), property_id, responsible,
  notes`; o subtipo DESCARTE tem ainda o campo de cabeçalho `motivo_descarte` (LISTAS.MOTIVO_DESCARTE, só com MARCAR) ·
  `animal_id*, observacoes`.
- AJUSTE_INVENTARIO, subtipos da Fase 2: RECLASSIFICACAO `animal_id*, categoria_manual_id (ref:CATEGORIAS; vazio = volta à
  automática)`; DIVERGENCIA_CONTAGEM `animal_id*, observacoes (em que contagem faltou; vazio = a justificativa)`.
- COMPRA (`NOVOS`, aceita também animal já cadastrado fora do rebanho; SERVIDOR; crítico; `filtro_elegiveis.situacao`
  VENDIDO, DESCARTADO, BAIXADO_AJUSTE, HISTORICO): `event_date, partner_id (fornecedor, obrigatório), finalidade
  (LISTAS.FINALIDADE_NEGOCIO), modalidade (CABECA|KG_VIVO|ARROBA|LOTE), base_peso (só ARROBA: VIVO|CARCACA),
  rendimento_carcaca_pct e rendimento_tipo (NEGOCIADO|ESTIMADO; só base VIVO), preco_unitario (centavos por cabeça, kg ou
  @; obrigatório em KG_VIVO e ARROBA), peso_total_kg (vazio = soma dos pesos), valor_animais (obrigatório: vale a nota),
  criterio_rateio (só LOTE: CABECAS|PESO_VIVO|PESO_CARCACA|VALOR_INDIVIDUAL|MANUAL), justificativa_rateio (MANUAL),
  pasto_destino_id (obrigatório: o do lote), gta_numero, nota_fiscal, condicoes (→ COMPRAS.observacoes), property_id,
  responsible, notes` · `animal_id (volta ao rebanho), brinco, brinco_origem, nome, sexo, raca, data_nascimento |
  idade_meses, data_nascimento_confianca, castrado, reprodutor, partos_previos, situacao_reprodutiva, data_prevista_parto,
  pasto_destino_id (vazio = o do lote), peso, metodo_pesagem (vazio = BALANCA), peso_carcaca_kg, valor_individual,
  base_manual, outras_identificacoes, observacoes` · grupos `parcelas: [data_vencimento*, valor (vazio = divisão igual
  do que falta), forma_pagamento (LISTAS.FORMA_PAGAMENTO), documento]` e `custos: [tipo* (FRETE|OUTRO), valor*,
  partner_id, data_vencimento (vazio = à vista), forma_pagamento, documento, descricao]`.
- VENDA (`VARIOS`, ATIVO na data, `filtro_elegiveis.pasto: '$pasto_origem_id'`; SERVIDOR; crítico; lê também SANIDADE):
  `event_date, partner_id (comprador, obrigatório), finalidade (LISTAS.FINALIDADE_NEGOCIO, obrigatória: ABATE decide a
  carência), pasto_origem_id (opcional: filtra o seletor e confere a origem de cada animal), modalidade, base_peso (só
  ARROBA), rendimento_carcaca_pct (padrão `CONFIGURACOES.rendimento_carcaca_padrao_pct`) e rendimento_tipo (só base VIVO),
  preco_unitario, peso_vivo_total_kg (vazio = soma), peso_carcaca_total_kg (só base CARCACA: o total do romaneio; vazio =
  soma), valor_bruto (obrigatório: vale a nota ou o romaneio), desconto_comercial, criterio_rateio (só LOTE),
  justificativa_rateio (MANUAL), gta_numero, nota_fiscal, condicoes (→ VENDAS.observacoes), property_id, responsible,
  notes` · `peso (vivo; vira PESAGENS VENDA), metodo_pesagem (vazio = BALANCA), peso_carcaca_kg, valor_individual,
  base_manual, motivo_saida (LISTAS.MOTIVO_DESCARTE: vendido como descarte), observacoes` · grupos `parcelas` (as do
  recebimento, como na compra) e `deducoes: [tipo* (LISTAS.TIPO_DEDUCAO_VENDA), valor*, retida_pelo_comprador (bool),
  partner_id (vazio na retida = o comprador), data_vencimento (vazio = à vista; na retida, o primeiro recebimento),
  forma_pagamento, documento, descricao]`. O preço por animal (`EVENTO_ANIMAIS.preco_unitario`) não é campo: na venda por
  cabeça o preço de cada animal é o `valor_individual`.

| Função | Contrato |
|---|---|
| `nomes()`, `existe(tipo)` | Os 21 tipos |
| `nomeEvento(tipo, subtipo?)` | O lançamento como substantivo com artigo, para o meio da frase ("a transferência", "a marcação para descarte", "o rebanho inicial"; por subtipo quando ele diz mais que o tipo); tipo desconhecido → "o lançamento". O rótulo do tipo é um verbo ("Comprar animais") e não serve no meio da frase |
| `tipo(nome)` | Resumo + definição (`rotulo, grupo_ui, ordem, fase, frequente, selecao_animais, filtro_elegiveis, modo_entrada, revisao, critico, reads, campos, campos_animal, componentes, grupos_repetiveis, subtipos`). Tipo inexistente → `INTERNAL` |
| `ativo(tipo, subtipo?, fase?)` | Entregue na fase (padrão: a corrente) e com campos; tipo com subtipos exige subtipo ativo |
| `tiposAtivos(fase?)`, `modulosAtivos(fase?)` | Listas por fase. Módulos: os 10 itens do menu (§15) + IMPORTACAO (`menu: false`), cada um com `fase`. Como o tipo só fica ativo com campos, o módulo só fica ativo com a tela entregue: `modulosAtivos` traz os da fase que têm `tela` (o arquivo HTML da tela). `sob_demanda: true` (a importação; os das Fases 3 a 5, quando entregues): a tela não entra na página inicial e vai ao aparelho pela rota `sistema.tela` (seções 19 e 37), com `rotas` = as raízes de rota dela (o primeiro trecho, ex.: `['importar']`). No começo da Fase 3, Pesagens, Sanidade e Reprodução são da fase mas sem tela: fora do menu e de `modulosAtivos`; Pesagens entrou na E3.1 e Sanidade na E3.2 e E3.3 |
| `modulos()`, `modulo(id)` | Todos os módulos do desenho (entregues ou não) e um pelo id (`null` se não existe): rótulo, ordem, fase, menu, tela. Para a mensagem de módulo não entregue (a ficha, a rota da tela) |
| `subtipos(tipo)` | Códigos dos subtipos do tipo, na ordem do catálogo, ativos ou não (`[]` em tipo sem subtipos ou desconhecido) |
| `camposEvento(tipo, subtipo?)`, `camposAnimal(tipo, subtipo?)`, `camposGrupo(tipo, grupo)`, `leituras(tipo)` | Definições e abas que o comando lê (o motor lê também BAIXAS); `camposEvento` com subtipo acrescenta `subtipos[S].campos`; `leituras(tipo desconhecido)` = a união das de todos os tipos (correção que não diz o tipo) |
| `serializar(fase?)` | `{fase, modulos, tipos}` só dados (vai ao cliente no bootstrap), só tipos e subtipos ativos; cada tipo e cada subtipo leva `nome` (`nomeEvento`) |
| `validarCampos(definicoes, valores, {listas, desativados}?)` | Formato, obrigatório, `obrigatorio_se`, `visivel_se` (preenchido e não visível → `CAMPO_NAO_SE_APLICA`; `false` passa), lista, faixa (`dinheiro` em centavos, `min`/`max` em reais) e chave desconhecida não vazia (`CAMPO_DESCONHECIDO`). `desativados` = `{LISTA: {código: rótulo}}`: o item desativado é recusado (`VALOR_FORA_DA_LISTA`) com o nome dele na mensagem. Devolve `[{codigo, campo, mensagem}]` |
| `CAMPOS_CORRIGIVEIS`, `PESO_MAX_KG` (2000), `TIPOS_CAMPO`, `TIPOS_IDENTIFICACAO` | Constantes |

## 13. `Timeline` (puro: linha do tempo, projetor, inventário)

Linha = linha vigente de EVENTO_ANIMAIS + cabeçalho do evento:
`{event_id, animal_id, papel, efeito, pasto_origem_id, pasto_destino_id, atributos, valor_individual, event_type,
event_subtype, event_date, event_seq, ordem_seq, pre_marco_zero, property_id, confiabilidade, payload}`
(`Timeline.linha(registroEA, evento, ordemSeq)`). `ordem_seq` = `event_seq` do primeiro evento da cadeia de
substituição (desenho-base 16.1).

| Função | Contrato |
|---|---|
| `LEITURAS` | Abas do projetor (= `porta().reads`) |
| `parametros(repo)` | = `Config.parametros(repo)` (seção 15.1): CONFIGURACOES tipadas; chave ausente = semente; célula vazia = `null`; inválido → `CONFIG` |
| `ordenar(linhas)`, `classe(l)`, `papelNaLinha(l)` | Ordem `(event_date, classe 0/1/2, ordem_seq, event_seq)`; papel ENTRADA, SAIDA, MOVIMENTO (efeito 0 com destino), FATO (exige presença, limites inclusivos) ou NEUTRO (CORRECAO_CADASTRO e IDENTIFICACAO_INCORRETA: valem para todo o histórico) |
| `validar(linhas, {nascimento, dataEntrada})` | Linha do tempo de UM animal já com a mudança: `{problemas, periodos, pasto, dentro, morte}`. Códigos: `ENTRADA_JA_DENTRO`, `FORA_DO_REBANHO`, `ORIGEM_DIVERGENTE` (com `pasto_esperado`/`pasto_informado`), `FORA_DA_PERMANENCIA`, `APOS_MORTE`, `ANTES_DO_NASCIMENTO`, `ANTES_DA_ENTRADA`. Linhas `pre_marco_zero` ficam fora do replay e só são conferidas contra nascimento e chegada declarada |
| `problemasNovos(antes, depois)` | O que a mudança quebrou (por `codigo` + `event_id`). Regra do serviço: problema em linha do comando → VALIDATION; em evento gravado → CONFLICT |
| `identificacoes(f, id)` / `linhaIdentificacao(registro, evento, ordemSeq)` | IDENTIFICACOES vigentes do animal com o cabeçalho do evento (`{ident_id, event_id, tipo, codigo, codigo_norm, data_inicio, motivo, event_type, event_subtype, event_seq, ordem_seq, remocao}`), na ordem (data_inicio, posição na cadeia de substituição, event_seq). `remocao` = a linha é de uma IDENTIFICACAO/REMOCAO |
| `validarIdentificacoes(linhas)` | Sequência por tipo de identificação de UM animal: PRIMEIRA_IDENTIFICACAO exige o tipo sem código em uso (`IDENTIFICACAO_JA_EXISTE`, com `aberto: {codigo, data_inicio}`); SUBSTITUICAO e REMOCAO exigem um em uso (`SEM_IDENTIFICACAO`); a REMOCAO tira exatamente o código em uso (`REMOCAO_DE_OUTRO_CODIGO`). Linhas de entrada, compra e correção de brinco abrem o código sem conferência |
| `validarMarcacoes(linhas)` | Sequência por subtipo das linhas MARCACAO de UM animal (`payload.acao`): `JA_MARCADO`, `NAO_MARCADO` |
| `descrever(problema, nomePasto?)` | Frase para o pecuarista, sem o "quem" (inclui os códigos das duas sequências; nomes por subtipo: "a baixa na contagem", "a reclassificação", "a troca de identificação", "a retirada de identificação") |
| `NOME_IDENTIFICACAO` | Nome de cada tipo de identificação nas mensagens (brinco, chip (RFID), SISBOV...) |
| `fonte(tx, {excluir, parametros})` | Acesso indexado às linhas da unidade (usa `tx.cru` quando há); `excluir` = eventos tratados como anulados (validação de estorno e de substituição). Quem reproduz a linha do tempo lê com **acesso cru**: a posição de um substituto (`ordem_seq`) é a do primeiro da cadeia, que é um evento anulado; sem `tx.cru`, `ordemSeq` de um substituto lança `INTERNAL` em vez de pôr o substituto no fim do dia em silêncio |
| `projetarAnimal(fonte, id)` → `{campos, meta}`; `projetar(fonte, ids \| null)` | A ÚNICA rotina que calcula as projeções de ANIMAIS (03a, 4.3.3 e 4.3.4); `projetar` inclui as mães alcançadas e `cria_ao_pe`. Na situação, só linha de inventário (efeito ≠ 0 ou com pasto) a partir do marco zero decide as ordens 2 e 3 da tabela de 4.3.4: animal com registros antigos e só fatos NEUTRO depois do marco zero (correção de cadastro, brinco lançado errado) segue HISTORICO, VENDIDO ou MORTO pela saída histórica, com as correções aplicadas. `meta: {situacao, entrada (a mais recente), entradaCusto (revisão 4: `entradaDoCusto`), criacao, chegada: {data, confianca}}`. `custo_aquisicao*` = Σ alocações AQUISICAO_ANIMAIS com competência ≥ a data de `entradaDoCusto` |
| `entradaDoCusto(linhas)` / `ultimaPesagem(fonte, id, data)` | Revisão 4. `entradaDoCusto`: a entrada que abre o período do custo de aquisição (03a, DL-08) — a vigente mais recente desde o marco zero; sem nenhuma (animal só do histórico, sem linha de inventário depois do marco zero), a compra, a outra entrada ou o nascimento (CRIA) anterior ao marco zero mais recente; a mesma fronteira no projetor, na ficha (bloco H) e na invariante 18. `ultimaPesagem`: a última pesagem individual (não MEDIA_LOTE) até a data, por (data, posição na cadeia, `event_seq`) — a base estimada da venda, que a integridade refaz |
| `chegadaDeclarada(fonte, id)` | `{data, confianca}` da chegada DECLARADA na fazenda, contra a qual os registros anteriores ao marco zero são validados (04, seção 6): no rebanho inicial, a `data_entrada` informada com as correções vigentes; no animal criado por COMPRA ou OUTRA_ENTRADA (mesmo antiga), a data desse lançamento; nascido na fazenda, nula. Nunca a data da volta mais recente (que é a `data_entrada` da projeção) |
| `porta()` / `reconstruir(tx, escopo)` | Porta `ctx.projecoes`. Escopo `{animais, eventos}` (o `derivados` do EventService) ou `{tudo: true}`. Grava ANIMAIS (+ `updated_at` quando algo muda), `IDENTIFICACOES.data_fim` e FINANCEIRO (`status`, `cancelado_em` = `created_at` do anulador, `cancelado_por_event_id`, `status_pagamento` e `data_pagamento` por `FinancialService.situacaoPagamento`, `animal_id` da alocação DIRETA do valor inteiro do lançamento — o DIRETO de uma parte deixa o lançamento sem animal direto, como a invariante 12; seção 61.4) |
| `conferir(tx)` | Projeção gravada × reconstrução total (precisa de `tx.cru`): `[{tabela, id, campo, gravado, calculado}]`, vazio = coincidem. Base da integridade (E1.11) |
| `inventario(linhas, D, marcoZero)` | `{data, total, porPasto: {pasture_id: n}, semPasto, porSituacao: {ATIVO, VENDIDO, MORTO, DESCARTADO, BAIXADO_AJUSTE}, motivo}` (`porSituacao`: cada animal que já tinha entrado até D, pela situação na data; ATIVO = `total` com a linha do tempo válida); D < marco zero → nulos com `ANTERIOR_AO_MARCO_ZERO`; sem marco zero → `DADOS_INSUFICIENTES`. Sexo e categoria em D ficam no `InventoryService.posicao` (precisam das categorias) |
| `estadas(linhasDoAnimal)` | Estadas por pasto do marco zero em diante, `[{pasture_id, inicio, fim, entrada, saida}]` na convenção [início, fim) (o dia da entrada conta, o da saída não; `fim` null = em andamento): abre na entrada e em movimento para outro pasto, fecha no movimento seguinte e na saída. A regra única do bloco D da ficha, do "desde quando" e dos dias de permanência |
| `situacaoEm(linhasDoAnimal, D, marcoZero)` | `{presente, pasture_id, situacao (ATIVO, VENDIDO, MORTO, DESCARTADO, BAIXADO_AJUSTE, AINDA_NAO_ENTROU), no_rebanho_desde, no_pasto_desde, entrada, saida, motivo}` ao fim do dia D; `entrada`/`saida` = `{event_id, event_type, event_subtype, event_date}` |
| `presentesEm(linhas, D, marcoZero)` | `{motivo, itens: [{animal_id, pasture_id, no_rebanho_desde, no_pasto_desde, entrada}]}` (ordem de animal_id) — a lista do inventário em D |
| `diasPermanencia(linhas, {inicio, fim}, escopo, {marcoZero, categoriaEm?})` | 05, seção 4.6 (base do rateio DIAS_PERMANENCIA da Fase 4): por animal, dias = Σ máx(0, mín(saída, fim + 1) − máx(entrada, início)) nas estadas do escopo — `{tipo: REBANHO}`, `{tipo: PASTO, ref: pasture_id}`, `{tipo: LISTA, ref: [animal_id]}`, `{tipo: CATEGORIA, ref: category_id}` (com `categoriaEm(animal_id, dia)`, contada dia a dia). Devolve `{inicio, fim, inicio_efetivo, parcial, escopo, motivo, base_total, n, por_pasto: [{pasture_id, dias, animais}], itens: [{animal_id, dias, por_pasto: {pasture_id \| SEM_PASTO: dias}, intervalos: [{inicio, fim (inclusivos), dias, pasture_id}]}]}` (só dias > 0). Σ dias nos pastos = dias no rebanho. Sem marco zero / período todo antes dele: `base_total`, `n`, `itens` null com o motivo; começa antes: `parcial`, conta do marco zero. Erros: VALIDATION (`FORMATO_INVALIDO`, `FAIXA_INVALIDA`, `VALOR_FORA_DA_LISTA`, `CAMPO_OBRIGATORIO`), INTERNAL (CATEGORIA sem `categoriaEm`) |
| `SITUACOES_NA_DATA`, `SEM_PASTO` | As situações contadas em `porSituacao`; a chave de `itens[].por_pasto` para os dias sem pasto |
| `pastoEm(linhasDoAnimal, D, marcoZero)` | `{presente, pasture_id, motivo}` ao fim do dia D |
| `pastoAntesDaSaida(linhasDoAnimal, D, marcoZero)` | Onde o animal estava no dia D depois das entradas e movimentos de D e antes das saídas de D: a origem de uma saída lançada em D e o pasto padrão das crias de um parto em D |
| `consultaInventario({data, animal_id?})` | Consulta pronta para `UnitOfWork.read` (rota `inventario.posicao`) |
| `dataBr(d)` | `yyyy-MM-dd` → `dd/mm/aaaa` nas mensagens ao pecuarista; vazio → `''` |

Regras do projetor que valem como contrato: atributo = criação (`atributos_iniciais_json`, booleanos `S`/`N`) + correção
CORRECAO_CADASTRO vigente de maior `event_seq`; ANULADO/PENDENTE conservam os atributos declarados na linha de criação
mais recente (inertes) e zeram o resto; ANIMAIS sem nenhuma linha em EVENTO_ANIMAIS é EXTERNO, salvo se a linha gravada
está PENDENTE ou ANULADO (queda na fase A) — então ANULADO; estoque (`PRODUTOS.estoque_atual`) ainda não é projetado
(só a Fase 3 grava MOVIMENTOS_ESTOQUE). A linha de IDENTIFICACOES de uma retirada guarda o código tirado e o motivo: fecha
o código em uso (`data_fim` = data da retirada) e fecha a si mesma (`data_fim = data_inicio`); `brinco` é o último BRINCO
que não seja retirada. Identificações e reclassificações seguem a posição na cadeia de substituição (desenho-base 16.1);
as correções de cadastro, a ordem de registro (`event_seq`). DIVERGENCIA_CONTAGEM → BAIXADO_AJUSTE; MARCACAO → `marcado_descarte`
/ `nao_localizado` pela última marcação do subtipo. Fêmea nascida por NASCIMENTO tem `partos_previos = 0` (03a, 4.3.5); MORTE →
MORTO (terminal), DESCARTE → DESCARTADO; PARTO → VAZIA e cria ao pé enquanto houver cria ATIVA sem desmama. Todo
problema do validador traz também `papel` (no parto, a linha MATRIZ é descrita como "o parto").

## 14. `EventService` (puro: comandos e consultas do motor)

Pedido de comando: `{idempotencyKey, dados, avisosAceitos: [códigos], dataVersionEsperada?}`. Dinheiro em centavos
inteiros; datas `yyyy-MM-dd`. Erros: VALIDATION (detalhes por animal e campo), CONFLICT (detalhe com
`conflito: {event_id, tipo, subtipo, data, nome}`: `tipo` é sempre o `event_type` do evento que impede (nunca o subtipo), `subtipo` o `event_subtype` e `nome` o lançamento como substantivo, `EventCatalog.nomeEvento`), NEEDS_CONFIRMATION (avisos sem aceite; nada gravado; chave livre), NOT_FOUND,
CONFIG (sem marco zero; conta SALDO_ABERTURA_REBANHO ausente), além dos da UnitOfWork (entre eles a recusa da trava de
integridade, `VALIDATION`/`CONFLICT` com `INTEGRIDADE_<CHECAGEM>` nos detalhes, seção 10.5).

Revisão final (rodada 5), conferências próprias novas: `CRIA_JA_NO_CADASTRO` (a cria viva nova cujo nascimento e mãe são
os de um filho da mãe que já está no cadastro sem parto, ou cujo brinco é de um animal nascido no dia do parto sem parto:
o parto de quem já está no cadastro não se lança); no parto antigo, o animal do cadastro nascido no mesmo dia e sem mãe
informada pede o aviso `POSSIVEL_DUPLICIDADE`; `PASTO_INATIVO` também no pasto das crias que vem da mãe (campo
`pasto_destino_id`, "escolha o pasto das crias"); `PRENHA_SEM_IDADE` (a fêmea que entra prenhe nascida no dia da
entrada); as mensagens da correção de cadastro usam o rótulo do campo (`EventCatalog.CAMPOS_CORRIGIVEIS[campo].rotulo`).

| Função | Contrato |
|---|---|
| `comando(acao, pedido)` | Comando para `UnitOfWork.run` (`acessoCru: true`: o motor lê eventos anulados para a posição do substituto e para o histórico). `acao` ∈ `registrar` (rota `evento.registrar`), `corrigir` (`evento.corrigir`), `estornar` (`evento.estornar`) |
| `registrar/corrigir/estornar(ctx, pedido)` | `UnitOfWork.run(ctx, comando(...))` → `{dados: resposta, duplicado, opId, dataVersion}` |
| `simular(ctx, {acao, dados, avisosAceitos})` | Mesmo tratador em modo SIMULAR → `{dados: {simulacao, impactos, avisos, linhas}}`; erro de validação e bloqueio (CONFLICT) são lançados como no commit. No estorno, `impactos: {acao: 'estornar', estorna, event_type, event_subtype, nome, event_date, animais, anulados, cancelados, corrige}`; `corrige = {event_id, event_date, nome}` do original quando o alvo é um substituto (a revisão avisa que o lançamento some por inteiro e o original não volta), senão null |
| `consultaListar(filtros)` / `listar(ctx, filtros)` | `{total, pagina, por_pagina, itens: [evento]}`; filtros `{tipo, subtipo, de, ate, animal_id, vigentes, pagina, por_pagina}`; inclui anulados e estornos (com `animal_id`, também os ESTORNO dos eventos do animal, que não têm linha de animal); não inclui operações que falharam. Ordem: mais recentes primeiro, por data e pela posição na cadeia de substituição (`Timeline.fonte(...).ordemSeq`; revisão 4: o substituto fica no lugar do evento que corrige, não vira o lançamento mais recente do dia — desenho-base 16.1). Evento: `{event_id, event_seq, event_type, event_subtype, rotulo, rotulo_subtipo, event_date, registration_date, property_id, partner_id, status, vigente, description, notes, responsible, total_value, created_by, source, pre_marco_zero, payload, reversal_of_event_id, anulado_por, animais (n), created_at}` |
| `consultaObter({event_id})` / `obter(ctx, dados)` | `{evento (como na lista), linhas (com codigo_interno e brinco), detalhes: {IDENTIFICACOES, PESAGENS, REPRODUCAO, BAIXAS, AJUSTES, COMPRAS, VENDAS, FINANCEIRO (na ordem de gravação, com `status` e `cancelado_por_event_id`), PARCELAS (por lançamento, por número), RATEIOS, ALOCACOES_FINANCEIRAS}, anexos (`FileService.anexosDoEvento`: do evento e dos lançamentos dele, com `financial_id` e `vigente`), anula, papeis: {financial_id: ANIMAIS \| FRETE \| OUTRO \| RECEITA \| DEDUCAO:<tipo> \| conta_id} (o papel de cada lançamento, pelas funções que gravam), totais_venda (só na VENDA: `FinancialService.totaisVenda` sobre a linha de VENDAS e as deduções; null nos demais), correcao (seção 50: a entrada sem mudança)}` (o `propostas` da revisão 4 — o pasto e a raça que o servidor tiraria hoje da mãe — saiu na segunda convergência, rodada 1: o que foi digitado no parto fica no payload, e a entrada da correção o lê dos fatos gravados; seção 53) — a tela só exibe (§20, regra 8), também de evento anulado (os anexos como histórico) e de ESTORNO (sem linhas); NOT_FOUND |
| `planejarEntradaImportada(tx, {campos, animais}, {importacao: {import_id}, conhecidos, rotulos})` | O MESMO planejamento da ENTRADA_INICIAL (todas as regras do formulário) dentro do tratador de outro comando: o evento nasce com `import_id` e `source = IMPORTACAO`; `conhecidos` = `{animal_id: {sexo, data_nascimento, mae_id, pai_id, nome}}` de animais ainda pendentes da mesma importação, aceitos como mãe ou pai; `rotulos[i]` substitui o "quem" das mensagens (ex.: `Linha 12`). Devolve o resultado do tratador (`{erros}` ou `{avisos, resumo, derivados, ...}`); exige `leiturasEntrada()` e acesso cru |
| `planejarEventoImportado(tx, dados, {importacao: {import_id}, rotulos, rotulosCrias})` | O equivalente para os eventos históricos (`HISTORICO_IMPORTADO` = COMPRA, VENDA, TRANSFERENCIA, NASCIMENTO, MORTE): `dados` como em `registrar` (`{tipo, campos, animais, crias, parcelas, custos, deducoes}`), o MESMO planejamento do formulário; `rotulosCrias[k]` é o "quem" da cria k. Com `import_id`, data anterior ao marco zero vira registro histórico (abaixo). Exige `leiturasEvento(tipo)` e acesso cru; CONFLICT e CONFIG são lançados |
| `leiturasEvento(tipo)` | Abas que o planejamento do tipo lê (catálogo + `Timeline.LEITURAS` + ANEXOS) |
| `leiturasEntrada()` | Abas que esse planejamento lê |
| `conferirRestauracao(tx, eventIds, animalIds, verbo)` | O que deixar de valer os eventos `eventIds` DEVOLVE aos animais `animalIds` que eles só tocaram: as mesmas conferências do estorno (brinco hoje de outro, sexo e nascimento com os filhos, mãe e pai pela genealogia, categoria desativada). Devolve os conflitos (`[detalhe com conflito]`), sem lançar; exige as leituras do motor e acesso cru. Usado pelo desfazer da importação de eventos (seção 18.2) |
| `rateiosDependentes(tx, eventId)` | Os eventos RATEIO que valem e rateiam um lançamento do evento `eventId` (a mesma conta do estorno e da correção, `RATEIO_DEPENDENTE`, e do desfazer da importação, `DEPENDENTE`; seção 62.4): `[{fin, rateio}]` (o lançamento e o evento RATEIO), sem lançar; exige o acesso cru |
| `classificarCategoria(perfil, data, categorias)` | Perfil `{sexo, data_nascimento, castrado, reprodutor, parida, categoria_modo, categoria_manual_id}` (valores em D) → `{category_id, codigo, nome, manual}` ou `null` |
| `coberturaCategorias(categorias)` | `{completa, testes, lacunas: [{perfil, rotulo, idade_de, idade_ate}]}` (05, seção 4.9); base do aviso CATEGORIAS_SEM_COBERTURA em `categoria.salvar` |
| `MAX_ANIMAIS` (1000), `MAX_CRIAS` (4) | Limites de um lançamento e de crias por parto |

Erro de campo de um animal já cadastrado (sujeito do evento: transferência, saídas, venda, matriz do parto,
identificação, marcação, ajuste, volta ao rebanho) traz `animal_id` e `brinco` no detalhe desde a validação do catálogo
(`apontarExistente_`), como as regras do sujeito; o animal novo (entrada, compra, cria) é apontado pelo brinco digitado.

`dados` de registrar/corrigir: `{tipo, subtipo (obrigatório nos tipos com subtipos: `CAMPO_OBRIGATORIO` em `subtipo`;
subtipo fora da fase → `TIPO_INDISPONIVEL`), campos: {event_date, property_id, description, responsible, notes,
justificativa (AJUSTE)}, animais: [item], event_id (corrigir), justificativa (corrigir), justificativa_aviso (com
PERIODO_BLOQUEADO)}`. Item por tipo:
- ENTRADA_INICIAL / OUTRA_ENTRADA (novo): campos de `EventCatalog.camposAnimal`: `brinco, nome, sexo, raca,
  data_nascimento | idade_meses, data_nascimento_confianca, mae_id | mae_ref, mae_confianca, pai_id | pai_ref,
  pai_confianca, ref, origem, castrado, reprodutor (macho), partos_previos, situacao_reprodutiva, data_prevista_parto
  (fêmea), pasto_destino_id, outras_identificacoes [{tipo, codigo}], observacoes`; só na ENTRADA_INICIAL: `data_entrada,
  data_entrada_confianca, peso, metodo_pesagem, valor_abertura` (centavos). `ref`/`mae_ref`/`pai_ref` ligam animais do
  mesmo lançamento. Na correção de evento criador, o item leva o `animal_id` criado pelo original (reaproveitado);
  animal do original que fica fora do substituto é anulado (com as regras do estorno).
- OUTRA_ENTRADA de animal existente (volta ao rebanho): `{animal_id, brinco?, pasto_destino_id, observacoes?}`; só
  VENDIDO, DESCARTADO, BAIXADO_AJUSTE ou HISTORICO (EXTERNO → `ANIMAL_EXTERNO`: cadastro de referência não entra no
  rebanho, nem por compra).
- COMPRA: `campos` e `animais` da seção 12 + `parcelas` e `custos`. Animal novo: como na entrada (atributos, brinco,
  outras identificações), origem COMPRADO, pasto do item ou do lote, `brinco_origem` → IDENTIFICACOES `BRINCO_ORIGEM`
  (sem unicidade), peso vivo → EVENTO_ANIMAIS.peso e PESAGENS (tipo COMPRA), carcaça → `peso_carcaca_kg` (nunca
  pesagem). Animal que volta: `{animal_id, brinco?, brinco_origem?, pasto_destino_id?, peso?, metodo_pesagem?,
  peso_carcaca_kg?, valor_individual?, base_manual?, observacoes?}`, só VENDIDO, DESCARTADO, BAIXADO_AJUSTE ou HISTORICO
  (`ANIMAL_MORTO`, `JA_NO_REBANHO`, `ANIMAL_EXTERNO`). A negociação é `FinancialService.negociacao` (erros dela por campo
  ou por animal; o campo que o catálogo já recusou não leva segundo erro, nem o do cabeçalho que a negociação só
  calcularia com o valor de um animal já recusado: peso → peso total, carcaça → carcaça total e rendimento apurado, valor
  do animal → valor do lote; `recusadosNegocio_`, também na venda). Grava COMPRAS (1 linha), EVENTOS.partner_id =
  fornecedor e `total_value` = `valor_total`, o lançamento COMPRA_ANIMAIS (valor dos animais, quantidade = cabeças,
  documento = nota fiscal, as parcelas) e um FRETE_DESPESAS_COMPRA por custo (os fretes antes dos outros custos e com os
  menores `financial_id` da compra: o tipo de cada item se reconstrói pelo prefixo que soma `COMPRAS.frete` na ordem do
  identificador, nunca na ordem física das linhas, que o dono pode classificar — revisão 4; `FinancialService.tiposDosCustos`;
  `FinancialService.planejar` aceita o `financial_id` escolhido por quem chama), todos 100%
  rateados pelo mesmo critério e bases; `EVENTO_ANIMAIS.valor_individual` = a alocação do lançamento principal. Erros:
  `PARCEIRO_INATIVO` (aceito na correção se o original já o usava), `NAO_ENCONTRADO`, `PASTO_INATIVO`, os da negociação
  e das parcelas (`SEM_PARCELAS`, `PARCELAS_NAO_SOMAM`, `PARCELAS_DEMAIS`...), `CONFIG` sem a conta do sistema. Avisos:
  `VALOR_DIVERGENTE`, `RATEIO_SEM_PESO`, `PERIODO_BLOQUEADO`. Data antes do marco zero → `ANTES_DO_MARCO_ZERO`.
- IDENTIFICACAO: `animais: [{animal_id, codigo?, motivo?, observacoes?}]` (seção 12); tipo do lançamento em
  `campos.tipo_identificacao`. Fato independente (presença na data, o dia da saída conta). Uma linha de EVENTO_ANIMAIS
  (efeito 0) e uma de IDENTIFICACOES por animal: o código novo (a projeção fecha o anterior) ou, na REMOCAO, o código em uso
  na data com o motivo (fecha o código e a si mesma). Erros: `TIPO_NAO_SE_APLICA` (BRINCO_ORIGEM fora da retirada),
  `SEM_IDENTIFICACAO` (retirada sem código em uso), `VALOR_IGUAL`, `IDENTIFICACAO_JA_EXISTE` e `SEM_IDENTIFICACAO` pela
  sequência (`Timeline.validarIdentificacoes`), e, no brinco, a unicidade (`BRINCO_DUPLICADO`, `BRINCO_REPETIDO`,
  `BRINCO_NAO_NUMERICO`, aviso `BRINCO_PARECIDO`) e o reuso (`BRINCO_APOSENTADO`: código já usado por outro animal, aberto ou
  fechado, com `brinco_permite_reuso = N`; o próprio animal retoma o seu; o código que é `valor_anterior` de uma
  IDENTIFICACAO_INCORRETA vigente do mesmo animal não conta — desenho-base 16.2 —, nem o que uma IDENTIFICACAO_INCORRETA do
  próprio lançamento tira de outro animal, também no substituto de uma correção; com o reuso desligado, o número que um
  animal deixa no lançamento não vai para outro do mesmo lançamento). Retroativa que quebra a sequência gravada (uma
  primeira antes de outra primeira; uma troca antes de uma retirada) → CONFLICT com o evento. Demais: os do sujeito
  (`NAO_ENCONTRADO`, `ANIMAL_EXTERNO`, `ANIMAL_REPETIDO`) e da linha do tempo (`FORA_DA_PERMANENCIA`, `APOS_MORTE`).
- MARCACAO: `animais: [{animal_id, observacoes?}]`; `payload_json = {acao, motivo_descarte?}`. Linha de efeito 0; presença
  na data. Marcar o já marcado / desmarcar o desmarcado (na data) → `JA_MARCADO` / `NAO_MARCADO` (sequência
  `Timeline.validarMarcacoes`; retroativa que quebra a seguinte → CONFLICT). A guarda de duplicidade só compara marcações
  da mesma ação. `motivo_descarte` fora do subtipo DESCARTE → `CAMPO_DESCONHECIDO`; com DESMARCAR → `CAMPO_NAO_SE_APLICA`.
- AJUSTE_INVENTARIO/RECLASSIFICACAO: `{animal_id, categoria_manual_id | null}`. A categoria existe (`NAO_ENCONTRADO`), está
  ativa (`CATEGORIA_INATIVA`) e serve ao sexo (`CATEGORIA_INCOMPATIVEL`; idade e condição não contam); igual à que valia na
  data (manual ou automática) → `VALOR_IGUAL`. AJUSTES: `campo = categoria_manual_id`, `valor_anterior` = a manual que valia
  logo antes (null = automática), `valor_novo` (null = volta à automática). Presença na data.
- AJUSTE_INVENTARIO/DIVERGENCIA_CONTAGEM: `{animal_id, observacoes?}`. Saída (−1) com a origem da linha do tempo no dia e
  uma linha de BAIXAS (`tipo` DIVERGENCIA_CONTAGEM, sem causa; `observacoes` = as do item ou a justificativa); não grava
  AJUSTES. Situação BAIXADO_AJUSTE (fora do inventário e dos elegíveis, na lista de baixados, dono do brinco); reentrada por
  OUTRA_ENTRADA ou COMPRA de animal existente; reaparecimento = estorno da baixa (`ENTRADA_JA_DENTRO` CONFLICT se houve
  reentrada depois). Erros: `FORA_DO_REBANHO`, os do sujeito, e CONFLICT com fato posterior (`FORA_DA_PERMANENCIA`).
- MORTE / DESCARTE com lançamento: `custo_valor` + `custo_conta_id` (CUSTEIO; outra natureza → `CONTA_INVALIDA`) ou
  `receita_valor` (OUTRAS_RECEITAS_OPERACIONAIS): um lançamento com um título (vencimento vazio = data do evento) e rateio
  CABECAS entre os animais (DIRETO com um); `total_value` = o valor; no descarte, EVENTOS.partner_id = quem pagou.
- AJUSTE_INVENTARIO: CORRECAO_CADASTRO `{animal_id, campo, valor_novo}` (um item por campo; texto canônico, `''` =
  desconhecido; apagar mãe, pai ou nascimento apaga a confiança); IDENTIFICACAO_INCORRETA `{animal_id, brinco}` (corrige o
  brinco que está no cadastro; a correção vem depois do lançamento desse brinco na ordem canônica — no mesmo dia, pela
  posição, com o substituto no lugar do original —, senão `ANTES_DA_IDENTIFICACAO`; teste aleatório, seção 36);
  CORRECAO_LOCALIZACAO `{animal_id, pasto_destino_id, pasto_origem_id?}` (a origem é a da linha do tempo na POSIÇÃO do lançamento
  no dia: depois das entradas e dos movimentos do dia que vêm antes dele — na correção, o substituto fica no lugar do
  original, antes de uma transferência posterior do mesmo dia —; as saídas do dia vêm depois: no dia de uma venda, o
  que quebra é a venda, CONFLICT com ela).
- NASCIMENTO: `animais: [{animal_id: matriz}]` (exatamente uma; `UMA_MATRIZ`) e `crias: [{situacao_nascimento, sexo,
  brinco, nome, raca, peso, metodo_pesagem, observacoes}]` (1 a 4; `SEM_CRIAS`, `CRIAS_DEMAIS`). Cada viva cria um animal
  (papel CRIA, +1) com mãe = matriz (CONFIRMADA), nascimento = data do parto (CONFIRMADA), origem NASCIDO, castrado e
  reprodutor N no macho, raça da mãe por padrão, pai do cabeçalho; brinco opcional (pendência "sem brinco"); peso →
  PESAGENS tipo NASCIMENTO. A matriz tem linha MATRIZ (efeito 0, validada como fato: presença na data, limites
  inclusivos). Uma linha REPRODUCAO PARTO na matriz (`qtd_nascidos_vivos`, `qtd_natimortos`, `tipo_parto`, `touro_id` =
  pai, `data_parto`), mesmo sem vivos. Erros: `MATRIZ_NAO_FEMEA`, `ANIMAL_EXTERNO`, linha do tempo (`FORA_DA_PERMANENCIA`,
  `APOS_MORTE`, `ANTES_DO_NASCIMENTO`), genealogia do pai (`SEXO_DO_PROGENITOR`, `NASCIMENTO_DO_PROGENITOR`, `NAO_ENCONTRADO`;
  na cria viva, pela genealogia dela; sem cria viva, no campo `pai_id` do cabeçalho: existe e não foi anulado — o animal de
  referência serve —, é macho e nasceu antes do parto; revisão 3),
  brinco, `PASTO_INATIVO`, `CAMPO_OBRIGATORIO` (mãe sem pasto no dia e pasto vazio). Avisos (uma vez por parto):
  `IDADE_REPRODUTIVA`, `INTERVALO_PARTO_CURTO` (outro parto a menos de `dias_gestacao`, antes ou depois). Data antes do
  marco zero: registro histórico (`pre_marco_zero = S`, efeito 0, pasto opcional, sem lotação), crias HISTORICO, validado só
  contra nascimento e chegada declarada da matriz. Na correção, a cria viva leva o `animal_id` do original (outro →
  `SO_ANIMAIS_NOVOS`); cria que vira natimorta ou sai é anulada com as regras do estorno.
- Histórico anterior ao marco zero (04, seção 6; E2.10): no formulário só o NASCIMENTO aceita data antiga; COMPRA, VENDA,
  TRANSFERENCIA e MORTE aceitam pela importação (`opcoes.importacao`) e na correção de um registro que já é histórico.
  O evento nasce `pre_marco_zero = S`, com efeito 0 em todas as linhas (fora do replay e do inventário, validado só contra
  nascimento e chegada declarada), sem lotação, sem pasto de origem derivado e aceitando pasto desativado depois; a compra
  histórica de animal já cadastrado (inclusive ATIVO ou MORTO hoje) é registro informativo, sem trocar o brinco da casa
  (só o brinco do vendedor entra). O financeiro é o do próprio evento, sem caixa (`semCaixa`: nenhuma parcela, `SEM_CAIXA`,
  como o saldo de abertura), com o rateio de sempre; parcela informada → `PARCELA_ANTES_DO_MARCO_ZERO`. A alocação da
  compra histórica fica no histórico do animal e fora do `custo_aquisicao` da permanência que começa no marco zero
  (a mesma regra da checagem CUSTO_AQUISICAO).
- TRANSFERENCIA: `animais: [{animal_id}]`; origem e destino no cabeçalho. Erros: `DESTINO_IGUAL_ORIGEM`, `PASTO_INATIVO`,
  `NAO_ENCONTRADO` (pastos e animal), `ANIMAL_EXTERNO`, `ANIMAL_REPETIDO`, `ORIGEM_DIVERGENTE` por animal (a origem é
  conferida pela linha do tempo na data), `FORA_DO_REBANHO`, `APOS_MORTE`; retroativa que quebra evento posterior →
  CONFLICT com o evento. Aviso `LOTACAO_ACIMA_DA_CAPACIDADE`. `payload_json.gta_numero` quando informado.
- MORTE / DESCARTE: `animais: [{animal_id, observacoes?}]`. Linha de saída (−1) com `pasto_origem_id` tirado da linha do
  tempo (`Timeline.pastoAntesDaSaida`) e uma linha de BAIXAS por animal (`tipo`, `causa`/`diagnostico` ou
  `motivo`/`destino`, `responsavel` = `responsible`, `observacoes`); lançamento opcional acima.
- VENDA: `animais: [{animal_id, peso?, metodo_pesagem?, peso_carcaca_kg?, valor_individual?, base_manual?, motivo_saida?,
  observacoes?}]` + `parcelas` e `deducoes`. Linha de saída (−1) com a origem do cabeçalho (conferida pela linha do tempo:
  `ORIGEM_DIVERGENTE`) ou, sem ela, a de `Timeline.pastoAntesDaSaida`; a origem que o servidor tira da linha do tempo nunca
  vira erro próprio (só diverge quando outro registro a quebrou, e esse é o problema mostrado). Animal: `sujeito_`
  (`NAO_ENCONTRADO`, `ANIMAL_EXTERNO`), `ANIMAL_REPETIDO`, `FORA_DO_REBANHO` (antes da entrada, já vendido, morto),
  saída posterior quebrada (CONFLICT com o evento: a morte, a recompra), transferência no dia da venda lançada depois
  (CONFLICT com a venda, 04 5.2 ii). A negociação é `FinancialService.negociacao` com o bruto como conferência e a receita
  (bruto − desconto) como valor distribuído; sem o peso de cada animal, a base é a última pesagem individual até a data
  (não MEDIA_LOTE) escalada para o peso do lote, marcada em `RATEIOS.justificativa` ("Base estimada: …"), ou CABECAS
  (aviso `RATEIO_SEM_PESO` nos dois casos). Grava VENDAS (1 linha: totais `frete`, `comissao`, `outras_deducoes` pelo tipo),
  EVENTOS.partner_id = comprador e `total_value` = `valor_bruto` (03b, 2.5), a receita VENDA_ANIMAIS (quantidade = cabeças,
  documento = nota, as parcelas) e uma dedução por item na conta do tipo (`FinancialService.contaDeducao`: FRETE_VENDA,
  COMISSAO_VENDA, TAXAS_RETENCOES_VENDA), com `retida_pelo_comprador` e um título; todas 100% rateadas pelo mesmo critério;
  `EVENTO_ANIMAIS.valor_individual` = a alocação da receita; PESAGENS (VENDA) só com peso vivo individual; carcaça nunca vira
  pesagem; `payload_json.deducoes: [{financial_id, tipo, retida}]` (a marca `retida` desde a revisão da Fase 4, rodada 3: seção 66.1). Erros próprios: `VALOR_FORA_DA_FAIXA` (desconto ≥ bruto),
  `RETIDA_FORA_DO_RECEBIMENTO` (retida com vencimento que não é de uma parcela da receita), `RETENCAO_MAIOR_QUE_RECEBIMENTO`
  (retidas num dia acima do que o comprador paga nele), os da negociação, das parcelas (`SEM_PARCELAS`: "como a receita da
  venda será recebida") e dos parceiros. Aviso `CARENCIA_ATIVA` (um por animal; `HealthService.carenciaEm` sobre SANIDADE
  vigente): na finalidade ABATE vale `avisos_politica` (padrão BLOQUEIA → VALIDATION com o mesmo código); nas demais é
  sempre aviso com aceite, qualquer que seja a política. Estorno: o animal volta à posição da linha do tempo (situação,
  pasto e peso recalculados); recompra posterior → CONFLICT `ENTRADA_JA_DENTRO` com a compra; parcela LIQUIDADA →
  `PARCELA_LIQUIDADA`. Correção: mesmos ou menos animais (o que sai da venda volta ao rebanho), lançamentos novos.
- Datas antes do marco zero só no tipo com `aceita_historico` (NASCIMENTO); nos demais tipos, `ANTES_DO_MARCO_ZERO` sozinho (sem conferir a linha do tempo).
- AJUSTE_INVENTARIO/CORRECAO_CADASTRO de sexo ou nascimento (RN-012, revisão 3): quem é o touro de um registro reprodutivo
  vigente (`REPRODUCAO.touro_id`, o pai do parto mesmo só de natimorto) não deixa de ser macho nem passa a ter nascido no dia
  do registro ou depois (`SEXO_DO_PROGENITOR`, `NASCIMENTO_DO_PROGENITOR`, uma vez, com o primeiro registro); o nascimento
  corrigido do próprio animal fica depois do nascimento da mãe e do pai que ele já tem (`NASCIMENTO_DO_PROGENITOR`, RN-009).
- Correção do lançamento que criou o animal (rebanho inicial, compra, outra entrada, parto): o conjunto final decide — o
  sexo e o nascimento são os do substituto com as correções de cadastro que continuam valendo, e a chegada declarada que os
  registros anteriores ao marco zero precisam respeitar é a `data_entrada` do substituto (com a correção vigente) no rebanho
  inicial e a data do substituto na compra e na outra entrada (`ANTES_DA_ENTRADA` CONFLICT com o registro antigo; revisão 3).
- Brinco (revisão 3; 05, seção 4.1, RN-002 e RN-004): um número fica em um animal por vez. Com as linhas de brinco do comando
  no lugar (o substituto no lugar do original), cada período de uso que começa ou termina numa linha do comando não pode
  cruzar o de outro animal com o mesmo número — com o reuso ligado, o número só passa a outro depois do período de quem o
  tinha —; CONFLICT `BRINCO_DUPLICADO` com a troca que fecha o período do outro animal ou com a linha que lhe deu o número.
  Vale para a primeira identificação, a troca, a retirada, a entrada com brinco, a correção de brinco e a correção da data de
  qualquer delas; o número corrigido por IDENTIFICACAO_INCORRETA não conta (desenho-base 16.2). Na correção de quem criou o
  animal, o brinco de criação igual ao do original não é proposta nova (nem `BRINCO_DUPLICADO` contra o dono de hoje, nem
  reuso): o número pode ter sido acertado depois e reaproveitado (RN-045). Revisão 4: a mesma conferência dos períodos vale
  no estorno, na correção que tira a linha de brinco do original (os animais que o original tocava) e no desfazer de uma
  importação (`conferirRestauracao`): o período que o evento anulado muda (a troca intermediária estornada, o "brinco
  lançado errado" estornado, que volta a valer desde a entrada) e cruza o de outro animal → CONFLICT `BRINCO_DUPLICADO` com
  o registro do outro animal ("o estorno devolveria ao animal o brinco 107 até 01/06/2026, mas desde 01/04/2026 ele é do
  animal …"); um conflito por animal e registro (o dono de hoje, já citado, não se repete).
- Revisão 4, o conjunto final em toda correção e todo estorno: (a) a chegada declarada no rebanho inicial não fica antes do
  nascimento — na correção de quem criou o animal, com a chegada e o nascimento do substituto mais as correções de cadastro
  vigentes (`ENTRADA_ANTES_DO_NASCIMENTO` no rebanho inicial; `NASCIMENTO_DEPOIS_DA_ENTRADA` na compra e na outra entrada,
  com o nascimento que uma correção pôs depois da data do lançamento), e no que volta com o estorno, a correção ou o
  desfazer (CONFLICT `ENTRADA_ANTES_DO_NASCIMENTO` com a correção vigente da outra data, ou com o rebanho inicial); (b) na
  correção de quem criou o filho, a mãe e o pai do conjunto final são os do substituto com as correções de cadastro
  vigentes, e as regras da genealogia (sexo, nascimento antes do filho, ciclo) valem com eles (`NASCIMENTO_DO_PROGENITOR`;
  o filho que o comando recria não leva segundo erro pela RN-012); (c) a mãe de um parto só de natimorto nasceu antes do
  parto: no registro (`NASCIMENTO_DO_PROGENITOR` no animal da mãe, quando nasceu no próprio dia; nascida depois, a linha do
  tempo já recusa), na correção do nascimento dela (`NASCIMENTO_DO_PROGENITOR`, "o animal é a mãe do parto de …") e no que
  volta com o estorno (CONFLICT `PARTO_DA_MATRIZ` com o parto); (d) a categoria escolhida à mão que continua valendo serve
  ao sexo final: a correção de sexo (de cadastro, de quem criou o animal ou da cria pelo parto) e o estorno ou o desfazer
  que devolvem o outro sexo dão CONFLICT `CATEGORIA_INCOMPATIVEL` com a reclassificação; (e) o pai da cria nascida na
  fazenda é o do parto: a correção do parto que passa a informar um pai diferente do que uma correção de cadastro pôs na
  cria (aceita enquanto o parto não informava pai) dá CONFLICT `PAI_DA_CRIA` com essa correção; informando o mesmo pai,
  ou estornada a correção, passa.
- Revisão 4, cadastro desativado depois do uso (RN-045; 03a, seção 3): na correção, o pasto, a propriedade e a categoria
  que o original já usava continuam aceitos (`m.usadosOriginal`, junto com os itens de lista e o parceiro); um desativado
  novo continua recusado (`PASTO_INATIVO`, `PROPRIEDADE_INATIVA`, `CATEGORIA_INATIVA`).
- Revisão 4, o registro citado no conflito de genealogia (seção 14): quando a mãe ou o pai do filho veio de uma correção de
  cadastro vigente, o `conflito` aponta essa correção (`refVinculo_`), não o lançamento que criou o filho; sem correção, o
  lançamento em que o vínculo nasceu.
- AJUSTE_INVENTARIO/CORRECAO_CADASTRO de cria nascida na fazenda (criação por NASCIMENTO vigente): `mae_id`, `mae_confianca`,
  `data_nascimento`, `data_nascimento_confianca` e `origem` são do parto, e `pai_id`/`pai_confianca` também quando o parto
  informa o pai → VALIDATION `NAO_SE_APLICA` ("Corrija o parto (evento de nascimento) em vez da cria").
- Retroativo que deixa um registro posterior com a origem errada (`ORIGEM_DIVERGENTE`: a morte, o descarte, a baixa na
  contagem, a venda, a transferência seguinte): CONFLICT com ele (03b, seção 3: `pasto_origem_id` imutável e igual ao
  destino anterior; 04, 5.2 ii). A mensagem dá o caminho que funciona — estornar o registro, lançar este e registrá-lo de
  novo —, porque corrigi-lo antes não muda a origem (o substituto é conferido pela linha do tempo de hoje).
- Correção: o código de lista desativado depois de usado que aparece nas linhas do original (dedução, forma de pagamento,
  causa, motivo, raça) continua aceito no substituto (`aceitarListasDoOriginal_`; 03a, LISTAS); desativado novo → recusado.
- ESTORNO (`estornar`): `{event_id, justificativa}`. Na simulação, `impactos = {acao: 'estornar', estorna, event_type,
  event_date, animais, anulados, cancelados: {lancamentos, receitas, despesas, total, parcelas_abertas} | null}`
  (`cancelados`: os lançamentos do evento, que deixam de valer pela vigência; receita e despesa à parte, em centavos;
  `total` só quando são todos de uma natureza, senão null — na venda, a receita e as deduções não se somam, 03b, 2.5; a
  revisão do estorno mostra "receita de R$ X e deduções de R$ Y").

Resposta (e reenvio duplicado): `{acao, event_id, event_type, event_subtype, event_date, status, total_value,
substitui, estorna, animais: [{animal_id, codigo_interno, brinco, sexo, situacao_cadastral, pasto_atual_id}]}`
(no estorno, os animais do evento estornado). `derivados` = `{animais, eventos}`. `payload_json`: `justificativa`
(corrigir/estornar), `valor_abertura_origem` (`INFORMADO`), `gta_numero` (TRANSFERENCIA), `deducoes` (VENDA), `acao` e
`motivo_descarte` (MARCACAO), `motivo_ajuste` (AJUSTE_INVENTARIO/DIVERGENCIA_CONTAGEM: a justificativa do lançamento, que
esse subtipo não grava em AJUSTES), `avisos_aceitos: [{codigo, n, justificativa?}]`. Os comandos de evento leem ANEXOS: a
correção passa ao substituto os anexos ativos do original (seção 32). `impactos` da simulação: `{acao, event_type, event_subtype, event_date, animais, novos, anulados
(revisão 4: só os animais que o original criou e ficaram fora do substituto — esses são ANULADOS), voltam (revisão 4: os que já
existiam e saíram do lançamento; voltam ao que eram sem ele, não são anulados),
substitui, total_value, abertura, pre_marco_zero, anexos (quantos passam ao substituto), anexos_nomes (revisão 4: os nomes dos arquivos), identificacoes (linhas de IDENTIFICACOES), ajustes (linhas de AJUSTES),
marcacao: {subtipo, acao, motivo_descarte} | null, parto: {nascidos_vivos, natimortos, pasto_destino_id, historico} | null,
transferencia: {pasto_origem_id, pasto_destino_id} | null, baixas, compra: {modalidade, base_peso, criterio,
valor_animais, frete, outros_custos, valor_total, conferencia, desvio_pct, peso_vivo_total, peso_carcaca_total, arrobas,
rendimento_pct, rendimento_tipo, preco_unitario, unidade_preco} | null, venda: {finalidade, modalidade, base_peso,
criterio, base_estimada, valor_bruto, desconto_comercial, receita, frete, comissao, outras_deducoes, deducoes, retidas,
resultado_negociacao, deposito_esperado, conferencia, desvio_pct, peso_vivo_total, peso_carcaca_total, rendimento_pct,
rendimento_tipo, arrobas, arroba_base (CARCACA | NEGOCIADA | ESTIMADA: todo R$/@ traz a base), preco_unitario, unidade_preco,
preco_medio_cabeca, preco_medio_kg, preco_medio_arroba (pela receita; 07, 4.2), equivalente_arroba: {rendimento_pct
(o padrão), arrobas, preco_arroba, base: 'ESTIMADA'} | null (sem arroba na negociação)} | null, financeiro: {lancamentos:
[{financial_id, descricao, conta_codigo, conta_nome, natureza, tipo, valor, partner_id, criterio, papel (ANIMAIS, FRETE,
OUTRO, CUSTO, RECEITA, DEDUCAO), tipo_deducao?, retida?, parcelas: [{parcela_num, data_vencimento, valor,
forma_pagamento}]}], total, a_pagar, a_receber, por_animal: [{animal_id, codigo_interno, brinco, valor (na venda: a
receita do animal), base?, deducoes?, liquido?}]} | null}`. Estorno e correção: os lançamentos do original deixam de valer pela vigência (FINANCEIRO `status` e
`status_pagamento` CANCELADO na fase C; parcelas não são regravadas, desenho-base 16.11); parcela LIQUIDADA do original
→ CONFLICT `PARCELA_LIQUIDADA` no estorno; na correção, desde a E4.2, a baixa vai para a parcela correspondente do substituto
(o transporte, seção 56.3), e só sem a correspondente é CONFLICT `PARCELA_LIQUIDADA`; cancelar lançamento com
competência até `fin_bloqueio_ate` → aviso `PERIODO_BLOQUEADO` (um só por comando). Todo registro, correção e estorno confere
também, para cada animal já cadastrado que toca, as sequências de identificação e de marcação antes e depois (problema na
linha do comando → VALIDATION; o que quebra num evento gravado → CONFLICT com ele) e, no estorno e na correção, o que a
anulação DEVOLVE ao animal (seção 30): brinco hoje de outro animal (`BRINCO_DUPLICADO`; o animal que o próprio comando
anula libera o brinco), sexo ou nascimento que não cabem com os filhos (`REFERENCIA_GENEALOGICA`, RN-012), mãe ou pai que
voltam e não passam pela genealogia com os valores de depois (`REFERENCIA_GENEALOGICA`: progenitor anulado, mãe macho ou
pai fêmea, nascido depois do filho, ciclo — RN-008 a RN-010 —, CONFLICT com a correção que deixou o progenitor como está
ou que fecharia o ciclo) e categoria manual desativada (`CATEGORIA_INATIVA`) — CONFLICT com o
registro que impede. Códigos de aviso emitidos: POSSIVEL_DUPLICIDADE (a
matriz conta como animal do parto; mensagem com `EventCatalog.nomeEvento` — "Já existe a transferência de 01/04/2026 com
este animal" — e `conflito = {event_id, tipo (event_type), subtipo, data, nome}` do lançamento existente, que a folha
mostra como link), BRINCO_PARECIDO, IDADE_REPRODUTIVA, INTERVALO_PARTO_CURTO, LOTACAO_ACIMA_DA_CAPACIDADE
(RN-027: o pasto de destino passa da capacidade em cabeças ou em UA/ha no dia do evento; a UA é a das consultas —
`InventoryService.compor` com o peso vigente na data, incluindo o peso do próprio lançamento, sobre um `AnimalService.leitor`
com a fonte do motor — e a comparação, `PastureService.lotacao().acima_da_capacidade`; sem área ou sem peso não há UA/ha a
comparar; um aviso por pasto, com as duas contas quando as duas passam), VALOR_DIVERGENTE, RATEIO_SEM_PESO, CARENCIA_ATIVA, PERIODO_BLOQUEADO,
PESO_IMPLAUSIVEL (Fase 3, E3.1: só na PESAGEM), ESTOQUE_INSUFICIENTE e PRODUTO_VENCIDO (Fase 3, E3.2 e E3.3: na
SANIDADE e no ESTOQUE, e o primeiro também no estorno; seção 39); política por código em `avisos_politica`
(ausente = AVISA; CARENCIA_ATIVA só na venda para ABATE — também quando a aplicação retroativa ou corrigida cobre a data
de uma venda para abate já gravada; nas demais vendas, sempre AVISA).

SANIDADE e ESTOQUE (Fase 3, E3.2 e E3.3): o mesmo tratador de todo tipo (`planejarEvento_`) para registro, simulação,
retroativo, mesmo dia, correção (inclusive a do substituto), estorno e base de demonstração; o contrato do cabeçalho, do
item, do consumo, do estoque, dos avisos e da carência contra a venda está na seção 39. Duplicidade (`guardaDuplicidade_`):
a SANIDADE compara também o produto (ou o nome livre) do mesmo procedimento no mesmo dia. `obter` traz `detalhes.SANIDADE`
e `detalhes.MOVIMENTOS_ESTOQUE`; a resposta do registro, da correção e do estorno desses dois tipos — e só deles — leva
`produtos` (o cadastro público de cada produto cujo saldo o comando mudou, `HealthService.produtoPublico`); os `derivados`
levam `produtos` (a trava refaz e confere o saldo deles).

PESAGEM (Fase 3, E3.1; 07, seção 8.1; 03b, seção 5; RN-049 a RN-053). Um tratador só — o de todo tipo — para registro,
retroativo, mesmo dia, correção (inclusive a do substituto), estorno, importação e desfazer: o cabeçalho
(`cabecalhoPesagem_`) monta `{tipo, metodo, jejum, porLote, lote: {total_kg, cabecas, media_kg} | null}`; por lote, o
método é MEDIA_LOTE e cada animal fica com a média (1 casa; `QTD_DIVERGENTE` quando as cabeças diferem da lista, média
fora da faixa recusada, peso por animal no lote = `CAMPO_NAO_SE_APLICA`); na individual, o peso é obrigatório. Cada
animal gera a linha EVENTO_ANIMAIS com efeito 0 e o peso (um FATO: precisa estar dentro de uma permanência do animal no
rebanho, inclusive o dia da entrada e o da saída — `FORA_DA_PERMANENCIA` pela linha do tempo) e uma linha PESAGENS
`{weight_id, animal_id, event_id, data_pesagem = event_date, peso_kg, metodo, tipo, observacoes}`. O payload leva
`peso_total_lote_kg`, `qtd_cabecas_lote` e `jejum: true | null`. Avisos (`avisosDaPesagem_`, depois da duplicidade
genérica e da lotação): POSSIVEL_DUPLICIDADE quando o animal já tem pesagem vigente no mesmo dia em outro lançamento
("0457 já tem pesagem em 13/11/2026 (412,5 kg, da compra). Gravar mesmo assim?") e PESO_IMPLAUSIVEL quando o ganho
diário contra a pesagem anterior (ou, no retroativo, contra a seguinte) sai de `gmd_plausivel_min_kg_dia` a
`gmd_plausivel_max_kg_dia` ("0457: 45,0 kg em 13/11/2026 contra 441,0 kg em 03/09/2026 (71 dias) dá -5,58 kg por dia, fora
da faixa esperada (de -1,0 a 2,0 kg por dia). Confira a digitação."). O peso atual e a data da última pesagem são da
projeção (o projetor já os tirava de PESAGENS: a última de qualquer método, inclusive no animal que saiu). Estorno ou
correção da entrada que deixaria uma pesagem fora da permanência e desfazer da importação com pesagem do animal
importado → CONFLICT com a pesagem. Resposta: `impactos.pesagem` (`WeightService.resumoDoPlano`; null nos outros tipos) na simulação e
`pesagem` (`WeightService.resultadoDoEvento`, seção 38) no registro e na correção da PESAGEM — a chave só existe nessa
resposta, e a dos outros tipos não mudou.

## 15. Serviços de cadastro e consulta (E1.7 e E1.8): `Config`, `AnimalService`, `PastureService`, `InventoryService`

Puros (só portas). Padrão comum: cada comando tem `comandoX(pedido)` (objeto para `UnitOfWork.run`) e `x(ctx, pedido)`
(= `UnitOfWork.run`); cada consulta tem `consultaX(dados)` (para `UnitOfWork.read`) e `x(ctx, dados)`. `pedido =
{idempotencyKey, dados, avisosAceitos, dataVersionEsperada}`. A resposta do comando fica em `dados` do resultado da
UnitOfWork; o reenvio com a mesma chave devolve a mesma forma (`reconstruir`). Erros: `VALIDATION` (detalhes por campo,
com os códigos citados abaixo), `NEEDS_CONFIRMATION` (avisos sem aceite), `NOT_FOUND` (registro que não existe mais),
`CONFLICT`, `CONFIG`, além dos da UnitOfWork. Indicador numérico (P9): `{valor, motivo, n, ...}`, com `motivo` ∈
`MOTIVO_INDICADOR_NULO` quando `valor` é `null`; zero só quando é zero de verdade (pasto vazio).
Testes: `tests/apoio-cadastros.js` — `ambienteCadastros(opcoes de apoio-eventos)` com `run/tentar('Modulo.comandoX',
dados, {chave, avisos})` (confere a projeção depois de cada comando), `ler(consulta)`, `lerCom(reads, tratador)`, `auditoria(filtro)`.

### 15.1 `Config` (parâmetros e cadastros de configuração)

| Membro | Contrato |
|---|---|
| `parametros(repo)` | `{chave: valor}` tipado das 45 chaves (NUMERO → número, BOOL → booleano, JSON → objeto, data validada). Chave ausente na aba (ou `repo` nulo/sem a aba) = padrão do código (Schema); célula vazia = `null`; célula inválida → `CONFIG`. `Timeline.parametros` delega aqui |
| `valor(repo, chave)` | Um parâmetro tipado; chave desconhecida → `INTERNAL` |
| `listar(repo)` | Tela de configurações, sem lançar: `{itens: [{chave, grupo, tipo, formato, descricao, padrao, texto, valor, origem: PLANILHA\|PADRAO, erro, faixa}], desconhecidas: [chave], codigos_aviso: CODIGOS_AVISO (13), politicas: [BLOQUEIA, AVISA, IGNORA]}` (a tela de parâmetros monta a política por código com eles) |
| `normalizar(chave, bruto)` | `{texto (célula), valor (tipado)}` ou `{erro: {codigo, mensagem}}`: tipo, faixa (`FAIXAS`), datas, `faixas_etarias_meses` (inteiros crescentes), `avisos_politica` (códigos de `CODIGOS_AVISO` → BLOQUEIA/AVISA/IGNORA). Vazio só em chave sem padrão |
| `planejarParametro(tx, chave, valor, justificativa?)` | Para outro comando: normaliza e põe no plano (altera a linha ou cria a que falta). `CONFIGURACOES` nas `reads`. Inválido → `VALIDATION` |
| `aplicarPolitica(params, avisos, coletor)` | `avisos_politica`: BLOQUEIA vira erro no coletor; IGNORA some; devolve os que ficam (AVISA) |
| `cadastros(repo)` / `LEITURAS_CADASTROS` | Para `sistema.bootstrap`: `{configuracoes (= listar), listas, categorias (por prioridade), cobertura, parceiros, contas (PLANO_CONTAS por ordem)}` |
| `comandoSalvar` — `config.salvar` | `dados: {valores: {chave: valor}, justificativa?}` (várias chaves, uma operação). Códigos: `CHAVE_DESCONHECIDA`, `TIPO_INVALIDO`, `FORMATO_INVALIDO` (inclusive fuso IANA), `VALOR_FORA_DA_FAIXA`, `VALOR_FORA_DA_LISTA`, `CAMPO_OBRIGATORIO`, `NAO_ENCONTRADO`/`PROPRIEDADE_INATIVA` (propriedade padrão), `DATA_FUTURA` (marco zero), `FAIXA_INVALIDA` (GMD mín ≥ máx). Marco zero com entrada/saída vigente → `CONFLICT` `MARCO_ZERO_EM_USO` (RN-101). Mudar `idade_desmama_padrao_meses` ou `data_marco_zero` reconstrói todas as projeções na fase C. Resposta `{chaves, itens}` |
| `comandoSalvarLista` / `salvarLista(ctx, pedido)` — `lista.salvar` | `dados: {lista_id?, lista, codigo?, rotulo, ordem?, ativo?, justificativa?}`. Código MAIÚSCULAS ASCII (derivado do rótulo se vazio), único na lista; ordem padrão = última + 10. Edição só de rótulo, ordem, ativo. Códigos: `CODIGO_REPETIDO`, `CAMPO_IMUTAVEL`, `CODIGO_RESERVADO`, `FORMATO_INVALIDO`. Resposta: o item |
| `comandoSalvarCategoria` / `salvarCategoria(ctx, pedido)` — `categoria.salvar` | `dados: {categorias: [{category_id?, campos}]}` ou `{category_id?, campos}`. Aviso `CATEGORIAS_SEM_COBERTURA` (lacunas na mensagem; política por código). Erros: `CAMPO_IMUTAVEL` (código), `CODIGO_REPETIDO`, `FAIXA_INVALIDA` (máxima ≤ mínima, ou máxima < 1 mês: ela é exclusiva), `VALOR_FORA_DA_FAIXA` (prioridade < 0), `CONDICAO_INCOMPATIVEL`, `PRIORIDADE_REPETIDA` (entre ativas), `CATEGORIA_EM_USO` (reclassificação manual vigente), `CAMPO_OBRIGATORIO`, `CAMPO_DESCONHECIDO`. Resposta `{categorias, cobertura}` |
| `comandoSalvarParceiro` / `salvarParceiro(ctx, pedido)` — `parceiro.salvar` | `dados: {partner_id?, campos: {nome, tipos (lista ou "A,B": FORNECEDOR, COMPRADOR, VETERINARIO, TRANSPORTADOR, ARRENDADOR, OUTRO), documento, telefone, endereco, observacoes, ativo}}` (03a, 4.8). Documento repetido → aviso `POSSIVEL_DUPLICIDADE`. Inativo sai dos seletores e é recusado como contraparte nova de evento (`PARCEIRO_INATIVO`); o tipo só filtra a tela. Resposta: o parceiro |

### 15.2 `AnimalService` (lista, ficha, edição, externo; idade, categoria e peso na leitura)

| Membro | Contrato |
|---|---|
| `leituras()`, `leitor(tx, {fonte?, parametros?})` | Abas do leitor e o leitor da consulta: `L = {tx, repo, f (Timeline.fonte, ou a `fonte` dada: o motor passa a sua, com a correção excluída e as linhas do lançamento), params, marcoZero, hoje, categorias, categoriaPorId, animais (vigentes), filhosMae, filhosPai, memo}` (`memo`: a categoria de cada animal em cada data, durante a leitura). A consulta que usa o leitor declara `acessoCru: true` (seção 13, `fonte`): todas as desta seção e das seções 15.3 e 15.4 declaram |
| `idadeEm(a, data)` | Meses completos; `null` sem nascimento ou antes dele |
| `perfilEm(L, a, data)` / `categoriaEm(L, a, data)` | Perfil em D (castração posterior não conta; parida = partos prévios, PARTO até D ou cria nascida até D; reclassificação vigente em D) → `EventService.classificarCategoria` → `{category_id, codigo, nome, manual}` ou `null` |
| `pesoVigente(L, a, data, categoria)` | `{kg, situacao: PESADO\|PESAGEM_VENCIDA\|SEM_PESAGEM\|SEM_PESO, estimado, data_pesagem, metodo, referencia_kg}` (desenho-base, seção 6) |
| `linhaLeve(L, a)`, `COLUNAS_LEVE` | Linha do store. Idade/categoria na data de referência (hoje; baixado: data da saída); `categoria_id` null no EXTERNO; `peso_vencido` só em ATIVO; `carencia_ate` (Fase 3, E3.3: `HealthService.carenciaHoje`, o último dia de carência do animal ATIVO hoje, ou null) |
| `consultaCargaInicial()` / `cargaInicial(ctx)` | ATIVOS + EXTERNOS em colunas: `{data, n, colunas, valores: {coluna: [..]}}` (ordem de `codigo_interno`) |
| `consultaListar({situacoes?})` — `animal.listar` | Mesmo formato; padrão = baixados (VENDIDO, MORTO, DESCARTADO, BAIXADO_AJUSTE, HISTORICO); PENDENTE/ANULADO → `VALIDATION` |
| `consultaFicha({animal_id, geracoes?})` — `animal.ficha` | `{animal_id, data, geral (A; `identificacoes: [{tipo, codigo, data_inicio, data_fim, motivo, remocao, event_id}]`, na ordem das identificações por tipo, com a linha da retirada marcada `remocao`), genealogia (B), localizacao (C), pastos (D: `periodos` [início, fim) com dias, evento de `entrada` e de `saida` — entrada, transferência, correção de localização, saída —, e `por_pasto: [{pasture_id, pasto_nome, dias, periodos, atual}]`), peso (E), sanitario (F), reprodutivo (G), financeiro (H), eventos (I: linha do tempo com status, vigente, anulado_por, ajustes; no parto aparece também na mãe, papel MATRIZ), anexos (J: ANEXOS ativos do animal)}`; todo bloco traz `entregue`; E (peso) é `WeightService.blocoFicha` desde a E3.1 (seção 38; no EXTERNO, `{entregue: true, externo: true, serie: [], intervalos: []}`) e F (sanitário) é `HealthService.blocoFicha` desde a E3.3 (seção 39; no EXTERNO, `{entregue: true, itens: [], carencia: null, proximas: [], custo_total: null}`); G é `ReproductionService.blocoFicha` (seção 24: parte de partos, `parcial: true`); H é `FinancialService.blocoFicha` (seção 26) com `parcial: true` e `pendente: {modulo: 'FINANCEIRO', fase: 4, mensagem}`. Genealogia: `{sem_genealogia, mae, pai, arvore (nós {..., confianca, confirmado, geracao, disponivel, tem_ancestrais, mae, pai}), filhos [{..., papel MAE\|PAI, confianca}]}`; `geracoes` 1–6 (padrão 3). `NOT_FOUND`; `VALIDATION` |
| `comandoEditar` — `animal.editar` | Um formulário só. `dados: {animal_id, campos, justificativa?, justificativa_aviso?}`; só o que muda é gravado. `nome, raca, observacoes, foto_anexo_id` → AUDITORIA; campos de `EventCatalog.CAMPOS_CORRIGIVEIS` → evento AJUSTE_INVENTARIO/CORRECAO_CADASTRO datado de hoje, com todas as regras do motor (justificativa obrigatória: `CAMPO_OBRIGATORIO`), NA MESMA operação da auditoria. EXTERNO: sexo e nascimento por AUDITORIA (`AuditService.alteracao(..., {externo: true})`), demais sensíveis `CAMPO_NAO_SE_APLICA`. `brinco`, pasto, situação, colunas calculadas → `CAMPO_NAO_EDITAVEL` (mensagem com o caminho certo); `ANEXO_INVALIDO`; `CAMPO_DESCONHECIDO`. Resposta `{animal_id, event_id, correcoes, cadastro, animal (linha leve)}`; nada muda → `semAlteracao` |
| `comandoCadastrarExterno` — `animal.cadastrarExterno` | `dados: {campos: {nome*, sexo*, raca, data_nascimento, data_nascimento_confianca, observacoes}}`; nome repetido entre externos → aviso `POSSIVEL_DUPLICIDADE`; linha de ANIMAIS nasce na fase C (AUDITORIA CRIAR), situação EXTERNO. Resposta `{animal_id, animal}` |

### 15.3 `PastureService` (propriedades, pastos, painel)

| Membro | Contrato |
|---|---|
| `comandoSalvarPropriedade` / `salvarPropriedade(ctx, pedido)` — `propriedade.salvar` | `dados: {property_id?, campos: {nome, descricao, localizacao, area_total_ha, status}}`. `NOME_REPETIDO`; INATIVO → `PROPRIEDADE_COM_PASTOS` / `PROPRIEDADE_PADRAO`. A primeira vira `propriedade_padrao_id` se ele estiver vazio. Resposta: a propriedade |
| `comandoSalvarPasto` — `pasto.salvar` | `dados: {pasture_id?, campos: {property_id (criação), nome, identificacao, area_hectares, tipo_capim, capacidade_estimada_ua_ha, capacidade_estimada_cabecas, posse (PROPRIO), arrendador_id, observacoes, status}}`. `ARRENDADOR_SEM_ARRENDAMENTO`, `NAO_ENCONTRADO`, `PROPRIEDADE_INATIVA` (na criação e, revisão final, na reativação: pasto não volta a ativo dentro de propriedade desativada), `NOME_REPETIDO` (ativos da propriedade), `CAMPO_IMUTAVEL` (propriedade), `PASTO_COM_ANIMAIS`. Resposta: o pasto |
| `consultaPainel({pasture_id, data?, periodo_inicio?, periodo_fim?})` — `pasto.painel` | Cabeçalho do pasto + `{data, motivo, cabecas, machos, femeas, por_categoria, sem_categoria, peso_vivo_total, peso_medio, ua: {valor, motivo, n, estimado, ua_peso_kg, partes: {pesada, pesagem_vencida, sem_pesagem: {cabecas, peso_kg, ua}}, sem_peso, rotulo}, ua_ha, capacidade, ocupacao_pct: {valor, motivo, n, base: UA_HA\|CABECAS, estimado}, acima_da_capacidade: {ua_ha, cabecas}, animais (com `no_pasto_desde`, `no_rebanho_desde`, categoria, idade e peso vigente em D), permanencia?, parametros}`. Data = fim do dia D (≥ marco zero; antes → nulos com `ANTERIOR_AO_MARCO_ZERO`); futura → `VALIDATION`; `NOT_FOUND`. Com os dois `periodo_*` (fim ≤ hoje): `permanencia = {inicio, fim, inicio_efetivo, parcial, motivo, base_total, n, itens: [{animal_id, codigo_interno, brinco, sexo, dias, intervalos: [{inicio, fim, dias}]}]}` por `Timeline.diasPermanencia` (escopo PASTO), em ordem de dias; período incompleto (`CAMPO_OBRIGATORIO`), invertido (`FAIXA_INVALIDA`), futuro (`DATA_FUTURA`) → `VALIDATION` |
| `consultaListar({property_id?, incluir_inativos?, data?})` — `pasto.listar` | Cartões (o painel sem `animais`), por nome, na posição ao fim do dia `data` (padrão hoje; a mesma regra do painel: antes do marco zero, os nulos com `ANTERIOR_AO_MARCO_ZERO`; data futura `DATA_FUTURA`, inválida `FORMATO_INVALIDO` → `VALIDATION`). Sem `incluir_inativos`, entra também o pasto desativado que tinha animal em `data` (02, política `escrita`; seção 46): as cabeças da data fecham com o rebanho dela |
| `lotacao(pasto, composicao)` | Pura: UA/ha (`SEM_VALOR_DE_REFERENCIA` sem área), ocupação por UA/ha ou por cabeças; sem capacidade → `null`; `acima_da_capacidade: {ua_ha, cabecas}` (UA/ha na precisão da capacidade, 4 casas; cabeças exatas; true/false, null sem como comparar) — a regra do aviso de lotação |

### 15.4 `InventoryService` (posição, visão geral, alertas)

| Membro | Contrato |
|---|---|
| `presentes(L, data)` | `{motivo, itens: [{animal, pasture_id, property_id, no_rebanho_desde, no_pasto_desde}]}` pelo replay até o fim de D (`Timeline.presentesEm`; a propriedade é a do pasto, ou a do evento de entrada sem pasto); sem marco zero `DADOS_INSUFICIENTES`, antes dele `ANTERIOR_AO_MARCO_ZERO` (itens `null`) |
| `presentesNoDia(L, data)` | A mesma forma: no rebanho em algum momento de D (entrada e saída do dia contam), com o pasto de antes das saídas do dia (`Timeline.pastoAntesDaSaida`): quem pode receber um fato datado de D |
| `compor(L, itens, data, {animais}?)` | `{cabecas, machos, femeas, por_categoria (por prioridade), sem_categoria, peso_vivo_total, peso_medio: {valor, motivo, n, estimado, pct_estimado, unidade}, ua, animais?}`; peso vigente em D = o último peso conhecido até D (entrada, compra, nascimento, venda; as pesagens da Fase 3 pela mesma regra) dentro de `peso_validade_dias`, vencido ou ausente o de referência da categoria (estimado); sem peso → fora da UA e do peso médio, contado (`sem_peso`); grupo vazio: peso e UA zero, peso médio null |
| `posicao(L, data, filtros?)` | `{data, marco_zero, motivo, filtros, etiquetas, cabecas, por_sexo: {M, F}, por_pasto: [{pasture_id, nome, cabecas}], sem_pasto, por_categoria, sem_categoria, peso_vivo_total, ua, peso_medio, por_situacao}`. Filtros `{property_id, pasture_id, sexo, category_id}` (07, seção 9: pasto e categoria do animal em D) valem para cabeças, peso e UA; por sexo ignora o de sexo, por pasto o de pasto, por categoria o de categoria (tratamento E, com `etiquetas.por_sexo` "todos os sexos", `por_pasto` "todos os pastos", `por_categoria` "todas as categorias"); `por_situacao` (`Timeline.inventario`) é do rebanho inteiro (`etiquetas.por_situacao` com filtro). Antes do marco zero: tudo null com o motivo |
| `consultaPosicao({data?, property_id?, pasture_id?, sexo?, category_id?, animal_id?})` — `inventario.posicao` | `posicao` na data; com `animal_id` (filtros ignorados): `{data, animal_id, presente, pasture_id, situacao, no_rebanho_desde, no_pasto_desde, entrada, saida, sexo, idade_meses, categoria: {category_id, codigo, nome, manual}, peso (pesoVigente), motivo}` — categoria, idade e peso só se presente em D. Futura/inválida, sexo fora de M/F → `VALIDATION`; animal, pasto, propriedade ou categoria inexistente → `NOT_FOUND` |
| `consultaVisaoGeral({data_inicio?, data_fim?, property_id?, pasture_id?, sexo?, category_id?})` — `dashboard.obter` (até a Fase 5, E5.1: saiu do `InventoryService`; o painel inteiro é o `DashboardService`, seção 73) | 07, seção 9, no recorte da Fase 2 (itens 1 a 10, 12, 15 e 16; G1, G6 e G7). Período: Df padrão hoje; Di padrão o primeiro dia do mês 11 meses antes do de Df (os últimos 12 meses); `periodo: {inicio, fim, inicio_efetivo, parcial, motivo}` (Df antes do marco zero → `ANTERIOR_AO_MARCO_ZERO` em tudo; começa antes → fluxos dele em diante, `parcial`). Devolve `posicao(Df, filtros)` + `geradoEm`, `periodo`, `pendencias: {sem_pasto, sem_brinco, sem_categoria}`, `titulos` (de hoje, sem filtros: `etiquetas.titulos`), `movimento: {nascimentos, compras, vendas, mortes, descartes, baixas_contagem: {cabecas, eventos, valor? (compras: valor dos animais; vendas: receita — o que coube a cada animal no lançamento principal, COMPRA_ANIMAIS ou VENDA_ANIMAIS, pelas alocações do rateio vigente; nunca `valor_individual`, que é só base de rateio: desenho-base §7), motivo}}` (linhas vigentes de D0 em diante; filtros pelo animal no dia do evento: destino na entrada, origem na saída), `receita_vendas: {valor, motivo, n, nao_atribuida, base: LANCAMENTOS\|ALOCACOES}` (Σ RECEITA_VENDA_ANIMAIS por competência; Pr pelo lançamento; com Pa, S ou C só a parte alocada a animais do filtro — tratamento A; lançamento com `pasture_id` conta inteiro para o seu pasto), `series: {rebanho: [{mes, data, cabecas, motivo}], nascimentos_mortes: [{mes, inicio, fim, parcial, nascimentos, mortes, motivo}], compras_vendas: [{mes, inicio, fim, parcial, compras, valor_compras, vendas, valor_vendas, motivo}]}` (mês todo antes do marco zero: null com o motivo). Nos fluxos, zero é informação. Erros: `VALIDATION` (`FORMATO_INVALIDO`, `DATA_FUTURA` em `data_fim`, `FAIXA_INVALIDA`, sexo), `NOT_FOUND` (filtro inexistente) |
| `consultaElegiveis({tipo, subtipo?, data?, pasture_id?})` — `inventario.elegiveis` | Animais elegíveis a um tipo ativo cujo `filtro_elegiveis.situacao` é ATIVO (transferência, nascimento, venda, morte, descarte, identificação, marcação), pela linha do tempo na data: movimento e saída (transferência, venda, morte, descarte; `MOVIMENTO_OU_SAIDA`) = no rebanho ao fim de D; fato (parto, identificação, marcação e os das fases seguintes) = no rebanho em algum momento de D, o dia da saída contando como na validação (RN-017: a vaca que morre no parto é elegível ao parto desse dia), no pasto em que estava antes das saídas do dia (`presentesNoDia`); no pasto pedido, com o `sexo` do filtro. `{data, tipo, pasture_id, motivo, n, itens: [{animal_id, codigo_interno, brinco (o em uso NA data: o do retrato em D, `AnimalService.retratoEm`, pela regra de `Timeline.brincoEm`; seções 44 e 46), brinco_hoje (o da projeção de hoje), sexo, pasture_id}]}`; antes do marco zero (ou sem ele) `n`/`itens` null com o motivo. `VALIDATION` (`TIPO_SEM_ELEGIVEIS`, data inválida ou futura), `NOT_FOUND` (pasto) |
| `posicaoEm(ctx, dados)`, `elegiveis(ctx, dados)`, `visaoGeral(ctx, dados)`, `listarAlertas(ctx, estado)` | As formas `x(ctx, dados)` (= `UnitOfWork.read`) de `consultaPosicao`, `consultaElegiveis`, `consultaVisaoGeral` e `consultaAlertas` (`visaoGeral` saiu na Fase 5, E5.1: seção 73) |
| `consultaAlertas(estado)` — `alerta.listar` | `estado = {backup: {ultimo_em: ISO\|null}, integridade: {verificado_em, erros}\|null}` vem de quem chama (Maintenance/Api; fora da planilha). Devolve `{data, geradoEm, alertas: [{codigo, nivel AVISO\|ERRO, mensagem, n, ids, entidade}], nao_avaliados: [{codigo, motivo, mensagem}]}`; códigos `ALERTAS`: ATIVO_SEM_PASTO, SEM_BRINCO, SEM_CATEGORIA, NAO_LOCALIZADO (ATIVO com `nao_localizado`, marcado por MARCACAO/NAO_LOCALIZADO; some com a baixa na contagem ou a desmarcação), BACKUP_ATRASADO (`alerta_backup_atrasado_dias`; nenhum backup = alerta), INTEGRIDADE_COM_ERRO, IMPORTACAO_INCOMPLETA (IMPORTACOES `IMPORTANDO`). Parte do `estado` ausente vai para `nao_avaliados` |

## 16. `FileService` (plataforma: Drive v3 e UrlFetchApp)

**Porta `FileService.porta() → files`** (a `ctx.files`). Todo arquivo nasce pelo Drive v3 (`Drive.Files.create`,
`copy`, `update`); bytes só pela rota REST `alt=media` (UrlFetchApp com `ScriptApp.getOAuthToken()`). `pasta` ∈ `raiz`
(ERP Pecuário), `backups`, `exportacoes`, `anexos`, `testes`.

| Membro | Contrato |
|---|---|
| `garantirPastas() → {raiz, backups, exportacoes, anexos, testes, criadas: [nomes]}` | Reencontra pelo ID de `DRIVE_FOLDERS`, depois pelo nome na pasta-mãe; senão cria. Regrava `DRIVE_FOLDERS` só se mudou. Falha do Drive → `CONFIG` com a instrução do escopo `drive` |
| `pastas()` | Os IDs (garante na primeira chamada da execução) |
| `obter(id) → File \| null` | Metadados (`id, name, mimeType, createdTime, modifiedTime, appProperties, size, trashed, parents`); 404 → `null` |
| `criarPlanilha(nome, pasta, appProperties) → id` | Planilha nova pelo Drive (nunca `SpreadsheetApp.create`) |
| `copiar(id, {nome, pasta, appProperties, descricao}) → {id, name, createdTime, appProperties}` | Cópia pelo Drive |
| `lixeira(id) → booleano` | `trashed = true`; inexistente → `false` |
| `listar(pasta, {appProperties: {k: v}, criadoAntesDe, mimeType}?)` | Fora da lixeira, todas as páginas, por `createdTime`: `[{id, name, mimeType, createdTime, modifiedTime, appProperties, size}]` |
| `guardarArquivo({nome, mimeType, base64 \| texto, pasta, appProperties}) → {id, tamanho}` | Base64 vazio ou ilegível → `VALIDATION` |
| `guardarAnexo({nome, mimeType, base64, miniaturaBase64, appProperties}) → {drive_file_id, thumb_drive_file_id, tamanho_bytes}` | Na pasta Anexos; acima de `TAMANHO_MAX_ANEXO` (5 MB) o arquivo vai para a lixeira e `VALIDATION` |
| `lerBytes(id) → {base64, mimeType, tamanho}` | 404 (inclusive arquivo que o app não criou) → `NOT_FOUND`; outro código → `INTERNAL` com `causa` |
| `textoDeBase64(base64, codificacao) → texto` | UTF-8, ISO-8859-1 (LATIN1), WINDOWS-1252, US-ASCII; tira o BOM; outra → `VALIDATION` |
| `sondar() → {ok, passos: [{passo, ok, erro}]}` | SP-02: criar, copiar, ler, listar e lixeira na pasta Testes |

**Anexos (rotas `anexo.*`; ANEXOS: TEMPORARIO → ATIVO → REMOVIDO).** O arquivo vai ao Drive ANTES do comando; a linha
nasce na fase C (`AuditService.criacao`). Arquivo cujo comando não vale vai para a lixeira (só quando
`UnitOfWork.status` diz FALHOU ou INEXISTENTE; na dúvida, a limpeza diária decide pela planilha). appProperties dos
arquivos: `erp_tipo = ANEXO`, `erp_banco`, `erp_entidade`, `erp_entity_id`. `LEITURAS_ANEXO` = ANEXOS, ANIMAIS,
EVENTOS, FINANCEIRO, IMPORTACOES: tudo o que um comando de anexo pode ler (`ENTIDADES_ANEXO`, na mesma ordem sem ANEXOS);
cada comando declara só o necessário (`anexo.adicionar`: ANEXOS, EVENTOS e a aba do dono; `anexo.remover`: ANEXOS, ANIMAIS
e EVENTOS). `MIME_ANEXO` = `image/jpeg`, `image/png`,
`image/webp`, `image/gif`, `application/pdf` (animal, evento e lançamento; a importação aceita qualquer tipo). Anexo de
evento (EVENTOS) e de lançamento financeiro (FINANCEIRO) leva o `event_id` do evento (no lançamento, o evento que o
criou): é linha filha (vale enquanto o evento vale) e, com o evento estornado ou corrigido, continua **consultável** como
histórico (seção 32).

| Função | Contrato |
|---|---|
| `adicionarAnexo(ctx, {idempotencyKey, dados: {entidade (ANIMAIS\|EVENTOS\|FINANCEIRO\|IMPORTACOES), entity_id, tipo, descricao, nome_arquivo, mime_type, conteudo_base64, miniatura_base64, temporario, definir_como_foto}})` | `{dados: anexo, duplicado, opId, dataVersion}` (comando com acesso cru). Envio malformado → `VALIDATION` antes de subir (`VALOR_FORA_DA_LISTA`, `CAMPO_OBRIGATORIO`, `FORMATO_INVALIDO`; tipo fora de `MIME_ANEXO` ou FOTO que não é imagem → `TIPO_ARQUIVO_INVALIDO`; acima de 5 MB); dono inexistente, de gravação que falhou ou animal anulado → `NOT_FOUND`; evento ou lançamento que já não vale → `VALIDATION` `JA_ANULADO`; evento ESTORNO → `ESTORNO_SEM_ANEXO` (nos três, o arquivo já subido vai para a lixeira); reenvio de chave confirmada não sobe de novo. `definir_como_foto` (só FOTO de animal) grava `ANIMAIS.foto_anexo_id` (auditado) |
| `promover(tx, [anexo_id]) → n` | Dentro do tratador do comando dono (ANEXOS nas `reads`): TEMPORARIO → ATIVO. Inexistente ou REMOVIDO → `VALIDATION` |
| `removerAnexo(ctx, {idempotencyKey, dados: {anexo_id, justificativa}})` | REMOVIDO (a linha fica; a justificativa vai na AUDITORIA); tira a foto da ficha se era ela; arquivo e miniatura vão para a lixeira depois do commit, **salvo** se outra linha consultável ainda usa o mesmo arquivo (o histórico de um evento corrigido). Inexistente ou inerte → `NOT_FOUND`; já removido → `VALIDATION` `JA_REMOVIDO` (só ele); de evento estornado ou corrigido → `JA_ANULADO` (é histórico); sem justificativa → `CAMPO_OBRIGATORIO` |
| `obterAnexo(ctx, {anexo_id, miniatura})` | `{dados: {anexo (com `vigente`), miniatura, data_url}, dataVersion}`; o de evento estornado ou corrigido também (`vigente = false`); removido, inexistente ou inerte (gravação que não confirmou) → `NOT_FOUND` |
| `anexoPublico(linha, vigente?)` | `{anexo_id, entidade, entity_id, event_id, financial_id (= entity_id na entidade FINANCEIRO), nome_arquivo, mime_type, tamanho_bytes, tipo, descricao, status, tem_miniatura, vigente, created_by, created_at}`; sem `vigente`, vale o status (não REMOVIDO) |
| `consultavel(cru, linha) → booleano` | A linha existe, não foi removida e, com `event_id`, o evento teve a operação confirmada (CONFIRMADO, ESTORNADO, CANCELADO); a inerte de gravação que falhou não é |
| `anexosDoEvento(cru, event_id) → [anexoPublico]` | Para `evento.obter`: os ATIVOS consultáveis com o `event_id` (do evento e dos lançamentos dele), por `created_at`; `vigente` = o evento vale |
| `anexosDoSubstituto(tx, original_id, {event_id, lancamentos: {financial_id original: financial_id substituto}}) → [linhas de ANEXOS]` | Dentro da correção: uma linha nova por anexo ATIVO do original, filha do substituto (fase A), mesmo `drive_file_id`/miniatura, `created_by`/`created_at` do envio; lançamento sem correspondente → o anexo vai para o evento |

## 17. `Maintenance` (plataforma: setup, backup, restauração, rotinas agendadas)

Script Properties: `SPREADSHEET_ID`, `TEST_SPREADSHEET_ID`, `DEMO_SPREADSHEET_ID` (bancos por ambiente: `AMBIENTES =
{PRODUCAO, TESTE, DEMO}`), `OWNER_EMAIL`, `DRIVE_FOLDERS`, `IO_PRIMITIVE` (forma de gravação da produção),
`IO_PRIMITIVE:<id>` (a de um banco de teste ou de demonstração; nunca mexe na de produção), `IO_PRIMITIVE_RELATORIO`
(resumo do corpus da produção), `DATA_VERSION:<id>`, `PENDING_OP:<id>`, `INTEGRIDADE:<id>` (resumo da última verificação
completa `{gerado_em, ok, erros, alertas}`, gravado pelo próprio `AuditService.verificarIntegridade`: semanal, sob
demanda, fim do setup, restauração e confirmação do reparo). Backup = arquivo na pasta Backups com appProperties
`erp_tipo = BACKUP`, `erp_banco`, `erp_ambiente` (PRODUCAO, TESTE ou DEMO: a "linhagem" do banco, que sobrevive à
troca de ID na restauração), `erp_data` (yyyy-MM-dd no fuso), `erp_motivo`, `erp_instante`. A guarda
`assertOwner_` das funções públicas é do Code.js; os handlers dos gatilhos montam o contexto com `contexto()`.

| Função | Contrato |
|---|---|
| `contexto({banco, ambiente, usuario, fuso, props}?)` | Contexto com portas reais: banco do `ambiente` (padrão PRODUCAO = `SPREADSHEET_ID`; TESTE/DEMO = `TEST_`/`DEMO_SPREADSHEET_ID`) ou `banco`; forma de gravação por `primitivaDoBanco`; `FileService.porta()`, `Timeline.porta()`; `props` = retrato já lido. Sem banco → `CONFIG` (para TESTE/DEMO, com a instrução de rodar `runAcceptanceTests`); ambiente desconhecido → `VALIDATION` |
| `chaveDoAmbiente(ambiente)`, `primitivaDoBanco(props, banco)` | Chave de Script Properties do banco do ambiente; forma de gravação: `IO_PRIMITIVE:<banco>` → `IO_PRIMITIVE` → `Database.PRIMITIVAS[0]` |
| `setup({usuario, fuso, tabelas, ambiente})` | `ambiente` TESTE/DEMO: o banco nasce na pasta Testes ("ERP Pecuário — BASE DE TESTE", `erp_ambiente`), vai para `TEST_`/`DEMO_SPREADSHEET_ID` e a forma de gravação para `IO_PRIMITIVE:<banco>`; `IO_PRIMITIVE` e `IO_PRIMITIVE_RELATORIO` de produção não mudam. 06, seção 4, idempotente: dono (`OWNER_EMAIL` na primeira vez; outro → `DENIED`) → lock (`LOCKED`) → pastas e sonda do Drive (`CONFIG` com a contingência) → backup cru do banco existente (SETUP; banco registrado sumido → `CONFIG`, nunca cria outro) → corpus numa planilha temporária na pasta Testes, que vai para a lixeira (nenhuma passa → `CONFIG`, banco intocado) → banco pelo Drive → abas na dimensão exata (a aba padrão vazia do banco novo sai) → colunas ao final → sementes por chave natural num comando (`anexaSemPai`, AUDITORIA `MANUTENCAO`) → fuso de `CONFIGURACOES.fuso` e locale `pt_BR` → SCHEMA_META (colunas do sistema na ordem real; `versao` sobe quando cresce) → contadores → gatilhos → proteção "somente aviso" → integridade. `tabelas` = definições que substituem as do Schema (migração; teste do esquema da fase seguinte). Devolve `{banco, banco_criado, pastas, drive, backup, primitiva: {primitiva, resultados: [{primitiva, ok, divergencias, erro}]}, abas: {criadas, colunas_acrescentadas, removidas}, sementes: {CONFIGURACOES, LISTAS, PLANO_CONTAS, CATEGORIAS}, fuso, schema_meta: {criadas, atualizadas}, contadores: {proximo_event_seq, proximo_codigo_interno}, gatilhos, protecoes, integridade}` |
| `backup(ctx, {motivo})` | `MOTIVOS_BACKUP`: DIARIO, SOB_DEMANDA (padrão), SETUP, IMPORTACAO, RESTAURACAO. `UnitOfWork.exclusivo` (lock, recuperação, flush) e cópia pelo Drive; o DIARIO aplica a retenção. `{backup: {id, nome, data, instante, motivo}, retencao}`. Falha da cópia → `CONFIG` com instrução |
| `listarBackups(ctx, {todos}?)` | Deste banco e dos anteriores do mesmo ambiente (os de antes de uma restauração; união por `erp_banco` e `erp_ambiente`), ou de todos, do mais novo: `[{id, nome, data, instante, motivo, banco, ambiente}]`. A retenção, o `estado` (lista para restaurar, `ultimo_backup`) e o alerta BACKUP_ATRASADO usam esta lista |
| `aplicarRetencao(ctx) → {mantidos, removidos: [nome]}` | Os `backup_retencao_diarios` DIARIO mais recentes; dos mais antigos, o último de cada mês nos `backup_retencao_mensais` meses mais recentes; os demais motivos ficam o mesmo número de dias; o resto vai para a lixeira |
| `restaurar(ctx, {dados: {backup_id, justificativa}})` | `justificativa` obrigatória (`VALIDATION` `CAMPO_OBRIGATORIO`, como na tela); backup de outro ambiente (base de teste no lugar da real e vice-versa) → `VALIDATION` `BACKUP_DE_OUTRA_BASE`. 06, seção 10: cópia do backup pelo Drive (pasta raiz, `erp_tipo = BANCO`); `DATA_VERSION` do novo = maior das duas + 1; marcador do novo ANTES de trocar a propriedade do banco em uso (`SPREADSHEET_ID`, ou `TEST_`/`DEMO_` quando é a do contexto; a `IO_PRIMITIVE:<id>` do banco de teste passa para o novo); `recoverAll`; AUDITORIA `MANUTENCAO` no novo; integridade. O anterior fica no Drive. `{banco_anterior, banco, backup, recuperacao, dataVersion, integridade}`. Erros: `NOT_FOUND` (não é backup), `LOCKED`, `CONFIG` |
| `limparExportacoes(ctx) → {removidas}` | Exportações com mais de `EXPORTACAO_VALIDADE_DIAS` (7) |
| `limparAnexos(ctx) → {temporarios, orfaos, arquivos_removidos}` | TEMPORARIO com mais de 24 h → REMOVIDO (comando auditado) e lixeira; arquivo deste banco na pasta Anexos sem linha em ANEXOS e com mais de 24 h → lixeira; arquivo de anexo REMOVIDO (ou só de linha inerte, de gravação que não confirmou) ainda fora da lixeira → lixeira, salvo se uma linha consultável o usa (`FileService.consultavel`) |
| `manutencaoDiaria(ctx)` | Corpo de `trgManutencaoDiaria`: backup DIARIO com retenção → exportações → anexos. Etapa que falha não impede as seguintes; vai para ERROS_LOG (`MANUTENCAO_<ETAPA>`) e no fim lança `INTERNAL` com `erro.relatorio`. Sem falha: `{backup, retencao, exportacoes, anexos, falhas: []}` |
| `integridadeSemanal(ctx)` | Corpo de `trgIntegridadeSemanal`: o relatório; resumo em `INTEGRIDADE:<banco>`; com erro, ERROS_LOG `INTEGRIDADE_COM_ERRO` |
| `listarGatilhos() → [{funcao, id}]` | Gatilhos do projeto que são deste sistema (diagnóstico SP-09, aceitação CT-11) |
| `garantirGatilhos(fuso) → {criados, removidos, total}` | Por nome da função: `trgManutencaoDiaria` diário às 3 h e `trgIntegridadeSemanal` aos domingos às 5 h, no fuso; cria o que falta, apaga duplicata |
| `estado(ctx)` | Tela de sistema: `{banco, primitiva, data_version, backups, ultimo_backup, integridade, gatilhos, alertas_estado}`; `alertas_estado` = `{backup: {ultimo_em}, integridade: {verificado_em, erros} \| null}`, o parâmetro de `InventoryService.consultaAlertas` |

## 18. `ImportService` (puro: importação de ANIMAIS e de eventos históricos)

Rotas `importacao.*` (com `permiteDuranteImportacao`, salvo `criar`); enquanto uma importação está IMPORTANDO, a
UnitOfWork recusa os demais comandos de negócio (`CONFLICT`). Uma importação em curso por vez (RN-032; desenho-base 16.8:
a exceção das rotas `importacao.*` vale para retomar, concluir e desfazer a que está em curso): o bloco 1 (VALIDADO →
IMPORTANDO) de outra é recusado com `CONFLICT` e detalhe `IMPORTACAO_EM_CURSO` (o nome do arquivo em curso); concluída
ou desfeita a primeira, a confirmação da segunda revalida e pede "valide de novo" se o resultado mudou. Cada lote é UMA operação de chave
`chaveBloco(import_id, n)` = `imp:<import_id>:<n>` (conclusão `:concluir`, desfazer `:desfazer`), com UMA ENTRADA_INICIAL
planejada por `EventService.planejarEntradaImportada`: os eventos só valem com IMPORTADO; até lá os animais ficam
PENDENTE (com os atributos declarados). Tamanho do bloco de validação e de importação = `importacao_lote_linhas`
(1 a 1000), fixado na confirmação em `relatorio_json.lote_linhas`.

`mapeamento` (gravado em `mapeamento_json`): `{colunas: {cabeçalho: campo}, confiancas: {data_nascimento, data_entrada,
mae, pai}, padroes: {castrado, reprodutor, origem, pasto (pasture_id), metodo_pesagem}}` — o padrão é escolha explícita
do dono; sem ele, vazio = desconhecido. Campos (`CAMPOS`): `brinco, nome, sexo, raca, data_nascimento, idade_meses,
data_nascimento_confianca, mae, mae_confianca, pai, pai_confianca, origem, castrado, reprodutor, partos_previos,
situacao_reprodutiva, data_prevista_parto, pasto, data_entrada, data_entrada_confianca, peso, metodo_pesagem,
valor_abertura, brinco_origem, rfid, sisbov, tatuagem, observacoes` (`mae`/`pai` = brinco do progenitor no arquivo ou no
rebanho; sem brinco, o progenitor do rebanho é achado pelo código interno `A-000123` ou pelo nome de um animal de
referência EXTERNO — RN-094: cadastrar o touro de sêmen e validar de novo; nome repetido entre externos reprova a linha
pedindo o código; `pasto` = nome ou identificação; raça por código ou rótulo de LISTAS). Obrigatório mapear `sexo` e `pasto` (ou
o padrão) e dar a confiança de nascimento, chegada, mãe e pai quando mapeados sem coluna de confiança. `formato`:
`{delimitador (',' ';' TAB '|'), codificacao, formato_data (dd/MM/yyyy, yyyy-MM-dd, MM/dd/yyyy, dd-MM-yyyy, dd.MM.yyyy;
ISO sempre aceito), decimal (',' ou '.')}`.

| Função | Contrato |
|---|---|
| `criar(ctx, {idempotencyKey, avisosAceitos, dados: {tipo: 'ANIMAIS', arquivo_nome, conteudo_base64 \| texto, formato}})` | Lê o arquivo (`VALIDATION`: vazio, só cabeçalho, coluna repetida, aspas abertas, mais de 20.000 linhas, formato), guarda o original no Drive e em ANEXOS (DOCUMENTO, ATIVO) e cria IMPORTACOES RASCUNHO com `arquivo_hash` (SHA-256 do texto). Mesmo arquivo já enviado → aviso `POSSIVEL_DUPLICIDADE`. Outro tipo → `VALIDATION` `TIPO_INDISPONIVEL`. `{dados: {import_id, status, cabecalho, amostra, total_linhas, sugestao}}` |
| `previaArquivo(ctx, {import_id})` | O mesmo, relido do Drive (retomar o assistente), + `mapeamento` gravado |
| `validarBloco(ctx, {idempotencyKey, dados: {import_id, bloco, mapeamento}})` | Relê e valida o arquivo INTEIRO (duplicidade no arquivo e na base, mãe e pai em duas passadas, ciclos, confiança, regras do catálogo e do marco zero) e grava só as linhas do bloco (anexa ou atualiza por `linha_num`). O bloco 1 recomeça e grava o mapeamento; os seguintes exigem o mesmo mapeamento e o anterior validado (`CONFLICT`). Linha: VALIDA, ERRO ou DUPLICADA com `erros_json` `[{codigo, campo, mensagem}]`. Última linha → VALIDADO. Sem marco zero → `CONFIG`. Devolve o estado (`obter`) |
| `importarBloco(ctx, {avisosAceitos, dados: {import_id, bloco, modo, aprovacao: {importar, ignorar}, ignorar_linhas, property_id, justificativa_aviso}})` | Bloco 1 = confirmação: revalida (resultado diferente do gravado → `CONFLICT` "valide de novo"); `TOTAL` só sem linha reprovada (`IMPORTACAO_TOTAL_RECUSADA`); `PARCIAL_APROVADO` exige `aprovacao` igual aos números de agora (`APROVACAO_DIVERGENTE`) e fica em AUDITORIA (justificativa com quem aprovou); `ignorar_linhas` → IGNORADA (não pode ser progenitor de linha que entra: `PROGENITOR_IGNORADO`). Ordem de importação: progenitor do arquivo antes do filho, depois a linha. Blocos em ordem (`CONFLICT`); bloco já gravado por outra chave → sem alteração. Linhas → IMPORTADA com `entity_id_gerado`/`event_id_gerado`. Avisos do motor (ex.: `IDADE_REPRODUTIVA`) → `NEEDS_CONFIRMATION` |
| `concluir(ctx, {dados: {import_id}})` | Exige todos os lotes (`CONFLICT`); backup IMPORTACAO ANTES; IMPORTADO (commit do arquivo inteiro), `finished_at`, reconstrução total das projeções. Devolve o relatório final. A recusa da trava na conclusão (o estado mudou depois da validação) diz que a importação continua em curso, bloqueando os outros lançamentos, e que só o desfazer resolve |
| `desfazer(ctx, {dados: {import_id, justificativa, justificativa_aviso?}, avisosAceitos})` | Qualquer estado menos CANCELADO → CANCELADO (nada se apaga; reconstrução total se havia eventos). IMPORTADO com lançamento, filho ou anexo posterior sobre os animais → `CONFLICT` com os detalhes (`conflito`; mensagem com o lançamento em palavras: "tem um lançamento posterior à importação: a correção de localização de 10/11/2026"). Cancelar lançamento que valia dentro do período financeiro fechado pede o aviso `PERIODO_BLOQUEADO` com `justificativa_aviso` (aviso da trava, seção 10.5, item 6; a tela mostra o "Vi e confirmo" e o campo da justificativa no próprio quadro do desfazer) |
| `consultaObter({import_id})` / `obter(ctx, dados)` | `{importacao, contadores: {total, conferidas, validas, erro, duplicadas, ignoradas, importadas, por_codigo}, blocos: {tamanho, total, importados, proximo}, validacao: {conferidas, completa}, pode: {validar, importar, concluir, desfazer}}` |
| `consultaLinhas({import_id, status, pagina, por_pagina})` | Pré-visualização: `{total, pagina, por_pagina, itens: [{linha_num, status, erros, dados_originais, interpretado, entity_id_gerado, event_id_gerado}]}`; na importação de eventos, cada item traz também `lancamento` = os `linha_num` (todas as páginas, em ordem) que formam o mesmo lançamento pela chave de agrupamento da validação (`null` na linha repetida no arquivo): deixar de fora vale para o lançamento inteiro (`GRUPO_PARCIAL`) |
| `consultaRelatorio({import_id})` | Relatório final: o estado + `aprovacao {modo, por, em, texto}`, `criados {animais, eventos, ativos}`, `reprovadas [{linha_num, status, erros, dados_originais}]`, `ignoradas`, `pendencias {sem_brinco, sem_nascimento}` |
| `consultaListar()` | `{itens, em_curso}` (a importação IMPORTANDO, para a faixa "importação incompleta") |
| Puras: `lerCsv(texto, delim)`, `interpretarArquivo(texto, delim) → {cabecalho, linhas: [{linha_num, valores}]}`, `sugerirMapeamento(cabecalho)`, `conferirMapeamento(m, cabecalho, pastosPorId)`, `validarLinhas(linhas, map, formato, contexto)` | `linha_num` conta o cabeçalho como 1 e as linhas em branco (é a linha da planilha do dono); célula além do cabeçalho fica em `#coluna_extra_N` e reprova a linha |

Revisão final: a mãe e o pai citados pelo brinco na importação de ANIMAIS são o animal que usava o número no marco zero
(os períodos de IDENTIFICACOES, `donoDoBrinco_`, a mesma resolução das importações de eventos); número em dois animais no
marco zero ou sem uso nele pede o código interno. A fêmea "prenhe" nascida no dia do marco zero é `PRENHA_SEM_IDADE`.

Códigos de linha — DUPLICADA: `BRINCO_JA_CADASTRADO` (o brinco em uso hoje; revisão 3: também o que outro animal usava no marco zero ou depois dele, num período já fechado — o animal do rebanho inicial o teria em dois ao mesmo tempo; os períodos são os de `Timeline.periodosDeBrinco`, e a mãe e o pai citados pelo brinco são o animal que o usava no marco zero pelos mesmos períodos — seção 46 —, por isso a validação lê IDENTIFICACOES, AJUSTES e EVENTOS, com acesso cru), `BRINCO_REPETIDO_NO_ARQUIVO`; ERRO: `MAE_NAO_ENCONTRADA`,
`PAI_NAO_ENCONTRADO`, `MAE_COM_ERRO`, `PAI_COM_ERRO`, `SEXO_DO_PROGENITOR`, `NASCIMENTO_DO_PROGENITOR`,
`PROPRIO_PROGENITOR`, `CICLO_GENEALOGICO`, `DATA_INVALIDA`, `FORMATO_INVALIDO`, `TIPO_INVALIDO`, `VALOR_FORA_DA_LISTA`,
`PASTO_NAO_ENCONTRADO`, `PASTO_INATIVO`, `COLUNAS_A_MAIS`, `CONFLITO_DE_CAMPOS`, `NASCIMENTO_DEPOIS_DA_ENTRADA`,
`ENTRADA_DEPOIS_DO_MARCO_ZERO`, `ENTRADA_ANTES_DO_NASCIMENTO`, `PREVISAO_PASSADA`, `CASTRADO_REPRODUTOR`,
`BRINCO_NAO_NUMERICO` e os do catálogo (`CAMPO_OBRIGATORIO`, `CAMPO_NAO_SE_APLICA`, ...).

### 18.2 Importação de eventos históricos (E2.10): COMPRAS, VENDAS, TRANSFERENCIAS, NASCIMENTOS, MORTES

`TIPOS_SUPORTADOS` = ANIMAIS + os cinco (`TIPOS_EVENTO`: tipo de importação → `event_type`, COMPRAS → COMPRA etc.) + os
quatro de manejo da Fase 3 (PESAGENS, SANIDADE, REPRODUCAO, OCORRENCIAS; seção 42): os dez do enum `TIPO_IMPORTACAO`. Mesmas rotas, chaves, estados e regras da seção 18 (TOTAL/PARCIAL_APROVADO, aprovação em
AUDITORIA, backup antes de concluir, IMPORTADO como commit, CANCELADO no desfazer); o que muda:

| Peça | Contrato |
|---|---|
| Modelo (`MODELOS[tipo]`, `modelo(tipo)`) | `{tipo, evento, rotulo, tipos, campos: [{campo, rotulo, tipo, escopo (EVENTO = do lançamento, basta numa linha do grupo; LINHA = do animal), obrigatorio, lista, opcoes}], confiancas, padroes, obrigatorios: [[campo, ...]] (um dos), agrupamento: {campo: 'grupo', obrigatorio, natural, ajuda}, formatos_data, delimitadores, codificacoes, max_linhas, cabecalho_modelo}`. `sugerirMapeamento(cabecalho, tipo)` reconhece os rótulos inteiros |
| Campos | COMPRAS: `grupo` (Nº da compra, obrigatório), `data`, `fornecedor` (parceiro por nome ou CPF/CNPJ), `finalidade`, negociação (`modalidade`, `base_peso`, `rendimento`, `rendimento_tipo`, `preco`, `criterio_rateio`, `justificativa_rateio`), `peso_total`, `valor_animais`, `frete` e `outros_custos` (um lançamento cada; 0,00 = "não houve", sem lançamento, como desconto e deduções da venda), `vencimento` + `parcelas` (N parcelas mensais iguais) + `forma_pagamento`, `gta`, `nota_fiscal`, `observacoes_lancamento`; por animal `brinco`, `codigo`, `brinco_origem`, `nome`, `sexo`, `raca`, nascimento/idade/confiança, `castrado`, `reprodutor`, `pasto`, `peso`, `metodo_pesagem`, `peso_carcaca`, `valor_individual`, `observacoes`. VENDAS: `grupo` (obrigatório), `data`, `comprador`, `finalidade`, `pasto_origem`, negociação, `peso_vivo_total`, `peso_carcaca_total`, `valor_bruto`, `desconto`, deduções `frete`/`comissao`/`funrural`/`outras_deducoes` com a marca de cada uma
(`frete_retido`, `comissao_retida`, `funrural_retido`, `outras_retidas`: "descontado pelo comprador", sim/não, também como
valor para todas as linhas em `padroes`; sim = `retida_pelo_comprador`, com o comprador como parceiro e o título no
recebimento, como no formulário; sem a marca, não descontada), parcelas; por animal `brinco`/`codigo`, `peso`, `metodo_pesagem`, `peso_carcaca`, `valor_individual`, `motivo_saida`. TRANSFERENCIAS: `data`, `pasto_origem`, `pasto_destino`, `gta`; `brinco`/`codigo`. NASCIMENTOS (uma linha por cria): `data`, `mae` (brinco), `pai` (brinco, código ou nome de animal de referência) + `pai_confianca`, `tipo_parto`, `pasto`; por cria `situacao` (vivo/natimorto), `sexo`, `brinco`, `nome`, `raca`, `peso`, `metodo_pesagem`. MORTES: `data`, `causa`, `diagnostico`, `responsavel`; `brinco`/`codigo` |
| Agrupamento | Linhas com o mesmo `grupo` formam um evento; sem ele, a chave natural (TRANSFERENCIAS: data + origem + destino; NASCIMENTOS: mãe + data; MORTES: cada linha). Linha idêntica a outra do arquivo fica DUPLICADA (`LINHA_REPETIDA_NO_ARQUIVO`) só quando identifica o animal (brinco, código ou brinco do vendedor; revisão final, achado 1): linhas iguais sem identificação são animais diferentes — gêmeos sem brinco em NASCIMENTOS, garrotes sem brinco da mesma compra em COMPRAS; a repetição do evento é pega por `EVENTO_JA_REGISTRADO` (e, no parto, pelo aviso `INTERVALO_PARTO_CURTO`). Campo do lançamento diferente entre as linhas → `CONFLITO_NO_GRUPO`; obrigatório do lançamento ausente em todas as linhas → `CAMPO_OBRIGATORIO`. O evento só entra inteiro: linha boa de grupo com problema → `LANCAMENTO_COM_ERRO` |
| Validação (`validarBloco`) | (Revisão final: cada evento do ensaio também passa pela trava de integridade, seção 10.5; as mensagens do motor saem na linguagem da planilha — sem "Linha N:" e, no frete, nos outros custos e nas deduções, com a coluna de origem no lugar de "Custo k"/"Dedução k".) Relê o arquivo inteiro e planeja TODOS os eventos, em ordem cronológica (data, primeira linha), num **ensaio**: um repositório em memória montado das linhas cruas da unidade, em que esta importação vale como concluída e cada evento planejado passa a valer para os seguintes (a segunda transferência parte do destino da primeira). Cada evento passa por `EventService.planejarEventoImportado` (regras do formulário; RN-090); o erro do motor volta para a linha pelo "Linha N" das mensagens ou pelo animal; CONFLICT com registro gravado vira motivo da linha. O animal é achado pelo código interno ou pelo brinco em uso NA DATA do evento (revisão 3; 05, RN-002/RN-004: o número tem dono por período, início ≤ data < fim, pelos períodos de `Timeline.periodosDeBrinco` — a regra única do brinco numa data, a da posição: o número corrigido por IDENTIFICACAO_INCORRETA vale desde o início do errado, e o errado não tem período; seção 46; em data anterior a todo uso do número — o histórico antes do marco zero citado pelo brinco da fotografia — vale o primeiro animal que o recebeu; número sem dono na data ou em dois animais → `ANIMAL_NAO_ENCONTRADO`/`CONFLITO_DE_CAMPOS` pedindo o código interno; a mãe e o pai do parto também) (na compra, não achado = animal novo; achado = volta ao rebanho ou compra histórica, com sexo e nascimento conferidos: `DIVERGE_DO_CADASTRO`). DUPLICADA: `LINHA_REPETIDA_NO_ARQUIVO` (linha idêntica) e `EVENTO_JA_REGISTRADO` (o animal já tem esse evento nessa data fora desta importação; na TRANSFERENCIA, só com a mesma origem e o mesmo destino — outra transferência do dia, como a volta B → A, é outro evento e recebe o aviso `POSSIVEL_DUPLICIDADE` do motor, como no formulário). Outros códigos: `ANIMAL_NAO_ENCONTRADO`, `ANIMAL_REPETIDO`, `PARCEIRO_NAO_ENCONTRADO`, `PARCEIRO_AMBIGUO`, `PASTO_NAO_ENCONTRADO`, `PAI_NAO_ENCONTRADO`, `CONFLITO_DE_CAMPOS` e os do motor. Reads: as do formulário de todos os tipos importáveis (`leiturasImportacao_`), com acesso cru |
| Confirmação e blocos (`importarBloco`, `comandoBloco(pedido)`) | Bloco 1 revalida tudo (diferente do gravado → `CONFLICT`); `ignorar_linhas` precisa cobrir o evento inteiro (`GRUPO_PARCIAL`) e não pode deixar outro evento sem aquilo de que depende (`DEPENDE_DE_LINHA_IGNORADA`, conferido por um segundo ensaio). Bloco = eventos inteiros, em ordem cronológica, até `importacao_lote_linhas` linhas (evento maior vai sozinho); `relatorio_json.tamanhos_blocos` (linhas por bloco) e `eventos` ficam fixados na confirmação. Cada bloco: ensaio com os blocos anteriores já gravados valendo, os eventos do bloco planejados em ordem e copiados para o plano real (uma operação, N eventos); evento que deixou de valer → `CONFLICT`; avisos do motor → `NEEDS_CONFIRMATION`. Linhas → IMPORTADA com `event_id_gerado` e `entity_id_gerado` (o animal da linha: o achado, o criado pela compra ou a cria viva; natimorto sem animal). `comandoBloco` devolve o comando pronto para `UnitOfWork.run` (varredura de quedas) |
| Desfazer | Com outra importação em curso (IMPORTANDO), desfazer uma concluída é recusado (`CONFLICT` `IMPORTACAO_EM_CURSO`, RN-032; desenho-base 16.8: as rotas `importacao.*` servem à que está em curso), porque os animais e eventos pendentes da outra não entram nas conferências. Importação de eventos concluída: bloqueado (`CONFLICT`, detalhe `DEPENDENTE` com `conflito.event_id`) por lançamento, filho, registro reprodutivo de que ele é o touro (revisão 3), valor alocado por outro lançamento ou anexo fora dela sobre animal que ela criou (a de ANIMAIS também); por correção (substituto vigente, de fora) de um evento dela — a cadeia de substituição é da importação: o dono estorna a correção antes; por registro de fora que a linha do tempo de um animal que ela só tocou deixaria de aceitar sem os eventos dela (ex.: a volta ao rebanho depois da venda importada); pelo que voltaria a esse animal e não cabe mais (`EventService.conferirRestauracao`: o brinco que hoje é de outro animal, a genealogia, a categoria desativada — detalhe `DEPENDENTE` com o registro que impede); e por parcela LIQUIDADA de um lançamento dela (`PARCELA_LIQUIDADA`) |
| Relatório final | `criados.animais` = animais que os eventos criaram (compra, cria viva); `criados.eventos`; `pendencias` sobre os criados; `reconciliacao` (abaixo) em todo tipo, também ANIMAIS (CT-12) |
| Reconciliação (`consultaReconciliacao()`, rota `importacao.reconciliacao`, acesso cru; RN-095) | O histórico de cada animal segue a ordem canônica (data, classe pelo tipo do evento — entrada 0, movimento ou fato 1, saída 2 —, posição na cadeia de substituição, `event_seq`): venda e transferência no mesmo dia, importadas em arquivos separados, dão o mesmo resultado em qualquer ordem. `evento` de cada divergência: `{event_id, tipo, subtipo, data, nome}`. Sem gravar e sem bloquear: para cada animal com registro anterior ao marco zero, a posição no marco zero recalculada pelo histórico (entrada: compra, cria, transferência; saída: venda, morte, descarte; pasto = último destino) × a declarada na fotografia (ENTRADA_INICIAL), com a decisão do dono pelos lançamentos que a ação recomenda datados do marco zero (revisão 3: a correção de localização muda o pasto declarado; a baixa na contagem tira o animal da fotografia; a divergência tratada sai do relatório; revisão 4: a outra entrada do animal datada do marco zero o põe na fotografia — é o caminho de FORA_DA_FOTOGRAFIA —, e o animal da fotografia baixado na contagem do marco zero não vira divergência pelo histórico que o punha na fazenda, nem na conta do pasto). A explicação de FORA_DA_FOTOGRAFIA cita a última entrada ou movimento antigo, ou o parto antigo em que o animal é a mãe (revisão 4: nunca erro interno). A ação de FORA_DA_FOTOGRAFIA dá só o que o sistema aceita: lançar "Outra entrada" datada do marco zero, ou importar a venda ou a morte antiga (revisão final: na cria de parto antigo, quando a fotografia tem um animal nascido no mesmo dia, da mesma mãe ou sem mãe informada, e sem parto, a divergência traz `mesmo_animal` e a ação manda estornar o parto antigo ou desfazer a importação dele, nunca "Outra entrada", que poria o bezerro duas vezes); o descarte antigo ainda não tem registro (limitação 7 do relatório da fase), e a divergência continua na lista. `{marco_zero, resumo: {na_fotografia, com_historico, divergencias, por_codigo, pastos_divergentes, sem_animal, bloqueia: false}, animais: [{animal_id, codigo_interno, brinco, codigo (SAIDA_HISTORICA_NA_FOTOGRAFIA \| PASTO_DIVERGENTE \| FORA_DA_FOTOGRAFIA), declarado: {no_rebanho, pasture_id, pasto}, recalculado, explicacao, acao (o que fazer: aceitar a fotografia é o padrão; corrigir pelos eventos de correção), evento: {event_id, tipo, data}}], pastos: [{pasture_id, pasto, declarado, recalculado, diferenca, animais, explicacao}], sem_animal: [{import_id, arquivo_nome, tipo, linha_num, mensagem}] (brinco citado em linha de evento sem animal: `ANIMAL_NAO_ENCONTRADO` de importação não cancelada)}`. A decisão sobre cada divergência é registrada pelos próprios lançamentos (correção de localização, baixa na contagem, estorno do registro antigo) ou fica a fotografia |

### 18.1 Apoio aos testes de sistema (`tests/apoio-sistema.js`)

`sistema({order, semCadastro, config})`: o banco nasce pelo `Maintenance.setup`; sem `semCadastro`, um comando auditado
cria a propriedade `PROP`, os pastos `PASTOS.A` e `PASTOS.B` (identificação `P-B`) e grava `data_marco_zero =
2026-01-01`, `propriedade_padrao_id` e o que vier em `config`. Helpers: `ctx()` (portas reais, com `files`), `exec(fn)`,
`tentar(fn)`, `read(q)`, `tabela(aba, banco?)`, `evento(acao, dados, chave)`, `integridade()`, `conferirProjecoes()`,
`editar(aba, id, coluna, valorCru)` e `apagarLinha(aba, id)` (edição à mão no fake); `situacoes(relatorio)`.

## 19. `Api` (plataforma: guarda de dono, roteador, contexto, envelope, rascunho, páginas)

**Pedido** (`google.script.run.api(pedido)`): `{rota, dados (objeto; padrão {}), idempotencyKey (texto ≤ 200; obrigatória
em comando), avisosAceitos ([código] ou [{codigo, animal_id, justificativa}]; vira a lista de códigos), dataVersionEsperada
(inteiro), ambiente (PRODUCAO padrão | TESTE | DEMO)}`. O banco vem SEMPRE do ambiente (Script Properties), nunca de um ID
enviado pelo cliente. Pedido malformado → `VALIDATION` com `details[0].campo` (rota, dados, idempotencyKey, avisosAceitos,
dataVersionEsperada, ambiente).

**Envelope** (sempre; `api()` nunca lança): `{ok: true, data, meta}` ou `{ok: false, error: {code, message, details}, meta}`,
copiado por JSON (nenhum `Date`, função ou `undefined` sai). `meta = {dataVersion (versão do banco do ambiente, ou null sem
banco/DENIED/rascunho), appVersion (= package.json), serverTime (ISO UTC)}`; em comando também `duplicado` (booleano),
`opId`, e `semAlteracao`/`recuperada` quando a UnitOfWork os devolve. `data` = o `dados` do serviço. Exceção que não é
`AppError` (ou `INTERNAL`): mensagem genérica de `Validation`; o detalhe vai para o log de execuções e para ERROS_LOG
(`codigo = API_<code>`, `contexto = api:<rota>`).

| Membro | Contrato |
|---|---|
| `tratar(pedido, guarda?)` | O roteador. `guarda = {usuario}` (já conferido por Code.js) ou `{erro}` (vira envelope DENIED); sem guarda, confere aqui |
| `assertOwner({props, evento}?) → e-mail` | 01, seção 4.2: e-mail ativo = dono (`OWNER_EMAIL`, senão o usuário efetivo; sem diferença de maiúsculas); vazio → `DENIED` com a instrução, salvo `ALLOW_EMPTY_ACTIVE_USER = true` (o usuário passa a ser o dono); `evento.triggerUid` de gatilho instalado (`getProjectTriggers().getUniqueId()`) → o dono; uid estranho → `DENIED` |
| `contexto({ambiente, usuario, props}) → ctx` | `Maintenance.contexto` + `fuso = io.fuso()` + `session = {usuario, ambiente, base_de_teste}`. Planilha inacessível → `CONFIG` (causa em `erro.causa` e no log) |
| `rotas() → {rota: {tipo, fase, modulo, exigeChave}}` | `tipo` ∈ CONSULTA, COMANDO, MANUTENCAO, RASCUNHO, FUTURA. `ROTAS_CANONICAS` = as 51 da seção 15.3, na ordem |
| `pagina(e)`, `paginaNegada(erro)` | doGet: `Index` (template com `appVersion`, `ambiente` e `urlApp`) com título "ERP Pecuário" e viewport; `?ambiente=TESTE\|DEMO` abre a SPA sobre essa base (outro valor → página de aviso "Endereço do app inválido"); `urlApp` = `ScriptApp.getService().getUrl()` (+ `?ambiente=` fora da produção; falha → `''` e causa no log); sem `Index.html` no projeto, página de aviso; `?pagina=concorrencia` → `TestRunner.paginaConcorrencia()` |
| `incluir(nome)` | Conteúdo de `src/<nome>.html` da lista branca `INCLUDES` (Styles, JavaScript, Components, Dashboard, Animals, Pastures, Events, Weights, Health, Reproduction, Financial, Reports, Settings, Import), compactado (`compactar`); outro nome → `VALIDATION`. Templates chamam `<?!= include_('Styles') ?>`. O `Index` não inclui as telas sob demanda (`TELAS_SOB_DEMANDA`) |
| `TELAS_SOB_DEMANDA`, `tela(dados)` | As telas que não entram na página inicial, arquivo → módulo (`Import` → IMPORTACAO; `Weights`, `Health`, `Reproduction` → PESAGENS, SANIDADE, REPRODUCAO; `Financial` → FINANCEIRO; `Reports` → RELATORIOS), e o tratador da rota `sistema.tela` (abaixo) |
| `compactar(texto)` | O include como vai ao aparelho (orçamento de ~450 KB, 01, seção 6.2): sem o recuo do começo das linhas, sem linha vazia e sem linha que é só comentário (`// …`, bloco `/* … */` que começa no início da linha); comentário no fim de uma linha de código fica. Pressupõe o que `tests/interface.test.js` confere nos includes: nenhum template literal e nenhuma linha que continua na seguinte. A página inicial montada fica em cerca de 406 KB desde a etapa BASE da Fase 3, sem as telas sob demanda (eram 449 KB no fim da Fase 2) |
| `rascunho(acao, dados, info)` | Ver rotas `rascunho.*` |
| `executarNoEditor(nome, fn)` | Corpo das funções do editor e dos gatilhos: resultado em JSON simples + resumo no log; erro registrado e relançado |
| `diagnosticoSessao()` | SP-04 sem dado sensível: `{email_ativo_preenchido, email_ativo_e_do_dono, email_efetivo_preenchido, dono_registrado, contingencia_email_vazio}` |
| `APP_VERSION`, `TITULO`, `FAIXA_TESTE` (`'BASE DE TESTE'`), `RASCUNHO` (`{prefixo, maxBytes: 8000, max: 40, validadeDias: 30}`) | Constantes |

**Rotas.** As 51 canônicas; as de fase futura respondem `NOT_FOUND` "Esta função faz parte do módulo X, que chega na fase N"
(`produto.salvar`, `protocolo.salvar` e `sanidade.agenda` entraram na E3.2 e na E3.3; `estacao.salvar` e
`reproducao.indicadores`, na E3.4; `conta.salvar`, `preco.salvar`, `parcela.*`, `financeiro.*` 4;
`relatorio.obter` entrou na etapa BASE da Fase 5; `relatorio.exportar` 5, com a mensagem própria da etapa que falta — seção 71.2);
rota desconhecida → `NOT_FOUND`. Cada uma chama o serviço da seção correspondente com
`pedido = {idempotencyKey, dados, avisosAceitos, dataVersionEsperada}` (comando) ou `dados` (consulta). Particularidades:

| Rota | O que faz |
|---|---|
| `sistema.bootstrap` | `dados.dataVersion` = versão em cache: igual à atual e sem marcador → `{atual: true, dataVersion, appVersion, ambiente}` (só Script Properties). Senão, numa leitura validada: `{atual: false, configuracoes, listas, categorias, cobertura, parceiros (Config.cadastros), propriedades, pastos (cartões de hoje, inclusive inativos), animais (ATIVOS + EXTERNOS em colunas), alertas, catalogo (EventCatalog.serializar), modulos, produtos e protocolos (Fase 3: `HealthService.cadastros`, todos, inclusive os desativados, o produto com `estoque_atual` e `abaixo_do_minimo`), dataVersion, appVersion, ambiente: {codigo, base_de_teste, faixa: 'BASE DE TESTE' \| null}, usuario, sistema: {primitiva, ultimo_backup, integridade, gatilhos}}` |
| `sistema.estado` | `Maintenance.estado` (backups, forma de gravação, integridade, gatilhos) — tela de sistema e lista para restaurar |
| `sistema.tela` | Consulta extra (Fase 3, etapa BASE; 01, seção 6.2; risco R-31): `{nome}` (o arquivo, como o catálogo o declara em `tela`) → `{nome, modulo, conteudo, bytes}`, com `conteudo` = o arquivo compactado como o doGet entrega os includes (`incluir`) e `bytes` em UTF-8. Guarda de dono como toda rota; não abre a planilha-banco (`semBanco`: sem contexto, `meta.dataVersion = null`, funciona sem o banco do ambiente). Nome fora de `TELAS_SOB_DEMANDA` (inclusive as telas da página inicial) → `VALIDATION` (campo `nome`, "Tela desconhecida para esta versão do app…", sem o nome do arquivo); módulo da tela ainda não entregue (sem `tela`/`sob_demanda` no catálogo) → `NOT_FOUND` "Esta tela faz parte do módulo X, que chega na fase N e ainda não foi entregue."; arquivo ausente do projeto do Apps Script → `NOT_FOUND` com a instrução de enviar o projeto de novo (causa no log) |
| `relatorio.obter` | Consulta (Fase 5, etapa BASE; seção 71): `ReportService.obter(ctx, dados)` — `{id, filtros?, pagina?, tamanho?}` → a página das linhas, os totais de todas, os filtros aplicados, os avisos, `geradoEm`/`gerado_em_local` e `dataVersion`; `acessoCru`, 2 leituras, nada gravado; o pedido conferido antes de abrir a planilha (seção 71.4) |
| `relatorio.catalogo` | Consulta extra, `semBanco` (Fase 5, etapa BASE; seção 71.2): `ReportCatalog.serializar()` — os relatórios entregues com o número, os filtros aceitos, as colunas tipadas e os totais; o tamanho padrão e máximo da página; os motivos. Não abre a planilha-banco |
| `peso.desempenho` | Consulta (Fase 3, E3.1; módulo PESAGENS): `WeightService.desempenho(ctx, dados)` (seção 38); `acessoCru`, nada gravado; filtros inválidos → `VALIDATION`, pasto, categoria ou animal inexistentes → `NOT_FOUND` |
| `produto.salvar`, `protocolo.salvar` | Comandos (Fase 3, E3.2; módulo SANIDADE): `HealthService.salvarProduto` e `salvarProtocolo` (seção 39), com chave, avisos e versão esperada como todo cadastro |
| `sanidade.agenda` | Consulta (Fase 3, E3.3): `HealthService.agenda(ctx, dados)` (seção 39); `{data?, periodo_inicio?, periodo_fim?}`; data futura ou inválida → `VALIDATION` |
| `estacao.salvar` | Comando (Fase 3, E3.4; módulo REPRODUCAO): `ReproductionService.salvarEstacao` (seção 40) |
| `reproducao.indicadores`, `reproducao.matrizes` | Consultas (Fase 3, E3.4): `ReproductionService.indicadores` e `matrizes` (seção 40); `reproducao.matrizes` é rota extra, não canônica (a lista de fêmeas da tela e os alertas de parto) |
| `sistema.backup` / `sistema.restaurarBackup` / `sistema.integridade` | Manutenção (sem chave): backup SOB_DEMANDA; `restaurar` com `{backup_id, justificativa}`; integridade (`{reparar: true, justificativa}` → `repararIntegridade`) |
| `operacao.status` | `{chave}` → `UnitOfWork.status` |
| `evento.simular` | `{acao: registrar \| corrigir \| estornar, dados}` → `EventService.simular`; outra ação → `VALIDATION` |
| `config.salvar` | `Config.salvar`; mudando `fuso`, a planilha-banco recebe o fuso novo (e `pt_BR`) logo depois do commit |
| `importacao.importarBloco`, `importacao.concluir`, `importacao.desfazer` | Comandos SEM chave do cliente (a chave é `ImportService.chaveBloco`) |
| `importacao.obter`, `importacao.previa`, `importacao.linhas`, `importacao.relatorio`, `importacao.listar` | Consultas do assistente (`ImportService.obter`, `previaArquivo`, `consultaLinhas`, `consultaRelatorio`, `consultaListar`) — rotas extras, não canônicas |
| `importacao.reconciliacao` | Consulta extra: `ImportService.consultaReconciliacao()` (seção 18.2) |
| `importacao.modelo` | Consulta extra: `ImportService.modelo(dados.tipo)` (sem tipo ou ANIMAIS: o de animais, com `tipos` = todos os importáveis; tipo de evento: o modelo da seção 18.2; outro → `VALIDATION`) → `{tipos, campos: [{campo, rotulo, tipo, obrigatorio (sexo, pasto), so_femea, so_macho}], confiancas: {data_nascimento, data_entrada, mae, pai: [valores]}, padroes, formatos_data, delimitadores (';' ',' 'TAB' '\|'), codificacoes, max_linhas, cabecalho_modelo}`. O cabeçalho do modelo para baixar são os rótulos dos campos, que `sugerirMapeamento` reconhece inteiros |
| `auditoria.listar` | `AuditService.listarAuditoria`: a trilha completa (EVENTOS + AJUSTES + AUDITORIA, seção 11) com filtros de entidade, registro, período e operação, paginada |
| `sistema.diagnostico` | Consulta extra da tela de sistema, sem planilha temporária nem dado sensível: `{sessao (diagnosticoSessao), primitiva, gatilhos: {esperados, instalados, faltando}, fuso: {script, planilha}, data_version, gravacao_em_curso, app_version, editor: 'runDiagnostics'}`. Sem banco do ambiente → `CONFIG` |
| `rascunho.salvar` / `rascunho.obter` / `rascunho.remover` | Seção 17, SP-06: `{chave (A-Z a-z 0-9 . _ : -, até 100), conteudo}` nas propriedades do USUÁRIO, chave `RASCUNHO:<ambiente>:<chave>`; fora da planilha, sem versão, funciona sem banco. `salvar → {chave, salvo_em, bytes, partes}` (revisão 3: acima de 8 KB o texto vai em partes `<chave>#1`, `#2`… — um valor das propriedades tem 9 KB — e a chave guarda quantas são; acima de 96 KB, com 40 guardados ou com os rascunhos juntos acima de 400 KB, `VALIDATION`; vencidos há 30 dias saem na gravação, com as partes); `obter → {chave, existe, conteudo, salvo_em}`; `remover → {chave, removido}` |

## 20. `Code` (funções públicas)

Só estas funções globais sem `_` (o teste estático exige a lista exata e a guarda na primeira linha de cada uma):
`doGet(e)` (página ou "acesso negado"), `api(pedido)` (envelope), `setup()` (`Maintenance.setup` com o fuso do script),
`runAcceptanceTests()`, `runDiagnostics()`, `verifyIntegrity()` (relatório de integridade da produção),
`trgManutencaoDiaria(e)`, `trgIntegridadeSemanal(e)` (contexto de produção por `Api.contexto`). Auxiliares: `assertOwner_(evento,
semLancar) → {usuario, erro}` e `include_(nome)` (templates). As do editor devolvem JSON simples e registram um resumo no log;
falha → exceção (a execução aparece com erro).

## 21. `TestRunner` (aceitação de nível 2, base de demonstração, diagnóstico)

| Função | Contrato |
|---|---|
| `runAcceptanceTests({usuario, plano?, limiteMs?, reiniciar?, injetar?})` | `plano` = `ACEITACAO` (padrão, ou `TEST_PLAN`) ou `DEMO`. ACEITACAO: base de teste NOVA (a anterior vai para a lixeira) por `Maintenance.setup({ambiente: 'TESTE'})` e os cenários `CENARIOS`, nesta ordem: PREPARO, CT-09, CT-01, CT-02, CT-03, CT-04, CT-05, CT-06, SANIDADE, ESTOQUE, REPRODUCAO (Fase 3; seções 38 a 40), CT-07, CT-08, CT-13, CT-14, CT-17, CT-18, CT-15, CT-19, FINANCEIRO, PATRIMONIO (Fase 4; seção 21.1), CT-10, CT-12, RESTAURACAO, CT-20, CT-11, ISOLAMENTO — todos pela `Api` com `ambiente: 'TESTE'` (os da Fase 2 antes do CT-11, que muda parâmetros e desativa uma categoria). O CT-09 roda inteiro desde a VENDA: venda de animal vendido (1), transferência de animal morto (2), o brinco do vendido (" 0901 " e "901", 3a e 3b; na troca de brinco de outro animal, 3c), identificação de animal morto (3d) e compra de animal vendido antes da saída (recusada) e depois (reentrada com o mesmo `animal_id`) (10). Os cenários da Fase 2 (09, seções 3, 4 e 8) usam as datas do 09 contadas do marco zero (D0+n; D0 = hoje − 365), pastos e parceiros próprios de cada cenário (a contagem por pasto em cada data fica exata na base compartilhada; o total é conferido pela diferença) e terminam em `sistema.integridade` sem erro (projeção = reconstrução e as invariantes do financeiro): CT-01 (parto, tabelas, inventário nas datas, cria e matriz, nome por AUDITORIA e sexo por AJUSTES, gemelar com natimorto), CT-02 (tudo ou nada sem gravar nem a operação, reenvio com a mesma chave, inventário na véspera, 59 dias no pasto), CT-03 (parcelas que não somam; 20 animais, 2 lançamentos, 3 parcelas, 40 alocações, custo 2.560,00, a pagar +51.200,00), CT-04 (revisão pelo servidor e gravação com `dataVersionEsperada`; receita e comissão rateadas pelo peso; a receber e a pagar), CT-07 (original idêntico salvo os caches, auditoria, estorno repetido e do estorno, CONFLICT com o posterior, entrada estornada com o brinco liberado), CT-08 (100 animais; 102/102/96; estornada a venda, 101), CT-13 na compra (a e b, e a entrada embaralhada na revisão), CT-14 (carcaça apurada, rendimento estimado, ARROBA sem base), CT-17 (retroativo que quebra a cadeia, dois movimentos no mesmo dia, identificação e pesagem no dia da venda e no seguinte — no dia vale, no seguinte `FORA_DA_PERMANENCIA` —, transferência no dia da venda) e CT-18 (compra com pesagem, identificação e transferência: correção com os mesmos animais e os três posteriores válidos, unicidade do brinco no estado final, retirada recusada com os três lançamentos que impedem; e a variante da Fase 1, entrada inicial com correção de localização). Fase 3, E3.1: o CT-05 inteiro (0501 no Pasto 1; pesagens de 300,0, 372,8 e 380,0 kg em D0+68, D0+159 e D0+169 com o ganho na resposta; a ficha com 91 dias, 72,8 kg, 0,800 kg/dia e 24,27%, o intervalo de 10 dias sem GMD — DADOS_INSUFICIENTES, nunca zero —, 3 linhas sem coluna de GMD e peso atual 380,0; peso 0 → VALIDATION; 450,0 kg em D0+179, 7,00 kg/dia → PESO_IMPLAUSIVEL, gravado só com o aceite) e o passo 3 do CT-10 (a mesma pesagem duas vezes no dia → NEEDS_CONFIRMATION POSSIVEL_DUPLICIDADE, sem gravar; aceita, grava). Fase 3, E3.2 a E3.5 e aceitação: CT-06 (seção 39); SANIDADE (09, seção 4.1: lote vencido e consumo acima do saldo com os dois avisos e o aceite, saldo negativo visível; RN-072 com o vermífugo de 35 dias — a carência até D0+135 na aplicação e na `sanidade.agenda` no dia, no último dia e livre no seguinte; abate em D0+120 e D0+135 `CARENCIA_ATIVA`, em D0+136 livre; a recria dentro do prazo pede o aceite e grava com ele —; o exemplo de 05, seção 4.7, com a bezerra nascida em D0+40 e o protocolo de aplicação única para fêmeas de 3 a 8 meses — fora antes dos 3 meses, elegível e em dia aos 3, PROXIMA com o vencimento aos 8 meses dez dias antes, cumprida depois da aplicação —; e a aplicação única de machos de 24 meses vencida na agenda e nos alertas); ESTOQUE (o exemplo de 03a, seção 4.7: 30 bezerros, frasco de 50 doses a R$ 1,80 por dose; entrada de 2 frascos por R$ 180,00 → 100 doses, ESTOQUE_INSUMOS com a parcela no vencimento e sem rateio; a vacinação dos 30 → CUSTEIO de R$ 54,00 SEM_CAIXA e 30 alocações de R$ 1,80; perda de 5 e contagem de 60 → acertos de −5 sem lançamento; o estorno da vacinação devolve as 30 doses e cancela o consumo; saldo = Σ dos movimentos vigentes); REPRODUCAO (seção 40, e os desfechos da estação de 07, seção 8.3: aborto, morte de uma cria e a desmama das outras → desmama 75,0%, mortalidade até a desmama 3,2%, perda gestacional 3,1% parcial, sem mudar as taxas de RN-066). Cada um com pastos próprios e o fim em `sistema.integridade` sem erro. O CT-12 inclui a reconciliação (passo 5r: transferência histórica que diverge da fotografia e brinco sem animal; lista no relatório final e na rota, sem bloquear; desfeita, some). Fica `NAO_SE_APLICA`, com o motivo, o CT-20 passo 2 (prova sobre o fake); o CT-03 passo 4 (o resultado gerencial do mês da compra) roda desde a aceitação da Fase 4; o CT-13 roda inteiro desde a Fase 4, E4.3 (c: 900,00 pelos dias de permanência — 31, 16 e 10 dias — num pasto próprio, 489,47, 252,63 e 157,90, base 57; d: base zero num pasto vazio, NEEDS_CONFIRMATION `RATEIO_BASE_ZERO` e, aceita, nada alocado com o motivo gravado; e: valor digitado somando 99,99 de 100,00 → VALIDATION `RATEIO_NAO_FECHA` sem gravar; f: o re-rateio do frete de (a) é outro evento RATEIO, que passa a valer, e as linhas de (a) ficam intactas; seção 57); `PENDENTE_NA_CONTA_DO_DONO`: CT-10 passo 6. Relatório `{plano, completo: true, ok, resumo: {cenarios: {PASSOU, FALHOU}, passos: {PASSOU, FALHOU, NAO_SE_APLICA, PENDENTE_NA_CONTA_DO_DONO}}, cenarios: [{id, titulo, situacao, falha, ms, passos: [{passo, titulo, situacao, detalhe}]}], corpus, limpeza, arquivo: {nome, id}}`, gravado em JSON na pasta Testes. Pausa perto de `limiteMs` (padrão 4 min) → `{completo: false, proximo, mensagem}`; a chamada seguinte continua (cursor `TEST_CURSOR`, resultados `TEST_RESULTADO:<i>`, apagados no fim). Falha de cenário vai para o relatório (e para o log) e os demais seguem; falha no PREPARO encerra. No fim: backups e bancos antigos da rodada para a lixeira; a base de teste final fica (página de concorrência) |
| `injetar` (só no Node) | `{ocuparLock(), liberarLock()}`: outra execução segura o lock (CT-10, passo 5). Sem ele, o passo é NAO_SE_APLICA |
| DEMO | Base de demonstração em `DEMO_SPREADSHEET_ID` (criada pelo setup se não existe) com a composição de 09, seção 7, nos eventos entregues (Fases 1 a 3): propriedade, 6 pastos (1 arrendado, capacidades folgadas), D0 = hoje − 1095 (ou o marco zero já gravado), fornecedor, recriador, frigorífico e veterinária (`seed:parceiro`, `seed:comprador`, `seed:frigorifico`, `seed:veterinario`); a 'Vacina (demonstração)' (estoque controlado, R$ 1,50 por dose), o 'Vermífugo (demonstração)' (sem estoque, R$ 0,04 por mL), o protocolo 'Vacina semestral' (180 dias, todo o rebanho), o protocolo 'Vermifugação da recria' (8 a 30 meses, 120 dias) e as três estações de monta (D0+30, D0+395, D0+760; 90 dias cada); 240 em D0 (6 ENTRADA_INICIAL de 40: 110 vacas, 4 touros, 30 novilhas, 48 bezerros ao pé com a mãe, 48 garrotes); 10 compras de 7 (por cabeça com o valor de cada animal ou por kg vivo; frete e duas parcelas; uma corrigida); partos pela estação de monta (Fase 3, aceitação): 60% das vacas sem cria ao pé em D0 parem nos primeiros 60 dias; em cada estação a fêmea exposta (25 meses ou mais, no rebanho no primeiro dia) emprenha com 88% de chance e pare na janela da estação (início + 285 a + 375 dias), a pelo menos 340 dias do parto anterior; até 255 nascidos vivos (262 partos com gêmeos e 11 natimortos; o corte dos 255 só alcança a última estação, cuja janela passa do fim — o gerador recusa o plano que cortasse parto de estação encerrada), com o brinco no nascimento ou nas campanhas de identificação (e uma troca de brinco); a exposição das fêmeas aptas com os touros no primeiro dia de cada estação e o diagnóstico por palpação 150 dias depois (positivo para a que emprenhou no plano; a prenha da última estação com o parto depois do fim fica sem desfecho); desmama aos 8 meses em campanhas a cada 90 dias por DESMAMA com o pasto de destino e o peso de cada bezerro pelo modelo de ganho (fêmeas para o Pasto das Novilhas, machos para a Recria ou o arrendado; os vendidos no dia, desmamados sem pesar: 16 lançamentos, 270 bezerros); castração dos garrotes inteiros do marco zero em D0+30 (cirúrgica, com a visita de R$ 300,00 paga à veterinária e rateada) e dos machos desmamados que ficam na recria 30 dias depois (Burdizzo): 2 lançamentos, 41 animais; 5 ocorrências do curral (lesão, apartação, observação, descorna, ferra; 82 animais); pesagens coletivas de rotina na balança a cada 120 dias (D0+60 a D0+1020) nos pastos da recria, das novilhas e no arrendado, com o peso de cada animal pelo modelo determinístico de ganho (21 lançamentos, 1.237 pesagens); 6 entradas de estoque da vacina (as doses da campanha + 10, pagas em 30 dias) e 6 vacinações do rebanho inteiro pelo protocolo semestral (1.689 aplicações); 9 vermifugações da recria pelo protocolo dela, no dia seguinte a cada pesagem (1.211 aplicações); 240 vendidos (bois por arroba de carcaça com Funrural retido, vacas de descarte por arroba de peso vivo estimada, bezerros por kg vivo com comissão — uma venda corrigida —, novilhas por cabeça); 15 mortes, 5 descartes (um com receita), marcação para descarte e de não localizado, 1 baixa na contagem; ida e volta do pasto arrendado; uma entrada e uma transferência estornadas → 304 ativos; e, desde a aceitação da Fase 4, o ano financeiro e as baixas de toda a demonstração (seção 21.1). Sem carência nem aviso aceito em lançamento nenhum. `geracaoDemo(d0)` simula o rebanho dia a dia (entradas, movimentos e saídas de cada dia, na ordem da gravação) e só planeja o que a linha do tempo aceita; devolve `{d0, comandos: [{n, nome, rota, dados, criados?, mae?, crias?}], animais: {chave: {brinco} \| {mae, data_nascimento, sexo}}, totais: {d0, nascimentos, partos, natimortos, compras, vendas, mortes, descartes, divergencias, ativos}, comandos_por_tipo, lotes, total_ativos}` (577 comandos desde a aceitação da Fase 4: seção 21.1). Os `dados` referem animais, pastos, parceiros, eventos, produtos, protocolos e estações por marcadores (`'@a:<chave>'`, `'@p:<i>'`, `'@f:<papel>'`, `'@e:<n>'`, `'@m:<nome>'`, `'@s:<i>'`), resolvidos ao gravar: o animal pela memória da execução ou pela base (brinco de origem; a cria pela mãe, data e sexo, em `animal.listar`), o evento por `operacao.status('seed:<n>')`. Um passo por comando, chave `seed:<n>` (reexecutar devolve o duplicado e não grava), cursor no passo; no fim, a conferência: `inventario.posicao` = 304, saídas no cadastro (VENDIDO 240, MORTO 15, DESCARTADO 5, BAIXADO_AJUSTE 1), `sistema.integridade` sem erro e os números da Fase 3 lidos do servidor e conferidos com a faixa do plano (`manejoDemo_`: GMD do rebanho entre 0,3 e 0,8 kg/dia; prenhez de cada estação entre 70% e 98%; parição, natalidade e desmama calculadas nas estações encerradas; cobertura de cada protocolo de pelo menos 80%) — número fora da faixa derruba a conferência como um comando recusado. Relatório `{plano: 'DEMO', completo, ok, demonstracao: {cabecas, por_pasto, saidas, totais, comandos, comandos_por_tipo, integridade, fora_desta_fase: [{item, fase}], manejo: {gmd: {valor, n}, estacoes: [{nome, expostas, diagnosticadas, prenhez, paricao, natalidade, desmama, parcial}], protocolos: [{nome, elegiveis, em_dia, cobertura}]}}, faixa}` (`fora_desta_fase`: vazio desde a aceitação da Fase 4; `financeiro`: seção 21.1). Comando recusado para o seed: `{completo: false, ok: false, proximo, falha}` (cursor fica no passo). Na conta do dono, com o tempo real do Sheets, a base completa leva várias chamadas (cada uma pausa perto de 4 minutos e retoma do passo) |
| `runDiagnostics({usuario, linhas?})` | Itens SP-01 a SP-10 e RUNTIME `{id, titulo, situacao: OK \| FALHOU \| ALERTA \| NAO_SE_APLICA, medidas, observacao}`: corpus nas três formas + coerção Geral (formato do fixture) + atomicidade; sonda do Drive + abertura pelo SpreadsheetApp; lock; e-mail ativo; tempos com `linhas` (padrão 10.000) em EVENTO_ANIMAIS + custo de ler as propriedades; gatilhos; fuso do V8. Planilhas temporárias na pasta Testes (lixeira no fim); sem e-mail nem ID de arquivo no relatório; JSON também na pasta Testes |
| `paginaConcorrencia()` | HTML autocontido (CT-10, passo 6): 5 gravações com chaves diferentes + 2 com a mesma chave, em paralelo, na base de TESTE; confere 7 respostas boas, 1 duplicada e 6 eventos com `event_seq` distintos |
| `CENARIOS`, `SITUACAO`, `LIMITE_MS`, `geracaoDemo(d0)` | Constantes e o gerador determinístico |

Testes: `tests/api.test.js` (envelope, guarda, roteador, avisos, duplicado, LOCKED, carga condicional, ambiente TESTE,
rascunho, fuso, páginas) e `tests/acceptance.test.js` (os mesmos cenários no fake, nas duas ordens de carga; projeção =
reconstrução na base de teste no fim; retomada; falha reportada e conta errada do servidor que derruba os cenários; DEMO
completa, idempotente e retomável depois de um comando recusado, com os manejos da Fase 3 conferidos na base e os números
do relatório iguais aos das rotas, e um GMD fora da faixa que derruba a conferência; diagnóstico). Aceitação da Fase 3:
`tests/jornada.fase3.test.js` (um ano de manejo só pela `api()`: cadastros de insumos, protocolos e estações; o rebanho
do marco zero com as crias ao pé; entradas e perda de estoque, vacinações e vermifugações pelo protocolo — uma corrigida, uma
estornada —, pesagens periódicas — uma corrigida, uma variação brusca recusada sem gravar —, pesagem por lote, desmama com
destino e peso, castração com a despesa paga, ocorrências, exposição, diagnóstico corrigido, aborto, partos com gêmeos e
natimorto, tratamento com carência que barra o abate, pesagem importada, venda e inseminação com sêmen de fora; no fim, o
inventário por pasto em várias datas, o peso e o GMD de cada animal da recria, os indicadores da estação, a agenda e a
cobertura, o estoque, o custo sanitário por conta e o da ficha contra um modelo independente, a trilha e a integridade sem
erro; projeção = reconstrução e invariantes depois de cada comando) e `tests/regras.fase3.test.js` (o mapa RN → teste
verificável das seções 2.7 a 2.9 de 05 e do algoritmo 4.7 — cada teste citado existe; as RN que o mapa da Fase 2 deixou
para a Fase 3 têm lugar; os casos de 09, seção 4.1, têm o passo no cenário do `TestRunner` e o teste do nível 1 — e os
testes das RN sem caso próprio: RN-051 em todo caminho, RN-053, RN-058 pelos quatro critérios e RN-065 com a situação vinda
dos registros da Fase 3). Aceitação da Fase 2:
`tests/jornada.fase2.test.js` (a jornada de um ano só pela `api()`: rebanho importado, compras, partos, transferências,
vendas, mortes, correções e estornos, histórico importado com reconciliação; inventário em 11 datas contra um modelo
independente, a pagar e a receber, ficha, trilha e integridade; projeção = reconstrução e invariantes depois de cada
comando) e `tests/regras.fase2.test.js` (o mapa RN → teste verificável — toda RN de 05 na Fase 2 com os testes que a
exercitam, no mapa da Fase 1 ou nas fases seguintes com o motivo; cada teste citado existe — e os testes das RN da Fase 2
sem caso próprio: 006, 037, 049, 065, 071, 075 e 094 na importação de nascimentos). Revisão adversarial da Fase 1: `tests/jornada.fase1.test.js` (a jornada inteira só pela `api()`: setup,
cadastros com pasto arrendado, importação de 120 animais com mãe e pai, correções, estorno, substituição, backup,
adulteração acusada pela integridade, restauração e, no fim, projeção = reconstrução, inventário por pasto igual em
todas as consultas e auditoria completa) e `tests/regras.fase1.test.js` (as regras RN da Fase 1 sem teste próprio, com
o mapa RN → teste no cabeçalho).

### 21.1 Aceitação da Fase 4 — `TestRunner` (cenários CT-15, CT-19, FINANCEIRO e PATRIMONIO; CT-03 passo 4; CT-13 com os sorteios; o ano financeiro da demonstração), `Caixa` (o valor pago da baixa); `tests/acceptance.test.js`, `tests/jornada.fase4.test.js`, `tests/regras.fase4.test.js`, `tests/unitofwork.adversarial.test.js`

**Cenários novos** (09, seções 3, 4, 4.1 e 8; todos pela `Api` com `ambiente: 'TESTE'`, depois do CT-18 e antes do CT-10, com pastos e
parceiros próprios e o fim em `sistema.integridade` sem erro). A base de teste é compartilhada: cada número do financeiro é a
**diferença** entre a consulta de antes do cenário e a de depois (os outros cenários não gravam no meio; o resultado, o caixa e os
termos da identidade são somas por lançamento).

| Cenário | Passos |
|---|---|
| CT-15 | `massa` (compra de 1501 a 1503 por R$ 9.000,00 em 2 parcelas de R$ 4.500,00, frete de R$ 30,00: custo de R$ 3.010,00); `1` (a baixa da 2ª com R$ 45,00 de juros e valor pago de R$ 4.500,00 → VALIDATION `VALOR_PAGO_DIVERGENTE`, a mensagem com R$ 4.545,00, nada gravado); `2` (a 1ª LIQUIDADA); `3` (estorno → CONFLICT); `4` (correção com o frete de R$ 300,00: o original ESTORNADO, a baixa transportada, R$ 3.100,00 por animal, o frete novo em aberto); `5` (correção com a 1ª em R$ 5.000,00 → CONFLICT `PARCELA_LIQUIDADA`); `6` (desfazer e estornar: os três ANULADO, nenhum título do fornecedor em aberto) |
| CT-19 | O caso do 07, seção 2.2, nos meses M0 a M0+9 — os primeiros que cabem no ano da base de teste (o dia 10 de M0 depois do marco zero, o último dia de M0+9 até hoje) com o mês do arrendamento (M0+3, o "junho") de 30 dias ou mais; o período do arrendamento vai do dia 1 ao dia 30, como no 07. `massa` (a compra com o frete re-rateado por cabeça, o frasco e a vacina, as parcelas com os juros, a ida para o pasto arrendado, o arrendamento de R$ 600,00 rateado pelos dias — base 65: 276,92; 184,62; 138,46 —, a morte, a contabilidade, a venda por arroba com a taxa retida e o recebimento que a quita); `mes` (resultado de cada mês 0,00 / −9,00 / −45,00 / −3.733,33 / … / +5.495,73 / 0,00 e o caixa −100,00 / −4.530,00 / −4.545,00 / −800,00 / … / +11.662,40); `animal` (2.675,54; 2.352,65; −3.074,79 por `financeiro.custosAnimal`); `ident` (os nove termos da identidade no fim de M0+3, M0+8 e M0+9 pela `financeiro.conciliacao`, com a da base inteira fechando em cada data); `estorno` (desfeito o recebimento e estornada a venda: o resultado de M0+8 some, −3.787,33 nas três datas, A1 e A2 no rebanho sem resultado) |
| FINANCEIRO | O mês X (o primeiro com o dia 5 depois do marco zero). `lancar` (energia, diesel do posto, a venda de esterco à cooperativa e o aporte já recebido); `081` (a baixa com data futura, antes da competência, com o desconto do tamanho da parcela e a da parcela já paga: `DATA_FUTURA`, `PAGAMENTO_ANTES_DA_COMPETENCIA`, `VALOR_FORA_DA_FAIXA`, `PARCELA_JA_PAGA`, sem gravar); `082` (09, seção 4.1: `financeiro.fechamento` FECHAR X; a baixa no dia 15 pede `PERIODO_BLOQUEADO`, sem a justificativa → `CAMPO_OBRIGATORIO`, com o aceite e a justificativa grava; REABRIR o mês do marco zero volta a nenhum mês fechado, também em `financeiro.periodos`); `baixas` (o diesel pago em parte, o resto dividido em dois por `parcela.desdobrar`, um com juros e o outro com desconto; a receita recebida, desfeita e recebida de novo; os pagos do posto em `financeiro.titulos`); `083` (o resultado de X a X+2 muda só pelo custeio, pela outra receita, pelos juros e pelo desconto; o aporte entra no caixa e no termo não operacional da identidade, fora do resultado; o realizado do fluxo de caixa = o caixa do resultado); `fim` (a conciliação da base fecha e a integridade sem erro) |
| PATRIMONIO | 09, seção 4.1 (085 a 087): a compra em D0+20 de dois bois (500,0 e 450,0 kg), uma vaca e um quarto boi (vendido em D0+150), o preço do boi por kg vivo e o valor manual de um deles. `085` (D0+120: o manual, a categoria pelo peso recente e a vaca sem referência fora da soma, contada; a frase da cobertura do servidor); `086` (D0+220: o manual vencido cai para a categoria; as pesagens vencidas valem como peso estimado); `087` (o estimado, o custo e o negociado com os rótulos e os valores de cada data, nunca somados); `geral` (o preço geral gravado depois com início em D0+20 vale nas duas datas) |

O **CT-03 passo 4** roda (o resultado do mês da compra não muda; os R$ 51.200,00 entram em `fora_do_resultado` AQUISICAO; o mês fecha
com a ponte) e o **CT-13** ganhou o passo `sorteios` (1.000 sorteios com semente fixa pela conta do servidor, `FinancialService.ratear`:
a soma fecha e a entrada invertida dá a cada animal o mesmo valor). Nenhum passo da Fase 4 fica `NAO_SE_APLICA`.

**Base de demonstração (o ano financeiro).** `geracaoDemo(d0)` passa a 577 comandos. O ano financeiro são os 12 meses inteiros cujo
dia 1 seguinte ainda é do plano (D0+1090), com sorteio próprio (semente 20261127; a sequência do resto do plano não muda): em cada
mês, o sal proteinado da recria (dia 1, com o pasto, rateado por cabeça entre os animais do Pasto da Recria no dia), a energia (dia 5,
vence no 25), o diesel (dia 15, vence no 10 seguinte) e os salários (último dia, vencem no 10 seguinte; o 13º em dezembro); a cada
trimestre, a contabilidade e a roçada e cerca de um pasto (com o período do trimestre, rateada pelos dias no pasto no dia 1 do
trimestre seguinte, quando o pasto tem gado); o arrendamento do pasto do vizinho no mês que começa com gado nele (o período do mês e
o arrendador, rateado pelos dias no dia 1 do mês seguinte — "às vezes", como o dono descreveu); o preço de referência por kg de cada
mês e os das categorias (bezerro, bezerra e touro por cabeça, vaca por arroba a 50%) no começo do ano. As **baixas de toda a
demonstração**: nos dias 10 e 25 de cada mês, num lote (`parcela.baixar` com `itens`), os títulos que venceram até ali (as parcelas
das compras, das vendas, da entrada das doses, da compra do vermífugo — que agora vem antes de cada vermifugação —, da visita da
veterinária, da receita do descarte e dos avulsos; a dedução retida pelo comprador sai no encontro de contas); um título pago em parte,
um dividido em dois antes de vencer (`parcela.desdobrar`), um pago, desfeito (`parcela.desfazerBaixa`) e pago de novo, um com juros e
um com desconto; no fim, o penúltimo mês do ano fechado (`financeiro.fechamento`, o último comando). O pasto arrendado nasce com o
arrendador (`seed:arrendador`); parceiros novos `seed:posto`, `seed:energia`, `seed:contador`.

Marcadores novos, resolvidos ao gravar: `'@k:<código>'` (a conta, `t.estado.contas`), `'@c:<código>'` (a categoria,
`t.estado.categorias`), `'@l:<n>:<i>'` (o i-ésimo lançamento, na ordem gravada, do evento do comando n, por `evento.obter`),
`'@t:<n>:<R|D>:<número>:<vencimento>'` (a parcela em aberto do evento do comando n com o tipo, o número e o vencimento, por
`financeiro.titulos`; uma consulta por comando; tem de haver uma só) e `'@u:…'` (a paga). O event_id de `seed:<n>` fica na memória
da execução. O comando de título (`estado: true`: baixa, desfazer, dividir) acha a parcela pelo estado de agora; já gravado
(`operacao.status` CONFIRMADA), não é refeito — a reexecução da demonstração inteira continua sem gravar nada.

A conferência final (`financeiroDemo_`, lida do servidor, nada recalculado; número fora derruba a conferência): a conciliação das três
visões fecha em todo fim de mês do marco zero a hoje (pelo menos 36 meses); o resultado do ano financeiro fecha, com custeio em cada
conta do ano; o patrimônio mensal do ano (12 pontos) tem valor em todo mês; `financeiro.periodos` com o fechamento do plano; nenhum
título vencido há mais de 30 dias e títulos a pagar e a receber por vencer. Relatório `demonstracao.financeiro: {meses_conciliados,
de, ate, resultado, custeio, custeio_nao_alocado, caixa, fechado_ate, a_pagar, a_receber, patrimonio: [[mes, valor, pct]]}`;
`fora_desta_fase` fica vazio.

**`Caixa` (achado do `tests/regras.fase4.test.js`, RN-075).** O valor pago informado na baixa com fração de centavo ou em texto
derrubava o comando com INTERNAL (a mensagem da divergência formatava o valor inválido). Agora `valor_pago` que não é zero ou mais
em centavos inteiros → VALIDATION `VALOR_FORA_DA_FAIXA` no campo `valor_pago`, antes da conferência com o valor + juros − desconto;
as mensagens de juros e desconto dizem "zero ou mais, em reais com até 2 casas" (a fração não é "negativa").

**Testes.** `tests/acceptance.test.js` (os 27 cenários; a DEMO com o ano financeiro: os avulsos por conta, os rateios do arrendamento
pelos dias no pasto arrendado com o valor inteiro alocado, o sal e a roçada, as parcelas nos três estados, os juros, o desconto, a
baixa em parte e o desdobramento, os comandos de título e de preço na base, os números do relatório = os das rotas, nenhum rateio
desatualizado e nenhum título vencido há mais de 30 dias). `tests/jornada.fase4.test.js` (um ano só pela `api()`, com o relógio
andando, conferido mês a mês — o caixa, o resultado e os nove termos da identidade — contra um modelo independente que refaz o maior
resto, os dias de permanência e a competência por período (com o mês cortado por hoje dividido pelos dias); o fluxo com o saldo
inicial; o resultado de cada garrote do lote vendido e do que morreu; o patrimônio mensal e o custo ao lado; a conciliação de junho
igual antes e depois dos fatos de julho em diante). `tests/regras.fase4.test.js` (o mapa RN-075 a RN-087 e RN-046 → teste, os casos
082 e 085 a 087 de 09, seção 4.1, nos cenários, os testes da Fase 4 de 09, seção 8, e o teste novo de RN-075 e RN-076).
`tests/unitofwork.adversarial.test.js`: `parcela.baixar` entra como o comando-modelo da Fase 4 (09, seção 5: `baixaParcela`, a 1ª
parcela da compra paga com desconto) na varredura das três primitivas, na varredura das portas e nos subconjuntos densos.

**Decisões.** O saldo inicial do caixa (`caixa_saldo_inicial`) continua aceitando valor negativo: é a observação de uma conta no
vermelho, não um valor de lançamento (RN-075 vale para os lançamentos, as parcelas, as baixas, os preços e os rateios). As baixas da
demonstração vão nos dias 10 e 25 (até 15 dias depois do vencimento, sem juros, salvo o título marcado no plano). Nenhum comando e
nenhuma consulta nova: o teste aleatório não ganhou entrada; a leva desta etapa (105 sementes novas × 100 passos, 9740000 a
9740104) deu 6.222 aceitos, 3.413 recusados e 0 falhas.

## 22. Interface: núcleo e componentes (E1.9, parte 1) — `Index`, `Styles`, `JavaScript`, `Components`, `Dashboard`

SPA no HtmlService, sem biblioteca externa nem CDN (seção 17 do desenho-base). Tudo é montado por nós DOM (`Util.h`), nunca
por `innerHTML`; nenhuma tela chama `google.script.run` (só o `Cliente`); `localStorage` só pelo `Util.armazem` — regras
conferidas por `tests/interface.test.js`. Nada roda na carga: `App.iniciar()` é chamado no fim do `Index`.

**Página.** `Index.html` inclui, em ordem, `Styles`, `JavaScript`, `Components`, `Dashboard` e o boot. **As telas da parte 2
entram como novos includes entre `Dashboard` e o `<script>` do boot** (o arquivo precisa estar em `Api.INCLUDES`) e
registram suas rotas na carga com `Telas.registrar` (o `JavaScript` já foi carregado). As telas sob demanda (seção 37: a importação e as das Fases 3 a 5) não entram no `Index`: chegam pela rota `sistema.tela` e registram as rotas do mesmo jeito. `#app` traz `data-app-version`,
`data-ambiente` e `data-url-app`. Estrutura: `#topo`, `#faixas`, `#menu` (lateral, ≥ 900 px), `#conteudo` (a tela),
`#barra` (inferior, < 900 px), `#camada` (folhas e modais), `#avisos` (`aria-live=polite`).

**Telas e rotas** (`JavaScript.html`):

| Membro | Contrato |
|---|---|
| `Telas.existe(rota)` | A rota abre uma tela: registrada, ou de um módulo sob demanda ainda não carregado (`Modulos.daRota`). Depois de carregado, só valem as rotas que a tela registrou |
| `Modulos.daRota(rota)`, `carregado(tela)`, `carregar(tela)`, `sobDemanda()`, `partes(html)` | Telas sob demanda (seção 37): o módulo entregue e `sob_demanda` do bootstrap dono da raiz da rota; `carregar` pede `sistema.tela` (pedidos simultâneos da mesma tela viram um), separa o conteúdo em `<style>` e `<script>` (`partes`, por expressão regular: nada de innerHTML), injeta cada um como nó (`style.textContent`, `script.text`, com `data-modulo`) e guarda em memória (não pede de novo nesta página). Resolve `true` (veio agora) ou `false` (já estava). Erros (`Cliente.ErroApi`): os do `Cliente.consulta` (TRANSPORTE, SEM_RESPOSTA, NOT_FOUND…); `NOVA_VERSAO` com `recarregar: true` quando `meta.appVersion` do servidor difere da página (a tela nova não é injetada na página antiga); `INTERNAL` quando o script da tela falha ao rodar (o evento `error` da janela, na mesma hora) ou não há script |
| `Telas.registrar(padrao, def)` | `padrao` com parâmetros (`'animal/:id/:aba?'`); `def = {titulo, modulo (id do servidor: a tela só abre com o módulo ativo), telaCheia (celular sem barra inferior), montar(el, params) → função de limpeza opcional}`. Registrar de novo o mesmo padrão substitui. A tela deve ter um `h1` (o foco vai para ele na troca de rota) |
| `Roteador.ir(rota, {substituir, forcar})`, `voltar(padrao)`, `atual()`, `href(rota)`, `modo()` | Rota = `tela/ID opaco`, nunca dado (§17). Modo `GAS` (`google.script.history`/`url`, NV), `HASH` ou `MEMORIA`. Links internos: `<a href="#/x" data-rota="x">` (o clique é tratado pelo App) |
| App e telas sob demanda | A rota sem tela registrada de um módulo sob demanda abre o esqueleto ("Abrindo Importação…", `data-tela-sob-demanda`), carrega a tela (`Modulos.carregar`) e abre a rota de novo quando ela chega (se o usuário não foi para outra rota no meio: cada `renderizarRota_` é uma vez, e a resposta de uma vez antiga só guarda a tela). Falha: h1 "Não foi possível abrir <módulo>" e o estado de erro com "Tentar de novo" (ou "Recarregar a página" no `NOVA_VERSAO`; título "Nova versão do app" em `UI.TITULOS_ERRO`). O menu mostra o módulo sob demanda antes de a tela vir (`Telas.existe`) |
| `App.MENU` | Os 10 itens da §15 com rota: `inicio`, `rebanho`, `pastos`, `eventos`, `pesagens`, `sanidade/agenda`, `reproducao/matrizes`, `financeiro/lancamentos`, `relatorios`, `config/parametros`. Item aparece só com módulo ativo no bootstrap **e** tela registrada. Barra inferior: Início · Rebanho · Registrar · Pastos · Mais (itens 4 a 10). A busca por brinco do topo aparece quando existir a rota `animal/:id/:aba?` (ela abre `animal/<id>/resumo`) |
| `App.faixa(id, {tipo: info\|aviso\|erro\|ok\|teste, texto, acoes: [{texto, aoClicar \| href, alvo}]})`, `removerFaixa(id)` | Faixas fixas. Ids usados: `base-teste`, `nova-versao`, `importacao`, `sem-conexao`, `rascunho-<TIPO>`, `envio-<TIPO>`, `rascunho-falhou` |
| `App.acaoRecarregar(texto)`, `App.recasca()`, `App.rotaInicial()`, `App.podeRegistrar()` | Recarregar = link `target=_top` para `urlApp` (senão recarrega o quadro); `recasca` redesenha menu, barra e faixas do sistema |

**Dados** (`JavaScript.html`):

| Membro | Contrato |
|---|---|
| `Cliente.consulta(rota, dados, {aoEstado, semPrazo})` | Promise `{data, meta}`. `LOCKED` → novas tentativas em 2, 5 e 10 s (`aoEstado({estado: 'OCUPADO', tentativa, de})`); 45 s sem resposta → `ErroApi SEM_RESPOSTA`; falha de transporte → `ErroApi TRANSPORTE` (`repetida` depois de 3 seguidas: tratar como sessão expirada, "Entrar de novo") |
| `Cliente.comando(rota, dados, {chave, avisosAceitos, dataVersionEsperada, aoEstado})` | Promise `{data, meta, duplicado, verificado}`. Chave obrigatória (o formulário a guarda até o sucesso). `LOCKED` como acima, com a MESMA chave; esgotado → `ErroApi LOCKED` com `esgotado`. 45 s sem resposta → `Cliente.verificar` (`operacao.status`) → `CONFIRMADA`/`FALHOU`/`INEXISTENTE` reenviam com a mesma chave (`verificado: true`); `EM_ANDAMENTO` consulta de novo a cada 5 s. Demais: `ErroApi {code, message, details, meta}` com os códigos do servidor (`NEEDS_CONFIRMATION` traz os avisos em `details`) |
| `Cliente.ErroApi`, `Cliente.MSG` | Códigos só do cliente: `TRANSPORTE`, `SEM_RESPOSTA`. `meta.appVersion` diferente da página → faixa "Nova versão disponível"; `meta.serverTime` acerta o relógio do "hoje" |
| `Store.carregar({forcar})` | Carga condicional: envia a `dataVersion` da carga guardada (memória ou `localStorage`, por ambiente e versão do app); `{atual: true}` → usa a guardada. `{fonte: SERVIDOR \| GUARDADA}` |
| `Store.aplicarResultado(rota, data, meta)` | Depois de TODO comando: versão igual → nada; local + 1 e rota com delta (`animal.editar` sem evento, `animal.cadastrarExterno`, `pasto.salvar`, `propriedade.salvar` com padrão já definido, `lista.salvar`, `parceiro.salvar`) → delta; senão nova carga. `{aplicado: NADA \| DELTA \| CARGA}` |
| Leitura | `param(chave)`, `lista(nome)` (ativos, por ordem), `rotuloLista`, `pastos({todos})`, `pasto(id)`, `propriedades({todas})`, `propriedade`, `parceiros`, `categorias`, `categoria`, `produtos({todos})`, `produto(id)`, `protocolos({todos})`, `protocolo(id)` (Fase 3), `animais()` (ATIVOS + EXTERNOS, linhas leves de `AnimalService.COLUNAS_LEVE`), `animal(id)`, `filhosDe`, `modulos`, `modulo(id)`, `catalogo()`, `tipoEvento(tipo)`, `alertas()`, `ambiente()`, `atualizadoEm()`, `assinar(fn)` |
| Busca | `resolverBrinco(texto, filtro)` → `{modo: EXATO \| SEM_ZEROS \| VARIOS \| NENHUM, candidatos}` (exato → sem zeros à esquerda conforme `brinco_ignora_zeros_esquerda` → lista); `buscar(texto, filtro)` também por código interno (`A-000123` ou `123`), nome e "crias da <brinco da mãe>" (`modo: CRIAS`); `carregarBaixados()` (`animal.listar`, guardado até a próxima carga), `baixados()`; `rotuloAnimal(a)` ("A-000123 · cria da 0231 · 12/09/2026" sem brinco), `descricaoAnimal(a)`, `normalizarBrinco(t, manterZeros)` (= `Utils.normalizarBrinco`) |
| `Rascunhos.iniciar/listar/obter/salvar(id, r, {imediato})/remover/modo()` | `localStorage` (`erp:<ambiente>:rascunho:<id>` + índice) quando responde; senão o servidor (`rascunho.salvar/obter/remover`, chaves `r.<id>` e `indice`, agrupado em 1 s e descarregado ao sair da página). Formulário de evento usa `id = evento.<TIPO>`. Revisão 3: `descarregar()` envia o pendente depois do envio em curso e só resolve com a confirmação do servidor; `situacao(id)` → `{estado: PENDENTE \| GUARDADO \| FALHOU, erro}`; `aoFalhar(fn)` avisa a falha do envio adiado (o formulário põe a faixa `rascunho-falhou`; ao sair, "guardado no servidor" só depois da confirmação, senão o aviso de que não foi guardado); sem conexão no modo servidor, a mensagem é `TRANSPORTE_SEM_ARMAZEM` (o que foi digitado só está na tela) |
| `Fmt` | `hoje()` (yyyy-MM-dd no fuso da fazenda = `CONFIGURACOES.fuso`, relógio corrigido pelo servidor), `data`, `dataCurta`, `instante(ISO)`, `numero(n, casas)`, `peso(kg)` (respeita `unidade_peso_exibicao`), `dinheiro(centavos)`, `idade(meses, estimada)`, `rotulo(dominio, codigo)`, `rotuloOpcao(campo, codigo)`, `lerDecimal(t, casas)`, `lerDinheiro(t)` → centavos, `lerInteiro(t)`, `ehData`, `diasEntre` |

**Componentes** (`Components.html`):

| Membro | Contrato |
|---|---|
| `UI.botao(texto, {tipo: primario\|secundario\|perigo\|texto, icone, aoClicar, rotulo, bloco})`, `UI.travar(b, texto)` | 48 px mínimos; `travar` impede o duplo clique e devolve a função que destrava |
| `UI.folha({titulo, conteudo, acoes, origem, aoFechar, modal})` | Folha (celular: de baixo; desktop: à direita) ou modal: `role=dialog`, `aria-modal`, foco preso, Esc fecha, fundo `inert`, foco volta a `origem`. `aoFechar` devolvendo `false` impede. `{el, corpo, fechar({forcar}), definirAcoes, definirConteudo}` |
| `UI.confirmar({titulo, texto, verbo, cancelar, perigo})` | Promise booleana; o botão repete o verbo (operação crítica) |
| `UI.aviso(texto, {tipo})`, `UI.faixa`, `UI.nota(texto, tipo)`, `UI.carregando(texto)`, `UI.vazio({texto, acao})`, `UI.estadoErro(erro, {acao, detalhe})` | Estados de 08 (seção 8): sempre ícone e texto; erro com título pelo código e detalhe técnico expansível |
| `UI.tabela({rotulo, colunas: [{id, rotulo, valor(l), formatar(l), num, ordenavel}], linhas, chave(l), porPagina, cartao(l), ordem, selecao: {aoMudar(ids)}, vazio})` | Ordenável (cabeçalho com `aria-sort`), paginada (`itens_por_pagina`), cartões abaixo de 900 px com ordenação por seletor; seleção com "Selecionar os N filtrados". `{el, atualizar(linhas), selecionados()}` |
| `UI.grafico({tipo: linha\|barras\|empilhadas, titulo, series: [{nome, pontos: [{x, y, nota}]}], formatar, rotuloX, rotuloValor, ...})` | SVG próprio + tabela equivalente ("Ver tabela"); `y = null` é buraco; linha com < 2 pontos não é desenhada ("dados insuficientes"). Contrato completo na seção 41 (Fase 3, E3.7) |
| `Campos.criar(def, {valor, aoMudar, idBase, rotulos, aoNovo})` | Um campo do catálogo (todos os `TIPOS_CAMPO` + `ref:TABELA`): rótulo sempre visível, ajuda, unidade, erro sob o campo; `lista`/`bool` com até 3 opções viram botões; `ref:PASTOS`/`ref:PARCEIROS` com "+ Novo" (miniformulário que grava e seleciona); `ref:ANIMAIS` com a resolução de brinco; `anexo` lê o arquivo (imagem reduzida a ~300 KB + miniatura ~15 KB) em `{nome_arquivo, mime_type, tamanho_bytes, conteudo_base64, miniatura_base64}` |
| `Campos.converter(def, bruto)` | Bruto → valor do contrato ou `{erro}`: dinheiro em centavos (min/max em reais), decimal com `casas`, data yyyy-MM-dd, `outras_identificacoes` → `[{tipo, codigo}]`; `min_exclusivo: true` recusa o próprio mínimo ("maior que 0"), espelhando `minExclusivo` do esquema (formulários de pasto, propriedade e categoria) |
| `Formulario.bloco(defs, valores, o)` / `Formulario.converterValores(defs, valores, contexto)` | Campos com `visivel_se`, `obrigatorio_se` e `default` (`HOJE`, literal, `{de: 'CONFIGURACOES.chave'}`); oculto não vai ao servidor; vazio visível vai `null` |
| `Seletor.criar({modo: UM\|VARIOS, filtro (filtro_elegiveis), tipo, selecionados, aoMudar, dataEvento, valorCampo})` | Busca, filtros, todos do pasto (data ≠ hoje → `inventario.elegiveis` `{tipo, data, pasture_id}`, rótulo "Posição em …"; animal que estava no pasto na data e já saiu aparece pelo código), colar lista (achados, não encontrados, repetidos). Inelegíveis só pré-marcados (situação, pasto e `sexo` do filtro). Com data ≠ hoje e filtro de animal no rebanho, a presença e o pasto de Busca, Filtros e Colar vêm da posição na data (`inventario.elegiveis` `{tipo, data}`, sem pasto: "Não elegível: fora do pasto de origem em dd/mm/aaaa", "fora do rebanho em …"); sem conexão, aviso e a posição de hoje (o servidor confere na gravação). Devolve também `dataMudou()`: a mudança de `event_date` refaz a consulta e remarca os escolhidos (marca, não tira) |
| `Seletor.criar`: a data e as respostas (Fase 3, etapa BASE) | A posição na data é uma consulta por (tipo, data, versão), guardada como promessa (duas chamadas viram um pedido; a que falhou sai para tentar de novo), e a resposta de uma data que já mudou é descartada (a da data nova é pedida). Cada desenho do painel do modo é uma vez: a resposta de "Incluir todos", da busca, da lista colada ou dos filtros que chega depois de o painel ser redesenhado, ou de a data mudar, não entra na lista nem na tela. `dataMudou()` redesenha o painel só se ele foi desenhado noutra data (o painel aberto já na data nova não é apagado pela resposta que chega depois) |
| `Registro.abrir(tipo, {subtipo, campos, linhas: [{animal_id, valores}], rotulos: {event_id: texto}, origem})` | Atalho com pré-preenchimento (ficha, pasto, listagem, "Desfazer"); pergunta antes de apagar um rascunho do mesmo tipo. Rascunho ou sessão do tipo em ENVIANDO (envio sem resposta): consulta `operacao.status` antes de qualquer outra coisa (08, seção 9) — CONFIRMADA → o resultado do envio anterior e aviso "já estava gravado", sem abrir o novo; sem resposta → aviso "ainda não sabemos se gravou" e o rascunho mantido; FALHOU ou INEXISTENTE → a pergunta diz que o servidor confirmou que não gravou. Devolve `true` só quando abriu o formulário novo |
| Rotas `evento/novo` e `evento/novo/:tipo/:etapa?` (`revisao`, `resultado`) | Seletor de tipo (grupos de `grupo_ui`, sem ESTORNO) → formulário (data → animais → campos → grupos → observações; Enter percorre) → revisão LOCAL ou SERVIDOR (`evento.simular`; o commit leva `dataVersionEsperada`) → resultado (coletivo ou crítico) ou aviso + volta à origem. Pedido: o de `EventService` (seção 14); grupos repetíveis vão em `dados.<grupo>`. Erros por animal ligados à linha por `animal_id`, brinco ou "Animal N da lista" |
| `Registro.conferirPendentes()` | Na abertura: rascunho `ENVIANDO` → `operacao.status` antes de tudo (CONFIRMADA → resultado; senão volta a editar com faixa "não foi gravado"); `EDITANDO` → faixa "… — registro não concluído (N animais) · Continuar · Descartar" |
| Tela `inicio` (`Dashboard.html`, `TelaInicio`) | Fase 1: cabeças, sexo, pastos, pendências (alertas do bootstrap), rascunhos e gráficos por pasto e categoria, tudo do store |

Testes: `tests/interface.test.js` (Node: página do doGet, sintaxe, contraste, CSS, regras estáticas, contratos com o
catálogo e com as mensagens do servidor) e `tests/ui/interface.test.js` (Playwright, por `npm run ui:check`; apoio em
`tests/ui/apoio.js` — `sistema`, `semear`, `abrir(s, {largura, historico, semLocalStorage, params, telasDeTeste, relogio,
fuso, hash})`, `esperarTela`, `ir`, `semRolagemHorizontal`, `alvosDeToque`, `focoVisivel` — e mock em `tests/ui/mock-gas.js`,
com `window.__gas = {atrasoMs, atrasar(pedido) → ms, emCurso, perder, falharTransporte, pedidos, violacoes}`; Fase 3, etapa BASE:
`atrasar` força a ordem das respostas e `A.esperarServidor(page)` espera `emCurso = 0`, o estado, nunca um tempo fixo).

**Acréscimos da parte 2 ao núcleo e aos componentes** (usados pelas telas da seção 23; os contratos acima continuam):
`Telas.resolver` dá preferência ao padrão literal sobre o padrão com parâmetro, em qualquer ordem de registro
(`evento/novo` antes de `evento/:id`, `config/parametros` de teste antes de `config/:secao`). `Fmt.ROTULOS` ganhou
`TIPO_PARCEIRO`, `POSSE`, `STATUS`, `SEXO_APLICAVEL`, `CONDICAO`, `TIPO_ANEXO`, `POLITICA_AVISO`, `STATUS_EVENTO`,
`STATUS_IMPORTACAO`, `STATUS_LINHA`, `GRUPO_CONFIG`, `PAPEL`, `MOTIVO` (motivo do "—", P9) e `FONTE`.

| Membro | Contrato |
|---|---|
| `UI.abas(rotulo, [{rotulo, rota, atual}])` | Abas como links de rota (cada aba é entrada de histórico; `aria-current="page"`) |
| `UI.valorInd(ind, formatar)` → `{texto, motivo}` | Indicador `{valor, motivo, n, estimado}` (P9): `valor` nulo → `"—"` e o motivo em palavras com o `n`; estimado ganha "(estimado)" |
| `UI.indicador(rotulo, valor, nota, dado)`, `UI.pares([[rótulo, valor]], classe)`, `UI.secao(titulo, conteudo, {dado, classe})` | Cartão de indicador (`data-indicador`), lista de definição (vazio → "—") e seção com h2 (`data-secao`) |
| `UI.tabela` | Novos: opção `semPaginacao` (paginação feita no servidor), `ordenadas()` (todas as linhas na ordem da tela, para exportar igual ao que se vê), `limparSelecao()` |
| `Exportar.celula(v)`, `Exportar.csv(colunas [{rotulo, valor(l)}], linhas, {preambulo})`, `Exportar.baixar(nome, texto, mime)`, `Exportar.nome(base)` | CSV no aparelho: BOM, `;`, CRLF; saneamento contra fórmula só aqui (começa com `= + - @`, tabulação ou retorno e não é número → apóstrofo); `;`, aspas e quebra → entre aspas. `baixar` entrega por link `download` (sem ida ao servidor). Nome `base-yyyy-MM-dd.csv` |
| `Cadastro.envio({rota, botao, rotuloBotao, status, bloco, aoSucesso(r)})` → `{enviar(dados), chave()}` | Comando sem evento com chave guardada até o sucesso; NEEDS_CONFIRMATION → avisos com "Vi e confirmo" e reenvio com os códigos; VALIDATION → campos do bloco (o resto em lista); depois do sucesso, `Store.aplicarResultado` + `App.recasca` |
| `Cadastro.folha({titulo, defs, valores, rota, montar(conv, brutos) → dados \| null, validar(conv, brutos) → [{campo, mensagem}], verbo, perigo, sucesso(data) → texto, aoSalvar(r), extra, aoMudar(id, brutos, bloco), novoFixos, origem, idBase})` | Formulário de cadastro numa folha (`data-cadastro=<rota>`, botão principal `data-acao-principal`); `montar` devolvendo `null` não envia |
| `Campos.criar(def, {novoFixos})`, `Formulario.bloco(defs, valores, {novoFixos: {campo: fixos}})` | "+ Novo" com valores fixos que saem da tela (ex.: arrendador nasce com `tipos: ['ARRENDADOR']`). O miniformulário de parceiro pede "O que ele é" (o servidor exige `tipos`) |
| `Registro.abrir(tipo, {corrige: {event_id, rotulo, antes: {campos, linhas: {animal_id: valores}}}, campos, linhas: [{animal_id, criado, valores}], origem})` | Correção (evento substituto do mesmo tipo): rota `evento.corrigir`, revisão sempre pelo servidor (`evento.simular` com `acao: 'corrigir'`), campo "Por que corrigir" (`dados.justificativa`, obrigatório) e a folha com a diferença para o original (`data-diferencas`). Linha `criado` = animal criado pelo original: todos os campos de animal novo, com o `animal_id` reaproveitado; tirar a linha anula o cadastro |

## 23. Telas da Fase 1 (E1.9 parte 2, E1.8 e E1.10 na tela) — `Dashboard`, `Animals`, `Pastures`, `Events`, `Settings`, `Import`

Cada arquivo registra as suas rotas na carga (`Telas.registrar`) e entra no `Index` entre `Dashboard` e o boot. Nada de
dado na rota (§17): filtros e escolhas ficam na memória da tela. Tudo o que aparece vem de `api()` (carga inicial do
store ou consulta da tela); nenhum botão sem função (atalho de evento só aparece se o tipo está no catálogo).

| Tela (namespace) | Rotas | Consultas e comandos | Membros para outras telas |
|---|---|---|---|
| Início (`TelaInicio`) | `inicio` | `dashboard.obter` + `alerta.listar` (guardados por `dataVersion`; "Atualizar" pede de novo); rascunhos | `carregar(forcar)`. Cada alerta com a sua ação (`ACOES`): sem pasto, sem brinco e sem categoria abrem o rebanho filtrado; backup e integridade, `config/sistema`; importação incompleta, `importar/<id>`. `data-gerado-em` = "Dados de dd/mm/aaaa hh:mm" (`geradoEm` no fuso da fazenda); indicadores `data-indicador` cabecas, machos, femeas, sem-pasto, peso, ua (o período, o peso médio, o movimento e as séries: seção 33). Desde a Fase 5, E5.1, o painel completo: seção 73 |
| Rebanho (`TelaRebanho`) | `rebanho`, `animal/:id/:aba?` (abas `resumo`, `genealogia`, `pastos`, `peso`, `sanidade`, `reproducao`, `financeiro`, `eventos`, `anexos`) | store (+ `animal.listar` ao filtrar baixados), `animal.ficha` (guardada por `dataVersion`), `animal.editar`, `animal.cadastrarExterno`, `anexo.adicionar`/`obter`/`remover` | `filtrar(animais, f, {cortes, ignoraZeros})` (puro; `f` = {texto, pasto (id ou `__SEM__`), sexo, categoria (id ou `__SEM__`), situacao (código, `SAIRAM` ou vazio = todas), faixa, atalho (SEM_PASTO, SEM_BRINCO, SEM_CATEGORIA)}), `faixas(cortes)` (0–12, 12–24, 24–36, 36+ e `__SEM__`), `COLUNAS` (as 10 da §5: `texto(a)` = tela = CSV), `linhasCsv(linhas)`, `abrirCom(filtros)`, `editar(ficha, origem)`, `ficha(id, forcar)` |
| Pastos (`TelaPastos`) | `pastos`, `pasto/:id` | store (cartões de hoje), `pasto.listar` com a data (lista em data passada), `pasto.painel` (com "Posição em", a partir do marco zero), `pasto.salvar` | `formulario(pasto \| null, origem, aoSalvar)`; `posse = PROPRIO` limpa o arrendador; `valor` e `motivoSemDado` (seção 35) |
| Eventos (`TelaEventos`) | `eventos`, `evento/:id` | `evento.listar` (paginado no servidor), `evento.obter`; estorno e correção pelo `Registro` | `previaCorrecao(eventoObter)` → previa do `Registro.abrir` (entradas: ENTRADA_INICIAL e OUTRA_ENTRADA); `situacao(evento)` |
| Configurações (`TelaConfig`) | `config/:secao` (`parametros`, `listas`, `categorias`, `propriedades`, `parceiros`, `sistema`, `auditoria`) | `config.salvar` (só as chaves que mudaram), `lista.salvar`, `categoria.salvar`, `propriedade.salvar`, `parceiro.salvar`, `sistema.estado`, `sistema.backup`, `sistema.restaurarBackup` (escolha na lista de backups, consequência descrita, palavra RESTAURAR e justificativa), `sistema.integridade` (e o reparo), `sistema.diagnostico`, `auditoria.listar` | `valorParam(item, bruto)` (faixas etárias "12, 24, 36" → `[12, 24, 36]`), `ROTULOS` dos 45 parâmetros |
| Importação (`TelaImportacao`) | `importar`, `importar/novo`, `importar/:id/:etapa?` (`mapeamento`, `validacao`, `confirmacao`, `execucao`); a etapa errada para o estado é corrigida pela tela | `importacao.modelo`, `criar`, `previa`, `validarBloco` (um pedido por bloco, chave nova por rodada), `obter`, `linhas`, `importarBloco` (bloco 1 com `modo`/`aprovacao`/`property_id`/`ignorar_linhas`), `concluir`, `relatorio`, `desfazer`, `listar`, `reconciliacao` | `etapaDoStatus(status)`, `planoConfirmacao`, `valorLido` (seção 35). O tipo escolhido traz o modelo dele (`importacao.modelo` com `tipo`: colunas, confianças, valores padrão, agrupamento); o relatório final mostra a reconciliação (seção `reconciliacao`: divergências por animal, por pasto e brincos sem animal). Com reprovadas, "Importar" só habilita com a caixa "importar só as N válidas e ignorar M" (PARCIAL_APROVADO com a aprovação igual aos números da validação); IMPORTANDO → Retomar · Desfazer |

Testes: `tests/telas.test.js` (Node: rotas novas, exportação, filtros, parâmetros e o pré-preenchimento da correção
aceito pelo servidor) e `tests/ui/telas.test.js` (Playwright, a 1280 e a 360 px: cadastrar pela entrada inicial e ver
na lista e na ficha; editar campo sensível; importar 30 linhas com 2 erros e 1 duplicata; estornar e corrigir;
exportar e conferir contra a tela; pastos, configurações e sistema a 360 px).

## 24. `ReproductionService` (puro: partos e histórico reprodutivo da matriz, Fase 2)

Um parto = um NASCIMENTO = uma linha REPRODUCAO PARTO (DV-15). Recebe `f = Timeline.fonte(tx, ...)` (respeita os eventos
excluídos da fonte: validação de estorno e de substituição). Exposição, cobertura, IA, diagnóstico, aborto, desmama, os
indicadores por estação e o bloco G inteiro entraram na Fase 3 (E3.4 e E3.5): seção 40, que substitui a linha
`blocoFicha` abaixo.

| Função | Contrato |
|---|---|
| `partos(f, matrizId)` | Partos vigentes, do mais antigo ao mais recente (data, posição na cadeia de substituição `ordem_seq`, `event_seq`; desenho-base 16.1): `[{reproduction_id, event_id, event_seq, ordem_seq, data, nascidos_vivos, natimortos, tipo_parto, pai_id, pre_marco_zero}]` |
| `contarPartos(partosPrevios, partos, dataEntrada)` | Número de partos: `max(partos_previos declarados, partos registrados antes da entrada) + partos registrados da entrada em diante` (o declarado e o registrado antes da entrada descrevem o mesmo passado). `dataEntrada` = a PRIMEIRA entrada vigente no sistema (marco zero no rebanho inicial): uma volta ao rebanho não transforma os partos já registrados em "anteriores" |
| `avisosParto(params, {data_nascimento}, data, outrosPartos)` | `[{codigo, mensagem}]` sem o "quem": `IDADE_REPRODUTIVA` (meses completos < `idade_min_reprodutiva_meses`), `INTERVALO_PARTO_CURTO` (outro parto a menos de `dias_gestacao` dias, antes, depois ou no mesmo dia) |
| `historico(f, animal)` | `{partos: [{event_id, data, nascidos_vivos, natimortos, gemelar, tipo_parto, pai_id, pre_marco_zero, intervalo_dias, crias: [{animal_id, codigo_interno, brinco, sexo, situacao_cadastral}]}], partos_previos, partos_registrados, n_partos, ultimo_parto, crias_nascidas_vivas, natimortos, intervalo_medio_dias: {valor, motivo, n}}` |
| `blocoFicha(f, animal)` | Bloco G da ficha: `{entregue: true, parcial: true, aplica (fêmea), pendente: {modulo: 'REPRODUCAO', fase: 3, mensagem}, situacao_reprodutiva, cria_ao_pe}` + o `historico` (fêmea) ou `{mensagem, partos: []}` (macho) |

## 25. Telas da Fase 2, etapa de movimentos e saídas — `Components`, `Events`, `Animals`, `JavaScript`

| Peça | O que existe |
|---|---|
| Seletor de tipo | Só os tipos ativos do catálogo: "Mais usados" (nascimento, transferência, morte) e os grupos (Movimentação, Reprodução, Correções) |
| `Registro` (formulário) | Grupos repetíveis: `crias` começa com uma linha, "+ Outra cria (gêmeos)"; linha do grupo leva `animal_id` na correção (`dados.crias[i].animal_id`); erro do servidor "Cria N: …" volta para a linha N do grupo. Revisão LOCAL com o resumo do tipo (crias vivas e natimortas, pasto das crias; "Pasto A → Pasto B"; consequência da saída); verbos "Gravar o parto", "Transferir", "Registrar a morte", "Registrar o descarte" (botão de perigo nos críticos); resultado persistente ("Parto gravado: 1 cria entrou no rebanho.", "N animais transferidos.", "Morte registrada: …") |
| `Registro.abrir(tipo, {campos, linhas, grupos: {crias: [{animal_id?, valores}]}, corrige, origem})` | Pré-preenchimento também dos grupos repetíveis; a correção compara as crias pela `animal_id` (`antes.grupos`) |
| `TelaEventos` | Corrigir também NASCIMENTO, TRANSFERENCIA, MORTE e DESCARTE (`previaCorrecao`: cabeçalho do evento, pastos da linha, BAIXAS, REPRODUCAO e payload; crias como linhas do grupo); detalhe com "Saída do rebanho" (BAIXAS), "Parto" (REPRODUCAO) e GTA |
| `TelaRebanho` (ficha) | Atalhos "Registrar parto" (fêmea ativa, pelo `filtro_elegiveis`), "Transferir", "Registrar morte", "Descartar"; aba Pastos com o evento de entrada e de saída de cada período e "Dias em cada pasto"; aba Reprodução com situação, cria ao pé, nº de partos, partos (crias, intervalo) e o que chega na Fase 3 |
| `Fmt` | Rótulos `SITUACAO_NASCIMENTO` (VIVO, NATIMORTO) e `TIPO_BAIXA` |

## 26. `FinancialService` (puro: o financeiro de todo evento, Fase 2)

Monta, dentro do tratador de um comando, as linhas de FINANCEIRO, PARCELAS, RATEIOS e ALOCACOES_FINANCEIRAS (03b, seções
10 a 13); nada grava. Dinheiro em centavos inteiros; base de rateio na unidade do critério (R$ em DIRETO e
VALOR_INDIVIDUAL, kg em PESO_VIVO e PESO_CARCACA, 1 em CABECAS, peso relativo em MANUAL). Testes: `tests/financeiro.test.js`
(puro), `tests/compra.test.js` e `tests/venda.test.js` (comandos).

| Função | Contrato |
|---|---|
| `MODALIDADES`, `CRITERIOS_LOTE`, `SEM_RATEIO` | Constantes: CABECA, KG_VIVO, ARROBA, LOTE; os critérios aceitos no lote (CABECAS, PESO_VIVO, PESO_CARCACA, VALOR_INDIVIDUAL, MANUAL); as naturezas que nunca recebem rateio (ESTOQUE_INSUMOS, NAO_OPERACIONAL; invariante 14) |
| `CONTAS` | Códigos das contas do sistema: `COMPRA` (COMPRA_ANIMAIS), `FRETE_COMPRA` (FRETE_DESPESAS_COMPRA), `ABERTURA`, `RECEITA_DESCARTE` (OUTRAS_RECEITAS_OPERACIONAIS), `VENDA` (VENDA_ANIMAIS), `FRETE_VENDA`, `COMISSAO_VENDA`, `TAXAS_VENDA` (TAXAS_RETENCOES_VENDA), `INSUMOS` (COMPRA_INSUMOS, natureza ESTOQUE_INSUMOS: a compra de produto do cadastro, desde a E3.2) |
| `contaDeducao(tipo)` | Código da conta de uma dedução de venda pelo tipo de LISTAS.TIPO_DEDUCAO_VENDA: FRETE → FRETE_VENDA, COMISSAO → COMISSAO_VENDA, qualquer outro → TAXAS_RETENCOES_VENDA (03b, 2.6) |
| `totaisVenda({valor_bruto, desconto_comercial, deducoes: [{tipo, valor, retida}]})` | Puro, em centavos: `{valor_bruto, desconto_comercial, receita (bruto − desconto), frete, comissao, outras_deducoes (pelo tipo), deducoes, retidas, resultado_negociacao (receita − deduções), deposito_esperado (receita − retidas)}` (03b, 4.2; 07, 4.2) |
| `conta(repo, codigo)` | Linha do PLANO_CONTAS pelo código; ausente ou inativa → `CONFIG` |
| `dividirParcelas(total, n)` | Quociente para todas, sobra para as primeiras (9.400,00 em 3 → 3.133,34 + 3.133,33 + 3.133,33); total ou n que não sejam inteiros positivos → `INTERNAL` |
| `resolverParcelas(valor, parcelas, col, {campo, rotulo, prefixo, pagamento})` | `[{parcela_num, data_vencimento, valor, forma_pagamento, documento}]` ou null com erros no coletor: `SEM_PARCELAS`, `PARCELAS_DEMAIS` (`MAX_PARCELAS` = 120), `CAMPO_OBRIGATORIO`/`FORMATO_INVALIDO` (vencimento), `VALOR_FORA_DA_FAIXA`, `PARCELAS_NAO_SOMAM`. Valor vazio = divisão igual do que falta. Sem parcela, a mensagem concorda com o rótulo ("Informe como a compra será paga"; o padrão é "será pago" para rótulo masculino) |
| `ratear(valor, criterio, itens)` | Maior resto (`Utils.ratear`; desempate maior resto → maior base → menor `chave` = codigo_interno). `itens: [{animal_id, chave, base}]`; um item → DIRETO com base = valor do lançamento. `{criterio, baseTotal, totalAlocado, itens: [{animal_id, chave, base, valor}]}` |
| `exigeCemPorCento(ev, fin)` (Fase 4, E4.3) | O lançamento se rateia só entre os animais do próprio registro e por inteiro: o do evento de `CEM_POR_CENTO` e o de natureza AQUISICAO_ANIMAIS (07, 1.3). Usado pelo evento RATEIO, pela tela (`ratear.padrao`) e pela invariante 25 (seção 57) |
| `planejar(tx, spec, col)` | Um lançamento completo. `spec: {evento: {event_id, event_date, property_id}, conta, naturezas, valor, descricao, partner_id, documento, observacoes, quantidade, pasture_id, retida, data_competencia (padrão event_date), semCaixa, parcelas, pagamento (texto da falta de parcela: padrão "será pago"; a receita da venda usa "será recebida"), rateio: {criterio, itens, cemPorCento, justificativa (gravada no MANUAL e na base estimada), estimado} ou null, campo, campoParcelas, rotulo, prefixo}`. Erros no coletor (`CONTA_INVALIDA`, `CONTA_INATIVA`, `VALOR_FORA_DA_FAIXA`, `BASE_INVALIDA`, `CAMPO_OBRIGATORIO` na justificativa do MANUAL, `RATEIO_INVALIDO`, `RATEIO_INCOMPLETO`, os das parcelas) → null. Valor zero, negativo ou com fração de centavo: uma causa, um erro — `VALOR_FORA_DA_FAIXA` ("O valor da compra precisa ser maior que zero", com o "de" contraído no rótulo) só se o coletor ainda não tem erro no `campo` (o catálogo já recusa o campo com o rótulo dele), e o lançamento para ali (sem parcelas nem rateio, que repetiriam a causa). Recusas de programação (`INTERNAL`): sem conta, parcela em lançamento sem caixa (invariante 4), rateio de ESTOQUE_INSUMOS ou NAO_OPERACIONAL (14), rateio sem animais. Devolve `{linhas: {FINANCEIRO, PARCELAS (ABERTA), RATEIOS (escopo EVENTO, data_base = event_date), ALOCACOES_FINANCEIRAS}, financial_id, rateio, parcelas}` |
| `juntar(plano, planejado)` | Junta as linhas ao dicionário `{aba: [linhas]}` do evento |
| `avisoPeriodo(params, data, oque)` | `{codigo: 'PERIODO_BLOQUEADO', mensagem}` quando `data ≤ fin_bloqueio_ate`; senão null |
| `negociacao(spec)` | Modalidade × base de peso (07, 4.1 e 4.2; 03b, 4.3 a 4.5). `spec: {modalidade, base_peso, rendimento_carcaca_pct, rendimento_tipo, preco_unitario, peso_total_kg, valor, criterio_rateio, arroba_kg, tolerancia_pct, animais: [{chave, peso, peso_carcaca_kg, valor_individual, base_manual}]}` e, na venda, `carcacaTotal: true` (aceita `peso_carcaca_total_kg`, o total do romaneio, na arroba de carcaça; campos de erro `peso_vivo_total_kg`), `valor_conferencia` (o bruto: a conta pelo preço é conferida contra ele; `valor` é a receita distribuída e o que os valores por animal somam), `campo_valor`, `rotulo_valor` e `pesagens` (última pesagem individual de cada animal até a data, ou null) → `{base_peso, rendimento_pct, rendimento_tipo (APURADO na carcaça com peso vivo), unidade_preco, preco_unitario, peso_vivo_total, peso_carcaca_total, arrobas, criterio, bases, estimado, conferencia (centavos), desvio_pct, erros: [{codigo, campo, mensagem, indice?}], avisos}`. Na venda sem o peso de cada animal: com a pesagem anterior de todos, PESO_VIVO com bases = pesagem × peso do lote ÷ Σ pesagens (4 casas, `estimado: true`); senão CABECAS; na arroba de carcaça só com o total do romaneio, PESO_VIVO (peso de cada um) ou o mesmo recurso; `RATEIO_SEM_PESO` em todos. Critério: DIRETO com um animal; CABECA → CABECAS (preço único) ou VALOR_INDIVIDUAL (valor por animal); KG_VIVO e ARROBA VIVO → PESO_VIVO, ou CABECAS com aviso `RATEIO_SEM_PESO` quando só há o peso do lote; ARROBA CARCACA → PESO_CARCACA; LOTE → o escolhido. Aviso `VALOR_DIVERGENTE` acima de `tolerancia_pct`. Erros: `CAMPO_OBRIGATORIO`, `BASE_PESO_INVALIDA`, `CAMPO_NAO_SE_APLICA`, `VALOR_FORA_DA_FAIXA`, `CONFLITO_DE_CAMPOS`, `VALORES_INCOMPLETOS`, `VALOR_INDIVIDUAL_NAO_SOMA`, `PESO_TOTAL_DIVERGENTE`, `PESO_OBRIGATORIO`, `PESO_INCOMPLETO`, `CARCACA_MAIOR_QUE_VIVO`; a base de cada animal no rateio (peso, carcaça ou peso manual) que não é maior que zero ou tem mais de 4 casas é erro do animal (`indice`, no campo dele: `VALOR_FORA_DA_FAIXA`, `FORMATO_INVALIDO`), e o motor não repete o erro de um campo do animal que o catálogo já recusou; rendimento apurado que arredonda para 0% ou 100% é `VALOR_FORA_DA_FAIXA` com o rendimento calculado (não "carcaça maior que o vivo"); `VALOR_DIVERGENTE` diz "mais de x%" quando o desvio arredondado empata com a tolerância |
| `conferir(tx, escopo?)` | As invariantes de 03b, seção 14, sobre as linhas vigentes (`tx.repo`; `tx.cru` para 19 e 20): `[{invariante (1 a 20), tabela, id, mensagem}]`, vazio = fecha ao centavo. `escopo` (trava de integridade, seção 10.5): `{lancamentos, eventos, animais: {id: true}}` — só os lançamentos citados e os dos eventos citados, os rateios deles, os cabeçalhos de compra e venda e o valor desses eventos, a sanidade deles e o custo de aquisição dos animais citados; sem ele, tudo. A 10 (100% alocado) vale nos lançamentos de COMPRA, VENDA, ENTRADA_INICIAL, MORTE, DESCARTE e SANIDADE (`CEM_POR_CENTO`: o rateio que o próprio evento grava; 03b, seção 10.3); a 3 e a situação de pagamento ignoram a parcela CANCELADA (desenho-base 16.11). A verificação de integridade distribui os achados pelas checagens (seção 11). Na venda: 15 (Σ valor_individual = receita = lançamento = alocado) e 16 (deduções = Σ DESPESA_VENDA; frete, comissão e outras = Σ por conta; nenhum outro lançamento; `EVENTOS.total_value` = `valor_bruto`; `qtd_animais` = saídas). Nos demais tipos (16), `EVENTOS.total_value` = Σ FINANCEIRO.valor vigentes do evento (abertura do rebanho inicial, lançamento da morte ou do descarte) e vazio sem lançamento (03b, 2.5). A consulta declara `leituras()` com acesso cru; aba não lida desliga as invariantes que dependem dela (17 só com SANIDADE). Base da etapa de integridade |
| `leituras()` | `Timeline.LEITURAS` + COMPRAS, VENDAS, PLANO_CONTAS, PARCEIROS + `EventCatalog.LEITURAS_INSUMOS` (Fase 3) |
| `planejar(...)` com `product_id` e `quantidade` (Fase 3) | O lançamento do consumo de insumo (CUSTEIO, `semCaixa`, sem parcela: `status_pagamento` SEM_CAIXA, 03b 10.4) e o da compra de insumo (COMPRA_INSUMOS, com parcelas) gravam `FINANCEIRO.product_id` e `quantidade`; os demais, vazios |
| `situacaoPagamento(parcelas, ativo)` | `{status_pagamento, data_pagamento}` pela ordem de 03b, 10.4 (o projetor usa esta função) |
| `tiposDosCustos(lancamentosAcessorios, frete)` | `FRETE` ou `OUTRO` para cada lançamento (na ordem da lista recebida), pelo prefixo que soma o frete na ordem do `financial_id` (revisão 4: os fretes da compra recebem os menores identificadores; a ordem física das linhas, que o dono pode classificar, não conta — 06, seção 12); null se nenhum prefixo fecha |
| `basesEstimadas(pesagens, pesoLoteKg)` | Revisão 4. A base estimada da venda só com o peso do lote: cada pesagem × peso do lote ÷ Σ pesagens, 4 casas (sem o peso do lote, a própria pesagem). A mesma conta na negociação e na integridade (BASE_RATEIO) |
| `titulos(repo, data?)` | `{data, a_pagar, a_receber, vencido_pagar, vencido_receber, parcelas_abertas}`: nominal das parcelas não liquidadas em D, de lançamentos vigentes com competência até D. Lê FINANCEIRO e PARCELAS |
| `blocoFicha` (até a E4.3) | Saiu na Fase 4, E4.4: o bloco H da ficha é `Custos.blocoFicha` (seção 58), a mesma conta da rota `financeiro.custosAnimal`, com os mesmos campos de antes (custo_aquisicao, custo_aquisicao_origem, desde, lancamentos_anteriores, por_natureza, custeio, custo_acumulado, receitas, despesas_venda, resultado, lancamentos) |
| `parcelasMensais(valor, primeiro, qtd?, {forma_pagamento, documento})` | Parcelas de um título em `qtd` vezes (vazio = 1), de mês em mês a partir de `primeiro` (`Utils.somaMeses`), em partes iguais (`dividirParcelas`): a forma de "1 ou mais parcelas" do frete e dos outros custos da compra (`custos[].parcelas_qtd`) e do lançamento opcional da morte e do descarte (`custo_parcelas_qtd`, `receita_parcelas_qtd`; 03b, 10.3). Entrada inválida → uma parcela (a validação é do catálogo e de `resolverParcelas`) |
| `NATUREZAS`, `leiturasLancamentos()`, `consultaLancamentos(filtros)`, `listarLancamentos(ctx, filtros)`, `consultaLancamento(dados)`, `obterLancamento(ctx, dados)` (Fase 4, etapa BASE) | A lista e o detalhe dos lançamentos da tela Financeiro (rotas `financeiro.lancamentos` e `financeiro.lancamento`): seção 55. As três visões e a identidade que as liga ficam no módulo `Conciliacao` (seção 55) |

## 27. Telas da Fase 2, etapa de financeiro do evento e compra — `Components`, `Events`, `Animals`, `JavaScript`

| Peça | O que existe |
|---|---|
| `Store` | `parceiro(id)` (inclusive inativo), `contas(naturezas?)` e `conta(id)` (plano de contas do bootstrap) |
| `Campos` | `ref:PLANO_CONTAS` como lista das contas ativas filtradas por `def.naturezas`; dinheiro, parceiro, conta e propriedade legíveis na revisão e na diferença |
| `Registro` (compra) | Grade de animais novos com os principais da compra (brinco, sexo, nascimento ou idade, peso, valor) e "Incluir animal que volta ao rebanho" (campos `CAMPOS_VOLTA_COMPRA`, iguais aos do servidor); grupos `parcelas` (começa com uma linha, "+ Outra parcela") e `custos` ("+ Frete ou outro custo"); linha de grupo toda em branco não vai ao servidor. Revisão pelo servidor com a negociação (valor dos animais, frete, outros custos, custo total, conferência pelo preço, arrobas, critério) e os lançamentos (títulos, a pagar ou a receber, valor por animal). Morte ou descarte com custo ou receita também revisam pelo servidor. Verbo "Gravar a compra"; resultado "Compra gravada: N animais entraram no rebanho, custo total de R$ X." |
| `TelaEventos` | Corrigir também a COMPRA (`previaCompra_`: cabeçalho de COMPRAS e do evento, parcelas do lançamento principal, custos na ordem com o tipo pelo prefixo do frete, animais criados com os atributos e os que voltaram com os campos da volta); morte e descarte trazem o lançamento opcional. Detalhe com "Negociação" (`data-secao="compra"`) e "Lançamentos financeiros" (`data-secao="financeiro"`: natureza, parceiro, situação do pagamento, títulos e rateio) |
| `TelaRebanho` (ficha) | Aba Financeiro (`data-bloco-financeiro`): custo de aquisição com a origem, custeio, custo acumulado, resultado (só com saída) e a tabela "Lançamentos do animal" (valor do lançamento e o que coube a ele) |
| `TelaInicio` | "Contas a pagar e a receber" (`data-secao="titulos"`, com os vencidos) quando há título em aberto, pelos `titulos` do `dashboard.obter` (até a Fase 5, E5.1: o Início segue as faixas do 08, seção 11, e os títulos ficam em Financeiro › A pagar e a receber e nos alertas; seção 73) |
| `Fmt` | Rótulos `MODALIDADE`, `BASE_PESO`, `RENDIMENTO_TIPO`, `CRITERIO_RATEIO`, `STATUS_LANCAMENTO`, `STATUS_PAGAMENTO`, `STATUS_PARCELA`, `NATUREZA` |

Testes: `tests/ui/compra.test.js` (compra pela tela a 1280 e 360 px, correção pelo detalhe, morte com custo).

## 28. `HealthService` (puro: regras sanitárias; na Fase 2, só a carência na venda)

Desde a Fase 3 (E3.2 e E3.3), o contrato inteiro do `HealthService` (cadastros, estoque, consumo, agenda, ficha) está na
seção 39; as duas funções abaixo seguem como estavam.

Na Fase 2, antes do evento SANIDADE, da agenda e dos protocolos, a regra de carência (RN-072; 05, seção 4.8) já existia porque
a VENDA a consulta. Recebe as linhas de SANIDADE vigentes de quem chama (o motor passa as do animal, sem os eventos excluídos
da fonte). Testes: `tests/venda.test.js` (desde a Fase 3, com a SANIDADE gravada pelo próprio evento).

| Função | Contrato |
|---|---|
| `fimCarencia(registro)` | Último dia de carência: `data_fim_carencia` gravada ou `data_aplicacao` + `periodo_carencia_dias` (inteiro > 0); sem aplicação ou sem período → null. 01/11/2026 + 35 dias → 06/12/2026 |
| `carenciaEm(registros, data)` | Das aplicações até D, a de maior fim com fim ≥ D (em carência se D ≤ C): `{fim, health_id, event_id, nome_produto, data_aplicacao, tipo_procedimento}` ou null. Data inválida → `INTERNAL` |

## 29. Telas da Fase 2, etapa de venda — `Components`, `Events`, `Animals`

| Peça | O que existe |
|---|---|
| `Registro` (venda) | Atalho "Vender" da ficha (e o seletor de tipo); cartões dos animais escolhidos com peso vivo, carcaça e valor à vista (`PRINCIPAIS_VENDA`) e o resto em "Mais dados"; grupos `parcelas` ("Parcelas do recebimento", começa com uma linha) e `deducoes` ("+ Frete, comissão ou imposto"); revisão pelo servidor com a negociação (`linhasVenda`: bruto, desconto, receita, cada dedução, resultado da negociação, depósito esperado com o que o comprador desconta, conferência pelo preço, pesos, arrobas e preços médios sempre com a base — "@ de carcaça", "@ a x% (negociada)", "@ estimadas a x%" — e o equivalente em arrobas pelo rendimento padrão, rotulado "só referência"); consequência "N animais saem do rebanho como vendidos; o histórico fica"; verbo "Gravar a venda"; resultado "Venda gravada: N animais saíram do rebanho, valor bruto de R$ X." |
| `Seletor.criar({isentos})` | Ids que nunca são marcados inelegíveis: na correção, os animais do original (vendidos, mortos) |
| `TelaEventos` | Corrigir também a VENDA (`previaVenda_`: cabeçalho de VENDAS e do evento, parcelas da receita — parcela única sem valor, para acompanhar a receita —, deduções na ordem com o tipo pelo `payload_json.deducoes` e sem a descrição proposta pelo servidor, linhas de saída com peso, carcaça, valor só quando foi por animal e motivo de saída); antes de abrir a correção de uma saída, os animais baixados são carregados (`Store.carregarBaixados`). Detalhe com "Venda" (`data-secao="venda"`: comprador, finalidade, preço com a base, rendimento, pesos, bruto, desconto, receita, deduções, resultado da negociação, depósito esperado, critério, GTA, nota, condições), colunas "Carcaça" e "Descarte por" nos animais e, nos lançamentos, o tipo da dedução e "descontada pelo comprador" |
| `Registro` (correção, geral) | A diferença ignora campo oculto (o padrão de um campo invisível não é alteração), mostra dinheiro digitado formatado e, em saída ou movimento, diz que o animal tirado "continua no rebanho" ou "fica no pasto de origem" (só o criado pelo lançamento é anulado) |

Testes: `tests/ui/venda.test.js` (venda pela ficha a 1280 e 360 px, correção pelo detalhe com frete retido) e, em Node,
`tests/telas.test.js` (o pré-preenchimento da correção de venda, convertido como o formulário converte, reproduz o original).

## 30. Estorno e correção de qualquer evento (E2.7) — `EventService`, `Timeline`, `AuditService`

O mecanismo é um só para todos os tipos ativos (`evento.estornar` e `evento.corrigir`, seção 14); o que cada tipo traz são
as linhas e as regras do próprio registro. Garantias (testadas para cada tipo e subtipo ativo em `tests/estorno.test.js`):

| Garantia | Como |
|---|---|
| Anula sem apagar (RN-039, RN-108) | O ESTORNO (`event_date` = hoje, sem linha filha, `payload_json.justificativa`) e o substituto apontam o original em `reversal_of_event_id`; o original só muda nos caches `status` (ESTORNADO) e `reversed_by_event_id`; as linhas dele ficam idênticas |
| Um commit | Corrigir anula e substitui na mesma operação; o substituto é do mesmo tipo e subtipo (`TIPO_DIFERENTE`) e reaproveita os `animal_id` criados (o que sai fica ANULADO, com as regras do estorno) |
| Posição na cadeia (desenho-base 16.1) | O substituto tem `event_seq` novo e a posição (`ordem_seq`) do primeiro evento da cadeia: corrigir não muda a ordem dos movimentos, identificações, marcações, reclassificações, correções de cadastro, pesagens (peso atual na projeção, `AnimalService.pesoVigente`, base estimada da venda) e fatos reprodutivos (situação reprodutiva, `ReproductionService.partos`) do dia |
| Dependentes (RN-040, RN-041) | Estorno (e correção estrutural) revalida a linha do tempo, as sequências de identificação e de marcação e as referências fora da linha do tempo (mãe, pai, touro, valor alocado por outro evento: `REFERENCIA_RATEIO` com o tipo e a data do evento dono do rateio, uma vez por evento e nunca repetindo um `EVENTO_DEPENDENTE`; "refaça o rateio" só quando o dono é um RATEIO; desde o fuzz das Fases 1 a 4, passada 3 (seção 63.4), todo rateio da cadeia do lançamento — o de hoje e os substituídos pelo re-rateio, que valem nas datas de antes dele —, pela conta única `Repository.alocacoesDaCadeia`, e o substituído com "estorne esse rateio antes") sem o original → CONFLICT com `details[].conflito = {event_id, tipo, subtipo, data, nome}` do evento que impede: transferência posterior (`ORIGEM_DIVERGENTE`), fato ou saída de animal criado (`EVENTO_DEPENDENTE`), recompra ou reentrada (`ENTRADA_JA_DENTRO`), retirada ou troca de brinco (`SEM_IDENTIFICACAO`, `REMOCAO_DE_OUTRO_CODIGO`, `IDENTIFICACAO_JA_EXISTE`), desmarcação (`NAO_MARCADO`), cria de quem teve o sexo corrigido (`REFERENCIA_GENEALOGICA`), registro reprodutivo de que o animal é o touro (`REFERENCIA_TOURO`), registro anterior ao marco zero que só cabia com o nascimento ou a chegada que a correção estornada trazia (`ANTES_DO_NASCIMENTO`, `ANTES_DA_ENTRADA`: o depois usa o nascimento e a chegada da projeção sem o evento; revisão 3). Em toda referência (genealogia, touro, parto da matriz), `conflito` traz o `event_type`, o subtipo, a data e o nome do lançamento que impede, e cada lançamento entra uma vez |
| Conjunto final na correção (RN-045) | Na correção, a situação de hoje sem o original não decide a volta ao rebanho (JA_NO_REBANHO, ANIMAL_MORTO e, desde a seção 69.11, o NAO_ENCONTRADO do animal HISTORICO recomprado e movido depois, que sem o original a projeção dá como ANULADO; o animal PENDENTE continua recusado): a linha do tempo final, com o substituto no lugar do original, decide (a volta levada para depois da morte → CONFLICT `FORA_DO_REBANHO` com a morte). O brinco "que volta" é o do conjunto final (sem o original e com as linhas de brinco do substituto): corrigir só o motivo de uma retirada não devolve o número; levar a retirada para depois de o número ir para outro animal → CONFLICT com a entrada dele |
| Mãe de parto (RN-012, RN-060) | Correção que tira o sexo F de quem é mãe de parto vigente (mesmo só de natimorto, sem cria cadastrada) → VALIDATION `SEXO_DA_MATRIZ`; estorno ou correção que volta o sexo para M → CONFLICT `PARTO_DA_MATRIZ` com o parto |
| Chegada declarada (04, seção 6) | Registro anterior ao marco zero se valida contra `Timeline.chegadaDeclarada` (não contra a volta mais recente), no comando, na integridade e no desfazer da importação; a correção de `data_entrada` corrige a chegada declarada do rebanho inicial mesmo depois de uma volta |
| O que volta | Sem o original, o animal volta ao que a reconstrução dá (situação, pasto, brinco, categoria, marcações, custo, mãe e pai); se o brinco que volta já é de outro animal (`BRINCO_DUPLICADO`), a mãe ou o pai que voltam não passam pela genealogia (`REFERENCIA_GENEALOGICA`: mãe macho, pai fêmea, progenitor anulado ou nascido depois, ciclo; revisão 3: também com a mãe e o pai de sempre, quando o que volta é o nascimento do próprio animal — CONFLICT com a correção que pôs o progenitor), o sexo ou o nascimento que voltam não cabem com o registro reprodutivo de que ele é o touro (`REFERENCIA_TOURO`) ou a categoria manual que volta está desativada (`CATEGORIA_INATIVA`) → CONFLICT com o registro que impede. O desfazer da importação de eventos faz a mesma conferência (`EventService.conferirRestauracao`) |
| Sem ressurreição, sem estorno de estorno (RN-043) | Estornar o substituto não revive o original (a anulação é definitiva); evento já anulado → `JA_ANULADO`; ESTORNO → `ESTORNO_NAO_SE_ESTORNA` (estornar ou corrigir) |
| Financeiro | Os lançamentos do original deixam de valer pela vigência (`status`/`status_pagamento` CANCELADO, `cancelado_por_event_id`); parcela LIQUIDADA → `PARCELA_LIQUIDADA`; competência no período fechado → aviso `PERIODO_BLOQUEADO` |
| Histórico e trilha | `evento.listar` mostra anulados e estornos (no histórico de um animal, também os estornos dos eventos dele); `evento.obter` traz o anulado com o anulador; `auditoria.listar` mostra o ESTORNO com quem, quando e o motivo (seção 11) |

**Revisão final (rodada 5).** Com o reuso de brinco desligado, o período que o estorno, a correção que tira a linha do
original ou o desfazer devolvem ao animal não pode ter um número que outro animal usou em qualquer época (`BRINCO_APOSENTADO`,
`CONFLICT` com o registro do outro animal; dentro de `conferirPeriodosDeBrinco_`, a mesma regra do registro). Na correção,
os anexos de cada lançamento passam ao do substituto pelo papel e, dentro dele, pelo parceiro e pelo valor (depois só pelo
parceiro; pela posição só com o mesmo número de itens, o original na ordem do `financial_id`); o que não casa fica no
evento e `impactos.anexos_soltos` dá os nomes para a revisão ("Ficam sem lançamento"). A recusa da categoria manual × sexo
(`CATEGORIA_INCOMPATIVEL`, registro e estorno) manda estornar ou corrigir a reclassificação citada.

Testes: `tests/estorno.test.js` (um caso por tipo e subtipo ativo, CT-07, CT-08, CT-09 pela `api()`, CT-17 (b), CT-18 com a
identificação, cadeia de substituição, histórico e auditoria), `tests/identificacao.test.js` (IDENTIFICACAO, MARCACAO,
RECLASSIFICACAO, DIVERGENCIA_CONTAGEM, RN-004 e CATEGORIA_EM_USO) e a varredura de quedas com o estorno de transferência
(`tests/unitofwork.adversarial.test.js`, cenário `estornoTransferencia`).

## 31. Ataque ao motor e ao financeiro da Fase 2 — `tests/fase2.adversarial.test.js`

Modelo de referência do rebanho escrito no teste (linha do tempo por animal pela regra de 05, seção 4.3, com a posição do
substituto de 16.1; sequências de identificação e de marcação; maior resto) que prevê o desfecho de cada comando: aceito,
VALIDATION (problema numa linha do próprio comando ou erro de entrada) ou CONFLICT — e, no CONFLICT, o conjunto exato de
eventos que impedem (`details[].conflito.event_id`). A origem que o servidor tira da linha do tempo não vira erro próprio
(seção 14). Propostas: `propTransferencia`, `propSaida` (MORTE, DESCARTE, DIVERGENCIA_CONTAGEM, com o lançamento opcional),
`propCompra` (novos e volta; CABECA, valor por animal, kg vivo; frete; parcelas vazias, explícitas ou com 1 centavo de
erro), `propVenda` (CABECA ou kg vivo; desconto; deduções retidas), `propNascimento` (gêmeos, natimorto, correção que
anula ou cria cria), `propIdentificacao`, `propMarcacao`, `propLocalizacao`, `propVolta`, `propEstorno`; toda proposta
aceita também como correção (`substitui`). Depois de cada comando: simulação = gravação (mesmo desfecho e mesmos
lançamentos), resposta com as projeções do modelo, reenvio com a mesma chave (duplicado idêntico, nada gravado) ou com
outro conteúdo (`IDEMPOTENCY_MISMATCH`), recusado sem linha gravada, e, pelo `apoio-oraculos.js`, modelo = replay cru =
sistema no inventário (Timeline, `inventario.posicao`), nos elegíveis de cada tipo, na ficha de cada animal (situação,
pasto, saída, brinco, marcações, custo de aquisição), nas alocações e nas invariantes de 03b, seção 14; no fim de cada
sequência, painel e cartões dos pastos, visão geral, carga inicial e a verificação de integridade sem erro de dado. Três sementes fixas de 140 passos e casos dirigidos
(fato no dia da saída, mesmo dia com as classes 0, 1 e 2, substituição em cadeia, estorno de compra com venda posterior,
gêmeos com natimorto, correção de localização, centavos patológicos, arroba e carcaça, parcelas de 1 centavo, reenvio).

## 32. Anexos de evento (E2.9) — `FileService`, `EventService`, `Components` (`Anexos`), `Events`, `Animals`

Nota fiscal, GTA, laudo (tipo DOCUMENTO, rótulo "Documento ou laudo": o enum TIPO_ANEXO de 03a não tem LAUDO) e foto de
qualquer evento que vale, por `anexo.adicionar` (comando próprio, auditado), com a entidade EVENTOS (o evento) ou FINANCEIRO
(um lançamento financeiro do evento: o boleto do frete, o romaneio na receita, o recibo da comissão). Contratos das funções
na seção 16.

| Regra | Como |
|---|---|
| Ligação | `ANEXOS.event_id` = o evento (EVENTOS) ou o evento que criou o lançamento (FINANCEIRO); `financial_id` na forma pública. Linha filha (02, seção 5): vale enquanto o evento vale |
| Histórico | Evento estornado ou corrigido: os anexos dele seguem em `evento.obter` e `anexo.obter` com `vigente = false`; não recebem arquivo novo nem perdem os que têm (`JA_ANULADO`); a limpeza diária não leva o arquivo à lixeira. Linha inerte (gravação que falhou) não aparece em lugar nenhum (`NOT_FOUND`) |
| Correção | O substituto ocupa o lugar do original: cada anexo ATIVO do original vira uma linha filha do substituto na mesma operação (`impactos.anexos`), com o mesmo arquivo do Drive; o de lançamento vai para o lançamento do substituto com o mesmo papel e a mesma ordem (ANIMAIS, FRETE, OUTRO, RECEITA, DEDUCAO:<tipo>; um lançamento só nos dois → o mesmo) ou, sem par, para o evento. Remover a cópia não apaga o arquivo que o histórico usa |
| Remoção | `anexo.remover` com justificativa obrigatória (AUDITORIA: `status` ATIVO → REMOVIDO com o motivo); só de anexo que vale |
| Limites | Os do anexo de animal: 5 MB, `MIME_ANEXO`, FOTO só imagem; o aparelho reduz a imagem para JPEG e recusa outro tipo antes de enviar (`Campos.lerArquivo`); o servidor confere tudo de novo |

Interface:

| Peça | Contrato |
|---|---|
| `Anexos.carregarImagem(img, anexo_id, miniatura)` | Data URL de `anexo.obter` no `<img>` |
| `Anexos.abrir(anexo, origem)` | Folha com a imagem inteira ou o link "Baixar" (data URL); `vigente = false` → nota "guardado como histórico" |
| `Anexos.enviar({titulo, origem, entidade, entity_id, tipoPadrao, ligacoes: [[financial_id, rótulo]], fotoPrincipal, idBase, aoSalvar})` | `Cadastro.folha` de `anexo.adicionar` (arquivo, tipo, "O arquivo é de" — `EVENTO` ou um lançamento —, descrição, foto principal no animal) |
| `Anexos.remover(anexo, origem, {aviso, aoSalvar})` | `Cadastro.folha` de `anexo.remover` com a justificativa obrigatória |
| `Anexos.lista(itens, {podeRemover, detalhe(x), acoes(x), aviso, aoMudar})` | Cartões `.anexo` (`data-anexo`): miniatura, nome, tipo, data, descrição, Abrir, Remover |
| Campo `lista` com `rotulos_opcoes` | Rótulos na ordem de `opcoes` (listas montadas na hora) |
| `Anexos.tipoPadrao(event_type)`, `Anexos.escolher({origem, tipoPadrao, aoEscolher})`, `Anexos.pedidoEvento(a, event_id)` | Tipo sugerido pelo evento (NOTA_FISCAL na compra e na venda, GTA na transferência, DOCUMENTO nos demais; o mesmo no detalhe e no formulário); escolha do arquivo SEM enviar (folha `data-escolher-anexo`: arquivo, tipo, descrição; foto que não é imagem recusada no aparelho) → `{arquivo, tipo, descricao}`; o pedido de `anexo.adicionar` desse arquivo para o evento gravado (entidade EVENTOS). Formulário de evento: seção 35 |
| Detalhe do evento (`#/evento/<id>`) | Seção `data-secao="anexos"` ("Documentos e fotos"), menos no ESTORNO: "Anexar nota fiscal, GTA, laudo ou foto" e Remover só no evento que vale; no anulado, a nota de histórico; cada lançamento financeiro mostra "Arquivos: …" |
| Ficha do animal (bloco J) | A mesma peça (`Anexos.enviar` com `fotoPrincipal`, `Anexos.lista` com "Usar como foto principal") |

Testes: `tests/anexos.test.js` (compra, venda, transferência, morte; estorno com e sem dependente; correção de compra, venda e
morte, inclusive retroativa e em cadeia; limites; queda na fase A da correção; rotas pela `api()`), `tests/files.test.js`
(anexo de animal) e `tests/ui/anexos.test.js` (detalhe da compra a 360 px).

## 33. Inventário histórico e lotação (E2.8) — `Timeline`, `InventoryService`, `PastureService`, `EventService`, `Dashboard`, `Pastures`

O inventário de qualquer data sai do replay das linhas vigentes HOJE (04, seção 5.2 (v)): corrigir ou estornar um evento
muda o passado, e nada fica gravado em "foto". As funções estão nas seções 13 (`estadas`, `situacaoEm`, `presentesEm`,
`inventario`, `diasPermanencia`), 15.3 (`pasto.painel`, `lotacao`) e 15.4 (`posicao`, `inventario.posicao`,
`dashboard.obter`).

| Regra | Como |
|---|---|
| Situação na data | ATIVO enquanto há entrada vigente sem saída até o fim do dia D; depois, a da última saída (VENDIDO, MORTO, DESCARTADO, BAIXADO_AJUSTE); sem linha até D, AINDA_NAO_ENTROU. Antes do marco zero não há inventário (`ANTERIOR_AO_MARCO_ZERO`) |
| "Desde quando" | `no_pasto_desde` = início da estada no pasto em que o animal está em D; `no_rebanho_desde` = a entrada vigente. Mesma regra das estadas do bloco D da ficha |
| Peso vigente na data | O último peso conhecido até D (PESAGENS da entrada, compra, nascimento, venda; na Fase 3, as pesagens, sem mudar a regra), dentro de `peso_validade_dias`; vencido ou ausente, o maior entre ele e o de referência da categoria em D (estimado). Sem peso nenhum: fora da UA e do peso médio, contado — nunca zero |
| UA, UA/ha, ocupação | UA = Σ peso vigente ÷ `ua_peso_kg` (450); UA/ha = UA ÷ área (sem área: null, `SEM_VALOR_DE_REFERENCIA`); ocupação = UA/ha ÷ capacidade em UA/ha, ou cabeças ÷ capacidade em cabeças; capacidade nunca deduzida da área |
| Dias de permanência | [entrada, saída): o dia da entrada conta, o da saída não; nenhum dia em dois pastos; Σ dias nos pastos = dias no rebanho; período antes do marco zero não conta. É a base do rateio DIAS_PERMANENCIA (Fase 4: `Timeline.diasPermanencia` + `Utils.ratear`) |
| Aviso de lotação | RN-027 em cabeças e em UA/ha, no pasto de destino, no dia do evento, com a UA e a comparação das consultas (seção 14). Na simulação, o mesmo aviso |
| Visão geral | Posição em Df com os filtros; movimento, receita e séries do período; título de hoje sem filtros |

Interface (até a Fase 5, E5.1; desde ela, os 6 filtros e as faixas da seção 73): `TelaInicio` tem o período ("De", "Até", "Ver"; `data-periodo`; vazio = padrão do servidor, que volta nos campos),
o cartão `peso-medio`, a seção `data-secao="movimento"` (cartões `nascimentos`, `compras`, `vendas` — cabeças · valor —,
`mortes`, `receita-vendas`; nota quando o período começa antes do marco zero; descartes e baixas na contagem numa linha) e
os gráficos da evolução do rebanho (linha), nascimentos × mortes e compras × vendas (barras); a resposta fica guardada por
(`dataVersion`, período). O painel do pasto mostra o peso médio, a nota de "acima da capacidade", a coluna "No pasto desde"
e a seção `data-secao="permanencia"` ("De", "Até", "Contar": total de animal-dias e a tabela por animal).

Testes: `tests/lotacao.test.js` (exemplos de 05, seção 4.6, e 07, seções 3.3 e 8.2; situação na data; CT-08 e o painel
pela `api()`, com estorno; CT-02 com o inventário anterior e os 59 dias; correção e estorno retroativos mudando o passado;
peso vigente da compra e do nascimento; aviso em UA/ha na compra retroativa, na transferência, na correção, na simulação,
com as duas capacidades, sem área e pela política; visão geral com período, filtros, estorno e falhas),
`tests/pastures.test.js` e `tests/inventory.test.js` (ajustados ao contrato novo) e `tests/ui/lotacao.test.js` (Início e
painel do pasto a 1280 e 360 px).

## 34. Telas da Fase 2, etapa de interface dos eventos (E2.1 a E2.7 na tela) — `Components`, `Events`, `Animals`, `Pastures`, `Settings`, `JavaScript`, `Api`

Todo tipo e subtipo ativo do catálogo passa pelo mesmo fluxo "Registrar evento" (08, seção 4): seletor → formulário do
catálogo → revisão LOCAL ou pelo servidor (`evento.simular`) → avisos com aceite → resultado. Nenhum valor é calculado no
aparelho: rateio, parcelas, valor de cada animal e o financeiro do estorno saem da simulação.

Revisão final (rodada 5): `UI.estadoErro(e, {detalhes, acao})` é o único lugar que mostra um erro fora do formulário de
evento (Cadastro, Configurações, importação): o título do CONFLICT é "Não dá para gravar" (só o CONFLICT da versão dos dados
diz "Os dados mudaram"), os detalhes vêm com `UI.problema` (o link "Abrir …" para o lançamento que impede) e o que só
repete a mensagem fica de fora. Na correção de cadastro, o erro vai para o cartão do dado que a mensagem cita pelo rótulo
(o repetido, para o último) e a revisão, o botão e o rascunho contam animais distintos. A revisão da compra chama o rateado
de "Custo de aquisição por animal (com frete e outros custos)". A tela de sistema mostra `reparo_impedido` no lugar do
botão de reparo.

| Peça | O que existe |
|---|---|
| `Registro` (subtipo) | O subtipo é o primeiro campo, com a pergunta do tipo ("O que fazer" na identificação, "Marcar como" na marcação, "O que corrigir" no ajuste); os campos de cabeçalho do subtipo (`subtipos[S].campos`, ex.: `motivo_descarte`) entram depois dos do tipo e são redesenhados ao trocar o subtipo; o pedido só leva os campos do subtipo escolhido. Na identificação, `BRINCO_ORIGEM` só aparece na retirada (a regra `TIPO_NAO_SE_APLICA` do servidor). Crítico = o do tipo ou o do subtipo (botão de perigo e tela de resultado na baixa por divergência). Verbos: "Gravar a identificação", "Gravar a marcação", "Dar baixa", "Mudar a categoria"; resultados próprios ("Identificação posta em 1 animal.", "1 animal marcado para descarte.", "Baixa gravada: …") |
| Grade de animais novos (`grade_novos_animais`) | Fora da correção: "Preencher em série" (folha `data-folha-serie`: quantos, brinco do primeiro e os campos do lote — sexo, castrado, reprodutor, raça, nascimento e a certeza, idade, origem, pasto, peso, valor — iguais aos do catálogo; os cartões em branco são substituídos) e "Colar da planilha" (folha com as colunas Brinco · Sexo · Idade ou nascimento · Peso · Valor, separadas por tabulação ou ponto e vírgula; "Conferir as linhas" lista os problemas pelo número da linha e só inclui com tudo lido; castrado, reprodutor e a certeza do nascimento aplicados aos colados). O que entra são os valores como digitados: o cartão e o servidor validam |
| `Registro.serieBrincos(inicio, n)` | `{brincos: [texto \| null]}` (0301 → 0301, 0302…; prefixo e zeros à esquerda ficam; vazio = sem brinco) ou `{erro}` (n fora de 1 a 1.000; primeiro brinco que não termina em número) |
| `Registro.lerColagem(texto)` | `{animais: [{brinco, sexo (M\|F), idade_meses \| data_nascimento (yyyy-MM-dd), peso, valor}], problemas: [{linha, mensagem: 'Linha N: …'}], cabecalho}`: sexo M/F/macho/fêmea; nascimento dd/mm/aaaa ou aaaa-mm-dd; peso com 1 casa e > 0; valor > 0; brinco repetido na colagem (pela normalização do brinco); mais de 5 colunas |
| Parcelas (`bloco_parcelas`) | "Dividir em parcelas" (folha `data-folha-parcelas`: quantas, vencimento da primeira, intervalo — todo mês no mesmo dia, 30, 15 ou 7 dias —, forma de pagamento) substitui as linhas por N vencimentos com o valor em branco: o servidor divide em partes iguais e a revisão mostra cada parcela. `Registro.vencimentos(primeiro, n, intervalo)` → `[yyyy-MM-dd]` (MES: o mesmo dia ou o último do mês) |
| Revisão | "Ver os animais" traz, com a simulação, o valor de cada animal (`impactos.financeiro.por_animal`; `data-valor-animal` em centavos; na venda, o líquido) e, nos tipos com subtipo, o que muda em cada um (código, motivo, categoria, campo corrigido em palavras). No estorno, "Financeiro cancelado" (`impactos.cancelados`). `Registro.impactosServidor(s)` e `Registro.diferencas(s)` ficam expostos para os testes |
| Problemas do servidor | Cada detalhe com `conflito` ganha o link "Abrir <nome> de <data>" ("Abrir a marcação para descarte de 01/05/2026": `conflito.nome`, ou `Store.nomeEvento(tipo, subtipo)`; `data-conflito` = `event_id`) para o lançamento que impede (08, seção 8), na lista do evento e no cartão do animal; o rascunho fica guardado ao sair |
| Correção (`Registro.diferencas`) | Itens do original por animal (`corrige.antes.itens` na correção de cadastro, um item por campo): comparados na ordem; "mais uma correção", "N correções a menos" e, no tipo com subtipo, o animal tirado "fica como estava antes dele" |
| `TelaEventos` | "Corrigir" para todo tipo e subtipo ativo, menos o ESTORNO (`previaManejo_`: identificação — tipo, código, motivo —, marcação — ação e motivo do descarte do payload —, ajustes — a justificativa de AJUSTES ou `payload_json.motivo_ajuste`; correção de cadastro com um item por linha de AJUSTES; brinco certo; pasto onde está; categoria; observação da baixa). Detalhe: "Identificações" (retirada como "retirado em"), "Marcação", "Correções" com os valores em palavras (categoria, pasto, mãe ou pai pelo nome; vazio na categoria = automática), "Motivo do ajuste", a baixa por divergência em "Saída do rebanho" e, em cada lançamento financeiro com rateio, "Por animal (N)" (`data-alocacoes`, `data-alocacao` em centavos; base em kg no rateio por peso) |
| `TelaRebanho` (ficha) | Atalhos à vista: Transferir, Vender, Registrar morte, Registrar parto, Voltar ao rebanho; "Mais registros" (`data-atalho-ficha="MAIS"`) abre a folha com Descartar, Pôr brinco (sem brinco) ou Trocar e Tirar o brinco, Marcar ou tirar a marca de descarte e de não localizado (a ação vem pela marca do animal), Mudar a categoria, Não encontrado na contagem, Corrigir brinco lançado errado e Corrigir o pasto (`data-atalho-ficha="TIPO.SUBTIPO"`). Só tipo e subtipo ativos e animal ativo |
| `TelaPastos` (painel) | "Transferir daqui" e "Vender daqui" (`data-atalho-pasto`): o pasto de origem e os animais do pasto já marcados |
| `TelaConfig` (auditoria) | A trilha completa (`auditoria.listar`): filtros "O que mudou" (inclui Lançamentos), "O que foi feito" (gravado, corrigido, estornado, dado do animal corrigido, cadastro criado ou alterado…) e período pela data na fazenda; colunas Quando, Quem, O que foi feito, Em quê (o lançamento com link), De → para, Motivo |
| `Fmt` | `ROTULOS.IDENTIFICACAO.BRINCO` ("Brinco da fazenda"), `ACAO_MARCACAO`; `rotuloOpcao` de `tipo_identificacao` e `acao` |
| Revisão 1 da Fase 2 (interface) | `Store.nomeEvento(tipo, subtipo?, pronto?)` (o `nome` do catálogo ou do servidor: "Estornar a venda de 30 animais", "Abrir a compra de 15/03/2025"); `Store.valorLegivel(campo, valor)` e `Store.nomeDeReferencia(id)` (identificador → nome do pasto, propriedade, categoria, parceiro, conta ou animal; S/N → sim/não; data → dd/mm/aaaa; nunca o código cru) no detalhe dos ajustes e na trilha de auditoria, que nomeia também o campo (`Fmt.ROTULOS.CAMPO_CADASTRO`, `CAMPO_CORRIGIVEL`) e o parâmetro pelo rótulo; `Fmt.ROTULOS.AVISO` (os 13 avisos) na configuração e nos "Avisos aceitos ao gravar"; lista e detalhe de eventos com `rotulo_subtipo`. O resultado de uma correção não oferece "Desfazer" (estornar o substituto apaga o lançamento inteiro; a revisão do estorno de um substituto diz isso em "Atenção"). O detalhe da venda mostra `totais_venda` e a correção da compra usa `papeis` de `evento.obter` (nenhuma conta no aparelho) |
| Revisão 2 da Fase 2 (interface) | `Registro.abrir(tipo, previa)` trata as próprias falhas (rascunho no servidor que não pôde ser lido ou apagado, sem conexão): aviso "Não foi possível abrir o registro: …" e `false`, nunca uma rejeição sem tratamento (os atalhos da ficha, do pasto e do rebanho, Estornar, Corrigir e Desfazer). `Registro.notaCorrecao(s)`: a nota do topo da correção pelo que acontece com o animal tirado — anulado só o que o lançamento cadastrou (`linhas[].criado`; crias do parto), o que já existia "fica como estava antes deste lançamento". Data antes do marco zero: a nota segue `aceita_historico` do catálogo (ou o original histórico na correção: `corrige.historico`) — "entra como histórico informativo" ou "este lançamento não pode ter data antes disso". Parto histórico: a revisão mostra "Registro histórico" (sem "Pasto das crias") e o resultado conta as crias pela `situacao_cadastral` devolvida ("Parto histórico gravado (antes do marco zero): a cria fica no histórico…"). Aviso com `conflito` (possível duplicidade) ganha o link "Abrir <nome> de <data>", como os problemas. Revisão do estorno: `textoCancelados` ("receita de R$ X e deduções de R$ Y"). Detalhe de lançamento cancelado: "Títulos sem efeito (lançamento cancelado)" (`data-titulos="sem-efeito"`) e "Rateio sem efeito", sem "(em aberto)" nem "distribuídos". Pasto vazio: "Transferir para cá" (TRANSFERENCIA com o destino e a data do painel) e "Registrar a chegada de um animal" (`data-entrada-pasto`: `TelaRebanho.comoEntrou(origem, pastoId)`, a folha "Como o animal entrou?" com o pasto já escolhido), nunca o rebanho inicial direto |
| Revisão 4 da Fase 2 (interface) | Prévia da correção do parto: o pasto das crias e a raça iguais ao que o servidor propõe (`evento.obter.propostas`) ficam vazios e acompanham a mãe e a data corrigidas. Prévia da compra e da venda: no lote de um animal (critério gravado DIRETO), a carcaça na linha leva o critério PESO_CARCACA (sem ela, CABECAS); no registro histórico (`pre_marco_zero`), os animais vêm das linhas de efeito 0 e o grupo de parcelas não é exigido (`corrige.historico`: o histórico não tem caixa). Correção de tipo com subtipo: o subtipo aparece só para leitura (`data-campo="__subtipo"` com `data-somente-leitura`), com "Para mudar o que foi lançado, estorne este lançamento e lance de novo." Revisão da correção: sem a linha "Animais" repetida do servidor; "Tirados do lançamento: N animal(is) volta(m) ao que era(m) antes dele" (`impactos.voltam`), "Animais que deixam de existir" só com `impactos.anulados`; "Documentos e fotos do original" (`impactos.anexos_nomes`). Valor de cada animal pelo tipo: "Custo do animal / por animal" na morte, "Receita do animal / por animal" na venda e no descarte, "Valor …" nos demais (também em "Ver os animais"). Linha do tempo da ficha: ajustes por `Store.valorLegivel` (pasto, categoria, mãe, pai e certeza pelo nome; nunca identificador nem código cru), em ordem canônica (data, classe, posição na cadeia: `AnimalService` ordena pela `ordemSeq`). Seletor com data passada: o sexo (`filtro.sexo`) vem antes da presença ("não é fêmea"). Pasto desativado e vazio: só a nota "reative-o em Editar pasto", sem "Transferir para cá" nem "Registrar a chegada". Ajuda de "Outras identificações" em linguagem de campo |
| Revisão 3 da Fase 2 (interface) | Prévia da correção (`TelaEventos.previaCorrecao`): o que o servidor propôs quando o campo veio vazio não vira valor digitado (§20, regra 8; 03b, 10.2) — a descrição proposta dos custos da compra, do custo da morte, da receita do descarte e das deduções da venda fica vazia (segue o tipo e a data); o vencimento "à vista" (o primeiro título na data do evento) fica vazio; na dedução retida, o parceiro igual ao comprador e o vencimento igual ao primeiro recebimento ficam vazios (acompanham o comprador e o recebimento corrigidos); a parcela única da compra fica sem valor; com um animal só (critério gravado DIRETO), o lote propõe CABECAS e a venda ou a compra por cabeça sem preço repõe o valor do animal. `Campos.opcoesDe(def, atual)` e as opções de parceiro, conta e categoria incluem o item desativado que é o valor atual, com o rótulo de verdade e "— desativado" (`Store.itemLista`), e `Campos.converter` o aceita (quem decide é o servidor); o valor que não está em cadastro nenhum aparece como "Valor anterior (não está mais no cadastro)", nunca o código cru. Confirmação do desfazer da importação pelo tipo e pela situação (`TelaImportacao.consequenciaDesfazer`). Visão geral: o rascunho ENVIANDO aparece como "enviado sem resposta do servidor · verificando se gravou", e o Descartar pergunta ao servidor antes de apagar (`Registro.descartarVerificando`: gravado → nada se apaga e vai ao resultado; sem resposta → o rascunho fica) |

Testes: `tests/telas.fase2.test.js` (Node: série, colagem e vencimentos; o que a grade produz aceito pelo servidor, com a
divisão das parcelas; campo do subtipo; a correção de cada tipo e subtipo de manejo e ajuste reproduzindo o original; o
financeiro do estorno; o motivo da baixa por divergência) e `tests/ui/eventos.fase2.test.js` (Playwright, a 1280 e a 360 px:
CT-03 e CT-04 inteiros pela tela, colar da planilha, estorno com dependente e auditoria, manejo pela ficha com as
correções); a compactação da página em `tests/interface.test.js`; a revisão 2 em `tests/ui/revisao2.test.js` e, no Node,
`tests/revisao2.motor.test.js` e `tests/revisao2.financeiro.test.js`; a revisão 3 em `tests/ui/revisao3.test.js` e, no Node,
`tests/revisao3.motor.test.js`, `tests/revisao3.financeiro.test.js` e `tests/revisao3.interface.test.js`.

## 35. Telas da Fase 2, etapa de pastos, importação e anexos (E2.8 a E2.10 na tela) — `Pastures`, `Import`, `Components`, `Events`, `PastureService`, `ImportService`

Nada é calculado no aparelho: a posição de cada pasto numa data sai do replay do servidor (`pasto.listar` e `pasto.painel`
com a data), o agrupamento das linhas de um lançamento sai da validação (`importacao.linhas`), e as regras de deixar de
fora e da aprovação parcial são conferidas de novo no servidor (`importacao.importarBloco`, seção 18.2).

| Peça | O que existe |
|---|---|
| `TelaPastos` (lista) | "Posição em" (`data-posicao`: data do marco zero a hoje + "Ver"): hoje, os cartões do store; noutra data, `pasto.listar` `{data, incluir_inativos: true}`, com a frase `data-posicao-em` ("Posição em dd/mm/aaaa, recalculada pelos lançamentos que valem hoje."). Cartão: Cabeças, UA, UA/ha, Ocupação (`60% (por UA/ha, estimado)`), "Acima da capacidade informada" (`data-acima-capacidade`); antes do marco zero, só "Cabeças: Sem dado (…)". A data escolhida fica na memória da tela (nunca na rota, §17) e vale também para o painel; data futura volta a hoje |
| `TelaPastos` (painel) | O mesmo campo "Posição em" (`#pst-data`), iniciado com a data da lista; a lotação usa o "Sem dado" e, sem área ou sem capacidade, a nota "informe a área e a capacidade do pasto em Editar pasto"; atalhos de registro só na posição de hoje |
| `TelaPastos.valor(campo, ind, pasto, formatar)` / `motivoSemDado(campo, ind, pasto)` | Indicador `{valor, motivo, n, estimado}` → número formatado (+ " (estimado)") ou `Sem dado (<motivo>)`. Motivo em palavras (campo: `cabecas`, `ua`, `ua_ha`, `ocupacao`, `peso`): `ANTERIOR_AO_MARCO_ZERO` → "a data é anterior ao marco zero, dd/mm/aaaa"; ocupação sem capacidade em UA/ha nem em cabeças → "o pasto não tem capacidade informada"; UA/ha ou ocupação com `SEM_VALOR_DE_REFERENCIA` sem área → "o pasto não tem a área informada"; sem peso → "nenhum animal do pasto tem peso conhecido"; pasto vazio → "nenhum animal no pasto" |
| `TelaImportacao` (1 Tipo e arquivo) | O título acompanha o tipo escolhido ("Importar compras de animais"); "Baixar o modelo da planilha" (`modelo-importacao-<tipo>.csv`, BOM e `;`, o cabeçalho do modelo do tipo, que o mapeamento reconhece inteiro) |
| `TelaImportacao` (3 Validação) | Na importação de eventos, "Como o sistema entendeu" mostra cada campo lido com o rótulo do modelo (`valorLido(campo, v)`: data, R$, parceiro e pasto pelo nome, listas pelo rótulo) e "(lançamento das linhas 2, 3)". Com a importação VALIDADO, cada linha válida tem a caixa "Deixar de fora" (`#fora-<linha>`, `data-fora` = as linhas do lançamento): marca e desmarca o lançamento inteiro; `data-deixadas` resume ("Deixadas de fora por você: N linhas (…)", "Trazer todas de volta"). A escolha fica na memória da tela até importar; validar de novo a limpa |
| `TelaImportacao.planoConfirmacao(contadores, ignorar)` | `{importar = válidas − deixadas, fora = com erro + duplicadas + deixadas, reprovadas, ignorar_linhas (números, sem repetição, crescente), modo (TOTAL só sem nada de fora; senão PARCIAL_APROVADO), aprovacao: {importar, ignorar: fora} \| null}` — o que a confirmação mostra e o bloco 1 envia; o servidor recusa grupo partido (`GRUPO_PARCIAL`), dependente de linha deixada de fora (`DEPENDE_DE_LINHA_IGNORADA`, `PROGENITOR_IGNORADO`) e aprovação diferente dos números (`APROVACAO_DIVERGENTE`), e a tela de execução mostra o motivo com "Voltar à validação" |
| `TelaImportacao` (4 Confirmação) | "Linhas que ficam de fora: N (X com problema; Y deixadas de fora por você: linhas …)"; com algo de fora, "Importar" só habilita com a caixa "Importar só as N válidas e ignorar M"; nada a importar → nota de erro e botão desligado |
| Reconciliação (`blocoReconciliacao`) | No relatório final e na lista de importações ("Reconciliação com o marco zero" › "Conferir agora", `importacao.reconciliacao`, sem gravar): resumo (na fotografia, com histórico, que não batem, pastos com contagem diferente, brincos sem animal); tabela dos animais (`data-reconciliacao="animais"`: Animal com link para a ficha, "O que não bate" = rótulo do código + explicação, No marco zero e Pelo histórico — "no rebanho, <pasto>" ou "fora do rebanho" —, O que fazer, Registro com o link "Abrir <tipo> de <data>"); tabela dos pastos (`data-reconciliacao="pastos"`: No marco zero, Pelo histórico, Diferença, Animais); lista dos brincos sem animal (`data-reconciliacao="sem-animal"`). Sem divergência: "O histórico bate com a fotografia…" |
| `Registro` (formulário de evento) | Seção `data-anexos-form` "Documentos e fotos" em todo tipo menos o ESTORNO (08, seção 4.3: depois das observações): "Anexar nota fiscal, GTA, laudo ou foto" (`Anexos.escolher`, tipo sugerido pelo evento), a lista escolhida (`data-anexo-form` = nome do arquivo, "Tirar"). Os arquivos ficam só na memória do formulário (não vão ao rascunho, que tem teto de 96 KB em partes de 8 KB: um arquivo de até 5 MB não caberia) e cada um ganha a sua chave (`anx:<uuid>`); a revisão mostra "Documentos e fotos: … (enviados depois de gravar)". Na correção (revisão 4), a seção avisa quais documentos do lançamento original passam a ela sozinhos (`corrige.anexos`, da prévia) e a revisão mostra "Documentos e fotos do original" pelos nomes que o servidor devolve em `impactos.anexos_nomes` |
| `Registro` (resultado) | Gravado o evento, cada arquivo vai por `anexo.adicionar` ao `event_id` da resposta (a correção: ao substituto), um comando por arquivo com a chave dele, e o resultado passa a ser a tela persistente (mesmo com 1 animal): `data-anexos-resultado` com o estado de cada arquivo (`data-anexo-estado` PENDENTE, ENVIANDO, ENVIADO, FALHOU com o motivo) e "Tentar de novo" (mesma chave: não duplica). O evento já gravado não depende do anexo: também dá para anexar depois pelo detalhe |

Testes: `tests/telas.pastos-importacao.test.js` (Node: `pasto.listar` com a data igual ao painel, antes do marco zero, data
futura e inválida, o estorno mudando o passado; o "Sem dado" com cada motivo sobre as respostas reais; `lancamento` em
`importacao.linhas`, inclusive noutra página; `planoConfirmacao` aceito pelo servidor só com o lançamento inteiro e com
a aprovação igual aos números, as linhas IGNORADA e a auditoria; o pedido do anexo do formulário aceito uma vez só pela
chave) e `tests/ui/pastos-importacao.test.js` (Playwright, a 1280 e a 360 px: pastos em data com o painel na mesma data
e antes do marco zero; importação de compras com o modelo baixado, "Deixar de fora" do lançamento inteiro, confirmação
parcial, reconciliação em tabela no relatório e na lista; GTA no formulário da transferência com falha de envio e
"Tentar de novo", vista no detalhe).

## 36. Teste aleatório de todos os comandos da Fase 2 (fuzz baseado em modelo) — `tests/fase2.fuzz.test.js`, `tests/apoio-fuzz.js`, `tests/fase2.fuzz.regressoes.test.js`

Garantia que vale para todos os caminhos, em vez da lista de conferências de cada um: depois de qualquer comando da Fase 2,
pela `api()` (como a tela chama), o estado inteiro confere. O motor é `tests/apoio-fuzz.js` (não é arquivo de teste).

| Peça | Contrato |
|---|---|
| Registro único dos tipos (Fase 3, etapa BASE) | Cada tipo de evento do gerador (o subtipo do ajuste conta como tipo) é uma entrada de `registrarTipo(nome, {peso(S), propor(c), montar(sis, spec), animais(spec), mudaData, dataAntiga, mutarAnimais(c), mutarValores(c), mutarOutro(c), criados(spec, proximo), doGravado(c, e), efeito(c)})` (obrigatórios: `peso`, `propor`, `montar`, `animais`, `efeito`); cada tipo de importação, de `registrarImportador(tipo, {vezes, arquivo(c)})`. O sorteio do "registrar" (pesos na ordem de registro), a correção (`mutar` delega o que muda a cada tipo), a correção para outro tipo, a correção pelas linhas gravadas (`specDoGravado`), a memória dos animais criados e o oráculo do efeito (`oraculoEfeito` → `efeito` da entrada, com o contexto do evento gravado) só consultam os registros (`TIPOS`, `IMPORTADORES`, exportados). A reorganização foi conferida pela sequência: 24 sementes × 60 passos com os mesmos comandos e os mesmos desfechos antes e depois. `stats.porEvento`: registro ou correção aceitos por tipo e subtipo. Teste novo: todo tipo e subtipo ativo do catálogo tem entrada e é aceito ao menos uma vez nas sementes fixas, nenhuma entrada é de tipo inativo, e todo tipo importável (`ImportService.modelo().tipos`) tem arquivo — o tipo que fica ativo sem a sua entrada falha no `npm test` |
| PESAGEM (Fase 3, E3.1) | Entrada `registrarTipo('PESAGEM', …)` (peso 6): de 1 a 4 animais presentes no dia (hoje ou outra data da vida deles), momento, método e jejum sorteados, 15% por lote (10% destes com uma cabeça a mais, recusada), o peso perto do último (10% um peso qualquer de 60 a 660 kg, que costuma dar o aviso PESO_IMPLAUSIVEL, na lista de avisos aceitáveis; 4% fora da faixa ou com duas casas, recusado); a correção tira ou põe animal, muda os pesos ou o total do lote, liga ou desliga o lote, troca o momento ou o jejum; `doGravado` refaz a especificação pelas linhas de PESAGENS e pelo payload; o efeito confere uma PESAGENS por animal com a data do evento, o momento, o método (MEDIA_LOTE no lote), o peso (a média de 1 casa no lote) e a linha do animal com efeito 0. Oráculo global novo `REPLAY:PESO_ATUAL`: o peso atual e a data da última pesagem de cada animal = a última pesagem vigente (data, posição na cadeia, sequência) pelas linhas cruas de PESAGENS. O gerador da IDENTIFICACAO sorteia o subtipo antes (a primeira identificação vai para um animal sem brinco 70% das vezes): com a PESAGEM no sorteio, a primeira identificação deixou de ser aceita nas 16 sementes de antes, e a semente 57 entrou nas fixas |
| SANIDADE e ESTOQUE (Fase 3, E3.2 e E3.3) | Montagem com três produtos, criados depois do rebanho de base (os identificadores dele, que as regressões fixas citam crus, não mudam) (`@v:vacina` com estoque e 50 doses por frasco, custo 1,85; `@v:vermifugo` em mL sem estoque, 0,035; `@v:antibiotico` em mL com estoque, 0,5) e o protocolo `@q:vacina` (a cada 180 dias). Entrada `registrarTipo('SANIDADE', …)` (peso 10): 1 ou até 4 animais presentes no dia, o subtipo sorteado (os seis), o produto do subtipo (75%), outro do cadastro, o nome livre (às vezes com dose e unidade) ou nenhum (a recusa onde é obrigatório); o modo por cabeça, por peso (SEM_PESO quando o animal não tem peso nem referência) ou total, a dose de um animal, a quantidade informada, o protocolo (na vacinação; 3% noutro procedimento, a recusa), a carência, a próxima (0 dia = DATA_INVALIDA), o lote vencido (PRODUTO_VENCIDO), o serviço pago no ato em 3 parcelas; a correção tira ou põe animal, muda a dose, a quantidade, a carência e o serviço, troca o subtipo (refeito o que é dele), o produto, o modo, o protocolo e a próxima; `doGravado` pelas linhas de SANIDADE, pelo payload e pelo lançamento do serviço. O efeito confere um registro por animal (procedimento, data, produto, nome, protocolo, fim da carência, próxima pelo protocolo), a dose pelo modo, a unidade, a saída do estoque (a informada ou a soma das doses), o consumo (centavos de quantidade × custo do produto agora, conta pela categoria, sem parcela), o serviço com as parcelas, o custo de cada animal = alocações, o rateio por cabeça com diferença de no máximo 1 centavo e `total_value`. Entrada `registrarTipo('ESTOQUE', …)` (peso 3): entrada (embalagens, quantidade ou as duas que não batem; à vista ou em parcelas; fornecedor) ou acerto (contagem, perda, vencimento) do produto com estoque (70%) ou de qualquer um (o sem controle é a recusa no acerto); o efeito confere o lançamento COMPRA_INSUMOS com o produto e a quantidade, as parcelas, o movimento só com o controle (custo por unidade = valor ÷ quantidade) e, no acerto, o movimento = contado − saldo na data (sem o próprio evento) ou − perda. Cadastros no meio: o produto liga e desliga o estoque, muda o custo, é desativado e reativado ou troca a unidade (PRODUTO_EM_USO depois do uso); o protocolo muda o intervalo ou é desativado. Avisos novos aceitáveis e com política: ESTOQUE_INSUFICIENTE e PRODUTO_VENCIDO. Oráculo global novo `REPLAY:ESTOQUE`: o `estoque_atual` de cada produto = Σ dos movimentos vigentes (entrada +, saída −, acerto com o sinal) com o controle ligado, vazio sem ele, pelas linhas cruas. As 17 sementes fixas aceitam os seis subtipos e os dois do estoque sem mudar a lista |
| Montagem (`montar(opcoes)`) | `setup()` do editor; pela `api()`: propriedade, pastos A (5 ha, 6 cabeças), B e C (sem área), fornecedor, comprador, transportador e corretor, o marco zero 01/01/2026 (`vazio`: sem marco zero e sem rebanho), `importacao_lote_linhas = 2`, o reuso de brinco (`reuso`), um touro de referência e o rebanho de base de 8 animais (mãe e cria ao pé, touro, prenhe, valor de abertura). `opcoes = {ordem (alpha \| reverse: a ordem de carga do `src/`), reuso, vazio}` vem da semente |
| Gerador (`gerar`) | A cada passo, pelo estado lido cru da planilha (sem `Timeline`): registrar os 10 tipos ativos e os subtipos (rebanho inicial, outra entrada nova e volta, compra por cabeça, kg vivo, arroba de carcaça e de peso vivo, lote com cada critério e valor de cada animal, com frete, outros custos e parcelas vazias, explícitas, com 1 centavo de erro ou nenhuma; venda com as mesmas modalidades, desconto, deduções e dedução retida; transferência; morte e descarte com o lançamento; parto com gêmeos, natimorto, pai e data antiga; identificação nos três subtipos e em outros tipos; marcação; correção de cadastro, brinco lançado errado, correção de localização, reclassificação, baixa na contagem), corrigir (a especificação do lançamento gravado mudada: data, animal a mais ou a menos, valores, atributos de quem ele criou; também o substituto de um substituto), estornar (também o ESTORNO e o já anulado), `animal.editar` (mãe, pai, sexo, nascimento, chegada, castrado, origem, nome), `config.salvar` (reuso de brinco, zeros à esquerda, marco zero), importação de ANIMAIS e dos 5 tipos de evento (criar, validar cada bloco, validar de novo, importar com TOTAL ou PARCIAL_APROVADO, concluir, desfazer; também com outra em curso e o comando de negócio no meio), reenvio com a mesma chave e `dataVersionEsperada` velha. Passada 2: desativar e reativar no meio o pasto (o Pasto D,
vazio na montagem, e os outros), o parceiro e a categoria (`pasto.salvar`, `parceiro.salvar`, `categoria.salvar`); corrigir
o evento montado pelas linhas gravadas (`specDoGravado`: transferência, morte, parto, compra, venda e identificação, também
os importados, que não têm a especificação do gerador); corrigir para outro tipo ou subtipo; a mesma chave com outro
conteúdo (`IDEMPOTENCY_MISMATCH`, num campo que o comando leva; as chaves de `importarBloco`, `concluir` e `desfazer` vêm do
`import_id`); `dataVersionEsperada` velha em qualquer comando (registrar, corrigir, estornar, editar, cadastro, marco zero);
correção de cadastro com dois animais ou dois campos do mesmo animal; `animal.editar` com dois campos; compra com até duas
voltas; outra entrada com vários animais novos e a volta com um animal novo junto; linha repetida no arquivo de mortes e de
transferências; 100 a 120 passos por semente. Passada 3: cadastros criados e editados no meio, não só desativados
(`gerarCadastro`: pasto novo e com outra área ou capacidade; parceiro novo e com outros tipos; categoria nova e com outro
sexo, faixa, condição ou prioridade, também a troca de prioridade de duas numa operação; item de lista desativado,
reativado, renomeado ou criado, entre os que os comandos usam: causa da morte, motivo e destino do descarte, tipo de parto,
dedução da venda, motivo da identificação, finalidade, raça; touro de referência novo), que os comandos seguintes usam (os
pastos, parceiros, categorias e touros vêm do estado, não da montagem); a causa, o motivo, o destino, o tipo de parto, o
motivo da troca de brinco e a raça variam; outra propriedade (nova, desativada e reativada, a padrão trocada; os pastos
novos podem ser dela e o lançamento pode levar `property_id`); anexos no evento (também no anulado e no ESTORNO), no
lançamento e no animal (foto principal), e a remoção; corrigir a entrada gravada (`specDoGravado` com ENTRADA_INICIAL e OUTRA_ENTRADA:
o rebanho de base da montagem e a entrada da importação de ANIMAIS); reenvio e mesma chave com outro conteúdo também de um
comando antigo, depois de o estado mudar; desfazer de preferência a importação com evento corrigido ou estornado;
`importacao_lote_linhas` e `faixas_etarias_meses` mudados no meio; importação de ANIMAIS com pai (também o touro de
referência pelo nome), chegada e raça, e de NASCIMENTOS com o pai; versão velha também no reuso de brinco. As rotas
`importacao.*` não levam `dataVersionEsperada` (a confirmação revalida) e ficam fora da versão velha. Datas: as do animal (nascimento e véspera, cada lançamento dele, saída e dia seguinte), o marco zero, hoje, amanhã, antes do marco zero. Animais: os presentes na data (85%), qualquer um, o de referência e um inexistente; 35% dos passos usam os animais dos últimos comandos aceitos; brincos repetidos de propósito (o de outro animal, com zero à esquerda). Metade dos comandos vai sem aceite de aviso: com `NEEDS_CONFIRMATION`, a recusa é conferida e o pedido volta com os códigos aceitos, como a tela faz; 25% passam antes pelo `evento.simular` |
| Oráculo de cada passo (`executar`) | Aceito: o efeito que o pedido manda (`oraculoEfeito`: o evento vale, do tipo e da data pedidos, o original anulado na correção; o animal que sai está fora do rebanho no fim do dia e, sem lançamento posterior, com a situação e a data de saída; a transferência e a correção de localização com o pasto; o animal novo com o sexo, o brinco, o pasto e a origem pedidos; o parto com as crias vivas, a mãe, o nascimento e a linha PARTO; a identificação com o código; a marcação, a reclassificação e a correção de cadastro valendo quando são as últimas; o brinco lançado errado trocando o número em uso NA POSIÇÃO dele; venda, compra, morte e descarte com os valores pedidos; a importação no estado do passo e os eventos dela valendo ou não; a configuração gravada; a resposta com os animais como gravados). Recusado: código conhecido, mensagem e detalhes em português, `data_version` e linhas iguais, a chave livre (`operacao.status` INEXISTENTE). Simulação = comando (o mesmo desfecho; com a importação em curso, só o comando é recusado, desenho-base 16.8). Depois de todo passo (`oraculoGlobal`): `sistema.integridade` sem ERRO; `Timeline.conferir` e `FinancialService.conferir` vazios; as invariantes de 03b, seção 14, nas linhas cruas (`apoio-oraculos.invariantesCruas`, agora com a vigência da importação); um replay independente de cada animal (situação, pasto e saída gravados = replay; entradas e saídas alternadas, origem de cada movimento = pasto de antes, nada depois da morte, fato dentro da permanência); o brinco lançado errado de cada AJUSTES vigente; nenhum animal no rebanho em pasto desativado e nenhum animal (fora
ANULADO e PENDENTE) em categoria desativada escolhida à mão (passada 2); a propriedade atual de cada animal no rebanho é a
do pasto em que ele está, e nenhum fora do rebanho tem propriedade atual (passada 3); `inventario.posicao` e `inventario.elegiveis` (transferência e parto) = replay numa data do passo e hoje |
| Oráculos metamórficos (passada 3) | Não dependem de prever a regra, e pegam também a recusa indevida. **Estorno imediato** (`oraculoEstornoImediato`): logo depois de um registro aceito, sem nada gravado entre os dois (mesma `data_version`), o estorno dele é aceito — salvo a recusa de ESTOQUE_INSUFICIENTE com a política BLOQUEIA quando, sem o lançamento, o estoque controlado ficaria abaixo de zero e mais baixo que agora (RN-057; o saldo de antes do registro já era negativo, aceito com AVISA antes de a política mudar), conferida pelo modelo (`estornoBloqueadoPeloEstoque`; seção 46) — e cada animal que existia volta a cada campo de projeção que tinha (`PROJETADOS`: situação, pasto, propriedade, brinco, sexo, nascimento, mãe, pai, categoria, marcações, cria ao pé, chegada, saída, custo, peso, último movimento); os criados ficam ANULADO. **Correção idêntica** (`oraculoCorrecaoIdentica`): a correção logo depois do registro com a mesma especificação (os mesmos `animal_id` criados) é aceita e não muda nenhum animal (o substituto fica na posição do original; `evento_origem_id` passa ao substituto). **Desfazer imediato** (`oraculoDesfazerImediato`): desfazer uma importação depois de concluída, sem outro comando gravado desde o primeiro bloco dela, é aceito e devolve cada animal que existia ao que era. Cadastros e anexos: todo campo pedido gravado (o cadastro novo é a única linha nova da aba), o anexo ligado ao evento pedido (o do lançamento, no FINANCEIRO), ATIVO, só em evento que vale, e a foto principal |
| Sequência gravada e encolhimento | Cada comando é gravado com símbolos no lugar dos identificadores (`@k.aN`, `@k.eN`, `@k.iN`, `@k.pN`, `@k.cN`, `@k.fN`, `@k.lN`, `@k.rN`, `@k.nN`, `@k.mN`: o N-ésimo animal, evento, importação, pasto, categoria, parceiro, item de lista, propriedade, anexo e lançamento que o passo k criou; `@r:base` a propriedade da montagem; `@l:<lista>:<código>` dos itens de lista da montagem; `@b:<brinco>` do rebanho de base, `@p:A`, `@f:fornecedor`, `@x`, `@c:<categoria>`, `@conta`). `reproduzir(opcoes, comandos)` repete num sistema novo (o comando cujo símbolo ficou sem dono é pulado, e o reenvio cujo comando original ficou fora também) e devolve a primeira falha; `encolher` (ddmin) chega à menor sequência com a mesma assinatura (`INTEGRIDADE:<CHECAGEM>`, `EFEITO:<tipo>`, `RECUSA:MUDOU`, `REPLAY:...`, `SIMULACAO`...) |
| Execução | `npm test` roda 17 sementes fixas de 60 passos (o arquivo em cerca de 30 s) e confere que cada tipo foi aceito, com correções, estornos e recusas. `FUZZ_SEMENTES=N` roda N sementes novas a partir de `FUZZ_INICIO` (padrão: o relógio); `FUZZ_PASSOS` (padrão 60), `FUZZ_SAIDA=<pasta>` (cada falha encolhida em JSON), `FUZZ_ENCOLHER=0`, `FUZZ_LOG_TRAVA=1` (lista as recusas da trava). Em falha, imprime a semente e a sequência mínima, pronta para `tests/fase2.fuzz.regressoes.test.js`, que repete cada caso com o mesmo oráculo e confere o desfecho de cada passo |

**Passada 4** (gerador ampliado; lacunas achadas na leitura de `tests/apoio-fuzz.js`): o período financeiro fechado
(`fin_bloqueio_ate`) nunca era ligado; a política de avisos (`avisos_politica`) nunca mudava; os parâmetros que mudam regra
e projeção (idade da desmama, idade reprodutiva, gestação, tolerância do parto, arroba, rendimento, tolerância da
conferência, brinco só de números) ficavam fixos; o brinco com letra ou hífen não aparecia; a correção mudava uma coisa só
(nunca data, animais e valores juntos) e nunca o parceiro, a propriedade, o subtipo da identificação e da marcação, a
origem da venda e da transferência; os ajustes de um animal por item (reclassificação, brinco lançado errado, correção de
localização) tinham sempre um animal (nunca vários, nem o mesmo duas vezes); a `dataVersionEsperada` só ia velha (nunca a
atual, que deve passar); o arquivo de compras tinha uma compra só, por cabeça, sem frete nem parcelas, e o de vendas uma
venda só; o mesmo arquivo nunca era enviado de novo. Tudo isso entrou (ações `parametro`, `bloqueio`, `politica`,
`versaoAtual`; `maisAjustes`, `mutarVarias`; os arquivos de compras e vendas com mais de um grupo, kg, frete e parcelas;
"importar o mesmo arquivo de novo"), com três oráculos novos que valem para todo caminho:
- **período fechado** (`oraculoPeriodo`): o comando aceito que cria lançamento (o do bloco importado ainda sem status) ou
  cancela um que valia, com competência até `fin_bloqueio_ate` em vigor antes dele, passou pela confirmação
  `PERIODO_BLOQUEADO` (política AVISA), foi recusado (BLOQUEIA) ou nada (IGNORA); o aviso só é pedido quando o comando
  mexe num lançamento do período; às vezes o pedido volta sem a justificativa (`semJustAviso`), e a recusa
  `CAMPO_OBRIGATORIO` é o esperado;
- **política de avisos** (`oraculoPolitica`, `oraculoPoliticaGravada`): todo aviso pedido (`NEEDS_CONFIRMATION`), por
  qualquer rota, e todo aviso aceito gravado em `EVENTOS.payload_json` tem a política AVISA (a carência fica fora);
- **versão atual**: com a `dataVersionEsperada` atual, o comando nunca é recusado como se os dados tivessem mudado.

Achados desta etapa (cada um com o caso em `tests/fase2.fuzz.regressoes.test.js`, que falha no código de antes):
- O brinco lançado errado corrigido para antes de uma troca de brinco do mesmo dia: o substituto ocupa a posição do
  original e corrigia um número que ainda não estava no animal (o número da troca ficava gravado como "lançado errado" e
  continuava no animal). `EventService.identificacaoIncorreta_` passou a conferir a posição, não só a data
  (`ANTES_DA_IDENTIFICACAO`, seção 14).
- O mesmo defeito por outros caminhos (a troca levada para antes por correção, a troca ou a primeira identificação
  registradas ou estornadas em volta, o brinco de criação corrigido): a verificação de integridade confere, em
  LINHA_DO_TEMPO, que todo brinco lançado errado vigente troca o número em uso na posição dele (seção 11), e a trava
  recusa todo caminho que o quebre (seção 10.5).
- Passada 2 (gerador ampliado): o animal que volta ao rebanho dentro de um pasto desativado (o estorno da morte ou da
  transferência que o tirou do pasto depois desativado; 03a, seção 2.1: pasto INATIVO só sem animal ativo) e a correção
  que muda a ordem das reclassificações e devolve o animal a uma categoria desativada (o estorno conferia
  `CATEGORIA_INATIVA`, a correção não). As duas regras entraram em LINHA_DO_TEMPO (seção 11), e a trava fecha todo caminho.
- Passada 2, no modelo do teste: a mesma chave com outro conteúdo precisa mudar um campo que o comando leva (a importação
  monta os dados dela e ignora o resto), e `reproduzir` pula o reenvio cujo comando original ficou fora da sequência
  (sem ele, o reenvio é um comando novo e o encolhimento chegava a uma falha diferente com a mesma assinatura).
- Passada 3 (gerador ampliado e oráculos metamórficos), só no modelo do teste: o reenvio (duplicado) refazia a
  especificação memorizada do lançamento sem os animais que ele criou, e a correção seguinte saía sem o `animal_id` (o
  sistema, certo, anulava o animal e criava outro); a "mesma chave com outro conteúdo" do anexo mudava a justificativa,
  que o `anexo.adicionar` não leva (o hash é dos metadados e do resumo do arquivo: é o mesmo pedido); a correção que
  mantinha a modalidade LOTE ou ARROBA de peso vivo perdia o critério, o valor do lote ou o rendimento e mandava
  `valor_animais` NaN (recusado na leitura do pedido, antes da versão). Nenhum defeito do sistema nesta passada.
- Passada 4: o desfazer da importação cancelava os lançamentos de compras e vendas importadas dentro do período
  financeiro fechado sem o aviso `PERIODO_BLOQUEADO` nem a justificativa (RN-082), que o registro, a correção, o estorno e
  o bloco importado pedem; e o aviso `POSSIVEL_DUPLICIDADE` do arquivo de importação enviado de novo não passava pela
  política de avisos (cada caminho aplicava a sua; a importação não). Fechados na UnitOfWork, para todo caminho: a
  política aplicada a todo aviso e o aviso da trava do período (seção 10.5, item 6); a tela da importação pede o "Vi e
  confirmo" e a justificativa no desfazer e no bloco (`tests/ui/importacao-periodo.test.js`).
- Passada 4 (leva final, semente 85086): no mesmo "brinco lançado errado", um animal recebe o número que o outro tinha
  por engano (2 → 7 e 7 → B-4). O registro aceitava (o número corrigido não é reuso), mas a correção idêntica era recusada
  com `BRINCO_APOSENTADO`: no substituto, o número aparecia encerrado pela projeção gravada do original, cuja correção
  ficava de fora. `EventService.conferirBrincos_` passa ao `reusoDeBrinco_` os números que as correções de brinco do
  próprio lançamento tiram (seção 14).
- Passada 4, no modelo do teste: o lançamento do bloco importado nasce sem status (vale na conclusão), e o oráculo do
  período contava só o ATIVO; a simulação responde pela primeira chamada, e o pedido sem a justificativa do período é
  recusado só na segunda; os oráculos metamórficos (estorno imediato, correção idêntica, desfazer imediato) vão sempre
  com o aceite e a justificativa.
- No modelo do teste (não no sistema), as invariantes cruas de `apoio-oraculos.js`: o lançamento sem parcela de evento
  anulado fica SEM_CAIXA (03b, seção 10.4: "vigente ou não"), o evento de importação desfeita fica CANCELADO sem anulador
  (o predicado de 02, seção 5.1), e o registro anterior ao marco zero conta os animais com efeito 0 em `qtd_animais`.

Para acrescentar um tipo (Fases 3 e 4): uma entrada `registrarTipo` em `tests/apoio-fuzz.js` (o gerador do pedido válido e
inválido, a montagem, o que a correção muda, a especificação pelas linhas gravadas quando a correção pelo gravado servir ao
tipo, e o oráculo do efeito: o fato novo gravado e a projeção), e, se o tipo for importável, uma `registrarImportador`.
O peso entra na ordem de registro (as sementes fixas mudam de sequência: rodar as fixas de novo e pelo menos 100 novas).

Medidas de que o oráculo enxerga: com a trava desligada numa cópia do projeto, 10 de cerca de 120 sementes falham (brinco
repetido, a fêmea prenhe com o sexo ou o nascimento corrigidos, o brinco lançado errado); com o projetor errado de
propósito (a marcação de não localizado esquecida depois de junho), 3 de 30 sementes falham pelo efeito pedido, que a
verificação de integridade sozinha não vê (o projetor erra igual na gravação e na reconstrução).

**Fuzz das Fases 1 a 3, passada 1** (gerador ampliado com a Fase 3; lacunas achadas na leitura de `tests/apoio-fuzz.js`):
os tipos e subtipos da Fase 3 já tinham entrada, mas o modo curral e o tronco em blocos nunca eram mandados (nem o
reenvio com a chave do bloco, nem a conferência `operacao.status`); a dose por kg era conferida só como "positiva"; o
controle de estoque ligava e desligava raramente (um item entre 20 do cadastro); havia um protocolo só (editado, nunca
criado, nunca de aplicação única ou de campanha) e a agenda nunca era consultada; a estação de monta era escolhida sem a
data cair nela (quase sempre `FORA_DA_ESTACAO`), o parto nunca era da fêmea prenhe nem corrigido depois do diagnóstico;
as interações com a Fase 2 (venda na carência, aplicação retroativa sobre a venda, pesagem de quem saiu, diagnóstico da
fêmea que saiu, estorno da compra de insumo já consumido) só apareciam por acaso; o arquivo de sanidade não tinha
carência, próxima nem dose por kg; os indicadores, a agenda, o GMD e as consultas de manejo não tinham oráculo. Tudo isso
entrou:

| Peça | Contrato |
|---|---|
| Curral e tronco (`gerarLida`) | Uma fila por vez (`sis.lida`), começada pela ação `lida` e continuada em 50% dos passos seguintes (outros comandos no meio): o curral (PESAGEM do lote de um pasto, com método, momento e jejum da fila) ou o tronco (DIAGNOSTICO_GESTACAO com as teclas p, p90, v, d, a estação e o método); blocos de 1 a 3 animais, cada um com a chave própria `lida:<passo>:<n>` (`chaveFixa`, gravada na sequência); às vezes o animal de um bloco anterior no mesmo dia (peso substituído) ou o mesmo animal duas vezes no bloco (a recusa); o bloco sem sinal (a chave existe e o pedido não chega: só a conferência), o reenvio de qualquer bloco (gravado: duplicado; recusado ou não enviado: um comando novo), a conferência de um bloco e o "terminar". O cliente manda sem aceite; o aviso do servidor volta com o aceite e a mesma chave ("Está certo") |
| Interações (`gerarInteracao`, ação `interacao`) | A venda dentro da carência (no dia da aplicação, no meio, no último dia, no seguinte; para abate e para recria), a aplicação com carência que a venda seguinte encontra, a aplicação retroativa cuja carência cobre (ou não, por um dia) uma venda gravada, as duas também pela importação (VENDAS de um animal em carência; SANIDADE com carência sobre a venda); a pesagem, a aplicação e a ocorrência de quem já saiu (no dia da saída, depois, antes); a venda, a morte ou o descarte corrigidos para antes de uma pesagem ou de um registro reprodutivo do animal; o diagnóstico e o aborto da fêmea que saiu; o parto da prenhe (na previsão, 15 dias antes, dentro da gestação), o parto corrigido depois do diagnóstico (a data em volta do diagnóstico, outra mãe) ou estornado; o aborto da exposta, inseminada ou prenhe; o estorno da compra de insumo já consumido e a correção dela para menos ou para depois; a desmama das crias nascidas na fazenda; a castração do touro do lote (no dia da exposição, antes, depois); a dose por kg com e sem pesagem (no dia, depois, 200 dias depois, antes), às vezes com a dose de um animal; a reprodução dentro e na borda da estação e o diagnóstico das expostas nela |
| Cadastros e parâmetros | O controle de estoque ligado e desligado (ação `estoqueLiga`); o protocolo novo (intervalo, aplicação única ou campanha; sexo; faixa de idade, às vezes invertida; às vezes a categoria e a antecedência própria) e o editado também na recorrência, no sexo e na idade mínima; a aplicação escolhe um protocolo do mesmo procedimento (às vezes outro: `PROTOCOLO_DE_OUTRO_PROCEDIMENTO`); o arquivo de sanidade com carência, próxima e dose por kg |
| Chave do bloco (`executar`, `executarStatus`) | `sis.chavesGravadas` guarda a chave de cada bloco aceito com o evento gravado. O reenvio com uma chave gravada tem de ser duplicado, sem gravar nada e com a resposta do mesmo evento; `operacao.status` responde CONFIRMADA com o mesmo evento (no resumo) para a chave gravada e INEXISTENTE para a não enviada ou recusada, sem gravar nada. A expectativa vem do que o sistema gravou na própria execução, e vale também na sequência encolhida |
| Dose por kg (efeito da SANIDADE) | Sem a dose do animal, a dose por kg = round4(dose por kg × a última pesagem vigente até a data, pela data e pela posição na cadeia); com peso de referência em alguma categoria, só a pesagem dentro de `peso_validade_dias` decide (senão vale o peso de referência da categoria na data, fora do modelo); sem peso nenhum, aceita é falha. Por peso com mais de um animal, cada parte do consumo a menos de 1 centavo de valor × dose ÷ Σ doses |
| Avisos de transição (`oraculoAvisosDeTransicao`) | Depois de registrar, corrigir, estornar, importar um bloco ou desfazer aceitos: o produto com estoque controlado (antes do comando) cujo menor saldo ao fim de cada dia ficou abaixo de zero e mais baixo que antes (RN-057) passou por ESTOQUE_INSUFICIENTE (política AVISA) ou não podia ser aceito (BLOQUEIA); cada par novo venda vigente × aplicação vigente cuja carência cobre a data da venda (RN-072; a venda anterior ao marco zero fica fora) passou por CARENCIA_ATIVA (na venda para abate, pela política: BLOQUEIA não aceita, IGNORA dispensa). A confirmação é o pedido de NEEDS_CONFIRMATION ou o aceite gravado no lançamento novo (`payload_json.avisos_aceitos`) ou na operação; os eventos da importação em curso contam como vigentes (o bloco grava antes da conclusão) |
| Agenda (`modeloAgenda`, `oraculoAgenda`) | Depois de todo comando que gravou, `sanidade.agenda` hoje e na data do lançamento = um modelo escrito no teste: os animais no rebanho ao fim do dia; por protocolo ativo de intervalo ou de aplicação única sem categoria (as campanhas e os por categoria ficam fora), sexo, faixa de idade em meses completos, devendo (aplicação única passada a idade máxima), vencimento (próxima gravada na última aplicação do protocolo — a última pela data e pela posição na cadeia —, senão + intervalo; nunca aplicado: a entrada ou a idade mínima; aplicação única: a idade máxima, a mínima ou a entrada) e situação pela antecedência; sem protocolo, a próxima da última aplicação do produto; e a carência de cada animal (o maior fim, ≥ D, das aplicações até D); o resumo bate com as listas |
| GMD (`oraculoGmd`) | Os intervalos de `peso.desempenho` (curvas) dos animais do comando e dos mais pesados (até 3) = o modelo: pesagens vigentes individuais (balança; fita com `gmd_aceita_fita`), uma por dia (a de depois na posição), ganho com uma casa, dias e GMD = ganho ÷ dias com três casas só com as duas na mesma permanência e com `gmd_intervalo_min_dias` |
| Indicadores e consultas (`oraculoManejo`) | `reproducao.indicadores` de cada estação (as 3 mais recentes) e sem estação responde; as expostas = as fêmeas com exposição, cobertura ou inseminação vigente da estação; prenhas ≤ diagnosticadas ≤ expostas, paridas ≤ expostas; cada taxa com denominador zero ou abaixo de `indicador_n_minimo` vazia com DADOS_INSUFICIENTES (nunca zero), senão = numerador ÷ denominador com uma casa (numerador ≤ denominador, salvo natalidade e desmama, que contam crias); as categorias somam as expostas. `peso.desempenho` responde; `reproducao.matrizes` só lista fêmeas do rebanho hoje, com a situação reprodutiva da projeção |
| Cobertura (`COBERTURA`, exportado) | Quantas vezes cada oráculo novo conferiu algo de verdade; as sementes fixas (agora 22: entrou a 262, a primeira das pequenas em que uma venda entra na carência) exigem cada um: bloco reenviado depois de gravado, chave conferida CONFIRMADA e INEXISTENTE, estoque abaixo de zero pelo comando, venda que entrou na carência, pendências e carências da agenda, dose por kg, intervalos de GMD e estação com indicadores |

Medidas de que os oráculos novos enxergam (mutações numa cópia do projeto, `src/` mudado de propósito): sem o aviso
ESTOQUE_INSUFICIENTE e com a dose por kg em duas casas, juntos, 20 de 32 sementes falham (17 por `AVISO:ESTOQUE_SEM_AVISO`,
3 por `EFEITO:SANIDADE`); sem a carência contra a venda gravada, 1 de 40
(`AVISO:CARENCIA_SEM_AVISO`); com a idade mínima do protocolo contada errado (≤ em vez de <), 2 de 24
(`AGENDA:PENDENCIAS`). Mudar o intervalo do protocolo na conta da agenda não muda nada: a próxima de cada aplicação com
protocolo é gravada no registro (o intervalo só vale para a aplicação sem a próxima).

Achados desta passada: nenhum defeito do sistema. No modelo do teste, um (semente 7106, `SIMULACAO`): no período
financeiro fechado, o comando aceito de volta sem a justificativa do aviso (`semJustAviso`) para na recusa
CAMPO_OBRIGATORIO depois da confirmação, antes da trava; a simulação, que não confirma nada, chega à trava (CONFLICT).
O oráculo da simulação já aceitava esse par sem o pedido de volta e passou a aceitar também com ele sem a justificativa;
o caso está em `tests/fase3.fuzz.regressoes.test.js` (que falha no modelo de antes).

Execução desta passada (`FUZZ_PASSOS=100`): 1.240 sementes novas × 100 passos com o gerador nas versões da passada, sem
falha do sistema; a leva final, com o gerador final e depois do conserto do modelo, 500 sementes (950000 a 950499): 27.297
comandos aceitos, 17.064 recusados, 0 falhas. As 22 sementes fixas de 60 passos rodam em cerca de 40 s no `npm test`.
Depois da retomada (o contêiner reiniciou; nada no gerador nem em `src/` mudou), a leva de sementes novas que fecha a
passada: 400 sementes (970000 a 970399) × 100 passos, 22.618 comandos aceitos, 13.390 recusados, 0 falhas. Nas 400, cada
item da lista foi mandado e aceito ao menos uma vez (curral e tronco: 407 primeiros blocos aceitos, 216 reenvios de bloco
já gravado, 733 conferências da chave; venda na carência: 4 para recria e 2 para abate aceitas, 8 para abate recusadas por
CARENCIA_ATIVA com a política BLOQUEIA, e 35 vendas que entraram na carência por todos os caminhos; parto corrigido depois
do diagnóstico 25; pesagem de quem saiu 10; diagnóstico de fêmea que saiu 23; estorno da compra de insumo consumido 8; dose
por kg 63; reprodução na estação 3; estoque ligado 97 e desligado 157; protocolo novo 53; arquivos de PESAGENS 73, SANIDADE
95, REPRODUCAO 72 e OCORRENCIAS 72; desfazer 721), salvo a venda levada para antes da pesagem ou do parto: as 4 sorteadas
caíram todas na véspera do fato e foram recusadas por FORA_DA_PERMANENCIA, como manda a regra (a morte e o descarte levados
para o dia do fato foram aceitos). As 24
recusas da trava em 160 delas (970000 a 970159, `FUZZ_LOG_TRAVA=1`) são todas de regras que ela guarda por desenho
(seções 11 e 40): a castração que a correção do rebanho de base passaria a repetir (10), o registro reprodutivo de quem
passaria a ser macho ou nascida no dia dele (8), o animal que voltaria a um pasto desativado (4) e a mãe de uma cria já
desmamada trocada no cadastro ou na correção do parto (2, `INTEGRIDADE_COPIAS` da desmama).

**Fuzz das Fases 1 a 3, passada 2** (lacunas achadas na leitura de `tests/apoio-fuzz.js` e nas contagens de uma leva com o
gerador da passada 1, 30 sementes × 100 passos): cerca de 70% das interações sorteadas voltavam vazias (sem estação, sem
compra de insumo, sem prenhe, sem fêmea que saiu, sem venda de animal tratado), e por isso a reprodução na estação, a venda
na carência e o parto da prenhe quase não aconteciam; a venda e a aplicação **corrigidas** para a carência, o consumo acima
do estoque, o acerto retroativo, o parto da não prenhe, o registro da mãe em volta do parto, a venda da mãe com a cria ao
pé, a saída e o estorno da desmama da cria, a pesagem levada para fora da permanência, a importação de manejo de quem saiu
e a estação com registros mudada no cadastro nunca eram montados; o produto nunca era criado (as categorias suplemento e
outro, a unidade, o fator da embalagem); os parâmetros da Fase 3 que os oráculos leem nunca mudavam; a categoria nunca tinha
peso de referência; a estação só mudava o fim; o estoque não tinha correção pelas linhas gravadas; a campanha ficava fora
do modelo da agenda e, com o relógio fixo, todo protocolo nascia "hoje" (a campanha perdida e a aplicação única devida não
apareciam); a cria ao pé não tinha replay; nenhuma correção era conferida tempo depois do registro. Tudo isso entrou:

| Peça | Contrato |
|---|---|
| Preparo (`preparoDe`) | Sem como montar a interação sorteada, o gerador monta o que falta: a estação de monta (ou a exposição na estação que ainda não tem registro), a compra de insumo com estoque controlado e o consumo dela, o diagnóstico positivo, a exposição, o parto (com as crias vivas), a pesagem, a saída de quem tem pesagem ou registro reprodutivo, a venda do animal tratado depois da carência e a aplicação com carência; a interação preparada volta logo (`sis.interacaoPendente`, 70%). `COBERTURA` conta por interação o montado, o preparo e o sem como montar. A venda das interações usa o negócio sem erro de propósito (`negocioLimpo`: por cabeça, uma parcela) |
| Interações novas (`interacaoDe`) | A venda gravada corrigida para dentro da carência (no dia da aplicação, no meio, no último dia, no seguinte; às vezes para abate) e a aplicação corrigida com a carência que passa a cobrir a venda; o consumo acima do saldo (registro e correção que aumenta a quantidade); o acerto (contagem, perda, vencimento) datado antes de saídas gravadas; o parto da vazia, exposta ou inseminada; o diagnóstico, o aborto, a exposição ou a inseminação da mãe em volta do parto e o registro dela levado por correção para perto do parto; a venda ou a morte da mãe com a cria ao pé (às vezes com a cria), a saída da cria desmamada, a desmama corrigida para depois da saída da cria e o estorno dela; a pesagem corrigida para a saída, depois dela ou antes da entrada; a importação de pesagem, ocorrência, aplicação e diagnóstico de quem saiu; as datas da estação mudadas com registros e a correção de um registro dela fora das datas novas |
| Cadastros e parâmetros | Produto novo nas cinco categorias (a conta do consumo é a da categoria), com unidade, fator, custo, controle de estoque, os padrões que a tela sugere e às vezes o nome de outro ativo (`NOME_REPETIDO`); o controle ligado e desligado também nos produtos novos; a categoria com peso de referência (a dose por kg sem pesagem válida); a estação editada no início, no nome (às vezes o de outra), no tipo e na propriedade; o protocolo de campanha mais frequente, com tolerância própria, e editado nos meses; os parâmetros `peso_validade_dias`, `gmd_intervalo_min_dias`, `gmd_aceita_fita`, `indicador_n_minimo`, `prenhez_cobertura_dg_min_pct`, `agenda_antecedencia_dias`, `agenda_tolerancia_dias` e `alerta_parto_previsto_dias` mudados no meio |
| Relógio do pedido (`relogio`) | A montagem cadastra a vermifugação de campanha `@q:campanha` (maio e agosto) com o relógio no marco zero, e metade dos protocolos novos sai com o relógio de um dia do passado (gravado na sequência; só o pedido usa esse relógio, os oráculos consultam hoje): o cadastro guarda quando foi criado, e a campanha perdida e a aplicação única devida dependem disso |
| Estoque pelas linhas | `doGravado` do ESTOQUE (o lançamento sem linha de animal): o produto, a quantidade, o valor, as parcelas e o parceiro da compra; o motivo, o saldo contado ou a quantidade do acerto; o lote do movimento |
| Agenda: campanha (`modeloAgenda`) | O protocolo de campanha sem categoria entra no modelo: a campanha de cada mês vence no último dia dele e é cumprida pela aplicação do protocolo entre o primeiro dia − tolerância e o último + tolerância (a do protocolo, senão `agenda_tolerancia_dias`); a última campanha vencida desde que o animal ficou elegível e desde o cadastro do protocolo, não cumprida, continua devida (VENCIDA) até abrir a janela da seguinte; depois, vale a seguinte |
| Replay da cria ao pé (`REPLAY:CRIA_AO_PE`) | Pelas linhas cruas: a fêmea tem cria ao pé quando um filho dela (`mae_id`) está no rebanho, sem desmama vigente, e nasceu na fazenda ou entrou mais novo que `idade_desmama_padrao_meses` (meses completos na data do lançamento que o criou) |
| Correção sem mudança, mais tarde (`correcaoTardia`, `oraculoCorrecaoTardia`) | Um lançamento de manejo que vale (pesagem, sanidade, estoque, reprodução, desmama, castração, ocorrência), corrigido com a especificação com que foi aceito muito depois do registro, de preferência quando o cadastro que ele usa mudou (o produto ou o protocolo desativado, a estação com outras datas, o pasto de destino desativado; sem nenhum, o gerador desativa o produto ou o protocolo, ou muda as datas da estação, e a correção vem logo): aceito, salvo as recusas que o que mudou no meio explica por desenho (`VALOR_IGUAL`, `SEM_PESO`, `VALOR_FORA_DA_FAIXA`, `NAO_E_CRIA`, `ANTES_DO_MARCO_ZERO`, `PRODUTO_SEM_ESTOQUE`) e os avisos com a política BLOQUEIA; com a importação em curso, fora. O reenvio e a mesma chave com outro conteúdo, que copiam o comando, ficam fora |
| Cobertura | As sementes fixas exigem também a campanha conferida na agenda, a cria ao pé conferida e a correção tardia aceita e com o cadastro mudado (as 22 sementes de antes cumprem sem mudar a lista) |

Medidas de que os oráculos novos enxergam (mutações numa cópia do projeto, `src/` mudado de propósito; sementes 1300000 em
diante, 100 passos): a campanha perdida esquecida (`HealthService.vencimento`), 30 de 30 sementes falham por
`AGENDA:PENDENCIAS`; a cria ao pé que não sai com a desmama (`Timeline.criaAoPe_`), 6 de 30 por `REPLAY:CRIA_AO_PE` (a
verificação de integridade não vê: o projetor erra igual na gravação e na reconstrução); o cadastro que o original usava
deixando de valer na correção (`EventService.usadoNoOriginal_`), 6 de 30 por `CORRECAO_TARDIA:RECUSADA`. Antes do relógio
do pedido, a primeira dava 0 de 30 (todo protocolo nascia hoje); antes da preferência pelo cadastro mudado, a terceira dava
0 de 30 e 0 de 40.

Achados desta passada: nenhum defeito do sistema. No modelo do teste, dois, ambos da correção tardia nova (casos em
`tests/fase3.fuzz.regressoes.test.js`, que falham no modelo de antes): a "mesma chave com outro conteúdo" copia o comando
com a marca da correção tardia e a recusa `IDEMPOTENCY_MISMATCH` era tomada como recusa da correção (semente 1210049); o
acerto de estoque corrigido sem mudança depois de o controle do produto ser desligado é recusado por `PRODUTO_SEM_ESTOQUE`,
o que é o desenho (o acerto só existe com o saldo controlado; o estorno continua livre) (semente 1320022).

Execução desta passada (`FUZZ_PASSOS=100`): 1.600 sementes novas × 100 passos no sistema. Nas levas de exploração, 940
sementes com o gerador nas versões da passada (990000 a 990079, 990100 a 990139, 1100000 a 1100499, 1200000 a 1200159, 1210000 a 1210079,
1310000 a 1310039 e 1320000 a 1320039), duas falhas, ambas do modelo (acima). Depois dos consertos do modelo, com o
gerador final, 660 sementes sem falha: a leva final de 500 (1400000 a 1400499), 29.681 comandos aceitos e 16.499
recusados, e mais 160 contadas (1500000 a 1500159), 9.336 aceitos e 5.360 recusados. Nas 160: interações montadas 454,
preparos 653, sem como montar 223 (reprodução na estação 38, venda na carência 61, parto da prenhe 24, parto corrigido 21,
estorno da compra de insumo consumido 24, consumo acima do estoque 23, acerto retroativo 15, parto da não prenhe 15,
registro da mãe em volta do parto 12, desmama e venda 9, pesagem fora da permanência 11, importação de quem saiu 10,
estação mudada 6, venda corrigida para a carência 6); correção sem mudança mais tarde aceita 194, com o cadastro mudado 50;
campanha conferida na agenda 83.544 vezes; cria ao pé conferida 12.791; venda que entrou na carência 38; estoque abaixo de
zero pelo comando 194; produto novo 16; os oito parâmetros da Fase 3 mudados 76 vezes.

## 37. Telas sob demanda (Fase 3, etapa BASE) — `Api` (`sistema.tela`), `EventCatalog` (módulos), `JavaScript` (`Modulos`, `Telas`, `App`), `Index`, `scripts/ui-check.js`

Risco R-31 (`11-riscos-e-premissas.md`; 01, seção 6.2; 08, seções 2 e 14): a página montada chegou a 449 KB de 450 KB na
Fase 2. As telas das Fases 3 a 5 (Weights, Health, Reproduction, Financial, Reports) e a importação (tarefa de desktop,
pouco usada na abertura) não entram na página inicial: cada uma é um include próprio, pedido ao servidor quando o menu
abre o módulo.

| Peça | Contrato |
|---|---|
| Catálogo | O módulo declara `tela` (o arquivo) quando a tela é entregue, e `sob_demanda` + `rotas` (as raízes de rota) quando ela vem sob demanda (seção 12). O bootstrap leva isso ao cliente em `modulos`. Módulo de fase futura ou ainda sem tela: fora do menu e recusado pela rota |
| Servidor | `sistema.tela` (seção 19): guarda de dono, lista `Api.TELAS_SOB_DEMANDA`, módulo entregue, o arquivo compactado como o doGet (`Api.compactar`), sem abrir a planilha |
| Cliente | `Modulos` (seção 22): pede uma vez, injeta como nó, guarda em memória; a rota abre quando a tela chega; falha de rede → "Tentar de novo"; outra versão do app no servidor → "Recarregar a página" |
| Página inicial | `Index` com Styles, JavaScript, Components, Dashboard, Animals, Pastures, Events e Settings: 406 KB de 450 KB nesta etapa (eram 449 KB); 421 KB na E3.1 (a curva, o bloco de peso da ficha e a pesagem no formulário e no detalhe); 446 KB na E3.7 (o kit de gráficos de `Components`, seção 41). Desde a etapa BASE da Fase 4 (seção 55), Events e Settings também vêm sob demanda: a página inicial tem Styles, JavaScript, Components, Dashboard, Animals e Pastures, 363 KB (meta ≤ 380 KB) |
| Orçamento | `npm run ui:check` mede a página inicial montada pelo doGet (≤ 450 KB, sem nenhuma tela sob demanda dentro) e cada tela sob demanda que existe em `src/`, como a rota a entrega (≤ 150 KB por módulo; Import: 47 KB nesta etapa; Weights: 41 KB na E3.1; Health: 23 KB na E3.2 e E3.3, com a página inicial em 439 KB). `conferirModulos(paginas, montada)` → `{modulos: [{nome, bytes, entregue}], problemas}` acusa também a tela sob demanda posta no Index e a rota que não entrega o arquivo compactado |
| Contingência (NV) | A injeção de `<script>` criado pelo cliente dentro do iframe do HtmlService não foi verificada na conta do dono. Se o Google a bloquear, a tela volta ao Index (`<?!= include_('Import') ?>`), tira-se `sob_demanda` do módulo e o resto funciona sem mudança: a tela já registrada não é pedida |

Para entregar uma tela das Fases 3 a 5: criar `src/<Tela>.html` (um `<script>` que registra as rotas com `Telas.registrar`,
como as demais), dar ao módulo no `EventCatalog` `tela`, `sob_demanda: true` e `rotas`, e não incluí-la no `Index`.

Testes: `tests/telas.sobdemanda.test.js` (Node: a rota com a guarda de dono, sem banco, com cada recusa; a página inicial
sem a importação e dentro do orçamento; o orçamento por módulo e o conferidor; catálogo × arquivos × Index; a importação
injetada no cliente do vm), `tests/interface.test.js` (sintaxe das telas sob demanda; nenhuma no Index), `tests/apoio-telas.js`
(o cliente do vm carrega as telas sob demanda pela rota, como o menu) e `tests/ui/sobdemanda.test.js` (Playwright: fora da
página inicial, pedida uma vez pela aba de Configurações com o esqueleto enquanto vem, ir e voltar sem pedir de novo, falha
de rede com "Tentar de novo" e a volta à tela anterior a 360 px, endereço direto, menu sem os módulos da Fase 3 ainda sem
tela, outra versão do app no servidor).

## 38. Pesagem e modo curral (Fase 3, E3.1) — `WeightService`, `EventService` (PESAGEM), `AuditService`, `Api` (`peso.desempenho`), `Weights`, `Components` (`UI.curvaPeso`), `Animals`, `Events`, `JavaScript`

Desenho: 07, seção 8.1 e 8.2; 03b, seção 5; 05, seção 2.7 (RN-049 a RN-053); 08, seções 5, 6 e 9; 09, CT-05; desenho-base,
seção 6. Ganho, dias, GMD, variação, médias e projeção saem de PESAGENS na leitura, no servidor; nada disso é gravado e a
tela não refaz conta (P5). Projeção e peso de referência nunca viram pesagem (P10, RN-053) e saem sempre rotulados.

`WeightService` (puro; parâmetros de CONFIGURACOES: `gmd_intervalo_min_dias` 28, `gmd_aceita_fita`, `indicador_n_minimo` 5,
`gmd_referencia_janela_dias` 120, `projecao_peso_horizonte_dias` 90, `gmd_plausivel_min_kg_dia` −1,0,
`gmd_plausivel_max_kg_dia` 2,0, `peso_validade_dias`, `peso_nascer_padrao_kg_macho`/`_femea`):

| Função | Contrato |
|---|---|
| `serie(f, animalId, params)` | As pesagens vigentes do animal na fonte da linha do tempo, em ordem (data, posição na cadeia de substituição, `event_seq`): `[{weight_id, event_id, event_type, event_subtype, data, peso_kg, metodo, tipo, observacoes, jejum, individual, estimado, ord, seq}]`; no mesmo dia vale a de depois |
| `individual(metodo, params)`, `estimado(metodo)` | BALANCA (e FITA com `gmd_aceita_fita`) entram no GMD; ESTIMATIVA_VISUAL e MEDIA_LOTE são estimadas: ficam na série e no peso atual, nunca no GMD individual |
| `vizinhas(f, animalId, data)` | `{anterior, mesmoDia: [], seguinte}` em volta da data (os avisos da gravação) |
| `variacao(p1, p2)` | `{de, ate, peso_de_kg, peso_ate_kg, ganho_kg (1 casa), dias, gmd_kg_dia (3 casas; null com 0 dia), variacao_pct (2 casas)}` |
| `implausivel(gmd, params)` | Fora de `gmd_plausivel_min_kg_dia` a `gmd_plausivel_max_kg_dia` (RN-050) |
| `intervalos(serie, periodos, params)` | Entre pesagens consecutivas: ganho, dias e variação sempre; `gmd_kg_dia` só entre individuais da mesma permanência e com `dias ≥ gmd_intervalo_min_dias`, senão null com `motivo: DADOS_INSUFICIENTES` e `explicacao` ("O animal esteve fora do rebanho entre as duas pesagens." / "Intervalo de 10 dias, menor que os 28 dias mínimos para o ganho médio diário."); nunca zero (RN-052); E3.6: a pesagem anterior ao marco zero (histórico importado; `serie` marca `historico`) fica fora de toda permanência, com "Pesagem anterior ao marco zero: o ganho médio diário só é calculado a partir do marco zero (a pesagem antiga aparece na curva)." |
| `desempenhoAnimal(f, a, params, hoje, {de, ate}?)` | `{serie, intervalos, ganho_acumulado, gmd_periodo (Σ ganho ÷ Σ dias dos intervalos que contam), peso_atual, peso_ao_nascer (o do parto), peso_desmama, ponto_nascer_estimado (o de referência, só na curva, ou null), projecao}`; os indicadores são `{valor, motivo, n, ...}` (sem valor: `valor: null` e `motivo: DADOS_INSUFICIENTES`, nunca zero); `projecao = {valor: true, rotulo: 'Estimativa', base, referencia_de, gmd_referencia_kg_dia, horizonte_dias, ate, pontos, hoje, explicacao_hoje}` ou, sem base na permanência aberta ou sem GMD de referência, `{valor: null, motivo: 'DADOS_INSUFICIENTES', rotulo, explicacao}` |
| `blocoFicha(L, a)` | Bloco E da ficha: o desempenho do animal + `entregue: true` + os parâmetros usados |
| `resumoDoPlano(p, linhas)` | `impactos.pesagem` da simulação: `{n, total_kg, media_kg, tipo, metodo, jejum, lote}` |
| `resultadoDoEvento(tx, eventId)` | `pesagem` da resposta do registro e da correção: o resumo + `animais: [{animal_id, peso_kg, anterior, ganho_kg, dias, gmd_kg_dia, variacao_pct, peso_atual, data_ultima_pesagem, peso_vencido}]` (o modo curral e a loja do cliente usam sem recalcular) |
| `consultaDesempenho(filtros)` / `desempenho(ctx, filtros)` — `peso.desempenho` | filtros `{de, ate (padrão: marco zero e hoje), pasture_id, sexo, category_id, raca, animais (até `MAX_CURVAS` = 5)}` → `{periodo, filtros, parametros, geral, por_pasto, por_categoria, pesagens, evolucao, animais, curvas}` (`evolucao` e `por_pasto[].por_categoria`: seção 41). `geral`, `por_pasto` e `por_categoria`: cabeças e peso médio no fim do período pelo peso vigente com validade (`InventoryService.compor`: a pesagem mais recente até a data, vencida → o peso de referência, estimado) e o GMD do período como indicador `{valor, motivo, n, dias, ganho_kg, explicacao}` (o ganho de cada intervalo vai para os pastos na proporção dos dias em cada um e para a categoria do início do intervalo; n abaixo do mínimo → null). `pesagens`: os eventos PESAGEM do período com `gmd_lote` contra a pesagem anterior com ao menos n animais em comum e o intervalo mínimo ((média 2 − média 1) ÷ dias, só com os animais nas duas; senão null com "Sem pesagem anterior com ao menos 5 destes animais e 28 dias de intervalo."). Erros: `VALIDATION` (FORMATO_INVALIDO, FAIXA_INVALIDA, DATA_FUTURA, VALOR_FORA_DA_LISTA, TIPO_INVALIDO, VALOR_FORA_DA_FAIXA), `NOT_FOUND` (pasto, categoria) |
| `gmdLote(tx, eventoA, eventoB, params)` | GMD de lote (07, seção 8.1) entre duas pesagens gravadas: (média 2 − média 1) ÷ dias, só com os animais presentes nas duas; a pesagem por lote com todos em comum usa o total da balança ÷ cabeças; estimativa visual fora; menos de `indicador_n_minimo` em comum ou intervalo abaixo de `gmd_intervalo_min_dias` → `null` |
| `origemDaPesagem(f, x)` | De onde veio a pesagem, para as mensagens ("da compra", "do nascimento", "de outra pesagem"), pelo tipo do evento que a gravou |

A lotação e o peso médio do pasto em data (seção 33) já usam o peso medido mais recente até a data, com a validade: a
pesagem depois da data não conta e a vencida vira o peso de referência da categoria, marcado estimado.

Interface:

| Peça | Contrato |
|---|---|
| `Weights.html` (sob demanda, seção 37) | `TelaPesagens`; rotas `pesagens` (desempenho) e `pesagens/curral` (tela cheia). Desempenho: filtros de período, pasto, sexo, categoria e raça; indicadores (`[data-indicadores-peso]`), tabelas por pasto e por categoria, as pesagens com o GMD de lote ou o motivo do servidor, a curva de até 5 animais pelo brinco (`#curva-brinco`, "Mostrar"), os animais; tudo vem de `peso.desempenho` |
| Modo curral (`pesagens/curral`; 08, seção 5) | Começo: data (hoje), método, momento, jejum e o pasto do lote. Depois: `#cur-brinco` (`inputmode=numeric`; sem zeros à esquerda acha o brinco pela loja) → Enter → `#cur-peso` (`inputmode=decimal`) → Enter → volta ao brinco; a conferência mostra o animal e o último peso da loja; candidatos quando o número é ambíguo; contador "N de M · faltam K (+X de outros pastos)" com a lista dos que faltam; repetido na fila → "Substituir o peso"; não encontrado → linha pendente que trava o envio; "Desfazer o último". A fila é um rascunho (`Rascunhos`, id `curral-pesagem`, tipo `CURRAL_PESAGEM`, no aparelho e no servidor; a visão geral lista o rascunho com o link) e sobrevive a recarregar a página |
| Envio em blocos | `BLOCO = 20` linhas por bloco; cada bloco é um `evento.registrar` com chave própria `curral:<uuid>` guardada no rascunho antes de enviar; estados por bloco NOVO, ENVIANDO, SEM_SINAL, GRAVADO, AVISO, ERRO e por linha FILA, ENVIANDO, SEM_SINAL, GRAVADA, AVISO, ERRO, NAO_ENCONTRADO. Transporte que falha → SEM_SINAL (nada perdido); resposta perdida → `Cliente.comando` (45 s) confere `operacao.status` e reenvia com a mesma chave; ao retomar a fila, os blocos ENVIANDO/SEM_SINAL são conferidos por `Cliente.verificar` antes de qualquer reenvio — nada duplica. A recusa que não prova que nada foi gravado (falha interna, sem permissão, não encontrado) deixa o bloco SEM_SINAL com a chave e a mensagem do servidor (seção 48). A linha gravada mostra o ganho e os dias contra a pesagem anterior vindos da resposta (`pesagem.animais`). Aviso do servidor (PESO_IMPLAUSIVEL, POSSIVEL_DUPLICIDADE) fica na linha; "Está certo" reenvia o bloco com o aceite. "Terminar a pesagem" recusa enquanto há bloco sem confirmação, pede confirmação para descartar o que não foi gravado, apaga o rascunho e mostra os lançamentos gravados com o número e a média do servidor (`[data-resultado-curral]`) |
| Ficha, aba Peso (`Animals`, `blocoPeso`) | Peso atual, ao nascer, à desmama, ganho no período, GMD do período e peso estimado hoje; `UI.curvaPeso`; tabela das pesagens (data, peso, como, ganho, dias, GMD, variação) e o porquê de cada GMD vazio (`data-porque-sem-gmd`); nota dos estimados |
| `UI.curvaPeso({titulo, series: [{nome, pontos: [{data, peso_kg, estimado}], nascer, projecao}]})` (`Components`) | SVG próprio, sem biblioteca: marcadores `data-marcador` = medido, estimado, nascer e projeção (linha tracejada, rótulo "Estimativa"), legenda e "Ver tabela" com as mesmas linhas ("Pesagem", "Pesagem estimada", "Peso ao nascer de referência (estimado)", "Projeção (estimativa)"); sem pontos → o estado vazio (`data-vazio`, `.grafico-sem-dados`). Na E3.7 (seção 41): eixos "Peso (kg)" e "Data", title e desc no SVG, `data-valor` e a dica em cada marca, a largura da tela |
| Formulário, revisão e detalhe (`Components`, `Events`) | PESAGEM no Registro (frequente, revisão local, verbo "Gravar a pesagem", consequência e resultado "N pesagens gravadas · média X kg"); correção pelo detalhe com o momento, o método, o jejum, o lote e o peso de cada animal como gravados (`previaPesagem_`); seções "Pesagem" e "Pesagens" no detalhe |
| Loja do cliente (`JavaScript`) | Delta de `evento.registrar` da PESAGEM: `peso_atual`, `data_ultima_pesagem` e `peso_vencido` de cada animal vindos de `pesagem.animais` (sem conta no aparelho); rótulos `TIPO_PESAGEM` |

Testes: `tests/pesagem.test.js` (os caminhos do tratador único: registro individual, coletivo e por lote, faixa e
formato, variação brusca, retroativo e fato independente, mesmo dia, correção e correção do substituto, estorno com e sem
dependente e estorno da correção, importação e desfazer, integridade de PESAGENS por adulteração e a trava em todo
caminho, lotação e peso médio do pasto em data), `tests/pesagem.desempenho.test.js` (números exatos: CT-05, uma pesagem,
mesmo dia e retroativa, saiu e voltou, métodos, peso ao nascer, projeção, GMD de lote, por pasto e categoria, a rota),
`tests/acceptance.test.js` (CT-05, CT-10 passo 3 e a base de demonstração com as pesagens), `tests/telas.sobdemanda.test.js`
(Weights entregue e no orçamento) e `tests/ui/pesagem.test.js` (Playwright a 360 px: o curral com Enter, contador, que
faltam, não encontrado, repetido, desfazer e recarregar; rede cortada, resposta perdida e reenvio com a mesma chave sem
duplicar; aviso do servidor aceito na linha; a correção pelo detalhe; a ficha com a curva e a tela de desempenho a 360 e
1280 px).

## 39. Insumos, protocolos e sanidade (Fase 3, E3.2 e E3.3) — `HealthService`, `EventService` (SANIDADE, ESTOQUE), `AuditService`, `Timeline`, `FinancialService`, `InventoryService`, `AnimalService`, `Api`, `TestRunner`, `Health`, `Components`, `Animals`, `Events`, `JavaScript`

Desenho: 03a, seções 4.6, 4.7, 4.9 e 6.4; 03b, seções 6, 15.2 e 16.4; 04, seção 4.7; 05, seções 2.8 e 4.7 (RN-054 a RN-059,
RN-072); 07, seções 5 e 8.4; 08, seções 3 (bloco F) e 7.4; 09, CT-06; desenho-base 16.9 (PR-10, PR-11). Dinheiro em centavos;
quantidades com até 4 casas, somadas em décimos de milésimo; datas yyyy-MM-dd. O estoque, a carência, a agenda e o custo de
cada animal são contas do servidor; a tela só mostra (P5).

**Cadastros.**

| Função | Contrato |
|---|---|
| `comandoSalvarProduto(pedido)` / `salvarProduto(ctx, pedido)` — `produto.salvar` | `{product_id?, campos, justificativa?}`. Nome, categoria (VACINA, VERMIFUGO, MEDICAMENTO, SUPLEMENTO, OUTRO) e unidade obrigatórios; nome único entre os ativos (`NOME_REPETIDO`); `controla_estoque` padrão N (PR-10) e `ativo` padrão S na criação; a unidade não muda depois do primeiro uso em SANIDADE ou MOVIMENTOS_ESTOQUE (`PRODUTO_EM_USO`); `estoque_atual` é projeção (nasce 0 com controle, vazio sem; ligar ou desligar o controle refaz pelos movimentos: `derivados.produtos`). Resposta: `produtoPublico` |
| `produtoPublico(repo, prod)` | O cadastro + `abaixo_do_minimo` (controle ligado, saldo e mínimo numéricos, saldo < mínimo) |
| `comandoSalvarProtocolo(pedido)` / `salvarProtocolo(ctx, pedido)` — `protocolo.salvar` | `{protocol_id?, campos, justificativa?}`. Nome, procedimento (VACINA, VERMIFUGO, MEDICAMENTO, TRATAMENTO, EXAME), sexo e recorrência obrigatórios; INTERVALO_DIAS exige o intervalo e CAMPANHA_MESES os meses 1 a 12 (lista ou texto "5, 11" → `[5, 11]`); o campo da outra recorrência → `CAMPO_NAO_SE_APLICA` (na troca, apagado); idade máxima > mínima (`FAIXA_INVALIDA`); produto e categoria existentes e ativos (`NAO_ENCONTRADO`, `PRODUTO_INATIVO`, `CATEGORIA_INATIVA`); nome único entre os ativos; `ativo` padrão S |
| `cadastros(repo)`, `LEITURAS_CADASTRO` | `{produtos (produtoPublico), protocolos}` para `sistema.bootstrap` |

**Estoque e consumo.**

| Função | Contrato |
|---|---|
| `variacao(mov)`, `saldo(movs, ate?)`, `menorSaldo(movs)`, `estoqueAtual(produto, movs)` | ENTRADA +, SAIDA −, AJUSTE com o sinal; saldo até a data (inclusive) ou de todos; o menor saldo ao fim de cada dia com movimento (`{saldo, data}`); com controle, Σ dos vigentes, sem, null |
| `valorConsumo(q, custo_unitario)` | `round(q × custo × 100)` centavos (meio para cima); 0 sem custo |
| `custoUnitarioEntrada(valor, q)` | R$ por unidade com 4 casas = valor ÷ 100 ÷ q |
| `quantidadeTexto(q, unidade)`, `descricaoConsumo(produto, q)` | "5 doses"; "Consumo de Vacina Aftosa: 5 doses" |
| `Timeline` | `projetarProdutos_`: com PRODUTOS e MOVIMENTOS_ESTOQUE lidos, o projetor grava `estoque_atual = estoqueAtual` dos produtos citados (`derivados.produtos`) ou de todos na reconstrução; `porta().reads` inclui as duas abas |

**Lançamentos (tratador único: registrar, simular, retroativo, mesmo dia, corrigir, corrigir o substituto, estornar, base de
demonstração).**

| Peça | Contrato |
|---|---|
| Cabeçalho (`cabecalhoSanidade_`) | Só os campos do subtipo contam. Produto do cadastro (`NAO_ENCONTRADO`; `PRODUTO_INATIVO` salvo se o original já o usava) ou nome livre (os dois → `CAMPO_NAO_SE_APLICA`); obrigatório em VACINACAO, VERMIFUGACAO e MEDICACAO; o fabricante vazio vem do cadastro. Protocolo existente, ativo e do mesmo procedimento (`PROTOCOLO_INATIVO`, `PROTOCOLO_DE_OUTRO_PROCEDIMENTO`). Com produto, o modo da dose é obrigatório; a unidade é a do produto (`UNIDADE_DIFERENTE`); sem cadastro, a do campo. Quantidade do frasco só com produto do cadastro. Carência: fim = aplicação + período (0 = sem carência). Próxima > data (`DATA_INVALIDA`); vazia → pelo intervalo do protocolo INTERVALO_DIAS. Lote vencido antes da data → aviso PRODUTO_VENCIDO |
| Item (`itemSanidade_`) | Linha EVENTO_ANIMAIS SUJEITO com efeito 0 (presença na data pela linha do tempo) e uma SANIDADE por animal. Dose: a do animal; senão, por cabeça, a do lançamento; por peso, round4(dose por kg × `AnimalService.pesoVigente` na data, com a validade e o peso de referência da categoria; sem peso → `SEM_PESO`); no TOTAL, a dose do animal → `CAMPO_NAO_SE_APLICA` e a linha fica sem dose. `custo` gravado = Σ das alocações (cópia; a ficha lê as alocações) |
| Consumo (`consumoSanidade_`, PR-11) | Com produto do cadastro e modo: movimento SAIDA (com ou sem controle de estoque) da quantidade informada ou da soma das doses; com custo unitário > 0, o lançamento CUSTEIO `semCaixa` (sem parcela, SEM_CAIXA) na conta da categoria (VACINA → VACINAS; VERMIFUGO e MEDICAMENTO → MEDICAMENTOS; SUPLEMENTO → ALIMENTACAO; OUTRO → TRATAMENTOS), com `product_id` e `quantidade`, rateado por cabeça (maior resto; empate pela maior base e pelo código) ou, por peso com mais de um animal, MANUAL pela dose de cada um ("Proporcional à dose de cada animal…"); 100% alocado (`CEM_POR_CENTO`). Serviço ou produto pago no ato (`custo_valor`): CUSTEIO com parcelas mensais, por cabeça. `total_value` = Σ dos lançamentos. Aviso de período fechado por lançamento |
| ESTOQUE (`estoque_`) | ENTRADA: quantidade = a informada ou embalagens × `fator_conversao` (sem fator → `SEM_FATOR`; as duas que não batem → `CONFLITO_DE_CAMPOS`; nenhuma → `CAMPO_OBRIGATORIO`); sempre o lançamento COMPRA_INSUMOS (ESTOQUE_INSUMOS, caixa, sem rateio) com o produto, a quantidade e as parcelas (decisão 16.9); o movimento ENTRADA (custo unitário = valor ÷ quantidade) só com controle. AJUSTE: só com controle (`PRODUTO_SEM_ESTOQUE`); CONTAGEM → movimento = contado − saldo na data (sem o original da correção; 0 → `VALOR_IGUAL`); PERDA e VENCIMENTO → −quantidade. Payload: `qtd_apresentacao`, `fator_conversao` (congelado), `saldo_contado`, `motivo_ajuste` |
| ESTOQUE_INSUFICIENTE (RN-057) | Em todo comando que mexe nos movimentos de um produto com controle (aplicação, entrada corrigida, acerto, estorno): o menor saldo ao longo do tempo depois do comando < 0 e menor que antes → aviso "Vacina Aftosa: o estoque ficaria em −10 doses em 13/11/2026…"; com a política BLOQUEIA (`avisos_politica`), recusa — o estoque negativo é aviso ou bloqueio por parâmetro |
| Carência × venda (`carenciaContraVendas_`, RN-072) | A aplicação retroativa ou a correção cuja carência cobre a data de uma VENDA vigente do animal: na venda para ABATE vale a política de CARENCIA_ATIVA (padrão BLOQUEIA); nas demais, aviso com aceite. Na VENDA, a carência é conferida como antes (seção 14), agora sobre a SANIDADE real |
| Payload e resposta | `modo_dose`, `dose_referencia` (não no TOTAL), `quantidade_consumida_total` (o que saiu); `impactos.sanidade` = `{procedimento, produto_id, nome_produto, unidade, modo_dose, dose_referencia, quantidade, quantidade_informada, consumo: {custo_unitario, valor}, estoque: {antes, depois}, protocol_id, carencia_dias, fim_carencia, proxima_aplicacao, animais: [{animal_id, codigo_interno, brinco, dose, peso_kg, peso_situacao, peso_estimado, custo}]}`; `impactos.estoque` = `{subtipo, product_id, nome, unidade, controla_estoque, quantidade, motivo, saldo_contado, saldo_na_data, qtd_apresentacao, fator_conversao, valor, saldo, custo_unitario}`; papéis dos lançamentos: CONSUMO, SERVICO, INSUMO |
| Importação | O importador de SANIDADE (E3.6, seção 42) planeja cada aplicação por este mesmo tratador; o desfazer da importação de ANIMAIS com sanidade lançada depois → `CONFLICT` com o lançamento. Aplicação anterior ao marco zero (o histórico importado e a correção dele): registro com produto, dose, quantidade, carência e próxima, sem saída de estoque e sem consumo (o estoque e o custo do insumo começam no marco zero); o serviço pago no ato sem caixa (sem parcela), como a compra e a morte históricas; `impactos.sanidade.historico = true` |

**Integridade (`AuditService.conferirInsumos_`, COPIAS — fonte quebrada, sem reparo; a trava recusa o comando que toca a
fonte com `CONFLICT INTEGRIDADE_COPIAS`).** As regras estão na seção 11. O escopo da trava ganhou `produtos` (sementes:
os movimentos e as mudanças de PRODUTOS do comando, `derivados.produtos`); `conferirProjecoes_` refaz e compara o
`estoque_atual` deles; `TIPO_DO_DETALHE` e `DETALHE_OBRIGATORIO` conhecem SANIDADE e MOVIMENTOS_ESTOQUE.

**Agenda, alertas e ficha.**

| Função | Contrato |
|---|---|
| `elegibilidade(protocolo, perfil, data)` | Sexo, idade (mínima e máxima, em meses) e categoria na data → `{elegivel, devendo}`; UNICA passada a idade máxima continua "devendo" se esteve na faixa depois da criação do protocolo |
| `vencimento(...)` | UNICA: ao completar a idade máxima (senão a mínima, senão a entrada), cumprida por qualquer aplicação. INTERVALO_DIAS: a próxima gravada, senão a última + intervalo; nunca aplicado = vencida desde que ficou elegível. CAMPANHA_MESES: o último dia do mês da campanha, janela ± tolerância; a campanha perdida fica atrasada só até abrir a janela da seguinte |
| `situacao(v, data, antecedencia)` | VENCIDA (data > vencimento), PROXIMA (até `antecedencia` dias), EM_DIA |
| `agendaEm(L, data, periodo)` | `{data, motivo, periodo, parametros: {antecedencia_dias, tolerancia_dias}, resumo: {vencidas, proximas, animais_pendentes, em_carencia}, pendencias: [{animal_id, codigo_interno, brinco, pasture_id, protocol_id, produto_id, nome, tipo_procedimento, vencimento, situacao, dias, ultima_aplicacao}], carencia: [{animal_id, codigo_interno, brinco, pasture_id, fim, nome_produto, data_aplicacao, event_id}], protocolos: [{protocol_id, nome, tipo_procedimento, recorrencia_tipo, elegiveis, em_dia, cobertura: {valor, motivo, n}, aplicacoes, animais_atendidos}], custos}` sobre os presentes em D; sem protocolo, a pendência vem da próxima informada na última aplicação do produto |
| `custoSanitario(repo, periodo)` | Lançamentos vigentes de contas de classe SANITARIO com competência no período: `{inicio, fim, total, alocado, nao_alocado, por_conta}` |
| `consultaAgenda(dados)` / `agenda(ctx, dados)` — `sanidade.agenda` | `{data? (≤ hoje), periodo_inicio?, periodo_fim?}`; período padrão: do primeiro dia do mês, 11 meses antes, até a data |
| `carenciaHoje(L, a)` | O fim da carência do animal ATIVO hoje (lista leve: `carencia_ate`) |
| `blocoFicha(L, a)` — bloco F | `{entregue, animal_id, itens: [{event_id, event_subtype, data, tipo_procedimento, nome_produto, produto_id, protocol_id, protocolo_nome, dose, unidade_dose, via_aplicacao, lote, validade, motivo, diagnostico, resultado_exame, data_proxima_aplicacao, periodo_carencia_dias, data_fim_carencia, custo (alocações), veterinario, observacoes}] (mais recente primeiro), carencia, proximas (as pendências de hoje + a próxima ainda longe, EM_DIA), custo_total}` |
| `fimPeloPeriodo(dataAplicacao, dias)` | `data_aplicacao` + `periodo_carencia_dias` (inteiro > 0), a conta que a aplicação grava e a integridade refaz; senão `null` |
| `aplicacoesDoAnimal(repo, id, f)`, `movimentosDoProduto(repo, productId, excluidos)` | As linhas vigentes de SANIDADE do animal e de MOVIMENTOS_ESTOQUE do produto, sem os eventos que a fonte exclui (a agenda, a carência e o saldo partem delas) |
| `pendenciasDoAnimal(contexto, animalId, perfil, data)` | As pendências do animal na data: por protocolo ativo de que ele é elegível (VENCIDA ou PROXIMA) e, sem protocolo, por produto cuja última aplicação informou a próxima dose; `{pendencias, elegivel: {protocol_id: {em_dia}}}`; `perfil` = `{sexo, data_nascimento, category_id, no_rebanho_desde}` |
| `leiturasAgenda()` | As abas que `sanidade.agenda` lê: as do leitor de animais (`AnimalService.leituras()`), as do cadastro e as do financeiro (FINANCEIRO, RATEIOS, ALOCACOES_FINANCEIRAS, PLANO_CONTAS) |
| `InventoryService` (alertas) | SANITARIO_VENCIDO, SANITARIO_PROXIMO e EM_CARENCIA pela agenda de hoje |

**Aceitação e base de demonstração (`TestRunner`, seção 21).** Cenários CT-06 (09: 30 animais, "Vacina X" a R$ 3,00 por
dose com estoque de 100 e o protocolo de 180 dias; dose 0 recusada sem gravar; a vacinação dos 30 com 30 linhas de R$ 3,00,
uma saída de 30 (100 → 70), um CUSTEIO de R$ 90,00 sem parcela, 30 alocações, o caixa inalterado e a próxima pelo
protocolo; a agenda 12 dias antes com 30 próximas e 42 dias depois com 30 vencidas) e SANIDADE (RN-056 e RN-057: lote
vencido e consumo acima do saldo com os dois avisos e o aceite; RN-072: vermífugo com 35 dias, abate bloqueado até o último
dia, livre no seguinte, recria com aceite; RN-058 e RN-059: protocolo de aplicação única para machos de 24 meses em dia,
vencido na agenda e nos alertas, cumprido depois da aplicação), com pastos próprios, as pendências filtradas aos animais do
cenário e os protocolos desativados no fim. A base de demonstração ganhou a 'Vacina (demonstração)' (estoque, 1,50 por
dose), o 'Vermífugo (demonstração)' (sem estoque, 0,04 por mL) e o protocolo semestral: 6 entradas de estoque, 6
vacinações de todo o rebanho com o protocolo e 9 vermifugações nos pastos pesados, sem aviso (422 comandos, 3.154
aplicações; 304 ativos no fim); `fora_desta_fase` perdeu os manejos sanitários. Na etapa de aceitação as vermifugações
passaram a ser pelo protocolo da recria, e a composição atual da demonstração está na seção 21.

**Interface.**

| Peça | Contrato |
|---|---|
| `Health.html` (sob demanda, seção 37; 23 KB) | `TelaSanidade`; rotas `sanidade/agenda` (menu), `sanidade/aplicacoes`, `sanidade/produtos`, `sanidade/protocolos`, com abas. Agenda: data e período do custo; indicadores (`[data-resumo-agenda]`: atrasadas, próximas, animais pendentes, em carência); por protocolo (ou produto), "Aplicar em N animais" abre o Registro da SANIDADE com o subtipo do procedimento, o protocolo, o produto, a dose, a carência, o lote e a validade padrão do produto e os animais pendentes; tabelas das pendências, da carência, da cobertura por protocolo e do custo sanitário. Aplicações: `evento.listar` da SANIDADE. Produtos: lista com o saldo, "abaixo do mínimo" e as ações Editar, Entrada (ESTOQUE/ENTRADA) e Acertar (ESTOQUE/AJUSTE, só com controle); cadastro pela folha (`Cadastro.folha`, `produto.salvar`). Protocolos: lista e folha (`protocolo.salvar`) |
| Registro (`Components`) | Refs PRODUTOS (nome, unidade e saldo) e PROTOCOLOS_SANITARIOS; o produto escolhido sugere o que estiver vazio (carência, lote, validade, modo e dose padrão) e o protocolo traz o produto (`preencherDoProduto_`; só preenchimento: o servidor usa o que for enviado). Revisão do servidor com `linhasSanidade` (dose por animal, o que sai do frasco, o estoque antes e depois, o custo pelo consumo, a carência, a próxima) e `linhasEstoque` (entrada, custo por unidade, acerto, saldo). Verbos: "Gravar a aplicação", "Registrar a doença", "Registrar o exame", "Gravar a entrada no estoque", "Acertar o estoque". Cartão do animal na VENDA com o selo de carência (`[data-carencia]`) |
| Ficha, aba Sanidade (`Animals`, `blocoSanitario`) | A carência de hoje, as próximas doses (atrasada, próxima, em dia) e a tabela dos registros com o custo deste animal e o custo sanitário total |
| Detalhe e correção (`Events`) | Seções "Sanidade", "Animais tratados" (dose, resultado, custo) e "Estoque" (movimentos). `previaSanidade_` e `previaEstoque_`: o lançamento como foi digitado — sem a próxima proposta pelo protocolo, sem a quantidade igual à soma das doses, sem a dose do animal igual à do lançamento, sem o fabricante do cadastro e sem a descrição proposta do serviço; por peso, a dose de cada animal fica vazia (o servidor recalcula pelo peso na data) |
| Loja do cliente (`JavaScript`) | `Store.produtos/produto/protocolos/protocolo`; deltas de `produto.salvar` e `protocolo.salvar`; `descricaoAnimal` com "em carência até"; `Fmt.casas`; rótulos PROCEDIMENTO, CATEGORIA_PRODUTO, MODO_DOSE, RECORRENCIA, MOTIVO_AJUSTE_ESTOQUE, SITUACAO_AGENDA |

Testes: `tests/sanidade.test.js` (03b 15.2 linha a linha e centavo a centavo, CT-06, dose por peso, total, nome livre e os
seis subtipos, protocolo e avisos, os caminhos — registro, retroativo, mesmo dia, correção, correção do substituto, estorno
com e sem dependente e estorno da correção —, carência contra a venda, importação e desfazer, integridade por adulteração e
a trava), `tests/estoque.test.js` (cadastro, entrada por embalagem e na unidade, sem controle, acerto, estoque insuficiente
e a política, correção e estorno, integridade), `tests/sanidade.agenda.test.js` (elegibilidade, as três recorrências,
agenda, alertas, ficha), `tests/estorno.test.js` (os seis subtipos e os dois do estoque no estorno e na correção),
`tests/acceptance.test.js` (CT-06, SANIDADE e a base de demonstração), `tests/fase2.fuzz.test.js` (seção 36),
`tests/telas.sobdemanda.test.js` (Health entregue e no orçamento) e `tests/ui/sanidade.test.js` (Playwright: produtos,
protocolo e entrada de estoque a 360 px; agenda, aplicação, ficha e venda a 1280 e 360 px; detalhe e correção a 1280 px).

## 40. Reprodução, desmama, castração e ocorrência (Fase 3, E3.4 e E3.5) — `ReproductionService`, `EventService` (REPRODUCAO, DESMAMA, CASTRACAO, OCORRENCIA), `AuditService`, `Timeline`, `InventoryService`, `AnimalService`, `Api`, `TestRunner`, `Reproduction`, `Animals`, `Events`, `Components`, `JavaScript`

Desenho: 03a, seção 4.10; 03b, seções 2.5, 2.6, 3.4, 7 e 16.14; 04, seções 3.3 e 4.5; 05, seção 2.9 (RN-060 a RN-066); 07,
seção 8.3; 08, seções 3 (bloco G) e 5; 09, seção 4.1; PR-07. Datas yyyy-MM-dd; dinheiro em centavos. A situação, a previsão
de parto e os indicadores são contas do servidor; a tela só mostra (P5).

**Estação de monta.** `comandoSalvarEstacao`/`salvarEstacao` — `estacao.salvar` `{estacao_id?, campos, justificativa?}`:
nome (único na propriedade, sem diferença de maiúsculas: `NOME_REPETIDO`), início, fim (no início ou depois:
`FAIXA_INVALIDA`), tipo MONTA_NATURAL, IA ou MISTA, propriedade padrão; a edição é auditada. Mudar as datas não mexe nos
registros já lançados (o registro fica com a estação dele; o motor confere a data contra a estação só no lançamento novo).
`cadastros(repo)` leva as estações ao `sistema.bootstrap`.

**Lançamentos (tratador único: registrar, simular, retroativo, mesmo dia, corrigir, corrigir o substituto, estornar,
importação e desfazer, base de demonstração).**

| Peça | Contrato |
|---|---|
| REPRODUCAO, cabeçalho | Estação existente; na exposição, na cobertura e na inseminação a data cai no período dela, no diagnóstico é depois do início (`FORA_DA_ESTACAO`; a estação que o original usava vale na correção). Retirada dos touros (`data_fim`, só na exposição) no início ou depois. Touro da cobertura e da inseminação: macho, não anulado, nascido antes (`SEXO_DO_PROGENITOR`, `NASCIMENTO_DO_PROGENITOR`); na cobertura, o do rebanho tem a linha TOURO (efeito 0, presença na data) e o de fora não; na inseminação, o do sêmen não tem linha |
| REPRODUCAO, item | A fêmea do rebanho na data: linha SUJEITO (efeito 0) e uma linha REPRODUCAO do subtipo. Na exposição, o macho da lista é touro do lote (linha TOURO); o touro único fica em `touro_id` de cada fêmea (dois ou mais: nenhum). Nos demais subtipos o macho → `NAO_E_FEMEA`. Diagnóstico: `resultado` (POSITIVO, NEGATIVO, INCONCLUSIVO) obrigatório; `idade_gestacional_dias` e `data_prevista_parto` só no positivo (`CAMPO_NAO_SE_APLICA`), idade até `dias_gestacao` (`VALOR_FORA_DA_FAIXA`), previsão depois do diagnóstico (`DATA_INVALIDA`). Aborto: a idade da gestação perdida. Fêmea abaixo de `idade_min_reprodutiva_meses`: aviso `IDADE_REPRODUTIVA`. Sem fêmea: `SEM_FEMEAS` |
| DESMAMA | A cria (nascida na fazenda, ou que entrou com menos que `idade_desmama_padrao_meses`; DL-06) ainda não desmamada (`NAO_E_CRIA`, `JA_DESMAMADO`), no rebanho na data: linha SUJEITO com o peso e, com o pasto de destino diferente do atual, o movimento; o peso vira a pesagem DESMAMA (`metodo_pesagem`, padrão BALANCA). A mãe conhecida e no rebanho na data: linha MATRIZ (efeito 0) e o registro REPRODUCAO DESMAMA, uma vez por mãe (gêmeos). A cria ao pé da mãe sai pela linha SUJEITO |
| CASTRACAO | Macho inteiro do rebanho na data (`NAO_E_MACHO`; `JA_CASTRADO` pelo cadastro ou por castração anterior); o método no payload. Projeção: castrado e não reprodutor (a categoria segue o cadastro) |
| OCORRENCIA | O animal do rebanho na data; `tipo_ocorrencia` (lista TIPO_OCORRENCIA) e a descrição obrigatórios; sem efeito no inventário. Duplicidade no mesmo dia só com o mesmo tipo |
| Despesa paga no ato (`despesaDoManejo_`) | Reprodução, castração e ocorrência: os campos `custo_*` (03b, seção 2.5) viram um CUSTEIO na conta escolhida, com as parcelas mensais, rateado por cabeça entre os animais (na reprodução, as fêmeas; um animal: DIRETO), 100% alocado; `total_value` = o valor; descrição padrão "Castração de 13/11/2026: despesa" |
| Regras de manejo (`conferirManejo_` = `ReproductionService.problemasDoAnimal`, antes e depois do comando) | `CASTRACAO_DE_FEMEA`, `CASTRACAO_REPETIDA`, `TOURO_CASTRADO` (linha TOURO na data da castração ou depois, ou de castrado de origem), `DESMAMA_REPETIDA` e `PARTO_NA_GESTACAO` (parto entre a concepção — diagnóstico positivo menos a idade — e o diagnóstico). Problema do próprio lançamento → `VALIDATION`; o que ele quebra num lançamento gravado → `CONFLICT` com ele (a castração retroativa contra a cobertura; o parto retroativo contra o diagnóstico) |
| Resposta | `impactos.manejo` (REPRODUCAO: fêmeas, touros, touro, estação, retirada, método, sêmen, `resultados` do diagnóstico; DESMAMA: bezerros, mães, movidos, pesados, peso médio e cada bezerro com a idade; CASTRACAO e OCORRENCIA: animais e tipo) e `reproducao.animais` com a situação projetada e a previsão de cada fêmea |

**Projeção.** `situacao_reprodutiva` = o último fato (data, posição na cadeia, `event_seq`): exposição e cobertura
EXPOSTA, inseminação INSEMINADA, diagnóstico positivo PRENHA, negativo, parto e aborto VAZIA; o duvidoso e a desmama não
decidem; sem fato, o declarado na entrada ou SEM_INFORMACAO (NAO_APTA para a nascida na fazenda). E3.6: a situação
declarada na entrada (rebanho inicial, compra, outra entrada) vale como o fato da data dessa entrada — o registro de antes
dela (o histórico reprodutivo importado de antes do marco zero) fica na ficha e nos indicadores, mas não a desfaz; sem
situação declarada, o histórico decide (o replay do teste aleatório segue a mesma regra). `castrado` pelo cadastro
ou pela castração vigente; `cria_ao_pe` sai com a desmama.

**Previsão de parto (`previsaoParto(regs, params, estacoes)`, 03b, seção 7.3; sempre estimativa, salvo a informada).**
Nível 0: a informada no diagnóstico positivo; 1: inseminação ou cobertura + `dias_gestacao`; 2: diagnóstico +
(`dias_gestacao` − idade); 3: a janela da exposição (início + dias − tolerância a fim + dias + tolerância). Janela ±
`parto_tolerancia_dias` nos níveis 0 a 2. Depois de um parto ou aborto, só os fatos seguintes contam. Exemplos conferidos:
inseminação em 10/11/2026 → 27/08/2027; diagnóstico em 15/01/2027 com 60 dias → 02/09/2027.

**Indicadores (`reproducao.indicadores`, 07, seção 8.3).** `{estacao_id?, ano?, data? (≤ hoje)}` →
`{data, parametros, matrizes: {ativas, prenhas, sem_informacao, sem_historico, motivo}, estacoes, estacao: {estacao, geral,
por_categoria} | null, anual | null}`; sem estação pedida, a mais recente iniciada até a data com registro reprodutivo até a data (seção 46); sem nenhuma, a forma anual.
Expostas em E = fêmeas com exposição, cobertura ou inseminação de E; o parto é da exposição mais recente cuja janela o
contém; o diagnóstico é o último conclusivo de E (ou sem estação, dentro da janela). Cada taxa `{valor, motivo, numerador,
denominador, n, rotulo, parcial}`: denominador zero ou abaixo de `indicador_n_minimo` → `null` com DADOS_INSUFICIENTES,
nunca zero (RN-066). `geral` e cada categoria (na data da exposição): `expostas, diagnosticadas, prenhas, paridas,
nascidos_vivos, desmamados, crias_ao_pe, mortos_antes_da_desmama, vendidos_ao_pe, sairam_sem_diagnostico,
sairam_sem_desfecho, cobertura_dg, prenhez` (sobre as expostas; com a cobertura do diagnóstico abaixo de
`prenhez_cobertura_dg_min_pct`, sobre as diagnosticadas, rótulo "Prenhez entre diagnosticadas"),
`prenhez_entre_diagnosticadas, paricao, natalidade, perda_gestacional` (aborto ou janela encerrada sem parto; prenha sem
desfecho nunca é perda), `desmama, mortalidade_ate_desmama` (mortos e baixados antes da desmama e do corte em
`idade_desmama_padrao_meses` ÷ nascidos vivos; vendidos ao pé à parte), `iep_dias` e `idade_primeiro_parto_meses`
(`{valor, motivo, n}`); "parcial" com prenha de janela aberta ou cria ao pé. Quem saiu no meio da estação (decisão desta
etapa): antes de um diagnóstico conclusivo, sai do denominador da prenhez; antes do fim da janela sem desfecho (parto,
aborto ou diagnóstico negativo), sai do da parição, da natalidade, da desmama e da perda; a vazia descartada continua.
Forma anual (PR-07, sem estação): natalidade = nascidos vivos no ano ÷ matrizes ativas no início do ano (antes do marco
zero: ANTERIOR_AO_MARCO_ZERO), IEP e idade ao primeiro parto dos partos do ano. Exemplo de 07 conferido número a número
(80 expostas: 80,0%, 84,2% entre diagnosticadas, 75,0%, 76,3%, 6,3%, 70,0%, 6,6%) e o de 09 (40 expostas: 80,0%, 75,0%,
77,5%).

**Fêmeas e alertas.** `reproducao.matrizes` (rota extra) `{data?, estacao_id?, situacao?, pasture_id?}` → `{data, itens:
[{animal_id, codigo_interno, brinco, pasture_id, situacao_reprodutiva, apta, cria_ao_pe, partos, idade_meses, ultimo,
previsao_parto, sem_historico}], resumo: {por_situacao, cria_ao_pe, sem_historico, total}, alertas}`: as fêmeas no
rebanho na data, aptas ou com algum registro. Alertas (`alertasHoje`, também em `alerta.listar`): PARTO_PREVISTO (previsão
até `alerta_parto_previsto_dias` à frente) e PRENHEZ_VENCIDA (a prenha cuja previsão passou há mais de
`alerta_prenhez_vencida_dias` sem parto nem aborto).

**Ficha (bloco G inteiro, `blocoFicha(L, a)`).** Fêmea: `{entregue, parcial: false, aplica, situacao_reprodutiva,
cria_ao_pe, parida, previsao_parto, n_partos, partos_registrados, partos (com crias e intervalos), bezerros {nascidos_vivos,
natimortos, desmamados}, perdas_gestacionais {abortos, natimortos, total}, exposicoes, coberturas, inseminacoes,
diagnosticos, abortos, intervalo_medio_dias, idade_primeiro_parto_meses, registros [{event_id, tipo_evento, data,
resultado, idade_gestacional_dias, data_prevista_parto, estacao_nome, touro_id, semen_identificacao, metodo}],
sem_historico}`. Macho: `{aplica: false, mensagem, como_touro: [{event_id, data, tipo_evento, femeas, estacao_id}] (um item
por lançamento), castracao: {event_id, data, metodo} | null}`.

**Funções públicas de apoio** (usadas pelo motor, pela projeção, pela verificação e pelas rotas): `consultaIndicadores(dados)` e `consultaMatrizes(dados)` são os tratadores de `reproducao.indicadores` e `reproducao.matrizes`; `avisoIdade(params, femea, data)` dá a frase do aviso de fêmea jovem (RN-061: menos de `idade_min_reprodutiva_meses` meses completos na data) ou `null`; `ehCria(f, a, params)` diz se o animal é cria (DL-06: nascido na fazenda, ou entrou com menos de `idade_desmama_padrao_meses`); `castracoes(linhas)` dá as castrações vigentes na ordem canônica, `castradoDeOrigem(f, id)` o castrado da criação com a última correção de cadastro (sem a castração por evento) e `castradoEm(f, id, data)` se o macho estava castrado na data (de origem, ou castração vigente até a data, inclusive); `problemasNaFonte(f, id, sexo)` roda as regras de manejo de um animal pela fonte (a verificação de integridade e a trava), a mesma conta de `problemasDoAnimal`.

**Integridade (`AuditService.conferirReproducao_`, COPIAS e LINHA_DO_TEMPO; a mesma função na verificação e na trava).**
Colunas do registro coerentes com o tipo (resultado só no diagnóstico, idade só no positivo e no aborto, retirada só na
exposição e não antes do início, previsão depois do diagnóstico), o cabeçalho igual entre as fêmeas do lançamento, o touro
do registro = o touro único do lote, o detalhe obrigatório (uma REPRODUCAO por linha SUJEITO; na desmama, por linha MATRIZ),
as regras de manejo acima (com a castração de origem que aparece por correção de cadastro: `INTEGRIDADE_LINHA_DO_TEMPO`) e o
registro reprodutivo só de fêmea (GENEALOGIA). `RESOLVER_MANEJO` explica o achado na tela da trava.

**Aceitação e base de demonstração (`TestRunner`, seção 21).** Cenário REPRODUCAO (09, seção 4.1): RN-060 (o touro no
diagnóstico: `NAO_E_FEMEA`), RN-061 (parto da novilha de 20 meses: `IDADE_REPRODUTIVA`), RN-064 (segundo parto 200 dias
depois: `INTERVALO_PARTO_CURTO`), RN-066 (40 expostas, 38 diagnosticadas, 32 prenhas, 30 paridas, 31 vivos: 80,0%, 75,0%,
77,5%; 4 expostas numa estação de inseminação: `null`), a desmama, a castração e a ocorrência. A base de demonstração ganhou
as três estações de monta (D0+30, D0+395, D0+760; 90 dias cada): a exposição das fêmeas com 25 meses ou mais e dos touros
no início e o diagnóstico 150 dias depois (positivo quando o plano tem o parto na janela), sem aviso; `fora_desta_fase`
perdeu as estações. Na etapa de aceitação os partos do plano passaram a sair da estação de monta (o positivo é a fêmea que
emprenhou), com a desmama, a castração e as ocorrências: a composição atual está na seção 21.

**Interface.**

| Peça | Contrato |
|---|---|
| `Reproduction.html` (sob demanda, seção 37; 49 KB) | `TelaReproducao`; rotas `reproducao/matrizes` (menu), `reproducao/tronco`, `reproducao/indicadores`, `reproducao/estacoes`, com abas. Fêmeas: filtros (data, estação, situação, pasto), indicadores (`[data-resumo-matrizes]`), alertas, a tabela com seleção (no celular, cartão sem link colado à marca) e os botões `[data-registrar]` de cada subtipo, que abrem o Registro com as escolhidas e a estação em curso. Indicadores: a estação (ou o ano) com cada taxa, numerador, denominador, "parcial" e o motivo do vazio; por categoria. Estações: tabela e a folha `estacao.salvar`. Diagnóstico no tronco: data, método, estação e responsável; brinco e resultado com Enter (`p`, `p90`, `v`, `d`), o brinco que não é de fêmea do rebanho como pendência, blocos de 20 enviados com chave própria (rascunho `tronco-diagnostico` no aparelho; sem sinal, o bloco fica guardado e o reenvio usa a mesma chave; a resposta perdida é conferida por `operacao.status`), o aviso do servidor com "Está certo", a previsão do servidor na linha e "Terminar" com os lançamentos gravados |
| Ficha (`Animals`, aba Reprodução) | O bloco G vem do módulo, pedido sob demanda (`TelaReproducao.blocoFicha`): situação, cria ao pé, parida, previsão, partos, bezerros, perdas, intervalos, registros; no macho, os lançamentos como touro e a castração |
| Registro, detalhe e correção (`Components`, `Events`) | Os quatro tipos no seletor; o diagnóstico com o resultado por fêmea e a idade e a previsão só no positivo; a desmama com o peso por bezerro; a despesa paga no ato; o detalhe com as seções do manejo; a prévia da correção (`previaCorrecao`) traz o lançamento como foi digitado |
| Loja do cliente (`JavaScript`) | `Store.estacoes/estacao`, deltas de `estacao.salvar`; rótulos SITUACAO_REPRODUTIVA, TIPO_EVENTO_REPRODUTIVO, RESULTADO_DG e METODO_REPRODUCAO |

Testes: `tests/reproducao.test.js` (estação; exposição, cobertura e inseminação; diagnóstico em lote e os quatro níveis
da previsão; os caminhos — retroativo, mesmo dia, correção, correção do substituto, estorno da correção, estorno com e sem
dependente —; parto dentro da gestação pelos dois lados; castração retroativa do touro; integridade por adulteração e a
trava; importação e desfazer; ficha, fêmeas e alertas), `tests/reproducao.indicadores.test.js` (07 e 09 número a número,
categoria, cobertura abaixo de 90%, denominador zero, saída no meio, parcial, desmama e mortalidade com o corte, IEP, forma
anual), `tests/manejo.test.js` (desmama, castração e ocorrência por caminho, despesa, integridade, trava, importação e
desfazer), `tests/acceptance.test.js` (cenário REPRODUCAO e as estações da demonstração), `tests/fase2.fuzz.test.js` (seção
36: as quatro entradas, o cadastro da estação e os replays `REPLAY:SITUACAO_REPRODUTIVA` e `REPLAY:CASTRADO`; sementes fixas
8 e 1) e `tests/ui/reproducao.test.js` (Playwright: tronco a 360 px com a rede cortada; fêmeas, indicadores, estação,
ficha da matriz e do touro a 1280 e 360 px).

## 41. Gráficos (Fase 3, E3.7) — `Components` (`UI.grafico`, `UI.curvaPeso`, `UI.escalaGrafico`), `Styles`, `WeightService` (`peso.desempenho`), `Weights`, `Reproduction`, `Health`, `Dashboard`

Desenho: SP-08 (desenho-base, seção 17: SVG próprio, sem biblioteca nem CDN); 08, seções 11, 14 e 15; 07, seção 9 (G5);
01, seção 6.2 (`Components` traz os gráficos). Os números chegam prontos do servidor; a tela só desenha (P5): nenhum
gráfico soma, divide ou tira média (conferido por `tests/graficos.test.js`). Pizza e rosca não entram: o desenho só pede
linha e barras (08, seções 11 e 15).

**Kit (`Components`, na página inicial; 446 KB de 450 KB nesta etapa).**

| Membro | Contrato |
|---|---|
| `UI.grafico(o)` | `o = {tipo: linha\|barras\|empilhadas, titulo, descricao?, rotuloX (eixo dos itens e 1ª coluna da tabela), rotuloValor (eixo dos valores, com a unidade: "Ganho médio diário (kg/dia)", "Taxa (%)"), series: [{nome, pontos: [{x, y, nota?}]}], formatar(y) (o texto do rótulo, da dica e da célula: o mesmo), rotuloEixo(v) (marcas do eixo; padrão: o número com as casas do passo), totais: {x: valor} (empilhadas: o total do servidor, na ponta e na coluna "Total"), vazio (texto do estado vazio), zero (linha a partir do zero), dado (→ `data-grafico-id`)}`. `<figure class="grafico" data-grafico=tipo>` com `figcaption` = título; `.grafico-area` com o `<svg role="img" aria-labelledby>` (o `<title>` = título; o `<desc>` = descrição + unidade + "Os números estão na tabela logo abaixo (Ver tabela)"); legenda com várias séries; `details.grafico-tabela` "Ver tabela" (linha = item, coluna = série; valor ausente = "—" e a `nota` entre parênteses). Linha: um traço por série, cortado onde falta o valor; série com menos de 2 pontos → nota "Dados insuficientes para desenhar a linha de …". Barras: horizontais, o nome do item à esquerda quando todos cabem em 30% da largura (meses, pastos de nome curto), senão em cima da barra (legível a 360 px, cortado com "…" e o nome inteiro na dica), o valor na ponta (`.grafico-valor`), várias séries agrupadas; ausente → "— sem dado" no lugar da barra; negativo à esquerda do zero. Empilhadas: um trecho por série (valores ≥ 0; o trecho zero não é desenhado), o rótulo dentro quando cabe e o total do servidor na ponta. Cada marca (`rect`, `circle`) traz `data-x`, `data-serie`, `data-valor` e a dica `<title>` "item, série: valor formatado". Sem nenhum valor: `data-vazio="true"` e `.grafico-sem-dados` (ícone e texto) no lugar do desenho; a tabela fica quando há itens |
| `UI.curvaPeso(o)` | Seção 38, agora sobre o mesmo quadro: eixos "Peso (kg)" e "Data", title e desc ("Curva de peso com N pesagens; a linha tracejada é a projeção (estimativa), nunca um peso pesado."), marcas com `data-marcador` (medido, estimado, nascer, projecao), `data-valor` e a dica "dd/mm/aaaa: 380,0 kg (pesagem)"; a projeção tracejada com o rótulo "Estimativa" |
| `UI.escalaGrafico(min, max, n, zero, inteiro)` | Escala "redonda" do eixo dos valores: passo de 1, 2, 2,5 ou 5 × 10^k cobrindo [min, max] em cerca de n divisões; `zero` inclui o zero (barras); `inteiro` (o kit liga quando todos os valores são inteiros: cabeças, centavos) nunca tem passo menor que 1; valor único ganha folga. → `{min, max, casas, marcas}` (puro; testado no Node) |
| Largura | O SVG é desenhado na largura útil da sua área (260 a 720 px; antes de entrar na página, a da janela) e refeito quando ela muda (`resize`, com espera de 150 ms): o texto de 12 px sai com ~12 px a 360 px. O ícone do estado vazio não é esticado (`.grafico-area svg`) |
| Estilo (`Styles`) | 8 cores de série (`.grafico-serie-0` a `7`, `--serie`; contraste ≥ 4,5:1 com o branco, para o rótulo dentro da barra); a amostra da legenda com a cor da série (`color`); rótulos com contorno da cor da superfície (legíveis sobre a grade) |

**Servidor (`WeightService.consultaDesempenho`, rota `peso.desempenho`; seção 38).**

| Campo | Contrato |
|---|---|
| `evolucao` | G5 (07, seção 9): `[{mes: 'aaaa-mm', valor, motivo, n, animais, explicacao}]`, um item por mês do período (do mês de `de`, ou da primeira pesagem sem marco zero, ao de `ate`). `valor` = média das pesagens individuais do mês (as que entram no GMD: balança, e fita com `gmd_aceita_fita`; uma por animal e dia, a de depois), com 1 casa; `n` = pesagens; n abaixo de `indicador_n_minimo` → `valor: null`, DADOS_INSUFICIENTES e "Só 2 pesagens no mês (mínimo 5)." ou "Nenhuma pesagem individual no mês.". Estimativa visual, média do lote e projeção nunca entram. Filtros de sexo e raça pelo animal; de pasto (`Timeline.situacaoEm`) e categoria pela data da pesagem |
| `por_pasto[].por_categoria`, `por_pasto[].sem_categoria` | As cabeças de cada categoria no pasto no fim do período (`InventoryService.compor`): `[{category_id, nome, cabecas}]`; somadas a `sem_categoria`, dão `cabecas` |

**Telas.** Ficha (aba Peso): a curva (seção 38). Pesagens (desempenho): "Peso médio das pesagens de cada mês" (linha,
`evolucao-peso`), "Ganho médio diário por pasto" e "por categoria" (barras, `gmd-pasto`, `gmd-categoria`; o "—" com a
explicação do servidor), "Rebanho por categoria em cada pasto em dd/mm/aaaa" (empilhadas, `rebanho-categorias`; o total
= `cabecas` do servidor), "Ganho médio diário de cada pesagem de lote" (barras, `gmd-lote`), cada um ao lado da tabela da
seção. Reprodução (indicadores): "Taxas da estação …" (barras, `taxas-estacao`: prenhez — ou "Prenhez entre
diagnosticadas" —, parição, natalidade, perda gestacional, desmama e mortalidade até a desmama; "(parcial)" no nome; o "—"
com o motivo e o n) e "Prenhez, parição, natalidade e desmama por categoria" (barras agrupadas, `taxas-categoria`).
Sanidade (agenda): "Cobertura por protocolo em dd/mm/aaaa" (barras, `cobertura-protocolos`) e "Custo sanitário por conta"
(empilhadas, `custo-sanitario`: atribuído aos animais + sem animal; o total do servidor; eixo em reais). Início: os cinco
gráficos da Fase 1 e 2 ganharam o eixo "Cabeças".

Testes: `tests/graficos.test.js` (Node: G5 número a número — média, n, mínimo, mês vazio, período, estimativa fora, mesmo
dia, filtros de pasto, categoria e sexo —, as categorias de cada pasto somando o pasto, a escala, as regras estáticas —
todo SVG pelo kit, title e desc, tabela equivalente, título e unidade em cada chamada, nenhuma conta nos gráficos das telas
da Fase 3 — e o contraste das cores) e `tests/ui/graficos.test.js` (Playwright a 360 e 1280 px, com a captura de cada
tela: o componente com barras agrupadas, valor ausente e negativo, empilhadas, linha com buraco e o estado vazio, e o
redesenho quando a tela muda; a ficha, o desempenho, os indicadores reprodutivos e a agenda sanitária com os números do
desenho iguais aos da tabela e aos do servidor, o texto legível a 360 px e sem rolagem horizontal).

## 42. Importadores de manejo (Fase 3, E3.6) — `ImportService` (PESAGENS, SANIDADE, REPRODUCAO, OCORRENCIAS), `EventService` (histórico), `AuditService`, `Timeline`, `WeightService`, `Import`

Desenho: 04, seções 6 e 8; 06, seção 5.3; 08, seção 12; 03a, seções 5.4 e 5.5; 09, CT-12; 05, RN-088 a RN-095; 03b, seções 5
a 7 (o que cada tipo grava). O mesmo assistente de 5 telas, os mesmos 10 passos, as mesmas rotas, chaves (`imp:<id>:<n>`),
estados, reconciliação, desfazer e o mesmo ensaio em memória da seção 18.2 (cada lançamento pelo `planejarEventoImportado`, o
tratador único do tipo, e pela trava de integridade no ensaio, nos blocos, na conclusão e no desfazer). O que muda:

| Peça | Contrato |
|---|---|
| Modelos (`MODELOS`, `modelo(tipo)`) | PESAGENS: `grupo` (Nº da pesagem), `data`, `momento` (rotina, chegada/entrada, desmama, venda/saída; padrão aceito), `metodo` (balança, fita, estimativa visual; padrão aceito), `jejum`, `peso_total_lote` e `cabecas_lote` (a pesagem por lote: cada animal com a média), `responsavel`, `observacoes_lancamento`; por animal `brinco`/`codigo`, `peso`, `observacoes`. SANIDADE: `procedimento` (vacinação, vermifugação, medicação, tratamento, exame, doença — o subtipo), `produto` (do cadastro, pelo nome), `nome_produto` (sem cadastro), `protocolo` (pelo nome), `fabricante`, `lote`, `validade`, `modo_dose`, `dose_lancamento` (por cabeça ou por kg), `unidade` (sem cadastro), `quantidade_total`, `via`, `motivo`, `diagnostico`, `carencia`, `proxima`, `veterinario`, `responsavel`; por animal `dose`, `resultado_exame`. REPRODUCAO: `registro` (exposição, cobertura, inseminação, diagnóstico, aborto — o subtipo), `estacao` (pelo nome), `touro` (brinco na data, código ou nome do animal de referência), `semen`, `metodo`, `retirada`; por animal `brinco`/`codigo` (na exposição, também os touros do lote, uma linha cada), `resultado` (positivo/prenhe/p, negativo/vazia/v, duvidoso/d), `idade_gestacao`, `previsao_parto`. OCORRENCIAS: `tipo_ocorrencia` (lista TIPO_OCORRENCIA), `descricao`, `responsavel`. Obrigatórios: data, o subtipo (ou momento e método na pesagem) e `brinco`/`codigo`; na ocorrência também o tipo e a descrição. A despesa paga no ato fica fora do modelo (decisão desta etapa: entra pela correção do lançamento) |
| Agrupamento | Sem o número do lançamento, a chave natural mais os campos **opcionais** do lançamento (`agrupamento.opcionais`; vazio é um valor): PESAGENS data + momento + método (+ jejum, peso do lote); SANIDADE data + procedimento (+ produto, nome do produto, diagnóstico); REPRODUCAO data + registro (+ estação, touro, sêmen, método, retirada); OCORRENCIAS data + tipo + descrição |
| Leitura | Tipos novos de célula: `produto`, `protocolo`, `estacao` — pelo nome (sem diferença de acento e maiúscula), o ativo sobre o desativado de mesmo nome; dois iguais → `CADASTRO_AMBIGUO`; não achado → `PRODUTO_NAO_ENCONTRADO`, `PROTOCOLO_NAO_ENCONTRADO`, `ESTACAO_NAO_ENCONTRADA`, com o lugar do cadastro na mensagem. O touro não achado → `TOURO_NAO_ENCONTRADO` (a mesma resolução do pai do parto, `referencia_`) |
| Animal | O brinco em uso NA DATA do lançamento (seção 18.2, `donoDoBrinco_`) ou o código interno; o manejo não cria animal |
| Duplicidade | Linha idêntica que identifica o animal → `LINHA_REPETIDA_NO_ARQUIVO` (como nos eventos). O fato já gravado na base, fora desta importação (`jaRegistrado_`) → `EVENTO_JA_REGISTRADO`: na pesagem, o animal com uma pesagem de qualquer lançamento na mesma data **com o mesmo peso** (na de lote, a média); na sanidade, o mesmo procedimento com o mesmo produto (ou o mesmo nome, ou a mesma doença); na reprodução, o mesmo registro; na ocorrência, o mesmo tipo. **Decisão desta etapa:** duas pesagens legítimas do mesmo animal no mesmo dia são dois lançamentos (números diferentes na coluna "Nº da pesagem"); a segunda recebe o aviso `POSSIVEL_DUPLICIDADE` do motor, como no formulário; o mesmo animal duas vezes no mesmo lançamento → `ANIMAL_REPETIDO`, com a dica da coluna. No manejo, a linha DUPLICADA pela base **sai do lançamento**, que entra com as outras (cada linha é um fato; nas compras e vendas o lançamento continua entrando só inteiro): `agruparLinhas_(…, {jaNaBase})` na validação e `{duplicadas}` (as gravadas) nos blocos |
| Histórico | Data anterior ao marco zero → registro histórico (`pre_marco_zero`, efeito 0), validado só contra o nascimento e a chegada declarada (04, seção 6): a pesagem entra na curva e no peso atual e fica fora do GMD (`intervalos`: "Pesagem anterior ao marco zero…"); a aplicação entra no histórico sanitário e na agenda, sem saída de estoque e sem consumo; o registro reprodutivo entra na ficha e nos indicadores sem desfazer a situação declarada na entrada (seção 40); a ocorrência, na trilha |
| Registro gerado (`entity_id_gerado`, 03a, seção 5.5) | Pesagem → `weight_id`; aplicação → `health_id`; registro reprodutivo → `reproduction_id`; sem detalhe próprio (a ocorrência, o touro da exposição) → o `event_animal_id` do animal no evento. `criados.animais` = 0; o relatório e a tela não mostram as pendências de animais criados |
| Desfazer | As conferências do estorno (seção 18.2, `dependentesEventos_`): a correção de fora de um lançamento importado (`DEPENDENTE`, "Estorne a correção antes"), a parcela paga, o que voltaria e não cabe. O desfazer da importação de ANIMAIS com manejo importado depois → `DEPENDENTE` com "Desfaça antes a importação do arquivo …" |
| Ensaio | Reprojeta também o estoque dos produtos que a aplicação movimenta (`reprojetar_(…, produtos)`), para a trava do ensaio conferir o saldo |

**Integridade (a mesma função na verificação e na trava).** `conferirInsumos_` (COPIAS): a aplicação anterior ao marco zero
não tem saída de estoque (`HISTORICO_ESTOQUE`) nem lançamento de consumo com produto (`HISTORICO_CONSUMO`). As demais
conferências de cada tipo (seções 11, 38, 39 e 40) valem para o importado como para o do formulário.

**Interface (`Import.html`, seção 23).** Os dez tipos no "O que importar", em palavras; as opções lidas e os valores para
todas as linhas em palavras (os domínios de rótulo do aparelho; o procedimento e o registro pelo rótulo do subtipo no
catálogo; o produto, o protocolo e a estação pelo nome do cadastro); o texto das obrigatórias diz que o animal é achado pelo
brinco da data e, na sanidade, que o histórico não mexe no estoque; o relatório final do manejo sem "Animais ativos hoje",
"Sem brinco" e "Sem nascimento", e com o atalho para o módulo (pesagens, aplicações, fêmeas, lançamentos).

Testes: `tests/import.manejo.test.js` (as quatro importações por caminho: coletiva, lote, histórico, brinco na data e
recusas por linha; duplicidade no arquivo e na base, a linha que sai do lançamento, o aviso do segundo peso no mesmo dia;
correção e estorno do importado, a correção de fora que bloqueia o desfazer, o desfazer e o da importação de ANIMAIS que
espera o de manejo; estoque, consumo e carência da sanidade, o histórico sem estoque e a correção dele sem caixa; a
reprodução com a situação declarada; as ocorrências e as rotas pela api), `tests/unitofwork.adversarial.test.js` (a
varredura de quedas do bloco de PESAGENS e de SANIDADE nas três primitivas: tudo ou nada por lote, as pesagens, as
aplicações, a saída e o consumo inertes até concluir), `tests/fase2.fuzz.test.js` (os quatro importadores no registro, com o
oráculo do fato de cada linha importada na conclusão; sementes fixas 31 e 56), `tests/import.eventos.test.js` (o modelo
de PESAGENS entregue; tipo desconhecido recusado) e `tests/ui/importacao-manejo.test.js` (Playwright a 1280 e 360 px).

## 43. Conserto da revisão da Fase 3 — `EventService`, `HealthService`, `AuditService`, `Timeline`, `ReproductionService`, `WeightService`, `ImportService`, `AnimalService`, `EventCatalog`, `Weights`, `Reproduction`, `Dashboard`, `Health`, `Animals`, `Components`

O que a revisão da Fase 3 mudou nos contratos das seções 11, 14, 38 a 42 (os testes estão em
`tests/revisao.fase3.motor.test.js`, `tests/revisao.fase3.regras.test.js`, `tests/revisao.fase3.zootecnia.test.js` e
`tests/ui/revisao.fase3.test.js`, um por achado; o teste aleatório confere o mesmo pelo oráculo de cada tipo, seção 36).

**Fato congelado na correção (`EventService`, tratador único da SANIDADE e do ESTOQUE).** Corrigir (e corrigir o substituto)
não reprecifica o fato pelo cadastro de hoje:
- SANIDADE com o mesmo produto: o custo unitário é o da SAIDA do original (`MOVIMENTOS_ESTOQUE.custo_unitario`, 03a) e a
  conta do consumo é a do lançamento de consumo do original; com outro produto, ou sem saída no original (a aplicação
  histórica), valem o custo e a categoria de agora. Mudar a quantidade usa o custo congelado.
- Próxima aplicação proposta pelo protocolo (`INTERVALO_DIAS`, sem data informada): o payload grava
  `intervalo_protocolo_dias`, e a correção com o mesmo protocolo usa esse intervalo. A verificação confere
  `data_proxima_aplicacao = data_aplicacao + intervalo_protocolo_dias` (COPIAS `PROXIMA`).
- ESTOQUE/ENTRADA do mesmo produto: as embalagens multiplicam o `fator_conversao` do payload do original, e o movimento de
  ENTRADA existe se o original o tinha (não pelo `controla_estoque` de hoje).
- REPRODUCAO: a idade da gestação que o original já tinha nesta fêmea continua aceita depois de mudar `dias_gestacao`; a
  faixa de 1 a `dias_gestacao` é regra do lançamento (o motor recusa o diagnóstico novo acima dela), não da verificação, que
  só exige 1 dia em diante.

**Custo em dobro.** Com o produto do cadastro com custo (`s.consumo.valor > 0`), o pago no ato (`custo_valor`) numa conta de
consumo de insumo (VACINAS, MEDICAMENTOS, ALIMENTACAO, TRATAMENTOS) é recusado: VALIDATION `CUSTO_EM_DOBRO` no campo
`custo_conta_id`, com o caminho (a compra pela entrada no estoque; aqui só o serviço; ou o produto pelo nome). Vale no
registro, na simulação e na correção. A ajuda do campo (`EventCatalog`) diz o mesmo.

**Duplicidade por animal.** REPRODUCAO, SANIDADE e OCORRENCIA avisam `POSSIVEL_DUPLICIDADE` na linha do animal quando ele já
tem o mesmo fato no mesmo dia num lançamento que não chega aos 80% de animais em comum. A chave é a da importação
(`jaRegistrado_`): mesmo subtipo e data; na sanidade, o mesmo produto do cadastro, o mesmo nome livre ou, sem produto, a
mesma doença ou o mesmo diagnóstico; na ocorrência, o mesmo tipo. Segue a política de avisos.

**Estoque.** `produto.salvar` que liga o controle com o saldo dos movimentos negativo pede confirmação
(NEEDS_CONFIRMATION `ESTOQUE_INSUFICIENTE`, com a política) e manda acertar pela contagem. O aviso de estoque insuficiente
da aplicação também manda acertar pela contagem, e não lançar a entrada de novo, quando há compra do produto sem movimento
de entrada (`HealthService.compraSemMovimento(repo, productId)`).

**Verificação e quarentena (`AuditService`).**
- Cópia do peso: ENTRADA_INICIAL, OUTRA_ENTRADA, COMPRA, VENDA (o SUJEITO) e NASCIMENTO (a CRIA) conferem
  `PESAGENS.peso_kg = EVENTO_ANIMAIS.peso` do animal no evento, e a linha com peso sem a pesagem dele (COPIAS, sem reparo).
- Quarentena do saldo do insumo: o achado da fonte quebrada cita os produtos do movimento, do consumo e da aplicação do
  evento (`PRODUTOS\u0000product_id`). O comando que movimenta esse produto é recusado e a projeção `estoque_atual` não é
  regravada a partir da fonte quebrada (registro, importação e desfazer). O escopo da trava inclui os eventos que movimentam,
  consomem ou aplicam cada produto tocado.
- A linha MATRIZ da desmama sem bezerro dela (a mãe trocada por correção de cadastro) tem `resolver`: estornar a desmama,
  trocar a mãe e desmamar de novo.

**Reprodução na data (`Timeline.reproducaoEm(f, id, data)` → `{situacao_reprodutiva, marcado_descarte}`).** É a mesma regra da
projeção, só com os fatos até D: o último registro reprodutivo, com a situação declarada na entrada valendo como o fato da
data dela, e a última MARCACAO/DESCARTE vigente até D. A projeção, `reproducao.matrizes` em qualquer data e
`reproducao.indicadores` (matrizes ativas, prenhas, sem informação e a natalidade anual) usam esta função. Os indicadores da
estação na data D usam só a exposição, o diagnóstico, o aborto e o parto até D. `reproducao.matrizes` devolve também
`resumo.expostas_ou_inseminadas`; a tela não soma.

**Pesagem (`WeightService`).** `resultadoDoEvento` (a resposta do registro, usada pelo modo curral) devolve `gmd_kg_dia` pela
conta da ficha (intervalos individuais da mesma permanência e com o mínimo de dias) e, quando vazio, `gmd_motivo` e
`gmd_explicacao`. O ganho, os dias e a variação continuam contra a anterior. Em `peso.desempenho`, a lista `animais` segue o
filtro de pasto e de categoria: o animal com intervalo, com pesagem no período ou presente lá no fim do período. O GMD do
período vazio com várias pesagens individuais explica por que nenhum intervalo conta (o marco zero, ou o animal fora do
rebanho entre as pesagens).

**Outros.** A agenda sem protocolo usa a última aplicação do produto de qualquer lançamento: a com protocolo cumpre a
pendência (`HealthService.agendaEm`). `carenciaNaVenda_` não confere a venda anterior ao marco zero (a mesma regra da
aplicação contra a venda histórica). `animal.editar` lê as abas do leitor (`AnimalService.leituras()`), e
`HealthService.carenciaHoje` lança INTERNAL sem a SANIDADE lida (nunca "sem carência" em silêncio). O item de
`evento.listar` da SANIDADE traz `sanidade: {produto_id, nome_produto, diagnostico, tipo_procedimento}`. Na importação de
pesagem por lote, a média só se compara com outra MEDIA_LOTE; com uma linha do lote já na base, as demais ficam com
`LOTE_EM_PARTE` (o lote entra inteiro ou não entra).

**Telas.**
- Curral e tronco (`Weights`, `Reproduction`): a recusa solta o bloco sem apagar o que disse. As linhas citadas ficam ERRO,
  com o motivo e as ações "Corrigir o peso" ou "Corrigir o resultado" e "Tirar", e contam como pendência. A recusa geral fica
  na área de status (`[data-erro-geral]`). O bloco é criado na hora de sair, um por vez: nenhuma linha fica presa num bloco
  NOVO, e o botão, o status, "Desfazer" e "Tirar" tratam a linha de bloco NOVO como não enviada. No tronco, rediagnosticar a
  fêmea já gravada avisa que grava outro diagnóstico (`data-conferencia-repetido="outro"`).
- Curral com data diferente de hoje: o contador, o brinco e o pasto vêm de `inventario.elegiveis({tipo: 'PESAGEM', data})`,
  com o rótulo "posição em dd/mm/aaaa" (`[data-curral-posicao]`).
- Início (`Dashboard`): o rascunho TRONCO_DIAGNOSTICO aparece como o do curral, com "Continuar" e o aviso de diagnósticos sem
  confirmação.
- Gráficos: o ganho de lote tem um item por lançamento (o rótulo leva "lançamento n de m" quando há mais de um no dia). Nas
  taxas por categoria, "parcial" vai na nota do valor (`UI.grafico` passa a nota ao `formatar`), nunca no item.
- Sanidade → Aplicações mostra o produto ou o diagnóstico de `item.sanidade`. A aba Reprodução da ficha, com outra versão do
  app no servidor, oferece "Recarregar a página".

**Teste aleatório (seção 36).** O oráculo do efeito da SANIDADE e do ESTOQUE espera, na correção, os valores congelados do
original (`consumoCongelado`, `intervaloCongelado`, `entradaCongelada` em `tests/apoio-fuzz.js`). `oraculoEfeitoCongelado`
confere a correção tardia sem mudança depois de o preparo rever o cadastro (custo, categoria, intervalo do protocolo, fator,
controle de estoque); a correção é a do lançamento preparado (`sis.tardiaAlvo`). O pago no ato na conta Vacinas tem o
oráculo do aceite (nunca em dobro) e o da recusa (`CUSTO_EM_DOBRO` só com o produto do cadastro numa conta de insumo, em
`oraculoRecusa`).

## 44. Conserto da revisão da Fase 3, rodada 2 — `EventService`, `HealthService`, `AuditService`, `ImportService`, `Timeline`, `ReproductionService`, `InventoryService`, `AnimalService`, `WeightService`, `TestRunner`, `Weights`, `Reproduction`, `Dashboard`, `Health`, `Pastures`, `Components`, `Events`

O que a rodada 2 da revisão da Fase 3 mudou nos contratos das seções 11, 14, 15, 18, 38 a 40 e 43 (os testes, um por achado e
por caminho, estão em `tests/revisao2.fase3.motor.test.js`, `tests/revisao2.fase3.zootecnia.test.js` e
`tests/ui/revisao2.fase3.test.js`; o teste aleatório confere o mesmo pelos oráculos da seção 36).

**Dose por peso congelada na correção (`EventService`, `doseDoOriginal_`).** Na correção (e na correção do substituto) da
SANIDADE com o mesmo produto (ou o mesmo nome livre), o modo `POR_PESO`, a mesma `dose_referencia` e a mesma data, a linha sem
dose usa a `SANIDADE.dose` gravada do animal no original (03b: a dose é imutável; o operador confirmou a proposta pelo peso
daquele dia): a pesagem lançada depois, o peso de referência e a validade do peso mudados depois não refazem a dose, a saída nem o
custo. Mudar a dose por kg, a data ou o produto, ou incluir o animal, refaz pelo peso na data. `impactos.sanidade.animais[]`
traz `dose_do_original`; a revisão diz "a dose gravada no original". A prévia da correção (`Events`) continua mandando a dose
vazia: a decisão é do servidor.

**Contagem do estoque (`EventService.contagemPosterior_`, `HealthService.contagensDoProduto`, `contagemAfetada`).** O acerto
pela contagem (ESTOQUE/AJUSTE, `motivo_ajuste = CONTAGEM`) vale como o saldo no fim do dia contado (03a, MOVIMENTOS_ESTOQUE;
desenho-base 4.3: "na data D" é o fim do dia D). O comando que muda o saldo do fim do dia de uma contagem vigente do produto (a
aplicação retroativa, a entrada retroativa, a perda ou a contagem anteriores, o estorno e a correção que mudam a quantidade de um
movimento até aquele dia) é recusado: CONFLICT `CONTAGEM_POSTERIOR` no campo `product_id`, com o saldo antes e depois e a
contagem em `conflito`; o caminho é estornar a contagem, gravar o lançamento e contar de novo. A contagem anulada pelo próprio
comando não conta. Vale no registro, na simulação, na correção, no estorno e na importação (a linha fica com o motivo).
A verificação confere, em COPIAS (`fonte: false`: não é dado apagado à mão, não bloqueia o reparo das outras projeções), que o
saldo dos movimentos vigentes no fim do dia contado é o `saldo_contado` do payload, com o `resolver` (estornar a contagem e
contar de novo) e a chave com o saldo calculado (a trava recusa também o que piora); o desfazer de uma importação que mudaria
esse saldo é recusado pela trava. O coletor de achados aceita `fonte: false` para uma checagem de FONTE_QUEBRADA.

**Entrada de estoque com o movimento congelado (`com_movimento`).** O payload da ESTOQUE/ENTRADA grava `com_movimento`
(true/false: o movimento de ENTRADA gravado ou não, pelo controle de estoque do dia ou pelo do original na correção).
`entradaDoOriginal_` e `HealthService.compraSemMovimento` usam esse valor (sem ele, a entrada anterior ao campo, pela linha). A
verificação acusa em COPIAS a entrada com `com_movimento = true` sem o movimento (apagado à mão: o produto entra na quarentena da
seção 43) e a com `false` com movimento.

**Importação de sanidade com a quantidade do frasco (`ImportService`).** Com a coluna "Quantidade que saiu do frasco" e uma linha
DUPLICADA no lançamento, as demais ficam ERRO com `QUANTIDADE_EM_PARTE` (campo `quantidade_total`): a quantidade é do lançamento
inteiro (07, seção 5: nunca em dobro). Sem a quantidade, as outras entram com as doses delas (seção 42).

**Na data D (`Timeline.criaAoPeEm(f, filhos, data)`, `Timeline.brincoEm(f, id, data)`).** `reproducao.matrizes` em qualquer data
calcula `cria_ao_pe` (e o resumo) pela regra da projeção só com os fatos até D: a cria presente no fim de D, sem desmama até D,
nascida na fazenda ou que entrou abaixo da idade de desmama. `inventario.elegiveis` devolve o brinco em uso no fim de D (a
sequência de identificações até D; sem nenhuma, o do cadastro) e `brinco_hoje`.

**Agenda sanitária (`HealthService`).** O contexto dá a cada protocolo `inicio_vigencia`: o cadastro (`created_at`) ou, se antes,
a primeira aplicação vigente que o cumpre (o protocolo já praticado e cadastrado depois). Numa data D, só os protocolos com
`inicio_vigencia ≤ D` geram pendência e cobertura (05, RN-058: "o protocolo está ativo"). O vencimento não muda: o INTERVALO_DIAS
nunca aplicado e a UNICA seguem o do animal (03a, seção 4.9: "o dia em que se tornou elegível"), também no dia do cadastro do
protocolo. A tela da agenda numa data passada diz que os protocolos são os ativos hoje que já valiam naquela data.

**Peso (`AnimalService.pesoVigente`, `InventoryService.compor`, `WeightService`).** A última pesagem por ESTIMATIVA_VISUAL dentro da
validade dá `situacao: 'ESTIMATIVA_VISUAL'`, `estimado: true` (o peso vale para a UA e o peso vivo, rotulado; P10). A composição
tem a parte `estimativa_visual` da UA, conta-a em `pct_estimado` e no rótulo. A média do lote (MEDIA_LOTE) é peso de balança
do lote: fica "pesada". `resultadoDoEvento` (o modo curral) dá o GMD do intervalo da ficha que termina na pesagem (contra a
individual anterior, com a estimada ou a média do lote no meio fora), ou vazio com o porquê verdadeiro (a própria estimada,
outra individual depois dela no mesmo dia, as anteriores todas estimadas, a primeira); `anterior` traz `metodo` e `estimado`.
Em `peso.desempenho`, as pesagens e o GMD de lote contam só os animais do filtro (pasto e categoria na data da pesagem, sexo e
raça); o lançamento sem nenhum deles sai da lista.

**Desmama (`EventService.itemDesmama_`).** A cria que o original da correção já desmamava continua aceita depois de mudar
`idade_desmama_padrao_meses`; a regra do parâmetro vale para o bezerro novo no lançamento.

**Produto do cadastro sem custo por unidade.** `impactos.estoque.produto_sem_custo` na entrada; a revisão da entrada e a da
aplicação (`Components`) dizem que o que foi pago nunca vira custo e mandam preencher o custo no cadastro (03a, seção 4.6:
vazio = consumo sem custo; desenho-base 16.9).

**Aceitação (`TestRunner`).** O cenário ESTOQUE estorna a contagem antes da vacinação anterior a ela (a recusa
`CONTAGEM_POSTERIOR` primeiro); o cenário SANIDADE (058-4.7) lança a primeira aplicação do protocolo em D0+41 (o protocolo já
praticado), para a agenda das datas passadas contar com ele.

**Telas.**
- Curral e tronco (`Weights`, `Reproduction`): com data diferente de hoje, o animal é achado pelo brinco daquele dia na posição do
  servidor (`inventario.elegiveis` `{tipo: 'PESAGEM' | 'REPRODUCAO', data}`; o tronco também, com a nota `[data-tronco-posicao]`);
  o número que ninguém tinha no dia nunca vai para a dona de hoje que estava no rebanho com outro brinco; a conferência mostra
  "0457 em dd/mm/aaaa (hoje 1457)"; "Corrigir o brinco" usa a mesma resolução, a presença e o pasto da data. O animal sem
  brinco é achado pelo código interno (A-000004, ou 000004 com seis algarismos) e por "Pesar este". O tronco não mostra a
  situação reprodutiva de hoje com data passada.
- "Desfazer o último" tira a última linha não enviada (também a com aviso): a de bloco com aviso desfaz o bloco (as outras voltam
  à fila); a mensagem diz se a última foi gravada ou espera a confirmação. "Está certo" sem bloco devolve a linha à fila. O aviso
  geral do lançamento (sem animal) tem um "Está certo (todo o lançamento)" na área de status (`[data-aceitar-geral]`); o da
  linha, o dela. O status conta as linhas "para conferir" e as pendentes.
- A linha gravada do curral rotula o ganho "contra peso estimado" e mostra o porquê do GMD vazio (`[data-gmd-explicacao]`).
- Início (`Dashboard`): as telas sob demanda `Weights` e `Reproduction` vêm em segundo plano quando a Início abre (com sinal); a
  falha aparece na Início (`[data-pre-carga]`), sem erro no console.
- Revisão da sanidade: "a dose gravada no original" ou "pelo peso na data". Reprodução: a tabela dos indicadores por categoria
  rotula "(parcial)" na parição, na natalidade e na desmama. Pastos: a parte "Estimativa visual (estimado)" da UA.

**Teste aleatório (seção 36).** Oráculos novos em `tests/apoio-fuzz.js`: a dose por peso congelada na correção (`doseCongelada`)
e, na correção tardia, a dose de cada animal e a saída iguais às do original, com o preparo "pesagem lançada depois da aplicação
por peso"; a cria ao pé de cada fêmea em `reproducao.matrizes` hoje e numa data passada, pelo modelo das linhas cruas, e o resumo;
o GMD da resposta do registro igual ao do intervalo do modelo que termina na pesagem (`intervalosModelo`); a agenda com o
`inicio_vigencia` do protocolo.


## 45. Conserto da revisão da Fase 3, rodada 3 — `EventService`, `HealthService`, `AuditService`, `Timeline`, `ReproductionService`, `InventoryService`, `WeightService`, `ImportService`, `Weights`, `Reproduction`, `Components`

O que a rodada 3 da revisão da Fase 3 mudou nos contratos das seções 11, 14, 38 a 40, 43 e 44 (os testes, um por achado e por
caminho, estão em `tests/revisao3.fase3.motor.test.js`, `tests/revisao3.fase3.zootecnia.test.js` e
`tests/ui/revisao3.fase3.test.js`; o teste aleatório confere o mesmo pelos oráculos da seção 36).

**Carência padrão do produto (`EventService.cabecalhoSanidade_`).** Sem `periodo_carencia_dias` informado, a aplicação com produto
do cadastro usa `PRODUTOS.carencia_padrao_dias` (05, seção 4.8: "os dias informados no produto ou na aplicação"; 03b,
SANIDADE.periodo_carencia_dias: proposta pelo produto). Vale no formulário, na API, na correção e na importação (o modelo padrão
sem a coluna "Carência (dias)"); o 0 informado é "sem carência"; o nome livre (sem cadastro) e o registro de doença não têm
padrão. A revisão (`impactos.sanidade.carencia_dias`, `fim_carencia`) mostra a carência que será gravada, e a venda para abate
dentro dela é a de sempre (`CARENCIA_ATIVA`).

**Contagem do estoque na ordem do dia (`HealthService.saldoNaPosicao`, `contagemAfetada(contagens, antes, depois, ordem)`).** O
acerto pela contagem vale como o saldo na posição dela dentro do dia (11, riscos e premissas: "eventos têm data, não hora; a ordem
dentro do dia segue a ordem de registro"; desenho-base 16.1: o substituto fica na posição do original): os movimentos dos dias
anteriores e os do mesmo dia até a contagem, por (posição na cadeia de substituição, `event_seq`). O movimento do mesmo dia gravado
depois dela (a vacinação da tarde, a perda, a compra que chegou) fica depois e é aceito; a correção de um movimento do mesmo dia
gravado antes dela continua `CONTAGEM_POSTERIOR`. A mesma posição vale no cálculo do acerto (a correção da contagem conta só o
que estava antes do original), no registro, na simulação, na correção, no estorno, na importação e na verificação (COPIAS,
`AuditService.ordemDoEvento_`: pela linha do tempo, ou pela cadeia de `reversal_of_event_id`).

**Revisão do que o servidor grava.** `impactos.estoque.fora_do_estoque` (texto; null quando a entrada entra no saldo): a entrada sem
movimento — o produto que não controla estoque, ou a correção de uma compra gravada sem movimento (`com_movimento = false`) com o
controle ligado depois, que continua fora do saldo e cujo caminho é o acerto pela contagem. `impactos.sanidade.consumo.
porque_sem_custo`: na correção de uma aplicação gravada sem custo, a correção mantém o custo daquele dia (03a,
MOVIMENTOS_ESTOQUE.custo_unitario congelado), e preencher o cadastro depois vale para as aplicações novas. A revisão (`Components`)
mostra esses textos, não o controle nem o custo de hoje.

**Na data D.** `Timeline.brincoEm`: o número corrigido por AJUSTE_INVENTARIO/IDENTIFICACAO_INCORRETA vale desde o início do período
do número errado (desenho-base 16.2: o errado nunca esteve na orelha); a troca física depois continua com a data dela.
`inventario.elegiveis` traz, por animal, `categoria` (o nome na data) e `ultimo_peso: {kg, data, estimado}` (a última pesagem até a
data, qualquer método; null sem nenhuma), para a conferência do curral e do tronco com data passada.

**Ficha e lista de Fêmeas com a mesma conta.** As próximas doses da ficha (`HealthService.blocoFicha`) usam a entrada no rebanho da
linha do tempo (`no_rebanho_desde`), a mesma da agenda e dos alertas. Os partos de `reproducao.matrizes` (hoje e na data, e a
aptidão nas matrizes ativas) são `ReproductionService.contarPartos` (o maior entre `partos_previos` e os registrados antes da
entrada, mais os de depois), a conta da ficha. O filtro por situação da lista põe a fêmea apta com NAO_APTA gravado em
SEM_INFORMACAO (03a, seção 4.3.3; DL-05), e a tela a mostra como "Sem histórico reprodutivo".

**Integridade.** Na checagem da DESMAMA (COPIAS), a mãe do bezerro vem da reconstrução (a criação e as correções de cadastro
vigentes), não da célula de projeção `ANIMAIS.mae_id`: a projeção mexida à mão é achado de PROJECAO, reparável.

**Recusas que levam à solução.** A morte (ou a venda) retroativa da mãe que o servidor pôs na desmama (a linha MATRIZ) é recusada
com o caminho que funciona: estornar a desmama, gravar o lançamento e desmamar de novo (corrigir a desmama a poria de novo como
mãe).

**Fuso da fazenda.** O dia do cadastro do protocolo (`inicio_vigencia`) e o dia do envio na mensagem de arquivo repetido da
importação são a data do `created_at` no fuso da fazenda (`Utils.hoje(created_at, fuso)`), não a data UTC.

**Peso.** `resultadoDoEvento` traz `gmd_intervalo: {de, peso_de_kg, ganho_kg, dias} | null`, o intervalo do GMD (que pode começar
antes da pesagem anterior mostrada). `peso.desempenho` dá a cada pasto `rotulo` único (o nome; repetido, com a propriedade e, se
ainda repetir, a identificação), e o gráfico e a tabela usam o rótulo. O aviso de lotação acima da capacidade diz de onde vem a
parte estimada da UA pelo rótulo da composição (`ua.rotulo`).

**Telas.**
- Curral e tronco (`Weights`, `Reproduction`): "Mudar data, método ou pasto/estação" é refeito a cada desenho e some quando há
  bloco GRAVADO, ENVIANDO ou SEM_SINAL; cada bloco guarda o cabeçalho de quando foi criado (`b.campos`, no rascunho com a chave) e
  sai sempre com ele. A recusa que não é falta de sinal (IDEMPOTENCY_MISMATCH, DENIED, NOT_FOUND, INTERNAL…) solta o bloco: as
  linhas viram pendência com o motivo (com "Tirar"), a mensagem do servidor vai à área de status, e nada diz "sem sinal".
  **Mudado na seção 48:** só IDEMPOTENCY_MISMATCH solta o bloco (só com "Tirar": a chave já está gravada); as demais deixam o
  bloco com a chave, sem confirmação, e a mensagem do servidor na área de status (`[data-recusa-incerta]`).
- Com data passada e sem a posição do servidor (carregando ou sem sinal), o brinco não é resolvido pela posição de hoje: a linha
  fica pendente (`data-conferencia="SEM_POSICAO"`), a nota oferece "Tentar de novo" (`[data-posicao-tentar]`), e com a posição na
  mão as linhas que esperavam são conferidas pela data. A data sem posição por motivo do servidor (antes do marco zero, sem marco
  zero) não espera: o brinco é conferido pela lista de hoje e o servidor decide a data na gravação (a recusa geral da seção 43).
  A conferência descreve o animal pelo dia (categoria, pasto e último peso da posição); o tronco só mostra a situação reprodutiva
  no diagnóstico de hoje.
- O código interno acha só o animal sem brinco na data, escrito inteiro (A-000004 ou 000004); o código de um animal com brinco
  fica "não encontrado", com o brinco dele na mensagem.
- O botão "Prenhe" grava prenhe; do campo, só a idade da gestação ("p90") vai junto.
- A linha gravada do curral escreve o GMD com o intervalo dele quando não começa na pesagem anterior ("ganho médio diário de X
  kg/dia desde dd/mm/aaaa (+G kg em N dias)") e mostra o porquê do GMD vazio sempre que há anterior (`[data-gmd-explicacao]`).
- Desempenho: "Comparar a curva" acha a vaca pelo brinco inteiro (as crias sem brinco só quando não há brinco exato).
- Indicadores da estação: a lista diz "(parcial)" na natalidade, na desmama e na mortalidade até a desmama, com o motivo do
  servidor (prenhe ainda sem parto, crias ainda ao pé).

**Teste aleatório (seção 36).** Oráculos novos em `tests/apoio-fuzz.js`: a carência padrão do produto (no efeito da SANIDADE e na
importação), a contagem pela posição no dia (e a interação "movimento do mesmo dia depois da contagem", com o preparo da
contagem), o intervalo do GMD da resposta da pesagem (de, peso, ganho e dias do intervalo do modelo; GMD = ganho ÷ dias), a ficha
igual à agenda nas próximas doses, os partos da lista de Fêmeas iguais aos da ficha, o rótulo único dos pastos no desempenho, o
último peso na data em `inventario.elegiveis` e o dia do cadastro do protocolo no fuso da fazenda; a interação "aplicação sem os
dias de carência, com a carência do cadastro" (com o preparo que põe a carência no produto). As sementes fixas são 23 (entrou a 29:
com as interações novas no sorteio, nenhuma das 22 chegava à correção tardia com o cadastro mudado) e exigem também a ficha ×
agenda, os partos da lista × ficha, o último peso na data e o GMD da resposta conferidos. `FUZZ_COBERTURA=1` imprime
`F.COBERTURA` no fim da leva.

## 46. Viagem no tempo: o estado em D (conserto da Fase 3 pela garantia, etapa 1) — `Timeline` (`fonteAte`, `retratoEm`, `periodosDeBrinco`), `AnimalService` (`retratoEm`, `ficha`), `InventoryService`, `PastureService`, `HealthService`, `ReproductionService`, `WeightService`, `ImportService`; `tests/apoio-fuzz.js` (`oraculoTempo`)

As três rodadas de revisão da Fase 3 repetiram a classe "número ou estado pedido numa data passada calculado com o dado de
hoje", consertada caso a caso. Esta seção troca o caso a caso por uma propriedade, um ponto único de leitura do estado em D e um
oráculo do teste aleatório que confere a propriedade em todas as consultas com data depois de cada comando (seção 36). Os testes
fixos estão em `tests/tempo.regressoes.test.js`.

**A propriedade.** A resposta de uma consulta numa data D (o fim do dia D: desenho-base 4.3) é função só de:
1. os **fatos até D**: os eventos com data até D, cada um com a situação dele (vigente, estornado, de importação em curso); a
   correção de cadastro e a do brinco lançado errado, em qualquer data (valem para todo o histórico: 04, seção 4.4; desenho-base
   16.2); o vínculo de mãe das crias nascidas até D (a fêmea parida e a cria ao pé em D: 05, seção 4.9); os atributos de cadastro
   (nome, raça);
2. os **cadastros e parâmetros que o desenho manda ler como estão hoje** (a última coluna da tabela abaixo).

Daí: (b1) acrescentar um fato com data depois de D — de qualquer tipo, também o estorno e a correção de um fato posterior a D —
não muda a resposta de D; (b2) mudar um cadastro ou parâmetro que não vale para o passado não muda a resposta de D; um fato
retroativo (com data até D) muda só o que ele alcança (a linha de cada outro animal fica igual) e, desfeito, a resposta volta;
a resposta não depende da data de hoje (a mesma consulta com o relógio adiantado é igual); e em D = hoje a consulta sem a data
é igual à consulta com a data.

**O ponto único do estado em D.**

| Função | Contrato |
| --- | --- |
| `Timeline.fonteAte(f, data)` | A fonte restrita aos fatos até o fim do dia D: as linhas de evento (`linhas`, `todasAsLinhas`), as pesagens, os registros reprodutivos, as identificações, os ajustes (a reclassificação e os demais) e as alocações de aquisição com data até D; a correção de cadastro e a do brinco lançado errado ficam em qualquer data. O resto (os eventos, a ordem do dia, os cadastros, os parâmetros) é o da fonte. Herda a fonte inteira (`Object.create`, também a do lançamento em análise no motor), `g.base_` aponta para ela e `g.ate` = D; memorizada por fonte e data |
| `Timeline.retratoEm(f, id, data, filhos)` | O animal no fim do dia D: a projeção de ANIMAIS pelo MESMO projetor do estado de hoje (`projetarAnimal`) sobre `fonteAte`, com o brinco em uso em D (a regra de `brincoEm`) e a cria ao pé em D (`criaAoPeEm`, `filhos` = os `animal_id` das crias). Situação, pasto, saída, peso, situação reprodutiva, marcas, castração e reclassificação são as daquele dia; os atributos de criação e as correções de cadastro valem para todo o histórico. Sem `custo_aquisicao`/`custo_aquisicao_origem` (03a, DL-08: o da permanência atual; as consultas numa data não leem o financeiro). null quando o animal ainda não tinha linha até D (nem no histórico anterior ao marco zero); o EXTERNO como está |
| `Timeline.periodosDeBrinco(f, id)` | Os períodos de uso dos números de brinco do animal, `[{codigo, codigo_norm, inicio, fim}]` (fim exclusivo: o início do seguinte ou a retirada; null = em uso), pela mesma sequência de `brincoEm` (`sequenciaDeBrinco_`): o número corrigido por IDENTIFICACAO_INCORRETA vale desde o início do errado, e o errado não tem período. O dono de um número numa data passada sai daqui na importação (abaixo) e é o mesmo animal que a posição daquela data dá ao número |
| `AnimalService.retratoEm(L, a, data)` | O retrato memorizado no leitor (`L.memo`). Em D = hoje, a projeção gravada (nenhum fato tem data depois de hoje): o atalho poupa o projetor nas consultas do dia, e o teste aleatório confere a igualdade a cada passo que grava (`TEMPO:RETRATO_DE_HOJE`: todo campo projetado de todo animal, menos o custo de aquisição) e a mesma consulta pelos dois caminhos (o relógio adiantado) |

Regra para quem escreve consulta numa data: a lista ou a conta descreve o animal pelo retrato em D — brinco, pasto, situação,
saída, peso, situação reprodutiva, marcas, castração, reclassificação e cria ao pé daquele dia —, nunca pela projeção de hoje.
`InventoryService.presentes(L, data)` e `presentesNoDia(L, data)` entregam os dois: `animal` (o retrato em D, calculado na
primeira leitura e guardado no item) e `registro` (a projeção de hoje, para o que a consulta mostra como "hoje", como o
`brinco_hoje`). Quem só conta cabeças, sexo, categoria e peso em D — a posição, os cartões dos pastos, a série mensal da visão
geral, os grupos do desempenho, as contas da agenda — lê `registro` (`semData_`: o sexo e o código não mudam com a data; a
categoria e o peso em D saem da linha do tempo, `AnimalService.categoriaEm` e `pesoVigente`) e não paga o retrato; quem mostra o
animal daquele dia (o brinco, a situação, a cria ao pé) lê `animal`. Na base de demonstração (304 cabeças), a visão geral e a
posição numa data não calculam nenhum retrato; os elegíveis de 15/06/2025 calculam 294, um por animal da lista.

**Inventário: rotas de consulta e cálculos do servidor com data.** As 31 rotas CONSULTA de `Api.rotas()` (29 quando esta seção
foi escrita; `animal.resolver` entrou com a seção 47 e `financeiro.vencimentos` com a seção 51); `evento.simular` está na linha
dos comandos; `financeiro.vencimentos` não lê fato nem cadastro (só soma o intervalo à data pedida) e fica fora da tabela; as
que não aparecem (`anexo.obter`, `auditoria.listar`, `importacao.listar`, `importacao.obter`, `importacao.previa`, `importacao.linhas`,
`importacao.modelo`, `importacao.relatorio`, `importacao.reconciliacao`, `operacao.status`, `sistema.*`) mostram registros como
estão, sem cálculo numa data.

| Rota | Data | Em D (pelo ponto único) | Lido como está hoje, por desenho |
| --- | --- | --- | --- |
| `inventario.posicao` | `data` (padrão hoje) | presença, pasto, situação, categoria (a regra sobre o animal em D: idade, sexo, castração e reclassificação daquele dia), peso vigente (a última pesagem até D, com a validade), UA; os filtros de pasto, sexo e categoria em D | regras e nomes de CATEGORIAS (desenho-base 4.3: "com as regras atuais"), pastos e propriedades, `ua_peso_kg`, `peso_validade_dias` |
| `inventario.elegiveis` | `tipo`, `data` | quem podia receber o fato em D (no fim do dia ou no dia, RN-017), com o brinco, o pasto, a categoria e o último peso de D | `brinco_hoje` (o número de hoje: o curral mostra a troca) |
| `pasto.listar` | `data` | cabeças, UA, UA/ha e ocupação em D; o pasto desativado depois que tinha animal em D continua na lista (02, política `escrita`) | área, capacidade, situação e nome do pasto |
| `pasto.painel` | `data`, `periodo_inicio`, `periodo_fim` | os animais em D (retrato), o "desde quando", o peso médio; os dias de permanência do período, com o animal no fim do período | o cadastro do pasto |
| `sanidade.agenda` | `data` (e o período dos custos) | as pendências (aplicações até D, entrada no rebanho), a carência em D (com o brinco de D), a cobertura das campanhas, os custos do período (congelados na aplicação) | as regras dos protocolos que já valiam em D (RN-058: o cadastrado depois de D não conta; `inicio_vigencia` = o dia do cadastro no fuso da fazenda ou a primeira aplicação, o que vier antes; 03a, seção 4.9), os nomes dos produtos, o plano de contas, `agenda_*` |
| `reproducao.indicadores` | `data`, `estacao_id`, `ano` | os registros até D, as matrizes em D; sem estação pedida, a mais recente iniciada até D com registro reprodutivo até D | as estações (03a, seção 4.10), as categorias, os parâmetros reprodutivos (03a, seção 4.12) |
| `reproducao.matrizes` | `data`, `estacao_id`, filtros | as fêmeas em D com o brinco, a situação, a cria ao pé, os partos e a aptidão de D; com estação, só as expostas até D | as estações, os parâmetros |
| `peso.desempenho` | `de`, `ate`, filtros | as pesagens até `ate`; cada linha de animal com o brinco, a situação e o pasto em `ate`; o pasto e a categoria do filtro na data de cada pesagem e no fim | `curvas` (a curva da vida de cada animal pedido, a mesma da ficha, com o ponto de hoje da projeção: 07, seção 8.1), as categorias, os pastos, os parâmetros do GMD |
| `dashboard.obter` | `data_inicio`, `data_fim` | a posição em `data_fim`, o movimento, as vendas e as séries do período | `titulos` (em aberto hoje, com a etiqueta), `pendencias` de cadastro, `geradoEm` |
| `evento.listar` | `de`, `ate` | os lançamentos do período com a situação de cada um | — (o estorno de um fato até D é fato retroativo: tira o fato) |
| `animal.ficha` | a data de referência: hoje no rebanho, a da saída para quem saiu | idade, categoria, peso, situação reprodutiva, cria ao pé, aptidão e carência no retrato da data de referência | as listas (eventos, partos e crias, bezerros, genealogia, anexos, financeiro, registros como touro) e a localização; a volta ao rebanho leva a ficha para hoje |
| `animal.listar` (lista leve), `evento.obter`, `alerta.listar` | — | — | hoje: a projeção gravada; o brinco do rótulo do evento é o de hoje; os alertas são de hoje |
| Importação (`importacao.validarBloco` e `importarBloco`) | a data da linha (manejo e eventos) ou o marco zero (a mãe e o pai do rebanho inicial) | o animal do texto pelo resolvedor único na data (`Identificacao`, seção 47), sobre os períodos de `Timeline.periodosDeBrinco` | — |
| `animal.resolver` (seção 47) | `data` (padrão hoje), `textos`, `ids`, `tipo`, `sexo` | o animal de cada texto em D (o número em uso em D; nunca o de hoje) e a descrição dele em D (`Identificacao.descrever`, a mesma de `inventario.elegiveis`) | `brinco_hoje`, `situacao_hoje` e, na recusa do número sem dono em D, "hoje ele é de…" (a explicação; o animal não é achado por ele) |
| Comandos (`evento.*`) | `event_date` | a validação na linha do tempo do fato (seção 13) | a data de hoje só para recusar a data futura |

Os cálculos do servidor que essas rotas usam recebem a data e leem os fatos até ela: `Timeline.situacaoEm`, `presentesEm`,
`pastoAntesDaSaida`, `diasPermanencia`, `brincoEm`, `criaAoPeEm`, `retratoEm`; `AnimalService.categoriaEm`, `pesoVigente`,
`retratoEm`; `HealthService.carenciaEm`, `agendaEm`; `ReproductionService` (`matrizesEm_`, `indicadoresDaEstacao_`,
`indicadoresAnuais_`, `previsaoParto`); `WeightService.desempenhoAnimal` (com `de`/`ate`). Os cadastros que não valem para o
passado e não mudam nenhuma resposta numa data (b2): o custo, a categoria, o fator, a unidade, o controle de estoque, a carência
padrão e a situação do produto; o protocolo cadastrado depois de D; parceiros, listas, propriedades novas, animais de referência;
os parâmetros que só valem para os comandos (`avisos_politica`, `fin_bloqueio_ate`, `brinco_*`, `arroba_kg`,
`rendimento_carcaca_padrao_pct`, `importacao_lote_linhas`, `propriedade_padrao_id`...); e a desativação da categoria alvo de uma
reclassificação manual que valia em D (02, política `escrita`: a manual continua; a automática segue a regra de hoje).

**O que mudou para cumprir a propriedade** (cada item com o teste fixo em `tests/tempo.regressoes.test.js`, que falha com o
`src/` de antes):
- O brinco de D em toda lista de uma data: painel e dias de permanência do pasto, agenda (pendências e carência), fêmeas e
  linhas do desempenho (antes, o número de hoje: a troca depois de D mudava a lista de D). `presentes`/`presentesNoDia` com
  `animal` = retrato; `inventario.elegiveis` sem o caminho duplo (`data === hoje ? projeção : brincoEm`).
- As linhas de `peso.desempenho` com a situação e o pasto em `ate` (antes, os de hoje: a venda depois do período mudava a tabela).
- `reproducao.indicadores`: a estação padrão só pelos registros até D; `reproducao.matrizes` com estação: só as expostas até D
  (antes, a exposição gravada depois de D mudava a estação e a lista de D).
- `pasto.listar` com o pasto desativado que tinha animal em D (antes, sumia da lista da data e as cabeças não fechavam).
- A ficha de quem saiu: a carência, a aptidão, a situação e a cria ao pé no dia da saída (antes, as de hoje: a desmama da cria
  depois da venda mudava a ficha da vaca vendida).
- A importação (manejo, eventos e a mãe e o pai do rebanho inicial) acha o dono do número na data pelos períodos de
  `Timeline.periodosDeBrinco`, o mesmo animal que a posição daquela data (antes, pelos períodos gravados de IDENTIFICACOES: o
  número corrigido por IDENTIFICACAO_INCORRETA só valia da data da correção, e o errado ainda achava o animal). A validação da
  importação de ANIMAIS lê EVENTOS com acesso cru.

**O oráculo (seção 36, `tests/apoio-fuzz.js`, `oraculoTempo`).** Num passo sorteado por um gerador à parte (as sequências das
sementes não mudam; `cmd.tempo` = {D, avanco}, gravado na sequência para repetir e encolher), tira o retrato da bateria de
consultas em D — `inventario.posicao` (inteira, por sexo, por pasto, por categoria e de cada animal da amostra),
`inventario.elegiveis` (TRANSFERENCIA, PESAGEM, NASCIMENTO), `pasto.listar` (todos e a lista padrão), `pasto.painel` com a
permanência dos 60 dias até D, `sanidade.agenda`, `reproducao.indicadores` (padrão, por estação e do ano),
`reproducao.matrizes` (todas e de uma estação), `peso.desempenho` (desde o marco zero, 120 dias, por pasto e por categoria),
`dashboard.obter` (inteira e por pasto), `evento.listar` e a ficha de quem saiu (na data da saída) — em UNIDADES (a consulta
inteira ou a linha de um animal), cada uma com a impressão digital do que pode ler pelas regras acima (os fatos do rebanho ou do
animal até D, com as crias, e os cadastros do grupo). Depois de cada passo que grava, compara as unidades cuja impressão não
mudou (`TEMPO:<grupo>`): o fato depois de D e o cadastro que não vale para o passado não mudam nada; o fato retroativo muda só as
unidades que alcança. No próprio passo do retrato: a mesma bateria com o relógio adiantado 1, 31, 200 ou 400 dias
(`TEMPO:RELOGIO:<grupo>`), em D = hoje a bateria sem a data (`TEMPO:PADRAO:<grupo>`), a lista de pastos com todo pasto que tinha animal em D
(`TEMPO:PASTO_SUMIU`), a ficha de hoje igual à posição, à lista de fêmeas e à agenda de hoje, e a ficha de quem saiu igual aos
elegíveis do dia da saída (`TEMPO:FICHA_X_DATA`); depois de desativar uma categoria, a reclassificação manual da data continua
(`TEMPO:CATEGORIA_DESATIVADA`); e, a cada passo que grava, o retrato de hoje = a projeção (`TEMPO:RETRATO_DE_HOJE`). A data D é
sorteada perto dos fatos (45%: a data de um evento, ±1 dia), no intervalo do marco zero a hoje (35%), hoje (12%), o marco zero
(4%) e antes dele (4%). `FUZZ_COBERTURA=1` imprime os contadores "viagem no tempo: …", e as sementes fixas exigem os principais.

**O estorno imediato e a política do estoque (seção 36).** A leva final desta etapa achou uma recusa que o oráculo do estorno
imediato não previa e que o desenho manda: o consumo acima do estoque aceito com a política AVISA, a política de
ESTOQUE_INSUFICIENTE mudada para BLOQUEIA, a entrada do produto registrada e estornada logo em seguida — sem a entrada, o
estoque volta a ficar abaixo de zero, mais baixo que agora, e o estorno é recusado (RN-057 com a política, seção 39). O oráculo
aceita essa recusa só quando o modelo a confirma (`estornoBloqueadoPeloEstoque`: a recusa traz só ESTOQUE_INSUFICIENTE, a
política é BLOQUEIA e o menor saldo de algum produto controlado sem os movimentos do lançamento fica negativo e abaixo do de
agora); a sequência mínima está no arquivo de regressão desta etapa.

## 47. Resolvedor único da posição na data (conserto da Fase 3 pela garantia, etapa 2) — `Identificacao`, `Timeline` (`brincosLancadosErrado`), `InventoryService` (`inventario.elegiveis`), `ImportService`, `Api` (`animal.resolver`), `JavaScript` (`Store.resolver`, `Store.buscar`, `Store.doEstado`), `Components` (busca do topo, campo de animal, `Seletor`), `Weights` (curral, curva), `Reproduction` (tronco); `tests/resolvedor.unico.test.js`, `tests/ui/resolvedor.test.js`, `tests/apoio-fuzz.js` (`oraculoResolucao`, `oraculoResolucaoImportacao`)

As três rodadas de revisão da Fase 3 acharam de novo, a cada rodada, o brinco, o pasto, a categoria e o último peso de um animal
numa data passada resolvidos de jeitos diferentes no curral, no tronco, no seletor, na importação e na conferência (a consulta
que falhava sem sinal, o número lançado errado, o código interno parecido com brinco, o reuso). Esta seção troca o caso a caso
por UM resolvedor no servidor e faz todos os caminhos usarem só ele.

**A regra (`Identificacao.resolver(idx, f, texto, data)`).** O texto digitado numa data D vira o animal ou a recusa, nesta
ordem (a primeira que decide):
1. o número de brinco **em uso em D**, pelos períodos da regra única do brinco numa data (`Timeline.periodosDeBrinco`: o número
   corrigido por IDENTIFICACAO_INCORRETA vale desde o início do errado; o reaproveitado é de quem o tinha em D; o brinco do
   cadastro sem identificação gravada vale em qualquer data), comparado sem os zeros à esquerda quando
   `brinco_ignora_zeros_esquerda` = S (o exato desempata) → ACHADO (`como` BRINCO ou SEM_ZEROS); dois donos em D → VARIOS;
2. sem dono do número em D, o **código interno**: o inteiro (A-000004) identifica o animal, com ou sem brinco (`como` CODIGO);
   os atalhos (000004, A000004, A-4) só valem para o animal **sem brinco em D** — o do animal com brinco é recusado
   (CODIGO_DE_ANIMAL_COM_BRINCO: "000004 é o código interno de um animal com brinco (0457): digite o brinco dele.");
3. o número usado só **depois** de D: no histórico de antes do marco zero (o primeiro uso no marco zero ou antes dele), o animal
   que o recebeu primeiro (`como` HISTORICO: o histórico cita o animal pelo número que ele tinha no marco zero, 05, seção
   4.1); depois do marco zero, ANTES_DO_USO ("1457: em 10/11/2026 nenhum animal do rebanho tinha este brinco (hoje ele é de 1457,
   que naquele dia tinha o 0457).");
4. o número que **já tinha saído de uso** em D: SEM_USO, com de quem saiu e quando, ou de quem é hoje;
5. o número **lançado por engano** e corrigido (nunca esteve na orelha: desenho-base 16.2): LANCADO_ERRADO, com o número certo;
6. o **nome** de um animal de referência (EXTERNO), exato e sem acento: ACHADO (`como` NOME) ou VARIOS;
7. nada disso: NAO_ENCONTRADO.

Saída: `{situacao: ACHADO | VARIOS | RECUSADO, codigo, animal, candidatos, como, brinco, mensagem}` e os dados da recusa
(`animal`, `desde`, `ate`, `corrigido_para`, `dono_hoje`). O brinco de hoje nunca acha o animal de uma data passada; ele só
aparece na explicação ("hoje ele é de…"). A identidade não depende do caminho: o tipo do lançamento, o sexo e a presença não
entram na regra; eles dizem, no estado, por que o animal achado não serve.

**O índice (`Identificacao.indice(f, animais, {semZeros, marcoZero, pendentes})`).** Sobre uma fonte da linha do tempo: os
períodos de cada número (chave normalizada pela mesma `Utils.normalizarBrinco`), os números lançados errado
(`Timeline.brincosLancadosErrado`: [{codigo, inicio, corrigido_para}], da mesma cadeia de `sequenciaDeBrinco_`), os códigos e
os nomes dos animais de referência. ANULADO nunca entra; PENDENTE só no ensaio da importação (`pendentes`: os animais criados
pelas linhas anteriores do arquivo). `indiceDoLeitor(L)` = o índice da base de uma consulta, memorizado no leitor.

**O animal em D (`Identificacao.descrever(L, a, data, pastureId)` e `estadoEm(L, a, data, {tipo, sexo})`).** `descrever`: o
brinco em uso em D (o do retrato) e o de hoje, o sexo, o pasto, a categoria em D e a última pesagem até D (`{kg, data,
estimado}`) — a MESMA descrição das linhas de `inventario.elegiveis` (que passou a montar cada item por ela) e da conferência
do curral e do tronco. `estadoEm` acrescenta a situação em D (null antes de o animal entrar) e a de hoje, a presença em D pela
regra do tipo (`InventoryService.presentes` no movimento e na saída, `presentesNoDia` nos demais; null sem posição: antes do
marco zero ou sem ele, com `motivo_posicao`) e `inelegivel` (o porquê de não servir ao lançamento: "não estava no rebanho em
10/11/2026", "não é fêmea", "é animal de referência (de fora do rebanho)").

**A rota `animal.resolver` (CONSULTA, sem chave).** dados: `{data?, textos?: [texto], ids?: [animal_id], tipo?, sexo?}` (até 500
entre textos e ids; texto até 60 caracteres; `sexo` vem do filtro de elegíveis do tipo quando não informado). Resposta: `{data,
tipo, motivo, textos: [{texto, situacao, codigo, animal_id, candidatos, como, brinco, crias, mensagem}], animais: {id: estado}}`.
`crias` = as crias da fêmea achada sem brinco em D (o "crias da <brinco da mãe>" do seletor). Recusa: data inválida ou futura
e lista grande demais (VALIDATION). Leituras: as de `AnimalService.leituras()`, com acesso cru. No código: `Api` chama
`Identificacao.resolverRota(ctx, dados)`, que roda pela `UnitOfWork.read` a consulta que `Identificacao.consultaResolver(dados)`
monta (as leituras, o acesso cru e o tratador, que valida a data e o tamanho da lista).

**Os caminhos — todos pelo resolvedor.**

| Caminho | Como pergunta | O que faz com a resposta |
| --- | --- | --- |
| Curral (`Weights`, pesagem) | `Store.resolver([texto], data da sessão, {tipo: PESAGEM})` no Enter do brinco; o Enter do peso espera a resposta | ACHADO → a conferência com o estado do servidor (brinco, categoria, pasto e peso da data); fora do rebanho na data → não entra; VARIOS → escolher; RECUSADO → a linha pendente com a mensagem do servidor; **sem resposta → a linha pendente (`SEM_POSICAO`), nunca resolvida pela lista de hoje**: vai ao servidor no "Tentar de novo", no "Conferir os brincos pendentes no servidor" e na próxima conferência que o servidor responder. "Corrigir o brinco" e "Pesar este" (o item da posição da data, a mesma descrição) também |
| Tronco (`Reproduction`, diagnóstico) | o mesmo, com `{tipo: REPRODUCAO, sexo: F}` | a mesma fêmea; macho ou fora do rebanho → a linha pendente com o porquê; sem resposta → pendente. A nota da data (`[data-tronco-posicao]`) vem de um `animal.resolver` sem textos (a posição da data existe?) |
| Seletor (`Components`, busca e "Colar lista") | `Store.buscar(texto, data do lançamento, filtro, {tipo})` e `Store.resolver(lista, data, {tipo})` | o achado (e as crias sem brinco da fêmea achada) marcado pelo filtro de elegíveis; a recusa com a mensagem do servidor; o nome (que não é brinco) pela lista do aparelho só quando o servidor responde NAO_ENCONTRADO |
| Busca do topo, campo de animal dos formulários (mãe, pai, touro, volta ao rebanho), "Comparar a curva" | `Store.buscar` (hoje; o campo de animal na data do lançamento) | o mesmo |
| Importação (`ImportService`) | `Identificacao.indice` sobre o ensaio (`indiceDoEnsaio_`) ou sobre a base (`contextoValidacao_`, a mãe e o pai no marco zero) + `Identificacao.resolver` na data da linha | ACHADO → o animal da linha; a coluna do código interno continua sendo o código exato de qualquer animal (e o conflito com o brinco é recusado); na COMPRA, a coluna do brinco é o número que o animal comprado leva: o texto lido como código ou nome é um brinco novo; as recusas viram ANIMAL_NAO_ENCONTRADO com o porquê (o número sem uso na data, o lançado errado, o código de um animal com brinco), o touro e o pai também |
| Conferência e posição da data (`inventario.elegiveis`) | — | cada item é `Identificacao.descrever` (o curral e o tronco mostram a mesma descrição) |

O que ficou no aparelho e não é resolução: o filtro da lista do rebanho (`Animals`, a lista de hoje filtrada pelo que ela mostra)
e o casamento das recusas do servidor com as linhas do formulário pelo brinco que o próprio servidor devolve (`mapearErros`).
`Store.resolverBrinco` e os índices por brinco do aparelho saíram.

**Decisão: a ida ao servidor.** O desenho (08, seção 5; desenho-base, modo curral) resolve o brinco "no store, sem ida". Esta etapa
manda o contrário — o cliente nunca resolve brinco; sem sinal, a linha fica pendente para o servidor resolver — porque a
resolução no aparelho era a fonte das divergências (três rodadas). A ida custa uma consulta por brinco digitado (guardada por
versão dos dados, data e tipo: o mesmo brinco não vai duas vezes); sem sinal o curral e o tronco continuam aceitando o peso e o
resultado, em linha pendente.

**Os testes.** `tests/resolvedor.unico.test.js`: 19 casos difíceis (reuso antes e depois da troca e sem os zeros, o número antes
de ser dado e depois de sair, o lançado errado e o certo desde o início, o código inteiro e o atalho de um animal com brinco, o
brinco inexistente com cara de código, a cria sem brinco pelo atalho e pelo código inteiro, o animal fora do rebanho e de
volta, o número antes do nascimento e depois, o histórico de antes do marco zero, o número que nunca existiu) × os caminhos do
servidor (curral, tronco e seletor pela rota; a conferência pela posição da data, com a mesma descrição; a importação de
verdade, validada e importada): o mesmo animal ou a mesma recusa em todos. `tests/ui/resolvedor.test.js`: a mesma tabela digitada
no curral, no tronco e no seletor de um formulário. Com o `src/` de antes (commit `8dc5c35`), o arquivo do servidor falha (não
havia a rota), e só a importação, pelos mesmos 19 casos, diverge em 5: dava a pesagem do 1457 de 10/11 à vaca que só o recebeu
em 11/11 (o "primeiro dono" depois do marco zero); não achava a vaca pelo código inteiro nem a cria sem brinco pelo código
(inteiro ou atalho), que o curral achava; e achava a cria pelo 0901 antes de ela nascer (a recusa vinha da presença, não do
número).

**O oráculo (seção 36, `tests/apoio-fuzz.js`).** No passo sorteado do retrato de viagem no tempo (o mesmo gerador à parte: as
sequências das sementes não mudam), `oraculoResolucao` em D e hoje: os textos difíceis do modelo (todo número de brinco já
gravado, com e sem o zero à esquerda, o código inteiro e o atalho de cada animal, os nomes dos animais de referência e um
número que nunca existiu; até 160) pelos quatro caminhos da rota (curral, tronco, seletor, busca) dão a mesma resposta
(`RESOLVER:CAMINHOS`); cada número da posição da data é do animal que o resolvedor acha, descrito do mesmo jeito
(`RESOLVER:POSICAO`, `RESOLVER:CONFERENCIA`); o achado pelo número e no rebanho em D está na posição com esse número. Ao concluir
uma importação de manejo ou de saída, `oraculoResolucaoImportacao`: cada linha importada foi para o animal que o resolvedor acha
pelo mesmo texto na data da linha (`RESOLVER:IMPORTACAO`). Contadores: "resolvedor: textos conferidos em todos os caminhos",
"resolvedor: números da posição conferidos", "resolvedor: animais descritos igual na posição", "resolvedor: linhas importadas
no animal do resolvedor".

## 48. Fuzz de interface do curral e do tronco (conserto da Fase 3 pela garantia, etapa 3) — `Weights` (curral), `Reproduction` (tronco); `tests/ui/curral.fuzz.test.js`, `tests/ui/apoio-curral.js`, `tests/ui/curral.fuzz.regressoes.test.js`, `tests/ui/apoio.js` (`servidor`), `tests/ui/mock-gas.js`

As três rodadas de revisão da Fase 3 acharam defeito alto no cliente do curral e do tronco em todas (a tela de lote com fila no
aparelho, blocos idempotentes e rede caindo), consertado caso a caso. Esta etapa troca o caso a caso por um teste aleatório da
tela de verdade contra um modelo, que confere depois de cada ação as garantias abaixo, e conserta pela causa o que ele achou.

**As garantias da fila de lote** (curral e tronco; o oráculo confere cada uma):

| Garantia | O que vale | Como o código garante |
|---|---|---|
| Nada gravado duas vezes | cada linha digitada está em no máximo uma chave confirmada; nenhuma linha que pode estar gravada sai com outra chave | o bloco guarda chave, linhas e cabeçalho no rascunho antes de sair; só a recusa que prova que a chave não foi gravada solta o bloco (abaixo) |
| Nada perdido | toda linha digitada está na tela (e no rascunho do aparelho, o mesmo estado) até ser gravada, tirada pelo operador ou descartada no "Terminar" | o rascunho é gravado a cada mudança; recarregar, sair e voltar e o envio no ar não mexem na fila |
| O animal é o do texto na data da sessão | a linha guarda o texto digitado (`texto`) e a data em que o servidor o resolveu (`dataAnimal`); toda linha com animal tem o animal que o resolvedor único dá a esse texto na data da sessão | mudar a data da sessão confere de novo cada linha não gravada, pelo texto, na data nova (`sessaoMudou`: a linha fica pendente até a resposta); `naFila` nunca põe num bloco uma linha resolvida em outra data |
| Nenhum bloco preso | com o tempo passado (respostas entregues ou perdidas de vez), nada fica "enviando", e toda linha não gravada tem saída: "Enviar", "Está certo", corrigir ou tirar | `enviarTudo` escolhe o próximo bloco pronto a cada volta (o aviso aceito durante outro envio sai no mesmo envio); o "Enviar" conta as linhas do bloco com o aviso aceito; um envio de cada vez (a conferência dos blocos na volta à tela espera o envio no ar) |

**Recusas.** VALIDATION, NEEDS_CONFIRMATION e CONFLICT provam que a chave não está gravada (o servidor confere a chave antes de
validar; `UnitOfWork`, seção 10): aviso na linha ou no lançamento, recusa na linha (pendência) ou na área de status, como antes.
IDEMPOTENCY_MISMATCH prova que a chave ESTÁ gravada (com outro conteúdo): as linhas ficam pendência só com "Tirar" (`jaGravada`;
sem "Corrigir", que sairia com outra chave). As demais (INTERNAL, DENIED, NOT_FOUND) não provam nada — uma tentativa anterior
pode ter chegado, ou a falha pode ter vindo depois da gravação: o bloco fica SEM_SINAL com a chave e `b.recusa` (a mensagem do
servidor, em `[data-recusa-incerta]`, sem "Sem sinal"); o próximo envio usa a mesma chave. A recusa do servidor à conferência
(`operacao.status`) também fica em `b.recusa` (antes, no tronco, ia só ao console). **Decisão:** a seção 45 mandava soltar o
bloco em toda recusa que não fosse falta de sinal (para não travar a fila com IDEMPOTENCY_MISMATCH); o teste aleatório mostrou
que, com a falha interna no reenvio de um bloco já gravado, a linha "recusada" e corrigida gravava duas vezes. O bloco incerto
não trava o resto da fila de outro jeito: o "Enviar" o manda de novo.

**Redesenho.** O envio continua quando o operador sai da tela e volta: `telaAtual` aponta para o desenho da tela aberta, e o envio
redesenha ela (antes, a tela nova não via a resposta). Linha pendente barrada só por outra linha do mesmo animal continua
esperando (`semPosicao`) e sai sozinha quando a outra é tirada (`tirar` e "Desfazer o último" chamam `resolverEsperando`), em
vez de ficar com a mensagem "tire uma das duas" depois de a outra sair.

**O teste (`tests/ui/curral.fuzz.test.js`).** Por semente: o rebanho (`apoio-curral.montarSistema`: fêmeas e machos em dois
pastos, um animal sem brinco, pesagens anteriores, o 0457 trocado em 11/11 e reaproveitado em 12/11, uma morte em 05/11, 26
fêmeas do lote grande e duas estações), a tela (curral ou tronco) a 360 px e o relógio da página. Ações do usuário: lançar
(brinco válido, sem zeros, trocado, de outro pasto, de quem saiu, inválido, o código interno do animal sem brinco e o de um animal
com brinco; com e sem Enter no brinco; valor válido e inválido pelo teclado e pelo botão), o lote passando depressa (o bloco de 20
sai sozinho), desfazer o último, tirar, corrigir o peso ou o resultado, corrigir o brinco, "Está certo" (da linha e do
lançamento), enviar (resolvendo a pendência que impede), mudar data, método, momento, pasto ou estação (e recarregar com o
formulário aberto), terminar (descartando ou voltando), recarregar, sair e voltar, o tempo passar, conferir as pendências, e
outro usuário gravando no mesmo banco (pesagem ou diagnóstico do mesmo animal no mesmo dia; uma morte hoje). Falhas de rede
(`apoio-curral.novaRede`, no Node, por classe de rota: lançamento, resolvedor, conferência): a resposta perdida depois de gravar,
o pedido perdido antes de chegar, o transporte que falha antes ou depois de gravar, a resposta segurada (chega quando o teste
solta, na ordem ou na inversa) e o pedido segurado (só chega ao servidor ao soltar, ou nunca, se a página recarregar), o
servidor ocupado e a falha interna. Nada depende do tempo real: a nova tentativa do servidor ocupado, o prazo de 45 s da resposta
perdida e a resposta segurada há 6 ações são andados pelo teste. O modelo guarda o texto e o valor de cada linha, a ordem, o
cabeçalho, as tiradas e as descartadas e a chave de cada bloco visto. O oráculo, a cada ação: tela = estado do aparelho = rascunho
guardado; as linhas = as do modelo (desfazer, tirar e substituir fazem o que dizem; o repetido pede a decisão certa: "Substituir"
só com a anterior ainda não enviada); o animal de cada linha = o do texto na data da sessão; o banco (cada chave confirmada com
as linhas do bloco, o valor digitado, o animal da data e o cabeçalho da sessão; nenhuma linha em duas chaves; nenhuma linha
gravada que a tela diga na fila, com aviso, recusada, pendente, tirada ou descartada); a mensagem de cada recusa entregue na
tela; e, depois de o tempo passar, nada preso. No fim, com a rede boa: avisos aceitos, pendências conferidas (a que o servidor
resolve não pode ficar pendente), recusas legítimas tiradas, a recusa geral (data antes do marco zero) resolvida mudando a data,
tudo enviado e "Terminar"; o resultado conta as gravadas; o banco = o modelo; a integridade sem erro e a projeção = reconstrução;
nenhum erro no console. `npm run ui:check` roda 6 sementes fixas de 40 ações; `FUZZ_SEMENTES`, `FUZZ_INICIO`, `FUZZ_ACOES`,
`FUZZ_TELA`, `FUZZ_LOG` e `FUZZ_COBERTURA` como no teste do motor.

**Apoio.** `apoio.abrir(s, {servidor: (pedido, executar) => json})` põe quem responde no lugar do backend; o mock aceita do Node
`{"__mock":"perdida"}` (sem resposta) e `{"__mock":"transporte"}` (falha de transporte). `TelaReproducao.sessao()` devolve o
estado do tronco (como `TelaPesagens.sessao()`), para o oráculo.

**Regressões (`tests/ui/curral.fuzz.regressoes.test.js`, 7 testes; todos falham com o `src/` de antes da etapa, commit
`ee1b2cd`).** 1 (curral e tronco): mudar a data com a linha na fila — o 0457 de hoje é a vaca B, o de 04/11 a vaca A, e a
gravação vai para a A; 2: a falha interna no reenvio de um bloco já gravado não vira "recusada" e o reenvio grava uma vez; 3: o
"Está certo" dado com outro bloco no ar sai no mesmo envio; 4: sair e voltar com o envio no ar — a resposta aparece na tela nova
e o bloco não é conferido por outro caminho ao mesmo tempo; 5 (tronco): a recusa do servidor à conferência aparece na tela, nunca
só no console; 6 (tronco): a linha pendente barrada por outra do mesmo animal entra na fila quando a outra é tirada.

**O que o teste não cobre.** (O rascunho no servidor passou a ser coberto na seção 49: parte das sementes roda sem
`localStorage`, com o rascunho segurado.) O "Pesar este" da lista dos que faltam, a escolha entre vários animais com o mesmo número na mesma data (o rebanho não tem esse caso), duas abas
abertas na mesma sessão e o celular de verdade (o Chromium do Playwright com o mock de `google.script.run`; desenho-base, seção
17, e o roteiro do modo curral na conta do dono).

## 49. Conserto da revisão final da Fase 3 — `AnimalService` (`naCategoriaDesde`), `HealthService` (agenda, `protocolo.salvar`), `EventService` (cópias congeladas, `nomeNaData_`), `ReproductionService`, `WeightService`, `Timeline` (`brincoNaData_`), `Utils` (`completaMeses`), `Weights` (curral), `Reproduction` (tronco), `Events`, `Health`, `Pastures`; `tests/revisao.final.fase3.test.js`, `tests/ui/revisao.final.fase3.test.js`, `tests/apoio-fuzz.js`, `tests/ui/curral.fuzz.test.js`

A revisão final da Fase 3 achou 17 defeitos (7 altos, 9 médios, 1 baixo) nas duas classes que as rodadas anteriores repetiam:
número ou estado numa data passada calculado com o dado de hoje, e estados inconsistentes do curral e do tronco. Todos foram
reproduzidos por teste que falha com o `src/` de antes (commit `11b744a`) e consertados pela causa; nenhum refutado ou adiado.

**Data passada (o estado em D, seções 46 e 47).**

- *Agenda do protocolo por categoria* (`HealthService.vencimento`, `elegibilidade`; 03a, seção 4.9; 05, seção 4.7). O "dia em
  que se tornou elegível" é o maior entre a entrada no rebanho, o dia em que completa a idade mínima e, no protocolo restrito a
  uma categoria, o dia em que o animal entrou na categoria que tem em D. `AnimalService.naCategoriaDesde(L, a, data, piso)`
  acha o começo do trecho na mesma categoria que termina em D, nunca antes de `piso` (a entrada): a classificação (05, seção 4.9)
  só muda no dia de um fato do animal (castração, parto, reclassificação, correção de cadastro, a cria nascida) ou no dia em que
  ele completa a idade de um corte das categorias (`Utils.completaMeses`), e o trecho se acha voltando por esses dias até a véspera
  ter outra categoria (memorizado no leitor). Vale para A CADA N DIAS nunca aplicado (o garrote vence no dia em que virou garrote),
  CAMPANHA (a campanha passada antes de ela entrar na categoria não é devida), ÚNICA sem máxima (a mínima ou a entrada na
  categoria, a maior) e a ÚNICA devida por quem passou da máxima. `perfilEm_` só calcula o trecho quando algum protocolo ativo é da
  categoria do animal. A ficha (próximas doses) e o alerta da Início usam a mesma agenda.
- *Histórico de antes do marco zero* (`Timeline.brincoNaData_`). Antes da primeira identificação, numa data anterior ao marco
  zero, o número é o que o animal tinha no marco zero (05, seção 4.1; a regra (c) do resolvedor): o retrato, a descrição do
  resolvedor, os elegíveis e as linhas do desempenho dão o mesmo brinco que o resolvedor acha (antes, null).
- *Mensagens do servidor numa data passada* (`EventService.nomeNaData_`). O animal das mensagens do lançamento é citado pelo
  brinco que tinha na data do evento, com o de hoje entre parênteses quando mudou ("0391 (hoje 0457): …").
- *Indicadores anuais* (`ReproductionService.consultaIndicadores`). O ano depois do ano de D (hoje ou a data pedida) é recusado
  com VALIDATION `DATA_FUTURA` no campo `ano` (antes, contava matrizes numa data que ainda não chegou e dava natalidade 0,0%).
- *Telas* — a agenda (`Health.nomeAnimal`) mostra o brinco que o servidor mandou para a data (o de hoje entre parênteses quando
  mudou); a lista de pastos numa data passada (`Pastures`) mostra o pasto desativado depois que tinha animal na data (as cabeças
  por pasto fecham com o rebanho), mesmo sem "Mostrar pastos inativos"; a prévia da correção da aplicação (`Events`) reconhece a
  próxima proposta pelo intervalo congelado no payload (`intervalo_protocolo_dias`) — só o registro antigo, sem ele, compara
  com o intervalo de hoje do protocolo.

**Fato congelado na correção (seção 43).** Na correção de uma aplicação com o mesmo produto do cadastro, as cópias feitas no
lançamento são as do original (`EventService.sanidadeDoOriginal_`): o nome (`nome_produto`, 03b: cópia congelada; o formulário que
manda o nome gravado também é aceito), o fabricante (vazio = o do original) e a carência (vazio = a do original, que pode ser
nenhuma — nunca a padrão de hoje do produto; o 0 informado continua sendo "sem carência"). Com outro produto, o cadastro de hoje do
outro. O protocolo que o original cumpria com o mesmo procedimento continua aceito na correção sem mudança mesmo que o cadastro dele
tenha mudado de procedimento (`protocoloDoOriginal_`). **Decisão:** `protocolo.salvar` recusa trocar o `tipo_procedimento` de um
protocolo já cumprido por alguma aplicação (`PROTOCOLO_EM_USO`, como a unidade do produto em uso): as aplicações contam na agenda
pelo protocolo, e trocar o procedimento mudaria o que o fato passado cumpria. O protocolo nunca cumprido muda livremente.

**Números com o porquê verdadeiro.** O vazio do GMD por categoria e por pasto (`WeightService.ganhoDoGrupo_`) diz que o ganho de
cada intervalo conta na categoria do animal no início dele (ou nos pastos pelos dias passados em cada um), e o geral diz que são
precisas duas pesagens individuais no rebanho com o intervalo mínimo — nunca "nenhum animal com duas pesagens" quando todos têm.
A tela (`Weights`) diz, embaixo das tabelas, que as cabeças e o peso são do fim do período e o ganho do início dos intervalos. Nos
indicadores da estação, o bezerro que saiu por DESCARTE antes da desmama (sacrifício, consumo, doação, permuta) conta à parte em
`descartados_ao_pe` (07, seção 8.3: a mortalidade conta os mortos e os baixados por divergência; os vendidos ao pé à parte) —
nunca como "vendido ao pé".

**Curral e tronco: a garantia nova** (soma-se às quatro da seção 48):

| Garantia | O que vale | Como o código garante |
|---|---|---|
| O bloco que saiu é intocável no aparelho | o bloco ENVIANDO, SEM_SINAL ou GRAVADO só muda pela resposta do servidor: nenhuma ação do operador o desfaz, tira, troca ou corrige uma linha dele, nem muda a sessão; a tela não oferece essas ações | `desfazerBloco` recusa o bloco que saiu (`saiu`); cada ação confere o estado da linha NA HORA DO CLIQUE (`mexivel`, `velho`): o botão desenhado antes que ficou velho não muda nada e redesenha; o "Substituir o peso" refaz a pergunta se a linha anterior saiu, foi gravada ou tirada enquanto a pergunta estava na tela; `enviarBloco` redesenha a tela antes de guardar a chave (no rascunho do servidor a gravação demora) e marca gravadas as linhas do bloco na hora da resposta; "Mudar data" e o formulário do começo recusam mudar a sessão com bloco que saiu |
| A conferência vale só na data dela | o animal conferido no campo do brinco (`ui.atual`), a conferência em curso e a linha levam a data em que o servidor o deu (`at.data`, `dataAnimal`); mudar a sessão zera a conferência, e o lançamento numa data diferente confere de novo | `montarSessao`/`sessao` zeram `ui.atual`; `lancar_` confere de novo quando a data mudou; `adicionar` e a substituição carimbam `dataAnimal` com a data da conferência (a proteção de `naFila` vale de verdade) |
| A decisão do repetido não depende da ordem das respostas | as linhas pendentes vão na mesma pergunta da conferência do brinco e são resolvidas ANTES da decisão (`aplicarEsperando`); a pendente barrada só pela outra linha do mesmo animal que ainda é do aparelho espera; a do animal que já tem linha que saiu pede a decisão de pesar de novo (curral: "Está certo" ou "Tirar", sem barrar o envio das outras) ou vai à fila como outro diagnóstico do mesmo dia (tronco, com a mensagem; o servidor confirma) | `conferir` manda `[texto].concat(textosEsperando())`; `resolverEsperando` usa o mesmo `aplicarEsperando`; o tronco avisa ("o novo resultado substituiu o anterior") quando substitui |
| A linha pela data da sessão | a linha e a mensagem citam o brinco da data (o de hoje entre parênteses); "Corrigir o resultado" confere o texto digitado na linha | `rotuloLinha`; `ui.brinco.value = l.texto` |

**Decisão (regressão 6 de `tests/ui/curral.fuzz.regressoes.test.js`).** A sequência da regressão dependia de a resposta da
conferência chegar depois do Enter (falhava em 2 de 10 execuções). Com a pendente resolvida na mesma pergunta, ela passa a ser a
de duas pendentes resolvidas juntas — a única em que a barreira "tire um dos dois" ainda aparece —, com a mesma garantia (a
barrada entra na fila quando a outra é tirada); a ordem rápida e a lenta ficam fixadas no achado 13 de
`tests/ui/revisao.final.fase3.test.js`, com o mesmo resultado nas duas.

**Testes.** `tests/revisao.final.fase3.test.js` (8 testes de Node: achados 1, 2, 8, 9, 10, 11, 16 e 17) e
`tests/ui/revisao.final.fase3.test.js` (13 testes de navegador: achados 3 nas duas ordens, 4 e 7 no curral e no tronco, 5, 6,
12, 13 nas duas ordens, 14 e 15); todos falham com o `src/` de `11b744a` e passam agora.

**Oráculos estendidos onde o defeito escapou.**

- `tests/apoio-fuzz.js`, agenda: `modeloAgenda` passou a modelar os protocolos por categoria (`categoriasNaData`: a categoria de
  cada animal em D vem do sistema — a classificação tem os próprios testes — e o trecho na categoria se acha andando dia a dia para
  trás, força bruta, sem os dias candidatos do sistema); o gerador sorteia, para o protocolo por categoria, as categorias em que o
  animal entra depois de entrar no rebanho (o mesmo número de sorteios: as sementes fixas não mudaram).
- Efeito da aplicação: o esperado da correção com o mesmo produto é a carência, o nome e o fabricante do original
  (`sanidadeCongelada`), conferidos também no fabricante; a correção sem mudança, mais tarde, só aceita a recusa CARENCIA_ATIVA
  quando a carência do próprio original já cobria uma venda para abate; o preparo dela muda também a carência padrão, o nome e o
  fabricante do produto e o procedimento do protocolo; `oraculoProcedimentoProtocolo` confere que o procedimento do protocolo
  cumprido não muda (e que o do protocolo sem aplicação muda).
- `tests/ui/curral.fuzz.test.js`: o oráculo confere a garantia nova a cada ação (nenhuma linha de bloco que saiu oferece "Tirar",
  "Corrigir" ou "Está certo"; "Mudar" só sem bloco que saiu; o bloco visto saindo só deixa de ter saído pela resposta do servidor
  que o explica — o aviso, VALIDATION, CONFLICT ou IDEMPOTENCY_MISMATCH); ações novas: as respostas seguradas chegam com a
  pergunta do repetido na tela (a decisão velha não muda nada e a pergunta é refeita), e o brinco conferido sem lançar antes de
  mudar a sessão (o valor lançado na sessão nova sem brinco não entra); parte das sementes (25%, sorteada à parte) roda sem
  `localStorage`, com o rascunho no servidor que demora (segurado) enquanto o bloco sai — nesse modo a conferência do rascunho é a
  da recarga (o rascunho adiado chega ao servidor antes de recarregar, sair e terminar).

## 50. A correção e o fato congelado (conserto pela garantia) — `Correcao` (novo: `entrada`, `montar`, `contexto`, `congelado`, `CONGELADOS`, `tabela`), `EventService` (`evento.corrigir` com `dados.mudanca`; `evento.obter` com `correcao`; os tratadores leem o que a correção mantém por `Correcao.congelado`), `FinancialService` (`negociacao`: `bases_congeladas`), `ReproductionService` (`castradoDeOrigem` com o plano do comando), `AuditService` (a linha de touro é de um macho), `Events` (a prévia da correção), `Reproduction` (a prévia própria saiu); `tests/correcao.regressoes.test.js`, `tests/correcao.contrato.test.js`, `tests/apoio-fuzz.js` (`oraculoCorrecao`), `tests/harness.js` e `tests/fakes/` (`gas.estado`), `tests/fase2.fuzz.test.js`

A correção grava um evento substituto que ocupa o lugar do original (03b, seção 4; desenho-base 16.1). Até aqui cada tratador
decidia sozinho o que a correção refazia e o que mantinha do original, e a prévia da tela montava a entrada no cliente, tipo a
tipo (e somava dias para reconhecer a próxima aplicação proposta). Esta etapa põe a decisão num ponto só, com as tabelas
abaixo como contrato, e um oráculo no teste aleatório que as confere depois de mudar os cadastros.

### 50.1 As garantias

- **(b1)** A correção SEM MUDANÇA de qualquer evento que vale, em qualquer momento, depois de qualquer mudança de cadastro, é
  aceita — salvo as regras de desenho da seção 50.6 — e deixa os fatos gravados iguais: o cabeçalho, as linhas de cada tabela
  de detalhe, os lançamentos com as parcelas, o rateio e as alocações, e os anexos que valem. Mudam só os metadados de versão e
  de auditoria: os identificadores das linhas, `event_seq`, `registration_date`, `created_at` e `created_by`, a situação do
  original (`status`, `reversal_of_event_id`, `anulado_por`) e dos lançamentos dele (`status`, `cancelado_em`,
  `cancelado_por_event_id`), e, no payload, `justificativa` e `avisos_aceitos` (do comando, não do fato). Nenhum outro registro
  muda (o animal criado passa a ter o substituto como evento de origem), e as projeções de ANIMAIS e PRODUTOS ficam iguais.
- **(b2)** A correção do campo X muda só X e o que deriva de X pela tabela A, recalculado com o cadastro que o desenho manda:
  o que o original copiou do cadastro continua o do original enquanto a entidade é a mesma (tabela B); o derivado do estado do
  dia é refeito pela data do evento; o cadastro de hoje só na exceção da seção 50.5.
- **(b3)** As cópias congeladas (tabela B) não mudam quando a correção muda outro campo de que elas não dependem — também a
  data.
- **(b4)** Toda consulta depois de (b1) é igual à de antes: as datadas da viagem no tempo (seção 46: posição, elegíveis, pastos
  e painel, permanência, agenda, indicadores, matrizes, desempenho, Início e ficha) em hoje e na data do evento, e a lista dos
  lançamentos que valem — com os identificadores do substituto lidos como os do original.

### 50.2 O ponto único e a API

- `Correcao.entrada(L, ev)` — a entrada sem mudança do evento que vale: os dados que, mandados a `evento.corrigir`
  como estão, gravam os mesmos fatos. Lê só as linhas gravadas do evento (`L`: `por(tabela, coluna, valor)`, `porId(tabela,
  id)`), nada do cadastro de hoje. O que o servidor propôs quando o campo veio vazio vem VAZIO, para acompanhar a correção das
  entradas de que depende (seção 20, regra 8; 03b, seção 10.2): a descrição proposta de cada lançamento, o vencimento à vista, o
  valor da parcela única (= o total), a próxima aplicação pelo intervalo congelado, o fabricante do produto do cadastro, o
  pasto e a raça da cria tirados da mãe, a dose por peso de cada animal, o pasto de origem da venda, o parceiro da dedução
  retida. O que foi digitado vem como foi gravado — e quando o valor gravado sozinho não diz se foi digitado, o payload guarda
  (seção 53: `doses_informadas` na aplicação por peso; `pasto_crias_informado` e `racas_informadas` no parto); nunca se compara
  com o estado de hoje. Volta `{tipo, subtipo?, campos, animais, parcelas?, custos?, deducoes?, crias?,
  criados}` (`criados`: os animais que o evento criou, reaproveitados com todos os atributos).
- `Correcao.montar(entrada, mudanca)` — o evento corrigido: `mudanca = {campos: {campo: valor | null}, animais: [{animal_id,
  …campos} | {animal_id, remover: true} | item novo sem animal_id], parcelas | custos | deducoes | crias}` (o grupo vem
  inteiro); `null` apaga; o que a mudança não cita fica como no evento que vale. O item é achado pelo animal e, na correção de
  cadastro (um item por dado do animal), também pelo `campo`; sem o campo, com mais de um dado do animal, a mudança é ambígua
  (VALIDATION `MUDANCA_AMBIGUA`; seção 53).
- `Correcao.contexto(repo, original)` e `Correcao.congelado(c, chave, novo)` — o valor que a correção mantém do original
  (tabela B): `{v}` enquanto as entradas de que ele depende são as do original e ele tem o valor; `null` fora da correção, com
  uma entrada mudada ou sem o valor no original (o tratador calcula como no registro). Chave desconhecida é erro INTERNAL.
  `Correcao.tabela()` devolve a tabela B sem as funções. Todo tratador do motor lê por aqui; as leituras próprias do original
  que havia no `EventService` (`sanidadeDoOriginal_`, `protocoloDoOriginal_`, `intervaloDoOriginal_`, `consumoDoOriginal_`,
  `doseDoOriginal_`, `entradaDoOriginal_`, o `doOriginal` do brinco) saíram.
- `evento.obter` devolve `correcao` (a entrada sem mudança; só do evento que vale, de tipo ativo, que não é ESTORNO). O
  `propostas` saiu (seção 53).
- `evento.corrigir` aceita `dados.mudanca` (com `event_id`, `justificativa` e, se for o caso, `justificativa_aviso`): o
  servidor monta o evento corrigido com `Correcao.montar` sobre `Correcao.entrada` do evento que vale e segue o MESMO caminho de
  validação e efeito do formulário inteiro (um caminho por comando). Sem `mudanca`, como antes: os dados são o evento
  corrigido inteiro.
- A prévia da correção na tela (`TelaEventos.previaCorrecao`, página inicial) só formata `correcao` pelo tipo do campo
  (dinheiro em reais, decimal de uma casa, decimal e inteiro em texto, o sim/não da correção de cadastro), com os anexos do
  original; não calcula número nem data. A prévia própria da reprodução (`TelaReproducao.previaCorrecao`) saiu e a correção não
  carrega mais a tela de reprodução. A página inicial montada caiu de 460.759 para 435.471 bytes (orçamento: 460.800).

### 50.3 Tabela A — o que cada tipo grava (o contrato que o oráculo confere)

Em todo tipo: informados a data, a propriedade, o responsável e a anotação (`notes`); derivados `pre_marco_zero` (← a data e o
marco zero) e a posição (`event_seq`, `ordem_seq`: metadados); copiada a propriedade padrão quando a propriedade vem vazia (→ B
`EVENTO.propriedade`). "→ B" aponta a linha da tabela B.

| Tipo | Informado (a entrada) | Derivado pelo servidor ← de que depende | Cópia do cadastro ← de que depende |
|---|---|---|---|
| ENTRADA_INICIAL, OUTRA_ENTRADA | por animal: brinco e outras identificações, nome, sexo, raça, nascimento (data, ou idade em meses) e a certeza, mãe e pai (do rebanho ou de referência) com a certeza, origem, castrado, reprodutor, partos anteriores, situação reprodutiva e previsão de parto, pasto, observações; no rebanho inicial a chegada e a certeza, o peso e o método e o valor de abertura; na outra entrada a descrição | o animal e o código interno ← o item (reaproveitados na correção); o nascimento ESTIMADA ← a idade e a data (a entrada leva o nascimento gravado); a pesagem de entrada ← o peso e a data; o lançamento do saldo de abertura (conta SALDO_ABERTURA_REBANHO, rateio VALOR_INDIVIDUAL) ← os valores de abertura | — |
| COMPRA | vendedor, finalidade, modalidade, base do peso, rendimento e o tipo dele, preço, peso total, valor dos animais, critério e justificativa do rateio, pasto do lote, GTA, nota, condições; por animal o da entrada mais o brinco do vendedor, o peso de carcaça, o valor individual e a base manual; as parcelas; os fretes e outros custos | os animais criados; o lançamento (COMPRA_ANIMAIS) ← o valor; as parcelas (a única = o total; vencimento à vista = a data) ← o valor e a data; o rateio e as alocações ← o critério e as bases; o valor individual de cada linha ← o rateio; a descrição proposta de cada custo ← o tipo e a data; as pesagens de entrada ← os pesos e a data; o pasto de cada animal ← o dele ou o do lote | — |
| VENDA | comprador, finalidade, modalidade, base, rendimento, preço, pesos totais, valor bruto, desconto, critério e justificativa, GTA, nota, condições; por animal o peso, o método, a carcaça, o valor individual, a base manual, o motivo, as observações; as parcelas; as deduções (tipo, valor, retida, parceiro, vencimento, forma, documento, descrição) | o pasto de origem ← a linha do tempo na data; a receita (VENDA_ANIMAIS) ← bruto e desconto; as parcelas, como na compra; o rateio ← o critério e as bases; as bases estimadas sem o peso de cada animal ← os animais, a data, a modalidade, o peso do lote e as pesagens até a data → B `VENDA.bases_estimadas`; de cada dedução a conta ← o tipo, o vencimento (a retida, o 1º recebimento; a outra, a data), o parceiro da retida (o comprador), a descrição proposta ← o tipo e a data → B `VENDA.rotulo_deducao`; as pesagens de saída | o nome do tipo da dedução na descrição proposta (LISTAS `TIPO_DEDUCAO_VENDA`) ← o tipo → B |
| NASCIMENTO | mãe, pai e a certeza, tipo de parto, pasto; por cria a situação (viva ou natimorta), o sexo, o brinco, o nome, a raça, o peso, o método, as observações | as crias (reaproveitadas) ← a mãe e a data; o pasto da cria vazio ← o da mãe no dia → B `NASCIMENTO.pasto_crias`; a raça vazia ← a da mãe → B `NASCIMENTO.raca_cria` (o digitado fica no payload: `pasto_crias_informado`, `racas_informadas`); o registro do parto (vivos, natimortos, touro, tipo) ← as crias e o pai; as pesagens ao nascer ← o peso; sem cria viva, a certeza do pai fica no payload (`pai_confianca`) e o pasto da mãe não é pedido | — |
| TRANSFERENCIA | pastos de origem e de destino, GTA; os animais | a origem conferida com a linha do tempo ← animal e data | — |
| MORTE, DESCARTE | causa e diagnóstico (morte), destino e motivo (descarte), o lançamento opcional (valor, conta, parceiro, vencimento, parcelas, forma, documento, descrição); por animal as observações | a baixa e o pasto de origem ← a linha do tempo na data; a descrição proposta e o vencimento à vista ← a data; as parcelas; o rateio por cabeça | — |
| IDENTIFICACAO | o tipo da identificação; por animal o código, o motivo, as observações | na retirada, o código tirado ← o que estava em uso na data; o fechamento do anterior (projeção) | as regras do número novo (só números, reuso) ← o animal e o número → B `IDENTIFICACAO.brinco` (regra) |
| MARCACAO | a ação e o motivo do descarte; os animais e as observações | — (a projeção marca) | — |
| AJUSTE_INVENTARIO | a justificativa; por animal o campo e o valor novo (cadastro), o brinco (identificação incorreta), o pasto (localização), a categoria (reclassificação), as observações (divergência) | o valor de antes ← o animal, o campo, o valor novo e a data → B `AJUSTE.valor_anterior`; a certeza apagada junto com a mãe, o pai ou o nascimento ← o mesmo; a origem da localização ← a linha do tempo na posição; a baixa da divergência ← a linha do tempo | — |
| PESAGEM | momento, método, jejum, peso e cabeças do lote; por animal o peso e as observações | no lote, o peso de cada um (a média, MEDIA_LOTE) ← o peso e as cabeças | — |
| SANIDADE (6 subtipos) | protocolo, produto do cadastro ou nome livre (com fabricante e unidade), lote, validade, modo e dose de referência, quantidade consumida, via, motivo, diagnóstico, carência (a tela a preenche pelo produto), próxima aplicação, veterinário, a despesa paga no ato; por animal a dose, o resultado do exame, as observações | a dose ← o modo e a dose de referência (por peso: × o peso do animal na data → B `SANIDADE.dose_por_peso`; a digitada por peso fica no payload, `doses_informadas`); a quantidade ← as doses; o fim da carência ← a data e a carência; a próxima aplicação vazia ← a data e o intervalo do protocolo → B `SANIDADE.recorrencia_protocolo`; a saída do estoque (quantidade, custo) ← o produto e a quantidade; o consumo (quantidade × custo; conta; "Consumo de <categoria>: <quantidade>"; rateio) ← o produto e a quantidade; a despesa paga no ato (descrição proposta, vencimento, parcelas, rateio) ← o valor, a data e o procedimento | do produto ← o produto: o nome, o fabricante (vazio na entrada), a carência padrão (com o campo vazio), o custo unitário, a conta e o nome da categoria no consumo; do protocolo ← o protocolo: a recorrência e o intervalo (payload `intervalo_protocolo_dias` e `recorrencia_protocolo`) e o procedimento cumprido (regra); a unidade da dose é a do produto, que não muda depois de usado (PRODUTO_EM_USO) |
| ESTOQUE, entrada | produto, embalagens ou quantidade, valor, fornecedor, lote e validade (só com o movimento: sem ele, CAMPO_NAO_SE_APLICA), documento, vencimento, parcelas, forma | a quantidade ← as embalagens × o fator; o custo do movimento ← o valor e a quantidade; a compra do insumo ("Compra de <produto>: <quantidade>", vencimento à vista, parcelas) ← o produto, a quantidade e a data | do produto ← o produto: o fator (payload `fator_conversao`), o movimento (payload `com_movimento`), o nome na descrição |
| ESTOQUE, acerto | produto, motivo, saldo contado ou quantidade, lote, validade | na contagem, a quantidade ← o saldo contado − o saldo na posição (o movimento que mudaria o saldo de um dia contado é recusado: CONTAGEM_POSTERIOR, seção 44) | — (PRODUTO_SEM_ESTOQUE: seção 50.6) |
| REPRODUCAO (5 subtipos) | estação, retirada (exposição), touro, sêmen, método; por fêmea o resultado, a idade da gestação, a previsão de parto, as observações; a despesa | o registro de cada fêmea; na exposição o papel de cada animal (o macho é touro) ← o sexo do cadastro, e o touro do registro (o único do lote) ← os touros; a despesa, como na sanidade | a faixa da idade da gestação (`dias_gestacao`) ← o animal e a idade → B `REPRODUCAO.idade_gestacional` (regra); o período da estação (FORA_DA_ESTACAO) ← a estação, o subtipo e a data → B `REPRODUCAO.estacao` (regra) |
| DESMAMA | pasto de destino, método da pesagem; por bezerro o peso e as observações | a mãe de cada bezerro (a linha MATRIZ e o registro DESMAMA dela) ← o cadastro do bezerro e a presença da mãe no rebanho no dia → B `DESMAMA.maes`; a origem do bezerro que muda de pasto ← a linha do tempo; a pesagem de desmama ← o peso e a data | quem é cria ao pé (`idade_desmama_padrao_meses`) ← o animal → B `DESMAMA.cria` (regra) |
| CASTRACAO, OCORRENCIA | o método (castração), o tipo e a descrição (ocorrência), a despesa, as observações | a despesa, como na sanidade; castrado e a categoria (projeção) | — |
| LANCAMENTO_FINANCEIRO (Fase 4, E4.1) | a conta, o valor, a descrição, o parceiro, o período, a quantidade, o pasto, a categoria, o registro a que se refere, o documento; as parcelas (vencimento, valor, forma, documento e "Já pago em", só no registro: seção 56) | a natureza, o tipo e o grupo ← a conta (que não mudam depois do primeiro lançamento: `conta.salvar`); a competência ← a data; a parcela paga no ato ← "Já pago em"; a baixa das parcelas pagas do original → B `PARCELAS.baixa` (também em todo tipo com lançamento) | — |

### 50.4 Tabela B — o que a correção mantém do original (`Correcao.CONGELADOS`)

Natureza: COPIA (copiado do cadastro no registro), DERIVADO (calculado do estado daquele dia) e REGRA (a regra de cadastro
que o original já cumpria e que só o cadastro de hoje quebraria). Enquanto as entradas da coluna "depende" são as do original,
a correção grava o valor do original; quando uma muda, o tratador refaz o valor como no registro. As chaves e a natureza desta
tabela são as do código (`Correcao.tabela()`), e `tests/correcao.contrato.test.js` confere que nenhuma falta nem sobra.

| Chave | Natureza | De onde vem | Depende de | Onde fica |
|---|---|---|---|---|
| `EVENTO.propriedade` | COPIA | CONFIGURACOES.propriedade_padrao_id (a propriedade vazia na entrada) | a propriedade informada | EVENTOS.property_id |
| `SANIDADE.nome_produto` | COPIA | PRODUTOS.nome | o produto | SANIDADE.nome_produto |
| `SANIDADE.fabricante` | COPIA | PRODUTOS.fabricante (vazio na entrada) | o produto | SANIDADE.fabricante |
| `SANIDADE.periodo_carencia_dias` | COPIA | PRODUTOS.carencia_padrao_dias (com o campo vazio) | o produto | SANIDADE.periodo_carencia_dias |
| `SANIDADE.custo_unitario` | COPIA | PRODUTOS.custo_unitario | o produto | MOVIMENTOS_ESTOQUE.custo_unitario (saída) |
| `SANIDADE.conta_consumo` | COPIA | PRODUTOS.categoria (a conta) | o produto | FINANCEIRO.conta_id (consumo) |
| `SANIDADE.rotulo_consumo` | COPIA | PRODUTOS.categoria (o nome na descrição) | o produto | FINANCEIRO.descricao (consumo) |
| `SANIDADE.recorrencia_protocolo` | COPIA | PROTOCOLOS_SANITARIOS.recorrencia_tipo e intervalo_dias | o protocolo | payload `intervalo_protocolo_dias` e `recorrencia_protocolo`; SANIDADE.data_proxima_aplicacao |
| `SANIDADE.procedimento_protocolo` | REGRA | PROTOCOLOS_SANITARIOS.tipo_procedimento (PROTOCOLO_DE_OUTRO_PROCEDIMENTO) | o protocolo e o subtipo | SANIDADE.protocol_id |
| `SANIDADE.dose_por_peso` | DERIVADO | dose por kg × o peso do animal na data | o produto (ou o nome livre), o modo, a dose de referência, a data, o animal | SANIDADE.dose; a quantidade da saída; o rateio do consumo |
| `ESTOQUE.fator_conversao` | COPIA | PRODUTOS.fator_conversao | o produto | payload `fator_conversao`; FINANCEIRO.quantidade |
| `ESTOQUE.com_movimento` | COPIA | PRODUTOS.controla_estoque | o produto | payload `com_movimento`; o movimento de entrada |
| `ESTOQUE.nome_produto` | COPIA | PRODUTOS.nome | o produto | FINANCEIRO.descricao (compra do insumo) |
| `ESTOQUE.custo_perda` | COPIA | PRODUTOS.custo_unitario (revisão da Fase 4, rodada 2, seção 65) | o produto (o acerto que tira do estoque) | MOVIMENTOS_ESTOQUE.custo_unitario (acerto); FINANCEIRO.valor (perda) |
| `ESTOQUE.conta_perda` | COPIA | PRODUTOS.categoria (a conta da perda) | o produto (o acerto que tira do estoque) | FINANCEIRO.conta_id (perda) |
| `ESTOQUE.nome_perda` | COPIA | PRODUTOS.nome (na descrição da perda) | o produto (o acerto que tira do estoque) | FINANCEIRO.descricao (perda) |
| `IDENTIFICACAO.brinco` | REGRA | CONFIGURACOES.brinco_somente_numerico e brinco_permite_reuso (as regras do número novo) | o animal e o número | IDENTIFICACOES (BRINCO), em todo tipo que dá brinco |
| `IDENTIFICACAO.troca` | REGRA | o número em uso logo antes da troca, pelo estado de hoje (VALOR_IGUAL; fuzz das Fases 1 a 4, passada 3, seção 63.4) | o animal, o tipo, o número e a data | IDENTIFICACOES (a troca e a primeira identificação) |
| `REPRODUCAO.idade_gestacional` | REGRA | CONFIGURACOES.dias_gestacao (a faixa) | o animal e a idade | REPRODUCAO.idade_gestacional_dias |
| `REPRODUCAO.estacao` | REGRA | ESTACOES_MONTA.data_inicio e data_fim (FORA_DA_ESTACAO) | a estação, o subtipo e a data | REPRODUCAO.estacao_id |
| `DESMAMA.cria` | REGRA | CONFIGURACOES.idade_desmama_padrao_meses (quem é cria ao pé) | o animal | EVENTO_ANIMAIS (SUJEITO) |
| `DESMAMA.maes` | DERIVADO | a mãe de cada bezerro pelo cadastro, presente no rebanho no dia | os bezerros e a data | EVENTO_ANIMAIS (MATRIZ); REPRODUCAO (DESMAMA da mãe) |
| `NASCIMENTO.pasto_crias` | DERIVADO | o pasto da mãe no dia do parto | a mãe e a data | EVENTO_ANIMAIS.pasto_destino_id (CRIA) |
| `NASCIMENTO.raca_cria` | DERIVADO | a raça da mãe | a mãe e a cria | atributos_iniciais_json.raca; ANIMAIS.raca |
| `AJUSTE.valor_anterior` | DERIVADO | o cadastro do animal antes do ajuste (e as regras que o cadastro de hoje quebraria: VALOR_IGUAL, as regras entre campos, o par do dado e da certeza; no brinco lançado errado, as conferências pelo brinco de hoje) | o animal, o campo, o valor novo e a data | AJUSTES.valor_anterior (também a certeza apagada junto) |
| `VENDA.bases_estimadas` | DERIVADO | a última pesagem de cada animal até a data (ou a divisão por cabeça, quando algum não tinha pesagem: seção 54) | os animais, a data, a modalidade, o peso vivo total | RATEIOS e ALOCACOES_FINANCEIRAS; EVENTO_ANIMAIS.valor_individual |
| `PARCELAS.baixa` | COPIA | a baixa da parcela paga do original (data, valor pago, juros e multa, desconto, forma) | o lançamento, o valor e o vencimento da parcela | PARCELAS (status, data_pagamento, valor_pago, juros_multa, desconto, forma_pagamento) |
| `PARCELAS.desdobramento` | COPIA | a divisão das parcelas do original: as parcelas de origem, o número e a origem de cada uma das que valem e o dia de cada divisão (revisão da Fase 4, rodada 1, seção 64.1) | o lançamento e as parcelas que valem (o valor, o vencimento e a baixa de cada uma) | PARCELAS (a de origem CANCELADA; `parcela_num` e `parcela_origem_id` das que nasceram dela); `EVENTOS.payload_json.desdobramentos` (o dia da divisão) |
| `RATEIO.bases` | DERIVADO | a base de cada animal na data-base ou no período (Rateio.bases: a contagem, o peso vigente, os dias de permanência, o valor digitado; Fase 4, E4.3, seção 57) | o lançamento, o critério, o escopo e a referência, o período, a data-base, os animais escolhidos (no MANUAL, com o valor de cada um; seção 61.4) | ALOCACOES_FINANCEIRAS.base_valor; RATEIOS.base_total (os valores saem da base pelo maior resto) |
| `VENDA.rotulo_deducao` | COPIA | LISTAS (TIPO_DEDUCAO_VENDA).rotulo | o tipo da dedução | FINANCEIRO.descricao (dedução) |
| `VENDA.parametros_arroba` | COPIA | CONFIGURACOES.arroba_kg e rendimento_carcaca_padrao_pct (os do dia do registro; seção 67; sem eles no original, os do instante do registro pela AUDITORIA: seção 68) | nenhuma entrada (a cópia do registro) | EVENTOS.payload_json.parametros_arroba |
| `COMPRA.parametros_arroba` | COPIA | CONFIGURACOES.arroba_kg (a do instante do registro da compra, pela AUDITORIA; seção 68) | nenhuma entrada (a do registro) | nada (a conferência da negociação por arroba da correção) |
| `RATEIO.descricao` | COPIA | o nome do lançamento (a descrição ou a conta), do pasto, da categoria e do evento na descrição do rateio (Fase 4; achado do teste aleatório da E4.4, seção 58) | o lançamento, o critério pedido, o escopo e a referência, o período, a data-base | EVENTOS.description |
| `ENTRADA_INICIAL.valor_tabela` | DERIVADO | TABELA_PRECOS vigente no marco zero: o valor estimado do animal nesse dia, no rebanho inicial com o valor de abertura pela tabela (Fase 4, E4.6, seção 60) | a categoria e o peso vigente do animal no marco zero, com o original e com o substituto (o sexo, o nascimento, a castração, o reprodutor, os partos, as crias, o peso da entrada); a aplicação de novo (`preco.aplicarAbertura`) não usa o congelado | EVENTO_ANIMAIS.valor_individual; o lançamento do saldo de abertura, o rateio e as alocações |

### 50.5 Recalcular quando a entrada muda

- Mesma entidade, outra entrada (a data da aplicação, a dose, o animal): o tratador refaz o derivado com as cópias do
  original — a próxima aplicação pela data nova e o intervalo congelado; a dose por kg pelo peso do animal na data nova com a
  dose de referência gravada; o custo, a conta e a descrição do consumo pelo custo e pela categoria congelados; o pasto da cria
  pelo da mãe na data nova; as bases estimadas pelas pesagens até a data nova; o valor de antes do ajuste pelo cadastro na
  posição nova.
- Outra entidade (outro produto, outro protocolo, outra mãe, outro tipo de dedução): **exceção documentada** — o cadastro de
  hoje da entidade nova, que o original não copiou (é o que a tela mostra ao escolher). Os campos que a tela preenche pelo
  produto (carência, lote, validade, modo e dose de referência) são informados: a entrada sem mudança os leva como foram
  gravados e trocar o produto não os troca (o usuário decide na tela).
- O fato posterior que muda o estado de um dia já registrado (a pesagem retroativa, a transferência retroativa da mãe, a raça
  da mãe editada) não muda o derivado do original na correção sem mudança (tabela B); a contagem do estoque é a exceção pelo
  desenho: o movimento que mudaria o saldo de um dia contado é recusado (seção 44).

### 50.6 Regras de desenho que valem também para a correção sem mudança

- A política de avisos (`avisos_politica`): o aviso que ela bloqueia (BLOQUEIA) recusa todo comando, também a correção; a
  carência na venda para abate (`CARENCIA_ATIVA`) bloqueia por padrão (seção 39).
- O acerto de estoque de um produto que deixou de controlar o estoque é recusado (`PRODUTO_SEM_ESTOQUE`, seção 45).
- O lançamento com competência dentro do período fechado pede a justificativa (`PERIODO_BLOQUEADO`, `justificativa_aviso`):
  aceito com ela.
- A linha de touro (o macho do lote da exposição, o touro do rebanho na cobertura) é de um macho pelo cadastro: a verificação
  de integridade acusa a que não é (GENEALOGIA, `TOURO_LINHA`), e a trava recusa a correção de cadastro que tiraria o sexo do
  touro de um lote com vários touros (com um touro só, o `touro_id` do registro já era conferido). Sem isso, a correção sem
  mudança da exposição refaria o animal como fêmea exposta.
- O pasto informado só é conferido como quem recebe animais (desativado: PASTO_INATIVO) quando algum animal vai para ele: o
  pasto do lote da compra com todos os animais de pasto próprio, o do parto só de natimorto (guardado no payload, seção 54) e o da
  desmama cujos bezerros já estavam nele (gravado com origem = destino, seção 54) não recebem animal, e estar desativado depois
  não recusa a correção. O parto só de natimorto também não pede nem
  confere o pasto da mãe.
- As regras entre campos da correção de cadastro (castrado e reprodutor só no macho, partos anteriores só na fêmea, castrado
  não é reprodutor, o dado e a certeza dele, a chegada depois do nascimento) são conferidas com o cadastro de hoje; na correção
  do mesmo ajuste (os mesmos campos, com os mesmos valores, na mesma data) valem como o original as cumpria — a correção de
  cadastro posterior (o sexo, a certeza, o nascimento) não recusa a correção sem mudança da anterior.
- Com outra data, as conferências pelo estado de hoje voltam a valer (o valor de antes do ajuste, o VALOR_IGUAL e as do brinco
  lançado errado são refeitos na posição nova).
- (Fase 4, E4.1 e E4.2; seção 56) O pagamento depois do registro vai pela baixa: na correção, a parcela paga do original leva a
  baixa (`PARCELAS.baixa`), e o "Já pago em" só é aceito quando repete essa baixa. O pedido como foi aceito, reenviado depois de
  a baixa ser desfeita ou refeita noutra data, é recusado (`PAGAMENTO_NA_CORRECAO`, `PARCELA_JA_PAGA`); a entrada do servidor
  (`evento.obter`, `correcao`) não traz o "Já pago em" e é aceita. A conta, o pasto e a categoria desativados depois de usados pelo
  original continuam valendo. A correção refaz o título com as parcelas que valem (o valor, o vencimento e a baixa), numeradas
  de novo e sem o vínculo da divisão, que fica no lançamento original. Por isso a baixa parcial e a divisão só valem no título
  que o formulário refaz parcela a parcela (a compra, a receita da venda e o avulso: `TITULO_EM_PARTES_IGUAIS`, seção 56.3).

### 50.7 O oráculo da correção (`tests/apoio-fuzz.js`, `oraculoCorrecao`)

Num passo sorteado por um gerador à parte (12% dos passos a partir do 4º; as sequências das sementes não mudam), com o estado
inteiro do sistema guardado (`gas.estado.salvar()` e `restaurar()`, nos fakes da planilha e do Drive) e devolvido no fim:

1. de 1 a 4 mudanças de cadastro (`cadastroDaCorrecao`): do produto usado (nome, fabricante, carência padrão, custo, categoria,
   fator, controle de estoque, doses padrão, ativo), do protocolo usado (intervalo, recorrência, nome, idade, ativo,
   procedimento), dos parâmetros (gestação, desmama, arroba, rendimento, validade do peso, UA, brinco, idade reprodutiva, faixas
   do GMD, tolerância, peso ao nascer), da política de avisos, do período fechado, da categoria, do pasto, do parceiro, do item
   de lista, da estação e da propriedade;
2. até 4 eventos que valem, de tipos diferentes; para cada um, a entrada sem mudança do servidor (`evento.obter`: `correcao`) e
   a do gerador (o pedido como foi aceito no registro: o reenvio de um cliente da API);
3. (b1) a correção sem mudança por cada entrada: aceita ou recusada só pela seção 50.6; os fatos do substituto = os do original
   sem os metadados; nenhum outro registro mudou; ANIMAIS e PRODUTOS iguais;
4. (b4) numa das correções, a bateria da viagem no tempo em hoje e na data do evento, e a lista dos lançamentos que valem: antes
   = depois, com os identificadores das linhas de detalhe como metadados e o do substituto lido como o do original;
5. (b2, b3) a correção de um campo só (`dados.mudanca`): a anotação, o responsável, a observação de um animal — fora o campo,
   nada muda, linha a linha e coluna a coluna — e a data — as cópias congeladas e o que não depende dela ficam (o produto, o
   nome, o fabricante, a carência, o custo, a conta e a descrição do consumo, o fator e o movimento da entrada de estoque, a raça
   das crias, o nome do tipo nas deduções, os animais informados e as observações — na desmama, as mães seguem a data), e a
   próxima aplicação é a data nova mais o intervalo congelado.

A cobertura sai em `F.COBERTURA` (`correção: sem mudança aceita`, `… (servidor)`, `… (gerador)`, `correção: recusa documentada
da correção sem mudança`, `correção: consultas conferidas depois da correção sem mudança`, `correção: mudança de um campo
aceita`, `… (a data)`); as sementes fixas de `tests/fase2.fuzz.test.js` exigem que a correção sem mudança pelas duas entradas,
as consultas comparadas e a correção de um campo (também a data) tenham conferido algo.

### 50.8 Defeitos achados e consertados

Cada um com um teste em `tests/correcao.regressoes.test.js` que falha com o `src/` de antes desta etapa (`b8c513b`) e passa
agora; o conserto está no ponto único (a linha da tabela B, ou a regra que só o estado de hoje quebrava).

| # | Defeito (o que a correção sem mudança fazia) | Gravidade | Conserto |
|---|---|---|---|
| 1 | a aplicação refazia a conta e a descrição do consumo pela categoria de hoje do produto ("Consumo de vacina" virava "Consumo de medicamento", noutra conta) | ALTA | `SANIDADE.conta_consumo`, `SANIDADE.rotulo_consumo` |
| 2 | a compra do insumo refazia a descrição pelo nome de hoje do produto | BAIXA | `ESTOQUE.nome_produto` |
| 3 | o protocolo que deixou de ser "a cada N dias" apagava a próxima aplicação proposta (e a correção da data não a refazia) | ALTA | `SANIDADE.recorrencia_protocolo` (payload `recorrencia_protocolo`) |
| 4 | o parto refazia o pasto das crias pela linha do tempo de hoje da mãe (e era recusado, ORIGEM_DIVERGENTE, quando a cria já tinha saído do pasto do parto) | ALTA | `NASCIMENTO.pasto_crias` |
| 5 | o parto refazia a raça da cria pela raça de hoje da mãe | MEDIA | `NASCIMENTO.raca_cria` |
| 6 | a venda sem o peso de cada animal refazia a divisão estimada pela pesagem retroativa lançada depois (o valor de cada animal mudava) | ALTA | `VENDA.bases_estimadas` (`FinancialService.negociacao`: `bases_congeladas`) |
| 7 | a dedução da venda refazia a descrição proposta pelo nome de hoje do tipo na lista | BAIXA | `VENDA.rotulo_deducao` |
| 8 | a correção de cadastro era recusada (VALOR_IGUAL) quando o estado de hoje já tinha o valor novo, e o valor de antes era refeito | MEDIA | `AJUSTE.valor_anterior` |
| 9 | a prévia da correção era montada no cliente, tipo a tipo (com a soma do intervalo para a próxima aplicação), e não havia correção só com a mudança | MEDIA | `Correcao.entrada` em `evento.obter`; `dados.mudanca` |
| 10 | o parto só de natimorto com o pai informado não gravava a certeza do pai (recusado: "Preencha Pai é"), e pedia ou conferia o pasto da mãe (recusado com o pasto dela desativado) | MEDIA | payload `pai_confianca`; o pasto da mãe só com cria viva |
| 11 | a correção de cadastro para "não castrado" seguida de uma castração era recusada (CASTRACAO_REPETIDA): o castrado de origem depois do comando não contava o próprio comando | MEDIA | `ReproductionService.castradoDeOrigem(f, id, plano)` |
| 12 | a identificação feita com o reuso de brinco ligado (ou com letra no brinco) era recusada depois de mudar o parâmetro (BRINCO_APOSENTADO, BRINCO_NAO_NUMERICO) | MEDIA | `IDENTIFICACAO.brinco` (regra) |
| 13 | a correção de cadastro que apagou o nascimento perdia a linha da certeza apagada junto quando o cadastro de hoje já não a tinha | MEDIA | `AJUSTE.valor_anterior` também na certeza apagada |
| 14 | a compra cujo pasto do lote nenhum animal usou era recusada depois de desativar esse pasto (PASTO_INATIVO) | BAIXA | o pasto do lote conferido só quando recebe animal |
| 15 | o acerto de brinco lançado errado era recusado (ANTES_DA_IDENTIFICACAO) depois de uma troca posterior do brinco | MEDIA | `AJUSTE.valor_anterior`: as conferências pelo brinco de hoje não se aplicam ao mesmo acerto |
| 16 | a correção do sexo de um dos touros de um lote com vários touros era aceita, e a correção sem mudança da exposição refazia o animal como fêmea exposta | MEDIA | a linha de touro é de um macho (integridade, GENEALOGIA `TOURO_LINHA`; a trava recusa) |
| 17 | o lançamento sem a propriedade ia para a propriedade padrão de hoje | MEDIA | `EVENTO.propriedade` |
| 18 | a desmama ganhava a linha da mãe (e o registro DESMAMA dela, que conta nos indicadores) que o cadastro do bezerro só ganhou depois | MEDIA | `DESMAMA.maes` |
| 19 | a correção de cadastro do nascimento era recusada ("informe também a certeza") depois de outra correção de cadastro, posterior, apagar o nascimento e a certeza: o par era conferido no cadastro de hoje | MEDIA | `AJUSTE.valor_anterior`: o par (o dado e a certeza dele) do mesmo ajuste vale como o original gravou |
| 20 | o parto só de natimorto com o pasto informado, e a desmama do bezerro que já estava no pasto informado, eram recusados (PASTO_INATIVO) depois de desativar esse pasto, que não fica gravado | BAIXA | o pasto informado conferido só quando recebe animal (como o da compra, 14) |
| 21 | a correção de cadastro (castrado, reprodutor, partos, a chegada) era recusada pelas regras entre campos conferidas com o sexo ou o nascimento que uma correção posterior mudou (achado ao consertar o 19, mesma causa) | MEDIA | `AJUSTE.valor_anterior`: as regras entre campos do mesmo ajuste valem como o original as cumpria |

### 50.9 Decisões

- O valor de antes do ajuste depende também da data: sem mudar a data, a correção mantém o do original (e o VALOR_IGUAL e as
  conferências pelo brinco de hoje não se aplicam); com outra data, ele é refeito na posição nova, como no registro
  (`tests/correcao.contrato.test.js`).
- Os campos que a tela preenche pelo produto (lote, validade, modo e dose de referência) são informados: a entrada sem mudança
  os leva como foram gravados, e trocar só o produto pela mudança não os troca — na tela, trocar o produto troca o que veio do
  anterior (seção 54). A carência não é mais preenchida pela tela: vazia, o servidor a copia do produto (a marca
  `carencia_informada`, seção 54), e a correção para outro produto a refaz pelo produto novo (o nome, o fabricante, o custo, a
  conta e o nome da categoria no consumo passam a ser os do cadastro de hoje do produto novo: `tests/correcao.contrato.test.js`).
- O nascimento estimado pela idade em meses fica como data (ESTIMADA): a entrada leva a data gravada, e a correção da data do
  lançamento não a move.
- O papel do animal no lote da exposição segue o sexo do cadastro; a correção de cadastro que tiraria o sexo de um touro de um
  lote gravado é recusada pela trava (com o caminho: corrigir antes a exposição), em vez de a exposição guardar uma fêmea como
  touro.
- A entrada do gerador do teste aleatório (o pedido como foi aceito no registro) também é conferida em (b1): o reenvio de um
  cliente da API pode trazer campos vazios que o servidor completa (a propriedade, a certeza do pai no parto só de natimorto) ou
  sem efeito gravado (o pasto do lote que nenhum animal usou); o contrato vale para ele também.
- Metadados no oráculo: os identificadores das linhas de detalhe nas respostas das consultas (`weight_id`, `health_id`,
  `financial_id`, `weight_de`, `weight_ate` e outros), o `event_id` do substituto lido como o do original, os anexos que valem
  (os removidos ficam no original, como histórico) e, no payload, `justificativa` e `avisos_aceitos`.

### 50.10 As levas

- Leva de busca (sementes 610000 a 610999, 1.000 sementes × 100 passos, 4 processos): 59.078 comandos aceitos, 32.921
  recusados e 8 falhas, todas triadas — cada uma um defeito, consertado pela causa (seção 50.8, 11 a 18), com a regressão; o
  `src/` mudou durante a leva (o harness relê o código a cada semente), e as sementes depois de cada conserto rodaram com ele.
  O oráculo conferiu 37.255 correções sem mudança aceitas (22.074 pela entrada do servidor e 15.181 pela do gerador), 170
  recusas da seção 50.6, 1.665.515 consultas comparadas antes e depois da correção sem mudança e 19.484 correções de um campo
  aceitas (5.296 da data). Antes dela, as sementes fixas de `tests/fase2.fuzz.test.js` acharam o parto só de natimorto (10).
- Primeira leva de confirmação (a partir de 611000): parada na semente 611819 (o 19: o par do nascimento e da certeza), depois
  de 284 sementes; consertada, com a regressão — e, pela mesma causa, as regras entre campos (21).
- Segunda leva de confirmação (a partir de 612000): parada na semente 612769 (o 20: o pasto informado do parto só de
  natimorto), depois de 108 sementes; consertada, com a regressão — e, pela mesma causa, o pasto da desmama.
- Leva nova, limpa, com o código final (sementes 613000 a 613999, 1.000 sementes × 100 passos, 4 processos): 58.266 comandos
  aceitos, 33.396 recusados e 0 falhas. O oráculo conferiu 36.975 correções sem mudança aceitas (21.907 pela entrada do servidor
  e 15.068 pela do gerador), 116 recusas da seção 50.6, 1.709.406 consultas comparadas antes e depois da correção sem mudança e
  19.320 correções de um campo aceitas (5.178 da data).

## 51. O cliente não calcula (segunda convergência, etapa 2) — `tests/cliente.naocalcula.test.js`, `tests/apoio-naocalcula.js`; `FinancialService` (`vencimentos`), `Api` (`financeiro.vencimentos`), `Components` (`Registro`: "Dividir em parcelas"), `JavaScript` (`Fmt.instante`; `Fmt.diasEntre` saiu), `Animals`, `Import`, `Events` (a prévia da correção, seção 50), `Health` (a agenda pelo brinco da data)

Desenho-base, seções 16 e 17: o aparelho não recalcula número nem data do rebanho — o servidor dá o número e a data prontos, num
campo ou numa rota. A revisão final achava, rodada após rodada, uma tela que calculava no aparelho o que o servidor devia dar (a
prévia da correção somando o intervalo para a próxima aplicação; a agenda trocando o brinco da data pelo de hoje). Esta seção
troca o caso a caso por um teste que lê todo o código do aparelho.

**O leitor (`tests/apoio-naocalcula.js`).** Os `<script>` de cada `src/*.html` viram tokens (textos, modelos, expressões
regulares e comentários reconhecidos); cada token sabe a cadeia de funções nomeadas em que está. Duas regras:

| Regra | Acusa | Não acusa |
|---|---|---|
| DATA | `Date.parse`, `Date.UTC`, `new Date(...)`, `getTime`, `setDate`/`getDate` e afins, o dia ou a hora em milissegundos (86400000, 3600000), as funções de dias (`diasEntre`, `somarDias`, `addDays`), o ano, o mês ou o dia tirados do texto da data para conta (`Number(d.slice(…))`) | o texto da data só remontado para mostrar (`v.slice(8, 10) + '/' + …`) |
| NUMERO | a operação aritmética (`+ - * / %` e as compostas) em que um dos lados é número de domínio pelo nome: GMD, ganho, carência, UA, idade, dias, centavos, valor, total, peso, dose, custo, preço, quantidade, saldo, estoque, intervalo, prazo, lotação, área, taxa, média, cabeças, parcela, vencimento, arroba | a concatenação do rótulo (um dos lados é texto, modelo ou formatação `Fmt.*`), contar linhas (`.length`), a paginação (`por_pagina`) |

**O que pode ficar** (a lista do teste, curta e com o porquê de cada entrada; o teste falha quando aparece conta fora dela E
quando uma entrada deixa de ser usada): o desvio do relógio do aparelho para o do servidor (`Fmt.ajustarRelogio`: o "hoje" é o
do servidor); a formatação de um instante no fuso da fazenda (`Fmt.partes_`, `Fmt.instante`); a leitura do que foi digitado (a
data existe no calendário: `Fmt.ehData`); a formatação do peso na unidade escolhida (`Fmt.peso`, kg ou @) e dos centavos em reais
(`Fmt.dinheiro`); o carimbo de quando o aparelho guardou a cópia local ou o rascunho (`Store.gravarCache_`, `Rascunhos.salvar`:
metadado do aparelho); a ordenação das linhas da tabela (`UI.tabela`); e o desenho dos gráficos (`UI.barras_`, `UI.curvaPeso`:
a posição no SVG pelos valores do servidor).

**O que virou dado do servidor nesta etapa:**

| Onde | Antes, no aparelho | Agora |
|---|---|---|
| "Dividir em parcelas" (compra, venda, lançamento financeiro) | `Registro.vencimentos`: somava 7, 15 ou 30 dias, ou um mês (o último dia do mês mais curto), à primeira parcela | rota `financeiro.vencimentos` (consulta): `{primeiro (yyyy-MM-dd), quantas (1 a 120), intervalo: MES \| D30 \| D15 \| D7}` → `{datas}`; MES = `Utils.somaMeses`, os demais `Utils.somaDias`; recusa VALIDATION com o campo (`primeiro`, `quantas`, `intervalo`); sem sinal, a folha diz que os vencimentos vêm do servidor e não divide |
| `Fmt.diasEntre` | a diferença de datas (sem uso nas telas) | saiu |
| "Dados de …" nos arquivos exportados e na faixa sem conexão | `new Date(ms).toISOString()` no aparelho para formatar | `Fmt.instante(ms)` (aceita milissegundos) |
| A prévia da correção da sanidade (próxima aplicação) | somava o intervalo do protocolo à data da aplicação | seção 50: a prévia só formata a entrada do servidor (`evento.obter` → `correcao`) |
| A agenda sanitária | o brinco de hoje do animal | o brinco da data, do servidor (`x.brinco`), com o de hoje entre parênteses (seção 49) |

O teste também confere que o leitor acusa os casos que começaram a regra (a próxima aplicação somada, o GMD, o total em dinheiro, o
ano tirado do texto, a carência, a UA) e não acusa o rótulo, a contagem de linhas, a paginação e o modelo de texto (autoteste), e
que nenhuma tela de domínio (`Events`, `Health`, `Weights`, `Reproduction`, `Animals`, `Pastures`, `Dashboard`, `Import`,
`Settings`) tem achado.

**Limite do leitor.** Ele lê nomes: uma conta com variáveis de nome neutro (`a * b`) passa. Por isso a regra vale também na
revisão (desenho-base, seção 17), e a lista do que pode ficar não cresce calada.

## 52. Curral e tronco sem estado escondido (segunda convergência, etapa 2) — `Weights` (curral), `Reproduction` (tronco), `JavaScript` (`Rascunhos`: tentar de novo, `aoGuardar`; `App`: a faixa da falha do rascunho em qualquer tela); `tests/ui/curral.fuzz.test.js`, `tests/ui/apoio-curral.js`, `tests/ui/curral.fuzz.regressoes.test.js`

A seção 48 pôs o curral e o tronco sob um teste aleatório contra um modelo. A revisão seguinte ainda achou estados que o gerador
não criava. Esta etapa amplia o gerador e o oráculo para eles e conserta pela causa o que apareceu.

### 52.1 A regra nova: o bloco só sai com a chave guardada

A garantia "nada gravado duas vezes" (seção 48) supõe que a chave do bloco está no rascunho antes de o bloco sair. Com
localStorage, a gravação é síncrona. Sem ele (o rascunho no servidor, SP-06), `guardar(c, {imediato: true})` pode falhar
(transporte, falha interna, servidor ocupado, sem resposta). Antes, a falha só punha uma faixa e o bloco saía assim mesmo: se a
página fosse embora antes de o rascunho chegar ao servidor, a página nova lia a linha sem a chave, e ela saía com outra chave —
gravada duas vezes. Agora:

- o bloco que ainda não saiu (NOVO, ou AVISO com o aviso aceito) e cuja chave não ficou guardada NÃO sai: volta a NOVO, com a
  chave, as linhas na fila e o porquê na área de status (`[data-nao-guardado]`: "O envio de N pesagens não saiu: não foi
  possível guardá-lo antes (…). Toque em "Enviar" de novo."), e o envio para ali (`SEM_SINAL`);
- o bloco que já saiu antes (ENVIANDO ou SEM_SINAL: a chave foi guardada na primeira saída) sai de novo com ela, mesmo que a
  gravação do rascunho falhe agora;
- `guardar`/`guardarTronco` devolvem `{falhou: erro}` em vez de engolir a falha.

### 52.2 O rascunho no servidor que falha avisa em qualquer tela e vai de novo sozinho

Antes, a falha do envio ADIADO do rascunho ao servidor (1 s depois da mudança) só era ouvida pelo formulário de registro
(`Registro`): no curral e no tronco ninguém avisava, e o rascunho só ia de novo na próxima mudança da tela (o servidor ficava com
o rascunho velho, e a página que fosse embora perdia o que não chegou). Agora `App` ouve `Rascunhos.aoFalhar` em qualquer tela (a
faixa `rascunho-falhou`) e `Rascunhos.aoGuardar` (a faixa sai quando nenhum rascunho ficou com falha); e `Rascunhos` tenta de
novo sozinho 5 s depois de cada falha (`Util.adiar`, sem acumular).

### 52.3 O gerador novo

Além do que a seção 48 descreve:

- **O modo do rascunho**: `FUZZ_MODO=semLS` (o rascunho no servidor) ou `comLS` fixa o modo em todas as sementes; sem ele, 25%
  das sementes rodam sem localStorage (o sorteio de antes). Sem localStorage, a rede do teste também faz o rascunho falhar
  (segurado, transporte, falha interna, servidor ocupado, a resposta perdida depois de gravar, o pedido perdido) e a página ir
  embora de repente (`recarregarBrusco`: o envio do rascunho ao sair falha no transporte, e a página nova lê o rascunho do
  servidor).
- **A data passada com o brinco trocado ou reaproveitado depois**: as datas da sessão pesam mais nos dias das trocas do 0457
  (11/11 e 12/11) e antes delas (04/11).
- **"Substituir o peso" e o diagnóstico repetido com a linha anterior em qualquer estado** (`repetir`): o operador digita de novo o
  brinco de uma linha da sessão — na fila, num bloco no ar, sem confirmação, gravado, com aviso ou recusado, ou a pendente sem
  sinal.
- **Brinco conferido no campo e ainda não lançado + "Mudar"**: metade das mudanças de sessão vem depois de um brinco conferido e
  não lançado; às vezes a resposta da conferência fica no ar e chega na sessão nova; às vezes o mesmo brinco é lançado de novo na
  sessão nova.
- **A pendente sem sinal**: o sinal cai para várias conferências seguidas (`semSinal`); a pendente é resolvida depois pela
  conferência do mesmo brinco (que pergunta junto as pendentes) ou por "Conferir os brincos pendentes", ou barrada por outra linha
  do mesmo animal.

### 52.4 O oráculo novo

Além do da seção 48, a cada ação:

- **Nenhuma ação na tela altera um bloco no ar ou gravado**: nenhuma linha dele oferece "Tirar", "Corrigir o peso", "Corrigir o
  resultado", "Corrigir o brinco" ou "Está certo"; e as linhas dele (o animal e o valor) são as mesmas da hora em que saiu, até a
  resposta do servidor. O bloco que volta sem resposta do servidor só é aceito quando nenhum pedido com a chave dele saiu (52.1),
  e então a tela diz por quê.
- **Tudo o que a tela mostra do animal é o que o servidor deu para a data da sessão**: cada linha começa pelo brinco daquele dia
  (ou o código do animal sem brinco), com o de hoje entre parênteses; a mensagem do servidor na linha (o aviso, a recusa) nomeia o
  animal pelo brinco daquele dia; a conferência depois do Enter mostra o brinco, a categoria e o pasto do servidor na data (o
  estado vem de `animal.resolver` com `ids`, fora da rede da página; os animais em que outro usuário mexeu ficam de fora da
  conferência, porque o aparelho guarda a resposta de antes); "Corrigir o resultado" põe no campo o texto digitado na linha.
- **O aviso de substituição em todo caminho que substitui**: no tronco, o diagnóstico repetido ainda do aparelho e "Corrigir o
  resultado" mostram "o novo resultado substituiu o anterior"; no curral, a pergunta do repetido diz "Substituir pelo peso novo".
- **A pendente com resposta**: depois de "Conferir os brincos pendentes" com o servidor respondendo, só fica pendente a linha cujo
  texto o servidor não acha (ou acha fora do rebanho na data) ou a barrada por outra linha do mesmo animal ainda do aparelho.
- **Sem localStorage**: o rascunho do servidor é o estado da tela antes de recarregar, sair e terminar (lido fora da rede da
  página); o rascunho que falhou tem a faixa na tela; a página que foi embora de repente recarrega exatamente o rascunho do
  servidor (o modelo adota o que não chegou como perdido — e uma linha perdida assim nunca pode estar gravada).
- A recusa que chega enquanto o rascunho assenta (antes de "Terminar") aparece antes de o operador decidir.

### 52.5 Regressões (`tests/ui/curral.fuzz.regressoes.test.js`)

Os testes 7 e 8 (curral e tronco, sem localStorage) falham com o `src/` de antes da etapa (commit `8b6b4c3`) e passam agora:

- 7: com o rascunho no servidor falhando, "Enviar" não manda nada ao servidor (a linha volta à fila, com o porquê e a faixa); a
  página vai embora de repente; a página nova tem a linha na fila; "Enviar" grava uma vez, com uma chave só;
- 8: a falha do rascunho adiado põe a faixa no curral e no tronco; sem outra mudança na tela, o rascunho vai de novo sozinho, a
  faixa sai e o rascunho do servidor é o da tela.

### 52.6 Decisões

- A pergunta da conferência leva junto as pendentes sem sinal (seção 49); sem resposta dela, a linha nova fica pendente mesmo
  que o texto digitado já fosse conhecido do aparelho — a decisão do repetido (substituir ou outra pesagem) espera as pendentes,
  para não depender de qual resposta chega primeiro. O modelo do teste segue a mesma regra.
- Depois de a página ir embora de repente sem localStorage, a confirmação que não chegou ao rascunho do servidor volta a ser
  incerta: o bloco gravado que o rascunho ainda diz "enviando" aparece "sem confirmação" e é conferido pela chave (nunca sai com
  outra). O que foi digitado e não chegou ao servidor se perde — a faixa já pedia "não feche a tela antes de enviar".

### 52.7 As levas

- Levas de busca, com o gerador novo (sementes 2000 a 2039 e 4000 a 4039 sem localStorage, 3000 a 3039 e 5000 a 5039 com ele,
  40 ações): as falhas foram todas do próprio teste (o modelo da conferência que pergunta junto as pendentes, a chave anotada
  no "Terminar", a recusa que chega enquanto o rascunho assenta, a falha de rede que sobrava para a página nova, a espera da
  conferência segurada de propósito) — o modelo foi acertado em cada uma, sem afrouxar o oráculo. Os dois defeitos desta etapa
  (52.1 e 52.2) foram consertados antes das levas, lendo o código pelas garantias novas, e confirmados pelas regressões 7 e 8.
- Leva limpa com o código final: 152 sementes × 40 ações sem localStorage (10000 a 10151), 152 × 40 com localStorage (20000 a
  20151), 32 × 100 sem localStorage (30000 a 30031) e 32 × 100 com localStorage (40000 a 40031), 4 processos: 368 sementes, 0
  falhas. O oráculo fez 21.609 verificações (5.133 depois de o tempo passar, a do "nada preso") com 7.216 linhas gravadas;
  conferiu 270.365 rótulos de linha pelo brinco da data (10.210 numa data com o brinco trocado ou reaproveitado depois), 8.169
  mensagens do servidor nomeando o animal pelo brinco da data, 4.906 conferências do brinco (brinco, categoria e pasto do
  servidor na data) e 19.784 vezes um bloco no ar ou gravado intocado pela ação. O gerador fez 2.308 substituições e 633 "pesar
  de novo" (8 com a decisão refeita porque a linha anterior mudou enquanto a pergunta estava na tela), 390 brincos repetidos de
  uma linha num bloco no ar, sem confirmação, gravado ou com aviso e 105 de uma pendente sem sinal, 1.273 lançamentos sem resposta
  do servidor (565 quedas de sinal), 43 pendentes resolvidas pela conferência do mesmo brinco, 183 conferências das pendentes (105
  pendentes barradas por outra linha do mesmo animal), 338 mudanças de sessão (173 com um brinco conferido e não lançado, 87 com ele
  lançado de novo na sessão nova e 75 com a resposta da conferência chegando na sessão nova); e, sem localStorage, 180 páginas que
  foram embora de repente (70 perderam o que não tinha chegado ao servidor, sem nada gravado a mais), 1.130 rascunhos do servidor
  conferidos com a tela, 127 falhas do rascunho avisadas na tela e 12 blocos que não saíram por falta da chave guardada.

## 53. Conserto da rodada 1 da segunda convergência — `ReproductionService` (o diagnóstico sem estação, a previsão nível 3), `Correcao` (`entrada`: a dose por peso digitada, o parto pelo payload; `montar`: o item pelo animal e pelo campo; `REPRODUCAO.estacao`), `EventService` (o payload `doses_informadas`, `pasto_crias_informado` e `racas_informadas`; o lote e a validade da entrada sem movimento; o produto que sai na correção; `conferirEstoqueSem`; `propostas` saiu do `evento.obter`), `HealthService` (a agenda desde o início do protocolo; `PRODUTO_EM_USO` com a compra), `ImportService` (o desfazer com a contagem), `EventCatalog` (a ajuda do lote), `Api` (o rascunho por versão), `JavaScript` (`Rascunhos`: a versão de cada envio, o índice que falhou sozinho), `Components` (`Registro`: só sai com a chave guardada), `Weights` (o curral: `darAnimal`, o rótulo da pendente, o botão das pendentes com resposta), `Reproduction` (o tronco: o rótulo, o botão, o contador); `tests/convergencia2.r1.test.js`, `tests/ui/convergencia2.r1.test.js`, `tests/apoio-fuzz.js`, `tests/ui/curral.fuzz.test.js`, `tests/ui/apoio-curral.js`

Depois da primeira convergência (o oráculo de tempo, o resolvedor único e o fuzz do curral), a revisão achou 17 problemas (7 altos),
de duas classes: o fato congelado na correção (refazer pelo cadastro ou pelo estado de hoje o que o registro gravou, ou recusar
por uma regra que só o estado de hoje quebra) e estados do curral, do tronco e do rascunho que o teste aleatório da interface não
gerava. Cada achado tem um teste que falha com o `src/` de antes (commit `67ac9de`) e passa agora; o conserto está na causa, e o
oráculo que deixou o defeito passar foi estendido (53.3).

### 53.1 Os achados e os consertos

| # | Achado | Gravidade | Conserto (a causa) | Teste |
|---|---|---|---|---|
| 1 | O diagnóstico sem estação (o padrão do tronco) contava como o último diagnóstico de toda estação cuja faixa `[início, fim + dias]` o cobria: a estação anterior ganhava prenhez e perda gestacional falsas | ALTA | `expostasDaEstacao_`: o diagnóstico sem estação é da exposição mais recente da fêmea antes dele (de qualquer estação ou sem estação) — a mesma regra do parto | `tests/convergencia2.r1.test.js`, achado 1 |
| 2, 3 | A dose de um animal digitada na aplicação por peso sumia da entrada da correção: a correção só da data ou da dose por kg a refazia pelo peso (a saída do frasco e o custo mudavam) ou era recusada (SEM_PESO) | ALTA | o payload guarda de quem a dose foi digitada (`doses_informadas`); `Correcao.entrada` a leva como foi gravada, e só a proposta pelo peso fica vazia | achados 2 e 3 (com e sem peso) |
| 4 | Lote e validade na entrada de insumo de um produto sem controle de estoque eram aceitos e descartados | ALTA | o lote e a validade só ficam no movimento: sem ele (o controle do produto, ou `com_movimento` congelado), CAMPO_NAO_SE_APLICA, também na revisão; a ajuda do campo diz | achado 4 |
| 5 | Sem localStorage, o pedido de rascunho que chegava atrasado ao servidor apagava a chave do bloco já gravado (a linha voltava "na fila" e gravava duas vezes) | ALTA | o rascunho no servidor vale pela versão, não pela ordem de chegada (53.2) | `tests/ui/convergencia2.r1.test.js`, achado 5 (curral e tronco); `tests/convergencia2.r1.test.js`, achado 5 (servidor) |
| 6 | O formulário de registro enviava o comando sem a chave guardada no rascunho (a regra 52.1 valia só no curral e no tronco) | ALTA | `Registro.enviar`: o que ainda não saiu só sai com a chave guardada; senão volta à edição com o porquê (`[data-nao-guardado]`) e "Enviar de novo" | `tests/ui/convergencia2.r1.test.js`, achado 6 |
| 7 | Na correção de cadastro com dois dados do mesmo animal, a mudança achava o item só pelo animal (tirava ou trocava o dado errado) | ALTA | `Correcao.montar`: o item pelo animal e pelo campo; sem o campo, com mais de um dado do animal, VALIDATION `MUDANCA_AMBIGUA` | achado 7 |
| 8 | Agenda: o protocolo cadastrado hoje deixava o animal nunca aplicado vencido desde a entrada no rebanho | MEDIA | `HealthService.vencimento`: o dia em que se tornou elegível inclui o início do protocolo (05, seção 4.7: o protocolo ativo); na dose única, o vencimento nunca é antes dele | achado 8 |
| 9 | Parto: a entrada da correção comparava o pasto e a raça das crias com o estado de HOJE da mãe | MEDIA | o payload guarda o que foi digitado (`pasto_crias_informado`, `racas_informadas`); a entrada lê só os fatos gravados; `propostas` saiu do `evento.obter` | achado 9 |
| 10 | A estação usada no original dispensava FORA_DA_ESTACAO também com outra data | MEDIA | a regra entrou no ponto único: `Correcao.CONGELADOS['REPRODUCAO.estacao']` (REGRA; depende da estação, do subtipo e da data) | achado 10 |
| 11 | A unidade do produto mudava depois de uma compra sem movimento, e a correção reescrevia a descrição da compra | MEDIA | `PRODUTO_EM_USO` conta também o lançamento com o produto (a compra do insumo) | achado 11 |
| 12 | Curral: "Corrigir o brinco" punha na fila uma segunda linha do mesmo animal (o servidor recusava o bloco inteiro: ANIMAL_REPETIDO) | MEDIA | uma função para todo caminho que dá o animal a uma linha (`darAnimal`: a pendente conferida e "Corrigir o brinco"): outra linha do mesmo animal ainda do aparelho barra; a que já saiu pede "Está certo" | `tests/ui/convergencia2.r1.test.js`, achado 12 |
| 12b | (achado pelo teste aleatório estendido, semente 70005; a mesma causa do 12 por outro caminho) A linha que voltava de um bloco desfeito (o aviso e "Corrigir o peso" ou "Tirar" outra linha dele) e a de "Pesar de novo" do mesmo animal saíam no mesmo bloco: o servidor recusava o bloco inteiro (ANIMAL_REPETIDO) | MEDIA | a garantia no ponto único em que o bloco nasce (`uidsDoBloco`, curral e tronco): um lançamento leva cada animal uma vez só, e a segunda pesagem ou o segundo diagnóstico do mesmo dia sai no bloco seguinte, com a confirmação do servidor | `tests/ui/convergencia2.r1.test.js`, achado 12 (outro caminho) |
| 13 | A pendente sem sinal aparecia "brinco não encontrado", sem o porquê, e "Conferir os brincos pendentes no servidor" sem resposta não dizia nada | MEDIA | o rótulo pelo porquê (`rotuloEstado`: "pendente: a conferir no servidor", "não entra na pesagem/no diagnóstico", "brinco não encontrado"), a mensagem da pendente e o status próprios; o toque sem resposta avisa que as pendentes continuam à espera | achado 13 (curral e tronco) |
| 13b | (achado pelo teste aleatório estendido, semente 80028; a mesma causa do 13 por outro caminho) Com a resposta do servidor perdida, o toque em "Conferir os brincos pendentes no servidor" ficava sem resposta na tela até o prazo do aparelho (45 s), e o toque repetido pedia de novo | MEDIA | o botão tem o estado do pedido no ar (`ui.pendentesNoAr`, curral e tronco): "Conferindo os brincos pendentes no servidor…", travado e `aria-busy`, até a resposta ou o prazo; depois, o aviso do 13 | `tests/ui/convergencia2.r1.test.js`, achado 13, a resposta perdida (curral e tronco) |
| 14 | Sem localStorage, com a falha só no índice dos rascunhos, a nova tentativa não mandava nada (a faixa ficava para sempre e o Início não listava o rascunho) | MEDIA | `Rascunhos`: o índice que falhou fica pendente (`indiceFalhou`) e vai de novo sozinho, também ao sair da página | achado 14 |
| 15 | A previsão de parto só pela exposição (nível 3) era a janela sem a margem | BAIXA | `previsaoParto`: início + dias − tolerância a fim + dias + tolerância (CONTRATOS, seção 40), a mesma janela dos indicadores; o alerta de prenhez vencida conta do fim dela | achado 15 |
| 16 | O comando que TIRA o movimento de um dia contado (desfazer a importação da sanidade; a correção para outro produto ou para o nome livre) só era barrado pela trava, com um texto que não servia | BAIXA | o motor confere também o produto que sai na correção (`produtosQueSaem_`) e o estoque sem os eventos desfeitos (`EventService.conferirEstoqueSem`, no desfazer), com CONTAGEM_POSTERIOR e o caminho certo de cada comando ("desfaça a importação", "estorne o lançamento", "grave este lançamento") | achado 16 |
| 17 | Tronco: o contador contava como diagnosticadas as linhas que não entram no diagnóstico | BAIXA | o contador conta as fêmeas achadas (como o curral conta os animais), cada uma pelo último resultado | achado 17 |

### 53.2 Regras novas

- **O rascunho no servidor vale pela versão.** `rascunho.salvar` e `rascunho.remover` recebem `versao` (número crescente que o
  aparelho dá a cada envio: o carimbo do relógio, nunca menor que a última versão vista); o servidor guarda a versão e não muda
  nada com um pedido de versão igual ou menor (`{obsoleto: true}`). O removido fica como marca com a versão (não conta no limite
  de rascunhos e vence em 30 dias), para o salvar atrasado não o ressuscitar. `rascunho.obter` devolve a versão guardada, e o
  aparelho nunca dá uma menor que ela. Sem versão (o cliente de antes), o último a chegar vence, como antes.
- **O índice dos rascunhos que falhou vai de novo sozinho** (52.2 valia só para o rascunho): a nova tentativa manda o índice dos
  rascunhos que chegaram sem ele.
- **Nenhum formulário sai sem a chave guardada** (52.1 em todo caminho): o curral, o tronco e o formulário de registro.
- **O payload guarda o que foi digitado quando o valor gravado não diz**: `doses_informadas` (a aplicação por peso),
  `pasto_crias_informado` e `racas_informadas` (o parto). A entrada da correção lê só os fatos gravados.
- **O diagnóstico sem estação é da exposição mais recente da fêmea antes dele** (a regra do parto).
- **A agenda: elegível desde que o protocolo vale** (o cadastro dele, ou a primeira aplicação com ele, se antes).
- **A estação do original vale só com a mesma data** (`REPRODUCAO.estacao` na tabela B, seção 50.4: 23 chaves, 5 REGRA).
- **O lote e a validade da entrada só com o movimento.**
- **A unidade do produto não muda depois da primeira compra**, também a sem movimento.
- **O comando que tira o movimento de um dia contado é recusado pelo motor** (CONTAGEM_POSTERIOR), com o caminho do comando.
- **A linha do curral que ganha um animal passa pela regra do repetido em todo caminho** (`darAnimal`), e **um bloco nunca
  leva o mesmo animal duas vezes** (`uidsDoBloco`, no curral e no tronco): a segunda linha do animal sai no bloco seguinte.

### 53.3 Os oráculos estendidos

- **O teste aleatório de domínio** (`tests/apoio-fuzz.js`, `oraculoCorrecao`): a correção de um campo ganhou a dose por kg da
  aplicação por peso (a dose digitada e o que não depende da dose ficam), na correção de cadastro com dois dados do mesmo animal
  a mudança de um dado como está (nada muda) e tirar um dado (os outros ficam, linha a linha); na correção da data, a dose
  digitada por peso fica (pelo pedido aceito do gerador) e o pasto das crias do parto — o digitado fica, o vazio segue o da mãe
  na data nova. O modelo da agenda (`modeloAgenda`) vence o nunca aplicado no início do protocolo. O efeito da entrada de estoque
  confere o lote e a validade no movimento, e que a entrada sem movimento não aceitou lote. O gerador deixa o lote em branco no
  produto sem controle de estoque (quase sempre; às vezes manda e espera a recusa). A correção da dose por kg que muda a quantidade
  que saiu do frasco antes de uma contagem do estoque é recusada com CONFLICT CONTAGEM_POSTERIOR, como manda o desenho (seções 44
  e 50.5): o oráculo a aceita como recusa do desenho (`soContagemPosterior`) e a conta. A leva achou a lacuna (semente 7600019:
  0,01 → 0,03 mL/kg numa medicação de 18/09, com a contagem de 13/11) — erro do modelo, não do sistema —, e foi refeita do começo
  com o oráculo acertado.
- **O oráculo de tempo** (`tests/apoio-fuzz.js`, `protocolosEm`): a impressão digital do protocolo leva o início de vigência
  (o cadastro, ou a primeira aplicação vigente, se antes). Com o achado 8, o vencimento do animal nunca aplicado depende desse
  início, e a aplicação retroativa (ou o estorno dela) noutro animal o move: ela alcança a linha de cada animal do protocolo, por
  desenho (05, RN-058). A leva achou a lacuna (sementes 720208, 720241 e 720043: a agenda de um animal mudava com a aplicação
  ou o estorno noutro, e a impressão não mudava); a leva foi refeita com o oráculo estendido.
- **O teste aleatório do curral e do tronco** (`tests/ui/curral.fuzz.test.js`, `tests/ui/apoio-curral.js`): o rascunho no
  servidor também chega atrasado (`segurarAntes`: depois dos mais novos) e falha só no índice (a falha mira `rota` e `chave`);
  "Corrigir o brinco" usa metade das vezes o brinco de outra linha da sessão; o oráculo confere, a cada ação, que nenhum bloco repete
  animal e que o servidor nunca recusa por ANIMAL_REPETIDO; que "Corrigir o brinco" para o animal de outra linha ainda do
  aparelho é barrado (e o de uma linha que já saiu pede "Está certo"); que a
  pendente sem sinal se lê "pendente: a conferir no servidor"; que o contador do tronco conta as fêmeas achadas; que o toque em
  "Conferir os brincos pendentes" sem resposta do servidor diz na tela que elas continuam à espera (com a resposta perdida, até
  o prazo, o botão diz "Conferindo…"; depois, o aviso); e, sem localStorage, que nada
  fica preso depois de o servidor voltar (o rascunho sem falha) e que o índice do servidor lista a sessão.

### 53.4 Decisões

- A dose por peso digitada, o pasto e a raça das crias digitados ficam no payload (um campo novo, não uma coluna): a tabela não
  mudou, e o lançamento gravado antes deste conserto é lido como "proposto" (não há dados de produção anteriores).
- `propostas` saiu do `evento.obter` (nenhuma tela o usava desde a seção 50): era o estado de hoje da mãe.
- A mudança da correção de cadastro sem o campo, com dois dados do mesmo animal, é recusada (`MUDANCA_AMBIGUA`) em vez de
  escolher um dos dois.
- A versão do rascunho é o carimbo do aparelho (já usado no `salvo_em`; seção 51, lista do que pode ficar): o pedido atrasado é
  sempre de uma versão menor. O aparelho que recarrega lê a versão guardada e nunca dá uma menor que ela.
- O início do protocolo é um fato do rebanho (o cadastro, ou a primeira aplicação vigente com ele, se antes; 05, RN-058): a
  aplicação retroativa noutro animal, ou o estorno da primeira, move o vencimento de todo animal nunca aplicado do protocolo.
  O oráculo de tempo o trata assim (53.3), em vez de esperar que a linha de cada outro animal fique igual.
- As duas linhas do mesmo animal na fila (a que voltou de um bloco desfeito e a de "pesar de novo", as duas decididas pelo
  operador) continuam: o que não pode é o mesmo animal duas vezes no mesmo lançamento, e cada uma sai no seu bloco, com o aviso
  da pesagem (ou do diagnóstico) repetida do dia.

### 53.5 As levas


- Levas de antes do reinício do contêiner (com o código intermediário): a do domínio (a partir de 720000) achou a lacuna do
  oráculo de tempo (53.3; sementes 720208, 720241 e 720043), e as do curral e do tronco (a partir de 70000 e 80000) acharam o 12b
  (semente 70005) e o 13b (semente 80028), todos consertados pela causa com a regressão. O reinício matou as levas refeitas.
- Teste aleatório do curral e do tronco, com o código final, 40 ações por semente (2 processos, em paralelo com o de domínio):
  50 sementes sem localStorage (91000 a 91049) e 50 com localStorage (92000 a 92049), 0 falhas. Sem localStorage: 2.339
  verificações do oráculo, 769 linhas gravadas, 1.870 blocos que saíram conferidos intocados, 262 rascunhos do servidor
  conferidos com a tela, 23 rascunhos que chegaram atrasados (`segurarAntes`) e 12 falhas só do índice (transporte, falha
  interna, ocupado, resposta e pedido perdidos), 50 falhas do rascunho avisadas, 5 blocos que não saíram por falta da chave
  guardada, 36 páginas que foram embora de repente (12 perderam o que não tinha chegado ao servidor, sem nada gravado a mais),
  589 conferências de "nada preso depois de o servidor voltar", 40 "Corrigir o brinco" (13 barrados por outra linha do mesmo
  animal, 7 com o aviso de pesar de novo), 357 rótulos de pendente sem sinal, 936 contadores do tronco conferidos e 20 toques
  em "Conferir os brincos pendentes" (11 sem resposta, avisados). Com localStorage: 2.383 verificações, 834 linhas gravadas,
  2.147 blocos conferidos intocados, 31 "Corrigir o brinco" (9 barrados, 9 com o aviso), 400 rótulos de pendente, 1.046
  contadores do tronco e 14 toques nas pendentes (7 sem resposta). Nas duas, nenhum bloco com animal repetido nem recusa
  ANIMAL_REPETIDO.
- Teste aleatório de domínio, com o código final e o oráculo acertado (7600000 a 7600299, 300 sementes × 100 passos, 4
  processos): 17.395 aceitos, 9.949 recusados, 0 falhas. O oráculo da correção aceitou 11.342 correções sem mudança (6.714 pela
  entrada do servidor, 4.628 pela do gerador; 41 recusas documentadas) e 4.343 mudanças de um campo (1.588 da data; 8 da dose
  por kg aceitas e 1 recusada pela contagem posterior; 7 dados tirados da correção de cadastro com dois dados do animal; 3 doses
  digitadas por peso conferidas; 96 pastos de crias na correção da data do parto, 40 digitados e 56 pela mãe na data nova) e
  comparou 508.977 consultas; a agenda conferiu 96.831 vencimentos no início do protocolo e 213.565 pendências; a viagem no
  tempo comparou 2.031.536 unidades; o resolvedor conferiu 169.967 textos. A primeira tentativa (o mesmo intervalo, com o
  oráculo de antes) parou na semente 7600019 (53.3), refeita do começo.

## 54. Conserto da rodada 2 da segunda convergência — `ReproductionService` (o dono do aborto, a exposição em curso na previsão, `abortos` nos indicadores), `AuditService` (o cabeçalho da aplicação e o método da pesagem e da desmama na mesma linha do lançamento, a dose × a base do rateio e a soma das doses, o lote da saída, o rateio × o modo; a trava recusa a correção sobre o que ela lê quebrado: `lidaPelaCorrecao`), `Correcao` (as marcas do digitado nos valores congelados; a certeza apagada junto fora da entrada; `MUDANCA_SEM_ITEM`; a venda por cabeça congelada; o pasto do parto só de natimorto), `EventService` (o payload `quantidade_informada`, `carencia_informada`, `fabricante_informado`, `proxima_informada` e `pasto_destino_id` do parto sem cria viva; o intervalo do protocolo congelado também com a próxima digitada; o pasto informado da desmama gravado com o bezerro já nele; a raça da ficha mantida na correção; as mensagens do par do dado e da certeza), `FinancialService` (`bases_congeladas` 'CABECAS'), `EventCatalog` (a ajuda da carência), `Components` (`preencherDoProduto_`: trocar o produto, o modo ou o protocolo troca o que veio do anterior; a carência fica com o servidor), `Health` (a aplicação dos pendentes sem a carência), `Reproduction` (a estação do diagnóstico pelo filtro; o tronco: a recusa do servidor, a barrada, o "Terminar", a volta à fila guardada, a marca `naoEntra` limpa), `Weights` (o curral: o mesmo, e o "Corrigir o brinco" recusado), `JavaScript` (`Rascunhos`: a falha só de remoção avisa a remoção); `tests/convergencia2.r2.test.js`, `tests/ui/convergencia2.r2.test.js`, `tests/apoio-fuzz.js`, `tests/ui/curral.fuzz.test.js`, `tests/ui/apoio-curral.js` (a recusa na rede do teste)

Depois da rodada 1 da segunda convergência, a revisão achou 17 problemas (10 altos, 6 médios e 1 baixo; os achados 2 e 6 são o
mesmo defeito, visto por duas lentes), das mesmas duas classes: o fato congelado na
correção (o valor que o original copiou, derivou ou recebeu digitado, refeito pelo estado de hoje ou pela entrada errada) e
estados do curral e do tronco que o teste aleatório da interface não gerava. Cada achado tem um teste que falha com o `src/` de
antes (commit `5e69ebf`) e passa agora; o conserto está na causa, e o oráculo que deixou o defeito passar foi estendido (54.3).

### 54.1 Os achados e os consertos

| # | Achado | Gravidade | Conserto (a causa) | Teste |
|---|---|---|---|---|
| 1 | O aborto entrava na estação pela faixa de datas: o da prenhez da estação anterior virava o desfecho da fêmea na seguinte (parição e perda erradas), e a previsão de parto zerava a exposição em curso | ALTA | `donoDoAborto_`: o aborto é da estação dona da prenhez que ele encerra (o último diagnóstico positivo do ciclo, ou a exposição mais recente antes dele) — a regra do parto e do diagnóstico sem estação; o aborto seguido de diagnóstico positivo da mesma estação não é o desfecho; a exposição em curso no parto ou no aborto continua no ciclo novo, a partir dele | `tests/convergencia2.r2.test.js`, achado 1 |
| 2, 6 | A dose mexida à mão na aplicação por peso passava calada (a base do rateio do consumo é cópia dela), e a correção sem mudança (ou só da anotação) espalhava a dose adulterada no custo; também calados o lote, o fabricante, a via e o veterinário diferentes entre as linhas e o lote da saída ≠ o da aplicação | ALTA | a verificação confere o cabeçalho da aplicação em toda linha (`CABECALHO_SANIDADE`, pela maioria das linhas), a base do rateio do consumo = a dose de cada animal (`BASE_DOSE`), a soma das doses = a saída quando a quantidade não foi informada (`SOMA_DOSES`, pela marca `quantidade_informada`), o lote e a validade da saída (`SAIDA_LOTE`) e o rateio × o modo (`RATEIO_MODO`); a trava recusa a correção do lançamento cuja fonte que ela lê está quebrada (`lidaPelaCorrecao`) | achados 2 e 6, e 6 (as cópias do cabeçalho) |
| 3 | O método mexido à mão numa linha da pesagem ou da desmama passava calado; a entrada lê o método da primeira linha e a correção sem mudança o espalhava (o GMD sumia) | ALTA | o método é do lançamento na PESAGEM e na DESMAMA (`METODO_DO_LANCAMENTO`): a linha diferente da maioria é COPIAS; a correção sobre ela é recusada | achado 3 |
| 4 | O pasto de destino da desmama não ficava gravado com o bezerro já nele: o estorno da transferência anterior deixava o desmamado no pasto antigo em silêncio, e as duas entradas sem mudança gravavam fatos diferentes | ALTA | o pasto informado fica gravado também com o bezerro já nele (origem = destino, sem estada nova): a linha do tempo confere a origem, e o fato que tiraria o bezerro dele naquele dia é recusado (ORIGEM_DIVERGENTE); a entrada lê o pasto das linhas | achado 4 |
| 5 | A correção do lançamento que criou o animal (rebanho inicial, compra, outra entrada, parto) desfazia a raça corrigida na ficha, mesmo sem mudança | ALTA | a raça vai para o cadastro só quando a correção a muda em relação à que o original deu ao animal (`racaMudou_`, os atributos da criação) | achado 5 |
| 7 | Trocar o produto (ou o protocolo) na aplicação mantinha a carência, a dose, o lote e a validade do anterior — no lançamento novo e na correção | ALTA | a tela troca o que veio do produto (ou do protocolo) anterior — o campo vazio ou ainda com o valor dele — e mantém o digitado; a carência não é mais preenchida no aparelho: vazia, o servidor a copia do produto (`carencia_informada` false), e a entrada da correção a leva vazia, para acompanhar o produto | `tests/ui/convergencia2.r2.test.js`, achado 7 |
| 8 | Fêmeas → "Diagnóstico": o aparelho escolhia a estação pela data de hoje, e o diagnóstico ia para a estação errada | ALTA | a estação é a do filtro da lista ("Expostas na estação"); sem ele, o diagnóstico vai sem estação, e o servidor o dá à exposição mais recente da fêmea (53.2) | achado 8 |
| 9 | A venda que o servidor dividiu por cabeça (um animal sem pesagem até a data) passava a ser dividida pelo peso estimado depois de uma pesagem retroativa | ALTA | `VENDA.bases_estimadas` congela também a divisão por cabeça (`bases_congeladas` 'CABECAS') | achado 9 |
| 10 | Os valores congelados não liam a marca do digitado: apagar na correção a dose, o pasto, a raça ou a carência digitados mantinha o digitado (marcado como proposto) | ALTA | `Correcao.CONGELADOS`: a dose por peso, o pasto e a raça das crias, a carência e o fabricante só têm cópia quando o original os propôs (`doses_informadas`, `pasto_crias_informado`, `racas_informadas`, `carencia_informada`, `fabricante_informado`); o digitado apagado é refeito como no registro; a entrada leva o fabricante digitado | achado 10 |
| 11 | O pasto informado da desmama com o bezerro já nele e o do parto só de natimorto sumiam da entrada da correção (a correção da data ou o natimorto que vira cria viva punham o animal em outro pasto) | MEDIA | a desmama: o 4; o parto sem cria viva guarda o pasto digitado no payload (`pasto_destino_id`), e a entrada o leva; nenhum dos dois conta como pasto usado pelo original (a correção que passa a levar animal para ele confere se está ativo) | achado 11 |
| 12 | Na correção de cadastro que apagou a mãe, o pai ou o nascimento, a certeza apagada junto vinha na entrada como digitada, e a mudança que a tirava era aceita sem efeito (o teste aleatório falhava: CORRECAO:B2) | MEDIA | a certeza apagada junto (a derivada) fica fora da entrada; tirar o que o lançamento não tem é VALIDATION `MUDANCA_SEM_ITEM`, com o porquê ("a certeza do pai sai junto com o pai") | achado 12 |
| 13 | A correção que digitava a próxima aplicação apagava do payload o intervalo congelado; a seguinte, que voltava à proposta, usava o intervalo de hoje | MEDIA | o intervalo do protocolo fica no payload também com a próxima digitada, com a marca `proxima_informada`; a verificação e a entrada leem a marca | achado 13 |
| 14 | Sem localStorage, "Terminar" com a remoção do rascunho do servidor sem chegar terminava a sessão (e a faixa dizia "não feche antes de enviar"); a que voltava do rascunho enviava o descartado | MEDIA | o "Terminar" só termina com o servidor confirmando a remoção: sem ela, a sessão continua, a tela diz por quê e o rascunho volta a ser o da tela; a faixa da falha só de remoção diz que é a remoção | `tests/ui/convergencia2.r2.test.js`, achado 14 (curral e tronco) |
| 15 | A recusa do servidor ao resolvedor (a data futura, o limite, o acesso) aparecia como falta de sinal: as linhas ficavam pendentes para sempre, e "Tentar de novo" repetia a recusa | MEDIA | `recusou(e)`: a recusa (o código do servidor) não é falta de sinal — a nota da data, a conferência, a linha e o "Corrigir o brinco" do curral dizem o porquê e o caminho ("Mudar data"), e a linha sai da espera ("recusada pelo servidor") | achado 15 (curral e tronco; o "Corrigir o brinco" achado pelo teste aleatório estendido) |
| 16 | A pendente barrada por outra linha do mesmo animal, depois da resposta do servidor, aparecia "a conferir no servidor (sem resposta na hora)", com o botão que não resolvia | MEDIA | a marca própria (`barrada`): o rótulo "barrada: o animal já tem outra linha", o status "tire uma das duas" e o botão das pendentes só para as que esperam sinal | achado 16 (curral e tronco) |
| 17 | As mensagens do par do dado e da certeza na correção de cadastro usavam o nome técnico do campo e mandavam "informar" o que o dono apagou | BAIXA | `PAR_CERTEZA`: em português do pecuarista, com o conselho que leva à solução ("o pai não fica sem a certeza: diga se ele é confirmado ou estimado, ou apague também o pai") | achado 17 |

Achado pelo teste aleatório do curral estendido (a semente fixa 14 passou a gerar outra sequência, e o defeito vinha da etapa 2,
seção 52): sem localStorage, o envio que não saía por falta da chave guardada — o rascunho chegava ao servidor com o bloco saindo e
só o índice falhava — voltava à fila na tela e não era guardado de novo: o servidor ficava com o bloco "saindo" que a tela não tinha
(recarregada a página, ele saía sozinho, depois de a tela dizer que não tinha saído). Conserto: a volta à fila também é guardada
(`guardar`/`guardarTronco` no mesmo ponto, curral e tronco); teste: `tests/ui/convergencia2.r2.test.js`, "fuzz do curral
estendido, semente 14" (curral e tronco), que falha com o `src/` de antes.

Achado também pelo teste aleatório estendido (semente 95022, na leva sem localStorage): a linha da fêmea que não entra (morta na
data), conferida de novo na data nova e recusada pelo servidor, se lia "não entra no diagnóstico" com a mensagem da recusa — a
marca `naoEntra` da data antiga ficava. Conserto: a data nova e a recusa limpam a marca (curral e tronco); teste:
`tests/ui/convergencia2.r2.test.js`, "fuzz do curral estendido, semente 95022", que falha sem o conserto. A leva foi refeita do
começo.

Do achado 6, ficam caladas por desenho as adulterações da própria fonte, sem cópia que as confira (a validade do movimento de
entrada, a idade da gestação no diagnóstico, a dose de referência e o método da castração no payload, o texto da descrição do
consumo): a verificação confere a cópia contra a fonte, e o dado que só existe num lugar é o fato (REFUTADO nessa parte).

### 54.2 Regras novas

- **O aborto é do dono da prenhez que ele encerra** (o último diagnóstico positivo do ciclo antes dele, ou a exposição mais
  recente), a mesma regra do parto e do diagnóstico sem estação; um registro reprodutivo conta numa estação só.
- **A exposição em curso no parto ou no aborto continua no ciclo novo** (a previsão de parto conta a partir dele).
- **A cópia na mesma linha do lançamento é conferida** (o cabeçalho da aplicação, o método da pesagem e da desmama, a dose × a base
  do rateio, a soma das doses × a saída), pela maioria das linhas.
- **A correção não lê fonte quebrada**: a trava recusa a correção do lançamento cujo dado que ela lê foi mexido à mão
  (`lidaPelaCorrecao`); a cópia apagada que ela refaz da fonte intacta continua sendo o caminho do conserto (o movimento da compra).
- **A marca do digitado vale também para a cópia**: o valor congelado só existe quando o original o propôs; o payload marca a
  quantidade, a carência, o fabricante e a próxima aplicação digitadas (além da dose, do pasto e da raça da seção 53).
- **O pasto informado não some**: o da desmama com o bezerro já nele fica na linha (origem = destino), o do parto só de natimorto
  no payload.
- **A raça da ficha não é desfeita pela correção** do lançamento que criou o animal, salvo quando ela muda a raça.
- **A carência fica com o servidor**: a tela não a preenche; trocar o produto, o modo ou o protocolo troca o que veio do anterior.
- **O aparelho não escolhe a estação pela data**: a do filtro, ou nenhuma (a regra do servidor).
- **"Terminar" só termina com o rascunho do servidor apagado**; e **a recusa do servidor não é falta de sinal** (curral e tronco).
- **O que a tela desfaz também é guardado**: o bloco que volta à fila por falta da chave guardada vai ao rascunho do servidor.

### 54.3 Os oráculos estendidos

- **O teste aleatório de domínio** (`tests/apoio-fuzz.js`): os indicadores de todas as estações somam no máximo um parto, um aborto
  e um diagnóstico por registro vigente (`INDICADORES:DONO`; o aborto contado em duas estações passava — o oráculo só conferia
  cada estação sozinha); a ficha corrige também a raça (o oráculo da correção confere ANIMAIS igual depois da correção sem
  mudança do lançamento que criou o animal — o gerador só mexia no nome), pelo mesmo sorteio do nome (a sequência das sementes não
  muda); o efeito da desmama exige o pasto informado gravado com o bezerro já nele (antes, exigia o contrário); o efeito da
  sanidade lê as marcas `carencia_informada` e `fabricante_informado` do original; na correção da data, a próxima digitada fica
  (`proxima_informada`) e o intervalo continua congelado.
- **O teste aleatório do curral e do tronco** (`tests/ui/curral.fuzz.test.js`): sem localStorage, o "Terminar" com a remoção do
  rascunho que falha (o transporte, a falha interna): a sessão continua, a tela diz por quê, a faixa fala da remoção e o descarte
  não vale; o "Terminar" que termina deixa o rascunho do servidor apagado (nenhum oráculo conferia o servidor depois do
  "Terminar"); a pendente barrada por outra linha do mesmo animal se lê "barrada" (nunca "a conferir no servidor") e só é barrada
  quando o texto dela, na data da sessão, é de um animal com outra linha ainda do aparelho (o oráculo da rodada 1 exigia "a
  conferir no servidor" de toda pendente — o achado 16 estava escrito no oráculo; a primeira leva sem localStorage parou nisso na
  semente 93000, refeita do começo); a recusa do servidor à conferência do brinco (`recusa` na rede do teste, um quarto das quedas
  de sinal: nenhuma ação gerava a recusa — o achado 15 escapou por isso): o lançamento com a pergunta recusada deixa a linha
  "recusada pelo servidor", com o porquê, e nenhuma pendente da mesma pergunta à espera de sinal; "Conferir os brincos pendentes"
  recusado diz a recusa e tira as linhas da espera; o "Corrigir o brinco" recusado diz a recusa (não "corrija com sinal") e não
  muda a linha; o rótulo da recusada é conferido em toda verificação; no fim, com a rede de volta, a recusada não se resolve
  sozinha (54.4) e o operador a tira — só a que tem a recusa que aconteceu: "recusada" sem recusa é falha. A sequência das
  sementes fixas mudou (um sorteio a mais na queda de sinal), e a semente 14 achou o defeito do bloco que não saiu (acima).

### 54.4 Decisões

- A propriedade não ganha marca do digitado: a entrada a leva sempre como gravada (o formulário a preenche e o dono a vê), e a cópia
  congelada só vale para o pedido que a omite. Uma marca mudaria o payload pelo caminho (o formulário a manda sempre) e quebraria a
  correção sem mudança pela tela.
- O nome do animal não está nos atributos da criação: a entrada da correção o lê do cadastro de hoje, e a correção só o muda quando
  o item traz outro (como antes). A raça está nos atributos, e a regra nova vale para ela.
- A previsão de parto da exposição em curso conta a partir do parto ou do aborto (não do início da exposição): a fêmea só emprenha
  depois dele.
- A trava recusa a correção sobre o que ela lê quebrado de forma conservadora (a base do rateio diferente da dose recusa mesmo se a
  mexida foi a base): o dono restaura o backup ou estorna e lança de novo.
- A linha "recusada pelo servidor" do curral e do tronco sai da espera: o operador a tira, corrige o brinco ou muda a data (a
  conferência na data nova a refaz).

### 54.5 As levas

- Teste aleatório de domínio, com o código final (7700000 a 7700299, 300 sementes × 100 passos, 3 processos, ~37 min cada):
  18.273 aceitos, 9.577 recusados, 0 falhas. O oráculo da correção aceitou 11.574 correções sem mudança (6.841 pela entrada do
  servidor, 4.733 pela do gerador; 43 recusas documentadas) e 4.401 mudanças de um campo (1.603 da data; 12 da dose por kg; 7
  dados tirados da correção de cadastro; 6 doses digitadas por peso; 112 pastos de crias na correção da data do parto, 47
  digitados e 65 pela mãe na data nova; 7 aplicações pelo intervalo congelado do protocolo; 190 próximas aplicações conferidas
  na correção tardia) e comparou 551.032 consultas; os indicadores contaram cada registro numa estação só em 206 conferências
  (`INDICADORES:DONO`), com 4.800 estações conferidas; 22 desmamas gravaram o pasto informado com o bezerro já nele; a agenda
  conferiu 118.323 vencimentos no início do protocolo e 254.627 pendências; a viagem no tempo comparou 2.299.599 unidades; o
  resolvedor conferiu 185.786 textos.
- Teste aleatório do curral e do tronco, com o código e o oráculo finais, 40 ações por semente (2 processos, em paralelo):
  50 sementes sem localStorage (95000 a 95049) e 50 com localStorage (96000 a 96049), 0 falhas. Sem localStorage: 2.398
  verificações, 762 linhas gravadas, 1.744 blocos conferidos intocados, 260 rascunhos do servidor conferidos com a tela, 82
  "Terminar" com o rascunho do servidor apagado depois e 33 com a remoção sem confirmação (avisada, a sessão continua), 16 recusas
  do servidor à conferência (10 no lançamento, 1 nas pendentes), 148 rótulos de recusada, 83 de barrada e 335 de pendente sem
  sinal conferidos, 44 "Corrigir o brinco" (18 barrados, 6 com o aviso de pesar de novo), 2 blocos que não saíram por falta da
  chave guardada, 39 páginas que foram embora de repente (15 perderam o que não tinha chegado ao servidor) e 5 recusadas tiradas
  no fim. Com localStorage: 2.345 verificações, 811 linhas gravadas, 1.955 blocos conferidos intocados, 20 recusas à conferência
  (14 no lançamento, 1 no "Corrigir o brinco"), 77 rótulos de recusada, 103 de barrada e 205 de pendente, 36 "Corrigir o brinco"
  (18 barrados, 4 com o aviso) e 3 recusadas tiradas no fim. As 6 sementes fixas (11 a 16) passam com a sequência nova.
- Paradas no caminho, todas refeitas do começo depois do conserto: a primeira leva sem localStorage (93000…) parou na semente 93000
  (o oráculo do rótulo da barrada, 54.3); com a recusa gerada, as sementes fixas pararam na 14 (o bloco que não saiu, 54.1); a
  leva seguinte sem localStorage parou na 95015 (o fim exigia resolver a recusada, 54.3) e na 95022 (a marca `naoEntra` velha,
  54.1). As levas de antes da recusa gerada (93000 a 93049 sem localStorage, 50/50) não contam como as do código final.
- `npm test` com o código final: 914 testes, 914 passam, 0 falhas (~18 min, em paralelo com o teste aleatório do curral).
  `npm run ui:check`: 212 testes de navegador, 212 passam (~8,6 min); 13 arquivos .html dentro do orçamento — a página inicial
  montada com 428 KB de 450 KB (as mudanças da tela da página inicial, em `Components` — a troca do produto na aplicação —, cabem
  nela); sob demanda, Import 48 KB, Weights 64 KB, Health 24 KB e Reproduction 67 KB, de 150 KB cada. A primeira execução do
  `ui:check`, em paralelo com o `npm test`, parou num teste de tempo da importação de pesagens (1280 px, "Buscando as linhas…" na
  hora da leitura; nenhum arquivo dele mudou nesta rodada); sozinho ele passa, e a execução seguinte passou inteira.

## 55. Fase 4, etapa BASE: folga na página inicial, tela Financeiro e a conciliação das três visões — `EventCatalog` (`FASE_ATUAL = 4`, módulos), `Api` (`TELAS_SOB_DEMANDA`, rotas), `Index`, `Conciliacao` (novo), `FinancialService` (lançamentos), `Financial` (nova tela); `tests/conciliacao.test.js`, `tests/financeiro.lancamentos.test.js`, `tests/apoio-sistema.js` e `tests/apoio-eventos.js` (a identidade depois de cada comando), `tests/apoio-fuzz.js` (`oraculoConciliacao`, grupos `conc` e `lanc` da viagem no tempo, `conc` no oráculo da correção), `tests/ui/fase4.base.test.js`

**Fase.** `EventCatalog.FASE_ATUAL = 4`. Os tipos da Fase 4 (LANCAMENTO_FINANCEIRO, RATEIO) continuam inativos até terem campos
(`tiposAtivos()` = `tiposAtivos(3)`); o módulo FINANCEIRO fica ativo com a tela `Financial`. As rotas da Fase 4 que ainda não têm
tratador (`parcela.baixar`, `parcela.desfazerBaixa`, `financeiro.fluxoCaixa`, `financeiro.resultado`, `financeiro.custosAnimal`,
`conta.salvar`, `preco.salvar`) continuam `NOT_FOUND` com a fase ("… que chega na fase 4 e ainda não foi entregue").

**Folga na página inicial** (risco R-31; seção 37). A página inicial estava em 428 KB de 450 KB. Saíram dela, para o mesmo
mecanismo das telas sob demanda, as telas `Events` (a lista, o detalhe de cada lançamento, a prévia da correção e o estorno, que
partem do detalhe) e `Settings` (Configurações): os módulos EVENTOS (`rotas: ['eventos', 'evento']`) e CONFIGURACOES (`rotas:
['config']`) ganharam `sob_demanda` e entram em `Api.TELAS_SOB_DEMANDA`; o `Index` não os inclui. A página inicial ficou em **363 KB**
(meta da etapa: ≤ 380 KB; `tests/telas.sobdemanda.test.js` confere a meta); sob demanda, Events 29 KB, Settings 36 KB, Financial
12 KB. O registro de evento (seletor, formulário, revisão, resultado; o botão global) continua na página inicial (`Components`):
a rota `evento/novo` é registrada lá e, como rota registrada vale antes da sob demanda (`renderizarRota_`), ganha da raiz `evento`
do módulo EVENTOS. Para o usuário, nada muda além do carregamento curto na primeira vez que abre a lista de eventos, o detalhe de
um lançamento (também pelo link da ficha, do resultado do registro ou do Financeiro) ou as Configurações; sem rede, a mensagem e
"Tentar de novo"; a volta funciona. Contingência (NV, seção 37): se o Google bloquear a injeção, as duas telas voltam ao `Index` e
perdem `sob_demanda`, como as demais.

**Tela Financeiro** (`src/Financial.html`, módulo FINANCEIRO, `rotas: ['financeiro']`): `financeiro` e `financeiro/lancamentos`
(a lista) e `financeiro/lancamento/:id` (o detalhe). A lista filtra por competência (de, até), tipo, natureza, conta, parceiro,
pasto, situação (os que valem, os cancelados, todos), situação do pagamento e busca; mostra os totais do filtro, as páginas e,
em cada linha, a competência, o lançamento, a conta, o tipo, o valor, a situação, o parceiro, a origem e o que ficou sem alocar
aos animais. O detalhe mostra o lançamento, as parcelas com a situação de hoje (os dias de atraso vêm do servidor), o rateio
entre os animais (critério, distribuído, sem alocar, a base e o valor de cada animal, com o link para a ficha), os documentos e
o evento que o criou (e o que o anulou). Para mudar um lançamento, o caminho é o do evento de origem (corrigir ou estornar): a
tela não grava nada nesta etapa. Todo número vem pronto (`tests/cliente.naocalcula.test.js` vale para ela).

**Rotas novas** (consultas; documentadas aqui por serem extras à lista canônica, como `financeiro.vencimentos`; 08, seção 16:
"rota própria, se criada, só troca a coluna de consultas"):

| Rota | Contrato |
|---|---|
| `financeiro.lancamentos` | `FinancialService.consultaLancamentos(filtros)` / `listarLancamentos(ctx, filtros)`. Os lançamentos de evento confirmado (os de operação que falhou e os da importação em curso ficam fora), pela situação do predicado do evento (P3): ATIVO (vale), CANCELADO (o evento foi estornado, corrigido ou a importação desfeita). Filtros: `de`, `ate` (competência; data inválida → `VALIDATION FORMATO_INVALIDO`; `de > ate` → `PERIODO_INVERTIDO`), `natureza`, `tipo` (RECEITA, DESPESA), `conta_id`, `partner_id`, `pasture_id`, `event_type`, `situacao` (ATIVO — padrão —, CANCELADO, TODOS), `status_pagamento` (SEM_CAIXA, ABERTO, PARCIAL, LIQUIDADO), `busca` (descrição ou documento, sem caixa nem acento), `pagina`, `por_pagina` (padrão `itens_por_pagina`, teto 500); valor fora da lista → `VALIDATION VALOR_FORA_DA_LISTA`. Ordem: competência mais recente, o evento mais recente (`event_seq`), o maior valor, o identificador. `{total, pagina, por_pagina, paginas, totais: {receitas, despesas} (do filtro inteiro, centavos), itens}`. Item: os campos gravados do lançamento, `event_type`, `event_subtype`, `rotulo_evento`, `nome_evento`, `event_date`, `event_seq`, `pre_marco_zero`, a conta (`conta_codigo`, `conta_nome`), o parceiro, o pasto e o produto pelo nome (como estão hoje), `situacao`, `cancelado_por_event_id`, `status_pagamento` e `data_pagamento` (pelas parcelas, a mesma conta da projeção: `situacaoPagamento`), `parcelas` (as não canceladas), `em_aberto`, `vencido` (aberta com vencimento antes de hoje), `proximo_vencimento`, `criterio`, `alocado`, `nao_alocado` (null nas naturezas que não se rateiam: ESTOQUE_INSUMOS, NAO_OPERACIONAL), `animais`. O pagamento, o aberto, o vencido, o próximo vencimento e quem cancelou são de hoje, por desenho; o resto depende só dos fatos até a competência (a viagem no tempo confere, grupo `lanc`) |
| `financeiro.lancamento` | `consultaLancamento({financial_id})` / `obterLancamento`. `{lancamento (o item da lista), evento, referencia (o `ref_event_id`), anulado_por, parcelas: [{parcela_id, parcela_num, data_vencimento, valor, status, data_pagamento, valor_pago, juros_multa, desconto, forma_pagamento, documento, parcela_origem_id, situacao (PAGA, RECEBIDA, A_PAGAR, A_RECEBER, VENCIDA, SUBSTITUIDA — desdobrada numa baixa parcial —, SEM_EFEITO — o lançamento foi cancelado), dias_atraso}], rateio: {rateio_id, event_id, criterio, escopo_tipo, escopo_ref, periodo_inicio, periodo_fim, data_base, base_total, total_alocado, justificativa, vigente} \| null, alocacoes: [{animal_id, codigo_interno, brinco (o de hoje), situacao_cadastral, base_valor, valor_alocado}], anexos}`. No que vale, o rateio vigente (o do último evento vigente, pelo predicado único do Repository); no cancelado, o que o evento criador gravou, `vigente: false`. Lançamento inexistente, de operação que falhou ou de importação em curso → `NOT_FOUND` "Lançamento financeiro não encontrado." |
| `financeiro.conciliacao` | `Conciliacao.consulta({ate})` / `consultar`: a conciliação até `ate` (padrão: hoje no fuso da fazenda). `ate` depois de hoje → `VALIDATION DATA_FUTURA`; inválida → `FORMATO_INVALIDO` (campo `ate`). Sem tela no MVP (07, seção 2.1): serve ao CT-19, ao teste aleatório e à conferência do dono ("conferir as três visões com um mês real", 10, Fase 4). `{ate, inicio, meses: [{mes, fim, resultado, caixa, termos}], periodo: {resultado, caixa, termos}, fecha, problemas}` (abaixo) |

**`Conciliacao` (puro; 07, seções 1.1, 2.1 e 2.2; desenho-base 7 e 16.14).** `fatos(tx)` lê uma vez as linhas vigentes (o predicado
único de lançamento, parcela, rateio e alocação é o do Repository) e devolve dados simples: `{marco_zero, lancamentos: [{financial_id,
event_id, ancora (o `ref_event_id` ou o criador), natureza, tipo, valor, data (competência), inicio, fim, consumo (CUSTEIO com
produto), abertura (conta SALDO_ABERTURA_REBANHO), parcelas: [{valor, status, data_pagamento, valor_pago, juros_multa, desconto}]
(sem as CANCELADAS), alocacoes: [{animal_id, valor}]}], permanencias: {animal_id: [{entrada: {event_id, data}, saida: {event_id,
data, linha} | null}]}}` (as permanências dos animais com alocação de aquisição, na ordem canônica, sem as linhas anteriores ao
marco zero). O resto são contas puras sobre esses dados, em centavos inteiros:

| Função | Contrato |
|---|---|
| `porMes(valor, inicio, fim)` | A competência por período mês a mês (07, 1.1): valor × dias de interseção ÷ dias totais, fechada pelo maior resto; no empate de resto, o mês mais antigo. `[{mes, inicio, fim, dias, valor}]`. Arrendamento de R$ 24.000,00 de 01/01 a 31/12/2027: março R$ 2.038,36; a soma, R$ 24.000,00 (mês a mês arredondado daria 24.000,02). Valor que não é inteiro não negativo ou intervalo invertido → `INTERNAL` |
| `competenciaAte(l, D)` | A parte da competência até o fim do dia D: sem período, o valor inteiro a partir da competência; com período, os meses inteiros até D mais, no mês de D, os dias até D (o valor do mês em partes iguais por dia, os centavos que sobram nos primeiros). No fim de cada mês é a soma dos meses; nenhum centavo nasce ou some de um dia para outro |
| `caixa(fx, de, ate)` | Visão 1: Σ `valor_pago` das parcelas LIQUIDADAS com pagamento em [de, ate] (`de` null = desde o começo), receita soma e despesa subtrai, todas as naturezas. `{entradas, saidas, liquido}` |
| `resultado(fx, de, ate, em?)` | Visão 2 do período [de, ate], pedida em `em` (padrão `ate`): só o lançamento com competência até `em`. `{receita_venda (RV), outras_receitas (OR), despesas_venda (DV), custo_aquisicao: {vendidos_descartados, mortes, baixas_ajuste, total} (CA), custeio (CT, pela competência por período), juros, descontos, total, sem_permanencia}`. CA: as alocações de aquisição de cada permanência encerrada por uma saída no período (venda e descarte; morte; baixa por divergência). A alocação pertence à permanência aberta pelo evento de negócio do lançamento (`ancora`); sem ela, à última que começou até a competência. `juros` = o que reduz o resultado (juros pagos − juros recebidos), `descontos` = o que aumenta (descontos obtidos − concedidos), das parcelas pagas no período (07, 2.1: na receita o sinal inverte). `total = RV + OR − DV − CA − CT − juros + descontos`. Compra de animais e de insumos e o não operacional não entram |
| `posicao(fx, D)` | Os termos de balanço em D: `a_receber`, `a_pagar` (nominal das parcelas não pagas até D, de todas as naturezas), `custo_rebanho_ativo` (as alocações de aquisição das permanências abertas em D), `insumos_estoque` (Σ ESTOQUE_INSUMOS − Σ consumos), `despesa_antecipada` (a competência depois de D dos lançamentos de resultado que já contam em D: despesa soma, receita subtrai — a "receita antecipada"; 07, 2.1, generalizado a toda natureza de resultado com período), `saldo_abertura`, `nao_operacional` (receita − despesa) |
| `identidade(t)` | A identidade, aritmética pura (07, 2.1): `resultado_acumulado = caixa_acumulado + a_receber − a_pagar + custo_rebanho_ativo + insumos_estoque + despesa_antecipada − saldo_abertura − nao_operacional`. `{esquerda, direita, diferenca, fecha}`. Termo que não é inteiro → `INTERNAL`. `TERMOS` = os nomes, na ordem |
| `termosEm(fx, D)` | Os termos em D (resultado e caixa acumulados até D e a posição em D) e a conta da identidade |
| `conferir(fx, ate)` | A conciliação até `ate`: a identidade no fim de cada mês, do mês do primeiro fato (competência, início de período ou pagamento) até o de `ate`, e em `ate`, cada uma pedida no seu dia; o resultado e o caixa de cada mês pedidos em `ate` somam os do período ao centavo; a alocação de aquisição a animal que não estava no rebanho é acusada. `{ate, inicio, meses, periodo, fecha, problemas}` |

**Regra de tempo da conciliação** (o número pedido numa data D; RELATORIO_FASE3, seção 6.6): conta só o lançamento com competência
até D (o lançamento retroativo é um fato antigo: entra nos números das datas que alcança), a parcela paga até D, a saída do rebanho
até D e a alocação de lançamento que já contava em D; cadastro nenhum entra (natureza e tipo são cópias gravadas; a conta do saldo
de abertura é lida pelo código, que não muda). O histórico anterior ao marco zero fica fora das três visões (pago antes do controle
do sistema; 04, seção 6): a compra histórica não é caixa, não é a pagar e a alocação dela fica no histórico do animal.

**Premissas para as próximas etapas** (sem elas a identidade deixa de fechar, e o oráculo acusa): a baixa de parcela (E4.2) não pode
ter `data_pagamento` antes da competência do lançamento (o pagamento antecipado de um período vai num lançamento com competência na
data do pagamento e o período depois dele, que a despesa antecipada cobre); o lançamento avulso de aquisição (E4.1) é rateado 100%
(07, 1.3); com período (E4.1), só CUSTEIO e OUTRA_RECEITA, e com a competência (`data_competencia`) no início do período ou antes,
para o resultado de cada mês pedido no fim dele ser o do mês; o re-rateio (E4.3) precisa do "rateio vigente em D" (o do último evento
RATEIO até D) para a conciliação numa data passada não mudar com um rateio posterior; a viagem no tempo confere (grupos `conc` e `lanc`).

**Onde a identidade é conferida.**
- `tests/conciliacao.test.js`: o caso do 07, seção 2.2, mês a mês (caixa −100,00, −4.530,00, −4.545,00, −800,00, 0,00 e +11.662,40;
  resultado 0,00, −9,00, −45,00, −3.733,33, +5.495,73 e 0,00) e nas três datas da conciliação (−3.787,33 em 30/06; 1.708,40 em 30/11
  e em 31/12, com os R$ 21,00 das 7 doses em estoque); o arrendamento anual da 1.1 (−5.917,81 = −24.000,00 + 18.082,19 em 31/03); a
  parte até o dia; o que a identidade acusa; a regra de tempo; 400 bases sorteadas e coerentes.
- `tests/apoio-sistema.js` e `tests/apoio-eventos.js` (`conferirProjecoes`): depois de cada comando dos testes que usam o apoio, a
  identidade fecha em todo fim de mês até hoje. A conta foi conferida por mutação (o consumo tirado dos insumos derruba os testes de
  estoque).
- `tests/apoio-fuzz.js` (`oraculoConciliacao`, depois de todo passo que grava): `financeiro.conciliacao` fecha ao centavo no fim de
  cada mês e no período, a soma dos meses é a do período, e os termos de hoje batem com o modelo tirado das linhas cruas sem o código
  do servidor: caixa, a receber e a pagar pelas parcelas, insumos, saldo de abertura, não operacional e o custo do rebanho ativo =
  Σ `custo_aquisicao` (a projeção) dos animais no rebanho — a mesma conta por outro caminho.
- Viagem no tempo (seção 46): os grupos `conc` (a conciliação até D) e `lanc` (a lista de lançamentos com competência até D, sem os
  campos de hoje: `status_pagamento`, `data_pagamento`, `em_aberto`, `vencido`, `proximo_vencimento`, `cancelado_por_event_id`)
  entram na bateria; o cadastro que eles leem como está hoje: o plano de contas (`conc`) e os nomes da conta, do parceiro, do pasto
  e do produto (`lanc`). Oráculo da correção (seção 50): a conciliação entra na bateria b4 (a correção sem mudança não muda nenhum
  número das três visões).

**Testes.** `tests/conciliacao.test.js` (puro), `tests/financeiro.lancamentos.test.js` (as três rotas pela api, por todo caminho que
grava lançamento: rebanho inicial com abertura, compra importada e a histórica, venda com retenção, morte com custo e o estorno dela,
entrada de estoque e consumo, correção sem mudança da venda, desfazer da importação), `tests/events.test.js` e `tests/api.test.js`
(fase e módulos), `tests/telas.sobdemanda.test.js` (as telas novas sob demanda, a meta de 380 KB), `tests/interface.test.js`,
`tests/ui/fase4.base.test.js` (Playwright: Eventos e Configurações sob demanda — abrir, esqueleto, ir e voltar, detalhe, correção,
falha de rede com "Tentar de novo" e a volta, a 1280 e a 360 px —; Financeiro: lista, totais, filtro pelo servidor, detalhe com
parcelas e rateio, o evento de origem, falha de rede e lançamento inexistente), `tests/ui/interface.test.js` e
`tests/ui/sobdemanda.test.js` (o menu com o Financeiro; Relatórios como o módulo ainda não entregue).

**Execuções desta etapa.** Teste aleatório com o código final, 200 sementes novas × 100 passos (8100000 a 8100199, 4 processos de
50): 11.927 aceitos, 6.654 recusados, **0 falhas**; a conciliação foi conferida em 11.043 passos (102.437 fins de mês), o custo do
rebanho ativo contra a projeção em 7.502, com saldo de abertura em 6.657, com insumos em estoque em 6.141 e com custo de aquisição de
quem saiu em 1.987; a viagem no tempo comparou 1.449.756 unidades e o oráculo da correção, 343.938 consultas. Conferência por mutação
do oráculo: com a saída do dia D fora da conta do rebanho ativo (`<` no lugar de `<=`), a semente 8100003 falha no passo 53
(`CONCILIACAO:IDENTIDADE`, diferença de −4.658,75). Na base de demonstração (`tests/acceptance.test.js`), a identidade fecha em todo
fim de mês dos três anos, com o custo do rebanho ativo igual à soma da projeção.
`npm test` com o código final: 926 testes, 926 aprovados, 0 falhas (907,7 s; as 23 sementes fixas: 831 aceitos, 440 recusados, 0
falhas). `npm run ui:check`: 217 testes de navegador, 217 aprovados, 0 falhas (507 s); 14 arquivos .html dentro do orçamento — a
página inicial montada com 371.434 bytes (363 KB) de 450 KB; sob demanda, Import 48 KB, Weights 64 KB, Health 24 KB, Reproduction
67 KB, Financial 12 KB, Events 29 KB e Settings 36 KB, de 150 KB cada.

## 56. Fase 4, E4.1 e E4.2: lançamento avulso, plano de contas, parcelas e fluxo de caixa — `EventCatalog` (LANCAMENTO_FINANCEIRO), `EventService` (`lancamentoAvulso_`, `transportarBaixas_`), `Correcao` (`entradaAvulso_`, `PARCELAS.baixa`, as parcelas que valem), `FinancialService` (`tituloLivre`, `parcelas_livres`, invariantes 21 a 24, "Já pago em"), `Caixa` (novo), `Config` (`conta.salvar`), `AuditService` (checagens das invariantes novas, `avisoDasBaixas_`), `Api` (rotas), `Financial` (lançar, a pagar e a receber, baixa em lote, fluxo de caixa), `Settings` (plano de contas), `JavaScript` (rótulos); `tests/financeiro.caixa.test.js`, `tests/ui/fase4.caixa.test.js`, `tests/apoio-fuzz.js`, `tests/estorno.test.js`, `tests/events.test.js`, `tests/api.test.js`

**Fase.** LANCAMENTO_FINANCEIRO fica ativo (`tiposAtivos()` = os da Fase 3 + ele); RATEIO continua inativo (E4.3). As rotas
`conta.salvar`, `parcela.baixar`, `parcela.desfazerBaixa` e `financeiro.fluxoCaixa` deixam de responder `NOT_FOUND`;
`financeiro.resultado`, `financeiro.custosAnimal` e `preco.salvar` continuam de fase futura (`tests/api.test.js` usa
`financeiro.resultado` como o exemplo).

### 56.1 O lançamento avulso (03b, seções 10.2, 10.3 e 16.6; 04, seção 4.9; 07, seções 1.1 e 1.3)

Tipo de evento `LANCAMENTO_FINANCEIRO` (grupo "Financeiro", `frequente`, sem animais, revisão pelo servidor), com o mesmo tratador
no registro, na simulação, na correção e no estorno (`EventService`, ramo sem animais → `lancamentoAvulso_`). Campos
(`EventCatalog.CAMPOS_LANCAMENTO`): `event_date` (a competência), `conta_id` (só contas de `NATUREZAS_AVULSO` = CUSTEIO,
OUTRA_RECEITA, NAO_OPERACIONAL), `valor`, `descricao`, `partner_id`, `competencia_inicio` e `competencia_fim` (o período,
opcional), `quantidade`, `pasture_id`, `categoria_animal_id`, `ref_event_id`, `documento`, `property_id`, `responsible`,
`notes`; grupo repetível `parcelas` (`CAMPOS_PARCELA` + `pago_em`, "Já pago em"). Grava um evento e um lançamento (sem linha
de animal e sem rateio: "aqui, sem rateio ou rateio direto a um pasto" — o pasto fica no lançamento, `pasture_id`; o rateio
entre animais é da E4.3) com as parcelas; `EVENTOS.total_value` = valor.

| Regra | Recusa |
|---|---|
| Conta inexistente; de outra natureza (compra e venda de animais, despesa de venda, insumo, saldo de abertura) | `NAO_ENCONTRADO`; `CONTA_INVALIDA`, com o caminho de cada natureza (`CAMINHO_DA_NATUREZA`: "Comprar animais", "Vender animais", a dedução da venda, a entrada de estoque) |
| Conta, pasto ou categoria inativos | `CONTA_INATIVA`, `PASTO_INATIVO`, `CATEGORIA_INATIVA` — salvo o que o original corrigido já usava |
| Período: os dois limites ou nenhum; fim ≥ início; início ≥ a data; no máximo 3.653 dias; só CUSTEIO e OUTRA_RECEITA | `CAMPO_OBRIGATORIO`, `PERIODO_INVERTIDO`, `PERIODO_ANTES_DA_DATA`, `VALOR_FORA_DA_FAIXA`, `CAMPO_NAO_SE_APLICA` |
| Arrendamento de pasto (conta `ARRENDAMENTO_PASTO`): pasto, período e o arrendador (`partner_id`; 03b, 10.3, DV-20) obrigatórios; o pasto com a posse arrendado — salvo o que o original corrigido já usava (revisão da Fase 4, rodada 1, seção 64.4) | `CAMPO_OBRIGATORIO`; `PASTO_NAO_ARRENDADO` |
| `ref_event_id`: existe e não é estorno; não é o próprio original; vale (ou é o que o original já referia) | `NAO_ENCONTRADO`; `REFERENCIA_INVALIDA`; `JA_ANULADO` |
| Parcelas: as regras de `FinancialService.resolverParcelas` (o vencimento é uma data, os valores em centavos somam o valor, até `MAX_PARCELAS`; o vencimento pode ser antes da data — a conta registrada depois de vencer nasce vencida —: o desenho regra o pagamento, não o vencimento; revisão da Fase 4, rodada 1, seção 64.4) | as de sempre (`SEM_PARCELAS`, `PARCELAS_NAO_SOMAM`, `PARCELAS_DEMAIS`…) |
| "Já pago em": não depois de hoje nem antes da competência (a premissa da identidade, seção 55) | `DATA_FUTURA`, `PAGAMENTO_ANTES_DA_COMPETENCIA` |

A parcela com "Já pago em" nasce `LIQUIDADA`, com `data_pagamento` e `valor_pago` = valor (sem juros nem desconto: para isso, a
baixa). Competência até `fin_bloqueio_ate` → aviso `PERIODO_BLOQUEADO` (o de sempre). As observações (`notes`) ficam no evento,
não em `FINANCEIRO.observacoes` (a correção só da anotação não muda o lançamento). Anexos: os do evento e do lançamento, como na
compra (seção 16). O resumo da revisão traz o lançamento com o papel `AVULSO`.

### 56.2 Plano de contas: `conta.salvar` (03a, seção 4.13; `Config.comandoSalvarConta`)

Comando sem evento (auditoria). Dados `{conta_id?, campos: {codigo, nome, grupo, natureza, tipo, classe_custo_animal, ordem,
ativo}, justificativa?}`. Cria (o código pelo nome quando vem vazio; tipo, grupo e classe preenchidos quando a natureza só os
permite de um jeito; `ordem` = maior + 10; `sistema` N), renomeia, reordena, desativa e reativa. A combinação natureza × tipo ×
grupo × classe segue `COMBINACOES_CONTA` (`COMBINACAO_INVALIDA`); o código não muda (`CAMPO_IMUTAVEL`) nem repete
(`CODIGO_REPETIDO`); grupo, natureza, tipo e classe travam depois do primeiro lançamento na conta, vigente ou não (`CONTA_EM_USO`:
"crie outra conta e desative esta"); a conta do sistema não se desativa (`CONTA_DO_SISTEMA`). Conta não se apaga: a desativada sai
dos formulários e os lançamentos antigos continuam valendo (a correção do evento que a usa continua aceita). Resposta `{conta,
contas}`. Tela: Configurações → "Plano de contas".

### 56.3 Títulos: baixa, desfazer, baixa parcial e desdobramento (03b, seção 11; RN-042, RN-046, RN-076, RN-081, RN-082) — `Caixa`

Comandos sem evento (`AuditService.alteracao`/`criacao`; a fase C aplica), com um tratador cada, o mesmo no SIMULAR:

| Rota | Contrato |
|---|---|
| `parcela.baixar` | `{parcela_id, data_pagamento, valor?, juros_multa?, desconto?, valor_pago?, forma_pagamento?, justificativa?}` ou em lote `{data_pagamento, forma_pagamento?, itens: [{parcela_id, valor?, juros_multa?, desconto?, valor_pago?, forma_pagamento?}] (até 200), justificativa?}`. A parcela vale e está em aberto (`PARCELA_JA_PAGA`); a data não é futura (`DATA_FUTURA`) nem antes da competência (`PAGAMENTO_ANTES_DA_COMPETENCIA`); juros ≥ 0, 0 ≤ desconto < valor (`VALOR_FORA_DA_FAIXA`); `valor_pago` informado = valor + juros − desconto (`VALOR_PAGO_DIVERGENTE`, RN-081); forma da lista `FORMA_PAGAMENTO` (a "conta ou caixa": caixa único, 07, seção 11). `valor` < o da parcela = baixa parcial: a parcela vira CANCELADA e nascem a paga e a que resta (o mesmo número e vencimento, `parcela_origem_id`). Encontro de contas da venda: a baixa do recebimento quita junto, na mesma data e pelo nominal, as deduções retidas pelo comprador que vencem nele (o depósito esperado = recebido − retido); a dedução retida não se baixa sozinha (`PARCELA_RETIDA`); recebimento com retenção não se baixa em parte (`BAIXA_PARCIAL_COM_RETENCAO`); dedução já quitada sem o recebimento → `ENCONTRO_DESFEITO`. Lote: tudo ou nada; `PARCELA_REPETIDA`. Resposta: as parcelas tocadas (`respostaParcelas_`); `impactos {itens: [{…, valor_pago, parcial, resta, encontro, deposito}], entradas, saidas, liquido}` |
| `parcela.desfazerBaixa` | `{parcela_id, justificativa}` (obrigatória). Paga → ABERTA, as colunas da baixa vazias (data, valor pago, juros, desconto); a forma fica a última informada no título que se divide e, no de parcelas iguais, volta à prevista (a das outras parcelas em aberto: a entrada desse evento tem uma forma só, que a correção usa — `Correcao`, a forma das parcelas em aberto) (`PARCELA_EM_ABERTO`); a dedução retida volta junto com o recebimento do mesmo encontro e não se desfaz sozinha (`PARCELA_RETIDA`). É o caminho antes do estorno (RN-042) |
| `parcela.desdobrar` (extra) | `{parcela_id, parcelas: [{data_vencimento, valor?, forma_pagamento?, documento?}] \| quantas, primeiro, intervalo?, justificativa}`. A parcela em aberto vira CANCELADA e nascem as novas, que somam o mesmo (`FinancialService.resolverParcelas`; com `quantas`, os vencimentos de `FinancialService.vencimentos`). Igual à de hoje → `VALOR_IGUAL`; mais que `MAX_PARCELAS` → `PARCELAS_DEMAIS`; com retenção → `PARCELA_RETIDA` |
| `parcela.simular` (extra, consulta) | `{acao: baixar \| desfazerBaixa \| desdobrar, dados}` → a resposta do SIMULAR do comando (`simulacao: true`, `impactos`), sem gravar. A tela confere o valor pago e as parcelas novas por ela (o aparelho não soma) |

**Título que se divide** (`FinancialService.tituloLivre(eventType, fin, contaCodigo)`): a baixa parcial e o desdobramento só valem
no título que a correção do evento de origem refaz parcela a parcela — o valor dos animais da compra (conta `COMPRA_ANIMAIS`), a
receita da venda e o avulso. Os demais (frete e outros custos da compra, deduções da venda, custo da morte, receita do descarte,
despesa do manejo, compra de insumo) são em N parcelas iguais de mês em mês no formulário: a correção os refaria iguais, e a baixa
de uma parcela desdobrada não teria correspondente. Neles, a baixa é da parcela inteira (`TITULO_EM_PARTES_IGUAIS`, com o caminho:
"corrija o lançamento de origem para mudar as parcelas"); `financeiro.lancamento` traz `parcelas_livres` e `financeiro.titulos`,
`acoes.parcial`/`acoes.dividir`, e a tela só mostra "Dividir" e o "Valor baixado" onde valem.

**Período fechado.** A baixa e o desfazer que mudam um pagamento até `fin_bloqueio_ate` (o de antes ou o de depois) pedem o aviso
`PERIODO_BLOQUEADO` e, aceito, a justificativa — pela trava única (`AuditService.avisoDasBaixas_`, no mesmo `avisosDaTrava` dos
eventos), um caminho só para todo comando.

**Transporte da baixa na correção** (RN-046; `EventService.transportarBaixas_`, em `fechar_`, para todo tipo de evento): cada
parcela paga do original vai para a parcela do lançamento correspondente do substituto com o mesmo valor e o mesmo vencimento, que
nasce paga com a mesma baixa (data, valor pago, juros, desconto, forma) — `Correcao.congelado('PARCELAS.baixa')` (tabela B da seção
50.4, que passa a ter 24 valores: 13 COPIA, 6 DERIVADO e 5 REGRA). Entre parcelas iguais (o mesmo valor e vencimento), a baixa vai
primeiro para a que o pedido já traz paga com a mesma baixa (o reenvio do pedido como foi aceito), depois para a em aberto com a
forma do pagamento (a entrada do servidor traz a forma de cada parcela), depois para qualquer em aberto. Sem a correspondente: `CONFLICT PARCELA_LIQUIDADA` ("desfaça a baixa antes"); a baixa antes da data nova: `CONFLICT
PAGAMENTO_ANTES_DA_COMPETENCIA`. O "Já pago em" na correção só é aceito quando repete a baixa transportada (`PARCELA_JA_PAGA`,
`PAGAMENTO_NA_CORRECAO`; seção 50.6). O estorno com parcela paga continua `CONFLICT PARCELA_LIQUIDADA` (desfaça a baixa antes).
A entrada do servidor (`evento.obter`, `correcao.parcelas`) traz só as parcelas que valem — a dividida (CANCELADA) fica fora — na
ordem do número, com o vencimento e o valor desempatando as que nasceram da mesma; a correção sem mudança grava os mesmos títulos.

**Invariantes novas** (`FinancialService.conferir`, as mesmas na verificação e na trava; checagens `FINANCEIRO` e `PARCELAS`):
21 — o avulso tem um lançamento, de natureza avulsa, competência = data, o período nas regras de 56.1, arrendamento com pasto e
período, sem animal nem rateio; fora do avulso, nenhum lançamento tem período. 22 — parcela paga não antes da competência, não no
futuro, desconto < valor. 23 — as parcelas de um desdobramento são do mesmo lançamento e número, a de origem CANCELADA, somam o
valor dela, e só o título que se divide tem desdobramento. 24 — o encontro de contas: a dedução retida quitada junto com o
recebimento em que vence (a mesma data, pelo nominal), e o recebimento quitado leva as retidas dele.

### 56.4 Fluxo de caixa e títulos (07, seções 1.1 e 2.1; 08, seção 3) — consultas

| Rota | Contrato |
|---|---|
| `financeiro.fluxoCaixa` | `Caixa.fluxoCaixa(ctx, {data?, de?, ate?, agrupar?})`: D = `data` (padrão hoje; depois de hoje → `DATA_FUTURA`); `agrupar` DIA, SEMANA (segunda a domingo) ou MES (padrão; outro → `VALOR_FORA_DA_LISTA`); período padrão em volta de D (12 meses, 13 semanas ou 30 dias); `de > ate` → `PERIODO_INVERTIDO`; mais de 400 linhas → `VALOR_FORA_DA_FAIXA`. `{data, de, ate, agrupar, saldo_inicial: {valor, data} \| null, movimento_antes_do_saldo, saldo: {valor \| null, motivo (DADOS_INSUFICIENTES), mensagem}, realizado: {entradas, saidas, liquido}, previsto, vencidos: {a_receber, a_pagar}, periodos: [{inicio, fim, rotulo, situacao (PASSADO, ATUAL, FUTURO), realizado, previsto, liquido, saldo_fim}]}`, em centavos. Realizado: Σ `valor_pago` das parcelas pagas até D, na data do pagamento. Previsto: o nominal das parcelas em aberto em D que vencem de D em diante; as vencidas antes de D vão a `vencidos`. Saldo: parte do saldo inicial informado (`caixa_saldo_inicial` no começo do dia `caixa_saldo_inicial_data`): no passado, o realizado até o fim do período; no futuro, o de D mais os vencidos em aberto (devidos em D) mais o previsto (revisão da Fase 4, rodada 1, seção 64.3) |
| `financeiro.titulos` (extra) | `Caixa.listarTitulos(ctx, {data?, situacao? (ABERTOS — padrão —, VENCIDOS, A_VENCER, PAGOS), tipo? (RECEITA, DESPESA), de?, ate? (o vencimento; em PAGOS, o pagamento), partner_id?, busca?})`. `{data, hoje, situacao, totais: {a_receber, a_pagar, vencido_receber, vencido_pagar, recebido, pago}, total, soma_receitas, soma_despesas, itens: [{parcela_id, financial_id, event_id, event_type, lancamento, conta_nome, natureza, tipo, parceiro, partner_id, parcela_num, parcelas_do_lancamento, data_vencimento, valor, situacao (PAGA, RECEBIDA, VENCIDA, VENCE_HOJE, A_VENCER), dias_atraso, data_pagamento, valor_pago, juros_multa, desconto, forma_pagamento (só da paga), documento, retida_pelo_comprador, deducoes_retidas, deposito_esperado, acoes? (só quando D = hoje: {baixar, desfazer, dividir, parcial, motivo})}]}` |

**Regra de tempo** (o número pedido numa data D; RELATORIO_FASE3, seção 6.6): só o lançamento com competência até D, a parcela paga
até D e as parcelas como estavam em D (`Caixa.parcelasEm`): a desdobrada vale até o dia do desdobramento (o primeiro pagamento das
que nasceram dela ou o dia em que ele foi registrado, no fuso da fazenda) e, depois, as que nasceram dela. O saldo inicial é uma
observação do dono, um fato da data dela: numa D anterior à véspera dela não existe (o saldo fica `DADOS_INSUFICIENTES`); o
pagamento lançado depois com data anterior a ela muda `movimento_antes_do_saldo`, nunca o saldo observado. Os nomes (conta,
parceiro) são os de hoje (cadastro vigente). As `acoes` e o `hoje` só existem em D = hoje. A viagem no tempo confere os dois (grupos
`fluxo` — MES e SEMANA — e `tit` — ABERTOS e PAGOS, sem `hoje`/`acoes`; seção 46), e o fluxo pedido sem a data é o pedido com
D = hoje.

### 56.5 Telas (`Financial`, sob demanda; `Settings`)

Financeiro ganha o cabeçalho com "Novo lançamento" (`evento/novo/LANCAMENTO_FINANCEIRO`, o formulário do catálogo com a revisão do
servidor) e três abas: Lançamentos, **A pagar e a receber** (`financeiro/titulos`: filtros pelo servidor, os totais e os
indicadores a pagar/a receber/vencidos, a tabela com seleção e "Dar baixa nas N marcadas", e as ações por linha — Pagar ou Receber,
Dividir, Desfazer baixa — que vêm do servidor) e **Fluxo de caixa** (`financeiro/fluxo`: data de referência, agrupamento, de/até;
indicadores de saldo, realizado, previsto e vencidos; o gráfico de barras do líquido por período e, com o saldo, o de linha do
saldo, ambos do kit `UI.grafico` com a tabela equivalente; a tabela por período). A folha da baixa confere o valor pago pela
`parcela.simular` antes de gravar; a da divisão mostra as parcelas novas pelo servidor; o detalhe do lançamento ganha as ações de
cada parcela. Configurações ganham "Plano de contas" (lista e formulário pela `conta.salvar`). O cliente só valida formato
(`tests/cliente.naocalcula.test.js` vale).

### 56.6 Teste aleatório (`tests/apoio-fuzz.js`)

Gerador `LANCAMENTO_FINANCEIRO` (`registrarTipo`, peso 4: as três naturezas, período, arrendamento, pasto, categoria, referência,
"Já pago em", às vezes inválidos) e as ações `baixa` (inteira, parcial — 85% no título que se divide —, com juros e desconto,
valor pago errado, data antes da competência ou futura, em lote, a dedução retida sozinha), `desfazerBaixa`, `desdobrar` e `conta`
(criar, renomear, desativar, reativar, mudar a classe de uma conta usada). Oráculos: `efeitoParcela` (pelas linhas cruas: o valor
pago, a parcial com a paga e a que resta, o encontro de contas, o desfazer, a divisão; baixa em parte ou divisão aceita em título
de parcelas iguais é falha), o efeito do avulso, a conta, a conciliação (seção 55) depois de cada passo, o período fechado
(também nas baixas), o estorno imediato (aceita a recusa documentada com parcela paga), a correção (b1–b4 também do avulso, com a
baixa transportada e as parcelas que valem; a mudança de cadastro `conta`) e a viagem no tempo (grupos `fluxo` e `tit`, com o
saldo inicial como cadastro com data). A entrada do gerador no b1 (o pedido original reenviado) deixa de valer como "sem
mudança" para o evento cujo título foi renegociado depois do registro (parcela dividida, baixa em parte ou desfeita: o pedido
traz o vencimento, o valor ou a forma de antes, e reenviá-lo muda o título de propósito); a entrada do servidor continua
conferida nesses eventos. As sementes fixas (`tests/fase2.fuzz.test.js`) ganharam 445, 505 e 611 (o gerador novo mudou as
sequências: 445 devolve a primeira identificação, 611 a correção tardia com o cadastro mudado; 505 dá o encontro de contas) e exigem que cada oráculo novo confira de verdade: o avulso, a
baixa inteira, em parte e em lote, o encontro de contas, o desfazer, a divisão e a baixa transportada na correção.

### 56.7 Decisões

- O avulso desta etapa não tem rateio entre animais: o custo de pasto fica no lançamento (`pasture_id`), e a categoria é só
  informativa; o rateio (e o 100% da aquisição avulsa, 07, 1.3) chega com o RATEIO na E4.3. Natureza de aquisição, venda,
  despesa de venda e insumo não entram no avulso: nascem nos próprios eventos (um caminho por fato).
- A "conta ou caixa" da baixa é a forma de pagamento (caixa único no MVP, 07, seção 11); o saldo inicial é o parâmetro com data.
- O pagamento depois do registro tem um caminho: a baixa. A correção transporta a baixa e não aceita "Já pago em" novo.
- Baixa parcial e desdobramento só no título que a correção refaz parcela a parcela (a compra, a receita da venda e o avulso):
  sem isso, a correção sem mudança de um frete dividido mudaria os títulos (o fuzz achou: sementes 9100006 e 9100013).
- Achado do teste aleatório fora do financeiro (Fase 3): a correção da entrada de estoque para outro produto não pedia a
  confirmação do saldo negativo do produto que sai (o caminho sem animais não chamava `produtosQueSaem_`); agora pede
  (ESTOQUE_INSUFICIENTE, e a contagem posterior recusa), como no caminho com animais (`tests/estoque.test.js`).
- As rotas `parcela.desdobrar`, `parcela.simular` e `financeiro.titulos` são extras (08, seção 16: a tela precisa da divisão,
  da prévia do valor pago e da lista de títulos numa data); documentadas aqui.

**Testes.** `tests/financeiro.caixa.test.js` (15 testes, pela api: o avulso por todo caminho — registro, retroativo, mesmo dia,
recusas, correção sem mudança com conta/pasto/categoria desativados, transporte da baixa, estorno, estorno da correção, substituto
do substituto, o reenvio do pedido com duas parcelas iguais e só uma paga —; o plano de contas; a baixa inteira, parcial, em lote, desfazer, dividir e o período fechado; a correção depois da
baixa parcial e do desdobramento e o título em parcelas iguais (só inteira, a forma prevista no desfazer); duas parcelas iguais com formas diferentes; o encontro de contas da venda; o CT-15 inteiro; o fluxo com o
saldo inicial como observação; a regra de tempo do fluxo e dos títulos; as rotas; a integridade adulterada),
`tests/ui/fase4.caixa.test.js` (Playwright, 1280 e 360 px: lançar avulso pela tela, a pagar e a receber com baixa conferida,
divisão, desfazer e lote, o fluxo com gráfico e tabela, o plano de contas), `tests/estorno.test.js` (o avulso no estorno de
todo tipo ativo), `tests/estoque.test.js` (o produto que sai na correção da entrada pede a confirmação do saldo negativo), `tests/events.test.js`, `tests/api.test.js` e `tests/ui/interface.test.js` (fase, catálogo, rotas, o seletor de eventos com o
lançamento financeiro entre os mais usados e no grupo Financeiro).

**Execuções desta etapa.** Teste aleatório com o código final, 104 sementes novas × 100 passos (9500000 a 9500103, 4 processos de
26): 5.728 aceitos, 3.481 recusados, **0 falhas**; o oráculo do efeito conferiu 98 avulsos, 102 baixas inteiras, 15 em parte, 9 em
lote, 1 encontro de contas, 20 baixas desfeitas, 26 divisões e 11 baixas transportadas na correção; 3.540 correções sem mudança
aceitas e conferidas (2.134 pela entrada do servidor, 1.406 pela do gerador); a conciliação em 5.251 passos; a viagem no tempo
comparou 675.006 unidades. As levas anteriores (9100004 a 9100015, 9200000 a 9200055, 9300000 a 9300103 e 9400000 a 9400103)
acharam os defeitos consertados nesta etapa (56.7), cada um com o teste do caminho escrito antes e conferido falhando sem o
conserto. `npm test` com o código final: 943 testes, 943 aprovados, 0 falhas (908,1 s; as 26 sementes fixas: 903 aceitos, 495
recusados, 0 falhas). `npm run ui:check`: 224 testes de navegador, 224 aprovados, 0 falhas (8 min 45 s); 14 arquivos .html dentro
do orçamento — a página inicial montada com 363 KB de 450 KB; sob demanda, Import 48 KB, Weights 64 KB, Health 24 KB, Reproduction
67 KB, Financial 31 KB, Events 29 KB e Settings 40 KB, de 150 KB cada.

## 57. Fase 4, E4.3: rateio de custos compartilhados — `Rateio` (novo), `Repository` (`rateioEm`, `rateiosDoLancamento`, `alocacoesEm`, o rateio vigente pela ordem da cadeia), `EventCatalog` (RATEIO, `mostrar_se`), `EventService` (`rateio_`, `rateioMudaNoFechamento_`, `conferirRateiosDependentes_`, `rateioDoEstorno_`), `InventoryService` e `HealthService` (o rateio vigente no fim do período), `Correcao` (`entradaRateio_`, `RATEIO.bases`), `FinancialService` (invariante 25, `exigeCemPorCento`, `ratear` no detalhe, a lista na data), `AuditService` (`BASE_RATEIO` do evento RATEIO, `avisoDosRateios_`, o escopo da trava), `Conciliacao` (`alocacoesEm`), `ImportService` (o desfazer com o rateio dependente), `TestRunner` (CT-13 c a f), `Financial`, `Events`, `Components` (`Registro`, `Campos`), `JavaScript` (rótulos); `tests/financeiro.rateio.test.js`, `tests/ui/fase4.rateio.test.js`, `tests/apoio-fuzz.js`, `tests/apoio-oraculos.js`, `tests/estorno.test.js`, `tests/acceptance.test.js`, `tests/events.test.js`, `tests/api.test.js`, `tests/correcao.contrato.test.js`

**Fase.** RATEIO fica ativo (`tiposAtivos()` = os da E4.2 + ele: 21 tipos). Não há rota nova: o rateio é um evento (`evento.registrar`,
`evento.simular`, `evento.corrigir`, `evento.estornar`, `evento.obter`) e a tela parte de `financeiro.lancamento`. O tipo tem
`a_partir_de: 'LANCAMENTO'`: não aparece no seletor de "Registrar evento" (como o estorno, ele parte do que se divide).

### 57.1 O evento RATEIO (03b, seções 12 a 14; 07, seção 3; RN-070, RN-071, RN-077 a RN-080)

Um tratador para o registro, a simulação, a correção, o estorno e a importação (`EventService`, ramo sem animais → `rateio_`).
Campos (`EventCatalog.CAMPOS_RATEIO`): `event_date` (o dia em que o rateio passa a valer), `financial_id` (o lançamento),
`escopo_tipo` (EVENTO, REBANHO, PASTO, CATEGORIA, LISTA), `criterio` (CABECAS, PESO_VIVO, PESO_CARCACA, VALOR_INDIVIDUAL,
DIAS_PERMANENCIA, MANUAL), `pasture_id`, `category_id`, `periodo_inicio`/`periodo_fim`, `data_base`, `valor` (a parte a ratear;
vazio = o lançamento inteiro), `justificativa_rateio`, `responsible`, `notes`; grupo repetível `animais_rateio` (`animal_id`,
`valor`): os animais escolhidos (LISTA) e o valor digitado de cada um (MANUAL).

| Critério × escopo (`Rateio.CRITERIOS_DO_ESCOPO`) | Base de cada animal (`Rateio.bases`) |
|---|---|
| EVENTO: CABECAS, PESO_VIVO, PESO_CARCACA, VALOR_INDIVIDUAL, MANUAL | os sujeitos do registro do lançamento (o `ref_event_id` ou o criador): 1 por cabeça, o peso e a carcaça da linha, o valor individual, o valor digitado |
| REBANHO, PASTO, CATEGORIA: CABECAS, PESO_VIVO, DIAS_PERMANENCIA | os presentes no fim do dia da data-base (`InventoryService.presentes`; a categoria na data) com 1 ou o peso vigente na data-base pelas regras da Fase 3 (`AnimalService.pesoVigente`: a pesagem, a vencida escalada ou o peso de referência da categoria, com o aviso `RATEIO_SEM_PESO`); ou os dias de permanência no período (`Timeline.diasPermanencia`, [entrada, saída), 07, seção 3.3) |
| LISTA: CABECAS, PESO_VIVO, DIAS_PERMANENCIA, MANUAL | os escolhidos, com a mesma base; fora do rebanho na data → `FORA_DO_ESCOPO` |

Os valores saem de `FinancialService.ratear` (maior resto em centavos; desempate pela maior base e pelo menor `codigo_interno`;
um animal só → DIRETO com a base = o valor, e o critério pedido fica no payload, `criterio_pedido`). Padrões do servidor: a data-base
vazia = a competência do lançamento; o período vazio = o do lançamento; o arrendamento de pasto (conta `ARRENDAMENTO_PASTO`) sem
critério nem escopo → DIAS_PERMANENCIA no pasto do lançamento; o lançamento do próprio registro (compra, venda, rebanho inicial,
morte, descarte, aplicação e a aquisição avulsa: `FinancialService.exigeCemPorCento`) sem escopo → EVENTO, por inteiro.

Grava um evento (sem linha de animal), um RATEIOS (`escopo_ref`: o registro no EVENTO, o pasto, a categoria; vazio no REBANHO e na
LISTA) e uma ALOCACAO por animal da base (com a base e o valor que coube a ele). `EVENTOS.total_value` = o total alocado (vazio na base zero); `description` =
`Rateio de "<lançamento>" <critério> <onde>, <data-base ou período>` (`Rateio.descrever`). `impactos.rateio` na simulação:
`{financial_id, lancamento, natureza, valor_lancamento, valor_a_ratear, criterio, criterio_pedido, escopo_tipo, escopo_ref, periodo_inicio,
periodo_fim, data_base, descricao, base_total, total_alocado, nao_alocado, base_zero, motivo, parcial, congelado, itens: [{animal_id,
codigo_interno, brinco, base, valor, estimado}], anterior: {rateio_id, event_id, event_type, event_date, criterio, total_alocado} | null}`.

| Regra | Recusa |
|---|---|
| O lançamento existe e vale; na correção, é o mesmo do original | `NAO_ENCONTRADO`, `JA_ANULADO`; `LANCAMENTO_DIFERENTE` |
| Natureza que se rateia (não a compra de insumo, que vira custo no consumo, nem a não operacional); não anterior ao marco zero; o rateio não antes da competência | `NATUREZA_SEM_RATEIO`, `LANCAMENTO_HISTORICO`, `RATEIO_ANTES_DO_LANCAMENTO` |
| Critério e escopo (sem padrão do servidor); o critério serve ao escopo; o arrendamento só pelos dias no pasto dele; o lançamento do próprio registro só entre os animais dele e por inteiro | `CAMPO_OBRIGATORIO`; `CRITERIO_DO_ESCOPO`; `ARRENDAMENTO_POR_DIAS`; `ESCOPO_DO_REGISTRO`, `RATEIO_INCOMPLETO` |
| O campo que não se aplica ao escopo e ao critério (pasto, categoria, período, data-base, a lista, o valor de cada animal fora do MANUAL) | `CAMPO_NAO_SE_APLICA` |
| A lista: obrigatória na LISTA e no MANUAL do registro; animal do rebanho, sem repetir, até `MAX_ANIMAIS`; o valor de cada um no MANUAL | `SEM_ANIMAIS`, `NAO_ENCONTRADO`, `ANIMAL_REPETIDO`, `ANIMAIS_DEMAIS`, `CAMPO_OBRIGATORIO` |
| Período: os dois limites, fim ≥ início, até dez anos; a data-base não futura nem antes do marco zero | `CAMPO_OBRIGATORIO`, `PERIODO_INVERTIDO`, `VALOR_FORA_DA_FAIXA`; `DATA_FUTURA`, `ANTES_DO_MARCO_ZERO` |
| A base (`Rateio.bases`): o registro sem animais, o animal fora do escopo, sem peso nenhum, sem valor individual, o período antes do marco zero | `ESCOPO_SEM_ANIMAIS`, `FORA_DO_ESCOPO`, `SEM_PESO`, `SEM_VALOR`, `ANTERIOR_AO_MARCO_ZERO`, `DADOS_INSUFICIENTES` |
| O valor a ratear ≤ o lançamento; o valor digitado soma o valor a ratear (RN-071) | `VALOR_FORA_DA_FAIXA`; `RATEIO_NAO_FECHA` |
| O manual e o re-rateio (o lançamento já tinha rateio valendo) dizem o porquê | `CAMPO_OBRIGATORIO` (`justificativa_rateio`) |

**Base zero** (nenhum animal no escopo na data ou no período): aviso `RATEIO_BASE_ZERO` com o motivo ("nenhum animal no pasto Pasto B
de 01/01/2026 a 31/01/2026"); aceito, grava o rateio sem alocação, com `base_total` 0, `total_alocado` 0 e a justificativa
`Base zero: <motivo>.` — o lançamento fica inteiro "sem alocar aos animais". No lançamento do próprio registro, recusa
(`RATEIO_INCOMPLETO`).

### 57.2 O rateio que vale, o re-rateio e a regra de tempo (03b, seção 12.1; 07, seção 3.4)

`Repository.rateioEm(financialId, data?)`: entre os rateios de evento vigente do lançamento (o do próprio evento de negócio e os
dos eventos RATEIO) com `event_date` ≤ `data`, o último na ordem da cadeia — o `event_seq` do primeiro evento da cadeia de
substituição (a correção fica no lugar do original), depois o próprio `event_seq`. Sem data, o de hoje, que é o predicado de
`vigentes('RATEIOS')` (e, por ele, de `vigentes('ALOCACOES_FINANCEIRAS')`). `Repository.rateiosDoLancamento(financialId)`: o
histórico nessa ordem. O re-rateio é um evento novo: as linhas do anterior não mudam e deixam de valer dali em diante; o estorno do
re-rateio devolve o anterior; o estorno de um rateio antigo não muda o que vale. O número numa data D usa o rateio vigente em D:
`Repository.alocacoesEm(financialId, data)` (as alocações do rateio que valia na data, pelas linhas cruas dele; sem data, as de
hoje) e `Conciliacao.alocacoesEm(l, D)` (a identidade das três visões, seção 55); `financeiro.lancamentos` com `ate` (o critério, o
alocado, o não alocado e os animais de cada item: os do rateio vigente em `ate`; sem `ate`, os de hoje); `dashboard.obter` (o
valor das compras e das vendas no movimento e nas séries, e a receita de vendas com filtro por animal: os do rateio vigente no fim
do período — antes, o vigente de hoje); o custo sanitário do período na agenda (`HealthService.custoSanitario`: o alocado no fim
do período); na ficha do animal, o custo de cada aplicação (e a soma) é o do rateio que valia na data de referência dela (hoje no
rebanho; a da saída para o baixado: `HealthService.custoAlocado_`). As listas da ficha (o financeiro do animal) e o custo de
aquisição gravado no cadastro são os de hoje.

### 57.3 Estorno, correção, dependência e período fechado

- **Correção** do RATEIO: a entrada do servidor (`Correcao.entradaRateio_`: o lançamento, o critério pedido, o escopo, o pasto e a
  categoria e o período só quando diferem do lançamento, a data-base só quando difere da competência, o valor só quando é parte, a
  justificativa sem o prefixo da base zero, a lista). Com as entradas iguais (o lançamento, o critério, o escopo e a referência, o
  período, a data-base, os animais escolhidos; no MANUAL, também o valor digitado de cada um — seção 61.4), a base de cada animal é a gravada pelo original
  (`Correcao.congelado('RATEIO.bases')`, DERIVADO na tabela B da seção 50.4, que passa a ter 25 valores: 13 COPIA, 7 DERIVADO e 5
  REGRA): a pesagem ou a transferência lançada depois não reprecifica o rateio em silêncio. Mudada uma entrada, a conta é a de hoje.
- **Estorno do RATEIO**: volta a valer o rateio anterior do lançamento (o do próprio registro ou o de um RATEIO mais antigo); a
  projeção é refeita para os animais do rateio estornado e os do que volta (lidos pelas linhas cruas, porque ainda não vale) — o
  custo de aquisição do animal que o re-rateio pelo valor digitado tinha deixado de fora volta a ser o da compra.
- **Dependência**: o estorno ou a correção do evento que criou um lançamento rateado por um RATEIO que vale → `CONFLICT
  RATEIO_DEPENDENTE` com o link do rateio ("Estorne esse rateio antes de corrigir (depois, rateie de novo)"); o desfazer da
  importação com um lançamento importado rateado → `DEPENDENTE` ("recebeu valor do rateio de custo de dd/mm, lançado fora da
  importação"). A trava confere o mesmo pela invariante 25 em todo caminho.
- **Período fechado**: o comando que muda o rateio vigente de um lançamento em `fin_bloqueio_ate` (o rateio datado até ela, o
  estorno ou a correção de um datado até ela; e, desde a revisão da Fase 4, rodada 1, o rateio de qualquer data que mude o valor de
  um animal que saiu até ela — o custo e o resultado de quem saiu no período fechado; seção 64.2) pede `PERIODO_BLOQUEADO` com
  justificativa; o rateio datado depois que não mexe em quem saiu até ela não pede. Quem
  pede é o tratador (`EventService.rateioMudaNoFechamento_`: o rateio que vale na data do fechamento antes e depois, pela ordem da
  cadeia), junto com os outros avisos do rateio (a base zero, o peso estimado), numa confirmação só; a aceitação fica no evento
  (`payload_json.avisos_aceitos`, com a justificativa). A trava confere o mesmo critério (`AuditService.avisoDosRateios_`) em
  todo caminho e não repete o aviso já pedido.
- **Rateio desatualizado** (`BASE_RATEIO`, só verificação): `Rateio.desatualizado(L, cru, r)` refaz hoje a base do rateio que vale de
  um evento RATEIO pela mesma conta (`Rateio.specGravado`) e compara com as alocações gravadas; diferente → o alerta "O rateio de
  dd/mm do lançamento "X" está desatualizado: a base refeita hoje muda — <animal> (gravada → hoje)… Rateie de novo por decisão do
  dono." Nunca refeito sozinho. O detalhe do lançamento traz o mesmo (`rateios[].desatualizado`).

**Invariante 25** (`FinancialService.conferir`, a mesma na verificação e na trava; checagens `EVENTOS` e `RATEIOS`): todo RATEIO que
vale tem exatamente um RATEIOS e nenhum lançamento, parcela ou linha de animal; o lançamento existe e vale, é de natureza que se
rateia, não é anterior ao marco zero e tem competência até a data do rateio; `total_value` = o total alocado (vazio na base zero);
`criterio_pedido` só com DIRETO de um animal; o critério serve ao escopo; EVENTO aponta o registro do lançamento; PASTO aponta pasto
que existe; REBANHO e LISTA sem referência; o lançamento do próprio registro só EVENTO e por inteiro; o arrendamento só DIAS no pasto
dele; DIAS com período; os demais com data-base; total ≤ o lançamento; base zero ⇔ nenhuma alocação e a justificativa "Base zero: ".
As invariantes 16 e 17 passam a ler o rateio do próprio evento (o RATEIO não entra na soma do evento de negócio; a cópia do custo na
aplicação é do rateio que a aplicação gravou: 02, seção 6.3), e a 21 só acusa o rateio do próprio avulso.

### 57.4 `financeiro.lancamento` e as telas

`financeiro.lancamento` ganha `ratear: {pode, motivo, ja_rateado, padrao: {criterio, escopo_tipo, pasture_id, category_id,
periodo_inicio, periodo_fim, data_base, valor, por_inteiro, escopos, criterios: {escopo: [critério]}, data_minima} | null}` e
`rateios: [{rateio_id, event_id, event_type, event_date, descricao, criterio, escopo_tipo, base_total, total_alocado, justificativa,
vigente, desatualizado: {refazivel, problemas, diferencas: [{animal_id, codigo_interno, brinco, gravada, hoje}]} | null}]`; `rateio`
ganha `descricao` e `desatualizado`.

Telas: no detalhe do lançamento (Financeiro), a seção "Divisão entre os animais" mostra como foi dividido, o aviso do rateio
desatualizado, o histórico dos rateios (o que vale hoje e os substituídos, com o link do evento) e o botão "Ratear entre os
animais" / "Ratear de novo" (ou o porquê de não se ratear). O botão abre o formulário do catálogo (`evento/novo/RATEIO`, o mesmo
`Registro` de todo evento: rascunho, revisão pelo servidor, avisos com aceite, período fechado, chave guardada) com o lançamento
escolhido (`ref:FINANCEIRO`, fixo) e só os escopos e critérios que o servidor deu (`opcoes` da sessão). `mostrar_se` (só da tela;
o servidor não o lê) esconde o pasto, a categoria, o período, a data-base e a lista quando não se aplicam; o grupo escondido não vai
ao servidor. A revisão é a simulação: como divide, o que vai aos animais, o que fica sem alocar, a base zero, a base gravada na
correção, o rateio que ele substitui e o valor de cada animal (com os dias ou o peso). No detalhe do evento, a seção "Rateio" (o
lançamento, o critério, o escopo, a data-base ou o período, o distribuído e o valor por animal) e "Corrigir", que abre o mesmo
formulário pela entrada do servidor. O cliente só valida formato (`tests/cliente.naocalcula.test.js` vale).

### 57.5 Teste aleatório (`tests/apoio-fuzz.js`)

Gerador `RATEIO` (`registrarTipo`, peso 12 com custo compartilhado — o avulso, o frete, o custo do manejo — e 5 só com o
lançamento do próprio registro): os padrões do servidor no arrendamento, o lançamento do próprio registro (o critério pelo que as
linhas permitem), os escopos REBANHO, PASTO, CATEGORIA e LISTA com os três critérios e o MANUAL (às vezes somando 1 centavo a mais
ou a menos), a data-base e o período (às vezes antes do marco zero ou invertidos), a parte do valor, a data antes do lançamento e a
justificativa. Oráculo do efeito (`efeitoRateio`): as linhas cruas contra o modelo (os presentes, os pesos vigentes, os dias de
permanência pelas estadas do modelo, o maior resto em BigInt, a base zero com o motivo, o DIRETO, a base congelada na correção). A
correção (b1–b4), o período (o rateio vigente em `fin_bloqueio_ate`), a conciliação e a viagem no tempo (o grupo `lanc` com o rateio
vigente na data; na ficha, a impressão do animal inclui os RATEIO dos lançamentos em que ele tem alocação:
`digitalRateiosDoAnimal`) valem para ele; o replay independente (`tests/apoio-oraculos.js`) escolhe o rateio vigente pela ordem
da cadeia.
O estorno e a correção recusados por `RATEIO_DEPENDENTE` são recusas documentadas quando o modelo tem um RATEIO que vale sobre o
lançamento do evento (também na correção sem mudança mais tarde). `doseCongelada` (o oráculo da aplicação por peso) passou a
ignorar a dose digitada no original (`doses_informadas`, seção 53): apagada na correção, ela se refaz pelo peso, como o servidor
faz — a leva desta etapa achou o desacordo (semente 9600006) em código anterior à etapa.

### 57.6 Decisões

- O rateio é um evento (RATEIO) do motor, sem rota nova: um caminho para registrar, simular, corrigir, estornar e importar, a
  trava e a verificação de sempre. A tela parte do lançamento (`a_partir_de`), com o formulário do catálogo.
- O rateio que vale num lançamento é o último na ordem da cadeia (a correção fica no lugar do original; o re-rateio vem depois)
  entre os de `event_date` até a data pedida: o re-rateio vale dali em diante e não muda o que se pede antes dele.
- A data-base vazia é a competência do lançamento (o peso e a contagem naquele dia); o período vazio é o do lançamento; no
  escopo EVENTO, a base é a do registro (sem data-base nem período).
- Base zero não é recusa (07, seção 3.4): com o aceite, grava o rateio vazio e o motivo, e o lançamento fica "sem alocar" — salvo
  no lançamento do próprio registro, que precisa de 100% (`RATEIO_INCOMPLETO`).
- O re-rateio e o rateio pelo valor digitado pedem o porquê (`justificativa_rateio`); a base da correção sem mudança é a gravada
  (fato congelado); o rateio desatualizado só alerta (`BASE_RATEIO`, o aviso no detalhe) e nunca é refeito sozinho.
- O estorno ou a correção do registro de um lançamento rateado por um RATEIO que vale é recusado (`RATEIO_DEPENDENTE`), em vez de
  levar o rateio a outro lançamento: o dono estorna o rateio e rateia de novo o lançamento novo.
- O lançamento do próprio registro (compra, venda, rebanho inicial, morte, descarte, aplicação, aquisição avulsa) só se re-rateia
  entre os animais dele e por inteiro; o arrendamento de pasto, só pelos dias no pasto dele (03b, seção 10.3); carcaça e valor
  individual só existem nas linhas do registro.
- `mostrar_se` é só da tela: o servidor continua com as regras do tratador (`CAMPO_NAO_SE_APLICA`), e a tela esconde e não envia o
  que não se aplica.
- O período fechado do rateio é pedido pelo tratador, junto com os outros avisos (uma confirmação só); a trava fica como rede.
- O número pedido numa data usa o rateio que valia nela (a lista dos lançamentos, o painel, o custo sanitário do período, o custo
  de cada aplicação na ficha do baixado); as listas de hoje (o financeiro da ficha) e o custo de aquisição gravado, o de hoje.
### 57.7 Achados, testes e execuções

Achados do teste aleatório nesta etapa, cada um com o teste do caminho escrito e conferido falhando sem o conserto: a lista dos
lançamentos até `ate` mostrava o critério do rateio de hoje (semente 9600000); o painel numa data somava as alocações do rateio
de hoje (9700073); o estorno do re-rateio que tinha deixado um animal de fora não refazia o custo de aquisição dele (a trava
recusava; 9700006); o período fechado do rateio era pedido numa segunda confirmação, depois dos outros avisos (9700013); a ficha
do baixado mostrava o custo da aplicação pelo rateio de hoje (9800102). E um desacordo do oráculo da aplicação por peso com a
seção 53, anterior à etapa (9600006, conferido no código da E4.2).

**Testes.** `tests/financeiro.rateio.test.js` (novo, 18 testes, pela api: o arrendamento de 07, seção 3.3; o CT-13 a, b, c, d, e
e f; 1.000 sorteios; os caminhos — correção sem mudança com a base congelada, correção do período, do substituto, estorno que
devolve o anterior, estorno da correção, a posição da correção na cadeia, o DIRETO com o critério pedido —; a dependência; a
compra; o vendido no meio do período e o `BASE_RATEIO`; as recusas; o lançamento do próprio registro; o período fechado numa
confirmação só; a importação; a integridade adulterada; a regra de tempo na lista, no painel e na ficha; o estorno do re-rateio
que deixou um animal de fora), `tests/ui/fase4.rateio.test.js` (novo, Playwright, 3 testes: ratear e ratear de novo a 1280 e a
360 px; o arrendamento, o rateio desatualizado, o detalhe do evento e a correção), `tests/estorno.test.js` (o RATEIO no estorno e
na correção de todo tipo ativo), `tests/acceptance.test.js` (o CT-13 inteiro), `tests/fase2.fuzz.test.js` (a semente fixa 503 —
com o rateio no sorteio, nenhuma das anteriores chegava ao encontro de contas — e os oráculos do rateio conferindo de verdade),
`tests/events.test.js`, `tests/api.test.js` e `tests/correcao.contrato.test.js` (o tipo ativo, o pedido vazio, a tabela B com 25
valores).

**Execuções desta etapa.** Teste aleatório com o código final, 105 sementes novas × 100 passos (9900000 a 9900104, 3 processos de
35): 6.379 aceitos, 3.242 recusados, **0 falhas**; o registro do rateio foi aceito 114 vezes e recusado 50 (o oráculo do efeito
conferiu 81:
29 CABECAS × EVENTO, 10 MANUAL × EVENTO, 7 VALOR_INDIVIDUAL × EVENTO, 1 PESO_VIVO × EVENTO, 8 CABECAS × PASTO, 5 CABECAS × REBANHO,
1 CABECAS × LISTA, 13 DIAS × PASTO, 5 DIAS × REBANHO, 2 DIAS × LISTA; 46 DIRETO, 7 bases zero, 13 bases congeladas na correção, 37
correções só da data); 3.854 correções sem mudança aceitas e conferidas; a conciliação em 5.902 passos; a viagem no
tempo comparou 783.564 unidades. As levas anteriores (9600000 a 9600011, 9610000 a 9610011, 9700000 a 9700104 em parte e 9800000 a
9800104) acharam os defeitos acima. `npm test` com o código final: 962 testes, 962 aprovados, 0 falhas (1.005,2 s; as 27 sementes
fixas: 968 aceitos, 490 recusados, 0 falhas). `npm run ui:check`: 227 testes de navegador, 227 aprovados, 0 falhas (582 s); 14
arquivos .html dentro do orçamento — a página inicial montada com 367 KB de 450 KB; sob demanda, Import 48 KB, Weights 64 KB,
Health 24 KB, Reproduction 67 KB, Financial 33 KB, Events 31 KB e Settings 40 KB, de 150 KB cada.

## 58. Fase 4, E4.4 e E4.5: custo por animal e por pasto, resultado por animal e resultado gerencial com a conciliação — `Custos` (novo), `Conciliacao` (`fatos` estendido, `passagemNaLista`, `rateioEm`, `posicao`/`termosEm` com `em`, `colunas`, `competenciaEntre`, `ponte`, `custeioNaoAlocado`, `demonstrativo`, `consultaResultado`), `AnimalService` (bloco H por `Custos.blocoFicha`), `FinancialService` (`blocoFicha` saiu), `Timeline` (a origem do custo de aquisição pelo evento de negócio), `Correcao` (`RATEIO.descricao`), `EventService` (a descrição do rateio congelada), `Api` (rotas), `Financial` (Resultado, Custos), `Animals` (bloco H); `tests/financeiro.custos.test.js`, `tests/financeiro.rateio.test.js`, `tests/correcao.contrato.test.js`, `tests/convergencia2.r2.test.js`, `tests/financeiro.resultado.test.js`, `tests/apoio-ct19.js`, `tests/conciliacao.test.js`, `tests/ui/fase4.custos.test.js`, `tests/apoio-fuzz.js` (`oraculoCustos`, grupos `res`, `resD`, `custo`, `custoA` e `custoP` da viagem no tempo, `res`, `custo` e `custoP` no b4 da correção), `tests/fase2.fuzz.test.js`, `tests/acceptance.test.js`, `tests/animals.test.js`, `tests/api.test.js`, `tests/financeiro.caixa.test.js`

**Fase.** As rotas canônicas `financeiro.custosAnimal` e `financeiro.resultado` deixam de responder `NOT_FOUND` (são consultas; nenhum
comando novo, nenhum tipo de evento novo). `Api.rotas()` continua com 73 rotas: 51 canônicas (3 de fase futura: `preco.salvar`,
`relatorio.obter`, `relatorio.exportar`) e 22 extras; `tests/api.test.js` usa `preco.salvar` como o exemplo de rota futura.

### 58.1 A passagem de cada alocação (uma regra só; 07, seção 2.1 "Visão 3" e seção 6; 03a, DL-08)

`Conciliacao.fatos(tx, {animais?})` passa a devolver, além do que a seção 55 descreve: em cada lançamento, `conta_id`, `grupo` (a
cópia gravada `FINANCEIRO.categoria`), `classe` (a `classe_custo_animal` da conta, que não muda depois do primeiro lançamento),
`pasture_id`, `descricao`, `partner_id`, `event_type` e `event_date`; em cada rateio, `rateio_id`, `event_id`, `criterio`,
`escopo_tipo`, `data_base`, `periodo_inicio`, `periodo_fim`, `base_total` e a `base` de cada alocação; as passagens de **todos** os
animais do marco zero em diante (`permanencias`: a entrada e a saída com o tipo do evento; a abertura pela tabela de preços marcada
`abertura_estimada`), a passagem histórica do animal que só existe no histórico (`historicas`: a entrada de `Timeline.entradaDoCusto`
e a primeira saída histórica depois dela), os lançamentos anteriores ao marco zero à parte (`historico`, fora das três visões) e o
plano de contas (`contas`). Com `animais`, só as passagens desses (o custo de um animal; a conciliação pede todas).

`Conciliacao.passagemNaLista(lista, l, r)`: a passagem a que uma alocação pertence — (1) a aberta ou fechada pelo evento de negócio do
lançamento (`ancora`: a compra e o rebanho inicial abrem; a venda, a morte e o descarte fecham); (2) senão, a última que começou até a
data de referência da alocação: a data-base do rateio (o dia em que o animal estava no escopo), o fim do período (os dias de
permanência) ou a competência. É a regra da conciliação (o custo de quem saiu e o do rebanho ativo) e do custo por animal. Antes, o
bloco H usava "competência ≥ a entrada atual": o arrendamento de junho (competência 01/06) rateado pelos dias a quem foi comprado em
11/06 ficava fora do custo dele, como de passagem anterior (achado desta etapa; o teste do caminho falha no código de antes).
`Conciliacao.rateioEm(l, D)`: o rateio que vale em D (o último com data até D); `alocacoesEm(l, D)` = as alocações dele.
`posicao(fx, D, em?)` e `termosEm(fx, D, em?)`: `em` (padrão D) é o dia em que se pede a conta de D — só muda o rateio da aquisição
(o de `em`); a identidade fecha em qualquer `em` ≥ D.

### 58.2 Custo por animal e por pasto: `financeiro.custosAnimal` (`Custos`, puro; 07, seções 6 e 10, relatórios 14 e 15)

| Função | Contrato |
|---|---|
| `passagens(fx, id)`, `passagemEm(fx, id, D)` | As passagens do animal (as do marco zero em diante; sem nenhuma, a histórica); a de D = a última que começou até D |
| `alocacoesEm(fx, D, so?)` | `{animal_id: [{l, r, a, passagem}]}`: as alocações dos lançamentos com competência até D (os do histórico também) pelo rateio que vale em D, cada uma com a passagem (`passagemNaLista`) |
| `contas(p, itens, D, venda)` | As contas de uma passagem em D: `aquisicao` (Σ AQUISICAO_ANIMAIS; sem alocação, 0 no nascido e `null` — desconhecido, nunca zero — nos demais), `aquisicao_origem` (a regra da projeção: NEGOCIADO, NAO_SE_APLICA, ABERTURA_INFORMADA/ESTIMADA pelo lançamento do próprio rebanho inicial, DESCONHECIDO), `sanitario`, `alimentacao` (inclui a manutenção e o arrendamento de pasto), `reproducao`, `outros`, `adicionais` (reprodução + outros), `custeio`, `custo_acumulado` (aquisição + custeio; null sem aquisição), `receitas` (RECEITA_VENDA_ANIMAIS + OUTRA_RECEITA), `despesas_venda`, `por_natureza`, `dias` ([entrada, saída) com a saída até D; aberta, o dia D conta), `fechada`, `custo_diario` ({valor = custeio ÷ dias, em centavos, metade para longe do zero; motivo}), `resultado` ({valor, motivo, mensagem?}: só com a passagem fechada em D e o custo de aquisição conhecido — receita − despesas de venda − aquisição − custeio; o morto, −custo acumulado), `margem_arroba` ({valor = resultado ÷ arrobas, arrobas (2 casas), estimado, base, motivo, mensagem?}: só com a passagem fechada em D e o peso do animal na venda; sem carcaça e sem rendimento na venda, as arrobas pelo peso vivo da linha × `rendimento_carcaca_padrao_pct`, estimadas, base `VIVO_PADRAO` — seção 66.4; sem peso, DADOS_INSUFICIENTES com a frase) |
| `arrobasNaVenda(repo, p, arrobaKg)` | As arrobas do animal na venda que fechou a passagem: o peso de carcaça da linha ÷ `arroba_kg` (CARCACA, apurado) ou o peso vivo da linha × o rendimento da venda ÷ `arroba_kg` (VIVO, estimado salvo o rendimento APURADO); sem peso na linha, null |
| `doAnimal(fx, id, D, venda, alocs?, passagem?)` | `{passagem, contas, lancamentos (todas as alocações do animal até D, com `passagem_atual`, a conta, a classe, o critério, a base, o rateio que vale e a data dele), anteriores, sem_passagem}`; `passagem` (uma de `passagens(fx, id, D)`) no lugar da de D: as contas e o `passagem_atual` são os dela (seção 70.4) |
| `blocoFicha(tx, L, animal)` | O bloco H (hoje): a mesma conta, com os campos de antes (seção 26) e `classes`, `dias`, `custo_diario`, `margem_arroba`, `saida`, `historica` |
| `listaAnimais(tx, L, fx, D, de, filtros)` | Uma linha por passagem aberta em D ou fechada em [de, D] (o animal que saiu e voltou tem uma linha por passagem), do marco zero em diante: `{chave (animal + dia da entrada: estável na correção), animal_id, codigo_interno, brinco, sexo, categoria, pasture_id, pasto_nome, property_id, situacao (NO_REBANHO, VENDIDO, MORTO, DESCARTADO, BAIXADO_AJUSTE), data_referencia, entrada {data, tipo}, saida {data, tipo} | null, …as contas}` — o brinco, a categoria e o pasto do animal na data de referência (D aberta; o dia da saída fechada: o pasto de antes da saída). `totais` (cada coluna; o resultado só das linhas que o têm; `aquisicao` e `custo_acumulado` como indicadores `{valor (null — DADOS_INSUFICIENTES — sem nenhuma linha com custo de aquisição conhecido), motivo, n, sem, parcial, mensagem}`, o custo acumulado com a `aquisicao` e o `custeio` que ele soma, só das linhas com aquisição: seção 64.5; `parciais`: quem saiu sem custo de aquisição), `custeio_nao_alocado` do período, `parcial` ("Parcial: N cabeças saíram sem custo de aquisição conhecido", 07, seção 6). D antes do marco zero → `motivo` ANTERIOR_AO_MARCO_ZERO; sem marco zero → DADOS_INSUFICIENTES; `de` antes do marco zero começa nele (`antes_do_marco_zero`) |
| `listaPastos(tx, L, fx, de, ate)` | Por pasto (os com custo ou animal no período e os ativos): `{pasture_id, nome, identificacao, property_id, status, posse, arrendador_id, arrendador_nome, area_hectares, custo (a parte da competência no período dos lançamentos de CUSTEIO com o pasto, 07, 1.1), alocado e nao_alocado (o que não foi alocado pelo rateio que vale em `ate`, na mesma competência do lançamento: alocado + não alocado = custo, sem criar nem perder centavo), animais_dia (07, 3.3: [entrada, saída), `Timeline.diasPermanencia`), custo_ha {valor, motivo}, custo_animal_dia {valor, motivo}, contas [{conta_id, codigo, nome, valor}], lancamentos [{financial_id, event_id, descricao, conta_nome, data_competencia, competencia_inicio, competencia_fim, valor_lancamento, valor_periodo, alocado_periodo, nao_alocado_periodo, alocado_lancamento, criterio, rateio_data}]}`; `por_posse` (PROPRIO, ARRENDADO: pastos, custo, alocado, não alocado, animais-dia, custo por animal-dia), `total`, `custeio_sem_pasto` (o custeio do período sem pasto) e `animais_dia_total` |
| `consulta(dados)` / `custosAnimal(ctx, dados)` | A rota. dados: `{visao? (ANIMAIS — padrão — \| PASTOS), animal_id?, entrada? (com `animal_id`: o dia em que começou a passagem pedida — a linha da lista de uma passagem fechada de quem voltou; padrão, a passagem em D; seção 70.4), data? (D; padrão hoje), de? (padrão 1º de janeiro do ano de D), situacao? (TODOS — padrão —, NO_REBANHO, SAIRAM), sexo?, pasture_id?, property_id?, category_id?, busca? (brinco ou código)}`. Com `animal_id`: `{visao: 'ANIMAL', data, animal_id, codigo_interno, historica, animal (a linha da passagem em D, ou da pedida em `entrada`: a mesma da lista) \| null, motivo, mensagem, lancamentos, anteriores, sem_passagem}`. Recusas: data ou `entrada` inválida → `FORMATO_INVALIDO`; `entrada` sem passagem que começou nela até D → `NOT_FOUND`; futura → `DATA_FUTURA`; `de` depois de D → `PERIODO_INVERTIDO`; visão, situação ou sexo fora da lista → `VALOR_FORA_DA_LISTA`; animal (ou de fora do rebanho), pasto, propriedade ou categoria inexistente → `NOT_FOUND` |

O custo por pasto são os lançamentos de custeio com o pasto (o relatório 15: "FINANCEIRO com `pasture_id`, alocações"; a manutenção,
o arrendamento), por inteiro para o seu pasto (desenho-base 16.10); o custo que chega aos animais por rateio é o do custo por animal.
O custo dos pastos mais o custeio sem pasto é o custeio do demonstrativo no mesmo período (o teste aleatório e a base de
demonstração conferem).

### 58.3 Resultado gerencial: `financeiro.resultado` (`Conciliacao`, puro; 07, seção 2.1; 08, seção 3)

| Função | Contrato |
|---|---|
| `colunas(de, ate)` | Os meses de [de, ate], cortados nas pontas: `[{chave (aaaa-mm), inicio, fim, rotulo (mmm/aaaa)}]` |
| `competenciaEntre(l, ini, fim)` | A parte da competência em [ini, fim] (a conta da 1.1 até o fim menos a da véspera do início) |
| `ponte(t0, t1)` | A conciliação linha a linha de um período: os termos da identidade no fim menos os da véspera do início, cada um pedido no mesmo dia, pela mesma `identidade` (aritmética pura): `{resultado, caixa, a_receber, a_pagar, custo_rebanho_ativo (a variação do estoque de rebanho), insumos_estoque (a do estoque de insumos), despesa_antecipada, saldo_abertura, nao_operacional, direita, diferenca, fecha}`. Resultado do período = caixa + Δ a receber − Δ a pagar + Δ rebanho + Δ insumos + Δ despesa antecipada − Δ abertura − Δ não operacional. Termo que não é inteiro → `INTERNAL`. `PONTE` = os nomes, na ordem |
| `custeioNaoAlocado(fx, de, ate)` | O custeio do período não alocado a nenhum animal pelo rateio que vale em `ate`, na competência do lançamento (07, 2.1: "custeio não alocado do período") |
| `demonstrativo(fx, de, ate, {detalhe?})` | O resultado do período mês a mês, pedido em `ate`: `secoes` — RV, OR, DV (cada uma com `contas`, na ordem do plano de contas, sem as zeradas), CA (`linhas`: vendidos e descartados, mortes, baixas por ajuste; no detalhe, os `animais` de cada uma), CT (`grupos`: custos diretos, operacionais, administrativos, pela cópia gravada do grupo, cada um com as `contas`), J (juros e multas das baixas: o que reduz) e DB (descontos: o que aumenta) —, cada linha com `valores` (um por coluna, em centavos positivos; o sinal é o da seção, `sinal`) e `total`; `resultado` (RV + OR − DV − CA − CT − J + DB por coluna); `caixa` (o líquido de cada coluna e do período); `custeio_nao_alocado`; `fora_do_resultado` (a compra de animais e o saldo de abertura, a compra de insumos, o não operacional líquido — RN-083); `estoques` (rebanho e insumos no custo: início, entradas, saídas, fim; por coluna e no período: as saídas do rebanho são o custo de quem saiu); `ponte` (de cada coluna e do período); `identidade` (os termos em `ate`); `parcial` (quem saiu no período sem custo de aquisição conhecido, 07, seção 6) ou null; `fecha` e `problemas` (a ponte que não fecha, o resultado das linhas que difere do da identidade, a identidade acumulada). No `detalhe`, cada conta traz os `lancamentos` com a parte do período |
| `consultaResultado(dados)` / `resultadoGerencial(ctx, dados)` | A rota. dados: `{ano? (aaaa), mes? (aaaa-mm), de?, ate? (padrão: de 1º de janeiro até hoje), detalhe?}`; o mês e o ano em curso vão até hoje. Recusas: data, mês ou ano mal escritos → `FORMATO_INVALIDO` (campo `de`, `ate`, `mes`, `ano`); `ate` depois de hoje, ou o período que ainda não começou → `DATA_FUTURA`; invertido → `PERIODO_INVERTIDO`; mais de 120 meses → `VALOR_FORA_DA_FAIXA`. Fim antes do marco zero → `{motivo: 'ANTERIOR_AO_MARCO_ZERO', mensagem, colunas: [], secoes: [], resultado: null}` (P9); começo antes dele → `antes_do_marco_zero` (a conta começa no marco zero). No detalhe, os animais do custo de aquisição com o código e o brinco do dia da saída |

### 58.4 Regra de tempo (RELATORIO_FASE3, seção 6.6; o número pedido numa data D)

Conta só o lançamento com competência até D, pelo rateio que valia em D (o re-rateio de depois não muda D), a parcela paga até D, a
passagem do animal em D (a aberta em D ou a última que se fechou até D: a venda de depois não traz arrobas nem resultado para D —
achado desta etapa, sementes 9960031 e 9960035), o brinco, o pasto e a categoria do animal na data. Cadastros lidos como estão hoje,
por desenho: o nome e a ordem das contas (a natureza, o tipo, o grupo e a classe não mudam depois do primeiro lançamento: 03a, 4.13);
o nome, a posse, o arrendador e a área do pasto (03a, 4.2: cadastro sem vigência; a área e a posse não têm data, e mudar a posse
muda só o grupo do pasto, não os números); a categoria e o parâmetro `arroba_kg`. O histórico anterior ao marco zero fica fora das
três visões e da lista; a ficha e o detalhe do animal que só existe no histórico usam a passagem histórica dele.

**Viagem no tempo** (seção 46): a bateria ganhou os grupos `res` (o demonstrativo do ano de D até D), `resD` (o mesmo com o detalhe),
`custo` (o custo por animal em D: a lista e as linhas de cada animal), `custoA` (o detalhe de cada animal da amostra) e `custoP` (o
custo por pasto nos 90 dias até D); `res` e `resD` leem os pagamentos (`GRUPOS_DO_CAIXA`); a impressão do animal nos grupos `custo` e
`custoA` leva os RATEIO dos lançamentos dele (`GRUPOS_DO_CUSTO`), como a ficha. **Correção** (seção 50, b4): `res`, `custo` e `custoP`
entram na bateria (a correção sem mudança não muda o resultado nem o custo de ninguém). O detalhe (`resD`, `custoA`) cita os
lançamentos pelo identificador, que a correção sem mudança regrava; por isso fica fora do b4.

### 58.5 Telas (`Financial`, sob demanda; `Animals`)

O Financeiro ganha duas abas. **Resultado** (`financeiro/resultado`): o ano (vazio = este ano) ou um mês; os indicadores (o resultado
do período, o caixa líquido, o custeio não alocado, se a conciliação fecha), o rótulo "parcial", o demonstrativo por mês (as seções
com o sinal, os grupos e as contas, o resultado), "Ao lado do resultado" (o caixa líquido, o custeio não alocado e o que ficou fora
do resultado), os estoques no custo (rebanho e insumos), a **conciliação linha a linha** (a ponte de cada mês e do período, "Fecha?",
e a identidade acumulada termo a termo) e, no mês, o que o compõe (os lançamentos e os animais, com o link). **Custos**
(`financeiro/custos` e `financeiro/custos/pastos`): por animal (a data, o início do período, a situação, o pasto, a categoria, o
sexo e a busca; os totais, o custeio não alocado, o parcial; a tabela com a aquisição, o sanitário, a alimentação, os adicionais, o
acumulado, o custeio por dia, a receita, as despesas de venda, o resultado e a margem por arroba; o toque no animal abre o custo dele
na data e na passagem da linha, `financeiro/custos/animal/<id>/<data>/<entrada>`, com a ficha a um toque: seção 70.4) e por
pasto (de, até; os totais por posse e o custeio sem pasto; a tabela com a posse e o arrendador, a área, o custo, o alocado, o sem
alocar, os animais-dia, o R$/ha e o R$/animal-dia; os lançamentos dos pastos com o link para o detalhe, onde se rateia de novo). O
**bloco H** da ficha mostra as classes do custeio, os dias e o custeio por dia e a margem por arroba, e leva ao custo de todos. Todo
número vem do servidor (`tests/cliente.naocalcula.test.js` vale); a página inicial cresce só o bloco H. O link do bloco H para o
custo de todos fica numa barra de ações (`.acoes`), com o respiro de 16 px da paginação da tabela acima (alvo de toque a 360 px;
`tests/ui/compra.test.js` e `tests/ui/venda.test.js` falhavam com o link colado aos botões "Anterior" e "Próxima").

### 58.6 Decisões

- Duas rotas canônicas, sem rota extra: `financeiro.custosAnimal` serve o custo por animal, o detalhe de um animal e o custo por
  pasto (08, seção 16: "agregado por pasto"); `financeiro.resultado` serve o resultado do ano e do mês e a conciliação linha a linha
  (07, 2.1 diz "sem tela no MVP"; a tarefa da etapa pede a tela, e ela só mostra o que o servidor conferiu).
- O resultado por animal é por passagem pela fazenda (03a, DL-08): quem saiu e voltou tem uma linha por passagem; a ficha é a da
  passagem atual (ou a última), e as alocações das anteriores ficam na lista, fora das contas.
- A passagem de cada alocação é uma regra só (58.1), a mesma da conciliação; o bloco H deixou a regra "competência ≥ a entrada" (que
  perdia o arrendamento do mês de quem chegou no meio dele).
- "Variação de estoque de insumos e de rebanho conforme o desenho" (07, 2.1): o resultado não leva a compra de animais nem a de
  insumos; a tela mostra os estoques no custo (início, entradas, saídas, fim) e a variação deles na ponte de cada mês.
- O custeio não alocado de um lançamento com período segue a competência dele (a 1.1): a parte do período, fechada pelo maior resto.
- O custo diário e a margem por arroba são razões arredondadas ao centavo (metade para longe do zero) e rotuladas; a margem com o
  rendimento estimado sai marcada "estimada".
- Achado do teste aleatório fora da etapa (E4.3): o re-rateio do valor de abertura (evento RATEIO) deixava a origem do custo de
  aquisição "não informado" na projeção (a regra olhava o evento do rateio, não o lançamento); agora a abertura é o lançamento do
  próprio rebanho inicial (`Timeline`, `f.aquisicoes` com `ancora`). O teste do caminho falhava no código de antes.
- A posse e a área do pasto são cadastro sem vigência (03a, 4.2), lidos como estão hoje e documentados como exceção da viagem no
  tempo (como o nome do pasto); reconstruir pela auditoria daria o que o sistema sabia num instante, não o fato da data.
- Achado do teste aleatório fora da etapa (E4.3; semente 9970030): a correção sem mudança do RATEIO depois de renomear a conta (ou
  o pasto, a categoria) regravava a descrição com o nome de hoje (b1). A frase é cópia do cadastro de então: `RATEIO.descricao`
  (COPIA) entrou na tabela B da seção 50.4, que passa a ter 26 valores (14 COPIA, 7 DERIVADO e 5 REGRA); com uma entrada mudada, a
  frase é a de hoje. O teste do caminho (`tests/financeiro.rateio.test.js`) falhava no código de antes.
- Achado do teste aleatório no oráculo, não no servidor (semente 9980092; seção 54, achado 12): a correção de cadastro que apagou o
  pai (a certeza dele apagada junto) e mudou o nascimento, corrigida para tirar o pai, grava só o nascimento — com o pai de volta, a
  certeza dele fica, e ela não é dado digitado (a seção 54 a deixa fora da entrada). O oráculo da mudança de um campo (b2, "tirar o
  dado") esperava a certeza apagada sem o dado; passou a tirar com o dado a certeza apagada junto. O contrato do servidor ficou
  escrito em `tests/convergencia2.r2.test.js` ("achado 12, a outra ponta"); a semente falhava antes do conserto do oráculo e passa
  depois.

**Testes.** `tests/financeiro.custos.test.js` (novo, 7 testes: o CT-19 por animal com o custo diário e a margem por arroba de A1 e a
ficha; o custo por pasto do 07, 3.3 com o R$/animal-dia, o R$/ha, o alocado e o não alocado por posse; a passagem de cada alocação
e o animal que saiu e voltou; a regra de tempo — o rateio, a venda e a pesagem de depois, o retroativo, o cadastro de hoje —; os
filtros e as recusas; a importação e o desfazer; o re-rateio do valor de abertura), `tests/financeiro.resultado.test.js` (novo, 4
testes: o CT-19 inteiro pela api, também depois de estornar a venda; a regra de tempo, com o lançamento retroativo que muda só o
mês que alcança; cada caminho que grava lançamento — registro, mesmo dia, correção, correção do substituto, estorno da correção,
estorno com dependente recusado e sem —
com a ponte fechando depois de cada um; as recusas e o marco zero), `tests/apoio-ct19.js` (novo: o caso do 07, 2.2 comando a
comando), `tests/conciliacao.test.js` (a ponte, o demonstrativo do 2.2 e 400 bases sorteadas), `tests/ui/fase4.custos.test.js`
(novo, Playwright, 4 testes: o resultado e os custos a 1280 e a 360 px), `tests/financeiro.rateio.test.js` (a descrição do rateio
congelada), `tests/correcao.contrato.test.js` (a tabela B com 26 valores), `tests/convergencia2.r2.test.js` (a outra ponta do
achado 12), `tests/acceptance.test.js` (a base de demonstração: o resultado de cada ano fecha; o custo de aquisição da lista = a
projeção; os pastos mais o custeio sem pasto = o custeio), `tests/animals.test.js` (o bloco H), `tests/api.test.js` e
`tests/financeiro.caixa.test.js` (as rotas entregues); `tests/apoio-fuzz.js` (o `oraculoCustos`, os grupos da viagem no tempo e do
b4, o oráculo de tirar o dado da correção de cadastro) e `tests/fase2.fuzz.test.js` (as sementes fixas exigem que o oráculo novo
confira).

**Execuções desta etapa.** Teste aleatório com o código final, 104 sementes novas × 100 passos (9990000 a 9990103, 4 processos de
26): 6.132 aceitos, 3.332 recusados, **0 falhas**; o `oraculoCustos` conferiu 5.641 passos (17.547 animais contra o modelo das linhas
cruas, 10.503 fichas contra a rota, 46.187 custos de aquisição contra a projeção, 4.037 demonstrativos com resultado, 528 pastos com
custo); a conciliação, 5.643 passos (51.547 fins de mês); 4.001 correções sem mudança aceitas e conferidas (194.682 consultas
conferidas depois delas) e 1.470 mudanças de um campo; a viagem no tempo comparou 807.713 unidades. As levas exploratórias (a partir
de 9950000, 9960000, 9970000 e 9980000) acharam os defeitos da seção 58.6. Depois da leva só mudou o `Animals.html` (o respiro do
link do bloco H), que o teste aleatório do servidor não carrega. `npm test` com o código final: 978 testes, 978 aprovados, 0 falhas
(1.073,8 s; as 27 sementes fixas: 968 aceitos, 490 recusados, 0 falhas). `npm run ui:check`: 231 testes de navegador, 231
aprovados, 0 falhas (537 s); 14 arquivos .html dentro do orçamento — a página inicial montada com 368 KB de 450 KB; sob demanda,
Import 48 KB, Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 56 KB, Events 31 KB e Settings 40 KB, de 150 KB cada.

## 59. Fase 4, E4.7: o fechamento do período financeiro e os alertas financeiros — `Fechamento` (novo), `Config` (`config.salvar` com `fin_bloqueio_ate` pela mesma regra), `AuditService` (`avisoDasBaixas_` com a divisão no dia fechado, `avisoDosPrecos_`, `basesDesatualizadas`), `UnitOfWork` (a auditoria do plano nos avisos da trava; os avisos da trava na mesma confirmação dos do tratador: `avisosDaTravaAntecipados_`), `Caixa` (`projecao`, `alertas`, `ALERTAS`, `leiturasAlertas`; o saldo do fluxo pelas mesmas funções), `InventoryService` (os alertas financeiros no `alerta.listar`), `Api` (rotas), `Financial` (Alertas, Fechamento), `Dashboard` (as ações dos alertas financeiros), `Settings` (a data do fechamento só para leitura); `tests/financeiro.fechamento.test.js`, `tests/ui/fase4.fechamento.test.js`, `tests/apoio-fuzz.js` (`escolherFechamento`, `oraculoFechamento`, `oraculoAlertas`, `oraculoPeriodo`, grupos `alert` e `per` no b4 da correção), `tests/fase2.fuzz.test.js`, `tests/config.test.js`, `tests/financeiro.caixa.test.js`, `tests/financeiro.rateio.test.js`, `tests/fase2.fuzz.regressoes.test.js`, `tests/fase3.fuzz.regressoes.test.js`, `tests/ui/importacao-periodo.test.js`

**Fase.** Nenhum tipo de evento novo e nenhuma rota canônica nova: o fechamento é a alteração auditada do parâmetro
`fin_bloqueio_ate` ("financeiro fechado até"; 03a, seção 4.12) por um comando próprio, e os alertas financeiros entram no
`alerta.listar` (canônica; 01, seção 3.6: "cresce a cada fase"). Duas rotas extras: `financeiro.fechamento` (comando) e
`financeiro.periodos` (consulta).

### 59.1 O fechamento (05, RN-082; desenho-base, seção 11.3; 03a, seção 4.12) — `Fechamento`

O fechamento é cumulativo: o que tem data até `fin_bloqueio_ate` está fechado (fechar outubro fecha tudo até 31/10). Um caminho só
para mudar a data (lição da Fase 2): `Fechamento.conferir(tx, atual, novo, justificativa, {campo, mes})` é a regra do comando do mês
e do parâmetro gravado direto (`config.salvar`):

| Regra | Recusa |
|---|---|
| A data nova não é futura (só se fecha o que já passou; o mês que ainda não terminou não fecha) | `DATA_FUTURA` ("O mês de novembro de 2026 ainda não terminou: ele pode ser fechado a partir de 01/12/2026.") |
| Toda mudança (fechar, reabrir, mover) diz o porquê; espaço em branco não vale | `CAMPO_OBRIGATORIO` (campo `justificativa`) |
| A data é uma data | `FORMATO_INVALIDO` |

| Rota | Contrato |
|---|---|
| `financeiro.fechamento` (extra, comando) | `Fechamento.comando(pedido)` / `fechar(ctx, pedido)`. dados `{acao: FECHAR \| REABRIR, mes: aaaa-mm, justificativa}`. FECHAR M → `fin_bloqueio_ate` = o último dia de M; M já dentro do fechamento → `JA_FECHADO`; M ainda em andamento → `DATA_FUTURA`. REABRIR M → a véspera de M (M e os meses depois dele voltam a abrir), ou nenhum mês fechado (null) quando a véspera é antes do marco zero; M não fechado → `PERIODO_ABERTO`. Ação fora da lista → `VALOR_FORA_DA_LISTA`; mês mal escrito → `FORMATO_INVALIDO`; sem mês ou sem ação → `CAMPO_OBRIGATORIO`. Mais a regra de `conferir`. Grava a alteração auditada do parâmetro (`Config.planejarParametro`: AUDITORIA com o valor de antes, o novo e a justificativa; a fase C aplica), sem evento. Resumo e resposta `{acao, mes, fechado_ate_antes, fechado_ate}`; o reenvio com a mesma chave devolve a resposta do original. Com importação em curso, recusado como todo comando de negócio (desenho-base 16.8). A trava não tem o que conferir (o parâmetro não é do domínio: sem retrato) |
| `config.salvar` com `fin_bloqueio_ate` | A mesma regra (`Fechamento.conferir`), com a `justificativa` do pedido; a data igual à de hoje não grava nada nem pede justificativa. Configurações mostram a data só para leitura, com o caminho "Fechar ou reabrir o mês no Financeiro" (a tela tem um caminho só) |
| `financeiro.periodos` (extra, consulta) | `Fechamento.consultaEstado()` / `periodos(ctx)`: `{hoje, fechado_ate, marco_zero, motivo, mensagem, fecha (a conciliação das três visões até hoje), meses: [{mes, rotulo ("outubro de 2026"), inicio, fim, situacao (FECHADO, FECHADO_EM_PARTE — o parâmetro no meio do mês —, ABERTO, EM_ANDAMENTO), resultado, caixa (o resultado e o caixa líquido do mês, pela conciliação pedida hoje; no mês do marco zero, a partir dele), lancamentos (os lançamentos que valem com competência no mês, fora o histórico), em_aberto: {n, a_pagar, a_receber} (as parcelas que vencem no mês e estão em aberto hoje, sem as deduções retidas pelo comprador), fechar: {pode, ate, mensagem}, reabrir: {pode, ate, mensagem}}] (do mês de hoje ao do marco zero), historico: [{instante, usuario, de, para, acao (FECHOU, REABRIU), justificativa, op_id}] (a auditoria do parâmetro, da mais recente à mais antiga)}`. O `fechar`/`reabrir` de cada mês é a mesma conta do comando (`Fechamento.efeito`): a folha da tela mostra a frase do servidor. Sem marco zero: `motivo` DADOS_INSUFICIENTES e nenhum mês |

Fechar e reabrir não mudam número nenhum (o resultado, o fluxo, os títulos, a conciliação e o custo por animal de antes e de
depois são os mesmos: `tests/financeiro.fechamento.test.js`); mudam só o que os comandos seguintes pedem confirmar.

### 59.2 A política do período fechado em todo caminho — a trava única (`AuditService.avisosDaTrava`, seção 10.5, item 6)

O aviso `PERIODO_BLOQUEADO` (com a justificativa, um por comando, a política de `avisos_politica` aplicada) é pedido pelo estado
resultante, qualquer que seja o caminho; o tratador que já o pediu (o motor de eventos, o rateio) não o recebe de novo:

| O comando… | Pede quando | Desde |
|---|---|---|
| cria ou cancela lançamento (o avulso, a compra, a venda, a morte, o descarte, a sanidade, o estoque, o valor de abertura do rebanho inicial — o lançamento do saldo de abertura nasce no marco zero —, o bloco importado, o desfazer; o registro, o retroativo, a correção, a correção do substituto, o estorno e o estorno da correção) | a competência até `fin_bloqueio_ate` | Fase 2 (seção 10.5) |
| dá, desfaz ou muda uma baixa (também a baixa em parte) | o pagamento, o de antes ou o de depois, até a data | E4.2 (seção 56.3) |
| **divide uma parcela** (o desdobramento, também o da baixa em parte) | o dia do comando até a data (a parcela dividida vale até o dia do desdobramento: `Caixa.parcelasEm`; com o parâmetro em hoje, a divisão de hoje muda os títulos do dia fechado) | E4.7 |
| muda o rateio que vale num lançamento numa data fechada, ou o valor de quem saiu até ela | o rateio que vale em cada data até ela é outro (o novo, o estorno ou a correção, também de um rateio substituído antes do fechamento); depois dela, o valor de um animal que saiu até ela é outro (`Rateio.mudaNoFechamento`) | E4.3 (seção 57.3); seção 64.2 |
| **grava ou muda um preço de referência** (TABELA_PRECOS, por `preco.salvar` ou por qualquer comando que grave a tabela) | a vigência começando até a data (o patrimônio numa data usa o preço que valia nela: 03a, seção 4.14) — lido no retrato de depois e, quando o comando não leu a aba, pela auditoria do plano, que a UnitOfWork passa à trava (`auditoria`) | E4.7 |
| **cria, cancela ou corrige um registro sem lançamento com data até a data** (a morte e a baixa na contagem sem custo, a pesagem, o nascimento, a entrada sem valor — o rebanho do marco zero, a outra entrada; o registro, o retroativo, a correção, o estorno e o desfazer; o bloco importado com registro até a data pede no bloco, e a conclusão não pede) | o retrato de antes e o de depois diferem, do mês do primeiro registro mexido até o fechamento, no resultado de um mês fechado (o custo de aquisição de quem saiu nele), no custo do rebanho ativo no fim de um mês fechado ou no patrimônio estimado no fim dele (`AuditService.avisoDoRebanho_`; o comando com todos os registros depois da data não faz a conta) | seção 65.3 |

**Uma confirmação só** (achado do teste aleatório desta etapa, semente 10300005): com um aviso do tratador ainda não aceito, o
comando para antes da trava; agora a `UnitOfWork` monta o plano e o retrato de depois também nesse ponto (`avisosDaTravaAntecipados_`,
sem as checagens de integridade, que continuam depois do aceite) e devolve os avisos da trava no mesmo NEEDS_CONFIRMATION. Antes, o
preço repetido no período fechado pedia POSSIVEL_DUPLICIDADE e, aceito, PERIODO_BLOQUEADO numa segunda confirmação (o mesmo valia para
qualquer comando com aviso próprio cujo estado resultante pede o do período). O SIMULAR já juntava os dois.

A mensagem diz o que muda ("A divisão da parcela 3 de "Sal mineral", que este comando faz hoje, cai em 10/07/2026, dentro do período
financeiro fechado (até 10/07/2026). Confirme com uma justificativa."; "O preço de referência que este comando grava vale a partir de
01/05/2026, dentro do período financeiro fechado (até 31/05/2026): ele muda o patrimônio de datas já fechadas…"). Nos comandos dos
títulos, a justificativa do pedido (desfazer, dividir) vale também como a do aviso (um campo só na tela, seção 56.3).

### 59.3 Os alertas financeiros (desenho-base, seção 6, "Alertas": "parcela a vencer/vencida", "rateio desatualizado") — `Caixa.alertas`

Calculados na leitura, de hoje, em `alerta.listar` (o Início e a aba Alertas do Financeiro; também o `sistema.bootstrap`, pela mesma
consulta). `InventoryService.ALERTAS` passa de 12 para 17 códigos (`Caixa.ALERTAS`, no fim). Cada alerta financeiro tem `grupo:
'FINANCEIRO'`, `rota` (a tela que o explica) e `itens` (até 50), pela mesma conta da tela a que leva:

| Código | Nível | Conta | Campos |
|---|---|---|---|
| `PARCELA_VENCIDA` | AVISO | os títulos em aberto hoje com vencimento antes de hoje (`Caixa.titulos`, situação VENCIDOS: a lista de "A pagar e a receber"), sem as deduções descontadas pelo comprador (quitadas junto com o recebimento da venda; não se pagam sozinhas). "2 títulos vencidos e em aberto: R$ 300,00 a pagar e R$ 120,00 a receber. O mais antigo venceu em 10/03/2026. Dê a baixa no que já foi pago ou recebido." | `a_pagar`, `a_receber`, `ids` (as parcelas), `itens` [{parcela_id, financial_id, event_id, lancamento, conta_nome, tipo, parceiro, parcela_num, parcelas_do_lancamento, data_vencimento, valor, dias_atraso, deposito_esperado}] |
| `PARCELA_A_VENCER` | AVISO | os que vencem de hoje até hoje + `alerta_parcela_a_vencer_dias` (padrão 7; 0 desliga), pela mesma lista (A_VENCER com `ate`) | os mesmos, mais `ate` |
| `SALDO_PROJETADO_NEGATIVO` | AVISO | o saldo de caixa de hoje (o saldo inicial informado mais os pagamentos desde ele) e, a cada dia de vencimento de uma parcela em aberto, o saldo projetado no fim dele (`Caixa.projecao`: as mesmas funções do "saldo no fim" do fluxo de caixa — `saldoInicialEm_`, `saldoRealizado_`, `previstosDesde_`, `saldoProjetado_`; as vencidas em aberto entram como devidas hoje, como no fluxo — seção 64.3); o primeiro dia negativo, sem horizonte. Sem o saldo inicial informado e com algo a pagar de hoje em diante: `nao_avaliados` (DADOS_INSUFICIENTES; P9) | `data`, `saldo` (o do primeiro dia negativo), `saldo_hoje`, `menor: {data, saldo}`, `rota: financeiro/fluxo` |
| `RATEIO_DESATUALIZADO` | AVISO | os lançamentos com um rateio que vale cuja base refeita hoje difere da gravada: `AuditService.basesDesatualizadas(tx, L)`, a mesma função do alerta BASE_RATEIO da verificação de integridade (uma regra só); "Rateie de novo por decisão do dono" — nunca refeito sozinho | `ids` (os lançamentos), `itens` [{financial_id, lancamento, data_competencia, valor, rateio_id, mensagem, mais}] |
| `LANCAMENTO_SEM_CONTA` | ERRO | o lançamento que vale com a conta vazia ou fora do plano de contas (a linha da conta apagada ou o código mexido à mão na planilha; no resultado ele aparece em "Conta sem cadastro"; a verificação acusa a chave estrangeira) | `ids`, `itens` [{financial_id, event_id, lancamento, data_competencia, valor, conta_id, mensagem (a frase do item, sem o identificador da conta: seção 64.5)}] |

No Início, cada alerta financeiro tem a ação para o Financeiro ("Ver os títulos vencidos", "Ver o que vence", "Ver o fluxo de caixa",
"Ver os rateios", "Ver os lançamentos"); o "não avaliado" do saldo fica só na aba Alertas do Financeiro (o saldo inicial é opcional, e
a linha ficaria para sempre no Início de quem não usa o caixa).

### 59.4 Regra de tempo, viagem no tempo e correção

- `fin_bloqueio_ate` é parâmetro só dos comandos (seção 46): não muda número nenhum de consulta.
- `alerta.listar` e `financeiro.periodos` são consultas de hoje (seção 46, exceções: "`alerta.listar`… de hoje"); ficam fora da
  bateria da viagem no tempo. O que eles mostram é a conta de consultas datadas que a viagem no tempo confere: os títulos
  (`Caixa.titulos`, grupo `tit`), o saldo do fluxo (as mesmas funções, grupo `fluxo`) e o resultado e o caixa de cada mês (a
  conciliação, grupo `conc`).
- Oráculo da correção (seção 50, b4): os grupos `alert` (os alertas financeiros sem os identificadores e sem o número da parcela, que a
  correção regrava — a parcela que restou de uma baixa em parte ganha o número seguinte no substituto —, com os itens em ordem
  canônica) e `per` (a tela do fechamento sem o histórico) entram na bateria: a correção sem mudança não muda nenhum alerta nem número
  de mês.

### 59.5 Teste aleatório (`tests/apoio-fuzz.js`)

- **Gerador** (`escolherFechamento`, num gerador à parte: as sequências das sementes não mudam): o período fechado sorteado (o
  parâmetro gravado direto, agora com a justificativa) vira às vezes o comando do mês (fechar ou reabrir; o mês em andamento, o já
  fechado, o aberto, sem a justificativa, a ação e o mês mal escritos), às vezes vai sem a justificativa, e às vezes grava o saldo
  inicial do caixa (o valor e a data: antes, o teste aleatório nunca o informava, e o saldo projetado não tinha o que conferir). O
  comando trocado fica na sequência gravada (repetição e encolhimento).
- **Oráculos**: `oraculoFechamento` (o efeito e a recusa pelo modelo: o fim do mês, a véspera ou nenhum, cada código de recusa, a
  auditoria com o valor de antes, o novo e a justificativa; o reenvio e a versão velha ficam com os oráculos deles); `oraculoAlertas`, depois de todo passo que grava (os títulos vencidos e a
  vencer pelas linhas cruas, com os valores; o saldo projetado pelo saldo inicial, os pagamentos e as parcelas em aberto; o rateio
  desatualizado = os lançamentos dos achados BASE_RATEIO da verificação do mesmo passo; nenhum lançamento sem conta); `oraculoPeriodo`
  passa a esperar o aviso também na divisão da parcela no dia fechado e no preço de referência com vigência até a data.

### 59.6 Decisões

- O fechamento é a alteração auditada do parâmetro (03a, 4.12), sem evento: um comando próprio por mês (FECHAR e REABRIR) e o
  parâmetro gravado direto pela mesma regra. Reabrir só move a data: as "reversões de fechamento" que 07, seção 11, deixa fora do MVP
  são lançamentos de estorno contábil, que este sistema não tem (o passado é reapresentado sob `fin_bloqueio_ate`).
- Cumulativo: fechar um mês fecha tudo até o fim dele; reabrir devolve à véspera do mês (nenhum mês antes do marco zero).
- A justificativa vale nos dois sentidos ("fechar e reabrir mês, com justificativa"), e fica na AUDITORIA (o histórico da tela).
- O mês em andamento não fecha (o fim dele é futuro); o parâmetro pode ir até hoje. Com ele em hoje, a divisão de uma parcela hoje
  mexe no período fechado e pede o aviso.
- O preço de referência (E4.6) entra na política pela trava, para todo comando que grave a tabela; o valor de abertura em massa, pelo
  lançamento do saldo de abertura que ele cria ou cancela (competência no marco zero).
- "Lançamento sem conta" é o lançamento que vale com a conta vazia ou fora do plano de contas (a planilha mexida à mão): pelo sistema,
  todo lançamento nasce com conta, e a natureza e o tipo gravados mantêm os números certos; o alerta é de ERRO e manda restaurar ou
  investigar.
- O saldo projetado segue a regra do fluxo de caixa (sem horizonte; desde a revisão da Fase 4, rodada 1, com as vencidas em aberto
  como devidas hoje: seção 64.3); sem o saldo inicial, "não avaliado" só quando
  há o que pagar de hoje em diante, e só no Financeiro.
- A dedução retida pelo comprador fica fora dos alertas de títulos (a lista de títulos a mostra, com o depósito esperado).
- As rotas `financeiro.fechamento` e `financeiro.periodos` são extras (08, seção 16): a tela precisa do comando do mês e dos meses
  com o que fechar e reabrir faria; documentadas aqui.
- Achado do teste aleatório no oráculo, fora da etapa (semente 10400007): tirar, numa correção de cadastro, o pai de um animal que o
  mesmo evento corrigiu junto com o sexo do pai de antes devolveria ao animal um pai fêmea; o servidor recusa (`CONFLICT`
  `REFERENCIA_GENEALOGICA`, com o caminho), e o oráculo de tirar o dado (b2) passou a aceitar essa recusa como do desenho.
- Observação (E4.2, fora da etapa): a correção sem mudança grava os mesmos títulos (vencimento, valor, situação), mas numera de novo as
  parcelas do substituto — a que restou de uma baixa em parte ganha o número seguinte. Não muda número nenhum; o b4 dos alertas
  compara os itens sem o número da parcela.

### 59.7 Achados, testes e execuções

Achados do teste aleatório nesta etapa, cada um com o teste do caminho escrito e conferido falhando sem o conserto: o aviso do período
fechado vinha numa segunda confirmação depois dos avisos do próprio comando (o preço repetido no período fechado: POSSIVEL_DUPLICIDADE e,
aceito, PERIODO_BLOQUEADO; semente 10300005) — agora vem no mesmo pedido (`UnitOfWork`, 59.2). E, no oráculo, a recusa da genealogia ao
tirar o pai (59.6). A política nova (a divisão no dia fechado, o preço de referência) e a regra do parâmetro gravado direto também
tiveram o teste escrito antes: sem o conserto, falham.

**Testes.** `tests/financeiro.fechamento.test.js` (novo, 14 testes, pela api: fechar e reabrir com as recusas, a auditoria e o
histórico; o parâmetro gravado direto pela mesma regra; a tela dos meses pela mesma conta do comando; fechar e reabrir sem mudar número
nenhum; o período fechado pelo comando do mês no avulso — registro, retroativo, mesmo dia, correção, correção do substituto, a correção
para dentro do fechamento, o estorno da correção, o estorno com o rateio dependente e sem ele —, na baixa, no desfazer, na baixa em
parte, na divisão no dia fechado e depois dele, com BLOQUEIA e IGNORA; o rateio, o valor de abertura e o preço de referência — por um
comando que grava a tabela e por `preco.salvar`; os alertas por todo caminho — registro, retroativo, baixa, divisão, correção, estorno, o
limite de dias —, a dedução retida, o saldo projetado contra o fluxo por dia, o rateio desatualizado contra a verificação, o lançamento
sem conta pela planilha mexida à mão; o painel e o bootstrap; as rotas; o aviso do período na mesma confirmação),
`tests/ui/fase4.fechamento.test.js` (novo, Playwright, 5 testes: os alertas no Início e na aba Alertas, o fechamento e a reabertura
com a justificativa e o lançamento no mês fechado com o "Vi e confirmo", a 1280 e a 360 px; Configurações com a data só para leitura),
`tests/config.test.js`, `tests/financeiro.caixa.test.js`, `tests/financeiro.rateio.test.js`, `tests/fase2.fuzz.regressoes.test.js`,
`tests/fase3.fuzz.regressoes.test.js` e `tests/ui/importacao-periodo.test.js` (o parâmetro do fechamento com a justificativa que a regra
pede), `tests/fase2.fuzz.test.js` (as sementes fixas exigem que os oráculos novos confiram: fechar, reabrir, o parâmetro, os alertas, os
títulos vencidos e a vencer, o saldo projetado e o rateio desatualizado).

**Execuções desta etapa.** Teste aleatório com o código final do servidor e do oráculo (salvo o conserto da recusa da genealogia no b2,
feito depois da leva e com a semente que a achou repetida inteira), 105 sementes novas × 100 passos (10400000 a 10400104, 3 processos
de 35): 6.134 aceitos, 3.353 recusados e 1 falha — a do oráculo (10400007), que, consertado, repetida com 100 passos dá 68 aceitos, 30
recusados e 0 falhas. Os oráculos desta etapa conferiram: os alertas em 5.771 passos (3.794 com títulos vencidos, 407 com títulos a
vencer, 585 com o saldo projetado — 231 com o saldo negativo —, 32 com o rateio desatualizado); o comando do mês aceito 19 vezes (15
fechar, 4 reabrir) e recusado 42 (16 PERIODO_ABERTO, 10 DATA_FUTURA, 10 CAMPO_OBRIGATORIO, 2 JA_FECHADO, 2 FORMATO_INVALIDO, 2
VALOR_FORA_DA_LISTA); o parâmetro com a justificativa aceito 25 vezes; o período fechado pedido pelo preço de referência 33 vezes; a
conciliação em 5.771 passos; 3.821 correções sem mudança aceitas e conferidas (203.259 consultas conferidas depois delas, com os grupos
`alert` e `per`) e 1.447 mudanças de um campo; a viagem no tempo comparou 806.167 unidades. As levas anteriores (10100000 a 10100104,
10200000 a 10200104 e 10300000 a 10300005) acharam o aviso em duas confirmações e dois defeitos do próprio oráculo novo (o reenvio do
comando do mês tratado como comando novo; o b4 dos alertas pela ordem dos identificadores), consertados; a leva 10200000 a 10200104 (com
o código de antes do conserto da confirmação única) deu 6.020 aceitos, 3.426 recusados e 0 falhas.

**Retomada (27/11/2026, depois da pausa pelo limite de uso).** O código da etapa estava inteiro; mudou só o comentário de
`AuditService.avisosDaTrava` (estava solto acima de `avisoDasBaixas_` e passou a dizer a ordem dos quatro caminhos sem lançamento
mexido: a baixa e a divisão, o rateio e o preço). Executado de novo, com o código de agora: `npm test` antes de mexer, 1.002 de 1.002;
o teste aleatório com 105 sementes novas × 100 passos (10700000 a 10700104, 3 processos de 35), 6.043 aceitos, 3.544 recusados e **0
falhas** — os alertas conferidos em 5.665 passos (3.234 com títulos vencidos, 381 com títulos a vencer, 223 com o saldo projetado —
28 com o saldo negativo —, 52 com o rateio desatualizado), o comando do mês aceito 22 vezes (19 fechar, 3 reabrir) e recusado 30 (17
PERIODO_ABERTO, 5 DATA_FUTURA, 5 CAMPO_OBRIGATORIO, 2 VALOR_FORA_DA_LISTA, 1 JA_FECHADO), o parâmetro com a justificativa aceito 12
vezes, o período fechado pedido pelo preço de referência 31 vezes, a conciliação em 5.665 passos (53.555 fins de mês), 3.657
correções sem mudança aceitas e conferidas (184.899 consultas conferidas depois delas, com os grupos `alert` e `per`), 1.402 mudanças
de um campo, e a viagem no tempo comparou 835.663 unidades. A divisão da parcela no dia fechado (o parâmetro em hoje) não saiu nesta
leva; fica com o teste do caminho (`tests/financeiro.fechamento.test.js`). Execução final: `npm test` 1.006 de 1.006; `npm run
ui:check` 240 de 240 (o primeiro deu 237 de 240, as 3 falhas da etapa paralela E4.6 — o campo `valor_abertura_origem` na correção do
rebanho inicial —, que ela consertou).

## 60. Fase 4, E4.6: preços de referência e patrimônio — `Patrimonio` (novo), `EventService` (`abertura_` com o modo, `aberturaPelaTabela_`, `planejarCorrecao`), `EventCatalog` (ENTRADA_INICIAL: `valor_abertura_origem`, `rotulos_opcoes`, a leitura de TABELA_PRECOS), `Correcao` (`ENTRADA_INICIAL.valor_tabela`; a entrada sem mudança com o modo), `AuditService` (FK: o valor manual de animal anulado), `Api` (rotas), `Financial` (Patrimônio), `Components` (`atualizarGrupos`: os campos de cada animal pelo cabeçalho); `tests/patrimonio.test.js`, `tests/ui/fase4.patrimonio.test.js`, `tests/apoio-fuzz.js` (`escolherPatrimonio`, `gerarPreco`, `gerarAbertura`, `efeitoAbertura`, `conferirAberturaPelaTabela`, `oraculoPatrimonio`, o grupo `pat` da viagem no tempo e do b4, o preço novo no marco zero do ensaio da correção), `tests/fase2.fuzz.test.js`, `tests/correcao.contrato.test.js`, `tests/telas.test.js`, `tests/api.test.js`, `tests/financeiro.caixa.test.js`; na retomada, `AuditService` (`conferirPrecos_`), `Patrimonio` (`problemasDaLinha`, a cobertura com `peso_medido`), `Custos` (`passagens` em D), `Conciliacao` (`fatos`: a passagem histórica), `Correcao` (`entrada`: o modo INFORMADO), `Components` (`resumoLocal`), `Financial` (as colunas da cobertura na série), `tests/financeiro.custos.test.js`, `tests/ui/fase4.patrimonio.test.js`

O desenho: 03a, seção 4.14 (TABELA_PRECOS), 07, seções 6 e 7 (o valor de abertura em massa pela tabela de D0 e o patrimônio), 03b,
seção 2.6 (`valor_abertura_origem`: INFORMADO · TABELA_PRECOS; um evento usa um modo só), 05, RN-085 a RN-087, e 08, seções 3 e 16.

### 60.1 `Patrimonio` (puro)

| Função | Contrato |
|---|---|
| `tabela(repo)` | As linhas de TABELA_PRECOS por alvo: `{ANIMAL: {animal_id: [x]}, CATEGORIA: {category_id: [x]}, GERAL: [x], linhas: [x]}`, x = `{linha, pos}` (pos = a ordem de gravação) |
| `vigenteEm(lista, D)` | O preço vigente em D numa lista do mesmo alvo: início até D e fim vazio ou a partir de D (os dois limites contam); a de início mais recente; no mesmo início, a gravada depois (`created_at`, depois a ordem da planilha). null sem nenhuma |
| `precoDoAnimal(T, animalId, categoryId, D, validade)` | A ordem de busca (03a, 4.14; 07, seção 7): o valor manual do animal (escopo ANIMAL) vigente em D e com até `validade` dias contados do início → o preço da categoria do animal em D → a linha geral → nenhum. `{linha, origem (ANIMAL, CATEGORIA, GERAL ou null), manual_vencido (a linha do manual que passou da validade)}` |
| `valorPelaLinha(linha, kg, params)` | Em centavos inteiros, cada animal arredondado ao centavo (meio para cima): CABECA = o valor; KG_VIVO = kg × valor; ARROBA = kg × rendimento ÷ 100 ÷ `arroba_kg` × valor (o rendimento da linha; sem ele, `rendimento_carcaca_padrao_pct`). Sem linha → `SEM_VALOR_DE_REFERENCIA`; a base pede peso e não há → `DADOS_INSUFICIENTES` com `sem_peso`. `{valor, motivo, usa_peso, sem_peso, arrobas, rendimento_pct}`. A conta em inteiros exatos vale até `VALOR_MAX` (R$ 1.000.000,00 por unidade) |
| `valorDoAnimal(T, animalId, categoryId, D, peso, params)` | O valor estimado do animal em D (RN-085): `{valor, motivo, origem, preco_id, base, preco, rendimento_pct, arrobas, peso_kg, peso_situacao, peso_estimado, usa_peso, sem_peso, manual_vencido}`. `peso` = `AnimalService.pesoVigente` em D (o mesmo da UA e do peso médio) |
| `valoracao(L, T, D, filtros)` | Os animais presentes em D (`InventoryService.presentes`) que casam com os filtros (o sexo; o pasto, a propriedade e a categoria em D), com a categoria em D (`AnimalService.categoriaEm`), o peso vigente em D e o valor: `{motivo, itens: [{x, categoria, peso, v}], total, cobertura}` |
| `serie(L, T, D, filtros, n)` | Os `n` meses até o de D (07, seção 9, G9), cada ponto no fim do mês (o do mês de D, em D): `{mes, data, valor, motivo, parcial, cabecas, valoradas, pct, peso_medido, peso_estimado, sem_valor}`. Mês antes do marco zero → ANTERIOR_AO_MARCO_ZERO; com cabeças e nenhuma valorada → SEM_VALOR_DE_REFERENCIA |
| `consulta(dados)` / `consultar(ctx, dados)` | A consulta `financeiro.patrimonio` (60.2) |
| `comandoSalvar(pedido)` / `salvar(ctx, pedido)` | O comando `preco.salvar` (60.3) |
| `comandoAbertura(pedido)` / `aplicarAbertura(ctx, pedido)` / `simularAbertura(ctx, pedido)` | O comando `preco.aplicarAbertura` e a prévia `preco.simularAbertura` (60.4) |

### 60.2 `financeiro.patrimonio` (rota extra, CONSULTA)

`dados`: `{data? (D; padrão hoje), property_id?, pasture_id?, sexo?, category_id? (o pasto, a propriedade e a categoria do animal em
D), serie_meses? (0 a 36; padrão 12; 0 = sem série), de? (o início do período do negociado; padrão o 1º dia do mês 11 meses antes do
de D), animais? (true: a lista por animal)}`. Devolve:

- `estimado`: `{valor, motivo, n, rotulo: 'estimado', parcial}` — a soma dos animais valorados (P9: o rebanho vazio vale 0,00; com
  cabeças e nenhuma valorada, null com SEM_VALOR_DE_REFERENCIA; antes do marco zero, ANTERIOR_AO_MARCO_ZERO);
- `cobertura`: `{cabecas, valoradas, pct, por_manual, por_categoria, por_geral, manual_vencido, peso_medido, peso_estimado, sem_peso,
  sem_referencia, rotulo}` — "412 de 430 cabeças valoradas (95,8%): 35 por valor manual, 377 pela tabela; 61 com peso estimado; 18
  sem valor de referência" (07, seção 7). `peso_medido`: os valorados por kg ou por arroba com a pesagem dentro de
  `peso_validade_dias` (a situação PESADO do peso vigente); `peso_estimado`: os valorados por kg ou por arroba com o peso estimado
  (a pesagem vencida, o peso de referência da categoria ou a estimativa visual). O valorado por cabeça não usa peso e não entra em
  nenhum dos dois. Na frase, "N com pesagem recente" vem antes de "N com peso estimado";
- `por_categoria` e `por_pasto`: `[{chave, nome, cabecas, valoradas, valor (null sem nenhuma valorada, com o `motivo`), motivo, parcial, sem_referencia, sem_peso, pct}]` (seção 64.5), a mesma soma agrupada
  pelo atributo do animal em D (as partes somam o total, sem centavo a mais ou a menos);
- `custo`: `{valor (null, DADOS_INSUFICIENTES, sem nenhuma cabeça com custo: seção 64.5), motivo, parcial, cabecas, com_custo, sem_custo, nascidos, rotulo: 'custo'}` — o custo de aquisição do rebanho ativo em D (a passagem
  aberta em D pela conta de `Custos.contas`; sem filtro, é o termo `custo_rebanho_ativo` da conciliação);
- `negociado`: `{de, ate, valor, cabecas, vendas, preco_medio_cabeca, rotulo: 'negociado'}` — a receita das vendas (RECEITA_VENDA_ANIMAIS)
  com data no período, pelas alocações do rateio que vale em D; com filtro, o animal no dia da venda (o pasto antes da saída, a
  categoria daquele dia). Os três rótulos nunca são somados (RN-087);
- `serie` (60.1), `animais?` (o retrato em D: o brinco daquele dia, a categoria, o peso e a situação dele, o preço usado e o valor);
- `precos`: `{vigentes, todas}` — a tabela como está hoje, com o alvo pelo nome, a marca `vale_na_data` e o rótulo do escopo e da base;
- `abertura`: o estado do valor de abertura do rebanho inicial hoje (`eventos, animais, informados, pela_tabela, sem_valor,
  pode_aplicar, pode_desfazer`); `parametros` (os que a conta lê).

Recusas: data inválida → FORMATO_INVALIDO; futura → DATA_FUTURA; `de` depois de D → PERIODO_INVERTIDO; série fora da faixa →
VALOR_FORA_DA_FAIXA; sexo fora da lista → VALOR_FORA_DA_LISTA; pasto, propriedade ou categoria inexistente → NOT_FOUND. Rota própria
em vez de `inventario.posicao` (08, seção 16: "rota própria, se criada, só troca a coluna de consultas"): a posição continua sem ler o
financeiro, e o patrimônio lê TABELA_PRECOS, os lançamentos e as alocações.

**Regra de tempo.** A resposta de D é função dos fatos até D (o rebanho, a categoria e o peso em D pela linha do tempo; as vendas e as
alocações com data até D) e das linhas de TABELA_PRECOS com início até D (a linha nova com início depois de D não muda D; a com
início até D é fato retroativo e muda D). Lidos como estão hoje, por desenho (seção 46): as regras e o peso de referência das
categorias, os pastos, o nome das contas e os parâmetros `peso_validade_dias`, `patrimonio_valor_manual_validade_dias`,
`rendimento_carcaca_padrao_pct` e `arroba_kg`; a tabela de preços com os nomes de hoje (`precos`) e o estado do valor de abertura
(`abertura`) são de hoje. O rendimento da arroba fica gravado na linha (60.3): mudar o padrão depois não muda o valor de uma data.

### 60.3 `preco.salvar` (rota canônica, COMANDO)

`dados`: `{campos: {escopo (ANIMAL | CATEGORIA | GERAL), animal_id (só no ANIMAL), category_id (só na CATEGORIA), base (CABECA |
KG_VIVO | ARROBA), valor (centavos > 0, até R$ 1.000.000,00), rendimento_carcaca_pct (só na ARROBA; entre 0 e 100, exclusivos, 1
casa; vazio = o padrão das configurações, gravado na linha), vigencia_inicio, vigencia_fim? (≥ início), fonte?, observacoes?},
justificativa?, justificativa_aviso?}`. Só de inserção (03a, 4.14: nenhuma coluna é editável): a linha nasce por
`AuditService.criacao` (CRIAR, com o carimbo da operação). `preco_id` no pedido → VALIDATION `PRECO_NAO_SE_EDITA`. Recusas
VALIDATION: `CAMPO_OBRIGATORIO`, `VALOR_FORA_DA_LISTA`, `CAMPO_NAO_SE_APLICA` (o alvo ou o rendimento que não é do escopo ou da base),
`CAMPO_DESCONHECIDO`, `VALOR_INVALIDO`, `VALOR_FORA_DA_FAIXA`, `FORMATO_INVALIDO`, `VIGENCIA_INVERTIDA`, `NAO_ENCONTRADO` (o animal
anulado, pendente ou de referência; a categoria inexistente), `CATEGORIA_INATIVA`. O mesmo preço de uma linha que já existe (alvo,
base, valor, rendimento e vigência) → aviso `POSSIVEL_DUPLICIDADE` (com a política). O preço com início no período financeiro fechado
pede `PERIODO_BLOQUEADO` pela trava (seção 59, `avisoDosPrecos_`). Devolve `{preco_id, preco, substitui}` (`substitui`: a linha que
valia no início do novo para o mesmo alvo, que ele substitui dali em diante).

### 60.4 `preco.aplicarAbertura` (rota extra, COMANDO) e `preco.simularAbertura` (rota extra, CONSULTA)

O valor de abertura do rebanho inicial pela tabela de preços do marco zero (07, seção 6: "em massa pela TABELA_PRECOS de D0";
ABERTURA_ESTIMADA), num comando só, auditado e reversível. `dados`: `{acao (APLICAR — padrão — | DESFAZER), justificativa,
event_ids? (só estes rebanhos iniciais), justificativa_aviso? (o período financeiro fechado)}`.

- **Alvos.** APLICAR: os rebanhos iniciais que valem sem nenhum valor de abertura e os que já estão pela tabela (aplicar de novo com a
  tabela de hoje, só os em que algum animal muda de valor; nenhum muda → `NADA_A_APLICAR`); o com valor informado animal a animal fica
  como está (um evento usa um modo só). DESFAZER: os que estão pela tabela. Sem alvo → VALIDATION `NADA_A_APLICAR` com o porquê; sem o
  marco zero → `SEM_MARCO_ZERO`; `event_ids` de evento que não é rebanho inicial que vale → NOT_FOUND.
- **O mesmo caminho da correção.** Cada alvo é corrigido pelo MESMO planejamento de `evento.corrigir` com `dados.mudanca`
  (`EventService.planejarCorrecao(tx, {event_id, justificativa, mudanca: {campos: {valor_abertura_origem: 'TABELA_PRECOS' | null}}},
  {recalcularAbertura})`), todos na mesma operação (uma chave, um commit, a trava sobre o conjunto): cada substituto aponta o original
  em `reversal_of_event_id` e leva a justificativa no payload. Os erros de qualquer alvo recusam o comando inteiro, sem repetir o que
  vale para todos (a justificativa do aviso); o PERIODO_BLOQUEADO vem uma vez. As leituras são as de `evento.corrigir` com TABELA_PRECOS.
- **Resposta.** `{acao, eventos: [{event_id (o substituto), substitui, animais, com_valor, total}], animais, com_valor, sem_valor,
  total, abertura}`. A prévia `preco.simularAbertura` é o mesmo tratador sem gravar: `impactos = {acao, eventos, data, animais,
  valorados, sem_referencia, sem_peso, total, por_evento}`.
- **Reversível.** DESFAZER tira os valores pela tabela: o rebanho inicial volta a ficar sem valor de abertura (custo de aquisição
  DESCONHECIDO), e o custo, o resultado e a conciliação de toda data voltam aos de antes da aplicação (`tests/patrimonio.test.js`).
- **Importação.** A importação de ANIMAIS grava um rebanho inicial por bloco; a aplicação em massa corrige todos numa operação. Depois
  dela, desfazer a importação é recusado como sempre que há lançamento posterior sobre os animais importados (CONFLICT `DEPENDENTE`, com
  os rebanhos iniciais corrigidos); com a importação em curso, a aplicação é recusada (desenho-base 16.8).

### 60.5 O valor de abertura pela tabela no motor (ENTRADA_INICIAL) — `EventCatalog`, `EventService`, `Correcao`

- **Catálogo.** O cabeçalho do rebanho inicial ganha `valor_abertura_origem` (lista INFORMADO · TABELA_PRECOS, padrão INFORMADO na
  tela, com `rotulos_opcoes`); o valor por animal (`valor_abertura`) tem `mostrar_se` pelo modo; o tipo lê TABELA_PRECOS. No
  formulário, `atualizarGrupos` (Components) passa a reavaliar também os campos de cada animal quando o cabeçalho muda.
- **Um tratador só** (`abertura_`, o registro, a simulação, a correção, o substituto, a importação e a aplicação em massa): o modo é o
  do cabeçalho; o payload grava `valor_abertura_origem` = TABELA_PRECOS sempre que o modo é esse (também sem nenhum animal valorado,
  para a correção sem mudança levar o modo) e INFORMADO quando há valor digitado. Com TABELA_PRECOS, o valor digitado num animal é
  recusado (VALIDATION `VALOR_ABERTURA_DA_TABELA`), e o valor de cada animal é o do patrimônio no marco zero (`aberturaPelaTabela_`:
  `Patrimonio.valorDoAnimal` sobre o animal como fica com o lançamento — a projeção pela fonte do lançamento, a categoria e o peso
  vigente em D0, as crias que ele declara como filhas da mãe —, o mesmo número que `financeiro.patrimonio` dá a ele em D0 depois do
  comando). Sem referência ou sem peso para a base, o animal fica sem valor (contado em `impactos.abertura.tabela`).
- **O congelado** (`Correcao.CONGELADOS['ENTRADA_INICIAL.valor_tabela']`, DERIVADO; seção 50.4): na correção, o animal cuja categoria
  e cujo peso vigente no marco zero são os mesmos com o original e com o substituto fica com o valor do original (também o "sem
  valor"): o preço gravado depois na tabela não muda o lançamento (b1); a correção que muda o peso, o sexo, o nascimento, a castração
  ou as crias de um animal refaz só ele, com a tabela de hoje (b3). A aplicação de novo (`recalcularAbertura`) não usa o congelado.
- **A entrada sem mudança** (`Correcao.entrada`): o modo vem do payload em `campos.valor_abertura_origem`; com TABELA_PRECOS, o valor
  por animal fica vazio (é do servidor), e a correção sem mudança grava os mesmos valores pelo congelado. Sem modo no payload (o rebanho
  inicial sem nenhum valor de abertura), a entrada traz INFORMADO — o modo em que o valor de cada animal é opcional, o que o evento
  é —, e não o vazio, que a tela trocaria pelo padrão dela; o servidor só grava o modo no payload com valor digitado ou pela tabela,
  e a correção sem mudança fica igual ao original. Na revisão (`Components`, `resumoLocal`), a linha do modo só aparece quando diz
  algo: pela tabela, ou com valor digitado em algum animal.
- **A origem do custo** já seguia o payload (`Timeline.custo_`, `Conciliacao.ponta_`, `Custos`): ABERTURA_ESTIMADA.

### 60.6 Integridade e trava

- **FK** (`AuditService.conferirFK_`): `TABELA_PRECOS.animal_id` de um animal que fica anulado (o estorno do lançamento que o criou)
  não é achado: a tabela só cresce e o animal anulado nunca está no rebanho, então a linha não vale para nada (a tela diz "anulado: o
  preço não vale para nada"). Antes, o estorno era aceito e a verificação acusava FK (achado do teste aleatório, semente 9600022;
  `tests/patrimonio.test.js`). Preço novo para animal anulado continua recusado (`NAO_ENCONTRADO`).
- A linha nova de TABELA_PRECOS passa pela trava como todo cadastro (a FK do animal e da categoria); a aplicação em massa, pela trava
  inteira do conjunto de correções.
- **O domínio da linha** (`AuditService.conferirPrecos_`, dentro de `conferirDominio_`, a mesma função da verificação e da trava; na
  checagem FINANCEIRO, sem checagem nova — continuam 26): cada linha de TABELA_PRECOS com o que `preco.salvar` grava
  (`Patrimonio.problemasDaLinha`, pura): o alvo de cada escopo (o animal só no ANIMAL, a categoria só na CATEGORIA, nenhum no GERAL),
  a unidade da lista, o valor em centavos inteiros de 1 a `VALOR_MAX`, o rendimento de carcaça só e sempre na ARROBA (gravado na
  linha: sem ele, o valor de uma data passada mudaria com o padrão mudado depois) e a vigência (o fim vazio ou a partir do início).
  Na verificação, todas as linhas; na trava, as linhas de preço que o comando grava (`esc.linhas`). Antes, só a FK era conferida: a
  linha mexida à mão passava em silêncio (`tests/patrimonio.test.js`, escrito antes do conserto e conferido falhando sem ele).

### 60.7 Testes e teste aleatório

- `tests/patrimonio.test.js` (14): os exemplos do 03a e do 07 (boi por arroba R$ 5.990,40; novilho por kg R$ 2.310,00 e, com a
  pesagem vencida, R$ 3.630,00 pelo peso de referência; touro pelo valor manual e, vencido, pela categoria); a cobertura e os grupos;
  P9; `preco.salvar` (a substituição pelo mesmo início, o fim da vigência, o rendimento gravado, as recusas, a duplicidade, a
  auditoria); a regra de tempo (o depois de D não muda D; a pesagem e o preço retroativos mudam só o que alcançam; a série; o caminho
  sem a data; o relógio adiantado); o custo = o termo da conciliação e o negociado com os filtros; o valor de abertura no registro
  (= o patrimônio em D0), o valor digitado recusado, a correção sem mudança com preço novo (congelado), a que muda o peso de um animal,
  a que muda a categoria, o estorno; a aplicação em massa (uma operação, a prévia, o informado que fica, aplicar de novo, desfazer um
  e todos, a volta exata do custo, do resultado e da conciliação, a trilha); o período fechado (um aviso, a justificativa); a
  importação em blocos; a regressão do animal anulado; os caminhos do valor numa data (a pesagem, a transferência, a morte e a
  venda no próprio dia D, valendo no fim de D e não na véspera; a correção da pesagem, que muda só o animal pesado; o estorno
  dessa correção, que volta ao de antes; o estorno do rebanho inicial com dependente, recusado sem mudar o patrimônio de nenhuma
  data); e o rebanho inicial pela tabela corrigido com um animal a mais (pela tabela de hoje) e um a menos (sai do saldo de
  abertura), com o cadastro mudado depois (o peso de referência e o preço do marco zero) e a correção sem mudança que mantém cada
  valor gravado (b1), e a aplicação de novo que refaz pela tabela de hoje. A cobertura com `peso_medido` (a frase e cada ponto
  da série = a cobertura do dia). A integridade da tabela de preços (60.6: a linha mexida à mão é achada; a trava recusa o comando
  que gravasse uma linha assim, sem gravar nada). A entrada sem mudança do rebanho inicial sem valor de abertura (o modo INFORMADO;
  corrigir com ela não muda o payload nem o financeiro).
- `tests/ui/fase4.patrimonio.test.js` (4, a 1280 e a 360 px): a tela, o preço novo pela folha, a aplicação e o desfazer com a prévia,
  e o modo no formulário do rebanho inicial.
- **Teste aleatório** (`tests/apoio-fuzz.js`, gerador à parte `rp`): `escolherPatrimonio` (o rebanho inicial pela tabela e, raro, com
  um valor digitado; `preco.salvar` com os três escopos, as três bases, as vigências e as recusas; `preco.aplicarAbertura` com a prévia
  tirada antes); `efeitoAbertura` e `conferirAberturaPelaTabela` (o valor de cada animal = o patrimônio em D0, o saldo de abertura = a
  soma, o informado que não é alvo, a prévia = o gravado); `oraculoPatrimonio` depois de todo passo que grava, hoje e numa data dos
  fatos (o modelo das linhas cruas de TABELA_PRECOS: a ordem de busca, a validade, a vigência, as bases e o arredondamento; as
  cabeças, as categorias e o peso da posição; o total, os grupos e a cobertura; o custo da conciliação; o último ponto da série); o
  grupo `pat` da viagem no tempo (com a impressão `precos`: as linhas com início até D) e do b4 da correção; e o preço novo no marco
  zero no ensaio da correção (o congelado sob o cadastro mudado). As sementes fixas exigem os contadores novos.
  `oraculoRecusaAbertura`: a recusa `NADA_A_APLICAR` conferida pelo modelo do estado de antes (APLICAR: nenhum alvo sem valor
  de abertura, e cada um pela tabela com o valor que o patrimônio no marco zero dá a cada animal presente no fim dele; DESFAZER:
  nenhum alvo pela tabela) — sem ele, uma recusa errada passaria, porque o oráculo da recusa só confere que nada mudou; e, no
  efeito, aplicar de novo um rebanho inicial que já estava pela tabela muda o valor de algum animal (nenhuma correção vazia: a
  escolha dos alvos e o valor gravado fazem a mesma conta). O modelo da cobertura conta `peso_medido`.

### 60.8 Achados da etapa (retomada) — `Custos` (`passagens` em D), `Conciliacao` (`fatos`: a passagem histórica), `AuditService` (60.6)

- **O custo numa data de quem só existia no histórico** (teste aleatório, semente 9700001; anterior a esta etapa, da E4.4): a cria
  nascida antes do marco zero (só no histórico) e comprada depois de D tinha, em `financeiro.custosAnimal` na data D, a passagem
  histórica até a compra ser lançada; depois, nenhuma (`historica` true → false, o animal sumia do detalhe de D). `Conciliacao.fatos`
  só montava a passagem histórica de quem não tinha passagem do marco zero em diante, e `Custos.passagens` não olhava a data. Agora
  a passagem histórica é montada também para quem entrou depois (das linhas anteriores ao marco zero), e `Custos.passagens(fx, id, D)`
  usa as passagens que começaram até D, e só sem nenhuma a histórica — a mesma regra em `passagemEm` e em `alocacoesEm`. Hoje, e para
  quem tem passagem em D, nada muda. Teste do caminho em `tests/financeiro.custos.test.js`, escrito antes do conserto e conferido
  falhando sem ele; a semente passa depois.
- **A linha da tabela de preços sem conferência de domínio** (60.6).
- **A correção do rebanho inicial sem valor de abertura acusava uma alteração que não houve** (`tests/ui/telas.test.js`, a 1280 e a
  360 px, e `tests/ui/interface.test.js`, a 360 px; da primeira parte desta etapa): a entrada sem mudança trazia o modo vazio, a tela
  punha o padrão (INFORMADO) e a revisão dizia "Valor de abertura: de vazio para Informado em cada animal"; e a linha "Valor de
  abertura: Informado em cada animal" do rebanho inicial sem valor empurrava o "Ver os animais" para baixo da barra de botões a 360 px.
  Conserto em `Correcao.entrada` e na revisão (60.5); os testes de tela falhavam antes e passam depois, e
  `tests/patrimonio.test.js` ganhou o caso no servidor (escrito antes e conferido falhando sem o conserto).
- **No gerador do teste aleatório, não no servidor** (semente 9710033): `escolherPatrimonio` refazia os dados de todo rebanho
  inicial pela especificação, também da cópia de um comando já enviado — a mesma chave com outro conteúdo voltava ao conteúdo do
  original, o servidor a tratava (certo) como duplicada, e o oráculo esperava IDEMPOTENCY_MISMATCH. A cópia (o reenvio, a mesma
  chave com outro conteúdo) agora fica como foi gerada; o sorteio é tirado igual, e as sequências das sementes não mudam.

## 61. Fuzz das Fases 1 a 4, passada 1 — `tests/apoio-fuzz.js` (o modelo das três visões, os oráculos novos e o gerador `r4`), `tests/fase4.fuzz.regressoes.test.js` (novo), `tests/fase2.fuzz.test.js`; `Timeline` (`projetarLancamento_`), `Custos` (`alocacoesEm`), `Correcao` (`RATEIO.bases`)

O teste aleatório (seção 36) passa a cobrir as interações da Fase 4 entre si e com as Fases 1 a 3, e ganha um modelo independente
das três visões. Nenhuma rota nem tela muda; os consertos do servidor estão na seção 61.4.

### 61.1 O modelo das três visões (07, seção 2.1), das linhas cruas

Funções puras do motor do teste, sem o código do servidor, exportadas e testadas à parte (`tests/fase4.fuzz.regressoes.test.js`:
as três datas do caso de 07, 2.2, e o arrendamento anual de 07, 2.1; março de R$ 2.038,36 e o ano fechando em R$ 24.000,00; o empate
de resto para o mês mais antigo; a parte até um dia do mês):

| Função | Contrato |
|---|---|
| `identidadeDasVisoes(t)` | Os nove termos em centavos inteiros (termo não inteiro lança erro) → `{esquerda, direita, diferenca, fecha}`; direita = caixa + a receber − a pagar + custo do rebanho ativo + insumos + despesa antecipada − abertura − não operacional |
| `competenciaPorMes(valor, ini, fim)` | O período mês a mês pelo maior resto (07, 1.1); no empate de resto, o mês mais antigo recebe o centavo |
| `competenciaAteModelo(l, D)` | A parte da competência até o fim de D: sem período, o valor inteiro na data; com período, os meses inteiros e, no mês de D, a parte do mês dividida pelos dias (os centavos que sobram para os primeiros dias) |
| `fatosDasVisoes(S)` (interna) | Os lançamentos que valem (sem o histórico anterior ao marco zero), as parcelas não canceladas, os rateios de evento vigente com a posição na cadeia, as alocações e as passagens de cada animal (pelo replay da ordem canônica do teste) |
| `caixaModelo`, `resultadoModelo(F, de, ate, em)`, `posicaoModelo(F, D, em)`, `termosModelo(F, D)` (internas) | As visões 1 e 2 e a posição; o custo de aquisição de quem saiu pela passagem de cada alocação (a do registro de negócio; sem ele, a que começou até a data-base, o fim do período ou a competência) e pelo rateio que vale em `em` |

**Oráculo** (`conferirVisoesComModelo`, chamado por `oraculoConciliacao` depois de todo passo que grava): os meses da conciliação do
servidor = os do modelo (do primeiro fato a hoje); em cada fim de mês, os nove termos, o caixa e o resultado do mês (pedido no fim
dele) = o modelo; no período, cada linha do resultado (RV, OR, DV, as três linhas do CA, CT, J, DB) e os termos = o modelo; a
identidade do MODELO fecha em cada data (o que o desenho promete, não o que o servidor calcula), sem custo de aquisição de animal
sem passagem; e os meses (cada um pedido hoje) somam o período no caixa e no resultado (nenhum centavo criado ou perdido entre os
meses). É a regra de tempo pelo lado do fato retroativo: o número de uma data passada muda só pelo que a regra manda, porque o modelo
o refaz da regra a cada passo. `oraculoCustos` ganhou o custo por pasto pelo mesmo modelo: a parte da competência no período dos
lançamentos de custeio com o pasto, o custeio sem pasto, os animais-dia de cada pasto pelas estadas do modelo (07, 3.3) e os totais
por posse (próprio × arrendado) somando os pastos pela posse de hoje.

### 61.2 Os oráculos novos

- **Alocações** (`oraculoAlocacoes`, depois de todo passo que grava): as linhas de RATEIOS e ALOCACOES_FINANCEIRAS nunca mudam nem
  somem (todas as colunas são IMUTAVEL; RN-080); todo rateio de evento vigente de lançamento que vale — o de hoje e os substituídos,
  que valem nas datas passadas (57.2) — fecha ao centavo: Σ alocado = total do rateio ≤ o lançamento (RN-077), Σ bases = a base
  total, alocação inteira e não negativa, nenhum animal duas vezes, base zero ⇔ nenhuma alocação, e os centavos pelo maior resto das
  bases gravadas com o desempate pela maior base e pelo menor código (RN-078).
- **Rateio desatualizado pelo modelo** (`rateioDesatualizadoModelo`, `oraculoRateioDesatualizado`): a base do rateio que vale hoje, de
  um evento RATEIO, refeita das linhas cruas (o pedido refeito das linhas, como em `Rateio.specGravado`: o critério pedido, o
  escopo, a data-base ou o período, os escolhidos e o valor digitado) × a gravada, contra o `BASE_RATEIO` da verificação do passo,
  nos dois sentidos. Fora do modelo (contado como "base que o modelo não refaz"): o escopo da categoria, o peso vencido ou estimado
  pela categoria e o período todo antes do marco zero.
- **Dependências** (`oraculoDependencias`, todo estorno e toda correção): o estorno do registro com parcela paga é recusado com
  `PARCELA_LIQUIDADA` (RN-042), o estorno e a correção do registro cujo lançamento um evento RATEIO que vale rateou, com
  `RATEIO_DEPENDENTE` (57.3) — e esses códigos só aparecem quando o modelo tem o motivo; a correção aceita leva cada baixa do original
  para o substituto (RN-046: o mesmo valor, vencimento, pagamento, juros e desconto) e não cria pagamento.
- **Cadastro que não muda número** (`soCadastro`, `retratoDasVisoes`, `retratoDosCustos`, `compararRetrato`): o comando aceito que só
  mexe em cadastro (pasto, parceiro, categoria, conta, produto, protocolo, estação, lista, propriedade, animal de referência), parâmetro
  (fora o marco zero), fechamento do período, preço de referência ou anexo deixa iguais todos os fins de mês da conciliação (os nove
  termos, o caixa e o resultado), o resultado do período e o custo de cada passagem de cada animal (aquisição, custeio, receitas,
  despesas de venda, acumulado, resultado, dias) com o custeio não alocado e as seções do demonstrativo (b-2 da etapa: o fato
  congelado na gravação não muda com cadastro posterior). O retrato é o do fim do passo anterior, com a mesma versão dos dados.

### 61.3 O gerador das interações da Fase 4 (`escolherFase4`, `interacaoF4`, `preparoF4`)

Num gerador à parte (`r4`, semente ^ 0x3c6ef372): as sequências das sementes não mudam até o primeiro comando trocado, e o comando
trocado fica gravado na sequência (repetição e encolhimento). Perto de 1 em 7 passos vira uma interação, salvo a cópia de um comando
já enviado, o bloco do curral e do tronco, a importação, os comandos de oráculo próprio (o estorno imediato, a correção idêntica e a
tardia, o desfazer imediato) e os que os geradores à parte da E4.6 e da E4.7 já trocaram. A interação sem como ser montada manda o
preparo dela, e a próxima tende a voltar a ela (como a passada 2 das Fases 1 a 3):

| Interação | O que manda (o preparo, quando falta) |
|---|---|
| `pastoArrendado` | A posse revista no meio (o próprio vira arrendado com o arrendador, o arrendado volta a próprio sem ele, o arrendador num pasto próprio: `ARRENDADOR_SEM_ARRENDAMENTO`) (o parceiro ARRENDADOR; o pasto arrendado com ele; o gado transferido para lá) |
| `arrendamento` | `ARRENDAMENTO_PASTO` do pasto arrendado ao arrendador, de um mês ou um trimestre, pago no vencimento ou em aberto; depois, o RATEIO pelos padrões do servidor (os dias no pasto, no período do lançamento) |
| `rateioCriterio` | Cada critério × escopo de `Rateio.CRITERIOS_DO_ESCOPO` em rodízio (17 combinações): o EVENTO com o peso, a carcaça, o valor de cada um e o digitado; REBANHO, PASTO, CATEGORIA e LISTA com cabeça, peso e dias; a data-base, o período e a parte do valor |
| `reRateio` | Outro critério × escopo no lançamento já rateado (com a justificativa) ou o estorno do re-rateio (volta o anterior) |
| `vendaDepoisDoRateio` | A venda do animal com custo rateado depois do rateio, ou numa data dentro do período dos dias (a venda retroativa desatualiza o rateio) |
| `pesagemRetroativa` | A pesagem, lançada depois, com data até a data-base de um rateio pelo peso vivo (o rateio pelo peso num escopo todo pesado; a pesagem antes dele) |
| `transferenciaRetroativa` | A transferência, lançada depois, numa data dentro do período de um rateio pelos dias no pasto (ou até a data-base do rateio por cabeça no pasto), para fora ou para dentro dele (o rateio pelos dias ou por cabeça no pasto) |
| `estornoComParcelaPaga` | O estorno do registro com parcela paga, de preferência a compra (recusado), ou o desfazer da baixa dele, que libera o estorno da vez seguinte (a baixa de uma parcela da compra) |
| `aplicacaoNoFechado` | A aplicação de insumo com custo (o consumo é custeio da data da aplicação) ou a venda retroativa numa data do período fechado (RN-082) (o mês fechado pelo comando do mês) |
| `baixaNoFechado` | A baixa com o pagamento no período fechado e o desfazer da baixa paga nele (o mês fechado) |
| `correcaoRateado` | A correção (com mudança) ou o estorno do registro rateado — recusados por `RATEIO_DEPENDENTE` — ou a correção do próprio rateio (outra data ou outra entrada) (um rateio de custo compartilhado) |
| `avulsoComReferencia` | O custeio de um registro cobrado depois (o veterinário da vacinação, o frete da transferência) com `ref_event_id`, que o rateio do escopo EVENTO divide entre os animais dele |
| `avulsoParcelado` | O avulso em 2 a 4 parcelas com os valores digitados (às vezes 1 centavo a mais: RN-076), umas pagas e outras não, às vezes com o período |

O avulso do gerador comum ganhou o registro a que se refere (`s.ref`, `ref_event_id`; o efeito confere o gravado), usado só pelas
especificações novas.

### 61.4 Achados do sistema — `Timeline.projetarLancamento_`, `Custos.alocacoesEm`, `Correcao` (`RATEIO.bases`)

- **O rateio de parte do lançamento a um animal só era recusado pela trava** (semente 4400205, na prova do gerador; CONFLICT
  `INTEGRIDADE_ALOCACAO_DIRETA`): o RATEIO com o valor a ratear menor que o lançamento e um animal só na base vira DIRETO (invariante
  13), e o projetor punha o animal em `FINANCEIRO.animal_id`; a invariante 12 (03b, seção 14) só aceita o animal direto com a
  alocação do valor inteiro do lançamento, e a trava recusava o comando válido (o dono não conseguia ratear, por exemplo, metade da
  visita da veterinária ao único bezerro da categoria). Agora o projetor exige `valor_alocado = FINANCEIRO.valor`, como a invariante. Testes do caminho em
  `tests/fase4.fuzz.regressoes.test.js` (o registro, a correção do rateio de dois animais para um com a simulação, o estorno do
  re-rateio que devolve o DIRETO parcial e o re-rateio datado antes do rateio que valia), escritos antes do conserto e conferidos
  falhando sem ele.
- **A alocação de antes da primeira passagem sumia do custo do animal** (semente 4500182; assinatura `CUSTOS:MODELO`, o oráculo da
  E4.4): o bezerro rateado por cabeça na data-base teve o parto corrigido para depois dela (o fato retroativo deixa o rateio
  desatualizado: o alerta `BASE_RATEIO`, nunca o recálculo em silêncio); `Custos.alocacoesEm` não achava passagem que começasse até a
  data de referência do rateio, e o custeio alocado a ele saía de toda passagem — do custo por animal e do bloco H da ficha —, embora
  continuasse alocado (fora do "não alocado"): centavos sumiam da visão 3 (07, 2.1: o custeio alocado é a soma das alocações, de
  qualquer competência). Agora a alocação de custeio, de receita ou de despesa de venda sem passagem até a data de referência vai
  para a primeira passagem do animal até D (antes da entrada dele, o animal não está na lista de D); o custo de aquisição continua
  só na passagem que o registro de negócio abriu, e o lançamento anterior ao marco zero, na passagem histórica. A leva de confirmação
  achou o primeiro conserto largo demais (semente 4600061, `CUSTOS:AQUISICAO_X_PROJECAO`: a compra antiga, de antes do marco zero,
  do touro do rebanho inicial, importada, ia para a passagem do marco zero, e o custo desconhecido do rebanho inicial virava
  R$ 3.333,33). `Conciliacao.passagemNaLista` não mudou: na identidade, o custo de aquisição sem passagem continua acusado
  (`sem_permanencia`). Testes do caminho em `tests/fase4.fuzz.regressoes.test.js` (a rota e a ficha com o custeio e o
  `BASE_RATEIO`; a compra antiga importada, pela sequência mínima de 4 comandos), escritos antes de cada conserto e conferidos
  falhando sem ele.
- **A correção sem mudança do rateio pelo valor digitado era recusada depois de um fato retroativo** (semente 4500198; assinatura
  `CORRECAO:B1:RECUSA:RATEIO`, o oráculo da correção, seção 50): o MANUAL entre os escolhidos e, depois, a morte de um deles lançada
  com data antes da data-base; a correção com as mesmas entradas recusava com `FORA_DO_ESCOPO`, porque `Correcao.congelado(
  'RATEIO.bases')` deixava o MANUAL de fora e a lista era conferida de novo contra os fatos de hoje — nos outros critérios a base é a
  gravada (o rateio fica desatualizado, e o caminho é ratear de novo). Agora o MANUAL também fica com a base gravada quando a entrada
  é a mesma, com o mesmo valor digitado em cada animal; mudado um valor, a conta é a de hoje (e o morto antes da data-base é recusado).
  Teste do caminho em `tests/fase4.fuzz.regressoes.test.js`, escrito antes do conserto e conferido falhando sem ele; o oráculo do
  efeito do rateio (`efeitoRateio`) espera a base gravada também no MANUAL igual.

### 61.5 Execuções e decisões

Levas desta etapa (o teste aleatório lê o `src/` a cada semente; o código de cada leva ficou congelado durante ela): as de prova do
gerador, 27 sementes de 4400000 a 4400301 (o achado 1); a da etapa, 500 sementes novas × 100 passos (4500000 a 4500499: 31.021
aceitos, 14.826 recusados, 2 falhas, os achados 2 e 3); a de confirmação depois deles, 300 × 100 (4600000 a 4600299: 18.908 aceitos,
8.915 recusados, 1 falha, o conserto do achado 2 largo demais); e a final, com o código final, 300 × 100 (4700500 a 4700799: 18.412
aceitos, 9.074 recusados, **0 falhas**). As recusas da trava das levas foram conferidas uma a uma: nenhuma de comando da Fase 4,
todas de regras das Fases 1 a 3 que ela guarda por desenho. Medido com mutações numa cópia do projeto: sem o alerta do rateio por
dias desatualizado, 2 de 6 sementes falham; com o custo de aquisição pelo rateio de hoje numa data passada, 1 de 6; com os centavos
de dentro do mês para os últimos dias, 1 de 12; o desempate da competência para o mês mais novo, 0 de 6 (o empate de resto é raro; o
servidor tem o teste próprio); sem a conferência da parcela paga no estorno da compra, 0 de 18, porque a trava recusa o mesmo estorno
(`INTEGRIDADE_FINANCEIRO`).

Decisões: o modelo das três visões é do teste e repete as decisões documentadas do servidor que o desenho deixou abertas (dentro do
mês, os centavos da competência por período para os primeiros dias; a passagem de cada alocação pelo registro de negócio ou pela data
de referência do rateio); a interação da Fase 4 vem de um gerador à parte para não trocar as sequências das sementes até o primeiro
comando trocado; as sementes fixas 5022, 5032, 5003, 5014 e 5051 entram porque, com o gerador novo, nenhuma das 29 anteriores chegava
a uma primeira identificação, a uma correção de cadastro, à venda na carência, à baixa transportada, ao parâmetro do fechamento, aos
títulos a vencer nem à correção tardia com o cadastro mudado. Lacuna do desenho registrada, sem mudança: a saída retroativa (a morte,
o descarte) num mês fechado muda o custo de aquisição de quem saiu naquele mês sem o aviso do período fechado — RN-082 fala de
criar ou cancelar lançamento e de mexer em baixa, e a saída sem custo nem receita não cria lançamento.

## 62. Fuzz das Fases 1 a 4, passada 2 — `tests/apoio-fuzz.js` (as interações novas, o custo numa data passada pelo modelo, os números numa data depois do cadastro, a cadeia do rateio, os títulos iguais, a recusa esperada), `tests/fase4.fuzz.regressoes.test.js`, `tests/fase2.fuzz.test.js`, `tests/import.manejo.test.js`; `Repository` (`versaoQueVale`), `EventService` (`rateio_`, `rateiosDependentes`, `rateioDoEstorno_`), `ImportService` (`dependentesEventos_`), `Rateio` (`bases`), `FinancialService` (o detalhe do lançamento), `Conciliacao` (`fatos`), `Timeline` (`aquisicoes`)

O teste aleatório (seções 36 e 61) ganha as interações que a passada 1 não montava e quatro oráculos novos. Nenhuma rota nem tela
muda; os consertos do servidor estão na seção 62.4.

### 62.1 O que o gerador ainda não gerava (lido em `tests/apoio-fuzz.js` antes de mexer)

Dos comandos da Fase 4, todos já saíam do gerador comum ou das interações da passada 1 (o avulso em parcelas, a baixa inteira, em
parte, em lote, com juros e desconto, o desfazer, o desdobramento, cada critério × escopo, o re-rateio, o arrendamento, o preço, o
valor de abertura pela tabela, o fechamento e a reabertura). Faltavam as combinações: o encontro de contas da venda saía raramente
(a dedução retida só em parte das vendas com erro de propósito, e nenhuma interação ia atrás dele); a correção e o estorno do
registro com o título dividido; o estorno e a correção do rateio que já não vale (o antigo da cadeia); a morte, o estorno e a
correção da pesagem e o estorno da transferência que mudam a base de um rateio depois dele (a passada 1 só lançava a pesagem e a
transferência novas); o valor de abertura pela tabela com o marco zero no período fechado; e o estorno e a correção da aplicação de
insumo do período fechado (a passada 1 só lançava a aplicação). Dos oráculos: o custo por animal e por pasto só era conferido
contra o modelo das linhas cruas hoje (numa data passada, só pela impressão digital da viagem no tempo, que muda com qualquer
cadastro); e o cadastro que não muda número só comparava os fins de mês da conciliação e o custo de hoje — não o custo, o fluxo,
os títulos, a lista dos lançamentos e o patrimônio numa data passada.

### 62.2 O gerador das interações novas (`interacaoF4P2`, `preparoF4P2`, no mesmo sorteio do `r4`)

O sorteio da passada 1 (seção 61.3) ganha oito interações e passa de perto de 1 em 7 passos para perto de 1 em 5 (as da passada 1
continuam na mesma frequência). A interação sem como ser montada manda o preparo dela, e a seguinte tende a voltar a ela:

| Interação | O que manda (o preparo, quando falta) |
|---|---|
| `encontroDeContas` | A baixa do recebimento da venda com a dedução retida pelo comprador (às vezes com juros), o desfazer, a retida baixada sozinha (recusa esperada `PARCELA_RETIDA`), a baixa em parte do recebimento com a retida que vence nele (recusa esperada `BAIXA_PARCIAL_COM_RETENCAO`), a correção da venda sem mudança (pela entrada do servidor), com a mesma especificação ou com mudança, e o estorno (a venda de um animal do rebanho, por cabeça, com o FUNRURAL retido e às vezes a comissão) |
| `tituloDivididoCorrigido` | O registro com o título dividido (o desdobramento, a baixa em parte) corrigido sem mudança pela entrada do servidor (os mesmos títulos: oráculo `tituloIgual`), corrigido com mudança ou estornado (a divisão de uma parcela aberta de título livre, ou a baixa em parte) |
| `rateioAntigoNaCadeia` | O estorno ou a correção (outra data ou outra entrada) do evento RATEIO que já não vale num lançamento com dois ou mais na cadeia (o re-rateio) |
| `retroativoSobRateio` | Sob um rateio de evento RATEIO por cabeça, pelo peso, pelos dias ou DIRETO num escopo que não é o do registro: a morte com data até a data-base (ou dentro do período) de um animal da base, o estorno e a correção (o peso × 0,9, 1,1 ou 1,25) da pesagem que dava o peso até a data-base, o estorno da transferência dentro do período (um rateio pelo REBANHO, PASTO ou LISTA, por cabeça, pelo peso ou pelos dias) |
| `aberturaNoFechado` | O valor de abertura pela tabela (aplicar ou desfazer, com a prévia do servidor) com o marco zero no período fechado (o preço geral por cabeça desde o marco zero; o mês do marco zero fechado) |
| `insumoDoFechadoDesfeito` | O estorno ou a correção da aplicação de insumo com o consumo no período fechado (a aplicação no período fechado; o mês fechado) |
| `registroReferidoMexido` | O registro de negócio a que um avulso se refere corrigido sem mudança (pela entrada do servidor), corrigido com mudança, estornado, ou o avulso rateado de novo pelos animais dele (o rateio do avulso pelo registro; o avulso com o registro a que se refere) |
| `desfazerComRateio` | O desfazer da importação concluída com um lançamento importado rateado de novo por um evento RATEIO de fora (recusa esperada `DEPENDENTE`) (o re-rateio, por cabeça entre os animais do registro, de um lançamento importado) |

### 62.3 Os oráculos novos

- **A recusa que a interação manda** (`oraculoRecusaEsperada`, com `cmd.recusaEsperada`): o comando é recusado e um dos detalhes tem
  o código esperado (fora a importação em curso, que recusa antes; desenho-base 16.8).
- **Os títulos iguais na correção sem mudança** (`oraculoTituloIgual`, com `cmd.tituloIgual`): a correção pela entrada do servidor é
  aceita (salvo as recusas documentadas da seção 50, `recusaDocumentada`) e o substituto tem os mesmos títulos do original — as
  parcelas que valem (a dividida fica fora) com a natureza, o valor do lançamento, o valor, o vencimento, a situação, o pagamento, o
  valor pago, os juros e o desconto (seção 56: "a correção sem mudança grava os mesmos títulos").
- **A cadeia do rateio** (`oraculoCadeiaRateio`, em todo estorno e correção aceitos de um evento RATEIO): o estorno ou a correção do
  rateio que já não valia não muda o rateio que vale hoje no lançamento (03b, 12.2: vale o último na ordem da cadeia; o substituto
  fica na posição do original); a correção do que vale põe o substituto no lugar dele. Pelas linhas cruas (`rateioModelo`).
- **O custo numa data passada pelo modelo** (`oraculoCustosNaData`, depois de todo passo que grava): em D (a data do retrato da
  viagem no tempo, ou o fim de um dos cinco meses anteriores, pelo passo), o custo por animal de quem tem uma passagem só com
  entrada até D — as alocações dos lançamentos com competência até D, pelo rateio que valia em D (`modeloCustosAte`), por natureza
  e por classe — e todo animal com alocação até D na lista de D (a passagem aberta em D ou fechada desde o início do ano de D); e o
  custo por pasto nos 90 dias até D pelo mesmo modelo da seção 61.1 (`conferirPastosPeloModelo`: a competência no período, o
  custeio sem pasto, o alocado + o não alocado = o custo, os animais-dia, os totais por posse). É a regra de tempo pelo lado do fato
  retroativo nos custos: o número de D muda só pelo que a regra manda, porque o modelo o refaz da regra a cada passo.
- **Os números numa data depois do cadastro** (`bateriaNumerica`, `compararNumerica`): antes de todo comando que só mexe em cadastro
  (`soCadastro`, seção 61.2), a bateria da viagem no tempo dos grupos do financeiro (`conc`, `lanc`, `fluxo`, `tit`, `res`, `custo`,
  `custoA`, `custoP`, `pat`) numa data D (a do retrato ou o fim de um mês anterior); depois dele, a mesma bateria; só os números
  (`soNumeros`: os textos e as marcas saem; as listas de registros viram mapas pela chave do registro, porque o nome muda a ordem) têm
  de ser iguais, e o registro sem número (o pasto novo, a conta nova) não conta (`diferencaNumerica`). Fica fora, por desenho, o que
  o desenho manda ler do cadastro de hoje (`foraPorDesenho`): o patrimônio depois de categoria, parâmetro ou preço (a categoria do
  animal em D pela regra de hoje, o peso de referência, a tabela de preços que só cresce: seção 60); o fluxo depois do saldo inicial
  do caixa (a observação do dono); a posse, a área, o R$/ha e a contagem dos pastos listados depois do pasto (03a, 4.2, cadastro sem
  vigência; seção 58.6); e a categoria, a margem por arroba, as arrobas e o rendimento depois de categoria ou parâmetro.
- **O modelo segue a cadeia das correções** (`versaoQueValeModelo`): os animais do registro a que o lançamento se refere
  (`animaisDoRegistro`), a base refeita do rateio pelo registro (`rateioDesatualizadoModelo`: estornado, não há como refazer) e a
  âncora da passagem de cada alocação (`fatosDasVisoes`) são os da versão que vale hoje (seção 62.4).

### 62.4 Achados do sistema — `Repository` (`versaoQueVale`), `EventService` (`rateio_`, `rateiosDependentes`, `rateioDoEstorno_`), `Rateio` (`bases`), `FinancialService` (o detalhe do lançamento), `Conciliacao` (`fatos`), `Timeline` (`aquisicoes`), `ImportService` (`dependentesEventos_`)

- **O registro a que o lançamento se refere, corrigido, deixava o lançamento apontando para a versão substituída** (semente 4800251;
  assinatura `CORRECAO:B1:RECUSA:RATEIO`, o oráculo da correção): o custo da exposição ao touro cobrado depois (o avulso com
  `ref_event_id`), rateado pelos animais do registro (escopo EVENTO); a correção da exposição (sem mudança, pelas linhas) anulou a
  versão a que o avulso se referia, e a correção sem mudança do rateio era recusada (`JA_ANULADO`, "o registro a que o lançamento se
  refere não vale mais"), como também todo rateio novo pelo registro; a base refeita do rateio lia os animais da versão velha (a
  correção que tirava um animal do registro não deixava o rateio desatualizado); e a âncora da passagem de cada alocação (a compra
  do frete cobrado depois) deixava de casar com a passagem. A correção é o mesmo registro numa versão nova (desenho-base 16.1): o
  `ref_event_id` gravado não muda (fato congelado), e quem o lê pega a versão que vale hoje por uma função só,
  `Repository.versaoQueVale(id)` — o próprio evento quando vale, senão o substituto que o anulou, seguindo a cadeia; `null` quando ela
  termina num estorno. Usam-na o escopo EVENTO do rateio (`EventService.rateio_`: estornado, `JA_ANULADO` "foi estornado: escolha
  outro escopo"), a base refeita (`Rateio.bases`: estornado, o problema `JA_ANULADO`, e o rateio fica desatualizado sem como ser
  refeito), o detalhe do lançamento (`FinancialService`: os escopos que aceitam o registro), a âncora das três visões
  (`Conciliacao.fatos`) e a do custo de aquisição da projeção (`Timeline.aquisicoes`). `RATEIOS.escopo_ref` continua sendo a
  referência do lançamento (a invariante 25 não muda). Testes do caminho em `tests/fase4.fuzz.regressoes.test.js` (a pesagem corrigida
  sem o 7 depois do rateio pelo registro: a correção sem mudança e o rateio de novo aceitos, o rateio de antes desatualizado, e
  estornada a pesagem, o alerta e o `JA_ANULADO`), escritos antes do conserto e conferidos falhando sem ele.
- **O desfazer da importação com um lançamento importado rateado de novo por um evento RATEIO de fora só era recusado pela trava**
  (semente 4900391, na leva da etapa, conferida entre as recusas da trava; `CONFLICT INTEGRIDADE_FINANCEIRO`, a invariante 25): o
  consumo da vacinação importada re-rateado depois; a lista dos dependentes do desfazer (`ImportService.dependentesEventos_`) não
  tinha a conferência do estorno (`RATEIO_DEPENDENTE`), e o dono recebia a recusa genérica da trava, sem o link do rateio. Agora a
  conferência é uma conta só, `EventService.rateiosDependentes(tx, eventId)`, usada pelo estorno e pela correção (`RATEIO_DEPENDENTE`)
  e pelo desfazer da importação (`DEPENDENTE`, "recebeu o rateio de custo de dd/mm, lançado fora da importação. Estorne esse rateio
  antes", com o link), como a seção 57 já prometia. Teste do caminho em `tests/import.manejo.test.js`, escrito antes do conserto e
  conferido falhando sem ele; o gerador ganhou a interação `desfazerComRateio`.
- **O estorno do re-rateio que traria de volta um rateio com animal anulado só era recusado pela trava** (semente 6100328, na leva
  final, conferida entre as recusas da trava; `CONFLICT INTEGRIDADE_FK`, no sistema): o custo rateado a um animal só, re-rateado
  depois para outro; o animal do primeiro anulado (o registro que o criou — a compra importada — desfeito: o rateio dele já não
  valia, e nada o segurava); o estorno do re-rateio faria o primeiro voltar a valer, com o custo num animal que não existe mais. A
  recusa estava certa, mas só pela trava, com o texto genérico ("estorne antes o que depende dele"). Agora o estorno do rateio
  (`EventService.rateioDoEstorno_`) confere o rateio que volta a valer: com animal anulado ou pendente nele, `CONFLICT
  RATEIO_ANTERIOR_INVALIDO` ("Sem este rateio, voltaria a valer o rateio de dd/mm … que dá custo a … que não existe mais no rebanho.
  Estorne antes o rateio de dd/mm"), com o link dele; estornado esse antes, o estorno do re-rateio passa e o lançamento fica sem
  rateio. Teste do caminho em `tests/fase4.fuzz.regressoes.test.js` (o parto estornado com o rateio antigo do bezerro, pela simulação
  e pelo comando), escrito antes do conserto e conferido falhando sem ele.
- **A correção sem mudança do rateio pelo registro estornado era recusada** (semente 6200319, na leva final; assinatura
  `CORRECAO:B1:RECUSA:RATEIO`, no sistema): o avulso com o registro a que se refere, rateado pelos animais dele, e depois o registro
  estornado; a correção com as mesmas entradas da base recusava `JA_ANULADO` antes de olhar a base gravada — nos outros casos a
  correção com as mesmas entradas grava a base do original (seções 50.4 e 57; o rateio fica desatualizado, sem como ser refeito, e o
  caminho é ratear de outro jeito). Agora o tratador (`EventService.rateio_`) só recusa o registro estornado quando a base não é a
  gravada (`Correcao.congelado('RATEIO.bases')`): ratear de novo pelo registro, ou mudar uma entrada da base, é recusado; mudar só o
  valor a ratear, que não é entrada da base, divide o outro valor pela base gravada. Teste do caminho em
  `tests/fase4.fuzz.regressoes.test.js`, escrito antes do conserto e conferido falhando sem ele.

### 62.5 Execuções e decisões

Levas desta etapa (o teste aleatório lê o `src/` a cada semente; o código e o motor do teste de cada leva contada ficaram congelados
durante ela, conferido pelo resumo dos arquivos): a de prova do gerador, sementes 4800000 a 4800499 em 4 processos, interrompida
depois dos dois primeiros achados (4800251, o registro a que o avulso se refere; 4800147, a regra da lista de D no oráculo novo);
a da etapa, com os consertos deles, **500 sementes novas × 100 passos** (4900000 a 4900499: 31.566 aceitos, 14.620 recusados, 0
falhas; o achado 2 saiu da conferência das 33 recusas da trava); a de confirmação, 400 × 100 (6100000 a 6100399: 25.335 aceitos,
11.574 recusados, 0 falhas; o achado 3 saiu das 22 recusas da trava); a primeira final, 400 × 100 (6200000 a 6200399),
interrompida depois da falha da semente 6200319 (o achado 4); e a final depois do último conserto, com o código final congelado,
**400 sementes novas × 100 passos** (6300000 a 6300399: 25.341 aceitos, 11.705 recusados, **0 falhas**) — o modelo das três visões
conferido em 23.998 passos (240.521 fins de mês), 95.471 rateios ao centavo, 18.478 rateios desatualizados pelo modelo (3.886
acusados), o custo numa data passada em 23.981 passos (56.295 animais e 770 pastos pelo modelo), 129.993 unidades de números em D
depois do cadastro, a cadeia do rateio em 398 estornos e correções de rateio (125 do antigo), 45 correções sem mudança com os mesmos
títulos (14 com parcela dividida), as recusas esperadas (13 `PARCELA_RETIDA`, 6 `BAIXA_PARCIAL_COM_RETENCAO`, 1 `DEPENDENTE`), e das
interações novas 85 encontros de contas, 70 fatos retroativos sob o rateio, 56 títulos divididos, 53 registros referidos mexidos, 41
valores de abertura no período fechado, 37 rateios antigos da cadeia, 27 aplicações do período fechado desfeitas e 1 desfazer com o
rateio; a viagem no tempo comparou 3.291.256 unidades e 14.810 correções sem mudança foram aceitas e conferidas; as 32 recusas da
trava, todas das Fases 1 a 3 e por desenho. As recusas da trava das levas foram conferidas uma a uma: fora os achados 2 e 3, todas
das Fases 1 a 3 e de regras que ela guarda por desenho (a genealogia, o marco zero com registro antigo, a mãe da desmama, o brinco
lançado errado, o pasto desativado, os zeros à esquerda).
Na leva da etapa, o modelo das três visões foi conferido em 29.978 passos (297.123 fins de mês), 113.276 rateios ao centavo, 21.335
rateios desatualizados pelo modelo (4.457 acusados), o custo numa data passada em 29.944 passos (64.859 animais e 674 pastos com
custo e animais-dia pelo modelo), 162.995 unidades de números em D antes e depois de 6.104 comandos de cadastro, a cadeia do rateio
em 553 estornos e correções aceitos de rateios (182 do antigo), 30 correções sem mudança de título com os mesmos títulos (23 com
parcela dividida), as recusas esperadas (36 `PARCELA_RETIDA`, 10 `BAIXA_PARCIAL_COM_RETENCAO`), e das interações novas 109 fatos
retroativos sob o rateio, 108 encontros de contas, 74 rateios antigos da cadeia, 66 títulos divididos corrigidos ou estornados, 64
valores de abertura no período fechado e 51 aplicações do período fechado estornadas ou corrigidas; a viagem no tempo comparou
4.028.966 unidades e 18.709 correções sem mudança foram aceitas e conferidas.

Decisões: o registro a que o lançamento se refere é lido na versão que vale hoje (a correção é o mesmo registro, desenho-base 16.1),
e o `ref_event_id` gravado fica como foi gravado (fato congelado: a correção do avulso continua aceitando a referência original); o
estornado não tem versão que vale, e o rateio pelo registro fica desatualizado sem como ser refeito (o dono rateia de outro jeito).
A correção do rateio com as mesmas entradas da base grava a base do original também com o registro estornado (o valor a ratear não
é entrada da base: seção 50.4); o estorno do re-rateio não deixa voltar a valer um rateio com animal anulado (o dono estorna antes o
antigo); o desfazer da importação confere o rateio de fora do lançamento importado como o estorno confere.
O oráculo dos números depois do cadastro deixa de fora o que o desenho manda ler do cadastro de hoje (62.3) — não é a lacuna, é a
exceção documentada nas seções 58.6 e 60. As sementes fixas ganham 5241 (a primeira identificação), 5103 (o encontro de contas, a
retida baixada sozinha, o título dividido corrigido), 5102 (o estorno do rateio antigo da cadeia), 5114 (o fato retroativo sob o
rateio), 5451 (o valor de abertura desfeito) e 5514 (o diagnóstico de doença): com as interações novas no sorteio, as anteriores
deixaram de chegar à primeira identificação, ao valor de abertura desfeito e ao diagnóstico de doença. Continua registrada, sem
mudança, a lacuna da passada 1 (a saída retroativa num mês fechado muda o custo de aquisição de quem saiu nele sem o aviso).

## 63. Fuzz das Fases 1 a 4, passada 3 — `tests/apoio-fuzz.js` (as interações novas, o caixa numa data passada pelo modelo, o não alocado e o demonstrativo numa data passada, o animal de toda alocação da cadeia), `tests/fase4.fuzz.regressoes.test.js`, `tests/fase2.fuzz.test.js`, `tests/correcao.contrato.test.js`; `Repository` (`alocacoesDaCadeia`), `EventService` (`conferirAnulacao_`, `itemIdentificacao_`), `ImportService` (`dependentesCriados_`), `AuditService` (`conferirFK_`, `quemAponta_`), `Correcao` (`IDENTIFICACAO.troca`)

O teste aleatório (seções 36, 61 e 62) ganha as interações que as passadas 1 e 2 não montavam e três oráculos novos. Nenhuma rota
nem tela muda; os dois consertos do servidor estão na seção 63.4.

### 63.1 O que o gerador ainda não gerava (lido em `tests/apoio-fuzz.js` antes de mexer)

Dos comandos da Fase 4, todos saíam do gerador comum ou das interações das passadas 1 e 2 (o avulso em parcelas, a baixa inteira,
em parte, em lote, com juros e desconto, o desfazer, o desdobramento, o encontro de contas, cada critério × escopo, o re-rateio, o
arrendamento, o preço, o valor de abertura pela tabela, o fechamento e a reabertura). Faltavam: a baixa em lote só ia com parcelas
inteiras, na mesma data, sem juros, desconto nem forma por item — nunca o item em parte, o encontro de contas dentro do lote, nem o
lote que não passa por um item (a retida no meio, a mesma parcela duas vezes, o recebimento com retenção em parte: tudo ou nada); o
rateio de lançamento do período fechado (o novo, o re-rateio, o estorno e a correção do rateio datado nele) só saía por acaso; a
divisão da parcela no dia fechado (o fechamento até hoje) quase nunca; o registro que criou um animal com custo do rateio de outro
lançamento — o estorno, a correção que tira o animal e o desfazer da importação, e o caminho do dono (o re-rateio sem ele, o
estorno do rateio antigo) — nenhuma interação ia atrás; a entrada lançada depois (o nascimento, a compra) dentro da base de um
rateio do rebanho ou do pasto (a passada 2 só fazia a saída e a mudança do peso); a saída do animal com o valor de abertura e o
valor de abertura aplicado ou desfeito depois dela; o arrendamento rateado mexido (rateado de outro jeito, o estorno do rateio
dele e o rateio pelos padrões de novo, a posse revista com ele rateado); e o pagamento lançado depois com data anterior ao saldo de
caixa informado (o saldo só era informado no marco zero ou nos últimos dias, quase sem pagamento antes dele). Dos oráculos: o
fluxo de caixa e os títulos numa data passada só eram conferidos pela impressão digital da viagem no tempo (muda com qualquer fato até D, sem dizer quanto deveria ser),
e o saldo observado (o saldo inicial informado, regra de tempo 3) não tinha conferência própria; o custeio não alocado e o
demonstrativo, só hoje; e as alocações, só a soma e os centavos de cada rateio — não o animal de cada uma.

### 63.2 O gerador das interações novas (`interacaoF4P3`, `preparoF4P3`, no mesmo sorteio do `r4`)

O sorteio das passadas 1 e 2 (seções 61.3 e 62.2) ganha oito interações e passa de perto de 1 em 5 passos para perto de 1 em 4 (as
anteriores continuam na mesma frequência). A interação sem como ser montada manda o preparo dela, e a seguinte tende a voltar a ela:

| Interação | O que manda (o preparo, quando falta) |
|---|---|
| `loteMisto` | A baixa em lote de 2 ou 3 títulos com itens mistos — em parte no título que se divide, juros e desconto por item, a forma de cada um, o valor pago conferido, às vezes o pagamento no período fechado —, às vezes com o recebimento da venda com a retida (o encontro de contas dentro do lote) ou com um item que não passa: a retida no meio (recusa esperada `PARCELA_RETIDA`), a mesma parcela duas vezes (`PARCELA_REPETIDA`), o recebimento com retenção em parte (`BAIXA_PARCIAL_COM_RETENCAO`) — e então nada é gravado (a venda com a retida ou o avulso em parcelas) |
| `rateioNoFechado` | O rateio ou o re-rateio de um custo compartilhado com a competência no período fechado (datado nele ou depois), o estorno do rateio datado nele, a correção dele para outra data fechada ou para depois do fechamento — o aviso `PERIODO_BLOQUEADO` pelo oráculo do período (o mês fechado; o custo compartilhado do mês fechado) |
| `divisaoNoDiaFechado` | Com o fechamento até hoje, a divisão de uma parcela de título livre ou a baixa em parte hoje (o fechamento até hoje pelo parâmetro, com a justificativa; o avulso em parcelas) |
| `criadorDoRateado` | Do animal com custo de um rateio de outro lançamento (o de hoje ou um substituído da cadeia) e uma entrada só (a compra, o parto, o rebanho inicial, a outra entrada): o estorno do registro que o criou (recusa esperada `REFERENCIA_RATEIO`, ou `PARCELA_LIQUIDADA`/`RATEIO_DEPENDENTE` quando o registro tem esses impedimentos antes), o desfazer da importação que o trouxe (`DEPENDENTE`), o re-rateio sem ele (por cabeça, entre os outros do rateio) e o estorno do rateio substituído que o segura (o rateio por cabeça de um custo compartilhado entre animais comprados, nascidos ou do rebanho inicial) |
| `entradaSobRateio` | O nascimento (de uma vaca no pasto do rateio) ou a compra (para o pasto do rateio), lançados depois com a data dentro do período dos dias ou até a data-base de um rateio do rebanho ou do pasto, por cabeça, pelo peso ou pelos dias (o rateio desses, como na passada 2) |
| `aberturaComSaida` | A venda ou a morte do animal do rebanho inicial com o valor de abertura, e o valor de abertura pela tabela aplicado ou desfeito depois da saída de um animal do rebanho inicial, com a prévia do servidor (o preço geral do marco zero; o valor de abertura aplicado) |
| `arrendamentoMexido` | O arrendamento rateado por cabeça, no rebanho ou pelos dias de outro pasto (recusa esperada `ARRENDAMENTO_POR_DIAS`), o estorno do rateio dele, o rateio de novo pelos padrões do servidor (às vezes com o pasto sem gado no período: a base zero) e a posse revista do pasto com o arrendamento rateado (o arrendamento, como na passada 1) |
| `pagamentoAntesDoSaldo` | Com o saldo de caixa informado numa data do meio, a baixa lançada depois com o pagamento antes dessa data, ou o avulso já pago antes dela — a observação do dono não muda, só o movimento antes do saldo (o saldo informado numa data entre o marco zero e hoje) |

### 63.3 Os oráculos novos

- **O caixa numa data passada pelo modelo** (`oraculoCaixaNaData`, depois de todo passo que grava; `parcelasEmModelo`): em D (a data
  do retrato da viagem no tempo, ou o fim de um dos cinco meses anteriores, pelo passo), o fluxo de caixa mês a mês (do mês do marco
  zero a dois meses depois de D) e os títulos em D contra o modelo das linhas cruas — os lançamentos que valem com competência até D
  (sem o histórico), as parcelas como estavam em D (a dividida vale até o dia da divisão: o primeiro pagamento das que nasceram dela
  ou o dia em que elas foram registradas, no fuso da fazenda), o realizado e o previsto de cada mês e do período, os vencidos, o
  saldo inicial que existe em D, o saldo em D (o informado mais os pagamentos desde ele), o movimento antes do saldo e o saldo no fim
  de cada mês (o realizado no passado, o projetado no futuro), e nos títulos os totais a receber, a pagar, vencidos, recebidos e
  pagos em D e quantos estão em aberto. E a regra de tempo da observação (b-3 da etapa; RELATORIO_FASE3, 6.6): com o saldo inicial
  informado antes de D, o saldo no fim da véspera da data dele é o valor informado — o pagamento lançado depois com data anterior
  muda o movimento antes do saldo, nunca o saldo observado. É a regra de tempo pelo lado do fato retroativo no caixa: o número de D
  muda só pelo que a regra manda, porque o modelo o refaz da regra a cada passo.
- **O não alocado e o demonstrativo numa data passada** (`oraculoNaoAlocadoNaData`): pedido em D, o demonstrativo do ano de D (não
  antes do marco zero) fecha (a ponte de cada mês e a identidade em D) e o custeio não alocado é, de cada lançamento de custeio com
  competência até D, o que o rateio que valia em D não alocou, na competência dele (o re-rateio de depois não muda o número de D).
- **O animal de toda alocação da cadeia** (`oraculoAlocacoes`, `ALOCACOES:ANIMAL_ANULADO`): todo rateio de evento vigente de um
  lançamento que vale — o de hoje e os substituídos, que valem nas datas de antes do re-rateio e voltam a valer se ele sair — só dá
  custo a animal que existe: com o animal anulado, o valor some do custo por animal e do custeio não alocado das datas em que o
  rateio vale (07, 2.1: nenhum centavo criado ou perdido).
- **A recusa que a interação manda** (`oraculoRecusaEsperada`, seção 62.3) ganha os códigos novos: `PARCELA_REPETIDA`,
  `REFERENCIA_RATEIO`, `DEPENDENTE` (o desfazer com o animal do rateio) e `ARRENDAMENTO_POR_DIAS`.

### 63.4 Achados do sistema — `Repository` (`alocacoesDaCadeia`), `EventService` (`conferirAnulacao_`, `itemIdentificacao_`), `ImportService` (`dependentesCriados_`), `AuditService` (`conferirFK_`, `quemAponta_`), `Correcao` (`IDENTIFICACAO.troca`)

- **O animal anulado com o custo de um rateio substituído da cadeia: o valor sumia das datas passadas** (achado na leitura do
  gerador — a interação `criadorDoRateado`, que faltava — e confirmado pelo oráculo novo das alocações, `ALOCACOES:ANIMAL_ANULADO`,
  que falha no passo 4 da sequência da semente 6100328 da passada 2, no sistema): o custo da visita
  rateado em 20/05 entre o bezerro e o 6 e, em 25/05, rateado de novo só para o 6; o estorno do parto anulava o bezerro, porque o
  estorno (e a correção que tira o animal, e o desfazer da importação) só conferia o rateio que vale hoje. O rateio de 20/05 é o
  que vale de 20/05 a 24/05 (03b, 12.1; seção 57.2): em 22/05 o custo por animal dava R$ 450,00 ao 6 e nada a ninguém mais, e o
  custeio não alocado de maio era zero — R$ 450,00 sumiam da visão 3 numa data passada (07, 2.1: o custeio alocado é a soma das
  alocações que valem; nenhum centavo criado ou perdido). O estado era o mesmo que a passada 2 viu pelo estorno do re-rateio
  (seção 62.4, `RATEIO_ANTERIOR_INVALIDO`), mas lá só se impediu que o rateio voltasse a valer hoje. Agora uma conta só,
  `Repository.alocacoesDaCadeia(animalId)`, dá as alocações de todo rateio da cadeia de um lançamento que vale, de evento vigente —
  o de hoje e os substituídos, que valem nas datas de antes do re-rateio e voltam a valer se ele sair —, e a usam o estorno e a
  correção que anulam o animal (`EventService.conferirAnulacao_`: `CONFLICT REFERENCIA_RATEIO`; do rateio substituído, "que o custo
  rateado de novo substituiu (ele continua valendo nas datas de antes e volta a valer se o rateio novo sair); estorne esse rateio
  antes", com o link), o desfazer da importação (`ImportService.dependentesCriados_`, da importação de animais e da de eventos: `DEPENDENTE` com o link do rateio) e a chave
  estrangeira da integridade (`AuditService.conferirFK_`, a mesma função da trava: a alocação de qualquer rateio da cadeia que aponta
  para animal anulado é ERRO, "O rateio de custo de 20/05/2026 continuaria dando R$ 450,00 ao animal …, que seria anulado (sem o
  lançamento que o criou): estorne esse rateio antes"). Estornado o rateio substituído, o estorno do parto passa, e em 22/05 o
  lançamento fica sem rateio (o custeio inteiro não alocado). Medido numa cópia do projeto: sem a conferência do comando, a trava
  recusa os mesmos cinco caminhos com `INTEGRIDADE_FK` e a frase nova. Testes do caminho em `tests/fase4.fuzz.regressoes.test.js`
  (o estorno do parto com o bezerro no rateio substituído, também pela simulação; o rateio da cadeia que hoje não vale em data
  nenhuma — o re-rateio datado antes dele —, que também segura o animal e volta a valer quando o re-rateio sai; a correção do parto
  de gêmeos que tira a cria; o desfazer da importação da compra), escritos antes do conserto e conferidos falhando sem ele; o caso
  da semente 6100328 (seção 62.4) passa a ser o caminho do dono (o estorno do parto recusado, o rateio de 20/05 estornado, o parto
  e o re-rateio estornados), porque o estado que ele montava não se monta mais pelos comandos.
- **A troca de brinco corrigida sem mudança era recusada depois da troca retroativa de antes para o mesmo número** (semente 7500367,
  na leva da etapa; assinatura `CORRECAO:B1:RECUSA:IDENTIFICACAO/SUBSTITUICAO`, o oráculo da correção, no sistema; das Fases 1 e 2):
  a troca do brinco do 4 pelo 69 em 01/02 e, lançada depois, a troca dele pelo 069 em 01/01 — com os zeros à esquerda ignorados
  (`brinco_ignora_zeros_esquerda`), o mesmo número —; a correção sem mudança da troca de 01/02, pela entrada do servidor, era
  recusada (`VALOR_IGUAL`: "o brinco 69 já é o que o animal usa"), porque o tratador refazia o número de antes dela pelo estado de
  hoje. A regra VALOR_IGUAL é do pedido (a troca que não troca nada), não do fato: o dono pôs um brinco novo de mesmo número no lugar
  do danificado, e o registro de antes lançado depois não desfaz isso (a verificação e a trava não a acusam). Como no ajuste (seção
  50.6; `AJUSTE.valor_anterior`: "o ajuste que o estado de hoje torna sem efeito continua sendo o fato gravado"), entrou na tabela B
  o valor `IDENTIFICACAO.troca` (REGRA): na correção da troca ou da primeira identificação com o mesmo animal, o mesmo tipo, o mesmo
  número e a mesma data do original, o número em uso logo antes dela não a recusa; com outra data, a conferência pelo estado de hoje
  volta a valer (VALOR_IGUAL). A tabela B passa a ter 28 valores (14 COPIA, 8 DERIVADO e 6 REGRA; `tests/correcao.contrato.test.js`).
  Teste do caminho em `tests/fase4.fuzz.regressoes.test.js` (a sequência mínima com o ensaio da correção do passo da falha, a
  correção sem mudança pela simulação e pelo comando, e a correção para outra data recusada), escrito antes do conserto e conferido
  falhando sem ele.


### 63.5 Execuções e decisões

Levas desta etapa (o teste aleatório lê o `src/` a cada semente; o código e o motor do teste de cada leva contada ficaram congelados
durante ela, conferido pelo resumo dos arquivos): as de prova do gerador, sementes 7100000 a 7100002, 7200000 a 7200039 (que achou
um erro do próprio gerador novo — a conta do preparo sorteada dentro da busca —, consertado), 7300000 a 7300059 (interrompida no
meio do conserto do achado 1, que ela não conta) e 7400000 a 7400059 (60 × 100: 3.769 aceitos, 1.775
recusados, 0 falhas); o achado 1 veio antes delas (a leitura do gerador e a sequência da semente 6100328 com o oráculo novo, 63.4),
e as provas só conferiram o gerador e os oráculos novos. A da etapa, com o
conserto do achado 1, **500 sementes novas × 100 passos** (7500000 a 7500499: 32.078 aceitos, 14.183 recusados, 1 falha, o achado
2) — o modelo das três visões em 30.414 passos, 127.366 rateios ao centavo, o caixa numa data passada pelo modelo em 30.378 passos
(7.100 com a parcela dividida depois de D, 2.023 com o saldo observado conferido, 764 com movimento antes do saldo), o não alocado
numa data passada em 30.378 passos, o custo numa data passada em 74.072 animais, 160.759 unidades de números em D depois do
cadastro, 590 rateios de uma data fechada mudados (com o aviso), as recusas esperadas (99 `REFERENCIA_RATEIO`, 28 `PARCELA_RETIDA`,
15 `BAIXA_PARCIAL_COM_RETENCAO`, 13 `PARCELA_REPETIDA`, 5 `DEPENDENTE`, 3 `ARRENDAMENTO_POR_DIAS`), e das interações novas 159 do
registro que criou o animal rateado, 120 lotes mistos, 93 entradas sob o rateio, 88 rateios do período fechado, 80 saídas com o
valor de abertura, 69 pagamentos antes do saldo, 57 arrendamentos mexidos e 36 divisões no dia fechado; a viagem no tempo comparou
3.961.319 unidades e 18.142 correções sem mudança foram aceitas e conferidas; as 41 recusas da trava, todas das Fases 1 a 3 e por
desenho (33 da genealogia, 4 do brinco lançado errado, 2 do marco zero com registro antigo, 1 da mãe da desmama, 1 do pasto
desativado). E a final, com o código final congelado (o conserto do achado 2), **400 sementes novas × 100 passos** (7700000 a
7700399: 25.577 aceitos, 11.485 recusados, **0 falhas**) — o modelo das três visões em 24.191 passos, 103.103 rateios ao centavo, o
caixa numa data passada em 24.167 passos (6.284 com a parcela dividida depois de D, 1.764 com o saldo observado, 873 com movimento
antes do saldo), o não alocado numa data passada em 24.167, o custo numa data passada em 58.501 animais, 128.740 unidades de
números em D depois do cadastro, 558 rateios de uma data fechada mudados, as recusas esperadas (85 `REFERENCIA_RATEIO`, 31
`PARCELA_RETIDA`, 12 `PARCELA_REPETIDA`, 6 `BAIXA_PARCIAL_COM_RETENCAO`, 1 `DEPENDENTE`), e das interações novas 128 do registro que
criou o animal rateado, 80 entradas sob o rateio, 77 lotes mistos, 75 pagamentos antes do saldo, 73 rateios do período fechado, 64
saídas com o valor de abertura, 37 arrendamentos mexidos e 29 divisões no dia fechado; a viagem no tempo comparou 3.338.312 unidades
e 14.659 correções sem mudança foram aceitas e conferidas; as 26 recusas da trava, todas das Fases 1 a 3 e por desenho (23 da
genealogia, 2 do marco zero com registro antigo, 1 do pasto desativado). As sementes fixas (40 × 60 passos) continuam chegando a
todo tipo ativo e a todo oráculo exigido, também os da passada 3 (1.493 aceitos, 704 recusados, 0 falhas): nenhuma semente fixa nova.

Decisões: todo rateio da cadeia de um lançamento que vale segura o animal (o de hoje e os substituídos — os que valem nas datas de
antes do re-rateio e também o que hoje não vale em data nenhuma, porque o re-rateio datado antes dele o encobre: ele continua gravado,
RN-080, e volta a valer se o re-rateio sair), não só o que vale numa data — uma regra só, sem o caso que voltaria a valer pelo estorno
de outro rateio; o dono estorna antes o rateio substituído (o estorno do antigo não troca o que vale hoje: seção 62.3). A conferência
do estorno do re-rateio (`RATEIO_ANTERIOR_INVALIDO`, seção 62.4) fica para o estado gravado antes deste conserto, que os comandos não
montam mais (a integridade o acusa pela chave estrangeira). A regra VALOR_IGUAL da identificação é do pedido, não do fato: a correção
da mesma troca (o animal, o tipo, o número e a data) não a refaz pelo estado de hoje, como no ajuste (seção 50.6); a troca retroativa
para o mesmo número continua aceita (a verificação não a acusa: o brinco novo de mesmo número é um fato possível). O modelo do caixa
numa data repete as decisões documentadas do servidor que o desenho deixou abertas (a parcela dividida vale até o dia da divisão no
fuso da fazenda; o saldo informado no começo do dia dele). Continua registrada, sem mudança, a lacuna da passada 1 (a saída
retroativa num mês fechado muda o custo de aquisição de quem saiu nele sem o aviso), que vale também para o valor de abertura
desfeito depois da saída num mês fechado com o marco zero aberto (RN-082 fala da competência do lançamento criado ou cancelado: a do
saldo de abertura, no marco zero). Nenhuma rota nova (78); códigos novos: nenhum (`REFERENCIA_RATEIO` e `DEPENDENTE` ganham o rateio
substituído); a tabela B ganha `IDENTIFICACAO.troca`.

## 64. Conserto da revisão da Fase 4, rodada 1 — `EventService` (`transportarDesdobramentos_`, `encontroMudado_`, `rateioMudaNoFechamento_`, o arrendamento do avulso, a frase do `REFERENCIA_RATEIO`, um recebimento no dia da retida), `Correcao` (`PARCELAS.desdobramento`), `Caixa` (`diaDoDesdobramento`, `acoesDaParcela`, os totais do filtro, o saldo projetado com os vencidos, a divisão no dia da retida, a frase do lançamento sem conta), `Rateio` (`mudaNoFechamento`, `saiuAte`, `desdeDoLancamento`, `avisoNoFechamento`), `AuditService` (`avisoDosRateios_`; `COPIAS_DATA` com `FINANCEIRO.data_competencia`), `FinancialService` (`conferirMaiorResto_`, `conferirValorIndividual_`, invariantes 21 e 24, as ações no detalhe do lançamento), `Conciliacao` (`temPassagemEm`, `alocadasEm`), `Custos` (`totaisAquisicao_`, a alocação sem passagem em D, `nota_rateio`), `Patrimonio` (os grupos e o custo sem zero inventado, o negociado antes do marco zero), `Financial`, `Animals`; `tests/revisao1.fase4.caixa.test.js`, `tests/revisao1.fase4.rateio.test.js`, `tests/revisao1.fase4.telas.test.js`, `tests/ui/revisao1.fase4.test.js`, `tests/apoio-fuzz.js`, `tests/correcao.contrato.test.js`

24 achados (8 altos, 10 médios e 6 baixos). Cada um tem o teste do caminho, escrito antes do conserto e conferido falhando no código
de antes (uma cópia do `HEAD` com os testes novos). Nenhuma rota nova (78); nenhum tipo de evento novo.

### 64.1 A correção sem mudança de um título dividido (achado 1) — `EventService.transportarDesdobramentos_`, `Correcao` (`PARCELAS.desdobramento`), `Caixa.diaDoDesdobramento`

A divisão da parcela (`parcela.desdobrar`, a baixa em parte) é um fato do título, gravado fora do evento, como a baixa. A correção
levava só as parcelas que valem (a entrada da seção 56.3) e gravava as que nasceram da divisão como raízes, com o `created_at` da
correção: numa data de antes da divisão, os títulos e o fluxo passavam a mostrar as parcelas novas (o vencido sumia). Agora, quando
as parcelas do lançamento correspondente do substituto são, uma a uma, as que valem no original (o mesmo valor, o mesmo vencimento e a
mesma baixa depois do transporte), o substituto refaz a cadeia do original: as parcelas de origem (CANCELADA, o mesmo número,
vencimento e valor), as que nasceram delas apontando para elas, com o número delas, e o dia de cada divisão congelado no payload
(`EVENTOS.payload_json.desdobramentos`: {parcela de origem: dia}). `Caixa.diaDoDesdobramento(tx, fin, p, filhas)` é a regra única do
dia: o congelado no lugar do dia do registro das que nasceram dela (o primeiro pagamento entre elas continua valendo). Mudado o título
(outro valor, vencimento ou número de parcelas), as parcelas são as da correção, sem a divisão de antes. A tabela B (50.4) passa a ter
29 valores (15 COPIA, 8 DERIVADO e 6 REGRA). A correção sem mudança passa a manter também o número de cada parcela (a observação da
seção 59.6 deixa de valer para o título dividido). Fuzz: `fluxo` e `tit` entram no b4 da correção (os títulos sem os identificadores,
em ordem canônica, com o número da parcela); o modelo do dia da divisão (`diaDaDivisaoModelo`) lê o dia congelado.

### 64.2 O rateio que muda números do período fechado (achados 2, 11, 12 e 17) — `Rateio.mudaNoFechamento`

A regra única do tratador (`EventService.rateioMudaNoFechamento_`) e da trava (`AuditService.avisoDosRateios_`), sobre a cadeia de
rateios do lançamento antes e depois do comando (o rateio novo com as alocações que ele vai gravar): em cada data da cadeia e na do
fechamento, (1) até `fin_bloqueio_ate`, o rateio que vale nela é outro — o custo por animal de uma data fechada, também quando o
estornado ou corrigido foi substituído antes do fechamento (antes só se comparava o rateio de `fin_bloqueio_ate`); (2) depois dela,
o valor de um animal que saiu do rebanho entre o primeiro dia a que o lançamento se refere (`Rateio.desdeDoLancamento`: a competência,
a data-base e o início do período dos rateios) e `fin_bloqueio_ate` é outro no rateio que vale nela — o custo de aquisição de quem
saiu no mês fechado é pedido pelo rateio do dia em que se pede (`Conciliacao.aquisicoes_`, `Custos`), e o re-rateio datado depois
do fechamento mudava o resultado de um mês fechado sem o aviso. O aviso é um só, com a frase de `Rateio.avisoNoFechamento` ("mexe em
números do período financeiro fechado: o custo por animal de uma data fechada ou o custo e o resultado de quem saiu nele"). O
rateio de depois entre quem não saiu até o fechamento continua sem aviso. Fuzz: `oraculoPeriodo` modela a mesma regra pelas linhas
cruas (`rateioMexeNoFechadoModelo`).

### 64.3 O caixa — `Caixa`, `EventService`, `FinancialService` (invariante 24)

- **Um recebimento só no dia da dedução retida** (achados 4 e 9; 07, seção 4; 03b, seção 10.3: o encontro de contas é pelo
  vencimento): a venda (registro e correção) com dois recebimentos no dia de uma dedução retida é recusada
  (`RETENCAO_EM_DOIS_RECEBIMENTOS`, "junte os recebimentos de dd/mm numa parcela, ou mude o vencimento de um deles"), e a divisão
  que remarca um recebimento para o dia de outro com a retenção também (o mesmo código); a invariante 24 acusa o estado feito à mão.
  Antes, a dedução contava em cada recebimento do dia: o depósito esperado, a prévia do lote e o caixa do dia erravam, e a outra
  baixa, o desfazer e o estorno ficavam impossíveis.
- **A correção da venda recebida pelo encontro de contas** (achado 10): acrescentar, tirar, mudar o valor ou desmarcar a dedução
  retida no dia de um recebimento pago é recusado no tratador (`CONFLICT ENCONTRO_DE_CONTAS`, com o recebimento e o caminho: "desfaça
  antes a baixa do recebimento de dd/mm e corrija a venda; depois, dê a baixa de novo"), em vez da recusa genérica da trava ou da
  frase "a correção muda o valor ou o vencimento".
- **As ações de cada parcela no detalhe do lançamento** (achado 13): `financeiro.lancamento` traz em cada parcela `acoes {baixar,
  desfazer, dividir, parcial, motivo}` pela mesma conta da lista de títulos (`Caixa.acoesDaParcela`); a tela usa só elas (o
  recebimento com dedução retida: só "Receber", sem "Dividir" nem o valor em parte; a dedução: o motivo). O `motivo` agora também
  explica, no título que se baixa, por que ele não se divide (o encontro de contas, as parcelas iguais); as telas mostram o motivo só
  no título sem ação (a lista dos títulos e o detalhe, a mesma regra).
- **Os totais do filtro** (achado 14): os `totais` de `financeiro.titulos` respeitam o tipo, o parceiro, a busca e o período (pelo
  vencimento a parcela em aberto, pelo pagamento a paga); a situação escolhe só a lista. Em "Pagos e recebidos", os cartões são o
  pago e o recebido.
- **O saldo projetado com os vencidos** (achado 15; 07, seção 2.1: o previsto são as parcelas abertas, as vencidas também): no
  "saldo no fim" dos períodos de D em diante e no alerta `SALDO_PROJETADO_NEGATIVO`, os títulos vencidos e em aberto entram como
  devidos em D (`Caixa.vencidosLiquido_`, a mesma conta no fluxo e na projeção); o primeiro ponto da projeção é o fim de D. A frase
  do alerta diz "com as vencidas". Fuzz: o modelo do fluxo numa data e o do alerta contam os vencidos.

### 64.4 A integridade, o arrendamento e as parcelas — `FinancialService`, `AuditService`

- **A alocação mexida à mão** (achados 3 e 5; 07, seção 3.2; RN-078): a invariante 8 refaz o maior resto pelo total alocado, pelo
  critério e pela base gravada de cada animal (desempate pelo código) em todo rateio da cadeia de um lançamento que vale
  (`conferirMaiorResto_`), e a 15 confere o valor individual da compra e da venda contra o rateio do próprio evento no lançamento
  principal (`conferirValorIndividual_`). Os dois achados são da fonte: o reparo RECONSTRUIR fica impedido (não grava o custo de
  aquisição a partir do dado mexido). O critério que não serve ao número de animais fica com o achado da invariante 13.
- **A competência mexida à mão** (achado 6; 03b, seção 10): `FINANCEIRO.data_competencia` = a data do evento que criou o lançamento,
  na checagem COPIAS (`COPIAS_DATA`; fonte quebrada), para todo lançamento (o de negócio, o avulso, o saldo de abertura no marco zero).
- **O arrendamento** (achado 20; 03b, seção 10.3, DV-20): o aluguel de pasto pede o arrendador (`partner_id`; invariante 21) e o pasto
  com a posse arrendado (`PASTO_NAO_ARRENDADO`, só no tratador: a posse é cadastro sem vigência, e a correção do aluguel antigo de um
  pasto revisto depois continua aceita).
- **O vencimento** (achado 19): o desenho regra o pagamento (não antes da competência), não o vencimento; a linha da seção 56.1 que
  dizia "vencimento ≥ a data" foi corrigida para o que o servidor confere (a conta registrada depois de vencer nasce vencida, e o
  alerta de vencidos a mostra).
- **A recusa do REFERENCIA_RATEIO** (achado 18): do rateio de hoje, "corrija esse rateio sem este animal, ou estorne-o, antes (ratear
  de novo não libera o animal: o rateio de dd/mm continua valendo nas datas de antes do novo)".

### 64.5 Os números e as frases das telas — `Custos`, `Conciliacao`, `Patrimonio`, `Caixa`, `Financial`, `Animals`

- **A alocação a quem ainda não estava no rebanho em D** (achado 8): a regra única `Conciliacao.temPassagemEm` (uma passagem do marco
  zero em diante começada até D) — sem ela, a alocação de um lançamento das três visões não está em animal nenhum em D: fica fora do
  custo por animal (`Custos.alocacoesEm`) e entra no custeio não alocado de D (`custeioNaoAlocado`, o demonstrativo, o custo por pasto:
  `alocadasEm`). Nenhum centavo some da visão 3. Fuzz: o modelo do não alocado numa data passada usa a mesma regra.
- **O total do custo por animal** (achado 7; P9): `totais.aquisicao` e `totais.custo_acumulado` são indicadores (null com
  DADOS_INSUFICIENTES sem nenhuma linha com custo de aquisição conhecido; parcial com a contagem das que ficam fora); o custo
  acumulado é a aquisição mais o custeio só dessas linhas, e a frase do servidor diz quantas cabeças (no rebanho ou que saíram) ficam
  fora. Fuzz: `oraculoCustos` confere o total pelas linhas.
- **O patrimônio** (achados 16 e 23): o grupo sem nenhuma cabeça valorada e o custo sem nenhuma cabeça com custo vêm com `valor` null e
  o motivo (nunca R$ 0,00); o grupo em parte valorado, "parcial"; antes do marco zero, o negociado vem com o motivo e sem o período.
  Fuzz: `oraculoPatrimonio` confere o "—" dos grupos e do custo.
- **As frases** (achados 21, 22 e 24): o fechamento diz "caixa, resultado e estoques no custo batem até hoje" (a conciliação não
  envolve o patrimônio estimado); cada item do `LANCAMENTO_SEM_CONTA` traz a `mensagem` do servidor, sem o identificador da conta; o
  bloco Financeiro do animal que saiu traz `nota_rateio` quando o rateio depois da saída mudou o custo dele (o bloco é pelo rateio de
  hoje — o resultado de quem saiu inclui o que foi rateado depois, como o arrendamento do mês da morte no 07, 2.2 —; o custo de cada
  aplicação, no bloco Sanidade, é o da data da saída, seção 57.2).

### 64.6 Decisões

- A divisão do título é fato do título (como a baixa): a correção sem mudança a refaz no substituto, com o dia congelado no payload; a
  correção que muda o título não a leva.
- O período fechado protege também o custo e o resultado de quem saiu nele, pedidos depois: o rateio de qualquer data que mude o
  valor de um animal que saiu até `fin_bloqueio_ate` pede o aviso (a lacuna da passada 1 do fuzz — a saída retroativa num mês fechado —
  continuou registrada nesta rodada: ela muda o custo de quem saiu pelo lado da saída, não do rateio; foi fechada na rodada 2, pelo
  retrato do fechado antes e depois do comando, seção 65.3).
- O encontro de contas é pelo vencimento: um recebimento só no dia de uma dedução retida (em vez de ligar a dedução a uma parcela, que
  pediria uma coluna nova no modelo de dados).
- O saldo projetado conta os vencidos em aberto como devidos hoje (07, 2.1); a coluna "vencidos" continua à parte no fluxo.
- O bloco Financeiro do animal que saiu é pelo rateio de hoje (o resultado completo da passagem), com a nota do servidor quando
  difere do da data da saída; a ficha não muda de data por bloco.
- Sem regra de vencimento × data (o desenho não a tem); o contrato foi corrigido.
- Códigos novos: `RETENCAO_EM_DOIS_RECEBIMENTOS`, `ENCONTRO_DE_CONTAS` (CONFLICT), `PASTO_NAO_ARRENDADO`. A tabela B ganha
  `PARCELAS.desdobramento`.

### 64.7 Teste aleatório e execuções

O gerador (`tests/apoio-fuzz.js`) ganhou a venda com dois recebimentos no dia da retida e o recebimento remarcado para ele (recusas
esperadas `RETENCAO_EM_DOIS_RECEBIMENTOS`, na faixa do sorteio do encontro de contas que ia para o estorno: as sequências de antes não
mudam) e o arrendamento pelo pasto arrendado com o arrendador (o mesmo sorteio; às vezes o pasto próprio, recusado). Os oráculos
novos ou estendidos: os grupos `fluxo` e `tit` no b4 da correção; o dia da divisão congelado no modelo do caixa numa data
(`diaDaDivisaoModelo`); o rateio do período fechado (`rateioMexeNoFechadoModelo`); os vencidos no saldo projetado do fluxo e do
alerta; a alocação de quem ainda não estava no rebanho no não alocado numa data; o total do custo acumulado pelas linhas; o "—" dos
grupos e do custo do patrimônio. As sementes fixas ganham a 5716 (nenhuma das 40 anteriores chegava a aceitar uma primeira
identificação depois da mudança do gerador do arrendamento).

Leva desta etapa, com o código final congelado (o resumo de `src/*.js` e do motor do teste conferido igual antes e depois):
**300 sementes novas × 100 passos** (12300000 a 12300299, 4 processos de 75): 19.462 aceitos, 8.555 recusados, **0 falhas** — o
caixa numa data passada pelo modelo em 18.437 passos (4.639 com a parcela dividida depois de D, 1.097 com o saldo observado), o
saldo projetado conferido 2.790 vezes (2.541 com vencidos, 1.338 negativo), o rateio do período fechado 436 vezes (25 pelo valor de
quem saiu no mês fechado, a regra nova), o não alocado numa data em 18.437 passos (37 com a alocação de quem ainda não estava no
rebanho), o total do custo acumulado em 18.437 passos (2.101 sem aquisição conhecida, 12.686 parcial), 11.347 correções sem mudança
aceitas e conferidas (571.775 consultas conferidas depois delas, com o fluxo e os títulos), 35 títulos iguais conferidos (22 com
parcela dividida), as recusas esperadas (45 `REFERENCIA_RATEIO`, 15 `PARCELA_RETIDA`, 6 `PARCELA_REPETIDA`, 4
`RETENCAO_EM_DOIS_RECEBIMENTOS`, 3 `BAIXA_PARCIAL_COM_RETENCAO`, 3 `DEPENDENTE`, 2 `ARRENDAMENTO_POR_DIAS`); a viagem no tempo
comparou 2.561.602 unidades. Uma leva anterior com o gerador de antes do ajuste da faixa do sorteio foi interrompida (não conta).

Execuções com o código final: `npm test` 1.050 testes, 1.050 aprovados, 0 falhas (as 41 sementes fixas × 60 passos: 1.534 aceitos,
721 recusados, 0 falhas); `npm run ui:check` 246 testes de navegador, 246 aprovados, 0 falhas, e a estática dentro do orçamento
(página inicial montada com 369 KB de 450 KB; Financial 82 KB de 150 KB).

## 65. Conserto da revisão da Fase 4, rodada 2 — `Conciliacao` (`partesPorDias`, `fatos`: as linhas, a categoria e a referência do escopo; as frases), `Custos` (a parte de cada passagem, `valor_alocado_animal`, o total do resultado como indicador), `Caixa` (`diaDoRegistroDaDivisao`), `EventService` (`transportarDesdobramentos_`, a perda do insumo no acerto, `motivo_base_zero`, `arrendamentoNoOriginal_`, `todosDoRegistro`), `AuditService` (`conferirDesdobramentos_`, `avisoDoRebanho_`, a perda do insumo na checagem COPIAS, `TABELA_PRECOS` nas leituras da trava), `Correcao` (`ESTOQUE.custo_perda`, `ESTOQUE.conta_perda`, `ESTOQUE.nome_perda`, `motivoBaseZero_`), `Rateio` (`FALTA_NO_RATEIO`), `FinancialService` (a lista dos lançamentos numa data), `HealthService` (`custoSanitario` pela regra única), `Fechamento` (`conciliacao_mensagem`), `Patrimonio` (`ganhaValorPelaTabela_`, `estadoAbertura_`), `TestRunner`, `Financial`, `Components` (`envio`, o eixo de baixo dos gráficos de linha, o "Ordenar por"), `JavaScript` (`Store.contas`, `Store.parceiros`); `tests/revisao2.fase4.rateio.test.js`, `tests/revisao2.fase4.caixa.test.js`, `tests/revisao2.fase4.telas.test.js`, `tests/ui/revisao2.fase4.test.js`, `tests/apoio-fuzz.js`, `tests/correcao.contrato.test.js`, `tests/estoque.test.js`, `tests/financeiro.rateio.test.js`, `tests/jornada.fase3.test.js`

22 achados (5 altos, 12 médios e 5 baixos). Cada um tem o teste do caminho, escrito antes do conserto e conferido falhando no código
de antes (uma cópia do `HEAD` com os testes novos: 10 + 5 + 3 testes de servidor e 4 de navegador, cada um a 1280 e a 360 px). Nenhuma rota nova (78); nenhum
tipo de evento novo; nenhuma coluna nova.

### 65.1 O rateio por dias de quem saiu e voltou (achados 1 e 2) — `Conciliacao.partesPorDias`

A alocação por DIAS_PERMANENCIA é uma linha por animal (a base soma os dias de todas as estadas dele no escopo dentro do período). A
passagem dela era a última começada até o fim do período (`passagemNaLista`): o animal que saiu e voltou levava para a passagem nova
o custo dos dias da passagem encerrada, e o resultado da saída mudava com a volta. Agora a regra única `partesPorDias(fx, l, r, a, ps,
D)` reparte a alocação entre as passagens com dias: os dias de cada uma são os do animal no escopo do rateio dentro do período,
contados como em D (`Timeline.diasPermanencia` sobre as linhas dele com data até D: a saída depois de D não existe em D; o escopo
CATEGORIA pela categoria do animal em cada dia, lida sob demanda), cada estada na passagem em que começou; o valor se reparte pelo
maior resto (07, 3.2; no empate, mais dias e depois a passagem mais antiga), sem criar nem perder centavo. Com dias numa passagem só,
a alocação inteira é dela; sem dia achado (o rateio desatualizado, com o alerta BASE_RATEIO), e no lançamento do registro de negócio
que abre ou fecha a passagem, vale `passagemNaLista`. Usam a regra o custo por animal (`Custos.alocacoesEm`: a lista, o custo diário,
o resultado da saída, o bloco H da ficha). A lista das alocações traz a parte da passagem (`valor_alocado`, `base_valor` = os dias
dela) e a alocação inteira do animal (`valor_alocado_animal`). O demonstrativo, a conciliação e o custo por pasto não mudam (a soma
por animal é a mesma). `Rateio.saiuAte` (o aviso do período fechado) não mudou: a saída de uma passagem com dias no período é sempre
depois do primeiro dia dele. Fuzz: `custoPorPassagemModelo` confere cada passagem listada de quem saiu e voltou (o rateio por dias
repartido pelos dias das estadas do modelo, contadas como em D); a interação nova `escolherVoltaPorDias` (gerador à parte) compra de
volta quem saiu e rateia por dias um custeio do período da saída e da volta.

### 65.2 O dia da divisão congelado (achados 4, 5 e 22) — `Caixa.diaDoRegistroDaDivisao`, `AuditService.conferirDesdobramentos_`

- **Só o dia do registro** (achado 4): a correção sem mudança de um título dividido congela no substituto o dia do registro da divisão
  (o congelado do original, quando ele já é substituto, ou o primeiro dia do registro das que nasceram dela), sem o pagamento de uma
  delas — esse é outro fato, vai com a baixa transportada e pode ser desfeito ou refeito com outra data. `Caixa.diaDoDesdobramento`
  continua somando os pagamentos das filhas também com o congelado. Antes, o mínimo com o pagamento ficava preso no congelado: desfeita
  a baixa, a correção sem mudança mudava os títulos e o fluxo numa data passada.
- **A checagem** (achado 5; COPIAS, fonte quebrada, reparo impedido): cada chave de `EVENTOS.payload_json.desdobramentos` é uma parcela
  CANCELADA, com as que nasceram dela, de um lançamento do próprio evento; o dia é uma data até o dia do registro do substituto e é o
  dia do registro da divisão da parcela correspondente (o mesmo número, vencimento e valor) do registro corrigido
  (`reversal_of_event_id`).
- **O fuzz pela fonte** (achado 22): o modelo do dia da divisão (`diaDoRegistroModelo`) deriva o dia do substituto do registro
  corrigido (a cadeia refeita pela correção — a parcela de origem e as filhas gravadas junto com o substituto — sobe até o original) e
  nunca lê o congelado; o b1 da correção ganhou o comando seguinte (`b1DepoisDoSeguinte`): no estado com a correção sem mudança e no
  sem ela, o mesmo comando de caixa (desfazer a baixa de uma parcela do registro, ou a baixa de uma aberta com outro dia) e os títulos e
  o fluxo das datas do registro, de cada pagamento e de hoje iguais nos dois.

### 65.3 O período fechado pelo rebanho (achado 6) — `AuditService.avisoDoRebanho_`

O número do período fechado só muda com o aviso aceito (RN-082; seção 59.2). A trava pedia o aviso pelo lançamento, pela baixa, pela
divisão, pelo rateio e pelo preço; a morte sem custo, a baixa na contagem, a pesagem e o nascimento (com data num mês fechado), e a
correção da data e o estorno deles, mudavam o resultado do mês fechado (o custo de aquisição de quem saiu), o custo do rebanho ativo
e o patrimônio de datas fechadas sem nada. Agora, sem lançamento mexido e sem baixa, divisão, rateio ou preço que peça, o comando que
cria, cancela ou corrige um registro com data até `fin_bloqueio_ate` compara pelos retratos de antes e de depois, de cada mês do primeiro
registro mexido ao fechamento: o resultado do mês e o custo de aquisição de quem saiu nele (pedidos hoje), o custo do rebanho ativo no
fim do mês e o patrimônio estimado no fim dele (o valor, as cabeças e as valoradas). Diferindo, pede PERIODO_BLOQUEADO, um só, com a
frase do que muda ("O registro de 20/06/2027 que este comando mexe muda números do período financeiro fechado (até 30/06/2027): o
resultado de 06/2027 (o custo de quem saiu do rebanho). Confirme com uma justificativa."). O registro do bloco importado ainda não vale
(vale na conclusão): como o lançamento do bloco, o aviso é pedido no bloco que traz registro com data até o fechamento (sem a conta
dos números, que só mudam na conclusão), e a conclusão não o pede; o registro que deixa de valer sem linha nova (o desfazer da
importação) entra pela diferença entre os que valem antes e depois (achado do teste aleatório da etapa, semente 12400018: o desfazer
da importação de mortes de janeiro, fechado, mudava o resultado dele sem o aviso; `tests/fase2.fuzz.regressoes.test.js`). A trava
passa a ler TABELA_PRECOS. Os
indicadores zootécnicos (animais-dia, lotação, GMD) do período fechado continuam fora do fechamento financeiro. Fuzz: `oraculoPeriodo`
modela o resultado e o custo do rebanho pelos fatos das três visões de antes e de depois; com um registro até o fechamento mexido, o
aviso pelo patrimônio (que o oráculo não refaz) não é "à toa". A entrada sem valor com data no fechado (o rebanho do marco zero, a outra entrada) também pede o
aviso quando muda as cabeças ou a cobertura do patrimônio estimado de uma data fechada, como o valor de abertura, que já o pedia pelo
lançamento (achado do `npm test` completo da etapa: `tests/venda.test.js` e `tests/revisao5.interface.test.js` montavam o rebanho
do marco zero dentro do fechado sem o aviso; os dois passam a conferir que ele é pedido e a aceitá-lo com a justificativa).

### 65.4 A perda do insumo (achado 7) — `EventService` (o acerto), `AuditService` (COPIAS), `Correcao`

Lacuna do desenho (a perda e o vencimento não estavam regrados), decidida pela regra do 07, seção 5 (o insumo vira resultado quando
sai do estoque): o acerto de estoque que tira do estoque (PERDA, VENCIMENTO e a CONTAGEM a menor) grava, no mesmo tratador, um
lançamento CUSTEIO sem parcela e sem rateio (custeio não alocado), do produto, com a quantidade tirada e o valor = quantidade × custo da
unidade do cadastro (congelado no movimento, `MOVIMENTOS_ESTOQUE.custo_unitario`), na conta da categoria do produto, com a descrição
"Perda de <produto>: <quantidade> (perda | vencimento | contagem a menor)". Sem custo no cadastro, só o movimento (como a aplicação sem
custo); a sobra na contagem fica só no movimento (não vira receita). O estoque contábil de insumos (Σ compras − Σ consumos, a
identidade das três visões) acompanha o físico. A correção mantém o custo, a conta e o nome do acerto original (tabela B:
`ESTOQUE.custo_perda`, `ESTOQUE.conta_perda`, `ESTOQUE.nome_perda`; 32 valores, 18 COPIA, 8 DERIVADO e 6 REGRA). A checagem COPIAS
confere o lançamento contra o movimento (o valor, a quantidade e o produto; sem parcela e sem rateio; nenhum no acerto que não tira
com custo). O período fechado pede o aviso pela competência do lançamento (seção 59.2). A perda entra no custo sanitário do período
(como não alocado) quando a conta é sanitária.

### 65.5 O alocado numa data, o rateio da compra e o arrendamento (achados 8, 9, 10, 11 e 17)

- **A lista dos lançamentos até D** (achado 8) e **o custo sanitário do período** (achado 17): o alocado, o não alocado e os animais
  pela regra única `Conciliacao.alocadasEm` (a alocação a quem ainda não estava no rebanho em D é não alocado de D). Antes, as duas
  telas diziam alocado o que o resultado e o custo por animal da mesma data diziam não alocado.
- **O rateio pelo valor digitado da compra e da venda** (achado 9): o lançamento do próprio registro (100%: `exigeCemPorCento`) se
  divide entre todos os animais dele; a lista MANUAL que deixa um de fora é recusada (`FALTA_NO_RATEIO`, "… Dê a cada um o valor dele
  (quem quase não custou fica com o menor valor, R$ 0,01)"). Antes, o animal tirado ficava com o custo de aquisição desconhecido e o
  resultado "parcial", com a compra existindo. A correção sem mudança do rateio antigo continua pela base congelada.
- **O motivo da base zero** (achado 10): gravado à parte no payload do RATEIO (`motivo_base_zero`); a entrada da correção tira
  exatamente o prefixo "Base zero: <motivo>." da justificativa gravada (no rateio de antes do campo, o motivo até a data com que ele
  sempre termina). O nome com '. ' ("Sta. Maria") não corta o motivo nem aparece como justificativa do dono.
- **O arrendamento na correção** (achado 11): a exceção do pasto que virou próprio vale só quando o original já era o arrendamento
  daquele pasto (`arrendamentoNoOriginal_`); a correção de outra conta para ARRENDAMENTO_PASTO num pasto próprio é recusada
  (`PASTO_NAO_ARRENDADO`), como o registro.

### 65.6 As telas (achados 3, 12 a 16, 18 a 21)

- **Os gráficos de dinheiro** (achado 3): o fluxo de caixa (o líquido e o saldo) e o patrimônio com as marcas do eixo em reais
  (`rotuloEixo`, como o custo sanitário); no gráfico de linha, uma marca do eixo de baixo a cada tantos itens quantos o rótulo pede, com
  12 px de folga (as datas coladas a 360 px).
- **O lote** (achado 12): cada parcela marcada leva as ações do servidor (`parcial`, `deposito`); a baixa em parte só com
  `parcial === true`; "Dar baixa na marcada" no singular.
- **O resultado de quem saiu** (achado 13): `totais.resultado` é null com `resultado_motivo` DADOS_INSUFICIENTES e `resultado_mensagem`
  quando nenhuma linha tem resultado; a tela mostra "—" com a frase.
- **A resposta velha** (achados 14 e 15): cada carregar() do Financeiro leva um número (`pedidoAtual`), e a resposta que não é a do
  último pedido é descartada (os cartões e a lista do último filtro; o duplo clique não duplica); a prévia da baixa, da divisão e do
  valor de abertura desenha só a do último pedido, e mudar um campo a apaga.
- **Os filtros** (achado 16): Conta e Parceiro da lista dos lançamentos com os desativados ("(desativado)"): `Store.contas(null,
  {todos: true})`, `Store.parceiros({todos: true})`.
- **O fechamento** (achado 18): `financeiro.periodos` traz `conciliacao_mensagem` (a frase do servidor: "batem" só quando fecha); as
  frases da conciliação e da ponte em reais e com a data dd/mm/aaaa.
- **A folha da baixa no período fechado** (achado 19): o aviso confirmado vale no reenvio depois de uma recusa de campo (`envio`:
  `jaAceitos`), e o erro da justificativa do aviso marca o campo "justificativa" da folha.
- **O valor de abertura sem preço** (achado 20): `preco.aplicarAbertura` recusa com NADA_A_APLICAR quando nenhum animal dos alvos ganha
  valor pela tabela no marco zero; `abertura.pode_aplicar` é false nesse caso, com `abertura.mensagem`, e a tela não mostra o botão.
- **"Ordenar por"** (achado 21): a tabela no celular não desenha o controle sem coluna ordenável.

### 65.7 Decisões

- A alocação por dias de quem saiu e voltou se reparte entre as passagens pelos dias de cada uma, contados como em D (a regra de tempo),
  sem gravar nada novo (a base gravada continua a do animal).
- O período fechado protege, pela trava, também o resultado, o custo do rebanho e o patrimônio que vêm de registros sem lançamento
  (morte, baixa, pesagem, nascimento, a entrada sem valor — também o rebanho do marco zero com data no fechado); os indicadores
  zootécnicos ficam fora.
- A perda e o vencimento do insumo (e a contagem a menor) são custeio não alocado pelo custo da unidade; a sobra na contagem não é
  receita.
- No rateio pelo valor digitado do próprio registro, todo animal fica na lista (sem valor zero: a base é positiva).
- A posse do pasto continua sem vigência: a regra do arrendamento é do tratador; a integridade não a confere.
- A baixa transportada pela correção entre parcelas iguais (o mesmo valor e vencimento) vai para a do mesmo número da paga (achado
  do b1 depois do comando seguinte, semente 1 das fixas: a correção sem mudança trocava qual das duas parcelas iguais estava paga).
- Códigos novos: `FALTA_NO_RATEIO`. A tabela B ganha 3 valores. Nenhuma rota, tipo de evento ou coluna nova.

### 65.8 Teste aleatório e execuções

O gerador (`tests/apoio-fuzz.js`) ganhou o custo por passagem de quem saiu e voltou pelo modelo (`custoPorPassagemModelo`: o rateio
por dias repartido pelos dias das estadas do modelo, contadas como em D) e a interação da volta sob o rateio por dias
(`escolherVoltaPorDias`, gerador à parte: compra de volta quem saiu e rateia por dias um custeio do período da saída e da volta); o
dia do registro da divisão pela fonte (`diaDoRegistroModelo`, que nunca lê o congelado) e o b1 da correção com o comando seguinte de
caixa (`b1DepoisDoSeguinte`); o período fechado pelo rebanho no `oraculoPeriodo`; a perda do insumo conferida contra o movimento; o
alocado numa data pela regra única. As sementes fixas ganham a 5814 e a 5831.

**O teste prova o que diz** (achado 22): numa cópia do código final com só o conserto do achado 4 desfeito (`Caixa.diaDoRegistroDaDivisao`
de novo com o pagamento de uma das parcelas), as sementes fixas acusam a correção sem mudança na semente 5102, passo 37
(`CORRECAO:B1:SEGUINTE:tit`: depois de `parcela.desfazerBaixa`, os títulos de 26/10/2026 diferem com e sem a correção). Os 18 testes
de servidor e os 8 de navegador (4 cenários a 1280 e a 360 px) desta seção falham no código de antes (`955a76e`) pela asserção do
achado, cada um (nos cenários de navegador que juntam achados, com as asserções conferidas uma a uma).

Leva desta etapa, com o código final: **300 sementes novas × 100 passos** (12400000 a 12400299, 4 processos de 75): 19.189 aceitos,
8.793 recusados, **0 falhas** — o caixa numa data passada pelo modelo em 18.160 passos (4.052 com a parcela dividida depois de D, 820
com o dia da divisão do substituto derivado do registro corrigido, 1.353 com o saldo observado igual ao informado); 11.316 correções
sem mudança aceitas e conferidas (580.253 consultas conferidas depois delas) e o comando seguinte de caixa conferido com e sem a
correção 2.881 vezes (2.246 baixas e 635 baixas desfeitas; 111 com título dividido; 68 recusados nos dois caminhos); o custo por
passagem de quem saiu e voltou conferido com o modelo 2.340 vezes (323 compras de volta, 16 custeios do período da saída e da volta);
o período fechado pelo rebanho (20 registros que mudam o resultado ou o custo do fechado e 378 com o aviso pelo patrimônio) e o
rateio que vale numa data fechada mudado 514 vezes (75 pelo valor de quem saiu no fechado); a perda do insumo conferida 46 vezes (9 na
correção, com o custo do original); o não alocado numa data em 18.160 passos (15 com a alocação de quem ainda não estava no rebanho);
as recusas esperadas (58 `REFERENCIA_RATEIO`, 18 `PARCELA_RETIDA`, 8 `PARCELA_REPETIDA`, 5 `DEPENDENTE`, 4 `ARRENDAMENTO_POR_DIAS`, 3
`RETENCAO_EM_DOIS_RECEBIMENTOS`, 3 `BAIXA_PARCIAL_COM_RETENCAO`); a viagem no tempo comparou 2.635.835 unidades. A primeira leva com
essas sementes acusou a 12400018 (o desfazer da importação de mortes de um mês fechado sem o aviso; seção 65.3), minimizada a 7
comandos (`tests/fase2.fuzz.regressoes.test.js`) e consertada; a leva foi refeita inteira com o código final. Depois dela, em `src/`
e no motor do teste mudaram só dois comentários fora de lugar (em `EventService` e em `tests/apoio-fuzz.js`), levados para a
função que descrevem.

O `npm test` completo depois da leva acusou dois testes antigos que montavam o rebanho do marco zero dentro do período fechado sem o
aviso (`tests/venda.test.js` e `tests/revisao5.interface.test.js`; o comportamento novo é o da seção 65.3): os dois passam a conferir
que o aviso é pedido e a aceitá-lo com a justificativa, e as asserções de antes ficam todas.

Execuções com o código final: `npm test` 1.069 testes, 1.069 aprovados, 0 falhas (22 min 22 s; as 43 sementes fixas × 60 passos: 1.574 aceitos, 784 recusados, 0 falhas); `npm run ui:check` 254 testes de navegador, 254 aprovados, 0 falhas (11 min 17 s), e a
estática dentro do orçamento (página inicial montada com 369 KB de 450 KB; Financial 83 KB de 150 KB).

## 66. Conserto da revisão da Fase 4, rodada 3 — `FinancialService` (as marcas de um lançamento só, a composição da base por dias, o depósito do dia, o arrendamento no período do aluguel), `Conciliacao` (`partesPorDias` pela composição gravada), `Rateio` (`composicao_`, `trechosDe`, `FALTA_NO_RATEIO` dos que receberam), `EventService` (`rateio_`: a composição, `RATEIO_SUBSTITUIDO`, `ARRENDAMENTO_FORA_DO_PERIODO`; `transportarBaixas_`: `TIPO_DA_PARCELA_PAGA`; `encontroMudado_`: a frase; o payload `deducoes` com a marca), `Correcao` (`RATEIO.bases` com a composição), `Caixa` (`RETENCAO_MAIOR_QUE_RECEBIMENTO` na baixa, `saldoEm`, `itens_mensagem`), `Custos` (a margem por arroba pelo rendimento padrão), `AuditService` (`avisoDosParametros_`, `PARAMETROS_DO_FECHADO`, a correção de cadastro desde o marco zero, o bloco do histórico), `Timeline` (`semPresenca`), `Config` e `AnimalService` (a justificativa do pedido como a do aviso), `Components` (`UI.tabela` sem cortar, `data-tabela`, o eixo das barras), `Financial` (a paginação das listas, os cartões dos vencidos, a frase dos itens do alerta); `tests/revisao3.fase4.caixa.test.js`, `tests/revisao3.fase4.rateio.test.js`, `tests/revisao3.fase4.telas.test.js`, `tests/ui/revisao3.fase4.test.js`, `tests/apoio-fuzz.js` (`criadorUnico`, `parcelasDoEventoModelo`), `tests/fase2.fuzz.test.js`, `tests/fase4.fuzz.regressoes.test.js`

17 achados (2 altos, 10 médios e 5 baixos), todos CORRIGIDOS. Cada um tem o teste do caminho, escrito antes do conserto e conferido
falhando no código de antes (uma cópia do `HEAD` com os testes novos: 5 + 8 + 6 testes de servidor e 4 de navegador, os dois do achado 8 a 1280 e a 360 px). Nenhuma rota
nova (78), nenhum tipo de evento nem coluna nova; três códigos novos (`TIPO_DA_PARCELA_PAGA`, `RATEIO_SUBSTITUIDO`,
`ARRENDAMENTO_FORA_DO_PERIODO`); dois campos novos de payload (`VENDA.deducoes[].retida`, `RATEIO.composicao_dias`).

### 66.1 As marcas que só um lançamento grava (achado 1) — `FinancialService.conferirAvulsosETitulos_`

03b, 10.2: `retida_pelo_comprador` = S só na dedução (despesa de venda) de uma VENDA; `ref_event_id` só no LANCAMENTO_FINANCEIRO. A
integridade (e a trava única, pela mesma `FinancialService.conferir`) acusa como fonte quebrada (reparo impedido): a marca de retida
fora da dedução da venda (invariante 24: a receita da venda ou o título da compra marcados ficariam sem baixa — PARCELA_RETIDA — e
fora dos alertas); a referência fora do avulso (invariante 21: mudaria a âncora da passagem em `Conciliacao.fatos`); e a marca da
dedução diferente da gravada no payload da venda (`payload_json.deducoes[].retida`, gravada desde esta rodada no registro, na
correção e na importação, pelo mesmo `financeiroVenda_`; a venda gravada antes não a tem e fica sem essa conferência).

### 66.2 A parte de cada passagem pela composição gravada (achado 2) — `Rateio.composicao_`, `Conciliacao.partesPorDias`

O rateio por dias (o critério gravado DIAS_PERMANENCIA) grava no payload a composição da base (`composicao_dias: {inicio (o início
efetivo do período: o marco zero quando ele começa antes), animais: {animal_id: [[início, dias]]}}`): os trechos de cada animal como
estavam no dia do rateio, os seguidos juntos (salvo quando o seguinte começa numa entrada do animal no rebanho: outra passagem); o
animal com um trecho só desde o início efetivo fica de fora (o padrão: `[[inicio, base]]`, `Rateio.trechosDe`). A parte de cada
passagem em D é a dos trechos que começaram nela, pelo maior resto (o trecho que não cai em passagem nenhuma — o rateio desatualizado
por uma saída lançada depois com data antes dele — vai para a da regra de `passagemNaLista`, até que um fato o ponha numa passagem:
a volta que cobre o dia dele; aí vai para ela); nunca pelos dias recontados em D (regra de tempo (b)(2): o fato congelado — a alocação e a composição da base dela — não
muda com fato posterior). A volta lançada depois do rateio, a transferência retroativa na passagem nova e a volta com o mês da saída
fechado não mudam mais a parte (nem o resultado) da passagem encerrada; o rateio fica desatualizado (o alerta BASE_RATEIO) e só um
rateio novo reparte de outro jeito (CONTRATOS 57 e 65.1). A correção sem mudança do rateio grava a composição do original junto com a
base (`Correcao 'RATEIO.bases'`). A integridade confere a composição contra as alocações (invariante 25, fonte quebrada): só no rateio
por dias; o início no período; os trechos de cada animal listado em ordem, sem se sobrepor, dentro do período, somando a base dele; o
animal fora da lista com a base que cabe no período. O rateio gravado antes da composição continua com os dias contados como em D (a
regra da rodada 2). O rateio pelos dias com um animal só (DIRETO: a base gravada em valor; o critério pedido no payload) grava os
trechos dele explícitos (sem o padrão) e se reparte do mesmo jeito; a integridade confere a lista e os trechos, sem a soma.

### 66.3 O caixa (achados 3, 4, 6 e 14) — `Caixa.tratadorBaixar_`, `EventService.transportarBaixas_`, `encontroMudado_`

- **O depósito do dia não é negativo** (achados 3 e 6): a baixa do recebimento com dedução retida recusa o desconto que deixa o valor
  pago abaixo do que o comprador desconta nele (`RETENCAO_MAIOR_QUE_RECEBIMENTO`, campo `desconto`, a mesma regra do registro e da
  correção da venda), na baixa, no lote e na prévia (`parcela.simular`); o depósito zero é aceito. A invariante 24 acusa o
  recebimento quitado com valor pago abaixo das retidas quitadas com ele.
- **O lado do pagamento** (achado 4; regra (b)(2)): a correção que troca despesa por receita (ou o contrário) num lançamento com
  parcela paga é recusada (CONFLICT `TIPO_DA_PARCELA_PAGA`, "… o que saiu do caixa passaria a entrar. Desfaça a baixa antes de trocar a
  conta."); entre contas do mesmo lado, a baixa vai junto. Desfeita a baixa, a troca é aceita.
- **A frase do encontro de contas** (achado 14): o recebimento baixado sem dedução retida que a correção passaria a descontar recebe
  a frase sem "encontro de contas" ("… já foi recebido em … sem nada descontado pelo comprador, e a correção faz o comprador descontar
  uma dedução nesse dia …").

### 66.4 A margem por arroba (achado 5) — `Custos.arrobasNaVenda`

Sem carcaça e sem rendimento na venda (por kg vivo, por cabeça com o peso), as arrobas do animal na venda saem pelo peso vivo da linha
× `rendimento_carcaca_padrao_pct` ÷ `arroba_kg`, estimadas (`estimado: true`, base `VIVO_PADRAO`), como o equivalente da revisão da
venda. Sem peso na venda: `{valor: null, motivo: 'DADOS_INSUFICIENTES', mensagem: 'Sem o peso do animal na venda, a margem por arroba
não é calculada.'}` (antes, SEM_VALOR_DE_REFERENCIA, que apontava para a tabela de preços). A ficha (bloco H) e a lista usam a mesma
conta.

### 66.5 O período fechado pelo cadastro (achados 7, 12 e 11) — `AuditService`

- **O parâmetro e a categoria** (achado 7; RN-082, 59.2 e 65.3): o comando que muda um dos `PARAMETROS_DO_FECHADO`
  (`caixa_saldo_inicial`, `caixa_saldo_inicial_data`, `arroba_kg`, `peso_validade_dias`, `patrimonio_valor_manual_validade_dias`,
  `rendimento_carcaca_padrao_pct`) ou revê uma categoria (o peso de referência, as faixas; o cadastro sem vigência muda o patrimônio
  estimado de toda data) compara, pelos retratos de antes e de depois, o saldo de caixa (`Caixa.saldoEm`: a mesma conta do fluxo) e o
  patrimônio estimado (o valor, as cabeças e as valoradas) no fim de cada mês do marco zero ao fechamento; diferindo, pede
  PERIODO_BLOQUEADO, um só, com o que muda ("O parâmetro que este comando muda (caixa_saldo_inicial) muda números do período financeiro
  fechado (até 30/06/2027): o saldo de caixa em 28/02/2027. …"). A trava passa a ler as abas do domínio quando o comando muda um
  desses parâmetros (sem a checagem inteira de `PARAMETROS_DO_DOMINIO`). O parâmetro que não muda número do fechado (a validade do peso
  só marca o peso como estimado) não pede.
- **A correção de cadastro** (achado 11): a correção de cadastro e a de identificação (AJUSTE_INVENTARIO neutro, que vale para todo o
  histórico: `Timeline.semPresenca`) mexem desde o marco zero, qualquer que seja a data delas (o registro, o estorno e a correção): o
  `animal.editar` que muda o patrimônio de um mês fechado pede o aviso ("A correção do cadastro que este comando grava vale para todo o
  histórico do animal e muda números do período financeiro fechado …").
- **O bloco do histórico** (achado 12): o registro anterior ao marco zero (efeito 0) do bloco importado não entra no aviso do bloco;
  para os demais, a frase não afirma a mudança ("… concluída a importação, eles podem mudar números do período fechado.").
- **A justificativa** (achados 7 e 11): no `config.salvar`, no `categoria.salvar` e no `animal.editar`, a justificativa do pedido (o
  "Motivo da mudança" da tela, a justificativa da correção) vale também como a do aviso do período fechado (`justificativa_aviso`).

### 66.6 O rateio (achados 10, 13 e 15) — `Rateio.bases`, `EventService.rateio_`, `FinancialService` (invariante 25)

- **O valor digitado da abertura** (achado 10): o lançamento do próprio registro (100%) se divide entre os animais que o receberam no
  registro — os do rateio do próprio evento (`todosDoRegistro`: a lista deles); o saldo de abertura não cobra quem ficou sem valor de
  abertura (ele continua com o custo desconhecido); na compra e na venda, todos. A frase: "X recebeu parte deste lançamento no
  registro: ele se divide entre todos os animais que o receberam. …".
- **O rateio substituído** (achado 13): a correção que leva a data de um rateio para o dia de um re-rateio que veio depois dele na
  cadeia, ou para depois, é recusada (`RATEIO_SUBSTITUIDO`, campo `event_date`: "Este rateio já foi substituído pelo de 01/07/2027: com
  a data de 10/07/2027, ele não valeria em data nenhuma. …"), também na prévia. A correção sem mudança de data não é conferida (o
  estado já existia).
- **O arrendamento no período do aluguel** (achado 15; 03b, 10.3): o período do rateio do arrendamento fica dentro da competência do
  lançamento (`ARRENDAMENTO_FORA_DO_PERIODO`); a invariante 25 acusa o rateio gravado fora dele.

### 66.7 As telas (achados 8, 9 e 17) — `Components`, `Financial`, `Caixa`

- **Sem cortar linhas** (achado 8): `UI.tabela` com `semPaginacao` e sem `porPagina` mostra todas as linhas (antes cortava em
  `itens_por_pagina`, escondendo os botões); no Financeiro, as listas que crescem paginam no aparelho (os títulos, os pagos, o fluxo,
  os preços, os meses e o histórico do fechamento, as parcelas do lançamento e os itens dos alertas), e o demonstrativo, a série do
  patrimônio e os grupos aparecem inteiros. Os alertas com mais de 50 itens trazem a frase do servidor (`itens_mensagem`: "Mostrando
  os 50 primeiros de 65 (e mais 15): os outros estão em "A pagar e a receber".") A raiz da tabela leva `data-tabela` (o id).
- **Os vencidos do fluxo** (achado 9): dois cartões, "A pagar vencido" e "A receber vencido", cada um com o número do
  título dele (`data-indicador` `vencidos-pagar` e `vencidos-receber`).
- **O eixo das barras** (achado 17): a marca que não cabe com 12 px de folga depois da anterior fica só com a linha da grade (o zero
  sempre com o rótulo), e a faixa negativa começa no décimo do passo logo abaixo do menor valor (não mais o passo inteiro).

### 66.8 O teste aleatório (achados 2 e 16) — `tests/apoio-fuzz.js`, `tests/fase2.fuzz.test.js`

- **Propriedades, não só o modelo** (achado 2): `oraculoPassagemEncerrada` — depois de um registro novo (fora o RATEIO), de um estorno
  ou de uma correção que só mexe em datas depois da saída de uma passagem, sem tirar passagem do animal, as contas da passagem
  encerrada hoje são as de antes (fora o animal com um trecho que não cai em passagem nenhuma: 66.2; achado da leva, semente 13100102);
  `oraculoComposicao` — a composição gravada por um rateio por dias aceito são os trechos do modelo
  (as estadas das linhas cruas; na correção que mantém a base, os do original); `custoPorPassagemModelo` reparte pelos trechos gravados
  (o rateio antigo, pelos dias como em D). A interação da volta (gerador `r5`) às vezes rateia por dias um período que passa da saída
  antes da volta (a volta, num passo seguinte, cai dentro do período: o caso do achado).
- **O período fechado pelo cadastro** (achados 7 e 11): o retrato do fechado pela api() (o saldo de cada fim de mês e a série do
  patrimônio) antes e depois de todo comando de cadastro aceito sem PERIODO_BLOQUEADO é o mesmo (`retratoDoFechado`,
  `PERIODO:CADASTRO_SEM_AVISO`); o `oraculoPeriodo` modela o saldo inicial do caixa e trata a correção de cadastro desde o marco zero.
- **O caixa do registro na correção** (achado 4): `oraculoCaixaDoEvento` — a correção aceita não muda o caixa realizado do registro
  (cada pagamento, com o lado).
- **As interações da rodada** (`escolherRodada3`, gerador à parte `r6`, perto de 1 em 14 passos: as sequências das sementes fixas não
  mudam com elas): a conta do avulso pago trocada de lado (`TIPO_DA_PARCELA_PAGA`), o rateio substituído
  corrigido para depois do re-rateio (`RATEIO_SUBSTITUIDO`), o arrendamento rateado fora do aluguel (`ARRENDAMENTO_FORA_DO_PERIODO`); e
  o desconto grande na baixa do recebimento com retida (`RETENCAO_MAIOR_QUE_RECEBIMENTO`; o depósito zero, aceito).
- **A recusa da linha do tempo** (semente 13000204 de uma leva da etapa): no b2 da correção, tirar o nascimento corrigido de uma
  correção de cadastro devolve o nascimento de antes, depois de uma chegada lançada com o corrigido; a trava recusa a linha do tempo
  impossível (CONFLICT `INTEGRIDADE_LINHA_DO_TEMPO`, "a chegada na fazenda … está antes do nascimento"): uma recusa do desenho, que o
  oráculo passa a aceitar só nesse caso.
- **O falso positivo** (achado 16): a chave das parcelas do evento no b1 depois do comando seguinte (`parcelasDoEventoModelo`) inclui a
  forma de pagamento (as gêmeas de uma baixa em parte desfeita diferem só por ela); a semente 77700107 entra nas fixas, e também a
  5941 e a 5906 (a exposição à monta e a inseminação aceitas: com o gerador novo, nenhuma das anteriores chegava a elas).
- **O teste prova o que diz** (achado 2): numa cópia do código com a composição desligada (`Rateio.trechosDe` sem os trechos: a parte
  pelos dias recontados, a regra de antes), o oráculo da passagem encerrada acusa a compra de volta que muda a passagem vendida
  (semente 13000402, passo 68, com a interação da volta mais frequente na cópia: `PASSAGEM_ENCERRADA:MUDOU`); com o conserto, a mesma
  semente passa. Os 19 testes de servidor e os 4 de navegador desta seção falham no código de antes (`0a558ef`) pela asserção do
  achado (os de navegador com só o `data-tabela` da raiz da tabela posto na cópia, para os encontrar).
- **O achado 16 fixado por sequência** (retomada): com o gerador de hoje (as interações da rodada num gerador à parte, os avisos novos
  do período fechado), a semente 77700107 não passa mais pelas parcelas gêmeas — numa cópia com a chave sem a forma de pagamento, ela
  passa a 60 e a 100 passos. O caso fica fixado em `tests/fase4.fuzz.regressoes.test.js` ("parcelas gêmeas de uma baixa em parte
  desfeita"): o avulso com a baixa em parte com boleto, desfeita, deixa as gêmeas (o mesmo valor e vencimento, em aberto, uma com
  boleto); cada uma tem a sua chave em `parcelasDoEventoModelo`, e a correção sem mudança leva cada uma para a do substituto com a
  mesma forma. Com a chave sem a forma, o teste falha ("cada gêmea tem a sua chave"). A semente continua nas fixas.
- **O falso positivo da leva** (semente 13100039, passo 81, `RECUSA_ESPERADA:ACEITO`): a bezerra nascida antes do marco zero (o parto
  histórico, de efeito 0) chega ao rebanho por outra entrada e recebe custo de um rateio; o estorno da chegada é aceito pelo sistema
  — o registro que criou a bezerra é o parto, que continua (a linha da chegada não traz os atributos iniciais), e o custo fica com ela
  —, e o gerador esperava a recusa (REFERENCIA_RATEIO) porque `criadorUnico` só olhava as linhas desde o marco zero. O registro
  anterior ao marco zero que criou o animal (nascimento, compra, entrada) agora o mantém: a chegada depois dele não é o criador. Fixado
  em `tests/fase4.fuzz.regressoes.test.js` ("estorno da chegada da bezerra nascida antes do marco zero"), que falha com o
  `criadorUnico` de antes. O aceite é o do desenho; o defeito era do oráculo, não do servidor.
- **A leva da etapa** (o código final): **300 sementes novas × 100 passos** (13200000 a 13200299; 3 processos para as 79 primeiras e
  4 para as 221 restantes): 19.329 aceitos, 8.728 recusados, **0 falhas**. Uma leva anterior (13100000 em diante, interrompida pelo
  reinício do contêiner) acusou a 13100039 (o falso positivo acima); consertado o oráculo, a leva foi refeita com sementes novas. Nas
  221 sementes da segunda parte: a passagem encerrada igual depois de um fato posterior a ela 2.255 vezes (538 com o trecho fora das
  passagens); a composição gravada conferida com o modelo 319 vezes (40 na correção que mantém a do original); o rateio por dias pelos
  trechos gravados no custo em D 193 vezes (21 repartidos entre passagens); a interação da rodada montada 307 vezes; as recusas
  esperadas TIPO_DA_PARCELA_PAGA 182, RATEIO_SUBSTITUIDO 82, ARRENDAMENTO_FORA_DO_PERIODO 40, REFERENCIA_RATEIO 40 e
  RETENCAO_MAIOR_QUE_RECEBIMENTO 3; o caixa realizado do registro igual depois da correção 85; o saldo inicial do caixa que muda um
  mês fechado (com o aviso) 15; o cadastro sem aviso com os números do fechado iguais 757 (187 pelo `config.salvar`, 43 pelo
  `animal.editar`, 36 pelo `categoria.salvar`).

## 67. Conserto da revisão da Fase 4, rodada 4 — `Conciliacao` (`partesPorDias` com a parte sem passagem, `passagemDoTrecho_`, `partesDaAlocacao`, `alocadasEm` pelas partes, `encerradaAntesDaReferencia_`), `Custos` (`alocacoesEm` pela regra única, `arrobasNaVenda` pelos parâmetros da venda), `Rateio` (`desatualizado` com a composição), `AuditService` (`avisoDasPassagens_`, `avisoDosPastos_`, `animaisDoComando_`, `categoriasMudadas_`, `HISTORICO_SEM_NUMERO`, a categoria criada no escopo da trava, as frases), `EventService` (`parametrosArroba_`), `Correcao` (`VENDA.parametros_arroba`), `Config` (`descricaoNaTela_`), `PastureService` (a justificativa do pedido como a do aviso), `FinancialService` (a marca `trechos` no detalhe, `fatosPorLancamento_`), `Settings`, `Pastures`, `Financial`, `Animals`; `tests/revisao4.fase4.rateio.test.js`, `tests/revisao4.fase4.periodo.test.js`, `tests/ui/revisao4.fase4.test.js`, `tests/apoio-fuzz.js`, `tests/fase4.fuzz.regressoes.test.js`, `tests/correcao.contrato.test.js`

16 achados (2 altos, 11 médios e 3 baixos; três pares iguais vindos de lentes diferentes: 5 e 12, 6 e 8, 9 e 13): 15 CORRIGIDOS e 1
REFUTADO (o 14, de acordo com o desenho: 67.7). Cada um tem
o teste do caminho, escrito antes do conserto e conferido falhando no código de antes (o `HEAD` `365b015`, com os testes novos).
Nenhuma rota nova (78), nenhum tipo de evento nem coluna nova; um campo novo de payload (`VENDA.parametros_arroba`); um valor novo na
tabela B (`VENDA.parametros_arroba`, COPIA: 33 valores, 19 COPIA, 8 DERIVADO e 6 REGRA).

### 67.1 O trecho sem passagem e a alocação de um dia fora da passagem (achados 1 e 7) — `Conciliacao.partesDaAlocacao`

A regra única das partes de uma alocação entre as passagens do animal em D (o custo por animal, `Custos.alocacoesEm`, e o alocado em D
das três visões, `Conciliacao.alocadasEm`: o custeio não alocado, o demonstrativo, o custo por pasto, o sanitário e a lista dos
lançamentos numa data):

- **O rateio por dias com a composição** (`partesPorDias`): na rodada 4, cada trecho gravado ia inteiro para a passagem em D em que
  começou (`passagemDoTrecho_`); desde a rodada 6 (seção 70.2, `diasDoTrecho_`), cada **dia** de cada trecho vai para a passagem que o tem
  em D, e o dia fora de toda passagem em D (antes da primeira entrada; depois de uma saída e antes da próxima entrada) fica **sem
  passagem** (`passagem` null): é custeio não alocado de D, como a alocação de quem não tinha passagem em
  D (seção 64, achado 8). Antes, ia para a passagem de `passagemNaLista` — a vendida —, e o estorno da volta, a volta corrigida para
  depois do período ou a volta que em D ainda não aconteceu (o rateio datado dentro do período) davam à passagem encerrada o aluguel de
  dias em que o animal não estava na fazenda e mudavam o resultado de uma venda de mês fechado sem o aviso. Com uma passagem só, o
  mesmo (antes, a alocação inteira ia para ela). O repartir pelo maior resto põe a parte sem passagem num balde à parte (por último no
  desempate), sem criar nem perder centavo. O rateio gravado antes da composição continua com os dias recontados em D (a regra da
  rodada 2; no escopo CATEGORIA, desde a rodada 6, os dias de presença no rebanho: seção 70.1).
- **A alocação de um dia só** (a data-base do rateio, a competência do lançamento): não vai para a passagem que se fechou em D antes do
  dia de referência (`encerradaAntesDaReferencia_`: a venda corrigida para antes da data-base em que o animal foi contado; o registro do
  próprio dia da saída, como a aplicação no dia da venda, é da passagem que se fecha); é custeio não alocado de D até que um fato a ponha numa passagem (a volta que cobre o dia). Fora a passagem do registro de negócio do
  lançamento (a âncora), o rateio pelo período e o custo de aquisição (que é da passagem que o registro de negócio abriu; sem ela, a
  conciliação acusa a falta de permanência, como antes).
- **O alocado em D** (`alocadasEm`) é, de cada alocação, a soma das partes com passagem; o custo de aquisição conta inteiro para quem
  tem passagem até D (como antes); o rateio por dias sem a composição, inteiro (os dias recontados repartem a alocação inteira). A lista
  dos lançamentos (`financeiro.lancamentos`) e o detalhe (`financeiro.lancamento`) mostram o alocado e o não alocado por esta regra em
  `ate` ou, sem a data, hoje (`FinancialService.fatosPorLancamento_`): a lista sem a data é a mesma pedida com a data de hoje (a viagem
  no tempo do teste aleatório, `TEMPO:PADRAO:lanc`, acusou a diferença nas sementes fixas 3213 e 3318).

### 67.2 A composição na base desatualizada (achados 2 e 3) — `Rateio.desatualizado`

Com a mesma base de cada animal, os trechos refeitos hoje (`Rateio.bases`, a composição de hoje) diferentes dos gravados deixam o rateio
desatualizado: duas datas corrigidas pelo mesmo número de dias (a venda e a volta), ou a composição mexida à mão na planilha com a mesma
soma. A diferença traz `trechos: true` (o detalhe do lançamento a repassa; a tela diz "os mesmos dias, em outras passagens"; a
verificação, "os dias de cada passagem mudaram") e acende o alerta RATEIO_DESATUALIZADO e o BASE_RATEIO. A parte de cada passagem
continua a dos trechos gravados (o fato congelado): só um rateio novo reparte de outro jeito. A edição à mão com a mesma soma não se
distingue de um fato lançado depois que mudou os trechos (a verificação não sabe como a linha do tempo estava no dia do rateio): é o
alerta, nunca o silêncio, como a base mexida à mão (a forma errada da composição continua fonte quebrada, seção 66.2).

### 67.3 As passagens encerradas no período fechado (achado 1) — `AuditService.avisoDasPassagens_`

A trava compara, pelo retrato de antes e o de depois, as contas pedidas hoje (a aquisição, o custeio, as receitas e as despesas de
venda) e a data da saída de cada passagem encerrada até `fin_bloqueio_ate` dos animais que o comando toca (`animaisDoComando_`: os das
linhas dos registros que ele grava, estorna, corrige ou desfaz, e os das alocações que grava; a conclusão da importação não conta: o
bloco pediu); diferindo, pede PERIODO_BLOQUEADO ("O registro que este comando mexe muda números do período financeiro fechado (até
30/06/2027): o custo e o resultado de A1, que saiu do rebanho em 10/06/2027. …"), qualquer que seja a data do registro. Com a regra
de 67.1, um fato posterior à saída não muda mais a passagem encerrada; a comparação pega o rateio gravado antes da composição (os dias
recontados: o estorno da volta mudaria a parte da vendida; `tests/revisao4.fase4.rateio.test.js`) e qualquer outro caminho que mudasse
as contas de quem saiu no fechado sem um registro datado nele (o teste aleatório confere a propriedade: 67.8). Ela vem depois de
`avisoDoRebanho_` em `avisosDaTrava`.

### 67.4 A margem por arroba de uma venda passada (achados 4 e 10) — `EventService.parametrosArroba_`, `Custos.arrobasNaVenda`

A venda guarda no payload a arroba (kg) e o rendimento de carcaça padrão do dia do registro (`parametros_arroba: {arroba_kg,
rendimento_padrao_pct}`); a conferência da negociação, o equivalente da revisão e a margem por arroba (a lista, a ficha) usam estes,
nunca os de hoje (regra de tempo (b)(2)): mudar `arroba_kg` ou `rendimento_carcaca_padrao_pct` depois não muda a margem de venda
nenhuma, nem a de um mês fechado. A correção mantém os do original (`Correcao 'VENDA.parametros_arroba'`, COPIA, sem entrada de que
dependa). A venda gravada antes de guardar os parâmetros, com peso, fica sem a margem e com o motivo ("A venda foi registrada antes de o
sistema guardar a arroba e o rendimento usados nela: corrija a venda, sem mudar nada, para calcular a margem por arroba."); a correção
sem mudança grava os de hoje.

### 67.5 O período fechado pelo cadastro e pela importação (achados 5, 6, 8, 11 e 12) — `AuditService`

- **A categoria criada** (achados 6 e 8): o escopo da trava marca o domínio também na criação de categoria (a classificação automática
  pega os animais que cabem nas faixas dela, em toda data); `avisoDosParametros_` compara o patrimônio estimado de cada fim de mês fechado
  e pede o aviso. A categoria nova que não pega ninguém não pede.
- **O bloco do histórico** (achados 5 e 12; a premissa da rodada 3 era falsa): o registro anterior ao marco zero do bloco importado
  entra nos números do marco zero em diante — a pesagem é o peso vigente (o patrimônio pelo peso, também a vencida, que vale como o
  maior entre ela e o peso de referência), o parto e o nascimento fazem a vaca parida, a ocorrência e a sanidade mudam a categoria e as
  marcas —: o bloco com ele pede PERIODO_BLOQUEADO ("O bloco importado traz registros com data até o fechamento (o primeiro de
  20/12/2025 …"), salvo a transferência (`HISTORICO_SEM_NUMERO`: a posição no pasto desde o marco zero é a do rebanho inicial; a
  regra da rodada 3 continua para ela). A frase do aviso do desfazer cita a data do registro, não o marco zero ("O registro de
  20/12/2025 que este comando mexe …"); a conta continua do marco zero em diante.
- **A posse e a área do pasto** (achado 11): sem vigência (03a, 4.2), o custo por pasto de toda data as lê do cadastro de hoje (os totais
  por posse, o R$/ha). O `pasto.salvar` que muda a posse ou a área de um pasto com custeio de competência no período fechado (do marco
  zero ao fechamento) pede PERIODO_BLOQUEADO (`avisoDosPastos_`: "Mudar a posse do pasto Pasto 2 muda números do período financeiro
  fechado (até 30/06/2027): o custo por pasto de 06/2027 (próprios e arrendados), porque o cadastro do pasto não tem data de início.
  …"); a trava lê o domínio para isso. O nome e os outros campos não pedem. A decisão de manter a posse sem vigência (seção 65.7) fica: a
  vigência pela auditoria mudaria o desenho do cadastro (03a); o aviso protege o número fechado.
- **A justificativa** (achados 9, 11 e 13): o "Motivo da mudança" do pedido vale como a do aviso também no `pasto.salvar`.

### 67.6 As telas (achados 9, 13, 15 e 16) — `Settings`, `Pastures`, `Financial`, `Animals`, `Config`, `AuditService`

- A folha da categoria (nova e edição) e a de edição do pasto têm o campo "Motivo da mudança (obrigatório quando muda número de mês
  fechado)", que vai como a `justificativa` do pedido (fora dos campos do cadastro); o erro de `justificativa_aviso` cai nele
  (`Cadastro.envio`). Antes, a revisão de uma categoria com o mês fechado não se gravava pela tela.
- As frases do aviso do parâmetro e da categoria usam os nomes da tela: "Mudar o saldo inicial do caixa muda o saldo de caixa em
  31/01/2026, no período financeiro fechado (até 28/02/2026). Confirme com uma justificativa."; "Mudar a categoria Boi muda o patrimônio
  estimado em 31/01/2026, …" (`ROTULO_PARAMETRO_DO_FECHADO`, `categoriasMudadas_`). A descrição do parâmetro na tela diz "na tabela de
  preços" (`Config.descricaoNaTela_`; o dicionário 03a não muda).
- A margem sem valor mostra o motivo do servidor na lista de custos e na ficha ("— (Sem o peso do animal na venda, …)"); a nota do fluxo
  cita os cartões "A pagar vencido" e "A receber vencido"; a do fechamento lista o que mais pede a justificativa (os registros do
  rebanho, a importação, a correção do cadastro, o saldo inicial, os parâmetros do patrimônio, a categoria, a posse e a área do pasto).

### 67.7 O re-rateio datado antes do que ele substitui (achado 14, REFUTADO)

O desenho da cadeia (seção 57; `tests/financeiro.rateio.test.js`, "a correção da posição …": "um rateio datado antes do que vale,
registrado depois, passa a valer dali em diante (o último registrado); no mesmo dia vale o registrado por último"; CT-13 f, o re-rateio
do frete no mesmo dia) faz do re-rateio retroativo a decisão do dono de repartir de outro jeito desde a data dele: o rateio anterior
fica substituído (o histórico do detalhe o mostra assim) e não vale mais em data nenhuma, como se tivesse sido corrigido. Recusá-lo
quebraria o re-rateio no mesmo dia (CT-13 f) e o retroativo, que o desenho pede. O achado 13 da rodada 3 é outro caso: a correção que
leva um rateio para depois do re-rateio que já o substituiu deixa sem efeito o próprio rateio que se corrige (um engano, recusado).
Uma primeira versão do conserto (a recusa) foi escrita e desfeita: quebrava esses dois testes do desenho.

### 67.8 O teste aleatório — `tests/apoio-fuzz.js`, `tests/fase4.fuzz.regressoes.test.js`

- **O modelo pela regra nova**: `passagemDoTrechoModelo`, `repartirComSemModelo` e `naoAlocadoModelo` (a regra de 67.1) no custo por
  passagem em D (`custoPorPassagemModelo`), no custo de quem tem uma passagem só (`modeloCustosAte` e o modelo de hoje de `oraculoCustos`:
  só o alocado em D) e no custeio não alocado numa data (`oraculoNaoAlocadoNaData`). Na sequência fixada "rateio pelo valor digitado corrigido
  sem mudança …", a alocação do escolhido que morreu antes da data-base passa a ser não alocado (o servidor e o modelo de antes a
  davam à passagem encerrada).
- **O rateio desatualizado do modelo** (achados 2 e 3): `rateioDesatualizadoModelo` compara também os trechos gravados com os de hoje
  (`trechosModelo`); sem isso, a semente fixa 505 acusava o BASE_RATEIO certo do servidor (o DIRETO pelos dias num pasto, com os mesmos
  dias em outra passagem) como falso.
- **Sem a isenção** (achado 1): `oraculoPassagemEncerrada` confere também o animal com trecho fora das passagens e o comando que tira ou
  fecha uma passagem posterior (antes, os dois ficavam de fora — exatamente o caso do achado).
- **As passagens do fechado** (`retratoPassagensFechadas`, `PERIODO:PASSAGEM_SEM_AVISO`): antes e depois de todo registro, correção,
  estorno, bloco importado e desfazer aceito sem PERIODO_BLOQUEADO, as contas e a margem de quem saiu no fechado, pela api(), são as
  mesmas; o aviso pedido por elas não é à toa no `oraculoPeriodo`. Com a política IGNORA do PERIODO_BLOQUEADO, o comando é aceito sem
  pedir (a mudança é contada, não acusada; com BLOQUEIA, aceito é falha): a primeira versão do oráculo, sem a política, acusou as
  sementes 13400008 e 13400194 da leva (falso positivo do oráculo, não do sistema); o oráculo do cadastro (`PERIODO:CADASTRO_SEM_AVISO`)
  ganhou a mesma regra.
- **O retrato do fechado do cadastro** (`retratoDoFechado`, achados 10 e 11): também as passagens do fechado (com a margem) e o custo
  por pasto dos meses fechados (o custo de cada posse e o R$/ha dos pastos com custo; a contagem dos pastos de cada posse é do cadastro
  de hoje — o pasto novo ou desativado sem custo entra ou sai da lista —, e a primeira versão do retrato com ela acusou o pasto novo nas
  sementes fixas 11, 31, 262, 1111 e 4242: um falso positivo do oráculo). A bateria numérica depois do `config.salvar` não tira mais a margem e as
  arrobas da comparação (`foraPorDesenho`): elas não dependem mais do parâmetro de hoje.
- **As sequências fixadas** (achado 1): a volta tirada pelo estorno e pela correção para depois do período com o mês da venda fechado
  (o passo sem aceitar PERIODO_BLOQUEADO; a passagem vendida com os dias dela e o trecho da volta não alocado).
- **A leva da etapa** (o código final): **300 sementes novas × 100 passos** (13410000 a 13410299; 4 processos de 75): 19.319 aceitos,
  8.646 recusados, **0 falhas**. Uma leva anterior (13400000 em diante, 2 processos, interrompida depois de umas 90 sementes) acusou as
  sementes 13400008 e 13400194 (`PERIODO:PASSAGEM_SEM_AVISO` com a política IGNORA: falso positivo do oráculo, consertado acima; as duas
  passam com o oráculo final); a leva foi refeita com sementes novas e o oráculo final. Na leva final: as passagens encerradas no fechado
  iguais depois de 5.381 comandos (3.105 registros, 968 correções, 941 estornos, 229 desfazeres e 138 blocos importados) e mudadas com o
  aviso 394 vezes (8 com o aviso ignorado pela política); a passagem encerrada igual depois de um fato posterior a ela 5.219 vezes (35
  com uma passagem posterior tirada ou fechada pelo comando — o caso que antes ficava isento); o custo por passagem de quem saiu e voltou
  conferido com o modelo 3.004 vezes, pelos trechos gravados 317 (7 com o trecho sem passagem em D no não alocado); o não alocado numa
  data conferido 18.271 vezes; o rateio desatualizado conferido com o modelo 16.632 vezes (38 pelos mesmos dias em outras passagens);
  a composição gravada conferida 496 vezes (60 na correção que mantém a do original); o cadastro sem aviso com os números do fechado
  iguais 1.051 vezes (276 pelo `config.salvar`, 163 pelo `pasto.salvar`, 64 pelo `animal.editar`, 43 pelo `categoria.salvar`). As 46
  sementes fixas × 60 passos (no `npm test`): 1.773 aceitos, 782 recusados, 0 falhas.

## 68. Conserto da revisão da Fase 4, rodada 5 — `Config` (`valoresNoInstante` pelo trecho da trilha e pela ordem das operações, `normalizarParametrosArroba`, `formaParametrosArroba`, `parametrosArrobaNoInstante`), `Correcao` (`primeiroDaCadeia`, `VENDA.parametros_arroba` sem os parâmetros no original, `COMPRA.parametros_arroba`), `EventService` (`parametrosArroba_` da venda e da compra; a correção lê a AUDITORIA), `AuditService` (`conferirParametrosArroba_`, `retratoDosPastos_`, `avisoDosPastos_` pelo retrato, `numerosDoFechado_` com o custo por pasto e os grupos do patrimônio, `patrimonioMudou_`), `Patrimonio` (`retratoNaData`), `Conciliacao` (`partesPorDias` sem a composição com a parte sem passagem, limitada aos dias fora de toda passagem: `diasDasPassagens_`, `somarPeloMaiorResto_`; `diasPorPassagem`; `semRecontar` saiu), `Rateio` (`desatualizado` pelos dias de cada passagem), `Custos` (`sem_passagem` no item, `anteriores` sem ela, `sem_passagem` no bloco H e no custo do animal; `arrobasNaVenda` com `parametrosQuebrados`), `FinancialService` (`alocado_em`, o alocado de cada animal no detalhe), `Styles` (`td.num` sem quebra), `Financial`, `Animals`; `tests/revisao5.fase4.arroba.test.js`, `tests/revisao5.fase4.periodo.test.js`, `tests/revisao5.fase4.rateio.test.js`, `tests/ui/revisao5.fase4.test.js`, `tests/apoio-fuzz.js` (`escolherLegado`, `apagarComposicao`, `partesLegadoModelo`, `animaisDoLegado`, `oraculoArrobaMexida` com a aba CONFIGURACOES mexida), `tests/correcao.contrato.test.js`, `tests/revisao4.fase4.rateio.test.js`

17 achados (3 altos — o mesmo, de três lentes —, 12 médios e 2 baixos; pares iguais de lentes diferentes: 1, 2 e 3; 4, 7 e 10; 5 e 11;
8 e 15): 17 CORRIGIDOS. Cada um tem o teste do caminho, escrito antes do conserto e conferido falhando numa cópia do código de antes (o
`HEAD` `9d658f0`, com os testes novos: os 15 testes de Node falham todos, também o do defeito que o teste aleatório achou com os oráculos
novos — a cria de mãe conhecida no período fechado, seção 68.7 —; os 3 de navegador também). Na retomada da etapa, dois testes do limite
do conserto do achado 9 (seção 68.4) entraram em `tests/revisao5.fase4.rateio.test.js`: o primeiro falha no código da etapa antes da
retomada (a transferência lançada depois do rateio antigo punha no não alocado o custo do animal que estava no rebanho); o segundo guarda
a repartição dos dias que faltam (falha com eles repartidos pelos dias achados: a passagem vendida receberia dias da passagem da volta).
Também na retomada: `npm test` com o código da etapa falhava num teste da rodada 4 cuja expectativa era o defeito do achado 9 (seção
68.4, a expectativa mudada de propósito). Por fim, com o código final, a conferência foi refeita numa cópia nova do `9d658f0` com os
testes da rodada: os 17 de Node (6 da arroba, 4 do período e 7 do rateio) e os 3 de navegador falham todos ali e passam aqui. O teste "com
junho fechado, o mesmo estorno da volta (rateio sem a composição)" ficou mais estrito: aceitava os dois desfechos (o estorno sem o aviso,
ou o aviso e depois o estorno com ele) e agora exige o estorno sem o aviso, com a venda de junho nos 9 dias antes e depois (no código de
antes ele falha pelo PERIODO_BLOQUEADO do defeito: "o custo e o resultado de A1, que saiu do rebanho em 10/06/2027"). Na retomada final
(08/12/2026), os 17 de Node e os 3 de navegador foram conferidos de novo (falham numa cópia do `9d658f0` com os testes da rodada e passam
no código final), os roteiros dos revisores rodados contra o código final (a arroba mexida acusada e a correção recusada; a posse, a
categoria e a transferência com PERIODO_BLOQUEADO) e um resto dos achados 1 a 3 consertado: a margem com a arroba guardada fora da forma
ainda dava a frase da venda antiga ou "sem o peso" (seção 68.1), com o teste do caminho escrito antes (o 18º de Node, "a frase da
margem", em `tests/revisao5.fase4.arroba.test.js`; falha no código de antes do conserto) e a sonda da arroba mexida no teste aleatório
(seção 68.7). Na última retomada (08/12/2026), os roteiros dos revisores rodados de novo contra o código final acharam um resto do
achado 16: o roteiro do revisor (a compra e a mudança da arroba no mesmo instante do relógio parado dos testes) ainda pedia o
VALOR_DIVERGENTE, porque o mesmo instante aceitava o valor de antes e o de depois e a correção usava o último; e, lendo a regra, um falso
achado dos achados 1 a 3: a arroba mexida à mão na aba CONFIGURACOES (fora da trilha) fazia a verificação acusar a venda certa e a trava
recusar a correção dela. Os dois foram consertados em `Config.valoresNoInstante` (seção 68.1, "O valor"), com os testes do caminho escritos
antes (o "mesmo instante" de `tests/revisao5.fase4.arroba.test.js` ficou mais estrito, e entraram "o roteiro do revisor" do achado 16 e
"o parâmetro mexido à mão em CONFIGURACOES": falham no código de antes do conserto e passam no final) e a sonda da aba CONFIGURACOES
mexida no teste aleatório (seção 68.7). Os 20 testes de Node da rodada (9 da arroba, 4 do período e 7 do rateio) falham todos numa cópia
do `9d658f0` e passam no código final. Nenhuma rota nova (78), nenhum
tipo de evento, coluna nem campo de payload novo. Um valor novo na tabela B (`COMPRA.parametros_arroba`, COPIA: 34 valores, 20 COPIA,
8 DERIVADO e 6 REGRA). Dois campos novos de resposta: `alocado_em` (a lista e o lançamento de `financeiro.lancamentos` e
`financeiro.lancamento`) e, no detalhe, `alocado_em_d` e `nao_alocado` de cada alocação; `sem_passagem` no item de alocação do animal e
`{n, valor}` no bloco H e em `financeiro.custosAnimal` com `animal_id`.

### 68.1 A arroba guardada na venda, conferida pela integridade e pela trava (achados 1, 2 e 3, ALTO) — `AuditService.conferirParametrosArroba_`

`VENDA.parametros_arroba` (o fato congelado da seção 67.4) entra na checagem COPIAS (a mesma função da trava, `conferirDominio_`), como
fonte quebrada lida pela correção (`lidaPelaCorrecao`: a trava recusa a correção que copiaria o valor mexido para o substituto, seção 54):

- **A chave fora da venda**: "guarda a arroba e o rendimento padrão, que só a venda guarda (mexido à mão)".
- **A forma**: a arroba é um número maior que 0; o rendimento padrão é vazio ou fica entre 0 e 100 (exclusivos) — a regra única
  `Config.formaParametrosArroba`, a mesma da conferência e da leitura da margem. Senão, "guarda, no lugar da arroba e do rendimento padrão
  do dia, um valor que não é a arroba e o rendimento padrão (…; mexido à mão)".
- **A margem com a forma errada** (o resto dos achados 1 a 3, consertado na retomada final da etapa): `Custos.arrobasNaVenda` separa a
  chave ausente (a venda antiga: `semParametros`, a frase "A venda foi registrada antes de o sistema guardar a arroba…") da chave guardada
  fora da forma (`parametrosQuebrados`): a margem do animal com o peso na venda fica sem valor com "A arroba e o rendimento padrão
  guardados nesta venda foram mexidos à mão na planilha, e a margem por arroba não é calculada. A verificação da integridade, em
  Configurações, mostra o que consertar." — na lista, na ficha e no custo do animal. Antes, a arroba em texto ou negativa dava a frase da
  venda antiga (que manda corrigir a venda sem mudar nada: a trava recusaria) e o rendimento 0 de uma venda por kg vivo dava "Sem o peso do
  animal na venda" com o peso de 450 kg. Sem o peso na linha, "sem o peso" continua o motivo, com a arroba boa ou não.
- **O valor**: com a AUDITORIA lida (a verificação inteira; a correção, que passou a lê-la), os parâmetros guardados são os de
  CONFIGURACOES no instante do registro do primeiro da cadeia de correções (`Correcao.primeiroDaCadeia`, pelas linhas cruas), pela trilha
  da AUDITORIA (`Config.parametrosArrobaNoInstante(repo, instante, opId)`, com o `created_at` e o `op_id` do primeiro da cadeia). A regra
  (`Config.valoresNoInstante`) é a do trecho da trilha em que o instante cai, entre a última mudança antes dele e a primeira depois: o valor
  é o que a mudança de antes deixou (sem ela, o padrão do código, a semente) e o que a de depois encontrou (`valor_anterior`; a linha
  criada vale o padrão; sem mudança depois, o valor de hoje da aba). Na trilha íntegra os dois são o mesmo. Diferentes, a aba foi mexida à
  mão nesse trecho, fora da trilha e sem data, e valem os dois: a venda de antes da edição guarda o da trilha, a de depois, o da aba
  (antes, só o de depois valia, e a verificação acusava a venda certa — o falso achado consertado na última retomada da etapa). Uma
  mudança no MESMO instante do registro (o relógio parado dos testes, ou o mesmo milissegundo) é ordenada pela ordem das operações: a do
  registro e a de cada linha da trilha na ordem de OPERACOES na planilha (os comandos passam um a um pela trava, e cada um anexa a sua
  linha ao começar; OPERACOES é lida por todo comando). A mudança de uma operação posterior à do registro é "depois" e não vale para ele
  (antes, o mesmo instante aceitava o valor de antes e o de depois, e a correção usava o de depois — o resto do achado 16). Sem essa ordem
  (uma das operações fora de OPERACOES), valem o de antes, os do meio e o de depois. Fora disso: "guarda a arroba de 30 kg e o rendimento
  padrão de 50%, e os parâmetros no dia do registro (20/11/2027) eram 15 kg e 50% (mexido à mão)". Sem a trilha (a trava de um comando
  que não lê a AUDITORIA), o substituto confere com o registro que ele corrige.
- **A falta da chave** é a venda gravada antes da rodada 4: não é achado (a margem fica sem valor, com o motivo, e a correção sem mudança
  grava os parâmetros do instante do registro: 68.2). A chave apagada à mão de uma venda nova cai no mesmo caso: nenhum número sai errado.
- **O custo**: `evento.corrigir` (e `evento.simular` da correção) lê a AUDITORIA, também para a trava; o registro novo não precisa (os
  parâmetros dele são os de hoje).

### 68.2 A venda antiga e a compra por arroba, pelos parâmetros do instante do registro (achados 14 e 16) — `Correcao`, `EventService.parametrosArroba_`

- **A venda gravada antes de guardar os parâmetros** (achado 14), corrigida sem mudança como a tela manda: `Correcao 'VENDA.parametros_arroba'`
  dá os do original; sem eles, os de CONFIGURACOES no instante do registro do primeiro da cadeia, pela AUDITORIA (o último dos possíveis:
  o que valia logo depois do instante) — nunca os de hoje. A margem de junho fechado com a arroba mudada em julho fica a do dia da venda.
- **A compra por arroba** (achado 16): a conferência da negociação da correção usa a arroba do instante do registro da compra
  (`Correcao 'COMPRA.parametros_arroba'`, COPIA, pela AUDITORIA); a compra não guarda os parâmetros (nada os lê depois: o payload da compra
  continua o do 03b, seção 15.1). A correção só da nota fiscal depois de a arroba mudar não pede mais VALOR_DIVERGENTE com uma conta falsa,
  também com a mudança no mesmo instante do registro, feita pelo comando seguinte (o roteiro do revisor, no relógio parado dos testes: a
  ordem das operações decide, seção 68.1); a compra nova confere com a arroba de hoje.
- `Config.normalizarParametrosArroba` é a regra única da gravação e da conferência (a arroba sem valor válido vale 15 kg; o rendimento
  fora de 0 a 100 fica vazio).

### 68.3 Os números do período fechado como a tela os mostra (achados 4, 5, 6, 7, 10 e 11) — `AuditService`, `Patrimonio.retratoNaData`

RN-082 estendida: o retrato do período fechado que a trava compara passou a ter tudo o que as telas mostram do custo por pasto e do
patrimônio, não só os totais:

- **O custo por pasto** (`retratoDosPastos_`, por `Custos.listaPastos`): de cada posse, o custo, os animais-dia e o R$ por animal-dia; de
  cada pasto com custo ou animal no período, a posse, o custo, os animais-dia e o R$/ha (com custo). A contagem dos pastos de cada posse
  fica de fora (é do cadastro de hoje: seções 58.6 e 67.8), e o R$/ha sem custo também (a área conhecida só troca o "—" por R$ 0,00).
- **A posse e a área do pasto** (achados 4, 7 e 10): `avisoDosPastos_` compara esse retrato de cada mês do marco zero ao fechamento, antes e
  depois do `pasto.salvar` que muda uma delas; diferindo, pede PERIODO_BLOQUEADO com o primeiro mês que muda ("Mudar a posse do pasto Pasto B
  muda números do período financeiro fechado (até 30/06/2027): o custo por pasto de 05/2027 (próprios e arrendados), …"). Antes, só o
  pasto com custeio no fechado pedia: o pasto sem custeio, com bois, passava os animais-dia de próprios para arrendados sem o aviso. A posse
  do pasto sem custo nem animal no fechado e a área do pasto sem custeio não pedem.
- **O patrimônio por categoria e por pasto** (achados 5 e 11): `Patrimonio.retratoNaData` dá, em cada fim de mês fechado, o total (o valor,
  as cabeças e as valoradas) e os grupos por categoria e por pasto (a chave, as cabeças, as valoradas e o valor — 07, seção 7: "a mesma
  soma, agrupada pelo atributo do animal em D"); `avisoDosParametros_` e `avisoDoRebanho_` os comparam (`patrimonioMudou_`: "o patrimônio
  estimado por categoria em 31/01/2026"). Com o preço geral, a categoria nova que reclassifica o boi pede o aviso, embora o total fique.
- **O registro retroativo no mês fechado** (achado 6): `numerosDoFechado_` tem também o custo por pasto de cada mês inteiro (a
  transferência do meio do mês muda os animais-dia de cada pasto) e os grupos do patrimônio no fim dele; a transferência de 15/06 com
  junho fechado pede o aviso ("… o custo por pasto de 06/2027 (os animais-dia e o custo por animal-dia de cada pasto)"); a de julho
  (aberto), não. A premissa de `HISTORICO_SEM_NUMERO` continua só para o registro anterior ao marco zero (seção 67.5).

### 68.4 A parte de uma alocação sem passagem em D, nas telas e no rateio antigo (achados 8, 9 e 15) — `Custos`, `FinancialService`, `Conciliacao`

- **A ficha e o custo do animal** (achados 8 e 15): o item de alocação traz `sem_passagem` (a parte que em D não está em passagem nenhuma do
  animal — os dias depois de uma saída sem volta, a alocação de um dia fora da passagem, o animal sem passagem até D: custeio não alocado de
  D, seção 67.1), com `passagem_atual` false; `anteriores` (`lancamentos_anteriores` no bloco H) conta só as de uma passagem anterior; o bloco
  H e `financeiro.custosAnimal` com `animal_id` trazem `sem_passagem: {n, valor}`. A ficha mostra "R$ 178,54 (sem alocar)" na linha e a
  nota "R$ 178,54 de um rateio ficam sem alocar: são de dias em que o animal não estava no rebanho. Ficam fora das contas dele e entram no
  custeio não alocado do Financeiro."; a frase das passagens anteriores só aparece com elas.
- **O detalhe do lançamento** (achado 8): cada alocação traz `alocado_em_d` (a parte dela alocada hoje, por `Conciliacao.alocadasEm`, a
  regra das três visões) e `nao_alocado`; a soma de `alocado_em_d` é o `alocado` do lançamento e a de `nao_alocado` mais o que nenhum animal
  recebeu é o `nao_alocado`. A tabela "Valor por animal" ganha a coluna "Sem alocar (fora do rebanho)" quando há essa parte; desde a
  rodada 6 (seção 70.3), a coluna do valor de cada animal é o `alocado_em_d` ("No custo do animal em <data>", que soma o "Distribuído"), e
  o gravado pelo rateio fica ao lado ("Pelo rateio") quando há a parte fora do rebanho.
- **O rateio por dias sem a composição** (achado 9; gravado antes da rodada 3, ou com a composição apagada à mão, que a integridade aceita):
  os dias recontados em D (a regra da rodada 2) repartem a alocação entre as passagens, e os dias da base gravada que faltam nessa conta
  (a volta estornada: os dias depois da saída que em D não estão em passagem nenhuma) ficam sem passagem, como na composição. Com uma
  passagem só e nada faltando, a alocação inteira vai para ela (como antes). O alocado em D das três visões (`alocadasEm`) segue a mesma
  regra (o atalho `semRecontar`, que punha o rateio antigo inteiro numa passagem, saiu).
- **O limite da parte sem passagem do rateio antigo** (o conserto do achado 9 conferido na retomada da etapa): sem a composição não se
  sabe em que dias estava a base. Os dias que faltam na recontagem ficam sem passagem só até o número de dias do período fora de toda
  passagem do animal em D (`diasDasPassagens_`); o resto deles cai dentro de uma passagem (o animal em outro pasto, ou em outra categoria,
  por um fato lançado depois do rateio, que o deixa desatualizado com o BASE_RATEIO) e continua das passagens, repartido pelos dias do
  período em que cada uma tem o animal fora do escopo (`somarPeloMaiorResto_`, pelo maior resto). Antes, a transferência para outro pasto
  lançada depois do rateio antigo punha no não alocado o custo do animal que estava no rebanho o mês inteiro (11 dias de 30: R$ 110,00
  de R$ 300,00), e a regra pelos dias achados daria à passagem vendida dias da passagem da volta. Com as duas causas juntas (a volta
  estornada e a transferência dentro de uma passagem), a conta é uma estimativa: a composição (seção 66) é o que a resolve.
- **Expectativa mudada de propósito** (`tests/revisao4.fase4.rateio.test.js`, "achado 1, a trava"): o estorno da volta sob o rateio antigo
  pedia PERIODO_BLOQUEADO porque punha na passagem vendida (junho, fechado) os 12 dias depois da saída (R$ 312,44, o defeito do achado 9);
  agora esses dias ficam sem passagem, a passagem vendida continua com os 9 dias dela (R$ 133,90), nenhum número de junho muda e o estorno
  de julho é aceito sem o aviso; o teste confere o valor da passagem vendida e o não alocado do Pasto B (R$ 178,54).

### 68.5 A data do alocado e os trechos da mesma passagem (achados 12 e 17) — `FinancialService`, `Rateio.desatualizado`

- **A data do alocado** (achado 12): `financeiro.lancamentos` devolve `alocado_em` (o "até" do filtro, ou hoje) e cada item também; o
  detalhe, o de hoje. A coluna da lista diz "Sem alocar aos animais em 30/06/2027"; o detalhe, "Distribuído em 05/08/2027" e "Sem alocar em
  05/08/2027". A regra de 67.1 (a lista conta em `ate`) fica; a tela passou a dizer a data. Expectativa mudada de propósito:
  `tests/ui/fase4.rateio.test.js` ("Distribuído em 13/11/2026 … Sem alocar em 13/11/2026" no detalhe do lançamento rateado).
- **Os trechos da mesma passagem** (achado 17): a comparação da composição gravada com a de hoje (seção 67.2) é pelos dias de cada passagem
  do animal hoje (`Conciliacao.diasPorPassagem`: a passagem de cada trecho pela regra de `partesPorDias`), não pelos trechos crus. A saída e
  a volta ao pasto corrigidas pelo mesmo número de dias dentro da mesma passagem pela fazenda não acendem mais o RATEIO_DESATUALIZADO nem o
  BASE_RATEIO (o rateio refeito daria os mesmos valores); os dias passados de uma passagem para outra continuam acendendo. A composição
  mexida à mão dentro da mesma passagem, com a mesma soma, também não acende: não muda número nenhum.

### 68.6 A tela a 1280 px (achado 13) — `Styles`, `tests/ui/revisao5.fase4.test.js`

`.tabela td.num` não quebra a linha (`white-space: nowrap; overflow-wrap: normal`): o valor em dinheiro nunca parte no meio nem separa o
sinal do valor; sem largura, a tabela rola dentro da caixa dela (`.tabela-rolagem`), a página não. O teste de navegador mede, a 1280 px na
base de demonstração, cada célula de dinheiro das telas do Financeiro (lançamentos, títulos, fluxo, resultado, custo por pasto, fechamento,
patrimônio e, desde a rodada 6, o custo por animal) e exige uma linha só, sem rolagem horizontal da página. O motivo do "—" de uma célula
numérica (a frase do servidor) quebra em linhas embaixo do traço (`UI.semValor`, seção 70.6).

### 68.7 O que o teste aleatório achou com os oráculos novos — `AuditService.primeiroDiaDoComando_`, `tests/apoio-fuzz.js`

- **A cria de mãe conhecida no período fechado** (semente 13520240, `PERIODO:PASTOS_SEM_AVISO`; o mesmo no código de antes da rodada): a
  fêmea é parida em D com a cria nascida até D, e a cria sem data de nascimento conta em toda data (05, seção 4.9; seção 46). A entrada de
  junho de um bezerro com a mãe e sem o nascimento reclassificava a mãe em janeiro fechado (de novilha para vaca: o patrimônio por
  categoria, e o total com o preço por categoria) sem o aviso, porque o registro é de junho. `primeiroDiaDoComando_` passou a contar,
  além dos registros, a cria de mãe conhecida que o comando cadastra (pela linha nova ou pela projeção do registro que ele grava), cuja mãe
  ou nascimento ele muda, ou que deixa de valer (o estorno, a correção, o desfazer): o dia é o nascimento dela (sem ele, o marco zero), e a
  comparação de `avisoDoRebanho_` decide ("A cria de mãe conhecida que este comando cadastra, corrige ou tira do rebanho (com ela, a mãe
  conta como parida desde 01/01/2026) muda números do período financeiro fechado (até 31/01/2026): o patrimônio estimado por categoria em
  31/01/2026. …"). A cria do bloco importado pede o aviso no bloco (como o registro do bloco); a conclusão não pede. O teste do caminho
  está em `tests/revisao5.fase4.periodo.test.js` (a entrada e o estorno dela).
- **A recusa esperada com a política BLOQUEIA** (semente 13510151, `RECUSA_ESPERADA:CODIGO`; falso positivo do oráculo, o mesmo desfecho no
  código de antes): o estorno da entrada de um animal com custo de rateio num mês fechado com a política BLOQUEIA do período fechado é
  recusado pelo bloqueio (VALIDATION PERIODO_BLOQUEADO) antes da conferência dos dependentes; com a política AVISA, vem a recusa esperada
  (REFERENCIA_RATEIO, EVENTO_DEPENDENTE). `oraculoRecusaEsperada` aceita a recusa pelo bloqueio da política de um aviso do comando.
- **Os oráculos novos**: `oraculoParametrosArroba` (a venda registrada, pelo formulário ou pela importação, guarda os parâmetros de
  agora; a correção, os do primeiro registro da cadeia, pelo modelo); `retratoPastosDoFechado` (o custo por pasto do marco zero ao
  fechamento — de cada posse e de cada pasto, os animais-dia, o custo e o R$ por animal-dia — e o patrimônio por categoria e por pasto no
  fechamento, pela api()) antes e depois de todo registro, correção, estorno, bloco importado e desfazer aceito sem o aviso
  (`PERIODO:PASTOS_SEM_AVISO`; com a política IGNORA, contado) e no retrato do fechado do cadastro (`PERIODO:CADASTRO_SEM_AVISO`); no
  `oraculoPeriodo`, a posse e a área do pasto e a cria de mãe conhecida justificam o aviso; o rateio desatualizado do modelo pelos dias de
  cada passagem.
- **A arroba mexida à mão** (achados 1 a 3, nas retomadas finais; `oraculoArrobaMexida`): logo depois de toda venda que passa a valer no
  passo (o registro ou a conclusão da importação), a sonda muda na planilha o `parametros_arroba` dela — o valor (a arroba dobrada) ou a
  forma (a arroba em texto, o rendimento 0), pela soma dos códigos do `event_id` —, confere que a verificação acusa a venda (COPIAS, ERRO;
  `ARROBA:MEXIDA_SEM_ACHADO`) e que, com a forma errada, a margem por arroba do animal vendido com o peso na venda fica sem valor com o
  motivo da edição à mão (`ARROBA:MEXIDA_MARGEM`), e devolve a célula (a verificação de novo sem o achado: `ARROBA:MEXIDA_VOLTOU`). Na
  metade das vendas (pela paridade da mesma soma), muda também a arroba da aba CONFIGURACOES à mão, fora da trilha (mais 1 kg), e confere
  que nenhuma venda é acusada (`ARROBA:CONFIG_MEXIDA`), devolvendo a célula. Conferidas contra o código de antes de cada conserto: a sonda
  da venda falha no `9d658f0` (as 6 sementes de 13569000 a 13569005: 5 com `ARROBA:MEXIDA_SEM_ACHADO`; a 13569001, antes, com o
  `PERIODO:PASTOS_SEM_AVISO` da transferência retroativa do achado 6) e sem o conserto da frase da margem
  (`ARROBA:MEXIDA_MARGEM`, semente 13569003); a da aba CONFIGURACOES falha no código de antes do conserto do trecho da trilha (4 das
  mesmas 6 sementes, `ARROBA:CONFIG_MEXIDA`: "… eram 16 kg e 50% (mexido à mão)" para a venda certa de 15 kg) e passa no final.
- **O rateio antigo no gerador** (achado 9, na retomada): num gerador à parte (`r7`, a semente com outra máscara: as sequências das
  sementes anteriores não mudam), logo depois de um rateio por dias aceito (o registro ou a correção; fora o escopo CATEGORIA, cuja conta
  o modelo não sabe), em 30% das vezes a composição sai do payload na planilha (`apagarComposicao`, a edição à mão que a integridade
  aceita), como a base implantada antes da rodada 3 a guardaria; a marca `legado` fica no comando, para a repetição e o encolhimento. Daí
  em diante o modelo das linhas cruas confere o rateio antigo pela regra dele (`partesLegadoModelo`: os dias contados como em D, cada
  estada na passagem em que começou; os que faltam fora de toda passagem em D no não alocado de D, até os dias do período fora das
  passagens; o resto pelas passagens, pelos dias de cada uma com o animal fora do escopo, pelo maior resto) no custo por animal e por
  passagem (`CUSTOS:MODELO`), no não alocado em D e no custo por passagem numa data passada; a propriedade da passagem encerrada igual
  depois de um fato posterior deixa de fora o animal com alocação de rateio antigo (os dias dele contam como em D: o modelo o confere).
  Conferido contra o código sem o conserto do achado 9 (a parte sem passagem zerada), com o `apoio-fuzz.js` final: falha na semente
  13540001 (passo 33, `CUSTOS:MODELO`: o servidor dava à passagem do animal vendido R$ 90,33 de custeio, na classe "outros", dos dias
  em que ele não estava em passagem nenhuma, e o modelo, zero) em 8 sementes × 100 passos.
- **A leva final da etapa** (o código final, depois das retomadas de 08/12/2026: a frase da margem, a ordem das operações e o trecho da
  trilha, e as duas sondas da arroba mexida): **300 sementes novas × 100 passos** (13590000 a 13590299; 4 processos de 75, 58 min):
  19.179 aceitos, 8.736 recusados, **0 falhas**. Nela: a arroba guardada conferida em 439 vendas registradas e 98 correções de venda (os
  do primeiro registro); a venda mexida à mão 438 vezes (169 no valor, 150 em texto, 119 no rendimento; a margem conferida 17 vezes) e a
  aba CONFIGURACOES mexida à mão 222 vezes, sem achado na venda certa; o retrato dos pastos e dos grupos do patrimônio do fechado tirado
  18.006 vezes, iguais depois de 5.039 comandos aceitos sem o aviso (2.792 registros, 1.022 correções, 881 estornos, 198 desfazeres e
  146 blocos) e mudados com o aviso 831 vezes (31 com o aviso ignorado pela política); o cadastro sem aviso com os números do fechado
  iguais 1.083 vezes (301 pelo `config.salvar`, 152 pelo `pasto.salvar`, 61 pelo `animal.editar`, 21 pelo `categoria.salvar`); o rateio
  desatualizado conferido com o modelo 17.254 vezes (69 pelos mesmos dias em outras passagens); o rateio antigo (a composição apagada)
  174 vezes, com 441 conferências dos dias fora de toda passagem no não alocado e 14 dos dias que faltam dentro das passagens; a passagem
  encerrada igual depois de um fato posterior 3.945 vezes (804 delas fora, com rateio sem a composição).
- **A suíte com o código final** (08/12/2026): `npm test` 1.123 testes, 1.123 aprovados, 0 falhas (as 46 sementes fixas × 60 passos: 1.773
  aceitos, 782 recusados, 0 falhas); `npm run ui:check` com a estática verde (página inicial montada com 371 KB de 450 KB) e 266 testes de
  navegador, 266 aprovados, 0 falhas.
- **A leva anterior** (o código antes das retomadas de 08/12/2026): **300 sementes novas × 100 passos** (13530000 a 13530299; 4 processos
  de 75): 19.058 aceitos, 8.978 recusados, **0 falhas**. Duas levas anteriores foram interrompidas e refeitas com sementes novas depois de cada conserto: a de
  13510000 (a semente 13510151, falso positivo do oráculo da recusa esperada) e a de 13520000 (a semente 13520240, o defeito da cria de mãe
  conhecida); as duas sementes passam com o código final. Nessa leva: o retrato dos pastos e dos grupos do patrimônio do fechado
  tirado 18.837 vezes; iguais depois de 5.302 comandos de registro, correção, estorno, bloco e desfazer aceitos sem o aviso (3.015
  registros, 993 correções, 920 estornos, 221 desfazeres e 153 blocos) e mudados com o aviso 862 vezes (39 com o aviso ignorado pela
  política); o cadastro sem aviso com os números do fechado iguais 1.083 vezes (298 pelo `config.salvar`, 153 pelo `pasto.salvar`, 50 pelo
  `animal.editar`, 25 pelo `categoria.salvar`); a arroba guardada conferida em 417 vendas registradas e 89 correções de venda (os do
  primeiro registro); o rateio desatualizado conferido com o modelo 17.299 vezes (31 pelos mesmos dias em outras passagens); a passagem
  encerrada igual depois de um fato posterior 5.259 vezes; a recusa esperada precedida pelo bloqueio da política 1 vez.


## 69. Plataforma — cota da Google Sheets API (60 leituras e 60 gravações por minuto por usuário) — `Database` (porta `cota`: `recusaDeCota`, `ehCota`, `iniciarExecucao`, `cotaDaExecucao`, `pausa`, `COTA`, `MSG_COTA`; a estrutura guardada por porta, `antecipar`, `esquecerEstrutura`, `lerIntervalos_`; a recusa de cota em `conferirPosicoes`, `escolherPrimitiva` e no diagnóstico; `diagnosticoCoercao`), `UnitOfWork` (`abrirSobLock_` com `antecipar`, `anexar_` com `adiar`, `conferirAdiadas_`, `descarregarErros` com o motivo no log), `Api` (`contexto`: QUOTA × CONFIG; `comoCota_`, `planilhaSumiu_`, `registrarFalha_` com a causa e a recuperação), `Validation` (o código `QUOTA`), `Schema` (`CODIGO_ERRO`), `Code` (o perfil da cota em cada ponto de entrada), `FileService` (o Drive pela porta `cota`), `Maintenance` (`esquecerEstrutura` depois da aba padrão), `EventService` (`reentrada_`: a correção da volta do animal HISTORICO, achada pela leva; 69.11), `TestRunner` (o ritmo, a nova tentativa fora do lock, a pausa `COTA`, o cenário refeito numa base nova, `TEST_PAUSA_MS`, `t.tabela` e `t.vigentes`, `t.tentativas`), `JavaScript` (`ESPERAS_COTA`, `textoEspera`), `Components`, `Reproduction`, `Weights`, `appsscript.json` (`executionApi`), `scripts/push-gas.js` (`checkManifest`), `scripts/medir-trava.js`, `.gitignore`; `tests/harness.js` (o medidor de requisições e a cota simulada), `tests/fakes/planilha.js`, `tests/fakes/drive.js`, `tests/cota.test.js`, `tests/cota.orcamento.test.js`, `tests/apoio-fuzz.js` (`ORCAMENTO_COTA`, `oraculoCota`), `tests/apoio-sistema.js` (`ateOFim`), `tests/fixtures/coercao.json`, `tests/harness.test.js`, `tests/static.test.js`, `tests/validation.test.js`, `tests/schema.test.js`, `tests/acceptance.test.js`, `tests/integrity.fase2.test.js`, `tests/ui/interface.test.js`, `tests/ui/revisao5.fase4.test.js`, `tests/fase4.fuzz.regressoes.test.js`, `tests/database.test.js`

O achado da implantação (`docs/implantacao/resultados/2026-12-06_notas-da-sessao-local.md`): o `INTERNAL` da base de demonstração na conta
real era a cota da Sheets API. O limite que vale é "Read requests per minute per user" = **60** (e 60 gravações), numa janela móvel de
cerca de 60 s; o console não aceita valor maior que 60 nessa linha, e o limite do projeto é 300 por minuto. O excesso volta com HTTP 429
"Quota exceeded for quota metric 'Read requests' and limit 'Read requests per minute per user'" (`12-fatos-de-plataforma.md`, F-14). Na
conta real, o plano DEMO levou 88 chamadas, com 84 falhas, e cada comando novo gastava de 8 a 13 leituras (5 a 7 comandos por minuto).
Esta seção mede, corta, espera e explica. As sugestões (a) a (g) das notas viraram, na ordem, as seções 69.3, 69.4, 69.2, 69.10, 69.4,
69.5 e 69.6; as diferenças do roteiro (1 a 8), a seção 69.10. Nenhuma rota nova (78), nenhum tipo de evento, coluna nem campo de payload
novo. Um código de erro novo (`QUOTA`: dez códigos). Uma chave nova no manifesto (`executionApi`).

### 69.1 O medidor de requisições e o orçamento por comando, com folga zero

**O medidor** (`tests/harness.js`, `gas.requisicoes`). Toda chamada aos serviços avançados Sheets e Drive, e à rota REST do Drive pelo
`UrlFetchApp`, passa por um ponto único do harness ANTES de qualquer efeito, com o serviço, o método e o tipo (leitura ou gravação).
Leituras da Sheets API: `spreadsheets.get` e `values.batchGet`/`values.get`; gravações: `spreadsheets.batchUpdate`, `values.update`,
`values.append` e `values.batchUpdate`. O Drive vem à parte (a cota dele é outra) e o `SpreadsheetApp` não entra (não gasta a cota da
Sheets API). `medir(fn)` devolve `{leituras, gravacoes, drive: {leituras, gravacoes}, porMetodo, valor}` só do que `fn` fez.

**O orçamento** (`tests/cota.orcamento.test.js`) roda um cenário pela função pública `api()` (e `setup()`) e compara cada passo com a
tabela abaixo com folga ZERO: subir falha (requisição a mais contra o limite de 60), descer também falha (o ganho fica travado e o
número é abaixado junto). Mudou de propósito? Atualize o teste e esta tabela, com o porquê. Leituras da Sheets API, antes × depois
(gravações iguais nas duas medições; o Drive, 7 leituras no `setup`, no `sistema.bootstrap`, no `alerta.listar` e no `sistema.estado`,
não mudou):

| Passo | Leituras antes | Leituras depois | Gravações |
|---|---|---|---|
| `setup` | 27 | 19 | 10 |
| `propriedade.salvar` | 11 | 3 | 6 |
| `parceiro.salvar` | 10 | 3 | 5 |
| `pasto.salvar` e `config.salvar` | 11 | 3 | 5 |
| `evento.registrar` (entrada inicial, transferência, lançamento financeiro) e `evento.corrigir` | 9 | 3 | 4 |
| `evento.estornar` | 8 | 3 | 4 |
| `parcela.baixar` | 11 | 3 | 5 |
| Comando repetido (duplicado), recusado (VALIDATION, CONFLICT…) ou consulta | até 2 | até 2 | 0 |
| `sistema.estado` | 1 | 1 | 0 |

Na base de demonstração inteira (o plano DEMO, medido no harness), **6.083 → 2.349 leituras** (a conta real anotou 6.077 antes) e 2.515
gravações nas duas. Pela medição do plano DEMO por rota, todo comando novo ficou em 3 leituras (antes de 8 a 13: `produto.salvar` 12,
`parcela.desdobrar` 13); `sistema.integridade`, de 5 para 3.

**De onde vêm as 3 leituras de um comando novo** (rastreadas no fake): a estrutura da planilha (`spreadsheets.get`, que também dá o fuso
do "hoje"), a carga das abas sob o lock (um `batchGet` com as abas do comando, as da trava e das projeções e os cabeçalhos de AUDITORIA e
ERROS_LOG) e a conferência da linha anexada na fase A (`'OPERACOES'!A4:A4`, a célula de commit que a fase B grava pelo índice). Uma
consulta, um duplicado ou uma recusa: a estrutura e a carga (2). Gravações: as fases A, B e C (4 a 6).

**Quanto cabe por minuto** (60 leituras e 60 gravações por usuário): **20 comandos novos por minuto pelas leituras** (antes 5 a 7), e 10
a 15 pelas gravações (4 a 6 cada) — agora é a gravação que limita; 30 consultas por minuto; com uma consulta de atualização da tela
depois de cada comando (2 leituras), cerca de 12 ciclos por minuto pelas leituras e 10 a 15 pelas gravações. O uso em sequência rápida
(o modo curral), que na conta real batia no limite em ~20 s (~184 leituras por minuto), passa a caber no ritmo de um comando a cada 4 a
6 s.

O teste aleatório conta as requisições de todo envio (`tests/apoio-fuzz.js`, `ORCAMENTO_COTA` e `oraculoCota`, falha
`COTA:ORCAMENTO`): o TETO por rota e desfecho, calibrado em 48 sementes (13610000 a 13610047 × 100 passos) — comando aceito até 3
leituras e 6 gravações; recusa e duplicado até 2 leituras e nenhuma gravação; `importacao.criar` 4 leituras (aceito) e 4 (recusa: a
recusa que vem depois de o arquivo ir para o Drive relê a situação da chave antes de mandá-lo para a lixeira — nunca joga fora o arquivo
de uma operação que pode ter sido confirmada; esse caminho não apareceu nas 48 sementes da calibração e foi achado na leva de 300,
semente 13620079, seção 69.11); `importacao.validarBloco` 4 e 3; `importacao.concluir` 6 e 3 (a conferência do estado e o backup sob
o lock antes de concluir); `anexo.adicionar` 4 e 4 (a mesma situação da chave antes do Drive e a mesma releitura depois da recusa); `anexo.remover` 4 e 4
(depois de gravar, relê ANEXOS para saber que arquivos ninguém mais usa antes de mandá-los para a lixeira).
Toda recusa gravou 0 na Sheets API.

### 69.2 A estrutura guardada (o cache do `meta`) e a junção de leituras — cada decisão

1. **A estrutura da planilha é lida uma vez por porta** (`Database`, `SHEETS_TYPED` e `SHEETS_RAW`): título, fuso, localidade e o
   `sheetId` de cada aba, guardados na porta de `ctx.io` (uma por execução). Antes, toda gravação chamava `ids_()` → `meta()` só pelo
   `sheetId`: 56% das leituras do plano DEMO (3.386 de 6.077, pela medição das notas). Por que é seguro: a estrutura só muda quando o próprio código
   cria, renomeia ou apaga abas — `criarAbas` e `definirPropriedades` a renovam já no pedido (mesmo se a resposta se perder) e quem mexe
   por fora (o `setup`, pelo `SpreadsheetApp`, ao tirar a aba padrão: `Maintenance`) chama `esquecerEstrutura`. Aba que não está na
   estrutura guardada → uma releitura (outra execução pode tê-la criado). Invalidação: no `setup` (`esquecerEstrutura` depois da aba padrão; as
   abas criadas renovam a estrutura), no `restore` (o banco restaurado ganha uma porta nova, `contextoDoBanco_`, que começa sem
   estrutura) e na base de teste (`criarBaseDeTeste_` cria a planilha e roda o `setup` nela, por portas novas). Cada execução começa
   com portas novas: a estrutura nunca passa de uma execução para outra.
2. **A grade (linhas e colunas) nunca vem dessa memória**: outra execução a cresce. Quem precisa dela (o anexo em `SHEETS_RAW`, que
   acrescenta linhas ao fim da grade antes de gravar; o cabeçalho que cresce coluna) lê a grade na hora.
3. **O fuso do "hoje" sai da estrutura guardada** (`Api.contexto`: `ctx.io.fuso()`): a leitura do fuso é a mesma que as gravações
   reaproveitam (antes, um `get` só para ele).
4. **A carga sob o lock leva junto o que o comando lerá depois** (`UnitOfWork.abrirSobLock_` com `antecipar`; `Database.antecipar`): as
   abas da trava (`AuditService.leiturasTrava`) e das projeções e os cabeçalhos de AUDITORIA e ERROS_LOG (onde o comando anexa sem ler a
   aba) vão no MESMO `batchGet` da carga — uma requisição em vez de até três. Por que é seguro: com o lock na mão, nada muda entre as
   duas leituras; a matriz antecipada vale até a porta gravar naquela aba ou `esquecer()` (a recuperação e a escrita que falhou
   esquecem). Aba antecipada que a planilha não tem fica de fora, e quem precisar dela recebe o CONFIG na hora de ler, como antes; a
   matriz antecipada só vira registro quando alguém a lê (as leituras declaradas do comando continuam valendo).
5. **A conferência das posições é adiada na fase C e na recuperação** (`anexar_` com `adiar`; `conferirAdiadas_`): a posição suposta de
   uma linha anexada só serve à primeira gravação POR ÍNDICE nela, e anexar nunca muda a posição das linhas que já existiam (o append vai
   depois da última linha com dado). Sem gravação nelas, a leitura não acontece; com ela, uma leitura confere todas as pendentes, e a
   posição que não confere relê as abas. A fase A NÃO adia: a fase B grava a célula de commit pelo índice logo em seguida (a terceira
   leitura do comando).
6. **O que ficou de fora, e por quê**: (a) a leitura de FORA do lock no `importacao.criar` e no `anexo.adicionar` (a situação da
   chave, antes de o arquivo ir para o Drive) não foi juntada com a carga sob o lock: ela decide se o arquivo sobe, e só a de dentro do
   lock é a autoridade (a de fora pode estar velha); nem a releitura da situação depois de uma recusa, antes de mandar o arquivo para a
   lixeira (nunca se joga fora o arquivo de uma operação que pode ter sido confirmada); (b) a estrutura não é guardada ENTRE execuções (o `CacheService`): o
   `sheetId` de uma aba recriada por fora ou de um banco restaurado ficaria errado sem aviso, e a consulta continuaria com 2 leituras (a
   estrutura dá o fuso); (c) `SPREADSHEET_APP` não gasta a cota da Sheets API: ali não há estrutura guardada nem leitura a juntar.

### 69.3 A nova tentativa só para a cota (a porta `cota`)

**Quem repete**: toda chamada aos serviços avançados passa por `Database.cota(...).chamar(rotulo, fn)` — `values.batchGet`,
`spreadsheets.get`, `spreadsheets.batchUpdate`, `values.append`, `values.update` e, no `FileService`, `files.*` do Drive e a rota REST.
**O que repete**: só a recusa de cota ainda crua (`recusaDeCota`: 429; "Quota exceeded", "Rate Limit Exceeded", "User rate limit",
"Too many requests", "RESOURCE_EXHAUSTED"; no Drive, 403 `userRateLimitExceeded`). Qualquer outro erro sobe na hora, intacto: falha do
Google, permissão, 404, `AppError` e exceção comum (teste "outro erro não se repete"). **Por que repetir é seguro, gravação inclusive**:
o Google recusa ANTES de aplicar (429 = nada feito). O fake faz o mesmo — a cota simulada recusa antes de qualquer efeito, em todo método dos
serviços avançados —, e o teste "a gravação recusada pela cota NÃO foi aplicada" confere a planilha depois da recusa (429 "Write requests
per minute per user"): a gravação recusada não chegou; meio minuto depois ela ainda é recusada (a janela é móvel) e, um minuto depois,
passa. No comando ("comando sob a cota"), a gravação recusada espera e repete sem duplicar nada, e a integridade fecha.

**A espera** (`Database.COTA`): exponencial, 2, 4, 8 e 16 s (teto de 16 s por espera, menos que os 25 s que outro comando espera pelo
lock), mais uma variação de até 1 s, mínima de 1 s. A variação é determinística: sai de `variacao()` injetável ou, sem ela, do relógio
(`agoraMs()` injetável; no harness, o relógio falso), e a espera é `dormir(ms)` injetável (`Utilities.sleep` no Apps Script). **O teto,
POR EXECUÇÃO** (a soma das esperas): `tetoWebMs` 20 s no Web App (a resposta chega antes dos 45 s do cliente), `tetoLongoMs` 120 s no
editor, no gatilho e no `clasp run` (perfil `LONGA`), `tetoSobLockMs` 20 s enquanto a execução segura o lock de script (a porta `lock`
avisa a cota ao obter e ao soltar; quem espera o lock espera 25 s) e nunca além de `prazoMs` 5 min do início (o limite de uma execução é
6 min). Esgotado o teto: `QUOTA`, com a recusa original em `causa`. Cada ponto de entrada (`Code.js`) abre a cota da execução com o
perfil dele (`iniciarExecucao`: `WEB` para `doGet` e `api`; `LONGA` para as funções do editor e os gatilhos); quem não a abriu recebe a
`WEB` (o teto menor). `estatisticas()` dá `{perfil, tetoMs, recusas, esperaMs, esperaSobLockMs, esgotada, ultima}`.

**O ritmo** (`esperaPara({leituras, gravacoes})`): quanto esperar para um trecho que vai pedir até tantas leituras e gravações caber no
limite por minuto (`porMinuto` 60, `janelaMs` 60 000), contando as chamadas que ESTA execução fez na última janela. Serve a quem pode
esperar ANTES de pegar o lock (o plano de aceitação, seção 69.6). Não vê as outras execuções: a recusa continua possível, e as novas
tentativas cobrem o resto.

**A recusa de cota não é a resposta que se procura** (achado desta etapa, com o teste do caminho escrito antes): três pontos que
capturavam qualquer erro para decidir algo passaram a deixar a cota subir (`if (ehCota(e)) throw e;`):
- `escolherPrimitiva` (o `setup`): a recusa de cota não diz nada da primitiva; adotar a forma seguinte por causa dela gravaria
  `IO_PRIMITIVE` errada PARA SEMPRE. Agora o `setup` sobe `QUOTA`, não grava `IO_PRIMITIVE`, e o seguinte, livre a cota, escolhe
  `SHEETS_TYPED`;
- `conferirPosicoes`: a recusa sobe, sem cair para a releitura das abas inteiras (mais leitura justamente sem cota);
- o diagnóstico (`runDiagnostics`): cota esgotada não é a recusa do pedido inválido que ele procura.
Os dois primeiros foram conferidos por mutação: tirando cada linha, o teste dela falha.

### 69.4 O erro original e o log (sugestões b e e)

- **`lerIntervalos_` mantém o erro original** (antes, o `catch` chamava `ids_()` → `meta()`: mais uma leitura justamente sem cota, e o
  erro do `batchGet` se perdia). O erro sobe COMO VEIO; só o intervalo que o Google não reconhece ("Unable to parse range") vira
  `CONFIG` com a aba que falta — pela estrutura guardada, sem requisição, ou, se ela tem todas as abas, por UMA releitura da estrutura;
  se essa releitura falhar, sobe o erro original, com o da releitura em `recuperacao`.
- **`registrarFalha_` registra `.causa` e `.recuperacao`** no `console.error` (" [causa: …; recuperação: …]") e o `motivo` que
  `descarregarErros` devolve quando ERROS_LOG não pôde ser gravado (o lock ocupado ou a falha da gravação): a linha da falha não some
  mais sem aviso. `QUOTA` vai só para o log de execuções (aviso): gravar em ERROS_LOG gastaria mais uma requisição da cota que acabou de
  faltar.
- `UnitOfWork`: `QUOTA` e os demais `AppError` chegam como vieram; o erro da recuperação não se perde (vai para o log da Api).

### 69.5 O código QUOTA (sugestão f)

`Validation.CODIGOS` ganha `QUOTA` (dez códigos; `Schema.VOCABULARIOS.CODIGO_ERRO`; 01, seções 3.2 e 3.5; 03a). Mensagem
(`Database.MSG_COTA`): "O Google limitou o ritmo de acesso à planilha; aguarde alguns segundos e tente de novo. Reenviar o mesmo
formulário não duplica o lançamento." A recusa de cota que chega crua fora da porta também vira `QUOTA`, não `INTERNAL`.

- **`Api.contexto` distingue cota de planilha apagada**: cota → `QUOTA`; 404, 403 ou a mensagem que diz apagada, na lixeira ou sem
  permissão → `CONFIG` "…foi apagada, está na lixeira ou perdeu a permissão. Tire-a da lixeira do Drive ou restaure um backup pelo
  sistema."; outra falha → `CONFIG` "…o Google não respondeu. Tente de novo em instantes…", com a causa no log.
- **O cliente repete como no LOCKED, com a mesma chave** (`JavaScript.html`, `Cliente.ESPERAS_COTA` = 10, 20 e 30 s; a janela da cota
  é de um minuto): o comando mostra "O Google limitou o ritmo; tentando de novo em 10 s (1 de 3)…" (`Cliente.textoEspera`, estado
  `COTA` do `aoEstado`), o botão fica desabilitado, e a espera da cota não gasta as tentativas do LOCKED. Esgotadas, `ErroApi QUOTA` com
  `esgotado`, título "O Google limitou o ritmo" (`Components`), e o formulário fica como enviado: "Enviar de novo" não duplica. A fila do
  curral (`Weights`, `Reproduction`) trata `QUOTA` como o LOCKED: tenta de novo, não é recusa.
- **A consulta** (revisão da Fase 4, rodada 6, achado 6; seção 70.5): a que passa `aoEstado` (o carregamento inicial, `Store.carregar`, e
  o `evento.simular`) mostra a espera no lugar dela; a que não passa (as telas de consulta, como as do Financeiro, e o carregamento da
  tela sob demanda, `Modulos.carregar`) mostra o mesmo texto numa faixa do sistema (`Cliente.configurar({aoEsperar})`, a faixa
  `espera-consulta` do `App`), que sai quando a consulta termina, com resposta ou erro; o LOCKED também. Esgotadas as tentativas, a
  mensagem é a da consulta (`Cliente` `MSG.COTA_CONSULTA`): "O Google limitou o ritmo de acesso à planilha e as novas tentativas não
  bastaram. Aguarde um minuto e tente de novo: é só uma consulta, nada foi gravado." (não fala em formulário nem em lançamento).
- Teste de navegador (`tests/ui/interface.test.js`): a cota ligada no fake, o texto "(1 de 3)" na tela, um pedido só; livre a cota, a
  nova tentativa sozinha com a MESMA chave grava uma vez. A consulta (`tests/ui/revisao6.fase4.test.js`, achado 6): o "(1 de 3)", "(2 de
  3)" e "(3 de 3)" na faixa durante a espera de uma tela do Financeiro, quatro pedidos, a mensagem da consulta no fim e a faixa fora;
  a tela sob demanda aberta sob a cota abre sozinha quando o Google libera.

### 69.6 O plano ACEITACAO sob a cota (sugestão g)

- **A cota não vira FALHOU nem pula cenário.** A consulta e o comando com chave do cenário, recusados pela cota (`QUOTA` da Api, depois
  das novas tentativas da porta), esperam FORA do lock e vão de novo (20, 40 e 60 s, `ESPERAS_COTA_MS`), enquanto couber no prazo; a
  leitura direta da base (as conferências do cenário) faz o mesmo. Sem tempo, o plano PAUSA: `{completo: false, pausa: 'COTA', proximo,
  feitos, total, mensagem}` ("O Google limitou o ritmo de acesso à planilha (cota por minuto). Nada falhou nem foi pulado: aguarde um
  minuto e rode runAcceptanceTests de novo…"), com a causa no log. Uma falha de cota no PREPARO também pausa (antes, pulava todos os
  cenários).
- **Continua do mesmo cenário.** O cursor marca o cenário em curso ANTES de ele gravar (`run.estado.emCurso`); se a execução parar no
  meio (cota, ou o Google a encerrar nos 6 min), a chamada seguinte o roda de novo do começo numa base de teste NOVA (a anterior tem o que
  a tentativa interrompida gravou, e as conferências do cenário são sobre a base de antes dele; o PREPARO já começa por uma). Os cenários
  só dependem do que o PREPARO deixa (`cadastroMinimo_`); `criarBaseDeTeste_` com `acumular` leva a base anterior para a lista do plano
  (a limpeza do fim leva também os backups dela) e `descartarBaseDeTeste_` a manda para a lixeira com as propriedades dela.
- **O ritmo do próprio plano** (`RITMO`, `ritmo_`): antes de cada pedido, o plano espera FORA do lock até ele caber no limite por minuto
  pelas contas desta execução (`esperaPara`): consulta 3 leituras, comando 3 e 6 gravações, manutenção 20 e 12, leitura direta 2.
- **Pausa configurável entre cenários** (e entre passos da demonstração): `opcoes.pausaMs` ou a propriedade do script `TEST_PAUSA_MS`,
  inteiro de 0 a 60 000 ms (padrão 0; outro valor é recusado com VALIDATION antes de o plano começar), com uma linha no log de execuções.
- **O limite de tempo** decide se um cenário COMEÇA; o que já começou pode esperar a cota até 5 min do início (`prazoMs`).
- **As conferências que a nova tentativa mudaria**: uma tentativa interrompida deixa linhas de uma operação `FALHOU` (inertes, 02, seção
  5.3). `t.tabela` lê a aba sem os restos de uma tentativa que parou antes da confirmação, e `t.vigentes` pela regra do Repository (sem
  as de operação FALHOU nem as anuladas). No CT-12, cada tentativa do `importacao.concluir` que passa do backup e esbarra na cota depois
  dele deixa o seu: `t.tentativas` conta quantas vezes o último pedido foi, e a conferência exige exatamente 1 backup sem cota no meio e
  de 1 a `tentativas` com ela — só os backups DESTA base (a lista do sistema traz também os das bases anteriores do plano).
- **O `setup` do cenário não é repetido no lugar** (`t.setup`): a nova tentativa mudaria o que o CT-11 confere (`colunas_acrescentadas`
  nos passos 3 e 4 e `banco_criado`); a cota ali pausa, e o cenário roda de novo numa base nova.

**Simulação da conta real** (`tests/cota.test.js`, a cota do fake ligada com 60 leituras e 60 gravações por minuto, janela móvel, 150
ms por requisição, `pausaMs` 2 000, um minuto entre as chamadas): sem outro uso, o plano termina em 8 chamadas, 27 cenários PASSOU, 0
recusas, o pico de leituras do plano na janela entre 50 e 60; com outra execução gastando 40 leituras e 40 gravações no começo de cada
chamada, termina em 10 chamadas, 77 recusas, 0 FALHOU, nenhum pulado, e os cenários interrompidos (REPRODUCAO e FINANCEIRO) pausam e
rodam de novo numa base nova, PASSOU. Sem a cota simulada (só o ritmo, no relógio falso), o plano ACEITACAO inteiro faz
1.729 leituras e 1.178 gravações da Sheets API (e 96 leituras e 36 gravações do Drive) em 8 chamadas e 28 minutos; o DEMO, 2.411 leituras
e 2.515 gravações em 12 chamadas e 46 minutos (a gravação limita: 2.515 ÷ 60 ≈ 42 min). Na conta real, o ACEITACAO deve levar de 7 a 10
execuções de `runAcceptanceTests` (GUIA, seção 6, passo 2).

**Limitação conhecida (não consertada)**: com outro uso SUSTENTADO de 45 leituras ou mais no começo de cada chamada (o Web App aberto
fazendo ~22 consultas por minuto durante o plano), o PREPARO não cabe: o `setup` precisa de 19 leituras sob o lock, e a espera por cota
sob o lock tem teto de 20 s (a janela é de 60 s). O plano pausa em toda chamada, sem FALHOU e sem estragar nada (medido: 300 chamadas
pausadas no PREPARO com 45, 50 e 59). O GUIA (seção 6, passo 2) e o RUNBOOK pedem para fechar o app durante o plano; com outro uso até
40, ele termina.

**Testes que passaram a precisar de mais de uma chamada**: com o ritmo, o plano anda no relógio falso o que andaria na conta real
(as esperas contam no limite de tempo de 4 min), e os planos inteiros pausam pelo tempo. `tests/apoio-sistema.js`, `ateOFim`, chama de
novo enquanto o plano pausar SÓ pelo limite de tempo (até 60 chamadas; pausa por cota, falha ou comando recusado param o laço): nos
testes 1, 3, 4 e 5 de `tests/acceptance.test.js`, no de `tests/integrity.fase2.test.js`, no de `tests/ui/revisao5.fase4.test.js` e em
`scripts/medir-trava.js`. O teste 2 de `acceptance.test.js` (o limite sempre estourado) ficou como era.

### 69.7 O manifesto: `executionApi` só do dono

`src/appsscript.json` ganha `"executionApi": {"access": "MYSELF"}` (o `clasp run` da sessão local chama as funções do editor pela API
executável). `scripts/push-gas.js` (`checkManifest`) recusa o envio sem ela ou com outro acesso ("API executável (clasp run) não
restrita a \"Somente eu\""), conferida à parte do Web App; `tests/static.test.js` confere o manifesto e o `checkManifest` (sem a chave,
com `ANYONE`). O `.gitignore` ignora `client_secret*.json`, `creds*.json` e `.clasp*.json` (o `.clasp.json.example` continua no git),
conferido no mesmo teste.

### 69.8 A coerção da conta real (`coercao_geral`) e o `diagnosticoCoercao`

O SP-01 de 06/12/2026 (`docs/implantacao/resultados/2026-12-06_1550_runDiagnostics.json`) confirmou 16 dos 19 casos de
`tests/fixtures/coercao.json` — inclusive os dois com sinal na frente ('+55 69 99999-0000' e '-10 kg'), que voltaram como TEXTO e
refutaram a hipótese anterior do fake (fórmula com `#ERROR!`; o fake foi corrigido, e o teste do adaptador que esquece o
tipo, `tests/database.test.js`, que esperava a fórmula com erro nos dois, passou a conferir que eles ficam texto). As três datas e horas divergiram: '2026-11-13' e
'13/11/2026' voltaram um dia antes, e '12:30' como '04:30:00'. **Investigação**: o diagnóstico formatava o `Date` do `getValues()` com o
fuso da planilha; o deslocamento de 8 h é do próprio diagnóstico, não do Sheets. **Conserto**: `diagnosticoCoercao` lê pela Sheets API
o valor (datas como serial, `UNFORMATTED_VALUE` com `SERIAL_NUMBER`) e o tipo (datas como o texto do formato, `FORMATTED_STRING`) e as
fórmulas pelo `SpreadsheetApp`; data e hora saem do serial, que é data de parede, sem fuso (`serialParaHora_`). O fake ganhou o
`dateTimeRenderOption`. **O fixture não esconde a divergência**: cada caso traz `confirmado_na_conta_real`; o topo, `confirmados: 16`,
`conferido_em` e `confirmado_na_conta_real: false` (só vira true com todos); os três não confirmados trazem `conta_real` (o que veio) e
`divergencia` (o porquê). `tests/harness.test.js` confere caso a caso contra o resultado da conta real: confirmado = igual ao que veio;
não confirmado só quando diverge, com `conta_real` e a explicação. Ficam como hipótese até o próximo SP-01, já com o diagnóstico
corrigido.

### 69.9 A documentação de plataforma

`12-fatos-de-plataforma.md` (F-14, C·V em 06/12/2026: 60/60 por usuário, 300 por projeto, a janela móvel de ~60 s como inferência, o
429, o console que não aceita mais de 60, um `batchGet` conta 1); 01 (seções 3.2 e 3.5: `QUOTA`) e 03a (o vocabulário); o GUIA (seção 1:
a cota e quanto cabe; 3.1: o manifesto; 6, passo 2: de 7 a 10 execuções do plano, fechar o app, a pausa `COTA`, `TEST_PAUSA_MS`; 12.1 e
12.4); o `RUNBOOK_SESSAO_LOCAL` (seção 69.10). `VERSAO.txt` não muda aqui (a sessão de nuvem o atualiza depois da verificação
independente).

### 69.10 O roteiro da sessão local (diferenças 1 a 8 das notas)

1. Seção 5.1: ativar também a Google Sheets API e a Google Drive API no projeto do Cloud. 2. "App para computador": o sintoma do
"Aplicativo da Web" (`Invalid redirect URL`). 3. Credencial nomeada: `npx.cmd @google/clasp@3.4.1 --user erp-run login --creds
client_secret.json --use-project-scopes` e `run` com `--user erp-run --json` (o clasp sai com 0 mesmo com erro: conferir o campo
`error`). 4. Windows: `npx.cmd` (e `npm.cmd`). 5. Os gatilhos criados pelo `setup` pela API. 6. A ordem dos planos e a cota (de 7 a 10
execuções; fechar o app). 7. `projectId` no `.clasp.json` para o `tail-logs`. 8. O `.gitignore` (seção 69.7).

### 69.11 Números

**A leva de 300 sementes novas** (13620000 a 13620299 × 100 passos, o medidor ligado em todo envio). Primeira passada: 286 passaram e
14 falharam, nenhuma por defeito da cota:

- 13 `COTA:ORCAMENTO` (13620018, 029, 039, 059, 079, 097, 123, 135, 147, 207, 222, 245, 268): `importacao.criar` recusado
  (CONFLICT ou NEEDS_CONFIRMATION) com 4 leituras, contra o teto de 3. É o caminho da recusa que vem depois de o arquivo ir para o Drive:
  relê a situação da chave antes de mandá-lo para a lixeira. As 48 sementes da calibração não passaram por ele; o teto da recusa passou
  a 4, com o porquê no `ORCAMENTO_COTA` (calibração do oráculo, não defeito; nenhuma gravação na recusa).
- 1 `ARROBA:MEXIDA_MARGEM` (13620173), falso positivo do oráculo da margem, reproduzido no código de antes da etapa (755dc1b): a lista
  traz uma linha por passagem, e o oráculo conferia também a passagem anterior do mesmo animal (entrada inicial e descarte, depois compra
  e a venda conferida), que diz "só existe na venda", o certo para ela. O oráculo passa a olhar só a passagem que a venda fechou
  (conferido por mutação: a margem mexida na passagem certa ainda falha).
- Com o teto acertado, a semente 13620147 parou numa falha de outro tipo, `CORRECAO:B1:RECUSA:COMPRA`, **defeito do sistema que já
  existia no código de antes da etapa** (reproduzido em 755dc1b): o animal HISTORICO (comprado numa importação com data antes do marco
  zero) volta ao rebanho por uma compra e depois é transferido; a correção sem mudança dessa compra era recusada com "A16: animal não
  encontrado". Sem o original, a projeção do animal tem só a linha histórica e a transferência, sem entrada nenhuma desde o marco zero, e
  sai ANULADO, que `existente_` descarta. **Conserto** (`EventService.reentrada_`): na correção de uma volta, o animal do original vale
  com a situação que a projeção sem o original der (salvo PENDENTE), como já valia para o JA_NO_REBANHO e o ANIMAL_MORTO (RN-045; seção
  30, "Conjunto final na correção"); a linha do tempo final, com o substituto, decide. Teste: `tests/fase4.fuzz.regressoes.test.js`
  (a sequência mínima, com a cria nascida antes do marco zero: a correção sem mudança aceita, o animal ATIVO no pasto da transferência,
  o oráculo global limpo; a compra levada para depois da transferência → CONFLICT `FORA_DO_REBANHO` com ela), que falha sem o conserto
  ("210: animal não encontrado").
- O primeiro `npm test` depois desses consertos (1.145 testes: 1.144 passaram, 1 falhou) pegou o teste do adaptador que esquece o
  tipo (`tests/database.test.js`), que ainda esperava a fórmula com erro no telefone e no peso negativo com o sinal na frente — a
  hipótese que a conta real refutou (69.8). Ele passou a conferir que os dois ficam texto, como na conta real.

Depois dos consertos, as 300 sementes de novo, no código final: **300 passaram, 0 falharam**.

**As requisições contadas nessas 300 sementes** (todo envio pela `api()`, com o oráculo `COTA:ORCAMENTO` em cada um): 30.786 envios,
82.236 leituras e 79.311 gravações da Sheets API. Os envios dos comandos que terminaram aceitos (21.568, contando o primeiro envio
dos que pediram confirmação, que é uma recusa de 2 leituras e nenhuma gravação): no máximo 6 leituras e 6 gravações
(`importacao.concluir`); nos comandos comuns (fora da importação e dos anexos), 19.676 envios, 55.618 leituras (2,83 por envio) e no
máximo 3 leituras e 6 gravações. Os que terminaram recusados, duplicados ou com a chave reusada: 9.218 envios, 18.589 leituras,
**0 gravações**, no máximo 4 leituras (a recusa da importação e do anexo; nos comandos comuns, 9.066 envios e no máximo 2).

**npm test** (a última execução, depois de todos os consertos): 1.145 testes, 1.145 passaram, 0 falharam (2.048,5 s); o teste
aleatório de sementes fixas dentro dele: 46 sementes × 60 passos, 1.773 comandos aceitos, 782 recusados, 0 falhas.

**npm run ui:check** (a última execução): 267 testes, 267 passaram, 0 falharam (755,9 s).

## 70. Conserto da revisão da Fase 4, rodada 6 — `Conciliacao` (`partesPorDias`: o rateio antigo do escopo CATEGORIA pelos dias de presença, `diasDoTrecho_` no lugar de `passagemDoTrecho_`; `diasPorPassagem`; `fatos` sem `categoriaEm`), `Custos` (`consulta` com `entrada`, `doAnimal` com a passagem pedida), `Financial` (o detalhe do lançamento pelo alocado em D, a tela do custo do animal numa data, a margem com o motivo embaixo), `Components` (`UI.semValor`), `Styles` (`.num-motivo`), `Weights` (o GMD do lote com o motivo embaixo), `JavaScript` (`Cliente.consulta` com a espera sem `aoEstado`, `aoEsperar`, `MSG.COTA_CONSULTA`; a faixa `espera-consulta` do `App`); `tests/revisao6.fase4.rateio.test.js`, `tests/ui/revisao6.fase4.test.js`, `tests/apoio-fuzz.js` (`diasDoTrechoModelo`, o escopo CATEGORIA em `escolherLegado` e `partesLegadoModelo`), `tests/revisao4.fase4.rateio.test.js`, `tests/ui/fase4.custos.test.js`, `tests/ui/revisao4.fase4.test.js`, `tests/ui/revisao5.fase4.test.js`

7 achados (nenhum alto; 5 médios e 2 baixos; o 3 e o 5 são o mesmo, de duas lentes): **7 CORRIGIDOS**, nenhum refutado nem adiado.
Cada um tem o teste do caminho, escrito antes do conserto e conferido numa cópia do código de antes da rodada (o commit `8271439`, com os
testes novos): dos 10 testes de Node de `tests/revisao6.fase4.rateio.test.js`, os 7 dos consertos falham ali (os 3 do achado 2 com a
composição, o da compra corrigida, os 2 do achado 1 e o do servidor do achado 4); os outros 3 são o mesmo roteiro do achado 2 no rateio
sem a composição, que o código de antes já fazia certo e que o conserto tinha de igualar (o "mesmo número" com e sem a composição). Os 9
testes de navegador de `tests/ui/revisao6.fase4.test.js` falham todos no código de antes e passam no final. Nenhuma rota nova de servidor
(78), nenhum tipo de evento, coluna nem campo de payload novo; um parâmetro opcional novo em `financeiro.custosAnimal` (`entrada`, com
`animal_id`) e uma tela nova do cliente (`financeiro/custos/animal/:id/:data?/:entrada?`, no módulo sob demanda do Financeiro).

### 70.1 O rateio antigo do escopo CATEGORIA não lê a categoria de hoje (achado 1) — `Conciliacao.partesPorDias`

O rateio por dias gravado sem a composição (antes da rodada 3, ou com ela apagada à mão: seção 68.4) recontava em D os dias de cada
passagem no escopo; no escopo CATEGORIA, pela categoria do animal em cada dia (`fx.categoriaEm`), que sai das faixas de idade do cadastro
de hoje — cadastro sem data de início. Mudar a faixa do Garrote mudava, sem o aviso, o custo e o resultado de quem saiu num mês fechado
(A1, vendido em 16/04: o custeio de R$ 100,00 para R$ 60,00, o resultado de R$ 900,00 para R$ 940,00, o custeio não alocado de abril de 0
para R$ 40,00). **Conserto** (a regra de tempo (b)(2): o fato gravado não muda com o cadastro posterior): no escopo CATEGORIA, o rateio sem
a composição conta os dias de presença do animal no rebanho em cada passagem, como o REBANHO; a base gravada (os dias na categoria) se
reparte entre as passagens por eles, e os dias que faltam seguem a regra da seção 68.4. A categoria de hoje não entra em conta nenhuma
do rateio gravado: `categoria.salvar` não muda número nenhum, de mês fechado ou aberto, e não precisa do aviso. `Conciliacao.fatos` deixou
de levar `categoriaEm`. Decisão: o revisor sugeriu também comparar, em `avisoDosParametros_`, o custo de quem saiu no fechado; com o
conserto não há número que mude, e o aviso pediria confirmação para uma mudança que não acontece. Sem a composição não se sabe em que
dias da passagem o animal estava na categoria: quando ele mudou de categoria dentro do período, os dias de presença são a melhor
estimativa do peso de cada passagem (a composição, seção 66, é o que resolve).

Testes: "achado 1: com abril fechado, mudar a faixa de idade do Garrote não muda o custo nem o resultado de A1 …" (o roteiro do revisor:
a categoria é aceita sem o aviso e os números de 02/05 e de 30/04 ficam iguais) e "achado 1 (a regra de tempo, mês aberto) …" (A1 vendido
e de volta: a parte de cada passagem — 9 e 11 dias — antes e depois da faixa nova).

### 70.2 Cada dia de um trecho da composição na passagem que o tem em D (achado 2) — `Conciliacao.diasDoTrecho_`, `diasPorPassagem`

O rateio por dias com a composição mandava o trecho gravado inteiro para a passagem em que ele começou (`passagemDoTrecho_`, seção 67.1):
um trecho que começa dentro da passagem e passa da saída lançada depois (a morte descoberta depois, a venda corrigida para antes)
deixava na passagem encerrada o aluguel dos dias depois da saída, e o rateio sem a composição dava outro número (A1 morto em 10/06 com o
arrendamento de junho rateado em 01/07: R$ 300,00 e resultado de −R$ 3.300,00 com a composição; R$ 90,00 e −R$ 3.090,00 sem ela).
**Conserto** (`diasDoTrecho_`): cada dia de cada trecho vai para a passagem que o tem em D (da entrada à véspera da saída que em D já
aconteceu; a passagem sem saída até D, aberta); o dia fora de toda passagem — antes da primeira entrada (a compra corrigida para depois),
entre uma saída e a próxima entrada (a morte ou a venda lançada ou corrigida para antes, a volta estornada ou corrigida para depois) —
fica sem passagem (custeio não alocado de D, nunca da passagem encerrada); os dias dentro da passagem seguinte vão para ela. É a regra
que o rateio sem a composição já aplicava (seção 68.4): os mesmos fatos dão o mesmo custo, o mesmo resultado do animal e o mesmo
alocado e não alocado, com e sem a composição. O rateio desatualizado compara os dias de cada passagem pela mesma regra
(`diasPorPassagem`). Um fato lançado depois do rateio continua deixando-o desatualizado (BASE_RATEIO); só um rateio novo reparte de
outro jeito a base gravada.

Testes (`tests/revisao6.fase4.rateio.test.js`, com e sem a composição, exigindo os mesmos números): a morte retroativa (A1 com R$ 90,00,
resultado de −R$ 3.090,00; o lançamento e o Pasto B de junho com R$ 390,00 alocados e R$ 210,00 sem alocar), a venda corrigida de 20/06
para 10/06 (R$ 90,00 e R$ 100,00 sem alocar; resultado de R$ 910,00), a venda e a volta lançadas depois do rateio (9 dias na vendida, 10
sem alocar, 11 na volta) e a compra corrigida para 05/06 (os 4 dias antes da entrada sem alocar). **Expectativa mudada de propósito**
(`tests/revisao4.fase4.rateio.test.js`, "achado 3: as duas datas corrigidas…"): o trecho gravado de 20/07 ia inteiro para a volta corrigida
para 23/07 (R$ 178,54); agora os dias 20 a 22/07, em que em D A1 não estava no rebanho, ficam sem alocar (R$ 44,64) e a volta fica com os
9 dias desde 23/07 (R$ 133,90); a alocação de A1 confere o gravado (R$ 312,44), o alocado em D (R$ 267,80) e o sem alocar.

### 70.3 O detalhe do lançamento pelo alocado em D (achados 3 e 5) — `Financial` (o detalhe do lançamento)

A coluna "Valor do animal" da tabela "Valor por animal" mostrava a alocação gravada pelo rateio, que somava o lançamento inteiro e não o
"Distribuído" da mesma tela (R$ 312,44 de A1, quando no custo dele estavam R$ 133,90). Agora a coluna é **"No custo do animal em <data>"**
(`alocado_em_d`, do servidor: a parte que está no custo do animal na data do "Distribuído"), que soma o "Distribuído". Quando parte de
uma alocação gravada está fora do rebanho, aparecem ao lado **"Pelo rateio"** (o gravado) e **"Sem alocar (fora do rebanho)"**: pelo
rateio = no custo + sem alocar. Sem essa parte, só a coluna do custo (igual ao gravado). O texto do CHANGELOG da rodada 5 ("o alocado hoje
e o sem alocar, que somam o lançamento") passou a ser o que a tela mostra. Testes de navegador (1280 e 360 px): a soma da coluna é o
distribuído, A1 com R$ 133,90, R$ 312,44 pelo rateio e R$ 178,54 sem alocar; sem a parte fora, uma coluna só.

### 70.4 O custo do animal numa data (achado 4) — `Custos.consulta` (`entrada`), `Financial` (`montarCustoAnimal`)

Na lista "Custo por animal" numa data passada, o toque no animal abria a ficha, que mostra os números de hoje sem dizer a data. Agora o
toque abre **o custo do animal na mesma data e na mesma passagem da linha** (`financeiro/custos/animal/<id>/<data>/<entrada>`, tela do
módulo sob demanda do Financeiro): "Custo de <brinco> em <data>", a situação, a entrada e a saída, o pasto, a categoria, os dias, as
classes do custo, o custo acumulado, o custeio por dia, a receita, as despesas de venda, o resultado e a margem — os números da linha —,
os lançamentos com o critério de divisão (os de outra passagem marcados "outra passagem"; a parte sem passagem, "sem alocar") e o link
"Abrir a ficha do animal (valores de hoje)". A nota da lista diz "… o critério de divisão em <data>". O servidor: `financeiro.custosAnimal`
com `animal_id` aceita `entrada` (o dia em que começou a passagem pedida), para a linha de uma passagem fechada de quem saiu e voltou (a
lista tem uma linha por passagem); sem ela, a passagem em D, como antes. `entrada` inválida → VALIDATION `FORMATO_INVALIDO` (campo
`entrada`); sem passagem que começou nela até D → `NOT_FOUND` ("O animal não tem, até <D>, uma passagem pela fazenda que começou em
<entrada>…"). A resposta traz a linha da passagem pedida (igual à da lista) e `passagem_atual` marca as alocações dela. Testes: o do
servidor em `tests/revisao6.fase4.rateio.test.js` (cada linha da lista em duas datas = a resposta com `entrada`; as recusas) e os de
navegador (a 1280 e a 360 px, A2 em 31/07 com alimentação R$ 0,00 e o custo acumulado da linha; a passagem fechada de A1 com a venda em
10/06 e o resultado de R$ 1.000,00). Expectativas mudadas de propósito: `tests/ui/fase4.custos.test.js` e `tests/ui/revisao4.fase4.test.js`
tocavam o animal e esperavam a ficha; agora esperam o custo na data e seguem para a ficha pelo link dela.

### 70.5 A espera da cota nas consultas (achado 6) — `JavaScript` (`Cliente.consulta`, `App`)

As consultas sem `aoEstado` (as telas do Financeiro e as demais de consulta, e o carregamento da tela sob demanda) esperavam a cota sem
dizer nada, e no fim mostravam a mensagem do comando ("Reenviar o mesmo formulário não duplica o lançamento"). Agora a espera (a da
cota e a do LOCKED) aparece numa faixa do sistema pelo `aoEsperar` do `Cliente.configurar` (o `App` liga a faixa `espera-consulta`), com
o texto de `Cliente.textoEspera`, e sai quando a consulta termina; esgotadas as tentativas, a mensagem é a da consulta (seção 69.5). A
seção 69.5 passou a descrever o código. Testes de navegador: a lista de títulos sob a cota (o "(1 de 3)" na faixa, depois "(2 de 3)" e "(3
de 3)", 4 pedidos, o erro QUOTA com "Aguarde um minuto e tente de novo" sem "formulário" nem "lançamento", a faixa fora, e "Tentar de novo"
traz a tela com a cota livre) e o fluxo de caixa aberto do início sob a cota (abre sozinho quando o Google libera).

### 70.6 O motivo do "—" numa célula numérica (achado 7) — `UI.semValor`, `Styles` (`.num-motivo`)

O conserto da rodada 5 (seção 68.6) deixou toda `.tabela td.num` sem quebra de linha; a coluna "Margem por @" mostra, sem valor, a frase do
servidor (até cerca de 190 letras), e a tabela de custos esticava até a frase caber numa linha (a coluna com 1.239 px no teste). Agora a
célula sem valor é `UI.semValor(motivo)`: o "—" numa linha e o motivo embaixo, em letra menor (`.num-motivo`: bloco, com quebra, de 12 a 18
em), e o texto da célula continua "— (motivo)". O valor em dinheiro continua sem quebra. Usado na margem por arroba (custo por animal) e
no GMD do lote (Pesagens), as duas colunas numéricas com frase do servidor; as outras mostram rótulos curtos ("— (sem valor)", "(estimado)").
Testes de navegador: "achado 7, a 1280 px" (a frase inteira na célula, a coluna da margem com até 300 px, nenhuma coluna com mais de 300 px,
nenhum valor em dinheiro quebrado, sem rolagem da página) e o da rodada 5 (`tests/ui/revisao5.fase4.test.js`), que passou a medir também
a tela do custo por animal na base de demonstração.

### 70.7 O teste aleatório

- **O modelo dos trechos** (`diasDoTrechoModelo`, no lugar de `passagemDoTrechoModelo`): o custo por passagem em D, o não alocado em D e o
  rateio desatualizado do modelo das linhas cruas repartem cada trecho da composição dia a dia, como o servidor (achado 2).
- **O rateio antigo do escopo CATEGORIA** (achado 1): `escolherLegado` também apaga a composição do rateio por dias do escopo CATEGORIA
  (antes ficava de fora, e nenhum teste passava pelo caminho do achado), e `partesLegadoModelo` conta os dias de presença; o modelo não
  tira mais do oráculo o animal desse rateio. Com isso, o oráculo dos números em D depois do cadastro (`tempo do cadastro: números em D
  iguais depois de categoria.salvar`, a faixa de idade revista pelo gerador) e o do período fechado (`cadastro sem aviso, números do
  fechado iguais`) passam pelo caminho do achado.
- **Os oráculos novos pegam o defeito**: o teste aleatório desta etapa (`tests/apoio-fuzz.js` final) rodado sobre a cópia do código de
  antes da rodada (`8271439`), com as mesmas sementes 13700000 em diante, 4 processos interrompidos depois de 9 sementes terminadas: 3
  delas falharam no oráculo do custo em D (`CUSTOS:MODELO`, sementes 13700075, 13700150 e 13700226: o servidor de antes punha no animal
  mais que o modelo dos trechos dia a dia, por exemplo 31.154 contra 24.231 centavos); as mesmas sementes passam no código final.

### 70.8 Números

- **Teste aleatório, 300 sementes novas × 100 passos** (13700000 a 13700299, 4 processos, com o código final): **300 passaram, 0
  falharam**; 19.165 comandos aceitos e 8.791 recusados. Pelos caminhos dos achados: 172 rateios por dias com a composição apagada (11
  deles do escopo CATEGORIA), 287 conferências do custo em D pelos trechos gravados (51 com um rateio repartido entre passagens), 2.391
  passagens de quem saiu e voltou conferidas com o modelo, 383 dias fora de toda passagem no não alocado do rateio antigo, 98 números em
  D conferidos iguais depois de `categoria.salvar` e 26 retratos do período fechado iguais depois de `categoria.salvar` sem o aviso.
- **`npm test`** (com o código final): 1.155 testes, 1.155 passaram, 0 falharam (1.982,0 s, rodado ao lado da leva de sementes); o teste
  aleatório de sementes fixas dentro dele: 46 sementes × 60 passos, 1.773 aceitos, 782 recusados, 0 falhas.
- **`npm run ui:check`** (a última execução): estática verde (a página inicial montada com 373 KB de 450 KB; sob demanda, Import 48 KB,
  Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 89 KB, Events 31 KB e Settings 41 KB, de 150 KB cada) e 276 testes de
  navegador, 276 passaram, 0 falharam (753,3 s). A execução anterior, rodada ao lado da leva de sementes, teve 275 de 276: o teste
  "importar sanidade: o produto do cadastro…" (`tests/ui/importacao-manejo.test.js`) leu a seção das linhas antes de a consulta
  `importacao.linhas` responder ("Buscando as linhas…"), uma corrida do próprio teste que a carga expôs (passa sozinho, também sob a carga).
  Ele e o da pesagem do mesmo arquivo passaram a esperar o servidor antes de ler as linhas (`A.esperarServidor`, a mesma espera de
  `tests/ui/pastos-importacao.test.js`); nenhuma asserção mudou.

## 71. Fase 5, etapa BASE: o catálogo de relatórios e o Inventário atual de ponta a ponta — `ReportCatalog` (novo), `ReportService` (novo), `EventCatalog` (`FASE_ATUAL = 5`, o módulo RELATORIOS), `Api` (`relatorio.obter`, `relatorio.catalogo`, `relatorio.exportar` com a mensagem da etapa que falta, `futura_` com `mensagem`), `InventoryService` (`inventarioEm`, `FILTROS`, `leiturasPosicao`, `conferirData`, `lerFiltros`, `periodo`), `Utils` (`instanteNoFuso`), `Components` (`Exportar.csv` com `rodape`), `Reports` (a tela, sob demanda), `Styles`; `tests/relatorios.test.js`, `tests/apoio-relatorios.js` (novo: os seis oráculos), `tests/ui/relatorios.test.js`, `tests/apoio-fuzz.js` (`oraculoRelatorios`, o grupo `rel` da viagem no tempo e do b4), `tests/cota.orcamento.test.js`, `tests/harness.js` e `tests/fakes/planilha.js` (`porAba` no medidor), `tests/api.test.js`, `tests/events.test.js`, `tests/financeiro.caixa.test.js`, `tests/telas.sobdemanda.test.js`, `tests/ui/interface.test.js`, `tests/ui/sobdemanda.test.js`

### 71.1 A fase e o módulo

`EventCatalog.FASE_ATUAL = 5`. A Fase 5 não traz tipo de evento: `tiposAtivos()` é o mesmo de `tiposAtivos(4)` (o teste confere). O
módulo `RELATORIOS` (rótulo "Relatórios", ordem 9, fase 5) passa a estar ativo, com `menu: true`, `tela: 'Reports'`, `sob_demanda: true`
e `rotas: ['relatorios']` (seção 37): no menu lateral, entre Financeiro e Configurações, e na folha "Mais" do celular. A tela vem por
`sistema.tela` na primeira vez que a rota `relatorios` ou `relatorios/<id>` abre (`Api.TELAS_SOB_DEMANDA` já tinha `Reports` →
RELATORIOS). Nenhum escopo OAuth novo: os relatórios só leem a planilha pelo mesmo caminho das outras consultas e o CSV é montado no
aparelho.

### 71.2 As rotas

| Rota | Tipo | O que faz |
|---|---|---|
| `relatorio.obter` | Consulta (canônica) | `ReportService.obter(ctx, dados)`, abaixo. Uma leitura validada (`UnitOfWork.read`, `acessoCru`): 2 leituras da Sheets API (a estrutura e o lote), cada aba no máximo uma vez, nenhuma gravação |
| `relatorio.catalogo` | Consulta extra, `semBanco` | `ReportCatalog.serializar()`: `{relatorios: [{id, numero, titulo, descricao, fonte, linha, ordem, datado, agrupamento, colunas, totais, filtros: [definições]}], filtros, tamanho: {padrao, maximo}, motivos}`. Não abre a planilha-banco (0 leituras): o catálogo é do código, igual em todo ambiente |
| `relatorio.exportar` | FUTURA | `NOT_FOUND` com a mensagem da etapa que falta: "A exportação de relatórios pelo servidor (PDF e planilha no Drive) ainda não foi entregue. Por enquanto, use o botão "Baixar CSV" na tela do relatório." (`futura_(fase, modulo, mensagem)`: a rota futura pode ter a mensagem própria). Continua assim, com teste, até a etapa da exportação |

`Api.rotas()` tem 79 rotas: 51 canônicas (1 ainda de fase futura: `relatorio.exportar`) e 28 extras (entrou `relatorio.catalogo`).

### 71.3 `ReportCatalog` (puro, declarativo)

- **Os oito filtros** (07, seção 10), com o campo do pedido, o rótulo e o padrão do 08, seção 13: P (`data_inicio`, `data_fim`; "os últimos
  12 meses até hoje"), D (`data`; "hoje"), Pr (`property_id`; "todas"), Pa (`pasture_id`; "todos"), S (`sexo`; "machos e fêmeas"), C
  (`category_id`; "todas"), An (`animal_id`; "todos"), Pc (`partner_id`; "todos"). `filtro(codigo)`, `filtroDoCampo(campo)`.
- **Cada relatório**: `id`, `numero` (a numeração do 08, seção 13, de 1 a 17; só os que existem aparecem: a lista é do catálogo e cada
  relatório tem fonte em `ReportService`, conferido por teste — nada aparece sem função, §20), `titulo`, `descricao`, `fonte` (a função de
  domínio), `linha` (o que é uma linha), `ordem`, `datado` ('D', 'P' ou null), `agrupamento` (null quando a linha é um registro; `{por,
  rotulo}` quando é um grupo), `filtros` (os códigos aceitos), `colunas` (`{id, rotulo, tipo, casas?}`, tipo ∈ texto, data, inteiro,
  centavos, kg, percentual, razao) e `totais` (`{id, rotulo, tipo, casas, regra}`: CONTAGEM; SOMA com `coluna`; RAZAO com `numerador` e
  `divisor: {parametro, rotulo}`, um parâmetro da configuração).
- `TAMANHO_PADRAO = 50`, `TAMANHO_MAXIMO = 1000`; `MOTIVOS` (o texto de cada motivo de célula vazia).
- `obter(id)`, `listar()`, `serializar()`, `conferir()` (a lista de problemas: id e número únicos, filtros conhecidos e um só de data,
  colunas com tipo conhecido e id único, totais com regra conhecida apontando para colunas numéricas; o teste exige a lista vazia).

### 71.4 `ReportService` (a consulta)

`obter(ctx, dados)` = `UnitOfWork.read(ctx, consultaObter(dados))`. `consultaObter` confere o pedido ANTES de abrir a planilha
(`conferirPedido_`): `id` vazio → VALIDATION `CAMPO_OBRIGATORIO` no campo `id`; relatório fora do catálogo ou sem fonte → NOT_FOUND;
`filtros` que não é objeto → VALIDATION; chave de filtro desconhecida → VALIDATION `CAMPO_DESCONHECIDO` em `filtros.<campo>`; `pagina`
inteira ≥ 1 (padrão 1); `tamanho` inteiro de 1 a 1000 (padrão 50; fora → `FAIXA_INVALIDA`). As abas (`leituras_`) são as do leitor dos
animais, as da fonte e as dos filtros aceitos (PROPRIEDADES com Pr, PARCEIROS com Pc), num lote só.

`lerFiltros(L, def, filtros)`: os filtros aceitos pelas mesmas regras das outras consultas (`InventoryService.lerFiltros`, `conferirData`,
`periodo`): data inválida ou futura e sexo fora de M/F → VALIDATION (no campo `data`, `data_inicio`/`data_fim` ou `sexo`); pasto,
propriedade, categoria, animal ou parceiro inexistente → NOT_FOUND. Filtro preenchido que o relatório não aceita fica de fora, com o aviso
`FILTRO_NAO_APLICAVEL` (um por filtro). Cada aceito volta em `filtros` com `{codigo, rotulo, valores, texto}`, o texto legível (a data em
dd/mm/aaaa, o nome do pasto, "todos"…), na ordem P, D, Pr, Pa, S, C, An, Pc.

**A resposta**: `{id, numero, titulo, descricao, linha, ordem, agrupamento, colunas, linhas (só a página pedida: [{chave, valores:
{coluna: valor | null}, motivos: {coluna: motivo}}]), totais (de TODAS as linhas: [{id, rotulo, tipo, casas, regra, valor, motivo, n,
estimado, coluna | numerador e divisor: {parametro, rotulo, valor}}]), n_linhas, pagina, tamanho, n_paginas, filtros, avisos: [{codigo,
mensagem}], motivo, motivos (a legenda dos motivos usados na página e nos totais), geradoEm (instante ISO UTC), gerado_em_local
("dd/MM/yyyy HH:mm" no fuso da fazenda, `Utils.instanteNoFuso`), fuso, dataVersion}`. Página depois da última → VALIDATION
`FAIXA_INVALIDA` (a consulta sem linha tem 1 página). Os avisos: o do motivo do relatório (`ANTERIOR_AO_MARCO_ZERO`, `SEM_MARCO_ZERO`:
nenhuma linha, todos os totais vazios com o motivo), os dos filtros e os da fonte (no inventário, `COBERTURA` — peso e UA estimados em
parte — e `PARCIAL` — cabeças sem peso fora do peso vivo e da UA). Os totais vêm da fonte (a mesma função de domínio que já faz aquela
conta: uma fonte só para cada número); a célula vazia vem `null` com o motivo (R-14), nunca zero. A soma de nenhuma linha é 0 (zero
cabeças pesam zero), não "vazio".

### 71.5 O relatório 1, Inventário atual

- **Fonte**: `InventoryService.inventarioEm(L, D, filtros)`, a mesma composição da posição do rebanho (`inventario.posicao`) e da Visão
  geral (`dashboard.obter`) — o relatório não refaz conta: os animais no rebanho ao fim do dia D (D padrão hoje; antes do marco zero →
  motivo), com o pasto, a categoria e a idade daquele dia e o peso vigente (`AnimalService.pesoVigente`: PESADO, ESTIMATIVA_VISUAL,
  PESAGEM_VENCIDA — o maior entre a referência da categoria e a última pesagem —, SEM_PESAGEM — a referência —, SEM_PESO).
- **Filtros**: D, Pr, Pa, S e C (08, seção 13). **Ordem**: o código do animal. **Linha**: um animal.
- **Colunas**: Código, Brinco, Nome, Sexo, Categoria, Idade (meses, inteiro), Pasto, Peso vigente (kg, 1 casa), Data do peso, Origem do
  peso ("Pesagem", "Estimativa visual", "Pesagem vencida (estimado)", "Referência da categoria (estimado)", "Sem peso"). Vazias com o
  motivo: o brinco e o nome que o cadastro não tem, a idade sem data de nascimento, o peso e a data do peso sem pesagem nem referência.
- **Totais**: Cabeças (CONTAGEM), Peso vivo total (kg, SOMA de `peso_kg`, 1 casa, `estimado` quando parte do peso é estimada) e UA
  (RAZAO: o peso ÷ `ua_peso_kg`, 2 casas; vazio quando nenhum peso). São os números da posição do rebanho, com o mesmo arredondamento.
- **Os nomes**: o do animal vem do cadastro (sem histórico, seção 46); os da categoria e do pasto são os de hoje (o cadastro renomeado
  muda o rótulo de uma data passada; a linha e o número, não).

### 71.6 A paginação e o CSV com todas as linhas

A resposta de `google.script.run` tem de ficar pequena e o servidor não pode montar o arquivo (a exportação no Drive é outra etapa). O
cliente obtém TODAS as linhas assim (`TelaRelatorios.todasAsLinhas`): pede as páginas de `tamanho.maximo` (1000) linhas, uma por vez, e
confere a `dataVersion` de cada uma com a da primeira. Se mudou no meio (alguém gravou), recomeça UMA vez do começo; mudando de novo,
desiste com CONFLICT "Os dados mudaram enquanto o arquivo era montado (alguém gravou no meio). Tente de novo." e "Tentar de novo". Os
totais do arquivo são os da primeira página (de todas as linhas); a legenda dos motivos junta a de todas as páginas. Medida no harness,
uma página de 1000 linhas do Inventário (nomes de 25 letras) é um envelope de cerca de **303 KB** (310 bytes por linha); a prévia usa
páginas de 50. O teste do navegador força o tamanho máximo para 40 (pelo servidor de teste) e confere as 3 partes, a volta e a desistência.

**O arquivo** (`TelaRelatorios.csv`, por `Exportar.csv`): BOM, ";" e CRLF; o preâmbulo — o título, "Filtros: <rótulo>: <texto>; …",
"Dados de dd/mm/aaaa hh:mm" (o `gerado_em_local`) e uma linha "Aviso: …" por aviso —, uma linha em branco, os rótulos das colunas, uma linha
por linha da consulta (a data em dd/mm/aaaa, o dinheiro em reais com vírgula, o número cru com vírgula decimal, o texto como está; célula
vazia vazia) e, depois de uma linha em branco, o rodapé (`Exportar.csv` ganhou `o.rodape`): "Totais" e uma linha por total do servidor
(`rótulo;valor`, com "estimado" na terceira célula, ou vazio com "(motivo)") e, se houver célula vazia, a legenda "Células vazias;Por quê"
com a coluna e o motivo. O saneamento contra fórmula (`=`, `+`, `-`, `@`, tabulação, retorno, salvo número) é SÓ no arquivo
(`Exportar.celula`, apóstrofo na frente): a tela e o banco ficam com o texto como é. "0012" vai como o texto `0012` (o Excel em pt-BR abre
o CSV como texto por coluna só com importação; a célula não vira fórmula `="0012"`, que seria o que o saneamento existe para impedir).
Nome do arquivo: `relatorio-<NN>-<id>-<aaaa-mm-dd>.csv`.

### 71.7 A tela (`Reports.html`, sob demanda, 14 KB)

- `relatorios`: a lista do catálogo (`relatorio.catalogo`, guardado na memória da página), cada um com o número do 08, seção 13, o título
  e a descrição. Só os relatórios que existem.
- `relatorios/<id>`: os filtros que o relatório aceita (datas para D e P — De/Até —, listas do `Store` para Pr, Pa, S, C, An e Pc, com o
  desativado marcado), o padrão do 08 escrito ("Vazio = hoje.", "Todos (todas)"); "Ver relatório" pede a página 1 de 50; a prévia mostra
  os filtros aplicados (o texto do servidor), os avisos, os totais do servidor (`dd[data-total]`, "(estimado)" ou "— (motivo)"), a tabela
  com a primeira coluna fixa (`position: sticky`) que rola de lado dentro da caixa dela (`.tabela-relatorio-rolagem`, `position:
  relative` para conter o texto oculto das células), a célula vazia como "— (motivo)", e "Anterior"/"Próxima" pelo servidor. "Baixar CSV"
  (desligado sem linhas) monta o arquivo com todas as linhas (71.6), com o progresso por parte, e diz "Arquivo <nome> com N linhas (dados
  de …)". Os filtros escolhidos ficam enquanto a página está aberta (a URL leva só a tela e o id, §17).
- Estados: carregando (o esqueleto), vazio ("Nenhuma linha com estes filtros." ou o motivo do relatório; o CSV desligado), recusa (o
  campo do detalhe marcado com `aria-invalid` e o foco nele), falha de rede, QUOTA (a espera de 10, 20 e 30 s da `Cliente.consulta` e a
  mensagem da consulta), relatório fora da lista (sem pedir nada ao servidor). O aparelho não calcula: só formata, pagina pelo servidor e
  monta o arquivo (o lint `cliente.naocalcula` passa).

### 71.8 Os oráculos reutilizáveis (`tests/apoio-relatorios.js`)

Para qualquer id do catálogo, sem saber nada do relatório além do catálogo e da resposta:

1. **Totais** (`oraculoTotais`): `n_linhas` = as linhas das páginas; CONTAGEM = o número de linhas; SOMA = a soma da coluna arredondada nas
   casas do total (vazio quando há linha e nenhum valor; 0 sem linha); RAZAO = a soma ÷ o divisor da resposta; total vazio só com o
   motivo, nunca com valor e motivo; célula vazia só com o motivo (R-14); número onde a coluna é numérica, inteiro em inteiro e centavos,
   data em aaaa-mm-dd.
2. **Paginação** (`oraculoPaginacao`): com os tamanhos 1, 2, 3, 7 e 50 (os que dão até 40 páginas), as páginas juntas = a consulta inteira
   na mesma ordem e com o mesmo conteúdo, `n_paginas` certo, cada página ≤ tamanho, os mesmos totais em toda página, a página depois da
   última recusada com VALIDATION, e a mesma consulta de novo dá o mesmo.
3. **Viagem no tempo** (`oraculoTempo`, `oraculoTempoDepois`): em D, o relógio adiantado 400 dias não muda a resposta (sem a hora); em D =
   hoje, sem a data e com a data dão o mesmo; fatos com data depois de D (pesagem, transferência, morte) e cadastro novo (pasto) não mudam
   D.
4. **Pureza** e 5. **orçamento de leituras** (`oraculoPurezaEOrcamento`): cada página medida — no máximo 2 leituras da Sheets API, cada aba
   lida no máximo uma vez (`porAba`, que o medidor do harness ganhou), nenhuma gravação da Sheets API nem do Drive, nenhuma escrita na
   planilha e a mesma versão dos dados.
6. **CSV × obter** (`oraculoCsv`): BOM e CRLF; o preâmbulo (título, filtros, "Dados de", avisos); os rótulos; uma linha do arquivo por linha
   da consulta, cada célula = o valor do servidor no formato do tipo; os totais e o motivo; nenhuma célula que o Excel leria como fórmula.

`todosOsOraculos(s, id, filtros, o)` roda os seis. `tests/relatorios.test.js` percorre o catálogo inteiro com eles (sem e com filtro, hoje e
numa data passada) e, num teste à parte, prova que cada um acusa o relatório errado (`comDefeito` troca o `ReportService.obter` do
servidor): uma cabeça a mais no total, a célula vazia sem o motivo, a página 2 invertida, a data de hoje na resposta de uma data passada,
a consulta que escreve uma aba, a consulta lida duas vezes no mesmo pedido, o CSV com a célula "=" sem o apóstrofo, com uma linha a menos
ou sem o BOM. O relatório novo entra nos oráculos sem teste novo: basta estar no catálogo.

### 71.9 O teste aleatório

`tests/apoio-fuzz.js`: `oraculoRelatorios(sis, S, k)`, depois de todo passo que grava (e no primeiro), com marco zero: para cada relatório
do catálogo, hoje e na data passada do passo (`dataDoCustoPassado`), todas as páginas de 1000 medidas (falhas `RELATORIO:RECUSA`,
`RELATORIO:COTA` — mais de 2 leituras, gravação ou aba repetida), os totais (`RELATORIO:TOTAIS`, o oráculo 1), os mesmos totais em toda
página e, num dos dias, as páginas de outro tamanho (2 a 4 páginas) juntas = a consulta inteira (`RELATORIO:PAGINAS`); no Inventário, o
replay do modelo (`presenca`) — os animais no rebanho em D e o nome do pasto — (`RELATORIO:INVENTARIO_REPLAY`), a ordem do código
(`RELATORIO:ORDEM`) e os totais = os da posição do rebanho (`RELATORIO:UMA_FONTE`); e a pureza (`RELATORIO:PUREZA`). Na viagem no
tempo e no b4 da correção sem mudança, o grupo `rel` (as unidades `rel`, `rel:F` e `rel:P` sem a hora e a legenda; as linhas por animal
`rel|<id>`), com `CADASTROS_TEMPO.rel` = categoria, pasto e o leitor do inventário.

### 71.10 A cota

`tests/cota.orcamento.test.js` (folga zero): `consulta relatorio.obter` = 2 leituras, 0 gravações (com o filtro de pasto); `consulta
relatorio.catalogo` = 0 (não abre a planilha). Na tabela da seção 69.1, a linha "consulta" vale para `relatorio.obter` (até 2) e
`relatorio.catalogo` fica fora (0).

### 71.11 Decisões

- **Uma consulta para todos os relatórios** (`relatorio.obter`), com o catálogo declarativo e uma fonte por relatório; o relatório novo é
  uma entrada no catálogo e uma função de fonte, e os oráculos o cobrem sozinhos.
- **O catálogo por rota própria e sem banco** (`relatorio.catalogo`), em vez de ir no `sistema.bootstrap`: não pesa na carga inicial
  nem na página inicial, e a tela sob demanda o pede quando abre.
- **O CSV no aparelho, em partes de 1000 linhas com a versão conferida**, em vez de uma resposta única: cada resposta fica em cerca de
  300 KB, e o arquivo nunca mistura linhas de dois estados do banco.
- **O saneamento só no arquivo** e "0012" como texto simples (não `="0012"`).
- **Os totais do servidor**, também no arquivo; a soma de nenhuma linha é 0, e o total sem dado é vazio com o motivo.
- **`relatorio.exportar` segue FUTURA**, com a mensagem que manda usar o "Baixar CSV".

### 71.12 Testes com a expectativa mudada de propósito

- `tests/api.test.js`: o exemplo de rota futura passou a ser `relatorio.exportar` (com a mensagem nova); a lista de módulos inclui
  RELATORIOS; `catalogo.fase` = 5.
- `tests/events.test.js`: `FASE_ATUAL` = 5 (e `tiposAtivos()` = `tiposAtivos(4)`); `modulosAtivos()` inclui RELATORIOS
  (`modulosAtivos(4)` é a lista antiga); RELATORIOS com tela, sob demanda e rotas.
- `tests/financeiro.caixa.test.js`: `relatorio.obter` sem id → VALIDATION, com `{id: 'inventario'}` responde; `relatorio.exportar`
  NOT_FOUND.
- `tests/telas.sobdemanda.test.js`: `Reports` servida (as rotas `relatorios` e `relatorios/:id`), na lista dos módulos entregues, fora da
  página inicial; o bootstrap traz RELATORIOS.
- `tests/ui/interface.test.js`: o menu lateral e a folha "Mais" com "Relatórios" antes de "Configurações"; a rota de módulo inativo
  ("ainda não foi entregue") passou a ser a de uma tela de teste de um módulo fora do catálogo (nenhum módulo do catálogo ficou inativo).
- `tests/ui/sobdemanda.test.js`: "Relatórios" no menu; a rota sem tela é uma rota desconhecida; a dos relatórios pede `Reports` uma vez.

### 71.13 Números

- **Teste aleatório com o relatório**: as 46 sementes fixas × 60 passos (1.773 aceitos, 782 recusados, 0 falhas) e **120 sementes novas
  × 60 passos**: 15000000 a 15000099 (3.825 aceitos, 1.713 recusados, **0 falhas**) e 15000100 a 15000119 com a cobertura (711 aceitos,
  354 recusados, 0 falhas; 1.336 consultas do Inventário conferidas, 668 hoje e 668 numa data passada contra o replay do modelo e a
  posição do rebanho; 521 paginações de outro tamanho conferidas).
- **`npm test`** (a última execução, com o código final): **1.166 testes, 1.166 passaram, 0 falharam** (1.586,7 s); dentro dele, as 46
  sementes fixas × 60 passos: 1.773 aceitos, 782 recusados, 0 falhas.
- **`npm run ui:check`** (a última execução): estática verde (a página inicial montada com **375 KB** de 450 KB; sob demanda, Import 48
  KB, Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 89 KB, **Reports 14 KB**, Events 31 KB e Settings 41 KB, de 150 KB cada)
  e **281 testes de navegador, 281 passaram, 0 falharam** (695,3 s).
- **Tamanho de uma página de 1000 linhas** (medido no harness, nomes de 25 letras): 310.214 bytes de envelope (303 KB).

## 72. Fase 5, relatórios 2 a 9 (E5.2, primeira metade) — `ReportCatalog` (as entradas 2 a 9; as regras CONTAGEM com `se`, CONTAGEM_DISTINTA, MEDIA e FONTE com `explicacao`; `subtotais`; `estimavel`; `calcularTotal`; os motivos novos; `conferir()`), `ReportService` (`totalDe_`, `subtotais_`, `ESCOLHA_O_ANIMAL`), `ReportSources` (novo: as oito fontes), `PastureService` (`pastosEm`, `leiturasConsulta`), `Timeline` (`passos`), `AnimalService` (`eventosDoAnimal`), `WeightService` (`permanencias`, `gmdDaPesagem`, `ganhosDoPeriodo`), `FinancialService` (`precosMedios`), `EventService` (`totaisDaVenda`; `resumoVenda_` pela regra única), `InventoryService` (`propriedadeDe`, `compor` reaproveitados), `Reports` (os subtotais, a explicação do total da fonte); `tests/relatorios.2a9.test.js` (novo), `tests/ui/relatorios.2a9.test.js` (novo), `tests/apoio-relatorios.js` (`esperadoDoTotal` com as regras novas, `massaRelatorios`), `tests/apoio-fuzz.js` (`ESPECIFICOS_RELATORIO`, o grupo `rel2` da viagem no tempo e do b4), `tests/cota.orcamento.test.js`, `tests/ui/relatorios.test.js`

### 72.1 O que entrou

Oito relatórios da tabela do 07, seção 10, cada um uma entrada no catálogo (seção 71.3) e uma fonte em `ReportSources`, pela mesma
consulta `relatorio.obter` (nenhuma rota nova: `Api.rotas()` continua com 79; nenhum escopo OAuth novo; a tela é a mesma
`Reports.html`). Cada número vem da função de domínio que já faz aquela conta para outra tela (uma fonte só); o que a função não dá
pronto sai das linhas pela regra do catálogo (`ReportCatalog.calcularTotal`, uma regra de arredondamento: a conta crua e um
arredondamento no fim). Só os eventos que valem entram: o estornado, o substituído e o próprio estorno ficam fora; o corrigido vem na
versão de hoje. Célula vazia vem `null` com o motivo (R-14); dinheiro em centavos inteiros.

| Nº | id | Filtros | Uma linha é | Colunas | Totais (regra) | Fonte |
|---|---|---|---|---|---|---|
| 2 | `pastos` | D, Pr | um pasto ao fim do dia; e, por propriedade, os animais sem pasto | propriedade, pasto, área (ha), machos, fêmeas, cabeças, peso vivo (kg), peso estimado (% das cabeças com peso), UA, UA/ha, ocupação, ocupação por (UA/ha ou cabeças) | área, machos, fêmeas, cabeças, peso vivo (SOMA; o peso `estimavel`), UA (RAZAO: Σ peso ÷ `ua_peso_kg`, `estimavel`); subtotais por propriedade | `PastureService.pastosEm` (os cartões de `pasto.listar` e do painel do pasto: `InventoryService.compor` e `PastureService.lotacao`); os sem pasto por `InventoryService.compor` |
| 3 | `movimentacoes` | P, Pr, Pa, An | uma movimentação de um animal (entrada, saída ou mudança de pasto) | data, tipo, animal, origem, destino, efeito (+1, −1, 0 no recorte) | entradas (CONTAGEM `se` efeito = 1), saídas (CONTAGEM `se` efeito = −1), saldo (SOMA do efeito) | `Timeline.passos` (o replay da linha do tempo, a regra do inventário em D) |
| 4 | `historico` | An | um evento do animal (ou um lançamento rateado a ele sem evento próprio) | data, evento, detalhe (em palavras), peso (kg), valor do animal | linhas (CONTAGEM), custo acumulado (FONTE) | `AnimalService.eventosDoAnimal` (o bloco I da ficha) e `Custos.blocoFicha` (o bloco H) |
| 5 | `nascimentos` | P, Pr, Pa, S | uma cria de um parto (viva ou natimorta) | data, mãe, pai, cria, nasceu (Vivo/Natimorto), sexo, peso ao nascer (kg) | partos (CONTAGEM_DISTINTA pelo evento), nascidos vivos e natimortos (CONTAGEM `se`) | os partos vigentes (REPRODUCAO) e as crias da linha do tempo |
| 6 | `compras` | P, Pr, Pc | uma compra (o evento, na versão que vale) | data, fornecedor, cabeças, peso vivo, forma do preço, base do peso, valor dos animais, frete, outros custos, custo total, preço médio por cabeça e por kg vivo | compras (CONTAGEM), cabeças, valor dos animais, frete, custo total (SOMA) | COMPRAS (a negociação gravada) e `FinancialService.precosMedios` |
| 7 | `vendas` | P, Pr, Pc | uma venda (o evento, na versão que vale) | data, comprador, cabeças, peso vivo, carcaça, rendimento e o tipo dele, valor bruto, receita, deduções, R$/@ e a base do R$/@ | vendas (CONTAGEM), cabeças, valor bruto, receita, deduções (SOMA) | VENDAS, `EventService.totaisDaVenda` (a conta do detalhe do evento: `FinancialService.totaisVenda`) e `FinancialService.precosMedios` com a arroba GUARDADA na venda |
| 8 | `pesagens` | P, Pr, Pa, S, C, An | uma pesagem de um animal | data, animal, peso (kg), método, ganho (kg), dias, GMD (kg/dia) | pesagens (CONTAGEM), animais (CONTAGEM_DISTINTA pelo animal), peso médio (MEDIA) | `WeightService.serie` (a curva de peso da ficha) e `WeightService.gmdDaPesagem` (o GMD da ficha e do modo curral) |
| 9 | `desempenho` | P, Pr, Pa, S | uma categoria | categoria, animais com ganho medido, cabeças e peso médio no início, cabeças e peso médio no fim, GMD | n geral, peso médio inicial e final gerais e GMD geral (FONTE); cabeças no início e no fim (SOMA) | `WeightService.ganhosDoPeriodo` (a conta dos grupos de `peso.desempenho`) e `InventoryService.compor` no início e no fim |

### 72.2 O catálogo: as regras novas

- **CONTAGEM com `se: {coluna, valor}`**: só as linhas com aquele valor na coluna (as entradas, as saídas, os nascidos vivos).
- **CONTAGEM_DISTINTA**: os grupos distintos das linhas (o `grupo` que a fonte põe em cada linha: o parto no relatório 5, o animal no 8).
- **MEDIA**: a soma ÷ o número de valores da coluna, arredondada uma vez; nenhum valor → `null` com o motivo.
- **FONTE com `explicacao`**: o número que só a função de domínio sabe fazer e que não sai das linhas (o custo acumulado do bloco H; o
  GMD geral, que conta um animal que mudou de categoria uma vez; o peso médio geral do recorte inteiro). A tela mostra a explicação no
  `title` do rótulo; os oráculos conferem a forma, e o valor é conferido pelos testes de consistência (72.7).
- **`subtotais: {por, rotulo}`**: os mesmos totais por grupo de linhas (o valor da coluna `por`), pela mesma regra, na ordem da primeira
  linha de cada grupo; um total FONTE não entra num relatório com subtotais (o subtotal sai das linhas). A resposta ganhou `subtotais:
  {por, rotulo, grupos: [{valor, n_linhas, totais: [{id, valor, motivo, n, estimado}]}]}` (null sem subtotais).
- **`estimavel`**: o total vem `estimado: true` quando alguma linha somada tem parte estimada (o peso vivo e a UA do relatório 2).
- **`conferir()`** acusa ainda: total repetido ou não numérico, `se` em regra que não é CONTAGEM ou em coluna que não existe, FONTE sem
  `explicacao`, FONTE com subtotais, subtotais sem coluna de texto ou sem rótulo. O teste exige a lista vazia.
- **Motivos novos** (`MOTIVOS`): ESCOLHA_O_ANIMAL, SEM_PROPRIEDADE, SEM_AREA, SEM_CAPACIDADE, FORA_DO_REBANHO, SEM_DETALHE,
  SEM_PESO_NO_EVENTO, SEM_VALOR_NO_EVENTO, NATIMORTO, SEM_PAI, SEM_PESO_AO_NASCER, SEM_PARCEIRO, SEM_PESO_NA_NEGOCIACAO, SEM_CARCACA,
  SEM_RENDIMENTO, SEM_ARROBAS, SEM_PARAMETROS_DA_VENDA, PARAMETROS_QUEBRADOS, PESAGEM_ESTIMADA, PRIMEIRA_PESAGEM, OUTRA_NO_MESMO_DIA,
  INTERVALO_CURTO, N_MINIMO, SEM_GANHO_MEDIDO, SEM_AQUISICAO, NAO_SE_APLICA, SEM_CABECAS ("nenhuma cabeça na data") e SEM_PESO_DA_UA
  ("sem o peso da UA nas configurações"), cada um com a frase do produtor.
- O texto `fonte` de cada relatório nomeia funções que existem: um teste extrai cada `Objeto.funcao` do texto e confere que é uma
  função no código (achado ao escrever esta seção: o relatório 9 citava `WeightService.desempenhoNoPeriodo`, nome que não existe; o
  certo é `ganhosDoPeriodo`; o teste falhou antes do conserto).

### 72.3 As regras de cada relatório

- **2, Inventário por pasto (D, Pr)**: os cartões da lista de pastos em D (as mesmas cabeças, machos, fêmeas, peso vivo, UA, UA/ha e
  ocupação de `pasto.listar` e de `pasto.painel`); o pasto vazio em D tem peso 0 de verdade (zero cabeças pesam zero) e a parte
  estimada vazia com SEM_CABECAS; cabeças sem peso nenhum → peso, UA e UA/ha vazios com SEM_VALOR_DE_REFERENCIA (não "dados
  insuficientes"); UA sem `ua_peso_kg` → SEM_PESO_DA_UA; pasto sem área → UA/ha e área vazias com SEM_AREA; sem capacidade → ocupação
  vazia com SEM_CAPACIDADE. Os animais sem pasto em D entram numa linha por propriedade (a da entrada deles,
  `InventoryService.propriedadeDe`), com SEM_PASTO nas colunas do pasto. Avisos COBERTURA (linhas com peso estimado em parte) e PARCIAL
  (cabeças sem peso fora do peso vivo e da UA). Subtotais por propriedade.
- **3, Histórico de movimentações (P, Pr, Pa, An)**: cada passo do replay (`Timeline.passos`) com data no período que muda a presença ou
  o pasto do animal; efeito no recorte (+1 quando passa a estar no rebanho, na propriedade ou no pasto do filtro; −1 quando deixa; 0 no
  movimento dentro do recorte). O saldo do período = as cabeças do recorte no fim − as da véspera do início (teste e fuzz). A
  transferência estornada não aparece.
- **4, Histórico individual (An)**: sem o animal no filtro, nenhuma linha, o motivo ESCOLHA_O_ANIMAL e o aviso "Escolha o animal no
  filtro para ver o histórico dele."; com ele, os eventos do bloco I da ficha (o estornado e o estorno fora; o corrigido na versão de
  hoje), o peso registrado no evento e o valor do animal no evento (as alocações dele, pelo rateio de hoje, sem as despesas de venda), e
  os lançamentos rateados a ele sem evento próprio. O **detalhe em palavras**: o subtipo; o parto ("cria da 101" na cria; "pariu: 1 cria
  viva (401) e 1 natimorto" na mãe); o pasto ("pasto: Pasto A", "pasto: Pasto B → Pasto A", "saiu do pasto: Pasto C"); as correções de
  cadastro com o rótulo do campo e os valores legíveis ("Mudar a categoria · Categoria: automática → Boi"; "Certeza do nascimento:
  Confirmada → Estimada"), nunca o identificador; a descrição. O custo acumulado é o do bloco H (FONTE); com a entrada sem valor, vazio
  e o aviso PARCIAL; o rateio depois da saída traz o aviso RATEIO_DEPOIS_DA_SAIDA (a nota do bloco H).
- **5, Nascimentos (P, Pr, Pa, S)**: uma linha por cria viva (as linhas CRIA da linha do tempo, com o sexo e o peso da pesagem do parto)
  e uma por natimorto (REPRODUCAO, `qtd_natimortos`; sem cadastro: cria vazia com NATIMORTO); o pasto e a propriedade são os da cria no
  nascimento (o natimorto, o das crias vivas do parto ou o da mãe naquele dia); com o filtro de sexo, os natimortos (sem sexo) ficam fora.
- **6, Compras (P, Pr, Pc)**: a negociação gravada (COMPRAS) da compra que vale; o frete e os outros custos vazios na planilha são zero
  de verdade (o custo total os soma); os preços médios por cabeça e por kg vivo pela regra única (`FinancialService.precosMedios` sobre o
  valor dos animais). **A compra não tem R$/@**: a compra não guarda os parâmetros da arroba do dia como a venda (72.8).
- **7, Vendas (P, Pr, Pc)**: o bruto, a receita (bruto − desconto) e as deduções são os de `totais_venda` do detalhe do evento
  (`EventService.totaisDaVenda`, as mesmas funções); o R$/@ é o de `FinancialService.precosMedios` com a arroba e o rendimento padrão
  **guardados na venda** (`parametros_arroba` do payload; seção 68), nunca os de hoje: mudar a arroba nas configurações não muda a venda
  (teste). Base do R$/@: "@ de carcaça", "@ negociada a N%", "@ estimada a N%" ou "@ estimada pelo rendimento padrão de N% (só
  referência)". Venda sem os parâmetros guardados → R$/@ vazio com SEM_PARAMETROS_DA_VENDA; mexidos à mão →
  PARAMETROS_QUEBRADOS; sem arrobas → SEM_ARROBAS. A tela de venda (`resumoVenda_`) passou a usar a mesma `precosMedios` (antes, a conta
  estava escrita lá).
- **8, Pesagens (P, Pr, Pa, S, C, An)**: as pesagens da curva de peso da ficha (`WeightService.serie`) sobre os fatos até o fim do
  período; o ganho, os dias e o GMD do intervalo que termina nela por `WeightService.gmdDaPesagem` (só entre pesagens individuais da
  mesma permanência, a última de cada dia, com o intervalo mínimo; nunca antes do marco zero); o vazio diz por quê (PESAGEM_ESTIMADA,
  PRIMEIRA_PESAGEM, OUTRA_NO_MESMO_DIA, INTERVALO_CURTO). O pasto, a propriedade e a categoria do filtro são os do animal no dia da
  pesagem (o pasto antes das saídas do dia).
- **9, Desempenho por categoria (P, Pr, Pa, S)**: por categoria (a categoria do animal no início de cada intervalo), o n com ganho
  medido e o GMD de `WeightService.ganhosDoPeriodo` (a mesma conta dos grupos de `peso.desempenho`, com o n mínimo: abaixo dele, GMD vazio
  com N_MINIMO), e as cabeças e o peso médio no início e no fim (`InventoryService.compor`: SEM_CABECAS sem cabeça;
  SEM_VALOR_DE_REFERENCIA com cabeças sem peso). O geral (FONTE) conta o animal que mudou de categoria uma vez.

### 72.4 As funções de domínio reaproveitadas (uma fonte só)

`PastureService.pastosEm(L, data, {property_id})` → `{presentes, cartoes}` (a lista de pastos passou a chamar a mesma função) e
`leiturasConsulta()`; `Timeline.passos(linhasDoAnimal)` → `[{linha, antes, depois}]` (o estado do animal antes e depois de cada linha);
`AnimalService.eventosDoAnimal` (o bloco I); `WeightService.permanencias`, `gmdDaPesagem` (exportadas) e `ganhosDoPeriodo(L, de, ate,
f)`; `FinancialService.precosMedios(o, pa)` (a regra única dos preços médios: a prévia e o resumo da venda, os relatórios 6 e 7);
`EventService.totaisDaVenda(repo, ev)` (os totais do detalhe do evento numa leitura). Nenhuma conta nova de domínio foi escrita para os
relatórios: as fontes só montam as linhas.

### 72.5 A viagem no tempo (seção 46)

Os relatórios com data (2 em D; 3, 5 a 9 com o fim do período) usam só fatos até a data e o cadastro como a seção 46 manda: o pasto
vazio cadastrado depois de D não aparece no relatório 2 em D; a venda usa os parâmetros da arroba guardados nela. Teste (oráculo
`R.oraculoTempo` e o "depois"): pasto, parceiro, compra, pesagem e transferência registrados depois de D não mudam nenhum dos sete em D;
a transferência retroativa (data antes de D, registrada depois) muda só o Inventário por pasto e o Histórico de movimentações. No fuzz,
o grupo `rel2` compara os sete em D antes e depois dos fatos sorteados (72.9).

### 72.6 A tela

A mesma `Reports.html` (seção 71.7): os filtros de cada relatório saem do catálogo (o período em dois campos, De e Até); os subtotais
do servidor numa tabela própria (`[data-subtotais-relatorio]`, uma linha `tr[data-grupo]` por grupo, a primeira coluna fixa, rola de lado
no celular), "(sem propriedade)" no grupo vazio; o total FONTE com a explicação no `title`; o CSV ganhou o bloco "Subtotais por
<rótulo>" depois dos totais. O aparelho só formata (o lint `cliente.naocalcula` passa).

### 72.7 Os testes

- `tests/relatorios.2a9.test.js` (novo, 23 testes) sobre `massaRelatorios` (em `tests/apoio-relatorios.js`, descrita fato a fato: dois
  pastos e uma propriedade a mais, dois partos com natimorto, pesagens com intervalo curto, estimada, corrigida e estornada, duas compras
  com uma corrigida, a transferência estornada, um rateio, uma venda por arroba de carcaça com Funrural, uma morte): para cada relatório o
  valor esperado calculado à mão (linhas, totais, subtotais, cada célula vazia com o motivo), os filtros, o estornado e o substituído fora
  e o corrigido na versão de hoje; a consistência com a tela que faz a mesma conta (2 × `pasto.listar`, `pasto.painel` e
  `inventario.posicao`; 3 × a posição no fim e na véspera; 4 × a ficha, blocos I e H e a curva de peso; 5 × o parto e a ficha da cria;
  6 × `evento.listar`, `evento.obter` e o custo de aquisição da ficha; 7 × `totais_venda`; 8 × a série e os intervalos da ficha; 9 ×
  `peso.desempenho`); a viagem no tempo (72.5); os seis oráculos genéricos em 20 casos (com e sem filtros, hoje e numa data passada); a
  fonte declarada (72.2).
- `tests/ui/relatorios.2a9.test.js` (novo, 4 testes de navegador, a 1280 e a 360 px): Inventário por pasto (os filtros D e Pr, os
  totais do servidor, o vazio com o motivo, os subtotais por propriedade, o filtro de propriedade, o CSV = `relatorio.obter` com os
  subtotais) e Pesagens e Vendas (o período, o GMD vazio com o motivo, os totais; o R$/@ com a base), sem rolagem lateral da página.
- `tests/cota.orcamento.test.js` (folga zero): `consulta relatorio.obter (pastos|movimentacoes|historico|nascimentos|compras|vendas|
  pesagens|desempenho)` = 2 leituras, 0 gravações, cada uma com um filtro.

### 72.8 Decisões

- **Os motivos de vazio mais precisos que "dados insuficientes"**: SEM_CABECAS (o pasto ou a categoria sem cabeça na data),
  SEM_VALOR_DE_REFERENCIA (cabeças sem pesagem e sem peso de referência) e SEM_PESO_DA_UA (a UA sem o parâmetro), pela função
  `motivoDoPeso_` sobre o motivo da composição; o teste falhou antes (vinha DADOS_INSUFICIENTES).
- **O detalhe do histórico em palavras** (os nomes do pasto, da categoria e do animal; datas em dd/mm/aaaa; listas pelo rótulo),
  nunca o identificador; o teste falhou antes (vinha "categoria_manual_id: — → <identificador>" e o parto sem detalhe).
- **A compra sem R$/@**: a compra não guarda os parâmetros da arroba; calcular com os de hoje mudaria o passado (seção 46). Fica para
  quando a compra os guardar.
- **O frete vazio da compra é zero** (o custo total o soma; a planilha grava vazio quando não há frete), enquanto o peso vazio é
  SEM_PESO_NA_NEGOCIACAO.
- **Os animais sem pasto no relatório 2** numa linha por propriedade, para que a soma das cabeças feche com a posição do rebanho.

### 72.9 O teste aleatório

- `oraculoRelatorios` (seção 71.9) já percorre o catálogo inteiro; ganhou `ESPECIFICOS_RELATORIO`, a conferência de cada relatório com a
  tela que faz a mesma conta sobre a base sorteada: pastos × cartões de `pasto.listar` e × a posição; saldo das movimentações × posição
  no fim − véspera; partos, compras e vendas × os lançamentos que valem do período (`evento.listar`), o custo total da compra e os totais
  da venda × `evento.obter`; hoje, as pesagens de dois animais × a curva de peso da ficha; o desempenho geral e por categoria ×
  `peso.desempenho`. Contadores de cobertura: "relatórios: pastos × pasto.listar e × posição", "relatórios: movimentações × posição",
  "relatórios: nascimentos × lançamentos", "relatórios: compras × lançamentos e detalhe", "relatórios: vendas × lançamentos e detalhe",
  "relatórios: pesagens × curva de peso da ficha", "relatórios: desempenho × peso.desempenho".
- O grupo `rel2` da viagem no tempo (`bateriaTempo`, bloco 15; `CADASTROS_TEMPO.rel2`) e do b4 (`GRUPOS_B4`): os sete relatórios com
  data em D, todas as páginas, comparados antes e depois dos fatos de depois de D ("viagem no tempo: relatórios 2 a 9 comparados em D").

### 72.10 A cota

Cada relatório: 2 leituras da Sheets API (a estrutura e o lote; cada aba no máximo uma vez), 0 gravações, medido com folga zero
(72.7). Na tabela da seção 69.1, a linha "consulta" vale para os oito (até 2).

### 72.11 Testes com a expectativa mudada de propósito

- `tests/ui/relatorios.test.js`: a lista da tela tem os nove relatórios (`TODOS`) em vez de só o 1; o relatório de teste injetado
  passou do número 7 para o 17 (o 7 agora é Vendas), com o título "17. Relatório de teste" e o arquivo
  `relatorio-17-teste-2026-11-13.csv`.

### 72.12 Números

- **Teste aleatório com os relatórios 2 a 9**: **106 sementes novas × 100 passos** (15720000 a 15720105): 6.636 aceitos, 3.002 recusados,
  **0 falhas nos oráculos dos relatórios**; cobertura: 12.562 conferências de cada relatório 2, 3, 5, 6, 7 e 9 com a tela que faz a mesma
  conta (pastos × `pasto.listar` e a posição; movimentações × a posição; nascimentos, compras e vendas × os lançamentos e o detalhe;
  desempenho × `peso.desempenho`), 6.281 das pesagens com a curva de peso da ficha (só hoje), 6.281 do histórico pelos oráculos
  genéricos, 26.559 paginações conferidas e 10.815 comparações da viagem no tempo dos relatórios 2 a 9 em D. Seis sementes (15720042,
  15720046, 15720050, 15720077, 15720098 e 15720100) pararam no oráculo do painel da etapa E5.1 (`DASHBOARD:PARTICAO`: em
  `custos_operacionais`, fêmeas + machos + não atribuído difere do total por 1 a 7 centavos, por exemplo 14.409 + 14.409 + 0 ≠ 28.819 com
  a propriedade no filtro); é da outra etapa (seção 73) e não foi mexido aqui. As outras 100 rodaram inteiras.
- **`npm test`** (a última execução, com o código desta etapa): **1.201 testes, 1.201 passaram, 0 falharam** (1.684,4 s).
- **`npm run ui:check`** (a última execução): estática verde (a página inicial montada com **389 KB** de 450 KB; sob demanda, Import 48
  KB, Weights 64 KB, Health 24 KB, Reproduction 67 KB, Financial 89 KB, **Reports 15 KB**, Events 31 KB e Settings 41 KB, de 150 KB cada)
  e **289 testes de navegador, 289 passaram, 0 falharam** (789,0 s).

## 73. Fase 5, E5.1: o painel completo da tela Início (os 16 itens, as 9 séries e os 6 filtros do dashboard) — `DashboardService` (novo), `Api` (`dashboard.obter` → `DashboardService.consultar`), `InventoryService` (`visaoGeral` e `consultaVisaoGeral` saíram; `presentes` com a memória do leitor; exportadas `casa`, `propriedadeDe`, `contarCategorias`, `porPasto`, `meses`, `fluxos`, `somarFluxos`), `Conciliacao` (`recorte`), `Patrimonio` (`estimado` exportado), `WeightService` (`evolucao`; `pesagensNoFiltro_` e `evolucaoMensal_`, a regra única com `peso.desempenho`), `TestRunner` (`t.titulos` pelos totais de `financeiro.titulos`), `Dashboard` (a tela, reescrita), `Components` (`UI.grafico` com `insuficiente`), `Styles` (as faixas do painel); `scripts/medir-painel.js` (novo); `tests/dashboard.test.js` (novo), `tests/ui/painel.test.js` (novo), `tests/ui/apoio-painel.js` (novo), `tests/apoio-fuzz.js` (`oraculoDashboard`), `tests/cota.orcamento.test.js` e os testes com a expectativa mudada de propósito (73.10); os achados do teste aleatório (73.11): `Conciliacao` (`recorte`, a parte do mês pelo maior resto), `HealthService` (`carenciaEm`, o empate pela ordem do dia), `EventService` (o aviso CARENCIA_ATIVA da venda) e `tests/fase4.fuzz.regressoes.test.js`

### 73.1 A rota

`dashboard.obter` (consulta canônica; era a "Visão geral" da E2.8, seção 46) passa a ser `DashboardService.consultar(ctx, dados)` =
`UnitOfWork.read` com `acessoCru` e todas as abas num lote só (`DashboardService.leituras()`: as da posição, as da `Conciliacao`, as do
`Patrimonio` e as das pesagens): **2 leituras da Sheets API** (a estrutura e o lote), cada aba uma vez, nenhuma gravação — com e sem
filtro, de 12 e de 60 meses (`tests/cota.orcamento.test.js`, folga zero: `consulta dashboard.obter`, `(filtros)` e `(60 meses)`; e
`tests/dashboard.test.js`). Nenhum escopo OAuth novo.

`dados`: `{data_inicio?, data_fim?, property_id?, pasture_id?, sexo?, category_id?}` — os 6 filtros do 07, seção 9 (Di, Df, Pr, Pa, S, C).
Padrão: Df = hoje; Di = o dia 1 do mês 11 meses antes de Df (os últimos 12 meses, 08, seção 11). Recusas (as mesmas da posição e da visão
geral: `InventoryService.periodo` e `lerFiltros`): data inválida ou depois de hoje, Di depois de Df, mais de 120 meses
(`VALOR_FORA_DA_FAIXA`, o limite do demonstrativo) e sexo fora de M/F → VALIDATION no campo; pasto, propriedade ou categoria que não
existe → NOT_FOUND.

Resposta: `{geradoEm, marco_zero, motivo, mensagem, periodo: {inicio, fim, inicio_efetivo, parcial, motivo, meses, etiqueta}, filtros,
itens: {16 itens}, series: {9 séries}}`. Cada item segue o P9: `{numero, tipo ('P' posição em Df | 'F' fluxo no período), valor (null com
o motivo), motivo, n, etiquetas, data | de e ate, ...}`; valor null sem motivo é `DADOS_INSUFICIENTES`. Os títulos a pagar e a receber e a
contagem por situação cadastral (que a Visão geral trazia) saíram: não são itens da matriz; os títulos estão em `financeiro.titulos` (aba
"A pagar e a receber") e os vencidos e a vencer, nos alertas (`alerta.listar`). Isto substitui a linha `TelaInicio` da seção 27.

### 73.2 Os 16 itens (07, seção 9: a matriz inteira)

| N.º | Item (`itens.<chave>`) | Tipo | Fonte | Filtro que não se aplica (tratamento) | Além do valor |
|---|---|---|---|---|---|
| 1 | `cabecas` | P | `InventoryService.presentes` + `casa` (a posição do rebanho) | — | `data` |
| 2 | `machos` | P | idem, sem o filtro de sexo | S: E ("todos os sexos") | `n` = as cabeças dos outros filtros |
| 3 | `femeas` | P | idem | S: E | idem |
| 4 | `nascimentos` | F | `InventoryService.fluxos` (nascidos vivos) | — | `n` = eventos |
| 5 | `compras` | F | idem (o pasto do dia: o de destino) | — | `reais` (valor dos animais pelas alocações do lançamento principal) |
| 6 | `vendas` | F | idem (o pasto de origem) | — | `reais`, `descartes` (à parte) |
| 7 | `mortes` | F | idem | — | `baixas_divergencia` (à parte) |
| 8 | `ua` | P | `InventoryService.compor` | — | `pct_estimado` (a parte estimada do peso), `sem_peso`, `estimado`, `partes` |
| 9 | `peso_medio` | P | idem | — | `pct_estimado` |
| 10 | `peso_vivo_total` | P | idem | — | `n` |
| 11 | `valor_estimado` | P | `Patrimonio.valoracao` + `estimado` | — | `cobertura` (`valoradas`, `cabecas`, `rotulo` "412 de 430 cabeças valoradas"), `parcial`; sem preço vigente: SEM_VALOR_DE_REFERENCIA |
| 12 | `receita_vendas` | F | `Conciliacao.recorte` | Pa, S, C: A | `base` (LANCAMENTOS ou ALOCACOES), `nao_atribuida` |
| 13 | `custos_operacionais` | F | idem (custeio + despesas de venda) | Pa, S, C: A | `grupos` [{grupo, rotulo, valor}], `despesas_venda`, `nao_atribuida` |
| 14 | `resultado` | F | idem (receita − custo de aquisição de quem saiu − custeio − despesas ± juros e descontos) | Pa, S, C: A | `linhas`, `parcial` (a frase da seção 6 do 07) e `parcial_cabecas`, `caixa_liquido` {valor, motivo, entradas, saidas} (Pa, S, C: N, FILTRO_NAO_APLICAVEL), `nao_atribuida` |
| 15 | `por_pasto` | P | `InventoryService.compor` por pasto (a do painel do pasto) | Pa: E ("todos os pastos") | [{pasture_id, nome, cabecas, ua {valor, motivo, n, estimado}}], `sem_pasto` |
| 16 | `por_categoria` | P | `InventoryService.contarCategorias` | C: E ("todas as categorias") | [{category_id, codigo, nome, cabecas}], `sem_categoria` |

Etiquetas (a tela mostra o texto como vem): todo item de posição leva "posição em dd/mm/aaaa" (o cartão não é lido como total do período);
os fluxos de um período que começa antes do marco zero levam "desde dd/mm/aaaa (marco zero)"; os financeiros com Pa, S ou C, "pelas
alocações aos animais do filtro"; o tratamento E, "todos os sexos", "todos os pastos" ou "todas as categorias". Pr vale para todos: na
posição e nos fluxos, a propriedade do pasto do animal no dia (sem pasto, a da entrada: `propriedadeDe`); no financeiro, a propriedade
gravada no lançamento (o custo de aquisição de quem saiu, pela do lançamento da compra).

### 73.3 As 9 séries (07, seção 9: G1 a G9)

| Série (`series.<chave>`) | Tipo | O que é |
|---|---|---|
| G1 `rebanho` | Pm (linha) | `pontos` [{mes, data, valor, motivo}]: as cabeças no fim de cada mês (no mês de Df, em Df), com os filtros, pelo replay; o mês que termina antes do marco zero é null ANTERIOR_AO_MARCO_ZERO; o último ponto = o item 1 |
| G2 `sexo` | P (barras) | `valor` {M, F} em Df, sem o filtro de sexo (E, com a etiqueta) |
| G3 `categoria` | P (barras) | o item 16 |
| G4 `pasto` | P (barras) | o item 15, com a UA de cada pasto e o `sem_pasto` |
| G5 `peso` | Fm (linha) | `WeightService.evolucao`: a média das pesagens individuais do mês (uma por animal e dia, as que entram no GMD), com o `n` e os `animais`; n abaixo de `indicador_n_minimo` (`n_minimo`, padrão 5) → null DADOS_INSUFICIENTES com a `explicacao`; a projeção e os pesos estimados nunca entram |
| G6 `nascimentos_mortes` | Fm (barras) | os itens 4 e 7 de cada mês; `parcial` no mês do marco zero |
| G7 `compras_vendas` | Fm (barras) | os itens 5 e 6 de cada mês, com `valor_compras` e `valor_vendas` |
| G8 `receitas_custos` | Fm (linha) | as colunas do `recorte`: receitas (venda + outras) e custos (o item 13) por competência; com A, `nao_atribuida` de cada mês |
| G9 `valor_estimado` | Pm (linha) | `Patrimonio.serie`: o rebanho de cada fim de mês pelo replay × o preço vigente naquela data (a série do Financeiro); sem preço, SEM_VALOR_DE_REFERENCIA; `parcial` com `valoradas` e `cabecas` |

As séries de linha (G1, G5, G8 e G9) trazem `insuficiente`: com menos de 2 pontos com valor, a frase "Dados insuficientes desde dd/mm/aaaa
para desenhar a linha (só um mês com valor)." (08, seção 11), que a tela mostra no lugar da linha. Nos fluxos, zero é informação; null nunca
vira zero (R-14).

### 73.4 Tempo e dado ausente

- **Df antes do marco zero**: `motivo` ANTERIOR_AO_MARCO_ZERO, a `mensagem` "O período termina antes do marco zero (dd/mm/aaaa): o rebanho
  só é controlado a partir dele." e todo item e todo ponto null com o motivo. Sem marco zero: DADOS_INSUFICIENTES, com a mensagem de
  definir o marco zero.
- **Di antes do marco zero**: os fluxos contam dele em diante (`inicio_efetivo`, `parcial: true`, a etiqueta); os meses inteiros antes
  dele são null nas séries.
- **Viagem no tempo** (seção 46): o painel pedido com Df = D não muda com o que é gravado depois com data posterior (venda, morte,
  arrendamento, re-rateio, preço novo, pesagem), em cada filtro; o fato retroativo muda o que a regra manda (o replay).
- **Puro**: lê pelo leitor do `AnimalService` e pelos fatos da `Conciliacao`; a segunda leitura é igual à primeira (menos `geradoEm`).
  A presença de cada fim de mês é feita uma vez por consulta (`L.memoPresentes`, ligada só pelo painel: o G1, o G9 e a posição em Df
  leem a mesma).

### 73.5 Fonte única (nenhum número é recontado)

Cada número do painel é o da tela dele, com os mesmos filtros: os itens 1 a 3, 8 a 10 e 16 = `inventario.posicao` em Df; o item 15 = os
cartões de `pasto.listar` (cabeças e UA); o item 11 e o G9 = `financeiro.patrimonio` (o estimado, a cobertura e a série); os itens 12 a 14,
o caixa líquido, o "parcial" e o G8, sem filtro de animal nem de propriedade, = `financeiro.resultado` do período; o G5 = a evolução de
`peso.desempenho`; o G1 de cada mês = a posição no fim dele. `Conciliacao.recorte` sem filtro = `Conciliacao.demonstrativo` coluna a
coluna. Conferido em `tests/dashboard.test.js` (fonte única; recorte × demonstrativo) e, a cada passo do teste aleatório, pelo
`oraculoDashboard` (73.10).

### 73.6 `Conciliacao.recorte(fx, de, ate, f)` (o tratamento A)

As linhas do demonstrativo (receita de venda, outras receitas, despesas de venda, custeio por grupo, custo de aquisição de quem saiu,
juros, descontos e o resultado, por mês e no período) pelas mesmas regras dele (a competência, `competenciaEntre`; o alocado em D,
`alocadasEm`; as aquisições), só com o que o filtro alcança. `f.lancamento(l)`: Pr pela propriedade gravada. `f.atribuir` (Pa, S, C): cada
lançamento conta pela parte alocada a animais do filtro, pelos atributos deles na data de competência (o pasto do dia — na venda, o de
origem —, o sexo e a categoria do dia); no filtro de pasto, o lançamento com pasto conta inteiro para o pasto dele (com sexo ou categoria,
pela parte alocada aos animais deles). O que não está alocado a animal nenhum (e os juros e descontos das baixas) vai para
`nao_atribuida`; o caixa fica null (a parcela não tem animal: tratamento N). `f.saida(animalId, saida)`: o custo de aquisição de quem saiu
e a contagem do "parcial", pelos atributos no dia da saída. Partição (o teste e o oráculo conferem centavo a centavo): com o filtro de
sexo, fêmeas + machos + não atribuído = o valor + o não atribuído sem o filtro de sexo. Por isso, em cada mês, o não atribuído é a
competência do não alocado (a mesma do "custeio não alocado" do demonstrativo) e a parte alocada do mês (a do lançamento menos essa) se
reparte entre as alocações pelo maior resto (`Utils.ratear`, com as alocações como base), a mesma repartição com qualquer filtro; o
filtro soma a parte das alocações que alcança. A competência de cada parte arredondada à parte somava um centavo a mais ou a menos
(73.11).

### 73.7 A tela Início (`Dashboard.html`; 08, seção 11)

- **Topo**: "Início", "Dados de dd/mm/aaaa hh:mm" (`geradoEm` por `Fmt.instante`, no fuso da fazenda) e "Atualizar" (pede de novo o painel
  e os alertas). Os 6 filtros: no desktop, a barra (`data-filtros-painel="barra"`, campos `#ini-de`, `#ini-ate`, `#ini-pr`, `#ini-pa`,
  `#ini-sx`, `#ini-ct`) com "Aplicar" e "Limpar"; no celular, o botão "Filtros" ("Filtros (n)" com n filtros de seleção) abre a folha
  "Filtros do painel" com os mesmos campos (`#fol-*`), "Limpar" e "Aplicar" — uma ida ao servidor. Embaixo, o resumo do que vale
  (`data-resumo-filtros`: o período, os nomes dos filtros e "fluxos desde dd/mm/aaaa (marco zero)"). Os campos de data mostram o período
  que o servidor aplicou (o padrão, quando nada foi escolhido).
- **Faixas** (`section.faixa-painel`, `data-secao`): Pendências (`pendencias`: os alertas de `alerta.listar` como vêm, cada um com a ação;
  os não avaliados fora do financeiro; os rascunhos e o curral/tronco não concluídos; a pré-carga das telas de Pesagens e Reprodução),
  Rebanho (`rebanho`, 7 cartões), Movimento (`movimento`, 4: cabeças · valor nas compras e vendas), Financeiro (`financeiro`, 3, com
  "Caixa líquido: …" ao lado do resultado, `data-caixa`), Distribuição (`distribuicao`: G4 e G3 em barras horizontais) e Gráficos
  (`graficos`: G1, G2, G5 a G9). Cada cartão tem `data-indicador` (`cabecas`, `machos`, `femeas`, `ua`, `peso-medio`, `peso`,
  `valor-estimado`, `nascimentos`, `compras`, `vendas`, `mortes`, `receita-vendas`, `custos`, `resultado`) e as notas do servidor (o %
  estimado, a cobertura, os grupos de custo, o "parcial", "Não atribuídos: R$ …"). A etiqueta comum a todos os cartões da faixa vai uma vez,
  embaixo do título (`data-etiquetas-faixa`).
- **Sem valor**: "—" é um botão (alvo de 48 px, `aria-expanded`) que abre o motivo embaixo (`#mot-<item>`; também no `title`):
  ANTERIOR_AO_MARCO_ZERO com a data, FILTRO_NAO_APLICAVEL ("tire o filtro de pasto, sexo e categoria para ver o caixa"),
  SEM_VALOR_DE_REFERENCIA (o preço em Financeiro › Patrimônio; a UA, em Configurações › Parâmetros), DADOS_INSUFICIENTES com o n. O cartão
  sem valor tem `data-sem-valor` = o motivo.
- **Gráficos**: os 9, cada um uma vez, por `UI.grafico` (com `data-grafico-id` G1 a G9 e "Ver tabela" com os mesmos números): linha nas
  evoluções (G1, G5, G8, G9), barras no resto. A linha com menos de 2 pontos não é desenhada; `insuficiente` (a frase do servidor)
  substitui a nota genérica do kit (`Components`). G5 em kg com "n = X" na tabela; G8 e G9 em R$ (o eixo em reais, a tabela com
  `Fmt.dinheiro`); G7 com o valor de cada mês na tabela. Desktop: cartões em 4 colunas e gráficos em 2 (≥ 900 px); celular: cartões em 2
  colunas e gráficos empilhados.
- **Memória**: a resposta fica guardada por (versão dos dados, os 6 filtros), até 8 combinações por versão; os alertas, por versão. Ir e
  voltar ou "Limpar" para um filtro já visto não pedem de novo; dado gravado muda a versão e o próximo pedido vai ao servidor; "Atualizar"
  força. O cliente não calcula (seção 51: o detector de `tests/cliente.naocalcula.test.js` não acha nada em `Dashboard.html`).
- **Estados**: "Calculando o painel…"; sem rede, o erro TRANSPORTE com "Tentar de novo"; na cota, a consulta espera 10, 20 e 30 s com a
  faixa "O Google limitou o ritmo; tentando de novo em N s (k de 3)" (seção 69) e, esgotada, o erro QUOTA com "Tentar de novo"; os
  filtros continuam na tela. Sem filtro e com 0 cabeças, o estado vazio com "Registrar o rebanho".
- **Saíram do Início** (não estão nas faixas do 08, seção 11): "Contas a pagar e a receber" (seção 27; os vencidos e a vencer aparecem
  nas Pendências, pelos alertas PARCELA_VENCIDA e PARCELA_A_VENCER, que levam ao Financeiro) e o cartão "Sem pasto" (o alerta
  ATIVO_SEM_PASTO nas Pendências, com "Ver os animais sem pasto").

### 73.8 Página inicial

`Dashboard` servido: 28.299 bytes (era 14.760). A página inicial montada passa de 375 KB (base da Fase 5) para 398.592 bytes (389 KB) de
450 KB; a meta de `tests/telas.sobdemanda.test.js` passa de 380 KB para 395 KB (expectativa mudada de propósito, 73.10). O Início continua
na página inicial: é a tela da abertura (sob demanda seria uma ida a mais ao servidor em toda abertura) e a injeção da tela sob demanda é
hipótese NV do R-31; um arquivo de tela novo mexeria na lista do 01, seção 6.2 (`docs/fase-0`). Efeito no R-31: a contingência de voltar
uma tela sob demanda ao `Index` ainda cabe para Events (31 KB) ou Settings (41 KB), não para as duas juntas (461 KB) — a registrar no
`11-riscos-e-premissas.md` na entrega da fase.

### 73.9 Tempo do painel (500 cabeças × 5 anos)

`node scripts/medir-painel.js [--vezes N]` monta pela `api()` uma base de cerca de 500 cabeças e 5 anos (entrada inicial em 01/12/2021, 8
pastos; a cada ano nascimentos, compras, vendas, mortes, duas pesagens do rebanho, transferências, um lançamento de custeio por mês
rateado por cabeça a cada três meses e o preço geral) e mede `dashboard.obter` (mediana de N vezes; CPU do Node sobre a planilha falsa — a
leitura das abas no Google, um lote só de 2 requisições, não entra):

Medido nesta etapa (09/12/2026, `--vezes 5`; a máquina de 4 núcleos com carga de 8 a 10 — outros testes rodando —, por isso o
relógio aparece ao lado do tempo de CPU do processo, o número estável). A base: 546 cabeças hoje, 237 comandos, 7.069 linhas de
EVENTO_ANIMAIS, 6.145 pesagens e 10.400 alocações (montada em 57 s).

| Pedido | Relógio (mediana; mín.–máx.) | CPU (mediana) | Leituras da Sheets API |
|---|---|---|---|
| Padrão (12 meses), sem filtro | 694 ms (479–817) | 462 ms | 2 |
| 12 meses, pasto e fêmeas | 475 ms (323–623) | 380 ms | 2 |
| 60 meses, sem filtro | 2.181 ms (1.876–2.537) | 1.456 ms | 2 |
| 60 meses, fêmeas e categoria VACA | 1.633 ms (1.396–1.748) | 1.273 ms | 2 |

Medido de novo depois do conserto do `recorte` (73.11; a mesma base, montada em 54 s, com a carga de 5 a 9): CPU de 563, 348, 1.283
e 1.155 ms nos quatro pedidos, na ordem da tabela (relógio de 732, 478, 1.608 e 1.322 ms), sempre 2 leituras — a repartição do mês
pelo maior resto não pesa.

O tempo cresce com meses × cabeças: no perfil do pedido de 60 meses, quase todo o tempo está nas séries — a presença de cada fim de mês
(G1, feita uma vez e reaproveitada pelo G9 e pela posição em Df) e a valoração de cada fim de mês (G9: a categoria e o peso vigente de
cada cabeça × o preço vigente), cerca de metade cada. O tempo no Apps Script (o V8 do Google, mais lento que o Node desta máquina) e a
leitura das abas no Google continuam a medir na conta do dono (NV); o pedido padrão do painel é o de 12 meses.

### 73.10 Testes

- `tests/dashboard.test.js` (novo, 13 testes; base de 01/01 a 10/07/2026 contada à mão no cabeçalho; o 13º é a regressão da 73.11): os 16 itens sem filtro; as 9
  séries mês a mês (o mês antes do marco zero null, o mês sem preço SEM_VALOR_DE_REFERENCIA, G5 com o n); o filtro de sexo (E, A com o
  não atribuído, N no caixa); o de pasto (fluxos pelo pasto do dia, o lançamento com pasto inteiro para ele, por pasto E); o de categoria
  e o de propriedade; Di e Df (período curto, posição em Df, recusas); Df antes do marco zero e sem marco zero; R-14 em todo item, ponto
  e filtro; a viagem no tempo (o painel em 30/04 igual depois de gravar o resto, em cada filtro); a fonte única; `recorte` ×
  `demonstrativo` em 7 meses; 2 leituras, cada aba uma vez, sem gravar (12 e 60 meses, com e sem filtro).
- `tests/cota.orcamento.test.js`: `consulta dashboard.obter`, `(filtros)` e `(60 meses)` = [2, 0, 0, 0].
- `tests/apoio-fuzz.js`, `oraculoDashboard` (depois de todo passo que grava): o painel com Df e Di sorteados (hoje ou uma data dos fatos;
  Di no padrão, 2 meses antes, no marco zero ou antes dele) e os filtros sorteados; no máximo 2 leituras, cada aba uma vez, nada gravado,
  a segunda leitura igual; R-14 em cada item e ponto; os itens de posição = `inventario.posicao`; o G1 do último mês = o item 1 e o de um
  mês sorteado = a posição no fim dele; o item 11 e o G9 = `financeiro.patrimonio`; sem filtro de animal nem de propriedade, os itens 12
  a 14, o caixa, o "parcial" e o G8 = `financeiro.resultado`; a partição do tratamento A pelo sexo.
- `tests/ui/painel.test.js` (novo, Playwright; base em `tests/ui/apoio-painel.js`): a 1280 px, as faixas na ordem, 7 + 4 + 3 cartões
  com os números contados à mão, "Dados de 13/11/2026 10:00" (o fuso da fazenda), o período padrão nos campos, cartões em 4 colunas e
  gráficos em 2, os 9 gráficos com o tipo certo e "Ver tabela" = o desenho (cada marca na célula da série), o G1 e o G9 = a resposta do servidor
  e o G4 e o G8 com os números à mão, o
  filtro de sexo pela barra (uma ida, "todos os sexos", o financeiro pelas alocações com "Não atribuídos: R$ 120,00", o caixa "—" com o
  motivo ao toque), a memória (Limpar e ir e voltar sem pedido) e "Atualizar" (uma ida; a morte gravada em outro aparelho aparece); a
  360 px, a folha dos filtros (Pasto B e maio: uma ida com os filtros, o resumo, "Filtros (1)"), cartões em 2 colunas, gráficos
  empilhados, o "—" do caixa ao toque, sem rolagem horizontal e alvos de 48 px; Df antes do marco zero (os 14 cartões "—" com
  ANTERIOR_AO_MARCO_ZERO, o motivo ao toque, a mensagem e "Dados insuficientes desde 01/01/2025" nas linhas) e a série de um ponto (G5:
  sem linha, a frase, "n = 5"); falha de rede e QUOTA (as três esperas, a mensagem, "Tentar de novo").
- **Testes com a expectativa mudada de propósito** (o painel mudou de forma, de dono e de tela): `tests/graficos.test.js` (o Início com
  9 gráficos; eram 5); `tests/telas.sobdemanda.test.js` (a meta da página inicial de 380 para 395 KB, 73.8); `tests/ui/compra.test.js` (o
  Início sem "Contas a pagar e a receber": o vencido pelo alerta PARCELA_VENCIDA nas Pendências e a compra no Movimento);
  `tests/ui/lotacao.test.js` (o período pelos filtros do painel, na barra com "Aplicar" ou na folha; o aviso do período antes do marco
  zero no alto do painel e a etiqueta na faixa Movimento); `tests/lotacao.test.js`, `tests/inventory.test.js`, `tests/jornada.fase1.test.js`,
  `tests/jornada.fase2.test.js`, `tests/financeiro.rateio.test.js`, `tests/revisao1.financeiro.test.js` e `tests/relatorios.test.js` (os
  mesmos números na forma `itens.<nome>.valor` e `series.<nome>.pontos`; o painel pelo `DashboardService`); `tests/compra.test.js`,
  `tests/venda.test.js` e `tests/jornada.fase2.test.js` (os títulos pelos totais de `financeiro.titulos`); `tests/api.test.js` (a falha
  interna simulada em `DashboardService.consultar`); `tests/fase2.adversarial.test.js` (a leitura do painel pelo `DashboardService`);
  `src/TestRunner.js` (`t.titulos` pelos totais de `financeiro.titulos`).

### 73.11 Os achados do teste aleatório da etapa

A primeira leva (sementes 16730000 a 16730099 × 100 passos, com o `oraculoDashboard`, no código de antes destes consertos) achou
duas falhas, minimizadas, consertadas e fixadas como regressão; a leva foi parada e a contagem final é a de uma leva nova no código
final (73.12).

- **Semente 16730052, DASHBOARD:PARTICAO** (do painel): com o filtro de pasto e de sexo, fêmeas + machos + não atribuído davam um centavo
  a menos que o valor sem o sexo (19.051 × 19.052 centavos). A sequência mínima: a mão de obra de R$ 900,00 com competência de 28/01 a
  28/10 e R$ 450,00 dela rateados por cabeça no Pasto B. O `recorte` arredondava à parte a competência da parte de cada filtro.
  Conserto: a repartição do mês pelo maior resto entre as alocações (73.6). Regressão em `tests/dashboard.test.js` (4 períodos × 5
  pastos × 3 itens: 60 partições no centavo; 8 falhavam antes).
- **Semente 16730050, CORRECAO:B4:agenda** (do código da Fase 3, achado agora): duas aplicações no mesmo animal no mesmo dia com o mesmo
  fim de carência; a agenda mostrava a carência da primeira linha da aba, e a correção sem mudança da primeira (o substituto vai para o
  fim da aba) trocava a carência mostrada (outro evento, outro produto). Conserto em `HealthService.carenciaEm(registros, data, ordem)`:
  no empate do fim e do dia vale a primeira na ordem do dia (a posição do primeiro da cadeia de substituição, depois o event_seq;
  desenho-base 16.1), que a correção não muda; a agenda e a ficha passam a ordem do contexto (`c.seq`) e o aviso CARENCIA_ATIVA da
  venda a do `m.f`. Sem a ordem, vale a primeira das linhas, como antes; sem correção, a ordem do dia é a das linhas e nada muda.
  Regressão em `tests/fase4.fuzz.regressoes.test.js` (a agenda de 02/01 e de 20/01 antes e depois da correção sem mudança, com o
  oráculo global).

### 73.12 Execução (código final)

- `npm test`: **1.203 testes, 1.203 aprovados, 0 falhas** (22 min 11 s; as 46 sementes fixas × 60 passos do teste aleatório: 1.773
  aceitos, 782 recusados, 0 falhas).
- `npm run ui:check`: **289 testes de navegador, 289 aprovados, 0 falhas** (10 min 18 s); 15 arquivos .html dentro do orçamento — a
  página inicial montada com 389 KB de 450 KB, os módulos sob demanda até 89 KB de 150 KB.
- Teste aleatório da etapa, com o `oraculoDashboard`: **100 sementes novas × 100 passos** (16740000 a 16740099, 2 processos de 50, cerca
  de 41 min cada; numa cópia com `src/` e o teste aleatório idênticos aos do repositório, conferidos por `diff`): 6.328 aceitos, 3.017
  recusados, **0 falhas**. O oráculo do painel conferiu 5.978 painéis (3.970 pedidos em hoje e 2.008 numa data passada), os itens de
  posição e o item 11 e o G9 nos 5.978, o G1 de um mês em 5.252, os itens 12 a 14, o caixa e o G8 contra `financeiro.resultado` em
  1.524 e a partição do tratamento A pelo sexo em 2.037 painéis × 3 itens. As sementes 16730050 a 16730052 (as duas da 73.11), de
  novo no código final: 189 aceitos, 94 recusados, 0 falhas.
- As seis sementes da leva dos relatórios que pararam no oráculo do painel (72.12: 15720042, 15720046, 15720050, 15720077, 15720098 e
  15720100, `DASHBOARD:PARTICAO`) são o achado da semente 16730052 (73.11; a 15720042 falha no código de antes do conserto, com a
  diferença de alguns centavos): no código final, rodam inteiras (100 passos, `F.rodar` como a leva delas), 400 aceitos, 166
  recusados, 0 falhas.
- Sem commit nem push; sem mudança em `docs/fase-0/`; nenhum escopo OAuth novo.
