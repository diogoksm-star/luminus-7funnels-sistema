from __future__ import annotations

import html
import json
import math
import re
import shutil
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
CLIENT = "dr-guilherme-braga"
CLIENT_NAME = "Dr. Guilherme Braga"
REPORT_DATE = "2026-08-25"
PERIOD = "01/08/2026 a 25/08/2026"
SLUG = f"{CLIENT}-{REPORT_DATE}"
META_TAX = 0.1215

PRIVATE_DIR = ROOT / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
FONTES_PRIVATE = PRIVATE_DIR / "fontes"
FONTES_PUBLIC = PUBLIC_DIR / "fontes"
PRIVATE_REPORT = PRIVATE_DIR / "relatorio"
PUBLIC_REPORT = PUBLIC_DIR / "relatorio"

DOWNLOADS = Path.home() / "Downloads"
GOOGLE_MD_SOURCE = DOWNLOADS / "relatorioadsbragaagosto2026.md"
META_CAMPAIGNS_SOURCE = DOWNLOADS / "Dr.-Guilherme-Braga-Campanhas-1-de-ago-de-2026-25-de-ago-de-2026.xlsx"
GOOGLE_GENERAL_HTML_SOURCE = DOWNLOADS / "gadsguilhermebraga.html"
GOOGLE_AUGUST_HTML_SOURCE = DOWNLOADS / "gadsagosto2026.html"

GOOGLE_TOTAL = {
    "cost": 8519.77,
    "conversions": 2171.99,
    "cpa": 3.92,
    "conversion_rate": 10.02,
    "impressions": 240836,
    "clicks": 19667,
    "ctr": 8.17,
    "cpc": 0.43,
    "daily_cost": 340.79,
    "daily_conversions": 86.88,
    "daily_budget": 680.00,
    "optimization_score": 91.5,
}

GOOGLE_CAMPAIGNS = [
    ["Performance Max - Geral", "Ativa", "PMax", 220.00, 2684.93, 1998.27, 12.59, 1.34, 189601, 15683, 8.27, 0.17, "< 10%", "> 90%", "4,77%"],
    ["Performance Max - Geral - Forms 07/2026", "Pausada", "PMax", 92.00, 950.49, 66.72, 1.64, 14.25, 27915, 2236, 8.01, 0.43, "< 10%", "87,87%", "4,20%"],
    ["Preenchimento - Estetico", "Ativa", "Search", 150.00, 888.69, 37.00, 10.03, 24.02, 4900, 369, 7.53, 2.41, "50,06%", "39,75%", "10,19%"],
    ["Protese - Procedimento", "Ativa", "Search", 150.00, 849.38, 14.67, 4.58, 57.91, 2666, 320, 12.00, 2.65, "39,44%", "42,67%", "17,89%"],
    ["Preenchimento - Tecnica", "Ativa", "Search", 90.00, 751.40, 14.00, 5.51, 53.67, 4266, 254, 5.95, 2.96, "31,49%", "58,44%", "10,07%"],
    ["Protese - Procedimento - Forms 07/2026", "Pausada", "Search", 26.20, 547.63, 6.33, 2.84, 86.47, 2030, 223, 10.99, 2.46, "53,08%", "41,21%", "5,71%"],
    ["Preenchimento - Estetico - Forms 07/2026", "Pausada", "Search", 25.42, 497.65, 6.50, 2.93, 76.56, 3717, 222, 5.97, 2.24, "47,87%", "40,81%", "11,32%"],
    ["Preenchimento - Tecnica - Forms 07/2026", "Pausada", "Search", 47.00, 459.03, 11.50, 8.85, 39.92, 2073, 130, 6.27, 3.53, "26,75%", "43,51%", "29,74%"],
    ["Protese - Disfuncao Eretil", "Ativa", "Search", 20.00, 405.47, 6.00, 5.26, 67.58, 1306, 114, 8.73, 3.56, "75,36%", "21,08%", "3,56%"],
    ["Marca", "Ativa", "Search", 50.00, 386.35, 11.00, 12.79, 35.12, 1574, 86, 5.46, 4.49, "84,09%", "14,55%", "1,36%"],
    ["Protese - Disfuncao Eretil - Forms 07/2026", "Pausada", "Search", 20.00, 98.75, 0.00, None, None, 0, 0, None, None, "-", "-", "-"],
]

GOOGLE_SPLIT = [
    ["Performance Max", 3635.42, 42.7, 2064.99, 95.1, 1.76],
    ["Pesquisa", 4884.35, 57.3, 107.00, 4.9, 45.65],
    ["Pesquisa - estrutura nova", 3281.29, 38.5, 82.67, 3.8, 39.69],
    ["Pesquisa - Forms 07/2026", 1603.06, 18.8, 24.33, 1.1, 65.89],
]

PERIOD_COMPARE = [
    ["Julho fechado", 3884.73, 125.31, 628.01, 20.26, 6.19, 8.17, 73540, 6220, 8.46, 0.62],
    ["01-20 ago", 6605.73, 330.29, 1691.50, 84.58, 3.91, 9.82, 183522, 15218, 8.29, 0.43],
    ["21-25 ago", 1913.06, 382.61, 480.49, 96.10, 3.98, 10.80, 57218, 4445, 7.77, 0.43],
    ["01-25 ago", 8519.77, 340.79, 2171.99, 86.88, 3.92, 10.02, 240836, 19667, 8.17, 0.43],
]

CHANGE_LOG = [
    ["03/08", "Campanhas de Disfunção Erétil ativadas e orçamentos reduzidos; acessos administrativos liberados."],
    ["10/08", "Performance Max Geral e Performance Max Forms receberam aumento de orçamento."],
    ["21/08", "Janela do Clique Whatsapp alterada de 90 para 30 dias, Calls from ads passou para contagem uma, 5 campanhas Forms 07/2026 pausadas e lista de negativas NEXTBASE criada/aplicada."],
    ["22/08", "Correções em recomendações, alterações em campanhas, sitelinks antigos removidos, novos sitelinks/frases/snippets criados e ajustes de orçamento em Marca e campanhas principais."],
    ["24/08", "Aumento forte de orçamento: PMAX Geral para R$ 220/dia, Prótese Procedimento para R$ 150/dia, Preenchimento Estético para R$ 150/dia e Preenchimento Técnica para R$ 90/dia."],
]


def clean(value) -> str:
    if value is None or pd.isna(value):
        return ""
    return re.sub(r"\s+", " ", str(value).strip())


def esc(value) -> str:
    return html.escape(clean(value))


def n(value) -> float:
    if value is None or pd.isna(value) or value == "--":
        return 0.0
    try:
        return float(value)
    except (TypeError, ValueError):
        return 0.0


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


def pct(value: float | int | None) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:.2f}%".replace(".", ",")


def ratio(num: float, den: float) -> float | None:
    return num / den if den else None


def col(df: pd.DataFrame, contains: str, fallback_index: int):
    token = contains.lower()
    for name in df.columns:
        if token in str(name).lower():
            return name
    return df.columns[fallback_index]


def read_meta_campaigns() -> list[dict]:
    df = pd.read_excel(META_CAMPAIGNS_SOURCE)
    name_col = col(df, "campanha", 2)
    status_col = col(df, "veicula", 3)
    results_col = col(df, "resultados", 4)
    indicator_col = col(df, "indicador", 5)
    cpr_col = col(df, "custo por", 6)
    budget_col = col(df, "or", 7)
    spend_col = col(df, "valor gasto", 9)
    impressions_col = col(df, "impress", 10)
    reach_col = col(df, "alcance", 11)
    rows = []
    for _, row in df.iterrows():
        spend = n(row[spend_col])
        results = n(row[results_col])
        rows.append(
            {
                "name": clean(row[name_col]),
                "status": clean(row[status_col]),
                "results": results,
                "indicator": clean(row[indicator_col]),
                "cpr": n(row[cpr_col]) or ratio(spend, results),
                "budget": n(row[budget_col]),
                "spend": spend,
                "impressions": n(row[impressions_col]),
                "reach": n(row[reach_col]),
            }
        )
    return sorted(rows, key=lambda item: (item["results"], item["spend"]), reverse=True)


def meta_summary(rows: list[dict]) -> dict:
    spend = sum(row["spend"] for row in rows)
    results = sum(row["results"] for row in rows)
    impressions = sum(row["impressions"] for row in rows)
    reach = sum(row["reach"] for row in rows)
    return {
        "spend": spend,
        "spend_with_tax": spend * (1 + META_TAX),
        "results": results,
        "cpl": ratio(spend, results),
        "cpl_with_tax": ratio(spend * (1 + META_TAX), results),
        "impressions": impressions,
        "reach": reach,
        "frequency": ratio(impressions, reach),
    }


def kpi(label: str, value: str, note: str = "", cls: str = "") -> str:
    return f"<div class='kpi {cls}'><span>{esc(label)}</span><strong>{esc(value)}</strong><small>{esc(note)}</small></div>"


def table(headers: list[str], rows: list[list[str]], classes: list[str] | None = None) -> str:
    classes = classes or ["" for _ in rows]
    head = "".join(f"<th>{esc(header)}</th>" for header in headers)
    body = "".join("<tr class='%s'>%s</tr>" % (classes[i], "".join(f"<td>{cell}</td>" for cell in row)) for i, row in enumerate(rows))
    return f"<div class='table-wrap'><table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>"


def bars(rows: list[dict], key: str, formatter, color: str, limit: int = 8) -> str:
    data = sorted(rows, key=lambda row: row[key] or 0, reverse=True)[:limit]
    max_value = max([row[key] or 0 for row in data] + [1])
    return "".join(
        f"<div class='bar-row'><span>{esc(row['name'])}</span><div><i style='width:{(row[key] or 0) / max_value * 100:.1f}%;background:{color}'></i></div><b>{formatter(row[key])}</b></div>"
        for row in data
    )


def google_campaign_table() -> str:
    rows, classes = [], []
    for campaign in GOOGLE_CAMPAIGNS:
        name, status, kind, budget, spend, conv, conv_rate, cpa, imps, clicks, ctr, cpc, share, rank_loss, budget_loss = campaign
        rows.append(
            [
                f"<strong>{esc(name)}</strong><small>{esc(status)}</small>",
                esc(kind),
                money(budget),
                money(spend),
                decimal(conv),
                pct(conv_rate),
                money(cpa),
                integer(imps) if imps else "-",
                integer(clicks) if clicks else "-",
                pct(ctr),
                money(cpc),
                esc(share),
                esc(rank_loss),
                esc(budget_loss),
            ]
        )
        classes.append("good" if cpa and cpa <= 15 else ("bad" if spend > 90 and not conv else ""))
    return table(
        ["Campanha", "Tipo", "Orç./dia", "Gasto", "Conv.", "Taxa conv.", "CPA", "Impr.", "Cliques", "CTR", "CPC", "Parc. impr.", "Perda ranking", "Perda orçamento"],
        rows,
        classes,
    )


def google_split_table() -> str:
    rows = [[esc(name), money(cost), pct(cost_share), decimal(conv), pct(conv_share), money(cpa)] for name, cost, cost_share, conv, conv_share, cpa in GOOGLE_SPLIT]
    return table(["Grupo", "Custo", "% custo", "Conv.", "% conv.", "CPA"], rows, ["good", "", "", "good"])


def compare_table() -> str:
    rows = [
        [esc(label), money(cost), money(day_cost), decimal(conv), decimal(day_conv), money(cpa), pct(conv_rate), integer(imps), integer(clicks), pct(ctr), money(cpc)]
        for label, cost, day_cost, conv, day_conv, cpa, conv_rate, imps, clicks, ctr, cpc in PERIOD_COMPARE
    ]
    return table(["Período", "Custo", "Custo/dia", "Conv.", "Conv./dia", "CPA", "Taxa conv.", "Impr.", "Cliques", "CTR", "CPC"], rows)


def meta_table(rows: list[dict]) -> str:
    out, classes = [], []
    for row in rows:
        out.append(
            [
                f"<strong>{esc(row['name'])}</strong><small>{esc(row['indicator'])}</small>",
                esc(row["status"]),
                money(row["budget"]),
                money(row["spend"]),
                integer(row["results"]),
                money(row["cpr"]),
                integer(row["impressions"]),
                integer(row["reach"]),
                decimal(ratio(row["impressions"], row["reach"])),
            ]
        )
        classes.append("good" if row["cpr"] and row["cpr"] <= 8 else "")
    return table(["Campanha", "Status", "Orç./dia", "Gasto", "Leads", "CPL", "Impr.", "Alcance", "Freq."], out, classes)


CSS = """
:root{--bg:#f4efe7;--paper:#fffaf2;--ink:#17120d;--muted:#746858;--line:#e2d4bd;--gold:#b58a32;--gold2:#f4d98d;--green:#0e8f62;--red:#b42318;--blue:#1d4ed8;--purple:#7c3aed}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.55}header{min-height:430px;padding:58px 52px;background:radial-gradient(circle at 72% 18%,rgba(244,217,141,.42),transparent 28%),linear-gradient(135deg,#100d0a,#2e2116 54%,#78522b);color:#fff;position:relative;overflow:hidden}header:after{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:54px 54px;opacity:.55}header>*{position:relative;z-index:1}.tag{display:inline-block;background:var(--gold2);color:#17120d;border-radius:999px;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;margin-bottom:22px}h1{font-size:clamp(42px,6.5vw,82px);line-height:.92;letter-spacing:-.06em;margin:0 0 20px;max-width:1050px}h1 span{color:var(--gold2)}.lead{max-width:980px;color:rgba(255,255,255,.78);font-size:17px;margin:0 0 28px}main{max-width:1320px;margin:auto;padding:34px 24px}section{margin:0 0 40px}.section-head{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:14px;margin-bottom:18px}.num{width:34px;height:34px;border-radius:11px;background:#17120d;color:white;display:grid;place-items:center;font-weight:950;flex:0 0 auto}h2{font-size:24px;font-weight:950;letter-spacing:-.035em;margin:0;color:var(--ink)}.sub{font-size:12px;color:var(--muted);max-width:940px}.grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.kpi,.card{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 1px 7px rgba(0,0,0,.04);min-width:0}header .kpi{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);box-shadow:none}.kpi{border-top:4px solid var(--gold)}.kpi.good{border-top-color:var(--green)}.kpi.bad{border-top-color:var(--red)}.kpi.blue{border-top-color:var(--blue)}.kpi.purple{border-top-color:var(--purple)}.kpi span{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:950;margin-bottom:6px}header .kpi span{color:rgba(255,255,255,.55)}.kpi strong{display:block;font-size:28px;letter-spacing:-.045em;color:var(--ink)}header .kpi strong{color:var(--gold2)}.kpi small{color:var(--muted)}header .kpi small{color:rgba(255,255,255,.66)}.card h3{margin:0 0 12px}.table-wrap{overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:18px;max-width:100%}table{width:100%;border-collapse:collapse;min-width:1080px}th{background:#17120d;color:rgba(255,255,255,.78);font-size:10px;letter-spacing:.07em;text-transform:uppercase;text-align:left;padding:10px}td{padding:10px;border-bottom:1px solid #eadcc8;vertical-align:top;color:#42372e}td small{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em;margin-top:3px}tr.good td{background:#ecfdf5}tr.bad td{background:#fff0f0}.bar-row{display:grid;grid-template-columns:minmax(190px,340px) 1fr 92px;gap:12px;align-items:center;margin:10px 0}.bar-row span{font-weight:800;font-size:12px;color:var(--ink)}.bar-row div{height:12px;background:#ede0cf;border-radius:999px;overflow:hidden}.bar-row i{display:block;height:100%;border-radius:999px}.bar-row b{text-align:right;color:var(--ink);font-size:12px}.callout{background:#17120d;color:rgba(255,255,255,.78);border-radius:24px;padding:22px;border:1px solid rgba(255,255,255,.1)}.callout strong{color:var(--gold2)}.nav{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 0}.nav a{display:inline-flex;text-decoration:none;background:rgba(255,255,255,.12);color:white;border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:9px 13px;font-weight:800;font-size:12px}footer{background:#17120d;color:rgba(255,255,255,.58);text-align:center;padding:18px;font-size:11px}@media(max-width:1050px){.grid-4,.grid-3,.grid-2{grid-template-columns:1fr 1fr}}@media(max-width:700px){header{padding:42px 20px}main{padding:22px 12px}.grid-4,.grid-3,.grid-2{grid-template-columns:1fr}.bar-row{grid-template-columns:1fr}table{min-width:900px}}
"""


def render_markdown_copy() -> str:
    md = GOOGLE_MD_SOURCE.read_text(encoding="utf-8")
    return "\n".join(line for line in md.splitlines() if not line.strip().startswith("Quer que eu"))


def render_index() -> str:
    meta_rows = read_meta_campaigns()
    meta = meta_summary(meta_rows)
    total_spend = GOOGLE_TOTAL["cost"] + meta["spend"]
    total_spend_with_tax = GOOGLE_TOTAL["cost"] + meta["spend_with_tax"]
    total_actions = GOOGLE_TOTAL["conversions"] + meta["results"]

    return f"""<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dr. Guilherme Braga - Relatório 25/08/2026</title><style>{CSS}</style></head>
<body>
<header>
  <div class="tag">Luminus Reports / Google + Meta</div>
  <h1>Dr. Guilherme Braga <span>agosto parcial</span></h1>
  <p class="lead">Relatório de tráfego pago de 01 a 25 de agosto. Google Ads entra como fonte principal de demanda e diagnóstico; Meta Ads entra separado pela planilha de campanhas enviada, sem misturar leitura de conversão entre plataformas.</p>
  <div class="grid-4">
    {kpi("Investimento lido", money(total_spend), f"com imposto Meta: {money(total_spend_with_tax)}")}
    {kpi("Ações rastreadas", decimal(total_actions), f"{decimal(GOOGLE_TOTAL['conversions'])} Google + {integer(meta['results'])} Meta", "good")}
    {kpi("Google Ads", money(GOOGLE_TOTAL["cost"]), f"CPA {money(GOOGLE_TOTAL['cpa'])} | CPC {money(GOOGLE_TOTAL['cpc'])}", "blue")}
    {kpi("Meta Ads", money(meta["spend"]), f"CPL {money(meta['cpl'])} | com imposto {money(meta['cpl_with_tax'])}", "good")}
  </div>
</header>
<main>
  <section>
    <div class="section-head"><div class="num">1</div><div><h2>Visão geral</h2><div class="sub">Dados parciais de agosto até 25/08/2026. O Google já traz comparação com julho no relatório de origem; Meta foi calculado pela planilha de campanhas.</div></div></div>
    <div class="grid-4">
      {kpi("Orçamento Google/dia", money(GOOGLE_TOTAL["daily_budget"]), f"pontuação otimização {decimal(GOOGLE_TOTAL['optimization_score'], 1)}%")}
      {kpi("Conversões Google", decimal(GOOGLE_TOTAL["conversions"]), f"{decimal(GOOGLE_TOTAL['daily_conversions'])}/dia", "good")}
      {kpi("Cliques Google", integer(GOOGLE_TOTAL["clicks"]), f"CTR {pct(GOOGLE_TOTAL['ctr'])}")}
      {kpi("Impressões Google", integer(GOOGLE_TOTAL["impressions"]), f"taxa conv. {pct(GOOGLE_TOTAL['conversion_rate'])}")}
      {kpi("Leads Meta", integer(meta["results"]), f"CPL {money(meta['cpl'])}", "good")}
      {kpi("Invest. Meta com imposto", money(meta["spend_with_tax"]), "12,15% Brasil")}
      {kpi("Alcance Meta", integer(meta["reach"]), f"freq. {decimal(meta['frequency'])}", "blue")}
      {kpi("Impressões Meta", integer(meta["impressions"]), "campanhas site/form")}
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">2</div><div><h2>Google Ads: campanhas</h2><div class="sub">Separado entre Performance Max e Pesquisa, com orçamento, gasto, conversões, CPA e posicionamento.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>PMAX concentra volume</h3><p>A Performance Max soma <strong>{money(GOOGLE_SPLIT[0][1])}</strong>, gera <strong>{decimal(GOOGLE_SPLIT[0][3])}</strong> conversões e concentra <strong>{pct(GOOGLE_SPLIT[0][4])}</strong> das conversões do Google com CPA médio de <strong>{money(GOOGLE_SPLIT[0][5])}</strong>.</p></div>
      <div class="card"><h3>Search é mais caro</h3><p>Pesquisa consome <strong>{money(GOOGLE_SPLIT[1][1])}</strong> e gera <strong>{decimal(GOOGLE_SPLIT[1][3])}</strong> conversões, com CPA médio de <strong>{money(GOOGLE_SPLIT[1][5])}</strong>. Aqui o jogo é qualidade de intenção, termos e ranking.</p></div>
      <div class="card"><h3>Estrutura Forms antiga</h3><p>As campanhas Forms 07/2026 estão pausadas em parte da estrutura e aparecem com CPA mais alto. A leitura operacional deve priorizar as campanhas ativas e a estrutura nova.</p></div>
    </div>
    <div style="margin-top:16px">{google_campaign_table()}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">3</div><div><h2>Pesquisa vs Performance Max</h2><div class="sub">Onde o dinheiro entrou e onde saíram as conversões dentro do Google.</div></div></div>
    {google_split_table()}
  </section>

  <section>
    <div class="section-head"><div class="num">4</div><div><h2>Comparativo de períodos</h2><div class="sub">Leitura do Google Ads: julho fechado, início de agosto, últimos 5 dias e acumulado de 25 dias.</div></div></div>
    {compare_table()}
  </section>

  <section>
    <div class="section-head"><div class="num">5</div><div><h2>Meta Ads: campanhas site</h2><div class="sub">Campanhas de Meta lidas pela planilha enviada. Todas estão como pixel lead/site e entram separadas do Google.</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Leads por campanha</h3>{bars(meta_rows, "results", integer, "#0e8f62")}</div>
      <div class="card"><h3>Gasto por campanha</h3>{bars(meta_rows, "spend", money, "#b58a32")}</div>
    </div>
    <div style="margin-top:16px">{meta_table(meta_rows)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">6</div><div><h2>Gatilhos e ajustes</h2><div class="sub">Resumo do histórico de alterações informado no Google Ads.</div></div></div>
    {table(["Data", "Movimento"], [[esc(day), esc(note)] for day, note in CHANGE_LOG])}
    <div class="callout" style="margin-top:16px"><strong>Leitura operacional:</strong> entre 21 e 25/08 houve aumento de controle: janela do WhatsApp reduzida para 30 dias, calls ajustadas para contagem única, negativas aplicadas e orçamento realocado para PMAX Geral, Prótese Procedimento, Preenchimento Estético e Preenchimento Técnica. Isso muda a leitura dos próximos dias, porque o período ainda mistura antes e depois dos ajustes.</div>
  </section>

  <section>
    <div class="section-head"><div class="num">7</div><div><h2>Diagnóstico</h2><div class="sub">Interpretação no fim, para não poluir o topo do relatório.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>Por que pode parecer caro</h3><p>Search é mais competitivo e depende de intenção forte, qualidade de anúncio e página. Mesmo com CTR bom em algumas campanhas, o CPA sobe quando termos amplos, política e ranking puxam cliques menos prontos.</p></div>
      <div class="card"><h3>O que defender</h3><p>PMAX Geral pelo volume e CPA; Preenchimento Estético por volume de conversões em Search; termos de fundo de funil ligados a valor, procedimento, preenchimento, Urofill RJ e marca.</p></div>
      <div class="card"><h3>O que vigiar</h3><p>Disfunção Erétil Forms sem conversão, campanhas Forms antigas pausadas, perdas por ranking em Preenchimento Técnica e aumento recente de orçamento que ainda precisa maturar alguns dias.</p></div>
    </div>
  </section>
</main>
<footer>Relatório gerado pela Luminus em 25/08/2026 - Fontes: Google Ads consolidado em MD + Meta Ads campanhas XLSX.</footer>
</body></html>"""


DECK_CSS = """
@import url('https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=swap');
:root{--black:#050607;--white:#eef2f0;--muted:#8b9a93;--emerald:#35e0a0;--line:rgba(238,242,240,.13);--glass:rgba(238,242,240,.045)}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--black);color:var(--white);font-family:Inter,Arial,sans-serif;line-height:1.45;-webkit-font-smoothing:antialiased}
body:before{content:"";position:fixed;inset:0;pointer-events:none;opacity:.06;z-index:20;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E")}
.deck{width:min(1600px,100%);margin:0 auto}.slide{position:relative;min-height:min(900px,100vh);padding:clamp(34px,5vw,72px);display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;border-bottom:1px solid var(--line);background:radial-gradient(circle at 103% 46%,rgba(53,224,160,.44),rgba(53,224,160,.1) 22%,transparent 48%),#050607}
.slide.dim{background:radial-gradient(circle at 105% 46%,rgba(53,224,160,.22),rgba(53,224,160,.06) 22%,transparent 48%),#050607}.slide-label{position:absolute;right:34px;bottom:24px;font:700 10px/1 JetBrains Mono,monospace;letter-spacing:.22em;color:rgba(238,242,240,.34);text-transform:uppercase}.eyebrow{font:700 11px/1 JetBrains Mono,monospace;letter-spacing:.22em;text-transform:uppercase;color:var(--emerald)}h1,h2,.metric{font-family:"Archivo Black",Inter,sans-serif;letter-spacing:-.06em;margin:0}h1{font-size:clamp(70px,12vw,190px);line-height:.86;max-width:1180px}h2{font-size:clamp(46px,7vw,110px);line-height:.9;max-width:1080px}.slide.dense{justify-content:flex-start;gap:20px}.slide.dense h2{font-size:clamp(42px,5vw,76px);max-width:1260px}.slide.dense p{font-size:clamp(16px,1.45vw,22px)}.slide.dense .table-wrap{margin-top:16px}.slide.dense table{font-size:10.5px}.slide.dense th{font-size:8px;padding:7px 8px}.slide.dense td{padding:7px 8px}.slide.dense .bar{margin:9px 0}.slide.dense .insight-grid{margin-top:20px}.slide.dense .insight{padding:18px;border-radius:22px}.slide.dense .insight h3{font-size:20px}.slide.dense .insight p{font-size:14px}.accent{color:var(--emerald)}p{margin:0;color:rgba(238,242,240,.7);font-size:clamp(17px,2vw,28px);max-width:840px}.pill{display:inline-flex;width:max-content;align-items:center;gap:12px;margin-top:30px;background:var(--white);color:var(--black);border-radius:999px;padding:18px 28px;font-weight:900;text-decoration:none}.topline{display:flex;align-items:center;justify-content:space-between;gap:20px}.kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-top:34px}.kpi{background:var(--glass);border:1px solid var(--line);border-radius:28px;padding:22px;backdrop-filter:blur(18px)}.kpi span{display:block;font:700 10px/1.2 JetBrains Mono,monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-bottom:11px}.kpi strong{display:block;font-size:clamp(26px,3.4vw,50px);line-height:1;font-weight:900;letter-spacing:-.05em;color:var(--white)}.kpi small{display:block;margin-top:10px;color:rgba(238,242,240,.54);font-size:13px}.proof{width:min(1180px,100%);margin:42px auto 0;border:1px solid var(--line);border-radius:34px;background:#0b100e;box-shadow:0 34px 120px rgba(0,0,0,.46),0 0 90px rgba(53,224,160,.08);overflow:hidden}.chrome{height:58px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:10px;padding:0 20px;color:var(--muted);font:700 11px JetBrains Mono,monospace;letter-spacing:.08em}.dot{width:10px;height:10px;border-radius:99px;background:#2a302d}.url{margin-left:10px}.proof-body{padding:24px;display:grid;grid-template-columns:1.1fr .9fr;gap:20px}.panel{background:rgba(238,242,240,.035);border:1px solid var(--line);border-radius:24px;padding:22px;min-width:0}.panel h3{margin:0 0 14px;font-size:18px}.metric{font-size:clamp(92px,13vw,210px);line-height:.86;color:var(--emerald);text-shadow:0 0 44px rgba(53,224,160,.28)}.metric-line{margin-top:20px;font-size:clamp(22px,3vw,44px);font-weight:800;color:var(--white);max-width:980px}.split{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:center;margin-top:34px}.bar{display:grid;grid-template-columns:minmax(150px,280px) 1fr 100px;gap:14px;align-items:center;margin:14px 0}.bar span{font-weight:800;color:rgba(238,242,240,.78);font-size:14px}.track{height:13px;border-radius:999px;background:rgba(238,242,240,.09);overflow:hidden}.fill{display:block;height:100%;border-radius:999px;background:var(--emerald);box-shadow:0 0 22px rgba(53,224,160,.34)}.bar b{text-align:right;font:700 13px JetBrains Mono,monospace;color:var(--emerald)}.insight-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:34px}.insight{border:1px solid var(--line);background:var(--glass);border-radius:26px;padding:22px}.insight b{display:block;color:var(--emerald);font:700 11px JetBrains Mono,monospace;letter-spacing:.14em;text-transform:uppercase;margin-bottom:14px}.insight h3{font-size:24px;line-height:1.05;margin:0 0 12px}.insight p{font-size:15px;color:rgba(238,242,240,.62)}.table-wrap{overflow:visible;margin-top:24px;border:1px solid var(--line);border-radius:24px;background:rgba(238,242,240,.035)}table{width:100%;border-collapse:collapse;min-width:0;font-size:12px;table-layout:fixed}th{background:#0d120f;color:var(--muted);font:700 9px JetBrains Mono,monospace;letter-spacing:.1em;text-transform:uppercase;text-align:left;padding:10px;border-bottom:1px solid var(--line)}td{padding:10px;border-bottom:1px solid rgba(238,242,240,.08);color:rgba(238,242,240,.7);overflow-wrap:anywhere}td small{display:block;color:rgba(238,242,240,.4);font:700 9px JetBrains Mono,monospace;text-transform:uppercase;margin-top:4px}tr.good td{background:rgba(53,224,160,.06)}tr.bad td{background:rgba(255,255,255,.04)}.timeline{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-top:36px}.event{min-height:180px;border:1px solid var(--line);border-radius:24px;padding:18px;background:rgba(238,242,240,.035)}.event .date{color:var(--emerald);font:700 12px JetBrains Mono,monospace;margin-bottom:12px}.event p{font-size:14px;color:rgba(238,242,240,.63)}.footer{padding:26px 72px;color:rgba(238,242,240,.38);font:700 10px JetBrains Mono,monospace;letter-spacing:.14em;text-transform:uppercase}.caption{margin-top:14px;text-align:center;font:700 11px JetBrains Mono,monospace;letter-spacing:.12em;color:rgba(238,242,240,.42);text-transform:uppercase}
@media(max-width:980px){.proof-body,.split,.insight-grid{grid-template-columns:1fr}.kpi-grid{grid-template-columns:1fr 1fr}.timeline{grid-template-columns:1fr 1fr}.slide{min-height:auto}.metric{font-size:84px}}
@media(max-width:620px){.slide{padding:28px 18px}.kpi-grid,.timeline{grid-template-columns:1fr}.bar{grid-template-columns:1fr}.bar b{text-align:left}h1{font-size:58px}h2{font-size:42px}}
"""


def deck_bars(items: list[tuple[str, float, str]]) -> str:
    max_value = max([value for _, value, _ in items] + [1])
    return "".join(
        f"<div class='bar'><span>{esc(label)}</span><div class='track'><i class='fill' style='width:{value / max_value * 100:.1f}%'></i></div><b>{esc(display)}</b></div>"
        for label, value, display in items
    )


def deck_google_table() -> str:
    rows, classes = [], []
    main_names = {
        "Performance Max - Geral",
        "Preenchimento - Estetico",
        "Protese - Procedimento",
        "Preenchimento - Tecnica",
        "Marca",
        "Protese - Disfuncao Eretil",
    }
    for campaign in [item for item in GOOGLE_CAMPAIGNS if item[0] in main_names]:
        name, status, kind, _budget, spend, conv, _conv_rate, cpa, _imps, clicks, _ctr, _cpc, _share, rank_loss, budget_loss = campaign
        rows.append([
            f"<strong>{esc(name)}</strong><small>{esc(status)}</small>",
            esc(kind),
            money(spend),
            decimal(conv),
            money(cpa),
            integer(clicks) if clicks else "-",
            esc(rank_loss),
            esc(budget_loss),
        ])
        classes.append("good" if cpa and cpa <= 15 else ("bad" if spend > 90 and not conv else ""))
    return table(["Campanha", "Tipo", "Gasto", "Conv.", "CPA", "Cliques", "Perda ranking", "Perda orçamento"], rows, classes)


def deck_meta_table(rows: list[dict]) -> str:
    out, classes = [], []
    for row in rows:
        out.append([
            f"<strong>{esc(row['name'])}</strong><small>{esc(row['indicator'])}</small>",
            esc(row["status"]),
            money(row["spend"]),
            integer(row["results"]),
            money(row["cpr"]),
            integer(row["reach"]),
        ])
        classes.append("good" if row["cpr"] and row["cpr"] <= 8 else "")
    return table(["Campanha", "Status", "Gasto", "Leads", "CPL", "Alcance"], out, classes)


def render_index() -> str:
    meta_rows = read_meta_campaigns()
    meta = meta_summary(meta_rows)
    total_spend = GOOGLE_TOTAL["cost"] + meta["spend"]
    total_spend_with_tax = GOOGLE_TOTAL["cost"] + meta["spend_with_tax"]
    total_actions = GOOGLE_TOTAL["conversions"] + meta["results"]
    pmax_cost, pmax_conv, pmax_cpa = GOOGLE_SPLIT[0][1], GOOGLE_SPLIT[0][3], GOOGLE_SPLIT[0][5]
    search_cost, search_conv, search_cpa = GOOGLE_SPLIT[1][1], GOOGLE_SPLIT[1][3], GOOGLE_SPLIT[1][5]
    meta_top = meta_rows[0]
    timeline_rows = "".join(f"<div class='event'><div class='date'>{esc(day)}</div><p>{esc(note)}</p></div>" for day, note in CHANGE_LOG)

    return f"""<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dr. Guilherme Braga - Relatório 25/08/2026</title><style>{DECK_CSS}</style></head>
<body>
<main class="deck">
  <section class="slide">
    <div class="topline"><div class="eyebrow">LUMINUS REPORTS / GOOGLE + META</div><div class="eyebrow">01-25 AGO 2026</div></div>
    <div>
      <h1>Dr. Gui<br><span class="accent">trafego em leitura.</span></h1>
      <p>O relatório deixa de ser só uma lista de números: primeiro vem a narrativa do que está puxando volume, depois a prova operacional com campanhas, custos e ajustes.</p>
      <a class="pill" href="#visao">ver leitura →</a>
    </div>
    <div class="slide-label">slide 01 / cover</div>
  </section>

  <section class="slide dim" id="visao">
    <div><div class="eyebrow">EXECUTIVE SIGNAL</div><h2>Volume existe. A pergunta é qualidade.</h2></div>
    <div>
      <div class="kpi-grid">
        {kpi("Investimento lido", money(total_spend), f"com imposto Meta: {money(total_spend_with_tax)}")}
        {kpi("Ações rastreadas", decimal(total_actions), f"{decimal(GOOGLE_TOTAL['conversions'])} Google + {integer(meta['results'])} Meta")}
        {kpi("Google Ads", money(GOOGLE_TOTAL["cost"]), f"CPA {money(GOOGLE_TOTAL['cpa'])} | CPC {money(GOOGLE_TOTAL['cpc'])}")}
        {kpi("Meta Ads", money(meta["spend"]), f"CPL {money(meta['cpl'])} | com imposto {money(meta['cpl_with_tax'])}")}
      </div>
      <div class="proof">
        <div class="chrome"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="url">app.luminus.report/dr-gui/agosto</span></div>
        <div class="proof-body">
          <div class="panel"><h3>Distribuição de conversões</h3>{deck_bars([("Performance Max", pmax_conv, decimal(pmax_conv)), ("Pesquisa", search_conv, decimal(search_conv)), ("Meta Site", meta["results"], integer(meta["results"]))])}</div>
          <div class="panel"><h3>Leitura curta</h3><p>PMAX compra volume barato. Search compra intenção cara. Meta reforça formulário/site. A decisão não é só aumentar verba: é proteger o que gera volume e auditar qualidade do que chega no atendimento.</p></div>
        </div>
      </div>
      <div class="caption">the report demonstrating itself — fewer tables, more signal</div>
    </div>
    <div class="slide-label">slide 02 / proof</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">PRIMARY METRIC</div><div class="metric">2.171,99</div><div class="metric-line">conversões no Google em 25 dias, com CPA médio de {money(GOOGLE_TOTAL['cpa'])}.</div></div>
    <p>O número bruto é forte, mas ele precisa ser lido com cuidado: {pct(GOOGLE_SPLIT[0][4])} das conversões vêm da Performance Max, enquanto Pesquisa consome mais verba e gera menos volume.</p>
    <div class="slide-label">slide 03 / metric</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">CHANNEL ECONOMICS</div><h2>PMAX escala. Search filtra intenção.</h2></div>
    <div class="split">
      <div class="panel"><h3>Gasto por frente</h3>{deck_bars([("Pesquisa Google", search_cost, money(search_cost)), ("Performance Max", pmax_cost, money(pmax_cost)), ("Meta Site", meta["spend"], money(meta["spend"]))])}</div>
      <div class="panel"><h3>Custo por ação</h3>{deck_bars([("PMAX", pmax_cpa, money(pmax_cpa)), ("Meta Site", meta["cpl"], money(meta["cpl"])), ("Search", search_cpa, money(search_cpa))])}</div>
    </div>
    <div class="insight-grid">
      <div class="insight"><b>PMAX</b><h3>{money(pmax_cpa)} CPA</h3><p>Concentra volume e eficiência. Deve continuar como motor, mas com validação externa de qualidade no WhatsApp/agenda.</p></div>
      <div class="insight"><b>SEARCH</b><h3>{money(search_cpa)} CPA</h3><p>Mais caro porque disputa intenção explícita. Aqui a melhora vem de termos, ranking, página e anúncios mais específicos.</p></div>
      <div class="insight"><b>META</b><h3>{integer(meta['results'])} leads</h3><p>Campanhas site/form entregam volume separado do Google, com CPL de {money(meta['cpl'])} sem imposto.</p></div>
    </div>
    <div class="slide-label">slide 04 / economics</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">GOOGLE ADS DETAIL</div><h2>Só o que decide o mês.</h2><p>Campanhas antigas de Forms ficam fora do quadro principal. Aqui entram PMAX, as três frentes de Search ativas, Marca e Disfunção Erétil para leitura rápida.</p></div>
    {deck_google_table()}
    <div class="insight-grid">
      <div class="insight"><b>FORA DO QUADRO</b><h3>Forms 07/2026</h3><p>Estrutura antiga pausada, com CPA mais alto. Entra como histórico, não como prioridade da próxima rodada.</p></div>
      <div class="insight"><b>FOCO</b><h3>Intenção real</h3><p>Preenchimento, prótese, valor, procedimento, Urofill RJ e marca são os termos que sustentam a leitura de demanda.</p></div>
      <div class="insight"><b>RISCO</b><h3>Ranking e política</h3><p>Parte do encarecimento vem de qualidade, termos amplos e limitação por política. Não é só orçamento.</p></div>
    </div>
    <div class="slide-label">slide 05 / google detail</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">META ADS DETAIL</div><h2>{integer(meta['results'])} leads de site/form no Meta.</h2></div>
    <div class="split">
      <div class="panel"><h3>Leads por campanha</h3>{deck_bars([(row["name"], row["results"], integer(row["results"])) for row in meta_rows])}</div>
      <div class="panel"><h3>Maior volume</h3><p><strong>{esc(meta_top['name'])}</strong> entregou {integer(meta_top['results'])} leads com {money(meta_top['spend'])} investidos, CPL de {money(meta_top['cpr'])}, alcance de {integer(meta_top['reach'])} e {integer(meta_top['impressions'])} impressões.</p></div>
    </div>
    {deck_meta_table(meta_rows)}
    <div class="slide-label">slide 06 / meta detail</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">TIMELINE</div><h2>O mês mistura antes e depois dos ajustes.</h2><p>Essa é a explicação que faltava nos relatórios crus: o resultado de agosto não é um bloco único. Ele foi atravessado por mudança de janela, negativas, pausas e aumento de orçamento.</p></div>
    <div class="timeline">{timeline_rows}</div>
    <div class="slide-label">slide 07 / changes</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">NEXT MOVES</div><h2>Decisão operacional.</h2></div>
    <div class="insight-grid">
      <div class="insight"><b>DEFENDER</b><h3>PMAX Geral</h3><p>É o principal motor de volume e CPA baixo. A escala precisa vir com checagem de qualidade e rastreio de consulta real.</p></div>
      <div class="insight"><b>AJUSTAR</b><h3>Search</h3><p>Reduzir desperdício de termos amplos, melhorar ranking em Preenchimento Técnica e priorizar buscas de valor/procedimento/localidade.</p></div>
      <div class="insight"><b>VALIDAR</b><h3>CRM e agenda</h3><p>O próximo salto do relatório é cruzar mídia com consultas reais: lead, conversa, agendamento, presença e procedimento.</p></div>
    </div>
    <div class="slide-label">slide 08 / decision</div>
  </section>
</main>
<footer class="footer">Relatório interno gerado pela Luminus em 25/08/2026 · fonte Google Ads MD + Meta Ads campanhas XLSX · não publicado</footer>
</body></html>"""


def render_google_general_deck() -> str:
    total_cost = 14016.00
    search_cost = 9139.25
    pmax_cost = 4880.24
    total_conversions = 3067.00
    search_conversions = 181.00
    pmax_conversions = 2886.00
    total_clicks = 27771
    total_impressions = 334700
    whatsapp_clicks = 3058
    calls = 9
    monthly_rows = [
        ["Junho", money(512.32), integer(181), decimal(7), money(73.19), "abertura + medição"],
        ["Julho", money(3884.73), integer(6220), decimal(628.01), money(6.19), "estrutura ganhou volume"],
        ["Agosto", money(9618.95), integer(21370), decimal(2431.99), money(3.96), "escala com ajustes recentes"],
    ]
    active_campaigns = [
        ["Performance Max · Geral", "PMax", money(3748.77), decimal(2742.61), money(1.37), integer(21695), "motor de volume"],
        ["Preenchimento · Estético", "Search", money(2032.95), decimal(62), money(32.79), integer(795), "melhor Search"],
        ["Prótese · Procedimento", "Search", money(2425.86), decimal(36.67), money(66.16), integer(798), "intenção cara"],
        ["Preenchimento · Técnica", "Search", money(1577.60), decimal(30), money(52.59), integer(564), "precisa limpar termos"],
        ["Marca", "Search", money(704.66), decimal(21), money(33.56), integer(156), "proteção de demanda"],
        ["Prótese · Disfunção Erétil", "Search", money(648.10), decimal(7), money(92.59), integer(187), "manter controle"],
    ]
    paused_campaigns = [
        ["PMax Geral — Forms", money(1126.79), decimal(143.39), money(7.86), "pausada"],
        ["Search Forms 07/2026", money(1646.67), decimal(24.33), money(67.68), "pausadas"],
        ["Prótese DE — Forms", money(98.75), decimal(0), "-", "pausada"],
    ]
    test_rows = [
        ["Forms / landing", money(2873.46), decimal(167.72), money(17.13), "teste validado e tirado da prioridade"],
        ["Estrutura original", "-", "-", money(3.84), "base preservada como referência de eficiência"],
        ["Maximizar conversões", "-", "-", money(4.34), "estratégia vencedora para escala"],
        ["Maximizar cliques", "-", "-", money(92.59), "aprendizado usado para manter foco em conversão"],
        ["Display / parceiros", money(66.41), "78 cliques", "-", "inventário identificado e separado da Search"],
    ]
    account_adjustments = [
        ["Conversões", "Janela do Clique WhatsApp reduzida de 90 para 30 dias e ligações ajustadas para contagem única."],
        ["Negativas", "Lista NEXTBASE criada/aplicada e 43 negativas amplas usadas para limpar buscas fora de intenção."],
        ["Orçamento", "Verba realocada para PMAX Geral, Prótese Procedimento, Preenchimento Estético e Preenchimento Técnica."],
        ["Forms", "Cinco campanhas Forms 07/2026 pausadas para a leitura principal voltar para a estrutura com melhor eficiência."],
        ["Ativos", "Sitelinks antigos removidos, novos sitelinks/frases/snippets criados e recomendações revisadas."],
        ["Conta", "Identidade do anunciante, acessos administrativos, políticas e elegibilidade acompanhados durante o ciclo."],
    ]
    keyword_work = [
        ["Preenchimento peniano", "manter como eixo de demanda", "procedimento + estética + preço"],
        ["Prótese peniana", "separar intenção de compra", "valor, custo, tipos, cirurgia"],
        ["Urofill Rio de Janeiro", "reforçar intenção local", "termo com leitura comercial clara"],
        ["Marca / Dr. Guilherme", "proteger demanda direta", "baixo volume, alta intenção"],
        ["Potência / impotência genérica", "qualificar por negativas", "evita curiosidade sem agenda"],
        ["Display e parceiros", "separar da Search", "mantém a leitura de busca mais limpa"],
    ]
    crm_rows = [
        ["Ações digitais Google", decimal(total_conversions), "cliques no WhatsApp + ligações rastreadas"],
        ["Cliques no WhatsApp", integer(whatsapp_clicks), "principal ação registrada no Google"],
        ["Ligações", integer(calls), "ação complementar de contato"],
        ["Métrica comercial", "CRM", "conversa iniciada, consulta marcada, presença e procedimento"],
    ]
    detailed_timeline_a = [
        ["17/06", "Conta criada", "Estrutura zerada, sem campanhas."],
        ["18/06", "Recursos de conta criados", "Extensões e ativos compartilhados no nível da conta."],
        ["25/06", "Conversão Clique WhatsApp", "Evento de site criado como ação principal de otimização."],
        ["26/06", "5 campanhas de Pesquisa", "Marca, Preenchimento Estético, Preenchimento Técnica, Prótese Procedimento e Disfunção Erétil."],
        ["26/06", "Segmentação definida", "Niterói, Rio de Janeiro e Barra da Tijuca, português e exclusão de faixas jovens."],
        ["29/06", "Identidade do anunciante", "Verificação exigida pelo Google para o segmento de saúde."],
        ["01/07", "43 negativas amplas", "Primeira grande limpeza de tráfego irrelevante em 4 campanhas."],
        ["01/07", "Maximizar conversões", "Troca do CPC manual inicial para lance inteligente."],
        ["02/07", "Disfunção Erétil pausada", "Pausa por leitura de performance e realocação para Marca."],
        ["06-10/07", "Ajustes finos", "Orçamentos, configurações e primeira limpeza de canibalização entre termos."],
    ]
    detailed_timeline_b = [
        ["13/07", "PMax Geral criada", "Orçamento próprio de R$ 220/dia e grupo de ativos Geral."],
        ["13/07", "28 ativos carregados", "Imagens, títulos, descrições e logotipos do Dr. Guilherme Braga."],
        ["13/07", "Temas de pesquisa", "Andrologista RJ, cirurgia urológica RJ e prótese peniana RJ."],
        ["17/07", "Ampla aplicada 4x", "Abertura deliberada para alimentar aprendizado do lance inteligente."],
        ["25/07", "5 campanhas Forms", "Campanhas-espelho para testar formulário contra clique direto no WhatsApp."],
        ["25/07", "14 anúncios responsivos", "Novos RSAs e segundo grupo completo de ativos para a PMax de teste."],
        ["27/07", "Orçamento redistribuído", "Redução em 9 campanhas para financiar o teste sem elevar investimento total."],
        ["03/08", "DE reativada", "Original e variante Forms voltaram com nova redistribuição de verba."],
        ["10/08", "PMax reforçada", "Aumento de orçamento nas duas Performance Max."],
        ["21-24/08", "Consolidação", "Forms pausados, negativas NEXTBASE, medição recalibrada, recomendações e orçamento ampliado."],
    ]
    config_rows = [
        ["Performance Max · Geral", "PMax", "Limitada por política", "R$ 220,00", "Máx. conversões", "Várias redes", "13/07"],
        ["Performance Max · Geral — Forms 07/2026", "PMax", "Pausada", "R$ 92,00", "Máx. conversões", "Várias redes", "25/07"],
        ["Preenchimento · Estético", "Pesquisa", "Limitada por política", "R$ 150,00", "Máx. conversões", "Pesquisa + Parceiros", "26/06"],
        ["Prótese · Procedimento", "Pesquisa", "Limitada por política", "R$ 150,00", "Máx. conversões", "Pesquisa + Parceiros", "26/06"],
        ["Preenchimento · Técnica", "Pesquisa", "Limitada por política", "R$ 90,00", "Máx. conversões", "Pesquisa + Parceiros", "26/06"],
        ["Marca", "Pesquisa", "Qualificada", "R$ 50,00", "Máx. conversões", "Pesquisa + Parceiros", "26/06"],
        ["Prótese · Disfunção Erétil", "Pesquisa", "Limitada por política", "R$ 20,00", "Máx. cliques", "Pesquisa + Parceiros", "26/06"],
        ["Preenchimento · Técnica — Forms", "Pesquisa", "Pausada", "R$ 47,00", "Máx. conversões", "Pesquisa + Parceiros + Display", "25/07"],
        ["Prótese · Procedimento — Forms", "Pesquisa", "Pausada", "R$ 26,20", "Máx. conversões", "Pesquisa + Parceiros + Display", "25/07"],
        ["Preenchimento · Estético — Forms", "Pesquisa", "Pausada", "R$ 25,42", "Máx. conversões", "Pesquisa + Parceiros + Display", "25/07"],
        ["Prótese · DE — Forms", "Pesquisa", "Pausada", "R$ 20,00", "CPC manual", "Pesquisa + Parceiros", "25/07"],
    ]
    all_campaign_rows = [
        ["Performance Max · Geral", money(3748.77), integer(260513), integer(21695), "8,33%", money(0.17), decimal(2742.61), "11,75%", money(1.37)],
        ["Prótese · Procedimento", money(2425.86), integer(6173), integer(798), "12,93%", money(3.04), decimal(36.67), "4,59%", money(66.16)],
        ["Preenchimento · Estético", money(2032.95), integer(10082), integer(795), "7,89%", money(2.56), decimal(62), "7,80%", money(32.79)],
        ["Preenchimento · Técnica", money(1577.60), integer(8523), integer(564), "6,62%", money(2.80), decimal(30), "5,32%", money(52.59)],
        ["Performance Max · Geral — Forms", money(1126.79), integer(35144), integer(2897), "8,24%", money(0.39), decimal(143.39), "3,03%", money(7.86)],
        ["Marca", money(704.66), integer(2501), integer(156), "6,24%", money(4.52), decimal(21), "13,46%", money(33.56)],
        ["Prótese · Disfunção Erétil", money(648.10), integer(2308), integer(187), "8,10%", money(3.47), decimal(7), "3,74%", money(92.59)],
        ["Preench. · Estético — Forms", money(567.01), integer(3965), integer(248), "6,25%", money(2.29), decimal(6.5), "2,62%", money(87.23)],
        ["Prótese · Procedimento — Forms", money(564.25), integer(2115), integer(234), "11,06%", money(2.41), decimal(6.33), "2,71%", money(89.09)],
        ["Preench. · Técnica — Forms", money(516.66), integer(2469), integer(159), "6,44%", money(3.25), decimal(11.5), "7,23%", money(44.93)],
        ["Prótese · DE — Forms", money(98.75), integer(788), integer(30), "3,81%", money(3.29), decimal(0), "0,00%", "-"],
        ["Total da conta", money(total_cost), integer(total_impressions), integer(total_clicks), "8,30%", money(0.50), decimal(total_conversions), "9,81%", money(4.57)],
    ]
    conversion_rows = [
        ["Performance Max · Geral", "2.741,61", "1,00", "2.742,61"],
        ["Performance Max · Geral — Forms", "143,39", "-", "143,39"],
        ["Preenchimento · Estético", "61,00", "1,00", "62,00"],
        ["Prótese · Procedimento", "34,67", "2,00", "36,67"],
        ["Preenchimento · Técnica", "29,00", "1,00", "30,00"],
        ["Marca", "21,00", "-", "21,00"],
        ["Preenchimento · Técnica — Forms", "8,50", "3,00", "11,50"],
        ["Prótese · Disfunção Erétil", "7,00", "-", "7,00"],
        ["Preenchimento · Estético — Forms", "6,50", "-", "6,50"],
        ["Prótese · Procedimento — Forms", "5,33", "1,00", "6,33"],
        ["Prótese · DE — Forms", "-", "-", "0,00"],
        ["Total", "3.058,00", "9,00", "3.067,00"],
    ]
    search_terms = [
        ["dr guilherme braga urologista", "Marca", "24", "R$ 116,34", "4,00"],
        ["preenchimento peniano", "Preench. Estético", "22", "R$ 88,03", "3,00"],
        ["dr guilherme braga", "Marca", "16", "R$ 69,67", "2,00"],
        ["preenchimento peniano", "Preench. Técnica", "16", "R$ 69,15", "0,00"],
        ["prótese peniana", "Prótese Proced.", "15", "R$ 63,80", "1,00"],
        ["protese peniana tipos", "Prótese Proced.", "18", "R$ 56,04", "1,00"],
        ["aumento peniano", "Preench. Técnica", "19", "R$ 47,90", "1,00"],
        ["prótese peniana maleável valor", "Prótese Proced.", "14", "R$ 44,55", "0,00"],
        ["quanto custa uma prótese peniana", "Prótese Proced.", "20", "R$ 42,66", "1,67"],
        ["harmonização peniana", "Preench. Estético", "13", "R$ 42,21", "1,00"],
        ["doutor guilherme braga urologista", "Marca", "4", "R$ 31,04", "2,00"],
        ["tratamento para impotência sexual", "Prótese Proced.", "19", "R$ 26,26", "1,00"],
    ]
    control_rows = [
        ["Conversão principal", "3.058 cliques no WhatsApp", "Régua digital do Google separada da régua comercial do CRM."],
        ["Base de keywords", "6 termos ativos após limpezas", "Reposição orientada por intenção para manter cobertura nas campanhas de Pesquisa."],
        ["Pesquisa", "77,56% de perda por orçamento", "Com a base mais limpa, há leitura clara de onde ampliar presença."],
        ["Display/parceiros", "1.953 impressões e 78 cliques", "Inventário mapeado para separar busca de alta intenção de entrega periférica."],
        ["Política", "29 anúncios responsivos ativos", "Linguagem clínica sendo trabalhada para preservar elegibilidade e alcance."],
        ["PMax assets", "28 ativos no grupo principal", "Próxima camada é fortalecer variações, sinais e formatos criativos."],
        ["Marca", "82,37% de parcela de impressões", "Demanda direta protegida, com espaço para controle fino de orçamento."],
    ]
    timeline = [
        ("17-25 jun", "Abertura da conta, criação de assets, medição e conversão de Clique WhatsApp criada em 25/06."),
        ("26 jun-12 jul", "Search estruturado com campanhas de Prótese, Preenchimento, Marca e Disfunção; negativas e identidade do anunciante."),
        ("13 jul", "Entrada da Performance Max Geral com orçamento alto e foco em volume de WhatsApp."),
        ("25 jul", "Teste Forms 07/2026 criado para comparar destino/formulário contra a estrutura original."),
        ("21-24 ago", "Janela do WhatsApp reduzida, chamadas ajustadas para contagem única, Forms pausados, negativas NEXTBASE e orçamento realocado."),
    ]
    top_terms = [
        ["dr guilherme braga urologista", "marca", "demanda direta"],
        ["preenchimento peniano", "procedimento", "alta intenção"],
        ["protese peniana", "procedimento", "fundo de funil"],
        ["urofill rio de janeiro", "local", "intenção local"],
        ["quanto custa uma prótese peniana", "preço", "forte intenção"],
        ["harmonização peniana", "procedimento", "comparação/oferta"],
    ]

    return f"""<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dr. Guilherme Braga - Google Ads Geral</title><style>{DECK_CSS}</style></head>
<body>
<main class="deck">
  <section class="slide">
    <div class="topline"><div class="eyebrow">GOOGLE ADS GERAL / NEXTBASE</div><div class="eyebrow">17 JUN - 27 AGO 2026</div></div>
    <div>
      <h1>72 dias<br><span class="accent">de tráfego.</span></h1>
      <p>Uma leitura da operação completa do Google Ads: dinheiro investido, volume gerado, diferença entre PMAX e Search, testes que já foram descartados e o que precisa guiar o próximo ciclo.</p>
      <a class="pill" href="#numeros">ver números →</a>
    </div>
    <div class="slide-label">slide 01 / abertura</div>
  </section>

  <section class="slide dim" id="numeros">
    <div><div class="eyebrow">OVERVIEW</div><h2>O Google gerou volume. Agora a leitura é qualidade.</h2></div>
    <div>
      <div class="kpi-grid">
        {kpi("Investimento total", money(total_cost), "média de R$ 195/dia")}
        {kpi("Cliques", integer(total_clicks), f"{integer(total_impressions)} impressões")}
        {kpi("Conversões", decimal(total_conversions), f"{integer(whatsapp_clicks)} WhatsApp + {calls} ligações")}
        {kpi("CPA médio", money(4.57), "média geral da conta")}
      </div>
      <div class="proof">
        <div class="chrome"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="url">google.ads/operação-geral</span></div>
        <div class="proof-body">
          <div class="panel"><h3>Evolução por mês</h3>{deck_bars([("Junho", 512.32, money(512.32)), ("Julho", 3884.73, money(3884.73)), ("Agosto", 9618.95, money(9618.95))])}</div>
          <div class="panel"><h3>CPA caiu com escala</h3>{deck_bars([("Junho", 73.19, money(73.19)), ("Julho", 6.19, money(6.19)), ("Agosto", 3.96, money(3.96))])}</div>
        </div>
      </div>
    </div>
    <div class="slide-label">slide 02 / overview</div>
  </section>

  <section class="slide dim">
    <div><div class="eyebrow">MAIN READ</div><div class="metric">R$ 4,57</div><div class="metric-line">é o CPA médio consolidado, mas esse número mistura duas realidades diferentes.</div></div>
    <p>PMAX entrega volume barato e amplo. Search entrega intenção explícita, porém mais cara. A conta parece muito eficiente no consolidado porque a PMAX puxa quase todo o volume.</p>
    <div class="slide-label">slide 03 / leitura principal</div>
  </section>

  <section class="slide dim">
    <div><div class="eyebrow">PMAX VS SEARCH</div><h2>A diferença de custo é o ponto central.</h2></div>
    <div class="split">
      <div class="panel"><h3>Investimento</h3>{deck_bars([("Pesquisa", search_cost, money(search_cost)), ("Performance Max", pmax_cost, money(pmax_cost))])}</div>
      <div class="panel"><h3>Conversões</h3>{deck_bars([("Performance Max", pmax_conversions, decimal(pmax_conversions)), ("Pesquisa", search_conversions, decimal(search_conversions))])}</div>
    </div>
    <div class="insight-grid">
      <div class="insight"><b>SEARCH</b><h3>{money(50.49)} CPA</h3><p>Consome {money(search_cost)} e compra demanda consciente. O papel dela é capturar quem já pesquisa procedimento, preço, localização e especialista.</p></div>
      <div class="insight"><b>PMAX</b><h3>{money(1.69)} CPA</h3><p>Consome {money(pmax_cost)} e gera escala. O papel dela é ampliar volume e alimentar o WhatsApp com custo baixo.</p></div>
      <div class="insight"><b>LEITURA</b><h3>dois motores</h3><p>PMAX acelera entrada. Search qualifica intenção. A conta ganha quando os dois trabalham com rastreio e CRM na mesma régua.</p></div>
    </div>
    <div class="slide-label">slide 04 / canais</div>
  </section>

  <section class="slide dim">
    <div><div class="eyebrow">MONTHLY CURVE</div><h2>A operação ganhou maturidade mês a mês.</h2><p>O salto não veio de um único ajuste. Veio da combinação de medição, estrutura de Search, entrada da PMAX, testes de Forms e limpeza feita em agosto.</p></div>
    {table(["Mês", "Gasto", "Cliques", "Conv.", "CPA", "Leitura"], monthly_rows)}
    <div class="slide-label">slide 05 / evolução</div>
  </section>

  <section class="slide dim">
    <div><div class="eyebrow">TIMELINE</div><h2>O que mudou na conta.</h2><p>A leitura do resultado precisa considerar que a conta passou por fases: abertura, Search, PMAX, teste de Forms e correções finais.</p></div>
    <div class="timeline">{"".join(f"<div class='event'><div class='date'>{esc(day)}</div><p>{esc(text)}</p></div>" for day, text in timeline)}</div>
    <div class="slide-label">slide 06 / timeline</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">TIMELINE DETAIL</div><h2>Primeira metade: medição, Search e limpeza inicial.</h2><p>O histórico original fala em 262 registros de alteração, em 73 tipos de mudança, concentrados em 24 dias de trabalho. Aqui está o bloco estruturante.</p></div>
    {table(["Data", "Movimento", "Leitura"], detailed_timeline_a, ["good", "good", "good", "good", "good", "good", "", "", "", ""])}
    <div class="slide-label">slide 07 / timeline detail</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">TIMELINE DETAIL</div><h2>Segunda metade: PMAX, Forms e consolidação.</h2><p>O período final mostra a conta saindo de teste para operação mais limpa: Forms documentado, negativas aplicadas, conversões recalibradas e orçamento realocado.</p></div>
    {table(["Data", "Movimento", "Leitura"], detailed_timeline_b, ["good", "good", "good", "good", "", "", "", "", "good", "good"])}
    <div class="slide-label">slide 08 / timeline detail</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">CONFIGURAÇÃO</div><h2>Como a conta está montada hoje.</h2><p>Estado das 11 campanhas ao fechar o período: mesmas regiões, português, redes por campanha, lances e orçamento diário.</p></div>
    {table(["Campanha", "Tipo", "Status", "Orç./dia", "Lances", "Redes", "Início"], config_rows, ["good", "", "good", "good", "good", "good", "", "", "", "", ""])}
    <div class="slide-label">slide 09 / configuração</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">CURRENT WINNERS</div><h2>Campanhas que importam agora.</h2><p>Abaixo ficam apenas as frentes que ajudam a decidir a próxima rodada. As campanhas Forms antigas aparecem separadas como histórico de teste.</p></div>
    {table(["Campanha", "Tipo", "Gasto", "Conv.", "CPA", "Cliques", "Leitura"], active_campaigns, ["good", "good", "", "", "", "bad"])}
    <div class="slide-label">slide 10 / campanhas ativas</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">CAMPANHAS</div><h2>Investimento por campanha.</h2><p>O gráfico preserva a leitura do HTML original: participação no total de R$ 14.016 do período, separando motor de escala, Search e campanhas Forms de teste.</p></div>
    {deck_bars([("PMax Geral", 3748.77, money(3748.77)), ("Prótese Proc.", 2425.86, money(2425.86)), ("Preench. Estético", 2032.95, money(2032.95)), ("Preench. Técnica", 1577.60, money(1577.60)), ("PMax Forms", 1126.79, money(1126.79)), ("Marca", 704.66, money(704.66))])}
    <div class="insight-grid">
      <div class="insight"><b>VOLUME</b><h3>PMax Geral</h3><p>Maior investimento, maior entrega e principal fonte de conversões digitais.</p></div>
      <div class="insight"><b>SEARCH</b><h3>3 campanhas fortes</h3><p>Prótese, Preenchimento Estético e Preenchimento Técnica concentram a compra de intenção.</p></div>
      <div class="insight"><b>HISTÓRICO</b><h3>Forms separado</h3><p>As linhas Forms seguem no relatório para documentar o teste, mas fora da prioridade atual.</p></div>
    </div>
    <div class="slide-label">slide 11 / gráfico campanhas</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">CAMPANHAS</div><h2>Tabela completa.</h2><p>Todo o período, campanha por campanha, incluindo impressões, cliques, CTR, CPC, conversões, taxa de conversão e CPA.</p></div>
    {table(["Campanha", "Custo", "Impr.", "Cliques", "CTR", "CPC", "Conv.", "Tx. conv.", "CPA"], all_campaign_rows)}
    <div class="slide-label">slide 12 / campanha a campanha</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">TESTS</div><h2>Testes que já deram resposta.</h2></div>
    <div class="insight-grid">
      <div class="insight"><b>FORMS</b><h3>{money(17.13)} CPA</h3><p>O teste de Forms investiu R$ 2.873,46 e gerou 167,72 conversões. Ele cumpriu o papel de comparação e mostrou que a base original deveria seguir como centro da operação.</p></div>
      <div class="insight"><b>LANCE</b><h3>Max conversões venceu</h3><p>Estratégia de maximizar conversões ficou em {money(4.34)} de CPA, virando a referência de compra para escala e deixando claro onde a conta responde melhor.</p></div>
      <div class="insight"><b>INVENTÁRIO</b><h3>Search mais limpa</h3><p>Display/parceiros foi identificado, medido e separado da leitura principal. Isso protege a análise de busca e deixa a conta mais controlada.</p></div>
    </div>
    {table(["Teste", "Gasto", "Resultado", "CPA", "Decisão"], test_rows, ["", "good", "good", "", ""])}
    <div class="slide-label">slide 13 / testes</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">ACCOUNT WORK</div><h2>Ajustes feitos na operação.</h2><p>Essa parte mostra o trabalho de gestão que não aparece quando o relatório vira só tabela: conversão, orçamento, negativas, estrutura, anúncios e conta.</p></div>
    {table(["Frente", "Ajuste aplicado"], account_adjustments, ["good", "good", "good", "good", "good", "good"])}
    <div class="insight-grid">
      <div class="insight"><b>CONTROLE</b><h3>janela menor</h3><p>A redução da janela do WhatsApp deixa a leitura mais próxima do momento real da campanha.</p></div>
      <div class="insight"><b>FOCO</b><h3>verba realocada</h3><p>O orçamento foi puxado para PMAX Geral e campanhas principais de procedimento, tirando peso do que virou histórico.</p></div>
      <div class="insight"><b>ESTRUTURA</b><h3>menos ruído</h3><p>Pausas e negativas deixam o próximo ciclo mais limpo para entender custo, volume e qualidade.</p></div>
    </div>
    <div class="slide-label">slide 14 / ajustes</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">KEYWORD WORK</div><h2>Palavras-chave organizadas por intenção.</h2><p>O trabalho não foi só subir campanha. A conta foi lapidada para separar procedimento, preço, marca, localidade e buscas genéricas.</p></div>
    {table(["Bloco", "Ação", "Exemplos"], keyword_work, ["good", "good", "good", "good", "", ""])}
    <div class="slide-label">slide 15 / palavras-chave</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">CRM CONNECTION</div><h2>Do clique ao atendimento.</h2></div>
    <div class="split">
      <div class="panel"><h3>Ações rastreadas</h3>{deck_bars([("Clique no WhatsApp", whatsapp_clicks, integer(whatsapp_clicks)), ("Ligações", calls, integer(calls))])}</div>
      <div class="panel"><h3>Leitura comercial</h3><p>O Google mostra a entrada digital: clique, ligação e intenção. A camada de CRM mostra o que virou conversa, consulta marcada, comparecimento e procedimento. A apresentação deixa as duas leituras separadas para não confundir volume de mídia com resultado comercial final.</p></div>
    </div>
    {table(["Camada", "Volume", "O que significa"], crm_rows, ["good", "good", "", ""])}
    <div class="slide-label">slide 16 / crm</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">CONVERSÕES</div><h2>O que a conta está contando.</h2><p>Duas ações principais entram nas metas: Clique WhatsApp e Calls from ads. A tabela preserva a distribuição original por campanha.</p></div>
    <div class="insight-grid">
      <div class="insight"><b>WHATSAPP</b><h3>3.058</h3><p>99,7% das conversões registradas no Google vêm do clique no WhatsApp.</p></div>
      <div class="insight"><b>LIGAÇÕES</b><h3>9</h3><p>Sinal complementar vindo majoritariamente das campanhas de Pesquisa.</p></div>
      <div class="insight"><b>PMAX</b><h3>94,3%</h3><p>Concentração do volume digital, principalmente na Performance Max Geral.</p></div>
    </div>
    {table(["Campanha", "Clique WhatsApp", "Calls from ads", "Total"], conversion_rows)}
    <div class="slide-label">slide 17 / conversões</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">DEMAND</div><h2>Termos que puxaram demanda.</h2><p>Foram 5.694 termos de pesquisa identificados. A tabela mantém os principais termos do HTML original, com clique, custo e conversões.</p></div>
    {table(["Termo de pesquisa", "Campanha", "Cliques", "Custo", "Conv."], search_terms)}
    <div class="slide-label">slide 18 / termos de pesquisa</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">DEMAND</div><h2>Dispositivos, presença e posicionamentos.</h2><p>A entrega ficou praticamente mobile, a Pesquisa ainda tem espaço de presença e os posicionamentos fora de busca foram mapeados separadamente.</p></div>
    <div class="insight-grid">
      <div class="insight"><b>MOBILE</b><h3>95,8%</h3><p>Quase todo gasto veio de smartphones. Página, WhatsApp e velocidade mobile precisam ser tratados como parte da mídia.</p></div>
      <div class="insight"><b>SEARCH</b><h3>77,56%</h3><p>Perda por orçamento em pesquisa. Com a base mais limpa, essa leitura ajuda a decidir onde crescer presença.</p></div>
      <div class="insight"><b>MARCA</b><h3>82,37%</h3><p>A campanha de marca protege demanda direta, mas pode ser controlada para não disputar verba demais com aquisição.</p></div>
      <div class="insight"><b>COMPUTADOR</b><h3>3,7%</h3><p>Baixa participação no gasto: R$ 521 no período.</p></div>
      <div class="insight"><b>TABLET</b><h3>0,3%</h3><p>Entrega residual: R$ 36 no período.</p></div>
      <div class="insight"><b>FORA DA BUSCA</b><h3>R$ 66,41</h3><p>1.953 impressões e 78 cliques em Display/parceiros, já separados da leitura de Search.</p></div>
    </div>
    <div class="slide-label">slide 19 / demanda</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">OPERATION MAP</div><h2>O que seguimos monitorando.</h2></div>
    {table(["Frente", "Dado original", "Leitura estruturada"], control_rows, ["good", "good", "good", "", "good", "good", "good"])}
    <div class="insight-grid">
      <div class="insight"><b>01</b><h3>Search de alto valor</h3><p>Prótese e preenchimento seguem como blocos de intenção forte. O custo é maior porque o clique está mais perto da decisão.</p></div>
      <div class="insight"><b>02</b><h3>Termos lapidados</h3><p>Negativas e agrupamento por intenção reduzem busca genérica e deixam a verba mais próxima de procedimento, preço e localidade.</p></div>
      <div class="insight"><b>03</b><h3>Política acompanhada</h3><p>Os anúncios seguem sendo ajustados para manter elegibilidade sem perder clareza comercial.</p></div>
      <div class="insight"><b>04</b><h3>PMAX em escala</h3><p>O grupo principal sustenta volume. A evolução natural é fortalecer assets, sinais e leitura por CRM.</p></div>
      <div class="insight"><b>05</b><h3>Forms documentado</h3><p>O teste ficou registrado, cumpriu papel comparativo e foi retirado do centro da operação.</p></div>
      <div class="insight"><b>06</b><h3>CRM como régua</h3><p>A mídia mostra entrada. O CRM completa a leitura mostrando quais entradas viram atendimento e consulta.</p></div>
    </div>
    <div class="slide-label">slide 20 / operação</div>
  </section>
</main>
<footer class="footer">Relatório Google Ads Geral · Dr. Guilherme Braga · 17/06/2026 a 27/08/2026 · versão interna em formato slide</footer>
</body></html>"""


def render_google_august_deck() -> str:
    campaign_rows = [
        ["Performance Max · Geral", "Ativa", "R$ 2.965,49", "205.984", "17.195", "8,35%", "R$ 0,17", "2.246,27", "R$ 1,32"],
        ["Prótese · Procedimento", "Ativa", "R$ 1.181,76", "3.218", "400", "12,43%", "R$ 2,95", "17,67", "R$ 66,89"],
        ["Preenchimento · Estético", "Ativa", "R$ 1.122,41", "5.680", "442", "7,78%", "R$ 2,54", "42,00", "R$ 26,72"],
        ["Performance Max · Geral — Forms", "Pausada 21/08", "R$ 950,49", "27.915", "2.236", "8,01%", "R$ 0,43", "66,72", "R$ 14,25"],
        ["Preenchimento · Técnica", "Ativa", "R$ 897,23", "4.628", "291", "6,29%", "R$ 3,08", "15,00", "R$ 59,82"],
        ["Prótese · Procedimento — Forms", "Pausada 21/08", "R$ 547,63", "2.030", "223", "10,99%", "R$ 2,46", "6,33", "R$ 86,47"],
        ["Preench. · Estético — Forms", "Pausada 21/08", "R$ 497,65", "3.717", "222", "5,97%", "R$ 2,24", "6,50", "R$ 76,56"],
        ["Prótese · Disfunção Erétil", "Ativa", "R$ 461,95", "1.420", "130", "9,15%", "R$ 3,55", "7,00", "R$ 65,99"],
        ["Preench. · Técnica — Forms", "Pausada 21/08", "R$ 459,03", "2.073", "130", "6,27%", "R$ 3,53", "11,50", "R$ 39,92"],
        ["Marca", "Ativa", "R$ 440,71", "1.604", "89", "5,55%", "R$ 4,95", "13,00", "R$ 33,90"],
        ["Prótese · DE — Forms", "Pausada 21/08", "R$ 98,75", "788", "30", "3,81%", "R$ 3,29", "0,00", "-"],
        ["Total do mês", "", "R$ 9.623,10", "259.057", "21.388", "8,26%", "R$ 0,45", "2.431,99", "R$ 3,96"],
    ]
    conversion_rows = [
        ["Performance Max · Geral", "2.246,27", "R$ 2.965,49", "R$ 1,32", "92,4%"],
        ["Performance Max · Geral — Forms", "66,72", "R$ 950,49", "R$ 14,25", "2,7%"],
        ["Preenchimento · Estético", "42,00", "R$ 1.122,41", "R$ 26,72", "1,7%"],
        ["Prótese · Procedimento", "17,67", "R$ 1.181,76", "R$ 66,89", "0,7%"],
        ["Preenchimento · Técnica", "15,00", "R$ 897,23", "R$ 59,82", "0,6%"],
        ["Marca", "13,00", "R$ 440,71", "R$ 33,90", "0,5%"],
        ["Preench. · Técnica — Forms", "11,50", "R$ 459,03", "R$ 39,92", "0,5%"],
        ["Prótese · Disfunção Erétil", "7,00", "R$ 461,95", "R$ 65,99", "0,3%"],
        ["Preench. · Estético — Forms", "6,50", "R$ 497,65", "R$ 76,56", "0,3%"],
        ["Prótese · Procedimento — Forms", "6,33", "R$ 547,63", "R$ 86,47", "0,3%"],
        ["Prótese · DE — Forms", "0,00", "R$ 98,75", "-", "0,0%"],
        ["Total do mês", "2.431,99", "R$ 9.623,10", "R$ 3,96", "100%"],
    ]
    search_terms = [
        ["dr guilherme braga urologista", "Marca", "14", "R$ 85,62", "3,00"],
        ["preenchimento peniano", "Preench. Estético", "10", "R$ 47,27", "3,00"],
        ["aumento peniano", "Preench. Técnica", "12", "R$ 40,20", "1,00"],
        ["prótese peniana", "Prótese DE", "7", "R$ 27,95", "1,00"],
        ["penis ardendo oq pode ser", "Marca", "1", "R$ 26,40", "1,00"],
        ["prótese peniana maleável valor", "Prótese Proced.", "8", "R$ 26,25", "0,00"],
        ["prótese peniana antes e depois", "Prótese DE", "7", "R$ 24,67", "0,00"],
        ["harmonização peniana", "Preench. Estético", "7", "R$ 22,40", "1,00"],
        ["aumentar a potência sexual", "Preench. Técnica", "27", "R$ 22,29", "1,00"],
        ["aumentar a potência sexual", "Prótese Proced.", "26", "R$ 22,29", "0,00"],
        ["ereção", "Prótese Proced.", "1", "R$ 21,90", "0,00"],
        ["urologista campo grande rj", "Preench. Técnica — Forms", "5", "R$ 21,71", "0,00"],
        ["médico de pênis", "Prótese Proced.", "2", "R$ 21,28", "0,00"],
        ["tratamento para impotência sexual", "Prótese Proced.", "14", "R$ 20,51", "1,00"],
        ["andrologista rio de janeiro", "Prótese DE", "5", "R$ 18,69", "1,00"],
    ]
    competitors = [
        ["Você — Dr. Guilherme Braga", "36,43%", "-", "-", "79,36%", "32,58%"],
        ["doctoralia.com.br", "18,01%", "21,62%", "30,98%", "81,24%", "15,60%"],
        ["drrafaelsiqueira.com.br", "17,35%", "31,54%", "60,00%", "82,47%", "34,90%"],
        ["alfamedicalcenter.com.br", "12,49%", "13,59%", "62,84%", "87,32%", "46,97%"],
        ["centromedicopastore.com.br", "10,01%", "6,03%", "41,09%", "70,29%", "16,88%"],
        ["centromasculin.com.br", "&lt; 10%", "9,35%", "72,52%", "88,05%", "45,97%"],
        ["drhenriquefernandes.com.br", "&lt; 10%", "8,64%", "50,93%", "85,25%", "29,20%"],
        ["drpaulo.com.br", "&lt; 10%", "11,96%", "33,44%", "85,20%", "22,47%"],
        ["drformen.med.br", "&lt; 10%", "7,61%", "47,84%", "80,78%", "30,15%"],
        ["dremanuelurologia.com", "&lt; 10%", "10,14%", "24,95%", "72,28%", "8,24%"],
    ]
    actions = [
        ["01/08", "Identidade do anunciante", "Verificação exigida pelo Google no segmento de saúde."],
        ["02/08", "Ajuste fino de orçamento", "Mais verba para Preenchimento Técnica Forms, menos para Prótese Procedimento Forms."],
        ["03/08", "Acessos + DE reativada", "Dois acessos administrativos, reativação de Disfunção Erétil e redistribuição em 9 campanhas."],
        ["10/08", "Performance Max reforçada", "Aumento de orçamento nas duas PMax, canal que já era o motor de volume."],
        ["21/08", "Grande limpeza", "5 Forms pausadas, lista NEXTBASE com 44 negativas, janela do WhatsApp 90→30 dias, Calls ajustadas e 29 keywords removidas."],
        ["22/08", "26 alterações em um dia", "3 negativas de frase dentro da PMax, ajustes em 6 campanhas e redistribuição de orçamento."],
        ["24/08", "Nova rodada de orçamento", "PMax, Preenchimento Estético/Técnica e Prótese Procedimento reforçadas. Conta fecha com R$ 680/dia habilitados."],
    ]
    weekly = [
        ("21/08 sex", 1669, "1.669"),
        ("22/08 sáb", 284, "284"),
        ("23/08 dom", 0, "0"),
        ("24/08 seg", 1398, "1.398"),
        ("25/08 ter", 1374, "1.374"),
        ("26/08 qua", 1247, "1.247"),
    ]
    test_timeline_base = [
        ["01-03/08", "Base e acessos", "Identidade do anunciante criada, acessos administrativos liberados e Disfunção Erétil reativada para leitura de demanda."],
        ["10/08", "Teste de escala PMAX", "Aumento de orçamento nas duas Performance Max para medir absorção de verba mantendo CPA estável."],
        ["01-20/08", "Forms em paralelo", "Campanhas Forms seguiram rodando como teste estrutural contra a captação direta via WhatsApp."],
    ]
    test_timeline_turn = [
        ["21/08", "Encerramento Forms", "Cinco campanhas Forms pausadas após comparação de CPA, preservando a estrutura original como eixo principal."],
        ["21/08", "Negativas e limpeza", "Lista NEXTBASE com 44 negativas aplicada, 29 palavras-chave removidas e recomendações do Google aceitas."],
        ["21/08", "Medição recalibrada", "Clique WhatsApp passou de janela de 90 para 30 dias; Calls from ads ajustada para uma por interação."],
        ["22/08", "Controle dentro da PMAX", "Três negativas de frase aplicadas dentro da Performance Max e ajustes de configuração em 6 campanhas."],
        ["24/08", "Retomada de orçamento", "Nova rodada de aumento em PMAX, Preenchimento Estético/Técnica e Prótese Procedimento, fechando R$ 680/dia habilitados."],
        ["24-27/08", "Leitura pós-ajuste", "Entrega voltou com 1.398, 1.374 e 1.247 cliques nos dias seguintes e pico de conversões em 26/08."],
    ]

    return f"""<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dr. Guilherme Braga - Google Ads Agosto</title><style>{DECK_CSS}.august-deck .proof{{margin-top:24px}}.august-deck .kpi-grid{{margin-top:20px}}.august-deck .slide.dense{{gap:16px}}.august-deck .slide.dense .table-wrap{{margin-top:10px}}.august-deck .slide.dense .insight-grid{{margin-top:14px}}.august-deck .slide.dense p{{font-size:18px}}</style></head>
<body>
<main class="deck august-deck">
  <section class="slide">
    <div class="topline"><div class="eyebrow">GOOGLE ADS / AGOSTO 2026</div><div class="eyebrow">01 - 27 AGO</div></div>
    <div>
      <h1>Agosto<br><span class="accent">em escala.</span></h1>
      <p>O mês em que a conta triplicou de tamanho: investimento maior, conversões em alta, CPA menor e uma semana de ajustes estruturais que explica a oscilação final.</p>
      <a class="pill" href="#mes-agosto">ver apresentação →</a>
    </div>
    <div class="slide-label">slide 01 / abertura</div>
  </section>

  <section class="slide dim" id="mes-agosto">
    <div><div class="eyebrow">RESUMO DO MÊS</div><h2>Volume subiu. Eficiência também.</h2></div>
    <div>
      <div class="kpi-grid">
        {kpi("Investimento", "R$ 9.623", "+147,7% vs julho")}
        {kpi("Conversões", "2.432", "+287,3% vs julho")}
        {kpi("CPA", "R$ 3,96", "-36,0% vs julho")}
        {kpi("Cliques", "21.388", "259.057 impressões | CTR 8,26%")}
      </div>
      <div class="proof">
        <div class="chrome"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="url">agosto.google.ads/dr-guilherme</span></div>
        <div class="proof-body">
          <div class="panel"><h3>Agosto contra julho</h3>{deck_bars([("Investimento julho", 3884.73, "R$ 3.885"), ("Investimento agosto", 9623.10, "R$ 9.623"), ("Conversões julho", 628.01, "628"), ("Conversões agosto", 2431.99, "2.432")])}</div>
          <div class="panel"><h3>Leitura</h3><p>Todos os indicadores de volume mais que dobraram. O CPC médio caiu 27,4% e a taxa de conversão subiu de 8,17% para 10,39%.</p></div>
        </div>
      </div>
    </div>
    <div class="slide-label">slide 02 / resumo</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">JULHO VS AGOSTO</div><h2>A comparação completa.</h2><p>Agosto cobre 27 dias; julho é mês fechado. Mesmo parcial, agosto superou julho em volume e eficiência.</p></div>
    {table(["Métrica", "Julho", "Agosto 1-27", "Variação"], [
        ["Investimento", "R$ 3.884,73", "R$ 9.623,10", "+147,7%"],
        ["Impressões", "73.540", "259.057", "+252,3%"],
        ["Cliques", "6.220", "21.388", "+243,9%"],
        ["CTR", "8,46%", "8,26%", "-0,2 p.p."],
        ["CPC médio", "R$ 0,62", "R$ 0,45", "-27,4%"],
        ["Conversões", "628,01", "2.431,99", "+287,3%"],
        ["Taxa de conversão", "8,17%", "10,39%", "+2,2 p.p."],
        ["Custo por conversão", "R$ 6,19", "R$ 3,96", "-36,0%"],
    ], ["good", "good", "good", "", "good", "good", "good", "good"])}
    <div class="insight-grid">
      <div class="insight"><b>DIÁRIO</b><h3>+184%</h3><p>Investimento diário saiu de R$ 125 para R$ 356.</p></div>
      <div class="insight"><b>EFICIÊNCIA</b><h3>CPA menor</h3><p>Escala veio com custo por conversão menor, não com leilão mais caro.</p></div>
      <div class="insight"><b>TRÁFEGO</b><h3>CPC caiu</h3><p>Mais cliques com custo médio menor: R$ 0,45 em agosto.</p></div>
    </div>
    <div class="slide-label">slide 03 / comparação</div>
  </section>

  <section class="slide dim">
    <div><div class="eyebrow">CANAIS</div><h2>Pesquisa e PMAX cumprem papéis diferentes.</h2></div>
    <div class="split">
      <div class="panel"><h3>Investimento por canal</h3>{deck_bars([("Pesquisa", 5707.12, "R$ 5.707 | 59,3%"), ("Performance Max", 3915.98, "R$ 3.916 | 40,7%")])}</div>
      <div class="panel"><h3>Conversões por canal</h3>{deck_bars([("Performance Max", 2312.99, "2.313 | CPA R$ 1,69"), ("Pesquisa", 119, "119 | CPA R$ 47,96")])}</div>
    </div>
    <div class="insight-grid">
      <div class="insight"><b>PESQUISA</b><h3>119 conv.</h3><p>Dobrou conversões versus julho, com CPA caindo de R$ 53,09 para R$ 47,96.</p></div>
      <div class="insight"><b>PMAX</b><h3>2.313 conv.</h3><p>Absorveu quase R$ 3 mil a mais mantendo CPA estável em torno de R$ 1,69.</p></div>
      <div class="insight"><b>CRM</b><h3>régua final</h3><p>O Google mede ação digital; o CRM confirma conversa, consulta e atendimento real.</p></div>
    </div>
    <div class="slide-label">slide 04 / canais</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">CAMPANHAS</div><h2>Onde o dinheiro foi parar.</h2><p>As campanhas Forms ainda consumiram R$ 2.553 antes de serem pausadas em 21/08, 27% do investimento do mês.</p></div>
    {deck_bars([("PMax Geral", 2965.49, "R$ 2.965"), ("Prótese Proced.", 1181.76, "R$ 1.182"), ("Preench. Estético", 1122.41, "R$ 1.122"), ("PMax Forms", 950.49, "R$ 950"), ("Preench. Técnica", 897.23, "R$ 897"), ("Marca", 440.71, "R$ 441")])}
    <div class="slide-label">slide 05 / gráfico campanhas</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">CAMPANHAS</div><h2>Tabela completa de agosto.</h2></div>
    {table(["Campanha", "Status", "Custo", "Impr.", "Cliques", "CTR", "CPC", "Conv.", "CPA"], campaign_rows)}
    <div class="slide-label">slide 06 / campanhas</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">SEMANA PASSADA</div><h2>21 a 27/08 explicou a oscilação do mês.</h2><p>O arquivo original destaca a semana dos maiores ajustes: 29 palavras-chave removidas, negativas aplicadas, cinco Forms pausadas e cinco recomendações aceitas.</p></div>
    {deck_bars(weekly)}
    <div class="insight-grid">
      <div class="insight"><b>21/08</b><h3>pico</h3><p>1.669 cliques e 174,5 conversões antes do impacto da limpeza.</p></div>
      <div class="insight"><b>22-23/08</b><h3>queda</h3><p>Entrega caiu 83% no sábado e zerou no domingo, logo após os ajustes concentrados.</p></div>
      <div class="insight"><b>24-26/08</b><h3>retomada</h3><p>1.398, 1.374 e 1.247 cliques, com pico de 178,73 conversões em 26/08.</p></div>
    </div>
    <div class="slide-label">slide 07 / semana</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">COMPARAÇÃO SEMANAL</div><h2>Semana de ajuste vs ritmo esperado.</h2><p>O HTML original estima que 22 e 23/08 deveriam ter gerado cerca de 2.600 cliques e 330 conversões nos padrões dos dias vizinhos.</p></div>
    <div class="split">
      <div class="panel"><h3>Cliques</h3>{deck_bars([("Esperado 22-23/08", 2600, "2.600"), ("Real 22-23/08", 284, "284"), ("Diferença estimada", 2300, "2.300")])}</div>
      <div class="panel"><h3>Conversões</h3>{deck_bars([("Esperado 22-23/08", 330, "330"), ("Real 22-23/08", 31, "31"), ("Diferença estimada", 300, "300")])}</div>
    </div>
    <div class="insight-grid">
      <div class="insight"><b>CONTEXTO</b><h3>limpeza necessária</h3><p>O ajuste trouxe controle para a conta, mas concentrar muitas mudanças em dois dias gerou queda temporária.</p></div>
      <div class="insight"><b>RETORNO</b><h3>operação voltou</h3><p>Depois dos reforços de orçamento, a conta retomou entrega no começo da semana seguinte.</p></div>
      <div class="insight"><b>LIÇÃO</b><h3>fatiar mudanças</h3><p>Alterações grandes devem entrar em janelas de 3 a 4 dias para preservar leitura e entrega.</p></div>
    </div>
    <div class="slide-label">slide 08 / comparação semanal</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">TESTES DO MÊS</div><h2>Linha do tempo: base, PMAX e Forms.</h2><p>O mês começou organizando a conta, liberando operação, reativando leitura de demanda e mantendo Forms em paralelo para comparar contra a captação direta.</p></div>
    {table(["Janela", "Teste / ajuste", "O que aconteceu"], test_timeline_base, ["good", "good", ""])}
    <div class="insight-grid">
      <div class="insight"><b>BASE</b><h3>conta pronta</h3><p>Identidade, acessos e campanhas essenciais foram colocados em condição de operação.</p></div>
      <div class="insight"><b>PMAX</b><h3>escala medida</h3><p>Orçamento subiu primeiro onde já existia volume e CPA digital competitivo.</p></div>
      <div class="insight"><b>FORMS</b><h3>teste comparativo</h3><p>O formato rodou tempo suficiente para ser comparado com WhatsApp e Search.</p></div>
    </div>
    <div class="slide-label">slide 09 / testes do mês</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">VIRADA OPERACIONAL</div><h2>Linha do tempo: limpeza e retomada.</h2><p>A segunda metade concentrou as mudanças mais importantes: pausar o que perdeu comparação, limpar intenção de busca, recalibrar medição e reforçar as frentes principais.</p></div>
    {table(["Janela", "Teste / ajuste", "O que aconteceu"], test_timeline_turn, ["good", "good", "good", "good", "good", "good"])}
    <div class="insight-grid">
      <div class="insight"><b>FORMS</b><h3>teste fechado</h3><p>Rodou em paralelo e saiu da prioridade depois da leitura de CPA.</p></div>
      <div class="insight"><b>NEGATIVAS</b><h3>44 termos</h3><p>Lista NEXTBASE entrou para limpar tráfego e organizar intenção.</p></div>
      <div class="insight"><b>ORÇAMENTO</b><h3>R$ 680/dia</h3><p>A conta terminou com verba habilitada nas frentes principais.</p></div>
    </div>
    <div class="slide-label">slide 10 / virada operacional</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">CONVERSÕES</div><h2>De onde vieram as 2.432 conversões.</h2></div>
    <div class="insight-grid">
      <div class="insight"><b>WHATSAPP</b><h3>2.425,99</h3><p>99,75% do total de conversões digitais do mês.</p></div>
      <div class="insight"><b>LIGAÇÕES</b><h3>6</h3><p>Chamadas do anúncio, com custo por ligação de R$ 32,02.</p></div>
      <div class="insight"><b>PMAX</b><h3>95,3%</h3><p>Concentração das conversões de WhatsApp em Performance Max.</p></div>
    </div>
    {table(["Campanha", "Conversões", "Custo", "CPA", "Share conv."], conversion_rows)}
    <div class="slide-label">slide 11 / conversões</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">DEMANDA</div><h2>O que as pessoas pesquisaram.</h2><p>4.056 termos de pesquisa distintos acionaram os anúncios em agosto. Os principais seguem ligados a prótese, preenchimento e marca.</p></div>
    {table(["Termo de pesquisa", "Campanha", "Cliques", "Custo", "Conv."], search_terms)}
    <div class="slide-label">slide 12 / termos</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">QUALIDADE DE CLIQUE</div><h2>Sitelinks, dispositivos e presença.</h2></div>
    <div class="insight-grid">
      <div class="insight"><b>TÍTULO</b><h3>R$ 45,35 CPA</h3><p>R$ 5.192,98 investidos via clique no título do anúncio.</p></div>
      <div class="insight"><b>LIGAR</b><h3>R$ 32,02 CPA</h3><p>R$ 128,07 em clique para ligar, melhor custo dentro dos tipos de clique de Search.</p></div>
      <div class="insight"><b>SITELINK</b><h3>R$ 772 CPA</h3><p>R$ 386,08 para meia conversão. Ponto claro de revisão.</p></div>
      <div class="insight"><b>MOBILE</b><h3>96,0%</h3><p>R$ 9.242,88 do gasto veio de smartphones, com 2.405 conversões.</p></div>
      <div class="insight"><b>SEARCH SHARE</b><h3>43,01%</h3><p>Parcela obtida em Pesquisa; perda por classificação ficou em 43,83%.</p></div>
      <div class="insight"><b>FORA DA BUSCA</b><h3>R$ 37,46</h3><p>1.120 impressões e 41 cliques em Display/parceiros mapeados para corte.</p></div>
    </div>
    <div class="slide-label">slide 13 / qualidade</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">CONCORRÊNCIA</div><h2>Quem disputou o mesmo leilão.</h2><p>Em agosto, Dr. Guilherme apareceu em 36,43% dos leilões em que participou, mais que o dobro do segundo colocado.</p></div>
    {table(["Domínio", "Parc. impr.", "Sobreposição", "Posição superior", "Topo", "1ª posição"], competitors, ["good", "", "", "", "", "", "", "", "", ""])}
    <div class="slide-label">slide 14 / concorrência</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">OPERAÇÃO</div><h2>O que foi feito em agosto.</h2><p>60 registros de alteração no mês, concentrados em sete dias de trabalho. O grosso caiu em 21 e 22/08.</p></div>
    {table(["Data", "Movimento", "Leitura"], actions, ["good", "good", "good", "good", "good", "good", "good"])}
    <div class="slide-label">slide 15 / operação</div>
  </section>

  <section class="slide dim dense">
    <div><div class="eyebrow">FECHAMENTO</div><h2>O mês mostra escala com controle.</h2></div>
    <div class="insight-grid">
      <div class="insight"><b>ESCALA</b><h3>+147,7%</h3><p>Investimento cresceu e a conta manteve queda de CPA.</p></div>
      <div class="insight"><b>PESQUISA</b><h3>+2x conv.</h3><p>Search dobrou volume e reduziu CPA versus julho.</p></div>
      <div class="insight"><b>PMAX</b><h3>CPA estável</h3><p>Absorveu mais verba sem perder eficiência digital.</p></div>
      <div class="insight"><b>PRESENÇA</b><h3>36,43%</h3><p>Maior parcela de impressões entre os domínios analisados.</p></div>
      <div class="insight"><b>AJUSTES</b><h3>60 registros</h3><p>Negativas, orçamento, Forms, medição e recomendações tratadas dentro do mês.</p></div>
      <div class="insight"><b>CRM</b><h3>próxima régua</h3><p>Google mostra entrada digital; CRM fecha leitura de consulta e resultado comercial.</p></div>
    </div>
    <div class="slide-label">slide 16 / fechamento</div>
  </section>
</main>
<footer class="footer">Relatório Google Ads Agosto · Dr. Guilherme Braga · 01/08/2026 a 27/08/2026 · comparação com julho e semana 21-27/08</footer>
</body></html>"""


def write_outputs() -> None:
    for folder in (FONTES_PRIVATE, FONTES_PUBLIC):
        folder.mkdir(parents=True, exist_ok=True)
        shutil.copy2(GOOGLE_MD_SOURCE, folder / GOOGLE_MD_SOURCE.name)
        shutil.copy2(META_CAMPAIGNS_SOURCE, folder / META_CAMPAIGNS_SOURCE.name)
        shutil.copy2(GOOGLE_AUGUST_HTML_SOURCE, folder / GOOGLE_AUGUST_HTML_SOURCE.name)

    for folder in (PRIVATE_REPORT, PUBLIC_REPORT):
        folder.mkdir(parents=True, exist_ok=True)
        (folder / "index.html").write_text(render_index(), encoding="utf-8")
        (folder / "relatorio-google-base.md").write_text(render_markdown_copy(), encoding="utf-8")
        (folder / "google-geral-operacao.html").write_text(render_google_general_deck(), encoding="utf-8")
        (folder / "google-agosto-2026.html").write_text(render_google_august_deck(), encoding="utf-8")

    manifest = {
        "slug": SLUG,
        "client": CLIENT_NAME,
        "title": "Relatório Dr. Guilherme Braga - Google + Meta - 25/08/2026",
        "period": PERIOD,
        "reportDate": REPORT_DATE,
        "primaryReport": "relatorio/index.html",
        "secondaryReports": [
            {"label": "Base Google em Markdown", "path": "relatorio/relatorio-google-base.md"},
            {"label": "Google geral da operação", "path": "relatorio/google-geral-operacao.html"},
            {"label": "Google agosto 2026", "path": "relatorio/google-agosto-2026.html"},
        ],
        "publication": {
            "status": "local",
            "domain": f"https://grupoluminus.com.br/r/{SLUG}",
            "suggestedDomain": f"https://grupoluminus.com.br/r/{SLUG}",
        },
        "notes": "Relatório parcial de agosto com Google Ads a partir do markdown enviado e Meta Ads por planilha de campanhas.",
        "tax": {
            "provider": "Meta Ads Brasil",
            "rate": META_TAX,
            "label": "PIS/COFINS 9,25% + ISS 2,9%",
            "calculation": "spend_with_tax = spend_without_tax * 1.1215",
        },
    }
    for folder in (PRIVATE_DIR, PUBLIC_DIR):
        folder.mkdir(parents=True, exist_ok=True)
        (folder / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    write_outputs()
    print(PUBLIC_REPORT / "index.html")
