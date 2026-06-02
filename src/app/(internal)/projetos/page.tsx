import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { createClient, createProject, updateProject } from "@/app/(internal)/operacional/actions";
import { getOperationFormOptions, getOperationsData } from "@/lib/operations-db";
import { Badge, Card, Checklist, EmptyState, Eyebrow, Metric, PageHeader, ProgressBar, SavedNotice, Table } from "@/components/ui";

export const dynamic = "force-dynamic";

const projectStatusTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  "Pre-onboarding": "default",
  Onboarding: "gold",
  "Em producao": "info",
  "Aguardando cliente": "warning",
  Ativo: "positive",
  Concluido: "positive",
  Arquivado: "danger",
};

const riskTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  Hoje: "gold",
  "No prazo": "positive",
  "Aguardando cliente": "warning",
  Atrasado: "danger",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; q?: string; status?: string; owner?: string; arquivados?: string }>;
}) {
  const { projects: operationProjects, totals: operationTotals, source } = await getOperationsData();
  const { clients } = await getOperationFormOptions();
  const { saved, q = "", status = "todos", owner = "todos", arquivados = "ocultar" } = await searchParams;
  const owners = Array.from(new Set(operationProjects.map((project) => project.owner))).filter(Boolean);
  const statuses = Array.from(new Set(operationProjects.map((project) => project.status))).filter(Boolean);
  const filteredProjects = operationProjects.filter((project) => {
    const query = q.toLowerCase();
    const queryMatch = !query || [project.name, project.client, project.product, project.owner, project.nextMilestone].some((item) => item.toLowerCase().includes(query));
    const statusMatch = status === "todos" || project.status === status;
    const ownerMatch = owner === "todos" || project.owner === owner;
    const archiveMatch = arquivados === "mostrar" || project.status !== "Arquivado";
    return queryMatch && statusMatch && ownerMatch && archiveMatch;
  });

  return (
    <div>
      <PageHeader
        label="Modulo / Projetos"
        title="Carteira de operacoes"
        description="Cada contrato vira uma operacao com escopo, dono, marco, risco e progresso. Projetos pontuais ficam separados do recorrente FLUXO."
      />
      <SavedNotice message={saved} />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="Projetos filtrados" value={String(filteredProjects.length)} hint={`${operationTotals.activeProjects} ativos`} />
        <Metric label="Progresso medio" value={`${filteredProjects.length ? Math.round(filteredProjects.reduce((sum, project) => sum + project.progress, 0) / filteredProjects.length) : 0}%`} hint="Filtro atual" />
        <Metric label="Aguardando cliente" value={String(filteredProjects.filter((project) => project.status === "Aguardando cliente").length)} hint="Insumo/aprovacao" />
        <Metric label="Fonte" value={source === "supabase" ? "DB" : "Demo"} hint="Projetos e contratos" />
      </section>

      <section className="mb-8 rounded-[2rem] border border-white/10 bg-white/[0.03] p-3 backdrop-blur-2xl">
        <form className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 min-w-72 flex-1 items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 text-sm text-[var(--muted)]">
            <Search size={15} />
            <input name="q" defaultValue={q} placeholder="Buscar projeto, cliente, produto ou marco" className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--faint)]" />
          </div>
          <select name="status" defaultValue={status} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="todos">Todos status</option>
            {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select name="owner" defaultValue={owner} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="todos">Todos donos</option>
            {owners.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select name="arquivados" defaultValue={arquivados} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="ocultar">Ocultar arquivados</option>
            <option value="mostrar">Mostrar arquivados</option>
          </select>
          <button className="h-10 rounded-full bg-[var(--gold)] px-5 text-sm font-bold text-black transition hover:scale-[1.02]">Filtrar</button>
        </form>
      </section>

      <section className="mb-12 grid grid-cols-2 gap-5 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Novo cliente</Eyebrow>
          <h2 className="mt-4 text-2xl">Criar cliente direto na operacao.</h2>
          <form action={createClient} className="mt-6 grid gap-3">
            <input type="hidden" name="returnTo" value="/projetos" />
            <input name="name" required placeholder="Nome do cliente" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
              <input name="product" placeholder="Produto / oferta" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="owner" defaultValue="Diogo" placeholder="Dono" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            </div>
            <select name="status" defaultValue="active" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
              <option value="active">Ativo</option>
              <option value="onboarding">Onboarding</option>
              <option value="paused">Pausado</option>
            </select>
            <textarea name="notes" placeholder="Notas iniciais" className="min-h-24 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <button className="rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black transition hover:scale-[1.02]">
              Criar cliente
            </button>
          </form>
        </Card>

        <Card>
          <Eyebrow>Novo projeto</Eyebrow>
          <h2 className="mt-4 text-2xl">Abrir projeto com escopo e prazo.</h2>
          <form action={createProject} className="mt-6 grid gap-3">
            <input type="hidden" name="returnTo" value="/projetos" />
            <select name="clientId" required className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
              <option value="">Cliente</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>{client.name}</option>
              ))}
            </select>
            <input name="name" required placeholder="Nome do projeto" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
              <input name="product" placeholder="Produto" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="owner" defaultValue="Diogo" placeholder="Dono" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            </div>
            <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
              <select name="status" defaultValue="pre_onboarding" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="pre_onboarding">Pre-onboarding</option>
                <option value="onboarding">Onboarding</option>
                <option value="in_progress">Em producao</option>
                <option value="waiting_client">Aguardando cliente</option>
                <option value="active">Ativo</option>
                <option value="done">Concluido</option>
                <option value="archived">Arquivado</option>
              </select>
              <select name="risk" defaultValue="on_track" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="on_track">No prazo</option>
                <option value="today">Hoje</option>
                <option value="waiting_client">Aguardando cliente</option>
                <option value="late">Atrasado</option>
              </select>
              <input name="progress" type="number" min="0" max="100" defaultValue="0" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            </div>
            <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
              <input name="startAt" type="date" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="dueAt" type="date" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            </div>
            <input name="nextMilestone" placeholder="Proximo marco" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <textarea name="scope" placeholder={"Escopo, um item por linha"} className="min-h-24 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <button className="rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black transition hover:scale-[1.02]">
              Criar projeto
            </button>
          </form>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-2 gap-5 max-xl:grid-cols-1">
        {filteredProjects.length ? filteredProjects.map((project) => (
          <Card key={project.id} interactive>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link href={`/projetos/${project.id}`} className="font-display text-xl font-semibold transition hover:text-[var(--gold-light)]">
                  {project.name}
                </Link>
                <div className="mt-1 text-xs text-[var(--muted)]">
                  {project.clientId ? (
                    <Link href={`/clientes/${project.clientId}`} className="text-[var(--gold-light)] hover:underline">
                      {project.client}
                    </Link>
                  ) : project.client} / {project.product} / dono {project.owner}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge tone={projectStatusTone[project.status] ?? "default"}>{project.status}</Badge>
                <Badge tone={riskTone[project.risk] ?? "default"}>{project.risk}</Badge>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between text-xs text-[var(--muted)]">
                <span>Progresso</span>
                <span>{project.progress}%</span>
              </div>
              <ProgressBar value={project.progress} />
            </div>

            <p className="mt-5 border-l-2 border-[var(--gold)] pl-4 text-sm leading-relaxed text-[var(--text)]/85">
              {project.nextMilestone}
            </p>

            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-xs max-md:grid-cols-1">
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

            <div className="mt-5">
              <Checklist items={project.scope} />
            </div>

            <form action={updateProject} className="mt-6 grid gap-3 border-t border-white/10 pt-5">
              <input type="hidden" name="returnTo" value="/projetos" />
              <input type="hidden" name="id" value={project.id} />
              <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
                <select name="status" defaultValue={project.rawStatus ?? ""} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50">
                  <option value="pre_onboarding">Pre-onboarding</option>
                  <option value="onboarding">Onboarding</option>
                  <option value="in_progress">Em producao</option>
                  <option value="waiting_client">Aguardando cliente</option>
                  <option value="active">Ativo</option>
                  <option value="done">Concluido</option>
                  <option value="archived">Arquivado</option>
                </select>
                <select name="risk" defaultValue={project.rawRisk ?? "on_track"} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50">
                  <option value="on_track">No prazo</option>
                  <option value="today">Hoje</option>
                  <option value="waiting_client">Aguardando cliente</option>
                  <option value="late">Atrasado</option>
                </select>
                <input name="progress" type="number" min="0" max="100" defaultValue={project.progress} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
              </div>
              <div className="grid grid-cols-[1fr_1fr_auto] gap-3 max-md:grid-cols-1">
                <input name="owner" defaultValue={project.owner} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                <input name="dueAt" type="date" defaultValue={project.dueAt ?? ""} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                <button className="rounded-full border border-[var(--gold)]/35 px-4 py-2 text-xs font-bold text-[var(--gold-light)] transition hover:bg-[var(--gold)] hover:text-black">
                  Atualizar
                </button>
              </div>
              <input name="nextMilestone" defaultValue={project.nextMilestone} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
            </form>
          </Card>
        )) : (
          <div className="col-span-2 max-xl:col-span-1">
            <EmptyState title="Nenhum projeto encontrado" description="Ajuste os filtros ou crie um projeto para a operacao aparecer aqui." />
          </div>
        )}
      </section>

      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>Mapa rapido</Eyebrow>
            <h2 className="mt-4 text-2xl">Projetos, donos e proximos marcos.</h2>
          </div>
          <Link
            href="/processos"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-bold text-[var(--text)] transition hover:border-[var(--gold)]/40 hover:text-[var(--gold-light)]"
          >
            Ver processos
            <ArrowUpRight size={14} />
          </Link>
        </div>
        {filteredProjects.length ? (
          <Table
            head={["Cliente", "Projeto", "Status", "Dono", "Marco"]}
            rows={filteredProjects.map((project) => [
              project.clientId ? <Link key={`${project.id}-client`} href={`/clientes/${project.clientId}`} className="text-[var(--gold-light)] hover:underline">{project.client}</Link> : project.client,
              <Link key={`${project.id}-project`} href={`/projetos/${project.id}`} className="font-semibold text-[var(--text)] hover:text-[var(--gold-light)]">{project.name}</Link>,
              <Badge key={`${project.id}-status`} tone={projectStatusTone[project.status] ?? "default"}>
                {project.status}
              </Badge>,
              project.owner,
              project.nextMilestone,
            ])}
          />
        ) : (
          <EmptyState title="Mapa vazio" description="Nenhum projeto corresponde aos filtros atuais." />
        )}
      </section>
    </div>
  );
}
