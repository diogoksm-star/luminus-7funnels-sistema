from __future__ import annotations

import html
import json
import math
import re
import shutil
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
CLIENT = "clube-carvao"
CLIENT_NAME = "Clube Carvao"
REPORT_DATE = "2026-08-25"
PERIOD = "01/08/2026 a 25/08/2026"
PRIVATE_DIR = ROOT / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
FONTES = PRIVATE_DIR / "fontes"
PRIVATE_REPORT = PRIVATE_DIR / "relatorio"
PUBLIC_REPORT = PUBLIC_DIR / "relatorio"
SLUG = f"{CLIENT}-{REPORT_DATE}"
META_TAX = 0.125

JULY_BASE = {
    "label": "julho fechado no ecossistema",
    "days": 31,
    "spend": 5697.75,
    "results": 474,
    "whatsapp": 399,
    "forms": 75,
    "followers": 2083,
    "clicks": 2343,
    "impressions": 236005,
}


def n(value) -> float:
    if value is None or pd.isna(value):
        return 0.0
    try:
        return float(value)
    except (TypeError, ValueError):
        return 0.0


def clean(value) -> str:
    if value is None or pd.isna(value):
        return ""
    text = str(value).strip()
    if text.lower() in {"nan", "nat", "none", "null"}:
        return ""
    return re.sub(r"\s+", " ", text)


def esc(value) -> str:
    return html.escape(clean(value))


def money(value: float | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"R$ {value:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def integer(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:,.0f}".replace(",", ".")


def pct(value: float | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:.2f}%".replace(".", ",")


def ratio(num: float, den: float) -> float | None:
    return num / den if den else None


def pct_num(num: float, den: float) -> float | None:
    return (num / den * 100) if den else None


def delta_pct(current: float, previous: float) -> float | None:
    return ((current - previous) / previous * 100) if previous else None


def first_file(token: str) -> Path:
    lowered = token.lower()
    for path in sorted(FONTES.glob("*.xlsx")):
        if lowered in path.name.lower():
            return path
    raise FileNotFoundError(token)


def read_meta(token: str) -> pd.DataFrame:
    return pd.read_excel(first_file(token))


def meta_row(row: pd.Series, kind: str) -> dict:
    if kind == "campaign":
        imp_idx, clicks_idx, ctr_idx, lp_idx, followers_idx = 14, 16, 19, 23, 25
    elif kind == "adset":
        imp_idx, clicks_idx, ctr_idx, lp_idx, followers_idx = 15, 17, 20, 24, 26
    else:
        imp_idx, clicks_idx, ctr_idx, lp_idx, followers_idx = 17, 19, 22, 26, 28
    spend = n(row.iloc[12])
    results = n(row.iloc[5])
    clicks = n(row.iloc[clicks_idx])
    impressions = n(row.iloc[imp_idx])
    lp = n(row.iloc[lp_idx])
    return {
        "name": clean(row.iloc[2]),
        "status": clean(row.iloc[3]),
        "results": results,
        "indicator": clean(row.iloc[6]),
        "reach": n(row.iloc[7]),
        "frequency": n(row.iloc[8]),
        "cost_per_result": ratio(spend, results),
        "spend": spend,
        "impressions": impressions,
        "clicks": clicks,
        "ctr": n(row.iloc[ctr_idx]),
        "all_clicks": n(row.iloc[20 if kind == "campaign" else (21 if kind == "adset" else 23)]),
        "lp": lp,
        "followers": n(row.iloc[followers_idx]),
        "lp_rate": pct_num(lp, clicks),
        "quality": clean(row.iloc[14]) if kind == "ad" else "",
        "engagement": clean(row.iloc[15]) if kind == "ad" else "",
        "conversion_rank": clean(row.iloc[16]) if kind == "ad" else "",
    }


def classify(row: dict) -> str:
    name = row["name"].upper()
    indicator = row["indicator"].lower()
    if "FORMS SITE" in name or "fb_pixel_lead" in indicator:
        return "Forms site"
    if "leadgen" in indicator or "FORMS NAT" in name:
        return "Forms nativo"
    if "messaging" in indicator or "conversation" in indicator or "[WPP]" in name:
        return "WhatsApp"
    if "profile" in indicator or "SEGUIDORES" in name:
        return "Seguidores"
    return "Sem resultado"


def summarize(rows: list[dict]) -> dict:
    spend = sum(row["spend"] for row in rows)
    results = sum(row["results"] for row in rows)
    clicks = sum(row["clicks"] for row in rows)
    impressions = sum(row["impressions"] for row in rows)
    lp = sum(row["lp"] for row in rows)
    return {
        "rows": sorted(rows, key=lambda item: (item["results"], item["spend"]), reverse=True),
        "spend": spend,
        "results": results,
        "clicks": clicks,
        "impressions": impressions,
        "lp": lp,
        "cpr": ratio(spend, results),
        "ctr": pct_num(clicks, impressions),
        "cpc": ratio(spend, clicks),
        "lp_rate": pct_num(lp, clicks),
    }


def meta_data() -> dict:
    campaigns = [meta_row(row, "campaign") for _, row in read_meta("Campanhas").iterrows()]
    adsets = [meta_row(row, "adset") for _, row in read_meta("Conjuntos").iterrows()]
    ads_path = next(path for path in FONTES.glob("*.xlsx") if "Campanhas" not in path.name and "Conjuntos" not in path.name)
    ads = [meta_row(row, "ad") for _, row in pd.read_excel(ads_path).iterrows()]
    for bucket in (campaigns, adsets, ads):
        for row in bucket:
            row["type"] = classify(row)

    def by_type(rows: list[dict], type_name: str) -> dict:
        return summarize([row for row in rows if row["type"] == type_name])

    return {
        "campaigns": summarize(campaigns),
        "campaigns_whatsapp": by_type(campaigns, "WhatsApp"),
        "campaigns_site": by_type(campaigns, "Forms site"),
        "campaigns_native": by_type(campaigns, "Forms nativo"),
        "campaigns_followers": by_type(campaigns, "Seguidores"),
        "campaigns_no_result": by_type(campaigns, "Sem resultado"),
        "adsets": summarize(adsets),
        "ads": summarize(ads),
        "ads_whatsapp": by_type(ads, "WhatsApp"),
        "ads_site": by_type(ads, "Forms site"),
        "ads_followers": by_type(ads, "Seguidores"),
    }


def kpi(label: str, value: str, note: str = "", cls: str = "") -> str:
    return f"<div class='kpi {cls}'><span>{esc(label)}</span><strong>{esc(value)}</strong><small>{esc(note)}</small></div>"


def table(headers: list[str], rows: list[list[str]], classes: list[str] | None = None) -> str:
    classes = classes or ["" for _ in rows]
    body = "".join("<tr class='%s'>%s</tr>" % (classes[i], "".join(f"<td>{cell}</td>" for cell in row)) for i, row in enumerate(rows))
    head = "".join(f"<th>{esc(header)}</th>" for header in headers)
    return f"<div class='table-wrap'><table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>"


def row_class(row: dict) -> str:
    if row["type"] == "Seguidores":
        return "blue"
    if row["type"] == "Forms site":
        return "site"
    if row["type"] == "Sem resultado" and row["spend"] > 25:
        return "bad"
    if row["results"] and row["cost_per_result"] and row["cost_per_result"] <= 15:
        return "good"
    return "warn" if row["results"] else ""


def meta_table(rows: list[dict], limit: int = 30, include_quality: bool = False) -> str:
    table_rows = []
    classes = []
    for row in rows[:limit]:
        base = [
            f"<strong>{esc(row['name'])}</strong><small>{esc(row['indicator'])}</small>",
            esc(row["type"]),
            esc(row["status"]),
            money(row["spend"]),
            integer(row["results"]) if row["results"] else "-",
            money(row["cost_per_result"]),
            integer(row["clicks"]),
            pct(row["ctr"]),
            integer(row["lp"]) if row["lp"] else "-",
            pct(row["lp_rate"]),
        ]
        if include_quality:
            base.append(esc(row["quality"]))
        table_rows.append(base)
        classes.append(row_class(row))
    headers = ["Nome", "Tipo", "Status", "Gasto", "Resultados", "Custo/result.", "Cliques", "CTR", "LP views", "LP/clique"]
    if include_quality:
        headers.append("Qualidade")
    return table(headers, table_rows, classes)


def bars(rows: list[dict], key: str, color: str = "#b58a32", limit: int = 8) -> str:
    data = sorted(rows, key=lambda row: row[key], reverse=True)[:limit]
    max_value = max([row[key] for row in data] + [1])
    return "".join(
        f"<div class='bar-row'><span>{esc(row['name'])}</span><div><i style='width:{row[key] / max_value * 100:.1f}%;background:{color}'></i></div><b>{integer(row[key]) if key == 'results' else money(row[key])}</b></div>"
        for row in data
    )


def comparison_table(current: dict) -> str:
    base_daily_spend = JULY_BASE["spend"] / JULY_BASE["days"]
    base_daily_results = JULY_BASE["results"] / JULY_BASE["days"]
    current_daily_spend = current["core_spend"] / 25
    current_daily_results = current["core_leads"] / 25
    base_cpr = ratio(JULY_BASE["spend"], JULY_BASE["results"])
    current_cpr = ratio(current["core_spend"], current["core_leads"])
    rows = [
        ["Investimento comercial", money(JULY_BASE["spend"]), money(current["core_spend"]), pct(delta_pct(current["core_spend"], JULY_BASE["spend"]))],
        ["Resultados comerciais", integer(JULY_BASE["results"]), integer(current["core_leads"]), pct(delta_pct(current["core_leads"], JULY_BASE["results"]))],
        ["Custo por resultado", money(base_cpr), money(current_cpr), pct(delta_pct(current_cpr or 0, base_cpr or 0))],
        ["Media diaria de gasto", money(base_daily_spend), money(current_daily_spend), pct(delta_pct(current_daily_spend, base_daily_spend))],
        ["Media diaria de resultado", f"{base_daily_results:.1f}".replace(".", ","), f"{current_daily_results:.1f}".replace(".", ","), pct(delta_pct(current_daily_results, base_daily_results))],
        ["WhatsApp", integer(JULY_BASE["whatsapp"]), integer(current["whatsapp_leads"]), pct(delta_pct(current["whatsapp_leads"], JULY_BASE["whatsapp"]))],
        ["Forms Site", integer(JULY_BASE["forms"]), integer(current["forms_leads"]), pct(delta_pct(current["forms_leads"], JULY_BASE["forms"]))],
        ["Visitas de perfil/seguidores", integer(JULY_BASE["followers"]), integer(current["followers_results"]), pct(delta_pct(current["followers_results"], JULY_BASE["followers"]))],
    ]
    return table(["Metrica", "Julho fechado", "Agosto ate 25/08", "Variação"], rows)


def render() -> str:
    meta = meta_data()
    total = meta["campaigns"]
    whatsapp = meta["campaigns_whatsapp"]
    site = meta["campaigns_site"]
    native = meta["campaigns_native"]
    followers = meta["campaigns_followers"]
    no_result = meta["campaigns_no_result"]
    core_spend = whatsapp["spend"] + site["spend"]
    core_leads = whatsapp["results"] + site["results"]
    core_cpl = ratio(core_spend, core_leads)
    followers_with_tax = followers["spend"] * (1 + META_TAX)
    total_with_tax = total["spend"] * (1 + META_TAX)
    core_with_tax = core_spend * (1 + META_TAX)
    current = {
        "core_spend": core_spend,
        "core_leads": core_leads,
        "whatsapp_leads": whatsapp["results"],
        "forms_leads": site["results"] + native["results"],
        "followers_results": followers["results"],
    }

    css = """
:root{--bg:#f4efe7;--paper:#fffaf2;--ink:#17120d;--muted:#756a5d;--line:#e2d4bd;--gold:#b58a32;--gold2:#f4d98d;--green:#0e8f62;--red:#b42318;--blue:#1d4ed8;--purple:#7c3aed}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.55}header{min-height:410px;padding:58px 52px;background:radial-gradient(circle at 72% 18%,rgba(244,217,141,.42),transparent 28%),linear-gradient(135deg,#100d0a,#2e2116 54%,#78522b);color:#fff;position:relative;overflow:hidden}header:after{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:54px 54px;opacity:.55}header>*{position:relative;z-index:1}.tag{display:inline-block;background:var(--gold2);color:#17120d;border-radius:999px;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;margin-bottom:22px}h1{font-size:clamp(42px,6.5vw,82px);line-height:.92;letter-spacing:-.06em;margin:0 0 20px;max-width:1000px}h1 span{color:var(--gold2)}.lead{max-width:980px;color:rgba(255,255,255,.76);font-size:17px;margin:0 0 28px}main{max-width:1320px;margin:auto;padding:34px 24px}section{margin:0 0 40px}.section-head{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:14px;margin-bottom:18px}.num{width:34px;height:34px;border-radius:11px;background:#17120d;color:white;display:grid;place-items:center;font-weight:950;flex:0 0 auto}h2{font-size:24px;font-weight:950;letter-spacing:-.035em;margin:0;color:var(--ink)}.sub{font-size:12px;color:var(--muted);max-width:940px}.grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.kpi,.card{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 1px 7px rgba(0,0,0,.04);min-width:0}header .kpi{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);box-shadow:none}.kpi{border-top:4px solid var(--gold)}.kpi.good{border-top-color:var(--green)}.kpi.warn{border-top-color:#d97706}.kpi.bad{border-top-color:var(--red)}.kpi.blue{border-top-color:var(--blue)}.kpi.purple{border-top-color:var(--purple)}.kpi.hero-metric{border-top-color:var(--gold2);box-shadow:0 0 0 1px rgba(244,217,141,.18),0 18px 50px rgba(0,0,0,.16)}.kpi span{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:950;margin-bottom:6px}header .kpi span{color:rgba(255,255,255,.55)}.kpi strong{display:block;font-size:28px;letter-spacing:-.045em;color:var(--ink)}.kpi.hero-metric strong{font-size:clamp(40px,4vw,54px);line-height:.95}header .kpi strong{color:var(--gold2)}.kpi small{color:var(--muted)}header .kpi small{color:rgba(255,255,255,.66)}.card h3{margin:0 0 12px}.table-wrap{overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:18px;max-width:100%}table{width:100%;border-collapse:collapse;min-width:980px}th{background:#17120d;color:rgba(255,255,255,.78);font-size:10px;letter-spacing:.07em;text-transform:uppercase;text-align:left;padding:10px}td{padding:10px;border-bottom:1px solid #eadcc8;vertical-align:top;color:#42372e}td small{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em;margin-top:3px}tr.good td{background:#ecfdf5}tr.warn td{background:#fff8e5}tr.bad td{background:#fff0f0}tr.site td{background:#eff6ff}tr.blue td{background:#eef4ff}.bar-row{display:grid;grid-template-columns:minmax(170px,320px) 1fr 92px;gap:12px;align-items:center;margin:10px 0}.bar-row span{font-weight:800;font-size:12px;color:var(--ink)}.bar-row div{height:12px;background:#ede0cf;border-radius:999px;overflow:hidden}.bar-row i{display:block;height:100%;border-radius:999px}.bar-row b{text-align:right;color:var(--ink);font-size:12px}.callout{background:#17120d;color:rgba(255,255,255,.78);border-radius:24px;padding:22px;border:1px solid rgba(255,255,255,.1)}.callout strong{color:var(--gold2)}footer{background:#17120d;color:rgba(255,255,255,.58);text-align:center;padding:18px;font-size:11px}@media(max-width:1050px){.grid-4,.grid-3,.grid-2{grid-template-columns:1fr 1fr}}@media(max-width:700px){header{padding:42px 20px}main{padding:22px 12px}.grid-4,.grid-3,.grid-2{grid-template-columns:1fr}.bar-row{grid-template-columns:1fr}}
"""

    return f"""<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Relatorio Clube Carvao - 25/08/2026</title><style>{css}</style></head>
<body>
<header>
  <div class="tag">Luminus Reports / Meta Ads</div>
  <h1>Clube Carvao <span>{PERIOD}</span></h1>
  <p class="lead">Relatorio parcial de agosto com leitura separada entre WhatsApp, Forms Site e campanha de seguidores. A frente de seguidores nao entra no CPL comercial, mas entra como ativo de crescimento: aumenta publico, prova social e base quente para remarketing.</p>
  <div class="grid-4">
    {kpi("Investimento Meta", money(total["spend"]), f"com imposto: {money(total_with_tax)}")}
    {kpi("Leads comerciais", integer(core_leads), "WhatsApp + Forms Site", "good")}
    {kpi("CPL comercial", money(core_cpl), f"com imposto: {money(ratio(core_with_tax, core_leads))}", "good")}
      {kpi("Seguidores atribuídos", integer(sum(row.get('followers', 0) for row in followers['rows'])), f"{integer(followers['results'])} visitas atribuídas", "blue hero-metric")}
  </div>
</header>
<main>
  <section>
    <div class="section-head"><div class="num">1</div><div><h2>Resumo geral</h2><div class="sub">Resultados comerciais ficam separados de seguidores e forms nativo/teste.</div></div></div>
    <div class="grid-4">
      {kpi("Gasto comercial", money(core_spend), "WhatsApp + Forms Site")}
      {kpi("Leads gerais", integer(core_leads), f"{integer(whatsapp['results'])} WPP + {integer(site['results'])} Forms Site", "good")}
      {kpi("Leads WhatsApp", integer(whatsapp["results"]), f"CPL {money(whatsapp['cpr'])}")}
      {kpi("Leads Forms Site", integer(site["results"]), f"CPL {money(site['cpr'])}", "good")}
      {kpi("Gasto WhatsApp", money(whatsapp["spend"]), f"{integer(whatsapp['clicks'])} cliques")}
      {kpi("Gasto Forms Site", money(site["spend"]), f"{integer(site['lp'])} LP views")}
      {kpi("Custo seguidor/visita", money(followers["cpr"]), f"com imposto: {money(ratio(followers_with_tax, followers['results']))}", "blue")}
      {kpi("Forms nativo/teste", integer(native["results"]), f"{money(native['spend'])} investidos", "warn")}
      {kpi("Sem resultado", money(no_result["spend"]), "gasto sem conversao Meta", "bad")}
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">2</div><div><h2>Comparativo com julho</h2><div class="sub">Julho fechado usado como base. Como agosto ainda esta em andamento, a média diária é a leitura mais justa.</div></div></div>
    {comparison_table(current)}
    <div class="grid-3" style="margin-top:16px">
      <div class="card"><h3>Leitura</h3><p>Agosto ate 25/08 soma {integer(core_leads)} leads comerciais contra {integer(JULY_BASE['results'])} no fechamento de julho. A leitura principal é que o volume diario caiu um pouco, mas Forms Site ganhou peso.</p></div>
      <div class="card"><h3>Custo</h3><p>O CPL comercial parcial de agosto ficou em {money(core_cpl)} contra {money(ratio(JULY_BASE['spend'], JULY_BASE['results']))} em julho. O custo subiu porque Forms Site representa uma fatia maior do volume comercial.</p></div>
      <div class="card"><h3>Seguidores ganhou escala</h3><p>A campanha de seguidores saiu de {integer(JULY_BASE['followers'])} visitas/resultados em julho para {integer(followers['results'])} em agosto ate 25/08. Isso nao e lead direto, mas aumenta base quente e reduz dependencia de publico frio.</p></div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">3</div><div><h2>Meta Ads por canal</h2><div class="sub">WhatsApp, Forms Site, Forms nativo/teste, seguidores e gasto sem resultado.</div></div></div>
    <div class="grid-4">
      {kpi("Cliques gerais", integer(total["clicks"]), f"CTR {pct(total['ctr'])}")}
      {kpi("Impressões", integer(total["impressions"]), f"CPM {money(ratio(total['spend'], total['impressions']) * 1000)}")}
      {kpi("LP views Forms", integer(site["lp"]), f"{pct(site['lp_rate'])} dos cliques Forms")}
      {kpi("CPC comercial", money(ratio(core_spend, whatsapp["clicks"] + site["clicks"])), "WhatsApp + Forms Site")}
    </div>
    <div style="margin-top:16px">{meta_table(meta["campaigns"]["rows"], 20)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">4</div><div><h2>Campanha de seguidores</h2><div class="sub">Crescimento de perfil separado da geração de leads. O resultado aqui é visita/seguidor da campanha, não conversa comercial.</div></div></div>
    <div class="grid-4">
      {kpi("Seguidores atribuídos", integer(sum(row.get("followers", 0) for row in followers["rows"])), f"{integer(followers['results'])} visitas atribuídas", "blue hero-metric")}
      {kpi("Investimento", money(followers["spend"]), "campanha [INSTA] [SEGUIDORES]", "blue")}
      {kpi("Visitas de perfil", integer(followers["results"]), "resultado principal da campanha", "blue")}
      {kpi("Custo por seguidor", money(ratio(followers["spend"], sum(row.get("followers", 0) for row in followers["rows"]))), "gasto dividido por seguidores", "blue")}
      {kpi("Com imposto Meta", money(ratio(followers_with_tax, followers["results"])), f"base {money(followers_with_tax)}", "blue")}
    </div>
    <div class="grid-2" style="margin-top:16px">
      <div class="card"><h3>Cálculo</h3><p>{money(followers["spend"])} investidos geraram {integer(followers["results"])} visitas de perfil e {integer(sum(row.get("followers", 0) for row in followers["rows"]))} seguidores atribuídos. O custo por visita ficou em {money(followers["cpr"])}; o custo por seguidor ficou em {money(ratio(followers["spend"], sum(row.get("followers", 0) for row in followers["rows"])))}.</p></div>
      <div class="card"><h3>Como interpretar</h3><p>Essa verba ajudou a aquecer o perfil, aumentar publico proprietario e criar uma base melhor para remarketing. Para lead, a leitura principal continua WhatsApp + Forms Site; para crescimento de marca, seguidores e visitas de perfil precisam ser acompanhados em paralelo.</p></div>
    </div>
    <div class="callout" style="margin-top:16px"><strong>Leitura da frente de seguidores:</strong> agosto ja esta {pct(delta_pct(followers['results'], JULY_BASE['followers']))} acima de julho em visitas/resultados de perfil. A campanha nao prova venda sozinha, mas melhora distribuicao, audiencia quente e autoridade percebida do Clube Carvao.</div>
    <div style="margin-top:16px">{meta_table(followers["rows"], 10)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">5</div><div><h2>Campanhas e públicos vencedores</h2><div class="sub">Leitura do que puxou volume comercial.</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Resultados por campanha</h3>{bars([row for row in meta["campaigns"]["rows"] if row["type"] in {"WhatsApp", "Forms site"}], "results", "#0e8f62")}</div>
      <div class="card"><h3>Gasto por campanha</h3>{bars([row for row in meta["campaigns"]["rows"] if row["type"] in {"WhatsApp", "Forms site"}], "spend")}</div>
    </div>
    <div style="margin-top:16px">{meta_table(meta["adsets"]["rows"], 20)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">6</div><div><h2>Criativos</h2><div class="sub">Ranking por criativo. O anúncio de seguidores entra separado porque não é lead comercial.</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Leads por criativo comercial</h3>{bars([row for row in meta["ads"]["rows"] if row["type"] in {"WhatsApp", "Forms site"}], "results", "#1d4ed8", 10)}</div>
      <div class="card"><h3>Gasto por criativo comercial</h3>{bars([row for row in meta["ads"]["rows"] if row["type"] in {"WhatsApp", "Forms site"}], "spend", "#b58a32", 10)}</div>
    </div>
    <div style="margin-top:16px">{meta_table(meta["ads"]["rows"], 30, include_quality=True)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">7</div><div><h2>Leitura executiva</h2><div class="sub">Conclusão operacional do mês.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>WhatsApp segue eficiente</h3><p>Agosto ate 25/08 soma {integer(whatsapp['results'])} conversas e custo médio de {money(whatsapp['cpr'])}. A campanha [24/06] [WPP] [LEADS] [ABERTO] foi o maior motor, com {integer(whatsapp['rows'][0]['results'])} conversas.</p></div>
      <div class="card"><h3>Forms Site ganhou peso</h3><p>Forms Site somou {integer(site['results'])} leads com {money(site['spend'])} investidos e {integer(site['lp'])} visualizações de página. O criativo "Um show de gastronomia!" carregou a operação de forms.</p></div>
      <div class="card"><h3>Seguidores virou ativo</h3><p>A campanha de seguidores entregou {integer(followers['results'])} visitas ao perfil e {integer(sum(row.get("followers", 0) for row in followers["rows"]))} seguidores atribuídos. Ela ajuda presença, remarketing e prova social, mas precisa ficar fora do CPL comercial.</p></div>
    </div>
    <div class="callout" style="margin-top:16px"><strong>Próxima rodada:</strong> manter separação diária entre WhatsApp, Forms Site e seguidores; cruzar Forms Site com CRM/respostas para qualificar verba, convidados e potencial; e derivar criativos de "Um show de gastronomia!" e "COMPILADO", que concentram resultado no mês.</div>
  </section>
</main>
<footer>Relatorio gerado pela Luminus em 25/08/2026 - Fontes: Meta Ads 01/08 a 25/08/2026.</footer>
</body></html>"""


def write_outputs() -> None:
    html_main = render()
    for directory in (PRIVATE_REPORT, PUBLIC_REPORT):
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "index.html").write_text(html_main, encoding="utf-8")
    manifest = {
        "slug": SLUG,
        "client": CLIENT_NAME,
        "title": "Relatorio Clube Carvao - Agosto ate 25/08/2026",
        "period": PERIOD,
        "reportDate": REPORT_DATE,
        "primaryReport": "relatorio/index.html",
        "publication": {"status": "local", "domain": f"https://grupoluminus.com.br/r/{SLUG}"},
        "notes": "Relatorio parcial de agosto com comparação contra fechamento de julho. Seguidores separados de leads comerciais.",
        "tax": {"provider": "Meta Ads Brasil", "rate": META_TAX},
    }
    for directory in (PRIVATE_DIR, PUBLIC_DIR):
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    for path in (PRIVATE_DIR / "fontes").glob("*"):
        target = PUBLIC_DIR / "fontes" / path.name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, target)


if __name__ == "__main__":
    write_outputs()
    print(PUBLIC_REPORT / "index.html")
