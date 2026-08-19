from __future__ import annotations

import html
import json
import math
import re
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
CLIENT = "dr-guilherme-braga"
CLIENT_NAME = "Dr. Guilherme Braga"
REPORT_DATE = "2026-08-04"
PERIOD = "01/08/2026 a 04/08/2026"
PRIVATE_DIR = ROOT / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
FONTES = PRIVATE_DIR / "fontes"
PRIVATE_REPORT = PRIVATE_DIR / "relatorio"
PUBLIC_REPORT = PUBLIC_DIR / "relatorio"
SLUG = f"{CLIENT}-{REPORT_DATE}"
META_TAX = 0.1215


GOOGLE_TOTAL = {
    "impressions": 13988,
    "clicks": 1367,
    "interactions": 1406,
    "cost": 759.71,
    "cpc": 0.54,
    "conversions": 142.0,
    "interaction_rate": 10.05,
    "search_impression_share": 32.84,
    "daily_budget": 334.29,
    "real_daily_spend": 759.71 / 4,
}

GOOGLE_CAMPAIGNS = [
    ["Performance Max - Geral", "PMax", 9633, 893, 164.47, 121.96, 79.66],
    ["Performance Max - Geral - Forms 07/2026", "PMax", 2144, 296, 112.69, 8.04, 35.69],
    ["Protese - Procedimento", "Search", 393, 42, 84.09, 3.0, 27.81],
    ["Preenchimento - Estetico", "Search", 510, 40, 81.98, 6.0, 27.24],
    ["Preenchimento - Tecnica - Forms 07/2026", "Search", 212, 19, 76.45, 2.0, 23.71],
    ["Preenchimento - Tecnica", "Search", 469, 24, 70.95, 0.0, 25.76],
    ["Protese - Procedimento - Forms 07/2026", "Search", 142, 27, 79.20, 1.0, 26.20],
    ["Preenchimento - Estetico - Forms 07/2026", "Search", 472, 23, 53.63, 0.0, 25.42],
    ["Marca", "Search", 11, 1, 27.65, 0.0, 22.80],
    ["Protese - Disfuncao Eretil", "Search", 9, 2, 5.83, 0.0, 20.00],
    ["Protese - Disfuncao Eretil - Forms 07/2026", "Search", 3, 1, 3.03, 0.0, 20.00],
]

GOOGLE_KEYWORDS_SPEND = [
    ["preenchimento peniano acido hialuronico", "Ampla", 339, 12, 42.39, 0],
    ['"guilherme braga andrologista"', "Frase", 1, 1, 27.65, 0],
    ['"protese peniana valor"', "Frase", 45, 14, 24.16, 0],
    ["preenchimento peniano acido hialuronico", "Ampla / Forms", 85, 9, 23.86, 1],
    ['"protese peniana"', "Frase", 28, 5, 22.99, 1],
    ["urofill rio de janeiro", "Ampla", 43, 4, 22.39, 1],
    ['"urofill peniano"', "Frase", 4, 2, 18.46, 0],
    ["custo harmonizacao peniana", "Ampla", 94, 5, 16.82, 1],
    ["preenchimento peniano", "Ampla", 197, 11, 15.55, 0],
    ["preenchimento peniano", "Ampla / Forms", 105, 10, 15.34, 1],
]

GOOGLE_KEYWORDS_CONV = [
    ["preenchimento peniano acido hialuronico", 23.86, 1],
    ["protese peniana", 22.99, 1],
    ["urofill rio de janeiro", 22.39, 1],
    ["custo harmonizacao peniana", 16.82, 1],
    ["preenchimento peniano", 15.34, 1],
    ["protese peniana rj", 13.55, 1],
    ["preco protese peniana", 11.23, 1],
    ["harmonizacao peniana", 9.84, 1],
    ["protese peniana valor", 7.95, 1],
    ["preenchimento peniano preco", 4.72, 1],
]


def n(value, default: float = 0.0) -> float:
    if value is None or pd.isna(value) or value == "--":
        return default
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def money(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"R$ {value:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def integer(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:,.0f}".replace(",", ".")


def percent(value: float | int | None, digits: int = 2) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:.{digits}f}%".replace(".", ",")


def ratio(num: float, den: float) -> float | None:
    return (num / den) if den else None


def clean_text(value) -> str:
    text = "" if value is None or pd.isna(value) else str(value)
    text = text.replace("â€“", "-").replace("â€”", "-").replace("Ã§", "ç")
    return re.sub(r"\s+", " ", text).strip()


def esc(value) -> str:
    return html.escape(clean_text(value))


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


def meta_rows(df: pd.DataFrame, name_col: str, status_col: str) -> list[dict]:
    rows = []
    for _, row in df.iterrows():
        spend = n(row.get("Valor usado (BRL)"))
        results = n(row.get("Resultados"))
        clicks = n(row.get("Cliques no link"))
        imps = n(row.get("Impressões"))
        lp = n(row.get("Visualizações da página de destino"))
        rows.append(
            {
                "name": clean_text(row.get(name_col)),
                "status": clean_text(row.get(status_col)),
                "indicator": clean_text(row.get("Indicador de resultados")),
                "results": results,
                "spend": spend,
                "impressions": imps,
                "clicks": clicks,
                "lp": lp,
                "ctr": ratio(clicks * 100, imps),
                "cpc": ratio(spend, clicks),
                "cpa": ratio(spend, results),
                "quality": clean_text(row.get("Classificação de qualidade")),
                "engagement": clean_text(row.get("Classificação da taxa de engajamento")),
                "conversion": clean_text(row.get("Classificação da taxa de conversão")),
            }
        )
    return rows


def meta_data() -> dict:
    campaigns = meta_rows(read_meta("campaigns"), "Nome da campanha", "Veiculação da campanha")
    adsets = meta_rows(read_meta("adsets"), "Nome do conjunto de anúncios", "Veiculação do conjunto de anúncios")
    ads = meta_rows(read_meta("ads"), "Nome do anúncio", "Veiculação de anúncio")
    lead_campaigns = [row for row in campaigns if "fb_pixel_lead" in row["indicator"]]
    spend = sum(row["spend"] for row in campaigns)
    leads = sum(row["results"] for row in campaigns)
    clicks = sum(row["clicks"] for row in campaigns)
    lp = sum(row["lp"] for row in campaigns)
    imps = sum(row["impressions"] for row in campaigns)
    return {
        "campaigns": sorted(campaigns, key=lambda row: (row["results"], row["spend"]), reverse=True),
        "adsets": sorted(adsets, key=lambda row: (row["results"], row["spend"]), reverse=True),
        "ads": sorted(ads, key=lambda row: (row["results"], row["spend"]), reverse=True),
        "lead_campaigns": lead_campaigns,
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


def bars(rows: list[dict], key: str, color: str = "#b58a32", limit: int = 8) -> str:
    data = sorted(rows, key=lambda row: row[key] or 0, reverse=True)[:limit]
    max_value = max([row[key] or 0 for row in data] + [1])
    return "".join(
        f"<div class='bar-row'><span>{esc(row['name'])}</span><div><i style='width:{(row[key] or 0) / max_value * 100:.1f}%;background:{color}'></i></div><b>{integer(row[key]) if key in {'results','clicks','lp'} else money(row[key])}</b></div>"
        for row in data
    )


def row_class(row: dict) -> str:
    if row["results"] and row["cpa"] and row["cpa"] <= 8:
        return "good"
    if row["spend"] > 10 and not row["results"]:
        return "bad"
    return ""


def meta_table(rows: list[dict], limit: int = 20, quality: bool = False) -> str:
    table_rows = []
    classes = []
    for row in rows[:limit]:
        base = [
            f"<strong>{esc(row['name'])}</strong><small>{esc(row['indicator'])}</small>",
            esc(row["status"]),
            money(row["spend"]),
            integer(row["results"]) if row["results"] else "-",
            money(row["cpa"]),
            integer(row["clicks"]),
            percent(row["ctr"]),
            integer(row["lp"]),
            percent(row["lp_rate"] if "lp_rate" in row else ratio(row["lp"] * 100, row["clicks"])),
        ]
        if quality:
            base += [esc(row["quality"]), esc(row["engagement"]), esc(row["conversion"])]
        table_rows.append(base)
        classes.append(row_class(row))
    headers = ["Nome", "Status", "Gasto", "Leads", "CPL", "Cliques", "CTR", "LP views", "LP/clique"]
    if quality:
        headers += ["Qualidade", "Engajamento", "Conversão"]
    return table(headers, table_rows, classes)


def google_campaign_table() -> str:
    rows = []
    classes = []
    for name, kind, imps, clicks, cost, conv, budget in GOOGLE_CAMPAIGNS:
        cpa = ratio(cost, conv)
        rows.append(
            [
                f"<strong>{esc(name)}</strong>",
                esc(kind),
                integer(imps),
                integer(clicks),
                money(cost),
                integer(conv) if conv == int(conv) else f"{conv:.2f}".replace(".", ","),
                money(cpa),
                money(budget),
                percent(ratio(cost, budget * 4) * 100 if budget else None),
            ]
        )
        classes.append("good" if conv and cpa and cpa <= 15 else ("bad" if cost > 40 and not conv else ""))
    return table(["Campanha", "Tipo", "Impr.", "Cliques", "Custo", "Conv.", "CPA", "Orç./dia", "Uso do orç."], rows, classes)


def keyword_table() -> str:
    rows = [
        [
            f"<strong>{esc(keyword)}</strong><small>{esc(match)}</small>",
            integer(imps),
            integer(clicks),
            money(cost),
            integer(conv),
            money(ratio(cost, conv)),
        ]
        for keyword, match, imps, clicks, cost, conv in GOOGLE_KEYWORDS_SPEND
    ]
    classes = ["good" if row[-2] != "0" else ("bad" if "R$ 20" in row[-3] or "R$ 27" in row[-3] or "R$ 42" in row[-3] else "") for row in rows]
    return table(["Palavra-chave", "Impr.", "Cliques", "Gasto", "Conv.", "CPA"], rows, classes)


def render() -> str:
    meta = meta_data()
    google_pmax_cost = GOOGLE_CAMPAIGNS[0][4] + GOOGLE_CAMPAIGNS[1][4]
    google_pmax_conv = GOOGLE_CAMPAIGNS[0][5] + GOOGLE_CAMPAIGNS[1][5]
    google_search_cost = GOOGLE_TOTAL["cost"] - google_pmax_cost
    google_search_conv = GOOGLE_TOTAL["conversions"] - google_pmax_conv
    combined_spend = GOOGLE_TOTAL["cost"] + meta["spend"]
    combined_spend_real = GOOGLE_TOTAL["cost"] + meta["spend_with_tax"]
    combined_actions = GOOGLE_TOTAL["conversions"] + meta["leads"]

    css = """
:root{--bg:#f4efe7;--paper:#fffaf2;--ink:#17120d;--muted:#756a5d;--line:#e2d4bd;--gold:#b58a32;--gold2:#f4d98d;--green:#0e8f62;--red:#b42318;--blue:#1d4ed8;--dark:#17120d}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.55}header{min-height:430px;padding:58px 52px;background:radial-gradient(circle at 72% 18%,rgba(244,217,141,.42),transparent 28%),linear-gradient(135deg,#100d0a,#2e2116 54%,#78522b);color:#fff;position:relative;overflow:hidden}header:after{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:54px 54px;opacity:.55}header>*{position:relative;z-index:1}.tag{display:inline-block;background:var(--gold2);color:#17120d;border-radius:999px;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;margin-bottom:22px}h1{font-size:clamp(42px,6.5vw,82px);line-height:.92;letter-spacing:-.06em;margin:0 0 20px;max-width:1050px}h1 span{color:var(--gold2)}.lead{max-width:980px;color:rgba(255,255,255,.78);font-size:17px;margin:0 0 28px}main{max-width:1320px;margin:auto;padding:34px 24px}section{margin:0 0 40px}.section-head{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:14px;margin-bottom:18px}.num{width:34px;height:34px;border-radius:11px;background:#17120d;color:white;display:grid;place-items:center;font-weight:950;flex:0 0 auto}h2{font-size:24px;font-weight:950;letter-spacing:-.035em;margin:0;color:var(--ink)}.sub{font-size:12px;color:var(--muted);max-width:940px}.grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.kpi,.card{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 1px 7px rgba(0,0,0,.04);min-width:0}header .kpi{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);box-shadow:none}.kpi{border-top:4px solid var(--gold)}.kpi.good{border-top-color:var(--green)}.kpi.bad{border-top-color:var(--red)}.kpi.blue{border-top-color:var(--blue)}.kpi span{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:950;margin-bottom:6px}header .kpi span{color:rgba(255,255,255,.55)}.kpi strong{display:block;font-size:28px;letter-spacing:-.045em;color:var(--ink)}header .kpi strong{color:var(--gold2)}.kpi small{color:var(--muted)}header .kpi small{color:rgba(255,255,255,.66)}.card h3{margin:0 0 12px}.table-wrap{overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:18px;max-width:100%}table{width:100%;border-collapse:collapse;min-width:940px}th{background:#17120d;color:rgba(255,255,255,.78);font-size:10px;letter-spacing:.07em;text-transform:uppercase;text-align:left;padding:10px}td{padding:10px;border-bottom:1px solid #eadcc8;vertical-align:top;color:#42372e}td small{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em;margin-top:3px}tr.good td{background:#ecfdf5}tr.bad td{background:#fff0f0}.bar-row{display:grid;grid-template-columns:minmax(190px,330px) 1fr 92px;gap:12px;align-items:center;margin:10px 0}.bar-row span{font-weight:800;font-size:12px;color:var(--ink)}.bar-row div{height:12px;background:#ede0cf;border-radius:999px;overflow:hidden}.bar-row i{display:block;height:100%;border-radius:999px}.bar-row b{text-align:right;color:var(--ink);font-size:12px}.callout{background:#17120d;color:rgba(255,255,255,.78);border-radius:24px;padding:22px;border:1px solid rgba(255,255,255,.1)}.callout strong{color:var(--gold2)}footer{background:#17120d;color:rgba(255,255,255,.58);text-align:center;padding:18px;font-size:11px}@media(max-width:1050px){.grid-4,.grid-3,.grid-2{grid-template-columns:1fr 1fr}}@media(max-width:700px){header{padding:42px 20px}main{padding:22px 12px}.grid-4,.grid-3,.grid-2{grid-template-columns:1fr}.bar-row{grid-template-columns:1fr}table{min-width:760px}}
"""

    return f"""<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dr. Guilherme Braga - Relatório Google + Meta 04/08/2026</title><style>{css}</style></head>
<body>
<header>
  <div class="tag">Luminus Reports / Google + Meta</div>
  <h1>Dr. Guilherme Braga <span>agosto parcial</span></h1>
  <p class="lead">Relatório de 01 a 04 de agosto de 2026. O mês ainda está em andamento, então a leitura aqui é fotografia dos primeiros quatro dias: Google Ads como demanda ativa e Meta Ads como captação por pixel lead. Não é fechamento mensal.</p>
  <div class="grid-4">
    {kpi("Investimento lido", money(combined_spend), f"real c/ imposto Meta: {money(combined_spend_real)}")}
    {kpi("Ações rastreadas", integer(combined_actions), f"{integer(GOOGLE_TOTAL['conversions'])} Google + {integer(meta['leads'])} Meta", "good")}
    {kpi("CPA/CPL combinado", money(ratio(combined_spend, combined_actions)), f"com imposto Meta: {money(ratio(combined_spend_real, combined_actions))}", "good")}
    {kpi("Status do mês", "Parcial", "apenas 4 primeiros dias", "blue")}
  </div>
</header>
<main>
  <section>
    <div class="section-head"><div class="num">1</div><div><h2>Resumo geral</h2><div class="sub">Separação de canal: Google mede conversões da conta, Meta mede leads por pixel. Os números não devem ser tratados como fechamento de agosto.</div></div></div>
    <div class="grid-4">
      {kpi("Google Ads", money(GOOGLE_TOTAL["cost"]), f"{integer(GOOGLE_TOTAL['conversions'])} conversões")}
      {kpi("Meta Ads", money(meta["spend"]), f"{integer(meta['leads'])} leads pixel")}
      {kpi("Meta com imposto", money(meta["spend_with_tax"]), "PIS/COFINS + ISS 12,15%")}
      {kpi("Orçamento Google/dia", money(GOOGLE_TOTAL["daily_budget"]), f"gasto médio: {money(GOOGLE_TOTAL['real_daily_spend'])}/dia", "blue")}
    </div>
    <div class="callout" style="margin-top:16px"><strong>Nota de leitura:</strong> o Google teve {integer(GOOGLE_TOTAL['conversions'])} conversões em quatro dias, puxado principalmente por PMAX. Já o Meta gerou {integer(meta['leads'])} leads por pixel com CPL de {money(meta['cpl'])}. A PMAX dá volume barato, mas precisa ser acompanhada por qualidade real no WhatsApp/formulário antes de declarar eficiência comercial.</div>
  </section>

  <section>
    <div class="section-head"><div class="num">2</div><div><h2>Google Ads: conta toda</h2><div class="sub">Dados consolidados do texto enviado: 11 campanhas ativas, 01/08 a 04/08. A maior parte das conversões veio de Performance Max.</div></div></div>
    <div class="grid-4">
      {kpi("Impressões", integer(GOOGLE_TOTAL["impressions"]), f"parcela pesquisa {percent(GOOGLE_TOTAL['search_impression_share'])}")}
      {kpi("Cliques", integer(GOOGLE_TOTAL["clicks"]), f"CPC médio {money(GOOGLE_TOTAL['cpc'])}")}
      {kpi("Conversões", integer(GOOGLE_TOTAL["conversions"]), f"CPA {money(ratio(GOOGLE_TOTAL['cost'], GOOGLE_TOTAL['conversions']))}", "good")}
      {kpi("Taxa interação", percent(GOOGLE_TOTAL["interaction_rate"]), f"{integer(GOOGLE_TOTAL['interactions'])} interações")}
    </div>
    <div class="grid-3" style="margin-top:16px">
      <div class="card"><h3>PMAX concentra volume</h3><p>As duas campanhas Performance Max somaram {integer(google_pmax_conv)} conversões com {money(google_pmax_cost)} investidos. Isso representa a maior parte do volume do Google, mas exige auditoria de qualidade.</p></div>
      <div class="card"><h3>Search é intenção direta</h3><p>A Rede de Pesquisa somou {integer(google_search_conv)} conversões com {money(google_search_cost)} de custo. O CPA é mais alto, mas as buscas carregam intenção explícita por procedimento, preço, técnica e marca.</p></div>
      <div class="card"><h3>Orçamento não consumido</h3><p>O orçamento configurado é {money(GOOGLE_TOTAL['daily_budget'])}/dia, mas o gasto médio ficou em {money(GOOGLE_TOTAL['real_daily_spend'])}/dia, cerca de 57% do teto. Disfunção Erétil quase não entregou por baixo volume/elegibilidade.</p></div>
    </div>
    <div style="margin-top:16px">{google_campaign_table()}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">3</div><div><h2>Google Ads: palavras-chave</h2><div class="sub">Recorte das palavras com maior investimento e das que geraram conversão no Search. São 58 palavras-chave ativas no período.</div></div></div>
    <div class="grid-4">
      {kpi("Search: impressões", integer(2221), "palavras-chave ativas")}
      {kpi("Search: cliques", integer(179), f"CPC médio {money(2.70)}")}
      {kpi("Search: custo", money(482.80), f"CPA {money(40.23)}")}
      {kpi("Search: conversões", integer(12), "fora PMAX", "blue")}
    </div>
    <div style="margin-top:16px">{keyword_table()}</div>
    <div class="grid-2" style="margin-top:16px">
      <div class="card"><h3>Termos que merecem defesa</h3><p>{", ".join(esc(k[0]) for k in GOOGLE_KEYWORDS_CONV[:6])}. Esses termos converteram e devem orientar copy, títulos e páginas.</p></div>
      <div class="card"><h3>Pontos de alerta</h3><p>Marca gastou {money(27.65)} em um clique sem conversão no recorte. "preenchimento peniano acido hialuronico" amplo teve a maior despesa sem conversão direta em uma variação, enquanto a versão Forms converteu.</p></div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">4</div><div><h2>Meta Ads separado</h2><div class="sub">Planilhas do Meta Ads no período 01/08 a 04/08. Todas as campanhas lidas estão otimizadas para offsite_conversion.fb_pixel_lead.</div></div></div>
    <div class="grid-4">
      {kpi("Investimento Meta", money(meta["spend"]), f"com imposto: {money(meta['spend_with_tax'])}")}
      {kpi("Leads pixel", integer(meta["leads"]), f"CPL {money(meta['cpl'])}", "good")}
      {kpi("Cliques link", integer(meta["clicks"]), f"CTR {percent(meta['ctr'])}")}
      {kpi("LP views", integer(meta["lp"]), f"{percent(meta['lp_rate'])} dos cliques", "blue")}
    </div>
    <div class="grid-2" style="margin-top:16px">
      <div class="card"><h3>Leads por campanha</h3>{bars(meta["campaigns"], "results", "#0e8f62")}</div>
      <div class="card"><h3>Gasto por campanha</h3>{bars(meta["campaigns"], "spend", "#b58a32")}</div>
    </div>
    <div style="margin-top:16px">{meta_table(meta["campaigns"], 10)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">5</div><div><h2>Meta: públicos e criativos</h2><div class="sub">Conjuntos e anúncios que puxaram o resultado do Meta. Aqui o critério é lead pixel e custo por lead.</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Públicos/conjuntos</h3>{bars(meta["adsets"], "results", "#1d4ed8")}</div>
      <div class="card"><h3>Criativos por lead</h3>{bars(meta["ads"], "results", "#0e8f62", 8)}</div>
    </div>
    <div style="margin-top:16px">{meta_table(meta["adsets"], 10)}</div>
    <div style="margin-top:16px">{meta_table(meta["ads"], 20, quality=True)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">6</div><div><h2>Diagnóstico operacional</h2><div class="sub">Leitura prática para a próxima rodada, sem misturar Google e Meta.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>Por que pode parecer caro</h3><p>No Search, a intenção é alta e o CPC sobe em termos de prótese, preenchimento, preço e marca. Além disso, algumas campanhas têm baixa entrega por política, elegibilidade ou volume de busca.</p></div>
      <div class="card"><h3>Onde tem tração</h3><p>PMAX está puxando volume barato no Google; Meta está entregando leads pixel com CPL baixo; e Search mostra termos que indicam demanda real por procedimento e preço.</p></div>
      <div class="card"><h3>Próximo ajuste</h3><p>Manter separação entre PMAX, Search e Meta; validar qualidade dos leads por origem; defender termos que converteram; e revisar palavras amplas sem conversão antes de aumentar orçamento.</p></div>
    </div>
  </section>
</main>
<footer>Relatório gerado pela Luminus em 04/08/2026 - Fontes: texto Google Ads + exports Meta Ads 01/08 a 04/08/2026.</footer>
</body></html>"""


def write_outputs() -> None:
    html_main = render()
    for directory in (PRIVATE_REPORT, PUBLIC_REPORT):
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "index.html").write_text(html_main, encoding="utf-8")

    manifest = {
        "slug": SLUG,
        "client": CLIENT_NAME,
        "title": "Relatório Dr. Guilherme Braga - Google + Meta - 04/08/2026",
        "period": PERIOD,
        "reportDate": REPORT_DATE,
        "primaryReport": "relatorio/index.html",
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
