'use strict';
/**
 * Fase 4, conserto da revisão (rodada 5; CONTRATOS, seção 68): a arroba e o rendimento padrão guardados no registro de negócio
 * (`parametros_arroba`, o fato congelado da rodada 4). A integridade e a trava conferem a forma, a cadeia da correção e o valor
 * (os de CONFIGURACOES no instante do registro, pela AUDITORIA); a correção da venda gravada antes de guardar os parâmetros usa os do
 * dia do registro, não os de hoje; a compra por arroba guarda os dela. Cada teste é o caminho do achado, escrito antes do conserto,
 * pela api(), com a integridade e a projeção conferidas depois de cada comando aceito.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const C = require('./apoio-ct19');

const FECHADO = C.TODOS.concat(['PERIODO_BLOQUEADO']);
const payload = (s, eid) => { const e = s.tabela('EVENTOS').find((x) => x.event_id === eid); return typeof e.payload_json === 'string' ? JSON.parse(e.payload_json) : JSON.parse(JSON.stringify(e.payload_json)); };
const gravarPayload = (s, eid, pj) => s.editar('EVENTOS', eid, 'payload_json', JSON.stringify(pj));
const errosCopias = (s) => s.integridade().achados.filter((a) => a.severidade === 'ERRO' && a.checagem === 'COPIAS').map((a) => a.mensagem);

/** Duas vendas de junho/2027 (a de M1 por kg vivo, a de M2 por arroba de carcaça) com a arroba de 15 kg e o rendimento padrão de 50%. */
function vendas() {
  const s = C.montar('2027-03-01');
  s.ok('config.salvar', { valores: { rendimento_carcaca_padrao_pct: '50', arroba_kg: '15' }, justificativa: 'Padrão' });
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Forn', tipos: 'FORNECEDOR' } }).partner_id;
  const comp = s.ok('parceiro.salvar', { campos: { nome: 'Comp', tipos: 'COMPRADOR' } }).partner_id;
  const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, valor_individual: 300000 });
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-03-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 600000 }, animais: [g('M1'), g('M2')], parcelas: [{ data_vencimento: '2027-03-01' }] });
  const id = Object.fromEntries(cp.animais.map((a) => [a.brinco, a.animal_id]));
  s.hoje('2027-06-12');
  const v1 = s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-12', partner_id: comp, finalidade: 'ABATE', modalidade: 'KG_VIVO', preco_unitario: 1200, valor_bruto: 540000 }, animais: [{ animal_id: id.M1, peso: 450 }], parcelas: [{ data_vencimento: '2027-06-12' }] }).event_id;
  const v2 = s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-12', partner_id: comp, finalidade: 'ABATE', modalidade: 'ARROBA', base_peso: 'CARCACA', preco_unitario: 30000, valor_bruto: 540000 }, animais: [{ animal_id: id.M2, peso_carcaca_kg: 270 }], parcelas: [{ data_vencimento: '2027-06-12' }] }).event_id;
  const margem = (b, D) => s.consulta('financeiro.custosAnimal', { data: D || '2027-06-12', situacao: 'TODOS' }).itens.find((x) => x.brinco === b).margem_arroba;
  return { s, id, v1, v2, comp, margem };
}

// ------------------------------------------------------------------ achados 1, 2 e 3 (ALTA) ----
test('achados 1 a 3: a arroba guardada na venda mexida à mão (15 → 30 kg) muda a margem por arroba: a verificação acusa (COPIAS) e a correção sem mudança é recusada pela trava, sem copiar o valor mexido', () => {
  const { s, v2, margem } = vendas();
  assert.deepEqual(payload(s, v2).parametros_arroba, { arroba_kg: 15, rendimento_padrao_pct: 50 });
  assert.equal(margem('M2').arrobas, 18, '270 kg de carcaça ÷ 15 kg');
  assert.deepEqual(errosCopias(s), [], 'sem edição, nada a acusar');
  const pj = payload(s, v2);
  pj.parametros_arroba.arroba_kg = 30;
  gravarPayload(s, v2, pj);
  assert.equal(margem('M2').arrobas, 9, 'a margem lê o valor mexido (o conserto é a integridade acusar, não esconder)');
  const erros = errosCopias(s);
  assert.equal(erros.length, 1, JSON.stringify(erros));
  assert.match(erros[0], /arroba de 30 kg/);
  assert.match(erros[0], /15 kg/, 'cita o valor do dia do registro');
  s.hoje('2027-06-20');
  const r = s.api('evento.corrigir', { event_id: v2, justificativa: 'Só a GTA', mudanca: { campos: { gta_numero: 'GTA-9' } } }, FECHADO);
  assert.equal(r.ok, false, 'a correção copiaria a arroba mexida para o substituto');
  assert.ok((r.error.details || []).some((d) => d.codigo === 'INTEGRIDADE_COPIAS'), JSON.stringify(r.error).slice(0, 600));
  assert.equal(s.tabela('EVENTOS').filter((e) => e.reversal_of_event_id === v2).length, 0, 'nada gravado');
  // O valor certo de volta: a correção passa e o substituto guarda os 15 kg.
  pj.parametros_arroba.arroba_kg = 15;
  gravarPayload(s, v2, pj);
  const novo = s.ok('evento.corrigir', { event_id: v2, justificativa: 'Só a GTA', mudanca: { campos: { gta_numero: 'GTA-9' } } }, FECHADO).event_id;
  assert.deepEqual(payload(s, novo).parametros_arroba, { arroba_kg: 15, rendimento_padrao_pct: 50 });
  // No substituto, mexido à mão, também (a cadeia: os do registro corrigido).
  const p2 = payload(s, novo);
  p2.parametros_arroba.rendimento_padrao_pct = 60;
  gravarPayload(s, novo, p2);
  const e2 = errosCopias(s);
  assert.equal(e2.length, 1, JSON.stringify(e2));
  assert.match(e2[0], /rendimento padrão de 60%/);
});

test('achados 1 a 3: a forma errada dos parâmetros guardados (texto no lugar do número, rendimento fora de 0 a 100, a chave num registro que não é de negócio) é fonte quebrada: a verificação acusa', () => {
  const { s, v1, margem } = vendas();
  assert.equal(margem('M1').valor, 16000, 'R$ 2.400,00 ÷ 15 @');
  const pj = payload(s, v1);
  pj.parametros_arroba = { arroba_kg: 'quinze' };
  gravarPayload(s, v1, pj);
  let erros = errosCopias(s);
  assert.equal(erros.length, 1, JSON.stringify(erros));
  assert.match(erros[0], /não é a arroba e o rendimento padrão/);
  pj.parametros_arroba = { arroba_kg: -1, rendimento_padrao_pct: 500 };
  gravarPayload(s, v1, pj);
  erros = errosCopias(s);
  assert.equal(erros.length, 1, JSON.stringify(erros));
  pj.parametros_arroba = { arroba_kg: 15, rendimento_padrao_pct: 50 };
  gravarPayload(s, v1, pj);
  assert.deepEqual(errosCopias(s), []);
  // Num registro que não é de negócio (a pesagem), a chave não tem leitor: posta à mão, também é acusada.
  s.hoje('2027-06-15');
  const t = s.ok('evento.registrar', { tipo: 'PESAGEM', campos: { event_date: '2027-05-01', tipo_pesagem: 'ROTINA', metodo_pesagem: 'BALANCA' }, animais: [{ animal_id: s.tabela('ANIMAIS').find((a) => a.brinco === 'M1').animal_id, peso: 420 }] }, C.TODOS.concat(['PESO_IMPLAUSIVEL'])).event_id;
  const pt = payload(s, t) || {};
  assert.equal(pt.parametros_arroba === undefined || pt.parametros_arroba === null, true);
  pt.parametros_arroba = { arroba_kg: 15, rendimento_padrao_pct: 50 };
  gravarPayload(s, t, pt);
  erros = errosCopias(s);
  assert.equal(erros.length, 1, JSON.stringify(erros));
  assert.match(erros[0], /só a venda guarda/);
});

test('achados 1 a 3 (a frase da margem): com a forma errada guardada, a margem fica sem valor com o motivo da arroba mexida à mão — não a frase da venda antiga, cuja correção a trava recusaria, nem "sem o peso", com o peso de 450 kg', () => {
  const { s, id, v1, margem } = vendas();
  const ficha = () => s.consulta('animal.ficha', { animal_id: id.M1 }).financeiro.margem_arroba;
  const pj = payload(s, v1);
  const casos = [
    { arroba_kg: 'quinze' },
    { arroba_kg: -1, rendimento_padrao_pct: 500 },
    // A arroba boa e o rendimento fora de 0 a 100: a venda por kg vivo precisa do rendimento padrão.
    { arroba_kg: 15, rendimento_padrao_pct: 0 },
    { arroba_kg: 15, rendimento_padrao_pct: 'cinquenta' },
  ];
  casos.forEach((x) => {
    pj.parametros_arroba = x;
    gravarPayload(s, v1, pj);
    assert.equal(errosCopias(s).length, 1, JSON.stringify(x));
    [margem('M1'), ficha()].forEach((m, i) => {
      assert.equal(m.valor, null, JSON.stringify(x));
      assert.equal(m.motivo, 'DADOS_INSUFICIENTES');
      assert.match(m.mensagem, /mexid[oa]s à mão/, (i ? 'a ficha, ' : 'a lista, ') + JSON.stringify(x) + ': ' + m.mensagem);
      assert.doesNotMatch(m.mensagem, /antes de o sistema guardar|Sem o peso do animal/, JSON.stringify(x));
    });
  });
  // A chave tirada (a venda anterior à rodada 4) continua com a frase da venda antiga; com a forma certa, a margem volta.
  delete pj.parametros_arroba;
  gravarPayload(s, v1, pj);
  assert.match(margem('M1').mensagem, /antes de o sistema guardar a arroba/);
  pj.parametros_arroba = { arroba_kg: 15, rendimento_padrao_pct: 50 };
  gravarPayload(s, v1, pj);
  assert.deepEqual([margem('M1').arrobas, margem('M1').valor, ficha().valor], [15, 16000, 16000]);
});

test('achados 1 a 3: com junho fechado, a arroba da venda por kg vivo mexida à mão muda a margem de junho (R$ 160,00 → R$ 320,00 por @): a verificação acusa', () => {
  const { s, v1, margem } = vendas();
  s.hoje('2027-07-05');
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2027-06', justificativa: 'Conferido' }, FECHADO);
  assert.deepEqual([margem('M1').arrobas, margem('M1').valor], [15, 16000]);
  const pj = payload(s, v1);
  pj.parametros_arroba.arroba_kg = 30;
  gravarPayload(s, v1, pj);
  assert.equal(margem('M1').valor, 32000);
  assert.equal(errosCopias(s).length, 1);
});

// ------------------------------------------------------------------ achado 14 ----
test('achado 14: a venda gravada antes de guardar os parâmetros, corrigida sem mudança como a tela manda depois de a arroba mudar (15 → 16 kg), guarda os do dia da venda (pela auditoria do parâmetro): a margem de junho fechado é R$ 160,00 por @ (15 @)', () => {
  const { s, v1, margem } = vendas();
  const pj = payload(s, v1);
  delete pj.parametros_arroba;
  gravarPayload(s, v1, pj);
  C.semErro(s, 'a venda anterior à rodada 4 (sem os parâmetros) não é dado quebrado');
  s.hoje('2027-07-05');
  const m0 = margem('M1');
  assert.equal(m0.valor, null);
  assert.match(m0.mensagem || m0.motivo_texto || JSON.stringify(m0), /antes de o sistema guardar a arroba/);
  s.ok('financeiro.fechamento', { acao: 'FECHAR', mes: '2027-06', justificativa: 'Conferido' }, FECHADO);
  s.ok('config.salvar', { valores: { arroba_kg: '16', rendimento_carcaca_padrao_pct: '55' }, justificativa: 'Novo padrão' }, FECHADO);
  s.hoje('2027-07-10');
  const novo = s.ok('evento.corrigir', { event_id: v1, justificativa: 'Calcular a margem', justificativa_aviso: 'Margem da venda de junho', mudanca: { campos: {} } }, FECHADO).event_id;
  assert.deepEqual(payload(s, novo).parametros_arroba, { arroba_kg: 15, rendimento_padrao_pct: 50 }, 'os do dia do registro da venda, não os de hoje');
  assert.deepEqual([margem('M1').arrobas, margem('M1').valor], [15, 16000]);
  // E a correção de novo mantém os mesmos.
  s.hoje('2027-07-12');
  const outro = s.ok('evento.corrigir', { event_id: novo, justificativa: 'GTA', justificativa_aviso: 'GTA', mudanca: { campos: { gta_numero: 'G-1' } } }, FECHADO).event_id;
  assert.deepEqual(payload(s, outro).parametros_arroba, { arroba_kg: 15, rendimento_padrao_pct: 50 });
});

test('achado 14: o parâmetro mudado no mesmo instante da venda (o mesmo relógio), mas depois dela, não vale para ela: a ordem das operações decide — a verificação acusa o valor de depois, e a correção da venda antiga sem mudança grava o de antes', () => {
  const { s, v1, v2 } = vendas();
  // A mudança no mesmo instante do registro das vendas (12/06, 15h), pelo comando seguinte (OPERACOES, na ordem da planilha).
  s.ok('config.salvar', { valores: { arroba_kg: '16' }, justificativa: 'Mesmo instante' }, FECHADO);
  assert.equal(s.tabela('EVENTOS').find((e) => e.event_id === v2).created_at, s.tabela('AUDITORIA').filter((l) => l.entidade === 'CONFIGURACOES' && l.entity_id === 'arroba_kg').pop().timestamp, 'o mesmo instante');
  const pj = payload(s, v2);
  assert.deepEqual(pj.parametros_arroba, { arroba_kg: 15, rendimento_padrao_pct: 50 });
  assert.deepEqual(errosCopias(s), []);
  pj.parametros_arroba.arroba_kg = 16;
  gravarPayload(s, v2, pj);
  const erros = errosCopias(s);
  assert.equal(erros.length, 1, 'a arroba de 16 kg veio depois da venda, no mesmo instante');
  assert.match(erros[0], /guarda a arroba de 16 kg e o rendimento padrão de 50%, e os parâmetros no dia do registro \(12\/06\/2027\) eram 15 kg e 50%/);
  pj.parametros_arroba.arroba_kg = 17;
  gravarPayload(s, v2, pj);
  assert.equal(errosCopias(s).length, 1);
  pj.parametros_arroba.arroba_kg = 15;
  gravarPayload(s, v2, pj);
  assert.deepEqual(errosCopias(s), []);
  // A venda antiga (sem os parâmetros) do mesmo instante, corrigida sem mudança no dia seguinte: os de antes da mudança.
  const pj1 = payload(s, v1);
  delete pj1.parametros_arroba;
  gravarPayload(s, v1, pj1);
  s.hoje('2027-06-13');
  const novo = s.ok('evento.corrigir', { event_id: v1, justificativa: 'Calcular a margem', mudanca: { campos: {} } }, FECHADO).event_id;
  assert.deepEqual(payload(s, novo).parametros_arroba, { arroba_kg: 15, rendimento_padrao_pct: 50 }, 'os do registro, não os do comando seguinte no mesmo instante');
});

test('achados 1 a 3 (o parâmetro mexido à mão em CONFIGURACOES, fora da trilha): a venda certa não é acusada nem tem a correção recusada — antes da edição, a arroba da trilha; depois, a da aba', () => {
  const { s, v2 } = vendas();
  s.hoje('2027-06-20');
  // O dono muda a arroba direto na planilha (sem config.salvar: nenhuma linha de AUDITORIA).
  s.editar('CONFIGURACOES', 'arroba_kg', 'valor', '16');
  assert.deepEqual(errosCopias(s), [], 'a venda de 12/06 guarda a arroba da trilha (15 kg), que valia antes da edição sem data');
  const comp = s.tabela('PARCEIROS').find((p) => p.nome === 'Comp').partner_id;
  const g = { brinco: 'M9', sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, valor_individual: 300000 };
  const forn = s.tabela('PARCEIROS').find((p) => p.nome === 'Forn').partner_id;
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-06-20', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'CABECA', valor_animais: 300000 }, animais: [g], parcelas: [{ data_vencimento: '2027-06-20' }] });
  const v3 = s.ok('evento.registrar', { tipo: 'VENDA', campos: { event_date: '2027-06-20', partner_id: comp, finalidade: 'ABATE', modalidade: 'ARROBA', base_peso: 'CARCACA', preco_unitario: 30000, valor_bruto: 540000 }, animais: [{ animal_id: cp.animais[0].animal_id, peso_carcaca_kg: 288 }], parcelas: [{ data_vencimento: '2027-06-20' }] }).event_id;
  assert.deepEqual(payload(s, v3).parametros_arroba, { arroba_kg: 16, rendimento_padrao_pct: 50 }, 'a venda nova guarda a arroba da aba');
  assert.deepEqual(errosCopias(s), []);
  s.hoje('2027-06-25');
  const n2 = s.ok('evento.corrigir', { event_id: v2, justificativa: 'Só a GTA', mudanca: { campos: { gta_numero: 'GTA-1' } } }, FECHADO).event_id;
  assert.deepEqual(payload(s, n2).parametros_arroba, { arroba_kg: 15, rendimento_padrao_pct: 50 });
  const n3 = s.ok('evento.corrigir', { event_id: v3, justificativa: 'Só a GTA', mudanca: { campos: { gta_numero: 'GTA-2' } } }, FECHADO).event_id;
  assert.deepEqual(payload(s, n3).parametros_arroba, { arroba_kg: 16, rendimento_padrao_pct: 50 });
  // A arroba mudada depois pela tela (16 → 17, com a trilha): a edição sem data fica entre o começo e essa mudança — as duas vendas
  // continuam certas, e a venda de depois guarda 17.
  s.hoje('2027-06-28');
  s.ok('config.salvar', { valores: { arroba_kg: '17' }, justificativa: 'Novo padrão' }, FECHADO);
  assert.deepEqual(errosCopias(s), []);
  // A venda mexida à mão para um valor que nunca valeu continua acusada.
  const pj = payload(s, n2);
  pj.parametros_arroba.arroba_kg = 30;
  gravarPayload(s, n2, pj);
  assert.equal(errosCopias(s).length, 1);
});

// ------------------------------------------------------------------ achado 16 ----
test('achado 16: a correção só da nota fiscal da compra por arroba confere a negociação com a arroba do instante do registro (15 kg, pela auditoria do parâmetro), não com a de hoje (16 kg): sem VALOR_DIVERGENTE com uma conta falsa', () => {
  const s = C.montar('2027-03-01');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Forn', tipos: 'FORNECEDOR' } }).partner_id;
  const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, peso: 400 });
  // 2 bois, 400 kg vivos cada, rendimento negociado de 50%: 800 × 0,5 ÷ 15 = 26,67 @ × R$ 300,00 = R$ 8.000,00.
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-03-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'ARROBA', base_peso: 'VIVO', rendimento_carcaca_pct: 50, rendimento_tipo: 'NEGOCIADO', preco_unitario: 30000, valor_animais: 800000 }, animais: [g('C1'), g('C2')], parcelas: [{ data_vencimento: '2027-03-01' }] }, []);
  s.hoje('2027-03-03');
  s.ok('config.salvar', { valores: { arroba_kg: '16' }, justificativa: 'Novo padrão' });
  s.hoje('2027-03-05');
  const r = s.api('evento.corrigir', { event_id: cp.event_id, justificativa: 'Nota fiscal', mudanca: { campos: { nota_fiscal: 'NF-1' } } }, []);
  assert.equal(r.ok, true, 'sem aviso novo: ' + String(JSON.stringify(r.error)).slice(0, 600));
  C.semErro(s, 'a correção da compra');
  // E a correção de novo (do substituto) também, pela arroba do primeiro registro da cadeia.
  s.hoje('2027-03-08');
  const r2 = s.api('evento.corrigir', { event_id: r.data.event_id, justificativa: 'Nota fiscal', mudanca: { campos: { nota_fiscal: 'NF-2' } } }, []);
  assert.equal(r2.ok, true, String(JSON.stringify(r2.error)).slice(0, 600));
  // A compra nova, registrada hoje, confere com a arroba de hoje (16 kg): o mesmo valor pede o aviso.
  const nova = s.api('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-03-08', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'ARROBA', base_peso: 'VIVO', rendimento_carcaca_pct: 50, rendimento_tipo: 'NEGOCIADO', preco_unitario: 30000, valor_animais: 800000 }, animais: [g('C3'), g('C4')], parcelas: [{ data_vencimento: '2027-03-08' }] }, []);
  assert.equal(nova.ok, false);
  assert.ok((nova.error.details || []).some((d) => d.codigo === 'VALOR_DIVERGENTE' && /R\$ 7\.500,00/.test(d.mensagem)), JSON.stringify(nova.error).slice(0, 600));
});

test('achado 16 (o roteiro do revisor): a arroba mudada logo depois da compra, no mesmo instante do relógio, não vale para ela (a ordem das operações decide): a correção só da nota fiscal confere com 15 kg, sem VALOR_DIVERGENTE', () => {
  const s = C.montar('2027-03-01');
  const forn = s.ok('parceiro.salvar', { campos: { nome: 'Forn', tipos: 'FORNECEDOR' } }).partner_id;
  const g = (b) => ({ brinco: b, sexo: 'M', castrado: true, reprodutor: false, idade_meses: 20, peso: 400 });
  const cp = s.ok('evento.registrar', { tipo: 'COMPRA', campos: { event_date: '2027-03-01', partner_id: forn, pasto_destino_id: S.PASTOS.A, modalidade: 'ARROBA', base_peso: 'VIVO', rendimento_carcaca_pct: 50, rendimento_tipo: 'NEGOCIADO', preco_unitario: 30000, valor_animais: 800000 }, animais: [g('C1'), g('C2')], parcelas: [{ data_vencimento: '2027-03-01' }] }, []);
  // O mesmo instante (01/03, 15h): o dono muda a arroba no comando seguinte.
  s.ok('config.salvar', { valores: { arroba_kg: '16' }, justificativa: 'Novo padrão' });
  s.hoje('2027-03-05');
  const r = s.api('evento.corrigir', { event_id: cp.event_id, justificativa: 'Nota fiscal', mudanca: { campos: { nota_fiscal: 'NF-1' } } }, []);
  assert.equal(r.ok, true, 'sem aviso novo: ' + String(JSON.stringify(r.error)).slice(0, 600));
  C.semErro(s, 'a correção da compra');
});
