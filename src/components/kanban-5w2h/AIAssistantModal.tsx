"use client";

import { useState } from "react";
import {
  Sparkles,
  X,
  Copy,
  Check,
  Wand2,
  Layers,
  ArrowRight,
  Lightbulb,
} from "lucide-react";
import type { DeliveryItem, FiveWTwoH, ServiceModule } from "./types";
import { serializeNote5W2H } from "./types";

export function AIAssistantModal({
  isOpen,
  onClose,
  onDeliveryCreated,
  clients,
}: {
  isOpen: boolean;
  onClose: () => void;
  onDeliveryCreated: (delivery: Partial<DeliveryItem>) => Promise<void>;
  clients: { id: string; name: string }[];
}) {
  const [rawText, setRawText] = useState("");
  const [selectedClient, setSelectedClient] = useState(clients[0]?.name || "Operação Interna");
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Resultado Estruturado Pré-visualização
  const [extracted, setExtracted] = useState<{
    title: string;
    module: ServiceModule;
    owner: string;
    priority: "Alta" | "Média" | "Baixa";
    dueDate: string;
    why: string;
    what: string;
    where: string;
    how: string;
    howMuch: string;
    hypothesisProblem: string;
    hypothesisSolution: string;
    hypothesisMetric: string;
  } | null>(null);

  if (!isOpen) return null;

  // Heurística de IA Local para transformar texto bruto em 5W2H
  const handleExtract5W2H = () => {
    if (!rawText.trim()) return;
    setIsProcessing(true);

    const lower = rawText.toLowerCase();

    // Determina Módulo
    let detectedModule: ServiceModule = "Criativos & Copy";
    if (lower.includes("tráfego") || lower.includes("campanha") || lower.includes("google ads") || lower.includes("meta ads") || lower.includes("cpa") || lower.includes("roas")) {
      detectedModule = "Mídia & Tráfego";
    } else if (lower.includes("landing") || lower.includes("página") || lower.includes("next") || lower.includes("código") || lower.includes("deploy") || lower.includes("site") || lower.includes("bug")) {
      detectedModule = "Landing Pages & Dev";
    } else if (lower.includes("pixel") || lower.includes("tracking") || lower.includes("capi") || lower.includes("utms") || lower.includes("ga4") || lower.includes("atribuição")) {
      detectedModule = "Tracking & Atribuição";
    } else if (lower.includes("crm") || lower.includes("automação") || lower.includes("webhook") || lower.includes("activecampaign") || lower.includes("whatsapp")) {
      detectedModule = "Automação & CRM";
    } else if (lower.includes("lume") || lower.includes("l.u.m.e") || lower.includes("quiz") || lower.includes("método") || lower.includes("infoproduto")) {
      detectedModule = "Infoproduto & L.U.M.E.";
    } else if (lower.includes("relatório") || lower.includes("dashboard") || lower.includes("dados") || lower.includes("métrica")) {
      detectedModule = "BI & Relatórios";
    }

    // Determina Responsável
    let detectedOwner = "Diogo";
    if (lower.includes("rafa") || lower.includes("desenvolvimento") || lower.includes("engenharia") || lower.includes("código") || lower.includes("backend")) {
      detectedOwner = "Rafa";
    } else if (lower.includes("copy") || lower.includes("criativo") || lower.includes("design") || lower.includes("vídeo") || lower.includes("estratégia")) {
      detectedOwner = "Diogo";
    }

    // Título derivado da 1ª linha ou resumo
    const lines = rawText.split("\n").map((l) => l.trim()).filter(Boolean);
    const firstLine = lines[0] || "Nova Demanda Operacional";
    const titleCandidate = firstLine.length > 60 ? firstLine.slice(0, 57) + "..." : firstLine;

    // Critérios de Aceite (DoD - How)
    const dodChecklist = [
      "- [ ] Alinhar requisitos e escopo de entrega",
      "- [ ] Executar implementação no ambiente de staging",
      "- [ ] Validação de QA técnico e testes de ponta a ponta",
      "- [ ] Validação pelo responsável e publicação em produção",
    ].join("\n");

    setTimeout(() => {
      setExtracted({
        title: titleCandidate,
        module: detectedModule,
        owner: detectedOwner,
        priority: lower.includes("urgente") || lower.includes("hoje") || lower.includes("asap") ? "Alta" : "Média",
        dueDate: new Date().toISOString().slice(0, 10),
        why: `Resolver gargalo operacional identificado na demanda: ${rawText.slice(0, 120)}...`,
        what: `Executar: ${rawText.slice(0, 140)}`,
        where: detectedModule === "Mídia & Tráfego" ? "Meta Ads Manager / Google Ads" : "Repositório & Hub Operacional",
        how: dodChecklist,
        howMuch: "4 horas estimadas",
        hypothesisProblem: `Falta de eficiência ou inconsistência relatada na operação.`,
        hypothesisSolution: `Implementar a entrega padronizada no módulo ${detectedModule}.`,
        hypothesisMetric: `Redução de tempo de ciclo e aprovação em QA sem retrabalho.`,
      });
      setIsProcessing(false);
    }, 250);
  };

  const handleCopyAIPrompt = () => {
    const promptText = `Você é um Engenheiro de Operações e Aquisição de Alta Performance da equipe luminus (Diogo & Rafa).
Analise o texto bruto abaixo e estruture-o estritamente no padrão 5W2H + Hipótese Leantime para o nosso Kanban de Operações.

TEXTO BRUTO:
"""
${rawText || "Insira aqui o briefing bruto"}
"""

RETORNE NESTE FORMATO JSON:
{
  "title": "Título conciso e direto da tarefa (máximo 60 caracteres)",
  "client": "${selectedClient}",
  "module": "Mídia & Tráfego | Criativos & Copy | Landing Pages & Dev | Tracking & Atribuição | Automação & CRM | Infoproduto & L.U.M.E. | BI & Relatórios",
  "owner": "Diogo | Rafa | IA",
  "priority": "Alta | Média | Baixa",
  "dueDate": "Hoje | Amanhã | Sexta-feira",
  "fiveWTwoH": {
    "what": "O que exatamente será entregue",
    "why": "Por que estamos fazendo (justificativa comercial / tese)",
    "where": "Canal ou local de execução",
    "when": "Sprint / Ciclo",
    "who": "Responsável",
    "how": "Checklist de DoD (Critérios de Aceite - - [ ] item 1, - [ ] item 2)",
    "howMuch": "Tempo ou horas estimadas"
  },
  "hypothesis": {
    "problem": "Problema específico que estamos atacando",
    "solution": "Solução proposta",
    "testMetric": "Métrica de validação (ex: CTR > 2.5%, CPA < R$ 40)"
  }
}`;

    navigator.clipboard.writeText(promptText);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleConfirmCreation = async () => {
    if (!extracted) return;

    const fiveWTwoH: FiveWTwoH = {
      what: extracted.what,
      why: extracted.why,
      where: extracted.where,
      when: extracted.dueDate,
      who: extracted.owner,
      how: extracted.how,
      howMuch: extracted.howMuch,
    };

    const serialized = serializeNote5W2H(rawText, fiveWTwoH, {
      module: extracted.module,
      cycle: "Semana 44",
      priority: extracted.priority,
      hypothesis: {
        problem: extracted.hypothesisProblem,
        solution: extracted.hypothesisSolution,
        testMetric: extracted.hypothesisMetric,
        status: "Em Validação",
      },
      docs: `### Briefing Original Importado\n> ${rawText}\n\n### Critérios de Aceite (DoD)\n${extracted.how}`,
    });

    await onDeliveryCreated({
      title: extracted.title,
      client: selectedClient,
      clientId: clients.find((c) => c.name === selectedClient)?.id || null,
      project: "Engenharia de Aquisição",
      type: "Implementação",
      owner: extracted.owner,
      status: "A fazer",
      risk: "No prazo",
      dueDate: extracted.dueDate,
      module: extracted.module,
      cycle: "Semana 44",
      priority: extracted.priority,
      hypothesis: {
        problem: extracted.hypothesisProblem,
        solution: extracted.hypothesisSolution,
        testMetric: extracted.hypothesisMetric,
        status: "Em Validação",
      },
      docs: `### Briefing Original Importado\n> ${rawText}\n\n### Critérios de Aceite (DoD)\n${extracted.how}`,
      note: serialized,
      fiveWTwoH,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col rounded-3xl border border-white/10 bg-[#0e131d] shadow-2xl">
        {/* Topo do Modal */}
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-2xl border border-[var(--gold)]/30 bg-[var(--gold)]/15 text-[var(--gold)]">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Assistente de IA & Estruturação 5W2H</h2>
              <p className="text-xs text-[var(--muted)]">
                Cole áudios transcritos, mensagens de WhatsApp ou briefings brutos para converter em cartões de engenharia.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-white/50 hover:bg-white/5 hover:text-white transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Corpo */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
          {/* Seletor de Cliente */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1 block">
                Cliente / Operação
              </label>
              <select
                value={selectedClient}
                onChange={(e) => setSelectedClient(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[var(--gold)]"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.name} className="bg-[#121824]">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1 block">
                Atalho de Engenharia
              </label>
              <div className="flex items-center gap-2 pt-1 text-[11px] text-[var(--faint)]">
                <span>Garante DoD (Critérios de Aceite) e Hipótese de Aquisição</span>
              </div>
            </div>
          </div>

          {/* Área de Texto Bruto */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1 block">
              Texto Bruto / Mensagem / Transcrição
            </label>
            <textarea
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Exemplo: Fala Diogo, preciso que suba 3 novos criativos de carrossel no Meta Ads pro Dr. Guilherme Braga até amanhã, validando a nova tese de dor do procedimento..."
              className="w-full rounded-2xl border border-white/10 bg-black/40 p-3.5 text-xs text-white placeholder:text-white/20 outline-none focus:border-[var(--gold)] leading-relaxed"
            />
          </div>

          {/* Botões de Ação de IA */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={!rawText.trim() || isProcessing}
              onClick={handleExtract5W2H}
              className="flex items-center gap-2 rounded-xl bg-[var(--gold)] px-4 py-2 text-xs font-bold text-black shadow-lg hover:brightness-110 active:scale-95 transition disabled:opacity-40"
            >
              <Wand2 size={14} />
              {isProcessing ? "Estruturando..." : "⚡ Estruturar em 5W2H Automaticamente"}
            </button>

            <button
              type="button"
              onClick={handleCopyAIPrompt}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition"
            >
              {copiedPrompt ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              {copiedPrompt ? "Prompt Copiado!" : "Copiar Prompt para Claude / Gemini"}
            </button>
          </div>

          {/* Pré-visualização Estruturada */}
          {extracted && (
            <div className="mt-4 rounded-2xl border border-[var(--gold)]/30 bg-[var(--gold)]/[0.03] p-4 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="font-bold text-[var(--gold-light)] flex items-center gap-1.5">
                  <Layers size={13} /> Entrega 5W2H Pronta para Inserção
                </span>
                <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-mono">
                  {extracted.module} • {extracted.owner}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <strong className="text-[10px] uppercase text-white/50 block">Título:</strong>
                  <span className="font-semibold text-white">{extracted.title}</span>
                </div>
                <div>
                  <strong className="text-[10px] uppercase text-white/50 block">Prioridade & Prazo:</strong>
                  <span className="text-white">{extracted.priority} • {extracted.dueDate}</span>
                </div>
              </div>

              <div className="rounded-xl border border-white/5 bg-black/40 p-2.5 text-[11px] space-y-1">
                <p><strong className="text-amber-400 uppercase text-[10px]">Why (Por que):</strong> {extracted.why}</p>
                <p><strong className="text-cyan-400 uppercase text-[10px]">What (O que):</strong> {extracted.what}</p>
                <p><strong className="text-emerald-400 uppercase text-[10px]">DoD (Critério de Aceite):</strong></p>
                <pre className="text-[10px] text-slate-300 font-mono whitespace-pre-wrap">{extracted.how}</pre>
              </div>

              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-2.5 text-[11px]">
                <strong className="text-amber-300 uppercase text-[10px] flex items-center gap-1 mb-1">
                  <Lightbulb size={11} /> Hipótese Leantime:
                </strong>
                <p className="text-slate-300"><strong>Métrica de Validação:</strong> {extracted.hypothesisMetric}</p>
              </div>

              <button
                type="button"
                onClick={handleConfirmCreation}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[var(--gold)] py-2.5 text-xs font-bold text-black shadow-lg hover:brightness-110 active:scale-98 transition"
              >
                <ArrowRight size={15} /> Confirmar e Adicionar ao Kanban
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
