import Image from "next/image";
import type { Metadata } from "next";
import { caseStudies, operationGroups } from "@/lib/public-content";
import { Card, Cta, Eyebrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Trabalhos e Provas",
  description:
    "Portfolio de operacoes, provas sociais e trabalhos conduzidos por Diogo Kaleo antes e dentro da luminus.",
};

const skills = [
  {
    title: "Meta Ads e aquisicao",
    body: "Campanhas de direct response, captacao de leads qualificados, Pixel, eventos e otimizacao de CPL.",
  },
  {
    title: "Funis e conversao",
    body: "Arquitetura do primeiro clique ate a venda: pagina, oferta, formulario, checkout e follow-up.",
  },
  {
    title: "Arquitetura de oferta",
    body: "Posicionamento, promessa, escada de valor e estrutura de monetizacao conectada ao canal.",
  },
  {
    title: "Copy e paginas",
    body: "Argumento, VSL, paginas de captura e venda orientadas por angulo, persona e mecanismo.",
  },
  {
    title: "Automacao e backend",
    body: "CRM, follow-up, integracoes e fluxos que impedem oportunidade de morrer na operacao.",
  },
  {
    title: "Producao com IA",
    body: "Criativos, copy, pesquisa e automacoes em velocidade maior sem perder criterio estrategico.",
  },
];

export default function TrabalhosPage() {
  return (
    <>
      <section className="dot-grid border-b border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-6 pb-24 pt-40 max-md:px-5 max-md:pb-16 max-md:pt-32">
          <Eyebrow>Trabalhos e provas sociais</Eyebrow>
          <h1 className="mt-6 max-w-4xl text-balance">
            Operacoes que mostram o que acontece quando aquisicao, funil e dados
            trabalham juntos.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
            Esta pagina nao e a oferta da luminus. E o registro dos trabalhos,
              nichos e provas que sustentam a tese: autoridade pratica e demanda
              precisam de sistema para virar receita previsivel.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Cta href="#provas">Ver provas</Cta>
            <Cta href="/" variant="ghost">
              Ver operacao luminus
            </Cta>
          </div>
        </div>
      </section>

      <section className="border-b border-[var(--border)]">
        <div className="mx-auto grid max-w-6xl grid-cols-4 divide-x divide-[var(--border)] px-6 max-lg:grid-cols-2 max-lg:divide-x-0 max-md:px-5">
          {[
            ["2022", "inicio em operacao digital"],
            ["40+", "operacoes atendidas"],
            ["R$2M+", "midia investida"],
            ["R$10M+", "resultados gerados"],
          ].map(([value, label]) => (
            <div
              key={value}
              className="py-8 max-lg:border-b max-lg:border-[var(--border)]"
            >
              <div className="font-display text-4xl font-bold text-[var(--gold-light)]">
                {value}
              </div>
              <div className="mt-2 text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
        <div className="grid grid-cols-[0.8fr_1.2fr] gap-12 max-lg:grid-cols-1">
          <div>
            <Eyebrow>Trajetoria</Eyebrow>
            <h2 className="mt-4">Da operacao local a arquitetura de receita.</h2>
          </div>
          <div className="space-y-5 text-lg leading-relaxed text-[var(--muted)]">
            <p>
              Comecei em 2022 operando Meta Ads para negocios locais em Belem:
              clinicas, imobiliarias, escolas e servicos. Ali aprendi o ciclo
              completo na pratica: criativo, lead, conversao, venda e o ponto
              onde tudo quebra.
            </p>
            <p>
              Depois migrei para mentorias, produtos educacionais, experiencias,
              direct response, nutra e SaaS. Em cada projeto, o padrao se
              repetia: o problema raramente era produto ou audiencia. Era falta
              de sistema entre atencao, qualificacao e venda.
            </p>
            <p className="border-l-2 border-[var(--gold)] pl-4 font-display text-2xl font-semibold leading-snug text-[var(--text)]">
              O problema nunca era o produto. Era a ausencia de sistema.
            </p>
          </div>
        </div>
      </section>

      <section
        id="provas"
        className="border-y border-[var(--border)] bg-[var(--surface)]"
      >
        <div className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
          <Eyebrow>Provas principais</Eyebrow>
          <h2 className="mt-4 max-w-3xl">
            Uma amostra das operacoes que passaram pela minha mesa.
          </h2>
          <div className="mt-10 grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-md:grid-cols-1">
            {caseStudies.map((item) => (
              <Card key={item.name} className="overflow-hidden p-0">
                <div className="relative aspect-[4/3]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  {item.status && (
                    <span className="absolute right-3 top-3 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-emerald-300 backdrop-blur">
                      {item.status}
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <div className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                    {item.segment}
                  </div>
                  <h3 className="mt-2 text-xl">{item.name}</h3>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {item.metrics.map(([value, label]) => (
                      <div key={value}>
                        <div className="font-display text-xl font-bold text-[var(--gold-light)]">
                          {value}
                        </div>
                        <div className="mt-1 text-[0.65rem] uppercase tracking-[0.12em] text-[var(--muted)]">
                          {label}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
                    {item.description}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
        <Eyebrow>Operacoes por categoria</Eyebrow>
        <h2 className="mt-4 max-w-2xl">Mais que cases soltos.</h2>
        <div className="mt-10 grid grid-cols-3 gap-5 max-lg:grid-cols-1">
          {operationGroups.map((group) => (
            <Card key={group.title}>
              <h3>{group.title}</h3>
              <div className="mt-5 space-y-4">
                {group.items.map(([name, scope]) => (
                  <div
                    key={name}
                    className="border-b border-[var(--border)] pb-4 last:border-0 last:pb-0"
                  >
                    <div className="text-sm font-semibold text-[var(--text)]">
                      {name}
                    </div>
                    <div className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                      {scope}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
          <Eyebrow>Ferramentas</Eyebrow>
          <h2 className="mt-4 max-w-2xl">O que uso para construir.</h2>
          <div className="mt-10 grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-md:grid-cols-1">
            {skills.map((skill, index) => (
              <Card key={skill.title} className="bg-[var(--bg)]">
                <div className="font-mono text-xs text-[var(--gold-light)]">
                  0{index + 1}
                </div>
                <h3 className="mt-3">{skill.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                  {skill.body}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="dot-grid">
        <div className="mx-auto max-w-6xl px-6 py-24 text-center max-md:px-5">
          <Eyebrow>luminus</Eyebrow>
          <h2 className="mx-auto mt-4 max-w-2xl text-balance">
            Esses trabalhos viraram uma empresa: arquitetura de receita para
            negocios de autoridade pratica.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
            Se voce quer entender a operacao comercial da luminus, ela esta na
            pagina principal. Aqui ficam os trabalhos que sustentam a tese.
          </p>
          <div className="mt-8 flex justify-center gap-3 max-sm:flex-col">
            <Cta href="/">Ver servicos</Cta>
            <Cta href="/aplicar" variant="ghost">
              Aplicar para diagnostico
            </Cta>
          </div>
        </div>
      </section>
    </>
  );
}
