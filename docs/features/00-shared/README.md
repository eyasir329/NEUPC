# 00 · Shared

Features used by **several roles at once**, where no single audience owns them.
Filing these under one role would misrepresent how they work.

Numbered `00` because they come before the role-specific folders: whoever you
are, these are the features you share with everyone else.

| #   | Feature                                    | Roles                                         | Covers                                              |
| --- | ------------------------------------------ | --------------------------------------------- | --------------------------------------------------- |
| 01  | [Chat & Messaging](01-chat/)               | member · mentor · executive · advisor · admin | Realtime DMs, support inbox, permission matrix      |
| 02  | [Help Desk & Discussions](02-discussions/) | member · staff                                | Ticketed help desk, triage workflow, kanban         |
| 03  | [Notifications & Email](03-notifications/) | all signed-in                                 | In-app notifications, transactional mail            |
| 04  | [Events & Registration](04-events/)        | guest · member · executive · admin            | Events, team registration, attendance, certificates |
| 05  | [Achievements](05-achievements/)           | member · executive · advisor · admin          | Competition results, participation, journey         |

### Why these are not filed by role

- **Chat** spans five roles with an _asymmetric_ matrix — members may message
  executives but not admins, and guests are excluded entirely.
- **Discussions** is a two-sided workflow: members raise tickets, staff triage
  them. Both halves are the feature.
- **Events** are organized by staff and attended by members and guests.
- **Notifications** are raised by every other feature via `notifyUser`.

---

[← Feature Catalog](../README.md)
