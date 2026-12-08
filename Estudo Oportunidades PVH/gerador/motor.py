# -*- coding: utf-8 -*-
"""Motor de referência em Python: a MESMA lógica das fórmulas das abas de negócio.

Serve para (1) os autores dos casos validarem as premissas antes de gerar a planilha e
(2) verificar a planilha recalculada (LibreOffice) célula a célula.
"""
import math
import re
from datetime import date
from parametros import (PERIODOS, NP, CATS, CATS_FINANCIAVEIS, SIMPLES, ANEXO_BASE, BASE, TORNADO, AVAL,
                        PESSOAL_FAIXAS, globais_padrao)

TOK = re.compile(r"\{([A-Za-z0-9_]+)\}")
GTOK = re.compile(r"\[([A-Za-z0-9_]+)\]")
NAN = float("nan")


def isnan(x):
    return isinstance(x, float) and math.isnan(x)


# ------------------------------------------------------------------ utilidades
def avaliar(expr, loc, g):
    """Avalia número ou fórmula no dialeto do Excel (+ - * / ^, MIN, MAX, INT, ROUND)."""
    if not isinstance(expr, str):
        return float(expr)
    e = expr[1:] if expr.startswith("=") else expr
    e = TOK.sub(lambda m: repr(float(loc[m.group(1)])), e)
    e = GTOK.sub(lambda m: repr(float(g[m.group(1)])), e)
    e = e.replace("^", "**").replace("MIN(", "min(").replace("MAX(", "max(").replace("INT(", "int_(").replace("ROUND(", "round(")
    return float(eval(e, {"__builtins__": {}}, {"min": min, "max": max, "int_": math.floor, "round": round}))


def edate(d, n):
    m = d.month - 1 + n
    return date(d.year + m // 12, m % 12 + 1, d.day)


def xnpv(taxa, fluxos, datas):
    d0 = datas[0]
    return sum(v / (1 + taxa) ** ((d - d0).days / 365.0) for v, d in zip(fluxos, datas))


def xirr(fluxos, datas):
    """TIR anual efetiva (mesma convenção do XIRR do Excel). NaN se não houver troca de sinal entre −95% e +1000%."""
    if not (any(v > 0 for v in fluxos) and any(v < 0 for v in fluxos)):
        return NAN
    f = lambda r: xnpv(r, fluxos, datas)
    grade = [-0.95, -0.9, -0.8, -0.6, -0.4, -0.2, -0.1, 0.0, 0.1, 0.2, 0.35, 0.5, 0.75, 1.0, 1.5, 2.0, 3.0, 5.0, 10.0]
    vals = [f(r) for r in grade]
    cand = []
    for i in range(len(grade) - 1):
        if vals[i] == 0:
            cand.append(grade[i])
        elif vals[i] * vals[i + 1] < 0:
            lo, hi, flo = grade[i], grade[i + 1], vals[i]
            for _ in range(200):
                mid = 0.5 * (lo + hi)
                fm = f(mid)
                if flo * fm <= 0:
                    hi = mid
                else:
                    lo, flo = mid, fm
            cand.append(0.5 * (lo + hi))
    if not cand:
        return NAN
    return min(cand, key=abs)        # raiz mais próxima de zero (como o Excel partindo de um chute moderado)


def simples_aliquota(rbt, anexo, g):
    """Alíquota efetiva do Simples para a receita de 12 meses. anexo: 1..5 ou 7 (III sem ISS)."""
    if rbt <= 0:
        return 0.0
    k = 0
    for i, f in enumerate(SIMPLES):
        if rbt >= f[0]:
            k = i
    f = SIMPLES[k]
    aliq, ded = f[ANEXO_BASE[anexo]]
    ef = max(0.0, (rbt * aliq - ded) / rbt)
    if anexo == 7:
        ef *= (1 - f[6])
    return ef


def ativos(t_ini, t_fim, n, inicio):
    """Meses do período em que um item que começa no mês 'inicio' está ativo."""
    if inicio <= t_ini:
        return n
    if inicio <= t_fim:
        return t_fim - inicio + 1
    return 0


# ------------------------------------------------------------------ premissas locais
def locais(caso, g):
    """Resolve os drivers, as linhas de receita e as tabelas de entrada do caso."""
    loc = {}
    for d in caso["drivers"]:
        loc[d[0]] = avaliar(d[3], loc, g)
    L = dict(loc=loc)
    L["linhas"] = []
    for ln in caso["receitas"]:
        nome, un, vol, preco = ln[:4]
        ini = ln[4] if len(ln) > 4 else 0
        L["linhas"].append(dict(nome=nome, un=un, vol=avaliar(vol, loc, g), preco=avaliar(preco, loc, g), ini=ini))
    L["cvar"] = []
    for cv in caso["cvar"]:
        nome, base, val = cv[:3]
        est = cv[3] if len(cv) > 3 else 0
        L["cvar"].append(dict(nome=nome, base=base, val=avaliar(val, loc, g), est=est))
    L["fixos"] = [dict(nome=f[0], val=avaliar(f[1], loc, g), ini=(f[2] if len(f) > 2 else 1)) for f in caso["fixos"]]
    L["pessoal"] = [dict(cargo=p[0], qtd=avaliar(p[1], loc, g), sal=avaliar(p[2], loc, g), ini=(p[3] if len(p) > 3 else 1))
                    for p in caso["pessoal"]]
    L["socios"] = [dict(funcao=s[0], n=s[1], pl=avaliar(s[2], loc, g), ded=s[3], ini=(s[4] if len(s) > 4 else 1)) for s in caso["socios"]]
    inv = []
    for it in caso["investimento"]:
        cat, item, val, mes, vida, rev = it[:6]
        assert cat in CATS, f"categoria inválida: {cat}"
        v = avaliar(val, loc, g)
        inv.append(dict(cat=cat, item=item, val=v, mes=mes, vida=vida, rev=rev,
                        depm=(v / vida / 12 if vida > 0 else 0.0), L=(vida * 12 if vida > 0 else 1e9),
                        fin=(1 if (cat in CATS_FINANCIAVEIS and mes == 0) else 0)))
    L["inv"] = inv
    L["inv0"] = sum(i["val"] for i in inv if i["mes"] == 0)
    L["estoque0"] = sum(i["val"] for i in inv if i["mes"] == 0 and i["cat"] == "Estoque inicial")
    L["base_fin"] = sum(i["val"] for i in inv if i["fin"])
    # o estoque comprado no mês 0 fica dentro do capital de giro (NCG) e volta por ele no fim: não entra de novo na liquidação
    L["liq"] = sum(i["val"] * i["rev"] for i in inv if not (i["mes"] == 0 and i["cat"] == "Estoque inicial"))
    L["giro"] = float(caso["giro"])
    L["cont"] = caso.get("contingencia_pct", 0.10) * L["inv0"]
    L["inv_total"] = L["inv0"] + L["giro"] + L["cont"]
    L["fin_eff"] = g["fin_global"] if g["fin_global"] > 0 else caso.get("fin_pct", 0.0)
    L["L0"] = L["fin_eff"] * L["base_fin"]
    L["cap_proprio"] = L["inv_total"] - L["L0"]
    L["reserva"] = g["capital"] - L["cap_proprio"]
    # avaliação qualitativa
    av = caso["avaliacao"]
    L["notas"] = {dim: {k: av[dim].get(k) for k, _ in subs} for dim, subs in AVAL.items()}
    return L


def nota_pessoal(hc):
    for i, lim in enumerate(PESSOAL_FAIXAS):
        if hc <= lim:
            return i + 1
    return 5


# ------------------------------------------------------------------ projeção de um cenário
def projetar(caso, g, L, m, tma, mult_saida):
    mat = caso["maturacao"]
    trib = caso["tributos"]
    ncgp = caso.get("ncg", {})
    saz = caso.get("sazonalidade") or [1.0] * 12
    cres = mat.get("crescimento", (1.0, 1.0, 1.0))
    d0 = g["data_inicio"]
    ini = mat["inicio"] + m["atraso"]
    N = max(1.0, mat["meses"] * m["dur"])
    niv0 = mat.get("nivel_inicial", 0.0)
    nl = len(L["linhas"])
    R = {k: [0.0] * NP for k in ("fator", "aj", "rec", "rbt", "anx", "aliq", "imp", "rl", "cv", "cve", "mc", "fix", "sal", "hc", "folha",
                                  "prol", "ebitda", "dep", "ebit", "juros", "irpj", "ll", "ncg", "dncg", "capex", "fcl", "amo",
                                  "div", "fca", "caixa", "acum", "fcld", "acumd", "fd")}
    R["vol"] = [[0.0] * NP for _ in range(nl)]
    R["pre"] = [[0.0] * NP for _ in range(nl)]
    R["recl"] = [[0.0] * NP for _ in range(nl)]
    R["cvk"] = [[0.0] * NP for _ in L["cvar"]]
    enc, ben, encpl = caso.get("encargos", 0.0), caso.get("beneficio", 0.0), caso.get("encargo_prolabore", 0.0)
    L0 = L["L0"] * m["capex"]
    a = L0 / max(1, g["fin_prazo"] - g["fin_carencia"])
    saldo = L0
    ncg_ant = L["estoque0"]
    fcl0 = -L["inv0"] * m["capex"]
    acum = fcl0
    acumd = fcl0
    caixa = L["giro"] + L["cont"] - (m["capex"] - 1) * L["inv0"] * (1 - L["fin_eff"])
    caixa0 = caixa
    datas = [d0]
    for p, (t_fim, n) in enumerate(PERIODOS):
        t_ini = t_fim - n + 1
        t_mid = t_fim if n == 1 else t_fim - 5.5
        datas.append(edate(d0, t_fim))
        if n == 1:
            cal = (d0.month - 1 + t_fim - 1) % 12 + 1
            s, cg = saz[cal - 1], 1.0
        else:
            s, cg = 1.0, cres[p - 24]
        ramp = 0.0 if t_mid < ini else min(1.0, niv0 + (1 - niv0) * (t_mid - ini) / N)
        fator = ramp * s * cg * m["vol"]
        R["fator"][p] = fator
        # reação da gestão: parte da folha acompanha o volume do cenário em relação ao volume do plano (base) no mesmo período
        ramp_b = 0.0 if t_mid < mat["inicio"] else min(1.0, niv0 + (1 - niv0) * (t_mid - mat["inicio"]) / max(1.0, mat["meses"]))
        fat_b = ramp_b * s * cg
        aj = 1.0 + g.get("reacao_equipe", 0.0) * ((1.0 if fat_b <= 0 else min(1.5, fator / fat_b)) - 1.0)
        R["aj"][p] = aj
        rec = 0.0
        for i, ln in enumerate(L["linhas"]):
            gate = 1.0 if t_mid >= ln["ini"] + m["atraso"] else 0.0
            v = ln["vol"] * fator * n * gate
            pr = ln["preco"] * m["preco"]
            R["vol"][i][p], R["pre"][i][p], R["recl"][i][p] = v, pr, v * pr
            rec += v * pr
        R["rec"][p] = rec
        # folha (antes dos tributos: o fator R depende dela)
        sal = sum(x["qtd"] * x["sal"] * ativos(t_ini, t_fim, n, x["ini"]) for x in L["pessoal"]) * aj
        hcm = sum(x["qtd"] * ativos(t_ini, t_fim, n, x["ini"]) for x in L["pessoal"]) * aj
        R["sal"][p] = sal
        R["hc"][p] = sum(x["qtd"] for x in L["pessoal"] if x["ini"] <= t_fim)
        folha = (sal * (1 + enc) + hcm * ben) * m["fixo"]
        plb = sum(x["n"] * x["pl"] * x["ded"] * ativos(t_ini, t_fim, n, x["ini"]) for x in L["socios"])
        prol = plb * (1 + encpl)
        R["folha"][p], R["prol"][p] = folha, prol
        # tributos sobre a receita
        if n == 1:
            rbt = (sum(R["rec"][:p + 1]) / (p + 1) * 12) if t_fim <= 12 else sum(R["rec"][p - 11:p + 1])
        else:
            rbt = rec
        R["rbt"][p] = rbt
        if trib["regime"] == 1:
            anx = trib["anexo"]
            if anx == 6:
                fr = (sal + plb) / rec if rec > 0 else 0.0
                anx = 3 if fr >= g["fator_r"] else 5
            R["anx"][p] = anx
            aliq = trib.get("aliq_excesso", 0.17) if rbt > g["limite_simples"] else simples_aliquota(rbt, anx, g)
        else:
            aliq = trib["aliq_receita"]
        R["aliq"][p] = aliq
        imp = rec * aliq
        R["imp"][p], R["rl"][p] = imp, rec - imp
        cv = cve = 0.0
        for k, c in enumerate(L["cvar"]):
            b = c["base"]
            if b.startswith("vol"):
                x = R["vol"][int(b[3:]) - 1][p] * c["val"] * m["cvar"]
            elif b == "rec":
                x = rec * c["val"]
            else:
                x = R["recl"][int(b[3:]) - 1][p] * c["val"]
            R["cvk"][k][p] = x
            cv += x
            if c["est"]:
                cve += x
        R["cv"][p], R["cve"][p] = cv, cve
        mc = rec - imp - cv
        R["mc"][p] = mc
        fix = sum(x["val"] * ativos(t_ini, t_fim, n, x["ini"]) for x in L["fixos"]) * m["fixo"]
        R["fix"][p] = fix
        ebitda = mc - fix - folha - prol
        R["ebitda"][p] = ebitda
        dep = sum(i["depm"] * (n if i["mes"] < t_ini else (t_fim - i["mes"] if i["mes"] < t_fim else 0)) for i in L["inv"]) * m["capex"]
        R["dep"][p] = dep
        ebit = ebitda - dep
        R["ebit"][p] = ebit
        am_meses = max(0, min(t_fim, g["fin_prazo"]) - max(t_ini, g["fin_carencia"] + 1) + 1)
        amo = min(saldo, a * am_meses)
        novo = saldo - amo
        juros = (saldo + novo) / 2 * g["fin_mes"] * n
        saldo = novo
        R["amo"][p], R["div"][p], R["juros"][p] = amo, saldo, juros
        irpj = rec * trib.get("irpj_csll", 0.0) if trib["regime"] != 1 else 0.0
        R["irpj"][p] = irpj
        R["ll"][p] = ebit - juros - irpj
        # contas a receber + estoque (nunca abaixo do estoque inicial comprado no mês 0) - fornecedores
        ncg = (rec / n * ncgp.get("pmr", 0) / 30 + max(L["estoque0"], cve / n * ncgp.get("pme", 0) / 30)
               - cve / n * ncgp.get("pmp", 0) / 30)
        R["ncg"][p], R["dncg"][p] = ncg, ncg - ncg_ant
        dn = ncg - ncg_ant
        ncg_ant = ncg
        tf = min(t_fim, 59.9)
        capex = sum(i["val"] * (math.floor((tf - i["mes"]) / i["L"]) - math.floor((t_ini - 1 - i["mes"]) / i["L"])) for i in L["inv"]) * m["capex"]
        R["capex"][p] = capex
        fcl = ebitda - irpj - dn - capex
        R["fcl"][p] = fcl
        acum += fcl
        R["acum"][p] = acum
        fd = 1 / (1 + tma) ** ((datas[p + 1] - datas[0]).days / 365.0)      # mesma base de dias do VPL (XNPV)
        R["fd"][p] = fd
        R["fcld"][p] = fcl * fd
        acumd += fcl * fd
        R["acumd"][p] = acumd
        fca = fcl - juros - amo
        R["fca"][p] = fca
        caixa += fca
        R["caixa"][p] = caixa
    # valor residual
    liq = L["liq"] * m["capex"] + R["ncg"][-1]
    vr = max(liq, mult_saida * max(0.0, R["fcl"][-1]))
    fl = [fcl0] + R["fcl"]
    flvr = list(fl)
    flvr[-1] += vr
    fca = [fcl0 + L0] + R["fca"]
    fca[-1] += vr - R["div"][-1]

    def payback(ac0, acs):
        ant, tant = ac0, 0
        for p, (t_fim, n) in enumerate(PERIODOS):
            if ant < 0 <= acs[p]:
                return tant + (-ant) / (acs[p] - ant) * n
            ant, tant = acs[p], t_fim
        return NAN
    A3 = 24
    rec3 = R["rec"][A3]
    fixm = (R["fix"][A3] + R["folha"][A3] + R["prol"][A3]) / 12
    mcp = R["mc"][A3] / rec3 if rec3 else NAN
    pe = fixm / mcp if (rec3 and mcp > 0) else NAN
    tir = xirr(flvr, datas)
    mes_eb = NAN
    for p in range(24):
        if R["rec"][p] > 0 and R["ebitda"][p] >= 0:
            mes_eb = p + 1
            break
    cap_inv = -fcl0 - L["estoque0"] + sum(R["capex"][:A3 + 1]) + R["ncg"][A3]      # o estoque inicial já está na NCG
    k = dict(
        inv_t0=-fcl0, inv_total=L["inv_total"], cap_proprio=L["cap_proprio"], reserva=L["reserva"],
        aporte=max(0.0, -min([caixa0] + R["caixa"])), expo=-min(0.0, min([fcl0] + R["acum"])),
        rec_m=rec3 / 12, ebitda_m=R["ebitda"][A3] / 12, mg=(R["ebitda"][A3] / rec3 if rec3 else NAN), mcp=mcp,
        ll_m=R["ll"][A3] / 12, pe=pe, pe_pct=(pe / (rec3 / 12) if rec3 and not isnan(pe) else NAN),
        vpl=xnpv(tma, flvr, datas), tir=tir, tir_nom=((1 + tir) * (1 + g["ipca"]) - 1 if not isnan(tir) else NAN),
        tir_svr=xirr(fl, datas), tir_acion=(tir if L0 == 0 else xirr(fca, datas)),
        pb=payback(fcl0, R["acum"]), pbd=payback(fcl0, R["acumd"]),
        roi=(sum(fl) / L["inv_total"]), roic=((R["ebit"][A3] - R["irpj"][A3]) / cap_inv if cap_inv > 0 else NAN),
        mes_ebitda=mes_eb, fcl5=sum(R["fcl"]), autofin=(sum(R["fcl"][24:]) / 3 / -fcl0 if fcl0 else NAN),
        renda_soc=(sum(R["fcl"][24:]) + sum(R["prol"][24:])) / 3,
        hc24=R["hc"][23], hc60=R["hc"][26], vr=vr, tma=tma,
        rec_a=[sum(R["rec"][:12]), sum(R["rec"][12:24])] + R["rec"][24:],
        ebitda_a=[sum(R["ebitda"][:12]), sum(R["ebitda"][12:24])] + R["ebitda"][24:],
        ll_a=[sum(R["ll"][:12]), sum(R["ll"][12:24])] + R["ll"][24:],
        fcl_a=[sum(R["fcl"][:12]), sum(R["fcl"][12:24])] + R["fcl"][24:],
        prol_a=[sum(R["prol"][:12]), sum(R["prol"][12:24])] + R["prol"][24:],
        caixa_a=[R["caixa"][11], R["caixa"][23]] + R["caixa"][24:],
    )
    return dict(R=R, k=k, fl=fl, flvr=flvr, datas=datas)


def multiplicadores(caso, g):
    ms = {"B": dict(BASE)}
    for s in ("P", "O"):
        d = dict(BASE)
        d.update({k: v for k, v in caso["cenarios"][s].items() if k in BASE})
        ms[s] = d
    ch = g["choque"]
    for cod, _rot, var in TORNADO:
        d = dict(BASE)
        if var == "atraso":
            d["atraso"] = g["choque_atraso"]
        elif var in ("vol", "preco"):
            d[var] = 1 - ch
        else:
            d[var] = 1 + ch
        ms[cod] = d
    return ms


def calcular(caso, g=None):
    g = g or globais_padrao()
    L = locais(caso, g)
    ms = multiplicadores(caso, g)
    # a classe de risco (e a TMA) depende das notas; a nota de equipe depende do quadro no mês 24 do cenário base
    hc24 = sum(x["qtd"] for x in L["pessoal"] if x["ini"] <= 24)
    notas = {dim: dict(v) for dim, v in L["notas"].items()}
    notas["complexidade"]["pessoal"] = nota_pessoal(hc24)
    medias = {dim: sum(v.values()) / len(v) for dim, v in notas.items()}
    classe = int(min(5, max(1, math.floor(medias["risco"] + 0.5))))
    tma = g["tesouro"] + g[f"premio{classe}"]
    mult = caso.get("multiplo_saida") or g[f"mult{classe}"]
    out = {s: projetar(caso, g, L, m, tma, mult) for s, m in ms.items()}
    kb = out["B"]["k"]
    kb["vpl_esp"] = g["prob_p"] * out["P"]["k"]["vpl"] + g["prob_b"] * kb["vpl"] + g["prob_o"] * out["O"]["k"]["vpl"]
    kb["ivpl"] = kb["vpl_esp"] / L["inv_total"]
    if kb["vpl"] > 0:
        ver = "ATRATIVO" if out["P"]["k"]["vpl"] > 0 else "ATRATIVO COM RISCO"
    else:
        ver = "MARGINAL" if (not isnan(kb["tir"]) and kb["tir"] >= g["tesouro"]) else "NÃO ATRATIVO"
    kb["veredito"] = ver
    kb["socios_fte"] = sum(x["n"] * x["ded"] for x in L["socios"] if x["ini"] <= 24)
    return dict(L=L, cen=out, medias=medias, notas=notas, classe=classe, tma=tma, mult=mult, ms=ms)
