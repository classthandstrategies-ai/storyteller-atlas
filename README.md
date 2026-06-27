# 🗺️ Storyteller Atlas

> _Every town has a story. Help us tell India's._

[![CI](https://github.com/classthandstrategies-ai/storyteller-atlas/actions/workflows/ci.yml/badge.svg)](https://github.com/classthandstrategies-ai/storyteller-atlas/actions/workflows/ci.yml)
[![Deploy with Vercel](https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fclassthandstrategies-ai%2Fstoryteller-atlas&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY&envDescription=Supabase%20project%20URL%20and%20anon%20key&envLink=https%3A%2F%2Fgithub.com%2Fclassthandstrategies-ai%2Fstoryteller-atlas%23environment-variables)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)

Storyteller Atlas is an open-source, not-for-profit heritage preservation
platform for India. Stories are pinned to real towns on an interactive map,
with two narrative modes — **Documented History** (📜) and **Living Legend**
(✨) — so readers always know whether they're reading a verified record or oral
tradition passed down through generations.

---

## 📸 Screenshot

<!--
  TODO: Add a screenshot or short GIF of the app here.
  Recommended: capture the home page or the story map, save it to
  `docs/screenshot.png` (or a .gif), and reference it below:

  ![Storyteller Atlas — story map](docs/screenshot.png)
-->

_Add a screenshot or GIF here — see the comment in this section for where to drop the file._

---

## 🔗 Live Demo

<!-- TODO: Replace with your deployed URL once live (e.g. https://storyteller-atlas.vercel.app) -->

**[View the live demo →](#)** _(deployment link — add once deployed)_

---

## ✨ Features

- **Story Map** — Browse stories geographically on an interactive Leaflet map; filter by era, category, or narrative type.
- **Two Narrative Modes** — Documented History (primary sources, verifiable) vs. Living Legend (oral tradition, community memory). The line between fact and folklore is never blurred.
- **Elder Voices** — Document stories from local elders before they're lost to time.
- **GPS Walking Tours** — Follow waypoint-by-waypoint heritage walks through towns.
- **Community Contributions** — Submit stories, verify existing ones, and earn heritage points.
- **Gamified Reputation** — Roles (Explorer → Storyteller → Curator → Guardian) and a heritage score reward meaningful contributions.
- **Admin Data Engine** — A Wikipedia import wizard for seeding town histories at scale.

---

## 🧱 Tech Stack

| Layer            | Technology                                    |
| ---------------- | --------------------------------------------- |
| Framework        | [Next.js 14](https://nextjs.org) (App Router) |
| Language         | TypeScript                                    |
| Database / Auth  | [Supabase](https://supabase.com) (`@supabase/ssr`) |
| Styling          | [Tailwind CSS](https://tailwindcss.com) v3    |
| Maps             | [Leaflet](https://leafletjs.com) + react-leaflet v4 |
| Data fetching    | [TanStack Query](https://tanstack.com/query) v5 |
| Forms            | react-hook-form + [zod](https://zod.dev)      |
| Charts (admin)   | [Recharts](https://recharts.org)              |
| UI primitives    | [Radix UI](https://www.radix-ui.com) + shadcn-style components |
| Icons            | [lucide-react](https://lucide.dev)            |
| Tooling          | ESLint, Prettier, Vitest                      |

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

> ⚠️ **Security:** Only the **anon** (public) key belongs here. Never commit a
> Supabase service/secret key — it must never reach client-side code.
> `.env.local` is git-ignored by default.

---

## 📖 Usage

- **Explore** — Visit `/map` to browse stories geographically, or `/explore` to
  browse by category, era, dynasty, or tag.
- **Read** — Open any story to read it in a focused reading view; documented
  stories cite sources, legends are clearly marked as oral tradition.
- **Contribute** — Sign up, then head to `/contribute` to add a town, submit a
  story, document an elder, or create a walking tour. Contributions earn
  heritage points.
- **Verify** — Help fact-check community submissions to raise their credibility.
- **Admin** — Users with `profiles.is_admin = true` get an admin area (`/admin`)
  for moderation, analytics, and the Wikipedia Data Engine.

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
├── mcp/                    # Ground-truth MCP server (data-tooling, optional)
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
```

---

## ☁️ Deployment

This project is optimized for **[Vercel](https://vercel.com)** (the platform
built by the makers of Next.js). The included [`vercel.json`](./vercel.json)
declares the framework preset, build command (`next build`), and install
command — no static `outputDirectory` override, since Next.js on Vercel runs as
a serverless/edge deployment.

### One-click deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fclassthandstrategies-ai%2Fstoryteller-atlas&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY&envDescription=Supabase%20project%20URL%20and%20anon%20key&envLink=https%3A%2F%2Fgithub.com%2Fclassthandstrategies-ai%2Fstoryteller-atlas%23environment-variables)

When deploying, set the two environment variables (`NEXT_PUBLIC_SUPABASE_URL`
and `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in your Vercel project settings. The
default build command and output are correct out of the box.

---

## 🤝 Contributing

Contributions are warmly welcome — whether that's code, documentation, or
heritage data itself. Please read **[CONTRIBUTING.md](./CONTRIBUTING.md)** for
how to file issues, our branch-naming convention, and the PR process.

Please keep the spirit of the project in mind: this is about preserving real
heritage with honesty, not just shipping code.

Found a security issue? Please see **[SECURITY.md](./SECURITY.md)** — report it
privately rather than opening a public issue.

---

## 🎨 Design System

The brand palette uses a **teal-primary** scheme with saffron CTAs, drawing from
Indian heritage aesthetics. Full token reference lives in
[`docs/ui-system.md`](./docs/ui-system.md).

| Token                  | Usage                          |
| ---------------------- | ------------------------------ |
| `teal-700` (`#0B4F4F`) | Primary brand, headers, nav    |
| `saffron-500`          | CTAs, highlights               |
| `gold-*`               | Decorative accents             |
| `DM Serif Display`     | Headings (`font-serif`)        |
| `DM Sans`              | Body (`font-sans`)             |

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

<p align="center"><em>Made with ❤️ for India's stories.</em></p>
