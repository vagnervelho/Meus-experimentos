'use strict';
/**
 * Motor do teste aleatório de todos os comandos das Fases 1 a 3 (tests/fase2.fuzz.test.js, fase2.fuzz.regressoes.test.js
 * e fase3.fuzz.regressoes.test.js). Não é arquivo de teste.
 *
 * - Sistema montado pela função pública api() (como a tela chama), sobre o setup() do editor.
 * - Gerador: a cada passo, um comando VÁLIDO ou INVÁLIDO entre todos os da Fase 2 (registrar os 10 tipos ativos e
 *   subtipos, corrigir — inclusive o substituto de um substituto —, estornar, correção de cadastro pelo animal.editar,
 *   reuso de brinco ligado e desligado, importação dos 5 tipos de evento e de ANIMAIS com validar, importar, concluir e
 *   desfazer, e o marco zero), escolhido pelo estado lido cru da planilha, com datas e animais que provocam os casos
 *   raros (mesmo dia, véspera do nascimento, depois da morte, número de brinco reaproveitado).
 * - Oráculo depois de CADA passo: aceito → verificação de integridade sem ERRO, projeção = reconstrução, invariantes do
 *   financeiro (as do sistema e as reescritas sobre as linhas cruas), um replay independente da linha do tempo de cada
 *   animal (situação, pasto, saída, continuidade) e o efeito que o pedido manda (animal vendido fora do rebanho, brinco
 *   trocado, categoria escolhida...); recusado → nada mudou (data_version e linhas) e a recusa tem código e mensagem em
 *   português, e a chave continua livre.
 * - Registro único dos tipos (seção "registro dos tipos de evento"): cada tipo de evento declara o seu gerador (proposta,
 *   montagem dos dados, o que a correção muda, a especificação pelas linhas gravadas) e o seu oráculo de efeito com
 *   `registrarTipo`, e cada tipo de importação o seu arquivo com `registrarImportador`; o resto do motor só consulta os
 *   registros. Um tipo novo (Fases 3 e 4) entra acrescentando a entrada, e tests/fase2.fuzz.test.js confere que todo tipo
 *   ativo do catálogo tem a sua.
 * - Gravação simbólica dos comandos (os identificadores viram "@passo.aN" / "@passo.eN" / "@passo.iN"), para repetir uma
 *   parte da sequência num sistema novo, e encolhimento automático (ddmin) até a sequência mínima que ainda falha com a
 *   mesma assinatura.
 */
const assert = require('node:assert/strict');
const { createGas } = require('./harness');
const O = require('./apoio-oraculos');
const R = require('./apoio-relatorios');

const D0 = '2026-01-01';
const HOJE = '2026-11-13';
const USUARIO = 'dono@gmail.com';
const FORMATO = { delimitador: ';', codificacao: 'UTF-8', formato_data: 'dd/MM/yyyy', decimal: ',' };
const AVISOS = ['POSSIVEL_DUPLICIDADE', 'LOTACAO_ACIMA_DA_CAPACIDADE', 'BRINCO_PARECIDO', 'IDADE_REPRODUTIVA', 'INTERVALO_PARTO_CURTO', 'VALOR_DIVERGENTE', 'RATEIO_SEM_PESO', 'CARENCIA_ATIVA', 'CATEGORIAS_SEM_COBERTURA', 'PESO_IMPLAUSIVEL', 'ESTOQUE_INSUFICIENTE', 'PRODUTO_VENCIDO', 'RATEIO_BASE_ZERO'];
const RECUSAS = ['VALIDATION', 'CONFLICT', 'NEEDS_CONFIRMATION', 'NOT_FOUND', 'CONFIG', 'IDEMPOTENCY_MISMATCH'];
const SAIDA = { VENDA: 'VENDIDO', MORTE: 'MORTO', DESCARTE: 'DESCARTADO', AJUSTE_INVENTARIO: 'BAIXADO_AJUSTE' };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const js = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
function somaDias(d, n) {
  const t = Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10))) + n * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}
const br = (d) => d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4);
/** O dia (yyyy-MM-dd) de um instante ISO no fuso da fazenda do harness (America/Porto_Velho, UTC−4, sem horário de verão). */
const diaNoFuso = (ts) => new Date(Date.parse(ts) - 4 * 3600000).toISOString().slice(0, 10);
function reais(c) {
  const r = Math.floor(c / 100);
  const s = String(r).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return s + ',' + String(c % 100).padStart(2, '0');
}
const dec = (x) => String(x).replace('.', ',');
function dividir(total, n) {
  const q = Math.floor(total / n);
  return Array.from({ length: n }, (_, i) => q + (i < total - q * n ? 1 : 0));
}

// ------------------------------------------------------------------ aleatório ----
/** Gerador com semente (mulberry32): sementes vizinhas dão sequências independentes. */
function aleatorio(semente) {
  let a = (semente * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const sorteio = (rnd, l) => (l.length ? l[Math.floor(rnd() * l.length)] : null);
function alguns(rnd, lista, max) {
  const c = lista.slice();
  const out = [];
  const n = Math.min(c.length, 1 + Math.floor(rnd() * max));
  for (let i = 0; i < n; i++) out.push(c.splice(Math.floor(rnd() * c.length), 1)[0]);
  return out;
}
function pesado(rnd, pesos) {
  const total = pesos.reduce((s, p) => s + p[1], 0);
  let x = rnd() * total;
  for (const p of pesos) { x -= p[1]; if (x < 0) return p[0]; }
  return pesos[pesos.length - 1][0];
}

// ------------------------------------------------------------------ o sistema pela api() ----
function montar(opcoes) {
  const o = Object.assign({ ordem: 'alpha', reuso: false, vazio: false }, opcoes || {});
  const gas = createGas({ order: o.ordem });
  const G = gas.G;
  gas.exec(() => G.setup());
  const sis = { gas, G, o, n: 0, sim: new Map(), uuid: new Map(), specs: new Map(), imps: new Map(), passosFeitos: 0, chavesGravadas: new Map() };
  sis.props = () => Object.fromEntries(gas.props.script._data);
  sis.banco = () => sis.props().SPREADSHEET_ID;
  sis.versao = () => Number(sis.props()['DATA_VERSION:' + sis.banco()] || 0);
  sis.api = (rota, dados, extra) => js(gas.exec(() => G.api(Object.assign({ rota, dados: dados || {} }, extra || {}))));
  const ok = (rota, dados, extra) => {
    const r = sis.api(rota, dados, Object.assign({ idempotencyKey: 'base-' + (++sis.n), avisosAceitos: AVISOS }, extra || {}));
    if (!r.ok) throw new Error('montagem: ' + rota + ' ' + JSON.stringify(r.error));
    return r.data;
  };
  const prop = ok('propriedade.salvar', { campos: { nome: 'Fazenda do Teste', area_total_ha: 200 } }).property_id;
  sis.prop = prop;
  sis.pastos = {
    A: ok('pasto.salvar', { campos: { property_id: prop, nome: 'Pasto A', area_hectares: 5, capacidade_estimada_ua_ha: 1.5, capacidade_estimada_cabecas: 6, posse: 'PROPRIO' } }).pasture_id,
    B: ok('pasto.salvar', { campos: { property_id: prop, nome: 'Pasto B', identificacao: 'P-B', area_hectares: 30, posse: 'PROPRIO' } }).pasture_id,
    C: ok('pasto.salvar', { campos: { property_id: prop, nome: 'Pasto C', posse: 'PROPRIO' } }).pasture_id,
    // Vazio na montagem: o pasto que o gerador desativa e reativa no meio da sequência.
    D: ok('pasto.salvar', { campos: { property_id: prop, nome: 'Pasto D', area_hectares: 2, posse: 'PROPRIO' } }).pasture_id,
  };
  sis.nomePasto = { [sis.pastos.A]: 'Pasto A', [sis.pastos.B]: 'Pasto B', [sis.pastos.C]: 'Pasto C', [sis.pastos.D]: 'Pasto D' };
  const parceiro = (nome, tipos) => ok('parceiro.salvar', { campos: { nome, tipos } }).partner_id;
  sis.parceiros = { fornecedor: parceiro('Fazenda Vizinha', ['FORNECEDOR']), comprador: parceiro('Frigorífico Boi Bom', ['COMPRADOR']), transportador: parceiro('Transportes Rondon', ['TRANSPORTADOR']), corretor: parceiro('Corretor Antônio', ['OUTRO']) };
  const valores = { propriedade_padrao_id: prop, importacao_lote_linhas: '2', brinco_permite_reuso: o.reuso ? 'S' : 'N' };
  if (!o.vazio) valores.data_marco_zero = D0;
  ok('config.salvar', { valores });
  sis.externo = ok('animal.cadastrarExterno', { campos: { nome: 'Touro do sêmen', sexo: 'M', data_nascimento: '2017-05-01', data_nascimento_confianca: 'ESTIMADA' } }).animal_id;
  const t = tabelas(sis);
  sis.categorias = t.CATEGORIAS.map((c) => ({ id: c.category_id, sexo: c.sexo_aplicavel, codigo: c.codigo }));
  sis.custeio = t.PLANO_CONTAS.find((c) => c.codigo === 'SERVICOS_VETERINARIOS').conta_id;
  // Revisão da Fase 3 (achado 4): as contas em que o consumo de insumo cai; o serviço pago no ato nelas, com o produto do
  // cadastro com custo, entraria em dobro no resultado (a recusa CUSTO_EM_DOBRO).
  sis.contasInsumo = new Set(t.PLANO_CONTAS.filter((c) => ['VACINAS', 'MEDICAMENTOS', 'ALIMENTACAO', 'TRATAMENTOS'].indexOf(c.codigo) >= 0).map((c) => c.conta_id));
  sis.contaVacinas = t.PLANO_CONTAS.find((c) => c.codigo === 'VACINAS').conta_id;
  if (!o.vazio) {
    const P = sis.pastos;
    const f = (brinco, nasc, pasto, extra) => Object.assign({ brinco, sexo: 'F', origem: 'DESCONHECIDA', data_nascimento: nasc, data_nascimento_confianca: 'ESTIMADA', pasto_destino_id: pasto }, extra || {});
    const m = (brinco, nasc, pasto, extra) => Object.assign(f(brinco, nasc, pasto), { sexo: 'M', castrado: false, reprodutor: false }, extra || {});
    ok('evento.registrar', {
      tipo: 'ENTRADA_INICIAL', campos: { event_date: D0 }, animais: [
        f('1', '2019-03-10', P.A, { ref: 'v1', partos_previos: 2, data_entrada: '2019-05-01', data_entrada_confianca: 'ESTIMADA' }),
        f('2', '2020-07-01', P.A, { ref: 'v2', peso: 420, metodo_pesagem: 'BALANCA' }),
        f('3', '2021-02-15', P.B, { situacao_reprodutiva: 'PRENHA', data_prevista_parto: '2026-03-01' }),
        m('4', '2018-01-01', P.B, { ref: 't1', reprodutor: true }),
        f('5', '2024-08-01', P.B, { mae_ref: 'v1', mae_confianca: 'CONFIRMADA' }),
        m('6', '2024-02-01', P.C, { castrado: true, valor_abertura: 300000 }),
        m('7', '2024-03-01', P.C, { castrado: true }),
        m('8', '2025-10-20', P.A, { mae_ref: 'v2', mae_confianca: 'CONFIRMADA', pai_ref: 't1', pai_confianca: 'ESTIMADA' }),
      ],
    });
  }
  // Sanidade e insumos (Fase 3, E3.2 e E3.3): a vacina e o antibiótico com estoque controlado, o vermífugo sem; o protocolo
  // da vacina a cada 180 dias. Criados depois do rebanho de base, para os identificadores dele (que as regressões fixas
  // citam crus) não mudarem.
  const produto = (campos) => ok('produto.salvar', { campos }).product_id;
  sis.produtos = {
    vacina: produto({ nome: 'Vacina F', categoria: 'VACINA', unidade: 'dose', fator_conversao: 50, custo_unitario: 1.85, controla_estoque: true }),
    vermifugo: produto({ nome: 'Vermífugo F', categoria: 'VERMIFUGO', unidade: 'mL', custo_unitario: 0.035, controla_estoque: false }),
    antibiotico: produto({ nome: 'Antibiótico F', categoria: 'MEDICAMENTO', unidade: 'mL', custo_unitario: 0.5, controla_estoque: true }),
  };
  sis.protocolo = ok('protocolo.salvar', { campos: { nome: 'Vacina F semestral', tipo_procedimento: 'VACINA', product_id: sis.produtos.vacina, sexo_aplicavel: 'AMBOS', recorrencia_tipo: 'INTERVALO_DIAS', intervalo_dias: 180 } }).protocol_id;
  // Fuzz das Fases 1 a 3, passada 2: a vermifugação de campanha (maio e agosto), cadastrada no marco zero (o relógio no
  // passado só para este pedido): a campanha perdida continua devida até abrir a janela da seguinte, e o modelo da agenda
  // confere as duas situações em toda semente.
  const hoje = gas.clock.now;
  gas.clock.now = Date.parse(D0 + 'T14:00:00Z');
  try { sis.campanha = ok('protocolo.salvar', { campos: { nome: 'Vermífugo F de campanha', tipo_procedimento: 'VERMIFUGO', product_id: sis.produtos.vermifugo, sexo_aplicavel: 'AMBOS', recorrencia_tipo: 'CAMPANHA_MESES', meses_campanha: [5, 8] } }).protocol_id; } finally { gas.clock.now = hoje; }
  // Fuzz das Fases 1 a 5, passada 2 (CONTRATOS, seção 81.4): a segunda propriedade, com um pasto, criada por último (os
  // identificadores do resto da montagem não mudam). O gerador leva animais a ela pelas compras e transferências (o pasto de destino
  // sorteado entre os ativos) e põe a propriedade dela em parte dos eventos.
  if (o.duasPropriedades) {
    sis.prop2 = ok('propriedade.salvar', { campos: { nome: 'Fazenda do Retiro', area_total_ha: 120 } }).property_id;
    sis.pastoR = ok('pasto.salvar', { campos: { property_id: sis.prop2, nome: 'Pasto R', area_hectares: 8, posse: 'PROPRIO' } }).pasture_id;
    sis.nomePasto[sis.pastoR] = 'Pasto R';
    // O rebanho da segunda propriedade (a entrada inicial no marco zero, com a propriedade dela): sem ele, as transferências e as
    // compras sorteadas quase nunca chegavam ao Pasto R em 100 passos.
    if (!o.vazio) {
      const R = sis.pastoR;
      const ent = (brinco, sexo, nasc, extra) => Object.assign({ brinco, sexo, origem: 'DESCONHECIDA', data_nascimento: nasc, data_nascimento_confianca: 'ESTIMADA', pasto_destino_id: R }, sexo === 'M' ? { castrado: true, reprodutor: false } : {}, extra || {});
      ok('evento.registrar', {
        tipo: 'ENTRADA_INICIAL', campos: { event_date: D0, property_id: sis.prop2 }, animais: [
          ent('21', 'F', '2020-09-01', { partos_previos: 1, peso: 410, metodo_pesagem: 'BALANCA' }),
          ent('22', 'M', '2023-08-15'),
          ent('23', 'F', '2024-10-01'),
        ],
      });
    }
  }
  // Nomes estáveis do que a montagem cria, para a sequência gravada ficar legível e repetível.
  const nomear0 = (id, nome) => { sis.sim.set(id, nome); sis.uuid.set(nome, id); };
  if (o.duasPropriedades) { nomear0(sis.prop2, '@r:retiro'); nomear0(sis.pastoR, '@p:R'); }
  Object.keys(sis.pastos).forEach((k) => nomear0(sis.pastos[k], '@p:' + k));
  Object.keys(sis.parceiros).forEach((k) => nomear0(sis.parceiros[k], '@f:' + k));
  nomear0(sis.externo, '@x');
  nomear0(sis.prop, '@r:base');
  nomear0(sis.custeio, '@conta');
  Object.keys(sis.produtos).forEach((k) => nomear0(sis.produtos[k], '@v:' + k));
  nomear0(sis.protocolo, '@q:vacina');
  nomear0(sis.campanha, '@q:campanha');
  sis.categorias.forEach((c) => nomear0(c.id, '@c:' + c.codigo));
  tabelas(sis).LISTAS.forEach((x) => nomear0(x.lista_id, '@l:' + x.lista + ':' + x.codigo));
  tabelas(sis).ANIMAIS.forEach((a) => { if (a.brinco && a.situacao_cadastral !== 'EXTERNO') nomear0(a.animal_id, '@b:' + a.brinco); });
  return sis;
}

function tabelas(sis) {
  const G = sis.G;
  return js(sis.gas.exec(() => {
    const l = G.Database.abrir(sis.banco(), { primitiva: sis.props().IO_PRIMITIVE }).ler(G.Schema.nomesTabelas());
    const o = {};
    Object.keys(l).forEach((k) => { o[k] = l[k].registros; });
    return o;
  }));
}
function contagens(t) {
  const o = {};
  Object.keys(t).forEach((k) => { if (k !== 'ERROS_LOG') o[k] = t[k].length; });
  return o;
}

// ------------------------------------------------------------------ o estado lido cru (replay independente) ----
const classe = (l) => (l.efeito === 1 ? 0 : l.efeito === -1 ? 2 : 1);
const ordenar = (ls) => ls.slice().sort((a, b) => cmp(a.data, b.data) || classe(a) - classe(b) || a.raiz - b.raiz || a.seq - b.seq);
const DE_FATO = (l) => l.efeito === 0 && !l.destino;

function estado(t) {
  const op = new Map(t.OPERACOES.map((o) => [o.op_id, o.status]));
  const imp = new Map(t.IMPORTACOES.map((i) => [i.import_id, i]));
  const ev = new Map(t.EVENTOS.map((e) => [e.event_id, e]));
  const conf = (e) => op.get(e.op_id) === 'CONFIRMADA';
  const anuladoPor = new Map();
  t.EVENTOS.forEach((e) => { if (e.reversal_of_event_id && conf(e)) anuladoPor.set(e.reversal_of_event_id, e.event_id); });
  const vig = new Map();
  t.EVENTOS.forEach((e) => vig.set(e.event_id, conf(e) && e.event_type !== 'ESTORNO' && !anuladoPor.has(e.event_id) && (!e.import_id || (imp.get(e.import_id) || {}).status === 'IMPORTADO')));
  const raizes = new Map();
  const raiz = (e) => {
    if (raizes.has(e.event_id)) return raizes.get(e.event_id);
    let a = e;
    for (let g = 0; g < 1000 && a.reversal_of_event_id && a.event_type !== 'ESTORNO'; g++) {
      const b = ev.get(a.reversal_of_event_id);
      if (!b || b.event_type !== a.event_type) break;
      a = b;
    }
    raizes.set(e.event_id, a.event_seq);
    return a.event_seq;
  };
  const linhas = [];
  t.EVENTO_ANIMAIS.forEach((l) => {
    if (!vig.get(l.event_id)) return;
    const e = ev.get(l.event_id);
    linhas.push({ animal: l.animal_id, ev: e.event_id, tipo: e.event_type, sub: e.event_subtype || null, data: e.event_date, seq: e.event_seq, raiz: raiz(e), efeito: l.efeito_inventario, origem: l.pasto_origem_id || null, destino: l.pasto_destino_id || null, papel: l.papel, pre: e.pre_marco_zero === true });
  });
  const porAnimal = O.agrupar(linhas, 'animal');
  const config = new Map(t.CONFIGURACOES.map((c) => [c.chave, c.valor]));
  const S = {
    t, op, imp, ev, vig, anuladoPor, raiz, linhas, porAnimal, config,
    animais: new Map(t.ANIMAIS.map((a) => [a.animal_id, a])),
    marco: config.get('data_marco_zero') || null,
    reuso: config.get('brinco_permite_reuso') === 'S',
    versao: null,
  };
  S.linhasDe = (id) => ordenar((porAnimal.get(id) || []).filter((l) => !l.pre));
  S.situacao = (id) => situacaoDe(S.linhasDe(id));
  S.emCurso = t.IMPORTACOES.filter((i) => i.status === 'IMPORTANDO');
  return S;
}
function situacaoDe(ls) {
  if (!ls.length) return { situacao: 'ANULADO', pasto: null, saida: null, entrada: null };
  let s = 0;
  let p = null;
  let ult = null;
  let entrada = null;
  ls.forEach((l) => { if (DE_FATO(l)) return; s += l.efeito; if (l.destino) p = l.destino; if (l.efeito === -1) { p = null; ult = l; } if (l.efeito === 1) entrada = l; });
  if (s >= 1) return { situacao: 'ATIVO', pasto: p, saida: null, entrada };
  return { situacao: ult ? SAIDA[ult.tipo] : 'ANULADO', pasto: null, saida: ult ? ult.data : null, entrada };
}
/** Onde o animal está: ao fim do dia D (movimento e saída) e em algum momento do dia (fato, limites inclusivos). */
function presenca(S, id, D) {
  const ls = S.linhasDe(id).filter((l) => !DE_FATO(l));
  let s = 0;
  let p = null;
  let antes = null;
  ls.forEach((l) => {
    if (l.data > D) return;
    if (l.data === D && l.efeito === -1 && antes === null) antes = { dentro: s >= 1, pasto: p };
    s += l.efeito; if (l.destino) p = l.destino; if (l.efeito === -1) p = null;
  });
  const per = [];
  ls.forEach((l) => { if (l.efeito === 1) per.push({ ini: l.data, fim: null }); else if (l.efeito === -1 && per.length) per[per.length - 1].fim = l.data; });
  const dia = per.some((x) => D >= x.ini && (x.fim === null || D <= x.fim));
  return { fim: s >= 1, pasto: s >= 1 ? p : null, dia, pastoDia: antes ? antes.pasto : s >= 1 ? p : null };
}

// ------------------------------------------------------------------ símbolos (para repetir parte da sequência) ----
function simbolizar(sis, v) {
  if (typeof v === 'string') return sis.sim.has(v) ? sis.sim.get(v) : v;
  if (Array.isArray(v)) return v.map((x) => simbolizar(sis, x));
  if (v && typeof v === 'object') { const o = {}; Object.keys(v).forEach((k) => { o[k] = simbolizar(sis, v[k]); }); return o; }
  return v;
}
/** Resolve os símbolos; símbolo sem dono (o passo que o criou ficou fora) → null. */
function resolver(sis, v, faltou) {
  if (typeof v === 'string' && /^@(\d+\.[aeipcflrnmsq]\d+|[bpfcrvq]:\w+|l:\w+:\w+|x|conta)$/.test(v)) { if (!sis.uuid.has(v)) { faltou.push(v); return v; } return sis.uuid.get(v); }
  if (Array.isArray(v)) return v.map((x) => resolver(sis, x, faltou));
  if (v && typeof v === 'object') { const o = {}; Object.keys(v).forEach((k) => { o[k] = resolver(sis, v[k], faltou); }); return o; }
  return v;
}
/** Dá nome aos registros que o passo k criou (animais, eventos, importações), na ordem das linhas. */
function nomear(sis, k, antes, depois) {
  // Passada 3: também os cadastros criados no meio (pasto, categoria, parceiro, item de lista).
  // Fuzz das Fases 1 a 5, passada 2 (CONTRATOS, 81.6): também as parcelas — a baixa e a divisão citam a parcela pelo identificador, e
  // o cru só se repete igual quando a repetição gera os mesmos identificadores (a prévia da abertura pela tabela, no sorteio, gasta
  // identificadores que a repetição não gasta): a semente 14860151 divergia no passo 39, e o encolhimento não andava.
  [['ANIMAIS', 'animal_id', 'a'], ['EVENTOS', 'event_id', 'e'], ['IMPORTACOES', 'import_id', 'i'], ['PASTOS', 'pasture_id', 'p'], ['CATEGORIAS', 'category_id', 'c'], ['PARCEIROS', 'partner_id', 'f'], ['LISTAS', 'lista_id', 'l'], ['PROPRIEDADES', 'property_id', 'r'], ['ANEXOS', 'anexo_id', 'n'], ['FINANCEIRO', 'financial_id', 'm'], ['ESTACOES_MONTA', 'estacao_id', 's'], ['PARCELAS', 'parcela_id', 'q']].forEach(([aba, pk, l]) => {
    const velhos = new Set(antes[aba].map((x) => x[pk]));
    let n = 0;
    depois[aba].forEach((x) => {
      if (velhos.has(x[pk]) || sis.sim.has(x[pk])) return;
      const nome = '@' + k + '.' + l + (n++);
      sis.sim.set(x[pk], nome);
      sis.uuid.set(nome, x[pk]);
    });
  });
}

// ------------------------------------------------------------------ oráculos ----
const PORTUGUES = /[a-záàâãéêíóôõúç]{3,}/i;
const INGLES = /\b(undefined|NaN|null|TypeError|ReferenceError|Cannot read|is not a function|is not defined|\[object Object\])\b/;
function falha(assinatura, mensagem) {
  return { assinatura, mensagem };
}
/** Recusa: código conhecido, mensagem em português (e em cada detalhe), nada gravado, chave livre. */
function oraculoRecusa(sis, cmd, r, antes, depois, dv0, dv1, chave) {
  const out = [];
  const e = r.error || {};
  if (RECUSAS.indexOf(e.code) < 0) out.push(falha('RECUSA:' + (e.code || 'SEM_CODIGO'), 'recusa com código inesperado: ' + JSON.stringify(e).slice(0, 1500)));
  if (typeof e.message !== 'string' || e.message.length < 10 || !PORTUGUES.test(e.message) || INGLES.test(e.message)) out.push(falha('RECUSA:MENSAGEM', 'mensagem da recusa fora do padrão: ' + JSON.stringify(e.message)));
  (e.details || []).forEach((d) => {
    if (!d || typeof d.codigo !== 'string' || !d.codigo) out.push(falha('RECUSA:DETALHE', 'detalhe sem código: ' + JSON.stringify(d)));
    else if (typeof d.mensagem !== 'string' || !PORTUGUES.test(d.mensagem) || INGLES.test(d.mensagem)) out.push(falha('RECUSA:MENSAGEM', 'detalhe ' + d.codigo + ' com mensagem fora do padrão: ' + JSON.stringify(d.mensagem)));
  });
  // Revisão da Fase 3 (achado 4): CUSTO_EM_DOBRO só com o produto do cadastro e o pago no ato numa conta de insumo.
  if ((e.details || []).some((d) => d && d.codigo === 'CUSTO_EM_DOBRO')) {
    const cp = (cmd.dados && cmd.dados.campos) || {};
    if (!cp.produto_id || !sis.contasInsumo.has(cp.custo_conta_id)) out.push(falha('RECUSA:CUSTO_EM_DOBRO', 'custo em dobro acusado sem o produto do cadastro ou fora de conta de insumo: ' + JSON.stringify(cp).slice(0, 600)));
    else contar('pago no ato em conta de insumo com consumo: recusado');
  }
  if (dv1 !== dv0) out.push(falha('RECUSA:MUDOU', 'a recusa ' + e.code + ' mudou a data_version de ' + dv0 + ' para ' + dv1));
  const c0 = contagens(antes.t);
  const c1 = contagens(depois.t);
  const mudou = Object.keys(c1).filter((k) => c0[k] !== c1[k]);
  if (mudou.length) out.push(falha('RECUSA:MUDOU', 'a recusa ' + e.code + ' gravou linhas em ' + mudou.join(', ')));
  if (e.code !== 'IDEMPOTENCY_MISMATCH' && chave) {
    const st = sis.api('operacao.status', { chave });
    if (!st.ok || st.data.situacao !== 'INEXISTENTE') out.push(falha('RECUSA:CHAVE', 'a recusa consumiu a chave: ' + JSON.stringify(st.data || st.error)));
  }
  return out;
}

/** Conferências globais do estado, depois de qualquer passo. */
function oraculoGlobal(sis, S, datas) {
  const out = [];
  const { G, gas } = sis;
  sis.gradeAntesDaIntegridade = celulasDaPlanilha(sis); // Fase 5, E5.5: a volumetria da verificação (oraculoVolumetria)
  const integ = sis.api('sistema.integridade', {});
  sis.ultimaIntegridade = integ.ok ? integ.data : null;
  if (!integ.ok) out.push(falha('INTEGRIDADE:FALHOU', JSON.stringify(integ.error).slice(0, 800)));
  else if (!integ.data.ok) {
    integ.data.checagens.filter((c) => c.situacao === 'ERRO').forEach((c) => {
      const achados = integ.data.achados.filter((a) => a.checagem === c.codigo && a.severidade === 'ERRO').slice(0, 4).map((a) => a.tabela + ' ' + a.id + ': ' + a.mensagem);
      out.push(falha('INTEGRIDADE:' + c.codigo, c.codigo + ' — ' + achados.join(' | ')));
    });
  }
  const conf = js(gas.exec(() => G.UnitOfWork.read(G.Api.contexto({ usuario: USUARIO }), {
    rota: 'teste.projecoes', reads: G.FinancialService.leituras(), acessoCru: true, tratador: (tx) => ({ proj: G.Timeline.conferir(tx), fin: G.FinancialService.conferir(tx) }),
  }).dados));
  if (conf.proj.length) out.push(falha('PROJECAO', 'projeção gravada ≠ reconstrução: ' + JSON.stringify(conf.proj.slice(0, 3)).slice(0, 800)));
  if (conf.fin.length) out.push(falha('FINANCEIRO', 'invariantes do financeiro: ' + JSON.stringify(conf.fin.slice(0, 3)).slice(0, 800)));
  const cruas = O.invariantesCruas(Object.assign({}, S.t));
  if (cruas.length) out.push(falha('FINANCEIRO_CRU', 'invariantes de 03b, 14, nas linhas cruas: ' + cruas.slice(0, 4).join(' | ')));
  // Replay independente: cada animal, pela ordem canônica, sem Timeline.
  S.animais.forEach((a, id) => {
    if (a.situacao_cadastral === 'EXTERNO') { if (S.porAnimal.has(id) && S.porAnimal.get(id).length) out.push(falha('REPLAY:EXTERNO', 'animal de referência ' + a.codigo_interno + ' com linha de evento')); return; }
    const todas = S.porAnimal.get(id) || [];
    const ls = S.linhasDe(id);
    if (!ls.some((l) => !DE_FATO(l))) {
      // Sem entrada no rebanho: o histórico anterior ao marco zero decide (HISTORICO ou a saída antiga); sem ele, anulado.
      const ok = todas.some((l) => l.pre) ? ['HISTORICO', 'VENDIDO', 'MORTO', 'DESCARTADO'] : ['ANULADO', 'PENDENTE'];
      if (ok.indexOf(a.situacao_cadastral) < 0) out.push(falha('REPLAY:SITUACAO', a.codigo_interno + ' está ' + a.situacao_cadastral + ' sem linha no rebanho (esperado ' + ok.join('/') + ')'));
      return;
    }
    const st = situacaoDe(ls);
    if (a.situacao_cadastral !== st.situacao || (a.pasto_atual_id || null) !== st.pasto || (a.data_saida || null) !== st.saida) {
      out.push(falha('REPLAY:SITUACAO', a.codigo_interno + ': gravado ' + JSON.stringify([a.situacao_cadastral, a.pasto_atual_id, a.data_saida]) + ', replay ' + JSON.stringify([st.situacao, st.pasto, st.saida])));
    }
    // Continuidade: entradas e saídas alternam, a origem de cada movimento é o pasto de antes, nada depois da morte.
    let dentro = false;
    let pasto = null;
    let morte = null;
    const per = [];
    ls.filter((l) => !DE_FATO(l)).forEach((l) => {
      const q = a.codigo_interno + ' ' + l.tipo + ' de ' + l.data;
      if (morte !== null) { out.push(falha('REPLAY:LINHA', q + ' depois da morte em ' + morte)); return; }
      if (l.efeito === 1) {
        if (dentro) out.push(falha('REPLAY:LINHA', q + ': entrada com o animal já no rebanho'));
        dentro = true; pasto = l.destino; per.push({ ini: l.data, fim: null }); return;
      }
      if (!dentro) { out.push(falha('REPLAY:LINHA', q + ': o animal não estava no rebanho')); return; }
      if (l.origem && l.origem !== pasto) out.push(falha('REPLAY:ORIGEM', q + ': origem ' + l.origem + ', mas estava em ' + pasto));
      if (l.efeito === 0) { pasto = l.destino; return; }
      dentro = false; pasto = null; per[per.length - 1].fim = l.data;
      if (l.tipo === 'MORTE') morte = l.data;
    });
    ls.filter((l) => DE_FATO(l) && l.tipo !== 'AJUSTE_INVENTARIO').forEach((l) => {
      if (!per.some((x) => l.data >= x.ini && (x.fim === null || l.data <= x.fim))) out.push(falha('REPLAY:FATO', a.codigo_interno + ' ' + l.tipo + ' de ' + l.data + ' fora da permanência'));
    });
  });
  // Cadastro desativado (03a, seções 2.1 e 5): pasto INATIVO só sem animal no rebanho dentro dele; categoria desativada
  // só sem animal reclassificado à mão nela. Vale por qualquer caminho (estorno, correção, desfazer da importação).
  const pastoInativo = new Set(S.t.PASTOS.filter((p) => p.status !== 'ATIVO').map((p) => p.pasture_id));
  const catInativa = new Set(S.t.CATEGORIAS.filter((c) => c.ativo === false).map((c) => c.category_id));
  S.animais.forEach((a) => {
    // Passada 3: a propriedade atual é a do pasto em que o animal está (os pastos novos podem ser de outra propriedade).
    const pst = a.situacao_cadastral === 'ATIVO' && a.pasto_atual_id ? S.t.PASTOS.find((p) => p.pasture_id === a.pasto_atual_id) : null;
    if (pst && a.propriedade_atual_id !== pst.property_id) out.push(falha('REPLAY:PROPRIEDADE', a.codigo_interno + ' está no ' + pst.nome + ', da propriedade ' + pst.property_id + ', mas a propriedade atual gravada é ' + a.propriedade_atual_id));
    if (a.situacao_cadastral !== 'ATIVO' && a.propriedade_atual_id) out.push(falha('REPLAY:PROPRIEDADE', a.codigo_interno + ' (' + a.situacao_cadastral + ') com propriedade atual ' + a.propriedade_atual_id));
    if (a.situacao_cadastral === 'ATIVO' && pastoInativo.has(a.pasto_atual_id)) out.push(falha('REPLAY:PASTO_INATIVO', a.codigo_interno + ' está no rebanho dentro do pasto desativado ' + (sis.nomePasto[a.pasto_atual_id] || a.pasto_atual_id)));
    if (a.situacao_cadastral !== 'ANULADO' && a.situacao_cadastral !== 'PENDENTE' && a.categoria_modo === 'MANUAL' && catInativa.has(a.categoria_manual_id)) out.push(falha('REPLAY:CATEGORIA_INATIVA', a.codigo_interno + ' (' + a.situacao_cadastral + ') ficou na categoria desativada ' + a.categoria_manual_id));
  });
  // Brinco lançado errado: o número corrigido é o que estava em uso na posição do lançamento, em qualquer caminho
  // (registro, correção dele, correção ou estorno das identificações em volta).
  S.t.AJUSTES.forEach((z) => {
    if (z.tipo_ajuste !== 'IDENTIFICACAO_INCORRETA' || !S.vig.get(z.event_id)) return;
    const E = S.ev.get(z.event_id);
    const naPosicao = codigoNaPosicao(S, z.animal_id, { data: E.event_date, raiz: S.raiz(E), seq: E.event_seq }, z.event_id);
    if (norm(z.valor_anterior) !== norm(naPosicao)) out.push(falha('REPLAY:BRINCO_CORRIGIDO', (S.animais.get(z.animal_id) || {}).codigo_interno + ': o brinco lançado errado de ' + E.event_date + ' corrige ' + z.valor_anterior + ', mas o brinco em uso nessa posição é ' + naPosicao));
  });
  // Peso atual (03a, 4.3.3): a última pesagem vigente do animal (data, posição na cadeia, sequência), de qualquer método;
  // sem pesagem, vazio. Replay pelas linhas cruas de PESAGENS (Fase 3).
  const pesagensPor = new Map();
  S.t.PESAGENS.forEach((p) => { if (S.vig.get(p.event_id)) (pesagensPor.get(p.animal_id) || pesagensPor.set(p.animal_id, []).get(p.animal_id)).push(p); });
  S.animais.forEach((a, id) => {
    if (a.situacao_cadastral === 'ANULADO' || a.situacao_cadastral === 'PENDENTE' || a.situacao_cadastral === 'EXTERNO') return;
    const ps = (pesagensPor.get(id) || []).map((p) => ({ p, data: p.data_pesagem, raiz: S.raiz(S.ev.get(p.event_id)), seq: S.ev.get(p.event_id).event_seq }));
    const u = ps.length ? ultimo(ps) : null;
    const esperado = u ? [u.p.peso_kg, u.p.data_pesagem] : [null, null];
    if ((a.peso_atual === undefined ? null : a.peso_atual) !== esperado[0] || (a.data_ultima_pesagem || null) !== esperado[1]) out.push(falha('REPLAY:PESO_ATUAL', a.codigo_interno + ': peso atual gravado ' + JSON.stringify([a.peso_atual, a.data_ultima_pesagem]) + ', replay ' + JSON.stringify(esperado)));
  });
  // Reprodução e manejo (Fase 3, E3.4 e E3.5), pelas linhas cruas: a situação reprodutiva da fêmea com algum fato que a
  // decide é a do último (data, posição na cadeia, sequência) — exposição e cobertura EXPOSTA, inseminação INSEMINADA,
  // diagnóstico positivo PRENHA, negativo, parto e aborto VAZIA; o duvidoso e a desmama não decidem. O macho com castração
  // vigente é castrado e não é reprodutor.
  const fatoRepro = { EXPOSICAO: 'EXPOSTA', COBERTURA: 'EXPOSTA', INSEMINACAO: 'INSEMINADA', PARTO: 'VAZIA', ABORTO: 'VAZIA' };
  const reproPor = new Map();
  (S.t.REPRODUCAO || []).forEach((r) => {
    if (!S.vig.get(r.event_id)) return;
    const st = r.tipo_evento === 'DIAGNOSTICO_GESTACAO' ? (r.resultado === 'POSITIVO' ? 'PRENHA' : r.resultado === 'NEGATIVO' ? 'VAZIA' : null) : fatoRepro[r.tipo_evento] || null;
    if (!st) return;
    const E = S.ev.get(r.event_id);
    (reproPor.get(r.animal_id) || reproPor.set(r.animal_id, []).get(r.animal_id)).push({ st, data: r.data, raiz: S.raiz(E), seq: E.event_seq });
  });
  // E3.6: a situação declarada na entrada que criou o animal (a linha vigente com os atributos, a última pela posição na
  // cadeia e pela sequência) vale como o fato da data dela: os fatos de antes (o histórico importado) não a desfazem.
  const criacaoDe = new Map();
  S.t.EVENTO_ANIMAIS.forEach((l) => {
    if (!l.atributos_iniciais_json || !S.vig.get(l.event_id)) return;
    const E = S.ev.get(l.event_id);
    const c = criacaoDe.get(l.animal_id);
    if (!c || S.raiz(E) > c.raiz || (S.raiz(E) === c.raiz && E.event_seq > c.seq)) criacaoDe.set(l.animal_id, { raiz: S.raiz(E), seq: E.event_seq, data: E.event_date, sit: (l.atributos_iniciais_json || {}).situacao_reprodutiva || null });
  });
  S.animais.forEach((a, id) => {
    if (a.situacao_cadastral === 'ANULADO' || a.situacao_cadastral === 'PENDENTE' || a.situacao_cadastral === 'EXTERNO') return;
    const cr = criacaoDe.get(id);
    const fatos = (reproPor.get(id) || []).filter((x) => !cr || !cr.sit || x.data >= cr.data);
    if (a.sexo === 'F' && fatos && fatos.length && a.situacao_reprodutiva !== ultimo(fatos).st) out.push(falha('REPLAY:SITUACAO_REPRODUTIVA', a.codigo_interno + ': gravada ' + a.situacao_reprodutiva + ', replay ' + ultimo(fatos).st + ' (' + fatos.length + ' fatos)'));
    if (a.sexo === 'M' && S.linhasDe(id).some((l) => l.tipo === 'CASTRACAO') && (a.castrado !== true || a.reprodutor !== false)) out.push(falha('REPLAY:CASTRADO', a.codigo_interno + ' com castração vigente está castrado ' + a.castrado + ', reprodutor ' + a.reprodutor));
  });
  // Fuzz das Fases 1 a 3, passada 2: a cria ao pé (03a, 4.3.3; DL-06), pelas linhas cruas: a fêmea tem cria ao pé quando um
  // filho dela (mae_id) está no rebanho, sem desmama vigente, e nasceu na fazenda ou entrou mais novo que a idade de desmama
  // (meses completos na data do lançamento que o criou). Pega o projetor que esquece a mãe (a venda da cria, a desmama, a
  // mãe trocada, o parto estornado) por qualquer caminho.
  const desmamaMeses = paramNum(S, 'idade_desmama_padrao_meses', 8);
  const desmamados = new Set(S.t.EVENTO_ANIMAIS.filter((l) => l.papel === 'SUJEITO' && S.vig.get(l.event_id) && (S.ev.get(l.event_id) || {}).event_type === 'DESMAMA').map((l) => l.animal_id));
  const comCria = new Set();
  S.animais.forEach((c, id) => {
    if (!c.mae_id || c.situacao_cadastral !== 'ATIVO' || desmamados.has(id)) return;
    const origem = S.ev.get(c.evento_origem_id);
    if (!origem) return;
    if (origem.event_type === 'NASCIMENTO' || (c.data_nascimento && mesesDe(c.data_nascimento, origem.event_date) < desmamaMeses)) comCria.add(c.mae_id);
  });
  contar('cria ao pé conferida', comCria.size);
  S.animais.forEach((a, id) => {
    if (a.sexo !== 'F' || ['EXTERNO', 'ANULADO', 'PENDENTE'].indexOf(a.situacao_cadastral) >= 0) return;
    if ((a.cria_ao_pe === true) !== comCria.has(id)) out.push(falha('REPLAY:CRIA_AO_PE', a.codigo_interno + ' (' + a.situacao_cadastral + '): cria ao pé gravada ' + a.cria_ao_pe + ', replay ' + comCria.has(id)));
  });
  // Estoque (Fase 3, E3.2): o saldo do produto com estoque controlado = Σ dos movimentos vigentes (entrada +, saída −, acerto
  // com o sinal), pelas linhas cruas de MOVIMENTOS_ESTOQUE; sem controle, vazio.
  (S.t.PRODUTOS || []).forEach((p) => {
    const movs = (S.t.MOVIMENTOS_ESTOQUE || []).filter((mv) => mv.product_id === p.product_id && S.vig.get(mv.event_id));
    const esperado = p.controla_estoque === true ? movs.reduce((t, mv) => t + Math.round(mv.quantidade * 10000) * (mv.tipo === 'SAIDA' ? -1 : 1), 0) / 10000 : null;
    if ((p.estoque_atual === undefined || p.estoque_atual === '' ? null : p.estoque_atual) !== esperado) out.push(falha('REPLAY:ESTOQUE', p.nome + ': saldo gravado ' + p.estoque_atual + ', replay ' + esperado + ' (' + movs.length + ' movimentos, controle ' + p.controla_estoque + ')'));
  });
  // Inventário: o sistema (inventario.posicao) = o replay, em hoje e em datas do passo.
  (datas || []).concat([HOJE]).forEach((D) => {
    if (!S.marco || D < S.marco || D > HOJE) return;
    let total = 0;
    S.animais.forEach((a, id) => { if (a.situacao_cadastral !== 'EXTERNO' && presenca(S, id, D).fim) total++; });
    const r = sis.api('inventario.posicao', { data: D });
    if (!r.ok) out.push(falha('INVENTARIO:FALHOU', D + ': ' + JSON.stringify(r.error).slice(0, 400)));
    else if (r.data.cabecas !== total) out.push(falha('INVENTARIO', 'inventário em ' + D + ': sistema ' + r.data.cabecas + ', replay ' + total));
  });
  // Elegíveis numa data do passo: a transferência pelo fim do dia (com o pasto), o parto pela presença no dia (RN-017).
  (datas || []).slice(0, 1).forEach((D) => {
    if (!S.marco || D < S.marco || D > HOJE) return;
    const esperado = { TRANSFERENCIA: [], NASCIMENTO: [] };
    S.animais.forEach((a, id) => {
      if (a.situacao_cadastral === 'EXTERNO') return;
      const p = presenca(S, id, D);
      if (p.fim) esperado.TRANSFERENCIA.push(id + '@' + p.pasto);
      if (p.dia && a.sexo === 'F') esperado.NASCIMENTO.push(id);
    });
    Object.keys(esperado).forEach((tipo) => {
      const r = sis.api('inventario.elegiveis', { tipo, data: D });
      if (!r.ok) { out.push(falha('ELEGIVEIS:FALHOU', tipo + ' ' + D + ': ' + JSON.stringify(r.error).slice(0, 400))); return; }
      const obtido = (r.data.itens || []).map((x) => (tipo === 'TRANSFERENCIA' ? x.animal_id + '@' + x.pasture_id : x.animal_id)).sort();
      if (JSON.stringify(obtido) !== JSON.stringify(esperado[tipo].sort())) out.push(falha('ELEGIVEIS', 'elegíveis à ' + tipo + ' em ' + D + ': sistema ' + obtido.length + ', replay ' + esperado[tipo].length + ' (' + JSON.stringify(obtido.filter((x) => esperado[tipo].indexOf(x) < 0).concat(['×'], esperado[tipo].filter((x) => obtido.indexOf(x) < 0))).slice(0, 400) + ')'));
    });
  });
  return out;
}

/** Último registro (data, posição na cadeia, sequência) de uma lista. */
const ultimo = (ls, f) => ls.slice().sort(f || ((a, b) => cmp(a.data, b.data) || a.raiz - b.raiz || a.seq - b.seq)).pop();
const norm = (v) => (v === undefined || v === null || v === '' ? null : v === true ? 'S' : v === false ? 'N' : String(v));
/** O efeito que o pedido manda, conferido no estado de depois. */
function oraculoEfeito(sis, cmd, resp, A, S) {
  const out = [];
  const d = cmd.dados || {};
  const erro = (m) => out.push(falha('EFEITO:' + (d.tipo || cmd.rota) + (d.subtipo ? '/' + d.subtipo : ''), m));
  if (cmd.rota === 'config.salvar') {
    Object.keys(d.valores || {}).forEach((k) => { if (norm(S.config.get(k)) !== norm(d.valores[k])) erro(k + ' gravado ' + S.config.get(k) + ', pedido ' + d.valores[k]); });
    return out;
  }
  if (/^parcela\./.test(cmd.rota)) { efeitoParcela(cmd, A, S, erro); return out; }
  // Fase 4, E4.7: o comando do mês muda só o parâmetro; o efeito (a data, a auditoria) é do oraculoFechamento.
  if (cmd.rota === 'financeiro.fechamento') return out;
  // Fase 4, E4.6: o valor de abertura pela tabela, em massa e no registro do rebanho inicial (o patrimônio no marco zero).
  if (cmd.rota === 'preco.aplicarAbertura') { efeitoAbertura(sis, cmd, resp, A, S, erro); return out; }
  if (cmd.rota === 'evento.registrar' && d.tipo === 'ENTRADA_INICIAL' && (d.campos || {}).valor_abertura_origem === 'TABELA_PRECOS' && resp && resp.event_id) { contar('abertura pela tabela: registro aceito'); conferirAberturaPelaTabela(sis, S, resp.event_id, erro, 'registro'); }
  // Cadastros desativados e reativados no meio da sequência.
  // Passada 3: também criados e editados (todo campo pedido gravado; o novo é a única linha nova da aba).
  const CADASTRO = { 'propriedade.salvar': ['PROPRIEDADES', 'property_id'], 'pasto.salvar': ['PASTOS', 'pasture_id'], 'parceiro.salvar': ['PARCEIROS', 'partner_id'], 'categoria.salvar': ['CATEGORIAS', 'category_id'], 'lista.salvar': ['LISTAS', 'lista_id'], 'animal.cadastrarExterno': ['ANIMAIS', 'animal_id'], 'produto.salvar': ['PRODUTOS', 'product_id'], 'protocolo.salvar': ['PROTOCOLOS_SANITARIOS', 'protocol_id'], 'estacao.salvar': ['ESTACOES_MONTA', 'estacao_id'], 'conta.salvar': ['PLANO_CONTAS', 'conta_id'], 'preco.salvar': ['TABELA_PRECOS', 'preco_id'] }[cmd.rota];
  if (CADASTRO) {
    const [aba, pk] = CADASTRO;
    const lista = cmd.rota === 'lista.salvar' ? { [pk]: d.lista_id, campos: Object.fromEntries(['rotulo', 'ativo'].filter((c) => d[c] !== undefined).map((c) => [c, d[c]])) } : null;
    const itens = Array.isArray(d.categorias) ? d.categorias : [lista || { [pk]: d[pk], campos: d.campos || {} }];
    const velhos = new Set(A.t[aba].map((x) => x[pk]));
    const novas = S.t[aba].filter((x) => !velhos.has(x[pk]));
    const valor = (v) => (Array.isArray(v) ? v.slice().sort().join(',') : norm(v));
    const gravado = (v) => (Array.isArray(v) ? v.slice().sort().join(',') : typeof v === 'string' && v.indexOf(',') >= 0 && v === v.toUpperCase() ? v.split(',').map((x) => x.trim()).sort().join(',') : norm(v));
    itens.forEach((it) => {
      const r = it[pk] ? S.t[aba].find((x) => x[pk] === it[pk]) : novas.length === 1 ? novas[0] : null;
      if (!r) { erro(aba + ': ' + (it[pk] ? 'registro sumiu' : novas.length + ' linhas novas para um cadastro novo')); return; }
      Object.keys(it.campos || {}).forEach((c) => { if (gravado(r[c]) !== valor(it.campos[c])) erro(aba + ' ' + c + ' gravado ' + JSON.stringify(r[c]) + ', pedido ' + JSON.stringify(it.campos[c])); });
      if (cmd.rota === 'animal.cadastrarExterno' && r.situacao_cadastral !== 'EXTERNO') erro('touro de referência gravado ' + r.situacao_cadastral);
    });
    return out;
  }
  if (cmd.rota.indexOf('importacao.') === 0) {
    const id = cmd.rota === 'importacao.criar' ? resp.import_id : d.import_id;
    const i = S.imp.get(id);
    if (!i) { erro('importação ' + id + ' não gravada'); return out; }
    const esperado = { 'importacao.criar': ['RASCUNHO'], 'importacao.validarBloco': ['RASCUNHO', 'VALIDADO'], 'importacao.importarBloco': ['IMPORTANDO'], 'importacao.concluir': ['IMPORTADO'], 'importacao.desfazer': ['CANCELADO'] }[cmd.rota];
    if (esperado.indexOf(i.status) < 0) erro('importação ' + i.status + ' depois de ' + cmd.rota);
    const evs = S.t.EVENTOS.filter((e) => e.import_id === id);
    if (cmd.rota === 'importacao.concluir') evs.forEach((e) => { if (!S.vig.get(e.event_id) && !S.anuladoPor.has(e.event_id)) erro('evento importado ' + e.event_type + ' de ' + e.event_date + ' não vale depois de concluir'); });
    // E3.6: o importador de manejo confere o fato de cada linha importada (o registro que a linha diz ter gerado).
    const I = IMPORTADORES.get(i.tipo);
    if (cmd.rota === 'importacao.concluir' && I && I.efeito) {
      (S.t.IMPORTACAO_LINHAS || []).filter((l) => l.import_id === id && l.status === 'IMPORTADA').forEach((l) => I.efeito({ S, i, l, v: l.dados_originais_json || {}, erro: (m) => erro('linha ' + l.linha_num + ': ' + m) }));
    }
    // Conserto pela garantia, etapa 2: a linha importada foi para o animal que o resolvedor único acha pelo mesmo texto e data.
    if (cmd.rota === 'importacao.concluir') oraculoResolucaoImportacao(sis, S, i, erro);
    if (cmd.rota === 'importacao.desfazer') {
      evs.forEach((e) => { if (S.vig.get(e.event_id)) erro('evento importado ainda vale depois de desfazer'); });
      const criados = new Set(S.t.EVENTO_ANIMAIS.filter((l) => evs.some((e) => e.event_id === l.event_id) && !A.animais.has(l.animal_id)).map((l) => l.animal_id));
      criados.forEach((x) => { const a = S.animais.get(x); if (a && a.situacao_cadastral !== 'ANULADO') erro('animal criado pela importação desfeita está ' + a.situacao_cadastral); });
    }
    return out;
  }
  if (cmd.rota === 'anexo.adicionar' || cmd.rota === 'anexo.remover') {
    const id = cmd.rota === 'anexo.remover' ? d.anexo_id : resp && resp.anexo_id;
    const x = S.t.ANEXOS.find((y) => y.anexo_id === id);
    if (!x) { erro('anexo ' + id + ' não gravado'); return out; }
    if (x.status !== (cmd.rota === 'anexo.remover' ? 'REMOVIDO' : 'ATIVO')) erro('anexo ' + x.status + ' depois de ' + cmd.rota);
    if (cmd.rota === 'anexo.adicionar') {
      const ev = d.entidade === 'EVENTOS' ? d.entity_id : d.entidade === 'FINANCEIRO' ? (S.t.FINANCEIRO.find((f) => f.financial_id === d.entity_id) || {}).event_id : null;
      if (d.entidade !== 'ANIMAIS' && x.event_id !== ev) erro('anexo ligado ao evento ' + x.event_id + ', pedido ' + ev);
      if (d.entidade !== 'ANIMAIS' && !S.vig.get(ev)) erro('anexo aceito em evento que não vale');
      if (d.definir_como_foto && (S.animais.get(d.entity_id) || {}).foto_anexo_id !== id) erro('a foto não virou a foto principal do animal');
    }
    return out;
  }
  if (cmd.rota === 'evento.estornar') {
    const alvo = d.event_id;
    if (S.vig.get(alvo)) erro('o evento estornado continua valendo');
    const est = S.t.EVENTOS.find((e) => e.event_type === 'ESTORNO' && e.reversal_of_event_id === alvo && S.op.get(e.op_id) === 'CONFIRMADA');
    if (!est) erro('sem o ESTORNO confirmado');
    else if (est.event_date !== HOJE) erro('ESTORNO datado de ' + est.event_date);
    A.animais.forEach((a, id) => { if (a.evento_origem_id === alvo && S.animais.get(id).situacao_cadastral !== 'ANULADO' && !S.linhasDe(id).length) erro(a.codigo_interno + ' criado pelo estornado está ' + S.animais.get(id).situacao_cadastral); });
    return out;
  }
  const eid = resp && resp.event_id;
  if (cmd.rota === 'animal.editar') {
    const a = S.animais.get(d.animal_id);
    Object.keys(d.campos || {}).forEach((c) => {
      if (c === 'nome' && norm(a.nome) !== norm(d.campos.nome)) erro('nome gravado ' + a.nome + ', pedido ' + d.campos.nome);
      if (c === 'raca' && (a.raca || null) !== (d.campos.raca || null)) erro('raça gravada ' + a.raca + ', pedida ' + d.campos.raca);
    });
    if (eid) conferirCorrecoes(S, eid, erro);
    return out;
  }
  if (!eid) { erro('resposta sem event_id: ' + JSON.stringify(resp).slice(0, 300)); return out; }
  // A resposta traz os animais já com as projeções gravadas (o valor definitivo vem do servidor, P5).
  (resp.animais || []).forEach((x) => {
    const a = S.animais.get(x.animal_id);
    if (!a) { erro('a resposta cita um animal que não existe'); return; }
    if (x.situacao_cadastral !== a.situacao_cadastral || (x.pasto_atual_id || null) !== (a.pasto_atual_id || null) || norm(x.brinco) !== norm(a.brinco) || x.sexo !== a.sexo) erro('resposta × gravado em ' + a.codigo_interno + ': ' + JSON.stringify([x.situacao_cadastral, x.pasto_atual_id, x.brinco, x.sexo]) + ' × ' + JSON.stringify([a.situacao_cadastral, a.pasto_atual_id, a.brinco, a.sexo]));
  });
  const E = S.ev.get(eid);
  if (!E) { erro('evento ' + eid + ' não gravado'); return out; }
  if (!S.vig.get(eid)) erro('evento gravado não vale');
  if (E.event_type !== d.tipo || (E.event_subtype || null) !== (d.subtipo || null)) erro('tipo gravado ' + E.event_type + '/' + E.event_subtype);
  if (E.event_date !== (d.tipo === 'ENTRADA_INICIAL' ? S.marco : d.campos.event_date)) erro('data gravada ' + E.event_date);
  if (cmd.rota === 'evento.corrigir') {
    if (E.reversal_of_event_id !== d.event_id) erro('o substituto não aponta o original');
    if (S.vig.get(d.event_id)) erro('o original continua valendo');
  }
  const pre = E.pre_marco_zero === true;
  if (pre !== (E.event_date < S.marco)) erro('pre_marco_zero ' + pre + ' em ' + E.event_date);
  const lsE = S.t.EVENTO_ANIMAIS.filter((l) => l.event_id === eid);
  const linhaDe = (id) => lsE.find((l) => l.animal_id === id);
  const efeito = (x) => (pre ? 0 : x);
  const ultimaMov = (id) => ultimo(S.linhasDe(id).filter((l) => !DE_FATO(l)), (a, b) => cmp(a.data, b.data) || classe(a) - classe(b) || a.raiz - b.raiz || a.seq - b.seq);
  const ehUltima = (id) => { const u = ultimaMov(id); return !!u && u.ev === eid; };
  const novosDe = () => lsE.filter((l) => !A.animais.has(l.animal_id) || A.animais.get(l.animal_id).situacao_cadastral === 'PENDENTE');
  const conferirNovo = (l, it, pastoLote, origem) => {
    const a = S.animais.get(l.animal_id);
    if (!a) { erro('animal novo sem cadastro'); return; }
    if (it.sexo && a.sexo !== it.sexo) erro(a.codigo_interno + ': sexo ' + a.sexo + ', pedido ' + it.sexo);
    if (origem && a.origem !== origem) erro(a.codigo_interno + ': origem ' + a.origem + ', esperado ' + origem);
    const temOutra = S.linhasDe(l.animal_id).some((x) => x.ev !== eid);
    if (!temOutra && !pre) {
      const pasto = it.pasto_destino_id || pastoLote;
      if (pasto && a.pasto_atual_id !== pasto) erro(a.codigo_interno + ': pasto ' + a.pasto_atual_id + ', pedido ' + pasto);
      if (a.situacao_cadastral !== 'ATIVO') erro(a.codigo_interno + ' entrou e está ' + a.situacao_cadastral);
    }
    const idents = S.t.IDENTIFICACOES.filter((x) => x.animal_id === l.animal_id && x.tipo === 'BRINCO' && S.vig.get(x.event_id));
    if (it.brinco && !pre && idents.length === 1 && idents[0].event_id === eid && norm(a.brinco) !== norm(it.brinco)) erro(a.codigo_interno + ': brinco ' + a.brinco + ', pedido ' + it.brinco);
    if (it.data_nascimento && a.data_nascimento !== it.data_nascimento && !S.t.AJUSTES.some((x) => x.animal_id === l.animal_id && x.campo === 'data_nascimento' && S.vig.get(x.event_id))) erro(a.codigo_interno + ': nascimento ' + a.data_nascimento + ', pedido ' + it.data_nascimento);
  };
  // O efeito de cada tipo é da entrada dele no registro (registrarTipo, mais abaixo).
  const T = TIPOS.get(chaveDosDados(d));
  if (!T) { erro('tipo sem oráculo de efeito no registro do teste aleatório: ' + chaveDosDados(d)); return out; }
  T.efeito({ sis, cmd, d, resp, A, S, E, eid, pre, lsE, linhaDe, efeitoEsperado: efeito, ehUltima, novosDe, conferirNovo, erro });
  return out;
}
/** Brinco em uso logo antes de uma posição (data, cadeia, sequência), pelas linhas cruas de IDENTIFICACOES. */
function codigoNaPosicao(S, animal, pos, exceto) {
  let aberto = null;
  S.t.IDENTIFICACOES.filter((y) => y.animal_id === animal && y.tipo === 'BRINCO' && y.event_id !== exceto && S.vig.get(y.event_id))
    .map((y) => { const e = S.ev.get(y.event_id); return { y, e, data: y.data_inicio, raiz: S.raiz(e), seq: e.event_seq }; })
    .filter((x) => x.data < pos.data || (x.data === pos.data && (x.raiz < pos.raiz || (x.raiz === pos.raiz && x.seq < pos.seq))))
    .sort((a, b) => cmp(a.data, b.data) || a.raiz - b.raiz || a.seq - b.seq)
    .forEach((x) => { aberto = x.e.event_type === 'IDENTIFICACAO' && x.e.event_subtype === 'REMOCAO' ? null : x.y.codigo; });
  return aberto;
}
const CAMPOS_CONFERIDOS = ['sexo', 'data_nascimento', 'mae_id', 'pai_id', 'origem'];
/** Correção de cadastro: a última de cada campo (na ordem de registro, com o substituto no lugar do original) vale. */
function conferirCorrecoes(S, eid, erro) {
  S.t.AJUSTES.filter((z) => z.event_id === eid && z.tipo_ajuste === 'CORRECAO_CADASTRO').forEach((z) => {
    if (CAMPOS_CONFERIDOS.indexOf(z.campo) < 0) return;
    const todas = S.t.AJUSTES.filter((y) => y.animal_id === z.animal_id && y.campo === z.campo && y.tipo_ajuste === 'CORRECAO_CADASTRO' && S.vig.get(y.event_id)).map((y) => ({ y, raiz: S.raiz(S.ev.get(y.event_id)), seq: S.ev.get(y.event_id).event_seq }));
    const u = ultimo(todas, (a, b) => a.raiz - b.raiz || a.seq - b.seq);
    const a = S.animais.get(z.animal_id);
    if (u && u.y.event_id === eid && a.situacao_cadastral !== 'ANULADO' && norm(a[z.campo]) !== norm(z.valor_novo)) erro(a.codigo_interno + ': ' + z.campo + ' = ' + a[z.campo] + ' depois da correção para ' + z.valor_novo);
  });
}

// ------------------------------------------------------------------ gerador ----
const INTERESSANTES = (S, ids) => {
  const out = [];
  (ids || []).forEach((id) => {
    const a = S.animais.get(id);
    if (!a) return;
    if (a.data_nascimento) { out.push(a.data_nascimento, somaDias(a.data_nascimento, -1), somaDias(a.data_nascimento, 1)); }
    (S.porAnimal.get(id) || []).forEach((l) => { out.push(l.data); if (l.efeito === -1) out.push(somaDias(l.data, 1)); });
    if (a.data_saida) out.push(a.data_saida, somaDias(a.data_saida, 1));
  });
  return out;
};
function dataPara(S, rnd, ids, opcoes) {
  const o = opcoes || {};
  const marco = S.marco || D0;
  const x = rnd();
  const inter = INTERESSANTES(S, ids).filter((d) => d >= marco || o.antiga);
  if (x < 0.35 && inter.length) return sorteio(rnd, inter);
  if (x < 0.42) return marco;
  if (x < 0.47) return HOJE;
  if (x < 0.49) return somaDias(HOJE, 1);
  if (x < (o.antiga ? 0.62 : 0.52)) return somaDias(marco, -1 - Math.floor(rnd() * 600));
  const dias = Math.round((Date.parse(HOJE) - Date.parse(marco)) / 86400000);
  return somaDias(marco, Math.floor(rnd() * (dias + 1)));
}
function brinco(rnd, S) {
  const x = rnd();
  if (x < 0.06) return null;
  // Números repetidos de propósito: o reaproveitamento (ligado e desligado), o zero à esquerda, o do vizinho.
  const usados = Array.from(S.animais.values()).map((a) => a.brinco).filter(Boolean);
  if (x < 0.18 && usados.length) return sorteio(rnd, usados);
  if (x < 0.22 && usados.length) return '0' + sorteio(rnd, usados);
  // Passada 4: o brinco com letra ou hífen (o parâmetro brinco_somente_numerico muda no meio).
  if (x < 0.26) return sorteio(rnd, ['A', 'B-', 'V']) + (1 + Math.floor(rnd() * 30));
  return String(1 + Math.floor(rnd() * 120));
}
const MOVEIS = (S) => Array.from(S.animais.values()).filter((a) => a.situacao_cadastral !== 'EXTERNO').map((a) => a.animal_id);
// Passada 3: os cadastros criados no meio da sequência (pasto, categoria, parceiro, touro de referência) entram nas escolhas.
const PASTOS_DE = (S) => S.t.PASTOS.map((p) => p.pasture_id);
const EXTERNOS = (S) => Array.from(S.animais.values()).filter((a) => a.situacao_cadastral === 'EXTERNO').map((a) => a.animal_id);
const CATEGORIAS_DE = (S) => S.t.CATEGORIAS.map((c) => ({ id: c.category_id, sexo: c.sexo_aplicavel, codigo: c.codigo }));
function animaisPara(S, rnd, D, max, filtro) {
  const todos = MOVEIS(S);
  const x = rnd();
  let base;
  // Foco: os animais dos últimos comandos aceitos, para encadear correções e estornos sobre o mesmo animal.
  const foco = (S.foco || []).filter((id) => todos.indexOf(id) >= 0 && filtro(id, presenca(S, id, D)));
  if (foco.length && rnd() < 0.35) base = foco;
  else if (x < 0.85) base = todos.filter((id) => filtro(id, presenca(S, id, D)));
  else if (x < 0.97) base = todos;
  else {
    const externos = Array.from(S.animais.values()).filter((a) => a.situacao_cadastral === 'EXTERNO').map((a) => a.animal_id);
    base = todos.concat([sorteio(rnd, externos.concat(['00000000-0000-4000-8000-00000000ffff']))]);
  }
  if (!base.length) base = todos;
  return base.length ? alguns(rnd, base, max) : [];
}
const fem = (S, id) => (S.animais.get(id) || {}).sexo === 'F';

/** A conta do negócio pela modalidade (conferência; no lote, o valor da nota, ou a soma pelo valor de cada animal). */
function contaNegocio(g, n) {
  const somar = (l, f) => l.slice(0, n).reduce((a, b) => a + f(b), 0);
  const kg10 = somar(g.pesos, (p) => Math.round(p * 10));
  if (g.mod === 'CABECA') return n * g.preco;
  if (g.mod === 'VALOR') return somar(g.valores, (v) => v);
  if (g.mod === 'KG_VIVO') return Math.round(kg10 * g.preco / 10);
  if (g.mod === 'ARROBA') return Math.round(somar(g.carcacas, (p) => Math.round(p * 10)) * g.preco / 150);
  if (g.mod === 'ARROBA_VIVO') return Math.round(kg10 * g.rend / 100 * g.preco / 150);
  return g.criterio === 'VALOR_INDIVIDUAL' ? somar(g.valores, (v) => v) : g.lote;
}
function itemNegocio(g, i) {
  const it = {};
  const lote = (c) => g.mod === 'LOTE' && g.criterio === c;
  if (g.mod === 'KG_VIVO' || g.mod === 'ARROBA_VIVO' || lote('PESO_VIVO')) it.peso = g.pesos[i];
  if (g.mod === 'VALOR' || lote('VALOR_INDIVIDUAL')) it.valor_individual = g.valores[i];
  if (g.mod === 'ARROBA' || lote('PESO_CARCACA')) it.peso_carcaca_kg = g.carcacas[i];
  if (lote('MANUAL')) it.base_manual = g.manual[i];
  return it;
}
function cabecalhoNegocio(g, campos) {
  campos.modalidade = g.mod === 'VALOR' ? 'CABECA' : g.mod === 'ARROBA_VIVO' ? 'ARROBA' : g.mod;
  if (g.mod !== 'VALOR' && g.mod !== 'LOTE') campos.preco_unitario = g.preco;
  if (g.mod === 'ARROBA') campos.base_peso = 'CARCACA';
  if (g.mod === 'ARROBA_VIVO') { campos.base_peso = 'VIVO'; campos.rendimento_carcaca_pct = g.rend; campos.rendimento_tipo = 'NEGOCIADO'; }
  if (g.mod === 'LOTE') { campos.criterio_rateio = g.criterio; if (g.criterio === 'MANUAL') campos.justificativa_rateio = 'Combinado na negociação'; }
}
function novoAnimal(n, inicial, compra) {
  const a = { sexo: n.sexo, pasto_destino_id: n.pasto };
  if (!compra) a.origem = n.origem || 'DESCONHECIDA';
  if (n.brinco) a.brinco = n.brinco;
  if (n.id) a.animal_id = n.id;
  if (n.raca) a.raca = n.raca;
  if (n.nasc) { a.data_nascimento = n.nasc; a.data_nascimento_confianca = 'ESTIMADA'; } else if (n.idade !== undefined) a.idade_meses = n.idade;
  if (n.sexo === 'M') { a.castrado = !!n.castrado; a.reprodutor = !n.castrado && !!n.reprodutor; }
  if (n.mae && !compra) { a.mae_id = n.mae; a.mae_confianca = 'CONFIRMADA'; }
  if (n.pai && !compra) { a.pai_id = n.pai; a.pai_confianca = 'ESTIMADA'; }
  if (n.sexo === 'F' && n.prenha) { a.situacao_reprodutiva = 'PRENHA'; a.data_prevista_parto = n.prenha; }
  if (inicial) {
    if (n.entrada) { a.data_entrada = n.entrada; a.data_entrada_confianca = 'ESTIMADA'; }
    if (n.peso) { a.peso = n.peso; a.metodo_pesagem = 'BALANCA'; }
    if (n.abertura) a.valor_abertura = n.abertura;
    if (n.partos) a.partos_previos = n.partos;
  }
  if (n.rfid) a.outras_identificacoes = [{ tipo: 'RFID', codigo: n.rfid }];
  return a;
}
function parcelas(valor, p, data) {
  const venc = (i) => somaDias(data, 30 * (i + 1));
  if (p.modo === 'vazias') return Array.from({ length: p.n }, (_, i) => ({ data_vencimento: venc(i) }));
  const vs = valor >= p.n ? dividir(valor, p.n) : [valor];
  if (p.modo === 'erro') vs[vs.length - 1] += 1;
  if (p.modo === 'nenhuma') return [];
  return vs.map((v, i) => ({ data_vencimento: venc(i), valor: v }));
}
function novoSpecAnimal(sis, S, rnd, data, inicial) {
  const sexo = rnd() < 0.55 ? 'F' : 'M';
  const n = { sexo, pasto: sorteio(rnd, PASTOS_DE(S)), brinco: brinco(rnd, S) };
  if (rnd() < 0.15) n.raca = sorteio(rnd, ['NELORE', 'NELORE', 'ANGUS', 'CRUZADO']);
  const x = rnd();
  if (x < 0.6) n.nasc = rnd() < 0.15 ? sorteio(rnd, [data, somaDias(data, 1), somaDias(data, -1)]) : somaDias(data, -30 - Math.floor(rnd() * 3000));
  else if (x < 0.85) n.idade = Math.floor(rnd() * 120);
  if (sexo === 'M') { n.castrado = rnd() < 0.5; n.reprodutor = !n.castrado && rnd() < 0.4; }
  const femeas = MOVEIS(S).filter((id) => fem(S, id));
  const machos = MOVEIS(S).filter((id) => !fem(S, id)).concat(EXTERNOS(S));
  if (rnd() < 0.25) n.mae = sorteio(rnd, rnd() < 0.85 ? femeas : MOVEIS(S));
  if (rnd() < 0.2) n.pai = sorteio(rnd, rnd() < 0.85 ? machos : MOVEIS(S));
  if (sexo === 'F' && rnd() < 0.15) n.prenha = somaDias(data, 20 + Math.floor(rnd() * 200));
  if (inicial) {
    if (rnd() < 0.3) n.entrada = n.nasc && rnd() < 0.2 ? somaDias(n.nasc, -10) : somaDias(data, -1 - Math.floor(rnd() * 900));
    if (rnd() < 0.3) n.peso = 50 + Math.floor(rnd() * 5000) / 10;
    if (rnd() < 0.3) n.abertura = sorteio(rnd, [1, 2, 150000, 333333]);
  }
  if (rnd() < 0.1) n.rfid = '9820000' + Math.floor(rnd() * 1000);
  return n;
}
function negocio(rnd, n, venda) {
  const x = rnd();
  const pr = { n: 1 + Math.floor(rnd() * 3), modo: pesado(rnd, [['vazias', 4], ['explicitas', 4], ['erro', 1], ['nenhuma', 0.5]]) };
  const g = { parcelas: pr, pesos: Array.from({ length: n + 3 }, () => 150 + Math.floor(rnd() * 4000) / 10), carcacas: Array.from({ length: n + 3 }, () => 120 + Math.floor(rnd() * 2000) / 10), valores: Array.from({ length: n + 3 }, () => sorteio(rnd, [1, 2, 99999, 250000 + Math.floor(rnd() * 100) * 1000])) };
  g.manual = Array.from({ length: n + 3 }, () => sorteio(rnd, [0.0001, 1, 2.5, 33.3333]));
  if (x < 0.32) Object.assign(g, { mod: 'CABECA', preco: sorteio(rnd, [1, 333333, 250000, 199999]) });
  else if (x < 0.56) Object.assign(g, { mod: 'KG_VIVO', preco: 900 + Math.floor(rnd() * 600) });
  else if (x < 0.68) Object.assign(g, { mod: 'ARROBA', preco: 28000 + Math.floor(rnd() * 5000) });
  else if (x < 0.76) Object.assign(g, { mod: 'ARROBA_VIVO', preco: 28000 + Math.floor(rnd() * 5000), rend: 48 + Math.floor(rnd() * 80) / 10 });
  else if (x < 0.9) Object.assign(g, { mod: 'LOTE', criterio: sorteio(rnd, ['CABECAS', 'PESO_VIVO', 'PESO_CARCACA', 'VALOR_INDIVIDUAL', 'MANUAL']), lote: sorteio(rnd, [1, 2, 100000 + Math.floor(rnd() * 5000000)]) });
  else Object.assign(g, { mod: 'VALOR' });
  if (rnd() < 0.15) g.desvio = sorteio(rnd, [1, -1, 5000, -5000]);
  if (venda) {
    if (rnd() < 0.15) g.desconto = sorteio(rnd, [1, 5000, 5000, 99999999]);
    if (rnd() < 0.5) g.deducoes = [{ tipo: sorteio(rnd, ['COMISSAO', 'FRETE', 'TAXA_FRIGORIFICO']), valor: sorteio(rnd, [1, 2, 4500]) }].concat(rnd() < 0.5 ? [{ tipo: 'FUNRURAL', valor: sorteio(rnd, [1, 1500, 1500, 99999999]), retida: true }] : []);
    if (g.mod === 'KG_VIVO' && rnd() < 0.2) g.loteKg = Math.round(g.pesos.slice(0, n).reduce((a, b) => a + b, 0) * 10) / 10;
    if (rnd() < 0.15) g.finalidade = 'ABATE';
  } else {
    if (rnd() < 0.4) g.frete = sorteio(rnd, [1, 2, 12345]);
    if (rnd() < 0.2) { g.outros = sorteio(rnd, [3, 7777]); if (rnd() < 0.5) g.vezes = 2; }
  }
  return g;
}
/**
 * Fuzz das Fases 1 a 3, passada 2: o negócio sem os erros de propósito (por cabeça, uma parcela, sem desconto nem dedução),
 * para a venda das interações chegar ao que ela quer provocar (a carência, a cria ao pé) em vez de parar na conta.
 */
function negocioLimpo(rnd, n) {
  const g = negocio(rnd, n, true);
  Object.assign(g, { mod: 'CABECA', preco: sorteio(rnd, [180000, 250000]), parcelas: { n: 1, modo: rnd() < 0.5 ? 'vazias' : 'explicitas' }, finalidade: rnd() < 0.3 ? 'ABATE' : null });
  ['desvio', 'desconto', 'deducoes', 'loteKg'].forEach((x) => delete g[x]);
  return g;
}

// ------------------------------------------------------------------ registro dos tipos de evento ----
/**
 * O registro único dos tipos de evento do teste aleatório (o subtipo do ajuste conta como tipo). Cada entrada traz o
 * gerador e o oráculo do efeito do tipo; o resto do motor (o sorteio do "registrar", a correção, a correção para outro
 * tipo, a correção pelas linhas gravadas, a memória dos animais criados e o oráculo de cada passo) só consulta o registro.
 * Um tipo novo entra com `registrarTipo`, sem mexer no resto. A ordem de registro é a do sorteio: mudá-la muda as
 * sequências das sementes fixas. Campos da entrada:
 *  - peso(S): o peso do tipo no sorteio do "registrar";
 *  - propor(c) → especificação | null, com c = {sis, S, rnd, D (a data sorteada), P (os pastos)}; `dataAntiga`: D (e a
 *    data da correção) pode ser anterior ao marco zero;
 *  - montar(sis, spec) → os dados de evento.registrar e evento.corrigir (a propriedade escolhida, spec.prop, entra depois);
 *  - animais(spec) → os animais da especificação (a correção escolhe a data por eles); `mudaData` (padrão true);
 *  - mutarAnimais(c), mutarValores(c), mutarOutro(c): o que a correção muda, com c = {sis, S, rnd, s, P} (s muda no lugar);
 *  - criados(spec, proximo): o animal_id que o lançamento criou em cada item novo (a correção reaproveita o animal);
 *  - doGravado(c, e) → a especificação pelas linhas gravadas do evento e (o importado e o rebanho de base não têm a do
 *    gerador), com c = {sis, S, rnd, ls, idents, brincoDe, data, ids};
 *  - efeito(c): o oráculo do efeito do registro ou da correção aceitos (o contexto `c` está em oraculoEfeito).
 */
const TIPOS = new Map();
function registrarTipo(nome, def) {
  ['peso', 'propor', 'montar', 'animais', 'efeito'].forEach((k) => { if (typeof def[k] !== 'function') throw new Error('o tipo ' + nome + ' do teste aleatório está sem ' + k); });
  if (TIPOS.has(nome)) throw new Error('o tipo ' + nome + ' foi registrado duas vezes no teste aleatório');
  TIPOS.set(nome, Object.assign({ mudaData: true }, def));
}
function tipoDoRegistro(nome) {
  const T = TIPOS.get(nome);
  if (!T) throw new Error('tipo sem entrada no registro do teste aleatório: ' + nome);
  return T;
}
/** A chave do registro pelos dados do pedido (no ajuste, o subtipo) e pelo evento gravado. */
const chaveDosDados = (d) => (d.tipo === 'AJUSTE_INVENTARIO' ? d.subtipo : d.tipo);
const tipoDoSpec = (e) => (e.event_type === 'AJUSTE_INVENTARIO' ? e.event_subtype : e.event_type);

/** Uma proposta de registro de um tipo (especificação); null quando não há como montar. */
function propor(sis, S, rnd, tipo) {
  const T = tipoDoRegistro(tipo);
  const P = PASTOS_DE(S);
  const D = dataPara(S, rnd, [], { antiga: !!T.dataAntiga });
  return T.propor({ sis, S, rnd, D, P }) || null;
}
/**
 * Revisão da Fase 5, rodada 1 (CONTRATOS, seção 83.1): a propriedade da compra e da venda é a do pasto dos animais (outra é
 * recusada, PROPRIEDADE_DO_PASTO). Para elas a propriedade sorteada dá lugar à do pasto: o de destino da compra; na venda, o de
 * origem escolhido ou o lugar do primeiro animal no dia. Sem pasto com dona (a compra sem pasto), fica a sorteada.
 */
function propriedadeDoNegocioSpec(S, spec, sorteada) {
  const doPasto = (id) => { const p = id ? S.t.PASTOS.find((x) => x.pasture_id === id) : null; return p && !vazioF5(p.property_id) ? p.property_id : null; };
  if (spec.tipo === 'COMPRA') {
    // O pasto de cada linha: o do animal novo ou, sem ele, o do cabeçalho (o das voltas). Duas propriedades: a recusa
    // PROPRIEDADES_DIFERENTES vem de qualquer jeito; fica a sorteada.
    const donas = Array.from(new Set((spec.novos || []).map((n) => doPasto(n.pasto || spec.pasto)).concat((spec.voltas || []).length ? [doPasto(spec.pasto)] : []).filter(Boolean)));
    return donas.length === 1 ? donas[0] : sorteada;
  }
  if (spec.tipo === 'VENDA') return doPasto(spec.origem) || (spec.ids && spec.ids.length ? lugarNoDiaModelo(S, spec.ids[0], spec.data).prop : null) || sorteada;
  return sorteada;
}
/** Monta os dados de cada tipo a partir de uma especificação (a correção muda a especificação e monta de novo). */
function montarDados(sis, spec) {
  const d = tipoDoRegistro(spec.tipo).montar(sis, spec);
  // Passada 3: a propriedade do lançamento escolhida (outra, desativada), em vez da padrão.
  if (spec.prop) d.campos.property_id = spec.prop;
  return d;
}
const linhasDosIds = (s) => s.ids.map((animal_id) => ({ animal_id }));
const SAIDA_DO_REBANHO = ['VENDIDO', 'DESCARTADO', 'BAIXADO_AJUSTE', 'HISTORICO'];

// --- o que a correção muda, por forma da especificação (as entradas do registro escolhem) ---
/** Tira um dos animais (com mais de um) ou põe um que está no rebanho no fim do dia. */
function mutarIds(c) {
  const { s, S, rnd } = c;
  if (s.ids.length > 1 && rnd() < 0.6) s.ids.splice(Math.floor(rnd() * s.ids.length), 1);
  else { const mais = MOVEIS(S).filter((id) => s.ids.indexOf(id) < 0 && presenca(S, id, s.data).fim); if (mais.length) s.ids.push(sorteio(rnd, mais)); }
}
/** Tira um animal novo (com mais de um) ou, quando `acrescenta`, põe outro (o animal da compra que sai fica anulado). */
function mutarNovos(c, acrescenta) {
  const { s, S, rnd, sis } = c;
  if (s.novos.length > 1 && rnd() < 0.6) s.novos.splice(Math.floor(rnd() * s.novos.length), 1);
  else if (acrescenta) s.novos.push(novoSpecAnimal(sis, S, rnd, s.data, s.tipo === 'ENTRADA_INICIAL'));
}
/** Um atributo de um animal novo (sexo, nascimento, mãe, brinco, chegada, pasto). */
function mutarNovoAnimal(c) {
  const { s, S, rnd, P } = c;
  if (!s.novos || !s.novos.length) return;
  const n = sorteio(rnd, s.novos);
  const campo = sorteio(rnd, ['sexo', 'nasc', 'mae', 'brinco', 'entrada', 'pasto']);
  if (campo === 'sexo') { n.sexo = n.sexo === 'M' ? 'F' : 'M'; if (n.sexo === 'M') { n.castrado = false; n.reprodutor = false; } }
  if (campo === 'nasc') n.nasc = somaDias(s.data, rnd() < 0.3 ? 1 : -1 - Math.floor(rnd() * 3000));
  if (campo === 'mae') n.mae = sorteio(rnd, MOVEIS(S));
  if (campo === 'brinco') n.brinco = brinco(rnd, S);
  if (campo === 'entrada') n.entrada = somaDias(s.data, -1 - Math.floor(rnd() * 4000));
  if (campo === 'pasto') n.pasto = sorteio(rnd, P);
}
/** Outro negócio; mantida a modalidade, vão junto os campos dela (passada 3: o lote mantido sem o critério e o valor dava NaN). */
function mutarNegocio(c) {
  const { s, rnd } = c;
  s.neg = Object.assign(negocio(rnd, (s.ids || []).length + (s.novos || []).length + (s.voltas || []).length, s.tipo === 'VENDA'), rnd() < 0.5 ? Object.fromEntries(['mod', 'preco', 'criterio', 'lote', 'rend'].filter((k) => s.neg[k] !== undefined).map((k) => [k, s.neg[k]])) : {});
}
/** Passada 4: os outros itens dos ajustes de um animal por item (tira um, ou põe outro animal). */
function mutarMais(c) {
  const { s, S, rnd } = c;
  if (s.mais && s.mais.length && rnd() < 0.5) s.mais.splice(Math.floor(rnd() * s.mais.length), 1);
  else if (s.id) {
    const outro = sorteio(rnd, MOVEIS(S).filter((id) => id !== s.id));
    if (outro) (s.mais = s.mais || []).push({ id: outro, cat: s.cat, brinco: brinco(rnd, S) || '97', destino: s.destino, origem: null });
  }
}
/** Os itens novos recebem os animais que o lançamento criou, na ordem dos itens. */
function criadosNovos(spec, proximo) { (spec.novos || []).forEach((x) => { if (!x.id) x.id = proximo(); }); }

// --- oráculos que mais de um tipo usa ---
/** O animal que sai: a linha com o efeito −1 e, sem lançamento posterior, fora do rebanho com a situação e a data de saída. */
function efeitoSaida(c) {
  const { d, S, E, erro, linhaDe, efeitoEsperado, pre, ehUltima } = c;
  (d.animais || []).forEach((x) => {
    const l = linhaDe(x.animal_id);
    if (!l || l.efeito_inventario !== efeitoEsperado(-1)) { erro('linha de saída errada: ' + JSON.stringify(l)); return; }
    if (pre) return;
    const a = S.animais.get(x.animal_id);
    if (ehUltima(x.animal_id) && (a.situacao_cadastral !== SAIDA[d.tipo] || a.data_saida !== E.event_date)) erro(a.codigo_interno + ' saiu (' + d.tipo + ') e está ' + a.situacao_cadastral + ' desde ' + a.data_saida);
    if (presenca(S, x.animal_id, E.event_date).fim) erro(a.codigo_interno + ' saiu e continua no rebanho no fim do dia ' + E.event_date);
  });
}
/** Morte, descarte e baixa na contagem: uma linha de BAIXAS por animal e o lançamento pedido (custo ou receita), ou nenhum. */
function efeitoBaixa(c) {
  const { d, S, eid, erro } = c;
  efeitoSaida(c);
  const bx = S.t.BAIXAS.filter((b) => b.event_id === eid);
  if (bx.length !== (d.animais || []).length) erro(bx.length + ' baixas para ' + d.animais.length + ' animais');
  const fins = S.t.FINANCEIRO.filter((f) => f.event_id === eid);
  const v = d.campos.custo_valor || d.campos.receita_valor || 0;
  if (JSON.stringify(fins.map((f) => f.valor)) !== JSON.stringify(v ? [v] : [])) erro('lançamento da saída ' + JSON.stringify(fins.map((f) => f.valor)) + ', pedido ' + v);
}
/** Rebanho inicial e outra entrada: as linhas +1, os animais novos como pedidos e a volta no rebanho. */
function efeitoEntrada(c) {
  const { d, S, erro, lsE, linhaDe, ehUltima, novosDe, conferirNovo } = c;
  if (lsE.length !== d.animais.length || lsE.some((l) => l.efeito_inventario !== 1)) erro('linhas da entrada ' + JSON.stringify(lsE.map((l) => l.efeito_inventario)));
  const itensNovos = d.animais.filter((x) => !x.animal_id);
  const ns = novosDe();
  if (ns.length !== itensNovos.length) erro(ns.length + ' animais novos, pedidos ' + itensNovos.length);
  ns.forEach((l, i) => conferirNovo(l, itensNovos[i] || {}, null, null));
  d.animais.forEach((x) => {
    if (!x.animal_id) return;
    const a = S.animais.get(x.animal_id);
    if (!linhaDe(x.animal_id)) erro('o animal ' + x.animal_id + ' não está na entrada');
    else if (ehUltima(x.animal_id) && (a.situacao_cadastral !== 'ATIVO' || (x.pasto_destino_id && a.pasto_atual_id !== x.pasto_destino_id))) erro(a.codigo_interno + ' entrou e está ' + a.situacao_cadastral + ' em ' + a.pasto_atual_id);
  });
}
/** A entrada gravada (o rebanho de base da montagem e a entrada da importação de ANIMAIS), com os animais que ela criou como estão hoje. */
function entradaDoGravado(c, e) {
  const { S, ls, brincoDe, data, ids } = c;
  const t = e.event_type;
  const novos = [];
  const voltas = [];
  ids.forEach((id) => {
    const a = S.animais.get(id) || {};
    const l = ls.find((x) => x.animal_id === id);
    if (a.evento_origem_id !== e.event_id) { voltas.push({ id, pasto: l.pasto_destino_id || null }); return; }
    const n = { id, sexo: a.sexo, pasto: l.pasto_destino_id || null, brinco: brincoDe(id), origem: a.origem || 'DESCONHECIDA' };
    if (a.data_nascimento) n.nasc = a.data_nascimento;
    if (a.sexo === 'M') { n.castrado = a.castrado === true; n.reprodutor = a.reprodutor === true; }
    if (a.mae_id) n.mae = a.mae_id;
    if (a.pai_id) n.pai = a.pai_id;
    if (a.raca) n.raca = a.raca;
    if (t === 'ENTRADA_INICIAL') { if (a.data_entrada && a.data_entrada < data) n.entrada = a.data_entrada; if (a.partos_previos) n.partos = a.partos_previos; }
    if (a.sexo === 'F' && a.situacao_reprodutiva === 'PRENHA' && a.data_prevista_parto) n.prenha = a.data_prevista_parto;
    novos.push(n);
  });
  if (t === 'ENTRADA_INICIAL') return voltas.length || !novos.length ? null : { tipo: t, data, novos };
  if (voltas.length > 1) return null;
  if (voltas.length) return { tipo: t, data, volta: voltas[0].id, pasto: voltas[0].pasto, novos };
  return novos.length ? { tipo: t, data, novos } : null;
}
/** Saída de animais no rebanho no fim do dia (venda, morte, descarte, baixa na contagem). */
function proporSaida(c, tipo) {
  const { S, rnd, D, P } = c;
  let ids = animaisPara(S, rnd, D, tipo === 'VENDA' ? 3 : 2, (id, p) => p.fim);
  if (!ids.length) return null;
  // Revisão da Fase 5, rodada 1 (CONTRATOS, seção 83.1): uma venda é de uma propriedade só (a dos pastos dos animais; os de duas
  // propriedades num lançamento só são recusados, PROPRIEDADES_DIFERENTES): os animais da propriedade do primeiro.
  if (tipo === 'VENDA') { const dona = (id) => lugarNoDiaModelo(S, id, D).prop; const p0 = dona(ids[0]); ids = ids.filter((id) => dona(id) === p0); }
  const data = rnd() < 0.4 ? dataPara(S, rnd, ids) : D;
  const spec = { tipo, data, ids };
  if (tipo === 'VENDA') { spec.neg = negocio(rnd, ids.length, true); if (rnd() < 0.2) spec.origem = sorteio(rnd, P); if (rnd() < 0.2 && S.t.PARCEIROS.length) spec.parceiro = sorteio(rnd, S.t.PARCEIROS).partner_id; }
  // Passada 3: a causa, o motivo e o destino variam (os itens da lista são desativados no meio).
  if (tipo === 'MORTE' && rnd() < 0.4) spec.causa = sorteio(rnd, ['RAIO', 'ACIDENTE', 'PICADA_COBRA']);
  if (tipo === 'DESCARTE' && rnd() < 0.4) { spec.causa = sorteio(rnd, ['FALHA_REPRODUTIVA', 'IDADE']); spec.destinoDescarte = sorteio(rnd, ['DOACAO', 'CONSUMO_PROPRIO']); }
  else if (tipo !== 'DIVERGENCIA_CONTAGEM' && rnd() < 0.4) { spec.valor = sorteio(rnd, [1, 2, 25000]); if (rnd() < 0.3) spec.vezes = 3; }
  return spec;
}
/** Morte e descarte, com o custo ou a receita opcional. */
function montarBaixa(sis, s) {
  const campos = { event_date: s.data };
  if (s.tipo === 'MORTE') { campos.causa = s.causa || 'DOENCA'; if (s.valor) { campos.custo_valor = s.valor; campos.custo_conta_id = sis.custeio; if (s.vezes) campos.custo_parcelas_qtd = s.vezes; } }
  else { campos.destino = s.destinoDescarte || 'CONSUMO_PROPRIO'; campos.motivo = s.causa || 'IDADE'; if (s.valor) { campos.receita_valor = s.valor; if (s.vezes) campos.receita_parcelas_qtd = s.vezes; } }
  return { tipo: s.tipo, campos, animais: linhasDosIds(s) };
}
/** O valor do custo ou da receita da morte e do descarte (às vezes nenhum). */
function mutarValorDaBaixa(c) { c.s.valor = c.rnd() < 0.3 ? 0 : sorteio(c.rnd, [1, 7777]); }
/** Os ajustes de um animal por item: o primeiro e, passada 4, às vezes outros no mesmo lançamento (o mesmo animal duas vezes). */
const itensAjuste = (s, f) => [f(s)].concat((s.mais || []).map(f));
const animaisDoAjuste = (s) => [s.id];
const ESCOPO_AJUSTE = { mutarOutro: mutarMais };

// --- as entradas, na ordem do sorteio ---
registrarTipo('ENTRADA_INICIAL', {
  peso: (S) => (S.linhas.length < 10 ? 20 : 3),
  mudaData: false,
  propor: (c) => {
    const { sis, S, rnd, D } = c;
    const data = rnd() < 0.9 ? S.marco || D0 : D;
    return { tipo: 'ENTRADA_INICIAL', data, novos: Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => novoSpecAnimal(sis, S, rnd, data, true)) };
  },
  // Fase 4, E4.6: com `tabela`, o valor de abertura pela tabela de preços do marco zero (o valor de cada animal é do servidor; com
  // `tabelaComValor`, um valor digitado junto: a recusa VALOR_ABERTURA_DA_TABELA).
  montar: (sis, s) => ({
    tipo: s.tipo, campos: Object.assign({ event_date: s.data }, s.tabela ? { valor_abertura_origem: 'TABELA_PRECOS' } : {}),
    animais: s.novos.map((n, i) => novoAnimal(s.tabela && !(s.tabelaComValor && i === 0) ? Object.assign({}, n, { abertura: null }) : s.tabelaComValor && i === 0 ? Object.assign({}, n, { abertura: n.abertura || 150000 }) : n, true)),
  }),
  animais: () => [],
  mutarAnimais: (c) => mutarNovos(c, true),
  mutarValores: mutarNovoAnimal,
  criados: criadosNovos,
  doGravado: (c, e) => { const sp = entradaDoGravado(c, e); if (sp && e.event_type === 'ENTRADA_INICIAL' && (e.payload_json || {}).valor_abertura_origem === 'TABELA_PRECOS') sp.tabela = true; return sp; },
  efeito: efeitoEntrada,
});
registrarTipo('OUTRA_ENTRADA', {
  peso: () => 4,
  propor: (c) => {
    const { sis, S, rnd, D, P } = c;
    if (rnd() < 0.5) {
      const fora = MOVEIS(S).filter((id) => SAIDA_DO_REBANHO.indexOf(S.animais.get(id).situacao_cadastral) >= 0);
      const id = rnd() < 0.8 && fora.length ? sorteio(rnd, fora) : sorteio(rnd, MOVEIS(S));
      if (!id) return null;
      const data = dataPara(S, rnd, [id]);
      // A volta com um animal novo no mesmo lançamento, às vezes.
      return { tipo: 'OUTRA_ENTRADA', data, volta: id, pasto: sorteio(rnd, P), novos: rnd() < 0.2 ? [novoSpecAnimal(sis, S, rnd, data, false)] : [] };
    }
    return { tipo: 'OUTRA_ENTRADA', data: D, novos: Array.from({ length: rnd() < 0.3 ? 2 + Math.floor(rnd() * 2) : 1 }, () => novoSpecAnimal(sis, S, rnd, D, false)) };
  },
  montar: (sis, s) => {
    if (s.volta) return { tipo: 'OUTRA_ENTRADA', campos: { event_date: s.data, description: 'Apareceu na divisa' }, animais: [{ animal_id: s.volta, pasto_destino_id: s.pasto }].concat((s.novos || []).map((n) => novoAnimal(n, false))) };
    return { tipo: s.tipo, campos: { event_date: s.data, description: 'Doação do vizinho' }, animais: s.novos.map((n) => novoAnimal(n, false)) };
  },
  animais: (s) => (s.volta ? [s.volta] : []),
  mutarAnimais: (c) => mutarNovos(c, false),
  mutarValores: mutarNovoAnimal,
  criados: criadosNovos,
  doGravado: entradaDoGravado,
  efeito: efeitoEntrada,
});
registrarTipo('COMPRA', {
  peso: () => 9,
  propor: (c) => {
    const { sis, S, rnd, D, P } = c;
    const fora = MOVEIS(S).filter((id) => SAIDA_DO_REBANHO.indexOf(S.animais.get(id).situacao_cadastral) >= 0);
    const voltas = rnd() < 0.25 && fora.length ? alguns(rnd, rnd() < 0.85 ? fora : MOVEIS(S), 2) : [];
    const data = voltas.length ? dataPara(S, rnd, voltas) : D;
    const novos = Array.from({ length: voltas.length && rnd() < 0.5 ? 0 : 1 + Math.floor(rnd() * 3) }, () => novoSpecAnimal(sis, S, rnd, data, false));
    novos.forEach((n) => { if (rnd() < 0.3) n.brinco_origem = 'V' + Math.floor(rnd() * 20); });
    if (!novos.length && !voltas.length) return null;
    const spec = { tipo: 'COMPRA', data, pasto: sorteio(rnd, P), novos, voltas, neg: negocio(rnd, novos.length + voltas.length, false) };
    // Revisão da Fase 5, rodada 1 (CONTRATOS, seção 83.1): a compra fica na propriedade do pasto dos animais; com pastos de duas
    // propriedades ela é recusada (PROPRIEDADES_DIFERENTES). Quase sempre os novos vão para pastos da propriedade do cabeçalho
    // (para a compra aceita com duas propriedades na fazenda); às vezes ficam misturados (a recusa).
    const donaDe = (id) => (S.t.PASTOS.find((x) => x.pasture_id === id) || {}).property_id;
    if (S.t.PROPRIEDADES.length > 1 && rnd() < 0.85) novos.forEach((n) => { if (donaDe(n.pasto) !== donaDe(spec.pasto)) n.pasto = spec.pasto; });
    // Passada 3: o fornecedor cadastrado no meio, desativado ou de outro tipo.
    if (rnd() < 0.2 && S.t.PARCEIROS.length) spec.parceiro = sorteio(rnd, S.t.PARCEIROS).partner_id;
    return spec;
  },
  montar: (sis, s) => {
    const P = sis.parceiros;
    const itens = s.novos.map((n) => Object.assign(novoAnimal(n, false, true), n.brinco_origem ? { brinco_origem: n.brinco_origem } : {})).concat(s.voltas.map((id) => ({ animal_id: id })));
    const g = s.neg;
    itens.forEach((it, i) => Object.assign(it, itemNegocio(g, i)));
    const valor = Math.max(1, contaNegocio(g, itens.length) + (g.desvio || 0));
    const campos = { event_date: s.data, partner_id: s.parceiro || P.fornecedor, valor_animais: valor, pasto_destino_id: s.pasto };
    cabecalhoNegocio(g, campos);
    const custos = [];
    if (g.frete) custos.push({ tipo: 'FRETE', valor: g.frete, partner_id: P.transportador });
    if (g.outros) custos.push(Object.assign({ tipo: 'OUTRO', valor: g.outros, partner_id: P.corretor }, g.vezes ? { parcelas_qtd: g.vezes } : {}));
    return { tipo: s.tipo, campos, animais: itens, parcelas: parcelas(valor, g.parcelas, s.data), custos };
  },
  animais: (s) => s.voltas || [],
  mutarAnimais: (c) => mutarNovos(c, true),
  mutarValores: mutarNegocio,
  criados: criadosNovos,
  doGravado: (c, e) => {
    const { S, rnd, ls, brincoDe, data, ids } = c;
    const compra = S.t.COMPRAS.find((x) => x.event_id === e.event_id);
    if (!compra) return null;
    const novos = [];
    const voltas = [];
    ids.forEach((id) => {
      const a = S.animais.get(id) || {};
      const l = ls.find((x) => x.animal_id === id);
      if (a.evento_origem_id === e.event_id) novos.push({ id, sexo: a.sexo, pasto: l.pasto_destino_id || null, brinco: brincoDe(id), nasc: a.data_nascimento || undefined, castrado: a.castrado === true, reprodutor: a.reprodutor === true });
      else voltas.push(id);
    });
    const g = negocio(rnd, ids.length, false);
    Object.assign(g, { mod: 'LOTE', criterio: 'CABECAS', lote: compra.valor_animais });
    ['desvio', 'frete', 'outros', 'vezes'].forEach((x) => delete g[x]);
    return { tipo: 'COMPRA', data, pasto: ls[0].pasto_destino_id || null, novos, voltas, neg: g };
  },
  efeito: (c) => {
    const { d, S, eid, erro, lsE, linhaDe, efeitoEsperado, pre, ehUltima, novosDe, conferirNovo } = c;
    const compras = S.t.COMPRAS.filter((x) => x.event_id === eid);
    const custos = (d.custos || []).reduce((s, x) => s + x.valor, 0);
    if (compras.length !== 1 || compras[0].valor_animais !== d.campos.valor_animais) erro('COMPRAS ' + JSON.stringify(compras.map((x) => x.valor_animais)));
    const fins = S.t.FINANCEIRO.filter((f) => f.event_id === eid);
    if (fins.reduce((s, f) => s + f.valor, 0) !== d.campos.valor_animais + custos) erro('lançamentos da compra somam ' + fins.reduce((s, f) => s + f.valor, 0));
    if (lsE.length !== d.animais.length || lsE.some((l) => l.efeito_inventario !== efeitoEsperado(1))) erro('linhas da compra ' + JSON.stringify(lsE.map((l) => l.efeito_inventario)));
    d.animais.forEach((x) => {
      if (!x.animal_id) return;
      if (!linhaDe(x.animal_id)) erro('o animal ' + x.animal_id + ' não está na compra');
    });
    const ns = novosDe();
    const itensNovos = d.animais.filter((x) => !x.animal_id);
    if (ns.length !== itensNovos.length) erro(ns.length + ' animais novos, pedidos ' + itensNovos.length);
    ns.forEach((l, i) => conferirNovo(l, itensNovos[i] || {}, d.campos.pasto_destino_id, pre ? null : 'COMPRADO'));
    if (!pre) d.animais.forEach((x) => { if (x.animal_id && ehUltima(x.animal_id) && S.animais.get(x.animal_id).situacao_cadastral !== 'ATIVO') erro('voltou pela compra e está ' + S.animais.get(x.animal_id).situacao_cadastral); });
  },
});
registrarTipo('VENDA', {
  peso: () => 9,
  propor: (c) => proporSaida(c, 'VENDA'),
  montar: (sis, s) => {
    const P = sis.parceiros;
    const g = s.neg;
    const n = s.ids.length;
    // Com o valor de cada animal, os valores somam a receita (bruto − desconto).
    const porValor = g.mod === 'VALOR' || (g.mod === 'LOTE' && g.criterio === 'VALOR_INDIVIDUAL');
    const bruto = Math.max(1, contaNegocio(g, n) + (porValor ? g.desconto || 0 : g.desvio || 0));
    const campos = { event_date: s.data, partner_id: s.parceiro || P.comprador, finalidade: g.finalidade || 'RECRIA_ENGORDA', valor_bruto: bruto };
    cabecalhoNegocio(g, campos);
    if (g.desconto) campos.desconto_comercial = g.desconto;
    if (s.origem) campos.pasto_origem_id = s.origem;
    if (g.loteKg) campos.peso_vivo_total_kg = g.loteKg;
    const animais = s.ids.map((id, i) => { const it = Object.assign({ animal_id: id }, itemNegocio(g, i)); if (g.loteKg) delete it.peso; return it; });
    const receita = bruto - (g.desconto || 0);
    const deducoes = (g.deducoes || []).map((x) => Object.assign({ tipo: x.tipo, valor: x.valor }, x.retida ? { retida_pelo_comprador: true } : { partner_id: P.corretor }));
    return { tipo: s.tipo, campos, animais, parcelas: parcelas(Math.max(1, receita), g.parcelas, s.data), deducoes };
  },
  animais: (s) => s.ids,
  mutarAnimais: mutarIds,
  mutarValores: mutarNegocio,
  mutarOutro: (c) => { c.s.origem = c.rnd() < 0.2 ? null : sorteio(c.rnd, c.P); },
  doGravado: (c, e) => {
    const { S, rnd, data, ids } = c;
    const v = S.t.VENDAS.find((x) => x.event_id === e.event_id);
    if (!v) return null;
    const g = negocio(rnd, ids.length, true);
    Object.assign(g, { mod: 'LOTE', criterio: 'CABECAS', lote: v.valor_bruto, finalidade: v.finalidade || 'RECRIA_ENGORDA' });
    ['desvio', 'desconto', 'deducoes', 'loteKg'].forEach((x) => delete g[x]);
    return { tipo: 'VENDA', data, ids, neg: g };
  },
  efeito: (c) => {
    const { d, S, eid, erro } = c;
    efeitoSaida(c);
    const fins = S.t.FINANCEIRO.filter((f) => f.event_id === eid);
    const v = S.t.VENDAS.filter((x) => x.event_id === eid);
    const receita = d.campos.valor_bruto - (d.campos.desconto_comercial || 0);
    if (v.length !== 1 || v[0].valor_bruto !== d.campos.valor_bruto) erro('VENDAS ' + JSON.stringify(v.map((x) => x.valor_bruto)));
    if (!fins.length || fins[0].natureza !== 'RECEITA_VENDA_ANIMAIS' || fins[0].valor !== receita) erro('receita ' + JSON.stringify(fins.map((f) => [f.natureza, f.valor])) + ', esperado ' + receita);
    const ded = fins.filter((f) => f.natureza === 'DESPESA_VENDA').map((f) => f.valor).sort((a, b) => a - b);
    const ped = (d.deducoes || []).map((x) => x.valor).sort((a, b) => a - b);
    if (JSON.stringify(ded) !== JSON.stringify(ped)) erro('deduções ' + JSON.stringify(ded) + ', pedidas ' + JSON.stringify(ped));
  },
});
registrarTipo('TRANSFERENCIA', {
  peso: () => 9,
  propor: (c) => {
    const { S, rnd, D, P } = c;
    const origem = sorteio(rnd, P);
    const ids = animaisPara(S, rnd, D, 3, (id, p) => p.fim && p.pasto === origem);
    if (!ids.length) return null;
    const data = rnd() < 0.4 ? dataPara(S, rnd, ids) : D;
    return { tipo: 'TRANSFERENCIA', data, origem, destino: rnd() < 0.92 ? sorteio(rnd, P.filter((p) => p !== origem)) : origem, ids };
  },
  montar: (sis, s) => ({ tipo: s.tipo, campos: { event_date: s.data, pasto_origem_id: s.origem, pasto_destino_id: s.destino }, animais: linhasDosIds(s) }),
  animais: (s) => s.ids,
  mutarAnimais: mutarIds,
  mutarValores: (c) => { if (c.s.destino) c.s.destino = sorteio(c.rnd, c.P); },
  mutarOutro: (c) => { c.s.origem = c.rnd() < 0.2 ? null : sorteio(c.rnd, c.P); },
  doGravado: (c) => ({ tipo: 'TRANSFERENCIA', data: c.data, origem: c.ls[0].pasto_origem_id || null, destino: c.ls[0].pasto_destino_id || null, ids: c.ids }),
  efeito: (c) => {
    const { d, S, erro, linhaDe, pre, ehUltima } = c;
    (d.animais || []).forEach((x) => {
      const l = linhaDe(x.animal_id);
      if (!l || l.efeito_inventario !== 0 || (!pre && (l.pasto_origem_id !== d.campos.pasto_origem_id || l.pasto_destino_id !== d.campos.pasto_destino_id))) { erro('linha da transferência errada: ' + JSON.stringify(l)); return; }
      if (!pre && ehUltima(x.animal_id) && S.animais.get(x.animal_id).pasto_atual_id !== d.campos.pasto_destino_id) erro('transferido e o pasto atual é ' + S.animais.get(x.animal_id).pasto_atual_id);
    });
  },
});
registrarTipo('MORTE', {
  peso: () => 5,
  propor: (c) => proporSaida(c, 'MORTE'),
  montar: montarBaixa,
  animais: (s) => s.ids,
  mutarAnimais: mutarIds,
  mutarValores: mutarValorDaBaixa,
  doGravado: (c) => ({ tipo: 'MORTE', data: c.data, ids: c.ids }),
  efeito: efeitoBaixa,
});
registrarTipo('DESCARTE', {
  peso: () => 3,
  propor: (c) => proporSaida(c, 'DESCARTE'),
  montar: montarBaixa,
  animais: (s) => s.ids,
  mutarAnimais: mutarIds,
  mutarValores: mutarValorDaBaixa,
  efeito: efeitoBaixa,
});
registrarTipo('NASCIMENTO', {
  peso: () => 9,
  dataAntiga: true,
  propor: (c) => {
    const { S, rnd, D, P } = c;
    const maes = animaisPara(S, rnd, D, 1, (id, p) => p.dia && fem(S, id));
    if (!maes.length) return null;
    const data = rnd() < 0.5 ? dataPara(S, rnd, maes, { antiga: true }) : D;
    const crias = [{ situacao: rnd() < 0.85 ? 'VIVO' : 'NATIMORTO', sexo: rnd() < 0.5 ? 'F' : 'M', brinco: brinco(rnd, S), peso: rnd() < 0.3 ? 30 : null }];
    if (rnd() < 0.3) crias.push(rnd() < 0.5 ? { situacao: 'NATIMORTO' } : { situacao: 'VIVO', sexo: 'M', brinco: brinco(rnd, S) });
    const machos = MOVEIS(S).filter((id) => !fem(S, id)).concat(EXTERNOS(S));
    const spec = { tipo: 'NASCIMENTO', data, mae: maes[0], crias, pai: rnd() < 0.4 ? sorteio(rnd, rnd() < 0.85 ? machos : MOVEIS(S)) : null, pasto: rnd() < 0.3 ? sorteio(rnd, P) : null };
    if (rnd() < 0.2) spec.tipoParto = sorteio(rnd, ['NORMAL', 'ASSISTIDO', 'DISTOCICO']);
    return spec;
  },
  montar: (sis, s) => {
    const campos = { event_date: s.data };
    if (s.pasto) campos.pasto_destino_id = s.pasto;
    if (s.pai) { campos.pai_id = s.pai; campos.pai_confianca = 'ESTIMADA'; }
    if (s.tipoParto) campos.tipo_parto = s.tipoParto;
    else if (s.crias.length > 1) campos.tipo_parto = 'ASSISTIDO';
    return {
      tipo: s.tipo, campos, animais: [{ animal_id: s.mae }],
      crias: s.crias.map((c) => (c.situacao === 'VIVO' ? Object.assign({ situacao_nascimento: 'VIVO', sexo: c.sexo }, c.brinco ? { brinco: c.brinco } : {}, c.id ? { animal_id: c.id } : {}, c.peso ? { peso: c.peso, metodo_pesagem: 'BALANCA' } : {}) : { situacao_nascimento: 'NATIMORTO' })),
    };
  },
  animais: (s) => [s.mae],
  // A cria que vira natimorta, ou uma cria a mais (até 4).
  mutarAnimais: (c) => {
    const { s, S, rnd } = c;
    const vivas = s.crias.filter((x) => x.situacao === 'VIVO');
    if (vivas.length && rnd() < 0.5) sorteio(rnd, vivas).situacao = 'NATIMORTO';
    else if (s.crias.length < 4) s.crias.push({ situacao: 'VIVO', sexo: rnd() < 0.5 ? 'F' : 'M', brinco: brinco(rnd, S) });
  },
  mutarValores: (c) => { c.s.pai = c.rnd() < 0.5 ? null : sorteio(c.rnd, MOVEIS(c.S).concat(EXTERNOS(c.S))); },
  criados: (spec, proximo) => (spec.crias || []).forEach((x) => { if (x.situacao !== 'VIVO') delete x.id; else if (!x.id) x.id = proximo(); }),
  doGravado: (c, e) => {
    const { S, ls, brincoDe, data } = c;
    const mae = (ls.find((l) => l.papel === 'MATRIZ') || {}).animal_id;
    if (!mae) return null;
    const rep = S.t.REPRODUCAO.find((x) => x.event_id === e.event_id && x.tipo_evento === 'PARTO') || {};
    const crias = ls.filter((l) => l.papel === 'CRIA').map((l) => ({ situacao: 'VIVO', sexo: (S.animais.get(l.animal_id) || {}).sexo, brinco: brincoDe(l.animal_id), id: l.animal_id }));
    for (let i = 0; i < (rep.qtd_natimortos || 0); i++) crias.push({ situacao: 'NATIMORTO' });
    if (!crias.length) return null;
    return { tipo: 'NASCIMENTO', data, mae, crias, pai: rep.touro_id || null, pasto: (ls.find((l) => l.papel === 'CRIA') || {}).pasto_destino_id || null };
  },
  efeito: (c) => {
    const { d, S, E, eid, erro, lsE, linhaDe, efeitoEsperado, pre } = c;
    const mae = d.animais[0].animal_id;
    const lm = linhaDe(mae);
    if (!lm || lm.papel !== 'MATRIZ' || lm.efeito_inventario !== 0) erro('linha da matriz ' + JSON.stringify(lm));
    const vivas = (d.crias || []).filter((x) => x.situacao_nascimento === 'VIVO');
    const crias = lsE.filter((l) => l.papel === 'CRIA');
    if (crias.length !== vivas.length || crias.some((l) => l.efeito_inventario !== efeitoEsperado(1))) erro(crias.length + ' crias para ' + vivas.length + ' vivas');
    crias.forEach((l) => {
      const a = S.animais.get(l.animal_id);
      if (a.mae_id !== mae || a.data_nascimento !== E.event_date || a.origem !== 'NASCIDO') erro(a.codigo_interno + ': mãe ' + a.mae_id + ', nascimento ' + a.data_nascimento + ', origem ' + a.origem);
      if (!pre && !S.linhasDe(l.animal_id).some((x) => x.ev !== eid) && a.situacao_cadastral !== 'ATIVO') erro('cria ' + a.codigo_interno + ' nasceu e está ' + a.situacao_cadastral);
      if (pre && !S.linhasDe(l.animal_id).some((x) => !DE_FATO(x)) && ['HISTORICO', 'VENDIDO', 'MORTO'].indexOf(a.situacao_cadastral) < 0) erro('cria do parto antigo ' + a.codigo_interno + ' está ' + a.situacao_cadastral);
    });
    const rep = S.t.REPRODUCAO.filter((x) => x.event_id === eid && x.tipo_evento === 'PARTO');
    const nati = (d.crias || []).length - vivas.length;
    if (rep.length !== 1 || rep[0].animal_id !== mae || rep[0].qtd_nascidos_vivos !== vivas.length || rep[0].qtd_natimortos !== nati || (rep[0].touro_id || null) !== (d.campos.pai_id || null)) erro('PARTO ' + JSON.stringify(rep.map((x) => [x.qtd_nascidos_vivos, x.qtd_natimortos, x.touro_id])));
  },
});
registrarTipo('IDENTIFICACAO', {
  peso: () => 6,
  propor: (c) => {
    const { S, rnd, D } = c;
    const sub = sorteio(rnd, ['PRIMEIRA_IDENTIFICACAO', 'SUBSTITUICAO', 'SUBSTITUICAO', 'REMOCAO']);
    // A primeira identificação procura, quase sempre, animais ainda sem brinco (a válida); às vezes qualquer um (a recusa).
    const semBrinco = sub === 'PRIMEIRA_IDENTIFICACAO' && rnd() < 0.7;
    const ids = animaisPara(S, rnd, D, 2, (id, p) => p.dia && (!semBrinco || !(S.animais.get(id) || {}).brinco));
    if (!ids.length) return null;
    const data = rnd() < 0.4 ? dataPara(S, rnd, ids) : D;
    const spec = { tipo: 'IDENTIFICACAO', sub, data, tipoIdent: rnd() < 0.9 ? 'BRINCO' : sorteio(rnd, ['RFID', 'TATUAGEM', 'BRINCO_ORIGEM']), itens: ids.map((id) => ({ id, codigo: brinco(rnd, S) || String(80 + Math.floor(rnd() * 20)) })) };
    if (rnd() < 0.3) spec.motivoIdent = sorteio(rnd, ['DANIFICADO', 'RENUMERACAO']);
    return spec;
  },
  montar: (sis, s) => ({
    tipo: s.tipo, subtipo: s.sub, campos: { event_date: s.data, tipo_identificacao: s.tipoIdent || 'BRINCO' },
    animais: s.itens.map((x) => { const it = { animal_id: x.id }; if (s.sub !== 'REMOCAO') it.codigo = x.codigo; if (s.sub !== 'PRIMEIRA_IDENTIFICACAO') it.motivo = s.motivoIdent || 'PERDA'; return it; }),
  }),
  animais: (s) => s.itens.map((i) => i.id),
  mutarValores: (c) => c.s.itens.forEach((i) => { i.codigo = brinco(c.rnd, c.S) || '77'; }),
  mutarOutro: (c) => { c.s.sub = sorteio(c.rnd, ['PRIMEIRA_IDENTIFICACAO', 'SUBSTITUICAO', 'REMOCAO'].filter((v) => v !== c.s.sub)); },
  doGravado: (c, e) => {
    if (!c.idents.length) return null;
    return { tipo: 'IDENTIFICACAO', sub: e.event_subtype, data: c.data, tipoIdent: c.idents[0].tipo, itens: c.idents.map((y) => ({ id: y.animal_id, codigo: y.codigo })) };
  },
  efeito: (c) => {
    const { d, S, eid, erro } = c;
    const ids = S.t.IDENTIFICACOES.filter((x) => x.event_id === eid);
    if (ids.length !== d.animais.length) erro(ids.length + ' identificações para ' + d.animais.length + ' animais');
    d.animais.forEach((x) => {
      const linha = ids.find((y) => y.animal_id === x.animal_id);
      if (!linha) { erro('sem identificação do animal'); return; }
      if (d.subtipo !== 'REMOCAO' && linha.codigo !== x.codigo) erro('código gravado ' + linha.codigo + ', pedido ' + x.codigo);
      if (d.campos.tipo_identificacao !== 'BRINCO') return;
      const todas = S.t.IDENTIFICACOES.filter((y) => y.animal_id === x.animal_id && y.tipo === 'BRINCO' && S.vig.get(y.event_id)).map((y) => ({ y, data: y.data_inicio, raiz: S.raiz(S.ev.get(y.event_id)), seq: S.ev.get(y.event_id).event_seq }));
      const u = ultimo(todas);
      const corrigido = S.t.AJUSTES.some((z) => z.animal_id === x.animal_id && z.tipo_ajuste === 'IDENTIFICACAO_INCORRETA' && S.vig.get(z.event_id));
      const a = S.animais.get(x.animal_id);
      if (u && u.y.event_id === eid && !corrigido && a.situacao_cadastral !== 'ANULADO') {
        const esperado = d.subtipo === 'REMOCAO' ? null : x.codigo;
        if (norm(a.brinco) !== norm(esperado)) erro(a.codigo_interno + ': brinco ' + a.brinco + ', esperado ' + esperado);
      }
    });
  },
});
registrarTipo('MARCACAO', {
  peso: () => 4,
  propor: (c) => {
    const { S, rnd, D } = c;
    const ids = animaisPara(S, rnd, D, 2, (id, p) => p.dia);
    if (!ids.length) return null;
    const sub = sorteio(rnd, ['DESCARTE', 'NAO_LOCALIZADO']);
    const marcado = (S.animais.get(ids[0]) || {})[sub === 'DESCARTE' ? 'marcado_descarte' : 'nao_localizado'] === true;
    const acao = rnd() < 0.8 ? (marcado ? 'DESMARCAR' : 'MARCAR') : (marcado ? 'MARCAR' : 'DESMARCAR');
    return { tipo: 'MARCACAO', sub, acao, data: rnd() < 0.4 ? dataPara(S, rnd, ids) : D, ids, motivo: sub === 'DESCARTE' && acao === 'MARCAR' && rnd() < 0.5 ? 'IDADE' : null };
  },
  montar: (sis, s) => {
    const campos = { event_date: s.data, acao: s.acao };
    if (s.motivo) campos.motivo_descarte = s.motivo;
    return { tipo: s.tipo, subtipo: s.sub, campos, animais: linhasDosIds(s) };
  },
  animais: (s) => s.ids,
  mutarAnimais: mutarIds,
  mutarValores: (c) => { if (c.s.acao) c.s.acao = c.s.acao === 'MARCAR' ? 'DESMARCAR' : 'MARCAR'; },
  mutarOutro: (c) => { c.s.sub = c.s.sub === 'DESCARTE' ? 'NAO_LOCALIZADO' : 'DESCARTE'; c.s.motivo = null; },
  efeito: (c) => {
    const { d, S, eid, erro } = c;
    d.animais.forEach((x) => {
      const ms = S.linhasDe(x.animal_id).filter((l) => l.tipo === 'MARCACAO' && l.sub === d.subtipo);
      const u = ultimo(ms);
      const a = S.animais.get(x.animal_id);
      const campo = d.subtipo === 'DESCARTE' ? 'marcado_descarte' : 'nao_localizado';
      if (u && u.ev === eid && a[campo] !== (d.campos.acao === 'MARCAR')) erro(a.codigo_interno + ': ' + campo + ' = ' + a[campo] + ' depois de ' + d.campos.acao);
    });
  },
});
registrarTipo('CORRECAO_CADASTRO', {
  peso: () => 4,
  propor: (c) => {
    const { sis, S, rnd, D } = c;
    // Às vezes dois animais, ou dois campos do mesmo animal, no mesmo lançamento.
    const ids = animaisPara(S, rnd, D, rnd() < 0.25 ? 2 : 1, () => true);
    if (!ids.length) return null;
    const itens = ids.map((id) => correcaoAleatoria(sis, S, rnd, id));
    if (rnd() < 0.2) itens.push(correcaoAleatoria(sis, S, rnd, ids[0]));
    return { tipo: 'CORRECAO_CADASTRO', data: rnd() < 0.5 ? dataPara(S, rnd, ids) : D, itens };
  },
  montar: (sis, s) => {
    const animais = [];
    s.itens.forEach((x) => {
      animais.push({ animal_id: x.id, campo: x.campo, valor_novo: x.valor });
      Object.keys(x.junto || {}).forEach((k) => animais.push({ animal_id: x.id, campo: k, valor_novo: x.junto[k] }));
    });
    return { tipo: 'AJUSTE_INVENTARIO', subtipo: 'CORRECAO_CADASTRO', campos: { event_date: s.data, justificativa: 'Conferido na ficha' }, animais };
  },
  animais: (s) => s.itens.map((i) => i.id),
  mutarValores: (c) => { c.s.itens = [correcaoAleatoria(c.sis, c.S, c.rnd, c.s.itens[0].id)]; },
  efeito: (c) => conferirCorrecoes(c.S, c.eid, c.erro),
});
registrarTipo('IDENTIFICACAO_INCORRETA', Object.assign({
  peso: () => 2,
  propor: (c) => {
    const { S, rnd, D } = c;
    const ids = animaisPara(S, rnd, D, 1, (id, p) => p.dia);
    if (!ids.length) return null;
    const um = (id) => ({ id, brinco: brinco(rnd, S) || '99' });
    return Object.assign({ tipo: 'IDENTIFICACAO_INCORRETA', data: rnd() < 0.5 ? dataPara(S, rnd, ids) : D }, um(ids[0]), maisAjustes(S, rnd, D, ids[0], (id, p) => p.dia, um));
  },
  montar: (sis, s) => ({ tipo: 'AJUSTE_INVENTARIO', subtipo: 'IDENTIFICACAO_INCORRETA', campos: { event_date: s.data, justificativa: 'Brinco digitado errado' }, animais: itensAjuste(s, (x) => ({ animal_id: x.id, brinco: x.brinco })) }),
  animais: animaisDoAjuste,
  mutarValores: (c) => { c.s.brinco = brinco(c.rnd, c.S) || '98'; },
  efeito: (c) => {
    const { d, S, E, eid, erro } = c;
    d.animais.forEach((x) => {
      const a = S.animais.get(x.animal_id);
      // O número corrigido é o que estava em uso na posição do lançamento (o substituto no lugar do original).
      const aj = S.t.AJUSTES.find((z) => z.event_id === eid && z.animal_id === x.animal_id && z.tipo_ajuste === 'IDENTIFICACAO_INCORRETA');
      const naPosicao = codigoNaPosicao(S, x.animal_id, { data: E.event_date, raiz: S.raiz(E), seq: E.event_seq }, eid);
      if (!aj || norm(aj.valor_anterior) !== norm(naPosicao)) erro(a.codigo_interno + ': corrigiu o brinco ' + (aj && aj.valor_anterior) + ', mas na posição do lançamento o brinco em uso era ' + naPosicao);
      const depois = S.t.IDENTIFICACOES.some((y) => y.animal_id === x.animal_id && y.tipo === 'BRINCO' && S.vig.get(y.event_id) && y.event_id !== eid && (y.data_inicio > E.event_date || (y.data_inicio === E.event_date && (S.raiz(S.ev.get(y.event_id)) > S.raiz(E) || (S.raiz(S.ev.get(y.event_id)) === S.raiz(E) && S.ev.get(y.event_id).event_seq > E.event_seq)))));
      const outra = S.t.AJUSTES.some((z) => z.animal_id === x.animal_id && z.tipo_ajuste === 'IDENTIFICACAO_INCORRETA' && S.vig.get(z.event_id) && z.event_id !== eid);
      if (!depois && !outra && a.situacao_cadastral !== 'ANULADO' && norm(a.brinco) !== norm(x.brinco)) erro(a.codigo_interno + ': brinco ' + a.brinco + ', corrigido para ' + x.brinco);
    });
  },
}, ESCOPO_AJUSTE));
registrarTipo('CORRECAO_LOCALIZACAO', Object.assign({
  peso: () => 3,
  propor: (c) => {
    const { S, rnd, D, P } = c;
    const ids = animaisPara(S, rnd, D, 1, (id, p) => p.fim);
    if (!ids.length) return null;
    const data = rnd() < 0.4 ? dataPara(S, rnd, ids) : D;
    const um = (id) => { const onde = presenca(S, id, data).pasto; return { id, destino: rnd() < 0.9 ? sorteio(rnd, P.filter((p) => p !== onde)) : onde, origem: rnd() < 0.2 ? sorteio(rnd, P) : null }; };
    return Object.assign({ tipo: 'CORRECAO_LOCALIZACAO', data }, um(ids[0]), maisAjustes(S, rnd, D, ids[0], (id, p) => p.fim, um));
  },
  montar: (sis, s) => ({ tipo: 'AJUSTE_INVENTARIO', subtipo: 'CORRECAO_LOCALIZACAO', campos: { event_date: s.data, justificativa: 'Achado em outro pasto' }, animais: itensAjuste(s, (x) => Object.assign({ animal_id: x.id, pasto_destino_id: x.destino }, x.origem ? { pasto_origem_id: x.origem } : {})) }),
  animais: animaisDoAjuste,
  mutarValores: (c) => { if (c.s.destino) c.s.destino = sorteio(c.rnd, c.P); },
  efeito: (c) => {
    const { d, S, erro, linhaDe, ehUltima } = c;
    d.animais.forEach((x) => {
      const l = linhaDe(x.animal_id);
      if (!l || l.pasto_destino_id !== x.pasto_destino_id) { erro('linha da correção de localização ' + JSON.stringify(l)); return; }
      if (ehUltima(x.animal_id) && S.animais.get(x.animal_id).pasto_atual_id !== x.pasto_destino_id) erro('pasto atual ' + S.animais.get(x.animal_id).pasto_atual_id + ' depois da correção para ' + x.pasto_destino_id);
    });
  },
}, ESCOPO_AJUSTE));
registrarTipo('RECLASSIFICACAO', Object.assign({
  peso: () => 3,
  propor: (c) => {
    const { S, rnd, D } = c;
    const ids = animaisPara(S, rnd, D, 1, (id, p) => p.dia);
    if (!ids.length) return null;
    const um = (id) => {
      const sexo = (S.animais.get(id) || {}).sexo;
      const cats = CATEGORIAS_DE(S).filter((x) => rnd() < 0.85 ? x.sexo === sexo || x.sexo === 'AMBOS' : true);
      return { id, cat: rnd() < 0.2 ? null : (sorteio(rnd, cats) || {}).id || null };
    };
    return Object.assign({ tipo: 'RECLASSIFICACAO', data: rnd() < 0.4 ? dataPara(S, rnd, ids) : D }, um(ids[0]), maisAjustes(S, rnd, D, ids[0], (id, p) => p.dia, um));
  },
  montar: (sis, s) => ({ tipo: 'AJUSTE_INVENTARIO', subtipo: 'RECLASSIFICACAO', campos: { event_date: s.data, justificativa: 'Categoria conferida no curral' }, animais: itensAjuste(s, (x) => ({ animal_id: x.id, categoria_manual_id: x.cat })) }),
  animais: animaisDoAjuste,
  mutarValores: (c) => { c.s.cat = c.rnd() < 0.3 ? null : sorteio(c.rnd, CATEGORIAS_DE(c.S)).id; },
  efeito: (c) => {
    const { d, S, eid, erro } = c;
    d.animais.forEach((x) => {
      const rs = S.t.AJUSTES.filter((z) => z.animal_id === x.animal_id && z.tipo_ajuste === 'RECLASSIFICACAO' && S.vig.get(z.event_id)).map((z) => ({ z, data: S.ev.get(z.event_id).event_date, raiz: S.raiz(S.ev.get(z.event_id)), seq: S.ev.get(z.event_id).event_seq }));
      const u = ultimo(rs);
      const a = S.animais.get(x.animal_id);
      if (u && u.z.event_id === eid && (norm(a.categoria_manual_id) !== norm(x.categoria_manual_id) || a.categoria_modo !== (x.categoria_manual_id ? 'MANUAL' : 'AUTO'))) erro(a.codigo_interno + ': categoria ' + a.categoria_modo + ' ' + a.categoria_manual_id + ', pedida ' + x.categoria_manual_id);
    });
  },
}, ESCOPO_AJUSTE));
registrarTipo('DIVERGENCIA_CONTAGEM', {
  peso: () => 3,
  propor: (c) => proporSaida(c, 'DIVERGENCIA_CONTAGEM'),
  montar: (sis, s) => ({ tipo: 'AJUSTE_INVENTARIO', subtipo: 'DIVERGENCIA_CONTAGEM', campos: { event_date: s.data, justificativa: 'Faltou na contagem do curral' }, animais: linhasDosIds(s) }),
  animais: (s) => s.ids,
  mutarAnimais: mutarIds,
  efeito: efeitoBaixa,
});
/** Passada 4: outros itens no mesmo ajuste (outro animal, às vezes o mesmo com outro valor); {} quando não. */
function maisAjustes(S, rnd, D, primeiro, filtro, um) {
  if (rnd() >= 0.25) return {};
  const outros = animaisPara(S, rnd, D, 2, filtro).filter((id) => id !== primeiro);
  const ids = rnd() < 0.15 ? [primeiro] : outros;
  return ids.length ? { mais: ids.map(um) } : {};
}
/** Uma correção de cadastro escolhida para provocar: sexo de mãe ou touro, nascimento depois do filho ou na véspera do primeiro registro, mãe macho, ciclo. */
function correcaoAleatoria(sis, S, rnd, id) {
  const c = correcaoSo(sis, S, rnd, id);
  // A confiança vai junto com a data, a mãe e o pai (o formulário pede as duas); às vezes falta, de propósito.
  const conf = { data_nascimento: 'data_nascimento_confianca', data_entrada: 'data_entrada_confianca', mae_id: 'mae_confianca', pai_id: 'pai_confianca' }[c.campo];
  if (conf && c.valor && rnd() < 0.9) c.junto = { [conf]: c.campo === 'mae_id' || c.campo === 'pai_id' ? 'CONFIRMADA' : 'ESTIMADA' };
  if (c.campo === 'castrado' && c.valor === 'S' && rnd() < 0.9) c.junto = { reprodutor: 'N' };
  return c;
}
function correcaoSo(sis, S, rnd, id) {
  const a = S.animais.get(id) || {};
  const campo = pesado(rnd, [['sexo', 3], ['data_nascimento', 4], ['mae_id', 3], ['pai_id', 2], ['data_entrada', 2], ['castrado', 1], ['origem', 1], ['data_nascimento_confianca', 0.5]]);
  const todos = MOVEIS(S);
  if (campo === 'sexo') return { id, campo, valor: a.sexo === 'M' ? 'F' : 'M' };
  if (campo === 'data_nascimento') {
    const filhos = todos.filter((x) => (S.animais.get(x).mae_id === id || S.animais.get(x).pai_id === id) && S.animais.get(x).data_nascimento).map((x) => S.animais.get(x).data_nascimento);
    const ls = S.linhasDe(id);
    const op = [somaDias(D0, -400 - Math.floor(rnd() * 2000)), '', somaDias(HOJE, 1)].concat(filhos.map((f) => somaDias(f, rnd() < 0.5 ? 0 : 1)), ls.length ? [ls[0].data, somaDias(ls[0].data, 1)] : []);
    return { id, campo, valor: sorteio(rnd, op) };
  }
  if (campo === 'mae_id' || campo === 'pai_id') {
    const filhos = todos.filter((x) => S.animais.get(x).mae_id === id || S.animais.get(x).pai_id === id);
    const op = todos.filter((x) => x !== id).concat(filhos, [id, ''], EXTERNOS(S));
    return { id, campo, valor: sorteio(rnd, op) || '' };
  }
  if (campo === 'data_entrada') return { id, campo, valor: sorteio(rnd, [somaDias(D0, -1 - Math.floor(rnd() * 900)), a.data_nascimento ? somaDias(a.data_nascimento, -1) : '', somaDias(D0, 5), ''].filter((x) => x !== undefined)) };
  if (campo === 'castrado') return { id, campo, valor: a.castrado ? 'N' : 'S' };
  if (campo === 'origem') return { id, campo, valor: sorteio(rnd, ['NASCIDO', 'COMPRADO', 'DESCONHECIDA']) };
  return { id, campo, valor: sorteio(rnd, ['CONFIRMADA', 'ESTIMADA', 'DESCONHECIDA']) };
}
/**
 * Muda a especificação de um lançamento gravado para a correção: a data, os animais, os valores, o pasto do lançamento,
 * o parceiro do negócio, a propriedade ou outra coisa do tipo (o que cada uma muda é da entrada do registro).
 */
function mutar(sis, S, rnd, spec) {
  const s = js(spec);
  const T = tipoDoRegistro(s.tipo);
  const P = PASTOS_DE(S);
  const c = { sis, S, rnd, s, P };
  const x = rnd();
  const ids = T.animais(s);
  if (x < 0.3 && T.mudaData) s.data = dataPara(S, rnd, ids, { antiga: !!T.dataAntiga });
  else if (x < 0.5) { if (T.mutarAnimais) T.mutarAnimais(c); }
  else if (x < 0.7) { if (T.mutarValores) T.mutarValores(c); }
  else if (x < 0.8 && s.pasto) s.pasto = sorteio(rnd, P);
  else if (x < 0.93) {
    // Passada 4: o que a correção ainda não mudava: o parceiro do negócio, a propriedade do lançamento e o que é de cada
    // tipo (o subtipo da identificação e da marcação, a origem da venda e da transferência, os outros itens dos ajustes).
    const y = rnd();
    if (s.neg && y < 0.35 && S.t.PARCEIROS.length) s.parceiro = sorteio(rnd, S.t.PARCEIROS).partner_id;
    else if (y < 0.5 && S.t.PROPRIEDADES.length) s.prop = propriedadeDoNegocioSpec(S, s, sorteio(rnd, S.t.PROPRIEDADES).property_id);
    else if (T.mutarOutro) T.mutarOutro(c);
  }
  // Revisão da Fase 5, rodada 1 (seção 83.1): a propriedade escolhida da compra e da venda acompanha o pasto mudado.
  if (s.prop) s.prop = propriedadeDoNegocioSpec(S, s, s.prop);
  return s;
}
/** Passada 4: a correção composta (data, animais e valores mudados juntos), além da de uma mudança só. */
function mutarVarias(sis, S, rnd, spec) {
  let s = mutar(sis, S, rnd, spec);
  if (rnd() < 0.35) { s = mutar(sis, S, rnd, s); if (rnd() < 0.4) s = mutar(sis, S, rnd, s); }
  return s;
}

// ------------------------------------------------------------------ registro dos tipos de importação ----
// --- PESAGEM (Fase 3, E3.1): individual, coletiva e por lote; o peso perto do último conhecido (e às vezes longe, que
// pede o aceite de PESO_IMPLAUSIVEL), às vezes fora da faixa ou com as cabeças do lote erradas (recusas).
function pesoPara(S, rnd, id, data) {
  if (rnd() < 0.04) return sorteio(rnd, [0, 2000.5, 300.25]);
  const ps = S.t.PESAGENS.filter((p) => p.animal_id === id && S.vig.get(p.event_id) && p.data_pesagem <= data).sort((a, b) => cmp(a.data_pesagem, b.data_pesagem));
  const base = ps.length ? ps[ps.length - 1].peso_kg : 250 + Math.floor(rnd() * 150);
  if (rnd() < 0.1) return Math.round((60 + rnd() * 600) * 10) / 10;
  return Math.max(0.1, Math.round((base + (rnd() - 0.3) * 20) * 10) / 10);
}
function itensPesagem(S, rnd, ids, data) { return ids.map((id) => ({ id, peso: pesoPara(S, rnd, id, data) })); }
registrarTipo('PESAGEM', {
  peso: () => 6,
  propor: (c) => {
    const { S, rnd, D } = c;
    const ids = animaisPara(S, rnd, D, 4, (id, p) => p.dia);
    if (!ids.length) return null;
    const data = rnd() < 0.4 ? dataPara(S, rnd, ids) : D;
    const spec = { tipo: 'PESAGEM', data, momento: sorteio(rnd, ['ROTINA', 'ROTINA', 'ENTRADA', 'DESMAMA', 'VENDA']), metodo: sorteio(rnd, ['BALANCA', 'BALANCA', 'FITA', 'ESTIMATIVA_VISUAL']), jejum: rnd() < 0.2, itens: itensPesagem(S, rnd, ids, data), lote: null };
    if (rnd() < 0.15) spec.lote = { total: Math.round(ids.length * (200 + rnd() * 250) * 10) / 10, qtd: rnd() < 0.9 ? ids.length : ids.length + 1 };
    return spec;
  },
  montar: (sis, s) => {
    const campos = { event_date: s.data, tipo_pesagem: s.momento, metodo_pesagem: s.metodo };
    if (s.jejum) campos.jejum = true;
    if (s.lote) { campos.peso_total_lote_kg = s.lote.total; campos.qtd_cabecas_lote = s.lote.qtd; }
    return { tipo: 'PESAGEM', campos, animais: s.itens.map((x) => (s.lote ? { animal_id: x.id } : { animal_id: x.id, peso: x.peso })) };
  },
  animais: (s) => s.itens.map((x) => x.id),
  // Tira um animal (com mais de um) ou põe outro presente no dia.
  mutarAnimais: (c) => {
    const { s, S, rnd } = c;
    if (s.itens.length > 1 && rnd() < 0.5) s.itens.splice(Math.floor(rnd() * s.itens.length), 1);
    else { const mais = MOVEIS(S).filter((id) => !s.itens.some((x) => x.id === id) && presenca(S, id, s.data).dia); if (mais.length) s.itens.push({ id: sorteio(rnd, mais), peso: 300 }); }
    if (s.lote) s.lote.qtd = s.itens.length;
  },
  mutarValores: (c) => {
    const { s, S, rnd } = c;
    if (s.lote) s.lote.total = Math.round(s.itens.length * (200 + rnd() * 250) * 10) / 10;
    else s.itens.forEach((x) => { x.peso = pesoPara(S, rnd, x.id, s.data); });
  },
  mutarOutro: (c) => {
    const { s, rnd } = c;
    const r = rnd();
    if (r < 0.4) s.lote = s.lote ? null : { total: Math.round(s.itens.length * 300 * 10) / 10, qtd: s.itens.length };
    else if (r < 0.7) s.momento = sorteio(rnd, ['ROTINA', 'ENTRADA', 'DESMAMA', 'VENDA'].filter((m) => m !== s.momento));
    else s.jejum = !s.jejum;
    if (!s.lote) s.itens.forEach((x) => { if (typeof x.peso !== 'number') x.peso = 300; });
  },
  doGravado: (c, e) => {
    const rows = c.S.t.PESAGENS.filter((p) => p.event_id === e.event_id);
    if (!rows.length) return null;
    const pj = e.payload_json || {};
    const lote = typeof pj.peso_total_lote_kg === 'number' ? { total: pj.peso_total_lote_kg, qtd: pj.qtd_cabecas_lote } : null;
    return { tipo: 'PESAGEM', data: c.data, momento: rows[0].tipo, metodo: lote ? 'BALANCA' : rows[0].metodo, jejum: pj.jejum === true, lote, itens: rows.map((r) => ({ id: r.animal_id, peso: r.peso_kg })) };
  },
  efeito: (c) => {
    const { d, S, eid, erro, linhaDe } = c;
    const rows = S.t.PESAGENS.filter((p) => p.event_id === eid);
    if (rows.length !== d.animais.length) erro(rows.length + ' pesagens para ' + d.animais.length + ' animais');
    const lote = typeof d.campos.peso_total_lote_kg === 'number';
    const media = lote ? Math.round(d.campos.peso_total_lote_kg / d.campos.qtd_cabecas_lote * 10) / 10 : null;
    const pj = S.ev.get(eid).payload_json || {};
    if (lote && (pj.peso_total_lote_kg !== d.campos.peso_total_lote_kg || pj.qtd_cabecas_lote !== d.animais.length)) erro('lote no evento ' + JSON.stringify(pj));
    if (!lote && (pj.peso_total_lote_kg !== undefined || pj.qtd_cabecas_lote !== undefined)) erro('chaves de lote numa pesagem individual ' + JSON.stringify(pj));
    if ((pj.jejum === true) !== (d.campos.jejum === true)) erro('jejum gravado ' + pj.jejum + ', pedido ' + d.campos.jejum);
    d.animais.forEach((x) => {
      const r = rows.find((y) => y.animal_id === x.animal_id);
      const kg = lote ? media : x.peso;
      if (!r || r.peso_kg !== kg || r.data_pesagem !== d.campos.event_date || r.tipo !== d.campos.tipo_pesagem || r.metodo !== (lote ? 'MEDIA_LOTE' : d.campos.metodo_pesagem)) erro('pesagem gravada ' + JSON.stringify(r) + ', pedida ' + JSON.stringify([kg, d.campos.event_date, d.campos.tipo_pesagem]));
      const l = linhaDe(x.animal_id);
      if (!l || l.efeito_inventario !== 0 || l.peso !== kg || l.papel !== 'SUJEITO') erro('linha da pesagem ' + JSON.stringify(l));
    });
    // Rodada 2 da revisão da Fase 3 (achados 13 e 21): o GMD da resposta do registro (o que o modo curral mostra) = o do
    // intervalo do modelo que termina nesta pesagem (a última individual do dia contra a individual do dia anterior, com a
    // estimada ou a média do lote no meio fora), ou vazio com o porquê.
    const res = c.resp && c.resp.pesagem;
    if (res && Array.isArray(res.animais)) {
      res.animais.forEach((x) => {
        const r = rows.find((y) => y.animal_id === x.animal_id);
        if (!r) return;
        const v = intervalosModelo(S, x.animal_id).filter((y) => y.b.weight_id === r.weight_id)[0];
        const esperado = v ? v.gmd : null;
        contar('GMD da resposta conferido');
        if ((typeof x.gmd_kg_dia === 'number' ? x.gmd_kg_dia : null) !== esperado) erro('GMD da resposta ' + x.gmd_kg_dia + ', o da ficha pelo modelo ' + esperado);
        if (x.gmd_kg_dia === null && !x.gmd_explicacao) erro('GMD da resposta vazio sem o porquê');
        // Rodada 3 (achados 8 e 25): o intervalo do GMD vai junto (de, peso, ganho e dias do MESMO intervalo do modelo), e o
        // GMD é o ganho ÷ os dias dele — nunca o ganho e os dias contra outra pesagem.
        const iv = x.gmd_intervalo || null;
        const ivModelo = v ? { de: v.a.data_pesagem, peso_de_kg: v.a.peso_kg, ganho_kg: v.ganho, dias: v.nd } : null;
        if (JSON.stringify(iv) !== JSON.stringify(ivModelo)) erro('intervalo do GMD da resposta ' + JSON.stringify(iv) + ', o do modelo ' + JSON.stringify(ivModelo));
        else if (iv && typeof x.gmd_kg_dia === 'number' && Math.abs(x.gmd_kg_dia - iv.ganho_kg / iv.dias) > 0.0006) erro('GMD da resposta ' + x.gmd_kg_dia + ' não é o ganho ÷ os dias do intervalo dele ' + JSON.stringify(iv));
        if (iv && x.anterior && iv.de !== x.anterior.data) contar('GMD da resposta com intervalo antes da pesagem anterior');
      });
    }
  },
});

// --- SANIDADE e ESTOQUE (Fase 3, E3.2 e E3.3) ---
// A aplicação individual e coletiva dos seis subtipos: o produto do cadastro (a vacina e o antibiótico com estoque
// controlado, o vermífugo sem), o produto sem cadastro (nome livre, às vezes com dose) e a doença sem produto; a dose por
// cabeça, por peso (pelo peso atual de cada animal) e só o total do frasco; às vezes a dose de um animal, a quantidade
// informada, a carência, a próxima aplicação, o protocolo da vacina (às vezes noutro procedimento: a recusa), o lote
// vencido (PRODUTO_VENCIDO), o serviço pago no ato em parcelas e o campo obrigatório faltando. A entrada de estoque (por
// embalagens, na unidade ou as duas que não batem; à vista ou em parcelas) e o acerto (contagem, perda, vencimento; o
// produto sem controle de estoque é a recusa).
const PROCEDIMENTO_DO_SUB = { VACINACAO: 'VACINA', VERMIFUGACAO: 'VERMIFUGO', MEDICACAO: 'MEDICAMENTO', TRATAMENTO: 'TRATAMENTO', EXAME: 'EXAME', DOENCA: 'DOENCA' };
const PRODUTO_DO_SUB = { VACINACAO: 'vacina', VERMIFUGACAO: 'vermifugo', MEDICACAO: 'antibiotico', TRATAMENTO: 'antibiotico' };
const CONTA_DA_CATEGORIA = { VACINA: 'VACINAS', VERMIFUGO: 'MEDICAMENTOS', MEDICAMENTO: 'MEDICAMENTOS', SUPLEMENTO: 'ALIMENTACAO', OUTRO: 'TRATAMENTOS' };
/** Centavos de um valor em reais (o arredondamento do sistema: meio para cima, lido com 6 casas). */
const centavosDe = (reais) => Math.round(Number((reais * 100).toFixed(6)));
/** Soma exata de quantidades de até 4 casas. */
const somaQtd = (l) => l.reduce((t, q) => t + Math.round(q * 10000), 0) / 10000;
/** O que é do subtipo: o produto (ou o nome livre), a dose, o motivo e o diagnóstico (a correção que troca o subtipo refaz). */
function preencherSanidade(sis, S, rnd, s) {
  Object.assign(s, { prod: null, nome: null, modo: null, doseRef: null, qtd: null, unidade: null, motivo: null, diag: null });
  s.itens.forEach((x) => { x.dose = null; });
  if (s.sub === 'TRATAMENTO' && rnd() < 0.95) s.motivo = sorteio(rnd, ['Pneumonia', 'Diarreia']);
  if (s.sub === 'MEDICACAO' && rnd() < 0.5) s.motivo = 'Febre';
  if ((s.sub === 'EXAME' || s.sub === 'DOENCA') && rnd() < 0.96) s.diag = s.sub === 'EXAME' ? 'Brucelose' : 'Tristeza parasitária';
  if (s.sub === 'DOENCA') return;
  const k = PRODUTO_DO_SUB[s.sub];
  const x = rnd();
  if (k && x < 0.75) s.prod = sis.produtos[k];
  else if (x < 0.85) s.prod = (sorteio(rnd, S.t.PRODUTOS) || {}).product_id || null;
  else if (s.sub === 'EXAME' || s.sub === 'TRATAMENTO' ? rnd() < 0.5 : rnd() < 0.05) return; // sem produto (obrigatório na vacinação, na vermifugação e na medicação: a recusa)
  else s.nome = sorteio(rnd, ['Tuberculina', 'Anti-inflamatório', 'Iodo 10%']);
  if (s.nome && rnd() < 0.6) return;
  const y = rnd();
  s.modo = y < 0.03 ? null : y < 0.55 ? 'POR_CABECA' : y < 0.8 ? 'POR_PESO' : 'TOTAL';
  if (s.nome && s.modo === 'POR_PESO') s.modo = 'POR_CABECA';
  if (s.modo === 'POR_CABECA') s.doseRef = sorteio(rnd, [1, 2, 5, 3.5]);
  if (s.modo === 'POR_PESO') s.doseRef = sorteio(rnd, [0.02, 0.01, 0.025]);
  if (s.modo === 'TOTAL' || (s.modo && rnd() < 0.15)) s.qtd = sorteio(rnd, [10, 12.5, 50, 0.75]);
  if (s.nome && s.modo && rnd() < 0.9) s.unidade = 'mL';
  if (s.modo && s.modo !== 'TOTAL' && rnd() < 0.15) sorteio(rnd, s.itens).dose = sorteio(rnd, [7.5, 1, 0.5]);
  if (s.modo === 'TOTAL' && rnd() < 0.03) sorteio(rnd, s.itens).dose = 2; // dose de um animal no modo total: a recusa
}
function propostaSanidade(sis, S, rnd, sub, data, ids) {
  const s = { tipo: 'SANIDADE', sub, data, itens: ids.map((id) => ({ id, dose: null, resultado: null })), protocolo: null, carencia: null, proxima: null, lote: null, validade: null, custo: null };
  preencherSanidade(sis, S, rnd, s);
  // Fuzz das Fases 1 a 3: com vários protocolos, quase sempre um do mesmo procedimento (às vezes outro: a recusa).
  if (s.sub === 'VACINACAO' ? rnd() < 0.5 : rnd() < (s.sub === 'VERMIFUGACAO' || s.sub === 'MEDICACAO' ? 0.25 : 0.03)) {
    const mesmos = S.t.PROTOCOLOS_SANITARIOS.filter((p) => p.tipo_procedimento === PROCEDIMENTO_DO_SUB[s.sub]);
    s.protocolo = sorteio(rnd, mesmos.length && rnd() < 0.9 ? mesmos : S.t.PROTOCOLOS_SANITARIOS).protocol_id;
  }
  if (rnd() < 0.4) s.carencia = sorteio(rnd, [0, 30, 45, 120]);
  if (rnd() < 0.25) s.proxima = somaDias(data, sorteio(rnd, [30, 180, 180, 0]));
  if (rnd() < 0.3) { s.lote = 'L' + Math.floor(rnd() * 90 + 10); s.validade = somaDias(data, sorteio(rnd, [365, 30, -10])); }
  if (rnd() < 0.2) s.custo = { valor: sorteio(rnd, [1, 2, 15000, 33333]), vezes: rnd() < 0.3 ? 3 : null };
  if (s.sub === 'EXAME') s.itens.forEach((x) => { if (rnd() < 0.3) x.resultado = 'Negativo'; });
  return s;
}
registrarTipo('SANIDADE', {
  peso: () => 10,
  propor: (c) => {
    const { sis, S, rnd, D } = c;
    const ids = animaisPara(S, rnd, D, rnd() < 0.5 ? 1 : 4, (id, p) => p.dia);
    if (!ids.length) return null;
    const data = rnd() < 0.4 ? dataPara(S, rnd, ids) : D;
    return propostaSanidade(sis, S, rnd, sorteio(rnd, ['VACINACAO', 'VACINACAO', 'VERMIFUGACAO', 'VERMIFUGACAO', 'VERMIFUGACAO', 'MEDICACAO', 'TRATAMENTO', 'EXAME', 'DOENCA']), data, ids);
  },
  montar: (sis, s) => {
    const campos = { event_date: s.data };
    if (s.sub !== 'DOENCA') {
      if (s.prod) campos.produto_id = s.prod;
      else if (s.nome) campos.nome_produto = s.nome;
      if (s.modo) campos.modo_dose = s.modo;
      if (s.doseRef !== null) campos.dose_referencia = s.doseRef;
      if (s.qtd !== null) campos.quantidade_consumida_total = s.qtd;
      if (s.unidade) campos.unidade_dose = s.unidade;
      if (s.protocolo) campos.protocol_id = s.protocolo;
      if (s.carencia !== null) campos.periodo_carencia_dias = s.carencia;
      if (s.proxima) campos.data_proxima_aplicacao = s.proxima;
      if (s.lote) { campos.lote = s.lote; campos.validade = s.validade; }
    }
    if (s.motivo && (s.sub === 'TRATAMENTO' || s.sub === 'MEDICACAO')) campos.motivo = s.motivo;
    if (s.diag && (s.sub === 'EXAME' || s.sub === 'DOENCA')) campos.diagnostico = s.diag;
    // O frasco pago no ato na conta Vacinas (o de 333,33 e o de 99,99 em duas vezes): com o produto do cadastro com custo, a
    // recusa CUSTO_EM_DOBRO (o consumo já é o custo dele); sem produto do cadastro ou sem custo, aceito.
    if (s.custo) { campos.custo_valor = s.custo.valor; campos.custo_conta_id = s.custo.valor === 33333 || (s.custo.valor === 9999 && s.custo.vezes === 2) ? sis.contaVacinas : sis.custeio; if (s.custo.vezes) campos.custo_parcelas_qtd = s.custo.vezes; }
    return {
      tipo: 'SANIDADE', subtipo: s.sub, campos,
      animais: s.itens.map((x) => {
        const it = { animal_id: x.id };
        if (x.dose !== null && s.sub !== 'DOENCA') it.dose = x.dose;
        if (x.resultado && s.sub === 'EXAME') it.resultado_exame = x.resultado;
        return it;
      }),
    };
  },
  animais: (s) => s.itens.map((x) => x.id),
  // Tira um animal (com mais de um) ou põe outro presente no dia.
  mutarAnimais: (c) => {
    const { s, S, rnd } = c;
    if (s.itens.length > 1 && rnd() < 0.5) s.itens.splice(Math.floor(rnd() * s.itens.length), 1);
    else { const mais = MOVEIS(S).filter((id) => !s.itens.some((x) => x.id === id) && presenca(S, id, s.data).dia); if (mais.length) s.itens.push({ id: sorteio(rnd, mais), dose: null, resultado: null }); }
  },
  // A dose, a quantidade do frasco, a carência ou o serviço pago no ato.
  mutarValores: (c) => {
    const { s, rnd } = c;
    const x = rnd();
    if (x < 0.3 && s.modo && s.modo !== 'TOTAL') s.doseRef = sorteio(rnd, s.modo === 'POR_PESO' ? [0.01, 0.03] : [1, 4, 2.5]);
    else if (x < 0.45 && s.modo) s.qtd = s.qtd === null || s.modo === 'TOTAL' ? sorteio(rnd, [8, 20.25]) : null;
    else if (x < 0.7) s.carencia = sorteio(rnd, [null, 0, 21, 60]);
    else s.custo = rnd() < 0.3 ? null : { valor: sorteio(rnd, [1, 9999, 15000]), vezes: rnd() < 0.3 ? 2 : null };
  },
  // O subtipo (refeito o que é dele), o produto, o modo da dose, o protocolo ou a próxima aplicação.
  mutarOutro: (c) => {
    const { sis, S, s, rnd } = c;
    const x = rnd();
    if (x < 0.3) { s.sub = sorteio(rnd, Object.keys(PROCEDIMENTO_DO_SUB).filter((v) => v !== s.sub)); preencherSanidade(sis, S, rnd, s); }
    else if (x < 0.5 && s.sub !== 'DOENCA') { s.prod = sorteio(rnd, S.t.PRODUTOS).product_id; s.nome = null; s.unidade = null; if (!s.modo) { s.modo = 'POR_CABECA'; s.doseRef = 1; } }
    else if (x < 0.7 && s.prod) { s.modo = sorteio(rnd, ['POR_CABECA', 'POR_PESO', 'TOTAL'].filter((m) => m !== s.modo)); s.doseRef = s.modo === 'POR_PESO' ? 0.02 : s.modo === 'POR_CABECA' ? 2 : null; s.qtd = s.modo === 'TOTAL' ? 15 : null; s.itens.forEach((i) => { i.dose = null; }); }
    else if (x < 0.85) s.protocolo = s.protocolo ? null : sorteio(rnd, S.t.PROTOCOLOS_SANITARIOS).protocol_id;
    else s.proxima = s.proxima ? null : somaDias(s.data, 90);
  },
  doGravado: (c, e) => {
    const { S, data } = c;
    const rows = S.t.SANIDADE.filter((r) => r.event_id === e.event_id);
    if (!rows.length) return null;
    const pj = e.payload_json || {};
    const r0 = rows[0];
    const servico = S.t.FINANCEIRO.filter((f) => f.event_id === e.event_id && !f.product_id)[0];
    const parcelas = servico ? S.t.PARCELAS.filter((p) => p.financial_id === servico.financial_id).length : 0;
    const modo = r0.produto_id || r0.nome_produto ? pj.modo_dose || null : null;
    const doseRef = typeof pj.dose_referencia === 'number' ? pj.dose_referencia : null;
    return {
      tipo: 'SANIDADE', sub: e.event_subtype, data, prod: r0.produto_id || null, nome: r0.produto_id ? null : r0.nome_produto || null, modo, doseRef,
      qtd: modo === 'TOTAL' && typeof pj.quantidade_consumida_total === 'number' ? pj.quantidade_consumida_total : null,
      unidade: !r0.produto_id && modo ? rows.map((r) => r.unidade_dose).filter(Boolean)[0] || 'mL' : null,
      motivo: r0.motivo || null, diag: r0.diagnostico || null, protocolo: r0.protocol_id || null,
      carencia: typeof r0.periodo_carencia_dias === 'number' ? r0.periodo_carencia_dias : null, proxima: r0.data_proxima_aplicacao || null,
      lote: r0.lote || null, validade: r0.lote ? r0.validade || null : null,
      custo: servico ? { valor: servico.valor, vezes: parcelas > 1 ? parcelas : null } : null,
      itens: rows.map((r) => ({ id: r.animal_id, dose: modo === 'POR_CABECA' && typeof r.dose === 'number' && r.dose !== doseRef ? r.dose : null, resultado: r.resultado_exame || null })),
    };
  },
  efeito: (c) => {
    const { d, S, E, eid, erro, linhaDe } = c;
    const cp = d.campos;
    const rows = S.t.SANIDADE.filter((r) => r.event_id === eid);
    if (rows.length !== d.animais.length) erro(rows.length + ' registros de sanidade para ' + d.animais.length + ' animais');
    const prod = cp.produto_id ? S.t.PRODUTOS.find((p) => p.product_id === cp.produto_id) : null;
    const prot = cp.protocol_id ? S.t.PROTOCOLOS_SANITARIOS.find((p) => p.protocol_id === cp.protocol_id) : null;
    // Rodada 3 da revisão da Fase 3 (achado 1): sem os dias informados, a carência padrão do produto do cadastro (05, seção
    // 4.8), como o formulário propõe; o 0 informado é "sem carência".
    // Revisão final da Fase 3 (achados 2 e 17): na correção com o mesmo produto, as cópias do cadastro feitas no lançamento
    // (a carência proposta, o nome e o fabricante) são as do original, não as do cadastro de agora.
    const orig = prod ? sanidadeCongelada(c, prod.product_id) : null;
    if (orig) contar('correção da aplicação com as cópias congeladas do produto');
    // Rodada 2 da segunda convergência (achado 10): a carência e o fabricante do original só valem como cópia quando o original
    // os copiou do produto (as marcas `carencia_informada` false e `fabricante_informado` ausente); os digitados não têm cópia.
    const pjOrig = (originalDaCorrecao(c) || {}).payload_json || {};
    const carCopiada = orig && pjOrig.carencia_informada === false;
    const diasCar = typeof cp.periodo_carencia_dias === 'number' ? cp.periodo_carencia_dias : d.subtipo === 'DOENCA' ? null
      : carCopiada ? (typeof orig.periodo_carencia_dias === 'number' ? orig.periodo_carencia_dias : null)
      : prod && typeof prod.carencia_padrao_dias === 'number' ? prod.carencia_padrao_dias : null;
    if (typeof cp.periodo_carencia_dias !== 'number' && diasCar !== null && !orig) contar('carência pelo padrão do produto');
    const nomeEsperado = prod ? (orig && orig.nome_produto ? orig.nome_produto : prod.nome) : cp.nome_produto || null;
    const fabInf = typeof cp.fabricante === 'string' && cp.fabricante.trim() ? cp.fabricante.trim() : null;
    const fabEsperado = fabInf || (orig && pjOrig.fabricante_informado !== true ? orig.fabricante || null : prod ? prod.fabricante || null : null);
    const fim = typeof diasCar === 'number' && diasCar > 0 ? somaDias(cp.event_date, diasCar) : null;
    // A próxima pelo protocolo: na correção com o mesmo protocolo, o intervalo do original (payload); senão o de agora.
    const intervaloOriginal = prot ? intervaloCongelado(c, prot.protocol_id) : null;
    const intervalo = intervaloOriginal !== null ? intervaloOriginal : prot && typeof prot.intervalo_dias === 'number' ? prot.intervalo_dias : null;
    if (intervaloOriginal !== null && !cp.data_proxima_aplicacao) contar('correção da aplicação pelo intervalo congelado do protocolo');
    const proxima = cp.data_proxima_aplicacao || (prot && prot.recorrencia_tipo === 'INTERVALO_DIAS' && intervalo !== null ? somaDias(cp.event_date, intervalo) : null);
    const unidade = prod ? prod.unidade : cp.unidade_dose || null;
    d.animais.forEach((x) => {
      const r = rows.find((y) => y.animal_id === x.animal_id);
      const l = linhaDe(x.animal_id);
      if (!l || l.efeito_inventario !== 0 || l.papel !== 'SUJEITO') erro('linha da aplicação ' + JSON.stringify(l));
      if (!r) { erro('sem o registro de sanidade do animal ' + x.animal_id); return; }
      const esperado = [PROCEDIMENTO_DO_SUB[d.subtipo], cp.event_date, cp.produto_id || null, nomeEsperado, fabEsperado, cp.protocol_id || null, fim, proxima];
      const gravado = [r.tipo_procedimento, r.data_aplicacao, r.produto_id || null, r.nome_produto || null, r.fabricante || null, r.protocol_id || null, r.data_fim_carencia || null, r.data_proxima_aplicacao || null];
      if (JSON.stringify(gravado) !== JSON.stringify(esperado)) erro('registro de sanidade gravado ' + JSON.stringify(gravado) + ', esperado ' + JSON.stringify(esperado));
      // A dose: a do animal, senão a do lançamento (por cabeça) ou a calculada pelo peso atual (por peso: positiva); total e
      // sem produto, vazia.
      const dose = typeof x.dose === 'number' ? x.dose : cp.modo_dose === 'POR_CABECA' ? cp.dose_referencia : cp.modo_dose === 'POR_PESO' ? undefined : null;
      if (dose === undefined ? !(typeof r.dose === 'number' && r.dose > 0) : (r.dose === undefined ? null : r.dose) !== dose) erro('dose gravada ' + r.dose + ', esperada ' + dose + ' (' + cp.modo_dose + ')');
      // Fuzz das Fases 1 a 3: a dose por kg exata = round4(dose por kg × o peso vigente na data: a última pesagem vigente
      // até a data, pela data e pela posição na cadeia). Com peso de referência em alguma categoria, só a pesagem dentro da
      // validade decide aqui (a vencida e a falta dela vão para o peso de referência da categoria na data).
      // Revisão da Fase 3, rodada 2 (achados 1 e 4): na correção com o mesmo produto, o modo por peso, a mesma dose por kg e
      // a mesma data, a dose gravada do animal no original (o fato confirmado naquele dia), não a do peso de agora.
      const congeladaDose = dose === undefined ? doseCongelada(c, x.animal_id, cp, prod) : null;
      if (congeladaDose !== null) {
        contar('correção da aplicação por peso pela dose congelada');
        if (r.dose !== congeladaDose) erro('dose por kg na correção ' + r.dose + ', esperada a do original ' + congeladaDose);
      } else if (dose === undefined) {
        const u = pesagemNaData(S, x.animal_id, cp.event_date);
        const refCat = S.t.CATEGORIAS.some((c) => typeof c.peso_referencia_kg === 'number');
        if (!u && !refCat) erro('dose por kg aceita sem peso nenhum do animal ' + x.animal_id);
        else if (u && (!refCat || diasEntre(u.data_pesagem, cp.event_date) <= paramNum(S, 'peso_validade_dias', 180))) {
          const kg = Math.round(Number((cp.dose_referencia * u.peso_kg * 10000).toFixed(6))) / 10000;
          contar('dose por kg conferida');
          if (r.dose !== kg) erro('dose por kg gravada ' + r.dose + ', esperada ' + kg + ' (' + cp.dose_referencia + ' × ' + u.peso_kg + ' kg da pesagem de ' + u.data_pesagem + ')');
        }
      }
      if (typeof r.dose === 'number' && r.unidade_dose !== unidade) erro('unidade da dose ' + r.unidade_dose + ', esperada ' + unidade);
    });
    // O consumo (03b, seção 6; PR-11): um movimento de saída do produto do cadastro (a quantidade informada, senão a soma
    // das doses), com estoque controlado ou não; o custo pelo consumo (quantidade × custo unitário de agora) rateado aos
    // tratados, sem parcela; o serviço pago no ato, com as parcelas pedidas; o custo de cada animal = as alocações.
    const doses = rows.map((r) => r.dose);
    // E3.6: a aplicação anterior ao marco zero (o histórico importado e a correção dele) não baixa estoque nem vira consumo,
    // e o serviço pago no ato nasce sem caixa (sem parcela).
    const hist = (S.ev.get(eid) || {}).pre_marco_zero === true;
    const q = prod && cp.modo_dose && !hist ? (typeof cp.quantidade_consumida_total === 'number' ? cp.quantidade_consumida_total : cp.modo_dose !== 'TOTAL' && doses.every((v) => typeof v === 'number') ? somaQtd(doses) : null) : null;
    const movs = S.t.MOVIMENTOS_ESTOQUE.filter((mv) => mv.event_id === eid);
    if (q === null ? movs.length : movs.length !== 1 || movs[0].tipo !== 'SAIDA' || movs[0].quantidade !== q || movs[0].product_id !== prod.product_id || movs[0].data !== cp.event_date) erro('movimentos ' + JSON.stringify(movs.map((mv) => [mv.tipo, mv.quantidade, mv.data])) + ', esperada a saída de ' + q);
    const fins = S.t.FINANCEIRO.filter((f) => f.event_id === eid);
    // Revisão da Fase 3 (achados 3 e 6): na correção com o mesmo produto, o custo unitário da saída do original e a conta do
    // consumo dele (o fato não é reprecificado pelo cadastro de agora); senão, o custo e a categoria de agora.
    const congelado = prod ? consumoCongelado(c, prod.product_id) : null;
    if (congelado && q !== null) contar('correção da aplicação pelo custo congelado');
    const cu = congelado ? congelado.custo : prod && typeof prod.custo_unitario === 'number' && prod.custo_unitario > 0 ? prod.custo_unitario : null;
    const contaEsperada = congelado && congelado.conta ? congelado.conta : prod ? CONTA_DA_CATEGORIA[prod.categoria] : null;
    const vc = q !== null && cu ? centavosDe(q * cu) : 0;
    const consumo = fins.filter((f) => f.product_id);
    const servico = fins.filter((f) => !f.product_id);
    const conta = (f) => (S.t.PLANO_CONTAS.find((p) => p.conta_id === f.conta_id) || {}).codigo;
    if (vc > 0 ? consumo.length !== 1 || consumo[0].valor !== vc || consumo[0].product_id !== prod.product_id || consumo[0].quantidade !== q || conta(consumo[0]) !== contaEsperada : consumo.length) erro('consumo ' + JSON.stringify(consumo.map((f) => [f.valor, f.quantidade, conta(f)])) + ', esperado ' + vc + ' (' + q + ' × ' + cu + ')');
    // O produto do cadastro com custo pago também no ato numa conta de insumo entraria duas vezes no resultado (07, seção 5;
    // 13, FIN-04): aceito assim, é defeito (achado 4).
    if (vc > 0 && servico.length && c.sis.contasInsumo.has(servico[0].conta_id)) erro('o produto do cadastro com custo foi pago também no ato numa conta de insumo (' + conta(servico[0]) + '): o custo entrou em dobro');
    else if (servico.length && c.sis.contasInsumo.has(servico[0].conta_id)) contar('pago no ato em conta de insumo sem consumo com custo: aceito');
    // O movimento de saída também leva o custo congelado (03a, MOVIMENTOS_ESTOQUE.custo_unitario).
    if (q !== null && movs.length === 1 && (movs[0].custo_unitario || null) !== cu) erro('custo unitário da saída ' + movs[0].custo_unitario + ', esperado ' + cu);
    consumo.forEach((f) => { if (S.t.PARCELAS.some((p) => p.financial_id === f.financial_id)) erro('o consumo do produto tem parcela'); });
    if (cp.custo_valor ? servico.length !== 1 || servico[0].valor !== cp.custo_valor || S.t.PARCELAS.filter((p) => p.financial_id === servico[0].financial_id).length !== (hist ? 0 : cp.custo_parcelas_qtd || 1) : servico.length) erro('serviço pago no ato ' + JSON.stringify(servico.map((f) => f.valor)) + ', pedido ' + cp.custo_valor + (hist ? ' (histórico: sem parcela)' : ''));
    const alocs = S.t.ALOCACOES_FINANCEIRAS.filter((a) => fins.some((f) => f.financial_id === a.financial_id));
    rows.forEach((r) => {
      const v = fins.length ? alocs.filter((a) => a.animal_id === r.animal_id).reduce((t, a) => t + a.valor_alocado, 0) : null;
      if ((r.custo === undefined ? null : r.custo) !== v) erro('custo do animal ' + r.animal_id + ' gravado ' + r.custo + ', alocado ' + v);
    });
    // No rateio por cabeça, as partes diferem em no máximo um centavo.
    consumo.concat(servico).forEach((f) => {
      const partes = alocs.filter((a) => a.financial_id === f.financial_id).map((a) => a.valor_alocado);
      const porPeso = f.product_id && cp.modo_dose === 'POR_PESO' && rows.length > 1;
      if (!porPeso && partes.length && Math.max.apply(null, partes) - Math.min.apply(null, partes) > 1) erro('rateio por cabeça desigual ' + JSON.stringify(partes));
      // Por peso com mais de um animal: proporcional à dose de cada um (cada parte a menos de 1 centavo da conta exata).
      if (porPeso && rows.every((r) => typeof r.dose === 'number')) {
        const soma = rows.reduce((t, r) => t + r.dose, 0);
        alocs.filter((a) => a.financial_id === f.financial_id).forEach((a) => {
          const r = rows.find((y) => y.animal_id === a.animal_id);
          if (!r || Math.abs(a.valor_alocado - f.valor * r.dose / soma) >= 1) erro('rateio pela dose: ' + a.valor_alocado + ' para a dose ' + (r && r.dose) + ' de ' + soma + ' (valor ' + f.valor + ')');
        });
      }
    });
    const total = fins.reduce((t, f) => t + f.valor, 0);
    if (fins.length && E.total_value !== total) erro('valor do evento ' + E.total_value + ', lançamentos ' + total);
  },
});
registrarTipo('ESTOQUE', {
  peso: () => 3,
  propor: (c) => {
    const { sis, S, rnd, D } = c;
    const prod = rnd() < 0.7 ? sis.produtos[sorteio(rnd, ['vacina', 'antibiotico'])] : (sorteio(rnd, S.t.PRODUTOS) || {}).product_id;
    if (!prod) return null;
    const s = { tipo: 'ESTOQUE', sub: rnd() < 0.6 ? 'ENTRADA' : 'AJUSTE', data: D, prod };
    preencherEstoque(S, rnd, s);
    return s;
  },
  montar: (sis, s) => {
    const campos = { event_date: s.data, product_id: s.prod };
    if (s.sub === 'ENTRADA') {
      if (s.emb !== null) campos.qtd_apresentacao = s.emb;
      if (s.qtd !== null) campos.quantidade = s.qtd;
      campos.valor = s.valor;
      if (s.parceiro) campos.partner_id = s.parceiro;
      if (s.vezes) campos.parcelas_qtd = s.vezes;
    } else {
      campos.motivo_ajuste = s.motivo;
      if (s.motivo === 'CONTAGEM') campos.saldo_contado = s.contado;
      else campos.quantidade = s.qtd;
    }
    if (s.lote) { campos.lote = s.lote; campos.validade = s.validade; }
    return { tipo: 'ESTOQUE', subtipo: s.sub, campos, animais: [] };
  },
  animais: () => [],
  // Fuzz das Fases 1 a 3, passada 2: a correção pelas linhas gravadas também no estoque (o lançamento sem linha de animal):
  // o movimento, a compra de insumo e as parcelas dela.
  doGravado: (c, e) => {
    const { S, data } = c;
    const pj = e.payload_json || {};
    const f = S.t.FINANCEIRO.filter((x) => x.event_id === e.event_id)[0];
    const m = S.t.MOVIMENTOS_ESTOQUE.filter((x) => x.event_id === e.event_id)[0];
    const prod = (f && f.product_id) || (m && m.product_id) || pj.product_id;
    if (!prod) return null;
    const s = { tipo: 'ESTOQUE', sub: e.event_subtype, data, prod, emb: null, qtd: null, valor: null, vezes: null, parceiro: null, motivo: null, contado: null, lote: (m && m.lote) || pj.lote || null, validade: null };
    if (s.lote) s.validade = (m && m.validade) || pj.validade || null;
    if (!s.validade) s.lote = null;
    if (s.sub === 'ENTRADA') {
      if (!f) return null;
      const n = S.t.PARCELAS.filter((x) => x.financial_id === f.financial_id).length;
      Object.assign(s, { qtd: f.quantidade, valor: f.valor, vezes: n > 1 ? n : null, parceiro: f.partner_id || null });
    } else {
      s.motivo = pj.motivo_ajuste || 'PERDA';
      if (s.motivo === 'CONTAGEM') s.contado = typeof pj.saldo_contado === 'number' ? pj.saldo_contado : 0;
      else s.qtd = m ? Math.abs(m.quantidade) : typeof pj.quantidade === 'number' ? pj.quantidade : 1;
    }
    return s;
  },
  mutarValores: (c) => preencherEstoque(c.S, c.rnd, c.s),
  mutarOutro: (c) => {
    const { S, s, rnd } = c;
    if (rnd() < 0.5) s.prod = sorteio(rnd, S.t.PRODUTOS).product_id;
    else { s.sub = s.sub === 'ENTRADA' ? 'AJUSTE' : 'ENTRADA'; preencherEstoque(S, rnd, s); }
  },
  efeito: (c) => {
    const { d, S, E, eid, erro, lsE } = c;
    const cp = d.campos;
    const prod = S.t.PRODUTOS.find((p) => p.product_id === cp.product_id);
    if (lsE.length) erro('o evento de estoque tem linhas de animal');
    const movs = S.t.MOVIMENTOS_ESTOQUE.filter((mv) => mv.event_id === eid);
    const fins = S.t.FINANCEIRO.filter((f) => f.event_id === eid);
    if (d.subtipo === 'ENTRADA') {
      // Compra de insumo (16.9): sempre o lançamento de compra de insumos, com as parcelas; a entrada só com o controle.
      // Revisão da Fase 3 (achado 7): na correção da entrada do mesmo produto, a quantidade por embalagem do original (o
      // payload dele) e o movimento como o original gravou — o cadastro mudado depois não muda a compra.
      const congelado = entradaCongelada(c, prod.product_id);
      const fator = congelado && congelado.fator !== null ? congelado.fator : prod.fator_conversao;
      const comMovimento = congelado ? congelado.movimento : prod.controla_estoque === true;
      if (congelado) contar('correção da entrada pelo que o original gravou');
      const q = typeof cp.quantidade === 'number' ? cp.quantidade : somaQtd([cp.qtd_apresentacao * fator]);
      const f = fins[0];
      const conta = f && (S.t.PLANO_CONTAS.find((p) => p.conta_id === f.conta_id) || {}).codigo;
      if (fins.length !== 1 || f.valor !== cp.valor || f.product_id !== prod.product_id || f.quantidade !== q || conta !== 'COMPRA_INSUMOS') erro('compra ' + JSON.stringify(fins.map((x) => [x.valor, x.quantidade, x.product_id])) + ', pedida ' + JSON.stringify([cp.valor, q]));
      else if (S.t.PARCELAS.filter((p) => p.financial_id === f.financial_id).length !== (cp.parcelas_qtd || 1)) erro('parcelas da compra de insumo');
      const cu = Math.round(Number((cp.valor / 100 / q).toFixed(10)) * 10000) / 10000;
      if (comMovimento ? movs.length !== 1 || movs[0].tipo !== 'ENTRADA' || movs[0].quantidade !== q || Math.abs(movs[0].custo_unitario - cu) > 0.00011 : movs.length) erro('movimentos da entrada ' + JSON.stringify(movs.map((mv) => [mv.tipo, mv.quantidade, mv.custo_unitario])) + ', esperado ' + (comMovimento ? q : 'nenhum'));
      // Segunda convergência, rodada 1 (achado 4): o lote e a validade informados ficam no movimento; sem ele, a entrada com eles
      // não pode ter sido aceita (o campo aceito fica gravado ou é recusado).
      const loteInf = typeof cp.lote === 'string' && cp.lote.trim() ? cp.lote.trim() : null;
      if (comMovimento && movs.length === 1 && JSON.stringify([movs[0].lote || null, movs[0].validade || null]) !== JSON.stringify([loteInf, cp.validade || null])) erro('lote e validade do movimento ' + JSON.stringify([movs[0].lote, movs[0].validade]) + ', informados ' + JSON.stringify([loteInf, cp.validade || null]));
      if (!comMovimento && (loteInf || cp.validade)) erro('a entrada sem movimento aceitou o lote ' + loteInf + ' e a validade ' + cp.validade + ', que não ficam gravados');
      if (E.total_value !== cp.valor) erro('valor do evento ' + E.total_value + ', pedido ' + cp.valor);
      return;
    }
    // O acerto: a contagem lança a diferença para o saldo na data (sem este evento), a perda e o vencimento tiram a quantidade.
    let esperado;
    if (cp.motivo_ajuste === 'CONTAGEM') {
      // Rodada 3 da revisão da Fase 3 (achado 16): no mesmo dia, só os movimentos antes da contagem na ordem do dia (a
      // posição na cadeia de substituição e o event_seq: a correção da contagem fica no lugar do original).
      const antesNoDia = (mv) => { const x = S.ev.get(mv.event_id); return x && (S.raiz(x) < S.raiz(E) || (S.raiz(x) === S.raiz(E) && x.event_seq < E.event_seq)); };
      const antes = S.t.MOVIMENTOS_ESTOQUE.filter((mv) => mv.product_id === prod.product_id && mv.event_id !== eid && S.vig.get(mv.event_id) && (mv.data < cp.event_date || (mv.data === cp.event_date && antesNoDia(mv))));
      if (S.t.MOVIMENTOS_ESTOQUE.some((mv) => mv.product_id === prod.product_id && mv.event_id !== eid && S.vig.get(mv.event_id) && mv.data === cp.event_date && !antesNoDia(mv))) contar('contagem corrigida com movimento do mesmo dia gravado depois dela');
      esperado = somaQtd([cp.saldo_contado, -somaQtd(antes.map((mv) => (mv.tipo === 'SAIDA' ? -mv.quantidade : mv.quantidade)))]);
    } else esperado = -cp.quantidade;
    if (movs.length !== 1 || movs[0].tipo !== 'AJUSTE' || movs[0].quantidade !== esperado || movs[0].data !== cp.event_date) erro('movimento do acerto ' + JSON.stringify(movs.map((mv) => [mv.tipo, mv.quantidade])) + ', esperado ' + esperado);
    // Revisão da Fase 4, rodada 2 (achado 7): o acerto que tira do estoque vira a perda do insumo — o lançamento CUSTEIO sem parcela e
    // sem rateio, pelo custo da unidade (o do acerto original na correção do mesmo produto; senão, o do cadastro) × a quantidade
    // tirada; a sobra, ou o produto sem custo, nenhum.
    const orig = originalDaCorrecao(c);
    const movOrig = orig && orig.event_type === 'ESTOQUE' ? c.A.t.MOVIMENTOS_ESTOQUE.find((mv) => mv.event_id === orig.event_id && mv.tipo === 'AJUSTE' && mv.product_id === prod.product_id && mv.quantidade < 0) : null;
    const cu = movOrig ? (movOrig.custo_unitario > 0 ? movOrig.custo_unitario : null) : prod.custo_unitario > 0 ? prod.custo_unitario : null;
    const valor = esperado < 0 && cu ? Math.round(Number((-esperado * cu * 100).toFixed(6))) : 0;
    if (esperado < 0 && (movs[0] || {}).custo_unitario !== cu) erro('custo da unidade no movimento da perda ' + (movs[0] || {}).custo_unitario + ', esperado ' + cu);
    if (valor > 0) {
      const f = fins[0];
      if (fins.length !== 1 || f.natureza !== 'CUSTEIO' || f.valor !== valor || f.quantidade !== -esperado || f.product_id !== prod.product_id) erro('perda do insumo ' + JSON.stringify(fins.map((x) => [x.natureza, x.valor, x.quantidade])) + ', esperada ' + JSON.stringify(['CUSTEIO', valor, -esperado]));
      else if (S.t.PARCELAS.some((p) => p.financial_id === f.financial_id) || S.t.RATEIOS.some((r) => r.financial_id === f.financial_id)) erro('a perda do insumo tem parcela ou rateio');
      else contar('estoque: perda do insumo conferida' + (movOrig ? ' (custo do original)' : ''));
    } else if (fins.length) erro('acerto de estoque sem perda com custo e com lançamento financeiro');
  },
});
/** O original de uma correção no retrato de antes (A), ou null fora da correção. */
function originalDaCorrecao(c) {
  return c.cmd && c.cmd.rota === 'evento.corrigir' && c.d.event_id ? c.A.ev.get(c.d.event_id) || null : null;
}
/**
 * Na correção de uma entrada de estoque do mesmo produto: {fator (o do payload do original, ou null), movimento (o original
 * tinha a entrada)}; null fora disso (o cadastro de agora decide).
 */
function entradaCongelada(c, productId) {
  const o = originalDaCorrecao(c);
  if (!o || o.event_type !== 'ESTOQUE' || o.event_subtype !== 'ENTRADA') return null;
  if (!c.A.t.FINANCEIRO.some((f) => f.event_id === o.event_id && f.product_id === productId)) return null;
  const pj = o.payload_json || {};
  return { fator: typeof pj.fator_conversao === 'number' ? pj.fator_conversao : null, movimento: c.A.t.MOVIMENTOS_ESTOQUE.some((m) => m.event_id === o.event_id && m.tipo === 'ENTRADA' && m.product_id === productId) };
}
/**
 * Na correção de uma aplicação com o mesmo produto (achados 3 e 6): {custo (o custo unitário da saída do original, ou null),
 * conta (o código da conta do consumo do original, ou null)}; null sem a saída do original (o cadastro de agora decide).
 */
function consumoCongelado(c, productId) {
  const o = originalDaCorrecao(c);
  if (!o) return null;
  const mov = c.A.t.MOVIMENTOS_ESTOQUE.filter((m) => m.event_id === o.event_id && m.tipo === 'SAIDA' && m.product_id === productId)[0];
  if (!mov) return null;
  const f = c.A.t.FINANCEIRO.filter((x) => x.event_id === o.event_id && x.product_id === productId)[0];
  return { custo: typeof mov.custo_unitario === 'number' && mov.custo_unitario > 0 ? mov.custo_unitario : null, conta: f ? (c.A.t.PLANO_CONTAS.find((p) => p.conta_id === f.conta_id) || {}).codigo || null : null };
}
/**
 * Na correção da aplicação por peso com o mesmo produto (ou o mesmo nome livre), a mesma dose por kg e a mesma data
 * (rodada 2, achados 1 e 4): a dose gravada do animal no original; null fora disso (refeita pelo peso na data).
 */
function doseCongelada(c, animalId, cp, prod) {
  const o = originalDaCorrecao(c);
  if (!o || o.event_type !== 'SANIDADE' || o.event_date !== cp.event_date) return null;
  const pj = o.payload_json || {};
  if (pj.modo_dose !== 'POR_PESO' || pj.dose_referencia !== cp.dose_referencia) return null;
  const r = c.A.t.SANIDADE.filter((x) => x.event_id === o.event_id && x.animal_id === animalId)[0];
  if (!r || typeof r.dose !== 'number') return null;
  // A dose digitada no original (payload `doses_informadas`; CONTRATOS, seção 53) não veio do peso: apagada na correção, a
  // dose se refaz pelo peso (Correcao, B `SANIDADE.dose_por_peso`), e a conta exata pelo peso da data vale abaixo.
  if (Array.isArray(pj.doses_informadas) && pj.doses_informadas.indexOf(animalId) >= 0) return null;
  const nt = (v) => String(v || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ');
  const mesmo = prod ? r.produto_id === prod.product_id : !r.produto_id && nt(r.nome_produto) === nt(cp.nome_produto);
  return mesmo ? r.dose : null;
}
/** Na correção, a linha de SANIDADE do original que usou o mesmo produto do cadastro; senão null. */
function sanidadeCongelada(c, productId) {
  const o = originalDaCorrecao(c);
  if (!o || o.event_type !== 'SANIDADE') return null;
  return c.A.t.SANIDADE.filter((r) => r.event_id === o.event_id && r.produto_id === productId)[0] || null;
}
/** Na correção com o mesmo protocolo, o intervalo que propôs a próxima aplicação do original (o payload dele); senão null. */
function intervaloCongelado(c, protocolId) {
  const o = originalDaCorrecao(c);
  if (!o || typeof (o.payload_json || {}).intervalo_protocolo_dias !== 'number') return null;
  const r0 = c.A.t.SANIDADE.filter((r) => r.event_id === o.event_id)[0];
  return r0 && r0.protocol_id === protocolId ? o.payload_json.intervalo_protocolo_dias : null;
}
/** A entrada (embalagens, quantidade, valor, parcelas) ou o acerto (contagem, perda, vencimento) de estoque. */
function preencherEstoque(S, rnd, s) {
  Object.assign(s, { emb: null, qtd: null, valor: null, vezes: null, parceiro: null, motivo: null, contado: null, lote: null, validade: null });
  if (s.sub === 'ENTRADA') {
    if (rnd() < 0.5) s.emb = sorteio(rnd, [1, 2, 0.5]);
    if (s.emb === null || rnd() < 0.12) s.qtd = sorteio(rnd, [50, 100, 250.5, 12]);
    s.valor = sorteio(rnd, [1, 9250, 18500, 123456]);
    if (rnd() < 0.3) s.vezes = sorteio(rnd, [2, 3]);
    if (rnd() < 0.3 && S.t.PARCEIROS.length) s.parceiro = sorteio(rnd, S.t.PARCEIROS).partner_id;
  } else {
    s.motivo = sorteio(rnd, ['CONTAGEM', 'CONTAGEM', 'PERDA', 'VENCIMENTO']);
    if (s.motivo === 'CONTAGEM') s.contado = sorteio(rnd, [0, 10, 25.5, 100]);
    else s.qtd = sorteio(rnd, [1, 2.5, 10]);
  }
  if (rnd() < 0.25) { s.lote = 'E' + Math.floor(rnd() * 90 + 10); s.validade = somaDias(s.data, sorteio(rnd, [400, 60])); }
  // Segunda convergência, rodada 1 (achado 4): o lote e a validade só ficam no movimento; no produto sem o controle de estoque
  // a entrada com eles é recusada (CAMPO_NAO_SE_APLICA). Quase sempre o gerador os deixa em branco aí (sem gastar sorteio).
  const p = S.t.PRODUTOS.find((x) => x.product_id === s.prod);
  if (s.lote && p && p.controla_estoque !== true && !/0$/.test(s.lote)) { s.lote = null; s.validade = null; }
}

// --- REPRODUCAO, DESMAMA, CASTRACAO e OCORRENCIA (Fase 3, E3.4 e E3.5) ---
// A reprodução nos cinco subtipos: a exposição do lote (fêmeas e touros na mesma lista; às vezes dois touros, às vezes
// nenhum; a retirada às vezes antes do início: a recusa), a cobertura (touro do rebanho, de fora ou nenhum), a inseminação
// (o touro do sêmen, a partida), o diagnóstico em lote (positivo, negativo, duvidoso, sem resultado: a recusa; a idade da
// gestação e a previsão informada, às vezes fora do positivo ou acima da gestação: a recusa) e o aborto; a estação de monta
// (criada e editada no meio) ou nenhuma; o macho no lugar da fêmea; a despesa paga no ato. A desmama dos bezerros (às vezes
// de quem não é cria) com peso e pasto de destino; a castração (às vezes de fêmea ou de castrado: a recusa); a ocorrência.
const METODO_REPRO = { COBERTURA: ['MONTA_NATURAL', 'MONTA_CONTROLADA'], INSEMINACAO: ['IA', 'IATF'], DIAGNOSTICO_GESTACAO: ['PALPACAO', 'ULTRASSOM', 'OBSERVACAO', 'INFORMADO'] };
const TIPOS_OCORRENCIA = ['OBSERVACAO', 'LESAO', 'OBSERVACAO', 'XYZ'];
const custoManejo = (rnd) => (rnd() < 0.15 ? { valor: sorteio(rnd, [1, 2, 4500, 33333]), vezes: rnd() < 0.3 ? 2 : null } : null);
function camposDoCusto(sis, campos, custo) {
  if (!custo) return;
  campos.custo_valor = custo.valor;
  campos.custo_conta_id = sis.custeio;
  if (custo.vezes) campos.custo_parcelas_qtd = custo.vezes;
}
function custoDoGravado(S, e) {
  const f = S.t.FINANCEIRO.filter((x) => x.event_id === e.event_id)[0];
  if (!f) return null;
  const n = S.t.PARCELAS.filter((p) => p.financial_id === f.financial_id).length;
  return { valor: f.valor, vezes: n > 1 ? n : null };
}
/** A despesa paga no ato (CUSTEIO na conta escolhida, as parcelas, rateada por cabeça entre `ids`; o valor do evento). */
function efeitoDespesa(c, ids) {
  const { d, S, E, eid, erro } = c;
  const cp = d.campos;
  const fins = S.t.FINANCEIRO.filter((f) => f.event_id === eid);
  if (!cp.custo_valor) { if (fins.length) erro('lançamento financeiro sem despesa pedida'); return; }
  const f = fins[0];
  if (fins.length !== 1 || f.valor !== cp.custo_valor || f.natureza !== 'CUSTEIO' || f.conta_id !== cp.custo_conta_id) { erro('despesa ' + JSON.stringify(fins.map((x) => [x.valor, x.natureza])) + ', pedida ' + cp.custo_valor); return; }
  // E3.6: a despesa do manejo anterior ao marco zero (histórico importado e a correção dele) nasce sem caixa, sem parcela.
  const hist = E.pre_marco_zero === true;
  if (S.t.PARCELAS.filter((p) => p.financial_id === f.financial_id).length !== (hist ? 0 : cp.custo_parcelas_qtd || 1)) erro('parcelas da despesa' + (hist ? ' (histórico: sem parcela)' : ''));
  if (hist && f.status_pagamento !== 'SEM_CAIXA') erro('despesa histórica com efeito de caixa: ' + f.status_pagamento);
  const alocs = S.t.ALOCACOES_FINANCEIRAS.filter((a) => a.financial_id === f.financial_id);
  const partes = alocs.map((a) => a.valor_alocado);
  if (alocs.length !== ids.length || ids.some((id) => !alocs.some((a) => a.animal_id === id)) || partes.reduce((t, v) => t + v, 0) !== cp.custo_valor) erro('rateio da despesa ' + JSON.stringify(alocs.map((a) => [a.animal_id, a.valor_alocado])) + ' entre ' + ids.length);
  else if (Math.max.apply(null, partes) - Math.min.apply(null, partes) > 1) erro('rateio por cabeça desigual ' + JSON.stringify(partes));
  if (E.total_value !== cp.custo_valor) erro('valor do evento ' + E.total_value + ', despesa ' + cp.custo_valor);
}
/** O que é do subtipo da reprodução: os touros do lote, o touro, o sêmen, o método, a retirada e os resultados. */
function preencherReproducao(S, rnd, s) {
  Object.assign(s, { touros: [], touro: null, semen: null, metodo: null, fim: null });
  const machos = MOVEIS(S).filter((id) => (S.animais.get(id) || {}).sexo === 'M' && presenca(S, id, s.data).dia);
  if (s.sub === 'EXPOSICAO') {
    const x = rnd();
    s.touros = x < 0.6 ? alguns(rnd, machos, 1) : x < 0.75 ? alguns(rnd, machos, 2) : [];
    if (rnd() < 0.5) s.fim = somaDias(s.data, sorteio(rnd, [30, 60, 90, 0, -3]));
  }
  if (s.sub === 'COBERTURA') { const x = rnd(); s.touro = x < 0.6 ? sorteio(rnd, machos) : x < 0.85 ? sorteio(rnd, EXTERNOS(S)) : null; }
  if (s.sub === 'INSEMINACAO') {
    s.touro = rnd() < 0.6 ? sorteio(rnd, EXTERNOS(S).concat(machos)) : null;
    if (rnd() < 0.6) s.semen = sorteio(rnd, ['Partida 12', 'Palheta A-7']);
  }
  if (METODO_REPRO[s.sub] && rnd() < 0.7) s.metodo = sorteio(rnd, METODO_REPRO[s.sub]);
  s.itens.forEach((x) => {
    Object.assign(x, { resultado: null, idade: null, prevista: null });
    if (s.sub === 'DIAGNOSTICO_GESTACAO') {
      x.resultado = rnd() < 0.03 ? null : sorteio(rnd, ['POSITIVO', 'POSITIVO', 'NEGATIVO', 'INCONCLUSIVO']);
      if (x.resultado === 'POSITIVO' ? rnd() < 0.6 : rnd() < 0.02) x.idade = sorteio(rnd, [30, 60, 120, 200, 45, 400]);
      if (x.resultado === 'POSITIVO' && rnd() < 0.2) x.prevista = somaDias(s.data, sorteio(rnd, [150, 200, 0]));
    }
    if (s.sub === 'ABORTO' && rnd() < 0.5) x.idade = sorteio(rnd, [60, 150]);
  });
}
const femeasDoDia = (S, rnd, D, max) => animaisPara(S, rnd, D, max, (id, p) => p.dia && fem(S, id));
registrarTipo('REPRODUCAO', {
  peso: () => 6,
  propor: (c) => {
    const { S, rnd, D } = c;
    const ids = femeasDoDia(S, rnd, D, rnd() < 0.5 ? 1 : 4);
    if (!ids.length) return null;
    const data = rnd() < 0.4 ? dataPara(S, rnd, ids) : D;
    const sub = sorteio(rnd, ['EXPOSICAO', 'EXPOSICAO', 'COBERTURA', 'INSEMINACAO', 'DIAGNOSTICO_GESTACAO', 'DIAGNOSTICO_GESTACAO', 'ABORTO']);
    const ests = (S.t.ESTACOES_MONTA || []).map((e) => e.estacao_id);
    const s = { tipo: 'REPRODUCAO', sub, data, itens: ids.map((id) => ({ id })), estacao: sub !== 'ABORTO' && ests.length && rnd() < 0.5 ? sorteio(rnd, ests) : null, custo: custoManejo(rnd) };
    preencherReproducao(S, rnd, s);
    return s;
  },
  montar: (sis, s) => {
    const campos = { event_date: s.data };
    if (s.estacao && s.sub !== 'ABORTO') campos.estacao_id = s.estacao;
    if (s.sub === 'EXPOSICAO' && s.fim) campos.data_fim = s.fim;
    if ((s.sub === 'COBERTURA' || s.sub === 'INSEMINACAO') && s.touro) campos.touro_id = s.touro;
    if (s.sub === 'INSEMINACAO' && s.semen) campos.semen_identificacao = s.semen;
    if (METODO_REPRO[s.sub] && s.metodo) campos.metodo = s.metodo;
    camposDoCusto(sis, campos, s.custo);
    const animais = s.itens.map((x) => {
      const it = { animal_id: x.id };
      if (s.sub === 'DIAGNOSTICO_GESTACAO') {
        if (x.resultado) it.resultado = x.resultado;
        if (x.idade !== null && x.idade !== undefined) it.idade_gestacional_dias = x.idade;
        if (x.prevista) it.data_prevista_parto = x.prevista;
      }
      if (s.sub === 'ABORTO' && x.idade !== null && x.idade !== undefined) it.idade_gestacional_dias = x.idade;
      return it;
    });
    return { tipo: 'REPRODUCAO', subtipo: s.sub, campos, animais: animais.concat(s.sub === 'EXPOSICAO' ? (s.touros || []).map((animal_id) => ({ animal_id })) : []) };
  },
  animais: (s) => s.itens.map((x) => x.id).concat(s.touros || []),
  // Tira uma fêmea (com mais de uma) ou põe outra presente no dia.
  mutarAnimais: (c) => {
    const { s, S, rnd } = c;
    if (s.itens.length > 1 && rnd() < 0.5) s.itens.splice(Math.floor(rnd() * s.itens.length), 1);
    else { const mais = MOVEIS(S).filter((id) => fem(S, id) && !s.itens.some((x) => x.id === id) && presenca(S, id, s.data).dia); if (mais.length) s.itens.push({ id: sorteio(rnd, mais), resultado: s.sub === 'DIAGNOSTICO_GESTACAO' ? 'NEGATIVO' : null, idade: null, prevista: null }); }
  },
  // Os resultados e as idades (refeito o que é do subtipo), a retirada ou a despesa.
  mutarValores: (c) => {
    const { s, S, rnd } = c;
    if (rnd() < 0.6) preencherReproducao(S, rnd, s);
    else s.custo = rnd() < 0.4 ? null : { valor: sorteio(rnd, [1, 9999]), vezes: null };
  },
  // O subtipo (refeito o que é dele) ou a estação.
  mutarOutro: (c) => {
    const { s, S, rnd } = c;
    if (rnd() < 0.5) { s.sub = sorteio(rnd, ['EXPOSICAO', 'COBERTURA', 'INSEMINACAO', 'DIAGNOSTICO_GESTACAO', 'ABORTO'].filter((v) => v !== s.sub)); preencherReproducao(S, rnd, s); }
    else s.estacao = s.estacao ? null : (sorteio(rnd, S.t.ESTACOES_MONTA || []) || {}).estacao_id || null;
  },
  doGravado: (c, e) => {
    const { S, data } = c;
    const rows = S.t.REPRODUCAO.filter((r) => r.event_id === e.event_id);
    if (!rows.length) return null;
    const r0 = rows[0];
    const sub = e.event_subtype;
    const touros = S.t.EVENTO_ANIMAIS.filter((l) => l.event_id === e.event_id && l.papel === 'TOURO').map((l) => l.animal_id);
    return {
      tipo: 'REPRODUCAO', sub, data, estacao: r0.estacao_id || null, fim: r0.data_fim || null, metodo: r0.metodo || null, semen: r0.semen_identificacao || null,
      touro: sub === 'COBERTURA' || sub === 'INSEMINACAO' ? r0.touro_id || null : null, touros: sub === 'EXPOSICAO' ? touros : [], custo: custoDoGravado(S, e),
      itens: rows.map((r) => ({ id: r.animal_id, resultado: r.resultado || null, idade: typeof r.idade_gestacional_dias === 'number' ? r.idade_gestacional_dias : null, prevista: r.data_prevista_parto || null })),
    };
  },
  efeito: (c) => {
    const { d, S, eid, erro, linhaDe, lsE } = c;
    const cp = d.campos;
    const sub = d.subtipo;
    const rows = S.t.REPRODUCAO.filter((r) => r.event_id === eid);
    const femeas = d.animais.filter((x) => fem(S, x.animal_id));
    const machos = d.animais.filter((x) => !fem(S, x.animal_id));
    if (sub !== 'EXPOSICAO' && machos.length) erro('reprodução aceita com macho na lista de ' + sub);
    if (rows.length !== femeas.length) erro(rows.length + ' registros de reprodução para ' + femeas.length + ' fêmeas');
    const touro = sub === 'EXPOSICAO' ? (machos.length === 1 ? machos[0].animal_id : null) : cp.touro_id || null;
    femeas.forEach((x) => {
      const r = rows.find((y) => y.animal_id === x.animal_id);
      const l = linhaDe(x.animal_id);
      if (!l || l.efeito_inventario !== 0 || (l.papel || 'SUJEITO') !== 'SUJEITO') erro('linha da fêmea ' + JSON.stringify(l));
      if (!r) { erro('sem o registro de reprodução da fêmea ' + x.animal_id); return; }
      const positivo = sub === 'DIAGNOSTICO_GESTACAO' && x.resultado === 'POSITIVO';
      const esperado = [sub, cp.event_date, cp.estacao_id || null, touro, sub === 'EXPOSICAO' ? cp.data_fim || null : null, METODO_REPRO[sub] ? cp.metodo || null : null, sub === 'INSEMINACAO' ? cp.semen_identificacao || null : null,
        sub === 'DIAGNOSTICO_GESTACAO' ? x.resultado || null : null, (sub === 'ABORTO' || positivo) && typeof x.idade_gestacional_dias === 'number' ? x.idade_gestacional_dias : null, positivo ? x.data_prevista_parto || null : null];
      const gravado = [r.tipo_evento, r.data, r.estacao_id || null, r.touro_id || null, r.data_fim || null, r.metodo || null, r.semen_identificacao || null, r.resultado || null, typeof r.idade_gestacional_dias === 'number' ? r.idade_gestacional_dias : null, r.data_prevista_parto || null];
      if (JSON.stringify(gravado) !== JSON.stringify(esperado)) erro('registro de reprodução gravado ' + JSON.stringify(gravado) + ', esperado ' + JSON.stringify(esperado));
    });
    machos.forEach((x) => { const l = linhaDe(x.animal_id); if (!l || l.papel !== 'TOURO' || l.efeito_inventario !== 0) erro('linha do touro do lote ' + JSON.stringify(l)); });
    // O touro da cobertura do rebanho tem a linha TOURO; o de fora e o do sêmen, nenhuma.
    let extra = 0;
    if (sub === 'COBERTURA' || sub === 'INSEMINACAO') {
      const t = cp.touro_id ? S.animais.get(cp.touro_id) : null;
      const l = cp.touro_id ? linhaDe(cp.touro_id) : null;
      const deveTer = sub === 'COBERTURA' && !!t && t.situacao_cadastral !== 'EXTERNO';
      if (deveTer) extra = 1;
      if (deveTer !== !!(l && l.papel === 'TOURO' && l.efeito_inventario === 0)) erro('linha do touro ' + JSON.stringify(l) + ' (' + (t ? t.situacao_cadastral : 'sem touro') + ')');
    }
    if (lsE.length !== femeas.length + machos.length + extra) erro(lsE.length + ' linhas no evento');
    efeitoDespesa(c, femeas.map((x) => x.animal_id));
  },
});
registrarTipo('DESMAMA', {
  peso: () => 3,
  propor: (c) => {
    const { S, rnd, D } = c;
    // Os mais novos do rebanho (às vezes um adulto: a recusa).
    const jovem = (id) => { const a = S.animais.get(id) || {}; return !!a.data_nascimento && a.data_nascimento > somaDias(D, -400); };
    const ids = animaisPara(S, rnd, D, rnd() < 0.6 ? 1 : 3, (id, p) => p.dia && (jovem(id) || rnd() < 0.05));
    if (!ids.length) return null;
    const data = rnd() < 0.3 ? dataPara(S, rnd, ids) : D;
    return { tipo: 'DESMAMA', data, itens: ids.map((id) => ({ id, peso: rnd() < 0.5 ? sorteio(rnd, [150, 182.5, 210]) : null })), pasto: rnd() < 0.5 ? sorteio(rnd, PASTOS_DE(S)) : null, metodo: rnd() < 0.3 ? sorteio(rnd, ['FITA', 'ESTIMATIVA_VISUAL']) : null };
  },
  montar: (sis, s) => {
    const campos = { event_date: s.data };
    if (s.pasto) campos.pasto_destino_id = s.pasto;
    if (s.metodo) campos.metodo_pesagem = s.metodo;
    return { tipo: 'DESMAMA', campos, animais: s.itens.map((x) => (x.peso !== null ? { animal_id: x.id, peso: x.peso } : { animal_id: x.id })) };
  },
  animais: (s) => s.itens.map((x) => x.id),
  mutarAnimais: (c) => {
    const { s, S, rnd } = c;
    if (s.itens.length > 1 && rnd() < 0.5) s.itens.splice(Math.floor(rnd() * s.itens.length), 1);
    else { const mais = MOVEIS(S).filter((id) => !s.itens.some((x) => x.id === id) && presenca(S, id, s.data).dia && ((S.animais.get(id) || {}).data_nascimento || '') > somaDias(s.data, -400)); if (mais.length) s.itens.push({ id: sorteio(rnd, mais), peso: null }); }
  },
  mutarValores: (c) => { c.s.itens.forEach((x) => { x.peso = c.rnd() < 0.5 ? sorteio(c.rnd, [160, 199.5]) : null; }); },
  mutarOutro: (c) => { const { s, S, rnd } = c; s.pasto = s.pasto && rnd() < 0.5 ? null : sorteio(rnd, PASTOS_DE(S)); },
  doGravado: (c, e) => {
    const { S, data } = c;
    const ls = S.t.EVENTO_ANIMAIS.filter((l) => l.event_id === e.event_id && l.papel === 'SUJEITO');
    if (!ls.length) return null;
    const pes = S.t.PESAGENS.filter((p) => p.event_id === e.event_id);
    return { tipo: 'DESMAMA', data, pasto: (ls.find((l) => l.pasto_destino_id) || {}).pasto_destino_id || null, metodo: pes.length ? pes[0].metodo : null, itens: ls.map((l) => ({ id: l.animal_id, peso: typeof l.peso === 'number' ? l.peso : null })) };
  },
  efeito: (c) => {
    const { d, S, eid, erro, linhaDe, lsE } = c;
    const cp = d.campos;
    const pes = S.t.PESAGENS.filter((p) => p.event_id === eid);
    const maes = new Set();
    d.animais.forEach((x) => {
      const l = linhaDe(x.animal_id);
      if (!l || l.efeito_inventario !== 0 || (l.papel || 'SUJEITO') !== 'SUJEITO') { erro('linha do bezerro ' + JSON.stringify(l)); return; }
      if (l.pasto_destino_id && l.pasto_destino_id !== cp.pasto_destino_id) erro('o bezerro foi para ' + l.pasto_destino_id + ', pedido ' + cp.pasto_destino_id);
      if (!!l.pasto_destino_id !== !!l.pasto_origem_id) erro('movimento da desmama sem origem ou sem destino ' + JSON.stringify([l.pasto_origem_id, l.pasto_destino_id]));
      // Rodada 2 da segunda convergência (achado 4): o pasto informado fica gravado também quando o bezerro já estava nele
      // (origem = destino, sem estada nova) — o dado digitado não some, e a linha do tempo confere a origem.
      if (cp.pasto_destino_id && !l.pasto_destino_id && presenca(S, x.animal_id, cp.event_date).pasto === cp.pasto_destino_id) erro('o bezerro já estava no pasto informado, que não ficou gravado na linha dele');
      if (l.pasto_destino_id && l.pasto_origem_id === l.pasto_destino_id) contar('desmama: pasto informado gravado com o bezerro já nele');
      const p = pes.filter((y) => y.animal_id === x.animal_id);
      const kg = typeof x.peso === 'number' ? x.peso : null;
      if ((l.peso === undefined || l.peso === '' ? null : l.peso) !== kg) erro('peso na linha ' + l.peso + ', pedido ' + kg);
      if (kg === null ? p.length : p.length !== 1 || p[0].peso_kg !== kg || p[0].tipo !== 'DESMAMA' || p[0].data_pesagem !== cp.event_date || p[0].metodo !== (cp.metodo_pesagem || 'BALANCA')) erro('pesagem da desmama ' + JSON.stringify(p.map((y) => [y.peso_kg, y.tipo, y.metodo])) + ', pedido ' + kg);
      const a = S.animais.get(x.animal_id) || {};
      if (a.mae_id) maes.add(a.mae_id);
    });
    // As mães: a linha MATRIZ e o registro DESMAMA uma vez por mãe (só as do rebanho na data).
    const matrizes = lsE.filter((l) => l.papel === 'MATRIZ');
    const regs = S.t.REPRODUCAO.filter((r) => r.event_id === eid);
    matrizes.forEach((l) => {
      if (!maes.has(l.animal_id) || l.efeito_inventario !== 0) erro('linha MATRIZ de quem não é mãe dos bezerros: ' + l.animal_id);
      if (regs.filter((r) => r.animal_id === l.animal_id && r.tipo_evento === 'DESMAMA' && r.data === cp.event_date).length !== 1) erro('a mãe ' + l.animal_id + ' sem o registro DESMAMA');
    });
    if (regs.length !== matrizes.length || new Set(matrizes.map((l) => l.animal_id)).size !== matrizes.length) erro(regs.length + ' registros DESMAMA para ' + matrizes.length + ' linhas de mãe');
    if (lsE.length !== d.animais.length + matrizes.length) erro(lsE.length + ' linhas no evento');
    if (S.t.FINANCEIRO.some((f) => f.event_id === eid)) erro('desmama com lançamento financeiro');
  },
});
registrarTipo('CASTRACAO', {
  peso: () => 3,
  propor: (c) => {
    const { S, rnd, D } = c;
    const ids = animaisPara(S, rnd, D, rnd() < 0.7 ? 1 : 3, (id, p) => p.dia && ((S.animais.get(id) || {}).sexo === 'M' || rnd() < 0.05));
    if (!ids.length) return null;
    return { tipo: 'CASTRACAO', data: rnd() < 0.4 ? dataPara(S, rnd, ids) : D, ids, metodo: rnd() < 0.5 ? sorteio(rnd, ['Cirúrgica', 'Burdizzo', ' Elástico ']) : null, custo: custoManejo(rnd) };
  },
  montar: (sis, s) => {
    const campos = { event_date: s.data };
    if (s.metodo) campos.metodo = s.metodo;
    camposDoCusto(sis, campos, s.custo);
    return { tipo: 'CASTRACAO', campos, animais: linhasDosIds(s) };
  },
  animais: (s) => s.ids,
  mutarAnimais: mutarIds,
  mutarValores: (c) => { c.s.custo = c.s.custo && c.rnd() < 0.5 ? null : { valor: sorteio(c.rnd, [3, 12000]), vezes: null }; },
  mutarOutro: (c) => { c.s.metodo = c.s.metodo ? null : 'Burdizzo'; },
  doGravado: (c, e) => {
    const ls = c.S.t.EVENTO_ANIMAIS.filter((l) => l.event_id === e.event_id);
    if (!ls.length) return null;
    return { tipo: 'CASTRACAO', data: c.data, ids: ls.map((l) => l.animal_id), metodo: (e.payload_json || {}).metodo || null, custo: custoDoGravado(c.S, e) };
  },
  efeito: (c) => {
    const { d, S, E, erro, linhaDe, lsE } = c;
    const cp = d.campos;
    d.animais.forEach((x) => {
      const l = linhaDe(x.animal_id);
      if (!l || l.efeito_inventario !== 0 || (l.papel || 'SUJEITO') !== 'SUJEITO') erro('linha da castração ' + JSON.stringify(l));
      const a = S.animais.get(x.animal_id) || {};
      if (a.sexo !== 'M') erro('castração aceita de quem não é macho');
      if (a.castrado !== true || a.reprodutor !== false) erro(a.codigo_interno + ' castrado ' + a.castrado + ', reprodutor ' + a.reprodutor + ' depois da castração');
    });
    if (lsE.length !== d.animais.length) erro(lsE.length + ' linhas no evento');
    const metodo = typeof cp.metodo === 'string' && cp.metodo.trim() ? cp.metodo.trim() : null;
    if (((E.payload_json || {}).metodo || null) !== metodo) erro('método gravado ' + (E.payload_json || {}).metodo + ', pedido ' + metodo);
    efeitoDespesa(c, d.animais.map((x) => x.animal_id));
  },
});
registrarTipo('OCORRENCIA', {
  peso: () => 2,
  propor: (c) => {
    const { S, rnd, D } = c;
    const ids = animaisPara(S, rnd, D, rnd() < 0.7 ? 1 : 3, (id, p) => p.dia);
    if (!ids.length) return null;
    return { tipo: 'OCORRENCIA', data: rnd() < 0.4 ? dataPara(S, rnd, ids) : D, ids, oc: sorteio(rnd, TIPOS_OCORRENCIA), desc: rnd() < 0.04 ? '' : sorteio(rnd, ['Mancando', 'Cortou a pata na cerca']), custo: custoManejo(rnd) };
  },
  montar: (sis, s) => {
    const campos = { event_date: s.data, tipo_ocorrencia: s.oc, description: s.desc };
    camposDoCusto(sis, campos, s.custo);
    return { tipo: 'OCORRENCIA', campos, animais: linhasDosIds(s) };
  },
  animais: (s) => s.ids,
  mutarAnimais: mutarIds,
  mutarValores: (c) => { c.s.custo = c.s.custo && c.rnd() < 0.5 ? null : { valor: sorteio(c.rnd, [5, 800]), vezes: null }; },
  mutarOutro: (c) => { if (c.rnd() < 0.5) c.s.oc = sorteio(c.rnd, ['OBSERVACAO', 'LESAO'].filter((v) => v !== c.s.oc)); else c.s.desc = 'Ferida no casco'; },
  doGravado: (c, e) => {
    const ls = c.S.t.EVENTO_ANIMAIS.filter((l) => l.event_id === e.event_id);
    if (!ls.length) return null;
    return { tipo: 'OCORRENCIA', data: c.data, ids: ls.map((l) => l.animal_id), oc: (e.payload_json || {}).tipo_ocorrencia || 'OBSERVACAO', desc: e.description || 'Ocorrência', custo: custoDoGravado(c.S, e) };
  },
  efeito: (c) => {
    const { d, E, erro, linhaDe, lsE } = c;
    const cp = d.campos;
    d.animais.forEach((x) => { const l = linhaDe(x.animal_id); if (!l || l.efeito_inventario !== 0 || (l.papel || 'SUJEITO') !== 'SUJEITO' || l.pasto_destino_id) erro('linha da ocorrência ' + JSON.stringify(l)); });
    if (lsE.length !== d.animais.length) erro(lsE.length + ' linhas no evento');
    if (((E.payload_json || {}).tipo_ocorrencia || null) !== cp.tipo_ocorrencia || E.description !== cp.description) erro('ocorrência gravada ' + JSON.stringify([(E.payload_json || {}).tipo_ocorrencia, E.description]) + ', pedida ' + JSON.stringify([cp.tipo_ocorrencia, cp.description]));
    efeitoDespesa(c, d.animais.map((x) => x.animal_id));
  },
});

// --- Fase 4, E4.1 (CONTRATOS, seção 56): o lançamento financeiro avulso ---
const NATUREZAS_AVULSO = ['CUSTEIO', 'OUTRA_RECEITA', 'NAO_OPERACIONAL'];
/** As parcelas e o período do avulso: em aberto ou já pagas (às vezes antes da competência ou no futuro: recusadas). */
function preencherAvulso(S, rnd, s, P) {
  const conta = S.t.PLANO_CONTAS.find((x) => x.conta_id === s.conta) || {};
  const n = 1 + Math.floor(rnd() * 3);
  s.parcelas = [];
  for (let i = 0; i < n; i++) {
    const p = { venc: somaDias(s.data, sorteio(rnd, [0, 10, 31, 90, -3])) };
    if (rnd() < 0.3) {
      const x = rnd();
      p.pago = x < 0.05 ? somaDias(s.data, -1) : x < 0.08 ? somaDias(HOJE, 1) : sorteio(rnd, [s.data, somaDias(s.data, 3), HOJE]);
      if (p.pago > HOJE && x >= 0.08) p.pago = HOJE;
    }
    s.parcelas.push(p);
  }
  const arrend = conta.codigo === 'ARRENDAMENTO_PASTO';
  delete s.ini; delete s.fim; delete s.pasto;
  if ((arrend && rnd() < 0.9) || ((conta.natureza === 'CUSTEIO' || conta.natureza === 'OUTRA_RECEITA') && rnd() < 0.3) || rnd() < 0.03) {
    s.ini = rnd() < 0.05 ? somaDias(s.data, -2) : somaDias(s.data, sorteio(rnd, [0, 0, 5]));
    s.fim = somaDias(s.ini, sorteio(rnd, [0, 29, 89, 364]));
  }
  // Revisão da Fase 4, rodada 1 (achado 20): o arrendamento é de um pasto arrendado, pago ao arrendador — o gerador prefere o pasto
  // arrendado (o mesmo sorteio) e, sem parceiro, o arrendador dele; às vezes sai do pasto próprio (PASTO_NAO_ARRENDADO).
  const arrendados = P.filter((id) => (S.t.PASTOS.find((x) => x.pasture_id === id) || {}).posse === 'ARRENDADO');
  if ((arrend && rnd() < 0.9) || rnd() < 0.2) s.pasto = sorteio(rnd, arrend && arrendados.length ? arrendados : P);
  if (arrend && s.pasto && !s.parceiro) s.parceiro = (S.t.PASTOS.find((x) => x.pasture_id === s.pasto) || {}).arrendador_id || undefined;
}
registrarTipo('LANCAMENTO_FINANCEIRO', {
  peso: () => 4,
  propor: (c) => {
    const { sis, S, rnd, D, P } = c;
    const marco = S.marco || D0;
    const data = D < marco ? marco : D;
    const boas = S.t.PLANO_CONTAS.filter((x) => x.ativo !== false && NATUREZAS_AVULSO.indexOf(x.natureza) >= 0);
    const ruins = S.t.PLANO_CONTAS.filter((x) => NATUREZAS_AVULSO.indexOf(x.natureza) < 0);
    const conta = rnd() < 0.05 ? sorteio(rnd, ruins) : rnd() < 0.15 ? S.t.PLANO_CONTAS.find((x) => x.codigo === 'ARRENDAMENTO_PASTO') : sorteio(rnd, boas);
    if (!conta) return null;
    const s = { tipo: 'LANCAMENTO_FINANCEIRO', data, conta: conta.conta_id, valor: sorteio(rnd, [1, 999, 45000, 123457]) };
    if (rnd() < 0.4) s.parceiro = sorteio(rnd, Object.values(sis.parceiros));
    if (rnd() < 0.3) s.descricao = sorteio(rnd, ['Diesel', 'Salário', 'Conta de luz', 'Aporte do sócio']);
    preencherAvulso(S, rnd, s, P);
    return s;
  },
  montar: (sis, s) => {
    const campos = { event_date: s.data, conta_id: s.conta, valor: s.valor };
    if (s.descricao) campos.descricao = s.descricao;
    if (s.parceiro) campos.partner_id = s.parceiro;
    if (s.ini) { campos.competencia_inicio = s.ini; campos.competencia_fim = s.fim; }
    if (s.pasto) campos.pasture_id = s.pasto;
    // Fuzz das Fases 1 a 4, passada 1: o custo de um registro de negócio cobrado depois (o registro a que se refere).
    if (s.ref) campos.ref_event_id = s.ref;
    return { tipo: 'LANCAMENTO_FINANCEIRO', campos, parcelas: s.parcelas.map((p) => Object.assign({ data_vencimento: p.venc }, p.valor ? { valor: p.valor } : {}, p.pago ? { pago_em: p.pago } : {})) };
  },
  animais: () => [],
  // A correção pelas linhas gravadas: o lançamento e as parcelas que valem (a baixa vai pelo transporte).
  doGravado: (c, e) => {
    const { S, data } = c;
    const f = S.t.FINANCEIRO.find((x) => x.event_id === e.event_id);
    if (!f) return null;
    const ps = S.t.PARCELAS.filter((x) => x.financial_id === f.financial_id && x.status !== 'CANCELADA').sort((a, b) => a.parcela_num - b.parcela_num || cmp(a.data_vencimento, b.data_vencimento));
    const s = { tipo: 'LANCAMENTO_FINANCEIRO', data, conta: f.conta_id, valor: f.valor, parcelas: ps.map((x) => ({ venc: x.data_vencimento, valor: ps.length > 1 ? x.valor : null })) };
    if (f.descricao) s.descricao = f.descricao;
    if (f.partner_id) s.parceiro = f.partner_id;
    if (f.competencia_inicio) { s.ini = f.competencia_inicio; s.fim = f.competencia_fim; }
    if (f.pasture_id) s.pasto = f.pasture_id;
    if (f.ref_event_id) s.ref = f.ref_event_id;
    return s;
  },
  mutarValores: (c) => { const { s, S, rnd, P } = c; s.valor = sorteio(rnd, [2, 1000, 45000, 99999]); preencherAvulso(S, rnd, s, P); },
  mutarOutro: (c) => {
    const { s, S, rnd } = c;
    if (rnd() < 0.6) { const b = S.t.PLANO_CONTAS.filter((x) => NATUREZAS_AVULSO.indexOf(x.natureza) >= 0); s.conta = sorteio(rnd, b).conta_id; }
    else if (s.ini) { delete s.ini; delete s.fim; } else { s.ini = s.data; s.fim = somaDias(s.data, 30); }
  },
  efeito: (c) => {
    const { d, S, E, eid, erro, lsE, cmd } = c;
    const cp = d.campos;
    if (lsE.length) erro('o lançamento avulso tem linhas de animal');
    const fins = S.t.FINANCEIRO.filter((f) => f.event_id === eid);
    const f = fins[0];
    const conta = S.t.PLANO_CONTAS.find((x) => x.conta_id === cp.conta_id) || {};
    if (fins.length !== 1 || f.conta_id !== cp.conta_id || f.valor !== cp.valor || f.natureza !== conta.natureza || f.data_competencia !== E.event_date) { erro('lançamento avulso gravado ' + JSON.stringify(fins.map((x) => [x.conta_id, x.valor, x.natureza, x.data_competencia]))); return; }
    if ((f.competencia_inicio || null) !== (cp.competencia_inicio || null) || (f.competencia_fim || null) !== (cp.competencia_fim || null) || (f.pasture_id || null) !== (cp.pasture_id || null)) erro('período ou pasto do avulso ' + JSON.stringify([f.competencia_inicio, f.competencia_fim, f.pasture_id]) + ', pedido ' + JSON.stringify([cp.competencia_inicio, cp.competencia_fim, cp.pasture_id]));
    if (NATUREZAS_AVULSO.indexOf(f.natureza) < 0) erro('avulso aceito na natureza ' + f.natureza);
    if ((f.ref_event_id || null) !== (cp.ref_event_id || null)) erro('o registro a que o avulso se refere é ' + f.ref_event_id + ', pedido ' + cp.ref_event_id);
    else if (cp.ref_event_id) contar('avulso: com o registro a que se refere');
    const ps = S.t.PARCELAS.filter((p) => p.financial_id === f.financial_id && p.status !== 'CANCELADA').sort((a, b) => a.parcela_num - b.parcela_num);
    if (ps.length !== d.parcelas.length || ps.reduce((t, p) => t + p.valor, 0) !== f.valor) erro('parcelas do avulso ' + JSON.stringify(ps.map((p) => p.valor)) + ' para ' + f.valor);
    d.parcelas.forEach((x, i) => {
      const p = ps[i];
      if (!p) return;
      if (x.pago_em && (p.status !== 'LIQUIDADA' || p.data_pagamento !== x.pago_em || p.valor_pago !== p.valor)) erro('a parcela ' + (i + 1) + ' pedida paga em ' + x.pago_em + ' está ' + p.status + ' ' + p.data_pagamento);
      if (p.status === 'LIQUIDADA' && p.data_pagamento < f.data_competencia) erro('parcela paga antes da competência');
      // A parcela sem "Já pago em" nasce aberta; na correção, a paga do original vem pelo transporte da baixa.
      if (!x.pago_em && p.status !== 'ABERTA' && cmd.rota !== 'evento.corrigir') erro('a parcela ' + (i + 1) + ' nasceu ' + p.status);
    });
    if (cmd.rota === 'evento.corrigir' && ps.some((p) => p.status === 'LIQUIDADA')) contar('baixa transportada na correção');
    if (E.total_value !== cp.valor) erro('valor do evento ' + E.total_value + ', pedido ' + cp.valor);
    contar('avulso: aceito');
  },
});

// --- RATEIO (Fase 4, E4.3; CONTRATOS, seção 57): o rateio de um lançamento que vale entre os animais — por cabeça, pelo peso, pelos
// dias de permanência, pelo valor de cada um ou pelo valor digitado; no rebanho, num pasto, entre os animais do registro ou os
// escolhidos; o arrendamento pelos padrões do servidor; o re-rateio (com e sem a justificativa), o valor em parte, a base zero e,
// às vezes, o pedido inválido (escopo fora do registro, critério fora do escopo, a soma do valor digitado que não fecha, o
// lançamento que não se rateia). O oráculo refaz a base e os centavos pelas linhas cruas, sem o código do servidor.
const CEM_TIPOS = ['COMPRA', 'VENDA', 'ENTRADA_INICIAL', 'MORTE', 'DESCARTE', 'SANIDADE'];
const NAO_RATEIA = ['ESTOQUE_INSUMOS', 'NAO_OPERACIONAL'];
const rateaveis = (S) => S.t.FINANCEIRO.filter((f) => S.vig.get(f.event_id) && NAO_RATEIA.indexOf(f.natureza) < 0 && !(S.ev.get(f.event_id) || {}).pre_marco_zero);
/** Os custos compartilhados (o avulso, o frete, o custo do manejo): os que não são 100% dos animais do próprio registro. */
const livresParaRatear = (S) => rateaveis(S).filter((x) => CEM_TIPOS.indexOf((S.ev.get(x.event_id) || {}).event_type) < 0 && x.natureza !== 'AQUISICAO_ANIMAIS');
/** O rateio que vale no lançamento numa data D (sem D, hoje), pelas linhas cruas: o do evento vigente mais adiante na ordem da cadeia. */
/**
 * O rateio do lançamento `fid` mudou um número do período fechado (até `ate`) entre o estado A e o S? (revisão da Fase 4, rodada 1,
 * achados 2, 11, 12 e 17; CONTRATOS, seção 64.2), pelas linhas cruas: em cada data da cadeia (de antes ou de depois) e na do
 * fechamento, até `ate` o rateio que vale nela é outro (o custo por animal de uma data fechada); depois de `ate`, o valor de um
 * animal que saiu do rebanho entre o primeiro dia a que o lançamento se refere (a competência, a data-base e o início do período
 * dos rateios) e `ate` é outro no rateio que vale nela (o custo e o resultado de quem saiu no período fechado, pedidos depois).
 * Devolve o porquê, ou null.
 */
function rateioMexeNoFechadoModelo(A, S, fid, ate) {
  const cadeia = (X) => X.t.RATEIOS.filter((r) => r.financial_id === fid && X.vig.get(r.event_id)).map((r) => {
    const e = X.ev.get(r.event_id);
    const al = {};
    X.t.ALOCACOES_FINANCEIRAS.forEach((a) => { if (a.rateio_id === r.rateio_id) al[a.animal_id] = (al[a.animal_id] || 0) + a.valor_alocado; });
    return { r, data: e.event_date, o: [X.raiz(e), e.event_seq], al };
  }).sort((x, y) => x.o[0] - y.o[0] || x.o[1] - y.o[1]);
  const ca = cadeia(A);
  const cs = cadeia(S);
  const valeEm = (c, d) => { let x = null; c.forEach((y) => { if (y.data <= d) x = y; }); return x; };
  const f = S.t.FINANCEIRO.find((x) => x.financial_id === fid) || A.t.FINANCEIRO.find((x) => x.financial_id === fid);
  let desde = f ? f.data_competencia : null;
  ca.concat(cs).forEach((c) => [c.r.data_base, c.r.periodo_inicio].forEach((x) => { if (x && (!desde || x < desde)) desde = x; }));
  const saiu = (id) => (S.porAnimal.get(id) || []).some((l) => l.efeito === -1 && !l.pre && l.data <= ate && (!desde || l.data >= desde));
  const datas = Array.from(new Set([ate].concat(ca.map((c) => c.data), cs.map((c) => c.data)))).sort();
  for (const d of datas) {
    const a = valeEm(ca, d);
    const b = valeEm(cs, d);
    const ia = a ? a.r.rateio_id : null;
    const ib = b ? b.r.rateio_id : null;
    if (ia === ib) continue;
    if (d <= ate) return 'o rateio que vale em ' + d + ' (fechado)';
    const va = a ? a.al : {};
    const vb = b ? b.al : {};
    const quem = Array.from(new Set(Object.keys(va).concat(Object.keys(vb)))).filter((id) => (va[id] || 0) !== (vb[id] || 0) && saiu(id));
    if (quem.length) return 'o custo de quem saiu no fechado (' + quem.join(', ') + ') no rateio que vale em ' + d;
  }
  return null;
}
function rateioModelo(S, fid, D) {
  const f = S.t.FINANCEIRO.find((x) => x.financial_id === fid);
  if (!f || !S.vig.get(f.event_id)) return null;
  let melhor = null;
  S.t.RATEIOS.forEach((r) => {
    if (r.financial_id !== fid || !S.vig.get(r.event_id)) return;
    const e = S.ev.get(r.event_id);
    if (D && e.event_date > D) return;
    const o = [S.raiz(e), e.event_seq];
    if (!melhor || o[0] > melhor.o[0] || (o[0] === melhor.o[0] && o[1] > melhor.o[1])) melhor = { r, o };
  });
  return melhor ? melhor.r : null;
}
/**
 * A versão que vale hoje de um registro, pelas linhas cruas (desenho-base 16.1; CONTRATOS, 62.4): o próprio evento quando vale;
 * senão, o substituto da correção que o anulou, seguindo a cadeia; null quando a cadeia termina num estorno ou num registro que
 * não vale (a importação desfeita, a operação que falhou).
 */
function versaoQueValeModelo(S, id) {
  let x = id;
  for (let g = 0; g < 1000 && x; g++) {
    if (S.vig.get(x)) return x;
    const prox = S.anuladoPor.get(x);
    const e = prox && S.ev.get(prox);
    if (!e || e.event_type === 'ESTORNO') return null;
    x = prox;
  }
  return null;
}
/** Os animais do registro a que o lançamento se refere (as linhas de sujeito do evento de negócio, na versão que vale hoje). */
function animaisDoRegistro(S, f) {
  const anc = versaoQueValeModelo(S, f.ref_event_id || f.event_id);
  const vistos = new Set();
  return S.t.EVENTO_ANIMAIS.filter((l) => l.event_id === anc && (!l.papel || l.papel === 'SUJEITO') && !vistos.has(l.animal_id) && vistos.add(l.animal_id));
}
/** Divide `total` centavos em n partes positivas (ou com a soma errada em 1 centavo, de propósito). */
function partesManual(rnd, total, n, errar) {
  const out = [];
  let resto = total;
  for (let i = 0; i < n; i++) {
    const v = i === n - 1 ? resto : Math.max(1, Math.min(resto - (n - 1 - i), Math.floor(total / n * (0.5 + rnd()))));
    out.push(v);
    resto -= v;
  }
  if (errar) out[0] += rnd() < 0.5 ? 1 : -1;
  return out.filter((v) => v > 0).length === out.length ? out : out.map((v) => Math.max(1, v));
}
function preencherRateio(S, rnd, s, f, P) {
  const conta = S.t.PLANO_CONTAS.find((x) => x.conta_id === f.conta_id) || {};
  const criador = S.ev.get(f.event_id) || {};
  const cem = CEM_TIPOS.indexOf(criador.event_type) >= 0 || f.natureza === 'AQUISICAO_ANIMAIS';
  const marco = S.marco || D0;
  ['criterio', 'escopo', 'pasto', 'cat', 'ini', 'fim', 'base', 'valor', 'lista'].forEach((k) => { delete s[k]; });
  if (conta.codigo === 'ARRENDAMENTO_PASTO' && rnd() < 0.85) {
    // Os padrões do servidor: os dias no pasto arrendado, no período do lançamento; às vezes o período em parte.
    if (rnd() < 0.25 && f.competencia_inicio) { s.ini = f.competencia_inicio; s.fim = somaDias(f.competencia_inicio, Math.floor(rnd() * 20)); s.criterio = 'DIAS_PERMANENCIA'; s.escopo = 'PASTO'; s.pasto = f.pasture_id; }
    return;
  }
  const regs = animaisDoRegistro(S, f);
  if (cem || (regs.length && rnd() < 0.3)) {
    s.escopo = cem && rnd() < 0.05 ? 'REBANHO' : 'EVENTO';
    // O critério que as linhas do registro permitem (o peso, o valor, a carcaça de cada um), e às vezes o que não permitem.
    const temPeso = regs.length > 0 && regs.every((l) => l.peso > 0);
    const temValor = regs.some((l) => l.valor_individual > 0);
    const temCarcaca = regs.length > 0 && regs.every((l) => l.peso_carcaca_kg > 0);
    s.criterio = pesado(rnd, [['CABECAS', 3], ['PESO_VIVO', temPeso ? 2 : 0.08], ['VALOR_INDIVIDUAL', temValor ? 1.5 : 0.08], ['MANUAL', 1.5], ['PESO_CARCACA', temCarcaca ? 1.5 : 0.04], ['DIAS_PERMANENCIA', 0.05]]);
    if (s.criterio === 'MANUAL') {
      const ids = alguns(rnd, regs.map((l) => l.animal_id), Math.max(1, regs.length));
      const vs = partesManual(rnd, f.valor, ids.length, rnd() < 0.06);
      s.lista = ids.map((id, i) => ({ id, valor: vs[i] }));
    }
    if (!cem && rnd() < 0.15) s.valor = Math.max(1, Math.floor(f.valor * rnd()));
    if (s.escopo === 'REBANHO') s.base = s.data;
    return;
  }
  s.escopo = pesado(rnd, [['REBANHO', 3], ['PASTO', 3], ['LISTA', 2.5], ['CATEGORIA', 0.6]]);
  s.criterio = pesado(rnd, s.escopo === 'LISTA' ? [['CABECAS', 2], ['PESO_VIVO', 1], ['DIAS_PERMANENCIA', 2], ['MANUAL', 1.5]] : [['CABECAS', 2], ['PESO_VIVO', 1], ['DIAS_PERMANENCIA', 2.5], ['MANUAL', 0.05]]);
  if (s.escopo === 'PASTO') s.pasto = f.pasture_id && rnd() < 0.5 ? f.pasture_id : sorteio(rnd, P);
  if (s.escopo === 'CATEGORIA') s.cat = (sorteio(rnd, S.t.CATEGORIAS) || {}).category_id;
  if (s.criterio === 'DIAS_PERMANENCIA') {
    if (f.competencia_inicio && rnd() < 0.5) { if (rnd() < 0.3) { s.ini = f.competencia_inicio; s.fim = f.competencia_fim; } }
    else {
      const ini = rnd() < 0.1 ? somaDias(marco, -15) : somaDias(marco, Math.floor(rnd() * Math.max(1, Math.round((Date.parse(HOJE) - Date.parse(marco)) / 86400000))));
      s.ini = ini;
      s.fim = rnd() < 0.05 ? somaDias(ini, -1) : somaDias(ini, sorteio(rnd, [0, 9, 29, 59, 120]));
    }
  } else if (rnd() < 0.7) {
    const dias = Math.max(0, Math.round((Date.parse(s.data) - Date.parse(f.data_competencia)) / 86400000));
    s.base = rnd() < 0.04 ? somaDias(marco, -2) : somaDias(f.data_competencia, Math.floor(rnd() * (dias + 1)));
  }
  if (s.escopo === 'LISTA' || s.criterio === 'MANUAL') {
    const D = s.base || f.data_competencia;
    const presentes = MOVEIS(S).filter((id) => s.criterio === 'DIAS_PERMANENCIA' ? true : presenca(S, id, D).fim);
    const ids = alguns(rnd, rnd() < 0.08 ? MOVEIS(S) : presentes.length ? presentes : MOVEIS(S), 1 + Math.floor(rnd() * 4));
    if (!ids.length) return;
    const T = f.valor;
    const vs = s.criterio === 'MANUAL' ? partesManual(rnd, T, ids.length, rnd() < 0.06) : null;
    s.lista = ids.map((id, i) => (vs ? { id, valor: vs[i] } : { id }));
  }
  if (s.criterio !== 'MANUAL' && rnd() < 0.15) s.valor = Math.max(1, Math.floor(f.valor * rnd()));
}
registrarTipo('RATEIO', {
  peso: (S) => (livresParaRatear(S).length ? 12 : rateaveis(S).length ? 5 : 0),
  propor: (c) => {
    const { S, rnd, P } = c;
    const lista = rateaveis(S);
    // Mais vezes o custo compartilhado (o avulso, o frete, o custo do manejo) que o lançamento do próprio registro (100%).
    const livres = livresParaRatear(S);
    const f = rnd() < 0.04 ? sorteio(rnd, S.t.FINANCEIRO) : livres.length && rnd() < 0.65 ? sorteio(rnd, livres) : sorteio(rnd, lista);
    if (!f) return null;
    const marco = S.marco || D0;
    const desde = f.data_competencia > marco ? f.data_competencia : marco;
    const x = rnd();
    const data = x < 0.03 ? somaDias(f.data_competencia, -1) : x < 0.25 ? desde : x < 0.45 ? HOJE : somaDias(desde, Math.floor(rnd() * (Math.max(0, Math.round((Date.parse(HOJE) - Date.parse(desde)) / 86400000)) + 1)));
    const s = { tipo: 'RATEIO', data: data > HOJE ? HOJE : data, fin: f.financial_id };
    preencherRateio(S, rnd, s, f, P);
    const ja = !!rateioModelo(S, f.financial_id);
    if ((ja || s.criterio === 'MANUAL') ? rnd() < 0.93 : rnd() < 0.2) s.just = sorteio(rnd, ['Rateio conferido com o vaqueiro', 'O custo é de todos', 'Corrigindo a divisão']);
    return s;
  },
  montar: (sis, s) => {
    const campos = { event_date: s.data, financial_id: s.fin };
    if (s.criterio) campos.criterio = s.criterio;
    if (s.escopo) campos.escopo_tipo = s.escopo;
    if (s.pasto) campos.pasture_id = s.pasto;
    if (s.cat) campos.category_id = s.cat;
    if (s.ini) { campos.periodo_inicio = s.ini; campos.periodo_fim = s.fim; }
    if (s.base) campos.data_base = s.base;
    if (s.valor) campos.valor = s.valor;
    if (s.just) campos.justificativa_rateio = s.just;
    if (s.notas) campos.notes = s.notas;
    const d = { tipo: 'RATEIO', campos };
    if (s.lista && s.lista.length) d.animais_rateio = s.lista.map((x) => (x.valor !== undefined ? { animal_id: x.id, valor: x.valor } : { animal_id: x.id }));
    return d;
  },
  animais: (s) => (s.lista || []).map((x) => x.id),
  mudaData: true,
  // A correção pelas linhas gravadas: o pedido do rateio (o critério pedido do payload, o escopo, o período, a data-base, os
  // animais escolhidos e o valor de cada um no digitado).
  doGravado: (c, e) => {
    const { S, data } = c;
    const r = S.t.RATEIOS.find((x) => x.event_id === e.event_id);
    if (!r) return null;
    const f = S.t.FINANCEIRO.find((x) => x.financial_id === r.financial_id) || {};
    const crit = (e.payload_json && e.payload_json.criterio_pedido) || r.criterio;
    const s = { tipo: 'RATEIO', data, fin: r.financial_id, criterio: crit, escopo: r.escopo_tipo };
    if (r.escopo_tipo === 'PASTO') s.pasto = r.escopo_ref;
    if (r.escopo_tipo === 'CATEGORIA') s.cat = r.escopo_ref;
    if (r.periodo_inicio && !(r.periodo_inicio === f.competencia_inicio && r.periodo_fim === f.competencia_fim)) { s.ini = r.periodo_inicio; s.fim = r.periodo_fim; }
    if (r.escopo_tipo !== 'EVENTO' && r.data_base && r.data_base !== f.data_competencia) s.base = r.data_base;
    if (r.total_alocado > 0 && r.total_alocado !== f.valor) s.valor = r.total_alocado;
    const j = (r.justificativa || '').replace(/^Base zero: .*?\.(?: |$)/, '');
    if (j) s.just = j;
    if (r.escopo_tipo === 'LISTA' || crit === 'MANUAL') s.lista = S.t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === r.rateio_id).map((a) => (crit === 'MANUAL' ? { id: a.animal_id, valor: a.valor_alocado } : { id: a.animal_id }));
    return s;
  },
  mutarValores: (c) => {
    const { s, S, rnd, P } = c;
    const f = S.t.FINANCEIRO.find((x) => x.financial_id === s.fin);
    if (f) preencherRateio(S, rnd, s, f, P);
  },
  mutarAnimais: (c) => {
    const { s, S, rnd } = c;
    if (!s.lista || !s.lista.length) return;
    if (rnd() < 0.5 && s.lista.length > 1) s.lista.pop();
    else { const id = sorteio(rnd, MOVEIS(S)); if (id && !s.lista.some((x) => x.id === id)) s.lista.push(s.criterio === 'MANUAL' ? { id, valor: 1 } : { id }); }
  },
  mutarOutro: (c) => { const { s, rnd } = c; if (rnd() < 0.5) s.notas = 'Conferido no caderno'; else s.just = 'Divisão revista'; },
  efeito: (c) => efeitoRateio(c),
});
/** O maior resto em centavos (05, seção 4.5), reescrito sem o código do servidor: bases em décimos de milésimo, BigInt. */
function maiorResto(total, itens) {
  const b = itens.map((x) => BigInt(Math.round(x.base * 10000)));
  const B = b.reduce((t, v) => t + v, 0n);
  if (B === 0n) return itens.map(() => 0);
  const T = BigInt(total);
  const q = b.map((v) => (T * v) / B);
  const r = b.map((v, i) => T * v - q[i] * B);
  let sobra = T - q.reduce((t, v) => t + v, 0n);
  const ordem = itens.map((x, i) => i).sort((i, j) => (r[j] > r[i] ? 1 : r[j] < r[i] ? -1 : 0) || (b[j] > b[i] ? 1 : b[j] < b[i] ? -1 : 0) || cmp(itens[i].chave, itens[j].chave));
  const out = q.map((v) => Number(v));
  for (let k = 0; sobra > 0n; k++, sobra--) out[ordem[k]] += 1;
  return out;
}
/** As estadas de um animal pelas linhas vigentes: [{ini, fim (exclusivo, null aberto), pasto}], o dia da entrada conta, o da saída não. */
function estadasModelo(S, id) {
  const out = [];
  let atual = null;
  S.linhasDe(id).forEach((l) => {
    if (DE_FATO(l)) return;
    if (l.efeito === -1) { if (atual) { atual.fim = l.data; atual = null; } return; }
    if (l.efeito === 1 || l.destino) {
      if (atual) atual.fim = l.data;
      atual = { ini: l.data, fim: null, pasto: l.destino || (atual ? atual.pasto : null) };
      out.push(atual);
    }
  });
  return out.filter((x) => x.fim === null || x.fim > x.ini);
}
function diasModelo(S, id, ini, fim, pasto) {
  const marco = S.marco || D0;
  const de = ini > marco ? ini : marco;
  const ate = somaDias(fim, 1);
  return estadasModelo(S, id).reduce((t, x) => {
    if (pasto && x.pasto !== pasto) return t;
    const a = x.ini > de ? x.ini : de;
    const b = x.fim === null || x.fim > ate ? ate : x.fim;
    return t + (a < b ? Math.round((Date.parse(b) - Date.parse(a)) / 86400000) : 0);
  }, 0);
}
/** O peso vigente na data, quando o modelo o sabe sem a categoria: a última pesagem pesada (balança, fita, média) dentro da validade. */
function pesoModelo(S, id, D) {
  const validade = Number(S.config.get('peso_validade_dias') || 180);
  let ult = null;
  S.t.PESAGENS.forEach((p) => {
    if (p.animal_id !== id || !S.vig.get(p.event_id) || p.data_pesagem > D) return;
    const e = S.ev.get(p.event_id);
    const o = [p.data_pesagem, S.raiz(e), e.event_seq];
    if (!ult || cmp(o[0], ult.o[0]) > 0 || (o[0] === ult.o[0] && (o[1] > ult.o[1] || (o[1] === ult.o[1] && o[2] >= ult.o[2])))) ult = { o, p };
  });
  if (!ult || ult.p.metodo === 'ESTIMATIVA_VISUAL') return null;
  return Math.round((Date.parse(D) - Date.parse(ult.p.data_pesagem)) / 86400000) <= validade ? ult.p.peso_kg : null;
}
function efeitoRateio(c) {
  const { d, S, A, E, eid, erro, lsE, cmd } = c;
  const cp = d.campos;
  if (lsE.length) erro('o rateio tem linhas de animal');
  if (S.t.FINANCEIRO.some((f) => f.event_id === eid)) erro('o rateio gravou lançamento');
  const rats = S.t.RATEIOS.filter((r) => r.event_id === eid);
  if (rats.length !== 1) { erro(rats.length + ' linhas de rateio'); return; }
  const r = rats[0];
  const f = S.t.FINANCEIRO.find((x) => x.financial_id === cp.financial_id);
  if (!f || r.financial_id !== cp.financial_id) { erro('rateio de outro lançamento'); return; }
  const allocs = S.t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === r.rateio_id);
  const soma = allocs.reduce((t, a) => t + a.valor_alocado, 0);
  if (soma !== r.total_alocado) erro('Σ alocado ' + soma + ' ≠ total ' + r.total_alocado);
  if ((E.total_value === undefined ? null : E.total_value) !== (r.total_alocado > 0 ? r.total_alocado : null)) erro('valor do evento ' + E.total_value + ', distribuído ' + r.total_alocado);
  const T = typeof cp.valor === 'number' ? cp.valor : f.valor;
  if (allocs.length && r.total_alocado !== T) erro('distribuído ' + r.total_alocado + ', valor a ratear ' + T);
  if (!allocs.length && !/^Base zero: /.test(r.justificativa || '')) erro('nada distribuído sem o motivo da base zero');
  if (allocs.length === 1 !== (r.criterio === 'DIRETO')) erro('critério ' + r.criterio + ' com ' + allocs.length + ' animal(is)');
  // O rateio novo vale hoje (o substituto de um rateio antigo fica no lugar dele: o re-rateio posterior continua valendo).
  if (cmd.rota === 'evento.registrar' && (rateioModelo(S, f.financial_id) || {}).rateio_id !== r.rateio_id) erro('o rateio registrado não é o que vale no lançamento');
  // Os padrões do servidor e a base refeita pelas linhas cruas.
  const conta = S.t.PLANO_CONTAS.find((x) => x.conta_id === f.conta_id) || {};
  const criador = S.ev.get(f.event_id) || {};
  const cem = CEM_TIPOS.indexOf(criador.event_type) >= 0 || f.natureza === 'AQUISICAO_ANIMAIS';
  const arrend = conta.codigo === 'ARRENDAMENTO_PASTO';
  const crit = cp.criterio || (arrend ? 'DIAS_PERMANENCIA' : null);
  const escopo = cp.escopo_tipo || (arrend ? 'PASTO' : cem ? 'EVENTO' : null);
  const critGravado = (E.payload_json && E.payload_json.criterio_pedido) || r.criterio;
  if (critGravado !== crit || r.escopo_tipo !== escopo) { erro('critério × escopo gravados ' + critGravado + '/' + r.escopo_tipo + ', pedidos ' + crit + '/' + escopo); return; }
  if (arrend && (crit !== 'DIAS_PERMANENCIA' || escopo !== 'PASTO' || r.escopo_ref !== f.pasture_id)) erro('arrendamento rateado fora dos dias no pasto arrendado');
  if (cem && (escopo !== 'EVENTO' || r.total_alocado !== f.valor)) erro('lançamento do próprio registro rateado fora dele ou em parte');
  const anc = f.ref_event_id || f.event_id;
  const ini = crit === 'DIAS_PERMANENCIA' ? cp.periodo_inicio || f.competencia_inicio : null;
  const fim = crit === 'DIAS_PERMANENCIA' ? cp.periodo_fim || f.competencia_fim : null;
  const D = escopo === 'EVENTO' ? (S.ev.get(anc) || {}).event_date : crit === 'DIAS_PERMANENCIA' ? null : cp.data_base || f.data_competencia;
  if ((r.periodo_inicio || null) !== (ini || null) || (r.periodo_fim || null) !== (fim || null) || (r.data_base || null) !== (D || null)) erro('período ou data-base gravados ' + JSON.stringify([r.periodo_inicio, r.periodo_fim, r.data_base]) + ', esperados ' + JSON.stringify([ini, fim, D]));
  const ref = escopo === 'EVENTO' ? anc : escopo === 'PASTO' ? cp.pasture_id || f.pasture_id : escopo === 'CATEGORIA' ? cp.category_id || f.categoria_animal_id : null;
  if ((r.escopo_ref || null) !== (ref || null)) erro('referência do escopo ' + r.escopo_ref + ', esperada ' + ref);
  // A base de cada animal: na correção com as mesmas entradas, a do original (CONTRATOS, seção 57); senão, a das linhas cruas.
  let esperado = null;
  const orig = cmd.rota === 'evento.corrigir' ? A.t.RATEIOS.find((x) => x.event_id === d.event_id) : null;
  // Fuzz das Fases 1 a 4, passada 1: no MANUAL, a entrada é também o valor digitado de cada animal (CONTRATOS, 61.4).
  const manual = crit === 'MANUAL';
  const lista = (d.animais_rateio || []).map((x) => x.animal_id + (manual ? ':' + x.valor : '')).sort().join('|');
  if (orig) {
    const eo = A.ev.get(d.event_id) || {};
    const critO = (eo.payload_json && eo.payload_json.criterio_pedido) || orig.criterio;
    const listaO = A.t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === orig.rateio_id).map((a) => a.animal_id + (manual ? ':' + a.valor_alocado : '')).sort().join('|');
    const mesmo = orig.financial_id === r.financial_id && critO === crit && orig.escopo_tipo === escopo && (orig.escopo_ref || null) === (ref || null) && (orig.periodo_inicio || null) === (ini || null) && (orig.periodo_fim || null) === (fim || null) && (orig.data_base || null) === (D || null) && ((escopo !== 'LISTA' && !manual) || listaO === lista);
    if (mesmo) { esperado = new Map(A.t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === orig.rateio_id).map((a) => [a.animal_id, a.base_valor])); contar('rateio: base congelada na correção' + (manual ? ' (valor digitado)' : '')); }
  }
  if (!esperado) {
    esperado = new Map();
    const marco = S.marco || D0;
    if (escopo === 'EVENTO') {
      animaisDoRegistro(S, f).forEach((l) => {
        const b = crit === 'CABECAS' ? 1 : crit === 'PESO_VIVO' ? l.peso : crit === 'PESO_CARCACA' ? l.peso_carcaca_kg : crit === 'VALOR_INDIVIDUAL' ? (l.valor_individual > 0 ? l.valor_individual / 100 : null) : crit === 'MANUAL' ? ((d.animais_rateio || []).find((x) => x.animal_id === l.animal_id) || {}).valor / 100 : null;
        if (typeof b === 'number' && b > 0) esperado.set(l.animal_id, b);
      });
    } else if (crit === 'DIAS_PERMANENCIA') {
      if (escopo === 'CATEGORIA') esperado = null;
      else {
        const ids = escopo === 'LISTA' ? (d.animais_rateio || []).map((x) => x.animal_id) : MOVEIS(S);
        ids.forEach((id) => { const n = diasModelo(S, id, ini, fim, escopo === 'PASTO' ? ref : null); if (n > 0) esperado.set(id, n); });
        if (fim < marco) esperado = null;
      }
    } else {
      const ids = escopo === 'LISTA' || crit === 'MANUAL' ? (d.animais_rateio || []).map((x) => x.animal_id) : MOVEIS(S).filter((id) => { const p = presenca(S, id, D); return p.fim && (escopo !== 'PASTO' || p.pasto === ref); });
      if (escopo === 'CATEGORIA') esperado = null;
      else ids.forEach((id) => {
        if (crit === 'CABECAS') esperado.set(id, 1);
        else if (crit === 'MANUAL') esperado.set(id, ((d.animais_rateio || []).find((x) => x.animal_id === id) || {}).valor / 100);
        else { const kg = pesoModelo(S, id, D); esperado.set(id, kg === null ? undefined : kg); }
      });
    }
  }
  if (!esperado) { contar('rateio: base da categoria (só as somas)'); return; }
  const gravadas = new Map(allocs.map((a) => [a.animal_id, a.base_valor]));
  const ids = Array.from(new Set(Array.from(esperado.keys()).concat(Array.from(gravadas.keys())))).sort();
  if (Array.from(esperado.keys()).sort().join('|') !== Array.from(gravadas.keys()).sort().join('|')) { erro('animais do rateio ' + JSON.stringify(Array.from(gravadas.keys()).sort()) + ', esperados ' + JSON.stringify(Array.from(esperado.keys()).sort())); return; }
  const direto = allocs.length === 1;
  ids.forEach((id) => {
    const e = esperado.get(id);
    if (e === undefined || direto) return; // o peso estimado (a referência da categoria) e o direto (a base é o valor)
    if (Math.abs(e - gravadas.get(id)) > 1e-9) erro('base de ' + (S.animais.get(id) || {}).codigo_interno + ' ' + gravadas.get(id) + ', esperada ' + e);
  });
  if (direto) { if (allocs[0].valor_alocado !== T) erro('o direto não recebeu o valor inteiro'); contar('rateio: direto conferido'); return; }
  // Os centavos pelo maior resto, desempate maior base e menor código interno, com as bases gravadas.
  const itens = allocs.map((a) => ({ id: a.animal_id, base: a.base_valor, chave: (S.animais.get(a.animal_id) || {}).codigo_interno || a.animal_id }));
  const valores = maiorResto(T, itens);
  itens.forEach((x, i) => { const a = allocs.find((y) => y.animal_id === x.id); if (a.valor_alocado !== valores[i]) erro('centavos de ' + x.chave + ' ' + a.valor_alocado + ', pelo maior resto ' + valores[i]); });
  contar('rateio: aceito');
  contar('rateio: ' + crit + ' ' + escopo);
  if (!allocs.length) contar('rateio: base zero');
}

/**
 * O registro único dos arquivos de importação do teste aleatório: cada tipo de importação declara o arquivo que o gerador
 * monta (`arquivo(c)` → {texto, mapa} | null, com c = {sis, S, rnd, P (nome de cada pasto), pastoNome(), ativos, comBrinco,
 * b(id) (o brinco), data(), qual()}) e `vezes` (o peso no sorteio). As etapas seguintes só acrescentam entradas; a ordem de
 * registro é a do sorteio. O oráculo da importação é o do estado (rotas importacao.*, em oraculoEfeito) e o de cada
 * evento que ela grava (o global).
 */
const IMPORTADORES = new Map();
function registrarImportador(tipo, def) {
  if (typeof def.arquivo !== 'function') throw new Error('a importação ' + tipo + ' do teste aleatório está sem arquivo');
  if (IMPORTADORES.has(tipo)) throw new Error('a importação ' + tipo + ' foi registrada duas vezes no teste aleatório');
  IMPORTADORES.set(tipo, Object.assign({ vezes: 1 }, def));
}
/** A lista do sorteio do tipo de importação (cada tipo repetido `vezes`). */
const sorteioDeImportacao = () => Array.from(IMPORTADORES).reduce((l, [tipo, d]) => l.concat(Array.from({ length: d.vezes }, () => tipo)), []);
/** CSV de importação de um tipo, montado com os brincos de hoje (às vezes de propósito errado). */
function arquivoImportacao(sis, S, rnd, tipo) {
  const I = IMPORTADORES.get(tipo);
  if (!I) return null;
  const P = Object.fromEntries(S.t.PASTOS.map((p) => [p.pasture_id, p.nome]));
  const ativos = MOVEIS(S).filter((id) => S.animais.get(id).situacao_cadastral === 'ATIVO' && S.animais.get(id).brinco);
  const comBrinco = MOVEIS(S).filter((id) => S.animais.get(id).brinco);
  const c = {
    sis, S, rnd, P, ativos, comBrinco,
    pastoNome: () => sorteio(rnd, Object.values(P)),
    b: (id) => S.animais.get(id).brinco,
    data: () => { const d = dataPara(S, rnd, [], { antiga: true }); return d > HOJE ? HOJE : d; },
    qual: () => (rnd() < 0.85 && ativos.length ? sorteio(rnd, ativos) : sorteio(rnd, comBrinco)),
  };
  return I.arquivo(c);
}
registrarImportador('ANIMAIS', {
  vezes: 2,
  arquivo: (c) => {
    const { S, rnd, b, pastoNome } = c;
    const linhas = ['brinco;sexo;nascimento;pasto;mae;castrado;reprodutor;pai;chegada;raca'];
    const pais = MOVEIS(S).filter((id) => !fem(S, id) && S.animais.get(id).brinco).map(b).concat(EXTERNOS(S).map((id) => S.animais.get(id).nome));
    const n = 1 + Math.floor(rnd() * 3);
    const noArquivo = [];
    for (let i = 0; i < n; i++) {
      const sexo = rnd() < 0.5 ? 'F' : 'M';
      const bb = brinco(rnd, S) || String(100 + i);
      const nasc = rnd() < 0.8 ? br(somaDias(S.marco || D0, -100 - Math.floor(rnd() * 2000))) : '';
      const maes = MOVEIS(S).filter((id) => fem(S, id) && S.animais.get(id).brinco).map(b).concat(noArquivo);
      const mae = rnd() < 0.3 ? sorteio(rnd, maes) || '' : '';
      const pai = rnd() < 0.25 ? sorteio(rnd, pais) || '' : '';
      const chegada = nasc && rnd() < 0.25 ? br(somaDias(S.marco || D0, -1 - Math.floor(rnd() * 90))) : '';
      linhas.push([bb, sexo, nasc, pastoNome(), mae, sexo === 'M' ? (rnd() < 0.5 ? 'S' : 'N') : '', sexo === 'M' ? 'N' : '', pai, chegada, rnd() < 0.2 ? 'Nelore' : ''].join(';'));
      if (sexo === 'F') noArquivo.push(bb);
    }
    return { texto: linhas.join('\n'), mapa: { colunas: { brinco: 'brinco', sexo: 'sexo', nascimento: 'data_nascimento', pasto: 'pasto', mae: 'mae', castrado: 'castrado', reprodutor: 'reprodutor', pai: 'pai', chegada: 'data_entrada', raca: 'raca' }, confiancas: { data_nascimento: 'ESTIMADA', mae: 'CONFIRMADA', pai: 'ESTIMADA', data_entrada: 'ESTIMADA' }, padroes: {} } };
  },
});
registrarImportador('TRANSFERENCIAS', {
  arquivo: (c) => {
    const { S, rnd, P, b, pastoNome, data, qual } = c;
    const linhas = ['data;origem;destino;brinco'];
    for (let i = 0; i < 1 + Math.floor(rnd() * 3); i++) {
      const id = qual();
      if (!id) break;
      const d = data();
      const onde = presenca(S, id, d).pasto;
      const origem = onde && rnd() < 0.8 ? P[onde] : pastoNome();
      linhas.push([br(d), origem, sorteio(rnd, Object.values(P).filter((x) => x !== origem)), b(id)].join(';'));
    }
    if (rnd() < 0.1 && linhas.length > 1) linhas.push(linhas[linhas.length - 1]);
    return { texto: linhas.join('\n'), mapa: { colunas: { data: 'data', origem: 'pasto_origem', destino: 'pasto_destino', brinco: 'brinco' }, confiancas: {}, padroes: {} } };
  },
});
registrarImportador('MORTES', {
  arquivo: (c) => {
    const { rnd, b, data, qual } = c;
    const linhas = ['data;causa;brinco'];
    for (let i = 0; i < 1 + Math.floor(rnd() * 2); i++) { const id = qual(); if (id) linhas.push([br(data()), sorteio(rnd, ['doença', 'raio', 'picada de cobra']), b(id)].join(';')); }
    if (rnd() < 0.1 && linhas.length > 1) linhas.push(linhas[linhas.length - 1]);
    return { texto: linhas.join('\n'), mapa: { colunas: { data: 'data', causa: 'causa', brinco: 'brinco' }, confiancas: {}, padroes: {} } };
  },
});
registrarImportador('NASCIMENTOS', {
  arquivo: (c) => {
    const { S, rnd, b, comBrinco, data } = c;
    const linhas = ['data;mae;situacao;sexo;cria;pai'];
    const pais = MOVEIS(S).filter((id) => !fem(S, id) && S.animais.get(id).brinco).map(b).concat(EXTERNOS(S).map((id) => S.animais.get(id).nome));
    const pai = rnd() < 0.3 ? sorteio(rnd, pais) || '' : '';
    const maes = MOVEIS(S).filter((id) => fem(S, id) && S.animais.get(id).brinco);
    const mae = sorteio(rnd, rnd() < 0.9 && maes.length ? maes : comBrinco);
    if (!mae) return null;
    const d = br(data());
    for (let i = 0; i < 1 + (rnd() < 0.3 ? 1 : 0); i++) {
      const vivo = rnd() < 0.85;
      linhas.push([d, b(mae), vivo ? 'vivo' : 'natimorto', vivo ? (rnd() < 0.5 ? 'M' : 'F') : '', vivo ? brinco(rnd, S) || '' : '', pai].join(';'));
    }
    return { texto: linhas.join('\n'), mapa: { colunas: { data: 'data', mae: 'mae', situacao: 'situacao', sexo: 'sexo', cria: 'brinco', pai: 'pai' }, confiancas: { pai: 'ESTIMADA' }, padroes: {} } };
  },
});
registrarImportador('COMPRAS', {
  // Passada 4: mais de uma compra no arquivo, o preço por kg com o peso de cada animal, o frete e as parcelas.
  arquivo: (c) => {
    const { S, rnd, b, comBrinco, pastoNome, data } = c;
    const linhas = ['grupo;data;fornecedor;modalidade;valor;preco;brinco;sexo;pasto;peso;frete;parcelas;vencimento'];
    const grupos = rnd() < 0.3 ? 2 : 1;
    for (let gI = 0; gI < grupos; gI++) {
      const n = 1 + Math.floor(rnd() * 2);
      const kg = rnd() < 0.3;
      const preco = kg ? 900 + Math.floor(rnd() * 600) : sorteio(rnd, [200000, 1, 333333]);
      const pesos = Array.from({ length: n }, () => 150 + Math.floor(rnd() * 4000) / 10);
      const valor = kg ? Math.round(pesos.reduce((a, p) => a + Math.round(p * 10), 0) * preco / 10) : preco * n;
      const dd = data();
      const d = br(dd);
      const frete = rnd() < 0.3 ? reais(sorteio(rnd, [1, 12345, 0])) : '';
      const nParc = rnd() < 0.3 ? String(1 + Math.floor(rnd() * 3)) : '';
      const venc = nParc && rnd() < 0.8 ? br(somaDias(dd, 30)) : '';
      for (let i = 0; i < n; i++) {
        const volta = rnd() < 0.25 && comBrinco.length ? b(sorteio(rnd, comBrinco)) : null;
        const p0 = i === 0;
        linhas.push(['C' + (gI + 1), p0 ? d : '', p0 ? 'Fazenda Vizinha' : '', p0 ? (kg ? 'kg' : 'cabeça') : '', p0 ? reais(valor) : '', p0 ? reais(preco) : '', volta || brinco(rnd, S) || String(200 + 10 * gI + i), rnd() < 0.5 ? 'M' : 'F', pastoNome(), kg || rnd() < 0.2 ? dec(pesos[i]) : '', p0 ? frete : '', p0 ? nParc : '', p0 ? venc : ''].join(';'));
      }
    }
    return { texto: linhas.join('\n'), mapa: { colunas: { grupo: 'grupo', data: 'data', fornecedor: 'fornecedor', modalidade: 'modalidade', valor: 'valor_animais', preco: 'preco', brinco: 'brinco', sexo: 'sexo', pasto: 'pasto', peso: 'peso', frete: 'frete', parcelas: 'parcelas', vencimento: 'vencimento' }, confiancas: {}, padroes: { castrado: false, reprodutor: false } } };
  },
});
registrarImportador('VENDAS', {
  // Passada 4: mais de uma venda no arquivo (às vezes o mesmo animal nas duas) e as parcelas.
  arquivo: (c) => {
    const { rnd, b, ativos, comBrinco, data } = c;
    const linhas = ['grupo;data;comprador;finalidade;modalidade;preco;bruto;brinco;parcelas'];
    const todos = alguns(rnd, ativos.length ? ativos : comBrinco, 4);
    if (!todos.length) return null;
    const grupos = todos.length > 1 && rnd() < 0.3 ? [todos.slice(0, 1), todos.slice(1)] : [todos.slice(0, 2)];
    if (grupos.length > 1 && rnd() < 0.15) grupos[1].push(todos[0]);
    grupos.forEach((ids, gI) => {
      const preco = sorteio(rnd, [250000, 1]);
      const d = br(data());
      const nParc = rnd() < 0.3 ? String(1 + Math.floor(rnd() * 3)) : '';
      ids.forEach((id, i) => linhas.push(['V' + (gI + 1), i === 0 ? d : '', i === 0 ? 'Frigorífico Boi Bom' : '', i === 0 ? sorteio(rnd, ['abate', 'recria e engorda']) : '', i === 0 ? 'cabeça' : '', i === 0 ? reais(preco) : '', i === 0 ? reais(preco * ids.length) : '', b(id), i === 0 ? nParc : ''].join(';')));
    });
    return { texto: linhas.join('\n'), mapa: { colunas: { grupo: 'grupo', data: 'data', comprador: 'comprador', finalidade: 'finalidade', modalidade: 'modalidade', preco: 'preco', bruto: 'valor_bruto', brinco: 'brinco', parcelas: 'parcelas' }, confiancas: {}, padroes: {} } };
  },
});

// --- Importadores de manejo (Fase 3, E3.6): pesagens, sanidade, reprodução e ocorrências sobre os animais do momento, às
// vezes com a data antiga (antes do marco zero: histórico), o brinco de outro animal, a linha repetida e o valor fora do
// lugar. O oráculo da conclusão confere o fato que cada linha IMPORTADA diz ter gerado (entity_id_gerado).
const deBr = (t) => (/^\d{2}\/\d{2}\/\d{4}$/.test(t || '') ? t.slice(6, 10) + '-' + t.slice(3, 5) + '-' + t.slice(0, 2) : null);
const numBr = (t) => (t === undefined || t === null || t === '' ? null : Number(String(t).replace(/\./g, '').replace(',', '.')));
const linhaEvento = (S, l) => S.t.EVENTOS.find((e) => e.event_id === l.event_id_gerado) || null;
/** A linha importada é histórica quando a data do lançamento dela é anterior ao marco zero. */
function conferirHistorico(S, l, e, data, erro) {
  if (!e) { erro('sem o evento gerado'); return; }
  if (data && e.event_date !== data) erro('evento de ' + e.event_date + ', a linha diz ' + data);
  if ((e.pre_marco_zero === true) !== (e.event_date < (S.marco || D0))) erro('pre_marco_zero ' + e.pre_marco_zero + ' em ' + e.event_date);
}
registrarImportador('PESAGENS', {
  arquivo: (c) => {
    const { S, rnd, b, data, qual } = c;
    const linhas = ['grupo;data;brinco;peso'];
    const n = 1 + Math.floor(rnd() * 3);
    const d0 = data();
    for (let i = 0; i < n; i++) {
      const id = qual();
      if (!id) break;
      const d = rnd() < 0.7 ? d0 : data();
      linhas.push([rnd() < 0.2 ? 'P' + (1 + Math.floor(rnd() * 2)) : '', br(d), rnd() < 0.05 ? '9' + b(id) : b(id), dec(pesoPara(S, rnd, id, d))].join(';'));
    }
    if (rnd() < 0.1 && linhas.length > 1) linhas.push(linhas[linhas.length - 1]);
    return { texto: linhas.join('\n'), mapa: { colunas: { grupo: 'grupo', data: 'data', brinco: 'brinco', peso: 'peso' }, confiancas: {}, padroes: { momento: sorteio(rnd, ['ROTINA', 'ROTINA', 'ENTRADA']), metodo: sorteio(rnd, ['BALANCA', 'FITA']) } } };
  },
  efeito: (c) => {
    const { S, l, v, erro } = c;
    const p = S.t.PESAGENS.find((x) => x.weight_id === l.entity_id_gerado);
    if (!p) { erro('sem a pesagem gerada'); return; }
    if (p.event_id !== l.event_id_gerado || p.data_pesagem !== deBr(v.data) || p.peso_kg !== numBr(v.peso)) erro('pesagem gravada ' + JSON.stringify([p.data_pesagem, p.peso_kg]) + ', a linha diz ' + JSON.stringify([v.data, v.peso]));
    const nb = (x) => (/^\d+$/.test(String(x)) ? String(Number(x)) : String(x).toUpperCase());
    if (v.brinco && !S.t.IDENTIFICACOES.some((x) => x.animal_id === p.animal_id && x.tipo === 'BRINCO' && nb(x.codigo) === nb(v.brinco))) erro('a pesagem foi para um animal que nunca teve o brinco ' + v.brinco);
    conferirHistorico(S, l, linhaEvento(S, l), deBr(v.data), erro);
  },
});
registrarImportador('SANIDADE', {
  arquivo: (c) => {
    const { sis, S, rnd, b, data, qual } = c;
    // Fuzz das Fases 1 a 3: também a carência (que pode cobrir uma venda gravada: o aviso CARENCIA_ATIVA no bloco), a
    // próxima aplicação e a dose por kg (pelo peso de cada animal na data).
    const linhas = ['data;procedimento;produto;nome;modo;dose;unidade;diagnostico;carencia;proxima;brinco'];
    const nomeDe = (id) => (S.t.PRODUTOS.find((x) => x.product_id === id) || {}).nome || '';
    const d = data();
    const x = rnd();
    const cab = x < 0.4 ? ['vacinação', nomeDe(sis.produtos.vacina), '', 'por cabeça', '1', '']
      : x < 0.55 ? ['vermifugação', rnd() < 0.5 ? nomeDe(sis.produtos.vermifugo) : '', 'Ivermectina 1%', 'por cabeça', '5', 'mL']
        : x < 0.65 ? ['vermifugação', nomeDe(sis.produtos.vermifugo), '', 'por kg', '0,02', '']
          : x < 0.78 ? ['doença', '', '', '', '', '']
            : x < 0.9 ? ['medicação', nomeDe(sis.produtos.antibiotico), '', 'total', '', '']
              : ['vacinação', 'Vacina Inexistente', '', 'por cabeça', '1', ''];
    if (cab[0] === 'vermifugação' && cab[1]) cab[2] = '';
    const carencia = cab[0] !== 'doença' && rnd() < 0.4 ? String(sorteio(rnd, [30, 60, 120])) : '';
    const proxima = cab[0] !== 'doença' && rnd() < 0.2 ? br(somaDias(d, sorteio(rnd, [30, 180]))) : '';
    const ids = alguns(rnd, c.ativos.length ? c.ativos : c.comBrinco, 3);
    ids.forEach((id) => linhas.push([br(d)].concat(cab.slice(0, 6), [cab[0] === 'doença' ? 'Tristeza parasitária' : '', carencia, proxima, b(id)]).join(';')));
    if (!ids.length) { const id = qual(); if (!id) return null; linhas.push([br(d)].concat(cab.slice(0, 6), ['', carencia, proxima, b(id)]).join(';')); }
    if (rnd() < 0.1 && linhas.length > 1) linhas.push(linhas[linhas.length - 1]);
    return { texto: linhas.join('\n'), mapa: { colunas: { data: 'data', procedimento: 'procedimento', produto: 'produto', nome: 'nome_produto', modo: 'modo_dose', dose: 'dose_lancamento', unidade: 'unidade', diagnostico: 'diagnostico', carencia: 'carencia', proxima: 'proxima', brinco: 'brinco' }, confiancas: {}, padroes: {} } };
  },
  efeito: (c) => {
    const { S, l, v, erro } = c;
    const h = S.t.SANIDADE.find((x) => x.health_id === l.entity_id_gerado);
    if (!h) { erro('sem a aplicação gerada'); return; }
    const proc = { 'vacinação': 'VACINA', 'vermifugação': 'VERMIFUGO', 'doença': 'DOENCA', 'medicação': 'MEDICAMENTO' }[v.procedimento];
    if (h.event_id !== l.event_id_gerado || h.data_aplicacao !== deBr(v.data) || h.tipo_procedimento !== proc) erro('aplicação gravada ' + JSON.stringify([h.data_aplicacao, h.tipo_procedimento]) + ', a linha diz ' + JSON.stringify([v.data, v.procedimento]));
    if ((h.nome_produto || '') !== (v.produto || v.nome || '')) erro('produto gravado ' + h.nome_produto + ', a linha diz ' + (v.produto || v.nome));
    // Rodada 3 (achado 1): sem a coluna da carência, a carência padrão do produto do cadastro (o mesmo caminho do formulário).
    const prodCad = v.produto && h.produto_id ? S.t.PRODUTOS.find((p) => p.product_id === h.produto_id) : null;
    const car = v.carencia !== undefined && v.carencia !== null && v.carencia !== '' ? Number(v.carencia) : prodCad && typeof prodCad.carencia_padrao_dias === 'number' && proc !== 'DOENCA' ? prodCad.carencia_padrao_dias : null;
    if ((v.carencia === undefined || v.carencia === null || v.carencia === '') && car !== null) contar('carência importada pelo padrão do produto');
    if ((typeof h.periodo_carencia_dias === 'number' ? h.periodo_carencia_dias : null) !== car || (h.data_fim_carencia || null) !== (car ? somaDias(deBr(v.data), car) : null)) erro('carência gravada ' + JSON.stringify([h.periodo_carencia_dias, h.data_fim_carencia]) + ', a linha diz ' + v.carencia);
    if (v.proxima && h.data_proxima_aplicacao !== deBr(v.proxima)) erro('próxima gravada ' + h.data_proxima_aplicacao + ', a linha diz ' + v.proxima);
    const e = linhaEvento(S, l);
    conferirHistorico(S, l, e, deBr(v.data), erro);
    // Antes do marco zero, nem saída de estoque nem consumo; depois, a saída do produto do cadastro.
    const movs = S.t.MOVIMENTOS_ESTOQUE.filter((m) => m.event_id === l.event_id_gerado);
    if (e && e.pre_marco_zero === true && (movs.length || S.t.FINANCEIRO.some((f) => f.event_id === e.event_id && f.product_id))) erro('aplicação histórica com estoque ou consumo');
    if (e && e.pre_marco_zero !== true && h.produto_id && movs.length !== 1) erro(movs.length + ' saídas de estoque na aplicação com produto do cadastro');
  },
});
registrarImportador('REPRODUCAO', {
  arquivo: (c) => {
    const { S, rnd, b, data } = c;
    const linhas = ['data;registro;estacao;touro;brinco;resultado'];
    const femeas = c.comBrinco.filter((id) => fem(S, id));
    const machos = c.comBrinco.filter((id) => !fem(S, id));
    const d = data();
    const est = rnd() < 0.4 ? ((sorteio(rnd, S.t.ESTACOES_MONTA || []) || {}).nome || '') : '';
    const reg = sorteio(rnd, ['exposição', 'diagnóstico', 'diagnóstico', 'inseminação', 'cobertura', 'aborto']);
    const touro = reg === 'inseminação' ? (rnd() < 0.8 ? 'Touro do sêmen' : 'Touro Fantasma') : reg === 'cobertura' && machos.length ? b(sorteio(rnd, machos)) : '';
    const ids = alguns(rnd, rnd() < 0.9 && femeas.length ? femeas : c.comBrinco, 3);
    if (!ids.length) return null;
    ids.forEach((id) => linhas.push([br(d), reg, est, touro, b(id), reg === 'diagnóstico' ? sorteio(rnd, ['positivo', 'vazia', 'duvidoso']) : ''].join(';')));
    if (reg === 'exposição' && machos.length && rnd() < 0.6) linhas.push([br(d), reg, est, '', b(sorteio(rnd, machos)), ''].join(';'));
    if (rnd() < 0.1) linhas.push(linhas[linhas.length - 1]);
    return { texto: linhas.join('\n'), mapa: { colunas: { data: 'data', registro: 'registro', estacao: 'estacao', touro: 'touro', brinco: 'brinco', resultado: 'resultado' }, confiancas: {}, padroes: {} } };
  },
  efeito: (c) => {
    const { S, l, v, erro } = c;
    const sub = { 'exposição': 'EXPOSICAO', 'diagnóstico': 'DIAGNOSTICO_GESTACAO', 'inseminação': 'INSEMINACAO', cobertura: 'COBERTURA', aborto: 'ABORTO' }[v.registro];
    const e = linhaEvento(S, l);
    conferirHistorico(S, l, e, deBr(v.data), erro);
    if (e && e.event_subtype !== sub) erro('registro ' + e.event_subtype + ', a linha diz ' + v.registro);
    const r = (S.t.REPRODUCAO || []).find((x) => x.reproduction_id === l.entity_id_gerado);
    if (!r) {
      // O touro da exposição: a linha dele no evento, com o papel TOURO.
      const ea = S.t.EVENTO_ANIMAIS.find((x) => x.event_animal_id === l.entity_id_gerado);
      if (!ea || ea.papel !== 'TOURO' || sub !== 'EXPOSICAO') erro('sem o registro reprodutivo gerado (' + JSON.stringify(ea) + ')');
      return;
    }
    if (r.event_id !== l.event_id_gerado || r.tipo_evento !== sub || r.data !== deBr(v.data)) erro('registro gravado ' + JSON.stringify([r.tipo_evento, r.data]));
    const res = { positivo: 'POSITIVO', vazia: 'NEGATIVO', duvidoso: 'INCONCLUSIVO' }[v.resultado] || null;
    if ((r.resultado || null) !== (sub === 'DIAGNOSTICO_GESTACAO' ? res : null)) erro('resultado gravado ' + r.resultado + ', a linha diz ' + v.resultado);
  },
});
registrarImportador('OCORRENCIAS', {
  arquivo: (c) => {
    const { rnd, b, data, qual } = c;
    const linhas = ['data;tipo;descricao;brinco'];
    const d = data();
    const tipo = sorteio(rnd, ['Observação geral', 'Lesão ou ferimento', 'Descorna', 'Briga']);
    const desc = sorteio(rnd, ['Fugiram para o vizinho', 'Corte no arame', 'Descorna do lote']);
    for (let i = 0; i < 1 + Math.floor(rnd() * 3); i++) { const id = qual(); if (id) linhas.push([br(rnd() < 0.8 ? d : data()), tipo, desc, b(id)].join(';')); }
    if (rnd() < 0.1 && linhas.length > 1) linhas.push(linhas[linhas.length - 1]);
    return { texto: linhas.join('\n'), mapa: { colunas: { data: 'data', tipo: 'tipo_ocorrencia', descricao: 'descricao', brinco: 'brinco' }, confiancas: {}, padroes: {} } };
  },
  efeito: (c) => {
    const { S, l, v, erro } = c;
    const ea = S.t.EVENTO_ANIMAIS.find((x) => x.event_animal_id === l.entity_id_gerado);
    const e = linhaEvento(S, l);
    if (!ea || ea.event_id !== l.event_id_gerado || ea.papel !== 'SUJEITO' || ea.efeito_inventario !== 0) erro('linha do animal gravada ' + JSON.stringify(ea));
    conferirHistorico(S, l, e, deBr(v.data), erro);
    const tipo = { 'Observação geral': 'OBSERVACAO', 'Lesão ou ferimento': 'LESAO', Descorna: 'DESCORNA' }[v.tipo];
    if (e && ((e.payload_json || {}).tipo_ocorrencia !== tipo || e.description !== v.descricao)) erro('ocorrência gravada ' + JSON.stringify([(e.payload_json || {}).tipo_ocorrencia, e.description]));
  },
});

// ------------------------------------------------------------------ fuzz das Fases 1 a 3, passada 1 ----
// O gerador ampliado da Fase 3: o modo curral e o tronco em blocos com a chave própria, as interações da Fase 3 com a
// Fase 2 montadas de propósito (o sorteio comum quase não chega a elas), o estoque ligado e desligado alternando e os
// protocolos criados e mudados no meio. Os oráculos novos (mais abaixo): a dose por kg exata, o aviso de estoque e o de
// carência pela transição (em todo caminho), a agenda sanitária por um modelo independente e os indicadores reprodutivos.
/**
 * Quantas vezes cada oráculo novo desta passada conferiu algo de verdade (o reenvio duplicado do bloco, a conferência da
 * chave, a transição do estoque e da carência, a pendência da agenda, a dose por kg): as sementes fixas exigem cada um.
 */
const COBERTURA = {};
const contar = (k, n) => { COBERTURA[k] = (COBERTURA[k] || 0) + (n === undefined ? 1 : n); };
/** O animal existe de fato (nem anulado nem pendente): os candidatos das interações e dos blocos (às vezes não, a recusa). */
const existe = (S, id) => ['ANULADO', 'PENDENTE'].indexOf((S.animais.get(id) || {}).situacao_cadastral) < 0;
const vigentesDe = (S, aba) => (S.t[aba] || []).filter((r) => S.vig.get(r.event_id));
/** O último dia de carência de um registro de SANIDADE (o gravado ou aplicação + período inteiro positivo), ou null. */
const fimCarenciaDe = (r) => (r.data_fim_carencia ? r.data_fim_carencia : typeof r.periodo_carencia_dias === 'number' && r.periodo_carencia_dias > 0 && Math.floor(r.periodo_carencia_dias) === r.periodo_carencia_dias ? somaDias(r.data_aplicacao, r.periodo_carencia_dias) : null);
const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const ateHoje = (d) => (d > HOJE ? HOJE : d);
/** Parâmetro numérico de CONFIGURACOES (o padrão quando vazio). */
function paramNum(S, chave, padrao) {
  const v = S.config.get(chave);
  return v === undefined || v === null || v === '' || !isFinite(Number(v)) ? padrao : Number(v);
}
/** A última pesagem vigente do animal até a data (data, posição na cadeia, sequência), ou null. */
function pesagemNaData(S, id, data) {
  const ps = (S.t.PESAGENS || []).filter((p) => p.animal_id === id && S.vig.get(p.event_id) && p.data_pesagem <= data && typeof p.peso_kg === 'number').map((p) => { const e = S.ev.get(p.event_id); return { p, data: p.data_pesagem, raiz: S.raiz(e), seq: e.event_seq }; });
  return ps.length ? ultimo(ps).p : null;
}
/** O último registro reprodutivo vigente da fêmea que passa no filtro (data, posição na cadeia, sequência), ou null. */
function ultimoReg(S, id, f) {
  const l = vigentesDe(S, 'REPRODUCAO').filter((r) => r.animal_id === id && f(r)).map((r) => { const e = S.ev.get(r.event_id); return { r, data: r.data, raiz: S.raiz(e), seq: e.event_seq }; });
  return l.length ? ultimo(l).r : null;
}

/**
 * O modo curral (Weights, 08, seção 5) e o diagnóstico no tronco (Reproduction): a fila enviada em blocos, cada um com a
 * chave própria guardada no rascunho antes do envio (`lida:<passo>:<n>`); entre um bloco e outro, outros comandos entram
 * (o animal vendido, a pesagem corrigida). O que o cliente faz e o servidor aguenta: o bloco sem sinal (a chave existe e o
 * pedido não chegou: a conferência antes do reenvio dá INEXISTENTE, e o envio depois é um comando novo), a resposta perdida
 * (o reenvio com a mesma chave é duplicado e responde o mesmo evento), o aviso do servidor aceito na linha ("Está certo":
 * o mesmo bloco, a mesma chave, com o aceite), o peso substituído (o animal de um bloco anterior de novo, no mesmo dia) e o
 * "terminar" (a conferência da chave). A expectativa de cada conferência e de cada reenvio vem do que o sistema gravou
 * (`sis.chavesGravadas`, em executar), e vale também na sequência encolhida.
 */
function iniciarLida(sis, S, rnd, k) {
  const tronco = rnd() < 0.35;
  const data = rnd() < 0.6 ? HOJE : ateHoje(dataPara(S, rnd, []));
  const lida = { tipo: tronco ? 'tronco' : 'curral', k0: k, data, n: 0, blocos: [], vistos: [] };
  if (tronco) {
    const ests = (S.t.ESTACOES_MONTA || []).filter((e) => e.data_inicio <= data);
    lida.estacao = ests.length && rnd() < 0.7 ? sorteio(rnd, ests).estacao_id : null;
    lida.metodo = rnd() < 0.8 ? sorteio(rnd, ['PALPACAO', 'ULTRASSOM']) : null;
  } else {
    lida.metodo = sorteio(rnd, ['BALANCA', 'BALANCA', 'FITA']);
    lida.momento = sorteio(rnd, ['ROTINA', 'ROTINA', 'DESMAMA', 'ENTRADA']);
    lida.jejum = rnd() < 0.15;
    lida.pasto = sorteio(rnd, PASTOS_DE(S));
  }
  sis.lida = lida;
  return lida;
}
/** O próximo bloco da fila (1 a 3 animais do lote; às vezes um que já passou: o peso substituído, o diagnóstico refeito). */
function blocoDaLida(sis, S, rnd, lida) {
  const vistos = new Set(lida.vistos);
  const filtro = lida.tipo === 'tronco' ? (id, p) => p.dia && fem(S, id) : (id, p) => p.dia && (p.pastoDia === lida.pasto || rnd() < 0.2);
  let ids = animaisPara(S, rnd, lida.data, 3, filtro).filter((id) => !vistos.has(id) && (existe(S, id) || rnd() < 0.1));
  if (lida.vistos.length && rnd() < 0.15) ids.push(sorteio(rnd, lida.vistos));
  ids = ids.filter((x, i, a) => a.indexOf(x) === i);
  if (!ids.length) return null;
  // Às vezes o mesmo animal duas vezes no bloco (o cliente substitui na fila; o servidor recusa o repetido).
  if (rnd() < 0.04) ids.push(ids[0]);
  let spec;
  if (lida.tipo === 'tronco') {
    // As teclas do tronco: p (positiva), p90 (positiva com 90 dias), v (vazia), d (duvidosa).
    const itens = ids.map((id) => {
      const t = sorteio(rnd, ['p', 'p', 'p90', 'v', 'v', 'd']);
      return { id, resultado: t === 'v' ? 'NEGATIVO' : t === 'd' ? 'INCONCLUSIVO' : 'POSITIVO', idade: t === 'p90' ? 90 : null, prevista: null };
    });
    spec = { tipo: 'REPRODUCAO', sub: 'DIAGNOSTICO_GESTACAO', data: lida.data, itens, estacao: lida.estacao, metodo: lida.metodo, custo: null, touros: [], touro: null, semen: null, fim: null };
  } else {
    spec = { tipo: 'PESAGEM', data: lida.data, momento: lida.momento, metodo: lida.metodo, jejum: lida.jejum, itens: itensPesagem(S, rnd, ids, lida.data), lote: null };
  }
  const b = { n: ++lida.n, chave: 'lida:' + lida.k0 + ':' + lida.n, spec };
  lida.blocos.push(b);
  ids.forEach((id) => lida.vistos.push(id));
  return b;
}
function cmdDoBloco(sis, base, lida, b, rotulo) {
  // O cliente manda o bloco sem aceite; o aviso do servidor fica na linha e "Está certo" reenvia com o aceite (aceitar).
  return Object.assign(base, { rota: 'evento.registrar', dados: montarDados(sis, b.spec), spec: b.spec, chaveFixa: b.chave, avisos: [], simular: false, rotulo: lida.tipo + ': ' + rotulo });
}
function gerarLida(sis, S, rnd, k, base) {
  let lida = sis.lida;
  if (!lida) {
    lida = iniciarLida(sis, S, rnd, k);
    const b = blocoDaLida(sis, S, rnd, lida);
    if (!b) { sis.lida = null; return null; }
    return cmdDoBloco(sis, base, lida, b, 'primeiro bloco');
  }
  const status = (b, rotulo) => Object.assign(base, { rota: 'operacao.status', dados: { chave: b.chave }, avisos: [], simular: false, rotulo: lida.tipo + ': ' + rotulo });
  const x = rnd();
  if (x < 0.42) { const b = blocoDaLida(sis, S, rnd, lida); if (b) return cmdDoBloco(sis, base, lida, b, 'bloco'); }
  else if (x < 0.52) {
    // Sem sinal: o bloco montado e a chave guardada, mas o pedido não chega; antes de reenviar, o cliente confere a chave.
    const b = blocoDaLida(sis, S, rnd, lida);
    if (b) return status(b, 'conferência do bloco sem sinal');
  } else if (x < 0.74 && lida.blocos.length) {
    const b = sorteio(rnd, lida.blocos);
    return cmdDoBloco(sis, base, lida, b, 'reenvio de um bloco');
  } else if (x < 0.86 && lida.blocos.length) return status(sorteio(rnd, lida.blocos), 'conferência de um bloco');
  // Terminar: a conferência do último bloco e o fim da fila.
  sis.lida = null;
  const u = lida.blocos[lida.blocos.length - 1];
  return u ? status(u, 'terminar') : null;
}

/**
 * As interações da Fase 3 com a Fase 2, montadas de propósito: a venda dentro da carência (para abate e para recria) e a
 * aplicação retroativa cuja carência cobre uma venda gravada; a pesagem, a aplicação e a ocorrência de quem já saiu; a
 * venda ou a morte levadas para antes de uma pesagem; o diagnóstico da fêmea que saiu e a saída levada para antes do
 * registro reprodutivo; o parto da prenhe (na previsão e dentro da gestação), o parto corrigido (ou estornado) depois do
 * diagnóstico e o aborto; o estorno e a correção para menos da compra de insumo já consumido; a desmama das crias; a
 * castração do touro do lote; a dose por kg com e sem pesagem; a reprodução dentro e fora da estação de monta.
 */
function gerarInteracao(sis, S, rnd, k, base) {
  const P = PASTOS_DE(S);
  // Passada 2: a interação cujo preparo foi gravado tende a voltar (a cadeia preparo → interação fecha mais vezes).
  const pendente = sis.interacaoPendente && rnd() < 0.7 ? sis.interacaoPendente : null;
  const qual = pendente || pesado(rnd, [['vendaCarencia', 4], ['sanidadeSobreVenda', 2.5], ['importacaoNaCarencia', 1.5], ['pesagemDeQuemSaiu', 2], ['saidaAntesDaPesagem', 1.5], ['diagnosticoDeQuemSaiu', 2], ['saidaAntesDoRegistro', 1.5], ['partoDaPrenhe', 2.5], ['partoCorrigido', 2], ['aborto', 1.5], ['estornoInsumoConsumido', 2], ['entradaInsumoMenor', 1], ['desmamaDasCrias', 1.5], ['castracaoDoTouro', 1.2], ['dosePorKg', 2.5], ['reproducaoNaEstacao', 3],
    // Fuzz das Fases 1 a 3, passada 2: as interações novas (a venda e a aplicação corrigidas para a carência, o consumo acima
    // do estoque, o acerto retroativo, o parto da não prenhe, o registro da mãe em volta do parto, a cria ao pé e a desmama
    // com a venda, a pesagem levada para fora da permanência, a importação de manejo de quem saiu, a estação com registros
    // mudada no cadastro).
    ['vendaParaCarencia', 2.5], ['aplicacaoAcimaDoEstoque', 1.5], ['acertoRetroativo', 1], ['partoDaVazia', 1.2], ['depoisDoParto', 1.5], ['desmamaEVenda', 1.5], ['pesagemForaDaPermanencia', 1.2], ['importacaoDeQuemSaiu', 1.2], ['estacaoMudada', 1.2],
    // Rodada 3 da revisão da Fase 3 (achado 16): o movimento do mesmo dia gravado depois de uma contagem.
    ['movimentoDepoisDaContagem', 1.2], ['carenciaDoCadastro', 1.2]]);
  let c = interacaoDe(sis, S, rnd, k, base, P, qual);
  if (c) { contar('interação ' + qual); sis.interacaoPendente = null; } else {
    // Passada 2: sem como montar (na passada 1, perto de 70% das sorteadas), o gerador monta o que falta para ela.
    c = preparoDe(sis, S, rnd, k, base, P, qual);
    contar('interação ' + qual + (c ? ' (preparo)' : ' (sem como montar)'));
    sis.interacaoPendente = c ? qual : null;
  }
  return c;
}
/**
 * Fuzz das Fases 1 a 3, passada 2: o preparo da interação que ainda não tem como ser montada: a estação de monta, a compra
 * de insumo com estoque controlado e o consumo dela, o diagnóstico positivo e a exposição, o parto, a pesagem, a saída de
 * quem tem pesagem ou registro reprodutivo, a aplicação com carência. A próxima vez que a mesma interação for sorteada, ela
 * encontra o que precisa.
 */
function preparoDe(sis, S, rnd, k, base, P, qual) {
  if (!S.marco) return null;
  const marco = S.marco;
  const em = (l) => l.indexOf(qual) >= 0;
  const registrar = (spec, rotulo) => (spec ? Object.assign(base, { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'interação: preparo, ' + rotulo }) : null);
  const naFaixa = (d) => (d < marco ? marco : ateHoje(d));
  const adulta = (D) => (id) => fem(S, id) && existe(S, id) && presenca(S, id, D).dia && ((S.animais.get(id) || {}).data_nascimento || '9999-12-31') <= somaDias(D, -760);
  const adultas = (D, max) => animaisPara(S, rnd, D, max, (id) => adulta(D)(id)).filter(adulta(D));
  const saida = (id, desde, rotulo) => {
    const tipo = sorteio(rnd, ['VENDA', 'VENDA', 'MORTE', 'DESCARTE']);
    const spec = { tipo, data: ateHoje(sorteio(rnd, [desde, somaDias(desde, 1), somaDias(desde, 40)])), ids: [id] };
    if (tipo === 'VENDA') spec.neg = negocioLimpo(rnd, 1);
    return registrar(spec, rotulo + ' (' + tipo.toLowerCase() + ')');
  };
  const parto = (rotulo) => {
    const D = naFaixa(sorteio(rnd, [somaDias(HOJE, -250), somaDias(HOJE, -100), HOJE]));
    const maes = adultas(D, 1);
    if (!maes.length) return null;
    const s = tipoDoRegistro('NASCIMENTO').propor({ sis, S, rnd, D, P });
    if (!s) return null;
    Object.assign(s, { mae: maes[0], data: D });
    s.crias.forEach((c) => { if (c.situacao !== 'VIVO') Object.assign(c, { situacao: 'VIVO', sexo: rnd() < 0.5 ? 'F' : 'M', brinco: null, peso: null }); else if (rnd() < 0.6) c.brinco = null; });
    return registrar(s, rotulo);
  };
  // A estação existe, mas sem registro nela: a reprodução na estação (a exposição, quando o diagnóstico não tem expostas).
  if (qual === 'estacaoMudada' && (S.t.ESTACOES_MONTA || []).length) return interacaoDe(sis, S, rnd, k, base, P, 'reproducaoNaEstacao');
  if (em(['reproducaoNaEstacao', 'estacaoMudada'])) {
    const ini = naFaixa(sorteio(rnd, [somaDias(HOJE, -60), somaDias(HOJE, -150), somaDias(HOJE, -280), somaDias(marco, 20)]));
    return Object.assign(base, { rota: 'estacao.salvar', dados: { campos: { nome: 'Estação P' + k, data_inicio: ini, data_fim: somaDias(ini, sorteio(rnd, [60, 90, 120])), tipo: sorteio(rnd, ['MONTA_NATURAL', 'IA', 'MISTA']) } }, rotulo: 'interação: preparo, estação de monta' });
  }
  if (qual === 'carenciaDoCadastro') {
    // A carência padrão no cadastro de um produto ativo (a aplicação sem os dias informados passa a usá-la).
    const p = sorteio(rnd, S.t.PRODUTOS.filter((x) => x.ativo !== false));
    if (!p) return null;
    return Object.assign(base, { rota: 'produto.salvar', dados: { product_id: p.product_id, campos: { carencia_padrao_dias: sorteio(rnd, [21, 35, 60]) }, justificativa: 'Carência da bula' }, rotulo: 'interação: preparo, carência no cadastro' });
  }
  if (qual === 'movimentoDepoisDaContagem' && rnd() < 0.6) {
    // A contagem do armário num dia em que já há movimento do produto (ou hoje): a interação lança depois, no mesmo dia.
    const movs = vigentesDe(S, 'MOVIMENTOS_ESTOQUE').filter((m) => S.t.PRODUTOS.some((p) => p.product_id === m.product_id && p.controla_estoque === true && p.ativo !== false));
    const m = sorteio(rnd, movs);
    if (m) {
      const s = { tipo: 'ESTOQUE', sub: 'AJUSTE', data: ateHoje(sorteio(rnd, [m.data, HOJE])), prod: m.product_id };
      preencherEstoque(S, rnd, s);
      Object.assign(s, { motivo: 'CONTAGEM', contado: sorteio(rnd, [0, 3, 40]), qtd: null });
      return registrar(s, 'contagem do armário');
    }
  }
  if (em(['estornoInsumoConsumido', 'entradaInsumoMenor', 'aplicacaoAcimaDoEstoque', 'acertoRetroativo', 'movimentoDepoisDaContagem'])) {
    const prods = S.t.PRODUTOS.filter((p) => p.controla_estoque === true && p.ativo !== false);
    const entradas = vigentesDe(S, 'MOVIMENTOS_ESTOQUE').filter((m) => m.tipo === 'ENTRADA' && prods.some((p) => p.product_id === m.product_id));
    if (entradas.length && rnd() < 0.6) {
      // O consumo do insumo comprado: a aplicação com o produto, no dia da entrada ou depois.
      const m = sorteio(rnd, entradas);
      const p = prods.find((x) => x.product_id === m.product_id);
      const D = ateHoje(sorteio(rnd, [m.data, somaDias(m.data, 10), HOJE]));
      const ids = animaisPara(S, rnd, D, 3, (id, pr) => pr.dia).filter((id) => existe(S, id));
      if (!ids.length) return null;
      const s = propostaSanidade(sis, S, rnd, p.categoria === 'VACINA' ? 'VACINACAO' : p.categoria === 'VERMIFUGO' ? 'VERMIFUGACAO' : 'MEDICACAO', D, ids);
      Object.assign(s, { prod: p.product_id, nome: null, unidade: null, modo: 'POR_CABECA', doseRef: sorteio(rnd, [2, 5, 10]), qtd: null, protocolo: null, lote: null, validade: null });
      s.itens.forEach((i) => { i.dose = null; });
      return registrar(s, 'consumo do insumo comprado');
    }
    const p = sorteio(rnd, prods);
    if (!p) return null;
    const s = { tipo: 'ESTOQUE', sub: 'ENTRADA', data: naFaixa(sorteio(rnd, [somaDias(marco, 5), somaDias(HOJE, -120), somaDias(HOJE, -30)])), prod: p.product_id };
    preencherEstoque(S, rnd, s);
    Object.assign(s, { emb: null, qtd: sorteio(rnd, [5, 20, 60]) });
    return registrar(s, 'compra de insumo');
  }
  if (em(['partoCorrigido', 'depoisDoParto']) && rnd() < 0.6) {
    const c = interacaoDe(sis, S, rnd, k, base, P, 'partoDaPrenhe');
    if (c) return c;
    return parto('parto');
  }
  if (em(['desmamaDasCrias', 'desmamaEVenda'])) return parto('parto para a desmama');
  if (em(['partoDaPrenhe', 'partoCorrigido', 'aborto', 'depoisDoParto', 'partoDaVazia'])) {
    const D = naFaixa(sorteio(rnd, [somaDias(HOJE, -30), somaDias(HOJE, -120), somaDias(HOJE, -250)]));
    const ids = adultas(D, 3);
    if (!ids.length) return null;
    if (em(['aborto', 'partoDaVazia'])) {
      const sub = sorteio(rnd, ['EXPOSICAO', 'INSEMINACAO', 'COBERTURA']);
      const s = { tipo: 'REPRODUCAO', sub, data: D, itens: ids.map((id) => ({ id })), estacao: null, custo: null };
      preencherReproducao(S, rnd, s);
      return registrar(s, 'exposição da fêmea (' + sub.toLowerCase() + ')');
    }
    const s = { tipo: 'REPRODUCAO', sub: 'DIAGNOSTICO_GESTACAO', data: D, itens: ids.map((id) => ({ id, resultado: 'POSITIVO', idade: sorteio(rnd, [60, 120, 200]), prevista: null })), estacao: null, metodo: 'PALPACAO', custo: null, touros: [], touro: null, semen: null, fim: null };
    return registrar(s, 'diagnóstico positivo');
  }
  if (em(['diagnosticoDeQuemSaiu', 'saidaAntesDoRegistro'])) {
    const r = sorteio(rnd, vigentesDe(S, 'REPRODUCAO').filter((x) => x.data >= marco && presenca(S, x.animal_id, HOJE).fim));
    if (!r) return preparoDe(sis, S, rnd, k, base, P, 'partoDaPrenhe');
    return saida(r.animal_id, r.data, 'saída da fêmea com registro reprodutivo');
  }
  if (em(['saidaAntesDaPesagem', 'pesagemDeQuemSaiu', 'pesagemForaDaPermanencia', 'importacaoDeQuemSaiu'])) {
    const p = sorteio(rnd, vigentesDe(S, 'PESAGENS').filter((x) => x.data_pesagem >= marco && presenca(S, x.animal_id, HOJE).fim));
    if (!p) return preparoDe(sis, S, rnd, k, base, P, 'dosePorKg');
    return saida(p.animal_id, p.data_pesagem, 'saída de quem tem pesagem');
  }
  if (qual === 'dosePorKg') {
    const D = naFaixa(sorteio(rnd, [HOJE, somaDias(HOJE, -60), somaDias(HOJE, -200)]));
    const ids = animaisPara(S, rnd, D, 3, (id, p) => p.dia).filter((id) => existe(S, id));
    if (!ids.length) return null;
    return registrar({ tipo: 'PESAGEM', data: D, momento: 'ROTINA', metodo: 'BALANCA', jejum: false, itens: itensPesagem(S, rnd, ids, D), lote: null }, 'pesagem');
  }
  // A venda do animal tratado depois do fim da carência (que a correção leva depois para dentro dela).
  if (qual === 'vendaParaCarencia' && rnd() < 0.6) {
    const r = sorteio(rnd, vigentesDe(S, 'SANIDADE').filter((x) => x.data_aplicacao >= marco && x.tipo_procedimento !== 'DOENCA' && presenca(S, x.animal_id, HOJE).fim && existe(S, x.animal_id)));
    if (r) {
      const fim = fimCarenciaDe(r) || somaDias(r.data_aplicacao, 20);
      const spec = { tipo: 'VENDA', data: ateHoje(somaDias(fim, sorteio(rnd, [1, 10, 40]))), ids: [r.animal_id], neg: negocioLimpo(rnd, 1) };
      return registrar(spec, 'venda do animal tratado, depois da carência');
    }
  }
  // A aplicação com carência (a venda na carência e a importação dela partem daqui).
  if (em(['importacaoNaCarencia', 'vendaParaCarencia', 'sanidadeSobreVenda'])) return interacaoDe(sis, S, rnd, k, base, P, 'vendaCarencia');
  return null;
}
function interacaoDe(sis, S, rnd, k, base, P, qual) {
  const registrar = (spec, rotulo) => (spec ? Object.assign(base, { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'interação: ' + rotulo }) : null);
  const corrigir = (eid, spec, rotulo) => (spec ? Object.assign(base, { rota: 'evento.corrigir', dados: Object.assign(montarDados(sis, spec), { event_id: eid, justificativa: 'Corrigindo o lançamento' }), spec, rotulo: 'interação: ' + rotulo }) : null);
  const specDe = (e) => (sis.specs.has(e.event_id) ? js(sis.specs.get(e.event_id).spec) : specDoGravado(sis, S, rnd, e));
  const animaisDoEvento = (eid) => S.t.EVENTO_ANIMAIS.filter((l) => l.event_id === eid).map((l) => l.animal_id);
  if (qual === 'vendaCarencia') {
    const x = sorteio(rnd, vigentesDe(S, 'SANIDADE').map((r) => ({ r, fim: fimCarenciaDe(r) })).filter((y) => y.fim && y.r.data_aplicacao >= (S.marco || D0)));
    if (!x || rnd() < 0.25) {
      // Ainda sem aplicação com carência (ou às vezes outra): a aplicação com carência, que a venda seguinte encontra.
      const D = ateHoje(somaDias(HOJE, -Math.floor(rnd() * 90)));
      const ids = animaisPara(S, rnd, D, 2, (id, p) => p.fim).filter((id) => existe(S, id));
      if (!ids.length) return null;
      const s = propostaSanidade(sis, S, rnd, sorteio(rnd, ['VERMIFUGACAO', 'MEDICACAO']), D, ids);
      Object.assign(s, { carencia: sorteio(rnd, [30, 45, 60]), protocolo: null, custo: null });
      return registrar(s, 'aplicação com carência');
    }
    const meio = somaDias(x.r.data_aplicacao, Math.floor(diasEntre(x.r.data_aplicacao, x.fim) / 2));
    const D = ateHoje(sorteio(rnd, [x.r.data_aplicacao, meio, x.fim, x.fim, somaDias(x.fim, 1)]));
    // Passada 2: quase sempre o negócio sem erro de propósito (para a venda chegar à carência).
    const spec = { tipo: 'VENDA', data: D, ids: [x.r.animal_id], neg: rnd() < 0.75 ? negocioLimpo(rnd, 1) : negocio(rnd, 1, true) };
    spec.neg.finalidade = rnd() < 0.5 ? 'ABATE' : null;
    return registrar(spec, 'venda na carência' + (spec.neg.finalidade ? ' (abate)' : ''));
  }
  if (qual === 'sanidadeSobreVenda') {
    const l = sorteio(rnd, S.linhas.filter((y) => y.tipo === 'VENDA' && !y.pre));
    if (!l) return null;
    const ent = S.linhasDe(l.animal).filter((y) => y.efeito === 1 && y.data <= l.data).pop();
    const ini = ent ? ent.data : S.marco || D0;
    const dApl = sorteio(rnd, [l.data, diasEntre(ini, l.data) <= 120 ? ini : l.data, somaDias(l.data, -Math.min(Math.max(0, diasEntre(ini, l.data)), 1 + Math.floor(rnd() * 60)))]);
    const s = propostaSanidade(sis, S, rnd, sorteio(rnd, ['VERMIFUGACAO', 'MEDICACAO', 'VACINACAO']), dApl, [l.animal]);
    s.carencia = Math.max(0, diasEntre(dApl, l.data) + sorteio(rnd, [0, 0, 1, 15, -1]));
    return registrar(s, 'aplicação retroativa sobre a venda');
  }
  if (qual === 'importacaoNaCarencia') {
    // O mesmo encontro pela importação: a venda importada de um animal em carência, ou a aplicação importada com carência
    // sobre a venda gravada (o aviso CARENCIA_ATIVA no bloco, com a política na venda para abate).
    const b = (id) => (S.animais.get(id) || {}).brinco;
    if (rnd() < 0.5) {
      const x = sorteio(rnd, vigentesDe(S, 'SANIDADE').map((r) => ({ r, fim: fimCarenciaDe(r) })).filter((y) => y.fim && b(y.r.animal_id) && y.r.data_aplicacao >= (S.marco || D0)));
      if (!x) return null;
      const D = ateHoje(sorteio(rnd, [x.r.data_aplicacao, x.fim, somaDias(x.fim, 1)]));
      const texto = ['grupo;data;comprador;finalidade;modalidade;preco;bruto;brinco;parcelas', ['V1', br(D), 'Frigorífico Boi Bom', rnd() < 0.5 ? 'abate' : 'recria e engorda', 'cabeça', '2.500,00', '2.500,00', b(x.r.animal_id), ''].join(';')].join('\n');
      return Object.assign(base, { rota: 'importacao.criar', dados: { tipo: 'VENDAS', arquivo_nome: 'vendas-carencia-' + k + '.csv', texto, formato: FORMATO }, mapa: { colunas: { grupo: 'grupo', data: 'data', comprador: 'comprador', finalidade: 'finalidade', modalidade: 'modalidade', preco: 'preco', bruto: 'valor_bruto', brinco: 'brinco', parcelas: 'parcelas' }, confiancas: {}, padroes: {} }, rotulo: 'interação: importar a venda de um animal em carência' });
    }
    const l = sorteio(rnd, S.linhas.filter((y) => y.tipo === 'VENDA' && !y.pre && b(y.animal)));
    if (!l) return null;
    const dApl = somaDias(l.data, -sorteio(rnd, [0, 5, 20]));
    const texto = ['data;procedimento;produto;nome;modo;dose;unidade;diagnostico;carencia;proxima;brinco', [br(dApl), 'vermifugação', 'Vermífugo F', '', 'por cabeça', '5', '', '', String(diasEntre(dApl, l.data) + sorteio(rnd, [0, 10, -1])), '', b(l.animal)].join(';')].join('\n');
    return Object.assign(base, { rota: 'importacao.criar', dados: { tipo: 'SANIDADE', arquivo_nome: 'sanidade-venda-' + k + '.csv', texto, formato: FORMATO }, mapa: { colunas: { data: 'data', procedimento: 'procedimento', produto: 'produto', nome: 'nome_produto', modo: 'modo_dose', dose: 'dose_lancamento', unidade: 'unidade', diagnostico: 'diagnostico', carencia: 'carencia', proxima: 'proxima', brinco: 'brinco' }, confiancas: {}, padroes: {} }, rotulo: 'interação: importar a aplicação com carência sobre a venda' });
  }
  if (qual === 'pesagemDeQuemSaiu') {
    const id = sorteio(rnd, MOVEIS(S).filter((x) => { const a = S.animais.get(x); return a.data_saida && SAIDA_DO_REBANHO.indexOf(a.situacao_cadastral) >= 0; }));
    if (!id) return null;
    const sai = S.animais.get(id).data_saida;
    const D = ateHoje(sorteio(rnd, [sai, somaDias(sai, 1), somaDias(sai, 20), somaDias(sai, -1)]));
    const y = rnd();
    if (y < 0.6) return registrar({ tipo: 'PESAGEM', data: D, momento: 'ROTINA', metodo: 'BALANCA', jejum: false, itens: itensPesagem(S, rnd, [id], D), lote: null }, 'pesagem de quem saiu');
    if (y < 0.85) return registrar(propostaSanidade(sis, S, rnd, 'VERMIFUGACAO', D, [id]), 'aplicação em quem saiu');
    return registrar({ tipo: 'OCORRENCIA', data: D, ids: [id], oc: 'OBSERVACAO', desc: 'Visto no curral', custo: null }, 'ocorrência de quem saiu');
  }
  if (qual === 'saidaAntesDaPesagem' || qual === 'saidaAntesDoRegistro') {
    // A venda, a morte ou o descarte levados para antes de um fato do animal (pesagem, ou registro reprodutivo).
    const cand = [];
    S.t.EVENTOS.filter((e) => S.vig.get(e.event_id) && ['VENDA', 'MORTE', 'DESCARTE'].indexOf(e.event_type) >= 0).forEach((e) => {
      const ids = animaisDoEvento(e.event_id);
      const depoisDoMarco = (d) => !S.marco || d > S.marco;
      if (qual === 'saidaAntesDaPesagem') vigentesDe(S, 'PESAGENS').filter((p) => ids.indexOf(p.animal_id) >= 0 && p.data_pesagem <= e.event_date && depoisDoMarco(p.data_pesagem)).forEach((p) => cand.push({ e, data: p.data_pesagem }));
      else vigentesDe(S, 'REPRODUCAO').filter((r) => ids.indexOf(r.animal_id) >= 0 && r.data <= e.event_date && depoisDoMarco(r.data)).forEach((r) => cand.push({ e, data: r.data }));
    });
    const x = sorteio(rnd, cand);
    const spec = x && specDe(x.e);
    if (!spec) return null;
    spec.data = sorteio(rnd, [somaDias(x.data, -1), x.data]);
    return corrigir(x.e.event_id, spec, x.e.event_type.toLowerCase() + (qual === 'saidaAntesDaPesagem' ? ' levada para antes da pesagem' : ' levada para antes do registro reprodutivo'));
  }
  if (qual === 'diagnosticoDeQuemSaiu') {
    const id = sorteio(rnd, MOVEIS(S).filter((x) => fem(S, x) && S.animais.get(x).data_saida && S.animais.get(x).situacao_cadastral !== 'ATIVO'));
    if (!id) return null;
    const sai = S.animais.get(id).data_saida;
    const s = { tipo: 'REPRODUCAO', sub: sorteio(rnd, ['DIAGNOSTICO_GESTACAO', 'DIAGNOSTICO_GESTACAO', 'ABORTO']), data: ateHoje(sorteio(rnd, [sai, somaDias(sai, 1), somaDias(sai, -20), somaDias(sai, 40)])), itens: [{ id }], estacao: null, custo: null };
    preencherReproducao(S, rnd, s);
    return registrar(s, 'diagnóstico de fêmea que saiu');
  }
  if (qual === 'partoDaPrenhe') {
    const id = sorteio(rnd, MOVEIS(S).filter((x) => existe(S, x) && fem(S, x) && S.animais.get(x).situacao_reprodutiva === 'PRENHA'));
    if (!id) return null;
    const dg = ultimoReg(S, id, (r) => r.tipo_evento === 'DIAGNOSTICO_GESTACAO' && r.resultado === 'POSITIVO');
    const gest = paramNum(S, 'dias_gestacao', 290);
    const prev = dg ? dg.data_prevista_parto || somaDias(dg.data, gest - (typeof dg.idade_gestacional_dias === 'number' ? dg.idade_gestacional_dias : 140)) : S.animais.get(id).data_prevista_parto || HOJE;
    const D = ateHoje(sorteio(rnd, dg ? [prev, somaDias(prev, -15), somaDias(dg.data, 10), somaDias(dg.data, -3), dg.data] : [prev, HOJE]));
    const s = tipoDoRegistro('NASCIMENTO').propor({ sis, S, rnd, D, P });
    if (!s) return null;
    Object.assign(s, { mae: id, data: D });
    s.crias.forEach((c) => { if (rnd() < 0.6) c.brinco = null; });
    return registrar(s, 'parto da prenhe');
  }
  if (qual === 'partoCorrigido') {
    const partos = S.t.EVENTOS.filter((e) => S.vig.get(e.event_id) && e.event_type === 'NASCIMENTO');
    const maeDe = (e) => (S.t.EVENTO_ANIMAIS.find((l) => l.event_id === e.event_id && l.papel === 'MATRIZ') || {}).animal_id;
    const comDg = partos.filter((e) => vigentesDe(S, 'REPRODUCAO').some((r) => r.animal_id === maeDe(e) && r.tipo_evento === 'DIAGNOSTICO_GESTACAO'));
    const e = sorteio(rnd, comDg.length && rnd() < 0.85 ? comDg : partos);
    if (!e) return null;
    const y = rnd();
    if (y < 0.15) return Object.assign(base, { rota: 'evento.estornar', dados: { event_id: e.event_id, justificativa: 'Lançado errado' }, rotulo: 'interação: estorno do parto depois do diagnóstico' });
    const spec = specDe(e);
    if (!spec) return null;
    const dgs = vigentesDe(S, 'REPRODUCAO').filter((r) => r.animal_id === spec.mae && r.tipo_evento === 'DIAGNOSTICO_GESTACAO');
    if (y < 0.75 && dgs.length) { const dg = sorteio(rnd, dgs); spec.data = ateHoje(sorteio(rnd, [somaDias(dg.data, -1), dg.data, somaDias(dg.data, 1), somaDias(dg.data, -60), somaDias(dg.data, 150)])); }
    else { const outra = sorteio(rnd, MOVEIS(S).filter((x) => fem(S, x) && x !== spec.mae && presenca(S, x, spec.data).dia)); if (outra) spec.mae = outra; else spec.data = ateHoje(somaDias(spec.data, 30)); }
    return corrigir(e.event_id, spec, 'parto corrigido depois do diagnóstico');
  }
  if (qual === 'aborto') {
    const id = sorteio(rnd, MOVEIS(S).filter((x) => existe(S, x) && fem(S, x) && ['PRENHA', 'INSEMINADA', 'EXPOSTA'].indexOf(S.animais.get(x).situacao_reprodutiva) >= 0));
    if (!id) return null;
    const u = ultimoReg(S, id, () => true);
    const s = { tipo: 'REPRODUCAO', sub: 'ABORTO', data: ateHoje(u ? sorteio(rnd, [somaDias(u.data, 1), somaDias(u.data, 40), u.data, somaDias(u.data, -1)]) : HOJE), itens: [{ id }], estacao: null, custo: null };
    preencherReproducao(S, rnd, s);
    return registrar(s, 'aborto');
  }
  if (qual === 'estornoInsumoConsumido' || qual === 'entradaInsumoMenor') {
    const saidas = vigentesDe(S, 'MOVIMENTOS_ESTOQUE').filter((m) => m.tipo === 'SAIDA');
    const estoques = S.t.EVENTOS.filter((e) => S.vig.get(e.event_id) && e.event_type === 'ESTOQUE' && e.event_subtype === 'ENTRADA');
    const consumidas = estoques.filter((e) => S.t.MOVIMENTOS_ESTOQUE.some((m) => m.event_id === e.event_id && saidas.some((s) => s.product_id === m.product_id)));
    const e = sorteio(rnd, consumidas.length ? consumidas : estoques);
    if (!e) return null;
    if (qual === 'estornoInsumoConsumido' || !sis.specs.has(e.event_id)) return Object.assign(base, { rota: 'evento.estornar', dados: { event_id: e.event_id, justificativa: 'Compra lançada errado' }, rotulo: 'interação: estorno da compra de insumo já consumido' });
    const spec = js(sis.specs.get(e.event_id).spec);
    spec.emb = null;
    spec.qtd = sorteio(rnd, [1, 2.5]);
    if (rnd() < 0.4) spec.data = ateHoje(somaDias(spec.data, 60));
    return corrigir(e.event_id, spec, 'compra de insumo corrigida para menos');
  }
  if (qual === 'desmamaDasCrias') {
    const crias = MOVEIS(S).filter((x) => { const a = S.animais.get(x); return a.situacao_cadastral === 'ATIVO' && a.origem === 'NASCIDO' && a.data_nascimento && !S.linhasDe(x).some((l) => l.tipo === 'DESMAMA'); });
    const ids = alguns(rnd, crias, 3);
    if (!ids.length) return null;
    const nasc = ids.map((x) => S.animais.get(x).data_nascimento).sort().pop();
    const D = ateHoje(sorteio(rnd, [somaDias(nasc, 210), somaDias(nasc, 120), HOJE, somaDias(nasc, 240)]));
    return registrar({ tipo: 'DESMAMA', data: D, itens: ids.map((x) => ({ id: x, peso: rnd() < 0.6 ? sorteio(rnd, [150, 182.5, 210]) : null })), pasto: rnd() < 0.6 ? sorteio(rnd, P) : null, metodo: null }, 'desmama das crias');
  }
  if (qual === 'castracaoDoTouro') {
    const l = sorteio(rnd, S.linhas.filter((y) => y.papel === 'TOURO'));
    const id = l ? l.animal : sorteio(rnd, MOVEIS(S).filter((x) => existe(S, x) && !fem(S, x) && S.animais.get(x).castrado !== true));
    if (!id) return null;
    const D = ateHoje(l ? sorteio(rnd, [l.data, somaDias(l.data, -1), somaDias(l.data, 1)]) : HOJE);
    return registrar({ tipo: 'CASTRACAO', data: D, ids: [id], metodo: 'Burdizzo', custo: null }, 'castração do touro');
  }
  if (qual === 'dosePorKg') {
    const pes = vigentesDe(S, 'PESAGENS');
    const p = sorteio(rnd, pes.filter((q) => !S.marco || q.data_pesagem >= S.marco));
    if (!p) return null;
    const D = ateHoje(sorteio(rnd, [p.data_pesagem, somaDias(p.data_pesagem, 1), somaDias(p.data_pesagem, 200), somaDias(p.data_pesagem, -1)]));
    const mais = animaisPara(S, rnd, D, 2, (id, pr) => pr.dia && pes.some((q) => q.animal_id === id && q.data_pesagem <= D)).filter((id) => id !== p.animal_id && existe(S, id));
    const s = propostaSanidade(sis, S, rnd, sorteio(rnd, ['VERMIFUGACAO', 'MEDICACAO']), D, [p.animal_id].concat(rnd() < 0.6 ? mais : []));
    Object.assign(s, { prod: s.sub === 'VERMIFUGACAO' ? sis.produtos.vermifugo : sis.produtos.antibiotico, nome: null, unidade: null, modo: 'POR_PESO', doseRef: sorteio(rnd, [0.02, 0.01, 0.025, 0.0333]), qtd: null, protocolo: null });
    s.itens.forEach((x) => { x.dose = null; });
    if (rnd() < 0.15) s.itens[0].dose = 7.5;
    return registrar(s, 'dose por kg');
  }
  // ---- Fuzz das Fases 1 a 3, passada 2: as interações novas ----
  const marco = S.marco || D0;
  if (qual === 'vendaParaCarencia') {
    // A venda gravada levada, por correção, para dentro da carência de uma aplicação do animal; ou a aplicação corrigida com a
    // carência que passa a cobrir a venda gravada (o aviso CARENCIA_ATIVA, e a política na venda para abate, na correção).
    const pares = [];
    S.t.EVENTOS.filter((e) => S.vig.get(e.event_id) && e.event_type === 'VENDA' && e.pre_marco_zero !== true).forEach((e) => {
      animaisDoEvento(e.event_id).forEach((id) => vigentesDe(S, 'SANIDADE').filter((r) => r.animal_id === id && r.data_aplicacao >= marco && r.tipo_procedimento !== 'DOENCA').forEach((r) => pares.push({ e, r })));
    });
    const x = sorteio(rnd, pares);
    if (!x) return null;
    const fim = fimCarenciaDe(x.r);
    if (fim && rnd() < 0.5) {
      const spec = specDe(x.e);
      if (!spec) return null;
      spec.data = ateHoje(sorteio(rnd, [x.r.data_aplicacao, fim, somaDias(fim, 1), somaDias(x.r.data_aplicacao, Math.floor(diasEntre(x.r.data_aplicacao, fim) / 2))]));
      if (spec.neg && rnd() < 0.4) spec.neg.finalidade = 'ABATE';
      return corrigir(x.e.event_id, spec, 'venda levada para dentro da carência');
    }
    if (x.r.data_aplicacao > x.e.event_date) return null;
    const spec = specDe(S.ev.get(x.r.event_id));
    if (!spec || spec.tipo !== 'SANIDADE') return null;
    spec.carencia = Math.max(1, diasEntre(x.r.data_aplicacao, x.e.event_date) + sorteio(rnd, [0, 0, 1, 20, -1]));
    return corrigir(x.r.event_id, spec, 'aplicação corrigida com a carência sobre a venda');
  }
  if (qual === 'aplicacaoAcimaDoEstoque') {
    // O consumo acima do saldo do produto com estoque controlado, no registro ou na correção que aumenta a quantidade.
    const p = sorteio(rnd, S.t.PRODUTOS.filter((x) => x.controla_estoque === true && x.ativo !== false));
    if (!p) return null;
    const saldo = typeof p.estoque_atual === 'number' ? p.estoque_atual : 0;
    const qtd = Math.max(0.5, Math.round((Math.max(0, saldo) + sorteio(rnd, [0.5, 10, 0, 100])) * 100) / 100);
    const apls = vigentesDe(S, 'SANIDADE').filter((r) => r.produto_id === p.product_id && sis.specs.has(r.event_id));
    if (apls.length && rnd() < 0.4) {
      const r = sorteio(rnd, apls);
      const spec = js(sis.specs.get(r.event_id).spec);
      if (spec.tipo !== 'SANIDADE' || spec.sub === 'DOENCA') return null;
      Object.assign(spec, { prod: p.product_id, nome: null, unidade: null, modo: 'TOTAL', doseRef: null, qtd });
      spec.itens.forEach((i) => { i.dose = null; });
      return corrigir(r.event_id, spec, 'aplicação corrigida acima do estoque');
    }
    const datas = vigentesDe(S, 'MOVIMENTOS_ESTOQUE').filter((m) => m.product_id === p.product_id).map((m) => m.data).sort();
    const D = ateHoje(sorteio(rnd, datas.length ? [HOJE, datas[0], somaDias(datas[0], -1), datas[datas.length - 1]] : [HOJE]));
    const ids = animaisPara(S, rnd, D, 2, (id, pr) => pr.dia).filter((id) => existe(S, id));
    if (!ids.length) return null;
    const s = propostaSanidade(sis, S, rnd, p.categoria === 'VACINA' ? 'VACINACAO' : p.categoria === 'VERMIFUGO' ? 'VERMIFUGACAO' : 'MEDICACAO', D, ids);
    Object.assign(s, { prod: p.product_id, nome: null, unidade: null, modo: 'TOTAL', doseRef: null, qtd, protocolo: null, lote: null, validade: null });
    s.itens.forEach((i) => { i.dose = null; });
    return registrar(s, 'aplicação acima do estoque');
  }
  if (qual === 'carenciaDoCadastro') {
    // Rodada 3 da revisão da Fase 3 (achado 1): a aplicação com produto do cadastro que tem carência padrão, sem os dias
    // informados (às vezes o 0, "sem carência"), registrada ou importada: o efeito confere a carência gravada.
    const p = sorteio(rnd, S.t.PRODUTOS.filter((x) => x.ativo !== false && typeof x.carencia_padrao_dias === 'number' && x.carencia_padrao_dias > 0));
    if (!p) return null;
    const D = ateHoje(sorteio(rnd, [HOJE, somaDias(HOJE, -20), somaDias(HOJE, -90)]));
    const ids = animaisPara(S, rnd, D, 2, (id, pr) => pr.dia).filter((id) => existe(S, id));
    if (!ids.length || D < (S.marco || HOJE)) return null;
    const s = propostaSanidade(sis, S, rnd, p.categoria === 'VACINA' ? 'VACINACAO' : p.categoria === 'VERMIFUGO' ? 'VERMIFUGACAO' : 'MEDICACAO', D, ids);
    Object.assign(s, { prod: p.product_id, nome: null, unidade: null, modo: 'POR_CABECA', doseRef: 1, qtd: null, protocolo: null, carencia: rnd() < 0.15 ? 0 : null });
    s.itens.forEach((i) => { i.dose = null; });
    return registrar(s, 'aplicação sem os dias de carência, com a carência do cadastro');
  }
  if (qual === 'movimentoDepoisDaContagem') {
    // Rodada 3 da revisão da Fase 3 (achado 16): o movimento do mesmo dia gravado depois de uma contagem (a vacinação da
    // tarde, a perda, a compra que chegou) fica depois dela na ordem do dia (11: a ordem de registro) e é aceito; o efeito e o
    // replay conferem o saldo.
    const conts = vigentesDe(S, 'MOVIMENTOS_ESTOQUE').filter((m) => m.tipo === 'AJUSTE' && ((S.ev.get(m.event_id) || {}).payload_json || {}).motivo_ajuste === 'CONTAGEM');
    const m = sorteio(rnd, conts);
    const p = m && S.t.PRODUTOS.find((x) => x.product_id === m.product_id && x.ativo !== false && x.controla_estoque === true);
    if (!p) return null;
    const x = rnd();
    if (x < 0.45) {
      const ids = animaisPara(S, rnd, m.data, 2, (id, pr) => pr.dia).filter((id) => existe(S, id));
      if (!ids.length) return null;
      const s = propostaSanidade(sis, S, rnd, p.categoria === 'VACINA' ? 'VACINACAO' : p.categoria === 'VERMIFUGO' ? 'VERMIFUGACAO' : 'MEDICACAO', m.data, ids);
      Object.assign(s, { prod: p.product_id, nome: null, unidade: null, modo: 'POR_CABECA', doseRef: 1, qtd: null, protocolo: null, lote: null, validade: null });
      s.itens.forEach((i) => { i.dose = null; });
      return registrar(s, 'aplicação no dia da contagem, depois dela');
    }
    const s = { tipo: 'ESTOQUE', sub: x < 0.75 ? 'AJUSTE' : 'ENTRADA', data: m.data, prod: p.product_id };
    preencherEstoque(S, rnd, s);
    if (s.sub === 'AJUSTE') Object.assign(s, { motivo: 'PERDA', contado: null, qtd: sorteio(rnd, [1, 2]) });
    else Object.assign(s, { emb: null, qtd: sorteio(rnd, [5, 20]) });
    return registrar(s, (s.sub === 'AJUSTE' ? 'perda' : 'compra') + ' no dia da contagem, depois dela');
  }
  if (qual === 'acertoRetroativo') {
    // O acerto de estoque (contagem ou perda) datado antes de saídas já gravadas: o saldo dos dias seguintes muda com ele.
    const p = sorteio(rnd, S.t.PRODUTOS.filter((x) => x.controla_estoque === true && x.ativo !== false));
    const m = p && sorteio(rnd, vigentesDe(S, 'MOVIMENTOS_ESTOQUE').filter((y) => y.product_id === p.product_id));
    if (!m) return null;
    const s = { tipo: 'ESTOQUE', sub: 'AJUSTE', data: ateHoje(sorteio(rnd, [m.data, somaDias(m.data, -1), somaDias(m.data, 1)])), prod: p.product_id };
    preencherEstoque(S, rnd, s);
    if (rnd() < 0.6) Object.assign(s, { motivo: 'CONTAGEM', contado: sorteio(rnd, [0, 1, 5]), qtd: null });
    else Object.assign(s, { motivo: sorteio(rnd, ['PERDA', 'VENCIMENTO']), contado: null, qtd: sorteio(rnd, [5, 50]) });
    return registrar(s, 'acerto de estoque antes de saídas gravadas');
  }
  if (qual === 'partoDaVazia') {
    // O parto da fêmea que não está prenhe (vazia pelo diagnóstico, exposta, inseminada), antes e depois do último registro.
    const id = sorteio(rnd, MOVEIS(S).filter((x) => existe(S, x) && fem(S, x) && ['VAZIA', 'EXPOSTA', 'INSEMINADA'].indexOf(S.animais.get(x).situacao_reprodutiva) >= 0 && presenca(S, x, HOJE).fim));
    if (!id) return null;
    const u = ultimoReg(S, id, () => true);
    const D = ateHoje(u ? sorteio(rnd, [somaDias(u.data, 1), somaDias(u.data, 280), u.data, somaDias(u.data, -1), somaDias(u.data, 30)]) : HOJE);
    const s = tipoDoRegistro('NASCIMENTO').propor({ sis, S, rnd, D, P });
    if (!s) return null;
    Object.assign(s, { mae: id, data: D });
    s.crias.forEach((c) => { if (rnd() < 0.6) c.brinco = null; });
    return registrar(s, 'parto da fêmea que não estava prenhe');
  }
  if (qual === 'depoisDoParto') {
    // O diagnóstico, o aborto, a exposição ou a inseminação da mãe em volta do parto (o registro novo, ou o registro dela
    // levado por correção para perto do parto): a gestação que o parto encerrou (PARTO_NA_GESTACAO) e a situação depois.
    const e = sorteio(rnd, S.t.EVENTOS.filter((x) => S.vig.get(x.event_id) && x.event_type === 'NASCIMENTO' && x.pre_marco_zero !== true));
    const mae = e && (S.t.EVENTO_ANIMAIS.find((l) => l.event_id === e.event_id && l.papel === 'MATRIZ') || {}).animal_id;
    if (!mae) return null;
    const D = ateHoje(sorteio(rnd, [somaDias(e.event_date, -1), e.event_date, somaDias(e.event_date, 1), somaDias(e.event_date, 20), somaDias(e.event_date, -60)]));
    const regs = vigentesDe(S, 'REPRODUCAO').filter((r) => r.animal_id === mae && sis.specs.has(r.event_id) && r.tipo_evento !== 'DESMAMA');
    if (regs.length && rnd() < 0.4) {
      const r = sorteio(rnd, regs);
      const spec = js(sis.specs.get(r.event_id).spec);
      if (spec.tipo !== 'REPRODUCAO') return null;
      spec.data = D;
      return corrigir(r.event_id, spec, 'registro reprodutivo levado para perto do parto');
    }
    const sub = sorteio(rnd, ['DIAGNOSTICO_GESTACAO', 'DIAGNOSTICO_GESTACAO', 'ABORTO', 'EXPOSICAO', 'INSEMINACAO']);
    const s = { tipo: 'REPRODUCAO', sub, data: D, itens: [{ id: mae }], estacao: null, custo: null };
    preencherReproducao(S, rnd, s);
    if (sub === 'DIAGNOSTICO_GESTACAO' && rnd() < 0.6) Object.assign(s.itens[0], { resultado: 'POSITIVO', idade: sorteio(rnd, [30, 120, 250]), prevista: null });
    return registrar(s, 'registro da mãe em volta do parto (' + sub.toLowerCase() + ')');
  }
  if (qual === 'desmamaEVenda') {
    // A cria ao pé e a desmama com as saídas: a venda (ou a morte) da mãe com a cria ao pé, a saída da cria desmamada, a
    // desmama corrigida para depois da saída da cria e o estorno da desmama da cria que já saiu.
    const y = rnd();
    if (y < 0.35) {
      const id = sorteio(rnd, MOVEIS(S).filter((x) => existe(S, x) && fem(S, x) && S.animais.get(x).cria_ao_pe === true && presenca(S, x, HOJE).fim));
      if (!id) return null;
      const filhos = MOVEIS(S).filter((c) => S.animais.get(c).mae_id === id && S.animais.get(c).data_nascimento && presenca(S, c, HOJE).fim);
      const nasc = filhos.map((c) => S.animais.get(c).data_nascimento).sort().pop() || HOJE;
      const tipo = sorteio(rnd, ['VENDA', 'VENDA', 'MORTE']);
      const spec = { tipo, data: ateHoje(sorteio(rnd, [nasc, somaDias(nasc, 30), HOJE])), ids: [id].concat(tipo === 'VENDA' && rnd() < 0.4 ? filhos.slice(0, 1) : []) };
      if (tipo === 'VENDA') spec.neg = negocioLimpo(rnd, spec.ids.length);
      return registrar(spec, (tipo === 'VENDA' ? 'venda' : 'morte') + ' da mãe com a cria ao pé');
    }
    const e = sorteio(rnd, S.t.EVENTOS.filter((x) => S.vig.get(x.event_id) && x.event_type === 'DESMAMA'));
    if (!e) return null;
    const crias = S.t.EVENTO_ANIMAIS.filter((l) => l.event_id === e.event_id && l.papel === 'SUJEITO').map((l) => l.animal_id);
    const saiu = crias.filter((x) => S.animais.get(x).data_saida && SAIDA_DO_REBANHO.indexOf(S.animais.get(x).situacao_cadastral) >= 0);
    if (saiu.length && y < 0.55) return Object.assign(base, { rota: 'evento.estornar', dados: { event_id: e.event_id, justificativa: 'Desmama lançada errado' }, rotulo: 'interação: estorno da desmama da cria que saiu' });
    if (saiu.length && y < 0.75) {
      const spec = specDe(e);
      if (!spec) return null;
      const sai = S.animais.get(saiu[0]).data_saida;
      spec.data = ateHoje(sorteio(rnd, [sai, somaDias(sai, 1)]));
      return corrigir(e.event_id, spec, 'desmama corrigida para depois da saída da cria');
    }
    const id = sorteio(rnd, crias.filter((x) => presenca(S, x, HOJE).fim));
    if (!id) return null;
    const spec = { tipo: sorteio(rnd, ['VENDA', 'VENDA', 'MORTE']), data: ateHoje(sorteio(rnd, [e.event_date, somaDias(e.event_date, 1), somaDias(e.event_date, -1), HOJE])), ids: [id] };
    if (spec.tipo === 'VENDA') spec.neg = negocioLimpo(rnd, 1);
    return registrar(spec, 'saída da cria desmamada');
  }
  if (qual === 'pesagemForaDaPermanencia') {
    // A pesagem gravada levada, por correção, para o dia da saída do animal, para depois dela ou para antes da entrada.
    const p = sorteio(rnd, vigentesDe(S, 'PESAGENS').filter((x) => sis.specs.has(x.event_id) && (S.ev.get(x.event_id) || {}).event_type === 'PESAGEM'));
    if (!p) return null;
    const a = S.animais.get(p.animal_id) || {};
    const ent = S.linhasDe(p.animal_id).filter((l) => l.efeito === 1).map((l) => l.data);
    const opcoes = (a.data_saida ? [a.data_saida, somaDias(a.data_saida, 1), somaDias(a.data_saida, 15)] : []).concat(ent.length ? [somaDias(ent[0], -1), ent[0]] : []);
    if (!opcoes.length) return null;
    const spec = js(sis.specs.get(p.event_id).spec);
    spec.data = ateHoje(sorteio(rnd, opcoes));
    return corrigir(p.event_id, spec, 'pesagem levada para fora da permanência');
  }
  if (qual === 'importacaoDeQuemSaiu') {
    // A importação de manejo de quem já saiu (no dia da saída, depois, na véspera): o brinco é o que estava no animal na data.
    const id = sorteio(rnd, MOVEIS(S).filter((x) => { const a = S.animais.get(x); return a.brinco && a.data_saida && SAIDA_DO_REBANHO.indexOf(a.situacao_cadastral) >= 0; }));
    if (!id) return null;
    const a = S.animais.get(id);
    const d = ateHoje(sorteio(rnd, [a.data_saida, somaDias(a.data_saida, 1), somaDias(a.data_saida, 10), somaDias(a.data_saida, -1)]));
    const tipo = fem(S, id) && rnd() < 0.35 ? 'REPRODUCAO' : sorteio(rnd, ['PESAGENS', 'OCORRENCIAS', 'SANIDADE']);
    const arq = {
      PESAGENS: [['grupo;data;brinco;peso', ['', br(d), a.brinco, dec(pesoPara(S, rnd, id, d))].join(';')], { grupo: 'grupo', data: 'data', brinco: 'brinco', peso: 'peso' }, { momento: 'ROTINA', metodo: 'BALANCA' }],
      OCORRENCIAS: [['data;tipo;descricao;brinco', [br(d), 'Observação geral', 'Visto no curral', a.brinco].join(';')], { data: 'data', tipo: 'tipo_ocorrencia', descricao: 'descricao', brinco: 'brinco' }, {}],
      SANIDADE: [['data;procedimento;produto;nome;modo;dose;unidade;diagnostico;carencia;proxima;brinco', [br(d), 'vermifugação', '', 'Ivermectina 1%', 'por cabeça', '5', 'mL', '', '', '', a.brinco].join(';')], { data: 'data', procedimento: 'procedimento', produto: 'produto', nome: 'nome_produto', modo: 'modo_dose', dose: 'dose_lancamento', unidade: 'unidade', diagnostico: 'diagnostico', carencia: 'carencia', proxima: 'proxima', brinco: 'brinco' }, {}],
      REPRODUCAO: [['data;registro;estacao;touro;brinco;resultado', [br(d), 'diagnóstico', '', '', a.brinco, sorteio(rnd, ['positivo', 'vazia'])].join(';')], { data: 'data', registro: 'registro', estacao: 'estacao', touro: 'touro', brinco: 'brinco', resultado: 'resultado' }, {}],
    }[tipo];
    return Object.assign(base, { rota: 'importacao.criar', dados: { tipo, arquivo_nome: tipo.toLowerCase() + '-quem-saiu-' + k + '.csv', texto: arq[0].join('\n'), formato: FORMATO }, mapa: { colunas: arq[1], confiancas: {}, padroes: arq[2] }, rotulo: 'interação: importar o manejo de quem saiu (' + tipo + ')' });
  }
  if (qual === 'estacaoMudada') {
    // A estação com registros: as datas mudadas no cadastro (os registros ficam com a estação deles) e a correção de um
    // registro dela fora das datas novas (a estação que o original usava vale na correção).
    const r = sorteio(rnd, vigentesDe(S, 'REPRODUCAO').filter((x) => x.estacao_id));
    const est = r && (S.t.ESTACOES_MONTA || []).find((e) => e.estacao_id === r.estacao_id);
    if (!est) return null;
    if (rnd() < 0.5) {
      const ini = somaDias(r.data, sorteio(rnd, [1, 30, -400]));
      const campos = rnd() < 0.6 ? { data_inicio: ini, data_fim: somaDias(ini, 90) } : { data_fim: somaDias(est.data_inicio, sorteio(rnd, [0, 10])) };
      return Object.assign(base, { rota: 'estacao.salvar', dados: { estacao_id: est.estacao_id, campos, justificativa: 'Datas da estação revistas' }, rotulo: 'interação: datas da estação mudadas com registros' });
    }
    const spec = specDe(S.ev.get(r.event_id));
    if (!spec || spec.tipo !== 'REPRODUCAO') return null;
    if (rnd() < 0.6) spec.data = ateHoje(sorteio(rnd, [somaDias(est.data_fim, 1), somaDias(est.data_inicio, -1), spec.data]));
    else spec.custo = { valor: 1234, vezes: null };
    return corrigir(r.event_id, spec, 'registro da estação corrigido fora das datas dela');
  }
  // A reprodução dentro (e na borda) da estação de monta; o diagnóstico das expostas nela.
  const est = sorteio(rnd, S.t.ESTACOES_MONTA || []);
  if (!est) return null;
  let sub = sorteio(rnd, ['EXPOSICAO', 'EXPOSICAO', 'COBERTURA', 'INSEMINACAO', 'DIAGNOSTICO_GESTACAO', 'DIAGNOSTICO_GESTACAO']);
  let D;
  let ids = [];
  if (sub === 'DIAGNOSTICO_GESTACAO') {
    D = ateHoje(somaDias(est.data_inicio, sorteio(rnd, [30, 60, 120, 200, -1])));
    const expostas = vigentesDe(S, 'REPRODUCAO').filter((r) => r.estacao_id === est.estacao_id && r.tipo_evento !== 'DIAGNOSTICO_GESTACAO').map((r) => r.animal_id);
    ids = alguns(rnd, expostas.filter((x, i, a) => a.indexOf(x) === i && presenca(S, x, D).dia), 4);
    // Passada 2: sem exposta para diagnosticar, a exposição na estação (o diagnóstico vem depois).
    if (!ids.length) sub = 'EXPOSICAO';
  }
  if (sub !== 'DIAGNOSTICO_GESTACAO') {
    const dur = Math.max(0, diasEntre(est.data_inicio, est.data_fim));
    D = ateHoje(somaDias(est.data_inicio, sorteio(rnd, [0, Math.floor(dur / 2), dur, dur + 1])));
    ids = femeasDoDia(S, rnd, D, 4);
  }
  if (!ids.length) return null;
  const s = { tipo: 'REPRODUCAO', sub, data: D, itens: ids.map((x) => ({ id: x })), estacao: est.estacao_id, custo: null };
  preencherReproducao(S, rnd, s);
  return registrar(s, 'reprodução na estação (' + sub.toLowerCase() + ')');
}

// ------------------------------------------------------------------ oráculos novos da passada 1 (Fases 1 a 3) ----
/**
 * A conferência da chave do bloco (Cliente.verificar → `operacao.status`): consulta, nada gravado; a situação é a do que
 * este sistema gravou com a chave (CONFIRMADA com o mesmo evento, ou INEXISTENTE).
 */
function executarStatus(sis, cmd, antesT, A, dv0, opcoes) {
  const falhas = [];
  const chave = (cmd.dados || {}).chave;
  let r;
  try { r = sis.api('operacao.status', { chave }); } catch (e) { return { falhas: [falha('EXCECAO', String(e && e.stack || e).slice(0, 1500))], r: null }; }
  const depoisT = tabelas(sis);
  const S = estado(depoisT);
  if (!r.ok) falhas.push(falha('STATUS', 'a conferência da chave foi recusada: ' + JSON.stringify(r.error).slice(0, 400)));
  else {
    const gravado = sis.chavesGravadas.get(chave);
    const esperado = gravado ? 'CONFIRMADA' : 'INEXISTENTE';
    contar('chave conferida ' + esperado);
    if (r.data.situacao !== esperado) falhas.push(falha('STATUS', 'a chave ' + chave + ' está ' + r.data.situacao + ', esperado ' + esperado));
    else if (gravado && (r.data.resumo || {}).event_id !== gravado) falhas.push(falha('STATUS', 'a chave ' + chave + ' aponta o evento ' + (r.data.resumo || {}).event_id + ', gravado ' + gravado));
  }
  if (sis.versao() !== dv0 || JSON.stringify(contagens(depoisT)) !== JSON.stringify(contagens(antesT))) falhas.push(falha('STATUS', 'a conferência da chave gravou'));
  if (!(opcoes || {}).semGlobal) falhas.push(...oraculoGlobal(sis, S, []));
  return { falhas, r, depoisT, S };
}

/** Vigente, ou de uma importação ainda em curso (o bloco importado grava antes da conclusão: o aviso é pedido nele). */
function vigenciaComImportacao(S) {
  const imp = (S.t.IMPORTACOES || []).filter((i) => i.status === 'IMPORTANDO').map((i) => i.import_id);
  return (eid) => {
    if (S.vig.get(eid)) return true;
    const e = S.ev.get(eid);
    return !!e && !!e.import_id && imp.indexOf(e.import_id) >= 0 && S.op.get(e.op_id) === 'CONFIRMADA' && e.event_type !== 'ESTORNO' && !S.anuladoPor.has(eid);
  };
}
/** O menor saldo ao fim de cada dia com movimento (03a, 4.7; RN-057), em décimos de milésimo: {saldo, data}. */
function menorSaldoDe(movs) {
  const porDia = new Map();
  movs.forEach((m) => porDia.set(m.data, (porDia.get(m.data) || 0) + Math.round(m.quantidade * 10000) * (m.tipo === 'SAIDA' ? -1 : 1)));
  let corrente = 0;
  let menor = { saldo: 0, data: null };
  Array.from(porDia.keys()).sort().forEach((d) => { corrente += porDia.get(d); if (corrente < menor.saldo) menor = { saldo: corrente, data: d }; });
  return menor;
}
/** As vendas em carência: venda vigente × aplicação vigente do animal cuja carência cobre a data da venda (RN-072). */
function paresCarencia(S, vale) {
  const out = new Map();
  const sans = (S.t.SANIDADE || []).filter((r) => vale(r.event_id));
  (S.t.VENDAS || []).forEach((v) => {
    if (!vale(v.event_id)) return;
    const E = S.ev.get(v.event_id);
    if (!E || E.pre_marco_zero === true) return;
    S.t.EVENTO_ANIMAIS.filter((l) => l.event_id === v.event_id).forEach((l) => {
      sans.forEach((r) => {
        const fim = fimCarenciaDe(r);
        if (r.animal_id !== l.animal_id || !fim || r.data_aplicacao > E.event_date || fim < E.event_date) return;
        out.set(v.event_id + '|' + l.animal_id + '|' + r.health_id, { abate: v.finalidade === 'ABATE', animal: l.animal_id, venda: E.event_date, fim });
      });
    });
  });
  return out;
}
/**
 * Os avisos que dependem do estado de antes e de depois valem em todo caminho (registro, correção, estorno, bloco
 * importado, desfazer): o estoque controlado que fica abaixo de zero em alguma data, mais baixo que antes
 * (ESTOQUE_INSUFICIENTE, RN-057, com a política), e a venda que passa a estar dentro da carência de uma aplicação
 * (CARENCIA_ATIVA, RN-072: na venda para abate, a política; nas demais, sempre o aviso). O comando aceito que cria a
 * situação passou pela confirmação (o pedido de NEEDS_CONFIRMATION, ou o aceite gravado no lançamento ou na operação) ou,
 * com BLOQUEIA, não podia ser aceito.
 */
function oraculoAvisosDeTransicao(cmd, A, S, pedidos) {
  if (!/^(evento\.(registrar|corrigir|estornar)|importacao\.(importarBloco|desfazer))$/.test(cmd.rota)) return [];
  const pol = politicaDe(A);
  const aceitos = new Set(pedidos);
  S.t.EVENTOS.forEach((e) => { if (!A.ev.has(e.event_id)) ((e.payload_json || {}).avisos_aceitos || []).forEach((a) => aceitos.add(a.codigo)); });
  const opsA = new Set(A.t.OPERACOES.map((o) => o.op_id));
  S.t.OPERACOES.forEach((o) => { if (!opsA.has(o.op_id)) (((o.resumo_json || {}).avisos_aceitos) || []).forEach((a) => aceitos.add(a.codigo)); });
  const out = [];
  const valeA = vigenciaComImportacao(A);
  const valeS = vigenciaComImportacao(S);
  // Estoque (o controle como estava antes do comando: ligar e desligar é cadastro, não passa por aqui).
  const polE = pol.ESTOQUE_INSUFICIENTE || 'AVISA';
  (A.t.PRODUTOS || []).forEach((p) => {
    if (p.controla_estoque !== true) return;
    const a = menorSaldoDe(A.t.MOVIMENTOS_ESTOQUE.filter((m) => m.product_id === p.product_id && valeA(m.event_id)));
    const d = menorSaldoDe(S.t.MOVIMENTOS_ESTOQUE.filter((m) => m.product_id === p.product_id && valeS(m.event_id)));
    if (!(d.saldo < 0 && d.saldo < a.saldo)) return;
    contar('estoque abaixo de zero pelo comando');
    const q = p.nome + ' ficou em ' + d.saldo / 10000 + ' em ' + d.data + ' (antes, o menor saldo era ' + a.saldo / 10000 + ')';
    if (polE === 'BLOQUEIA') out.push(falha('AVISO:ESTOQUE_BLOQUEIA', cmd.rota + ' aceito com a política BLOQUEIA: ' + q));
    else if (polE === 'AVISA' && !aceitos.has('ESTOQUE_INSUFICIENTE')) out.push(falha('AVISO:ESTOQUE_SEM_AVISO', cmd.rota + ' aceito sem o aviso ESTOQUE_INSUFICIENTE: ' + q));
  });
  // Carência × venda.
  const antes = paresCarencia(A, valeA);
  const polC = pol.CARENCIA_ATIVA || 'AVISA';
  paresCarencia(S, valeS).forEach((x, chave) => {
    if (antes.has(chave)) return;
    contar('venda que entrou na carência');
    const q = (S.animais.get(x.animal) || {}).codigo_interno + ' vendido em ' + x.venda + (x.abate ? ' para abate' : '') + ', em carência até ' + x.fim;
    if (x.abate && polC === 'BLOQUEIA') out.push(falha('AVISO:CARENCIA_BLOQUEIA', cmd.rota + ' aceito com a política BLOQUEIA da carência: ' + q));
    else if ((!x.abate || polC === 'AVISA') && !aceitos.has('CARENCIA_ATIVA')) out.push(falha('AVISO:CARENCIA_SEM_AVISO', cmd.rota + ' aceito sem o aviso CARENCIA_ATIVA: ' + q));
  });
  return out;
}

/** Meses completos de idade (o nascido em 31/01 completa 1 mês em 01/03). */
function mesesDe(nasc, d) {
  const [y1, m1, d1] = nasc.split('-').map(Number);
  const [y2, m2, d2] = d.split('-').map(Number);
  return (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
}
/** O primeiro dia em que o animal tem `m` meses completos. */
function completaMesesEm(nasc, m) {
  let d = somaDias(nasc, Math.max(0, m * 28 - 3));
  while (mesesDe(nasc, d) < m) d = somaDias(d, 1);
  return d;
}
/**
 * A agenda sanitária em D (05, RN-058 e RN-059; 03a, 4.9; 03b, seção 6) por um modelo escrito aqui, sobre as linhas cruas:
 * os animais no rebanho ao fim de D; por protocolo ativo de recorrência por intervalo ou de aplicação única, sem categoria
 * (as de campanha e as por categoria ficam de fora do modelo), a elegibilidade (sexo, faixa de idade) e o vencimento (a
 * próxima gravada na última aplicação do protocolo — a última pela data e pela posição na cadeia —, senão a última +
 * intervalo; nunca aplicado: o dia em que ficou elegível; aplicação única: ao completar a idade máxima, a mínima ou a
 * entrada; devendo, vencida até a aplicação); sem protocolo, a próxima informada na última aplicação do produto; e a
 * carência de cada animal (o maior fim, ≥ D, das aplicações até D).
 */
function modeloAgenda(S, D, cats) {
  const ant = paramNum(S, 'agenda_antecedencia_dias', 15);
  const protos = (S.t.PROTOCOLOS_SANITARIOS || []).filter((p) => p.ativo !== false);
  // Passada 2: também a campanha (os meses do ano; a perdida devida até abrir a janela da seguinte).
  // Revisão final da Fase 3 (achado 1): também os protocolos restritos a uma categoria, com a categoria de cada animal em D e
  // desde quando ele está nela (`cats`, categoriasNaData: a categoria vem do sistema; o trecho, andando dia a dia para trás).
  const modelados = new Set(protos.filter((p) => (!p.category_id || cats) && ['INTERVALO_DIAS', 'UNICA', 'CAMPANHA_MESES'].indexOf(p.recorrencia_tipo) >= 0).map((p) => p.protocol_id));
  const sans = vigentesDe(S, 'SANIDADE').map((r) => { const e = S.ev.get(r.event_id); return { r, data: r.data_aplicacao, raiz: S.raiz(e), seq: e.event_seq }; });
  const pend = [];
  const car = [];
  const situacao = (venc, cumprida, ante) => (cumprida || !venc ? 'EM_DIA' : D > venc ? 'VENCIDA' : diasEntre(D, venc) <= ante ? 'PROXIMA' : 'EM_DIA');
  S.animais.forEach((a, id) => {
    if (a.situacao_cadastral === 'EXTERNO' || !presenca(S, id, D).fim) return;
    const desde = (S.linhasDe(id).filter((l) => l.efeito === 1 && l.data <= D).pop() || {}).data || null;
    const apls = sans.filter((x) => x.r.animal_id === id && x.data <= D);
    protos.forEach((p) => {
      if (!modelados.has(p.protocol_id)) return;
      // Rodada 2 da revisão da Fase 3 (achado 10): numa data passada, só o protocolo que já valia nela (o cadastro ou a
      // primeira aplicação com ele, se antes). O INTERVALO_DIAS nunca aplicado segue vencendo desde que o animal ficou
      // elegível (03a, seção 4.9).
      const primeira = sans.filter((x) => x.r.protocol_id === p.protocol_id).map((x) => x.data).sort()[0] || null;
      // Rodada 3 (achados 21 e 23): o dia do cadastro no fuso da fazenda, não o dia UTC do created_at.
      const inicio = [p.created_at ? diaNoFuso(p.created_at) : null, primeira].filter(Boolean).sort()[0] || null;
      if (inicio && inicio > D) return;
      if (p.sexo_aplicavel !== 'AMBOS' && p.sexo_aplicavel !== a.sexo) return;
      // A categoria em D (05, seção 4.7) e o dia em que o animal entrou nela, que conta como o dia em que se tornou elegível.
      let naCat = null;
      if (p.category_id) {
        const c = cats.get(id);
        if (!c || c.cat !== p.category_id) return;
        naCat = c.desde;
        contar('agenda: protocolo por categoria conferido');
        if (naCat && desde && naCat > desde) contar('agenda: animal que entrou na categoria depois de entrar no rebanho');
      }
      const min = typeof p.idade_min_meses === 'number' ? p.idade_min_meses : null;
      const max = typeof p.idade_max_meses === 'number' ? p.idade_max_meses : null;
      const nasc = a.data_nascimento || null;
      let devendo = false;
      if (min !== null || max !== null) {
        if (!nasc || nasc > D) return;
        const idade = mesesDe(nasc, D);
        if (min !== null && idade < min) return;
        if (max !== null && idade >= max) {
          if (p.recorrencia_tipo !== 'UNICA') return;
          const comeco = [min !== null ? completaMesesEm(nasc, min) : nasc, desde, inicio, naCat].filter(Boolean).sort().pop();
          if (!(comeco && comeco < completaMesesEm(nasc, max))) return;
          devendo = true;
        }
      }
      const doProt = apls.filter((x) => x.r.protocol_id === p.protocol_id);
      let venc;
      let cumprida;
      // Segunda convergência, rodada 1 (achado 8): o nunca aplicado não vence antes de o protocolo valer (05, seção 4.7: elegível
      // quando o protocolo está ativo) — o vencimento é o mais tarde entre o de sempre e o início do protocolo.
      if (p.recorrencia_tipo === 'UNICA') {
        venc = max !== null && nasc ? completaMesesEm(nasc, max) : min !== null && nasc ? [completaMesesEm(nasc, min), naCat].filter(Boolean).sort().pop() : [desde, naCat].filter(Boolean).sort().pop() || D;
        if (inicio && venc && inicio > venc) { venc = inicio; contar('agenda: vencimento no início do protocolo'); }
        cumprida = doProt.length > 0;
      } else if (p.recorrencia_tipo === 'CAMPANHA_MESES') {
        // A campanha de cada mês vence no último dia dele e é cumprida pela aplicação entre o primeiro dia − tolerância e o
        // último + tolerância; a última campanha vencida desde que o animal ficou elegível (e desde o cadastro do protocolo),
        // não cumprida, continua devida até abrir a janela da seguinte; depois, vale a seguinte.
        const meses = (Array.isArray(p.meses_campanha) ? p.meses_campanha : []).filter((m) => Number.isInteger(m) && m >= 1 && m <= 12);
        if (!meses.length) { venc = null; cumprida = true; } else {
          const tol = typeof p.tolerancia_dias === 'number' ? p.tolerancia_dias : paramNum(S, 'agenda_tolerancia_dias', 7);
          const ano = Number(D.slice(0, 4));
          const dois = (n) => (n < 10 ? '0' : '') + n;
          const camps = [];
          [ano - 1, ano, ano + 1].forEach((y) => meses.forEach((m) => camps.push({ ini: y + '-' + dois(m) + '-01', fim: somaDias(m === 12 ? (y + 1) + '-01-01' : y + '-' + dois(m + 1) + '-01', -1) })));
          camps.sort((a, b) => cmp(a.fim, b.fim));
          const cumpre = (c) => doProt.some((x) => x.data >= somaDias(c.ini, -tol) && x.data <= somaDias(c.fim, tol));
          const elegivel = [desde, min !== null && nasc ? completaMesesEm(nasc, min) : null, naCat].filter(Boolean).sort().pop() || desde || D;
          const de = [elegivel, inicio].filter(Boolean).sort().pop();
          const passada = camps.filter((c) => c.fim < D && (!de || c.fim >= de)).pop() || null;
          const proxima = camps.filter((c) => c.fim >= D)[0];
          if (passada && !cumpre(passada) && D < somaDias(proxima.ini, -tol)) { venc = passada.fim; cumprida = false; } else { venc = proxima.fim; cumprida = cumpre(proxima); }
          contar('campanha da agenda conferida');
        }
      } else if (!doProt.length) {
        venc = [desde, min !== null && nasc ? completaMesesEm(nasc, min) : null, naCat].filter(Boolean).sort().pop() || desde || D;
        if (inicio && inicio > venc) { venc = inicio; contar('agenda: vencimento no início do protocolo'); }
        cumprida = false;
      } else {
        const u = ultimo(doProt).r;
        venc = u.data_proxima_aplicacao || (typeof p.intervalo_dias === 'number' ? somaDias(u.data_aplicacao, p.intervalo_dias) : null);
        cumprida = venc === null;
      }
      const sit = devendo && !cumprida ? 'VENCIDA' : situacao(venc, cumprida, typeof p.antecedencia_alerta_dias === 'number' ? p.antecedencia_alerta_dias : ant);
      if (sit !== 'EM_DIA') pend.push([id, p.protocol_id, p.product_id || '', venc, sit].join('|'));
    });
    // Sem protocolo: a próxima dose da última aplicação de cada produto do cadastro — a última de qualquer lançamento do
    // produto, com ou sem protocolo (revisão da Fase 3: a aplicação com protocolo cumpre a pendência sem protocolo).
    const porProduto = new Map();
    apls.forEach((x) => { if (x.r.produto_id) (porProduto.get(x.r.produto_id) || porProduto.set(x.r.produto_id, []).get(x.r.produto_id)).push(x); });
    porProduto.forEach((l, pid) => {
      const u = ultimo(l).r;
      if (u.protocol_id) contar('pendência sem protocolo cumprida por aplicação com protocolo');
      if (u.protocol_id || !u.data_proxima_aplicacao) return;
      const sit = situacao(u.data_proxima_aplicacao, false, ant);
      if (sit !== 'EM_DIA') pend.push([id, '', pid, u.data_proxima_aplicacao, sit].join('|'));
    });
    let fim = null;
    apls.forEach((x) => { const f = fimCarenciaDe(x.r); if (f && f >= D && (!fim || f > fim)) fim = f; });
    if (fim) car.push(id + '|' + fim);
  });
  return { modelados, pend: pend.sort(), car: car.sort() };
}
/**
 * O ganho médio diário de cada animal (03b, seção 5; RN-052; o indicador zootécnico da pesagem), por um modelo escrito
 * aqui: as pesagens vigentes individuais (balança; fita só com `gmd_aceita_fita`), uma por dia (a de depois na posição),
 * em ordem; entre duas consecutivas, ganho com uma casa, dias e GMD = ganho ÷ dias com três casas, só com as duas na
 * mesma permanência no rebanho e com o intervalo mínimo (`gmd_intervalo_min_dias`), senão vazio. Os intervalos de
 * `peso.desempenho` (curvas) dos animais do comando e dos mais pesados = o modelo.
 */
/** As pesagens individuais vigentes do animal (balança; fita só com `gmd_aceita_fita`). */
function pesagensIndividuais(S, id) {
  const fita = S.config.get('gmd_aceita_fita') === 'S' || S.config.get('gmd_aceita_fita') === true;
  return (S.t.PESAGENS || []).filter((p) => p.animal_id === id && S.vig.get(p.event_id) && typeof p.peso_kg === 'number' && (p.metodo === 'BALANCA' || (fita && p.metodo === 'FITA')));
}
/**
 * O modelo dos intervalos de GMD do animal: as individuais, a última de cada dia (pela data e pela posição na cadeia), e
 * entre duas consecutivas {a, b (as pesagens), ganho, nd, gmd} — o GMD só na mesma permanência e com o intervalo mínimo.
 */
function intervalosModelo(S, id) {
  const min = paramNum(S, 'gmd_intervalo_min_dias', 28);
  const r1 = (x, c) => { const f = Math.pow(10, c); const v = Math.round(Number((Math.abs(x) * f).toFixed(6))) / f; return x < 0 && v !== 0 ? -v : v; };
  // Permanências pelas linhas do rebanho (as de antes do marco zero ficam fora).
  const per = [];
  S.linhasDe(id).filter((l) => !DE_FATO(l)).forEach((l) => { if (l.efeito === 1) per.push({ ini: l.data, fim: null }); else if (l.efeito === -1 && per.length) per[per.length - 1].fim = l.data; });
  const perDe = (d) => per.findIndex((x) => d >= x.ini && (x.fim === null || d <= x.fim));
  const serie = pesagensIndividuais(S, id).map((p) => { const e = S.ev.get(p.event_id); return { p, data: p.data_pesagem, raiz: S.raiz(e), seq: e.event_seq }; })
    .sort((a, b) => cmp(a.data, b.data) || a.raiz - b.raiz || a.seq - b.seq || cmp(a.p.weight_id, b.p.weight_id));
  const dias = [];
  serie.forEach((x) => { if (dias.length && dias[dias.length - 1].data === x.data) dias[dias.length - 1] = x; else dias.push(x); });
  const out = [];
  for (let j = 1; j < dias.length; j++) {
    const a = dias[j - 1];
    const b = dias[j];
    const nd = diasEntre(a.data, b.data);
    const ganho = r1(b.p.peso_kg - a.p.peso_kg, 1);
    const conta = perDe(a.data) >= 0 && perDe(a.data) === perDe(b.data);
    out.push({ a: a.p, b: b.p, ganho, nd, gmd: conta && nd >= min ? r1(ganho / nd, 3) : null });
  }
  return out;
}
function oraculoGmd(sis, S, focos) {
  const ind = (id) => pesagensIndividuais(S, id);
  const cands = Array.from(S.animais.keys()).filter((id) => existe(S, id) && (S.animais.get(id) || {}).situacao_cadastral !== 'EXTERNO' && ind(id).length >= 2);
  const ids = focos.filter((id) => cands.indexOf(id) >= 0).concat(cands.slice().sort((a, b) => ind(b).length - ind(a).length || cmp(S.animais.get(a).codigo_interno, S.animais.get(b).codigo_interno))).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
  if (!ids.length) return [];
  const r = sis.api('peso.desempenho', { animais: ids });
  if (!r.ok) return [falha('GMD:FALHOU', JSON.stringify(r.error).slice(0, 400))];
  const out = [];
  ids.forEach((id, i) => {
    const modelo = intervalosModelo(S, id).map((v) => [v.a.data_pesagem, v.b.data_pesagem, v.a.peso_kg, v.b.peso_kg, v.ganho, v.nd, v.gmd].join('|'));
    contar('intervalos de GMD conferidos', modelo.length);
    const c = (r.data.curvas || [])[i] || {};
    const sist = (c.intervalos || []).map((v) => [v.de, v.ate, v.peso_de_kg, v.peso_ate_kg, v.ganho_kg, v.dias, v.gmd_kg_dia].join('|'));
    if (JSON.stringify(sist) !== JSON.stringify(modelo)) out.push(falha('GMD', (S.animais.get(id) || {}).codigo_interno + ': intervalos do sistema ' + JSON.stringify(sist.filter((x) => modelo.indexOf(x) < 0).slice(0, 3)) + ', do modelo ' + JSON.stringify(modelo.filter((x) => sist.indexOf(x) < 0).slice(0, 3)) + ' (de|até|peso de|peso até|ganho|dias|GMD)'));
  });
  return out;
}
/** A agenda do sistema (`sanidade.agenda`) = o modelo, nas pendências dos protocolos modelados, nas sem protocolo e na carência. */
/**
 * Revisão final da Fase 3 (achado 1): para os protocolos restritos a uma categoria, a categoria de cada animal em D (a do
 * sistema: a classificação tem os próprios testes) e desde quando ele está nela sem interrupção — andando dia a dia para trás
 * a partir de D até a véspera ter outra categoria ou até a entrada no rebanho (força bruta, sem os dias candidatos do sistema).
 * Map id → {cat, desde}; null sem protocolo por categoria.
 */
function categoriasNaData(sis, S, D) {
  const porCat = (S.t.PROTOCOLOS_SANITARIOS || []).filter((p) => p.ativo !== false && p.category_id);
  if (!porCat.length) return null;
  const alvos = new Set(porCat.map((p) => p.category_id));
  const pedidos = [];
  S.animais.forEach((a, id) => {
    if (a.situacao_cadastral === 'EXTERNO' || !presenca(S, id, D).fim) return;
    if (!porCat.some((p) => p.sexo_aplicavel === 'AMBOS' || p.sexo_aplicavel === a.sexo)) return;
    pedidos.push({ id, piso: (S.linhasDe(id).filter((l) => l.efeito === 1 && l.data <= D).pop() || {}).data || null });
  });
  const { G, gas } = sis;
  const res = js(gas.exec(() => G.UnitOfWork.read(G.Api.contexto({ usuario: USUARIO }), {
    rota: 'teste.categorias', reads: G.AnimalService.leituras(), acessoCru: true,
    tratador: (tx) => {
      const L = G.AnimalService.leitor(tx);
      const chave = (a, d) => { const c = G.AnimalService.categoriaEm(L, a, d); return c ? c.category_id : null; };
      const out = {};
      pedidos.forEach((x) => {
        const a = tx.repo.porId('ANIMAIS', x.id);
        if (!a) return;
        const cat = chave(a, D);
        let desde = D;
        if (alvos.has(cat)) while (!(x.piso && desde <= x.piso) && chave(a, somaDias(desde, -1)) === cat) desde = somaDias(desde, -1);
        out[x.id] = { cat, desde };
      });
      return out;
    },
  }).dados));
  return new Map(Object.keys(res).map((k) => [k, res[k]]));
}
function oraculoAgenda(sis, S, D) {
  if (!S.marco || D < S.marco || D > HOJE) return [];
  const r = sis.api('sanidade.agenda', { data: D });
  if (!r.ok) return [falha('AGENDA:FALHOU', D + ': ' + JSON.stringify(r.error).slice(0, 400))];
  const m = modeloAgenda(S, D, categoriasNaData(sis, S, D));
  const out = [];
  const pend = r.data.pendencias.filter((p) => !p.protocol_id || m.modelados.has(p.protocol_id)).map((p) => [p.animal_id, p.protocol_id || '', p.protocol_id ? (S.t.PROTOCOLOS_SANITARIOS.find((x) => x.protocol_id === p.protocol_id) || {}).product_id || '' : p.produto_id || '', p.vencimento, p.situacao].join('|')).sort();
  const dif = (a, b) => a.filter((x) => b.indexOf(x) < 0).slice(0, 3);
  if (JSON.stringify(pend) !== JSON.stringify(m.pend)) out.push(falha('AGENDA:PENDENCIAS', 'agenda em ' + D + ': o sistema tem ' + JSON.stringify(dif(pend, m.pend)) + ' e o modelo ' + JSON.stringify(dif(m.pend, pend)) + ' (animal|protocolo|produto|vencimento|situação)'));
  contar('pendências da agenda conferidas', m.pend.length);
  contar('carências da agenda conferidas', m.car.length);
  const car = r.data.carencia.map((c) => c.animal_id + '|' + c.fim).sort();
  if (JSON.stringify(car) !== JSON.stringify(m.car)) out.push(falha('AGENDA:CARENCIA', 'carência em ' + D + ': o sistema tem ' + JSON.stringify(dif(car, m.car)) + ' e o modelo ' + JSON.stringify(dif(m.car, car))));
  if (r.data.resumo.em_carencia !== car.length || r.data.resumo.vencidas + r.data.resumo.proximas !== r.data.pendencias.length) out.push(falha('AGENDA:RESUMO', 'resumo da agenda ' + JSON.stringify(r.data.resumo) + ' × ' + r.data.pendencias.length + ' pendências e ' + car.length + ' em carência'));
  // Rodada 3 da revisão da Fase 3 (achado 6): as próximas doses da ficha (as vencidas e próximas) são as pendências do animal na
  // agenda de hoje, com o mesmo vencimento (a mesma entrada no rebanho). Até dois animais com pendência e um sem.
  if (D === HOJE) {
    const comPend = Array.from(new Set(r.data.pendencias.map((p) => p.animal_id))).slice(0, 2);
    const semPend = Array.from(S.animais.keys()).filter((id) => comPend.indexOf(id) < 0 && (S.animais.get(id) || {}).situacao_cadastral === 'ATIVO').slice(0, 1);
    comPend.concat(semPend).forEach((id) => {
      const f = sis.api('animal.ficha', { animal_id: id });
      if (!f.ok) { out.push(falha('AGENDA:FICHA', 'ficha de ' + id + ': ' + JSON.stringify(f.error).slice(0, 300))); return; }
      const naFicha = ((f.data.sanitario || {}).proximas || []).filter((p) => p.situacao !== 'EM_DIA').map((p) => [p.protocol_id || '', p.produto_id || '', p.vencimento, p.situacao].join('|')).sort();
      const naAgenda = r.data.pendencias.filter((p) => p.animal_id === id).map((p) => [p.protocol_id || '', p.produto_id || '', p.vencimento, p.situacao].join('|')).sort();
      contar('ficha × agenda conferida');
      if (JSON.stringify(naFicha) !== JSON.stringify(naAgenda)) out.push(falha('AGENDA:FICHA', ((S.animais.get(id) || {}).codigo_interno || id) + ': próximas doses da ficha ' + JSON.stringify(naFicha) + ', pendências na agenda ' + JSON.stringify(naAgenda)));
    });
  }
  return out;
}
/**
 * Os indicadores reprodutivos (07, seção 8.3) de cada estação, hoje: as expostas = as fêmeas com exposição, cobertura ou
 * inseminação vigente da estação (contadas aqui); prenhas ≤ diagnosticadas ≤ expostas, paridas ≤ expostas; cada taxa com
 * denominador zero ou abaixo do mínimo vazia com DADOS_INSUFICIENTES (nunca zero), senão = numerador ÷ denominador com uma
 * casa; as categorias somam as expostas. E as consultas de manejo respondem (`peso.desempenho`, `reproducao.matrizes`
 * com a situação reprodutiva de cada fêmea igual à projeção).
 */
function oraculoManejo(sis, S, focos) {
  const out = [];
  out.push(...oraculoGmd(sis, S, focos || []));
  const minimo = paramNum(S, 'indicador_n_minimo', 5);
  const pct = (n, d) => Math.round(Number((n / d * 100 * 10).toFixed(6))) / 10;
  const ests = (S.t.ESTACOES_MONTA || []).slice(-3);
  ests.concat([null]).forEach((est) => {
    const r = sis.api('reproducao.indicadores', est ? { estacao_id: est.estacao_id } : {});
    if (!r.ok) { out.push(falha('INDICADORES:FALHOU', JSON.stringify(r.error).slice(0, 400))); return; }
    if (!est) return;
    const g = (r.data.estacao || {}).geral;
    if (!g) { out.push(falha('INDICADORES', 'sem os indicadores da estação ' + est.nome)); return; }
    const expostas = new Set(vigentesDe(S, 'REPRODUCAO').filter((x) => x.estacao_id === est.estacao_id && ['EXPOSICAO', 'COBERTURA', 'INSEMINACAO'].indexOf(x.tipo_evento) >= 0).map((x) => x.animal_id));
    const q = est.nome + ': ';
    contar('estação com indicadores conferidos');
    if (g.expostas !== expostas.size) out.push(falha('INDICADORES', q + g.expostas + ' expostas no sistema, ' + expostas.size + ' contadas'));
    if (!(g.prenhas <= g.diagnosticadas && g.diagnosticadas <= g.expostas && g.paridas <= g.expostas)) out.push(falha('INDICADORES', q + 'contagens incoerentes ' + JSON.stringify([g.expostas, g.diagnosticadas, g.prenhas, g.paridas])));
    ['prenhez', 'prenhez_entre_diagnosticadas', 'paricao', 'natalidade', 'perda_gestacional', 'desmama', 'mortalidade_ate_desmama'].forEach((k) => {
      const t = g[k];
      if (!t) { out.push(falha('INDICADORES', q + 'sem a taxa ' + k)); return; }
      if (!t.denominador || t.denominador < minimo) { if (t.valor !== null || t.motivo !== 'DADOS_INSUFICIENTES') out.push(falha('INDICADORES', q + k + ' com denominador ' + t.denominador + ' deu ' + t.valor + ' (' + t.motivo + ')')); return; }
      if (t.valor !== pct(t.numerador, t.denominador) || t.motivo) out.push(falha('INDICADORES', q + k + ' = ' + t.valor + ' para ' + t.numerador + '/' + t.denominador));
      if (k !== 'natalidade' && k !== 'desmama' && t.numerador > t.denominador) out.push(falha('INDICADORES', q + k + ' com numerador ' + t.numerador + ' > denominador ' + t.denominador));
    });
    const somaCat = (r.data.estacao.por_categoria || []).reduce((s, c) => s + ((c.indicadores || c).expostas || 0), 0);
    if ((r.data.estacao.por_categoria || []).length && somaCat !== g.expostas) out.push(falha('INDICADORES', q + 'as categorias somam ' + somaCat + ' expostas, o geral ' + g.expostas));
  });
  // Rodada 2 da segunda convergência (achado 1): cada registro reprodutivo é de uma estação só — a regra do dono (o parto, o
  // diagnóstico sem estação e o aborto são da exposição dona da prenhez). Somadas todas as estações, os partos, os abortos e os
  // diagnósticos contados como desfecho (ou o último diagnóstico) de cada fêmea não passam dos registros vigentes de cada tipo
  // (o mesmo aborto contado em duas estações passava).
  const todas = S.t.ESTACOES_MONTA || [];
  if (todas.length > 1) {
    const soma = { paridas: 0, abortos: 0, diagnosticadas: 0 };
    let falhou = false;
    todas.forEach((est) => {
      const r = sis.api('reproducao.indicadores', { estacao_id: est.estacao_id });
      if (!r.ok || !r.data.estacao || !r.data.estacao.geral) { falhou = true; return; }
      const g = r.data.estacao.geral;
      Object.keys(soma).forEach((k) => { soma[k] += g[k] || 0; });
    });
    if (!falhou) {
      const regs = vigentesDe(S, 'REPRODUCAO');
      const fe = (tipo, f) => new Set(regs.filter((x) => x.tipo_evento === tipo && (!f || f(x))).map((x) => x.reproduction_id)).size;
      const lim = { paridas: fe('PARTO'), abortos: fe('ABORTO'), diagnosticadas: fe('DIAGNOSTICO_GESTACAO', (x) => x.resultado !== 'INCONCLUSIVO') };
      contar('estações: registros contados uma vez só');
      Object.keys(soma).forEach((k) => { if (soma[k] > lim[k]) out.push(falha('INDICADORES:DONO', k + ' somados em ' + todas.length + ' estações: ' + soma[k] + ', mas há ' + lim[k] + ' registros vigentes')); });
    }
  }
  const pd = sis.api('peso.desempenho', {});
  if (!pd.ok) out.push(falha('DESEMPENHO:FALHOU', JSON.stringify(pd.error).slice(0, 400)));
  else {
    // Rodada 3 (achado 14): cada pasto do desempenho tem rótulo único (o nome repetido em outra propriedade leva a propriedade).
    const rots = pd.data.por_pasto.map((x) => x.rotulo);
    if (new Set(rots).size !== rots.length) out.push(falha('DESEMPENHO:ROTULO', 'pastos com o mesmo rótulo no desempenho: ' + JSON.stringify(rots)));
  }
  // Rodada 3 (achado 9): numa data passada, a posição do curral descreve o animal pelo último peso até a data (o do modelo).
  const Dp = somaDias(HOJE, -100);
  if (S.marco && Dp >= S.marco) {
    const el = sis.api('inventario.elegiveis', { tipo: 'PESAGEM', data: Dp });
    if (!el.ok) out.push(falha('ELEGIVEIS:FALHOU', JSON.stringify(el.error).slice(0, 400)));
    else (el.data.itens || []).slice(0, 4).forEach((x) => {
      const ps = vigentesDe(S, 'PESAGENS').filter((p) => p.animal_id === x.animal_id && p.data_pesagem <= Dp && typeof p.peso_kg === 'number').map((p) => { const e = S.ev.get(p.event_id); return { kg: p.peso_kg, data: p.data_pesagem, raiz: S.raiz(e), seq: e.event_seq }; })
        .sort((a, b) => cmp(a.data, b.data) || a.raiz - b.raiz || a.seq - b.seq);
      const u = ps.length ? ps[ps.length - 1] : null;
      contar('último peso na data conferido');
      if ((x.ultimo_peso ? [x.ultimo_peso.kg, x.ultimo_peso.data] : null) + '' !== (u ? [u.kg, u.data] : null) + '') out.push(falha('ELEGIVEIS:PESO', ((S.animais.get(x.animal_id) || {}).codigo_interno || x.animal_id) + ' em ' + Dp + ': último peso ' + JSON.stringify(x.ultimo_peso) + ', o do modelo ' + JSON.stringify(u)));
    });
  }
  if (S.marco) {
    const mz = sis.api('reproducao.matrizes', {});
    if (!mz.ok) out.push(falha('MATRIZES:FALHOU', JSON.stringify(mz.error).slice(0, 400)));
    else mz.data.itens.forEach((x, i) => {
      const a = S.animais.get(x.animal_id) || {};
      // Rodada 3 (achado 7): os partos da lista de Fêmeas = os da ficha (a mesma conta: partos_previos e os registrados antes
      // da entrada descrevem o mesmo passado). Até três fêmeas por passo.
      if (i < 3) {
        const f = sis.api('animal.ficha', { animal_id: x.animal_id });
        if (f.ok && f.data.reprodutivo && f.data.reprodutivo.n_partos !== x.partos) out.push(falha('MATRIZES:PARTOS', (a.codigo_interno || x.animal_id) + ': ' + x.partos + ' partos na lista, ' + f.data.reprodutivo.n_partos + ' na ficha'));
        else contar('partos da lista × ficha conferidos');
      }
      if (a.sexo !== 'F' || !presenca(S, x.animal_id, HOJE).fim) out.push(falha('MATRIZES', (a.codigo_interno || x.animal_id) + ' na lista das fêmeas sem ser fêmea do rebanho hoje'));
      else if ((x.situacao_reprodutiva || null) !== (a.situacao_reprodutiva || null)) out.push(falha('MATRIZES', a.codigo_interno + ': situação ' + x.situacao_reprodutiva + ' na lista, ' + a.situacao_reprodutiva + ' na projeção'));
    });
    // Rodada 2 da revisão da Fase 3 (achados 6 e 11): a cria ao pé de cada fêmea hoje e numa data passada, pelo modelo das
    // linhas cruas só com os fatos até a data (a cria no rebanho no fim do dia, sem desmama vigente até ele, nascida na
    // fazenda ou que entrou mais nova que a idade de desmama), e o resumo é a contagem delas. Pega o "não" de toda data
    // diferente de hoje.
    const desmamaMeses = paramNum(S, 'idade_desmama_padrao_meses', 8);
    [HOJE, somaDias(HOJE, -150)].forEach((D) => {
      if (D < S.marco) return;
      const r = D === HOJE && mz.ok ? mz : sis.api('reproducao.matrizes', { data: D });
      if (!r.ok) { out.push(falha('MATRIZES:FALHOU', D + ': ' + JSON.stringify(r.error).slice(0, 400))); return; }
      const des = new Set(S.t.EVENTO_ANIMAIS.filter((l) => l.papel === 'SUJEITO' && S.vig.get(l.event_id) && (S.ev.get(l.event_id) || {}).event_type === 'DESMAMA' && S.ev.get(l.event_id).event_date <= D).map((l) => l.animal_id));
      const com = new Set();
      S.animais.forEach((c, id) => {
        if (!c.mae_id || ['EXTERNO', 'ANULADO', 'PENDENTE'].indexOf(c.situacao_cadastral) >= 0 || des.has(id) || !presenca(S, id, D).fim) return;
        const origem = S.ev.get(c.evento_origem_id);
        if (origem && (origem.event_type === 'NASCIMENTO' || (c.data_nascimento && mesesDe(c.data_nascimento, origem.event_date) < desmamaMeses))) com.add(c.mae_id);
      });
      let n = 0;
      r.data.itens.forEach((x) => {
        if (com.has(x.animal_id)) n++;
        if ((x.cria_ao_pe === true) !== com.has(x.animal_id)) out.push(falha('MATRIZES:CRIA_AO_PE', ((S.animais.get(x.animal_id) || {}).codigo_interno || x.animal_id) + ' em ' + D + ': cria ao pé ' + x.cria_ao_pe + ' na lista, ' + com.has(x.animal_id) + ' pelas linhas'));
      });
      contar('cria ao pé na data conferida', n);
      if (r.data.resumo.cria_ao_pe !== n) out.push(falha('MATRIZES:CRIA_AO_PE', D + ': resumo com ' + r.data.resumo.cria_ao_pe + ' com cria ao pé, a lista tem ' + n));
    });
  }
  return out;
}

/**
 * O próximo comando (concreto): {rota, dados, avisos, aceitar, simular, dvVelha, chaveDe, spec, rotulo}. A importação
 * em curso tende a continuar (validar, importar, concluir); às vezes outro comando entra no meio.
 */
function gerar(sis, S, rnd, k) {
  const em = S.t.IMPORTACOES.filter((i) => ['RASCUNHO', 'VALIDADO', 'IMPORTANDO'].indexOf(i.status) >= 0);
  const base = { avisos: rnd() < 0.5 ? AVISOS : [], aceitar: rnd() < 0.9, simular: rnd() < 0.25, semJustAviso: rnd() < 0.08 };
  if (!S.marco && rnd() < 0.5) return Object.assign(base, { rota: 'config.salvar', dados: { valores: { data_marco_zero: sorteio(rnd, [D0, somaDias(D0, -31), somaDias(HOJE, 3)]) } }, rotulo: 'marco zero' });
  if (em.length && rnd() < 0.6) {
    const imp = sorteio(rnd, em);
    const memo = sis.imps.get(imp.import_id);
    const o = sis.api('importacao.obter', { import_id: imp.import_id });
    if (memo && o.ok) {
      const est = o.data;
      if (rnd() < 0.08) return Object.assign(base, { rota: 'importacao.desfazer', dados: { import_id: imp.import_id, justificativa: 'Arquivo errado' }, rotulo: 'desfazer em curso' });
      if (imp.status === 'RASCUNHO') {
        const bloco = (memo.validado || 0) + 1 + (rnd() < 0.05 ? 1 : 0);
        return Object.assign(base, { rota: 'importacao.validarBloco', dados: { import_id: imp.import_id, bloco, mapeamento: memo.mapa }, rotulo: 'validar ' + bloco });
      }
      if (imp.status === 'VALIDADO') {
        const c = est.contadores;
        if (!c.validas && rnd() < 0.9) return Object.assign(base, { rota: 'importacao.desfazer', dados: { import_id: imp.import_id, justificativa: 'Nada a importar' }, rotulo: 'desfazer sem linha válida' });
        if (rnd() < 0.25 || memo.revalidar) return Object.assign(base, { rota: 'importacao.validarBloco', dados: { import_id: imp.import_id, bloco: 1, mapeamento: memo.mapa }, rotulo: 'validar de novo' });
        const fora = c.erro + c.duplicadas;
        const dados = { import_id: imp.import_id, bloco: 1, modo: fora && rnd() < 0.9 ? 'PARCIAL_APROVADO' : 'TOTAL' };
        if (dados.modo === 'PARCIAL_APROVADO') dados.aprovacao = { importar: c.validas, ignorar: fora + (rnd() < 0.05 ? 1 : 0) };
        return Object.assign(base, { rota: 'importacao.importarBloco', dados, rotulo: 'importar 1' });
      }
      if (est.blocos.proximo !== null && rnd() < 0.9) return Object.assign(base, { rota: 'importacao.importarBloco', dados: { import_id: imp.import_id, bloco: est.blocos.proximo }, rotulo: 'importar ' + est.blocos.proximo });
      return Object.assign(base, { rota: 'importacao.concluir', dados: { import_id: imp.import_id }, rotulo: 'concluir' });
    }
  }
  if (sis.snapImp && rnd() < 0.3) {
    const imp = S.t.IMPORTACOES.find((i) => i.import_id === sis.snapImp.import_id);
    if (imp && imp.status === 'IMPORTADO') return Object.assign(base, { rota: 'importacao.desfazer', dados: { import_id: imp.import_id, justificativa: 'Arquivo errado' }, aceitar: true, semJustAviso: false, desfazerImediato: true, rotulo: 'desfazer logo depois de importar' });
  }
  if (sis.snap && sis.snap.dv === sis.versao() && rnd() < 0.18) { const c = gerarAcao(sis, S, rnd, k, rnd() < 0.65 ? 'estornoImediato' : 'correcaoIdentica', base); if (c) return c; }
  // Passada 2: depois do preparo (o cadastro mudado), a correção sem mudança vem logo.
  if (sis.tardiaPendente && rnd() < 0.6) { sis.tardiaPendente = false; const c = gerarAcao(sis, S, rnd, k, 'correcaoTardia', base); if (c) return c; }
  // Fuzz das Fases 1 a 3, passada 1: a fila do curral ou do tronco em curso tende a continuar (outros comandos no meio).
  if (sis.lida && rnd() < 0.5) { const c = gerarLida(sis, S, rnd, k, base); if (c) return c; }
  const acao = pesado(rnd, [
    ['registrar', 55], ['corrigir', 14], ['estornar', 11], ['editar', 5], ['reuso', 2], ['zeros', 0.6], ['marco', 1],
    ['importar', 4], ['desfazer', 1.5], ['reenvio', 1.5], ['versao', 1.5], ['cadastro', 5], ['outraChave', 1], ['lote', 0.5], ['faixas', 0.3],
    ['estornoImediato', 4], ['anexo', 2.5],
    // Passada 4: os parâmetros que mudam regra e projeção, o período financeiro fechado, a política de avisos e a versão
    // esperada atual (o caminho que deve passar).
    ['parametro', 1.5], ['bloqueio', 2], ['politica', 1.2], ['versaoAtual', 1.5],
    // Fuzz das Fases 1 a 3, passada 1: o curral e o tronco em blocos, as interações da Fase 3 com a Fase 2 e o controle de
    // estoque ligado e desligado.
    ['lida', 2.5], ['interacao', 8], ['estoqueLiga', 1],
    // Fuzz das Fases 1 a 3, passada 2: mais interações (agora com o preparo do que falta para elas) e a correção sem mudança
    // de um lançamento de manejo, mais tarde.
    ['interacao', 6], ['correcaoTardia', 3.5],
    // Fase 4, E4.1 e E4.2 (CONTRATOS, seção 56): a baixa (inteira, em parte, em lote, com juros e desconto, o encontro de
    // contas), o desfazer, a divisão da parcela e o plano de contas.
    ['baixa', 5], ['desfazerBaixa', 1.5], ['desdobrar', 1.2], ['conta', 0.8],
  ]);
  return gerarAcao(sis, S, rnd, k, acao, base);
}
/** Um comando da ação escolhida (null quando não há como montar). */
function gerarAcao(sis, S, rnd, k, acao, base) {
  if (acao === 'lida') return gerarLida(sis, S, rnd, k, base);
  if (acao === 'interacao') return gerarInteracao(sis, S, rnd, k, base);
  // O controle de estoque ligado e desligado alternando (o saldo é projeção: refeito pelos movimentos a cada troca).
  if (acao === 'estoqueLiga') {
    // Passada 2: também os produtos criados no meio da sequência.
    const p = sorteio(rnd, rnd() < 0.7 ? S.t.PRODUTOS.filter((x) => Object.values(sis.produtos).indexOf(x.product_id) >= 0) : S.t.PRODUTOS);
    if (!p) return null;
    const liga = p.controla_estoque !== true;
    return Object.assign(base, { rota: 'produto.salvar', dados: { product_id: p.product_id, campos: { controla_estoque: liga }, justificativa: 'Controle de estoque revisto' }, rotulo: 'estoque ' + (liga ? 'ligado' : 'desligado') });
  }
  if (acao === 'registrar') {
    // O peso de cada tipo é da entrada dele no registro, na ordem de registro.
    const tipo = pesado(rnd, Array.from(TIPOS, ([nome, T]) => [nome, T.peso(S)]));
    const spec = propor(sis, S, rnd, tipo);
    if (!spec) return null;
    if (S.t.PROPRIEDADES.length > 1 && rnd() < 0.2) spec.prop = propriedadeDoNegocioSpec(S, spec, sorteio(rnd, S.t.PROPRIEDADES).property_id);
    // Revisão da Fase 5, rodada 1 (seção 83.1): a compra ou a venda com a propriedade de outro pasto que não o dos animais —
    // recusada (PROPRIEDADE_DO_PASTO); o código de antes a aceitava e o painel por propriedade divergia dos relatórios 6 e 7.
    let trocada = null;
    if ((tipo === 'COMPRA' || tipo === 'VENDA') && S.t.PROPRIEDADES.length > 1 && rnd() < 0.25) {
      const dona = propriedadeDoNegocioSpec(S, spec, null);
      const outras = S.t.PROPRIEDADES.filter((x) => x.property_id !== dona && x.status === 'ATIVO');
      if (dona && outras.length) { spec.prop = sorteio(rnd, outras).property_id; trocada = dona; }
    }
    const dados = montarDados(sis, spec);
    // A marca leva o pedido (o JSON dos dados): o comando trocado depois por outro (a interação da Fase 4 sobre o mesmo objeto) não
    // herda a expectativa.
    return Object.assign(base, { rota: 'evento.registrar', dados, spec, rotulo: trocada ? tipo + ' com a propriedade de outro pasto' : tipo }, trocada ? { propriedadeTrocada: { dona: trocada, dados: JSON.stringify(dados) } } : {});
  }
  if (acao === 'corrigir' || acao === 'estornar') {
    const evs = S.t.EVENTOS.filter((e) => S.op.get(e.op_id) === 'CONFIRMADA');
    const vig = evs.filter((e) => S.vig.get(e.event_id));
    const recentes = vig.slice(-4);
    let alvo = rnd() < 0.4 && recentes.length ? sorteio(rnd, recentes) : rnd() < 0.9 ? sorteio(rnd, vig) : sorteio(rnd, evs);
    if (acao === 'corrigir') {
      // A correção montada pelas linhas gravadas (o evento importado não tem a especificação do gerador).
      if (rnd() < 0.3) {
        const daLista = (rnd() < 0.9 ? vig : evs).filter((e) => !!(TIPOS.get(e.event_type) || {}).doGravado);
        const semSpec = daLista.filter((e) => !sis.specs.has(e.event_id));
        const alvo2 = sorteio(rnd, semSpec.length && rnd() < 0.7 ? semSpec : daLista);
        const spec0 = alvo2 && specDoGravado(sis, S, rnd, alvo2);
        if (spec0) {
          const spec = rnd() < 0.3 ? spec0 : mutarVarias(sis, S, rnd, spec0);
          const dados = Object.assign(montarDados(sis, spec), { event_id: alvo2.event_id, justificativa: 'Corrigindo o lançamento' });
          return Object.assign(base, { rota: 'evento.corrigir', dados, spec, rotulo: 'corrigir ' + alvo2.event_type + (alvo2.import_id ? ' (importado)' : ' (pelas linhas)') });
        }
      }
      // O substituto de outro tipo ou subtipo (TIPO_DIFERENTE).
      if (rnd() < 0.04) {
        const alvo3 = sorteio(rnd, vig);
        const outro = alvo3 && sorteio(rnd, Array.from(TIPOS.keys()).filter((t) => t !== tipoDoSpec(alvo3)));
        const spec = outro && propor(sis, S, rnd, outro);
        if (!spec) return null;
        const dados = Object.assign(montarDados(sis, spec), { event_id: alvo3.event_id, justificativa: 'Corrigindo o lançamento' });
        return Object.assign(base, { rota: 'evento.corrigir', dados, spec, rotulo: 'corrigir para outro tipo' });
      }
      const comSpec = (rnd() < 0.9 ? vig : evs).filter((e) => sis.specs.has(e.event_id));
      alvo = rnd() < 0.4 ? sorteio(rnd, comSpec.slice(-3)) : sorteio(rnd, comSpec);
      if (!alvo) return null;
      const memo = sis.specs.get(alvo.event_id);
      const spec = rnd() < 0.15 ? js(memo.spec) : mutarVarias(sis, S, rnd, memo.spec);
      const dados = Object.assign(montarDados(sis, spec), { event_id: alvo.event_id, justificativa: 'Corrigindo o lançamento' });
      return Object.assign(base, { rota: 'evento.corrigir', dados, spec, rotulo: 'corrigir ' + alvo.event_type + (alvo.reversal_of_event_id ? ' (substituto)' : '') });
    }
    if (!alvo) return null;
    return Object.assign(base, { rota: 'evento.estornar', dados: { event_id: alvo.event_id, justificativa: 'Lançado errado' }, rotulo: 'estornar ' + alvo.event_type });
  }
  if (acao === 'editar') {
    const id = sorteio(rnd, MOVEIS(S).concat(EXTERNOS(S)));
    if (!id) return null;
    const c = correcaoAleatoria(sis, S, rnd, id);
    const campos = Object.assign({ [c.campo]: c.valor }, c.junto || {});
    // Dois campos na mesma edição (o sexo e o nascimento, a mãe e o pai).
    if (rnd() < 0.25) { const c2 = correcaoAleatoria(sis, S, rnd, id); Object.assign(campos, { [c2.campo]: c2.valor }, c2.junto || {}); }
    // Rodada 2 da segunda convergência (achado 5): a raça corrigida na ficha (auditoria, sem evento) — a correção do lançamento
    // que criou o animal, sem mudança ou de outro campo, não a desfaz (o oráculo da correção confere ANIMAIS igual). O mesmo
    // sorteio do nome decide a raça (a sequência das sementes não muda).
    const rn = rnd();
    if (rn < 0.3) campos.nome = sorteio(rnd, ['Mimosa', 'Estrela', 'Valente']);
    else if (rn >= 0.8 && EXTERNOS(S).indexOf(id) < 0) campos.raca = ['NELORE', 'ANGUS', 'CRUZADO'][Math.min(2, Math.floor((rn - 0.8) * 15))];
    return Object.assign(base, { rota: 'animal.editar', dados: Object.assign({ animal_id: id, campos }, rnd() < 0.95 ? { justificativa: 'Conferido na ficha' } : {}), rotulo: 'editar ' + c.campo });
  }
  // Passada 3: o estorno logo depois do registro (nada gravado entre os dois) devolve cada animal que já existia ao que era.
  if (acao === 'estornoImediato') {
    const snap = sis.snap;
    if (!snap || snap.dv !== sis.versao()) return null;
    return Object.assign(base, { rota: 'evento.estornar', dados: { event_id: snap.eid, justificativa: 'Lançado errado' }, aceitar: true, semJustAviso: false, estornoImediato: true, rotulo: 'estorno imediato de ' + snap.tipo });
  }
  // Passada 3: a correção logo depois do registro com a mesma especificação (os mesmos animais criados) não muda nenhum
  // animal: o substituto fica na posição do original.
  if (acao === 'correcaoIdentica') {
    const snap = sis.snap;
    if (!snap || snap.dv !== sis.versao() || !sis.specs.has(snap.eid)) return null;
    const dados = Object.assign(montarDados(sis, js(sis.specs.get(snap.eid).spec)), { event_id: snap.eid, justificativa: 'Conferido de novo' });
    return Object.assign(base, { rota: 'evento.corrigir', dados, aceitar: true, semJustAviso: false, correcaoIdentica: true, rotulo: 'correção idêntica de ' + snap.tipo });
  }
  // Fuzz das Fases 1 a 3, passada 2: a correção sem mudança de um lançamento de manejo (a especificação dele, como foi
  // aceita), muito depois do registro, com outros comandos gravados no meio (cadastros desativados, estação com outras
  // datas, parâmetros, animais que saíram, outros fatos do animal).
  if (acao === 'correcaoTardia') {
    const cands = S.t.EVENTOS.filter((e) => S.vig.get(e.event_id) && MANEJO.indexOf(e.event_type) >= 0 && sis.specs.has(e.event_id) && !(sis.snap && sis.snap.eid === e.event_id));
    if (!cands.length) return null;
    // De preferência o lançamento cujo cadastro mudou depois: o produto ou o protocolo desativado, a estação com outras
    // datas (o registro ficou fora dela), o pasto de destino desativado. Sem nenhum, às vezes o gerador desativa o produto
    // ou o protocolo de uma aplicação (o preparo).
    const mudou = cands.filter((e) => cadastroMudou(S, e));
    if (mudou.length) contar('correção tardia com o cadastro mudado');
    if (!mudou.length && !sis.tardiaAlvo && rnd() < 0.5) {
      // O preparo; a correção sem mudança vem logo depois (sis.tardiaPendente).
      sis.tardiaPendente = true;
      const r = sorteio(rnd, S.t.SANIDADE.filter((x) => (x.produto_id || x.protocol_id) && cands.some((e) => e.event_id === x.event_id)));
      const g = sorteio(rnd, (S.t.REPRODUCAO || []).filter((x) => x.estacao_id && cands.some((e) => e.event_id === x.event_id)));
      if (g && (!r || rnd() < 0.3)) return Object.assign(base, { rota: 'estacao.salvar', dados: { estacao_id: g.estacao_id, campos: { data_inicio: somaDias(g.data, 1), data_fim: somaDias(g.data, 91) }, justificativa: 'Datas da estação revistas' }, rotulo: 'estação mudada depois do registro' });
      // Revisão da Fase 3 (achados 3, 6 e 7): o custo, a categoria (a conta do consumo) e o intervalo do protocolo revistos
      // depois do uso, e o fator e o controle de estoque do produto de uma entrada; a correção sem mudança que vem logo é a
      // do lançamento preparado (sis.tardiaAlvo), e oraculoEfeitoCongelado confere que o fato não foi reprecificado.
      const preparado = (rota, dados, rotulo, eid) => { sis.tardiaAlvo = eid; return Object.assign(base, { rota, dados, rotulo }); };
      // Rodada 2 (achados 1 e 4): a pesagem do animal no dia da aplicação por peso, lançada depois dela (o caderno que
      // chegou): a correção sem mudança que vem logo não refaz a dose pelo peso novo.
      const porPeso = sorteio(rnd, S.t.SANIDADE.filter((x) => typeof x.dose === 'number' && cands.some((e) => e.event_id === x.event_id && e.pre_marco_zero !== true && (e.payload_json || {}).modo_dose === 'POR_PESO')));
      if (porPeso && rnd() < 0.4) {
        const spec = { tipo: 'PESAGEM', data: porPeso.data_aplicacao, momento: 'ROTINA', metodo: 'BALANCA', jejum: false, itens: [{ id: porPeso.animal_id, peso: 777 }], lote: null };
        return Object.assign(preparado('evento.registrar', montarDados(sis, spec), 'pesagem lançada depois da aplicação por peso', porPeso.event_id), { spec, aceitar: true, avisos: AVISOS });
      }
      if (r && r.protocol_id && rnd() < 0.3) {
        const pr = S.t.PROTOCOLOS_SANITARIOS.find((x) => x.protocol_id === r.protocol_id) || {};
        if (pr.recorrencia_tipo === 'INTERVALO_DIAS' && pr.ativo !== false) return preparado('protocolo.salvar', { protocol_id: r.protocol_id, campos: { intervalo_dias: (typeof pr.intervalo_dias === 'number' ? pr.intervalo_dias : 180) + 45 }, justificativa: 'Intervalo do protocolo revisto' }, 'intervalo do protocolo revisto depois do uso', r.event_id);
        // Revisão final da Fase 3 (achado 11): nos demais, o procedimento do protocolo trocado depois do uso (o cadastro recusa:
        // PROTOCOLO_EM_USO, oraculoProcedimentoProtocolo); a correção sem mudança vem logo depois.
        const outro = ['VACINA', 'VERMIFUGO', 'MEDICAMENTO', 'EXAME'].filter((v) => v !== pr.tipo_procedimento)[0];
        return preparado('protocolo.salvar', { protocol_id: r.protocol_id, campos: { tipo_procedimento: outro }, justificativa: 'Procedimento do protocolo revisto' }, 'procedimento do protocolo trocado depois do uso', r.event_id);
      }
      if (r && r.produto_id && rnd() < 0.5) {
        const pd = S.t.PRODUTOS.find((x) => x.product_id === r.produto_id) || {};
        // Revisão final da Fase 3 (achados 2 e 17): também a carência padrão, o nome e o fabricante do cadastro mudados depois
        // (cópias congeladas na aplicação: oraculoEfeito confere a correção pelo original).
        const y = rnd();
        const campos = y < 0.4 ? { custo_unitario: pd.custo_unitario === 2.5 ? 1.85 : 2.5 } : y < 0.55 ? { categoria: pd.categoria === 'MEDICAMENTO' ? 'VACINA' : 'MEDICAMENTO' }
          : y < 0.75 ? { carencia_padrao_dias: pd.carencia_padrao_dias === 45 ? 10 : 45 } : y < 0.88 ? { nome: /revisto/.test(pd.nome || '') ? String(pd.nome).replace(/ \(revisto\)$/, '') : pd.nome + ' (revisto)' } : { fabricante: pd.fabricante === 'Lab Revisto' ? 'Lab Outro' : 'Lab Revisto' };
        return preparado('produto.salvar', { product_id: r.produto_id, campos, justificativa: 'Cadastro do produto revisto' }, 'produto revisto depois do uso', r.event_id);
      }
      if (r && r.protocol_id && (!r.produto_id || rnd() < 0.4)) return Object.assign(base, { rota: 'protocolo.salvar', dados: { protocol_id: r.protocol_id, campos: { ativo: false }, justificativa: 'Protocolo encerrado' }, rotulo: 'protocolo desativado depois do uso' });
      if (r && r.produto_id) return Object.assign(base, { rota: 'produto.salvar', dados: { product_id: r.produto_id, campos: { ativo: false }, justificativa: 'Produto fora de linha' }, rotulo: 'produto desativado depois do uso' });
      const ent = !r && !g && sorteio(rnd, S.t.FINANCEIRO.filter((f) => f.product_id && cands.some((e) => e.event_id === f.event_id && e.event_type === 'ESTOQUE' && e.event_subtype === 'ENTRADA')));
      if (ent) {
        const pd = S.t.PRODUTOS.find((x) => x.product_id === ent.product_id) || {};
        const campos = rnd() < 0.5 ? { fator_conversao: pd.fator_conversao === 25 ? 50 : 25 } : { controla_estoque: pd.controla_estoque !== true };
        return preparado('produto.salvar', { product_id: ent.product_id, campos, justificativa: 'Cadastro do produto revisto' }, 'produto da entrada revisto depois da compra', ent.event_id);
      }
      sis.tardiaPendente = false;
    }
    const sorteado = sorteio(rnd, mudou.length && rnd() < 0.7 ? mudou : cands);
    const alvo = (sis.tardiaAlvo && cands.find((e) => e.event_id === sis.tardiaAlvo)) || sorteado;
    sis.tardiaAlvo = null;
    const dados = Object.assign(montarDados(sis, js(sis.specs.get(alvo.event_id).spec)), { event_id: alvo.event_id, justificativa: 'Conferido de novo' });
    return Object.assign(base, { rota: 'evento.corrigir', dados, aceitar: true, semJustAviso: false, correcaoTardia: true, rotulo: 'correção sem mudança, mais tarde, de ' + alvo.event_type + (alvo.event_subtype ? '/' + alvo.event_subtype : '') });
  }
  // Passada 3: anexos (E2.9) no evento, no lançamento e no animal, e a remoção; o evento anexado é depois corrigido,
  // estornado ou desfeito pela importação como qualquer outro.
  if (acao === 'anexo') {
    const B64 = (t) => Buffer.from(t).toString('base64');
    const ativos = S.t.ANEXOS.filter((x) => x.status === 'ATIVO');
    if (ativos.length && rnd() < 0.25) {
      const x = sorteio(rnd, rnd() < 0.9 ? ativos : S.t.ANEXOS);
      return Object.assign(base, { rota: 'anexo.remover', dados: Object.assign({ anexo_id: x.anexo_id }, rnd() < 0.95 ? { justificativa: 'Documento errado' } : {}), rotulo: 'anexo removido' });
    }
    const y = rnd();
    const doc = { tipo: sorteio(rnd, ['DOCUMENTO', 'NOTA_FISCAL', 'GTA']), nome_arquivo: 'doc-' + k + '.pdf', mime_type: 'application/pdf', conteudo_base64: B64('%PDF-1.4 doc ' + k) };
    if (y < 0.55) {
      const evs = S.t.EVENTOS.filter((e) => S.op.get(e.op_id) === 'CONFIRMADA');
      const e = sorteio(rnd, rnd() < 0.85 ? evs.filter((x) => S.vig.get(x.event_id)) : evs);
      if (!e) return null;
      return Object.assign(base, { rota: 'anexo.adicionar', dados: Object.assign({ entidade: 'EVENTOS', entity_id: e.event_id }, doc), rotulo: 'anexo no evento ' + e.event_type });
    }
    if (y < 0.8) {
      const f = sorteio(rnd, S.t.FINANCEIRO);
      if (!f) return null;
      return Object.assign(base, { rota: 'anexo.adicionar', dados: Object.assign({ entidade: 'FINANCEIRO', entity_id: f.financial_id }, doc), rotulo: 'anexo no lançamento' });
    }
    const id = sorteio(rnd, MOVEIS(S));
    if (!id) return null;
    return Object.assign(base, { rota: 'anexo.adicionar', dados: { entidade: 'ANIMAIS', entity_id: id, tipo: 'FOTO', nome_arquivo: 'foto-' + k + '.jpg', mime_type: 'image/jpeg', conteudo_base64: B64('jpeg ' + k), miniatura_base64: B64('mini'), definir_como_foto: rnd() < 0.4 }, rotulo: 'foto do animal' });
  }
  if (acao === 'reuso') return Object.assign(base, { rota: 'config.salvar', dados: { valores: { brinco_permite_reuso: S.reuso ? 'N' : 'S' } }, rotulo: 'reuso' });
  if (acao === 'zeros') return Object.assign(base, { rota: 'config.salvar', dados: { valores: { brinco_ignora_zeros_esquerda: S.config.get('brinco_ignora_zeros_esquerda') === 'S' ? 'N' : 'S' } }, rotulo: 'zeros' });
  if (acao === 'lote') return Object.assign(base, { rota: 'config.salvar', dados: { valores: { importacao_lote_linhas: sorteio(rnd, ['1', '2', '3']) } }, rotulo: 'lote da importação' });
  if (acao === 'faixas') return Object.assign(base, { rota: 'config.salvar', dados: { valores: { faixas_etarias_meses: sorteio(rnd, ['[12,24,36]', '[6,18,30]', '[24,12]']) } }, rotulo: 'faixas etárias' });
  if (acao === 'marco') return Object.assign(base, { rota: 'config.salvar', dados: { valores: { data_marco_zero: sorteio(rnd, [D0, somaDias(D0, -31), somaDias(D0, 14), somaDias(HOJE, 3)]) } }, rotulo: 'marco zero' });
  // Passada 4: parâmetros de regra e de projeção (a idade da desmama refaz a cria ao pé; a gestação, a idade reprodutiva e
  // a tolerância do parto mudam os avisos; a arroba, o rendimento e a tolerância da conferência mudam a conta do negócio;
  // o brinco só de números recusa o brinco com letra).
  if (acao === 'baixa' || acao === 'desfazerBaixa' || acao === 'desdobrar') return gerarParcela(sis, S, rnd, k, acao, base);
  if (acao === 'conta') return gerarConta(sis, S, rnd, k, base);
  if (acao === 'parametro') {
    const [chave, op] = sorteio(rnd, [
      ['idade_desmama_padrao_meses', ['3', '8', '12', '30']], ['idade_min_reprodutiva_meses', ['12', '24', '40']], ['dias_gestacao', ['270', '290', '300']],
      ['parto_tolerancia_dias', ['0', '20', '60']], ['arroba_kg', ['15', '15', '14.5']], ['rendimento_carcaca_padrao_pct', ['50', '52']],
      ['fin_tolerancia_conferencia_pct', ['0', '1', '5']], ['brinco_somente_numerico', ['S', 'N', 'N']],
      // Fuzz das Fases 1 a 3, passada 2: os parâmetros da Fase 3 que os oráculos leem (a validade do peso na dose por kg, o
      // intervalo mínimo e a fita no GMD, o n mínimo e a cobertura do diagnóstico nos indicadores, a antecedência e a
      // tolerância da agenda, o alerta de parto).
      ['peso_validade_dias', ['30', '180', '400']], ['gmd_intervalo_min_dias', ['1', '28', '60']], ['gmd_aceita_fita', ['S', 'N']], ['indicador_n_minimo', ['1', '2', '5']],
      ['prenhez_cobertura_dg_min_pct', ['0', '90', '100']], ['agenda_antecedencia_dias', ['0', '15', '45']], ['agenda_tolerancia_dias', ['0', '7', '20']], ['alerta_parto_previsto_dias', ['0', '30']],
    ]);
    return Object.assign(base, { rota: 'config.salvar', dados: { valores: { [chave]: sorteio(rnd, op) } }, rotulo: 'parâmetro ' + chave });
  }
  // Passada 4: o período financeiro fechado (RN-082) numa data dos lançamentos gravados, no marco, hoje, ou aberto de novo.
  if (acao === 'bloqueio') {
    const datas = S.t.FINANCEIRO.map((f) => f.data_competencia).filter(Boolean);
    const x = rnd();
    const ate = x < 0.25 ? '' : x < 0.7 && datas.length ? somaDias(sorteio(rnd, datas), sorteio(rnd, [0, 0, 1, -1])) : sorteio(rnd, [S.marco || D0, HOJE, somaDias(HOJE, -60), somaDias(D0, -10)]);
    // Fase 4, E4.7: toda mudança da data do fechamento diz o porquê (Fechamento.conferir, a mesma regra do comando do mês).
    return Object.assign(base, { rota: 'config.salvar', dados: { valores: { fin_bloqueio_ate: ate }, justificativa: 'Fechamento do período' }, rotulo: 'período fechado' + (ate ? '' : ' aberto') });
  }
  // Passada 4: a política de avisos (BLOQUEIA, AVISA, IGNORA) por código, no meio da sequência.
  if (acao === 'politica') {
    const pol = {};
    alguns(rnd, POLITICAVEIS, 4).forEach((c) => { pol[c] = sorteio(rnd, ['BLOQUEIA', 'AVISA', 'IGNORA', 'IGNORA']); });
    if (rnd() < 0.5) pol.CARENCIA_ATIVA = 'BLOQUEIA';
    const texto = '{' + Object.keys(pol).sort().map((c) => JSON.stringify(c) + ':' + JSON.stringify(pol[c])).join(',') + '}';
    return Object.assign(base, { rota: 'config.salvar', dados: { valores: { avisos_politica: rnd() < 0.15 ? '{"CARENCIA_ATIVA":"BLOQUEIA"}' : texto } }, rotulo: 'política de avisos' });
  }
  if (acao === 'versaoAtual') {
    const sub = pesado(rnd, [['registrar', 3], ['corrigir', 1], ['estornar', 1], ['editar', 0.5], ['cadastro', 0.6], ['anexo', 0.3]]);
    const c = gerarAcao(sis, S, rnd, k, sub, base);
    if (!c || /^importacao\./.test(c.rota)) return null;
    return Object.assign(c, { dvAtual: true, rotulo: 'versão atual: ' + (c.rotulo || c.rota) });
  }
  if (acao === 'importar') {
    // Passada 4: o mesmo arquivo enviado de novo, com outra chave (o aviso POSSIVEL_DUPLICIDADE, sob a política).
    const enviados = (sis.aceitos || []).filter((x) => x.cmd.rota === 'importacao.criar');
    if (enviados.length && rnd() < 0.15) {
      const ant = sorteio(rnd, enviados).cmd;
      return Object.assign(base, { rota: 'importacao.criar', dados: Object.assign({}, ant.dados, { arquivo_nome: 'de-novo-' + k + '-' + ant.dados.arquivo_nome }), mapa: ant.mapa, rotulo: 'importar o mesmo arquivo de novo' });
    }
    const tipo = sorteio(rnd, sorteioDeImportacao());
    const arq = arquivoImportacao(sis, S, rnd, tipo);
    if (!arq) return null;
    return Object.assign(base, { rota: 'importacao.criar', dados: { tipo, arquivo_nome: tipo.toLowerCase() + '-' + k + '.csv', texto: arq.texto, formato: FORMATO }, mapa: arq.mapa, rotulo: 'importar ' + tipo });
  }
  if (acao === 'desfazer') {
    const vivas = S.t.IMPORTACOES.filter((i) => i.status !== 'CANCELADO');
    // Passada 3: de preferência a que tem evento corrigido ou estornado (a cadeia de substituição é dela).
    const mexidas = vivas.filter((i) => S.t.EVENTOS.some((e) => e.import_id === i.import_id && S.anuladoPor.has(e.event_id)));
    const imp = sorteio(rnd, mexidas.length && rnd() < 0.6 ? mexidas : vivas);
    if (!imp) return null;
    return Object.assign(base, { rota: 'importacao.desfazer', dados: { import_id: imp.import_id, justificativa: 'Arquivo errado' }, rotulo: 'desfazer ' + imp.status });
  }
  // Passada 3: o reenvio e a mesma chave com outro conteúdo também de um comando antigo (o estado já mudou depois dele).
  const antigo = () => (rnd() < 0.5 || !(sis.aceitos || []).length ? sis.ultimoAceito : sorteio(rnd, sis.aceitos));
  if (acao === 'reenvio') {
    const ult = antigo();
    if (!ult) return null;
    return Object.assign({}, ult.cmd, { chaveDe: ult.k, reenvio: true, simular: false, rotulo: 'reenvio do passo ' + ult.k });
  }
  if (acao === 'versao') {
    // Qualquer comando com a dataVersionEsperada de antes do último gravado.
    const sub = pesado(rnd, [['registrar', 3], ['corrigir', 1], ['estornar', 1], ['editar', 0.5], ['cadastro', 0.8], ['marco', 0.2], ['reuso', 0.2]]);
    const c = gerarAcao(sis, S, rnd, k, sub, base);
    if (!c) return null;
    return Object.assign(c, { dvVelha: true, simular: false, rotulo: 'versão velha: ' + (c.rotulo || c.rota) });
  }
  if (acao === 'cadastro') {
    // Desativar e reativar no meio: o pasto (sobretudo o D, vazio na montagem), o parceiro e a categoria.
    const qual = pesado(rnd, [['pasto', 3], ['parceiro', 1.5], ['categoria', 1.5], ['pastoNovo', 0.8], ['pastoEditar', 0.6], ['parceiroNovo', 0.5], ['parceiroTipos', 0.4], ['categoriaNova', 0.7], ['categoriaEditar', 1.2], ['lista', 1.5], ['externo', 0.6], ['propriedadeNova', 0.5], ['propriedadeStatus', 0.5], ['propriedadePadrao', 0.3], ['produto', 0.8], ['protocolo', 0.7], ['estacao', 0.7], ['estacaoEditar', 0.3], ['protocoloNovo', 0.8], ['produtoNovo', 0.6]]);
    const extra = gerarCadastro(sis, S, rnd, k, qual, base);
    if (extra !== undefined) return extra;
    if (qual === 'pasto') {
      const p = sorteio(rnd, rnd() < 0.6 ? S.t.PASTOS.filter((x) => x.pasture_id === sis.pastos.D) : S.t.PASTOS);
      const status = p.status === 'ATIVO' ? (rnd() < 0.9 ? 'INATIVO' : 'ATIVO') : 'ATIVO';
      return Object.assign(base, { rota: 'pasto.salvar', dados: { pasture_id: p.pasture_id, campos: { status }, justificativa: 'Pasto em reforma' }, rotulo: 'pasto ' + status });
    }
    if (qual === 'parceiro') {
      const p = sorteio(rnd, S.t.PARCEIROS);
      if (!p) return null;
      const ativo = p.ativo === false;
      return Object.assign(base, { rota: 'parceiro.salvar', dados: { partner_id: p.partner_id, campos: { ativo }, justificativa: 'Parceiro conferido' }, rotulo: 'parceiro ' + (ativo ? 'reativado' : 'desativado') });
    }
    const usadas = Array.from(S.animais.values()).filter((a) => a.categoria_modo === 'MANUAL').map((a) => a.categoria_manual_id);
    const cats = S.t.CATEGORIAS.filter((c) => rnd() < 0.5 || usadas.indexOf(c.category_id) >= 0 || c.ativo === false);
    const c = sorteio(rnd, cats.length ? cats : S.t.CATEGORIAS);
    if (!c) return null;
    const ativo = c.ativo === false;
    return Object.assign(base, { rota: 'categoria.salvar', dados: { category_id: c.category_id, campos: { ativo }, justificativa: 'Categoria revista' }, rotulo: 'categoria ' + (ativo ? 'reativada' : 'desativada') });
  }
  if (acao === 'outraChave') {
    // A mesma chave de um comando gravado com outro conteúdo: IDEMPOTENCY_MISMATCH, nada gravado.
    const ult = antigo();
    if (!ult) return null;
    // O conteúdo muda num campo que o comando leva (a importação monta os dados dela e ignora o resto; as chaves de
    // importarBloco, concluir e desfazer vêm do import_id e do bloco, não do cliente).
    const dados = js(ult.cmd.dados);
    const rota = ult.cmd.rota;
    const outro = 'Outro conteúdo com a mesma chave';
    if (rota === 'evento.registrar' || rota === 'evento.corrigir') dados.campos.notes = outro;
    else if (rota === 'importacao.criar') dados.arquivo_nome = 'outro-' + dados.arquivo_nome;
    else if (rota === 'importacao.validarBloco') dados.mapeamento = Object.assign({}, dados.mapeamento, { confiancas: Object.assign({}, dados.mapeamento.confiancas, { data_nascimento: 'DESCONHECIDA', mae: 'ESTIMADA' }) });
    else if (rota === 'importacao.importarBloco' && dados.bloco === 1) dados.ignorar_linhas = [1];
    else if (rota === 'importacao.importarBloco' || rota === 'importacao.concluir') return null;
    // O anexo leva os metadados e o resumo do arquivo, não a justificativa (FileService.adicionarAnexo): muda a descrição.
    else if (rota === 'anexo.adicionar') dados.descricao = outro;
    else if (rota === 'lista.salvar' || rota === 'animal.cadastrarExterno' || (rota === 'pasto.salvar' && !dados.pasture_id) || (rota === 'parceiro.salvar' && !dados.partner_id)) { if (dados.campos) dados.campos.observacoes = outro; else dados.rotulo = outro; }
    else dados.justificativa = outro;
    return Object.assign({}, ult.cmd, { dados, chaveDe: ult.k, outraChave: true, reenvio: false, simular: false, dvVelha: false, rotulo: 'mesma chave, outro conteúdo' });
  }
  return null;
}

/** Itens de lista que os comandos do gerador usam (desativados e reativados no meio, passada 3). */
const LISTAS_USADAS = [['CAUSA_MORTE', 'DOENCA'], ['CAUSA_MORTE', 'RAIO'], ['MOTIVO_DESCARTE', 'IDADE'], ['DESTINO_DESCARTE', 'CONSUMO_PROPRIO'], ['DESTINO_DESCARTE', 'DOACAO'], ['TIPO_PARTO', 'ASSISTIDO'], ['TIPO_PARTO', 'NORMAL'], ['TIPO_DEDUCAO_VENDA', 'TAXA_FRIGORIFICO'], ['TIPO_DEDUCAO_VENDA', 'FUNRURAL'], ['TIPO_DEDUCAO_VENDA', 'FRETE'], ['MOTIVO_IDENTIFICACAO', 'PERDA'], ['MOTIVO_IDENTIFICACAO', 'DANIFICADO'], ['FINALIDADE_NEGOCIO', 'RECRIA_ENGORDA'], ['RACA', 'NELORE']];
/** Passada 4: os avisos que a política muda (05, seção 1; Config.CODIGOS_AVISO, sem os da Fase 3). */
const POLITICAVEIS = ['POSSIVEL_DUPLICIDADE', 'BRINCO_PARECIDO', 'LOTACAO_ACIMA_DA_CAPACIDADE', 'IDADE_REPRODUTIVA', 'PERIODO_BLOQUEADO', 'VALOR_DIVERGENTE', 'RATEIO_SEM_PESO', 'INTERVALO_PARTO_CURTO', 'CATEGORIAS_SEM_COBERTURA', 'CARENCIA_ATIVA', 'ESTOQUE_INSUFICIENTE', 'PRODUTO_VENCIDO'];
const CONDICOES = ['NENHUMA', 'CASTRADO', 'INTEIRO', 'REPRODUTOR', 'NAO_REPRODUTOR', 'PARIDA', 'NAO_PARIDA'];
/**
 * Passada 3: cadastros criados e editados no meio (não só desativados): pasto novo e com outra área ou capacidade,
 * parceiro novo e com outros tipos, categoria nova e com outro sexo, faixa, condição ou prioridade (também a troca de
 * prioridade de duas numa operação), item de lista desativado, reativado, renomeado ou criado, e o touro de referência
 * novo. undefined = a escolha não é daqui.
 */
// ------------------------------------------------------------------ Fase 4, E4.2: parcelas e plano de contas ----
/** As parcelas que valem (o lançamento vigente, a parcela não cancelada), com o lançamento. */
function parcelasQueValem(S) {
  const fins = new Map(S.t.FINANCEIRO.filter((f) => S.vig.get(f.event_id)).map((f) => [f.financial_id, f]));
  return S.t.PARCELAS.filter((p) => fins.has(p.financial_id) && p.status !== 'CANCELADA').map((p) => ({ p, f: fins.get(p.financial_id) }));
}
/**
 * O título que a correção do evento refaz parcela a parcela (CONTRATOS, seção 56): o valor dos animais da compra, a receita da
 * venda e o avulso. Os outros (frete, deduções, custo da morte, despesa do manejo, compra de insumo…) são em N parcelas iguais
 * de mês em mês: a baixa em parte e a divisão são recusadas (TITULO_EM_PARTES_IGUAIS). Pelas linhas cruas.
 */
function tituloLivre(S, f) {
  const ev = S.t.EVENTOS.find((e) => e.event_id === f.event_id);
  if (!ev) return false;
  if (ev.event_type === 'LANCAMENTO_FINANCEIRO') return true;
  if (ev.event_type === 'VENDA') return f.natureza === 'RECEITA_VENDA_ANIMAIS';
  const c = S.t.PLANO_CONTAS.find((x) => x.conta_id === f.conta_id);
  return ev.event_type === 'COMPRA' && !!c && c.codigo === 'COMPRA_ANIMAIS';
}
/**
 * A baixa (às vezes em parte, com juros e desconto, com o valor pago errado, a data antes da competência ou no futuro, em lote,
 * a dedução retida sozinha), o desfazer (às vezes sem a justificativa, da retida, da que não está paga) e a divisão (às vezes
 * sem somar o mesmo) de parcelas sorteadas entre as que valem.
 */
function gerarParcela(sis, S, rnd, k, acao, base) {
  const todas = parcelasQueValem(S);
  const abertas = todas.filter((x) => x.p.status === 'ABERTA');
  const pagas = todas.filter((x) => x.p.status === 'LIQUIDADA');
  if (acao === 'desfazerBaixa') {
    const x = rnd() < 0.9 ? sorteio(rnd, pagas) : sorteio(rnd, todas);
    if (!x) return null;
    return Object.assign(base, { rota: 'parcela.desfazerBaixa', dados: { parcela_id: x.p.parcela_id, justificativa: rnd() < 0.95 ? 'Pagamento lançado errado' : '' }, rotulo: 'desfazer baixa' });
  }
  const livres = abertas.filter((x) => tituloLivre(S, x.f));
  if (acao === 'desdobrar') {
    const y = rnd();
    const x = y < 0.8 && livres.length ? sorteio(rnd, livres) : y < 0.93 ? sorteio(rnd, abertas) : sorteio(rnd, todas);
    if (!x) return null;
    const n = 1 + Math.floor(rnd() * 3);
    const parcelas = Array.from({ length: n }, (_, i) => ({ data_vencimento: somaDias(x.p.data_vencimento, sorteio(rnd, [0, 15, 30]) + 30 * i) }));
    if (rnd() < 0.1) parcelas[0].valor = 1;
    const dados = rnd() < 0.3 ? { parcela_id: x.p.parcela_id, quantas: n, primeiro: parcelas[0].data_vencimento, intervalo: sorteio(rnd, ['MES', 'D15']) } : { parcela_id: x.p.parcela_id, parcelas };
    dados.justificativa = 'Renegociado';
    return Object.assign(base, { rota: 'parcela.desdobrar', dados, rotulo: 'dividir parcela' });
  }
  if (!abertas.length) return null;
  const data = (x) => {
    const y = rnd();
    return y < 0.06 ? somaDias(x.f.data_competencia, -1) : y < 0.1 ? somaDias(HOJE, 1) : sorteio(rnd, [x.f.data_competencia, x.p.data_vencimento <= HOJE ? x.p.data_vencimento : HOJE, HOJE]);
  };
  if (rnd() < 0.2 && abertas.length > 1) {
    const lote = alguns(rnd, abertas, 3);
    const dp = lote.map((x) => x.f.data_competencia).sort().pop();
    return Object.assign(base, { rota: 'parcela.baixar', dados: { data_pagamento: rnd() < 0.9 ? (dp <= HOJE ? dp : HOJE) : data(lote[0]), itens: lote.map((x) => ({ parcela_id: x.p.parcela_id })) }, rotulo: 'baixa em lote' });
  }
  const retidas = abertas.filter((x) => x.f.retida_pelo_comprador === true);
  const emParte = rnd() < 0.25;
  const x = retidas.length && rnd() < 0.1 ? sorteio(rnd, retidas) : emParte && livres.length && rnd() < 0.85 ? sorteio(rnd, livres) : sorteio(rnd, abertas);
  const dados = { parcela_id: x.p.parcela_id, data_pagamento: data(x) };
  if (emParte && x.p.valor > 1) dados.valor = Math.max(1, Math.floor(x.p.valor * sorteio(rnd, [0.3, 0.5, 0.99])));
  if (rnd() < 0.2) dados.juros_multa = sorteio(rnd, [1, 450, 4500]);
  if (rnd() < 0.15) dados.desconto = sorteio(rnd, [1, 100, x.p.valor]);
  if (rnd() < 0.15) dados.valor_pago = rnd() < 0.5 ? (dados.valor || x.p.valor) + (dados.juros_multa || 0) - (dados.desconto || 0) : x.p.valor + 1;
  if (rnd() < 0.3) dados.forma_pagamento = sorteio(rnd, ['PIX', 'DINHEIRO', 'BOLETO']);
  return Object.assign(base, { rota: 'parcela.baixar', dados, rotulo: dados.valor ? 'baixa parcial' : 'baixa' });
}
/** O plano de contas: a conta nova, renomear, desativar e reativar, e mudar a classificação de uma conta já usada. */
function gerarConta(sis, S, rnd, k, base) {
  const minhas = S.t.PLANO_CONTAS.filter((c) => c.sistema !== true);
  const x = rnd();
  if (x < 0.3 || !minhas.length) {
    const nat = sorteio(rnd, ['CUSTEIO', 'OUTRA_RECEITA', 'NAO_OPERACIONAL']);
    const campos = { nome: 'Conta ' + k, natureza: nat };
    if (nat === 'CUSTEIO') { campos.grupo = sorteio(rnd, ['CUSTO_DIRETO', 'CUSTO_OPERACIONAL', 'DESPESA_ADMINISTRATIVA']); campos.classe_custo_animal = sorteio(rnd, ['SANITARIO', 'ALIMENTACAO', 'OUTROS']); }
    if (nat === 'NAO_OPERACIONAL') campos.tipo = sorteio(rnd, ['RECEITA', 'DESPESA']);
    if (rnd() < 0.1) campos.grupo = 'RECEITA';
    return Object.assign(base, { rota: 'conta.salvar', dados: { campos }, rotulo: 'conta nova' });
  }
  const c = sorteio(rnd, rnd() < 0.9 ? minhas : S.t.PLANO_CONTAS);
  if (x < 0.55) return Object.assign(base, { rota: 'conta.salvar', dados: { conta_id: c.conta_id, campos: { nome: c.nome + ' (r)' } }, rotulo: 'conta renomeada' });
  if (x < 0.85) return Object.assign(base, { rota: 'conta.salvar', dados: { conta_id: c.conta_id, campos: { ativo: c.ativo === false } }, rotulo: 'conta ' + (c.ativo === false ? 'reativada' : 'desativada') });
  return Object.assign(base, { rota: 'conta.salvar', dados: { conta_id: c.conta_id, campos: { classe_custo_animal: c.classe_custo_animal === 'OUTROS' ? 'SANITARIO' : 'OUTROS' } }, rotulo: 'classe da conta' });
}
/**
 * O efeito da baixa, do desfazer e da divisão (03b, seção 11), pelas linhas cruas e sem o código do servidor: a parcela paga
 * pelo valor + juros − desconto na data pedida (a parcial vira CANCELADA, com a paga e a que resta, o mesmo número e o mesmo
 * vencimento, somando ela); o recebimento da venda quita junto as deduções retidas que vencem nele, pelo nominal; o desfazer
 * limpa a baixa (e a das retidas do mesmo recebimento); a divisão cancela a parcela e cria as que somam o mesmo.
 */
function efeitoParcela(cmd, A, S, erro) {
  const d = cmd.dados || {};
  const antes = new Map(A.t.PARCELAS.map((p) => [p.parcela_id, p]));
  const agora = new Map(S.t.PARCELAS.map((p) => [p.parcela_id, p]));
  const novas = S.t.PARCELAS.filter((p) => !antes.has(p.parcela_id));
  const finsA = new Map(A.t.FINANCEIRO.map((f) => [f.financial_id, f]));
  const retidasDe = (p0) => {
    const f = finsA.get(p0.financial_id);
    if (!f || f.natureza !== 'RECEITA_VENDA_ANIMAIS') return [];
    const ret = new Set(A.t.FINANCEIRO.filter((x) => x.event_id === f.event_id && x.retida_pelo_comprador === true).map((x) => x.financial_id));
    return A.t.PARCELAS.filter((q) => ret.has(q.financial_id) && q.status !== 'CANCELADA' && q.data_vencimento === p0.data_vencimento);
  };
  if (cmd.rota === 'parcela.baixar') {
    const itens = d.itens || [{ parcela_id: d.parcela_id, valor: d.valor, juros_multa: d.juros_multa, desconto: d.desconto }];
    itens.forEach((it) => {
      const p0 = antes.get(it.parcela_id);
      const p1 = agora.get(it.parcela_id);
      const v = it.valor || p0.valor;
      const pago = v + (it.juros_multa || 0) - (it.desconto || 0);
      if (v < p0.valor) {
        if (!tituloLivre(A, finsA.get(p0.financial_id))) erro('baixa em parte aceita num título em parcelas iguais (a correção do evento não o refaria): ' + p0.parcela_id);
        const filhas = novas.filter((q) => q.parcela_origem_id === p0.parcela_id);
        const paga = filhas.find((q) => q.status === 'LIQUIDADA');
        const resta = filhas.find((q) => q.status === 'ABERTA');
        if (p1.status !== 'CANCELADA' || filhas.length !== 2 || !paga || !resta || paga.valor !== v || resta.valor !== p0.valor - v || paga.valor_pago !== pago || paga.data_pagamento !== d.data_pagamento || filhas.some((q) => q.data_vencimento !== p0.data_vencimento || q.parcela_num !== p0.parcela_num)) erro('baixa parcial gravada ' + JSON.stringify(filhas.map((q) => [q.status, q.valor, q.valor_pago, q.data_vencimento])));
        contar('baixa: parcial aceita');
      } else {
        if (p1.status !== 'LIQUIDADA' || p1.data_pagamento !== d.data_pagamento || p1.valor_pago !== pago) erro('baixa gravada ' + JSON.stringify([p1.status, p1.data_pagamento, p1.valor_pago]) + ', esperado ' + JSON.stringify(['LIQUIDADA', d.data_pagamento, pago]));
        contar('baixa: aceita');
      }
      retidasDe(p0).forEach((q) => {
        const q1 = agora.get(q.parcela_id);
        if (q1.status !== 'LIQUIDADA' || q1.data_pagamento !== d.data_pagamento || q1.valor_pago !== q.valor) erro('a dedução retida do recebimento não foi quitada junto: ' + JSON.stringify([q1.status, q1.data_pagamento, q1.valor_pago]));
        else contar('baixa: encontro de contas');
      });
    });
    if (itens.length > 1) contar('baixa: em lote');
    return;
  }
  if (cmd.rota === 'parcela.desfazerBaixa') {
    const p0 = antes.get(d.parcela_id);
    const p1 = agora.get(d.parcela_id);
    if (p1.status !== 'ABERTA' || [p1.data_pagamento, p1.valor_pago, p1.juros_multa, p1.desconto].some((v) => v !== null && v !== undefined && v !== '')) erro('o desfazer deixou ' + JSON.stringify([p1.status, p1.data_pagamento, p1.valor_pago]));
    // No título em parcelas iguais, a parcela reaberta volta com a forma prevista das outras em aberto (CONTRATOS, seção 56.3).
    const outras = A.t.PARCELAS.filter((q) => q.financial_id === p0.financial_id && q.parcela_id !== p0.parcela_id && q.status === 'ABERTA').sort((a, b) => (a.parcela_num || 0) - (b.parcela_num || 0));
    if (!tituloLivre(A, finsA.get(p0.financial_id)) && outras.length && (p1.forma_pagamento || null) !== (outras[0].forma_pagamento || null)) erro('a parcela reaberta do título em parcelas iguais ficou com a forma ' + JSON.stringify(p1.forma_pagamento) + ', e a prevista (das outras em aberto) é ' + JSON.stringify(outras[0].forma_pagamento));
    retidasDe(p0).filter((q) => q.status === 'LIQUIDADA' && q.data_pagamento === p0.data_pagamento).forEach((q) => { if (agora.get(q.parcela_id).status !== 'ABERTA') erro('a dedução retida não voltou junto'); });
    contar('baixa: desfeita');
    return;
  }
  if (cmd.rota === 'parcela.desdobrar') {
    const p0 = antes.get(d.parcela_id);
    if (!tituloLivre(A, finsA.get(p0.financial_id))) erro('divisão aceita num título em parcelas iguais (a correção do evento não o refaria): ' + p0.parcela_id);
    const filhas = novas.filter((q) => q.parcela_origem_id === p0.parcela_id);
    const soma = filhas.reduce((t, q) => t + q.valor, 0);
    if (agora.get(p0.parcela_id).status !== 'CANCELADA' || soma !== p0.valor || filhas.some((q) => q.status !== 'ABERTA' || q.parcela_num !== p0.parcela_num || q.financial_id !== p0.financial_id)) erro('divisão gravada ' + JSON.stringify(filhas.map((q) => [q.valor, q.status, q.data_vencimento])) + ' de ' + p0.valor);
    if (d.parcelas && JSON.stringify(filhas.map((q) => q.data_vencimento).sort()) !== JSON.stringify(d.parcelas.map((x) => x.data_vencimento).sort())) erro('vencimentos da divisão ' + JSON.stringify(filhas.map((q) => q.data_vencimento)));
    contar('parcela: dividida');
  }
}

function gerarCadastro(sis, S, rnd, k, qual, base) {
  const com = (rota, dados, rotulo) => Object.assign(base, { rota, dados, rotulo });
  // Fase 3, E3.4: a estação de monta criada (às vezes com o nome repetido ou o fim antes do início: a recusa) e editada.
  if (qual === 'estacao') {
    const nomes = (S.t.ESTACOES_MONTA || []).map((e) => e.nome);
    const ini = somaDias(S.marco || D0, Math.floor(rnd() * 330) - 30);
    return com('estacao.salvar', { campos: { nome: rnd() < 0.1 && nomes.length ? sorteio(rnd, nomes) : 'Estação ' + k, data_inicio: ini, data_fim: somaDias(ini, sorteio(rnd, [60, 90, 120, 200, -5])), tipo: sorteio(rnd, ['MONTA_NATURAL', 'IA', 'MISTA']) } }, 'estação nova');
  }
  if (qual === 'estacaoEditar') {
    const e = sorteio(rnd, S.t.ESTACOES_MONTA || []);
    if (!e) return null;
    // Passada 2: também o início, o nome (às vezes o de outra: a recusa), o tipo e a propriedade.
    const x = rnd();
    const outras = (S.t.ESTACOES_MONTA || []).filter((y) => y.estacao_id !== e.estacao_id);
    const campos = x < 0.4 ? { data_fim: somaDias(e.data_fim, sorteio(rnd, [15, -15, 45])) } : x < 0.65 ? { data_inicio: somaDias(e.data_inicio, sorteio(rnd, [-30, 10, 60])) }
      : x < 0.8 ? { nome: outras.length && rnd() < 0.3 ? sorteio(rnd, outras).nome.toUpperCase() : e.nome + ' (revista)' } : x < 0.92 ? { tipo: sorteio(rnd, ['MONTA_NATURAL', 'IA', 'MISTA'].filter((v) => v !== e.tipo)) } : { property_id: sorteio(rnd, S.t.PROPRIEDADES).property_id };
    return com('estacao.salvar', { estacao_id: e.estacao_id, campos, justificativa: 'Datas revistas' }, 'estação editada');
  }
  // Fuzz das Fases 1 a 3, passada 2: o produto novo (as cinco categorias: a conta do consumo é a da categoria; a unidade, o
  // fator da embalagem, o custo, o controle de estoque e os padrões que a tela sugere), às vezes com o nome de outro ativo.
  if (qual === 'produtoNovo') {
    const cat = sorteio(rnd, ['VACINA', 'VERMIFUGO', 'MEDICAMENTO', 'SUPLEMENTO', 'OUTRO']);
    const nomes = S.t.PRODUTOS.filter((p) => p.ativo !== false).map((p) => p.nome);
    const campos = { nome: rnd() < 0.08 && nomes.length ? sorteio(rnd, nomes).toLowerCase() : 'Produto ' + k, categoria: cat, unidade: sorteio(rnd, cat === 'SUPLEMENTO' ? ['kg', 'g'] : ['mL', 'dose', 'g']), controla_estoque: rnd() < 0.5 };
    if (rnd() < 0.7) campos.custo_unitario = sorteio(rnd, [0.12, 1.5, 0.0075, 3]);
    if (rnd() < 0.5) campos.fator_conversao = sorteio(rnd, [10, 25, 500]);
    if (rnd() < 0.3) campos.carencia_padrao_dias = sorteio(rnd, [0, 21, 35]);
    if (rnd() < 0.3) campos.dose_padrao_por_cabeca = sorteio(rnd, [1, 2, 5]);
    if (rnd() < 0.2) campos.estoque_minimo = sorteio(rnd, [5, 50]);
    return com('produto.salvar', { campos }, 'produto novo');
  }
  if (qual === 'pastoNovo') {
    const nomes = S.t.PASTOS.map((p) => p.nome);
    const campos = { property_id: rnd() < 0.5 ? sis.prop : sorteio(rnd, S.t.PROPRIEDADES).property_id, nome: rnd() < 0.1 && nomes.length ? sorteio(rnd, nomes) : 'Pasto N' + k, posse: 'PROPRIO' };
    if (rnd() < 0.6) campos.area_hectares = sorteio(rnd, [1, 3.5, 40]);
    if (rnd() < 0.4) campos.capacidade_estimada_cabecas = sorteio(rnd, [1, 2, 10]);
    return com('pasto.salvar', { campos }, 'pasto novo');
  }
  if (qual === 'pastoEditar') {
    const p = sorteio(rnd, S.t.PASTOS);
    const campos = {};
    if (rnd() < 0.6) campos.area_hectares = sorteio(rnd, [0.5, 5, 30]);
    if (rnd() < 0.6 || !Object.keys(campos).length) campos.capacidade_estimada_cabecas = sorteio(rnd, [1, 3, 50]);
    return com('pasto.salvar', { pasture_id: p.pasture_id, campos, justificativa: 'Área medida de novo' }, 'pasto editado');
  }
  const TIPOS_P = ['FORNECEDOR', 'COMPRADOR', 'TRANSPORTADOR', 'OUTRO'];
  if (qual === 'parceiroNovo') {
    const nomes = S.t.PARCEIROS.map((p) => p.nome);
    return com('parceiro.salvar', { campos: { nome: rnd() < 0.1 && nomes.length ? sorteio(rnd, nomes) : 'Parceiro ' + k, tipos: alguns(rnd, TIPOS_P, 2) } }, 'parceiro novo');
  }
  if (qual === 'parceiroTipos') {
    const p = sorteio(rnd, S.t.PARCEIROS);
    if (!p) return null;
    return com('parceiro.salvar', { partner_id: p.partner_id, campos: { tipos: alguns(rnd, TIPOS_P, 2) }, justificativa: 'Parceiro conferido' }, 'parceiro com outros tipos');
  }
  if (qual === 'categoriaNova') {
    const sexo = sorteio(rnd, ['M', 'F', 'AMBOS']);
    const campos = { nome: 'Categoria ' + k, sexo_aplicavel: sexo, condicao: sorteio(rnd, CONDICOES), prioridade: sorteio(rnd, [5, 15, 25, 10, 100 + k]), ativo: true };
    if (rnd() < 0.5) campos.idade_minima_meses = sorteio(rnd, [0, 6, 18]);
    if (rnd() < 0.5) campos.idade_maxima_meses = sorteio(rnd, [12, 30, 4]);
    if (rnd() < 0.2) campos.peso_referencia_kg = sorteio(rnd, [180, 380]);
    return com('categoria.salvar', { campos, justificativa: 'Categoria nova' }, 'categoria nova');
  }
  if (qual === 'categoriaEditar') {
    const usadas = Array.from(S.animais.values()).filter((a) => a.categoria_modo === 'MANUAL').map((a) => a.categoria_manual_id);
    const cats = S.t.CATEGORIAS;
    const c = sorteio(rnd, rnd() < 0.5 && usadas.length ? cats.filter((x) => usadas.indexOf(x.category_id) >= 0) : cats);
    if (!c) return null;
    const x = rnd();
    if (x < 0.2) {
      // Duas prioridades trocadas na mesma operação (não passa por um estado com prioridade repetida).
      const d = sorteio(rnd, cats.filter((y) => y.category_id !== c.category_id));
      if (!d) return null;
      return com('categoria.salvar', { categorias: [{ category_id: c.category_id, campos: { prioridade: d.prioridade } }, { category_id: d.category_id, campos: { prioridade: c.prioridade } }], justificativa: 'Ordem revista' }, 'categorias trocadas');
    }
    const campos = {};
    if (x < 0.45) campos.sexo_aplicavel = sorteio(rnd, ['M', 'F', 'AMBOS'].filter((v) => v !== c.sexo_aplicavel));
    else if (x < 0.65) { campos.idade_minima_meses = sorteio(rnd, [0, 3, 12]); campos.idade_maxima_meses = sorteio(rnd, [10, 20, 48]); }
    else if (x < 0.8) campos.condicao = sorteio(rnd, CONDICOES.filter((v) => v !== c.condicao));
    else if (x < 0.88) campos.prioridade = sorteio(rnd, [1, 35, 200 + k]);
    // Passada 2: o peso de referência (a dose por kg sem pesagem válida usa o da categoria do animal na data).
    else if (x < 0.95) campos.peso_referencia_kg = sorteio(rnd, [150, 300, 420]);
    else campos.nome = c.nome + ' (revista)';
    return com('categoria.salvar', { category_id: c.category_id, campos, justificativa: 'Categoria revista' }, 'categoria editada');
  }
  if (qual === 'lista') {
    const usados = S.t.LISTAS.filter((x) => LISTAS_USADAS.some((u) => u[0] === x.lista && u[1] === x.codigo));
    const x = rnd();
    if (x < 0.12) return com('lista.salvar', { lista: sorteio(rnd, ['CAUSA_MORTE', 'MOTIVO_DESCARTE', 'RACA']), rotulo: sorteio(rnd, ['Brucelose', 'Raio', 'Outra causa ' + k]) }, 'item de lista novo');
    const it = sorteio(rnd, usados.length && rnd() < 0.85 ? usados : S.t.LISTAS);
    if (!it) return null;
    if (x < 0.2) return com('lista.salvar', { lista_id: it.lista_id, rotulo: it.rotulo + ' (revisto)', justificativa: 'Nome revisto' }, 'item de lista renomeado');
    return com('lista.salvar', { lista_id: it.lista_id, ativo: it.ativo === false, justificativa: 'Lista revista' }, 'item de lista ' + (it.ativo === false ? 'reativado' : 'desativado'));
  }
  // Outra propriedade (os pastos novos vão para ela; 00, seção 9: a estrutura de várias propriedades), desativada e
  // reativada, e a propriedade padrão trocada.
  if (qual === 'propriedadeNova') return com('propriedade.salvar', { campos: { nome: 'Fazenda ' + k, area_total_ha: sorteio(rnd, [50, 300]) } }, 'propriedade nova');
  if (qual === 'propriedadeStatus') {
    const p = sorteio(rnd, S.t.PROPRIEDADES);
    const status = p.status === 'ATIVO' ? 'INATIVO' : 'ATIVO';
    return com('propriedade.salvar', { property_id: p.property_id, campos: { status }, justificativa: 'Propriedade revista' }, 'propriedade ' + status);
  }
  if (qual === 'propriedadePadrao') return com('config.salvar', { valores: { propriedade_padrao_id: sorteio(rnd, S.t.PROPRIEDADES).property_id } }, 'propriedade padrão');
  // Fase 3 (E3.2): o produto do cadastro ligando e desligando o controle de estoque (o saldo é projeção), com outro custo
  // (o consumo seguinte usa o novo; o gravado fica congelado), desativado e reativado; a unidade trocada (recusada depois
  // do uso). O protocolo com outro intervalo, desativado e reativado.
  if (qual === 'produto') {
    const p = sorteio(rnd, S.t.PRODUTOS);
    if (!p) return null;
    const x = rnd();
    // Revisão da Fase 3: também a categoria (a conta do consumo) e a quantidade por embalagem — a correção sem mudança, mais
    // tarde, guarda o custo, a conta e o fator congelados (oraculoCorrecaoTardia).
    const campos = x < 0.35 ? { controla_estoque: p.controla_estoque !== true } : x < 0.55 ? { custo_unitario: sorteio(rnd, [0, 0.035, 1.85, 2.5]) } : x < 0.63 ? { categoria: sorteio(rnd, ['VACINA', 'VERMIFUGO', 'MEDICAMENTO', 'OUTRO']) } : x < 0.7 ? { fator_conversao: sorteio(rnd, [10, 25, 50]) } : x < 0.86 ? { ativo: p.ativo === false } : { unidade: p.unidade === 'mL' ? 'dose' : 'mL' };
    return com('produto.salvar', { product_id: p.product_id, campos, justificativa: 'Cadastro do produto revisto' }, 'produto ' + Object.keys(campos)[0]);
  }
  if (qual === 'protocolo') {
    const p = sorteio(rnd, S.t.PROTOCOLOS_SANITARIOS);
    if (!p) return null;
    // Fuzz das Fases 1 a 3: também a recorrência trocada (o campo da outra apagado), o sexo e a faixa de idade.
    const x = rnd();
    const campos = x < 0.25 ? { intervalo_dias: sorteio(rnd, [90, 180, 365]) } : x < 0.47 ? { ativo: p.ativo === false } : x < 0.6 ? (p.recorrencia_tipo === 'INTERVALO_DIAS' ? { recorrencia_tipo: 'UNICA' } : { recorrencia_tipo: 'INTERVALO_DIAS', intervalo_dias: sorteio(rnd, [60, 180]) }) : x < 0.72 ? { sexo_aplicavel: sorteio(rnd, ['AMBOS', 'F', 'M'].filter((v) => v !== p.sexo_aplicavel)) } : x < 0.82 ? { idade_min_meses: sorteio(rnd, [0, 4, 12]) }
      // Passada 2: a campanha (outros meses; a recorrência trocada para campanha) e a tolerância.
      : x < 0.92 ? (p.recorrencia_tipo === 'CAMPANHA_MESES' ? { meses_campanha: alguns(rnd, [1, 4, 6, 10, 11], 2).sort((a, b) => a - b) } : { recorrencia_tipo: 'CAMPANHA_MESES', meses_campanha: [sorteio(rnd, [5, 11, 10])] })
      // Revisão final da Fase 3 (achado 11): o procedimento trocado (o do protocolo usado é recusado: oraculoProcedimentoProtocolo).
      : x < 0.95 ? { tipo_procedimento: ['VACINA', 'VERMIFUGO', 'MEDICAMENTO', 'EXAME'].filter((v) => v !== p.tipo_procedimento)[Math.floor((x - 0.92) * 100) % 3] } : { tolerancia_dias: sorteio(rnd, [0, 5, 30]) };
    return com('protocolo.salvar', { protocol_id: p.protocol_id, campos, justificativa: 'Protocolo revisto' }, 'protocolo ' + Object.keys(campos)[0]);
  }
  // Fuzz das Fases 1 a 3: o protocolo novo (intervalo, aplicação única ou campanha; sexo, faixa de idade, às vezes a
  // categoria e a antecedência própria; às vezes a faixa invertida: a recusa).
  if (qual === 'protocoloNovo') {
    const proc = sorteio(rnd, ['VACINA', 'VACINA', 'VERMIFUGO', 'MEDICAMENTO', 'EXAME']);
    const rec = pesado(rnd, [['INTERVALO_DIAS', 6], ['UNICA', 3], ['CAMPANHA_MESES', 3]]);
    const campos = { nome: 'Protocolo ' + k, tipo_procedimento: proc, sexo_aplicavel: sorteio(rnd, ['AMBOS', 'AMBOS', 'F', 'M']), recorrencia_tipo: rec };
    const prod = { VACINA: sis.produtos.vacina, VERMIFUGO: sis.produtos.vermifugo, MEDICAMENTO: sis.produtos.antibiotico }[proc];
    if (prod && rnd() < 0.7) campos.product_id = prod;
    if (rec === 'INTERVALO_DIAS') campos.intervalo_dias = sorteio(rnd, [30, 90, 180, 365]);
    if (rec === 'CAMPANHA_MESES') campos.meses_campanha = alguns(rnd, [3, 5, 11, 12], 2).sort((a, b) => a - b);
    if (rnd() < 0.4) campos.idade_min_meses = sorteio(rnd, [0, 3, 8, 24]);
    if (rnd() < 0.3) campos.idade_max_meses = sorteio(rnd, [12, 30, 2]);
    // Revisão final da Fase 3 (achado 1): de preferência as categorias em que o animal entra depois de entrar no rebanho (pela
    // idade ou pelo parto), onde o vencimento conta do dia em que ele entrou nela (o mesmo número de sorteios de antes).
    if (rnd() < 0.1) { const passagem = S.t.CATEGORIAS.filter((c) => ['VACA', 'GARROTE', 'NOVILHA_12_24', 'NOVILHO', 'NOVILHA_24_MAIS', 'BOI'].indexOf(c.codigo) >= 0); campos.category_id = sorteio(rnd, passagem.length ? passagem : S.t.CATEGORIAS).category_id; }
    if (rnd() < 0.3) campos.antecedencia_alerta_dias = sorteio(rnd, [0, 7, 30]);
    // Passada 2: a tolerância própria da campanha (a janela de cumprimento), que o modelo da agenda agora confere.
    if (rec === 'CAMPANHA_MESES' && rnd() < 0.4) campos.tolerancia_dias = sorteio(rnd, [0, 3, 15]);
    // Passada 2: às vezes o protocolo cadastrado meses atrás (o relógio do pedido no passado; o cadastro guarda quando foi
    // criado): a campanha perdida que continua devida e a aplicação única devida por quem passou da idade máxima dependem disso.
    const c = com('protocolo.salvar', { campos }, 'protocolo novo');
    if (rnd() < 0.5) { c.relogio = ateHoje(somaDias(S.marco || D0, sorteio(rnd, [0, 40, 120, 200]))); c.rotulo = 'protocolo novo, cadastrado em ' + c.relogio; }
    return c;
  }
  if (qual === 'externo') {
    const campos = { nome: sorteio(rnd, ['Touro do sêmen', 'Touro Nelore Elite', 'Reprodutor do vizinho ' + k]), sexo: rnd() < 0.9 ? 'M' : 'F' };
    if (rnd() < 0.5) { campos.data_nascimento = somaDias(D0, -400 - Math.floor(rnd() * 3000)); campos.data_nascimento_confianca = 'ESTIMADA'; }
    return com('animal.cadastrarExterno', { campos }, 'touro de referência novo');
  }
  return undefined;
}

/** A especificação de um evento gravado, pelas linhas dele (a entrada do registro do tipo monta); null quando não há como. */
function specDoGravado(sis, S, rnd, e) {
  const T = TIPOS.get(e.event_type);
  if (!T || !T.doGravado) return null;
  const ls = S.t.EVENTO_ANIMAIS.filter((l) => l.event_id === e.event_id);
  // Passada 2: o estoque não tem linha de animal (os demais tipos sem linha não têm como ser remontados).
  if (!ls.length && e.event_type !== 'ESTOQUE') return null;
  const idents = S.t.IDENTIFICACOES.filter((y) => y.event_id === e.event_id);
  const brincoDe = (id) => (idents.find((y) => y.animal_id === id && y.tipo === 'BRINCO') || {}).codigo || null;
  const ids = ls.map((l) => l.animal_id).filter((id, i, a) => a.indexOf(id) === i);
  return T.doGravado({ sis, S, rnd, ls, idents, brincoDe, data: e.event_date, ids }, e) || null;
}

// ------------------------------------------------------------------ viagem no tempo ----
/**
 * Oráculo de viagem no tempo (conserto da Fase 3 pela garantia, etapa 1; docs/CONTRATOS.md, seção 46).
 *
 * Propriedade: a resposta de toda consulta numa data D do passado é função só (1) dos FATOS ATÉ D — os eventos com data até D
 * (com a situação de cada um: vigente, estornado, de importação em curso), a correção de cadastro e a do brinco lançado errado
 * em qualquer data (valem para todo o histórico: 04, seção 4.4; desenho-base 16.2), o vínculo de mãe das crias nascidas até D
 * (a fêmea "parida em D" conta a cria cadastrada nascida até D: 05, seção 4.9) e os atributos de cadastro do animal (nome,
 * raça) — e (2) dos CADASTROS E PARÂMETROS QUE O DESENHO MANDA LER COMO ESTÃO HOJE: as regras e os nomes de CATEGORIAS
 * (desenho-base 4.3: "com as regras atuais de CATEGORIAS"), os pastos (área, capacidade, situação, nomes), os protocolos que
 * já valiam em D (RN-058: o cadastrado depois de D não conta; as regras dos que valiam são as de hoje, 03a, seção 4.9), as
 * estações de monta (03a, seção 4.10), o plano de contas e os nomes dos produtos, e os parâmetros zootécnicos lidos na
 * consulta (03a, seção 4.12: "por isso o painel mostra o parâmetro em uso"). Exceções documentadas (CONTRATOS, seção 46),
 * fora da comparação: o `brinco_hoje` dos elegíveis (o número de hoje, por desenho), os títulos, as pendências de cadastro e o
 * `geradoEm` da visão geral (de hoje), as `curvas` do desempenho (a curva da vida do animal pedido, com o ponto de hoje da
 * projeção; a bateria não pede curva) e, na ficha, as listas (eventos, crias, genealogia, anexos, financeiro, touro).
 *
 * Como confere: num passo sorteado (`cmd.tempo`, num gerador à parte, gravado na sequência para a repetição e o encolhimento),
 * guarda a bateria de consultas em D por UNIDADE — a consulta inteira, ou a linha de um animal numa lista — com a impressão
 * digital do que ela pode ler pelas regras acima (a do rebanho inteiro ou a do animal: os fatos dele, das crias e os
 * atributos). Depois de cada passo que gravou, refaz as consultas e compara as unidades cuja impressão não mudou ou voltou à
 * do retrato: um fato com data depois de D (de qualquer tipo, estorno e correção inclusive) e um cadastro que não vale para
 * o passado (o custo, a categoria ou o controle do produto, o protocolo cadastrado depois de D, os parâmetros que só valem
 * para os comandos, o parceiro, a lista, o touro de referência) não mudam nada; um fato retroativo muda só as unidades que
 * ele alcança (a linha de cada outro animal fica igual) e volta ao retrato quando é desfeito. No próprio passo do retrato:
 * a mesma bateria com o relógio adiantado (a data de hoje não entra em nenhuma resposta pedida numa data D), em D = hoje a
 * bateria sem a data (o caminho padrão = o caminho com a data), e a lista de pastos em D com todo pasto que tinha animal em
 * D (o desativado depois continua no histórico: 02, política `escrita`). A ficha do animal que saiu do rebanho entra com a
 * data da saída (os cálculos dela são dessa data: idade, categoria, aptidão, carência, cria ao pé).
 */
const SUB_RETRO = ['CORRECAO_CADASTRO', 'IDENTIFICACAO_INCORRETA'];
const ehRetro = (e) => !!e && e.event_type === 'AJUSTE_INVENTARIO' && SUB_RETRO.indexOf(e.event_subtype) >= 0;
const SAIDAS_DO_REBANHO_T = ['VENDIDO', 'MORTO', 'DESCARTADO', 'BAIXADO_AJUSTE'];
/** Parâmetros lidos pelas consultas numa data (03a, seção 4.12), por grupo de consulta. Os demais só valem para os comandos. */
const P_INV = ['data_marco_zero', 'fuso', 'ua_peso_kg', 'peso_validade_dias'];
const P_GMD = ['gmd_intervalo_min_dias', 'gmd_aceita_fita', 'indicador_n_minimo', 'gmd_referencia_janela_dias', 'projecao_peso_horizonte_dias', 'gmd_plausivel_min_kg_dia', 'gmd_plausivel_max_kg_dia', 'peso_nascer_padrao_kg_macho', 'peso_nascer_padrao_kg_femea'];
const P_AGENDA = ['data_marco_zero', 'fuso', 'agenda_antecedencia_dias', 'agenda_tolerancia_dias'];
const P_REPRO = ['data_marco_zero', 'fuso', 'dias_gestacao', 'parto_tolerancia_dias', 'indicador_n_minimo', 'prenhez_cobertura_dg_min_pct', 'idade_min_reprodutiva_meses', 'idade_desmama_padrao_meses', 'alerta_parto_previsto_dias', 'alerta_prenhez_vencida_dias'];
/** Os cadastros que cada grupo de consulta lê como estão hoje (por desenho). */
const CADASTROS_TEMPO = {
  pos: ['cat', 'pasto', P_INV], posA: ['cat', 'pasto', P_INV], pastos: ['cat', 'pasto', P_INV], pasto: ['cat', 'pasto', P_INV], painel: ['cat', 'pasto', P_INV], perm: ['pasto', P_INV],
  // Fase 5, E5.1 (CONTRATOS, seção 73): o painel lê também o financeiro (as contas, os preços com início até D e o caixa: o grupo
  // está em GRUPOS_DO_CAIXA), as pesagens (G5: o n mínimo e os parâmetros do peso) e os parâmetros do patrimônio.
  dash: ['cat', 'pasto', 'precos', 'contas', P_INV.concat(P_GMD, ['patrimonio_valor_manual_validade_dias', 'rendimento_carcaca_padrao_pct', 'arroba_kg'])],
  eleg: ['cat', P_INV],
  desemp: ['cat', 'pasto', P_INV.concat(P_GMD)],
  agenda: ['prot', 'prod', 'cat', 'contas', P_AGENDA],
  ind: ['est', 'cat', P_REPRO], mat: ['est', P_REPRO], matE: ['est', P_REPRO],
  eventos: [],
  ficha: ['cat', 'pasto', 'est', 'protTodos', 'listas', 'contas', P_INV.concat(P_GMD, P_AGENDA, P_REPRO)],
  // Fase 4 (etapa BASE): a conciliação lê a conta do saldo de abertura pelo código; a lista dos lançamentos, os nomes da conta,
  // do parceiro, do pasto e do produto como estão hoje.
  conc: ['contas'],
  lanc: ['contas', 'pasto', 'prod'],
  // Fase 4, E4.2: o fluxo de caixa lê o saldo inicial informado (a observação, com a data dela); os títulos, os nomes da conta e
  // do parceiro.
  fluxo: ['saldo'],
  tit: ['contas', 'pasto'],
  // Fase 4, E4.4 e E4.5: o resultado lê o nome e a ordem das contas; o custo por animal, também a categoria, o pasto (o nome, a
  // posse, o arrendador e a área: cadastro sem vigência, 03a 4.2) e o parâmetro da arroba; o custo por pasto, as contas e o pasto.
  res: ['contas', P_INV],
  resD: ['contas', P_INV],
  custo: ['contas', 'cat', 'pasto', P_INV.concat(['arroba_kg'])],
  custoA: ['contas', 'cat', 'pasto', P_INV.concat(['arroba_kg'])],
  custoP: ['contas', 'pasto', P_INV],
  // Fase 4, E4.6: o patrimônio lê as regras e o peso de referência das categorias, os pastos, o nome das contas e os parâmetros do
  // peso, da validade do valor manual, do rendimento e da arroba como estão hoje, e os preços com início até D (a tabela só cresce).
  pat: ['cat', 'pasto', 'precos', 'contas', P_INV.concat(['patrimonio_valor_manual_validade_dias', 'rendimento_carcaca_padrao_pct', 'arroba_kg'])],
  // Fase 5, base (CONTRATOS, seção 71): o Inventário atual lê o nome e o peso de referência das categorias, o nome dos pastos e
  // da propriedade e os parâmetros do peso e da UA como estão hoje; o nome do animal entra pela impressão do animal (cadastro).
  rel: ['cat', 'pasto', P_INV],
  // Fase 5, relatórios 2 a 9 (CONTRATOS, seção 72): os nomes das categorias, dos pastos, das propriedades e dos parceiros, as regras
  // das categorias, as contas (o papel das deduções da venda) e os parâmetros do peso, da UA e do GMD como estão hoje.
  rel2: ['cat', 'pasto', 'contas', P_INV.concat(P_GMD)],
  // Fase 5, relatórios 10 a 17 (CONTRATOS, seção 75): cada relatório lê os cadastros da tela de onde vem o número (o desempenho
  // por pasto, os da tela de pesagens; o sanitário, os da ficha: os nomes do produto, do protocolo e das listas; a reprodução, as
  // estações; a mortalidade, as causas (listas) e o custo por animal; os custos, os da tela Financeiro: custos; o fluxo, o saldo
  // inicial; o patrimônio, os da tela Financeiro: patrimônio) e os nomes das categorias, dos pastos e das propriedades. Todos leem
  // o marco zero (o período de cada um começa nele: seção 71), o fluxo também.
  'rel3:desempenho_pasto': ['cat', 'pasto', P_INV.concat(P_GMD)],
  'rel3:sanitario': ['cat', 'pasto', 'prod', 'protTodos', 'listas', 'contas', P_INV.concat(P_AGENDA)],
  'rel3:reproducao': ['est', 'cat', 'pasto', P_INV.concat(P_REPRO)],
  'rel3:mortalidade': ['cat', 'pasto', 'listas', 'contas', P_INV.concat(['arroba_kg'])],
  'rel3:custos_animal': ['contas', 'cat', 'pasto', P_INV.concat(['arroba_kg'])],
  'rel3:custos_pasto': ['contas', 'pasto', P_INV],
  'rel3:fluxo_financeiro': ['saldo', 'contas', 'pasto', ['data_marco_zero']],
  'rel3:patrimonio': ['cat', 'pasto', 'precos', 'contas', P_INV.concat(['patrimonio_valor_manual_validade_dias', 'rendimento_carcaca_padrao_pct', 'arroba_kg'])],
};
/** Fase 5, relatórios 10 a 17: os grupos da viagem no tempo (um por relatório, cada um com os cadastros que lê) e o campo da data. */
const RELATORIOS_10A17_TEMPO = [['desempenho_pasto', 'data_fim'], ['sanitario', 'data_fim'], ['reproducao', 'data_fim'], ['mortalidade', 'data_fim'], ['custos_animal', 'data_fim'], ['custos_pasto', 'data_fim'], ['fluxo_financeiro', 'data_fim'], ['patrimonio', 'data']];
/**
 * Fuzz das Fases 1 a 5, passada 1 (CONTRATOS, seção 80): o filtro de cada relatório datado na viagem no tempo, um dos que ele aceita
 * (a propriedade, o pasto, o sexo, a categoria ou o agrupamento), além da consulta sem filtro; null quando a base não tem o que o
 * filtro pede. O Histórico individual (4) não é datado (a linha do tempo de hoje de cada evento, por desenho) e fica fora.
 */
function filtroTempoRelatorio(id, T) {
  const pr = T.propriedade ? { property_id: T.propriedade } : null;
  const pa = T.pastos.length ? { pasture_id: T.pastos[0] } : null;
  const c = T.categoria ? { category_id: T.categoria } : null;
  switch (id) {
    case 'pastos': case 'compras': case 'vendas': case 'reproducao': case 'custos_pasto': case 'fluxo_financeiro': return pr;
    case 'movimentacoes': case 'sanitario': return pa;
    case 'nascimentos': case 'desempenho': case 'mortalidade': return { sexo: 'F' };
    case 'pesagens': case 'desempenho_pasto': return c;
    case 'custos_animal': return pa ? Object.assign({ sexo: 'F' }, pa) : { sexo: 'F' };
    case 'patrimonio': return pa ? Object.assign({ agrupar: 'PASTO' }, pa) : { agrupar: 'PASTO' };
    default: return null;
  }
}
/** Índices do estado para as impressões digitais (uma vez por estado). */
function indiceTempo(S) {
  if (S._tempo) return S._tempo;
  const evsPor = new Map();
  S.t.EVENTO_ANIMAIS.forEach((l) => {
    if (!S.vig.get(l.event_id)) return;
    const e = S.ev.get(l.event_id);
    if (!e || e.event_type === 'ESTORNO') return;
    (evsPor.get(l.animal_id) || evsPor.set(l.animal_id, []).get(l.animal_id)).push({ id: e.event_id, data: e.event_date, retro: ehRetro(e), criacao: !!l.atributos_iniciais_json });
  });
  const filhos = new Map();
  S.animais.forEach((a, id) => { if (a.mae_id && ['ANULADO', 'PENDENTE'].indexOf(a.situacao_cadastral) < 0) (filhos.get(a.mae_id) || filhos.set(a.mae_id, []).get(a.mae_id)).push(id); });
  S._tempo = { evsPor, filhos, memo: new Map() };
  return S._tempo;
}
function lembrarTempo(S, k, f) {
  const m = indiceTempo(S).memo;
  if (!m.has(k)) m.set(k, f());
  return m.get(k);
}
const evsAte = (lista, D) => (lista || []).filter((x) => x.data <= D || x.retro || x.criacao).map((x) => x.id).sort();
/**
 * Os fatos do rebanho inteiro até D: cada evento com data até D (ou de correção que vale para todo o histórico) com a situação
 * dele (o estornado e o da importação em curso continuam na lista de eventos), e o vínculo de mãe das crias nascidas até D.
 */
function digitalFatos(S, D) {
  return lembrarTempo(S, 'G|' + D, () => {
    const evs = [];
    S.t.EVENTOS.forEach((e) => {
      if (e.event_type === 'ESTORNO' || !(e.event_date <= D || ehRetro(e))) return;
      evs.push(e.event_id + ':' + (S.vig.get(e.event_id) ? 'V' : [S.op.get(e.op_id) || '?', e.import_id ? (S.imp.get(e.import_id) || {}).status || '?' : '-', S.anuladoPor.has(e.event_id) ? 'A' : '-'].join('/')));
    });
    const maes = [];
    S.animais.forEach((a, id) => {
      if (!a.mae_id || ['ANULADO', 'PENDENTE'].indexOf(a.situacao_cadastral) >= 0 || (a.data_nascimento && a.data_nascimento > D)) return;
      maes.push(id + '>' + a.mae_id + '@' + (a.data_nascimento || ''));
    });
    return evs.sort().join(',') + '|' + maes.sort().join(',');
  });
}
/** Os fatos de UM animal até D: os eventos dele, os das crias nascidas até D (parida e cria ao pé em D) e os atributos. */
function digitalAnimal(S, id, D) {
  return lembrarTempo(S, 'A|' + id + '|' + D, () => {
    const ix = indiceTempo(S);
    const a = S.animais.get(id) || {};
    const crias = (ix.filhos.get(id) || []).map((c) => {
      const ca = S.animais.get(c) || {};
      if (ca.data_nascimento && ca.data_nascimento > D) return null;
      return c + '@' + (ca.data_nascimento || '') + ':' + evsAte(ix.evsPor.get(c), D).join('+');
    }).filter(Boolean).sort();
    const fixo = ['EXTERNO', 'ANULADO', 'PENDENTE'].indexOf(a.situacao_cadastral) >= 0 ? a.situacao_cadastral : '';
    return [evsAte(ix.evsPor.get(id), D).join(','), crias.join(','), [a.sexo, a.data_nascimento, a.mae_id, a.pai_id, a.nome, a.raca, fixo].map((v) => (v === undefined || v === null ? '' : v)).join('/')].join('|');
  });
}
/**
 * Desde quando o protocolo vale (05, RN-058): o dia do cadastro no fuso da fazenda ou, se antes, a primeira aplicação vigente.
 * O início entra na impressão do protocolo: o vencimento do animal nunca aplicado é o dia em que o protocolo passou a valer
 * (CONTRATOS, seção 53, achado 8), então a aplicação retroativa noutro animal, que antecipa o início, alcança a linha de
 * cada animal desse protocolo.
 */
function protocolosEm(S, D) {
  const primeira = {};
  vigentesDe(S, 'SANIDADE').forEach((r) => { if (r.protocol_id && (!primeira[r.protocol_id] || r.data_aplicacao < primeira[r.protocol_id])) primeira[r.protocol_id] = r.data_aplicacao; });
  return (S.t.PROTOCOLOS_SANITARIOS || []).map((p) => {
    const ini = [p.created_at ? diaNoFuso(p.created_at) : null, primeira[p.protocol_id] || null].filter(Boolean).sort()[0] || null;
    return ini && ini > D ? null : Object.assign(semCarimbo(p), { inicio_vigencia: ini });
  }).filter(Boolean);
}
function semCarimbo(r) {
  const o = {};
  Object.keys(r).sort().forEach((c) => { if (c !== 'created_at' && c !== 'updated_at') o[c] = r[c]; });
  return o;
}
/**
 * Os cadastros e parâmetros que o grupo lê como estão hoje (CADASTROS_TEMPO). `semAtivoCat`: as categorias sem a marca de
 * ativa (a desativação de uma categoria muda a classificação automática, regra de hoje, mas não a reclassificação manual
 * daquela data: 02, política `escrita`).
 */
function digitalCadastros(S, grupo, D, semAtivoCat) {
  return lembrarTempo(S, 'C|' + grupo + '|' + D + (semAtivoCat ? '|sa' : ''), () => (CADASTROS_TEMPO[grupo] || []).map((p) => {
    if (Array.isArray(p)) return p.map((c) => c + '=' + norm(S.config.get(c))).join(',');
    if (p === 'cat') return JSON.stringify(S.t.CATEGORIAS.map((c) => (semAtivoCat ? sem(semCarimbo(c), ['ativo']) : semCarimbo(c))));
    if (p === 'pasto') return JSON.stringify([S.t.PASTOS.map(semCarimbo), S.t.PROPRIEDADES.map((r) => [r.property_id, r.nome]), S.t.PARCEIROS.map((r) => [r.partner_id, r.nome])]);
    if (p === 'prot') return JSON.stringify(protocolosEm(S, D));
    if (p === 'protTodos') return JSON.stringify((S.t.PROTOCOLOS_SANITARIOS || []).map((r) => [r.protocol_id, r.nome]));
    if (p === 'prod') return JSON.stringify((S.t.PRODUTOS || []).map((r) => [r.product_id, r.nome]));
    if (p === 'contas') return JSON.stringify(S.t.PLANO_CONTAS.map((r) => [r.conta_id, r.codigo, r.nome, r.classe_custo_animal, r.natureza, r.tipo]));
    if (p === 'est') return JSON.stringify((S.t.ESTACOES_MONTA || []).map(semCarimbo));
    if (p === 'listas') return JSON.stringify(S.t.LISTAS.map((r) => [r.lista_id, r.codigo, r.rotulo, r.ativo]));
    // Fase 4, E4.6: as linhas de TABELA_PRECOS que podem valer em D (início até D; a ordem de gravação desempata).
    if (p === 'precos') return JSON.stringify((S.t.TABELA_PRECOS || []).filter((r) => r.vigencia_inicio && r.vigencia_inicio <= D));
    // O saldo inicial informado é a observação do dia dela: só existe em D a partir da véspera da data (o começo do dia).
    if (p === 'saldo') { const dd = S.config.get('caixa_saldo_inicial_data'); return dd && somaDias(dd, -1) <= D ? norm(S.config.get('caixa_saldo_inicial')) + '@' + dd : '-'; }
    throw new Error('cadastro desconhecido no oráculo do tempo: ' + p);
  }).join('#'));
}
/**
 * A impressão digital de uma unidade da bateria: os fatos (do rebanho ou do animal) até a data dela e os cadastros do grupo.
 * Na ficha, também a data de referência dela (a do animal hoje: a volta ao rebanho muda a ficha para a de hoje, por desenho).
 */
/**
 * Fase 4, E4.3: os rateios (eventos RATEIO que valem, com data até D) dos lançamentos em que o animal tem alocação. O RATEIO não
 * tem linha de animal, mas muda o custo dele (o custo de cada aplicação na ficha): entra na impressão da ficha.
 */
function digitalRateiosDoAnimal(S, id, D) {
  return lembrarTempo(S, 'R|' + id + '|' + D, () => {
    const fins = new Set(S.t.ALOCACOES_FINANCEIRAS.filter((a) => a.animal_id === id).map((a) => a.financial_id));
    const evs = new Set();
    S.t.RATEIOS.forEach((r) => {
      const e = S.ev.get(r.event_id);
      if (!e || e.event_type !== 'RATEIO' || !S.vig.get(e.event_id) || !fins.has(r.financial_id) || !(e.event_date <= D || ehRetro(e))) return;
      evs.add(e.event_id);
    });
    return Array.from(evs).sort().join(',');
  });
}
function digitalUnidade(S, u, semAtivoCat) {
  const ref = u.grupo === 'ficha' ? '#' + ((S.animais.get(u.animal) || {}).situacao_cadastral || '') + '@' + ((S.animais.get(u.animal) || {}).data_saida || '') + '#' + digitalRateiosDoAnimal(S, u.animal, u.D)
    // Fase 4, E4.4: o custo de um animal também muda com o RATEIO (sem linha de animal) dos lançamentos em que ele tem alocação.
    : u.animal && GRUPOS_DO_CUSTO.has(u.grupo) ? '#' + digitalRateiosDoAnimal(S, u.animal, u.D) : '';
  const pag = GRUPOS_DO_CAIXA.has(u.grupo) ? '#' + digitalPagamentos(S, u.D) : '';
  return (u.animal ? digitalAnimal(S, u.animal, u.D) : digitalFatos(S, u.D)) + '#' + digitalCadastros(S, u.grupo, u.D, semAtivoCat) + ref + pag;
}
/** Os grupos que leem os pagamentos e as divisões de parcela (Fase 4, E4.2). */
const GRUPOS_DO_CAIXA = new Set(['conc', 'lanc', 'fluxo', 'tit', 'res', 'resD', 'dash', 'rel3:fluxo_financeiro']);
/** Os grupos do custo por animal (Fase 4, E4.4): a impressão do animal leva os rateios dos lançamentos dele. */
const GRUPOS_DO_CUSTO = new Set(['custo', 'custoA']);
/**
 * Os fatos do caixa até D (Fase 4, E4.2; CONTRATOS, seção 56): cada pagamento com data até D (a data, o valor pago, os juros, o
 * desconto e a forma) e cada divisão de parcela com o dia até D (o primeiro pagamento das que nasceram dela, ou o dia do
 * registro no fuso da fazenda). A baixa e a divisão não são eventos: sem elas, a impressão dos fatos não mudaria.
 */
function digitalPagamentos(S, D) {
  return lembrarTempo(S, 'P|' + D, () => {
    const filhas = new Map();
    S.t.PARCELAS.forEach((p) => { if (p.parcela_origem_id) (filhas.get(p.parcela_origem_id) || filhas.set(p.parcela_origem_id, []).get(p.parcela_origem_id)).push(p); });
    const out = [];
    S.t.PARCELAS.forEach((p) => {
      if (p.status === 'LIQUIDADA' && p.data_pagamento && p.data_pagamento <= D) out.push(p.parcela_id + ':P:' + [p.data_pagamento, p.valor_pago, p.juros_multa || 0, p.desconto || 0, p.forma_pagamento || ''].join('/'));
      const f = filhas.get(p.parcela_id);
      const d = f && diaDaDivisaoModelo(S, p, f);
      if (d && d <= D) out.push(p.parcela_id + ':D:' + f.map((q) => q.parcela_id + '/' + q.valor + '/' + q.data_vencimento).sort().join(','));
    });
    return out.sort().join('|');
  });
}
const escolher = (o, campos) => { const x = {}; campos.forEach((c) => { x[c] = o && o[c] !== undefined ? o[c] : null; }); return x; };
const sem = (o, campos) => { if (!o || typeof o !== 'object') return o; const x = Object.assign({}, o); campos.forEach((c) => { delete x[c]; }); return x; };
/** Os campos da lista de lançamentos que são de hoje por desenho (o pagamento, o aberto, o vencido; quem cancelou). */
const LANCAMENTO_DE_HOJE = ['status_pagamento', 'data_pagamento', 'em_aberto', 'vencido', 'proximo_vencimento', 'cancelado_por_event_id', 'parcelas'];
/**
 * As consultas numa data D, em unidades {grupo, chave, animal, D, valor}. T: {D, animais, amostra, pastos, estacoes,
 * categoria, fichas}. opcoes: {semData: o caminho padrão (sem a data: hoje), grupos: Set (só estes grupos)}.
 */
function bateriaTempo(sis, T, opcoes) {
  const o = opcoes || {};
  const D = T.D;
  const quer = (g) => !o.grupos || o.grupos.has(g);
  const dd = (campo, x) => (o.semData ? x : Object.assign({ [campo]: D }, x));
  const out = [];
  const internos = [];
  const add = (grupo, chave, valor, animal, Dx) => out.push({ grupo, chave, animal: animal || null, D: Dx || D, valor: valor === undefined ? null : valor });
  const chamar = (rota, dados) => {
    const r = sis.api(rota, dados);
    if (r.ok) return r.data;
    if (r.error && r.error.code === 'INTERNAL') internos.push(rota + ' ' + JSON.stringify(dados) + ': ' + r.error.message);
    return { recusa: r.error.code, detalhes: (r.error.details || []).map((x) => x.codigo) };
  };
  const porAnimal = (grupo, prefixo, itens, ids) => {
    const m = new Map();
    (itens || []).forEach((x) => { (m.get(x.animal_id) || m.set(x.animal_id, []).get(x.animal_id)).push(x); });
    (ids || T.animais).forEach((id) => add(grupo, prefixo + '|' + id, m.has(id) ? m.get(id) : null, id));
  };
  // 1. A posição do rebanho em D (inteira, com os filtros de sexo, pasto e categoria) e a de cada animal da amostra.
  if (quer('pos')) {
    add('pos', 'pos', chamar('inventario.posicao', dd('data', {})));
    add('pos', 'pos:F', chamar('inventario.posicao', dd('data', { sexo: 'F' })));
    T.pastos.slice(0, 2).forEach((p) => add('pos', 'pos:P:' + p, chamar('inventario.posicao', dd('data', { pasture_id: p }))));
    if (T.categoria) add('pos', 'pos:C', chamar('inventario.posicao', dd('data', { category_id: T.categoria })));
  }
  if (quer('posA')) T.amostra.forEach((id) => add('posA', 'posA|' + id, chamar('inventario.posicao', dd('data', { animal_id: id })), id));
  // 2. Os elegíveis em D (a conferência do curral e do tronco com data passada): no fim do dia, no dia e as fêmeas.
  if (quer('eleg')) {
    ['TRANSFERENCIA', 'PESAGEM', 'NASCIMENTO'].forEach((tipo) => {
      const r = chamar('inventario.elegiveis', dd('data', { tipo }));
      const itens = r && Array.isArray(r.itens) ? r.itens.map((x) => sem(x, ['brinco_hoje'])) : null;
      add('eleg', 'eleg:' + tipo, r && r.recusa ? r : sem(r, ['itens']));
      porAnimal('eleg', 'eleg:' + tipo, itens);
    });
  }
  // 3. Os pastos em D: todos os cartões (com os inativos), a lista padrão e o painel de cada pasto com os animais e os dias de
  // permanência dos 60 dias até D.
  if (quer('pasto') || quer('pastos')) {
    const todos = chamar('pasto.listar', dd('data', { incluir_inativos: true }));
    if (Array.isArray(todos)) todos.forEach((c) => add('pasto', 'pasto:' + c.pasture_id, c));
    else add('pasto', 'pasto:*', todos);
    const ativos = chamar('pasto.listar', dd('data', {}));
    add('pastos', 'pastos', Array.isArray(ativos) ? ativos.map((c) => [c.pasture_id, c.status, c.cabecas]) : ativos);
    out.estrutura = { todos, ativos };
  }
  if (quer('painel') || quer('perm')) {
    T.pastos.forEach((p) => {
      const r = chamar('pasto.painel', Object.assign(dd('data', { pasture_id: p }), { periodo_inicio: somaDias(D, -60), periodo_fim: D }));
      if (!r || r.recusa) { add('painel', 'painel:' + p, r); return; }
      add('painel', 'painel:' + p, sem(r, ['animais', 'permanencia']));
      porAnimal('painel', 'painel:' + p, r.animais);
      const perm = r.permanencia || {};
      add('perm', 'perm:' + p, sem(perm, ['itens']));
      porAnimal('perm', 'perm:' + p, perm.itens);
    });
  }
  // 4. A agenda sanitária em D: o resumo, a cobertura dos protocolos e os custos do período; as pendências e a carência de cada animal.
  if (quer('agenda')) {
    const r = chamar('sanidade.agenda', dd('data', {}));
    add('agenda', 'agenda', r && r.recusa ? r : sem(r, ['pendencias', 'carencia']));
    porAnimal('agenda', 'agenda:p', r && r.pendencias);
    porAnimal('agenda', 'agenda:c', r && r.carencia);
  }
  // 5. Os indicadores reprodutivos em D (a estação padrão, cada estação, o ano) e a lista de fêmeas (também a de uma estação).
  if (quer('ind')) {
    add('ind', 'ind', chamar('reproducao.indicadores', dd('data', {})));
    T.estacoes.forEach((e) => add('ind', 'ind:' + e, chamar('reproducao.indicadores', dd('data', { estacao_id: e }))));
    add('ind', 'ind:ano', chamar('reproducao.indicadores', dd('data', { ano: D.slice(0, 4) })));
  }
  if (quer('mat')) {
    const r = chamar('reproducao.matrizes', dd('data', {}));
    add('mat', 'mat', r && r.recusa ? r : sem(r, ['itens']));
    porAnimal('mat', 'mat', r && r.itens);
  }
  if (quer('matE') && T.estacoes.length) {
    const r = chamar('reproducao.matrizes', dd('data', { estacao_id: T.estacoes[0] }));
    porAnimal('matE', 'matE', r && r.itens ? r.itens.map((x) => ({ animal_id: x.animal_id })) : null);
  }
  // 6. O desempenho até D (desde o marco zero e nos 120 dias até D): os grupos e a linha de cada animal.
  if (quer('desemp')) {
    const variantes = [['desemp', {}], ['desemp120', { de: somaDias(D, -120) }]];
    // Com os filtros de pasto e de categoria (o pasto e a categoria na data de cada pesagem e no fim do período).
    if (T.pastos.length) variantes.push(['desempP', { pasture_id: T.pastos[0] }]);
    if (T.categoria) variantes.push(['desempC', { category_id: T.categoria }]);
    variantes.forEach(([nome, x]) => {
      const r = chamar('peso.desempenho', dd('ate', x));
      add('desemp', nome, r && r.recusa ? r : sem(r, ['animais', 'curvas']));
      porAnimal('desemp', nome, r && r.animais);
    });
  }
  // 7. O painel com o período terminando em D (Fase 5, E5.1; CONTRATOS, seção 73: os 16 itens e as 9 séries), inteiro, com o
  // filtro de pasto, de sexo e de categoria (o tratamento A do financeiro: as alocações que valiam em D) e desde o marco zero.
  if (quer('dash')) {
    const variantes = [['dash', {}], ['dashF', { sexo: 'F' }], ['dashMZ', { data_inicio: D0 }]];
    if (T.pastos.length) variantes.push(['dashP', { pasture_id: T.pastos[0] }]);
    if (T.categoria) variantes.push(['dashC', { category_id: T.categoria }]);
    // Fuzz das Fases 1 a 5, passada 1 (CONTRATOS, seção 80): também com a propriedade (Pr no lançamento e no pasto) e com o sexo e
    // um pasto juntos (o tratamento A com os dois).
    if (T.propriedade) variantes.push(['dashPr', { property_id: T.propriedade }]);
    if (T.pastos.length) variantes.push(['dashMP', { sexo: 'M', pasture_id: T.pastos[1] || T.pastos[0] }]);
    variantes.forEach(([nome, x]) => {
      const r = chamar('dashboard.obter', dd('data_fim', x));
      add('dash', nome, r && r.recusa ? r : sem(r, ['geradoEm']));
    });
  }
  // 8. Os lançamentos até D (com a situação de cada um).
  if (quer('eventos')) add('eventos', 'eventos', chamar('evento.listar', dd('ate', { por_pagina: 500 })));
  // 10. O financeiro em D (Fase 4, etapa BASE; CONTRATOS, seção 55): a conciliação das três visões até D (os termos de cada fim
  // de mês e do período) e a lista dos lançamentos com competência até D (os que valem e os cancelados). Na lista, a situação do
  // pagamento, o valor em aberto, o vencido e o próximo vencimento são os de hoje, por desenho; o lançamento que cancelou também.
  if (quer('conc')) add('conc', 'conc', chamar('financeiro.conciliacao', dd('ate', {})));
  if (quer('lanc')) {
    const r = chamar('financeiro.lancamentos', dd('ate', { situacao: 'TODOS', por_pagina: 500 }));
    add('lanc', 'lanc', r && r.recusa ? r : Object.assign(sem(r, ['itens']), { itens: (r.itens || []).map((x) => sem(x, LANCAMENTO_DE_HOJE)) }));
  }
  // 11. O caixa em D (Fase 4, E4.2; CONTRATOS, seção 56): o fluxo de caixa por mês e por semana, e os títulos em aberto e os
  // pagos em D. Nos títulos, o que dá para fazer e a marca de hoje (`acoes`, `hoje`) são de hoje, por desenho.
  if (quer('fluxo')) ['MES', 'SEMANA'].forEach((ag) => add('fluxo', 'fluxo:' + ag, chamar('financeiro.fluxoCaixa', dd('data', { agrupar: ag }))));
  if (quer('tit')) {
    ['ABERTOS', 'PAGOS'].forEach((sit) => {
      const r = chamar('financeiro.titulos', dd('data', { situacao: sit }));
      // No b4 da correção (`semIds`; revisão da Fase 4, rodada 1, achado 1), sem os identificadores, que a correção sem mudança regrava (as
      // parcelas e os lançamentos novos), com os itens em ordem canônica; o número da parcela fica (a cadeia do título dividido é
      // refeita no substituto com o número de cada uma).
      const canon = (x) => JSON.stringify(x);
      const itens = (r && r.itens || []).map((x) => sem(x, o.semIds ? ['acoes', 'parcela_id', 'financial_id', 'event_id'] : ['acoes']));
      if (o.semIds) itens.sort((x, y) => (canon(x) < canon(y) ? -1 : canon(x) > canon(y) ? 1 : 0));
      add('tit', 'tit:' + sit, r && r.recusa ? r : Object.assign(sem(r, ['hoje', 'itens']), { itens }));
    });
  }
  // 12. O resultado e os custos em D (Fase 4, E4.4 e E4.5; CONTRATOS, seção 58): o demonstrativo do ano de D até D (com o detalhe
  // de cada conta e dos animais do custo de aquisição), o custo por animal em D (a lista e as linhas de cada animal, uma por
  // passagem), o custo de cada animal da amostra (as alocações, com o critério) e o custo por pasto nos 90 dias até D.
  if (quer('res')) add('res', 'res', chamar('financeiro.resultado', dd('ate', { de: D.slice(0, 4) + '-01-01' })));
  // Com o detalhe (os lançamentos de cada conta, pelo identificador: a correção sem mudança grava lançamentos novos, e por isso o
  // detalhe fica fora do b4 da correção).
  if (quer('resD')) add('resD', 'resD', chamar('financeiro.resultado', dd('ate', { de: D.slice(0, 4) + '-01-01', detalhe: true })));
  if (quer('custo')) {
    const r = chamar('financeiro.custosAnimal', dd('data', {}));
    add('custo', 'custo', r && r.recusa ? r : sem(r, ['itens']));
    porAnimal('custo', 'custo', r && r.itens);
  }
  if (quer('custoA')) T.amostra.forEach((id) => add('custoA', 'custoA|' + id, chamar('financeiro.custosAnimal', dd('data', { animal_id: id })), id));
  if (quer('custoP')) add('custoP', 'custoP', chamar('financeiro.custosAnimal', dd('data', { visao: 'PASTOS', de: somaDias(D, -90) })));
  // 13. O patrimônio em D (Fase 4, E4.6; CONTRATOS, seção 60): o estimado com a cobertura, por categoria e por pasto, o custo e o
  // negociado ao lado e a série dos 3 meses até D; o valor de cada animal. A tabela de preços (com os nomes de hoje) e o estado do
  // valor de abertura são de hoje, por desenho.
  if (quer('pat')) {
    const r = chamar('financeiro.patrimonio', dd('data', { serie_meses: 3, animais: true }));
    add('pat', 'pat', r && r.recusa ? r : sem(r, ['animais', 'precos', 'abertura']));
    porAnimal('pat', 'pat', r && r.animais);
  }
  // 13. Fase 4, E4.7 (CONTRATOS, seção 59): os alertas financeiros e a tela do fechamento são consultas de hoje (como o
  // alerta.listar): ficam fora da viagem no tempo e só entram quando pedidas (o b4 da correção: a correção sem mudança não muda
  // nenhum alerta nem número de mês). Sem os identificadores, que a correção regrava (as parcelas e os lançamentos novos).
  if (o.grupos && quer('alert')) {
    const r = chamar('alerta.listar', {});
    // O número da parcela também fica fora: a correção sem mudança grava os mesmos títulos (o vencimento, o valor, a situação),
    // numerados de novo no substituto (a parcela que restou de uma baixa em parte ganha o número seguinte); e a ordem dos itens
    // empatados (o mesmo vencimento e lançamento) é a dos identificadores — os itens vão em ordem canônica.
    const canon = (x) => JSON.stringify(x);
    add('alert', 'alert', r && r.recusa ? r : (r.alertas || []).filter((a) => a.grupo === 'FINANCEIRO').map((a) => Object.assign(sem(a, ['ids', 'itens']), { itens: (a.itens || []).map((x) => sem(x, ['parcela_id', 'financial_id', 'event_id', 'rateio_id', 'parcela_num', 'parcelas_do_lancamento'])).sort((x, y) => (canon(x) < canon(y) ? -1 : canon(x) > canon(y) ? 1 : 0)) })));
  }
  if (o.grupos && quer('per')) {
    const r = chamar('financeiro.periodos', {});
    add('per', 'per', r && r.recusa ? r : sem(r, ['historico']));
  }
  // 14. Fase 5, base (CONTRATOS, seção 71): os relatórios do catálogo em D — os totais e o resto da resposta (sem a hora da
  // leitura, a versão dos dados e a legenda dos motivos, que depende dos nomes) e a linha de cada animal (o Inventário atual, com
  // o filtro de sexo e o de um pasto: as linhas e os totais do recorte). Todas as páginas, no tamanho máximo.
  if (quer('rel')) {
    const inteiro = (filtros) => {
      const pags = [];
      for (let p = 1; !pags.length || p <= pags[0].n_paginas; p++) {
        const r = chamar('relatorio.obter', { id: 'inventario', filtros, pagina: p, tamanho: 1000 });
        if (!r || r.recusa) return r;
        pags.push(r);
      }
      return Object.assign({}, pags[0], { linhas: pags.flatMap((x) => x.linhas) });
    };
    [['rel', {}], ['rel:F', { sexo: 'F' }], ['rel:P', T.pastos.length ? { pasture_id: T.pastos[0] } : null],
      ['rel:Pr', T.propriedade ? { property_id: T.propriedade } : null], ['rel:C', T.categoria ? { category_id: T.categoria } : null]].forEach(([chave, f]) => {
      if (!f) return;
      const r = inteiro(dd('data', f));
      add('rel', chave, !r || r.recusa ? r : sem(r, ['linhas', 'geradoEm', 'gerado_em_local', 'dataVersion', 'motivos']));
      if (chave === 'rel') porAnimal('rel', 'rel', r && !r.recusa ? r.linhas.map((l) => ({ animal_id: l.chave, valores: l.valores, motivos: l.motivos })) : null);
    });
  }
  // 15. Fase 5, relatórios 2 a 9 (CONTRATOS, seção 72): os relatórios com data em D (o Inventário por pasto em D; os de período
  // terminando em D), inteiros, sem a hora da leitura e sem a chave e o grupo das linhas (o lançamento e a pesagem que a correção
  // sem mudança troca): os valores, os motivos, os totais, os subtotais e os avisos.
  if (quer('rel2')) {
    [['pastos', 'data'], ['movimentacoes', 'data_fim'], ['nascimentos', 'data_fim'], ['compras', 'data_fim'], ['vendas', 'data_fim'], ['pesagens', 'data_fim'], ['desempenho', 'data_fim']].forEach(([id, campo]) => {
      // Fuzz das Fases 1 a 5, passada 1 (CONTRATOS, seção 80): cada um também com um filtro que ele aceita (FILTRO_TEMPO_RELATORIO).
      [['rel2:' + id, {}], ['rel2:' + id + ':f', filtroTempoRelatorio(id, T)]].forEach(([chave, filtro]) => {
        if (!filtro) return;
        const pags = [];
        let recusa = null;
        for (let p = 1; !recusa && (!pags.length || p <= pags[0].n_paginas); p++) {
          const r = chamar('relatorio.obter', { id, filtros: dd(campo, filtro), pagina: p, tamanho: 1000 });
          if (!r || r.recusa) recusa = r; else pags.push(r);
        }
        if (recusa) { add('rel2', chave, recusa); return; }
        const linhas = pags.flatMap((x) => x.linhas).map((l) => ({ valores: l.valores, motivos: l.motivos }));
        add('rel2', chave, Object.assign(sem(pags[0], ['linhas', 'geradoEm', 'gerado_em_local', 'dataVersion', 'motivos']), { linhas }));
      });
    });
  }
  // 16. Fase 5, relatórios 10 a 17 (CONTRATOS, seção 75): os de período terminando em D e o patrimônio em D, inteiros, sem a hora
  // da leitura e sem a chave das linhas (o lançamento e o evento que a correção sem mudança troca), cada um no grupo dele.
  RELATORIOS_10A17_TEMPO.forEach(([id, campo]) => {
    const g = 'rel3:' + id;
    if (!quer(g)) return;
    [[g, {}], [g + ':f', filtroTempoRelatorio(id, T)]].forEach(([chave, filtro]) => {
      if (!filtro) return;
      const pags = [];
      let recusa = null;
      for (let p = 1; !recusa && (!pags.length || p <= pags[0].n_paginas); p++) {
        const r = chamar('relatorio.obter', { id, filtros: dd(campo, filtro), pagina: p, tamanho: 1000 });
        if (!r || r.recusa) recusa = r; else pags.push(r);
      }
      if (recusa) { add(g, chave, recusa); return; }
      const linhas = pags.flatMap((x) => x.linhas).map((l) => ({ valores: l.valores, motivos: l.motivos, grupo: l.grupo === undefined ? null : l.grupo }));
      add(g, chave, Object.assign(sem(pags[0], ['linhas', 'geradoEm', 'gerado_em_local', 'dataVersion', 'motivos']), { linhas }));
    });
  });
  // 9. A ficha de quem saiu do rebanho: os cálculos dela são da data da saída (as listas de hoje ficam fora: as crias, os
  // eventos, a genealogia, os anexos, o financeiro, o touro dos registros das fêmeas).
  if (quer('ficha')) {
    Object.keys(T.fichas).forEach((id) => {
      const f = chamar('animal.ficha', { animal_id: id });
      const v = !f || f.recusa ? f : {
        geral: escolher(f.geral, ['brinco', 'idade_meses', 'categoria', 'data_referencia', 'sem_categoria', 'situacao_cadastral', 'data_saida', 'peso_atual', 'data_ultima_pesagem', 'situacao_reprodutiva', 'cria_ao_pe', 'marcado_descarte', 'castrado', 'reprodutor', 'partos_previos', 'peso_vigente', 'data_entrada', 'origem', 'sexo', 'data_nascimento']),
        pastos: f.pastos, peso: f.peso,
        sanitario: escolher(f.sanitario, ['itens', 'carencia', 'proximas', 'custo_total']),
        reprodutivo: Object.assign(sem(f.reprodutivo, ['bezerros', 'como_touro']), { partos: ((f.reprodutivo || {}).partos || []).map((p) => sem(p, ['crias'])) }),
      };
      add('ficha', 'ficha|' + id, v, id, T.fichas[id]);
    });
  }
  out.internos = internos;
  return out;
}
/** O primeiro caminho em que dois valores (JSON) diferem: {caminho, antes, depois} ou null. */
function primeiraDiferenca(a, b, caminho) {
  if (JSON.stringify(a) === JSON.stringify(b)) return null;
  if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) {
    const ks = Array.from(new Set(Object.keys(a).concat(Object.keys(b))));
    for (const key of ks) { const d = primeiraDiferenca(a[key], b[key], caminho + '.' + key); if (d) return d; }
  }
  return { caminho, antes: a, depois: b };
}
const curto = (v) => { const s = JSON.stringify(v); return s === undefined ? 'undefined' : s.length > 260 ? s.slice(0, 260) + '…' : s; };
/** As unidades de duas baterias do mesmo estado (com o relógio adiantado, sem a data) têm de ser iguais. */
function mesmaBateria(rotulo, T, base, outra) {
  const out = [];
  const m = new Map(outra.map((u) => [u.chave, u]));
  base.forEach((u) => {
    const x = m.get(u.chave);
    const d = primeiraDiferenca(u.valor, x ? x.valor : undefined, u.chave);
    if (d && out.length < 3) out.push(falha('TEMPO:' + rotulo + ':' + u.grupo, rotulo === 'RELOGIO' ? 'a consulta em ' + T.D + ' mudou com o relógio adiantado ' + T.avanco + ' dia(s) (a data de hoje entrou na resposta): ' + d.caminho + ' ' + curto(d.antes) + ' → ' + curto(d.depois) : 'em ' + T.D + ' (hoje), a consulta sem a data respondeu diferente da consulta com a data: ' + d.caminho + ' ' + curto(d.antes) + ' (com a data) → ' + curto(d.depois) + ' (sem a data)'));
  });
  return out;
}
/** A lista de pastos em D traz todo pasto que tinha animal em D, ativo ou não (02, política `escrita`: o histórico continua). */
function estruturaTempo(T, bat) {
  const e = bat.estrutura;
  if (!e || !Array.isArray(e.todos) || !Array.isArray(e.ativos)) return [];
  const lista = new Set(e.ativos.map((c) => c.pasture_id));
  return e.todos.filter((c) => c.cabecas > 0 && !lista.has(c.pasture_id)).slice(0, 1).map((c) => falha('TEMPO:PASTO_SUMIU', 'em ' + T.D + ', o ' + c.nome + ' (' + c.status + ') tinha ' + c.cabecas + ' cabeça(s), mas não aparece na lista de pastos dessa data'));
}
/**
 * A ficha (a visão de hoje, com os cálculos na data de referência) e as consultas numa data dizem o mesmo do animal: em
 * D = hoje, a do animal no rebanho (categoria, idade, peso vigente, situação, cria ao pé e aptidão, carência) = a posição, a
 * lista de fêmeas e a agenda de hoje; a do animal que saiu, o brinco e a categoria do dia da saída = os elegíveis daquele dia.
 */
function cruzarFicha(sis, T, bat) {
  const out = [];
  const de = new Map(bat.map((u) => [u.chave, u.valor]));
  const ruim = (id, oque, ficha, data) => { if (out.length < 2) out.push(falha('TEMPO:FICHA_X_DATA', 'ficha de ' + id + ' × consulta em ' + T.D + ': ' + oque + ' na ficha ' + curto(ficha) + ', na consulta numa data ' + curto(data))); };
  if (T.D === HOJE) {
    T.amostra.forEach((id) => {
      const p = de.get('posA|' + id);
      if (!p || p.recusa || !p.presente) return;
      const f = sis.api('animal.ficha', { animal_id: id });
      if (!f.ok) return;
      const g = f.data.geral || {};
      contar('viagem no tempo: ficha de hoje × consultas da data');
      if (((g.categoria || {}).category_id || null) !== ((p.categoria || {}).category_id || null)) ruim(id, 'a categoria', g.categoria, p.categoria);
      if ((g.idade_meses === undefined ? null : g.idade_meses) !== p.idade_meses) ruim(id, 'a idade', g.idade_meses, p.idade_meses);
      if (JSON.stringify(g.peso_vigente) !== JSON.stringify(p.peso)) ruim(id, 'o peso vigente', g.peso_vigente, p.peso);
      const m = (de.get('mat|' + id) || [])[0];
      const rp = f.data.reprodutivo || {};
      if (m && (m.cria_ao_pe !== (rp.cria_ao_pe === true) || m.situacao_reprodutiva !== rp.situacao_reprodutiva || m.apta !== rp.apta)) ruim(id, 'a situação, a cria ao pé ou a aptidão', escolher(rp, ['situacao_reprodutiva', 'cria_ao_pe', 'apta']), escolher(m, ['situacao_reprodutiva', 'cria_ao_pe', 'apta']));
      const c = (de.get('agenda:c|' + id) || [])[0];
      const cf = (f.data.sanitario || {}).carencia;
      if (((c && c.fim) || null) !== ((cf && cf.fim) || null)) ruim(id, 'o fim da carência', cf, c);
    });
  }
  Object.keys(T.fichas).forEach((id) => {
    const f = de.get('ficha|' + id);
    if (!f || f.recusa) return;
    const e = sis.api('inventario.elegiveis', { tipo: 'PESAGEM', data: T.fichas[id] });
    if (!e.ok || !Array.isArray(e.data.itens)) return;
    const x = e.data.itens.find((i) => i.animal_id === id);
    if (!x) return;
    contar('viagem no tempo: ficha de quem saiu × elegíveis do dia da saída');
    if ((f.geral.brinco || null) !== (x.brinco || null)) ruim(id, 'o brinco no dia da saída (' + T.fichas[id] + ')', f.geral.brinco, x.brinco);
    if (((f.geral.categoria || {}).nome || null) !== (x.categoria || null)) ruim(id, 'a categoria no dia da saída (' + T.fichas[id] + ')', f.geral.categoria, x.categoria);
  });
  return out;
}
/** O retrato em D depois do passo k: a bateria, a impressão de cada unidade, o relógio adiantado e o caminho padrão. */
function retratoTempo(sis, S, k, pedido) {
  const D = pedido.D;
  const vivos = Array.from(S.animais.values()).filter((a) => a.situacao_cadastral !== 'EXTERNO').sort((a, b) => cmp(a.codigo_interno || '', b.codigo_interno || ''));
  const nEv = (id) => (indiceTempo(S).evsPor.get(id) || []).length;
  const T = {
    D, k0: k, avanco: pedido.avanco,
    animais: vivos.map((a) => a.animal_id),
    amostra: vivos.slice().sort((a, b) => nEv(b.animal_id) - nEv(a.animal_id) || cmp(a.codigo_interno || '', b.codigo_interno || '')).slice(0, 8).map((a) => a.animal_id),
    pastos: S.t.PASTOS.map((p) => p.pasture_id).sort(),
    estacoes: (S.t.ESTACOES_MONTA || []).map((x) => x.estacao_id).sort().slice(0, 3),
    categoria: (S.t.CATEGORIAS.filter((c) => c.ativo !== false).sort((a, b) => (a.prioridade || 0) - (b.prioridade || 0))[0] || {}).category_id || null,
    propriedade: (S.t.PROPRIEDADES.map((p) => p.property_id).sort()[0]) || null,
    fichas: {},
  };
  vivos.filter((a) => SAIDAS_DO_REBANHO_T.indexOf(a.situacao_cadastral) >= 0 && a.data_saida).slice(0, 4).forEach((a) => { T.fichas[a.animal_id] = a.data_saida; });
  const bat = bateriaTempo(sis, T);
  const out = bat.internos.slice(0, 1).map((x) => falha('TEMPO:INTERNO', x));
  T.base = new Map(bat.map((u) => [u.chave, { grupo: u.grupo, animal: u.animal, D: u.D, fp: digitalUnidade(S, u), fpSemAtivoCat: u.grupo === 'posA' ? digitalUnidade(S, u, true) : null, valor: u.valor }]));
  sis.tempo = T;
  contar('viagem no tempo: retratos');
  // O relógio adiantado: a resposta pedida numa data D não depende de que dia é hoje.
  const agora = sis.gas.clock.now;
  sis.gas.clock.now = agora + pedido.avanco * 86400000;
  let adiantada;
  try { adiantada = bateriaTempo(sis, T); } finally { sis.gas.clock.now = agora; }
  out.push(...mesmaBateria('RELOGIO', T, bat, adiantada));
  contar('viagem no tempo: unidades com o relógio adiantado', bat.length);
  // Em D = hoje, o caminho padrão (sem a data) é o mesmo que o caminho com a data.
  if (D === HOJE) { out.push(...mesmaBateria('PADRAO', T, bat, bateriaTempo(sis, T, { semData: true }))); contar('viagem no tempo: caminho padrão conferido'); }
  out.push(...estruturaTempo(T, bat));
  out.push(...cruzarFicha(sis, T, bat));
  return out;
}
/**
 * A categoria desativada depois de D (só a marca de ativa mudou): a reclassificação manual que valia em D continua valendo
 * nela (02, política `escrita`: o alvo desativado mais tarde continua válido no histórico); a automática segue a regra de
 * hoje (desenho-base 4.3) e fica fora.
 */
function categoriaDesativada(sis, A, S) {
  const antes = new Map(A.t.CATEGORIAS.map((c) => [c.category_id, c]));
  const desativadas = S.t.CATEGORIAS.filter((c) => { const b = antes.get(c.category_id); return b && b.ativo !== false && c.ativo === false; });
  if (!desativadas.length) return [];
  const outras = S.t.CATEGORIAS.some((c) => { const b = antes.get(c.category_id); return !b || JSON.stringify(sem(semCarimbo(b), ['ativo'])) !== JSON.stringify(sem(semCarimbo(c), ['ativo'])); });
  if (outras) return [];
  const T = sis.tempo;
  const out = [];
  const ids = new Set(desativadas.map((c) => c.category_id));
  T.base.forEach((b) => {
    if (b.grupo !== 'posA' || !b.valor || !b.valor.categoria || b.valor.categoria.manual !== true || !ids.has(b.valor.categoria.category_id)) return;
    if (digitalUnidade(S, b, true) !== b.fpSemAtivoCat) return;
    const r = sis.api('inventario.posicao', { data: b.D, animal_id: b.animal });
    contar('viagem no tempo: categoria manual da data depois de desativada');
    const c = r.ok ? r.data.categoria : null;
    if (!c || c.category_id !== b.valor.categoria.category_id || c.manual !== true) out.push(falha('TEMPO:CATEGORIA_DESATIVADA', 'em ' + b.D + ', ' + b.animal + ' estava reclassificado à mão em ' + b.valor.categoria.nome + '; desativada a categoria depois, a posição daquela data diz ' + curto(c)));
  });
  return out;
}
/** O que o passo mudou, em relação a D: fatos depois de D, fatos até D (retroativos) e cadastros. */
function naturezaDoPasso(A, S, D) {
  let depois = 0;
  let ate = 0;
  S.t.EVENTOS.forEach((e) => {
    if ((A.vig.get(e.event_id) || false) === (S.vig.get(e.event_id) || false)) return;
    if (e.event_type === 'ESTORNO') return;
    if (e.event_date <= D || ehRetro(e)) ate++; else depois++;
  });
  return { depois, ate };
}
/** Depois de um passo que gravou: as unidades com a impressão do retrato têm a mesma resposta. */
function compararTempo(sis, A, S, cmd) {
  const T = sis.tempo;
  const comparaveis = [];
  T.base.forEach((b, chave) => { if (digitalUnidade(S, b) === b.fp) comparaveis.push(chave); });
  if (!comparaveis.length) return [];
  const grupos = new Set(comparaveis.map((c) => T.base.get(c).grupo));
  if (grupos.has('pasto')) grupos.add('pastos');
  const bat = bateriaTempo(sis, T, { grupos });
  const m = new Map(bat.map((u) => [u.chave, u]));
  const out = bat.internos.slice(0, 1).map((x) => falha('TEMPO:INTERNO', x));
  const nat = naturezaDoPasso(A, S, T.D);
  let comparadas = 0;
  comparaveis.forEach((chave) => {
    const b = T.base.get(chave);
    const u = m.get(chave);
    if (!u) return;
    comparadas++;
    if (b.grupo === 'rel2') contar('viagem no tempo: relatórios 2 a 9 comparados em D');
    if (b.grupo.indexOf('rel3:') === 0) contar('viagem no tempo: relatórios 10 a 17 comparados em D');
    const d = primeiraDiferenca(b.valor, u.valor, chave);
    if (d && out.length < 3) {
      const porque = nat.ate ? nat.ate + ' fato(s) até ' + b.D + ' noutros animais' : nat.depois ? nat.depois + ' fato(s) depois de ' + b.D : 'só cadastro (' + (cmd.rotulo || cmd.rota) + ')';
      out.push(falha('TEMPO:' + b.grupo, 'a consulta em ' + b.D + ' (retrato do passo ' + T.k0 + ') mudou com ' + (cmd.rotulo || cmd.rota) + ' [' + porque + ']: ' + d.caminho + ' ' + curto(d.antes) + ' → ' + curto(d.depois)));
    }
  });
  contar('viagem no tempo: unidades comparadas', comparadas);
  if (comparadas) {
    if (nat.depois && !nat.ate) contar('viagem no tempo: comparação depois de fato posterior a D');
    if (!nat.depois && !nat.ate) contar('viagem no tempo: comparação depois de cadastro');
    if (nat.ate) contar('viagem no tempo: comparação depois de fato retroativo noutros animais');
    if (/^evento\.(corrigir|estornar)$/.test(cmd.rota) && nat.depois && !nat.ate) contar('viagem no tempo: comparação depois de estorno ou correção posterior a D');
  }
  return out;
}
/**
 * O ponto único (Timeline.retratoEm: o projetor do estado de hoje sobre os fatos até D) em D = hoje é a projeção gravada, em
 * todo campo projetado de todo animal: o retrato de uma data passada e o estado de hoje saem da mesma conta.
 */
function oraculoRetratoDeHoje(sis, S) {
  const { G, gas } = sis;
  const retratos = js(gas.exec(() => G.UnitOfWork.read(G.Api.contexto({ usuario: USUARIO }), {
    rota: 'teste.retratos', reads: G.AnimalService.leituras(), acessoCru: true,
    tratador: (tx) => {
      const f = G.Timeline.fonte(tx);
      const filhos = {};
      const vivos = tx.repo.vigentes('ANIMAIS');
      vivos.forEach((a) => { if (a.mae_id) (filhos[a.mae_id] = filhos[a.mae_id] || []).push(a.animal_id); });
      const out = {};
      vivos.forEach((a) => { if (a.situacao_cadastral !== 'EXTERNO') out[a.animal_id] = G.Timeline.retratoEm(f, a.animal_id, tx.hoje, filhos[a.animal_id] || []); });
      return out;
    },
  }).dados));
  const out = [];
  // O custo de aquisição fica fora do retrato (o da permanência atual, 03a DL-08; as consultas numa data não leem o financeiro).
  const campos = PROJETADOS.filter((c) => c !== 'custo_aquisicao' && c !== 'custo_aquisicao_origem');
  Object.keys(retratos).forEach((id) => {
    const a = S.animais.get(id) || {};
    const r = retratos[id] || {};
    const dif = campos.filter((c) => norm(r[c]) !== norm(a[c]));
    if (dif.length && out.length < 2) out.push(falha('TEMPO:RETRATO_DE_HOJE', a.codigo_interno + ': o retrato de hoje (Timeline.retratoEm) difere da projeção gravada: ' + dif.map((c) => c + ' ' + JSON.stringify(a[c]) + ' (gravada) × ' + JSON.stringify(r[c]) + ' (retrato)').join('; ')));
  });
  contar('viagem no tempo: retratos de hoje conferidos com a projeção', Object.keys(retratos).length);
  return out;
}
// ------------------------------------------------------------------ resolvedor único (conserto pela garantia, etapa 2) ----
/**
 * Os caminhos que acham o animal por um texto numa data pela rota (CONTRATOS, seção 47): o curral (pesagem), o tronco
 * (diagnóstico, só fêmeas) e o seletor de um formulário de movimento. A busca do topo e a da curva são o mesmo pedido sem tipo.
 */
const CAMINHOS_RESOLVER = [['curral', { tipo: 'PESAGEM' }], ['tronco', { tipo: 'REPRODUCAO', sexo: 'F' }], ['seletor', { tipo: 'TRANSFERENCIA' }], ['busca', {}]];
/**
 * Os textos difíceis do rebanho do modelo: todo número de brinco que já foi gravado (o reaproveitado, o trocado, o lançado
 * errado), com e sem o zero à esquerda, o código interno inteiro e o atalho dele, o nome dos animais de referência e um
 * número que nunca existiu. Até 160.
 */
function textosDificeis(S, extra) {
  const t = new Set(extra || []);
  (S.t.IDENTIFICACOES || []).filter((x) => x.tipo === 'BRINCO' && x.codigo).forEach((x) => {
    const c = String(x.codigo);
    t.add(c);
    if (/^\d+$/.test(c)) { t.add('0' + c); t.add(String(Number(c))); }
  });
  Array.from(S.animais.values()).forEach((a) => {
    if (a.codigo_interno) { t.add(a.codigo_interno); t.add(a.codigo_interno.slice(2)); }
    if (a.situacao_cadastral === 'EXTERNO' && a.nome) t.add(a.nome);
  });
  t.add('9999999');
  return Array.from(t).filter(Boolean).slice(0, 160);
}
const CAMPOS_CONFERENCIA = ['brinco', 'brinco_hoje', 'pasture_id', 'categoria', 'ultimo_peso', 'codigo_interno', 'sexo'];
/**
 * O oráculo "todos os caminhos dão o mesmo animal para o mesmo texto e data", numa data D: (1) o curral, o tronco, o seletor e
 * a busca dão a mesma resposta a cada texto (o mesmo animal, ou a mesma recusa com a mesma explicação; RESOLVER:CAMINHOS);
 * (2) a posição da data (inventario.elegiveis, a conferência e o "Pesar este") dá a cada número do dia o mesmo animal que o
 * resolvedor, e o descreve do mesmo jeito (RESOLVER:POSICAO, RESOLVER:CONFERENCIA); (3) o achado pelo número e no rebanho
 * em D está na posição de D com esse número.
 */
function oraculoResolucao(sis, S, D) {
  const out = [];
  const marco = S.marco || D0;
  const datas = Array.from(new Set([D, HOJE]));
  const norm = (x) => { const v = String(x).trim().toUpperCase().replace(/\s+/g, ''); return /^\d+$/.test(v) ? String(Number(v)) : v; };
  datas.forEach((data) => {
    const pos = data >= marco ? sis.api('inventario.elegiveis', { tipo: 'PESAGEM', data }) : null;
    const itens = pos && pos.ok && pos.data.itens ? pos.data.itens : [];
    const textos = textosDificeis(S, itens.map((x) => x.brinco).filter(Boolean));
    const respostas = CAMINHOS_RESOLVER.map(([nome, op]) => [nome, sis.api('animal.resolver', Object.assign({ data, textos }, op))]);
    const ruim = respostas.find(([, r]) => !r.ok);
    if (ruim) { out.push(falha('RESOLVER:ROTA', ruim[0] + ' em ' + data + ': ' + JSON.stringify(ruim[1].error).slice(0, 600))); return; }
    const base = respostas[0][1].data;
    const chave = (x) => JSON.stringify([x.situacao, x.codigo, x.animal_id, x.como, x.candidatos, x.mensagem]);
    textos.forEach((t, i) => {
      const b = base.textos[i];
      respostas.slice(1).forEach(([nome, r]) => {
        const x = r.data.textos[i];
        if (chave(x) !== chave(b) && out.length < 3) out.push(falha('RESOLVER:CAMINHOS', '"' + t + '" em ' + data + ': curral ' + chave(b) + ' × ' + nome + ' ' + chave(x)));
      });
    });
    contar('resolvedor: textos conferidos em todos os caminhos', textos.length);
    const porTexto = new Map(textos.map((t, i) => [t, base.textos[i]]));
    // A posição da data: cada número do dia é do animal que o resolvedor acha, descrito do mesmo jeito.
    itens.forEach((it) => {
      if (it.brinco) {
        const x = porTexto.get(it.brinco);
        if (x && (x.situacao !== 'ACHADO' || x.animal_id !== it.animal_id) && out.length < 3) out.push(falha('RESOLVER:POSICAO', 'em ' + data + ' a posição dá o ' + it.brinco + ' a ' + it.codigo_interno + ', e o resolvedor ' + chave(x)));
        else if (x) contar('resolvedor: números da posição conferidos');
      }
      const e = base.animais[it.animal_id];
      if (!e) return;
      const dif = CAMPOS_CONFERENCIA.filter((c) => JSON.stringify(e[c]) !== JSON.stringify(it[c]));
      if ((dif.length || e.presente !== true) && out.length < 3) out.push(falha('RESOLVER:CONFERENCIA', it.codigo_interno + ' em ' + data + ': o resolvedor descreve ' + JSON.stringify(e) + ', a posição ' + JSON.stringify(it)));
      else contar('resolvedor: animais descritos igual na posição');
    });
    // O achado pelo número e no rebanho em D está na posição de D com esse número.
    if (pos && pos.ok && !pos.data.motivo) {
      const naPos = new Map(itens.map((x) => [x.animal_id, x]));
      textos.forEach((t) => {
        const x = porTexto.get(t);
        if (!x || x.situacao !== 'ACHADO' || (x.como !== 'BRINCO' && x.como !== 'SEM_ZEROS')) return;
        const e = base.animais[x.animal_id];
        if (!e || e.presente !== true) return;
        const it = naPos.get(x.animal_id);
        if ((!it || !it.brinco || norm(it.brinco) !== norm(t)) && out.length < 3) out.push(falha('RESOLVER:POSICAO', '"' + t + '" em ' + data + ' acha ' + x.animal_id + ' no rebanho, e a posição ' + (it ? 'dá a ele o ' + it.brinco : 'não o tem')));
      });
    }
  });
  return out;
}
/**
 * A importação de verdade: cada linha importada de um arquivo de manejo ou de saída foi para o animal que o resolvedor acha
 * pelo mesmo texto na data da linha (RESOLVER:IMPORTACAO). Roda ao concluir a importação.
 */
const IMPORTA_POR_BRINCO = ['PESAGENS', 'SANIDADE', 'REPRODUCAO', 'OCORRENCIAS', 'MORTES', 'TRANSFERENCIAS', 'VENDAS'];
function oraculoResolucaoImportacao(sis, S, i, erro) {
  if (IMPORTA_POR_BRINCO.indexOf(i.tipo) < 0) return;
  const linhas = (S.t.IMPORTACAO_LINHAS || []).filter((l) => l.import_id === i.import_id && l.status === 'IMPORTADA');
  const animalDe = (l) => {
    const id = l.entity_id_gerado;
    const x = (S.t.PESAGENS || []).find((y) => y.weight_id === id) || (S.t.SANIDADE || []).find((y) => y.health_id === id)
      || (S.t.REPRODUCAO || []).find((y) => y.reproduction_id === id) || S.t.EVENTO_ANIMAIS.find((y) => y.event_animal_id === id);
    return x ? x.animal_id : null;
  };
  const porData = new Map();
  linhas.forEach((l) => {
    const v = l.dados_originais_json || {};
    const data = deBr(v.data);
    const a = animalDe(l);
    if (!v.brinco || v.codigo || !data || !a) return;
    if (!porData.has(data)) porData.set(data, []);
    porData.get(data).push({ l, texto: String(v.brinco), a });
  });
  porData.forEach((ls, data) => {
    const r = sis.api('animal.resolver', { data, textos: ls.map((x) => x.texto) });
    if (!r.ok) { erro('o resolvedor recusou a data ' + data + ': ' + JSON.stringify(r.error).slice(0, 300)); return; }
    ls.forEach((x, k) => {
      const y = r.data.textos[k];
      if (y.situacao !== 'ACHADO' || y.animal_id !== x.a) erro('RESOLVER:IMPORTACAO linha ' + x.l.linha_num + ': o ' + x.texto + ' de ' + data + ' foi para ' + x.a + ', e o resolvedor ' + JSON.stringify([y.situacao, y.codigo, y.animal_id, y.mensagem]));
      else contar('resolvedor: linhas importadas no animal do resolvedor');
    });
  });
}
/** O oráculo inteiro, depois de um passo: compara o retrato em curso (se o passo gravou) e tira o retrato pedido. */
function oraculoTempo(sis, cmd, A, S, k, gravou) {
  const out = [];
  if (gravou) out.push(...oraculoRetratoDeHoje(sis, S));
  if (sis.tempo && gravou) out.push(...compararTempo(sis, A, S, cmd));
  if (sis.tempo && gravou && cmd.rota === 'categoria.salvar') out.push(...categoriaDesativada(sis, A, S));
  if (cmd.tempo) out.push(...retratoTempo(sis, S, k, cmd.tempo));
  // Conserto pela garantia, etapa 2 (CONTRATOS, seção 47): no mesmo passo sorteado, o resolvedor único em D e hoje.
  if (cmd.tempo) out.push(...oraculoResolucao(sis, S, cmd.tempo.D));
  return out;
}
/** O retrato pedido no passo k (gerador à parte: as sequências das sementes não mudam), ou null. */
function escolherTempo(sis, S, rt, k) {
  const x = rt();
  if (k < 2 || (sis.tempo ? x > 0.07 : x > 0.5)) return null;
  const marco = S.marco || D0;
  const datas = S.t.EVENTOS.filter((e) => S.vig.get(e.event_id) && e.event_type !== 'ESTORNO' && e.event_date >= marco && e.event_date <= HOJE).map((e) => e.event_date);
  const y = rt();
  let D;
  if (y < 0.45 && datas.length) D = somaDias(sorteio(rt, datas), sorteio(rt, [0, 0, -1, 1]));
  else if (y < 0.8) D = somaDias(marco, Math.floor(rt() * (diasEntre(marco, HOJE) + 1)));
  else if (y < 0.92) D = HOJE;
  else if (y < 0.96) D = marco;
  else D = somaDias(marco, -1 - Math.floor(rt() * 60));
  return { D: D > HOJE ? HOJE : D, avanco: sorteio(rt, [1, 31, 200, 400]) };
}

// ------------------------------------------------------------------ correção e fato congelado ----
/**
 * Oráculo da correção (conserto da Fase 3 pela garantia: a correção e o fato congelado; CONTRATOS, seção 50). Num passo
 * sorteado por um gerador à parte (`cmd.correcao`, gravado na sequência para a repetição e o encolhimento: as sequências das
 * sementes não mudam), sobre o estado do passo e voltando a ele no fim (gas.estado: o ensaio não deixa rastro), o oráculo
 * muda cadastros como o dono faria (o produto, o protocolo, os parâmetros, a política de avisos, o período fechado, a
 * categoria, o pasto, o parceiro, o item de lista, a estação e a propriedade) e então corrige eventos vigentes sorteados de
 * todos os tipos:
 *  (b1) SEM MUDANÇA (a entrada do próprio lançamento: a do gerador ou a remontada pelas linhas gravadas, e a que o servidor
 *       devolve para a correção em evento.obter): a correção é aceita, salvo as recusas documentadas (a política de avisos
 *       de hoje e o acerto de estoque sem o controle), e os fatos gravados do substituto são os do original, menos os
 *       metadados de versão e auditoria (META_CORRECAO); nenhum outro registro muda; os animais e os produtos ficam iguais;
 *  (b4) as consultas — a bateria da viagem no tempo em D = hoje e na data do evento, e a lista dos lançamentos que valem —
 *       depois da correção sem mudança são as de antes.
 */
const META_CORRECAO = {
  EVENTOS: ['event_id', 'op_id', 'event_seq', 'registration_date', 'status', 'created_by', 'source', 'idempotency_key', 'reversal_of_event_id', 'reversed_by_event_id', 'import_id', 'created_at', 'confirmed_at'],
  EVENTO_ANIMAIS: ['event_animal_id', 'event_id'],
  IDENTIFICACOES: ['ident_id', 'event_id', 'created_at'],
  PESAGENS: ['weight_id', 'event_id'],
  REPRODUCAO: ['reproduction_id', 'event_id'],
  BAIXAS: ['baixa_id', 'event_id'],
  AJUSTES: ['ajuste_id', 'event_id'],
  SANIDADE: ['health_id', 'event_id'],
  MOVIMENTOS_ESTOQUE: ['mov_id', 'event_id', 'created_at'],
  COMPRAS: ['purchase_id', 'event_id'],
  VENDAS: ['sale_id', 'event_id'],
  FINANCEIRO: ['financial_id', 'event_id', 'created_at', 'status', 'cancelado_em', 'cancelado_por_event_id'],
  PARCELAS: ['parcela_id', 'financial_id', 'created_at'],
  RATEIOS: ['rateio_id', 'event_id', 'financial_id', 'escopo_ref', 'created_by', 'created_at'],
  ALOCACOES_FINANCEIRAS: ['alloc_id', 'rateio_id', 'financial_id'],
  ANEXOS: ['anexo_id', 'entity_id', 'event_id'],
};
const TABELAS_DO_EVENTO = ['EVENTO_ANIMAIS', 'IDENTIFICACOES', 'PESAGENS', 'REPRODUCAO', 'BAIXAS', 'AJUSTES', 'SANIDADE', 'MOVIMENTOS_ESTOQUE', 'COMPRAS', 'VENDAS', 'ANEXOS'];
const porJson = (a, b) => cmp(JSON.stringify(a), JSON.stringify(b));
/** Um registro sem os metadados (as colunas em ordem; vazio = null). */
function semMeta(aba, r) {
  const o = {};
  Object.keys(r).sort().forEach((c) => { if ((META_CORRECAO[aba] || []).indexOf(c) < 0) o[c] = r[c] === undefined || r[c] === '' ? null : r[c]; });
  return o;
}
/** Troca no valor os identificadores do mapa pelo rótulo (os lançamentos do evento, citados no payload). */
function trocarIds(v, mapa) {
  if (typeof v === 'string') return mapa.has(v) ? mapa.get(v) : v;
  if (Array.isArray(v)) return v.map((x) => trocarIds(x, mapa));
  if (v && typeof v === 'object') { const o = {}; Object.keys(v).sort().forEach((k) => { o[k] = trocarIds(v[k], mapa); }); return o; }
  return v;
}
/** Os identificadores das linhas de detalhe de um evento (o substituto grava outras): metadados nas respostas das consultas. */
const IDS_DE_LINHA = new Set(['weight_id', 'weight_de', 'weight_ate', 'health_id', 'reproduction_id', 'mov_id', 'financial_id', 'event_animal_id', 'ident_id', 'ajuste_id', 'baixa_id', 'parcela_id', 'rateio_id', 'alloc_id', 'anexo_id', 'purchase_id', 'sale_id', 'op_id']);
function semIdsDeLinha(v) {
  if (Array.isArray(v)) return v.map(semIdsDeLinha);
  if (v && typeof v === 'object') { const o = {}; Object.keys(v).sort().forEach((k) => { if (!IDS_DE_LINHA.has(k)) o[k] = semIdsDeLinha(v[k]); }); return o; }
  return v;
}
/**
 * Os fatos gravados de um evento, sem os metadados: o cabeçalho (o payload sem os avisos aceitos), as linhas de cada tabela
 * (em ordem canônica) e os lançamentos com as parcelas, o rateio e as alocações.
 */
function fatosDoEvento(S, eid) {
  const ev = S.ev.get(eid);
  const fins = S.t.FINANCEIRO.filter((f) => f.event_id === eid).map((f) => {
    // Fase 4, E4.2: o título que vale (as parcelas não canceladas, com o valor, o vencimento e a baixa). A divisão de parcela fica
    // no lançamento original, que deixa de valer: a correção refaz o título com as parcelas que valem, numeradas de novo e sem o
    // vínculo da divisão (CONTRATOS, seção 56).
    const parcelas = S.t.PARCELAS.filter((p) => p.financial_id === f.financial_id && p.status !== 'CANCELADA').map((p) => sem(semMeta('PARCELAS', p), ['parcela_num', 'parcela_origem_id'])).sort(porJson);
    // O rateio que o próprio evento gravou (Fase 4, E4.3: o de um evento RATEIO sobre o lançamento é fato do RATEIO, não deste).
    const rateios = S.t.RATEIOS.filter((r) => r.financial_id === f.financial_id && r.event_id === eid).map((r) => Object.assign(semMeta('RATEIOS', r), { alocacoes: S.t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === r.rateio_id).map((a) => semMeta('ALOCACOES_FINANCEIRAS', a)).sort(porJson) }));
    return { id: f.financial_id, v: Object.assign(semMeta('FINANCEIRO', f), { parcelas, rateios }) };
  }).sort((a, b) => porJson(a.v, b.v));
  const mapa = new Map(fins.map((x, i) => [x.id, '@lancamento' + i]));
  const cab = semMeta('EVENTOS', ev);
  // No payload, os avisos aceitos e a justificativa da correção são da auditoria do comando, não do fato; o dia de cada divisão do
  // título (`desdobramentos`, pela parcela de origem refeita no substituto) é do título, conferido pela viagem no tempo e pelo b4.
  const pj = sem(ev.payload_json || {}, ['avisos_aceitos', 'justificativa', 'desdobramentos']);
  cab.payload_json = Object.keys(pj).length ? trocarIds(pj, mapa) : null;
  const out = { EVENTOS: cab, FINANCEIRO: fins.map((x) => x.v) };
  // O evento RATEIO (Fase 4, E4.3): o rateio dele e as alocações (a base e os centavos de cada animal).
  if (ev.event_type === 'RATEIO') out.RATEIOS = S.t.RATEIOS.filter((r) => r.event_id === eid).map((r) => Object.assign(semMeta('RATEIOS', r), { lancamento: r.financial_id, alocacoes: S.t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === r.rateio_id).map((a) => semMeta('ALOCACOES_FINANCEIRAS', a)).sort(porJson) }));
  // Os anexos removidos ficam no original, como histórico: passam ao substituto só os que valem (FileService.anexosDoSubstituto).
  TABELAS_DO_EVENTO.forEach((aba) => { out[aba] = (S.t[aba] || []).filter((r) => r.event_id === eid && (aba !== 'ANEXOS' || r.status === 'ATIVO')).map((r) => trocarIds(semMeta(aba, r), mapa)).sort(porJson); });
  return out;
}
/** Os registros de todas as tabelas de eventos que não são do evento (nem dos lançamentos dele), pela chave. */
function outrosRegistros(S, eids) {
  const de = new Set(eids);
  const fins = new Set(S.t.FINANCEIRO.filter((f) => de.has(f.event_id)).map((f) => f.financial_id));
  const rats = new Set(S.t.RATEIOS.filter((r) => fins.has(r.financial_id) || de.has(r.event_id)).map((r) => r.rateio_id));
  const out = new Map();
  const pk = { EVENTOS: 'event_id', EVENTO_ANIMAIS: 'event_animal_id', IDENTIFICACOES: 'ident_id', PESAGENS: 'weight_id', REPRODUCAO: 'reproduction_id', BAIXAS: 'baixa_id', AJUSTES: 'ajuste_id', SANIDADE: 'health_id', MOVIMENTOS_ESTOQUE: 'mov_id', COMPRAS: 'purchase_id', VENDAS: 'sale_id', FINANCEIRO: 'financial_id', PARCELAS: 'parcela_id', RATEIOS: 'rateio_id', ALOCACOES_FINANCEIRAS: 'alloc_id', ANEXOS: 'anexo_id' };
  Object.keys(pk).forEach((aba) => (S.t[aba] || []).forEach((r) => {
    if (de.has(r.event_id) || (aba === 'PARCELAS' && fins.has(r.financial_id)) || (aba === 'ALOCACOES_FINANCEIRAS' && rats.has(r.rateio_id))) return;
    out.set(aba + ':' + r[pk[aba]], JSON.stringify(r));
  }));
  return out;
}
/** Os animais e os produtos (todas as colunas menos o carimbo de atualização; a origem do animal no substituto = no original). */
function cadastrosProjetados(S, troca) {
  const out = new Map();
  S.t.ANIMAIS.forEach((a) => { const o = sem(a, ['updated_at']); if (troca && o.evento_origem_id === troca[1]) o.evento_origem_id = troca[0]; out.set('ANIMAIS:' + a.animal_id, JSON.stringify(o)); });
  (S.t.PRODUTOS || []).forEach((p) => out.set('PRODUTOS:' + p.product_id, JSON.stringify(sem(p, ['updated_at']))));
  return out;
}
function diferencasDeMapa(a, b) {
  const out = [];
  a.forEach((v, k) => { if (b.get(k) !== v) out.push({ k, antes: v, depois: b.has(k) ? b.get(k) : '(sumiu)' }); });
  b.forEach((v, k) => { if (!a.has(k)) out.push({ k, antes: '(não havia)', depois: v }); });
  return out;
}
/**
 * As entradas sem mudança de um evento: a que o servidor devolve para a correção (evento.obter: `correcao`, a prévia da tela)
 * e, quando há, a do gerador (o pedido como foi aceito no registro: o reenvio de um cliente da API).
 */
function entradasSemMudanca(sis, e) {
  const out = [];
  const r = sis.api('evento.obter', { event_id: e.event_id });
  if (r.ok && r.data.correcao) out.push({ origem: 'servidor', dados: sem(js(r.data.correcao), ['criados']) });
  else out.push({ origem: 'servidor', erro: r.ok ? 'evento.obter sem a entrada da correção' : r.error.code + ' ' + r.error.message });
  const memo = sis.specs.get(e.event_id);
  if (memo && !memo.tituloMexido) { try { out.push({ origem: 'gerador', dados: montarDados(sis, js(memo.spec)) }); } catch (x) { /* a especificação não monta mais: fica a do servidor */ } }
  return out;
}
/** Corrige com a chave dada, aceitando os avisos (e escrevendo a justificativa do período fechado quando pedida). */
function corrigirAceitando(sis, dados, chave) {
  const extra = { idempotencyKey: chave, avisosAceitos: AVISOS };
  let r = sis.api('evento.corrigir', dados, extra);
  if (!r.ok && r.error && r.error.code === 'NEEDS_CONFIRMATION') {
    const codigos = Array.from(new Set((r.error.details || []).map((d) => d.codigo)));
    const d2 = codigos.indexOf('PERIODO_BLOQUEADO') >= 0 ? Object.assign({}, dados, { justificativa_aviso: 'Conferido com o pecuarista' }) : dados;
    r = sis.api('evento.corrigir', d2, Object.assign({}, extra, { avisosAceitos: extra.avisosAceitos.concat(codigos) }));
  }
  return r;
}
/**
 * As recusas que o desenho manda também para a correção sem mudança (documentadas na seção 50): o aviso que a política de
 * hoje bloqueia (`avisos_politica`: vale para todo comando; a carência na venda para abate segue a política) e o acerto de
 * estoque do produto que deixou de controlar o estoque (PRODUTO_SEM_ESTOQUE, decisão da seção 45).
 */
/**
 * Fase 4, E4.3 (CONTRATOS, seção 57): o lançamento do evento foi rateado depois por um evento RATEIO que vale — a correção (que
 * grava outro lançamento) e o estorno são recusados até o rateio ser estornado (RATEIO_DEPENDENTE), conferido pelo modelo.
 */
function rateioDependente(S, eventId, r) {
  if (!r.error || r.error.code !== 'CONFLICT' || !(r.error.details || []).length || !r.error.details.every((d) => d.codigo === 'RATEIO_DEPENDENTE')) return false;
  const fins = new Set(S.t.FINANCEIRO.filter((f) => f.event_id === eventId).map((f) => f.financial_id));
  return S.t.RATEIOS.some((x) => fins.has(x.financial_id) && x.event_id !== eventId && S.vig.get(x.event_id) && (S.ev.get(x.event_id) || {}).event_type === 'RATEIO');
}
function recusaDocumentada(S, e, r) {
  if (r.error && r.error.code === 'CONFLICT' && (r.error.details || []).every((d) => d.codigo === 'RATEIO_DEPENDENTE')) return rateioDependente(S, e.event_id, r);
  if (!r.error || r.error.code !== 'VALIDATION') return false;
  const pol = politicaDe(S);
  const codigos = (r.error.details || []).map((d) => d.codigo);
  // Fase 4, E4.1 e E4.2 (CONTRATOS, seção 56): o "Já pago em" do pedido como foi aceito, depois de a baixa ser desfeita ou
  // refeita noutra data, não paga a parcela na correção (o pagamento depois do registro vai pela baixa).
  const pagamento = (c) => (c === 'PAGAMENTO_NA_CORRECAO' || c === 'PARCELA_JA_PAGA') && e.event_type === 'LANCAMENTO_FINANCEIRO';
  return codigos.length > 0 && codigos.every((c) => (pol[c] || (c === 'CARENCIA_ATIVA' ? 'BLOQUEIA' : 'AVISA')) === 'BLOQUEIA' || (c === 'PRODUTO_SEM_ESTOQUE' && e.event_type === 'ESTOQUE' && e.event_subtype === 'AJUSTE') || pagamento(c));
}
/**
 * A recusa só porque uma contagem do estoque posterior já acertou o saldo de um dia que o comando mudaria (CONFLICT
 * CONTAGEM_POSTERIOR, todos os detalhes): do desenho quando a mudança muda a quantidade que sai do frasco (CONTRATOS, 44 e 50.5).
 */
function soContagemPosterior(r) {
  const det = (r.error && r.error.details) || [];
  return !!r.error && r.error.code === 'CONFLICT' && det.length > 0 && det.every((d) => d.codigo === 'CONTAGEM_POSTERIOR');
}
/** As consultas da bateria da viagem no tempo em D (sem a lista dos lançamentos, conferida à parte pela lista dos que valem). */
const GRUPOS_B4 = new Set(['pos', 'posA', 'eleg', 'pasto', 'pastos', 'painel', 'perm', 'agenda', 'ind', 'mat', 'matE', 'desemp', 'dash', 'ficha', 'conc', 'res', 'custo', 'custoP', 'alert', 'per', 'pat', 'fluxo', 'tit', 'rel', 'rel2'].concat(RELATORIOS_10A17_TEMPO.map(([id]) => 'rel3:' + id)));
function bateriaCorrecao(sis, S, D) {
  const vivos = Array.from(S.animais.values()).filter((a) => a.situacao_cadastral !== 'EXTERNO').sort((a, b) => cmp(a.codigo_interno || '', b.codigo_interno || ''));
  const T = {
    D, animais: vivos.map((a) => a.animal_id), amostra: vivos.slice(0, 6).map((a) => a.animal_id), pastos: S.t.PASTOS.map((p) => p.pasture_id).sort(),
    estacoes: (S.t.ESTACOES_MONTA || []).map((x) => x.estacao_id).sort().slice(0, 2),
    categoria: (S.t.CATEGORIAS.filter((c) => c.ativo !== false).sort((a, b) => (a.prioridade || 0) - (b.prioridade || 0))[0] || {}).category_id || null, fichas: {},
  };
  vivos.filter((a) => SAIDAS_DO_REBANHO_T.indexOf(a.situacao_cadastral) >= 0 && a.data_saida).slice(0, 2).forEach((a) => { T.fichas[a.animal_id] = a.data_saida; });
  const bat = bateriaTempo(sis, T, { grupos: GRUPOS_B4, semIds: true });
  const lista = sis.api('evento.listar', { por_pagina: 500, vigentes: true });
  const semVazio = (p) => (p && Object.keys(p).length ? p : null);
  const itens = lista.ok ? lista.data.itens.map((x) => sem(Object.assign({}, x, { payload: x.payload ? semVazio(sem(x.payload, ['avisos_aceitos', 'deducoes', 'justificativa', 'desdobramentos'])) : null }), ['event_id', 'event_seq', 'registration_date', 'status', 'vigente', 'created_by', 'source', 'reversal_of_event_id', 'anulado_por', 'created_at'])) : lista.error;
  return bat.concat([{ grupo: 'eventos', chave: 'eventos', valor: itens }]);
}
/**
 * As mudanças de cadastro que o dono faz entre o registro e a correção (o que ela não pode refazer pelo cadastro de hoje):
 * do produto usado (nome, fabricante, carência padrão, custo, categoria, fator, controle de estoque, doses padrão, ativo), do
 * protocolo usado (intervalo, recorrência, nome, idade, ativo; o procedimento, recusado no protocolo cumprido), dos
 * parâmetros (gestação, desmama, arroba, rendimento, validade do peso, UA, brinco, idade reprodutiva, faixas do GMD,
 * tolerância), da política de avisos, do período fechado, da categoria (faixa, peso de referência, nome, ativa), do pasto, do
 * parceiro, do item de lista, da estação (as datas) e da propriedade.
 */
function cadastroDaCorrecao(sis, S, rnd) {
  const usados = (aba, campo) => Array.from(new Set((S.t[aba] || []).filter((r) => S.vig.get(r.event_id) && r[campo]).map((r) => r[campo])));
  const qual = pesado(rnd, [['produto', 5], ['protocolo', 2.5], ['parametro', 3], ['politica', 0.8], ['bloqueio', 0.8], ['categoria', 1.5], ['pasto', 1], ['parceiro', 1], ['lista', 1], ['estacao', 1], ['propriedade', 0.4], ['conta', 1.2], ['preco', 1.2]]);
  const c = (rota, dados, rotulo) => ({ rota, dados, rotulo });
  // Fase 4, E4.6: um preço novo que vale no marco zero (o geral ou o da categoria de um animal do rebanho inicial): a correção sem
  // mudança do rebanho inicial pela tabela continua com o valor do original (Correcao.congelado 'ENTRADA_INICIAL.valor_tabela').
  if (qual === 'preco') {
    const cat = sorteio(rnd, S.t.CATEGORIAS.filter((x) => x.ativo !== false));
    const campos = rnd() < 0.5 || !cat ? { escopo: 'GERAL', base: 'CABECA', valor: sorteio(rnd, [111111, 222222]) } : { escopo: 'CATEGORIA', category_id: cat.category_id, base: 'KG_VIVO', valor: sorteio(rnd, [777, 1500]) };
    campos.vigencia_inicio = somaDias(S.marco || D0, -sorteio(rnd, [0, 5]));
    return c('preco.salvar', { campos, justificativa: 'Cotação do marco zero revista' }, 'preço novo no marco zero');
  }
  // Fase 4, E4.1: a conta usada por um lançamento que vale, renomeada ou desativada (a correção sem mudança continua aceita e
  // grava a mesma conta; a classificação da conta usada não muda: conta.salvar recusa).
  if (qual === 'conta') {
    const ids = usados('FINANCEIRO', 'conta_id');
    const conta = S.t.PLANO_CONTAS.find((x) => x.conta_id === sorteio(rnd, ids) && x.sistema !== true);
    if (!conta) return null;
    return rnd() < 0.5 ? c('conta.salvar', { conta_id: conta.conta_id, campos: { nome: conta.nome + ' (revista)' } }, 'conta renomeada') : c('conta.salvar', { conta_id: conta.conta_id, campos: { ativo: false } }, 'conta desativada');
  }
  if (qual === 'produto') {
    const ids = usados('SANIDADE', 'produto_id').concat(usados('MOVIMENTOS_ESTOQUE', 'product_id'), usados('FINANCEIRO', 'product_id'));
    const p = (S.t.PRODUTOS || []).find((x) => x.product_id === sorteio(rnd, ids)) || sorteio(rnd, S.t.PRODUTOS || []);
    if (!p) return null;
    const campo = sorteio(rnd, ['nome', 'fabricante', 'carencia_padrao_dias', 'custo_unitario', 'custo_unitario', 'categoria', 'fator_conversao', 'controla_estoque', 'dose_padrao_por_kg', 'dose_padrao_por_cabeca', 'ativo']);
    const v = {
      nome: /\(revisto\)$/.test(p.nome || '') ? String(p.nome).replace(/ \(revisto\)$/, '') : p.nome + ' (revisto)', fabricante: p.fabricante === 'Lab Revisto' ? 'Lab Outro' : 'Lab Revisto',
      carencia_padrao_dias: p.carencia_padrao_dias === 45 ? 10 : 45, custo_unitario: sorteio(rnd, [0.035, 1.85, 2.5, 7.25].filter((x) => x !== p.custo_unitario)),
      categoria: sorteio(rnd, ['VACINA', 'VERMIFUGO', 'MEDICAMENTO', 'SUPLEMENTO', 'OUTRO'].filter((x) => x !== p.categoria)), fator_conversao: p.fator_conversao === 25 ? 50 : 25,
      controla_estoque: p.controla_estoque !== true, dose_padrao_por_kg: p.dose_padrao_por_kg === 0.02 ? 0.05 : 0.02, dose_padrao_por_cabeca: p.dose_padrao_por_cabeca === 5 ? 2 : 5, ativo: false,
    }[campo];
    return c('produto.salvar', { product_id: p.product_id, campos: { [campo]: v }, justificativa: 'Cadastro do produto revisto' }, 'produto ' + campo);
  }
  if (qual === 'protocolo') {
    const ids = usados('SANIDADE', 'protocol_id');
    const p = (S.t.PROTOCOLOS_SANITARIOS || []).find((x) => x.protocol_id === sorteio(rnd, ids)) || sorteio(rnd, S.t.PROTOCOLOS_SANITARIOS || []);
    if (!p) return null;
    const x = rnd();
    const campos = x < 0.3 ? { intervalo_dias: (typeof p.intervalo_dias === 'number' ? p.intervalo_dias : 180) + 45 } : x < 0.45 ? (p.recorrencia_tipo === 'INTERVALO_DIAS' ? { recorrencia_tipo: 'UNICA' } : { recorrencia_tipo: 'INTERVALO_DIAS', intervalo_dias: 90 })
      : x < 0.6 ? { nome: p.nome + ' (revisto)' } : x < 0.72 ? { idade_min_meses: sorteio(rnd, [0, 6, 18]) } : x < 0.88 ? { ativo: false } : { tipo_procedimento: ['VACINA', 'VERMIFUGO', 'MEDICAMENTO', 'EXAME'].filter((v) => v !== p.tipo_procedimento)[0] };
    return c('protocolo.salvar', { protocol_id: p.protocol_id, campos, justificativa: 'Protocolo revisto' }, 'protocolo ' + Object.keys(campos)[0]);
  }
  if (qual === 'parametro') {
    const [chave, op] = sorteio(rnd, [
      ['dias_gestacao', ['270', '290', '300']], ['idade_desmama_padrao_meses', ['3', '8', '12']], ['arroba_kg', ['14.5', '15.5']], ['rendimento_carcaca_padrao_pct', ['48', '55']],
      ['peso_validade_dias', ['30', '400']], ['ua_peso_kg', ['400', '500']], ['brinco_somente_numerico', ['S', 'N']], ['brinco_ignora_zeros_esquerda', ['S', 'N']], ['idade_min_reprodutiva_meses', ['12', '40']],
      ['gmd_plausivel_min_kg_dia', ['-0.5', '0.2']], ['gmd_plausivel_max_kg_dia', ['1', '3']], ['fin_tolerancia_conferencia_pct', ['0', '5']], ['parto_tolerancia_dias', ['0', '30']],
      ['peso_nascer_padrao_kg_macho', ['28', '35']], ['peso_nascer_padrao_kg_femea', ['26', '33']],
    ]);
    return c('config.salvar', { valores: { [chave]: sorteio(rnd, op) } }, 'parâmetro ' + chave);
  }
  if (qual === 'politica') {
    const pol = {};
    alguns(rnd, POLITICAVEIS, 3).forEach((x) => { pol[x] = sorteio(rnd, ['BLOQUEIA', 'AVISA', 'IGNORA']); });
    return c('config.salvar', { valores: { avisos_politica: '{' + Object.keys(pol).sort().map((x) => JSON.stringify(x) + ':' + JSON.stringify(pol[x])).join(',') + '}' } }, 'política de avisos');
  }
  if (qual === 'bloqueio') {
    const datas = S.t.FINANCEIRO.map((f) => f.data_competencia).filter(Boolean);
    return c('config.salvar', { valores: { fin_bloqueio_ate: datas.length && rnd() < 0.7 ? sorteio(rnd, datas) : HOJE }, justificativa: 'Fechamento do período' }, 'período fechado');
  }
  if (qual === 'categoria') {
    const cat = sorteio(rnd, S.t.CATEGORIAS);
    if (!cat) return null;
    const x = rnd();
    const campos = x < 0.3 ? { peso_referencia_kg: sorteio(rnd, [180, 320, 450]) } : x < 0.5 ? { nome: cat.nome + ' (revista)' } : x < 0.7 ? { ativo: false } : typeof cat.idade_minima_meses === 'number' ? { idade_minima_meses: cat.idade_minima_meses + 1 } : { descricao: 'Revista' };
    return c('categoria.salvar', { category_id: cat.category_id, campos, justificativa: 'Categoria revista' }, 'categoria ' + Object.keys(campos)[0]);
  }
  if (qual === 'pasto') {
    const ids = Array.from(new Set(S.t.EVENTO_ANIMAIS.filter((l) => S.vig.get(l.event_id)).map((l) => l.pasto_destino_id).filter(Boolean)));
    const p = S.t.PASTOS.find((x) => x.pasture_id === sorteio(rnd, ids)) || sorteio(rnd, S.t.PASTOS);
    return p ? c('pasto.salvar', { pasture_id: p.pasture_id, campos: { status: 'INATIVO' }, justificativa: 'Pasto em reforma' }, 'pasto desativado') : null;
  }
  if (qual === 'parceiro') {
    const p = sorteio(rnd, S.t.PARCEIROS);
    return p ? c('parceiro.salvar', { partner_id: p.partner_id, campos: { ativo: false }, justificativa: 'Parceiro conferido' }, 'parceiro desativado') : null;
  }
  if (qual === 'lista') {
    const usadosL = S.t.LISTAS.filter((l) => l.ativo !== false && LISTAS_USADAS.some(([lista, cod]) => l.lista === lista && l.codigo === cod));
    const it = sorteio(rnd, usadosL);
    return it ? c('lista.salvar', { lista_id: it.lista_id, ativo: false, justificativa: 'Lista revista' }, 'item de lista desativado') : null;
  }
  if (qual === 'estacao') {
    const e = sorteio(rnd, S.t.ESTACOES_MONTA || []);
    if (!e) return null;
    return c('estacao.salvar', { estacao_id: e.estacao_id, campos: { data_inicio: somaDias(e.data_inicio, 20), data_fim: somaDias(e.data_fim, -20) }, justificativa: 'Datas revistas' }, 'estação com outras datas');
  }
  const p = sorteio(rnd, S.t.PROPRIEDADES);
  return p ? c('propriedade.salvar', { property_id: p.property_id, campos: { status: 'INATIVO' }, justificativa: 'Propriedade revista' }, 'propriedade desativada') : null;
}
/** Grava as mudanças de cadastro (cada uma aceitando os avisos); devolve o que foi pedido e o desfecho. */
function mudarCadastros(sis, S, rnd, k) {
  const feitas = [];
  const n = 1 + Math.floor(rnd() * 4);
  for (let i = 0; i < n; i++) {
    const m = cadastroDaCorrecao(sis, S, rnd);
    if (!m) continue;
    const extra = { idempotencyKey: 'corr-cad-' + k + '-' + i, avisosAceitos: AVISOS };
    let r = sis.api(m.rota, m.dados, extra);
    if (!r.ok && r.error && r.error.code === 'NEEDS_CONFIRMATION') r = sis.api(m.rota, m.dados, Object.assign({}, extra, { avisosAceitos: AVISOS.concat((r.error.details || []).map((d) => d.codigo)) }));
    feitas.push(m.rotulo + (r.ok ? '' : ' (recusado: ' + ((r.error.details || [])[0] || {}).codigo + ')'));
  }
  return feitas;
}
/**
 * (b2, b3) A correção que muda UM campo (só a mudança, `dados.mudanca`: Correcao.montar sobre a entrada sem mudança do
 * vigente). O contrato que o oráculo confere (CONTRATOS, seção 50, tabela B):
 *  - a anotação do lançamento (`notes`) muda só EVENTOS.notes e, no estoque, a observação do movimento;
 *  - o responsável muda só EVENTOS.responsible e o responsável das baixas;
 *  - a observação de um animal muda só as observações dele (a linha do evento e o registro de detalhe do tipo);
 *  - a data muda os derivados da data, nunca as cópias congeladas do cadastro nem o que não depende dela (b3): na sanidade,
 *    o produto, o nome, o fabricante, a carência, a unidade, o lote, a via, o veterinário, a dose (salvo por peso), o custo
 *    unitário da saída, a conta e a descrição do consumo, e a próxima proposta pelo mesmo intervalo; na entrada de estoque,
 *    o fator, o movimento, a quantidade, o valor e a descrição; no parto, a raça das crias; na venda, o nome do tipo na
 *    descrição proposta de cada dedução; em todo tipo, os animais do lançamento e as observações deles (na desmama, os
 *    bezerros: as mães são derivadas da data, tabela B, DESMAMA.maes).
 */
function mudancaDeUmCampo(S, e, ent, rnd, sis) {
  const d = ent.dados;
  const op = [];
  op.push('notes', 'responsible');
  if ((d.animais || []).some((x) => x.animal_id) && ['TRANSFERENCIA', 'NASCIMENTO', 'IDENTIFICACAO', 'AJUSTE_INVENTARIO', 'ESTOQUE'].indexOf(e.event_type) < 0) op.push('obs');
  if (e.event_type !== 'ENTRADA_INICIAL' && e.pre_marco_zero !== true) op.push('data', 'data');
  // Segunda convergência, rodada 1 (achados 2, 3 e 7): a dose por kg da aplicação por peso (a dose digitada de um animal fica)
  // e, na correção de cadastro com mais de um dado do mesmo animal, a mudança de um dado pelo animal e pelo campo.
  if (e.event_type === 'SANIDADE' && d.campos && d.campos.modo_dose === 'POR_PESO' && typeof d.campos.dose_referencia === 'number') {
    op.push('doseKg');
    // Com a dose de um animal digitada, a data e a dose por kg mais vezes (é o caso que a entrada do servidor perdia).
    const dig = sis ? dosesDigitadas(sis, e) : null;
    if (dig && dig.size && e.pre_marco_zero !== true) op.push('doseKg', 'doseKg', 'data', 'data', 'data');
  }
  const porAnimal = new Map();
  if (e.event_type === 'AJUSTE_INVENTARIO' && e.event_subtype === 'CORRECAO_CADASTRO') (d.animais || []).forEach((x) => { if (x.animal_id && x.campo) porAnimal.set(x.animal_id, (porAnimal.get(x.animal_id) || []).concat([x])); });
  const doisDados = Array.from(porAnimal.values()).filter((l) => l.length > 1);
  if (doisDados.length) op.push('mesmoDado', 'tirarDado');
  const qual = sorteio(rnd, op);
  if (qual === 'notes') return { rotulo: 'a anotação', mudanca: { campos: { notes: 'Anotação corrigida' } }, pode: (aba, col) => (aba === 'EVENTOS' && col === 'notes') || (aba === 'MOVIMENTOS_ESTOQUE' && col === 'observacoes') };
  if (qual === 'responsible') return { rotulo: 'o responsável', mudanca: { campos: { responsible: 'Zé do curral' } }, pode: (aba, col) => (aba === 'EVENTOS' && col === 'responsible') || (aba === 'BAIXAS' && col === 'responsavel') };
  if (qual === 'obs') {
    const alvo = sorteio(rnd, d.animais.filter((x) => x.animal_id)).animal_id;
    return { rotulo: 'a observação de um animal', mudanca: { animais: [{ animal_id: alvo, observacoes: 'Observação corrigida' }] }, pode: (aba, col, r) => col === 'observacoes' && r && r.animal_id === alvo && ['EVENTO_ANIMAIS', 'SANIDADE', 'PESAGENS', 'BAIXAS', 'REPRODUCAO'].indexOf(aba) >= 0 };
  }
  if (qual === 'doseKg') {
    const nova = d.campos.dose_referencia === 0.03 ? 0.01 : 0.03;
    return { rotulo: 'a dose por kg (' + d.campos.dose_referencia + ' → ' + nova + ')', doseKg: nova, mudanca: { campos: { dose_referencia: nova } } };
  }
  if (qual === 'mesmoDado' || qual === 'tirarDado') {
    const x = sorteio(rnd, sorteio(rnd, doisDados));
    if (qual === 'mesmoDado') return { rotulo: 'o dado ' + x.campo + ' de um animal com dois dados, como está', mudanca: { animais: [{ animal_id: x.animal_id, campo: x.campo, valor_novo: x.valor_novo }] }, pode: () => false };
    return { rotulo: 'tirar o dado ' + x.campo + ' de um animal com dois dados', tirar: { animal_id: x.animal_id, campo: x.campo }, mudanca: { animais: [{ animal_id: x.animal_id, campo: x.campo, remover: true }] } };
  }
  const nova = somaDias(e.event_date, sorteio(rnd, [-1, 1, -7, -30]));
  if (nova > HOJE || nova < (S.marco || D0)) return null;
  return { rotulo: 'a data (' + e.event_date + ' → ' + nova + ')', data: nova, mudanca: { campos: { event_date: nova } } };
}
/**
 * Segunda convergência, rodada 1 (achados 2 e 3): os animais da aplicação por peso cuja dose foi digitada, pelo pedido aceito
 * do gerador (a especificação memorizada); null sem ela.
 */
function dosesDigitadas(sis, e) {
  const memo = sis.specs.get(e.event_id);
  if (!memo || memo.spec.tipo !== 'SANIDADE' || memo.spec.modo !== 'POR_PESO') return null;
  return new Set((memo.spec.itens || []).filter((x) => typeof x.dose === 'number').map((x) => x.id));
}
/** A dose digitada de cada animal (por peso) não muda com a correção da data ou da dose por kg (b2, b3). */
function dosesDigitadasFicam(sis, e, a, b, erro) {
  const dig = dosesDigitadas(sis, e);
  if (!dig || !dig.size) return;
  contar('correção: dose digitada por peso conferida');
  const de = (x) => x.SANIDADE.filter((r) => dig.has(r.animal_id)).map((r) => [r.animal_id, r.dose]).sort();
  if (JSON.stringify(de(a)) !== JSON.stringify(de(b))) erro('a dose digitada ' + curto(de(a)) + ' → ' + curto(de(b)));
}
/** As cópias congeladas e o que não depende da data, que a correção da data não muda (b3). */
function congeladosNaData(S, e, a, b, nova, erro, ctx) {
  const pj = (S.ev.get(e.event_id) || {}).payload_json || {};
  const igual = (oque, x, y) => { if (JSON.stringify(x) !== JSON.stringify(y)) erro(oque + ' ' + curto(x) + ' → ' + curto(y)); };
  // Na desmama, as mães (linhas MATRIZ) são derivadas do cadastro dos bezerros e da presença delas no rebanho no dia (tabela B,
  // DESMAMA.maes: dependem da data): a data nova as refaz. Os animais informados ficam.
  const informados = (ls) => ls.filter((l) => !(e.event_type === 'DESMAMA' && l.papel === 'MATRIZ'));
  const chaveA = (ls) => informados(ls).map((l) => l.animal_id + '/' + (l.papel || 'SUJEITO')).sort();
  igual('os animais do lançamento', chaveA(a.EVENTO_ANIMAIS), chaveA(b.EVENTO_ANIMAIS));
  igual('as observações dos animais', informados(a.EVENTO_ANIMAIS).map((l) => [l.animal_id, l.observacoes]).sort(), informados(b.EVENTO_ANIMAIS).map((l) => [l.animal_id, l.observacoes]).sort());
  if (e.event_type === 'SANIDADE') {
    const fixos = ['produto_id', 'protocol_id', 'tipo_procedimento', 'nome_produto', 'fabricante', 'periodo_carencia_dias', 'unidade_dose', 'lote', 'validade', 'via_aplicacao', 'motivo', 'diagnostico', 'resultado_exame', 'veterinario', 'observacoes'].concat(pj.modo_dose === 'POR_PESO' ? [] : ['dose']);
    const porA = (ls) => ls.map((r) => [r.animal_id].concat(fixos.map((c) => r[c]))).sort();
    igual('a aplicação (o que não depende da data)', porA(a.SANIDADE), porA(b.SANIDADE));
    const saida = (x) => x.MOVIMENTOS_ESTOQUE.filter((m) => m.tipo === 'SAIDA').map((m) => [m.product_id, m.custo_unitario].concat(pj.modo_dose === 'POR_PESO' ? [] : [m.quantidade, m.lote]));
    igual('a saída do frasco (o custo congelado)', saida(a), saida(b));
    const consumo = (x) => x.FINANCEIRO.filter((f) => f.product_id).map((f) => [f.conta_id, f.product_id].concat(pj.modo_dose === 'POR_PESO' ? [String(f.descricao || '').split(':')[0]] : [f.descricao, f.valor, f.quantidade]));
    igual('o consumo (a conta e a descrição congeladas)', consumo(a), consumo(b));
    if (typeof pj.intervalo_protocolo_dias === 'number' && pj.proxima_informada !== true) b.SANIDADE.forEach((r) => igual('a próxima pelo intervalo congelado', somaDias(nova, pj.intervalo_protocolo_dias), r.data_proxima_aplicacao));
    // Rodada 2 da segunda convergência (achado 13): a próxima digitada fica, e o intervalo congelado continua no payload.
    if (pj.proxima_informada === true) { b.SANIDADE.forEach((r) => igual('a próxima digitada', a.SANIDADE[0].data_proxima_aplicacao, r.data_proxima_aplicacao)); igual('o intervalo congelado com a próxima digitada', pj.intervalo_protocolo_dias, (b.EVENTOS.payload_json || {}).intervalo_protocolo_dias); }
  }
  if (e.event_type === 'ESTOQUE' && e.event_subtype === 'ENTRADA') {
    igual('o fator e o movimento congelados', [pj.fator_conversao, pj.com_movimento], [(b.EVENTOS.payload_json || {}).fator_conversao, (b.EVENTOS.payload_json || {}).com_movimento]);
    const fin = (x) => x.FINANCEIRO.map((f) => [f.conta_id, f.product_id, f.descricao, f.valor, f.quantidade]);
    igual('a compra do insumo', fin(a), fin(b));
    igual('o movimento de entrada', a.MOVIMENTOS_ESTOQUE.map((m) => [m.tipo, m.quantidade, m.custo_unitario]), b.MOVIMENTOS_ESTOQUE.map((m) => [m.tipo, m.quantidade, m.custo_unitario]));
  }
  if (e.event_type === 'NASCIMENTO') {
    const raca = (x) => x.EVENTO_ANIMAIS.filter((l) => l.papel === 'CRIA').map((l) => [l.animal_id, (l.atributos_iniciais_json || {}).raca || null]).sort();
    igual('a raça das crias', raca(a), raca(b));
    // Segunda convergência, rodada 1 (achado 9): o pasto das crias digitado fica; o vazio segue o da mãe na data nova (tabela A,
    // seção 50.5) — conferido quando a mãe não se move naquele dia (sem ambiguidade de ordem no dia).
    const memo = ctx && ctx.sis ? ctx.sis.specs.get(e.event_id) : null;
    const pastos = (x) => x.EVENTO_ANIMAIS.filter((l) => l.papel === 'CRIA' && Number(l.efeito_inventario) === 1).map((l) => l.pasto_destino_id || null);
    if (memo && memo.spec.tipo === 'NASCIMENTO' && e.pre_marco_zero !== true && pastos(a).length) {
      if (memo.spec.pasto) { igual('o pasto digitado das crias', pastos(a), pastos(b)); contar('correção da data do parto: pasto digitado conferido'); }
      else if (ctx.S2) {
        const mae = (b.EVENTO_ANIMAIS.find((l) => l.papel === 'MATRIZ') || {}).animal_id;
        const doDia = mae ? ctx.S2.linhasDe(mae).filter((l) => l.data === nova && (l.destino || l.efeito !== 0)) : [];
        if (mae && !doDia.length) {
          const onde = presenca(ctx.S2, mae, nova).pasto;
          if (onde) { pastos(b).forEach((x) => igual('o pasto das crias (o da mãe na data nova)', onde, x)); contar('correção da data do parto: pasto da mãe na data nova conferido'); }
        }
      }
    }
  }
  if (e.event_type === 'RATEIO') {
    // A base do rateio não depende da data do rateio (depende da data-base e do período): a data nova grava as mesmas bases e
    // os mesmos centavos (Correcao.congelado 'RATEIO.bases').
    const al = (x) => (x.RATEIOS || []).map((r) => r.alocacoes.map((y) => [y.animal_id, y.base_valor, y.valor_alocado])).sort();
    igual('as bases e os centavos do rateio', al(a), al(b));
    contar('correção da data do rateio: bases conferidas');
  }
  if (e.event_type === 'VENDA') {
    const nomes = (x) => x.FINANCEIRO.map((f) => String(f.descricao || '').replace(/ da venda de \d\d\/\d\d\/\d{4}$/, '')).sort();
    igual('o nome do tipo nas descrições das deduções', nomes(a), nomes(b));
  }
}
/**
 * Fase 4, E4.7 (CONTRATOS, seção 59): o período fechado sorteado pelo gerador (o parâmetro `fin_bloqueio_ate` gravado direto) vira,
 * às vezes, o comando do mês (`financeiro.fechamento`: fechar ou reabrir, o mês em andamento, o já fechado, o aberto, sem a
 * justificativa, o mês ou a ação mal escritos); o do parâmetro às vezes vai sem a justificativa; e às vezes o passo grava o saldo
 * inicial do caixa (o valor e a data), para o alerta do saldo projetado. O sorteio é de um gerador à
 * parte (as sequências das sementes não mudam); o comando trocado fica gravado na sequência (repetição e encolhimento).
 */
function escolherFechamento(S, rf, cmd) {
  if (cmd.rota !== 'config.salvar' || !/^período fechado/.test(cmd.rotulo || '')) return;
  const x = rf();
  if (x < 0.08) { delete cmd.dados.justificativa; cmd.rotulo = 'período fechado sem justificativa'; return; }
  // O saldo inicial do caixa (a observação do dono com data), para o alerta do saldo projetado ter o que conferir.
  if (x < 0.22) {
    cmd.dados = { valores: { caixa_saldo_inicial: sorteio(rf, ['0', '1500', '25000.5', '-300']), caixa_saldo_inicial_data: sorteio(rf, [S.marco || D0, somaDias(HOJE, -45), somaDias(HOJE, -1), HOJE]) } };
    cmd.rotulo = 'saldo inicial do caixa';
    return;
  }
  if (x < 0.45) return;
  const atual = S.config.get('fin_bloqueio_ate') || null;
  const marco = S.marco || D0;
  const meses = [];
  for (let m = somaDias(marco, -31).slice(0, 7); m <= HOJE.slice(0, 7) && meses.length < 40; m = mesSeguinte(m)) meses.push(m);
  const fechados = atual ? meses.filter((m) => m + '-01' <= atual) : [];
  const y = rf();
  const acao = y < 0.55 ? 'FECHAR' : 'REABRIR';
  // Reabrir um mês fechado (às vezes um aberto); fechar às vezes um já fechado (JA_FECHADO) ou o mês em andamento.
  const mes = fechados.length && rf() < (acao === 'REABRIR' ? 0.8 : 0.2) ? sorteio(rf, fechados) : rf() < 0.15 ? HOJE.slice(0, 7) : sorteio(rf, meses);
  const z = rf();
  const dados = { acao: z < 0.02 ? 'FECHAR_TUDO' : acao, mes: z > 0.98 ? mes.slice(0, 4) + '-13' : mes };
  if (rf() > 0.07) dados.justificativa = acao === 'FECHAR' ? 'Conferido com o extrato' : 'Nota atrasada';
  cmd.rota = 'financeiro.fechamento';
  cmd.dados = dados;
  cmd.rotulo = 'fechamento ' + dados.acao.toLowerCase();
}
function mesSeguinte(m) {
  const y = Number(m.slice(0, 4));
  const mm = Number(m.slice(5, 7));
  return mm === 12 ? (y + 1) + '-01' : y + '-' + String(mm + 1).padStart(2, '0');
}
function fimDoMes(m) {
  return somaDias(mesSeguinte(m) + '-01', -1);
}
/**
 * Fase 4, E4.7: o efeito e a recusa da mudança da data do fechamento pelo modelo — o comando do mês (fechar até o fim do mês;
 * reabrir até a véspera dele, ou nenhum mês quando a véspera é antes do marco zero; o já fechado, o aberto e o mês em
 * andamento recusados) e o parâmetro gravado direto (a data futura recusada) —, a justificativa obrigatória nos dois e gravada
 * na auditoria da mudança.
 */
function oraculoFechamento(cmd, r, A, S) {
  // O reenvio (a mesma chave: duplicado, ou outro conteúdo: IDEMPOTENCY_MISMATCH) e a versão velha (CONFLICT) têm oráculo próprio.
  if (!r || cmd.reenvio || cmd.outraChave || cmd.dvVelha || (r.ok && r.meta && r.meta.duplicado)) return [];
  const d = cmd.dados || {};
  const hoje = cmd.relogio || HOJE;
  const atual = A.config.get('fin_bloqueio_ate') || null;
  let esperado = null;
  let valor = null;
  if (cmd.rota === 'config.salvar') {
    const v = d.valores || {};
    if (!Object.prototype.hasOwnProperty.call(v, 'fin_bloqueio_ate') || Object.keys(v).length !== 1) return [];
    valor = v.fin_bloqueio_ate || null;
    if (valor === atual) return [];
    esperado = valor && valor > hoje ? 'DATA_FUTURA' : !d.justificativa ? 'CAMPO_OBRIGATORIO' : 'OK';
  } else if (cmd.rota === 'financeiro.fechamento') {
    const marco = A.marco || null;
    if (['FECHAR', 'REABRIR'].indexOf(d.acao) < 0) esperado = 'VALOR_FORA_DA_LISTA';
    else if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(d.mes || '')) esperado = 'FORMATO_INVALIDO';
    else if (d.acao === 'FECHAR') {
      valor = fimDoMes(d.mes);
      esperado = atual && atual >= valor ? 'JA_FECHADO' : valor > hoje ? 'DATA_FUTURA' : !d.justificativa ? 'CAMPO_OBRIGATORIO' : 'OK';
    } else {
      const vespera = somaDias(d.mes + '-01', -1);
      valor = !marco || vespera < marco ? null : vespera;
      esperado = !atual || atual < d.mes + '-01' ? 'PERIODO_ABERTO' : !d.justificativa ? 'CAMPO_OBRIGATORIO' : 'OK';
    }
  } else return [];
  // Com uma importação em curso, todo comando de negócio é recusado antes (desenho-base 16.8).
  if (A.emCurso.length && !r.ok && r.error.code === 'CONFLICT') return [];
  const out = [];
  if (esperado === 'OK') {
    if (!r.ok) return [falha('FECHAMENTO:RECUSADO', cmd.rota + ' ' + JSON.stringify(d) + ' recusado: ' + r.error.code + ' ' + r.error.message)];
    if ((S.config.get('fin_bloqueio_ate') || null) !== valor) out.push(falha('FECHAMENTO:DATA', cmd.rota + ' ' + JSON.stringify(d) + ': fechado até ' + S.config.get('fin_bloqueio_ate') + ', esperado ' + valor));
    const aud = S.t.AUDITORIA.filter((l) => l.entidade === 'CONFIGURACOES' && l.entity_id === 'fin_bloqueio_ate' && l.campo === 'valor' && !A.t.AUDITORIA.some((x) => x.audit_id === l.audit_id));
    if (aud.length !== 1 || aud[0].justificativa !== d.justificativa || (aud[0].valor_anterior || null) !== atual || (aud[0].valor_novo || null) !== valor) out.push(falha('FECHAMENTO:AUDITORIA', 'a mudança do fechamento sem a auditoria certa: ' + JSON.stringify(aud)));
    contar(cmd.rota === 'config.salvar' ? 'fechamento: parâmetro aceito' : 'fechamento: ' + d.acao.toLowerCase() + ' aceito');
    return out;
  }
  if (r.ok) return [falha('FECHAMENTO:ACEITO', cmd.rota + ' ' + JSON.stringify(d) + ' aceito, esperada a recusa ' + esperado + ' (fechado até ' + atual + ')')];
  const cods = (r.error.details || []).map((x) => x.codigo);
  if (cods.indexOf(esperado) < 0) out.push(falha('FECHAMENTO:CODIGO', cmd.rota + ' ' + JSON.stringify(d) + ' recusado com ' + JSON.stringify(cods) + ', esperado ' + esperado));
  contar('fechamento: recusa ' + esperado);
  return out;
}

/**
 * Fase 4, E4.7 (CONTRATOS, seção 59): os alertas financeiros de `alerta.listar` contra o modelo das linhas cruas — os títulos em
 * aberto hoje (as parcelas ABERTA dos lançamentos que valem, com competência até hoje, fora o histórico e as deduções retidas pelo
 * comprador) vencidos e a vencer em `alerta_parcela_a_vencer_dias`, com os valores; o saldo projetado pelo saldo inicial, os
 * pagamentos e as parcelas em aberto (o primeiro dia negativo); o rateio desatualizado = os lançamentos dos achados BASE_RATEIO da
 * verificação de integridade do passo; e nenhum lançamento sem conta no plano.
 */
function oraculoAlertas(sis, S) {
  const r = sis.api('alerta.listar', {});
  if (!r.ok) return [falha('ALERTAS:RECUSA', 'alerta.listar recusado: ' + r.error.code + ' ' + r.error.message)];
  const al = new Map(r.data.alertas.filter((a) => a.grupo === 'FINANCEIRO').map((a) => [a.codigo, a]));
  const out = [];
  const lancs = new Map(S.t.FINANCEIRO.filter((f) => S.vig.get(f.event_id) && !(S.ev.get(f.event_id) || {}).pre_marco_zero && f.data_competencia <= HOJE).map((f) => [f.financial_id, f]));
  const dias = Number(S.config.get('alerta_parcela_a_vencer_dias') || 7);
  const ate = somaDias(HOJE, dias);
  const modelo = { PARCELA_VENCIDA: [], PARCELA_A_VENCER: [] };
  const valores = { PARCELA_VENCIDA: [0, 0], PARCELA_A_VENCER: [0, 0] };
  S.t.PARCELAS.forEach((p) => {
    const f = lancs.get(p.financial_id);
    if (!f || p.status !== 'ABERTA' || f.retida_pelo_comprador === true || f.retida_pelo_comprador === 'S') return;
    const k = p.data_vencimento < HOJE ? 'PARCELA_VENCIDA' : dias > 0 && p.data_vencimento <= ate ? 'PARCELA_A_VENCER' : null;
    if (!k) return;
    modelo[k].push(p.parcela_id);
    valores[k][f.tipo === 'RECEITA' ? 1 : 0] += p.valor;
  });
  Object.keys(modelo).forEach((k) => {
    const a = al.get(k);
    const ids = a ? a.ids.slice().sort() : [];
    if (JSON.stringify(ids) !== JSON.stringify(modelo[k].slice().sort())) out.push(falha('ALERTAS:' + k, k + ': o alerta traz ' + ids.length + ' títulos e o modelo das linhas cruas, ' + modelo[k].length));
    else if (a && (a.a_pagar !== valores[k][0] || a.a_receber !== valores[k][1])) out.push(falha('ALERTAS:' + k + ':VALOR', k + ': ' + a.a_pagar + '/' + a.a_receber + ' no alerta × ' + valores[k].join('/') + ' no modelo'));
    if (a) contar('alertas: ' + (k === 'PARCELA_VENCIDA' ? 'títulos vencidos' : 'títulos a vencer') + ' conferidos');
  });
  // O saldo projetado (07, seção 2.1: o saldo só com o saldo inicial informado; a mesma conta do fluxo de caixa).
  const v0 = S.config.get('caixa_saldo_inicial');
  const d0 = S.config.get('caixa_saldo_inicial_data');
  const neg = al.get('SALDO_PROJETADO_NEGATIVO');
  const naoAval = (r.data.nao_avaliados || []).some((x) => x.codigo === 'SALDO_PROJETADO_NEGATIVO');
  if (v0 === undefined || v0 === null || v0 === '' || !d0 || somaDias(d0, -1) > HOJE) {
    // Sem o saldo inicial: "não avaliado" só com algo a pagar de hoje em diante (uma parcela de despesa em aberto que vence).
    const aPagar = S.t.PARCELAS.some((p) => { const f = lancs.get(p.financial_id); return f && f.tipo === 'DESPESA' && p.status === 'ABERTA' && p.data_vencimento >= HOJE; });
    if (naoAval !== aPagar || neg) out.push(falha('ALERTAS:SALDO_SEM_INICIAL', 'sem o saldo inicial, o saldo projetado ' + (aPagar ? 'deveria' : 'não deveria') + ' ir para os não avaliados' + (neg ? ' (e veio o alerta)' : '')));
  } else {
    let saldo = Math.round(Number(String(v0).replace(',', '.')) * 100);
    S.t.PARCELAS.forEach((p) => {
      const f = lancs.get(p.financial_id);
      if (f && p.status === 'LIQUIDADA' && p.data_pagamento >= d0 && p.data_pagamento <= HOJE) saldo += (f.tipo === 'RECEITA' ? 1 : -1) * p.valor_pago;
    });
    const futuros = new Map();
    S.t.PARCELAS.forEach((p) => {
      const f = lancs.get(p.financial_id);
      if (f && p.status === 'ABERTA' && p.data_vencimento >= HOJE) futuros.set(p.data_vencimento, (futuros.get(p.data_vencimento) || 0) + (f.tipo === 'RECEITA' ? 1 : -1) * p.valor);
    });
    // Revisão da Fase 4, rodada 1 (achado 15): os vencidos em aberto entram como devidos hoje; o primeiro ponto é o fim de hoje.
    S.t.PARCELAS.forEach((p) => {
      const f = lancs.get(p.financial_id);
      if (f && p.status === 'ABERTA' && p.data_vencimento < HOJE) saldo += (f.tipo === 'RECEITA' ? 1 : -1) * p.valor;
    });
    saldo += futuros.get(HOJE) || 0;
    let primeiro = saldo < 0 ? { data: HOJE, saldo } : null;
    Array.from(futuros.keys()).filter((d) => d > HOJE).sort().forEach((d) => { saldo += futuros.get(d); if (!primeiro && saldo < 0) primeiro = { data: d, saldo }; });
    if (S.t.PARCELAS.some((p) => { const f = lancs.get(p.financial_id); return f && p.status === 'ABERTA' && p.data_vencimento < HOJE; })) contar('alertas: saldo projetado com os vencidos');
    if (naoAval) out.push(falha('ALERTAS:SALDO_NAO_AVALIADO', 'com o saldo inicial informado, o saldo projetado não foi avaliado'));
    else if (!!primeiro !== !!neg || (primeiro && (neg.data !== primeiro.data || neg.saldo !== primeiro.saldo))) out.push(falha('ALERTAS:SALDO_PROJETADO', 'saldo projetado: alerta ' + JSON.stringify(neg ? { data: neg.data, saldo: neg.saldo } : null) + ' × modelo ' + JSON.stringify(primeiro)));
    contar('alertas: saldo projetado conferido');
    if (primeiro) contar('alertas: saldo projetado negativo');
  }
  // O rateio desatualizado: os lançamentos dos achados BASE_RATEIO da verificação deste passo (a mesma regra, outro caminho).
  const integ = sis.ultimaIntegridade;
  if (integ && !integ.truncado) {
    const fins = new Set();
    integ.achados.filter((a) => a.checagem === 'BASE_RATEIO').forEach((a) => {
      const rat = a.tabela === 'RATEIOS' ? S.t.RATEIOS.find((x) => x.rateio_id === a.id) : a.tabela === 'ALOCACOES_FINANCEIRAS' ? S.t.RATEIOS.find((x) => x.rateio_id === (S.t.ALOCACOES_FINANCEIRAS.find((y) => y.alloc_id === a.id) || {}).rateio_id) : null;
      if (rat) fins.add(rat.financial_id);
    });
    const a = al.get('RATEIO_DESATUALIZADO');
    const ids = a ? a.ids.slice().sort() : [];
    if (JSON.stringify(ids) !== JSON.stringify(Array.from(fins).sort())) out.push(falha('ALERTAS:RATEIO_DESATUALIZADO', 'rateio desatualizado: o alerta traz ' + JSON.stringify(ids) + ' e a verificação acusa ' + JSON.stringify(Array.from(fins))));
    if (a) contar('alertas: rateio desatualizado conferido');
  }
  const contas = new Set(S.t.PLANO_CONTAS.map((c) => c.conta_id));
  const semConta = S.t.FINANCEIRO.filter((f) => S.vig.get(f.event_id) && (!f.conta_id || !contas.has(f.conta_id))).map((f) => f.financial_id).sort();
  const sc = al.get('LANCAMENTO_SEM_CONTA');
  if (JSON.stringify(sc ? sc.ids.slice().sort() : []) !== JSON.stringify(semConta)) out.push(falha('ALERTAS:LANCAMENTO_SEM_CONTA', 'lançamento sem conta: ' + JSON.stringify(sc ? sc.ids : []) + ' × ' + JSON.stringify(semConta)));
  contar('alertas: conferidos');
  out.push(...oraculoAlertasConsolidados(sis, S, r.data));
  return out;
}

/**
 * Fase 5, E5.4 (CONTRATOS, seção 77): a lista consolidada de alerta.listar — a forma (tipo, título, gravidade, data de referência,
 * contagem, texto, ação), a ordem (gravidade e, nela, a data mais antiga primeiro), sem duplicata (um código numa lista só), a
 * contagem do servidor e nada visto (o fuzz não marca o "já vi"); e a fonte única: o pasto acima da capacidade = os cartões de
 * pasto.listar, os sanitários = sanidade.agenda, o estoque abaixo do mínimo = o modelo das linhas cruas, o sem pesagem só com
 * animais ativos sem pesagem dentro do limite; a cada 4 conferências, dashboard.obter com os alertas = alerta.listar.
 */
function oraculoAlertasConsolidados(sis, S, l) {
  const out = [];
  const GRAV = ['ALTA', 'MEDIA', 'BAIXA'];
  const f = (cod, msg) => out.push(falha('ALERTAS5:' + cod, msg));
  const dataOk = (d) => d === null || /^\d{4}-\d{2}-\d{2}$/.test(d);
  l.alertas.forEach((a) => {
    if (a.tipo !== a.codigo || !a.titulo || !GRAV.includes(a.gravidade) || a.contagem !== a.n || !a.mensagem || !a.acao || !a.acao.rota || !a.acao.rotulo || !dataOk(a.data_referencia)) f('FORMA', a.codigo + ': ' + JSON.stringify(a).slice(0, 400));
    if (a.ciente !== false || a.pode_ciencia !== (a.gravidade !== 'ALTA')) f('CIENCIA', a.codigo + ': ciente ' + a.ciente + ', pode ' + a.pode_ciencia);
    if (Array.isArray(a.ids) && a.ids.length && a.ids.length !== a.n) f('CONTAGEM', a.codigo + ': n ' + a.n + ' × ' + a.ids.length + ' itens');
  });
  l.nao_avaliados.forEach((a) => {
    if (a.tipo !== a.codigo || !GRAV.includes(a.gravidade) || !a.motivo || !a.mensagem || !a.acao || !a.acao.rota || a.ciente !== false || a.pode_ciencia !== true) f('FORMA_NAO_AVALIADO', JSON.stringify(a).slice(0, 400));
  });
  const chave = (a) => GRAV.indexOf(a.gravidade) + ':' + (a.data_referencia === null ? '9999-12-31' : a.data_referencia);
  for (let i = 1; i < l.alertas.length; i++) {
    if (chave(l.alertas[i - 1]) > chave(l.alertas[i])) f('ORDEM', l.alertas.map((a) => a.codigo + '/' + a.gravidade + '/' + a.data_referencia).join(', '));
  }
  const cods = l.alertas.map((a) => a.codigo);
  const naos = l.nao_avaliados.map((a) => a.codigo);
  if (new Set(cods).size !== cods.length || new Set(naos).size !== naos.length || cods.some((c) => naos.includes(c))) f('DUPLICATA', cods.join(',') + ' | ' + naos.join(','));
  const por = { ALTA: 0, MEDIA: 0, BAIXA: 0 };
  l.alertas.forEach((a) => { por[a.gravidade] += 1; });
  const cont = { alertas: cods.length, nao_avaliados: naos.length, vistos: 0, pendentes: cods.length + naos.length, por_gravidade: por };
  if (JSON.stringify(l.contagem) !== JSON.stringify(cont)) f('CONTAGEM_GERAL', JSON.stringify(l.contagem) + ' × ' + JSON.stringify(cont));
  const al = new Map(l.alertas.map((a) => [a.codigo, a]));
  const idsDe = (cod) => (al.get(cod) ? al.get(cod).ids.slice().sort() : []);
  const igual = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  // O pasto acima da capacidade: os cartões da lista de pastos de hoje (a mesma lotação).
  const pl = sis.api('pasto.listar', {});
  if (!pl.ok) f('PASTO:RECUSA', JSON.stringify(pl.error).slice(0, 300));
  else {
    const acima = pl.data.filter((c) => c.acima_da_capacidade && (c.acima_da_capacidade.cabecas === true || c.acima_da_capacidade.ua_ha === true)).map((c) => c.pasture_id).sort();
    if (!igual(idsDe('PASTO_ACIMA_DA_CAPACIDADE'), acima)) f('PASTO', 'pasto acima da capacidade: alerta ' + JSON.stringify(idsDe('PASTO_ACIMA_DA_CAPACIDADE')) + ' × lista de pastos ' + JSON.stringify(acima));
    if (acima.length) contar('alertas consolidados: pasto acima da capacidade conferido');
  }
  // Os sanitários: a agenda de hoje (vencidos, próximos, carência).
  const ag = sis.api('sanidade.agenda', {});
  if (!ag.ok) f('AGENDA:RECUSA', JSON.stringify(ag.error).slice(0, 300));
  else if (!ag.data.motivo) {
    const anim = (sit) => Array.from(new Set(ag.data.pendencias.filter((p) => p.situacao === sit).map((p) => p.animal_id))).sort();
    const car = Array.from(new Set(ag.data.carencia.map((c) => c.animal_id))).sort();
    const venc = anim('VENCIDA');
    if (!igual(idsDe('SANITARIO_VENCIDO'), venc)) f('SANITARIO_VENCIDO', 'alerta ' + idsDe('SANITARIO_VENCIDO').length + ' × agenda ' + venc.length);
    if (!igual(idsDe('SANITARIO_PROXIMO'), anim('PROXIMA'))) f('SANITARIO_PROXIMO', 'alerta ' + idsDe('SANITARIO_PROXIMO').length + ' × agenda ' + anim('PROXIMA').length);
    if (!igual(idsDe('EM_CARENCIA'), car)) f('EM_CARENCIA', 'alerta ' + idsDe('EM_CARENCIA').length + ' × agenda ' + car.length);
    const sv = al.get('SANITARIO_VENCIDO');
    if (sv && sv.data_referencia !== ag.data.pendencias.filter((p) => p.situacao === 'VENCIDA').map((p) => p.vencimento).sort()[0]) f('SANITARIO_DATA', 'data de referência ' + sv.data_referencia);
    if (venc.length || car.length) contar('alertas consolidados: sanitários × agenda conferidos');
  }
  // O estoque abaixo do mínimo pelas linhas cruas (o saldo projetado e o mínimo do produto).
  const num = (v) => typeof v === 'number' && isFinite(v);
  const baixos = (S.t.PRODUTOS || []).filter((p) => p.controla_estoque === true && num(p.estoque_atual) && num(p.estoque_minimo) && p.estoque_atual < p.estoque_minimo).map((p) => p.product_id).sort();
  if (!igual(idsDe('ESTOQUE_ABAIXO_DO_MINIMO'), baixos)) f('ESTOQUE', 'alerta ' + JSON.stringify(idsDe('ESTOQUE_ABAIXO_DO_MINIMO')) + ' × modelo ' + JSON.stringify(baixos));
  if (baixos.length) contar('alertas consolidados: estoque abaixo do mínimo conferido');
  // O sem pesagem: só animal ativo, sem pesagem ou com a última pesagem fora do limite.
  const limite = Number(S.config.get('alerta_sem_pesagem_dias') || 180);
  const dias = (de, ate) => Math.round((Date.parse(ate + 'T00:00:00Z') - Date.parse(de + 'T00:00:00Z')) / 86400000);
  idsDe('SEM_PESAGEM').forEach((id) => {
    const a = S.animais.get(id);
    if (!a || a.situacao_cadastral !== 'ATIVO' || (a.data_ultima_pesagem && dias(a.data_ultima_pesagem, HOJE) <= limite)) f('SEM_PESAGEM', id + ': ' + (a ? a.situacao_cadastral + ', pesado em ' + a.data_ultima_pesagem : 'desconhecido'));
  });
  if (al.get('SEM_PESAGEM')) contar('alertas consolidados: sem pesagem conferido');
  // O Início pede o painel com os alertas numa leitura só: a mesma lista.
  sis.conferenciasConsolidadas = (sis.conferenciasConsolidadas || 0) + 1;
  if (sis.conferenciasConsolidadas % 4 === 1) {
    const d = sis.api('dashboard.obter', { com_alertas: true });
    const semHora = (x) => Object.assign({}, x, { geradoEm: null });
    if (!d.ok) f('PAINEL:RECUSA', JSON.stringify(d.error).slice(0, 300));
    else if (!igual(semHora(d.data.alertas), semHora(l))) f('PAINEL', 'dashboard.obter com_alertas difere de alerta.listar');
    else contar('alertas consolidados: painel com os alertas = alerta.listar');
  }
  contar('alertas consolidados: conferidos');
  return out;
}

/** O passo do oráculo da correção (gerador à parte: as sequências das sementes não mudam), ou null. */
function escolherCorrecao(S, rc, k) {
  const x = rc();
  if (k < 3 || x > 0.12) return null;
  return { semente: Math.floor(rc() * 1e9), b4: rc() < 0.4 };
}
const tipoEChave = (e) => e.event_type + (e.event_subtype ? '/' + e.event_subtype : '');
/** As parcelas que valem dos lançamentos de um evento, cada uma com a chave sem identificador (o lançamento pela ordem, a conta). */
function parcelasDoEventoModelo(S, eid) {
  const fins = S.t.FINANCEIRO.filter((f) => f.event_id === eid).sort((a, b) => cmp([a.natureza, a.conta_id || '', String(a.valor).padStart(14, '0')].join('|'), [b.natureza, b.conta_id || '', String(b.valor).padStart(14, '0')].join('|')));
  const out = [];
  // A forma de pagamento entra na chave (revisão da Fase 4, rodada 3, achado 16; semente 77700107): as gêmeas de uma baixa em parte
  // desfeita (o mesmo valor e vencimento, em aberto) diferem só pela forma, e a baixa sem forma fica com a forma da parcela.
  fins.forEach((f, i) => S.t.PARCELAS.filter((p) => p.financial_id === f.financial_id && p.status !== 'CANCELADA').forEach((p) => out.push({ p, f, chave: [i, f.conta_id || '', p.parcela_num, p.data_vencimento, p.valor, p.status, p.data_pagamento || '', p.forma_pagamento || ''].join('|') })));
  return out.sort((a, b) => cmp(a.chave, b.chave));
}
/**
 * O b1 depois do comando seguinte de caixa (revisão da Fase 4, rodada 2, achado 22): no estado com a correção sem mudança aceita,
 * o comando sobre uma parcela do substituto; no estado sem ela (`foto1`), o mesmo comando sobre a parcela correspondente do
 * original; nos dois, os títulos e o fluxo nas datas do registro, de cada pagamento e de hoje, sem os identificadores. O estado
 * fica o de `foto1`.
 */
function b1DepoisDoSeguinte(sis, S, e, novo, foto1, plano, contexto, k, i) {
  const rnd = aleatorio((plano.semente + 7919 * (i + 1)) % 2147483647);
  const ps0 = parcelasDoEventoModelo(S, e.event_id);
  if (!ps0.length) return [];
  const pagas = ps0.filter((x) => x.p.status === 'LIQUIDADA');
  const abertas = ps0.filter((x) => x.p.status === 'ABERTA');
  let x0 = null;
  let cmd = null;
  if (pagas.length && (!abertas.length || rnd() < 0.6)) {
    x0 = pagas[Math.floor(rnd() * pagas.length)];
    cmd = (id) => ['parcela.desfazerBaixa', { parcela_id: id, justificativa: 'Conferência do extrato' }];
  } else if (abertas.length) {
    x0 = abertas[Math.floor(rnd() * abertas.length)];
    const de = x0.f.data_competencia > (S.marco || D0) ? x0.f.data_competencia : S.marco || D0;
    if (de > HOJE) return [];
    const dia = entreDatas(rnd, de, HOJE);
    cmd = (id) => ['parcela.baixar', { parcela_id: id, data_pagamento: dia, justificativa: 'Pago conforme o extrato' }];
  } else return [];
  const S2 = estado(tabelas(sis));
  const x2 = parcelasDoEventoModelo(S2, novo).find((y) => y.chave === x0.chave);
  if (!x2) return [falha('CORRECAO:B1:SEGUINTE:PARCELA', contexto + 'a parcela ' + x0.chave + ' do original não tem a correspondente no substituto (' + parcelasDoEventoModelo(S2, novo).map((y) => y.chave).join('; ') + ')')];
  const datas = Array.from(new Set([e.event_date, HOJE].concat(S.t.PARCELAS.filter((p) => p.data_pagamento).map((p) => p.data_pagamento)).concat(S.t.PARCELAS.filter((p) => p.created_at).map((p) => diaNoFuso(String(p.created_at)))))).filter((d) => d >= (S.marco || D0) && d <= HOJE).sort();
  const escolhidas = datas.length > 6 ? alguns(rnd, datas, 6).sort() : datas;
  const numeros = (troca) => escolhidas.map((D) => bateriaTempo(sis, { D, animais: [], amostra: [], pastos: [], estacoes: [], categoria: null, fichas: {} }, { grupos: new Set(['fluxo', 'tit']), semIds: true })
    .map((u) => Object.assign({}, u, { valor: semIdsDeLinha(troca ? trocarIds(u.valor, troca) : u.valor) })));
  const extra = (c) => ({ idempotencyKey: 'seg-' + c + '-' + k + '-' + i, avisosAceitos: AVISOS.concat(['PERIODO_BLOQUEADO']) });
  const comJust = (d) => Object.assign({}, d, { justificativa_aviso: 'Conferido com o pecuarista' });
  const [rota, d2] = cmd(x2.p.parcela_id);
  const rc = sis.api(rota, comJust(d2), extra('c'));
  const comCorrecao = rc.ok ? numeros(new Map([[novo, e.event_id]])) : null;
  sis.gas.estado.restaurar(foto1);
  const [, d0] = cmd(x0.p.parcela_id);
  const rs = sis.api(rota, comJust(d0), extra('s'));
  const semCorrecao = rs.ok ? numeros(null) : null;
  sis.gas.estado.restaurar(foto1);
  const out = [];
  if (rc.ok !== rs.ok) {
    out.push(falha('CORRECAO:B1:SEGUINTE:RECUSA', contexto + rota + ' ' + (rc.ok ? 'aceito' : 'recusado (' + rc.error.code + ' ' + rc.error.message + ')') + ' com a correção e ' + (rs.ok ? 'aceito' : 'recusado (' + rs.error.code + ' ' + rs.error.message + ')') + ' sem ela'));
    return out;
  }
  if (!rc.ok) { contar('correção: comando seguinte de caixa recusado nos dois caminhos'); return out; }
  let n = 0;
  escolhidas.forEach((D, j) => {
    const m1 = new Map(comCorrecao[j].map((u) => [u.chave, u]));
    semCorrecao[j].forEach((u) => {
      const x = m1.get(u.chave);
      const d = primeiraDiferenca(u.valor, x ? x.valor : undefined, u.chave);
      if (d && n++ < 2) out.push(falha('CORRECAO:B1:SEGUINTE:' + u.grupo, contexto + 'depois de ' + rota + ', a consulta em ' + D + ' difere com e sem a correção: ' + d.caminho + ' ' + curto(d.antes) + ' (sem) → ' + curto(d.depois) + ' (com)'));
    });
  });
  contar('correção: comando seguinte de caixa conferido com e sem a correção (' + rota + ')');
  if (S.t.PARCELAS.some((p) => p.parcela_origem_id && fatosDoLancamento(S, p.financial_id, e.event_id))) contar('correção: comando seguinte de caixa com título dividido');
  return out;
}
const fatosDoLancamento = (S, fid, eid) => S.t.FINANCEIRO.some((f) => f.financial_id === fid && f.event_id === eid);
/** O oráculo inteiro num passo: os cadastros mudados, as correções sem mudança e o estado de volta ao do passo. */
function oraculoCorrecao(sis, S0, k, plano) {
  if (S0.emCurso.length) return [];
  const rnd = aleatorio(plano.semente);
  const foto0 = sis.gas.estado.salvar();
  const out = [];
  try {
    const mudancas = mudarCadastros(sis, S0, rnd, k);
    const t = tabelas(sis);
    const S = estado(t);
    const vig = S.t.EVENTOS.filter((e) => S.vig.get(e.event_id) && e.event_type !== 'ESTORNO');
    const porTipo = new Map();
    vig.forEach((e) => { const t2 = tipoEChave(e); if (!porTipo.has(t2)) porTipo.set(t2, []); porTipo.get(t2).push(e); });
    const tipos = Array.from(porTipo.keys()).sort();
    const alvos = alguns(rnd, tipos, 4).map((t2) => sorteio(rnd, porTipo.get(t2)));
    const foto1 = sis.gas.estado.salvar();
    const antesCad = cadastrosProjetados(S, null);
    let b4feito = !plano.b4;
    const casos = [];
    alvos.forEach((e) => entradasSemMudanca(sis, e).forEach((ent) => casos.push({ e, ent })));
    casos.forEach(({ e, ent }, i) => {
      if (ent.erro) { out.push(falha('CORRECAO:ENTRADA', 'o servidor não deu a entrada da correção de ' + tipoEChave(e) + ': ' + ent.erro)); return; }
      const contexto = 'a correção sem mudança (entrada ' + ent.origem + ') de ' + tipoEChave(e) + ' de ' + e.event_date + ' depois de: ' + (mudancas.join('; ') || 'nada') + ' — ';
      const datas = !b4feito ? [HOJE].concat(e.event_date >= (S.marco || D0) && e.event_date < HOJE ? [e.event_date] : []) : [];
      // As chaves em ordem (o mesmo trocarIds dos valores de depois, sem troca).
      const bat0 = datas.map((D) => bateriaCorrecao(sis, S, D).map((u) => Object.assign({}, u, { valor: semIdsDeLinha(u.valor) })));
      const dados = Object.assign(ent.dados, { event_id: e.event_id, justificativa: 'Conferido de novo' });
      const r = corrigirAceitando(sis, dados, 'corr-' + k + '-' + i);
      if (!r.ok) {
        if (r.error && r.error.code === 'INTERNAL') out.push(falha('CORRECAO:INTERNO', contexto + r.error.message));
        else if (!recusaDocumentada(S, e, r)) out.push(falha('CORRECAO:B1:RECUSA:' + tipoEChave(e), contexto + 'recusada: ' + r.error.code + ' ' + JSON.stringify((r.error.details || []).map((d) => d.codigo + ': ' + d.mensagem)).slice(0, 700)));
        else contar('correção: recusa documentada da correção sem mudança');
        sis.gas.estado.restaurar(foto1);
        return;
      }
      contar('correção: sem mudança aceita');
      contar('correção: sem mudança aceita (' + ent.origem + ')');
      const S2 = estado(tabelas(sis));
      const novo = r.data.event_id;
      const a = fatosDoEvento(S, e.event_id);
      const b = fatosDoEvento(S2, novo);
      Object.keys(a).forEach((aba) => {
        const d = primeiraDiferenca(a[aba], b[aba], aba);
        if (d) out.push(falha('CORRECAO:B1:' + tipoEChave(e) + ':' + aba, contexto + 'o fato gravado mudou: ' + d.caminho + ' ' + curto(d.antes) + ' → ' + curto(d.depois)));
      });
      const dOutros = diferencasDeMapa(outrosRegistros(S, [e.event_id]), outrosRegistros(S2, [e.event_id, novo]));
      dOutros.slice(0, 1).forEach((x) => out.push(falha('CORRECAO:B1:OUTROS', contexto + 'outro registro mudou: ' + x.k + ' ' + curto(x.antes) + ' → ' + curto(x.depois))));
      diferencasDeMapa(antesCad, cadastrosProjetados(S2, [e.event_id, novo])).slice(0, 1).forEach((x) => out.push(falha('CORRECAO:B1:PROJECAO', contexto + x.k + ' mudou: ' + curto(x.antes) + ' → ' + curto(x.depois))));
      if (datas.length) {
        b4feito = true;
        // Os identificadores do substituto nas respostas (o evento da entrada, da saída, da pesagem) são os do original.
        const troca = new Map([[novo, e.event_id]]);
        datas.forEach((D, j) => {
          const bat1 = bateriaCorrecao(sis, S2, D).map((u) => Object.assign({}, u, { valor: semIdsDeLinha(trocarIds(u.valor, troca)) }));
          const m1 = new Map(bat1.map((u) => [u.chave, u]));
          let n = 0;
          bat0[j].forEach((u) => {
            const x = m1.get(u.chave);
            const d = primeiraDiferenca(u.valor, x ? x.valor : undefined, u.chave);
            if (d && n++ < 2) out.push(falha('CORRECAO:B4:' + u.grupo, contexto + 'a consulta em ' + D + ' mudou: ' + d.caminho + ' ' + curto(d.antes) + ' → ' + curto(d.depois)));
          });
          contar('correção: consultas conferidas depois da correção sem mudança', bat0[j].length);
        });
      }
      // (b1 depois do comando seguinte; revisão da Fase 4, rodada 2, achado 22) O mesmo comando de caixa nos dois caminhos — com a
      // correção sem mudança e sem ela: desfazer a baixa de uma parcela do registro, ou dar a baixa numa aberta com outro dia — e
      // os títulos e o fluxo de datas passadas iguais. A correção sem mudança não muda nada, também depois do comando seguinte. Depois
      // do b4 (que consulta o estado com a correção); o estado fica o de `foto1`.
      out.push.apply(out, b1DepoisDoSeguinte(sis, S, e, novo, foto1, plano, contexto, k, i));
      sis.gas.estado.restaurar(foto1);
    });
    // (b2, b3) A mudança de um campo, nos mesmos eventos, pela entrada do servidor (Correcao.montar).
    casos.filter((x) => x.ent.origem === 'servidor' && !x.ent.erro).forEach(({ e, ent }, i) => {
      const mu = mudancaDeUmCampo(S, e, ent, rnd, sis);
      if (!mu) return;
      const contexto = 'a correção de ' + mu.rotulo + ' de ' + tipoEChave(e) + ' de ' + e.event_date + ' depois de: ' + (mudancas.join('; ') || 'nada') + ' — ';
      const r = corrigirAceitando(sis, { event_id: e.event_id, justificativa: 'Um campo corrigido', mudanca: mu.mudanca }, 'corr1-' + k + '-' + i);
      if (!r.ok) {
        if (r.error && r.error.code === 'INTERNAL') out.push(falha('CORRECAO:INTERNO', contexto + r.error.message));
        // A data nova pode valer menos que a de antes (o animal ainda não estava, a contagem do estoque, o período fechado):
        // a recusa com o motivo é do desenho. As demais mudanças de um campo não têm por que ser recusadas.
        // Tirar um dos dados de um animal pode quebrar uma regra entre campos (o dado e a certeza dele): a recusa com o motivo
        // é do desenho; a dose por kg nova pode pedir o peso que falta (SEM_PESO), estourar o estoque (o aviso que bloqueia) ou
        // mudar a quantidade que saiu do frasco antes de uma contagem do estoque (CONTAGEM_POSTERIOR: o saldo de um dia contado
        // não muda; CONTRATOS, seções 44 e 50.5).
        // Fase 4, E4.7 (achado do teste aleatório no oráculo, fora da etapa; semente 10400007): tirar o pai de uma correção de cadastro
        // que, no mesmo evento, trocou o sexo do pai de antes devolveria ao animal um pai fêmea — a recusa da genealogia
        // (CONFLICT REFERENCIA_GENEALOGICA, com o caminho) é do desenho (RN-008).
        else if (mu.tirar && r.error.code === 'CONFLICT' && (r.error.details || []).length && r.error.details.every((x) => x.codigo === 'REFERENCIA_GENEALOGICA')) contar('correção: tirar o dado recusado pela genealogia');
        // Revisão da Fase 4, rodada 3 (semente 13000204 da leva): tirar o nascimento corrigido devolve o nascimento de antes, depois de
        // uma chegada lançada com o corrigido; a trava recusa a linha do tempo impossível (a chegada antes do nascimento).
        else if (mu.tirar && mu.tirar.campo === 'data_nascimento' && r.error.code === 'CONFLICT' && (r.error.details || []).length && r.error.details.every((x) => x.codigo === 'INTEGRIDADE_LINHA_DO_TEMPO' && /antes do nascimento/.test(x.mensagem))) contar('correção: tirar o nascimento recusado pela linha do tempo');
        else if (!mu.data && !(mu.tirar && r.error.code === 'VALIDATION') && !(mu.doseKg && (r.error.code === 'VALIDATION' || soContagemPosterior(r))) && !recusaDocumentada(S, e, r)) out.push(falha('CORRECAO:B2:RECUSA:' + tipoEChave(e), contexto + 'recusada: ' + r.error.code + ' ' + JSON.stringify((r.error.details || []).map((d) => d.codigo + ': ' + d.mensagem)).slice(0, 700)));
        else if (mu.doseKg && soContagemPosterior(r)) contar('correção: dose por kg recusada pela contagem do estoque posterior');
        sis.gas.estado.restaurar(foto1);
        return;
      }
      contar('correção: mudança de um campo aceita' + (mu.data ? ' (a data)' : ''));
      const S2 = estado(tabelas(sis));
      const a = fatosDoEvento(S, e.event_id);
      const b = fatosDoEvento(S2, r.data.event_id);
      const erroB = (m) => out.push(falha((mu.data ? 'CORRECAO:B3:' : 'CORRECAO:B2:') + tipoEChave(e), contexto + 'mudou ' + m));
      if (mu.data) { congeladosNaData(S, e, a, b, mu.data, erroB, { sis, S2 }); dosesDigitadasFicam(sis, e, a, b, erroB); }
      else if (mu.doseKg) {
        // A dose por kg muda a dose proposta pelo peso (e a quantidade e o custo dela); a digitada e o resto da aplicação ficam.
        dosesDigitadasFicam(sis, e, a, b, erroB);
        const fixos = ['produto_id', 'protocol_id', 'tipo_procedimento', 'nome_produto', 'fabricante', 'periodo_carencia_dias', 'data_aplicacao', 'data_proxima_aplicacao', 'data_fim_carencia', 'lote', 'validade', 'via_aplicacao', 'veterinario', 'observacoes'];
        const porA = (x) => x.SANIDADE.map((r0) => [r0.animal_id].concat(fixos.map((c0) => r0[c0]))).sort();
        if (JSON.stringify(porA(a)) !== JSON.stringify(porA(b))) erroB('a aplicação (o que não depende da dose) ' + curto(porA(a)) + ' → ' + curto(porA(b)));
        contar('correção: mudança da dose por kg aceita');
      } else if (mu.tirar) {
        // Fica a correção de cadastro sem o dado tirado: os outros dados, linha a linha, como estavam. A certeza apagada junto com o
        // dado tirado (o dado também apagado: CONTRATOS, seção 54, achado 12) sai com ele — com o dado de volta, a certeza dele fica
        // (achado do teste aleatório da E4.4, semente 9980092: o oráculo esperava a certeza apagada sem o dado).
        const DADO_DA_CERTEZA = { mae_confianca: 'mae_id', pai_confianca: 'pai_id', data_nascimento_confianca: 'data_nascimento' };
        const doTirado = (r0) => r0.animal_id === mu.tirar.animal_id && r0.campo === mu.tirar.campo;
        const tiradoApagado = a.AJUSTES.some((r0) => doTirado(r0) && norm(r0.valor_novo) === null);
        const fora = (r0) => doTirado(r0) || (tiradoApagado && r0.animal_id === mu.tirar.animal_id && DADO_DA_CERTEZA[r0.campo] === mu.tirar.campo && norm(r0.valor_novo) === null);
        const chave = (x) => x.AJUSTES.filter((r0) => !fora(r0)).map((r0) => [r0.animal_id, r0.campo, r0.valor_anterior, r0.valor_novo]).sort();
        if (JSON.stringify(chave(a)) !== JSON.stringify(chave(b)) || b.AJUSTES.some(fora)) erroB('os dados da correção de cadastro ' + curto(chave(a)) + ' → ' + curto(b.AJUSTES.map((r0) => [r0.animal_id, r0.campo, r0.valor_anterior, r0.valor_novo]).sort()));
        contar('correção: um dado tirado da correção de cadastro');
      } else {
        // Fora o campo e os derivados dele, nada muda (linha a linha, coluna a coluna).
        Object.keys(a).forEach((aba) => {
          const la = Array.isArray(a[aba]) ? a[aba] : [a[aba]];
          const lb = Array.isArray(b[aba]) ? b[aba] : [b[aba]];
          if (la.length !== lb.length) { out.push(falha('CORRECAO:B2:' + tipoEChave(e) + ':' + aba, contexto + aba + ' tinha ' + la.length + ' linha(s) e ficou com ' + lb.length)); return; }
          const limpa = (r0) => { const o = {}; Object.keys(r0 || {}).forEach((c) => { if (!mu.pode(aba, c, r0)) o[c] = r0[c]; }); return o; };
          const xa = la.map(limpa).sort(porJson);
          const xb = lb.map(limpa).sort(porJson);
          const dif = primeiraDiferenca(xa, xb, aba);
          if (dif) out.push(falha('CORRECAO:B2:' + tipoEChave(e) + ':' + aba, contexto + 'mudou o que não depende do campo: ' + dif.caminho + ' ' + curto(dif.antes) + ' → ' + curto(dif.depois)));
        });
      }
      sis.gas.estado.restaurar(foto1);
    });
  } catch (x) {
    out.push(falha('CORRECAO:EXCECAO', String(x && x.stack || x).slice(0, 1500)));
  } finally {
    sis.gas.estado.restaurar(foto0);
  }
  return out;
}

// ------------------------------------------------------------------ execução de um passo ----
const chaveDo = (k) => 'fz-' + k;
/**
 * Executa um comando concreto (passo k) e roda os oráculos. Devolve {falhas, r}.
 */
/**
 * Fase 4, E4.2: o título renegociado depois do registro (a parcela dividida, a baixa em parte, a baixa desfeita, que deixa a
 * forma do pagamento na parcela) não é mais o que o pedido original descreve: reenviá-lo como correção muda o título de
 * propósito (volta o vencimento, o valor ou a forma do pedido). A entrada do gerador deixa de ser "sem mudança" para esse
 * evento; a do servidor (evento.obter) continua conferida. Marcado logo depois do comando aceito, antes dos oráculos do passo.
 */
function marcarTituloMexido(sis, cmd, r, A, S) {
  if (!r || !r.ok || !/^parcela\.(baixar|desfazerBaixa|desdobrar)$/.test(cmd.rota)) return;
  const finsA = new Map(A.t.FINANCEIRO.map((f) => [f.financial_id, f]));
  const antes = new Map(A.t.PARCELAS.map((p) => [p.parcela_id, p]));
  S.t.PARCELAS.forEach((p) => {
    const p0 = antes.get(p.parcela_id);
    const mexeu = !p0 ? !!p.parcela_origem_id : (p0.status !== p.status && (p.status === 'CANCELADA' || p.status === 'ABERTA'));
    const f = mexeu ? finsA.get(p.financial_id) : null;
    const memo = f ? sis.specs.get(f.event_id) : null;
    if (memo) memo.tituloMexido = true;
  });
}
function executar(sis, k, cmd, antesT, opcoes) {
  const o = opcoes || {};
  const A = estado(antesT);
  const dv0 = sis.versao();
  const falhas = [];
  // Fase 3 (modo curral e tronco): o bloco leva a chave própria, guardada no rascunho antes do envio (`chaveFixa`).
  const chave = cmd.chaveFixa || (cmd.chaveDe !== undefined ? chaveDo(cmd.chaveDe) : chaveDo(k));
  if (cmd.rota === 'operacao.status') return executarStatus(sis, cmd, antesT, A, dv0, opcoes);
  // O bloco reenviado com a chave de um bloco já gravado (a resposta perdida) é o mesmo pedido: duplicado, com a resposta
  // do original. A expectativa vem do que este sistema gravou (vale também na sequência encolhida).
  const jaGravada = !!cmd.chaveFixa && sis.chavesGravadas.has(chave) && !cmd.outraChave;
  const extra = { idempotencyKey: chave, avisosAceitos: cmd.avisos || [] };
  if (cmd.dvVelha) extra.dataVersionEsperada = dv0 - 1;
  if (cmd.dvAtual) extra.dataVersionEsperada = dv0;
  let pedidos = [];
  let sim = null;
  if (cmd.simular && !cmd.dvVelha && /^evento\.(registrar|corrigir|estornar)$/.test(cmd.rota)) {
    sim = sis.api('evento.simular', { acao: cmd.rota.split('.')[1], dados: cmd.dados }, { avisosAceitos: cmd.avisos || [] });
  }
  let r;
  // Passada 2: o pedido feito num dia do passado (o cadastro guarda quando foi criado); as consultas dos oráculos, hoje.
  const naHora = (f) => { if (!cmd.relogio) return f(); const agora = sis.gas.clock.now; sis.gas.clock.now = Date.parse(cmd.relogio + 'T14:00:00Z'); try { return f(); } finally { sis.gas.clock.now = agora; } };
  // Fuzz das Fases 1 a 4, passada 2 (CONTRATOS, seção 62): os números do financeiro numa data, antes do comando que só mexe em
  // cadastro (comparados com os de depois dele).
  const numAntes = !o.semGlobal && soCadastro(cmd) && !cmd.reenvio && !cmd.outraChave && !cmd.dvVelha ? bateriaNumerica(sis, A, k) : null;
  // Revisão da Fase 4, rodada 3 (achados 7 e 11): o retrato do período fechado antes do comando de cadastro (a configuração, a
  // categoria, a correção do cadastro do animal), para a propriedade "sem o aviso aceito, número do fechado não muda".
  const fechadoAntes = !o.semGlobal && candidatoAoFechado(cmd) && !cmd.reenvio && !cmd.outraChave && !cmd.dvVelha ? retratoDoFechado(sis, A, cmd.relogio || HOJE) : null;
  // Revisão da Fase 4, rodada 4 (achado 1): as passagens encerradas no fechado antes do registro, da correção, do estorno e da importação.
  const passagensAntes = !o.semGlobal && candidatoAPassagem(cmd) && !cmd.reenvio && !cmd.outraChave && !cmd.dvVelha ? retratoPassagensFechadas(sis, A, cmd.relogio || HOJE) : null;
  // Revisão da Fase 4, rodada 5 (achado 6): o custo por pasto e o patrimônio por pasto e por categoria do fechado antes do registro, da
  // correção, do estorno e da importação (a transferência retroativa dentro do mês fechado).
  const pastosAntes = !o.semGlobal && candidatoAPassagem(cmd) && !cmd.reenvio && !cmd.outraChave && !cmd.dvVelha ? retratoPastosDoFechado(sis, A) : null;
  // Cota da Sheets API (CONTRATOS, seção 69): as requisições de cada envio, contadas no fake; o orçamento é conferido abaixo.
  const medidas = [];
  const medido = (f) => { const m = sis.gas.requisicoes.medir(f); medidas.push(m); return m.valor; };
  try {
    r = naHora(() => medido(() => sis.api(cmd.rota, cmd.dados, extra)));
  } catch (e) {
    return { falhas: [falha('EXCECAO', String(e && e.stack || e).slice(0, 1500))], r: null };
  }
  let depoisT = tabelas(sis);
  let conferida = false;
  if (!r.ok && r.error && r.error.code === 'NEEDS_CONFIRMATION') {
    falhas.push(...oraculoRecusa(sis, cmd, r, A, estado(depoisT), dv0, sis.versao(), chave));
    conferida = true;
    pedidos = Array.from(new Set((r.error.details || []).map((d) => d.codigo)));
    falhas.push(...oraculoPolitica(A, pedidos));
    if (cmd.aceitar) {
      conferida = false;
      const codigos = pedidos;
      // Passada 4: às vezes sem a justificativa do período fechado (a recusa CAMPO_OBRIGATORIO é o esperado).
      const dados = codigos.indexOf('PERIODO_BLOQUEADO') >= 0 && !semJustificativa(cmd) ? Object.assign({}, cmd.dados, { justificativa_aviso: 'Conferido com o pecuarista' }) : cmd.dados;
      r = naHora(() => medido(() => sis.api(cmd.rota, dados, Object.assign({}, extra, { avisosAceitos: (cmd.avisos || []).concat(codigos) }))));
      depoisT = tabelas(sis);
      if (!r.ok && r.error.code === 'NEEDS_CONFIRMATION') falhas.push(falha('AVISO:REPETIDO', 'aceitos os avisos, o comando pediu confirmação de novo: ' + JSON.stringify(r.error.details.map((d) => d.codigo))));
    }
  }
  const S = estado(depoisT);
  const dv1 = sis.versao();
  falhas.push(...oraculoCota(sis, cmd, r, medidas));
  marcarTituloMexido(sis, cmd, r, A, S);
  if (!r.ok) {
    if (!conferida) falhas.push(...oraculoRecusa(sis, cmd, r, A, S, dv0, dv1, chave));
    if (cmd.dvVelha && r.error.code !== 'CONFLICT') falhas.push(falha('VERSAO', 'com a versão velha, ' + r.error.code + ' ' + r.error.message));
    if (cmd.outraChave && r.error.code !== 'IDEMPOTENCY_MISMATCH') falhas.push(falha('REENVIO', 'a mesma chave com outro conteúdo foi recusada com ' + r.error.code + ', não IDEMPOTENCY_MISMATCH: ' + r.error.message));
    if (cmd.dvAtual && r.error.code === 'CONFLICT' && /mudaram desde que/.test(r.error.message)) falhas.push(falha('VERSAO:ATUAL', 'com a dataVersionEsperada atual (' + dv0 + '), o comando foi recusado como se os dados tivessem mudado'));
    falhas.push(...oraculoRecusaAbertura(sis, cmd, r, A));
  } else {
    if (cmd.dvVelha) falhas.push(falha('VERSAO', 'aceito com dataVersionEsperada velha'));
    if (cmd.outraChave) falhas.push(falha('REENVIO', 'a mesma chave com outro conteúdo foi aceita' + (r.meta && r.meta.duplicado ? ' como duplicada' : '')));
    else if (cmd.reenvio || jaGravada) {
      if (!r.meta.duplicado) falhas.push(falha('REENVIO', 'o reenvio com a mesma chave não foi tratado como duplicado'));
      if (dv1 !== dv0 || JSON.stringify(contagens(depoisT)) !== JSON.stringify(contagens(antesT))) falhas.push(falha('REENVIO', 'o reenvio duplicado gravou'));
      if (jaGravada) contar('bloco reenviado depois de gravado');
      if (jaGravada && r.data && r.data.event_id !== sis.chavesGravadas.get(chave)) falhas.push(falha('REENVIO', 'o bloco reenviado respondeu o evento ' + r.data.event_id + ', não o gravado com a chave (' + sis.chavesGravadas.get(chave) + ')'));
    } else if (r.meta && r.meta.duplicado) falhas.push(falha('REENVIO', 'comando novo tratado como duplicado'));
    else if (!r.meta || !r.meta.semAlteracao) {
      falhas.push(...oraculoEfeito(sis, cmd, r.data, A, S));
      // Revisão da Fase 4, rodada 4 (achado 1): a passagem encerrada no fechado só muda com o aviso aceito, qualquer que seja a data do
      // comando; o aviso pedido por ela não é à toa.
      let passagemMudou = false;
      if (passagensAntes && (S.config.get('fin_bloqueio_ate') || null) === passagensAntes.ate) {
        const pd = retratoPassagensFechadas(sis, S, cmd.relogio || HOJE);
        passagemMudou = !!pd && pd.s !== passagensAntes.s;
        // A política do aviso (o dono pode ignorá-lo: IGNORA, ou recusar o comando: BLOQUEIA).
        const polPer = politicaDe(A).PERIODO_BLOQUEADO || 'AVISA';
        if (passagemMudou && polPer === 'BLOQUEIA') falhas.push(falha('PERIODO:BLOQUEIA', cmd.rota + ' aceito com a política BLOQUEIA mudou as contas de quem saiu no período fechado (até ' + passagensAntes.ate + ')'));
        else if (passagemMudou && polPer === 'IGNORA') contar('período fechado: passagem encerrada mudada com o aviso ignorado pela política');
        else if (passagemMudou && pedidos.indexOf('PERIODO_BLOQUEADO') < 0) falhas.push(falha('PERIODO:PASSAGEM_SEM_AVISO', cmd.rota + ' (' + (cmd.rotulo || '') + ') mudou as contas de quem saiu no período fechado (até ' + passagensAntes.ate + ') sem pedir PERIODO_BLOQUEADO: ' + JSON.stringify(primeiraDiferenca(JSON.parse(passagensAntes.s), JSON.parse(pd.s), '')).slice(0, 400)));
        else if (passagemMudou) contar('período fechado: passagem encerrada mudada com o aviso');
        else contar('período fechado: passagens encerradas iguais depois de ' + cmd.rota);
      }
      // Revisão da Fase 4, rodada 5 (achado 6): o custo por pasto (os animais-dia e o R$ por animal-dia) e o patrimônio por pasto e por
      // categoria do fechado só mudam com o aviso aceito.
      if (pastosAntes && (S.config.get('fin_bloqueio_ate') || null) === pastosAntes.ate) {
        const pd = retratoPastosDoFechado(sis, S);
        const mudou = !!pd && pd.s !== pastosAntes.s;
        const polPer = politicaDe(A).PERIODO_BLOQUEADO || 'AVISA';
        if (mudou && polPer === 'BLOQUEIA') falhas.push(falha('PERIODO:BLOQUEIA', cmd.rota + ' aceito com a política BLOQUEIA mudou o custo ou o patrimônio por pasto do período fechado (até ' + pastosAntes.ate + ')'));
        else if (mudou && polPer === 'IGNORA') contar('período fechado: pastos mudados com o aviso ignorado pela política');
        else if (mudou && pedidos.indexOf('PERIODO_BLOQUEADO') < 0) falhas.push(falha('PERIODO:PASTOS_SEM_AVISO', cmd.rota + ' (' + (cmd.rotulo || '') + ') mudou o custo por pasto ou o patrimônio por pasto ou por categoria do período fechado (até ' + pastosAntes.ate + ') sem pedir PERIODO_BLOQUEADO: ' + JSON.stringify(primeiraDiferenca(JSON.parse(pastosAntes.s), JSON.parse(pd.s), '')).slice(0, 400)));
        else if (mudou) contar('período fechado: custo ou patrimônio por pasto mudado com o aviso (' + cmd.rota + ')');
        else contar('período fechado: custo e patrimônio por pasto iguais depois de ' + cmd.rota);
      }
      falhas.push(...oraculoPeriodo(cmd, A, S, pedidos, passagemMudou));
      falhas.push(...oraculoPoliticaGravada(A, S));
      falhas.push(...oraculoAvisosDeTransicao(cmd, A, S, pedidos));
    }
  }
  if (r.ok && cmd.chaveFixa && !jaGravada && !cmd.outraChave && !(r.meta && r.meta.duplicado) && r.data && r.data.event_id) sis.chavesGravadas.set(chave, r.data.event_id);
  if (cmd.estornoImediato) falhas.push(...oraculoEstornoImediato(sis, cmd, r, S, dv0));
  if (cmd.correcaoIdentica) falhas.push(...oraculoCorrecaoIdentica(sis, cmd, r, S, dv0));
  if (cmd.correcaoTardia) { if (r.ok && !cmd.outraChave && !cmd.reenvio) contar('correção tardia aceita'); falhas.push(...oraculoCorrecaoTardia(cmd, r, A)); falhas.push(...oraculoEfeitoCongelado(cmd, r, A, S)); }
  falhas.push(...oraculoProcedimentoProtocolo(cmd, r, A));
  if (cmd.desfazerImediato) falhas.push(...oraculoDesfazerImediato(sis, cmd, r, S));
  // O retrato de antes do primeiro bloco de uma importação vale enquanto só os comandos dela forem gravados.
  const gravou = r.ok && !(r.meta && (r.meta.duplicado || r.meta.semAlteracao)) && dv1 !== dv0;
  if (gravou && sis.snapImp && (cmd.dados || {}).import_id !== sis.snapImp.import_id) sis.snapImp = null;
  if (gravou && cmd.rota === 'importacao.importarBloco' && cmd.dados.bloco === 1) sis.snapImp = { import_id: cmd.dados.import_id, animais: antesT.ANIMAIS };
  if (sis.snapImp && cmd.rota === 'importacao.desfazer' && cmd.dados.import_id === sis.snapImp.import_id && r.ok) sis.snapImp = null;
  if (r.ok && cmd.rota === 'evento.registrar' && !cmd.reenvio && !(r.meta && r.meta.duplicado) && r.data && r.data.event_id) sis.snap = { eid: r.data.event_id, dv: dv1, tipo: cmd.dados.tipo + (cmd.dados.subtipo ? '/' + cmd.dados.subtipo : ''), animais: antesT.ANIMAIS, depois: depoisT.ANIMAIS };
  // A simulação é consulta: corre com a importação em curso, que só recusa o comando (desenho-base 16.8).
  if (sim && !(r.ok === false && r.error.code === 'CONFLICT' && A.emCurso.length)) {
    // Sem a justificativa do período fechado, de propósito (passada 4), a recusa vem da segunda chamada; a simulação
    // responde pela primeira, que pediu a confirmação.
    const real = r.ok ? 'OK' : pedidos.indexOf('PERIODO_BLOQUEADO') >= 0 && semJustificativa(cmd) && r.error.code === 'VALIDATION' ? 'NEEDS_CONFIRMATION' : r.error.code;
    const simulado = sim.ok ? (sim.data.avisos && sim.data.avisos.length && !(cmd.avisos || []).length ? 'AVISOS' : 'OK') : sim.error.code;
    // O comando pede a confirmação dos avisos antes da trava; a simulação, que não confirma nada, vai até o fim e pode dar a
    // recusa que o comando daria depois de confirmado (passada 4: o estorno no período fechado de um animal que voltaria a
    // um pasto desativado). Sem o pedido de volta (aceitar = false), o desfecho depois da confirmação não é visto; nem com o
    // pedido de volta sem a justificativa do período fechado (semJustAviso), recusado antes da trava (fuzz das Fases 1 a 3).
    const depoisDaConfirmacao = real === 'NEEDS_CONFIRMATION' && (!cmd.aceitar || semJustificativa(cmd)) && (simulado === 'VALIDATION' || simulado === 'CONFLICT');
    const compativel = simulado === real || depoisDaConfirmacao || (simulado === 'AVISOS' && (real === 'NEEDS_CONFIRMATION' || real === 'OK')) || (simulado === 'OK' && real === 'NEEDS_CONFIRMATION') || real === 'IDEMPOTENCY_MISMATCH';
    if (!compativel) falhas.push(falha('SIMULACAO', 'simulação ' + simulado + ' ' + JSON.stringify(sim.error || '').slice(0, 400) + ' × comando ' + real + ' ' + JSON.stringify(r.error || '').slice(0, 400)));
  }
  const datas = [];
  const d = cmd.dados || {};
  if (d.campos && d.campos.event_date) datas.push(d.campos.event_date, somaDias(d.campos.event_date, -1));
  if (!o.semGlobal) falhas.push(...oraculoGlobal(sis, S, datas));
  // Fase 4, E4.7 (CONTRATOS, seção 59): a mudança da data do fechamento pelo modelo, e os alertas financeiros depois de todo passo
  // que gravou (com a verificação de integridade deste passo).
  falhas.push(...oraculoFechamento(cmd, r, A, S));
  if (!o.semGlobal && (gravou || k === 0)) falhas.push(...oraculoAlertas(sis, S));
  // Fuzz das Fases 1 a 3: depois de todo comando que gravou, a agenda sanitária (hoje e na data do lançamento) = o modelo,
  // e os indicadores reprodutivos e as consultas de manejo coerentes.
  if (!o.semGlobal && gravou) {
    falhas.push(...oraculoAgenda(sis, S, HOJE));
    if (datas.length && datas[0] !== HOJE) falhas.push(...oraculoAgenda(sis, S, datas[0]));
    falhas.push(...oraculoManejo(sis, S, r.ok && r.data && Array.isArray(r.data.animais) ? r.data.animais.map((a) => a.animal_id) : []));
  }
  // Fase 4, etapa BASE: a identidade das três visões (07, seção 2.1) ao centavo, no fim de cada mês e no período inteiro, e os
  // termos de hoje contra o modelo tirado das linhas cruas, depois de todo passo que gravou.
  // Fuzz das Fases 1 a 4, passada 1: os retratos numéricos do fim do passo anterior (a regra de tempo do cadastro).
  const antesVisoes = sis.retratoVisoes && sis.retratoVisoes.dv === dv0 ? sis.retratoVisoes.s : null;
  const antesCustos = sis.retratoCustos && sis.retratoCustos.dv === dv0 ? sis.retratoCustos.s : null;
  if (!o.semGlobal && (gravou || k === 0)) falhas.push(...oraculoConciliacao(sis, S));
  // Fase 4, E4.4 e E4.5 (CONTRATOS, seção 58): o custo por animal e por pasto e o resultado gerencial contra o modelo das linhas
  // cruas, contra a projeção, contra a ficha e entre si, depois de todo passo que gravou.
  if (!o.semGlobal && (gravou || k === 0)) falhas.push(...oraculoCustos(sis, S));
  // Fase 4, E4.6 (CONTRATOS, seção 60): o patrimônio hoje e numa data dos fatos contra o modelo das linhas cruas de TABELA_PRECOS.
  if (!o.semGlobal && (gravou || k === 0)) falhas.push(...oraculoPatrimonio(sis, S, k));
  // Fuzz das Fases 1 a 4, passada 1 (CONTRATOS, seção 61): as alocações imutáveis e ao centavo, o rateio desatualizado pelo modelo,
  // o estorno e a correção com parcela paga e com rateio dependente, e o cadastro que não muda número nenhum das visões.
  if (!o.semGlobal && gravou) falhas.push(...oraculoAlocacoes(A, S));
  if (!o.semGlobal && (gravou || k === 0)) falhas.push(...oraculoRateioDesatualizado(sis, S));
  falhas.push(...oraculoDependencias(cmd, r, A, S));
  // Fuzz das Fases 1 a 4, passada 2 (CONTRATOS, seção 62): a recusa que a interação manda, a correção sem mudança do título
  // dividido, a cadeia do rateio, o custo numa data passada pelo modelo e os números numa data depois do cadastro.
  falhas.push(...oraculoRecusaEsperada(cmd, r, A));
  // Revisão da Fase 5, rodada 1 (seção 83.1): a compra e a venda na propriedade do pasto dos animais.
  falhas.push(...oraculoPropriedadeDoNegocio(cmd, r, gravou ? S : null, A));
  if (gravou) falhas.push(...oraculoParametrosArroba(sis, A, S));
  if (gravou && !o.semGlobal) falhas.push(...oraculoArrobaMexida(sis, A, S));
  falhas.push(...oraculoTituloIgual(cmd, r, A, S));
  falhas.push(...oraculoCadeiaRateio(cmd, r, A, S));
  falhas.push(...oraculoComposicao(cmd, r, A, S));
  falhas.push(...oraculoCaixaDoEvento(cmd, r, A, S));
  if (!o.semGlobal) falhas.push(...oraculoPassagemEncerrada(sis, cmd, r, A, S, gravou, dv0));
  if (!o.semGlobal && (gravou || k === 0)) falhas.push(...oraculoCustosNaData(sis, S, k));
  // Fuzz das Fases 1 a 4, passada 3 (CONTRATOS, seção 63): o fluxo de caixa, os títulos e o saldo observado numa data passada, e o
  // custeio não alocado e o demonstrativo nela, pelo modelo das linhas cruas.
  if (!o.semGlobal && (gravou || k === 0)) falhas.push(...oraculoCaixaNaData(sis, S, k), ...oraculoNaoAlocadoNaData(sis, S, k));
  // Fase 5, base (CONTRATOS, seção 71): os relatórios do catálogo hoje e numa data dos fatos, pelos oráculos de apoio-relatorios
  // e, no Inventário atual, contra o replay independente e a posição do rebanho.
  if (!o.semGlobal && (gravou || k === 0)) falhas.push(...oraculoRelatorios(sis, S, k));
  // Fase 5, E5.1 (CONTRATOS, seção 73): o painel com filtros sorteados, pela fonte única, pela partição do tratamento A e pela cota.
  if (!o.semGlobal && (gravou || k === 0)) falhas.push(...oraculoDashboard(sis, S, k));
  // Fuzz das Fases 1 a 5, passada 1 (CONTRATOS, seção 80): a cada 5 passos (e no fim da semente, em `rodar`), o painel com datas e
  // filtros sorteados × o modelo independente, os 17 relatórios com filtros sorteados e os alertas × as condições do modelo.
  if (!o.semGlobal && k % 5 === 4) falhas.push(...oraculosFase5(sis, S, k));
  // Fase 5, E5.5 (CONTRATOS, seção 76): a volumetria da verificação deste passo por conta independente, e a presença pela série
  // (as linhas agrupadas uma vez por leitor) = a regra de cada data.
  if (!o.semGlobal) falhas.push(...oraculoVolumetria(sis, S));
  if (!o.semGlobal && (gravou || k === 0)) falhas.push(...oraculoPresencaAgrupada(sis, S, datas));
  if (numAntes && gravou && r.ok) falhas.push(...compararNumerica(sis, cmd, numAntes));
  if (fechadoAntes && gravou && r.ok && pedidos.indexOf('PERIODO_BLOQUEADO') < 0 && (S.config.get('fin_bloqueio_ate') || null) === fechadoAntes.ate) {
    const depois = retratoDoFechado(sis, S, cmd.relogio || HOJE);
    // A política IGNORA do aviso aceita o comando sem pedir (revisão da Fase 4, rodada 4: o falso positivo das sementes 13400008 e
    // 13400194 no oráculo das passagens; o mesmo vale aqui).
    if (depois && depois.s !== fechadoAntes.s && (politicaDe(A).PERIODO_BLOQUEADO || 'AVISA') === 'IGNORA') contar('período fechado: cadastro com o aviso ignorado pela política');
    else if (depois && depois.s !== fechadoAntes.s) falhas.push(falha('PERIODO:CADASTRO_SEM_AVISO', cmd.rota + ' (' + (cmd.rotulo || '') + ') mudou números do período fechado (até ' + fechadoAntes.ate + ') sem pedir PERIODO_BLOQUEADO: ' + fechadoAntes.s.slice(0, 300) + ' → ' + depois.s.slice(0, 300)));
    else if (depois) contar('período fechado: cadastro sem aviso, números do fechado iguais (' + cmd.rota + ')');
  }
  if (!o.semGlobal && gravou && r.ok && soCadastro(cmd)) {
    if (sis.retratoVisoes && sis.retratoVisoes.dv === dv1) falhas.push(...compararRetrato(sis, cmd, k, antesVisoes, sis.retratoVisoes.s, 'visões'));
    if (sis.retratoCustos && sis.retratoCustos.dv === dv1) falhas.push(...compararRetrato(sis, cmd, k, antesCustos, sis.retratoCustos.s, 'custos'));
  }
  // Viagem no tempo (conserto da Fase 3 pela garantia, etapa 1): a comparação do retrato numa data D depois de cada passo que
  // gravou, e o retrato pedido neste passo.
  if (!o.semGlobal) falhas.push(...oraculoTempo(sis, cmd, A, S, k, gravou));
  // Conserto pela garantia, a correção e o fato congelado (CONTRATOS, seção 50): no passo sorteado, o ensaio das correções
  // sobre o estado deste passo, que volta a ele no fim.
  if (!o.semGlobal && cmd.correcao) falhas.push(...oraculoCorrecao(sis, S, k, cmd.correcao));
  return { falhas, r, depoisT, S };
}

/**
 * Fase 4, etapa BASE (CONTRATOS, seção 55): a conciliação das três visões até hoje (`financeiro.conciliacao`) fecha ao
 * centavo no fim de cada mês e no período inteiro, a soma dos meses é a do período (o servidor confere e devolve `problemas`),
 * e os termos de hoje batem com o modelo tirado das linhas cruas, sem o código do servidor: o caixa e o a receber e a pagar
 * pelas parcelas dos lançamentos que valem (fora o histórico anterior ao marco zero), os insumos (compras − consumos), o saldo
 * de abertura, o não operacional e o custo de aquisição do rebanho ativo = a soma da projeção `custo_aquisicao` dos animais no
 * rebanho (a mesma conta por outro caminho: as alocações pela permanência × a projeção).
 */
const CONTA_ABERTURA = 'SALDO_ABERTURA_REBANHO';
function oraculoConciliacao(sis, S) {
  const r = sis.api('financeiro.conciliacao', { ate: HOJE });
  if (!r.ok) return [falha('CONCILIACAO:RECUSA', 'a conciliação até ' + HOJE + ' foi recusada: ' + r.error.code + ' ' + r.error.message)];
  const c = r.data;
  contar('conciliação: conferida');
  contar('conciliação: meses conferidos', c.meses.length);
  const out = [];
  if (!c.fecha) out.push(falha('CONCILIACAO:IDENTIDADE', c.problemas.slice(0, 3).join(' | ')));
  const contas = new Map(S.t.PLANO_CONTAS.map((x) => [x.conta_id, x]));
  const lancs = new Map(S.t.FINANCEIRO.filter((f) => S.vig.get(f.event_id) && !(S.ev.get(f.event_id) || {}).pre_marco_zero && f.data_competencia <= HOJE).map((f) => [f.financial_id, f]));
  const m = { caixa_acumulado: 0, a_receber: 0, a_pagar: 0, insumos_estoque: 0, saldo_abertura: 0, nao_operacional: 0, custo_rebanho_ativo: 0 };
  S.t.PARCELAS.forEach((p) => {
    const f = lancs.get(p.financial_id);
    if (!f || p.status === 'CANCELADA') return;
    if (p.status === 'LIQUIDADA' && p.data_pagamento && p.data_pagamento <= HOJE) { m.caixa_acumulado += (f.tipo === 'RECEITA' ? 1 : -1) * p.valor_pago; return; }
    if (f.tipo === 'RECEITA') m.a_receber += p.valor; else m.a_pagar += p.valor;
  });
  lancs.forEach((f) => {
    if (f.natureza === 'ESTOQUE_INSUMOS') m.insumos_estoque += f.valor;
    if (f.natureza === 'CUSTEIO' && f.product_id) m.insumos_estoque -= f.valor;
    if ((contas.get(f.conta_id) || {}).codigo === CONTA_ABERTURA) m.saldo_abertura += f.valor;
    if (f.natureza === 'NAO_OPERACIONAL') m.nao_operacional += f.tipo === 'RECEITA' ? f.valor : -f.valor;
  });
  S.animais.forEach((a) => { if (a.situacao_cadastral === 'ATIVO' && typeof a.custo_aquisicao === 'number') m.custo_rebanho_ativo += a.custo_aquisicao; });
  const t = c.periodo.termos;
  Object.keys(m).forEach((k) => { if (t[k] !== m[k] && out.length < 3) out.push(falha('CONCILIACAO:' + k.toUpperCase(), 'em ' + HOJE + ', o termo ' + k + ' da conciliação é ' + t[k] + ' e o modelo das linhas cruas dá ' + m[k])); });
  if (m.custo_rebanho_ativo) contar('conciliação: custo do rebanho ativo conferido com a projeção');
  if (t.saldo_abertura) contar('conciliação: com saldo de abertura');
  if (t.insumos_estoque) contar('conciliação: com insumos em estoque');
  if (c.periodo.resultado.custo_aquisicao.total) contar('conciliação: com custo de aquisição de quem saiu');
  // Fuzz das Fases 1 a 4, passada 1: cada fim de mês contra o modelo das três visões, e o retrato numérico para a regra de tempo
  // do cadastro (o passo seguinte que só mexe em cadastro não muda nada dele).
  out.push(...conferirVisoesComModelo(S, c));
  sis.retratoVisoes = { dv: sis.versao(), s: retratoDasVisoes(c) };
  return out;
}

/**
 * Fase 4, E4.4 e E4.5 (CONTRATOS, seção 58): o custo por animal (`financeiro.custosAnimal`), o custo por pasto e o resultado
 * gerencial (`financeiro.resultado`) de hoje, conferidos:
 * - contra o modelo das linhas cruas, sem o código do servidor: no animal de uma passagem só (uma entrada do marco zero em diante,
 *   sem histórico), cada natureza e cada classe do custo = Σ das alocações do rateio que vale hoje (`rateioModelo`, a ordem da
 *   cadeia) dos lançamentos que valem; o custo de aquisição da passagem atual = a projeção `custo_aquisicao`;
 * - pela aritmética das colunas (as classes somam o custeio; o acumulado, a aquisição mais o custeio; o resultado, a receita menos
 *   as despesas de venda e o acumulado; o custo diário, o custeio ÷ os dias);
 * - contra a ficha (o bloco H é a mesma conta) em até dois animais;
 * - entre as consultas: o demonstrativo fecha (a ponte de cada mês e a identidade acumulada), a identidade em hoje é a da
 *   conciliação termo a termo, o custo dos pastos mais o custeio sem pasto é o custeio do demonstrativo no mesmo período, e o
 *   custeio não alocado é o mesmo na lista dos animais e no demonstrativo.
 */
function oraculoCustos(sis, S) {
  if (!S.marco || S.marco > HOJE) return [];
  const out = [];
  const ruim = (cod, msg) => { if (out.length < 3) out.push(falha('CUSTOS:' + cod, msg)); };
  const de = S.marco > HOJE.slice(0, 4) + '-01-01' ? S.marco : HOJE.slice(0, 4) + '-01-01';
  const rl = sis.api('financeiro.custosAnimal', { de });
  const rr = sis.api('financeiro.resultado', { de, ate: HOJE });
  const rp = sis.api('financeiro.custosAnimal', { visao: 'PASTOS', de });
  const rc = sis.api('financeiro.conciliacao', { ate: HOJE });
  [['LISTA', rl], ['RESULTADO', rr], ['PASTOS', rp]].forEach(([n, r]) => { if (!r.ok) ruim('RECUSA_' + n, 'a consulta foi recusada: ' + r.error.code + ' ' + r.error.message); });
  if (out.length) return out;
  contar('custos: conferidos');
  const L = rl.data;
  const R = rr.data;
  const P = rp.data;
  // O demonstrativo fecha; a identidade em hoje é a da conciliação.
  if (!R.fecha) ruim('DEMONSTRATIVO', R.problemas.slice(0, 2).join(' | '));
  if (rc.ok) Object.keys(rc.data.periodo.termos).forEach((t) => { if (['data', 'sem_permanencia'].indexOf(t) < 0 && R.identidade[t] !== rc.data.periodo.termos[t]) ruim('IDENTIDADE_X_CONCILIACAO', 'o termo ' + t + ' do resultado (' + R.identidade[t] + ') difere do da conciliação (' + rc.data.periodo.termos[t] + ')'); });
  const ct = (R.secoes.find((x) => x.chave === 'CT') || {}).total || 0;
  if (P.total.custo + P.custeio_sem_pasto !== ct) ruim('PASTOS_X_CUSTEIO', 'o custo dos pastos (' + P.total.custo + ') mais o custeio sem pasto (' + P.custeio_sem_pasto + ') difere do custeio do demonstrativo (' + ct + ') de ' + de + ' a ' + HOJE);
  P.pastos.forEach((x) => { if (x.alocado + x.nao_alocado !== x.custo) ruim('PASTO_ALOCADO', x.nome + ': alocado ' + x.alocado + ' + não alocado ' + x.nao_alocado + ' ≠ custo ' + x.custo); });
  if (L.custeio_nao_alocado.valor !== R.custeio_nao_alocado.total) ruim('NAO_ALOCADO', 'o custeio não alocado da lista (' + L.custeio_nao_alocado.valor + ') difere do do demonstrativo (' + R.custeio_nao_alocado.total + ')');
  if (P.total.custo) contar('custos: pastos com custo');
  if (R.resultado.total) contar('custos: demonstrativo com resultado');
  // Revisão da Fase 4, rodada 1 (achado 7): o total do custo acumulado é a aquisição mais o custeio só das linhas com o custo de
  // aquisição conhecido — "—" (null) sem nenhuma —, e conta as linhas que ficam fora (P9: nunca o zero inventado).
  const comAq = L.itens.filter((x) => x.aquisicao !== null);
  const ca = L.totais.custo_acumulado;
  const esperadoCa = L.itens.length && !comAq.length ? null : comAq.reduce((t, x) => t + x.aquisicao + x.custeio, 0);
  if (!ca || ca.valor !== esperadoCa || ca.sem !== L.itens.length - comAq.length || (ca.valor !== null && ca.valor !== ca.aquisicao + ca.custeio)) ruim('TOTAL_ACUMULADO', 'o custo acumulado do total ' + curto(ca) + ', o das linhas com aquisição ' + esperadoCa + ' (' + (L.itens.length - comAq.length) + ' sem)');
  else contar('custos: total do custo acumulado conferido' + (ca.valor === null ? ' (sem aquisição conhecida)' : ca.parcial ? ' (parcial)' : ''));
  // Fuzz das Fases 1 a 4, passada 1: os totais por posse (próprio × arrendado) somam os pastos pela posse de hoje (cadastro sem
  // vigência, 03a 4.2), e o retrato numérico do custo para a regra de tempo do cadastro.
  (P.por_posse || []).forEach((g) => {
    const ps = P.pastos.filter((x) => x.posse === g.posse);
    const soma = (k) => ps.reduce((t, x) => t + (x[k] || 0), 0);
    if (g.pastos !== ps.length || g.custo !== soma('custo') || g.alocado !== soma('alocado') || g.nao_alocado !== soma('nao_alocado')) ruim('POR_POSSE', 'os totais de ' + g.posse + ' (' + JSON.stringify([g.pastos, g.custo, g.alocado, g.nao_alocado]) + ') não somam os pastos dessa posse');
    if (g.posse === 'ARRENDADO' && g.custo) contar('custos: pasto arrendado com custo');
  });
  // E o custo por pasto pelo modelo das linhas cruas: a parte da competência no período dos lançamentos de custeio com o pasto
  // (o arrendamento por período, mês a mês), o custeio sem pasto e os animais-dia de cada pasto pelas estadas do modelo (07, 3.3:
  // [entrada, saída)).
  if (P.pastos) {
    const F = fatosDasVisoes(S);
    const deEf = de < S.marco ? S.marco : de;
    const antes = somaDias(deEf, -1);
    const custoM = new Map();
    let semPasto = 0;
    F.L.forEach((l) => {
      if (l.natureza !== 'CUSTEIO' || l.data > HOJE) return;
      const parte = competenciaAteModelo(l, HOJE) - competenciaAteModelo(l, antes);
      if (!parte) return;
      if (!l.pasto) semPasto += parte; else custoM.set(l.pasto, (custoM.get(l.pasto) || 0) + parte);
    });
    if (P.custeio_sem_pasto !== semPasto) ruim('SEM_PASTO_MODELO', 'o custeio sem pasto de ' + deEf + ' a ' + HOJE + ' é ' + P.custeio_sem_pasto + ' e o modelo dá ' + semPasto);
    const listados = new Set(P.pastos.map((x) => x.pasture_id));
    custoM.forEach((v, p) => { if (!listados.has(p)) ruim('PASTO_FORA', 'o pasto ' + p + ' tem ' + v + ' de custeio no período e não está na lista'); });
    P.pastos.forEach((x) => {
      const m = custoM.get(x.pasture_id) || 0;
      if (x.custo !== m) ruim('PASTO_MODELO', x.nome + ': custo ' + x.custo + ' de ' + deEf + ' a ' + HOJE + ', o modelo dá ' + m);
      const dias = MOVEIS(S).reduce((t, id) => t + diasModelo(S, id, deEf, HOJE, x.pasture_id), 0);
      if (x.animais_dia !== dias) ruim('ANIMAIS_DIA', x.nome + ': ' + x.animais_dia + ' animais-dia, o modelo dá ' + dias);
      else if (dias && m) contar('custos: pasto com custo e animais-dia conferidos pelo modelo');
    });
  }
  sis.retratoCustos = { dv: sis.versao(), s: retratoDosCustos(L, R) };
  // Revisão da Fase 4, rodada 3 (achado 2): o retrato das passagens de hoje, para a propriedade da passagem encerrada.
  const mapa = new Map();
  const abertas = new Map();
  L.itens.forEach((x) => {
    const chave = x.animal_id + '|' + x.entrada.data + '|' + (x.saida ? x.saida.data : '');
    if (!x.saida) { (abertas.get(x.animal_id) || abertas.set(x.animal_id, []).get(x.animal_id)).push(chave); return; }
    mapa.set(chave, [x.custeio, x.sanitario, x.alimentacao, x.reproducao, x.outros, x.receitas, x.despesas_venda, x.resultado ? x.resultado.valor : null]);
  });
  sis.retratoPassagensAntes = sis.retratoPassagens || null;
  sis.retratoPassagens = { dv: sis.versao(), mapa, abertas };
  // O modelo das linhas cruas: as alocações do rateio que vale hoje, por animal, natureza e classe.
  const porRateio = new Map();
  S.t.ALOCACOES_FINANCEIRAS.forEach((a) => { (porRateio.get(a.rateio_id) || porRateio.set(a.rateio_id, []).get(a.rateio_id)).push(a); });
  const classeDe = new Map(S.t.PLANO_CONTAS.map((c) => [c.conta_id, c.classe_custo_animal]));
  const modelo = new Map();
  const FH = fatosDasVisoes(S);
  S.t.FINANCEIRO.forEach((f) => {
    if (!S.vig.get(f.event_id) || f.data_competencia > HOJE || NAO_RATEIA.indexOf(f.natureza) >= 0) return;
    const r = rateioModelo(S, f.financial_id, HOJE);
    if (!r) return;
    const historico = (S.ev.get(f.event_id) || {}).pre_marco_zero === true;
    (porRateio.get(r.rateio_id) || []).forEach((a) => {
      const m = modelo.get(a.animal_id) || modelo.set(a.animal_id, { AQUISICAO_ANIMAIS: 0, CUSTEIO: 0, RECEITA: 0, DESPESA_VENDA: 0, SANITARIO: 0, ALIMENTACAO: 0, REPRODUCAO: 0, OUTROS: 0, n: 0 }).get(a.animal_id);
      // Só o que está em animal hoje (revisão da Fase 4, rodada 4: o trecho sem passagem e a alocação de um dia fora da passagem
      // encerrada são custeio não alocado; naoAlocadoModelo, a regra única).
      const v = (a.valor_alocado || 0) - (historico ? 0 : naoAlocadoModelo(S, FH, f, r, a, HOJE));
      m.n++;
      if (f.natureza === 'AQUISICAO_ANIMAIS' || f.natureza === 'CUSTEIO' || f.natureza === 'DESPESA_VENDA') m[f.natureza] += v; else m.RECEITA += v;
      if (f.natureza === 'CUSTEIO') { const cl = classeDe.get(f.conta_id); m[['SANITARIO', 'ALIMENTACAO', 'REPRODUCAO'].indexOf(cl) >= 0 ? cl : 'OUTROS'] += v; }
    });
  });
  const linhasPor = new Map();
  S.t.EVENTO_ANIMAIS.forEach((l) => { if (S.vig.get(l.event_id)) (linhasPor.get(l.animal_id) || linhasPor.set(l.animal_id, []).get(l.animal_id)).push({ l, e: S.ev.get(l.event_id) }); });
  const umaPassagem = (id) => {
    const ls = linhasPor.get(id) || [];
    if (ls.some((x) => x.e.pre_marco_zero)) return false;
    return ls.filter((x) => x.l.efeito_inventario === 1).length === 1 && ls.filter((x) => x.l.efeito_inventario === -1).length <= 1;
  };
  const vistos = new Set();
  L.itens.forEach((x) => {
    const a = S.animais.get(x.animal_id) || {};
    const classes = x.sanitario + x.alimentacao + x.reproducao + x.outros;
    if (classes !== x.custeio || x.adicionais !== x.reproducao + x.outros) ruim('CLASSES', x.codigo_interno + ': as classes somam ' + classes + ' e o custeio é ' + x.custeio);
    if (x.aquisicao !== null && x.custo_acumulado !== x.aquisicao + x.custeio) ruim('ACUMULADO', x.codigo_interno + ': acumulado ' + x.custo_acumulado + ' ≠ ' + x.aquisicao + ' + ' + x.custeio);
    if (x.resultado.valor !== null && x.resultado.valor !== x.receitas - x.despesas_venda - x.custo_acumulado) ruim('RESULTADO_ANIMAL', x.codigo_interno + ': resultado ' + x.resultado.valor);
    if ((x.situacao === 'NO_REBANHO') !== (x.resultado.valor === null && x.resultado.mensagem === 'O resultado só existe depois que o animal sai do rebanho.')) ruim('RESULTADO_SEM_SAIDA', x.codigo_interno + ': ' + x.situacao + ' com o resultado ' + JSON.stringify(x.resultado));
    if (x.dias > 0 && x.custo_diario.valor !== Math.round(x.custeio / x.dias)) ruim('CUSTO_DIARIO', x.codigo_interno + ': ' + x.custo_diario.valor + ' por dia, ' + x.custeio + ' em ' + x.dias + ' dias');
    // A passagem atual (a última) é a da projeção: o custo de aquisição e a origem.
    const ultima = !L.itens.some((y) => y.animal_id === x.animal_id && y.entrada.data > x.entrada.data);
    if (ultima && (x.situacao === 'NO_REBANHO' ? a.situacao_cadastral === 'ATIVO' : a.data_saida === x.saida.data)) {
      if (x.aquisicao !== (a.custo_aquisicao === undefined ? null : a.custo_aquisicao) || x.aquisicao_origem !== (a.custo_aquisicao_origem || null)) ruim('AQUISICAO_X_PROJECAO', x.codigo_interno + ': custo de aquisição ' + x.aquisicao + ' (' + x.aquisicao_origem + '), a projeção ' + a.custo_aquisicao + ' (' + a.custo_aquisicao_origem + ')');
      else contar('custos: aquisição conferida com a projeção');
    }
    if (umaPassagem(x.animal_id) && !vistos.has(x.animal_id)) {
      vistos.add(x.animal_id);
      const m = modelo.get(x.animal_id) || { AQUISICAO_ANIMAIS: 0, CUSTEIO: 0, RECEITA: 0, DESPESA_VENDA: 0, SANITARIO: 0, ALIMENTACAO: 0, REPRODUCAO: 0, OUTROS: 0, n: 0 };
      const srv = [x.custeio, x.receitas, x.despesas_venda, x.sanitario, x.alimentacao, x.reproducao, x.outros, x.aquisicao === null ? 0 : x.aquisicao];
      const mod = [m.CUSTEIO, m.RECEITA, m.DESPESA_VENDA, m.SANITARIO, m.ALIMENTACAO, m.REPRODUCAO, m.OUTROS, m.AQUISICAO_ANIMAIS];
      if (JSON.stringify(srv) !== JSON.stringify(mod)) ruim('MODELO', x.codigo_interno + ': servidor ' + JSON.stringify(srv) + ', modelo das linhas cruas ' + JSON.stringify(mod));
      else if (m.n) contar('custos: animal conferido com o modelo das linhas cruas');
    }
  });
  // A ficha é a mesma conta (até dois animais, os de mais alocações).
  L.itens.filter((x) => !L.itens.some((y) => y.animal_id === x.animal_id && y.entrada.data > x.entrada.data))
    .sort((a, b) => ((modelo.get(b.animal_id) || {}).n || 0) - ((modelo.get(a.animal_id) || {}).n || 0) || cmp(a.codigo_interno || '', b.codigo_interno || '')).slice(0, 2).forEach((x) => {
      const f = sis.api('animal.ficha', { animal_id: x.animal_id });
      if (!f.ok) return;
      const h = f.data.financeiro;
      const a = [h.custo_aquisicao, h.custeio, h.custo_acumulado, h.receitas, h.despesas_venda, h.resultado.valor, h.classes.sanitario, h.classes.alimentacao, h.classes.adicionais, h.dias];
      const b = [x.aquisicao, x.custeio, x.custo_acumulado, x.receitas, x.despesas_venda, x.resultado.valor, x.sanitario, x.alimentacao, x.adicionais, x.dias];
      if (JSON.stringify(a) !== JSON.stringify(b)) ruim('FICHA', x.codigo_interno + ': a ficha ' + JSON.stringify(a) + ', a rota ' + JSON.stringify(b));
      else contar('custos: ficha conferida com a rota');
    });
  return out;
}

/** Passada 4: a política de avisos em vigor antes do comando ({código: BLOQUEIA|AVISA|IGNORA}). */
function politicaDe(S) {
  const t = S.config.get('avisos_politica');
  if (!t) return { CARENCIA_ATIVA: 'BLOQUEIA' };
  try { return JSON.parse(t); } catch (e) { return {}; }
}
const semJustificativa = (cmd) => !!cmd.semJustAviso && /^(evento\.(registrar|corrigir|estornar)|animal\.editar|importacao\.(importarBloco|desfazer))$/.test(cmd.rota);
/**
 * Passada 4: a política de avisos vale em todo caminho. Um aviso pedido (NEEDS_CONFIRMATION) tem a política AVISA: o de
 * IGNORA some, o de BLOQUEIA vira erro. A carência fica fora (a política dela vale só na venda para abate; 05, seção 4.8).
 */
function oraculoPolitica(A, pedidos) {
  const pol = politicaDe(A);
  return pedidos.filter((c) => c !== 'CARENCIA_ATIVA' && pol[c] && pol[c] !== 'AVISA').map((c) => falha('POLITICA:' + c, 'o comando pediu confirmação do aviso ' + c + ', que a política manda ' + (pol[c] === 'IGNORA' ? 'ignorar' : 'bloquear')));
}
/** O aviso aceito gravado no lançamento (EVENTOS.payload_json) também segue a política em vigor. */
function oraculoPoliticaGravada(A, S) {
  const pol = politicaDe(A);
  const out = [];
  S.t.EVENTOS.forEach((e) => {
    if (A.ev.has(e.event_id)) return;
    const p = typeof e.payload_json === 'string' ? (() => { try { return JSON.parse(e.payload_json); } catch (x) { return null; } })() : e.payload_json;
    ((p && p.avisos_aceitos) || []).forEach((a) => {
      if (a.codigo !== 'CARENCIA_ATIVA' && pol[a.codigo] && pol[a.codigo] !== 'AVISA') out.push(falha('POLITICA:GRAVADO', e.event_type + ' gravado com o aviso ' + a.codigo + ' aceito, que a política manda ' + pol[a.codigo]));
    });
  });
  return out;
}
/**
 * Passada 4: o período financeiro fechado (RN-082; desenho-base, seção 11.3) vale em todo caminho. O comando aceito que
 * cria lançamento (o do bloco importado ainda sem status) ou cancela um que valia, com competência até `fin_bloqueio_ate`, passou pela confirmação do
 * aviso PERIODO_BLOQUEADO (política AVISA) ou foi recusado (BLOQUEIA); com IGNORA, nada. E o aviso só é pedido quando o
 * comando mexe num lançamento do período.
 */
function oraculoPeriodo(cmd, A, S, pedidos, passagemMudou) {
  const ate = A.config.get('fin_bloqueio_ate') || null;
  const pol = politicaDe(A).PERIODO_BLOQUEADO || 'AVISA';
  const antes = new Map(A.t.FINANCEIRO.map((f) => [f.financial_id, f]));
  const mexidos = [];
  S.t.FINANCEIRO.forEach((f) => {
    const a = antes.get(f.financial_id);
    // O lançamento do bloco importado nasce sem status (vale na conclusão), mas é criado ali: o aviso é pedido no bloco.
    const criou = !a && f.status !== 'CANCELADO';
    const cancelou = a && a.status === 'ATIVO' && f.status !== 'ATIVO';
    if ((criou || cancelou) && ate && f.data_competencia && f.data_competencia <= ate) mexidos.push((criou ? 'criou ' : 'cancelou ') + (f.descricao || f.natureza) + ' de ' + f.data_competencia);
  });
  // Fase 4, E4.3 (CONTRATOS, seção 57): o rateio que vale num lançamento na data do fechamento mudou (o rateio novo datado até ela, o
  // estorno ou a correção de um rateio datado até ela).
  if (ate && !mexidos.length) {
    const fins = new Set();
    S.t.RATEIOS.forEach((r) => { const e = S.ev.get(r.event_id); if (e && e.event_type === 'RATEIO') fins.add(r.financial_id); });
    Array.from(fins).sort().forEach((fid) => {
      if (mexidos.length) return;
      const m = rateioMexeNoFechadoModelo(A, S, fid, ate);
      if (m) mexidos.push('rateio do lançamento ' + fid + ': ' + m);
    });
    if (mexidos.length) contar('período fechado: rateio que vale numa data fechada mudou');
    if (mexidos.length && /quem saiu/.test(mexidos[0])) contar('período fechado: rateio de depois que muda o custo de quem saiu no fechado');
  }
  // Fase 4, E4.2 (RN-082; 03b, seção 11): a baixa dada, desfeita ou mudada com o pagamento (o de antes ou o de depois) até a
  // data do período fechado, de lançamento que já existia.
  if (ate && !mexidos.length) {
    const pa = new Map(A.t.PARCELAS.map((p) => [p.parcela_id, p]));
    S.t.PARCELAS.forEach((p) => {
      const v = pa.get(p.parcela_id);
      if (!v && !antes.has(p.financial_id)) return;
      const d0 = v && v.status === 'LIQUIDADA' ? v.data_pagamento : null;
      const d1 = p.status === 'LIQUIDADA' ? p.data_pagamento : null;
      if (d0 === d1 && (!v || v.valor_pago === p.valor_pago)) return;
      if ((d0 && d0 <= ate) || (d1 && d1 <= ate)) mexidos.push('baixa da parcela ' + p.parcela_num + ' em ' + (d1 || d0));
    });
  }
  // Fase 4, E4.7 (CONTRATOS, seção 59): a divisão da parcela (o desdobramento, também o da baixa em parte) no dia do comando, com o
  // fechamento até esse dia (a parcela dividida vale até o dia do desdobramento: Caixa.parcelasEm).
  const hoje = cmd.relogio || HOJE;
  if (ate && !mexidos.length && hoje <= ate) {
    const pa = new Map(A.t.PARCELAS.map((p) => [p.parcela_id, p]));
    S.t.PARCELAS.forEach((p) => {
      const v = pa.get(p.parcela_id);
      if (!v && !antes.has(p.financial_id)) return;
      if ((v && v.status === 'ABERTA' && p.status === 'CANCELADA') || (!v && p.parcela_origem_id)) mexidos.push('divisão da parcela ' + p.parcela_num + ' em ' + hoje);
    });
    if (mexidos.length) contar('período fechado: divisão da parcela no dia fechado');
  }
  // E o preço de referência com a vigência começando até o fechamento (o patrimônio de uma data fechada; 03a, seção 4.14).
  if (ate && !mexidos.length && S.t.TABELA_PRECOS) {
    const pa = new Map((A.t.TABELA_PRECOS || []).map((x) => [x.preco_id, JSON.stringify(x)]));
    S.t.TABELA_PRECOS.forEach((x) => {
      if (pa.get(x.preco_id) === JSON.stringify(x)) return;
      if (x.vigencia_inicio && x.vigencia_inicio <= ate) mexidos.push('preço de referência de ' + x.vigencia_inicio);
    });
    if (mexidos.length) contar('período fechado: preço de referência no fechamento');
  }
  // Revisão da Fase 4, rodada 2 (achado 6): o registro sem lançamento (a morte, a baixa na contagem, a pesagem, o nascimento) com data
  // até o fechamento que muda o resultado de um mês fechado (o custo de quem saiu) ou o custo do rebanho no fim dele, pelo modelo
  // das três visões das linhas cruas de antes e de depois. O patrimônio estimado (que o modelo não refaz aqui) também pede o
  // aviso: com um registro até o fechamento mexido, o aviso não é à toa.
  let rebanhoNoFechado = false;
  // A conclusão da importação não pede (o aviso do registro importado é pedido no bloco, como o do lançamento do bloco).
  if (ate && !mexidos.length && cmd.rota !== 'importacao.concluir') {
    let desde = null;
    const ver = (d) => { if (d && (desde === null || d < desde)) desde = d; };
    // A correção de cadastro e a de identificação (neutras) valem para todo o histórico: mexem desde o marco zero (revisão da Fase 4,
    // rodada 3, achado 11).
    const dia = (e) => (e && e.event_type === 'AJUSTE_INVENTARIO' && ['CORRECAO_CADASTRO', 'IDENTIFICACAO_INCORRETA'].indexOf(e.event_subtype) >= 0 && S.marco ? S.marco : e && e.event_date);
    S.t.EVENTOS.forEach((e) => {
      const a = A.ev.get(e.event_id);
      if (a && A.vig.get(e.event_id) === S.vig.get(e.event_id)) return;
      if (e.event_type !== 'ESTORNO') ver(dia(e));
      if (e.reversal_of_event_id) ver(dia(A.ev.get(e.reversal_of_event_id) || {}));
    });
    if (desde && desde <= ate && S.marco && ate >= S.marco) {
      rebanhoNoFechado = true;
      const de = desde < S.marco ? S.marco : desde;
      const FA = fatosDasVisoes(A);
      const FS = fatosDasVisoes(S);
      mesesEntre(de, ate).forEach((m) => {
        if (mexidos.length) return;
        const ini = m + '-01' < de ? de : m + '-01';
        const fimM = somaDias(mesSeguinte(m) + '-01', -1);
        const fim = fimM > ate ? ate : fimM;
        const ra = resultadoModelo(FA, ini, fim, hoje);
        const rs = resultadoModelo(FS, ini, fim, hoje);
        if (ra.total !== rs.total || ra.custo_aquisicao.total !== rs.custo_aquisicao.total) mexidos.push('o registro de ' + desde + ' muda o resultado de ' + m + ' (' + ra.total + ' → ' + rs.total + ')');
        else if (posicaoModelo(FA, fim, hoje).custo_rebanho_ativo !== posicaoModelo(FS, fim, hoje).custo_rebanho_ativo) mexidos.push('o registro de ' + desde + ' muda o custo do rebanho em ' + fim);
      });
      if (mexidos.length) contar('período fechado: registro do rebanho que muda o resultado ou o custo do fechado');
      else if (pedidos.indexOf('PERIODO_BLOQUEADO') >= 0) contar('período fechado: registro do rebanho com o aviso (o patrimônio)');
    }
  }
  // Revisão da Fase 4, rodada 5 (semente 13520240): a cria cadastrada com a mãe, nascida até o fechamento ou sem o nascimento (conta em
  // toda data), reclassifica a mãe nas datas fechadas, qualquer que seja a data do registro: o aviso pedido por ela não é à toa.
  if (ate && !mexidos.length && !rebanhoNoFechado && S.marco && ate >= S.marco) {
    for (const [id, a] of S.animais) {
      if (!a.mae_id || (a.data_nascimento && a.data_nascimento > ate)) continue;
      const b = A.animais.get(id);
      if (b && b.mae_id === a.mae_id && b.data_nascimento === a.data_nascimento && b.situacao_cadastral === a.situacao_cadastral) continue;
      rebanhoNoFechado = true;
      if (pedidos.indexOf('PERIODO_BLOQUEADO') >= 0) contar('período fechado: cria cadastrada com a mãe, com o aviso');
      break;
    }
  }
  // Revisão da Fase 4, rodada 3 (achado 7): o saldo inicial do caixa (o valor ou a data) mudado com o mês fechado muda o saldo de um fim
  // de mês fechado (o modelo: o saldo inicial que existe no fim do mês mais os pagamentos desde ele); o parâmetro do patrimônio e a
  // categoria revista (que o modelo não refaz aqui) também justificam o aviso.
  let cadastroNoFechado = false;
  if (ate && !mexidos.length && S.marco && ate >= S.marco) {
    const CH = ['caixa_saldo_inicial', 'caixa_saldo_inicial_data', 'arroba_kg', 'peso_validade_dias', 'patrimonio_valor_manual_validade_dias', 'rendimento_carcaca_padrao_pct'];
    const mud = CH.filter((c) => norm(A.config.get(c)) !== norm(S.config.get(c)));
    const cats = (X) => JSON.stringify(X.t.CATEGORIAS.map((c) => Object.assign({}, c, { updated_at: null })).sort((x, y) => cmp(x.category_id, y.category_id)));
    if (mud.some((c) => !/^caixa_/.test(c)) || cats(A) !== cats(S)) cadastroNoFechado = true;
    // A posse e a área do pasto (sem vigência) mudam o custo por pasto do fechado (revisão da Fase 4, rodada 5, achados 4, 7 e 10: também
    // o pasto sem custeio, com animais no mês fechado): o aviso pedido não é à toa.
    const pastosCad = (X) => JSON.stringify(X.t.PASTOS.map((p) => [p.pasture_id, p.posse || 'PROPRIO', p.area_hectares === undefined ? null : p.area_hectares]).sort());
    if (pastosCad(A) !== pastosCad(S)) cadastroNoFechado = true;
    if (mud.some((c) => /^caixa_/.test(c))) {
      const FS = fatosDasVisoes(S);
      const si = (X, fim) => {
        const v = X.config.get('caixa_saldo_inicial');
        const d = X.config.get('caixa_saldo_inicial_data');
        if (v === undefined || v === null || v === '' || !d || somaDias(d, -1) > fim) return null;
        return Math.round(Number(String(v).replace(',', '.')) * 100) + caixaModelo(FS, d, fim);
      };
      mesesEntre(S.marco, ate).forEach((m) => {
        if (mexidos.length) return;
        const fimM = somaDias(mesSeguinte(m) + '-01', -1);
        const fim = fimM > ate ? ate : fimM;
        if (si(A, fim) !== si(S, fim)) mexidos.push('o saldo inicial do caixa muda o saldo de ' + fim + ' (' + si(A, fim) + ' → ' + si(S, fim) + ')');
      });
      if (mexidos.length) contar('período fechado: saldo inicial do caixa que muda o saldo de um mês fechado');
    }
    if (cadastroNoFechado && pedidos.indexOf('PERIODO_BLOQUEADO') >= 0) contar('período fechado: cadastro com o aviso (o patrimônio)');
  }
  const pediu = pedidos.indexOf('PERIODO_BLOQUEADO') >= 0;
  const out = [];
  if (mexidos.length && pol === 'BLOQUEIA') out.push(falha('PERIODO:BLOQUEIA', cmd.rota + ' aceito com a política BLOQUEIA no período fechado até ' + ate + ': ' + mexidos.slice(0, 3).join('; ')));
  if (mexidos.length && pol === 'AVISA' && !pediu) out.push(falha('PERIODO:SEM_AVISO', cmd.rota + ' mexeu no período fechado até ' + ate + ' sem pedir a confirmação PERIODO_BLOQUEADO: ' + mexidos.slice(0, 3).join('; ')));
  if (mexidos.length && pol === 'AVISA' && pediu && semJustificativa(cmd)) out.push(falha('PERIODO:SEM_JUSTIFICATIVA', cmd.rota + ' aceito no período fechado sem a justificativa do aviso'));
  if (!mexidos.length && pediu && !rebanhoNoFechado && !cadastroNoFechado && !passagemMudou) out.push(falha('PERIODO:AVISO_A_TOA', cmd.rota + ' pediu a confirmação PERIODO_BLOQUEADO (até ' + ate + ') sem criar nem cancelar lançamento do período'));
  return out;
}

/**
 * Estorno logo depois do registro, sem nada gravado entre os dois (passada 3): aceito (salvo a recusa da política do estoque,
 * `estornoBloqueadoPeloEstoque`), e cada animal que existia antes do registro volta a cada campo de projeção que tinha
 * (situação, pasto, propriedade, brinco, sexo, nascimento, mãe, pai, categoria, marcações, cria ao pé, chegada, saída,
 * custo, peso). Os que o registro criou ficam anulados.
 */
const PROJETADOS = ['brinco', 'brinco_norm', 'sexo', 'data_nascimento', 'data_nascimento_confianca', 'mae_id', 'mae_confianca', 'pai_id', 'pai_confianca', 'origem', 'evento_origem_id', 'castrado', 'reprodutor', 'partos_previos', 'propriedade_atual_id', 'pasto_atual_id', 'categoria_modo', 'categoria_manual_id', 'situacao_reprodutiva', 'cria_ao_pe', 'marcado_descarte', 'nao_localizado', 'situacao_cadastral', 'data_entrada', 'data_entrada_confianca', 'data_saida', 'peso_atual', 'data_ultima_pesagem', 'data_ultimo_movimento', 'custo_aquisicao', 'custo_aquisicao_origem'];
function oraculoEstornoImediato(sis, cmd, r, S, dv0) {
  const snap = sis.snap;
  if (!snap || snap.eid !== cmd.dados.event_id || snap.dv !== dv0) return [];
  if (!r.ok && estornoBloqueadoPeloEstoque(S, snap.eid, r)) { contar('estorno imediato recusado pela política do estoque'); return []; }
  // Fase 4, E4.1 (RN-042): o lançamento que nasceu com parcela paga ("Já pago em") só se estorna depois de desfazer a baixa.
  if (!r.ok && r.error.code === 'CONFLICT' && (r.error.details || []).every((x) => x.codigo === 'PARCELA_LIQUIDADA') && comParcelaPaga(S, snap.eid)) { contar('estorno imediato recusado pela parcela paga'); return []; }
  if (!r.ok) return [falha('ESTORNO_IMEDIATO:RECUSADO', 'o estorno logo depois do registro (' + snap.tipo + ') foi recusado: ' + r.error.code + ' ' + r.error.message + ' ' + JSON.stringify((r.error.details || []).map((d) => d.codigo + ': ' + d.mensagem)).slice(0, 600))];
  const out = [];
  const antes = new Map(snap.animais.map((a) => [a.animal_id, a]));
  S.animais.forEach((a, id) => {
    const b = antes.get(id);
    if (!b) { if (a.situacao_cadastral !== 'ANULADO') out.push(falha('ESTORNO_IMEDIATO:CRIADO', a.codigo_interno + ', criado pelo registro estornado (' + snap.tipo + '), está ' + a.situacao_cadastral)); return; }
    const dif = PROJETADOS.filter((c) => norm(a[c]) !== norm(b[c]));
    if (dif.length) out.push(falha('ESTORNO_IMEDIATO:' + dif[0], a.codigo_interno + ' não voltou ao que era antes do registro estornado (' + snap.tipo + '): ' + dif.map((c) => c + ' ' + JSON.stringify(b[c]) + ' → ' + JSON.stringify(a[c])).join('; ')));
  });
  return out;
}

/**
 * A única recusa esperada do estorno logo depois do registro (RN-057 com a política; CONTRATOS, seção 39): sem o
 * lançamento, o estoque controlado de um produto ficaria abaixo de zero, mais baixo que agora — o saldo de antes do registro
 * já era negativo (o consumo aceito com a política AVISA, que depois mudou) —, a política de ESTOQUE_INSUFICIENTE é
 * BLOQUEIA, e a recusa traz só esse aviso. Confere pelo modelo: os movimentos vigentes com e sem os do lançamento.
 */
/** O evento tem lançamento com parcela paga (as linhas cruas). */
function comParcelaPaga(S, eid) {
  const fins = new Set(S.t.FINANCEIRO.filter((f) => f.event_id === eid).map((f) => f.financial_id));
  return S.t.PARCELAS.some((p) => fins.has(p.financial_id) && p.status === 'LIQUIDADA');
}
function estornoBloqueadoPeloEstoque(S, eid, r) {
  if (!r.error || r.error.code !== 'VALIDATION') return false;
  const cods = (r.error.details || []).map((d) => d.codigo);
  if (!cods.length || cods.some((c) => c !== 'ESTOQUE_INSUFICIENTE')) return false;
  if ((politicaDe(S).ESTOQUE_INSUFICIENTE || 'AVISA') !== 'BLOQUEIA') return false;
  const vale = vigenciaComImportacao(S);
  return (S.t.PRODUTOS || []).some((p) => {
    if (p.controla_estoque !== true) return false;
    const movs = S.t.MOVIMENTOS_ESTOQUE.filter((m) => m.product_id === p.product_id && vale(m.event_id));
    const agora = menorSaldoDe(movs);
    const sem = menorSaldoDe(movs.filter((m) => m.event_id !== eid));
    return sem.saldo < 0 && sem.saldo < agora.saldo;
  });
}

/**
 * Desfazer a importação logo depois de importá-la (passada 3), sem nenhum outro comando gravado desde o primeiro bloco:
 * aceito, cada animal que já existia volta ao que era e os que ela criou ficam anulados (02, seção 5.1).
 */
function oraculoDesfazerImediato(sis, cmd, r, S) {
  const snap = sis.snapImp;
  if (!snap || snap.import_id !== cmd.dados.import_id) return [];
  if (!r.ok) return [falha('DESFAZER_IMEDIATO:RECUSADO', 'desfazer a importação logo depois de importá-la foi recusado: ' + r.error.code + ' ' + r.error.message + ' ' + JSON.stringify((r.error.details || []).map((d) => d.codigo + ': ' + d.mensagem)).slice(0, 600))];
  const out = [];
  const antes = new Map(snap.animais.map((a) => [a.animal_id, a]));
  S.animais.forEach((a, id) => {
    const b = antes.get(id);
    if (!b) { if (a.situacao_cadastral !== 'ANULADO') out.push(falha('DESFAZER_IMEDIATO:CRIADO', a.codigo_interno + ', criado pela importação desfeita, está ' + a.situacao_cadastral)); return; }
    const dif = PROJETADOS.filter((c) => norm(a[c]) !== norm(b[c]));
    if (dif.length) out.push(falha('DESFAZER_IMEDIATO:' + dif[0], a.codigo_interno + ' não voltou ao que era antes da importação desfeita: ' + dif.map((c) => c + ' ' + JSON.stringify(b[c]) + ' → ' + JSON.stringify(a[c])).join('; ')));
  });
  return out;
}
/**
 * O cadastro que o lançamento usa mudou depois dele: o produto ou o protocolo desativado, a estação com outras datas (o
 * registro ficou fora dela), o pasto de destino desativado.
 */
function cadastroMudou(S, e) {
  const achar = (aba, pk, id) => (S.t[aba] || []).find((x) => x[pk] === id) || {};
  if ((S.t.SANIDADE || []).some((r) => r.event_id === e.event_id && ((r.produto_id && achar('PRODUTOS', 'product_id', r.produto_id).ativo === false) || (r.protocol_id && achar('PROTOCOLOS_SANITARIOS', 'protocol_id', r.protocol_id).ativo === false)))) return true;
  if ((S.t.REPRODUCAO || []).some((r) => {
    if (r.event_id !== e.event_id || !r.estacao_id) return false;
    const est = achar('ESTACOES_MONTA', 'estacao_id', r.estacao_id);
    return !!est.data_inicio && (r.data < est.data_inicio || (r.tipo_evento !== 'DIAGNOSTICO_GESTACAO' && r.data > est.data_fim));
  })) return true;
  return S.t.EVENTO_ANIMAIS.some((l) => l.event_id === e.event_id && l.pasto_destino_id && achar('PASTOS', 'pasture_id', l.pasto_destino_id).status !== 'ATIVO');
}
/** Os tipos de manejo da Fase 3 (a correção sem mudança, mais tarde, é deles). */
const MANEJO = ['PESAGEM', 'SANIDADE', 'ESTOQUE', 'REPRODUCAO', 'DESMAMA', 'CASTRACAO', 'OCORRENCIA'];
/**
 * Recusas que a correção sem mudança, mais tarde, pode receber por desenho: o que mudou no meio muda a conta (o acerto pela
 * contagem que passa a bater com o saldo, a dose por kg sem a pesagem estornada, a idade da gestação acima dos dias de
 * gestação mudados, a cria que entrou acima da idade de desmama mudada, o marco zero levado para depois, o acerto de
 * estoque do produto cujo controle foi desligado: o acerto só existe com o saldo controlado) e, pela política BLOQUEIA, os
 * avisos de agora.
 */
const RECUSAS_DA_CORRECAO_TARDIA = ['VALOR_IGUAL', 'SEM_PESO', 'VALOR_FORA_DA_FAIXA', 'NAO_E_CRIA', 'ANTES_DO_MARCO_ZERO', 'PRODUTO_SEM_ESTOQUE'];
/**
 * Fuzz das Fases 1 a 3, passada 2: o lançamento de manejo que vale, corrigido sem mudança nenhuma muito depois do registro,
 * é aceito (ou sem alteração): o que ele usava (o produto, o protocolo, a estação, o pasto, o parceiro, a categoria
 * desativados ou mudados depois) continua valendo na correção, e o problema antigo não o bloqueia (seção 10.5). Com a
 * importação em curso, todo comando é recusado (16.8).
 */
/**
 * Revisão final da Fase 3 (achado 11): o procedimento de um protocolo já cumprido por alguma aplicação não muda no cadastro
 * (PROTOCOLO_EM_USO): as aplicações contam na agenda pelo protocolo; o protocolo sem aplicação muda livremente.
 */
function oraculoProcedimentoProtocolo(cmd, r, A) {
  if (cmd.rota !== 'protocolo.salvar' || !cmd.dados || !cmd.dados.protocol_id || !cmd.dados.campos || cmd.dados.campos.tipo_procedimento === undefined || cmd.outraChave || cmd.reenvio) return [];
  const antes = (A.t.PROTOCOLOS_SANITARIOS || []).find((p) => p.protocol_id === cmd.dados.protocol_id);
  if (!antes || antes.tipo_procedimento === cmd.dados.campos.tipo_procedimento || A.emCurso.length) return [];
  const usado = (A.t.SANIDADE || []).some((x) => x.protocol_id === antes.protocol_id);
  const codigos = r.ok ? [] : (r.error.details || []).map((d) => d.codigo);
  contar(usado ? 'procedimento de protocolo usado recusado' : 'procedimento de protocolo sem uso trocado');
  if (usado && r.ok) return [falha('PROTOCOLO:PROCEDIMENTO', 'o procedimento do protocolo ' + antes.nome + ', já cumprido por aplicações, mudou para ' + cmd.dados.campos.tipo_procedimento)];
  if (usado && codigos.indexOf('PROTOCOLO_EM_USO') < 0) return [falha('PROTOCOLO:PROCEDIMENTO', 'a troca do procedimento do protocolo usado foi recusada sem PROTOCOLO_EM_USO: ' + JSON.stringify(codigos))];
  if (!usado && codigos.indexOf('PROTOCOLO_EM_USO') >= 0) return [falha('PROTOCOLO:PROCEDIMENTO', 'o protocolo sem aplicação foi recusado como em uso')];
  return [];
}
function oraculoCorrecaoTardia(cmd, r, A) {
  // O reenvio e a mesma chave com outro conteúdo copiam o comando (e a marca): o desfecho deles é outro oráculo.
  if (r.ok || A.emCurso.length || cmd.outraChave || cmd.reenvio) return [];
  const pol = politicaDe(A);
  const codigos = (r.error.details || []).map((d) => d.codigo);
  // Revisão final da Fase 3 (achado 2): a carência só barra a correção sem mudança quando a do próprio original (congelada) já
  // cobria uma venda para abate — nunca uma carência que a correção ganhasse pelo cadastro de hoje.
  const carenciaDoOriginal = () => {
    const ids = new Set(A.t.SANIDADE.filter((x) => x.event_id === cmd.dados.event_id).map((x) => x.health_id));
    let cobre = false;
    paresCarencia(A, vigenciaComImportacao(A)).forEach((x, k) => { if (x.abate && ids.has(k.split('|')[2])) cobre = true; });
    if (cobre) contar('correção tardia barrada pela carência do original');
    return cobre;
  };
  if (codigos.length && codigos.every((c) => RECUSAS_DA_CORRECAO_TARDIA.indexOf(c) >= 0 || (c !== 'CARENCIA_ATIVA' && pol[c] === 'BLOQUEIA') || (c === 'CARENCIA_ATIVA' && (pol[c] || 'BLOQUEIA') === 'BLOQUEIA' && carenciaDoOriginal()))) return [];
  // O lançamento do evento foi rateado por um RATEIO que vale: a correção gravaria outro lançamento (seção 57).
  if (rateioDependente(A, cmd.dados.event_id, r)) { contar('correção tardia barrada pelo rateio do lançamento'); return []; }
  return [falha('CORRECAO_TARDIA:RECUSADA', 'a correção sem mudança, mais tarde, de ' + cmd.dados.tipo + (cmd.dados.subtipo ? '/' + cmd.dados.subtipo : '') + ' foi recusada: ' + r.error.code + ' ' + r.error.message + ' ' + JSON.stringify((r.error.details || []).map((d) => d.codigo + ': ' + d.mensagem)).slice(0, 700))];
}
/**
 * Revisão da Fase 3: a correção sem mudança, depois de mudar o cadastro (o custo, a categoria, o fator do produto; o
 * intervalo do protocolo; o controle de estoque), tem o mesmo efeito do original — o fato não é reprecificado: na aplicação
 * com o mesmo produto, o custo unitário da saída, a conta do consumo e a próxima aplicação de cada animal; na entrada de
 * estoque do mesmo produto, a quantidade comprada e o movimento de entrada (o original tinha, o substituto tem).
 */
function oraculoEfeitoCongelado(cmd, r, A, S) {
  if (!r.ok || cmd.outraChave || cmd.reenvio || !r.data || !r.data.event_id || (r.meta && (r.meta.duplicado || r.meta.semAlteracao))) return [];
  const o = cmd.dados.event_id;
  const n = r.data.event_id;
  const de = (T, aba, eid) => (T.t[aba] || []).filter((x) => x.event_id === eid);
  const out = [];
  const tipo = cmd.dados.tipo;
  if (tipo === 'SANIDADE') {
    const so = de(A, 'MOVIMENTOS_ESTOQUE', o).filter((m) => m.tipo === 'SAIDA');
    const sn = de(S, 'MOVIMENTOS_ESTOQUE', n).filter((m) => m.tipo === 'SAIDA');
    if (so.length === 1 && sn.length === 1 && so[0].product_id === sn[0].product_id) {
      contar('correção tardia: custo da saída conferido');
      if ((so[0].custo_unitario || null) !== (sn[0].custo_unitario || null)) out.push(falha('CORRECAO_TARDIA:CUSTO', 'a correção sem mudança reprecificou a saída: custo unitário ' + so[0].custo_unitario + ' → ' + sn[0].custo_unitario));
      const fo = de(A, 'FINANCEIRO', o).filter((f) => f.product_id);
      const fn = de(S, 'FINANCEIRO', n).filter((f) => f.product_id);
      if (fo.length === 1 && fn.length === 1 && fo[0].conta_id !== fn[0].conta_id) out.push(falha('CORRECAO_TARDIA:CONTA', 'a correção sem mudança trocou a conta do consumo'));
    }
    // Rodada 2 (achados 1 e 4): a aplicação por peso corrigida sem mudança mantém a dose de cada animal e a saída, mesmo com
    // a pesagem lançada depois (o preparo) ou o peso de referência e a validade do peso mudados depois.
    const eo = A.ev.get(o) || {};
    if ((eo.payload_json || {}).modo_dose === 'POR_PESO') {
      contar('correção tardia: dose por peso conferida');
      const doseO = new Map(de(A, 'SANIDADE', o).map((x) => [x.animal_id, x.dose]));
      de(S, 'SANIDADE', n).forEach((x) => { if (doseO.has(x.animal_id) && doseO.get(x.animal_id) !== x.dose) out.push(falha('CORRECAO_TARDIA:DOSE', 'a correção sem mudança refez a dose por peso: ' + doseO.get(x.animal_id) + ' → ' + x.dose)); });
      if (so.length === 1 && sn.length === 1 && so[0].quantidade !== sn[0].quantidade) out.push(falha('CORRECAO_TARDIA:SAIDA', 'a correção sem mudança mudou a saída do frasco: ' + so[0].quantidade + ' → ' + sn[0].quantidade));
    }
    const po = new Map(de(A, 'SANIDADE', o).map((x) => [x.animal_id, x]));
    de(S, 'SANIDADE', n).forEach((x) => {
      const y = po.get(x.animal_id);
      if (!y || y.protocol_id !== x.protocol_id || y.data_aplicacao !== x.data_aplicacao) return;
      contar('correção tardia: próxima aplicação conferida');
      if ((y.data_proxima_aplicacao || null) !== (x.data_proxima_aplicacao || null)) out.push(falha('CORRECAO_TARDIA:PROXIMA', 'a correção sem mudança mudou a próxima aplicação: ' + y.data_proxima_aplicacao + ' → ' + x.data_proxima_aplicacao));
    });
  }
  if (tipo === 'ESTOQUE' && cmd.dados.subtipo === 'ENTRADA') {
    const fo = de(A, 'FINANCEIRO', o)[0];
    const fn = de(S, 'FINANCEIRO', n)[0];
    if (fo && fn && fo.product_id === fn.product_id) {
      contar('correção tardia: entrada de estoque conferida');
      if (fo.quantidade !== fn.quantidade) out.push(falha('CORRECAO_TARDIA:QUANTIDADE', 'a correção sem mudança mudou a quantidade comprada: ' + fo.quantidade + ' → ' + fn.quantidade));
      const mo = de(A, 'MOVIMENTOS_ESTOQUE', o).filter((m) => m.tipo === 'ENTRADA').length;
      const mn = de(S, 'MOVIMENTOS_ESTOQUE', n).filter((m) => m.tipo === 'ENTRADA').length;
      if (mo !== mn) out.push(falha('CORRECAO_TARDIA:MOVIMENTO', 'a correção sem mudança ' + (mo ? 'apagou' : 'criou') + ' o movimento de entrada'));
    }
  }
  return out;
}
function oraculoCorrecaoIdentica(sis, cmd, r, S, dv0) {
  const snap = sis.snap;
  if (!snap || snap.eid !== cmd.dados.event_id || snap.dv !== dv0 || (r.ok && r.meta && r.meta.semAlteracao)) return [];
  // O mesmo pedido, sobre o mesmo estado (só o original no lugar dele), não tem por que ser recusado.
  if (!r.ok) return [falha('CORRECAO_IDENTICA:RECUSADA', 'a correção logo depois do registro, com a mesma especificação (' + snap.tipo + '), foi recusada: ' + r.error.code + ' ' + r.error.message + ' ' + JSON.stringify((r.error.details || []).map((d) => d.codigo + ': ' + d.mensagem)).slice(0, 600))];
  const out = [];
  const depois = new Map(snap.depois.map((a) => [a.animal_id, a]));
  S.animais.forEach((a, id) => {
    const b = depois.get(id);
    if (!b) { out.push(falha('CORRECAO_IDENTICA:CRIADO', 'a correção idêntica (' + snap.tipo + ') criou ' + a.codigo_interno + ' em vez de reaproveitar o animal')); return; }
    const dif = PROJETADOS.filter((c) => (c === 'evento_origem_id' ? (b[c] === snap.eid ? a[c] !== r.data.event_id : norm(a[c]) !== norm(b[c])) : norm(a[c]) !== norm(b[c])));
    if (dif.length) out.push(falha('CORRECAO_IDENTICA:' + dif[0], a.codigo_interno + ' mudou com a correção idêntica (' + snap.tipo + '): ' + dif.map((c) => c + ' ' + JSON.stringify(b[c]) + ' → ' + JSON.stringify(a[c])).join('; ')));
  });
  return out;
}

/** Atualiza a memória do gerador depois de um passo aceito (especificação do lançamento, importação, último aceito). */
function memorizar(sis, k, cmd, r, A, S) {
  // "Valide de novo": a confirmação recusou porque o resultado da validação mudou.
  if (r && !r.ok && cmd.rota === 'importacao.importarBloco' && r.error.code === 'CONFLICT' && sis.imps.has(cmd.dados.import_id)) sis.imps.get(cmd.dados.import_id).revalidar = true;
  if (!r || !r.ok || cmd.rota === 'operacao.status') return;
  // Sem alteração não há operação nem chave gravada: o reenvio dele seria um comando novo.
  if (!cmd.reenvio && !(r.meta && r.meta.semAlteracao)) { sis.ultimoAceito = { k, cmd }; (sis.aceitos = sis.aceitos || []).push({ k, cmd }); }
  if (r.data && Array.isArray(r.data.animais)) sis.foco = r.data.animais.map((a) => a.animal_id).concat(sis.foco || []).slice(0, 4);
  if (cmd.rota === 'importacao.criar') sis.imps.set(r.data.import_id, { mapa: cmd.mapa, validado: 0 });
  if (cmd.rota === 'importacao.validarBloco') { const m = sis.imps.get(cmd.dados.import_id); if (m) { m.validado = cmd.dados.bloco; m.revalidar = false; } }
  // O reenvio (duplicado) não cria nada: refazer a especificação por ele apagaria os animais que o original criou
  // (passada 3: a correção seguinte criava animais novos em vez de reaproveitar os do lançamento).
  if (cmd.spec && !cmd.reenvio && !(r.meta && r.meta.duplicado) && r.data && r.data.event_id && /^evento\.(registrar|corrigir)$/.test(cmd.rota)) {
    // Os animais que o lançamento criou vão com o mesmo animal_id na correção: o item novo recebe o animal criado, na
    // ordem do código interno (a ordem de criação, que é a dos itens).
    const eid = r.data.event_id;
    const ls = S.t.EVENTO_ANIMAIS.filter((l) => l.event_id === eid);
    const novos = ls.map((l) => l.animal_id).filter((id, i, a) => a.indexOf(id) === i && !A.animais.has(id)).sort((a, b) => cmp((S.animais.get(a) || {}).codigo_interno || '', (S.animais.get(b) || {}).codigo_interno || ''));
    const spec = js(cmd.spec);
    let n = 0;
    const T = TIPOS.get(spec.tipo);
    if (T && T.criados) T.criados(spec, () => novos[n++] || null);
    sis.specs.set(eid, { spec });
  }
}

// ------------------------------------------------------------------ sequências, repetição e encolhimento ----
function opcoesDaSemente(semente) {
  const rnd = aleatorio(semente ^ 0x5bd1e995);
  const o = { ordem: rnd() < 0.5 ? 'alpha' : 'reverse', reuso: rnd() < 0.5, vazio: rnd() < 0.12 };
  // Fuzz das Fases 1 a 5, passada 2 (CONTRATOS, seção 81.4): a segunda propriedade na montagem, sorteada num gerador à parte para
  // metade das sementes a partir de SEMENTE_DUAS_PROPRIEDADES. Sem ela, a propriedade nova do gerador era rara e quase nunca
  // ganhava pasto e animais: o filtro de propriedade dos oráculos da Fase 5 caía sempre na fazenda inteira. As sementes anteriores
  // (as fixas do npm test e as bases das regressões) não mudam.
  if (semente >= SEMENTE_DUAS_PROPRIEDADES && aleatorio((semente ^ 0x9e3779b9) >>> 0)() < 0.5) o.duasPropriedades = true;
  // Fuzz das Fases 1 a 5, passada 3 (CONTRATOS, seção 82.2): o GMD medido e a estação cheia (`escolherPassada3F5`), num gerador à
  // parte, em 60% das sementes a partir de SEMENTE_GANHO_MEDIDO. Sem eles, o intervalo de GMD que conta (duas pesagens de balança
  // na mesma permanência, com os dias mínimos e o n mínimo) e a estação com fêmeas expostas e diagnosticadas bastantes quase não
  // apareciam: os modelos do GMD por categoria e por pasto e da reprodução conferiam só a célula vazia. As sementes anteriores (as
  // fixas do npm test, as bases das regressões e a leva 1 da passada 3) não mudam.
  if (semente >= SEMENTE_GANHO_MEDIDO && aleatorio((semente ^ 0x27d4eb2d) >>> 0)() < 0.6) o.ganhoMedido = true;
  return o;
}
const SEMENTE_DUAS_PROPRIEDADES = 14850000;
const SEMENTE_GANHO_MEDIDO = 14890000;
/**
 * Roda uma semente: gera e executa `passos` comandos. {semente, opcoes, comandos (simbólicos), falha, k, stats}. `fora` (opcional):
 * recebe o sistema (`fora.sis`), para os testes que conferem os oráculos sobre a base final (tests/fase5.fuzz.regressoes.test.js).
 */
function rodar(semente, passos, fora) {
  // A semente nas opções: o sorteio dos oráculos da Fase 5 (`sorteadorF5`) é o mesmo na reprodução e no encolhimento.
  const opcoes = Object.assign(opcoesDaSemente(semente), { semente });
  const sis = montar(opcoes);
  if (fora) fora.sis = sis;
  const rnd = aleatorio(semente);
  // O retrato da viagem no tempo sai de um gerador à parte: as sequências de comandos de cada semente não mudam com ele.
  const rt = aleatorio((semente ^ 0x6c8e9cf5) >>> 0);
  // O ensaio da correção também sai de um gerador à parte (CONTRATOS, seção 50).
  const rc = aleatorio((semente ^ 0x2f6b3a1d) >>> 0);
  // Fase 4, E4.7: o comando do mês (financeiro.fechamento) no lugar do período fechado pelo parâmetro, num gerador à parte.
  const rf = aleatorio((semente ^ 0x1b873593) >>> 0);
  // Fase 4, E4.6: os preços de referência e o valor de abertura pela tabela, num gerador à parte.
  const rp = aleatorio((semente ^ 0x5bd1e995) >>> 0);
  // Fuzz das Fases 1 a 4, passada 1: as interações da Fase 4, num gerador à parte.
  const r4 = aleatorio((semente ^ 0x3c6ef372) >>> 0);
  // Revisão da Fase 4, rodada 2: a volta ao rebanho sob o rateio por dias, num gerador à parte.
  const r5 = aleatorio((semente ^ 0x27d4eb2f) >>> 0);
  // Revisão da Fase 4, rodada 3: as interações da rodada, num gerador à parte.
  const r6 = aleatorio((semente ^ 0x165667b1) >>> 0);
  // Revisão da Fase 4, rodada 5 (achado 9): o rateio por dias sem a composição (o legado), num gerador à parte.
  const r7 = aleatorio((semente ^ 0x85ebca6b) >>> 0);
  // Fuzz das Fases 1 a 5, passada 3: o GMD medido e a estação cheia, num gerador à parte (só com `opcoes.ganhoMedido`).
  const r8 = aleatorio((semente ^ 0xc2b2ae35) >>> 0);
  const log = [];
  const stats = { aceitos: 0, recusados: 0, porRotulo: {}, porEvento: {} };
  let t = tabelas(sis);
  const inicial = oraculoGlobal(sis, estado(t), []);
  if (inicial.length) return { semente, opcoes, comandos: [], falha: inicial[0], falhas: inicial, k: -1, stats };
  for (let k = 0; k < passos; k++) {
    const S = estado(t);
    S.foco = sis.foco;
    const cmd = gerar(sis, S, rnd, k);
    if (!cmd) continue;
    escolherFechamento(S, rf, cmd);
    escolherPatrimonio(sis, S, rp, cmd);
    escolherFase4(sis, S, r4, cmd);
    escolherVoltaPorDias(sis, S, r5, cmd);
    escolherRodada3(sis, S, r6, cmd);
    if (opcoes.ganhoMedido) escolherPassada3F5(sis, S, r8, cmd, k);
    const tempo = escolherTempo(sis, S, rt, k);
    if (tempo) cmd.tempo = tempo;
    const correcao = escolherCorrecao(S, rc, k);
    if (correcao) cmd.correcao = correcao;
    log.push(Object.assign({ k }, gravavel(sis, cmd)));
    const ex = executar(sis, k, cmd, t);
    const rot = cmd.rotulo || cmd.rota;
    stats.porRotulo[rot] = stats.porRotulo[rot] || { ok: 0, recusa: {} };
    if (ex.r && ex.r.ok) { stats.aceitos++; stats.porRotulo[rot].ok++; contarEvento(stats, cmd, ex.r); } else if (ex.r) {
      stats.recusados++;
      const det = (ex.r.error.details || [])[0];
      if (process.env.FUZZ_LOG_TRAVA && det && /^INTEGRIDADE_/.test(det.codigo)) console.log('TRAVA semente ' + semente + ' passo ' + k + ' ' + rot + ' ' + ex.r.error.code + ' ' + det.codigo + ': ' + det.mensagem);
      const c = ex.r.error.code + (det ? ':' + det.codigo : '');
      stats.porRotulo[rot].recusa[c] = (stats.porRotulo[rot].recusa[c] || 0) + 1;
    }
    if (ex.falhas.length) return { semente, opcoes, comandos: log, falha: ex.falhas[0], falhas: ex.falhas, k, stats };
    nomear(sis, k, t, ex.depoisT);
    memorizar(sis, k, cmd, ex.r, estado(t), ex.S);
    t = ex.depoisT;
    if (escolherLegado(sis, estado(t), r7, cmd, ex.r)) { log[log.length - 1].legado = true; t = tabelas(sis); }
  }
  // Fuzz das Fases 1 a 5, passada 1 (CONTRATOS, seção 80): os oráculos da Fase 5 no fim da semente, sobre a base final (a marca
  // `fim` no registro repete esta conferência na reprodução e no encolhimento).
  const fim = oraculosFase5(sis, estado(t), passos);
  if (fim.length) { log.push({ k: passos, fim: true }); return { semente, opcoes, comandos: log, falha: fim[0], falhas: fim, k: passos, stats }; }
  stats.cota = sis.cota || {};
  return { semente, opcoes, comandos: log, falha: null, stats };
}
// ------------------------------------------------------------------ cota da Sheets API ----
/**
 * Orçamento de requisições por envio (CONTRATOS, seção 69; o de folga zero, comando a comando, é
 * tests/cota.orcamento.test.js): a Sheets API aceita 60 leituras e 60 gravações por minuto por usuário. Aqui é o TETO por
 * rota e desfecho, [leituras, gravações] da Sheets API num envio, calibrado em 48 sementes (13610000 a 13610047, 100
 * passos) e conferido em todo envio do teste aleatório:
 *  - comando aceito: 3 leituras (a estrutura da planilha, a carga das abas sob o lock e a conferência da linha anexada
 *    na fase A) e até 6 gravações (fases A, B e C da unidade de trabalho; a propriedade, a baixa e o desdobramento de
 *    parcela gravam a 6ª);
 *  - recusa (VALIDATION, CONFLICT, NEEDS_CONFIRMATION...) e reenvio duplicado: 2 leituras e NENHUMA gravação — a recusa
 *    não toca a planilha;
 *  - importação e anexo leem antes da unidade de trabalho: o criar e o anexo leem a situação da chave antes de o arquivo ir
 *    para o Drive (sobe só se a operação não está confirmada), o bloco relê o arquivo e a importação (validarBloco), e o
 *    concluir confere o estado e faz o backup sob o lock antes de concluir (6 leituras); o anexo.remover, depois de gravar,
 *    relê ANEXOS para saber que arquivos ninguém mais usa antes de mandá-los para a lixeira (4 leituras);
 *  - a recusa que vem DEPOIS de o arquivo ir para o Drive (importacao.criar: outra importação em andamento, CONFLICT, ou o
 *    mesmo arquivo de novo, NEEDS_CONFIRMATION; anexo.adicionar: a entidade que não existe, NOT_FOUND) relê a situação da
 *    chave antes de mandar o arquivo para a lixeira (4 leituras): nunca joga fora o arquivo de uma operação que pode ter
 *    sido confirmada. No importacao.criar, achada na leva de 300 sementes (13620079, "importar o mesmo arquivo de novo" com
 *    outra importação em andamento), fora das 48 da calibração.
 * Medido em cada envio no fake (o reenvio do aviso aceito é outro envio, medido à parte) e somado nas estatísticas da semente
 * (`sis.cota`, por rota e desfecho).
 */
const ORCAMENTO_COTA = {
  padrao: { aceito: [3, 6], recusa: [2, 0] },
  'importacao.criar': { aceito: [4, 6], recusa: [4, 0] },
  'importacao.validarBloco': { aceito: [4, 6], recusa: [3, 0] },
  'importacao.concluir': { aceito: [6, 6], recusa: [3, 0] },
  'anexo.adicionar': { aceito: [4, 6], recusa: [4, 0] },
  'anexo.remover': { aceito: [4, 6], recusa: [4, 0] },
};
function oraculoCota(sis, cmd, r, medidas) {
  const desfecho = !r ? 'EXCECAO' : r.ok ? (r.meta && r.meta.duplicado ? 'DUPLICADO' : 'OK') : r.error.code;
  const chave = cmd.rota + ' ' + desfecho;
  sis.cota = sis.cota || {};
  const out = [];
  const teto = ORCAMENTO_COTA[cmd.rota] || ORCAMENTO_COTA.padrao;
  medidas.forEach((m, i) => {
    const c = sis.cota[chave] = sis.cota[chave] || { n: 0, leituras: 0, gravacoes: 0, maxLeituras: 0, maxGravacoes: 0 };
    c.n += 1; c.leituras += m.leituras; c.gravacoes += m.gravacoes;
    c.maxLeituras = Math.max(c.maxLeituras, m.leituras); c.maxGravacoes = Math.max(c.maxGravacoes, m.gravacoes);
    // O desfecho de cada envio: o último é o de `r`; o anterior (o que pediu confirmação), uma recusa.
    const aceito = i === medidas.length - 1 && desfecho === 'OK';
    const [maxL, maxG] = aceito ? teto.aceito : teto.recusa;
    if (desfecho === 'EXCECAO') return;
    if (m.leituras > maxL || m.gravacoes > maxG) {
      out.push(falha('COTA:ORCAMENTO', cmd.rota + ' (' + (aceito ? 'aceito' : i === medidas.length - 1 ? desfecho : 'NEEDS_CONFIRMATION') + '): ' + m.leituras + ' leitura(s) e ' + m.gravacoes + ' gravação(ões) da Sheets API num envio; o teto é ' + maxL + ' e ' + maxG + ' (por método: ' + JSON.stringify(m.porMetodo) + ')'));
    }
  });
  return out;
}
/** Registro ou correção aceitos (sem o reenvio duplicado), por tipo do registro e subtipo: a cobertura de cada entrada. */
function contarEvento(stats, cmd, r) {
  if (!/^evento\.(registrar|corrigir)$/.test(cmd.rota) || (r.meta && (r.meta.duplicado || r.meta.semAlteracao))) return;
  const d = cmd.dados || {};
  const k = chaveDosDados(d) + (d.subtipo && d.tipo !== 'AJUSTE_INVENTARIO' ? '/' + d.subtipo : '');
  stats.porEvento[k] = (stats.porEvento[k] || 0) + 1;
}
function gravavel(sis, cmd) {
  const o = { rota: cmd.rota, dados: simbolizar(sis, cmd.dados), avisos: cmd.avisos, aceitar: cmd.aceitar };
  if (cmd.simular) o.simular = true;
  if (cmd.dvVelha) o.dvVelha = true;
  if (cmd.dvAtual) o.dvAtual = true;
  if (cmd.semJustAviso) o.semJustAviso = true;
  if (cmd.estornoImediato) o.estornoImediato = true;
  if (cmd.correcaoIdentica) o.correcaoIdentica = true;
  if (cmd.correcaoTardia) o.correcaoTardia = true;
  if (cmd.relogio) o.relogio = cmd.relogio;
  if (cmd.tempo) o.tempo = cmd.tempo;
  if (cmd.correcao) o.correcao = cmd.correcao;
  // A especificação do lançamento (o ensaio da correção usa a entrada do gerador também na repetição e no encolhimento).
  if (cmd.spec) o.spec = simbolizar(sis, cmd.spec);
  if (cmd.desfazerImediato) o.desfazerImediato = true;
  if (cmd.chaveDe !== undefined) { o.chaveDe = cmd.chaveDe; if (cmd.outraChave) o.outraChave = true; else o.reenvio = true; }
  if (cmd.chaveFixa) o.chaveFixa = cmd.chaveFixa;
  if (cmd.rotulo) o.rotulo = cmd.rotulo;
  return o;
}
/**
 * Repete uma sequência simbólica num sistema novo; devolve a primeira falha ({assinatura, mensagem, k}) ou null.
 * Comando cujo símbolo ficou sem dono (o passo que o criava saiu) é pulado.
 */
function reproduzir(opcoes, comandos, sisFora) {
  const sis = montar(opcoes);
  if (sisFora) { sisFora.sis = sis; sisFora.resultados = {}; }
  let t = tabelas(sis);
  const inicial = oraculoGlobal(sis, estado(t), []);
  if (inicial.length) return Object.assign({ k: -1 }, inicial[0]);
  const feitos = new Set();
  for (const c of comandos) {
    if (c.fim) {
      const f = oraculosFase5(sis, estado(t), c.k);
      if (f.length) return Object.assign({ k: c.k }, f[0]);
      continue;
    }
    const faltou = [];
    const dados = resolver(sis, c.dados, faltou);
    if (faltou.length) continue;
    // O reenvio (com o mesmo conteúdo ou outro) sem o comando que gravou a chave seria um comando novo: fica fora.
    if (c.chaveDe !== undefined && !feitos.has(c.chaveDe)) continue;
    feitos.add(c.k);
    const cmd = Object.assign({}, c, { dados });
    if (c.spec) cmd.spec = resolver(sis, c.spec, []);
    const ex = executar(sis, c.k, cmd, t);
    if (sisFora && ex.r) sisFora.resultados[c.k] = ex.r.ok ? 'OK' : ex.r.error.code + ':' + (ex.r.error.details || []).map((d) => d.codigo).join(',');
    if (ex.falhas.length) return Object.assign({ k: c.k }, ex.falhas[0]);
    nomear(sis, c.k, t, ex.depoisT);
    if (ex.r) memorizar(sis, c.k, cmd, ex.r, estado(t), ex.S);
    t = ex.depoisT;
    if (c.legado && ex.r && ex.r.ok && ex.r.data && ex.r.data.event_id && apagarComposicao(sis, ex.r.data.event_id)) t = tabelas(sis);
  }
  return null;
}
/** ddmin: a menor sequência (de comandos inteiros) que ainda falha com a mesma assinatura. */
function encolher(opcoes, comandos, assinatura, limite) {
  let atual = comandos.slice();
  const falhaIgual = (l) => { const f = reproduzir(opcoes, l); return !!f && f.assinatura === assinatura; };
  let n = 2;
  let tentativas = 0;
  const max = limite || 400;
  // A falha acontece no último comando: os posteriores já não existem.
  while (atual.length >= 2 && tentativas < max) {
    const tam = Math.ceil(atual.length / n);
    let reduziu = false;
    for (let i = 0; i < n && tentativas < max; i++) {
      const sem = atual.slice(0, i * tam).concat(atual.slice((i + 1) * tam));
      if (!sem.length) continue;
      tentativas++;
      if (falhaIgual(sem)) { atual = sem; n = Math.max(n - 1, 2); reduziu = true; break; }
    }
    if (!reduziu) {
      if (n >= atual.length) break;
      n = Math.min(atual.length, n * 2);
    }
  }
  return { comandos: atual, tentativas };
}
/**
 * Revisão da Fase 4, rodada 5 (achado 9): o rateio por dias gravado antes da composição (a base de uma implantação anterior à rodada 3,
 * ou a composição apagada à mão, que a integridade aceita), num gerador à parte (`r7`: as sequências das sementes não mudam): logo
 * depois de um rateio por dias aceito (o registro ou a correção; também o do escopo CATEGORIA, desde a rodada 6, achado 1: sem a
 * composição, os dias contados dele são os de presença no rebanho, que o modelo sabe), às vezes a
 * composição sai do payload, como a planilha guardaria o rateio antigo. Naquele instante os números são os mesmos (os dias contados
 * hoje são os da composição); daí em diante, o modelo das linhas cruas confere o rateio antigo pela regra dele
 * (`partesLegadoModelo`): os dias como em D, e os que faltam fora de toda passagem no não alocado de D. A marca `legado` fica no
 * comando, para a repetição e o encolhimento. true quando apagou.
 */
function escolherLegado(sis, S, r7, cmd, r) {
  if (!r || !r.ok || !/^evento\.(registrar|corrigir)$/.test(cmd.rota) || (r.meta && (r.meta.duplicado || r.meta.semAlteracao)) || !r.data || !r.data.event_id) return false;
  const linha = S.t.RATEIOS.find((x) => x.event_id === r.data.event_id);
  if (!linha || !porDiasModelo(S, linha) || !linha.periodo_inicio || !linha.periodo_fim) return false;
  if (r7() >= 0.3) return false;
  if (!apagarComposicao(sis, r.data.event_id)) return false;
  contar('rateio legado: composição apagada (o rateio antigo)');
  if (linha.escopo_tipo === 'CATEGORIA') contar('rateio legado: composição apagada no escopo CATEGORIA (os dias de presença)');
  return true;
}
/**
 * Apaga a composição do payload do evento RATEIO na planilha (a edição à mão, sem comando: a versão dos dados não muda). Os retratos
 * guardados de um passo para o outro (a viagem no tempo, as visões, os custos e as passagens) são refeitos no próximo passo. true quando
 * havia composição.
 */
function apagarComposicao(sis, eventId) {
  const banco = sis.banco();
  const m = sis.gas.planilhas.matriz(banco, 'EVENTOS');
  const cab = m[0];
  const ip = cab.indexOf('event_id');
  const ij = cab.indexOf('payload_json');
  const i = m.findIndex((l, n) => n > 0 && l[ip] === eventId);
  if (i < 1 || ij < 0) return false;
  const pj = typeof m[i][ij] === 'string' ? JSON.parse(m[i][ij] || 'null') : m[i][ij];
  if (!pj || typeof pj !== 'object' || !pj.composicao_dias) return false;
  delete pj.composicao_dias;
  sis.gas.planilhas.gravar(banco, 'EVENTOS', i + 1, ij + 1, [[JSON.stringify(pj)]]);
  sis.tempo = null;
  sis.retratoVisoes = null;
  sis.retratoCustos = null;
  sis.retratoPassagens = null;
  sis.retratoPassagensAntes = null;
  return true;
}
/** Os animais com alocação de um rateio por dias sem a composição (o antigo), em qualquer rateio do lançamento. */
function animaisDoLegado(S) {
  const legados = new Set();
  S.t.RATEIOS.forEach((r) => {
    if (!porDiasModelo(S, r)) return;
    const e = S.ev.get(r.event_id) || {};
    const pj = typeof e.payload_json === 'string' ? JSON.parse(e.payload_json || 'null') : e.payload_json;
    if (!pj || !pj.composicao_dias) legados.add(r.rateio_id);
  });
  const out = new Set();
  if (legados.size) S.t.ALOCACOES_FINANCEIRAS.forEach((a) => { if (legados.has(a.rateio_id)) out.add(a.animal_id); });
  return out;
}
function relatorio(r, minimo) {
  return 'FUZZ: semente ' + r.semente + ' (opções ' + JSON.stringify(r.opcoes) + ') falhou no passo ' + r.k + ' [' + r.falha.assinatura + ']: ' + r.falha.mensagem +
    '\nSequência mínima (' + minimo.length + ' comandos):\n' + JSON.stringify({ opcoes: r.opcoes, assinatura: r.falha.assinatura, comandos: minimo }, null, 1);
}

// ------------------------------------------------------------------ Fase 4, E4.6: preços e patrimônio ----
/**
 * Fase 4, E4.6 (CONTRATOS, seção 60): os comandos dos preços de referência e do valor de abertura pela tabela entram num
 * gerador à parte (`rp`, as sequências das sementes não mudam até o primeiro comando trocado; o comando trocado fica gravado na
 * sequência, para a repetição e o encolhimento): o rebanho inicial sorteado às vezes vai com o valor de abertura pela tabela
 * (e, raro, com um valor digitado junto: a recusa VALOR_ABERTURA_DA_TABELA), e um passo sorteado vira `preco.salvar` (os três
 * escopos, as três bases, o início no marco zero, antes dele, no meio, no futuro; o fim; as recusas e o mesmo preço de novo) ou
 * `preco.aplicarAbertura` (aplicar, aplicar de novo, desfazer; um rebanho inicial só; sem a justificativa), com a prévia do
 * servidor tirada antes, para o oráculo do efeito comparar com o que gravou.
 */
function escolherPatrimonio(sis, S, rp, cmd) {
  if (!S.marco) return;
  const x = rp();
  if (cmd.rota === 'evento.registrar' && cmd.spec && cmd.spec.tipo === 'ENTRADA_INICIAL') {
    // A cópia de um comando já enviado (o reenvio, a mesma chave com outro conteúdo) fica como foi gerada: refazer os dados dela
    // pela especificação apagaria o conteúdo mudado (semente 9710033: a mesma chave com o mesmo conteúdo, aceita como duplicada,
    // e o oráculo esperava IDEMPOTENCY_MISMATCH) ou mudaria o reenvio. O sorteio é tirado igual, para as sequências não mudarem.
    const copia = !!(cmd.reenvio || cmd.outraChave || cmd.chaveDe !== undefined || cmd.chaveFixa);
    if (x < 0.35) {
      const comValor = rp() < 0.1;
      if (copia) return;
      cmd.spec.tabela = true;
      if (comValor) cmd.spec.tabelaComValor = true;
      cmd.dados = montarDados(sis, cmd.spec);
      cmd.rotulo = 'ENTRADA_INICIAL pela tabela';
    }
    return;
  }
  if (x > 0.075) return;
  const novo = rp() < 0.6 ? gerarPreco(S, rp) : gerarAbertura(sis, S, rp);
  if (!novo) return;
  ['spec', 'simular', 'dvVelha', 'dvAtual', 'chaveDe', 'outraChave', 'reenvio', 'chaveFixa', 'estornoImediato', 'correcaoIdentica', 'correcaoTardia', 'desfazerImediato', 'relogio'].forEach((k) => { delete cmd[k]; });
  Object.assign(cmd, novo);
}
function gerarPreco(S, rp) {
  const marco = S.marco || D0;
  const escopo = pesado(rp, [['GERAL', 3], ['CATEGORIA', 5], ['ANIMAL', 2]]);
  const base = pesado(rp, [['CABECA', 3], ['KG_VIVO', 3], ['ARROBA', 3]]);
  const valor = base === 'CABECA' ? sorteio(rp, [150000, 280000, 333333, 450001]) : base === 'KG_VIVO' ? sorteio(rp, [850, 1000, 1123, 1350]) : sorteio(rp, [25000, 30000, 31750, 33300]);
  const campos = { escopo, base, valor };
  if (escopo === 'CATEGORIA') { const c = sorteio(rp, S.t.CATEGORIAS.filter((y) => y.ativo !== false)); if (!c) return null; campos.category_id = c.category_id; }
  if (escopo === 'ANIMAL') { const id = sorteio(rp, MOVEIS(S).filter((y) => existe(S, y))); if (!id) return null; campos.animal_id = id; }
  if (base === 'ARROBA' && rp() < 0.7) campos.rendimento_carcaca_pct = sorteio(rp, [48, 50, 52.5, 55]);
  const y = rp();
  campos.vigencia_inicio = y < 0.35 ? marco : y < 0.45 ? somaDias(marco, -30) : y < 0.9 ? somaDias(marco, Math.floor(rp() * (diasEntre(marco, HOJE) + 1))) : somaDias(HOJE, sorteio(rp, [1, 20]));
  if (rp() < 0.2) campos.vigencia_fim = somaDias(campos.vigencia_inicio, sorteio(rp, [0, 10, 60, 200]));
  if (rp() < 0.15) campos.fonte = 'cotação regional';
  const dados = { campos };
  let rotulo = 'preço ' + escopo.toLowerCase() + ' ' + base.toLowerCase();
  const z = rp();
  if (z < 0.03) { campos.valor = 0; rotulo = 'preço zerado (recusa)'; }
  else if (z < 0.05) { delete campos.category_id; delete campos.animal_id; campos.escopo = 'ANIMAL'; rotulo = 'valor manual sem o animal (recusa)'; }
  else if (z < 0.07) { campos.base = 'KG_VIVO'; campos.rendimento_carcaca_pct = 50; rotulo = 'rendimento fora da arroba (recusa)'; }
  else if (z < 0.09) { campos.vigencia_fim = somaDias(campos.vigencia_inicio, -1); rotulo = 'vigência invertida (recusa)'; }
  else if (z < 0.11 && (S.t.TABELA_PRECOS || []).length) { dados.preco_id = sorteio(rp, S.t.TABELA_PRECOS).preco_id; rotulo = 'editar preço (recusa)'; }
  else if (z < 0.15 && (S.t.TABELA_PRECOS || []).length) {
    const r = sorteio(rp, S.t.TABELA_PRECOS);
    dados.campos = {};
    ['escopo', 'animal_id', 'category_id', 'base', 'valor', 'rendimento_carcaca_pct', 'vigencia_inicio', 'vigencia_fim'].forEach((k) => { if (r[k] !== null && r[k] !== undefined && r[k] !== '') dados.campos[k] = r[k]; });
    rotulo = 'o mesmo preço de novo';
  }
  return { rota: 'preco.salvar', dados, rotulo };
}
function gerarAbertura(sis, S, rp) {
  const inis = S.t.EVENTOS.filter((e) => S.vig.get(e.event_id) && e.event_type === 'ENTRADA_INICIAL');
  const acao = rp() < 0.7 ? 'APLICAR' : 'DESFAZER';
  const dados = { acao, justificativa: 'Valor de abertura pela tabela de preços' };
  if (rp() < 0.25 && inis.length) dados.event_ids = alguns(rp, inis.map((e) => e.event_id), 2);
  if (rp() < 0.04) delete dados.justificativa;
  const cmd = { rota: 'preco.aplicarAbertura', dados, rotulo: acao === 'APLICAR' ? 'abertura pela tabela' : 'desfazer a abertura pela tabela' };
  // A prévia do servidor (o mesmo tratador sem gravar), tirada antes do comando: o efeito compara com o que ele grava.
  cmd.previaAbertura = sis.api('preco.simularAbertura', dados, { avisosAceitos: AVISOS.concat(['PERIODO_BLOQUEADO']) });
  return cmd;
}
/** O valor do animal no marco zero pelo patrimônio (a rota): {animal_id: valor | null}; null quando a rota recusa. */
function valoresNoMarcoZero(sis, S) {
  const r = sis.api('financeiro.patrimonio', { data: S.marco, animais: true, serie_meses: 0 });
  if (!r.ok) return null;
  return new Map(r.data.animais.map((a) => [a.animal_id, a.valor]));
}
/**
 * O valor de abertura pela tabela gravado num rebanho inicial (`evento`): cada animal presente no fim do marco zero com o valor
 * que o patrimônio dá a ele nesse dia (a mesma conta, com a tabela de agora); o lançamento do saldo de abertura = a soma; a origem.
 */
function conferirAberturaPelaTabela(sis, S, eventId, erro, onde) {
  const e = S.ev.get(eventId);
  const pj = (e && e.payload_json) || {};
  if (pj.valor_abertura_origem !== 'TABELA_PRECOS') erro(onde + ': a origem do valor de abertura é ' + pj.valor_abertura_origem + ', não TABELA_PRECOS');
  const pat = valoresNoMarcoZero(sis, S);
  if (!pat) { erro(onde + ': o patrimônio no marco zero foi recusado'); return; }
  const ls = S.t.EVENTO_ANIMAIS.filter((l) => l.event_id === eventId && Number(l.efeito_inventario) === 1);
  let soma = 0;
  ls.forEach((l) => {
    const v = typeof l.valor_individual === 'number' ? l.valor_individual : null;
    if (v !== null) soma += v;
    if (!pat.has(l.animal_id)) { contar('abertura pela tabela: animal fora do rebanho no fim do marco zero'); return; }
    if (pat.get(l.animal_id) !== v) erro(onde + ': o animal ' + l.animal_id + ' ficou com ' + v + ' de valor de abertura, e o patrimônio no marco zero dá ' + pat.get(l.animal_id));
    else contar('abertura pela tabela: animal conferido com o patrimônio no marco zero');
  });
  const fin = S.t.FINANCEIRO.filter((f) => f.event_id === eventId && f.status === 'ATIVO');
  const total = fin.reduce((x, f) => x + f.valor, 0);
  if (total !== soma) erro(onde + ': o saldo de abertura lançado é ' + total + ' e os valores dos animais somam ' + soma);
}
/** O efeito de `preco.aplicarAbertura` e a prévia tirada antes dele. */
function efeitoAbertura(sis, cmd, resp, A, S, erro) {
  const d = cmd.dados || {};
  const acao = d.acao || 'APLICAR';
  if (!resp || resp.acao !== acao || !Array.isArray(resp.eventos) || !resp.eventos.length) { erro('resposta da abertura pela tabela ' + curto(resp)); return; }
  contar('abertura pela tabela: ' + acao.toLowerCase() + ' aceito');
  resp.eventos.forEach((x) => {
    if (!S.vig.get(x.event_id)) erro('o rebanho inicial corrigido ' + x.event_id + ' não vale');
    if (S.vig.get(x.substitui)) erro('o rebanho inicial ' + x.substitui + ' continua valendo depois da correção');
    // Aplicar de novo um rebanho inicial que já estava pela tabela só vale quando algum animal muda de valor (nenhuma correção
    // vazia): a escolha dos alvos e o valor gravado fazem a mesma conta.
    if (acao === 'APLICAR' && ((A.ev.get(x.substitui) || {}).payload_json || {}).valor_abertura_origem === 'TABELA_PRECOS') {
      const vals = (T, id) => JSON.stringify(T.EVENTO_ANIMAIS.filter((l) => l.event_id === id && Number(l.efeito_inventario) === 1).map((l) => [l.animal_id, typeof l.valor_individual === 'number' ? l.valor_individual : null]).sort((a, b) => cmp(a[0], b[0])));
      if (vals(A.t, x.substitui) === vals(S.t, x.event_id)) erro('aplicar de novo corrigiu o rebanho inicial ' + x.substitui + ' sem mudar o valor de nenhum animal');
      else contar('abertura pela tabela: aplicar de novo com mudança');
    }
    if (acao === 'APLICAR') conferirAberturaPelaTabela(sis, S, x.event_id, erro, 'aplicar');
    else {
      const pj = (S.ev.get(x.event_id) || {}).payload_json || {};
      if (pj.valor_abertura_origem) erro('desfazer: a origem do valor de abertura ficou ' + pj.valor_abertura_origem);
      if (S.t.EVENTO_ANIMAIS.some((l) => l.event_id === x.event_id && typeof l.valor_individual === 'number')) erro('desfazer: o rebanho inicial ficou com valor de abertura');
    }
  });
  // O rebanho inicial com o valor informado animal a animal não é alvo (um modo por evento).
  A.t.EVENTOS.filter((e) => A.vig.get(e.event_id) && e.event_type === 'ENTRADA_INICIAL' && ((e.payload_json || {}).valor_abertura_origem === 'INFORMADO')).forEach((e) => {
    if (!S.vig.get(e.event_id)) erro('o rebanho inicial com valor informado ' + e.event_id + ' foi corrigido pela tabela');
  });
  const pv = cmd.previaAbertura;
  if (pv && pv.ok) {
    contar('abertura pela tabela: prévia conferida');
    if (pv.data.impactos.eventos !== resp.eventos.length || pv.data.impactos.total !== resp.total) erro('a prévia deu ' + pv.data.impactos.eventos + ' rebanhos iniciais e ' + pv.data.impactos.total + ', o comando gravou ' + resp.eventos.length + ' e ' + resp.total);
  }
}
/**
 * A recusa NADA_A_APLICAR de `preco.aplicarAbertura` pelo modelo do estado de antes (a recusa não grava, e o patrimônio no
 * marco zero é pedido com o mesmo estado): APLICAR — nenhum rebanho inicial alvo sem valor de abertura, e cada um pela tabela já
 * com o valor que o patrimônio no marco zero dá a cada animal presente no fim dele; DESFAZER — nenhum alvo pela tabela.
 */
function oraculoRecusaAbertura(sis, cmd, r, A) {
  const out = [];
  if (cmd.rota !== 'preco.aplicarAbertura' || r.ok || !(r.error.details || []).some((d) => d && d.codigo === 'NADA_A_APLICAR')) return out;
  const d = cmd.dados || {};
  const acao = d.acao || 'APLICAR';
  const erro = (m) => out.push(falha('PATRIMONIO:NADA_A_APLICAR', m));
  let inis = A.t.EVENTOS.filter((e) => A.vig.get(e.event_id) && e.event_type === 'ENTRADA_INICIAL');
  if (Array.isArray(d.event_ids) && d.event_ids.length) inis = inis.filter((e) => d.event_ids.indexOf(e.event_id) >= 0);
  const pat = acao === 'APLICAR' && inis.length ? valoresNoMarcoZero(sis, A) : null;
  inis.forEach((e) => {
    const origem = (e.payload_json || {}).valor_abertura_origem || null;
    const ls = A.t.EVENTO_ANIMAIS.filter((l) => l.event_id === e.event_id && Number(l.efeito_inventario) === 1);
    const com = ls.some((l) => typeof l.valor_individual === 'number');
    if (acao === 'DESFAZER') { if (origem === 'TABELA_PRECOS') erro('desfazer recusado com o rebanho inicial ' + e.event_id + ' pela tabela'); return; }
    // Revisão da Fase 4, rodada 2 (achado 20): sem valor de abertura, a recusa é do desenho só sem nenhum preço da tabela que valha no
    // marco zero para os animais dele (o patrimônio no marco zero não dá valor a nenhum).
    if (origem !== 'TABELA_PRECOS') {
      if (com) return;
      const algum = pat && ls.some((l) => pat.has(l.animal_id) && pat.get(l.animal_id) !== null);
      if (algum || !pat) erro('aplicar recusado com o rebanho inicial ' + e.event_id + ' sem valor de abertura e com preço no marco zero');
      else contar('abertura pela tabela: nada a aplicar sem preço no marco zero');
      return;
    }
    if (!pat) { erro('o patrimônio no marco zero foi recusado'); return; }
    ls.forEach((l) => {
      if (!pat.has(l.animal_id)) return;
      const v = typeof l.valor_individual === 'number' ? l.valor_individual : null;
      if (pat.get(l.animal_id) !== v) erro('aplicar recusado (nada a aplicar) com o animal ' + l.animal_id + ' em ' + v + ' de valor de abertura, e o patrimônio no marco zero dá ' + pat.get(l.animal_id));
    });
  });
  if (!out.length) contar('abertura pela tabela: nada a aplicar conferido');
  return out;
}
const arredMeio = (n, d) => { const q = Math.floor(n / d); return 2 * (n - q * d) >= d ? q + 1 : q; };
/** O modelo do preço do animal em D, das linhas cruas de TABELA_PRECOS (03a, seção 4.14), sem o código do servidor. */
function modeloPreco(S, animalId, catId, D) {
  const linhas = (S.t.TABELA_PRECOS || []).map((r, i) => ({ r, i }));
  const vale = (x) => x.r.vigencia_inicio && x.r.vigencia_inicio <= D && (!x.r.vigencia_fim || x.r.vigencia_fim >= D);
  const melhor = (l) => l.filter(vale).sort((a, b) => cmp(b.r.vigencia_inicio, a.r.vigencia_inicio) || cmp(b.r.created_at || '', a.r.created_at || '') || b.i - a.i)[0] || null;
  const validade = paramNum(S, 'patrimonio_valor_manual_validade_dias', 180);
  let vencido = null;
  const man = melhor(linhas.filter((x) => x.r.escopo === 'ANIMAL' && x.r.animal_id === animalId));
  if (man) { if (diasEntre(man.r.vigencia_inicio, D) > validade) vencido = man.r; else return { linha: man.r, origem: 'ANIMAL', vencido: null }; }
  const c = catId ? melhor(linhas.filter((x) => x.r.escopo === 'CATEGORIA' && x.r.category_id === catId)) : null;
  if (c) return { linha: c.r, origem: 'CATEGORIA', vencido };
  const g = melhor(linhas.filter((x) => x.r.escopo === 'GERAL'));
  return g ? { linha: g.r, origem: 'GERAL', vencido } : { linha: null, origem: null, vencido };
}
function modeloValor(S, linha, kg) {
  if (!linha) return null;
  if (linha.base === 'CABECA') return linha.valor;
  if (typeof kg !== 'number') return null;
  const kg10 = Math.round(kg * 10);
  if (linha.base === 'KG_VIVO') return arredMeio(kg10 * linha.valor, 10);
  const rend = typeof linha.rendimento_carcaca_pct === 'number' ? linha.rendimento_carcaca_pct : paramNum(S, 'rendimento_carcaca_padrao_pct', 50);
  return arredMeio(kg10 * Math.round(rend * 10) * linha.valor, 1000 * Math.round(paramNum(S, 'arroba_kg', 15) * 10));
}
/**
 * Oráculo do patrimônio (Fase 4, E4.6), depois de todo passo que gravou, hoje e numa data dos fatos: o valor de cada animal pelo
 * modelo das linhas cruas de TABELA_PRECOS (a ordem de busca, a validade do valor manual, a vigência, as três bases e o
 * arredondamento) sobre a categoria e o peso que a rota mostra; os animais e a categoria = os da posição do rebanho na data; o peso
 * somado = o peso vivo da posição; o total = a soma dos animais = a soma por categoria = a soma por pasto; a cobertura contada; o
 * custo ao lado = o custo de aquisição do rebanho ativo da conciliação na data; o último ponto da série = o total.
 */
function oraculoPatrimonio(sis, S, k) {
  const out = [];
  if (!S.marco) return out;
  const datas = [HOJE];
  const evs = Array.from(new Set(S.t.EVENTOS.filter((e) => S.vig.get(e.event_id) && e.event_date >= S.marco && e.event_date < HOJE).map((e) => e.event_date))).sort();
  if (evs.length) datas.push(evs[k % evs.length]);
  datas.forEach((D) => {
    const erro = (m) => out.push(falha('PATRIMONIO', 'em ' + D + ': ' + m));
    const r = sis.api('financeiro.patrimonio', { data: D, animais: true, serie_meses: D === HOJE ? 3 : 1 });
    if (!r.ok) { erro('recusado: ' + r.error.code + ' ' + r.error.message); return; }
    const p = r.data;
    contar('patrimônio: conferido');
    const pos = sis.api('inventario.posicao', { data: D });
    if (pos.ok && pos.data.cabecas !== p.cobertura.cabecas) erro(p.cobertura.cabecas + ' cabeças no patrimônio e ' + pos.data.cabecas + ' na posição');
    if (pos.ok) {
      const porCat = {};
      p.animais.forEach((a) => { const c = a.categoria_id || '-'; porCat[c] = (porCat[c] || 0) + 1; });
      const daPos = {};
      (pos.data.por_categoria || []).forEach((c) => { daPos[c.category_id] = c.cabecas; });
      if (pos.data.sem_categoria) daPos['-'] = pos.data.sem_categoria;
      if (JSON.stringify(Object.keys(porCat).sort().map((c) => [c, porCat[c]])) !== JSON.stringify(Object.keys(daPos).sort().map((c) => [c, daPos[c]]))) erro('categorias do patrimônio ' + curto(porCat) + ' e da posição ' + curto(daPos));
      const kg = p.animais.reduce((x, a) => x + (typeof a.peso_kg === 'number' ? Math.round(a.peso_kg * 10) : 0), 0);
      const pv = pos.data.peso_vivo_total && typeof pos.data.peso_vivo_total.valor === 'number' ? Math.round(pos.data.peso_vivo_total.valor * 10) : 0;
      if (kg !== pv) erro('peso somado ' + kg / 10 + ' kg e peso vivo da posição ' + pv / 10);
    }
    let total = 0;
    const cob = { valoradas: 0, por_manual: 0, por_categoria: 0, por_geral: 0, manual_vencido: 0, sem_referencia: 0, sem_peso: 0, peso_medido: 0, peso_estimado: 0 };
    p.animais.forEach((a) => {
      const m = modeloPreco(S, a.animal_id, a.categoria_id, D);
      const v = modeloValor(S, m.linha, a.peso_kg);
      if (v !== a.valor || (m.linha ? m.linha.preco_id : null) !== a.preco_id || m.origem !== a.origem || (m.vencido ? m.vencido.preco_id : null) !== a.manual_vencido) erro('o animal ' + a.animal_id + ': a rota ' + curto([a.valor, a.origem, a.preco_id, a.manual_vencido]) + ', o modelo ' + curto([v, m.origem, m.linha && m.linha.preco_id, m.vencido && m.vencido.preco_id]));
      else contar('patrimônio: animal conferido com o modelo');
      if (v !== null) {
        total += v;
        cob.valoradas++;
        cob[{ ANIMAL: 'por_manual', CATEGORIA: 'por_categoria', GERAL: 'por_geral' }[m.origem]]++;
        if (m.linha.base !== 'CABECA' && a.peso_estimado) cob.peso_estimado++;
        else if (m.linha.base !== 'CABECA') { cob.peso_medido++; contar('patrimônio: animal valorado com pesagem recente'); }
        contar('patrimônio: animal valorado (' + m.linha.base + ')');
      } else if (m.linha) cob.sem_peso++;
      else cob.sem_referencia++;
      if (m.vencido) { cob.manual_vencido++; contar('patrimônio: valor manual vencido'); }
    });
    const est = p.estimado.valor;
    const esperado = p.cobertura.cabecas && !cob.valoradas ? null : total;
    if (est !== esperado) erro('total ' + est + ', a soma dos animais pelo modelo ' + esperado);
    Object.keys(cob).forEach((c) => { if (p.cobertura[c] !== cob[c]) erro('cobertura ' + c + ' ' + p.cobertura[c] + ', o modelo ' + cob[c]); });
    const soma = (l) => l.reduce((x, g) => x + g.valor, 0);
    if (soma(p.por_categoria) !== total || soma(p.por_pasto) !== total) erro('por categoria ' + soma(p.por_categoria) + ', por pasto ' + soma(p.por_pasto) + ', total ' + total);
    if (p.serie.length && (p.serie[p.serie.length - 1].data !== D || p.serie[p.serie.length - 1].valor !== est)) erro('o último ponto da série ' + curto(p.serie[p.serie.length - 1]) + ' e o total ' + est);
    const conc = sis.api('financeiro.conciliacao', { ate: D });
    // Sem nenhuma cabeça com custo conhecido, o custo ao lado é "—" (null, DADOS_INSUFICIENTES; revisão da Fase 4, rodada 1, achado
    // 16) e o termo da conciliação, 0.
    if (p.custo.valor === null && !(p.custo.cabecas > 0 && p.custo.com_custo === 0)) erro('custo ao lado sem valor com ' + p.custo.com_custo + ' cabeça(s) com custo');
    if (p.custo.valor !== null && p.custo.cabecas > 0 && p.custo.com_custo === 0) erro('custo ao lado ' + p.custo.valor + ' sem nenhuma cabeça com custo (o zero inventado)');
    (p.por_categoria || []).concat(p.por_pasto || []).forEach((g) => { if ((g.valor === null) !== (g.valoradas === 0)) erro('o grupo ' + g.nome + ' com ' + g.valoradas + ' valorada(s) e valor ' + g.valor); });
    if (conc.ok && conc.data.periodo.termos.custo_rebanho_ativo !== (p.custo.valor === null ? 0 : p.custo.valor)) erro('custo ao lado ' + p.custo.valor + ' e o custo do rebanho ativo da conciliação ' + conc.data.periodo.termos.custo_rebanho_ativo);
    else if (conc.ok) contar('patrimônio: custo conferido com a conciliação');
  });
  return out;
}

// ------------------------------------------------------------------ Fuzz das Fases 1 a 4, passada 1 ----
/**
 * Fuzz das Fases 1 a 4, passada 1 (CONTRATOS, seção 61). Três partes:
 *
 * 1. O MODELO DAS TRÊS VISÕES (07, seção 2.1), tirado das linhas cruas sem o código do servidor: o caixa, o resultado gerencial
 *    por competência (com o período rateado mês a mês pelo maior resto e, dentro do mês, pelos dias), o custo de aquisição de
 *    quem saiu pela passagem de cada alocação, a posição (a receber, a pagar, o custo do rebanho ativo, os insumos, a despesa
 *    antecipada, a abertura, o não operacional) e a identidade como função pura (`identidadeDasVisoes`). Depois de todo passo
 *    que grava, cada fim de mês da conciliação do servidor é conferido termo a termo contra o modelo, a identidade do MODELO
 *    fecha em cada data (o que o desenho promete, não o que o servidor calcula), o caixa e o resultado de cada mês batem, e os
 *    meses somam o período sem criar nem perder centavo. É a regra de tempo pelo lado do fato retroativo: o número de uma data
 *    passada muda só pelo que a regra manda, porque o modelo o refaz da regra a cada passo.
 * 2. OS ORÁCULOS NOVOS: as alocações (as linhas de RATEIOS e ALOCACOES_FINANCEIRAS nunca mudam nem somem; todo rateio que vale,
 *    também o substituído, que vale nas datas passadas, fecha ao centavo pelo maior resto e não passa do lançamento); o rateio
 *    desatualizado pelo modelo (a base refeita hoje das linhas cruas × a gravada, nos dois sentidos, contra o BASE_RATEIO da
 *    verificação); o estorno e a correção com parcela paga e com rateio dependente (a recusa esperada e só ela) e a baixa
 *    transportada na correção (os pagamentos do original, iguais, no substituto); e a regra de tempo pelo lado do cadastro: o
 *    comando que só mexe em cadastro, parâmetro, fechamento ou preço não muda número nenhum da conciliação (todos os fins de
 *    mês), do resultado e do custo de cada animal.
 * 3. O GERADOR das interações da Fase 4 entre si e com as Fases 1 a 3, num gerador à parte (`r4`: as sequências das sementes
 *    não mudam até o primeiro comando trocado; o comando trocado fica gravado, para a repetição e o encolhimento): o pasto
 *    arrendado e o arrendador, o arrendamento rateado pelos dias, o rateio por cada critério × escopo, o re-rateio e o estorno
 *    dele, a venda depois do rateio, a pesagem e a transferência retroativas que desatualizam o rateio, o estorno do registro
 *    com parcela paga, a aplicação de insumo e a baixa no período fechado, a correção e o estorno do registro rateado, o avulso
 *    com o registro a que se refere e o avulso em parcelas com valores digitados. A interação que ainda não tem como ser
 *    montada manda o preparo dela (como na passada 2 das Fases 1 a 3).
 */
const TERMOS_IDENTIDADE = ['resultado_acumulado', 'caixa_acumulado', 'a_receber', 'a_pagar', 'custo_rebanho_ativo', 'insumos_estoque', 'despesa_antecipada', 'saldo_abertura', 'nao_operacional'];
/**
 * A identidade das três visões (07, seção 2.1; desenho-base 16.14), aritmética pura sobre os termos em centavos inteiros:
 * resultado acumulado até D = caixa acumulado + a receber − a pagar + custo de aquisição do rebanho ativo + insumos em estoque +
 * despesa antecipada (líquida de receita antecipada) − saldo de abertura − entradas líquidas não operacionais.
 */
function identidadeDasVisoes(t) {
  TERMOS_IDENTIDADE.forEach((n) => { if (!Number.isInteger(t[n])) throw new Error('identidade: o termo ' + n + ' não é um inteiro de centavos: ' + JSON.stringify(t[n])); });
  const direita = t.caixa_acumulado + t.a_receber - t.a_pagar + t.custo_rebanho_ativo + t.insumos_estoque + t.despesa_antecipada - t.saldo_abertura - t.nao_operacional;
  return { esquerda: t.resultado_acumulado, direita, diferenca: t.resultado_acumulado - direita, fecha: t.resultado_acumulado === direita };
}
/**
 * A competência por período mês a mês (07, seção 1.1): valor × dias do mês no período ÷ dias do período, fechado pelo maior
 * resto; no empate de resto, o mês mais antigo recebe o centavo. [{mes, ini, fim, dias, valor}], na ordem dos meses.
 */
function competenciaPorMes(valor, ini, fim) {
  const meses = [];
  for (let d = ini, guarda = 0; d <= fim && guarda < 200; guarda++) {
    const m = d.slice(0, 7);
    const f = fimDoMes(m) < fim ? fimDoMes(m) : fim;
    meses.push({ mes: m, ini: d, fim: f, dias: diasEntre(d, f) + 1, valor: 0, resto: 0 });
    d = somaDias(f, 1);
  }
  const total = meses.reduce((t, x) => t + x.dias, 0);
  meses.forEach((x) => { x.valor = Math.floor((valor * x.dias) / total); x.resto = valor * x.dias - x.valor * total; });
  let sobra = valor - meses.reduce((t, x) => t + x.valor, 0);
  meses.map((x, i) => i).sort((a, b) => meses[b].resto - meses[a].resto || a - b).forEach((i) => { if (sobra > 0) { meses[i].valor += 1; sobra -= 1; } });
  return meses.map((x) => ({ mes: x.mes, ini: x.ini, fim: x.fim, dias: x.dias, valor: x.valor }));
}
/**
 * A parte da competência do lançamento até o fim do dia D: sem período, o valor inteiro quando a competência é até D; com
 * período, os meses inteiros até D e, no mês de D, os dias até ele (a parte do mês dividida pelos dias dele, os centavos que
 * sobram para os primeiros dias): a parte até o fim de cada mês é a soma dos meses.
 */
function competenciaAteModelo(l, D) {
  if (!l.ini || !l.fim) return l.data <= D ? l.valor : 0;
  if (D < l.ini) return 0;
  if (D >= l.fim) return l.valor;
  return competenciaPorMes(l.valor, l.ini, l.fim).reduce((s, m) => {
    if (m.fim <= D) return s + m.valor;
    if (m.ini > D) return s;
    const k = diasEntre(m.ini, D) + 1;
    const q = Math.floor(m.valor / m.dias);
    return s + q * k + Math.min(k, m.valor - q * m.dias);
  }, 0);
}
const LINHA_DA_SAIDA = { VENDA: 'vendidos_descartados', DESCARTE: 'vendidos_descartados', MORTE: 'mortes' };
/**
 * Os fatos das três visões, das linhas cruas (uma vez por estado): os lançamentos que valem (sem o histórico anterior ao marco
 * zero) com as parcelas que valem (não canceladas), os rateios de evento vigente de cada lançamento com a posição na cadeia, as
 * alocações de cada rateio e as passagens de cada animal pela fazenda (cada entrada abre, a saída fecha; pelo replay da ordem
 * canônica do teste aleatório).
 */
function fatosDasVisoes(S) {
  if (S._visoes) return S._visoes;
  const contas = new Map(S.t.PLANO_CONTAS.map((c) => [c.conta_id, c]));
  const parcelasPor = O.agrupar(S.t.PARCELAS.filter((p) => p.status !== 'CANCELADA'), 'financial_id');
  const alocsPor = O.agrupar(S.t.ALOCACOES_FINANCEIRAS, 'rateio_id');
  const rateiosPor = new Map();
  S.t.RATEIOS.forEach((r) => {
    if (!S.vig.get(r.event_id)) return;
    const e = S.ev.get(r.event_id);
    (rateiosPor.get(r.financial_id) || rateiosPor.set(r.financial_id, []).get(r.financial_id)).push({ r, data: e.event_date, o: [S.raiz(e), e.event_seq] });
  });
  const L = [];
  S.t.FINANCEIRO.forEach((f) => {
    if (!S.vig.get(f.event_id)) return;
    const e = S.ev.get(f.event_id);
    if (!e || e.pre_marco_zero === true) return;
    L.push({
      fid: f.financial_id, natureza: f.natureza, tipo: f.tipo, valor: f.valor || 0, data: f.data_competencia, ini: f.competencia_inicio || null, fim: f.competencia_fim || null,
      consumo: f.natureza === 'CUSTEIO' && !!f.product_id, abertura: (contas.get(f.conta_id) || {}).codigo === CONTA_ABERTURA, ancora: versaoQueValeModelo(S, f.ref_event_id || f.event_id) || f.ref_event_id || f.event_id, pasto: f.pasture_id || null,
      parcelas: parcelasPor.get(f.financial_id) || [],
    });
  });
  const passagens = new Map();
  S.animais.forEach((a, id) => {
    const lista = [];
    let atual = null;
    S.linhasDe(id).forEach((l) => {
      if (l.efeito === 1) { atual = { entrada: { ev: l.ev, data: l.data }, saida: null }; lista.push(atual); } else if (l.efeito === -1 && atual) { atual.saida = { ev: l.ev, data: l.data, linha: LINHA_DA_SAIDA[l.tipo] || 'baixas_ajuste' }; atual = null; }
    });
    if (lista.length) passagens.set(id, lista);
  });
  S._visoes = { L, passagens, rateiosPor, alocsPor };
  return S._visoes;
}
/** O rateio que vale no lançamento em D: entre os de evento vigente com data até D, o último na ordem da cadeia. */
function rateioDoLancamentoEm(F, fid, D) {
  let melhor = null;
  (F.rateiosPor.get(fid) || []).forEach((x) => { if (x.data <= D && (!melhor || x.o[0] > melhor.o[0] || (x.o[0] === melhor.o[0] && x.o[1] > melhor.o[1]))) melhor = x; });
  return melhor ? melhor.r : null;
}
/**
 * A passagem a que a alocação pertence: a aberta ou fechada pelo registro de negócio do lançamento (a compra, a venda); sem ele,
 * a última que começou até a data de referência do rateio (a data-base, o fim do período ou a competência).
 */
function passagemDaAlocacao(F, l, id, r) {
  const ps = F.passagens.get(id) || [];
  const ancorada = ps.find((p) => p.entrada.ev === l.ancora || (p.saida && p.saida.ev === l.ancora));
  if (ancorada) return ancorada;
  const ref = r && r.data_base ? r.data_base : r && r.periodo_fim ? r.periodo_fim : l.data;
  let achada = null;
  ps.forEach((p) => { if (p.entrada.data <= ref) achada = p; });
  return achada;
}
const pagaAte = (p, D) => p.status === 'LIQUIDADA' && !!p.data_pagamento && p.data_pagamento <= D;
/** Visão 1, o caixa realizado em [de, ate] (de null = desde o começo): receita soma, despesa subtrai, todas as naturezas. */
function caixaModelo(F, de, ate) {
  let s = 0;
  F.L.forEach((l) => l.parcelas.forEach((p) => { if (pagaAte(p, ate) && (!de || p.data_pagamento >= de)) s += (l.tipo === 'RECEITA' ? 1 : -1) * (p.valor_pago || 0); }));
  return s;
}
/**
 * Visão 2, o resultado gerencial de [de, ate] pedido em `em` (07, 2.1): RV + OR − DV − CA − CT − J + DB, só com o lançamento de
 * competência até `em`; o custo de aquisição pelo rateio que vale em `em`, de quem saiu em [de, ate].
 */
function resultadoModelo(F, de, ate, em) {
  const o = { receita_venda: 0, outras_receitas: 0, despesas_venda: 0, custo_aquisicao: { vendidos_descartados: 0, mortes: 0, baixas_ajuste: 0, total: 0 }, custeio: 0, juros: 0, descontos: 0, total: 0, sem_permanencia: 0 };
  const antes = de ? somaDias(de, -1) : null;
  const LINHA = { RECEITA_VENDA_ANIMAIS: 'receita_venda', OUTRA_RECEITA: 'outras_receitas', DESPESA_VENDA: 'despesas_venda', CUSTEIO: 'custeio' };
  F.L.forEach((l) => {
    if (l.data > em) return;
    if (LINHA[l.natureza]) o[LINHA[l.natureza]] += competenciaAteModelo(l, ate) - (antes ? competenciaAteModelo(l, antes) : 0);
    l.parcelas.forEach((p) => {
      if (!pagaAte(p, ate) || (de && p.data_pagamento < de)) return;
      const s = l.tipo === 'RECEITA' ? -1 : 1;
      o.juros += s * (p.juros_multa || 0);
      o.descontos += s * (p.desconto || 0);
    });
  });
  F.L.forEach((l) => {
    if (l.natureza !== 'AQUISICAO_ANIMAIS' || l.data > ate) return;
    const r = rateioDoLancamentoEm(F, l.fid, em);
    (r ? F.alocsPor.get(r.rateio_id) || [] : []).forEach((a) => {
      const p = passagemDaAlocacao(F, l, a.animal_id, r);
      if (!p) { o.sem_permanencia += a.valor_alocado; return; }
      if (p.saida && p.saida.data <= ate && (!de || p.saida.data >= de)) o.custo_aquisicao[p.saida.linha] += a.valor_alocado;
    });
  });
  const ca = o.custo_aquisicao;
  ca.total = ca.vendidos_descartados + ca.mortes + ca.baixas_ajuste;
  o.total = o.receita_venda + o.outras_receitas - o.despesas_venda - ca.total - o.custeio - o.juros + o.descontos;
  return o;
}
/** A posição em D (os termos de balanço da identidade), pelo rateio da aquisição que vale em `em`. */
function posicaoModelo(F, D, em) {
  const o = { a_receber: 0, a_pagar: 0, custo_rebanho_ativo: 0, insumos_estoque: 0, despesa_antecipada: 0, saldo_abertura: 0, nao_operacional: 0 };
  F.L.forEach((l) => {
    if (l.data > D) return;
    l.parcelas.forEach((p) => { if (!pagaAte(p, D)) o[l.tipo === 'RECEITA' ? 'a_receber' : 'a_pagar'] += p.valor; });
    if (l.natureza === 'ESTOQUE_INSUMOS') o.insumos_estoque += l.valor;
    if (l.consumo) o.insumos_estoque -= l.valor;
    if (l.natureza === 'CUSTEIO' || l.natureza === 'DESPESA_VENDA') o.despesa_antecipada += l.valor - competenciaAteModelo(l, D);
    if (l.natureza === 'RECEITA_VENDA_ANIMAIS' || l.natureza === 'OUTRA_RECEITA') o.despesa_antecipada -= l.valor - competenciaAteModelo(l, D);
    if (l.abertura) o.saldo_abertura += l.valor;
    if (l.natureza === 'NAO_OPERACIONAL') o.nao_operacional += l.tipo === 'RECEITA' ? l.valor : -l.valor;
    if (l.natureza !== 'AQUISICAO_ANIMAIS') return;
    const r = rateioDoLancamentoEm(F, l.fid, em);
    (r ? F.alocsPor.get(r.rateio_id) || [] : []).forEach((a) => {
      const p = passagemDaAlocacao(F, l, a.animal_id, r);
      if (p && p.entrada.data <= D && !(p.saida && p.saida.data <= D)) o.custo_rebanho_ativo += a.valor_alocado;
    });
  });
  return o;
}
/** Os nove termos da identidade em D, pelo modelo, com o custo de aquisição sem passagem (deve ser zero). */
function termosModelo(F, D) {
  const r = resultadoModelo(F, null, D, D);
  return Object.assign({ resultado_acumulado: r.total, caixa_acumulado: caixaModelo(F, null, D) }, posicaoModelo(F, D, D), { sem_permanencia: r.sem_permanencia });
}
/** O primeiro dia com fato financeiro até `ate` (a competência, o início de período ou o pagamento). */
function primeiroDiaModelo(F, ate) {
  let d = null;
  F.L.forEach((l) => [l.data, l.ini].concat(l.parcelas.map((p) => (p.status === 'LIQUIDADA' ? p.data_pagamento : null))).forEach((x) => { if (x && x <= ate && (d === null || x < d)) d = x; }));
  return d;
}
function mesesEntre(de, ate) {
  const out = [];
  for (let m = de.slice(0, 7), g = 0; m <= ate.slice(0, 7) && g < 240; m = mesSeguinte(m), g++) out.push(m);
  return out;
}
/**
 * A conciliação do servidor (`financeiro.conciliacao` até hoje) contra o modelo das linhas cruas: os mesmos meses; em cada fim de
 * mês, os nove termos, o caixa e o resultado do mês; no período, cada linha do resultado (RV, OR, DV, as três linhas do CA, CT,
 * J, DB) e os termos; a identidade do modelo fechando em cada data, sem custo de aquisição de animal fora do rebanho; e os meses
 * (cada um pedido hoje) somando o período, no caixa e no resultado.
 */
function conferirVisoesComModelo(S, c) {
  const F = fatosDasVisoes(S);
  const out = [];
  const ruim = (cod, msg) => { if (out.length < 3) out.push(falha('VISOES:' + cod, msg)); };
  const ini = primeiroDiaModelo(F, HOJE);
  const meses = ini ? mesesEntre(ini, HOJE) : [];
  const doServidor = c.meses.map((m) => m.mes);
  if (JSON.stringify(meses) !== JSON.stringify(doServidor)) ruim('MESES', 'a conciliação tem os meses ' + doServidor[0] + '…' + doServidor[doServidor.length - 1] + ' (' + doServidor.length + '), o modelo ' + meses[0] + '…' + meses[meses.length - 1] + ' (' + meses.length + ')');
  let somaR = 0;
  let somaC = 0;
  c.meses.forEach((m) => {
    const de = m.mes + '-01';
    const t = termosModelo(F, m.fim);
    const i = identidadeDasVisoes(t);
    if (!i.fecha) ruim('IDENTIDADE_DO_MODELO', 'em ' + m.fim + ' a identidade das três visões pelas linhas cruas não fecha (diferença de ' + i.diferenca + ' centavos): ' + JSON.stringify(t));
    if (t.sem_permanencia) ruim('SEM_PERMANENCIA', 'em ' + m.fim + ', ' + t.sem_permanencia + ' centavos de custo de aquisição alocados a animal sem passagem pela fazenda (o modelo)');
    TERMOS_IDENTIDADE.forEach((k) => { if (m.termos[k] !== t[k]) ruim('TERMO:' + k.toUpperCase(), 'em ' + m.fim + ', o termo ' + k + ' da conciliação é ' + m.termos[k] + ' e o modelo das linhas cruas dá ' + t[k]); });
    const cx = caixaModelo(F, de, m.fim);
    if (m.caixa.liquido !== cx) ruim('CAIXA_DO_MES', 'o caixa de ' + m.mes + ' é ' + m.caixa.liquido + ' e o modelo dá ' + cx);
    const rm = resultadoModelo(F, de, m.fim, m.fim);
    if (m.resultado.total !== rm.total) ruim('RESULTADO_DO_MES', 'o resultado de ' + m.mes + ' (pedido no fim dele) é ' + m.resultado.total + ' e o modelo dá ' + rm.total + ' ' + JSON.stringify(rm));
    somaR += resultadoModelo(F, de, m.fim, HOJE).total;
    somaC += cx;
    if (t.despesa_antecipada) contar('visões: despesa ou receita antecipada num fim de mês');
  });
  const rp = resultadoModelo(F, null, HOJE, HOJE);
  const sp = c.periodo.resultado;
  ['receita_venda', 'outras_receitas', 'despesas_venda', 'custeio', 'juros', 'descontos', 'total'].forEach((k) => { if (sp[k] !== rp[k]) ruim('RESULTADO:' + k.toUpperCase(), 'no período até ' + HOJE + ', ' + k + ' do servidor é ' + sp[k] + ' e o modelo dá ' + rp[k]); });
  ['vendidos_descartados', 'mortes', 'baixas_ajuste', 'total'].forEach((k) => { if (sp.custo_aquisicao[k] !== rp.custo_aquisicao[k]) ruim('CUSTO_AQUISICAO:' + k.toUpperCase(), 'no período, o custo de aquisição (' + k + ') do servidor é ' + sp.custo_aquisicao[k] + ' e o modelo dá ' + rp.custo_aquisicao[k]); });
  const tp = termosModelo(F, HOJE);
  TERMOS_IDENTIDADE.forEach((k) => { if (c.periodo.termos[k] !== tp[k]) ruim('PERIODO:' + k.toUpperCase(), 'em ' + HOJE + ', o termo ' + k + ' do período é ' + c.periodo.termos[k] + ' e o modelo dá ' + tp[k]); });
  if (!identidadeDasVisoes(tp).fecha) ruim('IDENTIDADE_DO_MODELO', 'em ' + HOJE + ' a identidade pelas linhas cruas não fecha: ' + JSON.stringify(tp));
  if (meses.length && somaR !== rp.total) ruim('SOMA_DOS_MESES', 'os resultados dos meses (pedidos hoje) somam ' + somaR + ' e o do período é ' + rp.total + ': centavo criado ou perdido entre os meses');
  if (meses.length && somaC !== caixaModelo(F, null, HOJE)) ruim('SOMA_DO_CAIXA', 'o caixa dos meses soma ' + somaC + ' e o do período, ' + caixaModelo(F, null, HOJE));
  contar('visões: modelo das linhas cruas conferido');
  contar('visões: fins de mês conferidos pelo modelo', c.meses.length);
  if (rp.juros || rp.descontos) contar('visões: juros ou desconto de baixa no resultado');
  if (rp.custo_aquisicao.mortes) contar('visões: custo de aquisição de mortes');
  if (rp.custo_aquisicao.vendidos_descartados) contar('visões: custo de aquisição de vendidos');
  if (F.L.some((l) => l.ini && l.fim && l.fim.slice(0, 7) !== l.ini.slice(0, 7))) contar('visões: competência por período de mais de um mês');
  return out;
}

// --- as alocações: imutáveis e sem centavo criado ou perdido em todo rateio que vale ---
/**
 * As linhas de RATEIOS e ALOCACOES_FINANCEIRAS são imutáveis (02: todas as colunas IMUTAVEL; RN-080: o re-rateio não altera
 * linhas antigas): nenhuma muda nem some de um passo para o outro. Todo rateio de evento vigente de lançamento que vale — o de
 * hoje e os substituídos, que valem nas datas passadas (CONTRATOS, seção 57.2) — fecha ao centavo: Σ alocado = total do rateio
 * ≤ o lançamento (RN-077), Σ bases = a base total, cada alocação inteira e não negativa, nenhum animal duas vezes, a base zero
 * sem alocação, e os centavos pelo maior resto das bases gravadas com o desempate pela maior base e pelo menor código (RN-078).
 */
function oraculoAlocacoes(A, S) {
  const out = [];
  const ruim = (cod, msg) => { if (out.length < 3) out.push(falha('ALOCACOES:' + cod, msg)); };
  [['RATEIOS', 'rateio_id'], ['ALOCACOES_FINANCEIRAS', 'alloc_id']].forEach(([aba, pk]) => {
    const agora = new Map(S.t[aba].map((x) => [x[pk], JSON.stringify(x)]));
    A.t[aba].forEach((x) => {
      const y = agora.get(x[pk]);
      if (y === undefined) ruim('APAGADA', 'a linha ' + x[pk] + ' de ' + aba + ' sumiu');
      else if (y !== JSON.stringify(x)) ruim('MUDOU', 'a linha ' + x[pk] + ' de ' + aba + ' mudou: ' + JSON.stringify(x).slice(0, 300) + ' → ' + y.slice(0, 300));
    });
  });
  const fins = new Map(S.t.FINANCEIRO.map((f) => [f.financial_id, f]));
  const alocsPor = O.agrupar(S.t.ALOCACOES_FINANCEIRAS, 'rateio_id');
  let n = 0;
  S.t.RATEIOS.forEach((r) => {
    const f = fins.get(r.financial_id);
    if (!S.vig.get(r.event_id) || !f || !S.vig.get(f.event_id)) return;
    const al = alocsPor.get(r.rateio_id) || [];
    const q = (S.ev.get(r.event_id) || {}).event_type + ' de ' + (S.ev.get(r.event_id) || {}).event_date + ' (' + r.criterio + ' × ' + r.escopo_tipo + ')';
    const soma = al.reduce((t, a) => t + a.valor_alocado, 0);
    if (soma !== r.total_alocado) ruim('SOMA', q + ': Σ alocado ' + soma + ' ≠ total do rateio ' + r.total_alocado);
    if (r.total_alocado > f.valor) ruim('ACIMA_DO_VALOR', q + ': alocado ' + r.total_alocado + ' acima do lançamento ' + f.valor);
    if (al.some((a) => !Number.isInteger(a.valor_alocado) || a.valor_alocado < 0)) ruim('CENTAVO', q + ': alocação não inteira ou negativa');
    if (new Set(al.map((a) => a.animal_id)).size !== al.length) ruim('REPETIDO', q + ': animal alocado duas vezes');
    if (Math.round(al.reduce((t, a) => t + a.base_valor, 0) * 10000) !== Math.round((r.base_total || 0) * 10000)) ruim('BASE_TOTAL', q + ': Σ bases ≠ base total ' + r.base_total);
    if (!al.length !== (r.total_alocado === 0)) ruim('BASE_ZERO', q + ': ' + al.length + ' alocações com o total ' + r.total_alocado);
    // Fuzz das Fases 1 a 4, passada 3 (CONTRATOS, seção 63): todo rateio da cadeia (o de hoje e os substituídos, que valem nas datas
    // passadas e voltam a valer se o re-rateio sair) só dá custo a animal que existe; com o animal anulado, o valor some do custo
    // por animal e do não alocado das datas em que ele vale.
    al.forEach((a) => { if ((S.animais.get(a.animal_id) || {}).situacao_cadastral === 'ANULADO') ruim('ANIMAL_ANULADO', q + ': dá ' + a.valor_alocado + ' ao animal ' + ((S.animais.get(a.animal_id) || {}).codigo_interno || a.animal_id) + ', que está anulado (o registro que o criou saiu): o valor some do custo por animal e do não alocado das datas em que o rateio vale'); });
    if (al.length > 1) {
      const itens = al.map((a) => ({ id: a.animal_id, base: a.base_valor, chave: (S.animais.get(a.animal_id) || {}).codigo_interno || a.animal_id }));
      const v = maiorResto(r.total_alocado, itens);
      const errado = itens.filter((x, i) => al[i].valor_alocado !== v[i]);
      if (errado.length) ruim('MAIOR_RESTO', q + ': os centavos não são os do maior resto das bases gravadas: ' + errado.slice(0, 3).map((x) => x.chave + ' ' + al[itens.indexOf(x)].valor_alocado + ' × ' + v[itens.indexOf(x)]).join(', '));
    }
    n++;
  });
  contar('alocações: rateios conferidos ao centavo', n);
  return out;
}

// --- o rateio desatualizado pelo modelo ---
/**
 * A base de um rateio gravado por um evento RATEIO, refeita hoje das linhas cruas (03b, seção 12.3; o pedido refeito das linhas
 * como em Rateio.specGravado), comparada com a gravada: true (desatualizado: um animal entra ou sai, uma base muda, um escolhido
 * saiu do escopo), false, ou null quando o modelo não sabe refazer a base sem o código do servidor (o escopo da categoria, o
 * peso estimado pela categoria, o período todo antes do marco zero).
 */
function rateioDesatualizadoModelo(S, r) {
  const e = S.ev.get(r.event_id);
  if (!e || e.event_type !== 'RATEIO') return null;
  const pj = (typeof e.payload_json === 'object' && e.payload_json) || {};
  const crit = pj.criterio_pedido || r.criterio;
  const al = S.t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === r.rateio_id);
  const gravada = new Map(al.map((a) => [a.animal_id, a.base_valor]));
  const lista = al.map((a) => a.animal_id);
  const manual = new Map(al.map((a) => [a.animal_id, a.valor_alocado / 100]));
  const hoje = new Map();
  let problema = false;
  if (r.escopo_tipo === 'CATEGORIA') return null;
  if (r.escopo_tipo === 'EVENTO') {
    const vistos = new Set();
    // Os animais do registro como ele vale hoje (passada 2, CONTRATOS 62.4): estornado, a base não pode mais ser refeita.
    const versao = versaoQueValeModelo(S, r.escopo_ref);
    if (!versao) problema = true;
    const linhas = S.t.EVENTO_ANIMAIS.filter((l) => versao && l.event_id === versao && (!l.papel || l.papel === 'SUJEITO') && !vistos.has(l.animal_id) && vistos.add(l.animal_id));
    if (!linhas.length) problema = true;
    if (crit === 'MANUAL' && lista.some((id) => !vistos.has(id))) problema = true;
    linhas.forEach((l) => {
      if (crit === 'CABECAS') hoje.set(l.animal_id, 1);
      else if (crit === 'PESO_VIVO') { if (l.peso > 0) hoje.set(l.animal_id, l.peso); else problema = true; } else if (crit === 'PESO_CARCACA') { if (l.peso_carcaca_kg > 0) hoje.set(l.animal_id, l.peso_carcaca_kg); else problema = true; } else if (crit === 'VALOR_INDIVIDUAL') { if (l.valor_individual > 0) hoje.set(l.animal_id, l.valor_individual / 100); } else if (crit === 'MANUAL' && manual.has(l.animal_id)) hoje.set(l.animal_id, manual.get(l.animal_id));
    });
    if (crit === 'VALOR_INDIVIDUAL' && !hoje.size) problema = true;
  } else if (crit === 'DIAS_PERMANENCIA') {
    if (!S.marco || r.periodo_fim < S.marco) return null;
    const ids = r.escopo_tipo === 'LISTA' ? lista : MOVEIS(S);
    ids.forEach((id) => {
      const n = diasModelo(S, id, r.periodo_inicio, r.periodo_fim, r.escopo_tipo === 'PASTO' ? r.escopo_ref : null);
      if (n > 0) hoje.set(id, n); else if (r.escopo_tipo === 'LISTA') problema = true;
    });
  } else {
    const D = r.data_base;
    if (!S.marco || !D || D < S.marco) return null;
    const ids = r.escopo_tipo === 'LISTA' ? lista : MOVEIS(S).filter((id) => { const p = presenca(S, id, D); return p.fim && (r.escopo_tipo !== 'PASTO' || p.pasto === r.escopo_ref); });
    for (const id of ids) {
      if (!presenca(S, id, D).fim) { problema = true; continue; }
      if (crit === 'CABECAS') hoje.set(id, 1);
      else if (crit === 'MANUAL') hoje.set(id, manual.get(id));
      else { const kg = pesoModelo(S, id, D); if (kg === null) return null; hoje.set(id, kg); }
    }
  }
  if (r.criterio === 'DIRETO' && gravada.size === 1 && hoje.size === 1 && hoje.has(lista[0])) hoje.set(lista[0], gravada.get(lista[0]));
  if (problema) return true;
  const ids = new Set(Array.from(gravada.keys()).concat(Array.from(hoje.keys())));
  for (const id of ids) {
    const g = gravada.has(id) ? gravada.get(id) : null;
    const h = hoje.has(id) ? hoje.get(id) : null;
    if (g === null || h === null || Math.abs(g - h) > 1e-9) return true;
  }
  // Revisão da Fase 4, rodada 4 (achados 2 e 3): com a mesma base, os trechos de hoje diferentes dos gravados (os mesmos dias em outras
  // passagens) também deixam o rateio desatualizado. Rodada 5 (achado 17): pelos dias de cada passagem, não pelos trechos crus — os
  // trechos que mudam dentro da mesma passagem repartem o valor do mesmo jeito.
  if (crit === 'DIAS_PERMANENCIA' && r.periodo_inicio && r.periodo_fim) {
    const F = fatosDasVisoes(S);
    const porPassagem = (id, trechos) => {
      const ps = F.passagens.get(id) || [];
      const dias = new Map();
      trechos.forEach((t) => { diasDoTrechoModelo(ps, t, '9999-12-31').forEach(([k, n]) => dias.set(k, (dias.get(k) || 0) + n)); });
      return JSON.stringify(Array.from(dias.entries()).sort((x, y) => x[0] - y[0]));
    };
    for (const a of al) {
      const g = trechosGravados(S, r, a.animal_id, a.base_valor);
      if (!g) continue;
      const h = trechosModelo(S, a.animal_id, r).trechos;
      if (porPassagem(a.animal_id, g) !== porPassagem(a.animal_id, h)) { contar('rateio desatualizado: os mesmos dias em outras passagens (modelo)'); return true; }
      if (JSON.stringify(g) !== JSON.stringify(h)) contar('rateio em dia: os trechos mudaram dentro da mesma passagem (modelo)');
    }
  }
  return false;
}
/**
 * O alerta BASE_RATEIO da verificação deste passo (o rateio que vale hoje, de um evento RATEIO) = o modelo, nos dois sentidos: a
 * pesagem, a transferência, a venda ou a morte lançadas depois que mudam a base acusam o rateio; a que não muda não acusa.
 */
function oraculoRateioDesatualizado(sis, S) {
  const integ = sis.ultimaIntegridade;
  if (!integ || integ.truncado) return [];
  const acusados = new Set();
  integ.achados.filter((a) => a.checagem === 'BASE_RATEIO').forEach((a) => {
    const rid = a.tabela === 'RATEIOS' ? a.id : (S.t.ALOCACOES_FINANCEIRAS.find((y) => y.alloc_id === a.id) || {}).rateio_id;
    if (rid) acusados.add(rid);
  });
  const F = fatosDasVisoes(S);
  const out = [];
  F.L.forEach((l) => {
    const r = rateioDoLancamentoEm(F, l.fid, '9999-12-31');
    if (!r || (S.ev.get(r.event_id) || {}).event_type !== 'RATEIO') return;
    const m = rateioDesatualizadoModelo(S, r);
    if (m === null) { contar('rateio desatualizado: base que o modelo não refaz'); return; }
    contar('rateio desatualizado: conferido pelo modelo');
    if (m) contar('rateio desatualizado: acusado pelo modelo');
    if (m !== acusados.has(r.rateio_id) && out.length < 2) out.push(falha('RATEIO:DESATUALIZADO', 'o rateio ' + r.criterio + ' × ' + r.escopo_tipo + ' de ' + (S.ev.get(r.event_id) || {}).event_date + ' (lançamento ' + l.fid + ') ' + (m ? 'tem a base refeita hoje diferente da gravada e a verificação não acusa' : 'tem a base refeita hoje igual à gravada e a verificação acusa BASE_RATEIO')));
  });
  return out;
}

// --- o estorno e a correção com parcela paga e com rateio dependente; a baixa transportada ---
const pagamentosDe = (T, eid) => {
  const fs = new Set(T.t.FINANCEIRO.filter((f) => f.event_id === eid).map((f) => f.financial_id));
  return T.t.PARCELAS.filter((p) => fs.has(p.financial_id) && p.status === 'LIQUIDADA').map((p) => JSON.stringify([p.valor, p.data_vencimento, p.data_pagamento, p.valor_pago, p.juros_multa || 0, p.desconto || 0])).sort();
};
/**
 * RN-042 e CONTRATOS, seções 56 e 57: o estorno do registro com parcela paga é recusado (PARCELA_LIQUIDADA: desfaça a baixa
 * antes) e o do registro cujo lançamento um evento RATEIO que vale rateou, também (RATEIO_DEPENDENTE); a correção do registro
 * rateado é recusada (RATEIO_DEPENDENTE); nos dois sentidos (a recusa por esses códigos só quando o modelo tem o motivo). A
 * correção aceita leva cada baixa do original para o substituto (RN-046: o mesmo valor, vencimento, pagamento, juros e desconto)
 * e não cria pagamento: os pagamentos do registro são os mesmos antes e depois.
 */
function oraculoDependencias(cmd, r, A, S) {
  if (!r || !/^evento\.(estornar|corrigir)$/.test(cmd.rota) || cmd.reenvio || cmd.outraChave || cmd.dvVelha || (r.ok && r.meta && (r.meta.duplicado || r.meta.semAlteracao))) return [];
  const eid = (cmd.dados || {}).event_id;
  if (!eid || !A.vig.get(eid) || A.emCurso.length) return [];
  const fset = new Set(A.t.FINANCEIRO.filter((f) => f.event_id === eid).map((f) => f.financial_id));
  const paga = A.t.PARCELAS.some((p) => fset.has(p.financial_id) && p.status === 'LIQUIDADA');
  const dep = A.t.RATEIOS.some((x) => fset.has(x.financial_id) && x.event_id !== eid && A.vig.get(x.event_id) && (A.ev.get(x.event_id) || {}).event_type === 'RATEIO');
  const cods = r.ok ? [] : (r.error.details || []).map((d) => d.codigo);
  const tipo = (A.ev.get(eid) || {}).event_type;
  const out = [];
  const estorno = cmd.rota === 'evento.estornar';
  if (r.ok && dep) out.push(falha((estorno ? 'ESTORNO' : 'CORRECAO') + ':RATEIO_DEPENDENTE', (estorno ? 'o estorno' : 'a correção') + ' de ' + tipo + ' foi aceito com um RATEIO que vale sobre o lançamento dele'));
  if (r.ok && estorno && paga) out.push(falha('ESTORNO:PARCELA_PAGA', 'o estorno de ' + tipo + ' foi aceito com parcela paga'));
  if (cods.indexOf('RATEIO_DEPENDENTE') >= 0 && !dep) out.push(falha('DEPENDENCIA:RATEIO_A_TOA', cmd.rota + ' de ' + tipo + ' recusado por RATEIO_DEPENDENTE sem RATEIO que vale sobre o lançamento'));
  if (estorno && cods.indexOf('PARCELA_LIQUIDADA') >= 0 && !paga) out.push(falha('DEPENDENCIA:PARCELA_A_TOA', 'o estorno de ' + tipo + ' recusado por PARCELA_LIQUIDADA sem parcela paga'));
  if (!r.ok && dep && cods.indexOf('RATEIO_DEPENDENTE') >= 0) contar('dependências: ' + (estorno ? 'estorno recusado' : 'correção recusada') + ' pelo rateio dependente');
  if (!r.ok && estorno && paga && cods.indexOf('PARCELA_LIQUIDADA') >= 0) contar('dependências: estorno recusado pela parcela paga' + (tipo === 'COMPRA' ? ' (compra)' : ''));
  if (r.ok && !estorno && r.data && r.data.event_id && r.data.event_id !== eid) {
    const a = pagamentosDe(A, eid);
    const b = pagamentosDe(S, r.data.event_id);
    if (JSON.stringify(a) !== JSON.stringify(b)) out.push(falha('CORRECAO:BAIXA', 'a correção de ' + tipo + ' não levou as baixas do original para o substituto (ou criou pagamento): ' + JSON.stringify(a).slice(0, 300) + ' → ' + JSON.stringify(b).slice(0, 300)));
    else if (a.length) contar('dependências: baixa transportada conferida (' + tipo + ')');
  }
  return out;
}

// --- a regra de tempo pelo lado do cadastro ---
/**
 * O comando que só mexe em cadastro, parâmetro (fora o marco zero), fechamento do período, preço de referência ou anexo não muda
 * número nenhum das três visões nem do custo por animal (b-2 da etapa: o fato congelado na gravação não muda com cadastro
 * posterior): o retrato numérico de antes (o do fim do passo anterior) = o de depois.
 */
const ROTAS_SO_CADASTRO = new Set(['pasto.salvar', 'parceiro.salvar', 'categoria.salvar', 'conta.salvar', 'produto.salvar', 'protocolo.salvar', 'estacao.salvar', 'lista.salvar', 'propriedade.salvar', 'animal.cadastrarExterno', 'financeiro.fechamento', 'anexo.adicionar', 'anexo.remover', 'preco.salvar']);
/** O comando de cadastro que pode mexer num número do período fechado sem lançamento (achados 7 e 11 da revisão 3 da Fase 4). */
function candidatoAoFechado(cmd) {
  if (cmd.rota === 'financeiro.fechamento' || cmd.rota === 'preco.salvar') return false;
  if (cmd.rota === 'config.salvar' && Object.prototype.hasOwnProperty.call(((cmd.dados || {}).valores) || {}, 'fin_bloqueio_ate')) return false;
  return soCadastro(cmd) || cmd.rota === 'animal.editar';
}
/** O saldo de caixa no fim de cada mês e o patrimônio estimado (valor, cabeças, valoradas) do marco zero ao fechamento, pela api(). */
function retratoDoFechado(sis, X, D) {
  const ate = X.config.get('fin_bloqueio_ate') || null;
  if (!ate || !X.marco || ate < X.marco || ate > HOJE) return null;
  const n = Math.min(36, mesesEntre(X.marco, ate).length);
  const p = sis.api('financeiro.patrimonio', { data: ate, serie_meses: n });
  const f = sis.api('financeiro.fluxoCaixa', { data: ate, de: X.marco, ate, agrupar: 'MES' });
  // Revisão da Fase 4, rodada 4 (achados 10 e 11): as contas e a margem de quem saiu no fechado e o custo por pasto dos meses fechados.
  const pas = retratoPassagensFechadas(sis, X, D);
  const cp = sis.api('financeiro.custosAnimal', { visao: 'PASTOS', de: X.marco, data: ate });
  // O custo de cada posse e o R$/ha dos pastos com custo (a contagem de pastos de cada posse é do cadastro de hoje: o pasto novo ou
  // desativado sem custo nem animal entra ou sai da lista; CONTRATOS, seção 58.6).
  const pastos = cp.ok ? { posse: (cp.data.por_posse || []).map((g) => [g.posse, g.custo]), ha: (cp.data.pastos || []).filter((x) => x.custo).map((x) => [x.pasture_id, x.custo_ha && x.custo_ha.valor]).sort() } : null;
  // Revisão da Fase 4, rodada 5 (achados 4, 5, 7, 10 e 11): também os animais-dia e o R$ por animal-dia de cada posse e de cada pasto, e o
  // patrimônio por categoria e por pasto no fechamento.
  const pd = retratoPastosDoFechado(sis, X);
  return { ate, s: JSON.stringify({ p: p.ok ? (p.data.serie || []).map((x) => [x.data, x.valor, x.cabecas, x.valoradas]) : null, f: f.ok ? f.data.periodos.map((x) => [x.fim, x.saldo_fim]) : null, passagens: pas ? pas.s : null, pastos, pd: pd ? pd.s : null }) };
}
/**
 * A arroba e o rendimento padrão guardados em cada venda (revisão da Fase 4, rodadas 4 e 5, achados 1 a 3 e 14), pelo modelo: a venda
 * registrada (pelo formulário ou pela importação) guarda os de CONFIGURACOES no instante do registro (os do estado de antes do comando,
 * normalizados como o servidor: a arroba sem valor válido vale 15 kg, o rendimento fora de 0 a 100 fica vazio); a correção, os do primeiro
 * registro da cadeia (o mapa do sistema de teste, nunca os de hoje). Depois de todo comando que gravou.
 */
function oraculoParametrosArroba(sis, A, S) {
  if (!sis.arrobaDoRegistro) sis.arrobaDoRegistro = new Map();
  const out = [];
  const a0 = paramNum(A, 'arroba_kg', 15);
  const r0 = paramNum(A, 'rendimento_carcaca_padrao_pct', 50);
  const agora = { arroba_kg: a0 > 0 ? a0 : 15, rendimento_padrao_pct: r0 > 0 && r0 < 100 ? r0 : null };
  S.t.EVENTOS.forEach((e) => {
    if (e.event_type !== 'VENDA' || A.ev.has(e.event_id)) return;
    const pj = (typeof e.payload_json === 'object' && e.payload_json) || {};
    let esperado = agora;
    if (e.reversal_of_event_id) {
      let raiz = e;
      for (let volta = 0; raiz && raiz.reversal_of_event_id && volta < 200; volta++) { const ant = S.ev.get(raiz.reversal_of_event_id); if (!ant || ant.event_type !== 'VENDA') break; raiz = ant; }
      if (!sis.arrobaDoRegistro.has(raiz.event_id)) { contar('parâmetros da arroba: correção de venda sem o registro no modelo'); return; }
      esperado = sis.arrobaDoRegistro.get(raiz.event_id);
      contar('parâmetros da arroba: correção da venda com os do primeiro registro');
    } else {
      sis.arrobaDoRegistro.set(e.event_id, agora);
      contar('parâmetros da arroba: venda registrada com os de agora');
    }
    if (JSON.stringify(pj.parametros_arroba || null) !== JSON.stringify(esperado)) out.push(falha('ARROBA:PARAMETROS', 'a venda ' + e.event_id + ' (' + e.event_date + ') guarda ' + JSON.stringify(pj.parametros_arroba || null) + ', e o esperado é ' + JSON.stringify(esperado) + (e.reversal_of_event_id ? ' (os do primeiro registro da cadeia)' : ' (os de agora)')));
  });
  return out;
}
/**
 * A arroba guardada na venda mexida à mão (revisão da Fase 4, rodada 5, achados 1 a 3): logo depois de toda venda que passou a valer
 * no passo (o registro ou a conclusão da importação), a sonda muda na planilha `parametros_arroba` dela (o valor — a arroba dobrada —
 * ou a forma — a arroba em texto, o rendimento 0 —, pela soma dos códigos do event_id), confere que a verificação da integridade acusa
 * a venda (COPIAS, ERRO) e que, com a forma errada, a margem por arroba do animal vendido com o peso na venda (e com resultado) fica
 * sem valor com o motivo da edição à mão — nunca a frase da venda antiga nem "sem o peso" —, e devolve a célula como estava (a
 * verificação de novo sem o achado). Nada muda no estado: a planilha volta igual.
 */
function oraculoArrobaMexida(sis, A, S) {
  const out = [];
  // A venda que passou a valer no passo (o registro, ou a conclusão da importação que a trouxe): a do bloco ainda não concluído não vale
  // e só é conferida quando passa a valer.
  const novas = S.t.EVENTOS.filter((e) => e.event_type === 'VENDA' && S.vig.get(e.event_id) && !(A.vig && A.vig.get(e.event_id)) && !e.reversal_of_event_id);
  novas.forEach((e) => {
    const pj0 = (typeof e.payload_json === 'object' && e.payload_json) || null;
    if (!pj0 || !pj0.parametros_arroba) return;
    const banco = sis.banco();
    const m = sis.gas.planilhas.matriz(banco, 'EVENTOS');
    const ip = m[0].indexOf('event_id');
    const ij = m[0].indexOf('payload_json');
    const i = m.findIndex((l, n) => n > 0 && l[ip] === e.event_id);
    if (i < 1 || ij < 0) return;
    const cru = m[i][ij];
    const soma = Array.from(String(e.event_id)).reduce((t, c) => t + c.charCodeAt(0), 0);
    const tipo = ['VALOR', 'TEXTO', 'RENDIMENTO'][soma % 3];
    const pa = pj0.parametros_arroba;
    const mexido = tipo === 'VALOR' ? { arroba_kg: pa.arroba_kg * 2, rendimento_padrao_pct: pa.rendimento_padrao_pct } : tipo === 'TEXTO' ? { arroba_kg: 'quinze', rendimento_padrao_pct: pa.rendimento_padrao_pct } : { arroba_kg: pa.arroba_kg, rendimento_padrao_pct: 0 };
    const pj = JSON.parse(JSON.stringify(pj0));
    pj.parametros_arroba = mexido;
    const acusa = () => {
      const r = sis.api('sistema.integridade', {});
      return r.ok ? r.data.achados.filter((a) => a.checagem === 'COPIAS' && a.severidade === 'ERRO' && a.id === e.event_id) : null;
    };
    sis.gas.planilhas.gravar(banco, 'EVENTOS', i + 1, ij + 1, [[JSON.stringify(pj)]]);
    try {
      const ach = acusa();
      contar('arroba mexida à mão: ' + tipo.toLowerCase());
      if (!ach || !ach.length) out.push(falha('ARROBA:MEXIDA_SEM_ACHADO', 'a venda ' + e.event_id + ' com parametros_arroba ' + JSON.stringify(mexido) + ' (eram ' + JSON.stringify(pa) + '): a verificação não acusa'));
      if (tipo !== 'VALOR') {
        // Só o animal com o peso na venda (sem ele, "sem o peso" é o motivo certo, com a arroba boa ou não), e só a passagem que ESTA
        // venda fechou: a lista traz uma linha por passagem, e a anterior do mesmo animal (fechada por um descarte, por exemplo) diz
        // "só existe na venda", que é o certo para ela (semente 13620173: entrada inicial e descarte, depois compra e esta venda).
        const ids = new Set(S.t.EVENTO_ANIMAIS.filter((l) => l.event_id === e.event_id && ((typeof l.peso === 'number' && l.peso > 0) || (typeof l.peso_carcaca_kg === 'number' && l.peso_carcaca_kg > 0))).map((l) => l.animal_id));
        const r = sis.api('financeiro.custosAnimal', { situacao: 'TODOS' });
        if (r.ok) (r.data.itens || []).filter((x) => ids.has(x.animal_id) && x.saida && x.saida.tipo === 'VENDA' && x.saida.data === e.event_date && x.resultado && x.resultado.valor !== null && x.margem_arroba).forEach((x) => {
          contar('arroba mexida à mão: margem conferida');
          const mg = x.margem_arroba;
          if (mg.valor !== null || !/mexid[oa]s à mão/.test(mg.mensagem || '')) out.push(falha('ARROBA:MEXIDA_MARGEM', 'a venda ' + e.event_id + ' com parametros_arroba ' + JSON.stringify(mexido) + ': a margem de ' + x.animal_id + ' é ' + JSON.stringify(mg)));
        });
      }
    } finally {
      sis.gas.planilhas.gravar(banco, 'EVENTOS', i + 1, ij + 1, [[cru]]);
    }
    const depois = acusa();
    if (depois && depois.length) out.push(falha('ARROBA:MEXIDA_VOLTOU', 'a venda ' + e.event_id + ' com a célula de volta: ' + depois.map((a) => a.mensagem).join(' | ')));
    // A arroba mexida à mão na aba CONFIGURACOES, fora da trilha (na metade das vendas, pela paridade da soma): nenhuma venda é acusada —
    // a de antes da edição guarda o valor da trilha, e a edição sem data vale para o trecho dela (Config.valoresNoInstante).
    if (soma % 2 === 0) {
      const mc = sis.gas.planilhas.matriz(banco, 'CONFIGURACOES');
      const ic = mc[0].indexOf('chave');
      const iv = mc[0].indexOf('valor');
      const j = mc.findIndex((l, n) => n > 0 && l[ic] === 'arroba_kg');
      if (j > 0 && iv >= 0) {
        const cruC = mc[j][iv];
        const n0 = Number(String(cruC).replace(',', '.'));
        sis.gas.planilhas.gravar(banco, 'CONFIGURACOES', j + 1, iv + 1, [[String((n0 > 0 ? n0 : 15) + 1)]]);
        try {
          contar('arroba mexida à mão na aba CONFIGURACOES');
          const r = sis.api('sistema.integridade', {});
          const ach = r.ok ? r.data.achados.filter((a) => a.checagem === 'COPIAS' && a.severidade === 'ERRO' && /arroba e o rendimento|guarda a arroba/.test(a.mensagem)) : [];
          if (ach.length) out.push(falha('ARROBA:CONFIG_MEXIDA', 'a arroba da aba CONFIGURACOES mexida à mão (' + JSON.stringify(cruC) + ' → ' + ((n0 > 0 ? n0 : 15) + 1) + '): a verificação acusa a venda certa: ' + ach.map((a) => a.mensagem).join(' | ').slice(0, 500)));
        } finally {
          sis.gas.planilhas.gravar(banco, 'CONFIGURACOES', j + 1, iv + 1, [[cruC]]);
        }
      }
    }
  });
  return out;
}
/**
 * O custo por pasto do marco zero ao fechamento e o patrimônio no fechamento como a tela os mostra, pela api() (revisão da Fase 4, rodada
 * 5, achados 4 a 7, 10 e 11): de cada posse, o custo, os animais-dia e o R$ por animal-dia; de cada pasto com custo ou animal, a posse,
 * o custo, os animais-dia e o R$/ha (com custo); o patrimônio por categoria e por pasto (a chave, as cabeças, as valoradas e o valor). A
 * contagem dos pastos de cada posse fica de fora (é do cadastro de hoje: CONTRATOS, seção 67.8). {ate, s} ou null sem fechamento.
 */
function retratoPastosDoFechado(sis, X) {
  const ate = X.config.get('fin_bloqueio_ate') || null;
  if (!ate || !X.marco || ate < X.marco || ate > HOJE) return null;
  const cp = sis.api('financeiro.custosAnimal', { visao: 'PASTOS', de: X.marco, data: ate });
  const pat = sis.api('financeiro.patrimonio', { data: ate, serie_meses: 0 });
  const pastos = cp.ok && cp.data.por_posse ? { posse: cp.data.por_posse.map((g) => [g.posse, g.custo, g.animais_dia, g.custo_animal_dia]), pastos: cp.data.pastos.filter((x) => x.custo || x.animais_dia).map((x) => [x.pasture_id, x.posse, x.custo, x.animais_dia, x.custo ? x.custo_ha.valor : null]).sort() } : null;
  const g = (lista) => (lista || []).map((x) => [x.chave, x.cabecas, x.valoradas, x.valor]);
  const grupos = pat.ok ? { c: g(pat.data.por_categoria), p: g(pat.data.por_pasto) } : null;
  contar('período fechado: retrato dos pastos e dos grupos do patrimônio');
  return { ate, s: JSON.stringify({ pastos, grupos }) };
}
/**
 * As passagens encerradas no período fechado, pedidas em D (o dia do comando), pela api() (revisão da Fase 4, rodada 4, achado 1): de
 * cada animal, pela ordem entre as encerradas até o fechamento, a saída, a aquisição, o custeio, as receitas, as despesas de venda e a
 * margem por arroba. {ate, s} ou null sem fechamento.
 */
function retratoPassagensFechadas(sis, X, D) {
  const ate = X.config.get('fin_bloqueio_ate') || null;
  if (!ate || !X.marco || ate < X.marco || ate > HOJE) return null;
  const r = sis.api('financeiro.custosAnimal', { data: D || HOJE, de: X.marco, situacao: 'SAIRAM' });
  if (!r.ok) return null;
  const itens = r.data.itens.filter((x) => x.saida && x.saida.data <= ate).sort((a, b) => cmp(a.animal_id, b.animal_id) || cmp(a.saida.data, b.saida.data));
  const ordem = new Map();
  const lista = itens.map((x) => { const k = ordem.get(x.animal_id) || 0; ordem.set(x.animal_id, k + 1); return [x.animal_id, k, x.saida.data, x.aquisicao, x.custeio, x.receitas, x.despesas_venda, x.margem_arroba ? x.margem_arroba.valor : null]; });
  return { ate, s: JSON.stringify(lista) };
}
/** O comando que pode mexer numa passagem encerrada no período fechado qualquer que seja a data dele (o registro, a correção, o estorno, o bloco importado e o desfazer; a conclusão não pede o aviso: o bloco pediu). */
function candidatoAPassagem(cmd) {
  return /^evento\.(registrar|corrigir|estornar)$/.test(cmd.rota) || /^importacao\.(importarBloco|desfazer)$/.test(cmd.rota);
}
function soCadastro(cmd) {
  if (ROTAS_SO_CADASTRO.has(cmd.rota)) return true;
  return cmd.rota === 'config.salvar' && !Object.prototype.hasOwnProperty.call(((cmd.dados || {}).valores) || {}, 'data_marco_zero');
}
function retratoDasVisoes(c) {
  return JSON.stringify({ meses: c.meses.map((m) => [m.mes, m.fim, m.caixa.liquido, m.resultado.total].concat(TERMOS_IDENTIDADE.map((k) => m.termos[k]))), periodo: TERMOS_IDENTIDADE.map((k) => c.periodo.termos[k]), resultado: c.periodo.resultado });
}
function retratoDosCustos(L, R) {
  const itens = L.itens.map((x) => [x.animal_id, x.entrada && x.entrada.data, x.aquisicao, x.custeio, x.receitas, x.despesas_venda, x.custo_acumulado, x.resultado.valor, x.dias]).sort((a, b) => cmp(JSON.stringify(a), JSON.stringify(b)));
  return JSON.stringify({ itens, nao_alocado: L.custeio_nao_alocado.valor, resultado: R.resultado.total, secoes: R.secoes.map((s) => [s.chave, s.total]) });
}
function compararRetrato(sis, cmd, k, antes, agora, rotulo) {
  if (!antes || antes === agora) { if (antes) contar('tempo do cadastro: ' + rotulo + ' igual depois de ' + cmd.rota); return []; }
  return [falha('TEMPO:CADASTRO_MUDOU_' + rotulo.toUpperCase(), cmd.rota + ' (' + (cmd.rotulo || '') + ') só mexe em cadastro e mudou números de ' + rotulo + ': ' + JSON.stringify(primeiraDiferenca(JSON.parse(antes), JSON.parse(agora), '')).slice(0, 600))];
}

// --- o gerador das interações da Fase 4 ---
const tiposDoParceiro = (p) => (Array.isArray(p.tipos) ? p.tipos : String(p.tipos || '').split(/[,;|\s]+/).filter(Boolean));
const ultimaLinhaDe = (S, id) => S.linhasDe(id).reduce((d, l) => (l.data > d ? l.data : d), '0000-00-00');
const ultimoMovimentoDe = (S, id) => S.linhasDe(id).filter((l) => !DE_FATO(l)).reduce((d, l) => (l.data > d ? l.data : d), '0000-00-00');
const entreDatas = (r4, a, b) => (a >= b ? a : somaDias(a, Math.floor(r4() * (diasEntre(a, b) + 1))));
const pastosAtivos = (S) => S.t.PASTOS.filter((p) => p.status === 'ATIVO');
/** Os rateios que valem hoje feitos por um evento RATEIO (o lançamento vigente), com o lançamento. */
function rateiosDeEvento(S) {
  const F = fatosDasVisoes(S);
  const out = [];
  F.L.forEach((l) => {
    const r = rateioDoLancamentoEm(F, l.fid, '9999-12-31');
    if (r && (S.ev.get(r.event_id) || {}).event_type === 'RATEIO') out.push({ r, l, f: S.t.FINANCEIRO.find((x) => x.financial_id === l.fid) });
  });
  return out;
}
const COMBINACOES_RATEIO = [['EVENTO', 'CABECAS'], ['EVENTO', 'PESO_VIVO'], ['EVENTO', 'PESO_CARCACA'], ['EVENTO', 'VALOR_INDIVIDUAL'], ['EVENTO', 'MANUAL'], ['REBANHO', 'CABECAS'], ['REBANHO', 'PESO_VIVO'], ['REBANHO', 'DIAS_PERMANENCIA'], ['PASTO', 'CABECAS'], ['PASTO', 'PESO_VIVO'], ['PASTO', 'DIAS_PERMANENCIA'], ['CATEGORIA', 'CABECAS'], ['CATEGORIA', 'DIAS_PERMANENCIA'], ['LISTA', 'CABECAS'], ['LISTA', 'PESO_VIVO'], ['LISTA', 'DIAS_PERMANENCIA'], ['LISTA', 'MANUAL']];
/**
 * Um RATEIO com o escopo e o critério pedidos sobre um lançamento que os aceita: no EVENTO, o lançamento de um registro com
 * animais (o do próprio registro por inteiro; o avulso que se refere a um registro); nos outros, o custo compartilhado (sem o
 * arrendamento, que só se rateia pelos dias no pasto dele). A data-base entre a competência e a data do rateio; o período, um
 * trecho de até quatro meses do marco zero a hoje; a justificativa sempre (o re-rateio e o MANUAL a pedem).
 */
function rateioDaCombinacao(sis, S, r4, escopo, criterio, f0, comPeso) {
  const arrend = (f) => (S.t.PLANO_CONTAS.find((c) => c.conta_id === f.conta_id) || {}).codigo === 'ARRENDAMENTO_PASTO';
  const cemDe = (f) => CEM_TIPOS.indexOf((S.ev.get(f.event_id) || {}).event_type) >= 0 || f.natureza === 'AQUISICAO_ANIMAIS';
  const regs = (f) => animaisDoRegistro(S, f);
  let cands = escopo === 'EVENTO'
    ? rateaveis(S).filter((f) => { const ls = regs(f); return ls.length && (criterio !== 'PESO_VIVO' || ls.every((l) => l.peso > 0)) && (criterio !== 'PESO_CARCACA' || ls.every((l) => l.peso_carcaca_kg > 0)) && (criterio !== 'VALOR_INDIVIDUAL' || ls.some((l) => l.valor_individual > 0)); })
    : livresParaRatear(S).filter((f) => !arrend(f));
  if (f0) cands = cands.filter((f) => f.financial_id === f0.financial_id);
  const f = sorteio(r4, cands);
  if (!f) return null;
  const marco = S.marco || D0;
  const desde = f.data_competencia > marco ? f.data_competencia : marco;
  const data = entreDatas(r4, desde, HOJE);
  const s = { tipo: 'RATEIO', data, fin: f.financial_id, criterio, escopo, just: 'Rateio por ' + criterio.toLowerCase() + ' conferido com o vaqueiro' };
  if (escopo === 'EVENTO') {
    if (criterio === 'MANUAL') {
      const ids = regs(f).map((l) => l.animal_id);
      const vs = partesManual(r4, f.valor, ids.length, false);
      s.lista = ids.map((id, i) => ({ id, valor: vs[i] }));
    }
    if (!cemDe(f) && r4() < 0.2) s.valor = Math.max(1, Math.floor(f.valor * 0.6));
    return s;
  }
  if (escopo === 'PASTO') s.pasto = (f.pasture_id && r4() < 0.4) ? f.pasture_id : (sorteio(r4, S.t.PASTOS) || {}).pasture_id;
  if (escopo === 'CATEGORIA') s.cat = (sorteio(r4, S.t.CATEGORIAS.filter((c) => c.ativo !== false)) || {}).category_id;
  if (criterio === 'DIAS_PERMANENCIA') {
    if (f.competencia_inicio && r4() < 0.4) { s.ini = f.competencia_inicio; s.fim = f.competencia_fim; } else {
      s.ini = entreDatas(r4, marco, somaDias(HOJE, -5));
      s.fim = s.ini > HOJE ? s.ini : (somaDias(s.ini, sorteio(r4, [0, 14, 30, 60, 119])) > HOJE ? HOJE : somaDias(s.ini, sorteio(r4, [0, 14, 30, 60, 119])));
    }
  } else s.base = entreDatas(r4, desde, data);
  // Pelo peso, no preparo da pesagem retroativa: só o escopo em que todo animal presente na data-base tem a pesagem (sem a
  // estimativa pela categoria, a recusa SEM_PESO de todo rebanho sem balança).
  const pesado = (id) => pesoModelo(S, id, s.base) !== null;
  if (comPeso && criterio === 'PESO_VIVO' && escopo !== 'LISTA') {
    const presentes = MOVEIS(S).filter((id) => presenca(S, id, s.base).fim);
    if (escopo === 'REBANHO' && (!presentes.length || !presentes.every(pesado))) return null;
    if (escopo === 'PASTO') {
      const bons = S.t.PASTOS.map((p) => p.pasture_id).filter((p) => { const ps = presentes.filter((id) => presenca(S, id, s.base).pasto === p); return ps.length && ps.every(pesado); });
      if (!bons.length) return null;
      s.pasto = sorteio(r4, bons);
    }
  }
  if (escopo === 'LISTA') {
    const D = s.base || s.fim;
    const presentes = MOVEIS(S).filter((id) => (criterio === 'DIAS_PERMANENCIA' ? diasModelo(S, id, s.ini, s.fim, null) > 0 : presenca(S, id, D).fim && (!comPeso || criterio !== 'PESO_VIVO' || pesado(id))));
    const ids = alguns(r4, presentes, 4);
    if (!ids.length) return null;
    const vs = criterio === 'MANUAL' ? partesManual(r4, f.valor, ids.length, false) : null;
    s.lista = ids.map((id, i) => (vs ? { id, valor: vs[i] } : { id }));
  }
  if (criterio !== 'MANUAL' && r4() < 0.15) s.valor = Math.max(1, Math.floor(f.valor * 0.5));
  return s;
}
const INTERACOES_F4 = [['pastoArrendado', 1], ['arrendamento', 2.5], ['rateioCriterio', 4], ['reRateio', 1.5], ['vendaDepoisDoRateio', 2], ['pesagemRetroativa', 2], ['transferenciaRetroativa', 2.5], ['estornoComParcelaPaga', 1.5], ['aplicacaoNoFechado', 1.5], ['baixaNoFechado', 1], ['correcaoRateado', 2], ['avulsoComReferencia', 1.2], ['avulsoParcelado', 1.2]];
/**
 * O passo trocado por uma interação da Fase 4 (gerador à parte `r4`, perto de 1 em 9 passos), salvo a cópia de um comando já
 * enviado, o bloco do curral e do tronco, a importação e os comandos de oráculo próprio (o estorno imediato, a correção idêntica
 * e a tardia, o desfazer imediato, a abertura pela tabela).
 */
function escolherFase4(sis, S, r4, cmd) {
  if (!S.marco || S.marco > HOJE) return;
  // Passada 2: perto de 1 em 5 passos (com as interações novas, as da passada 1 continuam na mesma frequência).
  // Passada 3: perto de 1 em 4 passos (as das passadas 1 e 2 continuam na mesma frequência).
  if (r4() > 0.25) return;
  if (cmd.chaveFixa || cmd.reenvio || cmd.outraChave || cmd.chaveDe !== undefined || cmd.estornoImediato || cmd.correcaoIdentica || cmd.correcaoTardia || cmd.desfazerImediato || cmd.previaAbertura || /^(importacao|operacao|preco|financeiro)\./.test(cmd.rota) || cmd.rotulo === 'saldo inicial do caixa') return;
  const pendente = sis.f4Pendente && r4() < 0.7 ? sis.f4Pendente : null;
  // Fuzz das Fases 1 a 4, passada 2 (CONTRATOS, seção 62): as interações novas entram no mesmo sorteio.
  // Passada 3 (seção 63): e as da passada 3.
  const qual = pendente || pesado(r4, INTERACOES_F4.concat(INTERACOES_F4_P2, INTERACOES_F4_P3));
  let novo = interacaoF4(sis, S, r4, qual);
  if (novo) { contar('fase 4: ' + qual); sis.f4Pendente = null; } else {
    novo = preparoF4(sis, S, r4, qual);
    contar('fase 4: ' + qual + (novo ? ' (preparo)' : ' (sem como montar)'));
    sis.f4Pendente = novo ? qual : null;
  }
  if (!novo) return;
  ['spec', 'simular', 'dvVelha', 'dvAtual', 'semJustAviso', 'relogio'].forEach((k) => { delete cmd[k]; });
  Object.assign(cmd, { avisos: AVISOS, aceitar: true, simular: r4() < 0.2 }, novo);
}
/** A especificação de um evento para a correção: a do gerador (como foi aceita) ou a das linhas gravadas (também do avulso e do rateio). */
function specDoEvento(sis, S, r4, e) {
  if (sis.specs.has(e.event_id)) return js(sis.specs.get(e.event_id).spec);
  const T = TIPOS.get(e.event_type);
  if ((e.event_type === 'LANCAMENTO_FINANCEIRO' || e.event_type === 'RATEIO') && T && T.doGravado) return T.doGravado({ sis, S, rnd: r4, ls: [], idents: [], brincoDe: () => null, data: e.event_date, ids: [] }, e) || null;
  return specDoGravado(sis, S, r4, e);
}
/**
 * A volta ao rebanho sob o rateio por dias (revisão da Fase 4, rodada 2, achados 1 e 2; gerador à parte `r5`, perto de 1 em 18
 * passos): com um animal que saiu do rebanho, a compra de volta dele (às vezes em outro pasto); com um animal que já voltou, o
 * rateio por dias (no rebanho ou no pasto em que ele esteve) de um lançamento de custeio, com o período cobrindo a saída e a
 * volta. O custo por passagem em D (`custoPorPassagemModelo`) confere a parte de cada passagem.
 */
function escolherVoltaPorDias(sis, S, r5, cmd) {
  if (!S.marco || S.marco > HOJE || r5() > 0.055) return;
  if (cmd.chaveFixa || cmd.reenvio || cmd.outraChave || cmd.chaveDe !== undefined || cmd.estornoImediato || cmd.correcaoIdentica || cmd.correcaoTardia || cmd.desfazerImediato || cmd.previaAbertura || /^(importacao|operacao)\./.test(cmd.rota) || /^fase 4/.test(cmd.rotulo || '') || cmd.rotulo === 'saldo inicial do caixa') return;
  const F = fatosDasVisoes(S);
  const voltaram = Array.from(F.passagens.entries()).filter(([id, ps]) => ps.length >= 2 && existe(S, id) && ps[ps.length - 1].entrada.data <= HOJE).map(([id]) => id).sort();
  let novo = null;
  if (voltaram.length && r5() < 0.75) {
    const id = sorteio(r5, voltaram);
    const ps = F.passagens.get(id);
    const k2 = 1 + Math.floor(r5() * (ps.length - 1));
    const saida = ps[k2 - 1].saida;
    if (!saida) return;
    const ini = maiorData(S.marco, somaDias(saida.data, -Math.floor(r5() * 60) - 1));
    const fim = menorData(HOJE, somaDias(ps[k2].entrada.data, Math.floor(r5() * 60)));
    const fins = rateaveis(S).filter((f) => f.natureza === 'CUSTEIO' && !ARREND(S, f) && !f.product_id && (S.ev.get(f.event_id) || {}).event_type === 'LANCAMENTO_FINANCEIRO' && f.data_competencia <= fim);
    const f = sorteio(r5, fins);
    if (!f) {
      // Sem lançamento de custeio a ratear: o avulso do período (a mão de obra de quem cuidou do rebanho), para o próximo sorteio.
      const conta = S.t.PLANO_CONTAS.find((c) => c.ativo !== false && c.codigo === 'MAO_DE_OBRA') || sorteio(r5, S.t.PLANO_CONTAS.filter((c) => c.ativo !== false && c.natureza === 'CUSTEIO' && c.codigo !== 'ARRENDAMENTO_PASTO'));
      if (!conta || ini > fim) return;
      const spec = { tipo: 'LANCAMENTO_FINANCEIRO', data: ini, conta: conta.conta_id, valor: sorteio(r5, [90000, 123457]), descricao: 'Mão de obra do período', ini, fim, parcelas: [{ venc: fim }] };
      const novoA = { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'revisão 2: custeio do período de quem saiu e voltou' };
      contar(novoA.rotulo);
      ['spec', 'simular', 'dvVelha', 'dvAtual', 'semJustAviso', 'relogio', 'recusaEsperada', 'propriedadeTrocada'].forEach((k) => { delete cmd[k]; });
      Object.assign(cmd, { avisos: AVISOS, aceitar: true, simular: false }, novoA);
      return;
    }
    const est = estadasModelo(S, id).filter((x) => x.pasto && x.ini <= fim && (x.fim === null || x.fim > ini));
    const noPasto = est.length && r5() < 0.5 ? sorteio(r5, est).pasto : null;
    const spec = { tipo: 'RATEIO', data: entreDatas(r5, maiorData(fim, f.data_competencia), HOJE), fin: f.financial_id, criterio: 'DIAS_PERMANENCIA', escopo: noPasto ? 'PASTO' : 'REBANHO', ini, fim, just: 'Os dias de quem saiu e voltou' };
    if (noPasto) spec.pasto = noPasto;
    if (rateioModelo(S, f.financial_id, HOJE)) spec.just = 'De novo pelos dias de quem saiu e voltou';
    novo = { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'revisão 2: rateio por dias de quem saiu e voltou' };
  } else {
    const fora = MOVEIS(S).filter((id) => existe(S, id) && SAIDA_DO_REBANHO.indexOf(S.animais.get(id).situacao_cadastral) >= 0);
    const id = sorteio(r5, fora);
    if (!id) return;
    // Revisão da Fase 4, rodada 3 (achado 2): às vezes o rateio por dias de um período que passa da saída vem antes da volta, e a
    // compra de volta (num passo seguinte) cai dentro do período, lançada depois do rateio: a parte da passagem encerrada não muda.
    const saiu = (F.passagens.get(id) || []).filter((p) => p.saida).pop();
    if (saiu && r5() < 0.5) {
      const ini = maiorData(S.marco, somaDias(saiu.saida.data, -Math.floor(r5() * 45) - 1));
      const fim = menorData(HOJE, somaDias(saiu.saida.data, Math.floor(r5() * 90) + 1));
      const fins = rateaveis(S).filter((f) => f.natureza === 'CUSTEIO' && !ARREND(S, f) && !f.product_id && (S.ev.get(f.event_id) || {}).event_type === 'LANCAMENTO_FINANCEIRO' && f.data_competencia <= fim);
      const f = sorteio(r5, fins);
      if (f && ini <= fim) {
        const spec = { tipo: 'RATEIO', data: entreDatas(r5, maiorData(fim, f.data_competencia), HOJE), fin: f.financial_id, criterio: 'DIAS_PERMANENCIA', escopo: 'REBANHO', ini, fim, just: 'Os dias de quem saiu, antes da volta' };
        if (rateioModelo(S, f.financial_id, HOJE)) spec.just = 'De novo pelos dias, antes da volta';
        novo = { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'revisão 3: rateio por dias de quem saiu, antes da volta' };
        contar(novo.rotulo);
        ['spec', 'simular', 'dvVelha', 'dvAtual', 'semJustAviso', 'relogio', 'recusaEsperada', 'propriedadeTrocada'].forEach((k) => { delete cmd[k]; });
        Object.assign(cmd, { avisos: AVISOS, aceitar: true, simular: false }, novo);
        return;
      }
    }
    const data = dataPara(S, r5, [id]);
    const pasto = (sorteio(r5, pastosAtivos(S)) || {}).pasture_id;
    if (!data || !pasto) return;
    const spec = { tipo: 'COMPRA', data, pasto, novos: [], voltas: [id], neg: negocioLimpo(r5, 1) };
    novo = { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'revisão 2: compra de volta de quem saiu' };
  }
  contar(novo.rotulo);
  ['spec', 'simular', 'dvVelha', 'dvAtual', 'semJustAviso', 'relogio', 'recusaEsperada', 'propriedadeTrocada'].forEach((k) => { delete cmd[k]; });
  Object.assign(cmd, { avisos: AVISOS, aceitar: true, simular: false }, novo);
}
function interacaoF4(sis, S, r4, qual) {
  if (QUAIS_P3.has(qual)) return interacaoF4P3(sis, S, r4, qual);
  if (QUAIS_P2.has(qual)) return interacaoF4P2(sis, S, r4, qual);
  const marco = S.marco;
  const registrar = (spec, rotulo) => (spec ? { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'fase 4: ' + rotulo } : null);
  const arrendados = pastosAtivos(S).filter((p) => p.posse === 'ARRENDADO');
  const arrendadores = S.t.PARCEIROS.filter((p) => p.ativo !== false && tiposDoParceiro(p).indexOf('ARRENDADOR') >= 0);
  if (qual === 'pastoArrendado') {
    // A posse revista no meio (cadastro sem vigência: 03a, 4.2): o próprio vira arrendado com o arrendador, o arrendado volta a
    // próprio sem ele; às vezes o arrendador num pasto próprio (a recusa ARRENDADOR_SEM_ARRENDAMENTO).
    const p = sorteio(r4, pastosAtivos(S));
    const arr = sorteio(r4, arrendadores);
    if (!p || !arr) return null;
    const y = r4();
    const campos = y < 0.08 ? { posse: 'PROPRIO', arrendador_id: arr.partner_id } : p.posse === 'ARRENDADO' ? (y < 0.5 ? { posse: 'PROPRIO', arrendador_id: null } : { arrendador_id: arr.partner_id }) : { posse: 'ARRENDADO', arrendador_id: arr.partner_id };
    return { rota: 'pasto.salvar', dados: { pasture_id: p.pasture_id, campos, justificativa: 'Contrato do pasto revisto' }, rotulo: 'fase 4: posse do pasto ' + (campos.posse || 'arrendador').toLowerCase() };
  }
  if (qual === 'arrendamento') {
    // O arrendamento do pasto arrendado, ao arrendador, por um mês ou um trimestre (o período a partir da competência), pago no
    // vencimento ou em aberto; depois, o rateio pelos padrões do servidor (os dias no pasto, no período do lançamento).
    const p = sorteio(r4, arrendados);
    if (!p) return null;
    const conta = S.t.PLANO_CONTAS.find((x) => x.codigo === 'ARRENDAMENTO_PASTO');
    const sem = rateaveis(S).filter((f) => f.conta_id === conta.conta_id && !rateioModelo(S, f.financial_id));
    if (sem.length && r4() < 0.55) {
      const f = sorteio(r4, sem);
      const s = { tipo: 'RATEIO', data: f.competencia_fim && f.competencia_fim < HOJE ? entreDatas(r4, somaDias(f.competencia_fim, 1) > HOJE ? HOJE : somaDias(f.competencia_fim, 1), HOJE) : HOJE, fin: f.financial_id };
      if (r4() < 0.15) { s.just = 'Rateio do arrendamento'; }
      return registrar(s, 'rateio do arrendamento pelos dias');
    }
    const m = sorteio(r4, mesesEntre(marco, somaDias(HOJE, -1)));
    const ini = m + '-01' < marco ? marco : m + '-01';
    const fim = r4() < 0.7 ? fimDoMes(m) : fimDoMes(mesSeguinte(mesSeguinte(m)));
    const s = { tipo: 'LANCAMENTO_FINANCEIRO', data: ini, conta: conta.conta_id, valor: sorteio(r4, [60000, 210000, 123457]), parceiro: p.arrendador_id || (sorteio(r4, arrendadores) || {}).partner_id, descricao: 'Arrendamento do ' + p.nome, ini, fim: fim > somaDias(ini, 3652) ? somaDias(ini, 3652) : fim, pasto: p.pasture_id };
    const venc = somaDias(ini, 10);
    s.parcelas = [{ venc, pago: r4() < 0.6 && venc <= HOJE ? venc : null }];
    if (!s.parcelas[0].pago) delete s.parcelas[0].pago;
    return registrar(s, 'arrendamento do pasto arrendado');
  }
  if (qual === 'rateioCriterio') {
    // Cada critério × escopo, em rodízio pelo sorteio (o gerador comum quase não chega à carcaça, ao valor de cada um, à lista).
    const [escopo, criterio] = sorteio(r4, COMBINACOES_RATEIO);
    const s = rateioDaCombinacao(sis, S, r4, escopo, criterio);
    return s ? registrar(s, 'rateio ' + criterio + ' × ' + escopo) : null;
  }
  if (qual === 'reRateio') {
    const vs = rateiosDeEvento(S);
    const x = sorteio(r4, vs);
    if (!x) return null;
    if (r4() < 0.35) return { rota: 'evento.estornar', dados: { event_id: x.r.event_id, justificativa: 'Rateio refeito' }, rotulo: 'fase 4: estorno do re-rateio (volta o anterior)' };
    const outra = COMBINACOES_RATEIO.filter((c) => c[0] !== x.r.escopo_tipo || c[1] !== x.r.criterio);
    for (let i = 0; i < 4; i++) {
      const [escopo, criterio] = sorteio(r4, outra);
      const s = rateioDaCombinacao(sis, S, r4, escopo, criterio, x.f);
      if (s) return registrar(s, 're-rateio ' + criterio + ' × ' + escopo);
    }
    return null;
  }
  if (qual === 'vendaDepoisDoRateio') {
    // O animal com custo rateado vendido depois do rateio (o custo dele vai junto no resultado) ou numa data dentro do período
    // dos dias (a venda retroativa desatualiza o rateio por dias).
    const vs = rateiosDeEvento(S).filter((x) => x.r.total_alocado > 0);
    const x = sorteio(r4, vs);
    if (!x) return null;
    const ids = S.t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === x.r.rateio_id).map((a) => a.animal_id).filter((id) => existe(S, id) && presenca(S, id, HOJE).fim);
    const id = sorteio(r4, ids);
    if (!id) return null;
    const ult = ultimaLinhaDe(S, id);
    const dentro = x.r.periodo_inicio && r4() < 0.5 ? entreDatas(r4, x.r.periodo_inicio, x.r.periodo_fim) : null;
    const desejada = dentro || entreDatas(r4, (S.ev.get(x.r.event_id) || {}).event_date || marco, HOJE);
    const data = desejada < ult && r4() < 0.7 ? ult : desejada;
    return registrar({ tipo: 'VENDA', data, ids: [id], neg: negocioLimpo(r4, 1) }, 'venda depois do rateio' + (dentro ? ' (dentro do período dos dias)' : ''));
  }
  if (qual === 'pesagemRetroativa') {
    // A pesagem lançada depois, com data até a data-base de um rateio pelo peso vivo: a base refeita hoje muda (o alerta).
    const vs = rateiosDeEvento(S).filter((x) => x.r.criterio === 'PESO_VIVO' || ((S.ev.get(x.r.event_id) || {}).payload_json || {}).criterio_pedido === 'PESO_VIVO');
    const x = sorteio(r4, vs);
    const D = x && (x.r.data_base || (S.ev.get(x.r.escopo_ref) || {}).event_date);
    if (!x || !D) return null;
    const ids = S.t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === x.r.rateio_id).map((a) => a.animal_id).filter((id) => presenca(S, id, D).dia);
    const id = sorteio(r4, ids);
    if (!id) return null;
    const ps = S.t.PESAGENS.filter((p) => p.animal_id === id && S.vig.get(p.event_id) && p.data_pesagem <= D).map((p) => p.data_pesagem).sort();
    const desde = ps.length ? ps[ps.length - 1] : somaDias(D, -30);
    const data = entreDatas(r4, desde < marco ? marco : desde, D);
    const peso = Math.round((300 + r4() * 200) * 10) / 10;
    return registrar({ tipo: 'PESAGEM', data, momento: 'ROTINA', metodo: 'BALANCA', jejum: false, itens: [{ id, peso }], lote: null }, 'pesagem retroativa sob o rateio pelo peso');
  }
  if (qual === 'transferenciaRetroativa') {
    // A transferência lançada depois, numa data dentro do período de um rateio pelos dias no pasto (ou até a data-base de um
    // rateio por cabeça no pasto): o animal sai do pasto do rateio ou entra nele.
    const vs = rateiosDeEvento(S).filter((x) => x.r.escopo_tipo === 'PASTO' && x.r.escopo_ref);
    const x = sorteio(r4, vs);
    if (!x) return null;
    const P = x.r.escopo_ref;
    const ini = x.r.periodo_inicio || somaDias(x.r.data_base, -30);
    const fim = x.r.periodo_fim || x.r.data_base;
    const t = entreDatas(r4, ini < marco ? marco : ini, fim > HOJE ? HOJE : fim);
    const cands = MOVEIS(S).filter((id) => existe(S, id) && presenca(S, id, t).fim && ultimoMovimentoDe(S, id) <= t);
    const dentro = cands.filter((id) => presenca(S, id, t).pasto === P);
    const fora = cands.filter((id) => presenca(S, id, t).pasto !== P);
    const sai = dentro.length && (!fora.length || r4() < 0.5);
    const id = sorteio(r4, sai ? dentro : fora);
    if (!id) return null;
    const origem = presenca(S, id, t).pasto;
    const destino = sai ? (sorteio(r4, pastosAtivos(S).filter((p) => p.pasture_id !== P)) || {}).pasture_id : P;
    if (!destino) return null;
    return registrar({ tipo: 'TRANSFERENCIA', data: t, origem, destino, ids: [id] }, 'transferência retroativa ' + (sai ? 'para fora do' : 'para dentro do') + ' pasto do rateio');
  }
  if (qual === 'estornoComParcelaPaga') {
    // O estorno do registro com parcela paga (de preferência a compra; RN-042: recusado, desfaça a baixa antes) ou o desfazer da
    // baixa dele, que libera o estorno da próxima vez.
    const fins = new Map(S.t.FINANCEIRO.map((f) => [f.financial_id, f]));
    const pagos = Array.from(new Set(S.t.PARCELAS.filter((p) => p.status === 'LIQUIDADA' && fins.has(p.financial_id) && S.vig.get(fins.get(p.financial_id).event_id)).map((p) => fins.get(p.financial_id).event_id)));
    const compras = pagos.filter((eid) => (S.ev.get(eid) || {}).event_type === 'COMPRA');
    const eid = sorteio(r4, compras.length && r4() < 0.75 ? compras : pagos);
    if (!eid) return null;
    if (r4() < 0.3) {
      const fs = new Set(S.t.FINANCEIRO.filter((f) => f.event_id === eid).map((f) => f.financial_id));
      const p = sorteio(r4, S.t.PARCELAS.filter((x) => fs.has(x.financial_id) && x.status === 'LIQUIDADA' && !(fins.get(x.financial_id) || {}).retida_pelo_comprador));
      if (p) return { rota: 'parcela.desfazerBaixa', dados: { parcela_id: p.parcela_id, justificativa: 'Pagamento lançado errado' }, rotulo: 'fase 4: desfazer a baixa antes do estorno' };
    }
    return { rota: 'evento.estornar', dados: { event_id: eid, justificativa: 'Lançado errado' }, rotulo: 'fase 4: estorno de ' + (S.ev.get(eid) || {}).event_type + ' com parcela paga' };
  }
  if (qual === 'aplicacaoNoFechado') {
    // A aplicação de insumo com custo (o consumo é custeio da data da aplicação) numa data do período fechado (RN-082: o aviso
    // com a justificativa), ou a venda retroativa nele.
    const ate = S.config.get('fin_bloqueio_ate');
    if (!ate || ate < marco) return null;
    const D = entreDatas(r4, marco, ate > HOJE ? HOJE : ate);
    if (r4() < 0.25) {
      const id = sorteio(r4, MOVEIS(S).filter((x) => existe(S, x) && presenca(S, x, D).fim && ultimaLinhaDe(S, x) <= D));
      return id ? registrar({ tipo: 'VENDA', data: D, ids: [id], neg: negocioLimpo(r4, 1) }, 'venda retroativa no período fechado') : null;
    }
    const prod = sorteio(r4, S.t.PRODUTOS.filter((p) => p.ativo !== false && p.custo_unitario > 0 && ['VACINA', 'VERMIFUGO', 'MEDICAMENTO'].indexOf(p.categoria) >= 0));
    const ids = animaisPara(S, r4, D, 3, (id, p) => p.dia).filter((id) => existe(S, id));
    if (!prod || !ids.length) return null;
    const sub = prod.categoria === 'VACINA' ? 'VACINACAO' : prod.categoria === 'VERMIFUGO' ? 'VERMIFUGACAO' : 'MEDICACAO';
    const s = propostaSanidade(sis, S, r4, sub, D, ids);
    Object.assign(s, { prod: prod.product_id, nome: null, unidade: null, modo: 'POR_CABECA', doseRef: sorteio(r4, [1, 2, 5]), qtd: null, protocolo: null, lote: null, validade: null, custo: null });
    s.itens.forEach((i) => { i.dose = null; });
    return registrar(s, 'aplicação de insumo no período fechado');
  }
  if (qual === 'baixaNoFechado') {
    // A baixa com o pagamento no período fechado (a competência também nele) e o desfazer da baixa paga nele (RN-082).
    const ate = S.config.get('fin_bloqueio_ate');
    if (!ate || ate < marco) return null;
    const todas = parcelasQueValem(S);
    const pagas = todas.filter((x) => x.p.status === 'LIQUIDADA' && x.p.data_pagamento <= ate && !x.f.retida_pelo_comprador);
    if (pagas.length && r4() < 0.35) return { rota: 'parcela.desfazerBaixa', dados: { parcela_id: sorteio(r4, pagas).p.parcela_id, justificativa: 'Pagamento lançado errado' }, rotulo: 'fase 4: desfazer baixa paga no período fechado' };
    const abertas = todas.filter((x) => x.p.status === 'ABERTA' && x.f.data_competencia <= ate && !x.f.retida_pelo_comprador);
    const x = sorteio(r4, abertas);
    if (!x) return null;
    return { rota: 'parcela.baixar', dados: { parcela_id: x.p.parcela_id, data_pagamento: entreDatas(r4, x.f.data_competencia, ate > HOJE ? HOJE : ate) }, rotulo: 'fase 4: baixa no período fechado' };
  }
  if (qual === 'correcaoRateado') {
    // O registro cujo lançamento um evento RATEIO que vale rateou: corrigido (com mudança) ou estornado — recusado por
    // RATEIO_DEPENDENTE (CONTRATOS, 57.3) — ou o próprio rateio corrigido (outro critério ou outra data).
    const vs = rateiosDeEvento(S);
    const x = sorteio(r4, vs);
    if (!x) return null;
    const y = r4();
    const e = S.ev.get(x.f.event_id);
    if (y < 0.4 && e) {
      const spec0 = specDoEvento(sis, S, r4, e);
      if (spec0) {
        const spec = mutarVarias(sis, S, r4, spec0);
        return { rota: 'evento.corrigir', dados: Object.assign(montarDados(sis, spec), { event_id: e.event_id, justificativa: 'Corrigindo o lançamento rateado' }), spec, rotulo: 'fase 4: correção do registro rateado (' + e.event_type + ')' };
      }
    }
    if (y < 0.65 && e) return { rota: 'evento.estornar', dados: { event_id: e.event_id, justificativa: 'Lançado errado' }, rotulo: 'fase 4: estorno do registro rateado (' + e.event_type + ')' };
    const er = S.ev.get(x.r.event_id);
    const spec0 = specDoEvento(sis, S, r4, er);
    if (!spec0) return null;
    const spec = r4() < 0.5 ? Object.assign(spec0, { data: entreDatas(r4, x.f.data_competencia > marco ? x.f.data_competencia : marco, HOJE) }) : mutarVarias(sis, S, r4, spec0);
    return { rota: 'evento.corrigir', dados: Object.assign(montarDados(sis, spec), { event_id: er.event_id, justificativa: 'Rateio revisto' }), spec, rotulo: 'fase 4: correção do rateio' };
  }
  if (qual === 'avulsoComReferencia') {
    // O custo de um registro de negócio cobrado depois (o veterinário da vacinação, o frete da transferência): o avulso de
    // custeio com o registro a que se refere, que se rateia entre os animais dele (escopo EVENTO).
    const evs = S.t.EVENTOS.filter((e) => S.vig.get(e.event_id) && !e.pre_marco_zero && ['SANIDADE', 'PESAGEM', 'TRANSFERENCIA', 'COMPRA', 'REPRODUCAO', 'CASTRACAO', 'OCORRENCIA'].indexOf(e.event_type) >= 0 && e.event_date >= marco && S.t.EVENTO_ANIMAIS.some((l) => l.event_id === e.event_id));
    const e = sorteio(r4, evs);
    if (!e) return null;
    const codigo = sorteio(r4, ['SERVICOS_VETERINARIOS', 'TRANSPORTE_INTERNO', 'MAO_DE_OBRA']);
    const conta = S.t.PLANO_CONTAS.find((c) => c.codigo === codigo);
    const data = entreDatas(r4, e.event_date, HOJE);
    const s = { tipo: 'LANCAMENTO_FINANCEIRO', data, conta: conta.conta_id, valor: sorteio(r4, [30000, 4500, 12345]), descricao: 'Serviço do ' + e.event_type.toLowerCase(), ref: e.event_id, parcelas: [{ venc: somaDias(data, 15) }] };
    if (r4() < 0.4) s.parceiro = sis.parceiros.transportador;
    return registrar(s, 'avulso com o registro a que se refere');
  }
  if (qual === 'avulsoParcelado') {
    // O avulso em 2 a 4 parcelas com os valores digitados (às vezes 1 centavo a mais: RN-076), umas pagas e outras não.
    const boas = S.t.PLANO_CONTAS.filter((x) => x.ativo !== false && NATUREZAS_AVULSO.indexOf(x.natureza) >= 0 && x.codigo !== 'ARRENDAMENTO_PASTO');
    const conta = sorteio(r4, boas);
    if (!conta) return null;
    const data = entreDatas(r4, marco, HOJE);
    const valor = sorteio(r4, [100001, 45000, 999]);
    const n = 2 + Math.floor(r4() * 3);
    const vs = dividir(valor, n);
    if (r4() < 0.08) vs[0] += 1;
    const s = { tipo: 'LANCAMENTO_FINANCEIRO', data, conta: conta.conta_id, valor, descricao: 'Parcelado ' + conta.nome, parcelas: vs.map((v, i) => { const venc = somaDias(data, 30 * i); const p = { venc, valor: v }; if (venc <= HOJE && r4() < 0.4) p.pago = venc; return p; }) };
    if (conta.natureza === 'CUSTEIO' && r4() < 0.3) { s.ini = data; s.fim = somaDias(data, sorteio(r4, [29, 89, 179])); }
    return registrar(s, 'avulso em parcelas com os valores digitados');
  }
  return null;
}
/** O que falta para a interação: o arrendador, o pasto arrendado, o gado nele, o custo a ratear, a baixa, o mês fechado. */
function preparoF4(sis, S, r4, qual) {
  if (QUAIS_P3.has(qual)) return preparoF4P3(sis, S, r4, qual);
  if (QUAIS_P2.has(qual)) return preparoF4P2(sis, S, r4, qual);
  const marco = S.marco;
  const arrendadores = S.t.PARCEIROS.filter((p) => p.ativo !== false && tiposDoParceiro(p).indexOf('ARRENDADOR') >= 0);
  const arrendados = pastosAtivos(S).filter((p) => p.posse === 'ARRENDADO');
  if (qual === 'pastoArrendado' || qual === 'arrendamento') {
    if (!arrendadores.length) return { rota: 'parceiro.salvar', dados: { campos: { nome: 'Vizinho do retiro ' + Math.floor(r4() * 90 + 10), tipos: ['ARRENDADOR'] } }, rotulo: 'fase 4: preparo, o arrendador' };
    if (!arrendados.length || (qual === 'arrendamento' && r4() < 0.15)) return { rota: 'pasto.salvar', dados: { campos: { property_id: sis.prop, nome: 'Pasto arrendado ' + Math.floor(r4() * 900 + 100), area_hectares: sorteio(r4, [12, 40]), posse: 'ARRENDADO', arrendador_id: sorteio(r4, arrendadores).partner_id } }, rotulo: 'fase 4: preparo, o pasto arrendado' };
    // O gado no pasto arrendado (a base dos dias): uma transferência de quem está no rebanho, numa data do marco zero a hoje.
    const p = sorteio(r4, arrendados);
    const D = entreDatas(r4, marco, HOJE);
    const ids = MOVEIS(S).filter((id) => existe(S, id) && presenca(S, id, D).fim && presenca(S, id, D).pasto !== p.pasture_id && ultimoMovimentoDe(S, id) <= D);
    const lote = alguns(r4, ids, 3);
    const origem = lote.length ? presenca(S, lote[0], D).pasto : null;
    const mesmos = lote.filter((id) => presenca(S, id, D).pasto === origem);
    if (!mesmos.length) return null;
    const spec = { tipo: 'TRANSFERENCIA', data: D, origem, destino: p.pasture_id, ids: mesmos };
    return { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'fase 4: preparo, o gado no pasto arrendado' };
  }
  if (['rateioCriterio', 'reRateio', 'vendaDepoisDoRateio', 'pesagemRetroativa', 'transferenciaRetroativa', 'correcaoRateado'].indexOf(qual) >= 0) {
    // Um rateio de evento RATEIO no que a interação precisa: pelo peso no rebanho (a pesagem), pelos dias ou por cabeça no pasto
    // (a transferência), qualquer um nas outras; sem custo a ratear, o custo compartilhado (um avulso de custeio).
    const comb = qual === 'pesagemRetroativa' ? [['REBANHO', 'PESO_VIVO'], ['PASTO', 'PESO_VIVO'], ['LISTA', 'PESO_VIVO']] : qual === 'transferenciaRetroativa' ? [['PASTO', 'DIAS_PERMANENCIA'], ['PASTO', 'CABECAS']] : COMBINACOES_RATEIO.filter((c) => c[0] !== 'EVENTO');
    const [escopo, criterio] = sorteio(r4, comb);
    const s = rateioDaCombinacao(sis, S, r4, escopo, criterio, null, true);
    if (s) return { rota: 'evento.registrar', dados: montarDados(sis, s), spec: s, rotulo: 'fase 4: preparo, rateio ' + criterio + ' × ' + escopo };
    // O rateio pelo peso sem animal pesado: a pesagem de quem está no rebanho primeiro.
    if (criterio === 'PESO_VIVO') {
      const D = entreDatas(r4, marco, HOJE);
      const ids = animaisPara(S, r4, D, 4, (id, p) => p.dia).filter((id) => existe(S, id));
      if (ids.length) { const spec = { tipo: 'PESAGEM', data: D, momento: 'ROTINA', metodo: 'BALANCA', jejum: false, itens: itensPesagem(S, r4, ids, D), lote: null }; return { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'fase 4: preparo, a pesagem para o rateio pelo peso' }; }
    }
    const codigo = sorteio(r4, ['COMBUSTIVEL', 'MANUTENCAO_PASTOS', 'ALIMENTACAO']);
    const conta = S.t.PLANO_CONTAS.find((c) => c.codigo === codigo);
    const data = entreDatas(r4, marco, HOJE);
    const spec = { tipo: 'LANCAMENTO_FINANCEIRO', data, conta: conta.conta_id, valor: sorteio(r4, [90000, 33333]), descricao: 'Custo compartilhado', parcelas: [{ venc: data }] };
    return { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'fase 4: preparo, custo compartilhado' };
  }
  if (qual === 'estornoComParcelaPaga') {
    // A baixa de uma parcela da compra (de qualquer título, sem compra), no dia da competência ou depois.
    const abertas = parcelasQueValem(S).filter((x) => x.p.status === 'ABERTA' && !x.f.retida_pelo_comprador && x.f.data_competencia <= HOJE);
    const compras = abertas.filter((x) => (S.ev.get(x.f.event_id) || {}).event_type === 'COMPRA');
    const x = sorteio(r4, compras.length ? compras : abertas);
    if (!x) return null;
    return { rota: 'parcela.baixar', dados: { parcela_id: x.p.parcela_id, data_pagamento: entreDatas(r4, x.f.data_competencia, HOJE) }, rotulo: 'fase 4: preparo, baixa da parcela da compra' };
  }
  if (qual === 'aplicacaoNoFechado' || qual === 'baixaNoFechado') {
    // O mês fechado pelo comando do mês (um mês do marco zero ao anterior ao de hoje).
    const meses = mesesEntre(marco, HOJE).filter((m) => fimDoMes(m) < HOJE);
    const m = sorteio(r4, meses);
    if (!m) return null;
    return { rota: 'financeiro.fechamento', dados: { acao: 'FECHAR', mes: m, justificativa: 'Conferido com o extrato' }, rotulo: 'fase 4: preparo, o mês fechado' };
  }
  return null;
}

// ------------------------------------------------------------------ Fuzz das Fases 1 a 4, passada 2 ----
/**
 * Fuzz das Fases 1 a 4, passada 2 (CONTRATOS, seção 62): as interações que a passada 1 não montava — o encontro de contas da
 * venda (a baixa do recebimento com a retida, o desfazer, a retida sozinha, a baixa em parte com retenção, a correção e o estorno
 * com ele pago), o título dividido corrigido ou estornado, o rateio antigo da cadeia estornado ou corrigido, o fato retroativo
 * que muda a base do rateio (a morte, o estorno e a correção da pesagem, o estorno da transferência), o valor de abertura pela
 * tabela com o marco zero no período fechado e o estorno e a correção da aplicação de insumo do período fechado.
 */
const INTERACOES_F4_P2 = [['encontroDeContas', 1.6], ['tituloDivididoCorrigido', 1.4], ['rateioAntigoNaCadeia', 1.2], ['retroativoSobRateio', 2.2], ['aberturaNoFechado', 0.9], ['insumoDoFechadoDesfeito', 1],
  // Depois dos achados da leva (seção 62.4): o registro a que o avulso se refere corrigido ou estornado depois do rateio, e o desfazer
  // da importação com um lançamento importado rateado de novo por um evento RATEIO de fora.
  ['registroReferidoMexido', 1.2], ['desfazerComRateio', 0.8]];
const QUAIS_P2 = new Set(INTERACOES_F4_P2.map((x) => x[0]));
/** O registro que vale com o lançamento de título livre que tem parcela dividida (pelo desdobramento ou pela baixa em parte). */
function eventosComTituloDividido(S) {
  const fins = new Map(S.t.FINANCEIRO.filter((f) => S.vig.get(f.event_id) && !(S.ev.get(f.event_id) || {}).pre_marco_zero).map((f) => [f.financial_id, f]));
  const out = new Set();
  S.t.PARCELAS.forEach((p) => { const f = fins.get(p.financial_id); if (f && p.status === 'CANCELADA' && tituloLivre(S, f)) out.add(f.event_id); });
  return Array.from(out).sort();
}
/** Os eventos RATEIO que valem por lançamento (só os lançamentos com dois ou mais na cadeia). */
function cadeiasDeRateio(S) {
  const por = new Map();
  S.t.RATEIOS.forEach((r) => {
    const e = S.ev.get(r.event_id);
    if (!e || e.event_type !== 'RATEIO' || !S.vig.get(e.event_id)) return;
    const f = S.t.FINANCEIRO.find((x) => x.financial_id === r.financial_id);
    if (!f || !S.vig.get(f.event_id)) return;
    (por.get(r.financial_id) || por.set(r.financial_id, []).get(r.financial_id)).push(r);
  });
  return Array.from(por.entries()).filter((x) => x[1].length >= 2).sort((a, b) => cmp(a[0], b[0]));
}
function interacaoF4P2(sis, S, r4, qual) {
  const marco = S.marco;
  const registrar = (spec, rotulo) => (spec ? { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'fase 4: ' + rotulo } : null);
  const corrigir = (e, spec, rotulo, extra) => ({ rota: 'evento.corrigir', dados: Object.assign(montarDados(sis, spec), { event_id: e.event_id, justificativa: 'Conferido de novo' }), spec, rotulo: 'fase 4: ' + rotulo, ...(extra || {}) });
  const estornar = (eid, rotulo) => ({ rota: 'evento.estornar', dados: { event_id: eid, justificativa: 'Lançado errado' }, rotulo: 'fase 4: ' + rotulo });
  // A entrada do servidor para a correção sem mudança (evento.obter): só as parcelas que valem, sem o "Já pago em".
  const semMudanca = (e, rotulo) => {
    const r = sis.api('evento.obter', { event_id: e.event_id });
    if (!r.ok || !r.data.correcao) return null;
    return { rota: 'evento.corrigir', dados: Object.assign(sem(js(r.data.correcao), ['criados']), { event_id: e.event_id, justificativa: 'Conferido de novo' }), rotulo: 'fase 4: ' + rotulo, tituloIgual: true };
  };
  if (qual === 'encontroDeContas') {
    // A venda com a dedução retida pelo comprador (o FUNRURAL descontado no depósito; 03b, seção 11): a baixa do recebimento quita
    // junto a retida pelo nominal (às vezes com juros, às vezes em parte: BAIXA_PARCIAL_COM_RETENCAO), o desfazer devolve as duas, a
    // retida não se baixa sozinha (PARCELA_RETIDA); a correção da venda com o recebimento pago leva as duas baixas, e o estorno é
    // recusado (PARCELA_LIQUIDADA).
    const todas = parcelasQueValem(S);
    const vendas = Array.from(new Set(todas.filter((x) => x.f.retida_pelo_comprador === true).map((x) => x.f.event_id))).sort();
    const eid = sorteio(r4, vendas);
    if (!eid) return null;
    const recs = todas.filter((x) => x.f.event_id === eid && x.f.natureza === 'RECEITA_VENDA_ANIMAIS');
    const rets = todas.filter((x) => x.f.event_id === eid && x.f.retida_pelo_comprador === true);
    const abertos = recs.filter((x) => x.p.status === 'ABERTA');
    const pagos = recs.filter((x) => x.p.status === 'LIQUIDADA');
    const y = r4();
    if (abertos.length && y < 0.45) {
      const x = sorteio(r4, abertos);
      const dados = { parcela_id: x.p.parcela_id, data_pagamento: entreDatas(r4, x.f.data_competencia, HOJE) };
      if (r4() < 0.25) dados.juros_multa = sorteio(r4, [100, 2500]);
      const comRetida = rets.some((z) => z.p.status === 'ABERTA' && z.p.data_vencimento === x.p.data_vencimento);
      if (x.p.valor > 1 && r4() < 0.15) {
        dados.valor = Math.max(1, Math.floor(x.p.valor / 2));
        return { rota: 'parcela.baixar', dados, rotulo: 'fase 4: baixa em parte do recebimento com retenção', recusaEsperada: comRetida ? ['BAIXA_PARCIAL_COM_RETENCAO'] : null };
      }
      // Revisão da Fase 4, rodada 3 (achados 3 e 6): o desconto grande na baixa do recebimento com a retida — o depósito ficaria
      // negativo (RETENCAO_MAIOR_QUE_RECEBIMENTO) — ou do tamanho exato que deixa o depósito em zero (aceito).
      const retidoNoDia = rets.filter((z) => z.p.status === 'ABERTA' && z.p.data_vencimento === x.p.data_vencimento).reduce((t, z) => t + z.p.valor, 0);
      if (comRetida && x.p.valor > retidoNoDia && r4() < 0.3) {
        const exato = r4() < 0.4;
        dados.desconto = x.p.valor + (dados.juros_multa || 0) - retidoNoDia + (exato ? 0 : 1 + Math.floor(r4() * Math.min(retidoNoDia, 5000)));
        if (dados.desconto >= x.p.valor) return null;
        return Object.assign({ rota: 'parcela.baixar', dados, rotulo: 'fase 4: desconto na baixa do recebimento com retenção' + (exato ? ' (depósito zero)' : '') }, exato ? {} : { recusaEsperada: ['RETENCAO_MAIOR_QUE_RECEBIMENTO'] });
      }
      return { rota: 'parcela.baixar', dados, rotulo: 'fase 4: encontro de contas (o recebimento com a retida)' };
    }
    if (pagos.length && y < 0.62) return { rota: 'parcela.desfazerBaixa', dados: { parcela_id: sorteio(r4, pagos).p.parcela_id, justificativa: 'Depósito lançado errado' }, rotulo: 'fase 4: desfazer o encontro de contas' };
    const ret = sorteio(r4, rets.filter((z) => z.p.status === 'ABERTA'));
    if (ret && y < 0.72) return { rota: 'parcela.baixar', dados: { parcela_id: ret.p.parcela_id, data_pagamento: entreDatas(r4, ret.f.data_competencia, HOJE) }, rotulo: 'fase 4: a retida baixada sozinha', recusaEsperada: ['PARCELA_RETIDA'] };
    const e = S.ev.get(eid);
    if (e && y < 0.9) {
      if (r4() < 0.5) return semMudanca(e, 'correção sem mudança da venda com a retida');
      const memo = sis.specs.get(eid);
      if (memo) { const spec = r4() < 0.5 ? js(memo.spec) : mutarVarias(sis, S, r4, js(memo.spec)); return corrigir(e, spec, 'correção da venda com a retida'); }
    }
    // Revisão da Fase 4, rodada 1 (achados 4 e 9): o encontro de contas é pelo vencimento — um recebimento só no dia da retida. A
    // venda nova com dois recebimentos no dia da retida e o recebimento sem retida remarcado para o dia de outro com ela são
    // recusados (RETENCAO_EM_DOIS_RECEBIMENTOS). Na faixa do sorteio que ia toda para o estorno (as sequências de antes não mudam).
    if (y >= 0.9 && y < 0.94) {
      const prep = preparoF4P2(sis, S, r4, 'encontroDeContas');
      if (prep && prep.dados && Array.isArray(prep.dados.parcelas)) {
        const v = (prep.dados.parcelas[0] && prep.dados.parcelas[0].data_vencimento) || somaDias(prep.dados.campos.event_date, 30);
        prep.dados.parcelas = [{ data_vencimento: v }, { data_vencimento: v }];
        (prep.dados.deducoes || []).forEach((d) => { if (d.retida_pelo_comprador) d.data_vencimento = v; });
        return Object.assign(prep, { spec: null, rotulo: 'fase 4: a venda com dois recebimentos no dia da retida', recusaEsperada: ['RETENCAO_EM_DOIS_RECEBIMENTOS'] });
      }
    }
    if (y >= 0.94 && y < 0.97) {
      const diaRet = new Set(rets.map((z) => z.p.data_vencimento));
      const livre = sorteio(r4, abertos.filter((x) => !diaRet.has(x.p.data_vencimento)));
      const alvo = sorteio(r4, Array.from(diaRet).sort());
      if (livre && alvo) return { rota: 'parcela.desdobrar', dados: { parcela_id: livre.p.parcela_id, parcelas: [{ data_vencimento: alvo }], justificativa: 'O comprador antecipou' }, rotulo: 'fase 4: o recebimento remarcado para o dia da retida', recusaEsperada: ['RETENCAO_EM_DOIS_RECEBIMENTOS'] };
    }
    return estornar(eid, 'estorno da venda com a retida');
  }
  if (qual === 'tituloDivididoCorrigido') {
    // O registro com o título dividido (o desdobramento, a baixa em parte): a correção sem mudança pela entrada do servidor grava os
    // mesmos títulos (as parcelas que valem: valor, vencimento e baixa; CONTRATOS, seção 56), a correção com mudança refaz o título
    // (ou é recusada pela baixa sem a parcela correspondente: PARCELA_LIQUIDADA), e o estorno com parcela paga é recusado.
    const eid = sorteio(r4, eventosComTituloDividido(S));
    const e = eid && S.ev.get(eid);
    if (!e) return null;
    const y = r4();
    if (y < 0.55) return semMudanca(e, 'correção sem mudança do título dividido (' + e.event_type + ')');
    if (y < 0.85) {
      const spec0 = specDoEvento(sis, S, r4, e);
      if (spec0) return corrigir(e, mutarVarias(sis, S, r4, spec0), 'correção do título dividido (' + e.event_type + ')');
    }
    return estornar(eid, 'estorno do título dividido (' + e.event_type + ')');
  }
  if (qual === 'rateioAntigoNaCadeia') {
    // O rateio que já não vale (um re-rateio veio depois na cadeia do lançamento) estornado ou corrigido: o que vale hoje continua
    // o mesmo (03b, seção 12.2: vale o rateio do último evento na ordem da cadeia; o substituto fica na posição do original).
    const cad = sorteio(r4, cadeiasDeRateio(S));
    if (!cad) return null;
    const vale = rateioModelo(S, cad[0], HOJE);
    const antigos = cad[1].filter((r) => !vale || r.event_id !== vale.event_id);
    const r = sorteio(r4, antigos);
    const er = r && S.ev.get(r.event_id);
    if (!er) return null;
    if (r4() < 0.45) return estornar(er.event_id, 'estorno do rateio antigo da cadeia');
    const spec0 = specDoEvento(sis, S, r4, er);
    if (!spec0) return null;
    const f = S.t.FINANCEIRO.find((x) => x.financial_id === cad[0]) || {};
    const spec = r4() < 0.5 ? Object.assign(spec0, { data: entreDatas(r4, f.data_competencia > marco ? f.data_competencia : marco, HOJE) }) : mutarVarias(sis, S, r4, spec0);
    return corrigir(er, spec, 'correção do rateio antigo da cadeia');
  }
  if (qual === 'retroativoSobRateio') {
    // O fato lançado depois que muda a base de um rateio que vale (o alerta BASE_RATEIO, nunca o recálculo em silêncio; 07, 3.4):
    // a morte com data até a data-base (ou dentro do período dos dias) de um animal da base, o estorno e a correção da pesagem que
    // dava o peso na data-base, o estorno da transferência dentro do período.
    const vs = rateiosDeEvento(S).filter((x) => x.r.escopo_tipo !== 'EVENTO' && ['CABECAS', 'PESO_VIVO', 'DIAS_PERMANENCIA', 'DIRETO'].indexOf(x.r.criterio) >= 0);
    const x = sorteio(r4, vs);
    if (!x) return null;
    const D = x.r.data_base || x.r.periodo_fim;
    const ini = x.r.periodo_inicio || somaDias(D, -60);
    if (!D) return null;
    const ids = S.t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === x.r.rateio_id).map((a) => a.animal_id).filter((id) => existe(S, id));
    const y = r4();
    if (y < 0.35) {
      const t = entreDatas(r4, ini < marco ? marco : ini, D > HOJE ? HOJE : D);
      const id = sorteio(r4, ids.filter((a) => presenca(S, a, t).fim && ultimaLinhaDe(S, a) <= t));
      if (id) return registrar({ tipo: 'MORTE', data: t, ids: [id] }, 'morte retroativa sob o rateio');
    }
    const pesagens = S.t.PESAGENS.filter((p) => ids.indexOf(p.animal_id) >= 0 && S.vig.get(p.event_id) && p.data_pesagem <= D).map((p) => S.ev.get(p.event_id)).filter((e) => e && e.event_type === 'PESAGEM');
    if (y < 0.7 && pesagens.length) {
      const e = sorteio(r4, pesagens);
      if (r4() < 0.5) return estornar(e.event_id, 'estorno da pesagem sob o rateio');
      const spec = specDoEvento(sis, S, r4, e);
      if (spec && spec.itens) { spec.itens.forEach((it) => { it.peso = Math.round((it.peso || 300) * sorteio(r4, [0.9, 1.1, 1.25]) * 10) / 10; }); return corrigir(e, spec, 'correção da pesagem sob o rateio'); }
    }
    const trs = S.t.EVENTOS.filter((e) => S.vig.get(e.event_id) && e.event_type === 'TRANSFERENCIA' && e.event_date >= ini && e.event_date <= D && S.t.EVENTO_ANIMAIS.some((l) => l.event_id === e.event_id && ids.indexOf(l.animal_id) >= 0));
    const tr = sorteio(r4, trs);
    return tr ? estornar(tr.event_id, 'estorno da transferência sob o rateio') : null;
  }
  if (qual === 'aberturaNoFechado') {
    // O valor de abertura pela tabela (aplicar ou desfazer) com o marco zero no período fechado: o lançamento do saldo de abertura
    // é da data do marco zero, e criar ou cancelar lançamento no período fechado pede a confirmação com a justificativa (RN-082).
    const ate = S.config.get('fin_bloqueio_ate');
    if (!ate || ate < marco) return null;
    const temPreco = (S.t.TABELA_PRECOS || []).some((p) => p.escopo !== 'ANIMAL' && p.vigencia_inicio <= marco && (!p.vigencia_fim || p.vigencia_fim >= marco));
    if (!temPreco || !S.t.EVENTOS.some((e) => S.vig.get(e.event_id) && e.event_type === 'ENTRADA_INICIAL')) return null;
    const cmdA = gerarAbertura(sis, S, r4);
    cmdA.rotulo = 'fase 4: ' + cmdA.rotulo + ' no período fechado';
    return cmdA;
  }
  if (qual === 'registroReferidoMexido') {
    // O registro de negócio a que um avulso se refere (a vacinação do veterinário cobrado depois), corrigido (sem mudança ou com) ou
    // estornado depois do rateio do avulso entre os animais dele: a correção é o mesmo registro (vale a versão de hoje: o rateio
    // fica desatualizado se os animais mudam, e ratear de novo pelo registro continua aceito); o estorno deixa o rateio sem refazer.
    const comRef = S.t.FINANCEIRO.filter((f) => S.vig.get(f.event_id) && f.ref_event_id && versaoQueValeModelo(S, f.ref_event_id));
    const rateados = comRef.filter((f) => rateioModelo(S, f.financial_id, HOJE));
    const f = sorteio(r4, rateados.length && r4() < 0.8 ? rateados : comRef);
    const e = f && S.ev.get(versaoQueValeModelo(S, f.ref_event_id));
    if (!e) return null;
    const y = r4();
    if (y < 0.3) return semMudanca(e, 'correção sem mudança do registro a que o avulso se refere (' + e.event_type + ')');
    if (y < 0.75) { const spec0 = specDoEvento(sis, S, r4, e); if (spec0) return corrigir(e, mutarVarias(sis, S, r4, spec0), 'correção do registro a que o avulso se refere (' + e.event_type + ')'); }
    if (y < 0.9) { const s = rateioDaCombinacao(sis, S, r4, 'EVENTO', 'CABECAS', f); if (s) return registrar(s, 'rateio de novo pelo registro a que o avulso se refere'); }
    return estornar(e.event_id, 'estorno do registro a que o avulso se refere (' + e.event_type + ')');
  }
  if (qual === 'desfazerComRateio') {
    // O desfazer da importação concluída com um lançamento importado rateado de novo por um evento RATEIO de fora: recusado com o
    // dependente (DEPENDENTE, o link do rateio; a mesma conferência do estorno), nunca só pela trava.
    const imps = S.t.IMPORTACOES.filter((i) => i.status === 'IMPORTADO' && S.t.FINANCEIRO.some((f) => S.vig.get(f.event_id) && (S.ev.get(f.event_id) || {}).import_id === i.import_id && S.t.RATEIOS.some((r) => r.financial_id === f.financial_id && r.event_id !== f.event_id && S.vig.get(r.event_id) && (S.ev.get(r.event_id) || {}).event_type === 'RATEIO')));
    const imp = sorteio(r4, imps);
    if (!imp) return null;
    return { rota: 'importacao.desfazer', dados: { import_id: imp.import_id, justificativa: 'Arquivo errado' }, rotulo: 'fase 4: desfazer a importação com o lançamento re-rateado', recusaEsperada: ['DEPENDENTE'] };
  }
  if (qual === 'insumoDoFechadoDesfeito') {
    // A aplicação de insumo do período fechado estornada ou corrigida: o consumo (custeio da data da aplicação) é cancelado ou
    // regravado no período fechado (RN-082: a confirmação com a justificativa).
    const ate = S.config.get('fin_bloqueio_ate');
    if (!ate || ate < marco) return null;
    const evs = Array.from(new Set(S.t.FINANCEIRO.filter((f) => f.natureza === 'CUSTEIO' && f.product_id && f.data_competencia <= ate && S.vig.get(f.event_id) && (S.ev.get(f.event_id) || {}).event_type === 'SANIDADE').map((f) => f.event_id))).sort();
    const e = S.ev.get(sorteio(r4, evs));
    if (!e) return null;
    if (r4() < 0.5) return estornar(e.event_id, 'estorno da aplicação do período fechado');
    const spec0 = specDoEvento(sis, S, r4, e);
    return spec0 ? corrigir(e, mutarVarias(sis, S, r4, spec0), 'correção da aplicação do período fechado') : null;
  }
  return null;
}
function preparoF4P2(sis, S, r4, qual) {
  const marco = S.marco;
  if (qual === 'encontroDeContas') {
    // A venda de um animal do rebanho, por cabeça, com o FUNRURAL retido pelo comprador (às vezes também a comissão do corretor).
    const D = entreDatas(r4, marco, HOJE);
    const id = sorteio(r4, MOVEIS(S).filter((x) => existe(S, x) && presenca(S, x, D).fim && ultimaLinhaDe(S, x) <= D));
    if (!id) return null;
    const neg = negocioLimpo(r4, 1);
    neg.deducoes = [{ tipo: 'FUNRURAL', valor: sorteio(r4, [1500, 2730, 4411]), retida: true }].concat(r4() < 0.4 ? [{ tipo: 'COMISSAO', valor: 4500 }] : []);
    const spec = { tipo: 'VENDA', data: D, ids: [id], neg };
    return { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'fase 4: preparo, a venda com a retida' };
  }
  if (qual === 'tituloDivididoCorrigido') {
    // A divisão de uma parcela aberta de título livre (às vezes a baixa em parte), do avulso, da compra ou da receita da venda.
    const x = sorteio(r4, parcelasQueValem(S).filter((z) => z.p.status === 'ABERTA' && z.p.valor > 2 && tituloLivre(S, z.f) && !(S.ev.get(z.f.event_id) || {}).pre_marco_zero && !z.f.retida_pelo_comprador && !parcelasQueValem(S).some((w) => w.f.event_id === z.f.event_id && w.f.retida_pelo_comprador && w.p.data_vencimento === z.p.data_vencimento)));
    if (!x) return null;
    if (r4() < 0.35 && x.f.data_competencia <= HOJE) return { rota: 'parcela.baixar', dados: { parcela_id: x.p.parcela_id, data_pagamento: entreDatas(r4, x.f.data_competencia, HOJE), valor: Math.max(1, Math.floor(x.p.valor / 3)) }, rotulo: 'fase 4: preparo, a baixa em parte' };
    const n = 2 + Math.floor(r4() * 2);
    return { rota: 'parcela.desdobrar', dados: { parcela_id: x.p.parcela_id, parcelas: Array.from({ length: n }, (_, i) => ({ data_vencimento: somaDias(x.p.data_vencimento, 30 * i) })), justificativa: 'Renegociado' }, rotulo: 'fase 4: preparo, a divisão da parcela' };
  }
  if (qual === 'rateioAntigoNaCadeia') return interacaoF4(sis, S, r4, 'reRateio') || preparoF4(sis, S, r4, 'reRateio');
  if (qual === 'retroativoSobRateio') {
    const comb = [['REBANHO', 'CABECAS'], ['PASTO', 'CABECAS'], ['REBANHO', 'PESO_VIVO'], ['PASTO', 'PESO_VIVO'], ['PASTO', 'DIAS_PERMANENCIA'], ['REBANHO', 'DIAS_PERMANENCIA'], ['LISTA', 'PESO_VIVO']];
    const [escopo, criterio] = sorteio(r4, comb);
    const s = rateioDaCombinacao(sis, S, r4, escopo, criterio, null, true);
    if (s) return { rota: 'evento.registrar', dados: montarDados(sis, s), spec: s, rotulo: 'fase 4: preparo, rateio ' + criterio + ' × ' + escopo };
    return preparoF4(sis, S, r4, criterio === 'PESO_VIVO' ? 'pesagemRetroativa' : 'rateioCriterio');
  }
  if (qual === 'aberturaNoFechado') {
    // O preço geral por cabeça desde o marco zero (a tabela que dá o valor de abertura) e o mês do marco zero fechado.
    const temPreco = (S.t.TABELA_PRECOS || []).some((p) => p.escopo !== 'ANIMAL' && p.vigencia_inicio <= marco && (!p.vigencia_fim || p.vigencia_fim >= marco));
    if (!temPreco) return { rota: 'preco.salvar', dados: { campos: { escopo: 'GERAL', base: 'CABECA', valor: sorteio(r4, [250000, 333333]), vigencia_inicio: marco } }, rotulo: 'fase 4: preparo, o preço geral do marco zero' };
    const ate = S.config.get('fin_bloqueio_ate');
    const m = marco.slice(0, 7);
    if ((!ate || ate < marco) && fimDoMes(m) < HOJE) return { rota: 'financeiro.fechamento', dados: { acao: 'FECHAR', mes: m, justificativa: 'Conferido com o extrato' }, rotulo: 'fase 4: preparo, o mês do marco zero fechado' };
    return null;
  }
  if (qual === 'registroReferidoMexido') {
    // O rateio pelos animais do registro de um avulso com o registro a que se refere (ou o avulso, quando falta).
    const sem = S.t.FINANCEIRO.filter((f) => S.vig.get(f.event_id) && f.ref_event_id && versaoQueValeModelo(S, f.ref_event_id) && !rateioModelo(S, f.financial_id, HOJE));
    const f = sorteio(r4, sem);
    const s = f && rateioDaCombinacao(sis, S, r4, 'EVENTO', sorteio(r4, ['CABECAS', 'MANUAL']), f);
    if (s) return { rota: 'evento.registrar', dados: montarDados(sis, s), spec: s, rotulo: 'fase 4: preparo, o rateio do avulso pelo registro a que se refere' };
    return interacaoF4(sis, S, r4, 'avulsoComReferencia');
  }
  if (qual === 'desfazerComRateio') {
    // O re-rateio (um evento RATEIO pelos animais do registro) de um lançamento de uma importação concluída.
    const fins = S.t.FINANCEIRO.filter((f) => S.vig.get(f.event_id) && NAO_RATEIA.indexOf(f.natureza) < 0 && ((S.t.IMPORTACOES.find((i) => i.import_id === (S.ev.get(f.event_id) || {}).import_id) || {}).status === 'IMPORTADO') && !(S.ev.get(f.event_id) || {}).pre_marco_zero);
    const f = sorteio(r4, fins);
    const s = f && rateioDaCombinacao(sis, S, r4, 'EVENTO', 'CABECAS', f);
    return s ? { rota: 'evento.registrar', dados: montarDados(sis, s), spec: s, rotulo: 'fase 4: preparo, o re-rateio do lançamento importado' } : null;
  }
  if (qual === 'insumoDoFechadoDesfeito') {
    const ate = S.config.get('fin_bloqueio_ate');
    if (!ate || ate < marco) return preparoF4(sis, S, r4, 'aplicacaoNoFechado');
    return interacaoF4(sis, S, r4, 'aplicacaoNoFechado');
  }
  return null;
}

/**
 * A recusa que a interação manda (o código esperado, CONTRATOS, seção 56): a retida baixada sozinha (PARCELA_RETIDA) e a baixa em
 * parte do recebimento com retenção que vence nele (BAIXA_PARCIAL_COM_RETENCAO). Com uma importação em curso, o comando de negócio é
 * recusado antes (desenho-base 16.8).
 */
/**
 * Revisão da Fase 5, rodada 1 (CONTRATOS, seção 83.1): a compra e a venda ficam na propriedade do pasto dos animais (o de destino
 * da compra, o de origem da venda), tirada das linhas cruas de EVENTO_ANIMAIS e de PASTOS — em todo lançamento que vale, depois
 * de todo passo que gravou (o registro, a correção, a importação). A propriedade de outro pasto pedida no registro é recusada
 * (PROPRIEDADE_DO_PASTO, ou antes por outro motivo), salvo antes do marco zero (o histórico não tem a regra).
 */
function oraculoPropriedadeDoNegocio(cmd, r, S, A) {
  const out = [];
  const pt = cmd.propriedadeTrocada;
  if (pt && r && cmd.rota === 'evento.registrar' && pt.dados === JSON.stringify(cmd.dados)) {
    contar('propriedade do negócio: pedida a de outro pasto');
    if (r.ok && !(r.meta && r.meta.duplicado) && !(cmd.spec && A.marco && cmd.spec.data < A.marco)) {
      out.push(falha('PR_NEGOCIO:ACEITO', cmd.rotulo + ' de ' + (cmd.spec && cmd.spec.data) + ' foi aceito; os animais são da propriedade ' + pt.dona + ' (o esperado era a recusa PROPRIEDADE_DO_PASTO)'));
    } else if (!r.ok) contar((r.error.details || []).some((d) => d.codigo === 'PROPRIEDADE_DO_PASTO') ? 'propriedade do negócio: recusa PROPRIEDADE_DO_PASTO' : 'propriedade do negócio: recusada antes por outro motivo');
  }
  if (r && !r.ok && (r.error.details || []).some((d) => d.codigo === 'PROPRIEDADES_DIFERENTES')) contar('propriedade do negócio: recusa PROPRIEDADES_DIFERENTES');
  if (!S) return out;
  const pastos = new Map(S.t.PASTOS.map((p) => [p.pasture_id, p]));
  const linhas = new Map();
  S.t.EVENTO_ANIMAIS.forEach((l) => { if (!linhas.has(l.event_id)) linhas.set(l.event_id, []); linhas.get(l.event_id).push(l); });
  let n = 0;
  S.t.EVENTOS.forEach((e) => {
    if ((e.event_type !== 'COMPRA' && e.event_type !== 'VENDA') || !S.vig.get(e.event_id) || e.pre_marco_zero === true) return;
    const venda = e.event_type === 'VENDA';
    const donas = new Set();
    (linhas.get(e.event_id) || []).forEach((l) => {
      const p = pastos.get(venda ? l.pasto_origem_id : l.pasto_destino_id);
      if (p && !vazioF5(p.property_id)) donas.add(p.property_id);
    });
    if (!donas.size) return;
    n++;
    if (donas.size > 1 || !donas.has(e.property_id)) {
      if (out.length < 3) out.push(falha('PR_NEGOCIO:PROPRIEDADE', (venda ? 'a venda ' : 'a compra ') + e.event_id + ' de ' + e.event_date + ' está na propriedade ' + e.property_id + '; os animais ' + (venda ? 'saíram de' : 'foram para') + ' pastos de ' + Array.from(donas).join(', ')));
    }
  });
  if (n) contar('propriedade do negócio: lançamentos conferidos', n);
  return out;
}
function oraculoRecusaEsperada(cmd, r, A) {
  if (!cmd.recusaEsperada || !r || cmd.reenvio || cmd.outraChave || cmd.dvVelha || A.emCurso.length) return [];
  if (r.ok) return [falha('RECUSA_ESPERADA:ACEITO', cmd.rotulo + ' foi aceito; o esperado era a recusa ' + cmd.recusaEsperada.join(', '))];
  const cods = (r.error.details || []).map((d) => d.codigo);
  // A política BLOQUEIA de um aviso do comando (o período fechado) o recusa antes da conferência que daria a recusa esperada: é recusa,
  // nada gravado (revisão da Fase 4, rodada 5: a semente 13510151, o estorno da entrada de março num mês fechado com a política
  // BLOQUEIA — o mesmo desfecho no código de antes da rodada; falso positivo do oráculo).
  const pol = politicaDe(A);
  if (r.error.code === 'VALIDATION' && cods.length && cods.every((c) => pol[c] === 'BLOQUEIA')) { contar('recusa esperada: precedida pelo bloqueio da política (' + cods.join(', ') + ')'); return []; }
  if (!cmd.recusaEsperada.some((c) => cods.indexOf(c) >= 0)) return [falha('RECUSA_ESPERADA:CODIGO', cmd.rotulo + ' recusado com ' + r.error.code + ' ' + JSON.stringify(cods) + '; o esperado era ' + cmd.recusaEsperada.join(', '))];
  contar('recusa esperada: ' + cmd.recusaEsperada[0]);
  return [];
}
/** Os títulos de um registro (as parcelas que valem: valor, vencimento, situação e baixa), como multiconjunto. */
function titulosDe(T, eid) {
  const fs = new Map(T.t.FINANCEIRO.filter((f) => f.event_id === eid).map((f) => [f.financial_id, f]));
  return T.t.PARCELAS.filter((p) => fs.has(p.financial_id) && p.status !== 'CANCELADA').map((p) => JSON.stringify([fs.get(p.financial_id).natureza, fs.get(p.financial_id).valor, p.valor, p.data_vencimento, p.status, p.data_pagamento || null, p.valor_pago || null, p.juros_multa || 0, p.desconto || 0])).sort();
}
/**
 * A correção sem mudança pela entrada do servidor (`tituloIgual`): aceita (salvo as recusas documentadas, seção 50) e com os mesmos
 * títulos — as parcelas que valem do original (a dividida fica fora), com o valor, o vencimento e a baixa (CONTRATOS, seção 56).
 */
function oraculoTituloIgual(cmd, r, A, S) {
  if (!cmd.tituloIgual || !r || cmd.reenvio || cmd.outraChave || cmd.dvVelha || A.emCurso.length) return [];
  const e = A.ev.get(cmd.dados.event_id);
  if (!e || !A.vig.get(e.event_id)) return [];
  if (!r.ok) {
    if (recusaDocumentada(A, e, r)) { contar('título igual: recusa documentada'); return []; }
    return [falha('TITULO_IGUAL:RECUSA', cmd.rotulo + ' (a entrada do servidor, sem mudança) foi recusada: ' + r.error.code + ' ' + JSON.stringify((r.error.details || []).map((d) => d.codigo + ': ' + d.mensagem)).slice(0, 500))];
  }
  if (!r.data || !r.data.event_id || (r.meta && (r.meta.semAlteracao || r.meta.duplicado))) return [];
  const a = titulosDe(A, e.event_id);
  const b = titulosDe(S, r.data.event_id);
  if (JSON.stringify(a) !== JSON.stringify(b)) return [falha('TITULO_IGUAL:TITULOS', cmd.rotulo + ': os títulos do substituto ' + JSON.stringify(b).slice(0, 400) + ' diferem dos do original ' + JSON.stringify(a).slice(0, 400))];
  contar('título igual: conferido' + (A.t.PARCELAS.some((p) => p.status === 'CANCELADA' && A.t.FINANCEIRO.some((f) => f.event_id === e.event_id && f.financial_id === p.financial_id)) ? ' (com parcela dividida)' : ''));
  return [];
}
/**
 * A cadeia do rateio (03b, seção 12.2): o estorno ou a correção de um evento RATEIO que já não vale hoje (um re-rateio veio depois)
 * não muda o rateio que vale hoje no lançamento; a correção do que vale põe o substituto no lugar dele. Pelas linhas cruas.
 */
/**
 * Revisão da Fase 4, rodada 3 (achado 2): a composição gravada pelo rateio por dias que acabou de ser aceito são os trechos do
 * modelo (as estadas das linhas cruas do dia do rateio, que o próprio rateio não muda); na correção que mantém a base do original
 * (`congelado`), os trechos do original.
 */
function oraculoComposicao(cmd, r, A, S) {
  if (!r || !r.ok || !/^evento\.(registrar|corrigir)$/.test(cmd.rota) || (r.meta && (r.meta.duplicado || r.meta.semAlteracao)) || !r.data || !r.data.event_id) return [];
  const linha = S.t.RATEIOS.find((x) => x.event_id === r.data.event_id);
  if (!linha || !porDiasModelo(S, linha) || linha.escopo_tipo === 'CATEGORIA') return [];
  const alocs = S.t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === linha.rateio_id);
  if (!alocs.length) return [];
  // A correção com as mesmas entradas da base (o critério, o escopo, o período, a data-base e os animais escolhidos) mantém a base do
  // original e a composição dele (Correcao 'RATEIO.bases').
  const orig = cmd.rota === 'evento.corrigir' ? A.t.RATEIOS.find((x) => x.event_id === (cmd.dados || {}).event_id) : null;
  const pjDe = (X, eid) => { const e = X.ev.get(eid) || {}; return (typeof e.payload_json === 'string' ? JSON.parse(e.payload_json || 'null') : e.payload_json) || {}; };
  const critDe = (X, row) => pjDe(X, row.event_id).criterio_pedido || row.criterio;
  const nn = (v) => (v === undefined || v === null || v === '' ? null : v);
  const pedidos = ((cmd.dados || {}).animais_rateio || []).map((x) => x.animal_id).sort().join('|');
  const doOrig = orig ? A.t.ALOCACOES_FINANCEIRAS.filter((x) => x.rateio_id === orig.rateio_id).map((x) => x.animal_id).sort().join('|') : '';
  const congelado = !!orig && orig.financial_id === linha.financial_id && critDe(A, orig) === critDe(S, linha) && orig.escopo_tipo === linha.escopo_tipo && nn(orig.escopo_ref) === nn(linha.escopo_ref)
    && nn(orig.periodo_inicio) === nn(linha.periodo_inicio) && nn(orig.periodo_fim) === nn(linha.periodo_fim) && nn(orig.data_base) === nn(linha.data_base) && (linha.escopo_tipo !== 'LISTA' || pedidos === doOrig);
  const out = [];
  alocs.forEach((a) => {
    if (out.length) return;
    const srv = trechosGravados(S, linha, a.animal_id, a.base_valor);
    let mod;
    if (congelado) {
      // O original sem a composição (gravado antes dela) dá o substituto sem ela.
      const a0 = orig && A.t.ALOCACOES_FINANCEIRAS.find((x) => x.rateio_id === orig.rateio_id && x.animal_id === a.animal_id);
      mod = orig && a0 ? trechosGravados(A, orig, a.animal_id, a0.base_valor) : null;
      if (!mod && !srv) return;
    } else mod = trechosModelo(S, a.animal_id, linha).trechos;
    if (!srv) { out.push(falha('RATEIO:COMPOSICAO', 'o rateio por dias de ' + linha.periodo_inicio + ' a ' + linha.periodo_fim + ' foi gravado sem a composição da base')); return; }
    if (JSON.stringify(srv) !== JSON.stringify(mod)) out.push(falha('RATEIO:COMPOSICAO', (S.animais.get(a.animal_id) || {}).codigo_interno + ': os trechos gravados no rateio por dias de ' + linha.periodo_inicio + ' a ' + linha.periodo_fim + ' são ' + JSON.stringify(srv) + ', e o modelo ' + (congelado ? '(os do original) ' : '') + 'dá ' + JSON.stringify(mod)));
  });
  if (!out.length) contar('rateio por dias: composição gravada conferida com o modelo' + (congelado ? ' (a do original)' : ''));
  return out;
}
/**
 * Revisão da Fase 4, rodada 3 (achado 2; regra de tempo (b)(2)): a parte da passagem encerrada não muda com fatos posteriores a ela.
 * Depois de um registro novo (fora o RATEIO, que reparte de novo), ou de um estorno ou uma correção, que só mexe em datas depois da
 * saída de uma passagem, sem tirar passagem nenhuma do animal, as contas dela hoje (o custeio por classe, as receitas, as despesas de
 * venda e o resultado) são as de antes do comando. Uma propriedade, não o modelo: pega a regra que mudasse a parte com um fato novo.
 */
function oraculoPassagemEncerrada(sis, cmd, r, A, S, gravou, dv0) {
  const antes = sis.retratoPassagensAntes;
  const agora = sis.retratoPassagens;
  if (!gravou || !r || !r.ok || !antes || antes.dv !== dv0 || !agora || agora.dv !== sis.versao()) return [];
  if (!/^evento\.(registrar|corrigir|estornar)$/.test(cmd.rota) || (r.meta && (r.meta.duplicado || r.meta.semAlteracao))) return [];
  const d = cmd.dados || {};
  const datas = [];
  if (cmd.rota === 'evento.registrar') {
    if (d.tipo === 'RATEIO') return [];
    datas.push((d.campos || {}).event_date);
  } else {
    const e = A.ev.get(d.event_id);
    if (!e || e.event_type === 'RATEIO') return [];
    datas.push(e.event_date);
    // A correção: a data do substituto também (a mudança de data mexe nas duas).
    if (cmd.rota === 'evento.corrigir') datas.push(r.data && r.data.event_id && S.ev.get(r.data.event_id) ? S.ev.get(r.data.event_id).event_date : null);
  }
  if (datas.some((x) => !x)) return [];
  const desde = datas.slice().sort()[0];
  const out = [];
  let conferidas = 0;
  // Revisão da Fase 4, rodada 4 (achado 1): sem isenção. O trecho da composição que não cai em passagem nenhuma do animal em D e a
  // alocação de um dia fora da passagem encerrada são custeio não alocado de D (Conciliacao.partesDaAlocacao): nunca vão para a passagem
  // encerrada antes do dia deles, e o comando que tira uma passagem posterior (o estorno da volta) não muda a encerrada.
  // O rateio por dias sem a composição (o antigo: revisão da Fase 4, rodada 5, achado 9) conta os dias como em D (a regra da rodada 2):
  // um fato posterior muda a conta dos dias de quem tem alocação dele; fica fora desta propriedade (o modelo o confere).
  const legado = animaisDoLegado(S);
  antes.mapa.forEach((v, chave) => {
    if (out.length >= 2) return;
    const [id, , saida] = chave.split('|');
    if (!(saida < desde)) return;
    if (legado.has(id)) { contar('passagem encerrada: fora, com rateio sem a composição (os dias como em D)'); return; }
    const doAnimal = Array.from(antes.mapa.keys()).filter((k) => k.split('|')[0] === id);
    if (doAnimal.some((k) => !agora.mapa.has(k)) || (antes.abertas.get(id) || []).some((k) => !(agora.abertas.get(id) || []).includes(k))) contar('passagem encerrada: a mesma com uma passagem posterior tirada ou fechada pelo comando');
    const w = agora.mapa.get(chave);
    if (JSON.stringify(v) !== JSON.stringify(w)) out.push(falha('PASSAGEM_ENCERRADA:MUDOU', 'a passagem ' + chave + ' (encerrada em ' + saida + ') mudou com ' + cmd.rota + ' ' + (d.tipo || '') + ' que só mexe a partir de ' + desde + ': ' + JSON.stringify(v) + ' → ' + JSON.stringify(w)));
    else conferidas++;
  });
  if (conferidas) contar('passagem encerrada: a mesma depois de um fato posterior a ela', conferidas);
  return out;
}
function oraculoCadeiaRateio(cmd, r, A, S) {
  if (!r || !r.ok || !/^evento\.(estornar|corrigir)$/.test(cmd.rota) || (r.meta && (r.meta.duplicado || r.meta.semAlteracao))) return [];
  const e = A.ev.get((cmd.dados || {}).event_id);
  if (!e || e.event_type !== 'RATEIO' || !A.vig.get(e.event_id)) return [];
  const linha = A.t.RATEIOS.find((x) => x.event_id === e.event_id);
  if (!linha) return [];
  const fid = linha.financial_id;
  const vA = rateioModelo(A, fid, HOJE);
  const vS = rateioModelo(S, fid, HOJE);
  if (!vA) return [];
  if (vA.event_id !== e.event_id) {
    if (!vS || vS.rateio_id !== vA.rateio_id) return [falha('RATEIO:CADEIA', cmd.rota + ' do rateio de ' + e.event_date + ', que já não valia, trocou o rateio que vale hoje no lançamento ' + fid + ': ' + vA.rateio_id + ' → ' + (vS ? vS.rateio_id : 'nenhum'))];
    contar('cadeia do rateio: o que vale ficou (' + (cmd.rota === 'evento.estornar' ? 'estorno' : 'correção') + ' do antigo)');
    return [];
  }
  if (cmd.rota === 'evento.corrigir' && r.data && r.data.event_id && S.t.RATEIOS.some((x) => x.event_id === r.data.event_id && x.financial_id === fid)) {
    if (!vS || vS.event_id !== r.data.event_id) return [falha('RATEIO:CADEIA_SUBSTITUTO', 'a correção do rateio que vale no lançamento ' + fid + ' não pôs o substituto no lugar dele: vale ' + (vS ? vS.event_id : 'nenhum'))];
    contar('cadeia do rateio: o substituto vale no lugar');
  }
  return [];
}

// --- o custo numa data passada pelo modelo (a regra de tempo pelo lado do fato retroativo) ---
/** A data passada do custo: a do retrato da viagem no tempo, ou o fim de um mês anterior (pelo passo: sem gerador novo). */
function dataDoCustoPassado(sis, S, k) {
  const marco = S.marco;
  if (sis.tempo && sis.tempo.D >= marco && sis.tempo.D < HOJE) return sis.tempo.D;
  let m = HOJE.slice(0, 7);
  for (let i = 0; i <= (k % 5); i++) m = mesAnterior(m);
  const D = fimDoMes(m);
  return D >= marco ? D : null;
}
function mesAnterior(m) {
  const y = Number(m.slice(0, 4));
  const mm = Number(m.slice(5, 7));
  return mm === 1 ? (y - 1) + '-12' : y + '-' + String(mm - 1).padStart(2, '0');
}
/** As somas das alocações por animal, natureza e classe, dos lançamentos com competência até D, pelo rateio que valia em D. */
function modeloCustosAte(S, D) {
  const porRateio = new Map();
  S.t.ALOCACOES_FINANCEIRAS.forEach((a) => { (porRateio.get(a.rateio_id) || porRateio.set(a.rateio_id, []).get(a.rateio_id)).push(a); });
  const classeDe = new Map(S.t.PLANO_CONTAS.map((c) => [c.conta_id, c.classe_custo_animal]));
  const modelo = new Map();
  const F = fatosDasVisoes(S);
  S.t.FINANCEIRO.forEach((f) => {
    if (!S.vig.get(f.event_id) || f.data_competencia > D || NAO_RATEIA.indexOf(f.natureza) >= 0) return;
    const r = rateioModelo(S, f.financial_id, D);
    if (!r) return;
    const historico = (S.ev.get(f.event_id) || {}).pre_marco_zero === true;
    (porRateio.get(r.rateio_id) || []).forEach((a) => {
      const m = modelo.get(a.animal_id) || modelo.set(a.animal_id, { AQUISICAO_ANIMAIS: 0, CUSTEIO: 0, RECEITA: 0, DESPESA_VENDA: 0, SANITARIO: 0, ALIMENTACAO: 0, REPRODUCAO: 0, OUTROS: 0, n: 0 }).get(a.animal_id);
      // Só o que está em animal em D (revisão da Fase 4, rodada 4: o trecho sem passagem e a alocação de um dia fora da passagem
      // encerrada são não alocado de D).
      const v = (a.valor_alocado || 0) - (historico ? 0 : naoAlocadoModelo(S, F, f, r, a, D));
      m.n++;
      if (f.natureza === 'AQUISICAO_ANIMAIS' || f.natureza === 'CUSTEIO' || f.natureza === 'DESPESA_VENDA') m[f.natureza] += v; else m.RECEITA += v;
      if (f.natureza === 'CUSTEIO') { const cl = classeDe.get(f.conta_id); m[['SANITARIO', 'ALIMENTACAO', 'REPRODUCAO'].indexOf(cl) >= 0 ? cl : 'OUTROS'] += v; }
    });
  });
  return modelo;
}
/** O custo por pasto de [de, ate] pelo modelo das linhas cruas (07, 1.1 e 3.3), conferido contra a resposta P do servidor. */
function conferirPastosPeloModelo(S, P, de, ate, ruim, sufixo) {
  const F = fatosDasVisoes(S);
  const deEf = de < S.marco ? S.marco : de;
  const antes = somaDias(deEf, -1);
  const custoM = new Map();
  let semPasto = 0;
  F.L.forEach((l) => {
    if (l.natureza !== 'CUSTEIO' || l.data > ate) return;
    const parte = competenciaAteModelo(l, ate) - competenciaAteModelo(l, antes);
    if (!parte) return;
    if (!l.pasto) semPasto += parte; else custoM.set(l.pasto, (custoM.get(l.pasto) || 0) + parte);
  });
  if (P.custeio_sem_pasto !== semPasto) ruim('SEM_PASTO_MODELO' + sufixo, 'o custeio sem pasto de ' + deEf + ' a ' + ate + ' é ' + P.custeio_sem_pasto + ' e o modelo dá ' + semPasto);
  const listados = new Set(P.pastos.map((x) => x.pasture_id));
  custoM.forEach((v, p) => { if (!listados.has(p)) ruim('PASTO_FORA' + sufixo, 'o pasto ' + p + ' tem ' + v + ' de custeio de ' + deEf + ' a ' + ate + ' e não está na lista'); });
  let conferidos = 0;
  P.pastos.forEach((x) => {
    const m = custoM.get(x.pasture_id) || 0;
    if (x.custo !== m) ruim('PASTO_MODELO' + sufixo, x.nome + ': custo ' + x.custo + ' de ' + deEf + ' a ' + ate + ', o modelo dá ' + m);
    if (x.alocado + x.nao_alocado !== x.custo) ruim('PASTO_ALOCADO' + sufixo, x.nome + ': alocado ' + x.alocado + ' + não alocado ' + x.nao_alocado + ' ≠ custo ' + x.custo + ' (' + deEf + ' a ' + ate + ')');
    const dias = MOVEIS(S).reduce((t, id) => t + diasModelo(S, id, deEf, ate, x.pasture_id), 0);
    if (x.animais_dia !== dias) ruim('ANIMAIS_DIA' + sufixo, x.nome + ': ' + x.animais_dia + ' animais-dia de ' + deEf + ' a ' + ate + ', o modelo dá ' + dias);
    else if (dias && m) conferidos++;
  });
  (P.por_posse || []).forEach((g) => {
    const ps = P.pastos.filter((x) => x.posse === g.posse);
    const soma = (k) => ps.reduce((t, x) => t + (x[k] || 0), 0);
    if (g.pastos !== ps.length || g.custo !== soma('custo') || g.alocado !== soma('alocado') || g.nao_alocado !== soma('nao_alocado')) ruim('POR_POSSE' + sufixo, 'os totais de ' + g.posse + ' (' + JSON.stringify([g.pastos, g.custo, g.alocado, g.nao_alocado]) + ') não somam os pastos dessa posse');
  });
  return conferidos;
}
/**
 * O custo numa data passada D (b-1 e b-4 da etapa: o número pedido em D usa só os fatos até D e o rateio que valia em D) contra o
 * modelo das linhas cruas: o custo de cada animal de uma passagem só (entrada até D) — as alocações dos lançamentos com competência
 * até D, pelo rateio que valia em D, por natureza e classe —, todo animal com alocação até D na lista de D, e o custo por pasto nos
 * 90 dias até D (a competência no período, o custeio sem pasto, os animais-dia).
 */
/** As estadas do animal como em D (as linhas com data até D: a saída de depois de D não existe em D). */
function estadasModeloAte(S, id, D) {
  const out = [];
  let atual = null;
  S.linhasDe(id).forEach((l) => {
    if (DE_FATO(l) || l.data > D) return;
    if (l.efeito === -1) { if (atual) { atual.fim = l.data; atual = null; } return; }
    if (l.efeito === 1 || l.destino) {
      if (atual) atual.fim = l.data;
      atual = { ini: l.data, fim: null, pasto: l.destino || (atual ? atual.pasto : null) };
      out.push(atual);
    }
  });
  return out.filter((x) => x.fim === null || x.fim > x.ini);
}
/**
 * Os trechos da base por dias de um animal pelo modelo (revisão da Fase 4, rodada 3, achado 2): as estadas das linhas cruas que
 * valem (todas: o dia do rateio vê as saídas que já estavam lançadas) recortadas ao período desde o início efetivo (o marco zero,
 * quando o período começa antes), só as do pasto no escopo PASTO, juntando as seguidas salvo quando a seguinte começa numa entrada
 * do animal. [[início, dias]].
 */
function trechosModelo(S, id, r) {
  const marco = S.marco || D0;
  const de = r.periodo_inicio > marco ? r.periodo_inicio : marco;
  const depois = somaDias(r.periodo_fim, 1);
  const entradas = new Set(S.linhasDe(id).filter((l) => l.efeito === 1).map((l) => l.data));
  const out = [];
  estadasModeloAte(S, id, '9999-12-31').forEach((x) => {
    if (r.escopo_tipo === 'PASTO' && x.pasto !== r.escopo_ref) return;
    const i0 = x.ini > de ? x.ini : de;
    const f0 = x.fim === null || x.fim > depois ? depois : x.fim;
    if (!(i0 < f0)) return;
    const n = Math.round((Date.parse(f0) - Date.parse(i0)) / 86400000);
    const ult = out[out.length - 1];
    if (ult && somaDias(ult[0], ult[1]) === i0 && !entradas.has(i0)) ult[1] += n; else out.push([i0, n]);
  });
  return { de, trechos: out };
}
/** O critério pedido do rateio (o do payload quando ficou com um animal só e virou DIRETO). */
function criterioPedido(S, r) {
  const e = S.ev.get(r.event_id) || {};
  const pj = typeof e.payload_json === 'string' ? JSON.parse(e.payload_json || 'null') : e.payload_json;
  return (pj && pj.criterio_pedido) || r.criterio;
}
/** O rateio pelos dias de permanência (também o DIRETO de um animal só pedido pelos dias: revisão da Fase 4, rodada 3). */
const porDiasModelo = (S, r) => r.criterio === 'DIAS_PERMANENCIA' || (r.criterio === 'DIRETO' && criterioPedido(S, r) === 'DIAS_PERMANENCIA');
/** A composição gravada no rateio por dias (o payload do evento RATEIO): os trechos de um animal, ou null sem ela (o rateio antigo). */
function trechosGravados(S, r, id, base) {
  const e = S.ev.get(r.event_id) || {};
  const pj = typeof e.payload_json === 'string' ? JSON.parse(e.payload_json || 'null') : e.payload_json;
  const c = pj && pj.composicao_dias;
  if (!c || !c.animais) return null;
  return Array.isArray(c.animais[id]) ? c.animais[id] : [[c.inicio, base]];
}
/**
 * O custo por passagem em D do animal que saiu e voltou, pelas linhas cruas (revisão da Fase 4, rodada 2, achados 1 e 2; rodada 3,
 * achado 2; 07, 3.3): cada alocação vai para a passagem aberta ou fechada pelo registro de negócio do lançamento; a do rateio por dias
 * se reparte entre as passagens pelos dias de cada uma — os trechos gravados no rateio (o fato congelado: o dia do rateio), cada dia
 * na passagem que o tem em D (o dia fora de toda passagem, sem passagem; rodada 6, achado 2) —, pelo acumulado na ordem das passagens
 * e a parte sem passagem com o resto (fuzz das Fases 1 a 5, passada 1: `repartirComSemModelo`); o rateio antigo, sem os trechos, pelos dias contados como em D (no escopo CATEGORIA, os de presença no
 * rebanho: rodada 6, achado 1); as outras, para a última passagem começada até a data de referência do rateio (sem ela, a primeira).
 * Map(animal_id → [{entrada, custeio, receitas, despesas_venda, classes}]) só de quem tem duas passagens ou mais até D.
 */
/**
 * Os dias de um trecho [início, dias] da composição pelas passagens em D, pelo modelo (revisão da Fase 4, rodada 6, achado 2; a regra de
 * Conciliacao.diasDoTrecho_): cada dia na passagem que o tem em D (da entrada à véspera da saída que em D já aconteceu); o dia fora de
 * toda passagem — antes da primeira entrada, entre uma saída e a próxima entrada — sem passagem (−1: custeio não alocado de D).
 * [[índice, dias]] só com dias; a soma é a do trecho.
 */
function diasDoTrechoModelo(ps, t, D) {
  const n = t[1] || 0;
  if (n <= 0) return [];
  const depois = somaDias(t[0], n);
  const diff = (x, y) => Math.round((Date.parse(y) - Date.parse(x)) / 86400000);
  const out = [];
  let achados = 0;
  ps.forEach((p, k) => {
    const i0 = p.entrada.data > t[0] ? p.entrada.data : t[0];
    const f0 = p.saida && p.saida.data <= D && p.saida.data < depois ? p.saida.data : depois;
    const d = i0 < f0 ? diff(i0, f0) : 0;
    if (d > 0) { out.push([k, d]); achados += d; }
  });
  if (n > achados) out.push([-1, n - achados]);
  return out;
}
/**
 * O rateio por dias sem a composição gravada (o antigo, ou com ela apagada à mão: o gerador `legado`) pelo modelo das linhas cruas
 * (revisão da Fase 4, rodada 5, achado 9; a regra de Conciliacao.partesPorDias sem a composição): os dias do animal no escopo contados
 * como em D (as estadas das linhas com data até D), cada estada na passagem em D em que começou; os dias da base gravada que faltam
 * nessa conta ficam sem passagem até o número de dias do período fora de toda passagem em D (a volta estornada), e o resto deles vai
 * para as passagens pelos dias do período em que cada uma tem o animal fora do escopo (o animal em outro pasto), pelo maior resto (no
 * empate, a de mais dias e a primeira). {cand, dias, sem}, ou null quando a alocação vai inteira para a passagem da regra de um dia só
 * (uma passagem só, ou nenhum dia achado, sem dia fora de passagem; ou nada a repartir). No escopo CATEGORIA, os dias de presença no
 * rebanho, como no REBANHO e na LISTA (revisão da Fase 4, rodada 6, achado 1: a faixa de idade de hoje não entra na conta).
 */
function partesLegadoModelo(S, r, a, ps, D) {
  const ini = r.periodo_inicio;
  const fim = r.periodo_fim;
  const depois = somaDias(fim, 1);
  const marco = S.marco || D0;
  const de = ini > marco ? ini : marco;
  const diff = (x, y) => Math.round((Date.parse(y) - Date.parse(x)) / 86400000);
  const cand = ps.filter((p) => p.entrada.data <= fim && !(p.saida && p.saida.data <= D && p.saida.data <= ini));
  const dias = cand.map(() => 0);
  let item = false;
  estadasModeloAte(S, a.animal_id, D).forEach((x) => {
    if (r.escopo_tipo === 'PASTO' && x.pasto !== r.escopo_ref) return;
    const i0 = x.ini > de ? x.ini : de;
    const f0 = x.fim === null || x.fim > depois ? depois : x.fim;
    if (!(i0 < f0)) return;
    item = true;
    for (let k = cand.length - 1; k >= 0; k--) {
      const p = cand[k];
      if (p.entrada.data <= i0 && (!(p.saida && p.saida.data <= D) || i0 < p.saida.data)) { dias[k] += diff(i0, f0); return; }
    }
  });
  const achados = dias.reduce((t, x) => t + x, 0);
  const base = typeof a.base_valor === 'number' && a.base_valor > 0 ? Math.round(a.base_valor) : 0;
  const falta = base > achados ? base - achados : 0;
  const cob = cand.map((p) => {
    const i0 = p.entrada.data > ini ? p.entrada.data : ini;
    const f0 = p.saida && p.saida.data <= D && p.saida.data < depois ? p.saida.data : depois;
    return i0 < f0 ? diff(i0, f0) : 0;
  });
  const fora = diff(ini, depois) - cob.reduce((t, x) => t + x, 0);
  const sem = falta < fora ? falta : Math.max(fora, 0);
  if (!sem && (cand.length < 2 || !item)) return null;
  if (falta > sem) {
    const folga = cob.map((c, k) => Math.max(c - dias[k], 0));
    const tot = folga.reduce((t, x) => t + x, 0);
    const n = falta - sem;
    if (tot) {
      const partes = folga.map((w, k) => ({ k, w, q: Math.floor((n * w) / tot), resto: (n * w) % tot }));
      let sobra = n - partes.reduce((t, x) => t + x.q, 0);
      partes.filter((x) => x.w > 0).sort((x, y) => y.resto - x.resto || y.w - x.w || x.k - y.k).forEach((x) => { if (sobra > 0) { x.q += 1; sobra -= 1; } });
      partes.forEach((x) => { dias[x.k] += x.q; });
      contar('rateio legado: dias que faltam dentro das passagens (modelo)');
    }
  }
  if (!(dias.reduce((t, x) => t + x, 0) + sem)) return null;
  if (sem) contar('rateio legado: dias fora de toda passagem no não alocado (modelo)');
  return { cand, dias, sem };
}
/**
 * O valor `v` repartido pelos dias de cada passagem e a parte sem passagem (fuzz das Fases 1 a 5, passada 1; a regra de
 * Conciliacao.repartir_, reescrita em BigInt): a k-ésima passagem fica com round(|v| × Ck ÷ T) − round(|v| × Ck−1 ÷ T), meio para
 * cima — Ck os dias das passagens até ela, T todos os dias com os sem passagem —, e a parte sem passagem com o que sobra de `v`.
 * Assim a parte de uma passagem não depende dos dias das seguintes nem dos sem passagem (a passagem encerrada não muda com um fato
 * posterior à saída dela). Com dias num balde só, ele leva `v`.
 */
function repartirComSemModelo(dias, sem, v) {
  const s = sem > 0 ? sem : 0;
  const T = dias.reduce((t, x) => t + (x > 0 ? x : 0), 0) + s;
  if (!T) return { partes: dias.map(() => 0), sem: 0 };
  const com = dias.filter((x) => x > 0).length + (s > 0 ? 1 : 0);
  if (com === 1) { const so = dias.findIndex((x) => x > 0); return { partes: dias.map((_, k) => (k === so ? v : 0)), sem: so < 0 ? v : 0 }; }
  const M = BigInt(Math.abs(v));
  const TT = BigInt(T);
  const ate = (c) => (2n * M * BigInt(c) + TT) / (2n * TT);
  let C = 0;
  let antes = 0n;
  const sinal = v < 0 ? -1 : 1;
  const partes = dias.map((d) => {
    if (!(d > 0)) return 0;
    C += d;
    const agora = ate(C);
    const q = Number(agora - antes);
    antes = agora;
    return q ? sinal * q : 0;
  });
  const resto = Number(M - antes);
  return { partes, sem: s > 0 && resto ? sinal * resto : 0 };
}
/**
 * O que de uma alocação não está em animal nenhum em D, pelo modelo (a regra única de Conciliacao.partesDaAlocacao e alocadasEm; revisão
 * da Fase 4, rodada 1, achado 8; rodada 4, achados 1 e 7): sem passagem do marco zero em diante até D, a alocação inteira; o custo de
 * aquisição e a alocação da passagem do registro de negócio do lançamento, nada; o rateio por dias com a composição, a parte dos trechos
 * sem passagem em D; a alocação de um dia só (a data-base, a competência) cuja passagem (a última começada até o dia) se fechou em D
 * antes dele, a alocação inteira (o registro do dia da saída é da passagem que se fecha). `F`: fatosDasVisoes(S); `f`: a linha de FINANCEIRO; `r`: a linha de RATEIOS que vale em D.
 */
function naoAlocadoModelo(S, F, f, r, a, D) {
  const v = a.valor_alocado || 0;
  const ps = (F.passagens.get(a.animal_id) || []).filter((p) => p.entrada.data <= D);
  if (!ps.length) return v;
  if (f.natureza === 'AQUISICAO_ANIMAIS') return 0;
  const ancora = versaoQueValeModelo(S, f.ref_event_id || f.event_id) || f.ref_event_id || f.event_id;
  if (ps.some((p) => p.entrada.ev === ancora || (p.saida && p.saida.ev === ancora))) return 0;
  if (porDiasModelo(S, r) && r.periodo_inicio && r.periodo_fim) {
    const gravados = trechosGravados(S, r, a.animal_id, a.base_valor);
    if (!gravados) {
      // O rateio sem a composição (rodada 5, achado 9): os dias que faltam fora de toda passagem em D são não alocado de D.
      const lg = partesLegadoModelo(S, r, a, ps, D);
      return lg ? repartirComSemModelo(lg.dias, lg.sem, v).sem : 0;
    }
    const dias = ps.map(() => 0);
    let sem = 0;
    gravados.forEach((t) => { diasDoTrechoModelo(ps, t, D).forEach(([k2, n]) => { if (k2 < 0) sem += n; else dias[k2] += n; }); });
    return repartirComSemModelo(dias, sem, v).sem;
  }
  const ref = r.data_base || f.data_competencia;
  let p = null;
  ps.forEach((x) => { if (x.entrada.data <= ref) p = x; });
  return p && p.saida && p.saida.data <= D && p.saida.data < ref ? v : 0;
}
function custoPorPassagemModelo(S, D) {
  const F = fatosDasVisoes(S);
  const porRateio = new Map();
  S.t.ALOCACOES_FINANCEIRAS.forEach((a) => { (porRateio.get(a.rateio_id) || porRateio.set(a.rateio_id, []).get(a.rateio_id)).push(a); });
  const classeDe = new Map(S.t.PLANO_CONTAS.map((c) => [c.conta_id, c.classe_custo_animal]));
  const out = new Map();
  const marco = S.marco || D0;
  const linha = (id, p) => {
    const lista = out.get(id);
    return lista.find((x) => x.entrada === p.entrada.data);
  };
  F.passagens.forEach((ps, id) => {
    const ate = ps.filter((p) => p.entrada.data <= D);
    if (ate.length >= 2) out.set(id, ate.map((p) => ({ entrada: p.entrada.data, custeio: 0, receitas: 0, despesas_venda: 0, SANITARIO: 0, ALIMENTACAO: 0, REPRODUCAO: 0, OUTROS: 0 })));
  });
  S.t.FINANCEIRO.forEach((f) => {
    if (!S.vig.get(f.event_id) || f.data_competencia > D || NAO_RATEIA.indexOf(f.natureza) >= 0 || f.natureza === 'AQUISICAO_ANIMAIS') return;
    const e = S.ev.get(f.event_id);
    if (!e || e.pre_marco_zero === true) return;
    const r = rateioModelo(S, f.financial_id, D);
    if (!r) return;
    const ancora = versaoQueValeModelo(S, f.ref_event_id || f.event_id) || f.ref_event_id || f.event_id;
    (porRateio.get(r.rateio_id) || []).forEach((a) => {
      if (!out.has(a.animal_id)) return;
      const ps = F.passagens.get(a.animal_id).filter((p) => p.entrada.data <= D);
      const somar = (p, v) => {
        const x = linha(a.animal_id, p);
        if (f.natureza === 'CUSTEIO') { x.custeio += v; const cl = classeDe.get(f.conta_id); x[['SANITARIO', 'ALIMENTACAO', 'REPRODUCAO'].indexOf(cl) >= 0 ? cl : 'OUTROS'] += v; }
        else if (f.natureza === 'DESPESA_VENDA') x.despesas_venda += v;
        else x.receitas += v;
      };
      const v = a.valor_alocado || 0;
      const ancorada = ps.find((p) => p.entrada.ev === ancora || (p.saida && p.saida.ev === ancora));
      if (ancorada) { somar(ancorada, v); return; }
      const ref0 = r.data_base || r.periodo_fim || f.data_competencia;
      const naRef = () => { let x = null; ps.forEach((p) => { if (p.entrada.data <= ref0) x = p; }); return x || ps[0]; };
      const doDia = (lista, dia) => { for (let k2 = lista.length - 1; k2 >= 0; k2--) { const p = lista[k2]; if (p.entrada.data <= dia && (!(p.saida && p.saida.data <= D) || dia < p.saida.data)) return k2; } return -1; };
      const gravados = porDiasModelo(S, r) && r.periodo_inicio && r.periodo_fim ? trechosGravados(S, r, a.animal_id, a.base_valor) : null;
      if (gravados) {
        // Revisão da Fase 4, rodada 6 (achado 2): cada dia de cada trecho na passagem que o tem em D; o dia fora de toda passagem em D
        // (antes da primeira entrada, entre uma saída e a próxima entrada) é custeio não alocado de D, nunca da passagem encerrada.
        const dias = ps.map(() => 0);
        let sem = 0;
        gravados.forEach((t) => { diasDoTrechoModelo(ps, t, D).forEach(([k2, n]) => { if (k2 < 0) sem += n; else dias[k2] += n; }); });
        const rp = repartirComSemModelo(dias, sem, v);
        rp.partes.forEach((q, k2) => { if (dias[k2] > 0) somar(ps[k2], q); });
        contar('custos em D: rateio por dias pelos trechos gravados (modelo)');
        if (rp.sem) contar('custos em D: trecho sem passagem em D no não alocado (modelo)');
        if (dias.filter((x) => x > 0).length >= 2) contar('custos em D: rateio por dias repartido entre passagens (modelo)');
        return;
      } else if (!gravados && porDiasModelo(S, r) && r.periodo_inicio && r.periodo_fim) {
        // O rateio sem a composição (o antigo, ou com ela apagada: revisão da Fase 4, rodada 5, achado 9): os dias contados como em D,
        // cada estada na passagem em que começou; os dias que faltam fora de toda passagem em D ficam sem passagem (não alocado de D).
        const lg = partesLegadoModelo(S, r, a, ps, D);
        if (lg) {
          const rp = repartirComSemModelo(lg.dias, lg.sem, v);
          rp.partes.forEach((q, k2) => { if (q) somar(lg.cand[k2], q); });
          contar('custos em D: rateio por dias sem a composição pelos dias em D (modelo)');
          if (rp.sem) contar('custos em D: rateio sem a composição com dias fora de toda passagem no não alocado (modelo)');
          if (lg.dias.filter((x) => x > 0).length >= 2) contar('custos em D: rateio por dias repartido entre passagens (modelo)');
          return;
        }
      }
      const ref = r.data_base || r.periodo_fim || f.data_competencia;
      let achada = null;
      ps.forEach((p) => { if (p.entrada.data <= ref) achada = p; });
      // A passagem que se fechou em D no dia de referência de um dia só (a data-base, a competência) ou antes dele: a alocação não vai
      // para ela (revisão da Fase 4, rodada 4, achado 1); é não alocado de D.
      if (achada && !(porDiasModelo(S, r) && !r.data_base) && achada.saida && achada.saida.data <= D && achada.saida.data < ref) { contar('custos em D: alocação de um dia fora da passagem encerrada (modelo)'); return; }
      somar(achada || ps[0], v);
    });
  });
  return out;
}
function oraculoCustosNaData(sis, S, k) {
  if (!S.marco || S.marco > HOJE) return [];
  const D = dataDoCustoPassado(sis, S, k);
  if (!D) return [];
  const out = [];
  const ruim = (cod, msg) => { if (out.length < 3) out.push(falha('CUSTOS_D:' + cod, 'em ' + D + ': ' + msg)); };
  const rl = sis.api('financeiro.custosAnimal', { data: D });
  const de = somaDias(D, -90);
  const rp = sis.api('financeiro.custosAnimal', { visao: 'PASTOS', de, data: D });
  if (!rl.ok) return [falha('CUSTOS_D:RECUSA', 'o custo por animal em ' + D + ' foi recusado: ' + rl.error.code + ' ' + rl.error.message)];
  if (!rp.ok) return [falha('CUSTOS_D:RECUSA_PASTOS', 'o custo por pasto até ' + D + ' foi recusado: ' + rp.error.code + ' ' + rp.error.message)];
  contar('custos em D: conferidos');
  const modelo = modeloCustosAte(S, D);
  const linhasPor = new Map();
  S.t.EVENTO_ANIMAIS.forEach((l) => { if (S.vig.get(l.event_id)) (linhasPor.get(l.animal_id) || linhasPor.set(l.animal_id, []).get(l.animal_id)).push({ l, e: S.ev.get(l.event_id) }); });
  const entradaUnica = (id) => {
    const ls = linhasPor.get(id) || [];
    if (ls.some((x) => x.e.pre_marco_zero)) return null;
    const ent = ls.filter((x) => x.l.efeito_inventario === 1);
    const sai = ls.filter((x) => x.l.efeito_inventario === -1);
    if (ent.length !== 1 || sai.length > 1) return null;
    return { ent: ent[0].e.event_date, sai: sai.length ? sai[0].e.event_date : null };
  };
  // A lista de D traz a passagem aberta em D e a que se fechou desde o início do ano de D (o padrão de `de`; não antes do marco).
  const deLista = D.slice(0, 4) + '-01-01' < S.marco ? S.marco : D.slice(0, 4) + '-01-01';
  const listados = new Map();
  rl.data.itens.forEach((x) => { (listados.get(x.animal_id) || listados.set(x.animal_id, []).get(x.animal_id)).push(x); });
  let conferidos = 0;
  modelo.forEach((m, id) => {
    const p = entradaUnica(id);
    if (!p || p.ent > D || !existe(S, id) || (p.sai && p.sai <= D && p.sai < deLista)) return;
    const itens = listados.get(id) || [];
    if (itens.length !== 1) { ruim('FALTA_NA_LISTA', (S.animais.get(id) || {}).codigo_interno + ' (entrada em ' + p.ent + (p.sai ? ', saída em ' + p.sai : '') + ', ' + m.n + ' alocação(ões) até D) aparece ' + itens.length + ' vez(es) no custo por animal'); return; }
    const x = itens[0];
    const srv = [x.custeio, x.receitas, x.despesas_venda, x.sanitario, x.alimentacao, x.reproducao, x.outros, x.aquisicao === null ? 0 : x.aquisicao];
    const mod = [m.CUSTEIO, m.RECEITA, m.DESPESA_VENDA, m.SANITARIO, m.ALIMENTACAO, m.REPRODUCAO, m.OUTROS, m.AQUISICAO_ANIMAIS];
    if (JSON.stringify(srv) !== JSON.stringify(mod)) ruim('MODELO', x.codigo_interno + ': servidor ' + JSON.stringify(srv) + ', modelo das linhas cruas ' + JSON.stringify(mod));
    else conferidos++;
  });
  if (conferidos) contar('custos em D: animal conferido com o modelo', conferidos);
  // Quem saiu e voltou: cada passagem listada contra o modelo por passagem (o rateio por dias repartido pelos dias de cada uma).
  let porPassagem = 0;
  custoPorPassagemModelo(S, D).forEach((ms, id) => {
    if (!existe(S, id)) return;
    (listados.get(id) || []).forEach((x) => {
      const m = ms.find((y) => y.entrada === x.entrada.data);
      if (!m) { ruim('PASSAGEM_FORA_DO_MODELO', x.codigo_interno + ': a passagem de ' + x.entrada.data + ' não está no modelo'); return; }
      const srv = [x.custeio, x.receitas, x.despesas_venda, x.sanitario, x.alimentacao, x.reproducao, x.outros];
      const mod = [m.custeio, m.receitas, m.despesas_venda, m.SANITARIO, m.ALIMENTACAO, m.REPRODUCAO, m.OUTROS];
      if (JSON.stringify(srv) !== JSON.stringify(mod)) ruim('MODELO_PASSAGEM', x.codigo_interno + ' (passagem de ' + x.entrada.data + '): servidor ' + JSON.stringify(srv) + ', modelo por passagem ' + JSON.stringify(mod));
      else porPassagem++;
    });
  });
  if (porPassagem) contar('custos em D: passagem de quem saiu e voltou conferida com o modelo', porPassagem);
  const nPastos = conferirPastosPeloModelo(S, rp.data, de, D, ruim, '');
  if (nPastos) contar('custos em D: pasto conferido com o modelo', nPastos);
  return out;
}

// --- o número numa data passada não muda quando se mexe em cadastro (a regra de tempo pelo lado do cadastro) ---
const GRUPOS_NUMERICOS = new Set(['conc', 'lanc', 'fluxo', 'tit', 'res', 'custo', 'custoA', 'custoP', 'pat']);
const CHAVES_DE_ID = ['animal_id', 'pasture_id', 'category_id', 'conta_id', 'financial_id', 'parcela_id', 'event_id', 'rateio_id', 'mes', 'semana', 'chave', 'posse', 'natureza', 'linha', 'data', 'inicio'];
/**
 * Só os números de uma resposta: os textos (nomes, rótulos, mensagens) e as marcas saem; as listas de registros viram mapas pela
 * chave do registro (o nome muda a ordem, não o número); `fora(chave)` tira o que o desenho manda ler do cadastro de hoje.
 */
function soNumeros(v, fora) {
  if (typeof v === 'number') return v;
  if (v === null || v === undefined) return null;
  if (Array.isArray(v)) {
    const objs = v.length && v.every((x) => x && typeof x === 'object' && !Array.isArray(x));
    const chave = objs ? CHAVES_DE_ID.find((c) => v.every((x) => typeof x[c] === 'string' || typeof x[c] === 'number')) : null;
    if (chave && new Set(v.map((x) => String(x[chave]))).size === v.length) { const o = {}; v.forEach((x) => { o['#' + x[chave]] = soNumeros(x, fora); }); return o; }
    const itens = v.map((x) => soNumeros(x, fora)).filter((x) => x !== undefined);
    return objs ? itens.sort((a, b) => cmp(JSON.stringify(a), JSON.stringify(b))) : itens;
  }
  if (typeof v === 'object') {
    const o = {};
    Object.keys(v).sort().forEach((c) => { if (fora && fora(c, v[c])) return; const x = soNumeros(v[c], fora); if (x !== undefined && !(typeof v[c] === 'string' || typeof v[c] === 'boolean')) o[c] = x; });
    return o;
  }
  return undefined;
}
/** Vazio de número (o pasto novo sem custo, a conta nova sem lançamento): só zeros, nulos e vazios. */
const semNumero = (v) => v === null || v === undefined || v === 0 || (typeof v === 'object' && Object.keys(v).every((c) => semNumero(v[c])));
function diferencaNumerica(a, b, caminho) {
  if (JSON.stringify(a) === JSON.stringify(b)) return null;
  if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) {
    const ks = Array.from(new Set(Object.keys(a).concat(Object.keys(b))));
    for (const key of ks) {
      if (!(key in a) && semNumero(b[key])) continue;
      if (!(key in b) && semNumero(a[key])) continue;
      const d = diferencaNumerica(a[key], b[key], caminho + '.' + key);
      if (d) return d;
    }
    return null;
  }
  return { caminho, antes: a, depois: b };
}
/** O que o comando de cadastro pode mudar por desenho, por grupo (CONTRATOS, seções 58.6 e 60). */
function foraPorDesenho(cmd, grupo) {
  const v = ((cmd.dados || {}).valores) || {};
  const config = cmd.rota === 'config.salvar';
  if (grupo === 'pat' && (config || ['categoria.salvar', 'preco.salvar'].indexOf(cmd.rota) >= 0)) return null;
  if (grupo === 'fluxo' && config && (Object.prototype.hasOwnProperty.call(v, 'caixa_saldo_inicial') || Object.prototype.hasOwnProperty.call(v, 'caixa_saldo_inicial_data'))) return null;
  // O pasto novo, desativado ou reativado entra ou sai da lista dos pastos (os ativos e os com custo ou animal no período): a
  // contagem dos pastos listados é do cadastro de hoje; o custo e os animais-dia de cada um, não. A conta do R$/ha lê a área do
  // cadastro de hoje (PASTOS não guarda a área por vigência): a área, o R$/ha, os pastos sem área e o custo dos com área (Fase 5,
  // relatório 15; CONTRATOS, seção 75).
  return (c, x) => (cmd.rota === 'pasto.salvar' && (/^(por_posse|custo_ha|area_hectares|area|sem_area|custo_com_area)$/.test(c) || (c === 'pastos' && typeof x === 'number'))) || (cmd.rota === 'categoria.salvar' && /categoria/.test(c)) || (config && /categoria/.test(c));
}
/** A bateria numérica em D (os grupos do financeiro da viagem no tempo), antes do comando de cadastro. */
function bateriaNumerica(sis, S, k) {
  const marco = S.marco;
  if (!marco || marco > HOJE) return null;
  const D = sis.tempo && sis.tempo.D >= marco ? sis.tempo.D : (dataDoCustoPassado(sis, S, k) || HOJE);
  const vivos = Array.from(S.animais.values()).filter((a) => a.situacao_cadastral !== 'EXTERNO').sort((a, b) => cmp(a.codigo_interno || '', b.codigo_interno || ''));
  const T = { D, animais: vivos.map((a) => a.animal_id), amostra: vivos.slice(0, 4).map((a) => a.animal_id), pastos: S.t.PASTOS.map((p) => p.pasture_id).sort(), estacoes: [], categoria: null, fichas: {} };
  return { T, bat: bateriaTempo(sis, T, { grupos: GRUPOS_NUMERICOS }) };
}
function compararNumerica(sis, cmd, antes) {
  const depois = bateriaTempo(sis, antes.T, { grupos: GRUPOS_NUMERICOS });
  const m = new Map(depois.map((u) => [u.chave, u]));
  const out = [];
  let n = 0;
  antes.bat.forEach((u) => {
    const fora = foraPorDesenho(cmd, u.grupo);
    if (fora === null) return;
    const x = m.get(u.chave);
    const d = diferencaNumerica(soNumeros(u.valor, fora), soNumeros(x ? x.valor : null, fora), u.chave);
    n++;
    if (d && out.length < 2) out.push(falha('TEMPO:CADASTRO_NUMERO:' + u.grupo, cmd.rota + ' (' + (cmd.rotulo || '') + ') só mexe em cadastro e mudou um número em ' + antes.T.D + ': ' + d.caminho + ' ' + curto(d.antes) + ' → ' + curto(d.depois)));
  });
  contar('tempo do cadastro: números em D conferidos', n);
  if (n) contar('tempo do cadastro: números em D iguais depois de ' + cmd.rota);
  return out;
}

// ------------------------------------------------------------------ Fuzz das Fases 1 a 4, passada 3 ----
/**
 * Fuzz das Fases 1 a 4, passada 3 (CONTRATOS, seção 63): as interações que as passadas 1 e 2 não montavam — a baixa em lote com
 * itens mistos (em parte, com juros e desconto por item, a forma de cada um, o encontro de contas dentro do lote; e o lote que não
 * passa inteiro: a retida no meio, a mesma parcela duas vezes, o recebimento com retenção em parte), o rateio (novo, re-rateio,
 * estorno, correção) de lançamento do período fechado, a divisão da parcela no dia fechado (o fechamento até hoje), o registro que
 * criou um animal com custo de rateio de outro lançamento (o estorno e o desfazer da importação; o re-rateio sem ele e o estorno do
 * rateio antigo que o segura), a entrada lançada depois (o nascimento, a compra) dentro da base de um rateio do rebanho ou do
 * pasto, a saída do animal com o valor de abertura e o valor de abertura aplicado ou desfeito depois dela, e o arrendamento rateado
 * mexido (rateado de outro jeito, recusado; o estorno do rateio e o rateio pelos padrões, às vezes com o pasto sem gado; a posse
 * revista com ele rateado).
 */
const INTERACOES_F4_P3 = [['loteMisto', 1.4], ['rateioNoFechado', 1.3], ['divisaoNoDiaFechado', 0.5], ['criadorDoRateado', 1.8], ['entradaSobRateio', 1.4], ['aberturaComSaida', 0.9], ['arrendamentoMexido', 1],
  // A observação do dono (regra de tempo 3): o pagamento lançado depois com data anterior ao saldo de caixa informado.
  ['pagamentoAntesDoSaldo', 1]];
const QUAIS_P3 = new Set(INTERACOES_F4_P3.map((x) => x[0]));
const maiorData = (a, b) => (a > b ? a : b);
const menorData = (a, b) => (a < b ? a : b);
const ARREND = (S, f) => (S.t.PLANO_CONTAS.find((c) => c.conta_id === f.conta_id) || {}).codigo === 'ARRENDAMENTO_PASTO';
/**
 * As alocações de todo rateio da cadeia de um lançamento que vale, de evento vigente (o de hoje e os substituídos, que valem nas
 * datas de antes do re-rateio e voltam a valer se ele sair: 03b, 12.1), pelas linhas cruas: [{a, r, e, f}].
 */
function alocacoesQueValem(S) {
  const fins = new Map(S.t.FINANCEIRO.filter((f) => S.vig.get(f.event_id)).map((f) => [f.financial_id, f]));
  const rats = new Map();
  S.t.RATEIOS.forEach((r) => { const e = S.ev.get(r.event_id); if (e && S.vig.get(e.event_id) && fins.has(r.financial_id)) rats.set(r.rateio_id, { r, e, f: fins.get(r.financial_id) }); });
  return S.t.ALOCACOES_FINANCEIRAS.filter((a) => rats.has(a.rateio_id)).map((a) => Object.assign({ a }, rats.get(a.rateio_id)));
}
/** O registro que criou o animal quando ele tem uma entrada só (o estorno dele anula o animal), ou null. */
function criadorUnico(S, id) {
  const ent = S.linhasDe(id).filter((l) => l.efeito === 1);
  if (ent.length !== 1 || !S.vig.get(ent[0].ev)) return null;
  // O registro anterior ao marco zero que criou o animal (o nascimento histórico, de efeito 0) o mantém: a entrada depois dele é a
  // chegada de um animal que já existia, e o estorno dela não o anula (revisão da Fase 4, rodada 3: falso positivo da semente
  // 13100039 da leva, RECUSA_ESPERADA:ACEITO — o oráculo só olhava as linhas desde o marco zero).
  if ((S.porAnimal.get(id) || []).some((l) => l.pre && l.ev !== ent[0].ev && CRIADORES.indexOf(l.tipo) >= 0)) return null;
  return S.ev.get(ent[0].ev);
}
const CRIADORES = ['COMPRA', 'NASCIMENTO', 'ENTRADA_INICIAL', 'OUTRA_ENTRADA'];
/** O recebimento da venda `x` tem uma dedução retida em aberto que vence nele (o encontro de contas). */
function temRetidaNo(todas, x) {
  return x.f.natureza === 'RECEITA_VENDA_ANIMAIS' && todas.some((w) => w.f.event_id === x.f.event_id && w.f.retida_pelo_comprador === true && w.p.status === 'ABERTA' && w.p.data_vencimento === x.p.data_vencimento);
}
const temPrecoNoMarco = (S) => (S.t.TABELA_PRECOS || []).some((p) => p.escopo !== 'ANIMAL' && p.vigencia_inicio <= S.marco && (!p.vigencia_fim || p.vigencia_fim >= S.marco));
/**
 * Revisão da Fase 4, rodada 3: (a) a correção do avulso com parcela paga que troca a conta por uma do outro lado (despesa × receita):
 * recusada (TIPO_DA_PARCELA_PAGA) — o oráculo do caixa do evento confere que nenhuma correção aceita muda o caixa realizado dele;
 * (b) o rateio da cadeia que já foi substituído, corrigido para o dia do re-rateio de depois ou para depois (RATEIO_SUBSTITUIDO); (c) o
 * arrendamento rateado pelos dias de um período que passa do aluguel (ARRENDAMENTO_FORA_DO_PERIODO).
 */
function interacaoRodada3(sis, S, r4) {
  const corrigir = (e, spec, rotulo, extra) => Object.assign({ rota: 'evento.corrigir', dados: Object.assign(montarDados(sis, spec), { event_id: e.event_id, justificativa: 'Conferido de novo' }), spec, rotulo: 'revisão 3: ' + rotulo }, extra || {});
  const y = r4();
  if (y < 0.4) {
    const pagos = parcelasQueValem(S).filter((x) => x.p.status === 'LIQUIDADA' && (S.ev.get(x.f.event_id) || {}).event_type === 'LANCAMENTO_FINANCEIRO' && !ARREND(S, x.f) && !x.f.pasture_id);
    const x = sorteio(r4, pagos);
    if (!x) return null;
    const e = S.ev.get(x.f.event_id);
    const spec = specDoEvento(sis, S, r4, e);
    if (!spec) return null;
    const outras = S.t.PLANO_CONTAS.filter((c) => c.ativo !== false && c.tipo !== x.f.tipo && c.codigo !== 'ARRENDAMENTO_PASTO' && (spec.ini ? c.natureza === 'CUSTEIO' || c.natureza === 'OUTRA_RECEITA' : NATUREZAS_AVULSO.indexOf(c.natureza) >= 0));
    const c = sorteio(r4, outras);
    if (!c) return null;
    spec.conta = c.conta_id;
    // A correção leva a baixa do original (o transporte), sem o "Já pago em" (PAGAMENTO_NA_CORRECAO).
    (spec.parcelas || []).forEach((q) => { delete q.pago; });
    // Com o lançamento no período fechado e a política BLOQUEIA, a recusa é a do fechado (antes do conflito).
    return corrigir(e, spec, 'a conta do avulso pago trocada de lado', { recusaEsperada: ['TIPO_DA_PARCELA_PAGA', 'PERIODO_BLOQUEADO'] });
  }
  if (y < 0.7) {
    // Os rateios (eventos RATEIO) de cada lançamento, na ordem da cadeia; o que já foi substituído por um de depois.
    const porFin = new Map();
    S.t.RATEIOS.forEach((r) => { const e = S.ev.get(r.event_id); if (e && e.event_type === 'RATEIO' && S.vig.get(e.event_id)) (porFin.get(r.financial_id) || porFin.set(r.financial_id, []).get(r.financial_id)).push({ r, e, o: [S.raiz(e), e.event_seq] }); });
    const alvos = [];
    porFin.forEach((l) => {
      l.sort((a, b) => a.o[0] - b.o[0] || a.o[1] - b.o[1]);
      l.forEach((x, i) => { const depois = l.slice(i + 1).map((z) => z.e.event_date).sort()[0]; if (depois && depois <= HOJE) alvos.push({ e: x.e, depois }); });
    });
    const a = sorteio(r4, alvos);
    if (!a) return null;
    const spec = specDoEvento(sis, S, r4, a.e);
    if (!spec) return null;
    spec.data = entreDatas(r4, a.depois, HOJE);
    if (spec.data === a.e.event_date) return null;
    return corrigir(a.e, spec, 'o rateio substituído corrigido para depois do re-rateio', { recusaEsperada: ['RATEIO_SUBSTITUIDO', 'PERIODO_BLOQUEADO'] });
  }
  const f = sorteio(r4, rateaveis(S).filter((x) => ARREND(S, x) && x.pasture_id && x.competencia_inicio && x.competencia_fim));
  if (!f) return null;
  const antes = r4() < 0.5;
  const ini = antes ? somaDias(f.competencia_inicio, -1 - Math.floor(r4() * 20)) : f.competencia_inicio;
  const fim = antes ? f.competencia_fim : somaDias(f.competencia_fim, 1 + Math.floor(r4() * 20));
  const spec = { tipo: 'RATEIO', data: HOJE, fin: f.financial_id, ini, fim, just: 'Os dias de outro período' };
  return { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'revisão 3: o arrendamento rateado fora do período do aluguel', recusaEsperada: ['ARRENDAMENTO_FORA_DO_PERIODO'] };
}
/**
 * Revisão da Fase 4, rodada 3 (achado 4; regra de tempo (b)(2)): a correção aceita não muda o caixa realizado do registro — cada
 * pagamento do original (o dia e o valor pago, com o lado: entrada ou saída) é o mesmo no substituto.
 */
function oraculoCaixaDoEvento(cmd, r, A, S) {
  if (!r || !r.ok || cmd.rota !== 'evento.corrigir' || (r.meta && (r.meta.duplicado || r.meta.semAlteracao)) || !r.data || !r.data.event_id) return [];
  const caixa = (X, eid) => {
    const m = new Map();
    X.t.FINANCEIRO.filter((f) => f.event_id === eid).forEach((f) => X.t.PARCELAS.forEach((p) => {
      if (p.financial_id !== f.financial_id || p.status !== 'LIQUIDADA') return;
      m.set(p.data_pagamento, (m.get(p.data_pagamento) || 0) + (f.tipo === 'RECEITA' ? 1 : -1) * (p.valor_pago || 0));
    }));
    return JSON.stringify(Array.from(m.entries()).filter((x) => x[1] !== 0).sort());
  };
  const a = caixa(A, cmd.dados.event_id);
  const b = caixa(S, r.data.event_id);
  if (a !== b) return [falha('CORRECAO:CAIXA_DO_EVENTO', 'a correção aceita mudou o caixa realizado do registro: ' + a + ' → ' + b)];
  if (a !== '[]') contar('correção: caixa realizado do registro igual depois da correção');
  return [];
}
/**
 * Revisão da Fase 4, rodada 3 (achados 4, 13 e 15): as interações da rodada num gerador à parte (`r6`, perto de 1 em 14 passos; as
 * sequências das sementes fixas não mudam com elas): a interação, ou o preparo dela (o avulso já pago, o arrendamento).
 */
function escolherRodada3(sis, S, r6, cmd) {
  if (!S.marco || S.marco > HOJE || r6() > 0.07) return;
  if (cmd.chaveFixa || cmd.reenvio || cmd.outraChave || cmd.chaveDe !== undefined || cmd.estornoImediato || cmd.correcaoIdentica || cmd.correcaoTardia || cmd.desfazerImediato || cmd.previaAbertura || /^(importacao|operacao)\./.test(cmd.rota) || /^(fase 4|revisão 2)/.test(cmd.rotulo || '') || cmd.rotulo === 'saldo inicial do caixa') return;
  let novo = interacaoRodada3(sis, S, r6);
  if (novo) contar('revisão 3: interação montada');
  else {
    novo = r6() < 0.5 ? interacaoF4(sis, S, r6, 'avulsoParcelado') : preparoF4(sis, S, r6, 'arrendamento');
    contar('revisão 3: ' + (novo ? 'preparo' : 'sem como montar'));
  }
  if (!novo) return;
  ['spec', 'simular', 'dvVelha', 'dvAtual', 'semJustAviso', 'relogio', 'recusaEsperada', 'propriedadeTrocada'].forEach((k) => { delete cmd[k]; });
  Object.assign(cmd, { avisos: AVISOS, aceitar: true, simular: false }, novo);
}
/**
 * Fuzz das Fases 1 a 5, passada 3 (CONTRATOS, seção 82.2; gerador à parte `r8`, perto de 1 em 8 passos, só nas sementes com
 * `ganhoMedido`): o GMD medido (a primeira pesagem de balança de 5 a 12 animais, do mesmo pasto quando ele tem 5, e, depois, a segunda
 * pesagem dos animais de uma das pesagens de balança com mais animais, 30 a 120 dias adiante, na mesma permanência, com um ganho
 * plausível), a estação cheia (a estação de monta, a exposição de 5 a 8 fêmeas adultas nela, de preferência na estação com mais
 * expostas, e o diagnóstico de todas as expostas ainda sem diagnóstico) e a aplicação que mudou (a vacinação de até 6 animais de um pasto numa data passada e, depois, a transferência deles
 * para outro pasto ou a reclassificação de um deles, numa data depois da aplicação). Os modelos do GMD por categoria (relatório 9),
 * por pasto (relatório 10), do G5 e da reprodução (relatório 12) passam a conferir números, não só a célula vazia, e o oráculo
 * dirigido (`oraculoDirigidoF5`) ganha os registros sanitários de animais que mudaram de pasto ou de categoria depois da aplicação.
 */
function escolherPassada3F5(sis, S, r8, cmd, k) {
  if (!S.marco || S.marco > HOJE || r8() > 0.3) return;
  if (cmd.chaveFixa || cmd.reenvio || cmd.outraChave || cmd.chaveDe !== undefined || cmd.estornoImediato || cmd.correcaoIdentica || cmd.correcaoTardia || cmd.desfazerImediato || cmd.previaAbertura || /^(importacao|operacao)\./.test(cmd.rota) || cmd.rotulo === 'saldo inicial do caixa') return;
  // Os comandos dirigidos da Fase 4 e das revisões ficam com metade das vezes (eles são a maior parte dos passos destas sementes).
  if (/^(fase 4|revisão)/.test(cmd.rotulo || '') && r8() < 0.5) return;
  const qual = sis.p3Pendente && r8() < 0.7 ? sis.p3Pendente : pesado(r8, [['ganhoMedido', 3], ['estacaoCheia', 2], ['sanitarioMudou', 2]]);
  let novo = interacaoP3F5(sis, S, r8, qual);
  if (novo) { contar('passada 3 (fase 5): ' + qual); sis.p3Pendente = null; } else {
    novo = preparoP3F5(sis, S, r8, qual, k);
    contar('passada 3 (fase 5): ' + qual + (novo ? ' (preparo)' : ' (sem como montar)'));
    sis.p3Pendente = novo ? qual : null;
  }
  if (!novo) return;
  ['spec', 'simular', 'dvVelha', 'dvAtual', 'semJustAviso', 'relogio', 'recusaEsperada', 'propriedadeTrocada'].forEach((x) => { delete cmd[x]; });
  Object.assign(cmd, { avisos: AVISOS, aceitar: true, simular: false }, novo);
}
function interacaoP3F5(sis, S, r8, qual) {
  const marco = S.marco;
  const registrar = (spec, rotulo) => ({ rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'passada 3 (fase 5): ' + rotulo });
  if (qual === 'ganhoMedido') {
    const porEvento = new Map();
    (S.t.PESAGENS || []).forEach((p) => {
      if (!S.vig.get(p.event_id) || p.metodo !== 'BALANCA' || typeof p.peso_kg !== 'number' || !(p.data_pesagem >= marco && p.data_pesagem < HOJE)) return;
      (porEvento.get(p.event_id) || porEvento.set(p.event_id, []).get(p.event_id)).push(p);
    });
    // Uma das pesagens com mais animais (ao menos 3: a primeira do preparo, quase sempre), de pelo menos 28 dias atrás: a segunda
    // pesagem dá o intervalo que conta a vários animais de uma vez (o n mínimo dos grupos). Sem ela, o preparo.
    const evs = Array.from(porEvento.entries()).filter(([, ps]) => ps.length >= 3 && ps[0].data_pesagem <= somaDias(HOJE, -28)).sort((a, b) => b[1].length - a[1].length || cmp(a[0], b[0]));
    const eid = evs.length ? sorteio(r8, evs.filter((x) => x[1].length * 2 >= evs[0][1].length).map((x) => x[0])) : null;
    // Uma vez em quatro, outra primeira pesagem (o preparo), para o GMD de mais animais e de mais pastos.
    if (!eid || r8() < 0.25) return null;
    const ps = porEvento.get(eid);
    const d0 = ps[0].data_pesagem;
    const D = menorData(HOJE, somaDias(d0, sorteio(r8, [30, 45, 61, 90, 120])));
    if (D <= d0) return null;
    const naMesma = (id) => permanenciasModelo(S, id).some((x) => x.ini <= d0 && (x.fim === null || x.fim > D));
    const ids = Array.from(new Set(ps.map((p) => p.animal_id))).filter((id) => existe(S, id) && presenca(S, id, D).dia && naMesma(id)).sort();
    if (!ids.length) return null;
    const gmd = sorteio(r8, [0.25, 0.5, 0.8, 1.1]);
    const itens = ids.map((id) => {
      const ult = (S.t.PESAGENS || []).filter((p) => p.animal_id === id && S.vig.get(p.event_id) && typeof p.peso_kg === 'number' && p.data_pesagem <= D).sort((a, b) => cmp(a.data_pesagem, b.data_pesagem)).pop();
      const base = ult && ult.peso_kg > 30 && ult.peso_kg < 1200 ? ult.peso_kg : 300;
      return { id, peso: Math.max(1, Math.round((base + gmd * diasEntre(ult ? ult.data_pesagem : d0, D) + (r8() - 0.5) * 4) * 10) / 10) };
    });
    return registrar({ tipo: 'PESAGEM', data: D, momento: 'ROTINA', metodo: 'BALANCA', jejum: false, itens, lote: null }, 'a segunda pesagem de balança (o GMD medido)');
  }
  if (qual === 'estacaoCheia') {
    const todos = vigentesDe(S, 'REPRODUCAO');
    const nExp = (e) => new Set(todos.filter((r) => r.estacao_id === e.estacao_id && EXPOEM_MODELO.indexOf(r.tipo_evento) >= 0).map((r) => r.animal_id)).size;
    // De preferência a estação com mais expostas (a que chega ao n mínimo dos índices), senão uma qualquer.
    const ests = (S.t.ESTACOES_MONTA || []).filter((e) => e.data_inicio >= marco && e.data_inicio <= HOJE).sort((a, b) => nExp(b) - nExp(a) || cmp(String(a.estacao_id), String(b.estacao_id)));
    const est = ests.length && r8() < 0.7 ? ests[0] : sorteio(r8, ests);
    if (!est) return null;
    const regs = todos.filter((r) => r.estacao_id === est.estacao_id);
    const expostas = Array.from(new Set(regs.filter((r) => EXPOEM_MODELO.indexOf(r.tipo_evento) >= 0).map((r) => r.animal_id))).sort();
    const comDg = new Set(regs.filter((r) => r.tipo_evento === 'DIAGNOSTICO_GESTACAO').map((r) => r.animal_id));
    const fim = est.data_fim && est.data_fim >= est.data_inicio ? est.data_fim : est.data_inicio;
    const ids = [];
    const De = ateHoje(somaDias(est.data_inicio, Math.floor(r8() * (diasEntre(est.data_inicio, fim) + 1))));
    if (expostas.length < 5 || r8() < 0.3) {
      // As fêmeas em idade reprodutiva no dia (sem o aviso IDADE_REPRODUTIVA, que a exposição dirigida não quer provocar).
      const adulta = (id) => { const n = (S.animais.get(id) || {}).data_nascimento; return vazioF5(n) || somaMesesModelo(n, numeroModelo(sis, S, 'idade_min_reprodutiva_meses', 24)) <= De; };
      // De 5 a 8 delas, quando há; sem nenhuma, o diagnóstico das expostas que ainda não têm (abaixo), em vez de outra estação.
      const cands = MOVEIS(S).filter((id) => fem(S, id) && existe(S, id) && presenca(S, id, De).dia && expostas.indexOf(id) < 0 && adulta(id));
      for (let n = Math.min(cands.length, 5 + Math.floor(r8() * 4)); ids.length < n;) ids.push(cands.splice(Math.floor(r8() * cands.length), 1)[0]);
      if (!ids.length && expostas.every((id) => comDg.has(id))) return null;
    }
    if (ids.length) {
      const s = { tipo: 'REPRODUCAO', sub: 'EXPOSICAO', data: De, itens: ids.map((x) => ({ id: x })), estacao: est.estacao_id, custo: null };
      preencherReproducao(S, r8, s);
      // Sem touro nem fim próprio (o fim da estação): as recusas do touro e da data já têm o gerador delas (REPRODUCAO).
      s.touros = [];
      s.fim = null;
      return registrar(s, 'a estação cheia (a exposição)');
    }
    const D = ateHoje(somaDias(fim, sorteio(r8, [30, 45, 60])));
    const alvo = expostas.filter((id) => !comDg.has(id) && existe(S, id) && presenca(S, id, D).dia);
    if (!alvo.length) return null;
    const s = { tipo: 'REPRODUCAO', sub: 'DIAGNOSTICO_GESTACAO', data: D, itens: alvo.slice(0, 10).map((x) => ({ id: x })), estacao: est.estacao_id, custo: null };
    preencherReproducao(S, r8, s);
    s.itens.forEach((x) => { if (x.resultado === null || x.resultado === 'INCONCLUSIVO') x.resultado = r8() < 0.6 ? 'POSITIVO' : 'NEGATIVO'; x.idade = null; x.prevista = null; });
    return registrar(s, 'a estação cheia (o diagnóstico das expostas)');
  }
  if (qual === 'sanitarioMudou') {
    // Uma aplicação que vale, de animal que segue hoje no pasto e na categoria do dia dela; depois dela, a transferência dos animais
    // da aplicação que estão no mesmo pasto para outro, ou a reclassificação de um deles para outra categoria do mesmo sexo.
    const cat = (id, d) => { const c = categoriaModelo(S, id, d); return c ? c.category_id : null; };
    const regs = vigentesDe(S, 'SANIDADE').filter((r) => r.data_aplicacao >= marco && r.data_aplicacao < HOJE && existe(S, r.animal_id) && presenca(S, r.animal_id, HOJE).fim
      && presenca(S, r.animal_id, HOJE).pasto === lugarNoDiaModelo(S, r.animal_id, r.data_aplicacao, true).pasto && cat(r.animal_id, HOJE) === cat(r.animal_id, r.data_aplicacao));
    const r = sorteio(r8, regs.sort((a, b) => cmp(String(a.health_id), String(b.health_id))));
    if (!r) return null;
    const D = ateHoje(somaDias(r.data_aplicacao, 1 + Math.floor(r8() * Math.max(1, diasEntre(r.data_aplicacao, HOJE)))));
    if (D <= r.data_aplicacao || !presenca(S, r.animal_id, D).fim) return null;
    if (r8() < 0.6) {
      const origem = presenca(S, r.animal_id, D).pasto;
      const outros = PASTOS_DE(S).filter((p) => p !== origem);
      if (!origem || !outros.length) return null;
      const doEvento = regs.filter((x) => x.event_id === r.event_id).map((x) => x.animal_id).filter((id) => presenca(S, id, D).fim && presenca(S, id, D).pasto === origem);
      const ids = alguns(r8, Array.from(new Set([r.animal_id].concat(doEvento))).sort(), 4);
      return registrar({ tipo: 'TRANSFERENCIA', data: D, origem, destino: sorteio(r8, outros), ids }, 'a aplicação que mudou (a transferência depois dela)');
    }
    const sexo = (S.animais.get(r.animal_id) || {}).sexo;
    const atual = cat(r.animal_id, D);
    const cats = CATEGORIAS_DE(S).filter((x) => (x.sexo === sexo || x.sexo === 'AMBOS') && x.id !== atual);
    if (!cats.length) return null;
    return registrar({ tipo: 'RECLASSIFICACAO', data: D, id: r.animal_id, cat: sorteio(r8, cats).id }, 'a aplicação que mudou (a reclassificação depois dela)');
  }
  return null;
}
function preparoP3F5(sis, S, r8, qual, k) {
  const marco = S.marco;
  const naFaixa = (d) => (d < marco ? marco : ateHoje(d));
  if (qual === 'ganhoMedido') {
    const D = naFaixa(somaDias(HOJE, -sorteio(r8, [45, 75, 120, 200])));
    const pres = MOVEIS(S).filter((id) => existe(S, id) && presenca(S, id, D).dia);
    if (!pres.length) return null;
    const pasto = presenca(S, sorteio(r8, pres), D).pasto;
    const doPasto = pres.filter((id) => presenca(S, id, D).pasto === pasto);
    // De 5 a 12 animais (o n mínimo dos grupos), do mesmo pasto quando ele tem 5.
    const base = (doPasto.length >= 5 ? doPasto : pres).slice();
    const ids = [];
    for (let n = Math.min(base.length, 5 + Math.floor(r8() * 8)); ids.length < n;) ids.push(base.splice(Math.floor(r8() * base.length), 1)[0]);
    // O peso plausível de cada um (as recusas do peso já têm o gerador delas, PESAGEM).
    const itens = itensPesagem(S, r8, ids, D).map((x) => ({ id: x.id, peso: typeof x.peso === 'number' && x.peso > 30 && x.peso < 1200 ? Math.round(x.peso * 10) / 10 : 300 }));
    const spec = { tipo: 'PESAGEM', data: D, momento: 'ROTINA', metodo: 'BALANCA', jejum: false, itens, lote: null };
    return { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'passada 3 (fase 5): preparo, a primeira pesagem de balança' };
  }
  if (qual === 'estacaoCheia') {
    const ini = naFaixa(somaDias(HOJE, -sorteio(r8, [120, 200, 300])));
    return { rota: 'estacao.salvar', dados: { campos: { nome: 'Estação C' + k, data_inicio: ini, data_fim: somaDias(ini, sorteio(r8, [60, 90])), tipo: sorteio(r8, ['MONTA_NATURAL', 'IA', 'MISTA']) } }, rotulo: 'passada 3 (fase 5): preparo, a estação de monta' };
  }
  if (qual === 'sanitarioMudou') {
    const D = naFaixa(somaDias(HOJE, -sorteio(r8, [40, 90, 150, 220])));
    const pres = MOVEIS(S).filter((id) => existe(S, id) && presenca(S, id, D).fim);
    if (!pres.length) return null;
    const pasto = presenca(S, sorteio(r8, pres), D).pasto;
    const ids = alguns(r8, pres.filter((id) => presenca(S, id, D).pasto === pasto), 6);
    // A vacinação simples (o nome do produto, a dose por cabeça): as recusas da aplicação já têm o gerador delas (SANIDADE).
    const spec = { tipo: 'SANIDADE', sub: 'VACINACAO', data: D, itens: ids.map((id) => ({ id, dose: null, resultado: null })), protocolo: null, carencia: null, proxima: null, lote: null, validade: null, custo: null,
      prod: null, nome: 'Vacina polivalente', modo: 'POR_CABECA', doseRef: 2, qtd: null, unidade: 'mL', motivo: null, diag: null };
    return { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'passada 3 (fase 5): preparo, a aplicação sanitária no passado' };
  }
  return null;
}
function interacaoF4P3(sis, S, r4, qual) {
  const marco = S.marco;
  const ate = S.config.get('fin_bloqueio_ate') || null;
  const registrar = (spec, rotulo, extra) => (spec ? Object.assign({ rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'fase 4: ' + rotulo }, extra || {}) : null);
  const estornar = (eid, rotulo, extra) => Object.assign({ rota: 'evento.estornar', dados: { event_id: eid, justificativa: 'Lançado errado' }, rotulo: 'fase 4: ' + rotulo }, extra || {});
  const corrigir = (e, spec, rotulo) => ({ rota: 'evento.corrigir', dados: Object.assign(montarDados(sis, spec), { event_id: e.event_id, justificativa: 'Conferido de novo' }), spec, rotulo: 'fase 4: ' + rotulo });
  if (qual === 'loteMisto') {
    // A baixa em lote (03b, seção 11; CONTRATOS, 56.3: tudo ou nada) com itens mistos: em parte no título que se divide, com juros
    // e desconto por item, a forma de cada um, o recebimento da venda com a retida (o encontro de contas dentro do lote); às vezes
    // um item que não passa (a retida sozinha, a mesma parcela duas vezes, o recebimento com retenção em parte): nada é gravado.
    const todas = parcelasQueValem(S);
    const abertas = todas.filter((x) => x.p.status === 'ABERTA' && x.f.data_competencia <= HOJE && !(S.ev.get(x.f.event_id) || {}).pre_marco_zero);
    const comuns = abertas.filter((x) => !x.f.retida_pelo_comprador);
    const lote = alguns(r4, comuns, 3);
    if (lote.length < 2) return null;
    const dp = lote.map((x) => x.f.data_competencia).sort().pop();
    const data = ate && ate >= dp && r4() < 0.35 ? entreDatas(r4, dp, menorData(ate, HOJE)) : entreDatas(r4, dp, HOJE);
    const itens = lote.map((x) => {
      const it = { parcela_id: x.p.parcela_id };
      if (tituloLivre(S, x.f) && !temRetidaNo(todas, x) && x.p.valor > 2 && r4() < 0.35) it.valor = Math.max(1, Math.floor(x.p.valor * sorteio(r4, [0.4, 0.75])));
      const v = it.valor || x.p.valor;
      if (r4() < 0.3) it.juros_multa = sorteio(r4, [1, 250, 1999]);
      if (r4() < 0.2 && v > 101) it.desconto = sorteio(r4, [1, 100]);
      if (r4() < 0.25) it.forma_pagamento = sorteio(r4, ['PIX', 'DINHEIRO', 'BOLETO']);
      if (r4() < 0.15) it.valor_pago = v + (it.juros_multa || 0) - (it.desconto || 0);
      return it;
    });
    const dados = { data_pagamento: data, itens };
    if (r4() < 0.2) dados.forma_pagamento = 'PIX';
    const retidas = abertas.filter((x) => x.f.retida_pelo_comprador === true && x.f.data_competencia <= data);
    const recebs = comuns.filter((x) => temRetidaNo(todas, x) && x.f.data_competencia <= data && lote.indexOf(x) < 0);
    const y = r4();
    let recusa = null;
    let rot = 'baixa em lote mista';
    if (y < 0.1 && retidas.length) { itens.push({ parcela_id: sorteio(r4, retidas).p.parcela_id }); recusa = ['PARCELA_RETIDA']; rot = 'baixa em lote com a retida no meio'; } else if (y < 0.18) {
      itens.push({ parcela_id: itens[0].parcela_id }); recusa = ['PARCELA_REPETIDA']; rot = 'baixa em lote com a mesma parcela duas vezes';
    } else if (y < 0.26 && recebs.length) {
      const z = sorteio(r4, recebs);
      itens.push({ parcela_id: z.p.parcela_id, valor: Math.max(1, Math.floor(z.p.valor / 2)) }); recusa = ['BAIXA_PARCIAL_COM_RETENCAO']; rot = 'baixa em lote com o recebimento com retenção em parte';
    } else if (y < 0.6 && recebs.length) { itens.push({ parcela_id: sorteio(r4, recebs).p.parcela_id }); rot = 'baixa em lote com o encontro de contas'; }
    if (ate && data <= ate) rot += ' no período fechado';
    return Object.assign({ rota: 'parcela.baixar', dados, rotulo: 'fase 4: ' + rot }, recusa ? { recusaEsperada: recusa } : {});
  }
  if (qual === 'rateioNoFechado') {
    // O rateio que vale num lançamento numa data fechada muda (CONTRATOS, 59.2: o rateio novo datado até ela, o estorno ou a
    // correção de um datado até ela): a confirmação com a justificativa (RN-082), pelo oráculo do período fechado.
    if (!ate || ate < marco) return null;
    const noFechado = rateiosDeEvento(S).filter((x) => ((S.ev.get(x.r.event_id) || {}).event_date || '9999') <= ate);
    const y = r4();
    if (y < 0.3 && noFechado.length) return estornar(sorteio(r4, noFechado).r.event_id, 'estorno do rateio do período fechado');
    if (y < 0.5 && noFechado.length) {
      const x = sorteio(r4, noFechado);
      const er = S.ev.get(x.r.event_id);
      const spec = specDoEvento(sis, S, r4, er);
      if (spec) {
        const desde = [x.f.data_competencia, marco, spec.base || '', spec.fim || ''].reduce(maiorData);
        const dentro = desde <= menorData(ate, HOJE) && r4() < 0.5;
        spec.data = dentro ? entreDatas(r4, desde, menorData(ate, HOJE)) : entreDatas(r4, maiorData(desde, somaDias(ate, 1) > HOJE ? HOJE : somaDias(ate, 1)), HOJE);
        return corrigir(er, spec, 'correção do rateio do período fechado para ' + (dentro ? 'outra data fechada' : 'depois do fechamento'));
      }
    }
    const f0 = sorteio(r4, livresParaRatear(S).filter((f) => f.data_competencia <= ate && !ARREND(S, f)));
    if (!f0) return null;
    const [escopo, criterio] = sorteio(r4, COMBINACOES_RATEIO.filter((c) => c[0] !== 'EVENTO'));
    const s = rateioDaCombinacao(sis, S, r4, escopo, criterio, f0);
    if (!s) return null;
    if (s.base && escopo !== 'LISTA' && r4() < 0.7) {
      const desde = maiorData(f0.data_competencia, marco);
      s.data = entreDatas(r4, desde, menorData(ate, HOJE));
      if (s.base > s.data) s.base = entreDatas(r4, desde, s.data);
    }
    return registrar(s, (rateioModelo(S, f0.financial_id) ? 're-rateio' : 'rateio') + ' de lançamento do período fechado (' + criterio + ' × ' + escopo + ')');
  }
  if (qual === 'divisaoNoDiaFechado') {
    // Com o fechamento até hoje, a divisão de hoje (o desdobramento, a baixa em parte) muda os títulos do dia fechado (59.2).
    if (ate !== HOJE) return null;
    const todas = parcelasQueValem(S);
    const x = sorteio(r4, todas.filter((z) => z.p.status === 'ABERTA' && z.p.valor > 2 && tituloLivre(S, z.f) && !z.f.retida_pelo_comprador && !temRetidaNo(todas, z) && !(S.ev.get(z.f.event_id) || {}).pre_marco_zero));
    if (!x) return null;
    if (r4() < 0.4 && x.f.data_competencia <= HOJE) return { rota: 'parcela.baixar', dados: { parcela_id: x.p.parcela_id, data_pagamento: entreDatas(r4, x.f.data_competencia, HOJE), valor: Math.max(1, Math.floor(x.p.valor / 2)) }, rotulo: 'fase 4: baixa em parte no dia fechado' };
    return { rota: 'parcela.desdobrar', dados: { parcela_id: x.p.parcela_id, parcelas: [{ data_vencimento: x.p.data_vencimento }, { data_vencimento: somaDias(x.p.data_vencimento, 30) }], justificativa: 'Renegociado' }, rotulo: 'fase 4: divisão da parcela no dia fechado' };
  }
  if (qual === 'criadorDoRateado') {
    // O registro que criou um animal com custo de um rateio de outro lançamento — o que vale hoje ou um antigo da cadeia, que vale
    // nas datas passadas (57.2): o estorno (e o desfazer da importação) anularia o animal, e o custo que ele recebeu sumiria do custo
    // por animal e do não alocado daquelas datas; é recusado com o rateio que o segura (REFERENCIA_RATEIO; na importação,
    // DEPENDENTE). O caminho do dono: o re-rateio sem ele e o estorno do rateio antigo; depois, o estorno passa.
    const cands = alocacoesQueValem(S).filter((x) => x.e.event_type === 'RATEIO' && existe(S, x.a.animal_id)).map((x) => ({ x, criador: criadorUnico(S, x.a.animal_id) }))
      .filter((c) => c.criador && CRIADORES.indexOf(c.criador.event_type) >= 0);
    const c = sorteio(r4, cands);
    if (!c) return null;
    const id = c.x.a.animal_id;
    const vale = rateioModelo(S, c.x.f.financial_id, HOJE);
    const atual = !!vale && vale.rateio_id === c.x.r.rateio_id;
    const y = r4();
    if (atual && y < 0.35) {
      // O re-rateio sem o animal (o rateio de hoje deixa de dar custo a ele; o antigo continua, nas datas de antes do re-rateio).
      const desde = maiorData(c.x.f.data_competencia, marco);
      const data = entreDatas(r4, maiorData(desde, c.x.e.event_date), HOJE);
      const base = c.x.r.data_base && c.x.r.data_base >= desde && c.x.r.data_base <= data ? c.x.r.data_base : entreDatas(r4, desde, data);
      const outros = S.t.ALOCACOES_FINANCEIRAS.filter((a) => a.rateio_id === c.x.r.rateio_id && a.animal_id !== id).map((a) => a.animal_id);
      const ids = (outros.length ? outros : MOVEIS(S)).filter((z) => z !== id && existe(S, z) && presenca(S, z, base).fim).slice(0, 4);
      if (ids.length) return registrar({ tipo: 'RATEIO', data, fin: c.x.f.financial_id, criterio: 'CABECAS', escopo: 'LISTA', base, lista: ids.map((z) => ({ id: z })), just: 'O custo não foi deste animal' }, 're-rateio sem o animal cujo registro se estorna depois');
    }
    if (!atual && y < 0.55) return estornar(c.x.e.event_id, 'estorno do rateio antigo que dá custo ao animal');
    if (c.criador.import_id && y < 0.75) {
      const imp = S.t.IMPORTACOES.find((i) => i.import_id === c.criador.import_id && i.status === 'IMPORTADO');
      if (imp) return { rota: 'importacao.desfazer', dados: { import_id: imp.import_id, justificativa: 'Arquivo errado' }, rotulo: 'fase 4: desfazer a importação do animal com custo de rateio' + (atual ? '' : ' antigo'), recusaEsperada: ['DEPENDENTE'] };
    }
    return estornar(c.criador.event_id, 'estorno do registro que criou o animal com custo de rateio' + (atual ? '' : ' antigo') + ' (' + c.criador.event_type + ')', { recusaEsperada: ['REFERENCIA_RATEIO', 'PARCELA_LIQUIDADA', 'RATEIO_DEPENDENTE'] });
  }
  if (qual === 'entradaSobRateio') {
    // A entrada lançada depois (o nascimento, a compra) com data dentro do período dos dias ou até a data-base de um rateio do rebanho
    // ou do pasto: a base refeita hoje muda (o alerta BASE_RATEIO, nunca o recálculo em silêncio; 07, 3.4), e o número de uma data
    // passada muda só pelo que a regra manda (o modelo das visões e do custo em D refaz a conta a cada passo).
    const vs = rateiosDeEvento(S).filter((x) => (x.r.escopo_tipo === 'REBANHO' || (x.r.escopo_tipo === 'PASTO' && x.r.escopo_ref)) && ['CABECAS', 'PESO_VIVO', 'DIAS_PERMANENCIA'].indexOf(x.r.criterio) >= 0);
    const x = sorteio(r4, vs);
    const D = x && (x.r.data_base || x.r.periodo_fim);
    if (!D) return null;
    const t = entreDatas(r4, maiorData(x.r.periodo_inicio || somaDias(D, -60), marco), menorData(D, HOJE));
    const pasto = x.r.escopo_tipo === 'PASTO' ? x.r.escopo_ref : (sorteio(r4, pastosAtivos(S)) || {}).pasture_id;
    if (!pasto) return null;
    const novoBrinco = () => String(200 + Math.floor(r4() * 700));
    if (r4() < 0.5) {
      const mae = sorteio(r4, MOVEIS(S).filter((id) => existe(S, id) && fem(S, id) && presenca(S, id, t).fim && (x.r.escopo_tipo !== 'PASTO' || presenca(S, id, t).pasto === pasto)));
      if (mae) return registrar({ tipo: 'NASCIMENTO', data: t, mae, crias: [{ situacao: 'VIVO', sexo: r4() < 0.5 ? 'F' : 'M', brinco: novoBrinco(), peso: 30 }], pai: null, pasto: null }, 'nascimento lançado depois dentro da base do rateio');
    }
    const n = 1 + Math.floor(r4() * 2);
    const novos = Array.from({ length: n }, () => Object.assign(novoSpecAnimal(sis, S, r4, t, false), { brinco: novoBrinco() }));
    // Revisão da Fase 5, rodada 1 (CONTRATOS, seção 83.1): uma compra é de uma propriedade só (a dos pastos de destino; pastos de duas
    // propriedades são recusados, PROPRIEDADES_DIFERENTES) — o novo sorteado num pasto de outra propriedade vai para o do cabeçalho,
    // para a compra entrar na base do rateio também com duas propriedades na fazenda.
    const donaDe = (id) => (S.t.PASTOS.find((p) => p.pasture_id === id) || {}).property_id;
    novos.forEach((nv) => { if (donaDe(nv.pasto) !== donaDe(pasto)) nv.pasto = pasto; });
    return registrar({ tipo: 'COMPRA', data: t, pasto, novos, voltas: [], neg: negocioLimpo(r4, n) }, 'compra lançada depois dentro da base do rateio');
  }
  if (qual === 'aberturaComSaida') {
    // O animal do rebanho inicial com o valor de abertura vendido ou morto (o custo de aquisição dele entra no resultado do mês da
    // saída), e o valor de abertura aplicado ou desfeito depois da saída (o custo de quem saiu muda no mês dela; a identidade fecha).
    const contaAb = S.t.PLANO_CONTAS.find((c) => c.codigo === CONTA_ABERTURA);
    const comValor = [];
    S.t.FINANCEIRO.filter((f) => contaAb && f.conta_id === contaAb.conta_id && S.vig.get(f.event_id)).forEach((f) => {
      const r = rateioModelo(S, f.financial_id, HOJE);
      if (r) S.t.ALOCACOES_FINANCEIRAS.forEach((a) => { if (a.rateio_id === r.rateio_id && a.valor_alocado > 0) comValor.push(a.animal_id); });
    });
    const noRebanho = comValor.filter((id) => existe(S, id) && presenca(S, id, HOJE).fim);
    const inis = new Set(S.t.EVENTOS.filter((e) => S.vig.get(e.event_id) && e.event_type === 'ENTRADA_INICIAL').map((e) => e.event_id));
    const sairam = Array.from(new Set(S.t.EVENTO_ANIMAIS.filter((l) => inis.has(l.event_id)).map((l) => l.animal_id))).filter((id) => S.linhasDe(id).some((l) => l.efeito === -1));
    if (noRebanho.length && (r4() < 0.5 || !sairam.length)) {
      const id = sorteio(r4, noRebanho);
      const data = entreDatas(r4, maiorData(ultimaLinhaDe(S, id), marco), HOJE);
      if (r4() < 0.7) return registrar({ tipo: 'VENDA', data, ids: [id], neg: negocioLimpo(r4, 1) }, 'venda do animal com o valor de abertura');
      return registrar({ tipo: 'MORTE', data, ids: [id] }, 'morte do animal com o valor de abertura');
    }
    if (!sairam.length || !temPrecoNoMarco(S)) return null;
    const cmdA = gerarAbertura(sis, S, r4);
    cmdA.rotulo = 'fase 4: ' + cmdA.rotulo + ' depois da saída de um animal do rebanho inicial';
    return cmdA;
  }
  if (qual === 'pagamentoAntesDoSaldo') {
    // O saldo de caixa informado é uma observação do dono, um fato da data dele (RELATORIO_FASE3, 6.6; CONTRATOS, 56.4): a baixa ou
    // o avulso já pago, lançados depois com o pagamento antes da data do saldo, mudam o movimento antes do saldo, nunca o saldo
    // observado (o oráculo do caixa numa data passada confere o saldo no fim da véspera = o informado).
    const d0 = S.config.get('caixa_saldo_inicial_data');
    if (!d0 || S.config.get('caixa_saldo_inicial') === '' || S.config.get('caixa_saldo_inicial') === null || S.config.get('caixa_saldo_inicial') === undefined || d0 <= somaDias(marco, 5) || d0 > HOJE) return null;
    const ab = parcelasQueValem(S).filter((x) => x.p.status === 'ABERTA' && !x.f.retida_pelo_comprador && x.f.data_competencia < d0 && !(S.ev.get(x.f.event_id) || {}).pre_marco_zero);
    const x = sorteio(r4, ab);
    if (x && r4() < 0.6) return { rota: 'parcela.baixar', dados: { parcela_id: x.p.parcela_id, data_pagamento: entreDatas(r4, x.f.data_competencia, somaDias(d0, -1)) }, rotulo: 'fase 4: baixa lançada depois com o pagamento antes do saldo informado' };
    const conta = sorteio(r4, S.t.PLANO_CONTAS.filter((c) => c.ativo !== false && (c.natureza === 'CUSTEIO' || c.natureza === 'OUTRA_RECEITA') && c.codigo !== 'ARRENDAMENTO_PASTO'));
    if (!conta) return null;
    const data = entreDatas(r4, marco, somaDias(d0, -1));
    return registrar({ tipo: 'LANCAMENTO_FINANCEIRO', data, conta: conta.conta_id, valor: sorteio(r4, [12000, 45678]), descricao: 'Pago antes do saldo informado', parcelas: [{ venc: data, pago: entreDatas(r4, data, somaDias(d0, -1)) }] }, 'avulso já pago antes do saldo informado');
  }
  if (qual === 'arrendamentoMexido') {
    // O arrendamento rateado (03b, seção 10.3: pelos dias no pasto arrendado): rateado de outro jeito (por cabeça, no rebanho, noutro
    // pasto) é recusado (ARRENDAMENTO_POR_DIAS); o estorno do rateio dele e o rateio pelos padrões (às vezes com o pasto sem gado: a
    // base zero); a posse revista com ele rateado (cadastro sem vigência: o custo por posse é o de hoje, 58.6).
    const f = sorteio(r4, rateaveis(S).filter((x) => ARREND(S, x) && x.pasture_id));
    if (!f) return null;
    const vale = rateioModelo(S, f.financial_id, HOJE);
    const desde = maiorData(f.data_competencia, marco);
    const y = r4();
    if (vale && y < 0.35) {
      const [escopo, criterio] = sorteio(r4, [['PASTO', 'CABECAS'], ['REBANHO', 'DIAS_PERMANENCIA'], ['PASTO', 'DIAS_PERMANENCIA'], ['REBANHO', 'CABECAS']]);
      const outro = sorteio(r4, pastosAtivos(S).filter((p) => p.pasture_id !== f.pasture_id));
      if (escopo === 'PASTO' && criterio === 'DIAS_PERMANENCIA' && !outro) return null;
      const s = { tipo: 'RATEIO', data: entreDatas(r4, desde, HOJE), fin: f.financial_id, criterio, escopo, just: 'Dividir o arrendamento de outro jeito' };
      if (escopo === 'PASTO') s.pasto = criterio === 'DIAS_PERMANENCIA' ? outro.pasture_id : f.pasture_id;
      if (criterio === 'DIAS_PERMANENCIA') { s.ini = f.competencia_inicio || desde; s.fim = menorData(f.competencia_fim || desde, HOJE); if (s.fim < s.ini) s.fim = s.ini; } else s.base = entreDatas(r4, desde, s.data);
      return registrar(s, 'arrendamento rateado de outro jeito', { recusaEsperada: ['ARRENDAMENTO_POR_DIAS'] });
    }
    if (vale && (S.ev.get(vale.event_id) || {}).event_type === 'RATEIO' && y < 0.55) return estornar(vale.event_id, 'estorno do rateio do arrendamento');
    if (y < 0.85 || !vale) {
      const fim = f.competencia_fim || f.data_competencia;
      const data = fim < HOJE ? entreDatas(r4, menorData(somaDias(fim, 1), HOJE), HOJE) : HOJE;
      return registrar(Object.assign({ tipo: 'RATEIO', data, fin: f.financial_id }, vale ? { just: 'O arrendamento rateado de novo' } : {}), (vale ? 're-rateio' : 'rateio') + ' do arrendamento pelos padrões');
    }
    const p = S.t.PASTOS.find((z) => z.pasture_id === f.pasture_id);
    const arr = sorteio(r4, S.t.PARCEIROS.filter((z) => z.ativo !== false && tiposDoParceiro(z).indexOf('ARRENDADOR') >= 0));
    if (!p || (p.posse !== 'ARRENDADO' && !arr)) return null;
    return { rota: 'pasto.salvar', dados: { pasture_id: p.pasture_id, campos: p.posse === 'ARRENDADO' ? { posse: 'PROPRIO', arrendador_id: null } : { posse: 'ARRENDADO', arrendador_id: arr.partner_id }, justificativa: 'Contrato do pasto revisto' }, rotulo: 'fase 4: a posse revista do pasto com o arrendamento rateado' };
  }
  return null;
}
function preparoF4P3(sis, S, r4, qual) {
  const marco = S.marco;
  const ate = S.config.get('fin_bloqueio_ate') || null;
  if (qual === 'loteMisto') return r4() < 0.5 ? preparoF4P2(sis, S, r4, 'encontroDeContas') : interacaoF4(sis, S, r4, 'avulsoParcelado');
  if (qual === 'rateioNoFechado') {
    // O mês fechado e o custo compartilhado com a competência nele.
    if (!ate || ate < marco) return preparoF4(sis, S, r4, 'aplicacaoNoFechado');
    const codigo = sorteio(r4, ['COMBUSTIVEL', 'MANUTENCAO_PASTOS', 'ALIMENTACAO']);
    const conta = S.t.PLANO_CONTAS.find((c) => c.codigo === codigo);
    const data = entreDatas(r4, marco, menorData(ate, HOJE));
    const spec = { tipo: 'LANCAMENTO_FINANCEIRO', data, conta: conta.conta_id, valor: sorteio(r4, [90000, 33333]), descricao: 'Custo compartilhado do mês fechado', parcelas: [{ venc: data }] };
    return { rota: 'evento.registrar', dados: montarDados(sis, spec), spec, rotulo: 'fase 4: preparo, custo compartilhado do período fechado' };
  }
  if (qual === 'divisaoNoDiaFechado') {
    if (ate !== HOJE) return { rota: 'config.salvar', dados: { valores: { fin_bloqueio_ate: HOJE }, justificativa: 'Fechado até hoje para conferir o caixa' }, rotulo: 'fase 4: preparo, o período fechado até hoje' };
    return interacaoF4(sis, S, r4, 'avulsoParcelado');
  }
  if (qual === 'criadorDoRateado') {
    // O custo compartilhado rateado entre animais comprados, nascidos ou do rebanho inicial (uma entrada só).
    const f = sorteio(r4, livresParaRatear(S).filter((x) => !ARREND(S, x)));
    if (!f) return preparoF4(sis, S, r4, 'rateioCriterio');
    const desde = maiorData(f.data_competencia, marco);
    const data = entreDatas(r4, desde, HOJE);
    const base = entreDatas(r4, desde, data);
    const ids = alguns(r4, MOVEIS(S).filter((id) => existe(S, id) && presenca(S, id, base).fim && CRIADORES.indexOf((criadorUnico(S, id) || {}).event_type) >= 0), 3);
    if (!ids.length) return null;
    const s = { tipo: 'RATEIO', data, fin: f.financial_id, criterio: 'CABECAS', escopo: 'LISTA', base, lista: ids.map((id) => ({ id })), just: 'Rateio entre os animais atendidos' };
    return { rota: 'evento.registrar', dados: montarDados(sis, s), spec: s, rotulo: 'fase 4: preparo, o rateio com um animal comprado ou nascido' };
  }
  if (qual === 'entradaSobRateio') return preparoF4P2(sis, S, r4, 'retroativoSobRateio');
  if (qual === 'aberturaComSaida') {
    if (!temPrecoNoMarco(S)) return { rota: 'preco.salvar', dados: { campos: { escopo: 'GERAL', base: 'CABECA', valor: sorteio(r4, [250000, 333333]), vigencia_inicio: marco } }, rotulo: 'fase 4: preparo, o preço geral do marco zero' };
    if (!S.t.EVENTOS.some((e) => S.vig.get(e.event_id) && e.event_type === 'ENTRADA_INICIAL')) return null;
    const cmdA = gerarAbertura(sis, S, r4);
    cmdA.rotulo = 'fase 4: preparo, ' + cmdA.rotulo;
    return cmdA;
  }
  if (qual === 'arrendamentoMexido') return interacaoF4(sis, S, r4, 'arrendamento') || preparoF4(sis, S, r4, 'arrendamento');
  if (qual === 'pagamentoAntesDoSaldo') {
    // O saldo de caixa informado numa data do meio (entre o marco zero e hoje).
    if (diasEntre(marco, HOJE) < 20) return null;
    const data = entreDatas(r4, somaDias(marco, 10), somaDias(HOJE, -5));
    return { rota: 'config.salvar', dados: { valores: { caixa_saldo_inicial: sorteio(r4, ['0', '1500', '25000.5', '-300']), caixa_saldo_inicial_data: data } }, rotulo: 'fase 4: preparo, o saldo de caixa informado' };
  }
  return null;
}

// --- o caixa numa data passada pelo modelo (a regra de tempo do fluxo, dos títulos e do saldo observado) ---
/**
 * O dia do registro da divisão da parcela `p` (as que nasceram dela, `f`), pela fonte e nunca pelo dia congelado que o código grava
 * (revisão da Fase 4, rodada 2, achado 22): a cadeia refeita pela correção sem mudança (a parcela de origem e as que nasceram dela
 * gravadas junto com o substituto) vem do registro corrigido — a parcela dividida dele com o mesmo número, vencimento e valor —,
 * subindo a cadeia; senão, o primeiro dia do registro das que nasceram dela.
 */
function diaDoRegistroModelo(S, p, f, guarda) {
  const fin = S.t.FINANCEIRO.find((x) => x.financial_id === p.financial_id);
  const ev = fin && S.ev.get(fin.event_id);
  const junto = (r) => ev && String(r.created_at) === String(ev.created_at);
  if (ev && ev.reversal_of_event_id && ev.event_type !== 'ESTORNO' && (guarda || 0) < 50 && junto(p) && f.length && f.every(junto)) {
    const fins = new Set(S.t.FINANCEIRO.filter((x) => x.event_id === ev.reversal_of_event_id).map((x) => x.financial_id));
    const todas = S.t.PARCELAS.filter((q) => fins.has(q.financial_id));
    const cand = todas.filter((q) => q.status === 'CANCELADA' && q.parcela_num === p.parcela_num && q.data_vencimento === p.data_vencimento && q.valor === p.valor && todas.some((y) => y.parcela_origem_id === q.parcela_id));
    if (cand.length) return diaDoRegistroModelo(S, cand[0], todas.filter((y) => y.parcela_origem_id === cand[0].parcela_id), (guarda || 0) + 1);
  }
  let dia = null;
  f.forEach((q) => { const x = q.created_at ? diaNoFuso(String(q.created_at)) : null; if (x && (dia === null || x < dia)) dia = x; });
  return dia;
}
/**
 * O dia da divisão em D: o do registro dela (pela fonte) ou o primeiro pagamento entre as que nasceram dela — em qualquer geração
 * abaixo (CONTRATOS, seção 81.5, achado 2: a neta paga em 10/03 diz que a avó já estava dividida em 10/03) —, o que vier antes.
 */
function diaDaDivisaoModelo(S, p, f) {
  let dia = diaDoRegistroModelo(S, p, f);
  const todas = S.t.PARCELAS.filter((q) => q.financial_id === p.financial_id);
  const abaixo = [];
  const descer = (q, n) => { abaixo.push(q); if (n < 50) todas.filter((y) => y.parcela_origem_id === q.parcela_id).forEach((y) => descer(y, n + 1)); };
  f.forEach((q) => descer(q, 0));
  abaixo.forEach((q) => { const x = q.status === 'LIQUIDADA' ? q.data_pagamento || null : null; if (x && (dia === null || x < dia)) dia = x; });
  if (abaixo.length > f.length && abaixo.some((q) => !f.includes(q) && q.status === 'LIQUIDADA')) contar('caixa em D: divisão com neta paga');
  const fin = S.t.FINANCEIRO.find((x) => x.financial_id === p.financial_id);
  const ev = fin && S.ev.get(fin.event_id);
  if (ev && ev.payload_json && ev.payload_json.desdobramentos && ev.payload_json.desdobramentos[p.parcela_id]) contar('caixa em D: dia da divisão do substituto derivado do registro corrigido');
  return dia;
}
/**
 * As parcelas do lançamento como estavam no fim do dia D, pelas linhas cruas (CONTRATOS, 56.4): a parcela dividida vale até o dia
 * da divisão (o primeiro pagamento das que nasceram dela ou o dia em que elas foram registradas, no fuso da fazenda) e, depois, as
 * que nasceram dela; paga em D é a paga com o pagamento até D. [{p, paga}].
 */
function parcelasEmModelo(S, fid, D) {
  const por = S._parcelasPor || (S._parcelasPor = O.agrupar(S.t.PARCELAS, 'financial_id'));
  const todas = por.get(fid) || [];
  const filhas = O.agrupar(todas.filter((q) => q.parcela_origem_id), 'parcela_origem_id');
  const out = [];
  const expandir = (p) => {
    const f = filhas.get(p.parcela_id) || [];
    if (p.status === 'CANCELADA') {
      if (!f.length) return;
      const dia = diaDaDivisaoModelo(S, p, f);
      if (dia !== null && dia <= D) f.forEach(expandir); else out.push({ p, paga: false });
      return;
    }
    out.push({ p, paga: p.status === 'LIQUIDADA' && !!p.data_pagamento && p.data_pagamento <= D });
  };
  todas.filter((q) => !q.parcela_origem_id).forEach(expandir);
  return out;
}
/**
 * O fluxo de caixa e os títulos numa data passada D (a do retrato da viagem no tempo, ou o fim de um mês anterior) contra o modelo
 * das linhas cruas (07, seção 2.1, visão 1; CONTRATOS, 56.4): os lançamentos com competência até D (sem o histórico), as parcelas
 * como estavam em D, o realizado e o previsto de cada mês, os vencidos, o saldo (o saldo inicial informado mais os pagamentos desde
 * ele) e o movimento antes dele; e a regra de tempo da observação (RELATORIO_FASE3, 6.6; b-3 da etapa): o saldo no fim da véspera da
 * data do saldo informado é o valor informado, qualquer que seja o pagamento lançado depois com data anterior a ela — que muda só o
 * movimento antes do saldo. Nos títulos, os totais em aberto, vencidos, recebidos e pagos em D e quantos estão em aberto.
 */
function oraculoCaixaNaData(sis, S, k) {
  if (!S.marco || S.marco > HOJE) return [];
  const D = dataDoCustoPassado(sis, S, k);
  if (!D) return [];
  const out = [];
  const ruim = (cod, msg) => { if (out.length < 3) out.push(falha('CAIXA_D:' + cod, 'em ' + D + ': ' + msg)); };
  const F = fatosDasVisoes(S);
  const pagos = [];
  const abertos = [];
  const tit = { a_receber: 0, a_pagar: 0, vencido_receber: 0, vencido_pagar: 0, recebido: 0, pago: 0 };
  let nAbertos = 0;
  F.L.forEach((l) => {
    if (l.data > D) return;
    const rec = l.tipo === 'RECEITA';
    parcelasEmModelo(S, l.fid, D).forEach((x) => {
      if (x.paga) { pagos.push({ data: x.p.data_pagamento, valor: x.p.valor_pago || 0, rec }); tit[rec ? 'recebido' : 'pago'] += x.p.valor_pago || 0; return; }
      abertos.push({ data: x.p.data_vencimento, valor: x.p.valor || 0, rec });
      tit[rec ? 'a_receber' : 'a_pagar'] += x.p.valor || 0;
      nAbertos++;
      if (x.p.data_vencimento < D) tit[rec ? 'vencido_receber' : 'vencido_pagar'] += x.p.valor || 0;
    });
  });
  const somar = (lista, de, ate) => {
    const o = { entradas: 0, saidas: 0, liquido: 0 };
    lista.forEach((x) => { if ((de && x.data < de) || (ate && x.data > ate)) return; if (x.rec) o.entradas += x.valor; else o.saidas += x.valor; });
    o.liquido = o.entradas - o.saidas;
    return o;
  };
  const v0 = S.config.get('caixa_saldo_inicial');
  const d0 = S.config.get('caixa_saldo_inicial_data');
  let si = v0 === undefined || v0 === null || v0 === '' || !d0 ? null : { valor: Math.round(Number(String(v0).replace(',', '.')) * 100), data: d0 };
  if (si && somaDias(si.data, -1) > D) si = null;
  const vespera = si ? somaDias(si.data, -1) : null;
  const saldoReal = (d) => (!si || d < vespera ? null : si.valor + somar(pagos, si.data, d).liquido);
  const saldoD = saldoReal(D);
  const previstos = abertos.filter((x) => x.data >= D);
  // Revisão da Fase 4, rodada 1 (achado 15): os vencidos em aberto são devidos em D na projeção (o previsto são as parcelas
  // abertas, as vencidas também; 07, seção 2.1).
  const vencLiq = somar(abertos.filter((x) => x.data < D), null, null).liquido;
  const projetado = (d) => (saldoD === null ? null : saldoD + vencLiq + somar(previstos, D, d).liquido);
  const de = S.marco.slice(0, 7) + '-01';
  const ateF = fimDoMes(mesSeguinte(mesSeguinte(D.slice(0, 7))));
  const rf = sis.api('financeiro.fluxoCaixa', { data: D, agrupar: 'MES', de, ate: ateF });
  if (!rf.ok) return [falha('CAIXA_D:RECUSA', 'o fluxo de caixa em ' + D + ' foi recusado: ' + rf.error.code + ' ' + rf.error.message)];
  const x = rf.data;
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const tres = (o) => (o ? [o.entradas, o.saidas, o.liquido] : null);
  if (!igual(x.saldo_inicial ? [x.saldo_inicial.valor, x.saldo_inicial.data] : null, si ? [si.valor, si.data] : null)) ruim('SALDO_INICIAL', 'o saldo inicial do fluxo é ' + curto(x.saldo_inicial) + ' e o informado (que existe em D) é ' + curto(si));
  if (x.saldo.valor !== saldoD) ruim('SALDO', 'o saldo de caixa é ' + x.saldo.valor + ' e o modelo (o informado mais os pagamentos desde ele) dá ' + saldoD);
  const antes = si ? somar(pagos, null, vespera).liquido : null;
  if (x.movimento_antes_do_saldo !== antes) ruim('MOVIMENTO_ANTES', 'o movimento antes do saldo informado é ' + x.movimento_antes_do_saldo + ' e o modelo dá ' + antes);
  if (!igual([x.vencidos.a_receber, x.vencidos.a_pagar], [tit.vencido_receber, tit.vencido_pagar])) ruim('VENCIDOS', 'vencidos ' + curto(x.vencidos) + ', o modelo ' + curto([tit.vencido_receber, tit.vencido_pagar]));
  if (!igual(tres(x.realizado), tres(somar(pagos, de, menorData(ateF, D))))) ruim('REALIZADO', 'realizado ' + curto(x.realizado) + ', o modelo ' + curto(somar(pagos, de, menorData(ateF, D))));
  if (!igual(tres(x.previsto), tres(somar(previstos, de, ateF)))) ruim('PREVISTO', 'previsto ' + curto(x.previsto) + ', o modelo ' + curto(somar(previstos, de, ateF)));
  const meses = mesesEntre(de, ateF);
  if (x.periodos.length !== meses.length) ruim('PERIODOS', x.periodos.length + ' meses no fluxo, ' + meses.length + ' pedidos');
  else {
    meses.forEach((m, i) => {
      const ini = m + '-01';
      const fim = fimDoMes(m);
      const p = x.periodos[i];
      const real = ini > D ? { entradas: 0, saidas: 0, liquido: 0 } : somar(pagos, ini, menorData(fim, D));
      const prev = somar(previstos, ini, fim);
      const sf = fim < D ? saldoReal(fim) : projetado(fim);
      if (p.inicio !== ini || p.fim !== fim || !igual(tres(p.realizado), tres(real)) || !igual(tres(p.previsto), tres(prev)) || p.saldo_fim !== sf) ruim('PERIODO', m + ': ' + curto([p.inicio, p.fim, tres(p.realizado), tres(p.previsto), p.saldo_fim]) + ', o modelo ' + curto([ini, fim, tres(real), tres(prev), sf]));
    });
  }
  // A observação do dono é um fato da data dela: o saldo no fim da véspera é o informado (o pagamento lançado depois com data
  // anterior muda o movimento antes do saldo, não o observado).
  if (si && vespera < D) {
    const rd = sis.api('financeiro.fluxoCaixa', { data: D, agrupar: 'DIA', de: vespera, ate: vespera });
    const p = rd.ok ? rd.data.periodos[0] : null;
    if (!p || p.saldo_fim !== si.valor) ruim('SALDO_OBSERVADO', 'o saldo no fim de ' + vespera + ' (a véspera do saldo informado de ' + si.data + ') é ' + (p ? p.saldo_fim : curto(rd.error)) + ', e o informado é ' + si.valor);
    else contar('caixa em D: saldo observado igual ao informado');
    if (antes) contar('caixa em D: com movimento antes do saldo informado');
  }
  const rt = sis.api('financeiro.titulos', { data: D });
  if (!rt.ok) ruim('RECUSA_TITULOS', 'os títulos em ' + D + ' foram recusados: ' + rt.error.code + ' ' + rt.error.message);
  else {
    const t = rt.data.totais;
    const srv = [t.a_receber, t.a_pagar, t.vencido_receber, t.vencido_pagar, t.recebido, t.pago, rt.data.total];
    const mod = [tit.a_receber, tit.a_pagar, tit.vencido_receber, tit.vencido_pagar, tit.recebido, tit.pago, nAbertos];
    if (!igual(srv, mod)) ruim('TITULOS', 'os totais dos títulos (a receber, a pagar, vencidos, recebido, pago, em aberto) ' + curto(srv) + ', o modelo ' + curto(mod));
  }
  if (!out.length) {
    contar('caixa em D: fluxo e títulos conferidos com o modelo');
    if (S.t.PARCELAS.some((p) => p.status === 'CANCELADA' && p.data_vencimento && parcelasEmModelo(S, p.financial_id, D).some((y) => y.p.parcela_id === p.parcela_id))) contar('caixa em D: parcela dividida depois de D conferida');
    if (saldoD !== null) contar('caixa em D: com o saldo');
  }
  return out;
}
/**
 * O custeio não alocado e o demonstrativo numa data passada D (07, 2.1, visão 3; CONTRATOS, 58.3): pedido em D, o não alocado do
 * ano de D (não antes do marco zero) é, de cada lançamento de custeio com competência até D, o que o rateio que valia em D não
 * alocou, na competência dele (o re-rateio de depois não muda o número de D), e o demonstrativo de D fecha (a ponte de cada mês e
 * a identidade em D).
 */
function oraculoNaoAlocadoNaData(sis, S, k) {
  if (!S.marco || S.marco > HOJE) return [];
  const D = dataDoCustoPassado(sis, S, k);
  if (!D) return [];
  const de = D.slice(0, 4) + '-01-01' < S.marco ? S.marco : D.slice(0, 4) + '-01-01';
  const rr = sis.api('financeiro.resultado', { de, ate: D });
  if (!rr.ok) return [falha('CUSTOS_D:RECUSA_RESULTADO', 'o resultado de ' + de + ' a ' + D + ' foi recusado: ' + rr.error.code + ' ' + rr.error.message)];
  const out = [];
  if (!rr.data.fecha) out.push(falha('CUSTOS_D:DEMONSTRATIVO', 'o demonstrativo de ' + de + ' a ' + D + ' não fecha: ' + rr.data.problemas.slice(0, 2).join(' | ')));
  const F = fatosDasVisoes(S);
  const antes = somaDias(de, -1);
  let na = 0;
  F.L.forEach((l) => {
    if (l.natureza !== 'CUSTEIO' || l.data > D) return;
    const r = rateioDoLancamentoEm(F, l.fid, D);
    // Só está alocado em D o que foi a animal com uma passagem do marco zero em diante começada até D (revisão da Fase 4, rodada 1,
    // achado 8: a entrada corrigida para depois do rateio — o valor dela é custeio não alocado de D, nenhum centavo some).
    // Revisão da Fase 4, rodada 4 (achados 1 e 7): a parte do trecho sem passagem em D e a alocação de um dia fora da passagem encerrada
    // também (naoAlocadoModelo, a regra única).
    const emD = (id) => (F.passagens.get(id) || []).some((p) => p.entrada.data <= D);
    const fin = r ? S.t.FINANCEIRO.find((x) => x.financial_id === l.fid) : null;
    const v = l.valor - (r ? (F.alocsPor.get(r.rateio_id) || []).reduce((t, a) => t + (a.valor_alocado || 0) - naoAlocadoModelo(S, F, fin, r, a, D), 0) : 0);
    if (r && (F.alocsPor.get(r.rateio_id) || []).some((a) => !emD(a.animal_id))) contar('custos em D: alocação de quem ainda não estava no rebanho no não alocado');
    if (v <= 0) return;
    const x = { valor: v, data: l.data, ini: l.ini, fim: l.fim };
    na += competenciaAteModelo(x, D) - competenciaAteModelo(x, antes);
  });
  if (rr.data.custeio_nao_alocado.total !== na) out.push(falha('CUSTOS_D:NAO_ALOCADO_MODELO', 'o custeio não alocado de ' + de + ' a ' + D + ' pedido em D é ' + rr.data.custeio_nao_alocado.total + ' e o modelo (o que o rateio que valia em D não alocou) dá ' + na));
  else contar('custos em D: não alocado conferido com o modelo');
  return out;
}

// ------------------------------------------------------------------ Fase 5, E5.5: volumetria e presença agrupada ----
/** Células da grade de TODAS as abas da planilha-banco falsa (linhas × colunas), pela planilha, não pelo sistema. */
function celulasDaPlanilha(sis) {
  const banco = sis.banco();
  return sis.gas.planilhas.abas(banco).reduce((t, aba) => { const d = sis.gas.planilhas.dimensoes(banco, aba); return t + d.linhas * d.colunas; }, 0);
}
/** Linhas com chave de cada aba do sistema, contadas na planilha falsa (a matriz crua: linha com a coluna da chave preenchida). */
function linhasDaPlanilha(sis) {
  const { G } = sis;
  const banco = sis.banco();
  const out = {};
  G.Schema.nomesTabelas().forEach((t) => {
    const m = sis.gas.planilhas.matriz(banco, t);
    const i = m.length ? m[0].indexOf(G.Schema.pk(t)) : -1;
    out[t] = i < 0 ? 0 : m.slice(1).filter((l) => l[i] !== undefined && l[i] !== null && l[i] !== '').length;
  });
  return out;
}
const diasEntreDatas = (de, ate) => Math.round((Date.parse(ate + 'T00:00:00Z') - Date.parse(de + 'T00:00:00Z')) / 86400000);
/**
 * Fase 5, E5.5 (CONTRATOS, seção 76): a volumetria da verificação de integridade deste passo (`sis.ultimaIntegridade`), por conta
 * independente do sistema:
 * - as maiores abas = as linhas com chave contadas na planilha falsa, da mais cheia (empate pelo nome), e o percentual do limiar;
 * - as células = a grade de todas as abas da planilha falsa (a de antes da verificação ou a de depois: uma recuperação dentro da
 *   verificação pode crescer a grade depois de lida);
 * - os dias de uso desde o marco zero (sem marco ou com ele depois de hoje: null) e o ritmo por ano de cada aba (null com o motivo
 *   antes de 90 dias, R-14; senão linhas × 365 / dias, arredondado);
 * - na base pequena do teste aleatório, nenhuma aba perto do limiar (o alerta só a partir de 80% dele).
 */
function oraculoVolumetria(sis, S) {
  const integ = sis.ultimaIntegridade;
  if (!integ) return [];
  const out = [];
  const ruim = (cod, msg) => { if (out.length < 3) out.push(falha('VOLUMETRIA:' + cod, msg)); };
  const v = integ.volumetria;
  if (!v) { ruim('SEM_RESUMO', 'a verificação de integridade não trouxe a volumetria'); return out; }
  const linhas = linhasDaPlanilha(sis);
  const ordem = Object.keys(linhas).map((t) => [t, linhas[t]]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 5);
  const maiores = v.maiores.map((a) => [a.tabela, a.linhas]);
  if (JSON.stringify(maiores) !== JSON.stringify(ordem)) ruim('LINHAS', 'maiores abas ' + JSON.stringify(maiores) + ' × planilha ' + JSON.stringify(ordem));
  const pct = (n) => Math.round(1000 * n / v.limiar) / 10;
  v.maiores.forEach((a) => { if (a.pct !== pct(a.linhas)) ruim('PCT', a.tabela + ': ' + a.pct + '% × ' + pct(a.linhas) + '%'); });
  const g1 = celulasDaPlanilha(sis);
  if (v.celulas.total !== sis.gradeAntesDaIntegridade && v.celulas.total !== g1) ruim('CELULAS', 'células ' + v.celulas.total + ' × grade da planilha ' + sis.gradeAntesDaIntegridade + ' (antes) e ' + g1 + ' (depois)');
  if (v.celulas.situacao !== 'OK' || v.celulas.motivo !== null || v.celulas.limite !== 10000000) ruim('CELULAS', JSON.stringify(v.celulas));
  if (v.perto.length || integ.achados.some((a) => a.checagem === 'VOLUMETRIA')) ruim('PERTO', 'aba perto do limiar na base pequena: ' + JSON.stringify(v.perto).slice(0, 400));
  // O dia de hoje do sistema: o relógio falso no fuso padrão (America/Porto_Velho, UTC-4); fora do dia de HOJE, só o ritmo.
  const hoje = new Date(sis.gas.clock.now - 4 * 3600000).toISOString().slice(0, 10);
  if (hoje === HOJE) {
    const dias = S.marco && S.marco <= HOJE ? diasEntreDatas(S.marco, HOJE) : null;
    if (v.dias_de_uso !== dias) ruim('DIAS', 'dias de uso ' + v.dias_de_uso + ' × ' + dias + ' (marco zero ' + S.marco + ')');
  }
  v.maiores.forEach((a) => {
    const esperado = v.dias_de_uso !== null && v.dias_de_uso >= 90 ? Math.round(a.linhas * 365 / v.dias_de_uso) : null;
    if (a.por_ano !== esperado || (a.por_ano === null) !== (a.motivo_por_ano === 'DADOS_INSUFICIENTES')) ruim('RITMO', a.tabela + ': ' + a.por_ano + ' (' + a.motivo_por_ano + ') × ' + esperado);
  });
  if (!out.length) contar('volumetria: verificação conferida com a planilha');
  return out;
}
/**
 * Fase 5, E5.5 (CONTRATOS, seção 76): a presença em várias datas num leitor só (a série mensal do painel e os rateios do alerta:
 * InventoryService.presentes com as linhas da fonte agrupadas e ordenadas por animal uma vez, Timeline.grupos) = a regra de cada data
 * feita aqui sem esse agrupamento (as linhas de cada animal na ordem em que vieram e Timeline.situacaoEm em D, como antes da E5.5) =
 * um leitor novo por data; a lista de todas as linhas da fonte é a mesma nas chamadas seguintes, com um só agrupamento guardado no
 * leitor. As datas: os fins de mês do marco zero até hoje, a véspera do marco zero e as datas do lançamento do passo.
 */
function oraculoPresencaAgrupada(sis, S, datas) {
  if (!S.marco) return [];
  const { G, gas } = sis;
  const out = [];
  const ds = mesesEntre(S.marco <= HOJE ? S.marco : HOJE, HOJE).map((m) => (fimDoMes(m) < HOJE ? fimDoMes(m) : HOJE));
  ds.push(somaDias(S.marco, -1));
  (datas || []).forEach((d) => { if (/^\d{4}-\d{2}-\d{2}$/.test(d) && ds.indexOf(d) < 0) ds.push(d); });
  const r = js(gas.exec(() => G.UnitOfWork.read(G.Api.contexto({ usuario: USUARIO }), {
    rota: 'teste.presenca', reads: G.AnimalService.leituras(), acessoCru: true,
    tratador: (tx) => {
      const L = G.AnimalService.leitor(tx);
      const forma = (p) => ({ motivo: p.motivo, itens: p.itens && p.itens.map((x) => [x.registro ? x.registro.animal_id : x.animal_id, x.pasture_id, x.no_rebanho_desde, x.no_pasto_desde]).filter((x) => L.repo.porId('ANIMAIS', x[0])).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)) });
      const serie = ds.map((d) => forma(G.InventoryService.presentes(L, d)));
      const linhas = L.f.todasAsLinhas();
      // A regra de cada data, sem o agrupamento do sistema (Timeline.grupos): as linhas de cada animal na ordem em que vieram e a
      // situação de cada um em D (Timeline.situacaoEm, a regra única do replay), como a presença era feita antes da E5.5.
      const porAnimal = new Map();
      linhas.forEach((l) => { if (!porAnimal.has(l.animal_id)) porAnimal.set(l.animal_id, []); porAnimal.get(l.animal_id).push(l); });
      const ids = Array.from(porAnimal.keys()).sort();
      const regraEm = (d) => {
        if (!L.marcoZero) return { motivo: 'DADOS_INSUFICIENTES', itens: null };
        if (d < L.marcoZero) return { motivo: 'ANTERIOR_AO_MARCO_ZERO', itens: null };
        const itens = [];
        ids.forEach((id) => { const x = G.Timeline.situacaoEm(porAnimal.get(id), d, L.marcoZero); if (x.presente) itens.push(Object.assign({ animal_id: id }, x)); });
        return { motivo: null, itens };
      };
      const regra = ds.map((d) => forma(regraEm(d)));
      const avulsos = ds.map((d) => forma(G.InventoryService.presentes(G.AnimalService.leitor(tx), d)));
      const grupos = Object.keys(L.memo).filter((c) => L.memo[c] && L.memo[c].linhas === linhas).length;
      return { serie, regra, avulsos, mesma: linhas === L.f.todasAsLinhas(), grupos, com: serie.filter((p) => p.itens).length };
    },
  }).dados));
  ds.forEach((d, i) => {
    if (out.length >= 3) return;
    const a = JSON.stringify(r.serie[i]);
    if (a !== JSON.stringify(r.regra[i])) out.push(falha('PRESENCA:REGRA', 'presença em ' + d + ' pela série ' + a.slice(0, 300) + ' × regra ' + JSON.stringify(r.regra[i]).slice(0, 300)));
    else if (a !== JSON.stringify(r.avulsos[i])) out.push(falha('PRESENCA:LEITOR', 'presença em ' + d + ' num leitor só × um leitor por data: ' + a.slice(0, 300)));
  });
  if (!r.mesma) out.push(falha('PRESENCA:FONTE', 'a fonte refez a lista de todas as linhas'));
  if (r.com && r.grupos !== 1) out.push(falha('PRESENCA:GRUPOS', r.grupos + ' agrupamentos guardados no leitor (esperado 1)'));
  if (!out.length) contar('presença agrupada = regra (datas conferidas)', ds.length);
  return out;
}
/**
 * Fase 5, E5.1 (CONTRATOS, seção 73): o painel (dashboard.obter) com o período e os filtros sorteados pelo passo (Df hoje ou uma
 * data dos fatos; Di no padrão, 2 meses antes, no marco zero ou antes dele; Pr, Pa, S e C), depois de todo passo que gravou:
 * - a cota e a pureza: no máximo 2 leituras da Sheets API, cada aba uma vez, nenhuma gravação, a versão dos dados igual, e a
 *   segunda leitura igual à primeira;
 * - R-14: em cada item e em cada ponto das séries, o valor é null exatamente quando há o motivo;
 * - a fonte única: os itens de posição (1 a 3, 8 a 10 e 16) = inventario.posicao em Df com os mesmos filtros; o item 11 e o G9 =
 *   financeiro.patrimonio; o G1 de cada mês = a posição no fim dele; sem filtro de animal nem de propriedade, os itens 12 a 14, o
 *   caixa líquido, o "parcial" e o G8 = financeiro.resultado do período;
 * - a partição do tratamento A: com o filtro de sexo, as fêmeas + os machos + o não atribuído = o valor + o não atribuído sem o
 *   filtro de sexo (a receita, os custos e o resultado; sem pasto nem categoria no filtro, o lado sem o sexo não tem não
 *   atribuído), centavo a centavo, e o não atribuído é o mesmo nos dois lados.
 */
function oraculoDashboard(sis, S, k) {
  if (!S.marco || S.marco > HOJE) return [];
  const out = [];
  const ruim = (cod, msg) => { if (out.length < 4) out.push(falha('DASHBOARD:' + cod, msg)); };
  // O sorteio do passo, determinístico pelo passo e pelo tamanho da base (a reprodução da semente sorteia o mesmo).
  let semente = (k * 7919 + S.t.EVENTOS.length * 104729 + S.t.FINANCEIRO.length * 1299709) % 2147483647 || 1;
  const sorteio = (n) => { semente = (semente * 48271) % 2147483647; return semente % n; };
  const Dp = dataDoCustoPassado(sis, S, k);
  const Df = Dp && sorteio(3) === 0 ? Dp : HOJE;
  const dados = { data_fim: Df };
  const di = sorteio(4);
  if (di === 1) dados.data_inicio = somaDias(Df.slice(0, 8) + '01', -40).slice(0, 8) + '01';
  else if (di === 2) dados.data_inicio = S.marco;
  else if (di === 3) dados.data_inicio = somaDias(S.marco, -45);
  const filtros = {};
  if (S.t.PROPRIEDADES.length && sorteio(4) === 0) filtros.property_id = S.t.PROPRIEDADES[sorteio(S.t.PROPRIEDADES.length)].property_id;
  if (S.t.PASTOS.length && sorteio(3) === 0) filtros.pasture_id = S.t.PASTOS[sorteio(S.t.PASTOS.length)].pasture_id;
  if (sorteio(3) === 0) filtros.sexo = sorteio(2) ? 'F' : 'M';
  if (S.t.CATEGORIAS.length && sorteio(4) === 0) filtros.category_id = S.t.CATEGORIAS[sorteio(S.t.CATEGORIAS.length)].category_id;
  Object.assign(dados, filtros);
  const rot = 'dashboard.obter ' + JSON.stringify(dados);
  const escritas0 = sis.gas.falhas.escritas();
  const dv0 = sis.versao();
  const m = sis.gas.requisicoes.medir(() => sis.api('dashboard.obter', dados));
  if (!m.valor.ok) { ruim('RECUSA', rot + ': ' + m.valor.error.code + ' ' + m.valor.error.message); return out; }
  const repetidas = Object.keys(m.porAba).filter((a) => m.porAba[a] > 1);
  if (m.leituras > 2 || m.gravacoes || m.drive.gravacoes || repetidas.length) ruim('COTA', rot + ': ' + m.leituras + ' leitura(s), ' + m.gravacoes + ' gravação(ões); abas lidas mais de uma vez: ' + repetidas.join(', '));
  const d = m.valor.data;
  const de2 = sis.api('dashboard.obter', dados);
  if (!de2.ok || JSON.stringify(sem(de2.data, ['geradoEm'])) !== JSON.stringify(sem(d, ['geradoEm']))) ruim('PUREZA', rot + ': a segunda leitura não é igual à primeira');
  // R-14.
  Object.keys(d.itens).forEach((ch) => { const x = d.itens[ch]; if ((x.valor === null) !== (x.motivo !== null)) ruim('R14', rot + ': o item ' + ch + ' tem valor ' + JSON.stringify(x.valor) + ' e motivo ' + x.motivo); });
  ['rebanho', 'peso', 'valor_estimado'].forEach((ch) => d.series[ch].pontos.forEach((x) => { if ((x.valor === null) !== (x.motivo !== null)) ruim('R14', rot + ': ' + ch + ' em ' + x.mes + ' tem valor ' + x.valor + ' e motivo ' + x.motivo); }));
  d.series.nascimentos_mortes.pontos.forEach((x) => { if ((x.nascimentos === null) !== (x.motivo !== null)) ruim('R14', rot + ': G6 em ' + x.mes); });
  d.series.receitas_custos.pontos.forEach((x) => { if ((x.receitas === null) !== (x.motivo !== null)) ruim('R14', rot + ': G8 em ' + x.mes); });
  if (d.motivo) {
    if (Object.keys(d.itens).some((ch) => d.itens[ch].valor !== null)) ruim('R14', rot + ': o painel tem o motivo ' + d.motivo + ' e algum item com valor');
    else contar('painel: sem valor antes do marco zero');
  } else {
    const it = d.itens;
    // A posição do rebanho em Df com os mesmos filtros (o número tem uma fonte só).
    const pos = sis.api('inventario.posicao', Object.assign({ data: Df }, filtros));
    if (!pos.ok) ruim('POSICAO', rot + ': a posição foi recusada: ' + pos.error.code);
    else {
      const p = pos.data;
      const a = [it.cabecas.valor, it.machos.valor, it.femeas.valor, it.ua.valor, it.peso_medio.valor, it.peso_vivo_total.valor, JSON.stringify(it.por_categoria.valor)];
      const b = [p.cabecas, p.por_sexo.M, p.por_sexo.F, p.ua.valor, p.peso_medio.valor, p.peso_vivo_total.valor, JSON.stringify(p.por_categoria)];
      if (JSON.stringify(a) !== JSON.stringify(b)) ruim('UMA_FONTE_POSICAO', rot + ': painel ' + JSON.stringify(a).slice(0, 300) + ' × posição ' + JSON.stringify(b).slice(0, 300));
      else contar('painel: itens de posição = inventario.posicao');
    }
    // O G1 do último mês = o item 1; o de um mês do meio = a posição no fim dele.
    const g1 = d.series.rebanho.pontos;
    if (g1[g1.length - 1].valor !== it.cabecas.valor) ruim('G1', rot + ': o G1 do último mês (' + g1[g1.length - 1].valor + ') não é o item 1 (' + it.cabecas.valor + ')');
    const meio = g1[sorteio(g1.length)];
    if (meio.valor !== null) {
      const pm = sis.api('inventario.posicao', Object.assign({ data: meio.data }, filtros));
      if (!pm.ok || pm.data.cabecas !== meio.valor) ruim('G1', rot + ': o G1 de ' + meio.mes + ' (' + meio.valor + ') × a posição em ' + meio.data + ' (' + (pm.ok ? pm.data.cabecas : pm.error.code) + ')');
      else contar('painel: G1 = posição no fim do mês');
    }
    // O item 11 e o G9 = o patrimônio (a série do Financeiro vai até 36 meses).
    const meses = d.periodo.meses;
    const pat = sis.api('financeiro.patrimonio', Object.assign({ data: Df, serie_meses: Math.min(meses, 36) }, filtros));
    if (!pat.ok) ruim('PATRIMONIO', rot + ': o patrimônio foi recusado: ' + pat.error.code);
    else {
      if (it.valor_estimado.valor !== pat.data.estimado.valor || JSON.stringify(it.valor_estimado.cobertura) !== JSON.stringify(pat.data.cobertura)) ruim('UMA_FONTE_PATRIMONIO', rot + ': o valor estimado ' + it.valor_estimado.valor + ' × o patrimônio ' + pat.data.estimado.valor);
      const g9 = d.series.valor_estimado.pontos.slice(-Math.min(meses, 36)).map((x) => [x.mes, x.valor, x.motivo]);
      if (JSON.stringify(g9) !== JSON.stringify(pat.data.serie.map((x) => [x.mes, x.valor, x.motivo]))) ruim('UMA_FONTE_G9', rot + ': o G9 não é a série do patrimônio');
      else contar('painel: item 11 e G9 = financeiro.patrimonio');
    }
    // O financeiro sem filtro de animal nem de propriedade = o resultado gerencial do período.
    if (!filtros.sexo && !filtros.pasture_id && !filtros.category_id && !filtros.property_id) {
      const res = sis.api('financeiro.resultado', { de: d.periodo.inicio_efetivo, ate: Df });
      if (!res.ok) ruim('RESULTADO', rot + ': o resultado foi recusado: ' + res.error.code);
      else {
        const sec = Object.fromEntries(res.data.secoes.map((x) => [x.chave, x]));
        const a = [it.receita_vendas.valor, it.custos_operacionais.valor, it.resultado.valor, it.resultado.caixa_liquido.valor, it.resultado.parcial];
        const b = [sec.RV.total, sec.CT.total + sec.DV.total, res.data.resultado.total, res.data.caixa.periodo.liquido, res.data.parcial ? res.data.parcial.mensagem : null];
        const g8 = d.series.receitas_custos.pontos.filter((x) => x.motivo === null).map((x) => [x.receitas, x.custos]);
        const g8r = res.data.colunas.map((c, i) => [sec.RV.valores[i] + sec.OR.valores[i], sec.CT.valores[i] + sec.DV.valores[i]]);
        if (JSON.stringify(a) !== JSON.stringify(b)) ruim('UMA_FONTE_RESULTADO', rot + ': painel ' + JSON.stringify(a) + ' × resultado ' + JSON.stringify(b));
        else if (JSON.stringify(g8) !== JSON.stringify(g8r)) ruim('UMA_FONTE_G8', rot + ': o G8 não são as colunas do resultado');
        else contar('painel: itens 12 a 14, caixa e G8 = financeiro.resultado');
      }
    }
    // A partição do tratamento A pelo sexo (com os demais filtros e o mesmo período).
    if (!filtros.sexo && sorteio(2) === 0) {
      const lado = (sexo) => sis.api('dashboard.obter', Object.assign({}, dados, { sexo }));
      const f = lado('F');
      const mm = lado('M');
      if (!f.ok || !mm.ok) ruim('RECUSA', rot + ': o painel por sexo foi recusado');
      else {
        ['receita_vendas', 'custos_operacionais', 'resultado'].forEach((ch) => {
          const F = f.data.itens[ch];
          const M = mm.data.itens[ch];
          if (F.valor === null || M.valor === null || it[ch].valor === null) return;
          // Com o pasto ou a categoria já no filtro, o lado sem o sexo também tem o seu não atribuído (a parte sem animal do filtro).
          const base = it[ch].valor + (it[ch].nao_atribuida ? it[ch].nao_atribuida.valor : 0);
          if (F.nao_atribuida.valor !== M.nao_atribuida.valor) ruim('PARTICAO', rot + ': o não atribuído de ' + ch + ' é ' + F.nao_atribuida.valor + ' nas fêmeas e ' + M.nao_atribuida.valor + ' nos machos');
          else if (F.valor + M.valor + F.nao_atribuida.valor !== base) ruim('PARTICAO', rot + ': ' + ch + ': fêmeas ' + F.valor + ' + machos ' + M.valor + ' + não atribuído ' + F.nao_atribuida.valor + ' ≠ ' + base + ' (o valor e o não atribuído sem o sexo)');
          else contar('painel: partição do tratamento A (' + ch + ')');
        });
      }
    }
  }
  if (sis.gas.falhas.escritas() !== escritas0 || sis.versao() !== dv0) ruim('PUREZA', rot + ': a consulta do painel gravou na planilha');
  contar('painel: conferido' + (Df === HOJE ? ' (hoje)' : ' (data passada)'));
  return out;
}

/**
 * Fase 5, relatórios 2 a 9 (CONTRATOS, seção 72): o número de cada relatório tem uma fonte só — a conferência com a tela que já faz
 * a mesma conta, na mesma data, sobre a base sorteada: o Inventário por pasto = os cartões de pasto.listar (cabeças, machos,
 * fêmeas, peso vivo e UA de cada pasto) e as cabeças = a posição do rebanho; o saldo do Histórico de movimentações = as cabeças no
 * fim do período − as da véspera do início (inventario.posicao); os partos, as compras e as vendas = os lançamentos que valem do
 * período (evento.listar), com o custo total de cada compra e o bruto, a receita e as deduções de cada venda do detalhe do evento
 * (evento.obter); hoje, as pesagens de cada animal = a curva de peso da ficha, com o ganho, os dias e o GMD do intervalo; o geral e
 * cada categoria do Desempenho = os indicadores de peso do mesmo período (peso.desempenho).
 */
const totaisDe_ = (p) => Object.fromEntries(p.totais.map((x) => [x.id, x.valor]));
function periodoDe_(S, p) {
  const f = p.filtros.find((x) => x.codigo === 'P').valores;
  return { ini: f.data_inicio < S.marco ? S.marco : f.data_inicio, fim: f.data_fim };
}
function eventosDoPeriodo_(sis, tipo, per) {
  const r = sis.api('evento.listar', { tipo, vigentes: true, de: per.ini, ate: per.fim, por_pagina: 500 });
  return r.ok ? r.data.itens.filter((x) => !x.pre_marco_zero) : null;
}
const ESPECIFICOS_RELATORIO = {
  pastos(sis, S, D, primeira, linhas, ruim) {
    const cartoes = sis.api('pasto.listar', { data: D, incluir_inativos: true });
    const pos = sis.api('inventario.posicao', { data: D });
    if (!cartoes.ok || !pos.ok) { ruim('RECUSA', 'pasto.listar ou inventario.posicao recusados'); return; }
    const porId = new Map(cartoes.data.map((c) => [c.pasture_id, c]));
    for (const l of linhas) {
      if (String(l.chave).indexOf('SEM_PASTO:') === 0) continue;
      const c = porId.get(l.chave);
      const a = [l.valores.cabecas, l.valores.machos, l.valores.femeas, l.valores.peso_kg, l.valores.ua];
      const b = c ? [c.cabecas, c.machos, c.femeas, c.peso_vivo_total.valor, c.ua.valor] : null;
      if (JSON.stringify(a) !== JSON.stringify(b)) { ruim('UMA_FONTE_PASTOS', 'o pasto ' + l.valores.pasto + ' no relatório ' + JSON.stringify(a) + ' × o cartão ' + JSON.stringify(b)); return; }
    }
    const faltam = cartoes.data.filter((c) => c.cabecas > 0 && !linhas.some((l) => l.chave === c.pasture_id));
    if (faltam.length) ruim('UMA_FONTE_PASTOS', 'pastos com cabeças fora do relatório: ' + faltam.map((c) => c.nome).join(', '));
    else if (totaisDe_(primeira).cabecas !== pos.data.cabecas) ruim('UMA_FONTE_PASTOS', 'as cabeças do relatório ' + totaisDe_(primeira).cabecas + ' × a posição ' + pos.data.cabecas);
    else contar('relatórios: pastos × pasto.listar e × posição');
  },
  movimentacoes(sis, S, D, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const vespera = somaDias(per.ini, -1);
    const fim = sis.api('inventario.posicao', { data: per.fim });
    const antes = vespera < S.marco ? { ok: true, data: { cabecas: 0 } } : sis.api('inventario.posicao', { data: vespera });
    if (!fim.ok || !antes.ok) { ruim('RECUSA', 'inventario.posicao recusada'); return; }
    const saldo = totaisDe_(primeira).saldo;
    if (saldo !== fim.data.cabecas - antes.data.cabecas) ruim('SALDO_MOVIMENTACOES', 'o saldo ' + saldo + ' × a posição em ' + per.fim + ' (' + fim.data.cabecas + ') − a de ' + vespera + ' (' + antes.data.cabecas + ')');
    else contar('relatórios: movimentações × posição');
  },
  nascimentos(sis, S, D, primeira, linhas, ruim) {
    const evs = eventosDoPeriodo_(sis, 'NASCIMENTO', periodoDe_(S, primeira));
    if (evs === null) { ruim('RECUSA', 'evento.listar recusado'); return; }
    if (totaisDe_(primeira).partos !== evs.length) ruim('UMA_FONTE_NASCIMENTOS', 'partos ' + totaisDe_(primeira).partos + ' × nascimentos que valem no período ' + evs.length);
    else contar('relatórios: nascimentos × lançamentos');
  },
  compras(sis, S, D, primeira, linhas, ruim) {
    const evs = eventosDoPeriodo_(sis, 'COMPRA', periodoDe_(S, primeira));
    if (evs === null) { ruim('RECUSA', 'evento.listar recusado'); return; }
    const t = totaisDe_(primeira);
    const soma = evs.reduce((s, x) => s + (x.total_value || 0), 0);
    if (t.compras !== evs.length || t.custo_total !== soma) { ruim('UMA_FONTE_COMPRAS', 'compras ' + t.compras + ' e custo ' + t.custo_total + ' × lançamentos ' + evs.length + ' e ' + soma); return; }
    linhas.slice(0, 3).forEach((l) => {
      const o = sis.api('evento.obter', { event_id: l.chave });
      const c = o.ok ? o.data.detalhes.COMPRAS[0] : null;
      const b = c ? [c.qtd_animais, c.valor_animais, c.frete, c.outros_custos, c.valor_total] : null;
      const a = [l.valores.cabecas, l.valores.valor_animais, l.valores.frete, l.valores.outros_custos, l.valores.custo_total];
      if (JSON.stringify(a) !== JSON.stringify(b)) ruim('UMA_FONTE_COMPRAS', 'a compra de ' + l.valores.data + ' ' + JSON.stringify(a) + ' × o detalhe ' + JSON.stringify(b));
    });
    contar('relatórios: compras × lançamentos e detalhe');
  },
  vendas(sis, S, D, primeira, linhas, ruim) {
    const evs = eventosDoPeriodo_(sis, 'VENDA', periodoDe_(S, primeira));
    if (evs === null) { ruim('RECUSA', 'evento.listar recusado'); return; }
    if (totaisDe_(primeira).vendas !== evs.length) { ruim('UMA_FONTE_VENDAS', 'vendas ' + totaisDe_(primeira).vendas + ' × lançamentos ' + evs.length); return; }
    linhas.slice(0, 3).forEach((l) => {
      const o = sis.api('evento.obter', { event_id: l.chave });
      const tv = o.ok ? o.data.totais_venda : null;
      const b = tv ? [tv.valor_bruto, tv.receita, tv.deducoes] : null;
      const a = [l.valores.valor_bruto, l.valores.receita, l.valores.deducoes];
      if (JSON.stringify(a) !== JSON.stringify(b)) ruim('UMA_FONTE_VENDAS', 'a venda de ' + l.valores.data + ' ' + JSON.stringify(a) + ' × o detalhe ' + JSON.stringify(b));
    });
    contar('relatórios: vendas × lançamentos e detalhe');
  },
  pesagens(sis, S, D, primeira, linhas, ruim) {
    if (D !== HOJE) return;
    const per = periodoDe_(S, primeira);
    Array.from(new Set(linhas.map((l) => l.grupo))).slice(0, 2).forEach((id) => {
      const f = sis.api('animal.ficha', { animal_id: id });
      if (!f.ok) { ruim('RECUSA', 'animal.ficha recusada: ' + f.error.code); return; }
      const doAnimal = linhas.filter((l) => l.grupo === id);
      const serie = f.data.peso.serie.filter((x) => x.data >= per.ini && x.data <= per.fim);
      if (JSON.stringify(doAnimal.map((l) => [l.chave, l.valores.peso_kg])) !== JSON.stringify(serie.map((x) => [x.weight_id, x.peso_kg]))) { ruim('UMA_FONTE_PESAGENS', 'as pesagens do animal ' + id + ' × a curva de peso da ficha'); return; }
      doAnimal.filter((l) => l.valores.gmd !== null).forEach((l) => {
        const iv = f.data.peso.intervalos.find((x) => x.weight_ate === l.chave && x.conta);
        if (!iv || iv.gmd_kg_dia !== l.valores.gmd || iv.dias !== l.valores.dias || iv.ganho_kg !== l.valores.ganho_kg) ruim('UMA_FONTE_PESAGENS', 'o GMD da pesagem de ' + l.valores.data + ' do animal ' + id + ' × o intervalo da ficha ' + JSON.stringify(iv || null));
      });
    });
    contar('relatórios: pesagens × curva de peso da ficha');
  },
  desempenho(sis, S, D, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const d = sis.api('peso.desempenho', { de: per.ini, ate: per.fim });
    if (!d.ok) { ruim('RECUSA', 'peso.desempenho recusado: ' + d.error.code); return; }
    const t = totaisDe_(primeira);
    const g = d.data.geral;
    if (JSON.stringify([t.n, t.gmd, t.peso_fim, t.cabecas_fim]) !== JSON.stringify([g.gmd.n, g.gmd.valor, g.peso_medio.valor, g.cabecas])) { ruim('UMA_FONTE_DESEMPENHO', 'o geral ' + JSON.stringify([t.n, t.gmd, t.peso_fim, t.cabecas_fim]) + ' × peso.desempenho ' + JSON.stringify([g.gmd.n, g.gmd.valor, g.peso_medio.valor, g.cabecas])); return; }
    for (const c of d.data.por_categoria) {
      const l = linhas.find((x) => x.chave === (c.category_id || 'SEM_CATEGORIA'));
      const a = l ? [l.valores.cabecas_fim, l.valores.peso_fim, l.valores.gmd, l.valores.n] : null;
      const b = [c.cabecas, c.peso_medio.valor, c.gmd.valor, c.gmd.n];
      if (JSON.stringify(a) !== JSON.stringify(b)) { ruim('UMA_FONTE_DESEMPENHO', 'a categoria ' + c.nome + ' ' + JSON.stringify(a) + ' × peso.desempenho ' + JSON.stringify(b)); return; }
    }
    contar('relatórios: desempenho × peso.desempenho');
  },
  // Fase 5, relatórios 10 a 17 (CONTRATOS, seção 75): cada um × a tela que faz a mesma conta, na mesma data (o fim do período ou D).
  desempenho_pasto(sis, S, D, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const d = sis.api('peso.desempenho', { de: per.ini, ate: per.fim });
    if (!d.ok) { ruim('RECUSA', 'peso.desempenho recusado: ' + d.error.code); return; }
    const comGanho = d.data.por_pasto.filter((x) => x.gmd.n > 0);
    const a = linhas.map((l) => [l.chave, l.valores.n, l.valores.dias, l.valores.ganho_kg, l.valores.gmd]).sort((x, y) => cmp(x[0], y[0]));
    const b = comGanho.map((x) => [x.pasture_id || 'SEM_PASTO', x.gmd.n, x.gmd.dias, x.gmd.ganho_kg, x.gmd.valor]).sort((x, y) => cmp(x[0], y[0]));
    if (JSON.stringify(a) !== JSON.stringify(b)) { ruim('UMA_FONTE_DESEMPENHO_PASTO', 'os pastos ' + JSON.stringify(a).slice(0, 300) + ' × peso.desempenho por pasto ' + JSON.stringify(b).slice(0, 300)); return; }
    const t = totaisDe_(primeira);
    if (t.n !== d.data.geral.gmd.n || t.gmd !== d.data.geral.gmd.valor) ruim('UMA_FONTE_DESEMPENHO_PASTO', 'o geral ' + JSON.stringify([t.n, t.gmd]) + ' × peso.desempenho ' + JSON.stringify([d.data.geral.gmd.n, d.data.geral.gmd.valor]));
    else contar('relatórios: desempenho por pasto × peso.desempenho');
  },
  sanitario(sis, S, D, primeira, linhas, ruim) {
    if (D !== HOJE) return;
    const per = periodoDe_(S, primeira);
    // A ficha de hoje (a do animal no rebanho; a de quem saiu é da data da saída).
    const ids = Array.from(new Set(linhas.map((l) => l.grupo))).filter((id) => (S.animais.get(id) || {}).situacao_cadastral === 'ATIVO').slice(0, 2);
    for (const id of ids) {
      const f = sis.api('animal.ficha', { animal_id: id });
      if (!f.ok) { ruim('RECUSA', 'animal.ficha recusada: ' + f.error.code); return; }
      const doAnimal = linhas.filter((l) => l.grupo === id);
      const itens = f.data.sanitario.itens.filter((x) => x.data >= per.ini && x.data <= per.fim);
      const a = doAnimal.map((l) => [l.chave, l.valores.data, l.valores.produto, l.valores.lote, l.valores.dose, l.valores.unidade, l.valores.fim_carencia, l.valores.custo]).sort((x, y) => cmp(x[0], y[0]));
      const b = itens.map((x) => [x.event_id + '|' + id, x.data, x.nome_produto, x.lote, x.dose, x.dose === null || x.dose === undefined ? null : x.unidade_dose, x.data_fim_carencia, x.custo]).sort((x, y) => cmp(x[0], y[0]));
      if (JSON.stringify(a) !== JSON.stringify(b)) { ruim('UMA_FONTE_SANITARIO', 'as aplicações do animal ' + id + ' ' + JSON.stringify(a).slice(0, 300) + ' × a ficha ' + JSON.stringify(b).slice(0, 300)); return; }
    }
    if (ids.length) contar('relatórios: histórico sanitário × ficha');
  },
  reproducao(sis, S, D, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const ks = ['expostas', 'cobertura_dg', 'prenhez', 'paricao', 'natalidade', 'perda_gestacional', 'desmama', 'mortalidade_ate_desmama', 'iep_dias'];
    const grupos = primeira.subtotais ? primeira.subtotais.grupos : [];
    for (const g of grupos) {
      // A estação de nome único (as de mesmo nome são juntas num subtotal só).
      const ests = (S.t.ESTACOES_MONTA || []).filter((e) => e.nome === g.valor);
      if (ests.length !== 1) continue;
      const r = sis.api('reproducao.indicadores', { estacao_id: ests[0].estacao_id, data: per.fim });
      if (!r.ok) { ruim('RECUSA', 'reproducao.indicadores recusado: ' + r.error.code); return; }
      const ind = r.data.estacao.geral;
      const a = ks.map((k) => { const t = g.totais.find((x) => x.id === k); return t ? [t.valor, t.motivo] : null; });
      const b = ks.map((k) => (k === 'expostas' ? [ind.expostas, null] : [ind[k].valor, ind[k].motivo]));
      if (JSON.stringify(a) !== JSON.stringify(b)) { ruim('UMA_FONTE_REPRODUCAO', 'a estação ' + g.valor + ' ' + JSON.stringify(a) + ' × reproducao.indicadores ' + JSON.stringify(b)); return; }
      contar('relatórios: reprodução × reproducao.indicadores');
    }
  },
  mortalidade(sis, S, D, primeira, linhas, ruim) {
    const f = primeira.filtros.find((x) => x.codigo === 'P').valores;
    const dash = sis.api('dashboard.obter', { data_inicio: f.data_inicio, data_fim: f.data_fim });
    if (!dash.ok) { if (dash.error.code !== 'VALIDATION') ruim('RECUSA', 'dashboard.obter recusado: ' + dash.error.code); return; }
    const t = totaisDe_(primeira);
    const it = dash.data.itens.mortes;
    if (it.valor !== null && t.mortes !== it.valor) { ruim('UMA_FONTE_MORTALIDADE', 'as mortes ' + t.mortes + ' × o item 7 do painel ' + it.valor); return; }
    const porCausa = (primeira.subtotais ? primeira.subtotais.grupos : []).reduce((s, g) => s + (g.totais.find((x) => x.id === 'mortes') || { valor: 0 }).valor, 0);
    if (primeira.subtotais && porCausa !== t.mortes) { ruim('UMA_FONTE_MORTALIDADE', 'as mortes por causa somam ' + porCausa + ' × o total ' + t.mortes); return; }
    // O custo acumulado de quem morreu = o da tela de custos (quem saiu, no fim do período).
    const comCusto = linhas.filter((l) => l.valores.custo_acumulado !== null);
    if (comCusto.length) {
      const per = periodoDe_(S, primeira);
      const ca = sis.api('financeiro.custosAnimal', { visao: 'ANIMAIS', de: per.ini, data: per.fim, situacao: 'SAIRAM' });
      if (!ca.ok) { ruim('RECUSA', 'financeiro.custosAnimal recusado: ' + ca.error.code); return; }
      for (const l of comCusto.slice(0, 3)) {
        const id = String(l.chave).split('|')[1];
        const x = ca.data.itens.find((y) => y.animal_id === id && y.situacao === 'MORTO' && y.saida && y.saida.data === l.valores.data);
        const v = x ? (x.custo_acumulado && typeof x.custo_acumulado === 'object' ? x.custo_acumulado.valor : x.custo_acumulado) : undefined;
        if (v !== l.valores.custo_acumulado) { ruim('UMA_FONTE_MORTALIDADE', 'o custo acumulado do morto ' + l.valores.animal + ' ' + l.valores.custo_acumulado + ' × a tela de custos ' + v); return; }
      }
    }
    contar('relatórios: mortalidade × painel e custos');
  },
  custos_animal(sis, S, D, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const t = sis.api('financeiro.custosAnimal', { visao: 'ANIMAIS', de: per.ini, data: per.fim, situacao: 'TODOS' });
    if (!t.ok) { ruim('RECUSA', 'financeiro.custosAnimal recusado: ' + t.error.code); return; }
    const a = linhas.map((l) => { const v = l.valores; return [l.chave, v.dias, v.aquisicao, v.sanitario, v.alimentacao, v.custeio, v.custo_acumulado, v.custo_diario, v.receitas, v.despesas_venda, v.resultado]; }).sort((x, y) => cmp(x[0], y[0]));
    const b = t.data.itens.map((x) => [x.chave, x.dias, x.aquisicao, x.sanitario, x.alimentacao, x.custeio, x.custo_acumulado, x.custo_diario.valor, x.receitas, x.despesas_venda, x.resultado.valor]).sort((x, y) => cmp(x[0], y[0]));
    if (JSON.stringify(a) !== JSON.stringify(b)) { const i = a.findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(b[j])); ruim('UMA_FONTE_CUSTOS_ANIMAL', a.length + ' × ' + b.length + ' passagens; a primeira diferente: ' + JSON.stringify(a[i]) + ' × a tela ' + JSON.stringify(b[i])); return; }
    const tt = totaisDe_(primeira);
    const ta = [tt.aquisicao, tt.custeio, tt.custo_acumulado, tt.receitas, tt.resultado, tt.custeio_nao_alocado];
    const tb = [t.data.totais.aquisicao.valor, t.data.totais.custeio, t.data.totais.custo_acumulado.valor, t.data.totais.receitas, t.data.totais.resultado, t.data.custeio_nao_alocado.valor];
    if (JSON.stringify(ta) !== JSON.stringify(tb)) ruim('UMA_FONTE_CUSTOS_ANIMAL', 'os totais ' + JSON.stringify(ta) + ' × a tela ' + JSON.stringify(tb));
    else contar('relatórios: custos por animal × financeiro.custosAnimal');
  },
  custos_pasto(sis, S, D, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const t = sis.api('financeiro.custosAnimal', { visao: 'PASTOS', de: per.ini, data: per.fim });
    if (!t.ok) { ruim('RECUSA', 'financeiro.custosAnimal (pastos) recusado: ' + t.error.code); return; }
    const a = linhas.map((l) => { const v = l.valores; return [l.chave, v.area_ha, v.animais_dia, v.valor, v.alocado, v.nao_alocado, v.custo_ha, v.custo_animal_dia]; }).sort((x, y) => cmp(x[0], y[0]));
    const b = [];
    t.data.pastos.forEach((p) => {
      if (!p.contas.length) b.push([p.pasture_id + '|', p.area_hectares, p.animais_dia, 0, 0, 0, p.custo_ha.valor, p.custo_animal_dia.valor]);
      p.contas.forEach((c) => b.push([p.pasture_id + '|' + (c.conta_id || '-'), p.area_hectares, p.animais_dia, c.valor, c.alocado, c.nao_alocado, c.custo_ha, c.custo_animal_dia]));
    });
    b.sort((x, y) => cmp(x[0], y[0]));
    if (JSON.stringify(a) !== JSON.stringify(b)) { const i = a.findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(b[j])); ruim('UMA_FONTE_CUSTOS_PASTO', a.length + ' × ' + b.length + ' linhas; a primeira diferente: ' + JSON.stringify(a[i]) + ' × a tela ' + JSON.stringify(b[i])); return; }
    const tt = totaisDe_(primeira);
    const tl = t.data.total;
    const ta = [tt.valor, tt.alocado, tt.nao_alocado, tt.area_ha, tt.animais_dia, tt.custo_ha, tt.custo_animal_dia];
    const tb = [tl.custo, tl.alocado, tl.nao_alocado, tl.area_hectares, tl.animais_dia, tl.custo_ha, tl.custo_animal_dia];
    if (JSON.stringify(ta) !== JSON.stringify(tb)) ruim('UMA_FONTE_CUSTOS_PASTO', 'os totais ' + JSON.stringify(ta) + ' × a tela ' + JSON.stringify(tb));
    else contar('relatórios: custos por pasto × financeiro.custosAnimal (pastos)');
  },
  fluxo_financeiro(sis, S, D, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const t = sis.api('financeiro.fluxoCaixa', { data: per.fim, de: per.ini, ate: per.fim, agrupar: 'MES' });
    if (!t.ok) { ruim('RECUSA', 'financeiro.fluxoCaixa recusado: ' + t.error.code); return; }
    const a = linhas.map((l) => { const v = l.valores; return [v.mes, v.recebido, v.pago, v.a_receber, v.a_pagar, v.vencido_receber, v.vencido_pagar, v.liquido, v.acumulado]; });
    const b = t.data.periodos.map((p) => [p.rotulo, p.realizado.entradas, p.realizado.saidas, p.previsto.entradas, p.previsto.saidas, p.vencidos.a_receber, p.vencidos.a_pagar, p.liquido, p.acumulado]);
    if (JSON.stringify(a) !== JSON.stringify(b)) { const i = a.findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(b[j])); ruim('UMA_FONTE_FLUXO', a.length + ' × ' + b.length + ' meses; o primeiro diferente: ' + JSON.stringify(a[i]) + ' × a tela ' + JSON.stringify(b[i])); return; }
    // O saldo no fim de cada mês passado e, no total, o da data; sem o saldo inicial, vazio nos dois.
    const meses = t.data.periodos;
    const ruins = linhas.filter((l, i) => meses[i].fim < per.fim && l.valores.saldo !== meses[i].saldo_fim);
    if (ruins.length) { ruim('UMA_FONTE_FLUXO', 'o saldo de ' + ruins[0].valores.mes + ' ' + ruins[0].valores.saldo + ' × a tela'); return; }
    if (totaisDe_(primeira).saldo !== t.data.saldo.valor) { ruim('UMA_FONTE_FLUXO', 'o saldo ' + totaisDe_(primeira).saldo + ' × a tela na data ' + t.data.saldo.valor); return; }
    contar('relatórios: fluxo financeiro × financeiro.fluxoCaixa');
    // E a conciliação (07, 2.1, a visão do caixa; CONTRATOS, seção 75): o recebido e o pago de cada mês inteiro do período = o caixa
    // do mês na conciliação pedida no fim do período (o mês que começa antes do início do período, cortado, fica de fora). Uma vez por
    // passo (hoje): a conciliação confere a identidade mês a mês.
    if (D !== HOJE) return;
    const c = sis.api('financeiro.conciliacao', { ate: per.fim });
    if (!c.ok) { ruim('RECUSA', 'financeiro.conciliacao recusada: ' + c.error.code); return; }
    const porMes = new Map(c.data.meses.map((x) => [x.mes + '-01', x.caixa]));
    const difs = linhas.filter((l) => l.chave >= per.ini && /-01$/.test(l.chave)).filter((l) => {
      const x = porMes.get(l.chave) || { entradas: 0, saidas: 0 };
      return l.valores.recebido !== x.entradas || l.valores.pago !== x.saidas;
    });
    if (difs.length) ruim('UMA_FONTE_FLUXO', 'o caixa de ' + difs[0].valores.mes + ' [' + difs[0].valores.recebido + ', ' + difs[0].valores.pago + '] × a conciliação ' + JSON.stringify(porMes.get(difs[0].chave) || null));
    else contar('relatórios: fluxo financeiro × financeiro.conciliacao');
  },
  patrimonio(sis, S, D, primeira, linhas, ruim) {
    const t = sis.api('financeiro.patrimonio', { data: D });
    if (!t.ok) { ruim('RECUSA', 'financeiro.patrimonio recusado: ' + t.error.code); return; }
    const a = linhas.map((l) => [l.chave, l.valores.cabecas, l.valores.estimado, l.valores.cobertura_pct]).sort((x, y) => cmp(x[0], y[0]));
    const b = t.data.por_categoria.map((g) => [g.chave || 'SEM_CATEGORIA', g.cabecas, g.valor, g.pct]).sort((x, y) => cmp(x[0], y[0]));
    if (JSON.stringify(a) !== JSON.stringify(b)) { ruim('UMA_FONTE_PATRIMONIO', 'as categorias ' + JSON.stringify(a).slice(0, 300) + ' × a tela ' + JSON.stringify(b).slice(0, 300)); return; }
    const tt = totaisDe_(primeira);
    const ta = [tt.estimado, tt.cobertura_pct, tt.custo, tt.negociado];
    const tb = [t.data.estimado.valor, t.data.cobertura.pct, t.data.custo.valor, t.data.negociado.valor];
    if (JSON.stringify(ta) !== JSON.stringify(tb)) ruim('UMA_FONTE_PATRIMONIO', 'os totais ' + JSON.stringify(ta) + ' × a tela ' + JSON.stringify(tb));
    else contar('relatórios: patrimônio × financeiro.patrimonio');
  },
};

/**
 * Fase 5, base (CONTRATOS, seção 71): os relatórios do catálogo (relatorio.catalogo) hoje e numa data dos fatos, depois de todo
 * passo que gravou, com os oráculos de tests/apoio-relatorios.js: os totais = a conta das linhas de todas as páginas pela regra de
 * cada total (sem zero inventado); as páginas de outro tamanho, juntas, = a consulta inteira (mesmas linhas, mesma ordem, os mesmos
 * totais em toda página); a consulta não grava (nenhuma escrita, a versão dos dados igual) e cada página custa no máximo 2
 * leituras da Sheets API, com cada aba lida no máximo uma vez. No Inventário atual, também: as linhas = os animais no rebanho ao
 * fim do dia pelo replay independente (`presenca`), cada um no pasto do replay, e os totais (cabeças, peso vivo, UA) = os da
 * posição do rebanho na mesma data (inventario.posicao: o número tem uma fonte só). Desde a E5.3, a exportação XLSX ou PDF de um
 * relatório por passo × relatorio.obter (oráculo 7).
 */
function oraculoRelatorios(sis, S, k) {
  if (!S.marco || S.marco > HOJE) return [];
  const out = [];
  const ruim = (cod, msg) => { if (out.length < 4) out.push(falha('RELATORIO:' + cod, msg)); };
  const cat = sis.api('relatorio.catalogo', {});
  if (!cat.ok) return [falha('RELATORIO:CATALOGO', 'o catálogo foi recusado: ' + JSON.stringify(cat.error).slice(0, 400))];
  const max = cat.data.tamanho.maximo;
  const datas = [HOJE];
  const Dp = dataDoCustoPassado(sis, S, k);
  if (Dp && Dp !== HOJE) datas.push(Dp);
  const escritas0 = sis.gas.falhas.escritas();
  const dv0 = sis.versao();
  cat.data.relatorios.forEach((def) => {
    datas.forEach((D, iD) => {
      if (D !== HOJE && !def.datado) return;
      const filtros = def.datado === 'D' ? { data: D } : def.datado === 'P' ? { data_fim: D } : {};
      const rot = def.id + ' em ' + D;
      const paginas = [];
      for (let p = 1; !paginas.length || p <= paginas[0].n_paginas; p++) {
        const m = sis.gas.requisicoes.medir(() => sis.api('relatorio.obter', { id: def.id, filtros, pagina: p, tamanho: max }));
        if (!m.valor.ok) { ruim('RECUSA', rot + ', página ' + p + ': ' + m.valor.error.code + ' ' + m.valor.error.message); return; }
        paginas.push(m.valor.data);
        const repetidas = Object.keys(m.porAba).filter((a) => m.porAba[a] > 1);
        if (m.leituras > 2 || m.gravacoes || m.drive.gravacoes || repetidas.length) ruim('COTA', rot + ', página ' + p + ': ' + m.leituras + ' leitura(s), ' + m.gravacoes + ' gravação(ões); abas lidas mais de uma vez: ' + repetidas.join(', '));
      }
      const primeira = paginas[0];
      const linhas = paginas.flatMap((x) => x.linhas);
      R.oraculoTotais(primeira, linhas).forEach((x) => ruim('TOTAIS', rot + ': ' + x));
      paginas.forEach((x, i) => { if (JSON.stringify(x.totais) !== JSON.stringify(primeira.totais) || x.n_linhas !== primeira.n_linhas || x.pagina !== i + 1) ruim('PAGINAS', rot + ': a página ' + (i + 1) + ' trouxe outros totais ou outro número de linhas'); });
      // As páginas de outro tamanho (2 a 4 páginas), num dos dois dias, pela vez do passo.
      if (iD === k % datas.length && linhas.length > 1) {
        const t = Math.max(1, Math.ceil(linhas.length / (2 + (k % 3))));
        const juntas = [];
        let nP = 1;
        for (let p = 1; p <= nP; p++) {
          const r = sis.api('relatorio.obter', { id: def.id, filtros, pagina: p, tamanho: t });
          if (!r.ok) { ruim('RECUSA', rot + ', página ' + p + ' de ' + t + ': ' + r.error.code); return; }
          nP = r.data.n_paginas;
          if (JSON.stringify(r.data.totais) !== JSON.stringify(primeira.totais)) ruim('PAGINAS', rot + ': os totais da página ' + p + ' de ' + t + ' linhas não são os da consulta inteira');
          juntas.push(...r.data.linhas);
        }
        if (JSON.stringify(juntas) !== JSON.stringify(linhas)) ruim('PAGINAS', rot + ': as páginas de ' + t + ' linha(s), juntas, não dão as linhas da consulta inteira na mesma ordem (' + juntas.length + ' × ' + linhas.length + ')');
        else contar('relatórios: paginação conferida');
      }
      if (def.id === 'inventario') {
        const esperado = [];
        S.animais.forEach((a, id) => {
          if (a.situacao_cadastral === 'EXTERNO') return;
          const pr = presenca(S, id, D);
          if (pr.fim) esperado.push(id + '@' + ((S.t.PASTOS.find((x) => x.pasture_id === pr.pasto) || {}).nome || '-'));
        });
        const obtido = linhas.map((l) => l.chave + '@' + (l.valores.pasto || '-'));
        if (JSON.stringify(obtido.slice().sort()) !== JSON.stringify(esperado.sort())) ruim('INVENTARIO_REPLAY', rot + ': o relatório tem ' + obtido.length + ' linha(s) e o replay ' + esperado.length + ' animal(is) no rebanho (' + JSON.stringify(obtido.filter((x) => esperado.indexOf(x) < 0).concat(['×'], esperado.filter((x) => obtido.indexOf(x) < 0))).slice(0, 300) + ')');
        const codigos = linhas.map((l) => l.valores.codigo);
        if (JSON.stringify(codigos) !== JSON.stringify(codigos.slice().sort())) ruim('ORDEM', rot + ': as linhas não estão na ordem do código do animal');
        const pos = sis.api('inventario.posicao', { data: D });
        const tot = Object.fromEntries(primeira.totais.map((x) => [x.id, x.valor]));
        if (!pos.ok) ruim('POSICAO', rot + ': a posição foi recusada: ' + pos.error.code);
        else if (tot.cabecas !== pos.data.cabecas || tot.peso_kg !== pos.data.peso_vivo_total.valor || tot.ua !== pos.data.ua.valor) ruim('UMA_FONTE', rot + ': os totais do relatório ' + JSON.stringify(tot) + ' × a posição do rebanho ' + JSON.stringify([pos.data.cabecas, pos.data.peso_vivo_total.valor, pos.data.ua.valor]));
        else contar('relatórios: inventário × replay e × posição do rebanho' + (D === HOJE ? ' (hoje)' : ' (data passada)'));
      }
      if (!primeira.motivo && ESPECIFICOS_RELATORIO[def.id]) ESPECIFICOS_RELATORIO[def.id](sis, S, D, primeira, linhas, (cod, msg) => ruim(cod, rot + ': ' + msg));
      contar('relatórios: ' + def.id + ' conferido');
    });
  });
  if (sis.gas.falhas.escritas() !== escritas0 || sis.versao() !== dv0) ruim('PUREZA', 'a consulta dos relatórios gravou na planilha (' + (sis.gas.falhas.escritas() - escritas0) + ' escrita(s); versão dos dados ' + dv0 + ' → ' + sis.versao() + ')');
  // Fase 5, E5.3 (CONTRATOS, seção 74): a exportação de um relatório por passo (a vez do passo escolhe o relatório e o formato,
  // XLSX e PDF alternados) × relatorio.obter, pelo oráculo 7 de tests/apoio-relatorios.js: o arquivo na pasta Exportações com as
  // linhas, as colunas tipadas, os totais, o cabeçalho e o saneamento; a temporária na lixeira; a planilha-banco intacta; o
  // orçamento de leituras e gravações. Depois da conferência de pureza acima (a gravação do XLSX é na planilha temporária).
  const defs = cat.data.relatorios;
  if (defs.length) {
    const def = defs[k % defs.length];
    const formato = Math.floor(k / defs.length) % 2 ? 'PDF' : 'XLSX';
    const r = sis.api('relatorio.obter', { id: def.id, filtros: {}, tamanho: max });
    if (!r.ok) ruim('RECUSA', 'exportação ' + def.id + ': relatorio.obter recusado: ' + r.error.code);
    else {
      const linhas = r.data.linhas.slice();
      for (let p = 2; p <= r.data.n_paginas; p++) linhas.push(...sis.api('relatorio.obter', { id: def.id, filtros: {}, pagina: p, tamanho: max }).data.linhas);
      R.oraculoExportacao(sis, def.id, {}, r.data, linhas, { formatos: [formato] }).forEach((x) => ruim('EXPORTACAO', def.id + ' ' + x));
      contar('relatórios: exportação ' + formato + ' × obter');
    }
  }
  return out;
}

// ================================================================== fuzz das Fases 1 a 5, passada 1 ====
/**
 * Fuzz das Fases 1 a 5, passada 1 (CONTRATOS, seção 80): o modelo do painel escrito aqui, sobre as linhas cruas, sem o código do
 * servidor — a presença em D pelo replay (`presenca`), a categoria em D (o perfil do animal na data: castração, partos, crias,
 * reclassificação e correção de cadastro, contra as regras das categorias ativas pela prioridade), o peso vigente em D (a última
 * pesagem até D dentro da validade; vencida, o maior entre ela e o de referência da categoria; sem pesagem, o de referência), a
 * composição (cabeças, sexo, peso vivo, peso médio e UA, somados na ordem do código, com a regra de arredondamento única), os
 * fluxos do período (nascimentos, compras, vendas, mortes, descartes e baixas na contagem, com o pasto e a propriedade do dia e
 * o valor pelas alocações do lançamento principal no rateio que vale no fim do período) e o recorte do resultado gerencial com
 * os filtros (Pr pela propriedade gravada no lançamento; Pa, S e C pelas alocações aos animais do filtro na data de competência,
 * repartidas pelo maior resto; o custo de aquisição de quem saiu; o "parcial" de quem saiu sem custo; o caixa sem tratamento A).
 * Os oráculos que o usam, a cada poucos passos e no fim de cada semente: o painel com filtros sorteados × o modelo; os 17
 * relatórios com filtros sorteados (totais, páginas, CSV, exportação, pureza, cota e a fonte única com os filtros); os alertas
 * consolidados × as condições do modelo (carência, vencidos, rateio desatualizado); a cota de leitura de cada consulta.
 */
const GRUPOS_CUSTEIO_MODELO = ['CUSTO_DIRETO', 'CUSTO_OPERACIONAL', 'DESPESA_ADMINISTRATIVA'];
const ETIQUETA_PAINEL = { SEXO: 'todos os sexos', PASTO: 'todos os pastos', CATEGORIA: 'todas as categorias', ALOCACOES: 'pelas alocações aos animais do filtro' };
const vazioF5 = (v) => v === null || v === undefined || v === '';
/** O animal que vale (o cadastro sem situação, o pendente e o anulado não contam), ou null. */
function animalQueVale(S, id) {
  const a = S.animais.get(id);
  return a && !vazioF5(a.situacao_cadastral) && a.situacao_cadastral !== 'PENDENTE' && a.situacao_cadastral !== 'ANULADO' ? a : null;
}
/** O parâmetro tipado: a linha de CONFIGURACOES ou o padrão da semente do código; vazio → null; NUMERO → número. */
function parametroModelo(sis, S, chave) {
  if (!sis.sementesConfig) sis.sementesConfig = js(sis.G.Schema.SEMENTES.CONFIGURACOES);
  const s = sis.sementesConfig.find((x) => x.chave === chave);
  const bruto = S.config.has(chave) ? S.config.get(chave) : s ? s.padrao : null;
  if (vazioF5(bruto) || String(bruto).trim() === '') return null;
  return s && s.tipo === 'NUMERO' ? Number(String(bruto).trim()) : bruto;
}
const posMaiorIgualF5 = (a, b) => a[0] > b[0] || (a[0] === b[0] && a[1] >= b[1]);
/** Os índices do modelo do painel, uma vez por estado. */
function indiceF5(S) {
  if (S._f5) return S._f5;
  const pos = (eventId) => { const e = S.ev.get(eventId); return e ? [S.raiz(e) || 0, e.event_seq || 0] : [0, 0]; };
  const lista = (m, k) => m.get(k) || m.set(k, []).get(k);
  const criacao = new Map();
  const castracao = new Map();
  S.t.EVENTO_ANIMAIS.forEach((l) => {
    if (!S.vig.get(l.event_id)) return;
    const e = S.ev.get(l.event_id);
    if (!e) return;
    if (l.atributos_iniciais_json) {
      const o = pos(l.event_id);
      const c = criacao.get(l.animal_id);
      if (!c || o[0] > c.o[0] || (o[0] === c.o[0] && o[1] > c.o[1])) criacao.set(l.animal_id, { o, atr: l.atributos_iniciais_json });
    }
    if (e.event_type === 'CASTRACAO' && (!castracao.has(l.animal_id) || e.event_date < castracao.get(l.animal_id))) castracao.set(l.animal_id, e.event_date);
  });
  const correcoes = new Map();
  const reclass = new Map();
  (S.t.AJUSTES || []).forEach((x) => {
    if (!vazioF5(x.event_id) && !S.vig.get(x.event_id)) return;
    if (x.tipo_ajuste === 'CORRECAO_CADASTRO' && (x.campo === 'castrado' || x.campo === 'reprodutor')) {
      const k = x.animal_id + '|' + x.campo;
      const o = pos(x.event_id);
      if (!correcoes.has(k) || posMaiorIgualF5(o, correcoes.get(k).o)) correcoes.set(k, { o, valor: x.valor_novo });
    }
    const e = S.ev.get(x.event_id);
    if (x.tipo_ajuste === 'RECLASSIFICACAO' && e) lista(reclass, x.animal_id).push({ data: e.event_date, o: [S.raiz(e), e.event_seq], valor: x.valor_novo });
  });
  const partos = new Map();
  (S.t.REPRODUCAO || []).forEach((r) => { if (r.tipo_evento === 'PARTO' && (vazioF5(r.event_id) || S.vig.get(r.event_id))) lista(partos, r.animal_id).push(r.data); });
  const filhos = new Map();
  S.animais.forEach((a, id) => { if (!vazioF5(a.mae_id) && animalQueVale(S, id)) lista(filhos, a.mae_id).push(a.data_nascimento || null); });
  const pesagens = new Map();
  (S.t.PESAGENS || []).forEach((p) => {
    if ((!vazioF5(p.event_id) && !S.vig.get(p.event_id)) || typeof p.peso_kg !== 'number') return;
    lista(pesagens, p.animal_id).push({ data: p.data_pesagem, kg: p.peso_kg, metodo: p.metodo, o: pos(p.event_id) });
  });
  const ativas = S.t.CATEGORIAS.filter((c) => c.ativo !== false).map((c, i) => ({ c, i }))
    .sort((x, y) => { const a = vazioF5(x.c.prioridade); const b = vazioF5(y.c.prioridade); if (a !== b) return a ? 1 : -1; if (!a && x.c.prioridade !== y.c.prioridade) return x.c.prioridade < y.c.prioridade ? -1 : 1; return x.i - y.i; })
    .map((x) => x.c);
  const base = (id, campo) => {
    const c = criacao.get(id);
    let v = c ? c.atr[campo] : null;
    const corr = correcoes.get(id + '|' + campo);
    if (corr) v = corr.valor;
    return v === true || v === 'S';
  };
  S._f5 = {
    castracao, reclass, partos, filhos, pesagens, ativas, base,
    catPorId: new Map(S.t.CATEGORIAS.map((c) => [c.category_id, c])), pastoPorId: new Map(S.t.PASTOS.map((p) => [p.pasture_id, p])),
    memoCat: new Map(), memoPres: new Map(),
  };
  return S._f5;
}
function casaCategoriaModelo(c, p, idade) {
  if (c.sexo_aplicavel !== 'AMBOS' && c.sexo_aplicavel !== p.sexo) return false;
  const min = vazioF5(c.idade_minima_meses) ? null : c.idade_minima_meses;
  const max = vazioF5(c.idade_maxima_meses) ? null : c.idade_maxima_meses;
  if (idade === null) { if (min !== null || max !== null) return false; } else if ((min !== null && idade < min) || (max !== null && idade >= max)) return false;
  switch (c.condicao) {
    case 'CASTRADO': return p.castrado === true;
    case 'INTEIRO': return p.castrado !== true;
    case 'REPRODUTOR': return p.reprodutor === true;
    case 'NAO_REPRODUTOR': return p.reprodutor !== true;
    case 'PARIDA': return p.parida === true;
    case 'NAO_PARIDA': return p.parida !== true;
    default: return true;
  }
}
/** A categoria do animal em D pelo modelo (a linha de CATEGORIAS) ou null (sem categoria). */
function categoriaModelo(S, id, D) {
  const I = indiceF5(S);
  const k = id + '|' + D;
  if (I.memoCat.has(k)) return I.memoCat.get(k);
  const a = S.animais.get(id);
  let out = null;
  if (a) {
    let rc = null;
    (I.reclass.get(id) || []).forEach((x) => { if (x.data <= D && (!rc || x.data > rc.data || (x.data === rc.data && posMaiorIgualF5(x.o, rc.o)))) rc = x; });
    const manual = rc && !vazioF5(rc.valor) ? I.catPorId.get(rc.valor) || null : null;
    if (manual) out = manual;
    else {
      const idade = vazioF5(a.data_nascimento) ? null : mesesDe(a.data_nascimento, D);
      if (idade === null || idade >= 0) {
        const macho = a.sexo === 'M';
        let castrado = macho ? a.castrado === true : null;
        let reprodutor = macho ? a.reprodutor === true : null;
        if (macho && I.castracao.has(id) && I.castracao.get(id) > D) { castrado = I.base(id, 'castrado'); reprodutor = castrado ? false : I.base(id, 'reprodutor'); }
        const parida = a.sexo === 'F' && ((typeof a.partos_previos === 'number' && a.partos_previos >= 1) || (I.partos.get(id) || []).some((d) => d <= D) || (I.filhos.get(id) || []).some((n) => vazioF5(n) || n <= D));
        const perfil = { sexo: a.sexo, castrado, reprodutor, parida };
        out = I.ativas.find((c) => casaCategoriaModelo(c, perfil, idade)) || null;
      }
    }
  }
  I.memoCat.set(k, out);
  return out;
}
/** O peso vigente em D pelo modelo: {kg, situacao (PESADO, ESTIMATIVA_VISUAL, PESAGEM_VENCIDA, SEM_PESAGEM, SEM_PESO)}. */
function pesoVigenteModelo(sis, S, id, D, cat) {
  let ult = null;
  (indiceF5(S).pesagens.get(id) || []).forEach((p) => { if (p.data <= D && (!ult || p.data > ult.data || (p.data === ult.data && posMaiorIgualF5(p.o, ult.o)))) ult = p; });
  const ref = cat && typeof cat.peso_referencia_kg === 'number' ? cat.peso_referencia_kg : null;
  const validade = parametroModelo(sis, S, 'peso_validade_dias');
  if (ult && (typeof validade !== 'number' || diasEntre(ult.data, D) <= validade)) return { kg: ult.kg, situacao: ult.metodo === 'ESTIMATIVA_VISUAL' ? 'ESTIMATIVA_VISUAL' : 'PESADO' };
  if (ult) return { kg: ref !== null && ref > ult.kg ? ref : ult.kg, situacao: 'PESAGEM_VENCIDA' };
  if (ref !== null) return { kg: ref, situacao: 'SEM_PESAGEM' };
  return { kg: null, situacao: 'SEM_PESO' };
}
/** A propriedade do lugar: a do pasto; sem pasto, a do evento que pôs o animal lá. */
function propriedadeModelo(S, pasto, eventId) {
  const p = pasto ? indiceF5(S).pastoPorId.get(pasto) : null;
  if (p) return vazioF5(p.property_id) ? null : p.property_id;
  const e = eventId ? S.ev.get(eventId) : null;
  return e && !vazioF5(e.property_id) ? e.property_id : null;
}
/**
 * Fuzz das Fases 1 a 5, passada 2 (CONTRATOS, seção 81): o lugar do animal num dia pelo replay — o pasto antes da saída do dia
 * (`presenca.pastoDia`; com `fimDoDia`, o do fim do dia quando ele está no rebanho no fim dele) e a propriedade dele (a do pasto;
 * sem pasto, a do evento da última entrada até o dia).
 */
function lugarNoDiaModelo(S, id, d, fimDoDia) {
  const p = presenca(S, id, d);
  const pasto = (fimDoDia && p.fim ? p.pasto : p.pastoDia) || null;
  const entrada = S.linhasDe(id).filter((l) => l.efeito === 1 && l.data <= d).pop();
  return { pasto, prop: propriedadeModelo(S, pasto, entrada ? entrada.ev : null) };
}
/** As negociações (COMPRAS ou VENDAS) dos eventos que valem em [ini, fim], com a propriedade e o parceiro do evento. */
function negociacoesModelo(S, tabela, per, f) {
  return (S.t[tabela] || []).filter((row) => {
    const e = S.ev.get(row.event_id);
    if (!e || !S.vig.get(row.event_id) || e.event_date < per.ini || e.event_date > per.fim) return false;
    if (!vazioF5(f.property_id) && e.property_id !== f.property_id) return false;
    return vazioF5(f.partner_id) || e.partner_id === f.partner_id;
  });
}
/**
 * O G5 pelo modelo (passada 2): a média das pesagens individuais de cada mês de [ini, fim] (balança; fita só com `gmd_aceita_fita`; a
 * última de cada animal em cada dia), dos animais que valem com o sexo do cadastro, e o pasto, a propriedade e a categoria do dia da
 * pesagem (07, seção 9: no fluxo, o lugar da data do evento — na saída, o de origem: o pasto antes da saída do dia); o mês com n
 * abaixo de `indicador_n_minimo` fica sem valor (DADOS_INSUFICIENTES). → {aaaa-mm: [valor, motivo, n]}.
 */
function evolucaoPesoModelo(sis, S, ini, fim, f) {
  const nMin = paramNum(S, 'indicador_n_minimo', 5);
  const porAnimal = new Map();
  pesagensIndividuaisTodas(S).forEach((p) => {
    if (p.data_pesagem < ini || p.data_pesagem > fim) return;
    (porAnimal.get(p.animal_id) || porAnimal.set(p.animal_id, []).get(p.animal_id)).push(p);
  });
  const mensal = new Map();
  porAnimal.forEach((ps, id) => {
    const a = animalQueVale(S, id);
    if (!a || a.situacao_cadastral === 'EXTERNO' || (!vazioF5(f.sexo) && a.sexo !== f.sexo)) return;
    const serie = ps.map((p) => { const e = S.ev.get(p.event_id); return { p, data: p.data_pesagem, raiz: e ? S.raiz(e) : 0, seq: e ? e.event_seq : 0 }; })
      .sort((x, y) => cmp(x.data, y.data) || x.raiz - y.raiz || x.seq - y.seq || cmp(x.p.weight_id, y.p.weight_id));
    const dias = [];
    serie.forEach((x) => { if (dias.length && dias[dias.length - 1].data === x.data) dias[dias.length - 1] = x; else dias.push(x); });
    dias.forEach((x) => {
      if (!vazioF5(f.pasture_id) || !vazioF5(f.property_id)) {
        const lg = lugarNoDiaModelo(S, id, x.data, false);
        if ((!vazioF5(f.pasture_id) && lg.pasto !== f.pasture_id) || (!vazioF5(f.property_id) && lg.prop !== f.property_id)) return;
      }
      if (!vazioF5(f.category_id)) { const c = categoriaModelo(S, id, x.data); if (!c || c.category_id !== f.category_id) return; }
      const m = x.data.slice(0, 7);
      const g = mensal.get(m) || mensal.set(m, { soma: 0, n: 0 }).get(m);
      g.soma += x.p.peso_kg;
      g.n++;
    });
  });
  const out = {};
  mesesEntre(ini, fim).forEach((m) => { const g = mensal.get(m) || { soma: 0, n: 0 }; const v = g.n >= nMin ? R.arred(g.soma / g.n, 1) : null; out[m] = [v, v === null ? 'DADOS_INSUFICIENTES' : null, g.n]; });
  return out;
}
/** As pesagens individuais vigentes de todos os animais (balança; fita só com `gmd_aceita_fita`), uma vez por estado. */
function pesagensIndividuaisTodas(S) {
  if (S._indiv) return S._indiv;
  const fita = S.config.get('gmd_aceita_fita') === 'S' || S.config.get('gmd_aceita_fita') === true;
  S._indiv = (S.t.PESAGENS || []).filter((p) => S.vig.get(p.event_id) && typeof p.peso_kg === 'number' && /^\d{4}-\d{2}-\d{2}$/.test(p.data_pesagem || '') && (p.metodo === 'BALANCA' || (fita && p.metodo === 'FITA')));
  return S._indiv;
}
/** Os animais no rebanho ao fim do dia D pelo replay, na ordem do código: [{id, a, pasto, prop}]. */
function presentesModelo(S, D) {
  const I = indiceF5(S);
  if (I.memoPres.has(D)) return I.memoPres.get(D);
  const out = [];
  S.animais.forEach((a, id) => {
    if (a.situacao_cadastral === 'EXTERNO' || !animalQueVale(S, id)) return;
    const p = presenca(S, id, D);
    if (!p.fim) return;
    const entrada = S.linhasDe(id).filter((l) => l.efeito === 1 && l.data <= D).pop();
    out.push({ id, a, pasto: p.pasto || null, prop: propriedadeModelo(S, p.pasto, entrada ? entrada.ev : null) });
  });
  out.sort((x, y) => cmp(x.a.codigo_interno || '', y.a.codigo_interno || ''));
  I.memoPres.set(D, out);
  return out;
}
/** O item casa com os filtros em D (menos os de `ignorar`): sexo do cadastro, pasto e propriedade do item, categoria em D. */
function casaModelo(S, f, x, D, ignorar) {
  const usa = (k) => !vazioF5(f[k]) && !(ignorar && ignorar.indexOf(k) >= 0);
  if (usa('sexo') && x.a.sexo !== f.sexo) return false;
  if (usa('pasture_id') && x.pasto !== f.pasture_id) return false;
  if (usa('property_id') && x.prop !== f.property_id) return false;
  if (usa('category_id')) { const c = categoriaModelo(S, x.id, D); if (!c || c.category_id !== f.category_id) return false; }
  return true;
}
/** A composição de um grupo em D (cabeças, sexo, peso vivo, peso médio, UA, categorias), somada na ordem dos itens. */
function comporModelo(sis, S, itens, D) {
  const partes = { PESADO: 0, ESTIMATIVA_VISUAL: 0, PESAGEM_VENCIDA: 0, SEM_PESAGEM: 0 };
  let semPeso = 0;
  let estimadas = 0;
  let machos = 0;
  let femeas = 0;
  let semCat = 0;
  const cats = new Map();
  itens.forEach((x) => {
    if (x.a.sexo === 'M') machos++; else if (x.a.sexo === 'F') femeas++;
    const cat = categoriaModelo(S, x.id, D);
    const pv = pesoVigenteModelo(sis, S, x.id, D, cat);
    if (pv.situacao === 'SEM_PESO') semPeso++; else { partes[pv.situacao] += pv.kg; if (pv.situacao !== 'PESADO') estimadas++; }
    if (!cat) { semCat++; return; }
    if (!cats.has(cat.category_id)) cats.set(cat.category_id, { category_id: cat.category_id, codigo: cat.codigo, nome: cat.nome, cabecas: 0 });
    cats.get(cat.category_id).cabecas++;
  });
  const cab = itens.length;
  const comPeso = cab - semPeso;
  const total = partes.PESADO + partes.ESTIMATIVA_VISUAL + partes.PESAGEM_VENCIDA + partes.SEM_PESAGEM;
  const uaKg = parametroModelo(sis, S, 'ua_peso_kg');
  const pvt = cab === 0 ? 0 : comPeso === 0 ? null : R.arred(total, 1);
  const ua = pvt === null ? null : typeof uaKg === 'number' && uaKg > 0 ? R.arred(total / uaKg, 2) : null;
  const pm = comPeso === 0 ? null : R.arred(total / comPeso, 1);
  const prio = (c) => { const d = indiceF5(S).catPorId.get(c.category_id); return d && typeof d.prioridade === 'number' ? d.prioridade : 0; };
  const por = Array.from(cats.values()).map((c, i) => ({ c, i })).sort((x, y) => prio(x.c) - prio(y.c) || x.i - y.i).map((x) => x.c);
  return {
    cabecas: cab, machos, femeas, por_categoria: por, sem_categoria: semCat,
    peso_vivo_total: { valor: pvt, motivo: pvt === null ? 'DADOS_INSUFICIENTES' : null, n: comPeso },
    peso_medio: { valor: pm, motivo: pm === null ? 'DADOS_INSUFICIENTES' : null, n: comPeso },
    ua: { valor: ua, motivo: ua !== null ? null : pvt === null ? 'DADOS_INSUFICIENTES' : 'SEM_VALOR_DE_REFERENCIA', n: comPeso, estimado: estimadas > 0 },
  };
}
/** {animal_id: valor} do lançamento principal do evento (a compra dos animais ou a receita da venda) pelo rateio que vale em D. */
function valoresDoPrincipalModelo(S, eventId, tipo, D) {
  const codigo = tipo === 'compras' ? 'COMPRA_ANIMAIS' : 'VENDA_ANIMAIS';
  const natureza = tipo === 'compras' ? 'AQUISICAO_ANIMAIS' : 'RECEITA_VENDA_ANIMAIS';
  const conta = S.t.PLANO_CONTAS.find((c) => c.codigo === codigo);
  const fin = S.t.FINANCEIRO.find((x) => x.event_id === eventId && S.vig.get(x.event_id) && x.status !== 'CANCELADO' && (conta ? x.conta_id === conta.conta_id : x.natureza === natureza));
  const out = new Map();
  if (!fin) return out;
  const F = fatosDasVisoes(S);
  const r = rateioDoLancamentoEm(F, fin.financial_id, D);
  (r ? F.alocsPor.get(r.rateio_id) || [] : []).forEach((a) => out.set(a.animal_id, (out.get(a.animal_id) || 0) + (a.valor_alocado || 0)));
  return out;
}
const TIPOS_FLUXO_MODELO = ['nascimentos', 'compras', 'vendas', 'mortes', 'descartes', 'baixas_contagem'];
/** As linhas de fluxo de [ini, fim] com os filtros: [{tipo, data, mes, ev, valor, id}] (o valor só na compra e na venda). */
function fluxosModelo(S, ini, fim, f) {
  const out = [];
  const valores = new Map();
  S.linhas.forEach((l) => {
    if (l.pre || l.data < ini || l.data > fim) return;
    let tipo = null;
    if (l.efeito === 1 && l.tipo === 'NASCIMENTO' && l.papel === 'CRIA') tipo = 'nascimentos';
    else if (l.efeito === 1 && l.tipo === 'COMPRA') tipo = 'compras';
    else if (l.efeito === -1 && l.tipo === 'VENDA') tipo = 'vendas';
    else if (l.efeito === -1 && l.tipo === 'MORTE') tipo = 'mortes';
    else if (l.efeito === -1 && l.tipo === 'DESCARTE') tipo = 'descartes';
    else if (l.efeito === -1 && l.tipo === 'AJUSTE_INVENTARIO' && l.sub === 'DIVERGENCIA_CONTAGEM') tipo = 'baixas_contagem';
    if (!tipo) return;
    const a = animalQueVale(S, l.animal);
    if (!a) return;
    const pasto = (l.efeito === 1 ? l.destino : l.origem || presenca(S, l.animal, l.data).pastoDia) || null;
    if (!casaModelo(S, f, { id: l.animal, a, pasto, prop: propriedadeModelo(S, pasto, l.ev) }, l.data)) return;
    let valor = null;
    if (tipo === 'compras' || tipo === 'vendas') {
      if (!valores.has(l.ev)) valores.set(l.ev, valoresDoPrincipalModelo(S, l.ev, tipo, fim));
      const v = valores.get(l.ev).get(l.animal);
      valor = typeof v === 'number' ? v : null;
    }
    out.push({ tipo, data: l.data, mes: l.data.slice(0, 7), ev: l.ev, valor, id: l.animal });
  });
  return out;
}
function somarFluxosModelo(linhas) {
  const out = {};
  TIPOS_FLUXO_MODELO.forEach((t) => {
    const ls = linhas.filter((x) => x.tipo === t);
    out[t] = { cabecas: ls.length, eventos: new Set(ls.map((x) => x.ev)).size, valor: ls.reduce((s, x) => s + (x.valor || 0), 0), sem_valor: ls.filter((x) => x.valor === null).length };
  });
  return out;
}
/** Os meses de [de, ate], cortados nas pontas: [{mes, ini, fim}]. */
const colunasModelo = (de, ate) => mesesEntre(de, ate).map((m) => ({ mes: m, ini: m + '-01' < de ? de : m + '-01', fim: fimDoMes(m) > ate ? ate : fimDoMes(m) }));
/**
 * O recorte do resultado gerencial de [de, ate] com os filtros do painel, pelo modelo: as linhas RV, OR, DV, CT (por grupo), CA, J
 * e DB e o resultado de cada mês, para o que o filtro alcança (`r`) e, no tratamento A (pasto, sexo ou categoria), para o que não
 * está em animal do filtro (`na`); o "parcial" (quem saiu no período sem custo de aquisição conhecido) e o caixa sem o tratamento A.
 */
function recorteModelo(S, de, ate, f) {
  const F = fatosDasVisoes(S);
  const I = indiceF5(S);
  if (!S._finPorId) S._finPorId = new Map(S.t.FINANCEIRO.map((x) => [x.financial_id, x]));
  const contas = new Map(S.t.PLANO_CONTAS.map((c) => [c.conta_id, c]));
  const at = !vazioF5(f.pasture_id) || !vazioF5(f.sexo) || !vazioF5(f.category_id);
  const porAnimal = !vazioF5(f.sexo) || !vazioF5(f.category_id);
  const cols = colunasModelo(de, ate);
  const zeros = () => cols.map(() => 0);
  const nova = () => ({ receita_venda: zeros(), outras_receitas: zeros(), despesas_venda: zeros(), custeio: zeros(), custo_aquisicao: zeros(), juros: zeros(), descontos: zeros(), resultado: zeros(), grupos: { CUSTO_DIRETO: zeros(), CUSTO_OPERACIONAL: zeros(), DESPESA_ADMINISTRATIVA: zeros() } });
  const r = nova();
  const na = at ? nova() : null;
  const LINHA = { RECEITA_VENDA_ANIMAIS: 'receita_venda', OUTRA_RECEITA: 'outras_receitas', DESPESA_VENDA: 'despesas_venda', CUSTEIO: 'custeio' };
  const entra = (row) => vazioF5(f.property_id) || (row && !vazioF5(row.property_id) && row.property_id === f.property_id);
  const animalCasa = (id, data, comPasto) => {
    const a = animalQueVale(S, id);
    if (!a) return false;
    if (!vazioF5(f.sexo) && a.sexo !== f.sexo) return false;
    if (comPasto && !vazioF5(f.pasture_id) && (data < S.marco ? null : presenca(S, id, data).pastoDia) !== f.pasture_id) return false;
    if (!vazioF5(f.category_id)) { const c = categoriaModelo(S, id, data); if (!c || c.category_id !== f.category_id) return false; }
    return true;
  };
  const comp = (l, v, c) => (v ? competenciaAteModelo({ valor: v, data: l.data, ini: l.ini, fim: l.fim }, c.fim) - competenciaAteModelo({ valor: v, data: l.data, ini: l.ini, fim: l.fim }, somaDias(c.ini, -1)) : 0);
  const somar = (x, chave, row, v, k) => {
    if (!v) return;
    x[chave][k] += v;
    if (chave === 'custeio') {
      const g = row.categoria || (contas.get(row.conta_id) || {}).grupo || null;
      x.grupos[GRUPOS_CUSTEIO_MODELO.indexOf(g) >= 0 ? g : 'DESPESA_ADMINISTRATIVA'][k] += v;
    }
  };
  const noRecorte = [];
  F.L.forEach((l) => {
    const row = S._finPorId.get(l.fid);
    if (l.data > ate || !entra(row)) return;
    noRecorte.push(l);
    const chave = LINHA[l.natureza];
    let p = null;
    if (chave) {
      const doPasto = !vazioF5(f.pasture_id) && !vazioF5(row.pasture_id);
      if (!at) p = { atribuida: l.valor, fora: 0 };
      else if (doPasto && row.pasture_id !== f.pasture_id) p = { atribuida: 0, fora: 0 };
      else if (doPasto && !porAnimal) p = { atribuida: l.valor, fora: 0 };
      else {
        const rt = rateioDoLancamentoEm(F, l.fid, ate);
        const alocs = [];
        (rt ? F.alocsPor.get(rt.rateio_id) || [] : []).forEach((a) => {
          const v = (a.valor_alocado || 0) - naoAlocadoModelo(S, F, row, rt, a, ate);
          if (v) alocs.push({ id: a.animal_id, valor: v });
        });
        p = { alocs, sim: alocs.map((a) => animalCasa(a.id, l.data, !doPasto)), fora: l.valor - alocs.reduce((t, a) => t + a.valor, 0) };
      }
    }
    cols.forEach((c, k) => {
      if (chave) {
        let atrib = 0;
        let fora = 0;
        if (!p.alocs) { atrib = comp(l, p.atribuida, c); fora = comp(l, p.fora, c); } else {
          fora = comp(l, p.fora, c);
          const aloc = comp(l, l.valor, c) - fora;
          if (aloc && p.sim.some(Boolean)) {
            const partes = maiorResto(Math.abs(aloc), p.alocs.map((a, i) => ({ chave: a.id + '#' + i, base: Math.max(0, a.valor) })));
            const s = partes.reduce((t, x, i) => (p.sim[i] ? t + x : t), 0);
            atrib = aloc < 0 ? -s : s;
          }
        }
        somar(r, chave, row, atrib, k);
        if (na) somar(na, chave, row, fora, k);
      }
      l.parcelas.forEach((pc) => {
        if (pc.status !== 'LIQUIDADA' || vazioF5(pc.data_pagamento) || pc.data_pagamento < c.ini || pc.data_pagamento > c.fim) return;
        const dest = na || r;
        const s = l.tipo === 'RECEITA' ? -1 : 1;
        if (pc.juros_multa) dest.juros[k] += s * pc.juros_multa;
        if (pc.desconto) dest.descontos[k] += s * pc.desconto;
      });
    });
  });
  // O custo de aquisição de quem saiu (pelo rateio que vale em `ate`) e quem saiu sem ele (o "parcial").
  const saidaCasa = (id, saida) => {
    if (!vazioF5(f.property_id) && propriedadeModelo(S, presenca(S, id, saida.data).pastoDia, saida.ev) !== f.property_id) return false;
    return !at || animalCasa(id, saida.data, true);
  };
  const comCusto = new Set();
  F.L.forEach((l) => {
    if (l.natureza !== 'AQUISICAO_ANIMAIS' || l.data > ate) return;
    const rt = rateioDoLancamentoEm(F, l.fid, ate);
    (rt ? F.alocsPor.get(rt.rateio_id) || [] : []).forEach((a) => {
      const ps = passagemDaAlocacao(F, l, a.animal_id, rt);
      if (ps) comCusto.add(ps);
      if (!ps || !ps.saida || !entra(S._finPorId.get(l.fid)) || (at && !animalCasa(a.animal_id, ps.saida.data, true))) return;
      cols.forEach((c, k) => { if (ps.saida.data >= c.ini && ps.saida.data <= c.fim) r.custo_aquisicao[k] += a.valor_alocado || 0; });
    });
  });
  let semCusto = 0;
  const comFiltro = !vazioF5(f.property_id) || at;
  F.passagens.forEach((ps, id) => ps.forEach((p) => {
    if (!p.saida || p.saida.data < de || p.saida.data > ate || comCusto.has(p) || (S.ev.get(p.entrada.ev) || {}).event_type === 'NASCIMENTO') return;
    if (comFiltro && !saidaCasa(id, p.saida)) return;
    semCusto++;
  }));
  const fechar = (x) => {
    cols.forEach((c, k) => { x.resultado[k] = x.receita_venda[k] + x.outras_receitas[k] - x.despesas_venda[k] - x.custo_aquisicao[k] - x.custeio[k] - x.juros[k] + x.descontos[k]; });
    const tot = {};
    Object.keys(x).forEach((ch) => { if (ch !== 'grupos') tot[ch] = x[ch].reduce((t, v) => t + v, 0); });
    tot.grupos = GRUPOS_CUSTEIO_MODELO.map((g) => [g, x.grupos[g].reduce((t, v) => t + v, 0)]);
    x.total = tot;
    return x;
  };
  let caixa = null;
  if (!at) {
    caixa = { entradas: 0, saidas: 0 };
    noRecorte.forEach((l) => l.parcelas.forEach((pc) => {
      if (pc.status !== 'LIQUIDADA' || vazioF5(pc.data_pagamento) || pc.data_pagamento < de || pc.data_pagamento > ate) return;
      if (l.tipo === 'RECEITA') caixa.entradas += pc.valor_pago || 0; else caixa.saidas += pc.valor_pago || 0;
    }));
    caixa.liquido = caixa.entradas - caixa.saidas;
  }
  return { cols, r: fechar(r), na: na ? fechar(na) : null, caixa, sem_custo: semCusto, at };
}
/** O primeiro dia do mês `n` meses antes do mês da data. */
function inicioDoMesModelo(d, n) {
  let ano = Number(d.slice(0, 4));
  let mes = Number(d.slice(5, 7)) - n;
  while (mes < 1) { mes += 12; ano--; }
  return ano + '-' + String(mes).padStart(2, '0') + '-01';
}
/**
 * O sorteio determinístico do passo (a reprodução e o encolhimento sorteiam o mesmo): pela semente (gravada nas opções), pelo passo e
 * por um sal, misturados pelo gerador do fuzz (`aleatorio`: o primeiro número de um gerador congruente semeado com o passo andava junto
 * com ele, e a data do painel quase nunca era hoje).
 */
function sorteadorF5(sis, k, sal) {
  const rnd = aleatorio((((sis.o && sis.o.semente) || 0) ^ Math.imul(k + 1, 0x9e3779b1) ^ Math.imul(sal, 0x85ebca6b)) >>> 0);
  return (n) => (n > 0 ? Math.floor(rnd() * n) : 0);
}
/** Os filtros do painel sorteados (cada um com o tratamento dele: E, A ou N), com a propriedade, o pasto, o sexo e a categoria. */
function filtrosSorteadosF5(S, sorteio, codigos) {
  const f = {};
  const quer = (c) => !codigos || codigos.indexOf(c) >= 0;
  const de = (lista, campo) => lista.length ? lista[sorteio(lista.length)][campo] : null;
  if (quer('Pr') && S.t.PROPRIEDADES.length && sorteio(3) === 0) f.property_id = de(S.t.PROPRIEDADES, 'property_id');
  if (quer('Pa') && S.t.PASTOS.length && sorteio(3) === 0) f.pasture_id = de(S.t.PASTOS, 'pasture_id');
  if (quer('S') && sorteio(3) === 0) f.sexo = sorteio(2) ? 'F' : 'M';
  if (quer('C') && S.t.CATEGORIAS.length && sorteio(4) === 0) f.category_id = de(S.t.CATEGORIAS, 'category_id');
  return f;
}
/**
 * (1) O painel com datas e filtros sorteados contra o modelo independente: o período (Df hoje, numa data passada, antes do marco
 * zero; o início padrão, antes do marco, no marco, recente), os itens 1 a 10, 12 a 16 (valor, motivo, n, etiquetas do tratamento E
 * e do A, a base, o não atribuído, o caixa só sem o A), as séries G1, G6, G7 e G8 mês a mês; o R-14 (nenhum zero onde o modelo
 * não tem dado); e a fonte única do item 15 (os cartões de pasto.listar na mesma data) e a cota (≤ 2 leituras, aba lida uma vez,
 * nenhuma gravação) e a pureza.
 */
function oraculoPainelModelo(sis, S, k) {
  if (!S.marco || S.marco > HOJE) return [];
  const out = [];
  const ruim = (cod, msg) => { if (out.length < 6) out.push(falha('PAINEL5:' + cod, msg)); };
  const sorteio = sorteadorF5(sis, k, 11);
  const Dp = dataDoCustoPassado(sis, S, k);
  const x = sorteio(6);
  const Df = x === 0 && Dp ? Dp : x === 1 ? somaDias(S.marco, -1 - sorteio(45)) : x === 2 ? somaDias(HOJE, -sorteio(220)) : HOJE;
  const dados = { data_fim: Df };
  const di = sorteio(5);
  if (di === 1) dados.data_inicio = somaDias(Df, -sorteio(120));
  else if (di === 2 && S.marco <= Df) dados.data_inicio = S.marco;
  else if (di === 3) dados.data_inicio = somaDias(S.marco, -1 - sorteio(60));
  else if (di === 4) dados.data_inicio = Df.slice(0, 8) + '01';
  if (dados.data_inicio && dados.data_inicio > Df) dados.data_inicio = Df;
  const f = filtrosSorteadosF5(S, sorteio);
  Object.assign(dados, f);
  const rot = 'dashboard.obter ' + JSON.stringify(dados);
  const escritas0 = sis.gas.falhas.escritas();
  const dv0 = sis.versao();
  const m = sis.gas.requisicoes.medir(() => sis.api('dashboard.obter', dados));
  if (!m.valor.ok) { ruim('RECUSA', rot + ': ' + m.valor.error.code + ' ' + m.valor.error.message); return out; }
  const repetidas = Object.keys(m.porAba).filter((a) => m.porAba[a] > 1);
  if (m.leituras > 2 || m.gravacoes || m.drive.gravacoes || repetidas.length) ruim('COTA', rot + ': ' + m.leituras + ' leitura(s), ' + m.gravacoes + ' gravação(ões); abas lidas mais de uma vez: ' + repetidas.join(', '));
  else contar('painel × modelo: cota de leitura conferida');
  const d = m.valor.data;
  const it = d.itens;
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const conf = (cod, nome, a, b) => { if (!igual(a, b)) ruim(cod, rot + ': ' + nome + ' ' + JSON.stringify(a).slice(0, 400) + ' × modelo ' + JSON.stringify(b).slice(0, 400)); else contar('painel × modelo: ' + nome); };
  // O período.
  const marco = S.marco;
  const inicio = dados.data_inicio || inicioDoMesModelo(Df, 11);
  const motivo = Df < marco ? 'ANTERIOR_AO_MARCO_ZERO' : null;
  const parcial = !motivo && inicio < marco;
  const ini = parcial ? marco : inicio;
  const etP = parcial ? ['desde ' + br(marco) + ' (marco zero)'] : [];
  conf('PERIODO', 'período', [d.periodo.inicio, d.periodo.fim, d.periodo.inicio_efetivo, d.periodo.parcial, d.periodo.motivo, d.motivo, d.periodo.etiqueta], [inicio, Df, ini, parcial, motivo, motivo, parcial ? etP[0] : null]);
  const meses = colunasModelo(inicio, Df);
  const at = !vazioF5(f.pasture_id) || !vazioF5(f.sexo) || !vazioF5(f.category_id);
  const etA = at ? [ETIQUETA_PAINEL.ALOCACOES] : [];
  const posEm = 'posição em ' + br(Df);
  if (motivo) {
    // R-14: antes do marco zero, nenhum item tem número (nem zero).
    const comValor = Object.keys(it).filter((ch) => it[ch].valor !== null || it[ch].motivo !== motivo);
    if (comValor.length) ruim('R14_ANTES_DO_MARCO', rot + ': itens com valor ou outro motivo antes do marco zero: ' + comValor.join(', '));
    const g1 = d.series.rebanho.pontos.filter((p) => p.valor !== null);
    const g6 = d.series.nascimentos_mortes.pontos.filter((p) => p.nascimentos !== null || p.mortes !== null);
    const g7 = d.series.compras_vendas.pontos.filter((p) => p.compras !== null || p.valor_compras !== null || p.vendas !== null || p.valor_vendas !== null);
    const g9 = d.series.valor_estimado.pontos.filter((p) => p.valor !== null || p.motivo !== 'ANTERIOR_AO_MARCO_ZERO');
    if (g1.length || g6.length || g7.length || g9.length) ruim('R14_ANTES_DO_MARCO', rot + ': séries com número antes do marco zero');
    else contar('painel × modelo: tudo vazio antes do marco zero');
  } else {
    // Itens 1 a 3, 8 a 10, 15 e 16: a posição em Df pelo replay, com o tratamento E do sexo (2 e 3), do pasto (15) e da categoria (16).
    const itens = presentesModelo(S, Df);
    const filt = itens.filter((y) => casaModelo(S, f, y, Df));
    const comp = comporModelo(sis, S, filt, Df);
    const sx = itens.filter((y) => casaModelo(S, f, y, Df, ['sexo']));
    const etS = vazioF5(f.sexo) ? [] : [ETIQUETA_PAINEL.SEXO];
    conf('ITEM1', 'item 1 (cabeças)', [it.cabecas.valor, it.cabecas.n, it.cabecas.etiquetas], [comp.cabecas, comp.cabecas, [posEm]]);
    conf('ITEM2_3', 'itens 2 e 3 (machos e fêmeas, E do sexo)', [it.machos.valor, it.machos.n, it.machos.etiquetas, it.femeas.valor, it.femeas.n, it.femeas.etiquetas],
      [sx.filter((y) => y.a.sexo === 'M').length, sx.length, [posEm].concat(etS), sx.filter((y) => y.a.sexo === 'F').length, sx.length, [posEm].concat(etS)]);
    const ind = (x) => [x.valor, x.motivo, x.n];
    conf('ITEM8_10', 'itens 8 a 10 (UA, peso médio, peso vivo)', [ind(it.ua), it.ua.estimado, ind(it.peso_medio), ind(it.peso_vivo_total)], [ind(comp.ua), comp.ua.estimado, ind(comp.peso_medio), ind(comp.peso_vivo_total)]);
    // Item 15: cada pasto com cabeças e UA (a mesma composição), em ordem de nome; o sem pasto; o tratamento E do pasto.
    const doPasto = itens.filter((y) => casaModelo(S, f, y, Df, ['pasture_id']));
    const grupos = new Map();
    const semPasto = [];
    doPasto.forEach((y) => { if (!y.pasto) semPasto.push(y); else (grupos.get(y.pasto) || grupos.set(y.pasto, []).get(y.pasto)).push(y); });
    const I = indiceF5(S);
    const nomeP = (id) => (I.pastoPorId.get(id) || {}).nome || null;
    const lista = Array.from(grupos.keys()).sort((a, b) => { const na = nomeP(a); const nb = nomeP(b); if (vazioF5(na) !== vazioF5(nb)) return vazioF5(na) ? 1 : -1; return cmp(na || '', nb || '') || cmp(a, b); })
      .map((id) => { const c = comporModelo(sis, S, grupos.get(id), Df); return [id, c.cabecas, c.ua.valor, c.ua.motivo, c.ua.n, c.ua.estimado]; });
    const cs = comporModelo(sis, S, semPasto, Df);
    const etPa = vazioF5(f.pasture_id) ? [] : [ETIQUETA_PAINEL.PASTO];
    conf('ITEM15', 'item 15 (por pasto, E do pasto)', [(it.por_pasto.valor || []).map((p) => [p.pasture_id, p.cabecas, p.ua.valor, p.ua.motivo, p.ua.n, p.ua.estimado]), it.por_pasto.sem_pasto.cabecas, it.por_pasto.sem_pasto.ua.valor, it.por_pasto.n, it.por_pasto.etiquetas],
      [lista, cs.cabecas, cs.cabecas ? cs.ua.valor : null, doPasto.length, [posEm].concat(etPa)]);
    // Item 16: as cabeças por categoria em D (ordem de prioridade) e as sem categoria; o tratamento E da categoria.
    const cc = comporModelo(sis, S, itens.filter((y) => casaModelo(S, f, y, Df, ['category_id'])), Df);
    const etC = vazioF5(f.category_id) ? [] : [ETIQUETA_PAINEL.CATEGORIA];
    conf('ITEM16', 'item 16 (por categoria, E da categoria)', [(it.por_categoria.valor || []).map((c) => [c.category_id, c.cabecas]), it.por_categoria.sem_categoria, it.por_categoria.n, it.por_categoria.etiquetas],
      [cc.por_categoria.map((c) => [c.category_id, c.cabecas]), cc.sem_categoria, cc.cabecas, [posEm].concat(etC)]);
    // Passada 3 (CONTRATOS, seção 82): o item 11 e o G9 × o modelo da valoração (o replay com os filtros, a categoria e o peso vigente
    // em D, o preço das linhas cruas de TABELA_PRECOS: a ordem de busca, a validade do valor manual, a vigência, as três bases e o
    // arredondamento — modeloPreco e modeloValor, da Fase 4), com a cobertura; o G9 no fim de cada mês (o último, em Df).
    const ve = it.valor_estimado;
    const cob = ve.cobertura || {};
    const vm11 = valoracaoModelo(sis, S, Df, f);
    conf('ITEM11_MODELO', 'item 11 (valor estimado e cobertura)', [ve.valor, ve.motivo, ve.n, ve.parcial === true, cob.cabecas, cob.valoradas, cob.sem_referencia, cob.sem_peso], vm11);
    // Revisão da Fase 5, rodada 1 (achado 5): o vazio só por falta de peso traz a explicação do peso; o vazio por falta de preço, não.
    conf('ITEM11_EXPLICACAO', 'item 11 (a explicação do vazio sem peso)', [!!ve.explicacao, /peso/.test(ve.explicacao || '')], [vm11[1] === 'DADOS_INSUFICIENTES', vm11[1] === 'DADOS_INSUFICIENTES']);
    const g9 = meses.map((mm) => (mm.fim < marco ? [mm.mes, mm.fim, null, 'ANTERIOR_AO_MARCO_ZERO', false, 0, 0] : ((v) => [mm.mes, mm.fim, v[0], v[1], v[3], v[4], v[5]])(valoracaoModelo(sis, S, mm.fim, f))));
    conf('G9_MODELO', 'G9 (valor estimado no fim de cada mês)', d.series.valor_estimado.pontos.map((p) => [p.mes, p.data, p.valor, p.motivo, p.parcial, p.cabecas, p.valoradas]), g9);
    // G2, G3 e G4 = os itens 2 e 3, 16 e 15 (a mesma posição em Df, com as mesmas etiquetas); G5 = a evolução do peso de
    // peso.desempenho no mesmo período e com os mesmos filtros (a mesma regra, `WeightService.evolucao`; a tela de pesagens não
    // tem o filtro de propriedade).
    const sr = d.series;
    conf('G2_G4', 'G2, G3 e G4 = os itens 2 e 3, 16 e 15', [sr.sexo.valor, sr.sexo.etiquetas, sr.categoria.valor, sr.categoria.sem_categoria, sr.categoria.etiquetas, sr.pasto.valor, sr.pasto.sem_pasto, sr.pasto.etiquetas],
      [{ M: it.machos.valor, F: it.femeas.valor }, it.machos.etiquetas, it.por_categoria.valor, it.por_categoria.sem_categoria, it.por_categoria.etiquetas, it.por_pasto.valor, it.por_pasto.sem_pasto, it.por_pasto.etiquetas]);
    if (vazioF5(f.property_id)) {
      const filtrosPeso = {};
      ['pasture_id', 'sexo', 'category_id'].forEach((c) => { if (!vazioF5(f[c])) filtrosPeso[c] = f[c]; });
      const pd = sis.api('peso.desempenho', Object.assign({ de: ini, ate: Df }, filtrosPeso));
      if (!pd.ok) ruim('RECUSA', rot + ': peso.desempenho recusado: ' + pd.error.code + ' ' + pd.error.message);
      else conf('UMA_FONTE_G5', 'G5 = a evolução do peso de peso.desempenho', sr.peso.pontos.filter((x) => x.motivo !== 'ANTERIOR_AO_MARCO_ZERO').map((x) => [x.mes, x.valor, x.motivo, x.n]), pd.data.evolucao.map((x) => [x.mes, x.valor, x.motivo, x.n]));
    }
    // Passada 2 (CONTRATOS, seção 81): o G5 contra o modelo das linhas cruas (as pesagens individuais do mês com o sexo, o pasto, a
    // propriedade e a categoria do dia), também com a propriedade, que peso.desempenho não aceita.
    const g5 = evolucaoPesoModelo(sis, S, ini, Df, f);
    conf('G5_MODELO', 'G5 (média das pesagens individuais de cada mês)', sr.peso.pontos.filter((x) => x.motivo !== 'ANTERIOR_AO_MARCO_ZERO').map((x) => [x.mes, x.valor, x.motivo, x.n]),
      Object.keys(g5).sort().map((m) => [m].concat(g5[m])));
    // A fonte única do item 15 (sem filtro de sexo nem de categoria): os cartões da lista de pastos na mesma data.
    if (vazioF5(f.sexo) && vazioF5(f.category_id)) {
      const pl = sis.api('pasto.listar', { data: Df, incluir_inativos: true });
      if (!pl.ok) ruim('RECUSA', rot + ': pasto.listar recusado: ' + pl.error.code);
      else {
        const cartoes = pl.data.filter((c) => c.cabecas > 0 && (vazioF5(f.property_id) || c.property_id === f.property_id) && (vazioF5(f.pasture_id) || true)).map((c) => [c.pasture_id, c.cabecas, c.ua.valor]).sort((a, b) => cmp(a[0], b[0]));
        const doPainel = (it.por_pasto.valor || []).map((p) => [p.pasture_id, p.cabecas, p.ua.valor]).sort((a, b) => cmp(a[0], b[0]));
        conf('UMA_FONTE_ITEM15', 'item 15 = cartões de pasto.listar', doPainel, cartoes);
      }
    }
    // Itens 4 a 7 e G6 e G7: os fluxos do período pelo modelo.
    const linhas = fluxosModelo(S, ini, Df, f);
    const s = somarFluxosModelo(linhas);
    const ext = (x) => [x.de, x.ate, x.etiquetas];
    conf('ITEM4_7', 'itens 4 a 7 (nascimentos, compras, vendas, mortes)', [
      it.nascimentos.valor, it.nascimentos.n, it.compras.valor, it.compras.n, it.compras.reais.valor, it.vendas.valor, it.vendas.n, it.vendas.reais.valor,
      it.vendas.descartes, it.mortes.valor, it.mortes.n, it.mortes.baixas_divergencia, ext(it.nascimentos), ext(it.mortes)], [
      s.nascimentos.cabecas, s.nascimentos.eventos, s.compras.cabecas, s.compras.eventos, s.compras.valor, s.vendas.cabecas, s.vendas.eventos, s.vendas.valor,
      { cabecas: s.descartes.cabecas, eventos: s.descartes.eventos }, s.mortes.cabecas, s.mortes.eventos, s.baixas_contagem.cabecas, [ini, Df, etP], [ini, Df, etP]]);
    // Revisão da Fase 5, rodada 1 (CONTRATOS, seção 83.1, achado 1): a mesma compra e a mesma venda na mesma propriedade no painel
    // (itens 5 e 6: a propriedade do pasto dos animais) e nos relatórios 6 e 7 (a propriedade gravada no evento), com e sem o
    // filtro de propriedade (os relatórios 6 e 7 não aceitam pasto, sexo nem categoria).
    if (!at) {
      const pf = Object.assign({ data_inicio: ini, data_fim: Df }, vazioF5(f.property_id) ? {} : { property_id: f.property_id });
      const r6 = sis.api('relatorio.obter', { id: 'compras', filtros: pf, pagina: 1, tamanho: 1 });
      const r7 = sis.api('relatorio.obter', { id: 'vendas', filtros: pf, pagina: 1, tamanho: 1 });
      if (!r6.ok || !r7.ok) ruim('RECUSA', rot + ': os relatórios 6 e 7 recusados: ' + (r6.ok ? r7 : r6).error.code);
      else {
        const t6 = totaisDe_(r6.data);
        const t7 = totaisDe_(r7.data);
        conf('PR_NEGOCIO', 'itens 5 e 6 = relatórios 6 e 7 na mesma propriedade (cabeças e negociações)', [it.compras.valor, it.compras.n, it.vendas.valor, it.vendas.n], [t6.cabecas, t6.compras, t7.cabecas, t7.vendas]);
      }
    }
    // R-14: o valor em reais da compra e da venda sem nenhum valor no modelo (nenhuma alocação do lançamento principal) não é zero.
    [['compras', it.compras], ['vendas', it.vendas]].forEach(([t, item]) => {
      const x = s[t];
      if (x.cabecas && x.sem_valor === x.cabecas && item.reais.valor !== null) ruim('R14_REAIS', rot + ': ' + t + ': ' + x.cabecas + ' cabeça(s) sem valor alocado no lançamento principal e o painel mostra R$ ' + JSON.stringify(item.reais.valor) + ' sem motivo');
      else if (x.sem_valor && item.reais.valor !== null && !item.reais.cobertura) ruim('R14_REAIS_PARCIAL', rot + ': ' + t + ': ' + x.sem_valor + ' de ' + x.cabecas + ' cabeça(s) sem valor alocado, e o valor em reais sai sem a cobertura');
      else if (x.sem_valor) contar('painel × modelo: valor em reais com cabeça sem valor tratado');
    });
    // G1: as cabeças no fim de cada mês com os filtros; G6 e G7: os fluxos de cada mês (o mês antes do marco zero vazio).
    const porMes = new Map();
    linhas.forEach((l) => { (porMes.get(l.mes) || porMes.set(l.mes, []).get(l.mes)).push(l); });
    const g1 = meses.map((mm) => (mm.fim < marco ? [mm.mes, mm.fim, null, 'ANTERIOR_AO_MARCO_ZERO'] : [mm.mes, mm.fim, presentesModelo(S, mm.fim).filter((y) => casaModelo(S, f, y, mm.fim)).length, null]));
    conf('G1', 'G1 (rebanho no fim de cada mês)', d.series.rebanho.pontos.map((p) => [p.mes, p.data, p.valor, p.motivo]), g1);
    const g67 = meses.map((mm) => {
      const mot = mm.fim < marco ? 'ANTERIOR_AO_MARCO_ZERO' : null;
      const sm = somarFluxosModelo(porMes.get(mm.mes) || []);
      const par = !mot && mm.ini < marco;
      return mot ? [mm.mes, par, null, null, null, null, null, null, mot] : [mm.mes, par, sm.nascimentos.cabecas, sm.mortes.cabecas, sm.compras.cabecas, sm.compras.valor, sm.vendas.cabecas, sm.vendas.valor, null];
    });
    const g6 = d.series.nascimentos_mortes.pontos;
    const g7 = d.series.compras_vendas.pontos;
    conf('G6_G7', 'G6 e G7 (nascimentos, mortes, compras e vendas de cada mês)', g6.map((p, i) => [p.mes, p.parcial, p.nascimentos, p.mortes, g7[i].compras, g7[i].valor_compras, g7[i].vendas, g7[i].valor_vendas, p.motivo]), g67);
    // Itens 12 a 14 e G8: o recorte do resultado gerencial pelo modelo (Pr no lançamento; Pa, S e C pelas alocações: o tratamento A).
    const rc = recorteModelo(S, ini, Df, f);
    const T = rc.r.total;
    const N = rc.na ? rc.na.total : null;
    const ets = etP.concat(etA);
    conf('ITEM12', 'item 12 (receita de vendas)', [it.receita_vendas.valor, it.receita_vendas.nao_atribuida, it.receita_vendas.base, it.receita_vendas.etiquetas, it.receita_vendas.de, it.receita_vendas.ate],
      [T.receita_venda, N ? { valor: N.receita_venda, motivo: null } : null, at ? 'ALOCACOES' : 'LANCAMENTOS', ets, ini, Df]);
    conf('ITEM13', 'item 13 (custos operacionais)', [it.custos_operacionais.valor, it.custos_operacionais.despesas_venda, (it.custos_operacionais.grupos || []).map((g) => [g.grupo, g.valor]), it.custos_operacionais.nao_atribuida, it.custos_operacionais.etiquetas],
      [T.custeio + T.despesas_venda, T.despesas_venda, T.grupos, N ? { valor: N.custeio + N.despesas_venda, motivo: null } : null, ets]);
    const lin = it.resultado.linhas || {};
    const cx = it.resultado.caixa_liquido;
    conf('ITEM14', 'item 14 (resultado, linhas, parcial e caixa)', [it.resultado.valor, [lin.receita_venda, lin.outras_receitas, lin.despesas_venda, lin.custo_aquisicao, lin.custeio, lin.juros, lin.descontos], it.resultado.parcial_cabecas, [cx.valor, cx.motivo, cx.entradas, cx.saidas], it.resultado.nao_atribuida],
      [T.resultado, [T.receita_venda, T.outras_receitas, T.despesas_venda, T.custo_aquisicao, T.custeio, T.juros, T.descontos], rc.sem_custo, rc.caixa ? [rc.caixa.liquido, null, rc.caixa.entradas, rc.caixa.saidas] : [null, 'FILTRO_NAO_APLICAVEL', null, null], N ? { valor: N.resultado, motivo: null } : null]);
    // Passada 2 (CONTRATOS, seção 81): o caixa do item 14 (sem o tratamento A) = o realizado do fluxo de caixa no mesmo período e
    // com a mesma propriedade (a tela do Financeiro e o relatório 16): a fonte única do caixa.
    if (!at) {
      const fc = sis.api('financeiro.fluxoCaixa', Object.assign({ data: Df, de: ini, ate: Df, agrupar: 'MES' }, vazioF5(f.property_id) ? {} : { property_id: f.property_id }));
      if (!fc.ok) ruim('RECUSA', rot + ': financeiro.fluxoCaixa recusado: ' + fc.error.code + ' ' + fc.error.message);
      else {
        const ent = fc.data.periodos.reduce((t, p) => t + p.realizado.entradas, 0);
        const sai = fc.data.periodos.reduce((t, p) => t + p.realizado.saidas, 0);
        conf('UMA_FONTE_CAIXA', 'item 14 (caixa) = o realizado de financeiro.fluxoCaixa', [cx.entradas, cx.saidas, cx.valor], [ent, sai, ent - sai]);
      }
    }
    if (rc.sem_custo) contar('painel × modelo: parcial de quem saiu sem custo');
    if (at && N && (N.receita_venda || N.custeio)) contar('painel × modelo: não atribuído do tratamento A');
    const col = new Map(rc.cols.map((c, i) => [c.mes, i]));
    const g8 = meses.map((mm) => {
      const kk = col.get(mm.mes);
      if (mm.fim < marco || kk === undefined) return [mm.mes, null, null, mm.fim < marco ? 'ANTERIOR_AO_MARCO_ZERO' : 'DADOS_INSUFICIENTES', false, null];
      const x = rc.r;
      const y = rc.na;
      return [mm.mes, x.receita_venda[kk] + x.outras_receitas[kk], x.custeio[kk] + x.despesas_venda[kk], null, mm.ini < marco, y ? { receitas: y.receita_venda[kk] + y.outras_receitas[kk], custos: y.custeio[kk] + y.despesas_venda[kk] } : null];
    });
    conf('G8', 'G8 (receitas e custos de cada mês)', d.series.receitas_custos.pontos.map((p) => [p.mes, p.receitas, p.custos, p.motivo, p.parcial, p.nao_atribuida]), g8);
  }
  if (sis.gas.falhas.escritas() !== escritas0 || sis.versao() !== dv0) ruim('PUREZA', rot + ': a consulta do painel gravou na planilha');
  const de2 = sis.api('dashboard.obter', dados);
  if (!de2.ok || !igual(sem(de2.data, ['geradoEm']), sem(d, ['geradoEm']))) ruim('PUREZA', rot + ': a segunda leitura não é igual à primeira');
  contar('painel × modelo: conferido' + (motivo ? ' (antes do marco zero)' : parcial ? ' (período antes do marco zero)' : Df === HOJE ? ' (hoje)' : ' (data passada)') + (at ? ' (tratamento A)' : !vazioF5(f.property_id) ? ' (propriedade)' : ''));
  return out;
}

/** Os filtros sorteados de um relatório pelos códigos que ele aceita (as datas, inclusive antes do marco zero). */
function filtrosDoRelatorioF5(sis, S, def, sorteio, k) {
  const codigos = (def.filtros || []).map((x) => (typeof x === 'string' ? x : x.codigo));
  const f = filtrosSorteadosF5(S, sorteio, codigos);
  const Dp = dataDoCustoPassado(sis, S, k);
  const data = () => { const x = sorteio(5); return x === 0 && Dp ? Dp : x === 1 ? somaDias(S.marco, -1 - sorteio(40)) : x === 2 ? somaDias(HOJE, -sorteio(250)) : HOJE; };
  if (codigos.indexOf('D') >= 0) f.data = data();
  if (codigos.indexOf('P') >= 0) {
    f.data_fim = data();
    const di = sorteio(5);
    if (di === 1) f.data_inicio = S.marco;
    else if (di === 2) f.data_inicio = somaDias(S.marco, -1 - sorteio(60));
    else if (di === 3) f.data_inicio = somaDias(f.data_fim, -sorteio(150));
    if (f.data_inicio && f.data_inicio > f.data_fim) f.data_inicio = f.data_fim;
  }
  const vivos = Array.from(S.animais.values()).filter((a) => animalQueVale(S, a.animal_id) && a.situacao_cadastral !== 'EXTERNO').map((a) => a.animal_id);
  if (codigos.indexOf('An') >= 0 && vivos.length && (def.id === 'historico' || sorteio(4) === 0)) f.animal_id = vivos[sorteio(vivos.length)];
  if (codigos.indexOf('Pc') >= 0 && (S.t.PARCEIROS || []).length && sorteio(3) === 0) f.partner_id = S.t.PARCEIROS[sorteio(S.t.PARCEIROS.length)].partner_id;
  if (codigos.indexOf('E') >= 0 && (S.t.ESTACOES_MONTA || []).length && sorteio(3) === 0) f.estacao_id = S.t.ESTACOES_MONTA[sorteio(S.t.ESTACOES_MONTA.length)].estacao_id;
  if (codigos.indexOf('G') >= 0 && sorteio(2) === 0) f.agrupar = sorteio(2) ? 'PASTO' : 'CATEGORIA';
  return f;
}
/**
 * Os relatórios 6 e 7 (Compras e Vendas) × o modelo (passada 2): as negociações que valem no período com a propriedade e o parceiro
 * do evento (as linhas, o número delas, as cabeças e o custo total da compra), e as cabeças de cada negociação = os animais que
 * entraram (ou saíram) pelo evento nas linhas cruas.
 */
function negociacaoModelo_(S, tabela, total, tipo, efeito, f, primeira, linhas, ruim) {
  const per = periodoDe_(S, primeira);
  const rows = negociacoesModelo(S, tabela, per, f);
  const t = totaisDe_(primeira);
  const soma = (c) => rows.reduce((s, r) => s + (typeof r[c] === 'number' ? r[c] : 0), 0);
  const a = [t[total], t.cabecas, tabela === 'COMPRAS' ? t.custo_total : null, linhas.map((l) => l.chave).sort()];
  const b = [rows.length, soma('qtd_animais'), tabela === 'COMPRAS' ? soma('valor_total') : null, rows.map((r) => r.event_id).sort()];
  const filtro = { property_id: f.property_id || null, partner_id: f.partner_id || null };
  if (JSON.stringify(a) !== JSON.stringify(b)) { ruim(tabela + '_MODELO', 'com ' + JSON.stringify(filtro) + ': ' + JSON.stringify(a).slice(0, 300) + ' × o modelo ' + JSON.stringify(b).slice(0, 300)); return; }
  for (const l of linhas) {
    const n = S.linhas.filter((x) => x.ev === l.chave && x.tipo === tipo && x.efeito === efeito).length;
    if (n !== l.valores.cabecas) { ruim(tabela + '_MODELO', 'a negociação de ' + l.valores.data + ' com ' + l.valores.cabecas + ' cabeça(s) e ' + n + ' animal(is) pelo evento nas linhas cruas'); return; }
  }
  contar('relatórios × modelo: ' + total + (filtro.property_id || filtro.partner_id ? ' (com filtro)' : ''));
}
const filtrosDoRecorte = (f) => { const o = {}; ['property_id', 'pasture_id', 'sexo', 'category_id'].forEach((c) => { if (!vazioF5(f[c])) o[c] = f[c]; }); return o; };
/**
 * (2) A fonte única com os filtros: cada relatório × a tela que faz a mesma conta com os mesmos filtros (e o modelo, quando ele a
 * sabe): o Inventário = o replay e a posição do rebanho com os filtros; a Mortalidade = o modelo dos fluxos e o item 7 do painel;
 * os Custos por animal = financeiro.custosAnimal (o custeio não alocado da fazenda inteira fica vazio com o filtro); os Custos por
 * pasto, o Fluxo financeiro e o Patrimônio = as telas do Financeiro com a propriedade (e, no patrimônio, o pasto, o sexo, a
 * categoria e o agrupamento); o Histórico individual = os eventos que valem do animal (o modelo) e o custo acumulado da ficha.
 */
const FONTE_UNICA_FILTRADA = {
  inventario(sis, S, f, primeira, linhas, ruim) {
    const D = f.data;
    const fr = filtrosDoRecorte(f);
    const itens = presentesModelo(S, D).filter((x) => casaModelo(S, fr, x, D));
    if (JSON.stringify(linhas.map((l) => l.chave)) !== JSON.stringify(itens.map((x) => x.id))) { ruim('INVENTARIO_MODELO', 'as linhas ' + linhas.length + ' × o replay com os filtros ' + itens.length + ' (na ordem do código)'); return; }
    const c = comporModelo(sis, S, itens, D);
    const t = totaisDe_(primeira);
    const pos = sis.api('inventario.posicao', Object.assign({ data: D }, fr));
    const a = [t.cabecas, t.peso_kg, t.ua];
    if (JSON.stringify(a) !== JSON.stringify([c.cabecas, c.peso_vivo_total.valor, c.ua.valor])) ruim('INVENTARIO_MODELO', 'os totais ' + JSON.stringify(a) + ' × o modelo ' + JSON.stringify([c.cabecas, c.peso_vivo_total.valor, c.ua.valor]));
    else if (!pos.ok || JSON.stringify(a) !== JSON.stringify([pos.data.cabecas, pos.data.peso_vivo_total.valor, pos.data.ua.valor])) ruim('UMA_FONTE_INVENTARIO', 'os totais ' + JSON.stringify(a) + ' × a posição com os filtros ' + (pos.ok ? JSON.stringify([pos.data.cabecas, pos.data.peso_vivo_total.valor, pos.data.ua.valor]) : pos.error.code));
    else contar('relatórios com filtros: inventário × modelo e × posição');
  },
  mortalidade(sis, S, f, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const fr = filtrosDoRecorte(f);
    const mortes = fluxosModelo(S, per.ini, per.fim, fr).filter((x) => x.tipo === 'mortes');
    const t = totaisDe_(primeira);
    if (t.mortes !== mortes.length) { ruim('MORTALIDADE_MODELO', 'as mortes ' + t.mortes + ' × o modelo ' + mortes.length); return; }
    const dash = sis.api('dashboard.obter', Object.assign({ data_inicio: primeira.filtros.find((x) => x.codigo === 'P').valores.data_inicio, data_fim: per.fim }, fr));
    if (dash.ok && dash.data.itens.mortes.valor !== null && dash.data.itens.mortes.valor !== t.mortes) ruim('UMA_FONTE_MORTALIDADE', 'as mortes ' + t.mortes + ' × o item 7 do painel com os filtros ' + dash.data.itens.mortes.valor);
    else contar('relatórios com filtros: mortalidade × modelo e × painel');
  },
  custos_animal(sis, S, f, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const fr = filtrosDoRecorte(f);
    const t = sis.api('financeiro.custosAnimal', Object.assign({ visao: 'ANIMAIS', de: per.ini, data: per.fim, situacao: 'TODOS' }, fr));
    if (!t.ok) { ruim('RECUSA', 'financeiro.custosAnimal recusado: ' + t.error.code); return; }
    const a = linhas.map((l) => { const v = l.valores; return [l.chave, v.dias, v.aquisicao, v.sanitario, v.alimentacao, v.custeio, v.custo_acumulado, v.custo_diario, v.receitas, v.despesas_venda, v.resultado]; }).sort((x, y) => cmp(x[0], y[0]));
    const b = t.data.itens.map((x) => [x.chave, x.dias, x.aquisicao, x.sanitario, x.alimentacao, x.custeio, x.custo_acumulado, x.custo_diario.valor, x.receitas, x.despesas_venda, x.resultado.valor]).sort((x, y) => cmp(x[0], y[0]));
    if (JSON.stringify(a) !== JSON.stringify(b)) { const i = a.findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(b[j])); ruim('UMA_FONTE_CUSTOS_ANIMAL', 'com ' + JSON.stringify(fr) + ': ' + a.length + ' × ' + b.length + ' passagens; a primeira diferente: ' + JSON.stringify(a[i]) + ' × a tela ' + JSON.stringify(b[i])); return; }
    const tt = totaisDe_(primeira);
    const ta = [tt.aquisicao, tt.custeio, tt.custo_acumulado, tt.receitas, tt.resultado];
    const tb = [t.data.totais.aquisicao.valor, t.data.totais.custeio, t.data.totais.custo_acumulado.valor, t.data.totais.receitas, t.data.totais.resultado];
    const cna = primeira.totais.find((x) => x.id === 'custeio_nao_alocado');
    const comFiltro = Object.keys(fr).length > 0;
    if (JSON.stringify(ta) !== JSON.stringify(tb)) ruim('UMA_FONTE_CUSTOS_ANIMAL', 'com ' + JSON.stringify(fr) + ', os totais ' + JSON.stringify(ta) + ' × a tela ' + JSON.stringify(tb));
    else if (comFiltro ? cna.valor !== null || cna.motivo !== 'FILTRO_NAO_APLICAVEL' : cna.valor !== t.data.custeio_nao_alocado.valor) ruim('UMA_FONTE_CUSTOS_ANIMAL', 'o custeio não alocado com ' + JSON.stringify(fr) + ': ' + JSON.stringify([cna.valor, cna.motivo]));
    else contar('relatórios com filtros: custos por animal × financeiro.custosAnimal');
  },
  custos_pasto(sis, S, f, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const t = sis.api('financeiro.custosAnimal', Object.assign({ visao: 'PASTOS', de: per.ini, data: per.fim }, vazioF5(f.property_id) ? {} : { property_id: f.property_id }));
    if (!t.ok) { ruim('RECUSA', 'financeiro.custosAnimal (pastos) recusado: ' + t.error.code); return; }
    const a = linhas.map((l) => { const v = l.valores; return [l.chave, v.area_ha, v.animais_dia, v.valor, v.alocado, v.nao_alocado, v.custo_ha, v.custo_animal_dia]; }).sort((x, y) => cmp(x[0], y[0]));
    const b = [];
    t.data.pastos.forEach((p) => {
      if (!p.contas.length) b.push([p.pasture_id + '|', p.area_hectares, p.animais_dia, 0, 0, 0, p.custo_ha.valor, p.custo_animal_dia.valor]);
      p.contas.forEach((c) => b.push([p.pasture_id + '|' + (c.conta_id || '-'), p.area_hectares, p.animais_dia, c.valor, c.alocado, c.nao_alocado, c.custo_ha, c.custo_animal_dia]));
    });
    b.sort((x, y) => cmp(x[0], y[0]));
    if (JSON.stringify(a) !== JSON.stringify(b)) ruim('UMA_FONTE_CUSTOS_PASTO', 'com a propriedade ' + (f.property_id || '-') + ': ' + a.length + ' × ' + b.length + ' linhas');
    else contar('relatórios com filtros: custos por pasto × financeiro.custosAnimal (pastos)');
  },
  fluxo_financeiro(sis, S, f, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const t = sis.api('financeiro.fluxoCaixa', Object.assign({ data: per.fim, de: per.ini, ate: per.fim, agrupar: 'MES' }, vazioF5(f.property_id) ? {} : { property_id: f.property_id }));
    if (!t.ok) { ruim('RECUSA', 'financeiro.fluxoCaixa recusado: ' + t.error.code); return; }
    const a = linhas.map((l) => { const v = l.valores; return [v.mes, v.recebido, v.pago, v.a_receber, v.a_pagar, v.vencido_receber, v.vencido_pagar, v.liquido, v.acumulado]; });
    const b = t.data.periodos.map((p) => [p.rotulo, p.realizado.entradas, p.realizado.saidas, p.previsto.entradas, p.previsto.saidas, p.vencidos.a_receber, p.vencidos.a_pagar, p.liquido, p.acumulado]);
    const saldo = primeira.totais.find((x) => x.id === 'saldo');
    if (JSON.stringify(a) !== JSON.stringify(b)) ruim('UMA_FONTE_FLUXO', 'com a propriedade ' + (f.property_id || '-') + ': os meses diferem da tela');
    else if (!vazioF5(f.property_id) && (saldo.valor !== null || saldo.motivo !== 'FILTRO_NAO_APLICAVEL')) ruim('UMA_FONTE_FLUXO', 'com a propriedade no filtro, o saldo da fazenda inteira veio ' + JSON.stringify([saldo.valor, saldo.motivo]));
    else if (vazioF5(f.property_id) && saldo.valor !== t.data.saldo.valor) ruim('UMA_FONTE_FLUXO', 'o saldo ' + saldo.valor + ' × a tela ' + t.data.saldo.valor);
    else contar('relatórios com filtros: fluxo financeiro × financeiro.fluxoCaixa');
  },
  patrimonio(sis, S, f, primeira, linhas, ruim) {
    const t = sis.api('financeiro.patrimonio', Object.assign({ data: f.data }, filtrosDoRecorte(f)));
    if (!t.ok) { ruim('RECUSA', 'financeiro.patrimonio recusado: ' + t.error.code); return; }
    const porPasto = f.agrupar === 'PASTO';
    const a = linhas.map((l) => [l.chave, l.valores.cabecas, l.valores.estimado, l.valores.cobertura_pct]).sort((x, y) => cmp(x[0], y[0]));
    const b = (porPasto ? t.data.por_pasto : t.data.por_categoria).map((g) => [g.chave || (porPasto ? 'SEM_PASTO' : 'SEM_CATEGORIA'), g.cabecas, g.valor, g.pct]).sort((x, y) => cmp(x[0], y[0]));
    if (JSON.stringify(a) !== JSON.stringify(b)) { ruim('UMA_FONTE_PATRIMONIO', 'com ' + JSON.stringify(f) + ', os grupos ' + JSON.stringify(a).slice(0, 300) + ' × a tela ' + JSON.stringify(b).slice(0, 300)); return; }
    const tt = totaisDe_(primeira);
    const ta = [tt.estimado, tt.cobertura_pct, tt.custo, tt.negociado];
    const tb = [t.data.estimado.valor, t.data.cobertura.pct, t.data.custo.valor, t.data.negociado.valor];
    if (JSON.stringify(ta) !== JSON.stringify(tb)) { ruim('UMA_FONTE_PATRIMONIO', 'com ' + JSON.stringify(f) + ', os totais ' + JSON.stringify(ta) + ' × a tela ' + JSON.stringify(tb)); return; }
    contar('relatórios com filtros: patrimônio × financeiro.patrimonio' + (porPasto ? ' (por pasto)' : ''));
    // Passada 3 (CONTRATOS, seção 82): os grupos (as cabeças, o estimado e o motivo do vazio) e o total estimado × o modelo da valoração
    // (o replay com os filtros, a categoria e o pasto em D, o peso vigente e o preço das linhas cruas), não só × a tela do Financeiro,
    // que faz a mesma conta (`Patrimonio.grupos`).
    const fr = filtrosDoRecorte(f);
    const ga = linhas.map((l) => [l.chave, l.valores.cabecas, l.valores.estimado, l.valores.estimado === null ? l.motivos.estimado : null]).sort((x, y) => cmp(x[0], y[0]));
    const gb = patrimonioGruposModelo(sis, S, f.data, fr, porPasto);
    if (JSON.stringify(ga) !== JSON.stringify(gb)) { const i = ga.findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(gb[j])); ruim('PATRIMONIO_MODELO', 'com ' + JSON.stringify(f) + ': ' + ga.length + ' grupo(s) × ' + gb.length + ' no modelo; o primeiro diferente ' + JSON.stringify(ga[i] || null) + ' × o modelo ' + JSON.stringify(gb[i] || null)); return; }
    const vm = valoracaoModelo(sis, S, f.data, fr);
    const te = primeira.totais.find((x) => x.id === 'estimado');
    const ea = [te.valor, te.valor === null ? te.motivo : null];
    // O código do relatório para o motivo da valoração (revisão da Fase 5, rodada 1, achados 5 e 6): falta o peso → SEM_PESO; falta o
    // preço → SEM_PRECO_DE_REFERENCIA.
    const em = [vm[0], { DADOS_INSUFICIENTES: 'SEM_PESO', SEM_VALOR_DE_REFERENCIA: 'SEM_PRECO_DE_REFERENCIA' }[vm[1]] || vm[1]];
    if (JSON.stringify(ea) !== JSON.stringify(em)) ruim('PATRIMONIO_MODELO', 'com ' + JSON.stringify(f) + ', o total estimado ' + JSON.stringify(ea) + ' × o modelo ' + JSON.stringify(em));
    else contar('relatórios × modelo: patrimônio (grupos e total estimado)' + (porPasto ? ' (por pasto)' : '') + (Object.keys(fr).length ? ' (com filtro)' : '') + (vm[0] ? ' (com valor)' : ''));
  },
  // Fuzz das Fases 1 a 5, passada 2 (CONTRATOS, seção 81): os relatórios 2, 3, 5 a 9 e 11 com os filtros sorteados × o modelo das
  // linhas cruas (o replay, a categoria em D, o peso vigente, as negociações e os registros sanitários que valem).
  pastos(sis, S, f, primeira, linhas, ruim) {
    const D = f.data;
    const pr = vazioF5(f.property_id) ? null : f.property_id;
    const itens = presentesModelo(S, D).filter((x) => pr === null || x.prop === pr);
    const grupos = new Map();
    itens.forEach((x) => { const k = x.pasto ? x.pasto : 'SEM_PASTO:' + (x.prop || ''); (grupos.get(k) || grupos.set(k, []).get(k)).push(x); });
    const b = Array.from(grupos.entries()).map(([k, xs]) => { const c = comporModelo(sis, S, xs, D); return [k, c.cabecas, c.machos, c.femeas, c.peso_vivo_total.valor, c.ua.valor]; }).sort((x, y) => cmp(x[0], y[0]));
    const a = linhas.filter((l) => l.valores.cabecas > 0).map((l) => [l.chave, l.valores.cabecas, l.valores.machos, l.valores.femeas, l.valores.peso_kg, l.valores.ua]).sort((x, y) => cmp(x[0], y[0]));
    const vazios = linhas.filter((l) => !l.valores.cabecas && (l.valores.machos || l.valores.femeas || l.valores.peso_kg !== 0));
    if (JSON.stringify(a) !== JSON.stringify(b)) { const i = a.findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(b[j])); ruim('PASTOS_MODELO', 'com ' + JSON.stringify(filtrosDoRecorte(f)) + ': ' + a.length + ' linha(s) com cabeças × ' + b.length + ' grupo(s) no replay; a primeira diferente ' + JSON.stringify(a[i] || null) + ' × o modelo ' + JSON.stringify(b[i] || null)); return; }
    if (vazios.length) { ruim('PASTOS_MODELO', 'o pasto sem cabeças com número: ' + JSON.stringify(vazios[0].valores)); return; }
    if (totaisDe_(primeira).cabecas !== itens.length) { ruim('PASTOS_MODELO', 'as cabeças do relatório ' + totaisDe_(primeira).cabecas + ' × o replay ' + itens.length); return; }
    contar('relatórios × modelo: inventário por pasto' + (pr ? ' (propriedade)' : ''));
  },
  movimentacoes(sis, S, f, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const casa = (x) => (vazioF5(f.pasture_id) || x.pasto === f.pasture_id) && (vazioF5(f.property_id) || x.prop === f.property_id) && (vazioF5(f.animal_id) || x.id === f.animal_id);
    const n = (D) => (D < S.marco ? 0 : presentesModelo(S, D).filter(casa).length);
    const vespera = somaDias(per.ini, -1);
    const esperado = n(per.fim) - n(vespera);
    const t = totaisDe_(primeira);
    if (t.saldo !== esperado) ruim('MOVIMENTACOES_MODELO', 'com ' + JSON.stringify(filtrosDoRecorte(f)) + (f.animal_id ? ' e o animal' : '') + ': o saldo ' + t.saldo + ' × o replay ' + n(per.fim) + ' em ' + per.fim + ' − ' + n(vespera) + ' em ' + vespera);
    else contar('relatórios × modelo: saldo das movimentações' + (Object.keys(filtrosDoRecorte(f)).length || f.animal_id ? ' (com filtro)' : ''));
  },
  nascimentos(sis, S, f, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const fr = filtrosDoRecorte(f);
    const vivos = fluxosModelo(S, per.ini, per.fim, fr).filter((x) => x.tipo === 'nascimentos').map((x) => x.id).sort();
    const doRel = linhas.filter((l) => l.valores.nasceu === 'Vivo').map((l) => l.chave).sort();
    const t = totaisDe_(primeira);
    if (t.nascidos_vivos !== vivos.length || JSON.stringify(doRel) !== JSON.stringify(vivos)) { ruim('NASCIMENTOS_MODELO', 'com ' + JSON.stringify(fr) + ': ' + t.nascidos_vivos + ' nascido(s) vivo(s) × ' + vivos.length + ' cria(s) no modelo'); return; }
    if (!Object.keys(fr).length) {
      let nat = 0;
      (S.t.REPRODUCAO || []).forEach((r) => {
        const e = S.ev.get(r.event_id);
        if (r.tipo_evento !== 'PARTO' || !e || !S.vig.get(r.event_id) || e.pre_marco_zero === true || e.event_date < per.ini || e.event_date > per.fim) return;
        if (typeof r.qtd_natimortos === 'number') nat += r.qtd_natimortos;
      });
      if (t.natimortos !== nat) { ruim('NASCIMENTOS_MODELO', 'os natimortos ' + t.natimortos + ' × os partos do modelo ' + nat); return; }
    }
    contar('relatórios × modelo: nascimentos' + (Object.keys(fr).length ? ' (com filtro)' : ''));
  },
  compras(sis, S, f, primeira, linhas, ruim) {
    negociacaoModelo_(S, 'COMPRAS', 'compras', 'COMPRA', 1, f, primeira, linhas, ruim);
  },
  vendas(sis, S, f, primeira, linhas, ruim) {
    negociacaoModelo_(S, 'VENDAS', 'vendas', 'VENDA', -1, f, primeira, linhas, ruim);
  },
  pesagens(sis, S, f, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const ids = [];
    (S.t.PESAGENS || []).forEach((p) => {
      if ((!vazioF5(p.event_id) && !S.vig.get(p.event_id)) || typeof p.peso_kg !== 'number' || !/^\d{4}-\d{2}-\d{2}$/.test(p.data_pesagem || '')) return;
      if (p.data_pesagem < per.ini || p.data_pesagem > per.fim) return;
      const a = animalQueVale(S, p.animal_id);
      if (!a || (!vazioF5(f.animal_id) && p.animal_id !== f.animal_id) || (!vazioF5(f.sexo) && a.sexo !== f.sexo)) return;
      if (!vazioF5(f.pasture_id) || !vazioF5(f.property_id)) {
        const lg = lugarNoDiaModelo(S, p.animal_id, p.data_pesagem, false);
        if ((!vazioF5(f.pasture_id) && lg.pasto !== f.pasture_id) || (!vazioF5(f.property_id) && lg.prop !== f.property_id)) return;
      }
      if (!vazioF5(f.category_id)) { const c = categoriaModelo(S, p.animal_id, p.data_pesagem); if (!c || c.category_id !== f.category_id) return; }
      ids.push(p.weight_id);
    });
    ids.sort();
    const doRel = linhas.map((l) => l.chave).sort();
    if (JSON.stringify(doRel) !== JSON.stringify(ids)) ruim('PESAGENS_MODELO', 'com ' + JSON.stringify(filtrosDoRecorte(f)) + (f.animal_id ? ' e o animal' : '') + ': ' + doRel.length + ' pesagem(ns) × ' + ids.length + ' no modelo (sobram ' + JSON.stringify(doRel.filter((x) => ids.indexOf(x) < 0).slice(0, 3)) + ', faltam ' + JSON.stringify(ids.filter((x) => doRel.indexOf(x) < 0).slice(0, 3)) + ')');
    else contar('relatórios × modelo: pesagens' + (Object.keys(filtrosDoRecorte(f)).length || f.animal_id ? ' (com filtro)' : ''));
  },
  desempenho(sis, S, f, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const fr = {};
    ['sexo', 'pasture_id', 'property_id'].forEach((c) => { if (!vazioF5(f[c])) fr[c] = f[c]; });
    const grupos = (D) => {
      const m = new Map();
      const todos = presentesModelo(S, D).filter((x) => casaModelo(S, fr, x, D));
      todos.forEach((x) => { const c = categoriaModelo(S, x.id, D); const k = c ? c.category_id : 'SEM_CATEGORIA'; (m.get(k) || m.set(k, []).get(k)).push(x); });
      return { m, todos };
    };
    const gi = grupos(per.ini);
    const gf = grupos(per.fim);
    const pm = (g, k, D) => (g.m.has(k) ? comporModelo(sis, S, g.m.get(k), D).peso_medio.valor : null);
    const ks = Array.from(new Set(Array.from(gi.m.keys()).concat(Array.from(gf.m.keys())))).sort();
    const b = ks.map((k) => [k, (gi.m.get(k) || []).length, pm(gi, k, per.ini), (gf.m.get(k) || []).length, pm(gf, k, per.fim)]);
    const a = linhas.filter((l) => l.valores.cabecas_inicio || l.valores.cabecas_fim).map((l) => [l.chave, l.valores.cabecas_inicio, l.valores.peso_inicio, l.valores.cabecas_fim, l.valores.peso_fim]).sort((x, y) => cmp(x[0], y[0]));
    if (JSON.stringify(a) !== JSON.stringify(b)) { const i = a.findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(b[j])); ruim('DESEMPENHO_MODELO', 'com ' + JSON.stringify(fr) + ', de ' + per.ini + ' a ' + per.fim + ': a primeira categoria diferente ' + JSON.stringify(a[i] || null) + ' × o modelo ' + JSON.stringify(b[i] || null)); return; }
    const t = totaisDe_(primeira);
    const ta = [t.cabecas_inicio, t.peso_inicio, t.cabecas_fim, t.peso_fim];
    const tb = [gi.todos.length, comporModelo(sis, S, gi.todos, per.ini).peso_medio.valor, gf.todos.length, comporModelo(sis, S, gf.todos, per.fim).peso_medio.valor];
    if (JSON.stringify(ta) !== JSON.stringify(tb)) { ruim('DESEMPENHO_MODELO', 'com ' + JSON.stringify(fr) + ': os totais (cabeças e peso médio no início e no fim) ' + JSON.stringify(ta) + ' × o modelo ' + JSON.stringify(tb)); return; }
    contar('relatórios × modelo: desempenho (cabeças e peso médio)' + (Object.keys(fr).length ? ' (com filtro)' : ''));
    // Passada 3 (CONTRATOS, seção 82): o n e o GMD de cada categoria e o geral × o modelo dos ganhos (os intervalos entre pesagens
    // individuais na mesma permanência, a categoria no início de cada um, os dias em cada pasto com o pasto e a propriedade do filtro).
    const g = ganhosModelo(sis, S, per.ini, per.fim, fr);
    const ga = linhas.filter((l) => l.valores.n || l.valores.gmd !== null).map((l) => [l.chave, l.valores.n, l.valores.gmd, l.valores.gmd === null ? l.motivos.gmd : null]).sort((x, y) => cmp(x[0], y[0]));
    const gb = Array.from(g.porCat.entries()).map(([kk, x]) => [kk, x.n, x.valor, x.motivo]).sort((x, y) => cmp(x[0], y[0]));
    const semGanho = linhas.filter((l) => !l.valores.n && (l.valores.gmd !== null || l.motivos.gmd !== 'SEM_GANHO_MEDIDO'));
    const tt = Object.fromEntries(primeira.totais.map((x) => [x.id, x]));
    if (JSON.stringify(ga) !== JSON.stringify(gb)) { const i = ga.findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(gb[j])); ruim('DESEMPENHO_GMD_MODELO', 'com ' + JSON.stringify(fr) + ', de ' + per.ini + ' a ' + per.fim + ': o GMD de ' + ga.length + ' categoria(s) × ' + gb.length + ' no modelo; a primeira diferente ' + JSON.stringify(ga[i] || null) + ' × o modelo ' + JSON.stringify(gb[i] || null)); return; }
    if (semGanho.length) { ruim('DESEMPENHO_GMD_MODELO', 'a categoria ' + semGanho[0].chave + ' sem ganho medido veio com o GMD ' + JSON.stringify([semGanho[0].valores.gmd, semGanho[0].motivos.gmd])); return; }
    const tga = [tt.n.valor, tt.gmd.valor, tt.gmd.motivo];
    const tgb = [g.geral.n, g.geral.valor, g.geral.motivo];
    if (JSON.stringify(tga) !== JSON.stringify(tgb)) ruim('DESEMPENHO_GMD_MODELO', 'com ' + JSON.stringify(fr) + ': o geral (n, GMD, motivo) ' + JSON.stringify(tga) + ' × o modelo ' + JSON.stringify(tgb));
    else contar('relatórios × modelo: GMD por categoria' + (Object.keys(fr).length ? ' (com filtro)' : '') + (g.geral.valor !== null ? ' (GMD com número)' : ''));
  },
  sanitario(sis, S, f, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const chaves = [];
    (S.t.SANIDADE || []).forEach((r) => {
      if ((!vazioF5(r.event_id) && !S.vig.get(r.event_id)) || vazioF5(r.data_aplicacao) || r.data_aplicacao < per.ini || r.data_aplicacao > per.fim) return;
      const a = animalQueVale(S, r.animal_id);
      if (!a || a.situacao_cadastral === 'EXTERNO' || (!vazioF5(f.animal_id) && r.animal_id !== f.animal_id)) return;
      if (!vazioF5(f.pasture_id) || !vazioF5(f.property_id)) {
        const lg = lugarNoDiaModelo(S, r.animal_id, r.data_aplicacao, true);
        if ((!vazioF5(f.pasture_id) && lg.pasto !== f.pasture_id) || (!vazioF5(f.property_id) && lg.prop !== f.property_id)) return;
      }
      if (!vazioF5(f.category_id)) { const c = categoriaModelo(S, r.animal_id, r.data_aplicacao); if (!c || c.category_id !== f.category_id) return; }
      chaves.push(r.event_id + '|' + r.animal_id);
    });
    chaves.sort();
    const doRel = linhas.map((l) => l.chave).sort();
    if (JSON.stringify(doRel) !== JSON.stringify(chaves)) ruim('SANITARIO_MODELO', 'com ' + JSON.stringify(filtrosDoRecorte(f)) + (f.animal_id ? ' e o animal' : '') + ': ' + doRel.length + ' registro(s) × ' + chaves.length + ' no modelo (sobram ' + JSON.stringify(doRel.filter((x) => chaves.indexOf(x) < 0).slice(0, 3)) + ', faltam ' + JSON.stringify(chaves.filter((x) => doRel.indexOf(x) < 0).slice(0, 3)) + ')');
    else contar('relatórios × modelo: sanitário' + (Object.keys(filtrosDoRecorte(f)).length || f.animal_id ? ' (com filtro)' : ''));
  },
  historico(sis, S, f, primeira, linhas, ruim) {
    const id = f.animal_id;
    const doModelo = Array.from(new Set(S.linhas.filter((l) => l.animal === id && l.tipo !== 'ESTORNO').map((l) => l.ev))).sort();
    const doRelatorio = linhas.filter((l) => String(l.chave).indexOf('lancamento:') !== 0).map((l) => l.chave).sort();
    if (JSON.stringify(doRelatorio) !== JSON.stringify(doModelo)) { ruim('HISTORICO_MODELO', 'os eventos do animal ' + doRelatorio.length + ' × os que valem nas linhas cruas ' + doModelo.length); return; }
    const ficha = sis.api('animal.ficha', { animal_id: id });
    if (!ficha.ok) { ruim('RECUSA', 'animal.ficha recusada: ' + ficha.error.code); return; }
    const t = primeira.totais.find((x) => x.id === 'custo_acumulado');
    const ca = ficha.data.financeiro ? ficha.data.financeiro.custo_acumulado : undefined;
    if (t.valor !== (ca === undefined ? null : ca)) ruim('UMA_FONTE_HISTORICO', 'o custo acumulado ' + t.valor + ' × a ficha ' + JSON.stringify(ca));
    else contar('relatórios com filtros: histórico individual × modelo e × ficha');
  },
  // Fuzz das Fases 1 a 5, passada 3 (CONTRATOS, seção 82): os relatórios 10 e 12 com os filtros sorteados × o modelo das linhas cruas.
  desempenho_pasto(sis, S, f, primeira, linhas, ruim) {
    const per = periodoDe_(S, primeira);
    const fr = {};
    ['sexo', 'property_id', 'category_id'].forEach((c) => { if (!vazioF5(f[c])) fr[c] = f[c]; });
    const g = ganhosModelo(sis, S, per.ini, per.fim, fr);
    const a = linhas.map((l) => [l.chave, l.valores.n, l.valores.dias, l.valores.ganho_kg, l.valores.gmd, l.valores.gmd === null ? l.motivos.gmd : null]).sort((x, y) => cmp(x[0], y[0]));
    const b = Array.from(g.porPasto.entries()).map(([kk, x]) => [kk, x.n, x.dias, x.ganho_kg, x.valor, x.motivo]).sort((x, y) => cmp(x[0], y[0]));
    if (JSON.stringify(a) !== JSON.stringify(b)) { const i = a.findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(b[j])); ruim('DESEMPENHO_PASTO_MODELO', 'com ' + JSON.stringify(fr) + ', de ' + per.ini + ' a ' + per.fim + ': ' + a.length + ' pasto(s) × ' + b.length + ' no modelo; o primeiro diferente ' + JSON.stringify(a[i] || null) + ' × o modelo ' + JSON.stringify(b[i] || null)); return; }
    const t = Object.fromEntries(primeira.totais.map((x) => [x.id, x]));
    const ta = [t.n.valor, t.ganho_kg.valor, t.ganho_kg.motivo, t.gmd.valor, t.gmd.motivo];
    const tb = [g.geral.n, g.geral.ganho_kg, g.geral.ganho_kg === null ? 'SEM_GANHO_MEDIDO' : null, g.geral.valor, g.geral.motivo];
    if (JSON.stringify(ta) !== JSON.stringify(tb)) ruim('DESEMPENHO_PASTO_MODELO', 'com ' + JSON.stringify(fr) + ', de ' + per.ini + ' a ' + per.fim + ': o geral (n, ganho, motivo, GMD, motivo) ' + JSON.stringify(ta) + ' × o modelo ' + JSON.stringify(tb));
    else contar('relatórios × modelo: desempenho por pasto (n, dias, ganho e GMD)' + (Object.keys(fr).length ? ' (com filtro)' : '') + (g.geral.valor !== null ? ' (GMD com número)' : ''));
  },
  reproducao(sis, S, f, primeira, linhas, ruim) {
    const pv = primeira.filtros.find((x) => x.codigo === 'P').valores;
    const D = pv.data_fim;
    const m = reproducaoModelo(sis, S, f, pv.data_inicio, D);
    const t = Object.fromEntries(primeira.totais.map((x) => [x.id, x]));
    const rot = 'com ' + JSON.stringify({ estacao_id: f.estacao_id || null, property_id: f.property_id || null }) + ', de ' + pv.data_inicio + ' a ' + D;
    const ind = (x) => INDICADORES_REPRO_MODELO.map((kk) => [kk, x[kk].valor, x[kk].motivo]);
    if (m.semEstacao) {
      const errados = INDICADORES_REPRO_MODELO.filter((kk) => t[kk].valor !== null || t[kk].motivo !== 'SEM_ESTACAO');
      if (linhas.length || errados.length) ruim('REPRODUCAO_MODELO', rot + ': nenhuma estação no modelo e o relatório trouxe ' + linhas.length + ' linha(s) e ' + errados.join(', ') + ' fora de SEM_ESTACAO');
      else contar('relatórios × modelo: reprodução sem estação');
      return;
    }
    const a = linhas.map((l) => [l.chave, l.valores.exposicao, l.valores.dg, l.valores.data_dg, l.valores.parto, l.valores.crias, l.valores.iep_dias]).sort((x, y) => cmp(x[0], y[0]));
    if (JSON.stringify(a) !== JSON.stringify(m.linhas)) { const i = a.findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(m.linhas[j])); ruim('REPRODUCAO_MODELO', rot + ': ' + a.length + ' fêmea(s) exposta(s) × ' + m.linhas.length + ' no modelo; a primeira diferente ' + JSON.stringify(a[i] || null) + ' × o modelo ' + JSON.stringify(m.linhas[i] || null)); return; }
    const ta = [t.expostas.valor].concat(ind(t));
    const tb = [m.ind.expostas].concat(ind(m.ind));
    if (JSON.stringify(ta) !== JSON.stringify(tb)) { ruim('REPRODUCAO_MODELO', rot + ': os indicadores ' + JSON.stringify(ta) + ' × o modelo ' + JSON.stringify(tb)); return; }
    // Os subtotais de cada estação (o nome; o nome repetido entre as estações com exposta leva o início).
    const conta = new Map();
    m.estacoes.forEach((x) => conta.set(x.e.nome, (conta.get(x.e.nome) || 0) + 1));
    const porNome = new Map();
    m.estacoes.forEach((x) => { const nome = conta.get(x.e.nome) > 1 ? x.e.nome + ' (início em ' + br(x.e.data_inicio) + ')' : x.e.nome; (porNome.get(nome) || porNome.set(nome, []).get(nome)).push(...x.femeas); });
    const ga = (primeira.subtotais ? primeira.subtotais.grupos : []).map((g) => { const tg = Object.fromEntries(g.totais.map((x) => [x.id, x])); return [String(g.valor), tg.expostas.valor].concat(ind(tg)); }).sort((x, y) => cmp(x[0], y[0]));
    const gb = Array.from(porNome.entries()).map(([nome, fs]) => { const x = indicadoresReproModelo(sis, S, fs, D); return [String(nome), x.expostas].concat(ind(x)); }).sort((x, y) => cmp(x[0], y[0]));
    if (JSON.stringify(ga) !== JSON.stringify(gb)) ruim('REPRODUCAO_MODELO', rot + ': os subtotais por estação ' + JSON.stringify(ga).slice(0, 400) + ' × o modelo ' + JSON.stringify(gb).slice(0, 400));
    else contar('relatórios × modelo: reprodução (fêmeas, indicadores e subtotais)' + (f.estacao_id ? ' (estação escolhida)' : '') + (gb.length > 1 ? ' (várias estações)' : '') + (m.ind.prenhez.valor !== null ? ' (prenhez com número)' : ''));
  },
};
/**
 * (3) Os 17 relatórios com filtros sorteados: os totais = a conta das linhas de todas as páginas, a paginação (outro tamanho, as
 * páginas juntas = a consulta inteira), a cota de cada página, o CSV do aparelho × a consulta, a exportação de um relatório por vez
 * (XLSX e PDF alternados, com os filtros) × a consulta, a pureza (nenhuma gravação), o R-14 (a data antes do marco zero sem número)
 * e a fonte única com os filtros (FONTE_UNICA_FILTRADA).
 */
function oraculoRelatoriosFiltrados(sis, S, k) {
  if (!S.marco || S.marco > HOJE) return [];
  const out = [];
  const ruim = (cod, msg) => { if (out.length < 6) out.push(falha('RELATORIO5:' + cod, msg)); };
  const cat = sis.api('relatorio.catalogo', {});
  if (!cat.ok) return [falha('RELATORIO5:CATALOGO', 'o catálogo foi recusado: ' + JSON.stringify(cat.error).slice(0, 400))];
  const max = cat.data.tamanho.maximo;
  const sorteio = sorteadorF5(sis, k, 23);
  const escritas0 = sis.gas.falhas.escritas();
  const dv0 = sis.versao();
  if (!sis.clienteF5) sis.clienteF5 = require('./apoio-telas').cliente(sis);
  const defs = cat.data.relatorios;
  const exportar = defs[Math.floor(k / 5) % defs.length].id;
  let aExportar = null;
  defs.forEach((def, iDef) => {
    const filtros = filtrosDoRelatorioF5(sis, S, def, sorteio, k);
    const rot = def.id + ' ' + JSON.stringify(filtros);
    const paginas = [];
    for (let p = 1; !paginas.length || p <= paginas[0].n_paginas; p++) {
      const m = sis.gas.requisicoes.medir(() => sis.api('relatorio.obter', { id: def.id, filtros, pagina: p, tamanho: max }));
      if (!m.valor.ok) { ruim('RECUSA', rot + ', página ' + p + ': ' + m.valor.error.code + ' ' + m.valor.error.message); return; }
      paginas.push(m.valor.data);
      const repetidas = Object.keys(m.porAba).filter((a) => m.porAba[a] > 1);
      if (m.leituras > 2 || m.gravacoes || m.drive.gravacoes || repetidas.length) ruim('COTA', rot + ', página ' + p + ': ' + m.leituras + ' leitura(s), ' + m.gravacoes + ' gravação(ões); abas lidas mais de uma vez: ' + repetidas.join(', '));
    }
    const primeira = paginas[0];
    const linhas = paginas.flatMap((x) => x.linhas);
    R.oraculoTotais(primeira, linhas).forEach((x) => ruim('TOTAIS', rot + ': ' + x));
    paginas.forEach((x, i) => { if (JSON.stringify(x.totais) !== JSON.stringify(primeira.totais) || x.n_linhas !== primeira.n_linhas || x.pagina !== i + 1) ruim('PAGINAS', rot + ': a página ' + (i + 1) + ' trouxe outros totais ou outro número de linhas'); });
    if (linhas.length > 1 && (k + iDef) % 3 === 0) {
      const t = Math.max(1, Math.ceil(linhas.length / (2 + ((k + iDef) % 3))));
      const juntas = [];
      let nP = 1;
      for (let p = 1; p <= nP; p++) {
        const r = sis.api('relatorio.obter', { id: def.id, filtros, pagina: p, tamanho: t });
        if (!r.ok) { ruim('RECUSA', rot + ', página ' + p + ' de ' + t + ': ' + r.error.code); return; }
        nP = r.data.n_paginas;
        juntas.push(...r.data.linhas);
      }
      if (JSON.stringify(juntas) !== JSON.stringify(linhas)) ruim('PAGINAS', rot + ': as páginas de ' + t + ' linha(s), juntas, não são a consulta inteira');
      else contar('relatórios com filtros: paginação conferida');
    }
    R.oraculoCsv(R.csvDoCliente(sis.clienteF5, primeira, linhas), primeira, linhas).forEach((x) => ruim('CSV', rot + ': ' + x));
    contar('relatórios com filtros: CSV × obter');
    // R-14: a data da consulta antes do marco zero não tem número (o motivo, nenhuma linha).
    const dataRef = def.datado === 'D' ? filtros.data : def.datado === 'P' ? filtros.data_fim : null;
    if (dataRef && dataRef < S.marco) {
      if (primeira.motivo !== 'ANTERIOR_AO_MARCO_ZERO' || linhas.length) ruim('R14_ANTES_DO_MARCO', rot + ': a data é anterior ao marco zero e o relatório veio com o motivo ' + primeira.motivo + ' e ' + linhas.length + ' linha(s)');
      else contar('relatórios com filtros: antes do marco zero sem número');
    } else if (!primeira.motivo && FONTE_UNICA_FILTRADA[def.id] && (def.id !== 'historico' || filtros.animal_id)) FONTE_UNICA_FILTRADA[def.id](sis, S, filtros, primeira, linhas, (cod, msg) => ruim(cod, rot + ': ' + msg));
    if (def.id === exportar) aExportar = { id: def.id, filtros, primeira, linhas, rot };
    contar('relatórios com filtros: ' + def.id + ' conferido');
  });
  // A pureza das consultas (antes da exportação, que grava na planilha temporária e tem a conferência dela no oráculo 7).
  if (sis.gas.falhas.escritas() !== escritas0 || sis.versao() !== dv0) ruim('PUREZA', 'as consultas dos relatórios com filtros gravaram na planilha (' + (sis.gas.falhas.escritas() - escritas0) + ' escrita(s); versão dos dados ' + dv0 + ' → ' + sis.versao() + ')');
  // A exportação de um relatório por vez, com os filtros sorteados (XLSX e PDF alternados) × relatorio.obter.
  if (aExportar) {
    const formato = Math.floor(k / (5 * defs.length)) % 2 ? 'PDF' : 'XLSX';
    R.oraculoExportacao(sis, aExportar.id, aExportar.filtros, aExportar.primeira, aExportar.linhas, { formatos: [formato] }).forEach((x) => ruim('EXPORTACAO', aExportar.rot + ' ' + x));
    contar('relatórios com filtros: exportação ' + formato + ' × obter');
  }
  return out;
}
/**
 * (7) Os alertas consolidados × as condições do modelo das linhas cruas (não as de outra consulta do sistema): a carência (os animais
 * com carência que termina em hoje ou depois, pela agenda do modelo), o sanitário vencido (os do modelo; igual quando o modelo cobre
 * todos os protocolos ativos, senão contido) e o rateio desatualizado (o lançamento cujo rateio que vale tem a base refeita hoje
 * diferente da gravada: o do modelo que acusa está no alerta, e o alerta só traz o que o modelo acusa ou não sabe refazer); e a cota
 * da lista e do painel com os alertas (≤ 2 leituras, aba lida uma vez, nenhuma gravação).
 */
function oraculoAlertasModelo(sis, S) {
  if (!S.marco || S.marco > HOJE) return [];
  const out = [];
  const ruim = (cod, msg) => { if (out.length < 4) out.push(falha('ALERTAS_MODELO:' + cod, msg)); };
  const m = sis.gas.requisicoes.medir(() => sis.api('alerta.listar', {}));
  if (!m.valor.ok) return [falha('ALERTAS_MODELO:RECUSA', 'alerta.listar recusado: ' + m.valor.error.code)];
  const cota = (rot, x) => { const rep = Object.keys(x.porAba).filter((a) => x.porAba[a] > 1); if (x.leituras > 2 || x.gravacoes || x.drive.gravacoes || rep.length) ruim('COTA', rot + ': ' + x.leituras + ' leitura(s), ' + x.gravacoes + ' gravação(ões); abas lidas mais de uma vez: ' + rep.join(', ')); };
  cota('alerta.listar', m);
  const md = sis.gas.requisicoes.medir(() => sis.api('dashboard.obter', { com_alertas: true }));
  if (md.valor.ok) cota('dashboard.obter com os alertas', md);
  const al = new Map(m.valor.data.alertas.map((a) => [a.codigo, a]));
  const idsDe = (cod) => (al.get(cod) && Array.isArray(al.get(cod).ids) ? al.get(cod).ids.slice().sort() : []);
  const ag = modeloAgenda(S, HOJE, categoriasNaData(sis, S, HOJE));
  const car = Array.from(new Set(ag.car.map((x) => x.split('|')[0]))).sort();
  if (JSON.stringify(idsDe('EM_CARENCIA')) !== JSON.stringify(car)) ruim('EM_CARENCIA', 'em carência: o alerta traz ' + idsDe('EM_CARENCIA').length + ' animal(is) e o modelo ' + car.length);
  else if (car.length) contar('alertas × modelo: carência');
  const venc = Array.from(new Set(ag.pend.filter((x) => x.split('|')[4] === 'VENCIDA').map((x) => x.split('|')[0]))).sort();
  const ativos = (S.t.PROTOCOLOS_SANITARIOS || []).filter((p) => p.ativo !== false);
  const todos = ativos.every((p) => ag.modelados.has(p.protocol_id));
  const alerta = idsDe('SANITARIO_VENCIDO');
  if (todos ? JSON.stringify(alerta) !== JSON.stringify(venc) : venc.some((id) => alerta.indexOf(id) < 0)) ruim('SANITARIO_VENCIDO', 'sanitário vencido: o alerta traz ' + alerta.length + ' animal(is) e o modelo ' + venc.length + (todos ? '' : ' (o modelo cobre parte dos protocolos: o dele dentro do alerta)'));
  else if (venc.length) contar('alertas × modelo: sanitário vencido' + (todos ? '' : ' (contido)'));
  const F = fatosDasVisoes(S);
  const acusa = new Set();
  const naoSabe = new Set();
  F.L.forEach((l) => {
    const r = rateioDoLancamentoEm(F, l.fid, '9999-12-31');
    if (!r || (S.ev.get(r.event_id) || {}).event_type !== 'RATEIO') return;
    const x = rateioDesatualizadoModelo(S, r);
    if (x === null) naoSabe.add(l.fid); else if (x) acusa.add(l.fid);
  });
  const rd = idsDe('RATEIO_DESATUALIZADO');
  const faltam = Array.from(acusa).filter((id) => rd.indexOf(id) < 0);
  const sobram = rd.filter((id) => !acusa.has(id) && !naoSabe.has(id));
  if (faltam.length || sobram.length) ruim('RATEIO_DESATUALIZADO', 'rateio desatualizado: o modelo acusa e o alerta não traz ' + JSON.stringify(faltam) + '; o alerta traz e o modelo não acusa ' + JSON.stringify(sobram));
  else if (acusa.size) contar('alertas × modelo: rateio desatualizado');
  contar('alertas × modelo: conferidos');
  return out;
}
// ------------------------------------------------------------------ Fuzz das Fases 1 a 5, passada 3 ----
/** O parâmetro numérico do modelo (a linha de CONFIGURACOES ou o padrão da semente do código); sem número, o padrão dado. */
function numeroModelo(sis, S, chave, padrao) {
  const v = parametroModelo(sis, S, chave);
  return typeof v === 'number' && isFinite(v) ? v : padrao;
}
/**
 * Fuzz das Fases 1 a 5, passada 3 (CONTRATOS, seção 82): os dias de [de, ate) em cada pasto pelo replay — cada dia vai para o pasto em
 * que o animal está no FIM dele (o dia da troca já é do pasto novo; o animal sem pasto, 'SEM_PASTO'). Outra formulação que a das
 * estadas do servidor (o início e o fim de cada estada): a mesma regra contada dia a dia. → Map(pasture_id | 'SEM_PASTO' → dias).
 */
function diasPorPastoModelo(S, id, de, ate) {
  const out = new Map();
  const soma = (p, n) => { if (n > 0) { const k = p || 'SEM_PASTO'; out.set(k, (out.get(k) || 0) + n); } };
  const trocas = Array.from(new Set(S.linhasDe(id).filter((l) => !DE_FATO(l) && l.data > de && l.data < ate).map((l) => l.data))).sort();
  let dia = de;
  let pasto = presenca(S, id, de).pasto;
  trocas.forEach((d) => { soma(pasto, diasEntre(dia, d)); dia = d; pasto = presenca(S, id, d).pasto; });
  soma(pasto, diasEntre(dia, ate));
  return out;
}
/** As permanências do animal no rebanho pelo replay: [{ini, fim}] (os dois limites inclusivos; fim null = aberta). */
function permanenciasModelo(S, id) {
  const per = [];
  S.linhasDe(id).filter((l) => !DE_FATO(l)).forEach((l) => { if (l.efeito === 1) per.push({ ini: l.data, fim: null }); else if (l.efeito === -1 && per.length) per[per.length - 1].fim = l.data; });
  return per;
}
/**
 * O GMD dos grupos pelo modelo das linhas cruas (07, seção 8.1: "o ganho de cada intervalo é dividido na proporção dos dias em cada
 * pasto"; CONTRATOS, seções 72 e 75): as pesagens individuais de [ini, fim] (balança; fita só com `gmd_aceita_fita`; a última de cada
 * dia) dos animais que valem, com o sexo do cadastro; os intervalos entre pesagens consecutivas na mesma permanência no rebanho; o
 * animal só entra com os dias dos intervalos somando ao menos `gmd_intervalo_min_dias`; cada intervalo vai para a categoria do animal no
 * início dele e para os pastos pelos dias em cada um (a propriedade do pasto; sem pasto, a da entrada). Os grupos: Σ ganho ÷ Σ dias, o n
 * (os animais) e o mínimo `indicador_n_minimo`. f: {sexo?, pasture_id?, property_id?, category_id?}. → {geral, porPasto, porCat}, cada
 * indicador {n, dias, ganho_kg, valor, motivo} com o motivo da célula vazia dos relatórios (SEM_GANHO_MEDIDO, N_MINIMO).
 */
function ganhosModelo(sis, S, ini, fim, f) {
  const minDias = numeroModelo(sis, S, 'gmd_intervalo_min_dias', 28);
  const nMin = numeroModelo(sis, S, 'indicador_n_minimo', 5);
  const novo = () => ({ ganho: 0, dias: 0, animais: new Set() });
  const grupo = (m, k) => m.get(k) || m.set(k, novo()).get(k);
  const g = { geral: novo(), porPasto: new Map(), porCat: new Map() };
  const porAnimal = new Map();
  pesagensIndividuaisTodas(S).forEach((p) => {
    if (p.data_pesagem < ini || p.data_pesagem > fim) return;
    (porAnimal.get(p.animal_id) || porAnimal.set(p.animal_id, []).get(p.animal_id)).push(p);
  });
  porAnimal.forEach((ps, id) => {
    const a = animalQueVale(S, id);
    if (!a || a.situacao_cadastral === 'EXTERNO' || (!vazioF5(f.sexo) && a.sexo !== f.sexo)) return;
    const serie = ps.map((p) => { const e = S.ev.get(p.event_id); return { p, data: p.data_pesagem, raiz: e ? S.raiz(e) : 0, seq: e ? e.event_seq : 0 }; })
      .sort((x, y) => cmp(x.data, y.data) || x.raiz - y.raiz || x.seq - y.seq || cmp(String(x.p.weight_id), String(y.p.weight_id)));
    const dias = [];
    serie.forEach((x) => { if (dias.length && dias[dias.length - 1].data === x.data) dias[dias.length - 1] = x; else dias.push(x); });
    const per = permanenciasModelo(S, id);
    const perDe = (d) => per.findIndex((x) => d >= x.ini && (x.fim === null || d <= x.fim));
    const ints = [];
    for (let i = 1; i < dias.length; i++) {
      const pa = perDe(dias[i - 1].data);
      if (pa < 0 || pa !== perDe(dias[i].data)) continue;
      ints.push({ de: dias[i - 1].data, ate: dias[i].data, ganho: R.arred(dias[i].p.peso_kg - dias[i - 1].p.peso_kg, 1), dias: diasEntre(dias[i - 1].data, dias[i].data) });
    }
    if (ints.reduce((t, v) => t + v.dias, 0) < minDias) return;
    ints.forEach((v) => {
      const c = categoriaModelo(S, id, v.de);
      const catId = c ? c.category_id : 'SEM_CATEGORIA';
      if (!vazioF5(f.category_id) && catId !== f.category_id) return;
      const entrada = S.linhasDe(id).filter((l) => l.efeito === 1 && l.data <= v.de).pop();
      diasPorPastoModelo(S, id, v.de, v.ate).forEach((d, pid) => {
        if (!vazioF5(f.pasture_id) && pid !== f.pasture_id) return;
        if (!vazioF5(f.property_id) && propriedadeModelo(S, pid === 'SEM_PASTO' ? null : pid, entrada ? entrada.ev : null) !== f.property_id) return;
        const parte = v.ganho * d / v.dias;
        [g.geral, grupo(g.porPasto, pid), grupo(g.porCat, catId)].forEach((x) => { x.ganho += parte; x.dias += d; x.animais.add(id); });
      });
    });
  });
  const ind = (x) => {
    const n = x.animais.size;
    const valor = n >= nMin && x.dias > 0 ? R.arred(x.ganho / x.dias, 3) : null;
    return { n, dias: x.dias, ganho_kg: x.dias ? R.arred(x.ganho, 1) : null, valor, motivo: valor !== null ? null : !n ? 'SEM_GANHO_MEDIDO' : n < nMin ? 'N_MINIMO' : 'DADOS_INSUFICIENTES' };
  };
  const mapa = (m) => new Map(Array.from(m.entries()).map(([k, x]) => [k, ind(x)]));
  return { geral: ind(g.geral), porPasto: mapa(g.porPasto), porCat: mapa(g.porCat) };
}
/** Os registros reprodutivos que valem de cada fêmea, na ordem (data, posição na cadeia, sequência, id), uma vez por estado. */
function reproPorAnimalModelo(S) {
  if (S._repro) return S._repro;
  const m = new Map();
  (S.t.REPRODUCAO || []).forEach((r) => {
    if (!vazioF5(r.event_id) && !S.vig.get(r.event_id)) return;
    const e = S.ev.get(r.event_id);
    (m.get(r.animal_id) || m.set(r.animal_id, []).get(r.animal_id)).push(Object.assign({}, r, { _raiz: e ? S.raiz(e) || 0 : 0, _seq: e ? e.event_seq || 0 : 0 }));
  });
  m.forEach((l) => l.sort(ordemReproModelo));
  S._repro = m;
  return m;
}
const ordemReproModelo = (a, b) => cmp(a.data, b.data) || a._raiz - b._raiz || a._seq - b._seq || cmp(String(a.reproduction_id), String(b.reproduction_id));
const EXPOEM_MODELO = ['EXPOSICAO', 'COBERTURA', 'INSEMINACAO'];
const SAIDAS_REPRO_MODELO = ['VENDA', 'MORTE', 'DESCARTE', 'AJUSTE_INVENTARIO'];
/** A primeira saída do rebanho do animal (venda, morte, descarte, baixa na contagem) que satisfaz `cond`, ou null. */
function saidaModelo(S, id, cond) {
  return S.linhasDe(id).filter((l) => l.efeito === -1 && SAIDAS_REPRO_MODELO.indexOf(l.tipo) >= 0 && cond(l)).map((l) => ({ data: l.data, tipo: l.tipo }))[0] || null;
}
/** Utils.somaMeses pelo modelo: o mesmo dia n meses depois (o último dia do mês quando ele não tem aquele dia). */
function somaMesesModelo(d, n) {
  const total = Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7)) - 1 + n;
  const ano = Math.floor(total / 12);
  const mes = total % 12 + 1;
  const ultimo = [31, ano % 4 === 0 && (ano % 100 !== 0 || ano % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mes - 1];
  return String(ano).padStart(4, '0') + '-' + String(mes).padStart(2, '0') + '-' + String(Math.min(Number(d.slice(8, 10)), ultimo)).padStart(2, '0');
}
/**
 * As fêmeas expostas de uma estação na data D pelo modelo das linhas cruas (07, seção 8.3): exposta = com exposição, cobertura ou
 * inseminação vinculada à estação até D; o início e o fim da exposição na estação e a janela de parto [início + dias − tolerância, fim +
 * dias + tolerância]; o parto da estação = o primeiro parto depois do início cuja exposição mais recente com a janela que o contém é da
 * estação; o último diagnóstico conclusivo da estação (com a estação, o dela; sem, o da exposição mais recente antes dele, dentro de
 * [início, fim + dias]); o aborto da estação (o dono: a estação do último diagnóstico positivo do ciclo, ou a da exposição mais recente
 * antes dele); a primeira saída do rebanho desde o início. Só os registros até D.
 */
function expostasModelo(sis, S, est, D) {
  const dias = numeroModelo(sis, S, 'dias_gestacao', 0);
  const tol = numeroModelo(sis, S, 'parto_tolerancia_dias', 0);
  const estPorId = new Map((S.t.ESTACOES_MONTA || []).map((e) => [e.estacao_id, e]));
  const porAnimal = reproPorAnimalModelo(S);
  const ids = [];
  porAnimal.forEach((regs, id) => { if (regs.some((r) => EXPOEM_MODELO.indexOf(r.tipo_evento) >= 0 && r.estacao_id === est.estacao_id && r.data <= D)) ids.push(id); });
  return ids.map((id) => {
    const regs = porAnimal.get(id).filter((r) => r.data <= D);
    const exp = regs.filter((r) => EXPOEM_MODELO.indexOf(r.tipo_evento) >= 0);
    const deE = exp.filter((r) => r.estacao_id === est.estacao_id);
    const fimExp = (r) => { if (r.tipo_evento !== 'EXPOSICAO') return r.data; if (!vazioF5(r.data_fim)) return r.data_fim; const e = !vazioF5(r.estacao_id) ? estPorId.get(r.estacao_id) : null; return e ? e.data_fim : r.data; };
    const inicio = deE[0].data;
    const fim = deE.reduce((m, r) => { const x = fimExp(r); return x > m ? x : m; }, inicio);
    const janela = { ini: somaDias(inicio, dias - tol), fim: somaDias(fim, dias + tol) };
    const antes = (r) => exp.reduce((m, x) => (ordemReproModelo(x, r) < 0 && (!m || ordemReproModelo(x, m) > 0) ? x : m), null);
    let parto = null;
    regs.forEach((r) => {
      if (parto || r.tipo_evento !== 'PARTO' || r.data < inicio) return;
      const dono = exp.reduce((m, x) => (r.data >= somaDias(x.data, dias - tol) && r.data <= somaDias(fimExp(x), dias + tol) && (!m || ordemReproModelo(x, m) > 0) ? x : m), null);
      if (dono && dono.estacao_id === est.estacao_id) parto = r;
    });
    const dgs = regs.filter((r) => {
      if (r.tipo_evento !== 'DIAGNOSTICO_GESTACAO' || r.resultado === 'INCONCLUSIVO') return false;
      if (!vazioF5(r.estacao_id)) return r.estacao_id === est.estacao_id;
      if (r.data < inicio || r.data > somaDias(fim, dias)) return false;
      const d = antes(r);
      return !!d && d.estacao_id === est.estacao_id;
    });
    const donoDoAborto = (ab) => {
      let dg = null;
      regs.forEach((r) => {
        if (ordemReproModelo(r, ab) >= 0) return;
        if (r.tipo_evento === 'PARTO' || r.tipo_evento === 'ABORTO') dg = null;
        else if (r.tipo_evento === 'DIAGNOSTICO_GESTACAO' && r.resultado !== 'INCONCLUSIVO') dg = r;
      });
      if (dg && dg.resultado === 'POSITIVO' && !vazioF5(dg.estacao_id)) return dg.estacao_id;
      const x = antes(dg && dg.resultado === 'POSITIVO' ? dg : ab);
      return x ? (vazioF5(x.estacao_id) ? '' : x.estacao_id) : null;
    };
    const abortos = regs.filter((r) => r.tipo_evento === 'ABORTO' && r.data >= inicio && r.data <= janela.fim && donoDoAborto(r) === est.estacao_id);
    return {
      id, inicio, janela, ultimo_dg: dgs.length ? dgs[dgs.length - 1] : null, parto, aborto: abortos.length ? abortos[abortos.length - 1] : null,
      saida: saidaModelo(S, id, (l) => l.data >= inicio),
    };
  });
}
/**
 * Os indicadores da 8.3 sobre as fêmeas expostas (de uma ou várias estações) na data D, pelo modelo: a cobertura do diagnóstico e a
 * prenhez (entre as diagnosticadas com a cobertura abaixo do mínimo; quem saiu antes do diagnóstico fora do denominador), a parição, a
 * natalidade e a desmama (quem saiu sem desfecho antes do fim da janela de parto fora), a perda gestacional, a mortalidade até a desmama
 * (a cria morta ou baixada na contagem antes da desmama e antes da idade padrão dela) e o IEP. Cada taxa: {valor, motivo} (o
 * denominador abaixo de `indicador_n_minimo`: vazio, DADOS_INSUFICIENTES).
 */
function indicadoresReproModelo(sis, S, femeas, D) {
  const nMin = numeroModelo(sis, S, 'indicador_n_minimo', 5);
  const cobMin = numeroModelo(sis, S, 'prenhez_cobertura_dg_min_pct', 90);
  const idadeDesmama = parametroModelo(sis, S, 'idade_desmama_padrao_meses');
  const taxa = (num, den, min) => (!den || den < min ? { valor: null, motivo: 'DADOS_INSUFICIENTES' } : { valor: R.arred(num / den * 100, 1), motivo: null });
  const abortou = (x) => !!x.aborto && x.aborto.data <= D && !(x.ultimo_dg && x.ultimo_dg.data <= D && x.ultimo_dg.resultado === 'POSITIVO' && ordemReproModelo(x.ultimo_dg, x.aborto) > 0);
  const desfecho = (x) => (x.parto && x.parto.data <= D ? 'PARTO' : abortou(x) ? 'ABORTO' : x.ultimo_dg && x.ultimo_dg.data <= D && x.ultimo_dg.resultado === 'NEGATIVO' ? 'VAZIA' : null);
  const saiu = (x) => !!x.saida && x.saida.data <= D;
  const baseDg = femeas.filter((x) => x.ultimo_dg || !saiu(x));
  const diag = baseDg.filter((x) => x.ultimo_dg && x.ultimo_dg.data <= D);
  const prenhas = diag.filter((x) => x.ultimo_dg.resultado === 'POSITIVO');
  const cobertura = taxa(diag.length, baseDg.length, 1);
  const prenhez = cobertura.valor !== null && cobertura.valor < cobMin ? taxa(prenhas.length, diag.length, nMin) : taxa(prenhas.length, baseDg.length, nMin);
  const semDesfecho = (x) => !desfecho(x) && saiu(x) && x.saida.data <= x.janela.fim;
  const base = femeas.filter((x) => !semDesfecho(x));
  const paridas = base.filter((x) => desfecho(x) === 'PARTO');
  let vivos = 0;
  const crias = [];
  paridas.forEach((x) => {
    vivos += typeof x.parto.qtd_nascidos_vivos === 'number' ? x.parto.qtd_nascidos_vivos : 0;
    S.linhas.forEach((l) => { if (l.ev === x.parto.event_id && l.papel === 'CRIA') crias.push(l.animal); });
  });
  const desmamada = (id) => (S.porAnimal.get(id) || []).some((l) => l.tipo === 'DESMAMA' && l.papel === 'SUJEITO' && l.data <= D);
  const desmamadas = crias.filter(desmamada);
  const mortas = crias.filter((id) => {
    if (desmamada(id)) return false;
    const s = saidaModelo(S, id, (l) => l.data <= D);
    if (!s) return false;
    const a = S.animais.get(id);
    const corte = typeof idadeDesmama === 'number' && a && !vazioF5(a.data_nascimento) ? somaMesesModelo(a.data_nascimento, idadeDesmama) : null;
    if (corte !== null && s.data > corte) return false;
    return s.tipo === 'MORTE' || s.tipo === 'AJUSTE_INVENTARIO';
  });
  const prenhasPerda = prenhas.filter((x) => !semDesfecho(x));
  const perdas = prenhasPerda.filter((x) => !(x.parto && x.parto.data <= D) && (abortou(x) || x.janela.fim < D));
  const intervalos = [];
  paridas.forEach((x) => { const i = iepModelo(S, x.id, x.parto); if (i !== null) intervalos.push(i); });
  const iep = intervalos.length >= nMin ? R.arred(intervalos.reduce((t, v) => t + v, 0) / intervalos.length, 0) : null;
  return {
    expostas: femeas.length, cobertura_dg: cobertura, prenhez, paricao: taxa(paridas.length, base.length, nMin), natalidade: taxa(vivos, base.length, nMin),
    perda_gestacional: taxa(perdas.length, prenhasPerda.length, nMin), desmama: taxa(desmamadas.length, base.length, nMin), mortalidade_ate_desmama: taxa(mortas.length, crias.length, nMin),
    iep_dias: { valor: iep, motivo: iep === null ? 'DADOS_INSUFICIENTES' : null },
  };
}
/** O IEP do parto (os dias desde o parto anterior da matriz, entre todos os que valem), ou null no primeiro. */
function iepModelo(S, id, parto) {
  const ps = (reproPorAnimalModelo(S).get(id) || []).filter((r) => r.tipo_evento === 'PARTO');
  const i = ps.findIndex((r) => r.reproduction_id === parto.reproduction_id);
  return i > 0 ? diasEntre(ps[i - 1].data, ps[i].data) : null;
}
/**
 * O relatório 12 (Reprodução) pelo modelo: as estações (a do filtro E, ou as que começaram no período; nenhuma depois de D; com a
 * propriedade, só as dela) com fêmea exposta até D; uma linha por estação e fêmea, com a exposição, o diagnóstico, o parto, as crias
 * nascidas vivas e o IEP; os indicadores das estações juntas; e as estações com exposta ({e, femeas}, para os subtotais). Sem
 * estação nenhuma: os indicadores vazios com SEM_ESTACAO.
 */
function reproducaoModelo(sis, S, f, inicio, D) {
  const pr = vazioF5(f.property_id) ? null : f.property_id;
  const ests = (vazioF5(f.estacao_id) ? (S.t.ESTACOES_MONTA || []).filter((e) => e.data_inicio >= inicio && e.data_inicio <= D) : (S.t.ESTACOES_MONTA || []).filter((e) => e.estacao_id === f.estacao_id))
    .filter((e) => e.data_inicio <= D && (pr === null || e.property_id === pr));
  if (!ests.length) return { semEstacao: true, linhas: [], ind: null, estacoes: [] };
  const linhas = [];
  let todas = [];
  const estacoes = [];
  ests.forEach((e) => {
    const fs = expostasModelo(sis, S, e, D);
    todas = todas.concat(fs);
    if (fs.length) estacoes.push({ e, femeas: fs });
    fs.forEach((x) => {
      const parto = x.parto;
      linhas.push([e.estacao_id + '|' + x.id, x.inicio, x.ultimo_dg ? (x.ultimo_dg.resultado === 'POSITIVO' ? 'Prenha' : x.ultimo_dg.resultado === 'NEGATIVO' ? 'Vazia' : x.ultimo_dg.resultado) : null, x.ultimo_dg ? x.ultimo_dg.data : null,
        parto ? parto.data : null, parto ? (typeof parto.qtd_nascidos_vivos === 'number' ? parto.qtd_nascidos_vivos : 0) : null, parto ? iepModelo(S, x.id, parto) : null]);
    });
  });
  linhas.sort((a, b) => cmp(a[0], b[0]));
  return { semEstacao: false, linhas, ind: indicadoresReproModelo(sis, S, todas, D), estacoes };
}
/**
 * O valor de cada animal do rebanho em D com os filtros pelo modelo (07, seção 7): o replay com os filtros, a categoria e o peso
 * vigente em D e o preço das linhas cruas de TABELA_PRECOS (`modeloPreco`, `modeloValor`). → [{id, pasto, cat, valor, linha}] (valor
 * null: sem referência, sem `linha`, ou sem peso numa base que o pede).
 */
function valoracaoItensModelo(sis, S, D, f) {
  return presentesModelo(S, D).filter((x) => casaModelo(S, f, x, D)).map((x) => {
    const cat = categoriaModelo(S, x.id, D);
    const pv = pesoVigenteModelo(sis, S, x.id, D, cat);
    const m = modeloPreco(S, x.id, cat ? cat.category_id : null, D);
    return { id: x.id, pasto: x.pasto, cat: cat ? cat.category_id : null, valor: modeloValor(S, m.linha, pv.kg), linha: m.linha };
  });
}
/**
 * A valoração do rebanho em D com os filtros pelo modelo (07, seção 7; o item 11): [valor, motivo, n, parcial, cabeças, valoradas, sem
 * referência, sem peso]. Com cabeças e nenhuma valorada: só falta o peso (todas têm preço) → DADOS_INSUFICIENTES (a explicação do
 * peso); falta o preço em alguma → SEM_VALOR_DE_REFERENCIA (revisão da Fase 5, rodada 1, achado 5).
 */
function valoracaoModelo(sis, S, D, f) {
  const itens = valoracaoItensModelo(sis, S, D, f);
  let total = 0;
  let valoradas = 0;
  let semRef = 0;
  let semPeso = 0;
  itens.forEach((x) => { if (x.valor !== null) { total += x.valor; valoradas++; } else if (x.linha) semPeso++; else semRef++; });
  const cab = itens.length;
  return cab > 0 && valoradas === 0 ? [null, semPeso && !semRef ? 'DADOS_INSUFICIENTES' : 'SEM_VALOR_DE_REFERENCIA', 0, false, cab, 0, semRef, semPeso] : [total, null, valoradas, valoradas < cab, cab, valoradas, semRef, semPeso];
}
/**
 * O relatório 17 (Patrimônio pecuário) pelo modelo (07, seção 7: "valor por categoria e por pasto = a mesma soma, agrupada pelo
 * atributo do animal em D"): cada grupo (a categoria em D, ou o pasto no fim de D com o agrupamento por pasto) com as cabeças e o valor
 * estimado; o grupo sem nenhuma cabeça valorada sem número (SEM_PESO quando todas têm preço e falta o peso, SEM_PRECO_DE_REFERENCIA
 * senão — o código do relatório, revisão da Fase 5, rodada 1, achado 6; RN-085). → [[chave (SEM_CATEGORIA | SEM_PASTO sem ela), cabeças, estimado, motivo]] na ordem das chaves.
 */
function patrimonioGruposModelo(sis, S, D, f, porPasto) {
  const g = new Map();
  valoracaoItensModelo(sis, S, D, f).forEach((x) => {
    const k = porPasto ? x.pasto || 'SEM_PASTO' : x.cat || 'SEM_CATEGORIA';
    const v = g.get(k) || g.set(k, { cab: 0, n: 0, total: 0, semRef: 0, semPeso: 0 }).get(k);
    v.cab++;
    if (x.valor !== null) { v.n++; v.total += x.valor; } else if (x.linha) v.semPeso++; else v.semRef++;
  });
  return Array.from(g.entries()).map(([k, v]) => [k, v.cab, v.n ? v.total : null, v.n ? null : v.semPeso && !v.semRef ? 'SEM_PESO' : 'SEM_PRECO_DE_REFERENCIA']).sort((a, b) => cmp(a[0], b[0]));
}
const INDICADORES_REPRO_MODELO = ['cobertura_dg', 'prenhez', 'paricao', 'natalidade', 'perda_gestacional', 'desmama', 'mortalidade_ate_desmama', 'iep_dias'];
/**
 * Os casos do oráculo dirigido (passada 3): os registros cujo animal mudou de categoria ou de pasto depois do fato — a aplicação
 * sanitária (relatório 11: a categoria e o pasto do fim do dia da aplicação), a pesagem (8: a categoria e o pasto do dia, antes da
 * saída), a morte (13: a categoria do dia e o pasto de origem) e o intervalo entre pesagens individuais (10: a categoria no início
 * dele; 9: o pasto em que ele começou); e o animal num fim de mês passado com outra categoria ou outro pasto que hoje (17, o
 * patrimônio em D com a categoria ou o pasto de D) e a estação de monta na véspera de um registro reprodutivo de uma exposta (12: só
 * os registros até D). Cada caso: {rel, de, ate, filtros, chave: {vem} | {nao} | null, tipo, datado? ('D': o relatório da data de),
 * exato? (o período sem folga em volta)}.
 */
function casosDirigidosF5(S) {
  const casos = [];
  const cat = (id, d) => { const c = categoriaModelo(S, id, d); return c ? c.category_id : null; };
  const hoje = new Map();
  const deHoje = (id) => hoje.get(id) || hoje.set(id, { cat: cat(id, HOJE), pasto: presenca(S, id, HOJE).pasto || null }).get(id);
  const vale = (id) => { const a = animalQueVale(S, id); return !!a && a.situacao_cadastral !== 'EXTERNO'; };
  const noControle = (d) => !vazioF5(d) && d >= S.marco && d <= HOJE;
  // O atributo do dia do fato × o de hoje: com o do dia, o registro vem; com o de hoje (outro), não vem.
  const par = (rel, d, campo, doDia, deHojeV, chave, tipo) => {
    if (doDia === deHojeV) return;
    if (doDia) casos.push({ rel, de: d, ate: d, filtros: { [campo]: doDia }, chave: chave ? { vem: chave } : null, tipo: tipo + ' do dia do fato' });
    if (deHojeV) casos.push({ rel, de: d, ate: d, filtros: { [campo]: deHojeV }, chave: chave ? { nao: chave } : null, tipo: tipo + ' de hoje' });
  };
  (S.t.SANIDADE || []).forEach((r) => {
    if ((!vazioF5(r.event_id) && !S.vig.get(r.event_id)) || !noControle(r.data_aplicacao) || !vale(r.animal_id)) return;
    const h = deHoje(r.animal_id);
    const chave = r.event_id + '|' + r.animal_id;
    par('sanitario', r.data_aplicacao, 'category_id', cat(r.animal_id, r.data_aplicacao), h.cat, chave, 'sanitário: a categoria');
    par('sanitario', r.data_aplicacao, 'pasture_id', lugarNoDiaModelo(S, r.animal_id, r.data_aplicacao, true).pasto, h.pasto, chave, 'sanitário: o pasto');
  });
  (S.t.PESAGENS || []).forEach((p) => {
    if ((!vazioF5(p.event_id) && !S.vig.get(p.event_id)) || typeof p.peso_kg !== 'number' || !/^\d{4}-\d{2}-\d{2}$/.test(p.data_pesagem || '') || !noControle(p.data_pesagem) || !vale(p.animal_id)) return;
    const h = deHoje(p.animal_id);
    par('pesagens', p.data_pesagem, 'category_id', cat(p.animal_id, p.data_pesagem), h.cat, p.weight_id, 'pesagens: a categoria');
    par('pesagens', p.data_pesagem, 'pasture_id', lugarNoDiaModelo(S, p.animal_id, p.data_pesagem, false).pasto, h.pasto, p.weight_id, 'pesagens: o pasto');
  });
  S.linhas.forEach((l) => {
    if (l.pre || l.efeito !== -1 || l.tipo !== 'MORTE' || !noControle(l.data) || !vale(l.animal)) return;
    const chave = l.ev + '|' + l.animal;
    const c = cat(l.animal, l.data);
    const h = deHoje(l.animal);
    par('mortalidade', l.data, 'category_id', c, h.cat, chave, 'mortalidade: a categoria');
    // Depois da morte o animal não tem pasto: o caso é só o do pasto de origem (o registro vem).
    const origem = l.origem || presenca(S, l.animal, l.data).pastoDia || null;
    if (origem) casos.push({ rel: 'mortalidade', de: l.data, ate: l.data, filtros: { pasture_id: origem }, chave: { vem: chave }, tipo: 'mortalidade: o pasto de origem do dia do fato' });
  });
  const porAnimal = new Map();
  pesagensIndividuaisTodas(S).forEach((p) => { if (noControle(p.data_pesagem)) (porAnimal.get(p.animal_id) || porAnimal.set(p.animal_id, []).get(p.animal_id)).push(p.data_pesagem); });
  porAnimal.forEach((ds, id) => {
    if (!vale(id)) return;
    const datas = Array.from(new Set(ds)).sort();
    const h = deHoje(id);
    for (let i = 1; i < datas.length; i++) {
      const c = cat(id, datas[i - 1]);
      if (c && c !== h.cat) casos.push({ rel: 'desempenho_pasto', de: datas[i - 1], ate: datas[i], filtros: { category_id: c }, chave: null, tipo: 'desempenho por pasto: a categoria no início do intervalo' });
      const p = presenca(S, id, datas[i - 1]).pasto || null;
      if (p && p !== h.pasto) casos.push({ rel: 'desempenho', de: datas[i - 1], ate: datas[i], filtros: { pasture_id: p }, chave: null, tipo: 'desempenho por categoria: o pasto do intervalo' });
    }
  });
  // O patrimônio (17) num fim de mês passado com a categoria (ou o pasto, agrupado por pasto) do animal naquela data, quando ela não é a
  // de hoje: o grupo e o valor são os do animal em D (07, seção 7), não os de hoje.
  const fins = [];
  for (let m = S.marco.slice(0, 7); m < HOJE.slice(0, 7); m = somaMesesModelo(m + '-01', 1).slice(0, 7)) fins.push(somaDias(somaMesesModelo(m + '-01', 1), -1));
  Array.from(S.animais.keys()).sort().forEach((id) => {
    if (!vale(id)) return;
    const h = deHoje(id);
    fins.forEach((D) => {
      if (D < S.marco || !presenca(S, id, D).fim) return;
      const c = cat(id, D);
      if (c && c !== h.cat) casos.push({ rel: 'patrimonio', datado: 'D', de: D, ate: D, filtros: { category_id: c }, chave: null, tipo: 'patrimônio: a categoria em D' });
      const p = presenca(S, id, D).pasto || null;
      if (p && p !== h.pasto) casos.push({ rel: 'patrimonio', datado: 'D', de: D, ate: D, filtros: { pasture_id: p, agrupar: 'PASTO' }, chave: null, tipo: 'patrimônio: o pasto em D' });
    });
  });
  // A reprodução (12) de uma estação numa data D antes de um registro reprodutivo de uma exposta dela (o diagnóstico, o parto, o aborto
  // ou outra exposição): só os registros até D contam (07, seção 8.3; a regra de tempo).
  (S.t.ESTACOES_MONTA || []).forEach((e) => {
    if (!noControle(e.data_inicio)) return;
    const expostas = new Set();
    reproPorAnimalModelo(S).forEach((regs, id) => { if (regs.some((r) => EXPOEM_MODELO.indexOf(r.tipo_evento) >= 0 && r.estacao_id === e.estacao_id)) expostas.add(id); });
    const datas = new Set();
    expostas.forEach((id) => reproPorAnimalModelo(S).get(id).forEach((r) => { if (r.data > e.data_inicio && r.data <= HOJE) datas.add(somaDias(r.data, -1)); }));
    datas.forEach((D) => casos.push({ rel: 'reproducao', de: e.data_inicio, ate: D, exato: true, filtros: { estacao_id: e.estacao_id }, chave: null, tipo: 'reprodução: a estação na véspera de um registro' }));
  });
  return casos;
}
/**
 * (8) Passada 3 (CONTRATOS, seção 82): o oráculo dirigido do lugar e da categoria do dia do fato. Os filtros sorteados quase nunca
 * caem num registro cujo animal mudou de categoria ou de pasto depois do fato, e era aí que a regra "a categoria e o lugar do dia"
 * ficava sem prova (seção 81.6). Sorteia até dois casos de `casosDirigidosF5`, consulta o relatório num período curto em volta do
 * fato com o filtro do dia (o registro tem de vir) ou com o de hoje (o registro não pode vir), todas as páginas, e confere o
 * relatório inteiro pelo modelo (FONTE_UNICA_FILTRADA) e a pureza das consultas.
 */
function oraculoDirigidoF5(sis, S, k) {
  if (!S.marco || S.marco > HOJE) return [];
  const casos = casosDirigidosF5(S);
  if (!casos.length) return [];
  const out = [];
  const ruim = (cod, msg) => { if (out.length < 4) out.push(falha('DIRIGIDO5:' + cod, msg)); };
  const cat = sis.api('relatorio.catalogo', {});
  if (!cat.ok) return [falha('DIRIGIDO5:CATALOGO', 'o catálogo foi recusado: ' + JSON.stringify(cat.error).slice(0, 400))];
  const max = cat.data.tamanho.maximo;
  const sorteio = sorteadorF5(sis, k, 37);
  const escritas0 = sis.gas.falhas.escritas();
  const dv0 = sis.versao();
  // O tipo primeiro, depois o caso dele: os tipos com muitos casos (as mortes, as pesagens, os fins de mês do patrimônio) não tiram a
  // vez dos raros.
  const tipos = Array.from(new Set(casos.map((c) => c.tipo))).sort();
  const umCaso = () => { const t = tipos[sorteio(tipos.length)]; const doTipo = casos.filter((c) => c.tipo === t); return doTipo[sorteio(doTipo.length)]; };
  const escolhidos = [umCaso()];
  if (casos.length > 1) escolhidos.push(umCaso());
  escolhidos.forEach((c) => {
    const ini = c.exato ? c.de : somaDias(c.de, -sorteio(20));
    const fim = c.exato ? c.ate : somaDias(c.ate, sorteio(20));
    const filtros = c.datado === 'D' ? Object.assign({ data: c.de }, c.filtros) : Object.assign({ data_inicio: ini < S.marco ? S.marco : ini, data_fim: fim > HOJE ? HOJE : fim }, c.filtros);
    const rot = c.rel + ' ' + JSON.stringify(filtros) + ' (' + c.tipo + ')';
    const linhas = [];
    let primeira = null;
    for (let p = 1; !primeira || p <= primeira.n_paginas; p++) {
      const r = sis.api('relatorio.obter', { id: c.rel, filtros, pagina: p, tamanho: max });
      if (!r.ok) { ruim('RECUSA', rot + ', página ' + p + ': ' + r.error.code + ' ' + r.error.message); return; }
      if (!primeira) primeira = r.data;
      linhas.push(...r.data.linhas);
    }
    if (primeira.motivo) { ruim('MOTIVO', rot + ': o relatório veio sem número (' + primeira.motivo + ') num período depois do marco zero'); return; }
    const chaves = new Set(linhas.map((l) => l.chave));
    if (c.chave && c.chave.vem && !chaves.has(c.chave.vem)) ruim('DIA_DO_FATO', rot + ': o registro ' + c.chave.vem + ' não veio com o filtro do dia do fato');
    else if (c.chave && c.chave.nao && chaves.has(c.chave.nao)) ruim('DIA_DO_FATO', rot + ': o registro ' + c.chave.nao + ' veio com o filtro de hoje (o animal mudou depois do fato)');
    FONTE_UNICA_FILTRADA[c.rel](sis, S, filtros, primeira, linhas, (cod, msg) => ruim(cod, rot + ': ' + msg));
    contar('dirigido: ' + c.tipo);
  });
  if (sis.gas.falhas.escritas() !== escritas0 || sis.versao() !== dv0) ruim('PUREZA', 'as consultas dirigidas gravaram na planilha');
  return out;
}
/**
 * Os oráculos do fuzz das Fases 1 a 5 (passadas 1 a 3), a cada 5 passos e no fim de cada semente: o painel × o modelo, os 17
 * relatórios com filtros sorteados, os alertas × o modelo e (passada 3) o dirigido do dia do fato.
 */
function oraculosFase5(sis, S, k) {
  return oraculoPainelModelo(sis, S, k).concat(oraculoRelatoriosFiltrados(sis, S, k), oraculoAlertasModelo(sis, S), oraculoDirigidoF5(sis, S, k));
}

module.exports = {
  D0, HOJE, AVISOS, aleatorio, montar, tabelas, estado, presenca, oraculoGlobal, oraculoEfeito, oraculoRecusa, gerar, executar, rodar, reproduzir, encolher, relatorio, opcoesDaSemente,
  TIPOS, IMPORTADORES, registrarTipo, registrarImportador, chaveDosDados, COBERTURA,
  // Fuzz das Fases 1 a 4, passada 1: o modelo das três visões (funções puras, testadas à parte).
  identidadeDasVisoes, competenciaPorMes, competenciaAteModelo, TERMOS_IDENTIDADE,
  // Revisão da Fase 4, rodada 3: o registro que criou o animal, pelo qual o gerador espera a recusa do estorno, e a chave das parcelas
  // do b1 depois do comando seguinte (achado 16), testados à parte.
  criadorUnico, parcelasDoEventoModelo,
  // Fuzz das Fases 1 a 5, passada 1 (CONTRATOS, seção 80): o modelo do painel e os oráculos da Fase 5.
  categoriaModelo, pesoVigenteModelo, presentesModelo, comporModelo, fluxosModelo, recorteModelo, oraculosFase5, oraculoPainelModelo, oraculoRelatoriosFiltrados, oraculoAlertasModelo,
  // Fuzz das Fases 1 a 5, passada 3 (CONTRATOS, seção 82): os modelos dos relatórios 9, 10 e 12 e do item 11, e o oráculo dirigido.
  ganhosModelo, reproducaoModelo, valoracaoModelo, casosDirigidosF5, oraculoDirigidoF5, FONTE_UNICA_FILTRADA,
};
