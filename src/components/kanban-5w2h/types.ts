export type ServiceModule =
  | "Mídia & Tráfego"
  | "Criativos & Copy"
  | "Landing Pages & Dev"
  | "Tracking & Atribuição"
  | "Automação & CRM"
  | "Infoproduto & L.U.M.E."
  | "BI & Relatórios";

export const SERVICE_MODULES: ServiceModule[] = [
  "Mídia & Tráfego",
  "Criativos & Copy",
  "Landing Pages & Dev",
  "Tracking & Atribuição",
  "Automação & CRM",
  "Infoproduto & L.U.M.E.",
  "BI & Relatórios",
];

export type FiveWTwoH = {
  what?: string;      // O que será feito (escopo da entrega)
  why?: string;       // Por que será feito (justificativa / tese de aquisição)
  where?: string;     // Onde será feito (canal / landing page / CRM / tracking)
  when?: string;      // Quando será feito (prazos / sprint)
  who?: string;       // Quem é o responsável (Diogo, Rafa, IA, Marketing)
  how?: string;       // Como será executado (processo / checklist / SOP)
  howMuch?: string;   // Quanto custará / tempo estimado (horas ou esforço)
};

export type DeliveryItem = {
  id: string;
  clientId?: string | null;
  projectId?: string | null;
  title: string;
  project: string;
  client: string;
  type: string;
  owner: string;
  status: string;
  dueDate: string;
  risk: string;
  module?: ServiceModule | string;
  cycle?: string;
  priority?: "Alta" | "Média" | "Baixa";
  hypothesis?: {
    problem?: string;
    solution?: string;
    testMetric?: string;
    status?: "Em Validação" | "Validada" | "Invalidada";
  };
  docs?: string;      // Pages do Plane: Documentação rica Markdown acoplada
  note: string;
  fiveWTwoH?: FiveWTwoH;
};

export function parseNote5W2H(rawNote: string | null | undefined): {
  noteText: string;
  fiveWTwoH: FiveWTwoH;
  module?: string;
  cycle?: string;
  priority?: "Alta" | "Média" | "Baixa";
  hypothesis?: {
    problem?: string;
    solution?: string;
    testMetric?: string;
    status?: "Em Validação" | "Validada" | "Invalidada";
  };
  docs?: string;
} {
  if (!rawNote) {
    return { noteText: "", fiveWTwoH: {} };
  }

  // Se já estiver salvo como JSON estruturado:
  if (rawNote.trim().startsWith("{") && (rawNote.includes('"what"') || rawNote.includes('"fiveWTwoH"') || rawNote.includes('"noteText"'))) {
    try {
      const parsed = JSON.parse(rawNote);
      return {
        noteText: parsed.noteText || "",
        module: parsed.module,
        cycle: parsed.cycle,
        priority: parsed.priority,
        hypothesis: parsed.hypothesis,
        docs: parsed.docs,
        fiveWTwoH: {
          what: parsed.what || parsed.fiveWTwoH?.what || "",
          why: parsed.why || parsed.fiveWTwoH?.why || "",
          where: parsed.where || parsed.fiveWTwoH?.where || "",
          when: parsed.when || parsed.fiveWTwoH?.when || "",
          who: parsed.who || parsed.fiveWTwoH?.who || "",
          how: parsed.how || parsed.fiveWTwoH?.how || "",
          howMuch: parsed.howMuch || parsed.fiveWTwoH?.howMuch || "",
        },
      };
    } catch {
      // continua para fallback texto
    }
  }

  // Tenta extrair blocos [5W2H] se houver formato chave-valor
  const fiveWTwoH: FiveWTwoH = {};
  const whatMatch = rawNote.match(/WHAT:\s*([^\n]+)/i);
  const whyMatch = rawNote.match(/WHY:\s*([^\n]+)/i);
  const whereMatch = rawNote.match(/WHERE:\s*([^\n]+)/i);
  const whenMatch = rawNote.match(/WHEN:\s*([^\n]+)/i);
  const whoMatch = rawNote.match(/WHO:\s*([^\n]+)/i);
  const howMatch = rawNote.match(/HOW:\s*([^\n]+)/i);
  const howMuchMatch = rawNote.match(/HOW_MUCH:\s*([^\n]+)/i);

  if (whatMatch) fiveWTwoH.what = whatMatch[1].trim();
  if (whyMatch) fiveWTwoH.why = whyMatch[1].trim();
  if (whereMatch) fiveWTwoH.where = whereMatch[1].trim();
  if (whenMatch) fiveWTwoH.when = whenMatch[1].trim();
  if (whoMatch) fiveWTwoH.who = whoMatch[1].trim();
  if (howMatch) fiveWTwoH.how = howMatch[1].trim();
  if (howMuchMatch) fiveWTwoH.howMuch = howMuchMatch[1].trim();

  // Limpa o texto da nota pura removendo as tags
  const cleanNote = rawNote
    .replace(/\[5W2H\]/gi, "")
    .replace(/(WHAT|WHY|WHERE|WHEN|WHO|HOW|HOW_MUCH):[^\n]+/gi, "")
    .trim();

  return { noteText: cleanNote || rawNote, fiveWTwoH };
}

export function serializeNote5W2H(
  noteText: string,
  fiveWTwoH: FiveWTwoH,
  extra?: {
    module?: string;
    cycle?: string;
    priority?: "Alta" | "Média" | "Baixa";
    hypothesis?: {
      problem?: string;
      solution?: string;
      testMetric?: string;
      status?: "Em Validação" | "Validada" | "Invalidada";
    };
    docs?: string;
  }
): string {
  const has5W2H = Object.values(fiveWTwoH).some((v) => Boolean(v && v.trim()));
  const hasExtra = Boolean(
    extra?.module || extra?.cycle || extra?.priority || extra?.docs ||
    (extra?.hypothesis && (extra.hypothesis.problem || extra.hypothesis.solution || extra.hypothesis.testMetric || extra.hypothesis.status))
  );

  if (!has5W2H && !hasExtra) {
    return noteText.trim();
  }

  return JSON.stringify({
    noteText: noteText.trim(),
    ...fiveWTwoH,
    ...extra,
  });
}
