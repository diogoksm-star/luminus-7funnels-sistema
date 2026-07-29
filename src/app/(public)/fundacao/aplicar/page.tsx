"use client";

import { useMemo, useState, useTransition } from "react";
import { Cta, Eyebrow } from "@/components/ui";
import { submitFundacaoApplication } from "./actions";

type Question = {
  id: string;
  label: string;
  hint?: string;
  type: "text" | "email" | "tel" | "textarea" | "radio" | "checkbox";
  placeholder?: string;
  options?: string[];
  optional?: boolean;
};

const questions: Question[] = [
  { id: "nome", label: "Qual e o seu nome completo?", type: "text" },
  { id: "email", label: "Qual e o seu email?", type: "email" },
  { id: "whatsapp", label: "Qual e o seu WhatsApp com DDD?", type: "tel" },
  {
    id: "origem",
    label: "Como voce chegou ate a Luminus?",
    type: "radio",
    options: ["Instagram", "Indicacao", "Trafego pago", "YouTube", "Outro"],
  },
  {
    id: "negocio",
    label: "Qual e o seu negocio? Explique em uma linha o que voce vende e para quem.",
    type: "text",
    placeholder: "Ex: academia de musculacao para adultos acima de 30 anos em SP",
  },
  {
    id: "ticket",
    label: "Qual e o ticket medio por cliente ou venda?",
    type: "radio",
    options: [
      "Ate R$150",
      "R$150 a R$500",
      "R$500 a R$2k",
      "acima de R$2k",
    ],
  },
  {
    id: "faturamento",
    label: "Qual e o faturamento mensal medio atual?",
    hint: "Considere um mes tipico, nao o melhor mes.",
    type: "radio",
    options: [
      "Ainda nao faturo de forma consistente",
      "Ate R$10k",
      "R$10k a R$30k",
      "R$30k a R$80k",
      "acima de R$80k",
    ],
  },
  {
    id: "estrutura",
    label: "Voce ja tem alguma estrutura digital rodando?",
    hint: "Site, pagina de vendas, campanha ativa — qualquer coisa.",
    type: "radio",
    options: [
      "Sim, tenho e funciona bem",
      "Tenho algo mas nao funciona bem",
      "Nao tenho nada",
    ],
  },
  {
    id: "vazamento",
    label: "Onde voce sente que a venda esta vazando?",
    hint: "Pode marcar mais de um.",
    type: "checkbox",
    options: [
      "A pagina nao converte visita em lead",
      "O lead chega no WhatsApp sem contexto",
      "Nao sei de onde vem os leads que fecham",
      "O formulario atrai quem nao tem perfil",
      "O lead some antes de fechar",
      "Nao consigo acompanhar o pipeline",
    ],
  },
  {
    id: "trafego",
    label: "Quanto voce investe ou esta disposto a investir em trafego por mes?",
    type: "radio",
    options: [
      "Ainda nao invisto",
      "ate R$1k",
      "R$1k a R$3k",
      "acima de R$3k",
    ],
  },
  {
    id: "motivo",
    label: "O que voce mais quer resolver com o FUNDACAO?",
    hint: "Seja especifico. Quanto mais claro, melhor a nossa leitura.",
    type: "textarea",
    placeholder:
      "Ex: quero que o lead chegue no WhatsApp ja sabendo o preco e querendo marcar horario",
  },
];

type Answers = Record<string, string | string[]>;

function isAnswered(q: Question, value: string | string[] | undefined) {
  if (q.optional) return true;
  if (q.type === "checkbox") return Array.isArray(value) && value.length > 0;
  return typeof value === "string" && value.trim().length > 0;
}

export default function FundacaoAplicarPage() {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    score: number;
    recommendedProduct: string;
  } | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [pending, startTransition] = useTransition();

  const total = questions.length;
  const q = questions[step];
  const progress = useMemo(
    () => Math.round(((step + (submitted ? 1 : 0)) / total) * 100),
    [step, submitted, total],
  );

  function setValue(value: string | string[]) {
    setAnswers((prev) => ({ ...prev, [q.id]: value }));
  }

  function toggleCheckbox(option: string) {
    const current = (answers[q.id] as string[]) ?? [];
    setValue(
      current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option],
    );
  }

  function next() {
    if (step < total - 1) setStep(step + 1);
    else {
      setSubmitError("");
      startTransition(async () => {
        const result = await submitFundacaoApplication(answers);
        if (!result.ok) {
          setSubmitError(result.error ?? "Nao foi possivel enviar a aplicacao.");
          return;
        }
        setSubmitResult({
          score: result.score ?? 0,
          recommendedProduct: result.recommendedProduct ?? "A definir",
        });
        setSubmitted(true);
      });
    }
  }

  const current = answers[q?.id];
  const canAdvance = q ? isAnswered(q, current) : false;

  if (submitted) {
    return (
      <div className="dot-grid min-h-[70vh]">
        <div className="mx-auto max-w-2xl px-6 pb-28 pt-40 text-center max-md:px-5 max-md:pb-20 max-md:pt-32">
          <Eyebrow>Aplicacao FUNDACAO</Eyebrow>
          <h1 className="mt-6 text-balance">Aplicacao recebida.</h1>
          <div className="mt-6 space-y-4 text-left leading-relaxed text-[var(--muted)]">
            <p>Sua aplicacao entrou na fila de analise.</p>
            <p>
              A Luminus avalia negocio, ticket, gargalo e estagio antes de
              entrar em contato.
            </p>
            <p className="font-semibold text-[var(--text)]">
              O que acontece agora:
            </p>
            <p>
              Aplicacoes aprovadas recebem contato via WhatsApp em ate{" "}
              <span className="text-[var(--gold-light)]">24 horas</span> com o
              proximo passo.
            </p>
            {submitResult && (
              <p className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-4 font-mono text-xs uppercase tracking-[0.12em] text-[var(--gold-light)]">
                Registrada no CRM / score {submitResult.score}/100 / produto
                indicado: {submitResult.recommendedProduct}
              </p>
            )}
          </div>
          <div className="mt-10 flex justify-center">
            <Cta href="/fundacao" variant="ghost">
              Voltar ao FUNDACAO
            </Cta>
          </div>
        </div>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="dot-grid min-h-[70vh]">
        <div className="mx-auto max-w-2xl px-6 pb-24 pt-40 max-md:px-5 max-md:pb-16 max-md:pt-32">
          <Eyebrow>Aplicacao FUNDACAO</Eyebrow>
          <h1 className="mt-6 text-balance">
            Vamos entender onde a venda esta escapando.
          </h1>
          <div className="mt-6 space-y-4 leading-relaxed text-[var(--muted)]">
            <p>
              Esta aplicacao e para negocios com oferta validada, ticket acima
              de R$150 e uma dor clara: o lead chega, mas a estrutura nao
              converte.
            </p>
            <p>
              A Luminus vai avaliar seu negocio, ticket, gargalo e estagio antes
              de liberar o contato.
            </p>
            <p>
              Preencha com atencao. Quanto mais claro o contexto, mais direta a
              conversa depois.
            </p>
          </div>
          <button
            onClick={() => setStarted(true)}
            className="mt-10 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--gold)] px-5 text-sm font-medium text-black transition duration-200 hover:bg-[var(--gold-light)] hover:shadow-[0_8px_32px_var(--gold-glow)]"
          >
            Comecar aplicacao
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 pb-20 pt-40 max-md:px-5 max-md:pt-32">
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-xs text-[var(--muted)]">
          <span className="eyebrow">Aplicacao FUNDACAO</span>
          <span>
            {step + 1} / {total}
          </span>
        </div>
        <div className="h-1 rounded-full bg-[var(--surface-2)]">
          <div
            className="h-1 rounded-full bg-[var(--gold)] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <h2 className="text-2xl leading-snug max-md:text-xl">{q.label}</h2>
      {q.hint && <p className="mt-2 text-sm text-[var(--muted)]">{q.hint}</p>}
      {q.optional && (
        <p className="mt-2 text-xs text-[var(--faint)]">Opcional.</p>
      )}

      <div className="mt-6">
        {(q.type === "text" || q.type === "email" || q.type === "tel") && (
          <input
            type={q.type}
            value={(current as string) ?? ""}
            placeholder={q.placeholder}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-light)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--gold)]"
          />
        )}

        {q.type === "textarea" && (
          <textarea
            value={(current as string) ?? ""}
            placeholder={q.placeholder}
            rows={5}
            onChange={(e) => setValue(e.target.value)}
            className="w-full resize-none rounded-lg border border-[var(--border-light)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--gold)]"
          />
        )}

        {q.type === "radio" && (
          <div className="space-y-2.5">
            {q.options!.map((option) => {
              const active = current === option;
              return (
                <button
                  key={option}
                  onClick={() => setValue(option)}
                  className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition ${
                    active
                      ? "border-[var(--gold)] bg-[var(--gold-dim)] text-[var(--text)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-light)]"
                  }`}
                >
                  <span
                    className={`size-3 shrink-0 rounded-full border ${
                      active
                        ? "border-[var(--gold)] bg-[var(--gold)]"
                        : "border-[var(--border-light)]"
                    }`}
                  />
                  {option}
                </button>
              );
            })}
          </div>
        )}

        {q.type === "checkbox" && (
          <div className="space-y-2.5">
            {q.options!.map((option) => {
              const active = ((current as string[]) ?? []).includes(option);
              return (
                <button
                  key={option}
                  onClick={() => toggleCheckbox(option)}
                  className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition ${
                    active
                      ? "border-[var(--gold)] bg-[var(--gold-dim)] text-[var(--text)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-light)]"
                  }`}
                >
                  <span
                    className={`flex size-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                      active
                        ? "border-[var(--gold)] bg-[var(--gold)] text-black"
                        : "border-[var(--border-light)]"
                    }`}
                  >
                    {active ? "x" : ""}
                  </span>
                  {option}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <button
          onClick={() => setStep(Math.max(0, step - 1))}
          disabled={step === 0}
          className="text-sm text-[var(--muted)] transition hover:text-[var(--text)] disabled:opacity-30"
        >
          Voltar
        </button>
        <button
          onClick={next}
          disabled={!canAdvance || pending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--gold)] px-6 text-sm font-medium text-black transition duration-200 hover:bg-[var(--gold-light)] disabled:cursor-not-allowed disabled:opacity-30"
        >
          {pending
            ? "Enviando..."
            : step === total - 1
              ? "Enviar aplicacao"
              : "Continuar"}
        </button>
      </div>
      {submitError && (
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          {submitError}
        </p>
      )}
    </div>
  );
}
