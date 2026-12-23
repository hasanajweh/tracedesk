# TraceDesk build plan

Each row ends in something another person can try. Work top to bottom unless evidence changes the priority. Only R1 is implemented.

| Step | Question | Deliverable | Acceptance check |
|---|---|---|---|
| R1 · Support inbox | Can I investigate a confusing report and write a useful reply? | Six examples, local cases, checklists, templates, optional AI, notes, handoff and counts | Run [the 429 exercise](cases/TD-1042.md) with and without a code |
| R2 · New evidence | Can I revise my diagnosis when the customer replies? | Add a wallet code to an unknown local case and log the previous value | Preserve the draft, flag stale guidance, reset code-specific checks, keep the original report |
| R3 · Analysis | Are repeat contacts about the same failure? | Add timestamps with zones and a filterable grouping by code and time | Separate busy sites from plan limits. Show denominator, window and unknowns |
| R4 · Advisory | Can we prevent the next contact? | Write a short English and Arabic help article from a verified pattern | A reader can choose a safe action from either language. Test English identifiers inside RTL text |
| R5 · Reliability | Should related cases become an incident? | A simulated timeline with two independent observations, impact, owner and next update | One case cannot auto-declare an outage. Distinguish simulated resolution from verified recovery |
| R6 · Learning | What changed after the incident? | Postmortem, one prevention task, regression test and evidence link | A new reviewer can replay the failure and confirm the fix |

## Start R2 in one session

**User story.** I first received “429”. The customer later shared `site_busy`. I need to update the guidance without deleting my original reply or silently claiming I ran new checks.

1. Sketch a pure transition in `lib/cases.ts`. Decide what evidence to preserve and what to reset. First write tests for unknown → known, known → corrected and unchanged code.
2. Implement a small control near the investigation. Explain what happens to completed checks before changing the code.
3. Reopen the case after reload. Verify the original message remains unchanged, completed checks refer to the current code and any older guidance is clearly marked.
4. Update the storage reader for existing v1 data. Verify the assistant still sends only the built-in example or make modified samples ineligible.
5. Record the decision and a short before/after example in [EVIDENCE.md](EVIDENCE.md).

## Defer until needed

Team accounts, external ticket ingestion, hosted storage and on-call integrations introduce operational and privacy obligations. Decide on them when a real workflow calls for them. Keep this version local and synthetic.
