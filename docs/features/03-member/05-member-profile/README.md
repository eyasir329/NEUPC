# Member Profile

A member's CV-style portfolio: editable sections (projects, experience,
education, research), plus widgets that surface live data from problem solving,
bootcamps, and achievements. Has a private editing view and a public view.

**Routes:** `/account/member/profile` (own, editable) · `/user/[username]` (public)
**Actions:** [`member-profile-actions.js`](../../../../app/_lib/actions/member-profile-actions.js) (2) · [`member-sections-actions.js`](../../../../app/_lib/actions/member-sections-actions.js) (3) · [`avatar-actions.js`](../../../../app/_lib/actions/avatar-actions.js) (2)
**Tables:** `member_profiles`, `users`, plus five section tables (`member_projects`, `member_experience`, `member_research`, `member_publications`, `member_references`)

---

## Capabilities

| Capability              | Implementation                  |
| ----------------------- | ------------------------------- |
| Update basic info       | `updateMemberInfoAction`        |
| Update profile body     | `updateMemberProfileAction`     |
| Save a section item     | `saveMemberSectionItemAction`   |
| Delete a section item   | `deleteMemberSectionItemAction` |
| Reorder / regroup lists | `updateMemberListsAction`       |
| Upload avatar           | `uploadAvatarAction`            |
| Remove avatar           | `removeAvatarAction`            |

---

## Two views of one profile

|         | `/account/member/profile`                       | `/user/[username]`           |
| ------- | ----------------------------------------------- | ---------------------------- |
| Who     | The member, editing their own                   | Anyone, including logged out |
| Client  | `MemberProfileClient.js` / `TufProfileShell.js` | `PublicProfileClient.js`     |
| Editing | Inline via `EditableSection.js`                 | None                         |
| Data    | Full profile                                    | Public-safe subset           |

The public view is served by
[`public-actions.js`](../../../../app/_lib/actions/public-actions.js) and must not
leak private fields. When adding a profile field, decide explicitly whether it
appears publicly — the two views read through different paths, so a new field
does not become public by default.

Username-based routing arrived in the `20260617000000_member_username`
migration.

---

## Sections

Editable CV content is driven by
[`sectionSpecs.js`](../../../../app/account/member/profile/_components/sectionSpecs.js),
which declares each section's fields and labels — projects (repository/live URL,
tech stack, description), experience (organization, type, role, "currently
here", skills used), education (institution, designation, ongoing), and research
(focus/abstract, status).

Section items are stored in **five separate tables** — `member_projects`,
`member_experience`, `member_research`, `member_publications`, and
`member_references` (migration `20260725120000_member_profile_sections`) — rather
than as columns on `member_profiles`, so a member can add any number of projects
or roles without a schema change. Reads go through
[`data/member-profile.js`](../../../../app/_lib/services/data/member-profile.js).

Free-text lists (`hobbies`, `extracurriculars`) are `text[]` columns on
`member_profiles` itself, written by `updateMemberListsAction`.

`EditableSection.js` renders a section generically from its spec. **Adding a
section means editing the spec, not writing a new component.**

---

## Widgets

[`ProfileWidgets.js`](../../../../app/account/member/profile/_components/ProfileWidgets.js)
composes read-only widgets that pull live data from other features:

| Widget                                                                                                                    | Source feature                                            |
| ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `SubmissionHeatmap`, `ContestRatingChart`, `ContestCredentialsWidget`                                                     | [Problem Solving](../01-problem-solving/README.md)        |
| `DSAProgressCard`, `TopicStatisticsWidget`, `SubjectMasteryWidget`                                                        | Problem Solving                                           |
| `CourseWatchTimeWidget`                                                                                                   | [Bootcamps](../02-bootcamps/README.md)                    |
| `AchievementsWidget`, `OfflineParticipationWidget`                                                                        | [Achievements](../../00-shared/05-achievements/README.md) |
| `DailyTodoWidget`                                                                                                         | [Daily Activity](../03-daily-activity/README.md)          |
| `ProjectsWidget`, `EducationalQualificationsWidget`, `ResearchAndPublicationsWidget`                                      | Profile sections                                          |
| `CareerObjectiveSidebarWidget`, `ReferencesSidebarWidget`, `HobbiesAndInterestsWidget`, `ExtracurricularAndHobbiesWidget` | Profile sections                                          |
| `CredentialsAndCommunityWidget`                                                                                           | Profile + external handles                                |

Widgets **read**; they do not write. A widget that needs new data should get it
from that feature's data layer rather than querying tables directly.

---

## Data model

| Table                 | Holds                                                                                   |
| --------------------- | --------------------------------------------------------------------------------------- |
| `users`               | Name, email, avatar, username                                                           |
| `member_profiles`     | Profile body — bio, objective, contact, social links, `hobbies[]`, `extracurriculars[]` |
| `member_projects`     | Projects — repository/live URL, tech stack, description                                 |
| `member_experience`   | Roles — organization, type, dates, skills used                                          |
| `member_research`     | Research — focus/abstract, status                                                       |
| `member_publications` | Publications                                                                            |
| `member_references`   | References                                                                              |

---

## Access control

Editing is the member's own profile only — every action derives `user_id` from
the session, never from the payload. Advisors can approve profile changes via
`approveMemberProfileAction`
([Administration](../../06-admin/02-administration/README.md#advisor-oversight)).

`/user/[username]` is public. Treat everything it renders as world-readable.

---

## Constraints and limits

- Avatar uploads validated for type and size; `removeAvatarAction` clears both
  the row and the stored object.
- Section text is sanitized before storage.
- Usernames must be unique — enforced by the migration.

---

## Extending it

1. New section → add it to `sectionSpecs.js`; `EditableSection.js` picks it up.
   No new component needed.
2. New widget → add it to `ProfileWidgets.js`, reading through the owning
   feature's data layer.
3. New profile field → migration, then `updateMemberProfileAction`, then decide
   whether the **public** view should expose it.

---

## Related

| Document                                                               | Covers                         |
| ---------------------------------------------------------------------- | ------------------------------ |
| [Feature Catalog](../../README.md)                                     | All features                   |
| [Problem Solving](../01-problem-solving/README.md)                     | Data behind several widgets    |
| [Achievements](../../00-shared/05-achievements/README.md)              | Achievement widgets            |
| [Roles & Access Control](../../06-admin/01-roles-and-access/README.md) | Ownership and session identity |
