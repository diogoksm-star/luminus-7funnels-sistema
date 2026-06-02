import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import path from "node:path";

const invoicePath = "C:/Users/diogo/Downloads/2026-05-01 a 2026-06-01_Invoice_Summary.csv";
const reportRoots = [
  path.resolve(process.cwd(), "Relatorio/clientes/clube-carvao/2026-06-01"),
  path.resolve(process.cwd(), "../Relatorio/clientes/clube-carvao/2026-06-01"),
].filter((root, index, all) => existsSync(root) && all.indexOf(root) === index);

const managerSpend = 5603.13;

function parseCsvLine(line) {
  const values = [];
  let current = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === "\"" && quoted && next === "\"") {
      current += "\"";
      index += 1;
    } else if (char === "\"") {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      values.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  values.push(current);
  return values;
}

function parseBRL(value) {
  return Number(value.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", "."));
}

function cleanPaymentMethod(value) {
  const digits = value.match(/\d{4}/)?.[0];
  if (/mastercard/i.test(value)) return `MasterCard final ${digits ?? "0119"}`;
  if (/visa/i.test(value)) return `Visa final ${digits ?? "9092"}`;
  return value.replace(/[^\w\s-]/g, " ").replace(/\s+/g, " ").trim();
}

function formatBRL(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value).replace(/\u00a0/g, " ");
}

function parseInvoice() {
  const text = readFileSync(invoicePath, "utf8");
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const headerIndex = lines.findIndex((line) => line.startsWith("Data,ID da transação"));
  const transactions = [];
  let declaredTotal = null;

  for (const line of lines.slice(headerIndex + 1)) {
    const columns = parseCsvLine(line);
    if (columns[2] === "Valor total cobrado") {
      declaredTotal = parseBRL(columns[3]);
      continue;
    }

    if (/^\d{2}\/\d{2}\/\d{4}$/.test(columns[0] ?? "")) {
      transactions.push({
        date: columns[0],
        transactionId: columns[1],
        paymentMethod: cleanPaymentMethod(columns[2]),
        amount: parseBRL(columns[3]),
        currency: columns[4],
        status: "Pago",
      });
    }
  }

  const paidTotal = transactions.reduce((sum, transaction) => sum + transaction.amount, 0);

  return {
    period: "01/05/2026 a 01/06/2026",
    transactions,
    paidTotal,
    declaredTotal: declaredTotal ?? paidTotal,
  };
}

function buildStyles() {
  return `
.billing-section{margin:0 0 36px;}
.forms-link-section{margin:0 0 28px;}
.forms-link-card{display:flex;align-items:center;justify-content:space-between;gap:18px;background:linear-gradient(135deg,var(--charcoal,#1A1A18),var(--charcoal2,#2C2C25));color:#fff;border-radius:18px;padding:18px 20px;box-shadow:0 18px 45px rgba(0,0,0,.14);}
.forms-link-eyebrow{font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--gold-light,#E8D5A3);margin-bottom:4px;}
.forms-link-title{font-size:16px;font-weight:900;margin-bottom:2px;}
.forms-link-sub{font-size:12px;color:rgba(255,255,255,.66);}
.forms-link-button{display:inline-flex;align-items:center;justify-content:center;border-radius:999px;background:var(--gold,#C9A84C);color:var(--charcoal,#1A1A18);font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.08em;padding:10px 14px;text-decoration:none;white-space:nowrap;}
.billing-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:14px;}
.billing-card{background:var(--white,#fff);border:1px solid var(--border,#E5E5E5);border-radius:18px;padding:17px;box-shadow:0 14px 40px rgba(0,0,0,.06);}
.billing-card.billing-real{border-color:rgba(16,185,129,.38);box-shadow:0 16px 50px rgba(16,185,129,.12);}
.billing-label{font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--g500,#737373);margin-bottom:9px;}
.billing-value{font-size:23px;font-weight:900;color:var(--black,#0A0A0A);letter-spacing:-.03em;}
.billing-real .billing-value{color:var(--green,#10B981);}
.billing-table{width:100%;border-collapse:collapse;background:var(--white,#fff);border:1px solid var(--border,#E5E5E5);border-radius:16px;overflow:hidden;box-shadow:0 12px 32px rgba(0,0,0,.05);}
.billing-table th{background:var(--g50,#F8F8F8);}
.billing-pill{display:inline-flex;border-radius:999px;padding:3px 9px;background:var(--gbg,#ECFDF5);color:var(--green,#10B981);font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;}
.billing-note{margin-top:12px;border-radius:14px;background:rgba(59,130,246,.08);border:1px solid rgba(59,130,246,.18);padding:12px 14px;color:var(--g700,#404040);font-size:12px;line-height:1.55;}
@media(max-width:900px){.billing-grid{grid-template-columns:1fr 1fr}.billing-value{font-size:21px}}
@media(max-width:620px){.billing-grid{grid-template-columns:1fr}.forms-link-card{align-items:flex-start;flex-direction:column}.forms-link-button{width:100%}}`;
}

function buildFormsLinkSection() {
  return `<section class="section forms-link-section" data-luminus-forms-link="forms-utm">
  <div class="forms-link-card">
    <div>
      <div class="forms-link-eyebrow">Relatório complementar</div>
      <div class="forms-link-title">Forms Nativos / UTM / Leads</div>
      <div class="forms-link-sub">Análise separada dos formulários, metadados nativos do Meta e qualidade de lead.</div>
    </div>
    <a class="forms-link-button" href="./forms-utm.html">Abrir Forms</a>
  </div>
</section>`;
}

function buildSection(invoice) {
  const differenceVsManager = invoice.declaredTotal - managerSpend;

  const rows = invoice.transactions
    .map((transaction) => `<tr>
      <td>${transaction.date}</td>
      <td>${transaction.transactionId}</td>
      <td>${transaction.paymentMethod}</td>
      <td class="td-r">${formatBRL(transaction.amount)}</td>
      <td class="td-c"><span class="billing-pill">${transaction.status}</span></td>
    </tr>`)
    .join("\n");

  return `<section class="section billing-section" data-luminus-billing-reconciliation="meta-invoice">
  <div class="section-header">
    <div class="section-icon">💳</div>
    <div><div class="section-title">Conciliação de Cobrança Meta</div><div class="section-sub">Invoice Summary ${invoice.period} · valores financeiros cobrados pela Meta</div></div>
  </div>
  <div class="billing-grid">
    <div class="billing-card">
      <div class="billing-label">Gerenciador sem imposto</div>
      <div class="billing-value">${formatBRL(managerSpend)}</div>
    </div>
    <div class="billing-card billing-real">
      <div class="billing-label">Total cobrado pago</div>
      <div class="billing-value">${formatBRL(invoice.declaredTotal)}</div>
    </div>
    <div class="billing-card">
      <div class="billing-label">Diferença vs gerenciador</div>
      <div class="billing-value">${formatBRL(differenceVsManager)}</div>
    </div>
    <div class="billing-card">
      <div class="billing-label">Cobranças com erro</div>
      <div class="billing-value">${formatBRL(0)}</div>
    </div>
  </div>
  <table class="billing-table">
    <thead><tr><th>Data</th><th>ID da transação</th><th>Forma de pagamento</th><th class="td-r">Valor</th><th class="td-c">Status</th></tr></thead>
    <tbody>${rows}
      <tr><td colspan="3"><strong>Valor total cobrado</strong></td><td class="td-r"><strong>${formatBRL(invoice.declaredTotal)}</strong></td><td class="td-c"><span class="billing-pill">Pago</span></td></tr>
    </tbody>
  </table>
  <div class="billing-note"><strong>Leitura:</strong> o gasto do Gerenciador (${formatBRL(managerSpend)}) mede entrega/performance; a cobrança paga (${formatBRL(invoice.declaredTotal)}) mede caixa/fatura. A diferença de ${formatBRL(differenceVsManager)} pode vir de ciclo de cobrança, período 01/05 a 01/06 versus relatório 02/05 a 31/05, tributos reais da fatura e campanhas complementares de Forms Nativos/Native Ads. Neste CSV enviado não há linhas de cobrança com erro, apenas transações pagas.</div>
</section>`;
}

function updateHtml(reportPath, invoice) {
  let html = readFileSync(reportPath, "utf8");

  html = html
    .replace(/<section class="section tax-section" data-luminus-meta-tax="12\.15">[\s\S]*?<\/section>\s*/g, "")
    .replace(/\.tax-section\{[\s\S]*?@media\(max-width:800px\)\{\.tax-grid\{grid-template-columns:1fr\}\.tax-value\{font-size:24px\}\}/g, "")
    .replace(/<section class="section forms-link-section" data-luminus-forms-link="forms-utm">[\s\S]*?<\/section>\s*/g, "")
    .replace(/<section class="section billing-section" data-luminus-billing-reconciliation="meta-invoice">[\s\S]*?<\/section>\s*/g, "")
    .replace(/\.billing-section\{[\s\S]*?@media\(max-width:620px\)\{\.billing-grid\{grid-template-columns:1fr\}\.forms-link-card\{align-items:flex-start;flex-direction:column\}\.forms-link-button\{width:100%\}\}/g, "");

  if (!html.includes(".billing-section{")) {
    html = html.replace("</style>", `${buildStyles()}\n</style>`);
  }

  if (html.includes("</section>\n<!--")) {
    html = html.replace(/(<div class="container">\s*)/i, `$1\n${buildFormsLinkSection()}\n${buildSection(invoice)}\n`);
  } else {
    html = html.replace(/(<div class="container">\s*)/i, `$1\n${buildFormsLinkSection()}\n${buildSection(invoice)}\n`);
  }

  writeFileSync(reportPath, html);
}

function updateManifest(manifestPath, invoice) {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  delete manifest.tax;
  manifest.billing = {
    provider: "Meta Ads",
    source: "2026-05-01 a 2026-06-01_Invoice_Summary.csv",
    period: invoice.period,
    managerSpend,
    paidTotal: Number(invoice.declaredTotal.toFixed(2)),
    differenceVsManager: Number((invoice.declaredTotal - managerSpend).toFixed(2)),
    failedTotal: 0,
    transactions: invoice.transactions.map((transaction) => ({
      ...transaction,
      amount: Number(transaction.amount.toFixed(2)),
    })),
    note: "Billing measures paid invoice/cash flow. Ads Manager spend measures delivery/performance.",
  };
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
}

const invoice = parseInvoice();

for (const root of reportRoots) {
  const reportPath = path.join(root, "relatorio/index.html");
  const manifestPath = path.join(root, "manifest.json");
  updateHtml(reportPath, invoice);
  updateManifest(manifestPath, invoice);

  const sourcesDir = path.join(root, "fontes");
  if (existsSync(sourcesDir)) {
    const target = path.join(sourcesDir, "meta-invoice-summary-2026-05-01-a-2026-06-01.csv");
    mkdirSync(sourcesDir, { recursive: true });
    copyFileSync(invoicePath, target);
  }
}

console.log(`Applied Clube Carvao billing reconciliation: ${formatBRL(invoice.declaredTotal)} paid across ${invoice.transactions.length} transactions.`);
