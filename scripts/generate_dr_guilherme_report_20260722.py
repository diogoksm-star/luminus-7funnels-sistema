from __future__ import annotations

import html
import json
import math
import re
import shutil
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
REPORT_DATE = "2026-07-22"
CLIENT = "dr-guilherme-braga"
CLIENT_NAME = "Dr. Guilherme Braga"
PRIVATE_DIR = ROOT / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
FONTES = PRIVATE_DIR / "fontes"
PRIVATE_REPORT = PRIVATE_DIR / "relatorio"
PUBLIC_REPORT = PUBLIC_DIR / "relatorio"
SLUG = f"{CLIENT}-{REPORT_DATE}"
META_TAX = 0.125


GOOGLE_TOTAL = {
    "impressions": 39895,
    "clicks": 3228,
    "cost": 2477.37,
    "ctr": 8.09,
    "cpc": 0.77,
    "conversions": 264,
    "whatsapp": 263,
    "calls": 1,
    "cpa": 9.38,
}

GOOGLE_CAMPAIGNS = [
    ["[S] Performance Max - Geral", 32794, 2588, 477.17, 7.89, 0.18, 236, 2.02],
    ["[S] Protese - Procedimento", 1749, 231, 787.40, 13.21, 3.41, 11, 71.58],
    ["[S] Preenchimento - Estetico", 2425, 212, 586.44, 8.74, 2.77, 7, 83.78],
    ["[S] Preenchimento - Tecnica", 2132, 144, 430.04, 6.76, 2.99, 5, 86.01],
    ["[S] Marca", 600, 41, 152.20, 6.83, 3.71, 5, 30.44],
    ["[S] Protese - Disfuncao Eretil", 195, 13, 48.22, 6.67, 3.71, 0, None],
]

GOOGLE_GROUPS = [
    ["Como Funciona - Tecnica", "Preenchimento - Tecnica", 2132, 144, 430.04, 5, 86.01],
    ["Grupo B - Custo e Tipos", "Protese - Procedimento", 822, 139, 418.43, 5, 83.69],
    ["Grupo A - Direto", "Protese - Procedimento", 927, 92, 368.97, 6, 61.50],
    ["Grupo A - Aumento e Harmonizacao", "Preenchimento - Estetico", 1695, 101, 294.77, 4, 73.69],
    ["Grupo B - Preco e Resultado", "Preenchimento - Estetico", 730, 110, 287.57, 3, 95.86],
    ["Marca - Dr. Guilherme Braga", "Marca", 600, 41, 152.20, 5, 30.44],
    ["Grupo A - DE Grave e Refrataria", "Protese-DE pausada", 188, 12, 44.61, 0, None],
    ["Grupo B - Andrologista DE", "Protese-DE pausada", 7, 1, 3.61, 0, None],
]

GOOGLE_ADS = [
    ["Como e o Preenchimento Peniano...", "Preenchimento / Como Funciona", 1236, 89, 237.59, 3, 79.20],
    ["Preenchimento Peniano no RJ / Harmonizacao...", "Preenchimento / Grupo A", 1313, 81, 252.52, 3, 84.17],
    ["Quanto Custa Protese Peniana...", "Protese / Grupo B", 390, 81, 271.30, 2, 135.65],
    ["Preenchimento Peniano - Valor...", "Preenchimento / Grupo B", 466, 65, 167.66, 3, 55.89],
    ["Quanto Custa Protese Peniana (var.2)", "Protese / Grupo B", 432, 58, 147.12, 3, 49.04],
    ["Como Funciona o Preenchimento (var.2)", "Preenchimento / Tecnica", 896, 55, 192.45, 2, 96.23],
    ["Protese Peniana no RJ / Implante...", "Protese / Grupo A", 539, 53, 232.09, 2, 116.04],
    ["Dr. Guilherme Braga / Especialista", "Marca", 600, 41, 152.20, 5, 30.44],
]

GOOGLE_KEYWORDS = [
    ["preenchimento peniano preco", "Frase", "Preenchimento - Estetico", 270, 53, 131.93, 3, 43.98],
    ["protese peniana valor", "Frase", "Protese - Procedimento", 245, 50, 142.94, 2, 71.47],
    ["como funciona preenchimento peniano", "Frase", "Preenchimento - Tecnica", 686, 49, 194.31, 3, 64.77],
    ["custo protese peniana", "Frase", "Protese - Procedimento", 142, 32, 79.16, 2, 39.58],
    ["protese peniana", "Frase", "Protese - Procedimento", 361, 30, 129.03, 2, 64.51],
    ["preenchimento peniano", "Frase", "Preenchimento - Estetico", 420, 25, 86.28, 2, 43.14],
    ["tipos de protese peniana", "Frase", "Protese - Procedimento", 174, 24, 82.80, 1, 82.80],
    ["Dr. Guilherme Braga", "Frase", "Marca", 120, 21, 94.84, 3, 31.61],
    ["harmonizacao peniana", "Frase", "Preenchimento - Estetico", 296, 20, 76.71, 1, 76.71],
]

GOOGLE_REGIONS = [
    ["Rio de Janeiro (capital)", 25601, 1616.74, 220, 7.35],
    ["Niteroi", 1657, 80.66, 6, 13.44],
    ["Barra da Tijuca", 1650, 178.80, 9, 19.87],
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


def pct(num: float, den: float) -> float | None:
    return (num / den * 100) if den else None


def clean_text(value) -> str:
    text = "" if value is None or pd.isna(value) else str(value)
    text = text.replace("–", "-").replace("—", "-")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def esc(value) -> str:
    return html.escape(clean_text(value))


def find_source(pattern: str) -> Path:
    matches = sorted(FONTES.glob(pattern))
    if not matches:
        raise FileNotFoundError(pattern)
    return matches[0]


def read_meta_file(kind: str) -> pd.DataFrame:
    if kind == "campaigns":
        return pd.read_excel(find_source("*Campanhas*.xlsx"))
    return pd.read_excel(find_source("*An*ncios*.xlsx"))


def meta_data() -> dict:
    campaigns = read_meta_file("campaigns")
    ads = read_meta_file("ads")

    campaign_rows = []
    for _, row in campaigns.iterrows():
        results = n(row["Resultados"])
        indicator = clean_text(row["Indicador de resultados"])
        spend = n(row["Valor usado (BRL)"])
        clicks = n(row.get("Cliques no link"))
        imps = n(row.get("Impressões"))
        lp = n(row.get("Visualizações da página de destino"))
        campaign_rows.append(
            {
                "name": clean_text(row["Nome da campanha"]),
                "status": clean_text(row["Veiculação da campanha"]),
                "indicator": indicator,
                "results": results,
                "spend": spend,
                "impressions": imps,
                "clicks": clicks,
                "ctr": pct(clicks, imps),
                "cpc": ratio(spend, clicks),
                "lp": lp,
                "cpa": ratio(spend, results),
            }
        )

    ad_rows = []
    for _, row in ads.iterrows():
        results = n(row["Resultados"])
        indicator = clean_text(row["Indicador de resultados"])
        spend = n(row["Valor usado (BRL)"])
        clicks = n(row.get("Cliques no link"))
        imps = n(row.get("Impressões"))
        lp = n(row.get("Visualizações da página de destino"))
        ad_rows.append(
            {
                "name": clean_text(row["Nome do anúncio"]),
                "status": clean_text(row["Veiculação de anúncio"]),
                "indicator": indicator,
                "results": results,
                "spend": spend,
                "quality": clean_text(row.get("Classificação de qualidade")),
                "engagement": clean_text(row.get("Classificação da taxa de engajamento")),
                "conversion": clean_text(row.get("Classificação da taxa de conversão")),
                "impressions": imps,
                "clicks": clicks,
                "ctr": pct(clicks, imps),
                "cpc": ratio(spend, clicks),
                "lp": lp,
                "cpa": ratio(spend, results),
            }
        )

    lead_campaigns = [item for item in campaign_rows if "fb_pixel_lead" in item["indicator"]]
    engagement_campaigns = [item for item in campaign_rows if "post_engagement" in item["indicator"]]
    lead_ads = [item for item in ad_rows if "fb_pixel_lead" in item["indicator"]]
    engagement_ads = [item for item in ad_rows if "post_engagement" in item["indicator"]]
    lead_spend = sum(item["spend"] for item in lead_campaigns)
    leads = sum(item["results"] for item in lead_campaigns)
    spend = sum(item["spend"] for item in campaign_rows)
    clicks = sum(item["clicks"] for item in lead_campaigns)
    lp = sum(item["lp"] for item in lead_campaigns)

    return {
        "campaign_rows": sorted(campaign_rows, key=lambda item: item["spend"], reverse=True),
        "lead_campaigns": sorted(lead_campaigns, key=lambda item: item["spend"], reverse=True),
        "engagement_campaigns": engagement_campaigns,
        "ad_rows": sorted(ad_rows, key=lambda item: (item["results"], item["spend"]), reverse=True),
        "lead_ads": sorted(lead_ads, key=lambda item: (item["results"], item["spend"]), reverse=True),
        "engagement_ads": engagement_ads,
        "spend": spend,
        "spend_with_tax": spend * (1 + META_TAX),
        "lead_spend": lead_spend,
        "lead_spend_with_tax": lead_spend * (1 + META_TAX),
        "leads": leads,
        "cpl": ratio(lead_spend, leads),
        "cpl_with_tax": ratio(lead_spend * (1 + META_TAX), leads),
        "clicks": clicks,
        "lp": lp,
        "lp_rate": pct(lp, clicks),
        "lead_lp_rate": pct(leads, lp),
        "engagements": sum(item["results"] for item in engagement_campaigns),
        "engagement_spend": sum(item["spend"] for item in engagement_campaigns),
    }


def kpi(label: str, value: str, note: str = "", cls: str = "") -> str:
    return f"<div class='kpi {cls}'><span>{esc(label)}</span><strong>{esc(value)}</strong><small>{esc(note)}</small></div>"


def table(headers: list[str], rows: list[list[str]], classes: list[str] | None = None) -> str:
    classes = classes or ["" for _ in rows]
    head = "".join(f"<th>{esc(header)}</th>" for header in headers)
    body = []
    for index, row in enumerate(rows):
        cells = "".join(f"<td>{cell}</td>" for cell in row)
        body.append(f"<tr class='{classes[index]}'>{cells}</tr>")
    return f"<div class='table-wrap'><table><thead><tr>{head}</tr></thead><tbody>{''.join(body)}</tbody></table></div>"


def bar(label: str, value: float, max_value: float, value_label: str, color: str = "#b58a32") -> str:
    width = 0 if not max_value else min(100, value / max_value * 100)
    return (
        f"<div class='bar-row'><span>{esc(label)}</span><div><i style='width:{width:.1f}%;"
        f"background:{color}'></i></div><b>{esc(value_label)}</b></div>"
    )


def google_campaign_table() -> str:
    rows = []
    classes = []
    for name, imps, clicks, cost, ctr, cpc, conv, cpa in GOOGLE_CAMPAIGNS:
        if cpa is None:
            cls = "bad"
        elif cpa <= 35:
            cls = "good"
        elif cpa >= 80:
            cls = "bad"
        else:
            cls = ""
        classes.append(cls)
        rows.append(
            [
                f"<strong>{esc(name)}</strong>",
                integer(imps),
                integer(clicks),
                money(cost),
                percent(ctr),
                money(cpc),
                integer(conv),
                money(cpa),
            ]
        )
    return table(["Campanha", "Imp.", "Cliques", "Gasto", "CTR", "CPC", "Conv.", "CPA"], rows, classes)


def google_group_table() -> str:
    rows = []
    classes = []
    for group, campaign, imps, clicks, cost, conv, cpa in GOOGLE_GROUPS:
        classes.append("good" if cpa and cpa <= 40 else "bad" if cpa is None or cpa >= 90 else "")
        rows.append([esc(group), esc(campaign), integer(imps), integer(clicks), money(cost), integer(conv), money(cpa)])
    return table(["Grupo", "Campanha", "Imp.", "Cliques", "Gasto", "Conv.", "CPA"], rows, classes)


def google_ads_table() -> str:
    rows = []
    classes = []
    for ad, group, imps, clicks, cost, conv, cpa in GOOGLE_ADS:
        classes.append("good" if cpa and cpa <= 60 else "bad" if cpa and cpa >= 110 else "")
        rows.append(
            [
                f"<strong>{esc(ad)}</strong><small>{esc(group)}</small>",
                integer(imps),
                integer(clicks),
                money(cost),
                integer(conv),
                money(cpa),
            ]
        )
    return table(["Anuncio", "Imp.", "Cliques", "Gasto", "Conv.", "CPA"], rows, classes)


def keyword_table() -> str:
    rows = []
    classes = []
    for keyword, match, campaign, imps, clicks, cost, conv, cpa in GOOGLE_KEYWORDS:
        classes.append("good" if cpa and cpa <= 50 else "bad" if cpa and cpa >= 80 else "")
        rows.append(
            [
                f"<strong>{esc(keyword)}</strong><small>{esc(match)}</small>",
                esc(campaign),
                integer(imps),
                integer(clicks),
                money(cost),
                integer(conv),
                money(cpa),
            ]
        )
    return table(["Palavra-chave", "Campanha", "Imp.", "Cliques", "Gasto", "Conv.", "CPA"], rows, classes)


def region_table() -> str:
    rows = []
    for region, imps, cost, conv, cpa in GOOGLE_REGIONS:
        rows.append([esc(region), integer(imps), money(cost), integer(conv), money(cpa)])
    return table(["Regiao", "Imp.", "Gasto", "Conv. WhatsApp", "CPA"], rows)


def meta_campaign_table(m: dict) -> str:
    rows = []
    classes = []
    for row in m["campaign_rows"]:
        is_lead = "fb_pixel_lead" in row["indicator"]
        classes.append("good" if is_lead else "")
        rows.append(
            [
                f"<strong>{esc(row['name'])}</strong><small>{esc(row['status'])}</small>",
                esc(row["indicator"].replace("actions:", "")),
                money(row["spend"]),
                integer(row["results"]),
                money(row["cpa"]),
                integer(row["clicks"]),
                integer(row["lp"]),
                percent(row["ctr"]),
            ]
        )
    return table(["Campanha", "Indicador", "Gasto", "Resultados", "Custo/res.", "Cliques", "LP views", "CTR"], rows, classes)


def meta_ads_table(m: dict) -> str:
    rows = []
    classes = []
    for row in m["lead_ads"][:12]:
        classes.append("good" if row["cpa"] and row["cpa"] <= 4 else "bad" if row["cpa"] and row["cpa"] >= 8 else "")
        rows.append(
            [
                f"<strong>{esc(row['name'])}</strong><small>{esc(row['status'])}</small>",
                money(row["spend"]),
                integer(row["results"]),
                money(row["cpa"]),
                integer(row["clicks"]),
                integer(row["lp"]),
                percent(row["ctr"]),
                esc(row["quality"]),
            ]
        )
    return table(["Criativo", "Gasto", "Leads", "CPL", "Cliques", "LP views", "CTR", "Qualidade"], rows, classes)


def render_report(m: dict) -> str:
    combined_spend = GOOGLE_TOTAL["cost"] + m["spend"]
    combined_spend_real = GOOGLE_TOTAL["cost"] + m["spend_with_tax"]
    combined_actions = GOOGLE_TOTAL["conversions"] + m["leads"]
    combined_cpa = ratio(combined_spend, combined_actions)

    max_google_spend = max(row[3] for row in GOOGLE_CAMPAIGNS)
    max_google_conv = max(row[6] for row in GOOGLE_CAMPAIGNS)
    google_spend_bars = "".join(bar(row[0], row[3], max_google_spend, money(row[3])) for row in GOOGLE_CAMPAIGNS)
    google_conv_bars = "".join(bar(row[0], row[6], max_google_conv, integer(row[6]), "#1d4ed8") for row in sorted(GOOGLE_CAMPAIGNS, key=lambda item: item[6], reverse=True))
    max_meta_leads = max([row["results"] for row in m["lead_ads"]] + [1])
    meta_creative_bars = "".join(bar(row["name"], row["results"], max_meta_leads, integer(row["results"]), "#0e8f62") for row in m["lead_ads"][:8])

    css = """
:root{--bg:#f4efe7;--paper:#fffaf2;--ink:#17120d;--muted:#756a5d;--line:#e2d4bd;--gold:#b58a32;--gold2:#f4d98d;--green:#0e8f62;--red:#b42318;--blue:#1d4ed8}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.55}header{min-height:440px;padding:58px 52px;background:radial-gradient(circle at 72% 18%,rgba(244,217,141,.42),transparent 28%),linear-gradient(135deg,#100d0a,#2e2116 54%,#78522b);color:#fff;position:relative;overflow:hidden}header:after{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:54px 54px;opacity:.55}header>*{position:relative;z-index:1}.tag{display:inline-block;background:var(--gold2);color:#17120d;border-radius:999px;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;margin-bottom:22px}h1{font-size:clamp(44px,6.5vw,82px);line-height:.92;letter-spacing:-.06em;margin:0 0 20px;max-width:1050px}h1 span{color:var(--gold2)}.lead{max-width:940px;color:rgba(255,255,255,.76);font-size:17px;margin:0 0 28px}main{max-width:1320px;margin:auto;padding:34px 24px}section{margin:0 0 40px}.section-head{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:14px;margin-bottom:18px}.num{width:34px;height:34px;border-radius:11px;background:#17120d;color:white;display:grid;place-items:center;font-weight:950;flex:0 0 auto}h2{font-size:24px;font-weight:950;letter-spacing:-.035em;margin:0;color:var(--ink)}.sub{font-size:12px;color:var(--muted);max-width:940px}.grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.kpi,.card{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 1px 7px rgba(0,0,0,.04);min-width:0}header .kpi{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);box-shadow:none}.kpi{border-top:4px solid var(--gold)}.kpi.good{border-top-color:var(--green)}.kpi.bad{border-top-color:var(--red)}.kpi.blue{border-top-color:var(--blue)}.kpi span{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:950;margin-bottom:6px}header .kpi span{color:rgba(255,255,255,.55)}.kpi strong{display:block;font-size:28px;letter-spacing:-.045em;color:var(--ink)}header .kpi strong{color:var(--gold2)}.kpi small{color:var(--muted)}header .kpi small{color:rgba(255,255,255,.66)}.card h3{margin:0 0 12px}.table-wrap{overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:18px;max-width:100%}table{width:100%;border-collapse:collapse;min-width:920px}th{background:#17120d;color:rgba(255,255,255,.78);font-size:10px;letter-spacing:.07em;text-transform:uppercase;text-align:left;padding:10px}td{padding:10px;border-bottom:1px solid #eadcc8;vertical-align:top;color:#42372e}td small{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em;margin-top:3px}tr.good td{background:#ecfdf5}tr.bad td{background:#fff0f0}.bar-row{display:grid;grid-template-columns:minmax(190px,290px) 1fr 92px;gap:12px;align-items:center;margin:10px 0}.bar-row span{font-weight:800;font-size:12px;color:var(--ink)}.bar-row div{height:12px;background:#ede0cf;border-radius:999px;overflow:hidden}.bar-row i{display:block;height:100%;border-radius:999px}.bar-row b{text-align:right;color:var(--ink);font-size:12px}.callout{background:#17120d;color:rgba(255,255,255,.78);border-radius:24px;padding:22px;border:1px solid rgba(255,255,255,.1)}.callout strong{color:var(--gold2)}.timeline{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.step{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px}.step b{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:99px;background:#17120d;color:var(--gold2);margin-bottom:10px}.step h3{font-size:15px;margin:0 0 8px;color:var(--ink)}.step p{margin:0;color:var(--muted);font-size:13px}footer{background:#17120d;color:rgba(255,255,255,.58);text-align:center;padding:18px;font-size:11px}@media(max-width:1050px){.grid-4,.grid-3,.grid-2,.timeline{grid-template-columns:1fr 1fr}}@media(max-width:700px){header{padding:42px 20px}main{padding:22px 12px}.grid-4,.grid-3,.grid-2,.timeline{grid-template-columns:1fr}.bar-row{grid-template-columns:1fr}table{min-width:760px}}
"""

    return f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{CLIENT_NAME} - Relatorio Google + Meta 22/07/2026</title>
<style>{css}</style>
</head>
<body>
<header>
  <div class="tag">Luminus Reports / Google + Meta</div>
  <h1>{CLIENT_NAME} <span>01/07 a 22/07</span></h1>
  <p class="lead">Relatorio consolidado com Google Ads extraido diretamente da conta e Meta Ads pelas planilhas de campanhas e anuncios. A leitura separa demanda ativa, PMAX, pesquisa, captacao por Meta, aquecimento e os criativos que realmente puxaram volume.</p>
  <div class="grid-4">
    {kpi("Investimento lido", money(combined_spend), f"real com imposto Meta: {money(combined_spend_real)}")}
    {kpi("Acoes rastreadas", integer(combined_actions), f"{integer(GOOGLE_TOTAL['conversions'])} Google + {integer(m['leads'])} Meta", "good")}
    {kpi("CPA combinado", money(combined_cpa), "sem imposto da Meta")}
    {kpi("Ponto central", "PMAX", "236 conversoes a R$ 2,02", "blue")}
  </div>
</header>
<main>
  <section>
    <div class="section-head"><div class="num">1</div><div><h2>Resumo executivo</h2><div class="sub">Leitura direta do periodo atual. Diagnostico operacional vem mais abaixo.</div></div></div>
    <div class="grid-4">
      {kpi("Google gasto", money(GOOGLE_TOTAL["cost"]), "01/07 a 22/07")}
      {kpi("Google conversoes", integer(GOOGLE_TOTAL["conversions"]), "263 WhatsApp + 1 ligacao", "good")}
      {kpi("Google CPA", money(GOOGLE_TOTAL["cpa"]), "custo medio por conversao", "good")}
      {kpi("Meta leads", integer(m["leads"]), f"CPL {money(m['cpl'])}", "good")}
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">2</div><div><h2>Google Ads: conta toda</h2><div class="sub">Periodo 01/07 a 22/07. Conversoes consideram clique WhatsApp e ligacao. A PMAX concentra a maioria absoluta do volume.</div></div></div>
    <div class="grid-4">
      {kpi("Impressoes", integer(GOOGLE_TOTAL["impressions"]), f"CTR {percent(GOOGLE_TOTAL['ctr'])}")}
      {kpi("Cliques", integer(GOOGLE_TOTAL["clicks"]), f"CPC medio {money(GOOGLE_TOTAL['cpc'])}")}
      {kpi("WhatsApp + ligacao", integer(GOOGLE_TOTAL["conversions"]), f"{integer(GOOGLE_TOTAL['whatsapp'])} WPP + {integer(GOOGLE_TOTAL['calls'])} ligacao", "good")}
      {kpi("Custo por conversao", money(GOOGLE_TOTAL["cpa"]), "media geral da conta", "good")}
    </div>
    <div class="grid-2" style="margin-top:16px">
      <div class="card"><h3>Gasto por campanha</h3>{google_spend_bars}</div>
      <div class="card"><h3>Conversoes por campanha</h3>{google_conv_bars}</div>
    </div>
    <div style="margin-top:16px">{google_campaign_table()}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">3</div><div><h2>Google: grupos, anuncios e palavras-chave</h2><div class="sub">A PMAX nao abre palavra-chave/criativo no mesmo nivel da pesquisa. Por isso a leitura abaixo detalha Search, enquanto PMAX fica como campanha automatizada de volume.</div></div></div>
    <div class="grid-2">
      <div>{google_group_table()}</div>
      <div>{google_ads_table()}</div>
    </div>
    <div style="margin-top:16px">{keyword_table()}</div>
    <p style="margin:14px 0 0"><a href="./palavras-chave.html" style="display:inline-flex;background:#17120d;color:#f4d98d;text-decoration:none;font-weight:900;font-size:12px;letter-spacing:.08em;text-transform:uppercase;border-radius:999px;padding:10px 14px">Abrir aparte de palavras-chave</a></p>
  </section>

  <section>
    <div class="section-head"><div class="num">4</div><div><h2>Google: geografia e investigacao do lead</h2><div class="sub">O lead de 21/07 as 09:53 foi investigado no recorte horario e veio da Performance Max. O Google nao abre palavra-chave ou criativo especifico da PMAX.</div></div></div>
    <div class="grid-2">
      <div>{region_table()}</div>
      <div class="callout"><strong>Lead 21/07 as 09:53:</strong><br>No dia 21/07 foram 36 conversoes de clique WhatsApp, todas vindas da PMAX. Na faixa de 9h-10h houve 1 conversao, com 42 impressoes, 4 cliques/interacoes e custo de R$ 0,47. A atribuicao de campanha e segura: Performance Max - Geral.</div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">5</div><div><h2>Meta Ads separado</h2><div class="sub">Meta mede captacao por pixel lead e aquecimento. Engajamento nao entra como lead. O imposto de 12,5% esta destacado para leitura real de caixa.</div></div></div>
    <div class="grid-4">
      {kpi("Gasto Meta", money(m["spend"]), f"com imposto: {money(m['spend_with_tax'])}")}
      {kpi("Gasto em leads", money(m["lead_spend"]), f"com imposto: {money(m['lead_spend_with_tax'])}")}
      {kpi("Leads Meta", integer(m["leads"]), f"CPL {money(m['cpl'])}", "good")}
      {kpi("CPL com imposto", money(m["cpl_with_tax"]), "lead spend + 12,5%", "good")}
    </div>
    <div class="grid-4" style="margin-top:14px">
      {kpi("Cliques lead", integer(m["clicks"]), f"LP rate {percent(m['lp_rate'])}")}
      {kpi("LP views", integer(m["lp"]), f"Lead/LP {percent(m['lead_lp_rate'])}", "good")}
      {kpi("Aquecimento", integer(m["engagements"]), f"{money(m['engagement_spend'])} investidos")}
      {kpi("Aquecimento gasto", money(m["engagement_spend"]), "fora da conta de leads")}
    </div>
    <div style="margin-top:16px">{meta_campaign_table(m)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">6</div><div><h2>Meta: criativos</h2><div class="sub">Ranking por criativos com evento de lead. O anuncio de engajamento fica separado e nao conta no volume de leads.</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Leads por criativo</h3>{meta_creative_bars}</div>
      <div>{meta_ads_table(m)}</div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">7</div><div><h2>Diagnostico operacional</h2><div class="sub">Leitura colocada embaixo para nao poluir o topo. Aqui entra o motivo do custo, o que esta funcionando e o que precisa de controle.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>Google mudou de fase</h3><p>A conta deixou de depender so de Search. A PMAX colocou volume: 236 conversoes, R$ 477,17 investidos e CPA de R$ 2,02. Isso derrubou o CPA geral, mas exige checagem de qualidade no WhatsApp.</p></div>
      <div class="card"><h3>Search continua caro</h3><p>Protese, preenchimento e marca ainda carregam demanda ativa. Procedimento, Estetico e Tecnica ficam entre R$ 71,58 e R$ 86,01 por conversao. Sao buscas quentes, mas sensiveis, caras e afetadas por politica.</p></div>
      <div class="card"><h3>Meta gera volume barato</h3><p>Meta entregou {integer(m['leads'])} leads com CPL de {money(m['cpl'])}. PROT - 02 puxou {integer(m['lead_ads'][0]['results'])} leads. O risco e otimizar so lead barato sem qualificar agenda, procedimento e capacidade real de atendimento.</p></div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">8</div><div><h2>Plano de acao</h2><div class="sub">Sequencia objetiva para manter volume sem perder controle.</div></div></div>
    <div class="timeline">
      <div class="step"><b>01</b><h3>Validar PMAX no WhatsApp</h3><p>Separar os leads vindos da PMAX por qualidade: procedimento, cidade, urgencia e prontidao para consulta.</p></div>
      <div class="step"><b>02</b><h3>Defender Search vencedor</h3><p>Marca, preco e como funciona devem continuar. Ajustar termos caros sem conversao antes de mexer em tudo.</p></div>
      <div class="step"><b>03</b><h3>Meta por criativo</h3><p>PROT - 02 e PNCH - 05 puxam volume. Manter vencedores e testar variacoes de promessa sem aumentar restricao.</p></div>
      <div class="step"><b>04</b><h3>Relatorio de qualidade</h3><p>Proximo passo e cruzar origem com atendimento: lead respondido, consulta marcada, consulta comparecida e venda.</p></div>
    </div>
  </section>
</main>
<footer>Relatorio gerado pela Luminus em 22/07/2026 - Fontes: Google Ads TXT + Meta Ads XLSX.</footer>
</body>
</html>"""


def render_keywords_page() -> str:
    rows = [
        [
            f"<strong>{esc(keyword)}</strong><small>{esc(match)}</small>",
            esc(campaign),
            integer(imps),
            integer(clicks),
            money(cost),
            integer(conv),
            money(cpa),
            esc("defender" if cpa and cpa <= 55 else "monitorar" if conv else "revisar"),
        ]
        for keyword, match, campaign, imps, clicks, cost, conv, cpa in GOOGLE_KEYWORDS
    ]
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Palavras-chave - {CLIENT_NAME}</title><style>body{{margin:0;background:#f4efe7;color:#17120d;font-family:Inter,Segoe UI,Arial,sans-serif}}main{{max-width:1180px;margin:auto;padding:38px 18px}}h1{{font-size:48px;letter-spacing:-.05em;margin:0 0 8px}}p{{color:#746a60}}.table-wrap{{overflow:auto;background:#fffaf2;border:1px solid #e3d4bd;border-radius:18px}}table{{width:100%;border-collapse:collapse;min-width:900px}}th{{background:#17120d;color:#f4d98d;text-align:left;padding:10px;font-size:10px;text-transform:uppercase;letter-spacing:.08em}}td{{padding:10px;border-bottom:1px solid #eadcc8;color:#42372e}}td small{{display:block;color:#746a60;font-size:10px;text-transform:uppercase;margin-top:3px}}footer{{padding:18px;text-align:center;color:#746a60}}</style></head><body><main><h1>Palavras-chave e gatilhos</h1><p>Recorte Google Ads 01/07 a 22/07. Este aparte concentra termos que mais ajudam a decidir copy, negativas e defesa de orcamento.</p>{table(['Palavra-chave','Campanha','Imp.','Cliques','Gasto','Conv.','CPA','Acao'], rows)}</main><footer>Luminus Reports - {REPORT_DATE}</footer></body></html>"""


def write_outputs() -> None:
    m = meta_data()
    html_main = render_report(m)
    html_keywords = render_keywords_page()
    for directory in (PRIVATE_REPORT, PUBLIC_REPORT):
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "index.html").write_text(html_main, encoding="utf-8")
        (directory / "palavras-chave.html").write_text(html_keywords, encoding="utf-8")

    manifest = {
        "slug": SLUG,
        "client": CLIENT_NAME,
        "title": "Relatorio Dr. Guilherme Braga - Google + Meta - 22/07/2026",
        "period": "01/07/2026 a 22/07/2026",
        "reportDate": REPORT_DATE,
        "primaryReport": "relatorio/index.html",
        "publication": {
            "status": "local",
            "domain": f"https://grupoluminus.com.br/r/{SLUG}",
        },
        "notes": "Relatorio consolidado com Google Ads extraido em texto e Meta Ads por planilhas de campanhas/anuncios. Engajamento separado de leads.",
    }
    for directory in (PRIVATE_DIR, PUBLIC_DIR):
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    briefing = f"""# Briefing IA - Relatorio Luminus

- Cliente: {CLIENT_NAME}
- Periodo: 01/07/2026 a 22/07/2026
- Slug publico: {SLUG}
- URL final: /r/{SLUG}

## Leitura central

Google teve virada por PMAX: 236 conversoes a R$ 2,02. Search continua caro, mas captura demanda ativa e termos de alta intencao. Meta entregou 527 leads com CPL baixo, mas engajamento nao deve entrar como lead.

## Proximo cruzamento recomendado

Cruzar origem do lead com qualidade comercial: respondeu, marcou consulta, compareceu, procedimento de interesse e venda.
"""
    (PRIVATE_DIR / "briefing-ia.md").write_text(briefing, encoding="utf-8")
    (PUBLIC_DIR / "briefing-ia.md").write_text(briefing, encoding="utf-8")

    for source in FONTES.glob("*"):
        public_fontes = PUBLIC_DIR / "fontes"
        public_fontes.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, public_fontes / source.name)


if __name__ == "__main__":
    write_outputs()
    print(PUBLIC_REPORT / "index.html")
