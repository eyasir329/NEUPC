# Committee

The club's organizational structure — positions and the people holding them,
rendered on the public committee page.

**Routes:** public `/committee` · `/account/{advisor,admin}/committee`
**Actions:** [`committee-actions.js`](../../../../app/_lib/actions/committee-actions.js) — 7 actions
**Tables:** `committee_positions`, `committee_members`

---

## Capabilities

| Capability                        | Implementation                                                                                    |
| --------------------------------- | ------------------------------------------------------------------------------------------------- |
| Create / edit / delete a position | `createCommitteePositionAction`, `updateCommitteePositionAction`, `deleteCommitteePositionAction` |
| Create / edit / delete a member   | `createCommitteeMemberAction`, `updateCommitteeMemberAction`, `deleteCommitteeMemberAction`       |
| Upload member avatar              | `uploadCommitteeMemberAvatarAction`                                                               |

---

## How it works

```
committee_positions          committee_members
  (President, Treasurer…)      (who holds one, term, avatar)
        │                              │
        └──────────── public /committee page ───────────>
                     rendered in display_order
```

A position is defined once and survives a change of officeholder; a member row
records who currently holds it. That separation is why the public page can show
the club's structure even where a seat is vacant.

---

## Positions and members are separate

`committee_positions` defines the roles that exist (President, Treasurer, …);
`committee_members` records who holds one.

Keeping them apart means a position survives a change of officeholder, and the
public page can render the structure even where a seat is vacant. Deleting a
position that still has members will orphan them — remove or reassign the
members first.

> **Committee membership is not a platform role.** It is organizational
> metadata for display. Application permissions come from `user_roles` and the
> guards described in [Roles & Access Control](../../06-admin/01-roles-and-access/README.md). Making
> someone President here grants them nothing; assigning them the `executive`
> role does.

---

## Data model

| Table                 | Holds                                              |
| --------------------- | -------------------------------------------------- |
| `committee_positions` | Position title, description, display order         |
| `committee_members`   | Person in a position — name, avatar, term, contact |

---

## Access control

Managing is `admin`, with advisors viewing at `/account/advisor/committee` for
oversight. The public `/committee` page is unauthenticated, served through
[`public-actions.js`](../../../../app/_lib/actions/public-actions.js) with ISR — a
change appears on the next revalidation.

---

## Constraints and limits

| Constraint     | Detail                                                                                              |
| -------------- | --------------------------------------------------------------------------------------------------- |
| Deletion order | Deleting a position with members attached orphans them — remove or reassign first                   |
| Ordering       | `display_order` is explicit; an entry without it falls to the default sort                          |
| Avatars        | Uploaded via `uploadCommitteeMemberAvatarAction`; deleting a member should remove the stored object |
| ISR            | The public page revalidates on a schedule — call `revalidatePath('/committee')` after a change      |

---

## Extending it

1. New position field → migration, then the create/update actions, then the
   form and the public card.
2. Ordering is explicit; set `display_order` when inserting or the entry falls
   to the default sort.
3. `revalidatePath('/committee')` after any change, or the public page lags.

---

## Related

| Document                                                               | Covers                   |
| ---------------------------------------------------------------------- | ------------------------ |
| [Feature Catalog](../../README.md)                                     | All features             |
| [Roles & Access Control](../../06-admin/01-roles-and-access/README.md) | Actual permission roles  |
| [Administration](../../06-admin/02-administration/README.md)           | User and role management |
