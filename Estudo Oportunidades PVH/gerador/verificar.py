# -*- coding: utf-8 -*-
"""Verificação: compara a planilha recalculada pelo LibreOffice com o motor de referência (motor.py), célula a célula.

Uso: python3 verificar.py <planilha_recalculada.xlsx> [modulo_de_casos]
Confere: erros de fórmula em todas as abas; todos os indicadores do painel nos 3 cenários; o tornado; as linhas da
projeção do cenário base (27 períodos); o resumo anual; as notas e a classe de risco; e o Dashboard.
"""
import sys
import math
import importlib
import warnings
from openpyxl import load_workbook
from openpyxl.utils import get_column_letter as L
import motor
from parametros import globais_padrao, TORNADO, NP
from aba import KPIS, KCOL

warnings.filterwarnings("ignore")
ERROS = ("#REF!", "#VALUE!", "#NAME?", "#DIV/0!", "#NUM!", "#N/A", "Err:", "#NULL!")
TOL = 2e-6


def num(v):
    return float(v) if isinstance(v, (int, float)) and not isinstance(v, bool) else float("nan")


def perto(x, r, tol=TOL):
    return abs(x - r) <= tol * max(1.0, abs(r))


def main(arq, mod="casos", mapa=None):
    casos = importlib.import_module(mod).CASOS
    wb = load_workbook(arq, data_only=True)
    g = globais_padrao()
    n_err = 0
    for ws in wb.worksheets:
        for row in ws.iter_rows():
            for c in row:
                if isinstance(c.value, str) and c.value.startswith(ERROS):
                    if n_err < 20:
                        print(f"ERRO {ws.title}!{c.coordinate}: {c.value}")
                    n_err += 1
    print(f"células com erro: {n_err}")
    falhas, n_cmp, pior = [], 0, 0.0

    def cmp(aba, onde, xv, rv, texto_nan=("n/d", "> 60", "> 24")):
        nonlocal n_cmp, pior
        n_cmp += 1
        if isinstance(rv, str):
            if xv != rv:
                falhas.append((aba, onde, xv, rv))
            return
        if rv is None or (isinstance(rv, float) and math.isnan(rv)):
            if not (xv in texto_nan or xv is None or xv == ""):
                falhas.append((aba, onde, xv, rv))
            return
        x = num(xv)
        if math.isnan(x):
            falhas.append((aba, onde, xv, rv))
            return
        d = abs(x - rv) / max(1.0, abs(rv))
        pior = max(pior, d)
        if d > TOL:
            falhas.append((aba, onde, xv, rv))

    krow = {k: 7 + i for i, (k, *_r) in enumerate(KPIS)}
    for caso in casos:
        ws = wb[caso["aba"]]
        ref = motor.calcular(caso, g)
        # painel
        for s, col in KCOL.items():
            k = ref["cen"][s]["k"]
            for key, _rot, _un, _fmt, so_base, _ler in KPIS:
                if so_base and s != "B":
                    continue
                cmp(caso["aba"], f"painel {s} {key}", ws.cell(krow[key], col).value, k[key])
        # localizar seções pelo rótulo
        rot = {}
        for r in range(1, ws.max_row + 1):
            v = ws.cell(r, 1).value
            if isinstance(v, str):
                rot.setdefault(v, r)
        # tornado
        r0 = None
        for r in range(1, ws.max_row + 1):
            if ws.cell(r, 1).value == TORNADO[0][1] and ws.cell(r, 3).value is not None:
                r0 = r
                break
        for j, (cod, _rot, _v) in enumerate(TORNADO):
            cmp(caso["aba"], f"tornado {cod} vpl", ws.cell(r0 + j, 3).value, ref["cen"][cod]["k"]["vpl"])
            cmp(caso["aba"], f"tornado {cod} tir", ws.cell(r0 + j, 5).value, ref["cen"][cod]["k"]["tir"])
        # bloco base: localizar pelo título
        rb = None
        for r in range(1, ws.max_row + 1):
            v = ws.cell(r, 1).value
            if isinstance(v, str) and v.startswith("5.8 PROJEÇÃO FINANCEIRA"):
                rb = r
                break
        linhas = {}
        r = rb + 1
        while ws.cell(r, 1).value:
            linhas[ws.cell(r, 1).value] = r
            r += 1
        R = ref["cen"]["B"]["R"]
        pares = [("RECEITA BRUTA", "rec", 1), ("(−) Tributos sobre a receita", "imp", -1), ("(−) Custos variáveis totais", "cv", -1),
                 ("(−) Custos fixos (exceto pessoal)", "fix", -1), ("(−) Folha de funcionários, encargos e benefícios", "folha", -1),
                 ("(−) Pró-labore dos sócios", "prol", -1), ("EBITDA", "ebitda", 1), ("(−) Depreciação", "dep", -1), ("EBIT", "ebit", 1),
                 ("(−) Resultado financeiro (juros do financiamento)", "juros", -1), ("LUCRO LÍQUIDO", "ll", 1),
                 ("Necessidade de capital de giro (saldo)", "ncg", 1), ("(−) Investimentos (inicial, expansão e reposição)", "capex", -1),
                 ("FLUXO DE CAIXA LIVRE DO PROJETO", "fcl", 1), ("FLUXO DE CAIXA DO ACIONISTA (após juros e amortização)", "fca", 1),
                 ("SALDO DE CAIXA (com capital de giro e contingência)", "caixa", 1), ("Funcionários (nº no fim do período)", "hc", 1),
                 ("Alíquota efetiva dos tributos sobre a receita", "aliq", 1)]
        for lab, key, sinal in pares:
            rr = linhas[lab]
            for p in range(NP):
                cmp(caso["aba"], f"base {key} p{p + 1}", ws.cell(rr, 4 + p).value, sinal * R[key][p])
        # resumo anual
        rr = rot["RESUMO ANUAL — cenário base (R$)"]
        kb = ref["cen"]["B"]["k"]
        for lab, key in (("Receita bruta", "rec_a"), ("EBITDA (após pró-labore)", "ebitda_a"), ("Lucro líquido", "ll_a"),
                         ("Fluxo de caixa livre do projeto", "fcl_a"), ("Saldo de caixa no fim do ano", "caixa_a"),
                         ("Pró-labore pago aos sócios (remuneração do trabalho)", "prol_a")):
            r = rr + 1
            while ws.cell(r, 1).value != lab:
                r += 1
            for j in range(5):
                cmp(caso["aba"], f"resumo {key} ano {j + 1}", ws.cell(r, 3 + j).value, kb[key][j])
        # notas
        for dim, lab in (("complexidade", "COMPLEXIDADE OPERACIONAL (média)"), ("risco", "RISCO (média)"),
                         ("escalabilidade", "ESCALABILIDADE (média)"), ("aderencia", "ADERÊNCIA ÀS COMPETÊNCIAS DOS SÓCIOS (média)")):
            cmp(caso["aba"], f"nota {dim}", ws.cell(rot[lab], 3).value, ref["medias"][dim])
        cmp(caso["aba"], "classe", ws.cell(rot["Classe de risco (média das notas de risco, arredondada)"], 3).value, float(ref["classe"]))
    print(f"comparações: {n_cmp} | maior diferença relativa: {pior:.2e} | falhas: {len(falhas)}")
    for f in falhas[:40]:
        print("  FALHA", f)
    return n_err == 0 and not falhas


if __name__ == "__main__":
    ok = main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "casos")
    try:
        import verificar_painel
        ok = verificar_painel.main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "casos") and ok
    except ImportError:
        pass
    print("RESULTADO:", "OK" if ok else "PROBLEMAS")
