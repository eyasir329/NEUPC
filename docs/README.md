# NEUPC Documentation

Developer documentation for the NEUPC platform. **Features** is the centre of
gravity — one folder per feature, mapping what the app does to the code that
does it. Reach for **Reference** to look something up, **Architecture** to
understand why the system is shaped the way it is.

```text
docs/
├── features/          → grouped by audience; 00-shared first, then least→most privileged
│   ├── 00-shared/     several roles at once — start here
│   ├── 01-public/     no account needed
│   ├── 02-guest/      signed in, not yet a member
│   ├── 03-member/     the core member experience
│   ├── 05-staff/      mentor · executive · advisor
│   └── 06-admin/      platform administration
├── reference/         → API routes, database schema (lookups)
├── architecture/      → layering rules and conventions
└── archive/           → superseded designs, setup guides, diagrams (not current)
```

---

## 1. Features

**Start here.** Every feature, the roles that access it, and the code that
implements it.

| Document                                                           | Feature                                                                                                                                                       |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [**Feature Catalog**](features/README.md)                          | All features + an index by role — **start here**                                                                                                              |
| **[00 · Shared](features/00-shared/)**                             | several roles at once                                                                                                                                         |
| [Chat & Messaging](features/00-shared/01-chat/)                    | Realtime DMs, support inbox, permission matrix                                                                                                                |
| [Help Desk & Discussions](features/00-shared/02-discussions/)      | Ticketed help desk, triage workflow, kanban                                                                                                                   |
| [Notifications & Email](features/00-shared/03-notifications/)      | In-app notifications, transactional mail                                                                                                                      |
| [Events & Registration](features/00-shared/04-events/)             | Events, team registration, attendance, certificates                                                                                                           |
| [Achievements](features/00-shared/05-achievements/)                | Competition results, participation, journey timeline                                                                                                          |
| **[01 · Public](features/01-public/)**                             | no account needed                                                                                                                                             |
| [Homepage](features/01-public/01-homepage/)                        | Root page rendering and data flow                                                                                                                             |
| [Contact & Enquiries](features/01-public/02-contact/)              | Public contact form and staff inbox                                                                                                                           |
| [Committee](features/01-public/03-committee/)                      | Positions and officeholders                                                                                                                                   |
| **[02 · Guest](features/02-guest/)**                               | signed in, not yet a member                                                                                                                                   |
| [Membership & Onboarding](features/02-guest/01-membership/)        | Application flow from visitor to member                                                                                                                       |
| **[03 · Member](features/03-member/)**                             |                                                                                                                                                               |
| [Problem Solving](features/03-member/01-problem-solving/)          | Multi-platform submission tracking, sync, leaderboard                                                                                                         |
| [Bootcamps](features/03-member/02-bootcamps/)                      | Curriculum, enrollment, lessons, exams (+ [panels](features/03-member/02-bootcamps/01-panels.md), [security](features/03-member/02-bootcamps/02-security.md)) |
| [Daily Activity](features/03-member/03-daily-activity/)            | Todo/calendar workspace with two-way external sync                                                                                                            |
| [Code Runner](features/03-member/04-code-runner/)                  | In-browser playground — run, format, AI tutor                                                                                                                 |
| [Member Profile](features/03-member/05-member-profile/)            | CV-style profile, sections, live-data widgets                                                                                                                 |
| [Resource Library](features/03-member/06-resources/)               | Curated resources, tagging, upvotes, submissions                                                                                                              |
| **[05 · Staff](features/05-staff/)**                               | mentor · executive · advisor                                                                                                                                  |
| [Mentorship](features/05-staff/01-mentorship/)                     | Mentor pairing, sessions, weekly tasks                                                                                                                        |
| [Content Management](features/05-staff/02-content-management/)     | Blogs, roadmaps, notices — editor, publishing, AI drafting                                                                                                    |
| [Media & Gallery](features/05-staff/03-gallery/)                   | Photo albums, event galleries, the image proxy                                                                                                                |
| [Budget](features/05-staff/04-budget/)                             | Event finances — executive records, advisor approves                                                                                                          |
| **[06 · Admin & Platform](features/06-admin/)**                    |                                                                                                                                                               |
| [Roles & Access Control](features/06-admin/01-roles-and-access/)   | The 6 roles, the 3 guards, route protection                                                                                                                   |
| [Administration](features/06-admin/02-administration/)             | Users, roles, applications, settings, export, monitoring                                                                                                      |
| [Shared Configuration](features/06-admin/03-shared-configuration/) | Sidebar, vocabularies, colours, SEO, env validation                                                                                                           |

## 2. Reference

Look things up.

| Document                                        | Contents                                                 |
| ----------------------------------------------- | -------------------------------------------------------- |
| [API Routes](reference/api-routes.md)           | All 78 endpoints, with the auth mechanism for each       |
| [Database Schema](reference/database-schema.md) | 110 tables, RLS model, migration conventions, useful SQL |

## 3. Architecture

How the code is organized and the rules that keep it coherent.

| Document                                               | Read it for                                                     |
| ------------------------------------------------------ | --------------------------------------------------------------- |
| [Architecture Overview](architecture/README.md)        | Layering rules, security model, data flow — **read this first** |
| [Project Structure](architecture/project-structure.md) | Where code lives and why                                        |
| [Data Service](architecture/data-service.md)           | The data-access layer                                           |
| [Server Actions](architecture/server-actions.md)       | The mutation layer                                              |
| [Components](architecture/components.md)               | Component conventions and catalog                               |

## 4. Archive

Superseded designs, historical planning, setup guides, and diagram sources.
Kept for the record, **not current reference** — see
[`archive/README.md`](archive/README.md).

| Archived                                                                 | What                                                                  |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| [System Design](archive/architecture/system-design/README.md)            | Whole-app redesign programme, incl. the 3 ADRs                        |
| [Multi-Database Proposal](archive/architecture/multi-database/README.md) | Deferred by ADR 0001; reopens at ~100× write throughput               |
| [Getting Started](archive/getting-started/index.md)                      | Setup guide, environment variables, local Supabase                    |
| [Operations](archive/operations/google-drive-token-refresh.md)           | Drive token refresh, PostHog setup                                    |
| [Diagrams](archive/diagrams/)                                            | Source `.drawio` files (open in [draw.io](https://app.diagrams.net/)) |

> The ADRs under
> [`archive/architecture/system-design/09-adr/`](archive/architecture/system-design/09-adr/)
> still record accepted, binding decisions — archived for tidiness, not
> reversed. [ADR 0003](archive/architecture/system-design/09-adr/0003-strict-layering.md)
> in particular is the rationale for the layering the live architecture docs
> describe.

---

## Related

| Location                                                   | What                                                       |
| ---------------------------------------------------------- | ---------------------------------------------------------- |
| [Browser Extension README](../browser-extension/README.md) | Chrome/Firefox extension: install, platforms, architecture |
| [Supabase config](../supabase/README.md)                   | Local Supabase stack configuration                         |
