import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const META_TAX_RATE = 0.1215;
const META_TAX_LABEL = "PIS/COFINS 9,25% + ISS 2,9%";
const TAX_MARKER = "data-luminus-meta-tax";

const roots = [
  path.resolve(process.cwd(), "Relatorio"),
  path.resolve(process.cwd(), "..", "Relatorio"),
].filter((root, index, all) => existsSync(root) && all.indexOf(root) === index);

function walk(dir, predicate, files = []) {
  for (const item of readdirSync(dir)) {
    const fullPath = path.join(dir, item);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      walk(fullPath, predicate, files);
    } else if (predicate(fullPath)) {
      files.push(fullPath);
    }
  }

  return files;
}

function parseBRL(value) {
  const normalized = value
    .replace(/[^\d,.-]/g, "")
    .replace(/\./g, "")
    .replace(",", ".");
  return Number(normalized);
}

function formatBRL(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value).replace(/\u00a0/g, " ");
}

function extractSpend(html) {
  const totalMatch = html.match(/Investimento Total[\s\S]{0,180}?(R\$\s*[\d.]+,\d{2})/i);
  if (totalMatch) {
    return parseBRL(totalMatch[1]);
  }

  const campaignSpendMatches = [...html.matchAll(/class=["'][^"']*camp-spend[^"']*["'][^>]*>\s*(R\$\s*[\d.]+,\d{2})/gi)];
  const uniqueValues = new Set(campaignSpendMatches.map((match) => match[1]));
  const summed = [...uniqueValues].reduce((total, value) => total + parseBRL(value), 0);

  return summed > 0 ? summed : null;
}

function buildTaxStyles() {
  return `
.tax-section{margin:0 0 32px;}
.tax-eyebrow{font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--gold,#B8860B);margin-bottom:8px;}
.tax-title{font-size:22px;font-weight:900;color:var(--black,#0A0A0A);margin:0 0 6px;}
.tax-sub{font-size:13px;color:var(--g600,#525252);margin:0 0 18px;line-height:1.5;}
.tax-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;}
.tax-card{background:var(--white,#FFFFFF);border:1px solid var(--border,#E5E5E5);border-radius:18px;padding:18px;box-shadow:0 14px 40px rgba(0,0,0,.06);}
.tax-card.tax-total{border-color:rgba(184,134,11,.35);box-shadow:0 16px 50px rgba(184,134,11,.12);}
.tax-label{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--g500,#737373);margin-bottom:10px;}
.tax-value{font-size:26px;font-weight:900;color:var(--black,#0A0A0A);letter-spacing:-.03em;}
.tax-card.tax-total .tax-value{color:var(--gold-dark,#8B6508);}
.tax-note{margin-top:12px;border-radius:14px;background:rgba(184,134,11,.08);border:1px solid rgba(184,134,11,.18);padding:12px 14px;color:var(--g700,#404040);font-size:12px;line-height:1.55;}
@media(max-width:800px){.tax-grid{grid-template-columns:1fr}.tax-value{font-size:24px}}`;
}

function buildTaxSection(spendWithoutTax) {
  const estimatedTax = spendWithoutTax * META_TAX_RATE;
  const spendWithTax = spendWithoutTax + estimatedTax;

  return `<section class="section tax-section" ${TAX_MARKER}="12.15">
  <div class="tax-eyebrow">Tributacao Meta Ads Brasil</div>
  <h2 class="tax-title">Investimento com e sem imposto</h2>
  <p class="tax-sub">Camada operacional para leitura financeira do trafego pago. O gasto principal segue como valor de midia sem imposto; abaixo fica o impacto estimado da taxa informada.</p>
  <div class="tax-grid">
    <div class="tax-card">
      <div class="tax-label">Gasto sem imposto</div>
      <div class="tax-value">${formatBRL(spendWithoutTax)}</div>
    </div>
    <div class="tax-card">
      <div class="tax-label">Imposto estimado 12,15%</div>
      <div class="tax-value">${formatBRL(estimatedTax)}</div>
    </div>
    <div class="tax-card tax-total">
      <div class="tax-label">Gasto com imposto</div>
      <div class="tax-value">${formatBRL(spendWithTax)}</div>
    </div>
  </div>
  <div class="tax-note">Calculo aplicado: gasto com imposto = gasto de midia x 1,1215. Composicao usada: ${META_TAX_LABEL}. Conferir sempre com a cobranca/fatura oficial da conta de anuncios.</div>
</section>`;
}

function injectTaxIntoHtml(filePath) {
  const html = readFileSync(filePath, "utf8");

  if (/forms|utm|leads|respondi/i.test(path.basename(filePath)) || !/Meta Ads|Facebook|Instagram|Investimento Total/i.test(html)) {
    return false;
  }

  const spendWithoutTax = extractSpend(html);
  if (!spendWithoutTax) {
    return false;
  }

  let updated = html
    .replace(new RegExp(`<section class=["']section tax-section["'] ${TAX_MARKER}=["']12\\.15["']>[\\s\\S]*?<\\/section>\\s*`, "i"), "")
    .replace(/\.tax-section\{[\s\S]*?@media\(max-width:800px\)\{\.tax-grid\{grid-template-columns:1fr\}\.tax-value\{font-size:24px\}\}/, "");

  if (!updated.includes(".tax-section{")) {
    updated = updated.replace("</style>", `${buildTaxStyles()}\n</style>`);
  }

  if (/<div class=["']container["']>\s*/i.test(updated)) {
    updated = updated.replace(/(<div class=["']container["']>\s*)/i, `$1\n${buildTaxSection(spendWithoutTax)}\n`);
  } else {
    updated = updated.replace("<body>", `<body>\n${buildTaxSection(spendWithoutTax)}\n`);
  }

  writeFileSync(filePath, updated);
  return true;
}

function updateManifest(filePath) {
  const manifest = JSON.parse(readFileSync(filePath, "utf8"));
  manifest.tax = {
    provider: "Meta Ads Brasil",
    rate: META_TAX_RATE,
    components: {
      pisCofins: 0.0925,
      iss: 0.029,
    },
    label: META_TAX_LABEL,
    calculation: "spend_with_tax = spend_without_tax * 1.1215",
  };
  writeFileSync(filePath, `${JSON.stringify(manifest, null, 2)}\n`);
  return true;
}

let htmlCount = 0;
let manifestCount = 0;

for (const root of roots) {
  const htmlFiles = walk(root, (filePath) => filePath.endsWith(".html"));
  const manifestFiles = walk(root, (filePath) => path.basename(filePath) === "manifest.json");

  for (const filePath of htmlFiles) {
    if (injectTaxIntoHtml(filePath)) {
      htmlCount += 1;
    }
  }

  for (const filePath of manifestFiles) {
    if (updateManifest(filePath)) {
      manifestCount += 1;
    }
  }
}

console.log(`Meta tax applied to ${htmlCount} report HTML files and ${manifestCount} manifests.`);
