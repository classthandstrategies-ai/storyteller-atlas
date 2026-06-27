# Product Spec — Storyteller Atlas

## 1. One-liner
A canon-keeping workspace where writers map the characters, places, events, and
lore of a story — and see how every thread connects.

## 2. Problem
Long-form fiction collapses under its own continuity. Authors track canon in
scattered docs, spreadsheets, and memory. Contradictions creep in: a character
dies in chapter 9 and speaks in chapter 14; a city changes names between books.
There is no single source of truth and no way to *see* the web of relationships.

## 3. Goals
- Capture story **entities** (character, location, event, item, faction, lore).
- Link entities with **typed relationships** ("ally of", "located in", "killed by").
- Render canon as a **navigable map** and a **timeline**, not just a list.
- Make any fact findable in under three seconds via global search.
- Keep everything scoped to a **project** so one writer can hold many worlds.

## 4. Target users
| Persona            | Core need                                              |
|--------------------|--------------------------------------------------------|
| Novelist (series)  | Hold multi-book continuity without re-reading drafts.  |
| Game master (TTRPG)| Build a living world; surface lore mid-session fast.   |
| Screenwriter       | Track an ensemble cast and an interleaved timeline.    |

## 5. Core features (v1)
1. **Workspaces** — create/switch projects; each is an isolated canon.
2. **Entity CRUD** — six entity types with a shared shape + type-specific details.
3. **Relationships** — directed, typed edges between any two entities.
4. **Map view** — force-directed graph of entities and edges.
5. **Timeline view** — events ordered on an in-world chronology.
6. **Global search** — full-text across names and summaries.

## 6. User stories (v1)
- As a writer, I can create a project and add a character in under a minute.
- As a writer, I can link two characters as "rivals" and see that edge on the map.
- As a writer, I can place an event on the timeline and jump to its detail.
- As a writer, I can search "Vorin" and reach the right entity from any screen.
- As a writer, I never see another user's canon (enforced by RLS, not the UI).

## 7. Non-goals (v1)
- Real-time multi-user collaboration.
- AI-generated story content.
- Native mobile apps (the web app is mobile-first instead).
- Public sharing / publishing of worlds.

## 8. Success metrics
- Time-to-first-entity < 60s for a new user.
- A returning user can locate any known fact in < 3s (search-to-detail).
- Zero cross-tenant data leaks (verified by RLS tests).

## 9. Open questions
- Do we need canon **edit history / versioning** in v1 or v2?
- Export formats: Markdown, JSON, PDF — which ship first?
- How do in-world dates work for worlds with custom calendars?

> See architecture.md for how this is built and roadmap.md for the order.
