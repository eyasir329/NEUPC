# Homepage documentation assets

```
src/      17 Mermaid sources — the single source of truth
png/      17 rendered PNGs — committed so GitHub displays them inline
render.mjs  regenerates every PNG from src/
```

## Regenerating

```bash
node docs/features/01-public/01-homepage/assets/render.mjs
```

Uses the repository's existing puppeteer and loads Mermaid from a CDN inside the
headless page, so it adds no dependency — but it needs network access. Edit the
`.mmd` source, re-run, and commit both the source and the regenerated PNG.

**Edit the `.mmd`, never the PNG.** The source is diffable text; the PNG is a
build artifact.

## Editing in draw.io

draw.io imports Mermaid natively, so any diagram here can be opened and edited
visually without maintaining a second file format:

1. Open [app.diagrams.net](https://app.diagrams.net/) (or the VS Code draw.io
   extension).
2. **Arrange → Insert → Mermaid** (or the `+` toolbar icon → **Mermaid**).
3. Paste the contents of the `.mmd` file.
4. draw.io converts it into native shapes and connectors, inside a container
   group that keeps the Mermaid source editable alongside the visual styling.

To bring a change back into the repository, copy the Mermaid source out of that
container into the `.mmd` file and re-run `render.mjs`. Styling applied only to
individual shapes in draw.io lives in the draw.io file, not in the Mermaid
source, so it will not survive a re-render — keep structural edits in the
`.mmd`.

> **Why there are no per-diagram `.drawio` files.** Nothing converts Mermaid to
> editable draw.io shapes: importing the rendered SVG produces one flat image,
> not editable boxes. Hand-authoring a `.drawio` per diagram would mean two
> parallel definitions of the same seventeen diagrams that diverge on the first
> edit. The Mermaid source stays authoritative, and draw.io reads it directly.

## The diagrams

| Source                      | Rendered                    | Embedded in                                                                  |
| --------------------------- | --------------------------- | ---------------------------------------------------------------------------- |
| `src/runtime-flow.mmd`      | `png/runtime-flow.png`      | [Phase 2](../02-dfd-use-cases-architecture.md#6-runtime-architecture)        |
| `src/request-sequence.mmd`  | `png/request-sequence.png`  | [Phase 2](../02-dfd-use-cases-architecture.md#6-runtime-architecture)        |
| `src/dfd-level-0.mmd`       | `png/dfd-level-0.png`       | [Phase 2](../02-dfd-use-cases-architecture.md#2-context-diagram-dfd-level-0) |
| `src/dfd-level-1.mmd`       | `png/dfd-level-1.png`       | [Phase 2](../02-dfd-use-cases-architecture.md#2-context-diagram-dfd-level-0) |
| `src/user-flow.mmd`         | `png/user-flow.png`         | [Phase 3](../03-wireframes-and-ux.md#2-user-flow)                            |
| `src/cache-layers.mmd`      | `png/cache-layers.png`      | [Phase 2](../02-dfd-use-cases-architecture.md#7-caching-model)               |
| `src/fallback-path.mmd`     | `png/fallback-path.png`     | [Phase 2](../02-dfd-use-cases-architecture.md#8-failure-behaviour)           |
| `src/prop-flow.mmd`         | `png/prop-flow.png`         | [Phase 5](../05-frontend-backend-database.md#3-prop-contract)                |
| `src/data-model.mmd`        | `png/data-model.png`        | [Phase 2](../02-dfd-use-cases-architecture.md#9-data-model)                  |
| `src/wireframe-desktop.mmd` | `png/wireframe-desktop.png` | [Phase 3](../03-wireframes-and-ux.md#3-wireframes)                           |
| `src/wireframe-mobile.mmd`  | `png/wireframe-mobile.png`  | [Phase 3](../03-wireframes-and-ux.md#3-wireframes)                           |
| `src/page-skeleton.mmd`     | `png/page-skeleton.png`     | [Phase 3](../03-wireframes-and-ux.md#4-component-tree)                       |
| `src/color-palette.mmd`     | `png/color-palette.png`     | [Phase 4](../04-ui-design-system.md#1-colour)                                |
| `src/motion-decisions.mmd`  | `png/motion-decisions.png`  | [Phase 4](../04-ui-design-system.md#6-motion)                                |
| `src/responsive-ladder.mmd` | `png/responsive-ladder.png` | [Phase 3](../03-wireframes-and-ux.md#6-responsive-behaviour)                 |
| `src/seo-outputs.mmd`       | `png/seo-outputs.png`       | [Phase 6](../06-testing-deployment-maintenance.md#5-seo-and-crawlers)        |
| `src/test-coverage.mmd`     | `png/test-coverage.png`     | [Phase 6](../06-testing-deployment-maintenance.md#1-verification-status)     |
