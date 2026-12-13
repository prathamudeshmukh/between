import './styles.css';
import { animate, scroll } from 'motion';
import { detectTier } from './device/probe';
import type { DeviceTier } from './device/tier';
import type { PrimeStats } from './math/stats';
import { loadPrimeStats } from './worker/primesClient';
import { Stage } from './scene/stage';
import { World } from './scene/world';
import { BEATS, BEAT_WEIGHTS } from './story/sceneState';
import { captionValues, renderCaptions } from './story/captionText';
import { storyCallouts } from './story/storyCallouts';
import { CaptionLayer } from './ui/captionLayer';
import { HistogramPanel } from './ui/histogramPanel';
import { CalloutLayer } from './ui/callouts';
import { BeatNav } from './ui/beatNav';
import { Readout } from './ui/readout';
import { ExplorePanel } from './ui/explorePanel';
import { Explorer } from './explorer';
import { Director } from './director';
import { readAnalyticsConfig } from './analytics/config';
import { createPosthogEmit } from './analytics/posthogClient';
import { ChapterTracker } from './analytics/chapters';
import { exploreChangeEvents } from './analytics/exploreChanges';
import { EVENTS, type Emit } from './analytics/events';

const BEAT_LABELS = ['Primes look random', 'Measure the gaps', 'Wind it up', 'Which gap wins?', 'Gaps grow, slowly', 'Now spin it', 'Your turn'];

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

async function start(): Promise<void> {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tier = await detectTier();
  const emit = createPosthogEmit(readAnalyticsConfig(import.meta.env), tier.name);
  document.body.dataset.tier = tier.name;
  byId('loading-limit').textContent = tier.limitLabel;
  try {
    const stats = await loadPrimeStats(tier.limit);
    build(stats, tier, reducedMotion, emit);
  } catch (error) {
    emit({ name: EVENTS.startFailed, properties: { message: error instanceof Error ? error.message : String(error) } });
    throw error;
  }
  document.body.dataset.ready = 'true';
  await animate(byId('loading'), { opacity: 0 }, { duration: reducedMotion ? 0 : 0.8 });
  byId('loading').hidden = true;
}

function build(stats: PrimeStats, tier: DeviceTier, reducedMotion: boolean, emit: Emit): void {
  const story = byId('story');
  const totalWeight = BEAT_WEIGHTS.reduce((sum, w) => sum + w, 0);
  story.style.height = `${totalWeight * 100}vh`;

  const stage = new Stage(byId<HTMLCanvasElement>('scene'), tier);
  const world = new World(stage, stats, tier);
  const captions = new CaptionLayer(byId('captions'), renderCaptions(captionValues(stats.summary, tier.limitLabel, tier.name === 'reduced')), reducedMotion);
  const explorer = new Explorer(stage, world, new Readout(byId('readout')), reducedMotion);
  const maxWindowStart = stats.gaps.length - tier.maxBars;
  const panel = new ExplorePanel(byId('explore'), stats.primes, maxWindowStart, (next, previous) => {
    explorer.apply(next, previous);
    exploreChangeEvents(next, previous).forEach(emit);
  });
  const jumpTo = (index: number) => scrollToBeat(index, totalWeight, reducedMotion);
  const director = new Director(
    {
      stage,
      world,
      captions,
      explorer,
      panel,
      histogram: new HistogramPanel(byId('histogram'), stats.checkpoints),
      callouts: new CalloutLayer(byId('callouts'), storyCallouts(stats.primes, stats.gaps, stats.records)),
      nav: new BeatNav(byId('beat-nav'), BEAT_LABELS, jumpTo),
      chapters: new ChapterTracker(BEATS.map((beat) => beat.id), emit),
    },
    { limit: stats.summary.limit, primeCount: stats.summary.primeCount, reducedMotion },
  );

  wireInput(stage, explorer, jumpTo);
  if (import.meta.env.DEV) Object.assign(window, { __between: { stage, world, explorer, director } });
  scroll((progress: number) => director.setProgress(progress));
  window.addEventListener('resize', () => {
    stage.resize();
    world.points.setPixelRatio(stage.pixelRatio);
  });
  stage.renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    showFailure('The graphics card reset and the 3D view was lost. Reload the page to bring it back.');
  });
  stage.renderer.setAnimationLoop(() => director.frame());
}

function wireInput(stage: Stage, explorer: Explorer, jumpTo: (index: number) => void): void {
  const canvas = stage.renderer.domElement;
  canvas.addEventListener('pointermove', (event) => explorer.setPointer({ x: event.clientX, y: event.clientY }));
  canvas.addEventListener('pointerleave', () => explorer.setPointer(null));
  // Wheeling over the controls should not scroll the story away from explore mode.
  byId('explore').addEventListener('wheel', (event) => event.preventDefault(), { passive: false });
  byId('skip').addEventListener('click', () => jumpTo(BEATS.length - 1));
  byId('back-to-story').addEventListener('click', () => jumpTo(0));
}

function scrollToBeat(index: number, totalWeight: number, reducedMotion: boolean): void {
  const before = BEAT_WEIGHTS.slice(0, index).reduce((sum, w) => sum + w, 0);
  const isLast = index === BEAT_WEIGHTS.length - 1;
  const fraction = isLast ? 1 : (before + 0.02) / totalWeight;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  window.scrollTo({ top: fraction * scrollable, behavior: reducedMotion ? 'auto' : 'smooth' });
}

function showFailure(text: string): void {
  const loading = byId('loading');
  loading.hidden = false;
  loading.style.opacity = '1';
  loading.dataset.state = 'error';
  byId('loading-text').textContent = text;
}

start().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  showFailure(`Between couldn't start (${message}). It needs WebGL and a few seconds of computing; try reloading the page.`);
  console.error('Between failed to start', error);
});
