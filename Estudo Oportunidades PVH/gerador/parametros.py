# -*- coding: utf-8 -*-
"""Parâmetros globais do estudo (aba Premissas) e constantes de estrutura.

Tudo em R$ constantes (termos reais). Os valores aqui são os padrões gravados na planilha;
na planilha eles são entradas editáveis (fonte azul, fundo amarelo).
"""
from datetime import date

# ------------------------------------------------------------------ estrutura de tempo
# 24 meses + anos 3, 4 e 5. Cada período: (mês final acumulado, nº de meses do período)
PERIODOS = [(t, 1) for t in range(1, 25)] + [(36, 12), (48, 12), (60, 12)]
NP = len(PERIODOS)                       # 27
ROTULOS = [f"M{t}" for t in range(1, 25)] + ["Ano 3", "Ano 4", "Ano 5"]

# ------------------------------------------------------------------ categorias de investimento
CATS = ["Equipamentos e máquinas", "Instalações e obras", "Tecnologia e sistemas", "Veículos",
        "Estoque inicial", "Licenças e pré-operacional", "Marketing de lançamento"]
CATS_FINANCIAVEIS = CATS[:4]

# ------------------------------------------------------------------ Simples Nacional (LC 123/2006, redação LC 155/2016)
# (limite inferior da faixa, [aliq, dedução] dos Anexos I a V, fatia do ISS no Anexo III)
SIMPLES = [
    (0.00,        (.040, 0),      (.045, 0),      (.060, 0),      (.045, 0),      (.155, 0),      .335),
    (180000.01,   (.073, 5940),   (.078, 5940),   (.112, 9360),   (.090, 8100),   (.180, 4500),   .320),
    (360000.01,   (.095, 13860),  (.100, 13860),  (.135, 17640),  (.102, 12420),  (.195, 9900),   .325),
    (720000.01,   (.107, 22500),  (.112, 22500),  (.160, 35640),  (.140, 39780),  (.205, 17100),  .325),
    (1800000.01,  (.143, 87300),  (.147, 85500),  (.210, 125640), (.220, 183780), (.230, 62100),  .335),
    (3600000.01,  (.190, 378000), (.300, 720000), (.330, 648000), (.330, 828000), (.305, 540000), .000),
]
LIMITE_SIMPLES = 4800000.0
FATOR_R = 0.28
# códigos de anexo aceitos nos casos: 1..5 = Anexos I a V; 6 = III ou V conforme o fator R; 7 = III sem ISS (locação de bens móveis)
ANEXO_BASE = {1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 7: 3}

# ------------------------------------------------------------------ globais (chave, rótulo, unidade, valor, formato, destaque, nota)
GLOBAIS = [
    ("sec", "CAPITAL E CALENDÁRIO"),
    ("capital", "Capital disponível dos sócios (5 × R$ 200 mil)", "R$", 1000000, "brl", True,
     "Teto de capital próprio. A reserva remanescente de cada negócio é calculada contra este valor."),
    ("n_socios", "Número de sócios", "nº", 5, "idx", False, "Usado para medir quantos sócios cada negócio ocupa."),
    ("data_inicio", "Data de início do projeto (mês 0)", "data", date(2027, 3, 1), "data", False,
     "O mês 1 é o primeiro mês após esta data. Define o mês-calendário da sazonalidade."),
    ("sec", "TAXA DE DESCONTO POR RISCO (termos reais)"),
    ("tesouro", "Juro real sem risco (Tesouro IPCA+)", "% a.a.", 0.077, "pct", True,
     "Tesouro IPCA+ 2032 pagava IPCA + 7,68% em 11/11/2026. É o piso: abaixo disso o negócio rende menos que o título público."),
    ("ipca", "Inflação esperada (IPCA), só para converter taxas", "% a.a.", 0.045, "pct", False,
     "IPCA 12 meses de 4,63% (out/2026); Focus: 5,0% em 2027 e 4,0% em 2028-29."),
    ("premio1", "Prêmio de risco — classe 1 (muito baixo: contratos recorrentes, baixa regulação)", "p.p.", 0.05, "pct", False,
     "TMA = Tesouro IPCA+ real + prêmio da classe de risco do negócio (seção 9 de cada aba)."),
    ("premio2", "Prêmio de risco — classe 2 (baixo)", "p.p.", 0.07, "pct", False, ""),
    ("premio3", "Prêmio de risco — classe 3 (médio)", "p.p.", 0.09, "pct", False,
     "Referência: pequenas empresas ilíquidas operadas pelos donos pedem ~7 a 12 p.p. acima do título público."),
    ("premio4", "Prêmio de risco — classe 4 (alto: commodity, mercado novo ou regulação pesada)", "p.p.", 0.12, "pct", False, ""),
    ("premio5", "Prêmio de risco — classe 5 (muito alto)", "p.p.", 0.15, "pct", False, ""),
    ("sec", "VALOR RESIDUAL NO ANO 5 (múltiplo do fluxo de caixa livre do ano 5, por classe de risco)"),
    ("mult1", "Múltiplo de saída — classe 1", "× FCL", 3.0, "mult", False,
     "Valor residual = maior entre liquidar os ativos e vender o negócio por este múltiplo do FCL do ano 5. Negócios pequenos costumam mudar de mãos por 1,5 a 3,5 anos de caixa."),
    ("mult2", "Múltiplo de saída — classe 2", "× FCL", 2.5, "mult", False, ""),
    ("mult3", "Múltiplo de saída — classe 3", "× FCL", 2.0, "mult", False, ""),
    ("mult4", "Múltiplo de saída — classe 4", "× FCL", 1.5, "mult", False, ""),
    ("mult5", "Múltiplo de saída — classe 5", "× FCL", 1.0, "mult", False, ""),
    ("sec", "CENÁRIOS E SENSIBILIDADE"),
    ("prob_p", "Probabilidade do cenário pessimista", "%", 0.25, "pct", False, "Usada no VPL esperado (ponderado)."),
    ("prob_b", "Probabilidade do cenário base", "%", 0.50, "pct", False, ""),
    ("prob_o", "Probabilidade do cenário otimista", "%", 0.25, "pct", False, ""),
    ("choque", "Choque adverso do tornado (volume, preço, custos, investimento)", "%", 0.10, "pct", False,
     "Cada variável é piorada em 10%, uma de cada vez, para medir qual mais derruba o VPL."),
    ("choque_atraso", "Choque de atraso do tornado", "meses", 3, "idx", False, "Atraso adicional no início das vendas."),
    ("reacao_equipe", "Reação da gestão: parcela da folha de funcionários que acompanha o volume nos cenários", "%", 0.50, "pct", True,
     "0% = a equipe é contratada pelo plano mesmo com menos vendas (sem reação). 100% = a folha varia na mesma proporção do volume. Com 50%, um cenário "
     "com 30% menos volume tem folha 15% menor, e um atraso nas vendas adia metade das contratações. Vale para pessimista, otimista (mais volume pede "
     "mais gente) e tornado. Não muda o cenário base. Pró-labore e custos fixos não se ajustam."),
    ("sec", "FINANCIAMENTO (opcional; padrão FNO do Banco da Amazônia)"),
    ("fin_global", "% do investimento fixo financiado em TODAS as abas (0 = usa o % de cada aba)", "%", 0.0, "pct", False,
     "Atalho para testar 'e se financiarmos X% dos equipamentos e obras de todos os negócios'."),
    ("fin_taxa", "Taxa nominal do financiamento", "% a.a.", 0.10, "pct", True,
     "FNO para pequena empresa: TFC ≈ IPCA + ~4,6% ≈ 9,5-10,5% a.a. (estimativa). Pronampe: Selic + 6% ≈ 19,75%. VALIDAR no banco."),
    ("fin_prazo", "Prazo total (com carência)", "meses", 96, "idx", False, "FNO costuma chegar a 12 anos; Pronampe a 6."),
    ("fin_carencia", "Carência de principal", "meses", 24, "idx", False, "Na carência paga só juros."),
    ("sec", "TRIBUTOS E ENCARGOS DE REFERÊNCIA"),
    ("limite_simples", "Limite de receita do Simples Nacional", "R$/ano", LIMITE_SIMPLES, "brl", False,
     "Acima disso o negócio sai do Simples: o modelo passa a usar a alíquota 'fora do Simples' informada na aba."),
    ("fator_r", "Fator R mínimo para tributar serviços pelo Anexo III (em vez do V)", "%", FATOR_R, "pct", False,
     "Folha (salários + pró-labore) ÷ receita ≥ 28% → Anexo III. O pró-labore dos sócios conta."),
]

# linhas derivadas (calculadas na aba Premissas)
#   fin_real  = (1 + fin_taxa) / (1 + ipca) - 1
#   fin_mes   = (1 + fin_real) ^ (1/12) - 1

# ------------------------------------------------------------------ cenários
MULTS = ["vol", "preco", "cvar", "fixo", "capex", "atraso", "dur"]
MULT_ROT = {
    "vol": ("Volume de vendas", "×"), "preco": ("Preço / ticket médio", "×"), "cvar": ("Custos variáveis unitários", "×"),
    "fixo": ("Custos fixos e folha", "×"), "capex": ("Investimento", "×"), "atraso": ("Atraso no início das vendas", "meses"),
    "dur": ("Duração da maturação", "×"),
}
BASE = dict(vol=1.0, preco=1.0, cvar=1.0, fixo=1.0, capex=1.0, atraso=0.0, dur=1.0)
CENARIOS = ["P", "B", "O"]
CEN_NOME = {"P": "Pessimista", "B": "Base", "O": "Otimista"}
TORNADO = [  # (código, rótulo, multiplicador afetado)
    ("T1", "Volume −10%", "vol"), ("T2", "Preço −10%", "preco"), ("T3", "Custos variáveis +10%", "cvar"),
    ("T4", "Custos fixos e folha +10%", "fixo"), ("T5", "Investimento +10%", "capex"), ("T6", "Atraso de 3 meses", "atraso"),
]

# ------------------------------------------------------------------ avaliação qualitativa (notas de 1 a 5)
AVAL = {
    "complexidade": [("pessoal", "Tamanho da equipe (automático: até 3 = 1; até 8 = 2; até 15 = 3; até 30 = 4; acima = 5)"),
                     ("regulacao", "Licenças, conselhos e responsável técnico"),
                     ("logistica", "Estoques, frota e logística"),
                     ("tecnologia", "Complexidade técnica do serviço ou processo")],
    "risco": [("mercado", "Demanda e concorrência (5 = mercado incerto ou saturado)"),
              ("preco", "Volatilidade de preços e margens (5 = commodity)"),
              ("regulatorio", "Risco regulatório e de licenciamento"),
              ("execucao", "Risco de execução (equipe, técnica, clima)"),
              ("concentracao", "Concentração em poucos clientes ou no setor público")],
    "escalabilidade": [("replicabilidade", "Facilidade de replicar (novas equipes, cidades, unidades)"),
                       ("mercado", "Tamanho do mercado alcançável além de Porto Velho"),
                       ("independencia", "Independência de pessoas-chave e dos sócios")],
    "aderencia": [("engenharia", "Usa a engenharia do grupo"), ("juridico", "Usa a advocacia do grupo"),
                  ("financas", "Usa finanças e precificação"), ("dados_ia", "Usa dados, tecnologia e IA"),
                  ("gestao", "Usa a experiência em empreender e gerir")],
}
PESSOAL_FAIXAS = [3, 8, 15, 30]      # limites para a nota automática de equipe

# ------------------------------------------------------------------ ranking geral do Dashboard (critério, rótulo, peso, sentido)
PESOS = [   # (chave, critério, peso, sentido, mínimo para pontuar: None | número | "tesouro")
    ("tir", "Retorno: TIR real no cenário base", 0.20, "maior", "tesouro"),
    ("ivpl", "Criação de valor: VPL esperado ÷ investimento total", 0.15, "maior", 0.0),
    ("pe", "Margem de segurança: ponto de equilíbrio em % da receita estabilizada", 0.15, "menor", 1.0),
    ("pb", "Liquidez: payback simples (meses)", 0.10, "menor", 60),
    ("fcl5", "Geração de caixa: FCL dos anos 1 a 5 (sem o desembolso inicial)", 0.10, "maior", 0.0),
    ("risco", "Risco (nota 1-5)", 0.10, "menor", None),
    ("complexidade", "Complexidade operacional (nota 1-5)", 0.05, "menor", None),
    ("escalabilidade", "Escalabilidade (nota 1-5)", 0.10, "maior", None),
    ("aderencia", "Aderência às competências dos sócios (nota 1-5)", 0.05, "maior", None),
]


def globais_padrao():
    g = {it[0]: it[3] for it in GLOBAIS if it[0] != "sec"}
    g["fin_real"] = (1 + g["fin_taxa"]) / (1 + g["ipca"]) - 1
    g["fin_mes"] = (1 + g["fin_real"]) ** (1 / 12) - 1
    return g
