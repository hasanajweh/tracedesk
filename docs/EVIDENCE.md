# Evidence log

Use one row per claim. Keep simulation labels visible even when the software being tested is real.

| Scope | What a reviewer can verify | Evidence | Limit |
|---|---|---|---|
| Practice inbox | Create, search, triage, draft, hand off and resolve | [App](../app/page.tsx) and [screen](workspace.png) | Single-browser storage |
| Support judgment | A bare 429 changes meaning when a specific wallet code arrives | [TD-1042](cases/TD-1042.md) | Fictional conversation |
| AI integration | Wallet connection, request and optional insertion via AI Connect | [Browser test](../tests/wallet.pw.js) and [assistant](../app/assistant.tsx) | Simulated wallet. No live provider run |
| Analysis | Open cases grouped by code | [Overview](../app/panels.tsx) | Sample counts only |
| Reliability | Criteria for escalation and follow-up | [Case study](cases/TD-1042.md) | Design exercise. No service telemetry |

## External contributions

No upstream issue, pull request or deployment is claimed here. Add a public permalink after work is submitted. Record what changed and whether it was proposed, accepted or merged.

## Authorship

The starter code, synthetic examples and documentation were developed with AI assistance. A personal case should be added only after its author reviews the facts, anonymization and publication rights.
