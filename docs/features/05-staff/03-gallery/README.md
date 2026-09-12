# Media & Gallery

Club photo albums — the public gallery plus per-event galleries, with ordering,
featuring, and bulk upload. Also documents the shared image-delivery path every
feature uses.

**Routes:** public `/gallery` · `/account/{executive,admin}/gallery`
**Actions:** [`gallery-actions.js`](../../../../app/_lib/actions/gallery-actions.js) — 10 actions
**API:** `/api/image/[id]` (image proxy) · `/api/video/[lessonId]` (lesson streaming)
**Tables:** `gallery_items`, `event_gallery`

---

## Capabilities

| Capability                | Implementation                                                 |
| ------------------------- | -------------------------------------------------------------- |
| Add item                  | `addGalleryItemAction`                                         |
| Bulk add                  | `bulkAddGalleryItemsAction`                                    |
| Edit / delete             | `updateGalleryItemAction`, `deleteGalleryItemAction`           |
| Feature on homepage       | `toggleGalleryFeaturedAction`                                  |
| Reorder                   | `reorderGalleryItemsAction`                                    |
| Upload event photos       | `uploadEventGalleryFilesAction`                                |
| Edit / delete event photo | `updateEventGalleryItemAction`, `deleteEventGalleryItemAction` |
| Reorder event gallery     | `reorderEventGalleryAction`                                    |

Executives also reach these via `exec`-prefixed wrappers
(`execAddGalleryItemAction`, `execBulkAddGalleryAction`,
`execUpdateGalleryItemAction`, `execDeleteGalleryItemAction`).

---

## Two galleries

|           | Club gallery                | Event gallery               |
| --------- | --------------------------- | --------------------------- |
| Table     | `gallery_items`             | `event_gallery`             |
| Scope     | Site-wide album             | Photos of one event         |
| Public at | `/gallery`                  | The event's detail page     |
| Ordering  | `reorderGalleryItemsAction` | `reorderEventGalleryAction` |

They are separate tables with parallel action sets. A photo belongs to one or
the other, not both.

---

## The image proxy

`/api/image/[id]` serves every image through our own domain, in two modes:

```
/api/image/{driveFileId}        → proxies a Google Drive file
/api/image/proxy?url={encoded}  → proxies an allowlisted external URL
```

**Why proxy at all?** It removes four classes of breakage at once: CSP
restrictions, CORS failures, Next.js image hostname whitelisting, and expiring
signed URLs from Drive. Images cache for 7 days (`immutable`), and an
unavailable upstream redirects to a placeholder instead of rendering broken.

### `ALLOWED_PROXY_HOSTS` is a security control

The external-URL mode checks the hostname against an allowlist. **Without it the
route is an open SSRF proxy** — an attacker could reach internal services and
cloud metadata endpoints through our server. Matching is exact or dot-suffix.

Add a host only after deciding it is safe to let arbitrary users make our server
fetch from it.

This route is intentionally public — see
[API Reference](../../../reference/api-routes.md#the-five-public-routes).

---

## Uploads and storage

Uploads go to Google Cloud Storage
([`gcs.js`](../../../../app/_lib/integrations/gcs.js)), Google Drive
([`gdrive.js`](../../../../app/_lib/integrations/gdrive.js)), or Supabase Storage
depending on the surface. Bootcamp video uses Drive and is documented in
[Bootcamps](../../03-member/02-bootcamps/README.md).

Deleting a row does not delete the stored object automatically — the delete
actions handle it. A new delete path must do the same or it orphans files.

---

## Data model

| Table           | Holds                                                      |
| --------------- | ---------------------------------------------------------- |
| `gallery_items` | Image URL, caption, category, featured flag, display order |
| `event_gallery` | Event-linked photos with their own ordering                |

---

## Access control

Managing is `executive` + `admin`. The public `/gallery` page is
unauthenticated. `/api/image/[id]` is public by necessity — images must load for
logged-out visitors — and is protected by the host allowlist rather than a
session check.

---

## Constraints and limits

- Bulk add is one transaction per call; a partial failure returns a count —
  check it rather than assuming all items landed.
- Display order is explicit; inserting without setting it leaves placement to
  the default sort.
- Proxied images cache 7 days as `immutable`, so a replaced image at the same
  URL will not refresh for existing viewers. Use a new object rather than
  overwriting.

---

## Extending it

1. New gallery surface → follow the `gallery_items` / `event_gallery` split
   rather than overloading one table with a nullable scope column.
2. New external image host → add it to `ALLOWED_PROXY_HOSTS`, with the SSRF
   consideration in mind.
3. New upload path → mirror the existing delete behaviour so objects do not
   orphan.

---

## Related

| Document                                                  | Covers                               |
| --------------------------------------------------------- | ------------------------------------ |
| [Feature Catalog](../../README.md)                        | All features                         |
| [Events](../../00-shared/04-events/README.md)             | Event galleries in context           |
| [Achievements](../../00-shared/05-achievements/README.md) | Achievement and participation photos |
| [API Reference](../../../reference/api-routes.md#media)   | Image and video endpoints            |
