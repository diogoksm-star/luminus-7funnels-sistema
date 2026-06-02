"use client";

import Link from "next/link";
import { useState, useOptimistic, useTransition } from "react";
import { ArrowLeft, ArrowUpRight, Calendar, Columns3, List, Pencil, Play, User, X } from "lucide-react";
import { createProcessRun, duplicateProcessTemplate, updateProcessRun, updateProcessTemplate } from "@/app/(internal)/operacional/actions";
import { Badge, Card, Eyebrow, Metric, PageHeader, SavedNotice, Table } from "@/components/ui";
import type { ProcessExecutionView } from "@/lib/process-db";
import type { processHistory, processRecords } from "@/lib/process-workspace";
import { toggleProcessRunItem, updateProcessRunItem } from "./actions";

type Process = (typeof processRecords)[number];
type HistoryEntry = (typeof processHistory)[number];
type FormOptions = {
  clients: { id: string; name: string }[];
  projects: { id: string; name: string; client: string }[];
};

const statusTone = {
  Ativo: "positive",
  "Em revisao": "gold",
  Rascunho: "default",
} as const;

const priorityTone = {
  Alta: "gold",
  Media: "info",
  Baixa: "default",
} as const;

const executionTone: Record<string, string> = {
  "Em andamento": "gold",
  in_progress: "gold",
  Agendado: "info",
  scheduled: "info",
  Revisao: "warning",
  review: "warning",
  Concluido: "positive",
  done: "positive",
  not_started: "default",
  blocked: "danger",
};

const KANBAN_COLUMNS = [
  { key: "not_started", label: "Não iniciado" },
  { key: "in_progress", label: "Em andamento" },
  { key: "scheduled", label: "Agendado" },
  { key: "review", label: "Revisão" },
  { key: "blocked", label: "Bloqueado" },
  { key: "done", label: "Concluído" },
];

function ItemEditPopover({
  item,
  processId,
  onClose,
}: {
  item: { id: string; item_owner: string | null; item_due_at: string | null };
  processId: string;
  onClose: () => void;
}) {
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fd = new FormData(event.currentTarget);
    const owner = (fd.get("item_owner") as string).trim() || null;
    const due = (fd.get("item_due_at") as string) || null;
    startTransition(async () => {
      await updateProcessRunItem(item.id, processId, {
        item_owner: owner,
        item_due_at: due ? new Date(due).toISOString() : null,
      });
      onClose();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-2 grid gap-2 rounded-xl border border-white/10 bg-black/40 p-3 backdrop-blur"
    >
      <div className="flex items-center gap-2">
        <User size={12} className="text-[var(--faint)]" />
        <input
          name="item_owner"
          defaultValue={item.item_owner ?? ""}
          placeholder="Responsável"
          className="flex-1 rounded-lg border border-white/10 bg-black/25 px-2 py-1.5 text-xs outline-none focus:border-[var(--gold)]/50"
        />
      </div>
      <div className="flex items-center gap-2">
        <Calendar size={12} className="text-[var(--faint)]" />
        <input
          name="item_due_at"
          type="date"
          defaultValue={item.item_due_at ? item.item_due_at.slice(0, 10) : ""}
          className="flex-1 rounded-lg border border-white/10 bg-black/25 px-2 py-1.5 text-xs outline-none focus:border-[var(--gold)]/50"
        />
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="flex-1 rounded-full border border-[var(--gold)]/35 px-3 py-1.5 text-xs font-bold text-[var(--gold-light)] transition hover:bg-[var(--gold)] hover:text-black disabled:opacity-50"
        >
          {pending ? "Salvando…" : "Salvar"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-[var(--muted)] transition hover:text-[var(--text)]"
        >
          <X size={12} />
        </button>
      </div>
    </form>
  );
}

function RunChecklist({
  execution,
  processId,
}: {
  execution: ProcessExecutionView;
  processId: string;
}) {
  const [pending, startTransition] = useTransition();
  const [items, setOptimisticItems] = useOptimistic(
    execution.items,
    (state, payload: { id: string; checked: boolean }) =>
      state.map((item) =>
        item.id === payload.id ? { ...item, checked: payload.checked } : item,
      ),
  );
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  if (!items.length) {
    return (
      <p className="mt-4 text-xs text-[var(--faint)]">
        Esta execucao ainda nao possui checklist persistido.
      </p>
    );
  }

  return (
    <div className="mt-5 space-y-1.5">
      {items.map((item) => (
        <div key={item.id}>
          <div
            className={`flex cursor-pointer items-start gap-3 rounded-[1rem] border p-3 text-xs transition ${
              item.checked
                ? "border-[var(--gold)]/30 bg-[var(--gold-dim)] text-[var(--text)]"
                : "border-white/10 bg-white/[0.025] text-[var(--muted)] hover:border-white/20"
            } ${pending ? "opacity-80" : ""}`}
          >
            <input
              data-item-id={item.id}
              type="checkbox"
              checked={item.checked}
              onChange={(event) => {
                const checked = event.target.checked;
                startTransition(async () => {
                  setOptimisticItems({ id: item.id, checked });
                  await toggleProcessRunItem(item.id, checked, processId);
                });
              }}
              className="mt-0.5 size-4 shrink-0 accent-[var(--gold)]"
            />
            <span className={`flex-1 ${item.checked ? "line-through decoration-[var(--gold)]/60" : ""}`}>
              {item.label}
            </span>
            <div className="flex shrink-0 items-center gap-1.5">
              {item.item_owner && (
                <span className="flex items-center gap-1 rounded-full border border-white/10 px-2 py-0.5 text-[0.6rem] text-[var(--faint)]">
                  <User size={9} />
                  {item.item_owner}
                </span>
              )}
              {item.item_due_at && (
                <span className="flex items-center gap-1 rounded-full border border-white/10 px-2 py-0.5 text-[0.6rem] text-[var(--faint)]">
                  <Calendar size={9} />
                  {new Date(item.item_due_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                </span>
              )}
              {execution.source === "db" && (
                <button
                  type="button"
                  onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}
                  className="rounded-full p-1 text-[var(--faint)] transition hover:text-[var(--gold-light)]"
                >
                  <Pencil size={10} />
                </button>
              )}
            </div>
          </div>
          {expandedItem === item.id && execution.source === "db" && (
            <ItemEditPopover
              item={item}
              processId={processId}
              onClose={() => setExpandedItem(null)}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function ExecutionCard({
  execution,
  processId,
  compact,
}: {
  execution: ProcessExecutionView;
  processId: string;
  compact?: boolean;
}) {
  const done = execution.items.filter((i) => i.checked).length;
  const total = execution.items.length;

  return (
    <Card interactive>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-display text-lg font-semibold">{execution.title}</div>
          <div className="mt-1 text-xs text-[var(--muted)]">
            {execution.type} / {execution.linkedTo} / {execution.owner}
          </div>
        </div>
        <Badge tone={executionTone[execution.status] ?? "default"}>{execution.status}</Badge>
      </div>
      {total > 0 && (
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[var(--gold)] transition-all"
              style={{ width: `${Math.round((done / total) * 100)}%` }}
            />
          </div>
          <span className="text-[0.65rem] text-[var(--faint)]">{done}/{total}</span>
        </div>
      )}
      {!compact && (
        <>
          <p className="mt-4 border-l-2 border-[var(--gold)] pl-4 text-sm leading-relaxed text-[var(--text)]/85">
            {execution.nextStep}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">Inicio</div>
              <div className="mt-1 text-[var(--text)]/85">{execution.startedAt}</div>
            </div>
            <div>
              <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">Prazo</div>
              <div className="mt-1 text-[var(--text)]/85">{execution.dueDate}</div>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[var(--muted)]">{execution.notes}</p>
          <RunChecklist execution={execution} processId={processId} />
          {execution.source === "db" && (
            <form action={updateProcessRun} className="mt-5 grid gap-2 border-t border-white/10 pt-5">
              <input type="hidden" name="returnTo" value={`/processos/${processId}`} />
              <input type="hidden" name="id" value={execution.id} />
              <input type="hidden" name="processId" value={processId} />
              <div className="grid grid-cols-[1fr_.8fr_.8fr] gap-2 max-md:grid-cols-1">
                <input name="title" defaultValue={execution.title} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                <input name="owner" defaultValue={execution.owner} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                <select name="status" defaultValue={execution.status} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50">
                  <option value="not_started">Nao iniciado</option>
                  <option value="in_progress">Em andamento</option>
                  <option value="scheduled">Agendado</option>
                  <option value="review">Revisao</option>
                  <option value="blocked">Bloqueado</option>
                  <option value="done">Concluido</option>
                </select>
              </div>
              <div className="grid grid-cols-[.7fr_1fr_auto] gap-2 max-md:grid-cols-1">
                <input name="dueAt" type="date" defaultValue={execution.dueAtInput} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                <input name="nextStep" defaultValue={execution.nextStep} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                <button className="rounded-full border border-[var(--gold)]/35 px-4 py-2 text-xs font-bold text-[var(--gold-light)] transition hover:bg-[var(--gold)] hover:text-black">
                  Salvar
                </button>
              </div>
              <textarea name="notes" defaultValue={execution.notes} className="min-h-20 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
            </form>
          )}
        </>
      )}
      {compact && (
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div>
            <div className="font-mono uppercase tracking-[0.1em] text-[var(--faint)]">Prazo</div>
            <div className="mt-0.5 text-[var(--text)]/85">{execution.dueDate}</div>
          </div>
          <div>
            <div className="font-mono uppercase tracking-[0.1em] text-[var(--faint)]">Dono</div>
            <div className="mt-0.5 text-[var(--text)]/85">{execution.owner}</div>
          </div>
        </div>
      )}
    </Card>
  );
}

function KanbanView({ executions, processId }: { executions: ProcessExecutionView[]; processId: string }) {
  const byStatus = KANBAN_COLUMNS.map((col) => ({
    ...col,
    items: executions.filter((e) => e.status === col.key),
  }));

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-4" style={{ minWidth: `${KANBAN_COLUMNS.length * 260}px` }}>
        {byStatus.map((col) => (
          <div key={col.key} className="flex w-64 shrink-0 flex-col gap-3">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
              <span className="text-xs font-semibold text-[var(--text)]">{col.label}</span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[0.6rem] text-[var(--faint)]">{col.items.length}</span>
            </div>
            {col.items.map((execution) => (
              <ExecutionCard key={execution.id} execution={execution} processId={processId} compact />
            ))}
            {!col.items.length && (
              <div className="rounded-xl border border-dashed border-white/10 p-4 text-center text-xs text-[var(--faint)]">
                Vazio
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProcessDetail({
  process,
  executions,
  history,
  formOptions,
  saved,
}: {
  process: Process;
  executions: ProcessExecutionView[];
  history: HistoryEntry[];
  formOptions: FormOptions;
  saved?: string;
}) {
  const [executionView, setExecutionView] = useState<"list" | "kanban">("list");

  const totalItems = executions.reduce((sum, execution) => sum + execution.items.length, 0);
  const doneItems = executions.reduce(
    (sum, execution) => sum + execution.items.filter((item) => item.checked).length,
    0,
  );
  const percent = totalItems ? Math.round((doneItems / totalItems) * 100) : 0;

  return (
    <div>
      <Link
        href="/processos"
        className="mb-6 inline-flex items-center gap-2 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)] transition hover:text-[var(--gold-light)]"
      >
        <ArrowLeft size={14} />
        Voltar para processos
      </Link>

      <PageHeader
        label={`SOP / ${process.area}`}
        title={process.title}
        description={process.output}
      />
      <SavedNotice message={saved} />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="Dono" value={process.owner} hint="Responsavel principal" />
        <Metric label="Cadencia" value={process.cadence} hint="Quando executar" />
        <Metric label="Checklist" value={`${doneItems}/${totalItems || process.checklist.length}`} hint={totalItems ? `${percent}% no banco` : "Template mestre"} />
        <Metric label="Execucoes" value={String(executions.length)} hint="Instancias abertas" />
      </section>

      <section className="mb-12 grid grid-cols-[1fr_.8fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Eyebrow>Checklist mestre</Eyebrow>
              <h2 className="mt-4 text-2xl">O passo a passo do SOP.</h2>
            </div>
            <div className="flex gap-2">
              <Badge tone={statusTone[process.status]}>{process.status}</Badge>
              <Badge tone={priorityTone[process.priority]}>{process.priority}</Badge>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            {process.checklist.map((item, index) => {
              return (
                <div
                  key={item}
                  className="flex items-start gap-3 rounded-[1rem] border border-white/10 bg-white/[0.025] p-3 text-sm text-[var(--muted)]"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--gold)]" />
                  <span>
                    <span className="mr-2 font-mono text-[0.65rem] text-[var(--faint)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {item}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[var(--faint)]">
            Este checklist e o template. O progresso real acontece nas execucoes abaixo e salva no Supabase.
          </p>
          <form action={updateProcessTemplate} className="mt-6 grid gap-3 border-t border-white/10 pt-5">
            <input type="hidden" name="returnTo" value={`/processos/${process.id}`} />
            <input type="hidden" name="id" value={process.id} />
            <input name="title" defaultValue={process.title} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
              <select name="area" defaultValue={process.area} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="Comercial">Comercial</option>
                <option value="Onboarding">Onboarding</option>
                <option value="Operacao">Operacao</option>
                <option value="Conteudo">Conteudo</option>
                <option value="Financeiro">Financeiro</option>
              </select>
              <select name="status" defaultValue={process.status === "Ativo" ? "active" : process.status === "Em revisao" ? "review" : "draft"} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="active">Ativo</option>
                <option value="review">Em revisao</option>
                <option value="draft">Rascunho</option>
              </select>
              <select name="priority" defaultValue={process.priority === "Alta" ? "high" : process.priority === "Baixa" ? "low" : "medium"} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="high">Alta</option>
                <option value="medium">Media</option>
                <option value="low">Baixa</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
              <input name="owner" defaultValue={process.owner} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="cadence" defaultValue={process.cadence} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            </div>
            <input name="sourcePath" defaultValue={process.source} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <textarea name="output" defaultValue={process.output} className="min-h-20 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <textarea name="checklist" defaultValue={process.checklist.join("\n")} className="min-h-40 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <div className="grid grid-cols-[1fr_auto] gap-3 max-md:grid-cols-1">
              <button className="rounded-full border border-[var(--gold)]/35 px-4 py-3 text-sm font-bold text-[var(--gold-light)] transition hover:bg-[var(--gold)] hover:text-black">
                Salvar SOP
              </button>
              <button
                formAction={duplicateProcessTemplate}
                className="rounded-full border border-white/10 px-4 py-3 text-sm font-bold text-[var(--text)] transition hover:border-[var(--gold)]/40 hover:text-[var(--gold-light)]"
              >
                Duplicar SOP
              </button>
            </div>
          </form>
        </Card>

        <div className="space-y-5">
          <Card>
            <Eyebrow>Nova execucao</Eyebrow>
            <h2 className="mt-4 text-2xl">Abrir este SOP para uma conta ou projeto.</h2>
            <form action={createProcessRun} className="mt-5 grid gap-3">
              <input type="hidden" name="returnTo" value={`/processos/${process.id}`} />
              <input type="hidden" name="processId" value={process.id} />
              <input name="title" placeholder={`Ex: ${process.title} - Cliente`} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <select name="linkedRef" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="">Sem vinculo</option>
                {formOptions.clients.map((client) => (
                  <option key={`client-${client.id}`} value={`client:${client.id}`}>Cliente / {client.name}</option>
                ))}
                {formOptions.projects.map((projectOption) => (
                  <option key={`project-${projectOption.id}`} value={`project:${projectOption.id}`}>Projeto / {projectOption.name}</option>
                ))}
              </select>
              <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
                <input name="owner" defaultValue={process.owner} placeholder="Dono" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
                <select name="status" defaultValue="in_progress" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                  <option value="not_started">Nao iniciado</option>
                  <option value="in_progress">Em andamento</option>
                  <option value="scheduled">Agendado</option>
                  <option value="review">Revisao</option>
                  <option value="blocked">Bloqueado</option>
                  <option value="done">Concluido</option>
                </select>
                <input name="dueAt" type="date" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              </div>
              <input name="nextStep" placeholder="Proximo passo" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <textarea name="notes" placeholder="Notas da execucao" className="min-h-24 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <button className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-5 text-sm font-bold text-black shadow-[0_0_30px_var(--gold-glow)] transition hover:scale-[1.02] hover:bg-[var(--gold-light)]">
                <Play size={16} />
                Iniciar execucao
              </button>
            </form>
            <div className="mt-3 grid gap-3">
              <Link
                href={process.source}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 text-sm font-bold text-[var(--text)] transition hover:border-[var(--gold)]/40 hover:text-[var(--gold-light)]"
              >
                Abrir fonte
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </Card>

          <Card>
            <Eyebrow>Definicao</Eyebrow>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--muted)]">
              <p>
                <span className="text-[var(--text)]">Entrada:</span> contexto vindo do CRM,
                cliente, projeto ou rotina interna.
              </p>
              <p>
                <span className="text-[var(--text)]">Saida:</span> {process.output}
              </p>
              <p>
                <span className="text-[var(--text)]">Fonte:</span> {process.source}
              </p>
            </div>
          </Card>
        </div>
      </section>

      <section className="mb-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>Execucoes</Eyebrow>
            <h2 className="mt-4 text-2xl">Instancias deste processo em andamento.</h2>
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            <button
              onClick={() => setExecutionView("list")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                executionView === "list"
                  ? "bg-[var(--gold)] text-black"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              <List size={13} />
              Lista
            </button>
            <button
              onClick={() => setExecutionView("kanban")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                executionView === "kanban"
                  ? "bg-[var(--gold)] text-black"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              <Columns3 size={13} />
              Kanban
            </button>
          </div>
        </div>

        {executionView === "kanban" ? (
          <KanbanView executions={executions} processId={process.id} />
        ) : (
          <div className="grid grid-cols-2 gap-5 max-xl:grid-cols-1">
            {executions.map((execution) => (
              <ExecutionCard key={execution.id} execution={execution} processId={process.id} />
            ))}
            {!executions.length && (
              <Card>
                <p className="text-sm text-[var(--muted)]">
                  Nenhuma execucao aberta para este SOP ainda.
                </p>
              </Card>
            )}
          </div>
        )}
      </section>

      <section>
        <Eyebrow>Historico</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Mudancas e registros recentes.</h2>
        <Table
          head={["Data", "Autor", "Registro"]}
          rows={history.map((entry) => [entry.date, entry.author, entry.entry])}
        />
      </section>
    </div>
  );
}
