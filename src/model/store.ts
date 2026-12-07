/* ──────────────────────────────────────────────
   Zustand store v2 — extended for ARtex
   ────────────────────────────────────────────── */
import { create } from 'zustand';
import {
  type AgentData,
  type AgentFile,
  type AgentTool,
  type ConnectionData,
  type Requirement,
  type Phase,
  type RequirementCategoryDef,
  type AgentStatus,
  type ConnectionType,
  type RequirementPriority,
  DEFAULT_PHASES,
  DEFAULT_CATEGORIES,
} from './types';

// ── helpers ──
let _id = Date.now();
export const uid = () => `id_${_id++}_${Math.random().toString(36).slice(2, 7)}`;

// ── Store shape ──
export interface StoreState {
  // Data
  agents: AgentData[];
  connections: ConnectionData[];
  requirements: Requirement[];
  phases: Phase[];
  categories: RequirementCategoryDef[];
  selectedAgentId: string | null;
  highlightedAgentId: string | null;

  // Phases CRUD
  addPhase: (name: string, color: string, icon?: string) => Phase;
  updatePhase: (id: string, patch: Partial<Phase>) => void;
  removePhase: (id: string) => void;

  // Categories CRUD
  addCategory: (name: string, color: string) => RequirementCategoryDef;
  updateCategory: (id: string, patch: Partial<RequirementCategoryDef>) => void;
  removeCategory: (id: string) => void;

  // Agent CRUD
  addAgent: (phaseId: string) => AgentData;
  updateAgent: (id: string, patch: Partial<AgentData>) => void;
  removeAgent: (id: string) => void;
  setSelectedAgent: (id: string | null) => void;
  setHighlightedAgent: (id: string | null) => void;

  // Agent files
  addFileToAgent: (agentId: string, file: Omit<AgentFile, 'id'>) => void;
  updateAgentFile: (agentId: string, fileId: string, patch: Partial<AgentFile>) => void;
  removeFileFromAgent: (agentId: string, fileId: string) => void;

  // Agent tools
  addToolToAgent: (agentId: string) => void;
  updateAgentTool: (agentId: string, toolId: string, patch: Partial<AgentTool>) => void;
  removeToolFromAgent: (agentId: string, toolId: string) => void;

  // Connection CRUD
  addConnection: (sourceId: string, targetId: string, type?: ConnectionType) => ConnectionData;
  updateConnection: (id: string, patch: Partial<ConnectionData>) => void;
  removeConnection: (id: string) => void;

  // Requirement CRUD
  addRequirement: (category: string) => Requirement;
  updateRequirement: (id: string, patch: Partial<Requirement>) => void;
  removeRequirement: (id: string) => void;

  // Bind / unbind requirements to agents
  bindRequirement: (agentId: string, reqId: string) => void;
  unbindRequirement: (agentId: string, reqId: string) => void;
}

// ── Default seed requirements (Russian) ──
const seedRequirements: Requirement[] = [
  { id: uid(), title: 'Принимает scope + список целей',        description: 'Агент должен получать scope и список целей на вход.',               category: 'input-contract',   priority: 'mandatory' },
  { id: uid(), title: 'Выход по JSON Schema',                  description: 'Выход должен соответствовать общей JSON-схеме находок.',            category: 'output-contract',  priority: 'mandatory' },
  { id: uid(), title: 'Rate limit ≤ 50 req/s',                 description: 'Использование инструментов не превышает 50 запросов в секунду.',    category: 'tools-policy',     priority: 'recommended' },
  { id: uid(), title: 'Одобрение человека перед эксплуатацией', description: 'HITL-гейт обязателен перед активной эксплуатацией.',               category: 'safety-hitl',      priority: 'mandatory' },
  { id: uid(), title: 'Защита от prompt injection',            description: 'Агент санитизирует все LLM-входы.',                                 category: 'security',         priority: 'mandatory' },
  { id: uid(), title: 'Precision ≥ 0.8',                       description: 'Точность находок ≥ 80% на последних 100 запусках.',                 category: 'metrics-quality',  priority: 'recommended' },
  { id: uid(), title: 'PII → обязательная редакция',           description: 'Если агент обрабатывает PII, редакция обязательна.',                category: 'data-sensitivity', priority: 'mandatory' },
  { id: uid(), title: 'Требуется API-ключ',                    description: 'Агент валидирует API-ключ перед обработкой.',                       category: 'input-contract',   priority: 'mandatory' },
  { id: uid(), title: 'Confidence score в выходе',              description: 'Каждая находка включает confidence score 0-1.',                    category: 'output-contract',  priority: 'recommended' },
  { id: uid(), title: 'Scope enforcement',                     description: 'Агент отклоняет цели вне определённого scope.',                     category: 'tools-policy',     priority: 'mandatory' },
  { id: uid(), title: 'Изоляция секретов',                     description: 'Секреты через env vars, никогда не хардкод.',                       category: 'security',         priority: 'mandatory' },
  { id: uid(), title: 'SLA ≤ 15 мин на этап',                  description: 'Каждый этап пайплайна завершается за 15 минут.',                    category: 'metrics-quality',  priority: 'optional' },
];

export const useStore = create<StoreState>((set, get) => ({
  agents: [],
  connections: [],
  requirements: seedRequirements,
  phases: [...DEFAULT_PHASES],
  categories: [...DEFAULT_CATEGORIES],
  selectedAgentId: null,
  highlightedAgentId: null,

  // ── Phases ──
  addPhase: (name, color, icon = 'Boxes') => {
    const phase: Phase = { id: uid(), name, color, icon };
    set((s) => ({ phases: [...s.phases, phase] }));
    return phase;
  },
  updatePhase: (id, patch) =>
    set((s) => ({ phases: s.phases.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
  removePhase: (id) =>
    set((s) => ({ phases: s.phases.filter((p) => p.id !== id) })),

  // ── Categories ──
  addCategory: (name, color) => {
    const cat: RequirementCategoryDef = { id: uid(), name, color };
    set((s) => ({ categories: [...s.categories, cat] }));
    return cat;
  },
  updateCategory: (id, patch) =>
    set((s) => ({ categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
  removeCategory: (id) =>
    set((s) => ({ categories: s.categories.filter((c) => c.id !== id) })),

  // ── Agents ──
  addAgent: (phaseId) => {
    const agent: AgentData = {
      id: uid(),
      name: 'Новый агент',
      role: '',
      phaseId,
      status: 'draft',
      requirementIds: [],
      notes: '',
      systemPrompt: '',
      model: 'gpt-4o',
      tools: [],
      files: [],
      envVars: {},
      inputSchema: '',
      outputSchema: '',
    };
    set((s) => ({ agents: [...s.agents, agent] }));
    return agent;
  },

  updateAgent: (id, patch) =>
    set((s) => ({
      agents: s.agents.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    })),

  removeAgent: (id) =>
    set((s) => ({
      agents: s.agents.filter((a) => a.id !== id),
      connections: s.connections.filter(
        (c) => c.sourceAgentId !== id && c.targetAgentId !== id,
      ),
      selectedAgentId: s.selectedAgentId === id ? null : s.selectedAgentId,
    })),

  setSelectedAgent: (id) => set({ selectedAgentId: id }),
  setHighlightedAgent: (id) => set({ highlightedAgentId: id }),

  // ── Agent files ──
  addFileToAgent: (agentId, file) =>
    set((s) => ({
      agents: s.agents.map((a) =>
        a.id === agentId
          ? { ...a, files: [...a.files, { ...file, id: uid() }] }
          : a,
      ),
    })),

  updateAgentFile: (agentId, fileId, patch) =>
    set((s) => ({
      agents: s.agents.map((a) =>
        a.id === agentId
          ? { ...a, files: a.files.map((f) => (f.id === fileId ? { ...f, ...patch } : f)) }
          : a,
      ),
    })),

  removeFileFromAgent: (agentId, fileId) =>
    set((s) => ({
      agents: s.agents.map((a) =>
        a.id === agentId
          ? { ...a, files: a.files.filter((f) => f.id !== fileId) }
          : a,
      ),
    })),

  // ── Agent tools ──
  addToolToAgent: (agentId) =>
    set((s) => ({
      agents: s.agents.map((a) =>
        a.id === agentId
          ? { ...a, tools: [...a.tools, { id: uid(), name: '', description: '' }] }
          : a,
      ),
    })),

  updateAgentTool: (agentId, toolId, patch) =>
    set((s) => ({
      agents: s.agents.map((a) =>
        a.id === agentId
          ? { ...a, tools: a.tools.map((t) => (t.id === toolId ? { ...t, ...patch } : t)) }
          : a,
      ),
    })),

  removeToolFromAgent: (agentId, toolId) =>
    set((s) => ({
      agents: s.agents.map((a) =>
        a.id === agentId
          ? { ...a, tools: a.tools.filter((t) => t.id !== toolId) }
          : a,
      ),
    })),

  // ── Connections ──
  addConnection: (sourceId, targetId, type = 'data-flow') => {
    const conn: ConnectionData = {
      id: uid(),
      sourceAgentId: sourceId,
      targetAgentId: targetId,
      type,
    };
    set((s) => ({ connections: [...s.connections, conn] }));
    return conn;
  },

  updateConnection: (id, patch) =>
    set((s) => ({
      connections: s.connections.map((c) =>
        c.id === id ? { ...c, ...patch } : c,
      ),
    })),

  removeConnection: (id) =>
    set((s) => ({
      connections: s.connections.filter((c) => c.id !== id),
    })),

  // ── Requirements ──
  addRequirement: (category) => {
    const req: Requirement = {
      id: uid(),
      title: 'Новое требование',
      description: '',
      category,
      priority: 'recommended',
    };
    set((s) => ({ requirements: [...s.requirements, req] }));
    return req;
  },

  updateRequirement: (id, patch) =>
    set((s) => ({
      requirements: s.requirements.map((r) =>
        r.id === id ? { ...r, ...patch } : r,
      ),
    })),

  removeRequirement: (id) =>
    set((s) => ({
      requirements: s.requirements.filter((r) => r.id !== id),
      agents: s.agents.map((a) => ({
        ...a,
        requirementIds: a.requirementIds.filter((rid) => rid !== id),
      })),
    })),

  // ── Bind ──
  bindRequirement: (agentId, reqId) =>
    set((s) => ({
      agents: s.agents.map((a) =>
        a.id === agentId && !a.requirementIds.includes(reqId)
          ? { ...a, requirementIds: [...a.requirementIds, reqId] }
          : a,
      ),
    })),

  unbindRequirement: (agentId, reqId) =>
    set((s) => ({
      agents: s.agents.map((a) =>
        a.id === agentId
          ? { ...a, requirementIds: a.requirementIds.filter((r) => r !== reqId) }
          : a,
      ),
    })),
}));

// Debug: expose store for browser console
(window as any).__store = useStore;
