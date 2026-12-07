# -*- coding: utf-8 -*-
"""Aba Premissas: entradas globais, tabelas do Simples Nacional e réguas das notas qualitativas."""
from estilo import *
from parametros import GLOBAIS, SIMPLES, AVAL
from openpyxl.worksheet.datavalidation import DataValidation

G = {}      # chave -> referência absoluta (ex.: Premissas!$C$6)


def _ref(r, col="C"):
    return f"Premissas!${col}${r}"


def build(wb):
    ws = wb.create_sheet("Premissas")
    faixa_titulo(ws, "PREMISSAS GLOBAIS — valem para todas as abas de negócio",
                 "Fonte azul em fundo amarelo = entrada editável. Amarelo forte = premissa-chave. Tudo em R$ constantes (termos reais).", 14)
    for c, w in zip("ABCDEFGHIJKLMN", (74, 11, 15, 2, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13)):
        ws.column_dimensions[c].width = w
    r = 4
    for it in GLOBAIS:
        if it[0] == "sec":
            r += 1
            secao(ws, r, it[1], 14)
            r += 1
            continue
        k, lab, un, v, fmt, key, nt = it
        ws.cell(r, 1, lab).font = font()
        ws.cell(r, 2, un).font = font(GRAY, italic=True)
        entrada(ws.cell(r, 3), v, fmt, key)
        if nt:
            nota(ws, r, nt, 5)
        G[k] = _ref(r)
        r += 1
    # derivados
    r += 1
    secao(ws, r, "DERIVADOS (calculados)", 14)
    r += 1
    loc = lambda k: G[k].split("!")[1]
    for k, lab, un, f, fmt, nt in (
        ("fin_real", "Taxa real do financiamento", "% a.a.", f"=(1+{loc('fin_taxa')})/(1+{loc('ipca')})-1", "pct2",
         "A dívida é tratada em termos reais (como se corrigida pela inflação), amortização constante."),
        ("fin_mes", "Taxa real mensal do financiamento", "% a.m.", None, "pct2", ""),
        ("tma1", "TMA real — classe de risco 1", "% a.a.", f"={loc('tesouro')}+{loc('premio1')}", "pct", "TMA = Tesouro IPCA+ real + prêmio da classe."),
        ("tma2", "TMA real — classe de risco 2", "% a.a.", f"={loc('tesouro')}+{loc('premio2')}", "pct", ""),
        ("tma3", "TMA real — classe de risco 3", "% a.a.", f"={loc('tesouro')}+{loc('premio3')}", "pct", ""),
        ("tma4", "TMA real — classe de risco 4", "% a.a.", f"={loc('tesouro')}+{loc('premio4')}", "pct", ""),
        ("tma5", "TMA real — classe de risco 5", "% a.a.", f"={loc('tesouro')}+{loc('premio5')}", "pct", ""),
    ):
        if k == "fin_mes":
            f = f"=(1+{G['fin_real'].split('!')[1]})^(1/12)-1"
        ws.cell(r, 1, lab).font = font()
        ws.cell(r, 2, un).font = font(GRAY, italic=True)
        formula(ws.cell(r, 3), f, fmt)
        if nt:
            nota(ws, r, nt, 5)
        G[k] = _ref(r)
        r += 1
    # Simples Nacional
    r += 1
    secao(ws, r, "SIMPLES NACIONAL — tabelas da LC 123/2006 (redação da LC 155/2016)", 14)
    r += 1
    cab_colunas(ws, r, ["Faixa (receita bruta de 12 meses a partir de)", "", "De (R$)", None, "Anexo I alíq.", "Anexo I ded.", "Anexo II alíq.",
                        "Anexo II ded.", "Anexo III alíq.", "Anexo III ded.", "Anexo IV alíq.", "Anexo IV ded.", "Anexo V alíq.", "Anexo V ded."],
                altura=30)
    ws.cell(r, 16, "Fatia do ISS (III)").font = font(bold=True)
    ws.column_dimensions["P"].width = 13
    r += 1
    r0 = r
    for i, f in enumerate(SIMPLES):
        ws.cell(r, 1, f"Faixa {i + 1}").font = font()
        entrada(ws.cell(r, 3), f[0], "brl2")
        c = 5
        for a, d in f[1:6]:
            entrada(ws.cell(r, c), a, "pct2")
            entrada(ws.cell(r, c + 1), d, "brl")
            c += 2
        entrada(ws.cell(r, 16), f[6], "pct")
        r += 1
    r1 = r - 1
    G["LIM"] = f"Premissas!$C${r0}:$C${r1}"
    for n, (ca, cd) in enumerate((("E", "F"), ("G", "H"), ("I", "J"), ("K", "L"), ("M", "N")), 1):
        G[f"A{n}"] = f"Premissas!${ca}${r0}:${ca}${r1}"
        G[f"D{n}"] = f"Premissas!${cd}${r0}:${cd}${r1}"
    G["ISS"] = f"Premissas!$P${r0}:$P${r1}"
    nota(ws, r, "Alíquota efetiva = (receita de 12 meses × alíquota nominal − parcela a deduzir) ÷ receita de 12 meses. Anexo I = comércio; II = indústria; "
                "III = serviços (e serviços do Anexo V com fator R ≥ 28%); IV = construção, limpeza e vigilância (sem a contribuição patronal, paga à parte); "
                "V = serviços intelectuais com fator R < 28%. Código 6 nas abas = III ou V conforme o fator R de cada período. Código 7 = III sem ISS (locação de bens móveis).", 1)
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=14)
    ws.cell(r, 1).alignment = alin(None, "top", True)
    ws.row_dimensions[r].height = 42
    r += 2
    # réguas das notas
    secao(ws, r, "RÉGUAS DAS NOTAS QUALITATIVAS (1 a 5) — usadas na seção 9 de cada aba e no ranking do Dashboard", 14)
    r += 1
    regua = [
        ("Complexidade operacional", "1 = operação simples, poucos processos e licenças; 5 = muitas pessoas, licenças pesadas, estoque/frota e técnica difíceis. "
                                     "Média de: tamanho da equipe (automática), regulação, logística e complexidade técnica."),
        ("Risco", "1 = demanda contratada e previsível; 5 = mercado incerto, preço de commodity, regulação instável, execução difícil ou dependência de poucos clientes. "
                  "A média arredondada define a classe de risco, que define a TMA e o múltiplo de saída."),
        ("Escalabilidade", "1 = negócio local e limitado; 5 = replicável em outras praças ou equipes com pouco capital e pouca dependência dos sócios."),
        ("Aderência às competências", "1 = não usa as competências do grupo; 5 = engenharia, advocacia, finanças/precificação, dados/IA e gestão são vantagem direta."),
    ]
    for t, d in regua:
        ws.cell(r, 1, t).font = font(bold=True)
        x = ws.cell(r, 3, d)
        x.font = font()
        x.alignment = alin(None, "top", True)
        ws.merge_cells(start_row=r, start_column=3, end_row=r, end_column=14)
        ws.row_dimensions[r].height = 28
        r += 1
    r += 1
    cab_colunas(ws, r, ["Subcritério", None, "Dimensão"], [1, 2, 3])
    r += 1
    for dim, subs in AVAL.items():
        for k, d in subs:
            ws.cell(r, 1, d).font = font()
            ws.cell(r, 3, dim.capitalize()).font = font(GRAY)
            r += 1
    ws.freeze_panes = "A4"
    # validações
    dv = DataValidation(type="decimal", operator="between", formula1="0", formula2="0.9", showErrorMessage=True, error="Use de 0% a 90%.")
    ws.add_data_validation(dv)
    dv.add(G["fin_global"].split("!")[1].replace("$", ""))
    return ws
