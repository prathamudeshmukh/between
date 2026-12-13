import { BEATS, BEAT_WEIGHTS, sceneStateAt, type StoryContext } from './story/sceneState';
import { resolveBeat } from './story/timeline';
import type { Stage } from './scene/stage';
import type { World } from './scene/world';
import type { CaptionLayer } from './ui/captionLayer';
import type { HistogramPanel } from './ui/histogramPanel';
import type { CalloutLayer } from './ui/callouts';
import type { BeatNav } from './ui/beatNav';
import type { Explorer } from './explorer';
import type { ExplorePanel } from './ui/explorePanel';
import type { ChapterTracker } from './analytics/chapters';

export interface DirectorParts {
  readonly stage: Stage;
  readonly world: World;
  readonly captions: CaptionLayer;
  readonly histogram: HistogramPanel;
  readonly callouts: CalloutLayer;
  readonly nav: BeatNav;
  readonly explorer: Explorer;
  readonly panel: ExplorePanel;
  readonly chapters: ChapterTracker;
}

/** Turns scroll progress into scene state each frame, and hands over to the explorer at the end. */
export class Director {
  private progress = 0;
  private exploring = false;

  constructor(private readonly parts: DirectorParts, private readonly ctx: StoryContext) {}

  setProgress(progress: number): void {
    this.progress = progress;
  }

  frame(): void {
    const { stage, world, captions, histogram, callouts, nav, explorer, chapters } = this.parts;
    const position = resolveBeat(this.progress, BEAT_WEIGHTS);
    const state = sceneStateAt(position, this.ctx);
    nav.setActive(position.index);
    chapters.reach(position.index);
    captions.show(state.captionId);
    document.body.dataset.beat = BEATS[position.index].id;
    if (state.explore) {
      if (!this.exploring) this.enterExplore();
      explorer.tick();
    } else {
      if (this.exploring) this.leaveExplore();
      world.showStory(state);
      stage.applyPose(state.camera);
    }
    histogram.setOpacity(state.histogram.opacity);
    histogram.setProgress(state.histogram.progress);
    callouts.update(stage.camera, BEATS[position.index].id, position.local);
    stage.render();
  }

  private enterExplore(): void {
    this.exploring = true;
    document.body.classList.add('exploring');
    this.parts.panel.reset();
  }

  private leaveExplore(): void {
    this.exploring = false;
    document.body.classList.remove('exploring');
    this.parts.explorer.leave();
    this.parts.world.setColorMode('family');
  }
}
