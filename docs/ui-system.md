# UI System — Storyteller Atlas

## 1. Philosophy
Calm, legible, content-first. The writer's words and world are the focus; the
chrome recedes. We build distinctive interfaces, not generic dashboards — but
distinctiveness comes from typography, spacing, and restraint, not decoration.

## 2. Foundations
- **Framework:** Next.js App Router + React Server Components.
- **Primitives:** shadcn/ui. Compose them; do not fork them. If a primitive is
  missing a variant, add the variant — don't reinvent the component.
- **Styling:** Tailwind, utility-first. Design tokens come from the Tailwind
  theme + shadcn CSS variables, never ad-hoc hex values in JSX.

## 3. Mobile-first rule
Design the smallest viewport first; layer complexity upward.
```
base styles  -> phone (default, no prefix)
sm:          -> large phone / small tablet
md:          -> tablet
lg:          -> desktop
xl:          -> wide desktop
```
If a layout only works at `lg:`, it is not done.

## 4. Layout
- **App shell:** persistent left sidebar (workspace + primary nav) and a main
  canvas. On phones the sidebar becomes a bottom nav / slide-over.
- **Detail pages:** single readable column (max-width constrained) so long lore
  stays legible.
- **Map & timeline:** full-bleed canvas with floating controls.

## 5. Component inventory (initial)
| Component           | Role                                              |
|---------------------|---------------------------------------------------|
| `WorkspaceSwitcher` | Switch between projects.                          |
| `EntityCard`        | Compact summary of an entity in lists/grids.      |
| `EntityForm`        | Create/edit an entity (shared + type fields).     |
| `RelationshipEdge`  | Visual + label for a typed link on the map.       |
| `TimelineRow`       | One event on the chronology.                      |
| `SearchBar`         | Global canon search, keyboard-first.              |
| `EmptyState`        | Friendly first-run prompts (no dead screens).     |

## 6. Typography & spacing
- One type scale from the Tailwind theme; headings step predictably.
- Generous line-height for body/lore text; tighter for dense lists.
- Spacing on a consistent scale (Tailwind's 4px base). No magic margins.

## 7. Color & theming
- Light and dark themes via shadcn CSS variables.
- **Daltonized-friendly palette** — color is never the *only* signal. Pair color
  with icon, label, or shape (e.g. relationship types get an icon, not just a hue).
- Sufficient contrast (WCAG AA minimum) for text and interactive elements.

## 8. Accessibility (baseline, not optional)
- Semantic HTML first; ARIA only to fill genuine gaps.
- Every interactive element is keyboard reachable with a visible focus ring.
- Forms have labels; errors are announced, not just colored red.
- Respect `prefers-reduced-motion` for the graph and transitions.

## 9. Interaction principles
- Optimistic where safe, honest where it matters (don't fake a save that failed).
- Empty states teach the next action.
- Destructive actions confirm and are reversible where feasible.

## 10. Do / Don't
**Do**
- Reuse shadcn primitives and the token system.
- Keep components presentational; fetch data in Server Components.
- Test the real interaction with Playwright.

**Don't**
- Add a UI dependency without approval.
- Build a component "we'll probably need" — wait for the second real use.
- Ship a screen that only works on desktop.
