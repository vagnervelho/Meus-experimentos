#!/usr/bin/env node
'use strict';
/**
 * Projeto do Apps Script do VISITANTE (somente leitura; docs/CONTRATOS.md, seção 88; guia em docs/implantacao/GUIA_VISITANTE.md).
 *
 * Um manifesto só por projeto do Apps Script: a publicação do visitante é OUTRO projeto, com o mesmo código de src/ e um manifesto
 * variante gerado aqui a partir de src/appsscript.json (que não muda):
 *  - webapp.executeAs = USER_ACCESSING (roda com as permissões de quem abre: a planilha compartilhada como Leitor trava a escrita);
 *  - webapp.access = ANYONE (qualquer conta Google, com login; quem entra é filtrado pelo código: MODO e VISITANTES);
 *  - executionApi.access = MYSELF;
 *  - escopos: só spreadsheets.readonly e userinfo.email; serviço avançado: só o Sheets v4 (sem Drive).
 *
 * Uso: npm run gas:push:visitante -- <ID do script do visitante ou URL do editor> [--pasta <dir>] [--yes] [--no-deploy] [--publicar]
 * Monta uma pasta de implantação FORA do repositório git (padrão: erp-pecuario-visitante, ao lado da raiz do repositório), com
 * src/*.js, src/*.html, o manifesto variante e um .clasp.json próprio, e roda o clasp nela (mesma versão fixa do gas:push).
 * Recusa o ID do script do projeto principal (o do .clasp.json da raiz), uma pasta dentro do repositório e uma pasta que já existe e
 * não foi montada por ele; pergunta antes de escrever. A primeira publicação (sem implantação do visitante) só com --publicar,
 * depois de o dono pôr as propriedades (GUIA_VISITANTE, passos 2 e 3). NÃO põe propriedades:
 * MODO, VISITANTES e DEMO_SPREADSHEET_ID o dono digita no editor (Configurações do projeto → Propriedades do script).
 */
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');
const { spawnSync } = require('node:child_process');
const push = require('./push-gas');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const CLASP = '@google/clasp@3.4.1';
const ESCOPO = 'https://www.googleapis.com/auth/';
/** Os escopos do visitante, exatamente estes dois (88.4). */
const ESCOPOS_VISITANTE = ['spreadsheets.readonly', 'userinfo.email'];
const DEPLOY_DESC = 'ERP Pecuário — visitante';

function clonar(v) { return JSON.parse(JSON.stringify(v)); }

/**
 * O manifesto do visitante a partir do principal (função pura). O principal precisa passar no checkManifest do gas:push (senão,
 * lança): a variante herda dele o fuso, o runtime, o log de exceções e a lista de hosts.
 */
function manifestoVisitante(principal) {
  const problemas = push.checkManifest(principal);
  if (problemas.length) throw new Error('src/appsscript.json não é o manifesto do projeto (' + problemas.join('; ') + ').');
  const m = clonar(principal);
  m.oauthScopes = ESCOPOS_VISITANTE.map((s) => ESCOPO + s);
  const servicos = (m.dependencies && m.dependencies.enabledAdvancedServices) || [];
  m.dependencies = Object.assign({}, m.dependencies, { enabledAdvancedServices: servicos.filter((s) => s && s.serviceId === 'sheets') });
  m.webapp = { executeAs: 'USER_ACCESSING', access: 'ANYONE' };
  m.executionApi = { access: 'MYSELF' };
  return m;
}

/** O que falta no manifesto para ser o do visitante (vazio = ok). */
function checkManifestVisitante(m) {
  const problems = [];
  const scopes = ((m && m.oauthScopes) || []).map(String);
  const esperados = ESCOPOS_VISITANTE.map((s) => ESCOPO + s);
  for (const s of esperados) if (scopes.indexOf(s) < 0) problems.push('sem o escopo ' + s.slice(ESCOPO.length));
  for (const s of scopes) if (esperados.indexOf(s) < 0) problems.push('com escopo fora do visitante: ' + (s.indexOf(ESCOPO) === 0 ? s.slice(ESCOPO.length) : s));
  const services = (m && m.dependencies && m.dependencies.enabledAdvancedServices) || [];
  const sheets = services.filter((x) => x && x.serviceId === 'sheets');
  if (sheets.length !== 1 || sheets[0].version !== 'v4') problems.push('sem o serviço avançado sheets v4');
  if (services.some((x) => !x || x.serviceId !== 'sheets')) problems.push('com serviço avançado além do sheets (o visitante não usa o Drive)');
  if (!m || !m.webapp || m.webapp.executeAs !== 'USER_ACCESSING') problems.push('Web App não executa como o usuário que acessa');
  if (!m || !m.webapp || m.webapp.access !== 'ANYONE') problems.push('Web App não aberto a qualquer conta Google (ANYONE)');
  if (m && m.webapp && Object.keys(m.webapp).sort().join(',') !== 'access,executeAs') problems.push('Web App com opção além de executeAs e access');
  if (!m || !m.executionApi || m.executionApi.access !== 'MYSELF') problems.push('API executável não restrita a "Somente eu"');
  if (!m || m.runtimeVersion !== 'V8') problems.push('runtime diferente de V8');
  if (!m || !m.timeZone) problems.push('sem fuso horário');
  return problems;
}

/** A raiz do repositório git que contém o projeto (ou a raiz do projeto, sem git). */
function raizDoGit() {
  const r = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: ROOT, encoding: 'utf8' });
  return r.status === 0 && String(r.stdout).trim() ? path.resolve(String(r.stdout).trim()) : ROOT;
}
function dentro(pasta, raiz) {
  const rel = path.relative(raiz, pasta);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}
/** A pasta padrão: erp-pecuario-visitante, ao lado da raiz do repositório (fora do git). */
function pastaPadrao() {
  return path.join(path.dirname(raizDoGit()), 'erp-pecuario-visitante');
}
/** O ID do script do projeto principal (o .clasp.json da raiz, fora do git), ou null. */
function idPrincipal() {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, '.clasp.json'), 'utf8')).scriptId || null; } catch (e) { return null; }
}

const CLASPIGNORE = '**/**\n!appsscript.json\n!*.js\n!*.html\n';

/**
 * A pasta existente foi montada por este script para este mesmo projeto? (o .clasp.json exatamente {scriptId, rootDir: '.'} com o
 * mesmo ID e o .claspignore igual ao que o script grava). Pasta inexistente ou vazia também serve.
 */
function pastaNossa(pasta, scriptId) {
  if (!fs.existsSync(pasta)) return true;
  if (!fs.statSync(pasta).isDirectory()) return false;
  if (fs.readdirSync(pasta).length === 0) return true;
  try {
    const c = JSON.parse(fs.readFileSync(path.join(pasta, '.clasp.json'), 'utf8'));
    if (Object.keys(c).sort().join(',') !== 'rootDir,scriptId' || c.rootDir !== '.' || c.scriptId !== scriptId) return false;
    return fs.readFileSync(path.join(pasta, '.claspignore'), 'utf8') === CLASPIGNORE;
  } catch (e) {
    return false;
  }
}

/**
 * Valida o envio do visitante SEM escrever nada (CONTRATOS 88.13, achado 2). o: {pasta, scriptId, idPrincipal (padrão: o do
 * .clasp.json da raiz), raiz (padrão: a raiz do git), src (padrão: src/)}. Recusa (lança) o ID inválido, o ID do principal, a pasta
 * dentro do repositório e a pasta que já existe e não foi montada por este script para este projeto (ela teria arquivos apagados e o
 * .clasp.json trocado). Devolve {pasta, scriptId, manifesto, arquivos, src}.
 */
function planejarPasta(o) {
  const scriptId = push.parseScriptId(o.scriptId);
  if (!scriptId) throw new Error('ID do script inválido: ' + o.scriptId + '. No editor do projeto do visitante: Configurações do projeto → IDs → ID do script.');
  const principal = o.idPrincipal === undefined ? idPrincipal() : o.idPrincipal;
  if (principal && principal === scriptId) throw new Error('Esse é o ID do projeto PRINCIPAL (o do .clasp.json da raiz). O visitante é outro projeto do Apps Script: crie-o em script.google.com e use o ID dele.');
  const pasta = path.resolve(o.pasta || pastaPadrao());
  const raiz = path.resolve(o.raiz || raizDoGit());
  if (dentro(pasta, raiz) || dentro(pasta, ROOT)) throw new Error('A pasta do visitante precisa ficar FORA do repositório (' + raiz + '): ' + pasta);
  if (!pastaNossa(pasta, scriptId)) {
    throw new Error('A pasta ' + pasta + ' já existe e não foi montada pelo gas:push:visitante para este projeto (o envio apagaria os .js/.html dela e trocaria o .clasp.json). Use --pasta com uma pasta nova ou vazia.');
  }
  const src = o.src || SRC;
  const manifesto = manifestoVisitante(JSON.parse(fs.readFileSync(path.join(src, 'appsscript.json'), 'utf8')));
  const problemas = checkManifestVisitante(manifesto);
  if (problemas.length) throw new Error('manifesto do visitante inválido: ' + problemas.join('; '));
  const arquivos = fs.readdirSync(src).filter((f) => /\.(js|html)$/.test(f)).sort();
  return { pasta, scriptId, manifesto, arquivos, src };
}

/**
 * Monta a pasta de implantação do visitante: planejarPasta (as mesmas recusas) e depois a escrita. Apaga da pasta (montada por este
 * script) os .js/.html/.gs que não vêm de src/ (um arquivo velho iria junto no clasp push). Devolve {pasta, arquivos, manifesto,
 * scriptId}.
 */
function montarPasta(o) {
  const p = planejarPasta(o);
  const { pasta, arquivos, manifesto, scriptId, src } = p;
  fs.mkdirSync(pasta, { recursive: true });
  for (const f of fs.readdirSync(pasta)) {
    if (/\.(js|html|gs)$/.test(f) && arquivos.indexOf(f) < 0) fs.rmSync(path.join(pasta, f));
  }
  for (const f of arquivos) fs.copyFileSync(path.join(src, f), path.join(pasta, f));
  fs.writeFileSync(path.join(pasta, 'appsscript.json'), JSON.stringify(manifesto, null, 2) + '\n');
  fs.writeFileSync(path.join(pasta, '.clasp.json'), JSON.stringify({ scriptId: scriptId, rootDir: '.' }, null, 2) + '\n');
  // O mesmo filtro do .claspignore da raiz: só o manifesto e os .js/.html vão ao Apps Script.
  fs.writeFileSync(path.join(pasta, '.claspignore'), CLASPIGNORE);
  return { pasta, arquivos: arquivos.concat(['appsscript.json']), manifesto, scriptId };
}

/** Implantação a atualizar no projeto do visitante: a mais recente "ERP Pecuário — visitante…"; senão, a regra do gas:push. */
function pickDeploymentVisitante(list) {
  const versioned = (Array.isArray(list) ? list : []).filter((d) => d && d.deploymentId && d.versionNumber);
  const ours = versioned.filter((d) => String(d.description || '').indexOf(DEPLOY_DESC) === 0);
  if (!ours.length) return push.pickDeployment(list);
  ours.sort((a, b) => Number(b.versionNumber) - Number(a.versionNumber));
  return ours[0].deploymentId;
}

function clasp(pasta, args, capture) {
  const r = spawnSync('npx', push.shellArgs(['--yes', CLASP].concat(args), process.platform), {
    cwd: pasta, stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit', encoding: 'utf8', shell: process.platform === 'win32',
  });
  if (r.error) throw new Error('Não consegui executar o npx (' + r.error.message + '). O Node está instalado?');
  return r;
}
function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => rl.question(question, (a) => { rl.close(); resolve(a); }));
}

/**
 * O envio (CONTRATOS 88.13, achado 2), com as portas injetáveis para o teste. d: {argv, isTTY, ask, clasp(pasta, args, captura),
 * log, idPrincipal?, raiz?, sha?}. Ordem: valida (nada escrito) → mostra a conta → pergunta → só então monta a pasta → push →
 * publica. Sem implantação do visitante ainda (a primeira vez), só publica com --publicar: o dono põe as propriedades (MODO,
 * VISITANTES, DEMO_SPREADSHEET_ID, OWNER_EMAIL) antes de existir um link aberto a qualquer conta Google. Devolve {codigo, mensagem}.
 */
async function executar(d) {
  const args = d.argv;
  const log = d.log || (() => {});
  const fim = (codigo, mensagem) => ({ codigo, mensagem });
  const i = args.indexOf('--pasta');
  const pastaArg = i >= 0 ? args[i + 1] : undefined;
  const arg = args.find((a, k) => !a.startsWith('-') && args[k - 1] !== '--pasta');
  if (!arg) return fim(1, 'Informe o ID do script do projeto do VISITANTE: npm run gas:push:visitante -- <ID do script>');
  const opcoes = { scriptId: arg, pasta: pastaArg };
  if (d.idPrincipal !== undefined) opcoes.idPrincipal = d.idPrincipal;
  if (d.raiz !== undefined) opcoes.raiz = d.raiz;
  let plano;
  try { plano = planejarPasta(opcoes); } catch (e) { return fim(1, e.message); }
  const who = (() => { const r = d.clasp(ROOT, ['show-authorized-user', '--json'], true); try { return JSON.parse(r.stdout); } catch (e) { return { loggedIn: false }; } })();
  if (!who.loggedIn) return fim(1, 'O clasp não está logado. Rode antes npm run gas:push (faz o login) ou npx ' + CLASP + ' login.');
  log('\nConta:   ' + (who.email || '(desconhecida)'));
  log('Projeto do visitante: https://script.google.com/d/' + plano.scriptId + '/edit');
  log('Pasta de implantação: ' + plano.pasta + ' (' + (plano.arquivos.length + 1) + ' arquivos; manifesto: USER_ACCESSING, ANYONE, só leitura)');
  const publish = args.indexOf('--no-deploy') < 0;
  if (d.isTTY && args.indexOf('--yes') < 0) {
    const answer = await d.ask('Montar a pasta, enviar o código para o projeto do VISITANTE (substituindo todos os arquivos dele)' + (publish ? ' e publicar, se já houver implantação ou com --publicar (qualquer conta Google; o código só deixa entrar quem está em VISITANTES)' : '') + '? [s/N] ');
    if (!/^s(im)?$/i.test(String(answer).trim())) return fim(0, 'Nada foi enviado.');
  }
  let m;
  try { m = montarPasta(opcoes); } catch (e) { return fim(1, e.message); }
  if (d.clasp(m.pasta, ['push', '--force']).status !== 0) return fim(1, 'O envio falhou. Confira a conta do clasp e o ID do script do visitante.');
  if (!publish) return fim(0, 'Código enviado (sem publicar).');
  const listed = d.clasp(m.pasta, ['list-deployments', '--json'], true);
  let list = null;
  try { list = JSON.parse(listed.stdout); } catch (e) { list = null; }
  if (listed.status !== 0 || !Array.isArray(list)) return fim(1, 'O código foi enviado, mas não consegui listar as implantações. Publique pelo editor (Implantar → Gerenciar implantações).');
  const existing = pickDeploymentVisitante(list);
  if (!existing && args.indexOf('--publicar') < 0) {
    return fim(0, 'Código enviado sem publicar: este projeto ainda não tem a implantação do visitante. Ponha as propriedades do script (GUIA_VISITANTE, passo 3: MODO, VISITANTES, DEMO_SPREADSHEET_ID e OWNER_EMAIL) e rode de novo com --publicar.');
  }
  const sha = d.sha === undefined ? (() => { const r = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }); return r.status === 0 ? String(r.stdout).trim() : ''; })() : d.sha;
  const desc = DEPLOY_DESC + (sha ? ' ' + sha : '') + ' ' + new Date().toISOString().slice(0, 10);
  const r = d.clasp(m.pasta, ['create-deployment', '--json', '--description', desc].concat(existing ? ['--deploymentId', existing] : []), true);
  let out = null;
  try { out = JSON.parse(r.stdout); } catch (e) { out = null; }
  if (r.status !== 0 || !out || !out.deploymentId) return fim(1, 'O código foi enviado, mas a publicação falhou. Publique pelo editor (Implantar → Gerenciar implantações).');
  log('\nPublicado (versão ' + (out.versionNumber || '?') + '). Link do visitante: ' + push.webAppUrl(out.deploymentId));
  return fim(0, 'Confira as propriedades do script (MODO, VISITANTES, DEMO_SPREADSHEET_ID, OWNER_EMAIL) e siga o GUIA_VISITANTE antes de mandar o link.');
}

async function main() {
  const major = Number(process.versions.node.split('.')[0]);
  if (major < 22) { console.error('\nO clasp 3 precisa do Node 22 ou mais novo (este é o ' + process.version + ').'); process.exit(1); }
  let r;
  try {
    r = await executar({ argv: process.argv.slice(2), isTTY: process.stdin.isTTY, ask, clasp, log: (m) => console.log(m) });
  } catch (e) {
    r = { codigo: 1, mensagem: e.message };
  }
  if (r.codigo === 0) console.log('\n' + r.mensagem);
  else console.error('\n' + r.mensagem);
  process.exit(r.codigo);
}

if (require.main === module) main();

module.exports = { manifestoVisitante, checkManifestVisitante, planejarPasta, montarPasta, executar, pastaPadrao, pickDeploymentVisitante, ESCOPOS_VISITANTE, DEPLOY_DESC };
