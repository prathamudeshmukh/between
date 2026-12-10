import {
  BoxGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  ShaderMaterial,
} from 'three';
import { BAR_STRIDE } from '../layout/barLayouts';
import { colorUniforms, familyOf } from './palette';
import { BARS_FRAGMENT, BARS_VERTEX } from './shaders';

const BAR_THICKNESS = 0.7;

export interface BarSlice {
  readonly primes: Uint32Array;
  readonly gaps: Uint16Array;
  readonly start: number;
  readonly count: number;
  readonly recordIndices: ReadonlySet<number>;
}

/** A sliding window of gaps drawn as instanced boxes that morph between layouts. */
export class GapBars {
  readonly object: Mesh;
  private readonly geometry: InstancedBufferGeometry;
  private readonly material: ShaderMaterial;
  private readonly attributes: Record<'from' | 'to' | 'fromWidth' | 'toWidth' | 'family' | 'record' | 'gap', InstancedBufferAttribute>;

  constructor(capacity: number, maxGap: number) {
    const box = new BoxGeometry(1, 1, 1);
    this.geometry = new InstancedBufferGeometry();
    this.geometry.index = box.index;
    this.geometry.setAttribute('position', box.getAttribute('position'));
    this.geometry.setAttribute('normal', box.getAttribute('normal'));
    const make = (size: number) => new InstancedBufferAttribute(new Float32Array(capacity * size), size);
    this.attributes = { from: make(4), to: make(4), fromWidth: make(1), toWidth: make(1), family: make(1), record: make(1), gap: make(1) };
    const names = { from: 'aFrom', to: 'aTo', fromWidth: 'aFromWidth', toWidth: 'aToWidth', family: 'aFamily', record: 'aRecord', gap: 'aGap' } as const;
    for (const [key, name] of Object.entries(names)) this.geometry.setAttribute(name, this.attributes[key as keyof typeof names]);
    this.geometry.instanceCount = 0;
    this.material = new ShaderMaterial({
      vertexShader: BARS_VERTEX,
      fragmentShader: BARS_FRAGMENT,
      uniforms: { ...colorUniforms(), uMorph: { value: 0 }, uOpacity: { value: 1 }, uThickness: { value: BAR_THICKNESS }, uColorMode: { value: 0 }, uMaxGap: { value: maxGap } },
      transparent: true,
    });
    this.object = new Mesh(this.geometry, this.material);
    this.object.frustumCulled = false;
  }

  setSlice(slice: BarSlice): void {
    const { family, record, gap } = this.attributes;
    for (let i = 0; i < slice.count; i++) {
      const index = slice.start + i;
      family.array[i] = familyOf(slice.primes[index]);
      record.array[i] = slice.recordIndices.has(index) ? 1 : 0;
      gap.array[i] = slice.gaps[index];
    }
    family.needsUpdate = record.needsUpdate = gap.needsUpdate = true;
  }

  setLayouts(from: Float32Array, to: Float32Array): void {
    const count = Math.min(from.length, to.length) / BAR_STRIDE;
    splitLayout(from, count, this.attributes.from, this.attributes.fromWidth);
    splitLayout(to, count, this.attributes.to, this.attributes.toWidth);
    this.geometry.instanceCount = count;
  }

  setLook(look: { morph: number; opacity: number }): void {
    this.material.uniforms.uMorph.value = look.morph;
    this.material.uniforms.uOpacity.value = look.opacity;
    this.material.depthWrite = look.opacity > 0.98;
    this.object.visible = look.opacity > 0.001;
  }

  setColorMode(mode: 'family' | 'gap'): void {
    this.material.uniforms.uColorMode.value = mode === 'gap' ? 1 : 0;
  }
}

/** Layout stride is (x, angle, radius, length, width): the first four go to a vec4, width separately. */
function splitLayout(layout: Float32Array, count: number, main: InstancedBufferAttribute, width: InstancedBufferAttribute): void {
  for (let i = 0; i < count; i++) {
    const base = i * BAR_STRIDE;
    main.array.set(layout.subarray(base, base + 4), i * 4);
    width.array[i] = layout[base + 4];
  }
  main.needsUpdate = width.needsUpdate = true;
}
