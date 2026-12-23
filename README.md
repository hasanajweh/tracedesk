# TraceDesk

A practice inbox for investigating AI support cases. Start with a customer’s message, check the evidence, then write a reply or prepare an engineering handoff.

[Live demo](https://tracedesk-seven.vercel.app)

**[Read the 429 case study](docs/cases/TD-1042.md)** · [Build plan](docs/ROADMAP.md) · [Architecture](docs/ARCHITECTURE.md) · [دليل الشغل بالعربي](docs/START-AR.md)

![TraceDesk inbox with the sample 429 case and its investigation checklist](docs/workspace.png)

## Try a case in two minutes

1. Open **TD-1042**. Maya sees a 429 and wonders whether she needs a different subscription. What would you check before answering?
2. Compare the reported `site_busy` code with the [wallet error table](https://tensorpass.app/docs/protocol/wallet-provider#errors). Mark the first check. Leave the others open until you have evidence.
3. In **Internal note**, record what you know and one thing you still need. Switch to **Reply** and write your own answer before comparing it with **Template**.
4. Choose **Prepare handoff**. Check that the note appears there and stays out of the customer reply. Nothing is sent.
5. Use **+** to add a fictional report with only “429” and leave the code unknown. Compare the advice. The number alone cannot identify the limit.

## Run locally

Use Node 24 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The six fictional tickets, search, playbooks, open-case analysis, drafts and handoffs work without an AI account. On a phone, tap a ticket and scroll below the composer for the investigation.

## Optional AI Connect integration

**Draft with AI** loads [TensorPass AI Connect](https://github.com/tensorpass/aiconnect) on demand. In a browser with AI Wallet, connect a test account, review the scope and choose **Generate a draft**. The provider receives the built-in example message, wallet code and reviewed guidance. Only **Insert suggestion** adds the returned text to the editor. No tool can send or resolve a ticket.

Without a wallet, use **Template**. To configure a public [site key](https://tensorpass.app/docs/quickstart/site-key), copy `.env.example` to `.env.local`, set `NEXT_PUBLIC_TENSORPASS_SITE_KEY` and restart. The SDK warns when the key is absent. Never put a provider credential in a public browser variable. This integration uses the browser wallet path.

**Verification scope.** The [browser check](tests/wallet.pw.js) exercises the real SDK against a simulated wallet. Live provider output and billing have not been verified. See [testing](docs/TESTING.md).

## Scope and privacy

This is an independent training project. All names, messages and outcomes in the demo are fictional. Use only non-sensitive practice data. Browser storage is local to this origin and profile, unencrypted and shared by tabs. Use one tab. Clearing site data removes your local work. There is no account system, production monitoring, outbound messaging or live customer data.

## Work on TraceDesk

- [AI workflow](docs/AI-WORKFLOW.md) gives a short prompt for each stage and a review rubric.
- [Experience worksheet](docs/templates/experience.md) turns your own support judgment into a small, testable feature.
- [Evidence log](docs/EVIDENCE.md) separates shipped work, simulations and external contributions.
- `npm run check` runs lint, TypeScript, unit tests and a production build.
