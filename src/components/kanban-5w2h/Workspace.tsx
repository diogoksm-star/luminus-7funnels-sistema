"use client";

import { useState, useTransition, useEffect } from "react";
import {
  Kanban,
  Layers,
  Plus,
  Search,
  Clock,
  AlertCircle,
  Sparkles,
  BarChart3,
} from "lucide-react";
import type { DeliveryItem } from "./types";
import { parseNote5W2H, SERVICE_MODULES } from "./types";
import { KanbanCard } from "./KanbanCard";
import { Matrix5W2H } from "./Matrix5W2H";
import { CardModal } from "./CardModal";
import { NewDeliveryModal } from "./NewDeliveryModal";
import { AIAssistantModal } from "./AIAssistantModal";

const columns = [
  { id: "A fazer", label: "A Fazer", color: "border-slate-500/30", badge: "bg-slate-500/10 text-slate-300" },
  { id: "Em producao", label: "Em Produção", color: "border-cyan-500/30", badge: "bg-cyan-500/10 text-cyan-300" },
  { id: "Revisao", label: "Revisão / QA", color: "border-amber-500/30", badge: "bg-amber-500/10 text-amber-300" },
  { id: "Aguardando cliente", label: "Aguardando Cliente", color: "border-orange-500/30", badge: "bg-orange-500/10 text-orange-300" },
  { id: "Entregue", label: "Concluído", color: "border-emerald-500/30", badge: "bg-emerald-500/10 text-emerald-300" },
];

export function Kanban5W2HWorkspace({
  initialDeliveries,
  clients,
  projects,
  onUpdateStatus,
  onSaveDelivery,
  onCreateDelivery,
  onDeleteDelivery,
}: {
  initialDeliveries: {
    id: string;
    clientId?: string | null;
    projectId?: string | null;
    title: string;
    project: string;
    client: string;
    type: string | null;
    owner: string;
    status: string;
    dueDate: string;
    risk: string;
    note: string | null;
  }[];
  clients: { id: string; name: string }[];
  projects: { id: string; name: string; client_id?: string | null }[];
  onUpdateStatus: (id: string, status: string) => Promise<void>;
  onSaveDelivery: (data: DeliveryItem) => Promise<void>;
  onCreateDelivery: (data: Partial<DeliveryItem>) => Promise<string>;
  onDeleteDelivery?: (id: string) => Promise<void>;
}) {
  const [view, setView] = useState<"kanban" | "5w2h">("kanban");
  const [search, setSearch] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("todos");
  const [moduleFilter, setModuleFilter] = useState("todos");
  const [cycleFilter, setCycleFilter] = useState("todos");
  const [riskFilter, setRiskFilter] = useState("todos");
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  // Transforma entregas brutas com o parser 5W2H
  const [deliveries, setDeliveries] = useState<DeliveryItem[]>(() =>
    initialDeliveries.map((d) => {
      const parsed = parseNote5W2H(d.note);
      return {
        id: d.id,
        clientId: d.clientId,
        projectId: d.projectId,
        title: d.title,
        project: d.project,
        client: d.client,
        type: d.type || "Implementação",
        owner: d.owner,
        status: d.status,
        dueDate: d.dueDate,
        risk: d.risk,
        module: parsed.module || "Mídia & Tráfego",
        cycle: parsed.cycle || "Semana 44",
        priority: parsed.priority || "Média",
        hypothesis: parsed.hypothesis,
        docs: parsed.docs,
        note: parsed.noteText,
        fiveWTwoH: parsed.fiveWTwoH,
      };
    })
  );

  const [activeCard, setActiveCard] = useState<DeliveryItem | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [, startTransition] = useTransition();

  // Atalhos de teclado (Keyboard Shortcuts)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignora se estiver digitando em campos de input ou textarea
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT") {
        return;
      }

      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        setIsNewModalOpen(true);
      } else if (e.key === "i" || e.key === "I") {
        e.preventDefault();
        setIsAIAssistantOpen(true);
      } else if (e.key === "1") {
        setView("kanban");
      } else if (e.key === "2") {
        setView("5w2h");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Filtros aplicados
  const filteredDeliveries = deliveries.filter((item) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.client.toLowerCase().includes(q) ||
      item.project.toLowerCase().includes(q) ||
      (item.fiveWTwoH?.why && item.fiveWTwoH.why.toLowerCase().includes(q));

    const matchesOwner =
      ownerFilter === "todos" ||
      (ownerFilter === "Diogo" && item.owner === "Diogo") ||
      (ownerFilter === "Rafa" && item.owner === "Rafa") ||
      (ownerFilter === "Outros" && item.owner !== "Diogo" && item.owner !== "Rafa");

    const matchesModule = moduleFilter === "todos" || item.module === moduleFilter;
    const matchesCycle = cycleFilter === "todos" || item.cycle === cycleFilter;

    const matchesRisk =
      riskFilter === "todos" ||
      (riskFilter === "urgente" && (item.risk === "Hoje" || item.risk === "Atrasado")) ||
      (riskFilter === "aguardando" && item.status === "Aguardando cliente");

    return matchesSearch && matchesOwner && matchesModule && matchesCycle && matchesRisk;
  });

  // Mover card entre colunas (Trello 1-click & Drag-and-Drop)
  const handleMoveCard = (itemOrId: DeliveryItem | string, targetStatus: string) => {
    const id = typeof itemOrId === "string" ? itemOrId : itemOrId.id;

    startTransition(async () => {
      try {
        await onUpdateStatus(id, targetStatus);
        setDeliveries((prev) => prev.map((d) => d.id === id ? { ...d, status: targetStatus } : d));
      } catch (err) {
        console.error("Falha ao atualizar status no servidor", err);
        alert("Não foi possível salvar a alteração.");
      }
    });
  };

  // Drag and Drop handlers
  const handleDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverColumn !== colId) {
      setDragOverColumn(colId);
    }
  };

  const handleDragLeave = (colId: string) => {
    if (dragOverColumn === colId) {
      setDragOverColumn(null);
    }
  };

  const handleDrop = (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    setDragOverColumn(null);
    const cardId = e.dataTransfer.getData("text/plain");
    if (cardId) {
      handleMoveCard(cardId, targetStatus);
    }
  };

  // Salvar card editado no modal
  const handleSaveCard = async (updated: DeliveryItem) => {
    await onSaveDelivery(updated);
    setDeliveries((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  // Criar nova entrega
  const handleCreateDelivery = async (created: Partial<DeliveryItem>) => {
    const tempId = `DEL-${Date.now()}`;
    const newItem: DeliveryItem = {
      id: tempId,
      clientId: created.clientId,
      projectId: created.projectId,
      title: created.title || "Nova Entrega",
      client: created.client || "Operação Interna",
      project: created.project || "Engenharia de Aquisição",
      type: created.type || "Implementação",
      owner: created.owner || "Diogo",
      status: created.status || "A fazer",
      dueDate: created.dueDate || "",
      risk: created.risk || "No prazo",
      module: created.module || "Criativos & Copy",
      cycle: created.cycle || "Semana 44",
      priority: created.priority || "Média",
      hypothesis: created.hypothesis,
      docs: created.docs,
      note: created.note || "",
      fiveWTwoH: created.fiveWTwoH,
    };

    const id = await onCreateDelivery(newItem);
    setDeliveries((prev) => [{ ...newItem, id }, ...prev]);
  };

  // Deletar card
  const handleDeleteCard = async (id: string) => {
    setDeliveries((prev) => prev.filter((d) => d.id !== id));
    setActiveCard(null);
    if (onDeleteDelivery) {
      await onDeleteDelivery(id);
    }
  };

  // Duplicar card
  const handleDuplicateCard = async (item: DeliveryItem) => {
    const tempId = `DEL-${Date.now()}`;
    const duplicated: DeliveryItem = {
      ...item,
      id: tempId,
      title: `${item.title} (Cópia)`,
      status: "A fazer",
    };
    const id = await onCreateDelivery(duplicated);
    setDeliveries((prev) => [{ ...duplicated, id }, ...prev]);
    setActiveCard(null);
  };

  // Estatísticas das Frentes (Plane Modules & 5W2H)
  const totalDeliveries = deliveries.length || 1;
  const completedDeliveries = deliveries.filter((d) => d.status === "Entregue").length;
  const progressPercent = Math.round((completedDeliveries / totalDeliveries) * 100);
  const engineeringGaps = deliveries.filter((d) => !d.fiveWTwoH?.how || !d.fiveWTwoH?.why).length;
  const hypothesesCount = deliveries.filter((d) => d.hypothesis?.problem || d.hypothesis?.status).length;
  const hasActiveFilters = Boolean(
    search ||
    ownerFilter !== "todos" ||
    moduleFilter !== "todos" ||
    cycleFilter !== "todos" ||
    riskFilter !== "todos"
  );

  const handleResetFilters = () => {
    setSearch("");
    setOwnerFilter("todos");
    setModuleFilter("todos");
    setCycleFilter("todos");
    setRiskFilter("todos");
  };

  return (
    <div className="space-y-6">
      {/* BARRA SUPERIOR MASTER: Alternador de Visão + Filtros Rápidos */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#0e131d]/90 p-3.5 shadow-2xl backdrop-blur-2xl">
        {/* Toggle Modo Trello (Kanban) vs Modo Engenharia (5W2H) */}
        <div className="flex items-center rounded-2xl border border-white/10 bg-black/40 p-1">
          <button
            type="button"
            onClick={() => setView("kanban")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              view === "kanban"
                ? "bg-[var(--gold)] text-black shadow-lg"
                : "text-[var(--muted)] hover:text-white"
            }`}
          >
            <Kanban size={15} />
            Quadro Kanban (Trello)
            <kbd className="ml-1 rounded bg-black/20 px-1.5 py-0.2 text-[9px] font-mono">1</kbd>
          </button>
          <button
            type="button"
            onClick={() => setView("5w2h")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              view === "5w2h"
                ? "bg-[var(--gold)] text-black shadow-lg"
                : "text-[var(--muted)] hover:text-white"
            }`}
          >
            <Layers size={15} />
            Matriz 5W2H (Engenharia Rafa)
            <kbd className="ml-1 rounded bg-black/20 px-1.5 py-0.2 text-[9px] font-mono">2</kbd>
          </button>
        </div>

        {/* Filtros Rápidos por Responsável (Diogo / Rafa) */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--faint)] mr-1">
            Dono:
          </span>
          {[
            { id: "todos", label: "Todos" },
            { id: "Diogo", label: "Diogo" },
            { id: "Rafa", label: "Rafa" },
            { id: "Outros", label: "Equipe / IA" },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setOwnerFilter(btn.id)}
              className={`rounded-full px-3 py-1.5 font-bold transition text-xs ${
                ownerFilter === btn.id
                  ? "bg-white/15 text-white border border-white/20"
                  : "text-[var(--muted)] hover:text-white hover:bg-white/5"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Botões de Ação Superior (IA Assistant + Nova Entrega) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAIAssistantOpen(true)}
            className="flex items-center gap-2 rounded-2xl border border-[var(--gold)]/40 bg-[var(--gold)]/10 px-4 py-2.5 text-xs font-bold text-[var(--gold-light)] hover:bg-[var(--gold)]/20 transition shadow-lg"
          >
            <Sparkles size={15} />
            IA 5W2H
            <kbd className="rounded bg-black/30 px-1.5 py-0.5 text-[9px] font-mono text-[var(--gold)]">I</kbd>
          </button>

          <button
            type="button"
            onClick={() => setIsNewModalOpen(true)}
            className="flex items-center gap-2 rounded-2xl bg-[var(--gold)] px-5 py-2.5 text-xs font-bold text-black shadow-[0_0_20px_rgba(201,162,39,0.25)] hover:scale-[1.02] active:scale-95 transition"
          >
            <Plus size={16} />
            Nova Entrega
            <kbd className="rounded bg-black/20 px-1.5 py-0.5 text-[10px] font-mono">N</kbd>
          </button>
        </div>
      </div>

      {/* PAINEL DE FRENTES & CICLOS (ESTILO PLANE MODULES & CYCLES) */}
      <div className="rounded-3xl border border-white/10 bg-[#121824]/60 p-4 shadow-xl backdrop-blur-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs border-b border-white/5 pb-3">
          <div className="flex items-center gap-2.5">
            <BarChart3 size={15} className="text-[var(--gold)]" />
            <span className="font-bold text-white uppercase tracking-wider text-[11px]">
              Frentes Operacionais (Plane Modules)
            </span>
            <span className="text-xs text-[var(--muted)]">
              • {completedDeliveries}/{deliveries.length} concluídas ({progressPercent}%)
            </span>
            {engineeringGaps > 0 && (
              <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                ⚠️ {engineeringGaps} sem DoD
              </span>
            )}
            {hypothesesCount > 0 && (
              <span className="rounded-full bg-blue-500/15 border border-blue-500/30 px-2 py-0.5 text-[10px] font-bold text-blue-300">
                💡 {hypothesesCount} hipóteses
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase text-[var(--faint)]">Ciclo:</span>
            <select
              value={cycleFilter}
              onChange={(e) => setCycleFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-white outline-none"
            >
              <option value="todos">Todos os Ciclos</option>
              <option value="Semana 44">Semana 44 (Atual)</option>
              <option value="Semana 45">Semana 45</option>
            </select>
          </div>
        </div>

        {/* Pílulas de Módulos / Frentes */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setModuleFilter("todos")}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              moduleFilter === "todos"
                ? "bg-[var(--gold)] text-black font-bold"
                : "bg-white/5 text-[var(--muted)] hover:text-white"
            }`}
          >
            Todas as Frentes ({deliveries.length})
          </button>
          {SERVICE_MODULES.map((m) => {
            const count = deliveries.filter((d) => d.module === m).length;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setModuleFilter(m)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition border ${
                  moduleFilter === m
                    ? "border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold-light)] font-bold"
                    : "border-white/5 bg-white/[0.02] text-[var(--muted)] hover:text-white"
                }`}
              >
                {m} {count > 0 && <span className="opacity-60 text-[10px]">({count})</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* BARRA SECUNDÁRIA: Busca e Filtros de Risco */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/5 bg-black/20 p-2.5">
        <div className="flex h-9 min-w-64 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 text-xs text-[var(--muted)]">
          <Search size={14} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por tarefa, cliente, módulo ou tese..."
            className="w-full bg-transparent text-xs text-white outline-none placeholder:text-[var(--faint)]"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setRiskFilter(riskFilter === "urgente" ? "todos" : "urgente")}
            className={`rounded-xl border px-3 py-1.5 font-bold transition flex items-center gap-1.5 ${
              riskFilter === "urgente"
                ? "border-amber-500/50 bg-amber-500/20 text-amber-300"
                : "border-white/10 text-[var(--muted)] hover:text-white"
            }`}
          >
            <Clock size={13} />
            Críticos / Hoje
          </button>

          <button
            type="button"
            onClick={() => setRiskFilter(riskFilter === "aguardando" ? "todos" : "aguardando")}
            className={`rounded-xl border px-3 py-1.5 font-bold transition flex items-center gap-1.5 ${
              riskFilter === "aguardando"
                ? "border-orange-500/50 bg-orange-500/20 text-orange-300"
                : "border-white/10 text-[var(--muted)] hover:text-white"
            }`}
          >
            <AlertCircle size={13} />
            Aguardando Cliente
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-xl border border-white/10 px-3 py-1.5 font-bold transition text-xs text-rose-300 hover:bg-rose-500/10"
            >
              Limpar Filtros
            </button>
          )}
        </div>
      </div>

      {/* CONTEÚDO PRINCIPAL: MODO TRELLO (KANBAN) vs MODO 5W2H (ENGENHARIA) */}
      {view === "kanban" ? (
        <div className="grid grid-cols-5 gap-4 max-2xl:grid-cols-3 max-xl:grid-cols-2 max-md:grid-cols-1 items-start">
          {columns.map((col, colIdx) => {
            const colItems = filteredDeliveries.filter((d) => d.status === col.id);
            const prevCol = colIdx > 0 ? columns[colIdx - 1].id : undefined;
            const nextCol = colIdx < columns.length - 1 ? columns[colIdx + 1].id : undefined;
            const isOverThisCol = dragOverColumn === col.id;

            return (
              <div
                key={col.id}
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDragLeave={() => handleDragLeave(col.id)}
                onDrop={(e) => handleDrop(e, col.id)}
                className={`flex flex-col rounded-3xl border p-3.5 shadow-xl backdrop-blur-xl min-h-[500px] transition-all duration-200 ${
                  isOverThisCol
                    ? "border-[var(--gold)] bg-[#141b27] ring-2 ring-[var(--gold)]/30 scale-[1.01]"
                    : "border-white/10 bg-[#0e131d]/70"
                }`}
              >
                {/* Header da Coluna */}
                <div className={`flex items-center justify-between border-b pb-3 mb-3 ${col.color}`}>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs uppercase tracking-wider text-white">
                      {col.label}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${col.badge}`}>
                      {colItems.length}
                    </span>
                  </div>
                </div>

                {/* Lista de Cards da Coluna */}
                <div className="space-y-3 flex-1 overflow-y-auto max-h-[75vh] pr-1">
                  {colItems.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-xs text-[var(--faint)]">
                      {isOverThisCol ? "Solte o cartão aqui..." : "Nenhuma tarefa nesta etapa"}
                    </div>
                  ) : (
                    colItems.map((item) => (
                      <KanbanCard
                        key={item.id}
                        item={item}
                        onOpenModal={(card) => setActiveCard(card)}
                        onMove={(it, target) => handleMoveCard(it.id, target)}
                        prevStatus={prevCol}
                        nextStatus={nextCol}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* MODO 5W2H: MATRIZ DE ENGENHARIA (RAFA) */
        <Matrix5W2H
          items={filteredDeliveries}
          onOpenModal={(card) => setActiveCard(card)}
          onUpdateStatus={(id, status) => handleMoveCard(id, status)}
        />
      )}

      {/* Modal de Detalhes / Edição 5W2H */}
      {activeCard && (
        <CardModal
          item={activeCard}
          onClose={() => setActiveCard(null)}
          onSave={handleSaveCard}
          onDelete={onDeleteDelivery ? handleDeleteCard : undefined}
          onDuplicate={handleDuplicateCard}
        />
      )}

      {/* Modal de Criação Rápida */}
      {isNewModalOpen && (
        <NewDeliveryModal
          clients={clients}
          projects={projects}
          onClose={() => setIsNewModalOpen(false)}
          onCreate={handleCreateDelivery}
        />
      )}

      {/* Assistente de IA 5W2H */}
      <AIAssistantModal
        isOpen={isAIAssistantOpen}
        onClose={() => setIsAIAssistantOpen(false)}
        onDeliveryCreated={handleCreateDelivery}
        clients={clients}
      />
    </div>
  );
}
