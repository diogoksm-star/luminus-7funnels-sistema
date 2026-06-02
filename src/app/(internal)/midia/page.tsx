import { BarChart3, DatabaseZap, FileSpreadsheet, Plus, RefreshCw, Search, Sigma, Table2 } from "lucide-react";
import {
  createMarketingCustomMetric,
  createMarketingDataSource,
  importMetaAdsCsv,
  setCampaignTag,
  setDashboardMetrics,
  syncDataSourceNow,
} from "@/app/(internal)/midia/actions";
import { fmtCurrency, getAdsDashboardData } from "@/lib/ads-db";
import { Badge, Card, EmptyState, Eyebrow, Metric, PageHeader, SavedNotice, Table } from "@/components/ui";

export const dynamic = "force-dynamic";

const sourceLabel: Record<string, string> = {
  meta_ads_stract: "Meta Ads / Stract",
  respondi: "Respondi",
  native_forms: "Forms",
  manual_sheet: "Planilha manual",
};

const statusTone: Record<string, "default" | "gold" | "info" | "warning" | "positive" | "danger"> = {
  active: "positive",
  paused: "warning",
  error: "danger",
};

function maxValue(values: number[]) {
  return Math.max(...values, 1);
}

function LineChart({
  data,
}: {
  data: { label: string; spend: number; leads: number; revenue: number }[];
}) {
  const max = maxValue(data.flatMap((item) => [item.spend, item.revenue / 5, item.leads * 80]));
  const points = data
    .map((item, index) => {
      const x = data.length === 1 ? 50 : (index / (data.length - 1)) * 100;
      const y = 90 - ((item.revenue / 5) / max) * 70;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-black/20 p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="font-display text-xl font-semibold">Tendencia de performance</div>
          <div className="text-xs text-[var(--muted)]">Receita normalizada por dia importado</div>
        </div>
        <Badge tone="gold">Sheets</Badge>
      </div>
      <svg viewBox="0 0 100 100" className="h-56 w-full overflow-visible">
        <defs>
          <linearGradient id="adsArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.36" />
            <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`M0,94 L${points.replaceAll(" ", " L")} L100,94 Z`} fill="url(#adsArea)" />
        <polyline points={points} fill="none" stroke="var(--gold)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
      </svg>
      <div className="grid grid-cols-4 gap-2 text-[0.65rem] text-[var(--muted)] max-md:grid-cols-2">
        {data.slice(-4).map((item) => (
          <div key={item.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-2">
            <div className="font-mono uppercase tracking-[0.12em]">{item.label}</div>
            <div className="mt-1 text-[var(--gold-light)]">{fmtCurrency(item.revenue)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function AdsPage({
  searchParams,
}: {
  searchParams: Promise<{ clientId?: string; saved?: string; q?: string }>;
}) {
  const { clientId = "", saved, q = "" } = await searchParams;
  const data = await getAdsDashboardData(clientId);
  const filteredCampaigns = data.campaigns.filter((campaign) => {
    const query = q.toLowerCase();
    return !query || campaign.name.toLowerCase().includes(query);
  });
  const sourceOptions = data.sources.filter((source) => !clientId || source.clientId === clientId);
  const selectedClient = data.clients.find((client) => client.id === clientId);

  return (
    <div>
      <PageHeader
        label="Modulo / Midia"
        title="Dashboard Ads por planilhas"
        description="Central de performance da Luminus: Meta Ads via Stract/Google Sheets, leads de formularios, metricas personalizadas e base pronta para sincronizacao diaria."
      />
      <SavedNotice message={saved} />

      <section className="mb-8 rounded-[2rem] border border-white/10 bg-white/[0.03] p-3 backdrop-blur-2xl">
        <form className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 min-w-72 flex-1 items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 text-sm text-[var(--muted)]">
            <Search size={15} />
            <input name="q" defaultValue={q} placeholder="Buscar campanha" className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--faint)]" />
          </div>
          <select name="clientId" defaultValue={clientId} className="h-10 rounded-full border border-white/10 bg-[#0c0c0c] px-4 text-sm text-[var(--text)] outline-none">
            <option value="">Todos clientes</option>
            {data.clients.map((client) => (
              <option key={client.id} value={client.id}>{client.name}</option>
            ))}
          </select>
          <button className="h-10 rounded-full bg-[var(--gold)] px-5 text-sm font-bold text-black transition hover:scale-[1.02]">
            Filtrar
          </button>
        </form>
      </section>

      <section className="mb-10 grid grid-cols-3 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        {data.metricCards.length
          ? data.metricCards.map((card) => (
              <Metric key={card.key} label={card.label} value={card.value} hint={card.hint} />
            ))
          : data.cards.map((card) => (
              <Metric key={card.label} label={card.label} value={card.value} hint={card.hint} />
            ))}
      </section>

      <section className="mb-12 grid grid-cols-[.9fr_1.1fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Metricas do dashboard</Eyebrow>
          <h2 className="mb-2 mt-4 text-2xl">Escolha o que aparece.</h2>
          <p className="mb-5 text-sm leading-relaxed text-[var(--muted)]">
            Detectadas direto das colunas da planilha sincronizada. Marque as que importam {selectedClient ? `para ${selectedClient.name}` : "para este cliente"} e salve — os cards e a tabela passam a mostrar so essas.
          </p>
          {clientId ? (
            data.availableFields.length ? (
              <form action={setDashboardMetrics}>
                <input type="hidden" name="clientId" value={clientId} />
                <input type="hidden" name="selectedClientId" value={clientId} />
                <div className="grid max-h-72 grid-cols-2 gap-2 overflow-auto pr-1 max-sm:grid-cols-1">
                  {data.availableFields.map((field) => (
                    <label key={field.key} className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm">
                      <input type="checkbox" name="fields" value={field.key} defaultChecked={data.selectedMetricKeys.includes(field.key)} className="accent-[var(--gold)]" />
                      <span className="truncate" title={field.label}>{field.label}</span>
                    </label>
                  ))}
                </div>
                <button className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black transition hover:scale-[1.02]">
                  <Sigma size={16} />
                  Salvar metricas
                </button>
              </form>
            ) : (
              <EmptyState title="Nenhuma metrica detectada" description="Sincronize uma fonte para detectar as colunas da planilha." />
            )
          ) : (
            <EmptyState title="Selecione um cliente" description="Escolha um cliente no filtro acima para configurar as metricas do dashboard dele." />
          )}
        </Card>

        <Card>
          <Eyebrow>Metricas por campanha</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Valores diretos da planilha.</h2>
          {data.campaignMetricsColumns.length && data.campaignMetricsRows.length ? (
            <Table
              head={["Campanha", ...data.campaignMetricsColumns]}
              rows={data.campaignMetricsRows.map((row) => [
                <span key={row.campaign} className="break-all font-semibold">{row.campaign}</span>,
                ...row.values,
              ])}
            />
          ) : (
            <EmptyState title="Sem metricas selecionadas" description="Marque ao menos uma metrica ao lado para montar a tabela so com o que voce escolheu." />
          )}
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-[1.25fr_.75fr] gap-6 max-xl:grid-cols-1">
        <Card className="overflow-hidden">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <Eyebrow>Visao geral</Eyebrow>
              <h2 className="mt-4 text-3xl">Performance transformada em decisao.</h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
                {selectedClient ? `Cliente selecionado: ${selectedClient.name}.` : "Carteira completa."} Fonte atual: {data.source === "supabase" ? "Supabase" : "Demo ate importar CSV"}.
              </p>
            </div>
            <Badge tone={data.source === "supabase" ? "positive" : "warning"}>{data.rowsCount} linhas</Badge>
          </div>
          <LineChart data={data.daily} />
        </Card>

        <Card>
          <Eyebrow>Metricas proprias</Eyebrow>
          <h2 className="mt-4 text-2xl">Formula da operacao.</h2>
          <div className="mt-6 space-y-3">
            {data.customMetrics.map((metric) => (
              <div key={metric.id} className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg font-semibold">{metric.name}</div>
                    <div className="mt-1 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[var(--faint)]">{metric.formula}</div>
                  </div>
                  <div className="text-right font-display text-xl font-bold text-[var(--gold-light)]">{metric.displayValue}</div>
                </div>
                {metric.description && <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">{metric.description}</p>}
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-[.9fr_1.1fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Fontes</Eyebrow>
          <h2 className="mt-4 text-2xl">Planilhas que alimentam o painel.</h2>
          <div className="mt-6 space-y-3">
            {data.sources.length ? data.sources.map((source) => (
              <div key={source.id} className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg font-semibold">{source.name}</div>
                    <div className="mt-1 text-xs text-[var(--muted)]">{source.client} / {sourceLabel[source.sourceType] ?? source.sourceType}</div>
                  </div>
                  <Badge tone={statusTone[source.status] ?? "default"}>{source.status}</Badge>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">Aba</div>
                    <div className="mt-1 text-[var(--text)]/85">{source.sheetTab || "Principal"}</div>
                  </div>
                  <div>
                    <div className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">Ultimo sync</div>
                    <div className="mt-1 text-[var(--text)]/85">{source.lastSyncedAt}</div>
                  </div>
                </div>
                <form action={syncDataSourceNow} className="mt-4">
                  <input type="hidden" name="dataSourceId" value={source.id} />
                  <input type="hidden" name="clientId" value={source.clientId} />
                  <input type="hidden" name="selectedClientId" value={clientId} />
                  <button className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--gold)]/35 px-4 py-2.5 text-sm font-bold text-[var(--gold-light)] transition hover:bg-[var(--gold)] hover:text-black">
                    <RefreshCw size={15} />
                    Sincronizar agora
                  </button>
                </form>
              </div>
            )) : (
              <EmptyState title="Nenhuma fonte cadastrada" description="Cadastre a planilha da Stract ou de formularios para comecar a importar dados reais." />
            )}
          </div>
        </Card>

        <Card>
          <Eyebrow>Nova fonte</Eyebrow>
          <h2 className="mt-4 text-2xl">Cadastrar Google Sheets.</h2>
          <form action={createMarketingDataSource} className="mt-6 grid gap-3">
            <input type="hidden" name="selectedClientId" value={clientId} />
            <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
              <select name="clientId" defaultValue={clientId} required className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="">Cliente</option>
                {data.clients.map((client) => (
                  <option key={client.id} value={client.id}>{client.name}</option>
                ))}
              </select>
              <select name="sourceType" defaultValue="meta_ads_stract" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="meta_ads_stract">Meta Ads / Stract</option>
                <option value="respondi">Respondi</option>
                <option value="native_forms">Forms nativo</option>
                <option value="manual_sheet">Planilha manual</option>
              </select>
            </div>
            <input name="name" required placeholder="Nome da fonte. Ex: Cliente X / Meta Ads" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <div className="grid grid-cols-[1fr_.35fr_.25fr] gap-3 max-md:grid-cols-1">
              <input name="sheetUrl" placeholder="URL do Google Sheets" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="sheetTab" placeholder="Aba" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
              <input name="syncHour" defaultValue="20:15" placeholder="20:15" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            </div>
            <textarea name="notes" rows={3} placeholder="Notas de mapeamento, filtros ou observacoes do cliente" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <button className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black transition hover:scale-[1.02]">
              <Plus size={16} />
              Criar fonte
            </button>
          </form>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-[1.1fr_.9fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Importacao manual MVP</Eyebrow>
          <h2 className="mt-4 text-2xl">Colar CSV exportado do Sheets.</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Cole um CSV exportado ou deixe vazio para tentar puxar direto da URL publica cadastrada na fonte.
          </p>
          <form action={importMetaAdsCsv} className="mt-6 grid gap-3">
            <input type="hidden" name="selectedClientId" value={clientId} />
            <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
              <select name="clientId" defaultValue={clientId} required className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="">Cliente</option>
                {data.clients.map((client) => (
                  <option key={client.id} value={client.id}>{client.name}</option>
                ))}
              </select>
              <select name="dataSourceId" required className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
                <option value="">Fonte Meta/Stract</option>
                {sourceOptions.map((source) => (
                  <option key={source.id} value={source.id}>{source.name}</option>
                ))}
              </select>
            </div>
            <textarea
              name="csv"
              rows={10}
              placeholder={"Opcional. Se quiser colar manualmente:\nCampaign Name,Created Date,\"Spend (Cost, Amount Spent)\",Results,CPM (Cost per 1000 Impressions),Clicks,CTR (Clickthrough Rate),Action Leads,Reach (Estimated),Frequency,Impressions\n[ENG] [FORM] [INSTAGRAM] [CAMPINAS] [NOIVAS] [Criativo A],2026-05-31,\"120,50\",12,\"20,10\",230,\"2,4\",12,5000,\"1,4\",7000"}
              className="min-h-56 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 font-mono text-xs outline-none focus:border-[var(--gold)]/50"
            />
            <button className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--gold)]/35 px-5 py-3 text-sm font-bold text-[var(--gold-light)] transition hover:bg-[var(--gold)] hover:text-black">
              <RefreshCw size={16} />
              Importar CSV
            </button>
          </form>
        </Card>

        <Card>
          <Eyebrow>Nova metrica</Eyebrow>
          <h2 className="mt-4 text-2xl">Criar formula personalizada.</h2>
          <div className="mt-4 rounded-[1.25rem] border border-white/10 bg-black/20 p-4 text-xs leading-relaxed text-[var(--muted)]">
            Campos aceitos: gasto, retorno, leads, cliques, impressoes, vendas, cpc, cpm, ctr, cpl, roas.
          </div>
          <form action={createMarketingCustomMetric} className="mt-6 grid gap-3">
            <input type="hidden" name="clientId" value={clientId} />
            <input name="name" required placeholder="Nome. Ex: Dinheiro no bolso" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <input name="metricKey" placeholder="chave_opcional" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <input name="formula" required placeholder="retorno - gasto" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 font-mono text-sm outline-none focus:border-[var(--gold)]/50" />
            <select name="format" defaultValue="currency" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50">
              <option value="currency">Moeda</option>
              <option value="number">Numero</option>
              <option value="percent">Percentual</option>
              <option value="ratio">Razao</option>
            </select>
            <textarea name="description" rows={3} placeholder="Descricao interna" className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-[var(--gold)]/50" />
            <button className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black transition hover:scale-[1.02]">
              <Sigma size={16} />
              Criar metrica
            </button>
          </form>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-[1fr_.85fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Publicos</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Leitura por audiencia e contexto.</h2>
          {data.audiences.length ? (
            <Table
              head={["Publico", "Contexto", "Gasto", "Leads", "CPL", "Freq."]}
              rows={data.audiences.map((audience) => [
                <span key={`${audience.name}-name`} className="font-semibold">{audience.name}</span>,
                audience.detail,
                fmtCurrency(audience.spend),
                String(audience.leads),
                fmtCurrency(audience.cpl),
                audience.frequency.toFixed(2),
              ])}
            />
          ) : (
            <EmptyState title="Sem leitura de publico" description="Quando a planilha trouxer tags no nome da campanha ou conjunto, elas aparecem aqui." />
          )}
        </Card>

        <Card>
          <Eyebrow>Canais e regioes</Eyebrow>
          <h2 className="mt-4 text-2xl">Onde a verba esta concentrada.</h2>
          <div className="mt-6 grid gap-4">
            <div className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
              <div className="mb-4 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--muted)]">Canais</div>
              <div className="space-y-3">
                {data.channels.map((channel) => (
                  <div key={channel.name}>
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="font-semibold">{channel.name}</span>
                      <span className="text-[var(--gold-light)]">{fmtCurrency(channel.spend)}</span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${Math.min(100, Math.max(6, channel.roas * 10))}%` }} />
                    </div>
                    <div className="mt-1 text-xs text-[var(--muted)]">{channel.leads} leads / {fmtCurrency(channel.cpl)} CPL</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
              <div className="mb-4 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--muted)]">Regioes</div>
              <div className="space-y-3">
                {data.regions.map((region) => (
                  <div key={region.name} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm">
                    <span>{region.name}</span>
                    <span className="font-mono text-xs text-[var(--gold-light)]">{fmtCurrency(region.spend)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-[1fr_.85fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Campanhas</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Onde o investimento esta voltando.</h2>
          {filteredCampaigns.length ? (
            <Table
              head={["Campanha", "Gasto", "Leads", "CPL", "ROAS", "Bolso"]}
              rows={filteredCampaigns.map((campaign) => [
                <span key={`${campaign.name}-name`} className="font-semibold">{campaign.name}</span>,
                fmtCurrency(campaign.spend),
                String(campaign.leads),
                fmtCurrency(campaign.cpl),
                `${campaign.roas.toFixed(2)}x`,
                <span key={`${campaign.name}-pocket`} className="text-[var(--gold-light)]">{fmtCurrency(campaign.pocketMoney)}</span>,
              ])}
            />
          ) : (
            <EmptyState title="Nenhuma campanha encontrada" description="Importe dados ou ajuste os filtros." />
          )}
        </Card>

        <Card>
          <Eyebrow>Anuncios e criativos</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Top anuncios por lead.</h2>
          <div className="space-y-3">
            {data.ads.length ? data.ads.map((ad) => (
              <div key={ad.name} className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-base font-semibold">{ad.name}</div>
                    <div className="mt-1 text-xs text-[var(--muted)]">{ad.campaign}</div>
                  </div>
                  <Badge tone="gold">{ad.leads} leads</Badge>
                </div>
                <div className="mt-4 h-2 rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-[var(--gold)] shadow-[0_0_20px_var(--gold-glow)]" style={{ width: `${Math.min(100, Math.max(8, ad.roas * 12))}%` }} />
                </div>
                <div className="mt-3 flex justify-between text-xs text-[var(--muted)]">
                  <span>{fmtCurrency(ad.spend)}</span>
                  <span>{ad.roas.toFixed(2)}x ROAS</span>
                </div>
              </div>
            )) : (
              <EmptyState title="Sem anuncios" description="Os criativos aparecem aqui depois da importacao." />
            )}
          </div>
        </Card>
      </section>

      <section className="mb-12">
        <Card>
          <Eyebrow>Classificacao de campanhas</Eyebrow>
          <h2 className="mb-2 mt-4 text-2xl">Marque canal, regiao, publico e criativo por campanha.</h2>
          <p className="mb-6 text-sm leading-relaxed text-[var(--muted)]">
            Os blocos de publicos, canais, regioes e criativos sao montados a partir do que voce marca aqui — nao do nome cru da campanha. Salve cada linha para alimentar os filtros.
          </p>
          <datalist id="opt-canal">
            <option value="Instagram" /><option value="Facebook" /><option value="WhatsApp" /><option value="Forms" /><option value="Google" />
          </datalist>
          <datalist id="opt-regiao">
            <option value="Campinas" /><option value="Interior" /><option value="Sao Paulo" /><option value="Nacional" />
          </datalist>
          <datalist id="opt-publico">
            <option value="Noivas" /><option value="Assessoras" /><option value="Seguidores" /><option value="Corporativo" /><option value="Remarketing" />
          </datalist>
          {data.campaignClassifications.length ? (
            <div className="space-y-3">
              {data.campaignClassifications.map((item) => (
                <form key={item.campaign} action={setCampaignTag} className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
                  <input type="hidden" name="campaignName" value={item.campaign} />
                  <input type="hidden" name="clientId" value={item.clientId} />
                  <input type="hidden" name="selectedClientId" value={clientId} />
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="break-all font-display text-sm font-semibold">{item.campaign}</div>
                    <Badge tone="gold">{fmtCurrency(item.spend)}</Badge>
                  </div>
                  <div className="grid grid-cols-[repeat(4,1fr)_auto] gap-2 max-lg:grid-cols-2">
                    <input name="canal" defaultValue={item.canal} list="opt-canal" placeholder="Canal" className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5 text-sm outline-none focus:border-[var(--gold)]/50" />
                    <input name="regiao" defaultValue={item.regiao} list="opt-regiao" placeholder="Regiao" className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5 text-sm outline-none focus:border-[var(--gold)]/50" />
                    <input name="publico" defaultValue={item.publico} list="opt-publico" placeholder="Publico" className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5 text-sm outline-none focus:border-[var(--gold)]/50" />
                    <input name="criativo" defaultValue={item.criativo} placeholder="Criativo" className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5 text-sm outline-none focus:border-[var(--gold)]/50" />
                    <button className="rounded-full bg-[var(--gold)] px-4 py-2.5 text-sm font-bold text-black transition hover:scale-[1.02] max-lg:col-span-2">
                      Salvar
                    </button>
                  </div>
                </form>
              ))}
            </div>
          ) : (
            <EmptyState title="Sem campanhas para classificar" description="Importe dados de uma fonte para listar as campanhas aqui." />
          )}
        </Card>
      </section>

      <section className="mb-12">
        <Card>
          <Eyebrow>Criativos</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Ranking de criativo, publico e eficiencia.</h2>
          {data.creatives.length ? (
            <Table
              head={["Criativo", "Publico", "Gasto", "Leads", "CTR", "CPL"]}
              rows={data.creatives.map((creative) => [
                <span key={`${creative.name}-name`}>
                  <span className="block font-semibold">{creative.name}</span>
                  <span className="text-xs text-[var(--muted)]">{creative.campaign}</span>
                </span>,
                creative.audience,
                fmtCurrency(creative.spend),
                String(creative.leads),
                `${creative.ctr.toFixed(2)}%`,
                fmtCurrency(creative.cpl),
              ])}
            />
          ) : (
            <EmptyState title="Sem criativos identificados" description="A Stract pode trazer anuncio/criativo em coluna propria ou dentro das tags da campanha." />
          )}
        </Card>
      </section>

      <section className="mb-12">
        <Card>
          <Eyebrow>Dados importados</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Ultimas linhas normalizadas da planilha.</h2>
          {data.rawRows.length ? (
            <Table
              head={["Data", "Campanha", "Publico", "Criativo", "Alcance", "Freq.", "Clicks", "Leads", "CPL"]}
              rows={data.rawRows.map((row) => [
                row.date,
                <span key={`${row.id}-campaign`} className="font-semibold">{row.campaign}</span>,
                row.audience,
                row.creative,
                row.reach.toLocaleString("pt-BR"),
                row.frequency.toFixed(2),
                String(row.clicks),
                String(row.leads),
                fmtCurrency(row.cpl),
              ])}
            />
          ) : (
            <EmptyState title="Sem linhas importadas" description="Depois do primeiro CSV, esta tabela vira o raio-x das linhas que chegaram da Stract." />
          )}
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-[1fr_.8fr] gap-6 max-xl:grid-cols-1">
        <Card>
          <Eyebrow>Leads e respostas</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Aba pronta para Respondi, Forms e planilhas.</h2>
          {data.leadResponses.length ? (
            <Table
              head={["Lead", "Origem", "Status", "Receita"]}
              rows={data.leadResponses.map((lead) => [
                <span key={`${lead.id}-lead`}>
                  <span className="block font-semibold">{lead.name}</span>
                  <span className="text-xs text-[var(--muted)]">{lead.email || lead.phone}</span>
                </span>,
                <span key={`${lead.id}-origin`}>
                  <span className="block">{lead.campaign}</span>
                  <span className="text-xs text-[var(--muted)]">{lead.ad}</span>
                </span>,
                <Badge key={`${lead.id}-status`} tone={lead.qualified ? "positive" : "default"}>{lead.status}</Badge>,
                fmtCurrency(lead.revenue),
              ])}
            />
          ) : (
            <EmptyState title="Respostas ainda nao importadas" description="A estrutura ja esta criada. O proximo importador usa a planilha do Respondi/Forms para popular esta aba." />
          )}
        </Card>

        <Card>
          <Eyebrow>Sync log</Eyebrow>
          <h2 className="mt-4 text-2xl">Historico de importacoes.</h2>
          <div className="mt-6 space-y-3">
            {data.syncRuns.length ? data.syncRuns.map((run) => (
              <div key={run.id} className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
                <div className="flex items-center justify-between gap-3">
                  <Badge tone={run.status === "success" ? "positive" : "danger"}>{run.status}</Badge>
                  <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[var(--faint)]">{run.startedAt}</span>
                </div>
                <div className="mt-3 text-sm text-[var(--muted)]">
                  {run.rowsImported}/{run.rowsRead} linhas importadas
                </div>
                {run.error && <p className="mt-2 text-xs text-red-300">{run.error}</p>}
              </div>
            )) : (
              <EmptyState title="Sem historico" description="As importacoes manuais e automacoes futuras aparecem aqui." />
            )}
          </div>
        </Card>
      </section>

      <section className="rounded-[2rem] border border-[var(--gold)]/20 bg-[var(--gold-dim)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Eyebrow>Proximo passo tecnico</Eyebrow>
            <h2 className="mt-4 text-2xl">Trocar CSV manual por sync automatico as 20h15.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
              A base ja separa fonte, importacao, metricas, campanhas e respostas. A automacao so precisa ler o Google Sheets e gravar no mesmo formato.
            </p>
          </div>
          <div className="grid grid-cols-4 gap-2 text-[var(--gold-light)]">
            <FileSpreadsheet size={22} />
            <DatabaseZap size={22} />
            <BarChart3 size={22} />
            <Table2 size={22} />
          </div>
        </div>
      </section>
    </div>
  );
}
