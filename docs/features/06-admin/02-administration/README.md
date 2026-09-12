# Administration

The back-office: user lifecycle, roles and permissions, membership applications,
site settings, data export, and the security and audit views. Mostly `admin`,
with `executive` sharing several surfaces.

**Routes:** `/account/admin/*` (24 pages) · `/account/executive/*` (23 pages)
**Actions:** [`user-actions.js`](../../../../app/_lib/actions/user-actions.js) (16) · [`role-actions.js`](../../../../app/_lib/actions/role-actions.js) (4) · [`application-actions.js`](../../../../app/_lib/actions/application-actions.js) (7) · [`settings-actions.js`](../../../../app/_lib/actions/settings-actions.js) (3) · [`export-actions.js`](../../../../app/_lib/actions/export-actions.js) (10) · [`executive-actions.js`](../../../../app/_lib/actions/executive-actions.js) (32) · [`advisor-actions.js`](../../../../app/_lib/actions/advisor-actions.js) (8) · [`guest-actions.js`](../../../../app/_lib/actions/guest-actions.js) (4)
**API:** `/api/admin/users*`, `/api/admin/upload/*`
**Tables:** `users`, `user_roles`, `roles`, `permissions`, `role_permissions`, `join_requests`, `website_settings`, `activity_logs`

---

## Capabilities

### User lifecycle

| Capability                  | Implementation                                     |
| --------------------------- | -------------------------------------------------- |
| Suspend / activate          | `suspendUserAction`, `activateUserAction`          |
| Ban / lock                  | `banUserAction`, `lockUserAction`                  |
| Delete                      | `deleteUserAction`                                 |
| Change role                 | `changeUserRoleAction`                             |
| Approve member / membership | `approveMemberAction`, `approveMembershipAction`   |
| Reject guest / member       | `rejectGuestAction`, `rejectMemberAction`          |
| Edit profile                | `updateUserAction`, `getUserProfileForAdminAction` |
| Verify email                | `verifyUserEmailAction`                            |
| Send custom email           | `sendCustomEmailAction`                            |
| Upload image                | `uploadUserImageAction`                            |
| Apply for membership        | `submitMembershipApplicationAction` (public)       |

**`account_status` is the enforcement point.** Suspending, banning, or locking
writes that column; every guard checks it, so the change takes effect on the
user's next request. There is no session to invalidate — see
[Roles & Access Control](../01-roles-and-access/README.md#what-every-guard-checks).

### Roles & permissions

| Capability             | Implementation                                       |
| ---------------------- | ---------------------------------------------------- |
| Assign / remove a role | `assignRoleToUserAction`, `removeRoleFromUserAction` |
| Toggle a permission    | `toggleRolePermissionAction`                         |
| Edit role description  | `updateRoleDescriptionAction`                        |

A user may hold several roles; guards require _at least one_ match, with no
inheritance. Granting `admin` does not grant `member`.

### Membership applications

| Capability       | Implementation                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| Approve / reject | `approveApplicationAction`, `rejectApplicationAction`                                           |
| Reset to pending | `resetApplicationAction`                                                                        |
| Delete           | `deleteApplicationAction`                                                                       |
| Bulk operations  | `bulkApproveApplicationsAction`, `bulkRejectApplicationsAction`, `bulkDeleteApplicationsAction` |

Advisors have a parallel path (`approveJoinRequestAction`,
`rejectJoinRequestAction`), as do executives (`execApproveJoinRequestAction`) —
three roles can act on intake.

### Site settings

`saveSettingsAction`, `resetCategoryAction`, `seedDefaultSettingsAction` — only
three actions, but they manage **168 setting keys** across 16 categories:

`about` · `applications` · `blogs` · `contact` · `content` · `events` ·
`features` · `footer` · `hero` · `maintenance` · `notifications` ·
`page_content` · `security` · `social` · `users`

Settings live in `website_settings` as key/value rows with a category. The
defaults catalog is declared in `settings-actions.js` itself; `resetCategoryAction`
restores one category from it, `seedDefaultSettingsAction` populates missing keys.

This is what makes the homepage hero, about section, and footer editable without
a deploy.

### Data export

Ten CSV exporters in `export-actions.js`: users, join requests, blogs, events,
achievements, gallery, contacts, notices, activity logs, resources.

### Monitoring

| View             | Service                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| Security events  | [`security-service.js`](../../../../app/_lib/services/security-service.js) → `getSecurityData`         |
| System logs      | [`system-logs-service.js`](../../../../app/_lib/services/system-logs-service.js) → `getSystemLogsData` |
| Analytics        | [`analytics-service.js`](../../../../app/_lib/services/analytics-service.js) → `getAnalyticsData`      |
| PostHog insights | [`posthog-insights-service.js`](../../../../app/_lib/services/posthog-insights-service.js)             |

---

## Data model

| Table                                                    | Holds                                              |
| -------------------------------------------------------- | -------------------------------------------------- |
| `users`                                                  | Accounts — `account_status` is the access gate     |
| `user_roles`, `roles`, `permissions`, `role_permissions` | The role/permission model                          |
| `join_requests`                                          | Membership applications                            |
| `website_settings`                                       | 168 runtime-editable settings across 16 categories |
| `activity_logs`                                          | Audit trail written by `createLogger`              |
| `account_messages`                                       | Account-status message thread                      |
| `admin_profiles`, `advisor_profiles`, `mentor_profiles`  | Role-specific profile data                         |

---

## Role-prefixed actions

`executive-actions.js` mirrors many admin operations with an `exec` prefix —
`execCreateEventAction`, `execUpdateBlogAction`, `execCreateBudgetEntryAction`,
and so on across events, registrations, contests, blogs, gallery, notices,
membership, certificates, and budget.

**Why duplicate rather than branch on role?** Executive rules differ from admin
rules in scope, not just permission — an executive edits their own events, an
admin edits any. A separate function states that difference in its body instead
of hiding it behind a conditional, which is where access bugs breed.

The same reasoning governs the per-role page duplication under `app/account/` —
see [Project Structure](../../../architecture/project-structure.md#appaccount--role-dashboards).

---

## Advisor oversight

[`advisor-actions.js`](../../../../app/_lib/actions/advisor-actions.js) covers
approvals and private notes: `approveJoinRequestAction`,
`rejectJoinRequestAction`, `approveMemberProfileAction`,
`approveBudgetEntryAction`, `createAdvisorNoteAction`,
`toggleAdvisorNotePinAction`, `deleteAdvisorNoteAction`,
`saveAdvisorNotificationPrefsAction`.

Advisor notes are stored in `advisor_notes` and are private to advisors.

---

## Guest self-service

[`guest-actions.js`](../../../../app/_lib/actions/guest-actions.js):
`updateGuestInfoAction`, `markNoticesReadAction`,
`saveGuestNotificationPrefsAction`, `deleteGuestAccountAction`.

Guests can update their own details and delete their own account — the account
deletion path a non-member needs without staff involvement.

---

## Access control

| Surface                                 | Roles                     |
| --------------------------------------- | ------------------------- |
| Users list, create, edit                | admin, executive          |
| Field-whitelisted profile edit          | admin only                |
| Roles & permissions                     | admin                     |
| Security, system logs, settings, export | admin                     |
| Content modules                         | admin, executive          |
| Approvals                               | admin, executive, advisor |

`/api/admin/users/[userId]/edit` **whitelists** the fields it writes. Extend
that list deliberately; passing the body through is how privilege escalation
gets introduced.

---

## Constraints and limits

- Destructive user operations should log through `createLogger` into
  `activity_logs`.
- Bulk application operations are all-or-nothing per call — check the returned
  count rather than assuming every row moved.
- Settings writes are per-key; `resetCategoryAction` rewrites a whole category.

---

## Extending it

1. New admin operation → `user-actions.js` or a domain module, guarded with
   `requireActionAuth('admin')`.
2. New setting → add it to the defaults catalog in `settings-actions.js` with
   its category, then run `seedDefaultSettingsAction`.
3. New export → follow the `export*Action` shape; they share CSV helpers.
4. Log anything destructive.

---

## Related

| Document                                                                  | Covers                          |
| ------------------------------------------------------------------------- | ------------------------------- |
| [Roles & Access Control](../01-roles-and-access/README.md)                | Guards, roles, `account_status` |
| [Feature Catalog](../../README.md)                                        | All features                    |
| [Content Management](../../05-staff/02-content-management/README.md)      | Blogs, roadmaps, notices        |
| [Events](../../00-shared/04-events/README.md)                             | Event and registration admin    |
| [API Reference](../../../reference/api-routes.md#admin)                   | Admin endpoints                 |
| [Database Schema](../../../reference/database-schema.md#identity--access) | Identity tables                 |
