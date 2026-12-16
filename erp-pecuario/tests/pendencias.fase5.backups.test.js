'use strict';
/**
 * Pendências pós-entrega da Fase 5 (CONTRATOS, seção 87), grupo "backups e pastas por projeto". Dois projetos do Apps Script na
 * mesma conta (o sistema principal e a cópia de demonstração; docs/implantacao/resultados/2026-12-09_copia-demonstracao-visitante.md)
 * dividem o Drive: com o escopo drive.file e o mesmo projeto do Cloud, um enxerga os arquivos do outro. Cada teste foi escrito antes
 * do conserto e conferido falhando pela causa:
 *  - (h) garantirPastas reencontrava a raiz do sistema só pelo NOME: a cópia, sem DRIVE_FOLDERS, adotava a raiz do principal;
 *  - (i) listarBackups sem `todos` listava, pelo ambiente, o backup de outro projeto que estivesse na pasta Backups;
 *  - (j) restaurar (e sistema.restaurarBackup, que recebe o backup_id do navegador) abria qualquer arquivo marcado como BACKUP, sem
 *    conferir se ele está na pasta Backups do próprio sistema.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./apoio-sistema');

const { js } = S;
const A = 'SCRIPT_PRINCIPAL';
const B = 'SCRIPT_COPIA';
const RAIZ = 'ERP Pecuário';
const codigos = (e) => ((e && e.details) || []).map((d) => d.codigo);
const pastas = (s) => JSON.parse(s.props().DRIVE_FOLDERS);
const pastasRaiz = (gas) => gas.drive.fotografar().arquivos.map((x) => x[1]).filter((f) => f.name === RAIZ && f.mimeType === gas.drive.MIME_PASTA && !f.trashed && f.parents.indexOf(gas.drive.RAIZ) >= 0);

/** O principal (projeto A) configurado, e a cópia (projeto B) configurada na mesma conta, sem nada guardado nas propriedades dela. */
function doisProjetos(o) {
  const op = o || {};
  const s = S.sistema({ gas: require('./harness').createGas({ order: 'alpha', scriptId: A }) });
  const { gas, G } = s;
  const pa = pastas(s);
  const bancoA = s.banco();
  const bkA = s.exec((ctx) => G.Maintenance.backup(ctx, { motivo: 'SOB_DEMANDA' })).backup;
  if (op.renomear) gas.drive.definirDatas(pa.raiz, { name: RAIZ + ' (renomeada)' }); // o que o dono fez à mão em 09/12
  gas.projetos.trocar(B);
  const relB = js(gas.exec(() => G.Maintenance.setup({ usuario: S.USUARIO })));
  const pb = pastas(s);
  const bancoB = s.banco();
  if (op.renomear) gas.drive.definirDatas(pa.raiz, { name: RAIZ });
  const bkB = s.exec((ctx) => G.Maintenance.backup(ctx, { motivo: 'SOB_DEMANDA' })).backup;
  return { s, gas, G, pa, pb, bancoA, bancoB, bkA, bkB, relB };
}

// ------------------------------------------------------------------ (h) a raiz pelo projeto, não pelo nome ----
test('(h) a cópia, sem nada guardado, não adota a raiz do principal: cria a sua (mesmo nome), marcada com o ID do próprio script', () => {
  const { s, gas, pa, pb, bancoB, relB } = doisProjetos();
  assert.notEqual(pb.raiz, pa.raiz, 'a raiz da cópia é outra pasta');
  assert.equal(relB.pastas.criadas.length, 5, 'as cinco pastas da cópia nasceram');
  ['backups', 'exportacoes', 'anexos', 'testes'].forEach((k) => assert.notEqual(pb[k], pa[k], k));
  assert.equal(pastasRaiz(gas).length, 2, 'duas pastas "ERP Pecuário" em Meu Drive');
  assert.equal(gas.drive.arquivo(pa.raiz).appProperties.erp_projeto, A);
  assert.equal(gas.drive.arquivo(pb.raiz).appProperties.erp_projeto, B);
  assert.deepEqual([...gas.drive.arquivo(bancoB).parents], [pb.raiz], 'a base da cópia nasce na raiz da cópia');
  // A cópia perde DRIVE_FOLDERS: reencontra a SUA raiz pela marca (a do principal é a mais antiga com o nome).
  s.gas.props.script._data.delete('DRIVE_FOLDERS');
  const p = js(gas.exec(() => s.G.FileService.porta().garantirPastas()));
  assert.deepEqual([p.raiz, p.backups, p.criadas], [pb.raiz, pb.backups, []]);
  // E o principal continua na dele.
  gas.projetos.trocar(A);
  const pA = js(gas.exec(() => s.G.FileService.porta().garantirPastas()));
  assert.deepEqual([pA.raiz, pA.backups, pA.criadas], [pa.raiz, pa.backups, []]);
});

test('(h) o principal com a versão nova marca a raiz antiga pelo ID guardado; a cópia configurada depois cria a sua', () => {
  const gas = require('./harness').createGas({ order: 'alpha', scriptId: A });
  const s = S.sistema({ gas });
  const pa = pastas(s);
  gas.drive.definirDatas(pa.raiz, { appProperties: { erp_tipo: 'PASTA' } }); // nasceu antes do conserto
  const p = js(gas.exec(() => s.G.FileService.porta().garantirPastas()));
  assert.equal(p.raiz, pa.raiz, 'pelo ID guardado');
  assert.equal(gas.drive.arquivo(pa.raiz).appProperties.erp_projeto, A, 'marcada na primeira vez');
  gas.projetos.trocar(B);
  const pb = js(gas.exec(() => s.G.FileService.porta().garantirPastas()));
  assert.notEqual(pb.raiz, pa.raiz);
  assert.equal(pb.criadas.length, 5);
});

test('(h) sem nada guardado e sem raiz marcada, a raiz é achada pelo nome (sem marca de outro projeto) e passa a ser marcada', () => {
  const gas = require('./harness').createGas({ order: 'alpha', scriptId: A });
  const G = gas.G;
  const p1 = js(gas.exec(() => G.FileService.porta().garantirPastas()));
  gas.drive.definirDatas(p1.raiz, { appProperties: { erp_tipo: 'PASTA' } });
  gas.props.script._data.delete('DRIVE_FOLDERS');
  const p2 = js(gas.exec(() => G.FileService.porta().garantirPastas()));
  assert.deepEqual([p2.raiz, p2.backups, p2.criadas], [p1.raiz, p1.backups, []]);
  assert.equal(gas.drive.arquivo(p1.raiz).appProperties.erp_projeto, A);
  // ID guardado que não vale mais (pasta na lixeira) e nenhuma raiz marcada: não volta ao nome; cria outra.
  gas.drive.definirDatas(p1.raiz, { appProperties: { erp_tipo: 'PASTA', erp_projeto: B } });
  gas.props.script._data.set('DRIVE_FOLDERS', JSON.stringify({ raiz: 'nao-existe' }));
  const p3 = js(gas.exec(() => G.FileService.porta().garantirPastas()));
  assert.notEqual(p3.raiz, p1.raiz, 'a raiz marcada por outro projeto nunca é adotada');
  assert.equal(p3.criadas.length, 5);
});

// ------------------------------------------------------------------ (i) a lista só do próprio sistema ----
test('(i) cada projeto lista só os próprios backups; na pasta Backups dividida (09/12), o backup da cópia não aparece no principal', () => {
  const { s, gas, G, bancoA, bkA, bkB } = doisProjetos({ renomear: true });
  const idsB = s.exec((ctx) => G.Maintenance.listarBackups(ctx)).map((b) => b.id);
  assert.ok(idsB.includes(bkB.id) && !idsB.includes(bkA.id), 'a cópia não vê o backup do principal: ' + idsB);
  gas.projetos.trocar(A);
  assert.equal(s.banco(), bancoA);
  // O que ficou da adoção de 09/12: o backup do setup da cópia caiu na pasta Backups do principal, com o mesmo ambiente.
  const f = gas.exec(() => G.FileService.porta());
  const daCopia = gas.exec(() => f.guardarArquivo({ nome: 'backup da cópia', mimeType: 'text/plain', texto: 'x', pasta: 'backups', appProperties: { erp_tipo: 'BACKUP', erp_banco: 'banco-da-copia', erp_ambiente: 'PRODUCAO', erp_data: '2026-12-09', erp_motivo: 'SETUP', erp_instante: '2026-12-09T19:19:00.000Z' } })).id;
  // Um backup antigo (sem a marca do projeto) de um banco anterior do principal, de antes de uma restauração: continua na lista.
  s.gas.props.script._data.set('DATA_VERSION:banco-antigo-do-principal', '7');
  const antigo = gas.exec(() => f.guardarArquivo({ nome: 'backup antigo', mimeType: 'text/plain', texto: 'x', pasta: 'backups', appProperties: { erp_tipo: 'BACKUP', erp_banco: 'banco-antigo-do-principal', erp_ambiente: 'PRODUCAO', erp_data: '2026-11-01', erp_motivo: 'DIARIO', erp_instante: '2026-11-01T07:00:00.000Z' } })).id;
  // Um backup que outro projeto marcou como seu e que está, por engano, na pasta do principal.
  const marcado = gas.exec(() => f.guardarArquivo({ nome: 'backup marcado da cópia', mimeType: 'text/plain', texto: 'x', pasta: 'backups', appProperties: { erp_tipo: 'BACKUP', erp_banco: bancoA, erp_ambiente: 'PRODUCAO', erp_projeto: B, erp_data: '2026-12-10', erp_motivo: 'DIARIO', erp_instante: '2026-12-10T07:00:00.000Z' } })).id;
  const idsA = s.exec((ctx) => G.Maintenance.listarBackups(ctx)).map((b) => b.id);
  assert.ok(idsA.includes(bkA.id), 'o do principal');
  assert.ok(idsA.includes(antigo), 'o do banco anterior do principal (DATA_VERSION guardada no próprio projeto)');
  assert.ok(!idsA.includes(daCopia), 'o da cópia (banco que o principal nunca serviu) fica fora');
  assert.ok(!idsA.includes(marcado), 'o marcado por outro projeto fica fora');
  assert.ok(!idsA.includes(bkB.id));
  // A retenção conta só a lista do sistema; `todos` segue sendo o que há na pasta Backups do próprio sistema.
  const todos = s.exec((ctx) => G.Maintenance.listarBackups(ctx, { todos: true })).map((b) => b.id);
  assert.ok(todos.includes(daCopia) && todos.includes(marcado) && !todos.includes(bkB.id), 'todos: a pasta Backups do principal inteira');
  assert.equal(gas.drive.arquivo(bkA.id).appProperties.erp_projeto, A, 'o backup novo leva o ID do script');
});

// ------------------------------------------------------------------ (j) restaurar só da pasta Backups do sistema ----
test('(j) a cópia não restaura o backup do principal pelo ID (nem pela rota da tela); o principal restaura o seu', () => {
  const { s, gas, G, bancoA, bancoB, bkA, bkB } = doisProjetos({ renomear: true });
  const r = s.tentar((ctx) => G.Maintenance.restaurar(ctx, { dados: { backup_id: bkA.id, justificativa: 'ver os dados do principal' } }));
  assert.equal(r.ok, false, 'a cópia restaurou o backup do principal');
  assert.deepEqual([r.erro.code, codigos(r.erro)], ['VALIDATION', ['BACKUP_DE_OUTRO_SISTEMA']]);
  const api = (p) => js(gas.exec(() => G.api(p)));
  const pelaTela = api({ rota: 'sistema.restaurarBackup', dados: { backup_id: bkA.id, justificativa: 'ver os dados do principal', pedido_id: 'rst-1' } });
  assert.equal(pelaTela.ok, false);
  assert.deepEqual([pelaTela.error.code, codigos(pelaTela.error)], ['VALIDATION', ['BACKUP_DE_OUTRO_SISTEMA']]);
  assert.equal(s.banco(), bancoB, 'o banco da cópia não mudou');
  assert.equal(gas.drive.fotografar().arquivos.filter((x) => x[1].appProperties && x[1].appProperties.erp_restaurado_de === bkA.id).length, 0, 'nada copiado');
  // Um arquivo marcado como BACKUP fora da pasta Backups do próprio sistema (na raiz) também é recusado.
  const f = gas.exec(() => G.FileService.porta());
  const solto = gas.exec(() => f.copiar(bancoB, { nome: 'backup solto', pasta: 'raiz', appProperties: { erp_tipo: 'BACKUP', erp_banco: bancoB, erp_ambiente: 'PRODUCAO', erp_projeto: B } })).id;
  assert.deepEqual(codigos(s.tentar((ctx) => G.Maintenance.restaurar(ctx, { dados: { backup_id: solto, justificativa: 'x' } })).erro), ['BACKUP_DE_OUTRO_SISTEMA']);
  // O próprio backup da cópia restaura normalmente.
  const ok = s.exec((ctx) => G.Maintenance.restaurar(ctx, { dados: { backup_id: bkB.id, justificativa: 'ensaio' } }));
  assert.equal(ok.backup.id, bkB.id);
  // E o principal restaura o dele.
  gas.projetos.trocar(A);
  assert.equal(s.banco(), bancoA);
  const okA = s.exec((ctx) => G.Maintenance.restaurar(ctx, { dados: { backup_id: bkA.id, justificativa: 'ensaio' } }));
  assert.equal(okA.banco_anterior, bancoA);
});
