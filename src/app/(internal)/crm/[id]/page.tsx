import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getLeadDetail, fmtCurrency } from "@/lib/commercial-db";
import { Badge, Card, Eyebrow, Metric, PageHeader, Table } from "@/components/ui";
import { approveFit, closeClient, scheduleDiagnostic, sendProposal } from "../actions";
import { LeadRunChecklist } from "./run-checklist";

type PageProps = {
  params: Promise<{ id: string }>;
};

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

const runTone: Record<string, string> = {
  in_progress: "gold",
  scheduled: "info",
  review: "warning",
  done: "positive",
  blocked: "danger",
  not_started: "default",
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
      <Badge tone="positive">
        Sem proxima acao
      </Badge>
    );
  }

  return (
    <form action={action.fn}>
      <input type="hidden" name="leadId" value={leadId} />
      <button
        type="submit"
        className="rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black shadow-[0_0_30px_var(--gold-glow)] transition hover:scale-105 hover:bg-[var(--gold-light)]"
      >
        {action.label}
      </button>
    </form>
  );
}

function answerValue(value: unknown) {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "string") return value;
  if (value === null || value === undefined) return "-";
  return String(value);
}

export default async function LeadDetailPage({ params }: PageProps) {
  const { id } = await params;
  const detail = await getLeadDetail(id);
  if (!detail) notFound();

  const { lead, application, runs } = detail;
  const answers = application?.answers ?? {};
  const answerRows = Object.entries(answers).map(([key, value]) => [
    <span key={`${key}-label`} className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
      {key}
    </span>,
    answerValue(value),
  ]);

  return (
    <div>
      <Link
        href="/crm"
        className="mb-6 inline-flex items-center gap-2 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)] transition hover:text-[var(--gold-light)]"
      >
        <ArrowLeft size={14} />
        Voltar para CRM
      </Link>

      <PageHeader
        label={`Lead / ${lead.stage}`}
        title={lead.business}
        description={`${lead.name} entrou via ${lead.source}. Produto indicado: ${lead.recommendedProduct}.`}
      />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="Score" value={`${lead.score}/100`} hint="Fit interno" />
        <Metric label="Produto" value={lead.recommendedProduct} hint="Recomendacao" />
        <Metric label="Valor" value={fmtCurrency(lead.value)} hint="Contrato estimado" />
        <Metric label="Probabilidade" value={`${lead.probability}%`} hint="Pipeline" />
      </section>

      <section className="mb-12 grid grid-cols-[1fr_.8fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Eyebrow>Decisao comercial</Eyebrow>
              <h2 className="mt-4 text-2xl">Contexto para o proximo movimento.</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone={priorityTone[lead.priority]}>{lead.priority}</Badge>
              <Badge tone={statusTone[lead.status]}>{lead.status}</Badge>
            </div>
          </div>
          <p className="mt-5 border-l-2 border-[var(--gold)] pl-4 text-sm leading-relaxed text-[var(--text)]/85">
            {lead.nextAction}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{lead.notes}</p>
          <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-5">
            <LeadAction leadId={lead.id} stage={lead.stage} />
            <Link
              href="/processos/sop-fit"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-bold text-[var(--text)] transition hover:border-[var(--gold)]/40 hover:text-[var(--gold-light)]"
            >
              Abrir SOP
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </Card>

        <Card>
          <Eyebrow>Contato</Eyebrow>
          <div className="mt-5 space-y-4 text-sm">
            <div>
              <div className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--muted)]">Nome</div>
              <div className="mt-1">{lead.name}</div>
            </div>
            <div>
              <div className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--muted)]">Email</div>
              <div className="mt-1">{application?.email ?? "-"}</div>
            </div>
            <div>
              <div className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--muted)]">WhatsApp</div>
              <div className="mt-1">{application?.whatsapp ?? "-"}</div>
            </div>
            <div>
              <div className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--muted)]">Orcamento</div>
              <div className="mt-1">{application?.budget ?? "-"}</div>
            </div>
          </div>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-2 gap-8 max-xl:grid-cols-1">
        <div>
          <Eyebrow>Aplicacao</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Respostas originais.</h2>
          <Table
            head={["Campo", "Resposta"]}
            rows={
              answerRows.length
                ? answerRows
                : [["Sem respostas", "A aplicacao nao possui answers estruturados."]]
            }
          />
        </div>

        <div>
          <Eyebrow>Processos vinculados</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Execucoes abertas para este lead.</h2>
          <div className="space-y-4">
            {runs.map((run) => {
              const done = run.items.filter((item) => item.checked).length;
              return (
                <Card key={run.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="font-display text-lg font-semibold">{run.title}</div>
                      <div className="mt-1 text-xs text-[var(--muted)]">{run.process_id}</div>
                    </div>
                    <Badge tone={runTone[run.status] ?? "default"}>{run.status}</Badge>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{run.next_step}</p>
                  <div className="mt-4 text-xs text-[var(--faint)]">
                    Checklist: {done}/{run.items.length}
                  </div>
                  <LeadRunChecklist items={run.items} processId={run.process_id} />
                </Card>
              );
            })}
            {!runs.length && (
              <Card>
                <p className="text-sm text-[var(--muted)]">Nenhuma execucao criada ainda.</p>
              </Card>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
