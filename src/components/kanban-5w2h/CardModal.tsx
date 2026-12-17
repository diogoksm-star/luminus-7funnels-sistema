"use client";

import { useState } from "react";
import {
  X,
  CheckSquare,
  Sparkles,
  User,
  Layers,
  DollarSign,
  MapPin,
  Calendar,
  FileText,
  Lightbulb,
  Target,
  Copy,
  Check,
  Eye,
  Edit3,
  ExternalLink,
} from "lucide-react";
import type { DeliveryItem, FiveWTwoH } from "./types";
import { serializeNote5W2H, SERVICE_MODULES } from "./types";

const ownersList = ["Diogo", "Rafa", "Marketing", "IA", "Produção"];
const statusList = ["A fazer", "Em producao", "Revisao", "Aguardando cliente", "Entregue"];
const riskList = ["No prazo", "Hoje", "Atrasado", "Aguardando cliente"];
const priorityList = ["Alta", "Média", "Baixa"] as const;

// Renderizador Markdown Leve Nativo para Briefing & Docs
function MarkdownViewer({ content }: { content: string }) {
  if (!content.trim()) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-xs text-[var(--faint)]">
        Nenhum briefing ou documento adicionado. Clique em &quot;Editar&quot; para adicionar.
      </div>
    );
  }

  const lines = content.split("\n");

  return (
    <div className="space-y-2 text-xs leading-relaxed text-slate-200">
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={idx} className="pt-2 text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
              {trimmed.slice(4)}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={idx} className="pt-3 text-sm font-bold text-white border-b border-white/10 pb-1">
              {trimmed.slice(3)}
            </h3>
          );
        }
        if (trimmed.startsWith("# ")) {
          return (
            <h2 key={idx} className="pt-3 text-base font-bold text-[var(--gold-light)]">
              {trimmed.slice(2)}
            </h2>
          );
        }
        if (trimmed.startsWith("- [x] ") || trimmed.startsWith("- [X] ")) {
          return (
            <div key={idx} className="flex items-center gap-2 text-emerald-400 pl-1">
              <span className="flex size-3.5 items-center justify-center rounded bg-emerald-500/20 text-[10px]">✓</span>
              <span className="line-through opacity-70">{trimmed.slice(6)}</span>
            </div>
          );
        }
        if (trimmed.startsWith("- [ ] ")) {
          return (
            <div key={idx} className="flex items-center gap-2 text-slate-300 pl-1">
              <span className="flex size-3.5 items-center justify-center rounded border border-white/30 text-[10px]" />
              <span>{trimmed.slice(6)}</span>
            </div>
          );
        }
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <div key={idx} className="flex items-start gap-2 text-slate-300 pl-2">
              <span className="text-[var(--gold)] mt-0.5">•</span>
              <span>{trimmed.slice(2)}</span>
            </div>
          );
        }
        if (trimmed.startsWith("> ")) {
          return (
            <blockquote key={idx} className="border-l-2 border-[var(--gold)]/60 bg-[var(--gold)]/5 py-1 px-3 text-amber-200/90 italic rounded-r-lg">
              {trimmed.slice(2)}
            </blockquote>
          );
        }
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }

        // Parágrafo com suporte a links [texto](url)
        return (
          <p key={idx} className="text-slate-300">
            {renderFormattedText(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

function renderFormattedText(text: string) {
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const parts: (string | React.ReactNode)[] = [];
  let lastIndex = 0;
  let match;

  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    parts.push(
      <a
        key={match.index}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[var(--gold)] hover:underline inline-flex items-center gap-0.5 font-bold"
      >
        {match[1]}
        <ExternalLink size={10} />
      </a>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts;
}

export function CardModal({
  item,
  onClose,
  onSave,
  onDelete,
  onDuplicate,
}: {
  item: DeliveryItem;
  onClose: () => void;
  onSave: (updated: DeliveryItem) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onDuplicate?: (item: DeliveryItem) => Promise<void>;
}) {
  const [activeTab, setActiveTab] = useState<"5w2h" | "docs" | "hipotese" | "geral">("5w2h");
  const [title, setTitle] = useState(item.title);
  const [owner] = useState(item.owner);
  const [status, setStatus] = useState(item.status);
  const [risk, setRisk] = useState(item.risk);
  const [dueDate, setDueDate] = useState(item.dueDate);
  const [module, setModule] = useState<string>(item.module || "Criativos & Copy");
  const [cycle, setCycle] = useState<string>(item.cycle || "Semana 44");
  const [priority, setPriority] = useState<"Alta" | "Média" | "Baixa">(item.priority || "Média");
  const [docs, setDocs] = useState<string>(item.docs || "");
  const [docsView, setDocsView] = useState<"edit" | "preview">("preview");
  const [copied, setCopied] = useState(false);
  const [noteText] = useState(item.note);
  const [isSaving, setIsSaving] = useState(false);

  // 5W2H fields
  const [fiveWTwoH, setFiveWTwoH] = useState<FiveWTwoH>({
    what: item.fiveWTwoH?.what || item.title || "",
    why: item.fiveWTwoH?.why || "",
    where: item.fiveWTwoH?.where || "",
    when: item.fiveWTwoH?.when || item.dueDate || "",
    who: item.fiveWTwoH?.who || item.owner || "",
    how: item.fiveWTwoH?.how || "",
    howMuch: item.fiveWTwoH?.howMuch || "",
  });

  // Hipótese Leantime
  const [hypothesis, setHypothesis] = useState({
    problem: item.hypothesis?.problem || "",
    solution: item.hypothesis?.solution || "",
    testMetric: item.hypothesis?.testMetric || "",
    status: item.hypothesis?.status || "Em Validação",
  });

  const handle5W2HChange = (field: keyof FiveWTwoH, val: string) => {
    setFiveWTwoH((prev) => ({ ...prev, [field]: val }));
  };

  const handleCopyDocs = () => {
    navigator.clipboard.writeText(docs);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInsertDocSnippet = (snippet: string) => {
    setDocs((prev) => (prev ? `${prev}\n${snippet}` : snippet));
    setDocsView("edit");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const serializedNote = serializeNote5W2H(noteText, fiveWTwoH, {
        module,
        cycle,
        priority,
        hypothesis,
        docs,
      });

      await onSave({
        ...item,
        title,
        owner,
        status,
        risk,
        dueDate,
        module,
        cycle,
        priority,
        hypothesis,
        docs,
        note: serializedNote,
        fiveWTwoH,
      });
      onClose();
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar. Verifique a conexão.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl border border-white/10 bg-[#0c1017] shadow-2xl overflow-hidden">
        {/* Header do Modal */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 bg-[#101622]/80">
          <div className="flex items-center gap-3">
            <span className="flex size-2 rounded-full bg-[var(--gold)]" />
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
                <span>{item.client} • {item.project}</span>
                <span className="rounded bg-white/10 px-1.5 py-0.2 text-[10px] text-white/70">{module}</span>
                {priority === "Alta" && (
                  <span className="rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 px-1.5 py-0.2 text-[9px] font-bold">
                    Alta Prioridade
                  </span>
                )}
              </div>
              <h2 className="text-lg font-bold text-white line-clamp-1">{title}</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[var(--muted)] hover:bg-white/10 hover:text-white transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Abas do Modal */}
        <div className="flex border-b border-white/10 bg-black/30 px-6 pt-2 gap-1 overflow-x-auto text-xs">
          <button
            type="button"
            onClick={() => setActiveTab("5w2h")}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 font-bold transition whitespace-nowrap ${
              activeTab === "5w2h"
                ? "border-[var(--gold)] text-[var(--gold-light)]"
                : "border-transparent text-[var(--muted)] hover:text-white"
            }`}
          >
            <Layers size={14} />
            Engenharia 5W2H (Rafa)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("docs")}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 font-bold transition whitespace-nowrap ${
              activeTab === "docs"
                ? "border-[var(--gold)] text-[var(--gold-light)]"
                : "border-transparent text-[var(--muted)] hover:text-white"
            }`}
          >
            <FileText size={14} />
            Briefing & Docs (Pages do Plane)
            {docs.trim().length > 0 && <span className="flex size-1.5 rounded-full bg-blue-400" />}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("hipotese")}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 font-bold transition whitespace-nowrap ${
              activeTab === "hipotese"
                ? "border-[var(--gold)] text-[var(--gold-light)]"
                : "border-transparent text-[var(--muted)] hover:text-white"
            }`}
          >
            <Lightbulb size={14} />
            Hipótese & Canvas (Leantime)
            {hypothesis.problem && <span className="flex size-1.5 rounded-full bg-amber-400" />}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("geral")}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 font-bold transition whitespace-nowrap ${
              activeTab === "geral"
                ? "border-[var(--gold)] text-[var(--gold-light)]"
                : "border-transparent text-[var(--muted)] hover:text-white"
            }`}
          >
            <CheckSquare size={14} />
            Propriedades Gerais
          </button>
        </div>

        {/* Formulário / Corpo */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* ABA 1: MÉTODO 5W2H DE ENGENHARIA */}
          {activeTab === "5w2h" && (
            <div className="space-y-4 animate-in fade-in">
              <div className="rounded-2xl border border-[var(--gold)]/20 bg-[var(--gold)]/5 p-3.5 text-xs text-amber-200/90 leading-relaxed">
                <strong>Critério de Engenharia (Rafa):</strong> Nenhuma entrega é iniciada sem escopo definido (What), justificativa (Why), canal de execução (Where) e checklist de pronto (How).
              </div>

              <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                {/* WHAT */}
                <div className="col-span-2 space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
                    <Target size={14} className="text-[var(--gold)]" />
                    WHAT (O que exatamente será entregue?)
                  </label>
                  <input
                    type="text"
                    value={fiveWTwoH.what}
                    onChange={(e) => handle5W2HChange("what", e.target.value)}
                    placeholder="Ex: 5 criativos estáticos + 5 carrosséis para Meta Ads"
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder:text-[var(--faint)] outline-none focus:border-[var(--gold)]"
                  />
                </div>

                {/* WHY */}
                <div className="col-span-2 space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
                    <Sparkles size={14} className="text-amber-400" />
                    WHY (Por que fazer? Qual o impacto no faturamento / gargalo?)
                  </label>
                  <textarea
                    rows={2}
                    value={fiveWTwoH.why}
                    onChange={(e) => handle5W2HChange("why", e.target.value)}
                    placeholder="Ex: Reduzir CAC testando 3 novos ângulos de dor; alimentar público morno para o WhatsApp."
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder:text-[var(--faint)] outline-none focus:border-[var(--gold)]"
                  />
                </div>

                {/* WHERE */}
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
                    <MapPin size={14} className="text-cyan-400" />
                    WHERE (Onde será rodado / implementado?)
                  </label>
                  <input
                    type="text"
                    value={fiveWTwoH.where}
                    onChange={(e) => handle5W2HChange("where", e.target.value)}
                    placeholder="Ex: Meta Ads, Netlify, Kommo CRM, Google PMax"
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder:text-[var(--faint)] outline-none focus:border-[var(--gold)]"
                  />
                </div>

                {/* WHEN */}
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
                    <Calendar size={14} className="text-emerald-400" />
                    WHEN (Quando? Prazo fatal de entrega)
                  </label>
                  <input
                    type="text"
                    value={fiveWTwoH.when}
                    onChange={(e) => handle5W2HChange("when", e.target.value)}
                    placeholder="Ex: Sexta-feira, 31/10 às 18h"
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder:text-[var(--faint)] outline-none focus:border-[var(--gold)]"
                  />
                </div>

                {/* WHO */}
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
                    <User size={14} className="text-purple-400" />
                    WHO (Quem é o responsável direto?)
                  </label>
                  <select
                    value={fiveWTwoH.who}
                    onChange={(e) => handle5W2HChange("who", e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white outline-none focus:border-[var(--gold)]"
                  >
                    {ownersList.map((o) => (
                      <option key={o} value={o} className="bg-[#121824]">
                        {o}
                      </option>
                    ))}
                  </select>
                </div>

                {/* HOW MUCH */}
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
                    <DollarSign size={14} className="text-yellow-400" />
                    HOW MUCH (Tempo estimado / custo / verba)
                  </label>
                  <input
                    type="text"
                    value={fiveWTwoH.howMuch}
                    onChange={(e) => handle5W2HChange("howMuch", e.target.value)}
                    placeholder="Ex: 4h de design + R$500 de teste inicial"
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder:text-[var(--faint)] outline-none focus:border-[var(--gold)]"
                  />
                </div>

                {/* HOW */}
                <div className="col-span-2 space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
                    <CheckSquare size={14} className="text-blue-400" />
                    HOW (Como será feito? Critério de Aceite / Definition of Done)
                  </label>
                  <textarea
                    rows={3}
                    value={fiveWTwoH.how}
                    onChange={(e) => handle5W2HChange("how", e.target.value)}
                    placeholder="Checklist de pronto:
- Formatos 1:1 e 4:5 exportados em WebP
- Copy com gancho nos 3 primeiros segundos
- UTMs validadas no link da bio / anúncio"
                    className="w-full font-mono text-[11px] rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-white placeholder:text-[var(--faint)] outline-none focus:border-[var(--gold)]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ABA 2: BRIEFING & DOCS ACOPLADOS (PAGES DO PLANE) */}
          {activeTab === "docs" && (
            <div className="space-y-4 animate-in fade-in">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-3 text-xs">
                <div className="text-[var(--muted)]">
                  <strong>Docs Integrados:</strong> Cole briefings, roteiros de VSL, links de swipe files e anotações.
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyDocs}
                    disabled={!docs}
                    className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-white/10 transition disabled:opacity-30"
                  >
                    {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    {copied ? "Copiado!" : "Copiar Tudo"}
                  </button>

                  <div className="flex rounded-lg border border-white/10 bg-black/40 p-0.5">
                    <button
                      type="button"
                      onClick={() => setDocsView("preview")}
                      className={`flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-bold transition ${
                        docsView === "preview" ? "bg-[var(--gold)] text-black" : "text-[var(--muted)] hover:text-white"
                      }`}
                    >
                      <Eye size={12} />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setDocsView("edit")}
                      className={`flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-bold transition ${
                        docsView === "edit" ? "bg-[var(--gold)] text-black" : "text-[var(--muted)] hover:text-white"
                      }`}
                    >
                      <Edit3 size={12} />
                      Editar
                    </button>
                  </div>
                </div>
              </div>

              {/* Botões Rápidos de Snippets */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[10px] uppercase font-bold text-[var(--faint)]">Inserir rápido:</span>
                <button
                  type="button"
                  onClick={() => handleInsertDocSnippet("## Roteiro / Copy\n- Gancho (0 a 3s):\n- História / Mecanismo:\n- Chamada para Ação (CTA):")}
                  className="rounded-lg border border-white/5 bg-white/5 px-2 py-1 text-[10px] text-white/80 hover:bg-white/10 transition"
                >
                  + Roteiro de Vídeo
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertDocSnippet("- [ ] Link do Anúncio validado\n- [ ] UTMs testadas\n- [ ] Resposta no WhatsApp conferida")}
                  className="rounded-lg border border-white/5 bg-white/5 px-2 py-1 text-[10px] text-white/80 hover:bg-white/10 transition"
                >
                  + Checklist de QA
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertDocSnippet("> Referência de Swipe: [Ver no SwipeOffers](https://app.swipeoffers.com.br/)")}
                  className="rounded-lg border border-white/5 bg-white/5 px-2 py-1 text-[10px] text-white/80 hover:bg-white/10 transition"
                >
                  + Link de Swipe
                </button>
              </div>

              {docsView === "edit" ? (
                <textarea
                  rows={14}
                  value={docs}
                  onChange={(e) => setDocs(e.target.value)}
                  placeholder="## Briefing da Entrega
Cole aqui a cópia final, links de referência do Drive/Figma, personas, instruções de tráfego... Suporta Markdown (# títulos, - [ ] checklists, [link](url))."
                  className="w-full font-mono text-xs rounded-2xl border border-white/10 bg-black/40 p-4 text-white placeholder:text-[var(--faint)] outline-none focus:border-[var(--gold)] leading-relaxed"
                />
              ) : (
                <div className="min-h-[280px] max-h-[420px] overflow-y-auto rounded-2xl border border-white/10 bg-black/40 p-4">
                  <MarkdownViewer content={docs} />
                </div>
              )}
            </div>
          )}

          {/* ABA 3: HIPÓTESE & CANVAS (LEANTIME) */}
          {activeTab === "hipotese" && (
            <div className="space-y-4 animate-in fade-in">
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3.5 text-xs text-amber-200">
                <strong>Validação de Hipótese (Leantime Canvas):</strong> Antes de criar 10 páginas ou 50 criativos, defina qual gargalo está atacando e qual o teste mais barato para provar o resultado.
              </div>

              {/* Status da Hipótese */}
              <div>
                <label className="text-xs font-bold uppercase text-[var(--muted)]">Status da Hipótese</label>
                <div className="flex items-center gap-2 mt-1.5">
                  {[
                    { id: "Em Validação", color: "border-amber-500/40 bg-amber-500/10 text-amber-300" },
                    { id: "Validada", color: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" },
                    { id: "Invalidada", color: "border-rose-500/40 bg-rose-500/10 text-rose-300" },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setHypothesis({ ...hypothesis, status: st.id as NonNullable<NonNullable<DeliveryItem["hypothesis"]>["status"]> })}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                        hypothesis.status === st.id
                          ? `${st.color} ring-1 ring-white/20`
                          : "border-white/5 bg-white/[0.02] text-[var(--muted)] hover:text-white"
                      }`}
                    >
                      {st.id}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-xs font-bold uppercase text-white">1. Qual é a dor / gargalo identificado?</label>
                  <input
                    type="text"
                    value={hypothesis.problem}
                    onChange={(e) => setHypothesis({ ...hypothesis, problem: e.target.value })}
                    placeholder="Ex: Leads chegam desqualificados no WhatsApp perguntando só preço."
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white outline-none focus:border-[var(--gold)]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-white">2. Qual a hipótese de solução?</label>
                  <input
                    type="text"
                    value={hypothesis.solution}
                    onChange={(e) => setHypothesis({ ...hypothesis, solution: e.target.value })}
                    placeholder="Ex: Inserir um quiz de 5 perguntas antes do WhatsApp para filtrar ticket e faturamento."
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white outline-none focus:border-[var(--gold)]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-white">3. Teste Mínimo / Métrica de Sucesso (Critério de Validação)</label>
                  <input
                    type="text"
                    value={hypothesis.testMetric}
                    onChange={(e) => setHypothesis({ ...hypothesis, testMetric: e.target.value })}
                    placeholder="Ex: Rodar R$300 no anúncio. Se taxa de leads qualificados subir de 15% para 40%, validado."
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white outline-none focus:border-[var(--gold)]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ABA 4: PROPRIEDADES GERAIS */}
          {activeTab === "geral" && (
            <div className="space-y-4 animate-in fade-in">
              <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                <div className="col-span-2 space-y-1.5">
                  <label className="text-xs font-bold uppercase text-white">Título da Entrega</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white outline-none focus:border-[var(--gold)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-[var(--muted)]">Frente de Trabalho (Módulo)</label>
                  <select
                    value={module}
                    onChange={(e) => setModule(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-xs text-white outline-none focus:border-[var(--gold)]"
                  >
                    {SERVICE_MODULES.map((m) => (
                      <option key={m} value={m} className="bg-[#121824]">
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-[var(--muted)]">Ciclo / Sprint</label>
                  <input
                    type="text"
                    value={cycle}
                    onChange={(e) => setCycle(e.target.value)}
                    placeholder="Semana 44"
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-xs text-white outline-none focus:border-[var(--gold)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-[var(--muted)]">Status no Quadro</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-xs text-white outline-none focus:border-[var(--gold)]"
                  >
                    {statusList.map((s) => (
                      <option key={s} value={s} className="bg-[#121824]">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-[var(--muted)]">Prioridade</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as "Alta" | "Média" | "Baixa")}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-xs text-white outline-none focus:border-[var(--gold)]"
                  >
                    {priorityList.map((p) => (
                      <option key={p} value={p} className="bg-[#121824]">
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-[var(--muted)]">Risco / Urgência</label>
                  <select
                    value={risk}
                    onChange={(e) => setRisk(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-xs text-white outline-none focus:border-[var(--gold)]"
                  >
                    {riskList.map((r) => (
                      <option key={r} value={r} className="bg-[#121824]">
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-[var(--muted)]">Data Limite (Due Date)</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-xs text-white outline-none focus:border-[var(--gold)]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Rodapé / Ações */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
            <div className="flex items-center gap-2">
              {onDelete && (
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Tem certeza que deseja excluir a entrega "${item.title}"?`)) {
                      await onDelete(item.id);
                    }
                  }}
                  className="rounded-xl px-3 py-2 text-xs font-semibold text-rose-400/80 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition"
                >
                  Excluir
                </button>
              )}
              {onDuplicate && (
                <button
                  type="button"
                  onClick={async () => {
                    await onDuplicate(item);
                  }}
                  className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 border border-white/10 transition"
                >
                  Duplicar
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-5 py-2 text-xs font-bold text-[var(--muted)] hover:text-white transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 rounded-xl bg-[var(--gold)] px-6 py-2.5 text-xs font-bold text-black shadow-lg hover:brightness-110 active:scale-95 transition disabled:opacity-50"
              >
                {isSaving ? "Salvando..." : "Salvar Alterações"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
