# Between — the space between primes

A scroll-driven 3D explainer showing that the gaps between prime numbers have structure, ending in a free-explore mode.

## Goal

Take a visitor from "primes look random" to seeing four real patterns in their spacing:
1. Gaps are almost all even, and twin primes (gap 2) keep appearing.
2. Wound 6 integers per turn, every prime after 3 sits on just two spokes (p ≡ 1 or 5 mod 6).
3. Gap 6 overtakes 2 and 4 as the most common gap (the "jumping champion").
4. Gaps grow slowly, on average like ln p; wound by 2π instead of 6, the primes form 6 → 44 → 710 spiral families.

Every number shown in a caption is computed from the data at runtime, never hard-coded.

## Data

- Sieve of Eratosthenes up to `LIMIT` (10⁷ desktop → 664,579 primes; 10⁶ reduced tier → 78,498) in a Web Worker.
- Derived: gaps, record (maximal) gaps, twin count, gap histogram checkpoints, jumping-champion history, binned mean gap vs ln p, residue classes occupied mod 6 / 44 / 710.

## Beats (in order)

| # | Beat | Scene |
|---|------|-------|
| 1 | Primes look random | Points on the number line, first ~100 integers |
| 2 | Measure the gaps | Each gap becomes a square spanning p → next p, height = gap; records in amber |
| 3 | Wind it up | Number line coils 6 integers per turn around its own axis; primes collapse onto 2 spokes, coloured by p mod 6 |
| 4 | Which gap wins? | 2D histogram overlay; x sweeps up to LIMIT; champion highlighted; helix dimmed |
| 5 | Gaps grow, slowly | All primes as a (p, gap) scatter; ln p curve; records amber |
| 6 | Now spin it | Points morph to polar (r = p, θ = p rad); camera zooms out: 6 spirals → 44 → 710 rays |
| 7 | Your turn | Explore: view (skyline / helix / scatter / polar), helix modulus (6 / 30 / 210), window, colour mode, hover readout |

## Tech

- Vite + TypeScript + vanilla three.js + Motion (vanilla `scroll`, `animate`, `inView`).
- Layouts computed on the CPU in float64 into per-instance attributes (from/to); a vertex shader blends with `uMorph` (shortest-path angle interpolation). Bars: instanced boxes over a sliding window; points: one `Points` cloud of all primes.
- Bloom via `UnrealBloomPass` (desktop tier only).
- Static deploy (Vercel).

## Look

Dark observatory: near-black blue ground, subtle bloom. Two cool hues for p ≡ 1 / 5 (mod 6); amber reserved for records and callouts. Serif captions, monospace numbers.

## Devices

- Desktop tier: LIMIT 10⁷, bloom on, DPR cap 2, 20k bars.
- Reduced tier (small screen / touch-primary / slow frame probe): LIMIT 10⁶, bloom off, DPR cap 1.5, 6k bars. Captions adjust (computed).
- `prefers-reduced-motion`: morphs and camera snap between states instead of scrubbing.

## Testing

- Vitest, TDD, ≥80% coverage on `src/math`, `src/layout`, `src/story`, `src/device`.
- Playwright smoke: loads, worker finishes, all 7 beats scroll without console errors, explore controls change state, reduced-motion and reduced-tier paths run.
- Shaders and aesthetics checked by eye with per-beat screenshots.

## Out of scope (v1)

Unbounded / streaming sieve, sound, sharing deep-links, Ulam spiral.
