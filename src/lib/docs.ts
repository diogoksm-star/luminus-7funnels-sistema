import fs from "node:fs";
import path from "node:path";

export type DocCategory =
  | "Marca"
  | "Comercial"
  | "Conteudo"
  | "Operacional"
  | "Referencia";

export type DocItem = {
  slug: string;
  title: string;
  category: DocCategory;
  source: string;
  description: string;
  status: "Fonte ativa" | "Apoio" | "Legado";
};

export const docs: DocItem[] = [
  {
    slug: "brand-guide",
    title: "Brand Guide luminus",
    category: "Marca",
    source: "marca/luminus/luminus_brand_guide.md",
    description: "Identidade, voz, tokens, posicionamento e vocabulario proprietario.",
    status: "Fonte ativa",
  },
  {
    slug: "produtos-entregaveis",
    title: "Produtos e Entregaveis",
    category: "Comercial",
    source: "comercial/7_funnels_produtos_entregaveis.md",
    description: "Planos FLUXO, projetos de implementacao, termos e comparativos.",
    status: "Fonte ativa",
  },
  {
    slug: "luminus-scale-oferta",
    title: "Luminus Scale — Coproducao",
    category: "Comercial",
    source: "comercial/luminus_scale_oferta.md",
    description: "Oferta de coproducao: escopo, criterio de entrada, remuneracao e caso de referencia.",
    status: "Fonte ativa",
  },
  {
    slug: "direcao-icp-servicos",
    title: "Direcao ICP e Servicos",
    category: "Comercial",
    source: "comercial/7_funnels_direcao_icp_servicos.md",
    description: "ICP, dores, mensagens-chave e estrutura recomendada da pagina de servicos.",
    status: "Fonte ativa",
  },
  {
    slug: "aplicacao-luminus",
    title: "Aplicacao luminus",
    category: "Comercial",
    source: "comercial/7_funnels_aplicacao_fluxo.md",
    description: "Copy da aplicacao, perguntas, criterios e mensagem de confirmacao.",
    status: "Fonte ativa",
  },
  {
    slug: "roteiro-diagnostico",
    title: "Roteiro do Diagnostico",
    category: "Comercial",
    source: "comercial/7_funnels_roteiro_call_fluxo.md",
    description: "Estrutura de diagnostico, leitura estrategica, recomendacao e fechamento.",
    status: "Fonte ativa",
  },
  {
    slug: "proposta-padrao",
    title: "Proposta Padrao",
    category: "Comercial",
    source: "comercial/7_funnels_proposta_padrao.md",
    description: "Template de proposta comercial para clientes aprovados.",
    status: "Fonte ativa",
  },
  {
    slug: "playbook-prospeccao",
    title: "Playbook de Prospeccao",
    category: "Comercial",
    source: "comercial/7_funnels_playbook_prospeccao.md",
    description: "Canais, scripts, cadencia e transicao para a aplicacao.",
    status: "Fonte ativa",
  },
  {
    slug: "instagram-operacional",
    title: "Instagram Operacional",
    category: "Conteudo",
    source: "conteudo/7_funnels_instagram_operacional.md",
    description: "Pilares, cadencia, formulas e ideias para o Instagram.",
    status: "Fonte ativa",
  },
  {
    slug: "posts-prontos",
    title: "Posts Prontos",
    category: "Conteudo",
    source: "conteudo/7_funnels_posts_prontos.md",
    description: "Banco inicial de posts prontos para design e publicacao.",
    status: "Fonte ativa",
  },
  {
    slug: "posts-lote-2",
    title: "Posts Prontos - Lote 2",
    category: "Conteudo",
    source: "conteudo/7_funnels_posts_lote2.md",
    description: "Segundo lote de posts com slides, visual e legenda.",
    status: "Fonte ativa",
  },
  {
    slug: "youtube-strategy",
    title: "YouTube Strategy",
    category: "Conteudo",
    source: "conteudo/7_funnels_youtube_strategy.md",
    description: "Series, cadencia, temas e CTA padrao do YouTube.",
    status: "Fonte ativa",
  },
  {
    slug: "manual-operacional",
    title: "Manual Operacional",
    category: "Operacional",
    source: "operacional/7_funnels_manual_operacional.md",
    description: "Rotina operacional, papeis, onboarding, ferramentas e SOPs.",
    status: "Fonte ativa",
  },
  {
    slug: "rotina-fundador",
    title: "Rotina do Fundador",
    category: "Operacional",
    source: "operacional/7_funnels_rotina_fundador.md",
    description: "Rotina diaria, semanal, mensal e estrategia de primeiros clientes.",
    status: "Fonte ativa",
  },
  {
    slug: "prd-ecossistema",
    title: "PRD Ecossistema Visual",
    category: "Operacional",
    source: "PRD_ecossistema_luminus.md",
    description: "Visao de produto do ecossistema visual luminus.",
    status: "Apoio",
  },
  {
    slug: "perfil-kaleo",
    title: "Perfil Estrategico Kaleo",
    category: "Referencia",
    source: "Perfil-Kaleo-Analise-Completa.md",
    description: "Perfil estrategico, preferencias, projetos e contexto pessoal.",
    status: "Apoio",
  },
  {
    slug: "dossie-bidcaps",
    title: "Dossie Andrei Lunev / BidCaps",
    category: "Referencia",
    source: "referencia/NotebookLM_Dossie_Andrei_Lunev_BidCaps.md",
    description: "Referencia externa para analise e inspiracao.",
    status: "Apoio",
  },
];

export function getDoc(slug: string) {
  return docs.find((doc) => doc.slug === slug);
}

export function getDocContent(doc: DocItem) {
  const internalPath = path.join(process.cwd(), "content", "docs", doc.source);
  const externalPath = path.join(process.cwd(), "..", doc.source);
  const fullPath = fs.existsSync(internalPath) ? internalPath : externalPath;
  return decodeDocument(fs.readFileSync(fullPath));
}

function decodeDocument(buffer: Buffer) {
  const utf8 = buffer.toString("utf8");
  const win1252 = new TextDecoder("windows-1252").decode(buffer);
  return brokenScore(win1252) < brokenScore(utf8) ? win1252 : utf8;
}

function brokenScore(content: string) {
  return (content.match(/[\u00c3\u00c2\u00e2\ufffd]/g) ?? []).length;
}

export function getDocStats(doc: DocItem) {
  const content = getDocContent(doc);
  return {
    words: content.split(/\s+/).filter(Boolean).length,
    headings: content.split("\n").filter((line) => line.startsWith("#")).length,
  };
}
