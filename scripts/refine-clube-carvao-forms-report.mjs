import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const reportRoots = [
  path.resolve(process.cwd(), "Relatorio/clientes/clube-carvao/2026-06-01/relatorio"),
  path.resolve(process.cwd(), "../Relatorio/clientes/clube-carvao/2026-06-01/relatorio"),
].filter((root, index, all) => existsSync(root) && all.indexOf(root) === index);

function backlinkStyles() {
  return `
.report-back-section{margin:0 0 24px;}
.report-back-card{display:flex;align-items:center;justify-content:space-between;gap:18px;background:var(--white,#fff);border:1px solid var(--g200,#E2E2DA);border-radius:16px;padding:15px 17px;box-shadow:0 12px 34px rgba(0,0,0,.06);}
.report-back-eyebrow{font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--g500,#6A6A60);margin-bottom:3px;}
.report-back-title{font-size:14px;font-weight:900;color:var(--charcoal,#1A1A18);}
.report-back-link{display:inline-flex;align-items:center;justify-content:center;border-radius:999px;background:var(--charcoal,#1A1A18);color:var(--gold-light,#E8D5A3);font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.08em;padding:9px 13px;text-decoration:none;white-space:nowrap;}
@media(max-width:620px){.report-back-card{align-items:flex-start;flex-direction:column}.report-back-link{width:100%}}`;
}

function backlinkSection() {
  return `<section class="report-back-section" data-luminus-report-back="principal">
  <div class="report-back-card">
    <div>
      <div class="report-back-eyebrow">Relatorio complementar</div>
      <div class="report-back-title">Criativos, publicos e Forms Nativos</div>
    </div>
    <a class="report-back-link" href="./index.html">Voltar ao principal</a>
  </div>
</section>`;
}

function refineHtml(filePath) {
  let html = readFileSync(filePath, "utf8");

  html = html
    .replace("<title>Clube Carvão · Forms Nativos + UTMs + Leads</title>", "<title>Clube Carvão · Criativos + Publicos + Forms</title>")
    .replace("Forms Nativos · UTMs · Clube Carvão", "Criativos · Publicos · Forms Nativos")
    .replace("<h1>Clube Carvão — <span>Forms Nativos</span></h1>", "<h1>Clube Carvão — <span>Criativos e Publicos</span></h1>")
    .replace("Análise de leads via Forms Nativos do Meta · 14/04/2026 – 01/06/2026 · Foco em UTMs e qualidade de lead", "Leitura dos Forms Nativos do Meta · 14/04/2026 – 01/06/2026 · Foco em criativos, publicos e metadados nativos")
    .replace(/<!-- ═══════════════ TAB NAV ═══════════════ -->\s*<div class="tab-nav">[\s\S]*?<\/div>\s*/g, "")
    .replace('<div id="tab-analise" class="tab-pane active">', '<div id="tab-analise">')
    .replace(/<\/div><!-- \/tab-analise -->\s*<!-- ═══════════════ TAB 2: LEADS CRM ═══════════════ -->[\s\S]*?<\/div><!-- \/tab-leads -->/g, "</div><!-- /tab-analise -->");

  html = html
    .replace(/140 leads qualificados/g, "140 leads capturados")
    .replace(/qualidade de lead/g, "criativos, publicos e sinais declarados")
    .replace(/qualidade de leads/g, "criativos, publicos e sinais declarados")
    .replace(/Qualidade dos Leads — Respostas do Formulário/g, "Sinais Declarados no Formulario")
    .replace(/Respostas às 5 perguntas qualificadoras/g, "Dados declarados para triagem manual pelo time")
    .replace(/UTM × Qualidade — o que cada campanha e criativo está atraindo/g, "Criativo x Publico x sinais declarados")
    .replace(/Cruzamentos Estratégicos/g, "Cruzamentos de Criativo e Publico")
    .replace(/Próximos passos baseados na análise de UTMs e qualidade de leads/g, "Proximos passos baseados em criativos, publicos e metadados nativos")
    .replace(/Score de qualidade:/g, "Sinal declarado:")
    .replace(/Prioridade de Atendimento — Score de Lead por UTM/g, "Sinais para Triagem Manual — Perfil por UTM")
    .replace(/Score<\/th>/g, "Sinal</th>")
    .replace(/Qualificado/g, "Validado")
    .replace(/Desqualif\./g, "Descartar");

  html = html
    .replace(/<section class="report-back-section" data-luminus-report-back="principal">[\s\S]*?<\/section>\s*/g, "")
    .replace(/\.report-back-section\{[\s\S]*?@media\(max-width:620px\)\{\.report-back-card\{align-items:flex-start;flex-direction:column\}\.report-back-link\{width:100%\}\}/g, "");

  if (!html.includes(".report-back-section{")) {
    html = html.replace("</style>", `${backlinkStyles()}\n</style>`);
  }

  html = html.replace(/(<div class="container">\s*)/i, `$1\n${backlinkSection()}\n`);
  writeFileSync(filePath, html);
}

for (const root of reportRoots) {
  refineHtml(path.join(root, "forms-utm.html"));
}

console.log(`Refined Clube Carvao Forms report in ${reportRoots.length} report roots.`);
