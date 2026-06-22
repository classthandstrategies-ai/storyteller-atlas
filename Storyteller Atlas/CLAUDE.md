# Storyteller Atlas Rules

Always use:
- executing-plans
- systematic-debugging
- verification-before-completion

Before coding:
1. Gather requirements.
2. Create a plan.
3. Explain architecture.
4. Wait for approval on major changes.

Frontend:
- Next.js App Router
- TypeScript strict
- Tailwind
- shadcn/ui
- Mobile-first

Backend:
- Supabase
- PostgreSQL
- RLS enabled

Testing:
- Playwright required
- No untested features

Code quality:
- No file > 400 lines
- No new dependencies without approval
- No speculative abstractions

---

## The magic prompt

When starting a new feature, paste this verbatim:

> Use:
> - using-superpowers
> - executing-plans
> - frontend-design
> - systematic-debugging
> - verification-before-completion
>
> Build this feature as a senior staff engineer.
>
> Create a plan first.
> Do not code until the plan is approved.

This usually produces much better results than adding another 100 skills.

---

## How to work in this repo

### The loop (non-negotiable)
Requirements -> Plan -> Approval -> Build -> Playwright test -> Verify -> Done.
Never skip a step. "Done" is a claim that requires evidence (a passing test run
or an observed behavior), not an assertion.

### Definition of done
A feature is done only when ALL of the following are true:
- The plan it was built from was approved.
- It has at least one Playwright test that exercises the happy path.
- All tests pass locally (paste the output, don't summarize it).
- No file exceeds 400 lines.
- No dependency was added without explicit approval.
- RLS policies cover every new table/column that holds user data.

### When you are unsure
Stop and ask. A 30-second question beats a 30-minute wrong build.
Surface trade-offs with a recommendation, not an exhaustive survey.

### Reference docs
- docs/product-spec.md  - what we are building and for whom
- docs/architecture.md  - how the system fits together
- docs/ui-system.md     - design language and component rules
- docs/database.md      - schema, RLS, and migration policy
- docs/roadmap.md       - phased delivery plan
