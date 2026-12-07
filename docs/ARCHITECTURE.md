# Architecture

## Stack

| Layer | Technology |
|-------|------------|
| UI | React 18, TypeScript |
| Build | Vite 5 |
| Styling | Tailwind CSS |
| Canvas | React Flow |
| State | Zustand |
| Export | js-yaml, JSZip |

## Modules

| Module | Responsibility |
|--------|----------------|
| `src/model/store.ts` | Zustand store: agents, connections, requirements, phases |
| `src/model/types.ts` | Domain types: agent, connection, requirement, phase |
| `src/model/artexSeed.ts` | Bundled ARtex reference specification |
| `src/canvas/` | React Flow canvas, custom agent node, edge rendering |
| `src/inspector/` | Agent details and editing |
| `src/requirements/` | Requirements panel |
| `src/linter/` | Schema rules and diagnostics |
| `src/filetree/` | File tree generation for export |
| `src/export/` | YAML, Mermaid and ZIP exporters |
| `src/launch/` | Launch configuration form |

## Data flow

```text
User
 │
 ▼
React components ──► Zustand store
 │                      │
 │                      ├─► Canvas
 │                      ├─► Inspector
 │                      ├─► Linter
 │                      └─► Exporters
 │
 └─► Download / copy result
```

The application is client-side only. There is no API layer, no server-side
execution and no persistence beyond the current browser session.

## Export

`src/export/exporters.ts` builds:

- Mermaid graph from agents and connections.
- YAML specification from the store.
- ZIP file tree from `src/filetree/generateTree.ts`.

## Extending

Add domain fields in `src/model/types.ts`, update the store and inspector, then
extend the exporters and linter rules. Keep the bundled ARtex seed separate
from user-created specifications.
