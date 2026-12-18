'use strict';
/**
 * Fase 5, conserto da revisão (rodada 4; CONTRATOS, seção 86). Cada teste é o caminho de um achado do servidor, escrito antes do
 * conserto e conferido falhando no código de antes, pela api() (o mesmo caminho da tela):
 *  - achado 1: o relatório 9, no período que começa no marco zero, contava "Cabeças no início" ao FIM do marco zero (sem quem morreu,
 *    foi vendido ou mudou de pasto nele); o 13 conta o saldo inicial logo depois da ENTRADA_INICIAL;
 *  - achado 2: a restauração de backup trocava o banco antes das leituras da planilha; a QUOTA que vinha depois fazia a nova
 *    tentativa automática restaurar outra vez (duas cópias, e o "banco anterior" virava a primeira cópia);
 *  - achado 3: no PDF da base de teste, as classes do cabeçalho iam pela posição e a marca deslocava todas;
 *  - achado 4: o desfazer de uma importação de TRANSFERENCIAS concluída mudava o lugar de um fato com lançamento para outra
 *    propriedade sem o aviso LUGAR_DO_FATO_MUDOU;
 *  - achado 5 (a parte do servidor): o painel mandava só o nome de cada pasto no G4, e dois pastos de mesmo nome viravam uma barra;
 *  - achado 6: as células e os grupos dos relatórios 1, 3, 4, 14, 15 e 17 traziam o pasto sem a propriedade nos homônimos.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');
const R = require('./apoio-relatorios');
const { massa1017 } = require('./apoio-relatorios-10a17');

const HOJE = '2026-11-13';
let k = 0;
const chave = () => 'rv54-' + (++k) + '-' + Math.random();
const cmd = (s, rota, dados, extra) => R.cmd(s, rota, dados, chave(), extra);
const tentar = (s, rota, dados, extra) => S.js(s.gas.exec(() => s.G.api(Object.assign({ rota, dados, idempotencyKey: chave() }, extra || {}))));
const total = (r, id) => { const t = r.totais.find((x) => x.id === id); return t ? t.valor : undefined; };
const rel = (s, id, f) => R.obter(s, id, f || {}, 1, 1000);

// ------------------------------------------------------------------ achado 1: o início do relatório 9 no marco zero ----
function rebanhoNoMarcoZero() {
  const s = S.sistema();
  s.gas.clock.now = Date.parse(HOJE + 'T15:00:00.000Z');
  const ent = cmd(s, 'evento.registrar', S.entradaInicial(['11', '12', '13', '14'].map((b) => S.bicho({ brinco: b, data_nascimento: '2019-06-01', data_nascimento_confianca: 'ESTIMADA', peso: 390 + Number(b), metodo_pesagem: 'BALANCA' }))));
  return { s, ids: ent.animais.map((a) => a.animal_id) };
}
const NO_MARCO_ZERO = { data_inicio: S.D0, data_fim: '2026-03-31' };
const inicio13 = (s, f) => {
  const r = rel(s, 'mortalidade', Object.assign({}, NO_MARCO_ZERO, f || {}));
  const m = /\((\d+) no início do período \+ (\d+) entradas?\)/.exec(r.avisos.map((a) => a.mensagem).join(' '));
  assert.ok(m, JSON.stringify(r.avisos));
  return Number(m[1]);
};

test('achado 1: com a morte de uma vaca do saldo inicial no próprio marco zero, o início do relatório 9 é o saldo inicial (4 cabeças, 402,5 kg), como o 13', () => {
  const { s, ids } = rebanhoNoMarcoZero();
  cmd(s, 'evento.registrar', { tipo: 'MORTE', campos: { event_date: S.D0, causa: 'OUTRA' }, animais: [{ animal_id: ids[0] }] });
  const r9 = rel(s, 'desempenho', NO_MARCO_ZERO);
  assert.equal(total(r9, 'cabecas_inicio'), 4, 'a vaca que morreu no marco zero estava no saldo inicial');
  assert.equal(total(r9, 'peso_inicio'), 402.5, 'o peso médio inicial conta a vaca de 401 kg');
  assert.equal(total(r9, 'cabecas_fim'), 3);
  assert.equal(total(r9, 'cabecas_inicio'), inicio13(s), 'o 9 e o 13 contam o mesmo início');
});

test('achado 1: a transferência do marco zero não tira o animal do início do pasto de origem nem o põe no início do destino (o 13 conta igual)', () => {
  const { s, ids } = rebanhoNoMarcoZero();
  cmd(s, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: S.D0, pasto_origem_id: S.PASTOS.A, pasto_destino_id: S.PASTOS.B }, animais: [{ animal_id: ids[1] }] });
  const a = rel(s, 'desempenho', Object.assign({ pasture_id: S.PASTOS.A }, NO_MARCO_ZERO));
  const b = rel(s, 'desempenho', Object.assign({ pasture_id: S.PASTOS.B }, NO_MARCO_ZERO));
  assert.equal(total(a, 'cabecas_inicio'), 4, 'Pasto A: as 4 do saldo inicial');
  assert.equal(total(a, 'peso_inicio'), 402.5);
  assert.equal(total(a, 'cabecas_inicio'), inicio13(s, { pasture_id: S.PASTOS.A }));
  assert.equal(total(b, 'cabecas_inicio'), 0, 'Pasto B: ninguém do saldo inicial (a vaca chegou nele no marco zero, entrada do período)');
  assert.equal(total(b, 'cabecas_inicio'), inicio13(s, { pasture_id: S.PASTOS.B }));
  assert.equal(total(b, 'cabecas_fim'), 1);
});

test('achado 1: sem fato no marco zero e com o período começando depois dele, nada muda (o controle)', () => {
  const { s, ids } = rebanhoNoMarcoZero();
  assert.equal(total(rel(s, 'desempenho', NO_MARCO_ZERO), 'cabecas_inicio'), 4);
  cmd(s, 'evento.registrar', { tipo: 'MORTE', campos: { event_date: '2026-01-02', causa: 'OUTRA' }, animais: [{ animal_id: ids[0] }] });
  const r9 = rel(s, 'desempenho', NO_MARCO_ZERO);
  assert.equal(total(r9, 'cabecas_inicio'), 4);
  assert.equal(total(r9, 'peso_inicio'), 402.5);
  assert.equal(inicio13(s), 4);
  const depois = rel(s, 'desempenho', { data_inicio: '2026-01-03', data_fim: '2026-03-31' });
  assert.equal(total(depois, 'cabecas_inicio'), 3, 'fora do marco zero, a véspera (85.1)');
});

// ------------------------------------------------------------------ achado 2: a restauração repetida pela QUOTA ----
test('achado 2: a QUOTA que chega depois da troca do banco não faz a nova tentativa (o mesmo pedido) restaurar de novo: uma cópia só, e o banco anterior é o de antes', () => {
  const s = S.sistema();
  const { gas, G } = s;
  const api = (p) => S.js(gas.exec(() => G.api(p)));
  s.evento('registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2026-04-01', description: 'Doação' }, animais: [S.bicho({ brinco: '1' })] }, 'e1');
  const bk = api({ rota: 'sistema.backup', dados: {} });
  assert.equal(bk.ok, true, JSON.stringify(bk.error));
  const original = s.banco();
  // O mesmo formulário: a tela manda o pedido_id da folha aberta, igual nas novas tentativas.
  const pedido = { rota: 'sistema.restaurarBackup', dados: { backup_id: bk.data.backup.id, justificativa: 'teste', pedido_id: 'rst-folha-1' } };
  // Outra aba ocupou 55 das 60 leituras da janela: a 1ª chamada esbarra na cota depois de copiar e trocar o banco.
  gas.cota.ligar({ leituras: 60, gravacoes: 60, janelaMs: 60000 });
  gas.cota.ocupar({ leituras: 55, gravacoes: 0 });
  const trilha = [];
  let r = api(pedido);
  trilha.push(r.ok ? 'OK' : r.error.code);
  assert.equal(r.ok, false, 'a 1ª chamada esbarra na cota');
  assert.equal(r.error.code, 'QUOTA');
  for (const espera of [10000, 20000, 30000]) {
    if (r.ok || r.error.code !== 'QUOTA') break;
    gas.clock.now += espera;
    r = api(pedido);
    trilha.push(r.ok ? 'OK' : r.error.code);
  }
  gas.cota.desligar();
  assert.equal(r.ok, true, trilha.join('>') + ' ' + JSON.stringify(r.error));
  const copias = gas.drive.fotografar().arquivos.map((x) => x[1]).filter((f) => f.appProperties && f.appProperties.erp_restaurado_de === bk.data.backup.id);
  assert.equal(copias.length, 1, 'uma cópia só do backup como banco (' + trilha.join('>') + ')');
  assert.equal(r.data.banco_anterior, original, 'o banco anterior é o de antes da restauração');
  assert.equal(r.data.banco, s.banco());
  const aud = s.tabela('AUDITORIA').filter((a) => /Banco restaurado/.test(a.valor_novo || ''));
  assert.equal(aud.length, 1, 'um registro da restauração');
  assert.ok(aud[0].valor_novo.indexOf(original) >= 0, 'a auditoria do banco em uso cita o banco de antes: ' + aud[0].valor_novo);
  // A pessoa toca de novo no mesmo formulário (o mesmo pedido_id): nada é copiado de novo.
  const outra = api(pedido);
  assert.equal(outra.ok, true, JSON.stringify(outra.error));
  assert.equal(outra.data.banco, r.data.banco);
  assert.equal(outra.data.banco_anterior, original);
  assert.equal(gas.drive.fotografar().arquivos.map((x) => x[1]).filter((f) => f.appProperties && f.appProperties.erp_restaurado_de === bk.data.backup.id).length, 1);
  // Outro formulário (outro pedido_id) é outra restauração, como antes.
  const nova = api({ rota: 'sistema.restaurarBackup', dados: { backup_id: bk.data.backup.id, justificativa: 'outra', pedido_id: 'rst-folha-2' } });
  assert.equal(nova.ok, true, JSON.stringify(nova.error));
  assert.equal(nova.data.banco_anterior, r.data.banco);
  assert.notEqual(nova.data.banco, r.data.banco);
});

test('achado 2: o pedido_id da restauração é conferido (texto curto)', () => {
  const s = S.sistema();
  const api = (p) => S.js(s.gas.exec(() => s.G.api(p)));
  const bk = api({ rota: 'sistema.backup', dados: {} });
  const r = api({ rota: 'sistema.restaurarBackup', dados: { backup_id: bk.data.backup.id, justificativa: 'x', pedido_id: 'x'.repeat(200) } });
  assert.equal(r.ok, false);
  assert.equal(r.error.code, 'VALIDATION');
});

// ------------------------------------------------------------------ achado 3: as classes do cabeçalho do PDF ----
test('achado 3: no PDF da base de teste, a marca tem a classe "marca" e os filtros, o "Dados de" e os avisos as suas', () => {
  const s = S.sistema();
  const api = (p) => S.js(s.gas.exec(() => s.G.api(p)));
  S.js(s.gas.exec(() => s.G.Maintenance.setup({ usuario: S.USUARIO, ambiente: 'DEMO' })));
  const cfg = api({ rota: 'config.salvar', ambiente: 'DEMO', idempotencyKey: chave(), dados: { valores: { data_marco_zero: S.D0 } } });
  assert.equal(cfg.ok, true, JSON.stringify(cfg.error));
  const porta = s.G.FileService.porta();
  const paragrafos = (r) => {
    assert.equal(r.ok, true, JSON.stringify(r.error));
    // O PDF falso do harness leva o HTML convertido (o mesmo que o oráculo 7 lê, tests/apoio-relatorios.js).
    const texto = Buffer.from(S.js(s.gas.exec(() => porta.lerBytes(r.data.arquivo.id))).base64, 'base64').toString('utf8');
    return [...texto.matchAll(/<p class="([^"]*)">([^<]*)<\/p>/g)].map((m) => [m[1], m[2]]);
  };
  const demo = paragrafos(api({ rota: 'relatorio.exportar', ambiente: 'DEMO', idempotencyKey: chave(), dados: { id: 'inventario', filtros: {}, formato: 'PDF' } }));
  assert.equal(demo[0][0], 'marca', JSON.stringify(demo));
  assert.match(demo[0][1], /^BASE DE TESTE \(DEMO\)/);
  assert.equal(demo[1][0], 'filtros');
  assert.match(demo[1][1], /^Filtros: /);
  assert.equal(demo[2][0], 'dados-de');
  assert.match(demo[2][1], /^Dados de /);
  demo.slice(3).forEach((p) => { assert.equal(p[0], 'aviso'); assert.match(p[1], /^Aviso: /); });
  const real = paragrafos(api({ rota: 'relatorio.exportar', idempotencyKey: chave(), dados: { id: 'inventario', filtros: {}, formato: 'PDF' } }));
  assert.deepEqual(real.slice(0, 2).map((p) => p[0]), ['filtros', 'dados-de'], 'na base real, como era');
  assert.ok(!real.some((p) => p[0] === 'marca'));
});

// ------------------------------------------------------------------ achado 4: o desfazer da importação e o lugar do fato ----
test('achado 4: desfazer a importação de TRANSFERENCIAS que leva uma vacinação paga para outra propriedade pede LUGAR_DO_FATO_MUDOU, como o estorno', () => {
  const s = S.sistema();
  s.gas.clock.now = Date.parse('2026-11-20T15:00:00.000Z');
  const m = massa1017(s);
  const a = s.tabela('ANIMAIS').find((x) => x.animal_id === m.id['102']);
  const csv = 'Data;Pasto de origem;Pasto de destino;Brinco\n12/10/2026;Pasto A;Pasto C;' + a.brinco;
  const criar = tentar(s, 'importacao.criar', { tipo: 'TRANSFERENCIAS', arquivo_nome: 'x.csv', conteudo_base64: Buffer.from(csv).toString('base64'), formato: { delimitador: ';', codificacao: 'UTF-8', formato_data: 'dd/MM/yyyy', decimal: ',' } });
  assert.equal(criar.ok, true, JSON.stringify(criar.error));
  const id = criar.data.import_id;
  const MAPA = { colunas: { Data: 'data', 'Pasto de origem': 'pasto_origem', 'Pasto de destino': 'pasto_destino', Brinco: 'brinco' }, confiancas: {}, padroes: {} };
  for (let b = 1; b < 20; b++) {
    const v = tentar(s, 'importacao.validarBloco', { import_id: id, bloco: b, mapeamento: MAPA });
    assert.equal(v.ok, true, JSON.stringify(v.error));
    if (v.data.importacao.status === 'VALIDADO') break;
  }
  assert.equal(tentar(s, 'importacao.importarBloco', { import_id: id, bloco: 1, modo: 'TOTAL' }).ok, true);
  assert.equal(tentar(s, 'importacao.concluir', { import_id: id }).ok, true);
  assert.equal(s.tabela('ANIMAIS').find((x) => x.animal_id === m.id['102']).pasto_atual_id, m.pc, 'o 102 foi para o Pasto C (Sítio Novo)');
  const vac = cmd(s, 'evento.registrar', { tipo: 'SANIDADE', subtipo: 'VACINACAO', campos: { event_date: '2026-10-25', produto_id: m.vacina, modo_dose: 'POR_CABECA', dose_referencia: 50, lote: 'Z', validade: '2027-03-01' }, animais: [{ animal_id: m.id['102'] }] }).event_id;
  assert.deepEqual(Utils_unicos(s.tabela('FINANCEIRO').filter((f) => f.event_id === vac).map((f) => f.property_id)), [m.sitio]);
  const sem = tentar(s, 'importacao.desfazer', { import_id: id, justificativa: 'teste' }, { avisosAceitos: [] });
  assert.equal(sem.ok, false, 'o desfazer calado era o defeito');
  assert.equal(sem.error.code, 'NEEDS_CONFIRMATION', JSON.stringify(sem.error));
  const aviso = sem.error.details.find((d) => d.codigo === 'LUGAR_DO_FATO_MUDOU');
  assert.ok(aviso, JSON.stringify(sem.error.details));
  assert.match(aviso.mensagem, /a vacinação de 25\/10\/2026 passa a ter os animais em Pasto A \(Fazenda Boa Vista\)/, aviso.mensagem);
  assert.match(aviso.mensagem, /o lançamento segue na propriedade Sítio Novo/);
  assert.equal(aviso.conflito.event_id, vac);
  assert.equal(s.tabela('IMPORTACOES').find((x) => x.import_id === id).status, 'IMPORTADO', 'nada gravado sem a confirmação');
  // Confirmado, grava; a verificação acusa a vacinação até a correção com a propriedade em branco (o que o aviso diz).
  const com = tentar(s, 'importacao.desfazer', { import_id: id, justificativa: 'teste' }, { avisosAceitos: ['LUGAR_DO_FATO_MUDOU'] });
  assert.equal(com.ok, true, JSON.stringify(com.error));
  assert.deepEqual(s.integridade().achados.filter((x) => x.checagem === 'PROPRIEDADE_DO_NEGOCIO').map((x) => x.id), [vac]);
});

test('achado 4: o desfazer que não mexe no lugar de nenhum fato com lançamento segue sem o aviso', () => {
  const s = S.sistema();
  s.gas.clock.now = Date.parse('2026-11-20T15:00:00.000Z');
  const m = massa1017(s);
  const a = s.tabela('ANIMAIS').find((x) => x.animal_id === m.id['102']);
  // A transferência importada é de 12/10, e a vacinação paga de 05/10, antes dela: desfazer não muda o lugar da vacinação.
  const csv = 'Data;Pasto de origem;Pasto de destino;Brinco\n12/10/2026;Pasto A;Pasto C;' + a.brinco;
  const criar = tentar(s, 'importacao.criar', { tipo: 'TRANSFERENCIAS', arquivo_nome: 'y.csv', conteudo_base64: Buffer.from(csv).toString('base64'), formato: { delimitador: ';', codificacao: 'UTF-8', formato_data: 'dd/MM/yyyy', decimal: ',' } });
  const id = criar.data.import_id;
  const MAPA = { colunas: { Data: 'data', 'Pasto de origem': 'pasto_origem', 'Pasto de destino': 'pasto_destino', Brinco: 'brinco' }, confiancas: {}, padroes: {} };
  for (let b = 1; b < 20; b++) { const v = tentar(s, 'importacao.validarBloco', { import_id: id, bloco: b, mapeamento: MAPA }); if (v.data.importacao.status === 'VALIDADO') break; }
  assert.equal(tentar(s, 'importacao.importarBloco', { import_id: id, bloco: 1, modo: 'TOTAL' }).ok, true);
  assert.equal(tentar(s, 'importacao.concluir', { import_id: id }).ok, true);
  cmd(s, 'evento.registrar', { tipo: 'SANIDADE', subtipo: 'VACINACAO', campos: { event_date: '2026-10-05', produto_id: m.vacina, modo_dose: 'POR_CABECA', dose_referencia: 50, lote: 'Z', validade: '2027-03-01' }, animais: [{ animal_id: m.id['102'] }] });
  const r = tentar(s, 'importacao.desfazer', { import_id: id, justificativa: 'teste' }, { avisosAceitos: [] });
  assert.equal(r.ok, true, JSON.stringify(r.error));
});

function Utils_unicos(xs) { return [...new Set(xs)]; }

// ------------------------------------------------------------------ achados 5 e 6: os pastos de mesmo nome ----
/** O caso do revisor: a propriedade Retiro com um segundo "Pasto A", e a 1ª vaca do Pasto A original transferida para ele em 12/11. */
function homonimos() {
  const s = S.sistema();
  s.gas.clock.now = Date.parse(HOJE + 'T15:00:00.000Z');
  const ent = cmd(s, 'evento.registrar', S.entradaInicial([
    S.bicho({ brinco: '1', peso: 400, metodo_pesagem: 'BALANCA' }), S.bicho({ brinco: '2', peso: 410, metodo_pesagem: 'BALANCA' }),
    S.bicho({ brinco: '3', peso: 420, metodo_pesagem: 'BALANCA' }), S.bicho({ brinco: '4', peso: 430, metodo_pesagem: 'BALANCA', pasto_destino_id: S.PASTOS.B }),
  ]));
  const ids = ent.animais.map((a) => a.animal_id);
  const retiro = cmd(s, 'propriedade.salvar', { campos: { nome: 'Retiro', area_total_ha: 50 } }).property_id;
  const pa2 = cmd(s, 'pasto.salvar', { campos: { property_id: retiro, nome: 'Pasto A', area_hectares: 10, posse: 'PROPRIO' } }).pasture_id;
  const tr = cmd(s, 'evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: '2026-11-12', pasto_origem_id: S.PASTOS.A, pasto_destino_id: pa2 }, animais: [{ animal_id: ids[0] }] }).event_id;
  return { s, ids, retiro, pa2, tr };
}
const A_BV = 'Pasto A (Fazenda Boa Vista)';
const A_RT = 'Pasto A (Retiro)';

test('achado 5: o painel manda o rótulo único de cada pasto no G4 (o homônimo com a propriedade) e a lista de pastos da tela o leva também', () => {
  const { s, pa2 } = homonimos();
  const d = R.chamar(s, 'dashboard.obter', {});
  assert.equal(d.ok, true, JSON.stringify(d.error));
  const g4 = d.data.series.pasto.valor.map((p) => [p.rotulo, p.cabecas]);
  assert.deepEqual(g4.slice().sort(), [[A_BV, 2], [A_RT, 1], ['Pasto B', 1]].sort(), JSON.stringify(g4));
  assert.equal(new Set(g4.map((x) => x[0])).size, g4.length, 'um rótulo por pasto');
  assert.equal(g4.reduce((t, x) => t + x[1], 0), d.data.itens.cabecas.valor, 'a distribuição soma o cartão Cabeças');
  assert.equal(R.chamar(s, 'dashboard.obter', { pasture_id: pa2 }).data.series.pasto.valor[0].rotulo, A_RT, 'com o filtro de pasto, o mesmo rótulo');
  assert.equal(R.chamar(s, 'pasto.listar', { incluir_inativos: true }).data.find((p) => p.pasture_id === pa2).rotulo, A_RT, 'a lista de pastos da tela (o filtro e o resumo do painel) leva o rótulo');
  assert.equal(R.chamar(s, 'pasto.listar', {}).data.find((p) => p.pasture_id === S.PASTOS.B).rotulo, 'Pasto B', 'sem homônimo, o nome como está');
});

test('achado 6: os relatórios 1, 3, 4, 14, 15 e 17 mostram o pasto homônimo com a propriedade, como o filtro (85.9)', () => {
  const { s, ids, tr } = homonimos();
  const r1 = rel(s, 'inventario');
  assert.deepEqual(r1.linhas.map((l) => [l.valores.brinco, l.valores.pasto]).sort(), [['1', A_RT], ['2', A_BV], ['3', A_BV], ['4', 'Pasto B']].sort());
  const r3 = rel(s, 'movimentacoes', { data_inicio: '2026-11-12', data_fim: '2026-11-12' });
  const lt = r3.linhas.find((l) => l.chave.indexOf(tr) === 0) || r3.linhas[0];
  assert.deepEqual([lt.valores.origem, lt.valores.destino], [A_BV, A_RT], JSON.stringify(r3.linhas.map((l) => l.valores)));
  const r4 = rel(s, 'historico', { animal_id: ids[0] });
  const det = r4.linhas.map((l) => String(l.valores.detalhe)).filter((x) => x.indexOf('→') >= 0);
  assert.ok(det.some((x) => x.indexOf('pasto: ' + A_BV + ' → ' + A_RT) >= 0), JSON.stringify(det));
  const r14 = rel(s, 'custos_animal', { data_inicio: '2026-11-01', data_fim: HOJE });
  assert.deepEqual(r14.linhas.map((l) => l.valores.pasto).sort(), [A_BV, A_BV, A_RT, 'Pasto B'].sort());
  const r15 = rel(s, 'custos_pasto', { data_inicio: '2026-11-01', data_fim: HOJE });
  const p15 = r15.linhas.map((l) => l.valores.pasto);
  assert.ok(p15.indexOf(A_BV) >= 0 && p15.indexOf(A_RT) >= 0 && p15.indexOf('Pasto A') < 0, JSON.stringify(p15));
  const r17 = rel(s, 'patrimonio', { agrupar: 'PASTO' });
  assert.deepEqual(r17.linhas.map((l) => [l.valores.grupo, l.valores.cabecas]).sort(), [[A_BV, 2], [A_RT, 1], ['Pasto B', 1]].sort());
  // O relatório 10 tem a coluna Propriedade e segue com o nome cru (o par propriedade + pasto já é único).
  const r10 = rel(s, 'desempenho_pasto', { data_inicio: '2026-11-01', data_fim: HOJE });
  assert.ok(r10.linhas.every((l) => !/\(/.test(String(l.valores.pasto))), JSON.stringify(r10.linhas.map((l) => l.valores.pasto)));
});

test('achado 6: sem homônimo, o nome do pasto fica como está em todos os relatórios', () => {
  const s = S.sistema();
  s.gas.clock.now = Date.parse(HOJE + 'T15:00:00.000Z');
  cmd(s, 'evento.registrar', S.entradaInicial([S.bicho({ brinco: '1' }), S.bicho({ brinco: '2', pasto_destino_id: S.PASTOS.B })]));
  assert.deepEqual(rel(s, 'inventario').linhas.map((l) => l.valores.pasto).sort(), ['Pasto A', 'Pasto B']);
  assert.deepEqual(rel(s, 'patrimonio', { agrupar: 'PASTO' }).linhas.map((l) => l.valores.grupo).sort(), ['Pasto A', 'Pasto B']);
});
