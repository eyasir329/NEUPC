# Resource Library

A curated catalog of learning resources — links, files, and embedded media —
with tagging, upvotes, bookmarks, completion tracking, and comments. Staff
curate; members contribute and engage.

**Routes:** `/account/{member,mentor,advisor,executive,admin}/resources`
**Actions:** [`resource-actions.js`](../../../../app/_lib/actions/resource-actions.js) (9) · [`member-resources-actions.js`](../../../../app/_lib/actions/member-resources-actions.js) (9) · [`member-resource-submit-action.js`](../../../../app/_lib/actions/member-resource-submit-action.js) (4)
**API:** `/api/resources`, `/api/resources/[id]`, `/api/resources/search`, `/api/resources/categories`, `/api/resources/tags` — all read-only
**Tables:** `resources`, `resource_categories`, `resource_tags`, `resource_tag_map`, `resource_upvotes`, `resource_bookmarks`, `resource_completions`, `resource_comments`, `resource_views`

---

## Capabilities

### Curating

| Capability             | Role                     | Implementation                                                         |
| ---------------------- | ------------------------ | ---------------------------------------------------------------------- |
| Create / edit / delete | mentor, executive, admin | `createResourceAction`, `updateResourceAction`, `deleteResourceAction` |
| Feature                | staff                    | `toggleResourceFeaturedAction`                                         |
| Mark free/paid         | staff                    | `toggleResourceFreeAction`                                             |
| Media upload           | staff                    | `uploadResourceMediaAction`, `deleteResourceMediaAction`               |
| AI drafting            | staff                    | `generateResourceTextAction`                                           |
| Create category        | staff                    | `createResourceCategoryAction`                                         |

### Member engagement

| Capability    | Implementation                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------- |
| Upvote        | `upvoteResourceAction`                                                                                              |
| Bookmark      | `toggleResourceBookmarkAction`                                                                                      |
| Mark complete | `toggleResourceCompletedAction`                                                                                     |
| Love / react  | `toggleResourceLoveAction`                                                                                          |
| Track view    | `trackResourceViewAction`                                                                                           |
| Comment       | `getResourceCommentsAction`, `addResourceCommentAction`, `editResourceCommentAction`, `deleteResourceCommentAction` |

### Member submissions

Members propose resources through
[`member-resource-submit-action.js`](../../../../app/_lib/actions/member-resource-submit-action.js):
`submitMemberResourceAction` (quick link), `submitMemberFullResourceAction`
(full metadata), `updateMemberResourceAction`, `deleteMemberResourceAction`.

Mentors also publish directly to the same tables via `createResourceAction` in
[`mentor-actions.js`](../../../../app/_lib/actions/mentor-actions.js), so mentor
picks land in the shared catalog rather than a separate silo.

---

## How it works

### Configuration

[`resources/constants.js`](../../../../app/_lib/resources/constants.js) is the
single source of truth:

| Constant                                                         | Governs                                         |
| ---------------------------------------------------------------- | ----------------------------------------------- |
| `RESOURCE_TYPES`, `RESOURCE_TYPE_GROUPS`, `RESOURCE_TYPE_LABELS` | What kinds of resource exist and how they group |
| `RESOURCE_VISIBILITY`                                            | Who can see a resource                          |
| `RESOURCE_STATUS`                                                | Publication state                               |
| `MEDIA_ALLOWED_MIME`                                             | Accepted upload types                           |
| `MAX_UPLOAD_BYTES`                                               | Upload size cap                                 |

Validation schemas live in
[`resource-schemas.js`](../../../../app/_lib/resources/resource-schemas.js), query
builders in [`queries.js`](../../../../app/_lib/resources/queries.js), and embed
handling in [`embed-utils.js`](../../../../app/_lib/resources/embed-utils.js).

Read limits from these constants rather than hard-coding — `MAX_UPLOAD_BYTES`
is enforced server-side and mirrored in the UI.

### Tagging

Tags are many-to-many: `resource_tags` holds the vocabulary,
`resource_tag_map` the assignments.
[`resource-tags.js`](../../../../app/_lib/services/resource-tags.js) exposes
`upsertTags`, which creates missing tags and rewires the map in one call —
use it rather than inserting tag rows directly.

### Engagement tables

Each interaction is its own table keyed by `(user_id, resource_id)`:
`resource_upvotes`, `resource_bookmarks`, `resource_completions`,
`resource_views`. Toggle actions insert or delete the row rather than mutating
a counter, so counts stay derivable and a double-click cannot inflate them.

### Read API

The five `/api/resources/*` endpoints are **read-only** — they back
fetch-driven filtering and search in the client. Every write goes through a
server action.

---

## Data model

| Table                               | Holds                                                                                        |
| ----------------------------------- | -------------------------------------------------------------------------------------------- |
| `resources`                         | Title, description, URL, type, category, difficulty, free/paid, visibility, status, featured |
| `resource_categories`               | Category definitions                                                                         |
| `resource_tags`, `resource_tag_map` | Tag vocabulary and assignments                                                               |
| `resource_upvotes`                  | One row per user per upvote                                                                  |
| `resource_bookmarks`                | Saved resources                                                                              |
| `resource_completions`              | Completion state                                                                             |
| `resource_comments`                 | Comments                                                                                     |
| `resource_views`                    | View tracking                                                                                |

---

## Access control

Creating and curating is `mentor` + `executive` + `admin`. Any active signed-in
user may upvote, bookmark, complete, comment, and submit a proposal.

Comment editing and deletion are owner-scoped — `editResourceCommentAction` and
`deleteResourceCommentAction` check the caller against the comment author.
Likewise `updateMemberResourceAction` and `deleteMemberResourceAction` apply
only to the member's own submissions.

---

## Constraints and limits

- Uploads validated against `MEDIA_ALLOWED_MIME` and `MAX_UPLOAD_BYTES`
  server-side.
- Descriptions and comments sanitized before storage.
- Embeds normalized through `embed-utils.js` — do not render a raw user-supplied
  embed URL in an iframe.

---

## Extending it

1. New resource type → add it to `RESOURCE_TYPES` (and its label/group entries),
   then confirm any DB check constraint accepts it.
2. New engagement kind → its own `(user_id, resource_id)` table plus a toggle
   action; keep counts derived.
3. New filter → extend `queries.js` and the matching `/api/resources/*` route.

---

## Related

| Document                                                           | Covers                   |
| ------------------------------------------------------------------ | ------------------------ |
| [Feature Catalog](../../README.md)                                 | All features             |
| [Mentorship](../../05-staff/01-mentorship/README.md)               | Mentor-curated resources |
| [API Reference](../../../reference/api-routes.md#resources)        | Resource endpoints       |
| [Database Schema](../../../reference/database-schema.md#resources) | Resource tables          |
