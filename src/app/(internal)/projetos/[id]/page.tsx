import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { archiveProject, createProjectNote, updateProject } from "@/app/(internal)/operacional/actions";
import { fmtCurrency, getProjectDetail } from "@/lib/operations-db";
import { Badge, Card, Checklist, EmptyState, Eyebrow, Metric, PageHeader, ProgressBar, SavedNotice, Table } from "@/components/ui";

export const dynamic = "force-dynamic";

const tone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  "Pre-onboarding": "default",
  Onboarding: "gold",
  "Em producao": "info",
  "Aguardando cliente": "warning",
  Ativo: "positive",
  Concluido: "positive",
  Arquivado: "danger",
  Hoje: "gold",
  "No prazo": "positive",
  Atrasado: "danger",
  "A fazer": "default",
  Revisao: "gold",
  Entregue: "positive",
  Previsto: "default",
  Confirmado: "gold",
  Recebido: "positive",
};

export default async function ProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const detail = await getProjectDetail(id);
  if (!detail) notFound();

  const { project, deliveries, contracts, receivables, processRuns, activities, notes, totals } = detail;

  return (
    <div>
      <Link href="/projetos" className="mb-6 inline-flex items-center gap-2 text-xs font-bold text-[var(--muted)] transition hover:text-[var(--gold-light)]">
        <ArrowLeft size={14} />
        Voltar para projetos
      </Link>

      <PageHeader
        label="Projeto / Sala de operacao"
        title={project.name}
        description={`${project.client} / ${project.product} / dono ${project.owner}`}
      />
      <SavedNotice message={saved} />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="Progresso" value={`${project.progress}%`} hint={project.status} />
        <Metric label="Entregas abertas" value={String(totals.openDeliveries)} hint={`${totals.doneDeliveries} entregues`} />
        <Metric label="Receita aberta" value={fmtCurrency(totals.openRevenue)} hint="Cliente vinculado" />
        <Metric label="Risco" value={project.risk} hint={`Prazo ${project.dueDate}`} />
      </section>

      <section className="mb-12 grid grid-cols-[.9fr_1.1fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Eyebrow>Controle</Eyebrow>
              <h2 className="mt-4 text-2xl">Marco, prazo e status.</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone={tone[project.status] ?? "default"}>{project.status}</Badge>
              <Badge tone={tone[project.risk] ?? "default"}>{project.risk}</Badge>
            </div>
          </div>
          <div className="mt-6">
            <div className="mb-2 flex justify-between text-xs text-[var(--muted)]">
              <span>Progresso</span>
              <span>{project.progress}%</span>
            </div>
            <ProgressBar value={project.progress} />
          </div>
          <p className="mt-5 rounded-[1.25rem] border border-white/10 bg-black/20 p-4 text-sm leading-relaxed text-[var(--muted)]">
            {project.nextMilestone}
          </p>
          <form action={updateProject} className="mt-6 grid gap-3 border-t border-white/10 pt-5">
            <input type="hidden" name="returnTo" value={`/projetos/${project.id}`} />
            <input type="hidden" name="id" value={project.id} />
            <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
              <select name="status" defaultValue={project.rawStatus} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50">
                <option value="pre_onboarding">Pre-onboarding</option>
                <option value="onboarding">Onboarding</option>
                <option value="in_progress">Em producao</option>
                <option value="waiting_client">Aguardando cliente</option>
                <option value="active">Ativo</option>
                <option value="done">Concluido</option>
                <option value="archived">Arquivado</option>
              </select>
              <select name="risk" defaultValue={project.rawRisk} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50">
                <option value="on_track">No prazo</option>
                <option value="today">Hoje</option>
                <option value="waiting_client">Aguardando cliente</option>
                <option value="late">Atrasado</option>
              </select>
              <input name="progress" type="number" min="0" max="100" defaultValue={project.progress} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
            </div>
            <div className="grid grid-cols-[1fr_1fr_auto] gap-3 max-md:grid-cols-1">
              <input name="owner" defaultValue={project.owner} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
              <input name="dueAt" type="date" defaultValue={project.dueAt} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
              <button className="rounded-full border border-[var(--gold)]/35 px-4 py-2 text-xs font-bold text-[var(--gold-light)] transition hover:bg-[var(--gold)] hover:text-black">
                Atualizar
              </button>
            </div>
            <input name="nextMilestone" defaultValue={project.nextMilestone} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
          </form>
          <form action={archiveProject} className="mt-3">
            <input type="hidden" name="returnTo" value={`/projetos/${project.id}`} />
            <input type="hidden" name="id" value={project.id} />
            <button className="w-full rounded-full border border-red-500/25 px-4 py-3 text-sm font-bold text-red-300 transition hover:bg-red-500/10">
              Arquivar projeto
            </button>
          </form>
        </Card>

        <Card>
          <Eyebrow>Escopo</Eyebrow>
          <h2 className="mt-4 text-2xl">O que este projeto precisa entregar.</h2>
          <div className="mt-6">
            <Checklist items={project.scope} />
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-xs max-md:grid-cols-1">
            <div>
              <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">Inicio</div>
              <div className="mt-1 text-[var(--text)]/85">{project.startDate}</div>
            </div>
            <div>
              <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">Prazo</div>
              <div className="mt-1 text-[var(--text)]/85">{project.dueDate}</div>
            </div>
            <div>
              <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">Proxima call</div>
              <div className="mt-1 text-[var(--text)]/85">{project.nextCall}</div>
            </div>
          </div>
          {project.clientId && (
            <Link href={`/clientes/${project.clientId}`} className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-bold text-[var(--gold-light)] transition hover:border-[var(--gold)]/40">
              Abrir cliente
              <ArrowUpRight size={14} />
            </Link>
          )}
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-[.85fr_1.15fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Nova nota</Eyebrow>
          <h2 className="mt-4 text-2xl">Registrar decisao ou risco.</h2>
          <form action={createProjectNote} className="mt-6 grid gap-3">
            <input type="hidden" name="returnTo" value={`/projetos/${project.id}`} />
            <input type="hidden" name="projectId" value={project.id} />
            <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
              <input name="author" defaultValue="Diogo" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <select name="noteType" defaultValue="nota" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="nota">Nota</option>
                <option value="call">Call</option>
                <option value="risco">Risco</option>
                <option value="combinado">Combinado</option>
              </select>
            </div>
            <textarea name="body" required placeholder="O que mudou no projeto? Qual proximo passo?" className="min-h-28 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <button className="rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black transition hover:scale-[1.02]">
              Adicionar nota
            </button>
          </form>
        </Card>

        <Card>
          <Eyebrow>Notas</Eyebrow>
          <h2 className="mt-4 text-2xl">Registro manual do projeto.</h2>
          <div className="mt-6 space-y-3">
            {notes.length ? notes.map((note) => (
              <div key={note.id} className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Badge tone="default">{note.type}</Badge>
                  <div className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-[var(--faint)]">
                    {note.author} / {note.date}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{note.body}</p>
              </div>
            )) : (
              <EmptyState title="Sem notas manuais" description="Registre calls, riscos, decisoes e proximos passos deste projeto." />
            )}
          </div>
        </Card>
      </section>

      <section className="mb-12">
        <Eyebrow>Historico</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Linha do tempo do projeto.</h2>
        {activities.length ? (
          <div className="grid gap-3">
            {activities.map((activity) => (
              <div key={activity.id} className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-base font-semibold">{activity.title}</div>
                    {activity.description && <p className="mt-1 text-sm text-[var(--muted)]">{activity.description}</p>}
                  </div>
                  <div className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-[var(--faint)]">
                    {activity.date}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="Sem historico ainda" description="As proximas criacoes e edicoes deste projeto ficam registradas aqui." />
        )}
      </section>

      <section className="mb-12">
        <Eyebrow>Entregas</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Backlog deste projeto.</h2>
        {deliveries.length ? (
          <Table
            head={["Entrega", "Tipo", "Dono", "Status", "Prazo", "Nota"]}
            rows={deliveries.map((delivery) => [
              delivery.title,
              delivery.type,
              delivery.owner,
              <Badge key={`${delivery.id}-status`} tone={tone[delivery.status] ?? "default"}>{delivery.status}</Badge>,
              delivery.dueDate,
              delivery.note,
            ])}
          />
        ) : (
          <EmptyState title="Sem entregas" description="Quando este projeto tiver backlog, as entregas aparecem aqui." />
        )}
      </section>

      <section className="mb-12 grid grid-cols-2 gap-8 max-xl:grid-cols-1">
        <div>
          <Eyebrow>Financeiro do cliente</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Contratos vinculados.</h2>
          {contracts.length ? (
            <Table
              head={["Produto", "MRR", "Status", "Renovacao"]}
              rows={contracts.map((contract) => [
                contract.product,
                fmtCurrency(contract.mrr),
                <Badge key={`${contract.id}-status`} tone={tone[contract.status] ?? "default"}>{contract.status}</Badge>,
                contract.renewalDate,
              ])}
            />
          ) : (
            <EmptyState title="Sem contratos" description="Contratos do cliente vinculado aparecem aqui." />
          )}
        </div>
        <div>
          <Eyebrow>Recebiveis</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Entradas da conta.</h2>
          {receivables.length ? (
            <Table
              head={["Descricao", "Valor", "Vencimento", "Status"]}
              rows={receivables.map((item) => [
                item.description,
                fmtCurrency(item.value),
                item.dueDate,
                <Badge key={`${item.id}-status`} tone={tone[item.status] ?? "default"}>{item.status}</Badge>,
              ])}
            />
          ) : (
            <EmptyState title="Sem recebiveis" description="Recebiveis do cliente vinculado aparecem aqui." />
          )}
        </div>
      </section>

      <section>
        <Eyebrow>Processos</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">SOPs e rotinas ligados ao projeto.</h2>
        <div className="grid grid-cols-2 gap-4 max-xl:grid-cols-1">
          {processRuns.length ? processRuns.map((run) => (
            <Link key={run.id} href={`/processos/${run.processId}`} className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5 transition hover:border-[var(--gold)]/40">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-display text-lg font-semibold">{run.title}</div>
                  <div className="mt-1 text-xs text-[var(--muted)]">{run.owner} / {run.dueDate}</div>
                </div>
                <ArrowUpRight size={15} className="text-[var(--gold-light)]" />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{run.nextStep}</p>
            </Link>
          )) : (
            <Card>
              <div className="text-sm text-[var(--muted)]">Nenhum processo vinculado diretamente a este projeto ainda.</div>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
