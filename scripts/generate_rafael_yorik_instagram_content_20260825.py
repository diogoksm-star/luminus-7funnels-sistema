from __future__ import annotations

import html
import json
import math
import shutil
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
CLIENT = "rafael-yorik"
CLIENT_NAME = "Rafael Yorik"
REPORT_DATE = "2026-08-25"
PERIOD = "01/08/2026 a 25/08/2026"
SLUG = f"{CLIENT}-conteudos-{REPORT_DATE}"

PRIVATE_DIR = ROOT / "Relatorio" / "clientes" / CLIENT / f"{REPORT_DATE}-conteudos"
PUBLIC_DIR = ROOT / "sistema" / "Relatorio" / "clientes" / CLIENT / f"{REPORT_DATE}-conteudos"
FONTES = PUBLIC_DIR / "fontes"
PRIVATE_REPORT = PRIVATE_DIR / "relatorio"
PUBLIC_REPORT = PUBLIC_DIR / "relatorio"
SOURCE_FILE = Path(r"C:\Users\diogo\Downloads\Aug-01-2026_Aug-25-2026_1583762123445367.csv")


def clean(value) -> str:
    if value is None or pd.isna(value):
        return ""
    value = str(value).replace("\\n", " ").strip()
    if value.lower() in {"nan", "none", "null"}:
        return ""
    return " ".join(value.split())


def esc(value) -> str:
    return html.escape(clean(value))


def num(value) -> float:
    if value is None or pd.isna(value):
        return 0.0
    try:
        return float(value)
    except (TypeError, ValueError):
        return 0.0


def integer(value) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:,.0f}".replace(",", ".")


def decimal(value, digits: int = 1) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:,.{digits}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def pct(value, digits: int = 2) -> str:
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return "-"
    return f"{value:.{digits}f}%".replace(".", ",")


def ratio(a: float, b: float) -> float | None:
    return a / b if b else None


def load_data() -> pd.DataFrame:
    df = pd.read_csv(SOURCE_FILE, encoding="utf-8-sig")
    cols = list(df.columns)
    mapping = {
        cols[0]: "post_id",
        cols[2]: "username",
        cols[3]: "account_name",
        cols[4]: "description",
        cols[5]: "duration",
        cols[6]: "published_at",
        cols[7]: "url",
        cols[8]: "post_type",
        cols[10]: "data",
        cols[11]: "views",
        cols[12]: "reach",
        cols[13]: "likes",
        cols[14]: "shares",
        cols[15]: "follows",
        cols[16]: "comments",
        cols[17]: "saves",
    }
    df = df.rename(columns=mapping)
    for col in ["duration", "views", "reach", "likes", "shares", "follows", "comments", "saves"]:
        df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0)
    df["description_clean"] = df["description"].apply(clean)
    df["title"] = df["description_clean"].apply(lambda value: value[:92] + ("..." if len(value) > 92 else "") if value else "Sem legenda no export")
    df["engagements"] = df[["likes", "shares", "comments", "saves"]].sum(axis=1)
    df["eng_rate"] = df["engagements"] / df["reach"].replace(0, pd.NA) * 100
    df["share_rate"] = df["shares"] / df["reach"].replace(0, pd.NA) * 100
    df["save_rate"] = df["saves"] / df["reach"].replace(0, pd.NA) * 100
    df["follow_rate"] = df["follows"] / df["reach"].replace(0, pd.NA) * 100
    df["view_reach_ratio"] = df["views"] / df["reach"].replace(0, pd.NA)

    for col in ["views", "engagements", "shares", "saves", "follows", "comments"]:
        max_value = df[col].max() or 1
        df[f"{col}_score"] = df[col] / max_value
    df["editorial_score"] = (
        df["views_score"] * 0.20
        + df["engagements_score"] * 0.20
        + df["shares_score"] * 0.20
        + df["saves_score"] * 0.25
        + df["follows_score"] * 0.15
    ) * 100
    return df.sort_values("published_at")


def kpi(label: str, value: str, note: str = "", tone: str = "") -> str:
    return f"<article class='kpi {tone}'><span>{esc(label)}</span><strong>{esc(value)}</strong><small>{esc(note)}</small></article>"


def table(headers: list[str], rows: list[list[str]]) -> str:
    head = "".join(f"<th>{esc(h)}</th>" for h in headers)
    body = "".join("<tr>" + "".join(f"<td>{cell}</td>" for cell in row) + "</tr>" for row in rows)
    return f"<div class='table-wrap'><table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>"


def post_link(row) -> str:
    return f"<a href='{esc(row['url'])}' target='_blank' rel='noreferrer'>{esc(row['title'])}</a><small>{esc(row['published_at'])} · {esc(row['post_type'])} · {integer(row['duration'])}s</small>"


def posts_table(df: pd.DataFrame, sort_col: str, limit: int = 12) -> str:
    rows = []
    for _, row in df.sort_values(sort_col, ascending=False).head(limit).iterrows():
        rows.append(
            [
                post_link(row),
                integer(row["views"]),
                integer(row["reach"]),
                integer(row["engagements"]),
                integer(row["shares"]),
                integer(row["saves"]),
                integer(row["follows"]),
                pct(row["eng_rate"]),
                decimal(row["editorial_score"], 1),
            ]
        )
    return table(["Conteudo", "Views", "Alcance", "Eng.", "Comp.", "Salvos", "Seg.", "Eng/alc.", "Score"], rows)


def bar_rows(df: pd.DataFrame, key: str, limit: int = 8, color: str = "#d7a536") -> str:
    data = df.sort_values(key, ascending=False).head(limit)
    max_value = data[key].max() or 1
    rows = []
    for _, row in data.iterrows():
        rows.append(
            f"<div class='bar-row'><span>{esc(row['title'])}</span><div><i style='width:{row[key] / max_value * 100:.1f}%;background:{color}'></i></div><b>{integer(row[key])}</b></div>"
        )
    return "".join(rows)


CSS = """
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=swap');
:root{--bg:#f7f0e6;--paper:#fffaf2;--ink:#15100b;--muted:#766b5f;--line:#e5d6bd;--gold:#c0922f;--gold2:#ffe28a;--green:#08875d;--blue:#1e50d8;--red:#ba2d24}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,Arial,sans-serif;font-size:14px;line-height:1.55}a{color:inherit;text-decoration:none}header{padding:68px 44px 48px;background:radial-gradient(circle at 82% 18%,rgba(255,226,138,.35),transparent 28%),linear-gradient(135deg,#0d0b08,#2b2115 58%,#744f22);color:white;position:relative;overflow:hidden}header:after{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:56px 56px;opacity:.45}header>*{position:relative;z-index:1}.shell{max-width:1260px;margin:0 auto}.tag{display:inline-block;background:var(--gold2);color:#120d08;border-radius:999px;font:900 10px/1 JetBrains Mono,monospace;letter-spacing:.16em;text-transform:uppercase;padding:8px 12px;margin-bottom:24px}h1{font-size:clamp(42px,7vw,86px);line-height:.9;letter-spacing:-.06em;margin:0 0 20px;max-width:980px}h1 span{color:var(--gold2)}.lead{max-width:960px;color:rgba(255,255,255,.75);font-size:18px;margin:0 0 28px}.kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.kpi{background:var(--paper);border:1px solid var(--line);border-top:4px solid var(--gold);border-radius:22px;padding:18px;min-height:126px;box-shadow:0 18px 50px rgba(35,22,8,.08)}header .kpi{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.18);backdrop-filter:blur(16px);box-shadow:none}.kpi.green{border-top-color:var(--green)}.kpi.blue{border-top-color:var(--blue)}.kpi.red{border-top-color:var(--red)}.kpi span{display:block;color:var(--muted);font:900 10px/1.2 JetBrains Mono,monospace;text-transform:uppercase;letter-spacing:.09em;margin-bottom:12px}header .kpi span{color:rgba(255,255,255,.58)}.kpi strong{display:block;font-size:30px;letter-spacing:-.045em;color:var(--ink)}header .kpi strong{color:var(--gold2)}.kpi small{color:var(--muted)}header .kpi small{color:rgba(255,255,255,.68)}main{max-width:1260px;margin:0 auto;padding:42px 24px}.section{margin:0 0 42px}.section-head{display:flex;gap:12px;align-items:flex-start;border-bottom:2px solid var(--line);padding-bottom:15px;margin-bottom:18px}.num{width:34px;height:34px;border-radius:11px;background:#15100b;color:white;display:grid;place-items:center;font:900 13px JetBrains Mono,monospace;flex:0 0 auto}h2{margin:0;font-size:26px;line-height:1.08;letter-spacing:-.04em}.sub{margin-top:5px;color:var(--muted);font-size:12px}.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.card{background:var(--paper);border:1px solid var(--line);border-radius:22px;padding:20px;box-shadow:0 12px 40px rgba(35,22,8,.06)}.card h3{margin:0 0 10px;font-size:19px;letter-spacing:-.03em}.card p{margin:0 0 12px;color:#4d443a}.callout{background:#15100b;color:rgba(255,255,255,.78);border-radius:22px;padding:20px}.callout b{color:var(--gold2)}.table-wrap{overflow:auto;border:1px solid var(--line);background:var(--paper);border-radius:18px}table{width:100%;min-width:980px;border-collapse:collapse}th{background:#15100b;color:rgba(255,255,255,.78);font:900 10px JetBrains Mono,monospace;text-transform:uppercase;letter-spacing:.08em;text-align:left;padding:11px}td{padding:12px;border-bottom:1px solid #eadbc4;vertical-align:top;color:#30271f}td small{display:block;color:var(--muted);font-size:10px;line-height:1.35;margin-top:4px}.bar-row{display:grid;grid-template-columns:minmax(220px,380px) 1fr 72px;gap:12px;align-items:center;margin:10px 0}.bar-row span{font-weight:800;font-size:12px}.bar-row div{height:12px;background:#ecdfcb;border-radius:999px;overflow:hidden}.bar-row i{display:block;height:100%;border-radius:999px}.bar-row b{text-align:right;font:900 12px JetBrains Mono,monospace}.pill{display:inline-flex;background:#fff1bd;border:1px solid #ead07d;color:#523606;border-radius:999px;font:900 10px JetBrains Mono,monospace;text-transform:uppercase;letter-spacing:.08em;padding:7px 10px}footer{background:#15100b;color:rgba(255,255,255,.55);text-align:center;padding:18px;font:700 11px JetBrains Mono,monospace}@media(max-width:900px){header{padding:48px 20px}.kpi-grid,.grid-2,.grid-3{grid-template-columns:1fr}.bar-row{grid-template-columns:1fr}main{padding:28px 14px}table{min-width:860px}}
"""


def render() -> str:
    df = load_data()
    totals = {col: df[col].sum() for col in ["views", "reach", "likes", "shares", "comments", "saves", "follows", "engagements"]}
    reels = df[df["post_type"].str.contains("Reel", case=False, na=False)]
    carousels = df[df["post_type"].str.contains("Carrossel", case=False, na=False)]
    avg_views = df["views"].mean()
    median_views = df["views"].median()
    best = df.sort_values("editorial_score", ascending=False).iloc[0]
    top3 = df.sort_values("editorial_score", ascending=False).head(3)
    top_share = df.sort_values("shares", ascending=False).iloc[0]
    top_save = df.sort_values("saves", ascending=False).iloc[0]
    top_follow = df.sort_values("follows", ascending=False).iloc[0]
    concentration_views = top3["views"].sum() / totals["views"] * 100
    concentration_follows = top3["follows"].sum() / totals["follows"] * 100

    type_rows = []
    for label, sub in [("Reels", reels), ("Carrosseis", carousels)]:
        type_rows.append(
            [
                label,
                integer(len(sub)),
                integer(sub["views"].sum()),
                integer(sub["reach"].sum()),
                integer(sub["engagements"].sum()),
                integer(sub["follows"].sum()),
                pct(sub["engagements"].sum() / sub["reach"].sum() * 100 if sub["reach"].sum() else None),
            ]
        )

    return f"""<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Relatorio de Conteudos Instagram - {esc(CLIENT_NAME)}</title>
  <style>{CSS}</style>
</head>
<body>
<header>
  <div class="shell">
    <div class="tag">Luminus Reports / Instagram Conteudos</div>
    <h1>{esc(CLIENT_NAME)} <span>conteudos</span></h1>
    <p class="lead">Relatorio organico do Instagram com leitura editorial: quais pecas puxaram alcance, quais geraram salvamentos/compartilhamentos, quais converteram em seguidores e que tipo de pauta merece virar repeticao.</p>
    <p style="font-family:JetBrains Mono,monospace;color:rgba(255,255,255,.62);text-transform:uppercase;letter-spacing:.08em">{esc(PERIOD)} · @{esc(df['username'].iloc[0])}</p>
    <div class="kpi-grid">
      {kpi("Publicacoes analisadas", integer(len(df)), f"{integer(len(reels))} reels · {integer(len(carousels))} carrossel")}
      {kpi("Visualizacoes", integer(totals["views"]), f"media {integer(avg_views)} · mediana {integer(median_views)}", "blue")}
      {kpi("Engajamentos", integer(totals["engagements"]), f"{pct(totals['engagements']/totals['reach']*100)} sobre alcance", "green")}
      {kpi("Seguidores gerados", integer(totals["follows"]), f"{pct(totals['follows']/totals['reach']*100)} sobre alcance", "green")}
    </div>
  </div>
</header>
<main>
  <section class="section">
    <div class="section-head"><div class="num">1</div><div><h2>Resumo editorial</h2><div class="sub">Conteudo organico precisa ser lido por distribuicao, profundidade e crescimento de audiencia.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>O top 3 carregou o mes</h3><p>Os 3 melhores conteudos por score editorial concentraram <b>{pct(concentration_views, 1)}</b> das visualizacoes e <b>{pct(concentration_follows, 1)}</b> dos seguidores gerados. Isso indica que a conta ja tem temas vencedores claros para repetir.</p></div>
      <div class="card"><h3>Salvamento e compartilhamento sao o sinal</h3><p>O periodo somou <b>{integer(totals['saves'])}</b> salvamentos e <b>{integer(totals['shares'])}</b> compartilhamentos. Para Rafael, esses sinais importam mais do que curtida porque mostram conteudo util, identitario ou de alto reconhecimento.</p></div>
      <div class="card"><h3>Carrossel nao e o motor principal</h3><p>Houve {integer(len(carousels))} carrossel no export. Ele trouxe alcance, mas a profundidade e crescimento vieram principalmente de reels com narrativa, identidade e rotina.</p></div>
    </div>
  </section>

  <section class="section">
    <div class="section-head"><div class="num">2</div><div><h2>Placar por formato</h2><div class="sub">Reels e carrosseis separados para entender funcao de cada formato.</div></div></div>
    {table(["Formato", "Qtd.", "Views", "Alcance", "Eng.", "Seguidores", "Eng/alcance"], type_rows)}
  </section>

  <section class="section">
    <div class="section-head"><div class="num">3</div><div><h2>Ranking geral de conteudos</h2><div class="sub">Score editorial pondera views, engajamentos, compartilhamentos, salvamentos e seguidores.</div></div></div>
    {posts_table(df, "editorial_score", 15)}
  </section>

  <section class="section">
    <div class="section-head"><div class="num">4</div><div><h2>Vencedores por sinal</h2><div class="sub">Cada metrica responde uma pergunta diferente.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>Mais alcance</h3><p><b>{esc(best['title'])}</b></p><p>{integer(best['views'])} views, {integer(best['reach'])} alcance, {integer(best['follows'])} seguidores e score {decimal(best['editorial_score'], 1)}.</p><a class="pill" href="{esc(best['url'])}" target="_blank" rel="noreferrer">Abrir post</a></div>
      <div class="card"><h3>Mais compartilhavel</h3><p><b>{esc(top_share['title'])}</b></p><p>{integer(top_share['shares'])} compartilhamentos e {pct(top_share['share_rate'])} de share/alcance.</p><a class="pill" href="{esc(top_share['url'])}" target="_blank" rel="noreferrer">Abrir post</a></div>
      <div class="card"><h3>Mais conversao em seguidor</h3><p><b>{esc(top_follow['title'])}</b></p><p>{integer(top_follow['follows'])} seguidores gerados e {pct(top_follow['follow_rate'])} de follow/alcance.</p><a class="pill" href="{esc(top_follow['url'])}" target="_blank" rel="noreferrer">Abrir post</a></div>
    </div>
  </section>

  <section class="section">
    <div class="section-head"><div class="num">5</div><div><h2>Mapas rapidos</h2><div class="sub">Visual para bater o olho nos motores de performance.</div></div></div>
    <div class="grid-2">
      <div class="card"><h3>Visualizacoes</h3>{bar_rows(df, "views", 8, "#1e50d8")}</div>
      <div class="card"><h3>Seguidores</h3>{bar_rows(df, "follows", 8, "#08875d")}</div>
      <div class="card"><h3>Salvamentos</h3>{bar_rows(df, "saves", 8, "#c0922f")}</div>
      <div class="card"><h3>Compartilhamentos</h3>{bar_rows(df, "shares", 8, "#7c3aed")}</div>
    </div>
  </section>

  <section class="section">
    <div class="section-head"><div class="num">6</div><div><h2>Leitura de pauta</h2><div class="sub">O que repetir, o que ajustar e como transformar os achados em calendario.</div></div></div>
    <div class="grid-3">
      <div class="card"><h3>Repetir: identidade + rotina</h3><p>Conteudos sobre identidade, padrao de comportamento, rotina e transformacao pessoal concentraram salvamentos, compartilhamentos e seguidores. Esse e o eixo mais forte para topo/meio de funil.</p></div>
      <div class="card"><h3>Repetir: frase direta</h3><p>Hooks como "Eu precisava te dizer" e "Alguem precisava dizer" funcionam porque entram como conversa direta, nao aula. O formato deve voltar em serie.</p></div>
      <div class="card"><h3>Ajustar: lifestyle solto</h3><p>Conteudos de viagem/cena pessoal podem dar alcance, mas precisam de ponte para a tese do perfil. Quando nao ha conexao com identidade, dinheiro, disciplina ou negocio, viram awareness fraco.</p></div>
    </div>
    <div class="callout" style="margin-top:16px"><b>Proxima rodada:</b> montar 3 trilhas fixas: (1) identidade/personagem, (2) dinheiro e performance de vida, (3) bastidor real de negocio. O objetivo nao e postar mais por postar; e repetir os formatos que geram salvamento, compartilhamento e seguidor.</div>
  </section>

  <section class="section">
    <div class="section-head"><div class="num">7</div><div><h2>Listas completas por metrica</h2><div class="sub">Para decisao de pauta e reaproveitamento.</div></div></div>
    <div class="card" style="margin-bottom:16px"><h3>Top por visualizacoes</h3>{posts_table(df, "views", 12)}</div>
    <div class="card" style="margin-bottom:16px"><h3>Top por salvamentos</h3>{posts_table(df, "saves", 12)}</div>
    <div class="card"><h3>Top por seguidores gerados</h3>{posts_table(df, "follows", 12)}</div>
  </section>
</main>
<footer>Relatorio gerado pela Luminus · Instagram Conteudos · {esc(CLIENT_NAME)} · {esc(PERIOD)}</footer>
</body>
</html>"""


def write_outputs() -> None:
    FONTES.mkdir(parents=True, exist_ok=True)
    shutil.copy2(SOURCE_FILE, FONTES / SOURCE_FILE.name)
    private_fontes = PRIVATE_DIR / "fontes"
    private_fontes.mkdir(parents=True, exist_ok=True)
    shutil.copy2(SOURCE_FILE, private_fontes / SOURCE_FILE.name)

    html_main = render()
    for directory in [PUBLIC_REPORT, PRIVATE_REPORT]:
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "index.html").write_text(html_main, encoding="utf-8")

    manifest = {
        "slug": SLUG,
        "client": CLIENT_NAME,
        "title": f"Relatorio de Conteudos Instagram - {CLIENT_NAME}",
        "period": PERIOD,
        "reportDate": REPORT_DATE,
        "primaryReport": "relatorio/index.html",
        "publication": {
            "status": "local",
            "domain": f"https://grupoluminus.com.br/r/{SLUG}",
            "suggestedDomain": f"https://grupoluminus.com.br/r/{SLUG}",
        },
        "notes": "Relatorio organico de conteudos do Instagram, separado de trafego pago.",
    }
    for directory in [PUBLIC_DIR, PRIVATE_DIR]:
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(PUBLIC_REPORT / "index.html")


if __name__ == "__main__":
    write_outputs()
