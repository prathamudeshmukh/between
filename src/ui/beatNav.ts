/** Dots down the right edge: where you are in the story, and a way to jump. */
export class BeatNav {
  private readonly dots: HTMLButtonElement[];

  constructor(root: HTMLElement, labels: readonly string[], onJump: (index: number) => void) {
    this.dots = labels.map((label, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'beat-dot';
      dot.setAttribute('aria-label', `Go to: ${label}`);
      dot.dataset.beat = String(index);
      dot.addEventListener('click', () => onJump(index));
      root.append(dot);
      return dot;
    });
  }

  setActive(index: number): void {
    this.dots.forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'step');
      else dot.removeAttribute('aria-current');
    });
  }
}
