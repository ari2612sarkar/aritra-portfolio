import { AmbientLight, Group, PerspectiveCamera, PointLight, Scene } from 'three';
import { damp, disposeTree, palette, type Kit } from '@/three/kit';
import { agents, backend, data, learning } from '@/three/scenes/capabilities';
import { forgegpt, inference, productiq, ragent, routing, tenderlens } from '@/three/scenes/projects';

/** What a scene builder returns: the space it needs, how it is seen, and how it moves. */
export type Built = {
  /** Width and height that must stay in frame. */
  box: [width: number, height: number];
  /** Resting rotation of the scene. */
  view: [x: number, y: number];
  /** `energy` rises from 0 to 1 while the card is hovered. */
  step: (time: number, dt: number, energy: number) => void;
};
export type Build = (kit: Kit, root: Group) => Built;

const builders = { agents, backend, data, learning, tenderlens, ragent, productiq, forgegpt, routing, inference };
export type SceneName = keyof typeof builders;

const FOV = 24;

/** One small self-contained scene, framed to whatever shape its card gives it. */
export class Vignette {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(FOV, 1, 0.1, 80);
  /** Pointer inside the card, -1 to 1, and whether it is there at all. */
  readonly hover = { x: 0, y: 0, on: 0 };
  private readonly root = new Group();
  private readonly light = new PointLight(palette.cyan, 30, 20, 1.5);
  private readonly eased = { x: 0, y: 0, on: 0 };
  private readonly built: Built;

  constructor(kit: Kit, name: SceneName) {
    this.scene.add(new AmbientLight(0x9fc4ff, 0.35), this.light, this.root);
    this.built = builders[name](kit, this.root);
  }

  resize(width: number, height: number) {
    const [w, h] = this.built.box;
    this.camera.aspect = width / height;
    const reach = Math.max(h / 2, w / 2 / this.camera.aspect);
    this.camera.position.set(0, 0, reach / Math.tan((FOV * Math.PI) / 360));
    this.camera.updateProjectionMatrix();
  }

  frame(time: number, dt: number) {
    const { hover, eased } = this;
    eased.x = damp(eased.x, hover.x * hover.on, 5, dt);
    eased.y = damp(eased.y, hover.y * hover.on, 5, dt);
    eased.on = damp(eased.on, hover.on, 4, dt);
    const [x, y] = this.built.view;
    this.root.rotation.set(x + eased.y * 0.16 + Math.sin(time * 0.31) * 0.025, y + eased.x * 0.26 + Math.sin(time * 0.23) * 0.07, 0);
    this.light.position.set(eased.x * 4, 2.5 - eased.y * 3, 5);
    this.light.intensity = 26 + eased.on * 34;
    this.built.step(time, dt, eased.on);
  }

  dispose() {
    disposeTree(this.scene);
  }
}

