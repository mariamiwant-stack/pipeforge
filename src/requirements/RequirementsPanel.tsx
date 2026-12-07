/* ──────────────────────────────────────────────
   Requirements Panel v2 — Russian, full CRUD
   ────────────────────────────────────────────── */
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Plus, ChevronDown, ChevronRight, GripVertical,
  Trash2, Pencil, Check, X, Palette,
} from 'lucide-react';
import { useStore } from '../model/store';
import type { Requirement, RequirementPriority } from '../model/types';
import { PRIORITY_LABELS } from '../model/types';
import { cn } from '../ui/cn';

const PRIORITY_STYLES: Record<RequirementPriority, { bg: string; text: string }> = {
  mandatory:   { bg: 'bg-red-50',    text: 'text-red-600' },
  recommended: { bg: 'bg-amber-50',  text: 'text-amber-600' },
  optional:    { bg: 'bg-gray-50',   text: 'text-gray-500' },
};

const COLOR_PRESETS = ['#3B82F6','#8B5CF6','#06B6D4','#EF4444','#F59E0B','#10B981','#EC4899','#F97316','#14B8A6','#A855F7'];

export default function RequirementsPanel() {
  const requirements = useStore((s) => s.requirements);
  const categories = useStore((s) => s.categories);
  const addRequirement = useStore((s) => s.addRequirement);
  const updateRequirement = useStore((s) => s.updateRequirement);
  const removeRequirement = useStore((s) => s.removeRequirement);
  const addCategory = useStore((s) => s.addCategory);
  const agents = useStore((s) => s.agents);
  const bindRequirement = useStore((s) => s.bindRequirement);
  const selectedAgentId = useStore((s) => s.selectedAgentId);

  const [search, setSearch] = useState('');
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set(categories.map((c) => c.id)));
  const [editingReqId, setEditingReqId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState<RequirementPriority>('recommended');
  const [showNewCat, setShowNewCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#6366F1');

  const filtered = useMemo(() => {
    if (!search.trim()) return requirements;
    const q = search.toLowerCase();
    return requirements.filter(
      (r) => r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q),
    );
  }, [requirements, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, Requirement[]>();
    for (const cat of categories) map.set(cat.id, []);
    for (const r of filtered) {
      if (!map.has(r.category)) map.set(r.category, []);
      map.get(r.category)!.push(r);
    }
    return map;
  }, [filtered, categories]);

  const toggleCat = (catId: string) => {
    setExpandedCats((prev) => {
      const next = new Set(prev);
      next.has(catId) ? next.delete(catId) : next.add(catId);
      return next;
    });
  };

  const startEdit = (req: Requirement) => {
    setEditingReqId(req.id);
    setEditTitle(req.title);
    setEditDesc(req.description);
    setEditPriority(req.priority);
  };

  const saveEdit = () => {
    if (editingReqId) {
      updateRequirement(editingReqId, { title: editTitle, description: editDesc, priority: editPriority });
      setEditingReqId(null);
    }
  };

  const handleClickBind = (reqId: string) => {
    if (selectedAgentId) bindRequirement(selectedAgentId, reqId);
  };

  const handleCreateCategory = () => {
    if (!newCatName.trim()) return;
    const cat = addCategory(newCatName.trim(), newCatColor);
    setNewCatName('');
    setShowNewCat(false);
    setExpandedCats((prev) => new Set([...prev, cat.id]));
  };

  return (
    <div className="h-full flex flex-col bg-white/95 backdrop-blur-sm">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-[13px] font-bold text-gray-800">📋 Требования</h2>
          <span className="text-[10px] font-medium text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">
            {requirements.length}
          </span>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск…"
            className="w-full pl-9 pr-3 py-2 text-[12px] bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
        {categories.map((cat) => {
          const items = grouped.get(cat.id) ?? [];
          const expanded = expandedCats.has(cat.id);

          return (
            <div key={cat.id}>
              <button
                onClick={() => toggleCat(cat.id)}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-gray-50 transition-colors group"
              >
                <motion.div animate={{ rotate: expanded ? 90 : 0 }} transition={{ duration: 0.15 }}>
                  <ChevronRight size={13} className="text-gray-400" />
                </motion.div>
                <span className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: cat.color }} />
                <span className="text-[12px] font-semibold text-gray-700 flex-1 text-left">
                  {cat.name}
                </span>
                <span className="text-[10px] text-gray-400 font-medium bg-gray-50 px-1.5 py-0.5 rounded-md">
                  {items.length}
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); addRequirement(cat.id); }}
                  className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded-md flex items-center justify-center hover:bg-indigo-50 transition-all"
                  title="Добавить требование"
                >
                  <Plus size={11} className="text-indigo-400" />
                </button>
              </button>

              <AnimatePresence>
                {expanded && items.map((req) => {
                  const pri = PRIORITY_STYLES[req.priority];
                  const selectedAgent = agents.find((a) => a.id === selectedAgentId);
                  const isBound = selectedAgent?.requirementIds.includes(req.id) ?? false;
                  const isEditing = editingReqId === req.id;

                  return (
                    <motion.div
                      key={req.id}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.12 }}
                      className="overflow-hidden"
                    >
                      {isEditing ? (
                        <div className="ml-5 mr-1 mb-1 p-2.5 rounded-xl border border-indigo-200 bg-indigo-50/30 space-y-2">
                          <input
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
                            placeholder="Название…"
                            autoFocus
                          />
                          <textarea
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-[11px] bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 resize-none"
                            rows={2}
                            placeholder="Описание…"
                          />
                          <div className="flex gap-1">
                            {(Object.keys(PRIORITY_LABELS) as RequirementPriority[]).map((p) => (
                              <button
                                key={p}
                                onClick={() => setEditPriority(p)}
                                className={cn(
                                  'px-2 py-0.5 rounded-md text-[10px] font-medium transition-colors',
                                  editPriority === p ? `${PRIORITY_STYLES[p].bg} ${PRIORITY_STYLES[p].text}` : 'text-gray-400 hover:bg-gray-100',
                                )}
                              >
                                {PRIORITY_LABELS[p]}
                              </button>
                            ))}
                          </div>
                          <div className="flex gap-1">
                            <button onClick={saveEdit} className="flex-1 flex items-center justify-center gap-1 py-1 bg-indigo-500 text-white text-[10px] font-semibold rounded-lg hover:bg-indigo-600">
                              <Check size={10} /> Сохранить
                            </button>
                            <button onClick={() => setEditingReqId(null)} className="px-3 py-1 text-[10px] text-gray-500 hover:bg-gray-100 rounded-lg">
                              Отмена
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          onClick={() => handleClickBind(req.id)}
                          className={cn(
                            'ml-5 mr-1 mb-0.5 px-2.5 py-2 rounded-xl cursor-pointer transition-all group/item',
                            isBound
                              ? 'bg-indigo-50 border border-indigo-200'
                              : 'border border-transparent hover:bg-gray-50 hover:border-gray-100',
                          )}
                        >
                          <div className="flex items-start gap-2">
                            <GripVertical size={11} className="text-gray-300 mt-0.5 opacity-0 group-hover/item:opacity-100 transition-opacity flex-shrink-0 cursor-grab" />
                            <div className="flex-1 min-w-0">
                              <div className="text-[12px] font-medium text-gray-800 leading-snug">
                                {req.title}
                              </div>
                              {req.description && (
                                <div className="text-[10px] text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">
                                  {req.description}
                                </div>
                              )}
                              <div className="flex items-center gap-1.5 mt-1.5">
                                <span className={cn('text-[9px] font-semibold px-1.5 py-0.5 rounded-md', pri.bg, pri.text)}>
                                  {PRIORITY_LABELS[req.priority]}
                                </span>
                                {isBound && (
                                  <span className="text-[9px] text-indigo-500 font-semibold flex items-center gap-0.5">
                                    <Check size={8} /> Привязано
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-0.5 opacity-0 group-hover/item:opacity-100 transition-opacity flex-shrink-0">
                              <button
                                onClick={(e) => { e.stopPropagation(); startEdit(req); }}
                                className="w-5 h-5 rounded-md flex items-center justify-center hover:bg-indigo-50"
                              >
                                <Pencil size={10} className="text-gray-400" />
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); removeRequirement(req.id); }}
                                className="w-5 h-5 rounded-md flex items-center justify-center hover:bg-red-50"
                              >
                                <Trash2 size={10} className="text-red-400" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          );
        })}

        {/* Add category */}
        <div className="mt-2 px-2">
          {!showNewCat ? (
            <button
              onClick={() => setShowNewCat(true)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-indigo-50 border border-dashed border-gray-200 hover:border-indigo-200 transition-all"
            >
              <Palette size={13} className="text-indigo-400" />
              <span className="text-[11px] font-medium text-indigo-500">Новая категория…</span>
            </button>
          ) : (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-3 rounded-xl border border-indigo-200 bg-indigo-50/30 space-y-2"
            >
              <input
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Название категории…"
                autoFocus
                className="w-full px-3 py-1.5 text-[12px] bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
                onKeyDown={(e) => e.key === 'Enter' && handleCreateCategory()}
              />
              <div className="flex gap-1 flex-wrap">
                {COLOR_PRESETS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setNewCatColor(c)}
                    className="w-5 h-5 rounded-full transition-transform hover:scale-125"
                    style={{
                      backgroundColor: c,
                      outline: newCatColor === c ? `2px solid ${c}` : 'none',
                      outlineOffset: 2,
                    }}
                  />
                ))}
              </div>
              <div className="flex gap-1">
                <button onClick={handleCreateCategory} className="flex-1 py-1.5 text-[11px] font-semibold text-white bg-indigo-500 rounded-lg hover:bg-indigo-600">
                  Создать
                </button>
                <button onClick={() => setShowNewCat(false)} className="px-3 py-1.5 text-[11px] text-gray-500 hover:bg-gray-100 rounded-lg">
                  Отмена
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50/50">
        <p className="text-[10px] text-gray-400 leading-snug">
          {selectedAgentId
            ? '💡 Нажмите на требование чтобы привязать к выбранному агенту'
            : '💡 Выберите агента на доске, затем привяжите требования'}
        </p>
      </div>
    </div>
  );
}
