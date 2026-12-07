/* ──────────────────────────────────────────────
   Export engine — YAML / Mermaid / ZIP
   ────────────────────────────────────────────── */
import type {
  AgentData,
  ConnectionData,
  Requirement,
  FileTreeNode,
} from '../model/types';
import { generateFileTree } from '../filetree/generateTree';

// ── Mermaid ──
export function toMermaid(
  agents: AgentData[],
  connections: ConnectionData[],
): string {
  const lines: string[] = ['graph LR'];
  for (const a of agents) {
    const shape = a.phaseId === 'orchestration' ? `{${a.name}}` : `[${a.name}]`;
    lines.push(`  ${a.id}${shape}`);
  }
  for (const c of connections) {
    const arrow =
      c.type === 'feedback-loop' ? '-.->' : c.type === 'control-flow' ? '==>' : '-->';
    const label = c.label ? `|${c.label}|` : '';
    lines.push(`  ${c.sourceAgentId} ${arrow}${label} ${c.targetAgentId}`);
  }
  return lines.join('\n');
}

// ── Flat file list from tree ──
function flattenTree(
  node: FileTreeNode,
  prefix = '',
): { path: string; content: string }[] {
  const fullPath = prefix ? `${prefix}/${node.name}` : node.name;
  if (node.type === 'file') {
    return [{ path: fullPath, content: node.content ?? '' }];
  }
  return (node.children ?? []).flatMap((child) => flattenTree(child, fullPath));
}

// ── ZIP export (returns Blob) ──
export async function exportZip(
  agents: AgentData[],
  connections: ConnectionData[],
  requirements: Requirement[],
): Promise<Blob> {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();

  const tree = generateFileTree(agents, connections, requirements);
  const files = flattenTree(tree);

  for (const f of files) {
    zip.file(f.path, f.content);
  }

  // Also add mermaid
  zip.file('diagram.mmd', toMermaid(agents, connections));

  return zip.generateAsync({ type: 'blob' });
}

// ── Quick download helper ──
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
