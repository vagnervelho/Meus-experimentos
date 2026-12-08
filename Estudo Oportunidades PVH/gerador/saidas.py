# -*- coding: utf-8 -*-
"""Abas de saída: Dashboard executivo (comparativo, pesos, rankings), Portfolio (simulador de alocação do capital),
Sinergias (grupos empresariais), Longlist, Fontes, Checks e Instruções."""
from estilo import *
from premissas import G
from parametros import PESOS, PERIODOS, ROTULOS
from openpyxl.formatting.rule import FormulaRule, DataBarRule
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.chart import BarChart, Reference
from openpyxl.chart.shapes import GraphicalProperties
from openpyxl.drawing.line import LineProperties
from openpyxl.chart.text import RichText
from openpyxl.drawing.text import Paragraph, ParagraphProperties, CharacterProperties, Font as DFont

try:
    import conteudo
except ImportError:                                     # durante os testes do motor
    conteudo = None

# ------------------------------------------------------------------ Dashboard
# (título, origem, formato, largura)   origem: ("kpi", chave, cenário) | ("txt", campo) | ("media", dim) | ("ref", chave) | especial
COLS = [
    ("Código", ("cod",), "gen", 8), ("Negócio", ("txt", "nome"), "gen", 50), ("Segmento", ("txt", "segmento"), "gen", 22),
    ("Investimento total (R$)", ("kpi", "inv_total", "B"), "brl", 13), ("Desembolso inicial (R$)", ("kpi", "inv_t0", "B"), "brl", 13),
    ("Reserva do R$ 1 mi (R$)", ("kpi", "reserva", "B"), "brl", 13), ("Aporte extra no base (R$)", ("kpi", "aporte", "B"), "brl", 12),
    ("Fase 1 mínima (R$)", ("ref", "MVP"), "brl", 12),
    ("Receita mensal estabilizada (R$)", ("kpi", "rec_m", "B"), "brl", 13), ("EBITDA mensal estabilizado (R$)", ("kpi", "ebitda_m", "B"), "brl", 13),
    ("Margem EBITDA", ("kpi", "mg", "B"), "pct", 9), ("Payback simples (meses)", ("kpi", "pb", "B"), "num", 9),
    ("Payback descontado (meses)", ("kpi", "pbd", "B"), "num", 10), ("TIR real base", ("kpi", "tir", "B"), "pct", 9),
    ("TIR pessimista", ("kpi", "tir", "P"), "pct", 9), ("TIR otimista", ("kpi", "tir", "O"), "pct", 9),
    ("TIR sem valor residual", ("kpi", "tir_svr", "B"), "pct", 9), ("TMA do negócio", ("kpi", "tma", "B"), "pct", 8),
    ("VPL base (R$)", ("kpi", "vpl", "B"), "brl", 13), ("VPL pessimista (R$)", ("kpi", "vpl", "P"), "brl", 13),
    ("VPL esperado (R$)", ("kpi", "vpl_esp", "B"), "brl", 13), ("ROI 5 anos", ("kpi", "roi", "B"), "pct", 9), ("ROIC ano 3", ("kpi", "roic", "B"), "pct", 9),
    ("Ponto de equilíbrio (% da receita)", ("kpi", "pe_pct", "B"), "pct", 10), ("FCL acumulado 5 anos (R$)", ("kpi", "fcl5", "B"), "brl", 13),
    ("Renda anual dos sócios, anos 3-5 (R$)", ("kpi", "renda_soc", "B"), "brl", 13),
    ("Funcionários (mês 24)", ("kpi", "hc24", "B"), "num", 9), ("Sócios dedicados", ("kpi", "socios_fte", "B"), "num", 8),
    ("Complexidade (1-5)", ("media", "complexidade"), "num", 9), ("Risco (1-5)", ("media", "risco"), "num", 8),
    ("Escalabilidade (1-5)", ("media", "escalabilidade"), "num", 9), ("Aderência aos sócios (1-5)", ("media", "aderencia"), "num", 9),
    ("Variável mais sensível", ("torn",), "gen", 22), ("Veredito", ("kpi", "veredito", "B"), "gen", 20),
    ("Nota geral (0-100)", ("score",), "num", 9), ("Ranking geral", ("rank",), "idx", 8), ("Checks", ("checks",), "gen", 8),
]
TIT = [c[0] for c in COLS]
PR0 = 22                    # primeira linha de dados do comparativo
RANKS = [  # (título, coluna do comparativo, sentido, formato)
    ("RANKING GERAL (nota ponderada)", "Nota geral (0-100)", "maior", "num"),
    ("MELHORES RETORNOS (TIR real base)", "TIR real base", "maior", "pct"),
    ("MAIOR GERAÇÃO DE CAIXA (FCL dos anos 1 a 5, sem contar o desembolso inicial)", "FCL acumulado 5 anos (R$)", "maior", "brl"),
    ("MAIOR RENDA PARA OS SÓCIOS (pró-labore + caixa livre, média dos anos 3 a 5)", "Renda anual dos sócios, anos 3-5 (R$)", "maior", "brl"),
    ("MAIS ROBUSTOS (TIR no cenário pessimista)", "TIR pessimista", "maior", "pct"),
    ("MENOR INVESTIMENTO (total planejado)", "Investimento total (R$)", "menor", "brl"),
    ("MENOR COMPLEXIDADE OPERACIONAL", "Complexidade (1-5)", "menor", "num"),
    ("MAIOR ESCALABILIDADE", "Escalabilidade (1-5)", "maior", "num"),
    ("MELHOR APROVEITAMENTO DAS COMPETÊNCIAS DOS SÓCIOS", "Aderência aos sócios (1-5)", "maior", "num"),
]
CRIT_COL = {"tir": "TIR real base", "pe": "Ponto de equilíbrio (% da receita)", "pb": "Payback simples (meses)", "fcl5": "FCL acumulado 5 anos (R$)",
            "risco": "Risco (1-5)", "complexidade": "Complexidade (1-5)", "escalabilidade": "Escalabilidade (1-5)",
            "aderencia": "Aderência aos sócios (1-5)"}


def cl(t):
    return L(1 + TIT.index(t))


def txt(size=9, color="595959", bold=False):
    cp = CharacterProperties(sz=size * 100, b=bold, solidFill=color, latin=DFont(typeface="Arial"))
    return RichText(p=[Paragraph(pPr=ParagraphProperties(defRPr=cp), endParaRPr=cp)])


def _semaforo(ws, rng, c0, tma_ref, tes_ref):
    ws.conditional_formatting.add(rng, FormulaRule(formula=[f"AND(ISNUMBER({c0}),{c0}>={tma_ref})"], fill=F_VERDE))
    ws.conditional_formatting.add(rng, FormulaRule(formula=[f"AND(ISNUMBER({c0}),{c0}>={tes_ref},{c0}<{tma_ref})"], fill=F_AMAR))
    ws.conditional_formatting.add(rng, FormulaRule(formula=[f"OR(NOT(ISNUMBER({c0})),{c0}<{tes_ref})"], fill=F_VERM))


def build_dashboard(wb, abas):
    ws = wb.create_sheet("Dashboard")
    n = len(abas)
    ncol = len(COLS)
    last = PR0 + n - 1
    faixa_titulo(ws, "DASHBOARD EXECUTIVO — oportunidades de investimento em Porto Velho (RO) para 5 sócios e R$ 1 milhão",
                 "Todos os números vêm das abas BC (cenário base, R$ constantes). Clique no código para abrir o business case. Pesos do ranking editáveis abaixo.", ncol)
    for j, (t, _o, _f, w) in enumerate(COLS):
        ws.column_dimensions[L(1 + j)].width = w
    # ---- resumo
    secao(ws, 4, "RESUMO", ncol)
    vcol = cl("Veredito")
    rng_v = f"${vcol}${PR0}:${vcol}${last}"
    itens = [("Negócios analisados", f"=COUNTA($A${PR0}:$A${last})", "idx"), ("ATRATIVO", f'=COUNTIF({rng_v},"ATRATIVO")', "idx"),
             ("ATRATIVO COM RISCO", f'=COUNTIF({rng_v},"ATRATIVO COM RISCO")', "idx"), ("MARGINAL", f'=COUNTIF({rng_v},"MARGINAL")', "idx"),
             ("NÃO ATRATIVO", f'=COUNTIF({rng_v},"NÃO ATRATIVO")', "idx"), ("Capital dos sócios (R$)", f"={G['capital']}", "brl"),
             ("Juro real sem risco", f"={G['tesouro']}", "pct")]
    for i, (rot, f, fmt) in enumerate(itens):
        x = ws.cell(5, 2 + i, rot)
        x.font = font(bold=True)
        x.alignment = alin("center", "center", True)
        formula(ws.cell(6, 2 + i), f, fmt, True, F_OUT)
        ws.cell(6, 2 + i).alignment = alin("center")
    ws.row_dimensions[5].height = 30
    nota(ws, 7, "Veredito: ATRATIVO = VPL > 0 nos cenários base e pessimista · ATRATIVO COM RISCO = VPL > 0 só no base · MARGINAL = TIR base entre o "
                "Tesouro IPCA+ e a TMA · NÃO ATRATIVO = TIR base abaixo do Tesouro IPCA+. A TMA de cada negócio depende da classe de risco (aba Premissas).", 1)
    # ---- pesos
    secao(ws, 9, "PESOS DO RANKING GERAL (editáveis) — em cada critério a nota é a posição relativa do negócio entre todos (0 = pior, 100 = melhor); "
                 "quem não atinge o mínimo do critério recebe zero nele", ncol)
    cab_colunas(ws, 10, ["Critério", "Descrição", "Peso", "Sentido", "Mínimo para pontuar"], [1, 2, 3, 4, 5])
    wrow = {}
    FMT_MIN = {"tir": "pct", "ivpl": "num2", "pe": "pct", "pb": "num", "fcl5": "brl"}
    NOTA_MIN = {"tir": "TIR abaixo do Tesouro IPCA+ não pontua (liga na aba Premissas)", "ivpl": "VPL esperado negativo não pontua",
                "pe": "Ponto de equilíbrio acima de 100% da receita estabilizada (ou inexistente) não pontua",
                "pb": "Sem payback em 60 meses não pontua", "fcl5": "Caixa acumulado negativo em 5 anos não pontua"}
    for i, (k, rot, peso, sent, mn) in enumerate(PESOS):
        r = 11 + i
        ws.cell(r, 1, k).font = font(GRAY, italic=True)
        ws.cell(r, 2, rot).font = font()
        entrada(ws.cell(r, 3), peso, "pct", True)
        ws.cell(r, 4, "maior é melhor" if sent == "maior" else "menor é melhor").font = font(GRAY, italic=True)
        if mn == "tesouro":
            formula(ws.cell(r, 5), f"={G['tesouro']}", "pct")
        elif mn is not None:
            entrada(ws.cell(r, 5), mn, FMT_MIN.get(k, "num"))
        else:
            ws.cell(r, 5, "—").alignment = alin("center")
        if k in NOTA_MIN:
            ws.cell(r, 6, NOTA_MIN[k]).font = font(GRAY, italic=True, size=9)
        wrow[k] = r
    rs = 11 + len(PESOS)
    ws.cell(rs, 2, "Soma dos pesos (deve dar 100%)").font = font(bold=True)
    formula(ws.cell(rs, 3), f"=SUM(C11:C{rs - 1})", "pct", True, F_TOT)
    soma_pesos = f"$C${rs}"
    # ---- comparativo
    secao(ws, PR0 - 2, "COMPARATIVO — cenário base, salvo indicação na coluna", ncol)
    cab_colunas(ws, PR0 - 1, TIT, altura=48)
    hc0 = ncol + 2                                    # colunas auxiliares do ranking
    aux_val, aux_sc = {}, {}
    for i, (k, *_resto) in enumerate(PESOS):
        aux_val[k] = hc0 + i
        aux_sc[k] = hc0 + len(PESOS) + 1 + i
        for d, c in ((aux_val, "valor"), (aux_sc, "nota")):
            x = ws.cell(PR0 - 1, d[k], f"aux {c}: {k}")
            x.font = font(GRAY, italic=True, size=8)
            x.alignment = alin("center", "center", True)
    for i, a in enumerate(abas):
        r = PR0 + i
        c = a.c
        sh = a.sh
        for j, (t, org, fmt, _w) in enumerate(COLS):
            x = ws.cell(r, 1 + j)
            tipo = org[0]
            if tipo == "cod":
                x.value = c["cod"]
                x.hyperlink = f"#{sh}!A1"
                x.font = font(LINK, underline="single")
            elif tipo == "txt":
                x.value = c[org[1]]
                x.font = font(BLACK if org[1] == "nome" else GRAY)
            elif tipo == "kpi":
                kc = {"P": "C", "B": "D", "O": "E"}[org[2]]
                formula(x, f"={sh}!${kc}${a.kpi[org[1]]}", fmt)
            elif tipo == "media":
                formula(x, f"={sh}!{a.medias[org[1]]}", fmt)
            elif tipo == "ref":
                formula(x, f"={sh}!{a.ref[org[1]]}", fmt)
            elif tipo == "torn":
                formula(x, f"={sh}!{a.torn_pior}", fmt)
            elif tipo == "checks":
                formula(x, f'=IF(COUNTIF({sh}!{a.check_range},"ERRO")>0,"ERRO",IF(COUNTIF({sh}!{a.check_range},"ALERTA")>0,"ALERTA","OK"))', fmt)
            elif tipo == "score":
                termos = "+".join(f"$C${wrow[k]}*{L(aux_sc[k])}{r}" for k, *_ in PESOS)
                formula(x, f"=ROUND(100*({termos})/{soma_pesos},6)", fmt, True, F_OUT)      # arredonda: empates exatos, sem ruído de ponto flutuante
            elif tipo == "rank":
                sc = cl("Nota geral (0-100)")
                formula(x, f"=RANK({sc}{r},${sc}${PR0}:${sc}${last},0)", fmt, True)
            x.alignment = alin("left" if t in ("Negócio", "Segmento", "Veredito", "Variável mais sensível") else "right")
        # auxiliares: valor numérico de cada critério e nota relativa
        for k, _rot, _p, sent, mn in PESOS:
            x = ws.cell(r, aux_val[k])
            if k == "ivpl":
                f = f'=ROUND({cl("VPL esperado (R$)")}{r}/{cl("Investimento total (R$)")}{r},9)'
            else:
                src = f"{cl(CRIT_COL[k])}{r}"
                pior = "999" if sent == "menor" else "-9"
                f = f"=IF(ISNUMBER({src}),ROUND({src},9),{pior})"
            formula(x, f, "num3", fill=F_TOT)
            x.font = font(GRAY, size=8)
            v = L(aux_val[k])
            y = ws.cell(r, aux_sc[k])
            ordem = 1 if sent == "menor" else 0
            base = f"IF({n}<=1,1,({n}-RANK({v}{r},${v}${PR0}:${v}${last},{ordem}))/({n}-1))"
            if mn is not None:                           # abaixo do mínimo do critério: zero
                base = f"IF({v}{r}{'<' if sent == 'maior' else '>'}$E${wrow[k]},0,{base})"
            formula(y, "=" + base, "num3", fill=F_TOT)
            y.font = font(GRAY, size=8)
    # formatação condicional
    tma_c, tes = cl("TMA do negócio"), G["tesouro"]
    ws.cell(3, 1, "Tesouro").font = font(GRAY, italic=True, size=8)
    formula(ws.cell(3, 2), f"={tes}", "pct")
    for t in ("TIR real base", "TIR pessimista", "TIR otimista", "TIR sem valor residual"):
        c = cl(t)
        _semaforo(ws, f"{c}{PR0}:{c}{last}", f"{c}{PR0}", f"${tma_c}{PR0}", "$B$3")
    for crit, fill in (("ATRATIVO", F_VERDE), ("ATRATIVO COM RISCO", F_VERDE2), ("MARGINAL", F_AMAR), ("NÃO ATRATIVO", F_VERM)):
        ws.conditional_formatting.add(f"{vcol}{PR0}:{vcol}{last}", FormulaRule(formula=[f'{vcol}{PR0}="{crit}"'], fill=fill))
    for t in ("VPL base (R$)", "VPL esperado (R$)", "Nota geral (0-100)"):
        c = cl(t)
        ws.conditional_formatting.add(f"{c}{PR0}:{c}{last}", DataBarRule(start_type="min", end_type="max", color="5B9BD5"))
    for t in ("Reserva do R$ 1 mi (R$)", "VPL pessimista (R$)"):
        c = cl(t)
        ws.conditional_formatting.add(f"{c}{PR0}:{c}{last}", FormulaRule(formula=[f"{c}{PR0}<0"], font=Font(name=FONTE, size=10, color=RED)))
    c = cl("Aporte extra no base (R$)")
    ws.conditional_formatting.add(f"{c}{PR0}:{c}{last}", FormulaRule(formula=[f"{c}{PR0}>0"], fill=F_AMAR))
    c = cl("Checks")
    ws.conditional_formatting.add(f"{c}{PR0}:{c}{last}", FormulaRule(formula=[f'{c}{PR0}="ERRO"'], fill=F_VERM))
    ws.conditional_formatting.add(f"{c}{PR0}:{c}{last}", FormulaRule(formula=[f'{c}{PR0}="ALERTA"'], fill=F_AMAR))
    # ---- rankings (Top N), empilhados
    topn = min(10, n)
    r0 = last + 3
    secao(ws, r0, f"RANKINGS — os {topn} primeiros em cada critério (atualizam sozinhos quando as premissas mudam)", ncol)
    rk_aux0 = hc0 + 2 * len(PESOS) + 3
    pos = {}
    neg, inv, tirb = cl("Negócio"), cl("Investimento total (R$)"), cl("TIR real base")
    for q, (titulo, colt, sent, fmt) in enumerate(RANKS):
        br = r0 + 2 + q * (topn + 4)
        ws.cell(br, 1, titulo).font = font(bold=True, size=11)
        cab_colunas(ws, br + 1, ["Posição", "Negócio", "Segmento", "Valor do critério", "Investimento total (R$)", "TIR real base", "Veredito"],
                    [1, 2, 3, 4, 5, 6, 7], altura=30)
        src = cl(colt)
        auxc = rk_aux0 + q
        ac = L(auxc)
        ws.cell(PR0 - 1, auxc, f"aux ranking {q + 1}").font = font(GRAY, italic=True, size=8)
        for i in range(n):
            r = PR0 + i
            pior = "9E+15" if sent == "menor" else "-9E+15"
            sinal = "+" if sent == "menor" else "-"
            x = ws.cell(r, auxc)
            formula(x, f"=IF(ISNUMBER({src}{r}),{src}{r},{pior}){sinal}ROW()/1000000", "num3", fill=F_TOT)
            x.font = font(GRAY, size=8)
        ar = f"${ac}${PR0}:${ac}${last}"
        fn = "SMALL" if sent == "menor" else "LARGE"
        for k in range(topn):
            r = br + 2 + k
            m = f"MATCH({fn}({ar},{k + 1}),{ar},0)"
            formula(ws.cell(r, 1), k + 1, "idx")
            formula(ws.cell(r, 2), f"=INDEX(${neg}${PR0}:${neg}${last},{m})", "gen")
            formula(ws.cell(r, 3), f"=INDEX(${cl('Segmento')}${PR0}:${cl('Segmento')}${last},{m})", "gen")
            ws.cell(r, 3).font = font(GRAY)
            formula(ws.cell(r, 4), f"=INDEX(${src}${PR0}:${src}${last},{m})", fmt, True)
            formula(ws.cell(r, 5), f"=INDEX(${inv}${PR0}:${inv}${last},{m})", "brl")
            formula(ws.cell(r, 6), f"=INDEX(${tirb}${PR0}:${tirb}${last},{m})", "pct")
            formula(ws.cell(r, 7), f"=INDEX(${vcol}${PR0}:${vcol}${last},{m})", "gen")
        rv = f"G{br + 2}:G{br + 1 + topn}"
        for crit, fill in (("ATRATIVO", F_VERDE), ("ATRATIVO COM RISCO", F_VERDE2), ("MARGINAL", F_AMAR), ("NÃO ATRATIVO", F_VERM)):
            ws.conditional_formatting.add(rv, FormulaRule(formula=[f'G{br + 2}="{crit}"'], fill=fill))
        pos[q] = br
    fim_rank = r0 + 2 + len(RANKS) * (topn + 4)
    # ---- gráficos ao lado dos dois primeiros rankings
    for q, cor in ((0, "24528F"), (1, "1C9AA0")):
        br = pos[q]
        ch = BarChart()
        ch.type = "bar"
        ch.title = None
        ch.style = None
        ch.legend = None
        ch.height, ch.width = 7.2, 22
        ch.add_data(Reference(ws, min_col=4, min_row=br + 1, max_row=br + 1 + topn), titles_from_data=True)
        ch.set_categories(Reference(ws, min_col=2, min_row=br + 2, max_row=br + 1 + topn))
        sr = ch.series[0]
        sr.graphicalProperties.solidFill = cor
        sr.graphicalProperties.line.noFill = True
        ch.x_axis.scaling.orientation = "maxMin"
        ch.x_axis.tickLblPos = "low"
        ch.y_axis.majorGridlines = None
        ch.x_axis.txPr = txt(8)
        ch.y_axis.txPr = txt(8)
        ch.x_axis.delete = False
        ch.y_axis.delete = False
        if q == 1:
            ch.y_axis.number_format = "0%"
        ch.graphical_properties = GraphicalProperties(solidFill="FFFFFF", ln=LineProperties(noFill=True))
        ws.add_chart(ch, f"I{br}")
    # ---- leitura e recomendação (texto)
    r = fim_rank + 1
    secao(ws, r, "LEITURA E RECOMENDAÇÃO (texto do estudo; os números acima são dinâmicos)", ncol)
    r += 1
    textos = getattr(conteudo, "RECOMENDACAO", []) if conteudo else []
    for rot, t in textos:
        ws.cell(r, 1, rot).font = font(bold=True)
        ws.cell(r, 1).alignment = alin(None, "top", True)
        y = ws.cell(r, 2, t)
        y.font = font()
        y.alignment = alin(None, "top", True)
        ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=12)
        ws.row_dimensions[r].height = max(15, 13.2 * (1 + len(t) // 190))
        r += 1
    ws.freeze_panes = ws.cell(PR0, 3)
    ws.sheet_view.zoomScale = 85
    return ws


# ------------------------------------------------------------------ Portfolio
def build_portfolio(wb, abas):
    ws = wb.create_sheet("Portfolio")
    n = len(abas)
    faixa_titulo(ws, "PORTFÓLIO — simulador de alocação do R$ 1 milhão e do tempo dos 5 sócios",
                 "Marque 1 na coluna amarela para incluir um negócio. Os totais, o fluxo de caixa conjunto e a TIR do conjunto recalculam.", 34)
    ws.column_dimensions["A"].width = 9
    ws.column_dimensions["B"].width = 50
    for c in range(3, 35):
        ws.column_dimensions[L(c)].width = 13
    sel = set(getattr(conteudo, "PORTFOLIO_PADRAO", [])) if conteudo else set()
    R0 = 21
    last = R0 + n - 1
    cab_colunas(ws, R0 - 1, ["Código", "Negócio", "Incluir? (1 = sim)", "Investimento total (R$)", "Capital próprio (R$)", "Sócios dedicados",
                             "Funcionários (mês 24)", "EBITDA anual ano 3 (R$)", "VPL esperado (R$)", "TIR real base", "Nota geral", "Veredito"],
                altura=42)
    dref = lambda t, r: f"Dashboard!${cl(t)}${r}"
    for i, a in enumerate(abas):
        r = R0 + i
        pr = PR0 + i
        x = ws.cell(r, 1, a.c["cod"])
        x.hyperlink = f"#{a.sh}!A1"
        x.font = font(LINK, underline="single")
        ws.cell(r, 2, a.c["nome"]).font = font()
        entrada(ws.cell(r, 3), 1 if a.c["cod"] in sel else 0, "idx", True)
        formula(ws.cell(r, 4), f"={dref('Investimento total (R$)', pr)}", "brl")
        formula(ws.cell(r, 5), f"={a.sh}!$D${a.kpi['cap_proprio']}", "brl")
        formula(ws.cell(r, 6), f"={dref('Sócios dedicados', pr)}", "num")
        formula(ws.cell(r, 7), f"={dref('Funcionários (mês 24)', pr)}", "num")
        formula(ws.cell(r, 8), f"={dref('EBITDA mensal estabilizado (R$)', pr)}*12", "brl")
        formula(ws.cell(r, 9), f"={dref('VPL esperado (R$)', pr)}", "brl")
        formula(ws.cell(r, 10), f"={dref('TIR real base', pr)}", "pct")
        formula(ws.cell(r, 11), f"={dref('Nota geral (0-100)', pr)}", "num")
        formula(ws.cell(r, 12), f"={dref('Veredito', pr)}", "gen")
    S = f"$C${R0}:$C${last}"
    dv = DataValidation(type="whole", operator="between", formula1="0", formula2="1", showErrorMessage=True, error="Use 0 ou 1.")
    ws.add_data_validation(dv)
    dv.add(f"C{R0}:C{last}")
    ws.conditional_formatting.add(f"A{R0}:L{last}", FormulaRule(formula=[f"$C{R0}=1"], fill=F_VERDE2))
    # ---- totais (linhas fixas 5 a 12; as linhas 13 a 16 recebem a TIR e o saldo conjunto mais abaixo)
    secao(ws, 4, "TOTAIS DO PORTFÓLIO SELECIONADO", 34)
    tot = [
        ("Negócios selecionados", f"=SUM({S})", "idx", ""),
        ("Investimento total planejado (R$)", f"=SUMPRODUCT({S},$D${R0}:$D${last})", "brl", ""),
        ("Capital próprio necessário (R$)", f"=SUMPRODUCT({S},$E${R0}:$E${last})", "brl", ""),
        ("Reserva do capital dos sócios (R$)", f"={G['capital']}-$C$7", "brl",
         "Negativa = o conjunto não cabe no capital: retire um negócio, implante em fases ou use financiamento (aba Premissas)."),
        ("Sócios dedicados (compare com o número de sócios da aba Premissas)", f"=SUMPRODUCT({S},$F${R0}:$F${last})", "num",
         "Acima do número de sócios = falta gente: contrate gestores ou reduza a dedicação."),
        ("Funcionários no mês 24", f"=SUMPRODUCT({S},$G${R0}:$G${last})", "num", ""),
        ("EBITDA anual no ano 3 (R$)", f"=SUMPRODUCT({S},$H${R0}:$H${last})", "brl", "Depois do pró-labore de mercado dos sócios em cada negócio."),
        ("VPL esperado somado (R$)", f"=SUMPRODUCT({S},$I${R0}:$I${last})", "brl", "Cada negócio descontado pela sua própria TMA."),
    ]
    for i, (rot, f, fmt, nt) in enumerate(tot):
        r = 5 + i
        ws.cell(r, 2, rot).font = font(bold=True)
        formula(ws.cell(r, 3), f, fmt, True, F_OUT)
        if nt:
            nota(ws, r, nt, 4)
    ws.conditional_formatting.add("C8", FormulaRule(formula=["$C$8<0"], fill=F_VERM))
    ws.conditional_formatting.add("C9", FormulaRule(formula=[f"$C$9>{G['n_socios']}"], fill=F_VERM))
    # ---- matrizes de fluxo (base, pessimista e caixa)
    blocos = [("FLUXO DE CAIXA LIVRE DE CADA NEGÓCIO — cenário base, com valor residual (R$)", "B", "fclvr"),
              ("FLUXO DE CAIXA LIVRE DE CADA NEGÓCIO — cenário pessimista, com valor residual (R$)", "P", "fclvr"),
              ("FLUXO DE CAIXA DO ACIONISTA DE CADA NEGÓCIO — cenário base, sem valor residual (R$)", "B", "fca")]
    r = last + 3
    linhas_cons = {}
    c_ini = 3                                        # C = mês 0, D.. = períodos
    r_data = r
    ws.cell(r, 2, "Data do fluxo").font = font(GRAY, italic=True)
    formula(ws.cell(r, c_ini), f"={G['data_inicio']}", "data", fill=F_TOT)
    for j, (tf, _n) in enumerate(PERIODOS):
        formula(ws.cell(r, c_ini + 1 + j), f"=EDATE({G['data_inicio']},{tf})", "data", fill=F_TOT)
    r += 2
    for titulo, s, key in blocos:
        secao(ws, r, titulo, 34)
        ws.cell(r, c_ini, "Mês 0").font = font(bold=True)
        for j in range(len(PERIODOS)):
            x = ws.cell(r, c_ini + 1 + j, ROTULOS[j])
            x.font = font(bold=True)
            x.alignment = alin("center")
        r += 1
        m0 = r
        for i, a in enumerate(abas):
            rr = r + i
            ws.cell(rr, 1, a.c["cod"]).font = font(GRAY)
            ws.cell(rr, 2, a.c["nome"]).font = font(GRAY)
            row = a.blocos[s][key]
            for j in range(len(PERIODOS) + 1):
                formula(ws.cell(rr, c_ini + j), f"={a.sh}!{L(3 + j)}{row}", "brl")
        r += n
        ws.cell(r, 2, "TOTAL DOS SELECIONADOS").font = font(bold=True)
        for j in range(len(PERIODOS) + 1):
            c = L(c_ini + j)
            formula(ws.cell(r, c_ini + j), f"=SUMPRODUCT({S},{c}{m0}:{c}{r - 1})", "brl", True, F_TOT)
        linhas_cons[(s, key)] = r
        r += 2
    cz = L(c_ini + len(PERIODOS))
    datas = f"$C${r_data}:${cz}${r_data}"

    def xirr(rr):
        fl = f"$C${rr}:${cz}${rr}"
        return tir_formula(fl, datas)
    rb, rp, rc = linhas_cons[("B", "fclvr")], linhas_cons[("P", "fclvr")], linhas_cons[("B", "fca")]
    # saldo de caixa conjunto (reserva + caixas iniciais + fluxos do acionista)
    ws.cell(r, 2, "SALDO DE CAIXA CONJUNTO (capital dos sócios menos desembolsos, mais os fluxos do acionista)").font = font(bold=True)
    formula(ws.cell(r, c_ini), f"={G['capital']}+C{rc}", "brl", True, F_OUT)
    for j in range(len(PERIODOS)):
        c, p = L(c_ini + 1 + j), L(c_ini + j)
        formula(ws.cell(r, c_ini + 1 + j), f"={p}{r}+{c}{rc}", "brl", True, F_OUT)
    r_saldo = r
    extra = [
        ("TIR real do portfólio — cenário base", xirr(rb), "pct", "Sobre o fluxo de caixa livre conjunto, com valor residual."),
        ("TIR real do portfólio — cenário pessimista em todos ao mesmo tempo", xirr(rp), "pct", "Teste de estresse: todos os negócios no pessimista."),
        ("Menor saldo de caixa conjunto (R$)", f"=MIN($C${r_saldo}:${cz}${r_saldo})", "brl", "Negativo = o conjunto precisa de mais capital ou de financiamento em algum momento."),
        ("Mês do menor saldo", f"=INDEX($C${r_data}:${cz}${r_data},MATCH(MIN($C${r_saldo}:${cz}${r_saldo}),$C${r_saldo}:${cz}${r_saldo},0))", "data", ""),
    ]
    for i, (rot, f, fmt, nt) in enumerate(extra):
        rr = 5 + len(tot) + i
        ws.cell(rr, 2, rot).font = font(bold=True)
        formula(ws.cell(rr, 3), f, fmt, True, F_OUT)
        if nt:
            nota(ws, rr, nt, 4)
    ws.freeze_panes = ws.cell(R0, 3)
    ws.sheet_view.zoomScale = 85
    ws.pf = dict(R0=R0, last=last, tot_row0=5, saldo=r_saldo, rb=rb, rp=rp, rc=rc, data=r_data)
    return ws


# ------------------------------------------------------------------ Sinergias
def build_sinergias(wb, abas):
    ws = wb.create_sheet("Sinergias")
    faixa_titulo(ws, "SINERGIAS — negócios que podem formar um mesmo grupo empresarial",
                 "Grupos que compartilham administração, comercial, tecnologia, frota e gente. Os números de cada negócio vêm das abas BC.", 12)
    ws.column_dimensions["A"].width = 30
    ws.column_dimensions["B"].width = 52
    for c in range(3, 13):
        ws.column_dimensions[L(c)].width = 15
    ws.column_dimensions["B"].width = 70
    por_cod = {a.c["cod"]: (i, a) for i, a in enumerate(abas)}
    grupos = getattr(conteudo, "GRUPOS", []) if conteudo else []
    r = 4
    for g in grupos:
        secao(ws, r, g["nome"], 12)
        r += 1
        for rot, k in (("Tese do grupo", "tese"), ("O que compartilham", "compartilham"), ("Economia e ganho estimados", "economia"),
                       ("Ordem de implantação", "ordem"), ("Riscos do agrupamento", "riscos")):
            if not g.get(k):
                continue
            ws.cell(r, 1, rot).font = font(bold=True)
            ws.cell(r, 1).alignment = alin(None, "top")
            y = ws.cell(r, 2, g[k])
            y.font = font()
            y.alignment = alin(None, "top", True)
            ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=11)
            ws.row_dimensions[r].height = max(15, 13.2 * (1 + len(g[k]) // 170))
            r += 1
        cab_colunas(ws, r, ["Código", "Negócio", "Investimento total (R$)", "Sócios dedicados", "Funcionários (mês 24)", "EBITDA mensal estabilizado (R$)",
                            "TIR real base", "VPL esperado (R$)", "Nota geral", "Veredito", "Estrutura fixa + pró-labore no ano 3 (R$/ano)"], altura=42)
        r += 1
        m0 = r
        for cod in g["negocios"]:
            if cod not in por_cod:
                continue
            i, a = por_cod[cod]
            pr = PR0 + i
            x = ws.cell(r, 1, cod)
            x.hyperlink = f"#{a.sh}!A1"
            x.font = font(LINK, underline="single")
            ws.cell(r, 2, a.c["nome"]).font = font()
            for j, (t, fmt) in enumerate((("Investimento total (R$)", "brl"), ("Sócios dedicados", "num"), ("Funcionários (mês 24)", "num"),
                                          ("EBITDA mensal estabilizado (R$)", "brl"), ("TIR real base", "pct"), ("VPL esperado (R$)", "brl"),
                                          ("Nota geral (0-100)", "num"), ("Veredito", "gen"))):
                formula(ws.cell(r, 3 + j), f"=Dashboard!${cl(t)}${pr}", fmt)
            a3, B = L(CANOS[0]), a.blocos["B"]
            formula(ws.cell(r, 11), f"=-({a.sh}!${a3}${B['fix']}+{a.sh}!${a3}${B['prol']})", "brl")
            r += 1
        m1 = r - 1
        ws.cell(r, 2, "Total do grupo (soma simples, antes das economias)").font = font(bold=True)
        for j in (0, 1, 2, 3, 5, 8):
            c = L(3 + j)
            formula(ws.cell(r, 3 + j), f"=SUM({c}{m0}:{c}{m1})", "brl" if j in (0, 3, 5, 8) else "num", True, F_TOT)
        rt = r
        r += 2
        # ---- economia de estrutura compartilhada (estimativa com premissa editável)
        ws.cell(r, 2, "ECONOMIA DE ESTRUTURA COMPARTILHADA (estimativa)").font = font(bold=True)
        r += 1
        linhas = [
            ("Parcela da estrutura fixa e do pró-labore evitada do segundo negócio em diante (premissa editável)", g.get("pct_sinergia", 0.20), "pct",
             "PREMISSA: aluguel, contabilidade, sistemas, veículo de apoio, gestão e venda deixam de ser duplicados. Não há medição local; teste entre 10% e 30%."),
            ("Estrutura do maior negócio do grupo, mantida inteira (R$/ano)", f"=MAX($K${m0}:$K${m1})", "brl", ""),
            ("Economia anual estimada (R$/ano)", None, "brl", "Parcela × (estrutura total do grupo − estrutura do maior negócio)."),
            ("EBITDA anual do grupo no ano 3, soma simples (R$/ano)", f"=$F${rt}*12", "brl", "Cada negócio já paga pró-labore de mercado aos sócios que trabalham nele."),
            ("EBITDA anual do grupo com a economia (R$/ano)", None, "brl", ""),
            ("Investimento conjunto, soma simples (R$)", f"=$C${rt}", "brl", "A soma simples superestima: os vales de caixa não coincidem e parte da estrutura é uma só. Use a aba Portfolio para o caixa conjunto."),
            ("Cabe no capital dos sócios?", None, "gen", ""),
        ]
        pos = {}
        for i, (rot, f, fmt, obs) in enumerate(linhas):
            rr = r + i
            pos[i] = rr
            ws.cell(rr, 2, rot).font = font()
            if i == 0:
                entrada(ws.cell(rr, 3), f, "pct", True)
            elif f is not None:
                formula(ws.cell(rr, 3), f, fmt)
            if obs:
                y = ws.cell(rr, 4, obs)
                y.font = font(GRAY, italic=True, size=9)
        formula(ws.cell(pos[2], 3), f"=$C${pos[0]}*($K${rt}-$C${pos[1]})", "brl", True, F_OUT)
        formula(ws.cell(pos[4], 3), f"=$C${pos[3]}+$C${pos[2]}", "brl", True, F_OUT)
        formula(ws.cell(pos[6], 3), f'=IF($C${pos[5]}<={G["capital"]},"Sim","Não: implantar em fases ou financiar")', "gen", True)
        r += len(linhas) + 2
    return ws


# ------------------------------------------------------------------ Longlist, Fontes, Checks, Instruções
def build_longlist(wb):
    ws = wb.create_sheet("Longlist")
    faixa_titulo(ws, "LONGLIST — todas as ideias avaliadas na etapa de pesquisa e por que entraram ou não na planilha",
                 "A triagem usou os dossiês de pesquisa (pasta 'pesquisa' do repositório). Vereditos da pesquisa: FORTE, MÉDIO ou FRACO.", 6)
    for c, w in zip("ABCDEF", (5, 52, 26, 16, 14, 120)):
        ws.column_dimensions[c].width = w
    cab_colunas(ws, 4, ["#", "Ideia avaliada", "Grupo", "Veredito da pesquisa", "Decisão", "Motivo"])
    itens = getattr(conteudo, "LONGLIST", []) if conteudo else []
    for i, it in enumerate(itens):
        r = 5 + i
        ws.cell(r, 1, i + 1).font = font(GRAY)
        ws.cell(r, 2, it[0]).font = font()
        ws.cell(r, 3, it[1]).font = font(GRAY)
        ws.cell(r, 4, it[2]).font = font()
        x = ws.cell(r, 5, it[3])
        x.font = font(bold=True)
        if it[3].startswith("BC"):
            x.fill = F_VERDE2
        y = ws.cell(r, 6, it[4])
        y.font = font()
        y.alignment = alin(None, "top", True)
        ws.row_dimensions[r].height = max(15, 13.2 * (1 + len(it[4]) // 125))
    ws.freeze_panes = "A5"
    return ws


def build_fontes(wb, abas):
    ws = wb.create_sheet("Fontes")
    faixa_titulo(ws, "FONTES — evidências usadas em cada business case", "Clique no link para abrir. Confiança: alta = dado oficial ou documento; média = imprensa/associação; baixa = anúncio, blog ou estimativa.", 5)
    for c, w in zip("ABCDE", (9, 44, 80, 80, 12)):
        ws.column_dimensions[c].width = w
    cab_colunas(ws, 4, ["Código", "Negócio", "O que a fonte informa", "Link", "Confiança"])
    r = 5
    for a in abas:
        for f in a.c["fontes"]:
            ws.cell(r, 1, a.c["cod"]).font = font(GRAY)
            ws.cell(r, 2, a.c["nome"]).font = font(GRAY)
            ws.cell(r, 3, f[0]).font = font()
            x = ws.cell(r, 4, f[1])
            if f[1] and f[1].startswith("http"):
                x.hyperlink = f[1]
                x.font = font(LINK, underline="single")
            ws.cell(r, 5, f[2] if len(f) > 2 else "").font = font(GRAY)
            r += 1
    gerais = getattr(conteudo, "FONTES_GERAIS", []) if conteudo else []
    for f in gerais:
        ws.cell(r, 1, "Geral").font = font(GRAY)
        ws.cell(r, 2, "Premissas globais e contexto").font = font(GRAY)
        ws.cell(r, 3, f[0]).font = font()
        x = ws.cell(r, 4, f[1])
        if f[1].startswith("http"):
            x.hyperlink = f[1]
            x.font = font(LINK, underline="single")
        ws.cell(r, 5, f[2] if len(f) > 2 else "").font = font(GRAY)
        r += 1
    ws.freeze_panes = "A5"
    return ws


def build_checks(wb, abas):
    ws = wb.create_sheet("Checks")
    faixa_titulo(ws, "CHECKS — integridade do modelo e alertas de premissa",
                 "ERRO = fórmula ou integridade quebrada (corrigir). ALERTA = premissa a revisar (ex.: capital de giro insuficiente, receita acima do Simples).", 6)
    ws.column_dimensions["A"].width = 12
    ws.column_dimensions["B"].width = 60
    for c in "CDEF":
        ws.column_dimensions[c].width = 18
    n = len(abas)
    ws.cell(4, 1, "Resumo").font = font(bold=True)
    formula(ws.cell(4, 2), f'=IF(COUNTIF($C$12:$C${11 + n},"ERRO")+COUNTIF($C$6:$C$9,"ERRO")>0,"HÁ ERROS",IF(COUNTIF($C$12:$C${11 + n},"ALERTA")'
                           f'+COUNTIF($C$6:$C$9,"ALERTA")>0,"OK COM ALERTAS","TUDO OK"))', "gen", True, F_OUT)
    secao(ws, 5, "CHECKS GLOBAIS", 6)
    glob = [("Pesos do ranking somam 100%", f'=IF(ABS(Dashboard!$C${11 + len(PESOS)}-1)<0.0001,"OK","ERRO")'),
            ("Probabilidades dos cenários somam 100%", f'=IF(ABS({G["prob_p"]}+{G["prob_b"]}+{G["prob_o"]}-1)<0.0001,"OK","ERRO")'),
            ("Portfólio selecionado cabe no capital dos sócios", '=IF(Portfolio!$C$8>=0,"OK","ALERTA")'),
            ("Portfólio selecionado cabe no tempo dos sócios", f'=IF(Portfolio!$C$9<={G["n_socios"]},"OK","ALERTA")')]
    for i, (rot, f) in enumerate(glob):
        ws.cell(6 + i, 2, rot).font = font()
        formula(ws.cell(6 + i, 3), f, "gen", True)
    secao(ws, 10, "POR ABA DE NEGÓCIO", 6)
    cab_colunas(ws, 11, ["Código", "Negócio", "Status", "Nº de ERRO", "Nº de ALERTA"])
    for i, a in enumerate(abas):
        r = 12 + i
        x = ws.cell(r, 1, a.c["cod"])
        x.hyperlink = f"#{a.sh}!A1"
        x.font = font(LINK, underline="single")
        ws.cell(r, 2, a.c["nome"]).font = font()
        formula(ws.cell(r, 4), f'=COUNTIF({a.sh}!{a.check_range},"ERRO")', "int")
        formula(ws.cell(r, 5), f'=COUNTIF({a.sh}!{a.check_range},"ALERTA")', "int")
        formula(ws.cell(r, 3), f'=IF(D{r}>0,"ERRO",IF(E{r}>0,"ALERTA","OK"))', "gen", True)
    for rng, c0 in ((f"C12:C{11 + n}", "C12"), ("C6:C9", "C6")):
        ws.conditional_formatting.add(rng, FormulaRule(formula=[f'{c0}="ERRO"'], fill=F_VERM))
        ws.conditional_formatting.add(rng, FormulaRule(formula=[f'{c0}="ALERTA"'], fill=F_AMAR))
        ws.conditional_formatting.add(rng, FormulaRule(formula=[f'{c0}="OK"'], fill=F_VERDE))
    ws.freeze_panes = "A12"
    return ws


def build_instrucoes(wb):
    ws = wb.create_sheet("Instrucoes")
    faixa_titulo(ws, "INSTRUÇÕES, METODOLOGIA E LIMITES DO ESTUDO", "Leia uma vez antes da reunião.", 1)
    textos = getattr(conteudo, "INSTRUCOES", []) if conteudo else []
    r = 4
    for kind, t in textos:
        if kind == "h":
            r += 1
            secao(ws, r, t, 1)
        else:
            x = ws.cell(r, 1, t)
            x.font = font()
            x.alignment = alin(None, "top", True)
            ws.row_dimensions[r].height = 14 * (1 + len(t) // 165)
        r += 1
    ws.column_dimensions["A"].width = 170
    return ws


def build(wb, abas, casos):
    build_dashboard(wb, abas)
    build_portfolio(wb, abas)
    build_sinergias(wb, abas)
    build_longlist(wb)
    build_fontes(wb, abas)
    build_checks(wb, abas)
    build_instrucoes(wb)
    return ["Dashboard", "Portfolio", "Sinergias", "Instrucoes", "Premissas", "Checks", "Longlist", "Fontes"] + [a.c["aba"] for a in abas]
