# Security model

## What PipeForge is

PipeForge is a client-side editor for pipeline specifications. It renders and
exports a data model; it does not execute agents, open network connections to
targets or run security tests.

## Trust boundaries

| Boundary | Control |
|----------|---------|
| Browser to local files | User-initiated download only |
| Browser to third parties | Google Fonts only |
| Exported specification | User responsibility |
| Repository | No secrets, target data or customer data |

## Offensive content

The bundled ARtex specification describes an offensive security workflow. It is
provided as an architecture example. Use it only for systems you own or for
engagements with written authorization.

## Data handling

- No backend and no telemetry.
- Launch-panel values stay in the browser session.
- Exported YAML, Mermaid and ZIP files can contain prompts, URLs and target
  descriptions. Review them before sharing.

## Reporting

Open a private GitHub Security Advisory for vulnerabilities in PipeForge.
