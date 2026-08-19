from __future__ import annotations

import html
import json
import math
import shutil
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
CLIENT = "dr-guilherme-braga"
CLIENT_NAME = "Dr. Guilherme Braga"
REPORT_DATE = "2026-08-13"
PERIOD = "01/08/2026 a 13/08/2026"
SLUG = f"{CLIENT}-{REPORT_DATE}"
META_TAX = 0.1215

PRIVATE_DIR = ROOT / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
FONTES = PUBLIC_DIR / "fontes"
PRIVATE_REPORT = PRIVATE_DIR / "relatorio"
PUBLIC_REPORT = PUBLIC_DIR / "relatorio"

GOOGLE_TOTAL = {
    "cost": 3758.69,
    "search_cost": 2233.52,
    "pmax_cost": 1525.17,
    "impressions": 66847,
    "clicks": 6967,  # derived from spend / avg cpc; used only as approximate total when needed.
    "cpc": 0.54,
    "conversions": 806.0,
    "daily_budget": 393.94,
}

GOOGLE_CAMPAIGNS = [
    ["Performance Max - Geral", "PMax", 120.00, 45349, 5113, 11.67, 0.19, 990.54, "< 10%", "> 90%", "4,42%", 715.21],
    ["Performance Max - Geral (Forms)", "PMax", 55.00, 10674, 1107, 11.14, 0.45, 534.62, "< 10%", "88,00%", "5,22%", 36.79],
    ["Protese - Procedimento", "Search", 27.81, 1236, 134, 10.84, 2.63, 351.97, "39,83%", "36,89%", "23,27%", 10.67],
    ["Preenchimento - Estetico", "Search", 27.24, 2244, 145, 6.46, 2.27, 329.77, "48,94%", "40,08%", "10,98%", 17.00],
    ["Protese - Procedimento (Forms)", "Search", 26.20, 1142, 130, 11.38, 2.42, 314.24, "53,47%", "41,74%", "4,79%", 4.33],
    ["Preenchimento - Tecnica", "Search", 25.76, 1871, 116, 6.20, 2.64, 305.95, "31,57%", "52,05%", "16,38%", 4.00],
    ["Preenchimento - Tecnica (Forms)", "Search", 23.71, 1386, 79, 5.70, 3.62, 285.76, "28,16%", "26,50%", "45,34%", 8.50],
    ["Preenchimento - Estetico (Forms)", "Search", 25.42, 1952, 119, 6.10, 2.34, 278.02, "48,76%", "30,58%", "20,66%", 4.50],
    ["Marca", "Search", 22.80, 133, 21, 15.79, 8.44, 177.33, "86,81%", "12,09%", "1,10%", 1.00],
    ["Protese - Disfuncao Eretil", "Search", 20.00, 519, 40, 7.71, 3.65, 146.01, "76,33%", "20,65%", "3,02%", 4.00],
    ["Protese - Disfuncao Eretil (Forms)", "Search", 20.00, 341, 13, 3.81, 3.42, 44.48, "75,00%", "23,11%", "1,89%", 0.00],
]

KEYWORD_STATUS = [
    ["Elegíveis", 106, "Rodando normalmente"],
    ["Limitados", 2, "protese peniana maleavel em ampla e frase; índice de qualidade baixo"],
    ["Não-elegíveis", 22, "travados por política, elegibilidade ou baixo encaixe"],
    ["Pausados", 18, "termos que não entram na rodada atual"],
]

TOP_TERMS = [
    ["preenchimento peniano acido hialuronico", "~1.150 impressões", "alto volume; revisar intenção e variações"],
    ["preenchimento peniano", "~890 impressões", "alto volume; preservar termos com sinal comercial"],
    ["urofill rio de janeiro", "~555 impressões", "boa localidade e intenção de procedimento"],
    ['"protese peniana valor"', "~260 impressões", "fundo de funil; defender com controle"],
]

BLOCKED_TERMS = [
    "implante peniano rio de janeiro",
    "andrologista protese peniana",
    "disfuncao eretil refrataria",
    "especialista disfuncao eretil rj",
    "medico impotencia rj",
    "consulta andrologista rj",
    "andrologista disfuncao eretil",
    "dismorfia peniana tratamento",
    "dr guilherme andrologista rj",
]


def val(value, default: float = 0.0) -> float:
    if value is None or pd.isna(value) or value == "--":
        return default
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def text(value) -> str:
    if value is None or pd.isna(value):
        return ""
    return " ".join(str(value).strip().split())


def esc(value) -> str:
    return html.escape(text(value))


def money(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"R$ {value:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def integer(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:,.0f}".replace(",", ".")


def decimal(value: float | int | None, digits: int = 2) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:,.{digits}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def percent(value: float | int | None, digits: int = 2) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:.{digits}f}%".replace(".", ",")


def ratio(num: float, den: float) -> float | None:
    return (num / den) if den else None


def find_source(pattern: str) -> Path:
    matches = sorted(FONTES.glob(pattern))
    if not matches:
        raise FileNotFoundError(pattern)
    return matches[0]


def read_meta(kind: str) -> pd.DataFrame:
    if kind == "campaigns":
        return pd.read_excel(find_source("*Campanhas*.xlsx"))
    if kind == "adsets":
        return pd.read_excel(find_source("*Conjuntos*.xlsx"))
    return pd.read_excel(find_source("*An*ncios*.xlsx"))


def get(row, name: str):
    return row.get(name)


def meta_rows(df: pd.DataFrame, name_col: str, status_col: str) -> list[dict]:
    rows = []
    for _, row in df.iterrows():
        spend = val(get(row, "Valor gasto (BRL)"))
        results = val(get(row, "Resultados"))
        imps = val(get(row, "Impressões"))
        reach = val(get(row, "Alcance"))
        rows.append(
            {
                "name": text(get(row, name_col)),
                "status": text(get(row, status_col)),
                "indicator": text(get(row, "Indicador de resultados")),
                "results": results,
                "spend": spend,
                "impressions": imps,
                "reach": reach,
                "frequency": ratio(imps, reach),
                "cpa": ratio(spend, results),
                "quality": text(get(row, "Classificação de qualidade")),
                "engagement": text(get(row, "Classificação da taxa de engajamento")),
                "conversion": text(get(row, "Classificação da taxa de conversão")),
                "adset": text(get(row, "Nome do conjunto de anúncios")),
            }
        )
    return rows


def meta_data() -> dict:
    campaigns = meta_rows(read_meta("campaigns"), "Nome da campanha", "Veiculação da campanha")
    adsets = meta_rows(read_meta("adsets"), "Nome do conjunto de anúncios", "Veiculação do conjunto de anúncios")
    ads = meta_rows(read_meta("ads"), "Nome do anúncio", "Veiculação de anúncio")
    spend = sum(row["spend"] for row in campaigns)
    leads = sum(row["results"] for row in campaigns)
    imps = sum(row["impressions"] for row in campaigns)
    reach = sum(row["reach"] for row in campaigns)
    return {
        "campaigns": sorted(campaigns, key=lambda row: (row["results"], row["spend"]), reverse=True),
        "active_campaigns": sorted([r for r in campaigns if r["status"].lower() == "active"], key=lambda row: (row["results"], row["spend"]), reverse=True),
        "inactive_campaigns": sorted([r for r in campaigns if r["status"].lower() != "active"], key=lambda row: (row["results"], row["spend"]), reverse=True),
        "adsets": sorted(adsets, key=lambda row: (row["results"], row["spend"]), reverse=True),
        "ads": sorted(ads, key=lambda row: (row["results"], row["spend"]), reverse=True),
        "spend": spend,
        "spend_with_tax": spend * (1 + META_TAX),
        "leads": leads,
        "impressions": imps,
        "reach": reach,
        "cpl": ratio(spend, leads),
        "cpl_with_tax": ratio(spend * (1 + META_TAX), leads),
        "frequency": ratio(imps, reach),
    }


def kpi(label: str, value: str, note: str = "", cls: str = "") -> str:
    return f"<div class='kpi {cls}'><span>{esc(label)}</span><strong>{esc(value)}</strong><small>{esc(note)}</small></div>"


def table(headers: list[str], rows: list[list[str]], classes: list[str] | None = None) -> str:
    classes = classes or ["" for _ in rows]
    head = "".join(f"<th>{esc(header)}</th>" for header in headers)
    body = "".join(
        "<tr class='%s'>%s</tr>" % (classes[i], "".join(f"<td>{cell}</td>" for cell in row))
        for i, row in enumerate(rows)
    )
    return f"<div class='table-wrap'><table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>"


def bars(rows: list[dict], key: str, label_func, color: str, limit: int = 8) -> str:
    data = sorted(rows, key=lambda row: row[key] or 0, reverse=True)[:limit]
    max_value = max([row[key] or 0 for row in data] + [1])
    return "".join(
        f"<div class='bar-row'><span>{esc(row['name'])}</span><div><i style='width:{(row[key] or 0) / max_value * 100:.1f}%;background:{color}'></i></div><b>{label_func(row[key])}</b></div>"
        for row in data
    )


def google_campaign_table() -> str:
    rows = []
    classes = []
    for name, kind, budget, imps, clicks, ctr, cpc, spend, share, rank_loss, budget_loss, conv in GOOGLE_CAMPAIGNS:
        cpa = ratio(spend, conv)
        rows.append([
            f"<strong>{esc(name)}</strong>",
            esc(kind),
            money(budget),
            integer(imps),
            integer(clicks),
            percent(ctr),
            money(cpc),
            money(spend),
            esc(share),
            esc(rank_loss),
            esc(budget_loss),
            decimal(conv),
            money(cpa),
        ])
        classes.append("good" if conv and cpa and cpa <= 15 else ("bad" if spend > 100 and (not conv or cpa > 70) else ""))
    return table(["Campanha", "Tipo", "Orç./dia", "Impr.", "Cliques", "CTR", "CPC", "Gasto", "Parc. impr.", "Perda ranking", "Perda orçamento", "Conv.", "CPA"], rows, classes)


def meta_table(rows: list[dict], limit: int = 20, quality: bool = False) -> str:
    out = []
    classes = []
    for row in rows[:limit]:
        cells = [
            f"<strong>{esc(row['name'])}</strong><small>{esc(row['indicator'])}</small>",
            esc(row["status"]),
            money(row["spend"]),
            integer(row["results"]) if row["results"] else "-",
            money(row["cpa"]),
            integer(row["impressions"]),
            integer(row["reach"]),
            decimal(row["frequency"]),
        ]
        if quality:
            cells += [esc(row["adset"]), esc(row["quality"]), esc(row["engagement"]), esc(row["conversion"])]
        out.append(cells)
        classes.append("good" if row["results"] and row["cpa"] and row["cpa"] <= 8 else ("bad" if row["spend"] > 30 and not row["results"] else ""))
    headers = ["Nome", "Status", "Gasto", "Leads", "CPL", "Impr.", "Alcance", "Freq."]
    if quality:
        headers += ["Conjunto", "Qualidade", "Engajamento", "Conversão"]
    return table(headers, out, classes)


CSS = """
:root{--bg:#f4efe7;--paper:#fffaf2;--ink:#17120d;--muted:#746858;--line:#e2d4bd;--gold:#b58a32;--gold2:#f4d98d;--green:#0e8f62;--red:#b42318;--blue:#1d4ed8}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.55}header{min-height:430px;padding:58px 52px;background:radial-gradient(circle at 72% 18%,rgba(244,217,141,.42),transparent 28%),linear-gradient(135deg,#100d0a,#2e2116 54%,#78522b);color:#fff;position:relative;overflow:hidden}header:after{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:54px 54px;opacity:.55}header>*{position:relative;z-index:1}.tag{display:inline-block;background:var(--gold2);color:#17120d;border-radius:999px;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;margin-bottom:22px}h1{font-size:clamp(42px,6.5vw,82px);line-height:.92;letter-spacing:-.06em;margin:0 0 20px;max-width:1050px}h1 span{color:var(--gold2)}.lead{max-width:980px;color:rgba(255,255,255,.78);font-size:17px;margin:0 0 28px}main{max-width:1320px;margin:auto;padding:34px 24px}section{margin:0 0 40px}.section-head{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:14px;margin-bottom:18px}.num{width:34px;height:34px;border-radius:11px;background:#17120d;color:white;display:grid;place-items:center;font-weight:950;flex:0 0 auto}h2{font-size:24px;font-weight:950;letter-spacing:-.035em;margin:0;color:var(--ink)}.sub{font-size:12px;color:var(--muted);max-width:940px}.grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.kpi,.card{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 1px 7px rgba(0,0,0,.04);min-width:0}header .kpi{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);box-shadow:none}.kpi{border-top:4px solid var(--gold)}.kpi.good{border-top-color:var(--green)}.kpi.bad{border-top-color:var(--red)}.kpi.blue{border-top-color:var(--blue)}.kpi span{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:950;margin-bottom:6px}header .kpi span{color:rgba(255,255,255,.55)}.kpi strong{display:block;font-size:28px;letter-spacing:-.045em;color:var(--ink)}header .kpi strong{color:var(--gold2)}.kpi small{color:var(--muted)}header .kpi small{color:rgba(255,255,255,.66)}.card h3{margin:0 0 12px}.table-wrap{overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:18px;max-width:100%}table{width:100%;border-collapse:collapse;min-width:1120px}th{background:#17120d;color:rgba(255,255,255,.78);font-size:10px;letter-spacing:.07em;text-transform:uppercase;text-align:left;padding:10px}td{padding:10px;border-bottom:1px solid #eadcc8;vertical-align:top;color:#42372e}td small{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em;margin-top:3px}tr.good td{background:#ecfdf5}tr.bad td{background:#fff0f0}.bar-row{display:grid;grid-template-columns:minmax(190px,330px) 1fr 92px;gap:12px;align-items:center;margin:10px 0}.bar-row span{font-weight:800;font-size:12px;color:var(--ink)}.bar-row div{height:12px;background:#ede0cf;border-radius:999px;overflow:hidden}.bar-row i{display:block;height:100%;border-radius:999px}.bar-row b{text-align:right;color:var(--ink);font-size:12px}.callout{background:#17120d;color:rgba(255,255,255,.78);border-radius:24px;padding:22px;border:1px solid rgba(255,255,255,.1)}.callout strong{color:var(--gold2)}.nav{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 0}.nav a{display:inline-flex;text-decoration:none;background:rgba(255,255,255,.12);color:white;border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:9px 13px;font-weight:800;font-size:12px}footer{background:#17120d;color:rgba(255,255,255,.58);text-align:center;padding:18px;font-size:11px}@media(max-width:1050px){.grid-4,.grid-3,.grid-2{grid-template-columns:1fr 1fr}}@media(max-width:700px){header{padding:42px 20px}main{padding:22px 12px}.grid-4,.grid-3,.grid-2{grid-template-columns:1fr}.bar-row{grid-template-columns:1fr}table{min-width:900px}}
"""


def render_index() -> str:
    meta = meta_data()
    combined_spend = GOOGLE_TOTAL["cost"] + meta["spend"]
    combined_with_tax = GOOGLE_TOTAL["cost"] + meta["spend_with_tax"]
    combined_actions = GOOGLE_TOTAL["conversions"] + meta["leads"]
    pmax_conv = sum(row[11] for row in GOOGLE_CAMPAIGNS if row[1] == "PMax")
    search_conv = GOOGLE_TOTAL["conversions"] - pmax_conv

    return f"""<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dr. Guilherme Braga - Relatório 13/08/2026</title><style>{CSS}</style></head>
<body>
<header>
  <div class="tag">Luminus Reports / Google + Meta</div>
  <h1>Dr. Guilherme Braga <span>01 a 13 de agosto</span></h1>
  <p class="lead">Relatório parcial do mês com Google Ads completo e Meta Ads separado. Google mostra o grosso da demanda por PMAX e Search; Meta mostra captação por pixel lead, sem misturar métrica de uma plataforma com a outra.</p>
  <div class="grid-4">
    {kpi("Investimento lido", money(combined_spend), f"com imposto Meta: {money(combined_with_tax)}")}
    {kpi("Ações rastreadas", decimal(combined_actions), f"{decimal(GOOGLE_TOTAL['conversions'])} Google + {integer(meta['leads'])} Meta", "good")}
    {kpi("Google Ads", money(GOOGLE_TOTAL["cost"]), f"~{integer(GOOGLE_TOTAL['conversions'])} conv. | CPC {money(GOOGLE_TOTAL['cpc'])}", "blue")}
    {kpi("Meta Ads", money(meta["spend"]), f"CPL {money(meta['cpl'])}", "good")}
  </div>
  <div class="nav"><a href="./palavras-chave.html">Ver palavras-chave e termos</a></div>
</header>
<main>
  <section>
    <div class="section-head"><div class="num">1</div><div><h2>Resumo geral</h2><div class="sub">O investimento de Google informado soma Pesquisa + Performance Max. O Meta foi lido direto dos XLSX enviados para o mesmo período.</div></div></div>
    <div class="grid-4">
      {kpi("Google Pesquisa", money(GOOGLE_TOTAL["search_cost"]), f"{decimal(search_conv)} conversões")}
      {kpi("Google PMAX", money(GOOGLE_TOTAL["pmax_cost"]), f"{decimal(pmax_conv)} conversões", "good")}
      {kpi("Impressões Google", integer(GOOGLE_TOTAL["impressions"]), "conta Google Ads")}
      {kpi("Orçamento Google/dia", money(GOOGLE_TOTAL["daily_budget"]), "11 campanhas limitadas")}
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">2</div><div><h2>Google Ads: campanhas e posicionamento</h2><div class="sub">Inclui gasto, CPC, CTR, parcela de impressões e perdas por ranking/orçamento. Essa parte explica onde existe espaço de escala e onde o gargalo é qualidade/ranking.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>PMAX tem espaço</h3><p>As PMAX consomem <strong>{money(GOOGLE_TOTAL['pmax_cost'])}</strong> e geram a maior parte das conversões, mas seguem com parcela de impressões abaixo de 10% e alta perda por ranking. Existe espaço, mas precisa validar qualidade no funil.</p></div>
      <div class="card"><h3>Search mostra intenção</h3><p>Pesquisa soma <strong>{money(GOOGLE_TOTAL['search_cost'])}</strong>. Campanhas de procedimento, preenchimento e valor são mais caras, mas carregam intenção mais direta do que tráfego amplo.</p></div>
      <div class="card"><h3>Gargalos distintos</h3><p>Preenchimento Técnica sofre mais por ranking; Técnica Forms e Prótese Procedimento sofrem também por orçamento. Disfunção Erétil Forms segue sem conversão no recorte.</p></div>
    </div>
    <div style="margin-top:16px">{google_campaign_table()}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">3</div><div><h2>Meta Ads separado</h2><div class="sub">Planilhas Meta 01/08 a 13/08. Neste arquivo não vieram cliques nem LP views, então a leitura fica em investimento, leads, CPL, alcance, impressões e frequência.</div></div></div>
    <div class="grid-4">
      {kpi("Investimento Meta", money(meta["spend"]), f"com imposto: {money(meta['spend_with_tax'])}")}
      {kpi("Leads Meta", integer(meta["leads"]), f"CPL sem imposto {money(meta['cpl'])}", "good")}
      {kpi("CPL com imposto", money(meta["cpl_with_tax"]), "12,15% Brasil")}
      {kpi("Alcance / frequência", integer(meta["reach"]), f"freq. {decimal(meta['frequency'])}", "blue")}
    </div>
    <div class="grid-2" style="margin-top:16px">
      <div class="card"><h3>Leads por campanha</h3>{bars(meta["campaigns"], "results", integer, "#0e8f62")}</div>
      <div class="card"><h3>Gasto por campanha</h3>{bars(meta["campaigns"], "spend", money, "#b58a32")}</div>
    </div>
    <div style="margin-top:16px">{meta_table(meta["campaigns"], 10)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">4</div><div><h2>Meta: públicos e criativos</h2><div class="sub">Separação por conjunto e anúncio. Os testes/not_delivering aparecem porque gastaram no período, mas a leitura operacional atual deve priorizar o que segue ativo.</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Conjuntos</h3>{bars(meta["adsets"], "results", integer, "#1d4ed8")}</div>
      <div class="card"><h3>Criativos com lead</h3>{bars([row for row in meta["ads"] if row["results"]], "results", integer, "#0e8f62", 10)}</div>
    </div>
    <div style="margin-top:16px">{meta_table(meta["adsets"], 10)}</div>
    <div style="margin-top:16px">{meta_table(meta["ads"], 25, quality=True)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">5</div><div><h2>Diagnóstico operacional</h2><div class="sub">Leitura prática embaixo do relatório, sem tomar o topo.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>Por que está caro</h3><p>No Google, parte do gasto está em Search competitivo e termos que podem travar por qualidade, política ou ranking. Marca tem posição forte, mas CPC alto no recorte. Disfunção Erétil Forms consumiu pouco e não converteu.</p></div>
      <div class="card"><h3>O que melhorar</h3><p>Melhorar ranking em Preenchimento Técnica, revisar termos amplos e preservar termos de fundo de funil como valor, custo, preenchimento, Urofill RJ e prótese peniana.</p></div>
      <div class="card"><h3>Como escalar</h3><p>Escala faz mais sentido onde existe volume e eficiência: PMAX Geral, campanhas com perda por orçamento e Search com intenção clara. O aumento precisa vir junto da checagem da qualidade no WhatsApp/formulário.</p></div>
    </div>
  </section>
</main>
<footer>Relatório gerado pela Luminus em 13/08/2026 - Fontes: Google Ads consolidado + exports Meta Ads 01/08 a 13/08/2026.</footer>
</body></html>"""


def render_keywords() -> str:
    status_rows = [[esc(name), integer(count), esc(note)] for name, count, note in KEYWORD_STATUS]
    top_rows = [[f"<strong>{esc(term)}</strong>", esc(volume), esc(note)] for term, volume, note in TOP_TERMS]
    blocked = ", ".join(esc(term) for term in BLOCKED_TERMS)
    return f"""<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dr. Guilherme Braga - Palavras-chave 13/08</title><style>{CSS}</style></head>
<body>
<header>
  <div class="tag">Luminus Reports / Google Search</div>
  <h1>Palavras-chave <span>e elegibilidade</span></h1>
  <p class="lead">Aprofundamento do Google Search no período 01 a 13 de agosto. Aqui ficam status, termos com volume e alertas de elegibilidade.</p>
  <div class="grid-4">
    {kpi("Termos únicos", "148", "em 9 campanhas")}
    {kpi("Elegíveis", "106", "rodando")}
    {kpi("Não-elegíveis", "22", "travados", "bad")}
    {kpi("Limitados", "2", "índice de qualidade baixo")}
  </div>
  <div class="nav"><a href="./index.html">Voltar ao relatório principal</a></div>
</header>
<main>
  <section>
    <div class="section-head"><div class="num">1</div><div><h2>Status das palavras-chave</h2><div class="sub">Distribuição informada no relatório de Google Ads.</div></div></div>
    {table(["Status", "Qtd.", "Leitura"], status_rows)}
  </section>
  <section>
    <div class="section-head"><div class="num">2</div><div><h2>Top termos por volume</h2><div class="sub">Termos que concentram impressões e devem orientar prioridade de revisão.</div></div></div>
    {table(["Termo", "Volume", "Leitura"], top_rows)}
  </section>
  <section>
    <div class="section-head"><div class="num">3</div><div><h2>Não-elegíveis e alertas</h2><div class="sub">Lista resumida dos termos únicos travados ou sem exibição.</div></div></div>
    <div class="callout"><strong>Não-elegíveis informados:</strong> {blocked}.</div>
    <div class="grid-3" style="margin-top:16px">
      <div class="card"><h3>Limitados</h3><p>protese peniana maleavel em Broad e Phrase. O motivo informado é índice de qualidade baixo.</p></div>
      <div class="card"><h3>Ranking</h3><p>Preenchimento Técnica tem perda por ranking de 52,05%, sinal de que qualidade, lance ou anúncio precisam evoluir antes de escalar.</p></div>
      <div class="card"><h3>Orçamento</h3><p>Preenchimento Técnica Forms perde 45,34% por orçamento; Prótese Procedimento perde 23,27%. Aqui existe gargalo financeiro real.</p></div>
    </div>
  </section>
</main>
<footer>Relatório auxiliar gerado pela Luminus em 13/08/2026.</footer>
</body></html>"""


def write_outputs() -> None:
    for directory in (PRIVATE_REPORT, PUBLIC_REPORT):
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "index.html").write_text(render_index(), encoding="utf-8")
        (directory / "palavras-chave.html").write_text(render_keywords(), encoding="utf-8")

    for src in FONTES.glob("*"):
        private_source = PRIVATE_DIR / "fontes" / src.name
        private_source.parent.mkdir(parents=True, exist_ok=True)
        if src.resolve() != private_source.resolve():
            shutil.copy2(src, private_source)

    manifest = {
        "slug": SLUG,
        "client": CLIENT_NAME,
        "title": "Relatório Dr. Guilherme Braga - Google + Meta - 13/08/2026",
        "period": PERIOD,
        "reportDate": REPORT_DATE,
        "primaryReport": "relatorio/index.html",
        "secondaryReports": [{"label": "Palavras-chave", "path": "relatorio/palavras-chave.html"}],
        "publication": {
            "status": "local",
            "domain": f"https://grupoluminus.com.br/r/{SLUG}",
            "suggestedDomain": f"https://grupoluminus.com.br/r/{SLUG}",
        },
        "notes": "Relatório parcial de agosto com Google Ads a partir do texto consolidado enviado e Meta Ads por planilhas de campanhas, conjuntos e anúncios.",
        "tax": {
            "provider": "Meta Ads Brasil",
            "rate": META_TAX,
            "label": "PIS/COFINS 9,25% + ISS 2,9%",
            "calculation": "spend_with_tax = spend_without_tax * 1.1215",
        },
    }
    for directory in (PRIVATE_DIR, PUBLIC_DIR):
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    write_outputs()
    print(PUBLIC_REPORT / "index.html")
    print(PUBLIC_REPORT / "palavras-chave.html")
