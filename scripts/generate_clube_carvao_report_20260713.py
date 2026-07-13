from __future__ import annotations

import html
import json
import math
import shutil
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
CLIENT_DIR = ROOT / "Relatorio" / "clientes" / "clube-carvao" / "2026-07-13"
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / "clube-carvao" / "2026-07-13"
FONTES = CLIENT_DIR / "fontes"
REPORT_DIR = CLIENT_DIR / "relatorio"
PUBLIC_REPORT_DIR = PUBLIC_DIR / "relatorio"
ASSETS_DIR = REPORT_DIR / "assets"
PUBLIC_ASSETS_DIR = PUBLIC_REPORT_DIR / "assets"

KOMMO_LEADS = [
    ("Juliana Paschoal", "Hoje 10:48"),
    ("Camila Regina Martins", "Ontem 07:35"),
    ("Flavia Regina C R Wardil", "11/07/2026"),
    ("Lara Claudia Morais Duarte", "11/07/2026"),
    ("Gisele Costa Leone", "11/07/2026"),
    ("Giovane Samblas", "11/07/2026"),
    ("Sarah Oliveira", "11/07/2026"),
]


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
    }
    optional = {
        "landing_page_views": ("página de destino",),
        "content_views": ("conteúdo no site",),
    }
    for key, needles in optional.items():
        try:
            mapping[key] = find_col(df, *needles)
        except KeyError:
            mapping[key] = ""
    return df, mapping


def enrich(df: pd.DataFrame, mapping: dict[str, str]) -> pd.DataFrame:
    out = df.copy()
    for key in ("results", "spend", "impressions", "reach", "link_clicks", "all_clicks"):
        out[f"_{key}"] = out[mapping[key]].fillna(0).astype(float)
    for key in ("landing_page_views", "content_views"):
        out[f"_{key}"] = out[mapping[key]].fillna(0).astype(float) if mapping[key] else 0.0
    out["_type"] = out[mapping["indicator"]].fillna("").astype(str).map(classify_indicator)
    out["_cpr"] = out.apply(lambda row: ratio(row["_spend"], row["_results"]), axis=1)
    out["_ctr_link"] = out[mapping["ctr_link"]].fillna(0).astype(float)
    out["_cpc_link"] = out[mapping["cpc_link"]].fillna(0).astype(float)
    out["_cpm"] = out[mapping["cpm"]].fillna(0).astype(float)
    out["_name"] = out[mapping["name"]].fillna("").astype(str)
    out["_status"] = out[mapping["status"]].fillna("").astype(str)
    return out


def classify_indicator(indicator: str) -> str:
    text = indicator.lower()
    if "messaging" in text or "conversation" in text:
        return "WhatsApp/Mensagem"
    if "leadgen" in text:
        return "Forms nativo"
    return "Sem resultado Meta"


def classify_campaign(name: str, indicator: str) -> str:
    lower = name.lower()
    if "[forms site]" in lower or "forms site" in lower:
        return "Forms site"
    return classify_indicator(indicator)


def row_class(results: float, cpr: float | None) -> str:
    if results <= 0:
        return "bad"
    if cpr is not None and cpr <= 18:
        return "good"
    return "warn"


def table_campaigns(df: pd.DataFrame, mapping: dict[str, str]) -> str:
    rows = []
    data = enrich(df, mapping).sort_values("_spend", ascending=False)
    for _, row in data.iterrows():
        name = row["_name"]
        ctype = classify_campaign(name, str(row[mapping["indicator"]]))
        if ctype == "Sem resultado Meta" and (row["_landing_page_views"] > 0 or row["_content_views"] > 0):
            ctype = "Forms site"
        results = row["_results"]
        cpr = ratio(row["_spend"], results)
        klass = "site" if ctype == "Forms site" else row_class(results, cpr)
        rows.append(
            f"<tr class='{klass}'><td class='td-name'>{esc(name)}</td>"
            f"<td>{ctype}</td><td>{esc(row['_status'])}</td>"
            f"<td class='td-r'>{br_money(row['_spend'])}</td>"
            f"<td class='td-r'>{br_int(results) if results else '-'}</td>"
            f"<td class='td-r'>{br_money(cpr) if cpr else '-'}</td>"
            f"<td class='td-r'>{br_int(row['_link_clicks'])}</td>"
            f"<td class='td-r'>{br_pct(row['_ctr_link'])}</td>"
            f"<td class='td-r'>{br_money(row['_cpc_link']) if row['_cpc_link'] else '-'}</td>"
            f"<td class='td-r'>{br_int(row['_landing_page_views'])}</td>"
            f"<td class='td-r'>{br_int(row['_content_views'])}</td></tr>"
        )
    return "\n".join(rows)


def table_ads(df: pd.DataFrame, mapping: dict[str, str], limit: int = 18) -> str:
    rows = []
    data = enrich(df, mapping).sort_values(["_results", "_spend"], ascending=False).head(limit)
    for _, row in data.iterrows():
        results = row["_results"]
        cpr = ratio(row["_spend"], results)
        ctype = row["_type"]
        if ctype == "Sem resultado Meta" and (row["_landing_page_views"] > 0 or row["_content_views"] > 0):
            ctype = "Forms site"
        klass = "site" if ctype == "Forms site" else row_class(results, cpr)
        rows.append(
            f"<tr class='{klass}'><td class='td-name'>{esc(row['_name'])}</td>"
            f"<td>{ctype}</td><td>{esc(row['_status'])}</td>"
            f"<td class='td-r'>{br_money(row['_spend'])}</td>"
            f"<td class='td-r'>{br_int(results) if results else '-'}</td>"
            f"<td class='td-r'>{br_money(cpr) if cpr else '-'}</td>"
            f"<td class='td-r'>{br_int(row['_link_clicks'])}</td>"
            f"<td class='td-r'>{br_pct(row['_ctr_link'])}</td>"
            f"<td class='td-r'>{br_money(row['_cpc_link']) if row['_cpc_link'] else '-'}</td>"
            f"<td class='td-r'>{br_int(row['_reach'])}</td></tr>"
        )
    return "\n".join(rows)


def metric_sum(df: pd.DataFrame, mapping: dict[str, str], key: str) -> float:
    return safe_float(df[mapping[key]].fillna(0).sum())


def build_report() -> str:
    campaigns, cmap = read_meta("Campanhas")
    adsets, smap = read_meta("Conjuntos")
    ads, amap = read_meta("Anúncios")
    camp = enrich(campaigns, cmap)
    ad_data = enrich(ads, amap)

    total_spend = metric_sum(campaigns, cmap, "spend")
    meta_results = metric_sum(campaigns, cmap, "results")
    kommo_count = len(KOMMO_LEADS)
    operational_results = meta_results + kommo_count
    messaging = camp[camp["_type"] == "WhatsApp/Mensagem"]
    native_forms = camp[camp["_type"] == "Forms nativo"]
    site_forms = camp[camp["_name"].str.lower().str.contains("forms site", na=False)]
    spend_messaging = safe_float(messaging["_spend"].sum())
    spend_native = safe_float(native_forms["_spend"].sum())
    spend_site = safe_float(site_forms["_spend"].sum())
    results_messaging = safe_float(messaging["_results"].sum())
    results_native = safe_float(native_forms["_results"].sum())
    lp_site = safe_float(site_forms["_landing_page_views"].sum())
    content_site = safe_float(site_forms["_content_views"].sum())
    clicks_site = safe_float(site_forms["_link_clicks"].sum())
    ctr_site = safe_float(site_forms["_ctr_link"].mean()) if len(site_forms) else 0
    cpc_site = ratio(spend_site, clicks_site)
    site_cpl = ratio(spend_site, kommo_count)
    site_lp_to_kommo = pct(kommo_count, lp_site)
    site_click_to_lp = pct(lp_site, clicks_site)
    no_result_spend = safe_float(camp[(camp["_results"] <= 0) & (~camp["_name"].str.lower().str.contains("forms site", na=False))]["_spend"].sum())
    ads_with_spend = int((ad_data["_spend"] > 0).sum())
    active_ads = int((ad_data["_status"] == "active").sum())

    lead_rows = "\n".join(
        f"<tr><td class='td-name'>{esc(name)}</td><td>Casamento</td><td>{esc(date)}</td><td>Kommo</td></tr>"
        for name, date in KOMMO_LEADS
    )

    return f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relatorio Clube Carvao - 13/07/2026</title>
<style>
:root{{--bg:#f5efe5;--paper:#fffaf2;--ink:#17120c;--muted:#75685a;--line:#dfd1bf;--gold:#b8872d;--gold2:#f4d69b;--green:#0f8f5f;--red:#b42318;--blue:#1d4ed8;--brown:#3a2415}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);font-family:Inter,Segoe UI,Arial,sans-serif;color:var(--ink);font-size:13px;line-height:1.55}}.hero{{padding:58px 48px 42px;background:radial-gradient(circle at 26% 0%,#74501f,transparent 34%),linear-gradient(135deg,#100c08,#2a1b11 55%,#7a481a);color:#fff}}.badge{{display:inline-block;background:var(--gold2);color:#17120c;border-radius:999px;padding:6px 12px;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;margin-bottom:18px}}h1{{font-size:50px;line-height:.96;letter-spacing:-.055em;margin:0 0 14px}}h1 span{{color:var(--gold2)}}.hero p{{max-width:980px;color:rgba(255,255,255,.76);font-size:15px;margin:0 0 24px}}.meta{{display:flex;gap:30px;flex-wrap:wrap;border-top:1px solid rgba(255,255,255,.16);padding-top:18px}}.meta label{{display:block;text-transform:uppercase;letter-spacing:.12em;font-size:10px;color:rgba(255,255,255,.48)}}.meta strong{{color:var(--gold2);font-size:17px}}main{{max-width:1220px;margin:auto;padding:32px 24px}}section{{margin-bottom:34px}}.head{{display:flex;gap:10px;align-items:center;border-bottom:2px solid var(--line);padding-bottom:12px;margin-bottom:16px}}.num{{width:31px;height:31px;border-radius:9px;background:#17120c;color:white;display:grid;place-items:center;font-weight:950}}.title{{font-size:19px;font-weight:950}}.sub{{font-size:12px;color:var(--muted)}}.grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:13px}}.kpi{{background:white;border:1px solid var(--line);border-top:3px solid var(--gold);border-radius:14px;padding:16px;box-shadow:0 1px 5px rgba(0,0,0,.04)}}.kpi span{{display:block;color:var(--muted);font-weight:900;text-transform:uppercase;letter-spacing:.08em;font-size:10px;margin-bottom:6px}}.kpi strong{{display:block;font-size:23px;letter-spacing:-.035em}}.kpi small{{color:var(--muted)}}.kpi.good{{border-top-color:var(--green)}}.kpi.bad{{border-top-color:var(--red)}}.kpi.blue{{border-top-color:var(--blue)}}.alert{{background:white;border-left:4px solid var(--gold);border-radius:10px;padding:12px 14px;margin:10px 0;color:#44382e}}.alert.good{{border-color:var(--green);background:#ecfdf5;color:#065f46}}.alert.bad{{border-color:var(--red);background:#fff0f0;color:#991b1b}}.alert.blue{{border-color:var(--blue);background:#eff6ff;color:#1e40af}}.cols{{display:grid;grid-template-columns:1.2fr .8fr;gap:15px}}.card{{background:white;border:1px solid var(--line);border-radius:14px;padding:16px}}.card h3{{margin:0 0 10px;font-size:15px}}.screenshot{{width:100%;max-width:320px;border:1px solid var(--line);border-radius:16px;display:block;margin:auto;box-shadow:0 12px 28px rgba(23,18,12,.16)}}.table-wrap{{overflow:auto;background:white;border:1px solid var(--line);border-radius:14px}}table{{width:100%;border-collapse:collapse;min-width:900px}}th{{background:#17120c;color:rgba(255,255,255,.75);font-size:10px;letter-spacing:.06em;text-transform:uppercase;text-align:left;padding:9px}}td{{padding:8px 9px;border-bottom:1px solid #eee2d3;vertical-align:top;color:#473b31}}tr:nth-child(even) td{{background:#fdfaf6}}tr.good td{{background:#ecfdf5}}tr.warn td{{background:#fff8e5}}tr.bad td{{background:#fff0f0}}tr.site td{{background:#eff6ff}}.td-name{{font-weight:900;color:#17120c}}.td-r{{text-align:right;white-space:nowrap}}.mini{{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:10px}}.mini div{{background:#fffaf3;border:1px solid var(--line);border-radius:12px;padding:12px}}.mini strong{{display:block;font-size:18px}}footer{{background:#17120c;color:rgba(255,255,255,.55);text-align:center;padding:18px;font-size:11px}}@media(max-width:900px){{.grid,.cols{{grid-template-columns:1fr 1fr}}h1{{font-size:36px}}}}@media(max-width:680px){{.hero{{padding:40px 22px}}main{{padding:22px 12px}}.grid,.cols,.mini{{grid-template-columns:1fr}}}}
</style>
</head>
<body>
<header class="hero">
<span class="badge">Luminus Reports</span>
<h1>Clube Carvao <span>01 a 13/07</span></h1>
<p>Relatorio operacional de trafego pago com leitura separada entre WhatsApp, Forms nativo e a nova pagina de aplicacao <strong>[FORMS SITE]</strong>. A evidencia de Kommo foi incluida para mostrar os leads que chegaram como <strong>Casamento</strong>.</p>
<div class="meta"><div><label>Cliente</label><strong>Clube Carvao</strong></div><div><label>Periodo</label><strong>01/07 a 13/07/2026</strong></div><div><label>Fonte principal</label><strong>Meta Ads + Kommo</strong></div><div><label>Slug</label><strong>clube-carvao-2026-07-13</strong></div></div>
</header>
<main>
<section><div class="head"><div class="num">1</div><div><div class="title">Resumo geral</div><div class="sub">Meta Ads com complemento de leads verificados no Kommo.</div></div></div>
<div class="grid">
<div class="kpi good"><span>Investimento Meta</span><strong>{br_money(total_spend)}</strong><small>periodo 01 a 13/07</small></div>
<div class="kpi good"><span>Resultados Meta</span><strong>{br_int(meta_results)}</strong><small>conversas + forms nativo</small></div>
<div class="kpi blue"><span>Leads Kommo Forms Site</span><strong>{br_int(kommo_count)}</strong><small>marcados como Casamento</small></div>
<div class="kpi good"><span>Total operacional</span><strong>{br_int(operational_results)}</strong><small>Meta + Kommo verificado</small></div>
<div class="kpi"><span>Conversas WPP/IG</span><strong>{br_int(results_messaging)}</strong><small>{br_money(ratio(spend_messaging, results_messaging))} por conversa</small></div>
<div class="kpi"><span>Forms nativo</span><strong>{br_int(results_native)}</strong><small>{br_money(ratio(spend_native, results_native))} por lead</small></div>
<div class="kpi blue"><span>Forms site</span><strong>{br_money(spend_site)}</strong><small>{br_money(site_cpl)} por lead Kommo</small></div>
<div class="kpi"><span>Custo operacional</span><strong>{br_money(ratio(total_spend, operational_results))}</strong><small>usando leads Kommo como complemento</small></div>
</div>
<div class="alert good"><strong>Leitura principal:</strong> a conta gerou {br_int(meta_results)} resultados reportados no Meta e mais {br_int(kommo_count)} leads identificados no Kommo vindos da nova aplicacao de casamento. Quando o Kommo entra na leitura, o custo operacional fica em {br_money(ratio(total_spend, operational_results))}.</div>
<div class="alert blue"><strong>Ponto critico de tracking:</strong> a campanha <strong>[FORMS SITE]</strong> ainda nao volta como lead no Meta. Ela gerou {br_int(clicks_site)} cliques no link, {br_int(lp_site)} visualizacoes de pagina e {br_int(content_site)} visualizacoes de conteudo, mas os leads aparecem no Kommo. O proximo ajuste e fechar o evento final da pagina para o Meta Ads.</div>
</section>

<section><div class="head"><div class="num">2</div><div><div class="title">Nova pagina de aplicacao: [FORMS SITE]</div><div class="sub">Leitura da campanha que manda para a pagina propria e aparece no Kommo como Casamento.</div></div></div>
<div class="cols">
<div class="card">
<h3>Funil da pagina</h3>
<div class="mini">
<div><span>Cliques no link</span><strong>{br_int(clicks_site)}</strong><small>CPC {br_money(cpc_site)}</small></div>
<div><span>Views da pagina</span><strong>{br_int(lp_site)}</strong><small>{br_pct(site_click_to_lp)} dos cliques</small></div>
<div><span>Leads Kommo</span><strong>{br_int(kommo_count)}</strong><small>{br_pct(site_lp_to_kommo)} das views</small></div>
</div>
<div class="alert"><strong>Interpretacao:</strong> a pagina ja mostra tracao de clique e chegada no CRM. O problema nao e ausencia de demanda; e amarrar melhor evento de lead, origem/UTM e qualificacao dentro do fluxo.</div>
<div class="table-wrap"><table><thead><tr><th>Lead</th><th>Etiqueta</th><th>Entrada</th><th>Fonte</th></tr></thead><tbody>{lead_rows}</tbody></table></div>
</div>
<div class="card"><h3>Evidencia Kommo</h3><img class="screenshot" src="assets/kommo-leads-casamento-2026-07-13.png" alt="Leads Casamento no Kommo"><div class="alert blue"><strong>Uso no relatorio:</strong> o print foi usado apenas como evidencia operacional dos 7 leads com sufixo/etiqueta Casamento.</div></div>
</div>
</section>

<section><div class="head"><div class="num">3</div><div><div class="title">Distribuicao por tipo de aquisicao</div><div class="sub">Separacao entre mensagens, forms nativo e nova pagina.</div></div></div>
<div class="grid">
<div class="kpi"><span>Gasto WhatsApp</span><strong>{br_money(spend_messaging)}</strong><small>{br_int(results_messaging)} conversas</small></div>
<div class="kpi"><span>Gasto Forms nativo</span><strong>{br_money(spend_native)}</strong><small>{br_int(results_native)} leads Meta</small></div>
<div class="kpi blue"><span>Gasto Forms site</span><strong>{br_money(spend_site)}</strong><small>{br_int(kommo_count)} leads Kommo</small></div>
<div class="kpi bad"><span>Gasto sem resultado</span><strong>{br_money(no_result_spend)}</strong><small>exclui Forms Site por ter Kommo</small></div>
<div class="kpi"><span>Campanhas</span><strong>{len(campaigns)}</strong><small>{int((camp['_spend'] > 0).sum())} com gasto</small></div>
<div class="kpi"><span>Conjuntos</span><strong>{len(adsets)}</strong><small>{int((enrich(adsets, smap)['_spend'] > 0).sum())} com gasto</small></div>
<div class="kpi"><span>Anuncios</span><strong>{len(ads)}</strong><small>{ads_with_spend} com gasto; {active_ads} ativos</small></div>
<div class="kpi"><span>Impressoes</span><strong>{br_int(metric_sum(campaigns, cmap, 'impressions'))}</strong><small>alcance {br_int(metric_sum(campaigns, cmap, 'reach'))}</small></div>
</div>
</section>

<section><div class="head"><div class="num">4</div><div><div class="title">Campanhas</div><div class="sub">Ranking por investimento e resultado.</div></div></div>
<div class="table-wrap"><table><thead><tr><th>Campanha</th><th>Tipo</th><th>Status</th><th>Gasto</th><th>Resultados Meta</th><th>Custo/result.</th><th>Cliques</th><th>CTR link</th><th>CPC link</th><th>LP views</th><th>Content</th></tr></thead><tbody>{table_campaigns(campaigns, cmap)}</tbody></table></div>
</section>

<section><div class="head"><div class="num">5</div><div><div class="title">Conjuntos</div><div class="sub">Publicos/estruturas que receberam verba.</div></div></div>
<div class="table-wrap"><table><thead><tr><th>Conjunto</th><th>Tipo</th><th>Status</th><th>Gasto</th><th>Resultados Meta</th><th>Custo/result.</th><th>Cliques</th><th>CTR link</th><th>CPC link</th><th>LP views</th><th>Content</th></tr></thead><tbody>{table_campaigns(adsets, smap)}</tbody></table></div>
</section>

<section><div class="head"><div class="num">6</div><div><div class="title">Criativos e anuncios</div><div class="sub">Anuncios com maior volume de resultado e gasto.</div></div></div>
<div class="table-wrap"><table><thead><tr><th>Anuncio</th><th>Tipo</th><th>Status</th><th>Gasto</th><th>Resultados</th><th>Custo/result.</th><th>Cliques</th><th>CTR link</th><th>CPC link</th><th>Alcance</th></tr></thead><tbody>{table_ads(ads, amap)}</tbody></table></div>
</section>

<section><div class="head"><div class="num">7</div><div><div class="title">Leitura e proximos passos</div><div class="sub">Acoes recomendadas a partir dos dados.</div></div></div>
<div class="cols">
<div class="card"><h3>O que funcionou</h3><p>WhatsApp segue trazendo volume forte: {br_int(results_messaging)} conversas com custo medio de {br_money(ratio(spend_messaging, results_messaging))}. A campanha nova de pagina propria tambem mostra potencial, porque transformou {br_money(spend_site)} em {br_int(kommo_count)} leads visualizados no CRM.</p></div>
<div class="card"><h3>O que precisa ajustar</h3><p>A campanha [FORMS SITE] precisa enviar evento final para o Meta e carregar UTMs/origem no Kommo. Sem isso, o gerenciador otimiza por clique/view, mas nao aprende pelo lead real que chegou no CRM.</p></div>
</div>
<div class="alert"><strong>Proxima rodada:</strong> manter a pagina propria ativa, padronizar evento Lead/CompleteRegistration, criar campo de origem no Kommo, e separar leitura de qualidade dos leads Casamento por resposta comercial: orcamento enviado, contato feito, oportunidade e fechamento.</div>
</section>
</main><footer>Relatorio gerado pela Luminus - Clube Carvao - fontes Meta Ads + print Kommo 13/07/2026</footer>
</body></html>"""


def write_manifest() -> None:
    manifest = {
        "slug": "clube-carvao-2026-07-13",
        "client": "Clube Carvao",
        "title": "Relatorio Clube Carvao - 01 a 13/07/2026",
        "period": "01/07/2026 a 13/07/2026",
        "reportDate": "2026-07-13",
        "primaryReport": "relatorio/index.html",
        "publication": {
            "status": "publico",
            "domain": "https://grupoluminus.com.br/r/clube-carvao-2026-07-13",
        },
        "notes": "Relatorio de Meta Ads com campanha [FORMS SITE] e evidencia Kommo dos leads Casamento.",
    }
    for target in (CLIENT_DIR, PUBLIC_DIR):
        target.mkdir(parents=True, exist_ok=True)
        (target / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


def main() -> None:
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    source_image = FONTES / "kommo-leads-casamento-2026-07-13.png"
    shutil.copy2(source_image, ASSETS_DIR / source_image.name)
    (REPORT_DIR / "index.html").write_text(build_report(), encoding="utf-8")

    if PUBLIC_REPORT_DIR.exists():
        shutil.rmtree(PUBLIC_REPORT_DIR)
    PUBLIC_REPORT_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy2(REPORT_DIR / "index.html", PUBLIC_REPORT_DIR / "index.html")
    PUBLIC_ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy2(ASSETS_DIR / source_image.name, PUBLIC_ASSETS_DIR / source_image.name)
    write_manifest()
    print(REPORT_DIR / "index.html")
    print(PUBLIC_REPORT_DIR / "index.html")


if __name__ == "__main__":
    main()
