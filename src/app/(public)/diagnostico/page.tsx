"use client";

import { useMemo, useState, useTransition } from "react";
import { Cta, Eyebrow } from "@/components/ui";
import { submitDiagnostico } from "./actions";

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
  // ── Identificação ───────────────────────────────────────────────
  { id: "nome", label: "Qual é o seu nome?", type: "text" },
  { id: "email", label: "Qual é o seu email?", type: "email" },
  { id: "whatsapp", label: "WhatsApp com DDD?", type: "tel" },
  {
    id: "origem",
    label: "Como você chegou até aqui?",
    type: "radio",
    options: ["Instagram", "Indicação", "YouTube", "Tráfego pago", "Outro"],
  },

  // ── O Negócio ────────────────────────────────────────────────────
  {
    id: "segmento",
    label: "O que melhor descreve o seu negócio?",
    type: "radio",
    options: [
      "Negócio local (clínica, estúdio, loja, restaurante)",
      "Prestador de serviço ou consultoria",
      "Mentoria ou educação (individual ou em grupo)",
      "Infoproduto, curso ou escola online",
      "Agência ou operação de marketing",
      "E-commerce ou produto físico",
      "Outro",
    ],
  },
  {
    id: "ticket",
    label: "Qual é o ticket da sua oferta principal?",
    type: "radio",
    options: [
      "Até R$500",
      "R$500 a R$2.000",
      "R$2.000 a R$5.000",
      "R$5.000 a R$15.000",
      "Acima de R$15.000",
    ],
  },
  {
    id: "faturamento",
    label: "Qual é o faturamento mensal médio hoje?",
    hint: "Considere um mês típico — não o melhor mês.",
    type: "radio",
    options: [
      "Ainda não faturei de forma consistente",
      "Até R$10.000",
      "R$10.000 a R$30.000",
      "R$30.000 a R$80.000",
      "Acima de R$80.000",
    ],
  },

  // ── Estado Atual do Sistema ──────────────────────────────────────
  {
    id: "tem_pagina",
    label: "Você tem landing page ou página de vendas hoje?",
    type: "radio",
    options: [
      "Não — mando direto para o WhatsApp ou Instagram",
      "Tenho página no Instagram, Linktree ou bio link",
      "Tenho página em WordPress ou Elementor",
      "Tenho página em outra plataforma (Hotmart, Leadpages, etc.)",
      "Tenho página em código próprio",
    ],
  },
  {
    id: "lead_chega_como",
    label: "Como o lead chega até você depois de ver o anúncio ou o conteúdo?",
    type: "radio",
    options: [
      "Manda mensagem direto no Instagram DM",
      "Clica no link e vai direto para o WhatsApp",
      "Preenche um formulário antes do WhatsApp",
      "Agenda uma call diretamente",
    ],
  },
  {
    id: "tem_qualificacao",
    label: "Antes do WhatsApp, você qualifica o lead de alguma forma?",
    type: "radio",
    options: [
      "Não — ele chega sem nenhum contexto",
      "Tenho formulário simples (nome, email, WhatsApp)",
      "Tenho formulário com perguntas de qualificação",
      "Tenho funil com score automático por ICP",
    ],
  },
  {
    id: "tracking",
    label: "Você sabe de qual campanha ou criativo veio cada cliente que fechou?",
    type: "radio",
    options: [
      "Não — não sei de onde vêm",
      "Só pelo painel do Meta ou Google (estimativa)",
      "Sim, tenho UTM configurado",
      "Sim, tenho rastreamento próprio conectado ao CRM",
    ],
  },
  {
    id: "crm_atual",
    label: "Como você registra e acompanha os leads hoje?",
    type: "radio",
    options: [
      "Não registro — fica tudo no WhatsApp",
      "Planilha manual",
      "CRM (HubSpot, RD Station, Pipedrive ou similar)",
      "Sistema próprio",
    ],
  },
  {
    id: "wa_contexto",
    label: "Quando o lead entra no WhatsApp, você já sabe quem é e o que ele precisa?",
    type: "radio",
    options: [
      "Não — descubro tudo durante a conversa",
      "Às vezes, quando ele já disse algo antes",
      "Sim, ele preenche informações antes de chegar",
      "Sim, tenho score e dados do lead antes de responder",
    ],
  },

  // ── Gargalo e Capacidade ─────────────────────────────────────────
  {
    id: "gargalo",
    label: "Onde a venda mais vaza hoje?",
    type: "radio",
    options: [
      "Aquisição — não consigo trazer leads de forma previsível",
      "Página — o interesse não vira próximo passo",
      "Qualificação — atendo muito curioso sem fit real",
      "Atendimento — o lead esfria antes de fechar",
      "Dados — não sei onde exatamente estou perdendo",
    ],
  },
  {
    id: "capacidade",
    label: "Quanto você está disposto a investir por mês para resolver isso?",
    hint: "Considera só o custo do serviço — não a verba de tráfego.",
    type: "radio",
    options: [
      "Menos de R$500/mês",
      "Entre R$500 e R$1.500/mês",
      "Entre R$1.500 e R$3.000/mês",
      "Acima de R$3.000/mês",
      "Prefiro pagar um projeto pontual",
    ],
  },
  {
    id: "motivo",
    label: "O que te fez buscar uma solução agora?",
    hint: "Seja específico — o que aconteceu ou deixou de acontecer.",
    type: "textarea",
    placeholder: "Ex: faturei bem em março mas em abril os leads secaram e não sei por quê.",
  },
];

type Answers = Record<string, string | string[]>;

function isAnswered(q: Question, value: string | string[] | undefined) {
  if (q.optional) return true;
  if (q.type === "checkbox") return Array.isArray(value) && value.length > 0;
  return typeof value === "string" && value.trim().length > 0;
}

export default function DiagnosticoPage() {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    score: number;
    leaks: string[];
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
        const result = await submitDiagnostico(answers);
        if (!result.ok) {
          setSubmitError(result.error ?? "Não foi possível enviar o diagnóstico.");
          return;
        }
        setSubmitResult({
          score: result.score ?? 0,
          leaks: result.leaks ?? [],
          recommendedProduct: result.recommendedProduct ?? "FUNDAÇÃO",
        });
        setSubmitted(true);
      });
    }
  }

  const current = answers[q?.id];
  const canAdvance = q ? isAnswered(q, current) : false;

  if (submitted && submitResult) {
    const leakCount = submitResult.leaks.length;
    return (
      <div className="dot-grid min-h-[70vh]">
        <div className="mx-auto max-w-2xl px-6 pb-28 pt-40 max-md:px-5 max-md:pb-20 max-md:pt-32">
          <Eyebrow>Diagnóstico concluído</Eyebrow>
          <h1 className="mt-6 text-balance">
            {leakCount >= 4
              ? "A venda está vazando em vários pontos."
              : leakCount >= 2
                ? "Identificamos onde a venda está escapando."
                : "Sua operação já tem estrutura."}
          </h1>
          <div className="mt-6 space-y-4 text-[var(--muted)] leading-relaxed">
            {leakCount > 0 && (
              <div className="rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-5">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[var(--gold-light)]">
                  Pontos de vazamento identificados
                </p>
                <ul className="space-y-1.5">
                  {submitResult.leaks.map((leak) => (
                    <li key={leak} className="flex items-start gap-2 text-sm text-[var(--text)]">
                      <span className="mt-0.5 text-[var(--gold-light)]">→</span>
                      {leak}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p>
              Suas respostas foram registradas e entram em análise agora.
            </p>
            <p className="font-semibold text-[var(--text)]">O que acontece agora:</p>
            <p>
              Operações aprovadas recebem contato via WhatsApp em até{" "}
              <span className="text-[var(--gold-light)]">48 horas úteis</span>{" "}
              com um diagnóstico detalhado e a proposta de escopo.
            </p>
          </div>
          <div className="mt-10 flex justify-center">
            <Cta href="/" variant="ghost">
              Voltar ao início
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
          <Eyebrow>Kaleo · Funis e Aquisição</Eyebrow>
          <h1 className="mt-6 text-balance">
            Onde a venda está vazando na sua operação?
          </h1>
          <div className="mt-6 space-y-4 text-[var(--muted)] leading-relaxed">
            <p>
              15 perguntas — quase todas de múltipla escolha. Menos de 4 minutos.
            </p>
            <p>
              Com base nas respostas, identifico exatamente quais pontos do seu sistema
              estão com problema: página, qualificação, rastreamento, CRM ou WhatsApp.
            </p>
            <p>
              Se existir fit, você recebe um diagnóstico detalhado e a proposta
              do <span className="text-[var(--text)]">Sistema FUNDAÇÃO</span> montado para o seu negócio.
            </p>
          </div>
          <button
            onClick={() => setStarted(true)}
            className="mt-10 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--gold)] px-5 text-sm font-medium text-black transition duration-200 hover:bg-[var(--gold-light)] hover:shadow-[0_8px_32px_var(--gold-glow)]"
          >
            Iniciar diagnóstico
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 pb-20 pt-40 max-md:px-5 max-md:pt-32">
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-xs text-[var(--muted)]">
          <span className="eyebrow">Diagnóstico · Kaleo</span>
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
                    {active ? "✓" : ""}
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
          {pending ? "Enviando..." : step === total - 1 ? "Ver diagnóstico" : "Continuar"}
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
