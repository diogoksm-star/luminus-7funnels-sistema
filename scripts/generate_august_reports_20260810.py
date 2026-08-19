from __future__ import annotations

import html
import json
import math
import re
import unicodedata
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
META_TAX_CLUBE = 0.125
META_TAX_DEFAULT = 0.1215


def n(value) -> float:
    if value is None or pd.isna(value):
        return 0.0
    try:
        return float(value)
    except (TypeError, ValueError):
        return 0.0


def norm(value: str) -> str:
    return "".join(ch for ch in unicodedata.normalize("NFKD", str(value)) if not unicodedata.combining(ch)).lower()


def find_col(df: pd.DataFrame, *needles: str) -> str | None:
    for col in df.columns:
        text = norm(col)
        if all(needle in text for needle in needles):
            return col
    return None


def spend_col(df: pd.DataFrame) -> str:
    col = find_col(df, "valor", "gasto") or find_col(df, "valor", "usado")
    if not col:
        raise KeyError("valor gasto/usado")
    return col


def clean(value) -> str:
    if value is None or pd.isna(value):
        return ""
    text = str(value).strip()
    if text.lower() in {"nan", "nat", "none", "null"}:
        return ""
    return re.sub(r"\s+", " ", text)


def esc(value) -> str:
    return html.escape(clean(value))


def money(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"R$ {value:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def integer(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:,.0f}".replace(",", ".")


def pct(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:.2f}%".replace(".", ",")


def ratio(num: float, den: float) -> float | None:
    return num / den if den else None


def pct_num(num: float, den: float) -> float | None:
    return num / den * 100 if den else None


def delta_pct(current: float, previous: float) -> float | None:
    return (current - previous) / previous * 100 if previous else None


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


CSS = """
:root{--bg:#f4efe7;--paper:#fffaf2;--ink:#17120d;--muted:#756a5d;--line:#e2d4bd;--gold:#b58a32;--gold2:#f4d98d;--green:#0e8f62;--red:#b42318;--blue:#1d4ed8}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.55}header{min-height:410px;padding:58px 52px;background:radial-gradient(circle at 72% 18%,rgba(244,217,141,.42),transparent 28%),linear-gradient(135deg,#100d0a,#2e2116 54%,#78522b);color:#fff;position:relative;overflow:hidden}header:after{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:54px 54px;opacity:.55}header>*{position:relative;z-index:1}.tag{display:inline-block;background:var(--gold2);color:#17120d;border-radius:999px;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;margin-bottom:22px}h1{font-size:clamp(42px,6.5vw,82px);line-height:.92;letter-spacing:-.06em;margin:0 0 20px;max-width:1080px}h1 span{color:var(--gold2)}.lead{max-width:980px;color:rgba(255,255,255,.76);font-size:17px;margin:0 0 28px}main{max-width:1320px;margin:auto;padding:34px 24px}section{margin:0 0 40px}.section-head{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:14px;margin-bottom:18px}.num{width:34px;height:34px;border-radius:11px;background:#17120d;color:white;display:grid;place-items:center;font-weight:950;flex:0 0 auto}h2{font-size:24px;font-weight:950;letter-spacing:-.035em;margin:0;color:var(--ink)}.sub{font-size:12px;color:var(--muted);max-width:940px}.grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.kpi,.card{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 1px 7px rgba(0,0,0,.04);min-width:0}header .kpi{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);box-shadow:none}.kpi{border-top:4px solid var(--gold)}.kpi.good{border-top-color:var(--green)}.kpi.warn{border-top-color:#d97706}.kpi.bad{border-top-color:var(--red)}.kpi.blue{border-top-color:var(--blue)}.kpi span{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:950;margin-bottom:6px}header .kpi span{color:rgba(255,255,255,.55)}.kpi strong{display:block;font-size:28px;letter-spacing:-.045em;color:var(--ink)}header .kpi strong{color:var(--gold2)}.kpi small{color:var(--muted)}header .kpi small{color:rgba(255,255,255,.66)}.card h3{margin:0 0 12px}.table-wrap{overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:18px;max-width:100%}table{width:100%;border-collapse:collapse;min-width:980px}th{background:#17120d;color:rgba(255,255,255,.78);font-size:10px;letter-spacing:.07em;text-transform:uppercase;text-align:left;padding:10px}td{padding:10px;border-bottom:1px solid #eadcc8;vertical-align:top;color:#42372e}td small{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em;margin-top:3px}tr.good td{background:#ecfdf5}tr.warn td{background:#fff8e5}tr.bad td{background:#fff0f0}tr.blue td{background:#eef4ff}.bar-row{display:grid;grid-template-columns:minmax(170px,330px) 1fr 92px;gap:12px;align-items:center;margin:10px 0}.bar-row span{font-weight:800;font-size:12px;color:var(--ink)}.bar-row div{height:12px;background:#ede0cf;border-radius:999px;overflow:hidden}.bar-row i{display:block;height:100%;border-radius:999px}.bar-row b{text-align:right;color:var(--ink);font-size:12px}.callout{background:#17120d;color:rgba(255,255,255,.78);border-radius:24px;padding:22px;border:1px solid rgba(255,255,255,.1)}.callout strong{color:var(--gold2)}footer{background:#17120d;color:rgba(255,255,255,.58);text-align:center;padding:18px;font-size:11px}@media(max-width:1050px){.grid-4,.grid-3,.grid-2{grid-template-columns:1fr 1fr}}@media(max-width:700px){header{padding:42px 20px}main{padding:22px 12px}.grid-4,.grid-3,.grid-2{grid-template-columns:1fr}.bar-row{grid-template-columns:1fr}table{min-width:760px}}
"""


def bars(rows: list[dict], key: str, color: str = "#b58a32", limit: int = 8) -> str:
    data = sorted(rows, key=lambda row: row.get(key) or 0, reverse=True)[:limit]
    max_value = max([row.get(key) or 0 for row in data] + [1])
    return "".join(
        f"<div class='bar-row'><span>{esc(row['name'])}</span><div><i style='width:{(row.get(key) or 0) / max_value * 100:.1f}%;background:{color}'></i></div><b>{integer(row[key]) if key in {'results','clicks','lp','followers','profile_visits'} else money(row[key])}</b></div>"
        for row in data
    )


def meta_file(fontes: Path, token: str) -> pd.DataFrame:
    token = token.lower()
    for path in sorted(fontes.glob("*.xlsx")):
        if token in path.name.lower():
            return pd.read_excel(path)
    raise FileNotFoundError(token)


def meta_rows(df: pd.DataFrame, kind: str) -> list[dict]:
    name_col = (
        find_col(df, "nome", "campanha")
        if kind == "campaign"
        else find_col(df, "nome", "conjunto")
        if kind == "adset"
        else find_col(df, "nome", "anuncio")
    )
    status_col = find_col(df, "veiculacao")
    rows = []
    for _, row in df.iterrows():
        spend = n(row.get(spend_col(df)))
        results = n(row.get(find_col(df, "resultados")))
        clicks = n(row.get(find_col(df, "cliques", "link")))
        imps = n(row.get(find_col(df, "impressoes")))
        lp_col = find_col(df, "visualizacoes", "pagina")
        followers_col = find_col(df, "seguidores")
        profile_col = find_col(df, "visitas", "perfil")
        rows.append(
            {
                "name": clean(row.get(name_col)),
                "status": clean(row.get(status_col)),
                "indicator": clean(row.get(find_col(df, "indicador", "resultados"))),
                "results": results,
                "spend": spend,
                "impressions": imps,
                "reach": n(row.get(find_col(df, "alcance"))),
                "clicks": clicks,
                "all_clicks": n(row.get(find_col(df, "cliques", "todos"))),
                "lp": n(row.get(lp_col)) if lp_col else 0,
                "followers": n(row.get(followers_col)) if followers_col else 0,
                "profile_visits": n(row.get(profile_col)) if profile_col else 0,
                "cpr": ratio(spend, results),
                "ctr": pct_num(clicks, imps),
                "cpc": ratio(spend, clicks),
            }
        )
    return rows


def classify(row: dict) -> str:
    name = row["name"].upper()
    indicator = row["indicator"].lower()
    if "profile" in indicator or "SEGUIDORES" in name:
        return "Seguidores"
    if "fb_pixel_lead" in indicator or "FORMS SITE" in name:
        return "Forms Site"
    if "messaging" in indicator or "conversation" in indicator or "[WPP]" in name:
        return "WhatsApp"
    return "Sem resultado"


def summarize(rows: list[dict]) -> dict:
    return {
        "rows": sorted(rows, key=lambda row: (row["results"], row["spend"]), reverse=True),
        "spend": sum(row["spend"] for row in rows),
        "results": sum(row["results"] for row in rows),
        "clicks": sum(row["clicks"] for row in rows),
        "all_clicks": sum(row["all_clicks"] for row in rows),
        "impressions": sum(row["impressions"] for row in rows),
        "reach": sum(row["reach"] for row in rows),
        "lp": sum(row["lp"] for row in rows),
        "followers": sum(row["followers"] for row in rows),
        "profile_visits": sum(row["profile_visits"] for row in rows),
    }


def row_type(rows: list[dict], type_name: str) -> list[dict]:
    return [row for row in rows if row["type"] == type_name]


def meta_table(rows: list[dict], limit: int = 20) -> str:
    table_rows = []
    classes = []
    for row in rows[:limit]:
        table_rows.append(
            [
                f"<strong>{esc(row['name'])}</strong><small>{esc(row['indicator'])}</small>",
                esc(row["type"]),
                esc(row["status"]),
                money(row["spend"]),
                integer(row["results"]) if row["results"] else "-",
                money(row["cpr"]),
                integer(row["clicks"]),
                pct(row["ctr"]),
                integer(row["lp"]) if row["lp"] else "-",
                integer(row["followers"]) if row["followers"] else "-",
            ]
        )
        classes.append("blue" if row["type"] == "Seguidores" else ("good" if row["results"] and (row["cpr"] or 999) <= 15 else "warn" if row["results"] else ""))
    return table(["Nome", "Tipo", "Status", "Gasto", "Resultados", "Custo/result.", "Cliques", "CTR", "LP views", "Seguidores"], table_rows, classes)


def render_clube() -> str:
    client = "clube-carvao"
    date = "2026-08-10"
    fontes = ROOT / "Relatorio" / "clientes" / client / date / "fontes"
    campaigns = meta_rows(meta_file(fontes, "Campanhas"), "campaign")
    adsets = meta_rows(meta_file(fontes, "Conjuntos"), "adset")
    ads = meta_rows(meta_file(fontes, "Anúncios"), "ad")
    for bucket in (campaigns, adsets, ads):
        for row in bucket:
            row["type"] = classify(row)

    total = summarize(campaigns)
    whatsapp = summarize(row_type(campaigns, "WhatsApp"))
    forms = summarize(row_type(campaigns, "Forms Site"))
    followers = summarize(row_type(campaigns, "Seguidores"))
    commercial_spend = whatsapp["spend"] + forms["spend"]
    commercial_leads = whatsapp["results"] + forms["results"]
    commercial_cpl = ratio(commercial_spend, commercial_leads)
    july = {"spend": 5697.75, "leads": 474, "days": 31, "cpl": 12.02, "followers_results": 2083, "followers_spend": 341.45}
    current_days = 10

    comparison = table(
        ["Métrica", "Julho", "Agosto até 10/08", "Variação"],
        [
            ["Investimento comercial", money(july["spend"]), money(commercial_spend), pct(delta_pct(commercial_spend, july["spend"]))],
            ["Leads comerciais", integer(july["leads"]), integer(commercial_leads), pct(delta_pct(commercial_leads, july["leads"]))],
            ["CPL comercial", money(july["cpl"]), money(commercial_cpl), pct(delta_pct(commercial_cpl or 0, july["cpl"]))],
            ["Média diária de leads", f"{july['leads'] / july['days']:.1f}".replace(".", ","), f"{commercial_leads / current_days:.1f}".replace(".", ","), pct(delta_pct(commercial_leads / current_days, july["leads"] / july["days"]))],
            ["Média diária de gasto", money(july["spend"] / july["days"]), money(commercial_spend / current_days), pct(delta_pct(commercial_spend / current_days, july["spend"] / july["days"]))],
            ["Visitas de perfil/seguidores", integer(july["followers_results"]), integer(followers["results"]), pct(delta_pct(followers["results"], july["followers_results"]))],
        ],
    )

    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Clube Carvão - Agosto até 10/08/2026</title><style>{CSS}</style></head><body>
<header><div class="tag">Luminus Reports / Meta Ads</div><h1>Clube Carvão <span>agosto até 10/08</span></h1><p class="lead">Relatório parcial do mês de agosto, usando somente as planilhas do Clube Carvão de 01/08/2026 a 10/08/2026. Guto Ziani fica em relatório separado porque é outro perfil e outro objetivo.</p><div class="grid-4">
{kpi("Investimento Meta", money(total["spend"]), f"com imposto 12,5%: {money(total['spend'] * (1 + META_TAX_CLUBE))}")}
{kpi("Leads comerciais", integer(commercial_leads), f"WhatsApp {integer(whatsapp['results'])} + Forms {integer(forms['results'])}", "good")}
{kpi("CPL comercial", money(commercial_cpl), f"com imposto: {money(ratio(commercial_spend * (1 + META_TAX_CLUBE), commercial_leads))}", "good")}
{kpi("Campanha seguidores", integer(followers["results"]), f"{integer(followers['followers'])} seguidores atribuídos", "blue")}
</div></header><main>
<section><div class="section-head"><div class="num">1</div><div><h2>Resumo geral</h2><div class="sub">O mês ainda está parcial. A leitura principal é lead comercial separado de campanha de crescimento de perfil.</div></div></div><div class="grid-4">
{kpi("Gasto comercial", money(commercial_spend), "WhatsApp + Forms Site")}
{kpi("Leads WhatsApp", integer(whatsapp["results"]), f"CPL {money(ratio(whatsapp['spend'], whatsapp['results']))}")}
{kpi("Leads Forms Site", integer(forms["results"]), f"CPL {money(ratio(forms['spend'], forms['results']))}", "good")}
{kpi("LP views Forms", integer(forms["lp"]), f"{integer(forms['clicks'])} cliques")}
{kpi("Seguidores atribuídos", integer(followers["followers"]), f"{money(ratio(followers['spend'], followers['followers']))} por seguidor", "blue")}
{kpi("Visitas perfil", integer(followers["results"]), f"{money(ratio(followers['spend'], followers['results']))} por visita", "blue")}
{kpi("Cliques gerais", integer(total["clicks"]), f"CTR {pct(pct_num(total['clicks'], total['impressions']))}")}
{kpi("Impressões", integer(total["impressions"]), f"Alcance {integer(total['reach'])}")}
</div></section>
<section><div class="section-head"><div class="num">2</div><div><h2>Comparativo com julho</h2><div class="sub">Comparação contra o fechamento de julho já existente no ecossistema. Como agosto tem 10 dias, a média diária é a leitura mais justa.</div></div></div>{comparison}</section>
<section><div class="section-head"><div class="num">3</div><div><h2>Campanhas</h2><div class="sub">WhatsApp, Forms Site e seguidores separados para não inflar CPL de lead.</div></div></div><div class="grid-2"><div class="card"><h3>Leads por campanha</h3>{bars([row for row in campaigns if row['type'] in {'WhatsApp','Forms Site'}], 'results', '#0e8f62')}</div><div class="card"><h3>Gasto por campanha</h3>{bars([row for row in campaigns if row['type'] in {'WhatsApp','Forms Site'}], 'spend')}</div></div><div style="margin-top:16px">{meta_table(sorted(campaigns, key=lambda row: (row['results'], row['spend']), reverse=True), 20)}</div></section>
<section><div class="section-head"><div class="num">4</div><div><h2>Públicos e criativos</h2><div class="sub">Conjuntos e anúncios lidos das planilhas do Clube Carvão.</div></div></div><div class="grid-2"><div class="card"><h3>Conjuntos por resultado</h3>{bars(adsets, 'results', '#1d4ed8')}</div><div class="card"><h3>Criativos por resultado</h3>{bars(ads, 'results', '#0e8f62')}</div></div><div style="margin-top:16px">{meta_table(sorted(adsets, key=lambda row: (row['results'], row['spend']), reverse=True), 20)}</div><div style="margin-top:16px">{meta_table(sorted(ads, key=lambda row: (row['results'], row['spend']), reverse=True), 30)}</div></section>
<section><div class="section-head"><div class="num">5</div><div><h2>Leitura operacional</h2><div class="sub">Sem inventar: só o que as fontes mostram.</div></div></div><div class="grid-3"><div class="card"><h3>WhatsApp</h3><p>WhatsApp segue mais barato: {integer(whatsapp['results'])} conversas com {money(whatsapp['spend'])}, CPL de {money(ratio(whatsapp['spend'], whatsapp['results']))}.</p></div><div class="card"><h3>Forms Site</h3><p>Forms trouxe {integer(forms['results'])} leads com {money(forms['spend'])}; é mais caro que WhatsApp, mas entrega página e formulário como ativo próprio.</p></div><div class="card"><h3>Seguidores</h3><p>A campanha de seguidores gerou {integer(followers['results'])} visitas/resultados e {integer(followers['followers'])} seguidores atribuídos, ficando fora dos leads comerciais.</p></div></div></section>
</main><footer>Relatório gerado pela Luminus em 10/08/2026 - Fontes: Meta Ads Clube Carvão 01/08 a 10/08.</footer></body></html>"""


def render_guto() -> str:
    client = "guto-ziani"
    date = "2026-08-10"
    fontes = ROOT / "Relatorio" / "clientes" / client / date / "fontes"
    df = next(fontes.glob("*.xlsx"))
    rows = meta_rows(pd.read_excel(df), "campaign")
    row = rows[0]
    row["type"] = "Crescimento de perfil"
    spend_tax = row["spend"] * (1 + META_TAX_DEFAULT)
    rows_html = table(
        ["Campanha", "Status", "Gasto", "Resultados", "Custo/result.", "Cliques link", "CPC link", "Seguidores", "Custo/seguidor", "Visitas perfil", "Custo/visita"],
        [[
            f"<strong>{esc(row['name'])}</strong><small>{esc(row['indicator'])}</small>",
            esc(row["status"]),
            money(row["spend"]),
            integer(row["results"]),
            money(ratio(row["spend"], row["results"])),
            integer(row["clicks"]),
            money(ratio(row["spend"], row["clicks"])),
            integer(row["followers"]),
            money(ratio(row["spend"], row["followers"])),
            integer(row["profile_visits"]),
            money(ratio(row["spend"], row["profile_visits"])),
        ]],
        ["blue"],
    )
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guto Ziani - Crescimento 10/07 a 10/08/2026</title><style>{CSS}</style></head><body>
<header><div class="tag">Luminus Reports / Crescimento</div><h1>Guto Ziani <span>10/07 a 10/08</span></h1><p class="lead">Relatório simples do perfil Guto Ziani. Aqui o objetivo não é venda direta: é clique, visita ao perfil, seguidores e aquecimento de audiência. Clube Carvão fica separado porque é outro relatório e outro período.</p><div class="grid-4">
{kpi("Investimento", money(row["spend"]), f"com imposto 12,15%: {money(spend_tax)}")}
{kpi("Resultados", integer(row["results"]), "total_profile_visits", "blue")}
{kpi("Seguidores", integer(row["followers"]), f"{money(ratio(row['spend'], row['followers']))} por seguidor", "good")}
{kpi("Cliques no link", integer(row["clicks"]), f"CPC {money(ratio(row['spend'], row['clicks']))}", "blue")}
</div></header><main>
<section><div class="section-head"><div class="num">1</div><div><h2>Resumo de crescimento</h2><div class="sub">Período 10/07/2026 a 10/08/2026, focado em audiência e perfil.</div></div></div><div class="grid-4">
{kpi("Alcance", integer(row["reach"]), f"{integer(row['impressions'])} impressões")}
{kpi("Cliques todos", integer(row["all_clicks"]), f"{money(ratio(row['spend'], row['all_clicks']))} por clique")}
{kpi("Visitas perfil", integer(row["profile_visits"]), f"{money(ratio(row['spend'], row['profile_visits']))} por visita", "blue")}
{kpi("Custo resultado", money(ratio(row["spend"], row["results"])), "resultado da campanha")}
</div><div class="callout" style="margin-top:16px"><strong>Leitura:</strong> com {money(row['spend'])} investidos, a campanha entregou {integer(row['results'])} resultados de visita/perfil, {integer(row['followers'])} seguidores atribuídos, {integer(row['profile_visits'])} visitas ao perfil do Instagram e {integer(row['clicks'])} cliques no link. É relatório de crescimento, não de captação direta.</div></section>
<section><div class="section-head"><div class="num">2</div><div><h2>Campanha</h2><div class="sub">Export único enviado para Guto Ziani.</div></div></div>{rows_html}</section>
<section><div class="section-head"><div class="num">3</div><div><h2>Próxima leitura</h2><div class="sub">O que vale acompanhar na próxima atualização.</div></div></div><div class="grid-3"><div class="card"><h3>Perfil</h3><p>Ver se os seguidores ganhos estão gerando retenção, views em stories e cliques reais no perfil.</p></div><div class="card"><h3>Conteúdo</h3><p>Usar os melhores posts como base de criativos de crescimento, mantendo gancho forte e prova visual.</p></div><div class="card"><h3>Funil</h3><p>Quando houver campanha de oferta, separar totalmente de seguidores para não confundir crescimento com venda.</p></div></div></section>
</main><footer>Relatório gerado pela Luminus em 10/08/2026 - Fonte: Meta Ads Guto Ziani 10/07 a 10/08.</footer></body></html>"""


def write_report(client: str, date: str, title: str, period: str, html_text: str, notes: str, tax_rate: float) -> None:
    slug = f"{client}-{date}"
    for base in (ROOT / "Relatorio" / "clientes" / client / date, ROOT / "sistema" / "Relatorio" / "clientes" / client / date):
        report = base / "relatorio"
        report.mkdir(parents=True, exist_ok=True)
        (report / "index.html").write_text(html_text, encoding="utf-8")
        manifest = {
            "slug": slug,
            "client": "Clube Carvao" if client == "clube-carvao" else "Guto Ziani",
            "title": title,
            "period": period,
            "reportDate": date,
            "primaryReport": "relatorio/index.html",
            "publication": {"status": "local", "domain": f"https://grupoluminus.com.br/r/{slug}"},
            "notes": notes,
            "tax": {"provider": "Meta Ads Brasil", "rate": tax_rate},
        }
        (base / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


def main() -> None:
    write_report(
        "clube-carvao",
        "2026-08-10",
        "Relatorio Clube Carvao - Agosto ate 10/08/2026",
        "01/08/2026 a 10/08/2026",
        render_clube(),
        "Relatorio parcial de agosto com Meta Ads separado entre WhatsApp, Forms Site e seguidores. Comparacao com fechamento de julho.",
        META_TAX_CLUBE,
    )
    write_report(
        "guto-ziani",
        "2026-08-10",
        "Relatorio Guto Ziani - Crescimento 10/07 a 10/08/2026",
        "10/07/2026 a 10/08/2026",
        render_guto(),
        "Relatorio simples de crescimento com foco em cliques, visitas ao perfil e seguidores.",
        META_TAX_DEFAULT,
    )
    print(ROOT / "sistema" / "Relatorio" / "clientes" / "clube-carvao" / "2026-08-10" / "relatorio" / "index.html")
    print(ROOT / "sistema" / "Relatorio" / "clientes" / "guto-ziani" / "2026-08-10" / "relatorio" / "index.html")


if __name__ == "__main__":
    main()
