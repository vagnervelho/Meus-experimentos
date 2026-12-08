# -*- coding: utf-8 -*-
"""Resumo de todos os casos em uma tabela (uma linha por caso), para conferência rápida.

Uso (dentro de gerador/):  python3 resumo_casos.py [--avisos]
"""
import contextlib
import glob
import io
import math
import os
import sys

import validar_caso as V


def f(x, fmt="{:,.0f}"):
    if x is None or (isinstance(x, float) and math.isnan(x)):
        return "n/d"
    return fmt.format(x).replace(",", ".")


def p(x):
    return "n/d" if x is None or (isinstance(x, float) and math.isnan(x)) else f"{x * 100:.0f}%"


def main():
    mostrar = "--avisos" in sys.argv
    arquivos = sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "casos", "bc*.py")))
    print(f"{'cod':5} {'st':3} {'invest':>9} {'próprio':>9} {'rec/mês':>8} {'mg':>5} {'TIR B':>6} {'TIR P':>6} {'TIR O':>6} {'VPL B':>10} {'VPL esp':>10} {'pb':>4} {'sóc':>4} {'hc':>3} {'cl':>2}  veredito / nome")
    n_ok = 0
    for a in arquivos:
        nome = os.path.basename(a)
        try:
            c = V.carregar(a)
            with contextlib.redirect_stdout(io.StringIO()):
                erros, avisos, r = V.validar(c, verbose=False)
        except Exception as e:  # noqa
            print(f"{nome[:5].upper():5} ERR  falha ao carregar: {type(e).__name__}: {e}")
            continue
        if r is None:
            print(f"{c.get('cod', nome[:4]):5} ERR  {'; '.join(erros)[:150]}")
            continue
        kb, kp, ko = (r["cen"][s]["k"] for s in ("B", "P", "O"))
        st = "ERR" if erros else ("av" if avisos else "ok")
        n_ok += 0 if erros else 1
        print(f"{c['cod']:5} {st:3} {f(kb['inv_total']):>9} {f(kb['cap_proprio']):>9} {f(kb['rec_m']):>8} {p(kb['mg']):>5} {p(kb['tir']):>6} {p(kp['tir']):>6} {p(ko['tir']):>6} "
              f"{f(kb['vpl']):>10} {f(kb['vpl_esp']):>10} {f(kb['pb'], '{:.0f}'):>4} {kb['socios_fte']:>4.1f} {kb['hc24']:>3.0f} {r['classe']:>2}  {kb['veredito']} | {c['nome'][:60]}")
        if mostrar:
            for e in erros:
                print("        ERRO:", e[:200])
            for w in avisos:
                print("        aviso:", w[:200])
    print(f"\n{len(arquivos)} arquivos; {n_ok} sem erro")


if __name__ == "__main__":
    main()
