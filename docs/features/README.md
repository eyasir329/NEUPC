# Feature Catalog

Every feature in NEUPC: what it does, who can reach it, and the code that
implements it. Each row links a feature to its **routes**, **server actions**,
and **API endpoints** so you can go from "what" to "where" in one hop.

> **Verified against the codebase** — 118 page routes, 78 API routes,
> 62 server-action modules, 6 roles. If a symbol is named here, it exists.

---

## How to read this page

Two halves, serving different needs:

| Part                                                                  | Use it to                                                                      |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [Feature folders](#feature-folders) · [Index by role](#index-by-role) | Find the deep dive for a feature, or see everything one role can reach         |
| [The narrative sections below](#1-public-website)                     | Read the whole surface in prose — every route, action, and endpoint in context |

The folders group by **primary audience**; the narrative below groups by
**access tier**. They cover the same features from different angles.

## Feature folders

Features are grouped by **who uses them**. Cross-role features come first in
`00-shared/`; the rest run from least to most privileged. Open a folder for its index, or a feature folder for its deep dive.

```text
docs/features/
├── README.md          ← you are here (catalog + role index)
├── _TEMPLATE.md       the shape every feature doc follows
├── 00-shared/         several roles at once — start here
│   ├── 01-chat/  02-discussions/  03-notifications/
│   └── 04-events/  05-achievements/
├── 01-public/         no account needed
│   ├── 01-homepage/  02-contact/  03-committee/
├── 02-guest/          signed in, not yet a member
│   └── 01-membership/
├── 03-member/         the core member experience
│   ├── 01-problem-solving/  02-bootcamps/  03-daily-activity/
│   └── 04-code-runner/  05-member-profile/  06-resources/
├── 05-staff/          mentor · executive · advisor
│   ├── 01-mentorship/  02-content-management/
│   └── 03-gallery/  04-budget/
└── 06-admin/          platform administration
    ├── 01-roles-and-access/  02-administration/
    └── 03-shared-configuration/
```

> **A feature lives under its _primary_ audience, not its only one.** Most
> features touch three or more roles — bootcamps has panels for five. Each doc's
> _Access control_ section is authoritative on who can reach what; the folder is
> a navigation aid. Genuinely cross-role features live in
> [`00-shared/`](00-shared/).

### [00 · Shared](00-shared/) — several roles at once

| #   | Feature                                              | Covers                                              |
| --- | ---------------------------------------------------- | --------------------------------------------------- |
| 01  | [Chat & Messaging](00-shared/01-chat/)               | Realtime DMs, support inbox, permission matrix      |
| 02  | [Help Desk & Discussions](00-shared/02-discussions/) | Ticketed help desk, triage workflow, kanban         |
| 03  | [Notifications & Email](00-shared/03-notifications/) | In-app notifications, transactional mail            |
| 04  | [Events & Registration](00-shared/04-events/)        | Events, team registration, attendance, certificates |
| 05  | [Achievements](00-shared/05-achievements/)           | Competition results, participation, journey         |

### [01 · Public](01-public/) — no account

| #   | Feature                                      | Covers                              |
| --- | -------------------------------------------- | ----------------------------------- |
| 01  | [Homepage](01-public/01-homepage/)           | Root page rendering and data flow   |
| 02  | [Contact & Enquiries](01-public/02-contact/) | Public contact form and staff inbox |
| 03  | [Committee](01-public/03-committee/)         | Positions and officeholders         |

### [02 · Guest](02-guest/) — signed in, not yet a member

| #   | Feature                                            | Covers                                  |
| --- | -------------------------------------------------- | --------------------------------------- |
| 01  | [Membership & Onboarding](02-guest/01-membership/) | Application flow from visitor to member |

### [03 · Member](03-member/)

| #   | Feature                                             | Covers                                                |
| --- | --------------------------------------------------- | ----------------------------------------------------- |
| 01  | [Problem Solving](03-member/01-problem-solving/)    | Multi-platform submission tracking, sync, leaderboard |
| 02  | [Bootcamps](03-member/02-bootcamps/)                | Curriculum, enrollment, lessons, exams                |
|     | ↳ [Panels](03-member/02-bootcamps/01-panels.md)     | Role-specific bootcamp views                          |
|     | ↳ [Security](03-member/02-bootcamps/02-security.md) | Bootcamp access-control model                         |
| 03  | [Daily Activity](03-member/03-daily-activity/)      | Todo/calendar workspace and external sync             |
| 04  | [Code Runner](03-member/04-code-runner/)            | In-browser playground — run, format, AI tutor         |
| 05  | [Member Profile](03-member/05-member-profile/)      | CV-style profile, sections, live-data widgets         |
| 06  | [Resource Library](03-member/06-resources/)         | Curated resources, tagging, upvotes, submissions      |

### [05 · Staff](05-staff/) — mentor · executive · advisor

| #   | Feature                                               | Covers                                               |
| --- | ----------------------------------------------------- | ---------------------------------------------------- |
| 01  | [Mentorship](05-staff/01-mentorship/)                 | Mentor pairing, sessions, weekly tasks               |
| 02  | [Content Management](05-staff/02-content-management/) | Blogs, roadmaps, notices                             |
| 03  | [Media & Gallery](05-staff/03-gallery/)               | Photo albums, event galleries, image proxy           |
| 04  | [Budget](05-staff/04-budget/)                         | Event finances — executive records, advisor approves |

### [06 · Admin & Platform](06-admin/)

| #   | Feature                                                   | Covers                                       |
| --- | --------------------------------------------------------- | -------------------------------------------- |
| 01  | [Roles & Access Control](06-admin/01-roles-and-access/)   | The 6 roles, 3 guards, route protection      |
| 02  | [Administration](06-admin/02-administration/)             | Users, roles, applications, settings, export |
| 03  | [Shared Configuration](06-admin/03-shared-configuration/) | Sidebar, vocabularies, colours, SEO, env     |

---

## Index by role

Every feature each role can reach, since folders show primary audience only.

| Role          | Features                                                                                                                                                                                                                                                                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **guest**     | [Membership](02-guest/01-membership/) · [Events](00-shared/04-events/) (register) · [Achievements](00-shared/05-achievements/) · [Notifications](00-shared/03-notifications/) · all [public](01-public/) pages. **No chat.**                                                                                                                         |
| **member**    | Everything in [03-member](03-member/) · [Chat](00-shared/01-chat/) · [Discussions](00-shared/02-discussions/) · [Notifications](00-shared/03-notifications/) · [Events](00-shared/04-events/) · [Achievements](00-shared/05-achievements/) · mentee side of [Mentorship](05-staff/01-mentorship/)                                                    |
| **mentor**    | [Mentorship](05-staff/01-mentorship/) (owner) · [Bootcamps](03-member/02-bootcamps/) mentor panel · [Resources](03-member/06-resources/) (curate) · [Chat](00-shared/01-chat/) · [Discussions](00-shared/02-discussions/)                                                                                                                            |
| **executive** | [Content](05-staff/02-content-management/) · [Events](00-shared/04-events/) · [Gallery](05-staff/03-gallery/) · [Budget](05-staff/04-budget/) (record) · [Achievements](00-shared/05-achievements/) · [Committee](01-public/03-committee/) · [Contact inbox](01-public/02-contact/) · [Membership](02-guest/01-membership/) review · user management |
| **advisor**   | [Budget](05-staff/04-budget/) (**approve**) · [Membership](02-guest/01-membership/) review · [Bootcamps](03-member/02-bootcamps/) analytics · [Committee](01-public/03-committee/) · [Achievements](00-shared/05-achievements/) · advisor notes                                                                                                      |
| **admin**     | Everything in [06-admin](06-admin/) plus every content and community module                                                                                                                                                                                                                                                                          |

--- | ------------------------------------------------------------ | -------------------------------------------------------- |
| 01 | [Roles & Access Control](06-admin/01-roles-and-access/README.md) | The 6 roles, 3 guards, route protection |
| 02 | [Administration](06-admin/02-administration/README.md) | Users, roles, applications, settings, export, monitoring |
| 03 | [Budget](05-staff/04-budget/README.md) | Event finances — executive records, advisor approves |
| 04 | [Shared Configuration](06-admin/03-shared-configuration/README.md) | Sidebar, vocabularies, colours, SEO, env validation |
| 05 | [Membership & Onboarding](02-guest/01-membership/README.md) | Application flow from visitor to member |

> **Adding a feature doc?** Copy [`_TEMPLATE.md`](_TEMPLATE.md) to
> `docs/features/<feature>/README.md`, fill it in, and add a row above.
> Sub-topics go in the same folder as siblings (see `bootcamps/`).

---

## 1. Public Website

Server-rendered, no authentication. Read paths go through
[`public-actions.js`](../../app/_lib/actions/public-actions.js).

| Route                                         | Feature                                                | Implementation                                          |
| --------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------- |
| `/`                                           | Homepage — featured events, blogs, achievements, stats | `public-actions.js`                                     |
| `/events`, `/events/[eventId]`                | Event listing and detail with registration CTA         | `public-actions.js`, `public-list-actions.js`           |
| `/blogs`, `/blogs/[blogId]`                   | Blog index and post view                               | `public-actions.js`                                     |
| `/achievements`                               | Club awards, filterable by year and category           | `public-actions.js`                                     |
| `/committee`                                  | Committee positions and members                        | `public-actions.js`                                     |
| `/gallery`                                    | Photo albums                                           | `public-actions.js`                                     |
| `/roadmaps`, `/roadmaps/[roadmapId]`          | Learning-path roadmaps                                 | `public-actions.js`                                     |
| `/user/[username]`                            | Public member profile                                  | `public-actions.js`                                     |
| `/join`                                       | Membership application form                            | `submitMembershipApplicationAction` (`user-actions.js`) |
| `/contact`                                    | Contact form                                           | `submitContactFormAction` (`contact-actions.js`)        |
| `/about`, `/developers`, `/privacy`, `/terms` | Static content pages                                   | —                                                       |
| `/login`, `/verify-email`                     | Authentication entry points                            | `actions.js`, `user-actions.js`                         |

**Public engagement writes.** A few mutations are reachable without a staff
role: `incrementViewAction` / `likePostAction` (blogs), `addCommentAction` and
`deleteOwnCommentAction` (blogs), `addRoadmapCommentAction` /
`editRoadmapCommentAction` / `deleteOwnRoadmapCommentAction` (roadmaps), and
`incrementRoadmapViewAction`. All still resolve the caller from the session —
never from client input.

---

## 2. Member Features

15 routes under `/account/member`. All require an active account with the
`member` role.

### Problem Solving Tracker

The platform's flagship feature — see the [deep dive](03-member/01-problem-solving/README.md).

| Capability                         | Implementation                                                           |
| ---------------------------------- | ------------------------------------------------------------------------ |
| Connect / disconnect judge handles | `connectHandleAction`, `disconnectHandleAction`                          |
| Manual and full sync               | `syncSubmissionsAction`, `syncPlatformAction`, `fullSyncAction`          |
| Contest & rating history           | `syncContestHistoryAction`, `syncRatingHistoryAction`                    |
| Dashboard aggregates               | `getProblemSolvingData`, `getMemberProblemSolvingData`                   |
| Problem browsing & notes           | `getUserAllProblems`, `getProblemDetailsAction`, `saveProblemNoteAction` |
| AI Q&A on a problem                | `chatAboutProblemAction`                                                 |
| Leaderboard & tag stats            | `getLeaderboardAction`, `getTagStatisticsAction`                         |
| Upcoming contests                  | `getUpcomingContestsAction`                                              |

**Routes:** `/account/member/problem-solving`, `/account/member/problem-solving/[userId]`
**Actions:** [`problem-solving-actions/`](../../app/_lib/actions/problem-solving-actions/) (7 modules)
**API:** 30+ endpoints under `/api/problem-solving/` — see [API Reference](../reference/api-routes.md#problem-solving)

### Daily Activity

A personal todo + calendar workspace with two-way external sync. See the
[deep dive](03-member/03-daily-activity/README.md).

| Capability                        | Implementation                                                |
| --------------------------------- | ------------------------------------------------------------- |
| Todos, projects, sections, labels | `/api/member/daily-activity/{todos,projects,sections,labels}` |
| Personal calendar events          | `/api/member/daily-activity/personal-events`                  |
| Read-only aggregated feed         | `/api/member/daily-activity/feed`                             |
| Upcoming contests feed            | `/api/member/daily-activity/contests`                         |
| Google Calendar sync              | `google-calendar-actions.js`, `google-item-actions.js`        |
| Todoist sync                      | `todoist-actions.js`                                          |
| Completion pull-back              | `pullAllCompletionsAction` (`daily-activity-sync-actions.js`) |

The `feed` endpoint merges published events, internal and external contests,
bootcamp sessions, assignment deadlines, and Google Calendar entries into the
task shape the UI renders. Feed items are never editable.

### Bootcamps (member view)

| Capability                   | Implementation                                                     |
| ---------------------------- | ------------------------------------------------------------------ |
| Browse and enroll            | `getMyEnrollments`, `enrollUser`, `cancelEnrollment`               |
| Lesson playback and progress | `getLessonContent`, `updateLessonProgress`, `updateWatchTimeDelta` |
| Completion tracking          | `markLessonComplete`, `markLessonIncomplete`                       |
| Personal lesson notes        | `saveLessonNotes`                                                  |
| Lesson discussion            | `member-lesson-comments-actions.js`                                |
| Task submission              | `submitTaskAction`, `uploadTaskAttachmentAction`                   |
| Exams                        | `submitExamSubmission`, `getExamSubmission`                        |
| Help tickets                 | `submitHelpTicketAction`, `getMemberHelpTickets`                   |
| Practice problems            | `togglePracticeProblemSolved`                                      |

**Routes:** `/account/member/bootcamps`, `/[bootcampId]`, `/[bootcampId]/[lessonId]`

### Other member capabilities

| Feature               | Route                       | Implementation                                                                 |
| --------------------- | --------------------------- | ------------------------------------------------------------------------------ |
| Code runner           | `/code-runner`              | `/api/code/{execute,explain,format}`                                           |
| Discussions           | `/discussions`              | `discussion-actions.js`                                                        |
| Events & registration | `/events`, `/participation` | `member-events-actions.js`, `member-contests-actions.js`                       |
| Resources             | `/resources`                | `member-resources-actions.js`, `member-resource-submit-action.js`              |
| Profile               | `/profile`                  | `member-profile-actions.js`, `member-sections-actions.js`, `avatar-actions.js` |
| Notifications         | `/notifications`            | `notification-actions.js`                                                      |
| Settings              | `/settings`                 | `member-settings-actions.js`                                                   |

---

## 3. Staff Features

### Executive (23 routes)

Content, events, and membership operations. Executive mutations are namespaced
with an `exec` prefix in
[`executive-actions.js`](../../app/_lib/actions/executive-actions.js) (32 exports).

| Area                       | Actions                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------- |
| Events                     | `execCreateEventAction`, `execUpdateEventAction`, `execDeleteEventAction`                   |
| Registrations & attendance | `execUpdateRegistrationAction`, `execMarkAttendedAction`                                    |
| Contests                   | `execCreateContestAction`, `execUpdateContestAction`, `execDeleteContestAction`             |
| Blogs                      | `execCreateBlogAction`, `execUpdateBlogAction`, `execDeleteBlogAction`                      |
| Gallery                    | `execAddGalleryItemAction`, `execBulkAddGalleryAction`, `execUpdateGalleryItemAction`       |
| Notices                    | `execCreateNoticeAction`, `execUpdateNoticeAction`, `execDeleteNoticeAction`                |
| Membership                 | `execApproveJoinRequestAction`, `execRejectJoinRequestAction`                               |
| Certificates               | `execCreateCertificateAction`, `execBulkCreateCertificatesAction`                           |
| Budget                     | `execCreateBudgetEntryAction`, `execUpdateBudgetEntryAction`, `execDeleteBudgetEntryAction` |

Executives also reach shared modules: `blog-actions.js`, `event-actions.js`,
`gallery-actions.js`, `roadmap-actions.js`, `resource-actions.js`,
`application-actions.js`, `user-actions.js`.

### Mentor (13 routes)

Mentee guidance — [`mentor-actions.js`](../../app/_lib/actions/mentor-actions.js) (23 exports).

| Area                    | Actions                                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| Weekly tasks            | `createWeeklyTaskAction`, `updateWeeklyTaskAction`, `deleteWeeklyTaskAction`                       |
| Submission review       | `reviewTaskSubmissionAction`                                                                       |
| Session scheduling      | `scheduleSessionAction`, `updateScheduledSessionAction`, `cancelSessionAction`, `endSessionAction` |
| Session logging         | `createMentorshipSessionAction`, `logPastSessionAction`, `updateSessionNotesAction`                |
| Attendance & recordings | `saveSessionAttendanceAction`, `uploadSessionRecordingAction`                                      |
| Mentee progress         | `getMemberProgressAction`, `saveMentorNotesAction`, `updateMentorshipStatusAction`                 |
| Curated resources       | `createResourceAction`, `deleteResourceAction`                                                     |

Bootcamp mentoring is separate:
[`bootcamp-actions/mentorship.js`](../../app/_lib/actions/bootcamp-actions/mentorship.js).

### Advisor (16 routes)

Oversight and approvals — [`advisor-actions.js`](../../app/_lib/actions/advisor-actions.js).

| Area                  | Actions                                                                            |
| --------------------- | ---------------------------------------------------------------------------------- |
| Join-request approval | `approveJoinRequestAction`, `rejectJoinRequestAction`                              |
| Profile approval      | `approveMemberProfileAction`                                                       |
| Budget approval       | `approveBudgetEntryAction`                                                         |
| Private notes         | `createAdvisorNoteAction`, `toggleAdvisorNotePinAction`, `deleteAdvisorNoteAction` |
| Bootcamp analytics    | `getAdvisorBootcampAnalytics`, `getAdvisorBootcampStudents`                        |

Advisor-only pages: `/club-overview`, `/approvals`, `/analytics`, `/reports`, `/achievements`.

---

## 4. Administration

24 routes under `/account/admin`, `admin` role required.

| Section             | Route                                                                                                                   | Implementation                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Users               | `/users`, `/users/create`, `/users/[userId]/edit`                                                                       | `user-actions.js` (16 exports)         |
| Roles & permissions | `/roles`                                                                                                                | `role-actions.js`                      |
| Applications        | `/applications`                                                                                                         | `application-actions.js`               |
| Security            | `/security`                                                                                                             | `security-service.js`                  |
| System logs         | `/system-logs`                                                                                                          | `system-logs-service.js`               |
| Settings            | `/settings`                                                                                                             | `settings-actions.js`                  |
| Data export         | `/export`                                                                                                               | `export-actions.js` (10 CSV exporters) |
| Analytics           | `/analytics`                                                                                                            | `analytics-service.js`                 |
| PostHog             | `/posthog`                                                                                                              | `posthog-insights-service.js`          |
| Inbox               | `/inbox`                                                                                                                | `chat-actions.js`                      |
| Content modules     | `/blogs`, `/events`, `/gallery`, `/committee`, `/roadmaps`, `/resources`, `/bootcamps`, `/recognitions`, `/discussions` | respective action modules              |

### User lifecycle

`user-actions.js` owns account state transitions: `suspendUserAction`,
`activateUserAction`, `banUserAction`, `lockUserAction`, `deleteUserAction`,
`changeUserRoleAction`, `approveMemberAction`, `approveMembershipAction`,
`rejectGuestAction`, `rejectMemberAction`, `verifyUserEmailAction`,
`sendCustomEmailAction`.

Every guard checks `account_status === 'active'`, so suspending or banning a
user takes effect on their next request — see
[Roles & Access Control](06-admin/01-roles-and-access/README.md).

### Export

`export-actions.js` emits CSV for users, join requests, blogs, events,
achievements, gallery, contacts, notices, activity logs, and resources.

---

## 5. Platform Services

Cross-cutting subsystems that back multiple features.

| Service            | Purpose                                | Module                                             |
| ------------------ | -------------------------------------- | -------------------------------------------------- |
| Chat               | Realtime DMs and support inbox         | [`chat-actions.js`](00-shared/01-chat/README.md)   |
| Notifications      | In-app notification feed               | `notification-actions.js`, `data/notifications.js` |
| Email              | Transactional mail                     | `email-service.js`                                 |
| Job queue          | Async work, at-least-once with retries | `job-worker.js`, `job-handlers.js`                 |
| Replication outbox | Supabase → InsForge mirroring          | `db/outbox.js`, `db/router.js`                     |
| Caching            | Cache-aside over Upstash Redis         | `services/data/_cache.js`                          |
| Rate limiting      | Sliding-window, per-process            | `utils/rate-limiter.js`                            |
| Circuit breaker    | Fail-fast for flaky externals          | `utils/circuit-breaker.js`                         |
| Security events    | Auth failures, suspicious activity     | `security-service.js`                              |
| System logs        | Internal audit trail                   | `system-logs-service.js`                           |

### Scheduled jobs

Four cron routes under `/api/cron/`, each protected by `CRON_SECRET`:

| Route                | Cadence         | Purpose                                    |
| -------------------- | --------------- | ------------------------------------------ |
| `fetch-submissions`  | ~15 min         | Pull new submissions for connected handles |
| `update-leaderboard` | hourly          | Rebuild the leaderboard cache              |
| `daily-tasks`        | daily 00:00 UTC | Counters, badges, streaks, cleanup         |
| `replicate-outbox`   | frequent        | Drain the replication outbox into InsForge |

> **Note:** `vercel.json` currently declares `"crons": []`. These routes are
> invoked by an external scheduler, not by Vercel Cron. If you move scheduling
> into Vercel, register the cadences above there.

Also scheduled/triggered: `/api/cron/renew-drive-watch` (Google Drive watch
renewal) and `/api/jobs/drain` (job-queue runner).

### Integrations

| Integration            | Module                                     | Used by                         |
| ---------------------- | ------------------------------------------ | ------------------------------- |
| Supabase               | `integrations/supabase.js`                 | Everything (source of truth)    |
| InsForge               | `db/insforge.js`, `db/insforge-client.js`  | Replication mirror              |
| Google Calendar        | `integrations/google-calendar.js`          | Daily Activity                  |
| Google Drive           | `integrations/gdrive.js`                   | Bootcamp video, recordings      |
| Google Meet            | `integrations/google-meet.js`              | Mentor sessions                 |
| Google Cloud Storage   | `integrations/gcs.js`                      | Media storage                   |
| Todoist                | `integrations/todoist.js`                  | Daily Activity                  |
| Codeforces scraper     | `integrations/codeforces-scraper.js`       | Problem Solving                 |
| LLM / text / image gen | `integrations/{llm,text-gen,image-gen}.js` | AI analysis, content generation |

### Browser extension

A companion Chrome/Firefox extension auto-syncs submissions from supported
judges. It authenticates with a scoped token
(`/api/problem-solving/extension-token`) and posts to
`/api/problem-solving/extension-sync`; server-side auth lives in
`auth/extension-auth.js`. See the
[extension README](../../browser-extension/README.md).

---

## Feature → code index

Quick reverse lookup from a feature to its primary module.

| Feature            | Primary action module                                                        |
| ------------------ | ---------------------------------------------------------------------------- |
| Achievements       | `achievement-actions.js`                                                     |
| Applications       | `application-actions.js`                                                     |
| Auth / role switch | `actions.js`                                                                 |
| Avatars            | `avatar-actions.js`                                                          |
| Blogs              | `blog-actions.js`                                                            |
| Bootcamps          | `bootcamp-actions/` (14 modules)                                             |
| Budget             | `executive-actions.js`                                                       |
| Chat               | `chat-actions.js`                                                            |
| Committee          | `committee-actions.js`                                                       |
| Contact            | `contact-actions.js`                                                         |
| Daily Activity     | `google-calendar-actions.js`, `todoist-actions.js`, `google-item-actions.js` |
| Discussions        | `discussion-actions.js`                                                      |
| Events             | `event-actions.js`, `member-events-actions.js`                               |
| Export             | `export-actions.js`                                                          |
| Gallery            | `gallery-actions.js`                                                         |
| Guest panel        | `guest-actions.js`                                                           |
| Mentorship         | `mentor-actions.js`, `member-tasks-actions.js`                               |
| Notices            | `notice-actions.js`                                                          |
| Notifications      | `notification-actions.js`                                                    |
| Problem Solving    | `problem-solving-actions/` (7 modules)                                       |
| Public pages       | `public-actions.js`, `public-list-actions.js`                                |
| Resources          | `resource-actions.js`, `member-resources-actions.js`                         |
| Roadmaps           | `roadmap-actions.js`, `roadmap-comment-actions.js`                           |
| Roles              | `role-actions.js`                                                            |
| Settings           | `settings-actions.js`, `member-settings-actions.js`                          |
| Users              | `user-actions.js`                                                            |
