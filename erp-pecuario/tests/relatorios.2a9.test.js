'use strict';
/**
 * Relatórios 2 a 9 da Fase 5 (07, seção 10; 08, seção 13; CONTRATOS, seção 72): Inventário por pasto, Histórico de
 * movimentações, Histórico individual, Nascimentos, Compras, Vendas, Pesagens e Desempenho por categoria, sobre a massa conhecida
 * de tests/apoio-relatorios.js (massaRelatorios, descrita lá fato a fato). Para cada um: o valor esperado calculado à mão (linhas,
 * totais, subtotais, células vazias com o motivo), os filtros, o estornado e o substituído fora (o corrigido na versão de hoje), a
 * consistência com a tela que já faz a mesma conta (o número tem uma fonte só), a viagem no tempo (CONTRATOS, seção 46) e os seis
 * oráculos genéricos de tests/apoio-relatorios.js.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const R = require('./apoio-relatorios');

const { chamar, obter } = R;
const HOJE = '2026-11-13';
const D = '2026-06-15';
const rel = (s, id, filtros) => obter(s, id, filtros || {}, 1, 1000);
const tot = (r) => Object.fromEntries(r.totais.map((t) => [t.id, t.valor]));
const motTot = (r) => Object.fromEntries(r.totais.filter((t) => t.motivo).map((t) => [t.id, t.motivo]));
const col = (r, c) => r.linhas.map((l) => l.valores[c]);
const linha = (r, campo, valor) => r.linhas.find((l) => l.valores[campo] === valor);
const ok = (s, rota, dados) => {
  const r = chamar(s, rota, dados);
  assert.equal(r.ok, true, rota + ': ' + JSON.stringify(r.error));
  return r.data;
};
/** A massa dos relatórios, montada uma vez para os testes que só leem. */
let base_ = null;
const base = () => {
  if (!base_) { const s = S.sistema(); base_ = { s, m: R.massaRelatorios(s) }; }
  return base_;
};
const nova = () => { const s = S.sistema(); return { s, m: R.massaRelatorios(s) }; };

// ------------------------------------------------------------------ 2. Inventário por pasto ----
test('relatório 2, Inventário por pasto: os cartões dos pastos em D com cabeças, machos, fêmeas, peso, UA, UA/ha e ocupação; subtotais por propriedade; R-14 com o motivo de cada vazio', () => {
  const { s, m } = base();
  const r = rel(s, 'pastos');
  assert.equal(r.motivo, null);
  // Pasto A: 101 (465, pesada), 102 (420 de 01/01: vencida), 900 (700 de 01/01: vencida; a pesagem de 01/10 foi estornada), 401
  // (32 ao nascer: vencida), a cria da 102 e a 601 sem peso → 1617 kg, 3 de 4 estimadas (75%), UA 1617 ÷ 450 = 3,59, 0,18 UA/ha,
  // ocupação 0,18 ÷ 1,5 = 12%. Pasto B: a 301 sem peso e sem peso de referência; ocupação 1 de 10 cabeças. Pasto C: 501 (310) e
  // 502 (305) de 01/06 → 615 kg, UA 1,37, 0,27 UA/ha, sem capacidade informada.
  assert.deepEqual(r.linhas.map((l) => [l.valores.propriedade, l.valores.pasto, l.valores.area_ha, l.valores.machos, l.valores.femeas, l.valores.cabecas, l.valores.peso_kg, l.valores.estimado_pct, l.valores.ua, l.valores.ua_ha, l.valores.ocupacao_pct, l.valores.base_ocupacao]), [
    ['Fazenda Boa Vista', 'Pasto A', 20, 2, 4, 6, 1617, 75, 3.59, 0.18, 12, 'UA/ha'],
    ['Fazenda Boa Vista', 'Pasto B', 10, 0, 1, 1, null, null, null, null, 10, 'Cabeças'],
    ['Sítio Novo', 'Pasto C', 5, 2, 0, 2, 615, 0, 1.37, 0.27, null, null],
  ]);
  assert.deepEqual(linha(r, 'pasto', 'Pasto B').motivos, { peso_kg: 'SEM_VALOR_DE_REFERENCIA', estimado_pct: 'SEM_VALOR_DE_REFERENCIA', ua: 'SEM_VALOR_DE_REFERENCIA', ua_ha: 'SEM_VALOR_DE_REFERENCIA' }, 'a cabeça sem pesagem e sem peso de referência: o vazio diz por quê (R-14), nunca zero');
  assert.deepEqual(linha(r, 'pasto', 'Pasto C').motivos, { ocupacao_pct: 'SEM_CAPACIDADE', base_ocupacao: 'SEM_CAPACIDADE' });
  assert.deepEqual(tot(r), { area_ha: 35, machos: 4, femeas: 5, cabecas: 9, peso_kg: 2232, ua: 4.96 });
  assert.deepEqual(r.totais.filter((t) => t.estimado).map((t) => t.id), ['peso_kg', 'ua'], 'o total com parte estimada vem marcado');
  assert.deepEqual(r.subtotais.grupos.map((g) => [g.valor, g.n_linhas, g.totais.map((t) => t.valor)]), [
    ['Fazenda Boa Vista', 2, [30, 2, 5, 7, 1617, 3.59]],
    ['Sítio Novo', 1, [5, 2, 0, 2, 615, 1.37]],
  ]);
  assert.deepEqual(r.avisos.map((a) => a.codigo), ['COBERTURA', 'PARCIAL']);
  assert.match(r.avisos[1].mensagem, /^Parcial: 3 cabeça\(s\) sem pesagem/);
  // Propriedade no filtro: só o Pasto C e os totais dele.
  const sitio = rel(s, 'pastos', { property_id: m.sitio });
  assert.deepEqual([col(sitio, 'pasto'), tot(sitio)], [['Pasto C'], { area_ha: 5, machos: 2, femeas: 0, cabecas: 2, peso_kg: 615, ua: 1.37 }]);
  // Em 15/04: o Pasto C (cadastrado hoje, vazio em D) fica fora; a 202 já no A; pesos vigentes daquela data (A: 440 + 420 + 700
  // + 32 + 262 = 1854 kg, 4,12 UA, 0,206 UA/ha = 13,7% de 1,5; B: 201 com 290 kg e a 301 sem peso, 2 de 10 cabeças).
  const abr = rel(s, 'pastos', { data: '2026-04-15' });
  assert.deepEqual(abr.linhas.map((l) => [l.valores.pasto, l.valores.machos, l.valores.femeas, l.valores.peso_kg, l.valores.estimado_pct, l.valores.ua, l.valores.ocupacao_pct]), [
    ['Pasto A', 3, 3, 1854, 0, 4.12, 13.7],
    ['Pasto B', 1, 1, 290, 0, 0.64, 20],
  ]);
  assert.deepEqual(tot(abr), { area_ha: 30, machos: 4, femeas: 4, cabecas: 8, peso_kg: 2144, ua: 4.76 });
});

test('relatório 2: o pasto vazio em D tem peso zero de verdade e a parte estimada vazia (SEM_CABECAS); o pasto sem área fica sem UA/ha e sem ocupação (SEM_AREA)', () => {
  const { s, m } = nova();
  const pd = R.cmd(s, 'pasto.salvar', { campos: { property_id: m.sitio, nome: 'Pasto D', posse: 'PROPRIO', status: 'ATIVO', capacidade_estimada_cabecas: 5 } }, 'rel2-pd').pasture_id;
  R.cmd(s, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-11-01', pasto_origem_id: m.pc, pasto_destino_id: pd }, animais: [{ animal_id: m.id['501'] }] }, 'rel2-t');
  const r = rel(s, 'pastos', { property_id: m.sitio });
  const c = linha(r, 'pasto', 'Pasto C');
  const d = linha(r, 'pasto', 'Pasto D');
  assert.deepEqual([d.valores.area_ha, d.valores.cabecas, d.valores.peso_kg, d.valores.ua, d.valores.ua_ha, d.valores.ocupacao_pct, d.valores.base_ocupacao], [null, 1, 310, 0.69, null, 20, 'Cabeças']);
  assert.deepEqual(d.motivos, { area_ha: 'SEM_AREA', ua_ha: 'SEM_AREA' }, 'sem área: sem UA/ha, mas a ocupação por cabeças existe');
  // Tira a 502 do C: o C fica vazio (zero de verdade nas contagens e no peso; a parte estimada não existe).
  R.cmd(s, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-11-02', pasto_origem_id: m.pc, pasto_destino_id: pd }, animais: [{ animal_id: m.id['502'] }] }, 'rel2-t2');
  const r2 = rel(s, 'pastos', { property_id: m.sitio });
  const c2 = linha(r2, 'pasto', 'Pasto C');
  assert.deepEqual([c2.valores.cabecas, c2.valores.peso_kg, c2.valores.ua, c2.valores.estimado_pct], [0, 0, 0, null]);
  assert.deepEqual(c2.motivos, { estimado_pct: 'SEM_CABECAS', ocupacao_pct: 'SEM_CAPACIDADE', base_ocupacao: 'SEM_CAPACIDADE' });
  assert.equal(c.valores.cabecas, 1, 'antes, o C tinha a 502');
});

test('relatório 2 × a tela dos pastos: cada linha é o cartão de pasto.listar e o painel do pasto na mesma data; os totais são a posição do rebanho', () => {
  const { s, m } = base();
  [HOJE, D, '2026-02-15'].forEach((data) => {
    const r = rel(s, 'pastos', { data });
    const cartoes = ok(s, 'pasto.listar', { data });
    cartoes.filter((c) => c.cabecas > 0).forEach((c) => {
      const l = r.linhas.find((x) => x.chave === c.pasture_id);
      assert.ok(l, data + ': o pasto ' + c.nome + ' com cabeças está no relatório');
      assert.deepEqual([l.valores.cabecas, l.valores.machos, l.valores.femeas, l.valores.peso_kg, l.valores.ua, l.valores.ua_ha, l.valores.ocupacao_pct],
        [c.cabecas, c.machos, c.femeas, c.peso_vivo_total.valor, c.ua.valor, c.ua_ha.valor, c.ocupacao_pct.valor], data + ': ' + c.nome);
    });
    const pos = ok(s, 'inventario.posicao', { data });
    assert.deepEqual([tot(r).cabecas, tot(r).machos, tot(r).femeas], [pos.cabecas, pos.por_sexo.M, pos.por_sexo.F], data + ': os totais são a posição do rebanho');
  });
  const painel = ok(s, 'pasto.painel', { pasture_id: m.pc });
  const l = rel(s, 'pastos').linhas.find((x) => x.chave === m.pc);
  assert.deepEqual([l.valores.cabecas, l.valores.peso_kg, l.valores.ua, l.valores.ua_ha], [painel.cabecas, painel.peso_vivo_total.valor, painel.ua.valor, painel.ua_ha.valor]);
});

// ------------------------------------------------------------------ 3. Histórico de movimentações ----
test('relatório 3, Histórico de movimentações: entradas, saídas e mudanças de pasto do período com o efeito no recorte; a transferência estornada fica fora; o saldo fecha com a posição', () => {
  const { s, m } = base();
  const r = rel(s, 'movimentacoes');
  assert.deepEqual(r.linhas.map((l) => [l.valores.data, l.valores.tipo, l.valores.animal, l.valores.origem, l.valores.destino, l.valores.efeito]), [
    ['2026-01-01', 'Rebanho inicial (marco zero)', '101', null, 'Pasto A', 1],
    ['2026-01-01', 'Rebanho inicial (marco zero)', '102', null, 'Pasto A', 1],
    ['2026-01-01', 'Rebanho inicial (marco zero)', '900', null, 'Pasto A', 1],
    ['2026-01-01', 'Rebanho inicial (marco zero)', '201', null, 'Pasto B', 1],
    ['2026-01-01', 'Rebanho inicial (marco zero)', '202', null, 'Pasto B', 1],
    ['2026-01-01', 'Rebanho inicial (marco zero)', '301', null, 'Pasto B', 1],
    ['2026-02-10', 'Nascimento', '401', null, 'Pasto A', 1],
    ['2026-03-15', 'Nascimento', 'A-000008', null, 'Pasto A', 1],
    ['2026-04-01', 'Transferir de pasto', '202', 'Pasto B', 'Pasto A', 0],
    ['2026-05-01', 'Comprar animais', '501', null, 'Pasto C', 1],
    ['2026-05-01', 'Comprar animais', '502', null, 'Pasto C', 1],
    ['2026-05-20', 'Comprar animais', '601', null, 'Pasto A', 1],
    ['2026-07-01', 'Vender animais', '201', 'Pasto B', null, -1],
    ['2026-08-01', 'Morte', '202', 'Pasto A', null, -1],
  ], 'a transferência da 301 em 10/06 foi estornada: não aparece');
  assert.deepEqual(r.linhas[0].motivos, { origem: 'FORA_DO_REBANHO' });
  assert.deepEqual(tot(r), { entradas: 11, saidas: 2, saldo: 9 });
  assert.deepEqual(r.avisos.map((a) => a.codigo), ['PERIODO_PARCIAL']);
  // No recorte do Pasto A, a transferência do B para o A é entrada (+1); no do B, saída.
  const a = rel(s, 'movimentacoes', { pasture_id: S.PASTOS.A });
  assert.deepEqual([a.linhas.length, tot(a)], [8, { entradas: 7, saidas: 1, saldo: 6 }]);
  const b = rel(s, 'movimentacoes', { pasture_id: S.PASTOS.B });
  assert.deepEqual([col(b, 'efeito'), tot(b)], [[1, 1, 1, -1, -1], { entradas: 3, saidas: 2, saldo: 1 }]);
  assert.deepEqual(tot(rel(s, 'movimentacoes', { property_id: m.sitio })), { entradas: 2, saidas: 0, saldo: 2 });
  const so202 = rel(s, 'movimentacoes', { animal_id: m.id['202'] });
  assert.deepEqual([col(so202, 'efeito'), tot(so202)], [[1, 0, -1], { entradas: 1, saidas: 1, saldo: 0 }]);
  const jun = rel(s, 'movimentacoes', { data_inicio: '2026-06-01', data_fim: '2026-06-30' });
  assert.deepEqual([jun.linhas.length, tot(jun)], [0, { entradas: 0, saidas: 0, saldo: 0 }], 'período sem movimento: zero é informação');
});

test('relatório 3 × a posição do rebanho: o saldo do período = as cabeças no fim − as cabeças na véspera do início, em todo recorte', () => {
  const { s, m } = base();
  const casos = [[{}, '2026-02-01', '2026-07-15'], [{ pasture_id: S.PASTOS.A }, '2026-03-01', HOJE], [{ pasture_id: S.PASTOS.B }, '2026-01-02', '2026-07-01'], [{ property_id: m.sitio }, '2026-05-01', '2026-06-30']];
  casos.forEach(([f, ini, fim]) => {
    const r = rel(s, 'movimentacoes', Object.assign({ data_inicio: ini, data_fim: fim }, f));
    const posFim = ok(s, 'inventario.posicao', Object.assign({ data: fim }, f)).cabecas;
    const posVespera = ok(s, 'inventario.posicao', Object.assign({ data: S.js(s.gas.exec(() => s.G.Utils.somaDias(ini, -1))) }, f)).cabecas;
    assert.equal(tot(r).saldo, posFim - posVespera, JSON.stringify(f) + ' ' + ini + ' a ' + fim);
  });
});

// ------------------------------------------------------------------ 4. Histórico individual ----
test('relatório 4, Histórico individual: os eventos que valem do animal (o corrigido na versão de hoje), o detalhe em palavras, o peso e o valor no evento; o custo acumulado da Fase 4', () => {
  const { s, m } = base();
  const h101 = rel(s, 'historico', { animal_id: m.id['101'] });
  assert.deepEqual(h101.linhas.map((l) => [l.valores.data, l.valores.evento, l.valores.detalhe, l.valores.peso_kg]), [
    ['2026-01-01', 'Rebanho inicial (marco zero)', 'pasto: Pasto A', 450],
    ['2026-02-10', 'Nascimento', 'pariu: 1 cria viva (401) e 1 natimorto', null],
    ['2026-03-01', 'Pesagem', null, 440],
    ['2026-06-01', 'Pesagem', null, 445],
    ['2026-09-01', 'Pesagem', null, 465],
  ], 'a pesagem de 01/09 vem corrigida (465, não 460)');
  assert.deepEqual(h101.linhas[2].motivos, { detalhe: 'SEM_DETALHE', valor: 'SEM_VALOR_NO_EVENTO' });
  assert.deepEqual([tot(h101), motTot(h101)], [{ eventos: 5, custo_acumulado: null }, { custo_acumulado: 'SEM_AQUISICAO' }], 'o rebanho inicial sem valor: o custo acumulado não é inventado');
  const h401 = rel(s, 'historico', { animal_id: m.id['401'] });
  assert.deepEqual(h401.linhas.map((l) => [l.valores.evento, l.valores.detalhe, l.valores.peso_kg]), [['Nascimento', 'cria da 101 · pasto: Pasto A', 32]]);
  const h202 = rel(s, 'historico', { animal_id: m.id['202'] });
  assert.deepEqual(col(h202, 'detalhe'), ['pasto: Pasto B', null, 'pasto: Pasto B → Pasto A', null, 'saiu do pasto: Pasto A']);
  // A 501: a compra (o valor do animal no evento: a parte dele do valor e do frete), a pesagem e a manutenção rateada.
  const h501 = rel(s, 'historico', { animal_id: m.id['501'] });
  assert.deepEqual(h501.linhas.map((l) => [l.valores.data, l.valores.evento, l.valores.detalhe, l.valores.peso_kg, l.valores.valor]), [
    ['2026-05-01', 'Comprar animais', 'pasto: Pasto C', 290, 304500],
    ['2026-06-01', 'Pesagem', null, 310, null],
    ['2026-06-01', 'Custo rateado', 'Manutenção de pastos · Cerca do Pasto C', null, 5000],
  ]);
  assert.deepEqual(tot(h501), { eventos: 3, custo_acumulado: 309500 });
  // A 601: a compra corrigida (R$ 2.600,00).
  assert.deepEqual(rel(s, 'historico', { animal_id: m.id['601'] }).linhas.map((l) => [l.valores.evento, l.valores.valor]), [['Comprar animais', 260000]]);
  // Sem o animal: nenhuma linha e o motivo.
  const sem = rel(s, 'historico');
  assert.deepEqual([sem.motivo, sem.linhas.length, tot(sem).custo_acumulado], ['ESCOLHA_O_ANIMAL', 0, null]);
});

test('relatório 4: a correção de cadastro e a reclassificação aparecem em palavras (o nome da categoria, nunca o identificador)', () => {
  const { s, m } = nova();
  R.cmd(s, 'evento.registrar', { tipo: 'AJUSTE_INVENTARIO', subtipo: 'RECLASSIFICACAO', campos: { event_date: '2026-10-01', justificativa: 'Escolha do dono' }, animais: [{ animal_id: m.id['502'], categoria_manual_id: R.categoria(s, 'BOI') }] }, 'rel4-recl');
  R.cmd(s, 'evento.registrar', { tipo: 'AJUSTE_INVENTARIO', subtipo: 'CORRECAO_CADASTRO', campos: { event_date: '2026-10-02', justificativa: 'Conferido no caderno' }, animais: [{ animal_id: m.id['301'], campo: 'data_nascimento_confianca', valor_novo: 'ESTIMADA' }] }, 'rel4-cad');
  const nomeBoi = s.tabela('CATEGORIAS').find((c) => c.codigo === 'BOI').nome;
  const h502 = rel(s, 'historico', { animal_id: m.id['502'] });
  const recl = h502.linhas.find((l) => l.valores.data === '2026-10-01');
  assert.equal(recl.valores.detalhe, 'Mudar a categoria · Categoria: automática → ' + nomeBoi);
  const h301 = rel(s, 'historico', { animal_id: m.id['301'] });
  const cad = h301.linhas.find((l) => l.valores.data === '2026-10-02');
  assert.equal(cad.valores.detalhe, 'Corrigir cadastro (sexo, nascimento, mãe, pai, castrado) · Certeza do nascimento: Confirmada → Estimada');
  [h502, h301].forEach((h) => h.linhas.forEach((l) => assert.doesNotMatch(String(l.valores.detalhe), /[0-9a-f]{8}-[0-9a-f]{4}-/, 'nenhum identificador no detalhe')));
});

test('relatório 4 × a ficha do animal: as linhas de evento são os eventos que valem do bloco I (sem o estorno), o peso é o da curva de peso e o custo acumulado é o do bloco H', () => {
  const { s, m } = base();
  ['101', '202', '201', '501', '601', '401', 'cria102'].forEach((b) => {
    const id = m.id[b];
    const f = ok(s, 'animal.ficha', { animal_id: id });
    const r = rel(s, 'historico', { animal_id: id });
    const evs = f.eventos.itens.filter((x) => x.vigente && x.event_type !== 'ESTORNO');
    const linhasEv = r.linhas.filter((l) => evs.some((x) => x.event_id === l.chave));
    assert.deepEqual(linhasEv.map((l) => [l.chave, l.valores.data, l.valores.evento]), evs.map((x) => [x.event_id, x.event_date, x.rotulo]), b + ': os eventos do bloco I');
    const pesoDoEvento = Object.fromEntries(f.peso.serie.map((x) => [x.event_id, x.peso_kg]));
    linhasEv.forEach((l) => assert.equal(l.valores.peso_kg, l.chave in pesoDoEvento ? pesoDoEvento[l.chave] : null, b + ': o peso do evento ' + l.valores.evento));
    assert.equal(tot(r).custo_acumulado, f.financeiro.custo_acumulado, b + ': o custo acumulado da ficha (bloco H)');
    assert.equal(tot(r).eventos, r.linhas.length);
  });
});

// ------------------------------------------------------------------ 5. Nascimentos ----
test('relatório 5, Nascimentos: uma linha por cria (as vivas com sexo e peso ao nascer; o natimorto sem cadastro), partos distintos; filtros de sexo e de pasto', () => {
  const { s, m } = base();
  const r = rel(s, 'nascimentos');
  assert.deepEqual(r.linhas.map((l) => [l.valores.data, l.valores.mae, l.valores.pai, l.valores.cria, l.valores.nasceu, l.valores.sexo, l.valores.peso_kg]), [
    ['2026-02-10', '101', '900', '401', 'Vivo', 'Fêmea', 32],
    ['2026-02-10', '101', '900', null, 'Natimorto', null, null],
    ['2026-03-15', '102', null, 'A-000008', 'Vivo', 'Macho', null],
  ]);
  assert.deepEqual(r.linhas[1].motivos, { cria: 'NATIMORTO', sexo: 'NATIMORTO', peso_kg: 'NATIMORTO' });
  assert.deepEqual(r.linhas[2].motivos, { pai: 'SEM_PAI', peso_kg: 'SEM_PESO_AO_NASCER' });
  assert.deepEqual(tot(r), { partos: 2, nascidos_vivos: 2, natimortos: 1 });
  assert.deepEqual(r.linhas.map((l) => l.grupo), [m.ev.n1.event_id, m.ev.n1.event_id, m.ev.n2.event_id], 'o grupo é o parto');
  assert.deepEqual(tot(rel(s, 'nascimentos', { sexo: 'F' })), { partos: 1, nascidos_vivos: 1, natimortos: 0 }, 'com o sexo no filtro, o natimorto (sem sexo) fica fora');
  const b = rel(s, 'nascimentos', { pasture_id: S.PASTOS.B });
  assert.deepEqual([b.linhas.length, tot(b)], [0, { partos: 0, nascidos_vivos: 0, natimortos: 0 }]);
  assert.deepEqual(tot(rel(s, 'nascimentos', { data_inicio: '2026-03-01', data_fim: '2026-03-31' })), { partos: 1, nascidos_vivos: 1, natimortos: 0 });
});

test('relatório 5 × o detalhe do parto e a ficha da cria: os nascidos e os natimortos do registro do parto; a mãe e o peso ao nascer da ficha', () => {
  const { s, m } = base();
  const r = rel(s, 'nascimentos');
  [m.ev.n1, m.ev.n2].forEach((ev) => {
    const o = ok(s, 'evento.obter', { event_id: ev.event_id });
    const rep = o.detalhes.REPRODUCAO[0];
    const doParto = r.linhas.filter((l) => l.grupo === ev.event_id);
    assert.deepEqual([doParto.filter((l) => l.valores.nasceu === 'Vivo').length, doParto.filter((l) => l.valores.nasceu === 'Natimorto').length], [rep.qtd_nascidos_vivos, rep.qtd_natimortos]);
  });
  const f = ok(s, 'animal.ficha', { animal_id: m.id['401'] });
  const l = r.linhas.find((x) => x.chave === m.id['401']);
  assert.equal(l.valores.peso_kg, f.peso.serie[0].peso_kg);
  assert.equal(f.genealogia.mae.animal_id || f.genealogia.mae_id, m.id['101']);
});

// ------------------------------------------------------------------ 6. Compras ----
test('relatório 6, Compras: as compras que valem (a corrigida na versão de hoje) com fornecedor, cabeças, peso, forma do preço, valor, frete, custo total e preços médios', () => {
  const { s, m } = base();
  const r = rel(s, 'compras');
  assert.deepEqual(r.linhas.map((l) => [l.valores.data, l.valores.fornecedor, l.valores.cabecas, l.valores.peso_kg, l.valores.modalidade, l.valores.valor_animais, l.valores.frete, l.valores.outros_custos, l.valores.custo_total, l.valores.preco_cabeca, l.valores.preco_kg]), [
    ['2026-05-01', 'Agropecuária Rio Novo', 2, 600, 'Por kg vivo', 600000, 30000, 0, 630000, 300000, 1000],
    ['2026-05-20', 'Fazenda Vizinha', 1, null, 'Por cabeça', 260000, 0, 0, 260000, 260000, null],
  ]);
  assert.deepEqual(r.linhas[1].motivos, { peso_kg: 'SEM_PESO_NA_NEGOCIACAO', base_peso: 'NAO_SE_APLICA', preco_kg: 'SEM_PESO_NA_NEGOCIACAO' });
  assert.deepEqual(tot(r), { compras: 2, cabecas: 3, valor_animais: 860000, frete: 30000, custo_total: 890000 });
  assert.deepEqual(col(rel(s, 'compras', { partner_id: m.forn2 }), 'valor_animais'), [260000]);
  assert.deepEqual(col(rel(s, 'compras', { property_id: m.sitio }), 'fornecedor'), ['Agropecuária Rio Novo']);
  assert.deepEqual(tot(rel(s, 'compras', { data_inicio: '2026-06-01', data_fim: '2026-06-30' })), { compras: 0, cabecas: 0, valor_animais: 0, frete: 0, custo_total: 0 });
});

test('relatório 6 × o detalhe e a lista das compras e o custo de aquisição da ficha: o mesmo valor, frete e custo total', () => {
  const { s, m } = base();
  const r = rel(s, 'compras');
  const lista = ok(s, 'evento.listar', { tipo: 'COMPRA', vigentes: true, por_pagina: 500 }).itens;
  assert.deepEqual(r.linhas.map((l) => [l.chave, l.valores.custo_total]).sort(), lista.map((x) => [x.event_id, x.total_value]).sort(), 'as compras que valem da lista dos lançamentos, com o total');
  r.linhas.forEach((l) => {
    const c = ok(s, 'evento.obter', { event_id: l.chave }).detalhes.COMPRAS[0];
    assert.deepEqual([l.valores.cabecas, l.valores.valor_animais, l.valores.frete, l.valores.outros_custos, l.valores.custo_total], [c.qtd_animais, c.valor_animais, c.frete, c.outros_custos, c.valor_total]);
  });
  // O custo de aquisição na ficha de cada animal comprado soma o custo total da compra.
  const aquis = (b) => ok(s, 'animal.ficha', { animal_id: m.id[b] }).financeiro.custo_aquisicao;
  assert.equal(aquis('501') + aquis('502'), linha(r, 'fornecedor', 'Agropecuária Rio Novo').valores.custo_total);
  assert.equal(aquis('601'), linha(r, 'fornecedor', 'Fazenda Vizinha').valores.custo_total);
});

// ------------------------------------------------------------------ 7. Vendas ----
test('relatório 7, Vendas: a venda com comprador, cabeças, peso vivo, carcaça, rendimento apurado, bruto, receita, deduções e o R$/@ com a base, pela arroba guardada na venda', () => {
  const { s, m } = base();
  const r = rel(s, 'vendas');
  // 170 kg de carcaça = 11,33 @; R$ 3.400,00 ÷ 11,333 @ = R$ 300,00/@; o rendimento apurado 170 ÷ 330 = 51,5%.
  assert.deepEqual(r.linhas.map((l) => l.valores), [{
    data: '2026-07-01', comprador: 'Frigorífico Norte', cabecas: 1, peso_vivo_kg: 330, carcaca_kg: 170, rendimento_pct: 51.5, rendimento_tipo: 'Apurado no romaneio',
    valor_bruto: 340000, receita: 340000, deducoes: 5100, preco_arroba: 30000, base_arroba: '@ de carcaça',
  }]);
  assert.deepEqual(tot(r), { vendas: 1, cabecas: 1, valor_bruto: 340000, receita: 340000, deducoes: 5100 });
  // A arroba de hoje mudou (16 kg): a venda continua com a arroba guardada nela (venda congelada).
  R.cmd(s, 'config.salvar', { valores: { arroba_kg: '16' } }, 'rel7-arroba');
  try {
    assert.equal(rel(s, 'vendas').linhas[0].valores.preco_arroba, 30000, 'o R$/@ da venda não muda com a arroba de hoje');
  } finally {
    R.cmd(s, 'config.salvar', { valores: { arroba_kg: '15' } }, 'rel7-arroba-volta');
  }
  assert.equal(rel(s, 'vendas', { partner_id: m.forn }).linhas.length, 0);
});

test('relatório 7 × o detalhe da venda: o bruto, a receita e as deduções são os totais do evento (a mesma conta)', () => {
  const { s, m } = base();
  const r = rel(s, 'vendas');
  const o = ok(s, 'evento.obter', { event_id: m.ev.v1.event_id });
  const l = r.linhas[0];
  assert.deepEqual([l.valores.valor_bruto, l.valores.receita, l.valores.deducoes], [o.totais_venda.valor_bruto, o.totais_venda.receita, o.totais_venda.deducoes]);
  const vd = o.detalhes.VENDAS[0];
  assert.deepEqual([l.valores.cabecas, l.valores.peso_vivo_kg, l.valores.carcaca_kg, l.valores.rendimento_pct], [vd.qtd_animais, vd.peso_vivo_total_kg, vd.peso_carcaca_total_kg, vd.rendimento_carcaca_pct]);
});

test('relatório 7: a venda sem a arroba guardada (anterior aos parâmetros) fica sem o R$/@ com o motivo; a venda estornada sai do relatório', () => {
  const { s, m } = nova();
  // Tira os parâmetros guardados (a venda gravada antes deles).
  const pj = s.tabela('EVENTOS').find((e) => e.event_id === m.ev.v1.event_id).payload_json;
  const p = typeof pj === 'string' ? JSON.parse(pj) : Object.assign({}, pj);
  delete p.parametros_arroba;
  s.editar('EVENTOS', m.ev.v1.event_id, 'payload_json', JSON.stringify(p));
  const r = rel(s, 'vendas');
  assert.deepEqual([r.linhas[0].valores.preco_arroba, r.linhas[0].motivos.preco_arroba, r.linhas[0].motivos.base_arroba], [null, 'SEM_PARAMETROS_DA_VENDA', 'SEM_PARAMETROS_DA_VENDA']);
  R.cmd(s, 'evento.estornar', { event_id: m.ev.v1.event_id, justificativa: 'Venda desfeita' }, 'rel7-est');
  const depois = rel(s, 'vendas');
  assert.deepEqual([depois.linhas.length, tot(depois)], [0, { vendas: 0, cabecas: 0, valor_bruto: 0, receita: 0, deducoes: 0 }]);
  assert.deepEqual(tot(rel(s, 'movimentacoes')), { entradas: 11, saidas: 1, saldo: 10 }, 'a 201 volta ao rebanho');
});

// ------------------------------------------------------------------ 8. Pesagens ----
test('relatório 8, Pesagens: as pesagens que valem do período (a corrigida na versão de hoje; a estornada fora) com o ganho, os dias e o GMD da ficha; n, animais e peso médio', () => {
  const { s, m } = base();
  const r = rel(s, 'pesagens');
  assert.deepEqual(tot(r), { n: 19, animais: 8, peso_medio: 338.9 }, '6439 kg ÷ 19 pesagens = 338,9 kg');
  const do201 = rel(s, 'pesagens', { animal_id: m.id['201'] });
  assert.deepEqual(do201.linhas.map((l) => [l.valores.data, l.valores.peso_kg, l.valores.metodo, l.valores.ganho_kg, l.valores.dias, l.valores.gmd]), [
    ['2026-01-01', 250, 'Balança', null, null, null],
    ['2026-03-01', 280, 'Balança', 30, 59, 0.508],
    ['2026-03-20', 290, 'Balança', 10, 19, null],
    ['2026-06-01', 320, 'Balança', 30, 73, 0.411],
    ['2026-07-01', 330, 'Balança', 10, 30, 0.333],
  ], 'a de 20/03 tem 19 dias (menos que o mínimo de 28): o GMD fica vazio e o intervalo seguinte conta desde 01/03');
  assert.deepEqual([do201.linhas[0].motivos.gmd, do201.linhas[2].motivos.gmd], ['PRIMEIRA_PESAGEM', 'INTERVALO_CURTO']);
  const do202 = rel(s, 'pesagens', { animal_id: m.id['202'] });
  assert.deepEqual([do202.linhas[0].valores.metodo, do202.linhas[0].motivos.gmd, do202.linhas[1].motivos.gmd], ['Estimativa visual', 'PESAGEM_ESTIMADA', 'PRIMEIRA_PESAGEM'], 'a estimativa visual não conta para o GMD: a de 01/03 é a primeira individual');
  assert.deepEqual(col(rel(s, 'pesagens', { animal_id: m.id['101'] }), 'peso_kg'), [450, 440, 445, 465], 'a de 01/09 corrigida');
  assert.deepEqual(col(rel(s, 'pesagens', { animal_id: m.id['900'] }), 'peso_kg'), [700], 'a de 01/10 estornada');
  const c = rel(s, 'pesagens', { pasture_id: m.pc });
  assert.deepEqual([col(c, 'animal'), tot(c)], [['501', '502', '501', '502'], { n: 4, animais: 2, peso_medio: 303.8 }]);
  assert.deepEqual(r.avisos.map((a) => a.codigo), ['PERIODO_PARCIAL', 'COBERTURA']);
  const garrotes = rel(s, 'pesagens', { category_id: R.categoria(s, 'GARROTE'), data_inicio: '2026-05-01', data_fim: '2026-05-31' });
  assert.deepEqual(col(garrotes, 'animal'), ['501', '502']);
});

test('relatório 8 × a curva de peso da ficha: cada pesagem é um ponto da série e o ganho, os dias e o GMD são os do intervalo que termina nela', () => {
  const { s, m } = base();
  ['101', '201', '202', '501', '502', '401'].forEach((b) => {
    const f = ok(s, 'animal.ficha', { animal_id: m.id[b] });
    const r = rel(s, 'pesagens', { animal_id: m.id[b] });
    assert.deepEqual(r.linhas.map((l) => [l.chave, l.valores.data, l.valores.peso_kg]), f.peso.serie.map((x) => [x.weight_id, x.data, x.peso_kg]), b + ': a série da curva de peso');
    r.linhas.filter((l) => l.valores.gmd !== null).forEach((l) => {
      const iv = f.peso.intervalos.find((x) => x.weight_ate === l.chave && x.conta);
      assert.ok(iv, b + ': o intervalo que termina em ' + l.valores.data);
      assert.deepEqual([l.valores.ganho_kg, l.valores.dias, l.valores.gmd], [iv.ganho_kg, iv.dias, iv.gmd_kg_dia], b + ' em ' + l.valores.data);
    });
  });
});

// ------------------------------------------------------------------ 9. Desempenho por categoria ----
test('relatório 9, Desempenho por categoria: n com ganho medido, cabeças e peso médio no início e no fim, GMD do grupo; o geral sem contar duas vezes; o motivo de cada vazio', () => {
  const { s } = base();
  const r = rel(s, 'desempenho');
  assert.deepEqual(r.linhas.map((l) => [l.valores.categoria, l.valores.n, l.valores.cabecas_inicio, l.valores.peso_inicio, l.valores.cabecas_fim, l.valores.peso_fim, l.valores.gmd]), [
    ['Touro', 0, 1, 700, 1, 700, null],
    ['Vaca', 1, 0, null, 2, 442.5, null],
    ['Bezerro', 1, 2, 245, 1, null, null],
    ['Bezerra', 0, 1, null, 1, 32, null],
    ['Garrote', 4, 0, null, 2, 307.5, null],
    ['Novilha (12 a 24 meses)', 0, 0, null, 1, null, null],
    ['Novilha (24 meses ou mais)', 1, 2, 435, 1, null, null],
  ]);
  const mot = Object.fromEntries(r.linhas.map((l) => [l.valores.categoria, l.motivos]));
  assert.deepEqual(mot['Touro'], { gmd: 'SEM_GANHO_MEDIDO' });
  assert.deepEqual(mot['Vaca'], { peso_inicio: 'SEM_CABECAS', gmd: 'N_MINIMO' }, 'nenhuma vaca no início: o peso médio não existe (não é zero)');
  assert.deepEqual(mot['Bezerro'], { peso_fim: 'SEM_VALOR_DE_REFERENCIA', gmd: 'N_MINIMO' }, 'o bezerro do fim não foi pesado e a categoria não tem peso de referência');
  assert.deepEqual(mot['Novilha (12 a 24 meses)'], { peso_inicio: 'SEM_CABECAS', peso_fim: 'SEM_VALOR_DE_REFERENCIA', gmd: 'SEM_GANHO_MEDIDO' });
  assert.deepEqual(tot(r), { n: 5, cabecas_inicio: 6, peso_inicio: 412, cabecas_fim: 9, peso_fim: 372, gmd: 0.256 });
  assert.deepEqual(r.totais.filter((t) => t.estimado).map((t) => t.id), ['peso_inicio', 'peso_fim']);
  // Pasto C (Sítio Novo): os dois garrotes, com o GMD abaixo do n mínimo (2 de 5).
  const c = rel(s, 'desempenho', { property_id: base().m.sitio });
  assert.deepEqual(c.linhas.map((l) => [l.valores.categoria, l.valores.n, l.valores.cabecas_fim, l.valores.peso_fim, l.valores.gmd, l.motivos.gmd]), [['Garrote', 2, 2, 307.5, null, 'N_MINIMO']]);
  assert.deepEqual([tot(c).n, tot(c).gmd, motTot(c).gmd], [2, null, 'N_MINIMO']);
});

test('relatório 9 × os indicadores de peso (peso.desempenho): por categoria, as cabeças, o peso médio e o GMD do fim; no geral, o n, o peso médio e o GMD', () => {
  const { s, m } = base();
  [[{}, '2026-01-01', HOJE], [{}, '2026-03-01', '2026-06-30'], [{ sexo: 'M' }, '2026-01-01', HOJE], [{ pasture_id: S.PASTOS.A }, '2026-01-01', '2026-09-30']].forEach(([f, ini, fim]) => {
    const r = rel(s, 'desempenho', Object.assign({ data_inicio: ini, data_fim: fim }, f));
    const d = ok(s, 'peso.desempenho', Object.assign({ de: ini, ate: fim }, f));
    const rot = JSON.stringify(f) + ' ' + ini + ' a ' + fim;
    d.por_categoria.forEach((c) => {
      const l = r.linhas.find((x) => x.chave === c.category_id);
      assert.ok(l, rot + ': a categoria ' + c.nome);
      assert.deepEqual([l.valores.cabecas_fim, l.valores.peso_fim, l.valores.gmd, l.valores.n], [c.cabecas, c.peso_medio.valor, c.gmd.valor, c.gmd.n], rot + ': ' + c.nome);
    });
    const t = tot(r);
    assert.deepEqual([t.n, t.gmd, t.peso_fim, t.cabecas_fim], [d.geral.gmd.n, d.geral.gmd.valor, d.geral.peso_medio.valor, d.geral.cabecas], rot + ': o geral');
  });
  assert.ok(m);
});

// ------------------------------------------------------------------ viagem no tempo ----
test('viagem no tempo (CONTRATOS, seção 46) nos relatórios 2, 3, 5 a 9: fatos com data depois de D e cadastros novos não mudam a resposta em D; o relógio adiantado também não', () => {
  const { s, m } = nova();
  const ids = ['pastos', 'movimentacoes', 'nascimentos', 'compras', 'vendas', 'pesagens', 'desempenho'];
  ids.forEach((id) => assert.deepEqual(R.oraculoTempo(s, id, {}, { D }), [], id + ' em ' + D));
  const problemas = R.oraculoTempoDepois(s, ids, D, (x) => {
    const pe = R.cmd(x, 'pasto.salvar', { campos: { property_id: m.sitio, nome: 'Pasto E', posse: 'PROPRIO', status: 'ATIVO', area_hectares: 3 } }, 'tv-pe').pasture_id;
    const forn3 = R.cmd(x, 'parceiro.salvar', { campos: { nome: 'Leilão do Vale', tipos: 'FORNECEDOR' } }, 'tv-forn').partner_id;
    R.cmd(x, 'evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2026-07-15', partner_id: forn3, pasto_destino_id: pe, modalidade: 'CABECA', preco_unitario: 200000, valor_animais: 200000 }, animais: [{ brinco: '701', sexo: 'M', castrado: false, reprodutor: false, idade_meses: 10 }], parcelas: [{ data_vencimento: '2026-07-15' }] }, 'tv-c');
    R.cmd(x, 'evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2026-10-15', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: m.id['101'] }, { animal_id: m.id['502'] }].map((a, i) => Object.assign(a, { peso: 470 + i })) }, 'tv-p');
    R.cmd(x, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-09-10', pasto_origem_id: S.PASTOS.B, pasto_destino_id: S.PASTOS.A }, animais: [{ animal_id: m.id['301'] }] }, 'tv-t');
  });
  assert.deepEqual(problemas, []);
});

test('fato retroativo (data antes de D, registrado depois) muda só o que a regra manda: a transferência muda os pastos e as movimentações em D; compras, vendas, nascimentos, pesagens e desempenho ficam iguais', () => {
  const { s, m } = nova();
  const ids = ['pastos', 'movimentacoes', 'nascimentos', 'compras', 'vendas', 'pesagens', 'desempenho'];
  const comD = (id) => (id === 'pastos' ? { data: D } : { data_fim: D });
  const antes = Object.fromEntries(ids.map((id) => [id, R.inteira(s, id, comD(id))]));
  R.cmd(s, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-05-10', pasto_origem_id: S.PASTOS.B, pasto_destino_id: S.PASTOS.A }, animais: [{ animal_id: m.id['301'] }] }, 'retro-t');
  const mudou = ids.filter((id) => R.inteira(s, id, comD(id)) !== antes[id]);
  assert.deepEqual(mudou, ['pastos', 'movimentacoes']);
  const mov = rel(s, 'movimentacoes', { data_fim: D });
  assert.deepEqual([tot(mov), linha(mov, 'data', '2026-05-10').valores.efeito], [{ entradas: 11, saidas: 0, saldo: 11 }, 0], 'a mudança de pasto não muda o saldo');
  assert.deepEqual(rel(s, 'pastos', { data: D }).linhas.map((l) => [l.valores.pasto, l.valores.cabecas]), [['Pasto A', 8], ['Pasto B', 1], ['Pasto C', 2]], 'a 301 passa do B para o A em D');
});

// ------------------------------------------------------------------ oráculos genéricos ----
test('os seis oráculos de tests/apoio-relatorios.js em cada relatório de 2 a 9, sem filtro e com filtros, hoje e numa data passada', () => {
  const { s, m } = base();
  const casos = [
    ['pastos', {}], ['pastos', { property_id: m.sitio }], ['pastos', { data: '2026-04-15' }],
    ['movimentacoes', {}], ['movimentacoes', { pasture_id: S.PASTOS.A, data_inicio: '2026-03-01' }], ['movimentacoes', { animal_id: m.id['202'] }],
    ['historico', { animal_id: m.id['501'] }], ['historico', { animal_id: m.id['101'] }], ['historico', {}],
    ['nascimentos', {}], ['nascimentos', { sexo: 'F' }],
    ['compras', {}], ['compras', { partner_id: m.forn }],
    ['vendas', {}], ['vendas', { property_id: m.sitio }],
    ['pesagens', {}], ['pesagens', { pasture_id: m.pc }], ['pesagens', { sexo: 'F', data_inicio: '2026-03-01', data_fim: '2026-09-30' }],
    ['desempenho', {}], ['desempenho', { sexo: 'M', data_inicio: '2026-03-01', data_fim: '2026-07-31' }],
  ];
  casos.forEach(([id, filtros]) => {
    const r = R.todosOsOraculos(s, id, filtros, { tamanhos: [1, 2, 3], D: id === 'historico' ? null : D });
    R.semProblemas(r, id + ' ' + JSON.stringify(filtros));
  });
});

// ------------------------------------------------------------------ a fonte declarada ----
test('a fonte declarada de cada relatório de 2 a 9 nomeia funções de domínio que existem (o catálogo não descreve uma conta que o código não faz)', () => {
  const s = S.sistema();
  const G = s.G;
  const ids = ['pastos', 'movimentacoes', 'historico', 'nascimentos', 'compras', 'vendas', 'pesagens', 'desempenho'];
  const defs = S.js(G.ReportCatalog.listar()).filter((r) => ids.includes(r.id));
  assert.deepEqual(defs.map((r) => r.id), ids);
  defs.forEach((r) => {
    const nomes = [...r.fonte.matchAll(/\b([A-Z][A-Za-z]+)\.([a-z][A-Za-z_]*)\b/g)].map((x) => [x[1], x[2]]);
    assert.ok(nomes.length > 0, r.id + ': a fonte nomeia a função de domínio');
    nomes.forEach(([obj, fn]) => assert.equal(typeof (G[obj] && G[obj][fn]), 'function', r.id + ': ' + obj + '.' + fn + ' não existe'));
  });
});
