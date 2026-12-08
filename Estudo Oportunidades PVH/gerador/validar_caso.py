# -*- coding: utf-8 -*-
"""Valida um business case (arquivo casos/bcNN_*.py com a variável CASO) e imprime os indicadores do motor de referência.

Uso: python3 validar_caso.py casos/bc07_exemplo.py
Sai com código 1 se houver ERRO (o caso não pode entrar na planilha assim). AVISOS pedem justificativa ou ajuste.
"""
import sys
import os
import math
import importlib.util
import motor
from parametros import globais_padrao, CATS, AVAL, MULTS, TORNADO

TXT = {"descricao": ["modelo", "problema", "publico", "produtos", "diferenciais", "expansao"],
       "mercado": ["porque_pvh", "demanda", "clientes", "concorrentes", "barreiras", "riscos_comerciais"],
       "operacao": ["estrutura", "equipamentos", "sistemas", "fornecedores", "papel_socios", "especialistas", "complexidade"],
       "implantacao": ["etapas", "prazo", "primeiros_clientes", "parcerias", "mvp"]}
OBRIG = ["cod", "aba", "nome", "segmento", "resumo", "descricao", "mercado", "fontes", "operacao", "pessoal", "socios", "investimento", "giro",
         "drivers", "receitas", "cvar", "fixos", "tributos", "ncg", "maturacao", "cenarios", "implantacao", "riscos", "avaliacao", "mvp"]
SEGMENTOS = ["Serviços ao agronegócio", "Produção agropecuária", "Agroindústria", "Engenharia e serviços técnicos", "Construção e locação",
             "Saneamento e meio ambiente", "Energia", "Tecnologia e serviços profissionais", "Saúde e segurança do trabalho", "Segurança e facilities",
             "Comercialização e logística"]


def carregar(caminho):
    spec = importlib.util.spec_from_file_location("caso_mod", caminho)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m.CASO


def brl(x):
    return "n/d" if (x is None or (isinstance(x, float) and math.isnan(x))) else f"{x:,.0f}".replace(",", ".")


def pct(x):
    return "n/d" if (x is None or (isinstance(x, float) and math.isnan(x))) else f"{x * 100:.1f}%"


def validar(c, verbose=True):
    erros, avisos = [], []
    for k in OBRIG:
        if k not in c:
            erros.append(f"campo obrigatório ausente: {k}")
    if erros:
        return erros, avisos, None
    if not (c["cod"].startswith("BC") and len(c["cod"]) == 4):
        erros.append("cod deve ser BCnn")
    if len(c["aba"]) > 31 or not c["aba"].startswith(c["cod"] + "_") or any(ch in c["aba"] for ch in " /\\?*[]:'"):
        erros.append("aba deve ser 'BCnn_Nome_Sem_Espacos' com até 31 caracteres (sem acentos problemáticos, espaços ou símbolos)")
    if c["segmento"] not in SEGMENTOS:
        erros.append(f"segmento deve ser um de: {SEGMENTOS}")
    if len(c["resumo"]) > 170:
        avisos.append("resumo com mais de 170 caracteres (deve caber em uma linha)")
    for sec, ks in TXT.items():
        for k in ks:
            t = c[sec].get(k, "")
            if not isinstance(t, str) or len(t) < 60:
                erros.append(f"texto curto ou ausente: {sec}.{k} (mínimo 60 caracteres, com conteúdo específico)")
            elif len(t) > 1100:
                avisos.append(f"texto longo: {sec}.{k} ({len(t)} caracteres; máximo recomendado 1.100)")
    if not c["mvp"].get("texto") or c["mvp"].get("valor", 0) <= 0:
        erros.append("mvp precisa de 'valor' (> 0) e 'texto'")
    fts = c["fontes"]
    if len(fts) < 4:
        erros.append("mínimo de 4 fontes de evidência")
    if sum(1 for f in fts if isinstance(f[1], str) and f[1].startswith("http")) < 3:
        erros.append("mínimo de 3 fontes com URL (http...)")
    for f in fts:
        if len(f) < 3 or f[2] not in ("alta", "média", "baixa"):
            erros.append(f"fonte sem confiança (alta/média/baixa): {f[0][:40]}")
    for it in c["investimento"]:
        if it[0] not in CATS:
            erros.append(f"categoria de investimento inválida: {it[0]} (use {CATS})")
        if not (0 <= it[5] <= 1.2):
            erros.append(f"revenda fora de 0-1: {it[1]}")
        if it[3] < 0 or it[3] > 59:
            erros.append(f"mês do desembolso fora de 0-59: {it[1]}")
    if not any(it[3] == 0 for it in c["investimento"]):
        erros.append("nenhum investimento no mês 0")
    if not (1 <= len(c["receitas"]) <= 4):
        erros.append("use de 1 a 4 linhas de receita")
    nl = len(c["receitas"])
    for cv in c["cvar"]:
        b = cv[1]
        ok = b == "rec" or (b[:3] in ("vol", "rec") and b[3:].isdigit() and 1 <= int(b[3:]) <= nl)
        if not ok:
            erros.append(f"base de custo variável inválida: {b} (use vol1..vol{nl}, rec1..rec{nl} ou rec)")
    saz = c.get("sazonalidade")
    if saz is not None:
        if len(saz) != 12 or abs(sum(saz) / 12 - 1) > 0.011:
            erros.append("sazonalidade precisa de 12 fatores com média 1,00")
    for s in ("P", "O"):
        for k in c["cenarios"][s]:
            if k not in MULTS:
                erros.append(f"multiplicador desconhecido no cenário {s}: {k}")
    P, O = c["cenarios"]["P"], c["cenarios"]["O"]
    if P.get("vol", 1) > 1 or O.get("vol", 1) < 1 or P.get("preco", 1) > 1 or P.get("cvar", 1) < 1 or P.get("fixo", 1) < 1:
        erros.append("cenário pessimista deve piorar (vol e preço ≤ 1; custos ≥ 1) e o otimista melhorar")
    if not c["cenarios"].get("justificativa"):
        erros.append("cenarios.justificativa ausente")
    for dim, subs in AVAL.items():
        for k, _d in subs:
            if dim == "complexidade" and k == "pessoal":
                continue
            v = c["avaliacao"].get(dim, {}).get(k)
            if not isinstance(v, int) or not (1 <= v <= 5):
                erros.append(f"nota ausente ou fora de 1-5: avaliacao.{dim}.{k}")
        if not c["avaliacao"].get(dim, {}).get("nota"):
            erros.append(f"justificativa ausente: avaliacao.{dim}.nota")
    if len(c["riscos"]) < 4:
        erros.append("liste ao menos 4 riscos com mitigadores")
    if not c["socios"]:
        avisos.append("nenhum sócio na operação: confirme que o negócio roda só com funcionários e inclua um gerente na folha")
    for s in c["socios"]:
        if s[2] and s[2] < 5000:
            avisos.append(f"pró-labore abaixo de R$ 5.000 para '{s[0]}': use remuneração de mercado")
    t = c["tributos"]
    if t["regime"] not in (1, 2):
        erros.append("tributos.regime deve ser 1 (Simples) ou 2 (alíquotas fixas)")
    if t["regime"] == 1 and t.get("anexo") not in (1, 2, 3, 4, 5, 6, 7):
        erros.append("tributos.anexo deve ser 1..7")
    if t["regime"] == 2 and t.get("aliq_receita", 0) <= 0:
        erros.append("regime 2 exige aliq_receita > 0")
    if erros:
        return erros, avisos, None
    g = globais_padrao()
    try:
        r = motor.calcular(c, g)
    except Exception as e:                      # noqa
        erros.append(f"o motor falhou: {type(e).__name__}: {e}")
        return erros, avisos, None
    kb, kp, ko = (r["cen"][s]["k"] for s in ("B", "P", "O"))
    R = r["cen"]["B"]["R"]
    if kb["aporte"] > 1:
        # negócio que não se sustenta na maturidade (EBITDA ou caixa do ano 5 negativo): o giro só precisa cobrir os 24 primeiros meses
        estrutural = kb["ebitda_a"][4] <= 0 or kb["fcl_a"][4] <= 0
        falta24 = max(0.0, -min(R["caixa"][:24]))
        if not estrutural:
            erros.append(f"capital de giro insuficiente no cenário base: faltam R$ {brl(kb['aporte'])}. Aumente 'giro' (o caixa não pode ficar negativo no base).")
        elif falta24 > 1:
            erros.append(f"capital de giro insuficiente nos 24 primeiros meses do cenário base: faltam R$ {brl(falta24)}. Aumente 'giro'.")
        else:
            avisos.append("o negócio NÃO SE SUSTENTA no cenário base (EBITDA ou caixa negativo no ano 5). Reveja escala, preço e custos dentro da faixa do dossiê; "
                          "se continuar assim, mantenha o caso como não atrativo e diga isso com clareza em 'resumo', 'indicadores.leitura' e 'implantacao'.")
    if kb["cap_proprio"] > g["capital"] + 1:
        avisos.append(f"capital próprio de R$ {brl(kb['cap_proprio'])} supera o R$ 1 milhão: use financiamento (fin_pct), reduza a escala ou explique a implantação em fases")
    if kb["inv_total"] < 120000:
        avisos.append("investimento total abaixo de R$ 120 mil: confirme se o caso está na escala certa para 5 sócios")
    if kb["rec_m"] <= 0:
        erros.append("receita estabilizada zerada")
    else:
        if kb["mg"] > 0.45:
            avisos.append(f"margem EBITDA de {pct(kb['mg'])} no ano 3 é alta: confira custos esquecidos (pró-labore, manutenção, comercial, perdas)")
        if kb["mg"] < 0:
            avisos.append("EBITDA negativo no ano 3 do cenário base")
        if not math.isnan(kb["pe_pct"]) and kb["pe_pct"] > 0.9:
            avisos.append(f"ponto de equilíbrio em {pct(kb['pe_pct'])} da receita madura: negócio muito apertado")
    if not math.isnan(kb["tir"]) and kb["tir"] > 0.8:
        avisos.append(f"TIR base de {pct(kb['tir'])} é muito alta: revise volume, preço e maturação (premissas conservadoras)")
    if not math.isnan(kb["pb"]) and kb["pb"] < 12:
        avisos.append(f"payback de {kb['pb']:.0f} meses é curto demais para ser crível: revise")
    if t["regime"] == 1 and max(R["rbt"]) > g["limite_simples"]:
        avisos.append("receita de 12 meses passa de R$ 4,8 milhões: fora do Simples (o modelo aplica aliq_excesso); considere regime 2")
    if kb["hc24"] == 0 and kb["rec_m"] > 60000 and kb["socios_fte"] < 2:
        avisos.append("receita relevante sem funcionários: confira o quadro de pessoal")
    if kp["vpl"] > 0 and kp["tir"] > 0.5:
        avisos.append("mesmo o cenário pessimista dá TIR acima de 50%: o pessimista está brando ou o base está otimista")
    if verbose:
        print(f"\n=== {c['cod']} — {c['nome']} ===")
        print(f"classe de risco {r['classe']} | TMA real {pct(r['tma'])} | múltiplo de saída {r['mult']}x | notas: " +
              ", ".join(f"{d} {v:.1f}" for d, v in r["medias"].items()))
        print(f"{'indicador':46s} {'pessimista':>14s} {'base':>14s} {'otimista':>14s}")
        for k, rot, f in (("inv_total", "Investimento total planejado", brl), ("inv_t0", "Desembolso inicial", brl), ("cap_proprio", "Capital próprio", brl),
                          ("reserva", "Reserva do R$ 1 mi", brl), ("aporte", "Aporte adicional", brl), ("expo", "Exposição máxima de caixa", brl),
                          ("rec_m", "Receita mensal estabilizada", brl), ("ebitda_m", "EBITDA mensal estabilizado", brl), ("mg", "Margem EBITDA ano 3", pct),
                          ("mcp", "Margem de contribuição", pct), ("pe_pct", "Ponto de equilíbrio (% receita)", pct), ("vpl", "VPL", brl),
                          ("tir", "TIR real", pct), ("tir_svr", "TIR sem valor residual", pct), ("tir_acion", "TIR do acionista", pct),
                          ("pb", "Payback simples (meses)", lambda x: "n/d" if math.isnan(x) else f"{x:.1f}"),
                          ("pbd", "Payback descontado (meses)", lambda x: "n/d" if math.isnan(x) else f"{x:.1f}"),
                          ("roi", "ROI 5 anos", pct), ("roic", "ROIC ano 3", pct), ("fcl5", "FCL acumulado anos 1-5", brl),
                          ("mes_ebitda", "1º mês de EBITDA positivo", lambda x: "n/d" if math.isnan(x) else f"{x:.0f}"),
                          ("hc24", "Funcionários no mês 24", lambda x: f"{x:.0f}")):
            print(f"{rot:46s} {f(kp[k]):>14s} {f(kb[k]):>14s} {f(ko[k]):>14s}")
        print(f"VPL esperado {brl(kb['vpl_esp'])} | sócios dedicados {kb['socios_fte']:.1f} | veredito: {kb['veredito']}")
        print("Resumo anual (base): receita", [brl(x) for x in kb["rec_a"]])
        print("                     EBITDA ", [brl(x) for x in kb["ebitda_a"]])
        print("                     FCL    ", [brl(x) for x in kb["fcl_a"]])
        print("                     caixa  ", [brl(x) for x in kb["caixa_a"]])
        print("Tornado (variação do VPL):", ", ".join(f"{rot}: {brl(r['cen'][cod]['k']['vpl'] - kb['vpl'])}" for cod, rot, _v in TORNADO))
        print("Alíquota efetiva de tributos no ano 3:", pct(R["aliq"][24]), "| receita por funcionário/mês no ano 3:",
              brl(kb["rec_m"] / max(1, R["hc"][24])))
    return erros, avisos, r


if __name__ == "__main__":
    caso = carregar(sys.argv[1])
    erros, avisos, _r = validar(caso)
    for a in avisos:
        print("AVISO:", a)
    for e in erros:
        print("ERRO:", e)
    print("\nRESULTADO:", "REPROVADO (corrija os erros)" if erros else ("APROVADO COM AVISOS" if avisos else "APROVADO"))
    sys.exit(1 if erros else 0)
