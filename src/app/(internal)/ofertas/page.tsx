import Link from "next/link";
import { Badge, Card, Checklist, Eyebrow, PageHeader, Table, Timeline } from "@/components/ui";
import { entrySteps, fluxoScope, implementationNote, luminusScale } from "@/lib/public-content";

const terms = [
  ["Investimento mínimo", "R$4.000/mês — piso do retainer de operação contínua."],
  ["Mídia", "Sempre por conta do cliente, fora do fee mensal."],
  ["Contrato inicial", "90 dias para todos os planos recorrentes."],
  ["Renovação", "Mensal automática após o ciclo inicial."],
  ["Cancelamento", "Aviso com 15 dias de antecedência."],
  ["Pagamento", "Mensal antecipado."],
  ["Setup fee", "Não cobrado; absorvido pelo ciclo inicial de 90 dias."],
  ["Revenue share", "Praticado via Coprodução (Luminus Scale) — % sobre receita bruta gerada."],
];

const recommendationRows = [
  ["1 oferta, 1-2 canais, operação de aquisição base", "Retainer a partir de R$4.000/mês", "—"],
  ["Múltiplos canais e implementação avançada (oferta/tracking/automação)", "Retainer R$6.000/mês+", "—"],
  ["Quer esteira de IA combinada com tráfego", "Retainer R$6.000/mês+ com componente de IA", "—"],
  ["Expert com audiência/base própria e confiança estabelecida", "Luminus Scale (coprodução % sobre receita)", "—"],
  ["Empresa quer sistema de gestão com agentes de IA internamente", "RWG (negócio separado, ticket mínimo R$15.000)", "—"],
];

export default function OfertasPage() {
  return (
    <div>
      <PageHeader
        label="Módulo / Ofertas"
        title="Catálogo Comercial"
        description="Escopo, modelos contratuais e esteira de entregas. O mapa de operação para diagnóstico, proposta e onboarding."
      />

      <section className="mb-12 grid grid-cols-2 gap-5 max-lg:grid-cols-1">
        <Card>
          <div className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[var(--gold-light)]">
            Agência / Retainer
          </div>
          <h2 className="mt-3 text-2xl">Engenharia de Aquisição</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Operação mensal contínua: tráfego multicanal, criativos em lote,
            páginas de alta conversão, tracking CAPI server-side e relatórios executivos.
            Piso de R$4.000/mês.
          </p>
        </Card>
        <Card>
          <div className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[var(--gold-light)]">
            Coprodução
          </div>
          <h2 className="mt-3 text-2xl">Luminus Scale</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Sociedade de crescimento para quem já tem audiência ou autoridade validada —
            remuneração percentual sobre a receita bruta gerada.
          </p>
        </Card>
      </section>

      <section className="mb-12">
        <Eyebrow>Escopo de Operação</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Piso de R$4.000/mês. Calibrado por diagnóstico.</h2>
        <div className="grid grid-cols-3 gap-5 max-xl:grid-cols-1">
          {fluxoScope.map((tier) => (
            <Card
              key={tier.tier}
              className={tier.highlight ? "border-[var(--gold)]/40 ring-1 ring-[var(--gold)]/20" : ""}
              interactive
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="font-display text-xl font-semibold">{tier.tier}</div>
                {tier.highlight && <Badge tone="gold">Referencia</Badge>}
              </div>
              <div className="mt-5">
                <span className="font-display text-4xl font-bold text-[var(--gold-light)]">
                  {tier.price}
                </span>
                <span className="ml-2 text-sm text-[var(--muted)]">/mes</span>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-[var(--muted)]">{tier.summary}</p>
              <div className="mt-5">
                <Table head={["Area", "Escopo"]} rows={tier.deliverables} />
              </div>
            </Card>
          ))}
        </div>
        <p className="mt-3 text-xs text-[var(--muted)]">{implementationNote}</p>
      </section>

      <section className="mb-12">
        <Eyebrow>Coproducao</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">{luminusScale.name} — sem fee fixo.</h2>
        <Card className="border-[var(--gold)]/30">
          <p className="text-sm font-semibold text-[var(--gold-light)]">{luminusScale.tagline}</p>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[var(--muted)]">
            {luminusScale.summary}
          </p>
          <div className="mt-5">
            <Checklist items={luminusScale.bestFor} />
          </div>
          <p className="mt-4 text-xs text-[var(--faint)]">{luminusScale.caseReference}</p>
          <Link
            href="/documentos/luminus-scale-oferta"
            className="mt-5 inline-flex rounded-full border border-[var(--gold)]/40 px-5 py-2.5 text-sm font-semibold text-[var(--gold-light)] transition hover:bg-[var(--gold)]/10"
          >
            Abrir oferta completa
          </Link>
        </Card>
      </section>

      <section className="mb-12 grid grid-cols-2 gap-10 max-lg:grid-cols-1">
        <div>
          <Eyebrow>Entrada</Eyebrow>
          <h2 className="mt-4 text-2xl">Do fit ao escopo.</h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
            A call de diagnostico nao e uma reuniao de vendas generica. Ela serve para
            descobrir qual parte da maquina esta quebrando: canal, criativo, pagina,
            tracking, oferta ou automacao — e calibrar o escopo (e o preco) a partir disso.
          </p>
          <Link
            href="/documentos/produtos-entregaveis"
            className="mt-6 inline-flex rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-bold text-black shadow-[0_0_30px_var(--gold-glow)] transition hover:scale-105 hover:bg-[var(--gold-light)]"
          >
            Abrir master de produtos
          </Link>
        </div>
        <Timeline steps={entrySteps} />
      </section>

      <section className="grid grid-cols-2 gap-10 max-lg:grid-cols-1">
        <div>
          <Eyebrow>Termos</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Regras comerciais.</h2>
          <Table head={["Item", "Regra"]} rows={terms} />
        </div>
        <div>
          <Eyebrow>Recomendacao</Eyebrow>
          <h2 className="mb-6 mt-4 text-2xl">Escopo por contexto.</h2>
          <Table head={["Cenario", "Indicar", "Nota"]} rows={recommendationRows} />
        </div>
      </section>
    </div>
  );
}
