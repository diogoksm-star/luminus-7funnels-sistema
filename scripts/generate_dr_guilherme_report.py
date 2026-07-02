from __future__ import annotations

import html
import json
import math
import re
import shutil
import subprocess
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
CLIENT_DIR = ROOT / "Relatorio" / "clientes" / "dr-guilherme-braga" / "2026-07-02"
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / "dr-guilherme-braga" / "2026-07-02"
FONTES = CLIENT_DIR / "fontes"
REPORT_DIR = CLIENT_DIR / "relatorio"
PUBLIC_REPORT_DIR = PUBLIC_DIR / "relatorio"
VIDEO_SOURCE = FONTES / "Videos"


def br_money(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"R$ {value:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def br_int(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:,.0f}".replace(",", ".")


def br_pct(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:.2f}%".replace(".", ",")


def slug(value: str) -> str:
    value = value.lower()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-")


def clean_mojibake(text: str) -> str:
    try:
        return text.encode("cp1252", errors="ignore").decode("utf-8", errors="ignore")
    except Exception:
        return text


def file_contains(path: Path, token: str) -> bool:
    return token.lower() in path.name.lower()


def read_xlsx(kind: str) -> pd.DataFrame:
    files = sorted(FONTES.glob("*.xlsx"))
    if kind == "pre":
        target = next(p for p in files if "ajuste" in p.name.lower())
    elif kind == "post":
        target = next(p for p in files if "An" in p.name and "ajuste" not in p.name)
    elif kind == "campaigns":
        target = next(p for p in files if "Campanhas" in p.name)
    else:
        raise ValueError(kind)
    return pd.read_excel(target)


def col(df: pd.DataFrame, index: int) -> str:
    return list(df.columns)[index]


def summarize_ads(df: pd.DataFrame) -> dict:
    name = col(df, 2)
    status = col(df, 3)
    results = col(df, 5)
    reach = col(df, 7)
    freq = col(df, 8)
    cpr = col(df, 9)
    spend = col(df, 12)
    impressions = col(df, 17)
    cpm = col(df, 18)
    clicks = col(df, 19)
    cpc = col(df, 21)
    ctr = col(df, 22)
    all_clicks = col(df, 23)
    lp = col(df, 26)

    total_spend = float(df[spend].fillna(0).sum())
    total_results = float(df[results].fillna(0).sum())
    total_reach = float(df[reach].fillna(0).sum())
    total_impressions = float(df[impressions].fillna(0).sum())
    total_clicks = float(df[clicks].fillna(0).sum())
    total_lp = float(df[lp].fillna(0).sum())

    rows = []
    for _, row in df.iterrows():
        item_spend = 0 if pd.isna(row[spend]) else float(row[spend])
        item_results = 0 if pd.isna(row[results]) else float(row[results])
        item_clicks = 0 if pd.isna(row[clicks]) else float(row[clicks])
        item_lp = 0 if pd.isna(row[lp]) else float(row[lp])
        rows.append(
            {
                "name": str(row[name]).strip(),
                "status": str(row[status]).strip(),
                "results": item_results,
                "spend": item_spend,
                "cpl": item_spend / item_results if item_results else None,
                "reach": 0 if pd.isna(row[reach]) else float(row[reach]),
                "impressions": 0 if pd.isna(row[impressions]) else float(row[impressions]),
                "clicks": item_clicks,
                "lp": item_lp,
                "cpc": None if pd.isna(row[cpc]) else float(row[cpc]),
                "ctr": None if pd.isna(row[ctr]) else float(row[ctr]),
                "cpm": None if pd.isna(row[cpm]) else float(row[cpm]),
                "all_clicks": 0 if pd.isna(row[all_clicks]) else float(row[all_clicks]),
            }
        )

    rows.sort(key=lambda x: (x["results"], x["spend"]), reverse=True)

    return {
        "spend": total_spend,
        "results": total_results,
        "reach": total_reach,
        "impressions": total_impressions,
        "clicks": total_clicks,
        "lp": total_lp,
        "cpl": total_spend / total_results if total_results else None,
        "cpc": total_spend / total_clicks if total_clicks else None,
        "ctr": total_clicks / total_impressions * 100 if total_impressions else None,
        "lp_rate": total_lp / total_clicks * 100 if total_clicks else None,
        "rows": rows,
    }


def summarize_campaigns(df: pd.DataFrame) -> dict:
    name = col(df, 2)
    status = col(df, 3)
    results = col(df, 5)
    indicator = col(df, 6)
    reach = col(df, 7)
    cpr = col(df, 9)
    spend = col(df, 12)
    impressions = col(df, 14)
    clicks = col(df, 16)
    cpc = col(df, 18)
    ctr = col(df, 19)
    all_clicks = col(df, 20)
    lp = col(df, 23)

    rows = []
    for _, row in df.iterrows():
        item_spend = 0 if pd.isna(row[spend]) else float(row[spend])
        item_results = 0 if pd.isna(row[results]) else float(row[results])
        rows.append(
            {
                "name": str(row[name]).strip(),
                "status": str(row[status]).strip(),
                "indicator": str(row[indicator]).strip(),
                "results": item_results,
                "spend": item_spend,
                "cpr": None if pd.isna(row[cpr]) else float(row[cpr]),
                "reach": 0 if pd.isna(row[reach]) else float(row[reach]),
                "impressions": 0 if pd.isna(row[impressions]) else float(row[impressions]),
                "clicks": 0 if pd.isna(row[clicks]) else float(row[clicks]),
                "cpc": None if pd.isna(row[cpc]) else float(row[cpc]),
                "ctr": None if pd.isna(row[ctr]) else float(row[ctr]),
                "all_clicks": 0 if pd.isna(row[all_clicks]) else float(row[all_clicks]),
                "lp": 0 if pd.isna(row[lp]) else float(row[lp]),
            }
        )

    return {
        "spend": sum(r["spend"] for r in rows),
        "lead_campaign": next((r for r in rows if "TESTE DE CRIATIVOS" in r["name"]), None),
        "engagement_campaign": next((r for r in rows if "AQUECIMENTO" in r["name"]), None),
        "rows": rows,
    }


def read_google_report() -> dict:
    txt_path = next(FONTES.glob("*.txt"))
    raw = txt_path.read_text(encoding="utf-8", errors="ignore")
    text = clean_mojibake(raw)
    return {
        "text": text,
        "investment": 677.00,
        "clicks": 238,
        "impressions": 3310,
        "ctr": 7.19,
        "cpc": 2.83,
        "conversions": 10,
        "conv_rate": 4.20,
        "cost_per_conversion": 67.68,
        "optimization_score": 82.8,
        "campaigns": [
            {"name": "[S] Protese (Procedimento)", "clicks": 62, "impressions": 580, "ctr": 10.69, "cpc": 4.14, "spend": 256.75, "conv": 3, "cpa": 85.58},
            {"name": "[S] Protese - Disfuncao Eretil", "clicks": 53, "impressions": 817, "ctr": 6.49, "cpc": 3.23, "spend": 170.97, "conv": 0, "cpa": None},
            {"name": "[S] Preenchimento - Tecnica", "clicks": 45, "impressions": 653, "ctr": 6.89, "cpc": 1.48, "spend": 66.63, "conv": 3, "cpa": 22.21},
            {"name": "[S] Preenchimento - Estetico", "clicks": 55, "impressions": 589, "ctr": 9.34, "cpc": 2.73, "spend": 150.33, "conv": 2, "cpa": 75.17},
            {"name": "[S] Marca", "clicks": 20, "impressions": 634, "ctr": 3.15, "cpc": 1.02, "spend": 20.35, "conv": 2, "cpa": 10.17},
        ],
        "keywords": [
            {"name": '"protese peniana valor"', "clicks": 12, "spend": 53.08, "conv": 2, "ctr": 19.35},
            {"name": '"protese peniana"', "clicks": 10, "spend": 48.51, "conv": 1, "ctr": 8.26},
            {"name": '"preenchimento peniano acido hialuronico"', "clicks": 10, "spend": 19.41, "conv": 1, "ctr": 6.45},
            {"name": '"harmonizacao peniana"', "clicks": 7, "spend": 20.57, "conv": 1, "ctr": 14.00},
            {"name": '"disfuncao eretil"', "clicks": 35, "spend": 112.40, "conv": 0, "ctr": 5.39},
        ],
    }


def convert_video(source: Path, destination: Path) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    if destination.exists() and destination.stat().st_mtime >= source.stat().st_mtime:
        return
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(source),
        "-vf",
        "scale='min(480,iw)':-2",
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "35",
        "-c:a",
        "aac",
        "-b:a",
        "64k",
        "-movflags",
        "+faststart",
        str(destination),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def video_meta(name: str, combined_ads: dict[str, dict]) -> dict:
    normalized = name.upper().replace("AD", "").replace("  ", " ")
    match = re.search(r"(PNCH|PROT)\s*-?\s*\((\d+)\)", normalized)
    if not match:
        return {"ad_name": name, "metrics": None}
    prefix = match.group(1)
    number = int(match.group(2))
    ad_name = f"{prefix} - {number:02d}"
    return {"ad_name": ad_name, "metrics": combined_ads.get(ad_name)}


def prepare_videos(pre: dict, post: dict) -> list[dict]:
    combined: dict[str, dict] = {}
    for source_label, summary in (("pre", pre), ("post", post)):
        for row in summary["rows"]:
            item = combined.get(row["name"]) or {
                "name": row["name"],
                "spend": 0.0,
                "results": 0.0,
                "clicks": 0.0,
                "lp": 0.0,
                "phases": [],
            }
            item["spend"] += row["spend"]
            item["results"] += row["results"]
            item["clicks"] += row["clicks"]
            item["lp"] += row["lp"]
            if row["spend"] > 0 or row["results"] > 0:
                item["phases"].append(source_label)
            combined[row["name"]] = item

    videos = []
    out_dir = REPORT_DIR / "videos"
    for index, source in enumerate(sorted(VIDEO_SOURCE.glob("*.MOV")), start=1):
        title = source.stem.replace(" -AD", " AD").replace("-AD", " AD")
        filename = f"{index:02d}-{slug(title)}.mp4"
        convert_video(source, out_dir / filename)
        meta = video_meta(source.stem, combined)
        metrics = meta["metrics"]
        videos.append(
            {
                "title": title,
                "src": f"/api/relatorios/clientes/dr-guilherme-braga/2026-07-02/relatorio/videos/{filename}",
                "ad_name": meta["ad_name"],
                "metrics": metrics,
                "spend": metrics["spend"] if metrics else 0,
                "results": metrics["results"] if metrics else 0,
                "clicks": metrics["clicks"] if metrics else 0,
                "lp": metrics["lp"] if metrics else 0,
                "cpl": metrics["spend"] / metrics["results"] if metrics and metrics["results"] else None,
                "phase": ", ".join(metrics["phases"]) if metrics and metrics["phases"] else "sem veiculacao identificada",
            }
        )
    return videos


def bar(value: float, max_value: float, label: str, color: str = "#c8a24a") -> str:
    width = 0 if not max_value else max(2, min(100, value / max_value * 100))
    return f"<div class='bar-row'><span>{html.escape(label)}</span><div><i style='width:{width:.1f}%;background:{color}'></i></div><b>{br_int(value)}</b></div>"


def kpi(label: str, value: str, note: str = "", cls: str = "") -> str:
    return f"<div class='kpi {cls}'><span>{html.escape(label)}</span><strong>{html.escape(value)}</strong><small>{html.escape(note)}</small></div>"


def table(headers: list[str], rows: list[list[str]], classes: list[str] | None = None) -> str:
    head = "".join(f"<th>{html.escape(h)}</th>" for h in headers)
    body = []
    for i, row in enumerate(rows):
        cls = classes[i] if classes and i < len(classes) else ""
        body.append("<tr class='" + cls + "'>" + "".join(f"<td>{cell}</td>" for cell in row) + "</tr>")
    return f"<div class='table-wrap'><table><thead><tr>{head}</tr></thead><tbody>{''.join(body)}</tbody></table></div>"


def donut(label: str, value: float, total: float, center: str, note: str, color: str = "#b58a32") -> str:
    degrees = 0 if not total else value / total * 360
    return (
        "<div class='donut-card'>"
        f"<div class='donut' style='background:conic-gradient({color} 0 {degrees:.1f}deg,#eadcc9 {degrees:.1f}deg 360deg)'>"
        f"<span>{html.escape(center)}</span></div>"
        f"<strong>{html.escape(label)}</strong><small>{html.escape(note)}</small>"
        "</div>"
    )


def split_bar(items: list[tuple[str, float, str]]) -> str:
    total = sum(value for _, value, _ in items) or 1
    segments = "".join(
        f"<i style='width:{value / total * 100:.2f}%;background:{color}' title='{html.escape(label)}'></i>"
        for label, value, color in items
    )
    legend = "".join(
        f"<span><b style='background:{color}'></b>{html.escape(label)}: {br_money(value)}</span>"
        for label, value, color in items
    )
    return f"<div class='split-bar'>{segments}</div><div class='legend'>{legend}</div>"


def build_report() -> str:
    pre = summarize_ads(read_xlsx("pre"))
    post = summarize_ads(read_xlsx("post"))
    campaigns = summarize_campaigns(read_xlsx("campaigns"))
    google = read_google_report()
    videos = prepare_videos(pre, post)
    conversion_videos = [video for video in videos if video["results"] > 0]

    meta_lead = campaigns["lead_campaign"]
    meta_eng = campaigns["engagement_campaign"]
    combined_investment = campaigns["spend"] + google["investment"]
    combined_actions = (meta_lead["results"] if meta_lead else 0) + google["conversions"]
    blended_cpa = combined_investment / combined_actions if combined_actions else None
    meta_test_spend = meta_lead["spend"] if meta_lead else 0
    meta_eng_spend = meta_eng["spend"] if meta_eng else 0
    pre_share = pre["spend"] / meta_test_spend * 100 if meta_test_spend else 0
    post_share = post["spend"] / meta_test_spend * 100 if meta_test_spend else 0
    google_share = google["investment"] / combined_investment * 100 if combined_investment else 0
    meta_share = campaigns["spend"] / combined_investment * 100 if combined_investment else 0

    pre_post_rows = [
        ["Pre ajuste de publico", br_money(pre["spend"]), br_pct(pre_share), br_int(pre["results"]), br_money(pre["cpl"]), br_int(pre["clicks"]), br_pct(pre["ctr"]), br_int(pre["lp"]), br_pct(pre["results"] / pre["lp"] * 100 if pre["lp"] else None)],
        ["Pos ajuste de publico", br_money(post["spend"]), br_pct(post_share), br_int(post["results"]), br_money(post["cpl"]), br_int(post["clicks"]), br_pct(post["ctr"]), br_int(post["lp"]), br_pct(post["results"] / post["lp"] * 100 if post["lp"] else None)],
    ]
    pre_post_classes = ["good" if pre["results"] > post["results"] else "", "warn"]
    meta_spend_rows = [
        ["[TESTE DE CRIATIVOS] [LV01]", br_money(meta_test_spend), br_pct(meta_test_spend / campaigns["spend"] * 100 if campaigns["spend"] else None), "Conversao / lead pixel", br_int(meta_lead["results"] if meta_lead else 0), br_money(meta_lead["cpr"] if meta_lead else None)],
        ["[AQUECIMENTO]", br_money(meta_eng_spend), br_pct(meta_eng_spend / campaigns["spend"] * 100 if campaigns["spend"] else None), "Engajamento / aquecimento", br_int(meta_eng["results"] if meta_eng else 0), br_money(meta_eng["cpr"] if meta_eng else None)],
    ]

    campaign_rows = []
    for row in campaigns["rows"]:
        campaign_rows.append([
            html.escape(row["name"]),
            html.escape(row["indicator"].replace("actions:", "")),
            br_money(row["spend"]),
            br_int(row["results"]),
            br_money(row["cpr"]),
            br_int(row["clicks"]),
            br_pct(row["ctr"]),
            br_int(row["lp"]),
        ])

    ad_rows = []
    for row in sorted(pre["rows"] + post["rows"], key=lambda x: (x["results"], x["spend"]), reverse=True):
        phase = "Pre" if row in pre["rows"] else "Pos"
        ad_rows.append([
            f"<strong>{html.escape(row['name'])}</strong><small>{phase} ajuste</small>",
            br_money(row["spend"]),
            br_int(row["results"]),
            br_money(row["cpl"]),
            br_int(row["clicks"]),
            br_pct(row["ctr"]),
            br_int(row["lp"]),
        ])

    google_rows = []
    for row in google["campaigns"]:
        google_rows.append([
            html.escape(row["name"]),
            br_money(row["spend"]),
            br_int(row["clicks"]),
            br_pct(row["ctr"]),
            br_money(row["cpc"]),
            br_int(row["conv"]),
            br_money(row["cpa"]),
        ])

    keyword_rows = []
    for row in google["keywords"]:
        cls = "bad" if row["conv"] == 0 else "good"
        keyword_rows.append([
            html.escape(row["name"]),
            br_money(row["spend"]),
            br_int(row["clicks"]),
            br_int(row["conv"]),
            br_pct(row["ctr"]),
        ])
    keyword_visible_conversions = sum(row["conv"] for row in google["keywords"])
    keyword_hidden_conversions = google["conversions"] - keyword_visible_conversions

    max_video_leads = max([v["results"] for v in conversion_videos] + [1])
    video_cards = []
    for video in conversion_videos:
        state = "good" if video["results"] else ("warn" if video["spend"] else "bad")
        status = "Gerou lead" if video["results"] else ("Rodou sem lead" if video["spend"] else "Sem gasto identificado")
        video_cards.append(
            "<article class='creative'>"
            f"<video src='{html.escape(video['src'])}' controls preload='metadata' playsinline></video>"
            "<div class='creative-body'>"
            f"<strong>{html.escape(video['title'])}</strong>"
            f"<small>Match: {html.escape(video['ad_name'])} | fase: {html.escape(video['phase'])}</small>"
            f"<div class='mini-meter'><i style='width:{(video['results']/max_video_leads*100 if max_video_leads else 0):.1f}%'></i></div>"
            f"<div class='creative-meta'><b class='{state}'>{status}</b><span>{br_money(video['spend'])}</span><span>{br_int(video['results'])} leads</span><span>{br_money(video['cpl'])}/lead</span><span>{br_int(video['clicks'])} cliques</span></div>"
            "</div></article>"
        )

    max_google_spend = max(r["spend"] for r in google["campaigns"])
    google_bars = "".join(bar(r["spend"], max_google_spend, r["name"], "#8a6a2a") for r in google["campaigns"])
    aggregated_ads: dict[str, float] = {}
    for row in pre["rows"] + post["rows"]:
        aggregated_ads[row["name"]] = aggregated_ads.get(row["name"], 0) + row["results"]
    aggregated_rank = sorted(aggregated_ads.items(), key=lambda item: item[1], reverse=True)[:8]
    max_meta_ads = max([value for _, value in aggregated_rank] + [1])
    meta_bars = "".join(bar(value, max_meta_ads, name, "#d5b453") for name, value in aggregated_rank)
    channel_donuts = (
        donut("Meta Ads", campaigns["spend"], combined_investment, br_pct(meta_share), f"{br_money(campaigns['spend'])} do total", "#b58a32")
        + donut("Google Ads", google["investment"], combined_investment, br_pct(google_share), f"{br_money(google['investment'])} do total", "#1d4ed8")
    )
    meta_spend_split = split_bar([
        ("Teste de criativos", meta_test_spend, "#b58a32"),
        ("Aquecimento", meta_eng_spend, "#f4d98d"),
    ])
    meta_phase_split = split_bar([
        ("Pre ajuste", pre["spend"], "#0e8f62"),
        ("Pos ajuste", post["spend"], "#1d4ed8"),
    ])
    google_spend_split = split_bar([
        ("Protese procedimento", 256.75, "#8a6a2a"),
        ("Protese DE pausado", 170.97, "#b42318"),
        ("Preenchimento estetico", 150.33, "#d5b453"),
        ("Preenchimento tecnica", 66.63, "#0e8f62"),
        ("Marca", 20.35, "#1d4ed8"),
    ])
    meta_funnel = (
        "<div class='funnel'>"
        f"<div><span>Impressoes</span><strong>{br_int(meta_lead['impressions'] if meta_lead else 0)}</strong></div>"
        f"<div><span>Cliques</span><strong>{br_int(meta_lead['clicks'] if meta_lead else 0)}</strong></div>"
        f"<div><span>LP views</span><strong>{br_int(meta_lead['lp'] if meta_lead else 0)}</strong></div>"
        f"<div><span>Leads</span><strong>{br_int(meta_lead['results'] if meta_lead else 0)}</strong></div>"
        "</div>"
    )
    google_funnel = (
        "<div class='funnel google-funnel'>"
        f"<div><span>Impressoes</span><strong>{br_int(google['impressions'])}</strong></div>"
        f"<div><span>Cliques</span><strong>{br_int(google['clicks'])}</strong></div>"
        f"<div><span>WhatsApp</span><strong>{br_int(google['conversions'])}</strong></div>"
        f"<div><span>CPA</span><strong>{br_money(google['cost_per_conversion'])}</strong></div>"
        "</div>"
    )

    html_doc = f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relatorio Dr. Guilherme Braga - Performance Multicanal</title>
<style>
:root{{--bg:#f4efe7;--paper:#fffaf2;--ink:#17120d;--muted:#756a5d;--line:#e2d4bd;--gold:#b58a32;--gold2:#f4d98d;--green:#0e8f62;--red:#b42318;--blue:#1d4ed8;--dark:#15110d}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);font-family:Inter,Segoe UI,Arial,sans-serif;color:var(--ink);font-size:14px;line-height:1.55}}.hero{{min-height:440px;padding:58px 52px;background:radial-gradient(circle at 72% 18%,rgba(244,217,141,.42),transparent 28%),linear-gradient(135deg,#100d0a,#2e2116 54%,#78522b);color:#fff;position:relative;overflow:hidden}}.hero:after{{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:54px 54px;opacity:.55}}.hero>*{{position:relative;z-index:1}}.badge{{display:inline-block;background:var(--gold2);color:#17120d;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;border-radius:999px;margin-bottom:22px}}h1{{font-size:64px;max-width:980px;line-height:.92;letter-spacing:-.06em;margin:0 0 20px}}h1 span{{color:var(--gold2)}}.hero p{{max-width:860px;color:rgba(255,255,255,.74);font-size:17px;margin:0 0 28px}}.hero-grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;max-width:1050px}}.hero-card{{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);border-radius:22px;padding:16px}}.hero-card span{{display:block;color:rgba(255,255,255,.48);font-size:10px;text-transform:uppercase;letter-spacing:.13em;font-weight:900}}.hero-card strong{{display:block;color:var(--gold2);font-size:26px;letter-spacing:-.04em}}main{{max-width:1280px;margin:auto;padding:34px 24px}}section{{margin-bottom:38px}}.head{{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:14px;margin-bottom:18px}}.num{{width:34px;height:34px;border-radius:11px;background:#17120d;color:white;display:grid;place-items:center;font-weight:950;flex:0 0 auto}}.title{{font-size:22px;font-weight:950;letter-spacing:-.03em}}.sub{{font-size:12px;color:var(--muted);max-width:840px}}.grid{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}}.two{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}.kpi,.panel,.donut-card{{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 1px 7px rgba(0,0,0,.04);min-width:0}}.kpi{{border-top:4px solid var(--gold)}}.kpi.good{{border-top-color:var(--green)}}.kpi.bad{{border-top-color:var(--red)}}.kpi.blue{{border-top-color:var(--blue)}}.kpi span{{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:950;margin-bottom:6px}}.kpi strong{{display:block;font-size:28px;letter-spacing:-.045em}}.kpi small{{color:var(--muted)}}.callout{{background:#17120d;color:rgba(255,255,255,.75);border-radius:24px;padding:22px;border:1px solid rgba(255,255,255,.1)}}.callout strong{{color:var(--gold2)}}.chart-row{{display:grid;grid-template-columns:minmax(240px,280px) minmax(0,1fr);gap:16px;align-items:stretch}}.donut-wrap{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}}.donut-card strong{{display:block;margin-top:10px}}.donut-card small{{color:var(--muted)}}.donut{{width:132px;height:132px;border-radius:50%;display:grid;place-items:center;position:relative;margin:auto}}.donut:after{{content:"";position:absolute;width:76px;height:76px;border-radius:50%;background:var(--paper)}}.donut span{{position:relative;z-index:1;font-weight:950;font-size:18px}}.split-bar{{height:24px;border-radius:999px;overflow:hidden;background:#eadcc9;display:flex;margin:12px 0}}.split-bar i{{display:block;height:100%}}.legend{{display:flex;gap:8px;flex-wrap:wrap;color:var(--muted);font-size:11px}}.legend span{{display:flex;gap:5px;align-items:center}}.legend b{{width:9px;height:9px;border-radius:99px;display:inline-block}}.funnel{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}}.funnel div{{background:#17120d;color:white;border-radius:16px;padding:14px;position:relative}}.funnel div:after{{content:"";position:absolute;right:-13px;top:50%;width:18px;height:2px;background:#c8a24a}}.funnel div:last-child:after{{display:none}}.funnel span{{display:block;color:rgba(255,255,255,.52);font-size:10px;text-transform:uppercase;letter-spacing:.1em}}.funnel strong{{font-size:clamp(16px,2vw,24px);color:var(--gold2);letter-spacing:-.04em;word-break:break-word}}.google-funnel div{{background:#111827}}.google-funnel div:after{{background:#1d4ed8}}.google-funnel strong{{color:#bfdbfe}}.table-wrap{{overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:18px;min-width:0;max-width:100%}}table{{width:100%;border-collapse:collapse;min-width:720px}}th{{background:#17120d;color:rgba(255,255,255,.78);font-size:10px;letter-spacing:.07em;text-transform:uppercase;text-align:left;padding:10px}}td{{padding:10px;border-bottom:1px solid #eadcc8;vertical-align:top;color:#42372e}}td small{{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em}}tr.good td{{background:#ecfdf5}}tr.warn td{{background:#fff8e5}}tr.bad td{{background:#fff0f0}}.bar-row{{display:grid;grid-template-columns:210px 1fr 70px;gap:12px;align-items:center;margin:10px 0}}.bar-row span{{font-weight:800;font-size:12px}}.bar-row div{{height:12px;background:#ede0cf;border-radius:999px;overflow:hidden}}.bar-row i{{display:block;height:100%;border-radius:999px}}.bar-row b{{text-align:right}}.creative-grid{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}}.creative{{background:var(--paper);border:1px solid var(--line);border-radius:20px;overflow:hidden;box-shadow:0 1px 7px rgba(0,0,0,.05)}}.creative video{{width:100%;aspect-ratio:9/16;object-fit:cover;background:#111;display:block}}.creative-body{{padding:12px}}.creative-body strong{{display:block;font-size:13px}}.creative-body small{{display:block;color:var(--muted);font-size:10px;margin:4px 0 9px;line-height:1.35}}.creative-meta{{display:flex;flex-wrap:wrap;gap:5px}}.creative-meta span,.creative-meta b{{font-size:10px;border:1px solid #eadcc9;border-radius:999px;padding:3px 7px;background:#fff6e9;color:#4a3927}}.creative-meta b.good{{background:#ecfdf5;border-color:#bbf7d0;color:#065f46}}.creative-meta b.warn{{background:#fff8e5;border-color:#f5d98a;color:#7c4a03}}.creative-meta b.bad{{background:#fff0f0;border-color:#ffd1d1;color:#9f1239}}.mini-meter{{height:7px;background:#eadcc9;border-radius:99px;overflow:hidden;margin-bottom:9px}}.mini-meter i{{display:block;height:100%;background:linear-gradient(90deg,#b58a32,#f4d98d)}}.timeline{{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}}.step{{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px}}.step b{{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:99px;background:#17120d;color:var(--gold2);margin-bottom:10px}}footer{{background:#17120d;color:rgba(255,255,255,.58);text-align:center;padding:18px;font-size:11px}}@media(max-width:1100px){{.grid,.hero-grid,.donut-wrap{{grid-template-columns:repeat(2,1fr)}}.two,.timeline,.chart-row{{grid-template-columns:1fr}}.creative-grid{{grid-template-columns:repeat(2,1fr)}}h1{{font-size:48px}}}}@media(max-width:640px){{.hero{{padding:42px 20px}}main{{padding:22px 12px}}.grid,.hero-grid,.creative-grid,.donut-wrap,.funnel{{grid-template-columns:1fr}}h1{{font-size:38px}}.bar-row{{grid-template-columns:1fr}}.funnel div:after{{display:none}}}}
</style>
</head>
<body>
<header class="hero">
  <span class="badge">Luminus Reports</span>
  <h1>Dr. Guilherme Braga <span>performance por canal</span></h1>
  <p>Relatorio de apresentacao separado por canal: primeiro Facebook/Meta Ads com pre e pos ajuste de publico, depois Google Ads Search com leitura de demanda ativa e WhatsApp.</p>
  <div class="hero-grid">
    <div class="hero-card"><span>Investimento total lido</span><strong>{br_money(combined_investment)}</strong></div>
    <div class="hero-card"><span>Meta Ads</span><strong>{br_money(campaigns["spend"])}</strong></div>
    <div class="hero-card"><span>Google Ads</span><strong>{br_money(google["investment"])}</strong></div>
    <div class="hero-card"><span>Videos com conversao</span><strong>{len(conversion_videos)}</strong></div>
  </div>
</header>
<main>
  <section>
    <div class="head"><div class="num">1</div><div><div class="title">Separacao de investimento por canal</div><div class="sub">A leitura fica separada porque Meta e Google medem eventos diferentes: Meta mede leads/pixel e engajamento; Google mede clique no WhatsApp em Search.</div></div></div>
    <div class="chart-row">
      <div class="donut-wrap">{channel_donuts}</div>
      <div class="panel">
        <h3>Resumo financeiro</h3>
        {split_bar([("Meta Ads", campaigns["spend"], "#b58a32"), ("Google Ads", google["investment"], "#1d4ed8")])}
        <div class="grid compact-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:16px">
          {kpi("Meta Ads", br_money(campaigns["spend"]), f"{br_int(meta_lead['results'] if meta_lead else 0)} leads + aquecimento")}
          {kpi("Google Ads", br_money(google["investment"]), f"{br_int(google['conversions'])} cliques WhatsApp")}
          {kpi("Total rastreado", br_money(combined_investment), f"{br_int(combined_actions)} acoes totais")}
        </div>
      </div>
    </div>
  </section>

  <section>
    <div class="head"><div class="num">2</div><div><div class="title">Meta Ads: leitura executiva</div><div class="sub">Facebook/Instagram separado do Google. Aqui a leitura e sobre teste de criativos, pixel lead e aquecimento.</div></div></div>
    <div class="two">
      <div class="callout"><strong>Pre-ajuste de publico:</strong> concentrou verba e volume em PNCH - 05. Foram {br_int(pre["results"])} leads com {br_money(pre["spend"])} investidos, CPL de {br_money(pre["cpl"])} e {br_int(pre["lp"])} visualizacoes de pagina. O ponto forte foi volume rapido; o risco era depender de um unico criativo.</div>
      <div class="callout"><strong>Pos-ajuste de publico:</strong> a verba migrou para PROT - 02. Foram {br_int(post["results"])} leads com {br_money(post["spend"])} investidos e CPL de {br_money(post["cpl"])}. Ainda e uma janela curta, entao a leitura correta e maturacao inicial, nao veredito final.</div>
    </div>
  </section>

  <section>
    <div class="head"><div class="num">3</div><div><div class="title">Meta Ads: gasto detalhado</div><div class="sub">Separacao do gasto dentro do Meta e depois quebra especifica do teste de criativos entre pre e pos ajuste.</div></div></div>
    <div class="two">
      <div class="panel"><h3>Por campanha</h3>{meta_spend_split}{table(["Campanha", "Gasto", "% Meta", "Papel", "Resultados", "Custo/resultado"], meta_spend_rows)}</div>
      <div class="panel"><h3>Dentro do teste de criativos</h3>{meta_phase_split}{table(["Fase", "Gasto", "% teste", "Leads", "CPL", "Cliques link", "CTR link", "LP views", "Lead/LP"], pre_post_rows, pre_post_classes)}</div>
    </div>
  </section>

  <section>
    <div class="head"><div class="num">4</div><div><div class="title">Meta Ads: funil e campanhas</div><div class="sub">O funil abaixo usa apenas a campanha de conversao/teste de criativos. Aquecimento fica separado porque o objetivo e engajamento.</div></div></div>
    <div class="two"><div class="panel">{meta_funnel}</div><div>{table(["Campanha", "Objetivo/resultado", "Gasto", "Resultados", "Custo/resultado", "Cliques", "CTR", "LP views"], campaign_rows)}</div></div>
  </section>

  <section>
    <div class="head"><div class="num">5</div><div><div class="title">Meta Ads: criativos e conversoes</div><div class="sub">Grafico agregado por anuncio. A tabela ao lado ainda mostra a fase para explicar o que veio antes e depois do ajuste.</div></div></div>
    <div class="two"><div class="panel"><h3>Leads por criativo agregado</h3>{meta_bars}</div><div>{table(["Anuncio", "Gasto", "Leads", "CPL", "Cliques", "CTR", "LP views"], ad_rows[:12])}</div></div>
  </section>

  <section>
    <div class="head"><div class="num">6</div><div><div class="title">Galeria de videos com conversao</div><div class="sub">Apenas criativos que tiveram leads/conversoes no Meta. Os videos sem conversao sairam da visualizacao para manter foco no que respondeu.</div></div></div>
    <div class="callout" style="margin-bottom:16px"><strong>Filtro aplicado:</strong> exibindo somente {len(conversion_videos)} videos com conversao. Os demais continuam processados no pacote, mas nao entram na apresentacao principal.</div>
    <div class="creative-grid">{''.join(video_cards)}</div>
  </section>

  <section>
    <div class="head"><div class="num">7</div><div><div class="title">Google Ads Search: separado do Meta</div><div class="sub">Resumo do relatorio escrito em TXT. Conversao aqui significa clique no WhatsApp, nao lead pixel do Meta.</div></div></div>
    <div class="grid">
      {kpi("Investimento Search", br_money(google["investment"]))}
      {kpi("Cliques", br_int(google["clicks"]))}
      {kpi("Conversoes WhatsApp", br_int(google["conversions"]), f"Taxa {br_pct(google['conv_rate'])}", "good")}
      {kpi("Custo por conversa", br_money(google["cost_per_conversion"]), "Clique no WhatsApp")}
    </div>
    <div class="panel" style="margin-top:16px">{google_funnel}</div>
    <div class="two" style="margin-top:16px"><div class="panel"><h3>Gasto por campanha</h3>{google_spend_split}{google_bars}</div><div>{table(["Campanha", "Gasto", "Cliques", "CTR", "CPC", "Conv.", "CPA"], google_rows, ["", "bad", "good", "", "good"])}</div></div>
    <div class="callout" style="margin-top:16px"><strong>Disfuncao Eretil pausado:</strong> a campanha foi pausada. A leitura sustenta a decisao: foram {br_money(170.97)} investidos, {br_int(53)} cliques e zero conversoes no periodo. Antes de reativar, precisa voltar com nova estrutura de termos, copy e pagina.</div>
  </section>

  <section>
    <div class="head"><div class="num">8</div><div><div class="title">Google Ads: palavras-chave e alertas</div><div class="sub">Termos com potencial e pontos de desperdicio no Search. Esta secao continua 100% Google, sem misturar com Meta.</div></div></div>
    <div class="callout" style="margin-bottom:16px"><strong>Nota de leitura:</strong> o total do Google Ads e {br_int(google["conversions"])} conversoes no periodo. A tabela abaixo mostra apenas os termos destacados no relatorio escrito: eles somam {br_int(keyword_visible_conversions)} conversoes. As outras {br_int(keyword_hidden_conversions)} conversoes existem no total da conta, mas nao vieram abertas nesse recorte de palavras-chave/termos.</div>
    {table(["Palavra-chave", "Gasto", "Cliques", "Conversoes", "CTR"], keyword_rows, ["good", "good", "good", "good", "bad"])}
  </section>

  <section>
    <div class="head"><div class="num">9</div><div><div class="title">Proximos passos</div><div class="sub">Acoes recomendadas para a proxima rodada, separando decisao de Meta e decisao de Google.</div></div></div>
    <div class="timeline">
      <div class="step"><b>01</b><h3>Meta: manter PROT - 02 em observacao</h3><p>O pos-ajuste concentrou verba nele e trouxe 12 leads. Precisa de mais janela antes de escalar, mas merece continuidade controlada.</p></div>
      <div class="step"><b>02</b><h3>Meta: reaproveitar PNCH - 05</h3><p>Foi o maior gerador do pre-ajuste. Usar o angulo/copy como base para novas variacoes, sem simplesmente duplicar o mesmo criativo.</p></div>
      <div class="step"><b>03</b><h3>Google: voltar Disfuncao so reestruturado</h3><p>Como foi pausado por gasto sem conversao, a volta deve acontecer apenas com termos, anuncios e pagina revisados.</p></div>
    </div>
  </section>
</main>
<footer>Relatorio gerado pela Luminus - Dr. Guilherme Braga - 02/07/2026. Fontes: Facebook Ads exports, videos criativos e relatorio Google Ads TXT.</footer>
</body>
</html>"""
    return html_doc


def sync_public() -> None:
    PUBLIC_REPORT_DIR.mkdir(parents=True, exist_ok=True)
    if (PUBLIC_REPORT_DIR / "videos").exists():
        shutil.rmtree(PUBLIC_REPORT_DIR / "videos")
    shutil.copytree(REPORT_DIR / "videos", PUBLIC_REPORT_DIR / "videos")
    shutil.copy2(REPORT_DIR / "index.html", PUBLIC_REPORT_DIR / "index.html")
    shutil.copy2(CLIENT_DIR / "manifest.json", PUBLIC_DIR / "manifest.json")


def update_manifest() -> None:
    manifest_path = CLIENT_DIR / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest["title"] = "Relatorio Dr. Guilherme Braga - Performance Multicanal"
    manifest["period"] = "25/06/2026 a 02/07/2026"
    manifest["publication"] = {
        "status": "publico",
        "domain": "",
        "suggestedDomain": "dr-guilherme-braga-2026-07-02.luminus.app",
    }
    manifest["notes"] = "Relatorio de Meta Ads pre/pos ajuste de publico + Google Ads Search + videos criativos."
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


def main() -> None:
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    update_manifest()
    html_doc = build_report()
    (REPORT_DIR / "index.html").write_text(html_doc, encoding="utf-8")
    sync_public()
    video_size = sum(p.stat().st_size for p in (PUBLIC_REPORT_DIR / "videos").glob("*.mp4"))
    print("report", REPORT_DIR / "index.html")
    print("public", PUBLIC_REPORT_DIR / "index.html")
    print("videos", len(list((PUBLIC_REPORT_DIR / "videos").glob("*.mp4"))), f"{video_size/1024/1024:.1f} MB")


if __name__ == "__main__":
    main()
