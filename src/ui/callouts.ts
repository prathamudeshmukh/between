import { Vector3, type PerspectiveCamera } from 'three';

export interface Callout {
  readonly text: string;
  readonly world: readonly [number, number, number];
  /** Which beat the callout belongs to, and over which local range it is visible. */
  readonly beat: string;
  readonly from: number;
  readonly to: number;
  readonly accent?: boolean;
}

/** HTML labels pinned to points in the 3D scene. */
export class CalloutLayer {
  private readonly elements: HTMLElement[];
  private readonly scratch = new Vector3();

  constructor(root: HTMLElement, private readonly callouts: readonly Callout[]) {
    this.elements = callouts.map((callout) => {
      const element = document.createElement('span');
      element.className = callout.accent ? 'callout accent' : 'callout';
      element.textContent = callout.text;
      root.append(element);
      return element;
    });
  }

  update(camera: PerspectiveCamera, beat: string, local: number): void {
    this.callouts.forEach((callout, i) => {
      const element = this.elements[i];
      this.scratch.set(...callout.world).project(camera);
      const inFront = this.scratch.z < 1;
      const visible = inFront && callout.beat === beat && local >= callout.from && local <= callout.to;
      element.style.opacity = visible ? '1' : '0';
      if (!visible) return;
      const x = ((this.scratch.x + 1) / 2) * window.innerWidth;
      const y = ((1 - this.scratch.y) / 2) * window.innerHeight;
      element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    });
  }
}
