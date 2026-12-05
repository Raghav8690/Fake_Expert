# Codex — Token Optimization Without Sacrificing Code Quality

**Practical developer guide | 5 December 2026**

## 1. Optimization objective

Optimize **usage per correctly completed task**, not the number of tokens in a single response. A cheap but incorrect implementation that needs three repairs is not efficient. Keep a capable coding model, provide relevant context, eliminate redundant work, and retain testing and security checks. No technique guarantees identical intelligence at every reasoning level or a fixed percentage of savings.

## 2. Why Codex consumes usage quickly

| Source | Typical waste | Better approach |
|---|---|---|
| Input context | Entire repositories, repeated specifications, long conversations | Relevant files, symbols and concise requirements |
| Reasoning | Maximum effort for trivial changes | Match effort to complexity and risk |
| Tool results | Huge logs, generated files, repeated directory listings | Targeted search and diagnostic excerpts |
| Output | Reprinting complete files and lengthy explanations | Edit files directly; report changes and evidence |
| Rework | Ambiguous requirements, speculative fixes | Acceptance criteria and focused verification |
| Delegation | Multiple agents exploring the same code | One agent by default; parallelize only independent work |

Usage allowance is not necessarily identical to raw token counts. Model, cached versus uncached input, generated output, tools, execution mode and plan rules can affect consumption. Check Settings → Usage, and `/status` in Codex CLI. OpenAI's December 2026 guidance describes a transition to shared ChatGPT and Codex allowances on eligible plans; verify the actual state of your account. Do not assume opening a fresh chat resets your quota.

## 3. Recommended model and reasoning strategy

Keep your strongest practical coding model as the default. Start at medium reasoning for ordinary development where supported. Do not change to a weaker model merely to save usage on a difficult task.

| Task | Suggested effort, if supported |
|---|---|
| Rename, CSS spacing, simple copy edits | Low or medium |
| Feature implementation, ordinary bugs, unit tests | Medium |
| Architecture decisions, difficult bugs, cross-module changes | High |
| Concurrency, authorization, migrations, subtle security problems | High; extra high when warranted |

These are starting recommendations, not fixed rules. Escalate if evidence is contradictory, an attempted fix fails, or the change has serious consequences. Low effort can miss edge cases. Use the normal speed tier for routine work rather than a premium fast mode if it consumes more allowance. Exact model options and settings depend on the client and account.

## 4. Set up concise repository instructions

Use a root `AGENTS.md` for durable project-specific rules. Codex recognizes this file. Avoid putting a complete product specification, tutorials, lengthy examples or a full file tree in it. Keep detailed documentation separate and link to the relevant file when a task requires it. A useful starting target is 20–40 meaningful lines, not a platform limit.

Example layout (adapt to your actual repository):

```text
project/
  AGENTS.md
  README.md
  docs/
    architecture.md
    gameplay.md
    content-schema.md
  src/
  worker/
  tests/
```

### Copy this into your root AGENTS.md

```markdown
# Repository instructions

## Objective
Deliver correct, maintainable changes with minimal unnecessary work.

## Scope
- Implement the requested outcome and preserve unrelated behavior.
- Use existing architecture, conventions and dependencies unless a change is justified.
- Start with relevant files and expand inspection when dependencies, correctness or security require it.
- Do not scan generated artifacts, vendor directories, or large datasets unless relevant.
- Do not introduce new features or unrelated refactors.

## Verification
- Inspect relevant tests and contracts before changing behavior.
- Add or update tests for changed behavior, including meaningful failure cases.
- Run targeted checks first; broaden verification according to risk.
- Never skip necessary checks to save usage, and never claim a check passed unless it ran successfully.
- Preserve security boundaries and existing user changes.

## Communication
- Keep routine updates and final summaries concise.
- Report changed files, checks run, and remaining risks or blockers.
- Ask only when a material requirement cannot safely be inferred.
- If blocked, explain the evidence and next useful action rather than repeating identical attempts.
```

Merge with existing instructions instead of overwriting them. Add actual build/test commands and project-specific invariants once verified. Use scoped instructions for genuinely different subsystems, not duplicated policies in every directory. Do not demand that the agent read every document at startup.

## 5. Write outcome-oriented prompts

Use one coherent deliverable per task. Provide enough context to act, but avoid dictating every command or internal reasoning step.

### Universal task template

```text
Goal: [observable outcome]
Context: [relevant file paths, symbols, current behavior]
Requirements: [expected behavior and constraints]
Acceptance: [tests or observable success conditions]
Scope: preserve unrelated behavior; inspect dependencies as needed.
Deliver: implement and verify; concise summary of changes, checks and risks.
```

For a simple change, a single clear sentence is sufficient. Do not paste this entire template mechanically every time.

### Example: inefficient vs efficient

**Avoid:** Read my entire project, understand every file, optimize everything, fix all bugs and explain all code in detail.

**Prefer:** Fix duplicate vote submission in the room state machine. A player may lock only one vote per round, including after reconnect. Preserve current scoring and public/private views. Add regression tests for duplicate requests and run relevant checks. Report files changed and results.

The second prompt constrains the outcome without preventing Codex from investigating cross-file dependencies.

## 6. Control context and session lifetime

- Continue the same thread when working on the same bug or feature; existing context can avoid repeated discovery.
- Start a fresh thread when switching to an unrelated task or when obsolete history dominates the conversation.
- Use `/compact` in Codex CLI where available after a meaningful milestone or as context grows. Other clients may compact automatically or expose different controls.
- Compaction preserves useful working state but can lose details and itself consumes processing. Do not compact after every turn or assume it refunds past usage.
- Maintain durable decisions in code, tests and concise docs rather than relying on chat history alone.
- Before switching threads, preserve unresolved details and exact failing tests, not a full transcript.

### Handoff template (only when needed)

```markdown
# Current task state
Goal:
Completed changes:
Relevant files/symbols:
Decisions and invariants:
Checks run and results:
Remaining issue / next action:
```

A handoff of roughly 10–20 lines often suffices. Verify facts against the repository on resumption. Do not generate a new handoff after every minor edit.

## 7. Efficient repository exploration and terminal output

Start with `git status --short`, a relevant diff, a symbol search or known entry point. Prefer a narrow search to dumping all source files. Exclude generated assets unless they matter. On Windows PowerShell, `rg` requires ripgrep to be installed; use `Select-String` on targeted files if unavailable.

```sh
# Examples: adapt paths to the actual project
 git status --short
 git diff --stat
 rg -n 'submitVote|submit_vote' src worker tests
 rg --files src worker tests
 git diff -- worker/game/scoring.ts
```

For large logs, retain the full log on disk but inspect the relevant error and surrounding context. Include stack traces, exit codes and test names. Avoid dumping dependencies, lockfiles, minified JavaScript, build output, binary assets or large JSON datasets without a reason. Never hide a failure by showing only the last few lines of output or discarding the exit status. Do not read or send secrets from `.env` or credential files.

For large data tasks, write a deterministic script to count records, validate schema, or identify invalid entries. Let the terminal do mechanical computation rather than asking the model to reason over thousands of raw records. Inspect representative records and all relevant failures; review full data when semantic quality requires it.

## 8. Efficient coding and debugging workflow

1. Define expected behavior and reproduce the issue if possible.
2. Inspect relevant code, tests and dependencies.
3. Form a root-cause hypothesis supported by evidence.
4. Implement a coherent fix using existing patterns.
5. Run the smallest meaningful regression checks first.
6. Inspect the resulting diff and broaden testing if contracts or shared components changed.
7. Finish when acceptance criteria are met, or explicitly report the blocker.

Do not impose a fixed tool-call limit, line limit or retry count. Such restrictions can prevent solving difficult problems. If repeated attempts produce no new information, change the diagnostic strategy or request missing evidence. Never disable failing tests, weaken assertions, bypass authorization or suppress errors to obtain a green result.

### Bug-fix prompt

```text
Expected: ...
Actual: ...
Reproduction: ...
Relevant error/stack trace: ...
Find the root cause, implement a focused fix, and add a regression test.
Preserve unrelated behavior. Run relevant checks and report unresolved failures.
```

### Feature prompt

```text
Implement [feature] in [subsystem].
Expected behavior: ...
Constraints: ...
Acceptance criteria: ...
Reuse existing patterns; inspect dependencies as needed. Test the changed behavior.
Do not add unrelated features or dependencies. Summarize the diff and verification.
```

### Review prompt

```text
Review the current diff for correctness, security, regressions and missing tests.
Inspect affected dependencies when needed. Prioritize actionable findings with file/line
references and reproduction conditions. Avoid stylistic suggestions unless consequential.
Do not edit files unless requested.
```

## 9. Use tools, skills and agents selectively

- Enable only relevant optional connectors, MCP tools and skills for the workflow where your client allows it. Keep essential development and security tools available.
- Avoid overlapping skills that repeat instructions. Store infrequently needed reference material separately.
- Prefer deterministic linters, compilers, formatters and tests over asking the model to manually check everything.
- Use subagents only when independent investigations or specialized reviews justify the additional context and coordination cost. Do not run several agents on the same small bug by default.
- For longer work, group related changes into verifiable milestones. Avoid both a giant undefined task and dozens of tiny prompts that repeatedly rediscover the same context.
- Keep normal sandbox, approval and safety protections. Disabling protections is not a token optimization.

## 10. Apply the strategy to Fake Expert

Example tailored to the proposed React/TypeScript, Cloudflare Worker and Durable Object design. Paths and commands are illustrative, not verified against your live repository.

| Task | Context to provide | Verification |
|---|---|---|
| Logo or character placement | Relevant component, styles, image asset path | Responsive UI and visual check |
| Add meme reactions | Discussion UI, event schema, existing rate limit | Reaction rendering, throttling, no scoring changes |
| Fix scoring | Scoring module, vote/guess contract and tests | All role outcomes, no-answer rules, duplicate scoring |
| Improve topic content | Content schema and relevant records | Unique IDs, valid references, alias matching, manual leak-risk review |
| Reconnect bug | Socket handler, session recovery, state machine | Reconnect during each affected phase, private state isolation |

### Example project-specific AGENTS.md addition

```markdown
## Fake Expert invariants
- Keep the existing gameplay simple; cosmetic features must not grant abilities.
- Topics, aliases and private roles stay server-side until their authorized reveal.
- The server owns timers, vote validity and scoring; scoring is idempotent.
- Preserve reconnect behavior, mobile usability and reduced-motion support.
- Do not add paid services, accounts, or new gameplay mechanics without approval.
- Read the relevant gameplay specification section when changing a rule.
```

### Example: implement a reveal animation

```text
Add a short comic stamp animation to the existing round reveal.
Use the current reveal result and existing styling conventions. Do not alter phase
transitions, scores, role visibility, or network events. Respect reduced motion.
Verify both caught and escaped outcomes and check mobile layout.
```

### Example: validate the topic pack

```text
Validate the server-side topic JSON for duplicate IDs, invalid related-topic references,
missing questions and empty aliases. Use a small deterministic validator instead of printing
the entire JSON. Report offending records and fix only confirmed schema issues.
Separately flag potentially revealing or weak questions for editorial review.
```

## 11. Measure savings without sacrificing quality

Track a few comparable tasks before and after applying this workflow. Use account usage history or client statistics where available. If exact per-task tokens are not exposed, record approximate allowance change without treating it as a precise token count. Avoid unrelated concurrent sessions during measurement.

| Metric | What to record |
|---|---|
| Usage | Input/cached/output tokens if available, otherwise allowance change |
| Correctness | Acceptance tests and regression checks passed |
| Rework | Number of follow-up fixes needed |
| Time | Total elapsed time until acceptance |
| Scope | Unrelated file changes or dependencies added |

Compare similar tasks using the same model and effort where possible. If savings come with more bugs, longer completion time or skipped tests, reverse that optimization. There is no reliable universal savings percentage.

## 12. Daily checklist

- [ ] Select a capable model and reasoning effort appropriate to task risk.
- [ ] Give one clear outcome and acceptance criteria.
- [ ] Refer to relevant files rather than pasting unnecessary context.
- [ ] Keep repository instructions short and current.
- [ ] Avoid unnecessary agents, tool outputs and repeated exploration.
- [ ] Allow deeper investigation where correctness requires it.
- [ ] Run relevant tests and review the diff.
- [ ] Request concise reporting, not reduced verification.
- [ ] Compact or start a fresh thread at a natural boundary when useful.
- [ ] Check usage and evaluate cost per successful task.

## 13. What not to do

Do not force minimal reasoning everywhere, request no tests, mandate a maximum number of tool calls, require the smallest possible diff regardless of correctness, forbid reading necessary dependencies, or use undocumented config keys advertised as token-saving hacks. Do not assume `.gitignore` is a security boundary or that starting a new thread guarantees lower usage. Avoid giant universal prompts that tell Codex to optimize itself on every request. A lean instruction file and clear task usually work better.

## 14. Official references

Product guidance consulted on 5 December 2026; settings and allowances can change. The templates and task-specific recommendations above are proposed practices, not guaranteed product settings or benchmark results.

- [OpenAI Help — Understanding ChatGPT and Codex usage limits](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-usage-limits)
- [OpenAI Help — Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)
- [OpenAI Developers — Rethinking skills and prompts for GPT-6 Astra](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra)
- [OpenAI Cookbook — Codex prompting guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide)
- [OpenAI Cookbook — Iterating development workflows with Codex](https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex)
- [OpenAI API — Reasoning effort](https://developers.openai.com/api/docs/guides/reasoning)

**Recommended default:** capable model + appropriate reasoning + concise task + relevant context + evidence-based implementation + complete risk-appropriate verification.
