#!/usr/bin/env node
'use strict';
/**
 * Mede o desempenho das telas e dos comandos numa base sintética grande (Fase 5, E5.5; CONTRATOS, seção 76): 500 cabeças e até
 * 5 anos de uso, montada pela api() como na conta real pelo gerador determinístico de tests/apoio-volume.js.
 *
 * Uso: node scripts/medir-desempenho.js [--anos N] [--vezes N] [--base ARQUIVO] [--raiz DIR] [--sem-comandos] [--json]
 *   --anos N        anos da base (1 a 5; padrão 5). Cinco anos levam muitos minutos para montar: use --base para guardar.
 *   --vezes N       quantas vezes cada consulta é repetida (dá a mediana; padrão 3).
 *   --base ARQUIVO  retrato da base: se o arquivo existe, a base é carregada dele; senão, é montada e guardada nele.
 *   --raiz DIR      mede outra árvore do projeto (por exemplo, uma cópia do código de antes de uma mudança), com a mesma base.
 *   --sem-comandos  mede só as consultas de tela (os comandos mudam a base: rodam depois das consultas).
 *   --json          uma linha JSON por medida, em vez da tabela.
 * Saída: o tamanho da base (linhas por aba), uma linha por consulta de tela {nome, cpu_ms (mediana do tempo de CPU do processo),
 * cpu_max_ms, ms, leituras, gravacoes, bytes da resposta} e uma linha por comando {nome, cpu_ms, envios, leituras, gravacoes}. É CPU do
 * Node sobre a planilha falsa: o tempo de rede da leitura das abas no Google Sheets não entra (para isso, a medição na conta real:
 * runPerformanceCheck, no RUNBOOK_SESSAO_LOCAL).
 */
const path = require('node:path');
const fs = require('node:fs');

const args = process.argv.slice(2);
const opcao = (nome, padrao) => { const i = args.indexOf(nome); return i >= 0 ? args[i + 1] : padrao; };
const ANOS = Math.max(1, Math.min(5, Number(opcao('--anos', 5)) || 5));
const VEZES = Math.max(1, Number(opcao('--vezes', 3)) || 3);
const ARQUIVO = opcao('--base', null);
const RAIZ = path.resolve(opcao('--raiz', path.join(__dirname, '..')));
const JSON_ = args.indexOf('--json') >= 0;
const V = require(path.join(RAIZ, 'tests', 'apoio-volume.js'));

function escrever(o) {
  if (JSON_) { console.log(JSON.stringify(o)); return; }
  if (o.nome) {
    const extra = o.bytes !== undefined ? ' ' + String(Math.round(o.bytes / 1024)).padStart(6) + ' KB' : ' ' + String(o.envios).padStart(3) + ' env';
    console.log(o.nome.padEnd(58) + String(o.cpu_ms).padStart(8) + ' ms CPU ' + String(o.leituras).padStart(3) + ' L ' + String(o.gravacoes).padStart(3) + ' G' + extra);
  } else console.log(JSON.stringify(o));
}

let base;
if (ARQUIVO && fs.existsSync(ARQUIVO)) {
  base = V.carregarBase(ARQUIVO);
} else {
  base = V.montarBase({ anos: ANOS, aoAno: (i) => process.stderr.write(JSON.stringify(i) + '\n') });
  if (ARQUIVO) V.salvarBase(base, ARQUIVO);
}
const linhas = V.linhasPorAba(base.s);
escrever({ base: { anos: base.anos.length || base.anos, d0: base.d0, hoje: base.hoje, comandos: base.comandos, montagem_s: Math.round(base.montagem_ms / 1000), cabecas: base.rebanho.size } });
escrever({ linhas: Object.keys(linhas).reduce((o, k) => { if (linhas[k].linhas) o[k] = linhas[k].linhas; return o; }, {}) });
if (!JSON_) console.log('--- consultas de tela (mediana de ' + VEZES + ')');
const telas = V.medirTelas(base, VEZES, escrever);
let comandos = [];
if (args.indexOf('--sem-comandos') < 0) {
  if (!JSON_) console.log('--- comandos (um de cada, na data de hoje da base)');
  comandos = V.medirComandos(base, escrever);
}
const pior = telas.concat(comandos).sort((a, b) => b.cpu_ms - a.cpu_ms)[0];
escrever({ maior_cpu: { nome: pior.nome, cpu_ms: pior.cpu_ms } });
