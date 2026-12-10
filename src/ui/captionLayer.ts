import { animate } from 'motion';
import type { Caption } from '../story/captionText';

const ENTER = { duration: 0.6, ease: [0.22, 1, 0.36, 1] } as const;
const EXIT = { duration: 0.3, ease: 'easeIn' } as const;
const SHIFT_PX = 14;

/** One caption card visible at a time, cross-faded with Motion. */
export class CaptionLayer {
  private readonly cards = new Map<string, HTMLElement>();
  private active: string | null = null;

  constructor(private readonly root: HTMLElement, captions: readonly Caption[], private readonly reducedMotion: boolean) {
    for (const caption of captions) {
      const card = document.createElement('article');
      card.className = 'caption';
      card.dataset.caption = caption.id;
      card.setAttribute('aria-hidden', 'true');
      card.innerHTML = '<h2></h2><p></p>';
      card.querySelector('h2')!.textContent = caption.title;
      card.querySelector('p')!.textContent = caption.body;
      root.append(card);
      this.cards.set(caption.id, card);
    }
  }

  show(id: string): void {
    if (id === this.active) return;
    const previous = this.active ? this.cards.get(this.active) : undefined;
    const next = this.cards.get(id);
    this.active = id;
    const shift = this.reducedMotion ? 0 : SHIFT_PX;
    if (previous) {
      previous.setAttribute('aria-hidden', 'true');
      animate(previous, { opacity: 0, y: -shift }, EXIT);
    }
    if (next) {
      next.setAttribute('aria-hidden', 'false');
      animate(next, { opacity: [0, 1], y: [shift, 0] }, ENTER);
    }
    this.root.dataset.active = id;
  }
}
