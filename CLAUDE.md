# Between

Scroll-driven 3D explainer of the gaps between primes. Spec: [SPEC.md](SPEC.md).

## Project links

| What | Link |
|------|------|
| Production | https://between-ten.vercel.app |
| Hosting | Vercel project `between` (prathamudeshmukhs-projects); pushes to `main` deploy to production |
| Repo | https://github.com/prathamudeshmukh/between (public) |
| Analytics | PostHog, its own organisation "Between" (US cloud); key in `.env.production`. Events: `chapter_reached`, `explore_control_used`, `start_failed` |
| Spec | [SPEC.md](SPEC.md) |

## Commands

Use Node 22 (`/usr/local/bin/node` on this machine is an old v6; put nvm's first on PATH).

- `npm run dev` — dev server
- `npm test` / `npm run coverage` — Vitest (80% threshold on math, layout, story, device)
- `npm run e2e` — Playwright smoke tests (starts Vite on port 4317)
- `npm run build` — type-check + production build
- `npm run video -- --url <dev server>` — renders the 1080×1350 promo video frame by frame to `out/between-linkedin.mp4` (shots in `scripts/record-video.mjs`)

## Layout

- `src/math` — sieve and every statistic the captions quote. Captions must never hard-code a number.
- `src/layout` — pure per-prime layouts (x, angle, radius[, length, width]); `toWorld` mirrors the shaders.
- `src/story` — beats, scene state per scroll position, camera poses, caption copy.
- `src/scene` — three.js objects; GPU blends between two layouts with `uMorph`.
- `src/ui` — DOM overlays (captions, histogram, callouts, explore panel).
- `director.ts` drives story mode from scroll; `explorer.ts` owns explore mode.
