/* ──────────────────────────────────────────────
   Inspector Panel v2 — full agent editor (RU)
   ────────────────────────────────────────────── */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Trash2, ChevronRight, Plus, FileCode, Wrench,
  Sparkles, Cpu, Variable, Code2, Shield,
  ChevronDown, Copy, Check,
} from 'lucide-react';
import { useStore } from '../model/store';
import {
  STATUS_LABELS, PRIORITY_LABELS,
  type AgentStatus, type AgentFile, type AgentTool,
} from '../model/types';
import { cn } from '../ui/cn';

const STATUS_OPTIONS: { value: AgentStatus; label: string; color: string }[] = [
  { value: 'draft', label: 'Черновик', color: '#94A3B8' },
  { value: 'review', label: 'На ревью', color: '#F59E0B' },
  { value: 'approved', label: 'Утверждён', color: '#10B981' },
];

const MODEL_OPTIONS = ['gpt-4o', 'gpt-4o-mini', 'claude-sonnet-4', 'claude-opus-4', 'o3', 'o4-mini', 'gemini-2.5-pro', 'deepseek-r1', 'local-llama', 'custom'];
const LANG_OPTIONS = ['python', 'yaml', 'json', 'javascript', 'typescript', 'markdown', 'text', 'bash'];

type Tab = 'general' | 'prompt' | 'tools' | 'files' | 'contracts';

export default function InspectorPanel() {
  const selectedAgentId = useStore((s) => s.selectedAgentId);
  const agents = useStore((s) => s.agents);
  const phases = useStore((s) => s.phases);
  const requirements = useStore((s) => s.requirements);
  const categories = useStore((s) => s.categories);
  const updateAgent = useStore((s) => s.updateAgent);
  const removeAgent = useStore((s) => s.removeAgent);
  const unbindRequirement = useStore((s) => s.unbindRequirement);
  const setSelectedAgent = useStore((s) => s.setSelectedAgent);
  const addFileToAgent = useStore((s) => s.addFileToAgent);
  const updateAgentFile = useStore((s) => s.updateAgentFile);
  const removeFileFromAgent = useStore((s) => s.removeFileFromAgent);
  const addToolToAgent = useStore((s) => s.addToolToAgent);
  const updateAgentTool = useStore((s) => s.updateAgentTool);
  const removeToolFromAgent = useStore((s) => s.removeToolFromAgent);

  const [tab, setTab] = useState<Tab>('general');

  const agent = agents.find((a) => a.id === selectedAgentId);

  if (!agent) {
    return (
      <div className="h-full flex flex-col items-center justify-center px-6 text-center">
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center mb-4 shadow-sm"
        >
          <ChevronRight size={22} className="text-indigo-300" />
        </motion.div>
        <p className="text-[13px] font-semibold text-gray-500">Агент не выбран</p>
        <p className="text-[11px] text-gray-400 mt-1">
          Нажмите на агента на доске
        </p>
      </div>
    );
  }

  const phase = phases.find((p) => p.id === agent.phaseId);
  const phaseColor = phase?.color ?? '#6366F1';
  const boundReqs = requirements.filter((r) => agent.requirementIds.includes(r.id));

  const TABS: { id: Tab; label: string; icon: React.ElementType; count?: number }[] = [
    { id: 'general', label: 'Основное', icon: Shield },
    { id: 'prompt', label: 'Промпт', icon: Sparkles },
    { id: 'tools', label: 'Инструменты', icon: Wrench, count: agent.tools.length },
    { id: 'files', label: 'Файлы', icon: FileCode, count: agent.files.length },
    { id: 'contracts', label: 'Контракты', icon: Code2 },
  ];

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={agent.id}
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 12 }}
        transition={{ duration: 0.15 }}
        className="h-full flex flex-col"
      >
        {/* Agent name header */}
        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${phaseColor}15`, border: `1px solid ${phaseColor}30` }}
          >
            <span className="text-sm" style={{ color: phaseColor }}>⚡</span>
          </div>
          <div className="flex-1 min-w-0">
            <input
              value={agent.name}
              onChange={(e) => updateAgent(agent.id, { name: e.target.value })}
              className="text-[14px] font-bold text-gray-800 bg-transparent border-none outline-none w-full p-0 focus:ring-0"
            />
          </div>
          <button
            onClick={() => setSelectedAgent(null)}
            className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <X size={14} className="text-gray-400" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 bg-gray-50/30 px-2 overflow-x-auto flex-shrink-0">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  'flex items-center gap-1 px-2.5 py-2 text-[10px] font-semibold transition-colors relative whitespace-nowrap',
                  tab === t.id ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600',
                )}
              >
                <Icon size={11} />
                {t.label}
                {t.count !== undefined && t.count > 0 && (
                  <span className="ml-0.5 px-1 py-0 text-[8px] bg-indigo-100 text-indigo-600 rounded-full font-bold">
                    {t.count}
                  </span>
                )}
                {tab === t.id && (
                  <motion.div
                    layoutId="inspector-tab"
                    className="absolute bottom-0 left-1 right-1 h-0.5 bg-indigo-500 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto">
          {tab === 'general' && <GeneralTab agent={agent} phase={phase} phases={phases} boundReqs={boundReqs} categories={categories} />}
          {tab === 'prompt' && <PromptTab agent={agent} />}
          {tab === 'tools' && <ToolsTab agent={agent} />}
          {tab === 'files' && <FilesTab agent={agent} />}
          {tab === 'contracts' && <ContractsTab agent={agent} />}
        </div>

        {/* Delete */}
        <div className="px-4 py-3 border-t border-gray-100">
          <button
            onClick={() => { removeAgent(agent.id); setSelectedAgent(null); }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[11px] font-semibold text-red-500 hover:bg-red-50 border border-red-100 transition-colors"
          >
            <Trash2 size={12} /> Удалить агента
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ── General Tab ── */
function GeneralTab({ agent, phase, phases, boundReqs, categories }: any) {
  const updateAgent = useStore((s) => s.updateAgent);
  const unbindRequirement = useStore((s) => s.unbindRequirement);
  const phaseColor = phase?.color ?? '#6366F1';

  return (
    <div className="px-4 py-4 space-y-5">
      {/* Role */}
      <Field label="Роль / Описание">
        <textarea
          value={agent.role}
          onChange={(e) => updateAgent(agent.id, { role: e.target.value })}
          rows={2}
          placeholder="Опишите роль агента…"
          className="w-full px-3 py-2 text-[12px] bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 focus:bg-white resize-none transition-all"
        />
      </Field>

      {/* Phase */}
      <Field label="Фаза">
        <div className="flex flex-wrap gap-1.5">
          {phases.map((p: any) => (
            <button
              key={p.id}
              onClick={() => updateAgent(agent.id, { phaseId: p.id })}
              className={cn(
                'px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-all',
                agent.phaseId === p.id
                  ? 'text-white shadow-sm'
                  : 'border-gray-200 text-gray-500 hover:bg-gray-50',
              )}
              style={agent.phaseId === p.id ? { backgroundColor: p.color, borderColor: p.color } : undefined}
            >
              {p.name}
            </button>
          ))}
        </div>
      </Field>

      {/* Status */}
      <Field label="Статус">
        <div className="flex gap-1.5">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => updateAgent(agent.id, { status: opt.value })}
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold border transition-all',
                agent.status === opt.value ? 'bg-white border-gray-200 shadow-sm' : 'border-transparent text-gray-400 hover:bg-gray-50',
              )}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: opt.color }} />
              {opt.label}
            </button>
          ))}
        </div>
      </Field>

      {/* Model */}
      <Field label="Модель LLM">
        <select
          value={agent.model}
          onChange={(e) => updateAgent(agent.id, { model: e.target.value })}
          className="w-full px-3 py-2 text-[12px] bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 appearance-none cursor-pointer"
        >
          {MODEL_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </Field>

      {/* Requirements */}
      <Field label={`Привязанные требования (${boundReqs.length})`}>
        <div className="space-y-1">
          {boundReqs.length === 0 ? (
            <p className="text-[10px] text-gray-400 italic">Нет. Привяжите из левой панели</p>
          ) : (
            boundReqs.map((r: any) => {
              const cat = categories.find((c: any) => c.id === r.category);
              return (
                <div key={r.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-gray-50 group">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: cat?.color ?? '#6366F1' }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-medium text-gray-700 truncate">{r.title}</div>
                    <div className="text-[9px] text-gray-400">{cat?.name ?? r.category}</div>
                  </div>
                  <button
                    onClick={() => unbindRequirement(agent.id, r.id)}
                    className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded flex items-center justify-center hover:bg-red-50 transition-all"
                  >
                    <X size={10} className="text-red-400" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </Field>

      {/* Notes */}
      <Field label="Заметки">
        <textarea
          value={agent.notes}
          onChange={(e) => updateAgent(agent.id, { notes: e.target.value })}
          rows={3}
          placeholder="Свободные заметки…"
          className="w-full px-3 py-2 text-[11px] bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:bg-white resize-none transition-all"
        />
      </Field>
    </div>
  );
}

/* ── Prompt Tab ── */
function PromptTab({ agent }: { agent: AgentData }) {
  const updateAgent = useStore((s) => s.updateAgent);
  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <Sparkles size={14} className="text-purple-500" />
        <span className="text-[12px] font-bold text-gray-700">Системный промпт</span>
      </div>
      <p className="text-[10px] text-gray-400 leading-relaxed">
        Определяет поведение, роль и ограничения агента. Это ядро каждого агента в ARtex.
      </p>
      <textarea
        value={agent.systemPrompt}
        onChange={(e) => updateAgent(agent.id, { systemPrompt: e.target.value })}
        rows={12}
        placeholder="Ты — агент разведки. Твоя задача: сканировать периметр и собирать информацию о целевой инфраструктуре…"
        className="code-editor w-full"
      />

      {/* Env vars */}
      <Field label="Переменные окружения">
        <EnvVarsEditor agent={agent} />
      </Field>
    </div>
  );
}

/* ── Env vars editor ── */
function EnvVarsEditor({ agent }: { agent: AgentData }) {
  const updateAgent = useStore((s) => s.updateAgent);
  const entries = Object.entries(agent.envVars ?? {});
  const [newKey, setNewKey] = useState('');
  const [newVal, setNewVal] = useState('');

  const add = () => {
    if (!newKey.trim()) return;
    updateAgent(agent.id, { envVars: { ...agent.envVars, [newKey.trim()]: newVal } });
    setNewKey(''); setNewVal('');
  };

  const remove = (key: string) => {
    const copy = { ...agent.envVars };
    delete copy[key];
    updateAgent(agent.id, { envVars: copy });
  };

  return (
    <div className="space-y-1.5">
      {entries.map(([k, v]) => (
        <div key={k} className="flex items-center gap-1.5 group">
          <span className="px-2 py-1 text-[10px] font-mono bg-gray-100 text-gray-600 rounded-md">{k}</span>
          <span className="text-[10px] text-gray-400">=</span>
          <span className="px-2 py-1 text-[10px] font-mono bg-gray-50 text-gray-500 rounded-md flex-1 truncate">{v || '***'}</span>
          <button onClick={() => remove(k)} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500">
            <X size={10} />
          </button>
        </div>
      ))}
      <div className="flex items-center gap-1.5">
        <input value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="KEY" className="flex-1 px-2 py-1 text-[10px] font-mono bg-gray-50 border border-gray-100 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-200" />
        <input value={newVal} onChange={(e) => setNewVal(e.target.value)} placeholder="value" className="flex-1 px-2 py-1 text-[10px] font-mono bg-gray-50 border border-gray-100 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-200" onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button onClick={add} className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center hover:bg-indigo-100"><Plus size={10} className="text-indigo-500" /></button>
      </div>
    </div>
  );
}

/* ── Tools Tab ── */
function ToolsTab({ agent }: { agent: AgentData }) {
  const addToolToAgent = useStore((s) => s.addToolToAgent);
  const updateAgentTool = useStore((s) => s.updateAgentTool);
  const removeToolFromAgent = useStore((s) => s.removeToolFromAgent);

  return (
    <div className="px-4 py-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wrench size={14} className="text-cyan-500" />
          <span className="text-[12px] font-bold text-gray-700">Инструменты агента</span>
        </div>
        <button
          onClick={() => addToolToAgent(agent.id)}
          className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold text-indigo-500 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
        >
          <Plus size={10} /> Добавить
        </button>
      </div>

      {agent.tools.length === 0 && (
        <p className="text-[10px] text-gray-400 italic py-4 text-center">
          Нет инструментов. Добавьте nmap, nuclei, web scraper…
        </p>
      )}

      <AnimatePresence>
        {agent.tools.map((tool) => (
          <motion.div
            key={tool.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-3 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2 group">
              <div className="flex items-center gap-2">
                <input
                  value={tool.name}
                  onChange={(e) => updateAgentTool(agent.id, tool.id, { name: e.target.value })}
                  placeholder="Название (nmap, nuclei…)"
                  className="flex-1 px-2.5 py-1.5 text-[11px] font-semibold bg-white border border-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <button
                  onClick={() => removeToolFromAgent(agent.id, tool.id)}
                  className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded flex items-center justify-center hover:bg-red-50"
                >
                  <Trash2 size={10} className="text-red-400" />
                </button>
              </div>
              <textarea
                value={tool.description}
                onChange={(e) => updateAgentTool(agent.id, tool.id, { description: e.target.value })}
                placeholder="Описание инструмента…"
                rows={2}
                className="w-full px-2.5 py-1.5 text-[10px] bg-white border border-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 resize-none"
              />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ── Files Tab ── */
function FilesTab({ agent }: { agent: AgentData }) {
  const addFileToAgent = useStore((s) => s.addFileToAgent);
  const updateAgentFile = useStore((s) => s.updateAgentFile);
  const removeFileFromAgent = useStore((s) => s.removeFileFromAgent);
  const [expandedFile, setExpandedFile] = useState<string | null>(null);

  const addFile = () => {
    addFileToAgent(agent.id, { name: 'new_file.py', language: 'python', content: '' });
  };

  return (
    <div className="px-4 py-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileCode size={14} className="text-blue-500" />
          <span className="text-[12px] font-bold text-gray-700">Файлы кода</span>
        </div>
        <button
          onClick={addFile}
          className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold text-indigo-500 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
        >
          <Plus size={10} /> Добавить файл
        </button>
      </div>

      {agent.files.length === 0 && (
        <p className="text-[10px] text-gray-400 italic py-4 text-center">
          Нет файлов. Добавьте код агента, конфиги…
        </p>
      )}

      <AnimatePresence>
        {agent.files.map((file) => {
          const isOpen = expandedFile === file.id;
          return (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="rounded-xl border border-gray-100 overflow-hidden">
                {/* File header */}
                <div
                  onClick={() => setExpandedFile(isOpen ? null : file.id)}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <motion.div animate={{ rotate: isOpen ? 90 : 0 }}>
                    <ChevronRight size={11} className="text-gray-400" />
                  </motion.div>
                  <FileCode size={12} className="text-blue-400" />
                  <input
                    value={file.name}
                    onChange={(e) => { e.stopPropagation(); updateAgentFile(agent.id, file.id, { name: e.target.value }); }}
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 text-[11px] font-mono font-medium bg-transparent border-none outline-none text-gray-700 p-0"
                  />
                  <select
                    value={file.language}
                    onChange={(e) => { e.stopPropagation(); updateAgentFile(agent.id, file.id, { language: e.target.value }); }}
                    onClick={(e) => e.stopPropagation()}
                    className="text-[9px] bg-white border border-gray-200 rounded-md px-1.5 py-0.5 focus:outline-none cursor-pointer"
                  >
                    {LANG_OPTIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeFileFromAgent(agent.id, file.id); }}
                    className="w-5 h-5 rounded flex items-center justify-center hover:bg-red-50"
                  >
                    <Trash2 size={10} className="text-red-400" />
                  </button>
                </div>

                {/* File content */}
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="overflow-hidden"
                    >
                      <textarea
                        value={file.content}
                        onChange={(e) => updateAgentFile(agent.id, file.id, { content: e.target.value })}
                        rows={10}
                        placeholder="// Код агента…"
                        className="code-editor w-full rounded-none border-0 border-t border-gray-100"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/* ── Contracts Tab ── */
function ContractsTab({ agent }: { agent: AgentData }) {
  const updateAgent = useStore((s) => s.updateAgent);
  return (
    <div className="px-4 py-4 space-y-5">
      <Field label="Входной контракт (JSON Schema)">
        <textarea
          value={agent.inputSchema}
          onChange={(e) => updateAgent(agent.id, { inputSchema: e.target.value })}
          rows={6}
          placeholder={'{\n  "type": "object",\n  "properties": {\n    "scope": { "type": "string" },\n    "targets": { "type": "array" }\n  }\n}'}
          className="code-editor w-full"
        />
      </Field>
      <Field label="Выходной контракт (JSON Schema)">
        <textarea
          value={agent.outputSchema}
          onChange={(e) => updateAgent(agent.id, { outputSchema: e.target.value })}
          rows={6}
          placeholder={'{\n  "type": "object",\n  "properties": {\n    "findings": { "type": "array" },\n    "confidence": { "type": "number" }\n  }\n}'}
          className="code-editor w-full"
        />
      </Field>
    </div>
  );
}

/* ── Shared ── */
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">
        {label}
      </label>
      {children}
    </div>
  );
}

// Re-export type for tabs
import type { AgentData } from '../model/types';
const STATUS_OPTIONS_EXPORT = STATUS_OPTIONS;
