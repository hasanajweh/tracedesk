# Working with AI in short sessions

Use one case, one decision and one acceptance check per session. A good session can end with a better question and no code.

## Context budget

Start with [AGENTS.md](../AGENTS.md), one roadmap row and one relevant example. Read the implementation files only after selecting a change. Avoid generated folders, full repository dumps, private notes and past chat transcripts. Reuse an existing playbook when a template answers the question.

| Pass | Give the assistant | Ask for | Your decision |
|---|---|---|---|
| 1 · Understand | A fictional symptom and what is known | Two possible explanations and the smallest check that distinguishes them | Which check you would actually run |
| 2 · Challenge | Your proposed action | A counterexample, a risk and a safer alternative | What would make you stop or escalate |
| 3 · Build | The chosen rule, relevant files, expected behavior | One failing test and the smallest change to pass it | Whether the behavior matches your judgment |
| 4 · Review | The diff and test results | Missing evidence, privacy leaks, edge cases and confusing wording | What to ship |
| 5 · Record | A verified result and link | A short handoff with one open question | What you are willing to claim publicly |

## Prompts to reuse

**Interview me before coding**

> Read only the selected roadmap row and the sanitized case I paste. Ask me one question about the decision that would change the response. Wait for my answer. Do not guess the outcome or write code yet.

**Turn judgment into behavior**

> Show a table with evidence, safe next action and escalation threshold. Include a case where my first theory is wrong. Use only the supplied facts. Mark missing evidence explicitly. Stop after the table.

**Implement one change**

> Implement the agreed rule in the smallest relevant files. Start with a regression test. Preserve earlier case data and keep notes out of provider requests. Do not add a dependency or external action without explaining why. Run npm run check and test the changed workflow at phone and desktop sizes.

**Review without rewriting**

> Review the diff as a support lead. Quote unsupported claims, check whether an action could run twice, and explain what a confused user would still need. Give file locations and a test for each important issue. Do not edit.

## Five checks before accepting a draft

- Does the opening address the user’s actual worry?
- Is every claim grounded in the message, a reproduced observation or a linked reference?
- Is there one safe next step and a clear follow-up if it fails?
- Have we avoided asking for secrets, promising a deadline or implying we checked a private account?
- Could a second agent continue the investigation from the internal note?

If any answer is no, revise the draft yourself before using it.

## End-of-session handoff

```text
Decision and reason
Files changed
Evidence and checks run
Known gaps
Next smallest task
```

Keep the handoff to five lines. Save only public-safe facts in [the evidence log](EVIDENCE.md).
