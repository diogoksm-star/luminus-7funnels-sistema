import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge, Card, Metric, PageHeader } from "@/components/ui";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { docs, getDoc, getDocContent, getDocStats } from "@/lib/docs";

const statusTone = {
  "Fonte ativa": "positive",
  Apoio: "gold",
  Legado: "default",
} as const;

export function generateStaticParams() {
  return docs.map((doc) => ({ slug: doc.slug }));
}

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const doc = getDoc(slug);
  return {
    title: doc ? `${doc.title} | Documentos` : "Documento",
  };
}

export default async function DocumentDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) notFound();

  const content = getDocContent(doc);
  const stats = getDocStats(doc);

  return (
    <div>
      <Link
        href="/documentos"
        className="mb-6 inline-flex items-center gap-2 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)] transition hover:text-[var(--gold-light)]"
      >
        <ArrowLeft size={14} />
        Voltar para biblioteca
      </Link>

      <PageHeader
        label={`Documento / ${doc.category}`}
        title={doc.title}
        description={doc.description}
      />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="Status" value={doc.status} hint="Nivel de confianca" />
        <Metric label="Categoria" value={doc.category} hint="Area interna" />
        <Metric label="Palavras" value={stats.words.toLocaleString("pt-BR")} hint="Volume do documento" />
        <Metric label="Secoes" value={String(stats.headings)} hint="Headings no master" />
      </section>

      <Card className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--muted)]">
              Fonte original
            </div>
            <div className="mt-2 break-all font-mono text-xs text-[var(--gold-light)]">
              {doc.source}
            </div>
          </div>
          <Badge tone={statusTone[doc.status]}>{doc.status}</Badge>
        </div>
      </Card>

      <Card className="px-8 py-6 max-md:px-5">
        <MarkdownRenderer content={content} />
      </Card>
    </div>
  );
}
