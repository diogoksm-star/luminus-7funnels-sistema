import Image from "next/image";
import type { Metadata } from "next";
import {
  caseStudies,
  entrySteps,
  fluxoPlans,
  implementationProjects,
  operationMap,
  painPoints,
  proofSignals,
} from "@/lib/public-content";
import {
  Badge,
  Card,
  Checklist,
  Cta,
  Eyebrow,
  Table,
  Timeline,
} from "@/components/ui";

export const metadata: Metadata = {
  title: "Servicos",
  description:
    "Operacao FLUXO para negocios de autoridade pratica: aquisicao, criativos, qualificacao, landing pages, tracking e otimizacao.",
};

const bento = [
  {
    label: "01 / Aquisicao",
    title: "Aquisicao paga com hipotese, nao campanha solta.",
    body: "Meta e Google entram para testar publicos, intencoes e promessas. Cada campanha precisa responder uma pergunta da operacao.",
  },
  {
    label: "02 / Conversao",
    title: "Landing pages que sustentam o argumento do anuncio.",
    body: "A pagina deixa claro o mecanismo, prova a promessa e transforma interesse em proximo passo mensuravel.",
  },
  {
    label: "03 / Inteligencia",
    title: "Tracking confiavel para parar de decidir no feeling.",
    body: "Pixel, eventos, GA4 e GTM precisam mostrar qual canal, criativo, pagina e oferta puxam resultado.",
  },
];

export default function ServicosPage() {
  return (
    <>
      <section className="dot-grid overflow-hidden border-b border-[var(--border)]">
        <div className="mx-auto grid min-h-[860px] max-w-6xl grid-cols-12 items-center gap-12 px-6 pb-24 pt-40 max-lg:min-h-0 max-lg:grid-cols-1 max-md:px-5 max-md:pt-32">
          <div className="col-span-7 max-lg:col-span-1">
            <Eyebrow>Aplicacao FLUXO(TM) - Arquitetura de Receita</Eyebrow>
            <h1 className="mt-6 max-w-4xl text-balance">
              Para negocios com autoridade pratica, demanda e produto vendavel.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
              A luminus opera aquisicao paga, criativos, paginas, qualificacao
              e tracking para transformar atencao em um sistema mensuravel de
              venda.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Cta href="/aplicar">Aplicar para diagnostico</Cta>
              <Cta href="#dor" variant="ghost">
                Ver se tenho fit
              </Cta>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {[
                "Oferta validada",
                "R$30k-200k/mes",
                "Meta + Google",
                "Criativos, leads e qualificacao",
                "Contrato inicial 90 dias",
                "Servico - Experiencia - Educacional",
              ].map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
          </div>

          <Card className="float-anim col-span-5 self-center p-0 max-lg:col-span-1">
            <div className="flex items-center gap-2 border-b border-[var(--border)] px-5 py-3">
              <span className="size-2 rounded-full bg-red-400" />
              <span className="size-2 rounded-full bg-amber-300" />
              <span className="size-2 rounded-full bg-emerald-400" />
              <span className="ml-auto text-[0.625rem] uppercase tracking-[0.18em] text-[var(--muted)]">
                Diagnostico - Operacao ativa
              </span>
            </div>
            <div className="p-6">
              <div className="mb-8 flex items-center justify-between gap-3">
                <Badge tone="gold">Operacao mensuravel</Badge>
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-[var(--muted)]">
                  Ads - LP - Tracking
                </span>
              </div>
              <div className="font-display text-5xl font-bold text-[var(--gold-light)]">
                R$10M+
              </div>
              <div className="mt-2 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                Resultados em operacoes acompanhadas
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {proofSignals.slice(0, 4).map(([value, label]) => (
                  <div
                    key={value}
                  className="rounded-3xl border border-white/10 bg-black/40 p-4"
                  >
                    <div className="font-display text-2xl font-semibold">
                      {value}
                    </div>
                    <div className="mt-1 text-xs text-[var(--muted)]">{label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-8 h-2 rounded-full bg-[var(--surface-2)]">
                <div className="h-2 w-[73%] rounded-full bg-[var(--gold)]" />
              </div>
              <div className="mt-2 flex justify-between font-mono text-[0.6rem] uppercase tracking-[0.14em] text-[var(--faint)]">
                <span>Midia - pagina</span>
                <span>Dados - ajuste</span>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section className="border-b border-[var(--border)]">
        <div className="mx-auto grid max-w-6xl grid-cols-5 divide-x divide-[var(--border)] px-6 max-lg:grid-cols-2 max-lg:divide-x-0 max-md:px-5">
          {proofSignals.map(([value, label]) => (
            <div key={value} className="py-8 max-lg:border-b max-lg:border-[var(--border)]">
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

      <section id="dor" className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
        <Eyebrow>Filtro de fit</Eyebrow>
        <h2 className="mt-4 max-w-3xl">
          A atencao existe. O que trava e o caminho entre interesse, lead e
          venda.
        </h2>
        <div className="mt-10 grid grid-cols-[1.2fr_0.8fr] gap-10 max-lg:grid-cols-1">
          <div className="space-y-3">
            {painPoints.map((pain, index) => (
              <div
                key={pain}
                className="flex gap-4 border-b border-[var(--border)] py-4"
              >
                <span className="font-mono text-xs text-[var(--gold-light)]">
                  0{index + 1} /
                </span>
                <p className="text-sm text-[var(--text)]/90">{pain}</p>
              </div>
            ))}
          </div>
          <Card>
            <p className="text-lg leading-relaxed text-[var(--text)]">
              O problema raramente e so orcamento ou subir campanha.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
              Na maioria das vezes, o negocio ja tem reputacao, oferta e
              demanda. O que falta e uma operacao que conecte canal, criativo,
              pagina, qualificacao, atendimento e tracking para decidir com dados.
            </p>
            <p className="mt-6 border-l-2 border-[var(--gold)] pl-4 font-display text-xl font-semibold leading-snug">
              Trafego sem sistema vira custo. Lead sem qualificacao vira ruido.
              Tracking fragil transforma decisao em feeling.
            </p>
          </Card>
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
          <Eyebrow>Mapa da operacao</Eyebrow>
          <div className="grid grid-cols-[0.8fr_1.2fr] gap-12 max-lg:grid-cols-1">
            <div>
              <h2 className="mt-4">
                O mapa comeca na atencao, passa pela qualificacao e termina no
                dado que decide o proximo teste.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-[var(--muted)]">
                Meta, Google, criativos, paginas, formularios, CRM e tracking
                precisam operar como sistema. Cada ciclo testa um argumento,
                mede a qualidade do lead e melhora o proximo movimento.
              </p>
            </div>
            <div className="grid grid-cols-5 gap-3 max-lg:grid-cols-1">
              {operationMap.map((step, index) => (
                <Card key={step.title} className="bg-[var(--bg)] p-4">
                  <span className="font-mono text-[0.65rem] text-[var(--gold-light)]">
                    0{index + 1}
                  </span>
                  <h3 className="mt-3">{step.title}</h3>
                  <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">
                    {step.body}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
        <Eyebrow>Sistema FLUXO(TM)</Eyebrow>
        <h2 className="mt-4 max-w-3xl">
          Antes de escalar midia, organizamos a estrutura que faz a campanha
          aprender quem deve procurar.
        </h2>
        <div className="mt-10 grid grid-cols-3 gap-5 max-lg:grid-cols-1">
          {bento.map((item) => (
            <Card key={item.label} interactive>
              <div className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--gold-light)]">
                {item.label}
              </div>
              <h3 className="mt-4 text-xl">{item.title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
                {item.body}
              </p>
            </Card>
          ))}
        </div>
        <Card className="mt-5 grid grid-cols-[1fr_auto] items-center gap-6 bg-[var(--gold)] text-black max-md:grid-cols-1">
          <div>
            <div className="font-display text-2xl font-bold">
              Menos improviso. Mais operacao.
            </div>
            <p className="mt-2 text-sm text-black/70">
              Canal - criativo - landing page - tracking - relatorio - proximo
              teste. Sem tratar anuncio, pagina e dado como coisas separadas.
            </p>
          </div>
          <Cta href="/aplicar" variant="ghost" className="border-black/20 text-black hover:text-black">
            Aplicar
          </Cta>
        </Card>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
          <Eyebrow>Provas sociais</Eyebrow>
          <h2 className="mt-4 max-w-3xl">
            Provas de negocios que ja tinham algo real para vender.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Mais de 40 operacoes atendidas entre educacao, saude, gastronomia,
            mercado imobiliario, servicos premium e produtos digitais.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-md:grid-cols-1">
            {caseStudies.slice(0, 6).map((item) => (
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
                  <span className="absolute bottom-3 left-3 rounded-md border border-[var(--border)] bg-black/80 px-2 py-1 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-[var(--muted)]">
                    Instagram
                  </span>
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

      <section id="planos" className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
        <Eyebrow>Operacao mensal</Eyebrow>
        <h2 className="mt-4 max-w-2xl">
          Escolha por maturidade, nao por canal.
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
          Meta, Google, criativos, landing pages e tracking sao partes do
          sistema. O escopo certo depende do estagio da operacao, da oferta e da
          quantidade de frentes que precisam rodar ao mesmo tempo.
        </p>
        <div className="mt-10 grid grid-cols-3 gap-5 max-lg:grid-cols-1">
          {fluxoPlans.map((plan) => (
            <Card
              key={plan.name}
              className={
                plan.highlight
                  ? "border-[var(--gold)]/40 ring-1 ring-[var(--gold)]/20"
                  : ""
              }
            >
              {plan.highlight && <Badge tone="gold">Mais indicado</Badge>}
              <div className="mt-4 text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                Plano
              </div>
              <h3 className="mt-2 text-2xl">{plan.name}</h3>
              <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
                {plan.summary}
              </p>
              <div className="mt-6 border-y border-[var(--border)] py-5">
                <div className="font-display text-4xl font-bold">{plan.price}</div>
                <div className="mt-1 text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                  /mes - contrato inicial 90 dias
                </div>
                <div className="mt-1 text-xs text-[var(--faint)]">
                  + midia por conta do cliente
                </div>
              </div>
              <div className="mt-5">
                <Checklist items={plan.bestFor} />
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
          <Eyebrow>O que acontece todo mes</Eyebrow>
          <h2 className="mb-8 mt-4 max-w-2xl">
            Sem lista inflada de tarefas. O foco e manter vivo o que precisa
            funcionar.
          </h2>
          <div className="space-y-6">
            {fluxoPlans.map((plan) => (
              <Card key={plan.name} className="bg-[var(--bg)]">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h3>{plan.name}</h3>
                  <Badge tone={plan.highlight ? "gold" : "default"}>
                    {plan.price}/mes
                  </Badge>
                </div>
                <Table head={["Frente", "Entregavel"]} rows={plan.deliverables} />
              </Card>
            ))}
          </div>
          <Card className="mt-6 bg-[var(--bg)]">
            <div className="font-display text-xl font-semibold">
              Projetos de Implementacao
            </div>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Quando o diagnostico revela que algo precisa ser construido -
              oferta, landing page, tracking ou automacao - isso vira escopo
              separado, com prazo e valor definidos.
            </p>
            <div className="mt-5 grid grid-cols-4 gap-3 max-lg:grid-cols-2 max-md:grid-cols-1">
              {implementationProjects.map((project) => (
                <div
                  key={project.name}
                  className="rounded-lg border border-[var(--border)] p-4"
                >
                  <div className="text-sm font-semibold">{project.name}</div>
                  <div className="mt-2 text-xs text-[var(--muted)]">
                    {project.price} - {project.deadline}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-2 gap-12 px-6 py-20 max-lg:grid-cols-1 max-md:px-5">
        <div>
          <Eyebrow>Como funciona</Eyebrow>
          <h2 className="mt-4">Da aplicacao ao diagnostico.</h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
            Voce envia contexto, a luminus avalia fit e o diagnostico le oferta,
            pagina, conta, criativos, dados e caminho de conversao. A proposta
            vem depois da leitura do gargalo.
          </p>
          <Cta href="/aplicar" className="mt-8">
            Aplicar para diagnostico
          </Cta>
        </div>
        <Timeline steps={entrySteps} />
      </section>

      <section className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-6xl grid-cols-[0.8fr_1.2fr] gap-12 px-6 py-20 max-lg:grid-cols-1 max-md:px-5">
          <div>
            <Eyebrow>Compromisso</Eyebrow>
            <h2 className="mt-4">O que voce pode esperar da operacao.</h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
              Nao e uma oferta para quem esta comecando do zero. E para negocio
              com oferta validada, autoridade pratica, demanda ativa e capacidade
              de sustentar fee + midia por 90 dias.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-5 max-md:grid-cols-1">
            {[
              ["Diagnostico real antes de escalar midia", "Primeiro entendemos a estrutura; depois escolhemos o canal e o ritmo de teste."],
              ["Relatorio que voce consegue usar", "Contexto, analise de angulos e recomendacao clara do que fazer no mes seguinte."],
              ["Acompanhamento direto da operacao", "A leitura do mes orienta criativos, paginas, orcamento e proximos testes."],
              ["Projetos separados quando fizer sentido", "Oferta, landing page, tracking ou automacao entram com prazo e valor definidos."],
            ].map(([title, body]) => (
              <Card key={title} className="bg-[var(--bg)]">
                <h3>{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                  {body}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="dot-grid">
        <div className="mx-auto max-w-6xl px-6 py-24 text-center max-md:px-5">
          <Eyebrow>Aplicacao FLUXO(TM)</Eyebrow>
          <h2 className="mx-auto mt-4 max-w-2xl text-balance">
            Quer saber qual FLUXO faz sentido para sua operacao?
          </h2>
          <div className="mt-8 flex justify-center">
            <Cta href="/aplicar">Aplicar para diagnostico</Cta>
          </div>
          <p className="mt-4 text-xs text-[var(--faint)]">
            Para negocios com oferta validada, R$30k-200k/mes e orcamento para
            operar aquisicao por 90 dias.
          </p>
        </div>
      </section>
    </>
  );
}
