from __future__ import annotations

import html
import json
import math
import re
import shutil
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
CLIENT_DIR = ROOT / "Relatorio" / "clientes" / "rafael-yorik" / "2026-07-08"
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / "rafael-yorik" / "2026-07-08"
FONTES = CLIENT_DIR / "fontes"
REPORT_DIR = CLIENT_DIR / "relatorio"
PUBLIC_REPORT_DIR = PUBLIC_DIR / "relatorio"


ADSET_FILE_LABELS = {
    "(ADS": "[ADV+]",
    "(interesses)": "[INTERESSES]",
    "(rmkt": "RMKT",
    "[IPHONE] [REGI": "[IPHONE] [REGIAO COM GRANA]",
}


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


def pct(numerator: float, denominator: float) -> float | None:
    return numerator / denominator * 100 if denominator else None


def col(df: pd.DataFrame, index: int) -> str:
    return list(df.columns)[index]


def clean_label(value: str) -> str:
    replacements = {
        "REGI�O": "REGIAO",
        "an�ncios": "anuncios",
        "�": "-",
        "C�pia": "Copia",
    }
    for old, new in replacements.items():
        value = value.replace(old, new)
    return value.strip()


def find_file(token: str) -> Path:
    return next(path for path in FONTES.glob("*.xlsx") if token.lower() in path.name.lower())


def read_xlsx(token: str) -> pd.DataFrame:
    return pd.read_excel(find_file(token))


def metric_row(row: pd.Series, mapping: dict[str, str], name_key: str = "name") -> dict:
    spend = safe_float(row[mapping["spend"]])
    clicks = safe_float(row[mapping["clicks"]])
    impressions = safe_float(row[mapping["impressions"]])
    lp = safe_float(row[mapping["lp"]])
    results = safe_float(row[mapping["results"]])
    return {
        "name": clean_label(str(row[mapping[name_key]])),
        "status": clean_label(str(row.get(mapping.get("status", ""), ""))) if mapping.get("status") else "",
        "results": results,
        "spend": spend,
        "impressions": impressions,
        "clicks": clicks,
        "lp": lp,
        "ctr": pct(clicks, impressions),
        "cpc": spend / clicks if clicks else None,
        "cpa": spend / results if results else None,
        "lp_rate": pct(lp, clicks),
    }


def summarize_campaigns() -> dict:
    df = read_xlsx("Campanhas")
    mapping = {
        "name": col(df, 2),
        "status": col(df, 3),
        "results": col(df, 5),
        "spend": col(df, 12),
        "impressions": col(df, 14),
        "clicks": col(df, 16),
        "lp": col(df, 23),
    }
    rows = [metric_row(row, mapping) for _, row in df.iterrows()]
    return summarize_rows(rows)


def summarize_adsets() -> dict:
    df = read_xlsx("Conjuntos")
    mapping = {
        "name": col(df, 2),
        "status": col(df, 3),
        "results": col(df, 5),
        "spend": col(df, 12),
        "impressions": col(df, 15),
        "clicks": col(df, 17),
        "lp": col(df, 24),
    }
    rows = [metric_row(row, mapping) for _, row in df.iterrows()]
    return summarize_rows(rows)


def adset_label_from_file(path: Path) -> str:
    name = path.name
    for token, label in ADSET_FILE_LABELS.items():
        if token.lower() in name.lower():
            return label
    return "[IPHONE] [REGIAO COM GRANA] [COMPORTAMENTOS]"


def summarize_ads_by_adset() -> list[dict]:
    files = [p for p in sorted(FONTES.glob("*Anúncios*.xlsx")) if "Campanhas" not in p.name and "Conjuntos" not in p.name]
    groups = []
    for path in files:
        df = pd.read_excel(path)
        mapping = {
            "name": col(df, 2),
            "status": col(df, 3),
            "results": col(df, 5),
            "spend": col(df, 12),
            "impressions": col(df, 17),
            "clicks": col(df, 19),
            "lp": col(df, 26),
        }
        rows = [metric_row(row, mapping) for _, row in df.iterrows()]
        rows = sorted(rows, key=lambda item: (item["spend"], item["clicks"], item["lp"]), reverse=True)
        summary = summarize_rows(rows)
        summary["label"] = adset_label_from_file(path)
        summary["source"] = path.name
        summary["rows"] = rows
        groups.append(summary)
    groups.sort(key=lambda item: item["spend"], reverse=True)
    return groups


def summarize_rows(rows: list[dict]) -> dict:
    spend = sum(row["spend"] for row in rows)
    clicks = sum(row["clicks"] for row in rows)
    impressions = sum(row["impressions"] for row in rows)
    lp = sum(row["lp"] for row in rows)
    results = sum(row["results"] for row in rows)
    return {
        "rows": sorted(rows, key=lambda item: (item["results"], item["spend"], item["clicks"]), reverse=True),
        "spend": spend,
        "clicks": clicks,
        "impressions": impressions,
        "lp": lp,
        "results": results,
        "cpc": spend / clicks if clicks else None,
        "ctr": pct(clicks, impressions),
        "lp_rate": pct(lp, clicks),
        "cpa": spend / results if results else None,
    }


def kpi(label: str, value: str, note: str = "", cls: str = "") -> str:
    return f"<div class='kpi-card {cls}'><div class='kpi-label'>{html.escape(label)}</div><div class='kpi-value'>{html.escape(value)}</div><div class='kpi-note'>{html.escape(note)}</div></div>"


def table(headers: list[str], rows: list[list[str]], classes: list[str] | None = None) -> str:
    head = "".join(f"<th>{html.escape(header)}</th>" for header in headers)
    body = []
    for index, row in enumerate(rows):
        cls = classes[index] if classes and index < len(classes) else ""
        body.append(f"<tr class='{cls}'>" + "".join(f"<td>{cell}</td>" for cell in row) + "</tr>")
    return f"<div class='tw'><table><thead><tr>{head}</tr></thead><tbody>{''.join(body)}</tbody></table></div>"


def bar(label: str, value: float, max_value: float, value_label: str) -> str:
    width = 0 if not max_value else value / max_value * 100
    return (
        "<div class='bar-row'>"
        f"<div class='bar-label'><span>{html.escape(label)}</span><strong>{html.escape(value_label)}</strong></div>"
        f"<div class='bar-track'><div class='bar-fill' style='width:{width:.1f}%'></div></div>"
        "</div>"
    )


def row_class(row: dict) -> str:
    if row["results"] > 0:
        return "good"
    if row["spend"] >= 40 and row["clicks"] <= 6:
        return "bad"
    if row["lp"] > 0 or row["clicks"] > 0:
        return "warn"
    return "bad"


def rows_table(rows: list[dict], name_header: str) -> tuple[list[list[str]], list[str]]:
    out, classes = [], []
    for row in rows:
        out.append(
            [
                f"<strong>{html.escape(row['name'])}</strong>",
                html.escape(row["status"]),
                br_money(row["spend"]),
                br_int(row["results"]),
                br_money(row["cpa"]),
                br_int(row["clicks"]),
                br_pct(row["ctr"]),
                br_money(row["cpc"]),
                br_int(row["lp"]),
                br_pct(row["lp_rate"]),
            ]
        )
        classes.append(row_class(row))
    return out, classes


def build_report() -> str:
    campaigns = summarize_campaigns()
    adsets = summarize_adsets()
    ad_groups = summarize_ads_by_adset()
    top_adsets = adsets["rows"]
    max_adset_spend = max([row["spend"] for row in top_adsets] + [1])
    max_adset_clicks = max([row["clicks"] for row in top_adsets] + [1])

    campaign_rows, campaign_classes = rows_table(campaigns["rows"], "Campanha")
    adset_rows, adset_classes = rows_table(top_adsets, "Conjunto")
    adset_bars = "".join(bar(row["name"], row["spend"], max_adset_spend, br_money(row["spend"])) for row in top_adsets)
    click_bars = "".join(bar(row["name"], row["clicks"], max_adset_clicks, br_int(row["clicks"])) for row in sorted(top_adsets, key=lambda item: item["clicks"], reverse=True))

    grouped_sections = []
    for index, group in enumerate(ad_groups, start=1):
        top_rows = [row for row in group["rows"] if row["spend"] > 0 or row["clicks"] > 0 or row["lp"] > 0][:14]
        rows, classes = rows_table(top_rows, "Anuncio")
        best = max(top_rows, key=lambda item: (item["lp"], item["clicks"], -item["spend"]), default=None)
        grouped_sections.append(
            f"""
            <section class="section">
              <div class="section-header"><div class="section-icon">{index + 6}</div><div><div class="section-title">Anuncios / {html.escape(group['label'])}</div><div class="section-sub">Arquivo: {html.escape(group['source'])}</div></div></div>
              <div class="kpi-grid four">
                {kpi("Gasto", br_money(group["spend"]))}
                {kpi("Cliques", br_int(group["clicks"]))}
                {kpi("LP views", br_int(group["lp"]), f"Chegada {br_pct(group['lp_rate'])}")}
                {kpi("Conversoes", br_int(group["results"]), "Meta nao registrou conversao")}
              </div>
              <div class="alert alert-blue"><strong>Leitura:</strong> {html.escape(group['label'])} consumiu {br_money(group['spend'])}, gerou {br_int(group['clicks'])} cliques e {br_int(group['lp'])} views de pagina. {f"O melhor sinal de chegada veio em {best['name']}." if best else "Nao houve sinal relevante de chegada."}</div>
              {table(["Anuncio", "Status", "Gasto", "Conv.", "CPA", "Cliques", "CTR", "CPC", "LP views", "LP/clique"], rows, classes)}
            </section>
            """
        )

    return f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Relatorio Rafael Yorik - 08/07/2026</title>
<style>
:root{{--ink:#06182b;--bg:#f7f9fc;--line:#dbe4ef;--muted:#667085;--green:#0f8f5f;--gbg:#ecfdf5;--yellow:#b7791f;--ybg:#fff8e5;--red:#b42318;--rbg:#fff0f0;--blue:#2563eb;--bbg:#eff6ff}}*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,Segoe UI,Arial,sans-serif;font-size:13px;line-height:1.55}}.cover{{padding:58px 50px 42px;background:linear-gradient(135deg,#06182b 0%,#12345a 52%,#1d6fb8 100%);color:#fff}}.badge{{display:inline-block;background:#bde7ff;color:#06182b;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:5px 12px;border-radius:999px;margin-bottom:18px}}.cover h1{{font-size:46px;line-height:1;margin:0 0 12px;letter-spacing:-.05em}}.cover h1 span{{color:#bde7ff}}.cover p{{max-width:900px;color:rgba(255,255,255,.74);margin:0 0 28px}}.cover-meta{{display:flex;gap:34px;flex-wrap:wrap;border-top:1px solid rgba(255,255,255,.16);padding-top:20px}}.cover-meta label{{display:block;font-size:10px;color:rgba(255,255,255,.5);text-transform:uppercase;letter-spacing:.12em}}.cover-meta value{{font-size:17px;color:#bde7ff;font-weight:900}}.container{{max-width:1200px;margin:0 auto;padding:34px 28px}}.section{{margin-bottom:38px}}.section-header{{display:flex;gap:10px;align-items:center;margin-bottom:16px;padding-bottom:12px;border-bottom:2px solid var(--line)}}.section-icon{{width:30px;height:30px;border-radius:8px;background:var(--ink);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;flex:0 0 auto}}.section-title{{font-size:18px;font-weight:900}}.section-sub{{font-size:12px;color:var(--muted)}}.kpi-grid{{display:grid;grid-template-columns:repeat(6,1fr);gap:14px;margin-bottom:24px}}.kpi-grid.four{{grid-template-columns:repeat(4,1fr)}}.kpi-card{{background:#fff;border:1px solid var(--line);border-top:3px solid #1d6fb8;border-radius:13px;padding:17px;box-shadow:0 1px 4px rgba(0,0,0,.05)}}.kpi-card.good{{border-top-color:var(--green)}}.kpi-card.bad{{border-top-color:var(--red)}}.kpi-label{{font-size:10px;color:var(--muted);font-weight:900;text-transform:uppercase;letter-spacing:.08em;margin-bottom:7px}}.kpi-value{{font-size:22px;font-weight:950;letter-spacing:-.03em}}.kpi-note{{font-size:11px;color:var(--muted)}}.alert{{border-left:3px solid;border-radius:9px;padding:12px 14px;margin-bottom:10px}}.alert-blue{{background:var(--bbg);border-color:var(--blue);color:#1e40af}}.alert-green{{background:var(--gbg);border-color:var(--green);color:#065f46}}.alert-yellow{{background:var(--ybg);border-color:var(--yellow);color:#7c4a03}}.alert-red{{background:var(--rbg);border-color:var(--red);color:#991b1b}}.three-col{{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}}.box-card{{background:#fff;border:1px solid var(--line);border-radius:13px;padding:16px}}.box-card h4{{margin:0 0 10px;padding-bottom:8px;border-bottom:1px solid #edf2f7}}.tw{{overflow-x:auto;background:#fff;border:1px solid var(--line);border-radius:13px;box-shadow:0 1px 4px rgba(0,0,0,.04)}}table{{width:100%;border-collapse:collapse;min-width:1050px}}th{{background:var(--ink);color:rgba(255,255,255,.76);font-size:10px;letter-spacing:.06em;text-transform:uppercase;text-align:left;padding:9px}}td{{padding:8px 9px;border-bottom:1px solid #edf2f7;color:#344054;vertical-align:top}}tr:nth-child(even) td{{background:#fbfdff}}tr.good td{{background:rgba(236,253,245,.62)}}tr.warn td{{background:rgba(255,248,229,.72)}}tr.bad td{{background:rgba(255,240,240,.58)}}.td-r,text-right{{text-align:right;white-space:nowrap}}.bar-row{{margin:9px 0}}.bar-label{{display:flex;justify-content:space-between;gap:14px;font-size:12px}}.bar-track{{height:8px;background:#edf2f7;border-radius:999px;overflow:hidden;margin-top:5px}}.bar-fill{{height:100%;background:linear-gradient(90deg,#1d6fb8,#0f8f5f)}}footer{{background:var(--ink);color:rgba(255,255,255,.46);text-align:center;padding:18px;font-size:11px}}@media(max-width:980px){{.kpi-grid,.kpi-grid.four{{grid-template-columns:repeat(2,1fr)}}.three-col{{grid-template-columns:1fr}}}}@media(max-width:620px){{.cover{{padding:42px 22px}}.cover h1{{font-size:33px}}.container{{padding:24px 14px}}.kpi-grid,.kpi-grid.four{{grid-template-columns:1fr}}}}
</style>
</head>
<body>
<section class="cover">
  <span class="badge">Luminus Reports</span>
  <h1>Rafael Yorik <span>08/07</span></h1>
  <p>Relatorio de teste Meta Ads separado por conjunto de anuncios. Os arquivos de anuncios foram lidos por grupo: ADV+, Interesses, RMKT, iPhone/regiao com grana e iPhone/comportamentos. Foco: entender distribuicao de verba, clique e chegada antes de declarar vencedor.</p>
  <div class="cover-meta">
    <div><label>Cliente</label><value>Rafael Yorik</value></div>
    <div><label>Periodo</label><value>08/07/2026</value></div>
    <div><label>Fonte</label><value>Meta Ads</value></div>
    <div><label>Status</label><value>Teste sem conversao</value></div>
  </div>
</section>
<main class="container">
  <section class="section">
    <div class="section-header"><div class="section-icon">1</div><div><div class="section-title">Resumo executivo</div><div class="section-sub">Investimento, cliques, chegada e ausencia de conversao registrada.</div></div></div>
    <div class="kpi-grid">
      {kpi("Gasto Meta", br_money(campaigns["spend"]), "sem imposto/invoice")}
      {kpi("Conversoes", br_int(campaigns["results"]), "Meta nao registrou conversao", "bad")}
      {kpi("Cliques link", br_int(campaigns["clicks"]), f"CPC {br_money(campaigns['cpc'])}")}
      {kpi("LP views", br_int(campaigns["lp"]), f"Chegada {br_pct(campaigns['lp_rate'])}")}
      {kpi("CTR", br_pct(campaigns["ctr"]), f"{br_int(campaigns['impressions'])} impressoes")}
      {kpi("Conjuntos", br_int(len(adsets["rows"])), "todos com 0 conversao")}
    </div>
    <div class="alert alert-yellow"><strong>Leitura principal:</strong> o dia teve clique e chegada, mas nenhuma conversao Meta. Entao a decisao correta nao e escalar por conversao; e separar quais conjuntos compraram clique/LP view melhor e quais criativos merecem mais janela.</div>
    <div class="alert alert-blue"><strong>Separacao feita:</strong> os anuncios foram analisados por arquivo/conjunto, exatamente como vieram nomeados na pasta fontes.</div>
  </section>

  <section class="section">
    <div class="section-header"><div class="section-icon">2</div><div><div class="section-title">Campanhas</div><div class="section-sub">Ranking geral do Meta Ads no dia.</div></div></div>
    {table(["Campanha", "Status", "Gasto", "Conv.", "CPA", "Cliques", "CTR", "CPC", "LP views", "LP/clique"], campaign_rows, campaign_classes)}
  </section>

  <section class="section">
    <div class="section-header"><div class="section-icon">3</div><div><div class="section-title">Conjuntos de anuncios</div><div class="section-sub">Aqui fica a leitura principal do teste: custo, clique e chegada por publico.</div></div></div>
    <div class="three-col">
      <div class="box-card"><h4>Gasto por conjunto</h4>{adset_bars}</div>
      <div class="box-card"><h4>Cliques por conjunto</h4>{click_bars}</div>
      <div class="box-card"><h4>Leitura rapida</h4><div class="alert alert-green"><strong>ADV+:</strong> melhor volume de cliques e chegada no dia.</div><div class="alert alert-red"><strong>iPhone/regiao:</strong> maior CPC e baixa chegada proporcional.</div><div class="alert alert-yellow"><strong>RMKT:</strong> mais gasto do dia, mas sem conversao.</div></div>
    </div>
    {table(["Conjunto", "Status", "Gasto", "Conv.", "CPA", "Cliques", "CTR", "CPC", "LP views", "LP/clique"], adset_rows, adset_classes)}
  </section>

  <section class="section">
    <div class="section-header"><div class="section-icon">4</div><div><div class="section-title">Diagnostico</div><div class="section-sub">O que essa rodada indica antes de mexer em verba.</div></div></div>
    <div class="three-col">
      <div class="box-card"><h4>Melhor sinal</h4><p>ADV+ trouxe 31 cliques e 22 LP views com R$ 60,27, o melhor equilibrio do dia entre volume e chegada.</p></div>
      <div class="box-card"><h4>Pior eficiencia</h4><p>iPhone/regiao com grana gastou R$ 70,89 para 6 cliques e 6 LP views. O CPM ficou alto e o CPC passou de R$ 11.</p></div>
      <div class="box-card"><h4>Decisao</h4><p>Como todos ficaram com 0 conversao, a proxima rodada deve priorizar mais janela nos conjuntos com clique/LP, nao escalar agressivo ainda.</p></div>
    </div>
  </section>

  <section class="section">
    <div class="section-header"><div class="section-icon">5</div><div><div class="section-title">Ranking geral de anuncios</div><div class="section-sub">Consolidado por gasto dos arquivos separados.</div></div></div>
    {table(["Conjunto", "Anuncio", "Gasto", "Cliques", "CTR", "CPC", "LP views", "LP/clique"], [[html.escape(g["label"]), f"<strong>{html.escape(r['name'])}</strong>", br_money(r["spend"]), br_int(r["clicks"]), br_pct(r["ctr"]), br_money(r["cpc"]), br_int(r["lp"]), br_pct(r["lp_rate"])] for g in ad_groups for r in g["rows"] if r["spend"] > 0][:18])}
  </section>

  {"".join(grouped_sections)}

  <section class="section">
    <div class="section-header"><div class="section-icon">{len(grouped_sections) + 7}</div><div><div class="section-title">Proximos passos</div><div class="section-sub">Acoes recomendadas para a proxima rodada.</div></div></div>
    <div class="three-col">
      <div class="box-card"><h4>1. Dar mais janela para ADV+</h4><p>Foi o conjunto com melhor chegada: 22 LP views de 31 cliques. Vale manter antes de concluir que nao converte.</p></div>
      <div class="box-card"><h4>2. Revisar iPhone/regiao</h4><p>O conjunto comprou pouco clique e caro. Se continuar assim, precisa ajustar criativo, promessa ou publico.</p></div>
      <div class="box-card"><h4>3. Nao confundir clique com venda</h4><p>Sem conversao no dia, a leitura e operacional: criativo/publico/chegada. Proxima etapa e medir Forms/Respondi junto.</p></div>
    </div>
  </section>
</main>
<footer>Gerado pela Luminus a partir dos arquivos brutos em fontes/ - Rafael Yorik - 2026-07-08</footer>
</body>
</html>"""


def update_manifest() -> None:
    CLIENT_DIR.mkdir(parents=True, exist_ok=True)
    manifest_path = CLIENT_DIR / "manifest.json"
    manifest = {
        "slug": "rafael-yorik-2026-07-08",
        "client": "Rafael Yorik",
        "title": "Relatorio Rafael Yorik - 2026-07-08",
        "period": "08/07/2026",
        "reportDate": "2026-07-08",
        "primaryReport": "relatorio/index.html",
        "publication": {
            "status": "publico",
            "domain": "https://grupoluminus.com.br/r/rafael-yorik-2026-07-08",
            "suggestedDomain": "rafael-yorik-2026-07-08.luminus.app",
        },
        "notes": "Relatorio Meta Ads separado por conjuntos de anuncios a partir dos arquivos nomeados na pasta fontes.",
    }
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


def sync_public() -> None:
    PUBLIC_REPORT_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy2(REPORT_DIR / "index.html", PUBLIC_REPORT_DIR / "index.html")
    shutil.copy2(CLIENT_DIR / "manifest.json", PUBLIC_DIR / "manifest.json")


def main() -> None:
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    update_manifest()
    html_doc = build_report()
    (REPORT_DIR / "index.html").write_text(html_doc, encoding="utf-8")
    sync_public()
    print("report", REPORT_DIR / "index.html")
    print("public", PUBLIC_REPORT_DIR / "index.html")


if __name__ == "__main__":
    main()
