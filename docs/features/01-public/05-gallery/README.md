# Gallery

The public photo wall at `/gallery`. Its distinguishing feature is that it
merges two separately-managed photo tables into one browsable feed.

**Route:** `/gallery` ([`app/gallery/page.js`](../../../../app/gallery/page.js))
**Actions:** [`public-actions.js`](../../../../app/_lib/actions/public-actions.js) → `getPublicGallery`, `getPublicFeaturedGallery`, `getPublicGalleryByCategory`, `getAllPublicSettings`, `getPublicAchievements`, `getPublicParticipations`
**Client:** [`app/gallery/GalleryClient.js`](../../../../app/gallery/GalleryClient.js)
**Tables:** `gallery_items`, `event_gallery`, `events`

---

## Capabilities

| Capability                                 | Role      | Implementation                                     |
| ------------------------------------------ | --------- | -------------------------------------------------- |
| Browse the merged photo feed               | anonymous | `getPublicGallery`                                 |
| Featured-only strip (used by `/about`)     | anonymous | `getPublicFeaturedGallery`                         |
| Filter by category                         | anonymous | `getPublicGalleryByCategory`                       |
| Contest context alongside photos           | anonymous | `getPublicAchievements`, `getPublicParticipations` |
| Emit `ImageGallery` + `Breadcrumb` JSON-LD | anonymous | `ImageGalleryJsonLd`, `BreadcrumbJsonLd`           |

Read-only. Uploading is a staff capability — see
[Gallery management](../../05-staff/03-gallery/README.md).

## How it works

```
getPublicGallery()
   ├── getAllGalleryItems()        → gallery_items     (curated uploads)
   └── getAllEventGalleryPublic()  → event_gallery     (photos attached to events)
                                        │
                                  normalize to gallery_items shape
                                        │
        returns  [...galleryItems, ...normalizedEventItems]
```

### Two tables, one feed — and the shapes do not match

`gallery_items` holds deliberately curated photos. `event_gallery` holds photos
attached to a specific event. They have different columns, so `getPublicGallery`
maps every `event_gallery` row onto a `gallery_items`-compatible shape before
concatenating:

| Output field         | Source for an `event_gallery` row                        |
| -------------------- | -------------------------------------------------------- |
| `title`              | `caption` → `events.title` → `'Event Photo'`             |
| `description`        | `caption`, else `''`                                     |
| `image`, `image_url` | `url` (duplicated into both fields)                      |
| `category`           | `events.category`, else `'Activity'`                     |
| `event_date`, `date` | `events.start_date`, else `created_at`                   |
| `tags`               | always `[]`                                              |
| `is_featured`        | always `false`                                           |
| `_source`            | `'event_gallery'` — the marker distinguishing the origin |

Three consequences a reader could get wrong:

- **Event photos can never be featured.** `is_featured` is hardcoded `false` in
  the normalizer, so `getPublicFeaturedGallery` — which reads `gallery_items`
  only — will never return one. Featuring an event photo means adding it to
  `gallery_items`.
- **Event photos are never tagged.** `tags` is hardcoded `[]`; tag filters
  silently exclude the entire `event_gallery` half of the feed.
- **`_source` is the only reliable discriminator.** Use it rather than
  inferring origin from a field being present.

### Ordering is concatenation, not sorting

The merged array is curated items first, then event items — in whatever order
each query returned. There is no global sort by date at the action level. If
the UI shows a chronological wall, `GalleryClient` is doing that sorting
client-side; do not assume the action delivers it.

### Per-event galleries merge the same two tables

`getPublicEventGallery(eventId)` does the analogous merge for a single event:
`getEventGallery(eventId)` (dedicated, by `display_order`) first, then
`getGalleryItemsByEvent(eventId)`. Both halves have their own `.catch(() => [])`,
so one missing table's worth of photos does not blank the event page.

## Data model

| Table           | Holds                                                              |
| --------------- | ------------------------------------------------------------------ |
| `gallery_items` | Curated photos — title, description, category, tags, featured flag |
| `event_gallery` | Photos attached to an event — url, caption, display order          |
| `events`        | Joined for title, category, and start date during normalization    |

## Access control

Public and unauthenticated for reading. Only photos exposed through
`getAllGalleryItems` and `getAllEventGalleryPublic` are reachable — the
"Public" in the latter's name is the gate. Uploads and deletions are staff-only;
see [Gallery management](../../05-staff/03-gallery/README.md).

> A photo attached to an event becomes world-visible on `/gallery` as well as
> on the event page. There is no per-photo public/private toggle on the
> `event_gallery` side.

## Constraints and limits

| Constraint   | Detail                                                                           |
| ------------ | -------------------------------------------------------------------------------- |
| Cache        | `getPublicGallery` 300s, tags `gallery` **and** `events`                         |
| Invalidation | Editing an event's title or category changes gallery output — hence the dual tag |
| Pagination   | None at the action level; the full merged feed is returned every time            |
| Failure mode | Each half has its own `.catch(() => [])`; a total failure returns `[]`           |

The absence of pagination is the scaling limit to watch: the feed grows without
bound and is fully materialized on every cache miss.

## Extending it

1. New field on `gallery_items` → also decide its value in the `event_gallery`
   normalizer inside `getPublicGallery`, or event photos will carry `undefined`.
2. Adding pagination → add it to the data layer and to `getPublicEventGallery`
   too; the two merges should stay symmetrical.
3. Making event photos featurable → remove the hardcoded `is_featured: false`
   **and** widen `getPublicFeaturedGallery` to read both tables. Doing only one
   has no visible effect.
4. After an upload, revalidate the `gallery` tag; for event photos revalidate
   `events` as well.

## Related

| Document                                                  | Covers                      |
| --------------------------------------------------------- | --------------------------- |
| [Category index](../README.md)                            | Public routes               |
| [Gallery management](../../05-staff/03-gallery/README.md) | Uploads, curation, deletion |
| [Events](../10-events/README.md)                          | Per-event photo merge       |
| [About](../04-about/README.md)                            | Consumes the featured strip |
| [Achievements](../13-achievements/README.md)              | Contest context shown here  |
