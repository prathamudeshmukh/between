# Between

**The space between primes.** A scroll-driven 3D explainer that takes you from "primes look random" to the structure hiding in the gaps between them.

**[Open it → between-ten.vercel.app](https://between-ten.vercel.app)**

![664,579 primes in a polar plot, forming 710 rays](docs/images/rays.jpg)

## What you'll see

Every prime up to 10⁷ (664,579 of them) is computed in your browser when the page loads. The story has seven short chapters:

| | Chapter | What it shows |
|---|---|---|
| 1 | **Primes look random** | The first primes on the number line. No obvious rhythm. |
| 2 | **Measure the gaps** | Each gap becomes a square as wide and tall as the gap. Twin primes are the tiny ones (58,980 pairs below 10⁷); record gaps glow amber. |
| 3 | **Wind it up** | Coil the number line six integers per turn. Every prime after 3 lands on just two of the six spokes: p ≡ 1 or 5 (mod 6). |
| 4 | **Which gap wins?** | A histogram sweeps upward. 2 and 4 trade the lead early, but from 947 onward the most common gap is 6, and it stays that way. |
| 5 | **Gaps grow, slowly** | All primes as a (p, gap) scatter. The average gap near p tracks ln p; the largest below 10⁷ is 154, after 4,652,353. |
| 6 | **Now spin it** | Put each prime at radius p and angle p radians. Zooming out, the primes fall into 6 spirals, then 44 arms, then 710 rays, because 6, 44 and 710 radians are each almost a whole number of turns. |
| 7 | **Your turn** | Orbit and zoom freely. Switch between skyline, helix (6, 30 or 210 per turn), scatter and polar views, slide a window up to 10⁷, and hover any prime to read its gap. |

Every number in the captions is computed from the data at load time, not typed in.

<p>
  <img src="docs/images/skyline.jpg" width="49%" alt="Gaps drawn as squares along the number line, with the record gap of 14 after 113 in amber" />
  <img src="docs/images/coil.jpg" width="49%" alt="The number line wound six per turn; primes sit on two spokes, cyan and violet" />
</p>
<p>
  <img src="docs/images/six-spirals.jpg" width="49%" alt="Integers in six spirals; the primes occupy only two" />
  <img src="docs/images/forty-four-arms.jpg" width="49%" alt="Primes falling into the arms of the 44-spiral pattern" />
</p>

## How it works

- **Sieve in a Web Worker.** A sieve of Eratosthenes up to 10⁷ runs in about 160 ms off the main thread. It also computes gaps, record gaps, histogram checkpoints, the jumping-champion timeline, mean gap vs ln p, and which residue classes mod 6, 44 and 710 hold primes.
- **Layouts on the CPU, morphs on the GPU.** Each view is a per-prime layout of (position along the number line, angle around it, radius), computed in float64. Vertex shaders blend any two layouts with one `uMorph` uniform, turning angles the short way round, so 664k points can wind, flatten and spin smoothly.
- **Precision at 10⁷.** Float32 can't place a point at radius 10⁷ to better than about a unit. Zoomed into the outer rays, the polar plot switches to float64 positions split into high and low float32 parts, drawn relative to the view centre.
- **Scroll-driven with [Motion](https://motion.dev).** Scroll position maps to a beat and progress within it. A pure function turns that into the full scene state: layouts, opacities and camera pose.
- **Adapts to the device.** Phones and slow GPUs get primes up to 10⁶ and no bloom; the captions say so. With `prefers-reduced-motion`, transitions snap instead of animating.

## Run it locally

Requires Node 22+.

```sh
npm install
npm run dev        # http://localhost:5173
```

Add `?tier=reduced` or `?tier=full` to the URL to force a device tier.

| Command | What it does |
|---|---|
| `npm test` | Unit tests (Vitest) |
| `npm run coverage` | Unit tests with coverage (80% threshold) |
| `npm run e2e` | Playwright smoke tests: every beat, explore mode, reduced tier, reduced motion |
| `npm run build` | Type-check and production build into `dist/` |

## Project layout

```
src/
  math/      sieve and every statistic the captions quote
  layout/    pure per-prime layouts, blending, precision helpers
  story/     beats, scene state per scroll position, camera poses, caption copy
  scene/     three.js objects and shaders
  ui/        captions, histogram, callouts, explore panel
  worker/    the sieve worker
  director.ts  drives the story from scroll
  explorer.ts  owns explore mode
```

See [SPEC.md](SPEC.md) for the full design.

## Built with

[three.js](https://threejs.org), [Motion](https://motion.dev), [Vite](https://vite.dev) and TypeScript. The polar spiral chapter follows the prime spirals popularised by [3Blue1Brown](https://www.youtube.com/watch?v=EK32jo7i5LQ).
