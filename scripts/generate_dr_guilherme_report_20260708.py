from __future__ import annotations

import html
import json
import math
import re
import shutil
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
REPORT_SLUG = "2026-07-08"
CLIENT_DIR = ROOT / "Relatorio" / "clientes" / "dr-guilherme-braga" / REPORT_SLUG
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / "dr-guilherme-braga" / REPORT_SLUG
FONTES = CLIENT_DIR / "fontes"
REPORT_DIR = CLIENT_DIR / "relatorio"
PUBLIC_REPORT_DIR = PUBLIC_DIR / "relatorio"


def br_money(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"R$ {value:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def br_int(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:,.0f}".replace(",", ".")


def br_pct(value: float | int | None, digits: int = 2) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:.{digits}f}%".replace(".", ",")


def pct(numerator: float, denominator: float) -> float | None:
    return numerator / denominator * 100 if denominator else None


def money_to_float(raw: str) -> float:
    return float(raw.replace("R$", "").replace(".", "").replace(",", ".").strip())


def fix_text(text: str) -> str:
    try:
        return text.encode("latin1", errors="ignore").decode("utf-8", errors="ignore")
    except Exception:
        return text


def find_file(token: str) -> Path:
    files = sorted(FONTES.glob("*.xlsx"))
    return next(path for path in files if token.lower() in path.name.lower())


def read_xlsx(token: str) -> pd.DataFrame:
    return pd.read_excel(find_file(token))


def col(df: pd.DataFrame, index: int) -> str:
    return list(df.columns)[index]


def safe_float(value) -> float:
    return 0.0 if pd.isna(value) else float(value)


def summarize_campaigns(df: pd.DataFrame) -> dict:
    cols = {
        "name": col(df, 2),
        "status": col(df, 3),
        "results": col(df, 5),
        "indicator": col(df, 6),
        "reach": col(df, 7),
        "freq": col(df, 8),
        "cpr": col(df, 9),
        "budget": col(df, 10),
        "spend": col(df, 12),
        "impressions": col(df, 14),
        "clicks": col(df, 16),
        "cpc": col(df, 18),
        "ctr": col(df, 19),
        "all_clicks": col(df, 20),
        "lp": col(df, 23),
    }
    rows = []
    for _, row in df.iterrows():
        results = safe_float(row[cols["results"]])
        spend = safe_float(row[cols["spend"]])
        clicks = safe_float(row[cols["clicks"]])
        impressions = safe_float(row[cols["impressions"]])
        lp = safe_float(row[cols["lp"]])
        rows.append(
            {
                "name": str(row[cols["name"]]).strip(),
                "status": str(row[cols["status"]]).strip(),
                "indicator": str(row[cols["indicator"]]).strip(),
                "results": results,
                "reach": safe_float(row[cols["reach"]]),
                "freq": safe_float(row[cols["freq"]]),
                "cpr": None if not results else spend / results,
                "budget": safe_float(row[cols["budget"]]),
                "spend": spend,
                "impressions": impressions,
                "clicks": clicks,
                "cpc": None if not clicks else spend / clicks,
                "ctr": pct(clicks, impressions),
                "all_clicks": safe_float(row[cols["all_clicks"]]),
                "lp": lp,
                "lp_rate": pct(lp, clicks),
            }
        )
    lead_rows = [row for row in rows if "fb_pixel_lead" in row["indicator"]]
    engagement_rows = [row for row in rows if "post_engagement" in row["indicator"]]
    return {
        "rows": rows,
        "lead_rows": lead_rows,
        "engagement_rows": engagement_rows,
        "spend": sum(row["spend"] for row in rows),
        "lead_spend": sum(row["spend"] for row in lead_rows),
        "engagement_spend": sum(row["spend"] for row in engagement_rows),
        "leads": sum(row["results"] for row in lead_rows),
        "engagements": sum(row["results"] for row in engagement_rows),
        "impressions": sum(row["impressions"] for row in rows),
        "clicks": sum(row["clicks"] for row in rows),
        "lp": sum(row["lp"] for row in rows),
    }


def summarize_adsets(df: pd.DataFrame) -> dict:
    cols = {
        "name": col(df, 2),
        "status": col(df, 3),
        "results": col(df, 5),
        "indicator": col(df, 6),
        "spend": col(df, 12),
        "impressions": col(df, 15),
        "clicks": col(df, 17),
        "ctr": col(df, 20),
        "all_clicks": col(df, 21),
        "lp": col(df, 24),
    }
    rows = []
    for _, row in df.iterrows():
        results = safe_float(row[cols["results"]])
        spend = safe_float(row[cols["spend"]])
        clicks = safe_float(row[cols["clicks"]])
        impressions = safe_float(row[cols["impressions"]])
        rows.append(
            {
                "name": str(row[cols["name"]]).strip(),
                "status": str(row[cols["status"]]).strip(),
                "indicator": str(row[cols["indicator"]]).strip(),
                "results": results,
                "spend": spend,
                "impressions": impressions,
                "clicks": clicks,
                "ctr": pct(clicks, impressions),
                "all_clicks": safe_float(row[cols["all_clicks"]]),
                "lp": safe_float(row[cols["lp"]]),
                "cpl": spend / results if results else None,
            }
        )
    return {"rows": sorted(rows, key=lambda item: (item["results"], item["spend"]), reverse=True)}


def summarize_ads(df: pd.DataFrame) -> dict:
    cols = {
        "name": col(df, 2),
        "status": col(df, 3),
        "results": col(df, 5),
        "indicator": col(df, 6),
        "reach": col(df, 7),
        "spend": col(df, 12),
        "quality": col(df, 14),
        "engagement": col(df, 15),
        "conversion": col(df, 16),
        "impressions": col(df, 17),
        "clicks": col(df, 19),
        "ctr": col(df, 22),
        "all_clicks": col(df, 23),
        "lp": col(df, 26),
    }
    rows = []
    for _, row in df.iterrows():
        results = safe_float(row[cols["results"]])
        spend = safe_float(row[cols["spend"]])
        clicks = safe_float(row[cols["clicks"]])
        impressions = safe_float(row[cols["impressions"]])
        rows.append(
            {
                "name": str(row[cols["name"]]).strip(),
                "status": str(row[cols["status"]]).strip(),
                "indicator": str(row[cols["indicator"]]).strip(),
                "results": results,
                "reach": safe_float(row[cols["reach"]]),
                "spend": spend,
                "quality": str(row[cols["quality"]]).strip(),
                "engagement": str(row[cols["engagement"]]).strip(),
                "conversion": str(row[cols["conversion"]]).strip(),
                "impressions": impressions,
                "clicks": clicks,
                "ctr": pct(clicks, impressions),
                "all_clicks": safe_float(row[cols["all_clicks"]]),
                "lp": safe_float(row[cols["lp"]]),
                "cpl": spend / results if results else None,
            }
        )
    rows.sort(key=lambda item: (item["results"], item["spend"]), reverse=True)
    return {"rows": rows}


def google_snapshots() -> list[dict]:
    return [
        {
            "date": "03/07",
            "period": "26/06 a 02/07",
            "role": "Leitura anterior",
            "clicks": 270,
            "impressions": 3551,
            "ctr": 7.60,
            "cpc": 2.86,
            "spend": 772.52,
            "conversions": 11,
            "cpa": 70.23,
        },
        {
            "date": "07/07",
            "period": "Ultimos 30 dias",
            "role": "Janela acumulada",
            "clicks": 378,
            "impressions": 4690,
            "ctr": None,
            "cpc": None,
            "spend": 1091.67,
            "conversions": 16,
            "cpa": 68.23,
        },
        {
            "date": "08/07",
            "period": "01/07 a 08/07",
            "role": "Foto atual",
            "clicks": 228,
            "impressions": 2647,
            "ctr": 8.61,
            "cpc": 3.02,
            "spend": 689.22,
            "conversions": 10,
            "cpa": 68.92,
        },
    ]


def google_current() -> dict:
    return {
        "period": "01/07 a 08/07",
        "clicks": 228,
        "impressions": 2647,
        "ctr": 8.61,
        "cpc": 3.02,
        "spend": 689.22,
        "conversions": 10,
        "conv_rate": 4.39,
        "cpa": 68.92,
        "budget": 113,
        "campaigns": [
            {"name": "[S] Marca", "clicks": 28, "impressions": 507, "ctr": 5.52, "cpc": 2.88, "spend": 80.75, "conv": 2, "conv_rate": 7.14, "cpa": 40.37, "bid": "Max. conversoes"},
            {"name": "[S] Preenchimento - Estetico", "clicks": 66, "impressions": 481, "ctr": 13.72, "cpc": 2.84, "spend": 187.28, "conv": 2, "conv_rate": 3.03, "cpa": 93.64, "bid": "CPC manual"},
            {"name": "[S] Preenchimento - Tecnica", "clicks": 53, "impressions": 969, "ctr": 5.47, "cpc": 1.22, "spend": 64.58, "conv": 4, "conv_rate": 7.55, "cpa": 16.14, "bid": "Max. conversoes"},
            {"name": "[S] Protese - Disfuncao Eretil", "clicks": 13, "impressions": 195, "ctr": 6.67, "cpc": 3.71, "spend": 48.22, "conv": 0, "conv_rate": 0, "cpa": None, "bid": "CPC manual / pausada"},
            {"name": "[S] Protese - Procedimento", "clicks": 68, "impressions": 495, "ctr": 13.74, "cpc": 4.54, "spend": 308.39, "conv": 2, "conv_rate": 2.94, "cpa": 154.20, "bid": "CPC manual"},
        ],
        "actions": [
            "Preenchimento - Tecnica teve orcamento elevado de R$10/dia para R$20/dia por ser a campanha mais eficiente.",
            "Protese - Procedimento caiu de R$40/dia para R$25/dia por concentrar gasto e ter o maior custo por conversao.",
            "Disfuncao Eretil segue pausada; so deve voltar com nova abordagem de politica, termos e pagina.",
            "Scores baixos aparecem por falta de sitelinks/callouts/snippets, anuncios limitados por politica e recomendacoes de broad/AI Max/Performance Max.",
        ],
    }


def read_notes() -> dict:
    notes = {}
    for path in sorted(FONTES.glob("*.txt")):
        notes[path.stem] = fix_text(path.read_text(encoding="utf-8", errors="ignore"))
    return notes


def kpi(label: str, value: str, note: str = "", cls: str = "") -> str:
    return f"<div class='kpi {cls}'><span>{html.escape(label)}</span><strong>{html.escape(value)}</strong><small>{html.escape(note)}</small></div>"


def table(headers: list[str], rows: list[list[str]], classes: list[str] | None = None) -> str:
    head = "".join(f"<th>{html.escape(header)}</th>" for header in headers)
    body = []
    for index, row in enumerate(rows):
        cls = classes[index] if classes and index < len(classes) else ""
        body.append(f"<tr class='{cls}'>" + "".join(f"<td>{cell}</td>" for cell in row) + "</tr>")
    return f"<div class='table-wrap'><table><thead><tr>{head}</tr></thead><tbody>{''.join(body)}</tbody></table></div>"


def bar(label: str, value: float, max_value: float, value_label: str, color: str = "#ccff00") -> str:
    width = 0 if not max_value else value / max_value * 100
    return f"<div class='bar-row'><span>{html.escape(label)}</span><div><i style='width:{width:.1f}%;background:{color}'></i></div><b>{html.escape(value_label)}</b></div>"


def split_bar(items: list[tuple[str, float, str]]) -> str:
    total = sum(item[1] for item in items) or 1
    parts = "".join(f"<i style='width:{value / total * 100:.2f}%;background:{color}'></i>" for _, value, color in items)
    legend = "".join(f"<span><b style='background:{color}'></b>{html.escape(label)}: {br_money(value)}</span>" for label, value, color in items)
    return f"<div class='split-bar'>{parts}</div><div class='legend'>{legend}</div>"


def donut(label: str, value: float, total: float, center: str, note: str, color: str = "#b58a32") -> str:
    degrees = 0 if not total else value / total * 360
    return (
        "<div class='donut-card'>"
        f"<div class='donut' style='background:conic-gradient({color} 0 {degrees:.1f}deg,#eadcc9 {degrees:.1f}deg 360deg)'>"
        f"<span>{html.escape(center)}</span></div>"
        f"<strong>{html.escape(label)}</strong><small>{html.escape(note)}</small>"
        "</div>"
    )


def build_report() -> str:
    campaigns = summarize_campaigns(read_xlsx("Campanhas"))
    adsets = summarize_adsets(read_xlsx("Conjuntos"))
    ads = summarize_ads(read_xlsx("Anúncios"))
    google = google_current()
    snapshots = google_snapshots()
    notes = read_notes()
    lead_adsets = [row for row in adsets["rows"] if "fb_pixel_lead" in row["indicator"]]
    lead_ads = [row for row in ads["rows"] if "fb_pixel_lead" in row["indicator"]]

    lead_cpl = campaigns["lead_spend"] / campaigns["leads"] if campaigns["leads"] else None
    lead_lp_rate = pct(campaigns["leads"], sum(row["lp"] for row in campaigns["lead_rows"]))
    combined_spend = campaigns["spend"] + google["spend"]
    combined_actions = campaigns["leads"] + google["conversions"]
    combined_cpa = combined_spend / combined_actions if combined_actions else None
    max_google_spend = max(row["spend"] for row in google["campaigns"])
    max_google_conv = max(row["conv"] for row in google["campaigns"])
    max_ad_results = max([row["results"] for row in lead_ads] + [1])

    snapshot_rows = [
        [
            html.escape(row["date"]),
            html.escape(row["period"]),
            html.escape(row["role"]),
            br_money(row["spend"]),
            br_int(row["clicks"]),
            br_int(row["impressions"]),
            br_int(row["conversions"]),
            br_money(row["cpa"]),
        ]
        for row in snapshots
    ]
    google_rows = [
        [
            html.escape(row["name"]),
            br_money(row["spend"]),
            br_int(row["clicks"]),
            br_int(row["impressions"]),
            br_pct(row["ctr"]),
            br_money(row["cpc"]),
            br_int(row["conv"]),
            br_pct(row["conv_rate"]),
            br_money(row["cpa"]),
            html.escape(row["bid"]),
        ]
        for row in sorted(google["campaigns"], key=lambda item: item["spend"], reverse=True)
    ]
    google_classes = ["bad" if "Procedimento" in row["name"] or "Disfuncao" in row["name"] else "good" if "Tecnica" in row["name"] or "Marca" in row["name"] else "" for row in sorted(google["campaigns"], key=lambda item: item["spend"], reverse=True)]
    campaign_rows = [
        [
            html.escape(row["name"]),
            html.escape(row["status"]),
            html.escape(row["indicator"].replace("actions:", "")),
            br_money(row["spend"]),
            br_int(row["results"]),
            br_money(row["cpr"]),
            br_int(row["clicks"]),
            br_int(row["lp"]),
            br_pct(row["lp_rate"]),
        ]
        for row in campaigns["lead_rows"]
    ]
    adset_rows = [
        [
            html.escape(row["name"]),
            html.escape(row["status"]),
            br_money(row["spend"]),
            br_int(row["results"]),
            br_money(row["cpl"]),
            br_int(row["clicks"]),
            br_int(row["lp"]),
            br_pct(row["ctr"]),
        ]
        for row in lead_adsets
    ]
    ad_rows = [
        [
            f"<strong>{html.escape(row['name'])}</strong><small>{html.escape(row['status'])}</small>",
            br_money(row["spend"]),
            br_int(row["results"]),
            br_money(row["cpl"]),
            br_int(row["clicks"]),
            br_int(row["lp"]),
            br_pct(row["ctr"]),
            html.escape(row["quality"]),
        ]
        for row in lead_ads[:12]
    ]

    google_spend_bars = "".join(bar(row["name"], row["spend"], max_google_spend, br_money(row["spend"]), "#8a6a2a") for row in sorted(google["campaigns"], key=lambda item: item["spend"], reverse=True))
    google_conv_bars = "".join(bar(row["name"], row["conv"], max_google_conv, br_int(row["conv"]), "#1d4ed8") for row in sorted(google["campaigns"], key=lambda item: item["conv"], reverse=True))
    ad_bars = "".join(bar(row["name"], row["results"], max_ad_results, br_int(row["results"]), "#d5b453") for row in lead_ads[:8])
    source_roles = {
        "0307": "Google Ads - leitura anterior do periodo 26/06 a 02/07.",
        "0707": "Google Ads - janela acumulada dos ultimos 30 dias.",
        "0807": "Google Ads - fotografia atual de 01/07 a 08/07.",
        "0807-meta": "Meta Ads - leitura de localizacao, publico e camadas recomendadas.",
    }
    source_list = "".join(
        f"<li><strong>{html.escape(name)}</strong><span>{html.escape(source_roles.get(name, 'Arquivo usado como fonte auxiliar do relatorio.'))}</span></li>"
        for name in sorted(notes)
    )

    return f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dr. Guilherme Braga - Relatorio multicanal 08/07/2026</title>
<style>
:root{{--bg:#050505;--panel:#101010;--glass:rgba(255,255,255,.04);--line:rgba(255,255,255,.12);--text:#f4f4f4;--muted:rgba(255,255,255,.62);--lime:#ccff00;--emerald:#10b981;--blue:#4f46e5;--red:#ef4444;--paper:#f2f0e9;--ink:#080808}}
*{{box-sizing:border-box}}body{{margin:0;background:#000;color:var(--text);font-family:'Space Grotesk',Inter,Segoe UI,Arial,sans-serif;line-height:1.55}}body:before{{content:"";position:fixed;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:60px 60px;pointer-events:none}}.shell{{max-width:1600px;margin:24px auto;background:radial-gradient(circle at 80% 8%,rgba(204,255,0,.18),transparent 28%),radial-gradient(circle at 10% 20%,rgba(16,185,129,.12),transparent 24%),#0c0c0c;border:1px solid var(--line);border-radius:42px;overflow:hidden;box-shadow:0 30px 90px rgba(0,0,0,.55);position:relative}}.shell:after{{content:"";position:absolute;inset:0;opacity:.12;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 220 220' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.35'/%3E%3C/svg%3E")}}header,main,footer{{position:relative;z-index:1}}header{{padding:54px;display:grid;grid-template-columns:1.1fr .9fr;gap:28px;align-items:end}}.tag{{display:inline-flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:999px;background:rgba(255,255,255,.05);backdrop-filter:blur(16px);padding:8px 12px;color:var(--muted);font:700 11px 'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.18em}}.tag i{{width:7px;height:7px;border-radius:50%;background:var(--lime);box-shadow:0 0 22px var(--lime)}}h1{{font-size:clamp(52px,8vw,120px);line-height:.83;letter-spacing:-.055em;margin:22px 0 18px;max-width:980px}}h1 span{{color:var(--lime);font-style:italic}}.lead{{font-size:18px;color:var(--muted);max-width:820px;margin:0}}.hero-panel,.card,.kpi{{background:var(--glass);border:1px solid var(--line);border-radius:32px;backdrop-filter:blur(16px)}}.hero-panel{{padding:22px}}.hero-grid,.kpi-grid{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}}.kpi{{padding:18px;min-width:0}}.kpi span{{display:block;color:var(--muted);font:800 10px 'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.14em;margin-bottom:8px}}.kpi strong{{display:block;font-size:30px;letter-spacing:-.045em;color:#fff}}.kpi small{{color:var(--muted)}}.kpi.good{{border-color:rgba(16,185,129,.45)}}.kpi.bad{{border-color:rgba(239,68,68,.45)}}.kpi.lime{{border-color:rgba(204,255,0,.45)}}main{{padding:0 34px 44px}}section{{margin:28px 0}}.section-head{{display:flex;gap:12px;align-items:flex-start;margin-bottom:16px}}.num{{display:grid;place-items:center;width:34px;height:34px;border-radius:12px;background:var(--lime);color:#000;font-weight:950}}h2{{margin:0;font-size:28px;letter-spacing:-.04em}}.sub{{color:var(--muted);font-size:13px;max-width:860px}}.grid-4{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}}.grid-2{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}}.card{{padding:18px;min-width:0}}.card h3{{margin:0 0 12px;font-size:18px;letter-spacing:-.03em}}.split-bar{{height:20px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden;display:flex;margin:12px 0}}.split-bar i{{height:100%;display:block}}.legend{{display:flex;gap:10px;flex-wrap:wrap;color:var(--muted);font-size:12px}}.legend span{{display:flex;gap:6px;align-items:center}}.legend b{{width:9px;height:9px;border-radius:99px;display:inline-block}}.table-wrap{{overflow:auto;border:1px solid var(--line);border-radius:24px;background:rgba(255,255,255,.03);max-width:100%}}table{{width:100%;border-collapse:collapse;min-width:880px}}th{{font:800 10px 'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.1em;color:#000;background:var(--lime);text-align:left;padding:10px}}td{{padding:11px;border-bottom:1px solid rgba(255,255,255,.08);color:rgba(255,255,255,.84);vertical-align:top}}td small{{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em}}tr.good td{{background:rgba(16,185,129,.09)}}tr.bad td{{background:rgba(239,68,68,.10)}}.bar-row{{display:grid;grid-template-columns:minmax(160px,260px) 1fr 92px;gap:12px;align-items:center;margin:12px 0}}.bar-row span{{font-size:12px;color:rgba(255,255,255,.82)}}.bar-row div{{height:11px;background:rgba(255,255,255,.08);border-radius:99px;overflow:hidden}}.bar-row i{{height:100%;display:block;border-radius:99px}}.bar-row b{{text-align:right;font-size:12px;color:#fff}}.light{{background:var(--paper);color:var(--ink);border-radius:44px;padding:34px;margin:34px 0}}.light .sub{{color:#5c5c5c}}.light .card{{background:white;color:#111;border-color:#ddd;backdrop-filter:none}}.light .table-wrap{{background:white;border-color:#ddd}}.light td{{color:#1f1f1f;border-bottom-color:#eee}}.light td small{{color:#666}}.light .bar-row span,.light .bar-row b{{color:#111}}.light .bar-row div{{background:#e8e8e8}}.callout{{border:1px solid rgba(204,255,0,.32);background:rgba(204,255,0,.08);border-radius:26px;padding:18px;color:rgba(255,255,255,.82)}}.callout strong{{color:var(--lime)}}.timeline{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}}.step{{border:1px solid var(--line);border-radius:24px;padding:16px;background:rgba(255,255,255,.035)}}.step b{{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--lime);color:#000;margin-bottom:10px}}.step h3{{font-size:15px;margin:0 0 8px}}.step p{{margin:0;color:var(--muted);font-size:13px}}.sources{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:0;margin:0;list-style:none}}.sources li{{border:1px solid var(--line);border-radius:20px;padding:14px;background:rgba(255,255,255,.035)}}.sources strong{{display:block;color:var(--lime);margin-bottom:6px}}.sources span{{display:block;color:var(--muted);font-size:12px}}footer{{padding:22px 34px;color:var(--muted);border-top:1px solid var(--line);font:700 11px 'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.14em}}@media(max-width:1000px){{header,.grid-2{{grid-template-columns:1fr}}.grid-4,.timeline,.sources{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}@media(max-width:640px){{.shell{{margin:0;border-radius:0}}header{{padding:34px 18px}}main{{padding:0 14px 28px}}.grid-4,.kpi-grid,.timeline,.sources{{grid-template-columns:1fr}}.bar-row{{grid-template-columns:1fr}}}}
/* Base visual de apresentacao usada no relatorio anterior do Dr. Guilherme */
:root{{--bg:#f4efe7;--paper:#fffaf2;--ink:#17120d;--muted:#756a5d;--line:#e2d4bd;--gold:#b58a32;--gold2:#f4d98d;--green:#0e8f62;--red:#b42318;--blue:#1d4ed8;--dark:#15110d}}
body{{background:var(--bg);color:var(--ink);font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.55}}
body:before,.shell:after{{display:none}}
.shell{{max-width:none;margin:0;background:var(--bg);border:0;border-radius:0;box-shadow:none;overflow:visible}}
header{{min-height:440px;padding:58px 52px;background:radial-gradient(circle at 72% 18%,rgba(244,217,141,.42),transparent 28%),linear-gradient(135deg,#100d0a,#2e2116 54%,#78522b);color:#fff;position:relative;overflow:hidden;display:block}}
header:after{{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:54px 54px;opacity:.55}}
header>*{{position:relative;z-index:1}}
.tag{{display:inline-block;background:var(--gold2);color:#17120d;border:0;border-radius:999px;backdrop-filter:none;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;margin-bottom:22px}}
.tag i{{display:none}}
h1{{font-size:64px;max-width:980px;line-height:.92;letter-spacing:-.06em;margin:0 0 20px;color:#fff}}
h1 span{{color:var(--gold2);font-style:normal}}
.lead{{max-width:860px;color:rgba(255,255,255,.74);font-size:17px;margin:0 0 28px}}
.hero-panel{{background:transparent;border:0;border-radius:0;backdrop-filter:none;padding:0;max-width:1050px}}
.hero-grid{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}}
.hero-panel .kpi{{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);border-radius:22px;padding:16px;border-top:1px solid rgba(255,255,255,.16);box-shadow:none}}
.hero-panel .kpi span{{color:rgba(255,255,255,.48);font-size:10px;text-transform:uppercase;letter-spacing:.13em;font-weight:900}}
.hero-panel .kpi strong{{color:var(--gold2);font-size:26px;letter-spacing:-.04em}}
.hero-panel .kpi small{{color:rgba(255,255,255,.64)}}
main{{max-width:1280px;margin:auto;padding:34px 24px}}
section{{margin:0 0 38px}}
.section-head{{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:14px;margin-bottom:18px}}
.num{{width:34px;height:34px;border-radius:11px;background:#17120d;color:white;display:grid;place-items:center;font-weight:950;flex:0 0 auto}}
h2{{font-size:22px;font-weight:950;letter-spacing:-.03em;margin:0;color:var(--ink)}}
.sub{{font-size:12px;color:var(--muted);max-width:840px}}
.grid-4{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}}
.grid-2{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}
.kpi,.card,.donut-card{{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 1px 7px rgba(0,0,0,.04);min-width:0;backdrop-filter:none}}
.kpi{{border-top:4px solid var(--gold)}}
.kpi.good{{border-color:var(--line);border-top-color:var(--green)}}
.kpi.bad{{border-color:var(--line);border-top-color:var(--red)}}
.kpi.lime{{border-color:var(--line);border-top-color:var(--gold)}}
.kpi span{{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:950;margin-bottom:6px}}
.kpi strong{{display:block;font-size:28px;letter-spacing:-.045em;color:var(--ink)}}
.kpi small{{color:var(--muted)}}
.card h3{{margin:0 0 12px;color:var(--ink)}}
.split-bar{{height:24px;border-radius:999px;overflow:hidden;background:#eadcc9;display:flex;margin:12px 0}}
.legend{{display:flex;gap:8px;flex-wrap:wrap;color:var(--muted);font-size:11px}}
.legend span{{display:flex;gap:5px;align-items:center}}
.legend b{{width:9px;height:9px;border-radius:99px;display:inline-block}}
.table-wrap{{overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:18px;min-width:0;max-width:100%}}
table{{width:100%;border-collapse:collapse;min-width:820px}}
th{{background:#17120d;color:rgba(255,255,255,.78);font-size:10px;letter-spacing:.07em;text-transform:uppercase;text-align:left;padding:10px}}
td{{padding:10px;border-bottom:1px solid #eadcc8;vertical-align:top;color:#42372e}}
td small{{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em}}
tr.good td{{background:#ecfdf5}}
tr.bad td{{background:#fff0f0}}
.bar-row{{display:grid;grid-template-columns:210px 1fr 80px;gap:12px;align-items:center;margin:10px 0}}
.bar-row span{{font-weight:800;font-size:12px;color:var(--ink)}}
.bar-row div{{height:12px;background:#ede0cf;border-radius:999px;overflow:hidden}}
.bar-row i{{display:block;height:100%;border-radius:999px}}
.bar-row b{{text-align:right;color:var(--ink);font-size:12px}}
.callout{{background:#17120d;color:rgba(255,255,255,.75);border-radius:24px;padding:22px;border:1px solid rgba(255,255,255,.1)}}
.callout strong{{color:var(--gold2)}}
.timeline{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}}
.step{{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px}}
.step b{{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:99px;background:#17120d;color:var(--gold2);margin-bottom:10px}}
.step h3{{font-size:15px;margin:0 0 8px;color:var(--ink)}}
.step p{{margin:0;color:var(--muted);font-size:13px}}
.sources{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:0;margin:0;list-style:none}}
.sources li{{background:var(--paper);border:1px solid var(--line);border-radius:18px;padding:14px}}
.sources strong{{display:block;color:var(--gold);margin-bottom:6px}}
.sources span{{display:block;color:var(--muted);font-size:12px}}
.light{{background:transparent;color:var(--ink);border-radius:0;padding:0;margin:0 0 38px}}
.light .card,.light .table-wrap{{background:var(--paper);border-color:var(--line)}}
footer{{background:#17120d;color:rgba(255,255,255,.58);text-align:center;padding:18px;font-size:11px;border:0;font-family:Inter,Segoe UI,Arial,sans-serif;text-transform:none;letter-spacing:0}}
@media(max-width:1100px){{.grid-4,.hero-grid{{grid-template-columns:repeat(2,1fr)}}.grid-2,.timeline{{grid-template-columns:1fr}}h1{{font-size:48px}}}}
@media(max-width:640px){{header{{padding:42px 20px}}main{{padding:22px 12px}}.grid-4,.hero-grid,.sources{{grid-template-columns:1fr}}h1{{font-size:38px}}.bar-row{{grid-template-columns:1fr}}}}
</style>
</head>
<body>
<div class="shell">
<header>
  <div>
    <div class="tag"><i></i> Luminus Reports / Google + Meta</div>
    <h1>Dr. Guilherme Braga <span>julho em leitura completa</span></h1>
    <p class="lead">Relatorio consolidado a partir dos TXTs do Google Ads por data, das planilhas da Meta e do TXT de ajustes de publico. A leitura separa canal de demanda ativa, criativo, segmentacao e proximas decisoes.</p>
    <p style="margin:18px 0 0"><a href="./palavras-chave.html" style="display:inline-flex;background:#f4d98d;color:#17120d;text-decoration:none;font-weight:900;font-size:12px;letter-spacing:.08em;text-transform:uppercase;border-radius:999px;padding:10px 14px">Abrir aparte de palavras-chave</a></p>
  </div>
  <div class="hero-panel">
    <div class="hero-grid">
      {kpi("Investimento total lido", br_money(combined_spend), "Meta + Google no periodo atual", "lime")}
      {kpi("Leads + conversas", br_int(combined_actions), "196 leads Meta + 10 conversoes Google, sem engajamento", "good")}
      {kpi("Meta Ads", br_money(campaigns["spend"]), f"CPL lead: {br_money(lead_cpl)}")}
      {kpi("Google Ads", br_money(google["spend"]), f"CPA: {br_money(google['cpa'])}")}
    </div>
  </div>
</header>
<main>
  <section>
    <div class="section-head"><div class="num">1</div><div><h2>Resumo multicanal</h2><div class="sub">Meta esta gerando volume barato de leads por criativo e segmentacao. Google esta capturando demanda ativa, com menos volume e CPA maior, mas mais intencao de busca.</div></div></div>
    <div class="grid-4">
      {kpi("Meta leads", br_int(campaigns["leads"]), f"{br_money(campaigns['lead_spend'])} em campanhas de lead", "good")}
      {kpi("Meta CPL", br_money(lead_cpl), f"Lead/LP: {br_pct(lead_lp_rate)}", "good")}
      {kpi("Google conversoes", br_int(google["conversions"]), f"Taxa: {br_pct(google['conv_rate'])}", "lime")}
      {kpi("CPA combinado", br_money(combined_cpa), "Custo por acao rastreada")}
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">2</div><div><h2>Google Ads por data</h2><div class="sub">Os TXTs numerados foram tratados como snapshots: 03/07, 07/07 e 08/07. Isso mostra evolucao, nao apenas um print isolado.</div></div></div>
    {table(["Data", "Periodo", "Papel", "Gasto", "Cliques", "Impressoes", "Conversoes", "CPA"], snapshot_rows)}
  </section>

  <section class="light">
    <div class="section-head"><div class="num">3</div><div><h2>Google Ads: fotografia atual</h2><div class="sub">Periodo 01/07 a 08/07. A campanha de Tecnica segue sendo a mais eficiente; Procedimento concentra gasto e tem CPA mais alto; Disfuncao Eretil segue pausada.</div></div></div>
    <div class="grid-4">
      {kpi("Gasto Google", br_money(google["spend"]), f"Orcamento ativo: {br_money(google['budget'])}/dia")}
      {kpi("Cliques", br_int(google["clicks"]), f"CTR {br_pct(google['ctr'])}")}
      {kpi("Conversoes", br_int(google["conversions"]), f"Taxa {br_pct(google['conv_rate'])}", "good")}
      {kpi("CPA medio", br_money(google["cpa"]), f"CPC medio {br_money(google['cpc'])}")}
    </div>
    <div class="grid-2" style="margin-top:14px">
      <div class="card"><h3>Gasto por campanha</h3>{google_spend_bars}</div>
      <div class="card"><h3>Conversoes por campanha</h3>{google_conv_bars}</div>
    </div>
    <div style="margin-top:14px">{table(["Campanha", "Gasto", "Cliques", "Imp.", "CTR", "CPC", "Conv.", "Taxa conv.", "CPA", "Lance/status"], google_rows, google_classes)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">4</div><div><h2>Meta Ads: campanhas de lead e aquecimento</h2><div class="sub">A tabela mostra somente campanhas com evento de lead. Aquecimento aparece separado como post engagement, sem entrar na conta de leads.</div></div></div>
    <div class="grid-4">
      {kpi("Gasto Meta", br_money(campaigns["spend"]), "Campanhas + aquecimento")}
      {kpi("Gasto em leads", br_money(campaigns["lead_spend"]), f"{br_pct(pct(campaigns['lead_spend'], campaigns['spend']))} do Meta", "lime")}
      {kpi("Leads Meta", br_int(campaigns["leads"]), f"CPL {br_money(lead_cpl)}", "good")}
      {kpi("Aquecimento", br_int(campaigns["engagements"]), f"{br_money(campaigns['engagement_spend'])} investidos")}
    </div>
    <div class="card" style="margin-top:14px">
      <h3>Divisao de investimento Meta</h3>
      {split_bar([("Lead / LV01", campaigns["lead_spend"], "#ccff00"), ("Aquecimento", campaigns["engagement_spend"], "#10b981")])}
    </div>
    <div style="margin-top:14px">{table(["Campanha de lead", "Status", "Indicador", "Gasto", "Leads", "CPL", "Cliques", "LP views", "Lead/LP"], campaign_rows)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">5</div><div><h2>Meta Ads: conjuntos e ajuste de publico</h2><div class="sub">Tabela abaixo mostra somente conjuntos com evento de lead. O conjunto de engajamento fica fora desta leitura para nao misturar aquecimento com captacao.</div></div></div>
    <div class="grid-2">
      <div>{table(["Conjunto", "Status", "Gasto", "Resultados", "CPL", "Cliques", "LP views", "CTR"], adset_rows)}</div>
      <div class="callout"><strong>Leitura de segmentacao:</strong> aquecimento com RJ +40km esta alinhado como controle amplo. Nos testes de criativos, o ajuste ideal e criar camadas separadas: Core por pin/raio Jardim Botanico + Barra, Core restrito para qualidade e bolsao Niteroi separado com criativo de autoridade/logistica.</div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">6</div><div><h2>Meta Ads: criativos de lead</h2><div class="sub">Ranking filtrado apenas por anuncios com indicador de lead. O novo anuncio de engajamento nao entra como lead, porque mede aquecimento/post engagement.</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Leads por criativo</h3>{ad_bars}</div>
      <div>{table(["Anuncio", "Gasto", "Leads", "CPL", "Cliques", "LP views", "CTR", "Qualidade"], ad_rows)}</div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">7</div><div><h2>Decisoes recomendadas</h2><div class="sub">Sem inventar moda: manter o que gera conversa, corrigir o que trava entrega e separar geografia para medir qualidade real.</div></div></div>
    <div class="timeline">
      <div class="step"><b>01</b><h3>Google: proteger Tecnica</h3><p>Campanha mais eficiente: {br_money(64.58)} gastos, 4 conversoes e CPA de {br_money(16.14)}. A subida de orcamento faz sentido, mas precisa acompanhar se mantem eficiencia.</p></div>
      <div class="step"><b>02</b><h3>Google: revisar Procedimento</h3><p>Maior gasto e CPA de {br_money(154.20)}. Reduzir orcamento foi correto; proximo passo e revisar pagina, promessa e termos.</p></div>
      <div class="step"><b>03</b><h3>Meta: separar geografia</h3><p>Criar Core por pin/raio, Core restrito e Niteroi separado para comparar lead qualificado, nao so volume barato.</p></div>
      <div class="step"><b>04</b><h3>Conta: corrigir travas</h3><p>Resolver anuncio reprovado, politicas moderadamente restritas, sitelinks, chamadas e snippets antes de criar campanha nova.</p></div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">8</div><div><h2>Fontes lidas</h2><div class="sub">Resumo dos TXTs usados como contexto. As planilhas XLSX foram usadas como base numerica da Meta.</div></div></div>
    <ul class="sources">{source_list}</ul>
  </section>
</main>
<footer>Relatorio gerado pela Luminus em 08/07/2026 - Fontes: Google Ads TXT + Meta Ads XLSX + briefing de ajustes Meta.</footer>
</div>
</body>
</html>"""


def update_manifest() -> None:
    manifest_path = CLIENT_DIR / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest.update(
        {
            "slug": "dr-guilherme-braga-2026-07-08",
            "client": "Dr. Guilherme Braga",
            "title": "Relatorio Dr. Guilherme Braga - Google + Meta - 08/07/2026",
            "period": "01/07/2026 a 08/07/2026",
            "reportDate": "2026-07-08",
            "primaryReport": "relatorio/index.html",
            "publication": {
                "status": "publico",
                "domain": "https://grupoluminus.com.br/r/dr-guilherme-braga-2026-07-08",
                "suggestedDomain": "dr-guilherme-braga-2026-07-08.luminus.app",
            },
            "notes": "Relatorio consolidado com Google Ads por TXT/data, Meta Ads por planilhas e ajustes de publico do TXT meta.",
        }
    )
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


def sync_public() -> None:
    PUBLIC_REPORT_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy2(REPORT_DIR / "index.html", PUBLIC_REPORT_DIR / "index.html")
    shutil.copy2(CLIENT_DIR / "manifest.json", PUBLIC_DIR / "manifest.json")


def main() -> None:
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    update_manifest()
    (REPORT_DIR / "index.html").write_text(build_report(), encoding="utf-8")
    sync_public()
    print("report", REPORT_DIR / "index.html")
    print("public", PUBLIC_REPORT_DIR / "index.html")


if __name__ == "__main__":
    main()
