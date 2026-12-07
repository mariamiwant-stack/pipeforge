/* ──────────────────────────────────────────────
   App v2 — production layout, Russian
   ────────────────────────────────────────────── */
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  PanelLeftClose, PanelLeftOpen,
  PanelRightClose, PanelRightOpen,
  Layers3,
} from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { Rocket } from 'lucide-react';
import Canvas from './canvas/Canvas';
import { loadArtexSeed } from './model/artexSeed';
import { useStore } from './model/store';
import LaunchPanel from './launch/LaunchPanel';
import RequirementsPanel from './requirements/RequirementsPanel';
import InspectorPanel from './inspector/InspectorPanel';
import FileTree from './filetree/FileTree';
import LinterPanel from './linter/LinterPanel';
import { cn } from './ui/cn';

function useIsNarrow(bp = 700) {
  const [narrow, setNarrow] = useState(window.innerWidth < bp);
  useEffect(() => {
    const h = () => setNarrow(window.innerWidth < bp);
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, [bp]);
  return narrow;
}

const LEFT_W = 280;
const RIGHT_W = 320;

type RightTab = 'inspector' | 'files';

export default function App() {
  const isNarrow = useIsNarrow(700);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(!isNarrow);
  const [rightTab, setRightTab] = useState<RightTab>('inspector');
  const [showLaunch, setShowLaunch] = useState(false);
  const agents = useStore((s) => s.agents);

  const leftW = leftOpen ? LEFT_W : 0;
  const effectiveRightOpen = rightOpen && !(isNarrow && leftOpen);
  const rightW = effectiveRightOpen ? RIGHT_W : 0;

  return (
    <div className="h-screen flex flex-col bg-[#F8FAFC] overflow-hidden">
      {/* ── Header ── */}
      <header className="h-13 flex items-center justify-between px-5 border-b border-gray-100 glass-strong flex-shrink-0 z-20">
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="w-9 h-9 rounded-xl animated-gradient flex items-center justify-center shadow-lg"
          >
            <Layers3 size={18} className="text-white" />
          </motion.div>
          <div>
            <h1 className="text-[15px] font-extrabold text-gray-800 leading-none tracking-tight">
              PipeForge
            </h1>
            <p className="text-[10px] text-gray-400 mt-0.5 font-medium">
              Визуальный конструктор спецификаций пайплайна
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {agents.length < 5 && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => loadArtexSeed()}
              className="px-3 py-1.5 text-[11px] font-bold text-white animated-gradient rounded-xl shadow-lg hover:shadow-xl transition-shadow"
            >
              🚀 Загрузить ARtex (25 агентов)
            </motion.button>
          )}

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setLeftOpen(!leftOpen)}
            className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-gray-100 transition-colors"
            title={leftOpen ? 'Скрыть требования' : 'Показать требования'}
          >
            {leftOpen
              ? <PanelLeftClose size={16} className="text-gray-500" />
              : <PanelLeftOpen size={16} className="text-gray-500" />
            }
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setRightOpen(!rightOpen)}
            className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-gray-100 transition-colors"
            title={rightOpen ? 'Скрыть панель' : 'Показать панель'}
          >
            {rightOpen
              ? <PanelRightClose size={16} className="text-gray-500" />
              : <PanelRightOpen size={16} className="text-gray-500" />
            }
          </motion.button>
        </div>
      </header>

      {/* ── Main ── */}
      <div className="flex-1 relative min-h-0">
        {/* Canvas */}
        <div
          className="absolute inset-0 transition-all duration-300 ease-out"
          style={{ left: leftW, right: rightW }}
        >
          <Canvas />
        </div>

        {/* Left */}
        <div
          className="absolute top-0 bottom-0 left-0 z-10 overflow-hidden bg-white border-r border-gray-100 transition-all duration-300 ease-out shadow-[4px_0_24px_rgba(0,0,0,0.03)]"
          style={{ width: leftW }}
        >
          <div className="h-full" style={{ width: LEFT_W }}>
            <RequirementsPanel />
          </div>
        </div>

        {/* Right */}
        <div
          className="absolute top-0 bottom-0 right-0 z-10 overflow-hidden bg-white border-l border-gray-100 transition-all duration-300 ease-out flex flex-col shadow-[-4px_0_24px_rgba(0,0,0,0.03)]"
          style={{ width: rightW }}
        >
          <div className="h-full flex flex-col" style={{ width: RIGHT_W }}>
            {/* Tabs */}
            <div className="flex border-b border-gray-100 bg-white/80 flex-shrink-0">
              {(['inspector', 'files'] as RightTab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setRightTab(t)}
                  className={cn(
                    'flex-1 py-2.5 text-[11px] font-semibold transition-colors relative',
                    rightTab === t ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600',
                  )}
                >
                  {t === 'inspector' ? '🔍 Инспектор' : '📁 Файлы'}
                  {rightTab === t && (
                    <motion.div
                      layoutId="right-tab"
                      className="absolute bottom-0 left-3 right-3 h-[2px] bg-indigo-500 rounded-full"
                    />
                  )}
                </button>
              ))}
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              {rightTab === 'inspector' ? <InspectorPanel /> : <FileTree />}
            </div>
          </div>
        </div>
      </div>

      {/* ── Linter ── */}
      <LinterPanel />
    </div>
  );
}
