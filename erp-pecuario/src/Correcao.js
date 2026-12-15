/**
 * Correcao — o ponto único da correção de um evento (CONTRATOS, seção 50; 03b, seção 4: o substituto ocupa o lugar do
 * original; desenho-base 16.1). Puro: lê o evento vigente pelas linhas gravadas e decide, para todo tratador do motor, o que
 * a correção mantém do original.
 *
 * - `entrada(L, ev)`: a entrada SEM MUDANÇA do evento vigente — os dados que, mandados a evento.corrigir como estão, gravam
 *   os mesmos fatos (a prévia da correção na tela e o oráculo do teste aleatório). O que o servidor propôs quando o campo veio
 *   vazio fica vazio, para acompanhar a correção das entradas de que depende (§20, regra 8; 03b, seção 10.2); o que foi
 *   digitado vem como foi gravado. Nada aqui lê o cadastro de hoje.
 * - `montar(entrada, mudanca)`: o evento corrigido a partir do vigente e da mudança (só os campos que mudam).
 * - `contexto(repo, original)` e `congelado(c, chave, novo)`: o valor que a correção mantém do original. Cada valor que o
 *   registro copiou do cadastro (cópia congelada) ou calculou do estado daquele dia (derivado) está em CONGELADOS, com as
 *   entradas de que depende: enquanto nenhuma delas muda, a correção grava o valor do original — nunca o do cadastro de
 *   hoje; quando uma muda, o tratador refaz o valor (com o cadastro do original, quando a entidade é a mesma). As regras de
 *   cadastro que só o cadastro de hoje quebraria (o item desativado depois, a faixa de um parâmetro mudado) também passam
 *   por aqui. A tabela é o contrato que o oráculo confere (tests/apoio-fuzz.js, oraculoCorrecao).
 */
var Correcao = (function () {
  function vazio_(v) {
    return v === null || v === undefined || v === '';
  }
  function nulo_(v) {
    return vazio_(v) ? null : v;
  }
  function br_(d) {
    return Timeline.dataBr(d);
  }
  function limpo_(o) {
    Object.keys(o).forEach(function (k) { if (vazio_(o[k]) || (Array.isArray(o[k]) && !o[k].length)) delete o[k]; });
    return o;
  }
  function agrupar_(lista) {
    var m = {};
    (lista || []).forEach(function (x) { (m[x.animal_id] = m[x.animal_id] || []).push(x); });
    return m;
  }
  /**
   * A forma prevista de um título em parcelas iguais (a entrada compacta tem uma forma só): a das parcelas em aberto; a da
   * parcela paga é a do pagamento, que a baixa transportada leva (PARCELAS.baixa). Sem parcela em aberto, a da primeira.
   */
  function formaPrevista_(ts) {
    var aberta = ts.filter(function (x) { return x.status !== 'LIQUIDADA'; })[0];
    return (aberta || ts[0] || {}).forma_pagamento;
  }
  function parcelasOrdem_(lista) {
    // As que nasceram de uma divisão têm o número da original: o vencimento e o valor desempatam (a ordem não depende da planilha).
    return lista.slice().sort(function (a, b) { return (a.parcela_num || 0) - (b.parcela_num || 0) || (a.data_vencimento < b.data_vencimento ? -1 : a.data_vencimento > b.data_vencimento ? 1 : 0) || (b.valor || 0) - (a.valor || 0) || (a.parcela_id < b.parcela_id ? -1 : 1); });
  }
  /** O valor que o servidor propôs (igual à proposta) não é do usuário: vazio na entrada. */
  function proposto_(valor, proposta) {
    return valor === proposta ? null : valor;
  }
  function bool_(v) {
    return v === 'S' || v === true ? true : v === 'N' || v === false ? false : null;
  }

  // ------------------------------------------------------------------ as cópias congeladas e os derivados ----
  /**
   * O contrato da correção (CONTRATOS, seção 50, tabela B): cada valor gravado que NÃO é entrada do usuário e que a correção
   * mantém do original enquanto as entradas de que ele depende não mudam. natureza: COPIA (copiado do cadastro no registro),
   * DERIVADO (calculado do estado daquele dia) ou REGRA (a regra de cadastro que o original já cumpria). `mesmo(c, novo)`: as
   * entradas de que o valor depende são as do original; `valor(c, novo)`: o valor do original ({v} ou null).
   */
  var CONGELADOS = {
    // Todo tipo: a propriedade que o lançamento recebeu da configuração quando veio vazia.
    'EVENTO.propriedade': {
      tipo: 'todos', natureza: 'COPIA', de: 'CONFIGURACOES.propriedade_padrao_id (a propriedade vazia na entrada); na compra e na venda, a do pasto dos animais (CONTRATOS, 83.1); no evento com lançamento ligado aos animais ou a um pasto, a do pasto deles no dia do fato (84.1)', depende: 'a propriedade informada', grava: 'EVENTOS.property_id',
      // A propriedade não tem marca do digitado: a entrada a leva sempre como gravada (o formulário a preenche e o dono a vê), e
      // a cópia só vale para o pedido que a omite (o reenvio de um cliente da API) — CONTRATOS, seção 54.
      valor: function (c) { return vazio_(c.original.property_id) ? null : { v: c.original.property_id }; },
    },
    // SANIDADE: as cópias do produto do cadastro (03b: nome_produto e periodo_carencia_dias, cópias congeladas; 03a,
    // MOVIMENTOS_ESTOQUE.custo_unitario: congelado no movimento) e do protocolo.
    'SANIDADE.nome_produto': {
      tipo: 'SANIDADE', natureza: 'COPIA', de: 'PRODUTOS.nome', depende: 'produto_id', grava: 'SANIDADE.nome_produto',
      valor: function (c, n) { var r = sanidadeDoProduto_(c, n.produto_id); return r && !vazio_(r.nome_produto) ? { v: r.nome_produto } : null; },
    },
    'SANIDADE.fabricante': {
      tipo: 'SANIDADE', natureza: 'COPIA', de: 'PRODUTOS.fabricante (vazio na entrada)', depende: 'produto_id', grava: 'SANIDADE.fabricante',
      valor: function (c, n) { var r = sanidadeDoProduto_(c, n.produto_id); return r && c.pj.fabricante_informado !== true ? { v: nulo_(r.fabricante) } : null; },
    },
    'SANIDADE.periodo_carencia_dias': {
      tipo: 'SANIDADE', natureza: 'COPIA', de: 'PRODUTOS.carencia_padrao_dias (vazio na entrada)', depende: 'produto_id', grava: 'SANIDADE.periodo_carencia_dias',
      // Só a carência que o original copiou do produto (o campo veio vazio: `carencia_informada` false); a digitada não tem cópia —
      // apagá-la na correção vale a padrão do produto, como no registro.
      valor: function (c, n) { var r = sanidadeDoProduto_(c, n.produto_id); return r && c.pj.carencia_informada === false ? { v: typeof r.periodo_carencia_dias === 'number' ? r.periodo_carencia_dias : null } : null; },
    },
    'SANIDADE.custo_unitario': {
      tipo: 'SANIDADE', natureza: 'COPIA', de: 'PRODUTOS.custo_unitario', depende: 'produto_id', grava: 'MOVIMENTOS_ESTOQUE.custo_unitario (saída)',
      valor: function (c, n) {
        var mov = linhas_(c, 'MOVIMENTOS_ESTOQUE').filter(function (x) { return x.tipo === 'SAIDA' && x.product_id === n.produto_id; })[0];
        return mov ? { v: typeof mov.custo_unitario === 'number' && mov.custo_unitario > 0 ? mov.custo_unitario : null } : null;
      },
    },
    'SANIDADE.conta_consumo': {
      tipo: 'SANIDADE', natureza: 'COPIA', de: 'PRODUTOS.categoria (a conta do consumo)', depende: 'produto_id', grava: 'FINANCEIRO.conta_id (consumo)',
      valor: function (c, n) { var f = consumoDoProduto_(c, n.produto_id); return f ? { v: f.conta_id } : null; },
    },
    'SANIDADE.rotulo_consumo': {
      tipo: 'SANIDADE', natureza: 'COPIA', de: 'PRODUTOS.categoria (o nome dela na descrição do consumo)', depende: 'produto_id', grava: 'FINANCEIRO.descricao (consumo)',
      valor: function (c, n) {
        var f = consumoDoProduto_(c, n.produto_id);
        var m = f && /^Consumo de (.+): /.exec(f.descricao || '');
        return m ? { v: m[1] } : null;
      },
    },
    'SANIDADE.recorrencia_protocolo': {
      tipo: 'SANIDADE', natureza: 'COPIA', de: 'PROTOCOLOS_SANITARIOS.recorrencia_tipo e intervalo_dias (a próxima proposta)', depende: 'protocol_id', grava: 'payload_json.intervalo_protocolo_dias e recorrencia_protocolo; SANIDADE.data_proxima_aplicacao',
      valor: function (c, n) {
        if (!protocoloDoOriginal_(c, n.protocol_id)) return null;
        if (typeof c.pj.intervalo_protocolo_dias === 'number') return { v: { recorrencia: 'INTERVALO_DIAS', intervalo: c.pj.intervalo_protocolo_dias } };
        // Sem intervalo congelado: o original registrou que o protocolo não propunha a próxima (recorrência de outro tipo).
        return typeof c.pj.recorrencia_protocolo === 'string' ? { v: { recorrencia: c.pj.recorrencia_protocolo, intervalo: null } } : null;
      },
    },
    'SANIDADE.procedimento_protocolo': {
      tipo: 'SANIDADE', natureza: 'REGRA', de: 'PROTOCOLOS_SANITARIOS.tipo_procedimento (PROTOCOLO_DE_OUTRO_PROCEDIMENTO)', depende: 'protocol_id, subtipo', grava: 'SANIDADE.protocol_id',
      valor: function (c, n) { return linhas_(c, 'SANIDADE').some(function (r) { return r.protocol_id === n.protocol_id && r.tipo_procedimento === n.procedimento; }) ? { v: true } : null; },
    },
    'SANIDADE.dose_por_peso': {
      tipo: 'SANIDADE', natureza: 'DERIVADO', de: 'dose por kg × o peso do animal na data (pesagem ou referência da categoria)', depende: 'produto_id ou nome_produto, modo_dose, dose_referencia, event_date, o animal', grava: 'SANIDADE.dose; MOVIMENTOS_ESTOQUE.quantidade; rateio do consumo',
      valor: function (c, n) {
        var o = c.original;
        if (o.event_type !== 'SANIDADE' || o.event_date !== n.data || c.pj.modo_dose !== 'POR_PESO' || c.pj.dose_referencia !== n.dose_referencia) return null;
        var r = linhas_(c, 'SANIDADE').filter(function (x) { return x.animal_id === n.animal_id; })[0];
        // A dose digitada (payload `doses_informadas`) não é derivada do peso: apagá-la na correção a refaz pelo peso.
        if (!r || typeof r.dose !== 'number' || (Array.isArray(c.pj.doses_informadas) && c.pj.doses_informadas.indexOf(n.animal_id) >= 0)) return null;
        var mesmo = n.produto_id ? r.produto_id === n.produto_id : vazio_(r.produto_id) && Utils.normalizarTexto(r.nome_produto || '') === Utils.normalizarTexto(n.nome_produto || '');
        return mesmo ? { v: r.dose } : null;
      },
    },
    // ESTOQUE: a entrada do mesmo produto (o payload congela o fator e o movimento; a descrição, o nome do produto).
    'ESTOQUE.fator_conversao': {
      tipo: 'ESTOQUE', natureza: 'COPIA', de: 'PRODUTOS.fator_conversao', depende: 'product_id', grava: 'payload_json.fator_conversao; FINANCEIRO.quantidade',
      valor: function (c, n) { return entradaDoProduto_(c, n.product_id) && typeof c.pj.fator_conversao === 'number' ? { v: c.pj.fator_conversao } : null; },
    },
    'ESTOQUE.com_movimento': {
      tipo: 'ESTOQUE', natureza: 'COPIA', de: 'PRODUTOS.controla_estoque', depende: 'product_id', grava: 'payload_json.com_movimento; MOVIMENTOS_ESTOQUE (entrada)',
      valor: function (c, n) {
        if (!entradaDoProduto_(c, n.product_id)) return null;
        // A entrada gravada antes do campo `com_movimento` é julgada pela existência do movimento.
        return { v: typeof c.pj.com_movimento === 'boolean' ? c.pj.com_movimento : linhas_(c, 'MOVIMENTOS_ESTOQUE').some(function (x) { return x.tipo === 'ENTRADA' && x.product_id === n.product_id; }) };
      },
    },
    // ESTOQUE: o acerto que tira do estoque (a perda, o vencimento, a contagem a menor) do mesmo produto — o custo da quantidade
    // perdida e a conta dela são os do acerto original (revisão da Fase 4, rodada 2, achado 7).
    'ESTOQUE.custo_perda': {
      tipo: 'ESTOQUE', natureza: 'COPIA', de: 'PRODUTOS.custo_unitario', depende: 'product_id', grava: 'MOVIMENTOS_ESTOQUE.custo_unitario (acerto); FINANCEIRO.valor (perda)',
      valor: function (c, n) {
        var mov = linhas_(c, 'MOVIMENTOS_ESTOQUE').filter(function (x) { return x.tipo === 'AJUSTE' && x.product_id === n.product_id && typeof x.quantidade === 'number' && x.quantidade < 0; })[0];
        return mov ? { v: typeof mov.custo_unitario === 'number' && mov.custo_unitario > 0 ? mov.custo_unitario : null } : null;
      },
    },
    'ESTOQUE.conta_perda': {
      tipo: 'ESTOQUE', natureza: 'COPIA', de: 'PRODUTOS.categoria (a conta da perda)', depende: 'product_id', grava: 'FINANCEIRO.conta_id (perda)',
      valor: function (c, n) { var f = consumoDoProduto_(c, n.product_id); return f && f.natureza === 'CUSTEIO' ? { v: f.conta_id } : null; },
    },
    'ESTOQUE.nome_perda': {
      tipo: 'ESTOQUE', natureza: 'COPIA', de: 'PRODUTOS.nome (na descrição da perda do insumo)', depende: 'product_id', grava: 'FINANCEIRO.descricao (perda)',
      valor: function (c, n) {
        var f = consumoDoProduto_(c, n.product_id);
        var m = f && /^Perda de (.+): [^:]+$/.exec(f.descricao || '');
        return m ? { v: m[1] } : null;
      },
    },
    'ESTOQUE.nome_produto': {
      tipo: 'ESTOQUE', natureza: 'COPIA', de: 'PRODUTOS.nome (na descrição da compra do insumo)', depende: 'product_id', grava: 'FINANCEIRO.descricao (compra do insumo)',
      valor: function (c, n) {
        var f = entradaDoProduto_(c, n.product_id);
        var m = f && /^Compra de (.+): [^:]+$/.exec(f.descricao || '');
        return m ? { v: m[1] } : null;
      },
    },
    // O brinco que o original dava ao animal (a primeira identificação, a troca, a criação, o brinco lançado errado): as regras
    // do número novo que só o parâmetro de hoje quebraria não o recusam na correção.
    'IDENTIFICACAO.brinco': {
      tipo: 'IDENTIFICACAO', natureza: 'REGRA', de: 'CONFIGURACOES.brinco_somente_numerico e brinco_permite_reuso (as regras do número novo)', depende: 'o animal, o número', grava: 'IDENTIFICACOES (BRINCO)',
      valor: function (c, n) {
        var k = typeof n.chave === 'function' ? n.chave : function (x) { return Utils.normalizarBrinco(x); };
        return !vazio_(n.codigo) && linhas_(c, 'IDENTIFICACOES').some(function (r) { return r.tipo === 'BRINCO' && r.animal_id === n.animal_id && k(r.codigo) === k(n.codigo); }) ? { v: true } : null;
      },
    },
    // A troca (ou a primeira identificação) que o original gravou, com o mesmo animal, o mesmo tipo, o mesmo número e a mesma data:
    // o número em uso logo antes dela, refeito pelo estado de hoje, não a torna VALOR_IGUAL — a troca lançada depois com data de
    // antes, para o mesmo número (os zeros à esquerda ignorados), não desfaz o fato gravado (fuzz das Fases 1 a 4, passada 3:
    // CONTRATOS, seção 63.4). Com outra data, a conferência pelo estado de hoje volta a valer, como no registro.
    'IDENTIFICACAO.troca': {
      tipo: 'IDENTIFICACAO', natureza: 'REGRA', de: 'o número em uso logo antes da troca, pelo estado de hoje (VALOR_IGUAL)', depende: 'o animal, o tipo, o número, event_date', grava: 'IDENTIFICACOES',
      valor: function (c, n) {
        if (c.original.event_type !== 'IDENTIFICACAO' || c.original.event_date !== n.data) return null;
        return linhas_(c, 'IDENTIFICACOES').some(function (r) { return r.animal_id === n.animal_id && r.tipo === n.tipo && r.codigo === n.codigo; }) ? { v: true } : null;
      },
    },
    // REPRODUCAO e DESMAMA: o parâmetro mudado depois não recusa o fato que o original já tinha.
    'REPRODUCAO.idade_gestacional': {
      tipo: 'REPRODUCAO', natureza: 'REGRA', de: 'CONFIGURACOES.dias_gestacao (a faixa da idade da gestação)', depende: 'o animal, idade_gestacional_dias', grava: 'REPRODUCAO.idade_gestacional_dias',
      valor: function (c, n) { return linhas_(c, 'REPRODUCAO').some(function (x) { return x.animal_id === n.animal_id && x.idade_gestacional_dias === n.idade; }) ? { v: true } : null; },
    },
    // A estação de monta do registro (03a, seção 4.10: mudar as datas da estação não mexe nos registros): o original que caía
    // no período dela continua nela na correção com a mesma estação, o mesmo subtipo e a MESMA data; com outra data, a
    // conferência pelo período de hoje da estação volta a valer (seção 50.6).
    'REPRODUCAO.estacao': {
      tipo: 'REPRODUCAO', natureza: 'REGRA', de: 'ESTACOES_MONTA.data_inicio e data_fim (FORA_DA_ESTACAO)', depende: 'estacao_id, o subtipo, event_date', grava: 'REPRODUCAO.estacao_id',
      valor: function (c, n) {
        var o = c.original;
        if (o.event_type !== 'REPRODUCAO' || nulo_(o.event_subtype) !== n.subtipo || o.event_date !== n.data) return null;
        return linhas_(c, 'REPRODUCAO').some(function (r) { return r.estacao_id === n.estacao_id; }) ? { v: true } : null;
      },
    },
    'DESMAMA.cria': {
      tipo: 'DESMAMA', natureza: 'REGRA', de: 'CONFIGURACOES.idade_desmama_padrao_meses (quem é cria ao pé, DL-06)', depende: 'o animal', grava: 'EVENTO_ANIMAIS (SUJEITO)',
      valor: function (c, n) { return c.original.event_type === 'DESMAMA' && linhas_(c, 'EVENTO_ANIMAIS').some(function (l) { return l.animal_id === n.animal_id && (vazio_(l.papel) || l.papel === 'SUJEITO'); }) ? { v: true } : null; },
    },
    'DESMAMA.maes': {
      tipo: 'DESMAMA', natureza: 'DERIVADO', de: 'a mãe de cada bezerro pelo cadastro, presente no rebanho no dia', depende: 'os bezerros, event_date', grava: 'EVENTO_ANIMAIS (MATRIZ); REPRODUCAO (DESMAMA da mãe)',
      valor: function (c, n) {
        if (c.original.event_type !== 'DESMAMA' || c.original.event_date !== n.data) return null;
        var ls = linhas_(c, 'EVENTO_ANIMAIS');
        var antes = ls.filter(function (l) { return vazio_(l.papel) || l.papel === 'SUJEITO'; }).map(function (l) { return l.animal_id; }).sort();
        var agora = (n.bezerros || []).slice().sort();
        if (antes.length !== agora.length || antes.some(function (x, i) { return x !== agora[i]; })) return null;
        return { v: ls.filter(function (l) { return l.papel === 'MATRIZ'; }).map(function (l) { return l.animal_id; }) };
      },
    },
    // NASCIMENTO: o pasto e a raça que o parto tirou da mãe quando vieram vazios (o estado da mãe naquele dia).
    'NASCIMENTO.pasto_crias': {
      tipo: 'NASCIMENTO', natureza: 'DERIVADO', de: 'o pasto da mãe no dia do parto (pasto vazio na entrada)', depende: 'a mãe, event_date', grava: 'EVENTO_ANIMAIS.pasto_destino_id (CRIA)',
      valor: function (c, n) {
        // O pasto digitado (payload `pasto_crias_informado`) não foi tirado da mãe: apagá-lo na correção o tira da mãe na data.
        if (c.original.event_type !== 'NASCIMENTO' || c.original.event_date !== n.data || maeDoParto_(c) !== n.mae_id || c.pj.pasto_crias_informado === true) return null;
        var cria = linhas_(c, 'EVENTO_ANIMAIS').filter(function (l) { return l.papel === 'CRIA'; })[0];
        return cria ? { v: nulo_(cria.pasto_destino_id) } : null;
      },
    },
    'NASCIMENTO.raca_cria': {
      tipo: 'NASCIMENTO', natureza: 'DERIVADO', de: 'a raça da mãe (raça vazia na entrada)', depende: 'a mãe, a cria', grava: 'atributos_iniciais_json.raca; ANIMAIS.raca (CRIA)',
      valor: function (c, n) {
        // A raça digitada (payload `racas_informadas`) não foi tirada da mãe: apagá-la na correção a tira da mãe.
        if (c.original.event_type !== 'NASCIMENTO' || maeDoParto_(c) !== n.mae_id || (Array.isArray(c.pj.racas_informadas) && c.pj.racas_informadas.indexOf(n.animal_id) >= 0)) return null;
        var cria = linhas_(c, 'EVENTO_ANIMAIS').filter(function (l) { return l.papel === 'CRIA' && l.animal_id === n.animal_id; })[0];
        return cria ? { v: nulo_((cria.atributos_iniciais_json || {}).raca) } : null;
      },
    },
    // AJUSTE_INVENTARIO: o valor de antes que o ajuste gravou (o cadastro do animal antes dele; na reclassificação, a categoria
    // manual que valia logo antes da posição) e a regra VALOR_IGUAL (o ajuste que o estado de hoje torna sem efeito continua
    // sendo o fato gravado). Com outra data, a posição é outra: refeito pelo estado, como no registro.
    'AJUSTE.valor_anterior': {
      tipo: 'AJUSTE_INVENTARIO', natureza: 'DERIVADO', de: 'o cadastro do animal antes do ajuste (VALOR_IGUAL quando é o valor novo)', depende: 'o animal, o campo, o valor novo, event_date', grava: 'AJUSTES.valor_anterior',
      valor: function (c, n) {
        if (c.original.event_type !== 'AJUSTE_INVENTARIO' || c.original.event_date !== n.data) return null;
        var a = linhas_(c, 'AJUSTES').filter(function (x) { return x.animal_id === n.animal_id && x.campo === n.campo && nulo_(x.valor_novo) === nulo_(n.valor_novo); })[0];
        return a ? { v: nulo_(a.valor_anterior) } : null;
      },
    },
    // VENDA: as bases estimadas do rateio (a última pesagem de cada animal até a data) e o nome do tipo da dedução.
    'VENDA.bases_estimadas': {
      tipo: 'VENDA', natureza: 'DERIVADO', de: 'a última pesagem de cada animal até a data (sem o peso de cada um), ou a divisão por cabeça quando algum não tinha pesagem', depende: 'os animais, event_date, modalidade, pesos e carcaças informados, peso vivo total', grava: 'RATEIOS e ALOCACOES_FINANCEIRAS; EVENTO_ANIMAIS.valor_individual',
      valor: function (c, n) {
        if (c.original.event_type !== 'VENDA' || c.original.event_date !== n.data) return null;
        var vd = linhas_(c, 'VENDAS')[0];
        if (!vd || vd.modalidade !== n.modalidade || vd.peso_vivo_total_kg !== n.peso_vivo_total_kg) return null;
        var receita = linhas_(c, 'FINANCEIRO').filter(function (f) { return f.conta_id === n.conta_receita; })[0];
        var rat = receita ? c.repo.por('RATEIOS', 'financial_id', receita.financial_id)[0] : null;
        // A divisão por cabeça que o original escolheu porque algum animal não tinha pesagem até a data (sem o peso de cada um,
        // num negócio por peso): a pesagem retroativa lançada depois não a troca pelo peso estimado.
        var porPeso = vd.modalidade !== 'CABECA' && vd.modalidade !== 'LOTE';
        var semPesoNasLinhas = linhas_(c, 'EVENTO_ANIMAIS').every(function (l) { return typeof l.peso !== 'number'; });
        if (rat && rat.criterio === 'CABECAS' && porPeso && semPesoNasLinhas && n.animais.length > 1 && n.animais.length === c.repo.por('ALOCACOES_FINANCEIRAS', 'rateio_id', rat.rateio_id).length) return { v: 'CABECAS' };
        if (!rat || rat.criterio !== 'PESO_VIVO' || !/^Base estimada:/.test(rat.justificativa || '')) return null;
        var bases = {};
        c.repo.por('ALOCACOES_FINANCEIRAS', 'rateio_id', rat.rateio_id).forEach(function (a) { bases[a.animal_id] = a.base_valor; });
        var ids = n.animais;
        if (ids.length !== Object.keys(bases).length || ids.some(function (id) { return typeof bases[id] !== 'number'; })) return null;
        return { v: ids.map(function (id) { return bases[id]; }) };
      },
    },
    // RATEIO (Fase 4, E4.3): a base de cada animal que o rateio gravou (a contagem na data-base, o peso vigente, os dias de
    // permanência) é a observação do dia do rateio (03b, seção 12.3: "o rateio congela a base"). A correção com as mesmas
    // entradas da base (o lançamento, o critério, o escopo, o período, a data-base e os animais escolhidos) grava a mesma base,
    // ainda que um fato lançado depois a mudasse (isso é o alerta "rateio desatualizado", e o caminho é ratear de novo);
    // mudar uma delas refaz a base pela conta de hoje.
    'RATEIO.bases': {
      tipo: 'RATEIO', natureza: 'DERIVADO', de: 'a base de cada animal na data-base ou no período (Rateio.bases)', depende: 'financial_id, criterio, escopo_tipo e a referência, periodo_inicio, periodo_fim, data_base, os animais escolhidos (no MANUAL, com o valor digitado de cada um)', grava: 'ALOCACOES_FINANCEIRAS.base_valor; RATEIOS.base_total; EVENTOS.payload_json.composicao_dias',
      valor: function (c, n) {
        if (c.original.event_type !== 'RATEIO' || !c.cru) return null;
        var r = linhas_(c, 'RATEIOS')[0];
        if (!r || r.financial_id !== n.financial_id) return null;
        var g = Rateio.specGravado(c.cru, r);
        // No MANUAL, a entrada é também o valor digitado de cada animal (a base dele): o mesmo valor em cada um dá a base gravada, e
        // a lista não é conferida de novo contra os fatos lançados depois (fuzz das Fases 1 a 4: a morte retroativa de um escolhido
        // recusava a correção sem mudança); mudado um valor, a conta é a de hoje.
        var manual = n.criterio === 'MANUAL';
        var ids = function (l) { return (l || []).map(function (x) { return x.animal_id + (manual ? ':' + x.valor : ''); }).sort().join('|'); };
        var mesmo = g.criterio === n.criterio && g.escopo_tipo === n.escopo_tipo && nulo_(g.escopo_ref) === nulo_(n.escopo_ref) && nulo_(g.periodo_inicio) === nulo_(n.periodo_inicio)
          && nulo_(g.periodo_fim) === nulo_(n.periodo_fim) && nulo_(g.data_base) === nulo_(n.data_base) && ids(g.animais) === ids(n.escopo_tipo === 'LISTA' || manual ? n.animais : []);
        if (!mesmo) return null;
        var allocs = c.cru.cruPor('ALOCACOES_FINANCEIRAS', 'rateio_id', r.rateio_id);
        var m0 = motivoBaseZero_(c.pj, r);
        var estimado = ((c.pj.avisos_aceitos || []).some(function (a) { return a.codigo === 'RATEIO_SEM_PESO'; }));
        // Com um animal só (DIRETO), a base gravada é o valor; o rateio de novo com um animal dá o mesmo DIRETO.
        // A composição da base por dias (os trechos de cada animal) vai junto: a base é a mesma, e a parte de cada passagem também.
        var comp = c.pj.composicao_dias && typeof c.pj.composicao_dias === 'object' ? c.pj.composicao_dias : null;
        return { v: { itens: allocs.map(function (a) { return { animal_id: a.animal_id, base: a.base_valor }; }), motivo: r.total_alocado === 0 && m0 ? m0 : null, estimado: estimado, composicao: comp } };
      },
    },
    // Fase 4, achado do teste aleatório da E4.4 (semente 9970030): a descrição do rateio cita o nome do lançamento (a descrição
    // ou a conta), do pasto, da categoria e do evento como estavam no registro; a correção sem mudança grava a mesma frase, e o
    // nome do cadastro mudado depois (renomear a conta, o pasto) não a reescreve. Mudada uma entrada, a frase é a de hoje.
    'RATEIO.descricao': {
      tipo: 'RATEIO', natureza: 'COPIA', de: 'o nome do lançamento (a descrição ou a conta), do pasto, da categoria e do evento na descrição do rateio', depende: 'financial_id, o critério pedido, escopo_tipo e a referência, periodo_inicio, periodo_fim, data_base', grava: 'EVENTOS.description',
      valor: function (c, n) {
        if (c.original.event_type !== 'RATEIO' || !c.cru || vazio_(c.original.description)) return null;
        var r = linhas_(c, 'RATEIOS')[0];
        if (!r || r.financial_id !== n.financial_id) return null;
        var crit = vazio_(c.pj.criterio_pedido) ? r.criterio : c.pj.criterio_pedido;
        var mesmo = crit === n.criterio && r.escopo_tipo === n.escopo_tipo && nulo_(r.escopo_ref) === nulo_(n.escopo_ref) && nulo_(r.periodo_inicio) === nulo_(n.periodo_inicio)
          && nulo_(r.periodo_fim) === nulo_(n.periodo_fim) && nulo_(r.data_base) === nulo_(n.data_base);
        return mesmo ? { v: c.original.description } : null;
      },
    },
    // Todo tipo com lançamento (Fase 4, E4.2; RN-046): a baixa da parcela paga do original (03b, seção 11: "a substituição
    // transporta a baixa quando valor e vencimento da parcela não mudam"). A baixa é um fato do pagamento, gravado fora do
    // evento (parcela.baixar, ou "Já pago em" no avulso): a correção a mantém na parcela correspondente do substituto; com o
    // valor ou o vencimento mudado, a correção é recusada (desfaça a baixa antes).
    'PARCELAS.baixa': {
      tipo: 'todos', natureza: 'COPIA', de: 'a baixa da parcela paga do original (data, valor pago, juros e multa, desconto, forma)', depende: 'o lançamento, o valor e o vencimento da parcela', grava: 'PARCELAS (status, data_pagamento, valor_pago, juros_multa, desconto, forma_pagamento)',
      valor: function (c, n) {
        var p = vazio_(n.parcela_id) ? null : c.repo.porId('PARCELAS', n.parcela_id);
        if (!p || p.status !== 'LIQUIDADA' || p.financial_id !== n.financial_id || p.valor !== n.valor || p.data_vencimento !== n.data_vencimento) return null;
        if (!linhas_(c, 'FINANCEIRO').some(function (f) { return f.financial_id === p.financial_id; })) return null;
        return { v: { status: 'LIQUIDADA', data_pagamento: p.data_pagamento, valor_pago: p.valor_pago, juros_multa: nulo_(p.juros_multa), desconto: nulo_(p.desconto), forma_pagamento: nulo_(p.forma_pagamento) } };
      },
    },
    // A divisão do título (revisão da Fase 4, rodada 1, achado 1): a parcela dividida (`parcela.desdobrar` ou a baixa em parte) é
    // um fato do título, gravado fora do evento, como a baixa. Quando as parcelas do lançamento correspondente do substituto são,
    // uma a uma, as que valem no original (o mesmo valor, o mesmo vencimento e a mesma situação de pagamento depois do transporte
    // da baixa), o substituto refaz a cadeia do original: as parcelas de origem (CANCELADA), o número e a origem de cada uma das
    // que valem e o dia de cada divisão (o do original: Caixa.diaDoDesdobramento). Com o título mudado, nada: as parcelas são as
    // da correção. n: {financial_id (o do original), parcelas (as do lançamento correspondente no plano do substituto)}.
    'PARCELAS.desdobramento': {
      tipo: 'todos', natureza: 'COPIA', de: 'a divisão das parcelas do original (as parcelas de origem, o número e o dia de cada divisão)', depende: 'o lançamento e as parcelas que valem (o valor, o vencimento e a baixa de cada uma)', grava: 'PARCELAS (a de origem CANCELADA; parcela_num e parcela_origem_id das que nasceram dela); EVENTOS.payload_json.desdobramentos (o dia da divisão)',
      valor: function (c, n) {
        if (!c.cru || vazio_(n.financial_id) || !Array.isArray(n.parcelas)) return null;
        if (!linhas_(c, 'FINANCEIRO').some(function (f) { return f.financial_id === n.financial_id; })) return null;
        var todas = c.cru.cruPor('PARCELAS', 'financial_id', n.financial_id);
        var filhas = {};
        todas.forEach(function (q) { if (!vazio_(q.parcela_origem_id)) (filhas[q.parcela_origem_id] = filhas[q.parcela_origem_id] || []).push(q); });
        var origens = todas.filter(function (q) { return q.status === 'CANCELADA'; });
        // Sem divisão, nada a refazer; a cancelada sem as que nasceram dela é a fonte quebrada (a verificação acusa): não se copia.
        if (!origens.length || origens.some(function (q) { return !filhas[q.parcela_id]; })) return null;
        var folhas = parcelasOrdem_(todas.filter(function (q) { return q.status !== 'CANCELADA'; }));
        if (folhas.length !== n.parcelas.length) return null;
        var usadas = {};
        var mesma = function (a, b) {
          return a.valor === b.valor && a.data_vencimento === b.data_vencimento && (a.status === 'LIQUIDADA') === (b.status === 'LIQUIDADA')
            && ['data_pagamento', 'valor_pago', 'juros_multa', 'desconto'].every(function (k) { return nulo_(a[k]) === nulo_(b[k]); });
        };
        var pares = [];
        var todasCasam = folhas.every(function (f) {
          var q = n.parcelas.filter(function (x) { return !usadas[x.parcela_id] && mesma(f, x) && nulo_(x.forma_pagamento) === nulo_(f.forma_pagamento); })[0]
            || n.parcelas.filter(function (x) { return !usadas[x.parcela_id] && mesma(f, x); })[0];
          if (!q) return false;
          usadas[q.parcela_id] = true;
          pares.push({ nova: q, parcela_num: f.parcela_num, parcela_origem_id: nulo_(f.parcela_origem_id) });
          return true;
        });
        if (!todasCasam) return null;
        // As de origem na ordem da cadeia (a raiz antes das que nasceram dela), cada uma com as filhas (o dia da divisão).
        var porId = {};
        todas.forEach(function (q) { porId[q.parcela_id] = q; });
        var nivel = function (q) { var k = 0; for (var x = q; x && !vazio_(x.parcela_origem_id) && k < 100; x = porId[x.parcela_origem_id]) k++; return k; };
        origens = origens.slice().sort(function (a, b) { return nivel(a) - nivel(b) || (a.parcela_num || 0) - (b.parcela_num || 0) || (a.data_vencimento < b.data_vencimento ? -1 : a.data_vencimento > b.data_vencimento ? 1 : 0); });
        return { v: { origens: origens.map(function (o) { return { linha: o, filhas: filhas[o.parcela_id], parcela_id: o.parcela_id, parcela_num: o.parcela_num, data_vencimento: o.data_vencimento, valor: o.valor, forma_pagamento: nulo_(o.forma_pagamento), documento: nulo_(o.documento), parcela_origem_id: nulo_(o.parcela_origem_id) }; }), folhas: pares } };
      },
    },
    // ENTRADA_INICIAL pela tabela de preços (Fase 4, E4.6; 07, seção 6): o valor de abertura de cada animal que o servidor tirou
    // da tabela no marco zero. Fica o do original enquanto a categoria e o peso do animal no marco zero são os mesmos com o
    // original e com o substituto (o preço gravado depois na tabela não muda o lançamento); o animal sem referência no original
    // continua sem valor. A aplicação de novo pela tabela de hoje (preco.aplicarAbertura) não usa o congelado.
    'ENTRADA_INICIAL.valor_tabela': {
      tipo: 'ENTRADA_INICIAL', natureza: 'DERIVADO', de: 'TABELA_PRECOS vigente no marco zero (o valor estimado do animal nesse dia)', depende: 'a categoria e o peso vigente do animal no marco zero (o sexo, o nascimento, a castração, o reprodutor, os partos, as crias e o peso da entrada)', grava: 'EVENTO_ANIMAIS.valor_individual; FINANCEIRO, RATEIOS e ALOCACOES_FINANCEIRAS do saldo de abertura',
      valor: function (c, n) {
        if (c.pj.valor_abertura_origem !== 'TABELA_PRECOS' || !n.antes || !n.depois) return null;
        if (n.antes.category_id !== n.depois.category_id || n.antes.kg !== n.depois.kg) return null;
        var l = linhas_(c, 'EVENTO_ANIMAIS').filter(function (x) { return x.animal_id === n.animal_id && Number(x.efeito_inventario) === 1 && !!x.atributos_iniciais_json; })[0];
        return l ? { v: typeof l.valor_individual === 'number' ? l.valor_individual : null } : null;
      },
    },
    // A arroba e o rendimento de carcaça padrão do dia da venda (revisão da Fase 4, rodada 4, achados 4 e 10): a margem por arroba de
    // quem saiu não muda com o parâmetro mudado depois, nem quando outro campo da venda é corrigido (regra de tempo (b)(2)).
    // Sem eles no original (a venda gravada antes da rodada 4), os de CONFIGURACOES no instante do registro da venda, pela AUDITORIA
    // (rodada 5, achado 14): nunca os de hoje.
    'VENDA.parametros_arroba': {
      tipo: 'VENDA', natureza: 'COPIA', de: 'CONFIGURACOES.arroba_kg e rendimento_carcaca_padrao_pct (os do dia do registro; sem eles no original, os do instante do registro pela AUDITORIA)', depende: 'nenhuma entrada (a cópia do registro)', grava: 'EVENTOS.payload_json.parametros_arroba',
      valor: function (c) { return parametrosDoRegistro_(c, 'VENDA'); },
    },
    // A arroba do dia da compra (rodada 5, achado 16): a conferência da negociação por arroba da compra corrigida (só a nota fiscal) não
    // usa a arroba de hoje. A compra não a guarda: é a do instante do registro, pela AUDITORIA, e nada a grava.
    'COMPRA.parametros_arroba': {
      tipo: 'COMPRA', natureza: 'COPIA', de: 'CONFIGURACOES.arroba_kg (a do instante do registro, pela AUDITORIA)', depende: 'nenhuma entrada (a do registro)', grava: 'nada (a conferência da negociação por arroba da correção)',
      valor: function (c) { return parametrosDoRegistro_(c, 'COMPRA'); },
    },
    'VENDA.rotulo_deducao': {
      tipo: 'VENDA', natureza: 'COPIA', de: 'LISTAS (TIPO_DEDUCAO_VENDA).rotulo (na descrição proposta da dedução)', depende: 'o tipo da dedução', grava: 'FINANCEIRO.descricao (dedução)',
      valor: function (c, n) {
        var sufixo = ' da venda de ' + br_(c.original.event_date);
        var achado = null;
        (c.pj.deducoes || []).forEach(function (x) {
          if (achado || x.tipo !== n.tipo) return;
          var f = linhas_(c, 'FINANCEIRO').filter(function (y) { return y.financial_id === x.financial_id; })[0];
          var d = f ? String(f.descricao || '') : '';
          if (d.length > sufixo.length && d.slice(-sufixo.length) === sufixo) achado = { v: d.slice(0, d.length - sufixo.length) };
        });
        return achado;
      },
    },
  };
  /**
   * O que a correção precisa do evento vigente (o original): as linhas dele por tabela e o payload. null fora da correção.
   * `repo`: o repositório do comando (por, porId, carregada).
   */
  function contexto(repo, original, cru) {
    if (!original) return null;
    return { repo: repo, cru: cru || null, original: original, pj: original.payload_json || {}, memo: {} };
  }
  /**
   * O primeiro registro da cadeia de correções de um registro de negócio (o original de todos os substitutos: `reversal_of_event_id`
   * até o que não substitui nenhum do mesmo tipo), pelas linhas cruas (o substituído não vale mais). `porId(id)`: a linha crua.
   */
  function primeiroDaCadeia(porId, ev) {
    var x = ev;
    for (var volta = 0; x && !vazio_(x.reversal_of_event_id) && volta < 1000; volta++) {
      var ant = porId(x.reversal_of_event_id);
      if (!ant || ant.event_type !== ev.event_type) break;
      x = ant;
    }
    return x;
  }
  /**
   * A arroba e o rendimento padrão do registro de negócio corrigido (revisão da Fase 4, rodadas 4 e 5; regra de tempo (b)(2)): os
   * guardados no original (`parametros_arroba`); sem eles (o registro gravado antes da rodada 4), os de CONFIGURACOES no instante do
   * registro do primeiro da cadeia, pela trilha da AUDITORIA (Config.parametrosArrobaNoInstante: o que valia logo depois do instante) —
   * nunca os de hoje. null quando o original não é do tipo ou sem a AUDITORIA lida.
   */
  function parametrosDoRegistro_(c, tipo) {
    if (c.original.event_type !== tipo) return null;
    var x = c.pj.parametros_arroba;
    if (x && typeof x === 'object' && typeof x.arroba_kg === 'number') return { v: { arroba_kg: x.arroba_kg, rendimento_padrao_pct: typeof x.rendimento_padrao_pct === 'number' ? x.rendimento_padrao_pct : null } };
    var porId = function (id) { return c.cru ? c.cru.cruPorId('EVENTOS', id) : c.repo.porId('EVENTOS', id); };
    var raiz = primeiroDaCadeia(porId, c.original);
    var possiveis = raiz && !vazio_(raiz.created_at) ? Config.parametrosArrobaNoInstante(c.repo, raiz.created_at, raiz.op_id) : null;
    return possiveis && possiveis.length ? { v: possiveis[possiveis.length - 1], reconstruido: true } : null;
  }
  /** As linhas do original por tabela; o rateio dele lido cru (um re-rateio posterior o deixa de valer, e ele continua sendo dele). */
  var CRUAS = { RATEIOS: true, ALOCACOES_FINANCEIRAS: true };
  function linhas_(c, tabela) {
    if (!(tabela in c.memo)) {
      c.memo[tabela] = !c.repo.carregada(tabela) ? [] : CRUAS[tabela] && c.cru ? c.cru.cruPor(tabela, 'event_id', c.original.event_id) : c.repo.por(tabela, 'event_id', c.original.event_id);
    }
    return c.memo[tabela];
  }
  function sanidadeDoProduto_(c, productId) {
    if (vazio_(productId)) return null;
    return linhas_(c, 'SANIDADE').filter(function (r) { return r.produto_id === productId; })[0] || null;
  }
  /**
   * O motivo da base zero do rateio gravado (o texto que o servidor pôs antes da justificativa do dono): o do payload
   * (`motivo_base_zero`); no rateio gravado antes dele, o da justificativa até a data com que o motivo sempre termina ("… em
   * dd/mm/aaaa." ou "… a dd/mm/aaaa."), que um '. ' no nome do pasto ou da categoria não corta (revisão da Fase 4, rodada 2,
   * achado 10). null sem base zero.
   */
  function motivoBaseZero_(pj, r) {
    if (!r || r.total_alocado !== 0) return null;
    if (pj && typeof pj.motivo_base_zero === 'string' && pj.motivo_base_zero) return pj.motivo_base_zero;
    var m = /^Base zero: (.*? (?:em|a) \d{2}\/\d{2}\/\d{4})\.(?: |$)/.exec(r.justificativa || '');
    return m ? m[1] : null;
  }
  function consumoDoProduto_(c, productId) {
    if (vazio_(productId)) return null;
    return linhas_(c, 'FINANCEIRO').filter(function (f) { return f.product_id === productId; })[0] || null;
  }
  function protocoloDoOriginal_(c, protocolId) {
    return !vazio_(protocolId) && linhas_(c, 'SANIDADE').some(function (r) { return r.protocol_id === protocolId; });
  }
  function entradaDoProduto_(c, productId) {
    var o = c.original;
    if (vazio_(productId) || o.event_type !== 'ESTOQUE' || o.event_subtype !== 'ENTRADA') return null;
    return linhas_(c, 'FINANCEIRO').filter(function (f) { return f.product_id === productId; })[0] || null;
  }
  function maeDoParto_(c) {
    var l = linhas_(c, 'EVENTO_ANIMAIS').filter(function (x) { return x.papel === 'MATRIZ'; })[0];
    return l ? l.animal_id : null;
  }
  /**
   * O valor que a correção mantém do original para `chave` (CONGELADOS), dado o que o novo lançamento tem nas entradas de
   * que ele depende (`novo`): {v} quando as entradas são as do original e ele tem o valor; null fora da correção, com uma
   * entrada mudada ou sem o valor no original (o tratador calcula como no registro).
   */
  function congelado(c, chave, novo) {
    var def = CONGELADOS[chave];
    if (!def) throw Validation.erro('INTERNAL', 'Valor congelado desconhecido na correção: ' + chave + '.');
    if (!c) return null;
    return def.valor(c, novo || {}) || null;
  }
  /** A tabela dos valores congelados (o contrato da seção 50), sem as funções. */
  function tabela() {
    return Object.keys(CONGELADOS).map(function (k) { var d = CONGELADOS[k]; return { chave: k, tipo: d.tipo, natureza: d.natureza, de: d.de, depende: d.depende, grava: d.grava }; });
  }

  // ------------------------------------------------------------------ a entrada sem mudança ----
  var TABELAS_DETALHE = ['IDENTIFICACOES', 'PESAGENS', 'REPRODUCAO', 'BAIXAS', 'AJUSTES', 'SANIDADE', 'MOVIMENTOS_ESTOQUE', 'COMPRAS', 'VENDAS', 'FINANCEIRO', 'RATEIOS'];
  /** As linhas de um evento (L: {por(tabela, coluna, valor), porId(tabela, id)}), como evento.obter as lê. */
  function detalhes_(L, ev) {
    var det = {};
    TABELAS_DETALHE.forEach(function (t) { det[t] = L.por(t, 'event_id', ev.event_id); });
    det.PARCELAS = [];
    // As parcelas que valem (a dividida numa baixa parcial ou num desdobramento fica CANCELADA: as que nasceram dela a substituem).
    det.FINANCEIRO.forEach(function (f) { det.PARCELAS = det.PARCELAS.concat(L.por('PARCELAS', 'financial_id', f.financial_id).filter(function (p) { return p.status !== 'CANCELADA'; })); });
    det.ALOCACOES_FINANCEIRAS = [];
    det.RATEIOS.forEach(function (r) { det.ALOCACOES_FINANCEIRAS = det.ALOCACOES_FINANCEIRAS.concat(L.por('ALOCACOES_FINANCEIRAS', 'rateio_id', r.rateio_id)); });
    return det;
  }
  function contaCodigo_(L, f) {
    var c = f ? L.porId('PLANO_CONTAS', f.conta_id) : null;
    return c ? c.codigo : null;
  }
  /** Só os campos do cabeçalho que o tipo e o subtipo têm, com valor. */
  function camposDoTipo_(tipo, sub, origem) {
    var campos = {};
    EventCatalog.camposEvento(tipo, sub).forEach(function (d) { if (!vazio_(origem[d.id])) campos[d.id] = origem[d.id]; });
    return campos;
  }
  /** Morte e descarte: o lançamento opcional (custo ou receita), sem a descrição e o vencimento propostos. */
  function lancamentoDaSaida_(det, origem, tipo, ev) {
    var f = det.FINANCEIRO[0];
    if (!f) return;
    var p = tipo === 'MORTE' ? 'custo_' : 'receita_';
    var ts = parcelasOrdem_(det.PARCELAS.filter(function (x) { return x.financial_id === f.financial_id; }));
    var t = ts[0] || {};
    origem[p + 'valor'] = f.valor;
    if (tipo === 'MORTE') origem.custo_conta_id = f.conta_id;
    origem[p + 'partner_id'] = f.partner_id;
    origem[p + 'vencimento'] = proposto_(t.data_vencimento, ev.event_date);
    origem[p + 'forma_pagamento'] = formaPrevista_(ts);
    origem[p + 'parcelas_qtd'] = ts.length > 1 ? ts.length : null;
    origem[p + 'documento'] = f.documento;
    origem[p + 'descricao'] = proposto_(f.descricao, (tipo === 'MORTE' ? 'Custos da morte de ' : 'Receita do descarte de ') + br_(ev.event_date));
  }
  /** A despesa paga no ato de um manejo ou da sanidade: o lançamento sem produto, como foi digitado. */
  function despesa_(det, origem, ev, proposta) {
    var f = det.FINANCEIRO.filter(function (x) { return vazio_(x.product_id); })[0];
    if (!f) return;
    var ts = parcelasOrdem_(det.PARCELAS.filter(function (x) { return x.financial_id === f.financial_id; }));
    var t = ts[0] || {};
    origem.custo_valor = f.valor; origem.custo_conta_id = f.conta_id; origem.custo_partner_id = f.partner_id;
    origem.custo_vencimento = proposto_(t.data_vencimento, ev.event_date); origem.custo_forma_pagamento = formaPrevista_(ts);
    origem.custo_parcelas_qtd = ts.length > 1 ? ts.length : null; origem.custo_documento = f.documento;
    origem.custo_descricao = proposta.test(f.descricao || '') ? null : f.descricao;
  }
  function valorPorAnimal_(cab) {
    return cab.criterio_rateio === 'VALOR_INDIVIDUAL' || (cab.criterio_rateio === 'DIRETO' && cab.modalidade === 'CABECA' && (cab.preco_unitario === null || cab.preco_unitario === undefined));
  }
  /** No lote, o critério que aceita o que a linha gravou (com um animal o gravado é DIRETO, que não é opção do lançamento). */
  function criterioDaEntrada_(modalidade, criterio, linhasEv) {
    if (modalidade !== 'LOTE') return null;
    if (criterio !== 'DIRETO') return criterio;
    var l = linhasEv[0] || {};
    return !vazio_(l.peso_carcaca_kg) ? 'PESO_CARCACA' : 'CABECAS';
  }
  function linhasDoNegocio_(ev, linhas, efeito) {
    var hist = ev.pre_marco_zero === true;
    return linhas.filter(function (l) { return Number(l.efeito_inventario) === (hist ? 0 : efeito); });
  }
  function entradaCompra_(L, ev, det, linhas, origem, out) {
    var linhasEv = linhasDoNegocio_(ev, linhas, 1);
    var cp = det.COMPRAS[0] || {};
    var fins = det.FINANCEIRO;
    var principal = fins.filter(function (f) { return contaCodigo_(L, f) === 'COMPRA_ANIMAIS'; })[0] || fins[0] || {};
    var custos = fins.filter(function (f) { return f !== principal; });
    var tipos = FinancialService.tiposDosCustos(custos, cp.frete || 0) || [];
    var parcelasDe = function (id) { return det.PARCELAS.filter(function (x) { return x.financial_id === id; }); };
    var rat = det.RATEIOS.filter(function (r) { return r.financial_id === principal.financial_id; })[0] || {};
    var bases = {};
    det.ALOCACOES_FINANCEIRAS.forEach(function (a) { if (a.rateio_id === rat.rateio_id) bases[a.animal_id] = a.base_valor; });
    var idents = agrupar_(det.IDENTIFICACOES);
    var pesos = agrupar_(det.PESAGENS);
    var pastoLote = linhasEv.length ? nulo_(linhasEv[0].pasto_destino_id) : null;
    var todosPesados = linhasEv.length && linhasEv.every(function (l) { return typeof l.peso === 'number'; });
    origem.partner_id = ev.partner_id || principal.partner_id; origem.finalidade = cp.finalidade; origem.modalidade = cp.modalidade;
    origem.base_peso = cp.modalidade === 'ARROBA' ? cp.base_peso : null;
    if (cp.rendimento_tipo === 'NEGOCIADO' || cp.rendimento_tipo === 'ESTIMADO') { origem.rendimento_carcaca_pct = cp.rendimento_carcaca_pct; origem.rendimento_tipo = cp.rendimento_tipo; }
    origem.preco_unitario = cp.preco_unitario; origem.peso_total_kg = todosPesados ? null : cp.peso_total_kg;
    origem.valor_animais = cp.valor_animais; origem.criterio_rateio = criterioDaEntrada_(cp.modalidade, cp.criterio_rateio, linhasEv);
    origem.justificativa_rateio = cp.criterio_rateio === 'MANUAL' ? rat.justificativa : null;
    origem.pasto_destino_id = pastoLote; origem.gta_numero = cp.gta_numero; origem.nota_fiscal = cp.nota_fiscal; origem.condicoes = cp.observacoes;
    var comValor = valorPorAnimal_(cp);
    out.animais = linhasEv.map(function (l) {
      var at = l.atributos_iniciais_json;
      var ids = idents[l.animal_id] || [];
      var cod = function (t) { var x = ids.filter(function (i) { return i.tipo === t; })[0]; return x ? x.codigo : null; };
      var ps = (pesos[l.animal_id] || [])[0];
      var v = {
        animal_id: l.animal_id, brinco: cod('BRINCO'), brinco_origem: cod('BRINCO_ORIGEM'), pasto_destino_id: l.pasto_destino_id !== pastoLote ? l.pasto_destino_id : null,
        peso: l.peso, metodo_pesagem: ps ? ps.metodo : null, peso_carcaca_kg: l.peso_carcaca_kg, valor_individual: comValor ? l.valor_individual : null,
        base_manual: cp.criterio_rateio === 'MANUAL' && typeof bases[l.animal_id] === 'number' ? bases[l.animal_id] : null, observacoes: l.observacoes,
      };
      if (at) {
        var a = L.porId('ANIMAIS', l.animal_id);
        out.criados.push(l.animal_id);
        Object.assign(v, {
          nome: a ? a.nome : null, sexo: at.sexo, raca: at.raca, data_nascimento: at.data_nascimento, data_nascimento_confianca: at.data_nascimento_confianca,
          castrado: bool_(at.castrado), reprodutor: bool_(at.reprodutor), partos_previos: at.partos_previos, situacao_reprodutiva: at.situacao_reprodutiva, data_prevista_parto: at.data_prevista_parto,
          outras_identificacoes: ids.filter(function (x) { return x.tipo !== 'BRINCO' && x.tipo !== 'BRINCO_ORIGEM'; }).map(function (x) { return { tipo: x.tipo, codigo: x.codigo }; }),
        });
      }
      return limpo_(v);
    });
    // Parcela única = o pagamento inteiro: o valor fica vazio, para acompanhar o valor dos animais corrigido.
    out.parcelas = parcelasOrdem_(parcelasDe(principal.financial_id)).map(function (x, k, todas) { return limpo_({ data_vencimento: x.data_vencimento, valor: todas.length === 1 ? null : x.valor, forma_pagamento: x.forma_pagamento, documento: x.documento }); });
    // Os fretes antes dos outros custos (a ordem em que o registro os grava).
    out.custos = custos.map(function (f, k) { return { f: f, tipo: tipos[k] === 'OUTRO' ? 'OUTRO' : 'FRETE' }; }).sort(function (a, b) { return ((a.tipo === 'OUTRO') - (b.tipo === 'OUTRO')) || (a.f.financial_id < b.f.financial_id ? -1 : 1); }).map(function (x) {
      var ts = parcelasOrdem_(parcelasDe(x.f.financial_id));
      var t = ts[0] || {};
      var proposta = (x.tipo === 'FRETE' ? 'Frete' : 'Outros custos') + ' da compra de ' + br_(ev.event_date);
      return limpo_({ tipo: x.tipo, valor: x.f.valor, partner_id: x.f.partner_id, data_vencimento: proposto_(t.data_vencimento, ev.event_date), parcelas_qtd: ts.length > 1 ? ts.length : null, forma_pagamento: formaPrevista_(ts), documento: x.f.documento, descricao: proposto_(x.f.descricao, proposta) });
    });
  }
  function entradaVenda_(L, ev, det, linhas, origem, out) {
    var linhasEv = linhasDoNegocio_(ev, linhas, -1);
    var vd = det.VENDAS[0] || {};
    var fins = det.FINANCEIRO;
    var receita = fins.filter(function (f) { return contaCodigo_(L, f) === 'VENDA_ANIMAIS'; })[0] || fins[0] || {};
    var tipoDe = {};
    ((ev.payload_json || {}).deducoes || []).forEach(function (x) { tipoDe[x.financial_id] = x.tipo; });
    var parcelasDe = function (id) { return det.PARCELAS.filter(function (x) { return x.financial_id === id; }); };
    var rat = det.RATEIOS.filter(function (r) { return r.financial_id === receita.financial_id; })[0] || {};
    var bases = {};
    det.ALOCACOES_FINANCEIRAS.forEach(function (a) { if (a.rateio_id === rat.rateio_id) bases[a.animal_id] = a.base_valor; });
    var pesos = agrupar_(det.PESAGENS);
    var todosPesados = linhasEv.length && linhasEv.every(function (l) { return typeof l.peso === 'number'; });
    var todasCarcacas = linhasEv.length && linhasEv.every(function (l) { return typeof l.peso_carcaca_kg === 'number'; });
    origem.partner_id = ev.partner_id || receita.partner_id; origem.finalidade = vd.finalidade; origem.modalidade = vd.modalidade;
    origem.base_peso = vd.modalidade === 'ARROBA' ? vd.base_peso : null;
    if (vd.rendimento_tipo === 'NEGOCIADO' || vd.rendimento_tipo === 'ESTIMADO') { origem.rendimento_carcaca_pct = vd.rendimento_carcaca_pct; origem.rendimento_tipo = vd.rendimento_tipo; }
    origem.preco_unitario = vd.preco_unitario;
    origem.peso_vivo_total_kg = todosPesados ? null : vd.peso_vivo_total_kg;
    origem.peso_carcaca_total_kg = vd.base_peso === 'CARCACA' && !todasCarcacas ? vd.peso_carcaca_total_kg : null;
    origem.valor_bruto = vd.valor_bruto; origem.desconto_comercial = vd.desconto_comercial ? vd.desconto_comercial : null;
    origem.criterio_rateio = criterioDaEntrada_(vd.modalidade, vd.criterio_rateio, linhasEv);
    origem.justificativa_rateio = vd.criterio_rateio === 'MANUAL' ? rat.justificativa : null;
    origem.gta_numero = vd.gta_numero; origem.nota_fiscal = vd.nota_fiscal; origem.condicoes = vd.observacoes;
    // O pasto de origem fica vazio quando é o da linha do tempo (o servidor o tira dela).
    var comValor = valorPorAnimal_(vd);
    out.animais = linhasEv.map(function (l) {
      var ps = (pesos[l.animal_id] || [])[0];
      return limpo_({ animal_id: l.animal_id, peso: l.peso, metodo_pesagem: ps && ps.metodo !== 'BALANCA' ? ps.metodo : null, peso_carcaca_kg: l.peso_carcaca_kg,
        valor_individual: comValor ? l.valor_individual : null, base_manual: vd.criterio_rateio === 'MANUAL' && typeof bases[l.animal_id] === 'number' ? bases[l.animal_id] : null,
        motivo_saida: l.motivo_saida, observacoes: l.observacoes });
    });
    var recebimentos = parcelasOrdem_(parcelasDe(receita.financial_id));
    out.parcelas = recebimentos.map(function (x, k, todas) { return limpo_({ data_vencimento: x.data_vencimento, valor: todas.length === 1 ? null : x.valor, forma_pagamento: x.forma_pagamento, documento: x.documento }); });
    out.deducoes = fins.filter(function (f) { return f !== receita; }).map(function (f) {
      var tsd = parcelasDe(f.financial_id);
      var t = tsd[0] || {};
      var tipo = tipoDe[f.financial_id] || 'OUTRA';
      var retida = f.retida_pelo_comprador === true || f.retida_pelo_comprador === 'S';
      // O que o servidor propôs não é do usuário: a descrição (o nome do tipo da dedução gravado nela, CONGELADOS), o parceiro
      // da retida (o comprador) e o vencimento (o primeiro recebimento na retida; a data da venda na outra).
      var vencPadrao = retida ? (recebimentos[0] || {}).data_vencimento : ev.event_date;
      var sufixo = ' da venda de ' + br_(ev.event_date);
      var d = String(f.descricao || '');
      var proposta = d.length > sufixo.length && d.slice(-sufixo.length) === sufixo;
      return limpo_({ tipo: tipo, valor: f.valor, retida_pelo_comprador: retida, partner_id: retida ? proposto_(f.partner_id, ev.partner_id) : f.partner_id,
        data_vencimento: proposto_(t.data_vencimento, vencPadrao), forma_pagamento: formaPrevista_(parcelasOrdem_(tsd)), documento: f.documento, descricao: proposta ? null : f.descricao });
    });
  }
  function entradaMovimento_(L, ev, det, linhas, origem, out) {
    var tipo = ev.event_type;
    var payload = ev.payload_json || {};
    if (tipo === 'TRANSFERENCIA') {
      var l0 = linhas[0] || {};
      origem.pasto_origem_id = l0.pasto_origem_id; origem.pasto_destino_id = l0.pasto_destino_id; origem.gta_numero = payload.gta_numero;
      out.animais = linhas.map(function (l) { return { animal_id: l.animal_id }; });
    } else if (tipo === 'MORTE' || tipo === 'DESCARTE') {
      var b0 = det.BAIXAS[0] || {};
      origem.causa = b0.causa; origem.diagnostico = b0.diagnostico; origem.destino = b0.destino; origem.motivo = b0.motivo;
      lancamentoDaSaida_(det, origem, tipo, ev);
      out.animais = linhas.map(function (l) { return limpo_({ animal_id: l.animal_id, observacoes: l.observacoes }); });
    } else {
      var rep = det.REPRODUCAO[0] || {};
      var pesos = agrupar_(det.PESAGENS);
      var idents = agrupar_(det.IDENTIFICACOES);
      var crias = linhas.filter(function (l) { return l.papel === 'CRIA'; });
      var at0 = (crias[0] && crias[0].atributos_iniciais_json) || {};
      // O pasto e a raça que o servidor tirou da mãe (o campo veio vazio) ficam vazios, para acompanhar a mãe e a data
      // corrigidas; vazios, a correção mantém os do original enquanto a mãe e a data não mudam (CONGELADOS). Os digitados
      // (payload `pasto_crias_informado` e `racas_informadas`) vêm como foram gravados — nada se compara com o estado de hoje
      // da mãe.
      var racasDigitadas = Array.isArray(payload.racas_informadas) ? payload.racas_informadas : [];
      origem.pasto_destino_id = crias[0] && payload.pasto_crias_informado === true ? nulo_(crias[0].pasto_destino_id) : crias[0] ? null : nulo_(payload.pasto_destino_id);
      // A certeza do pai está nas crias vivas; no parto só de natimorto, no evento (payload `pai_confianca`).
      origem.pai_id = rep.touro_id || at0.pai_id; origem.pai_confianca = at0.pai_confianca || payload.pai_confianca; origem.tipo_parto = rep.tipo_parto;
      out.animais = linhas.filter(function (l) { return l.papel === 'MATRIZ'; }).map(function (l) { return { animal_id: l.animal_id }; });
      out.crias = crias.map(function (l) {
        var at = l.atributos_iniciais_json || {};
        var a = L.porId('ANIMAIS', l.animal_id);
        var br = (idents[l.animal_id] || []).filter(function (x) { return x.tipo === 'BRINCO'; })[0];
        var ps = (pesos[l.animal_id] || [])[0];
        out.criados.push(l.animal_id);
        return limpo_({ animal_id: l.animal_id, situacao_nascimento: 'VIVO', sexo: at.sexo, brinco: br ? br.codigo : null, nome: a ? a.nome : null, raca: racasDigitadas.indexOf(l.animal_id) >= 0 ? nulo_(at.raca) : null, peso: l.peso, metodo_pesagem: ps ? ps.metodo : null, observacoes: l.observacoes });
      });
      for (var k = 0; k < (rep.qtd_natimortos || 0); k++) out.crias.push({ situacao_nascimento: 'NATIMORTO' });
    }
  }
  /** O dado de cada certeza (a certeza apagada junto com ele não é dado digitado). */
  var DADO_DA_CERTEZA = { mae_confianca: 'mae_id', pai_confianca: 'pai_id', data_nascimento_confianca: 'data_nascimento' };
  var NOME_CERTEZA = { mae_confianca: 'A certeza da mãe', pai_confianca: 'A certeza do pai', data_nascimento_confianca: 'A certeza do nascimento' };
  var NOME_DADO = { mae_id: 'a mãe', pai_id: 'o pai', data_nascimento: 'a data de nascimento' };
  function certezaApagadaJunto_(ajustes, x) {
    var dado = DADO_DA_CERTEZA[x.campo];
    return !!dado && vazio_(x.valor_novo) && ajustes.some(function (y) { return y.animal_id === x.animal_id && y.campo === dado && vazio_(y.valor_novo); });
  }
  /** O valor gravado em AJUSTES (texto canônico) como a entrada o leva, pelo tipo do campo corrigível. */
  function valorDoAjuste_(campo, v) {
    if (vazio_(v)) return '';
    var sub = EventCatalog.tipo('AJUSTE_INVENTARIO').subtipos.CORRECAO_CADASTRO;
    var t = ((sub && sub.campos_corrigiveis) || {})[campo] || {};
    return t.tipo === 'bool' ? (v === 'S' ? 'S' : 'N') : String(v);
  }
  function entradaManejo_(L, ev, det, linhas, origem, out) {
    var sub = ev.event_subtype;
    var payload = ev.payload_json || {};
    var idents = agrupar_(det.IDENTIFICACOES);
    var ajustes = agrupar_(det.AJUSTES);
    if (ev.event_type === 'IDENTIFICACAO') {
      origem.tipo_identificacao = (det.IDENTIFICACOES[0] || {}).tipo;
      out.animais = linhas.map(function (l) { var x = (idents[l.animal_id] || [])[0] || {}; return limpo_({ animal_id: l.animal_id, codigo: sub === 'REMOCAO' ? null : x.codigo, motivo: x.motivo, observacoes: l.observacoes }); });
    } else if (ev.event_type === 'MARCACAO') {
      origem.acao = payload.acao; origem.motivo_descarte = payload.motivo_descarte;
      out.animais = linhas.map(function (l) { return limpo_({ animal_id: l.animal_id, observacoes: l.observacoes }); });
    } else {
      var a0 = det.AJUSTES[0] || {};
      origem.justificativa = a0.justificativa || payload.motivo_ajuste || (sub === 'DIVERGENCIA_CONTAGEM' && !(linhas[0] || {}).observacoes ? (det.BAIXAS[0] || {}).observacoes : null);
      // A certeza apagada junto com o dado (Tabela A: derivada — a mãe, o pai ou o nascimento apagados apagam também a certeza)
      // não é dado digitado: fica fora da entrada, e a correção a refaz com o dado.
      if (sub === 'CORRECAO_CADASTRO') out.animais = det.AJUSTES.filter(function (x) { return !certezaApagadaJunto_(det.AJUSTES, x); }).map(function (x) { return { animal_id: x.animal_id, campo: x.campo, valor_novo: valorDoAjuste_(x.campo, x.valor_novo) }; });
      else out.animais = linhas.map(function (l) {
        var aj = (ajustes[l.animal_id] || [])[0] || {};
        if (sub === 'IDENTIFICACAO_INCORRETA') return limpo_({ animal_id: l.animal_id, brinco: aj.valor_novo || ((idents[l.animal_id] || [])[0] || {}).codigo });
        if (sub === 'CORRECAO_LOCALIZACAO') return limpo_({ animal_id: l.animal_id, pasto_destino_id: l.pasto_destino_id });
        if (sub === 'RECLASSIFICACAO') return limpo_({ animal_id: l.animal_id, categoria_manual_id: aj.valor_novo });
        return limpo_({ animal_id: l.animal_id, observacoes: l.observacoes });
      });
    }
  }
  function entradaPesagem_(L, ev, det, linhas, origem, out) {
    var payload = ev.payload_json || {};
    var pes = agrupar_(det.PESAGENS);
    var p0 = det.PESAGENS[0] || {};
    var lote = typeof payload.peso_total_lote_kg === 'number';
    origem.tipo_pesagem = p0.tipo;
    origem.metodo_pesagem = lote ? 'BALANCA' : p0.metodo;
    origem.jejum = payload.jejum === true ? true : null;
    if (lote) { origem.peso_total_lote_kg = payload.peso_total_lote_kg; origem.qtd_cabecas_lote = payload.qtd_cabecas_lote; }
    out.animais = linhas.map(function (l) {
      var x = (pes[l.animal_id] || [])[0] || {};
      return limpo_({ animal_id: l.animal_id, peso: lote ? null : x.peso_kg, observacoes: x.observacoes || l.observacoes });
    });
  }
  function entradaSanidade_(L, ev, det, linhas, origem, out) {
    var payload = ev.payload_json || {};
    var regs = det.SANIDADE;
    var r0 = regs[0] || {};
    var porAnimal = agrupar_(regs);
    origem.protocol_id = r0.protocol_id; origem.produto_id = r0.produto_id; origem.nome_produto = r0.produto_id ? null : r0.nome_produto;
    // O fabricante do produto do cadastro é cópia congelada (CONGELADOS): vazio, a correção mantém o do original; o digitado
    // (payload `fabricante_informado`) e o do nome livre vêm como foram gravados.
    origem.fabricante = r0.produto_id && payload.fabricante_informado !== true ? null : r0.fabricante;
    origem.lote = r0.lote; origem.validade = r0.validade; origem.via_aplicacao = r0.via_aplicacao; origem.motivo = r0.motivo; origem.diagnostico = r0.diagnostico;
    origem.veterinario = r0.veterinario;
    origem.modo_dose = payload.modo_dose; origem.dose_referencia = payload.dose_referencia;
    var doses = regs.map(function (r) { return r.dose; });
    var soma = doses.length && doses.every(function (d) { return typeof d === 'number'; }) ? doses.reduce(function (t, d) { return t + Math.round(d * 10000); }, 0) / 10000 : null;
    // A quantidade informada vem como foi gravada; a soma das doses fica vazia (a marca `quantidade_informada`; o lançamento sem
    // a marca é julgado pela soma).
    var informada = typeof payload.quantidade_informada === 'boolean' ? payload.quantidade_informada : payload.modo_dose === 'TOTAL' || payload.quantidade_consumida_total !== soma;
    if (typeof payload.quantidade_consumida_total === 'number' && informada) origem.quantidade_consumida_total = payload.quantidade_consumida_total;
    if (!r0.produto_id) origem.unidade_dose = regs.map(function (r) { return r.unidade_dose; }).filter(Boolean)[0] || null;
    // A carência digitada (e a do nome livre) vem como foi gravada; a que o servidor copiou do produto (`carencia_informada`
    // false) fica vazia — a correção a mantém pelo produto do original e a refaz pelo produto novo (CONGELADOS).
    origem.periodo_carencia_dias = r0.produto_id && payload.carencia_informada === false ? null : r0.periodo_carencia_dias;
    // A próxima proposta pelo intervalo congelado no lançamento fica vazia (a correção da data a refaz por ele); a digitada
    // (`proxima_informada`) vem como foi gravada.
    var iv = payload.intervalo_protocolo_dias;
    origem.data_proxima_aplicacao = typeof iv === 'number' && payload.proxima_informada !== true && Utils.dataValida(ev.event_date) ? proposto_(r0.data_proxima_aplicacao, Utils.somaDias(ev.event_date, iv)) : r0.data_proxima_aplicacao;
    despesa_(det, origem, ev, /: serviço ou produto pago no ato$/);
    // A dose de cada animal: por cabeça, a diferente da do lançamento; por peso, a digitada (payload `doses_informadas`) — a
    // proposta pelo peso fica vazia, para acompanhar a data e a dose por kg corrigidas (CONGELADOS: SANIDADE.dose_por_peso).
    var informadas = Array.isArray(payload.doses_informadas) ? payload.doses_informadas : [];
    out.animais = linhas.map(function (l) {
      var x = (porAnimal[l.animal_id] || [])[0] || {};
      var dose = typeof x.dose !== 'number' ? null
        : payload.modo_dose === 'POR_CABECA' ? (x.dose !== payload.dose_referencia ? x.dose : null)
        : payload.modo_dose === 'POR_PESO' && informadas.indexOf(l.animal_id) >= 0 ? x.dose : null;
      return limpo_({ animal_id: l.animal_id, dose: dose, resultado_exame: x.resultado_exame, observacoes: x.observacoes || l.observacoes });
    });
  }
  function entradaEstoque_(L, ev, det, linhas, origem, out) {
    var payload = ev.payload_json || {};
    var mv = det.MOVIMENTOS_ESTOQUE[0] || {};
    var f = det.FINANCEIRO[0];
    origem.product_id = mv.product_id || (f && f.product_id);
    origem.lote = mv.lote; origem.validade = mv.validade;
    if (ev.event_subtype === 'ENTRADA') {
      origem.qtd_apresentacao = payload.qtd_apresentacao;
      origem.quantidade = typeof payload.qtd_apresentacao === 'number' ? null : f ? f.quantidade : mv.quantidade;
      if (f) {
        var ts = parcelasOrdem_(det.PARCELAS.filter(function (x) { return x.financial_id === f.financial_id; }));
        var t = ts[0] || {};
        origem.valor = f.valor; origem.partner_id = f.partner_id; origem.documento = f.documento;
        origem.vencimento = proposto_(t.data_vencimento, ev.event_date); origem.forma_pagamento = formaPrevista_(ts);
        origem.parcelas_qtd = ts.length > 1 ? ts.length : null;
      }
    } else {
      origem.motivo_ajuste = payload.motivo_ajuste;
      origem.saldo_contado = payload.saldo_contado;
      origem.quantidade = payload.motivo_ajuste === 'CONTAGEM' || typeof mv.quantidade !== 'number' ? null : -mv.quantidade;
    }
    out.animais = [];
  }
  /**
   * O lançamento avulso (Fase 4, E4.1): a conta, o valor, a descrição, o parceiro, o período, a quantidade, o pasto, a
   * categoria, o registro a que se refere, o documento e as parcelas (vencimento, valor, forma, documento). "Já pago em" não
   * vem: a parcela paga do original passa à do substituto pelo transporte da baixa (PARCELAS.baixa), com o mesmo valor e
   * vencimento.
   */
  function entradaAvulso_(L, ev, det, linhas, origem, out) {
    var f = det.FINANCEIRO[0];
    if (!f) return;
    ['conta_id', 'valor', 'descricao', 'partner_id', 'competencia_inicio', 'competencia_fim', 'quantidade', 'pasture_id', 'categoria_animal_id', 'ref_event_id', 'documento'].forEach(function (k) { origem[k] = f[k]; });
    out.parcelas = parcelasOrdem_(det.PARCELAS.filter(function (x) { return x.financial_id === f.financial_id; })).map(function (x, k, todas) {
      return limpo_({ data_vencimento: x.data_vencimento, valor: todas.length === 1 ? null : x.valor, forma_pagamento: x.forma_pagamento, documento: x.documento });
    });
    out.animais = [];
  }
  /**
   * O rateio (Fase 4, E4.3): o lançamento, o critério pedido, o escopo e a referência dele, o período e a data-base (vazios
   * quando são os do lançamento: o servidor os propõe), o valor a ratear (vazio quando é o lançamento inteiro), a justificativa
   * (sem o motivo da base zero, que o servidor escreve) e os animais escolhidos ou o valor de cada um (as alocações).
   */
  function entradaRateio_(L, ev, det, linhas, origem, out) {
    var r = det.RATEIOS[0];
    out.animais = [];
    if (!r) return;
    var fin = L.porId('FINANCEIRO', r.financial_id) || {};
    var pj = ev.payload_json || {};
    var crit = vazio_(pj.criterio_pedido) ? r.criterio : pj.criterio_pedido;
    origem.financial_id = r.financial_id;
    origem.criterio = crit;
    origem.escopo_tipo = r.escopo_tipo;
    if (r.escopo_tipo === 'PASTO') origem.pasture_id = r.escopo_ref;
    if (r.escopo_tipo === 'CATEGORIA') origem.category_id = r.escopo_ref;
    var doLancamento = nulo_(r.periodo_inicio) === nulo_(fin.competencia_inicio) && nulo_(r.periodo_fim) === nulo_(fin.competencia_fim);
    if (crit === 'DIAS_PERMANENCIA' && !doLancamento) { origem.periodo_inicio = r.periodo_inicio; origem.periodo_fim = r.periodo_fim; }
    if (r.escopo_tipo !== 'EVENTO' && crit !== 'DIAS_PERMANENCIA') origem.data_base = proposto_(r.data_base, fin.data_competencia);
    if (r.total_alocado > 0 && r.total_alocado !== fin.valor) origem.valor = r.total_alocado;
    var just = nulo_(r.justificativa);
    var mz = r.total_alocado === 0 ? motivoBaseZero_(pj, r) : null;
    if (just && mz !== null) { var pref = 'Base zero: ' + mz + '.'; just = just.indexOf(pref) === 0 ? nulo_(Utils.aparar(just.slice(pref.length))) : just; }
    origem.justificativa_rateio = just;
    origem.notes = ev.notes;
    if (r.escopo_tipo === 'LISTA' || crit === 'MANUAL') {
      out.animais_rateio = Utils.ordenarPor(det.ALOCACOES_FINANCEIRAS.filter(function (a) { return a.rateio_id === r.rateio_id; }).map(function (a) {
        return limpo_({ animal_id: a.animal_id, valor: crit === 'MANUAL' ? a.valor_alocado : null });
      }), 'animal_id');
    }
  }
  function entradaReproducao_(L, ev, det, linhas, origem, out) {
    var sub = ev.event_subtype;
    var payload = ev.payload_json || {};
    var regs = {};
    det.REPRODUCAO.forEach(function (r) { regs[r.animal_id] = r; });
    var proposta = /: despesa$/;
    despesa_(det, origem, ev, proposta);
    if (ev.event_type === 'REPRODUCAO') {
      var r0 = det.REPRODUCAO[0] || {};
      origem.estacao_id = r0.estacao_id; origem.metodo = r0.metodo; origem.semen_identificacao = r0.semen_identificacao; origem.data_fim = r0.data_fim;
      if (sub === 'COBERTURA' || sub === 'INSEMINACAO') origem.touro_id = r0.touro_id;
      out.animais = linhas.filter(function (l) { return !(l.papel === 'TOURO' && sub !== 'EXPOSICAO'); }).map(function (l) {
        var r = regs[l.animal_id] || {};
        return limpo_({ animal_id: l.animal_id, resultado: r.resultado, idade_gestacional_dias: r.idade_gestacional_dias, data_prevista_parto: r.data_prevista_parto, observacoes: l.observacoes });
      });
    } else if (ev.event_type === 'DESMAMA') {
      var sujeitos = linhas.filter(function (l) { return vazio_(l.papel) || l.papel === 'SUJEITO'; });
      var destinos = sujeitos.map(function (l) { return l.pasto_destino_id; }).filter(Boolean);
      origem.pasto_destino_id = destinos.length ? destinos[0] : null;
      origem.metodo_pesagem = (det.PESAGENS[0] || {}).metodo || null;
      out.animais = sujeitos.map(function (l) { return limpo_({ animal_id: l.animal_id, peso: l.peso, observacoes: l.observacoes }); });
    } else {
      if (ev.event_type === 'CASTRACAO') origem.metodo = payload.metodo;
      if (ev.event_type === 'OCORRENCIA') origem.tipo_ocorrencia = payload.tipo_ocorrencia;
      out.animais = linhas.map(function (l) { return limpo_({ animal_id: l.animal_id, observacoes: l.observacoes }); });
    }
  }
  function entradaEntrada_(L, ev, det, linhas, origem, out) {
    var idents = agrupar_(det.IDENTIFICACOES);
    var pesos = agrupar_(det.PESAGENS);
    var pelaTabela = ev.event_type === 'ENTRADA_INICIAL' && (ev.payload_json || {}).valor_abertura_origem === 'TABELA_PRECOS';
    out.animais = linhas.filter(function (l) { return Number(l.efeito_inventario) === 1; }).map(function (l) {
      var at = l.atributos_iniciais_json;
      var ids = idents[l.animal_id] || [];
      var brinco = ids.filter(function (x) { return x.tipo === 'BRINCO'; })[0];
      if (!at) return limpo_({ animal_id: l.animal_id, brinco: brinco ? brinco.codigo : null, pasto_destino_id: l.pasto_destino_id, observacoes: l.observacoes });
      var a = L.porId('ANIMAIS', l.animal_id);
      out.criados.push(l.animal_id);
      var v = {
        animal_id: l.animal_id, brinco: brinco ? brinco.codigo : null, nome: a ? a.nome : null, sexo: at.sexo, raca: at.raca, data_nascimento: at.data_nascimento,
        data_nascimento_confianca: at.data_nascimento_confianca, mae_id: at.mae_id, mae_confianca: at.mae_confianca, pai_id: at.pai_id, pai_confianca: at.pai_confianca,
        origem: at.origem, castrado: bool_(at.castrado), reprodutor: bool_(at.reprodutor), partos_previos: at.partos_previos, situacao_reprodutiva: at.situacao_reprodutiva,
        data_prevista_parto: at.data_prevista_parto, pasto_destino_id: l.pasto_destino_id, observacoes: l.observacoes,
        outras_identificacoes: ids.filter(function (x) { return x.tipo !== 'BRINCO'; }).map(function (x) { return { tipo: x.tipo, codigo: x.codigo }; }),
      };
      if (ev.event_type === 'ENTRADA_INICIAL') {
        var ps = (pesos[l.animal_id] || [])[0];
        v.data_entrada = at.data_entrada; v.data_entrada_confianca = at.data_entrada_confianca;
        // Pela tabela de preços (Fase 4, E4.6), o valor de cada animal é do servidor (o congelado da correção): fica vazio.
        v.peso = l.peso; v.metodo_pesagem = ps ? ps.metodo : null; v.valor_abertura = pelaTabela ? null : l.valor_individual;
      }
      return limpo_(v);
    });
    // O modo do valor de abertura (03b, seção 2.6): o gravado no evento; sem modo gravado (o rebanho inicial sem nenhum valor
    // de abertura), INFORMADO — o modo em que o valor de cada animal é opcional, o que o evento é. Vazio, a tela poria o padrão
    // dela e a revisão acusaria uma alteração que não houve ("de vazio para Informado em cada animal"); o servidor só grava o modo
    // no payload com valor digitado ou pela tabela (EventService.abertura_), e a correção sem mudança fica igual ao original.
    if (ev.event_type === 'ENTRADA_INICIAL') origem.valor_abertura_origem = nulo_((ev.payload_json || {}).valor_abertura_origem) || 'INFORMADO';
  }
  /**
   * A entrada sem mudança do evento `ev` (os dados de evento.corrigir, sem `event_id` e `justificativa`): {tipo, subtipo,
   * campos, animais, e os grupos do tipo (parcelas, custos, deducoes, crias)} e, à parte, `criados` (os animais que o
   * evento criou: na correção eles são reaproveitados com todos os atributos; os demais itens são os animais do lançamento).
   * L: {por(tabela, coluna, valor), porId(tabela, id)} — o leitor das linhas gravadas (nada do cadastro nem do estado de hoje).
   */
  function entrada(L, ev) {
    var tipo = ev.event_type;
    var sub = nulo_(ev.event_subtype);
    var det = detalhes_(L, ev);
    var linhas = L.por('EVENTO_ANIMAIS', 'event_id', ev.event_id);
    var origem = { event_date: ev.event_date, property_id: ev.property_id, description: ev.description, responsible: ev.responsible, notes: ev.notes };
    var out = { tipo: tipo, animais: [], criados: [] };
    if (sub) out.subtipo = sub;
    if (tipo === 'COMPRA') entradaCompra_(L, ev, det, linhas, origem, out);
    else if (tipo === 'VENDA') entradaVenda_(L, ev, det, linhas, origem, out);
    else if (['NASCIMENTO', 'TRANSFERENCIA', 'MORTE', 'DESCARTE'].indexOf(tipo) >= 0) entradaMovimento_(L, ev, det, linhas, origem, out);
    else if (['IDENTIFICACAO', 'MARCACAO', 'AJUSTE_INVENTARIO'].indexOf(tipo) >= 0) entradaManejo_(L, ev, det, linhas, origem, out);
    else if (tipo === 'PESAGEM') entradaPesagem_(L, ev, det, linhas, origem, out);
    else if (tipo === 'SANIDADE') entradaSanidade_(L, ev, det, linhas, origem, out);
    else if (tipo === 'ESTOQUE') entradaEstoque_(L, ev, det, linhas, origem, out);
    else if (tipo === 'LANCAMENTO_FINANCEIRO') entradaAvulso_(L, ev, det, linhas, origem, out);
    else if (tipo === 'RATEIO') entradaRateio_(L, ev, det, linhas, origem, out);
    else if (['REPRODUCAO', 'DESMAMA', 'CASTRACAO', 'OCORRENCIA'].indexOf(tipo) >= 0) entradaReproducao_(L, ev, det, linhas, origem, out);
    else entradaEntrada_(L, ev, det, linhas, origem, out);
    out.campos = camposDoTipo_(tipo, sub, origem);
    return out;
  }

  // ------------------------------------------------------------------ o evento corrigido pela mudança ----
  var GRUPOS = ['parcelas', 'custos', 'deducoes', 'crias', 'animais_rateio'];
  /**
   * O item da entrada que a mudança cita (índice, ou −1 = item novo). O item é o do animal; na correção de cadastro, que tem um
   * item por dado do animal, o do animal E do campo (`campo`). Com mais de um item do animal e a mudança sem o campo, ela é
   * ambígua: recusada dizendo o porquê, em vez de cair no primeiro.
   */
  function itemDaMudanca_(itens, x) {
    if (vazio_(x.animal_id)) return -1;
    var doAnimal = [];
    itens.forEach(function (a, k) { if (a.animal_id === x.animal_id) doAnimal.push(k); });
    var porCampo = doAnimal.some(function (k) { return !vazio_(itens[k].campo); });
    if (!porCampo) return doAnimal.length ? doAnimal[0] : -1;
    if (vazio_(x.campo)) {
      if (doAnimal.length <= 1) return doAnimal.length ? doAnimal[0] : -1;
      throw Validation.erro('VALIDATION', 'A mudança cita um animal com mais de um dado nesta correção de cadastro: diga qual dado (o campo) ela muda.', [{ codigo: 'MUDANCA_AMBIGUA', campo: 'campo', animal_id: x.animal_id, mensagem: 'Diga qual dado deste animal a mudança corrige (o campo): esta correção de cadastro tem ' + doAnimal.length + ' dados dele.' }]);
    }
    var k0 = doAnimal.filter(function (k) { return itens[k].campo === x.campo; })[0];
    return k0 === undefined ? -1 : k0;
  }
  function semItem_(itens, x) {
    var dado = DADO_DA_CERTEZA[x.campo];
    if (dado && itens.some(function (a) { return a.animal_id === x.animal_id && a.campo === dado && vazio_(a.valor_novo); })) {
      return NOME_CERTEZA[x.campo] + ' sai junto com ' + NOME_DADO[dado] + ' nesta correção: não é um dado à parte. Para manter a certeza, tire da correção o apagamento d' + (dado === 'pai_id' ? 'o pai' : dado === 'mae_id' ? 'a mãe' : 'a data de nascimento') + '.';
    }
    return vazio_(x.campo) ? 'Este animal não está no lançamento: não há o que tirar.' : 'Este lançamento não corrige esse dado deste animal: não há o que tirar.';
  }
  /**
   * O evento corrigido a partir da entrada sem mudança do vigente e da mudança: {campos: {campo: valor (null apaga)},
   * animais: [{animal_id, ...campos do animal (null apaga)} | {animal_id, remover: true} | item novo sem animal_id na lista],
   * e os grupos inteiros que mudam (parcelas, custos, deducoes, crias)}. O que a mudança não cita fica como no vigente.
   */
  function montar(base, mudanca) {
    var d = Utils.clonar(base);
    var mu = mudanca || {};
    delete d.criados;
    Object.keys(mu.campos || {}).forEach(function (k) { if (vazio_(mu.campos[k])) delete d.campos[k]; else d.campos[k] = mu.campos[k]; });
    (Array.isArray(mu.animais) ? mu.animais : []).forEach(function (x) {
      if (!x || typeof x !== 'object') return;
      var i = itemDaMudanca_(d.animais, x);
      if (x.remover === true) {
        // Tirar o que o lançamento não tem não é mudança nenhuma: a correção que diria que gravou sem fazer o pedido é recusada,
        // com o porquê (a certeza apagada junto com o dado sai com ele; CONTRATOS, seção 54).
        if (i < 0) throw Validation.erro('VALIDATION', 'A mudança tira um dado que este lançamento não tem como dado próprio.', [{ codigo: 'MUDANCA_SEM_ITEM', campo: vazio_(x.campo) ? 'animal_id' : x.campo, animal_id: x.animal_id || null, mensagem: semItem_(d.animais, x) }]);
        d.animais.splice(i, 1);
        return;
      }
      var alvo = i >= 0 ? d.animais[i] : (d.animais[d.animais.length] = {});
      Object.keys(x).forEach(function (k) { if (k === 'remover') return; if (vazio_(x[k])) delete alvo[k]; else alvo[k] = x[k]; });
    });
    GRUPOS.forEach(function (g) { if (Array.isArray(mu[g])) d[g] = Utils.clonar(mu[g]); });
    return d;
  }

  return {
    CONGELADOS: CONGELADOS,
    contexto: contexto,
    primeiroDaCadeia: primeiroDaCadeia,
    congelado: congelado,
    tabela: tabela,
    entrada: entrada,
    montar: montar,
  };
})();
