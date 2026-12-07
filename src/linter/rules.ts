/* ──────────────────────────────────────────────
   Linter v2 — updated for new types (RU)
   ────────────────────────────────────────────── */
import {
  type AgentData,
  type ConnectionData,
  type Requirement,
  type Phase,
  type RequirementCategoryDef,
  type LintIssue,
} from '../model/types';
import { uid } from '../model/store';

export function runLinter(
  agents: AgentData[],
  connections: ConnectionData[],
  requirements: Requirement[],
  phases?: Phase[],
  categories?: RequirementCategoryDef[],
): LintIssue[] {
  const issues: LintIssue[] = [];

  const agentReqCategories = (a: AgentData) => {
    const reqs = requirements.filter((r) => a.requirementIds.includes(r.id));
    return new Set(reqs.map((r) => r.category));
  };

  for (const agent of agents) {
    const cats = agentReqCategories(agent);
    const incoming = connections.filter((c) => c.targetAgentId === agent.id);
    const outgoing = connections.filter((c) => c.sourceAgentId === agent.id);

    if (!cats.has('input-contract')) {
      issues.push({
        id: uid(), severity: 'warning',
        message: `«${agent.name}» — нет входного контракта`,
        agentId: agent.id,
      });
    }

    if (!cats.has('output-contract')) {
      issues.push({
        id: uid(), severity: 'warning',
        message: `«${agent.name}» — нет выходного контракта`,
        agentId: agent.id,
      });
    }

    if (cats.has('tools-policy') && !cats.has('safety-hitl')) {
      const hasHITLUpstream = incoming.some((c) => {
        const src = agents.find((a) => a.id === c.sourceAgentId);
        return src && agentReqCategories(src).has('safety-hitl');
      });
      if (!hasHITLUpstream) {
        issues.push({
          id: uid(), severity: 'error',
          message: `«${agent.name}» использует инструменты, но нет HITL-гейта выше по потоку`,
          agentId: agent.id,
        });
      }
    }

    if (incoming.length === 0 && outgoing.length === 0 && agents.length > 1) {
      issues.push({
        id: uid(), severity: 'info',
        message: `«${agent.name}» не подключён — нет связей`,
        agentId: agent.id,
      });
    }

    // No system prompt
    if (!agent.systemPrompt) {
      issues.push({
        id: uid(), severity: 'warning',
        message: `«${agent.name}» — не задан системный промпт`,
        agentId: agent.id,
      });
    }

    // No tools for agents that have tools-policy requirement
    if (cats.has('tools-policy') && agent.tools.length === 0) {
      issues.push({
        id: uid(), severity: 'info',
        message: `«${agent.name}» имеет политику инструментов, но инструменты не добавлены`,
        agentId: agent.id,
      });
    }
  }

  // Cycle detection
  const adj = new Map<string, string[]>();
  for (const a of agents) adj.set(a.id, []);
  for (const c of connections) {
    if (c.type !== 'feedback-loop') {
      adj.get(c.sourceAgentId)?.push(c.targetAgentId);
    }
  }
  const visited = new Set<string>();
  const stack = new Set<string>();
  const hasCycle = (node: string): boolean => {
    visited.add(node);
    stack.add(node);
    for (const nb of adj.get(node) ?? []) {
      if (!visited.has(nb)) { if (hasCycle(nb)) return true; }
      else if (stack.has(nb)) return true;
    }
    stack.delete(node);
    return false;
  };
  for (const a of agents) {
    if (!visited.has(a.id) && hasCycle(a.id)) {
      issues.push({
        id: uid(), severity: 'error',
        message: 'В пайплайне обнаружен цикл (без учёта feedback loop)',
      });
      break;
    }
  }

  // Mandatory unbound
  const boundReqIds = new Set(agents.flatMap((a) => a.requirementIds));
  for (const req of requirements) {
    if (req.priority === 'mandatory' && !boundReqIds.has(req.id)) {
      issues.push({
        id: uid(), severity: 'warning',
        message: `Обязательное требование «${req.title}» не привязано ни к одному агенту`,
        requirementId: req.id,
      });
    }
  }

  return issues;
}
