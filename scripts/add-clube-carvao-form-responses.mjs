import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const reportRoots = [
  path.resolve(process.cwd(), "Relatorio/clientes/clube-carvao/2026-06-01/relatorio"),
  path.resolve(process.cwd(), "../Relatorio/clientes/clube-carvao/2026-06-01/relatorio"),
].filter((root, index, all) => existsSync(root) && all.indexOf(root) === index);

const section7Marker =
  "<!-- ═══════════════ SEÇÃO 7: CRUZAMENTOS ESTRATÉGICOS ═══════════════ -->";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function short(value, max = 84) {
  const text = String(value ?? "");
  return text.length > max ? `${text.slice(0, max - 1)}...` : text;
}

function responseStyles() {
  return `
.responses-section{margin-bottom:44px;}
.responses-note{background:var(--bbg,#EFF6FF);border-left:3px solid var(--blue,#3B82F6);border-radius:8px;padding:11px 14px;margin-bottom:14px;color:#1E40AF;font-size:12px;line-height:1.55;}
.responses-table-wrap{overflow-x:auto;border-radius:11px;border:1px solid var(--g200,#E2E2DA);background:var(--white,#fff);box-shadow:0 1px 3px rgba(0,0,0,.05);}
.responses-table{width:100%;border-collapse:collapse;font-size:11px;min-width:1180px;}
.responses-table th{background:var(--charcoal,#1A1A18);color:rgba(255,255,255,.78);font-size:10px;font-weight:800;text-align:left;padding:9px 10px;letter-spacing:.5px;text-transform:uppercase;white-space:nowrap;}
.responses-table td{padding:8px 10px;border-bottom:1px solid var(--g100,#F0F0EC);vertical-align:top;color:var(--g700,#3A3A30);}
.responses-table tr:nth-child(even) td{background:rgba(248,248,246,.6);}
.responses-table tr:hover td{background:var(--g50,#F8F8F6);}
.response-name{font-weight:800;color:var(--charcoal,#1A1A18);white-space:nowrap;}
.response-meta{font-size:10px;color:var(--g500,#6A6A60);}
.response-wa{color:var(--green,#10B981);font-weight:800;text-decoration:none;white-space:nowrap;}
.response-pill{display:inline-block;border-radius:999px;background:var(--g100,#F0F0EC);padding:2px 7px;font-size:10px;font-weight:800;color:var(--g700,#3A3A30);white-space:nowrap;}
.response-creative{min-width:190px;}
.response-public{min-width:160px;}`;
}

function parseLeads(html) {
  const match = html.match(/const RAW_LEADS =(\[[\s\S]*?\]);/);
  if (!match) return [];
  return JSON.parse(match[1]);
}

function buildResponsesSection(leads) {
  const rows = leads
    .map((lead) => `<tr>
      <td><div class="response-name">${escapeHtml(lead.nome)}</div><div class="response-meta">${escapeHtml(lead.date)} · ${escapeHtml(String(lead.platform).toUpperCase())}</div></td>
      <td><a class="response-wa" href="https://wa.me/${escapeHtml(lead.phone_wa)}" target="_blank" rel="noreferrer">${escapeHtml(lead.telefone)}</a><div class="response-meta">${escapeHtml(lead.email)}</div></td>
      <td>${escapeHtml(short(lead.campanha, 72))}</td>
      <td class="response-public">${escapeHtml(short(lead.adset, 64))}</td>
      <td class="response-creative">${escapeHtml(short(lead.criativo, 88))}</td>
      <td><span class="response-pill">${escapeHtml(lead.investimento)}</span></td>
      <td>${escapeHtml(lead.convidados)}</td>
      <td>${escapeHtml(lead.local)}</td>
      <td>${escapeHtml(lead.gastro)}</td>
      <td>${escapeHtml(lead.conhece)}</td>
    </tr>`)
    .join("\n");

  return `<section class="section responses-section" data-luminus-form-responses="native-forms">
  <div class="section-header">
    <div class="section-icon">📋</div>
    <div><div class="section-title">Respostas dos Forms Nativos</div><div class="section-sub">${leads.length} leads capturados · leitura para triagem manual, sem classificação automática</div></div>
  </div>
  <div class="responses-note"><strong>Uso correto:</strong> esta tabela mostra as respostas declaradas e a origem por campanha, público e criativo. A decisão de lead bom/ruim continua sendo feita manualmente pelo time.</div>
  <div class="responses-table-wrap">
    <table class="responses-table">
      <thead>
        <tr>
          <th>Lead</th>
          <th>Contato</th>
          <th>Campanha</th>
          <th>Público</th>
          <th>Criativo</th>
          <th>Investimento</th>
          <th>Convidados</th>
          <th>Local</th>
          <th>Gastronomia</th>
          <th>Conhece</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  </div>
</section>`;
}

function removePreviousResponsesSection(html) {
  return html
    .replace(/<section class="section responses-section" data-luminus-form-responses="native-forms">[\s\S]*?<\/section>\s*/g, "")
    .replace(/<div class="section responses-section" data-luminus-form-responses="native-forms">[\s\S]*?(?=<!-- ═══════════════ SEÇÃO 7: CRUZAMENTOS ESTRATÉGICOS ═══════════════ -->)/g, "")
    .replace(/\.responses-section\{[\s\S]*?\.response-public\{min-width:160px;\}/g, "");
}

function updateReport(filePath) {
  let html = readFileSync(filePath, "utf8");
  const leads = parseLeads(html);
  if (!leads.length) throw new Error(`RAW_LEADS not found in ${filePath}`);

  html = removePreviousResponsesSection(html);

  if (!html.includes(".responses-section{")) {
    html = html.replace("</style>", `${responseStyles()}\n</style>`);
  }

  if (!html.includes(section7Marker)) {
    throw new Error(`Section marker not found in ${filePath}`);
  }

  html = html.replace(section7Marker, `${buildResponsesSection(leads)}\n\n${section7Marker}`);

  writeFileSync(filePath, html);
}

for (const root of reportRoots) {
  updateReport(path.join(root, "forms-utm.html"));
}

console.log(`Added visible Forms responses to ${reportRoots.length} reports.`);
