# Budget

Event and club finances: executives record income and expense entries,
advisors approve them. A two-role workflow where the person spending is never
the person approving.

**Routes:** `/account/executive/budget` · `/account/advisor/budget`
**Actions:** `executive-actions.js` (`execCreateBudgetEntryAction`, `execUpdateBudgetEntryAction`, `execDeleteBudgetEntryAction`) · `advisor-actions.js` (`approveBudgetEntryAction`)
**Data:** [`data/budget.js`](../../../../app/_lib/services/data/budget.js)
**Tables:** `budget_entries`

---

## Capabilities

| Capability           | Role        | Implementation                |
| -------------------- | ----------- | ----------------------------- |
| Create an entry      | executive   | `execCreateBudgetEntryAction` |
| Edit an entry        | executive   | `execUpdateBudgetEntryAction` |
| Delete an entry      | executive   | `execDeleteBudgetEntryAction` |
| **Approve an entry** | **advisor** | `approveBudgetEntryAction`    |

### Data layer

| Function                                                       | Returns                                      |
| -------------------------------------------------------------- | -------------------------------------------- |
| `getAllBudgetEntries`                                          | Every entry, joined to its event and creator |
| `getBudgetEntriesByType`                                       | Filtered by income or expense                |
| `getBudgetSummary`                                             | Aggregated totals                            |
| `createBudgetEntry`, `approveBudgetEntry`, `deleteBudgetEntry` | Writes                                       |

---

## Separation of duties

```
executive                          advisor
    │                                 │
    ├── create entry ──> pending ─────┤
    │                                 │
    ├── edit                          └── approveBudgetEntryAction ──> approved
    └── delete
```

**An executive cannot approve their own entry, and an advisor does not create
entries.** The approval action lives in `advisor-actions.js` and is guarded for
the `advisor` role; the create/edit/delete actions live in
`executive-actions.js` behind `executive`.

This is the only place in the platform with a genuine two-party financial
control. Do not add an executive-callable approve path, and do not "simplify"
by moving approval into `executive-actions.js` — the split is the control.

Advisors reach this alongside their other approvals (join requests, member
profiles) — see
[Administration](../../06-admin/02-administration/README.md#advisor-oversight).

---

## Data model

| Table            | Holds                                                                             |
| ---------------- | --------------------------------------------------------------------------------- |
| `budget_entries` | Amount, type (income/expense), description, linked event, creator, approval state |

Entries join to `events` and to `users` through
`budget_entries_created_by_fkey`, so a summary can attribute spend to both an
event and the person who recorded it.

---

## Access control

| Surface              | Role                                                              |
| -------------------- | ----------------------------------------------------------------- |
| Create, edit, delete | `executive`                                                       |
| Approve              | `advisor`                                                         |
| View                 | `executive`, `advisor` (admins reach it through their own panels) |

Every action derives the actor from the session, so the creator recorded on an
entry cannot be spoofed.

---

## Constraints and limits

- Approval is one-way in the UI — there is no built-in "unapprove" action.
  Reversing an approval means editing the row directly.
- Deleting an approved entry is not blocked at the action layer; treat deletion
  of approved financial records with care.
- There is no audit trail specific to budget beyond `activity_logs`.

---

## Extending it

1. New entry field → migration, then the three `exec*BudgetEntryAction`
   functions, then the form.
2. **Never** add an approve path callable by `executive`.
3. New report → extend `getBudgetSummary` in the data layer rather than
   querying `budget_entries` from a page.

---

## Related

| Document                                                               | Covers                               |
| ---------------------------------------------------------------------- | ------------------------------------ |
| [Category index](../README.md)                                         | Platform features                    |
| [Feature Catalog](../../README.md)                                     | All features                         |
| [Administration](../../06-admin/02-administration/README.md)           | Advisor approvals, executive panel   |
| [Events](../../00-shared/04-events/README.md)                          | Events that budget entries attach to |
| [Roles & Access Control](../../06-admin/01-roles-and-access/README.md) | The guard model                      |
