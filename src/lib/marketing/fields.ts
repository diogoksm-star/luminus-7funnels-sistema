// Helpers do modelo de metricas dinamicas.
// As metricas nao sao hardcodadas: vem das colunas da planilha (Stract/Meta).
// Cada coluna vira um "field" com key (header normalizado) + label (header original).

export type FieldDef = { key: string; label: string };

// Converte valor cru (string "20,98" ou numero) em number, igual ao parser do sync.
export function parseRawNumber(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value !== "string") return 0;
  const cleaned = value
    .replace(/R\$/gi, "")
    .replace(/%/g, "")
    .replace(/\s/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(",", ".");
  const parsed = Number(cleaned.replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

// Colunas que sao dimensao (nome/data/conjunto/anuncio), nao metrica selecionavel.
export function isMetricField(key: string): boolean {
  if (key.startsWith("inferred_")) return false;
  return !/^(campaign(_name)?|created_date|reporting_starts|date(_start)?|day|dia|data|ad_?set_name|adset_name|conjunto.*|ad_name|anuncio|criativo)$/.test(key);
}

// Metricas de razao/media (nao somam entre campanhas): CTR, CPC, CPM, CPL, frequencia, etc.
export function isRatioField(key: string): boolean {
  return /(ctr|cpc|cpm|cpl|_rate|taxa|frequenc|cost_per|custo_por|per_result|per_1000|per_click|per_action|per_lead)/.test(key);
}

export function fieldFormat(key: string): "currency" | "percent" | "number" {
  if (/(spend|_cost|cpc|cpm|cpl|amount|_value|budget|custo|gasto|investiment|receita|revenue)/.test(key)) return "currency";
  if (/(ctr|_rate|taxa|percent)/.test(key)) return "percent";
  return "number";
}

export function formatFieldValue(value: number, format: "currency" | "percent" | "number"): string {
  if (!Number.isFinite(value)) return "—";
  if (format === "currency") {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  }
  if (format === "percent") return `${value.toFixed(2)}%`;
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(value);
}

export function prettifyKey(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

// Agrega um field sobre varias linhas: razao = media das linhas com valor; resto = soma.
export function aggregateField(key: string, values: number[]): number {
  if (isRatioField(key)) {
    const nonZero = values.filter((v) => v !== 0);
    if (!nonZero.length) return 0;
    return nonZero.reduce((a, b) => a + b, 0) / nonZero.length;
  }
  return values.reduce((a, b) => a + b, 0);
}
