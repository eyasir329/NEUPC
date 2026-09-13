# About

The club's public identity page — mission, vision, activities, org structure,
and a preview of the committee and gallery. Every word on it is editable from
site settings; nothing here is hardcoded content.

**Route:** `/about` ([`app/about/page.js`](../../../../app/about/page.js))
**Actions:** [`public-actions.js`](../../../../app/_lib/actions/public-actions.js) → `getAboutData`, `getAllPublicSettings`, `getPublicFeaturedGallery`, `getPublicCommittee`
**Client:** [`app/about/AboutClient.js`](../../../../app/about/AboutClient.js)
**Tables:** `website_settings`, `gallery_items`, `committee_members`, `committee_positions`

---

## Capabilities

| Capability                              | Role      | Implementation                                          |
| --------------------------------------- | --------- | ------------------------------------------------------- |
| Read mission / vision / activity copy   | anonymous | `getAboutData`                                          |
| Read site-wide labels and branding      | anonymous | `getAllPublicSettings`                                  |
| Show a featured-photo strip             | anonymous | `getPublicFeaturedGallery`                              |
| Show committee members and positions    | anonymous | `getPublicCommittee`                                    |
| Emit `AboutPage` + `Breadcrumb` JSON-LD | anonymous | [`JsonLd.js`](../../../../app/_components/ui/JsonLd.js) |

There are no write paths on this route.

## How it works

```
/about (server component)
   │
   ├── getAboutData()            settings category 'about'   cache 3600s
   ├── getAllPublicSettings()    all settings                cache 3600s
   ├── getPublicFeaturedGallery()  .catch(() => [])          cache  300s
   └── getPublicCommittee()        .catch(() => ({…}))       cache   60s
   │
   └──> AboutClient(...)  ── renders sections, animates on reveal
```

All four reads are issued together in one `Promise.all`, so the page costs one
round of parallel fetches rather than four sequential ones.

### Two of the four reads carry a local `.catch`

`getPublicFeaturedGallery` and `getPublicCommittee` are called with a trailing
`.catch()` in [`page.js`](../../../../app/about/page.js), even though both
already swallow their own errors and return an empty default. The extra guard
is belt-and-braces: it keeps a change inside `public-actions.js` from ever
turning a decorative gallery strip into a failed page render. The two primary
reads — `getAboutData` and `getAllPublicSettings` — deliberately have no such
guard, because a page with no copy at all is a failure worth surfacing.

### Content is settings, not a table

`getAboutData` reads the `about` category out of `website_settings` and runs
each value through `parseJsonSetting`, which tolerates a value stored either as
real JSON or as a JSON-encoded string and falls back to a default on parse
failure. That is why editing copy in the admin settings UI never requires a
migration — and why a malformed value degrades to a default instead of
breaking the route.

The same `about` payload feeds the homepage's About section, so a copy change
appears in both places on the next revalidation.

## Data model

| Table                                      | Holds                                                        |
| ------------------------------------------ | ------------------------------------------------------------ |
| `website_settings`                         | All About copy under category `about`, plus site-wide labels |
| `gallery_items`                            | Featured photos for the preview strip                        |
| `committee_members`, `committee_positions` | The team preview                                             |

The About page owns no table of its own. Every row it reads is authored by
another feature.

## Access control

Fully public and unauthenticated. Served through `public-actions.js` with ISR —
see [Roles & Access Control](../../06-admin/01-roles-and-access/README.md).

Because settings are world-readable through this route, treat any value added
to the `about` category as published the moment it is saved.

## Constraints and limits

| Constraint         | Detail                                                                 |
| ------------------ | ---------------------------------------------------------------------- |
| Copy cache         | `getAboutData` and `getAllPublicSettings` revalidate at 3600s          |
| Gallery cache      | 300s; committee 60s — the page mixes three different staleness windows |
| Malformed settings | `parseJsonSetting` falls back to a default rather than throwing        |
| Cache tags         | `settings`, `gallery`, `committee` — invalidate by tag, not by path    |

A settings edit is not visible immediately. Revalidate the `settings` tag to
publish at once.

## Extending it

1. New About field → add the key to the `about` settings category and the
   admin settings form; `getAboutData` picks it up with no code change if you
   read it through the same category map.
2. Wrap any new value in `parseJsonSetting` if it holds structured data.
3. New section component → add it to `AboutClient`, not to `page.js`; the
   server component's job is fetching only.
4. After editing copy, revalidate the `settings` tag or wait out the hour.

## Related

| Document                                                                   | Covers                          |
| -------------------------------------------------------------------------- | ------------------------------- |
| [Category index](../README.md)                                             | Public routes                   |
| [Homepage](../01-homepage/README.md)                                       | Reuses the same `about` payload |
| [Committee](../03-committee/README.md)                                     | The team data shown here        |
| [Gallery](../05-gallery/README.md)                                         | The photo strip shown here      |
| [Administration](../../06-admin/02-administration/README.md#site-settings) | Where the copy is edited        |
