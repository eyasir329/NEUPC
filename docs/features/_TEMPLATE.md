# <Feature Name>

One or two sentences: what this feature does and who it is for. Lead with the
thing a reader needs to know before anything else.

**Routes:** `/path/one`, `/path/two`
**Actions:** `<module>-actions.js` — N actions (link it: `../../../../app/_lib/actions/<module>-actions.js`)
**API:** `/api/<group>/…` (omit if the feature has no endpoints)
**Tables:** `table_one`, `table_two`

---

## Capabilities

What the feature can actually do, and the symbol that does it. One row per
capability — this is the table readers scan first.

| Capability | Role   | Implementation |
| ---------- | ------ | -------------- |
| …          | member | `someAction`   |

## How it works

The mechanism. Cover the parts that are not obvious from reading the action
names: ordering constraints, state machines, background work, external calls.
Use a diagram when the flow has more than three steps or branches.

## Data model

| Table       | Holds |
| ----------- | ----- |
| `table_one` | …     |

Note anything surprising — a deprecated column, a denormalized rollup, a
constraint mirrored in application config.

## Access control

Who can reach this, and which guard enforces it. Link to
`../../06-admin/01-roles-and-access/` rather than restating
the model. Call out asymmetries and anything a reader could get wrong.

## Constraints and limits

Rate limits, size caps, validation rules, and their enforcement point. State
where a limit is advisory rather than absolute.

## Extending it

What to do when adding to this feature — the steps, in order, plus the pieces
that must change together (a config value and its DB constraint, for example).

## Related

| Document          | Covers          |
| ----------------- | --------------- |
| `../../README.md` | Feature catalog |

---

## Path depth

A feature doc lives at `features/<NN>-audience/<NN>-feature/README.md`, four
levels below the repo root. Relative links from it:

| Target                         | Path                                              |
| ------------------------------ | ------------------------------------------------- |
| Application code               | `../../../../app/…`                               |
| Another feature                | `../../<NN>-category/<NN>-feature/`               |
| A sibling in the same category | `../<NN>-feature/`                                |
| Reference / architecture       | `../../../reference/…`, `../../../architecture/…` |
| Feature catalog                | `../../README.md`                                 |
| Category index                 | `../README.md`                                    |

## Conventions for these docs

Delete this section in a real feature doc — it is guidance for the author.

**Cite real symbols.** Every function, table, route, and file named must exist.
Verify before writing; a confidently wrong name costs more than an omission.

**Say what is not true.** Where the code diverges from the documented pattern,
say so and mark it as a known inconsistency. Silent drift is what made the
previous documentation untrustworthy.

**Distinguish tiers.** "41 platforms" and "17 with sync adapters" are different
claims. Where a number could mislead, give both and explain the gap.

**Link, do not restate.** The security model lives in one document. Feature docs
link to it and note only their own deviations.

**Explain the why for anything counterintuitive** — why members cannot DM
admins, why bootcamp panels are duplicated per role, why the leaderboard is
precomputed. A reader who understands the reason will not "fix" it by mistake.

**Keep counts honest.** If you state a number, derive it from the code at the
time of writing, and prefer a stable phrasing ("30+ endpoints") where exactness
will rot fast.
