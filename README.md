# 🗺️ Storyteller Atlas

> _A story for every town._

[![CI](https://github.com/classthandstrategies-ai/storyteller-atlas/actions/workflows/ci.yml/badge.svg)](https://github.com/classthandstrategies-ai/storyteller-atlas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Backend-Supabase-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Deploy with Vercel](https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fclassthandstrategies-ai%2Fstoryteller-atlas&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY&envDescription=Supabase%20project%20URL%20and%20anon%20key&envLink=https%3A%2F%2Fgithub.com%2Fclassthandstrategies-ai%2Fstoryteller-atlas%23environment-variables)

Storyteller Atlas is an open-source, not-for-profit heritage preservation
platform for India. Every story is pinned to a real town on an interactive
map, tagged as either **Documented History** (📜) or **Living Legend** (✨) —
so a reader always knows whether they're looking at a verifiable record or
oral tradition, never a blend of the two.

---

## 📸 Screenshot

![Storyteller Atlas — home page](docs/screenshot.png)

---

## 🔗 Live Demo

Not deployed yet. Use the **Deploy with Vercel** badge above (or the
[Deployment](#️-deployment) section below) to spin up your own instance in a
few minutes.

---

## ✨ Features

**Explore & read**

- **Story Map** — an interactive Leaflet map (`/map`) with filters by era,
  category, and narrative type, plus a **Chronoscape** timeline scrubber that
  animates stories onto the map era by era (Ancient → Present).
- **Documented History vs. Living Legend** — every story carries an explicit
  `story_type`. The two are never conflated in copy, UI, or scoring.
- **Truth Ledger (provenance scoring)** — documented stories get a calibrated
  confidence score built from source count, community verification votes,
  curator features, and auto-corroboration from other stories in the archive.
  Legends are deliberately **not** scored as weak facts — they get an
  explicit "oral tradition" framing instead.
- **Connected Stories** — cross-town narrative threads, computed from a
  shared dynasty, tag, or era/category, so a single article surfaces its
  place in a wider web of history.
- **Elder Voices & Oral Histories** — dedicated records for local elders and
  the oral histories they carry, so they're documented before they're lost.
- **GPS Walking Tours** — waypoint-by-waypoint heritage walks per town, with
  reviews and progress tracking.
- **Seasonal theming** — the site's color theme auto-follows the traditional
  Hindu *ritu* (season) for the current date, unless a visitor picks one
  manually.

**Contribute & compete**

- **Community Contributions** — sign up, then add towns, stories, elders, or
  walking tours from `/contribute`; verify or correct existing stories.
- **Gamified Reputation** — a heritage-score engine and progressive roles
  (Explorer → Storyteller → Curator → Guardian), plus badges, challenges, and
  a leaderboard.

**Admin**

- **Data Engine** — a Wikipedia import wizard (`/admin/data-engine`) for
  admins to bulk-draft town and story content, gated behind
  `profiles.is_admin`.
- **Moderation dashboards** — story/town/user management, correction review,
  and growth analytics.

**Grounding for AI clients**

- **Ground-Truth API** (`GET /api/ground-truth`) — a public, cited JSON API.
  For a given story or town it returns the epistemic class (documented vs.
  legend), a calibrated confidence, citations, cross-town connections, and a
  `grounding_note` explaining how the claim may be used.
- **Ground-Truth MCP server** (`mcp/`) — a dependency-free
  [Model Context Protocol](https://modelcontextprotocol.io) server, so any
  MCP-capable AI client (Claude Desktop, IDEs, agents) can query the same
  cited heritage graph via `lookup_ground_truth` and `heritage_service_info`
  tools. See [`mcp/README.md`](./mcp/README.md) for setup and the wire
  protocol.

---

## 🧱 Tech Stack

| Layer           | Technology                                          |
| --------------- | ---------------------------------------------------- |
| Framework       | [Next.js 14](https://nextjs.org) (App Router)        |
| Language        | TypeScript                                            |
| Database / Auth | [Supabase](https://supabase.com) (`@supabase/ssr`)    |
| Styling         | [Tailwind CSS](https://tailwindcss.com) v3            |
| Maps            | [Leaflet](https://leafletjs.com) + react-leaflet v4    |
| Data fetching   | [TanStack Query](https://tanstack.com/query) v5        |
| Forms           | react-hook-form + [zod](https://zod.dev)               |
| Charts (admin)  | [Recharts](https://recharts.org)                       |
| UI primitives   | [Radix UI](https://www.radix-ui.com) + shadcn-style components |
| Icons           | [lucide-react](https://lucide.dev)                     |
| Testing         | [Vitest](https://vitest.dev)                            |
| Tooling         | ESLint, Prettier                                        |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 18.17+** (CI runs on Node 20)
- **npm** (comes with Node)
- A free [Supabase](https://supabase.com) project

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/classthandstrategies-ai/storyteller-atlas.git
cd storyteller-atlas

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase credentials (see below)

# 4. Apply the database schema
# In the Supabase SQL Editor, run the files in supabase/ in order:
#   schema.sql → seed_expansion.sql → seed_expansion_extras.sql
#   → seed_factual.sql → seed_factual_2.sql → seed_factual_3.sql
# (schema.sql is required; the seed_* files are optional sample heritage data.)

# 5. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase project values
(found under **Project Settings → API** in the Supabase dashboard):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

> ⚠️ **Security:** Only the **anon** (public) key belongs here. Never commit
> a Supabase service/secret key, and never place one in client-reachable
> code — `.env.local` is git-ignored by default.

---

## 📖 Usage

- **Explore** — Visit `/map` to browse stories geographically, or `/explore`
  to browse by category, era, dynasty, or tag.
- **Read** — Open any story for a focused reading view; documented stories
  cite their sources, legends are clearly marked as oral tradition.
- **Contribute** — Sign up, then head to `/contribute` to add a town, submit
  a story, document an elder, or create a walking tour. Contributions earn
  heritage points.
- **Verify** — Help fact-check community submissions to raise their
  credibility score.
- **Admin** — Users with `profiles.is_admin = true` get an admin area
  (`/admin`) for moderation, analytics, and the Wikipedia Data Engine.
- **Query as an AI client** — Hit `GET /api/ground-truth?story=<slug>` (or
  `?town=<slug>`) for a cited JSON record, or run the MCP server in `mcp/`
  to query the same data as MCP tools.

---

## 📂 Project Structure

```
.
├── src/
│   ├── app/
│   │   ├── (app)/          # Public site (wrapped with Navbar + Footer)
│   │   ├── admin/          # Admin area (requires is_admin = true)
│   │   ├── api/            # Route handlers (extract, ground-truth, …)
│   │   └── auth/           # Login + signup
│   ├── components/
│   │   ├── map/ + maps/    # Leaflet map (dynamically imported, ssr: false)
│   │   └── ui/             # Radix-based primitives (Button, Card, Badge, …)
│   ├── hooks/              # useAuth, useStories (react-query)
│   ├── lib/
│   │   ├── supabase/       # server.ts, client.ts, middleware.ts
│   │   ├── theme.ts        # Enums: Era, Category, StoryType, ReactionType
│   │   ├── utils.ts        # cn() + shared helpers
│   │   └── *.test.ts       # Vitest unit tests for pure logic
│   ├── server/actions/     # Server actions (stories, towns, elders, tours…)
│   └── types/              # database.ts (Supabase-generated, partial)
├── supabase/               # schema.sql + seed data
├── docs/                   # Architecture, database, product spec, roadmap, UI
├── mcp/                    # Ground-Truth MCP server (optional, AI-grounding)
└── .github/workflows/      # CI pipeline
```

For deeper detail, see the [`docs/`](./docs) folder
([architecture](./docs/architecture.md),
[database](./docs/database.md),
[product spec](./docs/product-spec.md),
[roadmap](./docs/roadmap.md),
[UI system](./docs/ui-system.md)).

---

## 🛠️ Available Scripts

```bash
npm run dev           # Start the development server
npm run build         # Production build
npm run start         # Serve the production build
npm run lint          # ESLint (next/core-web-vitals + next/typescript)
npm run typecheck     # TypeScript type checking (tsc --noEmit)
npm run format        # Format the codebase with Prettier
npm run format:check  # Verify formatting (used in CI)
npm run test          # Run the Vitest unit tests
npm run mcp           # Start the Ground-Truth MCP server (stdio transport)
npm run mcp:test      # Run the MCP handshake test client (initialize → tools/call)
```

---

## ✅ Testing

[Vitest](https://vitest.dev) unit tests cover the pure business logic in
`src/lib/` — provenance scoring, corroboration and connections ranking,
heritage-score calculation, theming, and the seasonal `ritu` mapping.

```bash
npm run test
```

CI (`.github/workflows/ci.yml`) runs `format:check` → `lint` → `typecheck` →
`build` on every push and pull request to `main`/`master`. The Vitest suite
is not currently wired into that pipeline, so run `npm run test` locally
before opening a PR.

---

## ☁️ Deployment

This project is set up for **[Vercel](https://vercel.com)** (the platform
built by the makers of Next.js). The included [`vercel.json`](./vercel.json)
declares the framework preset, build command (`next build`), and install
command — Next.js on Vercel runs as a serverless/edge deployment, so there's
no static `outputDirectory` to configure.

### One-click deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fclassthandstrategies-ai%2Fstoryteller-atlas&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY&envDescription=Supabase%20project%20URL%20and%20anon%20key&envLink=https%3A%2F%2Fgithub.com%2Fclassthandstrategies-ai%2Fstoryteller-atlas%23environment-variables)

When deploying, set the two environment variables
(`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in your
Vercel project settings. The default build command and output are correct
out of the box.

---

## 🤝 Contributing

Contributions are warmly welcome — whether that's code, documentation, or
heritage data itself. Please read **[CONTRIBUTING.md](./CONTRIBUTING.md)**
for how to file issues, our branch-naming convention, and the PR process.

Please keep the spirit of the project in mind: this is about preserving real
heritage with honesty, not just shipping code.

Found a security issue? Please see **[SECURITY.md](./SECURITY.md)** — report
it privately rather than opening a public issue.

---

## 🎨 Design System

The brand palette uses a **teal-primary** scheme with saffron CTAs, drawing
from Indian heritage aesthetics. Full token reference lives in
[`docs/ui-system.md`](./docs/ui-system.md).

| Token                  | Usage                       |
| ---------------------- | --------------------------- |
| `teal-700` (`#0B4F4F`) | Primary brand, headers, nav |
| `saffron-500`          | CTAs, highlights            |
| `gold-*`               | Decorative accents          |
| `DM Serif Display`     | Headings (`font-serif`)     |
| `DM Sans`              | Body (`font-sans`)          |

---

## 📜 License

Licensed under the [MIT License](./LICENSE). Open-source and not-for-profit.

---

## 🙏 Credits & Acknowledgments

- **Map data & tiles** — © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
- **Maps rendering** — [Leaflet](https://leafletjs.com) + [react-leaflet](https://react-leaflet.js.org).
- **Backend & auth** — [Supabase](https://supabase.com).
- **Framework** — [Next.js](https://nextjs.org) by Vercel.
- **UI** — [Radix UI](https://www.radix-ui.com), [shadcn/ui](https://ui.shadcn.com) patterns, [lucide-react](https://lucide.dev) icons.
- **Heritage data** — Seed content is compiled from public sources (UNESCO, ASI, district gazetteers, and published scholarship), with documented stories cited and legends clearly framed as oral/literary tradition.
- **The communities and elders** whose stories make this Atlas worth building.

---

## Author

Built by [Geetesh Parashar](https://github.com/classthandstrategies-ai), a
student at VIT Bhopal.

<p align="center"><em>Made with ❤️ for India's stories.</em></p>
