# Decisões do dono

Registro das decisões de produto e de operação tomadas pelo dono durante o desenvolvimento, com a data e o que cada uma implica.
O desenho técnico continua em `docs/fase-0/`; aqui fica só o que o dono decidiu e o que ficou para depois.

| Data | Decisão | O que implica |
|---|---|---|
| 13/11/2026 | Sem gado de terceiros e sem parceria; às vezes paga arrendamento de pasto (PR-12) | Arrendamento rateado pelos dias no pasto arrendado (Fase 4, E4.3) |
| 28/11/2026 | Implantar na **conta Google pessoal**, já, numa base de teste | `docs/implantacao/RUNBOOK_SESSAO_LOCAL.md`; versão em `docs/implantacao/VERSAO.txt` |
| 28/11/2026 | **Opção B**: as funções rodam pelo `clasp run` (projeto no Google Cloud com cliente OAuth "App para computador") | `executionApi` no manifesto; a sessão local do Claude Code no PC do dono envia o código e roda as funções |
| 07/12/2026 | **Acesso de visitante somente leitura (para o pai do dono), depois da Fase 5** | Ver abaixo |
| 07/12/2026 | App OAuth publicado ("Em produção", não verificado) | As autorizações deixam de vencer em cerca de 7 dias (notas da sessão local, `docs/implantacao/resultados/`) |

## Pendentes

- **Correção restrita** (só campos informativos; mudança de produto, animal ou data por estorno e novo lançamento). Sem resposta, vale o
  desenho aprovado na Fase 0.

## Acesso de visitante somente leitura (depois da Fase 5)

O que o dono quer: mostrar o sistema ao pai, que usa outra conta Google, com a base de demonstração, sem risco para a base real.

Por que não basta mudar o acesso da publicação atual: ela roda como o dono (`USER_DEPLOYING`) e o Google não informa ao app o e-mail de
quem acessa com Gmail pessoal nesse modo; abrir para "qualquer pessoa" faria o visitante agir com as permissões do dono, e o parâmetro
`?ambiente=DEMO` não protege a base real (basta tirá-lo do endereço). O guia e o `npm run gas:push` recusam essa troca.

Desenho a detalhar depois da Fase 5 (não implementado):
- uma **segunda publicação** que roda como **quem acessa** (`USER_ACCESSING`), só com as rotas de consulta;
- a planilha da base de demonstração **compartilhada com o visitante como leitor** no Drive: a trava de escrita é do próprio Google;
- nenhuma mudança na publicação principal (continua "somente o dono");
- o visitante autoriza o app na conta dele; nada da base real é compartilhado.
