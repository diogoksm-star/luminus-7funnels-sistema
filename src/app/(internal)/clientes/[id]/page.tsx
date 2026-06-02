import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { archiveClient, createClientNote, updateClient } from "@/app/(internal)/operacional/actions";
import { fmtCurrency, getClientDetail } from "@/lib/operations-db";
import { Badge, Card, Checklist, EmptyState, Eyebrow, Metric, PageHeader, ProgressBar, SavedNotice, Table } from "@/components/ui";

export const dynamic = "force-dynamic";

const statusTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  Ativo: "positive",
  Onboarding: "gold",
  Pausado: "warning",
  Encerrado: "danger",
  "Pre-onboarding": "default",
  "Em producao": "info",
  "Aguardando cliente": "warning",
  Concluido: "positive",
  "A fazer": "default",
  Revisao: "gold",
  Entregue: "positive",
  Previsto: "default",
  Confirmado: "gold",
  Recebido: "positive",
  Atrasado: "danger",
};

export default async function ClientDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const detail = await getClientDetail(id);
  if (!detail) notFound();

  const { client, projects, deliveries, contracts, receivables, processRuns, activities, notes, totals } = detail;

  return (
    <div>
      <Link href="/projetos" className="mb-6 inline-flex items-center gap-2 text-xs font-bold text-[var(--muted)] transition hover:text-[var(--gold-light)]">
        <ArrowLeft size={14} />
        Voltar para projetos
      </Link>

      <PageHeader
        label="Cliente / Dossie operacional"
        title={client.name}
        description={`${client.product} / dono ${client.owner} / criado em ${client.createdAt}`}
      />
      <SavedNotice message={saved} />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="Status" value={client.status} hint="Conta no sistema" />
        <Metric label="MRR" value={fmtCurrency(totals.mrr)} hint={`${contracts.length} contratos`} />
        <Metric label="Entregas abertas" value={String(totals.openDeliveries)} hint={`${deliveries.length} entregas totais`} />
        <Metric label="Receita aberta" value={fmtCurrency(totals.openRevenue)} hint={`${fmtCurrency(totals.receivedRevenue)} recebido`} />
      </section>

      <section className="mb-12 grid grid-cols-[.9fr_1.1fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Eyebrow>Resumo</Eyebrow>
              <h2 className="mt-4 text-2xl">Conta, contexto e proximos passos.</h2>
            </div>
            <Badge tone={statusTone[client.status] ?? "default"}>{client.status}</Badge>
          </div>
          <p className="mt-6 min-h-24 rounded-[1.25rem] border border-white/10 bg-black/20 p-4 text-sm leading-relaxed text-[var(--muted)]">
            {client.notes || "Sem notas ainda. Use este espaco depois para registrar contexto, combinados e riscos da conta."}
          </p>
          <form action={updateClient} className="mt-6 grid gap-3 border-t border-white/10 pt-5">
            <input type="hidden" name="returnTo" value={`/clientes/${client.id}`} />
            <input type="hidden" name="id" value={client.id} />
            <input name="name" defaultValue={client.name} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
              <input name="product" defaultValue={client.product} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="owner" defaultValue={client.owner} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <select name="status" defaultValue={client.rawStatus} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="active">Ativo</option>
                <option value="onboarding">Onboarding</option>
                <option value="paused">Pausado</option>
                <option value="churned">Encerrado</option>
              </select>
            </div>
            <textarea name="notes" defaultValue={client.notes} className="min-h-24 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <button className="rounded-full border border-[var(--gold)]/35 px-4 py-3 text-sm font-bold text-[var(--gold-light)] transition hover:bg-[var(--gold)] hover:text-black">
              Salvar cliente
            </button>
          </form>
          <form action={archiveClient} className="mt-3">
            <input type="hidden" name="returnTo" value={`/clientes/${client.id}`} />
            <input type="hidden" name="id" value={client.id} />
            <button className="w-full rounded-full border border-red-500/25 px-4 py-3 text-sm font-bold text-red-300 transition hover:bg-red-500/10">
              Arquivar cliente
            </button>
          </form>
        </Card>

        <Card>
          <Eyebrow>Processos vinculados</Eyebrow>
          <h2 className="mt-4 text-2xl">Rotinas abertas para este cliente.</h2>
          <div className="mt-6 space-y-3">
            {processRuns.length ? processRuns.map((run) => (
              <Link key={run.id} href={`/processos/${run.processId}`} className="block rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-4 transition hover:border-[var(--gold)]/40">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{run.title}</div>
                    <div className="mt-1 text-xs text-[var(--muted)]">{run.owner} / {run.dueDate}</div>
                  </div>
                  <ArrowUpRight size={15} className="text-[var(--gold-light)]" />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">{run.nextStep}</p>
              </Link>
            )) : (
              <div className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4 text-sm text-[var(--muted)]">
                Nenhum processo vinculado diretamente a este cliente ainda.
              </div>
            )}
          </div>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-[.85fr_1.15fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Nova nota</Eyebrow>
          <h2 className="mt-4 text-2xl">Registrar contexto manual.</h2>
          <form action={createClientNote} className="mt-6 grid gap-3">
            <input type="hidden" name="returnTo" value={`/clientes/${client.id}`} />
            <input type="hidden" name="clientId" value={client.id} />
            <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
              <input name="author" defaultValue="Diogo" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <select name="noteType" defaultValue="nota" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="nota">Nota</option>
                <option value="call">Call</option>
                <option value="risco">Risco</option>
                <option value="combinado">Combinado</option>
              </select>
            </div>
            <textarea name="body" required placeholder="O que aconteceu? Qual combinado ficou?" className="min-h-28 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <button className="rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black transition hover:scale-[1.02]">
              Adicionar nota
            </button>
          </form>
        </Card>

        <Card>
          <Eyebrow>Notas</Eyebrow>
          <h2 className="mt-4 text-2xl">Registro manual da conta.</h2>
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
              <EmptyState title="Sem notas manuais" description="Registre calls, combinados, riscos e proximos passos deste cliente." />
            )}
          </div>
        </Card>
      </section>

      <section className="mb-12">
        <Eyebrow>Historico</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Linha do tempo da conta.</h2>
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
          <EmptyState title="Sem historico ainda" description="As proximas criacoes e edicoes deste cliente ficam registradas aqui." />
        )}
      </section>

      <section className="mb-12">
        <Eyebrow>Projetos</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Operacoes em andamento.</h2>
        <div className="grid grid-cols-2 gap-5 max-xl:grid-cols-1">
          {projects.length ? projects.map((project) => (
            <Card key={project.id} interactive>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/projetos/${project.id}`} className="font-display text-xl font-semibold transition hover:text-[var(--gold-light)]">
                    {project.name}
                  </Link>
                  <div className="mt-1 text-xs text-[var(--muted)]">{project.product} / {project.owner}</div>
                </div>
                <Badge tone={statusTone[project.status] ?? "default"}>{project.status}</Badge>
              </div>
              <div className="mt-5">
                <div className="mb-2 flex justify-between text-xs text-[var(--muted)]">
                  <span>Progresso</span>
                  <span>{project.progress}%</span>
                </div>
                <ProgressBar value={project.progress} />
              </div>
              <p className="mt-5 text-sm leading-relaxed text-[var(--muted)]">{project.nextMilestone}</p>
              <div className="mt-5">
                <Checklist items={project.scope} />
              </div>
            </Card>
          )) : (
            <EmptyState title="Nenhum projeto" description="Quando este cliente tiver projetos, eles aparecem aqui com progresso e proximo marco." />
          )}
        </div>
      </section>

      <section className="mb-12">
        <Eyebrow>Entregas</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Fila operacional da conta.</h2>
        {deliveries.length ? (
          <Table
            head={["Entrega", "Projeto", "Dono", "Status", "Prazo"]}
            rows={deliveries.map((delivery) => [
              delivery.title,
              delivery.projectId ? <Link key={delivery.id} href={`/projetos/${delivery.projectId}`} className="text-[var(--gold-light)] hover:underline">{delivery.project}</Link> : delivery.project,
              delivery.owner,
              <Badge key={`${delivery.id}-status`} tone={statusTone[delivery.status] ?? "default"}>{delivery.status}</Badge>,
              delivery.dueDate,
            ])}
          />
        ) : (
          <EmptyState title="Sem entregas" description="A fila deste cliente aparece aqui quando houver entregas vinculadas." />
        )}
      </section>

      <section className="grid grid-cols-2 gap-8 max-xl:grid-cols-1">
        <div>
          <Eyebrow>Contratos</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Recorrencia e escopo comercial.</h2>
          {contracts.length ? (
            <Table
              head={["Produto", "MRR", "Status", "Proxima fatura"]}
              rows={contracts.map((contract) => [
                contract.product,
                fmtCurrency(contract.mrr),
                <Badge key={`${contract.id}-status`} tone={statusTone[contract.status] ?? "default"}>{contract.status}</Badge>,
                contract.nextInvoice,
              ])}
            />
          ) : (
            <EmptyState title="Sem contratos" description="Contratos vinculados a este cliente aparecem aqui." />
          )}
        </div>
        <div>
          <Eyebrow>Recebiveis</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Entradas e pendencias financeiras.</h2>
          {receivables.length ? (
            <Table
              head={["Descricao", "Valor", "Vencimento", "Status"]}
              rows={receivables.map((item) => [
                item.description,
                fmtCurrency(item.value),
                item.dueDate,
                <Badge key={`${item.id}-status`} tone={statusTone[item.status] ?? "default"}>{item.status}</Badge>,
              ])}
            />
          ) : (
            <EmptyState title="Sem recebiveis" description="Entradas, mensalidades e saldos deste cliente aparecem aqui." />
          )}
        </div>
      </section>
    </div>
  );
}
