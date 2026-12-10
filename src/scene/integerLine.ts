import { BufferAttribute, BufferGeometry, Color, Line, ShaderMaterial, Sphere, Vector3 } from 'three';
import { lineSampling } from '../layout/lineSampling';
import { LINE_FRAGMENT, LINE_VERTEX } from './shaders';
import { PALETTE } from './palette';

export interface LineLook {
  readonly morph: number;
  readonly opacity: number;
  readonly modulus: number;
  readonly radius: number;
  readonly originMod: number;
}

/** The number line itself, which can wind into the coil the primes sit on. */
export class IntegerLine {
  readonly object: Line;
  private readonly material: ShaderMaterial;
  private spanKey = '';

  constructor(span: number, modulus: number) {
    this.material = new ShaderMaterial({
      vertexShader: LINE_VERTEX,
      fragmentShader: LINE_FRAGMENT,
      uniforms: {
        uMorph: { value: 0 },
        uModulus: { value: modulus },
        uOriginMod: { value: 0 },
        uRadius: { value: 3 },
        uColor: { value: new Color(PALETTE.coil) },
        uOpacity: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    });
    this.object = new Line(new BufferGeometry(), this.material);
    this.object.frustumCulled = false;
    this.setSpan(span, modulus);
  }

  /** Rebuild so the line runs under every bar in view, sampled finely enough for the coil to stay round. */
  setSpan(span: number, modulus: number): void {
    const { count, step } = lineSampling(span, modulus);
    const key = `${count}:${step}`;
    if (key === this.spanKey) return;
    this.spanKey = key;
    const t = Float32Array.from({ length: count }, (_, i) => i * step);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(t, 1));
    // position holds one float (t) per vertex, which three.js cannot measure; the shader places it.
    geometry.boundingSphere = new Sphere(new Vector3(), Infinity);
    this.object.geometry.dispose();
    this.object.geometry = geometry;
  }

  setLook(look: LineLook): void {
    const u = this.material.uniforms;
    u.uMorph.value = look.morph;
    u.uOpacity.value = look.opacity;
    u.uModulus.value = look.modulus;
    u.uRadius.value = look.radius;
    u.uOriginMod.value = look.originMod;
    this.object.visible = look.opacity > 0.001;
  }
}
