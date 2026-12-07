/* ──────────────────────────────────────────────
   Pipeline Spec Studio — Domain Types v2
   ────────────────────────────────────────────── */

// ── Phase (user-extensible) ──
export interface Phase {
  id: string;
  name: string;
  color: string;       // hex
  icon: string;        // lucide icon name
  builtIn?: boolean;   // seed phases
}

export const DEFAULT_PHASES: Phase[] = [
  { id: 'recon',         name: 'Разведка',       color: '#06B6D4', icon: 'Radar',       builtIn: true },
  { id: 'analysis',      name: 'Анализ',         color: '#8B5CF6', icon: 'Brain',       builtIn: true },
  { id: 'verification',  name: 'Верификация',    color: '#F59E0B', icon: 'ShieldCheck',  builtIn: true },
  { id: 'reporting',     name: 'Отчётность',     color: '#10B981', icon: 'FileText',     builtIn: true },
  { id: 'orchestration', name: 'Оркестрация',    color: '#EC4899', icon: 'Workflow',     builtIn: true },
];

// ── Requirement ──
export type RequirementCategory =
  | 'input-contract'
  | 'output-contract'
  | 'tools-policy'
  | 'safety-hitl'
  | 'security'
  | 'metrics-quality'
  | 'data-sensitivity'
  | string; // user-defined

export interface RequirementCategoryDef {
  id: string;
  name: string;
  color: string;
  builtIn?: boolean;
}

export const DEFAULT_CATEGORIES: RequirementCategoryDef[] = [
  { id: 'input-contract',   name: 'Входной контракт',     color: '#3B82F6', builtIn: true },
  { id: 'output-contract',  name: 'Выходной контракт',    color: '#8B5CF6', builtIn: true },
  { id: 'tools-policy',     name: 'Инструменты и политики', color: '#06B6D4', builtIn: true },
  { id: 'safety-hitl',      name: 'Безопасность / HITL',  color: '#EF4444', builtIn: true },
  { id: 'security',         name: 'Защита',               color: '#F59E0B', builtIn: true },
  { id: 'metrics-quality',  name: 'Метрики / Качество',   color: '#10B981', builtIn: true },
  { id: 'data-sensitivity', name: 'Чувствительность данных', color: '#EC4899', builtIn: true },
];

export type RequirementPriority = 'mandatory' | 'recommended' | 'optional';

export const PRIORITY_LABELS: Record<RequirementPriority, string> = {
  mandatory: 'Обязательно',
  recommended: 'Рекомендуется',
  optional: 'Опционально',
};

export interface Requirement {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: RequirementPriority;
}

// ── Agent file attachment ──
export interface AgentFile {
  id: string;
  name: string;
  language: string;   // 'python' | 'yaml' | 'json' | 'markdown' | 'text'
  content: string;
}

// ── Agent tool ──
export interface AgentTool {
  id: string;
  name: string;
  description: string;
  parametersSchema?: string; // JSON schema as string
}

// ── Agent ──
export type AgentStatus = 'draft' | 'review' | 'approved';

export const STATUS_LABELS: Record<AgentStatus, string> = {
  draft: 'Черновик',
  review: 'На ревью',
  approved: 'Утверждён',
};

export interface AgentData {
  id: string;
  name: string;
  role: string;
  phaseId: string;
  status: AgentStatus;
  requirementIds: string[];
  notes: string;
  // New: ARtex-specific
  systemPrompt: string;
  model: string;           // LLM model name
  tools: AgentTool[];
  files: AgentFile[];
  envVars: Record<string, string>;
  inputSchema: string;     // JSON schema string
  outputSchema: string;    // JSON schema string
  _position?: { x: number; y: number };
}

// ── Connection ──
export type ConnectionType = 'data-flow' | 'control-flow' | 'feedback-loop';

export const CONNECTION_TYPE_LABELS: Record<ConnectionType, string> = {
  'data-flow': 'Поток данных',
  'control-flow': 'Управление',
  'feedback-loop': 'Обратная связь',
};

export interface ConnectionData {
  id: string;
  sourceAgentId: string;
  targetAgentId: string;
  type: ConnectionType;
  label?: string;
  dataFields?: string; // what data flows through
}

// ── Linter ──
export type LintSeverity = 'error' | 'warning' | 'info';

export interface LintIssue {
  id: string;
  severity: LintSeverity;
  message: string;
  agentId?: string;
  requirementId?: string;
}

// ── File tree (generated) ──
export interface FileTreeNode {
  name: string;
  type: 'file' | 'directory';
  children?: FileTreeNode[];
  agentId?: string;
  content?: string;
}
