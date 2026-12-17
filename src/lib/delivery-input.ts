const statuses: Record<string, string> = {
  "A fazer": "todo", "Em producao": "in_progress", "Em produção": "in_progress",
  Revisao: "review", Revisão: "review", "Aguardando cliente": "waiting_client", Entregue: "done",
};
const risks: Record<string, string> = {
  Hoje: "today", "No prazo": "on_track", "Aguardando cliente": "waiting_client", Atrasado: "late",
};

export function deliveryStatus(value: string) {
  const result = statuses[value];
  if (!result) throw new Error("Status de entrega inválido.");
  return result;
}

export function deliveryRisk(value: string) {
  const result = risks[value];
  if (!result) throw new Error("Risco de entrega inválido.");
  return result;
}

export function deliveryDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value) {
    throw new Error("Informe uma data válida no formato AAAA-MM-DD.");
  }
  return value;
}
