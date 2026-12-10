import type { HistogramCheckpoint } from '../math/histogram';
import { championsOf } from '../math/histogram';
import { formatNumber } from '../story/captions';

const SHOWN_GAPS = [1, ...Array.from({ length: 18 }, (_, i) => (i + 1) * 2)];
const SVG_NS = 'http://www.w3.org/2000/svg';
const VIEW = { width: 380, height: 170, baseline: 140, top: 14 } as const;

/** Gap-frequency histogram that sweeps through checkpoints up to the limit. */
export class HistogramPanel {
  private readonly bars: SVGRectElement[] = [];
  private readonly heading: HTMLElement;
  private readonly leader: HTMLElement;
  private shownIndex = -1;

  constructor(private readonly root: HTMLElement, private readonly checkpoints: readonly HistogramCheckpoint[]) {
    root.innerHTML = '<p class="hist-heading"></p><svg role="img" aria-label="How often each gap occurs"></svg><p class="hist-leader"></p>';
    this.heading = root.querySelector('.hist-heading')!;
    this.leader = root.querySelector('.hist-leader')!;
    const svg = root.querySelector('svg')!;
    svg.setAttribute('viewBox', `0 0 ${VIEW.width} ${VIEW.height}`);
    const slot = VIEW.width / SHOWN_GAPS.length;
    SHOWN_GAPS.forEach((gap, i) => {
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(i * slot + slot * 0.18));
      rect.setAttribute('width', String(slot * 0.64));
      rect.setAttribute('rx', '1.5');
      svg.append(rect);
      this.bars.push(rect);
      const label = document.createElementNS(SVG_NS, 'text');
      label.setAttribute('x', String(i * slot + slot / 2));
      label.setAttribute('y', String(VIEW.baseline + 16));
      label.textContent = String(gap);
      svg.append(label);
    });
  }

  setOpacity(opacity: number): void {
    this.root.style.opacity = String(opacity);
    this.root.style.visibility = opacity > 0.01 ? 'visible' : 'hidden';
  }

  setProgress(progress: number): void {
    const index = Math.round(progress * (this.checkpoints.length - 1));
    if (index === this.shownIndex) return;
    this.shownIndex = index;
    this.draw(this.checkpoints[index]);
  }

  private draw(checkpoint: HistogramCheckpoint): void {
    const champions = championsOf(checkpoint.counts);
    const top = Math.max(1, ...SHOWN_GAPS.map((gap) => checkpoint.counts[gap] ?? 0));
    SHOWN_GAPS.forEach((gap, i) => {
      const height = ((checkpoint.counts[gap] ?? 0) / top) * (VIEW.baseline - VIEW.top);
      this.bars[i].setAttribute('y', String(VIEW.baseline - height));
      this.bars[i].setAttribute('height', String(Math.max(0, height)));
      this.bars[i].classList.toggle('champion', champions.includes(gap));
    });
    this.heading.textContent = `Gaps between primes up to ${formatNumber(checkpoint.x)}`;
    this.leader.textContent = `Most common gap: ${champions.join(' and ')}`;
  }
}
