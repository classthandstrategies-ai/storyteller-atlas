# Storyteller Atlas — New Session Handoff

> Open-source, not-for-profit. Built from the heart to preserve India's hyperlocal heritage.

---

## What This Is

**Storyteller Atlas** is a Next.js 14 + Supabase heritage preservation platform for India.  
Every story is pinned to a real town. Two narrative modes: **Documented History** (📜) vs **Living Legend** (✨).  
Community-driven: contribute stories, document elders, create GPS walking tours, earn heritage points.

**Workspace folder:** `/Users/geetu/Claude/Projects/Storyteller Atlas/`  
**Run locally:** `cd "Storyteller Atlas" && npm install && npm run dev`

---

## Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 App Router |
| Database/Auth | Supabase (`@supabase/ssr` v0.5) |
| Styling | Tailwind CSS v3 + custom palette |
| Data fetching | @tanstack/react-query v5 |
| Maps | Leaflet + react-leaflet v4 (dynamic import, `ssr:false`) |
| Charts | Recharts (admin only) |
| Forms | react-hook-form + zod |
| Markdown | react-markdown |
| Notifications | sonner (Toaster) |
| Icons | lucide-react |

---

## Environment (.env.local — already present)

```
NEXT_PUBLIC_SUPABASE_URL=https://dsdmdjlpsxisrfdeevim.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **SECURITY:** A Supabase secret key was accidentally shared in an earlier session. It must NEVER be used or stored. Only the anon key belongs in `.env.local`.

---

## Design System (just applied — do not revert)

### Palette
| Token | Hex | Usage |
|-------|-----|-------|
| `teal-700` | `#0B4F4F` | Primary brand, nav, buttons |
| `teal-600` | `#0D6B6B` | Secondary teal |
| `teal-50` | `#E8F4F4` | Light teal wash |
| `saffron-500` | `#E8650A` | CTA buttons, accent |
| `gold-500` | `#C8920A` | Decorative highlights |
| `ink-900` | `#0F0C08` | Near-black text |
| `ink-100` | `#F7F3EC` | Warm background |
| `ink-50` | `#FDFAF5` | Card white |

### Fonts
- **Headings:** DM Serif Display (Google Fonts, imported in globals.css)
- **Body:** DM Sans
- **Mono/data:** DM Mono
- Tailwind classes: `font-serif`, `font-sans`, `font-mono`

### Utility classes (globals.css)
- `.atlas-hero` — `linear-gradient(135deg, #0B4F4F, #0D6B6B)` — used on hero sections and auth pages
- `.parchment` — subtle teal-lined paper texture for article bodies
- `.legend-bg` — purple wash for living legend content

### Color Tailwind config
Full scales defined in `tailwind.config.ts`: `teal`, `saffron`, `gold`, `ink`, `maroon`.

---

## Key Code Patterns

### Supabase server client (ALWAYS `await`)
```typescript
// src/lib/supabase/server.ts
export const createServerSupabase = async () => {
  const cookieStore = await cookies();
  return createServerClient<Database>(url, anonKey, { cookies: { ... } });
};

// Usage in server components / actions:
const supabase = await createServerSupabase();
```

### TypeScript workaround
DB types are incomplete. Use `(supabase as any)` for queries that hit TS errors, and `// @ts-nocheck` at the top of server action files.

### Server actions pattern
```typescript
// @ts-nocheck
"use server"
import { revalidatePath } from "next/cache"
import { createServerSupabase } from "@/lib/supabase/server"

export async function myAction(id: string) {
  const supabase = await createServerSupabase()
  await (supabase as any).from("table").update({...}).eq("id", id)
  revalidatePath("/path")
}
```

### Map components
Always dynamic import with `ssr: false`:
```typescript
const MapClient = dynamic(() => import("@/components/map/MapClient"), { ssr: false });
```

---

## File Tree (106 files total)

```
src/
├── app/
│   ├── layout.tsx                    # Root layout (ThemeProvider, QueryProvider, Toaster)
│   ├── globals.css                   # Design tokens + DM fonts import
│   ├── (app)/                        # Public-facing app (has Navbar + Footer)
│   │   ├── layout.tsx
│   │   ├── page.tsx                  # Home page — atlas-hero, teal design
│   │   ├── about/page.tsx
│   │   ├── challenges/page.tsx
│   │   ├── contribute/
│   │   │   ├── page.tsx              # Contribute hub
│   │   │   ├── town/page.tsx         # Add town form ✅ redesigned
│   │   │   ├── elder/page.tsx
│   │   │   ├── oral-history/page.tsx
│   │   │   └── tour/page.tsx
│   │   ├── discover/
│   │   │   ├── page.tsx
│   │   │   └── today/page.tsx
│   │   ├── elders/
│   │   │   ├── page.tsx
│   │   │   └── [elderId]/page.tsx
│   │   ├── explore/
│   │   │   ├── page.tsx
│   │   │   ├── category/[slug]/page.tsx
│   │   │   ├── dynasties/page.tsx
│   │   │   ├── dynasties/[id]/page.tsx
│   │   │   └── tags/page.tsx
│   │   ├── guidelines/page.tsx
│   │   ├── leaderboard/page.tsx
│   │   ├── map/page.tsx
│   │   ├── oral-histories/[id]/page.tsx
│   │   ├── privacy/page.tsx
│   │   ├── profile/
│   │   │   ├── page.tsx
│   │   │   ├── notifications/page.tsx
│   │   │   ├── settings/page.tsx
│   │   │   └── stories/page.tsx
│   │   ├── search/page.tsx
│   │   ├── stories/[slug]/page.tsx
│   │   ├── timeline/page.tsx
│   │   ├── tours/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx + active/
│   │   └── towns/
│   │       ├── page.tsx
│   │       └── [id]/page.tsx
│   ├── admin/                        # Protected — requires is_admin=true
│   │   ├── layout.tsx
│   │   ├── page.tsx                  # Dashboard with Recharts
│   │   ├── stories/page.tsx          # Queue: pending/published/featured/rejected
│   │   ├── users/page.tsx
│   │   ├── corrections/page.tsx
│   │   ├── towns/page.tsx
│   │   ├── data-engine/page.tsx      # Wikipedia import wizard
│   │   └── analytics/growth/page.tsx
│   └── auth/
│       ├── login/page.tsx            # ✅ redesigned (atlas-hero)
│       └── signup/page.tsx           # ✅ redesigned (atlas-hero)
├── components/
│   ├── admin/AdminSidebar.tsx        # ✅ redesigned (ink-900)
│   ├── auth/AuthProvider.tsx + ProtectedRoute.tsx
│   ├── badges/BadgeShowcase.tsx
│   ├── community/VerificationPanel.tsx
│   ├── layout/
│   │   ├── Navbar.tsx                # ✅ redesigned (dark teal)
│   │   ├── Footer.tsx                # ✅ redesigned (teal-700)
│   │   ├── QueryProvider.tsx
│   │   └── ThemeProvider.tsx
│   ├── map/
│   │   ├── LeafletMapInner.tsx
│   │   ├── MapClient.tsx
│   │   ├── MapFilterPanel.tsx
│   │   ├── MapLegend.tsx
│   │   └── MapStoryDrawer.tsx
│   ├── maps/TourRouteMap.tsx
│   ├── notifications/NotificationBell.tsx
│   ├── stories/StoryCard.tsx
│   └── ui/                           # 12 shadcn-style primitives
│       badge, button, card, input, label, separator,
│       skeleton, spinner, textarea, TagInput,
│       category-badge, era-badge, story-type-badge
├── hooks/
│   ├── useAuth.ts
│   └── useStories.ts
├── lib/
│   ├── supabase/client.ts + server.ts + middleware.ts
│   ├── theme.ts                      # eraMeta, categoryMeta, storyTypeMeta, etc.
│   └── utils.ts
├── middleware.ts                     # Supabase session refresh
├── server/actions/
│   ├── community.ts                  # @ts-nocheck — reactions, verifications
│   ├── elders.ts
│   ├── extraction.ts                 # Wikipedia import
│   ├── gamification.ts               # Heritage score
│   ├── geo.ts                        # Geo-fencing
│   ├── search.ts
│   ├── stories.ts                    # CRUD + approve/reject/feature (admin)
│   ├── tours.ts
│   └── towns.ts
└── types/database.ts                 # Supabase-generated types (incomplete — use `as any`)
```

---

## Database Tables (Supabase)

Key tables (all accessed via `(supabase as any).from(...)`):
- `stories` — `id, title, slug, summary, content, category, era, story_type, is_published, is_featured, status, author_id, town_id, header_image_url, view_count, created_at`
- `towns` — `id, name, slug, state, lat, lng, description, is_verified`
- `profiles` — `id, display_name, avatar_url, bio, is_admin, heritage_score, role`
- `elders` — oral history subjects
- `walking_tours` — GPS tours
- `story_reactions` — diya/temple/sword/scroll/namaste
- `story_verifications` — community fact-checking
- `story_tags`, `challenges`, `notifications`

---

## Theme / Era System (src/lib/theme.ts)

```typescript
export type Era = "ancient"|"classical"|"medieval"|"mughal"|"colonial"|"post_independence"|"timeless";
export type StoryType = "documented"|"legend";
export type Category = "temple_monument"|"battle_war"|"cultural_festival"|"trade_commerce"|
  "mythology_legend"|"colonial_era"|"freedom_struggle"|"natural_history"|"folk_tale"|"archaeological";
export type AppRole = "explorer"|"storyteller"|"curator"|"guardian";

// Each era has: label, period, color (hex), bg (hex)
eraMeta.ancient = { label:"Ancient", period:"Before 600 BCE", color:"#CD853F", bg:"#FFF8DC" }
// ... 7 eras total
```

---

## Pages That Still Use Old Amber Colors

These pages were built in earlier sessions and haven't been redesigned yet. They use `amber-*`, `bg-[#1A0F00]`, etc. You should update them to match the new teal design when working on them:

- `src/app/(app)/contribute/page.tsx` (hub page)
- `src/app/(app)/contribute/elder/page.tsx`
- `src/app/(app)/contribute/oral-history/page.tsx`
- `src/app/(app)/contribute/tour/page.tsx`
- `src/app/(app)/explore/page.tsx`
- `src/app/(app)/stories/[slug]/page.tsx`
- `src/app/(app)/profile/page.tsx`
- `src/app/(app)/leaderboard/page.tsx`
- `src/app/(app)/timeline/page.tsx`
- `src/app/(app)/map/page.tsx`
- All other `(app)` pages not listed as ✅ above

**Pattern to follow when updating:** Replace `amber-*` → `teal-*`, `bg-[#1A0F00]` → `atlas-hero` class or `bg-teal-700`, `saffron-600` (buttons) stays as-is, `font-serif` already maps to DM Serif Display.

---

## Heritage Data (seeded)

The live Supabase project **already has `schema.sql` applied** (the 7 base towns + 4 base stories are in the DB). Additional real heritage data is provided as additive, idempotent SQL — run in the Supabase SQL Editor in this order:

1. `supabase/schema.sql` — tables + system curator (id `…0001`, author of all seeded content)
2. `supabase/seed_expansion.sql` — 16 more states, ~88 real towns (accurate coords), 29 stories, 15 dynasties + town links, festivals, timeline events
3. `supabase/seed_expansion_extras.sql` — 19 more stories, 5 walking tours + stops, 6 elders + oral histories (elder/oral rows are flagged illustrative placeholders)
4. `supabase/seed_factual.sql` — 9 more states/UTs, ~22 NE/coastal/island towns, 18 stories, 4 dynasties, festivals, timeline
5. `supabase/seed_factual_2.sql` — **54 cited stories** (46 documented + 8 Living Legends) + 216 tags, giving a story to every previously empty marquee town: the UP Buddhist/Hindu cluster (Varanasi, Sarnath, Mathura, Ayodhya, Kushinagar, Prayagraj, Lucknow, Fatehpur Sikri), the Tamil Nadu temple cities (Kanchipuram, Chidambaram, Srirangam, Gangaikonda Cholapuram, Rameswaram, Kanyakumari, Thiruvananthapuram, Thrissur), Karnataka's Chalukya/Hoysala temples (Pattadakal, Aihole, Halebidu), Gujarat's Harappan + Sultanate sites (Dholavira, Lothal, Patan, Ahmedabad, Champaner), the Char Dham (Haridwar, Rishikesh, Kedarnath, Badrinath), Maharashtra (Mumbai, Pune, Raigad, Nashik, Aurangabad, Elephanta), Rajasthan (Pushkar, Mount Abu, Bikaner), Bihar (Patna, Rajgir, Vaishali), the hill stations (Shimla, Dharamshala), Majuli, Warangal, Amaravati, Orchha — plus Living Legends (Padmini of Chittor, Roopmati of Mandu, Jatayu at Lepakshi, Meenakshi of Madurai, the submerged Dwarka, the Mahabharata at Kurukshetra, Vikramaditya & the Vetala at Ujjain, the moon-god at Somnath). Built from adversarially-verified research briefs (UNESCO/ASI/Gazetteer/scholarship citations); legends framed as oral/literary tradition.

**Live DB note:** as of this session the live Supabase project has only `schema.sql` + `seed_expansion.sql` applied (95 towns, 52 stories). Apply files 3–5 in the SQL Editor to load the rest.

All three are safe to re-run: states/towns/stories/tours key off unique `code`/`slug` with `on conflict do nothing`; elders/oral-histories/festivals/timeline use `not exists` guards. Story `category`/`era` values are validated against `src/lib/theme.ts` enums.

**Data Engine fix:** `src/server/actions/extraction.ts` → `suggestStoryFromExtraction` now emits only valid `theme.ts` Category/Era values (was producing unknowns like `heritage_structure`/`maratha`) and is `async` (Server Action compliance). The previously-empty `src/app/api/extract/route.ts` is now implemented, so the admin Data Engine's "Wikipedia Import" step works.

## Pending Work

1. **Apply new teal design to all remaining `(app)` pages** — any page with `amber-*` or `bg-[#1A0F00]` inline styles
2. **Contribute hub page** (`/contribute/page.tsx`) — redesign with new palette
3. **Story detail page** (`/stories/[slug]/page.tsx`) — article reading experience
4. **`// @ts-nocheck` permanent fix** — run `npx supabase gen types typescript --project-id dsdmdjlpsxisrfdeevim > src/types/database.ts` with proper Supabase CLI auth
5. **Wire the Data Engine to actually insert** — the wizard currently previews extractions; hook `/api/extract` output into a story/town insert (admin-gated) to make community imports end-to-end

---

## Critical Notes for New Session

- **Always `await createServerSupabase()`** — it's async, forgetting the await causes runtime errors
- **No Google Fonts via `<link>` tags** — fonts are imported in `globals.css` via `@import url(...)`  
- **Map pages must use `dynamic(() => import(...), { ssr: false })`** — Leaflet breaks on SSR
- **Admin pages** all use `// @ts-nocheck` at top + `(supabase as any)` — this is intentional
- **`(app)` route group** = the public site with Navbar/Footer; `admin` = separate layout with AdminSidebar
- **Hero sections** use `.atlas-hero` CSS class (dark teal gradient defined in globals.css)
- **Project is open-source, not-for-profit** — keep this ethos in all decisions
