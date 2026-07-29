import type { Metadata } from "next";
import { Badge, Card, Checklist, Cta, Eyebrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "FUNDACAO - luminus",
  description:
    "O lead chega. A estrutura converte. A Luminus monta o sistema completo de aquisicao e conversao do seu negocio em 15 dias.",
};

const deliverables = [
  {
    label: "01 / Pagina de vendas nativa",
    title: "Sem WordPress. Sem Elementor.",
    body: "Codigo nosso, servidor nosso. A pagina continua a promessa do anuncio e prepara o lead antes do formulario.",
  },
  {
    label: "02 / Funil com score por ICP",
    title: "Cada lead entra classificado.",
    body: "Ticket, receita, canal, intencao — tudo pontuado. Voce abre o WhatsApp ja sabendo com quem esta falando.",
  },
  {
    label: "03 / Rastreamento de origem",
    title: "De onde veio cada lead.",
    body: "Qual campanha, qual criativo, quanto tempo ficou na pagina. Dados no nosso banco — nao no GA, nao no Pixel.",
  },
  {
    label: "04 / CRM conectado",
    title: "Pipeline populado sem trabalho manual.",
    body: "Lead entra com nome, contato, score e fonte preenchidos. Sem Excel. Sem lead sumindo na gaveta.",
  },
  {
    label: "05 / Sistema de conteudo",
    title: "9 roteiros prontos + estrategia 30 dias.",
    body: "O lead que chega no WhatsApp ja te conhece. A conversa comeca mais adiantada.",
  },
  {
    label: "06 / 10 criativos para campanha",
    title: "Identidade do negocio, copy do nicho.",
    body: "Prontos para subir no Meta ou Google quando voce quiser ligar o trafego.",
  },
  {
    label: "07 / Fluxo de WhatsApp — 5 etapas",
    title: "Do primeiro contato ao fechamento.",
    body: "Estruturado, nao improvisado. O lead qualificado encontra uma conversa que fecha.",
  },
];

const steps = [
  {
    label: "01 / Alinhamento",
    title: "Call de 30 min",
    body: "Voce conta o negocio, o ICP, a oferta. A gente configura o sistema para o seu contexto.",
  },
  {
    label: "02 / Entrega",
    title: "Dias 2–14",
    body: "A Luminus monta tudo: pagina, funil, rastreamento, CRM, conteudo, criativos, WhatsApp flow.",
  },
  {
    label: "03 / Aprovacao",
    title: "Call de 30 min",
    body: "Voce revisa, pede ajuste se necessario. O sistema vai para o ar.",
  },
];

const faqs: [string, string][] = [
  [
    "Preciso ter trafego pago ja rodando?",
    "Nao. O FUNDACAO monta a estrutura. O trafego voce liga quando quiser — ou a gente oferece gestao como proximo passo.",
  ],
  [
    "Funciona para qual tipo de negocio?",
    "Para negocios com oferta validada e alguma demanda ativa — academia, clinica, salao, corretor, consultor, servico premium. Nao faz sentido para quem ainda esta testando a oferta.",
  ],
  [
    "Posso usar minha propria identidade visual?",
    "Sim. A pagina e construida com a identidade do seu negocio.",
  ],
  [
    "Quanto tempo ate o sistema estar no ar?",
    "15 dias corridos a partir da call de alinhamento.",
  ],
  [
    "E se eu precisar mudar algo depois?",
    "A manutencao cobre ate 2 ajustes pequenos por mes. Mudancas maiores sao orcadas separado.",
  ],
];

export default function FundacaoPage() {
  return (
    <>
      {/* HERO */}
      <section className="dot-grid overflow-hidden border-b border-[var(--border)]">
        <div className="mx-auto grid min-h-[820px] max-w-6xl grid-cols-12 items-center gap-12 px-6 pb-24 pt-40 max-lg:min-h-0 max-lg:grid-cols-1 max-md:px-5 max-md:pt-32">
          <div className="col-span-7 max-lg:col-span-1">
            <Eyebrow>Para negocios que ja tem demanda</Eyebrow>
            <h1 className="mt-6 max-w-4xl text-balance">
              O lead chega. A estrutura converte.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
              A Luminus monta o sistema completo de aquisicao e conversao do seu
              negocio em 15 dias. Sem WordPress. Sem agencia cara. Sem voce
              virar gestor de plataforma.
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--muted)]">
              Pagina. Qualificacao. Rastreamento. CRM. Conteudo. Criativos.
              WhatsApp. Feito por nos. Entregue pronto.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Cta href="/fundacao/aplicar">Aplicar para FUNDACAO</Cta>
              <Cta href="#entregaveis" variant="ghost">
                Ver o que esta incluso
              </Cta>
            </div>
            <p className="mt-5 max-w-2xl text-xs leading-relaxed text-[var(--faint)]">
              Para negocios com oferta validada, demanda ativa e ticket acima de
              R$150 por cliente.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {[
                "Oferta validada",
                "Ticket acima de R$150",
                "Academia / Clinica / Salao",
                "Corretor / Consultor",
                "Entrega em 15 dias",
                "Stack Nativa — sem WordPress",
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
                FUNDACAO — Sistema ativo
              </span>
            </div>
            <div className="p-6">
              <div className="mb-6 flex items-center justify-between gap-3">
                <Badge tone="gold">Sistema de vendas</Badge>
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-[var(--muted)]">
                  Pagina - Funil - WA
                </span>
              </div>
              <div className="font-display text-4xl font-bold text-[var(--gold-light)]">
                15 dias
              </div>
              <div className="mt-2 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                Do contrato ao sistema no ar
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {[
                  ["7", "entregaveis"],
                  ["2", "calls de aprovacao"],
                  ["R$2k", "setup unico"],
                  ["R$300", "manutencao/mes"],
                ].map(([value, label]) => (
                  <div
                    key={label}
                    className="rounded-3xl border border-white/10 bg-black/40 p-4"
                  >
                    <div className="font-display text-2xl font-semibold">
                      {value}
                    </div>
                    <div className="mt-1 text-xs text-[var(--muted)]">
                      {label}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8 h-2 rounded-full bg-[var(--surface-2)]">
                <div className="h-2 w-[100%] rounded-full bg-[var(--gold)]" />
              </div>
              <div className="mt-2 flex justify-between font-mono text-[0.6rem] uppercase tracking-[0.14em] text-[var(--faint)]">
                <span>Estrutura montada</span>
                <span>Sistema no ar</span>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* PROBLEMA */}
      <section id="dor" className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
        <Eyebrow>O problema real</Eyebrow>
        <h2 className="mt-4 max-w-3xl">
          Voce ja tem oferta. Ja tem demanda. O problema e o que acontece depois
          do clique.
        </h2>
        <div className="mt-8 grid grid-cols-6 gap-3 text-sm text-[var(--muted)] max-lg:grid-cols-2 max-sm:grid-cols-1">
          {[
            "A pagina nao prepara o lead.",
            "O formulario nao filtra quem tem intencao.",
            "O WhatsApp comeca do zero toda conversa.",
            "O atendimento perde contexto no caminho.",
            "O relatorio mostra numero — mas nao mostra decisao.",
            "Mais verba entra antes da estrutura provar que converte.",
          ].map((step, index) => (
            <Card key={step} className="bg-[var(--surface)] p-4">
              <div className="font-mono text-[0.62rem] text-[var(--gold-light)]">
                0{index + 1}
              </div>
              <div className="mt-3 leading-relaxed">{step}</div>
            </Card>
          ))}
        </div>
        <div className="mt-10 grid grid-cols-[1.2fr_0.8fr] gap-10 max-lg:grid-cols-1">
          <div className="space-y-3">
            {[
              "O lead clica no anuncio. A pagina nao continua a promessa. Ele sai.",
              "O que fica preenche o formulario sem contexto. O WhatsApp recebe curioso.",
              "Voce ou seu time passa 20 min explicando o que o anuncio ja devia ter dito.",
              "Nao ha dado real sobre de onde vieram os leads que fecharam.",
              "Mais verba entra antes da estrutura estar pronta para converter.",
            ].map((pain, index) => (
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
              Nao e o algoritmo. E falta de estrutura.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
              Trafego sem estrutura acelera o vazamento. Cada real investido em
              midia vai para uma pagina que nao prepara, um formulario que nao
              filtra e um WhatsApp que comeca do zero.
            </p>
            <p className="mt-6 border-l-2 border-[var(--gold)] pl-4 font-display text-xl font-semibold leading-snug">
              O problema raramente e mais trafego. E o que acontece depois do
              clique.
            </p>
          </Card>
        </div>
      </section>

      {/* PARA QUEM */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-6xl grid-cols-[0.8fr_1.2fr] gap-12 px-6 py-20 max-lg:grid-cols-1 max-md:px-5">
          <div>
            <Eyebrow>Para quem e</Eyebrow>
            <h2 className="mt-4">
              Para quem ja tem oferta, tem demanda e sente que a venda nao
              acompanha.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[var(--muted)]">
              Se voce vende servico com ticket acima de R$150 e o lead chega mas
              nao fecha — e aqui que o FUNDACAO entra.
            </p>
          </div>
          <div>
            <div className="grid grid-cols-3 gap-3 max-md:grid-cols-2">
              {[
                "Academia ou box.",
                "Clinica medica ou estetica.",
                "Salao premium.",
                "Corretor de imoveis.",
                "Consultor ou especialista.",
                "Servico com recorrencia.",
              ].map((format) => (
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
                    "Posta, impulsiona, mas o WhatsApp nao reage.",
                    "O lead chega sem contexto — voce explica tudo de novo.",
                    "Nao sabe de onde vieram os leads que realmente fecharam.",
                    "Ja tentou agencia, freelancer ou WordPress e ficou dependente.",
                    "Quer estrutura propria, sem pagar mensalidade de plataforma.",
                  ]}
                />
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ENTREGÁVEIS */}
      <section id="entregaveis" className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
        <Eyebrow>O que esta incluso</Eyebrow>
        <h2 className="mt-4 max-w-3xl">
          Sete entregaveis. Um sistema. Tudo feito pela Luminus.
        </h2>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
          Nao e consultoria. Nao e modulo para assistir. Voce recebe estrutura
          pronta para rodar — nos 15 dias, com duas aprovacoes no meio.
        </p>
        <div className="mt-10 grid grid-cols-3 gap-5 max-lg:grid-cols-1">
          {deliverables.slice(0, 3).map((item) => (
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
        <div className="mt-5 grid grid-cols-4 gap-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {deliverables.slice(3).map((item) => (
            <Card key={item.label} interactive>
              <div className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--gold-light)]">
                {item.label}
              </div>
              <h3 className="mt-4 text-lg">{item.title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
                {item.body}
              </p>
            </Card>
          ))}
        </div>
        <Card className="mt-5 grid grid-cols-[1fr_auto] items-center gap-6 bg-[var(--gold)] text-black max-md:grid-cols-1">
          <div>
            <div className="font-display text-2xl font-bold">
              Stack Nativa Luminus — sem dependencia de plataforma.
            </div>
            <p className="mt-2 text-sm text-black/70">
              Codigo proprio, servidor proprio, dados seus no nosso banco. Voce
              nao fica refem de plugin, WordPress ou plataforma que cai.
            </p>
          </div>
          <Cta
            href="/fundacao/aplicar"
            variant="ghost"
            className="border-black/20 text-black hover:text-black"
          >
            Aplicar
          </Cta>
        </Card>
      </section>

      {/* COMO FUNCIONA */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
          <Eyebrow>Como funciona</Eyebrow>
          <h2 className="mt-4 max-w-2xl">Tres etapas. Quinze dias.</h2>
          <div className="mt-10 grid grid-cols-3 gap-5 max-lg:grid-cols-1">
            {steps.map((step) => (
              <Card key={step.label} className="bg-[var(--bg)]">
                <div className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--gold-light)]">
                  {step.label}
                </div>
                <h3 className="mt-4 text-xl">{step.title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
                  {step.body}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* INVESTIMENTO */}
      <section id="investimento" className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
        <Eyebrow>Investimento</Eyebrow>
        <h2 className="mt-4 max-w-2xl">
          Setup unico. Manutencao mensal. Sem surpresa.
        </h2>
        <div className="mt-10 grid grid-cols-2 gap-5 max-lg:grid-cols-1">
          <Card className="border-[var(--gold)]/40 ring-1 ring-[var(--gold)]/20">
            <Badge tone="gold">FUNDACAO</Badge>
            <div className="mt-6 border-y border-[var(--border)] py-5">
              <div className="font-display text-5xl font-bold">R$2.000</div>
              <div className="mt-1 text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                setup unico
              </div>
              <div className="mt-3 font-display text-2xl font-semibold text-[var(--gold-light)]">
                + R$300/mes
              </div>
              <div className="mt-1 text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                manutencao — hosting, dominio, suporte, 2 ajustes/mes
              </div>
            </div>
            <div className="mt-5">
              <Checklist
                items={[
                  "Pagina de vendas nativa",
                  "Funil com score por ICP",
                  "Rastreamento de origem",
                  "CRM conectado",
                  "9 roteiros + estrategia 30 dias",
                  "10 criativos para campanha",
                  "Fluxo de WhatsApp — 5 etapas",
                  "Entrega em 15 dias",
                  "2 calls de aprovacao",
                ]}
              />
            </div>
            <Cta href="/fundacao/aplicar" className="mt-8 w-full justify-center">
              Aplicar para FUNDACAO
            </Cta>
          </Card>
          <Card>
            <Badge>FUNDACAO ENTRADA</Badge>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
              Para quem quer comecar menor e completar o sistema depois.
            </p>
            <div className="mt-6 border-y border-[var(--border)] py-5">
              <div className="font-display text-4xl font-bold">R$900</div>
              <div className="mt-1 text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                setup unico
              </div>
              <div className="mt-3 font-display text-xl font-semibold text-[var(--muted)]">
                + R$200/mes
              </div>
              <div className="mt-1 text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                manutencao
              </div>
            </div>
            <div className="mt-5">
              <Checklist
                items={[
                  "Pagina de vendas nativa",
                  "Funil com score por ICP",
                  "5 criativos para campanha",
                  "Fluxo de WhatsApp — 3 etapas",
                  "Entrega em 10 dias",
                ]}
              />
            </div>
            <p className="mt-6 border-l-2 border-[var(--border)] pl-4 text-xs leading-relaxed text-[var(--faint)]">
              Sem rastreamento, CRM e sistema de conteudo. Quando escalar, a
              gente completa o sistema.
            </p>
            <Cta href="/fundacao/aplicar" variant="ghost" className="mt-8 w-full justify-center">
              Aplicar para Entrada
            </Cta>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-6xl px-6 py-20 max-md:px-5">
          <Eyebrow>Perguntas frequentes</Eyebrow>
          <h2 className="mt-4 max-w-2xl">Sem ambiguidade.</h2>
          <div className="mt-10 grid grid-cols-2 gap-5 max-lg:grid-cols-1">
            {faqs.map(([question, answer]) => (
              <Card key={question} className="bg-[var(--bg)]">
                <h3 className="text-base font-semibold">{question}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                  {answer}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="dot-grid">
        <div className="mx-auto max-w-6xl px-6 py-24 text-center max-md:px-5">
          <Eyebrow>Aplicacao FUNDACAO</Eyebrow>
          <h2 className="mx-auto mt-4 max-w-2xl text-balance">
            Se voce tem oferta, tem demanda e a venda esta vazando no caminho —
            faz sentido conversar.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Preencha a aplicacao. A Luminus avalia e entra em contato em ate 24h
            pelo WhatsApp — so se fizer sentido avancar.
          </p>
          <div className="mt-8 flex justify-center">
            <Cta href="/fundacao/aplicar">Aplicar para FUNDACAO</Cta>
          </div>
          <p className="mt-4 text-xs text-[var(--faint)]">
            Para negocios com oferta validada, ticket acima de R$150 e demanda
            ativa.
          </p>
        </div>
      </section>
    </>
  );
}
