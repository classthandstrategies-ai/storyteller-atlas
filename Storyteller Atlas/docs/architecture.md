# Architecture — Storyteller Atlas

## 1. Stack at a glance
- **Frontend:** Next.js (App Router), React Server Components, TypeScript (strict).
- **Styling/UI:** Tailwind CSS, shadcn/ui primitives, mobile-first.
- **Backend:** Supabase — PostgreSQL, Auth, Storage.
- **Testing:** Playwright (end-to-end), run in CI on every PR.
- **Hosting:** Vercel (frontend), Supabase managed (data + auth).

## 2. System shape
```
                +-----------------------------+
                |        Browser (PWA)        |
                |  RSC payload + island JS    |
                +--------------+--------------+
                               |
                 HTTPS / RSC   |  Server Actions & Route Handlers
                               v
                +-----------------------------+
                |   Next.js App Router (edge/  |
                |   node) — Server Components  |
                +--------------+--------------+
                               |
                 supabase-js   |  (session-scoped, RLS-aware)
                               v
                +-----------------------------+
                |   Supabase: Auth + Postgres |
                |   Row Level Security on ALL  |
                |   tables                     |
                +-----------------------------+
```

## 3. Rendering strategy
- **Server Components by default.** They read data directly through a
  request-scoped Supabase client. No data fetching in the client unless the
  interaction demands it.
- **Client Components only at the interaction edge** — the graph canvas, drag
  handles, search-as-you-type. Keep them small and leaf-level.
- **Mutations** flow through Server Actions (preferred) or Route Handlers, never
  by exposing the service-role key to the browser.

## 4. Data access & security
- Every query runs under the **user's session**, so PostgreSQL RLS is the real
  authorization boundary — the UI is convenience, not security.
- The service-role key lives only in server-side environments (migrations,
  trusted jobs). It is never bundled into client code.
- New tables ship with RLS policies in the **same migration**. A table without a
  policy is a bug, not a TODO.

## 5. Module boundaries
```
app/                  # routes (App Router)
  (auth)/             # sign-in, callback
  (app)/              # authed shell: projects, entities, map, timeline
components/           # shadcn-based UI; presentational, no data fetching
lib/
  supabase/           # server & browser client factories
  data/               # typed query/mutation functions (the only DB callers)
  domain/             # pure types & helpers (no I/O)
tests/                # Playwright specs
supabase/migrations/  # SQL migrations (schema + RLS)
```
Rule: components never import from `lib/supabase` directly — they go through
`lib/data`. This keeps one auditable layer for every DB access.

## 6. State & caching
- Server-rendered data is the source of truth; rely on Next.js cache +
  `revalidatePath`/`revalidateTag` after mutations.
- Client state is local and ephemeral (form inputs, hover, graph viewport).
- No global client store in v1 — reach for one only when a real cross-screen
  need appears (no speculative abstractions).

## 7. Error handling
- Server boundaries return typed results; surface user-facing errors via
  route-level `error.tsx` and inline form errors.
- Log unexpected errors server-side; never leak DB/internal detail to the client.

## 8. Performance budget
- First load JS for the app shell kept lean (RSC does the heavy lifting).
- Graph view lazy-loaded — it is the only heavy client dependency.
- Search backed by a Postgres full-text index, not client-side filtering.

## 9. Constraints (from CLAUDE.md)
- No file > 400 lines — split by responsibility, not by guesswork.
- No new dependency without approval — justify weight and maintenance cost.
- No speculative abstraction — extract on the second real use, not the first.
