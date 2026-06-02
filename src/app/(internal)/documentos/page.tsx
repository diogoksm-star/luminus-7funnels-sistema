import Link from "next/link";
import { Badge, Card, Eyebrow, Metric, PageHeader, Table } from "@/components/ui";
import { docs, getDocStats, type DocCategory } from "@/lib/docs";

const categories: DocCategory[] = [
  "Marca",
  "Comercial",
  "Conteudo",
  "Operacional",
  "Referencia",
];

const statusTone = {
  "Fonte ativa": "positive",
  Apoio: "gold",
  Legado: "default",
} as const;

export default function DocumentsPage() {
  const activeDocs = docs.filter((doc) => doc.status === "Fonte ativa");
  const totalWords = docs.reduce((sum, doc) => sum + getDocStats(doc).words, 0);

  return (
    <div>
      <PageHeader
        label="Modulo / Documentos"
        title="Biblioteca interna"
        description="A base estrategica dentro do sistema. Marca, comercial, conteudo, SOPs e referencias agora ficam navegaveis, com fonte rastreavel."
      />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="Documentos" value={String(docs.length)} hint="Arquivos mapeados" />
        <Metric label="Fontes ativas" value={String(activeDocs.length)} hint="Base operacional" />
        <Metric label="Categorias" value={String(categories.length)} hint="Marca + receita + rotina" />
        <Metric label="Palavras" value={totalWords.toLocaleString("pt-BR")} hint="Conteudo indexado" />
      </section>

      <section className="mb-12 grid grid-cols-3 gap-5 max-lg:grid-cols-1">
        <Card className="col-span-2 max-lg:col-span-1">
          <Eyebrow>Leitura recomendada</Eyebrow>
          <h2 className="mt-4 text-2xl">Comece pela verdade que governa o resto.</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            O sistema interno deve tratar esses documentos como fonte primaria. Se a copy publica,
            oferta ou rotina divergir daqui, o ajuste nasce no documento master e depois desce para
            as telas.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 max-md:grid-cols-1">
            {["brand-guide", "produtos-entregaveis", "direcao-icp-servicos", "manual-operacional"].map(
              (slug) => {
                const doc = docs.find((item) => item.slug === slug);
                if (!doc) return null;
                return (
                  <Link
                    key={doc.slug}
                    href={`/documentos/${doc.slug}`}
                    className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-4 transition hover:border-[var(--gold)]/40 hover:bg-white/[0.05]"
                  >
                    <div className="font-display text-base font-semibold">{doc.title}</div>
                    <div className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
                      {doc.description}
                    </div>
                  </Link>
                );
              },
            )}
          </div>
        </Card>

        <Card>
          <Eyebrow>Regra</Eyebrow>
          <p className="mt-4 border-l-2 border-[var(--gold)] pl-4 font-display text-2xl font-semibold leading-snug">
            Documento nao e arquivo morto. E contrato de decisao.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
            Cada pagina interna deve apontar para um master. Cada master precisa ter dono, status e
            proxima revisao na etapa seguinte.
          </p>
        </Card>
      </section>

      {categories.map((category) => {
        const categoryDocs = docs.filter((doc) => doc.category === category);
        if (!categoryDocs.length) return null;

        return (
          <section key={category} className="mb-10">
            <Eyebrow>{category}</Eyebrow>
            <div className="mt-4">
              <Table
                head={["Documento", "Fonte", "Volume", "Status"]}
                rows={categoryDocs.map((doc) => {
                  const stats = getDocStats(doc);
                  return [
                    <Link
                      key={`${doc.slug}-title`}
                      href={`/documentos/${doc.slug}`}
                      className="font-semibold text-[var(--text)] transition hover:text-[var(--gold-light)]"
                    >
                      {doc.title}
                      <span className="mt-1 block text-xs font-normal leading-relaxed text-[var(--muted)]">
                        {doc.description}
                      </span>
                    </Link>,
                    <span key={`${doc.slug}-source`} className="font-mono text-xs text-[var(--muted)]">
                      {doc.source}
                    </span>,
                    <span key={`${doc.slug}-stats`} className="font-mono text-xs text-[var(--muted)]">
                      {stats.words.toLocaleString("pt-BR")} palavras / {stats.headings} secoes
                    </span>,
                    <Badge key={`${doc.slug}-status`} tone={statusTone[doc.status]}>
                      {doc.status}
                    </Badge>,
                  ];
                })}
              />
            </div>
          </section>
        );
      })}
    </div>
  );
}
