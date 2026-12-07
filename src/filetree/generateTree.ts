/* ──────────────────────────────────────────────
   File-tree generator v2 — includes agent files
   ────────────────────────────────────────────── */
import {
  type AgentData, type Requirement, type ConnectionData, type FileTreeNode,
} from '../model/types';

export function generateFileTree(
  agents: AgentData[],
  connections: ConnectionData[],
  requirements: Requirement[],
  projectName = 'artex-project',
): FileTreeNode {
  const reqMap = new Map(requirements.map((r) => [r.id, r]));

  const agentDirs: FileTreeNode[] = agents.map((agent) => {
    const boundReqs = agent.requirementIds.map((id) => reqMap.get(id)).filter(Boolean) as Requirement[];
    const children: FileTreeNode[] = [];

    // agent.yaml
    children.push({
      name: 'agent.yaml',
      type: 'file',
      agentId: agent.id,
      content: [
        `name: "${agent.name}"`,
        `role: "${agent.role}"`,
        `phase: ${agent.phaseId}`,
        `status: ${agent.status}`,
        `model: ${agent.model}`,
        agent.systemPrompt ? `system_prompt: |\n  ${agent.systemPrompt.split('\n').join('\n  ')}` : null,
        agent.tools.length ? `tools:\n${agent.tools.map((t) => `  - name: "${t.name}"\n    description: "${t.description}"`).join('\n')}` : null,
        Object.keys(agent.envVars).length ? `env:\n${Object.entries(agent.envVars).map(([k, v]) => `  ${k}: "${v}"`).join('\n')}` : null,
      ].filter(Boolean).join('\n'),
    });

    // requirements.yaml
    if (boundReqs.length > 0) {
      children.push({
        name: 'requirements.yaml',
        type: 'file',
        agentId: agent.id,
        content: `# Требования для ${agent.name}\n${boundReqs.map((r) => `- id: ${r.id}\n  title: "${r.title}"\n  category: ${r.category}\n  priority: ${r.priority}`).join('\n')}`,
      });
    }

    // User files
    for (const f of agent.files) {
      children.push({
        name: f.name,
        type: 'file',
        agentId: agent.id,
        content: f.content,
      });
    }

    // Contracts
    if (agent.inputSchema) {
      children.push({
        name: 'input_schema.json',
        type: 'file',
        agentId: agent.id,
        content: agent.inputSchema,
      });
    }
    if (agent.outputSchema) {
      children.push({
        name: 'output_schema.json',
        type: 'file',
        agentId: agent.id,
        content: agent.outputSchema,
      });
    }

    return {
      name: agent.name.toLowerCase().replace(/\s+/g, '-'),
      type: 'directory' as const,
      agentId: agent.id,
      children,
    };
  });

  // Group by phase
  const phaseGroups = new Map<string, FileTreeNode[]>();
  for (const dir of agentDirs) {
    const agent = agents.find((a) => a.id === dir.agentId);
    const phaseId = agent?.phaseId ?? 'other';
    if (!phaseGroups.has(phaseId)) phaseGroups.set(phaseId, []);
    phaseGroups.get(phaseId)!.push(dir);
  }

  const agentsDir: FileTreeNode = {
    name: 'agents',
    type: 'directory',
    children: Array.from(phaseGroups.entries()).map(([phase, dirs]) => ({
      name: phase,
      type: 'directory' as const,
      children: dirs,
    })),
  };

  // pipeline.yaml
  const pipelineYaml: FileTreeNode = {
    name: 'pipeline.yaml',
    type: 'file',
    content: genPipelineYaml(agents, connections),
  };

  // docs/spec.md
  const specMd: FileTreeNode = {
    name: 'spec.md',
    type: 'file',
    content: genSpec(agents, connections, requirements),
  };

  return {
    name: projectName,
    type: 'directory',
    children: [
      pipelineYaml,
      agentsDir,
      { name: 'shared', type: 'directory', children: [
        { name: 'schemas', type: 'directory', children: requirements.filter((r) => r.category === 'output-contract').map((r) => ({
          name: `${r.title.toLowerCase().replace(/[^a-zа-я0-9]+/g, '-')}.json`,
          type: 'file' as const,
          content: JSON.stringify({ $schema: 'http://json-schema.org/draft-07/schema#', title: r.title, type: 'object', properties: {} }, null, 2),
        })) },
      ]},
      { name: 'docs', type: 'directory', children: [specMd] },
    ],
  };
}

function genPipelineYaml(agents: AgentData[], connections: ConnectionData[]): string {
  const lines = ['# Спецификация пайплайна ARtex', 'agents:'];
  for (const a of agents) {
    lines.push(`  - id: ${a.id}`, `    name: "${a.name}"`, `    phase: ${a.phaseId}`, `    model: ${a.model}`);
  }
  lines.push('', 'connections:');
  for (const c of connections) {
    lines.push(`  - from: ${c.sourceAgentId}`, `    to: ${c.targetAgentId}`, `    type: ${c.type}`);
  }
  return lines.join('\n');
}

function genSpec(agents: AgentData[], connections: ConnectionData[], requirements: Requirement[]): string {
  const lines = ['# Спецификация пайплайна ARtex', ''];
  lines.push(`## Агенты (${agents.length})`, '');
  for (const a of agents) {
    lines.push(`### ${a.name}`);
    lines.push(`- **Роль:** ${a.role || '—'}`);
    lines.push(`- **Фаза:** ${a.phaseId}`);
    lines.push(`- **Модель:** ${a.model}`);
    lines.push(`- **Статус:** ${a.status}`);
    if (a.systemPrompt) lines.push(`- **Промпт:** ${a.systemPrompt.slice(0, 100)}…`);
    if (a.tools.length) {
      lines.push('- **Инструменты:**');
      for (const t of a.tools) lines.push(`  - ${t.name}: ${t.description}`);
    }
    if (a.files.length) {
      lines.push(`- **Файлы:** ${a.files.map((f) => f.name).join(', ')}`);
    }
    const reqs = requirements.filter((r) => a.requirementIds.includes(r.id));
    if (reqs.length) {
      lines.push('- **Требования:**');
      for (const r of reqs) lines.push(`  - [${r.category}] ${r.title}`);
    }
    lines.push('');
  }
  lines.push(`## Связи (${connections.length})`, '');
  for (const c of connections) {
    const src = agents.find((a) => a.id === c.sourceAgentId);
    const tgt = agents.find((a) => a.id === c.targetAgentId);
    lines.push(`- ${src?.name ?? '?'} → ${tgt?.name ?? '?'} (${c.type})`);
  }
  return lines.join('\n');
}
