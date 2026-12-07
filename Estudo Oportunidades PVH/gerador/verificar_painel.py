# -*- coding: utf-8 -*-
"""Confere o Dashboard (comparativo, nota geral, ranking e rankings temáticos) e o Portfolio contra o motor de referência."""
import math
import importlib
import warnings
from openpyxl import load_workbook
import motor
from parametros import globais_padrao, PESOS, NP
from saidas import COLS, TIT, PR0, RANKS, CRIT_COL

warnings.filterwarnings("ignore")
TOL = 2e-6


def _num(v, pior):
    return float(v) if isinstance(v, (int, float)) and not (isinstance(v, float) and math.isnan(v)) else pior


def main(arq, mod="casos"):
    casos = importlib.import_module(mod).CASOS
    wb = load_workbook(arq, data_only=True)
    if "Dashboard" not in wb.sheetnames:
        return True
    ws = wb["Dashboard"]
    g = globais_padrao()
    refs = [motor.calcular(c, g) for c in casos]
    n = len(casos)
    falhas, n_cmp = [], 0
    col = {t: 1 + i for i, t in enumerate(TIT)}

    def valor(i, crit):
        r, kb = refs[i], refs[i]["cen"]["B"]["k"]
        if crit == "tir":
            return _num(kb["tir"], -9.0)
        if crit == "tir_p":
            return _num(r["cen"]["P"]["k"]["tir"], -9.0)
        if crit == "pbd":
            return _num(kb["pbd"], 999.0)
        if crit == "ivpl":
            return kb["vpl_esp"] / kb["inv_total"]
        if crit == "fcl5":
            return kb["fcl5"]
        return r["medias"][crit]
    notas = [0.0] * n
    soma = sum(p for _k, _r, p, _s in PESOS)
    for k, _rot, peso, sent in PESOS:
        vals = [valor(i, k) for i in range(n)]
        for i in range(n):
            if sent == "maior":
                rank = 1 + sum(1 for v in vals if v > vals[i] + 1e-12)
            else:
                rank = 1 + sum(1 for v in vals if v < vals[i] - 1e-12)
            sc = 1.0 if n <= 1 else (n - rank) / (n - 1)
            notas[i] += peso * sc
    notas = [100 * x / soma for x in notas]
    ranks = [1 + sum(1 for v in notas if v > notas[i] + 1e-9) for i in range(n)]

    def cmp(onde, xv, rv):
        nonlocal n_cmp
        n_cmp += 1
        if isinstance(rv, str):
            if xv != rv:
                falhas.append((onde, xv, rv))
            return
        if isinstance(rv, float) and math.isnan(rv):
            if isinstance(xv, (int, float)):
                falhas.append((onde, xv, rv))
            return
        if not isinstance(xv, (int, float)) or abs(xv - rv) > TOL * max(1.0, abs(rv)):
            falhas.append((onde, xv, rv))
    for i, c in enumerate(casos):
        r = PR0 + i
        kb = refs[i]["cen"]["B"]["k"]
        cmp(f"{c['cod']} nota", ws.cell(r, col["Nota geral (0-100)"]).value, notas[i])
        cmp(f"{c['cod']} ranking", ws.cell(r, col["Ranking geral"]).value, float(ranks[i]))
        for t, org, _f, _w in COLS:
            if org[0] == "kpi":
                rv = refs[i]["cen"][org[2]]["k"][org[1]]
                cmp(f"{c['cod']} {t}", ws.cell(r, col[t]).value, rv)
            elif org[0] == "media":
                cmp(f"{c['cod']} {t}", ws.cell(r, col[t]).value, refs[i]["medias"][org[1]])
    # ranking geral ordenado: os nomes devem seguir a nota decrescente
    r0 = None
    for r in range(PR0 + n, ws.max_row + 1):
        if ws.cell(r, 1).value == RANKS[0][0]:
            r0 = r
            break
    ordem = sorted(range(n), key=lambda i: (-notas[i], i))
    topn = min(10, n)
    for k in range(topn):
        cmp(f"ranking geral posição {k + 1}", ws.cell(r0 + 2 + k, 2).value, casos[ordem[k]]["nome"])
    # portfólio
    pf = wb["Portfolio"]
    try:
        import conteudo
        sel = set(getattr(conteudo, "PORTFOLIO_PADRAO", []))
    except ImportError:
        sel = set()
    idx = [i for i, c in enumerate(casos) if c["cod"] in sel]
    cmp("portfólio nº", pf["C5"].value, float(len(idx)))
    cmp("portfólio investimento", pf["C6"].value, sum(refs[i]["cen"]["B"]["k"]["inv_total"] for i in idx))
    cmp("portfólio capital próprio", pf["C7"].value, sum(refs[i]["cen"]["B"]["k"]["cap_proprio"] for i in idx))
    cmp("portfólio reserva", pf["C8"].value, g["capital"] - sum(refs[i]["cen"]["B"]["k"]["cap_proprio"] for i in idx))
    cmp("portfólio sócios", pf["C9"].value, sum(refs[i]["cen"]["B"]["k"]["socios_fte"] for i in idx))
    cmp("portfólio VPL esperado", pf["C12"].value, sum(refs[i]["cen"]["B"]["k"]["vpl_esp"] for i in idx))
    if idx:
        datas = refs[0]["cen"]["B"]["datas"]
        fl = [sum(refs[i]["cen"]["B"]["flvr"][p] for i in idx) for p in range(NP + 1)]
        cmp("portfólio TIR base", pf["C13"].value, motor.xirr(fl, datas))
        flp = [sum(refs[i]["cen"]["P"]["flvr"][p] for i in idx) for p in range(NP + 1)]
        cmp("portfólio TIR pessimista", pf["C14"].value, motor.xirr(flp, datas))
        saldo, menor = g["capital"], None
        for p in range(NP + 1):
            f = sum(([refs[i]["cen"]["B"]["fl"][0] + refs[i]["L"]["L0"]] + refs[i]["cen"]["B"]["R"]["fca"])[p] for i in idx)
            saldo += f
            menor = saldo if menor is None else min(menor, saldo)
        cmp("portfólio menor saldo", pf["C15"].value, menor)
    print(f"Dashboard e Portfolio: {n_cmp} comparações | falhas: {len(falhas)}")
    for f in falhas[:30]:
        print("  FALHA", f)
    return not falhas
