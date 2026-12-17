import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { brandBeliefs } from "@/lib/public-content";
import { Card, Eyebrow, PageHeader, Table } from "@/components/ui";

const colors = [
  { name: "Black shell", value: "#000000", use: "Viewport e rodape", token: "--bg" },
  { name: "Obsidian", value: "#0A0A0A", use: "Base escura", token: "--obsidian" },
  { name: "Surface", value: "#0C0C0C", use: "Shell e secoes", token: "--surface" },
  { name: "Glass", value: "rgba(255,255,255,.03)", use: "Cards e overlays", token: "--glass" },
  { name: "Border", value: "rgba(255,255,255,.10)", use: "Contorno glass", token: "--border" },
  { name: "Luminus gold", value: "#C9A227", use: "CTA, foco e assinatura", token: "--gold" },
  { name: "Gold light", value: "#D4B040", use: "Hover e destaque", token: "--gold-light" },
  { name: "Primary text", value: "#EBEBEB", use: "Texto principal", token: "--text" },
];

const voiceRows = [
  ["Transformamos seu negocio com estrategias inovadoras.", "Autoridade pratica sem sistema vira conteudo."],
  ["Nossos especialistas vao te ajudar a crescer.", "A diferenca e sistema."],
  ["Resultados comprovados para o seu sucesso.", "Tem negocio real perdendo venda porque o caminho entre atencao e lead esta quebrado."],
  ["Entre em contato para saber mais.", "Aplique para diagnostico."],
  ["Somos uma agencia full service.", "Arquitetura de receita para negocios que ja tem demanda."],
];

const vocabularyRows = [
  ["Engenharia de Aquisição", "Metodologia operacional da casa", "método genérico, pacote"],
  ["Arquitetura de Receita", "Categoria da luminus", "agencia de trafego, consultoria generica"],
  ["Infraestrutura de Receita", "O que construimos e operamos", "estrategia solta de marketing"],
  ["Zonas de Conversao", "Pontos onde a decisao acontece", "etapas genericas do funil"],
  ["Projetos de Implementacao", "Escopos pontuais que destravam o recorrente", "servico avulso"],
  ["Aplicacao luminus", "Entrada seletiva", "formulario de contato"],
  ["Diagnostico", "Leitura da operacao pos-aplicacao", "call de vendas"],
];

const typography = [
  {
    label: "Display",
    font: "Space Grotesk",
    sample: "Arquitetura de receita.",
    note: "Headlines, secoes e frases de tese. Peso alto, linhas curtas, impacto.",
  },
  {
    label: "Sistema",
    font: "JetBrains Mono",
    sample: "STATUS / OPERACAO ATIVA",
    note: "Labels tecnicos, status, tabelas, metadados e leitura de produto.",
  },
];

export default function MarcaPage() {
  return (
    <div>
      <PageHeader
        label="Modulo / Marca"
        title="Brand guide vivo"
        description="Referencia de identidade da luminus dentro do sistema: tese, tokens visuais, voz, vocabulario e regras de consistencia."
      />

      <section className="mb-12 grid grid-cols-[1.2fr_.8fr] gap-6 max-lg:grid-cols-1">
        <Card>
          <Eyebrow>Tese central</Eyebrow>
          <p className="mt-5 max-w-3xl border-l-2 border-[var(--gold)] pl-5 font-display text-4xl font-semibold leading-[1.05] max-md:text-3xl">
            Negocio real com autoridade pratica nao precisa so aparecer mais. Precisa transformar atencao em caminho de venda.
          </p>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            A luminus nao se posiciona como agencia de trafego. A categoria e
            Arquitetura de Receita: infraestrutura operacional para transformar
            autoridade pratica existente em demanda, qualificacao, venda e
            previsibilidade.
          </p>
        </Card>
        <Card>
          <Eyebrow>Master</Eyebrow>
          <h2 className="mt-4 text-2xl">A fonte da marca fica em Markdown.</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Quando a copy, oferta ou UI parecerem desalinhadas, volte para o brand
            guide antes de decidir por gosto.
          </p>
          <Link
            href="/documentos/brand-guide"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-bold text-[var(--text)] transition hover:border-[var(--gold)]/40 hover:text-[var(--gold-light)]"
          >
            Abrir brand guide
            <ArrowUpRight size={16} />
          </Link>
        </Card>
      </section>

      <section className="mb-12">
        <Eyebrow>Cores</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Paleta luminus aplicada ao glassmorphism.</h2>
        <div className="grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
          {colors.map((color) => (
            <div key={color.token} className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.03]">
              <div className="h-24 border-b border-white/10" style={{ background: color.value }} />
              <div className="p-4">
                <div className="font-display text-base font-semibold">{color.name}</div>
                <div className="mt-2 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[var(--gold-light)]">
                  {color.value}
                </div>
                <div className="mt-2 text-xs text-[var(--muted)]">{color.use}</div>
                <div className="mt-3 font-mono text-[0.65rem] text-[var(--faint)]">{color.token}</div>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-[var(--faint)]">
          Regra: manter base obsidian, acento dourado e glass com blur minimo de 16px.
          O dourado e assinatura, nao preenchimento generico.
        </p>
      </section>

      <section className="mb-12">
        <Eyebrow>Tipografia</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Impacto comercial com leitura de sistema.</h2>
        <div className="grid grid-cols-2 gap-5 max-lg:grid-cols-1">
          {typography.map((item) => (
            <Card key={item.label}>
              <div className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-[var(--gold-light)]">
                {item.label} / {item.font}
              </div>
              <div className={item.label === "Display" ? "mt-5 font-display text-5xl font-bold leading-none" : "mt-5 font-mono text-2xl font-semibold uppercase tracking-[0.12em]"}>
                {item.sample}
              </div>
              <p className="mt-5 text-sm leading-relaxed text-[var(--muted)]">{item.note}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mb-12">
        <Eyebrow>Voz</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Diagnostico firme, sem promessa inflada.</h2>
        <Table head={["Evitar", "Usar luminus"]} rows={voiceRows} />
      </section>

      <section className="mb-12">
        <Eyebrow>Crencas</Eyebrow>
        <div className="mt-6 grid grid-cols-2 gap-x-10 gap-y-5 max-lg:grid-cols-1">
          {brandBeliefs.map((belief) => (
            <p
              key={belief}
              className="border-l-2 border-[var(--gold)] pl-4 font-display text-xl font-semibold leading-snug"
            >
              {belief}
            </p>
          ))}
        </div>
      </section>

      <section>
        <Eyebrow>Vocabulario proprietario</Eyebrow>
        <h2 className="mb-6 mt-4 text-2xl">Termo certo, termo proibido.</h2>
        <Table head={["Termo", "Uso correto", "Evitar"]} rows={vocabularyRows} />
        <p className="mt-4 text-xs leading-relaxed text-[var(--faint)]">
          Aposentados nesta fase: SCAN, BUILD, RUN, STACK, azul vibrante e qualquer
          linguagem de agencia generalista.
        </p>
      </section>
    </div>
  );
}
