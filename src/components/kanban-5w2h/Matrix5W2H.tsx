"use client";

import { useState } from "react";
import {
  Layers,
  AlertTriangle,
} from "lucide-react";
import type { DeliveryItem } from "./types";

const ownerPill: Record<string, string> = {
  Diogo: "bg-[var(--gold)]/10 text-[var(--gold-light)] border-[var(--gold)]/30",
  Rafa: "bg-cyan-500/10 text-cyan-300 border-cyan-500/30",
  Marketing: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  IA: "bg-purple-500/10 text-purple-300 border-purple-500/30",
  Produção: "bg-blue-500/10 text-blue-300 border-blue-500/30",
};

const statusColors: Record<string, string> = {
  "A fazer": "text-slate-300 border-slate-500/40 bg-slate-500/20",
  "Em producao": "text-cyan-300 border-cyan-500/40 bg-cyan-500/20",
  "Revisao": "text-amber-300 border-amber-500/40 bg-amber-500/20",
  "Aguardando cliente": "text-orange-300 border-orange-500/40 bg-orange-500/20",
  "Entregue": "text-emerald-300 border-emerald-500/40 bg-emerald-500/20",
};

const statusList = ["A fazer", "Em producao", "Revisao", "Aguardando cliente", "Entregue"];

export function Matrix5W2H({
  items,
  onOpenModal,
  onUpdateStatus,
}: {
  items: DeliveryItem[];
  onOpenModal: (item: DeliveryItem) => void;
  onUpdateStatus?: (id: string, status: string) => void;
}) {
  const [filterIncompleteOnly, setFilterIncompleteOnly] = useState(false);

  const displayedItems = filterIncompleteOnly
    ? items.filter((item) => {
        const w = item.fiveWTwoH;
        return !w?.how || !w?.why || !w?.where || !w?.when;
      })
    : items;

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-12 text-center text-sm text-[var(--muted)]">
        Nenhuma entrega encontrada para o filtro selecionado.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Barra de Auditoria de Engenharia (Rafa) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121824]/60 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <Layers size={14} className="text-[var(--gold)]" />
          <span className="font-bold text-white uppercase tracking-wider text-[11px]">
            Auditoria 5W2H de Engenharia
          </span>
          <span className="text-[var(--muted)]">
            • {displayedItems.length} entregas monitoradas
          </span>
        </div>

        <button
          type="button"
          onClick={() => setFilterIncompleteOnly(!filterIncompleteOnly)}
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-1 font-bold transition text-xs ${
            filterIncompleteOnly
              ? "border-amber-500 bg-amber-500/20 text-amber-300"
              : "border-white/10 bg-white/5 text-[var(--muted)] hover:text-white"
          }`}
        >
          <AlertTriangle size={12} className={filterIncompleteOnly ? "text-amber-400" : ""} />
          {filterIncompleteOnly ? "Mostrando: Só Entregas com Gaps" : "Filtrar Gaps 5W2H (Sem DoD/Why)"}
        </button>
      </div>

      {/* Tabela Master 5W2H */}
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0e131d]/90 shadow-2xl backdrop-blur-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-[#141b27] text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                <th className="py-4 px-4 min-w-[220px]">WHAT (O quê / Escopo)</th>
                <th className="py-4 px-4 min-w-[200px]">WHY (Por quê / Tese)</th>
                <th className="py-4 px-3 w-[120px]">WHERE (Onde)</th>
                <th className="py-4 px-3 w-[110px]">WHEN (Quando)</th>
                <th className="py-4 px-3 w-[100px]">WHO (Quem)</th>
                <th className="py-4 px-4 min-w-[220px]">HOW (Como / Checklist)</th>
                <th className="py-4 px-3 w-[100px]">HOW MUCH</th>
                <th className="py-4 px-3 w-[140px] text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-normal">
              {displayedItems.map((item) => {
                const w = item.fiveWTwoH || {};

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-white/[0.04] transition-colors group cursor-pointer"
                    onClick={() => onOpenModal(item)}
                  >
                    {/* WHAT */}
                    <td className="py-3.5 px-4 font-semibold text-white group-hover:text-[var(--gold-light)]">
                      <div className="line-clamp-2 leading-snug">{w.what || item.title}</div>
                      <div className="flex items-center gap-1.5 text-[10px] text-[var(--faint)] mt-1 truncate">
                        <span>{item.client}</span>
                        {item.module && (
                          <span className="rounded bg-white/10 px-1 py-0.2 text-[9px] text-white/80">
                            {item.module}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* WHY */}
                    <td className="py-3.5 px-4 text-[var(--muted)]">
                      {w.why ? (
                        <div className="line-clamp-2 leading-relaxed text-slate-300">{w.why}</div>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 text-[10px] text-amber-300 font-bold">
                          <AlertTriangle size={10} /> Sem Justificativa
                        </span>
                      )}
                    </td>

                    {/* WHERE */}
                    <td className="py-3.5 px-3 text-slate-300">
                      {w.where ? (
                        <span className="inline-flex items-center gap-1 rounded bg-white/5 px-2 py-0.5 text-[11px] border border-white/10">
                          {w.where}
                        </span>
                      ) : (
                        <span className="text-[10px] text-white/30 italic">-</span>
                      )}
                    </td>

                    {/* WHEN */}
                    <td className="py-3.5 px-3 whitespace-nowrap text-slate-300">
                      <div className="font-medium">{w.when || item.dueDate || "A definir"}</div>
                      {item.risk && item.risk !== "No prazo" && (
                        <span className="text-[9px] font-bold text-amber-400 block mt-0.5">
                          {item.risk}
                        </span>
                      )}
                    </td>

                    {/* WHO */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          ownerPill[item.owner] || "border-white/10 text-white/70"
                        }`}
                      >
                        {item.owner}
                      </span>
                    </td>

                    {/* HOW */}
                    <td className="py-3.5 px-4 font-mono text-[11px] text-[var(--muted)]">
                      {w.how ? (
                        <div className="line-clamp-2 leading-relaxed text-slate-200">{w.how}</div>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-rose-500/10 border border-rose-500/30 px-1.5 py-0.5 text-[10px] text-rose-300 font-bold font-sans">
                          <AlertTriangle size={10} /> Sem DoD / Critério
                        </span>
                      )}
                    </td>

                    {/* HOW MUCH */}
                    <td className="py-3.5 px-3 whitespace-nowrap text-slate-300 font-medium">
                      {w.howMuch || "-"}
                    </td>

                    {/* STATUS (DROPDOWN DIRETO 1-CLICK) */}
                    <td
                      className="py-3.5 px-3 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={item.status}
                        onChange={(e) => onUpdateStatus?.(item.id, e.target.value)}
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-bold outline-none cursor-pointer ${
                          statusColors[item.status] || "border-white/10 text-white/70 bg-black/40"
                        }`}
                      >
                        {statusList.map((s) => (
                          <option key={s} value={s} className="bg-[#121824] text-white">
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
