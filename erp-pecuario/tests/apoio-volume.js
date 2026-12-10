'use strict';
/**
 * Base sintética grande para medir desempenho e volumetria (Fase 5, E5.5; CONTRATOS, seção 76). Não é arquivo de teste.
 *
 * O gerador é DETERMINÍSTICO (semente fixa, sem Math.random nem relógio real) e monta a base como o dono a montaria na conta real:
 * cada passo é um pedido à função pública `api()`, com a chave de idempotência dele, e os avisos (NEEDS_CONFIRMATION) aceitos
 * como a tela aceitaria. Nada é escrito direto nas abas: o que se mede é o sistema de verdade sobre uma base de verdade.
 *
 * O rebanho (padrão: 500 cabeças, 5 anos, até "hoje" do harness, 13/11/2026):
 *  - marco zero no dia 1 do mês, `anos` antes de dezembro de 2026, com ~90% das cabeças numa entrada inicial em lotes de 50
 *    (vacas com partos anteriores, touros, novilhas, garrotes e bezerros), em 10 pastos de duas propriedades (um arrendado);
 *  - reprodução: a estação de monta de cada ano (1/11 a 31/1), a exposição das fêmeas com 25 meses ou mais e dos touros no
 *    primeiro dia, o diagnóstico 150 dias depois (80% positivas) e o parto de cada positiva entre 285 e 345 dias depois da
 *    exposição, um lançamento NASCIMENTO por vaca (a cria com brinco e peso); no primeiro ano, as prenhas do marco zero parem;
 *  - desmama aos ~8 meses (20/4), por pasto de destino, com o peso; castração dos machos da recria 30 dias depois;
 *  - pesagens NO CURRAL (fevereiro, junho e outubro): o rebanho inteiro, em blocos de 20 animais por lançamento, como a fila do
 *    modo curral envia (Weights, BLOCO = 20);
 *  - sanidade: vacinação semestral do rebanho (a compra das doses no mesmo dia, com estoque controlado e custo por dose), um
 *    lançamento por pasto; vermifugação dos pastos da recria no dia seguinte a cada pesagem (sem estoque); tratamentos
 *    individuais (dois por mês);
 *  - compras de 40 garrotes em março e setembro (por cabeça, com frete e duas parcelas); vendas de bois por arroba de carcaça
 *    (junho e dezembro), de vacas de descarte por arroba de peso vivo (julho) e de bezerros desmamados por kg vivo (maio), na
 *    medida que mantém o rebanho perto de `cabecas`; quatro transferências e oito mortes por ano;
 *  - financeiro: em todo mês, o preço de referência por kg vivo, o sal mineral (rateado por cabeça no rebanho inteiro), a
 *    energia, o diesel e os salários; a contabilidade a cada trimestre; o arrendamento do pasto arrendado (com a competência do
 *    mês, rateado pelos dias de permanência no dia 1 do mês seguinte); as baixas nos dias 10 e 25 de tudo que venceu (receitas
 *    e despesas); e o fechamento do mês retrasado no dia 12 (a trava do período fechado passa a valer em todo comando).
 *
 * `montarBase(opcoes)`: opcoes {anos (1 a 5; padrão 5), cabecas (padrão 500), semente, aoAno(info)}. Devolve {s (o sistema do
 * apoio, com o gas), ids (pastos, parceiros, produtos, contas, estações, uma vaca velha, um garrote), stats (por rota e tipo:
 * n, cpu_ms total e máximo, leituras e gravações máximas — o custo de cada comando na base que cresce), anos (o resumo de cada
 * ano), comandos, montagem_ms}.
 */
const S = require('./apoio-sistema');

const HOJE = '2026-11-13';

/** Gerador pseudoaleatório de 32 bits (mulberry32), determinístico pela semente. */
function sorteio(semente) {
  let a = semente >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const dia = (ano, mes, d) => String(ano) + '-' + String(mes).padStart(2, '0') + '-' + String(d).padStart(2, '0');
function somaDias(data, n) {
  const t = Date.UTC(Number(data.slice(0, 4)), Number(data.slice(5, 7)) - 1, Number(data.slice(8, 10))) + n * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}
function diffDias(a, b) {
  const t = (d) => Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)));
  return Math.round((t(b) - t(a)) / 86400000);
}
function ultimoDia(ano, mes) {
  return new Date(Date.UTC(ano, mes, 0)).toISOString().slice(0, 10);
}
function mesAnterior(ano, mes, n) {
  let a = ano;
  let m = mes - n;
  while (m < 1) { m += 12; a -= 1; }
  while (m > 12) { m -= 12; a += 1; }
  return { ano: a, mes: m };
}

/** CPU do processo (usuário + sistema), em ms. */
function cpuMs() {
  const c = process.cpuUsage();
  return (c.user + c.system) / 1000;
}

/**
 * Chama a api() como a tela: com a chave, aceitando os avisos que vierem. Mede a CPU e as requisições do envio final
 * (o primeiro envio que só pediu confirmação também conta no custo da rota, como na conta real).
 */
function chamador(s, stats, prefixo) {
  let chaves = 0;
  function registrar(nome, cpu, m) {
    const x = stats[nome] || (stats[nome] = { n: 0, cpu_ms: 0, cpu_max_ms: 0, leituras_max: 0, gravacoes_max: 0, ultimo_cpu_ms: 0 });
    x.n += 1;
    x.cpu_ms += cpu;
    x.cpu_max_ms = Math.max(x.cpu_max_ms, cpu);
    x.ultimo_cpu_ms = cpu;
    x.leituras_max = Math.max(x.leituras_max, m.leituras);
    x.gravacoes_max = Math.max(x.gravacoes_max, m.gravacoes);
  }
  return function chamar(rota, dados, rotulo) {
    const chave = (prefixo || 'vol-') + (++chaves);
    let avisos = [];
    for (let tentativa = 0; tentativa < 3; tentativa++) {
      const c0 = cpuMs();
      const m = s.gas.requisicoes.medir(() => S.js(s.gas.exec(() => s.G.api({ rota, dados: dados || {}, idempotencyKey: chave, avisosAceitos: avisos }))));
      const r = m.valor;
      registrar(rotulo || rota, cpuMs() - c0, m);
      if (r.ok) return r.data;
      if (r.error.code === 'NEEDS_CONFIRMATION') { avisos = avisos.concat(r.error.details.map((d) => d.codigo)); continue; }
      throw new Error((rotulo || rota) + ' recusado: ' + JSON.stringify(r.error).slice(0, 800));
    }
    throw new Error((rotulo || rota) + ': avisos sem fim');
  };
}

function montarBase(opcoes) {
  const o = Object.assign({ anos: 5, cabecas: 500, semente: 20261209 }, opcoes || {});
  if (!(o.anos >= 1 && o.anos <= 5)) throw new Error('anos de 1 a 5');
  const rnd = sorteio(o.semente);
  const entre = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const ANO_FIM = 2026;
  const D0 = dia(ANO_FIM - o.anos, 12, 1);
  const t0 = Date.now();
  const s = S.sistema({ config: { data_marco_zero: D0, caixa_saldo_inicial: '5000000', caixa_saldo_inicial_data: D0 } });
  const stats = {};
  const chamar = chamador(s, stats);
  const conta = (cod) => s.tabela('PLANO_CONTAS').find((c) => c.codigo === cod).conta_id;
  const categoria = (cod) => s.tabela('CATEGORIAS').find((c) => c.codigo === cod).category_id;

  // ---------------------------------------------------------------- cadastros ----
  const prop2 = chamar('propriedade.salvar', { campos: { nome: 'Retiro São José', area_total_ha: 300 } }).property_id;
  const P = { sede: S.PASTOS.A, corrego: S.PASTOS.B };
  const novos = [
    ['baixada', S.PROP, 'Pasto da Baixada', 80, 'PROPRIO'], ['novilhas', S.PROP, 'Pasto das Novilhas', 90, 'PROPRIO'],
    ['recria1', S.PROP, 'Recria 1', 90, 'PROPRIO'], ['recria2', S.PROP, 'Recria 2', 85, 'PROPRIO'],
    ['maternidade', S.PROP, 'Maternidade', 70, 'PROPRIO'], ['engorda', prop2, 'Engorda do Retiro', 120, 'PROPRIO'],
    ['reserva', prop2, 'Reserva do Retiro', 100, 'PROPRIO'], ['arrendado', prop2, 'Pasto Arrendado', 70, 'ARRENDADO'],
  ];
  novos.forEach(([k, prop, nome, area, posse]) => { P[k] = chamar('pasto.salvar', { campos: { property_id: prop, nome, area_hectares: area, posse, capacidade_estimada_ua_ha: 2.5 } }).pasture_id; });
  // A propriedade de cada pasto: a venda e a compra ficam na propriedade do pasto dos animais, uma por propriedade (CONTRATOS, seção 83).
  const PROP_DO_PASTO = { [P.sede]: S.PROP, [P.corrego]: S.PROP };
  novos.forEach(([k, prop]) => { PROP_DO_PASTO[P[k]] = prop; });
  const PASTOS_CRIA = [P.sede, P.corrego, P.baixada, P.maternidade];
  const PASTOS_RECRIA = [P.recria1, P.recria2, P.novilhas];
  const parceiro = (nome, tipos) => chamar('parceiro.salvar', { campos: { nome, tipos } }).partner_id;
  const F = {
    fornecedor: parceiro('Casa Agropecuária', ['FORNECEDOR']), leilao: parceiro('Leilão da Região', ['FORNECEDOR']),
    frigorifico: parceiro('Frigorífico do Vale', ['COMPRADOR']), comprador: parceiro('Recriador Vizinho', ['COMPRADOR']),
    arrendador: parceiro('Vizinho do Arrendamento', ['FORNECEDOR']), energia: parceiro('Companhia de Energia', ['FORNECEDOR']),
    posto: parceiro('Posto da Estrada', ['FORNECEDOR']), contador: parceiro('Escritório Contábil', ['FORNECEDOR']),
  };
  const vacina = chamar('produto.salvar', { campos: { nome: 'Vacina (base de volume)', categoria: 'VACINA', unidade: 'dose', custo_unitario: 1.5, controla_estoque: true } }).product_id;
  const vermifugo = chamar('produto.salvar', { campos: { nome: 'Vermífugo (base de volume)', categoria: 'VERMIFUGO', unidade: 'mL', custo_unitario: 0.04, controla_estoque: false } }).product_id;
  const protVacina = chamar('protocolo.salvar', { campos: { nome: 'Vacina semestral', tipo_procedimento: 'VACINA', product_id: vacina, sexo_aplicavel: 'AMBOS', recorrencia_tipo: 'INTERVALO_DIAS', intervalo_dias: 180 } }).protocol_id;
  const protVermifugo = chamar('protocolo.salvar', { campos: { nome: 'Vermifugação da recria', tipo_procedimento: 'VERMIFUGO', product_id: vermifugo, sexo_aplicavel: 'AMBOS', idade_min_meses: 6, idade_max_meses: 36, recorrencia_tipo: 'INTERVALO_DIAS', intervalo_dias: 120 } }).protocol_id;
  const C = { sal: conta('ALIMENTACAO'), energia: conta('ENERGIA'), diesel: conta('COMBUSTIVEL'), salario: conta('MAO_DE_OBRA'), contabil: conta('CONTABILIDADE'), arrendamento: conta('ARRENDAMENTO_PASTO') };
  chamar('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 280000, vigencia_inicio: D0, fonte: 'Base de volume' } });

  // ---------------------------------------------------------------- o rebanho do script ----
  /** id → {id, sexo, nasc, pasto, tipo (VACA, TOURO, NOVILHA, GARROTE, BEZERRO, COMPRADO, NASCIDO), castrado, partos[]} */
  const A = new Map();
  let brinco = 10000;
  const presentes = () => Array.from(A.values());
  const sair = (ids) => ids.forEach((id) => A.delete(id));
  /** Peso em kg pelo modelo de ganho (o mesmo animal na mesma data dá sempre o mesmo peso). */
  function pesoEm(a, data) {
    const idade = diffDias(a.nasc, data);
    const teto = a.sexo === 'M' ? (a.castrado ? 560 : 620) : 470;
    const base = 32 + idade * (a.sexo === 'M' ? 0.55 : 0.45);
    const desvio = (parseInt(a.id.slice(-4), 16) % 41) - 20;
    return Math.max(25, Math.min(teto, Math.round(base + desvio)));
  }

  // Marco zero: ~90% das cabeças, em lotes de 50.
  const n0 = Math.round(o.cabecas * 0.9);
  const planoD0 = [];
  const quota = { VACA: Math.round(n0 * 0.42), TOURO: Math.max(4, Math.round(n0 * 0.02)), NOVILHA: Math.round(n0 * 0.12), GARROTE: Math.round(n0 * 0.22) };
  quota.BEZERRO = n0 - quota.VACA - quota.TOURO - quota.NOVILHA - quota.GARROTE;
  Object.keys(quota).forEach((tipo) => {
    for (let i = 0; i < quota[tipo]; i++) {
      const x = { tipo };
      if (tipo === 'VACA') Object.assign(x, { sexo: 'F', idade: entre(1100, 3600), pasto: PASTOS_CRIA[i % PASTOS_CRIA.length], partos_previos: entre(1, 6) });
      if (tipo === 'TOURO') Object.assign(x, { sexo: 'M', idade: entre(1500, 2500), pasto: PASTOS_CRIA[i % PASTOS_CRIA.length], reprodutor: true, castrado: false });
      if (tipo === 'NOVILHA') Object.assign(x, { sexo: 'F', idade: entre(430, 730), pasto: P.novilhas, partos_previos: 0 });
      if (tipo === 'GARROTE') Object.assign(x, { sexo: 'M', idade: entre(370, 730), pasto: i % 2 ? P.recria1 : P.recria2, castrado: rnd() < 0.6, reprodutor: false });
      if (tipo === 'BEZERRO') Object.assign(x, { sexo: i % 2 ? 'M' : 'F', idade: entre(90, 240), pasto: PASTOS_CRIA[i % PASTOS_CRIA.length], castrado: false, reprodutor: false });
      planoD0.push(x);
    }
  });
  for (let l = 0; l < planoD0.length; l += 50) {
    const lote = planoD0.slice(l, l + 50);
    const r = chamar('evento.registrar', S.entradaInicial(lote.map((x) => S.bicho({
      brinco: String(++brinco), sexo: x.sexo, pasto_destino_id: x.pasto, data_nascimento: somaDias(D0, -x.idade), data_nascimento_confianca: 'ESTIMADA',
      partos_previos: x.partos_previos, castrado: x.castrado, reprodutor: x.reprodutor, metodo_pesagem: 'BALANCA',
      peso: Math.max(60, Math.min(800, Math.round(40 + x.idade * (x.sexo === 'M' ? 0.5 : 0.4)))),
    })), { event_date: D0 }), 'evento.registrar ENTRADA_INICIAL');
    r.animais.forEach((a, i) => A.set(a.animal_id, { id: a.animal_id, sexo: lote[i].sexo, nasc: somaDias(D0, -lote[i].idade), pasto: lote[i].pasto, tipo: lote[i].tipo, castrado: !!lote[i].castrado, partos: [] }));
  }
  const vacaVelha = Array.from(A.values()).filter((a) => a.tipo === 'VACA').sort((a, b) => (a.nasc < b.nasc ? -1 : 1))[0].id;

  // ---------------------------------------------------------------- o plano, dia a dia ----
  /** ações por data: [{data, ordem, fn}] — ordem: 0 entradas, 1 manejo, 2 saídas, 3 financeiro (como a fazenda lança o dia). */
  const acoes = [];
  const em = (data, ordem, fn) => { if (data >= D0 && data <= HOJE) acoes.push({ data, ordem, fn }); };
  const pendentesPagar = () => s.tabela('PARCELAS');
  let comandos = 0;
  const conta1 = () => { comandos += 1; };
  const estacoes = [];
  const prenhas = new Map(); // vaca → data do parto previsto
  let financeiroDoLancamento = null;
  const financialDe = (eventId) => {
    financeiroDoLancamento = s.tabela('FINANCEIRO').filter((f) => f.event_id === eventId);
    return financeiroDoLancamento[0].financial_id;
  };
  const resumoAnos = [];

  // Prenhas do marco zero (60% das vacas sem bezerro ao pé parem entre agosto e outubro do primeiro ano).
  presentes().filter((a) => a.tipo === 'VACA').forEach((a) => { if (rnd() < 0.6) prenhas.set(a.id, somaDias(dia(ANO_FIM - o.anos + 1, 8, 1), entre(0, 75))); });

  function parto(idMae, data) {
    em(data, 0, () => {
      const m = A.get(idMae);
      if (!m) return;
      const sexo = rnd() < 0.5 ? 'M' : 'F';
      const b = String(++brinco);
      const cria = { situacao_nascimento: 'VIVO', sexo, brinco: b, peso: entre(28, 38), metodo_pesagem: 'BALANCA' };
      const antes = new Set(A.keys());
      const r = chamar('evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: data }, animais: [{ animal_id: idMae }], crias: [cria] }, 'evento.registrar NASCIMENTO');
      conta1();
      const criada = (r.crias || r.animais || []).map((c) => c.animal_id).filter((id) => id && !antes.has(id) && id !== idMae);
      const idCria = criada.length ? criada[0] : s.tabela('ANIMAIS').find((x) => x.brinco_atual === b || x.brinco === b).animal_id;
      A.set(idCria, { id: idCria, sexo, nasc: data, pasto: m.pasto, tipo: 'NASCIDO', castrado: false, partos: [] });
      m.partos.push(data);
      prenhas.delete(idMae);
    });
  }
  prenhas.forEach((d, id) => parto(id, d));

  for (let k = 0; k < o.anos; k++) {
    const ano = ANO_FIM - o.anos + 1 + k; // o ano civil depois do marco zero (o marco zero é 1/12 do ano anterior)
    const cmdAntes = comandos;

    // Financeiro de cada mês (o de dezembro do marco zero entra no primeiro ano).
    const meses = [{ ano: ano - 1, mes: 12 }];
    for (let m = 1; m <= 11; m++) meses.push({ ano, mes: m });
    meses.forEach(({ ano: a, mes }) => {
      const kg = entre(1020, 1180);
      em(dia(a, mes, 1), 3, () => { chamar('preco.salvar', { campos: { escopo: 'GERAL', base: 'KG_VIVO', valor: kg, vigencia_inicio: dia(a, mes, 1), fonte: 'Cotação do boi magro' } }); conta1(); });
      em(dia(a, mes, 5), 3, () => { chamar('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: dia(a, mes, 5), conta_id: C.energia, valor: entre(400, 700) * 100, descricao: 'Energia da sede', partner_id: F.energia }, parcelas: [{ data_vencimento: dia(a, mes, 25) }] }, 'evento.registrar LANCAMENTO_FINANCEIRO'); conta1(); });
      em(dia(a, mes, 8), 3, () => {
        const l = chamar('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: dia(a, mes, 8), conta_id: C.sal, valor: entre(3000, 4500) * 100, descricao: 'Sal mineral do rebanho', partner_id: F.fornecedor }, parcelas: [{ data_vencimento: dia(a, mes, 28) }] }, 'evento.registrar LANCAMENTO_FINANCEIRO');
        conta1();
        chamar('evento.registrar', { tipo: 'RATEIO', campos: { event_date: dia(a, mes, 8), financial_id: financialDe(l.event_id), criterio: 'CABECAS', escopo_tipo: 'REBANHO', data_base: dia(a, mes, 8) } }, 'evento.registrar RATEIO');
        conta1();
      });
      em(dia(a, mes, 15), 3, () => { chamar('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: dia(a, mes, 15), conta_id: C.diesel, valor: entre(900, 1600) * 100, descricao: 'Diesel', partner_id: F.posto }, parcelas: [{ data_vencimento: dia(mesAnterior(a, mes, -1).ano, mesAnterior(a, mes, -1).mes, 10) }] }, 'evento.registrar LANCAMENTO_FINANCEIRO'); conta1(); });
      const fim = ultimoDia(a, mes);
      const prox = mesAnterior(a, mes, -1);
      em(fim, 3, () => {
        chamar('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: fim, conta_id: C.salario, valor: 650000, descricao: 'Salários dos vaqueiros' }, parcelas: [{ data_vencimento: dia(prox.ano, prox.mes, 5) }] }, 'evento.registrar LANCAMENTO_FINANCEIRO');
        conta1();
        if (mes % 3 === 0) { chamar('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: fim, conta_id: C.contabil, valor: 120000, descricao: 'Contabilidade do trimestre', partner_id: F.contador }, parcelas: [{ data_vencimento: dia(prox.ano, prox.mes, 10) }] }, 'evento.registrar LANCAMENTO_FINANCEIRO'); conta1(); }
      });
      // Arrendamento do mês (competência do mês), rateado pelos dias de permanência no dia 1 do mês seguinte.
      em(dia(a, mes, 1), 3, () => {
        const l = chamar('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: dia(a, mes, 1), conta_id: C.arrendamento, valor: 210000, descricao: 'Arrendamento do pasto do vizinho', pasture_id: P.arrendado, partner_id: F.arrendador, competencia_inicio: dia(a, mes, 1), competencia_fim: fim }, parcelas: [{ data_vencimento: dia(a, mes, 10) }] }, 'evento.registrar LANCAMENTO_FINANCEIRO');
        conta1();
        const fid = financialDe(l.event_id);
        if (dia(prox.ano, prox.mes, 1) <= HOJE && presentes().some((x) => x.pasto === P.arrendado)) {
          em(dia(prox.ano, prox.mes, 1), 3, () => { chamar('evento.registrar', { tipo: 'RATEIO', campos: { event_date: dia(prox.ano, prox.mes, 1), financial_id: fid } }, 'evento.registrar RATEIO'); conta1(); });
        }
      });
      // Baixas nos dias 10 e 25: tudo que venceu até ali (receitas e despesas), num lote.
      [10, 25].forEach((dd) => em(dia(a, mes, dd), 4, () => {
        const data = dia(a, mes, dd);
        const retidas = new Set(s.tabela('FINANCEIRO').filter((f) => f.retida_pelo_comprador === true).map((f) => f.financial_id));
        const vez = pendentesPagar().filter((p) => p.status === 'ABERTA' && p.data_vencimento <= data && !retidas.has(p.financial_id));
        if (!vez.length) return;
        chamar('parcela.baixar', { data_pagamento: data, itens: vez.map((p) => ({ parcela_id: p.parcela_id, forma_pagamento: 'PIX' })) });
        conta1();
      }));
      // Fechamento do mês retrasado no dia 12.
      const ret = mesAnterior(a, mes, 2);
      if (dia(ret.ano, ret.mes, 1) >= D0) em(dia(a, mes, 12), 5, () => { chamar('financeiro.fechamento', { acao: 'FECHAR', mes: dia(ret.ano, ret.mes, 1).slice(0, 7), justificativa: 'Mês conferido com o extrato' }); conta1(); });
      // Dois tratamentos individuais por mês.
      [9, 23].forEach((dd) => em(dia(a, mes, dd), 1, () => {
        const vivos = presentes();
        const x = vivos[entre(0, vivos.length - 1)];
        chamar('evento.registrar', { tipo: 'SANIDADE', subtipo: 'TRATAMENTO', campos: { event_date: dia(a, mes, dd), motivo: 'Curativo no curral' }, animais: [{ animal_id: x.id }] }, 'evento.registrar SANIDADE TRATAMENTO');
        conta1();
      }));
    });

    // Pesagens no curral (blocos de 20) e a vermifugação da recria no dia seguinte.
    [2, 6, 10].forEach((mes) => {
      const data = dia(ano, mes, 15);
      em(data, 1, () => {
        const vivos = presentes().filter((a) => a.nasc < data);
        for (let i = 0; i < vivos.length; i += 20) {
          const bloco = vivos.slice(i, i + 20);
          chamar('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: data, tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: bloco.map((a) => ({ animal_id: a.id, peso: pesoEm(a, data) })) }, 'evento.registrar PESAGEM (curral, 20)');
          conta1();
        }
      });
      const dv = dia(ano, mes, 16);
      em(dv, 1, () => {
        PASTOS_RECRIA.forEach((p) => {
          const ks = presentes().filter((a) => a.pasto === p && diffDias(a.nasc, dv) >= 180);
          if (!ks.length) return;
          chamar('evento.registrar', { tipo: 'SANIDADE', subtipo: 'VERMIFUGACAO', campos: { event_date: dv, produto_id: vermifugo, protocol_id: protVermifugo, modo_dose: 'POR_CABECA', dose_referencia: 5, via_aplicacao: 'SUBCUTANEA' }, animais: ks.map((a) => ({ animal_id: a.id })) }, 'evento.registrar SANIDADE (pasto)');
          conta1();
        });
      });
    });

    // Vacinação semestral (maio e novembro): a compra das doses e um lançamento por pasto.
    [5, 11].forEach((mes) => {
      const data = dia(ano, mes, 10);
      em(data, 1, () => {
        const vivos = presentes();
        chamar('evento.registrar', { tipo: 'ESTOQUE', subtipo: 'ENTRADA', campos: { event_date: data, product_id: vacina, quantidade: vivos.length + 20, valor: (vivos.length + 20) * 150, partner_id: F.fornecedor, vencimento: somaDias(data, 30) } }, 'evento.registrar ESTOQUE');
        conta1();
        const porPasto = new Map();
        vivos.forEach((a) => { if (!porPasto.has(a.pasto)) porPasto.set(a.pasto, []); porPasto.get(a.pasto).push(a); });
        porPasto.forEach((ks) => {
          chamar('evento.registrar', { tipo: 'SANIDADE', subtipo: 'VACINACAO', campos: { event_date: data, produto_id: vacina, protocol_id: protVacina, modo_dose: 'POR_CABECA', dose_referencia: 1, via_aplicacao: 'SUBCUTANEA', lote: 'V' + data }, animais: ks.map((a) => ({ animal_id: a.id })) }, 'evento.registrar SANIDADE (pasto)');
          conta1();
        });
      });
    });

    // Estação de monta (1/11 a 31/1): cadastro em outubro, exposição no primeiro dia, diagnóstico 150 dias depois.
    const ini = dia(ano, 11, 1);
    const fimEst = dia(ano + 1, 1, 31);
    em(dia(ano, 10, 20), 1, () => { estacoes.push(chamar('estacao.salvar', { campos: { nome: 'Estação ' + ano + '/' + (ano + 1), data_inicio: ini, data_fim: fimEst, tipo: 'MONTA_NATURAL' } }).estacao_id); conta1(); });
    em(ini, 1, () => {
      const est = estacoes[estacoes.length - 1];
      const femeas = presentes().filter((a) => a.sexo === 'F' && diffDias(a.nasc, ini) >= 760);
      const touros = presentes().filter((a) => a.tipo === 'TOURO');
      chamar('evento.registrar', { tipo: 'REPRODUCAO', subtipo: 'EXPOSICAO', campos: { event_date: ini, estacao_id: est, data_fim: fimEst }, animais: femeas.concat(touros).map((a) => ({ animal_id: a.id })) }, 'evento.registrar REPRODUCAO');
      conta1();
      const dDiag = somaDias(ini, 150);
      em(dDiag, 1, () => {
        const ficaram = femeas.filter((a) => A.has(a.id));
        const pos = new Set(ficaram.filter(() => rnd() < 0.8).map((a) => a.id));
        chamar('evento.registrar', { tipo: 'REPRODUCAO', subtipo: 'DIAGNOSTICO_GESTACAO', campos: { event_date: dDiag, estacao_id: est, metodo: 'PALPACAO' }, animais: ficaram.map((a) => ({ animal_id: a.id, resultado: pos.has(a.id) ? 'POSITIVO' : 'NEGATIVO' })) }, 'evento.registrar REPRODUCAO');
        conta1();
        pos.forEach((id) => parto(id, somaDias(ini, 285 + entre(0, 60))));
      });
    });

    // Desmama (20/4) dos nascidos entre 6 e 12 meses antes, por destino; castração dos machos da recria 30 dias depois.
    const dDes = dia(ano, 4, 20);
    em(dDes, 1, () => {
      const crias = presentes().filter((a) => (a.tipo === 'NASCIDO' || a.tipo === 'BEZERRO') && !a.desmamado && diffDias(a.nasc, dDes) >= 150 && diffDias(a.nasc, dDes) <= 400);
      [['F', P.novilhas], ['M', P.recria1]].forEach(([sexo, destino]) => {
        const ks = crias.filter((a) => a.sexo === sexo);
        if (!ks.length) return;
        chamar('evento.registrar', { tipo: 'DESMAMA', campos: { event_date: dDes, pasto_destino_id: destino, metodo_pesagem: 'BALANCA' }, animais: ks.map((a) => ({ animal_id: a.id, peso: pesoEm(a, dDes) })) }, 'evento.registrar DESMAMA');
        conta1();
        ks.forEach((a) => { a.pasto = destino; a.desmamado = true; });
      });
      const dCas = somaDias(dDes, 30);
      em(dCas, 1, () => {
        const ks = presentes().filter((a) => a.sexo === 'M' && a.desmamado && !a.castrado && a.tipo !== 'TOURO' && rnd() < 0.8);
        if (!ks.length) return;
        chamar('evento.registrar', { tipo: 'CASTRACAO', campos: { event_date: dCas, metodo: 'Burdizzo' }, animais: ks.map((a) => ({ animal_id: a.id })) }, 'evento.registrar CASTRACAO');
        conta1();
        ks.forEach((a) => { a.castrado = true; });
      });
    });

    // Compras de 40 garrotes (março e setembro), com frete e duas parcelas.
    [3, 9].forEach((mes) => {
      const data = dia(ano, mes, 20);
      em(data, 0, () => {
        const itens = Array.from({ length: 40 }, () => ({ brinco: String(++brinco), sexo: 'M', castrado: true, reprodutor: false, data_nascimento: somaDias(data, -entre(300, 420)), data_nascimento_confianca: 'ESTIMADA', valor_individual: entre(2300, 2900) * 100 }));
        const r = chamar('evento.registrar', {
          tipo: 'COMPRA', campos: { event_date: data, partner_id: F.leilao, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', pasto_destino_id: P.recria2, valor_animais: itens.reduce((t, x) => t + x.valor_individual, 0) },
          animais: itens, parcelas: [{ data_vencimento: somaDias(data, 30) }, { data_vencimento: somaDias(data, 60) }], custos: [{ tipo: 'FRETE', valor: 120000, data_vencimento: data }],
        }, 'evento.registrar COMPRA');
        conta1();
        r.animais.forEach((a, i) => A.set(a.animal_id, { id: a.animal_id, sexo: 'M', nasc: itens[i].data_nascimento, pasto: P.recria2, tipo: 'COMPRADO', castrado: true, partos: [], desmamado: true }));
      });
    });

    // Transferências: a recria comprada vai para a engorda (abril e outubro); o arrendado recebe e devolve (janeiro e julho).
    [[4, 2, P.recria2, P.engorda, 60], [10, 2, P.recria2, P.engorda, 60], [1, 3, P.recria1, P.arrendado, 40], [7, 3, P.arrendado, P.reserva, 40]].forEach(([mes, d, de, para, n]) => {
      const data = dia(ano, mes, d);
      em(data, 1, () => {
        const lote = presentes().filter((a) => a.pasto === de && a.nasc < data).slice(0, n);
        if (!lote.length) return;
        chamar('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: data, pasto_origem_id: de, pasto_destino_id: para }, animais: lote.map((a) => ({ animal_id: a.id })) }, 'evento.registrar TRANSFERENCIA');
        conta1();
        lote.forEach((a) => { a.pasto = para; });
      });
    });

    // Vendas: bezerros desmamados excedentes (maio, kg vivo), bois (junho e dezembro, arroba de carcaça), vacas de descarte (julho).
    // Uma venda por propriedade (a venda fica na propriedade do pasto de onde os animais saem; CONTRATOS, seção 83).
    const vender = (data, quem, tipoVenda) => em(data, 2, () => {
      const todos = quem(data);
      const props = [];
      todos.forEach((a) => { if (props.indexOf(PROP_DO_PASTO[a.pasto]) < 0) props.push(PROP_DO_PASTO[a.pasto]); });
      props.forEach((pr) => venderLote(data, todos.filter((a) => PROP_DO_PASTO[a.pasto] === pr), tipoVenda));
    });
    const venderLote = (data, lote, tipoVenda) => {
      if (!lote.length) return;
      const animais = lote.map((a) => ({ animal_id: a.id, peso: pesoEm(a, data) }));
      const campos = { event_date: data };
      const deducoes = [];
      if (tipoVenda === 'BOIS') {
        animais.forEach((it) => { it.peso_carcaca_kg = Math.round(it.peso * 0.52); });
        const carc = animais.reduce((t, it) => t + it.peso_carcaca_kg, 0);
        Object.assign(campos, { partner_id: F.frigorifico, finalidade: 'ABATE', modalidade: 'ARROBA', base_peso: 'CARCACA', preco_unitario: 30000, valor_bruto: Math.round(carc * 30000 / 15) });
        deducoes.push({ tipo: 'FUNRURAL', valor: Math.round(campos.valor_bruto * 0.015), retida_pelo_comprador: true });
      } else if (tipoVenda === 'VACAS') {
        const vivo = animais.reduce((t, it) => t + it.peso, 0);
        Object.assign(campos, { partner_id: F.frigorifico, finalidade: 'ABATE', modalidade: 'ARROBA', base_peso: 'VIVO', rendimento_carcaca_pct: 50, rendimento_tipo: 'ESTIMADO', preco_unitario: 28000, valor_bruto: Math.round(vivo * 0.5 / 15 * 28000) });
        deducoes.push({ tipo: 'FRETE', valor: 60000 });
      } else {
        Object.assign(campos, { partner_id: F.comprador, finalidade: 'RECRIA_ENGORDA', modalidade: 'KG_VIVO', preco_unitario: 1200, valor_bruto: animais.reduce((t, it) => t + it.peso, 0) * 1200 });
        deducoes.push({ tipo: 'COMISSAO', valor: Math.round(campos.valor_bruto * 0.02) });
      }
      chamar('evento.registrar', { tipo: 'VENDA', campos, animais, parcelas: [{ data_vencimento: somaDias(data, 30) }], deducoes }, 'evento.registrar VENDA');
      conta1();
      sair(lote.map((a) => a.id));
    };
    const excesso = () => Math.max(0, A.size - o.cabecas);
    vender(dia(ano, 5, 25), (d) => presentes().filter((a) => a.sexo === 'M' && a.tipo === 'NASCIDO' && a.desmamado && !a.castrado).slice(0, Math.min(40, excesso() + 10)), 'BEZERROS');
    [6, 12].forEach((mes) => vender(dia(ano, mes, 10), (d) => presentes().filter((a) => a.sexo === 'M' && a.tipo !== 'TOURO' && diffDias(a.nasc, d) >= 700).slice(0, Math.max(30, excesso() + 20)), 'BOIS'));
    vender(dia(ano, 7, 10), (d) => presentes().filter((a) => a.tipo === 'VACA' && !prenhas.has(a.id)).sort((x, y) => (x.nasc < y.nasc ? -1 : 1)).slice(0, 25), 'VACAS');

    // Oito mortes.
    [2, 3, 5, 6, 8, 9, 11, 12].forEach((mes, j) => em(dia(ano, mes, 18), 2, () => {
      const vivos = presentes().filter((a) => a.tipo !== 'TOURO' && !prenhas.has(a.id));
      const a = vivos[(k * 31 + j * 17) % vivos.length];
      chamar('evento.registrar', { tipo: 'MORTE', campos: { event_date: dia(ano, mes, 18), causa: j % 3 ? 'DOENCA' : 'ACIDENTE' }, animais: [{ animal_id: a.id }] }, 'evento.registrar MORTE');
      conta1();
      sair([a.id]);
    }));

    // Executa as ações do ano em ordem de data (as que nascem durante a execução entram na fila e são executadas no dia certo).
    const limite = dia(ano, 11, 30);
    while (true) {
      acoes.sort((x, y) => (x.data < y.data ? -1 : x.data > y.data ? 1 : x.ordem - y.ordem));
      const i = acoes.findIndex((x) => x.data <= limite);
      if (i < 0) break;
      const [x] = acoes.splice(i, 1);
      x.fn();
    }
    const info = { ano, cabecas: A.size, comandos, comandos_no_ano: comandos - cmdAntes, s: Math.round((Date.now() - t0) / 1000) };
    resumoAnos.push(info);
    if (o.aoAno) o.aoAno(info);
  }

  const garrote = presentes().find((a) => a.tipo === 'COMPRADO');
  return {
    s, stats, anos: resumoAnos, comandos, montagem_ms: Date.now() - t0, d0: D0, hoje: HOJE, chamar,
    ids: { pastos: P, propriedades: [S.PROP, prop2], propDoPasto: PROP_DO_PASTO, parceiros: F, contas: C, vacina, vermifugo, protVacina, protVermifugo, estacoes, vacaVelha, garrote: garrote ? garrote.id : null },
    rebanho: A,
  };
}

/** Linhas de cada aba da planilha-banco (só as com dado), para a volumetria. */
function linhasPorAba(s) {
  const out = {};
  s.G.Schema.nomesTabelas().forEach((t) => { const m = s.gas.planilhas.matriz(s.banco(), t); out[t] = { linhas: Math.max(0, m.length - 1), colunas: m.length ? m[0].length : 0 }; });
  return out;
}

/**
 * A fotografia da base (o estado do harness: planilhas, Drive, propriedades, ids e relógio) com o que o medidor precisa, num
 * arquivo JSON: a base de 5 anos leva minutos para montar e é medida várias vezes (antes e depois de cada conserto).
 */
function salvarBase(base, arquivo) {
  const fs = require('node:fs');
  const foto = base.s.gas.estado.salvar();
  fs.writeFileSync(arquivo, JSON.stringify({ foto, ids: base.ids, d0: base.d0, hoje: base.hoje, comandos: base.comandos, montagem_ms: base.montagem_ms, stats: base.stats, anos: base.anos, rebanho: Array.from(base.rebanho.values()) }));
}
/** Abre a fotografia num harness novo (as mesmas portas do apoio-sistema, sem rodar o setup de novo). */
function carregarBase(arquivo) {
  const fs = require('node:fs');
  const { createGas } = require('./harness');
  const x = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
  const gas = createGas({ order: 'alpha' });
  gas.estado.restaurar(x.foto);
  const props = () => Object.fromEntries(gas.props.script._data);
  const s = {
    gas, G: gas.G, props, banco: () => props().SPREADSHEET_ID, primitiva: () => props().IO_PRIMITIVE,
    tabela: (aba) => S.js(gas.exec(() => gas.G.Database.abrir(props().SPREADSHEET_ID, { primitiva: props().IO_PRIMITIVE }).ler([aba])[aba].registros)),
  };
  return { s, ids: x.ids, d0: x.d0, hoje: x.hoje, comandos: x.comandos, montagem_ms: x.montagem_ms, stats: x.stats, anos: x.anos, rebanho: new Map(x.rebanho.map((a) => [a.id, a])) };
}

/** Mediana de uma lista de números. */
function mediana(xs) {
  const v = xs.slice().sort((a, b) => a - b);
  return v[Math.floor(v.length / 2)];
}

/**
 * Uma consulta pela api(), `vezes` vezes: {cpu_ms (mediana), cpu_max_ms, ms (mediana do relógio), leituras, gravacoes (Sheets
 * API), drive (leituras + gravações do Drive), bytes (o tamanho da resposta em JSON, o que vai pelo google.script.run)}.
 */
function medirConsulta(s, rota, dados, vezes) {
  const cpus = [];
  const tempos = [];
  let m = null;
  for (let i = 0; i < (vezes || 3); i++) {
    const t = process.hrtime.bigint();
    const c0 = cpuMs();
    m = s.gas.requisicoes.medir(() => S.js(s.gas.exec(() => s.G.api({ rota, dados: dados || {} }))));
    cpus.push(cpuMs() - c0);
    tempos.push(Number(process.hrtime.bigint() - t) / 1e6);
    if (!m.valor.ok) throw new Error(rota + ': ' + JSON.stringify(m.valor.error).slice(0, 600));
  }
  return {
    cpu_ms: Math.round(mediana(cpus)), cpu_max_ms: Math.round(Math.max.apply(null, cpus)), ms: Math.round(mediana(tempos)),
    leituras: m.leituras, gravacoes: m.gravacoes, drive: m.drive.leituras + m.drive.gravacoes, bytes: JSON.stringify(m.valor).length,
  };
}

/**
 * As consultas de tela medidas na base (a lista de E5.5, item a): a abertura do app (as três consultas que a tela Início faz),
 * a ficha do animal, a lista de animais, o painel sem e com filtros em 12 e 60 meses, cada relatório do catálogo, o fluxo de
 * caixa, o resultado gerencial, o patrimônio com a série mensal (12 e 36 meses) e as outras telas de consulta.
 */
function consultasDeTela(base) {
  const ids = base.ids;
  const vaca = s_categoria(base, 'VACA');
  const lista = [
    ['abertura: sistema.bootstrap', 'sistema.bootstrap', {}],
    ['abertura: dashboard.obter (padrão: 12 meses)', 'dashboard.obter', {}],
    ['abertura: alerta.listar', 'alerta.listar', {}],
    // O que a tela Início pede desde a E5.4: o painel e os alertas numa ida (cada aba lida uma vez).
    ['abertura: dashboard.obter com os alertas (numa ida)', 'dashboard.obter', { com_alertas: true }],
    ['dashboard.obter (12 meses, pasto e fêmeas)', 'dashboard.obter', { pasture_id: ids.pastos.sede, sexo: 'F' }],
    ['dashboard.obter (60 meses)', 'dashboard.obter', { data_inicio: base.d0 }],
    ['dashboard.obter (60 meses, propriedade, fêmeas e VACA)', 'dashboard.obter', { data_inicio: base.d0, property_id: ids.propriedades[0], sexo: 'F', category_id: vaca }],
    ['animal.listar', 'animal.listar', {}],
    ['animal.ficha (a vaca mais velha)', 'animal.ficha', { animal_id: ids.vacaVelha }],
    ['pasto.listar', 'pasto.listar', {}],
    ['pasto.painel', 'pasto.painel', { pasture_id: ids.pastos.sede }],
    ['evento.listar', 'evento.listar', {}],
    ['inventario.posicao', 'inventario.posicao', {}],
    ['peso.desempenho', 'peso.desempenho', {}],
    ['reproducao.indicadores', 'reproducao.indicadores', {}],
    ['sanidade.agenda', 'sanidade.agenda', {}],
    ['financeiro.fluxoCaixa', 'financeiro.fluxoCaixa', {}],
    ['financeiro.resultado', 'financeiro.resultado', {}],
    ['financeiro.patrimonio (série de 12 meses)', 'financeiro.patrimonio', {}],
    ['financeiro.patrimonio (série de 36 meses)', 'financeiro.patrimonio', { serie_meses: 36 }],
    ['financeiro.custosAnimal', 'financeiro.custosAnimal', {}],
    ['financeiro.conciliacao', 'financeiro.conciliacao', {}],
    ['financeiro.titulos', 'financeiro.titulos', {}],
    ['financeiro.lancamentos', 'financeiro.lancamentos', {}],
  ];
  ['inventario', 'pastos', 'movimentacoes', 'historico', 'nascimentos', 'compras', 'vendas', 'pesagens', 'desempenho', 'desempenho_pasto', 'sanitario',
    'reproducao', 'mortalidade', 'custos_animal', 'custos_pasto', 'fluxo_financeiro', 'patrimonio'].forEach((id) => {
    lista.push(['relatorio.obter (' + id + ')', 'relatorio.obter', { id, filtros: id === 'historico' ? { animal_id: ids.vacaVelha } : {} }]);
  });
  return lista;
}
function s_categoria(base, codigo) {
  const c = base.s.tabela('CATEGORIAS').find((x) => x.codigo === codigo);
  return c ? c.category_id : null;
}

/** Mede todas as consultas de tela: [{nome, rota, ...medirConsulta}]. */
function medirTelas(base, vezes, aoMedir) {
  return consultasDeTela(base).map(([nome, rota, dados]) => {
    const r = Object.assign({ nome, rota }, medirConsulta(base.s, rota, dados, vezes));
    if (aoMedir) aoMedir(r);
    return r;
  });
}

/**
 * Um comando de cada tipo principal, na base pronta, com a data de hoje (cada um uma vez: comando não se repete igual). Devolve
 * [{nome, cpu_ms, leituras, gravacoes}]. Muda a base (é o que um dia de uso faz).
 */
function medirComandos(base, aoMedir) {
  const stats = {};
  const chamar = chamador(base.s, stats, 'medida-');
  const H = base.hoje;
  const ids = base.ids;
  const vivos = Array.from(base.rebanho.values());
  const doPasto = (p) => vivos.filter((a) => a.pasto === p);
  const tabela = (aba) => base.s.tabela(aba);
  const conta = ids.contas;
  const pasto = vivos.reduce((m, a) => { m[a.pasto] = (m[a.pasto] || 0) + 1; return m; }, {});
  const maior = Object.keys(pasto).sort((a, b) => pasto[b] - pasto[a])[0];
  const outro = Object.values(ids.pastos).find((p) => p !== maior);
  const machos = vivos.filter((a) => a.sexo === 'M' && a.tipo !== 'TOURO' && a.tipo !== 'NASCIDO');
  // Os bois da venda, de uma propriedade só (a venda fica na propriedade do pasto dos animais; CONTRATOS, seção 83).
  const bois = machos.length ? machos.filter((a) => ids.propDoPasto[a.pasto] === ids.propDoPasto[machos[0].pasto]) : machos;
  const vacas = vivos.filter((a) => a.tipo === 'VACA' && !(a.partos || []).some((d) => d > '2026-02-01'));
  // A mãe do nascimento: uma vaca sem parto neste ano (na base de 5 anos); na base pequena de 1 ano toda vaca pariu há pouco, e vai
  // uma fêmea de 2 anos ou mais que ainda não pariu.
  const mae = vacas[0] || vivos.find((a) => a.sexo === 'F' && !(a.partos || []).length && a.nasc <= somaDias(H, -730));
  const passos = [
    ['PESAGEM (curral, bloco de 20)', 'evento.registrar', () => ({ tipo: 'PESAGEM', campos: { event_date: H, tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: doPasto(maior).slice(0, 20).map((a, i) => ({ animal_id: a.id, peso: 300 + i })) })],
    ['SANIDADE (tratamento de um animal)', 'evento.registrar', () => ({ tipo: 'SANIDADE', subtipo: 'TRATAMENTO', campos: { event_date: H, motivo: 'Curativo' }, animais: [{ animal_id: vivos[3].id }] })],
    ['SANIDADE (vermifugação de um pasto)', 'evento.registrar', () => ({ tipo: 'SANIDADE', subtipo: 'VERMIFUGACAO', campos: { event_date: H, produto_id: ids.vermifugo, modo_dose: 'POR_CABECA', dose_referencia: 5, via_aplicacao: 'SUBCUTANEA' }, animais: doPasto(maior).map((a) => ({ animal_id: a.id })) })],
    ['NASCIMENTO', 'evento.registrar', () => ({ tipo: 'NASCIMENTO', campos: { event_date: H }, animais: [{ animal_id: mae.id }], crias: [{ situacao_nascimento: 'VIVO', sexo: 'F', brinco: 'N' + H.replace(/-/g, ''), peso: 31, metodo_pesagem: 'BALANCA' }] })],
    ['TRANSFERENCIA (20 animais)', 'evento.registrar', () => ({ tipo: 'TRANSFERENCIA', campos: { event_date: H, pasto_origem_id: maior, pasto_destino_id: outro }, animais: doPasto(maior).slice(20, 40).map((a) => ({ animal_id: a.id })) })],
    ['MORTE', 'evento.registrar', () => ({ tipo: 'MORTE', campos: { event_date: H, causa: 'DOENCA' }, animais: [{ animal_id: vivos[vivos.length - 1].id }] })],
    ['VENDA (10 bois, kg vivo)', 'evento.registrar', () => ({ tipo: 'VENDA', campos: { event_date: H, partner_id: ids.parceiros.comprador, finalidade: 'RECRIA_ENGORDA', modalidade: 'KG_VIVO', preco_unitario: 1200, valor_bruto: 10 * 400 * 1200 }, animais: bois.slice(0, 10).map((a) => ({ animal_id: a.id, peso: 400 })), parcelas: [{ data_vencimento: H }] })],
    ['COMPRA (10 garrotes)', 'evento.registrar', () => ({ tipo: 'COMPRA', campos: { event_date: H, partner_id: ids.parceiros.leilao, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', pasto_destino_id: outro, valor_animais: 10 * 250000 }, animais: Array.from({ length: 10 }, (_, i) => ({ brinco: 'C' + H.replace(/-/g, '') + i, sexo: 'M', castrado: true, reprodutor: false, data_nascimento: '2025-11-01', data_nascimento_confianca: 'ESTIMADA', valor_individual: 250000 })), parcelas: [{ data_vencimento: H }] })],
    ['LANCAMENTO_FINANCEIRO', 'evento.registrar', () => ({ tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: H, conta_id: conta.sal, valor: 350000, descricao: 'Sal mineral (medição)', partner_id: ids.parceiros.fornecedor }, parcelas: [{ data_vencimento: H }] })],
    ['RATEIO (por cabeça, rebanho inteiro)', 'evento.registrar', (ctx) => ({ tipo: 'RATEIO', campos: { event_date: H, financial_id: tabela('FINANCEIRO').find((f) => f.event_id === ctx.lancamento).financial_id, criterio: 'CABECAS', escopo_tipo: 'REBANHO', data_base: H } })],
    ['parcela.baixar (1 parcela)', 'parcela.baixar', (ctx) => {
      const fin = tabela('FINANCEIRO').find((f) => f.event_id === ctx.lancamento).financial_id;
      return { data_pagamento: H, itens: [{ parcela_id: tabela('PARCELAS').find((p) => p.financial_id === fin && p.status === 'ABERTA').parcela_id, forma_pagamento: 'PIX' }] };
    }],
    ['preco.salvar', 'preco.salvar', () => ({ campos: { escopo: 'GERAL', base: 'KG_VIVO', valor: 1150, vigencia_inicio: H, fonte: 'Medição' } })],
    ['evento.corrigir (lançamento avulso)', 'evento.corrigir', (ctx) => ({ event_id: ctx.avulso, justificativa: 'Valor conferido', tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: H, conta_id: conta.energia, valor: 52000, descricao: 'Energia (medição)' }, parcelas: [{ data_vencimento: H }] })],
    ['evento.estornar (transferência)', 'evento.estornar', (ctx) => ({ event_id: ctx.transferencia, justificativa: 'Lançada no pasto errado' })],
  ];
  const ctx = {};
  const out = [];
  // O avulso que a correção muda (lançado antes de medir; não entra na conta).
  ctx.avulso = chamar('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: H, conta_id: conta.energia, valor: 50000, descricao: 'Energia (medição)' }, parcelas: [{ data_vencimento: H }] }, 'preparo').event_id;
  passos.forEach(([nome, rota, dados]) => {
    const antes = Object.assign({}, stats[nome] || {});
    const r = chamar(rota, dados(ctx), nome);
    if (nome === 'LANCAMENTO_FINANCEIRO') ctx.lancamento = r.event_id;
    if (/^TRANSFERENCIA/.test(nome)) ctx.transferencia = r.event_id;
    const x = stats[nome];
    const m = { nome, rota, cpu_ms: Math.round(x.cpu_ms - (antes.cpu_ms || 0)), envios: x.n - (antes.n || 0), leituras: x.leituras_max, gravacoes: x.gravacoes_max };
    out.push(m);
    if (aoMedir) aoMedir(m);
  });
  return out;
}

module.exports = { medirComandos, montarBase, linhasPorAba, sorteio, HOJE, cpuMs, chamador, salvarBase, carregarBase, medirConsulta, consultasDeTela, medirTelas, mediana };
