# Architecture and boundaries

TraceDesk is a single Next.js application. The first version has no application database, queue or API routes. Rendering a practice case does not require a connected model.

| Layer | Files | Owns | Must stay out |
|---|---|---|---|
| Case rules | [cases.ts](../lib/cases.ts) | Typed cases, runbooks, filtering, templates, validation | React state and network calls |
| Workflow | [page.tsx](../app/page.tsx) | Queue, selection, drafts, status, checklist and browser persistence | Provider credentials |
| Supporting views | [panels.tsx](../app/panels.tsx) | New case, library, counts, clipboard and dialogs | Customer messaging |
| AI request | [assistant.ts](../lib/assistant.ts) | Minimal prompt with reviewed guidance | Notes, names, account data and custom cases |
| Wallet | [assistant.tsx](../app/assistant.tsx) | Lazy SDK import, connection, generation, cancellation and preview | Tool execution, automatic insert, automatic sending |
| Evidence | [tests](../tests) and [case study](cases/TD-1042.md) | Reproducible assertions and decision rationale | Real customer identifiers |

## The path through the app

1. A browser opens the practice inbox. The local snapshot under `tracedesk:v1` is validated after hydration. If the snapshot is unreadable, the app uses temporary state and preserves the stored value.
2. The selected code determines the playbook. A number alone leaves the case in the unknown branch. A check means the agent marked a step, never that an external verification ran.
3. Reply and note use different fields. The engineering handoff includes the note. The reply does not. Copying requires a user action and can fail if browser clipboard access is denied.
4. Opening the AI dialog for a sample loads the SDK. Choosing generation sends the canonical sample by ID, even if local storage changed. The user can close the dialog to abort. Provider text renders as plain text for review. A missing wallet, interrupted turn or unavailable provider leaves local editing available.
5. Resolve and reopen update the local queue. Analysis is a count of open records grouped by code. There is no telemetry or service health inference from these counts.

## Known boundaries

- One browser profile and one tab. Last write wins. Local data can be read by other users of that profile. Avoid sensitive data.
- The UI is English. Text fields support automatic direction. Full interface localization belongs to R4 and later work.
- A site key is a public identifier. Keep all provider credentials out of this application. The SDK and wallet manage their own connection state.
- Counts and prepared handoffs are for practice. Publication, issue creation, customer contact and incident announcements stay outside the application.

## Decision record

Use a deterministic template for a known troubleshooting path. A model is optional for alternative phrasing. This keeps the investigation reproducible and allows a hiring reviewer to try the entire manual path without installing anything beyond the app. Revisit persistence before adding a second operator or real records.
