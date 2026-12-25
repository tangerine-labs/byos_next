# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**BYOS (Build Your Own Server) for TRMNL** — a Next.js 16 / React 19 server that manages TRMNL e-ink devices, schedules playlist-driven content, and renders images in each device's own format, size and palette. The TRMNL device firmware polls this server's `/api/setup`, `/api/display`, `/api/log`, and `/api/bitmap/...` endpoints.

Stack: Next.js 16 (App Router, Turbopack, `cacheComponents` on, `standalone` output) · React 19 · Tailwind v4 · TypeScript · Kysely + `pg` against Postgres · better-auth · Biome for lint/format. Node **24.x** and **pnpm 11.8.0** (pinned in `package.json` `engines`).

## Commands

```bash
pnpm dev               # generates SQL + recipe index, then `next dev --turbopack`
pnpm build             # runs prebuild (generate:sql, generate:recipes) then `next build`
pnpm start             # serve production build
pnpm lint              # biome check on app/components/lib/utils/hooks
pnpm lint:fix          # biome check --write --unsafe
pnpm format            # biome format --write
pnpm typecheck         # tsc --noEmit
pnpm test              # jest unit tests (*.test.ts next to the code)
pnpm test:e2e          # Playwright (e2e/), google-calendar with fixture data
pnpm storybook         # e-ink design system (components/eink) on :6006
pnpm generate:sql      # regenerate lib/database/sql-statements.ts from migrations/*.sql
pnpm generate:recipes  # regenerate lib/recipes/screens.generated.ts from the recipe folders
pnpm generate:types    # kysely-codegen → lib/database/db.d.ts (needs live DATABASE_URL)
```

CI runs lint, typecheck and jest. `pnpm test:e2e` starts its own dev server, which fails while `pnpm dev` is running; see `playwright.config.ts` for pointing it at a running server.

The browser renderer needs Chrome: `BROWSER_URL` / `BROWSER_WS_ENDPOINT` for a remote one, `CHROME_EXECUTABLE_PATH` for a specific binary, otherwise it uses an installed Chrome or downloads a build (`lib/recipes/chrome-pool.ts`). With Docker: `docker compose -f docker-compose.yml -f docker-compose.browser.yml up -d`.

## Architecture

### Routing layout (App Router with route groups)
- `app/(app)/` — authenticated dashboard UI: devices, playlists, recipes, mixup, system-logs, admin, tools, catalog. `proxy.ts` (Next.js middleware) gates these behind better-auth, redirecting to `/sign-in` unless the path is in `PUBLIC_PATHS` or `AUTH_ENABLED=false`.
- `app/(auth)/` — sign-in, sign-up, recover pages (publicly accessible).
- `app/(render)/recipes/` — preview route that the browser renderer screenshots. It is public in `proxy.ts`, so private data is loaded only for the owner of a one-time `render_token` (`lib/recipes/render/browser-context.ts`) or the caller's own session. Never take a user ID from the URL.
- `app/api/` — JSON endpoints. Device-facing routes (`setup`, `display`, `bitmap/[[...slug]]`, `log`) skip the session check and identify the device via `ID` (MAC) and `Access-Token` headers. Firmware often omits the token when fetching the image, so `/api/display` adds it to `image_url` as `access_token`; don't log those URLs. Proxy routes (`categories`, `ips`, `models`, `palettes`, `markup`) serve from a local 24h cache seeded by `data/trmnl/*.json` unless `TRMNL_PROXY_LIVE=true`.
- `app/api/integrations/google/` — OAuth flow for the google-calendar recipe. Tokens are stored encrypted with `GOOGLE_TOKEN_ENCRYPTION_KEY`.
- `app/actions/` — Next.js server actions used by the dashboard UI.

### Database access: RLS is mandatory
The DB layer has two entry points and **picking the wrong one is a tenant-isolation bug**:

- `lib/database/db.ts` — raw Kysely instance using the superuser `DATABASE_URL`. RLS is **bypassed**. Use only for unscoped reads (e.g. shared catalog data with `user_id IS NULL`) or for setup/admin work.
- `lib/database/scoped-db.ts` — `withUserScope` / `withExplicitUserScope` / `withUserScopeTransaction`. These check out a pooled connection, `SET ROLE byos_app` (a non-superuser role created by migration 0009), `SELECT set_config('app.current_user_id', ...)`, run the callback, and then `RESET ROLE` / clear the GUC before releasing. **All runtime paths that touch user-owned rows (devices, playlists, recipes, screen_configs, etc.) must go through one of these wrappers.** The same file has three narrow helpers for lookups without a user: `withDeviceApiKey` (find a device's owner), `withCapabilityUuid` (plugin settings) and `withSharedRecipeSeed` (boot-time recipe seed). After resolving the owner, switch to `withExplicitUserScope`. A previous incident (commit 2ec7510 "enforce tenant ownership in runtime paths") fixed multiple places where this was missed.

When `AUTH_ENABLED=false` ("mono-user mode"), `getCurrentUserId()` returns `BYOS_MONO_USER_ID` ("byos_mono_user", seeded by migration 0013) so RLS policies still match and FK checks still pass. Do not branch on auth-disabled to skip scoping.

### Migrations
SQL lives in `migrations/NNNN_*.sql` with `-- Title:` / `-- Description:` headers. `scripts/generate-sql-statements.js` parses them into `lib/database/sql-statements.ts` (the in-app "Initialize" button executes these via `app/actions/execute-sql.ts`) and also builds a schema-validation query from every `CREATE TABLE`. **Regenerate (`pnpm generate:sql`) whenever you add or edit a migration** — the prebuild/dev hooks do this automatically, but committed `sql-statements.ts` must match. Migration 0009 introduces the `byos_app` role and RLS; 0014 hardens those policies; 0012 adds a `schema_migrations` tracking table.

- The app returns 503 to devices until every migration is recorded in `schema_migrations`. Docker's `db-migrate` applies the SQL but doesn't record it, so run **Initialize** at `/setup` after upgrading.
- Migrations must be safe to rerun: Docker Compose applies all of them on every start.
- Never rename an applied migration. They are tracked by full filename, which is why two files share the `0015` prefix.

### Recipes
Each React recipe lives in `app/(app)/recipes/screens/<slug>/`, where `<slug>.tsx` must export a `definition: RecipeDefinition` (`meta`, zod `paramsSchema` and `dataSchema`, optional `getData(params, userId?)`, `Component`). If it needs server-only code, keep the view in a separate file (as google-calendar does) so Storybook can import it. The code is the source of truth: `pnpm generate:recipes` indexes the folders, and the `recipes` table only gets catalog rows seeded at boot by `instrumentation.ts`. Users' settings live in `screen_configs.params`. `getData` must use `userId` to scope any private data, because device requests have no session. See `docs/recipes.md`.

Liquid recipes (TRMNL plugins) are stored in the database and rendered by `lib/recipes/liquid-renderer.ts`.

### Rendering pipeline
1. `lib/recipes/recipe-renderer.ts` resolves the recipe. Entry points: `renderRecipeToImage`, `renderRecipeForDevice`.
2. `lib/recipes/render/rasterize.ts` makes a PNG with the backend chosen by `REACT_RENDERER`. `renderSettings.supersample` renders at 2×. Liquid recipes always use Chrome.
   - `takumi` (default) — Rust, fast. **The google-calendar recipe crashes the whole Node process** in `@takumi-rs/core` 1.8.7 (a native panic, so it can't be caught); use `browser` for it.
   - `satori` — original Vercel Satori.
   - `browser` — Puppeteer screenshots `/recipes/[slug]/preview`. Needed for full TRMNL Framework UI parity.
3. `lib/render/device-image.ts` resizes, rotates, reduces to the device palette and encodes to the model's `mime_type` (mostly PNG).

Flat colours **snap** to the nearest palette colour, so greys turn black or white on 1-bit screens. Only `<img>` content is dithered; opt out with `renderSettings.imageDither: false`.

### Device models and colour
Size, palettes and format come from the TRMNL model registry (`lib/trmnl/registry.ts`, seeded by `data/trmnl/*.json`). Running the app can rewrite those JSON files from the live API; don't commit that by accident.

- A palette only applies if the device's model lists it; an unknown or missing model falls back to a black-and-white TRMNL OG. A colour panel therefore needs its model set, e.g. `inky_impression_13_3` with `color-6a`.
- `inky_*` models get pure ink colours; other `color-6a` panels also match muted Spectra tones (`lib/trmnl/palette-colors.ts`).
- Firmware updates are only offered to TRMNL's own models (`app/api/display/route.ts`).
- `components/eink/` holds the design system for 6-colour panels. Read `components/eink/stories/start-here.mdx` before changing colours: solid green prints almost black.

### Caching
- Next.js `cacheComponents: true` is on in `next.config.ts`.
- `cache-handler.js` is not referenced by `next.config.ts`, so it currently does nothing.
- `vercel.json` has a daily cron on `/api/bitmap/wikipedia.png` to keep the Wikipedia screen warm.

### Auth
better-auth instance in `lib/auth/auth.ts` is **null** when `AUTH_ENABLED=false`. Always check for null before calling `auth.api.*`. The first real account to sign up becomes admin. `proxy.ts` (file is named `proxy.ts`, not `middleware.ts`) handles route gating.

## Upstream and releases
This repo is based on `usetrmnl/byos_next` (remote `upstream`). To update: fetch `upstream`, merge `upstream/main` on a separate branch, test, then fast-forward `main`. Merge, don't rebase.

A push to `main` bumps the version and publishes a GitHub release and public Docker images, unless the head commit message contains `[skip release]` or the push only changes root `*.md` files or `docs/`.

## Conventions
- Path alias `@/*` → repo root (`tsconfig.json`).
- Biome formats with **tab indentation** and double quotes — don't reformat to spaces.
- The lint script targets `app components lib utils hooks` only; other dirs (`scripts`, `migrations`, root `*.js`) aren't linted.
- `lib/database/sql-statements.ts` and `lib/recipes/screens.generated.ts` are generated but committed; don't edit them by hand.
