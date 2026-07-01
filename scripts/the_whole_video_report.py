from __future__ import annotations

import html
import math
import re
import shutil
import subprocess
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
PRIVATE = ROOT / "Relatorio" / "clientes" / "the-whole" / "2026-07-01"
PUBLIC = ROOT / "sistema" / "Relatorio" / "clientes" / "the-whole" / "2026-07-01"
ADS_FILE = PRIVATE / "fontes" / "CA---Karen-A-reu-Anúncios-1-de-jun-de-2026-30-de-jun-de-2026.xlsx"
SOURCE_DIR = PRIVATE / "fontes" / "criativos"


def money(value: float) -> str:
    return f"R$ {value:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def number(value: float) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:,.0f}".replace(",", ".")


def percent(value: float) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:.2f}%".replace(".", ",")


def slug(value: str) -> str:
    value = value.lower()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-")


def video_key(path: Path) -> tuple[str, str, str]:
    stem = path.stem.strip()
    folder = path.parent.name.strip()
    if re.search(r"kaline\s*1", stem, re.I):
        return "Kaline 1", "direct", "Kaline 1"
    if re.search(r"kaline\s*2", stem, re.I):
        return "Kaline 2", "direct", "Kaline 2"
    if re.search(r"queren", stem, re.I):
        return "Queren", "direct", "Queren"
    match = re.search(r"(?:ING|TAI)-MAI-AD\s*\((\d+)\)", stem, re.I)
    if match:
        prefix = "Ingrid" if "ING" in stem.upper() else "Tai"
        return f"{prefix} MAI {match.group(1)}", "mai", match.group(1)
    return stem, "none", stem


def load_ad_metrics() -> tuple[dict[str, dict], dict[str, dict]]:
    df = pd.read_excel(ADS_FILE)
    cols = list(df.columns)
    name_col, status_col, leads_col, spend_col, clicks_col, ctr_col = cols[2], cols[3], cols[5], cols[12], cols[19], cols[22]

    direct: dict[str, dict] = {}
    mai: dict[str, dict] = {}
    for _, row in df.iterrows():
        name = str(row[name_col]).strip()
        status = str(row[status_col]).strip()
        leads = 0 if pd.isna(row[leads_col]) else float(row[leads_col])
        spend = 0 if pd.isna(row[spend_col]) else float(row[spend_col])
        clicks = 0 if pd.isna(row[clicks_col]) else float(row[clicks_col])
        ctr = None if pd.isna(row[ctr_col]) else float(row[ctr_col])

        target = direct.get(name) or {"name": name, "status": set(), "leads": 0.0, "spend": 0.0, "clicks": 0.0, "ctrs": []}
        target["status"].add(status)
        target["leads"] += leads
        target["spend"] += spend
        target["clicks"] += clicks
        if ctr is not None:
            target["ctrs"].append(ctr)
        direct[name] = target

        match = re.search(r"MAI\s*-\s*\((\d+)\)", name, re.I)
        if match:
            key = match.group(1)
            target = mai.get(key) or {"name": f"MAI - ({key})", "status": set(), "leads": 0.0, "spend": 0.0, "clicks": 0.0, "ctrs": []}
            target["status"].add(status)
            target["leads"] += leads
            target["spend"] += spend
            target["clicks"] += clicks
            if ctr is not None:
                target["ctrs"].append(ctr)
            mai[key] = target

    for group in (direct, mai):
        for item in group.values():
            item["status"] = ", ".join(sorted(item["status"]))
            item["ctr"] = sum(item["ctrs"]) / len(item["ctrs"]) if item["ctrs"] else None
            item["cpl"] = item["spend"] / item["leads"] if item["leads"] else None
    return direct, mai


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


def build_video_cards() -> tuple[list[dict], str]:
    direct, mai = load_ad_metrics()
    source_videos = sorted(p for p in SOURCE_DIR.rglob("*") if p.is_file() and p.suffix.lower() in {".mov", ".mp4", ".m4v", ".webm"})
    cards = []
    private_video_dir = PRIVATE / "relatorio" / "videos"

    for index, source in enumerate(source_videos, start=1):
        title, match_type, key = video_key(source)
        filename = f"{index:02d}-{slug(title)}.mp4"
        private_output = private_video_dir / filename
        convert_video(source, private_output)

        if match_type == "direct":
            metrics = direct.get(key)
            match_label = "match direto pelo nome do anuncio"
        elif match_type == "mai":
            metrics = mai.get(key)
            match_label = "match por codigo MAI agregado"
        else:
            metrics = None
            match_label = "sem match no Meta"

        spend = metrics["spend"] if metrics else 0
        leads = metrics["leads"] if metrics else 0
        ran = spend > 0
        status = "Rodou no periodo" if ran else "Sem gasto identificado"
        if metrics and leads > 0:
            status = "Rodou e gerou lead"

        cards.append(
            {
                "title": title,
                "folder": source.parent.name,
                "src": f"/api/relatorios/clientes/the-whole/2026-07-01/relatorio/videos/{filename}",
                "status": status,
                "match": match_label,
                "spend": spend,
                "leads": leads,
                "clicks": metrics["clicks"] if metrics else 0,
                "ctr": metrics["ctr"] if metrics else None,
                "cpl": metrics["cpl"] if metrics else None,
                "meta_name": metrics["name"] if metrics else "-",
            }
        )

    html_cards = []
    for card in cards:
        cpl = money(card["cpl"]) + "/lead" if card["cpl"] else "-/lead"
        state_class = "good" if card["leads"] else ("warn" if card["spend"] else "bad")
        html_cards.append(
            "<article class='creative video-card'>"
            f"<video src='{html.escape(card['src'])}' controls preload='metadata' playsinline></video>"
            "<div class='creative-body'>"
            f"<strong>{html.escape(card['title'])}</strong>"
            f"<small>{html.escape(card['folder'])}</small>"
            f"<p class='video-match'>{html.escape(card['match'])}: {html.escape(card['meta_name'])}</p>"
            f"<div class='creative-meta'><b class='{state_class}'>{html.escape(card['status'])}</b>"
            f"<span>{money(card['spend'])}</span><span>{number(card['leads'])} leads</span><span>{cpl}</span>"
            f"<span>{number(card['clicks'])} cliques</span><span>CTR {percent(card['ctr'])}</span></div>"
            "</div></article>"
        )
    return cards, "".join(html_cards)


def inject_report(video_cards_html: str, video_count: int) -> None:
    for report_root in (PRIVATE, PUBLIC):
        html_path = report_root / "relatorio" / "index.html"
        content = html_path.read_text(encoding="utf-8")

        content = re.sub(r"26 imagens(?: \+ \d+ videos)*", f"26 imagens + {video_count} videos", content)
        content = content.replace(
            ".creative img{width:100%;aspect-ratio:4/5;object-fit:cover;background:#eee;display:block}",
            ".creative img,.creative video{width:100%;aspect-ratio:4/5;object-fit:cover;background:#111;display:block}.video-card video{cursor:pointer}.video-match{margin:8px 0 0;color:#75685a;font-size:11px;line-height:1.35}.creative-meta b.good{background:#ecfdf5;border-color:#bbf7d0;color:#065f46}.creative-meta b.warn{background:#fff8e5;border-color:#f5d98a;color:#7c4a03}.creative-meta b.bad{background:#fff0f0;border-color:#ffd1d1;color:#9f1239}",
        )

        if "Galeria de videos" not in content:
            marker = "<section><div class=\"head\"><div class=\"num\">6</div><div><div class=\"title\">Gasto sem resultado</div>"
            video_section = (
                "<section><div class=\"head\"><div class=\"num\">6</div><div><div class=\"title\">Galeria de videos</div>"
                "<div class=\"sub\">Videos convertidos para web e cruzados com os nomes dos anuncios no Meta. "
                "Quando o nome do arquivo nao existe igual no Meta, usamos o codigo MAI como match agregado.</div></div></div>"
                f"<div class=\"creative-grid\">{video_cards_html}</div></section>"
            )
            content = content.replace(marker, video_section + marker.replace('class="num">6', 'class="num">7').replace("Gasto sem resultado", "Gasto sem resultado"), 1)
            content = content.replace("<div class=\"num\">7</div><div><div class=\"title\">Proximos passos</div>", "<div class=\"num\">8</div><div><div class=\"title\">Proximos passos</div>")
        else:
            content = re.sub(
                r"<section><div class=\"head\"><div class=\"num\">6</div><div><div class=\"title\">Galeria de videos</div>.*?</div></section><section><div class=\"head\"><div class=\"num\">7</div><div><div class=\"title\">Gasto sem resultado</div>",
                "<section><div class=\"head\"><div class=\"num\">6</div><div><div class=\"title\">Galeria de videos</div><div class=\"sub\">Videos convertidos para web e cruzados com os nomes dos anuncios no Meta. Quando o nome do arquivo nao existe igual no Meta, usamos o codigo MAI como match agregado.</div></div></div><div class=\"creative-grid\">" + video_cards_html + "</div></section><section><div class=\"head\"><div class=\"num\">7</div><div><div class=\"title\">Gasto sem resultado</div>",
                content,
                flags=re.S,
            )

        html_path.write_text(content, encoding="utf-8")


def sync_public_videos() -> None:
    src = PRIVATE / "relatorio" / "videos"
    dst = PUBLIC / "relatorio" / "videos"
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(src, dst)


def main() -> None:
    cards, cards_html = build_video_cards()
    sync_public_videos()
    inject_report(cards_html, len(cards))
    print(f"videos={len(cards)}")
    print(f"ran={sum(1 for c in cards if c['spend'] > 0)}")
    print(f"generated={PUBLIC / 'relatorio' / 'videos'}")


if __name__ == "__main__":
    main()
