import Link from "next/link";
import { ArrowDownToLine, ExternalLink, FileSpreadsheet, FileText, Search } from "lucide-react";
import {
  formatReportDate,
  formatReportSize,
  getReportLibrary,
  type ReportGroup,
} from "@/lib/report-library";
import { Badge, Card, EmptyState, Eyebrow, Metric, PageHeader } from "@/components/ui";

export const dynamic = "force-dynamic";

function matchesGroup(group: ReportGroup, query: string) {
  if (!query) return true;
  const haystack = [
    group.name,
    group.client,
    group.period,
    group.publication.domain,
    group.publication.suggestedDomain,
    ...group.reports.map((file) => file.name),
    ...group.sources.map((file) => file.name),
  ].join(" ").toLowerCase();

  return haystack.includes(query.toLowerCase());
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; report?: string }>;
}) {
  const { q = "", report } = await searchParams;
  const library = await getReportLibrary();
  const groups = library.groups.filter((group) => matchesGroup(group, q));
  const allReports = groups.flatMap((group) => group.reports.map((file) => ({
    ...file,
    group: group.title,
    client: group.client,
    domain: group.publication.domain || group.publication.suggestedDomain,
  })));
  const selectedReport = allReports.find((file) => file.relativePath === report) ?? allReports[0];

  return (
    <div>
      <PageHeader
        label="Modulo / Relatorios"
        title="Biblioteca de relatorios"
        description="MVP operacional: centralizar os HTMLs gerados e os arquivos base de Meta Ads/Forms que hoje ficam soltos na pasta Relatorio."
      />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="Publicacoes" value={String(library.groups.length)} hint="Manifestos ativos" />
        <Metric label="Relatorios HTML" value={String(library.totalReports)} hint="Prontos para visualizar" />
        <Metric label="Arquivos base" value={String(library.totalSources)} hint="CSV, XLS e XLSX" />
        <Metric label="Modo" value="Interno" hint="Pasta Relatorio" />
      </section>

      <section className="mb-8 rounded-[2rem] border border-white/10 bg-white/[0.03] p-3 backdrop-blur-2xl">
        <form className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 min-w-72 flex-1 items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 text-sm text-[var(--muted)]">
            <Search size={15} />
            <input
              name="q"
              defaultValue={q}
              placeholder="Buscar cliente, relatorio ou arquivo"
              className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--faint)]"
            />
          </div>
          <button className="h-10 rounded-full bg-[var(--gold)] px-5 text-sm font-bold text-black transition hover:scale-[1.02]">
            Filtrar
          </button>
        </form>
      </section>

      <section className="mb-12 grid grid-cols-[.8fr_1.2fr] gap-6 max-xl:grid-cols-1">
        <div className="space-y-5">
          {groups.length ? groups.map((group) => (
            <Card key={group.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Eyebrow>{group.client}</Eyebrow>
                  <h2 className="mt-3 text-2xl">{group.title}</h2>
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    {group.period} / atualizado em {formatReportDate(group.updatedAt)}
                  </p>
                </div>
                <Badge tone={group.publication.status === "publicado" ? "positive" : "gold"}>
                  {group.publication.status}
                </Badge>
              </div>
              <div className="mt-4 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-xs text-[var(--muted)]">
                <span className="font-mono uppercase tracking-[0.12em] text-[var(--faint)]">Dominio</span>
                <div className="mt-1 truncate text-[var(--text)]">
                  {group.publication.domain || group.publication.suggestedDomain || "Definir dominio"}
                </div>
                <Link
                  href={`/r/${group.id}`}
                  target="_blank"
                  className="mt-2 inline-flex items-center gap-2 font-bold text-[var(--gold-light)] transition hover:text-[var(--gold)]"
                >
                  Abrir publicacao interna
                  <ExternalLink size={13} />
                </Link>
              </div>

              <div className="mt-5 space-y-2">
                {group.reports.map((file) => (
                  <Link
                    key={file.relativePath}
                    href={`/relatorios?${new URLSearchParams({ ...(q ? { q } : {}), report: file.relativePath }).toString()}`}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm transition ${
                      selectedReport?.relativePath === file.relativePath
                        ? "border-[var(--gold)]/40 bg-[var(--gold-dim)] text-[var(--gold-light)]"
                        : "border-white/10 bg-black/20 text-[var(--text)] hover:border-[var(--gold)]/35"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <FileText size={15} />
                      <span className="truncate">{file.name}</span>
                    </span>
                    <ExternalLink size={14} className="shrink-0" />
                  </Link>
                ))}
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="mb-3 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--muted)]">
                  Arquivos base
                </div>
                {group.sources.length ? (
                  <div className="space-y-2">
                    {group.sources.slice(0, 6).map((file) => (
                      <a
                        key={file.relativePath}
                        href={file.href}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-[var(--muted)] transition hover:border-[var(--gold)]/30 hover:text-[var(--text)]"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <FileSpreadsheet size={14} />
                          <span className="truncate">{file.name}</span>
                        </span>
                        <span className="shrink-0 font-mono">{formatReportSize(file.size)}</span>
                      </a>
                    ))}
                    {group.sources.length > 6 && (
                      <div className="text-xs text-[var(--faint)]">
                        +{group.sources.length - 6} arquivos nesta pasta
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--muted)]">Sem CSV/XLS detectado.</p>
                )}
              </div>
            </Card>
          )) : (
            <EmptyState title="Nenhum relatorio encontrado" description="Ajuste a busca ou confira se a pasta Relatorio existe na raiz do projeto." />
          )}
        </div>

        <Card className="sticky top-24 h-[calc(100vh-8rem)] overflow-hidden p-0 max-xl:static max-xl:h-[760px]">
          {selectedReport ? (
            <div className="flex h-full flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-black/35 p-4">
                <div className="min-w-0">
                  <Eyebrow>{selectedReport.client}</Eyebrow>
                  <h2 className="mt-2 truncate text-2xl">{selectedReport.name}</h2>
                  {selectedReport.domain && (
                    <p className="mt-1 truncate font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[var(--muted)]">
                      {selectedReport.domain}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <a
                    href={selectedReport.href}
                    target="_blank"
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-bold text-[var(--text)] transition hover:border-[var(--gold)]/40 hover:text-[var(--gold-light)]"
                  >
                    <ExternalLink size={14} />
                    Abrir
                  </a>
                  <a
                    href={selectedReport.href}
                    download
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-4 py-2 text-xs font-bold text-black transition hover:scale-[1.02]"
                  >
                    <ArrowDownToLine size={14} />
                    Baixar
                  </a>
                </div>
              </div>
              <iframe
                src={selectedReport.href}
                title={selectedReport.name}
                className="h-full w-full bg-white"
              />
            </div>
          ) : (
            <div className="p-6">
              <EmptyState title="Sem preview" description="Nenhum HTML foi encontrado para visualizar." />
            </div>
          )}
        </Card>
      </section>

      <section className="rounded-[2rem] border border-[var(--gold)]/20 bg-[var(--gold-dim)] p-6">
        <Eyebrow>Proximo passo</Eyebrow>
        <h2 className="mt-4 text-2xl">Transformar a pasta em fluxo.</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--muted)]">
          MVP atual: centralizar relatorios e bases no sistema. Proximo bloco: tela de upload/importacao por cliente
          para campanha, conjunto, anuncios e forms; depois um gerador interno cria o HTML a partir desses arquivos.
        </p>
      </section>
    </div>
  );
}
