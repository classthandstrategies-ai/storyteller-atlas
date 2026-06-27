# Roadmap — Storyteller Atlas

Delivery is phased. Each phase ends with passing Playwright tests and a working,
demoable slice. We do not start a phase before the prior one is green.

## Phase 0 — Foundations
- [ ] Next.js App Router + TypeScript (strict) project.
- [ ] Tailwind + shadcn/ui baseline, light/dark tokens.
- [ ] Supabase project: Auth wired, `profiles` + `projects` tables with RLS.
- [ ] `lib/supabase` (server + browser clients) and `lib/data` seam.
- [ ] Playwright harness + first smoke test (sign in -> see empty workspace).

**Exit:** a signed-in user lands on an empty, RLS-protected workspace.

## Phase 1 — Core canon
- [ ] Workspaces: create and switch projects.
- [ ] Entity CRUD for all six types (shared form + type-specific `details`).
- [ ] Entity detail view.
- [ ] Global full-text search (name + summary).

**Exit:** a writer can build a project of entities and find any of them fast.

## Phase 2 — Relationships & views
- [ ] Typed relationships between entities (create, edit, delete).
- [ ] Map view: force-directed graph of entities + edges (lazy-loaded).
- [ ] Timeline view of events.

**Exit:** the canon is navigable as a web and as a chronology, not just lists.

## Phase 3 — Polish
- [ ] Daltonized theming pass (color never the only signal).
- [ ] Mobile layout pass across all primary screens.
- [ ] Export (Markdown / JSON) — order TBD per product-spec open questions.
- [ ] Empty states and onboarding nudges.

**Exit:** the app feels finished on a phone and a laptop.

## Phase 4 — Later (explicitly out of v1)
- [ ] Canon edit history / versioning.
- [ ] Collaboration (multi-user projects).
- [ ] Custom in-world calendars for timelines.

## Working agreement
Every feature follows the loop from CLAUDE.md:

> Requirements -> Plan -> Approval -> Build -> Playwright test -> Verify -> Done.

No untested features. No file over 400 lines. No new dependency without
approval. When a choice is unclear, ask before building.
