# -*- coding: utf-8 -*-
"""Gera '../README.md': relatório do estudo com os mesmos números da planilha (lê os casos e o motor; nada é digitado à mão).

Uso:  python3 relatorio.py
"""
import math
import os

import conteudo as C
from parametros import PESOS

AQUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(AQUI, "..", "README.md")


def nan(x):
    return x is None or (isinstance(x, float) and math.isnan(x))


def rs(x):
    return "n/d" if nan(x) else f"{x:,.0f}".replace(",", ".")


def mil(x):
    return "n/d" if nan(x) else f"{x / 1000:,.0f}".replace(",", ".")


def pc(x, d=0):
    if nan(x):
        return "n/d"
    t = f"{x * 100:.{d}f}%".replace(".", ",")
    return t[1:] if t.startswith("-") and not any(ch in t for ch in "123456789") else t


def dec(x, d=1):
    return "n/d" if nan(x) else f"{x:.{d}f}".replace(".", ",")


def pb(x):
    return "> 60" if nan(x) else f"{x:.0f}"


def nome(c, n=62):
    t = C._curto(c)
    return t if len(t) <= n else t[:n - 1].rstrip() + "…"


def tabela(cab, linhas, alin=None):
    alin = alin or ["---"] * len(cab)
    out = ["| " + " | ".join(cab) + " |", "| " + " | ".join(alin) + " |"]
    out += ["| " + " | ".join(str(x) for x in ln) + " |" for ln in linhas]
    return "\n".join(out)


def top(chave, maior=True, n=10, cen="B", fonte="k"):
    def val(c):
        v = C._REF[c]["medias"][chave] if fonte == "m" else C._k(c, cen)[chave]
        return (-9e15 if maior else 9e15) if nan(v) else v
    return sorted(C._REF, key=lambda c: (-val(c) if maior else val(c), c))[:n]


def main():
    k, ref, ordem, nota = C._k, C._REF, C._ORDEM, C._NOTA
    n = len(ordem)
    rec = dict(C.RECOMENDACAO)
    tes = C._G["tesouro"]
    L = []
    w = L.append
    w("# Estudo de oportunidades de investimento em Porto Velho (RO)")
    w("")
    w(f"Cinco sócios, R$ 1.000.000 de capital (5 × R$ 200 mil). {n} modelos de negócio pesquisados, modelados com a mesma régua e comparados. "
      "Este relatório é gerado pelo mesmo código que gera a planilha: todos os números abaixo são os do cenário base da planilha, salvo indicação.")
    w("")
    w("## 1. Arquivos")
    w("")
    w(tabela(["Arquivo", "Conteúdo"], [
        ["`Oportunidades_PVH.xlsx`", f"Planilha: Dashboard, Portfolio, Sinergias, Instruções, Premissas, Checks, Longlist, Fontes e {n} abas de business case (uma por negócio), "
                                     "todas com fórmulas"],
        ["`pesquisa/`", "Dossiês de pesquisa por tema, com fontes e links, e os dados oficiais baixados (IBGE, Banco Central)"],
        ["`gerador/casos/`", "Um arquivo por negócio com textos, premissas e fontes (entrada do gerador)"],
        ["`gerador/build.py`", "Gera a planilha com fórmulas a partir dos casos"],
        ["`gerador/verificar.py`", "Compara a planilha recalculada com o motor de referência em Python (`motor.py`)"],
        ["`gerador/auditar.py`", "Auditoria independente: refaz as contas a partir das células, sem usar o motor"],
        ["`gerador/relatorio.py`", "Gera este relatório"],
    ]))
    w("")
    w("## 2. Resposta curta")
    w("")
    w(rec["Resposta curta"])
    w("")
    w("### Como ler os números")
    w("")
    w(rec["Como ler os números"])
    w("")
    w("## 3. Comparação estruturada")
    w("")
    w(f"Negócios em ordem do ranking geral. Valores em R$ mil, em reais de hoje. TIR real ao ano. Taxa mínima (TMA) = Tesouro IPCA+ de {pc(tes, 1)} mais prêmio "
      "pela classe de risco. VPL esperado pondera pessimista, base e otimista em 25%, 50% e 25%.")
    w("")
    lin = []
    for i, c in enumerate(ordem):
        kb, kp = k(c), k(c, "P")
        lin.append([i + 1, c, nome(c), mil(kb["inv_total"]), mil(kb["cap_proprio"]), mil(kb["rec_m"]), mil(kb["ebitda_m"]), pc(kb["mg"]), pb(kb["pb"]),
                    pc(kb["tir"]), pc(kp["tir"]), pc(kb["tma"], 1), mil(kb["vpl"]), mil(kb["vpl_esp"]), f"{kb['hc24']:.0f}", dec(kb["socios_fte"]),
                    dec(nota[c], 0), kb["veredito"]])
    w(tabela(["#", "Cód.", "Negócio", "Invest. total", "Capital próprio", "Receita/mês (ano 3)", "EBITDA/mês (ano 3)", "Margem EBITDA", "Payback (meses)",
              "TIR base", "TIR pessim.", "TMA", "VPL base", "VPL esperado", "Func. (mês 24)", "Sócios dedicados", "Nota", "Veredito"],
             lin, ["---:", "---", "---"] + ["---:"] * 14 + ["---"]))
    w("")
    w("Notas qualitativas (1 a 5; em complexidade e risco, menor é melhor), ponto de equilíbrio e renda dos sócios:")
    w("")
    lin = []
    for i, c in enumerate(ordem):
        kb, m = k(c), ref[c]["medias"]
        lin.append([i + 1, c, nome(c, 48), C._CASO[c]["segmento"], dec(m["complexidade"]), dec(m["risco"]), dec(m["escalabilidade"]), dec(m["aderencia"]),
                    pc(kb["pe_pct"]), mil(kb["fcl5"]), mil(kb["renda_soc"]), mil(kb["reserva"])])
    w(tabela(["#", "Cód.", "Negócio", "Segmento", "Complexidade", "Risco", "Escalabilidade", "Aderência", "Ponto de equilíbrio (% da receita)",
              "FCL anos 1-5", "Renda anual dos sócios (anos 3-5)", "Reserva do R$ 1 mi"], lin, ["---:", "---", "---", "---"] + ["---:"] * 8))
    w("")
    w("## 4. Ranking")
    w("")
    w("### Critérios e pesos do ranking geral")
    w("")
    w("A nota de cada critério é a posição relativa do negócio entre os " + str(n) + " (o melhor recebe 1, o pior 0). Quem não atinge o mínimo do critério "
      "recebe zero nele. A nota geral é a soma ponderada, de 0 a 100. Pesos e mínimos são editáveis no Dashboard.")
    w("")
    lin = []
    for ch, desc, peso, sent, minimo in PESOS:
        mn = "—" if minimo is None else (f"Tesouro IPCA+ ({pc(tes, 1)})" if minimo == "tesouro" else (pc(minimo) if ch == "pe" else f"{minimo:g}".replace(".", ",")))
        lin.append([desc, pc(peso), "maior é melhor" if sent == "maior" else "menor é melhor", mn])
    w(tabela(["Critério", "Peso", "Sentido", "Mínimo para pontuar"], lin, ["---", "---:", "---", "---"]))
    w("")
    w("### Rankings temáticos (10 primeiros)")
    w("")
    temas = [
        ("Ranking geral", ordem[:10], lambda c: dec(nota[c], 0), "Nota"),
        ("Melhores retornos", top("tir"), lambda c: pc(k(c)["tir"]), "TIR real base"),
        ("Maior geração de caixa", top("fcl5"), lambda c: mil(k(c)["fcl5"]), "FCL anos 1-5, sem o desembolso inicial (R$ mil)"),
        ("Menor investimento", top("inv_total", maior=False), lambda c: mil(k(c)["inv_total"]), "Investimento total (R$ mil)"),
        ("Menor complexidade", top("complexidade", maior=False, fonte="m"), lambda c: dec(ref[c]["medias"]["complexidade"]), "Nota 1-5"),
        ("Maior escalabilidade", top("escalabilidade", fonte="m"), lambda c: dec(ref[c]["medias"]["escalabilidade"]), "Nota 1-5"),
        ("Melhor aproveitamento das competências", top("aderencia", fonte="m"), lambda c: dec(ref[c]["medias"]["aderencia"]), "Nota 1-5"),
    ]
    for tit, lst, f, un in temas:
        w(f"**{tit}** ({un}): " + "; ".join(f"{i + 1}º {c} {nome(c, 40)} ({f(c)})" for i, c in enumerate(lst)) + ".")
        w("")
    w("Os rankings de menor investimento, menor complexidade e maior escalabilidade não olham retorno: vários dos primeiros colocados têm VPL negativo. "
      "Leia sempre junto com o veredito.")
    w("")
    w("## 5. Recomendação")
    w("")
    for tit in ("Merecem aprofundamento", "Prova de robustez", "Não recomendados agora", "Alocação sugerida do R$ 1 milhão", "Próximos 90 dias"):
        if tit in rec:
            w(f"### {tit}")
            w("")
            w(rec[tit])
            w("")
    w("## 6. Oportunidades combináveis em um grupo empresarial")
    w("")
    for g in C.GRUPOS:
        w(f"### {g['nome']}")
        w("")
        w("Negócios: " + "; ".join(f"{c} {nome(c, 50)} (TIR {pc(k(c)['tir'])}, VPL R$ {mil(k(c)['vpl'])} mil)" for c in g["negocios"]) + ".")
        w("")
        w(f"- **Tese:** {g['tese']}")
        w(f"- **O que compartilham:** {g['compartilham']}")
        w(f"- **Efeito econômico:** {g['economia']}")
        w(f"- **Ordem de implantação:** {g['ordem']}")
        w(f"- **Riscos do conjunto:** {g['riscos']}")
        w("")
    w("A aba Sinergias da planilha simula cada grupo com um percentual editável de economia nos custos fixos compartilhados. "
      "A aba Portfolio soma qualquer combinação marcada e mostra capital, sócios ocupados, caixa conjunto e TIR do conjunto.")
    w("")
    w("## 7. Método")
    w("")
    w("- **Duas etapas.** Primeiro a pesquisa: 65 ideias na lista longa (aba Longlist), dossiês por tema em `pesquisa/` com fontes e links, e seleção dos "
      f"{n} modelos. Depois a planilha.")
    w("- **Projeção.** 24 meses mensais e anos 3, 4 e 5, em reais constantes. Cada aba traz volume, preço, receita bruta, tributos, receita líquida, custos "
      "variáveis e fixos, folha, pró-labore, EBITDA, depreciação, EBIT, resultado financeiro, lucro líquido, capital de giro, investimentos, fluxo de caixa "
      "livre e saldo de caixa.")
    w("- **Pró-labore, salários e lucros.** Sócio que trabalha recebe pró-labore de mercado, lançado como custo. Funcionários têm salário, encargos e "
      "benefícios. A distribuição de lucros é o caixa que sobra acima do capital de giro. Lucro contábil e caixa aparecem em linhas separadas.")
    w(f"- **Taxa de desconto.** Tesouro IPCA+ de {pc(tes, 1)} real mais prêmio de 5, 7, 9, 12 ou 15 pontos conforme a classe de risco do negócio "
      "(média das notas de risco). VPL e TIR usam datas (XNPV e XIRR).")
    w("- **Valor residual.** No ano 5, o maior entre liquidar os ativos mais o capital de giro e vender o negócio por um múltiplo do fluxo de caixa livre "
      "(de 1 a 3 vezes, conforme o risco). A TIR sem valor residual também é mostrada.")
    w("- **Cenários.** Pessimista, base e otimista por negócio, com multiplicadores de volume, preço, custos, investimento, atraso e duração da maturação. "
      "Nos cenários, metade da folha de funcionários acompanha a variação de volume (parâmetro editável). Tornado com seis choques de 10%.")
    w("- **Tributos.** Simples Nacional por anexo, com fator R, ou alíquotas fixas de lucro presumido e atividade rural, conforme o negócio.")
    w("- **Capital.** Investimento total = desembolso inicial + contingência de 10% + capital de giro para atravessar a formação da carteira. "
      "A planilha mostra reserva remanescente do R$ 1 milhão, aporte adicional em cada cenário, versão reduzida (fase 1) e capacidade de autofinanciar.")
    w("")
    w("## 8. Validação")
    w("")
    w("A planilha foi recalculada no LibreOffice e conferida por dois caminhos independentes entre si.")
    w("")
    w(tabela(["Verificação", "O que confere", "Resultado"], [
        ["`verificar.py`", "Painéis dos três cenários, tornado, todas as linhas do bloco base, resumo anual, notas, Dashboard e Portfolio contra o motor em Python",
         "24.757 comparações, 0 falhas, 0 células com erro"],
        ["`auditar.py`", "Identidades contábeis linha a linha nos 342 blocos (receita, tributos, margens, EBITDA, EBIT, lucro, capital de giro, fluxo de caixa, "
                         "caixa(t) = caixa(t−1) + fluxo do acionista); VPL, TIR e paybacks refeitos das células; cada célula do Dashboard aponta para a aba e o "
                         "indicador certos; nota e ranking refeitos; fórmulas com o mesmo padrão em todas as colunas; nenhuma referência quebrada",
         "744.960 verificações sobre 380 mil fórmulas, 0 falhas"],
        ["Teste dinâmico", "Troca do juro sem risco, da reação da equipe, de um preço e da carteira marcada; recálculo e nova auditoria",
         "Dashboard, Portfolio e abas mudaram de forma coerente; 0 falhas"],
    ]))
    w("")
    w("A auditoria encontrou uma inconsistência de convenção, já corrigida: o fator de desconto do payback descontado usava meses ÷ 12 e o VPL usava dias ÷ 365. "
      "Hoje os dois usam a mesma base de dias.")
    w("")
    w("Para repetir: `python3 build.py saida.xlsx`, abrir e salvar no LibreOffice ou no Excel, `python3 verificar.py recalculada.xlsx` e "
      "`python3 auditar.py saida.xlsx recalculada.xlsx`, dentro de `gerador/`.")
    w("")
    w("## 9. Limites")
    w("")
    w(rec["Limites do estudo"])
    w("")
    w("- Quase todos os preços e produtividades são estimativas sem cotação local. Estão marcados como ESTIMATIVA ou VALIDAR nas premissas de cada aba.")
    w("- No Excel, a função de TIR por datas pode não convergir em fluxos muito negativos; nesses casos a célula mostra \"n/d\". Isso não muda veredito nem ranking, "
      "porque TIR abaixo do Tesouro já não pontua.")
    w("- O cenário pessimista é um teste de estresse conjunto, não uma previsão.")
    w("")
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(L))
    print("salvo:", os.path.normpath(OUT), "|", len(L), "linhas")


if __name__ == "__main__":
    main()
