import * as THREE from 'three';
import { ObstacleKind } from './rules';

export interface ObstacleFactory {
  createObstacleMesh: (kind: ObstacleKind) => THREE.Group;
  createCoinMesh: () => THREE.Group;
  dispose: () => void;
}

export function createObstacleFactory(shadowTexture: THREE.CanvasTexture): ObstacleFactory {
  const disposables: (THREE.BufferGeometry | THREE.Material)[] = [];
  const track = <T extends THREE.BufferGeometry | THREE.Material>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Shared matte retro-voxel materials with saturated colors & crisp readability
  const gloveRedMat = track(new THREE.MeshStandardMaterial({ color: 0xcf1f32, roughness: 0.72, metalness: 0.02 }));
  const gloveDarkRedMat = track(new THREE.MeshStandardMaterial({ color: 0x8f111f, roughness: 0.78 }));
  const glovePinkMat = track(new THREE.MeshStandardMaterial({ color: 0xd1327c, roughness: 0.72 }));
  const whiteStrapMat = track(new THREE.MeshStandardMaterial({ color: 0xdce2e8, roughness: 0.85 }));
  const goldMat = track(new THREE.MeshStandardMaterial({ color: 0xf2b718, roughness: 0.46, metalness: 0.42, emissive: 0x4d3300, emissiveIntensity: 0.14 }));
  const goldBrightMat = track(new THREE.MeshStandardMaterial({ color: 0xffdc5c, roughness: 0.4, metalness: 0.45, emissive: 0x5c3e00, emissiveIntensity: 0.16 }));
  const headBlueMat = track(new THREE.MeshStandardMaterial({ color: 0x174eb5, roughness: 0.76, metalness: 0.02 }));
  const headInnerMat = track(new THREE.MeshStandardMaterial({ color: 0x151820, roughness: 0.92 }));
  const bagBlackMat = track(new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: 0.76, metalness: 0.04 }));
  const bagStripeMat = track(new THREE.MeshStandardMaterial({ color: 0xcf1f32, roughness: 0.78 }));
  const duffleMat = track(new THREE.MeshStandardMaterial({ color: 0x1f2b3a, roughness: 0.9 }));
  const duffleTrimMat = track(new THREE.MeshStandardMaterial({ color: 0xe6a800, roughness: 0.76 }));
  const chainMat = track(new THREE.MeshStandardMaterial({ color: 0x9aa4ae, roughness: 0.55, metalness: 0.48 }));
  const padBlackMat = track(new THREE.MeshStandardMaterial({ color: 0x191c21, roughness: 0.88 }));
  const padRedMat = track(new THREE.MeshStandardMaterial({ color: 0xc41e2f, roughness: 0.76 }));
  const warnYellowMat = track(new THREE.MeshBasicMaterial({ color: 0xe8be1a }));
  const warnCyanMat = track(new THREE.MeshBasicMaterial({ color: 0x269ed4 }));
  const warnOrangeMat = track(new THREE.MeshBasicMaterial({ color: 0xe35a24 }));
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    }),
  );

  const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  const addShadow = (g: THREE.Group, rx: number, rz: number) => {
    const s = new THREE.Mesh(track(new THREE.PlaneGeometry(rx, rz)), shadowMat);
    s.rotation.x = -Math.PI / 2;
    s.position.y = 0.025;
    g.add(s);
  };

  const addWarningBar = (g: THREE.Group, width: number, mat: THREE.Material, zPos = 0.68) => {
    // Crisp flat floor visual cue in front of obstacle (yellow = jump, cyan = slide, orange = dodge)
    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(width, 0.04, 0.18)), mat);
    bar.position.set(0, 0.03, zPos);
    g.add(bar);
  };

  const createObstacleMesh = (kind: ObstacleKind): THREE.Group => {
    const g = new THREE.Group();

    switch (kind) {
      case 'boxing_gloves': {
        addShadow(g, 1.9, 1.3);
        addWarningBar(g, 1.65, warnYellowMat, 0.72);
        // Giant left red voxel glove
        const left = new THREE.Group();
        left.position.set(-0.42, 0.02, 0);
        left.rotation.y = 0.25;
        left.add(box(0.56, 0.56, 0.62, gloveRedMat, 0, 0.42, 0));
        left.add(box(0.58, 0.26, 0.3, gloveDarkRedMat, 0, 0.54, -0.22)); // Knuckle bulge
        left.add(box(0.22, 0.3, 0.34, gloveRedMat, 0.34, 0.34, 0.06)); // Thumb
        left.add(box(0.42, 0.22, 0.28, whiteStrapMat, 0, 0.16, 0.28)); // Cuff strap
        g.add(left);

        // Giant right pink/red glove tilted playfully
        const right = new THREE.Group();
        right.position.set(0.44, 0.02, 0.08);
        right.rotation.y = -0.32;
        right.add(box(0.56, 0.56, 0.62, glovePinkMat, 0, 0.42, 0));
        right.add(box(0.58, 0.24, 0.28, gloveRedMat, 0, 0.56, -0.22));
        right.add(box(0.22, 0.3, 0.34, glovePinkMat, -0.34, 0.34, 0.06));
        right.add(box(0.42, 0.22, 0.28, whiteStrapMat, 0, 0.16, 0.28));
        g.add(right);
        break;
      }

      case 'headguard': {
        addShadow(g, 1.55, 1.25);
        addWarningBar(g, 1.5, warnYellowMat, 0.66);
        // Oversized kickboxing protective headguard sitting on mat
        const hGroup = new THREE.Group();
        hGroup.position.set(0, 0.02, 0);
        // Base ring / chin rim
        hGroup.add(box(1.18, 0.22, 0.88, headBlueMat, 0, 0.18, 0));
        // Dark hollow interior visible from above
        hGroup.add(box(0.76, 0.5, 0.52, headInnerMat, 0, 0.34, 0));
        // Left & right padded ear/cheek guards
        hGroup.add(box(0.24, 0.64, 0.84, headBlueMat, -0.5, 0.42, 0));
        hGroup.add(box(0.24, 0.64, 0.84, headBlueMat, 0.5, 0.42, 0));
        // Brow forehead bar with white accent
        hGroup.add(box(1.14, 0.24, 0.26, headBlueMat, 0, 0.66, 0.32));
        hGroup.add(box(0.58, 0.1, 0.28, whiteStrapMat, 0, 0.66, 0.33));
        // Back neck guard
        hGroup.add(box(0.92, 0.54, 0.22, headBlueMat, 0, 0.45, -0.34));
        // Top cross straps
        hGroup.add(box(0.22, 0.14, 0.72, whiteStrapMat, 0, 0.8, 0));
        hGroup.add(box(0.76, 0.12, 0.2, headBlueMat, 0, 0.79, 0));
        // Side red accent stripes
        hGroup.add(box(0.06, 0.42, 0.42, bagStripeMat, -0.63, 0.44, 0));
        hGroup.add(box(0.06, 0.42, 0.42, bagStripeMat, 0.63, 0.44, 0));
        g.add(hGroup);
        break;
      }

      case 'sports_bag': {
        addShadow(g, 2.0, 1.4);
        addWarningBar(g, 1.75, warnOrangeMat, 0.78);
        // Chunky training duffle bag blocking the lane (must dodge left/right!)
        const body = box(1.68, 0.92, 0.98, duffleMat, 0, 0.48, 0);
        g.add(body);
        // Side end pockets
        g.add(box(0.22, 0.78, 0.82, padBlackMat, -0.88, 0.44, 0));
        g.add(box(0.22, 0.78, 0.82, padBlackMat, 0.88, 0.44, 0));
        // Bold yellow racing stripe & straps across top
        g.add(box(1.72, 0.12, 0.22, duffleTrimMat, 0, 0.95, 0));
        g.add(box(0.14, 0.96, 1.02, duffleTrimMat, -0.45, 0.48, 0));
        g.add(box(0.14, 0.96, 1.02, duffleTrimMat, 0.45, 0.48, 0));
        // Poking out boxing glove & white gym towel for comedic detail
        g.add(box(0.42, 0.34, 0.42, gloveRedMat, -0.2, 1.12, 0.05));
        g.add(box(0.48, 0.24, 0.36, whiteStrapMat, 0.35, 1.08, -0.08));
        // Tall upright handles
        g.add(box(0.1, 0.42, 0.12, padBlackMat, -0.42, 1.16, 0.32));
        g.add(box(0.1, 0.42, 0.12, padBlackMat, 0.42, 1.16, 0.32));
        g.add(box(0.94, 0.1, 0.14, padBlackMat, 0, 1.35, 0.32));
        break;
      }

      case 'kick_pad_stack': {
        addShadow(g, 1.9, 1.15);
        addWarningBar(g, 1.72, warnYellowMat, 0.68);
        // Stacked chunky Thai kick pads / blocking shields
        g.add(box(1.62, 0.44, 0.72, padRedMat, 0, 0.22, 0));
        g.add(box(1.64, 0.08, 0.74, duffleTrimMat, 0, 0.44, 0));
        g.add(box(1.48, 0.42, 0.66, padBlackMat, 0, 0.68, 0));
        // Target bullseye pixel on front facing player (+Z)
        g.add(box(0.56, 0.24, 0.08, whiteStrapMat, 0, 0.68, 0.35));
        g.add(box(0.28, 0.14, 0.1, padRedMat, 0, 0.68, 0.36));
        // Side carrying handles
        g.add(box(0.12, 0.18, 0.44, whiteStrapMat, -0.84, 0.24, 0));
        g.add(box(0.12, 0.18, 0.44, whiteStrapMat, 0.84, 0.24, 0));
        break;
      }

      case 'heavy_bag': {
        addShadow(g, 1.65, 1.4);
        // Bright cyan floor strip indicates "SLIDE UNDER!"
        addWarningBar(g, 1.68, warnCyanMat, 0.7);
        // Hanging heavy black punching bag — bottom edge sits at y = 1.18 so sliding Lesha (height 0.92) passes cleanly!
        const bag = new THREE.Group();
        bag.name = 'hanging_bag';
        bag.position.set(0, 5.85, 0); // Pivoted from ceiling mount for gentle swing!

        // Silver mounting bracket & chain
        bag.add(box(0.4, 0.18, 0.4, chainMat, 0, -0.1, 0));
        bag.add(box(0.1, 2.32, 0.1, chainMat, 0, -1.28, 0));
        // Chain split triangle straps
        bag.add(box(0.7, 0.12, 0.12, chainMat, 0, -2.4, 0));

        // Chunky heavy black bag body (y relative to ceiling 5.85 => spans -2.4 to -4.67 => world Y 3.45 down to 1.18!)
        bag.add(box(1.18, 2.25, 1.12, bagBlackMat, 0, -3.54, 0));
        // Red & white target band across middle
        bag.add(box(1.22, 0.32, 1.16, bagStripeMat, 0, -3.72, 0));
        bag.add(box(1.24, 0.1, 1.18, whiteStrapMat, 0, -3.72, 0));
        // Bottom cap cushion with glowing cyan under-edge hint for clear slide readability
        bag.add(box(1.12, 0.16, 1.06, padBlackMat, 0, -4.67, 0));
        bag.add(box(1.16, 0.08, 1.1, warnCyanMat, 0, -4.72, 0));
        g.add(bag);
        break;
      }
    }

    return g;
  };

  const createCoinMesh = (): THREE.Group => {
    const coin = new THREE.Group();
    // Chunky octagonal-looking voxel gold coin
    const core = new THREE.Mesh(track(new THREE.BoxGeometry(0.66, 0.66, 0.18)), goldMat);
    const rimV = new THREE.Mesh(track(new THREE.BoxGeometry(0.44, 0.82, 0.18)), goldMat);
    const rimH = new THREE.Mesh(track(new THREE.BoxGeometry(0.82, 0.44, 0.18)), goldMat);
    // Raised shiny inner highlight pixel square
    const inner = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.44, 0.24)), goldBrightMat);
    coin.add(core, rimV, rimH, inner);
    return coin;
  };

  return {
    createObstacleMesh,
    createCoinMesh,
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}
