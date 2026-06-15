import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge, Card, Checklist, Eyebrow, Metric, PageHeader, Table } from "@/components/ui";

const contentSources = [
  ["Instagram operacional", "Pilares, cadencia, regras e banco de ideias", "/documentos/instagram-operacional"],
  ["Posts prontos - Lote 1", "Posts 01 a 05 com visual, slides e legenda", "/documentos/posts-prontos"],
  ["Posts prontos - Lote 2", "Posts 06 a 10 com visual, slides e legenda", "/documentos/posts-lote-2"],
  ["YouTube Strategy", "Series, cadencia, CTA e 20 videos prontos", "/documentos/youtube-strategy"],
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
    name: "Negocio Real",
    rhythm: "Diario / estatico ou reel",
    job: "Falar com quem vende experiencia, servico premium ou educacional a partir de autoridade pratica.",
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
  ["01", "Market Signal", "Voce provavelmente ja tem atencao suficiente para faturar o dobro.", "Post unico"],
  ["02", "The Shift", "O criativo nao e o problema.", "Carrossel"],
  ["03", "Pattern Signal", "O padrao que aparece em toda operacao com crescimento travado.", "Carrossel"],
  ["04", "Market Signal", "Lancamento como unico modelo de receita e um risco subestimado.", "Post unico"],
  ["05", "Inside Look", "Uma operacao de R$180k/mes travada ha 6 meses.", "Carrossel"],
  ["06", "Market Signal", "O problema raramente esta no trafego.", "Post unico"],
  ["07", "The Shift", "Por que trocar de canal raramente resolve.", "Carrossel"],
  ["08", "Pattern Signal", "3 padroes de operacoes que investem em anuncio sem aprender nada.", "Carrossel"],
  ["09", "Inside Look", "Uma operacao de R$42k/mes com R$8k/mes em midia.", "Carrossel"],
  ["10", "Operational Thinking", "Escalar antes de diagnosticar e a forma mais cara de aprender.", "Post unico"],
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
  "Cada post precisa apontar para uma tensao real: canal, criativo, pagina, qualificacao, atendimento, tracking, oferta ou handoff.",
  "CTA padrao: Aplicacao luminus, nao contato generico.",
];

export default function ConteudoPage() {
  return (
    <div>
      <PageHeader
        label="Modulo / Conteudo"
        title="Central de producao"
        description="Conteudo como aquisicao. A funcao aqui nao e educar o mercado inteiro; e fazer donos de negocios com autoridade pratica reconhecerem o problema e aplicarem para diagnostico."
      />

      <section className="mb-10 grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <Metric label="Posts prontos" value="10" hint="Lotes 1 e 2" />
        <Metric label="Ideias Instagram" value="30" hint="Banco para briefar" />
        <Metric label="Videos YouTube" value="20" hint="Pauta pronta" />
        <Metric label="CTA" value="Aplicacao" hint="Entrada unica" />
      </section>

      <section className="mb-12 grid grid-cols-[1fr_.8fr] gap-6 max-lg:grid-cols-1">
        <Card>
          <Eyebrow>Fontes oficiais</Eyebrow>
          <h2 className="mt-4 text-2xl">Nada nasce solto do documento master.</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            A producao deve sair dos documentos abaixo. Ideias novas entram no pipeline,
            mas precisam virar brief com pilar, tese, CTA e fonte antes de ir para design.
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
            O post certo faz o ICP reconhecer o problema antes de receber a explicacao.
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
            dono, etapa e decisao de proximo movimento.
          </p>
        </div>
        <Table head={["Etapa", "Criterio de saida", "Dono"]} rows={pipeline} />
      </section>

      <section className="mb-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>Backlog pronto</Eyebrow>
            <h2 className="mt-4 text-2xl">10 posts prontos para design e publicacao.</h2>
          </div>
          <Badge tone="positive">Prontos para brief</Badge>
        </div>
        <Table head={["ID", "Pilar", "Titulo", "Formato"]} rows={readyPosts} />
      </section>

      <section>
        <Eyebrow>YouTube</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Series para autoridade com prova de raciocinio.</h2>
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
