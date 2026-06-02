import Link from "next/link";
import { Badge, Card, Checklist, Eyebrow, PageHeader, Table, Timeline } from "@/components/ui";
import { entrySteps, fluxoPlans, implementationProjects } from "@/lib/public-content";

const terms = [
  ["Midia", "Sempre por conta do cliente, fora do fee mensal."],
  ["Contrato inicial", "90 dias para todos os planos recorrentes."],
  ["Renovacao", "Mensal automatica apos o ciclo inicial."],
  ["Cancelamento", "Aviso com 15 dias de antecedencia."],
  ["Pagamento", "Mensal antecipado."],
  ["Setup fee", "Nao cobrado; absorvido pelo ciclo inicial de 90 dias."],
  ["Revenue share", "Nao praticado nesta linha de oferta."],
];

const projectDetails: Record<string, string[]> = {
  "Projeto de Oferta": [
    "Diagnostico de argumento, promessa, prova e posicionamento.",
    "Arquitetura da oferta: nome, mecanismo, resultado e criterio de fit.",
    "Copy completa para uma pagina de venda ou aplicacao.",
    "Documento de oferta para ads, scripts, paginas e follow-up.",
  ],
  "Projeto de Landing Page": [
    "Diagnostico do argumento atual e da hierarquia de conversao.",
    "Copy, design e publicacao da pagina.",
    "Provas, CTAs e filtros de intencao alinhados ao plano.",
    "Pixel e evento principal de conversao configurados.",
  ],
  "Projeto de Tracking": [
    "Auditoria de pixel, tag, GA4 e eventos existentes.",
    "Configuracao de eventos de lead, checkout ou purchase.",
    "GTM documentado com leitura basica do funil.",
    "Relatorio de validacao para tomada de decisao.",
  ],
  "Projeto de Automacao": [
    "Diagnostico do ponto onde o lead esfria.",
    "Copy e estrutura de uma sequencia completa.",
    "Setup na ferramenta do cliente.",
    "Teste de funcionamento e validacao do caminho.",
  ],
};

const recommendationRows = [
  ["Uma oferta, sem trafego estruturado", "FLUXO Essencial", "Landing Page se nao houver pagina."],
  ["Ads rodando sem consistencia", "FLUXO Core", "Tracking se os dados nao forem confiaveis."],
  ["Duas ofertas, dois canais ou time comercial", "FLUXO Scale", "Oferta se o argumento estiver fraco."],
  ["Lead chegando sem cadencia", "Servico + Automacao", "Projeto de Automacao antes ou durante o recorrente."],
];

export default function OfertasPage() {
  return (
    <div>
      <PageHeader
        label="Modulo / Ofertas"
        title="Catalogo comercial"
        description="Planos, projetos e regras comerciais da luminus. Esta tela e o mapa interno para diagnostico, proposta e onboarding."
      />

      <section className="mb-12 grid grid-cols-2 gap-5 max-lg:grid-cols-1">
        <Card>
          <div className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[var(--gold-light)]">
            Recorrente
          </div>
          <h2 className="mt-3 text-2xl">Sistema FLUXO</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Operacao mensal de aquisicao e conversao: canal, criativo, pagina,
            tracking, leitura de dados e proximo ciclo de teste.
          </p>
        </Card>
        <Card>
          <div className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[var(--gold-light)]">
            Pontual
          </div>
          <h2 className="mt-3 text-2xl">Projetos de Implementacao</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Quando a operacao precisa de um ativo antes de escalar: oferta,
            landing page, tracking ou automacao. Escopo fechado, prazo definido.
          </p>
        </Card>
      </section>

      <section className="mb-12">
        <Eyebrow>Planos FLUXO</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Tres configuracoes para operar receita.</h2>
        <div className="grid grid-cols-3 gap-5 max-xl:grid-cols-1">
          {fluxoPlans.map((plan) => (
            <Card
              key={plan.name}
              className={plan.highlight ? "border-[var(--gold)]/40 ring-1 ring-[var(--gold)]/20" : ""}
              interactive
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-display text-xl font-semibold">{plan.name}</div>
                  <div className="mt-1 text-xs text-[var(--muted)]">{plan.publicName}</div>
                </div>
                {plan.highlight && <Badge tone="gold">Default</Badge>}
              </div>
              <div className="mt-5">
                <span className="font-display text-4xl font-bold text-[var(--gold-light)]">
                  {plan.price}
                </span>
                <span className="ml-2 text-sm text-[var(--muted)]">/mes</span>
              </div>
              <div className="mt-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[var(--muted)]">
                ICP {plan.icp} / 90 dias
              </div>
              <p className="mt-5 text-sm leading-relaxed text-[var(--muted)]">{plan.summary}</p>
              <div className="mt-5 border-t border-white/10 pt-5">
                <Checklist items={plan.bestFor} />
              </div>
              <div className="mt-5">
                <Table head={["Area", "Entrega"]} rows={plan.deliverables} />
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="mb-12">
        <Eyebrow>Comparativo</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">O que muda de um plano para o outro.</h2>
        <Table
          head={["Item", "Essencial", "Core", "Scale"]}
          rows={[
            ["Investimento", "R$2.500/mes", "R$3.500/mes", "R$4.800/mes"],
            ["Canais", "1 canal dominante", "1 canal dominante", "2 canais ou 2 ofertas"],
            ["Criativos", "20/mes", "25/mes", "30/mes"],
            ["Conversao", "1 pagina, formulario ou fluxo", "Ate 2 paginas ou fluxos", "Ate 2 paginas ou fluxos"],
            ["Inteligencia", "Tracking basico", "Pixel, eventos e funil por etapa", "CAC, CPL e funil por oferta"],
            ["Ritmo", "1 call/mes", "2 calls/mes", "4 calls/mes"],
          ]}
        />
      </section>

      <section className="mb-12">
        <Eyebrow>Projetos</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Ativos que destravam o recorrente.</h2>
        <div className="grid grid-cols-2 gap-5 max-lg:grid-cols-1">
          {implementationProjects.map((project) => (
            <Card key={project.name} interactive>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-display text-lg font-semibold">{project.name}</div>
                  <p className="mt-2 text-sm text-[var(--muted)]">{project.trigger}</p>
                </div>
                <div className="text-right">
                  <div className="font-display text-xl font-bold text-[var(--gold-light)]">
                    {project.price}
                  </div>
                  <div className="mt-1 text-xs text-[var(--muted)]">{project.deadline}</div>
                </div>
              </div>
              <div className="mt-5 border-t border-white/10 pt-5">
                <Checklist items={projectDetails[project.name] ?? []} />
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="mb-12 grid grid-cols-2 gap-10 max-lg:grid-cols-1">
        <div>
          <Eyebrow>Entrada</Eyebrow>
          <h2 className="mt-4 text-2xl">Do fit ao escopo.</h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
            A call de diagnostico nao e uma reuniao de vendas generica. Ela serve para
            descobrir qual parte da maquina esta quebrando: canal, criativo, pagina,
            tracking, oferta ou handoff comercial.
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
          <h2 className="mb-6 mt-4 text-2xl">Plano por contexto.</h2>
          <Table head={["Cenario", "Indicar", "Projeto associado"]} rows={recommendationRows} />
        </div>
      </section>
    </div>
  );
}
