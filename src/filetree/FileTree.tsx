/* ──────────────────────────────────────────────
   File Tree v2 — Russian
   ────────────────────────────────────────────── */
import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Folder, FolderOpen, FileCode2, FileText, FileJson,
  ChevronRight, ChevronDown, X,
} from 'lucide-react';
import { useStore } from '../model/store';
import { generateFileTree } from './generateTree';
import type { FileTreeNode } from '../model/types';
import { cn } from '../ui/cn';

function iconForFile(name: string) {
  if (name.endsWith('.yaml') || name.endsWith('.yml')) return FileCode2;
  if (name.endsWith('.json')) return FileJson;
  return FileText;
}

interface TreeNodeProps {
  node: FileTreeNode;
  depth: number;
  onSelectAgent?: (id: string) => void;
  onFileClick?: (node: FileTreeNode) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({ node, depth, onSelectAgent, onFileClick }) => {
  const [open, setOpen] = useState(depth < 2);

  if (node.type === 'directory') {
    return (
      <div>
        <button
          onClick={() => setOpen(!open)}
          className="w-full flex items-center gap-1.5 py-1.5 px-1 rounded-lg hover:bg-gray-50 transition-colors"
          style={{ paddingLeft: `${depth * 14 + 4}px` }}
        >
          <motion.div animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.1 }}>
            <ChevronRight size={11} className="text-gray-400" />
          </motion.div>
          {open
            ? <FolderOpen size={14} className="text-amber-500" />
            : <Folder size={14} className="text-amber-400" />
          }
          <span className="text-[11px] font-semibold text-gray-700">{node.name}</span>
        </button>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="overflow-hidden"
            >
              {(node.children ?? []).map((child, i) => (
                <TreeNode key={`${child.name}-${i}`} node={child} depth={depth + 1} onSelectAgent={onSelectAgent} onFileClick={onFileClick} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  const FileIcon = iconForFile(node.name);
  return (
    <button
      onClick={() => {
        if (node.agentId && onSelectAgent) onSelectAgent(node.agentId);
        if (onFileClick) onFileClick(node);
      }}
      className="w-full flex items-center gap-1.5 py-1 px-1 rounded-lg hover:bg-gray-50 transition-colors"
      style={{ paddingLeft: `${depth * 14 + 20}px` }}
    >
      <FileIcon size={12} className="text-gray-400" />
      <span className="text-[10px] text-gray-500 truncate">{node.name}</span>
    </button>
  );
};

export default function FileTree() {
  const agents = useStore((s) => s.agents);
  const connections = useStore((s) => s.connections);
  const requirements = useStore((s) => s.requirements);
  const setSelectedAgent = useStore((s) => s.setSelectedAgent);
  const setHighlightedAgent = useStore((s) => s.setHighlightedAgent);
  const [previewFile, setPreviewFile] = useState<FileTreeNode | null>(null);

  const tree = useMemo(
    () => generateFileTree(agents, connections, requirements),
    [agents, connections, requirements],
  );

  const handleSelectAgent = (agentId: string) => {
    setSelectedAgent(agentId);
    setHighlightedAgent(agentId);
    setTimeout(() => setHighlightedAgent(null), 1500);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b border-gray-100">
        <h2 className="text-[13px] font-bold text-gray-800">📁 Файлы проекта</h2>
        <p className="text-[10px] text-gray-400 mt-0.5">Генерируется из спецификации</p>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2">
        {agents.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-[11px] text-gray-400">Добавьте агентов чтобы увидеть структуру</p>
          </div>
        ) : (
          <TreeNode node={tree} depth={0} onSelectAgent={handleSelectAgent} onFileClick={setPreviewFile} />
        )}
      </div>

      <AnimatePresence>
        {previewFile?.content && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 200 }}
            exit={{ height: 0 }}
            className="border-t border-gray-100 overflow-hidden"
          >
            <div className="flex items-center justify-between px-3 py-1.5 bg-gray-50">
              <span className="text-[10px] font-mono font-medium text-gray-500 truncate">{previewFile.name}</span>
              <button onClick={() => setPreviewFile(null)} className="text-gray-400 hover:text-gray-600">
                <X size={12} />
              </button>
            </div>
            <pre className="px-3 py-2 text-[10px] font-mono text-gray-500 overflow-auto h-[160px] bg-gray-50/50">
              {previewFile.content}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
