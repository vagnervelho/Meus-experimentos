# -*- coding: utf-8 -*-
"""Gera 'Oportunidades_PVH.xlsx': Dashboard executivo + um business case por aba (mesmo motor de fórmulas).

Uso:  python3 build.py [saida.xlsx] [modulo_de_casos]
Requer openpyxl. Sem macros e sem Tabelas de Dados: só fórmulas comuns (funciona no Excel, no LibreOffice e no Google Sheets).
"""
import os
import sys
import importlib
from openpyxl import Workbook
import premissas
import aba

AQUI = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(AQUI, "..", "Oportunidades_PVH.xlsx")
MOD = sys.argv[2] if len(sys.argv) > 2 else "casos"


def main():
    casos = importlib.import_module(MOD).CASOS
    wb = Workbook()
    wb.remove(wb.active)
    premissas.build(wb)
    abas = [aba.build(wb, c) for c in casos]
    ordem = ["Premissas"] + [a.c["aba"] for a in abas]
    try:
        import saidas
        ordem = saidas.build(wb, abas, casos)
    except ImportError:
        pass
    wb._sheets = [wb[n] for n in ordem]
    cores = {"Dashboard": "00B050", "Portfolio": "00B050", "Sinergias": "00B050", "Premissas": "FFC000", "Instrucoes": "1F3864",
             "Longlist": "7F7F7F", "Fontes": "7F7F7F", "Checks": "C00000"}
    for nm in ordem:
        wb[nm].sheet_properties.tabColor = cores.get(nm, "8EA9DB")
    wb.active = 0
    for ws in wb.worksheets:
        ws.sheet_view.tabSelected = (ws.title == ordem[0])
    wb.calculation.fullCalcOnLoad = True
    wb.save(OUT)
    print("salvo:", os.path.abspath(OUT), "|", len(abas), "negócios")


if __name__ == "__main__":
    main()
