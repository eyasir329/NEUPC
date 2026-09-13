# Events (public read path)

The world-readable view of events: the listing at `/events` and the detail page
at `/events/[eventId]`.

> **Scope:** this document covers the public read path only. Creating,
> editing, publishing, and managing registrations are documented in
> [Events](../../00-shared/04-events/README.md) — go there for the write side
> and the data model.

**Routes:** `/events` ([`app/events/page.js`](../../../../app/events/page.js)) · `/events/[eventId]` ([`app/events/[eventId]/page.js`](../../../../app/events/[eventId]/page.js))
**Actions:** [`public-actions.js`](../../../../app/_lib/actions/public-actions.js) → `getPublicEvents`, `getPublicFeaturedEvents`, `getPublicUpcomingEvents`, `getPublicRecentEvents`, `getPublicEventBySlug`, `getPublicEventById`, `getPublicEventsPage`, `getPublicEventFacets`, `getPublicEventGallery` · [`public-list-actions.js`](../../../../app/_lib/actions/public-list-actions.js) → `fetchEventsPage`
**Tables:** `events`, `event_gallery`, `gallery_items`

---

## Capabilities

| Capability                          | Role          | Implementation                                       |
| ----------------------------------- | ------------- | ---------------------------------------------------- |
| List all published events           | anonymous     | `getPublicEvents`                                    |
| Featured carousel                   | anonymous     | `getPublicFeaturedEvents`, `getPublicUpcomingEvents` |
| Server-side paginated/filtered list | anonymous     | `getPublicEventsPage` via `fetchEventsPage`          |
| Filter facets and status counts     | anonymous     | `getPublicEventFacets`                               |
| Event detail                        | anonymous     | `getPublicEventById`                                 |
| Event photos                        | anonymous     | `getPublicEventGallery`                              |
| Registration count on detail        | anonymous     | `getEventRegistrationCount`                          |
| Register for an event               | authenticated | See [Events](../../00-shared/04-events/README.md)    |

## How it works

### The listing loads everything, then filters in the browser

`/events` calls `getPublicEvents()` — every published event, unpaginated — and
`EventsClient` does the filtering and pagination client-side. The page comment
notes this is the same pattern used by blogs, roadmaps, gallery, and
achievements.

### …even though a server-side paginated path exists and is unused by it

`getPublicEventsPage({ page, pageSize, status, category, search, sort })` and
its client entry point `fetchEventsPage` implement proper server-side
pagination, and `getPublicEventFacets` supplies the filter counts. The initial
render of `/events` does not use them.

**This is a known inconsistency, not a bug.** The server-paginated path exists
for client-driven interaction after hydration; the first paint takes the
load-everything route. Two things follow for anyone working here:

- The page's payload grows linearly with the event count. It is fine at club
  scale and is the first thing to change if the archive grows large.
- If you switch the initial render to `getPublicEventsPage`, `getPublicEvents`
  may become dead — check the homepage and other callers before removing it.

### The featured carousel is never empty when events exist

```
featured = getPublicFeaturedEvents()
if (featured.length === 0)
    featured = getPublicUpcomingEvents(1)   ← soonest upcoming, as fallback
```

So an event appearing in the carousel is not proof that anyone flagged it as
featured. Do not infer `is_featured` from carousel placement.

### `getPublicEventsPage` puts its `try/catch` outside the cache — deliberately

```js
export const getPublicEventsPage = async ({ … }) => {
  try {
    return await unstable_cache(() => getPublishedEventsPage({ … }), [...], { revalidate: 300 })();
  } catch {
    return { items: [], total: 0 };
  }
};
```

The source comment explains why: if the `catch` lived _inside_ the cached
function, the empty fallback would itself be cached for the full 300-second
window, blanking the list for five minutes after a single transient database
error. Keeping it outside means a failure affects one request only.

This is the pattern to copy for any new cached-with-fallback read. Most other
functions in `public-actions.js` catch _inside_ the cache — they return small
decorative payloads where a cached empty is tolerable. For anything list-shaped
and load-bearing, catch outside.

### Detail page

`getPublicEventById(eventId)` (cache 120s) plus `getPublicEventGallery(eventId)`
and a registration count. The detail page also calls `auth()` — not to gate
access, but to decide whether to render registration controls. An anonymous
visitor sees the full event; only the action affordances differ.

Photos come from the two-table merge described in
[Gallery](../05-gallery/README.md#per-event-galleries-merge-the-same-two-tables).

### Slug and id lookups both exist

`getPublicEventBySlug` and `getPublicEventById` are both exported and both
cached at 120s. The route folder is `[eventId]` and the page uses the id
variant; the slug variant serves other callers. Neither is dead — confirm
before deleting either.

## Data model

See [Events](../../00-shared/04-events/README.md#data-model). The public path
reads published rows only; `getPublishedEvents` is the gate.

## Access control

Reading is fully public. Registration requires a session and is documented with
the owning feature. A draft or unpublished event is unreachable here because
the public reads never select it — not because of a UI check.

## Constraints and limits

| Constraint    | Detail                                                          |
| ------------- | --------------------------------------------------------------- |
| List cache    | `getPublicEvents`, `getPublicFeaturedEvents` 300s, tag `events` |
| Detail cache  | `getPublicEventById` / `BySlug` 120s                            |
| Facets cache  | 600s — filter counts lag the list by up to ten minutes          |
| Gallery cache | 300s, tags `gallery` + `events`                                 |
| Payload       | The listing is unpaginated on first render                      |

## Extending it

1. New public event field → add it to the published-events select in the data
   layer, then to `EventsClient` and the detail page.
2. Moving the listing to server pagination → switch `page.js` to
   `getPublicEventsPage` and feed `getPublicEventFacets` into the filter UI;
   keep the `try/catch`-outside-cache shape.
3. New cached list read → catch outside `unstable_cache`, per the reasoning
   above.
4. Revalidate the `events` tag after a write; add `gallery` if photos changed.

## Related

| Document                                      | Covers                                |
| --------------------------------------------- | ------------------------------------- |
| [Category index](../README.md)                | Public routes                         |
| [Events](../../00-shared/04-events/README.md) | Write path, registrations, data model |
| [Gallery](../05-gallery/README.md)            | The per-event photo merge             |
| [Homepage](../01-homepage/README.md)          | Featured/upcoming events on `/`       |
