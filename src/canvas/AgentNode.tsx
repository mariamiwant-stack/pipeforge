/* ──────────────────────────────────────────────
   AgentNode v3 — fix click + clean animations
   ────────────────────────────────────────────── */
import React, { memo, useMemo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import {
  Radar, Brain, ShieldCheck, FileText, Workflow, Boxes,
  AlertTriangle, CheckCircle2, Clock, Pencil,
  FileCode, Wrench, Cpu, Sparkles,
} from 'lucide-react';
import type { AgentData } from '../model/types';
import { useStore } from '../model/store';
import { cn } from '../ui/cn';

const ICON_MAP: Record<string, React.ElementType> = {
  Radar, Brain, ShieldCheck, FileText, Workflow, Boxes,
  Cpu, Sparkles, Wrench,
};

const STATUS_CONFIG: Record<AgentData['status'], { label: string; color: string }> = {
  draft:    { label: 'Черновик',  color: '#94A3B8' },
  review:   { label: 'Ревью',     color: '#F59E0B' },
  approved: { label: 'Утверждён', color: '#10B981' },
};

interface AgentNodeData extends AgentData {
  lintWarnings: number;
  lintErrors: number;
}

const AgentNode: React.FC<NodeProps<AgentNodeData>> = ({ data, selected }) => {
  const phases = useStore((s) => s.phases);
  const requirements = useStore((s) => s.requirements);

  const phase = phases.find((p) => p.id === data.phaseId);
  const phaseColor = phase?.color ?? '#6366F1';
  const PhaseIcon = ICON_MAP[phase?.icon ?? 'Boxes'] ?? Boxes;
  const status = STATUS_CONFIG[data.status];

  const boundReqs = useMemo(
    () => requirements.filter((r) => data.requirementIds.includes(r.id)),
    [requirements, data.requirementIds],
  );

  const fileCount = data.files?.length ?? 0;
  const toolCount = data.tools?.length ?? 0;
  const hasPrompt = !!data.systemPrompt;

  return (
    <>
      <Handle
        type="target"
        position={Position.Left}
        style={{ backgroundColor: phaseColor, borderColor: 'white' }}
      />

      {/* No motion.div — React Flow handles drag, we don't want conflicts */}
      <div
        className={cn(
          'agent-node-enter relative w-[240px] rounded-2xl bg-white cursor-pointer transition-all duration-200',
          selected
            ? 'shadow-[0_8px_32px_rgba(99,102,241,0.18)] ring-2 ring-indigo-300'
            : 'shadow-[0_2px_12px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.1)] hover:-translate-y-0.5',
        )}
        style={{
          borderWidth: 2,
          borderStyle: 'solid',
          borderColor: selected ? phaseColor : 'transparent',
        }}
      >
        {/* Colored top strip */}
        <div
          className="h-1.5 rounded-t-2xl"
          style={{ background: `linear-gradient(90deg, ${phaseColor}, ${phaseColor}88)` }}
        />

        {/* Header */}
        <div className="flex items-center gap-2.5 px-3.5 pt-2.5 pb-1.5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0"
            style={{ background: `${phaseColor}15`, border: `1px solid ${phaseColor}25` }}
          >
            <PhaseIcon size={16} style={{ color: phaseColor }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-bold text-gray-900 truncate leading-tight">
              {data.name}
            </div>
            <div className="text-[10px] text-gray-500 truncate">
              {data.role || phase?.name || 'Агент'}
            </div>
          </div>
          <div
            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: status.color }}
            title={status.label}
          />
        </div>

        {/* Model badge */}
        {data.model && (
          <div className="mx-3.5 mb-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100">
              <Cpu size={9} className="text-indigo-400" />
              <span className="text-[9px] font-semibold text-indigo-500">{data.model}</span>
            </span>
          </div>
        )}

        {/* Requirement chips */}
        <div className="px-3.5 pb-2">
          {boundReqs.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {boundReqs.slice(0, 3).map((r) => (
                <span
                  key={r.id}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-medium"
                  style={{ backgroundColor: `${phaseColor}10`, color: phaseColor }}
                >
                  {r.title.length > 22 ? r.title.slice(0, 20) + '…' : r.title}
                </span>
              ))}
              {boundReqs.length > 3 && (
                <span className="text-[9px] text-gray-400 ml-0.5">+{boundReqs.length - 3}</span>
              )}
            </div>
          ) : (
            <div className="text-[10px] text-gray-400 italic">Нет требований</div>
          )}
        </div>

        {/* Footer indicators */}
        <div className="flex items-center justify-between px-3.5 py-2 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
          <div className="flex items-center gap-2">
            {fileCount > 0 && (
              <span className="flex items-center gap-0.5 text-[9px] text-blue-500 font-medium">
                <FileCode size={10} /> {fileCount}
              </span>
            )}
            {toolCount > 0 && (
              <span className="flex items-center gap-0.5 text-[9px] text-cyan-500 font-medium">
                <Wrench size={10} /> {toolCount}
              </span>
            )}
            {hasPrompt && (
              <span className="flex items-center gap-0.5 text-[9px] text-purple-500 font-medium">
                <Sparkles size={10} />
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {data.lintErrors > 0 && (
              <span className="flex items-center gap-0.5 text-[10px] text-red-500 font-bold">
                <AlertTriangle size={10} /> {data.lintErrors}
              </span>
            )}
            {data.lintWarnings > 0 && (
              <span className="flex items-center gap-0.5 text-[10px] text-amber-500 font-medium">
                <AlertTriangle size={10} /> {data.lintWarnings}
              </span>
            )}
          </div>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        style={{ backgroundColor: phaseColor, borderColor: 'white' }}
      />
    </>
  );
};

export default memo(AgentNode);
