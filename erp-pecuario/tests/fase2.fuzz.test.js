'use strict';
/**
 * Teste aleatório de TODOS os comandos da Fase 2, baseado em modelo (o motor está em tests/apoio-fuzz.js).
 *
 * A cada passo, o gerador escolhe, pela api() (como a tela chama), um comando válido ou inválido entre os da Fase 2:
 * registrar os 10 tipos ativos e os subtipos (retroativo, mesmo dia, gêmeos, natimorto, volta ao rebanho, compra e
 * venda por cabeça, kg vivo, arroba de carcaça e valor de cada animal, frete, outros custos, parcelas, deduções
 * retidas), corrigir (também o substituto de um substituto e a correção que tira ou põe animal), estornar (também a
 * correção e o evento com dependentes), corrigir o cadastro do animal (mãe, pai, sexo, nascimento, chegada), mudar a
 * categoria, identificar com o reuso de brinco ligado e desligado (o parâmetro muda no meio), importar os 5 tipos de
 * evento e ANIMAIS (validar, importar, concluir, desfazer; também uma desfeita enquanto outra está em curso) e o marco
 * zero; desde a passada 2, também desativar e reativar pasto, parceiro e categoria no meio, corrigir o evento importado
 * (montado pelas linhas gravadas), corrigir para outro tipo, a mesma chave com outro conteúdo e a versão velha em qualquer
 * comando; desde a passada 3, também criar e editar no meio pasto, parceiro, categoria, item de lista e touro de
 * referência (e usá-los depois), corrigir a entrada gravada (o rebanho de base e a importada), reenviar um comando antigo e
 * mudar o tamanho do lote da importação. Datas e animais provocam as combinações raras (mesmo dia, véspera do nascimento, depois da morte, número de
 * brinco reaproveitado).
 *
 * Oráculo depois de CADA passo: aceito → verificação de integridade sem ERRO, projeção = reconstrução, invariantes do
 * financeiro (do sistema e reescritas sobre as linhas cruas), replay independente da linha do tempo e o efeito que o
 * pedido manda; recusado → nada mudou (data_version e linhas), código e mensagem em português, chave livre.
 *
 * Fuzz das Fases 1 a 3, passada 1: o gerador também manda o curral e o tronco em blocos com a chave própria (o bloco sem
 * sinal, a resposta perdida e o reenvio, a conferência da chave), as interações da Fase 3 com a Fase 2 (venda na carência,
 * aplicação retroativa sobre a venda, também pela importação; pesagem, aplicação e diagnóstico de quem saiu; saída levada
 * para antes do fato; parto da prenhe, parto corrigido depois do diagnóstico, aborto; estorno da compra de insumo já
 * consumido; desmama das crias; castração do touro; dose por kg; reprodução na estação), o controle de estoque ligado e
 * desligado e os protocolos novos; os oráculos novos conferem a dose por kg, os avisos de estoque e de carência pela
 * transição, a agenda sanitária e o GMD por modelos independentes, e os indicadores reprodutivos (tests/apoio-fuzz.js).
 * Passada 2: o preparo do que falta a cada interação e nove interações novas (venda e aplicação corrigidas para a
 * carência, consumo acima do estoque, acerto retroativo, parto da não prenhe, mãe em volta do parto, cria ao pé e desmama
 * com a venda, pesagem fora da permanência, importação de quem saiu, estação mudada), o produto novo, os parâmetros da
 * Fase 3 e o relógio do pedido; os oráculos novos conferem a campanha na agenda, a cria ao pé e a correção sem mudança de
 * um lançamento de manejo muito depois do registro.
 *
 * Conserto pela garantia, a correção e o fato congelado (CONTRATOS, seção 50): num passo sorteado à parte, o oráculo da correção
 * muda os cadastros e corrige sem mudança eventos que valem de todos os tipos (pela entrada do servidor e pela do gerador) e com
 * um campo só (`dados.mudanca`), e confere que os fatos, os outros registros e as consultas ficam como o contrato manda; o estado
 * volta ao do passo no fim (as sequências não mudam).
 *
 * Fase 4, etapa BASE (CONTRATOS, seção 55): depois de todo passo que grava, a identidade das três visões (07, seção 2.1) fecha ao
 * centavo no fim de cada mês e no período, e os termos de hoje batem com um modelo das linhas cruas (`oraculoConciliacao`); a
 * viagem no tempo confere a conciliação e a lista dos lançamentos numa data, e o oráculo da correção, a conciliação.
 *
 * Fase 4, E4.1 e E4.2 (CONTRATOS, seção 56): o lançamento avulso, a baixa (inteira, em parte, em lote, o encontro de contas), o
 * desfazer, a divisão da parcela e o plano de contas entram no gerador; o oráculo do efeito confere cada um pelas linhas cruas, e
 * a viagem no tempo, o fluxo de caixa e os títulos numa data.
 *
 * Fuzz das Fases 1 a 4, passada 1 (CONTRATOS, seção 61): o modelo independente das três visões em todo fim de mês, o custo por pasto
 * pelo modelo, as alocações imutáveis e ao centavo, o rateio desatualizado pelo modelo, as dependências do estorno e da correção e o
 * cadastro que não muda número; e, num gerador à parte, as interações da Fase 4 entre si e com as Fases 1 a 3 (o arrendamento no
 * pasto arrendado, cada critério × escopo, o re-rateio, a venda, a pesagem e a transferência retroativas sob o rateio, o estorno com
 * parcela paga, o período fechado, a correção do registro rateado, o avulso com o registro a que se refere e em parcelas digitadas).
 *
 * Fuzz das Fases 1 a 4, passada 2 (CONTRATOS, seção 62): as interações que faltavam (o encontro de contas da venda, o título
 * dividido corrigido e estornado, o rateio antigo da cadeia estornado e corrigido, a morte, a pesagem e a transferência que mudam a
 * base do rateio depois dele, o valor de abertura pela tabela com o marco zero no período fechado, a aplicação do período fechado
 * estornada e corrigida); os oráculos novos conferem a recusa que a interação manda, os títulos iguais na correção sem mudança, a
 * cadeia do rateio, o custo por animal e por pasto numa data passada pelo modelo e os números do financeiro numa data antes e
 * depois de todo comando que só mexe em cadastro.
 *
 * Fuzz das Fases 1 a 4, passada 3 (CONTRATOS, seção 63): as interações que faltavam (a baixa em lote mista e a que não passa inteira,
 * o rateio de lançamento do período fechado, a divisão no dia fechado, o registro que criou um animal com custo de rateio — o
 * estorno, o desfazer da importação, o re-rateio sem ele e o estorno do rateio antigo —, a entrada lançada depois dentro da base do
 * rateio, a saída do animal com o valor de abertura e o valor de abertura depois dela, o arrendamento rateado mexido); os oráculos
 * novos conferem o fluxo de caixa, os títulos e o saldo observado numa data passada pelo modelo das linhas cruas, o custeio não
 * alocado e o demonstrativo numa data passada, e que todo rateio da cadeia só dá custo a animal que existe.
 *
 * Revisão da Fase 4, rodada 5 (CONTRATOS, seção 68.7): num gerador à parte, o rateio por dias recém-aceito às vezes perde a composição
 * na planilha (o rateio antigo, gravado antes dela); o modelo das linhas cruas confere o custo por animal, por passagem e o não alocado
 * dele pela regra do rateio antigo (os dias como em D, os que faltam fora de toda passagem no não alocado de D).
 *
 * Em falha, o teste imprime a semente e a sequência mínima (encolhida automaticamente), pronta para virar um caso de
 * tests/fase2.fuzz.regressoes.test.js (ou de tests/fase3.fuzz.regressoes.test.js).
 *
 * npm test roda as sementes fixas. FUZZ_SEMENTES=N roda N sementes novas a partir de FUZZ_INICIO (padrão: o relógio);
 * FUZZ_PASSOS muda os passos por semente (padrão 60); FUZZ_SAIDA=<pasta> grava cada falha encolhida em JSON;
 * FUZZ_ENCOLHER=0 não encolhe (só a semente e a sequência inteira); FUZZ_COBERTURA=1 imprime quanto cada oráculo e cada
 * interação conferiu (F.COBERTURA), para relatar a leva.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const F = require('./apoio-fuzz');
const { createGas } = require('./harness');

// A semente 57 entrou com a pesagem (Fase 3, E3.1): com o tipo novo no sorteio, nenhuma das 16 anteriores chegava a aceitar
// uma primeira identificação, e o teste exige todo tipo e subtipo ativo aceito ao menos uma vez nas sementes fixas.
// As sementes 8 e 1 entraram com a reprodução, a desmama, a castração e a ocorrência (Fase 3, E3.4 e E3.5): com os tipos
// novos no sorteio, nenhuma das anteriores chegava a aceitar uma exposição ao touro nem um diagnóstico de doença.
// As sementes 31 e 56 entraram com os importadores de manejo (Fase 3, E3.6): com os quatro tipos novos no sorteio da
// importação, nenhuma das anteriores chegava a aceitar uma medicação nem uma primeira identificação (a 31 também importa
// e conclui um arquivo de ocorrências).
// A semente 262 entrou com o fuzz das Fases 1 a 3 (passada 1): com o gerador ampliado, nenhuma das anteriores chegava a
// uma venda que entrasse na carência de uma aplicação (o oráculo da transição da carência).
// Rodada 3 da revisão da Fase 3: com as interações novas do gerador, a 29 entra para a correção tardia com o cadastro mudado.
// Fase 4, E4.1 e E4.2: o gerador da baixa mudou as sequências; 445 devolve a primeira identificação, 611 a correção tardia com o
// cadastro mudado, e 505 dá o encontro de contas da venda na baixa do recebimento.
// Fase 4, E4.3: com o rateio no sorteio, nenhuma das anteriores chegava ao encontro de contas; a 503 chega.
// Fase 4, E4.6: com os preços e o valor de abertura pela tabela no sorteio (gerador à parte, que troca alguns comandos), nenhuma
// das anteriores chegava a aceitar um tratamento nem a uma venda que entrasse na carência; a 273 e a 267 chegam.
// Fuzz das Fases 1 a 4, passada 1: com as interações da Fase 4 no sorteio (gerador à parte, que troca alguns comandos), nenhuma das
// anteriores chegava a aceitar uma primeira identificação nem uma correção de cadastro, a uma venda que entrasse na carência, à baixa
// transportada na correção, ao parâmetro do fechamento, aos títulos a vencer nem à correção tardia com o cadastro mudado: a 5022 (a
// primeira identificação e o parâmetro do fechamento), a 5032 (a correção de cadastro e a venda na carência), a 5003 (os títulos a
// vencer), a 5014 (a baixa transportada) e a 5051 (a correção tardia com o cadastro mudado) chegam.
// Fuzz das Fases 1 a 4, passada 2: com as interações novas no sorteio, nenhuma das anteriores chegava a uma primeira identificação;
// a 5241 chega; a 5103 dá o encontro de contas (com a retida baixada sozinha, recusada) e o título dividido corrigido, a 5102 o
// estorno do rateio antigo da cadeia, a 5114 o fato retroativo sob o rateio e a 5451 o valor de abertura pela tabela desfeito; com
// as duas interações acrescentadas depois dos achados (o registro a que o avulso se refere, o desfazer com o rateio), nenhuma chegava
// a um diagnóstico de doença: a 5514 chega.
// Revisão da Fase 4, rodada 1: com o arrendamento só no pasto arrendado e com o arrendador (o gerador prefere esse pasto) e as
// recusas novas do encontro de contas no sorteio, nenhuma das anteriores chegava a aceitar uma primeira identificação: a 5716 chega.
// Revisão da Fase 4, rodada 2: com a interação da volta sob o rateio por dias (gerador à parte) e o aviso do período fechado pelo
// rebanho, nenhuma das anteriores chegava a aceitar um tratamento nem um diagnóstico de doença: a 5814 (a doença) e a 5831 (o
// tratamento) chegam (procuradas nas sementes 5800 a 5831).
// Revisão da Fase 4, rodada 3 (achado 16): a 77700107 acusava a correção sem mudança no passo 37 (CORRECAO:B1:SEGUINTE:tit) num sistema
// certo — as parcelas gêmeas de uma baixa em parte desfeita casadas por uma chave sem a forma de pagamento; com a forma na chave, passa.
// Com as interações da rodada 3 (gerador à parte) e os avisos novos do período fechado, nenhuma das anteriores chegava a aceitar uma
// exposição à monta nem uma inseminação: a 5941 (a exposição) e a 5906 (a inseminação) chegam (procuradas nas sementes 5900 a 5999).
const FIXAS = [20261115, 11, 47, 101, 2718, 3001, 3107, 3213, 3318, 9001, 9055, 1009, 1111, 1234, 4242, 777, 57, 8, 1, 31, 56, 262, 29, 445, 505, 611, 503, 273, 267, 5022, 5032, 5003, 5014, 5051, 5241, 5103, 5102, 5114, 5451, 5514, 5716, 5814, 5831, 77700107, 5941, 5906];
const PASSOS = Number(process.env.FUZZ_PASSOS || 60);
const N = Number(process.env.FUZZ_SEMENTES || 0);
const INICIO = process.env.FUZZ_INICIO !== undefined ? Number(process.env.FUZZ_INICIO) : Date.now() % 1000000000;
const SEMENTES = N ? Array.from({ length: N }, (_, i) => INICIO + i) : FIXAS;

function somar(total, stats, eventos) {
  Object.keys(stats.porEvento).forEach((k) => { eventos[k] = (eventos[k] || 0) + stats.porEvento[k]; });
  Object.keys(stats.porRotulo).forEach((k) => {
    const x = (total[k] = total[k] || { ok: 0, recusa: 0 });
    x.ok += stats.porRotulo[k].ok;
    x.recusa += Object.values(stats.porRotulo[k].recusa).reduce((a, b) => a + b, 0);
  });
}

test('teste aleatório de todos os comandos da Fase 2 (' + (N ? N + ' sementes novas a partir de ' + INICIO : 'sementes fixas') + ', ' + PASSOS + ' passos): depois de cada comando, integridade sem erro, projeção = reconstrução, financeiro fechado, replay independente e o efeito pedido; recusa sem gravar nada, com código e mensagem em português', () => {
  const falhas = [];
  const total = {};
  const eventos = {};
  let aceitos = 0;
  let recusados = 0;
  SEMENTES.forEach((semente) => {
    const r = F.rodar(semente, PASSOS);
    somar(total, r.stats, eventos);
    aceitos += r.stats.aceitos;
    recusados += r.stats.recusados;
    if (!r.falha) return;
    const minimo = process.env.FUZZ_ENCOLHER === '0' ? { comandos: r.comandos } : F.encolher(r.opcoes, r.comandos, r.falha.assinatura);
    const texto = F.relatorio(r, minimo.comandos);
    console.log(texto);
    if (process.env.FUZZ_SAIDA) {
      fs.mkdirSync(process.env.FUZZ_SAIDA, { recursive: true });
      fs.writeFileSync(path.join(process.env.FUZZ_SAIDA, 'falha-' + semente + '.json'), JSON.stringify({ semente, opcoes: r.opcoes, k: r.k, assinatura: r.falha.assinatura, mensagem: r.falha.mensagem, comandos: minimo.comandos, completa: r.comandos }, null, 1));
    }
    falhas.push('semente ' + semente + ' [' + r.falha.assinatura + '] ' + r.falha.mensagem.slice(0, 300));
  });
  console.log('FUZZ: ' + SEMENTES.length + ' sementes × ' + PASSOS + ' passos: ' + aceitos + ' aceitos, ' + recusados + ' recusados, ' + falhas.length + ' falhas');
  if (process.env.FUZZ_COBERTURA === '1') console.log('FUZZ-COBERTURA: ' + JSON.stringify(F.COBERTURA));
  assert.deepEqual(falhas, [], 'falhas do teste aleatório (sequência mínima acima)');
  if (!N) {
    // As sementes fixas exercitam cada tipo aceito, a correção, o estorno e a importação de ponta a ponta.
    ['ENTRADA_INICIAL', 'COMPRA', 'VENDA', 'TRANSFERENCIA', 'NASCIMENTO', 'IDENTIFICACAO', 'MARCACAO', 'RECLASSIFICACAO', 'CORRECAO_LOCALIZACAO', 'concluir', 'reuso'].forEach((t) => {
      assert.ok(total[t] && total[t].ok > 0, t + ' aceito ao menos uma vez: ' + JSON.stringify(total[t]));
    });
    const corrigidos = Object.keys(total).filter((k) => k.indexOf('corrigir ') === 0).reduce((s, k) => s + total[k].ok, 0);
    const estornados = Object.keys(total).filter((k) => k.indexOf('estornar ') === 0).reduce((s, k) => s + total[k].ok, 0);
    assert.ok(corrigidos >= 10 && estornados >= 10 && recusados >= 50, JSON.stringify({ corrigidos, estornados, recusados }));
    // Todo tipo e subtipo ativo do catálogo foi registrado (ou corrigido) e aceito ao menos uma vez nas sementes fixas: o
    // tipo que fica ativo sem a sua entrada no registro do teste aleatório (gerador e oráculo do efeito) falha aqui.
    const G = createGas({ order: 'alpha' }).G;
    const faltam = [];
    G.EventCatalog.serializar().tipos.filter((t) => t.tipo !== 'ESTORNO').forEach((t) => {
      const subs = Object.keys(t.subtipos || {});
      const chaves = !subs.length ? [t.tipo] : t.tipo === 'AJUSTE_INVENTARIO' ? subs : subs.map((s) => t.tipo + '/' + s);
      chaves.forEach((k) => { if (!eventos[k]) faltam.push(k); });
    });
    assert.deepEqual(faltam, [], 'tipos ativos sem registro aceito no teste aleatório (porEvento: ' + JSON.stringify(eventos) + ')');
    // Fuzz das Fases 1 a 3: cada oráculo novo conferiu algo de verdade nas sementes fixas (o reenvio do bloco gravado, a
    // conferência da chave gravada e da não enviada, a transição do estoque e da carência, a agenda, a dose por kg, o GMD
    // e os indicadores da estação).
    // Passada 2: também a campanha da agenda, a cria ao pé e a correção sem mudança mais tarde (aceita, e com o cadastro
    // que ela usa mudado depois).
    const semCobertura = ['bloco reenviado depois de gravado', 'chave conferida CONFIRMADA', 'chave conferida INEXISTENTE', 'estoque abaixo de zero pelo comando', 'venda que entrou na carência', 'pendências da agenda conferidas', 'carências da agenda conferidas', 'dose por kg conferida', 'intervalos de GMD conferidos', 'estação com indicadores conferidos',
      'campanha da agenda conferida', 'cria ao pé conferida', 'correção tardia aceita', 'correção tardia com o cadastro mudado',
      // Rodada 3 da revisão da Fase 3: a ficha igual à agenda, os partos da lista iguais aos da ficha, o último peso na data.
      'ficha × agenda conferida', 'partos da lista × ficha conferidos', 'último peso na data conferido', 'GMD da resposta conferido',
      // Conserto pela garantia, etapa 1 (CONTRATOS, seção 46): o oráculo de viagem no tempo tirou retratos, comparou depois de
      // fato posterior a D (também estorno e correção), de cadastro e de fato retroativo noutros animais, com o relógio
      // adiantado e pelo caminho padrão, e cruzou a ficha com as consultas da data; o retrato de hoje = a projeção.
      'viagem no tempo: retratos', 'viagem no tempo: unidades com o relógio adiantado', 'viagem no tempo: caminho padrão conferido',
      'viagem no tempo: unidades comparadas', 'viagem no tempo: comparação depois de fato posterior a D', 'viagem no tempo: comparação depois de cadastro',
      'viagem no tempo: comparação depois de fato retroativo noutros animais', 'viagem no tempo: comparação depois de estorno ou correção posterior a D',
      'viagem no tempo: retratos de hoje conferidos com a projeção', 'viagem no tempo: ficha de hoje × consultas da data',
      'viagem no tempo: ficha de quem saiu × elegíveis do dia da saída',
      // Conserto pela garantia, etapa 2 (CONTRATOS, seção 47): o resolvedor único deu o mesmo animal pelos caminhos da rota, pela
      // posição da data (com a mesma descrição) e na importação de verdade.
      'resolvedor: textos conferidos em todos os caminhos', 'resolvedor: números da posição conferidos', 'resolvedor: animais descritos igual na posição',
      'resolvedor: linhas importadas no animal do resolvedor',
      // Conserto pela garantia, a correção e o fato congelado (CONTRATOS, seção 50): depois de mudar os cadastros, a correção
      // sem mudança pelas duas entradas (a do servidor e a do gerador), as consultas comparadas antes e depois dela, e a
      // correção de um campo só (também a data).
      'correção: sem mudança aceita (servidor)', 'correção: sem mudança aceita (gerador)', 'correção: consultas conferidas depois da correção sem mudança',
      'correção: mudança de um campo aceita', 'correção: mudança de um campo aceita (a data)',
      // Fase 4, etapa BASE (CONTRATOS, seção 55): a identidade das três visões conferida depois dos passos que gravam, com o custo
      // do rebanho ativo contra a projeção, o saldo de abertura, os insumos em estoque e o custo de aquisição de quem saiu.
      'conciliação: conferida', 'conciliação: custo do rebanho ativo conferido com a projeção', 'conciliação: com saldo de abertura',
      'conciliação: com insumos em estoque', 'conciliação: com custo de aquisição de quem saiu',
      // Fase 4, E4.1 e E4.2 (CONTRATOS, seção 56): o avulso, a baixa inteira, em parte e em lote, o encontro de contas, o desfazer,
      // a divisão e a baixa transportada na correção, cada um conferido pelo oráculo do efeito.
      'avulso: aceito', 'baixa: aceita', 'baixa: parcial aceita', 'baixa: em lote', 'baixa: encontro de contas', 'baixa: desfeita',
      'parcela: dividida', 'baixa transportada na correção',
      // Fase 4, E4.3 (CONTRATOS, seção 57): o rateio aceito e conferido pelo modelo, o DIRETO, a base zero, a base congelada na
      // correção sem mudança e a correção só da data do rateio.
      'rateio: aceito', 'rateio: direto conferido', 'rateio: base zero', 'rateio: base congelada na correção', 'correção da data do rateio: bases conferidas',
      // Fase 4, E4.4 e E4.5 (CONTRATOS, seção 58): o custo por animal contra o modelo das linhas cruas, contra a projeção e contra a
      // ficha; o custo dos pastos e o demonstrativo com resultado, conferidos entre si.
      'custos: conferidos', 'custos: animal conferido com o modelo das linhas cruas', 'custos: aquisição conferida com a projeção', 'custos: ficha conferida com a rota',
      'custos: pastos com custo', 'custos: demonstrativo com resultado',
      // Fase 4, E4.7 (CONTRATOS, seção 59): o comando do mês (fechar e reabrir) e o parâmetro com a justificativa, conferidos pelo
      // modelo; os alertas financeiros contra as linhas cruas (os títulos vencidos e a vencer, o saldo projetado) e contra a
      // verificação (o rateio desatualizado).
      'fechamento: fechar aceito', 'fechamento: reabrir aceito', 'fechamento: parâmetro aceito', 'alertas: conferidos', 'alertas: títulos vencidos conferidos',
      'alertas: títulos a vencer conferidos', 'alertas: saldo projetado conferido', 'alertas: rateio desatualizado conferido',
      // Fase 4, E4.6 (CONTRATOS, seção 60): o patrimônio contra o modelo das linhas cruas de TABELA_PRECOS (as três bases, o valor
      // manual vencido, o custo da conciliação) e o valor de abertura pela tabela (no registro, aplicado em massa com a prévia e
      // desfeito) conferido com o patrimônio no marco zero.
      'patrimônio: conferido', 'patrimônio: animal conferido com o modelo', 'patrimônio: custo conferido com a conciliação', 'patrimônio: animal valorado (CABECA)',
      'patrimônio: animal valorado (KG_VIVO)', 'patrimônio: animal valorado (ARROBA)', 'patrimônio: valor manual vencido', 'abertura pela tabela: registro aceito',
      'abertura pela tabela: aplicar aceito', 'abertura pela tabela: desfazer aceito', 'abertura pela tabela: prévia conferida',
      'abertura pela tabela: animal conferido com o patrimônio no marco zero',
      // Fuzz das Fases 1 a 4, passada 1 (CONTRATOS, seção 61): o modelo das três visões (com despesa antecipada num fim de mês), as
      // alocações ao centavo, o rateio desatualizado pelo modelo (também acusado), as dependências (o estorno pela parcela paga e
      // pelo rateio dependente, a correção pelo rateio dependente), o cadastro que não muda número, o custo por pasto pelo modelo e o
      // pasto arrendado com custo, e as interações da Fase 4 de fato montadas.
      'visões: modelo das linhas cruas conferido', 'visões: despesa ou receita antecipada num fim de mês', 'alocações: rateios conferidos ao centavo',
      'rateio desatualizado: conferido pelo modelo', 'rateio desatualizado: acusado pelo modelo', 'dependências: estorno recusado pela parcela paga',
      'dependências: estorno recusado pelo rateio dependente', 'dependências: correção recusada pelo rateio dependente',
      'tempo do cadastro: visões igual depois de config.salvar', 'tempo do cadastro: custos igual depois de pasto.salvar',
      'custos: pasto com custo e animais-dia conferidos pelo modelo', 'custos: pasto arrendado com custo', 'avulso: com o registro a que se refere',
      'fase 4: rateioCriterio', 'fase 4: arrendamento', 'fase 4: transferenciaRetroativa', 'fase 4: vendaDepoisDoRateio', 'fase 4: pesagemRetroativa',
      'fase 4: correcaoRateado', 'fase 4: estornoComParcelaPaga', 'fase 4: aplicacaoNoFechado',
      // Fuzz das Fases 1 a 4, passada 2 (CONTRATOS, seção 62): as interações novas de fato montadas, a recusa que a interação manda, a
      // cadeia do rateio, o custo numa data passada pelo modelo e os números numa data antes e depois do cadastro.
      'fase 4: encontroDeContas', 'fase 4: tituloDivididoCorrigido', 'fase 4: retroativoSobRateio', 'recusa esperada: PARCELA_RETIDA',
      'cadeia do rateio: o que vale ficou (estorno do antigo)', 'custos em D: conferidos', 'custos em D: animal conferido com o modelo',
      'tempo do cadastro: números em D conferidos',
      // Fuzz das Fases 1 a 4, passada 3 (CONTRATOS, seção 63): as interações novas de fato montadas, o caixa numa data passada pelo
      // modelo (com a parcela dividida depois de D, o saldo observado e o pagamento lançado antes dele), o não alocado numa data
      // passada, o rateio de uma data fechada e a recusa do registro que criou o animal com custo de rateio.
      'fase 4: loteMisto', 'fase 4: rateioNoFechado', 'fase 4: divisaoNoDiaFechado', 'fase 4: criadorDoRateado', 'fase 4: entradaSobRateio',
      'fase 4: aberturaComSaida', 'fase 4: arrendamentoMexido', 'fase 4: pagamentoAntesDoSaldo', 'caixa em D: fluxo e títulos conferidos com o modelo',
      'caixa em D: parcela dividida depois de D conferida', 'caixa em D: saldo observado igual ao informado', 'caixa em D: com movimento antes do saldo informado',
      'custos em D: não alocado conferido com o modelo', 'período fechado: rateio que vale numa data fechada mudou', 'recusa esperada: REFERENCIA_RATEIO'].filter((k) => !F.COBERTURA[k]);
    assert.deepEqual(semCobertura, [], 'oráculos novos sem nada conferido nas sementes fixas (' + JSON.stringify(F.COBERTURA) + ')');
  }
});

test('registro do teste aleatório: todo tipo ativo do catálogo tem a sua entrada (gerador e oráculo do efeito), e todo tipo importável tem o seu arquivo', () => {
  const G = createGas({ order: 'alpha' }).G;
  const ativos = [];
  G.EventCatalog.serializar().tipos.filter((t) => t.tipo !== 'ESTORNO').forEach((t) => {
    if (t.tipo === 'AJUSTE_INVENTARIO') Object.keys(t.subtipos || {}).forEach((s) => ativos.push(s));
    else ativos.push(t.tipo);
  });
  assert.deepEqual(ativos.filter((k) => !F.TIPOS.has(k)), [], 'tipos ativos sem entrada no registro');
  // E nada a mais: a entrada de um tipo inativo seria recusada sempre (o gerador não conferiria o efeito dele).
  const chave = (k) => (G.EventCatalog.existe(k) ? G.EventCatalog.ativo(k) : G.EventCatalog.ativo('AJUSTE_INVENTARIO', k));
  assert.deepEqual(Array.from(F.TIPOS.keys()).filter((k) => !chave(k)), [], 'entradas de tipo inativo no registro');
  for (const [nome, T] of F.TIPOS) for (const k of ['peso', 'propor', 'montar', 'animais', 'efeito']) assert.equal(typeof T[k], 'function', nome + '.' + k);
  const importaveis = JSON.parse(JSON.stringify(G.ImportService.modelo().tipos));
  assert.deepEqual(importaveis.slice().sort(), Array.from(F.IMPORTADORES.keys()).sort(), 'tipos importáveis × registro das importações');
  assert.throws(() => F.registrarTipo('COMPRA', F.TIPOS.get('COMPRA')), /duas vezes/);
  assert.throws(() => F.registrarTipo('PESAGEM', { peso: () => 1 }), /sem propor/);
});
