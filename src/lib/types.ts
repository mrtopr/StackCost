export interface AiModel {
  id: string;
  slug: string;
  name: string;
  provider: string;
  inputPer1M: number; // USD per 1M input tokens
  outputPer1M: number; // USD per 1M output tokens
  contextWindow: number; // tokens
  speedTokensPerSec: number;
  qualityScore: number; // 0-100 composite benchmark index
  openWeights: boolean;
  reasoning: boolean;
  multimodal: boolean;
  summary: string;
  bestFor: string[];
  officialUrl: string;
  source?: "openrouter" | "curated";
  lastUpdated: string;
}

export interface GpuOffer {
  id: string;
  slug: string;
  gpuName: string;
  provider: string;
  vramGb: number;
  vcpus: number;
  ramGb: number;
  hourlyUsd: number;
  spotHourlyUsd?: number;
  interconnect: string;
  region: string;
  summary: string;
  bestFor: string[];
  affiliateUrl: string;
  lastUpdated: string;
}

export interface DomainPricingRow {
  id: string;
  registrar: string;
  tld: ".com" | ".ai" | ".io" | ".dev" | ".co";
  firstYearUsd: number;
  renewalUsd: number;
  transferUsd: number;
  whoisPrivacyFree: boolean;
  notes: string;
  affiliateUrl: string;
  lastUpdated: string;
}

export interface SaasTool {
  id: string;
  slug: string;
  name: string;
  category: "AI Coding" | "Hosting & PaaS" | "Database & Auth" | "Email & Growth" | "Analytics";
  tagline: string;
  freeTier: string;
  startingPriceUsd: number;
  billingUnit: string;
  pros: string[];
  cons: string[];
  alternatives: string[];
  affiliateUrl: string;
  lastUpdated: string;
}

export interface ArticleCodeBlock {
  language: string;
  filename?: string;
  snippet: string;
}

export interface ArticleDiagramNode {
  id: string;
  label: string;
  detail?: string;
  kind?: "start" | "step" | "decision" | "end";
}

export interface ArticleDiagramEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ArticleDiagram {
  title?: string;
  caption?: string;
  nodes: ArticleDiagramNode[];
  edges?: ArticleDiagramEdge[];
}

export interface ArticleFigure {
  src: string;
  alt: string;
  caption?: string;
}

export interface ArticleReference {
  title: string;
  url: string;
  publisher: string;
}

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  code?: ArticleCodeBlock;
  table?: {
    headers: string[];
    rows: string[][];
  };
  diagram?: ArticleDiagram;
  figure?: ArticleFigure;
  callout?: string;
}

export interface ArticleFaq {
  question: string;
  answer: string;
}

export type PostCategory =
  | "AI & Agents"
  | "Databases & RAG"
  | "Cloud & DevOps"
  | "Security & Auth"
  | "Web & Systems"
  | "Price Drop"
  | "Model Release"
  | "GPU & Cloud"
  | "Tech Guide";

export interface UpdatePost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: PostCategory;
  automated: boolean;
  author?: string;
  publishedAt: string;
  updatedAt?: string;
  readingTimeMin: number;
  coverImage?: string;
  coverAlt?: string;
  keywords?: string[];
  highlights: string[];
  bodyParagraphs: string[];
  sections?: ArticleSection[];
  faqs?: ArticleFaq[];
  references?: ArticleReference[];
  relatedLinks: { label: string; href: string }[];
}

export interface SyncRunLog {
  id: string;
  ranAt: string;
  source: string;
  status: "success" | "fallback";
  modelsScanned: number;
  modelsUpdated: number;
  priceChangesDetected: number;
  newModelsAdded: number;
  persisted?: boolean;
  notes: string;
}

export interface CatalogData {
  lastSyncedAt: string;
  aiModels: AiModel[];
  gpuOffers: GpuOffer[];
  domainPricing: DomainPricingRow[];
  saasTools: SaasTool[];
  syncLogs: SyncRunLog[];
}
