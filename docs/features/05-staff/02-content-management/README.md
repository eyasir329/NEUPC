# Content Management

Blogs, roadmaps, and notices — the editorial surface. All three share the same
shape: a rich-text editor, a draft→published lifecycle, a featured flag that
promotes to the homepage, and AI-assisted drafting.

**Routes:** `/account/{admin,executive}/blogs`, `/roadmaps`, public `/blogs`, `/blogs/[blogId]`, `/roadmaps/[roadmapId]`
**Actions:** [`blog-actions.js`](../../../../app/_lib/actions/blog-actions.js) (18) · [`roadmap-actions.js`](../../../../app/_lib/actions/roadmap-actions.js) (10) · [`roadmap-comment-actions.js`](../../../../app/_lib/actions/roadmap-comment-actions.js) (3) · [`notice-actions.js`](../../../../app/_lib/actions/notice-actions.js) (4)
**Tables:** `blog_posts`, `blog_comments`, `roadmaps`, `notices`

---

## Capabilities

### Blogs

| Capability             | Role             | Implementation                                                    |
| ---------------------- | ---------------- | ----------------------------------------------------------------- |
| Create / edit / delete | executive, admin | `createBlogAction`, `updateBlogAction`, `deleteBlogAction`        |
| Draft ↔ published      | executive, admin | `updateBlogStatusAction`                                          |
| Feature on homepage    | executive, admin | `toggleBlogFeaturedAction`                                        |
| Co-authors             | executive, admin | `addBlogMemberAction`, `removeBlogMemberAction`                   |
| Image upload           | executive, admin | `uploadBlogImageAction`, `deleteBlogImageAction`                  |
| AI drafting            | executive, admin | `generateBlogTextAction`, `generateBlogImageAction`               |
| Comment moderation     | executive, admin | `toggleCommentApprovalAction`, `deleteCommentAction`              |
| Comment / edit own     | any signed-in    | `addCommentAction`, `editCommentAction`, `deleteOwnCommentAction` |
| View + like tracking   | public           | `incrementViewAction`, `likePostAction`                           |

Executives also reach blogs through `exec`-prefixed wrappers in
`executive-actions.js` — see [Administration](../../06-admin/02-administration/README.md#role-prefixed-actions).

### Roadmaps

| Capability             | Role             | Implementation                                                                         |
| ---------------------- | ---------------- | -------------------------------------------------------------------------------------- |
| Create / edit / delete | executive, admin | `createRoadmapAction`, `updateRoadmapAction`, `deleteRoadmapAction`                    |
| Publish state          | executive, admin | `updateRoadmapStatusAction`                                                            |
| Feature on homepage    | executive, admin | `toggleRoadmapFeaturedAction`                                                          |
| Images                 | executive, admin | `uploadRoadmapImageAction`, `deleteRoadmapImageAction`                                 |
| AI drafting            | executive, admin | `generateRoadmapTextAction`, `generateRoadmapImageAction`                              |
| View tracking          | public           | `incrementRoadmapViewAction`                                                           |
| Comments               | any signed-in    | `addRoadmapCommentAction`, `editRoadmapCommentAction`, `deleteOwnRoadmapCommentAction` |

### Notices

| Capability             | Role             | Implementation                                                   |
| ---------------------- | ---------------- | ---------------------------------------------------------------- |
| Create / edit / delete | executive, admin | `createNoticeAction`, `updateNoticeAction`, `deleteNoticeAction` |
| Pin to top             | executive, admin | `toggleNoticePinAction`                                          |

Notices are short announcements with priority and expiry, surfaced in
dashboards rather than as standalone pages.

---

## How it works

### The editor

Rich text is authored with **TipTap v3**. The extension set is configured in
[`RichTextEditor.js`](../../../../app/_components/ui/RichTextEditor.js): StarterKit,
TextAlign, Highlight, Color, Link, Image, CodeBlockLowlight (syntax highlighting
via lowlight), Table, TaskList, Sub/Superscript, CharacterCount, Typography, and
Placeholder.

Editor output is HTML. It is sanitized with `sanitizeRichText` **on write**, so
what lands in the database is already safe. Render it through the
[markdown/rich-text components](../../../architecture/components.md#_componentsmarkdown-5),
never with raw `dangerouslySetInnerHTML`.

### Publishing lifecycle

```
draft ──updateBlogStatusAction──> published
  │                                   │
  └──────── editable in both ─────────┘
                                      │
                       toggleFeaturedAction
                                      ▼
                          promoted to homepage
```

`featured` and `status` are independent: featuring a draft does not publish it,
and the public homepage query filters on published status regardless.

### AI drafting

`generate*TextAction` and `generate*ImageAction` call
[`integrations/llm.js`](../../../../app/_lib/integrations/llm.js),
[`text-gen.js`](../../../../app/_lib/integrations/text-gen.js), and
[`image-gen.js`](../../../../app/_lib/integrations/image-gen.js). These produce a
**draft for a human to edit** — nothing is published automatically.

Calls route through the [circuit breaker](../../../../app/_lib/utils/circuit-breaker.js),
so a provider outage fails fast rather than hanging the editor.

### Public reads

Public blog and roadmap pages are served by
[`public-actions.js`](../../../../app/_lib/actions/public-actions.js) with ISR
caching. A publish does not appear instantly on the public page — it appears on
the next revalidation, or immediately if the action calls `revalidatePath` for
that route.

---

## Data model

| Table           | Holds                                                                                          |
| --------------- | ---------------------------------------------------------------------------------------------- |
| `blog_posts`    | Title, slug, excerpt, body HTML, thumbnail, category, tags, status, featured, view/like counts |
| `blog_comments` | Comments with an approval flag for moderation                                                  |
| `roadmaps`      | Roadmap content, category, status, featured, view count                                        |
| `notices`       | Announcement body, priority, pin flag, expiry                                                  |

Blog co-authorship is stored via the `blog_coauthors` migration
(`20260725110000`). Roadmap comments arrived in `20260727130000`.

---

## Access control

Authoring is `executive` + `admin`. Three things are deliberately open wider:

- **Comments** — any signed-in user may comment and edit or delete _their own_
  comment (`deleteOwnCommentAction` is distinct from the moderator's
  `deleteCommentAction`).
- **View counters** — `incrementViewAction` and `incrementRoadmapViewAction` are
  reachable publicly, since view counting must work for logged-out readers.
- **Likes** — `likePostAction` toggles per user.

Every one of these still resolves the caller from the session. A public-reachable
action is not an unauthenticated one; see
[Roles & Access Control](../../06-admin/01-roles-and-access/README.md).

---

## Constraints and limits

- Body HTML sanitized with `sanitizeRichText` before storage.
- Plain fields (title, excerpt, slug) sanitized with `sanitizeText`.
- Slugs auto-generate from the title and must stay unique.
- Uploads go to Supabase Storage; delete the stored object when deleting a post,
  or it orphans.

---

## Extending it

1. New content type → its own `<type>-actions.js`, following the
   create/update/delete/status/featured shape above.
2. Reuse `RichTextEditor.js` rather than configuring a second TipTap instance —
   a divergent extension set produces content the renderer cannot display.
3. Sanitize on write. Always.
4. `revalidatePath` every public route that shows the content.
5. If it appears on the homepage, add it to the homepage data contract — see
   [Homepage](../../01-public/01-homepage/README.md).

---

## Related

| Document                                                     | Covers                          |
| ------------------------------------------------------------ | ------------------------------- |
| [Feature Catalog](../../README.md)                           | All features                    |
| [Homepage](../../01-public/01-homepage/README.md)            | Where featured content surfaces |
| [Administration](../../06-admin/02-administration/README.md) | Executive/admin panels          |
| [Components](../../../architecture/components.md)            | Editor and renderer components  |
| [Database Schema](../../../reference/database-schema.md)     | Content tables                  |
