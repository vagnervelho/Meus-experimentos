'use strict';
/**
 * Pendências pós-entrega da Fase 5 (CONTRATOS, seção 87), grupo "alertas e manutenção". Escritos antes do conserto e conferidos
 * falhando pela causa:
 *  - (a) o alerta de volumetria (a checagem VOLUMETRIA da verificação de integridade, 76.6) não aparecia em alerta.listar: ficava só
 *    no relatório da verificação e no estado da manutenção (alertas_estado.volumetria), sem ninguém que o listasse;
 *  - (m) os registros RESTAURACAO_PEDIDO:<pedido_id> (86.2) nunca eram limpos: um por restauração feita pela tela, para sempre.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');

const { js, PASTOS } = S;

// ------------------------------------------------------------------ (a) o alerta de volumetria em alerta.listar ----

/** Sistema com 420 vacas no Pasto A (o mesmo de tests/volumetria.test.js): 420 linhas em EVENTO_ANIMAIS. */
function comRebanho() {
  const s = S.sistema();
  s.api = (rota, dados) => js(s.gas.exec(() => s.G.api({ rota, dados: dados || {}, idempotencyKey: 'pa-' + Math.random(), avisosAceitos: [] })));
  s.ok = (rota, dados) => { const r = s.api(rota, dados); assert.equal(r.ok, true, rota + ': ' + JSON.stringify(r.error)); return r.data; };
  const bichos = Array.from({ length: 420 }, (_, i) => S.bicho({ brinco: String(5000 + i), partos_previos: 1, data_nascimento: '2021-03-10', data_nascimento_confianca: 'ESTIMADA', peso: 400, metodo_pesagem: 'BALANCA' }));
  s.entrada = s.ok('evento.registrar', S.entradaInicial(bichos, { event_date: '2026-01-01' }));
  s.transferir = (de, para, data) => s.ok('evento.registrar', { tipo: 'TRANSFERENCIA', campos: { event_date: data, pasto_origem_id: de, pasto_destino_id: para }, animais: s.entrada.animais.map((a) => ({ animal_id: a.animal_id })) });
  s.lista = () => s.ok('alerta.listar', {});
  return s;
}
const doTipo = (lista, cod) => lista.find((a) => a.codigo === cod) || null;

test('(a) a volumetria perto do limiar aparece em alerta.listar com o texto da verificação; a ciência vale até a situação mudar', () => {
  const s = comRebanho();
  // Base pequena: a verificação não acusa nada e a lista não traz a volumetria (nem como não avaliada).
  s.integridade();
  const nada = s.lista();
  assert.equal(doTipo(nada.alertas, 'VOLUMETRIA'), null);
  assert.equal(doTipo(nada.nao_avaliados, 'VOLUMETRIA'), null);
  // O tipo está no catálogo do AlertService (não cai no "Aviso do sistema" padrão).
  const t = js(s.G.AlertService.tipo('VOLUMETRIA'));
  assert.equal(t.conhecido, true);
  assert.deepEqual([t.grupo, t.gravidade, t.acao.rota], ['SISTEMA', 'MEDIA', 'config/sistema']);
  assert.ok(s.G.AlertService.ORDEM.indexOf('VOLUMETRIA') >= 0);

  // Limiar de 1.000 linhas: a transferência leva EVENTO_ANIMAIS a 840 (PERTO).
  s.ok('config.salvar', { valores: { arquivamento_limiar_linhas: '1000' } });
  s.transferir(PASTOS.A, PASTOS.B, '2026-06-01');
  const rel = s.integridade();
  const achados = rel.achados.filter((a) => a.checagem === 'VOLUMETRIA');
  assert.equal(achados.length, 1);
  const l = s.lista();
  const v = doTipo(l.alertas, 'VOLUMETRIA');
  assert.ok(v, 'a volumetria está na lista: ' + l.alertas.map((a) => a.codigo).join(','));
  // Fonte única: o mesmo texto da checagem VOLUMETRIA da verificação (a mesma função monta os dois).
  assert.equal(v.mensagem, achados[0].mensagem);
  assert.deepEqual([v.tipo, v.gravidade, v.grupo, v.contagem, v.acao.rota, v.ciente, v.pode_ciencia], ['VOLUMETRIA', 'MEDIA', 'SISTEMA', 1, 'config/sistema', false, true]);
  assert.equal(v.data_referencia, '2026-11-13', 'o dia da verificação que mediu');
  assert.equal(doTipo(l.nao_avaliados, 'VOLUMETRIA'), null);
  // O "já vi" vale enquanto a situação é a mesma (mais linhas na mesma situação não o desfazem).
  const c = s.ok('alerta.ciencia', { codigo: 'VOLUMETRIA' });
  assert.equal(doTipo(c.alertas, 'VOLUMETRIA').ciente, true);

  // Outra transferência: 1.260 linhas (ACIMA). A situação mudou: o alerta volta como pendente, com o texto novo da verificação.
  s.transferir(PASTOS.B, PASTOS.A, '2026-07-01');
  const rel2 = s.integridade();
  const a2 = rel2.achados.filter((a) => a.checagem === 'VOLUMETRIA');
  const v2 = doTipo(s.lista().alertas, 'VOLUMETRIA');
  assert.equal(v2.mensagem, a2.map((a) => a.mensagem).join(' '));
  assert.match(v2.mensagem, /já passou do limiar de arquivamento/);
  assert.equal(v2.ciente, false, 'a situação mudou de PERTO para ACIMA');
});

test('(a) a verificação sem a volumetria (resumo antigo) deixa a volumetria não avaliada, com o motivo; sem verificação nenhuma, vale o aviso da integridade', () => {
  const s = comRebanho();
  const chave = 'INTEGRIDADE:' + s.banco();
  // Sem verificação nenhuma: o não avaliado da integridade já diz o que fazer; a volumetria não repete.
  s.gas.props.script.deleteProperty(chave);
  const sem = s.lista();
  assert.ok(doTipo(sem.nao_avaliados, 'INTEGRIDADE_COM_ERRO'));
  assert.equal(doTipo(sem.nao_avaliados, 'VOLUMETRIA'), null);
  assert.equal(doTipo(sem.alertas, 'VOLUMETRIA'), null);
  // O resumo de antes da Fase 5 (sem a volumetria) e o de antes desta seção (sem o limiar e as células): não avaliada, nunca "OK".
  const antigos = [
    { gerado_em: '2026-11-12T08:00:00.000Z', ok: true, erros: 0, alertas: 0 },
    { gerado_em: '2026-11-12T08:00:00.000Z', ok: true, erros: 0, alertas: 0, volumetria: { celulas_pct: 1.2, perto: [] } },
  ];
  antigos.forEach((resumo, i) => {
    s.gas.props.script.setProperty(chave, JSON.stringify(resumo));
    const l = s.lista();
    const n = doTipo(l.nao_avaliados, 'VOLUMETRIA');
    assert.ok(n, 'resumo ' + i + ': ' + JSON.stringify(l.nao_avaliados.map((x) => x.codigo)));
    assert.equal(n.motivo, 'DADOS_INSUFICIENTES');
    assert.equal(n.acao.rota, 'config/sistema');
    assert.equal(doTipo(l.alertas, 'VOLUMETRIA'), null);
  });
  // A verificação de agora volta a medir.
  s.integridade();
  assert.equal(doTipo(s.lista().nao_avaliados, 'VOLUMETRIA'), null);
});

test('(a) AuditService.avisosVolumetria é a conta da checagem: o mesmo texto para a aba e para as células', () => {
  const s = S.sistema({ semCadastro: true });
  const vol = js(s.G.AuditService.volumetria({ linhas: { EVENTOS: 900, PESAGENS: 10 }, limiar: 1000, marco_zero: '2025-01-01', hoje: '2026-01-01', grade: { X: { linhas: 450000, colunas: 20 } } }));
  const av = js(s.G.AuditService.avisosVolumetria(vol));
  assert.deepEqual(av.map((a) => [a.tabela || null, a.campo]), [['EVENTOS', 'linhas'], [null, 'celulas']]);
  assert.match(av[0].mensagem, /^A aba EVENTOS tem 900 linhas e está com 90,0% do limiar de arquivamento \(1\.000 linhas\)\. No ritmo de 900 linhas por ano/);
  assert.match(av[1].mensagem, /^A planilha tem 9\.000\.000 células, 90,0% do limite de 10\.000\.000/);
});

// ------------------------------------------------------------------ (m) a limpeza dos pedidos de restauração ----

function restauradoPelaTela() {
  const s = S.sistema();
  const { gas, G } = s;
  s.api = (p) => js(gas.exec(() => G.api(p)));
  s.evento('registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2026-04-01', description: 'Doação' }, animais: [S.bicho({ brinco: '1' })] }, 'e1');
  const bk = s.api({ rota: 'sistema.backup', dados: {} });
  assert.equal(bk.ok, true, JSON.stringify(bk.error));
  s.bk = bk.data.backup.id;
  s.original = s.banco();
  s.pedido = { rota: 'sistema.restaurarBackup', dados: { backup_id: s.bk, justificativa: 'teste da limpeza', pedido_id: 'rst-limpeza-1' } };
  const r = s.api(s.pedido);
  assert.equal(r.ok, true, JSON.stringify(r.error));
  s.restaurado = r.data.banco;
  s.pedidos = () => Object.keys(s.props()).filter((k) => k.indexOf('RESTAURACAO_PEDIDO:') === 0).sort();
  s.diaria = () => s.exec((ctx) => G.Maintenance.manutencaoDiaria(ctx));
  return s;
}
const DIA = 24 * 3600000;

test('(m) a rotina diária apaga o pedido de restauração concluído há mais de 7 dias; a auditoria da restauração fica', () => {
  const s = restauradoPelaTela();
  assert.deepEqual(s.pedidos(), ['RESTAURACAO_PEDIDO:rst-limpeza-1']);
  const reg = JSON.parse(s.props()['RESTAURACAO_PEDIDO:rst-limpeza-1']);
  assert.ok(reg.concluida_em, 'o registro marca a conclusão (a auditoria gravada): ' + JSON.stringify(reg));
  // Dentro do prazo: fica (a nova tentativa da mesma janela ainda acha o registro e não copia de novo).
  s.gas.clock.now += 6 * DIA;
  const rel = s.diaria();
  assert.deepEqual(rel.restauracoes, { removidos: 0, sem_conclusao: 0 });
  assert.deepEqual(s.pedidos(), ['RESTAURACAO_PEDIDO:rst-limpeza-1']);
  const repetida = s.api(s.pedido);
  assert.equal(repetida.ok, true, JSON.stringify(repetida.error));
  assert.equal(repetida.data.repetida, true);
  // Passados 7 dias da conclusão: sai.
  s.gas.clock.now += 2 * DIA;
  const rel2 = s.diaria();
  assert.deepEqual(rel2.restauracoes, { removidos: 1, sem_conclusao: 0 });
  assert.deepEqual(rel2.falhas, []);
  assert.deepEqual(s.pedidos(), []);
  // O rastro exigido continua onde a especificação o pede: a linha da AUDITORIA do banco restaurado, com o banco de antes.
  assert.equal(s.banco(), s.restaurado);
  const aud = s.tabela('AUDITORIA').filter((a) => /Banco restaurado/.test(a.valor_novo || ''));
  assert.equal(aud.length, 1);
  assert.ok(aud[0].valor_novo.indexOf(s.original) >= 0);
});

test('(m) o pedido sem a conclusão registrada (a auditoria pode não ter sido gravada) e o registro ilegível nunca são apagados', () => {
  const s = restauradoPelaTela();
  const velho = '2026-01-01T00:00:00.000Z';
  // A restauração interrompida antes da auditoria (a QUOTA sem nova tentativa) e o registro de antes desta seção: sem concluida_em.
  s.gas.props.script.setProperty('RESTAURACAO_PEDIDO:rst-interrompido', JSON.stringify({ backup: s.bk, banco_anterior: 'B-antes', banco: 'B-depois', em: velho }));
  s.gas.props.script.setProperty('RESTAURACAO_PEDIDO:rst-ilegivel', '{nao e json');
  s.gas.clock.now += 30 * DIA;
  const rel = s.diaria();
  assert.deepEqual(rel.restauracoes, { removidos: 1, sem_conclusao: 2 });
  assert.deepEqual(s.pedidos(), ['RESTAURACAO_PEDIDO:rst-ilegivel', 'RESTAURACAO_PEDIDO:rst-interrompido']);
});
