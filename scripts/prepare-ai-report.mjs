import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .map((arg) => {
      const [key, ...value] = arg.replace(/^--/, "").split("=");
      return [key, value.join("=")];
    })
    .filter(([key]) => key),
);

function required(name) {
  const value = args[name];
  if (!value) {
    throw new Error(`Missing --${name}=...`);
  }
  return value;
}

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .flatMap((name) => {
      const file = path.join(dir, name);
      const stats = statSync(file);
      if (stats.isDirectory()) return walk(file);
      return [{
        name,
        absolutePath: file,
        relativePath: path.relative(dir, file),
        sizeKb: Math.round(stats.size / 102.4) / 10,
      }];
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

const clientName = required("cliente");
const reportDate = required("data");
const period = required("periodo");
const clientSlug = args["cliente-slug"] || slugify(clientName);
const periodSlug = args["periodo-slug"] || reportDate;
const reportSlug = args.slug || `${clientSlug}-${periodSlug}`;
const title = args.titulo || `Relatorio ${clientName} - ${reportDate}`;

const privateRoot = path.resolve(process.cwd(), "../Relatorio/clientes", clientSlug, periodSlug);
const deployRoot = path.resolve(process.cwd(), "Relatorio/clientes", clientSlug, periodSlug);
const privateSources = path.join(privateRoot, "fontes");
const privateReport = path.join(privateRoot, "relatorio");
const deployReport = path.join(deployRoot, "relatorio");

for (const dir of [privateSources, privateReport, deployReport]) {
  mkdirSync(dir, { recursive: true });
}

const manifest = {
  slug: reportSlug,
  client: clientName,
  title,
  period,
  reportDate,
  primaryReport: "relatorio/index.html",
  publication: {
    status: "interno",
    domain: "",
    suggestedDomain: `${reportSlug}.luminus.app`,
  },
  notes: "Relatorio gerado pela IA Luminus a partir dos arquivos brutos em fontes/.",
};

writeFileSync(path.join(privateRoot, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
writeFileSync(path.join(deployRoot, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

const sourceFiles = walk(privateSources);
const sourceList = sourceFiles.length
  ? sourceFiles.map((file) => `- \`${file.name}\` (${file.sizeKb} KB)`).join("\n")
  : "- Nenhuma fonte encontrada ainda. Coloque CSV/XLS/XLSX em `fontes/` antes de pedir a geracao.";

const briefing = `# Briefing IA - Geracao de Relatorio Luminus

## Cliente

- Cliente: ${clientName}
- Slug do cliente: ${clientSlug}
- Periodo: ${period}
- Data do relatorio: ${reportDate}
- Slug publico: ${reportSlug}
- URL final esperada: /r/${reportSlug}

## Pastas

- Fontes privadas: \`${path.relative(process.cwd(), privateSources).replaceAll("\\", "/")}\`
- Relatorio privado: \`${path.relative(process.cwd(), privateReport).replaceAll("\\", "/")}\`
- Pacote publicavel: \`${path.relative(process.cwd(), deployReport).replaceAll("\\", "/")}\`

## Fontes disponiveis

${sourceList}

## Como a IA deve gerar

1. Ler todos os arquivos em \`fontes/\`.
2. Identificar campanhas, conjuntos, anuncios/criativos, investimento, leads/resultados, CTR, CPC, CPM, frequencia e demais metricas disponiveis.
3. Quando houver Forms/Respondi, gerar tambem leitura de respostas por criativo, publico, campanha e perguntas relevantes.
4. Quando houver invoice/cobrancas, separar:
   - gasto de performance do gerenciador
   - cobranca real paga
   - diferenca entre gerenciador e cobranca
   - erros/falhas de pagamento quando existirem
5. Gerar \`relatorio/index.html\` como HTML unico, responsivo e pronto para iframe.
6. Se houver Forms ou outra visao complementar, gerar HTML adicional em \`relatorio/\`, por exemplo \`forms-utm.html\`.
7. Copiar os HTMLs finais para a pasta publicavel em \`sistema/Relatorio/clientes/${clientSlug}/${periodSlug}/relatorio/\`.

## Padrao do relatorio

- Linguagem: consultiva, direta e operacional.
- Visual: Luminus Reports, limpo, premium e legivel.
- Nao inventar numeros.
- Separar claramente fato, leitura e recomendacao.
- Foco em:
  - resumo executivo
  - KPIs principais
  - campanhas
  - publicos/conjuntos
  - criativos/anuncios
  - leads/forms quando existirem
  - proximos passos

## Comando de validacao apos gerar

\`\`\`powershell
npm run lint
npm run build
\`\`\`
`;

writeFileSync(path.join(privateRoot, "briefing-ia.md"), briefing);

console.log(`Prepared AI report workspace:
- Private: ${privateRoot}
- Deploy:  ${deployRoot}
- Slug:    ${reportSlug}
- URL:     /r/${reportSlug}
`);
