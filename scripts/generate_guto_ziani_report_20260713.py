from __future__ import annotations

import html
import json
import math
import shutil
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
CLIENT_DIR = ROOT / "Relatorio" / "clientes" / "guto-ziani" / "2026-07-13"
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / "guto-ziani" / "2026-07-13"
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


def br_pct(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:.2f}%".replace(".", ",")


def safe_float(value) -> float:
    return 0.0 if pd.isna(value) else float(value)


def ratio(a: float, b: float) -> float | None:
    return a / b if b else None


def esc(value) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return ""
    return html.escape(str(value))


def find_col(df: pd.DataFrame, *needles: str) -> str:
    for col in df.columns:
        text = str(col).lower()
        if all(needle.lower() in text for needle in needles):
            return col
    raise KeyError(needles)


def read_campaigns() -> tuple[pd.DataFrame, dict[str, str]]:
    path = next(FONTES.glob("*.xlsx"))
    df = pd.read_excel(path)
    mapping = {
        "name": find_col(df, "nome da campanha"),
        "status": find_col(df, "veiculação da campanha"),
        "results": find_col(df, "resultados"),
        "indicator": find_col(df, "indicador de resultados"),
        "spend": find_col(df, "valor usado"),
        "reach": find_col(df, "alcance"),
        "impressions": find_col(df, "impress"),
        "link_clicks": find_col(df, "cliques no link"),
        "ctr_link": find_col(df, "ctr", "cliques no link"),
        "cpc_link": find_col(df, "cpc", "clique no link"),
        "all_clicks": find_col(df, "cliques (todos)"),
        "profile_visits": find_col(df, "visitas ao perfil"),
        "followers": find_col(df, "seguidores"),
        "purchases": find_col(df, "compras"),
        "ic": find_col(df, "finalizações de compra iniciadas"),
        "money": find_col(df, "grana no bolso"),
    }
    return df, mapping


def enrich(df: pd.DataFrame, m: dict[str, str]) -> pd.DataFrame:
    out = df.copy()
    for key in ("results", "spend", "reach", "impressions", "link_clicks", "all_clicks", "profile_visits", "followers", "purchases", "ic", "money"):
        out[f"_{key}"] = out[m[key]].fillna(0).astype(float)
    out["_name"] = out[m["name"]].fillna("").astype(str)
    out["_status"] = out[m["status"]].fillna("").astype(str)
    out["_indicator"] = out[m["indicator"]].fillna("").astype(str)
    out["_ctr_link"] = out[m["ctr_link"]].fillna(0).astype(float)
    out["_cpc_link"] = out[m["cpc_link"]].fillna(0).astype(float)
    return out


def campaign_kind(name: str) -> str:
    lower = name.lower()
    if "seguidores" in lower:
        return "Crescimento de perfil"
    if "live" in lower:
        return "Live / aquecimento"
    return "Outro"


def table_rows(data: pd.DataFrame) -> str:
    rows = []
    for _, row in data.sort_values("_spend", ascending=False).iterrows():
        results = row["_results"]
        cpr = ratio(row["_spend"], results)
        klass = "good" if results else "cold"
        rows.append(
            f"<tr class='{klass}'><td class='td-name'>{esc(row['_name'])}</td><td>{campaign_kind(row['_name'])}</td><td>{esc(row['_status'])}</td>"
            f"<td class='td-r'>{br_money(row['_spend'])}</td><td class='td-r'>{br_int(results) if results else '-'}</td>"
            f"<td class='td-r'>{esc(row['_indicator']) if row['_indicator'] != 'nan' else '-'}</td><td class='td-r'>{br_money(cpr) if cpr else '-'}</td>"
            f"<td class='td-r'>{br_int(row['_link_clicks'])}</td><td class='td-r'>{br_pct(row['_ctr_link'])}</td>"
            f"<td class='td-r'>{br_money(row['_cpc_link']) if row['_cpc_link'] else '-'}</td><td class='td-r'>{br_int(row['_followers'])}</td>"
            f"<td class='td-r'>{br_int(row['_profile_visits'])}</td></tr>"
        )
    return "\n".join(rows)


def build_report() -> str:
    df, mapping = read_campaigns()
    data = enrich(df, mapping)
    total_spend = safe_float(data["_spend"].sum())
    live = data[data["_name"].str.lower().str.contains("live", na=False)]
    main_live = live[~live["_name"].str.lower().str.contains("cópia|copia", regex=True, na=False)]
    followers = data[data["_name"].str.lower().str.contains("seguidores", na=False)]
    live_spend = safe_float(main_live["_spend"].sum())
    live_clicks = safe_float(main_live["_link_clicks"].sum())
    live_results = safe_float(main_live["_results"].sum())
    follower_spend = safe_float(followers["_spend"].sum())
    new_followers = safe_float(followers["_followers"].sum())
    profile_visits = safe_float(followers["_profile_visits"].sum())
    purchases = safe_float(data["_purchases"].sum())
    ic = safe_float(data["_ic"].sum())
    money = safe_float(data["_money"].sum())

    engagement_total = safe_float(data["_all_clicks"].sum())
    follower_result = safe_float(followers["_results"].sum())
    profile_cost = ratio(follower_spend, profile_visits)
    engagement_cost = ratio(total_spend, engagement_total)

    return f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Relatorio Guto Ziani - 13/07/2026</title>
<style>:root{{--bg:#f5f0e7;--ink:#15120f;--muted:#75685a;--line:#dfd1bf;--gold:#b8872d;--gold2:#f2d391;--green:#0f8f5f;--red:#b42318;--blue:#1d4ed8}}*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);font-family:Inter,Segoe UI,Arial,sans-serif;color:var(--ink);font-size:13px;line-height:1.55}}.hero{{padding:52px 44px 38px;background:radial-gradient(circle at 20% 0%,#5d3718,transparent 34%),linear-gradient(135deg,#15120f,#342115 52%,#744219);color:white}}.badge{{display:inline-block;background:var(--gold2);color:#15120f;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:6px 12px;border-radius:999px;margin-bottom:18px}}h1{{font-size:46px;line-height:.98;letter-spacing:-.055em;margin:0 0 14px}}h1 span{{color:var(--gold2)}}.hero p{{max-width:900px;color:rgba(255,255,255,.72);font-size:15px;margin:0 0 22px}}.meta{{display:flex;gap:28px;flex-wrap:wrap;border-top:1px solid rgba(255,255,255,.16);padding-top:16px}}.meta label{{display:block;text-transform:uppercase;letter-spacing:.12em;font-size:10px;color:rgba(255,255,255,.48)}}.meta strong{{color:var(--gold2);font-size:17px}}main{{max-width:1120px;margin:auto;padding:30px 22px}}section{{margin-bottom:30px}}.head{{display:flex;gap:10px;align-items:center;border-bottom:2px solid var(--line);padding-bottom:12px;margin-bottom:16px}}.num{{width:31px;height:31px;border-radius:9px;background:#17120c;color:white;display:grid;place-items:center;font-weight:950}}.title{{font-size:19px;font-weight:950}}.sub{{font-size:12px;color:var(--muted)}}.grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:13px}}.kpi{{background:white;border:1px solid var(--line);border-top:3px solid var(--gold);border-radius:14px;padding:16px;box-shadow:0 1px 5px rgba(0,0,0,.04)}}.kpi span{{display:block;color:var(--muted);font-weight:900;text-transform:uppercase;letter-spacing:.08em;font-size:10px;margin-bottom:6px}}.kpi strong{{display:block;font-size:23px;letter-spacing:-.035em}}.kpi small{{color:var(--muted)}}.kpi.good{{border-top-color:var(--green)}}.kpi.bad{{border-top-color:var(--red)}}.kpi.blue{{border-top-color:var(--blue)}}.alert{{background:white;border-left:4px solid var(--gold);border-radius:10px;padding:12px 14px;margin:10px 0;color:#44382e}}.alert.blue{{border-color:var(--blue);background:#eff6ff;color:#1e40af}}.table-wrap{{overflow:auto;background:white;border:1px solid var(--line);border-radius:14px}}table{{width:100%;border-collapse:collapse;min-width:900px}}th{{background:#17120c;color:rgba(255,255,255,.75);font-size:10px;letter-spacing:.06em;text-transform:uppercase;text-align:left;padding:9px}}td{{padding:8px 9px;border-bottom:1px solid #eee2d3;vertical-align:top;color:#473b31}}tr:nth-child(even) td{{background:#fdfaf6}}tr.good td{{background:#ecfdf5}}tr.cold td{{background:#eff6ff}}.td-name{{font-weight:900;color:#17120c}}.td-r{{text-align:right;white-space:nowrap}}footer{{background:#17120c;color:rgba(255,255,255,.55);text-align:center;padding:18px;font-size:11px}}@media(max-width:760px){{.grid{{grid-template-columns:1fr 1fr}}h1{{font-size:35px}}}}@media(max-width:520px){{.hero{{padding:38px 22px}}main{{padding:20px 12px}}.grid{{grid-template-columns:1fr}}}}</style></head>
<body><header class="hero"><span class="badge">Luminus Reports</span><h1>Guto Ziani <span>Crescimento</span></h1><p>Relatorio simples de campanhas Meta Ads do periodo. O foco aqui nao e venda direta: e crescimento de audiencia, visitas ao perfil, cliques para a live e sinais de engajamento para aquecer o ecossistema.</p><div class="meta"><div><label>Cliente</label><strong>Guto Ziani</strong></div><div><label>Periodo</label><strong>01/07 a 13/07/2026</strong></div><div><label>Foco</label><strong>Seguidores, visitas e engajamento</strong></div><div><label>Slug</label><strong>guto-ziani-2026-07-13</strong></div></div></header>
<main><section><div class="head"><div class="num">1</div><div><div class="title">Resumo de crescimento</div><div class="sub">Audiencia, perfil, live e engajamento.</div></div></div><div class="grid">
<div class="kpi"><span>Investimento</span><strong>{br_money(total_spend)}</strong><small>periodo completo</small></div>
<div class="kpi blue"><span>Cliques live</span><strong>{br_int(live_results)}</strong><small>CPC {br_money(ratio(live_spend, live_clicks))}</small></div>
<div class="kpi good"><span>Seguidores</span><strong>{br_int(new_followers)}</strong><small>{br_money(ratio(follower_spend, new_followers))} por seguidor</small></div>
<div class="kpi"><span>Visitas perfil</span><strong>{br_int(profile_visits)}</strong><small>{br_money(profile_cost)} por visita</small></div>
<div class="kpi"><span>Engajamentos</span><strong>{br_int(engagement_total)}</strong><small>{br_money(engagement_cost)} por clique total</small></div>
<div class="kpi"><span>Alcance</span><strong>{br_int(safe_float(data['_reach'].sum()))}</strong><small>{br_int(safe_float(data['_impressions'].sum()))} impressoes</small></div>
<div class="kpi"><span>Gasto seguidores</span><strong>{br_money(follower_spend)}</strong><small>{br_int(follower_result)} visitas/resultados</small></div>
<div class="kpi"><span>Gasto live</span><strong>{br_money(live_spend)}</strong><small>{br_int(live_clicks)} cliques no link</small></div>
</div><div class="alert blue"><strong>Leitura:</strong> o periodo foi de aquecimento e crescimento. A live puxou {br_int(live_results)} cliques de link por {br_money(live_spend)}, enquanto a campanha de seguidores trouxe {br_int(new_followers)} novos seguidores, {br_int(profile_visits)} visitas ao perfil e {br_int(follower_result)} resultados de visita ao perfil.</div></section>
<section><div class="head"><div class="num">2</div><div><div class="title">Campanhas</div><div class="sub">Tabela simples com o que veio no export.</div></div></div><div class="table-wrap"><table><thead><tr><th>Campanha</th><th>Tipo</th><th>Status</th><th>Gasto</th><th>Resultados</th><th>Indicador</th><th>Custo/result.</th><th>Cliques link</th><th>CTR</th><th>CPC</th><th>Seguidores</th><th>Visitas perfil</th></tr></thead><tbody>{table_rows(data)}</tbody></table></div></section>
<section><div class="head"><div class="num">3</div><div><div class="title">Proximos passos</div><div class="sub">O que olhar na proxima atualizacao.</div></div></div><div class="grid"><div class="kpi blue"><span>Live</span><strong>Medir retencao</strong><small>comentarios, directs e presenca</small></div><div class="kpi"><span>Seguidores</span><strong>Manter se qualificado</strong><small>R$ 0,42 por seguidor</small></div><div class="kpi"><span>Perfil</span><strong>Otimizar bio</strong><small>converter visita em clique/lead</small></div><div class="kpi"><span>Proxima fonte</span><strong>Anuncios</strong><small>para detalhar criativos</small></div></div></section></main><footer>Relatorio gerado pela Luminus - Guto Ziani - 13/07/2026. Sem deploy.</footer></body></html>"""


def write_manifest() -> None:
    manifest = {
        "slug": "guto-ziani-2026-07-13",
        "client": "Guto Ziani",
        "title": "Relatorio Guto Ziani - 01 a 13/07/2026",
        "period": "01/07/2026 a 13/07/2026",
        "reportDate": "2026-07-13",
        "primaryReport": "relatorio/index.html",
        "publication": {"status": "local", "domain": "https://grupoluminus.com.br/r/guto-ziani-2026-07-13"},
        "notes": "Relatorio simples gerado apenas a partir do export de campanhas.",
    }
    for target in (CLIENT_DIR, PUBLIC_DIR):
        target.mkdir(parents=True, exist_ok=True)
        (target / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


def main() -> None:
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    (REPORT_DIR / "index.html").write_text(build_report(), encoding="utf-8")
    if PUBLIC_REPORT_DIR.exists():
        shutil.rmtree(PUBLIC_REPORT_DIR)
    PUBLIC_REPORT_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy2(REPORT_DIR / "index.html", PUBLIC_REPORT_DIR / "index.html")
    write_manifest()
    print(REPORT_DIR / "index.html")
    print(PUBLIC_REPORT_DIR / "index.html")


if __name__ == "__main__":
    main()
