# -*- coding: utf-8 -*-
"""Auditoria independente da planilha (não usa motor.py nem os módulos do gerador: só lê as células).

Uso:  python3 auditar.py <planilha_com_formulas.xlsx> <planilha_recalculada.xlsx>

A planilha recalculada é a mesma planilha depois de aberta e salva no LibreOffice ou no Excel (valores em cache).
O script refaz, a partir das células, as contas que a planilha diz fazer:
  1. identidades contábeis linha a linha nos 9 blocos de cada aba (receita, tributos, margens, EBITDA, EBIT, lucro, capital de giro, fluxos e caixa);
  2. colunas de resumo anual = soma (fluxos) ou saldo final (estoques) dos períodos;
  3. VPL, TIR, paybacks, exposição de caixa, margens, ROI, VPL esperado e veredito do painel, recalculados em Python;
  4. referências entre abas: cada célula do Dashboard e do Portfolio aponta para a aba do próprio negócio e traz o mesmo valor;
  5. nota e ranking geral refeitos a partir da tabela de pesos e mínimos; rankings temáticos ordenados e coerentes com o comparativo;
  6. varredura geral: células com erro, referências a abas inexistentes, números digitados dentro das projeções e fórmulas que mudam de padrão entre colunas.
"""
import datetime
import re
import sys
import warnings
from collections import Counter, defaultdict

from openpyxl import load_workbook
from openpyxl.formula.translate import Translator
from openpyxl.utils import get_column_letter as L

warnings.filterwarnings("ignore")

C0, CM, CY = 3, list(range(4, 28)), [28, 29, 30]
CP = CM + CY                    # 27 períodos: M1..M24, anos 3, 4, 5
TODOS = [C0] + CP
CRES, CTOT = [32, 33, 34, 35, 36], 37
ANOS = [CM[:12], CM[12:], [28], [29], [30]]

PREFIXOS = [
    ("Fator de volume", "fator"), ("Ajuste da equipe", "aj"), ("RECEITA BRUTA", "rec"), ("Alíquota efetiva", "aliq"),
    ("(−) Tributos sobre a receita", "imp"), ("RECEITA LÍQUIDA", "rl"), ("(−) Custos variáveis totais", "cv"), ("Custos estocáveis", "cve"),
    ("MARGEM DE CONTRIBUIÇÃO", "mc"), ("Margem de contribuição (%", "mcp"), ("(−) Custos fixos (exceto pessoal)", "fix"),
    ("(−) Folha de funcionários", "folha"), ("(−) Pró-labore dos sócios", "prol"), ("Margem EBITDA", "mg"), ("(−) Depreciação", "dep"),
    ("(−) Resultado financeiro", "juros"), ("(−) IRPJ e CSLL", "irpj"), ("LUCRO LÍQUIDO", "ll"), ("Necessidade de capital de giro (saldo)", "ncg"),
    ("(−) Variação da necessidade", "dncg"), ("(−) Investimentos", "capex"), ("FLUXO DE CAIXA LIVRE DO PROJETO", "fcl"),
    ("(+) Valor residual", "vr"), ("Fluxo de caixa livre com valor residual", "fclvr"), ("Fluxo de caixa livre acumulado", "acum"),
    ("Payback simples (auxiliar)", "pbs"), ("Fator de desconto", "fd"), ("Fluxo de caixa livre descontado", "fcld"),
    ("Fluxo descontado acumulado", "acumd"), ("Payback descontado (auxiliar)", "pbd"), ("Saldo devedor", "div"), ("(−) Amortização", "amo"),
    ("FLUXO DE CAIXA DO ACIONISTA", "fca"), ("Fluxo do acionista com valor residual", "fcavr"), ("SALDO DE CAIXA", "caixa"),
    ("Funcionários (nº", "hc"),
]
FLUXOS = ["rec", "imp", "rl", "cv", "mc", "fix", "folha", "prol", "ebitda", "dep", "ebit", "juros", "irpj", "ll", "dncg", "fcl"]
ESTOQUES = ["ncg", "caixa", "acum", "hc"]


class Auditoria:
    def __init__(self):
        self.n = Counter()              # comparações por grupo
        self.falhas = defaultdict(list)
        self.maxdif = defaultdict(float)
        self.avisos = defaultdict(list)

    def igual(self, grupo, onde, a, b, tol_rel=1e-7, tol_abs=0.02):
        self.n[grupo] += 1
        if isinstance(a, str) or isinstance(b, str):
            if str(a) != str(b):
                self.falhas[grupo].append(f"{onde}: '{a}' ≠ '{b}'")
            return
        a, b = float(a or 0), float(b or 0)
        d = abs(a - b)
        esc = max(abs(a), abs(b), 1.0)
        self.maxdif[grupo] = max(self.maxdif[grupo], d / esc)
        if d > tol_abs and d / esc > tol_rel:
            self.falhas[grupo].append(f"{onde}: planilha {a:,.6f} × auditoria {b:,.6f}")

    def falha(self, grupo, msg):
        self.n[grupo] += 1
        self.falhas[grupo].append(msg)

    def ok(self, grupo):
        self.n[grupo] += 1


def num(x):
    return float(x) if isinstance(x, (int, float)) and not isinstance(x, bool) else 0.0


def blocos_da_aba(ws):
    """Localiza os blocos de projeção: {nome: {chave: linha}}."""
    out = {}
    r, fim = 1, ws.max_row
    while r <= fim:
        a = ws.cell(r, 1).value
        nome = None
        if isinstance(a, str):
            if a.startswith("5.8 PROJEÇÃO FINANCEIRA"):
                nome = "B"
            elif a.startswith("PROJEÇÃO — CENÁRIO PESSIMISTA"):
                nome = "P"
            elif a.startswith("PROJEÇÃO — CENÁRIO OTIMISTA"):
                nome = "O"
            elif a.startswith("TORNADO — "):
                nome = "T:" + a.split("—", 1)[1].strip()
        if nome and ws.cell(r, C0).value == "Mês 0":
            m = {"_titulo": r, "vol": [], "pre": [], "reci": [], "cvk": []}
            rr = r + 1
            while rr <= fim and isinstance(ws.cell(rr, 1).value, str):
                t = ws.cell(rr, 1).value
                if t.startswith("Volume — "):
                    m["vol"].append(rr)
                elif t.startswith("Preço / ticket médio — "):
                    m["pre"].append(rr)
                elif t.startswith("Receita — "):
                    m["reci"].append(rr)
                elif t == "EBITDA":
                    m["ebitda"] = rr
                elif t == "EBIT":
                    m["ebit"] = rr
                else:
                    for pref, k in PREFIXOS:
                        if t.startswith(pref):
                            m[k] = rr
                            break
                    else:
                        if t.startswith("(−) ") and "rl" in m and "cv" not in m:
                            m["cvk"].append(rr)
                rr += 1
            m["_fim"] = rr - 1
            out[nome] = m
            r = rr
        else:
            r += 1
    return out


def linha_por_rotulo(ws, texto, r0=1, r1=None, exato=False):
    for r in range(r0, (r1 or ws.max_row) + 1):
        v = ws.cell(r, 1).value
        if isinstance(v, str) and (v == texto if exato else v.startswith(texto)):
            return r
    return None


def xnpv(taxa, fluxos, datas):
    d0 = datas[0]
    return sum(f / (1.0 + taxa) ** ((d - d0).days / 365.0) for f, d in zip(fluxos, datas))


def raizes_xirr(fluxos, datas, lo=-0.95, hi=20.0):
    """Todas as raízes do VPL em (lo, hi], por varredura e bisseção."""
    pts = [lo + 1e-9] + [lo + (hi - lo) * (i / 4000.0) ** 2.2 for i in range(1, 4001)]
    vals = [xnpv(p, fluxos, datas) for p in pts]
    rz = []
    for i in range(len(pts) - 1):
        a, b, fa, fb = pts[i], pts[i + 1], vals[i], vals[i + 1]
        if fa == 0:
            rz.append(a)
        elif fa * fb < 0:
            for _ in range(200):
                m = 0.5 * (a + b)
                fm = xnpv(m, fluxos, datas)
                if fa * fm <= 0:
                    b, fb = m, fm
                else:
                    a, fa = m, fm
            rz.append(0.5 * (a + b))
    return rz


def payback(acum, meses_fim, meses_per):
    """Primeiro cruzamento de negativo para não negativo, com interpolação linear dentro do período."""
    for i in range(1, len(acum)):
        if acum[i - 1] < 0 <= acum[i]:
            return meses_fim[i - 1] + (-acum[i - 1]) / (acum[i] - acum[i - 1]) * meses_per[i]
    return None


def auditar_aba(A, wsv, wsf, tesouro, probs):
    nm = wsv.title
    blocos = blocos_da_aba(wsv)
    for obrig in ("B", "P", "O"):
        if obrig not in blocos:
            A.falha("estrutura", f"{nm}: bloco {obrig} não encontrado")
            return None
    A.n["blocos"] += len(blocos)
    r_data = linha_por_rotulo(wsv, "Data do fluxo de caixa")
    r_mfim = linha_por_rotulo(wsv, "Mês acumulado no fim do período")
    r_mper = linha_por_rotulo(wsv, "Meses no período")
    datas = [wsv.cell(r_data, c).value for c in TODOS]
    if not all(isinstance(d, (datetime.datetime, datetime.date)) for d in datas):
        A.falha("estrutura", f"{nm}: datas do fluxo ausentes")
        return None
    mfim = [num(wsv.cell(r_mfim, c).value) for c in TODOS]
    mper = [0.0] + [num(wsv.cell(r_mper, c).value) for c in CP]
    A.igual("calendário", f"{nm} último mês", mfim[-1], 60)
    A.igual("calendário", f"{nm} soma dos meses", sum(mper), 60)

    def V(m, k, c):
        return num(wsv.cell(m[k], c).value) if k in m else 0.0

    # ---- painel
    r_pan = linha_por_rotulo(wsv, "PAINEL DE INDICADORES")
    pan = {}
    for r in range(r_pan + 1, r_pan + 40):
        t = wsv.cell(r, 1).value
        if isinstance(t, str):
            pan[t] = r
        elif t is None and r > r_pan + 5:
            break

    def P(rot, cen):
        r = next((rr for t, rr in pan.items() if t.startswith(rot)), None)
        return wsv.cell(r, {"P": 3, "B": 4, "O": 5}[cen]).value if r else None

    res = {}
    for nome, m in blocos.items():
        completo = nome in ("B", "P", "O")
        tag = f"{nm}[{nome}]"
        for j, c in enumerate(CP):
            col = L(c)
            ant = TODOS[j]                       # coluna do período anterior
            # receita
            if m["reci"]:
                A.igual("receita = Σ linhas", f"{tag} {col}", V(m, "rec", c), sum(num(wsv.cell(r, c).value) for r in m["reci"]))
                if completo and len(m["vol"]) == len(m["reci"]) == len(m["pre"]):
                    for rv, rp, rr in zip(m["vol"], m["pre"], m["reci"]):
                        A.igual("receita = volume × preço", f"{tag} {col}{rr}", num(wsv.cell(rr, c).value),
                                num(wsv.cell(rv, c).value) * num(wsv.cell(rp, c).value))
            if "aliq" in m:
                A.igual("tributos = receita × alíquota", f"{tag} {col}", V(m, "imp", c), -V(m, "rec", c) * V(m, "aliq", c))
            if completo:
                A.igual("receita líquida", f"{tag} {col}", V(m, "rl", c), V(m, "rec", c) + V(m, "imp", c))
                A.igual("custos variáveis = Σ linhas", f"{tag} {col}", V(m, "cv", c), sum(num(wsv.cell(r, c).value) for r in m["cvk"]))
                A.igual("margem de contribuição", f"{tag} {col}", V(m, "mc", c), V(m, "rl", c) + V(m, "cv", c))
                if V(m, "rec", c) > 0:
                    A.igual("margem de contribuição %", f"{tag} {col}", V(m, "mcp", c), V(m, "mc", c) / V(m, "rec", c), tol_abs=1e-9)
                    A.igual("margem EBITDA %", f"{tag} {col}", V(m, "mg", c), V(m, "ebitda", c) / V(m, "rec", c), tol_abs=1e-9)
                A.igual("EBIT = EBITDA − depreciação", f"{tag} {col}", V(m, "ebit", c), V(m, "ebitda", c) + V(m, "dep", c))
                A.igual("lucro líquido", f"{tag} {col}", V(m, "ll", c), V(m, "ebit", c) + V(m, "juros", c) + V(m, "irpj", c))
                A.igual("fluxo com valor residual", f"{tag} {col}", V(m, "fclvr", c), V(m, "fcl", c) + V(m, "vr", c))
                A.igual("fluxo acumulado", f"{tag} {col}", V(m, "acum", c), V(m, "acum", ant) + V(m, "fcl", c))
                A.igual("fluxo descontado", f"{tag} {col}", V(m, "fcld", c), V(m, "fcl", c) * V(m, "fd", c))
                A.igual("descontado acumulado", f"{tag} {col}", V(m, "acumd", c), V(m, "acumd", ant) + V(m, "fcld", c))
                A.igual("saldo devedor", f"{tag} {col}", V(m, "div", c), V(m, "div", ant) + V(m, "amo", c))
                A.igual("fluxo do acionista", f"{tag} {col}", V(m, "fca", c), V(m, "fcl", c) + V(m, "juros", c) + V(m, "amo", c))
                A.igual("caixa(t) = caixa(t−1) + fluxo do acionista", f"{tag} {col}", V(m, "caixa", c), V(m, "caixa", ant) + V(m, "fca", c))
            A.igual("EBITDA", f"{tag} {col}", V(m, "ebitda", c),
                    V(m, "rec", c) + V(m, "imp", c) + V(m, "cv", c) + V(m, "fix", c) + V(m, "folha", c) + V(m, "prol", c))
            A.igual("variação do capital de giro", f"{tag} {col}", V(m, "dncg", c), -(V(m, "ncg", c) - V(m, "ncg", ant)))
            A.igual("FCL = EBITDA − IR − Δgiro − investimentos", f"{tag} {col}", V(m, "fcl", c),
                    V(m, "ebitda", c) + V(m, "irpj", c) + V(m, "dncg", c) + V(m, "capex", c))
        A.igual("FCL do mês 0 = investimento inicial", tag, V(m, "fcl", C0), V(m, "capex", C0))
        # sinais
        for k in ("imp", "cv", "fix", "folha", "prol", "dep", "amo"):
            if k in m and any(V(m, k, c) > 0.005 for c in CP):
                A.falha("sinais", f"{tag}: linha '{k}' com valor positivo (custos devem ser negativos)")
            else:
                A.ok("sinais")
        if any(V(m, "rec", c) < -0.005 for c in CP):
            A.falha("sinais", f"{tag}: receita negativa")
        if not completo:
            continue
        # resumo anual do bloco (colunas à direita)
        for k in FLUXOS:
            if k in m:
                for a, cols in enumerate(ANOS):
                    if isinstance(wsv.cell(m[k], CRES[a]).value, (int, float)):
                        A.igual("coluna anual = soma dos períodos", f"{tag} {k} ano {a + 1}", V(m, k, CRES[a]), sum(V(m, k, c) for c in cols))
                if isinstance(wsv.cell(m[k], CTOT).value, (int, float)):
                    tot = sum(V(m, k, c) for c in CP)
                    alt = tot + V(m, k, C0)
                    v = V(m, k, CTOT)
                    A.igual("coluna 5 anos = soma", f"{tag} {k}", v, tot if abs(v - tot) <= abs(v - alt) else alt)
        for k in ESTOQUES:
            if k in m:
                for a, cols in enumerate(ANOS):
                    if isinstance(wsv.cell(m[k], CRES[a]).value, (int, float)):
                        A.igual("coluna anual = saldo final", f"{tag} {k} ano {a + 1}", V(m, k, CRES[a]), V(m, k, cols[-1]))
        # indicadores do painel refeitos
        tma = num(P("Taxa de desconto real", nome))
        fl = [V(m, "fclvr", c) for c in TODOS]
        for j, c in enumerate(TODOS):
            A.igual("fator de desconto", f"{tag} {L(c)}", V(m, "fd", c), (1 + tma) ** (-(datas[j] - datas[0]).days / 365.0), tol_abs=1e-9)
        vpl = xnpv(tma, fl, datas)
        A.igual("Σ fluxo descontado + residual descontado = VPL", tag, V(m, "acumd", CY[-1]) + V(m, "vr", CY[-1]) * V(m, "fd", CY[-1]), vpl, tol_abs=0.5)
        A.igual("VPL", tag, P("VPL (com valor residual)", nome), vpl, tol_abs=0.5)
        tir_p = P("TIR real (com valor residual)", nome)
        rz = raizes_xirr(fl, datas)
        if isinstance(tir_p, (int, float)):
            A.igual("TIR zera o VPL", tag, xnpv(tir_p, fl, datas) / max(1.0, sum(abs(x) for x in fl)), 0.0, tol_abs=1e-6)
            if rz:
                A.igual("TIR", tag, tir_p, min(rz, key=lambda x: abs(x - tir_p)), tol_abs=1e-6)
                if len(rz) > 1:
                    A.avisos["TIR"].append(f"{tag}: {len(rz)} raízes ({', '.join(f'{x:.1%}' for x in rz)}); a planilha mostra {tir_p:.1%}")
            else:
                A.falha("TIR", f"{tag}: planilha mostra {tir_p:.4f} e a auditoria não acha raiz")
        else:
            A.n["TIR n/d"] += 1
            if rz:
                A.avisos["TIR"].append(f"{tag}: planilha mostra '{tir_p}', mas existe raiz em {rz[0]:.1%}")
        ac = [V(m, "acum", c) for c in TODOS]
        acd = [V(m, "acumd", c) for c in TODOS]
        for rot, serie in (("Payback simples", ac), ("Payback descontado", acd)):
            pb, pp = payback(serie, mfim, mper), P(rot, nome)
            if pb is None:
                A.igual("payback", f"{tag} {rot}", pp, "> 60")
            else:
                A.igual("payback", f"{tag} {rot}", pp, pb, tol_abs=1e-6)
        A.igual("exposição máxima de caixa", tag, P("Exposição máxima de caixa", nome), -min(0.0, min(ac)))
        inv = num(P("Investimento total planejado", nome))
        A.igual("ROI 5 anos", tag, P("ROI acumulado em 5 anos", nome), sum(V(m, "fcl", c) for c in TODOS) / inv, tol_abs=1e-9)
        A.igual("FCL acumulado anos 1-5", tag, P("Fluxo de caixa livre acumulado nos anos 1 a 5", nome), sum(V(m, "fcl", c) for c in CP))
        A.igual("receita mensal estabilizada", tag, P("Receita bruta mensal estabilizada", nome), V(m, "rec", 28) / 12)
        A.igual("EBITDA mensal estabilizado", tag, P("EBITDA mensal estabilizado", nome), V(m, "ebitda", 28) / 12)
        if V(m, "rec", 28) > 0:
            A.igual("margem EBITDA ano 3", tag, P("Margem EBITDA (ano 3)", nome), V(m, "ebitda", 28) / V(m, "rec", 28), tol_abs=1e-9)
            A.igual("margem de contribuição ano 3", tag, P("Margem de contribuição (ano 3", nome), V(m, "mc", 28) / V(m, "rec", 28), tol_abs=1e-9)
        A.igual("lucro líquido mensal ano 3", tag, P("Lucro líquido mensal", nome), V(m, "ll", 28) / 12)
        A.igual("desembolso inicial", tag, P("Desembolso inicial", nome), -V(m, "fcl", C0))
        A.igual("aporte adicional", tag, P("Aporte adicional necessário", nome), max(0.0, -min(V(m, "caixa", c) for c in TODOS)))
        A.igual("funcionários no mês 24", tag, P("Funcionários no mês 24", nome), V(m, "hc", 27))
        res[nome] = dict(vpl=vpl, tir=tir_p, m=m)
    # VPL esperado e veredito
    esp = probs[0] * res["P"]["vpl"] + probs[1] * res["B"]["vpl"] + probs[2] * res["O"]["vpl"]
    A.igual("VPL esperado", nm, P("VPL esperado", "B"), esp, tol_abs=0.5)
    tma = num(P("Taxa de desconto real", "B"))
    tb = res["B"]["tir"]
    if res["B"]["vpl"] > 0 and res["P"]["vpl"] > 0:
        ver = "ATRATIVO"
    elif res["B"]["vpl"] > 0:
        ver = "ATRATIVO COM RISCO"
    elif isinstance(tb, (int, float)) and tb >= tesouro:
        ver = "MARGINAL"
    else:
        ver = "NÃO ATRATIVO"
    A.igual("veredito", nm, P("Veredito", "B"), ver)
    if isinstance(tb, (int, float)):
        if (res["B"]["vpl"] > 0) != (tb > tma):
            A.falha("coerência VPL × TIR", f"{nm}: VPL {res['B']['vpl']:,.0f} e TIR {tb:.3f} contra TMA {tma:.3f}")
        else:
            A.ok("coerência VPL × TIR")
    # resumo anual do topo
    r_res = linha_por_rotulo(wsv, "RESUMO ANUAL")
    mB = blocos["B"]
    mapa = [("Receita bruta", "rec", 1, "f"), ("Receita líquida", "rl", 1, "f"), ("EBITDA (após pró-labore)", "ebitda", 1, "f"),
            ("Lucro líquido", "ll", 1, "f"), ("Saldo de caixa no fim do ano", "caixa", 1, "e"), ("Pró-labore pago aos sócios", "prol", -1, "f"),
            ("Folha de funcionários com encargos", "folha", -1, "f"), ("Funcionários no fim do ano", "hc", 1, "e"),
            ("Capital de giro em uso no fim do ano", "ncg", 1, "e")]
    for rot, k, sinal, tipo in mapa:
        r = linha_por_rotulo(wsv, rot, r_res, r_res + 16)
        if r is None:
            A.falha("resumo anual do topo", f"{nm}: linha '{rot}' não encontrada")
            continue
        for a, cols in enumerate(ANOS):
            ref = sum(V(mB, k, c) for c in cols) if tipo == "f" else V(mB, k, cols[-1])
            A.igual("resumo anual do topo", f"{nm} {rot} ano {a + 1}", wsv.cell(r, 3 + a).value, sinal * ref)
    # tornado: variação do VPL de cada choque
    r_tor = linha_por_rotulo(wsv, "7.2 Tornado")
    if r_tor:
        for nome, m in blocos.items():
            if not nome.startswith("T:"):
                continue
            fl = [V(m, "fclvr", c) if "fclvr" in m else V(m, "fcl", c) + V(m, "vr", c) for c in TODOS]
            v = xnpv(tma, fl, datas)
            alvo = nome[2:]
            r = next((rr for rr in range(r_tor + 1, r_tor + 12) if isinstance(wsv.cell(rr, 1).value, str) and wsv.cell(rr, 1).value.startswith(alvo)), None)
            if r is None:
                A.falha("tornado", f"{nm}: linha '{alvo}' não encontrada")
                continue
            achou = any(isinstance(wsv.cell(r, c).value, (int, float)) and abs(wsv.cell(r, c).value - (v - res["B"]["vpl"])) <= max(1.0, 1e-6 * abs(v))
                        for c in range(2, 9))
            if achou:
                A.ok("tornado")
            else:
                A.falha("tornado", f"{nm} '{alvo}': variação de VPL recalculada {v - res['B']['vpl']:,.0f} não aparece na linha")
    # fórmulas: padrão entre colunas e números digitados
    for nome, m in blocos.items():
        for r in range(m["_titulo"] + 1, m["_fim"] + 1):
            base_m, base_y = wsf.cell(r, CM[1]).value, wsf.cell(r, CY[0]).value
            for c in CP:
                f = wsf.cell(r, c).value
                if f is None:
                    continue
                if f == 0 and str(wsv.cell(r, 1).value).startswith("Custos estocáveis"):
                    A.ok("número digitado na projeção")          # zero estrutural: o negócio não tem custo estocável
                elif not (isinstance(f, str) and f.startswith("=")):
                    A.falha("número digitado na projeção", f"{nm}!{L(c)}{r} = {f!r}")
                else:
                    A.ok("número digitado na projeção")
            movel = str(wsv.cell(r, 1).value).startswith("Receita bruta de 12 meses")
            if isinstance(base_m, str) and base_m.startswith("="):
                for c in CM[2:]:
                    if movel and c == CM[12]:
                        A.ok("fórmula muda de padrão entre colunas")      # troca de fórmula prevista no mês 13
                        continue
                    org = CM[12] if (movel and c > CM[12]) else CM[1]
                    esp_f = Translator(wsf.cell(r, org).value, origin=f"{L(org)}{r}").translate_formula(f"{L(c)}{r}")
                    if wsf.cell(r, c).value != esp_f:
                        A.falha("fórmula muda de padrão entre colunas", f"{nm}!{L(c)}{r}")
                    else:
                        A.ok("fórmula muda de padrão entre colunas")
            if isinstance(base_y, str) and base_y.startswith("="):
                for c in CY[1:]:
                    esp_f = Translator(base_y, origin=f"{L(CY[0])}{r}").translate_formula(f"{L(c)}{r}")
                    f = wsf.cell(r, c).value
                    if f != esp_f:
                        # o valor residual só existe na última coluna: diferença esperada
                        if wsv.cell(r, 1).value and str(wsv.cell(r, 1).value).startswith(("(+) Valor residual", "Fluxo de caixa livre com valor residual",
                                                                                         "Fluxo do acionista com valor residual")):
                            A.ok("fórmula muda de padrão entre colunas")
                        else:
                            A.falha("fórmula muda de padrão entre colunas", f"{nm}!{L(c)}{r}")
                    else:
                        A.ok("fórmula muda de padrão entre colunas")
    return dict(painel={t: (wsv.cell(r, 3).value, wsv.cell(r, 4).value, wsv.cell(r, 5).value) for t, r in pan.items()}, res=res)


REF = re.compile(r"^='?([^'!]+)'?!\$?([A-Z]{1,3})\$?(\d+)$")


def auditar_dashboard(A, wv, wf, abas):
    wsv, wsf = wv["Dashboard"], wf["Dashboard"]
    rh = next(r for r in range(1, 60) if wsv.cell(r, 1).value == "Código" and wsv.cell(r, 2).value == "Negócio")
    cab = {c: wsv.cell(rh, c).value for c in range(1, wsv.max_column + 1) if isinstance(wsv.cell(rh, c).value, str)}

    def col(pref):
        return next(c for c, t in cab.items() if t.startswith(pref))

    linhas = []
    r = rh + 1
    while isinstance(wsv.cell(r, 1).value, str) and wsv.cell(r, 1).value.startswith("BC"):
        linhas.append(r)
        r += 1
    A.igual("Dashboard: nº de negócios", "linhas × abas", len(linhas), len(abas))
    por_cod = {}
    for r in linhas:
        cod = wsv.cell(r, 1).value
        por_cod[cod] = r
        aba = next((n for n in abas if n.startswith(cod + "_")), None)
        if aba is None:
            A.falha("Dashboard → aba", f"linha {r}: sem aba para {cod}")
            continue
        for c in range(4, 38):
            f = wsf.cell(r, c).value
            if not (isinstance(f, str) and f.startswith("=")):
                continue
            mm = REF.match(f)
            if not mm:
                if "!" in f and aba not in f:
                    A.falha("Dashboard → aba", f"{L(c)}{r}: fórmula não aponta para {aba}")
                continue
            if mm.group(1) != aba:
                A.falha("Dashboard → aba", f"{L(c)}{r} aponta para '{mm.group(1)}' e a linha é de {cod}")
                continue
            A.igual("Dashboard → aba", f"{cod} {cab.get(c, L(c))[:30]}", wsv.cell(r, c).value, wv[aba][f"{mm.group(2)}{mm.group(3)}"].value)
        # rótulo de cada referência: a célula apontada no painel tem de ser o indicador do cabeçalho
        pares = [("Investimento total", "Investimento total planejado"), ("TIR real base", "TIR real (com valor residual)"),
                 ("VPL base", "VPL (com valor residual)"), ("VPL esperado", "VPL esperado"), ("Payback simples", "Payback simples"),
                 ("Payback descontado", "Payback descontado"), ("Margem EBITDA", "Margem EBITDA (ano 3)"), ("Receita mensal", "Receita bruta mensal estabilizada"),
                 ("EBITDA mensal", "EBITDA mensal estabilizado"), ("ROI 5 anos", "ROI acumulado em 5 anos"), ("ROIC ano 3", "ROIC no ano 3"),
                 ("Ponto de equilíb", "Ponto de equilíbrio (% da receita"), ("FCL acumulado", "Fluxo de caixa livre acumulado nos anos 1 a 5"),
                 ("Funcionários", "Funcionários no mês 24"), ("Sócios dedicados", "Sócios dedicados"), ("Veredito", "Veredito"),
                 ("TIR pessimista", "TIR real (com valor residual)"), ("TIR otimista", "TIR real (com valor residual)"),
                 ("VPL pessimista", "VPL (com valor residual)"), ("Reserva do R$ 1", "Reserva remanescente"), ("Aporte extra", "Aporte adicional necessário")]
        for cabec, rot in pares:
            c = col(cabec)
            mm = REF.match(str(wsf.cell(r, c).value))
            if not mm:
                A.falha("Dashboard: indicador certo", f"{cod} {cabec}: fórmula inesperada")
                continue
            alvo = wv[aba].cell(int(mm.group(3)), 1).value
            if isinstance(alvo, str) and alvo.startswith(rot):
                A.ok("Dashboard: indicador certo")
            else:
                A.falha("Dashboard: indicador certo", f"{cod} {cabec} aponta para a linha '{alvo}'")
            esp_col = {"TIR pessimista": "C", "VPL pessimista": "C", "TIR otimista": "E"}.get(cabec, "D")
            if rot not in ("Sócios dedicados",) and mm.group(2) != esp_col:
                A.falha("Dashboard: cenário certo", f"{cod} {cabec} lê a coluna {mm.group(2)} (esperado {esp_col})")
            else:
                A.ok("Dashboard: cenário certo")
    # nota e ranking geral refeitos
    rp = next(r for r in range(1, rh) if wsv.cell(r, 1).value == "Critério")
    crit = []
    r = rp + 1
    CHAVES = ("tir", "ivpl", "pe", "pb", "fcl5", "risco", "complexidade", "escalabilidade", "aderencia")
    while wsv.cell(r, 1).value in CHAVES and isinstance(wsv.cell(r, 3).value, (int, float)):
        crit.append((wsv.cell(r, 1).value, float(wsv.cell(r, 3).value), str(wsv.cell(r, 4).value).startswith("maior"), wsv.cell(r, 5).value))
        r += 1
    A.igual("pesos somam 100%", "Dashboard", sum(c[1] for c in crit), 1.0, tol_abs=1e-9)
    fonte = {"tir": lambda r: wsv.cell(r, col("TIR real base")).value,
             "ivpl": lambda r: num(wsv.cell(r, col("VPL esperado")).value) / num(wsv.cell(r, col("Investimento total")).value),
             "pe": lambda r: wsv.cell(r, col("Ponto de equilíb")).value, "pb": lambda r: wsv.cell(r, col("Payback simples")).value,
             "fcl5": lambda r: wsv.cell(r, col("FCL acumulado")).value, "risco": lambda r: wsv.cell(r, col("Risco (1-5)")).value,
             "complexidade": lambda r: wsv.cell(r, col("Complexidade")).value, "escalabilidade": lambda r: wsv.cell(r, col("Escalabilidade")).value,
             "aderencia": lambda r: wsv.cell(r, col("Aderência")).value}
    n = len(linhas)
    pontos = {r: 0.0 for r in linhas}
    for k, peso, maior, minimo in crit:
        vals = {}
        for r in linhas:
            v = fonte[k](r)
            vals[r] = round(float(v), 9) if isinstance(v, (int, float)) else (-9.0 if maior else 999.0)
        for r in linhas:
            v = vals[r]
            melhores = sum(1 for x in vals.values() if (x > v if maior else x < v))
            s = (n - (melhores + 1)) / (n - 1) if n > 1 else 1.0
            if isinstance(minimo, (int, float)) and ((v < minimo) if maior else (v > minimo)):
                s = 0.0
            pontos[r] += peso * s
    soma = sum(c[1] for c in crit)
    notas = {r: round(100 * pontos[r] / soma, 6) for r in linhas}
    cn, cr = col("Nota geral"), col("Ranking geral")
    for r in linhas:
        A.igual("nota geral refeita", wsv.cell(r, 1).value, wsv.cell(r, cn).value, notas[r], tol_abs=1e-5)
        A.igual("ranking geral refeito", wsv.cell(r, 1).value, wsv.cell(r, cr).value, 1 + sum(1 for x in notas.values() if x > notas[r]))
    # rankings temáticos
    nomes = {wsv.cell(r, 2).value: r for r in linhas}
    for r in range(rh + len(linhas), wsv.max_row + 1):
        if wsv.cell(r, 1).value == "Posição" and wsv.cell(r, 2).value == "Negócio":
            titulo = wsv.cell(r - 1, 1).value
            vals, rr = [], r + 1
            while isinstance(wsv.cell(rr, 1).value, (int, float)):
                nome_neg = wsv.cell(rr, 2).value
                if nome_neg not in nomes:
                    A.falha("rankings temáticos", f"{titulo}: '{nome_neg}' não está no comparativo")
                else:
                    lin = nomes[nome_neg]
                    A.igual("rankings temáticos", f"{titulo} pos {rr - r} investimento", wsv.cell(rr, 5).value, wsv.cell(lin, col("Investimento total")).value)
                    A.igual("rankings temáticos", f"{titulo} pos {rr - r} TIR", wsv.cell(rr, 6).value, wsv.cell(lin, col("TIR real base")).value)
                    A.igual("rankings temáticos", f"{titulo} pos {rr - r} veredito", wsv.cell(rr, 7).value, wsv.cell(lin, col("Veredito")).value)
                vals.append(wsv.cell(rr, 4).value)
                rr += 1
            numeros = [v for v in vals if isinstance(v, (int, float))]
            cres = all(a <= b + 1e-12 for a, b in zip(numeros, numeros[1:]))
            decr = all(a >= b - 1e-12 for a, b in zip(numeros, numeros[1:]))
            if len(vals) >= 5 and (cres or decr):
                A.ok("rankings temáticos ordenados")
            else:
                A.falha("rankings temáticos ordenados", f"{titulo}: {vals}")
    return por_cod, cab, linhas


def auditar_portfolio(A, wv, wf, abas, dash):
    wsv = wv["Portfolio"]
    por_cod, cab, _ = dash
    wd = wv["Dashboard"]

    def dcol(pref):
        return next(c for c, t in cab.items() if t.startswith(pref))

    rh = next(r for r in range(1, 60) if wsv.cell(r, 1).value == "Código" and wsv.cell(r, 2).value == "Negócio")
    hd = {wsv.cell(rh, c).value: c for c in range(1, wsv.max_column + 1) if isinstance(wsv.cell(rh, c).value, str)}
    sel, r = [], rh + 1
    while isinstance(wsv.cell(r, 1).value, str) and wsv.cell(r, 1).value.startswith("BC"):
        cod = wsv.cell(r, 1).value
        d = por_cod[cod]
        aba = next(n for n in abas if n.startswith(cod + "_"))
        A.igual("Portfolio → Dashboard", f"{cod} investimento", wsv.cell(r, hd["Investimento total (R$)"]).value, wd.cell(d, dcol("Investimento total")).value)
        A.igual("Portfolio → Dashboard", f"{cod} VPL esperado", wsv.cell(r, hd["VPL esperado (R$)"]).value, wd.cell(d, dcol("VPL esperado")).value)
        A.igual("Portfolio → Dashboard", f"{cod} TIR", wsv.cell(r, hd["TIR real base"]).value, wd.cell(d, dcol("TIR real base")).value)
        A.igual("Portfolio → Dashboard", f"{cod} nota", wsv.cell(r, hd["Nota geral"]).value, wd.cell(d, dcol("Nota geral")).value)
        A.igual("Portfolio → Dashboard", f"{cod} veredito", wsv.cell(r, hd["Veredito"]).value, wd.cell(d, dcol("Veredito")).value)
        A.igual("Portfolio → Dashboard", f"{cod} funcionários", wsv.cell(r, hd["Funcionários (mês 24)"]).value, wd.cell(d, dcol("Funcionários")).value)
        A.igual("Portfolio → Dashboard", f"{cod} sócios", wsv.cell(r, hd["Sócios dedicados"]).value, wd.cell(d, dcol("Sócios dedicados")).value)
        A.igual("Portfolio → Dashboard", f"{cod} EBITDA anual", wsv.cell(r, hd["EBITDA anual ano 3 (R$)"]).value, 12 * num(wd.cell(d, dcol("EBITDA mensal")).value))
        cp = linha_por_rotulo(wv[aba], "Capital próprio necessário")
        A.igual("Portfolio → aba", f"{cod} capital próprio", wsv.cell(r, hd["Capital próprio (R$)"]).value, wv[aba].cell(cp, 4).value)
        if num(wsv.cell(r, hd["Incluir? (1 = sim)"]).value) == 1:
            sel.append(r)
        r += 1

    def tot(rot):
        rr = next(x for x in range(1, rh) if isinstance(wsv.cell(x, 2).value, str) and wsv.cell(x, 2).value.startswith(rot))
        return wsv.cell(rr, 3).value

    A.igual("Portfolio: totais", "negócios selecionados", tot("Negócios selecionados"), len(sel))
    for rot, h in (("Investimento total", "Investimento total (R$)"), ("Capital próprio", "Capital próprio (R$)"), ("Sócios dedicados", "Sócios dedicados"),
                   ("Funcionários no mês 24", "Funcionários (mês 24)"), ("EBITDA anual", "EBITDA anual ano 3 (R$)"), ("VPL esperado somado", "VPL esperado (R$)")):
        A.igual("Portfolio: totais", rot, tot(rot), sum(num(wsv.cell(x, hd[h]).value) for x in sel))
    return [wsv.cell(x, 1).value for x in sel]


def varredura(A, wv, wf):
    nomes = set(wf.sheetnames)
    ref = re.compile(r"(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_]*))!")
    nform = 0
    for ws in wf.worksheets:
        wsv = wv[ws.title]
        for row in ws.iter_rows():
            for cel in row:
                f = cel.value
                if isinstance(f, str) and f.startswith("="):
                    nform += 1
                    for a, b in ref.findall(f):
                        alvo = a or b
                        if alvo not in nomes:
                            A.falha("referência a aba inexistente", f"{ws.title}!{cel.coordinate} → {alvo}")
                    v = wsv[cel.coordinate].value
                    if v is None and not f.startswith('=IF') and '""' not in f:
                        A.avisos["fórmula sem valor em cache"].append(f"{ws.title}!{cel.coordinate}")
        for row in wsv.iter_rows():
            for cel in row:
                v = cel.value
                if isinstance(v, str) and (v.startswith("#") or v.startswith("Err:")) and v[:5] in ("#DIV/", "#N/A", "#NAME", "#NULL", "#NUM!", "#REF!", "#VALU", "Err:5"):
                    A.falha("célula com erro", f"{ws.title}!{cel.coordinate} = {v}")
    A.n["fórmulas varridas"] = nform
    A.n["referência a aba inexistente"] += 0
    A.n["célula com erro"] += 0


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(2)
    wf = load_workbook(sys.argv[1])
    wv = load_workbook(sys.argv[2], data_only=True)
    A = Auditoria()
    abas = [n for n in wv.sheetnames if re.match(r"^BC\d\d_", n)]
    tesouro = float(wv["Dashboard"]["B3"].value)
    wp = wv["Premissas"]
    probs = []
    for r in range(1, wp.max_row + 1):
        t = wp.cell(r, 1).value
        if isinstance(t, str) and t.startswith("Probabilidade do cenário"):
            probs.append(float(wp.cell(r, 3).value))
    if len(probs) != 3 or abs(sum(probs) - 1) > 1e-9:
        print("ERRO: probabilidades dos cenários não localizadas na aba Premissas:", probs)
        sys.exit(1)
    for n in abas:
        auditar_aba(A, wv[n], wf[n], tesouro, probs)
    dash = auditar_dashboard(A, wv, wf, abas)
    sel = auditar_portfolio(A, wv, wf, abas, dash)
    varredura(A, wv, wf)

    print(f"AUDITORIA INDEPENDENTE — {len(abas)} abas de negócio, {A.n['blocos']} blocos de projeção, {A.n['fórmulas varridas']:,} fórmulas varridas".replace(",", "."))
    print(f"Tesouro {tesouro:.1%} | probabilidades P/B/O {probs} | portfólio marcado: {', '.join(sel) or 'nenhum'}")
    print(f"{'verificação':58} {'comparações':>12} {'falhas':>7} {'maior dif. relativa':>20}")
    total = falhas = 0
    for g in sorted(A.n, key=lambda x: x.lower()):
        if g in ("blocos", "fórmulas varridas"):
            continue
        nf = len(A.falhas.get(g, []))
        total += A.n[g]
        falhas += nf
        print(f"{g:58} {A.n[g]:>12} {nf:>7} {A.maxdif.get(g, 0.0):>20.2e}")
    print(f"{'TOTAL':58} {total:>12} {falhas:>7}")
    for g, lst in A.falhas.items():
        print(f"\nFALHAS — {g} ({len(lst)}):")
        for x in lst[:12]:
            print("   ", x)
        if len(lst) > 12:
            print(f"    ... e mais {len(lst) - 12}")
    for g, lst in A.avisos.items():
        print(f"\nAVISOS — {g} ({len(lst)}):")
        for x in lst[:15]:
            print("   ", x)
        if len(lst) > 15:
            print(f"    ... e mais {len(lst) - 15}")
    print("\nRESULTADO:", "OK" if falhas == 0 else "FALHAS ENCONTRADAS")
    sys.exit(0 if falhas == 0 else 1)


if __name__ == "__main__":
    main()
