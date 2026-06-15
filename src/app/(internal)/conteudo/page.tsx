import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge, Card, Checklist, Eyebrow, Metric, PageHeader, Table } from "@/components/ui";

const contentSources = [
  ["Instagram operacional", "Pilares, cadencia, regras e banco de provas", "/documentos/instagram-operacional"],
  ["Posts prontos - Lote 1", "Posts de prova, bastidor e diagnostico", "/documentos/posts-prontos"],
  ["Posts prontos - Lote 2", "Posts sobre campanha, pagina, lead e decisao", "/documentos/posts-lote-2"],
  ["YouTube Strategy", "Analises, tela aberta e provas de raciocinio", "/documentos/youtube-strategy"],
];

const pillars = [
  {
    name: "Bastidor de Operacao",
    rhythm: "Diario / carrossel ou reel",
    job: "Mostrar o que fizemos em campanha, funil, qualificacao, relatorio ou CRM: antes, ajuste, depois e decisao.",
  },
  {
    name: "Decisao de Campanha",
    rhythm: "Diario / post unico ou carrossel",
    job: "Explicar cortes de posicionamento, troca de foco, estrutura de campanha e qualidade do lead.",
  },
  {
    name: "Funil Construido",
    rhythm: "Diario / carrossel",
    job: "Mapear o caminho entre anuncio, pagina, formulario, qualificacao, WhatsApp, CRM e proximo passo.",
  },
  {
    name: "Oferta e Reputacao",
    rhythm: "Diario / estatico ou reel",
    job: "Falar com quem ja tem oferta, reputacao e demanda, mas ainda perde venda entre anuncio, pagina, formulario, WhatsApp e atendimento.",
  },
];

const pipeline = [
  ["Ideia", "Sinal bruto vindo de cliente, call, metricas ou mercado.", "Diogo"],
  ["Brief", "Pilar, tese, visual, legenda, CTA e referencia do master.", "Conteudo"],
  ["Design", "Carrossel, post unico ou thumb seguindo brand guide.", "Producao"],
  ["Revisao", "Checar tese, corte, promessa, CTA e consistencia luminus.", "Diogo"],
  ["Publicado", "Post no ar, link salvo e aprendizados registrados.", "Conteudo"],
];

const readyPosts = [
  ["01", "Case Comentado", "Clube Carvao: de 1% para 7% de conversao sem aumentar verba.", "Carrossel"],
  ["02", "Decisao de Campanha", "O ajuste de posicionamento que reduziu custo de MQL.", "Carrossel"],
  ["03", "Funil Construido", "Como criamos qualificacao propria sem Respondi, Forms ou Typeform.", "Reel"],
  ["04", "Relatorio Aberto", "O que um relatorio de Meta Ads mostra alem de CPL e CTR.", "Carrossel"],
  ["05", "Oferta e Reputacao", "Alta gastronomia vende confianca antes de vender agenda.", "Post unico"],
  ["06", "Antes/Depois", "A pagina prometia processo. O criativo prometia resultado. A venda travava ali.", "Carrossel"],
  ["07", "Lead Quality", "Lead barato que nao responde no WhatsApp nao e lead barato.", "Post unico"],
  ["08", "Bastidor CRM", "Como registrar motivo de perda muda o proximo teste da campanha.", "Reel"],
  ["09", "Oferta e Intencao", "Quando mudar o foco da campanha vale mais que aumentar budget.", "Carrossel"],
  ["10", "Prova Social", "Como transformar reputacao e oficio em produto educacional sem baratear a marca.", "Post unico"],
];

const youtubeSeries = [
  {
    name: "Analise",
    count: "6 videos",
    notes: ["Abrir operacoes, paginas, funis e campanhas.", "Mostrar decisao, nao aula generica."],
  },
  {
    name: "Ao vivo",
    count: "8 videos",
    notes: ["Inside the Operation.", "Registrar raciocinio enquanto a operacao e analisada."],
  },
  {
    name: "Signal",
    count: "6 videos",
    notes: ["Teses curtas em video.", "Levar para Aplicacao luminus quando houver fit."],
  },
];

const rules = [
  "Prova antes de tese: sempre que possivel mostrar campanha, lead, relatorio, funil ou decisao real.",
  "Reconhecimento antes de educacao: o ICP precisa se ver no diagnostico.",
  "Nao vender conteudo. Vender aplicacao, diagnostico e sistema.",
  "Evitar promessa inflada, hacks e linguagem de agencia.",
  "Nao usar rotulo interno como mensagem publica: descrever oferta, reputacao, demanda e venda vazando.",
  "Cada post precisa apontar para uma tensao real: canal, criativo, pagina, qualificacao, atendimento, tracking, oferta ou handoff.",
  "CTA padrao: Aplicacao luminus, nao contato generico.",
];

export default function ConteudoPage() {
  return (
    <div>
      <PageHeader
        label="Modulo / Conteudo"
        title="Central de producao"
        description="Conteudo como aquisicao. A funcao aqui nao e educar o mercado inteiro; e fazer quem ja tem oferta, reputacao e demanda reconhecer onde a venda esta escapando e aplicar para diagnostico."
      />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="Posts base" value="10" hint="Prova antes de tese" />
        <Metric label="Ideias Instagram" value="30" hint="Banco de provas" />
        <Metric label="Videos YouTube" value="20" hint="Tela aberta" />
        <Metric label="CTA" value="Aplicacao" hint="Entrada unica" />
      </section>

      <section className="mb-12 grid grid-cols-[1fr_.8fr] gap-6 max-lg:grid-cols-1">
        <Card>
          <Eyebrow>Fontes oficiais</Eyebrow>
          <h2 className="mt-4 text-2xl">Nada nasce solto do documento master.</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            A producao deve sair dos documentos abaixo. Ideias novas entram no pipeline,
            mas precisam virar brief com caso, dado, decisao, CTA e fonte antes de ir para design.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 max-md:grid-cols-1">
            {contentSources.map(([title, description, href]) => (
              <Link
                key={title}
                href={href}
                className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-4 transition hover:border-[var(--gold)]/40 hover:bg-white/[0.05]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-base font-semibold">{title}</span>
                  <ArrowUpRight size={15} className="text-[var(--gold-light)]" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{description}</p>
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <Eyebrow>Regra editorial</Eyebrow>
          <p className="mt-4 border-l-2 border-[var(--gold)] pl-4 font-display text-3xl font-semibold leading-tight">
            O post certo mostra uma decisao real antes de tentar ensinar uma tese.
          </p>
          <div className="mt-6 border-t border-white/10 pt-5">
            <Checklist items={rules} />
          </div>
        </Card>
      </section>

      <section className="mb-12">
        <Eyebrow>Pilares editoriais</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Quatro formas de mostrar operacao real.</h2>
        <div className="grid grid-cols-4 gap-5 max-xl:grid-cols-2 max-md:grid-cols-1">
          {pillars.map((pillar) => (
            <Card key={pillar.name} interactive>
              <div className="font-display text-lg font-semibold">{pillar.name}</div>
              <div className="mt-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--gold-light)]">
                {pillar.rhythm}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{pillar.job}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mb-12 grid grid-cols-[.9fr_1.1fr] gap-8 max-xl:grid-cols-1">
        <div>
          <Eyebrow>Pipeline</Eyebrow>
            <h2 className="mt-4 text-2xl">Do sinal bruto ao post publicado.</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Essa e a estrutura minima para a area virar operacao: cada conteudo tem
            dono, fonte, prova e decisao de proximo movimento.
          </p>
        </div>
        <Table head={["Etapa", "Criterio de saida", "Dono"]} rows={pipeline} />
      </section>

      <section className="mb-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>Backlog pronto</Eyebrow>
            <h2 className="mt-4 text-2xl">10 posts-base para transformar em publicacao.</h2>
          </div>
          <Badge tone="positive">Prontos para brief</Badge>
        </div>
        <Table head={["ID", "Pilar", "Titulo", "Formato"]} rows={readyPosts} />
      </section>

      <section>
        <Eyebrow>YouTube</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Series com prova de raciocinio e tela aberta.</h2>
        <div className="grid grid-cols-3 gap-5 max-lg:grid-cols-1">
          {youtubeSeries.map((series) => (
            <Card key={series.name}>
              <div className="flex items-center justify-between gap-3">
                <div className="font-display text-lg font-semibold">{series.name}</div>
                <Badge tone="gold">{series.count}</Badge>
              </div>
              <div className="mt-5">
                <Checklist items={series.notes} />
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
