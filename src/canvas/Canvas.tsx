/* ──────────────────────────────────────────────
   Canvas v2 — with custom phases, Russian UI
   ────────────────────────────────────────────── */
import React, { useCallback, useMemo, useState } from 'react';
import ReactFlow, {
  Background, Controls, MiniMap,
  type Connection, type Edge, type Node,
  type OnConnect, type NodeTypes,
  MarkerType, BackgroundVariant, Panel,
  useReactFlow, ReactFlowProvider,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../model/store';
import { runLinter } from '../linter/rules';
import AgentNode from './AgentNode';
import { EDGE_STYLES } from './edges';
import type { Phase, ConnectionType, LintIssue } from '../model/types';
import {
  Plus, Download, ChevronDown, Palette, Sparkles,
  Radar, Brain, ShieldCheck, FileText, Workflow, Boxes, Cpu, Wrench,
} from 'lucide-react';
import { exportZip, downloadBlob } from '../export/exporters';

const nodeTypes: NodeTypes = { agent: AgentNode };

const ICON_MAP: Record<string, React.ElementType> = {
  Radar, Brain, ShieldCheck, FileText, Workflow, Boxes, Cpu, Sparkles, Wrench,
};

const ICON_LIST = ['Radar', 'Brain', 'ShieldCheck', 'FileText', 'Workflow', 'Boxes', 'Cpu', 'Sparkles', 'Wrench'];
const COLOR_LIST = ['#06B6D4', '#8B5CF6', '#F59E0B', '#10B981', '#EC4899', '#EF4444', '#3B82F6', '#F97316', '#14B8A6', '#A855F7'];

function CanvasInner() {
  const agents = useStore((s) => s.agents);
  const connections = useStore((s) => s.connections);
  const requirements = useStore((s) => s.requirements);
  const phases = useStore((s) => s.phases);
  const categories = useStore((s) => s.categories);
  const addAgent = useStore((s) => s.addAgent);
  const addPhase = useStore((s) => s.addPhase);
  const addConnection = useStore((s) => s.addConnection);
  const updateAgent = useStore((s) => s.updateAgent);
  const removeConnection = useStore((s) => s.removeConnection);
  const setSelectedAgent = useStore((s) => s.setSelectedAgent);
  const highlightedAgentId = useStore((s) => s.highlightedAgentId);

  const reactFlowInstance = useReactFlow();
  const [showPhaseCreator, setShowPhaseCreator] = useState(false);
  const [newPhaseName, setNewPhaseName] = useState('');
  const [newPhaseColor, setNewPhaseColor] = useState('#6366F1');
  const [newPhaseIcon, setNewPhaseIcon] = useState('Boxes');
  const [showPhaseMenu, setShowPhaseMenu] = useState(false);

  // Lint
  const lintIssues = useMemo(
    () => runLinter(agents, connections, requirements, phases, categories),
    [agents, connections, requirements, phases, categories],
  );

  const agentLintCounts = useMemo(() => {
    const map: Record<string, { errors: number; warnings: number }> = {};
    for (const issue of lintIssues) {
      if (issue.agentId) {
        if (!map[issue.agentId]) map[issue.agentId] = { errors: 0, warnings: 0 };
        if (issue.severity === 'error') map[issue.agentId].errors++;
        else if (issue.severity === 'warning') map[issue.agentId].warnings++;
      }
    }
    return map;
  }, [lintIssues]);

  // Build RF nodes
  const rfNodes: Node[] = useMemo(
    () =>
      agents.map((a, i) => ({
        id: a.id,
        type: 'agent',
        position: a._position ?? { x: 100 + (i % 4) * 300, y: 100 + Math.floor(i / 4) * 250 },
        data: {
          ...a,
          lintErrors: agentLintCounts[a.id]?.errors ?? 0,
          lintWarnings: agentLintCounts[a.id]?.warnings ?? 0,
        },
        selected: a.id === highlightedAgentId,
      })),
    [agents, agentLintCounts, highlightedAgentId],
  );

  // Build RF edges
  const rfEdges: Edge[] = useMemo(
    () =>
      connections.map((c) => {
        const style = EDGE_STYLES[c.type];
        return {
          id: c.id,
          source: c.sourceAgentId,
          target: c.targetAgentId,
          animated: style.animated ?? false,
          style: { stroke: style.stroke, strokeDasharray: style.strokeDasharray, strokeWidth: 2.5 },
          markerEnd: { type: MarkerType.ArrowClosed, color: style.stroke, width: 18, height: 18 },
          label: c.label || style.label,
          labelStyle: { fontSize: 10, fontWeight: 600, fill: style.stroke },
          labelBgStyle: { fill: 'white', fillOpacity: 0.9 },
          labelBgPadding: [8, 4] as [number, number],
          labelBgBorderRadius: 6,
        };
      }),
    [connections],
  );

  // Direct controlled mode — no useNodesState/useEdgesState
  // React Flow gets nodes and edges directly from store via useMemo

  const onNodeDragStop = useCallback(
    (_: any, node: Node) => {
      updateAgent(node.id, { _position: node.position } as any);
    },
    [updateAgent],
  );

  const onConnect: OnConnect = useCallback(
    (params: Connection) => {
      if (params.source && params.target) {
        addConnection(params.source, params.target, 'data-flow');
      }
    },
    [addConnection],
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      setSelectedAgent(node.id);
    },
    [setSelectedAgent],
  );

  const onEdgeDoubleClick = useCallback(
    (_: React.MouseEvent, edge: Edge) => { removeConnection(edge.id); },
    [removeConnection],
  );

  const onPaneClick = useCallback(() => {
    setSelectedAgent(null);
  }, [setSelectedAgent]);

  const handleAddAgent = (phaseId: string) => {
    const center = reactFlowInstance.screenToFlowPosition({
      x: window.innerWidth / 2, y: window.innerHeight / 2,
    });
    const agent = addAgent(phaseId);
    updateAgent(agent.id, { _position: { x: center.x - 120, y: center.y - 80 } } as any);
    setShowPhaseMenu(false);
  };

  const handleCreatePhase = () => {
    if (!newPhaseName.trim()) return;
    const p = addPhase(newPhaseName.trim(), newPhaseColor, newPhaseIcon);
    setNewPhaseName('');
    setShowPhaseCreator(false);
    handleAddAgent(p.id);
  };

  const handleExport = async () => {
    const blob = await exportZip(agents, connections, requirements);
    downloadBlob(blob, 'pipeline-spec.zip');
  };

  return (
    <div className="w-full h-full relative">
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        onConnect={onConnect}
        onNodeDragStop={onNodeDragStop}
        onEdgeDoubleClick={onEdgeDoubleClick}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        snapToGrid
        snapGrid={[20, 20]}
        defaultEdgeOptions={{ type: 'smoothstep' }}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} color="#CBD5E1" />
        <Controls position="bottom-left" />
        <MiniMap
          position="bottom-right"
          nodeColor={(n) => {
            const ph = phases.find((p) => p.id === (n.data as any)?.phaseId);
            return ph?.color ?? '#94A3B8';
          }}
          maskColor="rgba(255,255,255,0.75)"
          style={{ width: 150, height: 90 }}
        />

        {/* ── Add Agent ── */}
        <Panel position="top-left">
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowPhaseMenu(!showPhaseMenu)}
              className="flex items-center gap-2 px-4 py-2.5 glass-strong rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.1)] transition-all"
            >
              <div className="w-6 h-6 rounded-lg animated-gradient flex items-center justify-center">
                <Plus size={14} className="text-white" />
              </div>
              <span className="text-[12px] font-semibold text-gray-700">Добавить агента</span>
              <ChevronDown size={14} className="text-gray-400" />
            </motion.button>

            <AnimatePresence>
              {showPhaseMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 mt-2 w-64 glass-strong rounded-2xl shadow-[0_16px_64px_rgba(0,0,0,0.12)] p-2 z-50"
                >
                  <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-3 py-1.5">
                    Фазы
                  </div>
                  {phases.map((phase) => {
                    const Icon = ICON_MAP[phase.icon] ?? Boxes;
                    return (
                      <motion.button
                        key={phase.id}
                        whileHover={{ x: 4 }}
                        onClick={() => handleAddAgent(phase.id)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors"
                      >
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${phase.color}15`, border: `1px solid ${phase.color}30` }}
                        >
                          <Icon size={14} style={{ color: phase.color }} />
                        </div>
                        <span className="text-[12px] font-medium text-gray-700">{phase.name}</span>
                      </motion.button>
                    );
                  })}

                  <div className="border-t border-gray-100 mt-1 pt-1">
                    {!showPhaseCreator ? (
                      <button
                        onClick={() => setShowPhaseCreator(true)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-indigo-50 transition-colors"
                      >
                        <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center border border-indigo-100">
                          <Palette size={14} className="text-indigo-400" />
                        </div>
                        <span className="text-[12px] font-medium text-indigo-500">Создать фазу…</span>
                      </button>
                    ) : (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        className="px-3 py-2 space-y-2"
                      >
                        <input
                          value={newPhaseName}
                          onChange={(e) => setNewPhaseName(e.target.value)}
                          placeholder="Название фазы…"
                          autoFocus
                          className="w-full px-3 py-1.5 text-[12px] bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                          onKeyDown={(e) => e.key === 'Enter' && handleCreatePhase()}
                        />
                        <div className="flex gap-1 flex-wrap">
                          {COLOR_LIST.map((c) => (
                            <button
                              key={c}
                              onClick={() => setNewPhaseColor(c)}
                              className="w-5 h-5 rounded-full transition-transform hover:scale-125"
                              style={{
                                backgroundColor: c,
                                outline: newPhaseColor === c ? `2px solid ${c}` : 'none',
                                outlineOffset: 2,
                              }}
                            />
                          ))}
                        </div>
                        <div className="flex gap-1 flex-wrap">
                          {ICON_LIST.map((name) => {
                            const I = ICON_MAP[name];
                            return (
                              <button
                                key={name}
                                onClick={() => setNewPhaseIcon(name)}
                                className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
                                  newPhaseIcon === name ? 'bg-indigo-100' : 'hover:bg-gray-100'
                                }`}
                              >
                                <I size={12} className="text-gray-500" />
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={handleCreatePhase}
                            className="flex-1 py-1.5 text-[11px] font-semibold text-white bg-indigo-500 rounded-lg hover:bg-indigo-600 transition-colors"
                          >
                            Создать
                          </button>
                          <button
                            onClick={() => setShowPhaseCreator(false)}
                            className="px-3 py-1.5 text-[11px] text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            Отмена
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Panel>

        {/* ── Export ── */}
        <Panel position="top-right">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 glass-strong rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.1)] transition-all"
          >
            <Download size={14} className="text-gray-500" />
            <span className="text-[12px] font-semibold text-gray-700">Экспорт ZIP</span>
          </motion.button>
        </Panel>
      </ReactFlow>
    </div>
  );
}

export default function Canvas() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  );
}
