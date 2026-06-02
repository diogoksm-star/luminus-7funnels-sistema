import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { createProcessTemplate } from "@/app/(internal)/operacional/actions";
import { getProcessTemplates } from "@/lib/process-db";
import { processAreas } from "@/lib/process-workspace";
import { Badge, Card, EmptyState, Eyebrow, Metric, PageHeader, ProgressBar, SavedNotice, Table } from "@/components/ui";

export const dynamic = "force-dynamic";

const areaTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  Comercial: "gold",
  Onboarding: "info",
  Operacao: "positive",
  Conteudo: "default",
  Financeiro: "warning",
};

const statusTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  Ativo: "positive",
  "Em revisao": "gold",
  Rascunho: "default",
};

const priorityTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  Alta: "gold",
  Media: "info",
  Baixa: "default",
};

function matches(value: string, query: string) {
  return value.toLowerCase().includes(query.toLowerCase());
}

export default async function ProcessosPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; q?: string; area?: string; status?: string }>;
}) {
  const processes = await getProcessTemplates();
  const { saved, q = "", area = "todos", status = "todos" } = await searchParams;
  const statuses = Array.from(new Set(processes.map((process) => process.status))).filter(Boolean);
  const filteredProcesses = processes.filter((process) => {
    const queryMatch = !q || [process.title, process.owner, process.output, process.area, process.cadence].some((item) => matches(item, q));
    const areaMatch = area === "todos" || process.area === area;
    const statusMatch = status === "todos" || process.status === status;
    return queryMatch && areaMatch && statusMatch;
  });
  const checklistItems = filteredProcesses.reduce((sum, process) => sum + process.checklist.length, 0);

  return (
    <div>
      <PageHeader
        label="Modulo / Processos"
        title="Workspace de processos"
        description="SOPs, templates, checklists e execucoes. A base agora pode ser criada e editada dentro do sistema."
      />
      <SavedNotice message={saved} />

      <section className="mb-8 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="SOPs filtrados" value={String(filteredProcesses.length)} hint={`${processes.length} no total`} />
        <Metric label="Ativos" value={String(processes.filter((process) => process.status === "Ativo").length)} hint="Em uso" />
        <Metric label="Em revisao" value={String(processes.filter((process) => process.status === "Em revisao").length)} hint="Precisam lapidar" />
        <Metric label="Checklist" value={String(checklistItems)} hint="Passos visiveis" />
      </section>

      <section className="mb-8 rounded-[2rem] border border-white/10 bg-white/[0.03] p-3 backdrop-blur-2xl">
        <form className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 min-w-72 flex-1 items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 text-sm text-[var(--muted)]">
            <Search size={15} />
            <input name="q" defaultValue={q} placeholder="Buscar SOP, dono, saida ou cadencia" className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--faint)]" />
          </div>
          <select name="area" defaultValue={area} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="todos">Todas areas</option>
            {processAreas.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select name="status" defaultValue={status} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="todos">Todos status</option>
            {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <button className="h-10 rounded-full bg-[var(--gold)] px-5 text-sm font-bold text-black transition hover:scale-[1.02]">Filtrar</button>
        </form>
      </section>

      <section className="mb-12 grid grid-cols-[.85fr_1.15fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Novo SOP</Eyebrow>
          <h2 className="mt-4 text-2xl">Criar template direto no sistema.</h2>
          <form action={createProcessTemplate} className="mt-6 grid gap-3">
            <input type="hidden" name="returnTo" value="/processos" />
            <input name="title" required placeholder="Titulo do SOP" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
              <select name="area" defaultValue="Operacao" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                {processAreas.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <select name="status" defaultValue="draft" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="active">Ativo</option>
                <option value="review">Em revisao</option>
                <option value="draft">Rascunho</option>
              </select>
              <select name="priority" defaultValue="medium" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="high">Alta</option>
                <option value="medium">Media</option>
                <option value="low">Baixa</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
              <input name="owner" defaultValue="Diogo" placeholder="Dono" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="cadence" placeholder="Cadencia" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            </div>
            <textarea name="output" required placeholder="Saida esperada do processo" className="min-h-20 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <textarea name="checklist" required placeholder="Checklist, um item por linha" className="min-h-32 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <button className="rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black transition hover:scale-[1.02]">
              Criar SOP
            </button>
          </form>
        </Card>

        <Card>
          <Eyebrow>Base editavel</Eyebrow>
          <h2 className="mt-4 text-2xl">Templates vivos, nao documento morto.</h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
            Cada SOP pode virar execucao vinculada a cliente/projeto, mas agora tambem pode ser editado, duplicado e mantido como fonte de verdade dentro do sistema.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-3 text-xs max-md:grid-cols-1">
            {processAreas.slice(0, 5).map((item) => {
              const count = processes.filter((process) => process.area === item).length;
              return (
                <div key={item} className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
                  <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">{item}</div>
                  <div className="mt-2 font-display text-2xl font-semibold">{count}</div>
                </div>
              );
            })}
          </div>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-2 gap-5 max-xl:grid-cols-1">
        {filteredProcesses.length ? filteredProcesses.map((process) => {
          const percent = process.checklist.length ? 100 : 0;
          return (
            <Card key={process.id} interactive>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/processos/${process.id}`} className="font-display text-xl font-semibold transition hover:text-[var(--gold-light)]">
                    {process.title}
                  </Link>
                  <div className="mt-1 text-xs text-[var(--muted)]">{process.owner} / {process.cadence}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone={areaTone[process.area] ?? "default"}>{process.area}</Badge>
                  <Badge tone={statusTone[process.status] ?? "default"}>{process.status}</Badge>
                  <Badge tone={priorityTone[process.priority] ?? "default"}>{process.priority}</Badge>
                </div>
              </div>
              <p className="mt-5 border-l-2 border-[var(--gold)] pl-4 text-sm leading-relaxed text-[var(--text)]/85">
                {process.output}
              </p>
              <div className="mt-5">
                <div className="mb-2 flex justify-between text-xs text-[var(--muted)]">
                  <span>Checklist mestre</span>
                  <span>{process.checklist.length} itens</span>
                </div>
                <ProgressBar value={percent} />
              </div>
              <Link href={`/processos/${process.id}`} className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-bold text-[var(--gold-light)] transition hover:border-[var(--gold)]/40">
                Abrir e editar
                <ArrowUpRight size={14} />
              </Link>
            </Card>
          );
        }) : (
          <div className="col-span-2 max-xl:col-span-1">
            <EmptyState title="Nenhum SOP encontrado" description="Ajuste os filtros ou crie um processo novo para comecar a base editavel." />
          </div>
        )}
      </section>

      <section>
        <Eyebrow>Mapa rapido</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">SOPs, donos e saidas.</h2>
        {filteredProcesses.length ? (
          <Table
            head={["SOP", "Area", "Status", "Dono", "Saida"]}
            rows={filteredProcesses.map((process) => [
              <Link key={`${process.id}-title`} href={`/processos/${process.id}`} className="font-semibold text-[var(--text)] hover:text-[var(--gold-light)]">{process.title}</Link>,
              <Badge key={`${process.id}-area`} tone={areaTone[process.area] ?? "default"}>{process.area}</Badge>,
              <Badge key={`${process.id}-status`} tone={statusTone[process.status] ?? "default"}>{process.status}</Badge>,
              process.owner,
              process.output,
            ])}
          />
        ) : (
          <EmptyState title="Mapa vazio" description="Nenhum SOP corresponde aos filtros atuais." />
        )}
      </section>
    </div>
  );
}
