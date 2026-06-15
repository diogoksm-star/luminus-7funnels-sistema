"use client";

import { useMemo, useState, useTransition } from "react";
import { Cta, Eyebrow } from "@/components/ui";
import { submitApplication } from "./actions";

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
    label: "Como voce chegou ate a luminus?",
    type: "radio",
    options: ["Instagram", "Indicacao", "YouTube", "Trafego pago", "Outro"],
  },
  {
    id: "negocio",
    label: "Qual e o seu negocio? Explique em uma linha o que voce vende e para quem.",
    type: "text",
    placeholder: "Ex: mentoria financeira para mulheres acima de 35 anos",
  },
  {
    id: "oferta",
    label: "Qual e a sua oferta principal hoje?",
    type: "text",
    placeholder: "Ex: mentoria em grupo de 3 meses, ticket R$3.500",
  },
  {
    id: "ticket",
    label: "Qual e o ticket medio da sua oferta principal?",
    type: "radio",
    options: [
      "Ate R$500",
      "R$500 a R$2.000",
      "R$2.000 a R$5.000",
      "R$5.000 a R$10.000",
      "Acima de R$10.000",
    ],
  },
  {
    id: "formato",
    label: "Qual e o formato de entrega do seu produto ou servico?",
    hint: "Pode marcar mais de um.",
    type: "checkbox",
    options: [
      "Servico premium",
      "Experiencia ou evento premium",
      "Mentoria individual",
      "Mentoria em grupo",
      "Curso ou produto educacional",
      "Comunidade ou assinatura",
      "Hibrido: servico + educacional",
      "Outro",
    ],
  },
  {
    id: "faturamento",
    label: "Qual e o faturamento mensal medio atual?",
    hint: "Considere um mes tipico, nao o melhor mes.",
    type: "radio",
    options: [
      "Ainda nao faturo de forma consistente",
      "Ate R$10.000",
      "R$10.000 a R$30.000",
      "R$30.000 a R$80.000",
      "R$80.000 a R$200.000",
      "Acima de R$200.000",
    ],
  },
  {
    id: "aquisicao",
    label: "Como voce adquire clientes hoje?",
    hint: "Pode marcar mais de um.",
    type: "checkbox",
    options: [
      "Conteudo organico",
      "Trafego pago",
      "Indicacao de clientes",
      "Base propria",
      "Lancamentos",
      "Prospeccao ativa",
      "Outro",
    ],
  },
  {
    id: "trafego",
    label: "Voce roda trafego pago atualmente?",
    type: "radio",
    options: [
      "Sim, de forma consistente",
      "Sim, mas de forma irregular",
      "Nao, nunca rodei",
      "Nao, ja rodei mas parei",
    ],
  },
  {
    id: "gargalo",
    label: "Onde voce sente que a venda mais vaza hoje?",
    type: "radio",
    options: [
      "Aquisicao: falta previsibilidade para trazer pessoas certas",
      "Pagina ou formulario: o interesse nao vira proximo passo",
      "WhatsApp ou atendimento: o lead esfria na conversa",
      "Follow-up: nao existe rotina depois do primeiro contato",
      "Dados: nao sei exatamente onde estou perdendo",
    ],
  },
  {
    id: "historico",
    label: "Voce ja contratou algum fornecedor de marketing ou crescimento antes?",
    type: "radio",
    options: [
      "Nao, nunca",
      "Sim, e funcionou bem",
      "Sim, mas nao sustentou resultado",
      "Sim, e gerou mais trabalho do que clareza",
    ],
  },
  {
    id: "objetivo",
    label: "Onde voce quer estar em 6 meses?",
    hint: "Seja especifico: faturamento, estrutura, previsibilidade ou tipo de operacao.",
    type: "textarea",
    placeholder:
      "Ex: faturar R$80k/mes de forma consistente, sem depender de lancamentos",
  },
  {
    id: "capacidade",
    label: "Voce tem capacidade de investir em fee + midia por pelo menos 90 dias?",
    type: "radio",
    options: [
      "Nao tenho capital disponivel agora",
      "Tenho ate R$5.000 disponivel",
      "Tenho entre R$5.000 e R$20.000 disponivel",
      "Tenho entre R$20.000 e R$50.000 disponivel",
      "Tenho acima de R$50.000 disponivel",
    ],
  },
  {
    id: "motivo",
    label: "Por que voce esta aplicando agora?",
    hint: "Essa e a pergunta mais importante. Responda com honestidade.",
    type: "textarea",
  },
  {
    id: "extra",
    label: "Tem algo relevante sobre a operacao que nao foi coberto?",
    type: "textarea",
    optional: true,
  },
];

type Answers = Record<string, string | string[]>;

function isAnswered(q: Question, value: string | string[] | undefined) {
  if (q.optional) return true;
  if (q.type === "checkbox") return Array.isArray(value) && value.length > 0;
  return typeof value === "string" && value.trim().length > 0;
}

export default function AplicarPage() {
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
        const result = await submitApplication(answers);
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
          <Eyebrow>Aplicacao luminus</Eyebrow>
          <h1 className="mt-6 text-balance">Aplicacao recebida.</h1>
          <div className="mt-6 space-y-4 text-left text-[var(--muted)] leading-relaxed">
            <p>Sua aplicacao entrou na fila de analise.</p>
            <p>
              A luminus avalia fit, oferta, demanda, gargalo e capacidade de
              execucao antes de liberar o Diagnostico.
            </p>
            <p className="font-semibold text-[var(--text)]">O que acontece agora:</p>
            <p>
              Operacoes aprovadas recebem contato via WhatsApp em ate{" "}
              <span className="text-[var(--gold-light)]">48 horas uteis</span>{" "}
              com as instrucoes para o proximo passo.
            </p>
            {submitResult && (
              <p className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-4 font-mono text-xs uppercase tracking-[0.12em] text-[var(--gold-light)]">
                Registrada no CRM / score {submitResult.score}/100 / produto indicado:{" "}
                {submitResult.recommendedProduct}
              </p>
            )}
          </div>
          <div className="mt-10 flex justify-center">
            <Cta href="/" variant="ghost">
              Voltar ao inicio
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
          <Eyebrow>Aplicacao luminus</Eyebrow>
          <h1 className="mt-6 text-balance">
            Vamos descobrir onde sua venda esta escapando.
          </h1>
          <div className="mt-6 space-y-4 text-[var(--muted)] leading-relaxed">
            <p>
              Esta aplicacao e para negocios com oferta validada, demanda ativa
              e uma dor clara: o lead chega, mas a venda nao acompanha como
              deveria.
            </p>
            <p>
              A luminus vai avaliar sua oferta, aquisicao, pagina, qualificacao,
              atendimento e capacidade de investimento antes de liberar o
              Diagnostico.
            </p>
            <p>
              Preencha com atencao. Quanto mais claro for o contexto, melhor a
              leitura do gargalo.
            </p>
          </div>
          <button
            onClick={() => setStarted(true)}
            className="mt-10 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--gold)] px-5 text-sm font-medium text-black transition duration-200 hover:bg-[var(--gold-light)] hover:shadow-[0_8px_32px_var(--gold-glow)]"
          >
            Comecar diagnostico
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 pb-20 pt-40 max-md:px-5 max-md:pt-32">
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-xs text-[var(--muted)]">
          <span className="eyebrow">Aplicacao luminus</span>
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
            onChange={(event) => setValue(event.target.value)}
            className="w-full rounded-lg border border-[var(--border-light)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--gold)]"
          />
        )}

        {q.type === "textarea" && (
          <textarea
            value={(current as string) ?? ""}
            placeholder={q.placeholder}
            rows={5}
            onChange={(event) => setValue(event.target.value)}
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
          {pending ? "Enviando..." : step === total - 1 ? "Enviar aplicacao" : "Continuar"}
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
