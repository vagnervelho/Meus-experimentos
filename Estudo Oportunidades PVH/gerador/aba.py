# -*- coding: utf-8 -*-
"""Constrói a aba de um business case. Todas as abas têm o mesmo desenho e o mesmo motor de fórmulas.

Layout: A rótulo | B unidade | C mês 0 ou valor | D..AA meses 1-24 | AB..AD anos 3-5 | AF..AJ resumo anual | AK total.
Tokens nas fórmulas dos casos: {chave} = premissa da própria aba; [chave] = premissa global (aba Premissas).
"""
import re
from estilo import *
from premissas import G
from parametros import (PERIODOS, ROTULOS, CATS, CATS_FINANCIAVEIS, MULTS, MULT_ROT, BASE, TORNADO, CEN_NOME, AVAL)
from openpyxl.worksheet.datavalidation import DataValidation

TOK = re.compile(r"\{([A-Za-z0-9_]+)\}")
GTOK = re.compile(r"\[([A-Za-z0-9_]+)\]")
KCOL = {"P": 3, "B": 4, "O": 5}                      # colunas do painel de indicadores
SCOL = {"P": "C", "B": "D", "O": "E", "T1": "F", "T2": "G", "T3": "H", "T4": "I", "T5": "J", "T6": "K"}   # tabela de cenários
UA, UZ = L(CP[0]), L(CP[-1])                          # D .. AD
M1, M24 = L(CMESES[0]), L(CMESES[-1])                 # D .. AA
A3, A5 = L(CANOS[0]), L(CANOS[-1])                    # AB .. AD

KPIS = [  # (chave, rótulo, unidade, formato, só_base, como ler)
    ("veredito", "Veredito", "", "gen", True,
     "ATRATIVO: VPL > 0 no base e no pessimista · ATRATIVO COM RISCO: só no base · MARGINAL: TIR entre o Tesouro e a TMA · NÃO ATRATIVO: abaixo do Tesouro."),
    ("inv_total", "Investimento total planejado (desembolso + capital de giro + contingência)", "R$", "brl", False, "Capital a comprometer. Compare com o R$ 1 milhão disponível."),
    ("inv_t0", "Desembolso inicial (mês 0)", "R$", "brl", False, "Equipamentos, obras, veículos, estoque inicial, licenças e marketing de lançamento."),
    ("cap_proprio", "Capital próprio necessário", "R$", "brl", False, "Investimento total menos o financiamento (se houver)."),
    ("reserva", "Reserva remanescente do capital dos sócios", "R$", "brl", False, "Capital disponível (aba Premissas) menos o capital próprio deste negócio."),
    ("aporte", "Aporte adicional necessário (se o caixa ficar negativo)", "R$", "brl", False, "Maior saldo negativo do caixa depois de usar o capital de giro e a contingência."),
    ("expo", "Exposição máxima de caixa (vale do fluxo acumulado)", "R$", "brl", False, "Quanto dinheiro o projeto consome antes de começar a devolver."),
    ("rec_m", "Receita bruta mensal estabilizada (ano 3)", "R$/mês", "brl", False, ""),
    ("ebitda_m", "EBITDA mensal estabilizado (ano 3)", "R$/mês", "brl", False, "Depois do pró-labore de mercado dos sócios que trabalham no negócio."),
    ("mg", "Margem EBITDA (ano 3)", "%", "pct", False, ""),
    ("mcp", "Margem de contribuição (ano 3, sobre a receita bruta)", "%", "pct", False, "Receita menos tributos e custos variáveis."),
    ("ll_m", "Lucro líquido mensal (ano 3)", "R$/mês", "brl", False, "Lucro contábil: não é caixa (ver FCL)."),
    ("pe", "Ponto de equilíbrio (receita mensal)", "R$/mês", "brl", False, "Custos fixos, folha e pró-labore ÷ margem de contribuição."),
    ("pe_pct", "Ponto de equilíbrio (% da receita estabilizada)", "%", "pct", False, "Abaixo de 60% há folga; acima de 85% qualquer tropeço dá prejuízo."),
    ("mes_ebitda", "Primeiro mês com EBITDA positivo", "mês", "gen", False, ""),
    ("tma", "Taxa de desconto real (TMA) da classe de risco", "% a.a.", "pct", False, "Tesouro IPCA+ real + prêmio da classe de risco (seção 6)."),
    ("vpl", "VPL (com valor residual)", "R$", "brl", False, "> 0: cria valor acima da TMA."),
    ("vpl_esp", "VPL esperado (ponderado pelos três cenários)", "R$", "brl", True, "Probabilidades na aba Premissas."),
    ("tir", "TIR real (com valor residual)", "% a.a.", "pct", False, "Compare com a TMA e com o Tesouro IPCA+."),
    ("tir_nom", "TIR nominal equivalente", "% a.a.", "pct", False, "(1 + TIR real) × (1 + IPCA) − 1. Compare com o CDI."),
    ("tir_svr", "TIR real sem valor residual", "% a.a.", "pct", False, "Visão conservadora: só o caixa dos 5 anos."),
    ("tir_acion", "TIR real do acionista (com financiamento)", "% a.a.", "pct", False, "Igual à TIR do projeto quando não há financiamento."),
    ("pb", "Payback simples", "meses", "num", False, "Sem valor residual. '> 60' = não recupera em 5 anos."),
    ("pbd", "Payback descontado", "meses", "num", False, "Fluxos descontados pela TMA."),
    ("roi", "ROI acumulado em 5 anos (FCL líquido ÷ investimento total)", "%", "pct", False, "Caixa gerado menos o desembolso, sem valor residual, sobre o capital comprometido."),
    ("roic", "ROIC no ano 3 (EBIT após tributos ÷ capital investido)", "%", "pct", False, "Capital investido = desembolsos até o ano 3 + capital de giro em uso."),
    ("fcl5", "Fluxo de caixa livre acumulado nos anos 1 a 5", "R$", "brl", False, "Antes do desembolso inicial e sem valor residual."),
    ("autofin", "Autofinanciamento (FCL médio dos anos 3-5 ÷ desembolso inicial)", "×", "mult", False, "1,0x = o caixa de um ano paga uma nova unidade igual."),
    ("renda_soc", "Renda anual dos sócios na maturidade (pró-labore + caixa livre; média dos anos 3 a 5)", "R$/ano", "brl", False,
     "Visão de quem trabalha no negócio: soma o pró-labore (salário dos sócios que operam) ao caixa livre que pode ser distribuído."),
    ("hc24", "Funcionários no mês 24", "nº", "num", False, ""),
    ("socios_fte", "Sócios dedicados (em tempo integral equivalente)", "nº", "num", True, "Soma das dedicações dos sócios que trabalham no negócio."),
]


class Aba:
    def __init__(self, wb, caso, previo=None):
        self.c = caso
        self.ws = wb.create_sheet(caso["aba"])
        self.ref = {}          # chave local -> $C$linha
        self.previo = previo   # referências de uma passada anterior (permite citar premissas que ficam mais abaixo na aba)
        self.r = 1
        self.kpi = {}          # chave -> linha do painel
        self.blocos = {}
        self.sh = f"'{caso['aba']}'"

    # ------------------------------------------------------------------ utilidades
    def res(self, f):
        if not isinstance(f, str):
            return f
        if not f.startswith("="):
            f = "=" + f
        f = TOK.sub(lambda m: self._local(m.group(1)), f)
        return GTOK.sub(lambda m: G[m.group(1)], f)

    def _local(self, k):
        if k in self.ref:
            return self.ref[k]
        if self.previo is None:
            return "$A$1"                      # 1ª passada: só para descobrir as posições
        return self.previo[k]

    def val(self, v, cell, fmt="num", chave=False):
        """Número -> entrada; texto com fórmula -> fórmula resolvida."""
        if isinstance(v, str):
            formula(cell, self.res(v), fmt)
        else:
            entrada(cell, v, fmt, chave)

    def cab(self, titulo, sub=False):
        self.r += 1
        secao(self.ws, self.r, titulo, sub=sub)
        self.r += 1

    def rotulo(self, r, texto, un="", bold=False, indent=1, cinza=False):
        ws = self.ws
        x = ws.cell(r, CA, texto)
        x.font = font(GRAY if cinza else BLACK, bold, cinza)
        if indent and not bold:
            x.alignment = alin(indent=indent)
        if un:
            ws.cell(r, CB, un).font = font(GRAY, italic=True)

    def linha(self, chave, rot, un, v, fmt="num", nt="", destaque=False, bold=False, fill=None):
        """Premissa ou derivada com valor na coluna C."""
        r = self.r
        self.rotulo(r, rot, un, bold)
        x = self.ws.cell(r, C0)
        if isinstance(v, str) and (v.startswith("=") or "{" in v or "[" in v):
            formula(x, self.res(v), fmt, bold, fill)
        else:
            entrada(x, v, fmt, destaque)
        if nt:
            nota(self.ws, r, nt, CM1)
        if chave:
            self.ref[chave] = f"$C${r}"
        self.r += 1
        return r

    def texto(self, rot, txt):
        ws, r = self.ws, self.r
        x = ws.cell(r, CA, rot)
        x.font = font(bold=True)
        x.alignment = alin(None, "top")
        y = ws.cell(r, CB, txt)
        y.font = font()
        y.alignment = alin(None, "top", True)
        ws.merge_cells(start_row=r, start_column=CB, end_row=r, end_column=CTXT_FIM)
        ws.row_dimensions[r].height = max(15, 13.2 * (1 + len(txt) // 150))
        self.r += 1

    # ------------------------------------------------------------------ construção
    def build(self):
        c, ws = self.c, self.ws
        faixa_titulo(ws, f"{c['cod']} — {c['nome'].upper()}", c["resumo"])
        ws.column_dimensions["A"].width = 56
        ws.column_dimensions["B"].width = 12
        ws.column_dimensions["C"].width = 14
        for col in CMESES:
            ws.column_dimensions[L(col)].width = 11.5
        for col in CANOS + CRES + [CTOT]:
            ws.column_dimensions[L(col)].width = 13.5
        ws.column_dimensions[L(31)].width = 2
        x = ws.cell(3, 1, "← Voltar ao Dashboard")
        x.hyperlink = "#'Dashboard'!A1"
        x.font = font(LINK, underline="single")
        ws.cell(3, 3, f"Segmento: {c['segmento']}").font = font(GRAY, italic=True)
        # painel (preenchido no fim)
        secao(ws, 5, "PAINEL DE INDICADORES — retorno, caixa e risco (R$ constantes; detalhes nas seções 4 a 7)")
        cab_colunas(ws, 6, ["Indicador", "Unid.", "Pessimista", "Base", "Otimista", None, "Como ler"], [1, 2, 3, 4, 5, 6, 7])
        for i, (k, *_r) in enumerate(KPIS):
            self.kpi[k] = 7 + i
        self.r = 7 + len(KPIS)
        self.r_resumo = self.r + 1
        self.r = self.r_resumo + 14
        self.sec1_descricao()
        self.sec2_mercado()
        self.sec3_operacao()
        self.sec4_investimento()
        self.sec5_premissas()
        self.calendario()
        r_base = self.r                                  # o bloco base fica aqui; é escrito depois que as seções 6 e 7 definem suas células
        self.r += self.altura_bloco(True)
        self.sec6_reserva()
        self.sec6_indicadores()
        self.sec7_cenarios_inputs()
        self.sec7_resultados()
        self.blocos["B"] = self.bloco("B", "5.8 PROJEÇÃO FINANCEIRA — CENÁRIO BASE (24 meses + anos 3 a 5)", True, r0=r_base)
        self.sec8_implantacao()
        self.sec9_avaliacao()
        self.cab("APÊNDICE — projeções dos demais cenários (mesmas fórmulas do cenário base, com os multiplicadores da seção 7)")
        for s in ("P", "O"):
            self.blocos[s] = self.bloco(s, f"PROJEÇÃO — CENÁRIO {CEN_NOME[s].upper()}", True)
        self.cab("APÊNDICE — blocos do tornado (um choque adverso por vez; linhas agrupadas)")
        for cod, rot, _v in TORNADO:
            self.blocos[cod] = self.bloco(cod, f"TORNADO — {rot}", False)
        self.painel()
        self.resumo_anual()
        self.tornado_formulas()
        self.checks()
        ws.freeze_panes = "C4"
        ws.sheet_view.zoomScale = 85
        ws.sheet_properties.outlinePr.summaryBelow = False
        return self

    # 1 ----------------------------------------------------------------------------------------
    def sec1_descricao(self):
        self.cab("1. DESCRIÇÃO DO NEGÓCIO")
        d = self.c["descricao"]
        self.texto("Nome", self.c["nome"])
        for rot, k in (("Modelo de negócio", "modelo"), ("Problema resolvido", "problema"), ("Público-alvo", "publico"),
                       ("Produtos e serviços", "produtos"), ("Diferenciais", "diferenciais"), ("Possibilidades de expansão", "expansao")):
            self.texto(rot, d[k])

    # 2 ----------------------------------------------------------------------------------------
    def sec2_mercado(self):
        self.cab("2. ANÁLISE DE MERCADO")
        d = self.c["mercado"]
        for rot, k in (("Por que em Porto Velho", "porque_pvh"), ("Demanda potencial", "demanda"), ("Perfil dos clientes", "clientes"),
                       ("Concorrentes reais", "concorrentes"), ("Barreiras de entrada", "barreiras"), ("Riscos comerciais", "riscos_comerciais")):
            self.texto(rot, d[k])
        ws = self.ws
        self.rotulo(self.r, "Fontes de evidência (clique para abrir)", bold=True)
        self.r += 1
        for i, f in enumerate(self.c["fontes"], 1):
            desc, url = f[0], f[1]
            conf = f[2] if len(f) > 2 else ""
            r = self.r
            ws.cell(r, CA, f"Fonte {i}" + (f" (confiança {conf})" if conf else "")).font = font(GRAY, italic=True)
            ws.cell(r, CA).alignment = alin(indent=1)
            x = ws.cell(r, CB, desc + ((" — " + url) if url else ""))
            if url and url.startswith("http"):
                x.hyperlink = url
                x.font = font(LINK, underline="single")
            else:
                x.font = font()
            self.r += 1

    # 3 ----------------------------------------------------------------------------------------
    def sec3_operacao(self):
        self.cab("3. ESTRUTURA OPERACIONAL")
        d = self.c["operacao"]
        for rot, k in (("Estrutura física", "estrutura"), ("Equipamentos, veículos e máquinas", "equipamentos"),
                       ("Sistemas e automação", "sistemas"), ("Fornecedores", "fornecedores"),
                       ("Funções desempenhadas pelos sócios", "papel_socios"), ("Profissionais especializados", "especialistas"),
                       ("Complexidade operacional", "complexidade")):
            self.texto(rot, d[k])
        ws = self.ws
        # quadro de funcionários
        self.cab("3.1 Quadro de funcionários (CLT)", sub=True)
        cab_colunas(ws, self.r, ["Cargo", None, "Quantidade", "Salário (R$/mês)", "Mês de início", "Custo mensal com encargos (R$)", None, "Observação"],
                    [1, 2, 3, 4, 5, 6, 7, 8], altura=30)
        self.r += 1
        r0 = self.r
        pes = self.c["pessoal"] or [("(sem funcionários)", 0, 0, 1)]
        for p in pes:
            r = self.r
            self.rotulo(r, p[0])
            self.val(p[1], ws.cell(r, 3), "num")
            self.val(p[2], ws.cell(r, 4), "brl")
            entrada(ws.cell(r, 5), p[3] if len(p) > 3 else 1, "idx")
            if len(p) > 4 and p[4]:
                nota(ws, r, p[4], 8)
            self.r += 1
        r1 = self.r - 1
        self.PES = dict(q=f"$C${r0}:$C${r1}", s=f"$D${r0}:$D${r1}", i=f"$E${r0}:$E${r1}")
        self.linha("ENC", "Encargos e provisões sobre os salários (FGTS, 13º, férias, INSS patronal quando houver)", "%", self.c.get("encargos", 0.0), "pct",
                   self.c.get("nota_encargos", "Simples (Anexos I, II, III e V): ~38-42%. Anexo IV ou fora do Simples: ~65-75% (inclui INSS patronal)."))
        self.linha("BEN", "Benefícios por funcionário (vale-transporte, alimentação, EPI)", "R$/mês", self.c.get("beneficio", 0.0), "brl")
        for r in range(r0, r1 + 1):
            formula(ws.cell(r, 6), f"=C{r}*(D{r}*(1+{self.ref['ENC']})+{self.ref['BEN']})", "brl", fill=F_TOT)
        # sócios
        self.cab("3.2 Sócios que trabalham no negócio (pró-labore de mercado; não é distribuição de lucros)", sub=True)
        cab_colunas(ws, self.r, ["Função do sócio", None, "Nº de sócios", "Pró-labore de mercado (R$/mês)", "Dedicação (% do tempo)", "Mês de início",
                                 "Custo mensal (R$)", "Observação"], [1, 2, 3, 4, 5, 6, 7, 8], altura=30)
        self.r += 1
        r0 = self.r
        soc = self.c["socios"] or [("(nenhum sócio na operação)", 0, 0, 0, 1)]
        for s in soc:
            r = self.r
            self.rotulo(r, s[0])
            entrada(ws.cell(r, 3), s[1], "num")
            self.val(s[2], ws.cell(r, 4), "brl")
            entrada(ws.cell(r, 5), s[3], "pct")
            entrada(ws.cell(r, 6), s[4] if len(s) > 4 else 1, "idx")
            formula(ws.cell(r, 7), f"=C{r}*D{r}*E{r}", "brl", fill=F_TOT)
            if len(s) > 5 and s[5]:
                nota(ws, r, s[5], 8)
            self.r += 1
        r1 = self.r - 1
        self.SOC = dict(n=f"$C${r0}:$C${r1}", p=f"$D${r0}:$D${r1}", d=f"$E${r0}:$E${r1}", i=f"$F${r0}:$F${r1}")
        self.linha("ENCPL", "Encargo patronal sobre o pró-labore (0% no Simples, exceto Anexo IV; 20% fora do Simples)", "%",
                   self.c.get("encargo_prolabore", 0.0), "pct",
                   "O pró-labore remunera o trabalho do sócio a preço de mercado. A distribuição de lucros vem depois, do caixa livre (ver resumo anual).")

    # 4 ----------------------------------------------------------------------------------------
    def sec4_investimento(self):
        self.cab("4. INVESTIMENTO INICIAL E ESTRUTURA DE CAPITAL")
        ws = self.ws
        cab_colunas(ws, self.r, ["Item", "Categoria", "Valor (R$)", "Mês do desembolso (0 = inicial)", "Vida útil (anos; 0 = não deprecia)",
                                 "Valor de revenda no ano 5 (%)", "Depreciação mensal (aux.)", "Vida em meses (aux.)", "Financiável (aux.)", None, "Observação"],
                    list(range(1, 12)), altura=42)
        self.r += 1
        r0 = self.r
        itens = sorted(self.c["investimento"], key=lambda i: (i[3], CATS.index(i[0])))
        for it in itens:
            cat, item, v, mes, vida, rev = it[:6]
            r = self.r
            self.rotulo(r, item)
            ws.cell(r, 2, cat.split(" ")[0]).font = font(GRAY, italic=True)
            self.val(v, ws.cell(r, 3), "brl")
            entrada(ws.cell(r, 4), mes, "idx")
            entrada(ws.cell(r, 5), vida, "num")
            entrada(ws.cell(r, 6), rev, "pct")
            formula(ws.cell(r, 7), f"=IF(E{r}>0,C{r}/E{r}/12,0)", "brl", fill=F_TOT)
            formula(ws.cell(r, 8), f"=IF(E{r}>0,E{r}*12,1000000000)", "idx", fill=F_TOT)
            formula(ws.cell(r, 9), 1 if (cat in CATS_FINANCIAVEIS and mes == 0) else 0, "idx", fill=F_TOT)
            if len(it) > 6 and it[6]:
                nota(ws, r, it[6], 11)
            self.r += 1
        r1 = self.r - 1
        I = self.INV = dict(v=f"$C${r0}:$C${r1}", m=f"$D${r0}:$D${r1}", vida=f"$E${r0}:$E${r1}", rev=f"$F${r0}:$F${r1}",
                            dep=f"$G${r0}:$G${r1}", L=f"$H${r0}:$H${r1}", fin=f"$I${r0}:$I${r1}", cat=f"$B${r0}:$B${r1}")
        self.r += 1
        # subtotais por categoria (desembolso inicial)
        for cat in CATS:
            self.linha(None, f"Subtotal — {cat}", "R$", f'=SUMPRODUCT(({I["cat"]}="{cat.split(" ")[0]}")*({I["m"]}=0)*{I["v"]})', "brl")
        self.linha("INV0", "Desembolso inicial (mês 0)", "R$", f"=SUMPRODUCT(({I['m']}=0)*{I['v']})", "brl", bold=True, fill=F_TOT)
        self.linha("INVF", "Investimentos programados após o início (expansão)", "R$", f"=SUMPRODUCT(({I['m']}>0)*{I['v']})", "brl",
                   "Entram no fluxo de caixa no mês indicado. A reposição ao fim da vida útil é automática.")
        self.linha("EST0", "Estoque inicial incluído no desembolso", "R$", f'=SUMPRODUCT(({I["cat"]}="Estoque")*({I["m"]}=0)*{I["v"]})', "brl")
        self.linha("GIRO", "Capital de giro (caixa para atravessar o vale até o negócio se pagar)", "R$", self.c["giro"], "brl",
                   "Deve cobrir o caixa negativo dos primeiros meses no cenário base (ver 'aporte adicional' no painel).", destaque=True)
        self.linha("CONTP", "Contingência (% do desembolso inicial)", "%", self.c.get("contingencia_pct", 0.10), "pct")
        self.linha("CONT", "Contingência", "R$", "={CONTP}*{INV0}", "brl")
        self.linha("INVT", "INVESTIMENTO TOTAL PLANEJADO", "R$", "={INV0}+{GIRO}+{CONT}", "brl", bold=True, fill=F_OUT)
        self.linha("BFIN", "Base financiável (equipamentos, obras, tecnologia e veículos do mês 0)", "R$", f"=SUMPRODUCT({I['fin']}*{I['v']})", "brl")
        self.linha("FINL", "% da base financiável coberta por financiamento nesta aba", "%", self.c.get("fin_pct", 0.0), "pct",
                   "0% = só capital próprio. Condições (taxa, prazo, carência) na aba Premissas.")
        self.linha("FIN", "% financiado efetivo (usa o global da aba Premissas se for > 0)", "%", "=IF([fin_global]>0,[fin_global],{FINL})", "pct")
        self.linha("L0", "Financiamento", "R$", "={FIN}*{BFIN}", "brl")
        self.linha("CAPP", "Capital próprio necessário", "R$", "={INVT}-{L0}", "brl", bold=True, fill=F_OUT)
        self.linha("RESERVA", "Reserva remanescente do capital dos sócios", "R$", "=[capital]-{CAPP}", "brl", bold=True,
                   nt="Negativa = o negócio não cabe no capital disponível sem financiamento ou implantação em fases.")
        self.linha("LIQ", "Valor de liquidação dos ativos no ano 5", "R$", f"=SUMPRODUCT({I['v']}*{I['rev']})-SUMPRODUCT(({I['cat']}=\"Estoque\")*({I['m']}=0)*{I['v']}*{I['rev']})", "brl",
                   "Piso do valor residual: o que o mercado pagaria pelos ativos usados. O estoque inicial não entra aqui: ele volta pelo capital de giro.")
        mvp = self.c.get("mvp", {})
        self.linha("MVP", "Investimento de uma implantação parcial (fase 1 / estrutura mínima)", "R$", mvp.get("valor", 0), "brl")
        self.texto("Implantação parcial", mvp.get("texto", ""))

    # 5 ----------------------------------------------------------------------------------------
    def sec5_premissas(self):
        c, ws = self.c, self.ws
        self.cab("5. PROJEÇÃO FINANCEIRA — premissas e demonstrativos")
        self.cab("5.1 Premissas operacionais (motor de receita e custos)", sub=True)
        cab_colunas(ws, self.r, ["Premissa", "Unidade", "Valor", "Fonte / lógica"], [1, 2, 3, 4])
        self.r += 1
        for d in c["drivers"]:
            k, rot, un, v = d[:4]
            nt = d[4] if len(d) > 4 else ""
            fmt = d[5] if len(d) > 5 else "num"
            dest = d[6] if len(d) > 6 else False
            self.linha(k, rot, un, v if not isinstance(v, str) else (v if v.startswith("=") else "=" + v), fmt, nt, dest)
        # linhas de receita
        self.cab("5.2 Linhas de receita (na maturidade)", sub=True)
        cab_colunas(ws, self.r, ["Linha de receita", "Unidade de volume", "Volume mensal na maturidade", "Preço / ticket médio (R$)",
                                 "Mês de início da linha", "Receita mensal madura (R$)"], [1, 2, 3, 4, 5, 6], altura=30)
        self.r += 1
        self.LIN = []
        for ln in c["receitas"]:
            r = self.r
            self.rotulo(r, ln[0], ln[1])
            formula(ws.cell(r, 3), self.res(ln[2]) if isinstance(ln[2], str) else ln[2], "num")
            formula(ws.cell(r, 4), self.res(ln[3]) if isinstance(ln[3], str) else ln[3], "brl2")
            if not isinstance(ln[2], str):
                entrada(ws.cell(r, 3), ln[2], "num")
            if not isinstance(ln[3], str):
                entrada(ws.cell(r, 4), ln[3], "brl2")
            entrada(ws.cell(r, 5), ln[4] if len(ln) > 4 else 0, "idx")
            formula(ws.cell(r, 6), f"=C{r}*D{r}", "brl", fill=F_TOT)
            self.LIN.append(dict(v=f"$C${r}", p=f"$D${r}", i=f"$E${r}", nome=ln[0], un=ln[1]))
            self.r += 1
        ra, rb = self.r - len(self.LIN), self.r - 1
        self.linha("RMAD", "Receita bruta mensal na maturidade", "R$/mês", f"=SUM(F{ra}:F{rb})", "brl", bold=True, fill=F_TOT)
        # custos variáveis
        self.cab("5.3 Custos variáveis", sub=True)
        cab_colunas(ws, self.r, ["Custo variável", "Base", "Valor (R$ por unidade ou % da receita)", "Estocável (1 = entra no estoque)", "Fonte / lógica"],
                    [1, 2, 3, 4, 5], altura=30)
        self.r += 1
        self.CV = []
        for cv in c["cvar"]:
            nome, base, v = cv[:3]
            est = cv[3] if len(cv) > 3 else 0
            r = self.r
            if base.startswith("vol"):
                bl, fm = f"R$ por {self.LIN[int(base[3:]) - 1]['un'].split('/')[0]}", "brl2"
            elif base == "rec":
                bl, fm = "% da receita total", "pct2"
            else:
                bl, fm = f"% da receita da linha {base[3:]}", "pct2"
            self.rotulo(r, nome, bl)
            self.val(v if not isinstance(v, str) else (v if v.startswith("=") else "=" + v), ws.cell(r, 3), fm)
            formula(ws.cell(r, 4), 1 if est else 0, "idx", fill=F_TOT)
            if len(cv) > 4 and cv[4]:
                nota(ws, r, cv[4], 5)
            self.CV.append(dict(v=f"$C${r}", base=base, est=est, nome=nome))
            self.r += 1
        # custos fixos
        self.cab("5.4 Custos fixos mensais (exceto pessoal)", sub=True)
        cab_colunas(ws, self.r, ["Custo fixo", None, "R$/mês", "Mês de início", "Fonte / lógica"], [1, 2, 3, 4, 5])
        self.r += 1
        r0 = self.r
        for f in c["fixos"]:
            r = self.r
            self.rotulo(r, f[0], "R$/mês")
            self.val(f[1] if not isinstance(f[1], str) else (f[1] if f[1].startswith("=") else "=" + f[1]), ws.cell(r, 3), "brl")
            entrada(ws.cell(r, 4), f[2] if len(f) > 2 else 1, "idx")
            if len(f) > 3 and f[3]:
                nota(ws, r, f[3], 5)
            self.r += 1
        r1 = self.r - 1
        self.FIX = dict(v=f"$C${r0}:$C${r1}", i=f"$D${r0}:$D${r1}")
        self.linha("FIXM", "Total de custos fixos mensais (todos os itens ativos)", "R$/mês", f"=SUM(C{r0}:C{r1})", "brl", bold=True, fill=F_TOT)
        # tributos e prazos
        t = c["tributos"]
        self.cab("5.5 Tributos e prazos de capital de giro", sub=True)
        self.linha("REG", "Regime tributário (1 = Simples Nacional; 2 = alíquotas fixas: Lucro Presumido ou atividade rural)", "1/2", t["regime"], "idx", t.get("nota", ""))
        self.linha("ANX", "Anexo do Simples (1 a 5; 6 = III ou V pelo fator R; 7 = III sem ISS)", "1-7", t.get("anexo", 3), "idx",
                   "Tabelas e limites na aba Premissas.")
        self.linha("AEXC", "Alíquota sobre a receita se ultrapassar o limite do Simples", "%", t.get("aliq_excesso", 0.17), "pct")
        self.linha("AREC", "Regime 2: tributos sobre a receita (PIS/Cofins, ISS ou ICMS efetivo, Funrural)", "%", t.get("aliq_receita", 0.0), "pct2",
                   t.get("nota_aliq", ""))
        self.linha("AIR", "Regime 2: IRPJ e CSLL presumidos (% da receita)", "%", t.get("irpj_csll", 0.0), "pct2")
        n = c.get("ncg", {})
        self.linha("PMR", "Prazo médio de recebimento das vendas", "dias", n.get("pmr", 0), "idx", n.get("nota", ""))
        self.linha("PME", "Prazo médio de estocagem (sobre os custos estocáveis)", "dias", n.get("pme", 0), "idx")
        self.linha("PMP", "Prazo médio de pagamento a fornecedores (sobre os custos estocáveis)", "dias", n.get("pmp", 0), "idx")
        # maturação e sazonalidade
        m = c["maturacao"]
        self.cab("5.6 Maturação, crescimento e sazonalidade", sub=True)
        self.linha("INI", "Mês em que as vendas começam", "mês", m["inicio"], "idx", m.get("nota", "Antes disso só há custos (fase pré-operacional)."), destaque=True)
        self.linha("NMAT", "Meses entre o início das vendas e a maturidade", "meses", m["meses"], "idx", destaque=True)
        self.linha("NIV0", "Nível de vendas no primeiro mês (% do volume maduro)", "%", m.get("nivel_inicial", 0.0), "pct")
        cres = m.get("crescimento", (1.0, 1.0, 1.0))
        for i, k in enumerate(("G3", "G4", "G5")):
            self.linha(k, f"Volume do ano {i + 3} em relação ao volume maduro", "×", cres[i], "mult",
                       "Crescimento além da maturidade exige capacidade (equipe e equipamentos previstos nas tabelas)." if i == 0 else "")
        r = self.r
        self.rotulo(r, "Sazonalidade (fator por mês-calendário; média = 1)", "×", bold=True, indent=0)
        saz = c.get("sazonalidade") or [1.0] * 12
        for i in range(12):
            entrada(ws.cell(r, CM1 + i), saz[i], "num2")
        self.r += 1
        r2 = self.r
        for i, nm in enumerate(("Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez")):
            y = ws.cell(r2, CM1 + i, nm)
            y.font = font(GRAY, italic=True, size=9)
            y.alignment = alin("center")
        self.SAZ = f"${L(CM1)}${r}:${L(CM1 + 11)}${r}"
        formula(ws.cell(r, C0), f"=AVERAGE({self.SAZ})", "num2", fill=F_TOT)
        self.r += 1
        if c.get("nota_sazonalidade"):
            nota(ws, r2, c["nota_sazonalidade"], CM1 + 13)

    def calendario(self):
        ws = self.ws
        self.cab("5.7 Calendário do modelo (não editar)", sub=True)
        rows = {}
        for k, rot, un in (("tfim", "Mês acumulado no fim do período", "mês"), ("n", "Meses no período", "meses"), ("tini", "Primeiro mês do período", "mês"),
                           ("tmid", "Mês de referência da maturação", "mês"), ("data", "Data do fluxo de caixa", "data"),
                           ("cal", "Mês-calendário", "1-12"), ("saz", "Fator sazonal", "×"), ("cres", "Fator de crescimento", "×")):
            rows[k] = self.r
            self.rotulo(self.r, rot, un, cinza=True)
            self.r += 1
        r = rows["tfim"] - 1
        ws.cell(r, C0, "Mês 0").font = font(bold=True)
        ws.cell(r, C0).alignment = alin("center")
        for j, col in enumerate(CP):
            x = ws.cell(r, col, ROTULOS[j])
            x.font = font(bold=True)
            x.alignment = alin("center")
        formula(ws.cell(rows["tfim"], C0), 0, "idx", fill=F_TOT)
        formula(ws.cell(rows["data"], C0), f"={G['data_inicio']}", "data", fill=F_TOT)
        for j, col in enumerate(CP):
            cl = L(col)
            tf, n = PERIODOS[j]
            formula(ws.cell(rows["tfim"], col), tf, "idx", fill=F_TOT)
            formula(ws.cell(rows["n"], col), n, "idx", fill=F_TOT)
            formula(ws.cell(rows["tini"], col), f"={cl}{rows['tfim']}-{cl}{rows['n']}+1", "idx", fill=F_TOT)
            formula(ws.cell(rows["tmid"], col), f"=IF({cl}{rows['n']}=1,{cl}{rows['tfim']},{cl}{rows['tfim']}-5.5)", "num", fill=F_TOT)
            formula(ws.cell(rows["data"], col), f"=EDATE({G['data_inicio']},{cl}{rows['tfim']})", "data", fill=F_TOT)
            if n == 1:
                formula(ws.cell(rows["cal"], col), f"=MONTH(EDATE({G['data_inicio']},{cl}{rows['tfim']}-1))", "idx", fill=F_TOT)
                formula(ws.cell(rows["saz"], col), f"=INDEX({self.SAZ},1,{cl}{rows['cal']})", "num2", fill=F_TOT)
                formula(ws.cell(rows["cres"], col), 1, "num2", fill=F_TOT)
            else:
                formula(ws.cell(rows["saz"], col), 1, "num2", fill=F_TOT)
                formula(ws.cell(rows["cres"], col), f"={self.ref['G' + str(j - 21)]}", "num2", fill=F_TOT)
        self.CAL = rows

    # 7 (entradas) -----------------------------------------------------------------------------
    def sec7_cenarios_inputs(self):
        ws, c = self.ws, self.c
        self.cab("7. ANÁLISE DE SENSIBILIDADE — 7.1 Multiplicadores dos cenários")
        cab_colunas(ws, self.r, ["Variável", "Unid.", "Pessimista", "Base", "Otimista"] + [t[1] for t in TORNADO], list(range(1, 12)), altura=30)
        self.r += 1
        self.mrow = {}
        for k in MULTS:
            r = self.r
            rot, un = MULT_ROT[k]
            self.rotulo(r, rot, un)
            fm = "num" if k == "atraso" else "mult"
            entrada(ws.cell(r, 3), c["cenarios"]["P"].get(k, BASE[k]), fm)
            formula(ws.cell(r, 4), BASE[k], fm, fill=F_TOT)
            entrada(ws.cell(r, 5), c["cenarios"]["O"].get(k, BASE[k]), fm)
            for j, (cod, _rot, var) in enumerate(TORNADO):
                x = ws.cell(r, 6 + j)
                if var != k:
                    formula(x, BASE[k], fm, fill=F_TOT)
                elif k == "atraso":
                    formula(x, f"={G['choque_atraso']}", fm, fill=F_TOT)
                elif k in ("vol", "preco"):
                    formula(x, f"=1-{G['choque']}", fm, fill=F_TOT)
                else:
                    formula(x, f"=1+{G['choque']}", fm, fill=F_TOT)
            self.mrow[k] = r
            self.r += 1
        self.texto("Lógica dos cenários", c["cenarios"].get("justificativa", ""))

    # 6.1 (células reservadas: a classe de risco vem das notas da seção 9) ----------------------
    def sec6_reserva(self):
        self.cab("6. INDICADORES DE RETORNO (painel completo no topo da aba) — 6.1 Taxa de desconto e valor residual deste negócio")
        self.r_classe = self.r
        self.r += 4               # classe, TMA, múltiplo próprio, múltiplo usado (escritos em sec9_avaliacao)

    # blocos -----------------------------------------------------------------------------------
    def at(self, rng, TI, T, N):
        """Meses ativos no período para itens com mês de início em 'rng' (vetorizado para SUMPRODUCT)."""
        return f"(({rng}<={TI})*{N}+({rng}>{TI})*({rng}<={T})*({T}-{rng}+1))"

    def _defs(self, completo):
        defs = [("fator", "Fator de volume (maturação × sazonalidade × crescimento × cenário)", "×", "num3", 1, "aux"),
                ("aj", "Ajuste da equipe ao volume do cenário (× a folha planejada; 1 no cenário base)", "×", "num3", 1, "aux")]
        defs += [(f"vol{i + 1}", f"Volume — {ln['nome']}", ln["un"].split("/")[0], "num", 1, "") for i, ln in enumerate(self.LIN)]
        defs += [(f"pre{i + 1}", f"Preço / ticket médio — {ln['nome']}", "R$", "brl2", 0, "") for i, ln in enumerate(self.LIN)]
        defs += [(f"rec{i + 1}", f"Receita — {ln['nome']}", "R$", "brl", 1, "") for i, ln in enumerate(self.LIN)]
        defs += [("rec", "RECEITA BRUTA", "R$", "brl", 1, "b"),
                 ("sal", "Salários-base da equipe (auxiliar)", "R$", "brl", 1, "aux"),
                 ("plb", "Pró-labore-base dos sócios (auxiliar)", "R$", "brl", 1, "aux"),
                 ("rbt", "Receita bruta de 12 meses (base do Simples)", "R$", "brl", 1, "aux"),
                 ("anx", "Anexo do Simples aplicado", "nº", "idx", 1, "aux"),
                 ("aliq", "Alíquota efetiva dos tributos sobre a receita", "%", "pct2", 1, "aux"),
                 ("imp", "(−) Tributos sobre a receita", "R$", "brl", 1, ""),
                 ("rl", "RECEITA LÍQUIDA", "R$", "brl", 0, "b")]
        defs += [(f"cv{k + 1}", f"(−) {cv['nome']}", "R$", "brl", 0, "") for k, cv in enumerate(self.CV)]
        defs += [("cv", "(−) Custos variáveis totais", "R$", "brl", 1, "b"),
                 ("cve", "Custos estocáveis (auxiliar)", "R$", "brl", 1, "aux"),
                 ("mc", "MARGEM DE CONTRIBUIÇÃO", "R$", "brl", 0, "b"),
                 ("mcp", "Margem de contribuição (% da receita bruta)", "%", "pct", 0, "r"),
                 ("fix", "(−) Custos fixos (exceto pessoal)", "R$", "brl", 1, ""),
                 ("hc", "Funcionários (nº no fim do período)", "nº", "num", 0, "e"),
                 ("folha", "(−) Folha de funcionários, encargos e benefícios", "R$", "brl", 1, ""),
                 ("prol", "(−) Pró-labore dos sócios", "R$", "brl", 1, ""),
                 ("ebitda", "EBITDA", "R$", "brl", 1, "b"),
                 ("mg", "Margem EBITDA", "%", "pct", 0, "r"),
                 ("ebok", "Mês com EBITDA positivo (auxiliar)", "mês", "idx", 0, "aux"),
                 ("dep", "(−) Depreciação", "R$", "brl", 0, ""),
                 ("ebit", "EBIT", "R$", "brl", 0, "b"),
                 ("juros", "(−) Resultado financeiro (juros do financiamento)", "R$", "brl", 0, ""),
                 ("irpj", "(−) IRPJ e CSLL (fora do Simples)", "R$", "brl", 1, ""),
                 ("ll", "LUCRO LÍQUIDO", "R$", "brl", 0, "b"),
                 ("ncg", "Necessidade de capital de giro (saldo)", "R$", "brl", 1, "e"),
                 ("dncg", "(−) Variação da necessidade de capital de giro", "R$", "brl", 1, ""),
                 ("capex", "(−) Investimentos (inicial, expansão e reposição)", "R$", "brl", 1, ""),
                 ("fcl", "FLUXO DE CAIXA LIVRE DO PROJETO", "R$", "brl", 1, "b"),
                 ("vr", "(+) Valor residual no ano 5 (maior entre liquidar e vender o negócio)", "R$", "brl", 1, ""),
                 ("fclvr", "Fluxo de caixa livre com valor residual (base da TIR e do VPL)", "R$", "brl", 1, "x"),
                 ("acum", "Fluxo de caixa livre acumulado (sem valor residual)", "R$", "brl", 0, "e"),
                 ("pbs", "Payback simples (auxiliar)", "meses", "num", 0, "aux"),
                 ("fd", "Fator de desconto na TMA", "×", "num3", 0, "aux"),
                 ("fcld", "Fluxo de caixa livre descontado", "R$", "brl", 0, "aux"),
                 ("acumd", "Fluxo descontado acumulado", "R$", "brl", 0, "e"),
                 ("pbd", "Payback descontado (auxiliar)", "meses", "num", 0, "aux"),
                 ("div", "Saldo devedor do financiamento", "R$", "brl", 0, "e"),
                 ("amo", "(−) Amortização do financiamento", "R$", "brl", 0, ""),
                 ("fca", "FLUXO DE CAIXA DO ACIONISTA (após juros e amortização)", "R$", "brl", 0, "b"),
                 ("fcavr", "Fluxo do acionista com valor residual e quitação da dívida", "R$", "brl", 0, "aux"),
                 ("caixa", "SALDO DE CAIXA (com capital de giro e contingência)", "R$", "brl", 0, "be")]
        return [d for d in defs if completo or d[4]]

    def altura_bloco(self, completo):
        return 2 + len(self._defs(completo))

    def bloco(self, s, titulo, completo, r0=None):
        ws, c = self.ws, self.c
        r_volta = self.r if r0 is not None else None
        if r0 is not None:
            self.r = r0
        self.r += 1
        r = self.r
        secao(ws, r, titulo)
        ws.cell(r, C0, "Mês 0").font = font(bold=True)
        ws.cell(r, C0).alignment = alin("center")
        for j, col in enumerate(CP):
            x = ws.cell(r, col, ROTULOS[j])
            x.font = font(bold=True)
            x.alignment = alin("center")
        if completo:
            for j, col in enumerate(CRES):
                x = ws.cell(r, col, f"Ano {j + 1}")
                x.font = font(bold=True)
                x.alignment = alin("center")
            ws.cell(r, CTOT, "5 anos").font = font(bold=True)
        r_titulo = r
        self.r += 1
        sc = SCOL[s]
        M = {k: f"${sc}${row}" for k, row in self.mrow.items()}
        nl, nk = len(self.LIN), len(self.CV)
        defs = self._defs(completo)
        R = {}
        for i, d in enumerate(defs):
            R[d[0]] = self.r + i
        fim = self.r + len(defs) - 1
        CAL, rf = self.CAL, self.ref
        # rótulos
        for k, rot, un, fmt, _e, tipo in defs:
            rr = R[k]
            aux = "aux" in tipo
            x = ws.cell(rr, CA, rot)
            x.font = font(GRAY if aux else BLACK, "b" in tipo, aux)
            if "b" not in tipo:
                x.alignment = alin(indent=1)
            ws.cell(rr, CB, un).font = font(GRAY, italic=True)
            if not completo:
                ws.row_dimensions[rr].outlineLevel = 1
                ws.row_dimensions[rr].hidden = True
        FM = {d[0]: d[3] for d in defs}
        BOLD = {d[0] for d in defs if "b" in d[5]}

        def put(k, col, f, fill=None):
            x = ws.cell(R[k], col, f)
            x.number_format = FMT[FM[k]]
            x.font = font(GREEN if (isinstance(f, str) and "!" in f) else BLACK, k in BOLD)
            if fill is not None:
                x.fill = fill

        # ---- mês 0
        put("capex", C0, f"=-{rf['INV0']}*{M['capex']}")
        put("fcl", C0, f"=C{R['capex']}")
        put("fclvr", C0, f"=C{R['fcl']}")
        put("ncg", C0, f"={rf['EST0']}")
        if completo:
            put("acum", C0, f"=C{R['fcl']}")
            put("fd", C0, 1)
            put("fcld", C0, f"=C{R['fcl']}")
            put("acumd", C0, f"=C{R['fcl']}")
            put("div", C0, f"={rf['L0']}*{M['capex']}")
            put("fca", C0, f"=C{R['fcl']}+C{R['div']}")
            put("fcavr", C0, f"=C{R['fca']}")
            put("caixa", C0, f"={rf['GIRO']}+{rf['CONT']}-({M['capex']}-1)*{rf['INV0']}*(1-{rf['FIN']})")
        PES, SOC, FIX, INV = self.PES, self.SOC, self.FIX, self.INV
        tma = self.TMA
        for j, col in enumerate(CP):
            cl = L(col)
            pv = L(col - 1)
            T, N, TI, TM = f"{cl}${CAL['tfim']}", f"{cl}${CAL['n']}", f"{cl}${CAL['tini']}", f"{cl}${CAL['tmid']}"
            mensal = PERIODOS[j][1] == 1
            ult = j == len(CP) - 1
            put("fator", col, f"=IF({TM}<{rf['INI']}+{M['atraso']},0,MIN(1,{rf['NIV0']}+(1-{rf['NIV0']})*({TM}-{rf['INI']}-{M['atraso']})"
                              f"/MAX(1,{rf['NMAT']}*{M['dur']})))*{cl}${CAL['saz']}*{cl}${CAL['cres']}*{M['vol']}")
            fb = f"{cl}{self.blocos['B']['fator'] if 'B' in self.blocos else R['fator']}"      # fator de volume do cenário base
            put("aj", col, f"=1+{G['reacao_equipe']}*(IF({fb}<=0,1,MIN(1.5,{cl}{R['fator']}/{fb}))-1)")
            for i, ln in enumerate(self.LIN):
                put(f"vol{i + 1}", col, f"={cl}{R['fator']}*{ln['v']}*{N}*IF({TM}>={ln['i']}+{M['atraso']},1,0)")
                if completo:
                    put(f"pre{i + 1}", col, f"={ln['p']}*{M['preco']}")
                put(f"rec{i + 1}", col, f"={cl}{R[f'vol{i + 1}']}*{ln['p']}*{M['preco']}")
            put("rec", col, f"=SUM({cl}{R['rec1']}:{cl}{R[f'rec{nl}']})")
            put("sal", col, f"=SUMPRODUCT({PES['q']}*{PES['s']}*{self.at(PES['i'], TI, T, N)})*{cl}{R['aj']}")
            put("plb", col, f"=SUMPRODUCT({SOC['n']}*{SOC['p']}*{SOC['d']}*{self.at(SOC['i'], TI, T, N)})")
            rec = f"{cl}{R['rec']}"
            if not mensal:
                put("rbt", col, f"={rec}")
            elif j < 12:
                put("rbt", col, f"=AVERAGE(${M1}{R['rec']}:{rec})*12")
            else:
                put("rbt", col, f"=SUM({L(col - 11)}{R['rec']}:{rec})")
            rbt, anx = f"{cl}{R['rbt']}", f"{cl}{R['anx']}"
            put("anx", col, f"=IF({rf['REG']}=1,IF({rf['ANX']}=6,IF(IF({rec}>0,({cl}{R['sal']}+{cl}{R['plb']})/{rec},0)>={G['fator_r']},3,5),{rf['ANX']}),0)")
            bas = f"IF({anx}=7,3,{anx})"
            fx = f"MATCH({rbt},{G['LIM']},1)"
            put("aliq", col, f"=IF({rf['REG']}=1,IF({rbt}<=0,0,IF({rbt}>{G['limite_simples']},{rf['AEXC']},"
                             f"MAX(0,({rbt}*INDEX(CHOOSE({bas},{G['A1']},{G['A2']},{G['A3']},{G['A4']},{G['A5']}),{fx})"
                             f"-INDEX(CHOOSE({bas},{G['D1']},{G['D2']},{G['D3']},{G['D4']},{G['D5']}),{fx}))/{rbt})"
                             f"*IF({anx}=7,1-INDEX({G['ISS']},{fx}),1))),{rf['AREC']})")
            put("imp", col, f"=-{rec}*{cl}{R['aliq']}")
            exprs, est = [], []
            for k, cv in enumerate(self.CV):
                b = cv["base"]
                if b.startswith("vol"):
                    e = f"{cl}{R['vol' + b[3:]]}*{cv['v']}*{M['cvar']}"
                elif b == "rec":
                    e = f"{rec}*{cv['v']}"
                else:
                    e = f"{cl}{R['rec' + b[3:]]}*{cv['v']}"
                exprs.append(e)
                if completo:
                    put(f"cv{k + 1}", col, f"=-{e}")
                    if cv["est"]:
                        est.append(f"{cl}{R[f'cv{k + 1}']}")
                elif cv["est"]:
                    est.append(f"(-{e})")
            if completo:
                put("rl", col, f"={rec}+{cl}{R['imp']}")
                put("cv", col, f"=SUM({cl}{R['cv1']}:{cl}{R[f'cv{nk}']})" if nk else 0)
            else:
                put("cv", col, ("=-(" + "+".join(exprs) + ")") if nk else 0)
            put("cve", col, ("=" + "+".join(est)) if est else 0)
            if completo:
                put("mc", col, f"={cl}{R['rl']}+{cl}{R['cv']}")
                put("mcp", col, f"=IF({rec}=0,0,{cl}{R['mc']}/{rec})")
                put("hc", col, f"=SUMPRODUCT({PES['q']}*({PES['i']}<={T}))")
            put("fix", col, f"=-SUMPRODUCT({FIX['v']}*{self.at(FIX['i'], TI, T, N)})*{M['fixo']}")
            put("folha", col, f"=-({cl}{R['sal']}*(1+{rf['ENC']})+SUMPRODUCT({PES['q']}*{self.at(PES['i'], TI, T, N)})*{rf['BEN']}*{cl}{R['aj']})*{M['fixo']}")
            put("prol", col, f"=-{cl}{R['plb']}*(1+{rf['ENCPL']})")
            if completo:
                put("ebitda", col, f"={cl}{R['mc']}+{cl}{R['fix']}+{cl}{R['folha']}+{cl}{R['prol']}")
                put("mg", col, f"=IF({rec}=0,0,{cl}{R['ebitda']}/{rec})")
                if mensal:
                    put("ebok", col, f'=IF(AND({rec}>0,{cl}{R["ebitda"]}>=0),{T},"")')
                put("dep", col, f"=-SUMPRODUCT({INV['dep']}*(({INV['m']}<{TI})*{N}+({INV['m']}>={TI})*({INV['m']}<{T})*({T}-{INV['m']})))*{M['capex']}")
                put("ebit", col, f"={cl}{R['ebitda']}+{cl}{R['dep']}")
                put("amo", col, f"=-MIN({pv}{R['div']},$C{R['div']}/MAX(1,{G['fin_prazo']}-{G['fin_carencia']})"
                                f"*MAX(0,MIN({T},{G['fin_prazo']})-MAX({TI},{G['fin_carencia']}+1)+1))")
                put("div", col, f"={pv}{R['div']}+{cl}{R['amo']}")
                put("juros", col, f"=-({pv}{R['div']}+{cl}{R['div']})/2*{G['fin_mes']}*{N}")
            else:
                put("ebitda", col, f"={rec}+{cl}{R['imp']}+{cl}{R['cv']}+{cl}{R['fix']}+{cl}{R['folha']}+{cl}{R['prol']}")
            put("irpj", col, f"=IF({rf['REG']}=1,0,-{rec}*{rf['AIR']})")
            if completo:
                put("ll", col, f"={cl}{R['ebit']}+{cl}{R['juros']}+{cl}{R['irpj']}")
            put("ncg", col, f"={rec}/{N}*{rf['PMR']}/30+MAX({rf['EST0']},-{cl}{R['cve']}/{N}*{rf['PME']}/30)+{cl}{R['cve']}/{N}*{rf['PMP']}/30")
            put("dncg", col, f"=-({cl}{R['ncg']}-{pv}{R['ncg']})")
            put("capex", col, f"=-SUMPRODUCT({INV['v']}*(INT((MIN({T},59.9)-{INV['m']})/{INV['L']})-INT(({TI}-1-{INV['m']})/{INV['L']})))*{M['capex']}")
            put("fcl", col, f"={cl}{R['ebitda']}+{cl}{R['irpj']}+{cl}{R['dncg']}+{cl}{R['capex']}")
            if ult:
                put("vr", col, f"=MAX({rf['LIQ']}*{M['capex']}+{cl}{R['ncg']},{self.MULT}*MAX(0,{cl}{R['fcl']}))")
                put("fclvr", col, f"={cl}{R['fcl']}+{cl}{R['vr']}")
            else:
                put("fclvr", col, f"={cl}{R['fcl']}")
            if completo:
                pT = f"{pv}${CAL['tfim']}"
                put("acum", col, f"={pv}{R['acum']}+{cl}{R['fcl']}")
                put("pbs", col, f'=IF(AND({pv}{R["acum"]}<0,{cl}{R["acum"]}>=0),{pT}+(-{pv}{R["acum"]})/({cl}{R["acum"]}-{pv}{R["acum"]})*{N},"")')
                put("fd", col, f"=1/(1+{tma})^(({cl}${CAL['data']}-$C${CAL['data']})/365)")       # mesma base de dias do VPL (XNPV)
                put("fcld", col, f"={cl}{R['fcl']}*{cl}{R['fd']}")
                put("acumd", col, f"={pv}{R['acumd']}+{cl}{R['fcld']}")
                put("pbd", col, f'=IF(AND({pv}{R["acumd"]}<0,{cl}{R["acumd"]}>=0),{pT}+(-{pv}{R["acumd"]})/({cl}{R["acumd"]}-{pv}{R["acumd"]})*{N},"")')
                put("fca", col, f"={cl}{R['fcl']}+{cl}{R['juros']}+{cl}{R['amo']}")
                put("fcavr", col, f"={cl}{R['fca']}" + (f"+{cl}{R['vr']}-{cl}{R['div']}" if ult else ""))
                put("caixa", col, f"={pv}{R['caixa']}+{cl}{R['fca']}")
        # ---- resumo anual à direita (blocos completos)
        if completo:
            cols = CRES
            a1 = (f"{M1}", f"{L(CMESES[11])}")
            a2 = (f"{L(CMESES[12])}", f"{M24}")
            fluxo = [d[0] for d in defs if d[5] in ("", "b") and not d[0].startswith("pre")]
            fluxo += ["sal", "plb", "cve"]
            for k in fluxo:
                rr = R[k]
                put(k, cols[0], f"=SUM({a1[0]}{rr}:{a1[1]}{rr})", F_TOT)
                put(k, cols[1], f"=SUM({a2[0]}{rr}:{a2[1]}{rr})", F_TOT)
                for i, ca in enumerate(CANOS):
                    put(k, cols[2 + i], f"={L(ca)}{rr}", F_TOT)
                put(k, CTOT, f"=SUM({L(cols[0])}{rr}:{L(cols[4])}{rr})", F_TOT)
            for k in ("hc", "ncg", "acum", "acumd", "div", "caixa"):           # saldos: valor no fim do ano
                rr = R[k]
                put(k, cols[0], f"={L(CMESES[11])}{rr}", F_TOT)
                put(k, cols[1], f"={M24}{rr}", F_TOT)
                for i, ca in enumerate(CANOS):
                    put(k, cols[2 + i], f"={L(ca)}{rr}", F_TOT)
            for k, num in (("mcp", "mc"), ("mg", "ebitda"), ("aliq", "imp")):
                for cc in cols + [CTOT]:
                    cl = L(cc)
                    sinal = "-" if k == "aliq" else ""
                    put(k, cc, f"=IF({cl}{R['rec']}=0,0,{sinal}{cl}{R[num]}/{cl}{R['rec']})", F_TOT)
            for k in ("rec", "ebitda", "fcl", "fca", "caixa", "ll"):
                for cc in range(1, CTOT + 1):
                    ws.cell(R[k], cc).border = TOPO
        if not completo:
            ws.row_dimensions[r_titulo].outlineLevel = 1
            ws.row_dimensions[r_titulo].hidden = True
        self.r = fim + 1 if r_volta is None else r_volta
        return R

    # 6 ----------------------------------------------------------------------------------------
    def sec6_indicadores(self):
        self.cab("6.2 Como os indicadores são calculados", sub=True)
        for rot, txt in (
            ("VPL e TIR", "Fluxo de caixa livre do projeto (EBITDA − IRPJ/CSLL fora do Simples − variação do capital de giro − investimentos), mês a mês nos 24 primeiros "
                          "meses e ano a ano nos anos 3 a 5, mais o valor residual no fim do ano 5. VPL = XNPV na TMA real; TIR = XIRR (taxa anual efetiva, com datas)."),
            ("Valor residual", "O maior entre (a) liquidar: valor de revenda dos ativos + capital de giro recuperado; e (b) vender o negócio em funcionamento por um múltiplo "
                               "conservador do fluxo de caixa livre do ano 5 (o múltiplo cai quando a classe de risco sobe). O painel também mostra a TIR sem valor residual."),
            ("Payback", "Meses até o fluxo de caixa livre acumulado (com o desembolso inicial e sem valor residual) ficar positivo, com interpolação. O descontado usa a TMA."),
            ("Ponto de equilíbrio", "Custos fixos + folha + pró-labore do ano 3 ÷ margem de contribuição. É a receita mensal que zera o EBITDA."),
            ("Lucro × caixa", "O lucro líquido desconta depreciação e juros, mas não mostra o dinheiro preso em contas a receber e estoques nem as compras de equipamentos. "
                              "Decida pelo fluxo de caixa livre e pelo saldo de caixa, não pelo lucro."),
            ("Remuneração dos sócios", "Pró-labore = salário de mercado pelo trabalho (já está nos custos). Distribuição de lucros = caixa que sobra acima do capital de giro "
                                       "(linha do resumo anual). Funcionários = folha CLT com encargos."),
        ):
            self.texto(rot, txt)

    # 7 (resultados) ---------------------------------------------------------------------------
    def sec7_resultados(self):
        ws = self.ws
        self.cab("7.2 Tornado — qual variável mais derruba o resultado (um choque adverso por vez sobre o cenário base)", sub=True)
        cab_colunas(ws, self.r, ["Choque", None, "VPL com o choque (R$)", "Variação do VPL (R$)", "TIR real com o choque", "Variação da TIR (p.p.)",
                                 "Ordem de impacto (1 = pior)"], [1, 2, 3, 4, 5, 6, 7], altura=30)
        self.r += 1
        self.r_torn = self.r
        self.r += len(TORNADO)
        self.r_torn_pior = self.r
        self.r += 1
        nota(ws, self.r, "Os cenários pessimista e otimista (seção 7.1) variam várias premissas ao mesmo tempo; os resultados deles estão no painel do topo da aba.", 1)
        self.r += 1

    def tornado_formulas(self):
        ws = self.ws
        B = self.blocos["B"]
        kv, kt = f"$D${self.kpi['vpl']}", f"$D${self.kpi['tir']}"
        datas = f"$C${self.CAL['data']}:${UZ}${self.CAL['data']}"
        r0 = self.r_torn
        for j, (cod, rot, _v) in enumerate(TORNADO):
            r = r0 + j
            R = self.blocos[cod]
            fl = f"$C${R['fclvr']}:${UZ}${R['fclvr']}"
            self.rotulo(r, rot)
            formula(ws.cell(r, 3), f"=XNPV({self.TMA},{fl},{datas})", "brl")
            formula(ws.cell(r, 4), f"=C{r}-{kv}", "brl")
            formula(ws.cell(r, 5), self._xirr(fl, datas), "pct")
            formula(ws.cell(r, 6), f'=IF(AND(ISNUMBER(E{r}),ISNUMBER({kt})),(E{r}-{kt})*100,"n/d")', "num")
            formula(ws.cell(r, 7), f"=RANK(D{r},$D${r0}:$D${r0 + len(TORNADO) - 1},1)", "idx")
        r = self.r_torn_pior
        self.rotulo(r, "Variável mais sensível", bold=True)
        formula(ws.cell(r, 3), f"=INDEX($A${r0}:$A${r0 + len(TORNADO) - 1},MATCH(MIN($D${r0}:$D${r0 + len(TORNADO) - 1}),$D${r0}:$D${r0 + len(TORNADO) - 1},0))",
                "gen", True, F_OUT)
        self.torn_pior = f"$C${r}"

    # 8 ----------------------------------------------------------------------------------------
    def sec8_implantacao(self):
        self.cab("8. ESTRATÉGIA DE IMPLANTAÇÃO")
        d = self.c["implantacao"]
        for rot, k in (("Etapas de abertura", "etapas"), ("Prazo para início das operações", "prazo"),
                       ("Aquisição dos primeiros clientes", "primeiros_clientes"), ("Parcerias", "parcerias"),
                       ("Começar com estrutura reduzida", "mvp")):
            self.texto(rot, d[k])
        ws = self.ws
        cab_colunas(ws, self.r, ["Risco", "Mitigador"], [1, 2])
        self.r += 1
        for risco, mit in self.c["riscos"]:
            r = self.r
            x = ws.cell(r, 1, risco)
            x.font = font()
            x.alignment = alin(None, "top", True, 1)
            y = ws.cell(r, 2, mit)
            y.font = font()
            y.alignment = alin(None, "top", True)
            ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=CTXT_FIM)
            ws.row_dimensions[r].height = max(15, 13.2 * (1 + max(len(mit) // 150, len(risco) // 52)))
            self.r += 1

    # 9 ----------------------------------------------------------------------------------------
    def sec9_avaliacao(self):
        ws, c = self.ws, self.c
        self.cab("9. AVALIAÇÃO QUALITATIVA (notas de 1 a 5; réguas na aba Premissas) — alimenta a TMA e o ranking do Dashboard")
        cab_colunas(ws, self.r, ["Critério", None, "Nota", "Justificativa"], [1, 2, 3, 4])
        self.r += 1
        B = self.blocos["B"]
        medias = {}
        for dim, subs in AVAL.items():
            av = c["avaliacao"][dim]
            r0 = self.r
            for k, d in subs:
                r = self.r
                self.rotulo(r, d)
                if dim == "complexidade" and k == "pessoal":
                    hc = f"${M24}${B['hc']}"
                    formula(ws.cell(r, 3), f"=IF({hc}<=3,1,IF({hc}<=8,2,IF({hc}<=15,3,IF({hc}<=30,4,5))))", "idx", fill=F_TOT)
                else:
                    entrada(ws.cell(r, 3), av[k], "idx")
                self.r += 1
            r = self.r
            nome = {"complexidade": "COMPLEXIDADE OPERACIONAL", "risco": "RISCO", "escalabilidade": "ESCALABILIDADE",
                    "aderencia": "ADERÊNCIA ÀS COMPETÊNCIAS DOS SÓCIOS"}[dim]
            self.rotulo(r, f"{nome} (média)", bold=True)
            formula(ws.cell(r, 3), f"=AVERAGE(C{r0}:C{r - 1})", "num", True, F_OUT)
            if av.get("nota"):
                nota(ws, r, av["nota"], CM1)
            medias[dim] = f"$C${r}"
            self.r += 2
        self.medias = medias
        # classe, TMA e múltiplo (células reservadas antes dos blocos)
        r = self.r_classe
        self.rotulo(r, "Classe de risco (média das notas de risco, arredondada)", "1-5", bold=True)
        formula(ws.cell(r, C0), f"=MIN(5,MAX(1,INT({medias['risco']}+0.5)))", "idx", True, F_OUT)
        nota(ws, r, "Notas na seção 9. A classe define o prêmio de risco e o múltiplo de saída (aba Premissas).", CM1)
        self.rotulo(r + 1, "Taxa de desconto real (TMA) deste negócio", "% a.a.", bold=True)
        formula(ws.cell(r + 1, C0), f"=CHOOSE($C${r},{G['tma1']},{G['tma2']},{G['tma3']},{G['tma4']},{G['tma5']})", "pct", True, F_OUT)
        self.rotulo(r + 2, "Múltiplo de saída próprio (0 = usar o da classe de risco)", "× FCL")
        entrada(ws.cell(r + 2, C0), c.get("multiplo_saida") or 0, "mult")
        self.rotulo(r + 3, "Múltiplo de saída usado no valor residual", "× FCL")
        formula(ws.cell(r + 3, C0), f"=IF($C${r + 2}>0,$C${r + 2},CHOOSE($C${r},{G['mult1']},{G['mult2']},{G['mult3']},{G['mult4']},{G['mult5']}))", "mult")

    @property
    def TMA(self):
        return f"$C${self.r_classe + 1}"

    @property
    def MULT(self):
        return f"$C${self.r_classe + 3}"

    @property
    def CLASSE(self):
        return f"$C${self.r_classe}"

    # painel -----------------------------------------------------------------------------------
    def _xirr(self, fl, datas):
        return tir_formula(fl, datas)

    def painel(self):
        ws, rf = self.ws, self.ref
        datas = f"$C${self.CAL['data']}:${UZ}${self.CAL['data']}"
        for k, rot, un, fmt, so_base, ler in KPIS:
            r = self.kpi[k]
            ws.cell(r, 1, rot).font = font(bold=k in ("veredito", "vpl", "tir", "inv_total"))
            ws.cell(r, 2, un).font = font(GRAY, italic=True)
            if ler:
                nota(ws, r, ler, 7)
        K = self.kpi
        for s, col in KCOL.items():
            R = self.blocos[s]
            cl = L(col)

            def put(k, f, fmt=None):
                x = ws.cell(K[k], col)
                formula(x, f, fmt or [q[3] for q in KPIS if q[0] == k][0], s == "B" and k in ("vpl", "tir", "inv_total"), F_OUT if s == "B" else None)
                x.alignment = alin("right")
            fl, flv = f"$C${R['fcl']}:${UZ}${R['fcl']}", f"$C${R['fclvr']}:${UZ}${R['fclvr']}"
            a3 = lambda k: f"${A3}${R[k]}"
            put("inv_total", f"={rf['INVT']}")
            put("inv_t0", f"=-$C${R['fcl']}")
            put("cap_proprio", f"={rf['CAPP']}")
            put("reserva", f"={rf['RESERVA']}")
            put("aporte", f"=MAX(0,-MIN($C${R['caixa']}:${UZ}${R['caixa']}))")
            put("expo", f"=-MIN(0,MIN($C${R['acum']}:${UZ}${R['acum']}))")
            put("rec_m", f"={a3('rec')}/12")
            put("ebitda_m", f"={a3('ebitda')}/12")
            put("mg", f'=IF({a3("rec")}=0,"n/d",{a3("ebitda")}/{a3("rec")})')
            put("mcp", f'=IF({a3("rec")}=0,"n/d",{a3("mc")}/{a3("rec")})')
            put("ll_m", f"={a3('ll')}/12")
            put("pe", f'=IF(OR({a3("rec")}=0,{a3("mc")}<=0),"n/d",-({a3("fix")}+{a3("folha")}+{a3("prol")})/12/({a3("mc")}/{a3("rec")}))')
            put("pe_pct", f'=IF(ISNUMBER({cl}{K["pe"]}),{cl}{K["pe"]}/({a3("rec")}/12),"n/d")')
            put("mes_ebitda", f'=IF(COUNT(${M1}${R["ebok"]}:${M24}${R["ebok"]})=0,"> 24",MIN(${M1}${R["ebok"]}:${M24}${R["ebok"]}))')
            put("tma", f"={self.TMA}")
            put("vpl", f"=XNPV({self.TMA},{flv},{datas})")
            put("tir", self._xirr(flv, datas))
            tir = f"{cl}{K['tir']}"
            put("tir_nom", f'=IF(ISNUMBER({tir}),(1+{tir})*(1+{G["ipca"]})-1,"n/d")')
            put("tir_svr", self._xirr(fl, datas))
            fa = f"$C${R['fcavr']}:${UZ}${R['fcavr']}"
            put("tir_acion", f"=IF({rf['L0']}=0,{tir},{self._xirr(fa, datas)[1:]})")
            put("pb", f'=IF(COUNT(${M1}${R["pbs"]}:${UZ}${R["pbs"]})=0,"> 60",MIN(${M1}${R["pbs"]}:${UZ}${R["pbs"]}))')
            put("pbd", f'=IF(COUNT(${M1}${R["pbd"]}:${UZ}${R["pbd"]})=0,"> 60",MIN(${M1}${R["pbd"]}:${UZ}${R["pbd"]}))')
            put("roi", f"=SUM({fl})/{rf['INVT']}")
            cap = f"(-$C${R['fcl']}-{rf['EST0']}-SUM(${M1}${R['capex']}:${A3}${R['capex']})+{a3('ncg')})"
            put("roic", f'=IF({cap}<=0,"n/d",({a3("ebit")}+{a3("irpj")})/{cap})')
            put("fcl5", f"=SUM(${M1}${R['fcl']}:${UZ}${R['fcl']})")
            put("autofin", f'=IF($C${R["fcl"]}=0,"n/d",AVERAGE(${A3}${R["fcl"]}:${A5}${R["fcl"]})/-$C${R["fcl"]})')
            put("renda_soc", f"=(SUM(${A3}${R['fcl']}:${A5}${R['fcl']})-SUM(${A3}${R['prol']}:${A5}${R['prol']}))/3")
            put("hc24", f"=${M24}${R['hc']}")
            if s == "B":
                put("vpl_esp", f"={G['prob_p']}*$C${K['vpl']}+{G['prob_b']}*$D${K['vpl']}+{G['prob_o']}*$E${K['vpl']}")
                put("socios_fte", f"=SUMPRODUCT({self.SOC['n']}*{self.SOC['d']}*({self.SOC['i']}<=24))")
                vb, vp, tb = f"$D${K['vpl']}", f"$C${K['vpl']}", f"$D${K['tir']}"
                put("veredito", f'=IF({vb}>0,IF({vp}>0,"ATRATIVO","ATRATIVO COM RISCO"),IF(AND(ISNUMBER({tb}),{tb}>={G["tesouro"]}),"MARGINAL","NÃO ATRATIVO"))')
                x = ws.cell(K["veredito"], col)
                x.font = font(bold=True)
                x.alignment = alin("center")
            else:
                for k in ("veredito", "vpl_esp", "socios_fte"):
                    x = ws.cell(K[k], col, "—")
                    x.font = font(GRAY)
                    x.alignment = alin("right")

    def resumo_anual(self):
        ws, rf = self.ws, self.ref
        R = self.blocos["B"]
        r = self.r_resumo
        secao(ws, r, "RESUMO ANUAL — cenário base (R$)")
        for j in range(5):
            x = ws.cell(r, 3 + j, f"Ano {j + 1}")
            x.font = font(bold=True)
            x.alignment = alin("center")
        linhas = [("rec", "Receita bruta", "brl"), ("rl", "Receita líquida", "brl"), ("ebitda", "EBITDA (após pró-labore)", "brl"),
                  ("mg", "Margem EBITDA", "pct"), ("ll", "Lucro líquido", "brl"), ("fcl", "Fluxo de caixa livre do projeto", "brl"),
                  ("caixa", "Saldo de caixa no fim do ano", "brl"), ("prol", "Pró-labore pago aos sócios (remuneração do trabalho)", "brl"),
                  ("dist", "Caixa acumulado disponível para distribuir lucros (acima do capital de giro planejado)", "brl"),
                  ("folha", "Folha de funcionários com encargos", "brl"), ("hc", "Funcionários no fim do ano", "num"),
                  ("ncg", "Capital de giro em uso no fim do ano", "brl")]
        self.res_rows = {}
        for i, (k, rot, fmt) in enumerate(linhas):
            rr = r + 1 + i
            self.res_rows[k] = rr
            self.rotulo(rr, rot, bold=k in ("ebitda", "fcl"))
            for j, cc in enumerate(CRES):
                x = ws.cell(rr, 3 + j)
                if k == "dist":
                    formula(x, f"=MAX(0,{L(3 + j)}{self.res_rows['caixa']}-{rf['GIRO']})", fmt)
                elif k in ("prol", "folha"):
                    formula(x, f"=-{L(cc)}{R[k]}", fmt)
                else:
                    formula(x, f"={L(cc)}{R[k]}", fmt, k in ("ebitda", "fcl"))

    # checks -----------------------------------------------------------------------------------
    def checks(self):
        ws, rf = self.ws, self.ref
        self.cab("CHECKS DESTA ABA")
        B, K = self.blocos["B"], self.kpi
        chk = [
            ("Sem erro de fórmula no painel de indicadores", f'=IF(SUMPRODUCT(--ISERROR($C${K["veredito"]}:$E${K["socios_fte"]}))=0,"OK","ERRO")'),
            ("EBITDA = receita − tributos − custos (integridade do cenário base)",
             f'=IF(ABS(${L(CTOT)}${B["ebitda"]}-(${L(CTOT)}${B["rec"]}+${L(CTOT)}${B["imp"]}+${L(CTOT)}${B["cv"]}+${L(CTOT)}${B["fix"]}'
             f'+${L(CTOT)}${B["folha"]}+${L(CTOT)}${B["prol"]}))<1,"OK","ERRO")'),
            ("Fluxo de caixa: saldo final = caixa inicial + soma dos fluxos do acionista",
             f'=IF(ABS(${UZ}${B["caixa"]}-($C${B["caixa"]}+SUM(${M1}${B["fca"]}:${UZ}${B["fca"]})))<1,"OK","ERRO")'),
            ("Sazonalidade com média 1", f'=IF(ABS(AVERAGE({self.SAZ})-1)<0.011,"OK","ALERTA")'),
            ("Capital próprio cabe no capital disponível dos sócios", f'=IF({rf["CAPP"]}<={G["capital"]},"OK","ALERTA")'),
            ("Capital de giro planejado cobre o vale de caixa do cenário base", f'=IF($D${K["aporte"]}<=0,"OK","ALERTA")'),
            ("Receita dentro do limite do Simples Nacional (quando no Simples)",
             f'=IF(OR({rf["REG"]}<>1,MAX(${M1}${B["rbt"]}:${UZ}${B["rbt"]})<={G["limite_simples"]}),"OK","ALERTA")'),
            ("Financiamento quitado no fluxo do acionista do ano 5", f'=IF(${UZ}${B["div"]}>=-0.01,"OK","ERRO")'),
        ]
        rows = []
        for lab, f in chk:
            r = self.r
            self.rotulo(r, lab)
            formula(ws.cell(r, 3), f, "gen", True)
            rows.append(r)
            self.r += 1
        self.check_range = f"$C${rows[0]}:$C${rows[-1]}"


def build(wb, caso):
    from openpyxl import Workbook
    tmp = Workbook()
    previo = dict(Aba(tmp, caso).build().ref)          # 1ª passada: posições das premissas
    a = Aba(wb, caso, previo).build()
    assert a.ref == previo, "layout mudou entre as passadas"
    ws = a.ws
    dv = DataValidation(type="whole", operator="between", formula1="1", formula2="7", showErrorMessage=True,
                        error="Anexo: 1 a 5; 6 = III ou V pelo fator R; 7 = III sem ISS.")
    ws.add_data_validation(dv)
    dv.add(a.ref["ANX"].replace("$", ""))
    dv2 = DataValidation(type="whole", operator="between", formula1="1", formula2="2", showErrorMessage=True)
    ws.add_data_validation(dv2)
    dv2.add(a.ref["REG"].replace("$", ""))
    dv3 = DataValidation(type="decimal", operator="between", formula1="0", formula2="0.9", showErrorMessage=True, error="De 0% a 90%.")
    ws.add_data_validation(dv3)
    dv3.add(a.ref["FINL"].replace("$", ""))
    return a
