import Link from "next/link";
import { Search } from "lucide-react";
import {
  archiveContract,
  archiveReceivable,
  createContract,
  createReceivable,
  updateContract,
  updateReceivable,
} from "@/app/(internal)/operacional/actions";
import { fmtCurrency, getOperationsData } from "@/lib/operations-db";
import { getOperationFormOptions } from "@/lib/operations-db";
import { Badge, Card, EmptyState, Eyebrow, Metric, PageHeader, SavedNotice, Table } from "@/components/ui";

export const dynamic = "force-dynamic";

const revenueTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  Previsto: "default",
  Confirmado: "gold",
  Recebido: "positive",
  Atrasado: "danger",
  Cancelado: "danger",
};

const contractTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  Ativo: "positive",
  "Pre-onboarding": "default",
  Onboarding: "gold",
  Pausado: "warning",
  Cancelado: "danger",
};

export default async function FinancePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; q?: string; status?: string; arquivados?: string }>;
}) {
  const { contracts, receivables, totals: operationTotals, source } = await getOperationsData();
  const { clients, contracts: contractOptions } = await getOperationFormOptions();
  const { saved, q = "", status = "todos", arquivados = "ocultar" } = await searchParams;
  const revenueStatuses = Array.from(new Set(receivables.map((item) => item.status))).filter(Boolean);
  const filteredReceivables = receivables.filter((item) => {
    const query = q.toLowerCase();
    const queryMatch = !query || [item.description, item.client, item.type, item.status].some((value) => value.toLowerCase().includes(query));
    const statusMatch = status === "todos" || item.status === status;
    const archiveMatch = arquivados === "mostrar" || item.status !== "Cancelado";
    return queryMatch && statusMatch && archiveMatch;
  });
  const filteredContracts = contracts.filter((contract) => {
    const query = q.toLowerCase();
    const queryMatch = !query || [contract.client, contract.product, contract.status].some((value) => value.toLowerCase().includes(query));
    const archiveMatch = arquivados === "mostrar" || contract.status !== "Cancelado";
    return queryMatch && archiveMatch;
  });
  const confirmedRevenue = receivables
    .filter((item) => item.status === "Confirmado" || item.status === "Recebido")
    .reduce((sum, item) => sum + item.value, 0);

  return (
    <div>
      <PageHeader
        label="Modulo / Financeiro"
        title="Receita e recorrencia"
        description="Visao operacional de MRR, contratos, recebiveis e previsao. Nao substitui nota fiscal; mostra o que precisa de acompanhamento."
      />
      <SavedNotice message={saved} />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="MRR contratado" value={fmtCurrency(filteredContracts.reduce((sum, contract) => sum + contract.mrr, 0))} hint={`${filteredContracts.length} contratos`} />
        <Metric label="Previsto filtrado" value={fmtCurrency(filteredReceivables.reduce((sum, item) => sum + item.value, 0))} hint="Recebiveis no filtro" />
        <Metric label="Confirmado/recebido" value={fmtCurrency(confirmedRevenue)} hint={`Total: ${fmtCurrency(operationTotals.expectedRevenue)}`} />
        <Metric label="Fonte" value={source === "supabase" ? "DB" : "Demo"} hint="Contratos e recebiveis" />
      </section>

      <section className="mb-8 rounded-[2rem] border border-white/10 bg-white/[0.03] p-3 backdrop-blur-2xl">
        <form className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 min-w-72 flex-1 items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 text-sm text-[var(--muted)]">
            <Search size={15} />
            <input name="q" defaultValue={q} placeholder="Buscar cliente, produto, descricao ou tipo" className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--faint)]" />
          </div>
          <select name="status" defaultValue={status} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="todos">Todos recebiveis</option>
            {revenueStatuses.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select name="arquivados" defaultValue={arquivados} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="ocultar">Ocultar cancelados</option>
            <option value="mostrar">Mostrar cancelados</option>
          </select>
          <button className="h-10 rounded-full bg-[var(--gold)] px-5 text-sm font-bold text-black transition hover:scale-[1.02]">Filtrar</button>
        </form>
      </section>

      <section className="mb-12 grid grid-cols-2 gap-5 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Novo contrato</Eyebrow>
          <h2 className="mt-4 text-2xl">Registrar recorrencia ou projeto fechado.</h2>
          <form action={createContract} className="mt-6 grid gap-3">
            <input type="hidden" name="returnTo" value="/financeiro" />
            <select name="clientId" required className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
              <option value="">Cliente</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>{client.name}</option>
              ))}
            </select>
            <input name="product" required placeholder="Produto" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
              <input name="mrr" type="number" min="0" step="0.01" placeholder="MRR" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="totalContract" type="number" min="0" step="0.01" placeholder="Total contrato" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <select name="status" defaultValue="active" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="active">Ativo</option>
                <option value="pre_onboarding">Pre-onboarding</option>
                <option value="onboarding">Onboarding</option>
                <option value="paused">Pausado</option>
                <option value="canceled">Cancelado</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
              <input name="startAt" type="date" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="nextInvoiceAt" type="date" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="renewalAt" type="date" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            </div>
            <button className="rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black transition hover:scale-[1.02]">
              Criar contrato
            </button>
          </form>
        </Card>

        <Card>
          <Eyebrow>Novo recebivel</Eyebrow>
          <h2 className="mt-4 text-2xl">Lancar entrada, mensalidade ou saldo.</h2>
          <form action={createReceivable} className="mt-6 grid gap-3">
            <input type="hidden" name="returnTo" value="/financeiro" />
            <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
              <select name="clientId" required className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="">Cliente</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>{client.name}</option>
                ))}
              </select>
              <select name="contractId" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="">Sem contrato vinculado</option>
                {contractOptions.map((contract) => (
                  <option key={contract.id} value={contract.id}>{contract.label}</option>
                ))}
              </select>
            </div>
            <input name="description" required placeholder="Descricao" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <div className="grid grid-cols-4 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
              <input name="type" placeholder="Tipo" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="value" required type="number" min="0" step="0.01" placeholder="Valor" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="dueAt" type="date" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <select name="status" defaultValue="planned" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="planned">Previsto</option>
                <option value="confirmed">Confirmado</option>
                <option value="received">Recebido</option>
                <option value="overdue">Atrasado</option>
                <option value="canceled">Cancelado</option>
              </select>
            </div>
            <button className="rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black transition hover:scale-[1.02]">
              Criar recebivel
            </button>
          </form>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-[.9fr_1.1fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Resumo</Eyebrow>
          <h2 className="mt-4 text-2xl">A saude do caixa depende de visibilidade.</h2>
          <div className="mt-6 space-y-4">
            <div className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-4">
              <div className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--muted)]">
                Receita recebida
              </div>
              <div className="mt-2 font-display text-3xl font-bold text-[var(--gold-light)]">
                {fmtCurrency(operationTotals.receivedRevenue)}
              </div>
            </div>
            <div className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-4">
              <div className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--muted)]">
                Receita aberta
              </div>
              <div className="mt-2 font-display text-3xl font-bold">
                {fmtCurrency(operationTotals.openRevenue)}
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Regra: todo contrato precisa ter data de proxima fatura e renovacao.
              Todo projeto pontual precisa ter entrada e saldo separados quando houver.
            </p>
          </div>
        </Card>

        <Card>
          <Eyebrow>Contratos</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Recorrencia ativa por cliente.</h2>
          <div className="space-y-4">
            {filteredContracts.length ? filteredContracts.map((contract) => (
              <div key={contract.id} className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg font-semibold">
                      {contract.clientId ? (
                        <Link href={`/clientes/${contract.clientId}`} className="transition hover:text-[var(--gold-light)]">{contract.client}</Link>
                      ) : contract.client}
                    </div>
                    <div className="mt-1 text-xs text-[var(--muted)]">{contract.product}</div>
                  </div>
                  <Badge tone={contractTone[contract.status] ?? "default"}>
                    {contract.status}
                  </Badge>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3 text-xs max-md:grid-cols-1">
                  <div>
                    <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">MRR</div>
                    <div className="mt-1 text-[var(--gold-light)]">{fmtCurrency(contract.mrr)}</div>
                  </div>
                  <div>
                    <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">Proxima fatura</div>
                    <div className="mt-1 text-[var(--text)]/85">{contract.nextInvoice}</div>
                  </div>
                  <div>
                    <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">Renovacao</div>
                    <div className="mt-1 text-[var(--text)]/85">{contract.renewalDate}</div>
                  </div>
                </div>
                <form action={updateContract} className="mt-4 grid gap-2 border-t border-white/10 pt-4">
                  <input type="hidden" name="returnTo" value="/financeiro" />
                  <input type="hidden" name="id" value={contract.id} />
                  <div className="grid grid-cols-3 gap-2 max-md:grid-cols-1">
                    <input name="product" defaultValue={contract.product} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                    <input name="mrr" type="number" min="0" step="0.01" defaultValue={contract.mrr} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                    <input name="totalContract" type="number" min="0" step="0.01" defaultValue={contract.totalContract} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                  </div>
                  <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 max-md:grid-cols-1">
                    <select name="status" defaultValue={contract.rawStatus ?? "active"} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50">
                      <option value="active">Ativo</option>
                      <option value="pre_onboarding">Pre-onboarding</option>
                      <option value="onboarding">Onboarding</option>
                      <option value="paused">Pausado</option>
                      <option value="canceled">Cancelado</option>
                    </select>
                    <input name="nextInvoiceAt" type="date" defaultValue={contract.nextInvoiceAt ?? ""} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                    <input name="renewalAt" type="date" defaultValue={contract.renewalAt ?? ""} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                    <button className="rounded-full border border-[var(--gold)]/35 px-4 py-2 text-xs font-bold text-[var(--gold-light)] transition hover:bg-[var(--gold)] hover:text-black">
                      Salvar
                    </button>
                  </div>
                  <div className="flex justify-end">
                    <button
                      formAction={archiveContract}
                      className="rounded-full border border-red-500/25 px-4 py-2 text-xs font-bold text-red-300 transition hover:bg-red-500/10"
                    >
                      Arquivar contrato
                    </button>
                  </div>
                </form>
              </div>
            )) : (
              <EmptyState title="Nenhum contrato encontrado" description="Ajuste a busca ou registre um contrato para acompanhar MRR, renovacao e proxima fatura." />
            )}
          </div>
        </Card>
      </section>

      <section>
        <Eyebrow>Recebiveis</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">O que entra, quando entra e em qual status.</h2>
        {filteredReceivables.length ? (
          <Table
            head={["Descricao", "Cliente", "Valor", "Atualizar"]}
            rows={filteredReceivables.map((item) => [
            <span key={`${item.id}-desc`}>
              <span className="block font-semibold">{item.description}</span>
              <span className="text-xs text-[var(--muted)]">{item.type} / {item.dueDate}</span>
            </span>,
            item.clientId ? <Link key={`${item.id}-client`} href={`/clientes/${item.clientId}`} className="text-[var(--gold-light)] hover:underline">{item.client}</Link> : item.client,
            <span key={`${item.id}-value`} className="font-mono text-xs text-[var(--gold-light)]">
              {fmtCurrency(item.value)}
            </span>,
            <form key={`${item.id}-form`} action={updateReceivable} className="grid min-w-[420px] gap-2">
              <input type="hidden" name="returnTo" value="/financeiro" />
              <input type="hidden" name="id" value={item.id} />
              <div className="grid grid-cols-[1.2fr_.8fr_.8fr] gap-2">
                <input name="description" defaultValue={item.description} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                <input name="type" defaultValue={item.type} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                <input name="value" type="number" min="0" step="0.01" defaultValue={item.value} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
              </div>
              <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <input name="dueAt" type="date" defaultValue={item.dueAt ?? ""} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50" />
                <select name="status" defaultValue={item.rawStatus ?? "planned"} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none focus:border-[var(--gold)]/50">
                  <option value="planned">Previsto</option>
                  <option value="confirmed">Confirmado</option>
                  <option value="received">Recebido</option>
                  <option value="overdue">Atrasado</option>
                  <option value="canceled">Cancelado</option>
                </select>
                <button className="rounded-full border border-[var(--gold)]/35 px-4 py-2 text-xs font-bold text-[var(--gold-light)] transition hover:bg-[var(--gold)] hover:text-black">
                  Salvar
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <Badge tone={revenueTone[item.status] ?? "default"}>{item.status}</Badge>
                <button
                  formAction={archiveReceivable}
                  className="rounded-full border border-red-500/25 px-4 py-2 text-xs font-bold text-red-300 transition hover:bg-red-500/10"
                >
                  Arquivar
                </button>
              </div>
            </form>,
            ])}
          />
        ) : (
          <EmptyState title="Nenhum recebivel encontrado" description="Ajuste os filtros ou lance mensalidades, entradas e saldos para acompanhar o caixa operacional." />
        )}
      </section>
    </div>
  );
}
