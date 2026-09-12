# Notifications & Email

Two delivery channels: in-app notifications shown in the dashboard bell, and
transactional email. Other features raise notifications rather than writing the
table directly.

**Routes:** `/account/{member,guest,executive}/notifications`
**Actions:** [`notification-actions.js`](../../../../app/_lib/actions/notification-actions.js) — 4 actions
**Services:** [`data/notifications.js`](../../../../app/_lib/services/data/notifications.js) · [`email-service.js`](../../../../app/_lib/services/email-service.js)
**Tables:** `notifications`

---

## Capabilities

### In-app

| Capability         | Implementation             |
| ------------------ | -------------------------- |
| List notifications | `getNotificationsAction`   |
| Mark one read      | `markAsReadAction`         |
| Mark all read      | `markAllAsReadAction`      |
| Delete             | `deleteNotificationAction` |

### Data layer

`data/notifications.js` is what other features call:

| Function                                                | Purpose                                                       |
| ------------------------------------------------------- | ------------------------------------------------------------- |
| `notifyUser`                                            | **Raise a notification** — the entry point other features use |
| `createNotification`                                    | Lower-level insert                                            |
| `getUserNotifications`                                  | All for a user                                                |
| `getUnreadNotifications`, `getUnreadNotificationsCount` | Unread feed and badge                                         |
| `markNotificationAsRead`, `markAllNotificationsAsRead`  | Read state                                                    |
| `deleteNotification`                                    | Remove                                                        |

**Use `notifyUser` from feature code.** It is exported through the
`data-service` barrel, so a feature raising a notification does not reach into
the notifications module directly. [Chat](../01-chat/README.md) uses it to alert a
recipient who is not currently connected.

### Email

[`email-service.js`](../../../../app/_lib/services/email-service.js) sends via
Nodemailer:

| Function                     | Sends                                                |
| ---------------------------- | ---------------------------------------------------- |
| `sendActivationEmail`        | Account activation                                   |
| `sendActivationEmailForUser` | Activation for a specific user record                |
| `sendCustomEmail`            | Ad-hoc mail, used by `sendCustomEmailAction` (admin) |

---

## Preferences

Notification preferences are **per role**, each stored by its own action:

| Role      | Action                               |
| --------- | ------------------------------------ |
| member    | `saveMemberNotificationPrefsAction`  |
| mentor    | `saveMentorNotificationPrefsAction`  |
| advisor   | `saveAdvisorNotificationPrefsAction` |
| executive | `execSaveNotificationPrefsAction`    |
| guest     | `saveGuestNotificationPrefsAction`   |

Five parallel implementations, one per role's settings page. Adding a
notification category means touching each role that should be able to control
it — there is no shared preferences component.

---

## How it works

```
feature action
     │
     └── notifyUser(userId, { type, title, body, link })
              │
              └── notifications row
                       │
        ┌──────────────┴──────────────┐
   bell badge                  notifications page
   (unread count)              (list, mark read, delete)
```

Notifications are **in-app and pull-based** — the client reads them; there is no
push or websocket channel for the bell. Chat is the exception: it uses Supabase
Realtime for messages themselves, and notifications only as the fallback for
offline recipients.

---

## Data model

| Table           | Holds                                                      |
| --------------- | ---------------------------------------------------------- |
| `notifications` | Recipient, type, title, body, link, read state, timestamps |

---

## Access control

Every notification action is scoped to the caller — the recipient comes from the
session, so a user can only list, read, or delete their own. `sendCustomEmail`
is admin-only, behind `sendCustomEmailAction`.

---

## Constraints and limits

- Email requires SMTP configuration; with none set, sends fail rather than
  queueing. Check the environment before relying on activation mail.
- Notification writes should not fail the operation that raised them — treat
  `notifyUser` as best-effort in a mutation path.
- There is no digest or batching: one call, one row.

---

## Extending it

1. Raising a notification from a new feature → call `notifyUser` from the data
   service barrel; do not insert into `notifications` directly.
2. New notification type → decide whether each role's preferences page should
   expose it, and update those five `save*NotificationPrefsAction` paths that
   should.
3. New transactional email → add it to `email-service.js` rather than calling
   Nodemailer from feature code.

---

## Related

| Document                                                         | Covers                            |
| ---------------------------------------------------------------- | --------------------------------- |
| [Feature Catalog](../../README.md)                               | All features                      |
| [Chat & Messaging](../01-chat/README.md)                         | The main consumer of `notifyUser` |
| [Administration](../../06-admin/02-administration/README.md)     | Admin custom email                |
| [Database Schema](../../../reference/database-schema.md#content) | Notifications table               |
