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
    "A luminus encontra onde sua venda esta vazando e organiza o caminho entre anuncio, pagina, formulario, WhatsApp, atendimento e decisao de compra.",
};

const bento = [
  {
    label: "01 / Atrair intencao",
    title: "Campanhas e criativos testam quem tem chance real de comprar.",
    body: "Publicos, promessas e angulos sao testados para trazer gente com intencao, nao apenas volume.",
  },
  {
    label: "02 / Preparar conversa",
    title: "A pagina continua a promessa do anuncio.",
    body: "Ela entrega contexto, prova valor, reduz duvida e conduz para um proximo passo claro.",
  },
  {
    label: "03 / Decidir ajuste",
    title: "O dado mostra o que corrigir no proximo ciclo.",
    body: "O relatorio precisa dizer se o ajuste esta na campanha, pagina, filtro, atendimento, follow-up ou verba.",
  },
];

const audienceFormats = [
  "Servicos premium.",
  "Experiencias.",
  "Eventos.",
  "Consultorias.",
  "Mentorias.",
  "Escolas.",
  "Comunidades.",
  "Produtos educacionais.",
  "Operacoes hibridas.",
];

export default function ServicosPage() {
  return (
    <>
      <section className="dot-grid overflow-hidden border-b border-[var(--border)]">
        <div className="mx-auto grid min-h-[860px] max-w-6xl grid-cols-12 items-center gap-12 px-6 pb-24 pt-40 max-lg:min-h-0 max-lg:grid-cols-1 max-md:px-5 max-md:pt-32">
          <div className="col-span-7 max-lg:col-span-1">
            <Eyebrow>Para negocios que ja tem demanda</Eyebrow>
            <h1 className="mt-6 max-w-4xl text-balance">
              O lead chega. A venda precisa acompanhar.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
              Voce ja tem oferta, reputacao e gente demonstrando interesse. O
              problema e que parte dessa demanda se perde entre o anuncio, a
              pagina, o formulario, o WhatsApp, o atendimento e a decisao de
              compra.
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--muted)]">
              A luminus encontra onde sua venda esta vazando e organiza o
              caminho para transformar atencao em conversa comercial com mais
              clareza, contexto e previsibilidade.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Cta href="/aplicar">Diagnosticar meu vazamento</Cta>
              <Cta href="#dor" variant="ghost">
                Ver se meu gargalo e esse
              </Cta>
            </div>
            <p className="mt-5 max-w-2xl text-xs leading-relaxed text-[var(--faint)]">
              Para negocios com oferta validada, demanda ativa e operacao pronta
              para ajustar aquisicao e conversao pelos proximos 90 dias.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {[
                "Oferta validada",
                "R$30k-200k/mes",
                "Meta e Google",
                "Lead certo e qualificacao",
                "Contrato inicial 90 dias",
                "Servico, experiencia e educacional",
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
                <Badge tone="gold">Diagnostico de conversao</Badge>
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
        <Eyebrow>O problema real</Eyebrow>
        <h2 className="mt-4 max-w-3xl">
          Mais trafego nao resolve uma venda que vaza no caminho.
        </h2>
        <div className="mt-8 grid grid-cols-6 gap-3 text-sm text-[var(--muted)] max-lg:grid-cols-2 max-sm:grid-cols-1">
          {[
            "O lead clica.",
            "A pagina nao prepara.",
            "O formulario nao filtra.",
            "O WhatsApp comeca do zero.",
            "O atendimento perde contexto.",
            "O relatorio mostra numero, mas nao mostra decisao.",
          ].map((step, index) => (
            <Card key={step} className="bg-[var(--surface)] p-4">
              <div className="font-mono text-[0.62rem] text-[var(--gold-light)]">
                0{index + 1}
              </div>
              <div className="mt-3 leading-relaxed">{step}</div>
            </Card>
          ))}
        </div>
        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
          No fim, parece problema de trafego. Mas o dinheiro esta escapando
          entre uma etapa e outra.
        </p>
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
              O lead chega sem intencao.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
              A campanha gera volume, mas nao separa curioso de oportunidade
              real. A conversa comeca fria porque a pagina nao entrega contexto
              suficiente e o WhatsApp precisa reconstruir a venda inteira.
            </p>
            <p className="mt-6 border-l-2 border-[var(--gold)] pl-4 font-display text-xl font-semibold leading-snug">
              Trafego sem sistema acelera vazamento. Lead sem qualificacao vira
              ruido. Relatorio sem decisao vira print bonito.
            </p>
          </Card>
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-6xl grid-cols-[0.8fr_1.2fr] gap-12 px-6 py-20 max-lg:grid-cols-1 max-md:px-5">
          <div>
            <Eyebrow>Para quem e</Eyebrow>
            <h2 className="mt-4">
              Para quem ja tem oferta, reputacao e demanda, mas ainda perde
              venda no caminho.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[var(--muted)]">
              Se voce vende um servico premium, experiencia, evento, mentoria,
              escola, comunidade ou produto educacional e sente que o interesse
              existe, mas a conversao nao acompanha, e aqui que a luminus entra.
            </p>
          </div>
          <div>
            <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
              {audienceFormats.map((format) => (
                <Card key={format} className="bg-[var(--bg)] p-4">
                  <div className="text-sm font-semibold">{format}</div>
                </Card>
              ))}
            </div>
            <Card className="mt-5 bg-[var(--bg)]">
              <div className="font-display text-xl font-semibold">
                Voce pode estar nesse ponto se:
              </div>
              <div className="mt-5">
                <Checklist
                  items={[
                    "O lead chega, pergunta preco e some.",
                    "A campanha gera volume, mas o comercial recebe gente sem contexto.",
                    "A pagina promete uma coisa e o atendimento precisa explicar tudo de novo.",
                    "O formulario coleta contato, mas nao filtra intencao.",
                    "O relatorio mostra numeros, mas nao mostra o proximo ajuste.",
                    "Mais verba entra antes da operacao provar que consegue converter melhor.",
                  ]}
                />
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
          <Eyebrow>O que a luminus faz</Eyebrow>
          <div className="grid grid-cols-[0.8fr_1.2fr] gap-12 max-lg:grid-cols-1">
            <div>
              <h2 className="mt-4">
                A gente ajusta o caminho inteiro da venda.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-[var(--muted)]">
                Nao e so gestao de anuncio. A luminus organiza campanha,
                criativo, pagina, formulario, WhatsApp, CRM, tracking,
                relatorio e proximo teste para que tudo conte a mesma historia.
              </p>
              <p className="mt-4 border-l-2 border-[var(--gold)] pl-4 text-sm leading-relaxed text-[var(--text)]">
                Quando essas partes nao conversam, a venda vaza. Quando elas
                trabalham juntas, a mesma demanda comeca a valer mais.
              </p>
            </div>
            <div className="grid grid-cols-5 gap-3 max-xl:grid-cols-1">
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
          O FLUXO mostra quem vale buscar, onde a venda trava e o que ajustar
          depois.
        </h2>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
          Antes de aumentar verba, a operacao precisa aprender. O Sistema
          FLUXO(TM) conecta campanha, criativo, pagina, formulario, WhatsApp,
          CRM e dados para responder tres perguntas todo mes: quem veio, onde
          travou e o que precisa mudar.
        </p>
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
              Menos lead perdido. Mais decisao.
            </div>
            <p className="mt-2 text-sm text-black/70">
              A luminus nao entra para inflar lista de tarefas. Entra para
              organizar um ciclo de aquisicao e conversao que mostre o que esta
              atraindo, travando e precisando ser corrigido.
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
            O trabalho muda conforme o vazamento: campanha, promessa, pagina,
            formulario, atendimento, follow-up ou leitura dos dados.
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

      <section id="planos" className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
        <Eyebrow>Operacao mensal</Eyebrow>
        <h2 className="mt-4 max-w-2xl">
          O plano certo depende do tamanho do vazamento.
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
          Meta, Google, criativos, paginas, tracking e CRM sao partes da
          operacao. Mas o escopo certo depende do estagio do negocio, da oferta,
          do volume de demanda e da quantidade de frentes que precisam rodar sem
          virar improviso.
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
            Sem lista inflada de tarefas. Todo mes precisa gerar uma coisa:
            clareza sobre o que atrai, o que trava e o que ajustar.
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
              Quando o vazamento exige construcao, vira projeto separado. As
              vezes, o diagnostico mostra que algo precisa ser construido antes:
              oferta, landing page, tracking ou automacao.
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
          <h2 className="mt-4">Primeiro a gente entende o vazamento. Depois vem a proposta.</h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
            Voce envia o contexto da operacao. A luminus avalia oferta, pagina,
            conta, criativos, dados, atendimento e caminho comercial. Depois
            disso, definimos se existe fit e qual escopo faz sentido para o
            momento do negocio.
          </p>
          <Cta href="/aplicar" className="mt-8">
            Diagnosticar meu vazamento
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
              A luminus nao e para quem esta comecando do zero. E para negocios
              com oferta validada, demanda ativa e vontade real de parar de
              perder venda por falta de processo.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-5 max-md:grid-cols-1">
            {[
              ["Diagnostico antes de escalar midia", "Primeiro entendemos onde a venda vaza; depois escolhemos canal, ritmo e teste."],
              ["Relatorio que vira decisao", "Contexto, leitura dos gargalos e recomendacao clara do que fazer no mes seguinte."],
              ["Acompanhamento direto da operacao", "A leitura do mes orienta criativos, paginas, orcamento, atendimento e proximos testes."],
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
            Quer descobrir onde sua venda esta escapando?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Se voce ja tem oferta validada, demanda ativa e sente que a venda
            nao acompanha o potencial da operacao, o proximo passo e aplicar
            para diagnostico.
          </p>
          <div className="mt-8 flex justify-center">
            <Cta href="/aplicar">Diagnosticar meu vazamento</Cta>
          </div>
          <p className="mt-4 text-xs text-[var(--faint)]">
            Para negocios com oferta validada, faturamento entre R$30k e
            R$200k/mes e orcamento para operar aquisicao com consistencia.
          </p>
        </div>
      </section>
    </>
  );
}
