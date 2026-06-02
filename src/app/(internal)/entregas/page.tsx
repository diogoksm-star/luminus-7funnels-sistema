import Link from "next/link";
import { Search } from "lucide-react";
import { archiveDelivery, createDelivery, updateDelivery } from "@/app/(internal)/operacional/actions";
import { getOperationFormOptions, getOperationsData } from "@/lib/operations-db";
import { Badge, Card, EmptyState, Eyebrow, Metric, PageHeader, SavedNotice, Table } from "@/components/ui";

export const dynamic = "force-dynamic";

const riskTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  Hoje: "gold",
  "No prazo": "positive",
  "Aguardando cliente": "warning",
  Atrasado: "danger",
  Arquivada: "danger",
};

const owners = ["Diogo", "Marketing", "IA", "Producao"] as const;

export default async function DeliveriesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; q?: string; status?: string; owner?: string; arquivados?: string }>;
}) {
  const { deliveries, totals: operationTotals, source } = await getOperationsData();
  const { clients, projects } = await getOperationFormOptions();
  const { saved, q = "", status = "todos", owner = "todos", arquivados = "ocultar" } = await searchParams;
  const ownersFilter = Array.from(new Set(deliveries.map((delivery) => delivery.owner))).filter(Boolean);
  const statuses = Array.from(new Set(deliveries.map((delivery) => delivery.status))).filter(Boolean);
  const filteredDeliveries = deliveries.filter((delivery) => {
    const query = q.toLowerCase();
    const queryMatch = !query || [delivery.title, delivery.client, delivery.project, delivery.type, delivery.owner, delivery.note].some((item) => item.toLowerCase().includes(query));
    const statusMatch = status === "todos" || delivery.status === status;
    const ownerMatch = owner === "todos" || delivery.owner === owner;
    const archiveMatch = arquivados === "mostrar" || delivery.status !== "Arquivada";
    return queryMatch && statusMatch && ownerMatch && archiveMatch;
  });
  const waitingClient = filteredDeliveries.filter((delivery) => delivery.status === "Aguardando cliente");
  const dueToday = filteredDeliveries.filter((delivery) => delivery.risk === "Hoje");

  return (
    <div>
      <PageHeader
        label="Modulo / Entregas"
        title="Fila de producao"
        description="Toda entrega precisa ter projeto, responsavel, prazo, status e risco. Atraso bom e atraso visivel antes de virar problema com cliente."
      />
      <SavedNotice message={saved} />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="Entregas filtradas" value={String(filteredDeliveries.length)} hint={`${operationTotals.openDeliveries} abertas`} />
        <Metric label="Prazo hoje" value={String(dueToday.length)} hint="Atencao imediata" />
        <Metric label="Com cliente" value={String(waitingClient.length)} hint="Insumo/aprovacao" />
        <Metric label="Fonte" value={source === "supabase" ? "DB" : "Demo"} hint="Fila operacional" />
      </section>

      <section className="mb-8 rounded-[2rem] border border-white/10 bg-white/[0.03] p-3 backdrop-blur-2xl">
        <form className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 min-w-72 flex-1 items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 text-sm text-[var(--muted)]">
            <Search size={15} />
            <input name="q" defaultValue={q} placeholder="Buscar entrega, cliente, projeto, dono ou nota" className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--faint)]" />
          </div>
          <select name="status" defaultValue={status} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="todos">Todos status</option>
            {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select name="owner" defaultValue={owner} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="todos">Todos donos</option>
            {ownersFilter.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select name="arquivados" defaultValue={arquivados} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="ocultar">Ocultar arquivadas</option>
            <option value="mostrar">Mostrar arquivadas</option>
          </select>
          <button className="h-10 rounded-full bg-[var(--gold)] px-5 text-sm font-bold text-black transition hover:scale-[1.02]">Filtrar</button>
        </form>
      </section>

      <section className="mb-12">
        <Card>
          <Eyebrow>Nova entrega</Eyebrow>
          <h2 className="mt-4 text-2xl">Adicionar item na fila operacional.</h2>
          <form action={createDelivery} className="mt-6 grid gap-3">
            <input type="hidden" name="returnTo" value="/entregas" />
            <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
              <select name="projectId" required className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="">Projeto</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>{project.name} / {project.client}</option>
                ))}
              </select>
              <select name="clientId" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="">Cliente automatico</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>{client.name}</option>
                ))}
              </select>
            </div>
            <input name="title" required placeholder="Titulo da entrega" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <div className="grid grid-cols-4 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
              <input name="type" placeholder="Tipo" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="owner" defaultValue="Diogo" placeholder="Dono" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <select name="status" defaultValue="todo" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="todo">A fazer</option>
                <option value="in_progress">Em producao</option>
                <option value="review">Revisao</option>
                <option value="waiting_client">Aguardando cliente</option>
                <option value="done">Entregue</option>
                <option value="archived">Arquivada</option>
              </select>
              <select name="risk" defaultValue="on_track" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="on_track">No prazo</option>
                <option value="today">Hoje</option>
                <option value="waiting_client">Aguardando cliente</option>
                <option value="late">Atrasado</option>
              </select>
            </div>
            <div className="grid grid-cols-[1fr_auto] gap-3 max-md:grid-cols-1">
              <input name="dueAt" type="date" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <button className="rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black transition hover:scale-[1.02]">
                Criar entrega
              </button>
            </div>
            <textarea name="note" placeholder="Nota operacional" className="min-h-24 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
          </form>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-[.9fr_1.1fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Risco agora</Eyebrow>
          <h2 className="mt-4 text-2xl">O que precisa subir para decisao.</h2>
          <div className="mt-6 space-y-3">
            {[...dueToday, ...waitingClient].length ? [...dueToday, ...waitingClient].map((delivery) => (
              <div key={`${delivery.id}-risk`} className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{delivery.title}</div>
                    <div className="mt-1 text-xs text-[var(--muted)]">
                      {delivery.clientId ? (
                        <Link href={`/clientes/${delivery.clientId}`} className="text-[var(--gold-light)] hover:underline">{delivery.client}</Link>
                      ) : delivery.client} / {delivery.projectId ? (
                        <Link href={`/projetos/${delivery.projectId}`} className="text-[var(--gold-light)] hover:underline">{delivery.project}</Link>
                      ) : delivery.project}
                    </div>
                  </div>
                  <Badge tone={riskTone[delivery.risk] ?? "default"}>{delivery.risk}</Badge>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">{delivery.note}</p>
              </div>
            )) : (
              <EmptyState title="Sem risco aberto" description="Nada para subir agora. Quando uma entrega ficar para hoje, atrasada ou com cliente, ela aparece aqui." />
            )}
          </div>
        </Card>

        <Card>
          <Eyebrow>Fila por dono</Eyebrow>
          <h2 className="mt-4 text-2xl">Carga operacional visivel.</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 max-md:grid-cols-1">
            {owners.map((owner) => {
              const ownerDeliveries = filteredDeliveries.filter((delivery) => delivery.owner === owner);
              return (
                <div key={owner} className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-display text-base font-semibold">{owner}</div>
                    <Badge tone="default">{ownerDeliveries.length}</Badge>
                  </div>
                  <div className="mt-4 space-y-2">
                    {ownerDeliveries.length ? ownerDeliveries.map((delivery) => (
                      <div key={delivery.id} className="text-xs leading-relaxed text-[var(--muted)]">
                        <span className="text-[var(--text)]/85">{delivery.title}</span> / {delivery.dueDate}
                      </div>
                    )) : (
                      <div className="text-xs text-[var(--faint)]">Sem entregas para este dono.</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </section>

      <section>
        <Eyebrow>Todas as entregas</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Backlog operacional por projeto.</h2>
        {filteredDeliveries.length ? (
          <Table
            head={["Entrega", "Cliente", "Tipo", "Atualizar"]}
            rows={filteredDeliveries.map((delivery) => [
              <span key={`${delivery.id}-title`}>
                <span className="block font-semibold">{delivery.title}</span>
              <span className="text-xs text-[var(--muted)]">
                {delivery.projectId ? <Link href={`/projetos/${delivery.projectId}`} className="text-[var(--gold-light)] hover:underline">{delivery.project}</Link> : delivery.project}
              </span>
            </span>,
            delivery.clientId ? <Link key={`${delivery.id}-client`} href={`/clientes/${delivery.clientId}`} className="text-[var(--gold-light)] hover:underline">{delivery.client}</Link> : delivery.client,
            delivery.type,
            <form key={`${delivery.id}-form`} action={updateDelivery} className="grid min-w-[420px] gap-2">
              <input type="hidden" name="returnTo" value="/entregas" />
              <input type="hidden" name="id" value={delivery.id} />
              <div className="grid grid-cols-4 gap-2">
                <input name="owner" defaultValue={delivery.owner} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                <select name="status" defaultValue={delivery.rawStatus ?? "todo"} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50">
                  <option value="todo">A fazer</option>
                  <option value="in_progress">Em producao</option>
                  <option value="review">Revisao</option>
                  <option value="waiting_client">Aguardando cliente</option>
                  <option value="done">Entregue</option>
                  <option value="archived">Arquivada</option>
                </select>
                <select name="risk" defaultValue={delivery.rawRisk ?? "on_track"} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50">
                  <option value="on_track">No prazo</option>
                  <option value="today">Hoje</option>
                  <option value="waiting_client">Aguardando cliente</option>
                  <option value="late">Atrasado</option>
                </select>
                <input name="dueAt" type="date" defaultValue={delivery.dueAt ?? ""} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
              </div>
              <div className="grid grid-cols-[1fr_auto] gap-2">
                <input name="note" defaultValue={delivery.note} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                <button className="rounded-full border border-[var(--gold)]/35 px-4 py-2 text-xs font-bold text-[var(--gold-light)] transition hover:bg-[var(--gold)] hover:text-black">
                  Salvar
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <Badge tone={riskTone[delivery.risk] ?? "default"}>{delivery.risk}</Badge>
                <button
                  formAction={archiveDelivery}
                  className="rounded-full border border-red-500/25 px-4 py-2 text-xs font-bold text-red-300 transition hover:bg-red-500/10"
                >
                  Arquivar
                </button>
              </div>
            </form>,
            ])}
          />
        ) : (
          <EmptyState title="Nenhuma entrega encontrada" description="Ajuste os filtros ou crie a primeira entrega vinculada a um projeto." />
        )}
      </section>
    </div>
  );
}
