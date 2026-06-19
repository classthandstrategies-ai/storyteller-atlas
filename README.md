# 🗺️ Storyteller Atlas

> *Every town has a story. Help us tell India's.*

Storyteller Atlas is an open-source, not-for-profit heritage preservation platform for India. Stories are pinned to real towns on an interactive map, with two narrative modes — **Documented History** (📜) and **Living Legend** (✨) — so readers always know whether they're reading a verified record or oral tradition passed down through generations.

---

## What It Does

- **Story Map** — Browse stories geographically on an interactive Leaflet map; filter by era, category, or narrative type
- **Two Narrative Modes** — Documented History (primary sources, verifiable) vs. Living Legend (oral tradition, community memory)
- **Elder Voices** — Document stories from local elders before they're lost
- **GPS Walking Tours** — Follow waypoint-by-waypoint heritage walks through towns
- **Community Contributions** — Submit stories, verify existing ones, earn heritage points
- **Admin Data Engine** — Wikipedia import wizard for seeding town histories at scale

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database / Auth | Supabase (`@supabase/ssr`) |
| Styling | Tailwind CSS v3 |
| Maps | Leaflet + react-leaflet v4 |
| State | @tanstack/react-query v5 |
| Forms | react-hook-form + zod |
| Charts | Recharts (admin) |
| UI Primitives | Radix UI + shadcn-style components |

---

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project

### Setup

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/storyteller-atlas.git
cd storyteller-atlas

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your Supabase credentials

# 4. Apply the database schema
# Run supabase/schema.sql against your Supabase project

# 5. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Only the **anon** key is needed — never add a service/secret key.

---

## Project Structure

```
src/
├── app/
│   ├── (app)/          # Public site (Navbar + Footer)
│   ├── admin/          # Admin area (requires is_admin = true)
│   └── auth/           # Login + signup
├── components/
│   ├── map/            # Leaflet map (dynamically imported, ssr: false)
│   └── ui/             # Radix-based primitives (Button, Dialog, etc.)
├── hooks/              # useAuth, useStories (react-query)
├── lib/
│   ├── supabase/       # server.ts, client.ts, middleware.ts
│   ├── theme.ts        # Enums: Era, Category, StoryType, ReactionType
│   └── utils.ts        # cn() helper
├── server/actions/     # Server actions (stories, towns, elders, tours…)
└── types/              # database.ts (generated, partial)
supabase/
└── schema.sql          # Full database schema
```

---

## Commands

```bash
npm run dev    # Development server
npm run build  # Production build
npm run start  # Serve production build
npm run lint   # ESLint (next/core-web-vitals + next/typescript)
```

---

## Contributing

This is a community project, built from the heart. Contributions are welcome:

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/your-idea`)
3. Commit your changes
4. Open a Pull Request

Please keep the spirit of the project in mind — this is about preserving real heritage, not just shipping code.

---

## Design System

The brand palette uses a **teal-primary** scheme with saffron CTAs, drawing from Indian heritage aesthetics.

| Token | Usage |
|---|---|
| `teal-700` (#0B4F4F) | Primary brand, headers |
| `saffron-500` | CTAs, highlights |
| `gold-*` | Accents |
| `DM Serif Display` | Headings (`font-serif`) |
| `DM Sans` | Body (`font-sans`) |

---

## License

This project is open-source and not-for-profit. Made with ❤️ for India's stories.
