# Security Policy

## Supported versions

| Version | Supported |
|---------|-----------|
| 0.1.x   | yes       |

## Scope

PipeForge is a frontend design tool for pipeline specifications. It does not
execute agents, send traffic to targets or run security checks.

The bundled ARtex specification describes an offensive security workflow. Use
it only for systems you own or for engagements with written authorization.

## Reporting a vulnerability

Open a private GitHub Security Advisory in this repository. Do not publish
exploit details or real target data in a public issue.

## Data

- The application has no backend and no telemetry.
- Configuration entered in the launch panel stays in the browser session.
- Do not put API keys, tokens or customer data into exported specifications.
