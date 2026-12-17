import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCommercialData, fmtCurrency } from "@/lib/commercial-db";
import {
  activeClients,
  diagnostics,
  proposals,
} from "@/lib/commercial-pipeline";
import { Badge, Card, Eyebrow, Metric, PageHeader, Table } from "@/components/ui";

const modules = [
  ["CRM", "/crm", "Aplicacoes, diagnosticos, propostas e fechamento."],
  ["Ofertas", "/ofertas", "Serviços, escopos, projetos e regra comercial."],
  ["Processos", "/processos", "Onboarding, rotina, papeis e SOPs."],
  ["Conteudo", "/conteudo", "Pilares, backlog e pipeline editorial."],
  ["Documentos", "/documentos", "Fontes oficiais do ecossistema."],
  ["Marca", "/marca", "Tese, tokens, voz e vocabulario."],
];

export default async function DashboardPage() {
  const { applications, totals, source } = await getCommercialData();
  const actionsToday = applications.filter((application) => application.nextActionDate === "Hoje");
  const newestApplications = applications
    .filter((application) => application.stage !== "Cliente")
    .slice(0, 4);

  return (
    <div>
      <PageHeader
        label="Dashboard"
        title="Cockpit luminus"
        description="Visao executiva do ecossistema: aplicacoes, diagnosticos, propostas, clientes ativos e proximas decisoes comerciais."
      />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric
          label="Pipeline ponderado"
          value={fmtCurrency(totals.weightedPipeline)}
          hint={`${totals.activeApplications} oportunidades abertas`}
        />
        <Metric
          label="Acoes hoje"
          value={String(totals.actionsToday)}
          hint="Fila comercial"
        />
        <Metric
          label="Alta prioridade"
          value={String(totals.highPriority)}
          hint="Fit mais forte"
        />
        <Metric
          label="Fonte"
          value={source === "supabase" ? "DB" : "Mock"}
          hint="Dados comerciais"
        />
      </section>

      <section className="mb-12 grid grid-cols-[1.1fr_.9fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Fila de hoje</Eyebrow>
              <h2 className="mt-4 text-2xl">Decisoes que movem receita.</h2>
            </div>
            <Link
              href="/crm"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-bold text-[var(--text)] transition hover:border-[var(--gold)]/40 hover:text-[var(--gold-light)]"
            >
              Abrir CRM
              <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="space-y-3">
            {actionsToday.map((application) => (
              <Link
                key={application.id}
                href="/crm"
                className="block rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-4 transition hover:border-[var(--gold)]/40 hover:bg-white/[0.05]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-base font-semibold">{application.business}</div>
                    <div className="mt-1 text-xs text-[var(--muted)]">
                      {application.name} / {application.recommendedProduct}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={application.priority === "Alta" ? "gold" : "default"}>
                      {application.priority}
                    </Badge>
                    <span className="font-mono text-xs text-[var(--muted)]">{application.score}</span>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                  {application.nextAction}
                </p>
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <Eyebrow>Resumo comercial</Eyebrow>
          <div className="mt-5 space-y-5">
            <div>
              <div className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--muted)]">
                Diagnosticos
              </div>
              <div className="mt-3 space-y-3">
                {diagnostics.map((diagnostic) => (
                  <div key={diagnostic.id} className="rounded-[1rem] border border-white/10 bg-black/20 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold">{diagnostic.lead}</span>
                      <Badge tone="gold">{diagnostic.date}</Badge>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{diagnostic.focus}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 pt-5">
              <div className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--muted)]">
                Propostas abertas
              </div>
              <div className="mt-3 space-y-3">
                {proposals.map((proposal) => (
                  <div key={proposal.id} className="rounded-[1rem] border border-white/10 bg-black/20 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold">{proposal.lead}</span>
                      <span className="font-mono text-xs text-[var(--gold-light)]">
                        {fmtCurrency(proposal.value)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{proposal.nextAction}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-2 gap-8 max-xl:grid-cols-1">
        <div>
          <Eyebrow>Aplicacoes recentes</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Entrada seletiva com score de fit.</h2>
          <Table
            head={["Lead", "Estagio", "Score", "Proximo passo"]}
            rows={newestApplications.map((application) => [
              <span key={`${application.id}-lead`}>
                <span className="block font-semibold">{application.business}</span>
                <span className="text-xs text-[var(--muted)]">{application.name}</span>
              </span>,
              <Badge key={`${application.id}-stage`} tone="default">
                {application.stage}
              </Badge>,
              <span key={`${application.id}-score`} className="font-mono text-xs text-[var(--gold-light)]">
                {application.score}/100
              </span>,
              application.nextAction,
            ])}
          />
        </div>

        <div>
          <Eyebrow>Clientes ativos</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Operacoes que precisam de ritmo.</h2>
          <div className="space-y-4">
            {activeClients.map((client) => (
              <Card key={client.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg font-semibold">{client.name}</div>
                    <div className="mt-1 text-xs text-[var(--muted)]">
                      {client.product} / {client.onboarding}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-xl font-bold text-[var(--gold-light)]">
                      {fmtCurrency(client.mrr)}
                    </div>
                    <div className="mt-1 text-xs text-[var(--muted)]">MRR</div>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
                  {client.nextMilestone}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section>
        <Eyebrow>Modulos</Eyebrow>
        <div className="mt-4 grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {modules.map(([label, href, description]) => (
            <Link key={href} href={href}>
              <Card interactive className="h-full">
                <div className="flex items-start justify-between gap-3">
                  <div className="font-display text-lg font-semibold">{label}</div>
                  <ArrowUpRight size={16} className="text-[var(--muted)]" />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{description}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
