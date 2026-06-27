# Database — Storyteller Atlas

## 1. Engine & posture
PostgreSQL via Supabase. **Row Level Security is enabled on every table** and is
the real authorization boundary. The application trusts the database, not the UI.

## 2. Tenancy model
A **project** is the unit of isolation. Every row that holds user data carries a
`project_id` (directly, or transitively through a parent), and every project has
an `owner_id`. A user can only ever touch rows belonging to projects they own.

## 3. Schema (v1 draft)

### profiles
Mirrors `auth.users`; holds app-level profile data.
| Column        | Type        | Notes                              |
|---------------|-------------|------------------------------------|
| id            | uuid PK     | references `auth.users.id`         |
| display_name  | text        |                                    |
| created_at    | timestamptz | default `now()`                    |

### projects
| Column      | Type        | Notes                              |
|-------------|-------------|------------------------------------|
| id          | uuid PK     | default `gen_random_uuid()`        |
| owner_id    | uuid FK     | -> profiles.id                     |
| name        | text        | not null                           |
| description | text        |                                    |
| created_at  | timestamptz | default `now()`                    |

### entities
| Column     | Type        | Notes                                        |
|------------|-------------|----------------------------------------------|
| id         | uuid PK     | default `gen_random_uuid()`                  |
| project_id | uuid FK     | -> projects.id, on delete cascade            |
| type       | entity_type | enum (see below)                             |
| name       | text        | not null                                     |
| summary    | text        | short, search-indexed                        |
| details    | jsonb       | type-specific fields (flexible, validated app-side) |
| created_at | timestamptz | default `now()`                              |

`entity_type` enum: `character | location | event | item | faction | lore`.

### relationships
Directed, typed edge between two entities in the same project.
| Column      | Type        | Notes                                       |
|-------------|-------------|---------------------------------------------|
| id          | uuid PK     | default `gen_random_uuid()`                 |
| project_id  | uuid FK     | -> projects.id, on delete cascade           |
| from_entity | uuid FK     | -> entities.id, on delete cascade           |
| to_entity   | uuid FK     | -> entities.id, on delete cascade           |
| kind        | text        | e.g. "ally", "located_in", "parent_of"      |
| created_at  | timestamptz | default `now()`                             |

Constraint: `from_entity <> to_entity` (no self-loops in v1).

## 4. RLS strategy
- **Enable RLS** on `profiles`, `projects`, `entities`, `relationships`.
- **profiles:** a user may select/update only the row where `id = auth.uid()`.
- **projects:** visible/writable only where `owner_id = auth.uid()`.
- **entities / relationships:** visible/writable only where their `project_id`
  belongs to a project owned by `auth.uid()`. Example policy shape:

```sql
create policy "entities are owner-scoped"
on public.entities
for all
using (
  exists (
    select 1 from public.projects p
    where p.id = entities.project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.projects p
    where p.id = entities.project_id
      and p.owner_id = auth.uid()
  )
);
```

Rule: a new table is not "added" until its RLS policy is in the same migration.

## 5. Indexing
- `entities (project_id, type)` — list/filter by type within a project.
- `relationships (project_id, from_entity)` — expand a node on the map.
- `relationships (project_id, to_entity)` — reverse lookups.
- Full-text (GIN) index over `entities.name` and `entities.summary` for search.

## 6. Migrations
- Managed via `supabase/migrations`; one migration per logical change.
- Migrations are **forward-only** and reviewed like code.
- **No destructive migration** (drop column/table, type narrowing) without an
  explicit backup + approval step.
- Schema changes ship with the RLS and index changes they require.

## 7. Seed & test data
- A small seed script creates a demo project with a handful of entities and
  relationships, used by Playwright fixtures and local dev.
- Tests assert RLS by attempting cross-tenant reads and expecting empty results.
