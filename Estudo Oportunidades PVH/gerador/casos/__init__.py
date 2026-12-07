# -*- coding: utf-8 -*-
"""Carrega todos os business cases (arquivos bcNN_*.py desta pasta), em ordem de código."""
import glob
import importlib.util
import os

CASOS = []
for _f in sorted(glob.glob(os.path.join(os.path.dirname(__file__), "bc*.py"))):
    _spec = importlib.util.spec_from_file_location(os.path.basename(_f)[:-3], _f)
    _m = importlib.util.module_from_spec(_spec)
    _spec.loader.exec_module(_m)
    CASOS.append(_m.CASO)
assert len({c["cod"] for c in CASOS}) == len(CASOS), "códigos repetidos"
assert len({c["aba"] for c in CASOS}) == len(CASOS), "abas repetidas"
