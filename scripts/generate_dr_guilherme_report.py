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


def build_report() -> str:
    pre = summarize_ads(read_xlsx("pre"))
    post = summarize_ads(read_xlsx("post"))
    campaigns = summarize_campaigns(read_xlsx("campaigns"))
    google = read_google_report()
    videos = prepare_videos(pre, post)

    meta_lead = campaigns["lead_campaign"]
    meta_eng = campaigns["engagement_campaign"]
    combined_investment = campaigns["spend"] + google["investment"]
    combined_actions = (meta_lead["results"] if meta_lead else 0) + google["conversions"]
    blended_cpa = combined_investment / combined_actions if combined_actions else None

    pre_post_rows = [
        ["Pre ajuste de publico", br_money(pre["spend"]), br_int(pre["results"]), br_money(pre["cpl"]), br_int(pre["clicks"]), br_pct(pre["ctr"]), br_int(pre["lp"])],
        ["Pos ajuste de publico", br_money(post["spend"]), br_int(post["results"]), br_money(post["cpl"]), br_int(post["clicks"]), br_pct(post["ctr"]), br_int(post["lp"])],
    ]
    pre_post_classes = ["good" if pre["results"] > post["results"] else "", "warn"]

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

    max_video_leads = max([v["results"] for v in videos] + [1])
    video_cards = []
    for video in videos:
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

    html_doc = f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relatorio Dr. Guilherme Braga - Performance Multicanal</title>
<style>
:root{{--bg:#f4efe7;--paper:#fffaf2;--ink:#17120d;--muted:#756a5d;--line:#e2d4bd;--gold:#b58a32;--gold2:#f4d98d;--green:#0e8f62;--red:#b42318;--blue:#1d4ed8;--dark:#15110d}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);font-family:Inter,Segoe UI,Arial,sans-serif;color:var(--ink);font-size:14px;line-height:1.55}}.hero{{min-height:440px;padding:58px 52px;background:radial-gradient(circle at 72% 18%,rgba(244,217,141,.42),transparent 28%),linear-gradient(135deg,#100d0a,#2e2116 54%,#78522b);color:#fff;position:relative;overflow:hidden}}.hero:after{{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:54px 54px;opacity:.55}}.hero>*{{position:relative;z-index:1}}.badge{{display:inline-block;background:var(--gold2);color:#17120d;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;border-radius:999px;margin-bottom:22px}}h1{{font-size:64px;max-width:980px;line-height:.92;letter-spacing:-.06em;margin:0 0 20px}}h1 span{{color:var(--gold2)}}.hero p{{max-width:860px;color:rgba(255,255,255,.74);font-size:17px;margin:0 0 28px}}.hero-grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;max-width:1050px}}.hero-card{{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);border-radius:22px;padding:16px}}.hero-card span{{display:block;color:rgba(255,255,255,.48);font-size:10px;text-transform:uppercase;letter-spacing:.13em;font-weight:900}}.hero-card strong{{display:block;color:var(--gold2);font-size:26px;letter-spacing:-.04em}}main{{max-width:1280px;margin:auto;padding:34px 24px}}section{{margin-bottom:38px}}.head{{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:14px;margin-bottom:18px}}.num{{width:34px;height:34px;border-radius:11px;background:#17120d;color:white;display:grid;place-items:center;font-weight:950;flex:0 0 auto}}.title{{font-size:22px;font-weight:950;letter-spacing:-.03em}}.sub{{font-size:12px;color:var(--muted);max-width:840px}}.grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}}.two{{display:grid;grid-template-columns:1fr 1fr;gap:16px}}.kpi,.panel{{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 1px 7px rgba(0,0,0,.04)}}.kpi{{border-top:4px solid var(--gold)}}.kpi.good{{border-top-color:var(--green)}}.kpi.bad{{border-top-color:var(--red)}}.kpi.blue{{border-top-color:var(--blue)}}.kpi span{{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:950;margin-bottom:6px}}.kpi strong{{display:block;font-size:28px;letter-spacing:-.045em}}.kpi small{{color:var(--muted)}}.callout{{background:#17120d;color:rgba(255,255,255,.75);border-radius:24px;padding:22px;border:1px solid rgba(255,255,255,.1)}}.callout strong{{color:var(--gold2)}}.table-wrap{{overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:18px}}table{{width:100%;border-collapse:collapse;min-width:860px}}th{{background:#17120d;color:rgba(255,255,255,.78);font-size:10px;letter-spacing:.07em;text-transform:uppercase;text-align:left;padding:10px}}td{{padding:10px;border-bottom:1px solid #eadcc8;vertical-align:top;color:#42372e}}td small{{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em}}tr.good td{{background:#ecfdf5}}tr.warn td{{background:#fff8e5}}tr.bad td{{background:#fff0f0}}.bar-row{{display:grid;grid-template-columns:210px 1fr 70px;gap:12px;align-items:center;margin:10px 0}}.bar-row span{{font-weight:800;font-size:12px}}.bar-row div{{height:12px;background:#ede0cf;border-radius:999px;overflow:hidden}}.bar-row i{{display:block;height:100%;border-radius:999px}}.bar-row b{{text-align:right}}.creative-grid{{display:grid;grid-template-columns:repeat(5,1fr);gap:16px}}.creative{{background:var(--paper);border:1px solid var(--line);border-radius:20px;overflow:hidden;box-shadow:0 1px 7px rgba(0,0,0,.05)}}.creative video{{width:100%;aspect-ratio:9/16;object-fit:cover;background:#111;display:block}}.creative-body{{padding:12px}}.creative-body strong{{display:block;font-size:13px}}.creative-body small{{display:block;color:var(--muted);font-size:10px;margin:4px 0 9px;line-height:1.35}}.creative-meta{{display:flex;flex-wrap:wrap;gap:5px}}.creative-meta span,.creative-meta b{{font-size:10px;border:1px solid #eadcc9;border-radius:999px;padding:3px 7px;background:#fff6e9;color:#4a3927}}.creative-meta b.good{{background:#ecfdf5;border-color:#bbf7d0;color:#065f46}}.creative-meta b.warn{{background:#fff8e5;border-color:#f5d98a;color:#7c4a03}}.creative-meta b.bad{{background:#fff0f0;border-color:#ffd1d1;color:#9f1239}}.mini-meter{{height:7px;background:#eadcc9;border-radius:99px;overflow:hidden;margin-bottom:9px}}.mini-meter i{{display:block;height:100%;background:linear-gradient(90deg,#b58a32,#f4d98d)}}.timeline{{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}}.step{{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px}}.step b{{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:99px;background:#17120d;color:var(--gold2);margin-bottom:10px}}footer{{background:#17120d;color:rgba(255,255,255,.58);text-align:center;padding:18px;font-size:11px}}@media(max-width:1100px){{.grid,.hero-grid{{grid-template-columns:repeat(2,1fr)}}.two,.timeline{{grid-template-columns:1fr}}.creative-grid{{grid-template-columns:repeat(2,1fr)}}h1{{font-size:48px}}}}@media(max-width:640px){{.hero{{padding:42px 20px}}main{{padding:22px 12px}}.grid,.hero-grid,.creative-grid{{grid-template-columns:1fr}}h1{{font-size:38px}}.bar-row{{grid-template-columns:1fr}}}}
</style>
</head>
<body>
<header class="hero">
  <span class="badge">Luminus Reports</span>
  <h1>Dr. Guilherme Braga <span>performance multicanal</span></h1>
  <p>Relatorio de apresentação com Facebook Ads em duas fases de criativos/publico e leitura complementar de Google Ads Search para procedimentos de urologia e andrologia.</p>
  <div class="hero-grid">
    <div class="hero-card"><span>Investimento total lido</span><strong>{br_money(combined_investment)}</strong></div>
    <div class="hero-card"><span>Acoes rastreadas</span><strong>{br_int(combined_actions)}</strong></div>
    <div class="hero-card"><span>CPA blended</span><strong>{br_money(blended_cpa)}</strong></div>
    <div class="hero-card"><span>Criativos em video</span><strong>{len(videos)}</strong></div>
  </div>
</header>
<main>
  <section>
    <div class="head"><div class="num">1</div><div><div class="title">Visao geral</div><div class="sub">Separando objetivos: Meta gerou leads via pixel e engajamento; Google Search gerou cliques em WhatsApp a partir de demanda ativa.</div></div></div>
    <div class="grid">
      {kpi("Meta Ads - investimento", br_money(campaigns["spend"]), "R$ 320,40 em teste de criativos + R$ 34,07 aquecimento")}
      {kpi("Meta Ads - leads", br_int(meta_lead["results"] if meta_lead else 0), f"CPL {br_money(meta_lead['cpr'] if meta_lead else None)}", "good")}
      {kpi("Google Ads - investimento", br_money(google["investment"]), "Search 25/06 a 02/07")}
      {kpi("Google Ads - WhatsApp", br_int(google["conversions"]), f"CPA {br_money(google['cost_per_conversion'])}", "blue")}
      {kpi("Cliques pagos", br_int((meta_lead['clicks'] if meta_lead else 0) + google['clicks']), "Meta link + Google Search")}
      {kpi("Landing page views Meta", br_int(meta_lead["lp"] if meta_lead else 0), "451 visualizacoes")}
      {kpi("CTR Google", br_pct(google["ctr"]), f"CPC {br_money(google['cpc'])}")}
      {kpi("Score Google", br_pct(google["optimization_score"]), "potencial de melhoria via orcamento/lances")}
    </div>
  </section>

  <section>
    <div class="head"><div class="num">2</div><div><div class="title">Leitura executiva</div><div class="sub">O que a combinacao dos canais mostra neste inicio de campanha.</div></div></div>
    <div class="two">
      <div class="callout"><strong>Facebook Ads:</strong> a campanha de teste de criativos conseguiu gerar volume barato de leads. O criativo PNCH - 05 foi o maior responsavel pelo volume no pre-ajuste, com 45 leads. No pos-ajuste, o gasto migrou para PROT - 02, que entregou 12 leads com CPL inicial competitivo.</div>
      <div class="callout"><strong>Google Ads:</strong> Search trouxe demanda de fundo de funil. A marca e preenchimento tecnica puxam os melhores CPAs, enquanto "Disfuncao Eretil" consome verba sem conversao e precisa de reestrutura ou negativa mais agressiva.</div>
    </div>
  </section>

  <section>
    <div class="head"><div class="num">3</div><div><div class="title">Meta Ads: pre x pos ajuste de publico</div><div class="sub">Comparacao direta entre a planilha pre ajuste e a planilha pos ajuste. O pos-ajuste ainda tem menor janela de dados, entao a leitura aqui e de direcao inicial, nao decisao final.</div></div></div>
    {table(["Fase", "Gasto", "Leads", "CPL", "Cliques link", "CTR link", "LP views"], pre_post_rows, pre_post_classes)}
  </section>

  <section>
    <div class="head"><div class="num">4</div><div><div class="title">Campanhas Meta</div><div class="sub">Separacao entre campanha de aquecimento e campanha de conversao/teste criativo.</div></div></div>
    {table(["Campanha", "Objetivo/resultado", "Gasto", "Resultados", "Custo/resultado", "Cliques", "CTR", "LP views"], campaign_rows)}
  </section>

  <section>
    <div class="head"><div class="num">5</div><div><div class="title">Criativos Meta: ranking por leads</div><div class="sub">Os principais anuncios e a distribuicao de resultado. O destaque absoluto do pre-ajuste foi PNCH - 05; o destaque do pos-ajuste foi PROT - 02.</div></div></div>
    <div class="two"><div class="panel">{meta_bars}</div><div>{table(["Anuncio", "Gasto", "Leads", "CPL", "Cliques", "CTR", "LP views"], ad_rows[:12])}</div></div>
  </section>

  <section>
    <div class="head"><div class="num">6</div><div><div class="title">Galeria de videos criativos</div><div class="sub">Videos da pasta fontes/Videos convertidos para web e cruzados com os nomes dos anuncios no Facebook.</div></div></div>
    <div class="creative-grid">{''.join(video_cards)}</div>
  </section>

  <section>
    <div class="head"><div class="num">7</div><div><div class="title">Google Ads Search</div><div class="sub">Resumo do relatorio escrito em TXT. Conversao aqui significa clique no WhatsApp, nao lead pixel do Meta.</div></div></div>
    <div class="grid">
      {kpi("Investimento Search", br_money(google["investment"]))}
      {kpi("Cliques", br_int(google["clicks"]))}
      {kpi("Conversoes WhatsApp", br_int(google["conversions"]), f"Taxa {br_pct(google['conv_rate'])}", "good")}
      {kpi("Custo por conversa", br_money(google["cost_per_conversion"]), "Clique no WhatsApp")}
    </div>
    <div class="two" style="margin-top:16px"><div class="panel">{google_bars}</div><div>{table(["Campanha", "Gasto", "Cliques", "CTR", "CPC", "Conv.", "CPA"], google_rows)}</div></div>
  </section>

  <section>
    <div class="head"><div class="num">8</div><div><div class="title">Palavras-chave e alertas</div><div class="sub">Termos com potencial e pontos de desperdicio no Search.</div></div></div>
    {table(["Palavra-chave", "Gasto", "Cliques", "Conversoes", "CTR"], keyword_rows, ["good", "good", "good", "good", "bad"])}
  </section>

  <section>
    <div class="head"><div class="num">9</div><div><div class="title">Proximos passos</div><div class="sub">Acoes recomendadas para a proxima rodada sem extrapolar alem dos dados.</div></div></div>
    <div class="timeline">
      <div class="step"><b>01</b><h3>Manter teste em PROT - 02</h3><p>O pos-ajuste concentrou verba nele e ja trouxe 12 leads. Precisa de mais janela antes de escalar, mas merece continuidade controlada.</p></div>
      <div class="step"><b>02</b><h3>Resgatar aprendizado de PNCH - 05</h3><p>Foi o maior gerador do pre-ajuste. Usar o angulo/copy como base para novas variacoes, sem simplesmente duplicar o mesmo criativo.</p></div>
      <div class="step"><b>03</b><h3>Revisar Search de Disfuncao Eretil</h3><p>No Google, esta campanha teve gasto relevante sem conversao. Revisar termos, intencao, pagina e negativas antes de aumentar verba.</p></div>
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
