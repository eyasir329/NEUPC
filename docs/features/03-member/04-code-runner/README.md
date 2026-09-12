# Code Runner

An in-browser code playground for members: write code in one of nine languages,
run it, format it, and ask an AI tutor about it. Built for beginners learning to
code rather than for competitive submission.

**Routes:** `/account/member/code-runner`
**API:** `/api/code/execute` · `/api/code/explain` · `/api/code/format`
**Component:** [`CodeRunnerClient.js`](../../../../app/account/member/code-runner/_components/CodeRunnerClient.js)
**Editor:** CodeMirror 6 (`@uiw/react-codemirror`)

---

## Capabilities

| Capability      | Endpoint                 | How                                           |
| --------------- | ------------------------ | --------------------------------------------- |
| Run code        | `POST /api/code/execute` | Compiled/interpreted remotely by Wandbox      |
| Explain / debug | `POST /api/code/explain` | AI tutor (Gemini, OpenAI-compatible fallback) |
| Format source   | `POST /api/code/format`  | Prettier + language plugins, `sql-formatter`  |

All three require an active signed-in user via `requireApiSession` — see
[Roles & Access Control](../../06-admin/01-roles-and-access/README.md).

---

## How it works

### Execution runs off-platform

Code is **not** executed on our infrastructure. `/api/code/execute` posts to the
public **Wandbox** compile API:

```
const WANDBOX_API = 'https://wandbox.org/api/compile.json';
```

This is the single most important fact about this feature. It means:

- **No sandbox to maintain.** We never run untrusted user code on our servers,
  which removes an entire class of container-escape and resource-exhaustion
  risk.
- **We depend on a third party.** If Wandbox is down or rate-limits us, the
  runner stops working. There is no local fallback.
- **Code leaves our systems.** Whatever a member types is sent to an external
  service. Do not position this as a place for private or sensitive code.

`LANGUAGE_CONFIG` in the route maps each language to its Wandbox compiler name
and any compiler aliases.

### Languages

The editor offers **nine** languages, each with CodeMirror syntax support:

C · C++ · Go · Java · JavaScript · PHP · Python · Rust · TypeScript

`LANGUAGE_CONFIG` additionally carries entries for C# and Ruby, so the execution
backend supports more than the editor currently exposes. Adding one to the UI is
mostly a matter of wiring the CodeMirror language mode.

### The AI tutor is deliberately constrained

`/api/code/explain` uses a system prompt that **forbids giving the answer**. Its
rules, verbatim from the route:

> 1. NEVER provide fixed, corrected, or rewritten code
> 2. NEVER give the complete solution
> 3. DO explain what is wrong and WHY it happens
> 4. DO guide with numbered hint steps — each step is a question or hint, NOT an
>    answer

It diagnoses in one or two beginner-friendly sentences, points at the specific
line, explains jargon on first use, and ends with an encouraging note.

**Do not "improve" this into a code-fixer.** The constraint is the pedagogy: a
tutor that hands over working code teaches nothing, and this feature exists for
members who are still learning. Any change that lets it emit a corrected program
defeats its purpose.

Provider: Gemini via `GEMINI_API_KEY`, with an OpenAI-compatible message path in
the same route.

### Formatting

`/api/code/format` uses Prettier with `prettier-plugin-java` and
`@prettier/plugin-php`, plus `sql-formatter` for SQL. Languages Prettier cannot
handle are returned unchanged rather than erroring.

---

## Data model

**None.** Code Runner is stateless — nothing a member types is persisted. There
is no table, no history, and no saved-snippet feature. Each run posts to Wandbox
and returns output; each explain call is a one-shot request.

That is a deliberate scope boundary, not an omission. Adding persistence would
mean storing user code, which changes both the privacy story (see
[Execution runs off-platform](#execution-runs-off-platform)) and the retention
obligations.

---

## Access control

`requireApiSession` — any active signed-in user. There is no role requirement
beyond an active account, so members, mentors, and staff can all use it.

---

## Constraints and limits

- **No rate limiting.** None of the three routes calls `rateLimit`. Execution
  and AI calls are both externally metered and cost-bearing, so this is a gap
  worth closing — see [rate limiter](../../../../app/_lib/utils/rate-limiter.js)
  and the pattern in
  [Server Actions](../../../architecture/server-actions.md#rate-limiting).
- Execution timeout and output size are governed by Wandbox, not by us.
- The AI tutor requires `GEMINI_API_KEY`; without it, explain fails while run
  and format keep working.

---

## Extending it

1. **New language in the editor** → add its CodeMirror mode, then confirm
   `LANGUAGE_CONFIG` has a matching Wandbox compiler entry.
2. **New language for execution only** → `LANGUAGE_CONFIG` alone.
3. **Changing the tutor** → keep the no-solutions rules intact; adjust tone or
   depth, not the constraint.
4. **Before adding load** → put a rate limit on `/api/code/execute` and
   `/api/code/explain` first.

---

## Related

| Document                                                      | Covers                                        |
| ------------------------------------------------------------- | --------------------------------------------- |
| [Category index](../README.md)                                | Learning & practice features                  |
| [Feature Catalog](../../README.md)                            | All features                                  |
| [Problem Solving](../01-problem-solving/)                     | Competitive submissions (a different concern) |
| [API Reference](../../../reference/api-routes.md#code-runner) | Endpoint reference                            |
