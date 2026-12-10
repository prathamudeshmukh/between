import type { ExploreView, HelixModulus } from '../story/explorePoses';
import { formatNumber } from '../story/captions';

export interface ExploreSettings {
  readonly view: ExploreView;
  readonly modulus: HelixModulus;
  readonly colorMode: 'family' | 'gap';
  /** Index of the first gap in the bar window. */
  readonly windowStart: number;
}

export const DEFAULT_EXPLORE: ExploreSettings = { view: 'polar', modulus: 6, colorMode: 'family', windowStart: 0 };

/** Wires the explore controls in index.html to a settings object. */
export class ExplorePanel {
  private settings: ExploreSettings = DEFAULT_EXPLORE;
  private readonly slider: HTMLInputElement;
  private readonly sliderLabel: HTMLElement;

  constructor(
    private readonly root: HTMLElement,
    private readonly primes: Uint32Array,
    maxWindowStart: number,
    private readonly onChange: (next: ExploreSettings, previous: ExploreSettings | null) => void,
  ) {
    this.slider = root.querySelector<HTMLInputElement>('#window-start')!;
    this.sliderLabel = root.querySelector<HTMLElement>('#window-label')!;
    this.slider.max = String(Math.max(0, maxWindowStart));
    root.querySelectorAll<HTMLButtonElement>('[data-setting]').forEach((button) =>
      button.addEventListener('click', () => this.choose(button.dataset.setting!, button.dataset.value!)),
    );
    this.slider.addEventListener('change', () => this.update({ windowStart: Number(this.slider.value) }));
    this.slider.addEventListener('input', () => this.labelWindow(Number(this.slider.value)));
    this.render();
  }

  /** Back to the default view; the explorer treats it as a fresh start, not a transition. */
  reset(): void {
    this.settings = DEFAULT_EXPLORE;
    this.render();
    this.onChange(this.settings, null);
  }

  get current(): ExploreSettings {
    return this.settings;
  }

  private choose(setting: string, value: string): void {
    if (setting === 'view') this.update({ view: value as ExploreView });
    if (setting === 'modulus') this.update({ modulus: Number(value) as HelixModulus });
    if (setting === 'colorMode') this.update({ colorMode: value as ExploreSettings['colorMode'] });
  }

  private update(patch: Partial<ExploreSettings>): void {
    const previous = this.settings;
    this.settings = { ...previous, ...patch };
    this.render();
    if (JSON.stringify(previous) !== JSON.stringify(this.settings)) this.onChange(this.settings, previous);
  }

  private render(): void {
    this.root.dataset.view = this.settings.view;
    this.root.querySelectorAll<HTMLButtonElement>('[data-setting]').forEach((button) => {
      const key = button.dataset.setting as keyof ExploreSettings;
      button.setAttribute('aria-pressed', String(String(this.settings[key]) === button.dataset.value));
    });
    this.slider.value = String(this.settings.windowStart);
    this.labelWindow(this.settings.windowStart);
  }

  private labelWindow(start: number): void {
    const label = `from p = ${formatNumber(this.primes[start])}`;
    this.sliderLabel.textContent = label;
    this.slider.setAttribute('aria-valuetext', label);
  }
}
