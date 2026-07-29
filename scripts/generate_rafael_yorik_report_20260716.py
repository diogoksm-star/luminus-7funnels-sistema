from __future__ import annotations

import html
import json
import math
import re
import shutil
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
REPORT_DATE = "2026-07-16"
CLIENT = "rafael-yorik"
CLIENT_NAME = "Rafael Yorik"
PRIVATE_DIR = ROOT / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
FONTES = PRIVATE_DIR / "fontes"
PRIVATE_REPORT = PRIVATE_DIR / "relatorio"
PUBLIC_REPORT = PUBLIC_DIR / "relatorio"
SLUG = f"{CLIENT}-{REPORT_DATE}"


def n(value, default: float = 0.0) -> float:
    if value is None or pd.isna(value):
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


def br_pct(value: float | None) -> str:
    if value is None or math.isnan(value):
        return "-"
    return f"{value:.2f}%".replace(".", ",")


def pct(num: float, den: float) -> float | None:
    return (num / den * 100) if den else None


def clean_text(value) -> str:
    text = "" if value is None or pd.isna(value) else str(value)
    if text.strip().lower() in {"nan", "nat", "none", "null"}:
        return ""
    replacements = {
        "�": "ç",
        "negçcio": "negócio",
        "vocç": "você",
        "mçs": "mês",
        "audiçncia": "audiência",
        "Pontuaçço": "Pontuação",
        "lançamento": "lançamento",
        "Lan�amento": "Lançamento",
        "Indica��o": "Indicação",
        "Conte�do": "Conteúdo",
        "Tr�fego": "Tráfego",
        "N�o": "Não",
        "previsibilidade": "previsibilidade",
        "M�dico": "Médico",
        "m�dicos": "médicos",
        "est�ticos": "estéticos",
        "Estrat�gia": "Estratégia",
        "Gon�alves": "Gonçalves",
        "Jo�o": "João",
        "Audi�ncia": "Audiência",
        "J�": "Já",
        "v�rias": "várias",
        "n�o": "não",
        "Voc�": "Você",
        "algu�m": "alguém",
        "execu��o": "execução",
        "Prospec��o": "Prospecção",
        "RegiÃ•es": "Regiões",
        "REGIÃ•ES": "REGIÕES",
    }
    for old, new in replacements.items():
        text = text.replace(old, new)
    return re.sub(r"\s+", " ", text).strip()


def esc(value) -> str:
    return html.escape(clean_text(value))


def find_file(token: str) -> Path:
    for path in sorted(FONTES.glob("*.xlsx")):
        if token.lower() in path.name.lower():
            return path
    raise FileNotFoundError(token)


def read_xlsx(token: str) -> pd.DataFrame:
    return pd.read_excel(find_file(token))


def col(df: pd.DataFrame, index: int) -> str:
    return list(df.columns)[index]


def normalize_ad_code(value: str) -> str:
    value = clean_text(value).upper().strip()
    if not value:
        return ""
    value = value.replace("ABERTO ", "")
    value = value.replace(" ", "")
    value = value.replace("VD0", "VD")
    value = value.replace("VD", "VD")
    value = value.replace("M", "-M") if "-M" not in value and "M" in value else value
    value = value.replace("--", "-")
    return value


def short_campaign(value: str) -> str:
    value = clean_text(value)
    match = re.search(r"\[(V\d+)\]", value)
    return match.group(1) if match else value


def row_metric(row: pd.Series, mapping: dict[str, str], name_key: str = "name") -> dict:
    spend = n(row[mapping["spend"]])
    results = n(row[mapping["results"]])
    clicks = n(row[mapping["clicks"]])
    impressions = n(row[mapping["impressions"]])
    lp = n(row[mapping["lp"]])
    return {
        "name": clean_text(row[mapping[name_key]]),
        "code": normalize_ad_code(str(row[mapping[name_key]])),
        "status": clean_text(row.get(mapping.get("status", ""), "")) if mapping.get("status") else "",
        "indicator": clean_text(row.get(mapping.get("indicator", ""), "")) if mapping.get("indicator") else "",
        "results": results,
        "spend": spend,
        "impressions": impressions,
        "clicks": clicks,
        "lp": lp,
        "ctr": pct(clicks, impressions),
        "cpc": spend / clicks if clicks else None,
        "cpa": spend / results if results else None,
        "lp_rate": pct(lp, clicks),
    }


def summarize_rows(rows: list[dict]) -> dict:
    spend = sum(row["spend"] for row in rows)
    results = sum(row["results"] for row in rows)
    clicks = sum(row["clicks"] for row in rows)
    impressions = sum(row["impressions"] for row in rows)
    lp = sum(row["lp"] for row in rows)
    return {
        "rows": sorted(rows, key=lambda item: (item["results"], item["spend"], item["clicks"]), reverse=True),
        "spend": spend,
        "results": results,
        "clicks": clicks,
        "impressions": impressions,
        "lp": lp,
        "ctr": pct(clicks, impressions),
        "cpc": spend / clicks if clicks else None,
        "cpa": spend / results if results else None,
        "lp_rate": pct(lp, clicks),
    }


def meta_data() -> dict:
    campaigns = read_xlsx("Campanhas")
    adsets = read_xlsx("Conjuntos")
    ads = read_xlsx("Anúncios")

    campaign_map = {
        "name": col(campaigns, 2),
        "status": col(campaigns, 3),
        "indicator": col(campaigns, 6),
        "results": col(campaigns, 5),
        "spend": col(campaigns, 12),
        "impressions": col(campaigns, 14),
        "clicks": col(campaigns, 16),
        "lp": col(campaigns, 23),
    }
    adset_map = {
        "name": col(adsets, 2),
        "status": col(adsets, 3),
        "indicator": col(adsets, 6),
        "results": col(adsets, 5),
        "spend": col(adsets, 12),
        "impressions": col(adsets, 15),
        "clicks": col(adsets, 17),
        "lp": col(adsets, 24),
    }
    ads_map = {
        "name": col(ads, 2),
        "status": col(ads, 3),
        "indicator": col(ads, 6),
        "results": col(ads, 5),
        "spend": col(ads, 12),
        "impressions": col(ads, 17),
        "clicks": col(ads, 19),
        "lp": col(ads, 26),
    }
    campaign_rows = [row_metric(row, campaign_map) for _, row in campaigns.iterrows()]
    for row in campaign_rows:
        row["campaign_short"] = short_campaign(row["name"])
    adset_rows = [row_metric(row, adset_map) for _, row in adsets.iterrows()]
    ad_rows = [row_metric(row, ads_map) for _, row in ads.iterrows()]
    return {
        "campaigns": summarize_rows(campaign_rows),
        "adsets": summarize_rows(adset_rows),
        "ads": summarize_rows(ad_rows),
        "campaign_rows": campaign_rows,
        "adset_rows": adset_rows,
        "ad_rows": ad_rows,
    }


def forms_data(meta: dict) -> dict:
    forms = read_xlsx("cashsprint")
    columns = list(forms.columns)
    name_col = columns[0]
    business_col = columns[3]
    revenue_col = columns[5]
    base_col = columns[7]
    blocker_col = columns[8]
    commercial_col = columns[9]
    commitment_col = columns[10]
    score_col = columns[11]
    date_col = columns[12]
    campaign_col = columns[16]
    content_col = columns[18]

    ad_by_code = {row["code"]: row for row in meta["ad_rows"]}
    adset_by_code = {normalize_ad_code(row["name"]): row for row in meta["adset_rows"]}

    leads = []
    for _, raw in forms.iterrows():
        code = normalize_ad_code(str(raw.get(campaign_col, "")))
        ad = ad_by_code.get(code)
        adset_code = re.sub(r"-M\d+$", "", code)
        adset = adset_by_code.get(adset_code)
        score = n(raw.get(score_col))
        name = clean_text(raw.get(name_col))
        business = clean_text(raw.get(business_col))
        revenue = clean_text(raw.get(revenue_col))
        base = clean_text(raw.get(base_col))
        blocker = clean_text(raw.get(blocker_col))
        commercial = clean_text(raw.get(commercial_col))
        commitment = clean_text(raw.get(commitment_col))
        has_context = bool(business and revenue and business.lower() not in {"nan", ".", "vo"})
        suspicious = (
            not has_context
            or name in {"", ".", "e"}
            or score == 0
            or "não gosto" in commitment.lower()
            or "sobrar tempo" in commitment.lower()
        )
        leads.append(
            {
                "name": name,
                "business": business,
                "revenue": revenue,
                "base": base,
                "blocker": blocker,
                "commercial": commercial,
                "commitment": commitment,
                "score": score,
                "date": clean_text(raw.get(date_col)),
                "code": code,
                "campaign": clean_text(raw.get(campaign_col)),
                "placement": clean_text(raw.get(content_col)),
                "meta_spend": ad["spend"] if ad else 0,
                "meta_clicks": ad["clicks"] if ad else 0,
                "meta_lp": ad["lp"] if ad else 0,
                "adset": adset["name"] if adset else adset_code,
                "suspicious": suspicious,
                "has_context": has_context,
            }
        )

    attributed = [lead for lead in leads if lead["campaign"]]
    complete = [lead for lead in leads if lead["has_context"]]
    apparent_good = sorted(
        leads,
        key=lambda item: (
            item["has_context"],
            item["score"],
            "superior" in item["revenue"].lower(),
            "r$40" in item["revenue"].lower(),
            not item["suspicious"],
        ),
        reverse=True,
    )

    by_ad = {}
    for lead in attributed:
        item = by_ad.setdefault(
            lead["code"],
            {"code": lead["code"], "leads": 0, "qualified": 0, "score_sum": 0.0, "names": [], "placements": {}, "meta": ad_by_code.get(lead["code"])},
        )
        item["leads"] += 1
        item["qualified"] += 1 if lead["has_context"] and not lead["suspicious"] else 0
        item["score_sum"] += lead["score"]
        item["names"].append(lead["name"])
        item["placements"][lead["placement"]] = item["placements"].get(lead["placement"], 0) + 1
    for item in by_ad.values():
        item["avg_score"] = item["score_sum"] / item["leads"] if item["leads"] else 0
        meta_row = item["meta"] or {}
        item["spend"] = meta_row.get("spend", 0)
        item["cpl_respondi"] = item["spend"] / item["leads"] if item["leads"] else None
        item["clicks"] = meta_row.get("clicks", 0)
        item["lp"] = meta_row.get("lp", 0)

    by_block = {}
    for lead in attributed:
        block = re.sub(r"-M\d+$", "", lead["code"])
        item = by_block.setdefault(block, {"block": block, "leads": 0, "qualified": 0, "score_sum": 0.0, "placements": {}, "meta": adset_by_code.get(block)})
        item["leads"] += 1
        item["qualified"] += 1 if lead["has_context"] and not lead["suspicious"] else 0
        item["score_sum"] += lead["score"]
        item["placements"][lead["placement"]] = item["placements"].get(lead["placement"], 0) + 1
    for item in by_block.values():
        item["avg_score"] = item["score_sum"] / item["leads"] if item["leads"] else 0
        meta_row = item["meta"] or {}
        item["spend"] = meta_row.get("spend", 0)
        item["cpl_respondi"] = item["spend"] / item["leads"] if item["leads"] else None
        item["clicks"] = meta_row.get("clicks", 0)
        item["lp"] = meta_row.get("lp", 0)

    return {
        "leads": leads,
        "attributed": attributed,
        "complete": complete,
        "apparent_good": apparent_good,
        "by_ad": sorted(by_ad.values(), key=lambda item: (item["leads"], item["qualified"], item["avg_score"]), reverse=True),
        "by_block": sorted(by_block.values(), key=lambda item: (item["leads"], item["qualified"], item["avg_score"]), reverse=True),
        "placements": forms[content_col].fillna("Sem UTM").astype(str).value_counts().to_dict(),
        "total": len(leads),
        "attributed_total": len(attributed),
        "complete_total": len(complete),
        "suspicious_total": sum(1 for lead in leads if lead["suspicious"]),
    }


def kpi(label: str, value: str, note: str = "", cls: str = "") -> str:
    return f"<div class='kpi {cls}'><span>{esc(label)}</span><strong>{esc(value)}</strong><small>{esc(note)}</small></div>"


def table(headers: list[str], rows: list[list[str]], classes: list[str] | None = None) -> str:
    classes = classes or ["" for _ in rows]
    head = "".join(f"<th>{esc(header)}</th>" for header in headers)
    body = []
    for i, row in enumerate(rows):
        body.append(f"<tr class='{classes[i]}'>" + "".join(f"<td>{cell}</td>" for cell in row) + "</tr>")
    return f"<div class='table-wrap'><table><thead><tr>{head}</tr></thead><tbody>{''.join(body)}</tbody></table></div>"


def bar(label: str, value: float, max_value: float, value_label: str, color: str = "#1d6fb8") -> str:
    width = 0 if not max_value else min(100, value / max_value * 100)
    return f"<div class='bar-row'><span>{esc(label)}</span><div><i style='width:{width:.1f}%;background:{color}'></i></div><b>{esc(value_label)}</b></div>"


def row_class_from_cpa(value: float | None, good: float, bad: float) -> str:
    if value is None:
        return ""
    if value <= good:
        return "good"
    if value >= bad:
        return "bad"
    return "warn"


def render_report(meta: dict, forms: dict) -> str:
    campaigns = meta["campaigns"]
    adsets = meta["adsets"]
    ads = meta["ads"]
    meta_results = campaigns["results"]
    form_total = forms["total"]
    attributed_total = forms["attributed_total"]
    complete_total = forms["complete_total"]
    cpl_form_total = campaigns["spend"] / form_total if form_total else None
    cpl_form_attributed = campaigns["spend"] / attributed_total if attributed_total else None
    cpl_context = campaigns["spend"] / complete_total if complete_total else None
    max_campaign_spend = max([row["spend"] for row in campaigns["rows"]] + [1])
    max_ad_leads = max([item["leads"] for item in forms["by_ad"]] + [1])
    best_ad = forms["by_ad"][0] if forms["by_ad"] else None
    best_block = forms["by_block"][0] if forms["by_block"] else None

    campaign_rows = []
    campaign_classes = []
    for row in campaigns["rows"]:
        campaign_rows.append(
            [
                f"<strong>{esc(row['name'])}</strong>",
                esc(row["status"]),
                br_money(row["spend"]),
                br_int(row["results"]),
                br_money(row["cpa"]),
                br_int(row["clicks"]),
                br_pct(row["ctr"]),
                br_int(row["lp"]),
                br_pct(row["lp_rate"]),
            ]
        )
        campaign_classes.append(row_class_from_cpa(row["cpa"], 80, 140))

    adset_rows = []
    adset_classes = []
    for row in adsets["rows"][:24]:
        adset_rows.append(
            [
                f"<strong>{esc(row['name'])}</strong>",
                esc(row["status"]),
                br_money(row["spend"]),
                br_int(row["results"]),
                br_money(row["cpa"]),
                br_int(row["clicks"]),
                br_pct(row["ctr"]),
                br_int(row["lp"]),
                br_pct(row["lp_rate"]),
            ]
        )
        adset_classes.append(row_class_from_cpa(row["cpa"], 80, 140))

    ad_rows = []
    ad_classes = []
    for row in ads["rows"][:30]:
        ad_rows.append(
            [
                f"<strong>{esc(row['name'])}</strong>",
                esc(row["status"]),
                br_money(row["spend"]),
                br_int(row["results"]),
                br_money(row["cpa"]),
                br_int(row["clicks"]),
                br_pct(row["ctr"]),
                br_int(row["lp"]),
                br_pct(row["lp_rate"]),
            ]
        )
        ad_classes.append(row_class_from_cpa(row["cpa"], 70, 130))

    block_rows = []
    for item in forms["by_block"]:
        placements = ", ".join(f"{clean_text(k)}: {v}" for k, v in sorted(item["placements"].items(), key=lambda pair: pair[1], reverse=True)[:3])
        block_rows.append(
            [
                f"<strong>{esc(item['block'])}</strong>",
                br_int(item["leads"]),
                br_int(item["qualified"]),
                br_money(item["spend"]),
                br_money(item["cpl_respondi"]),
                br_int(item["clicks"]),
                br_int(item["lp"]),
                esc(placements),
            ]
        )

    ad_form_rows = []
    for item in forms["by_ad"]:
        placements = ", ".join(f"{clean_text(k)}: {v}" for k, v in sorted(item["placements"].items(), key=lambda pair: pair[1], reverse=True)[:3])
        ad_form_rows.append(
            [
                f"<strong>{esc(item['code'])}</strong><small>{esc(', '.join(item['names'][:4]))}</small>",
                br_int(item["leads"]),
                br_int(item["qualified"]),
                br_money(item["spend"]),
                br_money(item["cpl_respondi"]),
                br_int(item["clicks"]),
                br_int(item["lp"]),
                esc(placements),
            ]
        )

    lead_rows = []
    lead_classes = []
    for lead in forms["apparent_good"]:
        lead_rows.append(
            [
                f"<strong>{esc(lead['name'])}</strong><small>{esc(lead['date'])}</small>",
                esc(lead["code"] or "Sem UTM"),
                esc(lead["placement"] or "Sem posicionamento"),
                esc(lead["business"] or "-"),
                esc(lead["revenue"] or "-"),
                esc(lead["base"] or "-"),
                br_int(lead["score"]),
                esc("revisar/fake possivel" if lead["suspicious"] else "bom aparente"),
            ]
        )
        lead_classes.append("warn" if lead["suspicious"] else "good")

    campaign_bars = "".join(bar(row["name"], row["spend"], max_campaign_spend, br_money(row["spend"])) for row in campaigns["rows"])
    ad_lead_bars = "".join(bar(item["code"], item["leads"], max_ad_leads, br_int(item["leads"]), "#0e8f62") for item in forms["by_ad"][:10])
    placement_bars = "".join(
        bar(key, value, max(forms["placements"].values() or [1]), br_int(value), "#b58a32")
        for key, value in sorted(forms["placements"].items(), key=lambda pair: pair[1], reverse=True)
    )

    best_ad_text = f"{best_ad['code']} com {br_int(best_ad['leads'])} respostas" if best_ad else "Sem dados"
    best_block_text = f"{best_block['block']} com {br_int(best_block['leads'])} respostas" if best_block else "Sem dados"

    return f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relatorio Rafael Yorik - 16/07/2026</title>
<style>
:root{{--bg:#f4efe7;--paper:#fffaf2;--ink:#17120d;--muted:#756a5d;--line:#e2d4bd;--gold:#b58a32;--gold2:#f4d98d;--green:#0e8f62;--red:#b42318;--blue:#1d4ed8}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.55}}header{{min-height:390px;padding:58px 52px;background:radial-gradient(circle at 72% 18%,rgba(244,217,141,.42),transparent 28%),linear-gradient(135deg,#100d0a,#2e2116 54%,#78522b);color:#fff;position:relative;overflow:hidden}}header:after{{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:54px 54px;opacity:.55}}header>*{{position:relative;z-index:1}}.tag{{display:inline-block;background:var(--gold2);color:#17120d;border-radius:999px;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;margin-bottom:22px}}h1{{font-size:clamp(42px,6.5vw,82px);line-height:.92;letter-spacing:-.06em;margin:0 0 20px;max-width:1000px}}h1 span{{color:var(--gold2)}}.lead{{max-width:980px;color:rgba(255,255,255,.76);font-size:17px;margin:0 0 28px}}main{{max-width:1320px;margin:auto;padding:34px 24px}}section{{margin:0 0 40px}}.section-head{{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:14px;margin-bottom:18px}}.num{{width:34px;height:34px;border-radius:11px;background:#17120d;color:white;display:grid;place-items:center;font-weight:950;flex:0 0 auto}}h2{{font-size:24px;font-weight:950;letter-spacing:-.035em;margin:0;color:var(--ink)}}.sub{{font-size:12px;color:var(--muted);max-width:940px}}.grid-4{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}}.grid-3{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}}.grid-2{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}.kpi,.card{{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 1px 7px rgba(0,0,0,.04);min-width:0}}header .kpi{{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);box-shadow:none}}.kpi{{border-top:4px solid var(--gold)}}.kpi.good{{border-top-color:var(--green)}}.kpi.bad{{border-top-color:var(--red)}}.kpi span{{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:950;margin-bottom:6px}}header .kpi span{{color:rgba(255,255,255,.55)}}.kpi strong{{display:block;font-size:28px;letter-spacing:-.045em;color:var(--ink)}}header .kpi strong{{color:var(--gold2)}}.kpi small{{color:var(--muted)}}header .kpi small{{color:rgba(255,255,255,.66)}}.card h3{{margin:0 0 12px}}.table-wrap{{overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:18px;max-width:100%}}table{{width:100%;border-collapse:collapse;min-width:980px}}th{{background:#17120d;color:rgba(255,255,255,.78);font-size:10px;letter-spacing:.07em;text-transform:uppercase;text-align:left;padding:10px}}td{{padding:10px;border-bottom:1px solid #eadcc8;vertical-align:top;color:#42372e}}td small{{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em;margin-top:3px}}tr.good td{{background:#ecfdf5}}tr.warn td{{background:#fff8e5}}tr.bad td{{background:#fff0f0}}.bar-row{{display:grid;grid-template-columns:minmax(150px,240px) 1fr 92px;gap:12px;align-items:center;margin:10px 0}}.bar-row span{{font-weight:800;font-size:12px;color:var(--ink)}}.bar-row div{{height:12px;background:#ede0cf;border-radius:999px;overflow:hidden}}.bar-row i{{display:block;height:100%;border-radius:999px}}.bar-row b{{text-align:right;color:var(--ink);font-size:12px}}.callout{{background:#17120d;color:rgba(255,255,255,.78);border-radius:24px;padding:22px;border:1px solid rgba(255,255,255,.1)}}.callout strong{{color:var(--gold2)}}footer{{background:#17120d;color:rgba(255,255,255,.58);text-align:center;padding:18px;font-size:11px}}@media(max-width:1050px){{.grid-4,.grid-3,.grid-2{{grid-template-columns:1fr 1fr}}}}@media(max-width:700px){{header{{padding:42px 20px}}main{{padding:22px 12px}}.grid-4,.grid-3,.grid-2{{grid-template-columns:1fr}}.bar-row{{grid-template-columns:1fr}}}}
</style>
</head>
<body>
<header>
  <div class="tag">Luminus Reports / Meta + Respondi</div>
  <h1>{CLIENT_NAME} <span>13 a 16/07</span></h1>
  <p class="lead">Relatorio cruzando Meta Ads com respostas do Respondi/Cashsprint. A leitura separa o que a plataforma registrou, o que entrou no formulario, quais criativos trouxeram lead e quais blocos aparentam melhor qualidade.</p>
  <div class="grid-4">
    {kpi("Gasto Meta", br_money(campaigns["spend"]), f"{br_int(campaigns['clicks'])} cliques / {br_int(campaigns['lp'])} LP views")}
    {kpi("Custo por resposta", br_money(cpl_form_total), f"{br_int(form_total)} forms totais / {br_money(cpl_form_attributed)} por UTM")}
    {kpi("Qualificados Meta", br_int(meta_results), f"{br_money(campaigns['cpa'])} por qualificado", "good" if meta_results else "bad")}
    {kpi("Com contexto", br_int(complete_total), f"{br_money(cpl_context)} por lead com contexto")}
  </div>
</header>
<main>
  <section>
    <div class="section-head"><div class="num">1</div><div><h2>Resumo executivo</h2><div class="sub">Meta e Respondi nao batem 1:1 porque medem coisas diferentes. A Meta registrou {br_int(meta_results)} conversoes qualificadas, enquanto o Respondi recebeu {br_int(form_total)} respostas totais e {br_int(attributed_total)} com UTM de campanha/criativo.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>Melhor criativo por respostas</h3><p><strong>{esc(best_ad_text)}</strong>. Ele foi o maior gerador bruto de respostas no Respondi. A leitura ainda precisa considerar qualidade, porque existem respostas claramente fracas ou incompletas.</p></div>
      <div class="card"><h3>Melhor bloco</h3><p><strong>{esc(best_block_text)}</strong>. O bloco que mais gerou respostas nao necessariamente foi o de menor CPL; por isso o relatorio mostra volume, custo e qualidade aparente separados.</p></div>
      <div class="card"><h3>Diferenca de custo</h3><p><strong>{br_money(cpl_form_total)}</strong> e o custo por resposta total no formulario. <strong>{br_money(campaigns["cpa"])}</strong> e o custo por qualificado da Meta. A segunda leitura e mais dura porque pega menos gente, mas filtra melhor.</p></div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">2</div><div><h2>Meta Ads: campanhas</h2><div class="sub">Leitura por campanha/bloco de teste. A coluna de conversao da Meta representa o evento qualificado, nao o total bruto de formularios.</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Gasto por campanha</h3>{campaign_bars}</div>
      <div class="callout"><strong>Leitura:</strong> V6 foi a campanha de maior gasto e tambem uma das que registrou conversao Meta. V2, V5 e V8 trouxeram clique/LP com custo menor, mas nao registraram conversao no Meta. A decisao deve cruzar com as respostas reais do Respondi, nao so com pixel.</div>
    </div>
    <div style="margin-top:16px">{table(["Campanha","Status","Gasto","Qualif. Meta","CPA qualif. Meta","Cliques","CTR","LP views","LP/clique"], campaign_rows, campaign_classes)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">3</div><div><h2>Meta Ads: conjuntos</h2><div class="sub">Aqui aparece o bloco criativo/publico que comprou trafego e chegada.</div></div></div>
    {table(["Conjunto","Status","Gasto","Qualif. Meta","CPA qualif. Meta","Cliques","CTR","LP views","LP/clique"], adset_rows, adset_classes)}
  </section>

  <section>
    <div class="section-head"><div class="num">4</div><div><h2>Respondi por bloco e criativo</h2><div class="sub">Aqui o custo e baseado nas respostas reais do formulario, nao no evento qualificado da Meta.</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Respostas por criativo</h3>{ad_lead_bars}</div>
      <div class="card"><h3>Posicionamentos nas respostas</h3>{placement_bars}</div>
    </div>
    <div style="margin-top:16px">{table(["Bloco","Respostas Forms","Boas aparentes","Gasto Meta","Custo/Form","Cliques","LP views","Posicionamentos"], block_rows)}</div>
    <div style="margin-top:16px">{table(["Criativo","Respostas Forms","Boas aparentes","Gasto Meta","Custo/Form","Cliques","LP views","Posicionamentos"], ad_form_rows)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">5</div><div><h2>Criativos Meta</h2><div class="sub">Ranking por gasto/resultado na plataforma. Use junto com a tabela Respondi para decidir o que manter.</div></div></div>
    {table(["Anuncio","Status","Gasto","Qualif. Meta","CPA qualif. Meta","Cliques","CTR","LP views","LP/clique"], ad_rows, ad_classes)}
  </section>

  <section>
    <div class="section-head"><div class="num">6</div><div><h2>Leads do Respondi</h2><div class="sub">Ordenado por score aparente e contexto. Todos aparecem, inclusive os suspeitos, para qualificar manualmente.</div></div></div>
    {table(["Lead","Criativo","Posicionamento","Negocio","Faturamento","Base","Score aparente","Status"], lead_rows, lead_classes)}
  </section>

  <section>
    <div class="section-head"><div class="num">7</div><div><h2>Diagnostico e proximos passos</h2><div class="sub">O que fazer com base no cruzamento Meta + Respondi.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>Manter com prioridade</h3><p>Manter criativos/blocos com resposta real no Respondi e custo aceitavel: especialmente os que aparecem no topo por UTM e ainda tiveram LP views suficientes no Meta.</p></div>
      <div class="card"><h3>Cortar ou reduzir</h3><p>Reduzir anuncios com gasto, clique e nenhuma resposta atribuida. Eles podem gerar curiosidade, mas nao estao levando preenchimento real.</p></div>
      <div class="card"><h3>Qualificacao manual</h3><p>Priorizar contato com leads de maior contexto: Matheus, Isabely, Cris, Caio/Amanda e similares. Scores extremos entram como sinal, mas precisam de checagem humana.</p></div>
    </div>
  </section>
</main>
<footer>Relatorio gerado pela Luminus em 16/07/2026 - Fontes: Meta Ads + Respondi/Cashsprint.</footer>
</body>
</html>"""


def render_forms_page(forms: dict) -> str:
    rows = []
    classes = []
    for lead in forms["leads"]:
        rows.append(
            [
                f"<strong>{esc(lead['name'])}</strong><small>{esc(lead['date'])}</small>",
                esc(lead["code"] or "Sem UTM"),
                esc(lead["placement"] or "Sem posicionamento"),
                esc(lead["business"] or "-"),
                esc(lead["revenue"] or "-"),
                esc(lead["base"] or "-"),
                esc(lead["blocker"] or "-"),
                esc(lead["commercial"] or "-"),
                esc(lead["commitment"] or "-"),
                br_int(lead["score"]),
            ]
        )
        classes.append("warn" if lead["suspicious"] else "good")
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Forms Rafael Yorik</title><style>body{{margin:0;background:#f4efe7;color:#17120d;font-family:Inter,Segoe UI,Arial,sans-serif}}main{{max-width:1260px;margin:auto;padding:34px 18px}}h1{{font-size:44px;letter-spacing:-.05em;margin:0 0 8px}}p{{color:#756a5d}}.table-wrap{{overflow:auto;background:#fffaf2;border:1px solid #e2d4bd;border-radius:18px}}table{{width:100%;border-collapse:collapse;min-width:1200px}}th{{background:#17120d;color:#f4d98d;text-align:left;padding:10px;font-size:10px;text-transform:uppercase;letter-spacing:.08em}}td{{padding:10px;border-bottom:1px solid #eadcc8;color:#42372e;vertical-align:top}}td small{{display:block;color:#756a5d;font-size:10px;text-transform:uppercase}}tr.good td{{background:#ecfdf5}}tr.warn td{{background:#fff8e5}}</style></head><body><main><h1>Leads Respondi / Rafael Yorik</h1><p>Todos os leads aparecem para qualificacao manual. Linhas amarelas exigem revisao por possivel fake, resposta incompleta ou score enganoso.</p>{table(['Lead','Criativo','Posicionamento','Negocio','Faturamento','Base','Barreira','Comercial','Compromisso','Score'], rows, classes)}</main></body></html>"""


def write_outputs() -> None:
    meta = meta_data()
    forms = forms_data(meta)
    html_main = render_report(meta, forms)
    html_forms = render_forms_page(forms)
    for directory in (PRIVATE_REPORT, PUBLIC_REPORT):
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "index.html").write_text(html_main, encoding="utf-8")
        (directory / "forms.html").write_text(html_forms, encoding="utf-8")
    manifest = {
        "slug": SLUG,
        "client": CLIENT_NAME,
        "title": "Relatorio Rafael Yorik - Meta + Respondi - 16/07/2026",
        "period": "13/07/2026 a 16/07/2026",
        "reportDate": REPORT_DATE,
        "primaryReport": "relatorio/index.html",
        "publication": {"status": "local", "domain": f"https://grupoluminus.com.br/r/{SLUG}"},
        "notes": "Relatorio cruzando Meta Ads com respostas do Respondi/Cashsprint por UTM de campanha e criativo.",
    }
    for directory in (PRIVATE_DIR, PUBLIC_DIR):
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    write_outputs()
    print(PUBLIC_REPORT / "index.html")
