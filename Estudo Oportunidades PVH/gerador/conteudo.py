# -*- coding: utf-8 -*-
"""Textos e listas do estudo usados nas abas de saída (Dashboard, Portfolio e Sinergias).

Os números citados nos textos são calculados pelo motor de referência no momento em que a planilha é gerada, com as
premissas do cenário base dos arquivos de casos. Assim o texto nunca diverge dos casos. Na planilha o texto é fixo
(se o leitor mudar premissas, valem os quadros com fórmulas; o texto registra a leitura feita no estudo).
"""
import copy
import itertools
import math

import motor
import ranking
from parametros import globais_padrao
from conteudo_instrucoes import INSTRUCOES
from conteudo_longlist import LONGLIST
from conteudo_fontes import FONTES_GERAIS

try:
    from casos import CASOS
except Exception:                                       # geração de teste sem a pasta de casos
    CASOS = []

_G = globais_padrao()
_REF = {c["cod"]: motor.calcular(c, _G) for c in CASOS}
_NOME = {c["cod"]: c["nome"] for c in CASOS}
_CASO = {c["cod"]: c for c in CASOS}


# ------------------------------------------------------------------ utilidades de texto
def _nan(x):
    return x is None or (isinstance(x, float) and math.isnan(x))


def _rs(x):
    if _nan(x):
        return "n/d"
    s = "-" if x < 0 else ""
    x = abs(x)
    if x >= 999_500:
        v = f"{x / 1e6:.2f}".replace(".", ",")
        return f"{s}R$ {v} {'milhão' if x < 1_995_000 else 'milhões'}"
    return f"{s}R$ {x / 1e3:.0f} mil"


def _pc(x, casas=0):
    if _nan(x):
        return "sem TIR (fluxo negativo)"
    return f"{x * 100:.{casas}f}%".replace(".", ",")


def _dec(x, casas=1):
    return f"{x:.{casas}f}".replace(".", ",")


def _curto(cod):
    """Nome sem o parêntese de escala."""
    n = _NOME.get(cod, cod)
    return n.rsplit(" (", 1)[0]


def _k(cod, cen="B"):
    return _REF[cod]["cen"][cen]["k"]


def _num(v, pior):
    return float(v) if isinstance(v, (int, float)) and not _nan(v) else pior


# ------------------------------------------------------------------ nota geral (mesma regra do Dashboard)
_NOTA = dict(zip([c["cod"] for c in CASOS], ranking.notas_gerais([_REF[c["cod"]] for c in CASOS], _G)[0])) if CASOS else {}
_ORDEM = sorted(_NOTA, key=lambda c: (-_NOTA[c], c))


# ------------------------------------------------------------------ provas de robustez (fora da planilha)
def _robustez(cod):
    """TIR base em duas provas: (a) sem crescimento depois do mês 24; (b) rampa de vendas 50% mais lenta."""
    c = _CASO[cod]
    a = copy.deepcopy(c)
    a["maturacao"]["crescimento"] = (1.0, 1.0, 1.0)
    a["pessoal"] = [p for p in a["pessoal"] if p[3] <= 24]
    a["investimento"] = [i for i in a["investimento"] if i[3] <= 24]
    a["fixos"] = [f for f in a["fixos"] if f[2] <= 24]
    a["socios"] = [s for s in a["socios"] if s[4] <= 24]
    b = copy.deepcopy(c)
    b["maturacao"]["meses"] = int(round(c["maturacao"]["meses"] * 1.5))
    return (motor.calcular(a, _G)["cen"]["B"]["k"]["tir"], motor.calcular(b, _G)["cen"]["B"]["k"]["tir"])


# ------------------------------------------------------------------ carteira sugerida
REFERENCIAS = ["BC23", "BC33", "BC38"]                   # alternativas passivas usadas como régua
_POS = [c for c in _ORDEM if _k(c)["vpl"] > 0]           # criam valor no cenário base
_POS_TIR = sorted(_POS, key=lambda c: -_num(_k(c)["tir"], -9))


def _melhor_carteira(capital=1_000_000.0, socios=5.0):
    """Combinação de até 4 negócios com VPL positivo que cabe no capital e no tempo dos sócios e soma o maior VPL base."""
    melhor, mv = [], 0.0
    for n in range(1, min(4, len(_POS)) + 1):
        for comb in itertools.combinations(_POS, n):
            cap = sum(_k(c)["cap_proprio"] for c in comb)
            fte = sum(_k(c)["socios_fte"] for c in comb)
            if cap <= capital and fte <= socios:
                v = sum(_k(c)["vpl"] for c in comb)
                if v > mv:
                    melhor, mv = list(comb), v
    return sorted(melhor)


PORTFOLIO_PADRAO = _melhor_carteira() if CASOS else []


# ------------------------------------------------------------------ grupos empresariais
def _so(cods):
    return [c for c in cods if c in _REF]


GRUPOS = [
    dict(nome="GRUPO 1 — ESCRITÓRIO DE GESTÃO PARA EMPRESAS (recomendado como ponto de partida)",
         tese="Um só escritório vende quatro serviços à mesma carteira de pequenas e médias empresas de Porto Velho: financeiro terceirizado e direção "
              "financeira, operação de licitações, automação com inteligência artificial e gestão de energia. São os negócios de menor capital do estudo "
              "e os que mais usam o que os cinco sócios já sabem fazer: finanças, precificação, dados, tecnologia, direito e engenharia.",
         compartilham="Sala, recepção, contabilidade, sistemas internos, marca, vendedor e, principalmente, a carteira: o cliente do financeiro é o candidato "
                      "natural à assessoria de licitações, à automação e à auditoria de energia. O sócio de tecnologia atende as quatro frentes; o advogado "
                      "cuida dos contratos de todas.",
         economia="A economia de estrutura é pequena em reais, porque são escritórios leves. O ganho maior não está na planilha: custo de venda menor "
                  "(um cliente compra o segundo serviço sem nova prospecção) e menos cancelamento. Use a premissa editável abaixo para testar de 10% a 30%.",
         ordem="1º o financeiro terceirizado, que gera receita recorrente e conhece os números do cliente. 2º a operação de licitações, entre os meses "
               "6 e 12, vendida primeiro à própria carteira. 3º automação com IA, como produto para os clientes já atendidos. 4º gestão de energia, só se "
               "aparecer demanda na carteira: no caso isolado ela depende de crescer depois do mês 24 para pagar o custo de capital.",
         riscos="Todos dependem de vender serviço novo a empresários conservadores, com preços que o estudo não conseguiu confirmar em Porto Velho. "
                "Abrir as quatro frentes ao mesmo tempo dispersa os sócios: o mesmo sócio aparece em mais de um caso (finanças, precificação e "
                "tecnologia), e a soma das dedicações precisa ser conferida pessoa a pessoa, não só no total.",
         negocios=_so(["BC36", "BC37", "BC35", "BC34"]), pct_sinergia=0.20),
    dict(nome="GRUPO 2 — REGULARIZAÇÃO RURAL E AMBIENTAL (segunda frente, para engenharia e advocacia)",
         tese="Um escritório técnico tira o produtor do embargo e mantém a fazenda regular: medição, cadastro ambiental, licenciamento, projeto de crédito "
              "e rastreabilidade do rebanho. É a forma de entrar no agronegócio com serviço, sem terra, sem rebanho e sem risco de safra.",
         compartilham="Engenheiros, equipe de campo, caminhonete, drone e receptores de satélite, base de imagens e o mesmo cliente, o pecuarista médio. "
                      "Os honorários jurídicos de defesa e desembargo ficam em uma sociedade de advogados separada, como manda a regra da advocacia, e não "
                      "entram nos números destas abas.",
         economia="Os casos isolados de georreferenciamento, crédito rural e rastreabilidade não pagam o custo de capital. Como linhas do escritório "
                  "integrado, usam a equipe e os equipamentos já pagos: a economia de estrutura aqui é maior que no Grupo 1 (teste de 20% a 40%).",
         ordem="1º o escritório integrado de regularização (pacote técnico por propriedade). 2º consultoria e licenciamento ambiental com a mesma equipe. "
               "3º projetos de crédito rural e rastreabilidade como serviços adicionais ao cliente já regularizado, sem estrutura própria.",
         riscos="Preço do pacote sem confirmação local, recebimento lento de cliente descapitalizado e risco de anistia ou mudança de regra dos embargos. "
                "Exige engenheiro agrônomo ou florestal e agrimensor credenciado, que o grupo precisa contratar.",
         negocios=_so(["BC07", "BC08", "BC13", "BC09", "BC11"]), pct_sinergia=0.30),
    dict(nome="GRUPO 3 — SERVIÇOS TÉCNICOS PREDIAIS POR CONTRATO (só com gestor de operações forte)",
         tese="Uma empresa de manutenção e conformidade para prédios: ar-condicionado com plano de manutenção, certificado dos Bombeiros, laudos elétricos "
              "e controle de pragas. O cliente é o mesmo (clínicas, escolas, varejo, condomínios e órgãos públicos) e a obrigação legal se renova todo ano.",
         compartilham="Galpão, picapes, técnico de segurança, engenheiro responsável, sistema de ordens de serviço, vendedor e contratos.",
         economia="O caso que junta tudo em uma assinatura única (BC02) sai pior que a climatização sozinha: a estrutura completa custa caro antes de a "
                  "carteira encher. O caminho é começar por uma especialidade e acrescentar as outras à carteira já conquistada.",
         ordem="1º climatização por contrato. 2º segurança contra incêndio, que tem a mesma lista de clientes. 3º laudos elétricos. 4º controle de pragas "
               "por parceiro, sem equipe própria.",
         riscos="É negócio de gente e de frota: muitos funcionários, rotatividade de técnicos e margem apertada. Consome quase todo o capital dos sócios "
                "para um retorno pouco acima do custo de capital e concorre com dezenas de empresas já instaladas.",
         negocios=_so(["BC01", "BC03", "BC04", "BC06", "BC02"]), pct_sinergia=0.25),
    dict(nome="GRUPO 4 — SERVIÇOS DE CAMPO AO PRODUTOR (registrado para comparação; não recomendado com os números atuais)",
         tese="Drones de pulverização, amostragem de solo, georreferenciamento e obras de cercas e currais usam a mesma frota, os mesmos operadores e "
              "visitam o mesmo produtor. Em tese um grupo só dilui a ociosidade da entressafra.",
         compartilham="Caminhonetes, drones, receptores de satélite, operadores de campo e o relacionamento com produtores, revendas e cooperativas.",
         economia="Mesmo com estrutura compartilhada o grupo não fecha a conta: a área de lavoura ao alcance de Porto Velho é pequena para ocupar as "
                  "equipes o ano inteiro e o preço por hectare é disputado por prestadores sem custo fixo.",
         ordem="Só faria sentido como extensão do Grupo 2, usando equipe e equipamentos já pagos, e depois de contratos firmados com dois ou três "
               "produtores grandes.",
         riscos="Sazonalidade forte, chuva de novembro a abril, equipamento que perde valor rápido e dependência de poucos clientes.",
         negocios=_so(["BC14", "BC15", "BC09", "BC17"]), pct_sinergia=0.30),
]
GRUPOS = [g for g in GRUPOS if len(g["negocios"]) >= 2]


# ------------------------------------------------------------------ leitura e recomendação (Dashboard)
VALIDAR = {
    "BC36": "Validar: mensalidade de R$ 2 mil e ritmo de 3 a 4 contratos novos por mês, com 15 empresários e 5 fazendas",
    "BC37": "Validar: mensalidade e comissão de êxito com 10 fornecedores que já vendem ao governo",
    "BC35": "Validar: mensalidade de R$ 1,5 mil e cancelamento, com 5 pilotos pagos em escritórios conhecidos",
    "BC07": "Validar: pacote de R$ 40 mil com 10 a 15 produtores embargados e o prazo real de desembargo",
    "BC01": "Validar: R$ 80 por aparelho por mês e produtividade de 280 aparelhos por equipe, com 10 cotações",
    "BC34": "Validar: comissão paga pelas comercializadoras e mensalidade de gestão com 10 empresas de média tensão",
}


def _linha(cod):
    k = _k(cod)
    t = (f"{cod} {_curto(cod)}: investimento de {_rs(k['inv_total'])}, TIR real de {_pc(k['tir'])} ao ano, VPL de {_rs(k['vpl'])} e renda de "
         f"{_rs(k['renda_soc'])} por ano para os sócios na maturidade.")
    if cod in VALIDAR:
        t += " " + VALIDAR[cod] + "."
    return t


def _recomendacao():
    if not CASOS:
        return []
    n = len(CASOS)
    tes = _G["tesouro"]
    nao = sum(1 for c in _REF if _k(c)["veredito"] == "NÃO ATRATIVO")
    pos = _POS_TIR
    marg = [c for c in _ORDEM if _k(c)["veredito"] == "MARGINAL"]
    sobrevive = [c for c in _REF if _k(c, "P")["vpl"] > 0]
    fora = sorted((c for c in _REF if _k(c)["cap_proprio"] > 1_000_000), key=lambda c: -_k(c)["cap_proprio"])
    out = []

    # 1. resposta curta
    lista = "; ".join(f"{c} {_curto(c)} ({_pc(_k(c)['tir'])})" for c in pos)
    t = (f"Dos {n} negócios modelados, {len(pos)} pagam o custo de capital no cenário base, já depois de remunerar os sócios que trabalham com "
         f"pró-labore de mercado: {lista}. ")
    if marg:
        t += (f"Outros {len(marg)} ficam entre o Tesouro IPCA+ ({_pc(tes, 1)} real) e a taxa mínima do negócio ({', '.join(marg)}). ")
    t += (f"Os demais {nao} destroem valor com as premissas adotadas. "
          + ("Nenhum resiste ao cenário pessimista, " if not sobrevive else f"Só {', '.join(sobrevive)} resistem ao cenário pessimista, ")
          + "que combina queda de volume e de preço, custo maior e atraso ao mesmo tempo, com reação só parcial da gestão. A recomendação é começar pequeno, pelos serviços de gestão "
            "para empresas, validar preço e demanda com clientes reais antes de desembolsar e manter reserva.")
    out.append(("Resposta curta", t))

    # 2. como ler
    out.append(("Como ler os números",
                f"Tudo está em reais de hoje, sem inflação. A TIR é real e se compara com a taxa mínima de cada negócio: Tesouro IPCA+ de {_pc(tes, 1)} "
                "mais um prêmio de 5 a 15 pontos conforme a classe de risco. O pró-labore de mercado já saiu do resultado: VPL positivo significa que o "
                "negócio paga os sócios que trabalham e ainda remunera o capital acima da taxa mínima. O investimento total inclui o caixa para "
                "atravessar de 18 a 24 meses de formação da carteira, que nos serviços é a maior parte do dinheiro. O cenário pessimista é um choque "
                "conjunto (volume de 25% a 35% menor, preço 10% menor, custos maiores e de 3 a 6 meses de atraso) em que a gestão reage só em parte: "
                "metade da folha de funcionários acompanha a queda de vendas, e pró-labore e custos fixos seguem o plano (parâmetro editável na aba "
                "Premissas). Serve como teste de sobrevivência, não como previsão. A coluna de renda dos sócios soma pró-labore e caixa livre e mostra quanto o negócio sustenta de fato."))

    # 3. ranking
    top = _ORDEM[:8]
    out.append(("Ranking geral",
                "Pela nota ponderada (pesos editáveis no quadro acima), os primeiros são: "
                + "; ".join(f"{i + 1}º {c} {_curto(c)} (nota {_dec(_NOTA[c], 0)})" for i, c in enumerate(top))
                + ". A nota mede posição relativa entre os negócios, não qualidade absoluta: negócio bem colocado pode ter VPL negativo. "
                  "Leia sempre junto com o veredito e com a TIR."))

    # 4. aprofundar
    if pos:
        out.append(("Merecem aprofundamento", " ".join(_linha(c) for c in pos)))

    # 5. robustez
    if pos:
        rob = []
        for c in pos:
            a, b = _robustez(c)
            rob.append(f"{c}: {_pc(_k(c)['tir'])} no caso base, {_pc(a)} sem crescimento depois do mês 24 e {_pc(b)} com a carteira demorando 50% mais "
                       f"para encher")
        tma = _k(pos[0])["tma"]
        out.append(("Prova de robustez",
                    "Duas provas feitas fora da planilha com o mesmo modelo, para os negócios que pagam o custo de capital. "
                    + "; ".join(rob) + f". Só merece prioridade quem fica acima da taxa mínima ({_pc(tma, 1)} na classe de risco 3) nas duas provas. "
                    "Quem depende de crescer depois do segundo ano, ou de encher a carteira no prazo, deve começar pela versão reduzida."))

    # 6. não recomendados
    t = ""
    if fora:
        t += (f"{len(fora)} negócios pedem mais capital próprio que o R$ 1 milhão dos sócios, alguns já contando com financiamento de parte dos "
              "equipamentos: "
              + "; ".join(f"{c} {_curto(c).split(':')[0].split(',')[0]} ({_rs(_k(c)['cap_proprio'])})" for c in fora) + ". ")
    t += ("Os negócios de ativo pesado, de produto agrícola ou de obra (calcário, pescado, biomassa, ovos, poços, limpa-fossa, máquinas, "
          "estruturas metálicas) pedem escala e capital de giro maiores que R$ 1 milhão ou entregam margem de 0% a 10%, que não paga o risco. ")
    refs = [c for c in REFERENCIAS if c in _REF]
    if refs:
        t += ("As alternativas passivas usadas como régua rendem menos que o custo de capital: "
              + "; ".join(f"{c} {_curto(c)} com TIR real de {_pc(_k(c)['tir'])}" for c in refs)
              + f". Para comparação, o Tesouro IPCA+ paga {_pc(tes, 1)} real sem trabalho e sem risco de negócio.")
    out.append(("Não recomendados agora", t))

    # 7. alocação
    if PORTFOLIO_PADRAO:
        cap = sum(_k(c)["cap_proprio"] for c in PORTFOLIO_PADRAO)
        fte = sum(_k(c)["socios_fte"] for c in PORTFOLIO_PADRAO)
        vpl = sum(_k(c)["vpl"] for c in PORTFOLIO_PADRAO)
        vple = sum(_REF[c]["vpl_esp"] if "vpl_esp" in _REF[c] else _k(c).get("vpl_esp", 0.0) for c in PORTFOLIO_PADRAO)
        renda = sum(_k(c)["renda_soc"] for c in PORTFOLIO_PADRAO)
        mvp = sum(_CASO[c].get("mvp", {}).get("valor", 0) for c in PORTFOLIO_PADRAO)
        def _ac(cen, m):
            return -sum(_REF[c]["cen"][cen]["R"]["acum"][m - 1] for c in PORTFOLIO_PADRAO)
        def _rc(cen, m):
            return sum(_REF[c]["cen"][cen]["R"]["rec"][m - 1] for c in PORTFOLIO_PADRAO)
        prol12 = abs(sum(sum(_REF[c]["cen"]["P"]["R"]["prol"][:12]) for c in PORTFOLIO_PADRAO))
        cxp = [sum(_REF[c]["cen"]["P"]["R"]["caixa"][p] for c in PORTFOLIO_PADRAO) for p in range(27)]
        fim = next((p for p, v in enumerate(cxp) if v < 0), None)
        if fim is None:
            esgota = "o caixa planejado aguentaria os cinco anos, mas sem retorno"
        elif fim < 24:
            esgota = f"o caixa planejado da carteira acabaria no mês {fim + 1}"
        else:
            esgota = f"o caixa planejado da carteira acabaria no ano {fim - 21}"
        out.append(("Alocação sugerida do R$ 1 milhão",
                    f"A carteira marcada na aba Portfolio ({' + '.join(PORTFOLIO_PADRAO)}) é a combinação de maior VPL que cabe no capital e no tempo "
                    f"dos cinco sócios: usa {_rs(cap)}, ocupa o equivalente a {_dec(fte)} sócios em tempo integral, soma VPL de {_rs(vpl)} no cenário base "
                    f"({_rs(vple)} no esperado, que pondera os três cenários) e sustenta "
                    f"renda de {_rs(renda)} por ano na maturidade. Não desembolse tudo de uma vez. Fase 1 (até 6 meses): versões reduzidas, cerca de "
                    f"{_rs(mvp)} ao todo, para confirmar preço e ritmo de venda. Fase 2: completar o plano só do que confirmou. O plano base já prevê "
                    f"consumir {_rs(_ac('B', 12))} até o mês 12, entre implantação e formação da carteira. No cenário pessimista o consumo chegaria a "
                    f"{_rs(_ac('P', 12))} no mês 12 e {esgota}; desse consumo, {_rs(prol12)} são pró-labore pago aos próprios sócios. O sinal aparece "
                    f"cedo: no mês 9 a receita mensal do pessimista é de {_rs(_rc('P', 9))}, contra {_rs(_rc('B', 9))} no plano. Regra sugerida, a "
                    "combinar por escrito antes de começar: se no mês 9 a receita estiver abaixo de 60% do plano, corta-se custo fixo e pró-labore ou "
                    "encerra-se a frente, em vez de aportar mais."))

    # 8. grupo
    out.append(("Grupo empresarial",
                "A aba Sinergias traz quatro agrupamentos. O Grupo 1 (escritório de gestão para empresas) é o ponto de partida: mesma carteira, mesma "
                "sala e as competências que os sócios já têm. O Grupo 2 (regularização rural e ambiental) é a forma de entrar no agronegócio com "
                "serviço e é a segunda frente natural para os sócios de engenharia e de advocacia. O Grupo 3 (serviços prediais) só vale com um gestor "
                "de operações experiente e consome quase todo o capital. O Grupo 4 (serviços de campo) fica registrado, sem recomendação."))

    # 9. próximos passos
    out.append(("Próximos 90 dias",
                "1) Entrevistar de 10 a 15 clientes-alvo de cada negócio escolhido e pedir proposta de preço de dois concorrentes: quase todos os "
                "preços das abas são estimativas sem confirmação local. 2) Vender antes de montar: fechar de 3 a 5 contratos-piloto pagos. 3) Trocar na "
                "planilha as premissas destacadas em amarelo pelos valores apurados e reler veredito, TIR e caixa. 4) Decidir quais sócios trabalham "
                "em tempo integral e o pró-labore de cada um. 5) Abrir a empresa no Simples Nacional com o contador e confirmar o anexo de cada "
                "serviço. 6) Fixar por escrito os gatilhos de parada e a regra de novos aportes."))

    # 10. limites
    out.append(("Limites do estudo",
                "Pesquisa feita em fontes públicas, sem visita a campo e sem cotação formal. Demanda e concorrência vêm de bases oficiais (IBGE, Banco "
                "Central, portais de compras) e de páginas de empresas; preços e produtividade são, na maioria, estimativas marcadas como tal em cada "
                "aba. A tributação segue as regras atuais do Simples Nacional e do Lucro Presumido, sem a transição da reforma tributária de 2027 a "
                "2033. O modelo não trata imposto de renda da pessoa física dos sócios. Nenhum resultado é promessa de retorno: a planilha serve para "
                "comparar alternativas com a mesma régua e para testar premissas."))
    return out


RECOMENDACAO = _recomendacao()
