# Problem Solving Tracker

The platform's flagship feature. Members connect their competitive-programming
handles; NEUPC ingests their submissions, normalizes them into a common schema,
and builds per-member statistics and a club-wide leaderboard.

**Routes:** `/account/member/problem-solving`, `/account/member/problem-solving/[userId]`
**Actions:** [`app/_lib/actions/problem-solving-actions/`](../../../../app/_lib/actions/problem-solving-actions/) — 7 modules
**Services:** [`app/_lib/services/problem-solving-services/`](../../../../app/_lib/services/problem-solving-services/) — 17 platform adapters + aggregator
**API:** 30+ routes under `/api/problem-solving/`

---

## Capabilities

| Capability                                   | Implementation                                                         |
| -------------------------------------------- | ---------------------------------------------------------------------- |
| Connect / disconnect a judge handle          | `connectHandleAction`, `disconnectHandleAction`                        |
| Sync new submissions                         | `syncSubmissionsAction`                                                |
| Sync one platform                            | `syncPlatformAction`                                                   |
| Full sync (submissions + contests + ratings) | `fullSyncAction`                                                       |
| Contest & rating history                     | `syncContestHistoryAction`, `syncRatingHistoryAction`                  |
| Platform statistics                          | `fetchPlatformStatsAction`                                             |
| Backfill contest names                       | `updateContestNamesAction`                                             |
| Own dashboard                                | `getProblemSolvingData`                                                |
| Another member's dashboard                   | `getMemberProblemSolvingData`, `getMemberProblemSolvingDataByUsername` |
| Browse problems                              | `getUserAllProblems`, `getProblemDetailsAction`                        |
| Submissions for a problem                    | `getProblemSubmissionsAction`                                          |
| Private notes                                | `getProblemNoteAction`, `saveProblemNoteAction`                        |
| AI Q&A on a problem                          | `chatAboutProblemAction`                                               |
| Leaderboard                                  | `getLeaderboardAction`                                                 |
| Tag statistics                               | `getTagStatisticsAction`, `updateMissingTagsAction`                    |
| Upcoming contests                            | `getUpcomingContestsAction`                                            |
| LeetCode data cleanup                        | `cleanupLeetCodeDataAction`                                            |

---

## Platform support: two tiers

This distinction matters and is easy to get wrong.

| Tier                         | Count | What it means                                                                                               |
| ---------------------------- | ----- | ----------------------------------------------------------------------------------------------------------- |
| **Catalogued**               | 41    | Listed in `problem-solving-platforms.js`. A member can connect a handle and the platform appears in the UI. |
| **Server-side sync adapter** | 17    | Has a dedicated service class that NEUPC can call to fetch submissions on its own.                          |

A catalogued platform without an adapter is **not** automatically synced by the
server. Its data arrives through the browser extension or manual import, or
via the CLIST aggregator where covered.

### Platforms with sync adapters (17)

AtCoder · CF Gym · CodeChef · Codeforces · CS Academy · CSES · E-Olymp ·
HackerRank · Kattis · LeetCode · LightOJ · SPOJ · TopCoder · Toph · USACO ·
UVA · VJudge

Each is a service class in
[`problem-solving-services/`](../../../../app/_lib/services/problem-solving-services/)
exported from `index.js` (e.g. `CodeforcesService`, `LeetCodeService`).

### Catalogued without a dedicated adapter

HackerEarth, DMOJ, Google Code Jam, Facebook Hacker Cup, GeeksforGeeks,
CodinGame, Beecrowd, Luogu, NowCoder, CodeDrills, Yandex Contest, NERC/ITMO,
TLX/TOKI, and others — see
[`problem-solving-platforms.js`](../../../../app/_lib/services/problem-solving-platforms.js)
for the authoritative list.

> **Adding a platform** means two separate changes: a catalog entry
> (makes it connectable) and, if you want server-side sync, an adapter class
> registered in the aggregator.

---

## How data gets in

Three independent ingestion paths converge on the same normalized tables.

```
                     ┌──────────────────────────┐
  Browser extension ─┤ /api/problem-solving/    │
  (real-time)        │        extension-sync    │
                     └──────────┬───────────────┘
                                │
  Manual sync ──────────────────┤
  (member clicks) syncPlatform  │        ┌──────────────┐
                                ├───────▶│  Aggregator  │──▶ normalize ──▶ Supabase
  Cron ─────────────────────────┤        └──────────────┘
  /api/cron/fetch-submissions   │         17 adapters
  (~15 min)                     │         + CLIST
                                │
  Bulk import ──────────────────┘
  /api/problem-solving/bulk-import
```

### 1. Browser extension (real time)

The extension detects a judged submission and posts it immediately. It
authenticates with a scoped token from
`/api/problem-solving/extension-token`, verified by
[`extension-auth.js`](../../../../app/_lib/auth/extension-auth.js) — not a session
cookie. This is the only path that covers judges with no public API.

### 2. Scheduled sync

`/api/cron/fetch-submissions` runs roughly every 15 minutes, walking connected
`user_handles` and pulling new submissions through the adapters. Protected by
`CRON_SECRET`.

### 3. Member-triggered sync

From the dashboard, via `problem-solving-actions/sync.js`:

| Action                     | Scope                                       |
| -------------------------- | ------------------------------------------- |
| `syncSubmissionsAction`    | New submissions for the caller              |
| `syncPlatformAction`       | One platform                                |
| `fullSyncAction`           | Everything — submissions, contests, ratings |
| `syncContestHistoryAction` | Contest participation                       |
| `syncRatingHistoryAction`  | Rating changes over time                    |
| `fetchPlatformStatsAction` | Platform-level aggregates                   |
| `updateContestNamesAction` | Backfill missing contest names              |

Progress is polled from `/api/problem-solving/sync-status`.

### 4. Bulk import

`/api/problem-solving/bulk-import` and `/api/problem-solving/import-codeforces`
backfill a full history in one pass — used when a member first connects a
handle.

---

## The aggregator

[`aggregator.js`](../../../../app/_lib/services/problem-solving-services/aggregator.js)
is the single entry point for multi-platform fetches. It owns adapter
dispatch and the normalization every path depends on:

| Concern                  | Helper (in `_shared.js`)          |
| ------------------------ | --------------------------------- |
| Verdict vocabulary       | `normalizeSubmissionVerdict`      |
| Timestamp formats        | `normalizeSubmissionTimestamp`    |
| LeetCode slug variants   | `normalizeLeetCodeProblemSlug`    |
| Synthetic LeetCode IDs   | `isHeuristicLeetCodeSubmissionId` |
| Rate limits per platform | `RATE_LIMITS`                     |

Platform identity is mapped through
[`problem-solving-v2-helpers.js`](../../../../app/_lib/services/problem-solving-v2-helpers.js)
(`getPlatformCode`, `getPlatformId`, `V2_TABLES`, `isV2SchemaAvailable`) —
the v2 normalized schema is addressed through this indirection rather than by
hard-coded table names.

**Why normalization is centralized:** every judge reports verdicts and
timestamps differently. Doing this once in the aggregator means the leaderboard,
statistics, and UI never branch on platform.

### Batch sync

`batch-sync.js` and `batch-sync-orchestrator.js` handle many users or platforms
in one run — the cron path. They respect per-platform rate limits and are safe
to re-run: ingestion upserts on the submission's natural key, so a repeated
sync converges instead of duplicating.

### CLIST

`clist.js` wraps the [CLIST](https://clist.by) aggregator API, providing
coverage for platforms without a first-party adapter and backing the
upcoming-contests feed (`getUpcomingContestsAction`,
`/api/member/daily-activity/contests`).

---

## Reading the data

### Dashboard

[`dashboard.js`](../../../../app/_lib/actions/problem-solving-actions/dashboard.js)

| Action                                  | Returns                             |
| --------------------------------------- | ----------------------------------- |
| `getProblemSolvingData`                 | The caller's full dashboard payload |
| `getMemberProblemSolvingData`           | Another member's data, by user ID   |
| `getMemberProblemSolvingDataByUsername` | Same, by username (public profile)  |

### Problems and notes

[`problems.js`](../../../../app/_lib/actions/problem-solving-actions/problems.js)

| Action                                           | Purpose                                        |
| ------------------------------------------------ | ---------------------------------------------- |
| `getUserAllProblems`                             | Every problem the user has attempted or solved |
| `getProblemDetailsAction`                        | One problem with metadata and tags             |
| `getProblemSubmissionsAction`                    | All submissions for a problem                  |
| `getProblemNoteAction` / `saveProblemNoteAction` | Private per-problem notes                      |
| `chatAboutProblemAction`                         | AI Q&A scoped to a problem                     |

### Leaderboard

[`leaderboard.js`](../../../../app/_lib/actions/problem-solving-actions/leaderboard.js)
— `getLeaderboardAction`, `getTagStatisticsAction`, `updateMissingTagsAction`.

The leaderboard is **precomputed**. `/api/cron/update-leaderboard` rebuilds the
cache hourly into `leaderboard_cache`; reads hit the cache, not a live
aggregation over `submissions`. Expect up to an hour of staleness — that is by
design, since a live ranking query over the full submission history is
expensive.

### Handles

[`handles.js`](../../../../app/_lib/actions/problem-solving-actions/handles.js) —
`connectHandleAction`, `disconnectHandleAction`, `cleanupLeetCodeDataAction`.

---

## AI features

| Endpoint                                  | Purpose                                                 |
| ----------------------------------------- | ------------------------------------------------------- |
| `/api/problem-solving/ai-analyze`         | Analyze a solution — approach, complexity, improvements |
| `/api/problem-solving/ai-analyze/notes`   | Generate or refine notes                                |
| `/api/problem-solving/analyze-problem`    | Analyze a problem statement                             |
| `/api/problem-solving/analyze-submission` | Analyze one submission                                  |
| `/api/problem-solving/ai-format`          | Format code or descriptions                             |
| `/api/problem-solving/format-description` | Clean up a scraped statement                            |
| `/api/problem-solving/recommendations`    | Suggest next problems                                   |
| `/api/problem-solving/similar`            | Find similar problems                                   |

Backed by [`solution-analyzer.js`](../../../../app/_lib/services/solution-analyzer.js)
and [`integrations/llm.js`](../../../../app/_lib/integrations/llm.js). LLM calls go
through the [circuit breaker](../../../../app/_lib/utils/circuit-breaker.js) so a
provider outage fails fast instead of stalling requests.

Solution retrieval and re-analysis: `/api/problem-solving/solutions`,
`/solutions/auto-fetch`, `/solutions/reanalyze`.

---

## Data model

Core tables — full definitions in the
[Database Schema](../../../reference/database-schema.md).

| Table                  | Holds                                                   |
| ---------------------- | ------------------------------------------------------- |
| `platforms`            | Platform catalog                                        |
| `user_handles`         | A member's handle per platform, with verification state |
| `problems`             | Normalized problem records across judges                |
| `tags`, `problem_tags` | Topic tagging                                           |
| `problem_analysis`     | AI-generated analysis                                   |
| `submissions`          | Every ingested submission                               |
| `user_solves`          | Distinct solved problems per user                       |
| `solutions`            | Stored solution code                                    |
| `contest_history`      | Contest participation and rank                          |
| `rating_history`       | Rating over time                                        |
| `user_stats`           | Per-user rollups                                        |
| `sync_jobs`            | Sync run bookkeeping                                    |
| `leaderboard_cache`    | Precomputed rankings                                    |

`problem-tag-service.js` maintains tag assignment; `updateMissingTagsAction`
backfills problems ingested before their tags were known.

---

## Access control

Every action in `problem-solving-actions/` guards with `requireRole('member')` —
**22 call sites**, consistently.

> **Known inconsistency.** `requireRole` is the _page_ guard from
> `auth-guard.js`: it calls `redirect()` rather than returning an error. Inside a
> server action that aborts the call in a way the client cannot render as a form
> error. These six modules predate `requireActionAuth`; new code should use the
> action guard, and these should migrate when touched. See
> [Server Actions](../../../architecture/server-actions.md#1-authenticate--with-the-right-guard).

| Surface                          | Who                                         |
| -------------------------------- | ------------------------------------------- |
| All member actions               | `member`                                    |
| `/api/problem-solving/user/[id]` | **public** — profile data is world-readable |
| `/api/problem-solving/extract/*` | `admin`                                     |
| Extension sync endpoints         | scoped extension token, not a session       |

Viewing another member's data is intentional — the leaderboard and public
profiles depend on it. Notes are the exception: `getProblemNoteAction` and
`saveProblemNoteAction` are scoped to the caller.

---

## Constraints and limits

| Constraint            | Detail                                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Idempotency           | Every ingestion path upserts on the submission's natural key — re-running a sync converges rather than duplicating |
| Rate limits           | Per-platform, declared in `_shared.js` (`RATE_LIMITS`); batch sync honours them                                    |
| Leaderboard freshness | Precomputed hourly — expect up to an hour of staleness by design                                                   |
| Failure isolation     | One failing platform must not abort a sync run; adapters report per-platform outcomes                              |
| Schema versioning     | `isV2SchemaAvailable()` guards the v2 tables; never address `V2_TABLES` without it                                 |
| AI calls              | Routed through the circuit breaker, so a provider outage fails fast                                                |

---

## Extending it

### Adding a platform adapter

1. Create `problem-solving-services/<platform>.js` exporting a service class
   that fetches and returns raw submissions.
2. Declare its rate limit in `_shared.js`.
3. Export it from `index.js`.
4. Register it in `aggregator.js` dispatch.
5. Add or confirm the catalog entry in `problem-solving-platforms.js`.
6. Confirm verdict and timestamp shapes normalize correctly — add a case to the
   normalizers if the platform reports something new.

---

## Related

| Document                                                                                     | Covers                                  |
| -------------------------------------------------------------------------------------------- | --------------------------------------- |
| [Feature Catalog](../../README.md)                                                           | All features and their modules          |
| [API Reference](../../../reference/api-routes.md#problem-solving)                            | Every problem-solving endpoint          |
| [Browser Extension](../../../../browser-extension/README.md)                                 | Extension install and platform coverage |
| [Daily Activity](../03-daily-activity/README.md)                                             | Contest feed integration                |
| [Async & Resilience](../../../archive/architecture/system-design/05-async-and-resilience.md) | Job queue, retries, circuit breaker     |
