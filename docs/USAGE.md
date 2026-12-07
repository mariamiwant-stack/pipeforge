# Usage

## Load the reference specification

Open the application and use the ARtex seed action in the header. It loads the
bundled multi-agent pipeline: agents, connections, phases and requirements.

## Edit the graph

- Drag agents on the canvas to change their position.
- Create connections between agents in the canvas.
- Select an agent to edit its role, phase, model, system prompt, tools and
  files in the inspector.
- Switch between inspector and file tree in the right panel.

## Requirements

The requirements panel stores input and output contracts and the tool policy
for the pipeline. Requirements can be attached to agents in the inspector.

## Linter

The linter checks the current specification and reports schema issues. Use it
before exporting or handing the specification to implementation.

## Export

- **YAML** — machine-readable pipeline specification.
- **Mermaid** — graph for documentation and review.
- **ZIP** — generated project file tree.

Review exported files before sharing: they can contain prompts, internal URLs
and target descriptions.

## Launch panel

The launch panel collects target, model, tool and notification parameters. It
does not execute the pipeline; it is a configuration surface for the
specification.

## Keyboard and layout

The layout is responsive. On narrow screens the right panel collapses; use the
header controls to reopen it.
