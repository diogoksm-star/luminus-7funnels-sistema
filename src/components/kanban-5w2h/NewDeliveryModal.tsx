"use client";

import { useState } from "react";
import { X, Plus, Layers } from "lucide-react";
import { serializeNote5W2H, SERVICE_MODULES } from "./types";
import type { DeliveryItem, FiveWTwoH, ServiceModule } from "./types";

export function NewDeliveryModal({
  clients,
  projects,
  onClose,
  onCreate,
}: {
  clients: { id: string; name: string }[];
  projects: { id: string; name: string; client_id?: string | null }[];
  onClose: () => void;
  onCreate: (item: Partial<DeliveryItem>) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [clientId, setClientId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [owner, setOwner] = useState("Diogo");
  const [module, setModule] = useState<ServiceModule>("Criativos & Copy");
  const [cycle, setCycle] = useState("Semana 44");
  const [dueDate, setDueDate] = useState("");
  const [type] = useState("Implementação");
  const [why, setWhy] = useState("");
  const [whereLoc, setWhereLoc] = useState("");
  const [how, setHow] = useState("");
  const [howMuch] = useState("");
  const [show5W2H, setShow5W2H] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert("Por favor, informe o título da entrega.");
      return;
    }

    setIsSubmitting(true);
    try {
      const fiveWTwoH: FiveWTwoH = {
        what: title,
        why: why.trim(),
        where: whereLoc.trim(),
        when: dueDate.trim(),
        who: owner,
        how: how.trim(),
        howMuch: howMuch.trim(),
      };

      const selectedClient = clients.find((c) => c.id === clientId)?.name || "Operação Interna";
      const selectedProject = projects.find((p) => p.id === projectId)?.name || "Engenharia de Aquisição";

      const serializedNote = serializeNote5W2H("", fiveWTwoH, {
        module,
        cycle,
        priority: "Média",
      });

      await onCreate({
        title,
        clientId: clientId || null,
        projectId: projectId || null,
        client: selectedClient,
        project: selectedProject,
        owner,
        module,
        cycle,
        status: "A fazer",
        risk: "No prazo",
        dueDate: dueDate || "A definir",
        type,
        note: serializedNote,
        fiveWTwoH,
      });

      onClose();
    } catch (err) {
      console.error(err);
      alert("Erro ao criar entrega.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-3xl border border-white/10 bg-[#0c1017] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 bg-[#101622]/80">
          <div className="flex items-center gap-2.5">
            <span className="flex size-2 rounded-full bg-[var(--gold)]" />
            <h2 className="text-base font-bold text-white">Criar Nova Entrega / Tarefa</h2>
          </div>
          <button
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[var(--muted)] hover:bg-white/10 hover:text-white transition"
          >
            <X size={16} />
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          <label className="block text-xs text-white">
            Cliente
            <select value={clientId} onChange={(e) => { setClientId(e.target.value); setProjectId(""); }} className="block w-full bg-black p-2">
              <option value="">Operação interna</option>
              {clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
            </select>
          </label>
          <label className="block text-xs text-white">
            Projeto
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="block w-full bg-black p-2">
              <option value="">Sem projeto</option>
              {projects.filter((project) => !clientId || project.client_id === clientId).map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
            </select>
          </label>
          <div>
            <label className="block text-xs font-bold text-white mb-1.5">
              Título da Entrega (O que precisa ser feito) *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Subir 5 criativos de dor no Meta Ads"
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder:text-[var(--faint)] outline-none focus:border-[var(--gold)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
            <div>
              <label className="block text-[11px] font-bold text-[var(--muted)] mb-1">
                Frente / Módulo
              </label>
              <select
                value={module}
                onChange={(e) => setModule(e.target.value as ServiceModule)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[var(--gold)]"
              >
                {SERVICE_MODULES.map((m) => (
                  <option key={m} value={m} className="bg-[#121824]">
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--muted)] mb-1">
                Responsável (Who)
              </label>
              <select
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[var(--gold)]"
              >
                {["Diogo", "Rafa", "Marketing", "IA", "Produção"].map((o) => (
                  <option key={o} value={o} className="bg-[#121824]">
                    {o}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--muted)] mb-1">
                Ciclo / Sprint
              </label>
              <input
                type="text"
                value={cycle}
                onChange={(e) => setCycle(e.target.value)}
                placeholder="Semana 44"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[var(--gold)]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--muted)] mb-1">
                Prazo / Data Limite (When)
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                placeholder="Ex: Hoje, 31 Out"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[var(--gold)]"
              />
            </div>
          </div>

          {/* Toggle para Abrir Seção de Engenharia 5W2H */}
          <div className="pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setShow5W2H(!show5W2H)}
              className="flex items-center gap-2 text-xs font-bold text-[var(--gold)] hover:text-white transition"
            >
              <Layers size={14} />
              {show5W2H ? "Ocultar Rigor 5W2H (Opcional)" : "+ Adicionar Detalhes 5W2H (Why, How, Where)"}
            </button>
          </div>

          {show5W2H && (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-black/30 p-4 animate-in fade-in text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[var(--muted)] mb-1">
                  WHY (Por que fazer? Justificativa / Tese)
                </label>
                <textarea
                  rows={2}
                  value={why}
                  onChange={(e) => setWhy(e.target.value)}
                  placeholder="Ex: Baixar o CAC em 30% testando formato carrossel."
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-[var(--faint)] outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--muted)] mb-1">
                  WHERE (Onde será rodado?)
                </label>
                <input
                  type="text"
                  value={whereLoc}
                  onChange={(e) => setWhereLoc(e.target.value)}
                  placeholder="Ex: Meta Ads, Netlify, CRM..."
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-[var(--faint)] outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--muted)] mb-1">
                  HOW (Como será feito? Critério de Aceite)
                </label>
                <textarea
                  rows={2}
                  value={how}
                  onChange={(e) => setHow(e.target.value)}
                  placeholder="Ex: 5 artes 1080x1350 + copy com gancho em 3s."
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-[var(--faint)] outline-none"
                />
              </div>
            </div>
          )}

          {/* Botões */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-bold text-[var(--muted)] hover:text-white transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 rounded-xl bg-[var(--gold)] px-6 py-2.5 text-xs font-bold text-black shadow-lg hover:brightness-110 active:scale-95 transition disabled:opacity-50"
            >
              <Plus size={15} />
              {isSubmitting ? "Criando..." : "Criar Entrega"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
