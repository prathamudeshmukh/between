import { PerspectiveCamera, Scene, Vector2, WebGLRenderer, Color } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { poseToPosition, type CameraPose } from '../story/cameraPath';
import type { DeviceTier } from '../device/tier';
import { CAMERA_FOV } from '../story/polarLook';
import { PALETTE } from './palette';

const BLOOM = { strength: 0.5, radius: 0.45, threshold: 0.2 } as const;
const NEAR_RATIO = 1 / 400;
const FAR_RATIO = 6;

/** Renderer, camera, optional bloom and orbit controls. */
export class Stage {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.1, 1000);
  readonly renderer: WebGLRenderer;
  readonly controls: OrbitControls;
  private readonly composer: EffectComposer | null;
  private readonly bloom: UnrealBloomPass | null;

  constructor(canvas: HTMLCanvasElement, private readonly tier: DeviceTier) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.scene.background = new Color(PALETTE.background);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.enabled = false;
    this.bloom = tier.bloom ? new UnrealBloomPass(new Vector2(1, 1), BLOOM.strength, BLOOM.radius, BLOOM.threshold) : null;
    this.composer = this.bloom ? this.buildComposer(this.bloom) : null;
    this.resize();
  }

  get pixelRatio(): number {
    return Math.min(window.devicePixelRatio || 1, this.tier.dprCap);
  }

  private buildComposer(bloom: UnrealBloomPass): EffectComposer {
    const composer = new EffectComposer(this.renderer);
    composer.addPass(new RenderPass(this.scene, this.camera));
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    return composer;
  }

  resize(): void {
    this.renderer.setPixelRatio(this.pixelRatio);
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.composer?.setSize(width, height);
    this.bloom?.resolution.set(width, height);
  }

  applyPose(pose: CameraPose): void {
    this.camera.position.set(...poseToPosition(pose));
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(...pose.target);
    this.controls.target.set(...pose.target);
    this.fitClipping(pose.distance);
  }

  /** The pose the orbit controls are currently showing. */
  currentPose(): CameraPose {
    const offset = this.camera.position.clone().sub(this.controls.target);
    const distance = offset.length();
    const direction = offset.normalize();
    return { target: this.controls.target.toArray(), direction: direction.toArray(), distance };
  }

  fitClipping(distance: number): void {
    this.camera.near = Math.max(0.01, distance * NEAR_RATIO);
    this.camera.far = distance * FAR_RATIO + 10;
    this.camera.updateProjectionMatrix();
  }

  render(): void {
    if (this.controls.enabled) {
      this.controls.update();
      this.fitClipping(this.camera.position.distanceTo(this.controls.target));
    }
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }
}
