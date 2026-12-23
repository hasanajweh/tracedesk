# Verification

Use a fresh browser profile with fictional data. The automated wallet test writes a local draft. Never run it against a real workspace.

## Local checks

Run `npm ci` and `npm run check` on Node 24. The check includes lint, a type check, seven Node tests and a Next production build. The unit tests cover SDK code compatibility, ambiguous 429s, busy-site guidance, interrupted actions, search, corrupt storage and AI payload exclusions.

## Browser checks

Run `npm run dev`. With Playwright CLI available, use a new named session from the repository root.

```sh
playwright-cli -s=tracedesk-test open http://localhost:3000
playwright-cli -s=tracedesk-test run-code --filename=tests/wallet.pw.js
playwright-cli -s=tracedesk-test close
```

The test installs a test provider on the page before reload. The real AI Connect client asks for status, connects and submits the chat request. The test provider returns fixed text. The test checks the code in the request and the inserted draft. No AI account is used. A missing site key can produce a warning from the SDK.

## Manual regression checklist

| Action | Expected result |
|---|---|
| Open TD-1042, mark one check, insert a template and write a note | Reload retains all three. The reply excludes the note |
| Prepare a handoff | Shows only the checks marked complete, the note and outstanding steps separately |
| Resolve then reopen | The case stays selected and changes queue |
| Search for an absent term and clear it | Helpful empty state, then the queue returns |
| Create a local case with Arabic text, 429 and unknown code | Direction follows the text. The playbook asks for exact wording. No generation request is possible |
| Open AI on a sample without a wallet | A recovery message appears. Escape closes the dialog. Templates remain available |
| Open analysis and the playbook library | Counts reflect the open queue. Each playbook expands |
| Repeat at 390 × 844 and 1440 × 900 | Phone navigation returns to the inbox. The desktop shows inbox, case and investigation together |

Before claiming live provider support has been tested, use a consenting test account, a configured site key and only built-in sample text. Record the browser, extension and SDK versions, observed behavior and any limitations. Never publish account details.
