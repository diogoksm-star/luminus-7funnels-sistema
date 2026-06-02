import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCommercialData, fmtCurrency, pipelineStages } from "@/lib/commercial-db";
import {
  diagnostics,
  proposals,
} from "@/lib/commercial-pipeline";
import { Badge, Card, Eyebrow, Metric, PageHeader, Table } from "@/components/ui";
import { approveFit, closeClient, scheduleDiagnostic, sendProposal } from "./actions";

const priorityTone: Record<string, string> = {
  Alta: "gold",
  Media: "info",
  Baixa: "default",
};

const statusTone: Record<string, string> = {
  Novo: "default",
  Aprovado: "positive",
  "Diagnostico marcado": "gold",
  "Proposta enviada": "info",
  Contrato: "positive",
  Recusado: "danger",
};

function LeadAction({ leadId, stage }: { leadId: string; stage: string }) {
  const action =
    stage === "Aplicacao"
      ? { label: "Aprovar fit", fn: approveFit }
      : stage === "Fit aprovado"
        ? { label: "Marcar diagnostico", fn: scheduleDiagnostic }
        : stage === "Diagnostico"
          ? { label: "Enviar proposta", fn: sendProposal }
          : stage === "Proposta" || stage === "Fechamento"
            ? { label: "Fechar cliente", fn: closeClient }
            : null;

  if (!action) {
    return (
      <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[var(--faint)]">
        Sem acao
      </span>
    );
  }

  return (
    <form action={action.fn}>
      <input type="hidden" name="leadId" value={leadId} />
      <button
        type="submit"
        className="rounded-full border border-[var(--gold)]/30 bg-[var(--gold-dim)] px-3 py-1.5 font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[var(--gold-light)] transition hover:border-[var(--gold)]/60 hover:bg-[var(--gold)] hover:text-black"
      >
        {action.label}
      </button>
    </form>
  );
}

export default async function CrmPage() {
  const { applications, totals, source } = await getCommercialData();

  return (
    <div>
      <PageHeader
        label="Modulo / CRM"
        title="Aplicacoes e pipeline"
        description="Entrada seletiva, score de fit, diagnostico, proposta e fechamento. Lead sem proximo passo nao existe."
      />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="Aplicacoes abertas" value={String(totals.activeApplications)} hint="Antes de virar cliente" />
        <Metric label="Pipeline ponderado" value={fmtCurrency(totals.weightedPipeline)} hint="Valor esperado" />
        <Metric label="Acoes hoje" value={String(totals.actionsToday)} hint="Fila Diogo" />
        <Metric label="Fonte" value={source === "supabase" ? "DB" : "Mock"} hint="Dados do CRM" />
      </section>

      <section className="mb-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>Pipeline</Eyebrow>
            <h2 className="mt-4 text-2xl">Da aplicacao ao cliente ativo.</h2>
          </div>
          <Link
            href="/aplicar"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black shadow-[0_0_30px_var(--gold-glow)] transition hover:scale-105 hover:bg-[var(--gold-light)]"
          >
            Ver formulario publico
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-6 gap-3 overflow-x-auto pb-2">
          {pipelineStages.map((stage) => {
            const stageApplications = applications.filter((application) => application.stage === stage);
            return (
              <div key={stage} className="min-w-64 rounded-[1.5rem] border border-white/10 bg-white/[0.025]">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <span className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                    {stage}
                  </span>
                  <Badge tone="default">{stageApplications.length}</Badge>
                </div>
                <div className="min-h-72 space-y-3 p-3">
                  {stageApplications.map((application) => (
                    <Card key={application.id} className="rounded-[1.25rem] p-4" interactive>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link
                            href={`/crm/${application.id}`}
                            className="text-sm font-semibold transition hover:text-[var(--gold-light)]"
                          >
                            {application.business}
                          </Link>
                          <div className="mt-1 text-xs text-[var(--muted)]">{application.name}</div>
                        </div>
                        <Badge tone={priorityTone[application.priority]}>{application.priority}</Badge>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <span className="font-mono text-xs text-[var(--gold-light)]">
                          {application.score}/100
                        </span>
                        <span className="font-mono text-xs text-[var(--muted)]">
                          {fmtCurrency(application.value)}
                        </span>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">
                        {application.nextActionDate}: {application.nextAction}
                      </p>
                      <div className="mt-4 border-t border-white/10 pt-3">
                        <LeadAction leadId={application.id} stage={application.stage} />
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-12 grid grid-cols-[1.1fr_.9fr] gap-8 max-xl:grid-cols-1">
        <div>
          <Eyebrow>Aplicacoes</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Score, contexto e produto indicado.</h2>
          <Table
            head={["Lead", "Fit", "Receita", "Gargalo", "Produto", "Status"]}
            rows={applications.map((application) => [
              <span key={`${application.id}-lead`}>
                <Link
                  href={`/crm/${application.id}`}
                  className="block font-semibold transition hover:text-[var(--gold-light)]"
                >
                  {application.business}
                </Link>
                <span className="text-xs text-[var(--muted)]">
                  {application.name} / {application.source}
                </span>
              </span>,
              <span key={`${application.id}-score`} className="font-mono text-xs text-[var(--gold-light)]">
                {application.score}/100
              </span>,
              application.revenue,
              application.bottleneck,
              <Badge key={`${application.id}-product`} tone="default">
                {application.recommendedProduct}
              </Badge>,
              <Badge key={`${application.id}-status`} tone={statusTone[application.status]}>
                {application.status}
              </Badge>,
            ])}
          />
        </div>

        <div className="space-y-8">
          <div>
            <Eyebrow>Diagnosticos</Eyebrow>
            <h2 className="mb-6 mt-4 text-2xl">Calls que precisam de preparo.</h2>
            <div className="space-y-4">
              {diagnostics.map((diagnostic) => (
                <Card key={diagnostic.id}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-display text-lg font-semibold">{diagnostic.lead}</div>
                    <Badge tone="gold">{diagnostic.date}</Badge>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{diagnostic.focus}</p>
                  <p className="mt-3 border-l-2 border-[var(--gold)] pl-3 text-xs leading-relaxed text-[var(--text)]/85">
                    {diagnostic.output}
                  </p>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <Eyebrow>Propostas</Eyebrow>
            <h2 className="mb-6 mt-4 text-2xl">Follow-up e fechamento.</h2>
            <div className="space-y-4">
              {proposals.map((proposal) => (
                <Card key={proposal.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="font-display text-lg font-semibold">{proposal.lead}</div>
                      <div className="mt-1 text-xs text-[var(--muted)]">{proposal.product}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-xs text-[var(--gold-light)]">
                        {fmtCurrency(proposal.value)}
                      </div>
                      <div className="mt-1 text-xs text-[var(--muted)]">{proposal.status}</div>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
                    {proposal.nextAction}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section>
        <Eyebrow>Notas de decisao</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">O que observar antes de aprovar fit.</h2>
        <div className="grid grid-cols-3 gap-5 max-lg:grid-cols-1">
          {applications.slice(0, 3).map((application) => (
            <Card key={`${application.id}-note`}>
              <div className="flex items-center justify-between gap-3">
                <div className="font-display text-base font-semibold">{application.business}</div>
                <Badge tone={priorityTone[application.priority]}>{application.priority}</Badge>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{application.notes}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
