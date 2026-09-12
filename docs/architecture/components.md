# Components

Conventions for React components in NEUPC, and a map of what already exists so
you extend rather than duplicate.

**Stack:** React 19, Next.js 16 App Router, Tailwind CSS v4, Framer Motion.

---

## Server by default, client by need

App Router components are **server components unless marked otherwise**. Of the
93 shared components, 67 declare `'use client'` — the rest render on the server.

Add `'use client'` only when the component needs one of:

- state or lifecycle (`useState`, `useEffect`, `useRef`)
- browser APIs (`window`, `localStorage`, `IntersectionObserver`)
- event handlers (`onClick`, `onChange`)
- a client-only library (Framer Motion, CodeMirror, TipTap, Recharts)

**Push the boundary down.** A page that needs one interactive button should not
become a client component wholesale. Keep the page a server component, fetch
data there, and isolate interactivity in a small client child. This keeps the
data-fetching and secrets on the server and ships less JavaScript.

```jsx
// page.js — server component: guard + fetch
export default async function Page() {
  const { user } = await requireRole('member');
  const items = await getItems(user.id);
  return <ItemList items={items} />; // client child handles interaction
}
```

---

## Where components live

| Location                          | Scope                         |
| --------------------------------- | ----------------------------- |
| `app/_components/<category>/`     | Used across routes            |
| `app/account/_components/`        | Shared across role dashboards |
| `app/account/<role>/_components/` | One role                      |
| `app/<route>/_components/`        | One route                     |

**Promotion rule:** start local. A component used by one route belongs to that
route's `_components/`. Move it up on the second consumer — not in anticipation
of one.

---

## Shared component catalog

### `_components/ui/` (47)

The general-purpose library. Notable members:

| Component                                                                         | Purpose                       |
| --------------------------------------------------------------------------------- | ----------------------------- |
| `AppShell.js`, `Navbar.js`, `NavbarSkeleton.js`                                   | Application chrome            |
| `Button.js`, `Modal.js`, `GlassCard.js`, `EmptyState.js`                          | Primitives                    |
| `Avatar.js`, `SafeImg.js`                                                         | Images with fallback handling |
| `Pagination.js`, `InlinePagination.js`, `FilterPanel.js`                          | List controls                 |
| `RichTextEditor.js`                                                               | TipTap v3 editor              |
| `CodePlayground.js`                                                               | CodeMirror runner             |
| `EventCard.js`, `FeaturedCarousel.js`, `FeaturedSpotlight.js`                     | Content display               |
| `BlogComments.js`, `LessonComments.js`, `RoadmapComments.js`, `GiscusComments.js` | Comment threads               |
| `PhotoLightbox.js`                                                                | Gallery viewer                |
| `JsonLd.js`, `PostHogIdentify.js`                                                 | SEO and analytics injection   |

### `_components/sections/` (13)

Page-level composition blocks: `Hero.js`, `Hero3DCanvas.js`, `About.js`,
`Events.js`, `Blogs.js`, `Achievements.js`, `Contact.js`, `Join.js`,
`Navigation.js`, `Header.js`, `Footer.js`, and the `Async*` streaming variants.

`AsyncHeader.js` / `AsyncFooter.js` exist so the shell can stream while
slower data resolves — use them where a Suspense boundary is wanted.

### `_components/chat/` (10)

`ChatFAB.js`, `ChatPanel.js`, `ChatPanelHeader.js`, `ConversationList.js`,
`ConversationItem.js`, `MessageThread.js`, `MessageBubble.js`,
`MessageComposer.js`, `NewChatPicker.js`, `EmptyState.js`.

`NewChatPicker.js` is populated by `getChatableUsersAction`, so it only ever
offers targets the [chat permission matrix](../features/00-shared/01-chat/README.md) allows.

### `_components/resources/` (12)

Resource-library cards, filters, and submission forms.

### `_components/motion/` (6)

Framer Motion wrappers: `MotionContainer`, `MotionSection`, `MotionFadeIn`,
`MotionStagger`, `PageTransition`, plus `motion.js` for shared variants.

Prefer these over importing Framer Motion directly — they centralize easing and
duration, and keep animation config in one place.

### `_components/markdown/` (5)

`MarkdownRenderer.js`, `MarkdownPreview.js`, `MarkdownStyles.js`,
`CodeBlock.js`, `highlight.js`.

Render user-authored content **only** through these. They apply the sanitizer
and the syntax-highlighting theme; bypassing them with `dangerouslySetInnerHTML`
reintroduces the XSS risk the sanitizer exists to remove.

---

## Styling

Tailwind CSS v4, configured in `tailwind.config.mjs`. Compose conditional
classes with the `cn()` helper from
[`app/_lib/utils/utils.js`](../../app/_lib/utils/utils.js):

```js
import { cn } from '@/app/_lib/utils/utils';

<div className={cn('rounded-lg p-4', isActive && 'ring-2', className)} />;
```

`cn()` is `clsx` + `tailwind-merge`: it resolves conflicts so a later class wins
(`p-2` after `p-4` yields `p-2`) instead of both landing in the string. Always
accept an optional `className` prop and pass it last so callers can override.

Variant-heavy components use
[`class-variance-authority`](https://cva.style/) — follow the existing pattern
in `Button.js` rather than hand-rolling variant maps.

Formatting is enforced by `prettier-plugin-tailwindcss`, which sorts class
names; do not fight its ordering.

---

## Conventions

| Rule        | Detail                                                     |
| ----------- | ---------------------------------------------------------- |
| Filename    | PascalCase, `.js` — `EventCard.js`                         |
| Export      | One default export per component file                      |
| Props       | Destructure in the signature; give optional props defaults |
| `className` | Accept and merge with `cn()`, applied last                 |
| Directive   | `'use client'` on line 1 when needed                       |
| Docs        | `@file` JSDoc header on non-trivial components             |

```jsx
'use client';

/**
 * @file Card summarising a single event.
 * @module components/ui/EventCard
 */

export default function EventCard({ event, compact = false, className }) {
  return (
    <article
      className={cn('rounded-xl border p-4', compact && 'p-2', className)}
    >
      …
    </article>
  );
}
```

---

## Data and mutations

- **Server components** call the data layer directly
  (`@/app/_lib/services/data-service`).
- **Client components** never import the data layer. They receive data as props,
  or call a server action.
- Mutations go through server actions, not `fetch` to an API route — actions get
  auth, validation, and `revalidatePath` for free. Reach for `fetch` only where
  a route already exists for a non-React client.

```jsx
'use client';
import { createEventAction } from '@/app/_lib/actions/event-actions';

export default function EventForm() {
  async function onSubmit(formData) {
    const res = await createEventAction(formData);
    if (res?.error) toast.error(res.error);
  }
  return <form action={onSubmit}>…</form>;
}
```

Server actions return `{ error }` rather than throwing or redirecting — render
that error in the form. See [Server Actions](server-actions.md).

---

## Accessibility

- Use semantic elements (`button`, `nav`, `article`) before ARIA.
- Every interactive control needs an accessible name — visible text, or
  `aria-label` when the control is icon-only.
- Modals (`Modal.js`) trap focus and close on `Escape`; reuse it rather than
  building a new overlay.
- Images need `alt`; decorative images take `alt=""`.

---

## Related

| Document                                  | Covers                |
| ----------------------------------------- | --------------------- |
| [Project Structure](project-structure.md) | Where components live |
| [Architecture Overview](README.md)        | Layering rules        |
| [Server Actions](server-actions.md)       | The mutation layer    |
| [Data Service](data-service.md)           | The data-access layer |
