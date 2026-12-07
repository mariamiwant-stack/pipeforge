/* ──────────────────────────────────────────────
   LaunchPanel — полная конфигурация перед запуском
   ────────────────────────────────────────────── */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Rocket, Target, Shield, Zap, Wallet, Cpu, Wrench,
  FileText, Bell, Plus, X, Trash2, ChevronDown,
  AlertTriangle, CheckCircle2, Eye, EyeOff, GripVertical,
  Clock, Globe, Lock, Code2, Play,
} from 'lucide-react';
import { cn } from '../ui/cn';
import {
  type LaunchConfig,
  DEFAULT_LAUNCH_CONFIG,
  validateConfig,
} from './launchTypes';

// ── Reusable components ──

function Section({ icon: Icon, title, desc, color, children, defaultOpen = false }: {
  icon: React.ElementType; title: string; desc: string; color: string;
  children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden transition-shadow hover:shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-gray-50/50 transition-colors"
      >
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${color}12`, border: `1px solid ${color}20` }}>
          <Icon size={17} style={{ color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-bold text-gray-800">{title}</div>
          <div className="text-[10px] text-gray-400 mt-0.5">{desc}</div>
        </div>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={16} className="text-gray-400" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4 border-t border-gray-50 pt-4">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
        {label}
        {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, mono, type = 'text' }: {
  value: string; onChange: (v: string) => void; placeholder?: string; mono?: boolean; type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        'w-full px-3 py-2 text-[12px] bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 focus:bg-white transition-all',
        mono && 'font-mono',
      )}
    />
  );
}

function NumberInput({ value, onChange, min, max, step = 1 }: {
  value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number;
}) {
  return (
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      min={min} max={max} step={step}
      className="w-full px-3 py-2 text-[12px] font-mono bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 focus:bg-white transition-all"
    />
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer group">
      <div className={cn(
        'w-8 h-[18px] rounded-full transition-colors relative flex-shrink-0',
        checked ? 'bg-indigo-500' : 'bg-gray-200',
      )}>
        <motion.div
          animate={{ x: checked ? 14 : 2 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute top-[2px] w-[14px] h-[14px] rounded-full bg-white shadow-sm"
        />
      </div>
      <span className="text-[11px] text-gray-600 group-hover:text-gray-800 transition-colors">{label}</span>
    </label>
  );
}

function TagList({ tags, onChange, placeholder }: {
  tags: string[]; onChange: (t: string[]) => void; placeholder: string;
}) {
  const [input, setInput] = useState('');
  const add = () => {
    if (input.trim() && !tags.includes(input.trim())) {
      onChange([...tags, input.trim()]);
      setInput('');
    }
  };
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap gap-1">
        {tags.map((t, i) => (
          <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-medium rounded-lg">
            {t}
            <button onClick={() => onChange(tags.filter((_, j) => j !== i))} className="hover:text-red-500">
              <X size={9} />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-1.5">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())}
          placeholder={placeholder}
          className="flex-1 px-3 py-1.5 text-[11px] font-mono bg-gray-50 border border-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
        <button onClick={add} className="px-2.5 py-1.5 text-[10px] font-semibold text-indigo-500 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">
          <Plus size={12} />
        </button>
      </div>
    </div>
  );
}

function Select({ value, onChange, options }: {
  value: string; onChange: (v: string) => void; options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 text-[12px] bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 appearance-none cursor-pointer"
    >
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function Slider({ value, onChange, min, max, step = 1, label }: {
  value: number; onChange: (v: number) => void; min: number; max: number; step?: number; label?: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        {label && <span className="text-[10px] text-gray-400">{label}</span>}
        <span className="text-[11px] font-mono font-bold text-indigo-600">{value}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none bg-gray-200 accent-indigo-500 cursor-pointer"
      />
      <div className="flex justify-between text-[9px] text-gray-300">
        <span>{min}</span><span>{max}</span>
      </div>
    </div>
  );
}

// ── Credential row ──
function CredentialRow({ cred, onChange, onRemove }: {
  cred: { role: string; login: string; password: string; token: string };
  onChange: (c: typeof cred) => void;
  onRemove: () => void;
}) {
  const [showPass, setShowPass] = useState(false);
  return (
    <div className="flex items-start gap-2 p-3 rounded-xl bg-gray-50/50 border border-gray-100 group">
      <div className="flex-1 grid grid-cols-2 gap-2">
        <input value={cred.role} onChange={(e) => onChange({ ...cred, role: e.target.value })} placeholder="Роль (user, admin)" className="px-2 py-1.5 text-[10px] bg-white border border-gray-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-200" />
        <input value={cred.login} onChange={(e) => onChange({ ...cred, login: e.target.value })} placeholder="Логин" className="px-2 py-1.5 text-[10px] bg-white border border-gray-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-200" />
        <div className="relative">
          <input type={showPass ? 'text' : 'password'} value={cred.password} onChange={(e) => onChange({ ...cred, password: e.target.value })} placeholder="Пароль" className="w-full px-2 py-1.5 pr-7 text-[10px] bg-white border border-gray-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-200" />
          <button onClick={() => setShowPass(!showPass)} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400">
            {showPass ? <EyeOff size={10} /> : <Eye size={10} />}
          </button>
        </div>
        <input value={cred.token} onChange={(e) => onChange({ ...cred, token: e.target.value })} placeholder="Token / API key" className="px-2 py-1.5 text-[10px] font-mono bg-white border border-gray-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-200" />
      </div>
      <button onClick={onRemove} className="opacity-0 group-hover:opacity-100 mt-1.5 text-red-400 hover:text-red-500 transition-all">
        <Trash2 size={12} />
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════

const MODEL_OPTIONS = [
  { value: 'claude-opus-4', label: 'Claude Opus 4' },
  { value: 'claude-sonnet-4', label: 'Claude Sonnet 4' },
  { value: 'gpt-4o', label: 'GPT-4o' },
  { value: 'gpt-4o-mini', label: 'GPT-4o Mini' },
  { value: 'o3', label: 'o3' },
  { value: 'deepseek-r1', label: 'DeepSeek R1' },
  { value: 'local', label: 'Локальная модель' },
];

const PRIORITY_OPTIONS = [
  { id: 'auth_bypass', label: 'Обход аутентификации', color: '#EF4444' },
  { id: 'business_logic', label: 'Бизнес-логика', color: '#8B5CF6' },
  { id: 'injection', label: 'Инъекции (SQLi, XSS, SSTI)', color: '#F59E0B' },
  { id: 'idor', label: 'IDOR', color: '#3B82F6' },
  { id: 'ssrf', label: 'SSRF', color: '#06B6D4' },
  { id: 'race_condition', label: 'Race Conditions', color: '#10B981' },
  { id: 'configuration', label: 'Конфигурация / Disclosure', color: '#6B7280' },
];

export default function LaunchPanel({ onClose }: { onClose: () => void }) {
  const [config, setConfig] = useState<LaunchConfig>(JSON.parse(JSON.stringify(DEFAULT_LAUNCH_CONFIG)));
  const [activeTab, setActiveTab] = useState(0);

  const update = <K extends keyof LaunchConfig>(block: K, patch: Partial<LaunchConfig[K]>) => {
    setConfig((prev) => ({ ...prev, [block]: { ...prev[block], ...patch } }));
  };

  const errors = validateConfig(config);
  const canLaunch = errors.length === 0;

  const tabs = [
    { icon: Target, label: 'Цель', color: '#EF4444', required: true },
    { icon: Shield, label: 'Скоуп', color: '#F59E0B', required: true },
    { icon: Zap, label: 'Стратегия', color: '#8B5CF6', required: true },
    { icon: Wallet, label: 'Бюджет', color: '#10B981', required: true },
    { icon: Cpu, label: 'Модели', color: '#3B82F6', required: true },
    { icon: Wrench, label: 'Инструменты', color: '#06B6D4', required: false },
    { icon: FileText, label: 'Отчёт', color: '#EC4899', required: false },
    { icon: Bell, label: 'Оповещения', color: '#F97316', required: false },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="w-[900px] max-h-[85vh] bg-[#FAFBFC] rounded-3xl shadow-[0_32px_128px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 bg-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl animated-gradient flex items-center justify-center shadow-lg">
              <Rocket size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-[16px] font-extrabold text-gray-800">Запуск миссии</h2>
              <p className="text-[10px] text-gray-400">Настройте параметры перед запуском ARtex</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-gray-100 transition-colors">
            <X size={16} className="text-gray-400" />
          </button>
        </div>

        {/* Tab bar */}
        <div className="flex border-b border-gray-100 bg-white px-4 overflow-x-auto flex-shrink-0">
          {tabs.map((tab, i) => {
            const Icon = tab.icon;
            return (
              <button
                key={i}
                onClick={() => setActiveTab(i)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-2.5 text-[10px] font-semibold whitespace-nowrap transition-colors relative',
                  activeTab === i ? 'text-gray-800' : 'text-gray-400 hover:text-gray-600',
                )}
              >
                <Icon size={12} style={{ color: activeTab === i ? tab.color : undefined }} />
                {tab.label}
                {tab.required && <span className="w-1 h-1 rounded-full bg-red-400 flex-shrink-0" />}
                {activeTab === i && (
                  <motion.div layoutId="launch-tab" className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full" style={{ backgroundColor: tab.color }} />
                )}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {activeTab === 0 && <TargetTab config={config} update={update} />}
          {activeTab === 1 && <ScopeTab config={config} update={update} />}
          {activeTab === 2 && <StrategyTab config={config} update={update} />}
          {activeTab === 3 && <BudgetTab config={config} update={update} />}
          {activeTab === 4 && <ModelsTab config={config} update={update} />}
          {activeTab === 5 && <ToolsTab config={config} update={update} />}
          {activeTab === 6 && <ReportTab config={config} update={update} />}
          {activeTab === 7 && <NotificationsTab config={config} update={update} />}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-white flex items-center justify-between flex-shrink-0">
          <div className="flex-1">
            {errors.length > 0 && (
              <div className="flex items-center gap-2 text-[11px] text-amber-600">
                <AlertTriangle size={13} />
                <span>{errors[0]}</span>
                {errors.length > 1 && <span className="text-gray-400">и ещё {errors.length - 1}</span>}
              </div>
            )}
            {canLaunch && (
              <div className="flex items-center gap-2 text-[11px] text-emerald-600">
                <CheckCircle2 size={13} />
                <span>Конфигурация валидна. Готов к запуску.</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 text-[12px] font-medium text-gray-500 hover:bg-gray-100 rounded-xl transition-colors">
              Отмена
            </button>
            <motion.button
              whileHover={{ scale: canLaunch ? 1.03 : 1 }}
              whileTap={{ scale: canLaunch ? 0.97 : 1 }}
              disabled={!canLaunch}
              className={cn(
                'flex items-center gap-2 px-5 py-2.5 rounded-xl text-[12px] font-bold transition-all',
                canLaunch
                  ? 'text-white animated-gradient shadow-lg hover:shadow-xl cursor-pointer'
                  : 'text-gray-400 bg-gray-100 cursor-not-allowed',
              )}
            >
              <Play size={14} />
              Запустить ARtex
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════
// TAB CONTENTS
// ═══════════════════════════════════════════

type UpdateFn = <K extends keyof LaunchConfig>(block: K, patch: Partial<LaunchConfig[K]>) => void;

function TargetTab({ config, update }: { config: LaunchConfig; update: UpdateFn }) {
  const t = config.target;
  return (
    <div className="space-y-4">
      <Field label="URL цели" required>
        <TextInput value={t.primaryUrl} onChange={(v) => update('target', { primaryUrl: v })} placeholder="https://app.target.com" mono />
      </Field>
      <Field label="Дополнительные URL">
        <TagList tags={t.additionalUrls} onChange={(v) => update('target', { additionalUrls: v })} placeholder="https://api.target.com" />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Тип цели" required>
          <Select value={t.targetType} onChange={(v) => update('target', { targetType: v as any })} options={[
            { value: 'web_app', label: '🌐 Веб-приложение' },
            { value: 'api_only', label: '⚡ Только API' },
            { value: 'mobile_backend', label: '📱 Mobile Backend' },
            { value: 'full_infra', label: '🏗 Полная инфраструктура' },
          ]} />
        </Field>
        <Field label="Документация API">
          <TextInput value={t.apiDocsUrl} onChange={(v) => update('target', { apiDocsUrl: v })} placeholder="https://api.target.com/docs" mono />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Известный стек">
          <TextInput value={t.knownTechStack} onChange={(v) => update('target', { knownTechStack: v })} placeholder="Django 4.2, PostgreSQL, Redis" />
        </Field>
        <Field label="Известный WAF">
          <TextInput value={t.knownWaf} onChange={(v) => update('target', { knownWaf: v })} placeholder="Cloudflare, AWS WAF" />
        </Field>
      </div>
      <Toggle checked={t.sourceAccess} onChange={(v) => update('target', { sourceAccess: v })} label="Есть доступ к исходному коду (white-box)" />
      {t.sourceAccess && (
        <Field label="Git репозиторий">
          <TextInput value={t.sourceRepo} onChange={(v) => update('target', { sourceRepo: v })} placeholder="https://github.com/..." mono />
        </Field>
      )}
      <Field label="Тестовые аккаунты">
        <div className="space-y-2">
          {t.credentials.map((c, i) => (
            <CredentialRow key={i} cred={c}
              onChange={(nc) => { const creds = [...t.credentials]; creds[i] = nc; update('target', { credentials: creds }); }}
              onRemove={() => update('target', { credentials: t.credentials.filter((_, j) => j !== i) })} />
          ))}
          <button
            onClick={() => update('target', { credentials: [...t.credentials, { role: '', login: '', password: '', token: '' }] })}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-dashed border-gray-200 hover:border-indigo-200 hover:bg-indigo-50/30 text-[11px] font-medium text-indigo-500 transition-all"
          >
            <Plus size={12} /> Добавить аккаунт
          </button>
        </div>
      </Field>
    </div>
  );
}

function ScopeTab({ config, update }: { config: LaunchConfig; update: UpdateFn }) {
  const s = config.scope;
  const actionLabels: Record<string, { label: string; desc: string; danger?: boolean }> = {
    passiveRecon: { label: 'Пассивная разведка', desc: 'DNS, WHOIS, CT logs' },
    activeScan: { label: 'Активное сканирование', desc: 'Port scan, crawl, fingerprint' },
    authTesting: { label: 'Тестирование аутентификации', desc: 'Login attempts, token manipulation' },
    injectionTesting: { label: 'Тестирование инъекций', desc: 'SQLi, XSS, SSRF, SSTI' },
    exploitPoc: { label: 'Создание PoC', desc: 'Рабочий proof-of-concept' },
    exploitFull: { label: 'Полная эксплуатация', desc: 'Полный exploit chain', danger: true },
    dataExtractionProof: { label: 'Доказательство доступа', desc: 'Показать структуру данных (без реальных данных)' },
    destructiveActions: { label: 'Деструктивные действия', desc: 'DoS, удаление, модификация', danger: true },
  };
  return (
    <div className="space-y-4">
      <Field label="Whitelist доменов/IP" required>
        <TagList tags={s.whitelist} onChange={(v) => update('scope', { whitelist: v })} placeholder="*.target.com, 10.0.0.0/24" />
      </Field>
      <Field label="Blacklist (никогда не трогать)">
        <TagList tags={s.blacklist} onChange={(v) => update('scope', { blacklist: v })} placeholder="production-db.target.com" />
      </Field>
      <Field label="Разрешённые действия">
        <div className="space-y-1.5">
          {Object.entries(actionLabels).map(([key, { label, desc, danger }]) => (
            <div key={key} className={cn('flex items-center justify-between px-3 py-2 rounded-xl', danger ? 'bg-red-50/30' : 'bg-gray-50/50')}>
              <div>
                <div className={cn('text-[11px] font-semibold', danger ? 'text-red-600' : 'text-gray-700')}>{label}</div>
                <div className="text-[9px] text-gray-400">{desc}</div>
              </div>
              <Toggle
                checked={(s.allowedActions as any)[key]}
                onChange={(v) => update('scope', { allowedActions: { ...s.allowedActions, [key]: v } })}
                label=""
              />
            </div>
          ))}
        </div>
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Rate limit (req/s)">
          <Slider value={s.rateLimitRps} onChange={(v) => update('scope', { rateLimitRps: v })} min={1} max={200} />
        </Field>
        <Field label="Макс. попыток логина / аккаунт">
          <NumberInput value={s.maxLoginAttemptsPerAccount} onChange={(v) => update('scope', { maxLoginAttemptsPerAccount: v })} min={1} max={20} />
        </Field>
      </div>
      <div className="p-3 rounded-xl border border-gray-100 bg-gray-50/30 space-y-2">
        <Toggle checked={s.timeWindow.enabled} onChange={(v) => update('scope', { timeWindow: { ...s.timeWindow, enabled: v } })} label="Временное окно (тестировать только в указанное время)" />
        {s.timeWindow.enabled && (
          <div className="grid grid-cols-3 gap-2 mt-2">
            <div>
              <span className="text-[9px] text-gray-400">С</span>
              <TextInput value={s.timeWindow.start} onChange={(v) => update('scope', { timeWindow: { ...s.timeWindow, start: v } })} placeholder="22:00" />
            </div>
            <div>
              <span className="text-[9px] text-gray-400">До</span>
              <TextInput value={s.timeWindow.end} onChange={(v) => update('scope', { timeWindow: { ...s.timeWindow, end: v } })} placeholder="06:00" />
            </div>
            <div>
              <span className="text-[9px] text-gray-400">Часовой пояс</span>
              <TextInput value={s.timeWindow.timezone} onChange={(v) => update('scope', { timeWindow: { ...s.timeWindow, timezone: v } })} placeholder="Europe/Moscow" />
            </div>
          </div>
        )}
      </div>
      <Field label="Особые правила (свободный текст)">
        <textarea
          value={s.specialRules}
          onChange={(e) => update('scope', { specialRules: e.target.value })}
          rows={3}
          placeholder="Не трогать /api/billing. Не создавать пользователей в production..."
          className="w-full px-3 py-2 text-[11px] bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:bg-white resize-none transition-all"
        />
      </Field>
    </div>
  );
}

function StrategyTab({ config, update }: { config: LaunchConfig; update: UpdateFn }) {
  const st = config.strategy;
  const modes: { value: string; label: string; desc: string; color: string; icon: React.ElementType }[] = [
    { value: 'speed_run', label: '⚡ Быстрый удар', desc: 'Low-hanging fruit за 5 минут. 3 LLM-вызова.', color: '#10B981', icon: Zap },
    { value: 'deep_dive', label: '🔍 Глубокое погружение', desc: 'Полная модель, pipeline parallelism. ~60 мин.', color: '#3B82F6', icon: Target },
    { value: 'zero_day_hunt', label: '🎯 Охота на 0-day', desc: 'Creative mode, бизнес-логика, chain synthesis. ~4 часа.', color: '#EF4444', icon: Rocket },
  ];
  return (
    <div className="space-y-4">
      <Field label="Режим запуска" required>
        <div className="space-y-2">
          {modes.map((m) => (
            <button
              key={m.value}
              onClick={() => update('strategy', { initialMode: m.value as any })}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all text-left',
                st.initialMode === m.value ? 'border-current shadow-sm' : 'border-gray-100 hover:border-gray-200',
              )}
              style={st.initialMode === m.value ? { borderColor: m.color } : undefined}
            >
              <div className="text-xl">{m.label.slice(0, 2)}</div>
              <div className="flex-1">
                <div className="text-[12px] font-bold text-gray-800">{m.label.slice(2).trim()}</div>
                <div className="text-[10px] text-gray-400">{m.desc}</div>
              </div>
              {st.initialMode === m.value && <CheckCircle2 size={16} style={{ color: m.color }} />}
            </button>
          ))}
        </div>
      </Field>
      <Toggle checked={st.autoEscalate} onChange={(v) => update('strategy', { autoEscalate: v })} label="Автоматически переключать режимы по результатам" />
      <Field label="Приоритет классов уязвимостей (перетащите для порядка)">
        <div className="space-y-1">
          {PRIORITY_OPTIONS.map((p) => {
            const active = st.priorityClasses.includes(p.id);
            return (
              <div key={p.id}
                className={cn('flex items-center gap-2 px-3 py-2 rounded-xl transition-colors', active ? 'bg-gray-50' : 'opacity-40')}
              >
                <GripVertical size={12} className="text-gray-300" />
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                <span className="text-[11px] font-medium text-gray-700 flex-1">{p.label}</span>
                <Toggle checked={active} onChange={(v) => {
                  const next = v ? [...st.priorityClasses, p.id] : st.priorityClasses.filter((x) => x !== p.id);
                  update('strategy', { priorityClasses: next });
                }} label="" />
              </div>
            );
          })}
        </div>
      </Field>
      <Field label="Фокус-эндпоинты (если знаете где копать)">
        <TagList tags={st.focusEndpoints} onChange={(v) => update('strategy', { focusEndpoints: v })} placeholder="/api/export, /api/payment/callback" />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Глубина мутаций">
          <Slider value={st.maxMutationDepth} onChange={(v) => update('strategy', { maxMutationDepth: v })} min={1} max={10} label="Сколько раз мутировать проваленную гипотезу" />
        </Field>
        <Field label="Минимальная новизна">
          <Slider value={st.minNovelty} onChange={(v) => update('strategy', { minNovelty: v })} min={0} max={1} step={0.1} label="0.3 = норма, 0.7 = только нестандартные" />
        </Field>
      </div>
    </div>
  );
}

function BudgetTab({ config, update }: { config: LaunchConfig; update: UpdateFn }) {
  const b = config.budget;
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100">
        <div className="text-[11px] font-bold text-indigo-700 mb-1">Оценка стоимости</div>
        <div className="text-[10px] text-indigo-500">
          ~${(b.maxOpusCalls * 1.0 + b.maxGpt4oCalls * 0.1 + (b.maxLlmCalls - b.maxOpusCalls - b.maxGpt4oCalls) * 0.02).toFixed(0)}-{(b.maxOpusCalls * 2.0 + b.maxGpt4oCalls * 0.2 + (b.maxLlmCalls - b.maxOpusCalls - b.maxGpt4oCalls) * 0.03).toFixed(0)} за прогон
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Макс. LLM-вызовов">
          <Slider value={b.maxLlmCalls} onChange={(v) => update('budget', { maxLlmCalls: v })} min={5} max={1000} step={5} />
        </Field>
        <Field label="Макс. время (мин)">
          <Slider value={b.maxTimeMinutes} onChange={(v) => update('budget', { maxTimeMinutes: v })} min={1} max={480} step={5} />
        </Field>
        <Field label="Макс. Opus вызовов">
          <Slider value={b.maxOpusCalls} onChange={(v) => update('budget', { maxOpusCalls: v })} min={0} max={100} />
        </Field>
        <Field label="Макс. GPT-4o вызовов">
          <Slider value={b.maxGpt4oCalls} onChange={(v) => update('budget', { maxGpt4oCalls: v })} min={0} max={500} />
        </Field>
        <Field label="Макс. запросов к цели">
          <Slider value={b.maxRequestsToTarget} onChange={(v) => update('budget', { maxRequestsToTarget: v })} min={100} max={50000} step={100} />
        </Field>
        <Field label="Параллельных слотов">
          <Slider value={b.parallelExecutorSlots} onChange={(v) => update('budget', { parallelExecutorSlots: v })} min={1} max={20} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Toggle checked={b.stopOnFirstCritical} onChange={(v) => update('budget', { stopOnFirstCritical: v })} label="Остановиться при первом Critical" />
        <div>
          <span className="text-[10px] text-gray-400">Остановиться после N находок (0 = нет)</span>
          <NumberInput value={b.stopOnFindingsCount} onChange={(v) => update('budget', { stopOnFindingsCount: v })} min={0} max={100} />
        </div>
      </div>
    </div>
  );
}

function ModelsTab({ config, update }: { config: LaunchConfig; update: UpdateFn }) {
  const m = config.models;
  const agents: { key: keyof typeof m; label: string; desc: string }[] = [
    { key: 'hypothesisGenerator', label: 'Генератор гипотез', desc: 'Ядро — нужен лучший reasoning' },
    { key: 'crossSignalCorrelator', label: 'Коррелятор сигналов', desc: 'Корреляции — глубокий reasoning' },
    { key: 'orchestrator', label: 'Оркестратор', desc: 'Решения — быстрый и умный' },
    { key: 'payloadCrafter', label: 'Крафтер пэйлоадов', desc: 'Точный генератор payload' },
    { key: 'exploitExecutor', label: 'Исполнитель проверок', desc: 'Анализ ответов' },
    { key: 'independentVerifier', label: 'Независимый верификатор', desc: 'Слепая перепроверка' },
    { key: 'pocBuilder', label: 'Сборщик PoC', desc: 'Генерация кода' },
    { key: 'reportGenerator', label: 'Генератор отчёта', desc: 'Текст + нарратив' },
    { key: 'scopeGuard', label: 'Страж скоупа', desc: 'Простая валидация' },
    { key: 'progressTracker', label: 'Трекер прогресса', desc: 'Метрики' },
  ];
  return (
    <div className="space-y-4">
      <Field label="API ключи" required>
        <div className="space-y-2">
          <TextInput value={m.openaiApiKey} onChange={(v) => update('models', { openaiApiKey: v })} placeholder="sk-... (OpenAI)" mono type="password" />
          <TextInput value={m.anthropicApiKey} onChange={(v) => update('models', { anthropicApiKey: v })} placeholder="sk-ant-... (Anthropic)" mono type="password" />
          <TextInput value={m.localEndpoint} onChange={(v) => update('models', { localEndpoint: v })} placeholder="http://localhost:8080/v1 (локальная модель)" mono />
        </div>
      </Field>
      <Field label="Модели по агентам">
        <div className="space-y-1.5">
          {agents.map((a) => (
            <div key={a.key} className="flex items-center gap-3 px-3 py-2 rounded-xl bg-gray-50/50">
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-semibold text-gray-700">{a.label}</div>
                <div className="text-[9px] text-gray-400">{a.desc}</div>
              </div>
              <select
                value={m[a.key] as string}
                onChange={(e) => update('models', { [a.key]: e.target.value })}
                className="px-2 py-1 text-[10px] bg-white border border-gray-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-200 cursor-pointer"
              >
                {MODEL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          ))}
        </div>
      </Field>
    </div>
  );
}

function ToolsTab({ config, update }: { config: LaunchConfig; update: UpdateFn }) {
  const t = config.tools;
  return (
    <div className="space-y-4">
      <Field label="Разведка">
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(t.recon).map(([k, v]) => (
            <Toggle key={k} checked={v} onChange={(val) => update('tools', { recon: { ...t.recon, [k]: val } })} label={k} />
          ))}
        </div>
      </Field>
      <Field label="Эксплуатация">
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(t.exploitation).map(([k, v]) => (
            <Toggle key={k} checked={v} onChange={(val) => update('tools', { exploitation: { ...t.exploitation, [k]: val } })} label={k} />
          ))}
        </div>
      </Field>
      <Field label="Наблюдение">
        <div className="space-y-2">
          <TextInput value={t.observation.collaboratorServer} onChange={(v) => update('tools', { observation: { ...t.observation, collaboratorServer: v } })} placeholder="collab.example.com (DNS callback)" mono />
        </div>
      </Field>
      <Field label="Прокси">
        <Toggle checked={t.proxy.enabled} onChange={(v) => update('tools', { proxy: { ...t.proxy, enabled: v } })} label="Использовать прокси (Burp Suite / mitmproxy)" />
        {t.proxy.enabled && (
          <TextInput value={t.proxy.url} onChange={(v) => update('tools', { proxy: { ...t.proxy, url: v } })} placeholder="http://127.0.0.1:8080" mono />
        )}
      </Field>
    </div>
  );
}

function ReportTab({ config, update }: { config: LaunchConfig; update: UpdateFn }) {
  const r = config.reporting;
  const includes: { key: keyof typeof r.include; label: string }[] = [
    { key: 'executiveSummary', label: 'Executive Summary' },
    { key: 'technicalDetails', label: 'Технические детали' },
    { key: 'pocScripts', label: 'PoC-скрипты' },
    { key: 'curlCommands', label: 'curl-команды' },
    { key: 'remediationAdvice', label: 'Рекомендации по фиксу' },
    { key: 'uncheckedHypotheses', label: 'Непроверенные гипотезы' },
    { key: 'coverageMap', label: 'Карта покрытия' },
    { key: 'cleanupSteps', label: 'Шаги cleanup' },
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Формат">
          <Select value={r.format} onChange={(v) => update('reporting', { format: v as any })} options={[
            { value: 'markdown', label: '📝 Markdown' },
            { value: 'html', label: '🌐 HTML' },
            { value: 'pdf', label: '📄 PDF' },
            { value: 'json', label: '📦 JSON' },
          ]} />
        </Field>
        <Field label="Язык">
          <Select value={r.language} onChange={(v) => update('reporting', { language: v as any })} options={[
            { value: 'ru', label: '🇷🇺 Русский' },
            { value: 'en', label: '🇺🇸 English' },
          ]} />
        </Field>
      </div>
      <Field label="Включить в отчёт">
        <div className="grid grid-cols-2 gap-1.5">
          {includes.map(({ key, label }) => (
            <Toggle key={key} checked={r.include[key]} onChange={(v) => update('reporting', { include: { ...r.include, [key]: v } })} label={label} />
          ))}
        </div>
      </Field>
      <TextInput value={r.outputPath} onChange={(v) => update('reporting', { outputPath: v })} placeholder="./reports/" mono />
    </div>
  );
}

function NotificationsTab({ config, update }: { config: LaunchConfig; update: UpdateFn }) {
  const n = config.notifications;
  return (
    <div className="space-y-4">
      <Field label="Когда уведомлять">
        <div className="space-y-1.5">
          <Toggle checked={n.onCriticalFound} onChange={(v) => update('notifications', { onCriticalFound: v })} label="🔴 Найден Critical" />
          <Toggle checked={n.onChainFound} onChange={(v) => update('notifications', { onChainFound: v })} label="🔗 Собрана цепочка атаки" />
          <Toggle checked={n.onBudget80Percent} onChange={(v) => update('notifications', { onBudget80Percent: v })} label="💰 80% бюджета израсходовано" />
          <Toggle checked={n.onModeSwitch} onChange={(v) => update('notifications', { onModeSwitch: v })} label="🔄 Переключение режима" />
          <Toggle checked={n.onScopeViolationAttempt} onChange={(v) => update('notifications', { onScopeViolationAttempt: v })} label="🚫 Попытка выхода за скоуп" />
        </div>
      </Field>
      <Field label="Telegram">
        <div className="grid grid-cols-2 gap-2">
          <TextInput value={n.telegramBotToken} onChange={(v) => update('notifications', { telegramBotToken: v })} placeholder="Bot token" mono type="password" />
          <TextInput value={n.telegramChatId} onChange={(v) => update('notifications', { telegramChatId: v })} placeholder="Chat ID" mono />
        </div>
      </Field>
      <Field label="Slack">
        <TextInput value={n.slackWebhook} onChange={(v) => update('notifications', { slackWebhook: v })} placeholder="https://hooks.slack.com/..." mono />
      </Field>
      <Field label="Email">
        <TextInput value={n.email} onChange={(v) => update('notifications', { email: v })} placeholder="security@company.com" />
      </Field>
    </div>
  );
}
