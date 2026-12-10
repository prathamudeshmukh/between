import { formatNumber } from '../story/captions';

export interface ReadoutValues {
  readonly prime: number;
  readonly gap: number | null;
  readonly isRecord: boolean;
}

/** Small tooltip that follows the pointer in explore mode. */
export class Readout {
  constructor(private readonly element: HTMLElement) {}

  show(values: ReadoutValues, at: { x: number; y: number }): void {
    const gapText = values.gap === null ? 'last prime in range' : `next gap ${values.gap}${values.isRecord ? ' · record' : ''}`;
    this.element.textContent = `p = ${formatNumber(values.prime)} · ${gapText} · p mod 6 = ${values.prime % 6}`;
    this.element.style.transform = `translate(${at.x + 14}px, ${at.y + 14}px)`;
    this.element.hidden = false;
  }

  hide(): void {
    this.element.hidden = true;
  }
}
