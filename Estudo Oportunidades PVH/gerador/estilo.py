# -*- coding: utf-8 -*-
"""Estilo visual (mesmo código de cores dos modelos anteriores do repositório)."""
from functools import lru_cache
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter as L

FONTE = "Arial"
BLUE, BLACK, GREEN, WHITE, GRAY, RED, LINK = "0000FF", "000000", "007A33", "FFFFFF", "595959", "C00000", "0563C1"


def _fill(c):
    return PatternFill("solid", fgColor=c)


F_IN = _fill("FFF2CC")       # entrada editável
F_KEY = _fill("FFFF00")      # premissa-chave
F_HEAD = _fill("1F3864")     # faixa de título
F_SEC = _fill("D9E1F2")      # cabeçalho de seção
F_SUB = _fill("EEF2F9")      # subcabeçalho
F_TIME = _fill("F2F2F2")     # cabeçalho de colunas
F_TOT = _fill("EDEDED")      # totais e auxiliares
F_OUT = _fill("E2EFDA")      # resultado em destaque
F_VERDE = _fill("C6EFCE")
F_AMAR = _fill("FFEB9C")
F_VERM = _fill("FFC7CE")
F_VERDE2 = _fill("E2EFDA")
THIN = Side(style="thin", color="BFBFBF")
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
TOPO = Border(top=THIN)

FMT = {
    "brl": '#,##0;(#,##0);"-"', "brl2": '#,##0.00;(#,##0.00);"-"', "num": '#,##0.0;(#,##0.0);"-"',
    "num2": '#,##0.00;(#,##0.00);"-"', "num3": '0.000', "int": '#,##0;(#,##0);"-"', "pct": '0.0%;(0.0%);"-"',
    "pct2": '0.00%;(0.00%);"-"', "mult": '0.00"x"', "gen": "General", "idx": "0", "data": "mmm/yy",
}

# colunas das abas de negócio
CA, CB, C0 = 1, 2, 3                      # A rótulo, B unidade, C mês 0 / valor
CM1 = 4                                   # D = mês 1
CP = list(range(4, 31))                   # D..AD = 27 períodos (24 meses + anos 3, 4, 5)
CMESES = CP[:24]
CANOS = CP[24:]                           # AB, AC, AD
CRES = [32, 33, 34, 35, 36]               # AF..AJ = resumo anual (anos 1 a 5)
CTOT = 37                                 # AK = total de 5 anos
CTXT_FIM = 14                             # textos mesclados de B até N
NCOL = 37


@lru_cache(maxsize=None)
def font(color=BLACK, bold=False, italic=False, size=10, underline=None):
    return Font(name=FONTE, size=size, bold=bold, italic=italic, color=color, underline=underline)


@lru_cache(maxsize=None)
def alin(h=None, v=None, wrap=False, indent=0):
    return Alignment(horizontal=h, vertical=v, wrap_text=wrap, indent=indent)


def faixa_titulo(ws, titulo, sub, ncol=NCOL):
    ws.sheet_view.showGridLines = False
    ws["A1"] = titulo
    ws["A1"].font = font(WHITE, True, size=13)
    ws["A2"] = sub
    ws["A2"].font = font(WHITE, italic=True)
    for r in (1, 2):
        for c in range(1, ncol + 1):
            ws.cell(r, c).fill = F_HEAD


def secao(ws, r, titulo, ncol=NCOL, sub=False):
    f = F_SUB if sub else F_SEC
    for c in range(1, ncol + 1):
        ws.cell(r, c).fill = f
    ws.cell(r, 1, titulo).font = font(bold=True, size=(10 if sub else 11))


def entrada(cell, v, fmt="num", chave=False):
    cell.value = v
    cell.number_format = FMT[fmt]
    cell.font = font(BLUE, chave)
    cell.fill = F_KEY if chave else F_IN
    cell.border = BOX


def formula(cell, f, fmt="brl", bold=False, fill=None):
    cell.value = f
    cell.number_format = FMT[fmt]
    externo = isinstance(f, str) and "!" in f
    cell.font = font(GREEN if externo else BLACK, bold)
    if fill is not None:
        cell.fill = fill


def nota(ws, r, texto, col):
    x = ws.cell(r, col, texto)
    x.font = font(GRAY, italic=True, size=9)
    return x


def cab_colunas(ws, r, rotulos, cols=None, altura=None):
    cols = cols or list(range(1, 1 + len(rotulos)))
    for c, t in zip(cols, rotulos):
        if t is None:
            continue
        x = ws.cell(r, c, t)
        x.font = font(bold=True)
        x.fill = F_TIME
        x.alignment = alin("center", "center", True)
    if altura:
        ws.row_dimensions[r].height = altura


def tir_formula(fl, datas, igual=True):
    """Fórmula robusta de TIR (XIRR com datas).

    O XIRR pode não convergir ou, no Excel, devolver um valor espúrio perto de zero quando a TIR é muito negativa.
    Por isso a fórmula tenta quatro chutes e só aceita o resultado que (a) é maior que −95% e (b) de fato zera o valor
    presente do fluxo (resíduo menor que 0,05% da soma dos fluxos em módulo). Sem resultado válido, mostra "n/d".
    """
    d0 = datas.split(":")[0]

    def cand(g):
        x = f"XIRR({fl},{datas}{g})"
        return (f"IF(AND({x}>-0.95,ABS(SUMPRODUCT({fl}/(1+{x})^(({datas}-{d0})/365)))<=0.0005*SUMPRODUCT(ABS({fl}))),{x},NA())")
    f = f'IFERROR({cand("")},IFERROR({cand(",-0.3")},IFERROR({cand(",-0.6")},IFERROR({cand(",-0.85")},"n/d"))))'
    return ("=" if igual else "") + f
