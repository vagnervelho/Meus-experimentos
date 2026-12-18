'use strict';
/**
 * Pendências pós-entrega da Fase 5 (CONTRATOS, seção 87), grupo da revisão da leva de 16/12/2026. Cada teste foi escrito antes do
 * conserto e conferido falhando pela causa:
 *  - (o) a nova tentativa da restauração (86.2) achava o registro do pedido e respondia "restaurado" sem conferir se o banco em uso
 *    tinha sido trocado: a troca que falhou entre as duas gravações ficava para sempre por fazer, e a auditoria ia para a cópia que
 *    ninguém usa; a janela velha reenviada depois de outra restauração também respondia "restaurado";
 *  - (q) sem o limiar de arquivamento e com as células perto do limite, o alerta de volumetria não dizia que as abas não foram
 *    comparadas (o não avaliado do limiar só saía com as células OK; R-14);
 *  - (r) a cópia que adotou a raiz sem marca do principal (o resíduo de 87.h) restaurava o backup sem marca do principal, que está na
 *    pasta Backups que ela tomou: restaurar passa a seguir a mesma regra da lista (87.i).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');

const { js } = S;
const codigos = (e) => ((e && e.details) || []).map((d) => d.codigo);

// ------------------------------------------------------------------ (o) a nova tentativa confere a troca do banco ----

function comBackup() {
  const s = S.sistema();
  const { gas, G } = s;
  s.api = (p) => js(gas.exec(() => G.api(p)));
  s.evento('registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2026-04-01', description: 'Doação' }, animais: [S.bicho({ brinco: '1' })] }, 'e1');
  const bk = s.api({ rota: 'sistema.backup', dados: {} });
  assert.equal(bk.ok, true, JSON.stringify(bk.error));
  s.bk = bk.data.backup.id;
  s.original = s.banco();
  s.pedido = (id) => ({ rota: 'sistema.restaurarBackup', dados: { backup_id: s.bk, justificativa: 'teste da troca', pedido_id: id } });
  s.copias = () => gas.drive.fotografar().arquivos.filter((x) => x[1].appProperties && x[1].appProperties.erp_restaurado_de === s.bk && !x[1].trashed).length;
  s.auditoriaDaRestauracao = (banco) => s.tabela('AUDITORIA', banco).filter((a) => /Banco restaurado/.test(a.valor_novo || ''));
  return s;
}

test('(o) a troca do banco que falhou depois do registro do pedido é refeita na nova tentativa: o banco em uso passa a ser a cópia, com a auditoria nele', () => {
  const s = comBackup();
  let falhou = false;
  s.gas.ganchos.em('props.gravar', (info) => {
    if (!falhou && info.chave === 'SPREADSHEET_ID') { falhou = true; throw new Error('Service invoked too many times: properties'); }
  }, { vezes: 100000 });
  const r1 = s.api(s.pedido('rst-troca-1'));
  assert.equal(r1.ok, false, 'a primeira tentativa falha na troca');
  assert.equal(s.banco(), s.original, 'a troca não foi gravada');
  const reg = JSON.parse(s.props()['RESTAURACAO_PEDIDO:rst-troca-1']);
  assert.equal(reg.banco_anterior, s.original);
  const copia = reg.banco;

  const r2 = s.api(s.pedido('rst-troca-1'));
  assert.equal(r2.ok, true, JSON.stringify(r2.error));
  assert.equal(r2.data.banco, copia);
  assert.equal(r2.data.banco_anterior, s.original);
  assert.equal(s.banco(), copia, 'a nova tentativa disse que restaurou, mas o banco em uso continuou o original');
  assert.equal(s.copias(), 1, 'o backup não foi copiado de novo');
  assert.equal(s.auditoriaDaRestauracao(copia).length, 1, 'a auditoria da restauração está no banco em uso');
  // A versão de dados do banco novo fica acima da última servida pelo anterior (o aparelho recarrega).
  assert.ok(Number(s.props()['DATA_VERSION:' + copia]) > Number(s.props()['DATA_VERSION:' + s.original]));
  assert.ok(JSON.parse(s.props()['RESTAURACAO_PEDIDO:rst-troca-1']).concluida_em, 'concluída só depois da troca e da auditoria');

  // Uma terceira tentativa da mesma janela não muda nada.
  const r3 = s.api(s.pedido('rst-troca-1'));
  assert.equal(r3.ok, true, JSON.stringify(r3.error));
  assert.deepEqual([r3.data.repetida, r3.data.banco, s.banco(), s.copias()], [true, copia, copia, 1]);
  assert.equal(s.auditoriaDaRestauracao(copia).length, 1);
});

test('(o) a janela velha reenviada depois de outra restauração é recusada (PEDIDO_REPETIDO) e o banco em uso não muda', () => {
  const s = comBackup();
  const a = s.api(s.pedido('rst-velha-a'));
  assert.equal(a.ok, true, JSON.stringify(a.error));
  const b = s.api(s.pedido('rst-velha-b'));
  assert.equal(b.ok, true, JSON.stringify(b.error));
  assert.equal(s.banco(), b.data.banco);
  const velha = s.api(s.pedido('rst-velha-a'));
  assert.equal(velha.ok, false, 'a janela velha respondeu "restaurado" com um banco que já não é o em uso');
  assert.deepEqual([velha.error.code, codigos(velha.error)], ['VALIDATION', ['PEDIDO_REPETIDO']]);
  assert.equal(s.banco(), b.data.banco, 'o banco em uso continua o da última restauração');
  assert.equal(s.copias(), 2);
});

test('(o) a nova tentativa depois da troca feita (a QUOTA de 86.2) segue terminando a restauração sem outra cópia', () => {
  const s = comBackup();
  const r1 = s.api(s.pedido('rst-ok-1'));
  assert.equal(r1.ok, true, JSON.stringify(r1.error));
  const r2 = s.api(s.pedido('rst-ok-1'));
  assert.equal(r2.ok, true, JSON.stringify(r2.error));
  assert.deepEqual([r2.data.repetida, r2.data.banco, r2.data.banco_anterior, s.banco(), s.copias()], [true, r1.data.banco, s.original, r1.data.banco, 1]);
});

// ------------------------------------------------------------------ (q) a volumetria sem limiar com as células perto ----

test('(q) sem o limiar informado e com as células perto do limite, o alerta de volumetria diz que as abas não foram comparadas', () => {
  const s = S.sistema();
  const lista = () => js(s.gas.exec(() => s.G.api({ rota: 'alerta.listar', dados: {}, idempotencyKey: 'q-' + Math.random(), avisosAceitos: [] }))).data;
  const chave = 'INTEGRIDADE:' + s.banco();
  const resumo = (situacao) => JSON.stringify({ gerado_em: '2026-11-12T08:00:00.000Z', ok: true, erros: 0, alertas: 0,
    volumetria: { limiar: null, celulas: { total: 8500000, limite: 10000000, pct: 85, situacao: situacao }, perto: [] } });
  const LIMIAR = /O limiar de arquivamento não está informado/;
  // Células OK (como antes): o não avaliado do limiar.
  s.gas.props.script.setProperty(chave, resumo('OK'));
  const ok = lista();
  assert.ok(ok.nao_avaliados.some((a) => a.codigo === 'VOLUMETRIA' && LIMIAR.test(a.mensagem)));
  assert.ok(!ok.alertas.some((a) => a.codigo === 'VOLUMETRIA'));
  // Células perto: o alerta das células, e ele diz que as abas não foram comparadas.
  s.gas.props.script.setProperty(chave, resumo('PERTO'));
  const perto = lista();
  const v = perto.alertas.find((a) => a.codigo === 'VOLUMETRIA');
  assert.ok(v, 'o alerta das células');
  assert.match(v.mensagem, /^A planilha tem 8\.500\.000 células/);
  assert.match(v.mensagem, LIMIAR, 'as abas sem comparação sumiram em silêncio: ' + v.mensagem);
  assert.ok(!perto.nao_avaliados.some((a) => a.codigo === 'VOLUMETRIA'), 'o mesmo código numa lista só');
  // Com o limiar informado, o texto do alerta é só o da verificação (fonte única, 87.a).
  s.gas.props.script.setProperty(chave, JSON.stringify(Object.assign(JSON.parse(resumo('PERTO')), { volumetria: { limiar: 1000000, celulas: { total: 8500000, limite: 10000000, pct: 85, situacao: 'PERTO' }, perto: [] } })));
  const comLimiar = lista().alertas.find((a) => a.codigo === 'VOLUMETRIA');
  assert.doesNotMatch(comLimiar.mensagem, LIMIAR);
});

// ------------------------------------------------------------------ (r) a raiz sem marca adotada pela cópia ----

test('(r) a cópia que adotou a raiz sem marca do principal (resíduo de 87.h) não restaura o backup sem marca do principal; restaura o seu', () => {
  const A = 'SCRIPT_PRINCIPAL';
  const B = 'SCRIPT_COPIA';
  const gas = require('./harness').createGas({ order: 'alpha', scriptId: A });
  const s = S.sistema({ gas });
  const { G } = s;
  const pa = JSON.parse(s.props().DRIVE_FOLDERS);
  const bkA = s.exec((ctx) => G.Maintenance.backup(ctx, { motivo: 'SOB_DEMANDA' })).backup;
  // O estado de antes da versão nova: a raiz e o backup sem a marca do projeto.
  gas.drive.definirDatas(pa.raiz, { appProperties: { erp_tipo: 'PASTA' } });
  const apBk = Object.assign({}, gas.drive.arquivo(bkA.id).appProperties);
  delete apBk.erp_projeto;
  gas.drive.definirDatas(bkA.id, { appProperties: apBk });
  // A cópia roda a versão nova antes do principal e adota a raiz sem marca pelo nome (o resíduo documentado).
  gas.projetos.trocar(B);
  js(gas.exec(() => G.Maintenance.setup({ usuario: S.USUARIO })));
  const pb = JSON.parse(s.props().DRIVE_FOLDERS);
  assert.deepEqual([pb.raiz, pb.backups], [pa.raiz, pa.backups], 'premissa: a cópia adotou a raiz do principal');
  const bancoB = s.banco();
  const r = s.tentar((ctx) => G.Maintenance.restaurar(ctx, { dados: { backup_id: bkA.id, justificativa: 'ver os dados do principal' } }));
  assert.equal(r.ok, false, 'a cópia restaurou o backup de PRODUCAO do principal');
  assert.deepEqual([r.erro.code, codigos(r.erro)], ['VALIDATION', ['BACKUP_DE_OUTRO_SISTEMA']]);
  assert.equal(s.banco(), bancoB);
  // E a lista da cópia também não o traz (a mesma regra, 87.i).
  assert.ok(!s.exec((ctx) => G.Maintenance.listarBackups(ctx)).some((b) => b.id === bkA.id));
  // O backup da própria cópia, na pasta que ela adotou, continua sendo restaurado.
  const bkB = s.exec((ctx) => G.Maintenance.backup(ctx, { motivo: 'SOB_DEMANDA' })).backup;
  const okB = s.tentar((ctx) => G.Maintenance.restaurar(ctx, { dados: { backup_id: bkB.id, justificativa: 'ensaio' } }));
  assert.equal(okB.ok, true, JSON.stringify(okB.erro));
});

test('(r) o controle: na própria pasta Backups, o backup sem marca de um banco servido por este projeto é restaurado; o de um banco nunca servido não', () => {
  const s = S.sistema();
  const { gas, G } = s;
  s.evento('registrar', { tipo: 'OUTRA_ENTRADA', campos: { event_date: '2026-04-01', description: 'Doação' }, animais: [S.bicho({ brinco: '1' })] }, 'e1');
  const bancoA = s.banco();
  const desmarcar = (id) => {
    const ap = Object.assign({}, gas.drive.arquivo(id).appProperties);
    delete ap.erp_projeto;
    gas.drive.definirDatas(id, { appProperties: ap });
  };
  const bk = s.exec((ctx) => G.Maintenance.backup(ctx, { motivo: 'SOB_DEMANDA' })).backup;
  desmarcar(bk.id);
  // Um backup sem marca, na pasta Backups deste sistema, de um banco que este projeto nunca serviu (o da cópia, na pasta dividida).
  const f = gas.exec(() => G.FileService.porta());
  const alheio = gas.exec(() => f.copiar(bancoA, { nome: 'backup de outro banco', pasta: 'backups', appProperties: { erp_tipo: 'BACKUP', erp_banco: 'BANCO_DA_COPIA', erp_ambiente: 'PRODUCAO' } })).id;
  const r = s.tentar((ctx) => G.Maintenance.restaurar(ctx, { dados: { backup_id: alheio, justificativa: 'x' } }));
  assert.equal(r.ok, false, 'restaurou o backup sem marca de um banco que este projeto nunca serviu');
  assert.deepEqual([r.erro.code, codigos(r.erro)], ['VALIDATION', ['BACKUP_DE_OUTRO_SISTEMA']]);
  assert.equal(s.banco(), bancoA);
  // O próprio, sem marca: restaurado (o banco foi servido por este projeto); e depois da troca o mesmo backup segue restaurável.
  const ok = s.tentar((ctx) => G.Maintenance.restaurar(ctx, { dados: { backup_id: bk.id, justificativa: 'ensaio' } }));
  assert.equal(ok.ok, true, JSON.stringify(ok.erro));
  assert.notEqual(s.banco(), bancoA);
  const de_novo = s.tentar((ctx) => G.Maintenance.restaurar(ctx, { dados: { backup_id: bk.id, justificativa: 'ensaio 2' } }));
  assert.equal(de_novo.ok, true, JSON.stringify(de_novo.erro));
});
