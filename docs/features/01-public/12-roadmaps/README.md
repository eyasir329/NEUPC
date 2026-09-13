# Roadmaps (public read path)

Learning paths published for anyone to follow — the listing at `/roadmaps` and
a roadmap at `/roadmaps/[roadmapId]`.

> **Scope:** the public read path and its comment thread. Authoring and
> publishing are documented in
> [Content Management](../../05-staff/02-content-management/README.md).

**Routes:** `/roadmaps` ([`app/roadmaps/page.js`](../../../../app/roadmaps/page.js)) · `/roadmaps/[roadmapId]` ([`app/roadmaps/[roadmapId]/page.js`](../../../../app/roadmaps/[roadmapId]/page.js))
**Actions:** [`public-actions.js`](../../../../app/_lib/actions/public-actions.js) → `getPublicRoadmaps`, `getPublicRoadmapBySlug`, `getPublicRoadmapsByCategory` · [`roadmap-comment-actions.js`](../../../../app/_lib/actions/roadmap-comment-actions.js) — 3 actions
**Tables:** `roadmaps`, `roadmap_comments`, `users`

---

## Capabilities

| Capability              | Role          | Implementation                  |
| ----------------------- | ------------- | ------------------------------- |
| List published roadmaps | anonymous     | `getPublicRoadmaps`             |
| Read a roadmap by slug  | anonymous     | `getPublicRoadmapBySlug`        |
| Related roadmaps        | anonymous     | `getPublicRoadmapsByCategory`   |
| Read comments           | anonymous     | `getRoadmapComments`            |
| Post a comment          | authenticated | `addRoadmapCommentAction`       |
| Edit own comment        | authenticated | `editRoadmapCommentAction`      |
| Delete own comment      | authenticated | `deleteOwnRoadmapCommentAction` |

## How it works

### Listing

`getPublicRoadmaps()` returns every published roadmap in one call (cache 600s,
tag `roadmaps`); `RoadmapsClient` filters and paginates in the browser — the
same load-everything pattern used by events and blogs.

### Detail

```
/roadmaps/[roadmapId]
   ├── getPublicRoadmapBySlug(roadmapId)   cache 120s ── null ──> notFound()
   ├── related: getPublicRoadmapsByCategory(category)
   │              .filter(r => r.id !== roadmap.id).slice(0, 3)
   │              .catch(() => [])          ← only when category is set
   └── Promise.all([ getRoadmapComments(id).catch(() => []),
                     session ? getUserByEmail(…) : null ])
```

Three details worth noting:

- **The route param is a slug, not an id.** The folder is `[roadmapId]` but the
  value is passed to `getPublicRoadmapBySlug`. The name is misleading — unlike
  events, there is no by-id public lookup for roadmaps.
- **Related roadmaps are skipped entirely when `category` is null**, rather
  than falling back to a generic list. An uncategorized roadmap shows no
  related items at all.
- **Comments and the current user resolve in parallel**, and the comment fetch
  has its own `.catch(() => [])` — a comment failure degrades to an empty
  thread instead of losing the roadmap content.

`auth()` is called to identify the commenter, not to gate the page. Anonymous
visitors read the roadmap and its comments in full.

### Comments mirror the blog implementation

`addRoadmapCommentAction` requires a session, resolves the user by email,
enforces a 2-character minimum and a `MAX_LEN` cap, inserts with
`is_approved: true`, and calls `revalidatePath('/roadmaps', 'layout')`.

That is the same shape as `addCommentAction` in
[`blog-actions.js`](../../../../app/_lib/actions/blog-actions.js), against a
different table. **Two parallel comment implementations exist**, so a fix to
one (a validation rule, a moderation change, a spam guard) must be applied to
both or the behavior diverges. Neither is a wrapper around the other.

Unlike blogs, roadmaps have **no view or like counters** — so this route has no
unauthenticated write path at all.

## Data model

| Table              | Holds                                               |
| ------------------ | --------------------------------------------------- |
| `roadmaps`         | Title, slug, description, category, content, status |
| `roadmap_comments` | Comment, `is_approved`, `parent_id` for threading   |
| `users`            | Commenter identity                                  |

## Access control

| Surface                                   | Who                                                                              |
| ----------------------------------------- | -------------------------------------------------------------------------------- |
| Reading roadmaps and comments             | Anyone, unauthenticated                                                          |
| Posting / editing / deleting own comments | Authenticated users                                                              |
| Authoring roadmaps                        | Staff — see [Content Management](../../05-staff/02-content-management/README.md) |

Only published roadmaps are reachable; `getPublishedRoadmaps` is the gate.

## Constraints and limits

| Constraint     | Detail                                                  |
| -------------- | ------------------------------------------------------- |
| List cache     | 600s, tag `roadmaps` — the longest of the content types |
| Detail cache   | 120s                                                    |
| Category cache | 600s                                                    |
| Comment length | 2 to `MAX_LEN` characters                               |
| Moderation     | Post-moderation; comments appear immediately            |
| Related items  | Max 3, and none at all when the roadmap has no category |

The 600s list cache means a newly published roadmap can take ten minutes to
appear. Revalidate the `roadmaps` tag to publish immediately.

## Extending it

1. New public field → add it to the published-roadmaps select, then the
   listing and detail components.
2. Changing comment behavior → apply the same change in
   `blog-actions.js`, or the two threads will behave differently.
3. Adding view counts → learn from
   [blogs](../11-blogs/README.md#the-two-unauthenticated-writes): a raw
   denormalized counter cannot be audited or deduplicated later.
4. Revalidate the `roadmaps` tag after publishing.

## Related

| Document                                                             | Covers                              |
| -------------------------------------------------------------------- | ----------------------------------- |
| [Category index](../README.md)                                       | Public routes                       |
| [Content Management](../../05-staff/02-content-management/README.md) | Authoring and publishing            |
| [Blogs](../11-blogs/README.md)                                       | The parallel comment implementation |
