import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { fmtCurrency, getClientsList } from "@/lib/operations-db";
import { Badge, Card, EmptyState, Eyebrow, Metric, PageHeader, Table } from "@/components/ui";

export const dynamic = "force-dynamic";

const statusTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  Ativo: "positive",
  Onboarding: "gold",
  Pausado: "warning",
  Encerrado: "danger",
};

function matches(value: string, query: string) {
  return value.toLowerCase().includes(query.toLowerCase());
}

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; owner?: string; arquivados?: string }>;
}) {
  const clients = await getClientsList();
  const { q = "", status = "todos", owner = "todos", arquivados = "ocultar" } = await searchParams;
  const owners = Array.from(new Set(clients.map((client) => client.owner))).filter(Boolean);
  const statuses = Array.from(new Set(clients.map((client) => client.status))).filter(Boolean);
  const filteredClients = clients.filter((client) => {
    const queryMatch = !q || [client.name, client.product, client.owner, client.notes].some((item) => matches(item, q));
    const statusMatch = status === "todos" || client.status === status;
    const ownerMatch = owner === "todos" || client.owner === owner;
    const archiveMatch = arquivados === "mostrar" || client.status !== "Encerrado";
    return queryMatch && statusMatch && ownerMatch && archiveMatch;
  });

  const totalMrr = filteredClients.reduce((sum, client) => sum + client.mrr, 0);
  const openRevenue = filteredClients.reduce((sum, client) => sum + client.openRevenue, 0);

  return (
    <div>
      <PageHeader
        label="Modulo / Clientes"
        title="Carteira de clientes"
        description="Indice geral das contas ativas, projetos, entregas e receita vinculada."
      />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="Clientes" value={String(filteredClients.length)} hint={`${clients.length} no total`} />
        <Metric label="MRR filtrado" value={fmtCurrency(totalMrr)} hint="Contratos vinculados" />
        <Metric label="Receita aberta" value={fmtCurrency(openRevenue)} hint="Recebiveis nao recebidos" />
        <Metric label="Entregas abertas" value={String(filteredClients.reduce((sum, client) => sum + client.openDeliveries, 0))} hint="Fila da carteira" />
      </section>

      <section className="mb-8 rounded-[2rem] border border-white/10 bg-white/[0.03] p-3 backdrop-blur-2xl">
        <form className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 min-w-72 flex-1 items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 text-sm text-[var(--muted)]">
            <Search size={15} />
            <input
              name="q"
              defaultValue={q}
              placeholder="Buscar cliente, produto, dono ou nota"
              className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--faint)]"
            />
          </div>
          <select name="status" defaultValue={status} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="todos">Todos status</option>
            {statuses.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <select name="owner" defaultValue={owner} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="todos">Todos donos</option>
            {owners.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <select name="arquivados" defaultValue={arquivados} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="ocultar">Ocultar encerrados</option>
            <option value="mostrar">Mostrar encerrados</option>
          </select>
          <button className="h-10 rounded-full bg-[var(--gold)] px-5 text-sm font-bold text-black transition hover:scale-[1.02]">
            Filtrar
          </button>
        </form>
      </section>

      <section className="mb-12 grid grid-cols-2 gap-5 max-xl:grid-cols-1">
        {filteredClients.length ? filteredClients.map((client) => (
          <Card key={client.id} interactive>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link href={`/clientes/${client.id}`} className="font-display text-xl font-semibold transition hover:text-[var(--gold-light)]">
                  {client.name}
                </Link>
                <div className="mt-1 text-xs text-[var(--muted)]">{client.product} / dono {client.owner}</div>
              </div>
              <Badge tone={statusTone[client.status] ?? "default"}>{client.status}</Badge>
            </div>
            <div className="mt-5 grid grid-cols-4 gap-3 text-xs max-md:grid-cols-2">
              <div>
                <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">Projetos</div>
                <div className="mt-1 text-[var(--text)]/85">{client.projectsCount}</div>
              </div>
              <div>
                <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">Entregas</div>
                <div className="mt-1 text-[var(--text)]/85">{client.openDeliveries}</div>
              </div>
              <div>
                <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">MRR</div>
                <div className="mt-1 text-[var(--gold-light)]">{fmtCurrency(client.mrr)}</div>
              </div>
              <div>
                <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">Aberto</div>
                <div className="mt-1 text-[var(--text)]/85">{fmtCurrency(client.openRevenue)}</div>
              </div>
            </div>
            <p className="mt-5 min-h-12 text-sm leading-relaxed text-[var(--muted)]">
              {client.notes || "Sem notas registradas."}
            </p>
            <Link href={`/clientes/${client.id}`} className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-bold text-[var(--gold-light)] transition hover:border-[var(--gold)]/40">
              Abrir cliente
              <ArrowUpRight size={14} />
            </Link>
          </Card>
        )) : (
          <div className="col-span-2 max-xl:col-span-1">
            <EmptyState title="Nenhum cliente encontrado" description="Ajuste os filtros ou crie um cliente em Projetos para iniciar a carteira." />
          </div>
        )}
      </section>

      <section>
        <Eyebrow>Mapa rapido</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Clientes, donos e receita.</h2>
        {filteredClients.length ? (
          <Table
            head={["Cliente", "Status", "Dono", "Projetos", "MRR", "Aberto"]}
            rows={filteredClients.map((client) => [
              <Link key={`${client.id}-name`} href={`/clientes/${client.id}`} className="font-semibold text-[var(--text)] hover:text-[var(--gold-light)]">{client.name}</Link>,
              <Badge key={`${client.id}-status`} tone={statusTone[client.status] ?? "default"}>{client.status}</Badge>,
              client.owner,
              String(client.projectsCount),
              fmtCurrency(client.mrr),
              fmtCurrency(client.openRevenue),
            ])}
          />
        ) : (
          <EmptyState title="Mapa vazio" description="Nenhum cliente corresponde aos filtros atuais." />
        )}
      </section>
    </div>
  );
}
