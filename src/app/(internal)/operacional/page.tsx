import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { quickDeliveryStatus, quickProjectStatus, quickReceivableStatus } from "@/app/(internal)/operacional/actions";
import { commercialTotals, fmtCurrency as fmtCommercial } from "@/lib/commercial-pipeline";
import { fmtCurrency, getOperationsData } from "@/lib/operations-db";
import { Badge, Card, EmptyState, Eyebrow, Metric, PageHeader, SavedNotice, Table } from "@/components/ui";

export const dynamic = "force-dynamic";

const modules = [
  ["Projetos", "/projetos", "Carteira de operacoes, progresso e marcos."],
  ["Entregas", "/entregas", "Fila de producao, risco e dono."],
  ["Financeiro", "/financeiro", "MRR, recebiveis e contratos."],
  ["Processos", "/processos", "SOPs, rotinas e regras de operacao."],
];

const deliveryTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  "A fazer": "default",
  "Em producao": "info",
  Revisao: "gold",
  "Aguardando cliente": "warning",
  Entregue: "positive",
  Arquivada: "danger",
};

const projectTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  "Pre-onboarding": "default",
  Onboarding: "gold",
  "Em producao": "info",
  "Aguardando cliente": "warning",
  Ativo: "positive",
  Concluido: "positive",
  Arquivado: "danger",
};

const revenueTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  Previsto: "default",
  Confirmado: "gold",
  Recebido: "positive",
  Atrasado: "danger",
  Cancelado: "danger",
};

function isTodayOrLate(value: string) {
  if (!value) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const date = new Date(`${value}T12:00:00`);
  date.setHours(0, 0, 0, 0);
  return date <= today;
}

export default async function OperationalPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const {
    projects: operationProjects,
    deliveries,
    contracts,
    receivables,
    totals: operationTotals,
    source,
  } = await getOperationsData();
  const riskyDeliveries = deliveries.filter(
    (delivery) => delivery.status !== "Arquivada" && (delivery.risk === "Hoje" || delivery.risk === "Atrasado" || delivery.status === "Aguardando cliente" || isTodayOrLate(delivery.dueAt)),
  );
  const openProjects = operationProjects.filter((project) => project.status !== "Concluido" && project.status !== "Arquivado");
  const riskyProjects = openProjects.filter((project) => project.risk === "Hoje" || project.risk === "Atrasado" || project.status === "Aguardando cliente");
  const openReceivables = receivables.filter((item) => item.status !== "Recebido" && item.status !== "Cancelado");
  const urgentReceivables = openReceivables.filter((item) => item.status === "Atrasado" || isTodayOrLate(item.dueAt));
  const dailyActions = [
    ...riskyDeliveries.slice(0, 4).map((delivery) => ({
      id: `delivery-${delivery.id}`,
      href: delivery.projectId ? `/projetos/${delivery.projectId}` : "/entregas",
      title: delivery.title,
      meta: `${delivery.client} / ${delivery.owner} / ${delivery.dueDate}`,
      badge: delivery.status,
      tone: deliveryTone[delivery.status] ?? "default",
    })),
    ...urgentReceivables.slice(0, 3).map((item) => ({
      id: `receivable-${item.id}`,
      href: item.clientId ? `/clientes/${item.clientId}` : "/financeiro",
      title: item.description,
      meta: `${item.client} / ${fmtCurrency(item.value)} / ${item.dueDate}`,
      badge: item.status,
      tone: revenueTone[item.status] ?? "default",
    })),
  ];

  return (
    <div>
      <PageHeader
        label="Modulo / Operacional"
        title="Centro de controle"
        description="Resumo pos-venda: contratos viram projetos, projetos viram entregas, entregas sustentam receita e retencao."
      />
      <SavedNotice message={saved} />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="MRR operacional" value={fmtCurrency(operationTotals.mrr)} hint={`${contracts.filter((contract) => contract.status !== "Cancelado").length} contratos ativos`} />
        <Metric label="Pipeline comercial" value={fmtCommercial(commercialTotals.weightedPipeline)} hint="Entrada futura" />
        <Metric label="Projetos ativos" value={String(operationTotals.activeProjects)} hint={`${operationTotals.averageProgress}% medio`} />
        <Metric label="Fonte operacao" value={source === "supabase" ? "DB" : "Demo"} hint={`${operationTotals.openDeliveries} entregas abertas`} />
      </section>

      <section className="mb-12 grid grid-cols-[1.1fr_.9fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Mesa do dia</Eyebrow>
          <h2 className="mt-4 text-2xl">O que precisa de acao agora.</h2>
          <div className="mt-6 space-y-3">
            {dailyActions.length ? dailyActions.map((action) => (
              <Link key={action.id} href={action.href} className="block rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-4 transition hover:border-[var(--gold)]/40">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{action.title}</div>
                    <div className="mt-1 text-xs text-[var(--muted)]">{action.meta}</div>
                  </div>
                  <Badge tone={action.tone}>{action.badge}</Badge>
                </div>
              </Link>
            )) : (
              <EmptyState title="Nada urgente agora" description="Sem entrega para hoje/atrasada e sem recebivel vencido no momento." />
            )}
          </div>
        </Card>

        <Card>
          <Eyebrow>Atalhos</Eyebrow>
          <h2 className="mt-4 text-2xl">Abrir o modulo certo sem procurar.</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 max-md:grid-cols-1">
            {modules.map(([label, href, description]) => (
              <Link
                key={href}
                href={href}
                className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-4 transition hover:border-[var(--gold)]/40 hover:bg-white/[0.05]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-base font-semibold">{label}</span>
                  <ArrowUpRight size={15} className="text-[var(--gold-light)]" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{description}</p>
              </Link>
            ))}
          </div>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-3 gap-6 max-2xl:grid-cols-2 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Projetos em risco</Eyebrow>
          <h2 className="mt-4 text-2xl">Operacoes que pedem decisao.</h2>
          <div className="mt-6 space-y-3">
            {riskyProjects.length ? riskyProjects.slice(0, 5).map((project) => (
              <div key={project.id} className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link href={`/projetos/${project.id}`} className="text-sm font-semibold transition hover:text-[var(--gold-light)]">{project.name}</Link>
                    <div className="mt-1 text-xs text-[var(--muted)]">{project.client} / {project.owner}</div>
                  </div>
                  <Badge tone={projectTone[project.status] ?? "default"}>{project.status}</Badge>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">{project.nextMilestone}</p>
                <form action={quickProjectStatus} className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                  <input type="hidden" name="returnTo" value="/operacional" />
                  <input type="hidden" name="id" value={project.id} />
                  <input type="hidden" name="progress" value={project.progress} />
                  <input type="hidden" name="risk" value={project.rawRisk} />
                  <button name="status" value="active" className="rounded-full border border-white/10 px-3 py-1.5 text-xs font-bold text-[var(--text)] transition hover:border-[var(--gold)]/40 hover:text-[var(--gold-light)]">
                    Retomar
                  </button>
                  <button name="status" value="waiting_client" className="rounded-full border border-amber-500/25 px-3 py-1.5 text-xs font-bold text-amber-200 transition hover:bg-amber-500/10">
                    Com cliente
                  </button>
                  <button name="status" value="done" className="rounded-full border border-emerald-500/25 px-3 py-1.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/10">
                    Concluir
                  </button>
                </form>
              </div>
            )) : (
              <EmptyState title="Sem projeto em risco" description="Projetos atrasados, para hoje ou aguardando cliente aparecem aqui." />
            )}
          </div>
        </Card>

        <Card>
          <Eyebrow>Entregas criticas</Eyebrow>
          <h2 className="mt-4 text-2xl">Prazo, cliente ou atraso.</h2>
          <div className="mt-6 space-y-3">
            {riskyDeliveries.length ? riskyDeliveries.slice(0, 5).map((delivery) => (
              <div key={delivery.id} className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link href={delivery.projectId ? `/projetos/${delivery.projectId}` : "/entregas"} className="text-sm font-semibold transition hover:text-[var(--gold-light)]">{delivery.title}</Link>
                    <div className="mt-1 text-xs text-[var(--muted)]">{delivery.client} / {delivery.dueDate}</div>
                  </div>
                  <Badge tone={deliveryTone[delivery.status] ?? "default"}>{delivery.status}</Badge>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">{delivery.note || "Sem nota operacional."}</p>
                <form action={quickDeliveryStatus} className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                  <input type="hidden" name="returnTo" value="/operacional" />
                  <input type="hidden" name="id" value={delivery.id} />
                  <input type="hidden" name="risk" value={delivery.rawRisk} />
                  <button name="status" value="in_progress" className="rounded-full border border-white/10 px-3 py-1.5 text-xs font-bold text-[var(--text)] transition hover:border-[var(--gold)]/40 hover:text-[var(--gold-light)]">
                    Em producao
                  </button>
                  <button name="status" value="waiting_client" className="rounded-full border border-amber-500/25 px-3 py-1.5 text-xs font-bold text-amber-200 transition hover:bg-amber-500/10">
                    Com cliente
                  </button>
                  <button name="status" value="done" className="rounded-full border border-emerald-500/25 px-3 py-1.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/10">
                    Entregue
                  </button>
                </form>
              </div>
            )) : (
              <EmptyState title="Sem entrega critica" description="Fila sem itens para hoje, atrasados ou aguardando cliente." />
            )}
          </div>
        </Card>

        <Card>
          <Eyebrow>Receita aberta</Eyebrow>
          <h2 className="mt-4 text-2xl">Dinheiro que precisa acompanhamento.</h2>
          <div className="mt-6 space-y-3">
            {openReceivables.length ? openReceivables.slice(0, 5).map((item) => (
              <div key={item.id} className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link href={item.clientId ? `/clientes/${item.clientId}` : "/financeiro"} className="text-sm font-semibold transition hover:text-[var(--gold-light)]">{item.description}</Link>
                    <div className="mt-1 text-xs text-[var(--muted)]">{item.client} / {item.dueDate}</div>
                  </div>
                  <Badge tone={revenueTone[item.status] ?? "default"}>{item.status}</Badge>
                </div>
                <div className="mt-3 font-mono text-xs text-[var(--gold-light)]">{fmtCurrency(item.value)}</div>
                <form action={quickReceivableStatus} className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                  <input type="hidden" name="returnTo" value="/operacional" />
                  <input type="hidden" name="id" value={item.id} />
                  <button name="status" value="confirmed" className="rounded-full border border-[var(--gold)]/35 px-3 py-1.5 text-xs font-bold text-[var(--gold-light)] transition hover:bg-[var(--gold)] hover:text-black">
                    Confirmar
                  </button>
                  <button name="status" value="received" className="rounded-full border border-emerald-500/25 px-3 py-1.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/10">
                    Recebido
                  </button>
                  <button name="status" value="overdue" className="rounded-full border border-red-500/25 px-3 py-1.5 text-xs font-bold text-red-300 transition hover:bg-red-500/10">
                    Atrasado
                  </button>
                </form>
              </div>
            )) : (
              <EmptyState title="Sem receita aberta" description="Recebiveis previstos, confirmados ou atrasados aparecem aqui." />
            )}
          </div>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-2 gap-8 max-xl:grid-cols-1">
        <div>
          <Eyebrow>Projetos ativos</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Operacoes em andamento.</h2>
          <Table
            head={["Cliente", "Projeto", "Status", "Marco"]}
            rows={openProjects.slice(0, 8).map((project) => [
              project.clientId ? <Link key={`${project.id}-client`} href={`/clientes/${project.clientId}`} className="text-[var(--gold-light)] hover:underline">{project.client}</Link> : project.client,
              <Link key={`${project.id}-project`} href={`/projetos/${project.id}`} className="font-semibold text-[var(--text)] hover:text-[var(--gold-light)]">{project.name}</Link>,
              <Badge key={`${project.id}-status`} tone={projectTone[project.status] ?? "default"}>{project.status}</Badge>,
              project.nextMilestone,
            ])}
          />
        </div>

        <div>
          <Eyebrow>Receita</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Recebiveis do ciclo.</h2>
          <Table
            head={["Cliente", "Tipo", "Valor", "Status"]}
            rows={openReceivables.slice(0, 8).map((item) => [
              item.clientId ? <Link key={`${item.id}-client`} href={`/clientes/${item.clientId}`} className="text-[var(--gold-light)] hover:underline">{item.client}</Link> : item.client,
              item.type,
              <span key={`${item.id}-value`} className="font-mono text-xs text-[var(--gold-light)]">
                {fmtCurrency(item.value)}
              </span>,
              <Badge key={`${item.id}-status`} tone={revenueTone[item.status] ?? "default"}>{item.status}</Badge>,
            ])}
          />
        </div>
      </section>
    </div>
  );
}
