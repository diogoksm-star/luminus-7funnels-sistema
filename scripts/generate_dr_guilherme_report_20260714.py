from __future__ import annotations

import html
import json
import math
import re
import shutil
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
REPORT_DATE = "2026-07-14"
CLIENT = "dr-guilherme-braga"
CLIENT_NAME = "Dr. Guilherme Braga"
PRIVATE_DIR = ROOT / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
FONTES = PRIVATE_DIR / "fontes"
PRIVATE_REPORT = PRIVATE_DIR / "relatorio"
PUBLIC_REPORT = PUBLIC_DIR / "relatorio"
SLUG = f"{CLIENT}-{REPORT_DATE}"
META_TAX = 0.125


def n(value, default: float = 0.0) -> float:
    if value is None or pd.isna(value) or value == "--":
        return default
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def br_money(value: float | None) -> str:
    if value is None or math.isnan(value):
        return "-"
    return f"R$ {value:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def br_int(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:,.0f}".replace(",", ".")


def br_pct(value: float | None, digits: int = 2) -> str:
    if value is None or math.isnan(value):
        return "-"
    return f"{value:.{digits}f}%".replace(".", ",")


def pct(num: float, den: float) -> float | None:
    return (num / den * 100) if den else None


def clean_text(value) -> str:
    text = "" if value is None or pd.isna(value) else str(value)
    replacements = {
        "�": "ç",
        "Prçtese": "Prótese",
        "Protese": "Prótese",
        "Preenchimento": "Preenchimento",
        "Disfuncao": "Disfunção",
        "Eretil": "Erétil",
        "Estetico": "Estético",
        "Tecnica": "Técnica",
        "Preco": "Preço",
        "Harmonizacao": "Harmonização",
        "Aquecimento": "Aquecimento",
        "ançncio": "anúncio",
        "ançncios": "anúncios",
        "mçdia": "média",
        "pçgina": "página",
        "frequçncia": "frequência",
        "orçamento": "orçamento",
        "relatçrios": "relatórios",
        "Inçcio": "Início",
        "Mçdico": "Médico",
        "Disponçvel": "Disponível",
        "Avaliaçço": "Avaliação",
    }
    for old, new in replacements.items():
        text = text.replace(old, new)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def esc(value) -> str:
    return html.escape(clean_text(value))


def find_google_file(prefix: str, current: bool = True) -> Path:
    matches = sorted(FONTES.glob(f"{prefix}*.xlsx"))
    for path in matches:
        raw = pd.read_excel(path, header=None, nrows=3)
        label = str(raw.iloc[1, 0])
        if current and "July 1, 2026 - July 14, 2026" in label:
            return path
        if not current and "All time" in label:
            return path
    raise FileNotFoundError(prefix)


def read_google(prefix: str, current: bool = True) -> pd.DataFrame:
    path = find_google_file(prefix, current=current)
    df = pd.read_excel(path, header=2)
    mask_total = df.apply(
        lambda row: any(str(value).startswith("Total:") for value in row.values if not pd.isna(value)),
        axis=1,
    )
    return df[~mask_total].copy()


def meta_file(token: str) -> Path:
    for path in sorted(FONTES.glob("Dr.-Guilherme-Braga-*.xlsx")):
        if token.lower() in path.name.lower():
            return path
    raise FileNotFoundError(token)


def read_meta(token: str) -> pd.DataFrame:
    return pd.read_excel(meta_file(token))


def row_class(cost_per_action: float | None, good_limit: float, bad_limit: float) -> str:
    if cost_per_action is None:
        return ""
    if cost_per_action <= good_limit:
        return "good"
    if cost_per_action >= bad_limit:
        return "bad"
    return ""


def bar(label: str, value: float, max_value: float, color: str = "#b58a32", suffix: str = "") -> str:
    width = 0 if not max_value else min(100, value / max_value * 100)
    return (
        f"<div class='bar-row'><span>{esc(label)}</span><div><i style='width:{width:.1f}%;"
        f"background:{color}'></i></div><b>{esc(suffix or br_int(value))}</b></div>"
    )


def table(headers: list[str], rows: list[list[str]], classes: list[str] | None = None) -> str:
    classes = classes or ["" for _ in rows]
    head = "".join(f"<th>{esc(header)}</th>" for header in headers)
    body = []
    for idx, row in enumerate(rows):
        cells = "".join(f"<td>{cell}</td>" for cell in row)
        body.append(f"<tr class='{classes[idx]}'>{cells}</tr>")
    return f"<div class='table-wrap'><table><thead><tr>{head}</tr></thead><tbody>{''.join(body)}</tbody></table></div>"


def google_data() -> dict:
    campaigns = read_google("Campaign report", current=True)
    campaigns_all = read_google("Campaign report", current=False)
    adgroups = read_google("Ad group report", current=True)
    ads = read_google("Ad report", current=True)
    keywords = read_google("Search keyword report", current=True)
    locations = read_google("Location report", current=True)

    campaign_rows = []
    for _, row in campaigns.iterrows():
        conversions = n(row["Conversions"])
        cost = n(row["Cost"])
        clicks = n(row["Clicks"])
        imps = n(row["Impr."])
        budget = n(row["Budget"])
        campaign_rows.append(
            {
                "name": clean_text(row["Campaign"]),
                "status": clean_text(row["Campaign status"]),
                "delivery": clean_text(row["Status"]),
                "reasons": clean_text(row["Status reasons"]),
                "budget": budget,
                "type": clean_text(row["Campaign type"]),
                "impressions": imps,
                "clicks": clicks,
                "cost": cost,
                "ctr": pct(clicks, imps),
                "cpc": n(row["Avg. CPC"]),
                "conv_rate": n(row["Conv. rate"]) * 100,
                "conversions": conversions,
                "cpa": cost / conversions if conversions else None,
            }
        )

    campaign_all_rows = []
    for _, row in campaigns_all.iterrows():
        conversions = n(row["Conversions"])
        cost = n(row["Cost"])
        clicks = n(row["Clicks"])
        imps = n(row["Impr."])
        campaign_all_rows.append(
            {
                "name": clean_text(row["Campaign"]),
                "status": clean_text(row["Campaign status"]),
                "delivery": clean_text(row["Status"]),
                "reasons": clean_text(row["Status reasons"]),
                "type": clean_text(row["Campaign type"]),
                "impressions": imps,
                "clicks": clicks,
                "cost": cost,
                "ctr": pct(clicks, imps),
                "cpc": cost / clicks if clicks else None,
                "conv_rate": n(row["Conv. rate"]) * 100,
                "conversions": conversions,
                "cpa": cost / conversions if conversions else None,
            }
        )

    adgroup_rows = []
    for _, row in adgroups.iterrows():
        conversions = n(row["Conversions"])
        cost = n(row["Cost"])
        interactions = n(row["Interactions"])
        imps = n(row["Impr."])
        adgroup_rows.append(
            {
                "name": clean_text(row["Ad group"]),
                "campaign": clean_text(row["Campaign"]),
                "status": clean_text(row["Status"]),
                "reasons": clean_text(row["Status reasons"]),
                "impressions": imps,
                "clicks": interactions,
                "cost": cost,
                "ctr": pct(interactions, imps),
                "conversions": conversions,
                "cpa": cost / conversions if conversions else None,
            }
        )

    ad_rows = []
    for _, row in ads.iterrows():
        conversions = n(row["Conversions"])
        cost = n(row["Cost"])
        interactions = n(row["Interactions"])
        imps = n(row["Impr."])
        ad_rows.append(
            {
                "headline": clean_text(row["Headline 1"]),
                "headline2": clean_text(row["Headline 2"]),
                "campaign": clean_text(row["Campaign"]),
                "adgroup": clean_text(row["Ad group"]),
                "status": clean_text(row["Status"]),
                "reasons": clean_text(row["Status reasons"]),
                "strength": clean_text(row["Ad strength"]),
                "impressions": imps,
                "clicks": interactions,
                "cost": cost,
                "ctr": pct(interactions, imps),
                "conversions": conversions,
                "cpa": cost / conversions if conversions else None,
            }
        )

    keyword_rows = []
    keyword_clean = keywords[keywords["Keyword"].notna()].copy()
    keyword_clean = keyword_clean[keyword_clean["Keyword status"].astype(str).str.lower() == "enabled"]
    for _, row in keyword_clean.iterrows():
        conversions = n(row["Conversions"])
        cost = n(row["Cost"])
        interactions = n(row["Interactions"])
        imps = n(row["Impr."])
        keyword_rows.append(
            {
                "keyword": clean_text(row["Keyword"]),
                "match": clean_text(row["Match type"]),
                "campaign": clean_text(row["Campaign"]),
                "adgroup": clean_text(row["Ad group"]),
                "status": clean_text(row["Status"]),
                "impressions": imps,
                "clicks": interactions,
                "cost": cost,
                "ctr": pct(interactions, imps),
                "conversions": conversions,
                "cpa": cost / conversions if conversions else None,
            }
        )

    location_rows = []
    for _, row in locations.iterrows():
        conversions = n(row["Conversions"])
        cost = n(row["Cost"])
        interactions = n(row["Interactions"])
        imps = n(row["Impr."])
        location_rows.append(
            {
                "location": clean_text(row["Location"]).replace(", State of Rio de Janeiro, Brazil", ""),
                "campaign": clean_text(row["Campaign"]),
                "impressions": imps,
                "clicks": interactions,
                "cost": cost,
                "ctr": pct(interactions, imps),
                "conversions": conversions,
                "cpa": cost / conversions if conversions else None,
            }
        )

    total_cost = sum(item["cost"] for item in campaign_rows)
    total_conversions = sum(item["conversions"] for item in campaign_rows)
    total_clicks = sum(item["clicks"] for item in campaign_rows)
    total_impressions = sum(item["impressions"] for item in campaign_rows)
    active_daily_budget = sum(item["budget"] for item in campaign_rows if item["status"].lower() == "enabled")
    search_cost = sum(item["cost"] for item in campaign_rows if item["type"] == "Search")
    pmax = next((item for item in campaign_rows if "Performance Max" in item["name"]), None)
    search = [item for item in campaign_rows if item["type"] == "Search"]

    return {
        "campaign_rows": sorted(campaign_rows, key=lambda item: item["cost"], reverse=True),
        "campaign_all_rows": sorted(campaign_all_rows, key=lambda item: item["cost"], reverse=True),
        "adgroup_rows": sorted(adgroup_rows, key=lambda item: item["cost"], reverse=True),
        "ad_rows": sorted(ad_rows, key=lambda item: (item["conversions"], item["cost"]), reverse=True),
        "keyword_rows": sorted(keyword_rows, key=lambda item: (item["conversions"], item["cost"]), reverse=True),
        "waste_keywords": sorted(keyword_rows, key=lambda item: (item["conversions"] == 0, item["cost"]), reverse=True),
        "location_rows": sorted(location_rows, key=lambda item: item["cost"], reverse=True),
        "cost": total_cost,
        "conversions": total_conversions,
        "clicks": total_clicks,
        "impressions": total_impressions,
        "ctr": pct(total_clicks, total_impressions),
        "cpc": total_cost / total_clicks if total_clicks else None,
        "cpa": total_cost / total_conversions if total_conversions else None,
        "active_daily_budget": active_daily_budget,
        "search_cost": search_cost,
        "search_conversions": sum(item["conversions"] for item in search),
        "search_cpa": search_cost / sum(item["conversions"] for item in search) if sum(item["conversions"] for item in search) else None,
        "pmax": pmax,
        "all_cost": sum(item["cost"] for item in campaign_all_rows),
        "all_conversions": sum(item["conversions"] for item in campaign_all_rows),
        "all_clicks": sum(item["clicks"] for item in campaign_all_rows),
        "all_impressions": sum(item["impressions"] for item in campaign_all_rows),
        "all_ctr": pct(sum(item["clicks"] for item in campaign_all_rows), sum(item["impressions"] for item in campaign_all_rows)),
        "all_cpc": (sum(item["cost"] for item in campaign_all_rows) / sum(item["clicks"] for item in campaign_all_rows)) if sum(item["clicks"] for item in campaign_all_rows) else None,
        "all_cpa": (sum(item["cost"] for item in campaign_all_rows) / sum(item["conversions"] for item in campaign_all_rows)) if sum(item["conversions"] for item in campaign_all_rows) else None,
    }


def meta_data() -> dict:
    campaigns = read_meta("Campanhas")
    adsets = read_meta("Conjuntos")
    ads = next(
        pd.read_excel(path)
        for path in sorted(FONTES.glob("Dr.-Guilherme-Braga-*.xlsx"))
        if "Campanhas" not in path.name and "Conjuntos" not in path.name
    )

    campaign_rows = []
    for _, row in campaigns.iterrows():
        results = n(row.iloc[5])
        indicator = clean_text(row.iloc[6])
        spend = n(row.iloc[12])
        clicks = n(row.iloc[16])
        all_clicks = n(row.iloc[20])
        imps = n(row.iloc[14])
        lp = n(row.iloc[23])
        campaign_rows.append(
            {
                "name": clean_text(row.iloc[2]),
                "status": clean_text(row.iloc[3]),
                "indicator": indicator,
                "results": results,
                "reach": n(row.iloc[7]),
                "frequency": n(row.iloc[8]),
                "budget": n(row.iloc[10]),
                "spend": spend,
                "impressions": imps,
                "link_clicks": clicks,
                "all_clicks": all_clicks,
                "ctr": pct(clicks, imps),
                "cpc": spend / clicks if clicks else None,
                "lp": lp,
                "cpa": spend / results if results else None,
            }
        )

    adset_rows = []
    for _, row in adsets.iterrows():
        results = n(row.iloc[5])
        spend = n(row.iloc[12])
        clicks = n(row.iloc[17])
        imps = n(row.iloc[15])
        lp = n(row.iloc[24])
        adset_rows.append(
            {
                "name": clean_text(row.iloc[2]),
                "status": clean_text(row.iloc[3]),
                "indicator": clean_text(row.iloc[6]),
                "start": clean_text(row.iloc[14]),
                "results": results,
                "reach": n(row.iloc[7]),
                "frequency": n(row.iloc[8]),
                "spend": spend,
                "impressions": imps,
                "link_clicks": clicks,
                "ctr": pct(clicks, imps),
                "cpc": spend / clicks if clicks else None,
                "lp": lp,
                "cpa": spend / results if results else None,
            }
        )

    ad_rows = []
    for _, row in ads.iterrows():
        results = n(row.iloc[5])
        spend = n(row.iloc[12])
        clicks = n(row.iloc[19])
        imps = n(row.iloc[17])
        lp = n(row.iloc[26])
        ad_rows.append(
            {
                "name": clean_text(row.iloc[2]),
                "status": clean_text(row.iloc[3]),
                "indicator": clean_text(row.iloc[6]),
                "results": results,
                "reach": n(row.iloc[7]),
                "frequency": n(row.iloc[8]),
                "spend": spend,
                "quality": clean_text(row.iloc[14]),
                "engagement": clean_text(row.iloc[15]),
                "conversion_rank": clean_text(row.iloc[16]),
                "impressions": imps,
                "link_clicks": clicks,
                "ctr": pct(clicks, imps),
                "lp": lp,
                "cpa": spend / results if results else None,
            }
        )

    lead_campaigns = [item for item in campaign_rows if "fb_pixel_lead" in item["indicator"]]
    engagement_campaigns = [item for item in campaign_rows if "post_engagement" in item["indicator"]]
    lead_ads = [item for item in ad_rows if "fb_pixel_lead" in item["indicator"]]
    engagement_ads = [item for item in ad_rows if "post_engagement" in item["indicator"]]
    total_spend = sum(item["spend"] for item in campaign_rows)
    lead_spend = sum(item["spend"] for item in lead_campaigns)
    leads = sum(item["results"] for item in lead_campaigns)
    link_clicks = sum(item["link_clicks"] for item in lead_campaigns)
    lp = sum(item["lp"] for item in lead_campaigns)
    active_daily_budget = sum(item["budget"] for item in campaign_rows if item["status"] == "active")

    return {
        "campaign_rows": sorted(campaign_rows, key=lambda item: item["spend"], reverse=True),
        "lead_campaigns": sorted(lead_campaigns, key=lambda item: item["spend"], reverse=True),
        "engagement_campaigns": engagement_campaigns,
        "adset_rows": sorted(adset_rows, key=lambda item: item["spend"], reverse=True),
        "ad_rows": sorted(ad_rows, key=lambda item: (item["results"], item["spend"]), reverse=True),
        "lead_ads": sorted(lead_ads, key=lambda item: (item["results"], item["spend"]), reverse=True),
        "engagement_ads": engagement_ads,
        "spend": total_spend,
        "spend_with_tax": total_spend * (1 + META_TAX),
        "lead_spend": lead_spend,
        "lead_spend_with_tax": lead_spend * (1 + META_TAX),
        "leads": leads,
        "cpl": lead_spend / leads if leads else None,
        "link_clicks": link_clicks,
        "lp": lp,
        "lead_lp_rate": pct(leads, lp),
        "active_daily_budget": active_daily_budget,
        "engagements": sum(item["results"] for item in engagement_campaigns),
        "engagement_spend": sum(item["spend"] for item in engagement_campaigns),
    }


def render_report(g: dict, m: dict) -> str:
    combined_spend = g["cost"] + m["spend"]
    combined_real = g["cost"] + m["spend_with_tax"]
    combined_actions = g["conversions"] + m["leads"]
    meta_days = 16
    google_days = 14
    google_expected = g["active_daily_budget"] * google_days
    meta_expected = m["active_daily_budget"] * meta_days
    pmax = g["pmax"] or {}
    max_campaign_cost = max(item["cost"] for item in g["campaign_rows"])
    max_meta_spend = max(item["spend"] for item in m["campaign_rows"])
    max_leads = max(item["results"] for item in m["lead_ads"] if item["results"] > 0)

    google_campaign_table = table(
        ["Campanha", "Status", "Orc./dia", "Gasto", "Cliques", "CTR", "Conv.", "CPA", "Diagnostico"],
        [
            [
                esc(row["name"]),
                f"{esc(row['delivery'])}<small>{esc(row['reasons'])}</small>",
                br_money(row["budget"]),
                br_money(row["cost"]),
                br_int(row["clicks"]),
                br_pct(row["ctr"]),
                br_int(row["conversions"]),
                br_money(row["cpa"]),
                esc(
                    "barato, mas em aprendizado"
                    if "Performance Max" in row["name"]
                    else "caro / revisar"
                    if row["cpa"] and row["cpa"] >= 90
                    else "saudavel"
                    if row["cpa"] and row["cpa"] <= 40
                    else "monitorar"
                ),
            ]
            for row in g["campaign_rows"]
        ],
        [row_class(row["cpa"], 40, 90) for row in g["campaign_rows"]],
    )

    google_all_campaign_table = table(
        ["Campanha", "Status", "Gasto geral", "Cliques", "CTR", "Conv.", "CPA", "Leitura"],
        [
            [
                esc(row["name"]),
                f"{esc(row['delivery'])}<small>{esc(row['reasons'])}</small>",
                br_money(row["cost"]),
                br_int(row["clicks"]),
                br_pct(row["ctr"]),
                br_int(row["conversions"]),
                br_money(row["cpa"]),
                esc(
                    "historico eficiente"
                    if row["cpa"] and row["cpa"] <= 40
                    else "historico caro"
                    if row["cpa"] and row["cpa"] >= 90
                    else "historico em observacao"
                ),
            ]
            for row in g["campaign_all_rows"]
        ],
        [row_class(row["cpa"], 40, 90) for row in g["campaign_all_rows"]],
    )

    google_adgroup_table = table(
        ["Grupo", "Campanha", "Gasto", "Cliques", "CTR", "Conv.", "CPA", "Leitura"],
        [
            [
                esc(row["name"]),
                esc(row["campaign"]),
                br_money(row["cost"]),
                br_int(row["clicks"]),
                br_pct(row["ctr"]),
                br_int(row["conversions"]),
                br_money(row["cpa"]),
                esc(row["reasons"] or "sem alerta"),
            ]
            for row in g["adgroup_rows"]
        ],
        [row_class(row["cpa"], 45, 110) for row in g["adgroup_rows"]],
    )

    google_ads_table = table(
        ["Anuncio Google", "Grupo", "Gasto", "Cliques", "Conv.", "CPA", "Forca", "Status"],
        [
            [
                f"<strong>{esc(row['headline'])}</strong><small>{esc(row['headline2'])}</small>",
                esc(row["adgroup"]),
                br_money(row["cost"]),
                br_int(row["clicks"]),
                br_int(row["conversions"]),
                br_money(row["cpa"]),
                esc(row["strength"]),
                f"{esc(row['status'])}<small>{esc(row['reasons'])}</small>",
            ]
            for row in g["ad_rows"][:12]
        ],
        [row_class(row["cpa"], 45, 110) for row in g["ad_rows"][:12]],
    )

    keyword_table = table(
        ["Palavra-chave", "Campanha", "Gasto", "Cliques", "CTR", "Conv.", "CPA", "Acao"],
        [
            [
                f"<strong>{esc(row['keyword'])}</strong><small>{esc(row['match'])}</small>",
                esc(row["campaign"]),
                br_money(row["cost"]),
                br_int(row["clicks"]),
                br_pct(row["ctr"]),
                br_int(row["conversions"]),
                br_money(row["cpa"]),
                esc("escalar/defender" if row["conversions"] else "pausar, negativar ou isolar"),
            ]
            for row in g["keyword_rows"][:16]
        ],
        [row_class(row["cpa"], 45, 110) for row in g["keyword_rows"][:16]],
    )

    location_table = table(
        ["Localizacao", "Campanha", "Gasto", "Cliques", "Conv.", "CPA", "Leitura"],
        [
            [
                esc(row["location"]),
                esc(row["campaign"]),
                br_money(row["cost"]),
                br_int(row["clicks"]),
                br_int(row["conversions"]),
                br_money(row["cpa"]),
                esc("manter/expandir" if row["conversions"] else "reduzir se continuar sem converter"),
            ]
            for row in g["location_rows"][:14]
        ],
        [row_class(row["cpa"], 50, 120) for row in g["location_rows"][:14]],
    )

    meta_campaign_table = table(
        ["Campanha Meta", "Papel", "Orc./dia", "Gasto", "Resultado", "Custo", "Cliques", "LP", "Leitura"],
        [
            [
                esc(row["name"]),
                esc("lead" if "lead" in row["indicator"] else "aquecimento"),
                br_money(row["budget"]),
                br_money(row["spend"]),
                br_int(row["results"]),
                br_money(row["cpa"]),
                br_int(row["link_clicks"] or row["all_clicks"]),
                br_int(row["lp"]),
                esc("entra na conta de captacao" if "lead" in row["indicator"] else "nao contar como lead"),
            ]
            for row in m["campaign_rows"]
        ],
        ["good" if "lead" in row["indicator"] else "" for row in m["campaign_rows"]],
    )

    meta_adset_table = table(
        ["Conjunto", "Inicio", "Gasto", "Resultados", "Custo", "CTR", "LP", "Leitura"],
        [
            [
                esc(row["name"]),
                esc(row["start"]),
                br_money(row["spend"]),
                br_int(row["results"]),
                br_money(row["cpa"]),
                br_pct(row["ctr"]),
                br_int(row["lp"]),
                esc("novo pos-ajuste" if str(row["start"]).startswith("2026-07-06") else "base anterior / copia"),
            ]
            for row in m["adset_rows"]
        ],
        [row_class(row["cpa"], 2.5, 5) for row in m["adset_rows"]],
    )

    meta_ads_table = table(
        ["Criativo Meta", "Gasto", "Leads", "CPL", "Cliques", "LP", "Qualidade", "Leitura"],
        [
            [
                f"<strong>{esc(row['name'])}</strong><small>{esc(row['status'])}</small>",
                br_money(row["spend"]),
                br_int(row["results"]),
                br_money(row["cpa"]),
                br_int(row["link_clicks"]),
                br_int(row["lp"]),
                esc(row["quality"] or "-"),
                esc("volume" if row["results"] >= 50 else "teste baixo volume"),
            ]
            for row in m["lead_ads"][:14]
        ],
        [row_class(row["cpa"], 2.5, 5) for row in m["lead_ads"][:14]],
    )

    campaign_bars = "".join(
        bar(row["name"], row["cost"], max_campaign_cost, "#b58a32", br_money(row["cost"]))
        for row in g["campaign_rows"]
    )
    meta_bars = "".join(
        bar(row["name"], row["spend"], max_meta_spend, "#0e8f62", br_money(row["spend"]))
        for row in m["campaign_rows"]
    )
    creative_bars = "".join(
        bar(row["name"], row["results"], max_leads, "#d7b44a", br_int(row["results"]))
        for row in m["lead_ads"]
        if row["results"] > 0
    )

    html_doc = f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{CLIENT_NAME} - Relatorio Google + Meta 14/07/2026</title>
<style>
:root{{--bg:#f4efe7;--paper:#fffaf2;--ink:#17120d;--muted:#746a60;--line:#e3d4bd;--gold:#b58a32;--gold2:#f4d98d;--green:#0e8f62;--red:#b42318;--blue:#1d4ed8;--dark:#15110d}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,Segoe UI,Arial,sans-serif;line-height:1.55;font-size:14px}}.shell{{max-width:none;margin:0;background:var(--bg)}}header{{padding:58px 52px 52px;background:radial-gradient(circle at 74% 18%,rgba(244,217,141,.46),transparent 29%),linear-gradient(135deg,#100d0a,#312217 54%,#80582d);color:#fff;position:relative;overflow:hidden}}header:after{{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:54px 54px;opacity:.55}}header>*{{position:relative;z-index:1}}.tag{{display:inline-block;background:var(--gold2);color:#17120d;border-radius:999px;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;margin-bottom:22px}}h1{{font-size:clamp(42px,6.5vw,86px);line-height:.92;letter-spacing:-.06em;margin:0 0 20px;max-width:1080px}}h1 span{{color:var(--gold2)}}.lead{{max-width:980px;color:rgba(255,255,255,.78);font-size:17px;margin:0 0 28px}}.hero-grid,.grid-4{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}}.grid-3{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}}.grid-2{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}main{{max-width:1320px;margin:auto;padding:34px 24px}}section{{margin:0 0 40px}}.section-head{{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:14px;margin-bottom:18px}}.num{{width:34px;height:34px;border-radius:11px;background:#17120d;color:white;display:grid;place-items:center;font-weight:950;flex:0 0 auto}}h2{{font-size:24px;font-weight:950;letter-spacing:-.035em;margin:0;color:var(--ink)}}.sub{{font-size:12px;color:var(--muted);max-width:940px}}.kpi,.card{{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 1px 7px rgba(0,0,0,.04);min-width:0}}header .kpi{{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);box-shadow:none}}.kpi{{border-top:4px solid var(--gold)}}.kpi.good{{border-top-color:var(--green)}}.kpi.bad{{border-top-color:var(--red)}}.kpi span{{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:950;margin-bottom:6px}}header .kpi span{{color:rgba(255,255,255,.55)}}.kpi strong{{display:block;font-size:28px;letter-spacing:-.045em;color:var(--ink)}}header .kpi strong{{color:var(--gold2)}}.kpi small{{color:var(--muted)}}header .kpi small{{color:rgba(255,255,255,.66)}}.card h3{{margin:0 0 12px;color:var(--ink)}}.table-wrap{{overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:18px;max-width:100%}}table{{width:100%;border-collapse:collapse;min-width:920px}}th{{background:#17120d;color:rgba(255,255,255,.78);font-size:10px;letter-spacing:.07em;text-transform:uppercase;text-align:left;padding:10px}}td{{padding:10px;border-bottom:1px solid #eadcc8;vertical-align:top;color:#42372e}}td small{{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em;margin-top:3px}}tr.good td{{background:#ecfdf5}}tr.bad td{{background:#fff0f0}}.bar-row{{display:grid;grid-template-columns:minmax(190px,280px) 1fr 92px;gap:12px;align-items:center;margin:10px 0}}.bar-row span{{font-weight:800;font-size:12px;color:var(--ink)}}.bar-row div{{height:12px;background:#ede0cf;border-radius:999px;overflow:hidden}}.bar-row i{{display:block;height:100%;border-radius:999px}}.bar-row b{{text-align:right;color:var(--ink);font-size:12px}}.callout{{background:#17120d;color:rgba(255,255,255,.78);border-radius:24px;padding:22px;border:1px solid rgba(255,255,255,.1)}}.callout strong{{color:var(--gold2)}}.pill{{display:inline-flex;border-radius:999px;background:#17120d;color:#f4d98d;font-size:10px;text-transform:uppercase;letter-spacing:.09em;font-weight:900;padding:6px 9px;margin:0 6px 6px 0}}.split-bar{{height:24px;border-radius:999px;overflow:hidden;background:#eadcc9;display:flex;margin:12px 0}}.split-bar i{{display:block;height:100%}}.timeline{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}}.step{{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px}}.step b{{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:99px;background:#17120d;color:var(--gold2);margin-bottom:10px}}.step h3{{font-size:15px;margin:0 0 8px;color:var(--ink)}}.step p{{margin:0;color:var(--muted);font-size:13px}}footer{{background:#17120d;color:rgba(255,255,255,.58);text-align:center;padding:18px;font-size:11px}}@media(max-width:1100px){{.grid-4,.hero-grid,.grid-3,.grid-2,.timeline{{grid-template-columns:1fr 1fr}}h1{{font-size:48px}}}}@media(max-width:700px){{header{{padding:42px 20px}}main{{padding:22px 12px}}.grid-4,.hero-grid,.grid-3,.grid-2,.timeline{{grid-template-columns:1fr}}.bar-row{{grid-template-columns:1fr}}table{{min-width:760px}}}}
</style>
</head>
<body><div class="shell">
<header>
  <div class="tag">Luminus Reports / situacao critica</div>
  <h1>{CLIENT_NAME} <span>Google + Meta completo</span></h1>
  <p class="lead">Relatorio com dois recortes de Google Ads: 01/07 a 14/07 e historico geral desde 17/06. Meta Ads permanece no recorte geral da fonte, de 29/06 a 14/07. A leitura separa demanda ativa, captacao paga, aquecimento e os ajustes operacionais que explicam custo alto, aprendizado da PMAX e correcao do publico de preenchimento/PRX.</p>
  <div class="hero-grid">
      <div class="kpi"><span>Gasto total lido</span><strong>{br_money(combined_spend)}</strong><small>Google 01-14 + Meta geral, sem imposto</small></div>
    <div class="kpi"><span>Total real estimado</span><strong>{br_money(combined_real)}</strong><small>inclui 12,5% sobre Meta</small></div>
    <div class="kpi good"><span>Acoes rastreadas</span><strong>{br_int(combined_actions)}</strong><small>{br_int(g['conversions'])} Google + {br_int(m['leads'])} Meta leads</small></div>
    <div class="kpi bad"><span>Ponto critico</span><strong>{br_money(g['search_cpa'])}</strong><small>CPA medio Search; Meta mede lead mais frio</small></div>
  </div>
</header>
<main>
  <section>
    <div class="section-head"><div class="num">1</div><div><h2>Orcamento x gasto</h2><div class="sub">Google e Meta tem janelas diferentes nas fontes. Por isso o pacing abaixo mostra media diaria real contra o orcamento ativo informado em cada plataforma.</div></div></div>
    <div class="grid-4">
      <div class="kpi"><span>Google orcamento ativo</span><strong>{br_money(g['active_daily_budget'])}/dia</strong><small>esperado em 14 dias: {br_money(google_expected)}</small></div>
      <div class="kpi"><span>Google gasto</span><strong>{br_money(g['cost'])}</strong><small>{br_pct(pct(g['cost'], google_expected))} do potencial do periodo</small></div>
      <div class="kpi"><span>Meta orcamento ativo</span><strong>{br_money(m['active_daily_budget'])}/dia</strong><small>esperado em 16 dias: {br_money(meta_expected)}</small></div>
      <div class="kpi"><span>Meta gasto</span><strong>{br_money(m['spend'])}</strong><small>{br_pct(pct(m['spend'], meta_expected))} do potencial do periodo</small></div>
    </div>
    <div class="grid-2" style="margin-top:16px">
      <div class="card"><h3>Gasto por campanha Google</h3>{campaign_bars}</div>
      <div class="card"><h3>Gasto por campanha Meta</h3>{meta_bars}</div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">2</div><div><h2>Google Ads separado</h2><div class="sub">Google e demanda ativa. Aqui o KPI principal e conversao de clique para WhatsApp/formulario. Meta nao entra nesta tabela.</div></div></div>
    <div class="grid-4">
      <div class="kpi"><span>Gasto Google</span><strong>{br_money(g['cost'])}</strong><small>{br_money(g['cpc'])} CPC medio</small></div>
      <div class="kpi"><span>Cliques</span><strong>{br_int(g['clicks'])}</strong><small>CTR {br_pct(g['ctr'])}</small></div>
      <div class="kpi good"><span>Conversoes</span><strong>{br_int(g['conversions'])}</strong><small>taxa {br_pct(pct(g['conversions'], g['clicks']))}</small></div>
      <div class="kpi bad"><span>CPA medio</span><strong>{br_money(g['cpa'])}</strong><small>Search: {br_money(g['search_cpa'])}</small></div>
    </div>
    <div style="margin-top:16px">{google_campaign_table}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">3</div><div><h2>Google: grupos, anuncios e gatilhos</h2><div class="sub">Os gatilhos mais claros hoje sao: termo de preco/valor, busca de procedimento, busca de marca e conteudo educativo de como funciona. O problema e equilibrar intencao com custo.</div></div></div>
    <div class="grid-2">
      <div class="callout"><strong>Gatilhos que funcionam:</strong><br>1. "Como funciona" no preenchimento tende a educar e converter melhor.<br>2. "Valor/preco" gera demanda quente, mas sobe CPC e exige pagina muito objetiva.<br>3. Marca converte bem, mas nao escala sozinha.<br>4. Protese tem ticket/intencao maior, mas paga mais caro por clique e precisa filtrar decisao real.</div>
      <div class="callout"><strong>O que melhorar:</strong><br>Separar PRX/preenchimento por recorte geografico correto; revisar extensoes, sitelinks e politicas; manter Disfuncao pausada ate reestruturar termos/pagina; PMAX rodar 48-72h apos correcao antes de conclusao.</div>
    </div>
    <div class="card" style="margin-top:16px"><h3>Observacao sobre PMAX</h3><p>A PMAX aparece com {br_money(pmax.get('cost', 0))}, {br_int(pmax.get('conversions', 0))} conversoes e CPA de {br_money(pmax.get('cpa'))}. Como ela entrou ontem, estava configurada de forma errada e ja foi ajustada, a leitura correta e tratar como <strong>campanha em aprendizado</strong>. Ela nao deve ser usada ainda como prova final de eficiencia, nem como motivo para escalar ou cortar de forma agressiva.</p></div>
    <div style="margin-top:16px">{google_adgroup_table}</div>
    <div style="margin-top:16px">{google_ads_table}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">4</div><div><h2>Google geral desde 17/06</h2><div class="sub">Este bloco usa o export All time do Google Ads. Ele mostra o historico desde o inicio da conta/campanhas, separado do recorte mensal de julho.</div></div></div>
    <div class="grid-4">
      <div class="kpi"><span>Gasto Google geral</span><strong>{br_money(g['all_cost'])}</strong><small>desde 17/06</small></div>
      <div class="kpi"><span>Cliques gerais</span><strong>{br_int(g['all_clicks'])}</strong><small>CTR {br_pct(g['all_ctr'])}</small></div>
      <div class="kpi good"><span>Conversoes gerais</span><strong>{br_int(g['all_conversions'])}</strong><small>taxa {br_pct(pct(g['all_conversions'], g['all_clicks']))}</small></div>
      <div class="kpi"><span>CPA geral</span><strong>{br_money(g['all_cpa'])}</strong><small>CPC medio {br_money(g['all_cpc'])}</small></div>
    </div>
    <div style="margin-top:16px">{google_all_campaign_table}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">5</div><div><h2>Google: palavras-chave e localizacao</h2><div class="sub">A tabela ajuda a decidir o que defender, isolar, pausar ou negativar. Localizacao entra como controle porque o problema reportado do PRX foi segmentacao abrindo fora do recorte correto.</div></div></div>
    <div class="grid-2">
      <div>{keyword_table}</div>
      <div>{location_table}</div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">6</div><div><h2>Meta Ads separado</h2><div class="sub">Meta esta no recorte geral da fonte, de 29/06 a 14/07. Meta gera volume barato, mas nao pode ser comparado diretamente com conversao Google. Engajamento nao conta como lead; serve para aquecimento e prova de criativo.</div></div></div>
    <div class="grid-4">
      <div class="kpi"><span>Gasto Meta</span><strong>{br_money(m['spend'])}</strong><small>com imposto: {br_money(m['spend_with_tax'])}</small></div>
      <div class="kpi good"><span>Leads Meta</span><strong>{br_int(m['leads'])}</strong><small>CPL {br_money(m['cpl'])}</small></div>
      <div class="kpi"><span>LP views</span><strong>{br_int(m['lp'])}</strong><small>Lead/LP {br_pct(m['lead_lp_rate'])}</small></div>
      <div class="kpi"><span>Aquecimento</span><strong>{br_int(m['engagements'])}</strong><small>{br_money(m['engagement_spend'])} investidos</small></div>
    </div>
    <div style="margin-top:16px">{meta_campaign_table}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">7</div><div><h2>Meta: publicos e criativos</h2><div class="sub">A leitura abaixo mostra onde o lead esta vindo e quais criativos carregam volume. O novo anuncio de engajamento fica fora da conta de leads.</div></div></div>
    <div class="grid-2">
      <div>{meta_adset_table}</div>
      <div class="card"><h3>Leads por criativo Meta</h3>{creative_bars}</div>
    </div>
    <div style="margin-top:16px">{meta_ads_table}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">8</div><div><h2>Diagnostico operacional</h2><div class="sub">A conta nao esta cara por um unico motivo. O custo vem da combinacao entre busca medica de alta intencao, politicas/restricoes, campanha nova em aprendizado, ajuste geografico recente e Meta entregando volume que ainda precisa ser qualificado.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>Por que esta caro no Google?</h3><p>Search concentra {br_money(g['search_cost'])} e {br_int(g['search_conversions'])} conversoes, com CPA de {br_money(g['search_cpa'])}. Os termos de protese/preenchimento sao caros por serem fundo de funil, sensiveis e com concorrencia medica. A campanha <strong>Preenchimento - Estetico</strong> esta em {br_money(next(row['cpa'] for row in g['campaign_rows'] if 'Estético' in row['name']))} por conversao, sinal claro de desalinhamento entre busca, anuncio, pagina e/ou publico.</p></div>
      <div class="card"><h3>PRX / Preenchimento</h3><p>O ajuste principal e a campanha de preenchimento/PRX. O publico estava abrindo para fora do recorte correto do Rio de Janeiro; isso contamina custo, clique e qualidade. O ajuste correto e travar geografia por raio/localidade, separar Barra/Niteroi quando necessario e medir conversao por local antes de subir verba.</p></div>
      <div class="card"><h3>Meta: volume sem qualidade validada</h3><p>Meta entrega {br_int(m['leads'])} leads com CPL de {br_money(m['cpl'])}, mas esse numero ainda precisa ser cruzado com lead qualificado. O risco e otimizar so para lead barato e aumentar volume de contato frio.</p></div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">9</div><div><h2>Plano de correcao</h2><div class="sub">Sequencia recomendada para baixar custo sem perder aprendizado.</div></div></div>
    <div class="timeline">
      <div class="step"><b>01</b><h3>Corrigir PRX</h3><p>Travamento geografico por RJ correto, Barra/Niteroi separados se necessario e exclusao de raio ruim. Sem isso o custo fica contaminado.</p></div>
      <div class="step"><b>02</b><h3>Revisar Search caro</h3><p>Preenchimento Estetico e Protese precisam de termos negativos, anuncios mais alinhados e pagina com CTA direto por intencao.</p></div>
      <div class="step"><b>03</b><h3>PMAX em quarentena</h3><p>Como foi ajustada ontem, avaliar em janela minima de 48-72h. Nao cortar nem escalar so pelo CPA inicial.</p></div>
      <div class="step"><b>04</b><h3>Separar qualidade</h3><p>Meta entrega volume barato; agora precisa cruzar lead qualificado por criativo/conjunto para nao otimizar so CPL.</p></div>
      <div class="step"><b>05</b><h3>Resolver politicas</h3><p>Varios anuncios aparecem limitados/reprovados. Isso reduz leilao disponivel, trava entrega e pode encarecer o clique.</p></div>
      <div class="step"><b>06</b><h3>Gatilhos de copy</h3><p>Duplicar linhas de "como funciona", "valor com clareza" e "especialista no RJ", sem promessas agressivas que ativem restricao.</p></div>
      <div class="step"><b>07</b><h3>Rotina diaria</h3><p>Acompanhar gasto, CPA, termos, localizacao e leads qualificados todo dia ate estabilizar. O momento pede controle fino.</p></div>
      <div class="step"><b>08</b><h3>Proxima decisao</h3><p>Se Google Search ficar acima de {br_money(g['search_cpa'])} com baixa qualificacao, reduzir termo amplo e concentrar no que gera WhatsApp real.</p></div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">10</div><div><h2>Fontes usadas</h2><div class="sub">Todos os arquivos da pasta fontes de 14/07 foram considerados: Campaign, Ad Group, Ad, Search Keyword, Location, google.txt e exports Meta de campanhas, conjuntos e anuncios.</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Google</h3><span class="pill">Campaign report</span><span class="pill">Ad group report</span><span class="pill">Ad report</span><span class="pill">Search keyword report</span><span class="pill">Location report</span><span class="pill">google.txt</span></div>
      <div class="card"><h3>Meta</h3><span class="pill">Campanhas</span><span class="pill">Conjuntos</span><span class="pill">Anuncios</span><span class="pill">Aquecimento separado</span><span class="pill">Lead pixel separado</span></div>
    </div>
  </section>
</main>
<footer>Relatorio gerado pela Luminus em 14/07/2026 - Google e Meta tratados separadamente.</footer>
</div></body></html>"""
    return html_doc


def render_keywords_page(g: dict) -> str:
    keyword_rows = g["keyword_rows"]
    rows = [
        [
            f"<strong>{esc(row['keyword'])}</strong><small>{esc(row['match'])}</small>",
            esc(row["campaign"]),
            esc(row["adgroup"]),
            br_money(row["cost"]),
            br_int(row["clicks"]),
            br_pct(row["ctr"]),
            br_int(row["conversions"]),
            br_money(row["cpa"]),
            esc("manter" if row["conversions"] else "revisar/negativar"),
        ]
        for row in keyword_rows
    ]
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Palavras-chave - {CLIENT_NAME}</title><style>body{{margin:0;background:#f4efe7;color:#17120d;font-family:Inter,Segoe UI,Arial,sans-serif}}main{{max-width:1180px;margin:auto;padding:38px 18px}}h1{{font-size:48px;letter-spacing:-.05em;margin:0 0 8px}}p{{color:#746a60}}.table-wrap{{overflow:auto;background:#fffaf2;border:1px solid #e3d4bd;border-radius:18px}}table{{width:100%;border-collapse:collapse;min-width:980px}}th{{background:#17120d;color:#f4d98d;text-align:left;padding:10px;font-size:10px;text-transform:uppercase;letter-spacing:.08em}}td{{padding:10px;border-bottom:1px solid #eadcc8;color:#42372e}}td small{{display:block;color:#746a60;font-size:10px;text-transform:uppercase;margin-top:3px}}footer{{padding:18px;text-align:center;color:#746a60}}</style></head><body><main><h1>Palavras-chave e desperdicio</h1><p>Recorte Google Ads de 01/07 a 14/07. Acoes sugeridas pela combinacao de gasto, cliques e conversoes.</p>{table(['Palavra-chave','Campanha','Grupo','Gasto','Cliques','CTR','Conv.','CPA','Acao'], rows)}</main><footer>Luminus Reports - {REPORT_DATE}</footer></body></html>"""


def write_outputs() -> None:
    g = google_data()
    m = meta_data()
    html_main = render_report(g, m)
    html_keywords = render_keywords_page(g)

    for directory in (PRIVATE_REPORT, PUBLIC_REPORT):
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "index.html").write_text(html_main, encoding="utf-8")
        (directory / "palavras-chave.html").write_text(html_keywords, encoding="utf-8")

    manifest = {
        "slug": SLUG,
        "client": CLIENT_NAME,
        "title": "Relatorio Dr. Guilherme Braga - Google + Meta - 14/07/2026",
        "period": "Google: 01/07/2026 a 14/07/2026; Meta: 29/06/2026 a 14/07/2026",
        "reportDate": REPORT_DATE,
        "primaryReport": "relatorio/index.html",
        "publication": {
            "status": "local",
            "domain": f"https://grupoluminus.com.br/r/{SLUG}",
        },
        "notes": "Relatorio completo com Google e Meta separados, PMAX em aprendizado, ajuste de publico PRX/preenchimento e diagnostico de custo.",
    }
    for directory in (PRIVATE_DIR, PUBLIC_DIR):
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    briefing = f"""# Briefing IA - Relatorio Luminus

- Cliente: {CLIENT_NAME}
- Periodo Google: 01/07/2026 a 14/07/2026
- Periodo Meta: 29/06/2026 a 14/07/2026
- Data do relatorio: {REPORT_DATE}
- Slug publico: {SLUG}
- URL final: /r/{SLUG}

## Leitura central

Separar Google e Facebook/Meta. Google mede demanda ativa e conversoes de WhatsApp. Meta mede captacao via pixel lead e aquecimento, sem contar post engagement como lead.

## Observacoes operacionais

- PMAX entrou ontem, estava errada e ja foi ajustada. Tratar como experimento em aprendizado.
- Preenchimento/PRX estava com publico/geografia errada, abrindo fora do recorte correto. Ajustar antes de escalar.
- Explicar custo alto por concorrencia em busca medica, politicas/restricoes, CPA alto em Search e qualidade ainda nao validada dos leads Meta.
"""
    (PRIVATE_DIR / "briefing-ia.md").write_text(briefing, encoding="utf-8")


if __name__ == "__main__":
    write_outputs()
    print(f"Relatorio gerado em {PUBLIC_REPORT / 'index.html'}")
