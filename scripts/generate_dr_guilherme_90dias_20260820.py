from __future__ import annotations

import html
import json
import math
import shutil
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
CLIENT = "dr-guilherme-braga"
CLIENT_NAME = "Dr. Guilherme Braga"
REPORT_DATE = "2026-08-20"
SLUG = f"{CLIENT}-{REPORT_DATE}"
PERIOD_TITLE = "Ciclo 90 dias de trafego"
SOURCE_WINDOWS = "Agencia/Google: 17/06 a 20/08/2026 · Meta: 01/06 a 20/08/2026 · CRM: agosto ate 20/08"
META_TAX = 0.1215

PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
PRIVATE_DIR = ROOT / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
FONTES = PUBLIC_DIR / "fontes"
PUBLIC_REPORT = PUBLIC_DIR / "relatorio"
PRIVATE_REPORT = PRIVATE_DIR / "relatorio"

AGENCY_NEXTBASE = {
    "spend": 15974.25,
    "google": 10769.90,
    "meta": 5204.35,
    "leads": 1112,
    "cpl": 14.37,
    "consultas": 16,
    "cpa_consulta": 998,
    "revenue": 35650,
    "roas": 2.23,
}


def text(value) -> str:
    if value is None or pd.isna(value):
        return ""
    return " ".join(str(value).strip().split())


def esc(value) -> str:
    return html.escape(text(value))


def val(value, default: float = 0.0) -> float:
    if value is None or pd.isna(value):
        return default
    if isinstance(value, str):
        value = value.replace("R$", "").replace("%", "").replace(".", "").replace(",", ".").strip()
        if not value or value in {"-", "--"}:
            return default
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def money(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"R$ {value:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def integer(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:,.0f}".replace(",", ".")


def decimal(value: float | int | None, digits: int = 2) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:,.{digits}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def pct(value: float | int | None, digits: int = 1) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:.{digits}f}%".replace(".", ",")


def ratio(num: float, den: float) -> float | None:
    return num / den if den else None


def source(pattern: str) -> Path:
    matches = sorted(FONTES.glob(pattern))
    if not matches:
        raise FileNotFoundError(pattern)
    return matches[0]


def read_google() -> pd.DataFrame:
    return pd.read_csv(source("RAIOX Google Ads*.csv"), sep=";", encoding="utf-8-sig")


def read_leads() -> pd.DataFrame:
    return pd.read_csv(source("export-leads*.csv"), sep=";", encoding="utf-8-sig")


def read_meta(kind: str) -> pd.DataFrame:
    if kind == "campaigns":
        return pd.read_excel(source("*Campanhas*.xlsx"))
    if kind == "adsets":
        return pd.read_excel(source("*Conjuntos*.xlsx"))
    return pd.read_excel(source("*An*ncios*.xlsx"))


def pick_col(df: pd.DataFrame, candidates: list[str], fallback: int | None = None) -> str:
    normalized = {col: col.lower() for col in df.columns}
    for needle in candidates:
        n = needle.lower()
        for col, low in normalized.items():
            if n in low:
                return col
    if fallback is not None:
        return df.columns[fallback]
    raise KeyError(candidates)


def meta_rows(df: pd.DataFrame, level: str) -> list[dict]:
    if level == "campaigns":
        name_col = pick_col(df, ["Nome da campanha"], 2)
        status_col = pick_col(df, ["Veicula"], 3)
    elif level == "adsets":
        name_col = pick_col(df, ["Nome do conjunto"], 2)
        status_col = pick_col(df, ["Veicula"], 3)
    else:
        name_col = pick_col(df, ["Nome do an"], 2)
        status_col = pick_col(df, ["Veicula"], 3)
    results_col = pick_col(df, ["Resultados"], 4)
    indicator_col = pick_col(df, ["Indicador"], 5)
    spend_col = pick_col(df, ["Valor gasto"], 9)
    imps_col = pick_col(df, ["Impress"], 10)
    reach_col = pick_col(df, ["Alcance"], 11)
    adset_col = pick_col(df, ["Nome do conjunto"], None) if level == "ads" else None

    rows = []
    for _, row in df.iterrows():
        spend = val(row.get(spend_col))
        results = val(row.get(results_col))
        imps = val(row.get(imps_col))
        reach = val(row.get(reach_col))
        rows.append(
            {
                "name": text(row.get(name_col)),
                "status": text(row.get(status_col)),
                "indicator": text(row.get(indicator_col)),
                "results": results,
                "spend": spend,
                "impressions": imps,
                "reach": reach,
                "cpa": ratio(spend, results),
                "frequency": ratio(imps, reach),
                "adset": text(row.get(adset_col)) if adset_col else "",
            }
        )
    return rows


def meta_data() -> dict:
    campaigns = meta_rows(read_meta("campaigns"), "campaigns")
    adsets = meta_rows(read_meta("adsets"), "adsets")
    ads = meta_rows(read_meta("ads"), "ads")
    lead_campaigns = [r for r in campaigns if "post_engagement" not in r["indicator"]]
    engagement = [r for r in campaigns if "post_engagement" in r["indicator"]]
    spend = sum(r["spend"] for r in campaigns)
    lead_spend = sum(r["spend"] for r in lead_campaigns)
    lead_results = sum(r["results"] for r in lead_campaigns)
    return {
        "campaigns": sorted(campaigns, key=lambda row: row["spend"], reverse=True),
        "lead_campaigns": sorted(lead_campaigns, key=lambda row: row["results"], reverse=True),
        "engagement": engagement,
        "adsets": sorted(adsets, key=lambda row: (row["results"], row["spend"]), reverse=True),
        "ads": sorted([r for r in ads if r["indicator"] and "post_engagement" not in r["indicator"]], key=lambda row: (row["results"], row["spend"]), reverse=True),
        "spend": spend,
        "lead_spend": lead_spend,
        "lead_spend_tax": lead_spend * (1 + META_TAX),
        "lead_results": lead_results,
        "cpl": ratio(lead_spend, lead_results),
        "cpl_tax": ratio(lead_spend * (1 + META_TAX), lead_results),
        "impressions": sum(r["impressions"] for r in campaigns),
        "reach": sum(r["reach"] for r in campaigns),
    }


def google_data() -> dict:
    df = read_google()
    overview = {row["dimensao_1"]: row for _, row in df[df["bloco"].eq("1_VISAO_GERAL")].iterrows()}
    campaigns = df[df["bloco"].eq("2_CAMPANHAS") & ~df["dimensao_1"].eq("TOTAL DA CONTA")].copy()
    months = df[df["bloco"].eq("3_MES_A_MES")].copy()
    conversions = df[df["bloco"].eq("10_CONVERSOES")].copy()
    recommendations = df[df["bloco"].eq("12_RECOMENDACOES")].copy()
    groups = df[df["bloco"].eq("4_GRUPOS_ANUNCIOS")].copy()
    ads = df[df["bloco"].eq("5_ANUNCIOS_TOP20")].copy()
    keywords = df[df["bloco"].isin(["6_KEYWORDS_TOP_CUSTO", "7_KEYWORDS_COM_CONVERSAO", "8_KEYWORDS_SEM_CONVERSAO"])]
    terms = df[df["bloco"].isin(["9_TERMOS_BUSCA_TOP", "11_NEGATIVAS_SUGERIDAS"])]
    return {
        "df": df,
        "overview": overview,
        "campaigns": campaigns,
        "months": months,
        "conversions": conversions,
        "recommendations": recommendations,
        "groups": groups,
        "ads": ads,
        "keywords": keywords,
        "terms": terms,
    }


def crm_data() -> dict:
    leads = read_leads()
    nb = leads[leads["fonte_agencia"].eq("NextBase")].copy()
    by_platform = nb["plataforma_origem"].fillna("(vazio)").value_counts().to_dict()
    by_status = nb["status_name"].fillna("(vazio)").value_counts().to_dict()
    good_statuses = ["Interesse em Agendar", "CONSULTA AGENDADA", "Pagamento", "RETORNO AGENDADO", "AGENDADO PROCEDIMENTO"]
    advanced_df = nb[nb["status_name"].isin(good_statuses)].copy()
    advanced = int(len(advanced_df))
    return {
        "total": int(len(nb)),
        "by_platform": by_platform,
        "by_status": by_status,
        "advanced_by_status": advanced_df["status_name"].fillna("(vazio)").value_counts().to_dict(),
        "advanced_by_platform": advanced_df["plataforma_origem"].fillna("(vazio)").value_counts().to_dict(),
        "advanced_by_channel": advanced_df["canal"].fillna("(vazio)").value_counts().to_dict(),
        "advanced": advanced,
        "google": int(by_platform.get("Google Ads", 0) + by_platform.get("Google", 0)),
        "meta": int(by_platform.get("Meta Ads", 0) + by_platform.get("Facebook/Meta", 0)),
        "instagram": int(by_platform.get("Instagram", 0)),
    }


def cell(value) -> str:
    return f"<td>{value}</td>"


def table(headers: list[str], rows: list[list[str]], cls: str = "") -> str:
    head = "".join(f"<th>{esc(h)}</th>" for h in headers)
    body = "".join("<tr>" + "".join(cell(v) for v in row) + "</tr>" for row in rows)
    return f"<div class='table-wrap {cls}'><table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>"


def kpi(label: str, value: str, note: str = "", tone: str = "") -> str:
    return f"<article class='kpi {tone}'><span>{esc(label)}</span><strong>{esc(value)}</strong><small>{esc(note)}</small></article>"


def bar_rows(rows: list[dict], label_key: str, value_key: str, value_fmt, limit: int = 8, accent: str = "gold") -> str:
    data = sorted(rows, key=lambda row: row.get(value_key) or 0, reverse=True)[:limit]
    max_value = max([row.get(value_key) or 0 for row in data] + [1])
    return "".join(
        f"<div class='bar-row'><span>{esc(row[label_key])}</span><div><i class='{accent}' style='width:{(row.get(value_key) or 0) / max_value * 100:.1f}%'></i></div><b>{esc(value_fmt(row.get(value_key)))}</b></div>"
        for row in data
    )


def clean_campaign_name(name: str) -> str:
    return name.replace("[S] ", "").replace(" - 07/2026", "").replace("Forms - ", "Forms ")


def google_campaigns_table(g: dict) -> str:
    rows = []
    for _, row in g["campaigns"].sort_values("custo_brl", ascending=False).iterrows():
        name = clean_campaign_name(text(row["dimensao_1"]))
        role = "Volume/proxy" if "Performance Max - Geral" in name else "Pesquisa" if row["dimensao_2"] == "Pesquisa" else "PMax"
        if "Forms" in name:
            role = "Duplicata/forms"
        if "Disfuncao" in name:
            role = "Baixo sinal"
        if "Marca" in name:
            role = "Protecao de demanda"
        rows.append(
            [
                f"<b>{esc(name)}</b><small>{esc(text(row['status']))}</small>",
                esc(text(row["dimensao_2"])),
                money(val(row["custo_brl"])),
                integer(val(row["cliques"])),
                decimal(val(row["conversoes"]), 2),
                money(val(row["cpa_brl"])),
                esc(role),
            ]
        )
    return table(["Campanha", "Tipo", "Gasto", "Cliques", "Conv.", "CPA", "Papel"], rows)


def meta_campaigns_table(m: dict) -> str:
    rows = []
    for row in m["campaigns"]:
        kind = "Engajamento" if "post_engagement" in row["indicator"] else "Lead pixel"
        rows.append(
            [
                f"<b>{esc(row['name'])}</b><small>{esc(row['status'])}</small>",
                esc(kind),
                money(row["spend"]),
                integer(row["results"]),
                money(row["cpa"]),
                integer(row["impressions"]),
                integer(row["reach"]),
            ]
        )
    return table(["Campanha", "Leitura", "Gasto", "Resultados", "Custo/result.", "Imp.", "Alcance"], rows)


def meta_ads_table(m: dict) -> str:
    rows = []
    for row in m["ads"][:12]:
        rows.append(
            [
                f"<b>{esc(row['name'])}</b><small>{esc(row['adset'])}</small>",
                esc(row["status"]),
                money(row["spend"]),
                integer(row["results"]),
                money(row["cpa"]),
                integer(row["impressions"]),
            ]
        )
    return table(["Criativo", "Status", "Gasto", "Leads pixel", "CPL", "Imp."], rows)


def crm_table(c: dict) -> str:
    statuses = c["by_status"]
    ordered = sorted(statuses.items(), key=lambda kv: kv[1], reverse=True)
    rows = [[esc(k), integer(v), pct(v / c["total"] * 100, 1)] for k, v in ordered[:12]]
    return table(["Status CRM", "Leads NextBase", "%"], rows)


def consultas_table(c: dict) -> str:
    status_rows = [[esc(k), integer(v)] for k, v in sorted(c["advanced_by_status"].items(), key=lambda kv: kv[1], reverse=True)]
    channel_rows = [[esc(k), integer(v)] for k, v in sorted(c["advanced_by_channel"].items(), key=lambda kv: kv[1], reverse=True)]
    return f"""
    <div class="grid">
      <div class="span6">{table(["Status de avanço", "Qtd."], status_rows)}</div>
      <div class="span6">{table(["Canal no CRM", "Qtd."], channel_rows)}</div>
    </div>
    """


def google_diagnostic_tables(g: dict) -> tuple[str, str, str]:
    conversions_rows = []
    for _, row in g["conversions"].iterrows():
        conversions_rows.append(
            [
                f"<b>{esc(row['dimensao_1'])}</b><small>{esc(row['dimensao_2'])}</small>",
                decimal(val(row["conversoes"]), 2),
                esc(text(row["status"])),
                esc(text(row["obs"])),
            ]
        )
    rec_rows = []
    for _, row in g["recommendations"].head(12).iterrows():
        rec_rows.append(
            [
                f"<b>{esc(row['dimensao_1'])}</b>",
                esc(row["dimensao_2"]),
                esc(row["dimensao_3"]),
                esc(row["obs"]),
            ]
        )
    keyword_rows = []
    for _, row in g["keywords"].sort_values("custo_brl", ascending=False).head(22).iterrows():
        keyword_rows.append(
            [
                f"<b>{esc(row['dimensao_1'])}</b><small>{esc(row['dimensao_2'])}</small>",
                esc(row["dimensao_3"]),
                money(val(row["custo_brl"])),
                integer(val(row["cliques"])),
                decimal(val(row["conversoes"]), 2),
                money(val(row["cpa_brl"])),
                esc(row["obs"]),
            ]
        )
    return (
        table(["Conversao", "Volume", "Status", "Observacao"], conversions_rows),
        table(["Recomendacao Google", "Impacto", "Escopo", "Observacao"], rec_rows),
        table(["Palavra-chave", "Campanha", "Gasto", "Cliques", "Conv.", "CPA", "Obs."], keyword_rows),
    )


CSS = """
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=swap');
:root{--bg:#f5efe3;--ink:#17120c;--muted:#746a5c;--line:#dccfb9;--card:#fffaf0;--dark:#18100a;--dark2:#2b1e13;--gold:#c6952a;--gold2:#f4d982;--green:#079669;--red:#b92f2f}
*{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,Arial,sans-serif} a{color:inherit}.shell{max-width:1180px;margin:0 auto;padding:0 24px}
.hero{background:radial-gradient(circle at 80% 10%,rgba(244,217,130,.35),transparent 34%),linear-gradient(135deg,#150d08,#3c2a17 58%,#7b5527);color:#fff;padding:72px 0 54px}
.eyebrow{display:inline-flex;align-items:center;gap:8px;background:#ffe99b;color:#160f08;border-radius:999px;padding:9px 14px;font:800 12px/1 JetBrains Mono,monospace;letter-spacing:.12em;text-transform:uppercase}.hero h1{font-size:clamp(48px,8vw,92px);line-height:.9;margin:24px 0 18px;letter-spacing:-.06em;max-width:940px}.hero h1 span{color:var(--gold2)}.hero p{font-size:20px;line-height:1.55;color:#e9dfce;max-width:900px}.hero-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin-top:34px}.kpi{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);border-radius:26px;padding:22px;min-height:130px;box-shadow:inset 0 1px rgba(255,255,255,.08)}.kpi span{display:block;color:rgba(255,255,255,.68);font:800 12px/1.2 JetBrains Mono,monospace;letter-spacing:.08em;text-transform:uppercase}.kpi strong{display:block;font-size:34px;margin:18px 0 8px;color:#ffe899;letter-spacing:-.04em}.kpi small{color:rgba(255,255,255,.72);line-height:1.35}.kpi.light{background:var(--card);border-color:var(--line);box-shadow:0 16px 50px rgba(31,19,7,.08)}.kpi.light span,.kpi.light small{color:var(--muted)}.kpi.light strong{color:var(--ink)}.kpi.green strong{color:#4af0ad}.kpi.red strong{color:#ffb4a8}
main{padding:54px 0}.section{margin:0 0 56px}.section-title{display:flex;gap:14px;align-items:flex-start;border-bottom:1px solid var(--line);padding-bottom:18px;margin-bottom:24px}.num{flex:0 0 auto;width:32px;height:32px;border-radius:12px;background:#14100b;color:#fff;display:grid;place-items:center;font:800 13px/1 JetBrains Mono,monospace}.section h2{font-size:30px;line-height:1.05;margin:0;letter-spacing:-.04em}.section-title p{margin:7px 0 0;color:var(--muted);line-height:1.45}.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:20px}.card{background:var(--card);border:1px solid var(--line);border-radius:26px;padding:24px;box-shadow:0 20px 60px rgba(38,25,9,.08)}.span4{grid-column:span 4}.span5{grid-column:span 5}.span6{grid-column:span 6}.span7{grid-column:span 7}.span8{grid-column:span 8}.span12{grid-column:span 12}.card h3{margin:0 0 12px;font-size:20px;letter-spacing:-.03em}.card p{color:#4e463c;line-height:1.58;margin:0 0 14px}.kpi-row{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}.step{background:#fff6e8;border:1px solid #eadcc4;border-radius:20px;padding:20px}.step h3{margin:0 0 12px;font-size:17px;letter-spacing:-.03em}.step p{color:#4e463c;line-height:1.58;margin:0}.note{background:#17100a;color:#f5ecd9;border-radius:22px;padding:20px;line-height:1.55}.note b{color:#ffe899}.warning{background:#fff2db;border:1px solid #edc77d;color:#3b2a0e;border-radius:22px;padding:18px;line-height:1.5}.warning b{color:#8b5300}.table-wrap{width:100%;overflow:auto;border:1px solid var(--line);border-radius:22px;background:var(--card)}table{border-collapse:collapse;width:100%;min-width:760px}th{background:#1b120b;color:#fff;text-align:left;font:800 11px/1.2 JetBrains Mono,monospace;text-transform:uppercase;letter-spacing:.08em;padding:14px}td{padding:14px;border-top:1px solid #eadfcd;vertical-align:top;color:#292018}td small{display:block;color:var(--muted);margin-top:6px;line-height:1.35}tr:hover td{background:#fff6e3}.pill{display:inline-flex;border-radius:999px;padding:6px 10px;font:800 11px JetBrains Mono,monospace;text-transform:uppercase;letter-spacing:.08em}.pill.gold{background:#ffe99b;color:#3a2500}.pill.green{background:#dff8ed;color:#075b3f}.pill.red{background:#ffe5df;color:#8a201d}.bars{display:grid;gap:12px}.bar-row{display:grid;grid-template-columns:minmax(180px,1.4fr) 2fr auto;gap:12px;align-items:center}.bar-row span{font-weight:800}.bar-row div{height:12px;background:#eadfcc;border-radius:999px;overflow:hidden}.bar-row i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--gold),var(--gold2))}.bar-row i.blue{background:linear-gradient(90deg,#0f67d8,#65b7ff)}.bar-row i.green{background:linear-gradient(90deg,#087f5b,#52d49e)}.bar-row b{font:800 12px JetBrains Mono,monospace}.footer{background:#120c07;color:#938877;text-align:center;padding:24px;font:700 11px JetBrains Mono,monospace;letter-spacing:.06em}
@media(max-width:900px){.hero-grid,.grid,.kpi-row{grid-template-columns:1fr}.span4,.span5,.span6,.span7,.span8,.span12{grid-column:span 1}.hero h1{font-size:52px}.hero-grid{gap:12px}.bar-row{grid-template-columns:1fr}.shell{padding:0 16px}main{padding:36px 0}.section{margin-bottom:40px}}
"""


def main_html() -> str:
    g = google_data()
    m = meta_data()
    c = crm_data()
    total_google = g["overview"]["Conta total"]
    search = g["overview"]["Rede de Pesquisa"]
    pmax = g["overview"]["Performance Max"]

    google_month_rows = []
    for _, row in g["months"].iterrows():
        google_month_rows.append(
            [
                f"<b>{esc(row['dimensao_1'])}</b>",
                esc(row["dimensao_2"]),
                money(val(row["custo_brl"])),
                integer(val(row["cliques"])),
                decimal(val(row["conversoes"]), 2),
                money(val(row["cpa_brl"])),
            ]
        )

    crm_platform_rows = [
        ["Google Ads", integer(c["google"]), pct(c["google"] / c["total"] * 100, 1)],
        ["Meta Ads", integer(c["meta"]), pct(c["meta"] / c["total"] * 100, 1)],
        ["Instagram/outros", integer(c["instagram"]), pct(c["instagram"] / c["total"] * 100, 1)],
    ]

    lead_quality_rate = c["advanced"] / c["total"] * 100 if c["total"] else 0
    nextbase_real_cpl = ratio(AGENCY_NEXTBASE["spend"], AGENCY_NEXTBASE["leads"])
    google_share = AGENCY_NEXTBASE["google"] / AGENCY_NEXTBASE["spend"] * 100
    meta_share = AGENCY_NEXTBASE["meta"] / AGENCY_NEXTBASE["spend"] * 100

    return f"""<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(CLIENT_NAME)} · Ciclo 90 dias de trafego</title>
  <style>{CSS}</style>
</head>
<body>
  <header class="hero">
    <div class="shell">
      <div class="eyebrow">Luminus Reports / NextBase only</div>
      <h1>{esc(CLIENT_NAME)} <span>90 dias</span> de trafego</h1>
      <p>Relatorio completo cruzando o recorte NextBase do relatorio de agencia com Google Ads, Meta Ads e CRM. A leitura usa apenas o que e nosso dentro do ciclo e separa conversao de plataforma de lead real do funil.</p>
      <p style="font-size:14px;color:#d7c8b4;font-family:JetBrains Mono,monospace;text-transform:uppercase;letter-spacing:.06em">{esc(SOURCE_WINDOWS)}</p>
      <div class="hero-grid">
        {kpi("Investimento NextBase oficial", money(AGENCY_NEXTBASE["spend"]), f"Google {money(AGENCY_NEXTBASE['google'])} + Meta {money(AGENCY_NEXTBASE['meta'])}")}
        {kpi("Leads do ciclo", integer(AGENCY_NEXTBASE["leads"]), f"CPL oficial {money(AGENCY_NEXTBASE['cpl'])}")}
        {kpi("Consultas de trafego", integer(AGENCY_NEXTBASE["consultas"]), f"Custo/consulta {money(AGENCY_NEXTBASE['cpa_consulta'])}")}
        {kpi("Receita vinculada", money(AGENCY_NEXTBASE["revenue"]), f"ROAS {decimal(AGENCY_NEXTBASE['roas'], 2)}x", "green")}
      </div>
    </div>
  </header>

  <main class="shell">
    <section class="section">
      <div class="section-title"><div class="num">1</div><div><h2>Placar NextBase no ciclo</h2><p>Recorte extraido do relatorio de agencia, sem puxar Buun para dentro da analise principal.</p></div></div>
      <div class="grid">
        <div class="card span7">
          <h3>O que o relatorio de agencia confirma</h3>
          <p>A NextBase fechou o ciclo com <b>{money(AGENCY_NEXTBASE["spend"])}</b> de investimento oficial, <b>{integer(AGENCY_NEXTBASE["leads"])}</b> leads, <b>{integer(AGENCY_NEXTBASE["consultas"])}</b> consultas de trafego e <b>{money(AGENCY_NEXTBASE["revenue"])}</b> de receita vinculada lead a lead.</p>
          <p>O ponto central e que a operacao ficou eficiente por custo marginal: o custo por consulta do ciclo ficou em <b>{money(AGENCY_NEXTBASE["cpa_consulta"])}</b>, com agosto mostrando tracao melhor depois que Google e funil ja estavam mais maduros.</p>
          <div class="warning"><b>Nota de janela:</b> o arquivo chama o estudo de ciclo 90 dias, mas a janela real declarada no proprio relatorio e 17/06 a 20/08/2026. Por isso este relatorio preserva o nome do ciclo e mostra a janela de cada fonte separada.</div>
        </div>
        <div class="card span5">
          <h3>Mix de investimento oficial</h3>
          <div class="bars">
            <div class="bar-row"><span>Google Ads</span><div><i class="blue" style="width:{google_share:.1f}%"></i></div><b>{pct(google_share, 1)}</b></div>
            <div class="bar-row"><span>Meta Ads</span><div><i class="green" style="width:{meta_share:.1f}%"></i></div><b>{pct(meta_share, 1)}</b></div>
          </div>
          <p style="margin-top:18px">Pelo fechamento oficial, Google representa a maior parte da verba e tambem a parte mais vinculada a demanda ativa. Meta entra como acelerador de criativo e remarketing, mas precisa ser lida com cuidado porque o pixel de lead nao e consulta.</p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-title"><div class="num">2</div><div><h2>Google Ads: leitura de trafego</h2><p>Periodo do raio-x: 17/06 a 20/08/2026. O volume e grande, mas a conversao principal ainda e proxy de clique no WhatsApp.</p></div></div>
      <div class="grid">
        <div class="span12 kpi-row">
          {kpi("Gasto Google", money(val(total_google["custo_brl"])), f"{integer(val(total_google['cliques']))} cliques", "light")}
          {kpi("Conv. Google", decimal(val(total_google["conversoes"]), 0), f"CPA plataforma {money(val(total_google['cpa_brl']))}", "light")}
          {kpi("Search", money(val(search["custo_brl"])), f"{decimal(val(search['conversoes']), 0)} conv. / CPA {money(val(search['cpa_brl']))}", "light")}
          {kpi("Performance Max", money(val(pmax["custo_brl"])), f"{decimal(val(pmax['conversoes']), 0)} conv. / CPA {money(val(pmax['cpa_brl']))}", "light")}
        </div>
        <div class="card span6">
          <h3>Evolucao por mes</h3>
          {table(["Bloco", "Mes", "Gasto", "Cliques", "Conv.", "CPA"], google_month_rows)}
        </div>
        <div class="card span6">
          <h3>Diagnostico honesto</h3>
          <p>A PMax gera quase todo o volume registrado no Google: <b>{decimal(val(pmax["conversoes"]), 0)}</b> conversoes contra <b>{decimal(val(search["conversoes"]), 0)}</b> no Search. O problema e que a conversao dominante e <b>Clique Whatsapp</b>, nao consulta, pagamento ou lead qualificado.</p>
          <p>Search custa mais caro, mas e onde a intencao fica mais limpa. Dentro de Search, <b>Preenchimento - Estetico</b> e a melhor linha de eficiencia; ja duplicatas Forms, Disfuncao e algumas tecnicas estao consumindo verba com sinal menos claro.</p>
          <p><a class="pill gold" href="diagnostico-google.html">Abrir diagnostico Google detalhado</a></p>
        </div>
        <div class="card span12">
          <h3>Campanhas Google vinculadas</h3>
          {google_campaigns_table(g)}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-title"><div class="num">3</div><div><h2>Meta Ads: campanhas e criativos</h2><p>Periodo da exportacao Meta: 01/06 a 20/08/2026. Engajamento foi separado de lead para nao inflar leitura.</p></div></div>
      <div class="grid">
        <div class="span12 kpi-row">
          {kpi("Gasto Meta total", money(m["spend"]), f"inclui aquecimento/engajamento", "light")}
          {kpi("Gasto em lead", money(m["lead_spend"]), f"com imposto Meta: {money(m['lead_spend_tax'])}", "light")}
          {kpi("Leads pixel", integer(m["lead_results"]), f"CPL {money(m['cpl'])} / c imposto {money(m['cpl_tax'])}", "light")}
          {kpi("Aquecimento", integer(sum(r['results'] for r in m['engagement'])), f"engajamentos, nao leads", "light")}
        </div>
        <div class="card span7">
          <h3>Campanhas Meta</h3>
          {meta_campaigns_table(m)}
        </div>
        <div class="card span5">
          <h3>Top criativos por lead pixel</h3>
          <div class="bars">{bar_rows(m["ads"], "name", "results", integer, 8, "green")}</div>
          <p style="margin-top:16px">Os maiores volumes vieram de PROT/PNCH. Ainda assim, alguns criativos aparecem rejeitados ou sem entrega, entao a leitura correta e: eles deram sinal historico, mas precisam ser reaproveitados em versoes novas e aprovadas.</p>
        </div>
        <div class="card span12">
          <h3>Criativos detalhados</h3>
          {meta_ads_table(m)}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-title"><div class="num">4</div><div><h2>CRM agosto: vinculo com lead real</h2><p>Fonte: export de leads ate 20/08, filtrando apenas fonte_agencia = NextBase.</p></div></div>
      <div class="grid">
        <div class="span12 kpi-row">
          {kpi("Leads NextBase CRM", integer(c["total"]), "agosto ate 20/08", "light")}
          {kpi("Google no CRM", integer(c["google"]), "plataforma_origem Google Ads/Google", "light")}
          {kpi("Meta no CRM", integer(c["meta"]), "plataforma_origem Meta Ads", "light")}
          {kpi("Avancaram no funil", integer(c["advanced"]), f"{pct(lead_quality_rate, 1)} do CRM NextBase", "light")}
        </div>
        <div class="card span5">
          <h3>Origem dos leads CRM</h3>
          {table(["Origem", "Leads", "%"], crm_platform_rows)}
        </div>
        <div class="card span7">
          <h3>Status dentro do CRM</h3>
          {crm_table(c)}
        </div>
        <div class="card span12">
          <div class="note"><b>Leitura importante:</b> Google informa {decimal(val(total_google["conversoes"]), 0)} conversoes, Meta informa {integer(m["lead_results"])} leads pixel, mas o CRM de agosto mostra {integer(c["total"])} leads NextBase. Isso nao e erro sozinho: sao janelas e definicoes diferentes. A decisao operacional deve usar CRM/consultas como verdade de funil, e plataformas como leitura de origem, custo e teste.</div>
        </div>
        <div class="card span12">
          <h3>Consultas e avancos reais no CRM</h3>
          <p>No export de agosto existem <b>{integer(c["advanced"])}</b> registros NextBase em status de avanco: interesse em agendar, consulta agendada, pagamento, retorno agendado ou procedimento agendado. Isso e diferente das conversoes de plataforma e deve ser tratado como a camada mais proxima da verdade comercial.</p>
          <p>Pela origem registrada, <b>{integer(c["advanced_by_platform"].get("Google Ads", 0))}</b> desses avancos aparecem como Google Ads e <b>{integer(c["advanced_by_platform"].get("Meta Ads", 0))}</b> como Meta Ads. A limitacao e que os campos UTM/campanha vieram praticamente vazios, entao ainda nao da para cravar qual campanha especifica gerou cada consulta.</p>
          {consultas_table(c)}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-title"><div class="num">5</div><div><h2>Conclusao operacional</h2><p>O que fica claro quando conecta agencia, plataformas e CRM.</p></div></div>
      <div class="grid">
        <div class="card span6">
          <h3>O que esta funcionando</h3>
          <p><b>1.</b> A operacao NextBase consegue gerar volume com custo marginal competitivo quando Search e funil estao maduros.</p>
          <p><b>2.</b> Preenchimento Estetico e o Search mais saudavel: tem o melhor CPA de pesquisa no raio-x e deve ser protegido.</p>
          <p><b>3.</b> Meta mostra criativos com volume barato de lead pixel, principalmente PROT/PNCH, e RMKT/site novo ajudam a manter presenca.</p>
        </div>
        <div class="card span6">
          <h3>O que precisa corrigir antes de escalar</h3>
          <p><b>1.</b> A conversao principal do Google e Clique Whatsapp e ainda tem alerta de tag sem pings nos ultimos 7 dias. Isso precisa virar evento de lead/conversa/consulta mais confiavel.</p>
          <p><b>2.</b> Duplicatas Forms no Google confundem leitura de campanha e podem canibalizar verba.</p>
          <p><b>3.</b> Meta nao pode ser otimizado apenas para pixel lead se o criterio da casa e consulta/agendamento.</p>
        </div>
        <div class="card span12">
          <h3>Plano pratico de 14 dias</h3>
          <div class="grid">
            <div class="step span4"><h3>01 · Mensuracao</h3><p>Revisar tag do clique WhatsApp, diferenciar lead, conversa iniciada, consulta agendada e pagamento. Sem isso, PMax parece melhor do que talvez seja.</p></div>
            <div class="step span4"><h3>02 · Google</h3><p>Manter Marca e Preenchimento Estetico. Reestruturar duplicatas Forms e termos amplos de baixa intencao antes de subir verba.</p></div>
            <div class="step span4"><h3>03 · Meta</h3><p>Recriar winners PROT/PNCH aprovaveis, separar aquecimento de conversao e otimizar para evento mais proximo do funil real.</p></div>
          </div>
        </div>
      </div>
    </section>
  </main>
  <footer class="footer">Relatorio gerado pela Luminus · {esc(CLIENT_NAME)} · {esc(REPORT_DATE)} · Fontes preservadas na pasta fontes.</footer>
</body>
</html>"""


def diagnostic_html() -> str:
    g = google_data()
    conversions_table, rec_table, keyword_table = google_diagnostic_tables(g)
    return f"""<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(CLIENT_NAME)} · Diagnostico Google</title>
  <style>{CSS}</style>
</head>
<body>
  <header class="hero">
    <div class="shell">
      <div class="eyebrow">Luminus Reports / Google Ads</div>
      <h1>Diagnostico <span>Google</span></h1>
      <p>Apêndice do relatorio de 90 dias com a parte pesada do raio-x: conversoes, recomendacoes, palavras-chave e gargalos de leitura.</p>
      <p><a class="pill gold" href="index.html">Voltar ao relatorio principal</a></p>
    </div>
  </header>
  <main class="shell">
    <section class="section">
      <div class="section-title"><div class="num">1</div><div><h2>Conversoes configuradas</h2><p>O principal problema do Google esta na qualidade do evento usado para otimizar.</p></div></div>
      <div class="card span12">{conversions_table}</div>
    </section>
    <section class="section">
      <div class="section-title"><div class="num">2</div><div><h2>Palavras-chave e termos</h2><p>Top palavras por gasto e conversao no raio-x.</p></div></div>
      <div class="card span12">{keyword_table}</div>
    </section>
    <section class="section">
      <div class="section-title"><div class="num">3</div><div><h2>Recomendacoes do Google</h2><p>Lista bruta do painel, a ser aplicada com criterio depois da mensuracao.</p></div></div>
      <div class="card span12">{rec_table}</div>
    </section>
  </main>
  <footer class="footer">Apêndice Google · {esc(CLIENT_NAME)} · {esc(REPORT_DATE)}</footer>
</body>
</html>"""


def write_manifest(target: Path) -> None:
    manifest = {
        "slug": SLUG,
        "client": CLIENT_NAME,
        "title": f"Relatorio {CLIENT_NAME} - Ciclo 90 dias de trafego",
        "period": "Ciclo 17/06/2026 a 20/08/2026, com Meta exportado desde 01/06",
        "reportDate": REPORT_DATE,
        "primaryReport": "relatorio/index.html",
        "secondaryReports": [{"label": "Diagnostico Google", "path": "relatorio/diagnostico-google.html"}],
        "publication": {
            "status": "local",
            "domain": f"https://grupoluminus.com.br/r/{SLUG}",
            "suggestedDomain": f"https://grupoluminus.com.br/r/{SLUG}",
        },
        "notes": "Relatorio de trafego do ciclo NextBase usando recorte do relatorio de agencia, Google RAIOX, Meta Ads e CRM.",
        "tax": {
            "provider": "Meta Ads Brasil",
            "rate": META_TAX,
            "label": "PIS/COFINS 9,25% + ISS 2,9%",
            "calculation": "spend_with_tax = spend_without_tax * 1.1215",
        },
    }
    (target / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


def main() -> None:
    PUBLIC_REPORT.mkdir(parents=True, exist_ok=True)
    PRIVATE_REPORT.mkdir(parents=True, exist_ok=True)
    index = main_html()
    diagnostic = diagnostic_html()
    for report_dir in [PUBLIC_REPORT, PRIVATE_REPORT]:
        report_dir.mkdir(parents=True, exist_ok=True)
        (report_dir / "index.html").write_text(index, encoding="utf-8")
        (report_dir / "diagnostico-google.html").write_text(diagnostic, encoding="utf-8")
    write_manifest(PUBLIC_DIR)
    write_manifest(PRIVATE_DIR)
    if FONTES.exists():
        private_fontes = PRIVATE_DIR / "fontes"
        private_fontes.mkdir(parents=True, exist_ok=True)
        for item in FONTES.iterdir():
            if item.is_file():
                shutil.copy2(item, private_fontes / item.name)
    print(PUBLIC_REPORT / "index.html")


if __name__ == "__main__":
    main()
