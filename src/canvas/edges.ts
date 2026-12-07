/* ──────────────────────────────────────────────
   Edge styles (Russian labels)
   ────────────────────────────────────────────── */
import type { ConnectionType } from '../model/types';

export const EDGE_STYLES: Record<
  ConnectionType,
  { stroke: string; strokeDasharray?: string; animated?: boolean; label: string }
> = {
  'data-flow':     { stroke: '#6366F1', label: 'Данные' },
  'control-flow':  { stroke: '#10B981', strokeDasharray: '6 3', label: 'Управление' },
  'feedback-loop': { stroke: '#F59E0B', strokeDasharray: '3 3', animated: true, label: 'Обратная связь' },
};
