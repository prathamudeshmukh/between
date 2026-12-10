import { AdditiveBlending, BufferAttribute, BufferGeometry, Matrix4, NormalBlending, Points, ShaderMaterial, Vector3, type PerspectiveCamera } from 'three';
import { POINT_STRIDE } from '../layout/pointLayouts';
import { exactPolarPositions, relativeView, splitDouble } from '../layout/exactPolar';
import { colorUniforms, familyOf } from './palette';
import { POINTS_FRAGMENT, POINTS_VERTEX } from './shaders';

export interface PrimeAttributes {
  readonly primes: Uint32Array;
  readonly gaps: Uint16Array;
  readonly recordIndices: ReadonlySet<number>;
  readonly maxGap: number;
}

/** A layout plus a stable key: layouts with the same key share one GPU buffer, uploaded once. */
export interface LayoutRef {
  readonly key: string;
  readonly values: Float32Array;
}

const INITIAL_SIZE = 6;

/** Every prime as one point; the vertex shader blends between two layouts. */
export class PrimePoints {
  readonly object: Points;
  private readonly geometry = new BufferGeometry();
  private readonly material: ShaderMaterial;
  private readonly pool = new Map<string, BufferAttribute>();
  private exactReady = false;

  constructor(private readonly data: PrimeAttributes, pixelRatio: number) {
    this.geometry.setAttribute('aFamily', new BufferAttribute(perPrime(data, (p) => familyOf(p)), 1));
    this.geometry.setAttribute('aRecord', new BufferAttribute(perPrime(data, (_, i) => (data.recordIndices.has(i) ? 1 : 0)), 1));
    this.geometry.setAttribute('aGap', new BufferAttribute(perPrime(data, (_, i) => data.gaps[i] ?? 0), 1));
    this.material = new ShaderMaterial({
      vertexShader: POINTS_VERTEX,
      fragmentShader: POINTS_FRAGMENT,
      uniforms: {
        ...colorUniforms(),
        uMorph: { value: 0 },
        uSize: { value: INITIAL_SIZE },
        uPixelRatio: { value: pixelRatio },
        uOpacity: { value: 1 },
        uColorMode: { value: 0 },
        uMaxGap: { value: data.maxGap },
        uExact: { value: 0 },
        uCenterHigh: { value: new Vector3() },
        uCenterLow: { value: new Vector3() },
        uRelativeView: { value: new Matrix4() },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    this.object = new Points(this.geometry, this.material);
    this.object.frustumCulled = false;
  }

  /** Swaps which buffers feed aFrom/aTo; nothing is re-uploaded for a layout the GPU already has. */
  setLayouts(from: LayoutRef, to: LayoutRef): void {
    const target = this.attributeFor(to);
    this.geometry.setAttribute('aFrom', this.attributeFor(from));
    this.geometry.setAttribute('aTo', target);
    this.geometry.setAttribute('position', target);
  }

  private attributeFor(ref: LayoutRef): BufferAttribute {
    const existing = this.pool.get(ref.key);
    if (existing?.array === ref.values) return existing;
    if (existing && existing.array.length === ref.values.length) {
      (existing.array as Float32Array).set(ref.values);
      existing.needsUpdate = true;
      return existing;
    }
    const created = new BufferAttribute(ref.values, POINT_STRIDE);
    this.pool.set(ref.key, created);
    return created;
  }

  setLook(look: { morph: number; size: number; opacity: number; additive: boolean }): void {
    const blending = look.additive ? AdditiveBlending : NormalBlending;
    if (this.material.blending !== blending) {
      this.material.blending = blending;
      this.material.needsUpdate = true;
    }
    this.material.uniforms.uMorph.value = look.morph;
    this.material.uniforms.uSize.value = look.size;
    this.material.uniforms.uOpacity.value = look.opacity;
    this.object.visible = look.opacity > 0.001;
  }

  /** Draw the polar plot from exact positions, relative to `centre`, as seen by `camera`. */
  showExactPolar(camera: PerspectiveCamera, centre: Vector3): void {
    this.prepareExact();
    const u = this.material.uniforms;
    const parts = centre.toArray().map(splitDouble);
    u.uExact.value = 1;
    u.uCenterHigh.value.set(parts[0][0], parts[1][0], parts[2][0]);
    u.uCenterLow.value.set(parts[0][1], parts[1][1], parts[2][1]);
    u.uRelativeView.value.fromArray(relativeView(camera.matrixWorldInverse.elements, centre.toArray()));
  }

  hideExactPolar(): void {
    this.material.uniforms.uExact.value = 0;
  }

  private prepareExact(): void {
    if (this.exactReady) return;
    this.exactReady = true;
    const { high, low } = exactPolarPositions(this.data.primes);
    this.geometry.setAttribute('aExactHigh', new BufferAttribute(high, 2));
    this.geometry.setAttribute('aExactLow', new BufferAttribute(low, 2));
  }

  setColorMode(mode: 'family' | 'gap'): void {
    this.material.uniforms.uColorMode.value = mode === 'gap' ? 1 : 0;
  }

  setPixelRatio(pixelRatio: number): void {
    this.material.uniforms.uPixelRatio.value = pixelRatio;
  }
}

function perPrime(data: PrimeAttributes, value: (prime: number, index: number) => number): Float32Array {
  return Float32Array.from(data.primes, value);
}
