# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

**Storyteller Atlas** is an open-source, not-for-profit Next.js 14 + Supabase heritage preservation platform for India. Every story is pinned to a real town. Two narrative modes: **Documented History** (📜) vs **Living Legend** (✨). Community-driven: contribute stories, document elders, create GPS walking tours, earn heritage points.

## Commands

```bash
npm run dev           # Next.js dev server (http://localhost:3000)
npm run build         # Production build
npm run start         # Serve production build
npm run lint          # next lint (eslint: next/core-web-vitals + next/typescript)
npm run typecheck     # tsc --noEmit
npm run format        # Prettier write
npm run format:check  # Prettier check (used in CI)
npm run test          # Vitest unit tests (pure logic in src/lib/*.test.ts)
```

Tests are Vitest unit tests covering the pure logic in `src/lib/` (theme, ritu,
provenance, scoring, ranking). CI (`.github/workflows/ci.yml`) runs
format:check → lint → typecheck → build on every push and PR.

## Stack

Next.js 14 App Router · Supabase (`@supabase/ssr` v0.5) for DB/auth · Tailwind v3 · @tanstack/react-query v5 · Leaflet + react-leaflet v4 (maps) · Recharts (admin) · react-hook-form + zod · react-markdown · sonner (toasts) · lucide-react. Import alias: `@/*` → `./src/*`.

## Architecture

**Route groups (`src/app/`):**
- `(app)/` — public site, wrapped in a layout with Navbar + Footer.
- `admin/` — protected area (requires `profiles.is_admin = true`), separate layout with `AdminSidebar`. Includes a Wikipedia import wizard at `admin/data-engine`.
- `auth/` — login + signup.

**Data layer:** Server-side mutations live in `src/server/actions/*.ts` (stories, towns, elders, tours, community, gamification, geo, search, extraction). Client reads often go through hooks in `src/hooks/` (`useAuth`, `useStories`) over react-query.

**Supabase clients (`src/lib/supabase/`):** `server.ts` (`createServerSupabase`), `client.ts` (browser), `middleware.ts` (session refresh). Root `src/middleware.ts` calls `updateSession` to keep the session fresh on every request.

**Theme system (`src/lib/theme.ts`):** Central source of truth for domain enums and their display metadata — `eraMeta`, `categoryMeta`, `storyTypeMeta`, `reactions`, and roles. Types: `Era` (7 values), `StoryType` (`documented`|`legend`), `Category` (10 values), `ReactionType` (`diya`|`temple`|`sword`|`scroll`|`namaste`, used by `story_reactions`), `AppRole` (`explorer`|`storyteller`|`curator`|`guardian`). Reuse these rather than hardcoding labels/colors. Note: the `colors` object here only defines `saffron`/`maroon`/`gold`/`ink` — the `teal` scale lives solely in `tailwind.config.ts`.

**UI primitives (`src/components/ui/`):** shadcn-style components built on Radix (`@radix-ui/*`) + `class-variance-authority`, merged via `cn()` (`tailwind-merge` + `clsx`) in `src/lib/utils.ts`. Reuse these primitives instead of hand-rolling buttons/inputs/dialogs.

**Database:** Key tables are `stories`, `towns`, `profiles`, `elders`, `walking_tours`, `story_reactions`, `story_verifications`, `story_tags`, `challenges`, `notifications`. Reference schema in `supabase/schema.sql`. Note: tables may not yet exist in the live Supabase project, in which case the UI renders empty/zero states.

## Critical Conventions

- **`createServerSupabase()` is async — always `await` it.** Forgetting the await causes runtime errors.
- **DB types are incomplete.** `src/types/database.ts` is generated but partial. Cast queries as `(supabase as any).from(...)`, and server action files use `// @ts-nocheck` at the top. This is intentional. The permanent fix is regenerating types via the Supabase CLI.
- **Map components must be dynamically imported with `ssr: false`** — Leaflet breaks under SSR: `dynamic(() => import("@/components/map/MapClient"), { ssr: false })`.
- **Fonts** (DM Serif Display / DM Sans / DM Mono) are imported via `@import` in `src/app/globals.css` — do **not** add `<link>` tags.
- **Server actions** pattern: `"use server"`, mutate via Supabase, then `revalidatePath(...)`.

## Design System

Custom Tailwind scales are defined in `tailwind.config.ts` (`teal`, `saffron`, `gold`, `ink`, `maroon`); `src/lib/theme.ts` mirrors the `saffron`/`maroon`/`gold`/`ink` hex values for use in JS, but `teal` exists only in the Tailwind config. Primary brand is `teal-700` (`#0B4F4F`); CTAs use `saffron-500`. Tailwind class mapping: `font-serif` = DM Serif Display (headings), `font-sans` = DM Sans (body), `font-mono` = DM Mono.

Utility classes in `globals.css`: `.atlas-hero` (dark teal gradient for heroes + auth pages), `.parchment` (article body texture), `.legend-bg` (purple wash for Living Legend content).

**Migration note:** Some older `(app)` pages still use legacy `amber-*` / `bg-[#1A0F00]` styling and should be migrated to the teal palette when touched: replace `amber-*` → `teal-*`, dark inline backgrounds → `.atlas-hero` or `bg-teal-700`; `saffron-*` buttons stay.

## Pending Work

Outstanding tasks: migrating legacy `(app)` pages off `amber-*`/`bg-[#1A0F00]` styling to the teal palette; applying `supabase/schema.sql` to the live project (until then the UI renders empty/zero states); and regenerating `src/types/database.ts` via the Supabase CLI to remove the `// @ts-nocheck` workaround.

## Security

Only the Supabase **anon** key belongs in `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`). Never introduce a Supabase secret/service key into client-reachable code.
