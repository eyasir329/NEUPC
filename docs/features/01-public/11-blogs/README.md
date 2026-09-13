# Blogs (public read path)

The world-readable blog: the listing at `/blogs` and articles at
`/blogs/[blogId]`. This route carries the application's only unauthenticated
write paths outside the contact form.

> **Scope:** the public read path and its two counter writes. Authoring,
> editing, publishing, image upload, and comment moderation are documented in
> [Content Management](../../05-staff/02-content-management/README.md).

**Routes:** `/blogs` ([`app/blogs/page.js`](../../../../app/blogs/page.js)) · `/blogs/[blogId]` ([`app/blogs/[blogId]/page.js`](../../../../app/blogs/[blogId]/page.js))
**Actions:** [`public-actions.js`](../../../../app/_lib/actions/public-actions.js) → `getPublicBlogs`, `getPublicFeaturedBlogs`, `getPublicRecentBlogs`, `getPublicBlogBySlug`, `getPublicBlogsByCategory`, `getPublicTrendingBlogs` · [`blog-actions.js`](../../../../app/_lib/actions/blog-actions.js) → `incrementViewAction`, `likePostAction`, `addCommentAction`
**Tables:** `blog_posts`, `blog_comments`, `users`

---

## Capabilities

| Capability                   | Role          | Implementation                                                             |
| ---------------------------- | ------------- | -------------------------------------------------------------------------- |
| List published posts         | anonymous     | `getPublicBlogs`                                                           |
| Featured / recent / trending | anonymous     | `getPublicFeaturedBlogs`, `getPublicRecentBlogs`, `getPublicTrendingBlogs` |
| Read an article by slug      | anonymous     | `getPublicBlogBySlug`                                                      |
| Related posts by category    | anonymous     | `getPublicBlogsByCategory`                                                 |
| **Increment view count**     | **anonymous** | `incrementViewAction`                                                      |
| **Like a post**              | **anonymous** | `likePostAction`                                                           |
| Comment                      | authenticated | `addCommentAction`                                                         |

## How it works

### Listing

`/blogs` calls `getPublicBlogs()` (all published posts, cache 300s) plus
`getAllPublicSettings()`, and `BlogsClient` filters and paginates in the
browser — the same load-everything pattern as
[events](../10-events/README.md#the-listing-loads-everything-then-filters-in-the-browser).

### Article

`getPublicBlogBySlug(blogId)` (cache 120s); a `null` result triggers
`notFound()`. Related posts come from `getPublicBlogsByCategory`, and the page
calls `auth()` to decide whether to render the comment composer — reading an
article never requires a session.

---

## The two unauthenticated writes

Both counter actions run with **no session check, no rate limit, and no
sanitization need** (they take an id and nothing else). They are the exception
to the rule that every write in this application is guarded.

### `incrementViewAction`

```js
export async function incrementViewAction(formData) {
  const id = formData.get('id');
  if (!id) return;
  await incrementBlogPostViews(id);
}
```

Fired from a `useEffect` in `BlogDetailClient` on every article mount. There is
no deduplication of any kind — no session, no cookie, no IP window. A reload is
a view; a script calling the action in a loop is unlimited views.

The client optimistically renders `meta.views + 1` rather than waiting for the
server, so the displayed count is a local guess plus whatever was cached.

`incrementBlogPostViews` prefers the `increment_views` RPC (atomic), then
re-reads and re-writes the row through `dbWrite` so the outbox payload reflects
the new value — the RPC alone is invisible to the router/outbox. If the RPC
fails it falls back to a read-then-write, which is **not** atomic and can lose
concurrent increments.

### `likePostAction`

```js
export async function likePostAction(formData) {
  const id = formData.get('id');
  if (!id) return { error: 'Missing post ID.' };
  const result = await toggleBlogPostLike(id);
  revalidatePath('/blogs', 'layout');
  return result;
}
```

Two things the name hides:

- **It does not toggle.** `toggleBlogPostLike` reads `likes` and writes
  `likes + 1`. There is no unlike path and no per-user like record. The name is
  misleading; the behavior is increment-only.
- **The "already liked" check is client-side only.** `BlogDetailClient` stores
  `neupc-liked-blog-<id>` in `localStorage` and uses it to render the button
  state. Clearing storage, using another browser, or calling the action
  directly all bypass it.

It is also a read-then-write with no atomicity, so simultaneous likes can
overwrite each other.

### What this means

Both counters are **engagement indicators, not metrics**. Do not use them for
anything that must be trustworthy — ranking that affects revenue, reporting to
outsiders, or moderation decisions. Note that `getPublicTrendingBlogs` orders
by views, so trending is only as trustworthy as the view counter.

If these ever need to be dependable, the fix is the same for both: a per-viewer
record (user id, or a hashed IP + post + day), a unique constraint, and a
counter derived from it. Adding `rateLimit` alone would slow abuse without
making the numbers correct.

### `revalidatePath('/blogs', 'layout')` on every like

Each like invalidates the whole blogs layout. At club traffic that is fine; at
high like volume it defeats caching, since every like forces the next request
to re-render. Worth knowing before promoting likes in the UI.

### Comments are gated, unlike the counters

`addCommentAction` requires a session, resolves the user by email, and enforces
length bounds (2–2000 characters). New comments are inserted with
`is_approved: true` — they appear immediately, with moderation applied after the
fact via `toggleCommentApprovalAction`. This is post-moderation, not
pre-moderation; plan capacity accordingly.

## Data model

| Table           | Holds                                                 |
| --------------- | ----------------------------------------------------- |
| `blog_posts`    | Post content, status, featured flag, `views`, `likes` |
| `blog_comments` | Comments, `is_approved`, parent for threading         |
| `users`         | Author and commenter identity                         |

`views` and `likes` are denormalized counters on `blog_posts` with no backing
event table — which is why they cannot be recomputed or audited after the fact.

## Access control

| Surface               | Who                                                                              |
| --------------------- | -------------------------------------------------------------------------------- |
| Reading               | Anyone, unauthenticated                                                          |
| View / like counters  | Anyone, unauthenticated                                                          |
| Commenting            | Authenticated users                                                              |
| Authoring, moderation | Staff — see [Content Management](../../05-staff/02-content-management/README.md) |

## Constraints and limits

| Constraint        | Detail                                            |
| ----------------- | ------------------------------------------------- |
| List cache        | 300s, tag `blogs`                                 |
| Article cache     | 120s                                              |
| Comment length    | 2–2000 characters, enforced in `addCommentAction` |
| Counter integrity | No dedup, no rate limit, non-atomic fallback path |
| Like semantics    | Increment-only; `localStorage` guard is advisory  |
| Revalidation      | Every like revalidates the `/blogs` layout        |

## Extending it

1. Trustworthy counters → add a per-viewer record with a unique constraint and
   derive the count; do not just add a rate limit.
2. Real unlike support → requires that per-user record first; there is nowhere
   to store a like today.
3. Pre-moderation → change the `is_approved: true` default in
   `addCommentAction` and add a queue; the moderation actions already exist.
4. New public post field → add it to the published-posts select, then the
   listing and article components.

## Related

| Document                                                             | Covers                                                |
| -------------------------------------------------------------------- | ----------------------------------------------------- |
| [Category index](../README.md)                                       | Public routes                                         |
| [Content Management](../../05-staff/02-content-management/README.md) | Authoring, publishing, moderation                     |
| [Contact](../02-contact/README.md)                                   | The other public write path — and how it is protected |
| [Roadmaps](../12-roadmaps/README.md)                                 | Sibling content type                                  |
| [Homepage](../01-homepage/README.md)                                 | Featured/recent blogs on `/`                          |
