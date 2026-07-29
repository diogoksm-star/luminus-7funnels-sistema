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
REPORT_DATE = "2026-07-20"
PERIOD = "01/07/2026 a 20/07/2026"
PRIVATE_DIR = ROOT / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / CLIENT / REPORT_DATE
FONTES = PRIVATE_DIR / "fontes"
PRIVATE_REPORT = PRIVATE_DIR / "relatorio"
PUBLIC_REPORT = PUBLIC_DIR / "relatorio"
SLUG = f"{CLIENT}-{REPORT_DATE}"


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
        imp_idx, clicks_idx, ctr_idx, lp_idx = 14, 16, 19, 23
    elif kind == "adset":
        imp_idx, clicks_idx, ctr_idx, lp_idx = 15, 17, 20, 24
    else:
        imp_idx, clicks_idx, ctr_idx, lp_idx = 17, 19, 22, 26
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
        "lp_rate": ratio(lp, clicks) * 100 if clicks else None,
    }


def meta_data() -> dict:
    campaigns = [meta_row(row, "campaign") for _, row in read_meta("Campanhas").iterrows()]
    adsets = [meta_row(row, "adset") for _, row in read_meta("Conjuntos").iterrows()]
    ads_path = next(path for path in FONTES.glob("*.xlsx") if "Campanhas" not in path.name and "Conjuntos" not in path.name and "Leads" not in path.name)
    ads = [meta_row(row, "ad") for _, row in pd.read_excel(ads_path).iterrows()]

    def group(rows: list[dict], matcher) -> dict:
        filtered = [row for row in rows if matcher(row)]
        return summarize(filtered)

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
            "ctr": ratio(clicks, impressions) * 100 if impressions else None,
            "lp_rate": ratio(lp, clicks) * 100 if clicks else None,
        }

    is_site = lambda row: "FORMS SITE" in row["name"].upper()
    is_native_test = lambda row: "FORMS NAT" in row["name"].upper() or "[TESTE]" in row["name"].upper()
    return {
        "campaigns": summarize(campaigns),
        "campaigns_core": summarize([row for row in campaigns if not is_native_test(row)]),
        "campaigns_site": group(campaigns, is_site),
        "campaigns_native_removed": group(campaigns, is_native_test),
        "adsets": summarize(adsets),
        "adsets_site": group(adsets, lambda row: row["spend"] in {394.20, 120.03} or row["lp"] > 80),
        "ads": summarize(ads),
        "ads_site": group(ads, lambda row: row["name"] in {"Um show de gastronomia!", "Nem so de carne vive o homem!", "Nem só de carne vive o homem!"} or row["lp"] > 80),
    }


def is_test_lead(row: pd.Series) -> bool:
    fields = ["Nome", "Email", "Telefone", "Investimento", "Convidados", "orcamento_total", "UTM Campaign"]
    text = " ".join(clean(row.get(field)) for field in fields).lower()
    tokens = ["teste", "diogo", "kaleo", "claude", "debug", "browser", "pixel", "x@x.com"]
    return any(token in text for token in tokens)


def lead_data() -> dict:
    df = pd.read_excel(first_file("Leads"))
    df["is_test"] = df.apply(is_test_lead, axis=1)
    valid = df[~df["is_test"]].copy()
    valid["qualificado_bool"] = valid["Qualificado"].astype(str).str.lower().eq("sim")
    valid["whatsapp_bool"] = valid["Clicou WhatsApp"].notna()
    valid["kommo_bool"] = valid["Kommo"].notna()

    def counts(col: str) -> list[tuple[str, int]]:
        return [(clean(k) or "Sem resposta", int(v)) for k, v in valid[col].fillna("Sem resposta").value_counts().items()]

    leads = []
    for _, row in valid.iterrows():
        high_ticket = clean(row["Investimento"]).startswith("Entre R$ 400") or "700" in clean(row["Investimento"])
        high_budget = "80 mil" in clean(row["orcamento_total"]) or "180 mil" in clean(row["orcamento_total"])
        leads.append({
            "date": clean(row["Data/Hora"]),
            "name": clean(row["Nome"]),
            "phone": clean(row["Telefone"]),
            "qualified": clean(row["Qualificado"]),
            "source": clean(row["UTM Source"]),
            "campaign": clean(row["UTM Campaign"]),
            "content": clean(row["UTM Content"]),
            "investment": clean(row["Investimento"]),
            "guests": clean(row["Convidados"]),
            "budget": clean(row["orcamento_total"]),
            "date_wedding": clean(row["data_casamento"]),
            "place": clean(row["Local"]),
            "gastronomy": clean(row["Gastronomia"]),
            "whatsapp": bool(row["whatsapp_bool"]),
            "kommo": bool(row["kommo_bool"]),
            "priority": bool(row["qualificado_bool"] or high_ticket or high_budget),
        })

    leads.sort(key=lambda item: (item["qualified"] == "Sim", item["priority"], item["whatsapp"], item["budget"]), reverse=True)
    return {
        "raw_total": len(df),
        "removed_tests": int(df["is_test"].sum()),
        "valid_total": len(valid),
        "qualified_total": int(valid["qualificado_bool"].sum()),
        "whatsapp_total": int(valid["whatsapp_bool"].sum()),
        "kommo_total": int(valid["kommo_bool"].sum()),
        "by_content": counts("UTM Content"),
        "by_source": counts("UTM Source"),
        "by_investment": counts("Investimento"),
        "by_guests": counts("Convidados"),
        "by_budget": counts("orcamento_total"),
        "by_date": counts("data_casamento"),
        "by_place": counts("Local"),
        "by_gastronomy": counts("Gastronomia"),
        "leads": leads,
    }


def kpi(label: str, value: str, note: str = "", cls: str = "") -> str:
    return f"<div class='kpi {cls}'><span>{esc(label)}</span><strong>{esc(value)}</strong><small>{esc(note)}</small></div>"


def table(headers: list[str], rows: list[list[str]], classes: list[str] | None = None) -> str:
    classes = classes or ["" for _ in rows]
    body = "".join("<tr class='%s'>%s</tr>" % (classes[i], "".join(f"<td>{cell}</td>" for cell in row)) for i, row in enumerate(rows))
    head = "".join(f"<th>{esc(header)}</th>" for header in headers)
    return f"<div class='table-wrap'><table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>"


def bars(items: list[tuple[str, int]], color: str = "#b58a32") -> str:
    max_value = max([value for _, value in items] + [1])
    return "".join(
        f"<div class='bar-row'><span>{esc(label)}</span><div><i style='width:{value / max_value * 100:.1f}%;background:{color}'></i></div><b>{integer(value)}</b></div>"
        for label, value in items
    )


def row_class(row: dict) -> str:
    if row["results"] and row["cost_per_result"] and row["cost_per_result"] <= 15:
        return "good"
    if row["spend"] > 80 and not row["results"]:
        return "bad"
    return ""


def meta_table(rows: list[dict], limit: int = 20) -> str:
    table_rows = []
    classes = []
    for row in rows[:limit]:
        table_rows.append([
            f"<strong>{esc(row['name'])}</strong><small>{esc(row['indicator'])}</small>",
            esc(row["status"]),
            money(row["spend"]),
            integer(row["clicks"]),
            pct(row["ctr"]),
            integer(row["lp"]),
            pct(row["lp_rate"]),
        ])
        classes.append("bad" if row["spend"] > 80 and row["clicks"] == 0 else "")
    return table(["Nome", "Status", "Gasto", "Cliques link", "CTR", "LP views", "LP/clique"], table_rows, classes)


def render() -> tuple[str, str]:
    meta = meta_data()
    leads = lead_data()
    site = meta["campaigns_site"]
    core = meta["campaigns_core"]

    cpl_site_forms = ratio(site["spend"], leads["valid_total"])
    whatsapp_rate = ratio(leads["whatsapp_total"], leads["valid_total"]) * 100 if leads["valid_total"] else None

    campaign_rows = meta["campaigns"]["rows"]

    def has(row: dict, token: str) -> bool:
        return token in row["name"].upper()

    def sum_rows(rows: list[dict], key: str) -> float:
        return sum(row[key] for row in rows)

    analysis_rows = [row for row in campaign_rows if not has(row, "FORMS NAT")]
    whatsapp_rows = [row for row in analysis_rows if not has(row, "FORMS SITE")]
    site_rows = [row for row in analysis_rows if has(row, "FORMS SITE")]
    total_meta_spend = sum_rows(analysis_rows, "spend")
    whatsapp_leads = sum_rows(whatsapp_rows, "results")
    app_form_leads = leads["valid_total"]
    all_form_leads = app_form_leads
    operational_leads = whatsapp_leads + all_form_leads
    operational_cpl = ratio(total_meta_spend, operational_leads)
    whatsapp_spend = sum_rows(whatsapp_rows, "spend")
    site_spend = sum_rows(site_rows, "spend")
    whatsapp_cpl = ratio(whatsapp_spend, whatsapp_leads)
    forms_cpl = ratio(site_spend, all_form_leads)

    lead_rows = []
    lead_classes = []
    for lead in leads["leads"]:
        lead_rows.append([
            f"<strong>{esc(lead['name'])}</strong><small>{esc(lead['date'])}</small>",
            esc(lead["content"]),
            esc(lead["investment"]),
            esc(lead["guests"]),
            esc(lead["budget"]),
            esc(lead["date_wedding"]),
            esc("Sim" if lead["whatsapp"] else "-"),
        ])
        lead_classes.append("warn" if lead["priority"] else "")

    forms_page = f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Leads Clube Carvao</title><style>{CSS}</style></head><body><main><h1>Leads da aplicacao - Clube Carvao</h1><p class="muted">Foram removidos {integer(leads['removed_tests'])} testes: Diogo, Kaleo, Claude, browser/debug/pixel e linhas similares. A lista soma todos os forms reais da aplicacao.</p>{table(["Lead","Posicionamento","Investimento","Convidados","Orcamento","Prazo","WhatsApp"], lead_rows, lead_classes)}</main></body></html>"""

    html_main = f"""<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Relatorio Clube Carvao - 20/07/2026</title><style>{CSS}</style></head>
<body>
<header>
  <div class="tag">Luminus Reports / Meta + Aplicacao</div>
  <h1>Clube Carvao <span>{PERIOD}</span></h1>
  <p class="lead">Visao geral da captacao paga para casamentos no Clube Carvao, cruzando investimento em midia, trafego para o site e formularios reais recebidos pela nova aplicacao.</p>
</header>
<main>
  <section>
    <div class="section-head"><div class="num">1</div><div><h2>Resumo geral</h2><div class="sub">Meta Ads somado com leads reais da aplicacao do site.</div></div></div>
    <div class="grid-4">
      {kpi("Investimento Meta", money(total_meta_spend), "periodo 01 a 20/07")}
      {kpi("Leads gerais", integer(operational_leads), "WhatsApp + forms site", "good")}
      {kpi("CPL geral", money(operational_cpl), "investimento Meta / leads gerais", "good")}
      {kpi("Leads WhatsApp", integer(whatsapp_leads), "conversas da Meta")}
      {kpi("CPL WhatsApp", money(whatsapp_cpl), "gasto WhatsApp / conversas")}
      {kpi("Leads Forms", integer(all_form_leads), "forms reais da aplicacao", "good")}
      {kpi("CPL Forms", money(forms_cpl), "gasto site / forms reais", "good")}
      {kpi("Gasto WhatsApp", money(whatsapp_spend), f"{integer(sum_rows(whatsapp_rows, 'clicks'))} cliques")}
      {kpi("Gasto Forms site", money(site_spend), f"{integer(app_form_leads)} leads app")}
      {kpi("Cliques no WhatsApp", integer(leads["whatsapp_total"]), f"{pct(whatsapp_rate)} dos forms app", "warn")}
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">2</div><div><h2>Meta Ads por canal</h2><div class="sub">Separacao entre campanhas de WhatsApp e campanhas de site/app, mantendo a leitura de investimento, trafego e custo real.</div></div></div>
    <div class="grid-4">
      {kpi("Cliques gerais", integer(sum_rows(analysis_rows, "clicks")), "WhatsApp + site/app")}
      {kpi("LP views site", integer(site["lp"]), f"{pct(site['lp_rate'])} de chegada")}
      {kpi("CPL Forms", money(forms_cpl), "forms reais da aplicacao")}
      {kpi("CPL WhatsApp", money(whatsapp_cpl), "conversas Meta")}
    </div>
    <div style="margin-top:16px">{meta_table(analysis_rows)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">3</div><div><h2>Campanhas de site/aplicacao</h2><div class="sub">Foco principal do relatorio: investimento, trafego e formularios reais da aplicacao.</div></div></div>
    <div class="grid-4">
      {kpi("Gasto site", money(site["spend"]), "FORMS SITE + SITE NOVO")}
      {kpi("Trafego site", integer(site["clicks"]), f"{integer(site['lp'])} LP views")}
      {kpi("Leads reais app", integer(leads["valid_total"]), money(cpl_site_forms) + " por form real")}
      {kpi("Cliques no WhatsApp", integer(leads["whatsapp_total"]), f"{pct(whatsapp_rate)} dos forms reais", "warn")}
    </div>
    <div style="margin-top:16px">{meta_table(meta["campaigns_site"]["rows"], 10)}</div>
  </section>

  <section>
    <div class="section-head"><div class="num">4</div><div><h2>Leitura executiva</h2><div class="sub">Diagnostico operacional da nova aplicacao.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>O sistema comecou a provar volume</h3><p>A aplicacao ja esta registrando formularios reais e permitindo olhar para a captacao pelo dado que importa: o lead que entrou no sistema.</p></div>
      <div class="card"><h3>O gargalo esta no perfil declarado</h3><p>Boa parte dos contatos ainda declara orcamento indefinido ou faixa de entrada. A proxima leitura precisa separar interessados de agora, nutricao e curiosos.</p></div>
      <div class="card"><h3>O pos-form precisa puxar conversa</h3><p>O clique no WhatsApp ainda pode crescer. A pagina de obrigado e a chamada para atendimento devem conduzir melhor para visita, proposta ou conversa comercial.</p></div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">5</div><div><h2>Perfil dos leads da aplicacao</h2><div class="sub">O gargalo principal esta no perfil declarado de orcamento, ticket e prazo.</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Orcamento total</h3>{bars(leads["by_budget"])}</div>
      <div class="card"><h3>Investimento por pessoa</h3>{bars(leads["by_investment"], "#0e8f62")}</div>
      <div class="card"><h3>Numero de convidados</h3>{bars(leads["by_guests"], "#8b5cf6")}</div>
      <div class="card"><h3>Prazo do casamento</h3>{bars(leads["by_date"], "#2563eb")}</div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">6</div><div><h2>Criativo e posicionamento</h2><div class="sub">A planilha de leads mostra que o criativo vencedor da aplicacao foi "Um show de gastronomia!".</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Posicionamentos dos forms</h3>{bars(leads["by_content"])}</div>
      <div class="card"><h3>Criativos no Meta</h3>{meta_table(meta["ads_site"]["rows"], 8)}</div>
    </div>
  </section>

  <section>
    <div class="section-head"><div class="num">7</div><div><h2>Lista de leads</h2><div class="sub">Todos os leads reais aparecem. Linhas amarelas sao prioridade aparente por orcamento/ticket.</div></div></div>
    {table(["Lead","Posicionamento","Investimento","Convidados","Orcamento","Prazo","WhatsApp"], lead_rows, lead_classes)}
  </section>

  <section>
    <div class="section-head"><div class="num">8</div><div><h2>Proximos passos</h2><div class="sub">Ajustes recomendados para a proxima rodada.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>Medir pelo lead real</h3><p>Usar os forms validos da aplicacao como conversao principal. A Meta deve ser lida como compra de trafego: gasto, clique, CTR e chegada na pagina.</p></div>
      <div class="card"><h3>Manter o criativo principal</h3><p>"Um show de gastronomia!" concentrou os forms reais e deve continuar como base. Testar novas variacoes com promessa mais direta de experiencia, espaco e assinatura gastronomica.</p></div>
      <div class="card"><h3>Melhorar pos-form</h3><p>Como poucos clicam no WhatsApp, deixar CTA pos-form mais forte: agendar visita, falar com atendimento e receber proposta inicial.</p></div>
    </div>
  </section>
</main>
<footer>Relatorio gerado pela Luminus em 20/07/2026 - Fontes: Meta Ads + aplicacao Clube Carvao.</footer>
</body></html>"""
    return html_main, forms_page


CSS = """
:root{--bg:#f4efe7;--paper:#fffaf2;--ink:#17120d;--muted:#756a5d;--line:#e2d4bd;--gold:#b58a32;--gold2:#f4d98d;--green:#0e8f62;--red:#b42318;--purple:#8b5cf6}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.55}header{min-height:390px;padding:58px 52px;background:radial-gradient(circle at 72% 18%,rgba(244,217,141,.42),transparent 28%),linear-gradient(135deg,#100d0a,#2e2116 54%,#78522b);color:#fff;position:relative;overflow:hidden}header:after{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:54px 54px;opacity:.55}header>*{position:relative;z-index:1}.tag{display:inline-block;background:var(--gold2);color:#17120d;border-radius:999px;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;margin-bottom:22px}h1{font-size:clamp(42px,6.5vw,82px);line-height:.92;letter-spacing:-.06em;margin:0 0 20px;max-width:1000px}h1 span{color:var(--gold2)}.lead{max-width:980px;color:rgba(255,255,255,.76);font-size:17px;margin:0 0 28px}.muted{color:var(--muted)}main{max-width:1320px;margin:auto;padding:34px 24px}section{margin:0 0 40px}.section-head{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:14px;margin-bottom:18px}.num{width:34px;height:34px;border-radius:11px;background:#17120d;color:white;display:grid;place-items:center;font-weight:950;flex:0 0 auto}h2{font-size:24px;font-weight:950;letter-spacing:-.035em;margin:0;color:var(--ink)}.sub{font-size:12px;color:var(--muted);max-width:940px}.grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.kpi,.card{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 1px 7px rgba(0,0,0,.04);min-width:0}header .kpi{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);box-shadow:none}.kpi{border-top:4px solid var(--gold)}.kpi.good{border-top-color:var(--green)}.kpi.warn{border-top-color:#d97706}.kpi.bad{border-top-color:var(--red)}.kpi span{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:950;margin-bottom:6px}header .kpi span{color:rgba(255,255,255,.55)}.kpi strong{display:block;font-size:28px;letter-spacing:-.045em;color:var(--ink)}header .kpi strong{color:var(--gold2)}.kpi small{color:var(--muted)}header .kpi small{color:rgba(255,255,255,.66)}.card h3{margin:0 0 12px}.table-wrap{overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:18px;max-width:100%}table{width:100%;border-collapse:collapse;min-width:980px}th{background:#17120d;color:rgba(255,255,255,.78);font-size:10px;letter-spacing:.07em;text-transform:uppercase;text-align:left;padding:10px}td{padding:10px;border-bottom:1px solid #eadcc8;vertical-align:top;color:#42372e}td small{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em;margin-top:3px}tr.good td{background:#ecfdf5}tr.warn td{background:#fff8e5}tr.bad td{background:#fff0f0}.bar-row{display:grid;grid-template-columns:minmax(150px,260px) 1fr 64px;gap:12px;align-items:center;margin:10px 0}.bar-row span{font-weight:800;font-size:12px;color:var(--ink)}.bar-row div{height:12px;background:#ede0cf;border-radius:999px;overflow:hidden}.bar-row i{display:block;height:100%;border-radius:999px}.bar-row b{text-align:right;color:var(--ink);font-size:12px}footer{background:#17120d;color:rgba(255,255,255,.58);text-align:center;padding:18px;font-size:11px}@media(max-width:1050px){.grid-4,.grid-3,.grid-2{grid-template-columns:1fr 1fr}}@media(max-width:700px){header{padding:42px 20px}main{padding:22px 12px}.grid-4,.grid-3,.grid-2{grid-template-columns:1fr}.bar-row{grid-template-columns:1fr}}
"""


def write_outputs() -> None:
    html_main, forms_page = render()
    for directory in (PRIVATE_REPORT, PUBLIC_REPORT):
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "index.html").write_text(html_main, encoding="utf-8")
        (directory / "leads.html").write_text(forms_page, encoding="utf-8")
    manifest = {
        "slug": SLUG,
        "client": CLIENT_NAME,
        "title": "Relatorio Clube Carvao - Meta + Aplicacao - 20/07/2026",
        "period": PERIOD,
        "reportDate": REPORT_DATE,
        "primaryReport": "relatorio/index.html",
        "publication": {"status": "local", "domain": f"https://grupoluminus.com.br/r/{SLUG}"},
        "notes": "Relatorio cruzando trafego da Meta Ads com leads reais da aplicacao do site. Testes Diogo/Kaleo/Claude/debug/pixel removidos.",
    }
    for directory in (PRIVATE_DIR, PUBLIC_DIR):
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    if PUBLIC_DIR.exists():
        for path in (PRIVATE_DIR / "fontes").glob("*"):
            target = PUBLIC_DIR / "fontes" / path.name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(path, target)


if __name__ == "__main__":
    write_outputs()
    print(PUBLIC_REPORT / "index.html")
