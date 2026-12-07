/* ──────────────────────────────────────────────
   Linter Panel v2 — Russian
   ────────────────────────────────────────────── */
import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle, AlertCircle, Info, ChevronUp, ChevronDown, CheckCircle2, Sparkles,
} from 'lucide-react';
import { useStore } from '../model/store';
import { runLinter } from './rules';
import type { LintSeverity } from '../model/types';
import { cn } from '../ui/cn';

const SEV: Record<LintSeverity, { icon: React.ElementType; color: string }> = {
  error:   { icon: AlertCircle,   color: '#EF4444' },
  warning: { icon: AlertTriangle, color: '#F59E0B' },
  info:    { icon: Info,          color: '#3B82F6' },
};

export default function LinterPanel() {
  const agents = useStore((s) => s.agents);
  const connections = useStore((s) => s.connections);
  const requirements = useStore((s) => s.requirements);
  const phases = useStore((s) => s.phases);
  const categories = useStore((s) => s.categories);
  const setSelectedAgent = useStore((s) => s.setSelectedAgent);
  const setHighlightedAgent = useStore((s) => s.setHighlightedAgent);
  const [expanded, setExpanded] = useState(false);

  const issues = useMemo(
    () => runLinter(agents, connections, requirements, phases, categories),
    [agents, connections, requirements, phases, categories],
  );

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warnCount = issues.filter((i) => i.severity === 'warning').length;
  const infoCount = issues.filter((i) => i.severity === 'info').length;

  const handleClick = (agentId?: string) => {
    if (agentId) {
      setSelectedAgent(agentId);
      setHighlightedAgent(agentId);
      setTimeout(() => setHighlightedAgent(null), 1500);
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-sm border-t border-gray-100">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 px-4 py-2.5 hover:bg-gray-50/50 transition-colors"
      >
        {issues.length === 0 ? (
          <div className="flex items-center gap-2">
            <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 2, repeat: Infinity }}>
              <Sparkles size={14} className="text-emerald-500" />
            </motion.div>
            <span className="text-[12px] font-semibold text-emerald-600">Всё чисто ✓</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-gray-400" />
            <span className="text-[12px] font-semibold text-gray-600">Линтер</span>
          </div>
        )}

        <div className="flex items-center gap-3 flex-1">
          {errorCount > 0 && (
            <span className="flex items-center gap-1 text-[11px] font-bold text-red-500">
              <AlertCircle size={12} /> {errorCount} {errorCount === 1 ? 'ошибка' : errorCount < 5 ? 'ошибки' : 'ошибок'}
            </span>
          )}
          {warnCount > 0 && (
            <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-500">
              <AlertTriangle size={12} /> {warnCount}
            </span>
          )}
          {infoCount > 0 && (
            <span className="flex items-center gap-1 text-[11px] text-gray-400">
              <Info size={12} /> {infoCount}
            </span>
          )}
        </div>

        {issues.length > 0 && (
          expanded
            ? <ChevronDown size={14} className="text-gray-400" />
            : <ChevronUp size={14} className="text-gray-400" />
        )}
      </button>

      <AnimatePresence>
        {expanded && issues.length > 0 && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.15 }}
            className="overflow-hidden border-t border-gray-100"
          >
            <div className="max-h-52 overflow-y-auto divide-y divide-gray-50">
              {issues.map((issue) => {
                const cfg = SEV[issue.severity];
                const Icon = cfg.icon;
                return (
                  <button
                    key={issue.id}
                    onClick={() => handleClick(issue.agentId)}
                    className="w-full flex items-start gap-2.5 px-4 py-2.5 text-left hover:bg-gray-50 transition-colors"
                  >
                    <Icon size={13} className="flex-shrink-0 mt-0.5" style={{ color: cfg.color }} />
                    <span className="text-[11px] text-gray-600 leading-relaxed">{issue.message}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
