# Achievements & Participation

Competition results and the club's contest history — awards with linked members,
participation records, photo galleries, and a journey timeline.

**Routes:** public `/achievements` · `/account/{advisor,executive,admin}/recognitions`, `/account/advisor/achievements` · `/account/{member,guest}/participation`
**Actions:** [`achievement-actions.js`](../../../../app/_lib/actions/achievement-actions.js) — 23 actions
**Tables:** `achievements`, `member_achievements`, `participation_records`, `journey_items`

---

## Capabilities

### Achievements

| Capability             | Implementation                                                                                              |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| Create / edit / delete | `createAchievementAction`, `updateAchievementAction`, `deleteAchievementAction`                             |
| Feature on homepage    | `toggleAchievementFeaturedAction`                                                                           |
| Link / unlink members  | `addAchievementMemberAction`, `removeAchievementMemberAction`                                               |
| Gallery                | `getAchievementGalleryAction`, `uploadAchievementGalleryImageAction`, `deleteAchievementGalleryImageAction` |
| Featured photo         | `uploadAchievementFeaturedPhotoAction`, `deleteAchievementFeaturedPhotoAction`                              |

### Participation records

| Capability                    | Implementation                                                                                                                           |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| List / create / edit / delete | `getParticipationRecordsAction`, `createParticipationRecordAction`, `updateParticipationRecordAction`, `deleteParticipationRecordAction` |
| Photos                        | `getParticipationPhotosAction`, `uploadParticipationPhotoAction`, `deleteParticipationPhotoAction`                                       |
| Featured photo                | `uploadParticipationFeaturedPhotoAction`, `deleteParticipationFeaturedPhotoAction`                                                       |

### Journey timeline

`createJourneyItemAction`, `updateJourneyItemAction`, `deleteJourneyItemAction`
— milestone entries rendered as a narrative timeline, added by the
`20260725100000_achievements_experience_blocks` migration.

---

## Achievements vs participation

Two related records that answer different questions:

|             | Achievement         | Participation record          |
| ----------- | ------------------- | ----------------------------- |
| Answers     | "What did we win?"  | "What did we take part in?"   |
| Table       | `achievements`      | `participation_records`       |
| Public page | `/achievements`     | member/guest `/participation` |
| Emphasis    | Result, rank, award | Attendance and experience     |

An event can produce both. Do not collapse them — the public achievements page
is a highlight reel, while participation is the fuller record.

---

## How it works

### Member linking

`member_achievements` joins achievements to users, supporting both team and
individual awards. A linked achievement surfaces on that member's public
profile. The `20260710000000_public_read_member_achievements` migration opened
public read on this join so profiles render for logged-out visitors.

### Photos

Three photo surfaces, each with its own action pair: an achievement gallery, a
participation gallery, and a single **featured** photo on either. Featured
photos are separate so a card can show one image without loading a gallery.

Uploads go to storage via [`gcs.js`](../../../../app/_lib/integrations/gcs.js) or
Supabase Storage; delete the stored object when deleting the row.

### Public filtering

`/achievements` filters by year and category, served through
[`public-actions.js`](../../../../app/_lib/actions/public-actions.js) with ISR.

---

## Data model

| Table                   | Holds                                               |
| ----------------------- | --------------------------------------------------- |
| `achievements`          | Contest name, result, year, category, featured flag |
| `member_achievements`   | Achievement ↔ member links (team or individual)     |
| `participation_records` | Participation history with photos                   |
| `journey_items`         | Timeline milestones                                 |

---

## Access control

Creating and editing is `executive` + `admin`, with advisors reading through
`/account/advisor/achievements` for oversight. Members and guests see their own
participation at `/account/<role>/participation`. The public page is
unauthenticated.

---

## Constraints and limits

| Constraint     | Detail                                                                                                                              |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Photo storage  | Uploads go to GCS / Supabase Storage; the delete actions remove the object — a new delete path must do the same or it orphans files |
| Featured photo | Separate from the gallery so a card renders one image without loading the set                                                       |
| Public read    | `member_achievements` is publicly readable (migration `20260710000000`) so profiles render for logged-out visitors                  |
| Filtering      | The public page filters by year and category; both must be set for an achievement to appear as expected                             |
| ISR            | Public pages revalidate on a schedule — a new achievement is not instantly visible                                                  |

---

## Extending it

1. New achievement field → migration, then create/update actions, then the form.
2. New photo surface → follow the existing upload/delete pair; keep featured
   separate from gallery.
3. Anything appearing on the homepage must be added to the homepage data
   contract — see [Homepage](../../01-public/01-homepage/README.md).

---

## Related

| Document                                                         | Covers                            |
| ---------------------------------------------------------------- | --------------------------------- |
| [Feature Catalog](../../README.md)                               | All features                      |
| [Events](../04-events/README.md)                                 | Events that produce these records |
| [Media & Gallery](../../05-staff/03-gallery/README.md)           | General photo management          |
| [Database Schema](../../../reference/database-schema.md#content) | Achievement tables                |
