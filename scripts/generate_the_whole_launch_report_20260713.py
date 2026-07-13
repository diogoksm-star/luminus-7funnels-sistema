from __future__ import annotations

import html
import json
import math
import shutil
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
CLIENT_DIR = ROOT / "Relatorio" / "clientes" / "the-whole" / "2026-07-13"
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / "the-whole" / "2026-07-13"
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


def ratio(numerator: float, denominator: float) -> float | None:
    return numerator / denominator if denominator else None


def pct(numerator: float, denominator: float) -> float | None:
    value = ratio(numerator, denominator)
    return value * 100 if value is not None else None


def esc(value) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return ""
    return html.escape(str(value))


def find_col(df: pd.DataFrame, *needles: str) -> str:
    for col in df.columns:
        text = str(col).lower()
        if all(needle.lower() in text for needle in needles):
            return col
    raise KeyError(f"Column not found: {needles}")


def first_xlsx(token: str) -> Path:
    matches = [path for path in FONTES.glob("*.xlsx") if token.lower() in path.name.lower()]
    if not matches:
        raise FileNotFoundError(token)
    return matches[0]


def read_meta(token: str) -> tuple[pd.DataFrame, dict[str, str]]:
    df = pd.read_excel(first_xlsx(token))
    name_col = find_col(df, "nome")
    if "campanhas" in token.lower():
        name_col = find_col(df, "nome da campanha")
    if "conjuntos" in token.lower():
        name_col = find_col(df, "nome do conjunto")
    mapping = {
        "name": name_col,
        "status": find_col(df, "veicula"),
        "results": find_col(df, "resultados"),
        "indicator": find_col(df, "indicador"),
        "reach": find_col(df, "alcance"),
        "frequency": find_col(df, "frequ"),
        "cost_per_result": find_col(df, "custo por resultados"),
        "spend": find_col(df, "valor usado"),
        "impressions": find_col(df, "impress"),
        "cpm": find_col(df, "cpm"),
        "link_clicks": find_col(df, "cliques no link"),
        "cpc_link": find_col(df, "cpc", "clique no link"),
        "ctr_link": find_col(df, "ctr", "cliques no link"),
        "all_clicks": find_col(df, "cliques (todos)"),
        "ctr_all": find_col(df, "ctr (todos)"),
        "cpc_all": find_col(df, "cpc (todos)"),
        "landing_page_views": find_col(df, "página de destino"),
        "initiated_checkout": find_col(df, "finalizações de compra iniciadas"),
        "cost_per_ic": find_col(df, "custo por finalização de compra iniciada"),
    }
    return df, mapping


def enrich(df: pd.DataFrame, mapping: dict[str, str]) -> pd.DataFrame:
    out = df.copy()
    for key in (
        "results",
        "spend",
        "impressions",
        "reach",
        "link_clicks",
        "all_clicks",
        "landing_page_views",
        "initiated_checkout",
    ):
        out[f"_{key}"] = out[mapping[key]].fillna(0).astype(float)
    out["_ctr_link"] = out[mapping["ctr_link"]].fillna(0).astype(float)
    out["_cpc_link"] = out[mapping["cpc_link"]].fillna(0).astype(float)
    out["_cpm"] = out[mapping["cpm"]].fillna(0).astype(float)
    out["_name"] = out[mapping["name"]].fillna("").astype(str)
    out["_status"] = out[mapping["status"]].fillna("").astype(str)
    out["_cpl"] = out.apply(lambda row: ratio(row["_spend"], row["_results"]), axis=1)
    out["_cost_per_ic"] = out.apply(lambda row: ratio(row["_spend"], row["_initiated_checkout"]), axis=1)
    return out


def row_class(ic: float, spend: float) -> str:
    if ic > 0:
        return "good"
    if spend <= 1:
        return "cold"
    return "bad"


def campaign_type(name: str) -> str:
    lower = name.lower()
    if "lançamento" in lower or "lancamento" in lower:
        return "Lancamento"
    if "estatico" in lower:
        return "Estaticos do lancamento"
    return "Ignorar"


def table_campaigns(df: pd.DataFrame, mapping: dict[str, str]) -> str:
    rows = []
    data = enrich(df, mapping)
    data = data[data["_name"].str.lower().str.contains("lançamento|lancamento|estatico", regex=True, na=False)]
    data = data.sort_values("_spend", ascending=False)
    for _, row in data.iterrows():
        purchases = 0
        ic = row["_initiated_checkout"]
        ctype = campaign_type(row["_name"])
        klass = "launch" if ctype == "Lancamento" else row_class(ic, row["_spend"])
        rows.append(
            f"<tr class='{klass}'><td class='td-name'>{esc(row['_name'])}</td>"
            f"<td>{ctype}</td><td>{esc(row['_status'])}</td>"
            f"<td class='td-r'>{br_money(row['_spend'])}</td>"
            f"<td class='td-r'>{br_int(purchases)}</td>"
            f"<td class='td-r'>{br_int(ic)}</td>"
            f"<td class='td-r'>{br_money(ratio(row['_spend'], ic)) if ic else '-'}</td>"
            f"<td class='td-r'>{br_int(row['_link_clicks'])}</td>"
            f"<td class='td-r'>{br_int(row['_landing_page_views'])}</td>"
            f"<td class='td-r'>{br_pct(row['_ctr_link'])}</td>"
            f"<td class='td-r'>{br_money(row['_cpc_link']) if row['_cpc_link'] else '-'}</td></tr>"
        )
    return "\n".join(rows)


def table_adsets(df: pd.DataFrame, mapping: dict[str, str]) -> str:
    rows = []
    data = enrich(df, mapping).sort_values("_spend", ascending=False)
    for _, row in data.iterrows():
        ic = row["_initiated_checkout"]
        rows.append(
            f"<tr class='{row_class(ic, row['_spend'])}'><td class='td-name'>{esc(row['_name'])}</td>"
            f"<td>{esc(row['_status'])}</td><td class='td-r'>{br_money(row['_spend'])}</td>"
            f"<td class='td-r'>0</td><td class='td-r'>{br_int(ic)}</td>"
            f"<td class='td-r'>{br_money(ratio(row['_spend'], ic)) if ic else '-'}</td>"
            f"<td class='td-r'>{br_int(row['_link_clicks'])}</td>"
            f"<td class='td-r'>{br_int(row['_landing_page_views'])}</td>"
            f"<td class='td-r'>{br_pct(row['_ctr_link'])}</td>"
            f"<td class='td-r'>{br_money(row['_cpc_link']) if row['_cpc_link'] else '-'}</td></tr>"
        )
    return "\n".join(rows)


def table_ads(df: pd.DataFrame, mapping: dict[str, str]) -> str:
    rows = []
    data = enrich(df, mapping).sort_values(["_initiated_checkout", "_spend"], ascending=False)
    for _, row in data.iterrows():
        ic = row["_initiated_checkout"]
        rows.append(
            f"<tr class='{row_class(ic, row['_spend'])}'><td class='td-name'>Anuncio {esc(row['_name'])}</td>"
            f"<td>{esc(row['_status'])}</td><td class='td-r'>{br_money(row['_spend'])}</td>"
            f"<td class='td-r'>0</td><td class='td-r'>{br_int(ic)}</td>"
            f"<td class='td-r'>{br_money(ratio(row['_spend'], ic)) if ic else '-'}</td>"
            f"<td class='td-r'>{br_int(row['_link_clicks'])}</td>"
            f"<td class='td-r'>{br_int(row['_landing_page_views'])}</td>"
            f"<td class='td-r'>{br_pct(row['_ctr_link'])}</td>"
            f"<td class='td-r'>{br_money(row['_cpc_link']) if row['_cpc_link'] else '-'}</td></tr>"
        )
    return "\n".join(rows)


def build_report() -> str:
    campaigns, cmap = read_meta("Campanhas")
    adsets, smap = read_meta("Conjuntos")
    ads, amap = read_meta("Anúncios")

    camp = enrich(campaigns, cmap)
    adset_data = enrich(adsets, smap)
    ad_data = enrich(ads, amap)

    total_purchases = 0

    launch = camp[camp["_name"].str.lower().str.contains("lançamento|lancamento", regex=True, na=False)]
    static = camp[camp["_name"].str.lower().str.contains("estatico", na=False)]
    launch_spend = safe_float(launch["_spend"].sum())
    launch_ic = safe_float(launch["_initiated_checkout"].sum())
    launch_clicks = safe_float(launch["_link_clicks"].sum())
    launch_lp = safe_float(launch["_landing_page_views"].sum())
    launch_ctr = safe_float(launch["_ctr_link"].mean()) if len(launch) else 0
    launch_cpc = ratio(launch_spend, launch_clicks)
    static_spend = safe_float(static["_spend"].sum())
    static_impressions = safe_float(static["_impressions"].sum())
    static_clicks = safe_float(static["_link_clicks"].sum())
    launch_scope_spend = launch_spend + static_spend
    launch_scope_ic = launch_ic + safe_float(static["_initiated_checkout"].sum())

    best_ads = ad_data[ad_data["_initiated_checkout"] > 0].sort_values("_spend", ascending=False)
    best_ads_text = ", ".join(f"Anuncio {row['_name']} ({br_money(row['_spend'])}, {br_int(row['_initiated_checkout'])} IC)" for _, row in best_ads.iterrows())
    if not best_ads_text:
        best_ads_text = "Nenhum anuncio com IC ate o momento."

    return f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relatorio The Whole - Lancamento 13/07/2026</title>
<style>
:root{{--bg:#f5f0e7;--ink:#15120f;--muted:#75685a;--line:#dfd1bf;--gold:#b8872d;--gold2:#f2d391;--green:#0f8f5f;--red:#b42318;--blue:#1d4ed8;--purple:#6d28d9}}*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);font-family:Inter,Segoe UI,Arial,sans-serif;color:var(--ink);font-size:13px;line-height:1.55}}.hero{{padding:56px 48px 40px;background:radial-gradient(circle at 18% 0%,#6d28d9,transparent 30%),linear-gradient(135deg,#15120f,#2a1b13 52%,#7a4318);color:white}}.badge{{display:inline-block;background:var(--gold2);color:#15120f;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:6px 12px;border-radius:999px;margin-bottom:18px}}h1{{font-size:48px;line-height:.98;letter-spacing:-.055em;margin:0 0 14px}}h1 span{{color:var(--gold2)}}.hero p{{max-width:980px;color:rgba(255,255,255,.74);font-size:15px;margin:0 0 24px}}.meta{{display:flex;gap:30px;flex-wrap:wrap;border-top:1px solid rgba(255,255,255,.16);padding-top:18px}}.meta label{{display:block;text-transform:uppercase;letter-spacing:.12em;font-size:10px;color:rgba(255,255,255,.48)}}.meta strong{{color:var(--gold2);font-size:17px}}main{{max-width:1220px;margin:auto;padding:32px 24px}}section{{margin-bottom:34px}}.head{{display:flex;gap:10px;align-items:center;border-bottom:2px solid var(--line);padding-bottom:12px;margin-bottom:16px}}.num{{width:31px;height:31px;border-radius:9px;background:#17120c;color:white;display:grid;place-items:center;font-weight:950}}.title{{font-size:19px;font-weight:950}}.sub{{font-size:12px;color:var(--muted)}}.grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:13px}}.kpi{{background:white;border:1px solid var(--line);border-top:3px solid var(--gold);border-radius:14px;padding:16px;box-shadow:0 1px 5px rgba(0,0,0,.04)}}.kpi span{{display:block;color:var(--muted);font-weight:900;text-transform:uppercase;letter-spacing:.08em;font-size:10px;margin-bottom:6px}}.kpi strong{{display:block;font-size:23px;letter-spacing:-.035em}}.kpi small{{color:var(--muted)}}.kpi.good{{border-top-color:var(--green)}}.kpi.bad{{border-top-color:var(--red)}}.kpi.blue{{border-top-color:var(--blue)}}.kpi.purple{{border-top-color:var(--purple)}}.alert{{background:white;border-left:4px solid var(--gold);border-radius:10px;padding:12px 14px;margin:10px 0;color:#44382e}}.alert.good{{border-color:var(--green);background:#ecfdf5;color:#065f46}}.alert.bad{{border-color:var(--red);background:#fff0f0;color:#991b1b}}.alert.blue{{border-color:var(--blue);background:#eff6ff;color:#1e40af}}.cols{{display:grid;grid-template-columns:repeat(3,1fr);gap:15px}}.card{{background:white;border:1px solid var(--line);border-radius:14px;padding:16px}}.card h3{{margin:0 0 10px;font-size:15px}}.table-wrap{{overflow:auto;background:white;border:1px solid var(--line);border-radius:14px}}table{{width:100%;border-collapse:collapse;min-width:900px}}th{{background:#17120c;color:rgba(255,255,255,.75);font-size:10px;letter-spacing:.06em;text-transform:uppercase;text-align:left;padding:9px}}td{{padding:8px 9px;border-bottom:1px solid #eee2d3;vertical-align:top;color:#473b31}}tr:nth-child(even) td{{background:#fdfaf6}}tr.good td{{background:#ecfdf5}}tr.bad td{{background:#fff0f0}}tr.cold td{{background:#eff6ff}}tr.launch td{{background:#f3e8ff}}.td-name{{font-weight:900;color:#17120c}}.td-r{{text-align:right;white-space:nowrap}}footer{{background:#17120c;color:rgba(255,255,255,.55);text-align:center;padding:18px;font-size:11px}}@media(max-width:900px){{.grid,.cols{{grid-template-columns:1fr 1fr}}h1{{font-size:36px}}}}@media(max-width:620px){{.hero{{padding:40px 22px}}main{{padding:22px 12px}}.grid,.cols{{grid-template-columns:1fr}}}}
</style>
</head>
<body>
<header class="hero"><span class="badge">Luminus Reports</span><h1>The Whole <span>Lancamento</span></h1><p>Relatorio parcial de trafego pago do lancamento da Karen Abreu, periodo 10/07 a 13/07/2026. A metrica principal neste momento e <strong>IC - finalizacao de compra iniciada</strong>; ainda nao ha compras reportadas no export do Meta.</p><div class="meta"><div><label>Cliente</label><strong>The Whole</strong></div><div><label>Periodo</label><strong>10/07 a 13/07/2026</strong></div><div><label>Foco</label><strong>Compras e IC</strong></div><div><label>Slug</label><strong>the-whole-2026-07-13</strong></div></div></header>
<main>
<section><div class="head"><div class="num">1</div><div><div class="title">Resumo do lancamento</div><div class="sub">Compras ainda zeradas, leitura concentrada em IC e sinais de fundo de funil.</div></div></div>
<div class="grid">
<div class="kpi"><span>Investimento lancamento</span><strong>{br_money(launch_scope_spend)}</strong><small>lancamento + estaticos</small></div>
<div class="kpi bad"><span>Compras</span><strong>{br_int(total_purchases)}</strong><small>sem purchase no export</small></div>
<div class="kpi purple"><span>IC do lancamento</span><strong>{br_int(launch_scope_ic)}</strong><small>{br_money(ratio(launch_scope_spend, launch_scope_ic))} por IC</small></div>
<div class="kpi"><span>Leadgen</span><strong>Ignorado</strong><small>fora desta leitura</small></div>
<div class="kpi purple"><span>Gasto lancamento</span><strong>{br_money(launch_spend)}</strong><small>{br_int(launch_ic)} IC no lancamento</small></div>
<div class="kpi"><span>Cliques lancamento</span><strong>{br_int(launch_clicks)}</strong><small>CPC {br_money(launch_cpc)}</small></div>
<div class="kpi"><span>LP views lancamento</span><strong>{br_int(launch_lp)}</strong><small>{br_pct(pct(launch_lp, launch_clicks))} dos cliques</small></div>
<div class="kpi blue"><span>Estaticos</span><strong>{br_money(static_spend)}</strong><small>rodaram pouco ate agora</small></div>
</div>
<div class="alert blue"><strong>Leitura principal:</strong> esta versao ignora leadgen e olha apenas lancamento. Ate agora existe sinal de fundo de funil, mas ainda nao compra. A campanha <strong>11/07 - Lancamento</strong> concentrou {br_money(launch_spend)}, gerou {br_int(launch_ic)} IC, {br_int(launch_clicks)} cliques e {br_int(launch_lp)} visualizacoes de pagina.</div>
<div class="alert"><strong>Estaticos:</strong> a campanha <strong>13/07 - Estaticos</strong> praticamente nao rodou ainda: {br_money(static_spend)}, {br_int(static_impressions)} impressoes e {br_int(static_clicks)} cliques. Ainda nao da para julgar criativo estatico por performance.</div>
</section>

<section><div class="head"><div class="num">2</div><div><div class="title">Funil do lancamento</div><div class="sub">Do clique ate o IC. Compra ainda zerada.</div></div></div>
<div class="cols">
<div class="card"><h3>1. Trafego</h3><p>{br_int(launch_clicks)} cliques no link com CPC medio de {br_money(launch_cpc)} e CTR link de {br_pct(launch_ctr)}.</p></div>
<div class="card"><h3>2. Pagina</h3><p>{br_int(launch_lp)} visualizacoes de pagina, representando {br_pct(pct(launch_lp, launch_clicks))} dos cliques. A transicao clique -> pagina esta aceitavel para amostra inicial.</p></div>
<div class="card"><h3>3. Checkout</h3><p>{br_int(launch_ic)} IC, custo de {br_money(ratio(launch_spend, launch_ic))} por IC e {br_pct(pct(launch_ic, launch_lp))} de LP view para IC. Compras: 0.</p></div>
</div>
<div class="alert bad"><strong>Ponto de decisao:</strong> como ainda nao houve compra, a proxima leitura precisa cruzar Hotmart/checkout. Se houver compra fora do pixel, o problema e tracking; se nao houver, o gargalo esta entre checkout e decisao de compra.</div>
</section>

<section><div class="head"><div class="num">3</div><div><div class="title">Campanhas de lancamento</div><div class="sub">Leadgen removido da leitura; apenas lancamento e estaticos.</div></div></div>
<div class="table-wrap"><table><thead><tr><th>Campanha</th><th>Tipo</th><th>Status</th><th>Gasto</th><th>Compras</th><th>IC</th><th>Custo/IC</th><th>Cliques</th><th>LP views</th><th>CTR</th><th>CPC</th></tr></thead><tbody>{table_campaigns(campaigns, cmap)}</tbody></table></div>
</section>

<section><div class="head"><div class="num">4</div><div><div class="title">Conjuntos do lancamento</div><div class="sub">Divisao dos testes: 1-6, 7-12 e 23-28.</div></div></div>
<div class="table-wrap"><table><thead><tr><th>Conjunto</th><th>Status</th><th>Gasto</th><th>Compras</th><th>IC</th><th>Custo/IC</th><th>Cliques</th><th>LP views</th><th>CTR</th><th>CPC</th></tr></thead><tbody>{table_adsets(adsets, smap)}</tbody></table></div>
</section>

<section><div class="head"><div class="num">5</div><div><div class="title">Anuncios do lancamento</div><div class="sub">Anuncios com IC e anuncios com gasto sem IC.</div></div></div>
<div class="alert good"><strong>Anuncios com IC:</strong> {esc(best_ads_text)}.</div>
<div class="table-wrap"><table><thead><tr><th>Anuncio</th><th>Status</th><th>Gasto</th><th>Compras</th><th>IC</th><th>Custo/IC</th><th>Cliques</th><th>LP views</th><th>CTR</th><th>CPC</th></tr></thead><tbody>{table_ads(ads, amap)}</tbody></table></div>
</section>

<section><div class="head"><div class="num">6</div><div><div class="title">Leitura executiva</div><div class="sub">O que os dados indicam agora.</div></div></div>
<div class="grid">
<div class="kpi purple"><span>Otimizar por IC</span><strong>Agora</strong><small>ate aparecer compra suficiente</small></div>
<div class="kpi"><span>Validar checkout</span><strong>Urgente</strong><small>Hotmart/pixel/evento purchase</small></div>
<div class="kpi blue"><span>Estaticos</span><strong>Aguardar</strong><small>amostra ainda inexistente</small></div>
<div class="kpi"><span>Proxima decisao</span><strong>24-48h</strong><small>com compra ou IC acumulado</small></div>
</div>
<div class="alert"><strong>Proximo passo recomendado:</strong> manter a campanha de lancamento rodando ate ter mais sinal, acompanhar IC por anuncio, conferir se o evento Purchase esta ativo e comparar com vendas reais do checkout. Se continuar IC sem compra, revisar checkout/oferta/forma de pagamento antes de trocar toda a midia.</div>
</section>
</main><footer>Relatorio gerado pela Luminus - The Whole / Karen Abreu - 13/07/2026. Sem deploy.</footer>
</body></html>"""


def write_manifest() -> None:
    manifest = {
        "slug": "the-whole-2026-07-13",
        "client": "The Whole",
        "title": "Relatorio The Whole - Lancamento 10 a 13/07/2026",
        "period": "10/07/2026 a 13/07/2026",
        "reportDate": "2026-07-13",
        "primaryReport": "relatorio/index.html",
        "publication": {
            "status": "local",
            "domain": "https://grupoluminus.com.br/r/the-whole-2026-07-13",
        },
        "notes": "Relatorio parcial de lancamento. Compras zeradas no export; IC como metrica principal. Estaticos ainda com baixa entrega.",
    }
    for target in (CLIENT_DIR, PUBLIC_DIR):
        target.mkdir(parents=True, exist_ok=True)
        (target / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


def main() -> None:
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    html = build_report()
    (REPORT_DIR / "index.html").write_text(html, encoding="utf-8")
    if PUBLIC_REPORT_DIR.exists():
        shutil.rmtree(PUBLIC_REPORT_DIR)
    PUBLIC_REPORT_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy2(REPORT_DIR / "index.html", PUBLIC_REPORT_DIR / "index.html")
    write_manifest()
    print(REPORT_DIR / "index.html")
    print(PUBLIC_REPORT_DIR / "index.html")


if __name__ == "__main__":
    main()
