# Contributing to Storyteller Atlas

First off — thank you. Storyteller Atlas is an open-source, not-for-profit
project to preserve India's hyperlocal heritage, and it only works because
people like you care enough to add a story, fix a bug, or document an elder's
memory before it's lost. Every contribution matters.

This guide explains how to get involved. Please also read our
[Community Guidelines](https://github.com/classthandstrategies-ai/storyteller-atlas)
in the app (`/guidelines`) — they cover the one rule we hold sacred:
**never let a legend pose as documented fact.**

---

## Ways to contribute

- **Stories & heritage data** — add or correct towns, stories, and oral
  histories through the app itself (`/contribute`). No code required.
- **Code** — fix bugs, improve accessibility, add features, write tests.
- **Docs** — improve this guide, the README, or the docs in [`/docs`](./docs).
- **Issues** — report bugs or propose ideas (see below).

---

## Reporting issues

Before opening an issue, please **search existing issues** to avoid duplicates.

When filing a **bug report**, include:

- What you expected to happen, and what actually happened
- Steps to reproduce (be specific)
- Your environment (OS, browser, Node version)
- Screenshots or console errors if relevant

When filing a **feature request**, describe the problem you're trying to solve,
not just the solution you have in mind — it helps us find the best approach
together.

Please keep the project's spirit in mind: this is about preserving real
heritage with honesty, not just shipping features.

---

## Development setup

```bash
# 1. Fork, then clone your fork
git clone https://github.com/<your-username>/storyteller-atlas.git
cd storyteller-atlas

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env.local
# Edit .env.local with your Supabase URL + anon key (anon key only!)

# 4. Run the dev server
npm run dev
```

See the [README](./README.md) for the full setup, including applying the
Supabase schema.

---

## Branch naming convention

Create a branch off `main` using the pattern `type/short-description`:

| Type        | Use for                              | Example                          |
| ----------- | ------------------------------------ | -------------------------------- |
| `feature/`  | New functionality                    | `feature/elder-audio-upload`     |
| `fix/`      | Bug fixes                            | `fix/map-marker-overflow`        |
| `docs/`     | Documentation only                   | `docs/clarify-env-setup`         |
| `refactor/` | Code changes that don't alter behavior | `refactor/extract-score-engine` |
| `chore/`    | Tooling, deps, config                | `chore/bump-next-14`             |

```bash
git checkout main
git pull
git checkout -b feature/your-idea
```

---

## Before you open a pull request

Run the same checks CI runs, so there are no surprises:

```bash
npm run format:check   # Prettier formatting
npm run lint           # ESLint (next/core-web-vitals + next/typescript)
npm run typecheck      # TypeScript
npm run build          # Production build must succeed
```

To auto-fix formatting: `npm run format`.

---

## Pull request process

1. **Keep PRs focused.** One logical change per PR is easier to review than a
   sprawling one.
2. **Write a clear description.** Explain _what_ changed and _why_. Link any
   related issue (e.g. `Closes #123`).
3. **Match the existing style.** Reuse the UI primitives in
   `src/components/ui/` and the domain enums in `src/lib/theme.ts` rather than
   hardcoding labels, colors, or new buttons.
4. **Update docs** if you change behavior, env vars, or setup steps.
5. **Make sure CI is green.** PRs must pass the build/lint checks before merge.
6. A maintainer will review, possibly request changes, and merge. Be patient
   and kind — this is a volunteer-run project. 🙏

---

## Code conventions

A few project-specific rules worth knowing (see [`CLAUDE.md`](./CLAUDE.md) for
the full list):

- **`createServerSupabase()` is async — always `await` it.**
- **Map components must be dynamically imported with `{ ssr: false }`** —
  Leaflet breaks under server-side rendering.
- **Only the Supabase _anon_ key** belongs in client-reachable code. Never
  introduce a service/secret key.
- **Reuse `src/lib/theme.ts`** for eras, categories, and story types.

---

Made with ❤️ for India's stories. Welcome aboard.
