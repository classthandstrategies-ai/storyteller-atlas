# Security Policy

## Reporting a vulnerability

If you discover a security vulnerability in Storyteller Atlas, please **do not
open a public issue**. Instead, report it privately via
[GitHub Security Advisories](https://github.com/classthandstrategies-ai/storyteller-atlas/security/advisories/new)
(Security → Report a vulnerability) so it can be addressed before disclosure.

Please include reproduction steps and the affected version/commit. We aim to
acknowledge reports within a few days.

## Secrets

Only the Supabase **anon** (public) key is used client-side, via the
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` variables. The
anon key is designed to be publishable. **Never** commit a Supabase
service/secret key or place one in client-reachable code — `.env.local` is
git-ignored and only `.env.example` (placeholders) is tracked.

## Known dependency advisories

`npm audit` currently reports advisories whose only fix is a **major** version
bump (`next@16`), which is a breaking change deferred until it can be tested
properly. Their real-world impact on this project is limited:

| Advisory | Notes |
| --- | --- |
| Next.js Image Optimizer `remotePatterns` DoS | Not applicable — this app does not use `next/image`/the Image Optimizer (avatars/content render via plain `<img>`). |
| Next.js RSC DoS / rewrite request smuggling | Mitigated on Vercel (the recommended deploy target), which patches these at the platform edge. |
| `glob` CLI command injection (`-c/--cmd`) | Transitive dev dependency; the vulnerable glob CLI is never invoked by this project. |
| PostCSS `</style>` XSS | Transitive, build-time only; not reachable at runtime. |

**Recommended follow-up:** schedule a `next@16` upgrade (and the accompanying
`eslint-config-next@16` bump) as a dedicated, tested change. Track current
status with `npm audit`.
