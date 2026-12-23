# TraceDesk contributor guide

This is a practice inbox for support work. Preserve the distinction between a report, a verified fact and a simulation.

1. Read the relevant section of docs/ROADMAP.md, one case and the files it touches. Use docs/AI-WORKFLOW.md for the session format. Start with the user's goal and a check that would prove it.
2. Keep personal material in the ignored private/ directory. Do not inspect private notes, .env files, customer data or credentials unless the owner explicitly selects the content. Never copy them into a fixture or a prompt.
3. Keep case rules in lib/cases.ts, prompt content in lib/assistant.ts and SDK calls in app/assistant.tsx. Keep templates and manual editing usable without AI. Only canonical synthetic samples are eligible for provider calls.
4. Preserve drafts, notes, the storage version and a recovery path when changing case data. Test unknown codes and interrupted operations. Never infer an outage or billing decision from a status number alone.
5. Use the existing UI scale, keyboard navigation and mobile workflow. Check desktop and phone with Playwright CLI, console errors, dialog focus and mixed-direction text. Review changed UI against the Vercel web interface guidelines.
6. Run npm run check and follow docs/TESTING.md. Report what was tested, what remains unverified and the next small task. Update docs/EVIDENCE.md only with supportable claims.

Do not send messages, publish issues or push commits without authorization. No fabricated employment history, uptime, customer results or upstream contributions.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
