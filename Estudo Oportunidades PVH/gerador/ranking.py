# -*- coding: utf-8 -*-
"""Nota geral do ranking em Python (mesma regra das fórmulas do Dashboard). Usada na conferência e nos textos do estudo.

Regra: em cada critério o negócio recebe (n - posição) / (n - 1), de 0 a 1, pela posição relativa entre os n negócios.
Quem não atinge o mínimo do critério (por exemplo, TIR abaixo do Tesouro) recebe zero naquele critério.
A nota geral é a média ponderada pelos pesos, de 0 a 100.
"""
import math
from parametros import PESOS

PIOR = {"maior": -9.0, "menor": 999.0}          # valor usado quando o indicador não existe (sem TIR, sem payback)


def _num(v, pior):
    return float(v) if isinstance(v, (int, float)) and not (isinstance(v, float) and math.isnan(v)) else pior


def valor(ref, crit, sent):
    kb = ref["cen"]["B"]["k"]
    if crit == "ivpl":
        return kb["vpl_esp"] / kb["inv_total"]
    if crit in ("risco", "complexidade", "escalabilidade", "aderencia"):
        return ref["medias"][crit]
    chave = {"pe": "pe_pct"}.get(crit, crit)
    return _num(kb[chave], PIOR[sent])


def minimo(m, g):
    if m is None:
        return None
    return g["tesouro"] if m == "tesouro" else float(m)


def notas_gerais(refs, g):
    """refs: lista de resultados do motor (na ordem dos casos). Devolve (notas 0-100, posições)."""
    n = len(refs)
    notas = [0.0] * n
    soma = sum(p[2] for p in PESOS)
    for crit, _rot, peso, sent, mn in PESOS:
        vals = [round(valor(r, crit, sent), 9) for r in refs]
        lim = minimo(mn, g)
        for i in range(n):
            if sent == "maior":
                pos = 1 + sum(1 for v in vals if v > vals[i])
                fora = lim is not None and vals[i] < lim
            else:
                pos = 1 + sum(1 for v in vals if v < vals[i])
                fora = lim is not None and vals[i] > lim
            sc = 0.0 if fora else (1.0 if n <= 1 else (n - pos) / (n - 1))
            notas[i] += peso * sc
    notas = [round(100 * x / soma, 6) for x in notas]
    ranks = [1 + sum(1 for v in notas if v > notas[i]) for i in range(n)]
    return notas, ranks
