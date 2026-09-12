# Chat & Messaging

Realtime messaging across the club: direct conversations, role-based system
groups, and a support inbox that routes members to staff.

**Module:** [`app/_lib/actions/chat-actions.js`](../../../../app/_lib/actions/chat-actions.js) — 15 actions
**Transport:** Supabase Realtime (no polling)
**Surfaces:** `/account/{executive,advisor,mentor,admin}/inbox`, plus in-app chat for members

---

## Who may message whom

Chat access is governed by an explicit matrix in `chat-actions.js`, **not** by
the general role guards. It is deliberately asymmetric.

| Initiator   | May start a conversation with  |
| ----------- | ------------------------------ |
| `member`    | `member`, `executive`          |
| `executive` | `member`, `executive`, `admin` |
| `mentor`    | all chat roles                 |
| `advisor`   | all chat roles                 |
| `admin`     | all chat roles                 |

Where _all chat roles_ = `member`, `executive`, `admin`, `mentor`, `advisor`.

Two consequences worth stating plainly:

- **`guest` has no chat access at all.** Guests are absent from the matrix, so
  `canChat()` returns `false` for them in both directions.
- **Members cannot directly message admins, mentors, or advisors.** A member
  reaches staff through the **support inbox**, not a DM. Staff can always open
  a conversation with a member; the reverse is restricted.

The check is a single helper:

```js
function canChat(initiatorRole, targetRole) {
  return CHAT_MATRIX[initiatorRole]?.includes(targetRole) ?? false;
}
```

`getChatableUsersAction` applies the same matrix when populating the
"new conversation" picker, so the UI never offers a target the server would
reject.

---

## Conversation types

| Type      | Created by                        | Purpose                           |
| --------- | --------------------------------- | --------------------------------- |
| `direct`  | `createDirectConversationAction`  | One-to-one, subject to the matrix |
| `support` | `createSupportConversationAction` | Member → staff help request       |
| `group`   | System-managed                    | Role-based broadcast channels     |

### System groups

Two groups are maintained by the platform rather than created by users:

| Slug               | Name             | Members                                             |
| ------------------ | ---------------- | --------------------------------------------------- |
| `group_members`    | Members Group    | `member`, `executive`, `admin`, `mentor`, `advisor` |
| `group_executives` | Executives Group | `executive`, `admin`                                |

`syncGroupMembershipsAction` reconciles group participants against current
roles. Run it after role changes — a user promoted to executive does not appear
in the Executives Group until membership is synced.

### Support flow

1. A member calls `createSupportConversationAction`, describing the issue.
2. The conversation lands unclaimed in the staff inbox
   (`getSupportInboxAction`).
3. A staff member claims it with `claimSupportConversationAction`, which
   assigns ownership and prevents two people answering at once.
4. When resolved, `closeConversationAction` closes the thread.

This gives members a path to staff they cannot DM, while keeping accountability
for who is handling a request.

---

## Capabilities

| Action                            | Purpose                              |
| --------------------------------- | ------------------------------------ |
| `getConversationsAction`          | List the caller's conversations      |
| `getMessagesAction`               | Fetch messages in a conversation     |
| `getUnreadCountAction`            | Unread badge count                   |
| `createDirectConversationAction`  | Start a DM (matrix-checked)          |
| `createSupportConversationAction` | Open a support request               |
| `getSupportInboxAction`           | Staff view of support requests       |
| `claimSupportConversationAction`  | Take ownership of a support thread   |
| `sendMessageAction`               | Send a text message                  |
| `sendFileMessageAction`           | Send a file attachment               |
| `editMessageAction`               | Edit an already-sent message         |
| `deleteMessageAction`             | Delete a message                     |
| `markConversationReadAction`      | Mark read up to now                  |
| `closeConversationAction`         | Close a conversation                 |
| `getChatableUsersAction`          | Valid message targets for the caller |
| `syncGroupMembershipsAction`      | Reconcile system-group membership    |

---

## Access control

Chat does **not** use the shared action guard. `chat-actions.js` calls `auth()`
directly and resolves roles itself, because the permission matrix is finer than
a role list: the check is not "may this user chat" but "may role A open a
conversation with role B".

```js
const session = await auth();          // identity
const roles   = await getUserRoles(session.user.email);
if (!canChat(initiatorRole, targetRole)) return { error: … };
```

That means the usual `account_status === 'active'` check is **not** applied by a
guard here — chat relies on the surrounding page guard for it. Worth knowing if
you add an entry point that is not behind a guarded page.

Ownership rules on top of the matrix:

| Action                                     | Restricted to                |
| ------------------------------------------ | ---------------------------- |
| `editMessageAction`, `deleteMessageAction` | The message author           |
| `markConversationReadAction`               | A participant                |
| `getMessagesAction`                        | A participant                |
| `claimSupportConversationAction`           | Staff, and only if unclaimed |

See [Roles & Access Control](../../06-admin/01-roles-and-access/) for the
general model.

## Limits and validation

### Rate limits

Per-role, per-minute message caps enforced server-side:

| Role        | Messages / minute |
| ----------- | ----------------- |
| `member`    | 15                |
| `mentor`    | 20                |
| `advisor`   | 20                |
| `executive` | 30                |
| `admin`     | 30                |

These use the in-process
[rate limiter](../../../../app/_lib/utils/rate-limiter.js). It is **per-process** —
in a serverless deployment each instance keeps its own window, so the effective
ceiling across many warm instances is higher than the table suggests. It is
spam mitigation, not a hard quota.

### Message content

- Maximum length **2000 characters** (`MAX_MESSAGE_LENGTH`), enforced
  server-side; over-length messages throw rather than truncate.
- Content is sanitized before storage — never render message bodies as raw HTML.

### Attachments

`sendFileMessageAction` uploads to the `chat-attachments` storage bucket.

| Limit         | Value                             |
| ------------- | --------------------------------- |
| Max file size | **10 MB** (`MAX_FILE_SIZE`)       |
| Images        | JPEG, PNG, GIF, WebP              |
| Documents     | PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX |

Type is checked against `ALLOWED_FILE_TYPES` server-side. Deleting a message
does not currently remove its stored object.

---

## Realtime

Delivery uses **Supabase Realtime**: clients subscribe to conversation channels
and receive inserts and updates as they happen. There is no polling loop.

Server actions remain the write path. The realtime channel is for _propagation_
only — a client never writes directly to the messages table, so the permission
matrix and rate limits cannot be bypassed by subscribing.

---

## Data model

| Table                | Holds                                     |
| -------------------- | ----------------------------------------- |
| `chat_conversations` | Conversation records with type and status |
| `chat_participants`  | Membership and per-user read state        |
| `chat_messages`      | Message bodies, attachments, edit state   |

See the [Database Schema](../../../reference/database-schema.md) for columns and RLS
policies.

---

## Notifications

Chat integrates with the notification system through `notifyUser` from the data
layer, so a new message can raise an in-app notification for a recipient who is
not currently connected.

---

## Extending chat

- **New conversation type** — add it alongside `direct` / `support` / `group`
  and decide how the matrix applies; do not bypass `canChat()`.
- **New role** — add it to `CHAT_MATRIX`, `ALL_CHAT_ROLES` where appropriate,
  `RATE_LIMITS`, and any `SYSTEM_GROUPS.allowedRoles` it belongs to. A role
  missing from `RATE_LIMITS` has no limit entry — verify the fallback before
  shipping.
- **New system group** — extend `SYSTEM_GROUPS` and run
  `syncGroupMembershipsAction` to backfill participants.

---

## Related

| Document                                                               | Covers                          |
| ---------------------------------------------------------------------- | ------------------------------- |
| [Roles & Access Control](../../06-admin/01-roles-and-access/README.md) | The general guard model         |
| [Feature Catalog](../../README.md)                                     | All features and their modules  |
| [Database Schema](../../../reference/database-schema.md)               | Conversation and message tables |
