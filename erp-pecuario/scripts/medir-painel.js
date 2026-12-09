#!/usr/bin/env node
'use strict';
/**
 * Mede o tempo do painel (`dashboard.obter`; Fase 5, E5.1; CONTRATOS, seção 73) numa base de cerca de 500 cabeças e 5 anos,
 * montada pela api() como na conta real: entrada inicial em 01/12/2021, e a cada ano nascimentos, compras, vendas, mortes,
 * duas pesagens do rebanho, transferências, um lançamento de custeio por mês (rateado por cabeça a cada três meses) e o preço
 * geral por cabeça.
 *
 * Uso: node scripts/medir-painel.js [--vezes N]
 *   --vezes N: quantas vezes cada pedido do painel é repetido (dá a mediana; padrão 5).
 * Saída: o tamanho da base e uma linha por pedido {pedido, ms (mediana do relógio), min, max, cpu_ms (mediana do tempo de CPU do
 * processo, que não depende da carga da máquina), leituras}. É CPU do Node sobre a planilha falsa: o tempo da leitura das abas no
 * Google Sheets (um lote só, 2 requisições) não entra.
 */
const path = require('node:path');

const args = process.argv.slice(2);
const iVezes = args.indexOf('--vezes');
const VEZES = iVezes >= 0 ? Math.max(1, Number(args[iVezes + 1]) || 1) : 5;
const S = require(path.join(__dirname, '..', 'tests', 'apoio-sistema'));

const D0 = '2021-12-01';
const ANOS = 5;
const s = S.sistema({ config: { data_marco_zero: D0 } });
let chaves = 0;
function chamar(rota, dados, avisos) {
  const r = S.js(s.gas.exec(() => s.G.api({ rota, dados: dados || {}, idempotencyKey: 'mp-' + (++chaves), avisosAceitos: avisos || [] })));
  if (!r.ok && r.error.code === 'NEEDS_CONFIRMATION') return chamar(rota, dados, (avisos || []).concat(r.error.details.map((d) => d.codigo)));
  if (!r.ok) throw new Error(rota + ': ' + JSON.stringify(r.error).slice(0, 600));
  return r.data;
}
const dia = (ano, mes, d) => String(ano) + '-' + String(mes).padStart(2, '0') + '-' + String(d).padStart(2, '0');

// Cadastros: a fazenda com 8 pastos (os 2 do apoio e mais 6), fornecedor, comprador, o preço geral e a conta do custeio.
const pastos = [S.PASTOS.A, S.PASTOS.B];
for (let i = 3; i <= 8; i++) pastos.push(chamar('pasto.salvar', { campos: { property_id: S.PROP, nome: 'Pasto ' + i, area_hectares: 40, posse: 'PROPRIO' } }).pasture_id);
const forn = chamar('parceiro.salvar', { campos: { nome: 'Fornecedor', tipos: ['FORNECEDOR'] } }).partner_id;
const compr = chamar('parceiro.salvar', { campos: { nome: 'Frigorífico', tipos: ['COMPRADOR'] } }).partner_id;
chamar('preco.salvar', { campos: { escopo: 'GERAL', base: 'CABECA', valor: 300000, vigencia_inicio: D0 } });
const conta = (cod) => s.tabela('PLANO_CONTAS').find((c) => c.codigo === cod).conta_id;
const gasto = conta('OUTROS_GASTOS');

/** O rebanho como o script o conhece: {id, sexo, pasto, mae (ano do último parto)}. */
const rebanho = new Map();
let brinco = 1000;
const t0 = Date.now();
const ent = chamar('evento.registrar', S.entradaInicial(Array.from({ length: 470 }, (_, i) => S.bicho({
  brinco: String(++brinco), sexo: i % 2 ? 'M' : 'F', pasto_destino_id: pastos[i % pastos.length], data_nascimento: dia(2017 + (i % 4), 1 + (i % 12), 10),
  data_nascimento_confianca: 'ESTIMADA', partos_previos: i % 2 ? undefined : 1, peso: 300 + (i % 150), metodo_pesagem: 'BALANCA',
})), { event_date: D0 }));
ent.animais.forEach((a, i) => rebanho.set(a.animal_id, { id: a.animal_id, sexo: i % 2 ? 'M' : 'F', pasto: pastos[i % pastos.length], partos: [] }));
let comandos = 1;
const presentes = () => Array.from(rebanho.values());
const sair = (ids) => ids.forEach((id) => rebanho.delete(id));

const HOJE = '2026-11-13';
for (let k = 0; k < ANOS; k++) {
  const ano = 2022 + k;
  /** As ações do ano, em ordem de data (o rebanho do script acompanha: quem saiu não é pesado nem vendido depois). */
  const acoes = [];
  const em = (data, fn) => { if (data <= HOJE) acoes.push({ data, fn }); };
  // Um lançamento de custeio por mês; a cada três meses, o rateio pelo rebanho todo (por cabeça).
  for (let mes = 1; mes <= 12; mes++) {
    const data = dia(ano, mes, 5);
    em(data, () => {
      const l = chamar('evento.registrar', { tipo: 'LANCAMENTO_FINANCEIRO', campos: { event_date: data, conta_id: gasto, valor: 150000 + mes * 1000, descricao: 'Custeio ' + data }, parcelas: [{ data_vencimento: dia(ano, mes, 25) }] });
      comandos++;
      if (mes % 3 !== 0) return;
      const fin = s.tabela('FINANCEIRO').find((f) => f.event_id === l.event_id).financial_id;
      chamar('evento.registrar', { tipo: 'RATEIO', campos: { event_date: data, financial_id: fin, criterio: 'CABECAS', escopo_tipo: 'REBANHO', data_base: data } });
      comandos++;
    });
  }
  // Duas pesagens do rebanho inteiro (abril e outubro).
  [4, 10].forEach((mes, j) => em(dia(ano, mes, 15), () => {
    chamar('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: dia(ano, mes, 15), tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: presentes().map((a, i) => ({ animal_id: a.id, peso: 280 + ((i * 7 + k * 13 + j * 5) % 220) })) });
    comandos++;
  }));
  // 20 partos em agosto: vacas adultas que não pariram no ano, uma por evento (a cria fica no pasto da mãe).
  for (let i = 0; i < 20; i++) {
    em(dia(ano, 8, 1 + i), () => {
      const m = presentes().filter((a) => a.sexo === 'F' && a.adulta !== false && a.partos.indexOf(ano) < 0)[(k * 7 + i * 3) % 40];
      if (!m) return;
      const antes = new Set(s.tabela('ANIMAIS').map((a) => a.animal_id));
      chamar('evento.registrar', { tipo: 'NASCIMENTO', campos: { event_date: dia(ano, 8, 1 + i) }, animais: [{ animal_id: m.id }], crias: [{ situacao_nascimento: 'VIVO', sexo: i % 2 ? 'M' : 'F' }] });
      m.partos.push(ano);
      s.tabela('ANIMAIS').filter((a) => !antes.has(a.animal_id)).forEach((c) => rebanho.set(c.animal_id, { id: c.animal_id, sexo: c.sexo, pasto: m.pasto, partos: [], adulta: false }));
      comandos++;
    });
  }
  // Duas compras de 40 garrotes para o Pasto 3.
  [3, 9].forEach((mes) => em(dia(ano, mes, 20), () => {
    const r = chamar('evento.registrar', { tipo: 'COMPRA', campos: { event_date: dia(ano, mes, 20), partner_id: forn, pasto_destino_id: pastos[2], modalidade: 'CABECA', preco_unitario: 250000, valor_animais: 40 * 250000 },
      animais: Array.from({ length: 40 }, () => ({ brinco: String(++brinco), sexo: 'M', castrado: true, reprodutor: false, idade_meses: 12, peso: 250 })), parcelas: [{ data_vencimento: dia(ano, mes, 28) }] });
    r.animais.forEach((a) => rebanho.set(a.animal_id, { id: a.animal_id, sexo: 'M', pasto: pastos[2], partos: [], adulta: false }));
    comandos++;
  }));
  // Duas transferências de até 30 cabeças do Pasto 3 para outro pasto.
  [5, 11].forEach((mes, j) => em(dia(ano, mes, 2), () => {
    const destino = pastos[4 + ((k + j) % 4)];
    const lote = presentes().filter((a) => a.pasto === pastos[2]).slice(0, 30);
    if (!lote.length) return;
    chamar('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: dia(ano, mes, 2), pasto_origem_id: pastos[2], pasto_destino_id: destino }, animais: lote.map((a) => ({ animal_id: a.id })) });
    lote.forEach((a) => { a.pasto = destino; });
    comandos++;
  }));
  // Duas vendas de 45 machos (os primeiros do rebanho do script).
  [6, 12].forEach((mes) => em(dia(ano, mes, 10), () => {
    const lote = presentes().filter((a) => a.sexo === 'M').slice(0, 45);
    chamar('evento.registrar', { tipo: 'VENDA', campos: { event_date: dia(ano, mes, 10), partner_id: compr, finalidade: 'RECRIA_ENGORDA', modalidade: 'CABECA', preco_unitario: 400000, valor_bruto: lote.length * 400000 },
      animais: lote.map((a) => ({ animal_id: a.id })), parcelas: [{ data_vencimento: dia(ano, mes, 25) }] });
    sair(lote.map((a) => a.id));
    comandos++;
  }));
  // Quatro mortes.
  [2, 5, 8, 11].forEach((mes, j) => em(dia(ano, mes, 20), () => {
    const a = presentes()[(k * 31 + j * 17) % rebanho.size];
    chamar('evento.registrar', { tipo: 'MORTE', campos: { event_date: dia(ano, mes, 20), causa: 'DOENCA' }, animais: [{ animal_id: a.id }] });
    sair([a.id]);
    comandos++;
  }));
  acoes.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0)).forEach((x) => x.fn());
  process.stderr.write('ano ' + ano + ': ' + rebanho.size + ' cabeças, ' + comandos + ' comandos, ' + Math.round((Date.now() - t0) / 1000) + ' s\n');
}
const montagemS = Math.round((Date.now() - t0) / 1000);
const pos = chamar('inventario.posicao', {});
const linhas = (aba) => s.tabela(aba).length;
console.log(JSON.stringify({ base: { cabecas_hoje: pos.cabecas, comandos, eventos: linhas('EVENTOS'), linhas_evento_animais: linhas('EVENTO_ANIMAIS'), pesagens: linhas('PESAGENS'), alocacoes: linhas('ALOCACOES_FINANCEIRAS'), montagem_s: montagemS } }));

const pedidos = [
  ['padrão (12 meses)', {}],
  ['12 meses, pasto e fêmeas', { pasture_id: pastos[2], sexo: 'F' }],
  ['60 meses', { data_inicio: dia(2021, 12, 1) }],
  ['60 meses, fêmeas e categoria VACA', { data_inicio: dia(2021, 12, 1), sexo: 'F', category_id: s.tabela('CATEGORIAS').find((c) => c.codigo === 'VACA').category_id }],
];
pedidos.forEach(([nome, dados]) => {
  const tempos = [];
  const cpus = [];
  let leituras = null;
  for (let i = 0; i < VEZES; i++) {
    const m = s.gas.requisicoes.medir(() => {
      const t = process.hrtime.bigint();
      const c = process.cpuUsage();
      const r = S.js(s.gas.exec(() => s.G.api({ rota: 'dashboard.obter', dados })));
      tempos.push(Number(process.hrtime.bigint() - t) / 1e6);
      const dc = process.cpuUsage(c);
      cpus.push((dc.user + dc.system) / 1000);
      if (!r.ok) throw new Error(nome + ': ' + JSON.stringify(r.error));
      return r;
    });
    leituras = m.leituras;
  }
  tempos.sort((a, b) => a - b);
  cpus.sort((a, b) => a - b);
  console.log(JSON.stringify({ pedido: nome, ms: Math.round(tempos[Math.floor(tempos.length / 2)]), min: Math.round(tempos[0]), max: Math.round(tempos[tempos.length - 1]), cpu_ms: Math.round(cpus[Math.floor(cpus.length / 2)]), leituras }));
});
