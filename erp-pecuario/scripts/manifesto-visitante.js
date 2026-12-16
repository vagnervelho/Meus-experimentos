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
 * Uso: npm run gas:push:visitante -- <ID do script do visitante ou URL do editor> [--pasta <dir>] [--yes] [--no-deploy]
 * Monta uma pasta de implantação FORA do repositório git (padrão: erp-pecuario-visitante, ao lado da raiz do repositório), com
 * src/*.js, src/*.html, o manifesto variante e um .clasp.json próprio, e roda o clasp nela (mesma versão fixa do gas:push).
 * Recusa o ID do script do projeto principal (o do .clasp.json da raiz) e uma pasta dentro do repositório. NÃO põe propriedades:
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

/**
 * Monta a pasta de implantação do visitante. o: {pasta, scriptId, idPrincipal (padrão: o do .clasp.json da raiz), raiz (padrão: a
 * raiz do git), src (padrão: src/)}. Recusa (lança) a pasta dentro do repositório, o ID inválido e o ID do principal. Apaga da pasta
 * os .js/.html/.gs que não vêm de src/ (um arquivo velho iria junto no clasp push). Devolve {pasta, arquivos, manifesto}.
 */
function montarPasta(o) {
  const scriptId = push.parseScriptId(o.scriptId);
  if (!scriptId) throw new Error('ID do script inválido: ' + o.scriptId + '. No editor do projeto do visitante: Configurações do projeto → IDs → ID do script.');
  const principal = o.idPrincipal === undefined ? idPrincipal() : o.idPrincipal;
  if (principal && principal === scriptId) throw new Error('Esse é o ID do projeto PRINCIPAL (o do .clasp.json da raiz). O visitante é outro projeto do Apps Script: crie-o em script.google.com e use o ID dele.');
  const pasta = path.resolve(o.pasta || pastaPadrao());
  const raiz = path.resolve(o.raiz || raizDoGit());
  if (dentro(pasta, raiz) || dentro(pasta, ROOT)) throw new Error('A pasta do visitante precisa ficar FORA do repositório (' + raiz + '): ' + pasta);
  const src = o.src || SRC;
  const manifesto = manifestoVisitante(JSON.parse(fs.readFileSync(path.join(src, 'appsscript.json'), 'utf8')));
  const problemas = checkManifestVisitante(manifesto);
  if (problemas.length) throw new Error('manifesto do visitante inválido: ' + problemas.join('; '));
  fs.mkdirSync(pasta, { recursive: true });
  const arquivos = fs.readdirSync(src).filter((f) => /\.(js|html)$/.test(f)).sort();
  for (const f of fs.readdirSync(pasta)) {
    if (/\.(js|html|gs)$/.test(f) && arquivos.indexOf(f) < 0) fs.rmSync(path.join(pasta, f));
  }
  for (const f of arquivos) fs.copyFileSync(path.join(src, f), path.join(pasta, f));
  fs.writeFileSync(path.join(pasta, 'appsscript.json'), JSON.stringify(manifesto, null, 2) + '\n');
  fs.writeFileSync(path.join(pasta, '.clasp.json'), JSON.stringify({ scriptId: scriptId, rootDir: '.' }, null, 2) + '\n');
  // O mesmo filtro do .claspignore da raiz: só o manifesto e os .js/.html vão ao Apps Script.
  fs.writeFileSync(path.join(pasta, '.claspignore'), '**/**\n!appsscript.json\n!*.js\n!*.html\n');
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

function fail(msg, code) {
  console.error('\n' + msg);
  process.exit(code === undefined ? 1 : code);
}
function clasp(pasta, args, capture) {
  const r = spawnSync('npx', push.shellArgs(['--yes', CLASP].concat(args), process.platform), {
    cwd: pasta, stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit', encoding: 'utf8', shell: process.platform === 'win32',
  });
  if (r.error) fail('Não consegui executar o npx (' + r.error.message + '). O Node está instalado?');
  return r;
}
function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => rl.question(question, (a) => { rl.close(); resolve(a); }));
}
function valorDe(flag) {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const major = Number(process.versions.node.split('.')[0]);
  if (major < 22) fail('O clasp 3 precisa do Node 22 ou mais novo (este é o ' + process.version + ').');
  const args = process.argv.slice(2);
  const pastaArg = valorDe('--pasta');
  const arg = args.find((a, i) => !a.startsWith('-') && args[i - 1] !== '--pasta');
  if (!arg) fail('Informe o ID do script do projeto do VISITANTE: npm run gas:push:visitante -- <ID do script>');
  let m;
  try { m = montarPasta({ scriptId: arg, pasta: pastaArg }); } catch (e) { fail(e.message); }
  const who = (() => { const r = clasp(m.pasta, ['show-authorized-user', '--json'], true); try { return JSON.parse(r.stdout); } catch (e) { return { loggedIn: false }; } })();
  if (!who.loggedIn) fail('O clasp não está logado. Rode antes npm run gas:push (faz o login) ou npx ' + CLASP + ' login.');
  console.log('\nConta:   ' + (who.email || '(desconhecida)'));
  console.log('Projeto do visitante: https://script.google.com/d/' + m.scriptId + '/edit');
  console.log('Pasta de implantação: ' + m.pasta + ' (' + m.arquivos.length + ' arquivos; manifesto: USER_ACCESSING, ANYONE, só leitura)');
  const publish = args.indexOf('--no-deploy') < 0;
  if (process.stdin.isTTY && args.indexOf('--yes') < 0) {
    const answer = await ask('Enviar o código para o projeto do VISITANTE, substituindo todos os arquivos dele' + (publish ? ', e publicar (qualquer conta Google; o código só deixa entrar quem está em VISITANTES)' : '') + '? [s/N] ');
    if (!/^s(im)?$/i.test(answer.trim())) fail('Nada foi enviado.', 0);
  }
  if (clasp(m.pasta, ['push', '--force']).status !== 0) fail('O envio falhou. Confira a conta do clasp e o ID do script do visitante.');
  if (!publish) { console.log('\nCódigo enviado (sem publicar).'); return; }
  const listed = clasp(m.pasta, ['list-deployments', '--json'], true);
  let list = null;
  try { list = JSON.parse(listed.stdout); } catch (e) { list = null; }
  if (listed.status !== 0 || !Array.isArray(list)) fail('O código foi enviado, mas não consegui listar as implantações. Publique pelo editor (Implantar → Gerenciar implantações).');
  const existing = pickDeploymentVisitante(list);
  const sha = (() => { const r = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }); return r.status === 0 ? String(r.stdout).trim() : ''; })();
  const desc = DEPLOY_DESC + (sha ? ' ' + sha : '') + ' ' + new Date().toISOString().slice(0, 10);
  const r = clasp(m.pasta, ['create-deployment', '--json', '--description', desc].concat(existing ? ['--deploymentId', existing] : []), true);
  let out = null;
  try { out = JSON.parse(r.stdout); } catch (e) { out = null; }
  if (r.status !== 0 || !out || !out.deploymentId) fail('O código foi enviado, mas a publicação falhou. Publique pelo editor (Implantar → Gerenciar implantações).');
  console.log('\nPublicado (versão ' + (out.versionNumber || '?') + '). Link do visitante: ' + push.webAppUrl(out.deploymentId));
  console.log('Confira as propriedades do script (MODO, VISITANTES, DEMO_SPREADSHEET_ID) e siga o GUIA_VISITANTE antes de mandar o link.');
}

if (require.main === module) main();

module.exports = { manifestoVisitante, checkManifestVisitante, montarPasta, pastaPadrao, pickDeploymentVisitante, ESCOPOS_VISITANTE, DEPLOY_DESC };
