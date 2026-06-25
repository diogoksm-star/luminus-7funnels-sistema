import Image from "next/image";
import type { Metadata } from "next";
import { caseStudies, operationGroups } from "@/lib/public-content";
import { Card, Cta, Eyebrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Trabalhos e Provas",
  description:
    "Provas reais da luminus: campanhas, funis, paginas e ajustes que transformaram demanda em venda.",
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
            Provas reais de onde a venda vazava e o que foi ajustado.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
            Campanhas, funis, paginas, leads e operacoes que mostram a mesma
            tese na pratica: quando o caminho entre atencao e venda melhora, a
            mesma demanda passa a valer mais.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Cta href="#provas">Ver provas</Cta>
            <Cta href="/" variant="ghost">
              Ver servicos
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
            <h2 className="mt-4">Aprendi no ponto onde o dinheiro some.</h2>
          </div>
          <div className="space-y-5 text-lg leading-relaxed text-[var(--muted)]">
            <p>
              Comecei em 2022 operando Meta Ads para negocios locais em Belem:
              clinicas, imobiliarias, escolas e servicos. Ali ficou claro que o
              anuncio raramente era o unico problema. O dinheiro sumia entre
              promessa, pagina, lead, atendimento e fechamento.
            </p>
            <p>
              Depois vieram mentorias, produtos educacionais, experiencias,
              direct response, nutra e SaaS. O padrao se repetia: quem ja tinha
              algo real para vender nao precisava apenas aparecer mais. Precisava
              parar de desperdiçar demanda.
            </p>
            <p className="border-l-2 border-[var(--gold)] pl-4 font-display text-2xl font-semibold leading-snug text-[var(--text)]">
              O dado mais util quase nunca era o maior numero do relatorio. Era
              o ponto exato onde a venda vazava.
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
            Cases com problema, ajuste e resultado.
          </h2>
          <div className="mt-10 grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-md:grid-cols-1">
            {caseStudies.map((item) => (
              <Card key={item.name} className="flex h-full flex-col overflow-hidden p-0">
                <div className="relative aspect-[16/10] overflow-hidden border-b border-white/10 bg-black">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover object-[center_12%]"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  {item.status && (
                    <span className="absolute right-3 top-3 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-emerald-300 backdrop-blur">
                      {item.status}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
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
                  <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
                    {item.breakdown.map(([label, value]) => (
                      <div key={`${item.name}-${label}`}>
                        <div className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[var(--gold-light)]">
                          {label}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
        <Eyebrow>Operacoes por categoria</Eyebrow>
        <h2 className="mt-4 max-w-2xl">
          A mesma logica aplicada em mercados diferentes.
        </h2>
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
          <h2 className="mt-4 max-w-2xl">O que entra na construcao.</h2>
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
            Quer que a gente encontre o vazamento da sua operacao?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
            Se voce ja tem oferta, demanda e sente que a venda nao acompanha o
            potencial, o proximo passo e aplicar para diagnostico.
          </p>
          <div className="mt-8 flex justify-center gap-3 max-sm:flex-col">
            <Cta href="/">Ver servicos</Cta>
            <Cta href="/aplicar" variant="ghost">
              Diagnosticar meu vazamento
            </Cta>
          </div>
        </div>
      </section>
    </>
  );
}
