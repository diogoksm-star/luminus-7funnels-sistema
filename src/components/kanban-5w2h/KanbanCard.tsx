"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Layers,
  Clock,
  FileText,
  Lightbulb,
  GripVertical,
} from "lucide-react";
import type { DeliveryItem } from "./types";

const ownerStyles: Record<string, string> = {
  Diogo: "border-[var(--gold)]/40 bg-[var(--gold)]/10 text-[var(--gold-light)]",
  Rafa: "border-cyan-500/40 bg-cyan-500/10 text-cyan-300",
  Marketing: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  IA: "border-purple-500/40 bg-purple-500/10 text-purple-300",
  Produção: "border-blue-500/40 bg-blue-500/10 text-blue-300",
};

const riskStyles: Record<string, string> = {
  Hoje: "border-[var(--gold)]/40 bg-[var(--gold)]/15 text-[var(--gold-light)] font-bold animate-pulse",
  Atrasado: "border-rose-500/40 bg-rose-500/15 text-rose-300 font-bold",
  "Aguardando cliente": "border-amber-500/40 bg-amber-500/15 text-amber-300",
  "No prazo": "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
};

const moduleColors: Record<string, string> = {
  "Mídia & Tráfego": "bg-blue-500/15 text-blue-300 border-blue-500/30",
  "Criativos & Copy": "bg-amber-500/15 text-amber-300 border-amber-500/30",
  "Landing Pages & Dev": "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  "Tracking & Atribuição": "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  "Automação & CRM": "bg-purple-500/15 text-purple-300 border-purple-500/30",
  "Infoproduto & L.U.M.E.": "bg-rose-500/15 text-rose-300 border-rose-500/30",
  "BI & Relatórios": "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
};

export function KanbanCard({
  item,
  onOpenModal,
  onMove,
  prevStatus,
  nextStatus,
}: {
  item: DeliveryItem;
  onOpenModal: (item: DeliveryItem) => void;
  onMove: (item: DeliveryItem, targetStatus: string) => void;
  prevStatus?: string;
  nextStatus?: string;
}) {
  const [isDragging, setIsDragging] = useState(false);

  const has5W2H = Boolean(
    item.fiveWTwoH?.why || item.fiveWTwoH?.where || item.fiveWTwoH?.how
  );
  const hasDocs = Boolean(item.docs && item.docs.trim().length > 0);
  const hasHypothesis = Boolean(item.hypothesis?.problem || item.hypothesis?.solution);

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("text/plain", item.id);
    e.dataTransfer.effectAllowed = "move";
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => onOpenModal(item)}
      className={`group relative cursor-pointer rounded-2xl border bg-[#121824]/90 p-4 shadow-lg backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:border-[var(--gold)]/50 hover:shadow-[0_8px_24px_rgba(201,162,39,0.12)] ${
        isDragging
          ? "opacity-40 scale-95 border-[var(--gold)] rotate-1"
          : "border-white/10"
      }`}
    >
      {/* Topo do Card: Cliente/Projeto & Badges */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 truncate max-w-[150px]">
          <GripVertical size={12} className="text-white/20 group-hover:text-white/60 transition" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--faint)] truncate">
            {item.client}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {item.module && (
            <span
              className={`rounded px-1.5 py-0.5 text-[9px] font-semibold border ${
                moduleColors[item.module] || "bg-white/10 text-white/70 border-white/10"
              }`}
            >
              {item.module.split(" ")[0]}
            </span>
          )}
          {has5W2H && (
            <span
              title="Estruturado com método 5W2H"
              className="inline-flex items-center gap-0.5 rounded border border-[var(--gold)]/30 bg-[var(--gold)]/10 px-1 py-0.5 text-[9px] font-bold text-[var(--gold)]"
            >
              <Layers size={9} />
              5W2H
            </span>
          )}
        </div>
      </div>

      {/* Título da Tarefa */}
      <h3 className="text-sm font-semibold text-white group-hover:text-[var(--gold-light)] transition-colors leading-snug mb-2.5">
        {item.title}
      </h3>

      {/* 5W2H Resumo (se houver 'why') */}
      {item.fiveWTwoH?.why && (
        <div className="mb-3 rounded-lg border border-white/5 bg-black/25 px-2.5 py-1.5 text-[11px] text-[var(--muted)] line-clamp-2">
          <strong className="text-[10px] uppercase text-amber-400/80 mr-1">Why:</strong>
          {item.fiveWTwoH.why}
        </div>
      )}

      {/* Indicadores de Docs, Hipóteses e Estimativa */}
      {(hasDocs || hasHypothesis || item.cycle || item.fiveWTwoH?.howMuch) && (
        <div className="flex flex-wrap items-center gap-1.5 mb-2.5 text-[10px]">
          {item.cycle && (
            <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[var(--faint)]">
              {item.cycle}
            </span>
          )}
          {hasDocs && (
            <span className="inline-flex items-center gap-1 rounded bg-blue-500/10 px-1.5 py-0.5 text-blue-400 border border-blue-500/20 font-medium">
              <FileText size={10} /> Docs
            </span>
          )}
          {hasHypothesis && (
            <span
              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 border font-medium ${
                item.hypothesis?.status === "Validada"
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                  : item.hypothesis?.status === "Invalidada"
                  ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                  : "bg-amber-500/15 text-amber-300 border-amber-500/30"
              }`}
            >
              <Lightbulb size={10} />
              {item.hypothesis?.status || "Hipótese"}
            </span>
          )}
          {item.fiveWTwoH?.howMuch && (
            <span className="inline-flex items-center gap-0.5 text-[var(--faint)] bg-white/[0.04] px-1.5 py-0.5 rounded">
              <Clock size={10} />
              {item.fiveWTwoH.howMuch}
            </span>
          )}
        </div>
      )}

      {/* Metadados: Responsável e Prazo */}
      <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-white/5">
        <div className="flex items-center gap-1.5">
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
              ownerStyles[item.owner] || "border-white/10 text-white/70"
            }`}
          >
            {item.owner}
          </span>
          {item.priority === "Alta" && (
            <span className="rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 px-1 py-0.2 text-[9px] font-bold">
              Alta
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {item.risk && item.risk !== "No prazo" && (
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] ${
                riskStyles[item.risk] || ""
              }`}
            >
              {item.risk}
            </span>
          )}
          {item.dueDate && (
            <span className="flex items-center gap-1 text-[11px] text-[var(--muted)]">
              <Calendar size={11} />
              {item.dueDate}
            </span>
          )}
        </div>
      </div>

      {/* Botões de Ação Rápida de Coluna (Hover 1-Click Trello) */}
      <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
        {prevStatus ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMove(item, prevStatus);
            }}
            className="flex items-center gap-1 text-[10px] font-bold text-[var(--muted)] hover:text-white px-2 py-1 rounded bg-white/5 hover:bg-white/10 transition"
          >
            <ArrowLeft size={10} />
            Voltar
          </button>
        ) : <div />}

        {nextStatus ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMove(item, nextStatus);
            }}
            className="flex items-center gap-1 text-[10px] font-bold text-[var(--gold)] hover:brightness-125 px-2 py-1 rounded bg-[var(--gold)]/10 hover:bg-[var(--gold)]/20 transition"
          >
            Avançar
            <ArrowRight size={10} />
          </button>
        ) : <div />}
      </div>
    </div>
  );
}
