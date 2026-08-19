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
REPORT_DATE = "2026-08-11"
PERIOD = "01/08/2026 a 10/08/2026"
SLUG = f"{CLIENT}-{REPORT_DATE}"
META_TAX = 0.1215

PRIVATE_DIR = ROOT / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
FONTES = PUBLIC_DIR / "fontes"
PRIVATE_REPORT = PRIVATE_DIR / "relatorio"
PUBLIC_REPORT = PUBLIC_DIR / "relatorio"


GOOGLE_TOTAL = {
    "impressions": 48912,
    "clicks": 5254,
    "conversions": 643.49,
    "cost": 2787.83,
    "cpc": 0.51,
    "cpa": 4.33,
    "daily_budget": 393.94,
}

GOOGLE_CAMPAIGNS = [
    ["Performance Max - Geral", "PMax", 120.00, 755.76, 3884, 569.21, 1.33],
    ["Performance Max - Geral - Forms", "PMax", 55.00, 366.02, 775, 30.29, 12.08],
    ["Preenchimento - Estetico", "Search", 27.24, 236.54, 109, 14.00, 16.90],
    ["Protese - Procedimento", "Search", 27.81, 263.52, 103, 9.67, 27.25],
    ["Preenchimento - Tecnica - Forms", "Search", 23.71, 210.97, 60, 6.50, 32.46],
    ["Protese - Disfuncao Eretil", "Search", 20.00, 95.92, 26, 4.00, 23.98],
    ["Preenchimento - Estetico - Forms", "Search", 25.42, 221.31, 86, 4.50, 49.18],
    ["Protese - Procedimento - Forms", "Search", 26.20, 235.20, 94, 3.33, 70.60],
    ["Preenchimento - Tecnica", "Search", 25.76, 238.30, 88, 1.00, 238.30],
    ["Marca", "Search", 22.80, 127.63, 18, 1.00, 127.63],
    ["Protese - Disfuncao Eretil - Forms", "Search", 20.00, 36.68, 11, 0.00, None],
]

GOOGLE_KEYWORDS = [
    ["preenchimento peniano acido hialuronico", "Ampla", 48, 146.88, 0.00, None, "Maior gasto sem conversao direta."],
    ["preenchimento peniano", "Ampla / Estetico Forms", 44, 101.17, 1.50, 67.45, "Converte, mas caro."],
    ['"protese peniana valor"', "Frase / Forms", 37, 84.18, 0.33, 252.55, "Intencao boa, mas recorte caro em Forms."],
    ["custo harmonizacao peniana", "Ampla", 29, 64.96, 3.00, 21.65, "Boa intencao de fundo."],
    ["preenchimento peniano", "Ampla / Estetico", 28, 60.99, 3.00, 20.33, "Melhor sinal de preenchimento."],
    ["preenchimento peniano acido hialuronico", "Ampla / Forms", 26, 58.38, 1.50, 38.92, "Varia conforme pagina/form."],
    ["urofill rio de janeiro", "Ampla / Forms", 25, 116.71, 5.00, 23.34, "Termo forte por localidade."],
    ["urofill peniano", "Ampla", 16, 13.80, 0.00, None, "Baixo custo, sem conversao no recorte."],
    ['"protese peniana valor"', "Frase / Procedimento", 15, 26.57, 1.67, 15.94, "Melhor sinal de protese."],
    ['"protese peniana disfuncao eretil"', "Frase", 14, 53.16, 2.00, 26.58, "Converte, mas precisa filtro."],
    ['"preenchimento peniano preco"', "Frase", 13, 30.29, 1.00, 30.29, "Intencao comercial clara."],
    ["cirurgia protese peniana", "Ampla", 11, 17.65, 1.00, 17.65, "Boa eficiencia."],
]

SEARCH_TERMS = [
    ["protese peniana tipos", "Protese - Procedimento - Forms", 8, 11.87, 0.00, "frio / informacional"],
    ["aumentar a potencia sexual", "Protese - Procedimento", 8, 7.58, 0.00, "negativar ou isolar"],
    ["aumentar a potencia sexual", "Preenchimento - Tecnica", 7, 4.43, 0.00, "negativar ou isolar"],
    ["aumentar a potencia sexual", "Protese - Procedimento", 6, 5.98, 1.00, "baixo volume, cuidado"],
    ["aumentar a potencia sexual", "Preenchimento - Estetico", 6, 2.97, 0.00, "negativar ou isolar"],
    ["tratamento para impotencia sexual", "Protese - Procedimento", 5, 5.00, 0.00, "muito amplo"],
    ["protese peniana maleavel valor", "Protese - Procedimento - Forms", 4, 8.79, 0.00, "monitorar"],
    ["quanto custa uma protese peniana", "Protese - Procedimento", 4, 4.90, 1.67, "defender"],
    ["harmonizacao peniana", "Preenchimento - Estetico - Forms", 4, 10.23, 0.00, "monitorar pagina"],
    ["dr guilherme braga", "Marca", 4, 3.61, 0.00, "marca / defesa"],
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
    return pd.read_excel(find_source("*Anúncios*.xlsx"))


def col(row, name: str):
    return row.get(name)


def meta_rows(df: pd.DataFrame, name_col: str, status_col: str) -> list[dict]:
    rows = []
    for _, row in df.iterrows():
        spend = val(col(row, "Valor gasto (BRL)"))
        results = val(col(row, "Resultados"))
        clicks = val(col(row, "Cliques no link"))
        all_clicks = val(col(row, "Cliques (todos)"))
        imps = val(col(row, "Impressões"))
        reach = val(col(row, "Alcance"))
        lp = val(col(row, "Visualizações da página de destino"))
        rows.append(
            {
                "name": text(col(row, name_col)),
                "status": text(col(row, status_col)),
                "indicator": text(col(row, "Indicador de resultados")),
                "results": results,
                "spend": spend,
                "impressions": imps,
                "reach": reach,
                "clicks": clicks,
                "all_clicks": all_clicks,
                "lp": lp,
                "ctr": val(col(row, "CTR (taxa de cliques no link)")),
                "all_ctr": val(col(row, "CTR (todos)")),
                "cpc": val(col(row, "CPC (custo por clique no link) (BRL)")),
                "cpa": ratio(spend, results),
                "lp_rate": ratio(lp * 100, clicks),
                "quality": text(col(row, "Classificação de qualidade")),
                "engagement": text(col(row, "Classificação da taxa de engajamento")),
                "conversion": text(col(row, "Classificação da taxa de conversão")),
            }
        )
    return rows


def meta_data() -> dict:
    campaigns = meta_rows(read_meta("campaigns"), "Nome da campanha", "Veiculação da campanha")
    adsets = meta_rows(read_meta("adsets"), "Nome do conjunto de anúncios", "Veiculação do conjunto de anúncios")
    ads = meta_rows(read_meta("ads"), "Nome do anúncio", "Veiculação de anúncio")

    active_campaigns = [row for row in campaigns if row["status"].lower() == "active"]
    inactive_campaigns = [row for row in campaigns if row["status"].lower() != "active"]
    spend = sum(row["spend"] for row in campaigns)
    leads = sum(row["results"] for row in campaigns)
    clicks = sum(row["clicks"] for row in campaigns)
    lp = sum(row["lp"] for row in campaigns)
    imps = sum(row["impressions"] for row in campaigns)

    return {
        "campaigns": sorted(campaigns, key=lambda row: (row["results"], row["spend"]), reverse=True),
        "active_campaigns": sorted(active_campaigns, key=lambda row: (row["results"], row["spend"]), reverse=True),
        "inactive_campaigns": sorted(inactive_campaigns, key=lambda row: (row["results"], row["spend"]), reverse=True),
        "adsets": sorted(adsets, key=lambda row: (row["results"], row["spend"]), reverse=True),
        "ads": sorted(ads, key=lambda row: (row["results"], row["spend"]), reverse=True),
        "spend": spend,
        "spend_with_tax": spend * (1 + META_TAX),
        "leads": leads,
        "clicks": clicks,
        "lp": lp,
        "impressions": imps,
        "cpl": ratio(spend, leads),
        "cpl_with_tax": ratio(spend * (1 + META_TAX), leads),
        "lp_rate": ratio(lp * 100, clicks),
        "ctr": ratio(clicks * 100, imps),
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
            integer(row["clicks"]),
            percent(row["ctr"]),
            integer(row["lp"]),
            percent(row["lp_rate"]),
        ]
        if quality:
            cells += [esc(row["quality"]), esc(row["engagement"]), esc(row["conversion"])]
        out.append(cells)
        classes.append("good" if row["results"] and row["cpa"] and row["cpa"] <= 8 else ("bad" if row["spend"] > 30 and not row["results"] else ""))
    headers = ["Nome", "Status", "Gasto", "Leads", "CPL", "Cliques", "CTR", "LP views", "LP/clique"]
    if quality:
        headers += ["Qualidade", "Engajamento", "Conversão"]
    return table(headers, out, classes)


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
    for name, kind, budget, cost, clicks, conv, cpa in GOOGLE_CAMPAIGNS:
        rows.append([
            f"<strong>{esc(name)}</strong>",
            esc(kind),
            money(budget),
            money(cost),
            integer(clicks),
            decimal(conv),
            money(cpa),
        ])
        classes.append("good" if cpa is not None and cpa <= 15 else ("bad" if cost > 100 and (not conv or cpa > 70) else ""))
    return table(["Campanha", "Tipo", "Orç./dia", "Custo", "Cliques", "Conversões", "CPA"], rows, classes)


def keyword_table(rows_data: list[list], include_note: bool = True) -> str:
    rows = []
    classes = []
    for term, kind, clicks, cost, conv, cpa, note in rows_data:
        cells = [
            f"<strong>{esc(term)}</strong><small>{esc(kind)}</small>",
            integer(clicks),
            money(cost),
            decimal(conv),
            money(cpa),
        ]
        if include_note:
            cells.append(esc(note))
        rows.append(cells)
        classes.append("good" if cpa is not None and cpa <= 25 and conv else ("bad" if cost > 40 and not conv else ""))
    headers = ["Termo / palavra", "Cliques", "Gasto", "Conv.", "CPA"]
    if include_note:
        headers.append("Leitura")
    return table(headers, rows, classes)


CSS = """
:root{--bg:#f4efe7;--paper:#fffaf2;--ink:#17120d;--muted:#746858;--line:#e2d4bd;--gold:#b58a32;--gold2:#f4d98d;--green:#0e8f62;--red:#b42318;--blue:#1d4ed8}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.55}header{min-height:430px;padding:58px 52px;background:radial-gradient(circle at 72% 18%,rgba(244,217,141,.42),transparent 28%),linear-gradient(135deg,#100d0a,#2e2116 54%,#78522b);color:#fff;position:relative;overflow:hidden}header:after{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:54px 54px;opacity:.55}header>*{position:relative;z-index:1}.tag{display:inline-block;background:var(--gold2);color:#17120d;border-radius:999px;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;margin-bottom:22px}h1{font-size:clamp(42px,6.5vw,82px);line-height:.92;letter-spacing:-.06em;margin:0 0 20px;max-width:1050px}h1 span{color:var(--gold2)}.lead{max-width:980px;color:rgba(255,255,255,.78);font-size:17px;margin:0 0 28px}main{max-width:1320px;margin:auto;padding:34px 24px}section{margin:0 0 40px}.section-head{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:14px;margin-bottom:18px}.num{width:34px;height:34px;border-radius:11px;background:#17120d;color:white;display:grid;place-items:center;font-weight:950;flex:0 0 auto}h2{font-size:24px;font-weight:950;letter-spacing:-.035em;margin:0;color:var(--ink)}.sub{font-size:12px;color:var(--muted);max-width:940px}.grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.kpi,.card{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 1px 7px rgba(0,0,0,.04);min-width:0}header .kpi{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);box-shadow:none}.kpi{border-top:4px solid var(--gold)}.kpi.good{border-top-color:var(--green)}.kpi.bad{border-top-color:var(--red)}.kpi.blue{border-top-color:var(--blue)}.kpi span{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:950;margin-bottom:6px}header .kpi span{color:rgba(255,255,255,.55)}.kpi strong{display:block;font-size:28px;letter-spacing:-.045em;color:var(--ink)}header .kpi strong{color:var(--gold2)}.kpi small{color:var(--muted)}header .kpi small{color:rgba(255,255,255,.66)}.card h3{margin:0 0 12px}.table-wrap{overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:18px;max-width:100%}table{width:100%;border-collapse:collapse;min-width:940px}th{background:#17120d;color:rgba(255,255,255,.78);font-size:10px;letter-spacing:.07em;text-transform:uppercase;text-align:left;padding:10px}td{padding:10px;border-bottom:1px solid #eadcc8;vertical-align:top;color:#42372e}td small{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em;margin-top:3px}tr.good td{background:#ecfdf5}tr.bad td{background:#fff0f0}.bar-row{display:grid;grid-template-columns:minmax(190px,330px) 1fr 92px;gap:12px;align-items:center;margin:10px 0}.bar-row span{font-weight:800;font-size:12px;color:var(--ink)}.bar-row div{height:12px;background:#ede0cf;border-radius:999px;overflow:hidden}.bar-row i{display:block;height:100%;border-radius:999px}.bar-row b{text-align:right;color:var(--ink);font-size:12px}.callout{background:#17120d;color:rgba(255,255,255,.78);border-radius:24px;padding:22px;border:1px solid rgba(255,255,255,.1)}.callout strong{color:var(--gold2)}.nav{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 0}.nav a{display:inline-flex;text-decoration:none;background:rgba(255,255,255,.12);color:white;border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:9px 13px;font-weight:800;font-size:12px}footer{background:#17120d;color:rgba(255,255,255,.58);text-align:center;padding:18px;font-size:11px}@media(max-width:1050px){.grid-4,.grid-3,.grid-2{grid-template-columns:1fr 1fr}}@media(max-width:700px){header{padding:42px 20px}main{padding:22px 12px}.grid-4,.grid-3,.grid-2{grid-template-columns:1fr}.bar-row{grid-template-columns:1fr}table{min-width:760px}}
"""


def render_index() -> str:
    meta = meta_data()
    google_pmax_cost = sum(row[3] for row in GOOGLE_CAMPAIGNS if row[1] == "PMax")
    google_pmax_conv = sum(row[5] for row in GOOGLE_CAMPAIGNS if row[1] == "PMax")
    google_search_cost = GOOGLE_TOTAL["cost"] - google_pmax_cost
    google_search_conv = GOOGLE_TOTAL["conversions"] - google_pmax_conv
    combined_spend = GOOGLE_TOTAL["cost"] + meta["spend"]
    combined_with_tax = GOOGLE_TOTAL["cost"] + meta["spend_with_tax"]
    combined_actions = GOOGLE_TOTAL["conversions"] + meta["leads"]

    return f"""<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dr. Guilherme Braga - Relatório 11/08/2026</title><style>{CSS}</style></head>
<body>
<header>
  <div class="tag">Luminus Reports / Google + Meta</div>
  <h1>Dr. Guilherme Braga <span>01 a 10 de agosto</span></h1>
  <p class="lead">Relatório parcial do mês corrente. Google Ads e Meta Ads ficam separados para não confundir conversão da conta, lead de pixel e qualidade comercial real. A leitura considera as fontes enviadas em 11/08/2026.</p>
  <div class="grid-4">
    {kpi("Investimento lido", money(combined_spend), f"com imposto Meta: {money(combined_with_tax)}")}
    {kpi("Ações rastreadas", decimal(combined_actions), f"{decimal(GOOGLE_TOTAL['conversions'])} Google + {integer(meta['leads'])} Meta", "good")}
    {kpi("Google Ads", money(GOOGLE_TOTAL["cost"]), f"CPA médio {money(GOOGLE_TOTAL['cpa'])}", "blue")}
    {kpi("Meta Ads", money(meta["spend"]), f"CPL {money(meta['cpl'])}", "good")}
  </div>
  <div class="nav"><a href="./palavras-chave.html">Ver palavras-chave e termos</a></div>
</header>
<main>
  <section>
    <div class="section-head"><div class="num">1</div><div><h2>Visão geral da conta</h2><div class="sub">Fotografia de agosto até 10/08. As campanhas do Google estão limitadas pelo orçamento, exceto Marca; isso indica espaço de entrega, mas o aumento precisa respeitar qualidade real dos contatos.</div></div></div>
    <div class="grid-4">
      {kpi("Impressões Google", integer(GOOGLE_TOTAL["impressions"]), f"{integer(GOOGLE_TOTAL['clicks'])} cliques")}
      {kpi("Conversões Google", decimal(GOOGLE_TOTAL["conversions"]), f"CPC médio {money(GOOGLE_TOTAL['cpc'])}", "good")}
      {kpi("Orçamento Google/dia", money(GOOGLE_TOTAL["daily_budget"]), "campanhas limitadas por orçamento", "blue")}
      {kpi("Meta com imposto", money(meta["spend_with_tax"]), "12,15% Brasil")}
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">2</div><div><h2>Google Ads separado</h2><div class="sub">O Google está carregado por PMAX. Search continua importante porque concentra intenção de busca, mas ficou mais caro nas campanhas de técnica, forms e marca.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>PMAX carrega volume</h3><p>As duas PMAX somaram <strong>{decimal(google_pmax_conv)}</strong> conversões com <strong>{money(google_pmax_cost)}</strong>. A Performance Max Geral é o principal motor numérico do mês, com CPA aproximado de {money(1.33)}.</p></div>
      <div class="card"><h3>Search é mais caro</h3><p>Search somou <strong>{decimal(google_search_conv)}</strong> conversões com <strong>{money(google_search_cost)}</strong>. O papel dela é capturar intenção explícita, não necessariamente competir em CPA bruto com PMAX.</p></div>
      <div class="card"><h3>Onde investigar</h3><p>Preenchimento - Técnica, Marca e Prótese - Procedimento Forms ficaram caros no recorte. O ajuste deve passar por termos de pesquisa, correspondência ampla e leitura de página/formulário.</p></div>
    </div>
    <div style="margin-top:16px">{google_campaign_table()}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">3</div><div><h2>Meta Ads separado</h2><div class="sub">Dados das planilhas Meta 01/08 a 10/08. Existem campanhas ativas e testes inativos no arquivo; todas entram na leitura do gasto do período, mas a operação atual deve olhar principalmente SITE NOVO ativo.</div></div></div>
    <div class="grid-4">
      {kpi("Investimento Meta", money(meta["spend"]), f"com imposto: {money(meta['spend_with_tax'])}")}
      {kpi("Leads Meta", integer(meta["leads"]), f"CPL sem imposto {money(meta['cpl'])}", "good")}
      {kpi("CPL com imposto", money(meta["cpl_with_tax"]), "custo real estimado Meta")}
      {kpi("LP views", integer(meta["lp"]), f"{percent(meta['lp_rate'])} dos cliques", "blue")}
    </div>
    <div class="grid-2" style="margin-top:16px">
      <div class="card"><h3>Leads por campanha</h3>{bars(meta["campaigns"], "results", integer, "#0e8f62")}</div>
      <div class="card"><h3>Gasto por campanha</h3>{bars(meta["campaigns"], "spend", money, "#b58a32")}</div>
    </div>
    <div style="margin-top:16px">{meta_table(meta["campaigns"], 10)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">4</div><div><h2>Meta: públicos e criativos</h2><div class="sub">Detalhamento de conjunto e anúncio. O relatório mantém criativo por lead, sem transformar engajamento em lead.</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Conjuntos ativos</h3>{bars(meta["adsets"], "results", integer, "#1d4ed8")}</div>
      <div class="card"><h3>Criativos que trouxeram lead</h3>{bars([row for row in meta["ads"] if row["results"]], "results", integer, "#0e8f62", 8)}</div>
    </div>
    <div style="margin-top:16px">{meta_table(meta["adsets"], 10)}</div>
    <div style="margin-top:16px">{meta_table(meta["ads"], 20, quality=True)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">5</div><div><h2>Diagnóstico operacional</h2><div class="sub">Leitura prática para a próxima rodada. Ela fica aqui embaixo para não tomar o topo do relatório.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>Por que está caro</h3><p>No Google, termos de alta intenção têm CPC naturalmente maior e algumas campanhas de Search ficam pressionadas por correspondência ampla. No Meta, o custo é baixo em pixel, mas precisa ser validado pela qualidade real do lead.</p></div>
      <div class="card"><h3>O que defender</h3><p>PMAX Geral pelo volume, Search de custo/valor/procedimento por intenção, e criativos Meta que geraram lead com boa passagem para LP. O foco é não misturar clique barato com lead bom.</p></div>
      <div class="card"><h3>Próximos ajustes</h3><p>Revisar termos amplos de potência/impotência, separar orçamento entre PMAX e Search de intenção, acompanhar SITE NOVO ativo e validar a qualidade dos leads no atendimento.</p></div>
    </div>
  </section>
</main>
<footer>Relatório gerado pela Luminus em 11/08/2026 - Fontes: Google Ads consolidado + exports Meta Ads 01/08 a 10/08/2026.</footer>
</body></html>"""


def render_keywords() -> str:
    rows_terms = [[term, camp, clicks, cost, conv, ratio(cost, conv), note] for term, camp, clicks, cost, conv, note in SEARCH_TERMS]
    return f"""<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dr. Guilherme Braga - Palavras-chave</title><style>{CSS}</style></head>
<body>
<header>
  <div class="tag">Luminus Reports / Google Search</div>
  <h1>Palavras-chave <span>e termos reais</span></h1>
  <p class="lead">Aprofundamento do Google Ads para o Dr. Guilherme Braga. O objetivo é mostrar onde o dinheiro está entrando com intenção real e onde a busca ampla pode estar puxando tráfego frio.</p>
  <div class="grid-4">
    {kpi("Search custo", money(1666.06), "palavras-chave")}
    {kpi("Search conversões", decimal(44), f"CPA {money(37.86)}")}
    {kpi("Termos custo", money(729.81), "termos de pesquisa")}
    {kpi("Termos conversões", decimal(18.67), f"CPA {money(39.10)}")}
  </div>
  <div class="nav"><a href="./index.html">Voltar ao relatório principal</a></div>
</header>
<main>
  <section>
    <div class="section-head"><div class="num">1</div><div><h2>Palavras-chave com maior impacto</h2><div class="sub">Lista baseada no resumo enviado. Verde indica eficiência aceitável; vermelho indica gasto sem conversão ou CPA muito alto.</div></div></div>
    {keyword_table(GOOGLE_KEYWORDS)}
  </section>
  <section>
    <div class="section-head"><div class="num">2</div><div><h2>Termos de pesquisa e alertas</h2><div class="sub">O que as pessoas digitaram. Aqui aparece o vazamento de intenção em termos genéricos como potência sexual.</div></div></div>
    {keyword_table(rows_terms)}
  </section>
  <section>
    <div class="section-head"><div class="num">3</div><div><h2>Lista prática de ajuste</h2><div class="sub">Sugestões baseadas nos termos enviados, sem alterar conta.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>Negativar ou isolar</h3><p>aumentar a potência sexual, potência sexual, tratamento para impotência sexual. Esses termos tendem a ser amplos e informacionais.</p></div>
      <div class="card"><h3>Defender intenção</h3><p>quanto custa, valor, preço, prótese peniana, harmonização peniana, preenchimento peniano e Urofill RJ. São termos mais próximos de decisão.</p></div>
      <div class="card"><h3>Separar leitura</h3><p>PMAX deve ser medida por volume e qualidade posterior; Search por intenção e CPA; Meta por lead e passagem para atendimento.</p></div>
    </div>
  </section>
</main>
<footer>Relatório auxiliar gerado pela Luminus em 11/08/2026.</footer>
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
        "title": "Relatório Dr. Guilherme Braga - Google + Meta - 11/08/2026",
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
