import * as THREE from 'three';
import { GymTexturePack } from './textures';

export const SEGMENT_LENGTH = 26;
export const SEGMENT_COUNT = 5;

export interface GymEnvironment {
  group: THREE.Group;
  segments: THREE.Group[];
  farWall: THREE.Group;
  update: (playerZ: number) => void;
  dispose: () => void;
}

/**
 * Recreates the exact physical kickboxing gym from Reference Photos 1 & 2
 * (de-mirrored so there are no duplicate windows/people!):
 * - Bright lime-green walls
 * - Red & blue interlocking EVA puzzle mats checkerboard floor
 * - Dark grey border strip on right side under hanging heavy bags
 * - Left wall: OSB particleboard wooden storage ledge, boxing gloves, blue water jug,
 *   sports bags, large white-framed windows & Ukrainian flag hanging between windows
 * - Right wall: White/light-grey partition walls, hanging heavy black punching bags
 *   on silver chains, metal equipment shelf, horizontal wall mirror with grey foam
 *   wall padding & small framed B&W boxing photo above it
 * - White drop-ceiling grid with bright rectangular fluorescent panel lights
 * - Distant lime-green wall with white-framed exit doorway
 */
export function buildGymEnvironment(textures: GymTexturePack): GymEnvironment {
  const group = new THREE.Group();
  const disposables: (THREE.BufferGeometry | THREE.Material)[] = [];

  const track = <T extends THREE.BufferGeometry | THREE.Material>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Shared matte retro-voxel materials with balanced roughness & restrained glow
  const matFloorMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.matFloor,
      color: 0xffffff,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );
  const darkFloorMat = track(new THREE.MeshStandardMaterial({ color: 0x2f343b, roughness: 0.92, metalness: 0.0 }));
  const matBorderMat = track(new THREE.MeshStandardMaterial({ color: 0x1e2126, roughness: 0.92 }));
  const greenWallMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.greenWall,
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );
  const osbMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.osbWood,
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );
  const whitePartitionMat = track(new THREE.MeshStandardMaterial({ color: 0xc9d0d6, roughness: 0.88, metalness: 0.0 }));
  const whiteFrameMat = track(new THREE.MeshStandardMaterial({ color: 0xd9e0e6, roughness: 0.8, metalness: 0.0 }));
  const ceilingMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.ceiling,
      color: 0xffffff,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );
  const lightPanelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe6e8df,
      emissive: 0xffecc0,
      emissiveIntensity: 0.45,
      roughness: 0.72,
    }),
  );
  const windowGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x82b8e0,
      emissive: 0x5c9cd1,
      emissiveIntensity: 0.24,
      roughness: 0.55,
      metalness: 0.05,
    }),
  );
  const mirrorMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.mirror,
      color: 0xffffff,
      roughness: 0.52,
      metalness: 0.25,
    }),
  );
  const foamPadMat = track(new THREE.MeshStandardMaterial({ color: 0x6f7780, roughness: 0.92 }));
  const heavyBagMat = track(new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.78, metalness: 0.04 }));
  const chainMat = track(new THREE.MeshStandardMaterial({ color: 0x99a3ad, roughness: 0.52, metalness: 0.52 }));
  const rackMetalMat = track(new THREE.MeshStandardMaterial({ color: 0x7c858f, roughness: 0.62, metalness: 0.35 }));
  const waterJugMat = track(new THREE.MeshStandardMaterial({ color: 0x1f6fc2, roughness: 0.48, metalness: 0.05, transparent: true, opacity: 0.92 }));
  const glovePinkMat = track(new THREE.MeshStandardMaterial({ color: 0xcf3276, roughness: 0.72 }));
  const gloveRedMat = track(new THREE.MeshStandardMaterial({ color: 0xc41e2f, roughness: 0.72 }));
  const gloveBlackMat = track(new THREE.MeshStandardMaterial({ color: 0x1d2026, roughness: 0.78 }));
  const bagBlueMat = track(new THREE.MeshStandardMaterial({ color: 0x1b4280, roughness: 0.88 }));
  const flagMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.flag,
      color: 0xffffff,
      roughness: 0.9,
      side: THREE.DoubleSide,
    }),
  );
  const photoMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.boxingPhoto,
      color: 0xffffff,
      roughness: 0.75,
    }),
  );

  // Shared geometries
  const floorGeo = track(new THREE.PlaneGeometry(8.6, SEGMENT_LENGTH));
  const darkFloorGeo = track(new THREE.PlaneGeometry(2.6, SEGMENT_LENGTH));
  const borderStripGeo = track(new THREE.BoxGeometry(0.18, 0.06, SEGMENT_LENGTH));
  const leftWallUpperGeo = track(new THREE.BoxGeometry(0.4, 5.4, SEGMENT_LENGTH));
  const rightWallGeo = track(new THREE.BoxGeometry(0.4, 6.2, SEGMENT_LENGTH));
  const osbLedgeGeo = track(new THREE.BoxGeometry(1.15, 1.38, SEGMENT_LENGTH));
  const ceilingGeo = track(new THREE.PlaneGeometry(13.2, SEGMENT_LENGTH));
  const lightPanelGeo = track(new THREE.BoxGeometry(1.5, 0.1, 2.5));
  const partitionGeo = track(new THREE.BoxGeometry(1.65, 3.3, 0.55));
  const bagCylGeo = track(new THREE.BoxGeometry(0.76, 2.25, 0.76)); // Voxel chunky punching bag
  const chainGeo = track(new THREE.BoxGeometry(0.08, 2.0, 0.08));

  const createSegment = (index: number): THREE.Group => {
    const seg = new THREE.Group();

    // 1. Red & Blue interlocking EVA puzzle mats floor
    const floor = new THREE.Mesh(floorGeo, matFloorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0);
    floor.receiveShadow = true;
    seg.add(floor);

    // Dark border strips flanking the mats (just like Photo 1 right edge)
    const leftStrip = new THREE.Mesh(borderStripGeo, matBorderMat);
    leftStrip.position.set(-4.35, 0.03, 0);
    seg.add(leftStrip);
    const rightStrip = new THREE.Mesh(borderStripGeo, matBorderMat);
    rightStrip.position.set(4.35, 0.03, 0);
    seg.add(rightStrip);

    // Exposed dark grey gym sub-floor corridor along far right near white partitions
    const sideFloor = new THREE.Mesh(darkFloorGeo, darkFloorMat);
    sideFloor.rotation.x = -Math.PI / 2;
    sideFloor.position.set(5.6, -0.02, 0);
    sideFloor.receiveShadow = true;
    seg.add(sideFloor);

    // 2. Left side: OSB particleboard wooden storage ledge + bright lime-green wall + white windows + Ukrainian flag
    const osbLedge = new THREE.Mesh(osbLedgeGeo, osbMat);
    osbLedge.position.set(-4.92, 0.69, 0);
    osbLedge.receiveShadow = true;
    osbLedge.castShadow = true;
    seg.add(osbLedge);

    // Wooden ledge top cap
    const ledgeCap = new THREE.Mesh(track(new THREE.BoxGeometry(1.24, 0.09, SEGMENT_LENGTH)), osbMat);
    ledgeCap.position.set(-4.92, 1.4, 0);
    seg.add(ledgeCap);

    // Upper lime-green wall behind ledge
    const leftWall = new THREE.Mesh(leftWallUpperGeo, greenWallMat);
    leftWall.position.set(-5.7, 3.6, 0);
    leftWall.receiveShadow = true;
    seg.add(leftWall);

    // Large white-framed windows along left green wall (2 per segment)
    for (const wz of [-6.8, 6.8]) {
      const winGroup = new THREE.Group();
      winGroup.position.set(-5.42, 3.45, wz);
      // Window frame outer
      winGroup.add(new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 2.75, 4.6)), whiteFrameMat));
      // Glowing bright sky pane
      const glass = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 2.42, 4.25)), windowGlassMat);
      winGroup.add(glass);
      // Mullion dividers
      const vBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 2.46, 0.14)), whiteFrameMat);
      winGroup.add(vBar);
      const hBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 0.14, 4.3)), whiteFrameMat);
      hBar.position.y = 0.25;
      winGroup.add(hBar);
      seg.add(winGroup);
    }

    // Ukrainian flag hanging on the lime-green wall between windows (Photo 1 signature detail!)
    const flagMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 1.9, 3.1)), flagMat);
    flagMesh.position.set(-5.42, 3.55, 0);
    seg.add(flagMesh);

    // Props resting on top of the OSB wooden ledge (gloves, water jug, sports bags, rollers)
    const waterJug = new THREE.Group();
    waterJug.position.set(-4.72, 1.44, -2.5);
    const jugBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.62, 0.46)), waterJugMat);
    jugBody.position.y = 0.31;
    const jugNeck = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.16, 0.18)), waterJugMat);
    jugNeck.position.y = 0.68;
    const jugCap = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.08, 0.22)), whiteFrameMat);
    jugCap.position.y = 0.78;
    waterJug.add(jugBody, jugNeck, jugCap);
    seg.add(waterJug);

    // Composite voxel boxing gloves pairs resting on the OSB ledge
    const gloveConfigs = [
      { z: -8.2, mat: glovePinkMat },
      { z: -7.0, mat: gloveBlackMat },
      { z: 3.4, mat: gloveRedMat },
      { z: 4.6, mat: glovePinkMat },
    ];
    for (const gc of gloveConfigs) {
      const glovePair = new THREE.Group();
      glovePair.position.set(-4.66, 1.44, gc.z);
      const fist = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.24, 0.34)), gc.mat);
      fist.position.set(0, 0.14, 0);
      const thumb = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.15, 0.16)), gc.mat);
      thumb.position.set(0.16, 0.1, 0.08);
      const cuff = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.12, 0.22)), whiteFrameMat);
      cuff.position.set(0, 0.08, -0.22);
      glovePair.add(fist, thumb, cuff);
      seg.add(glovePair);
    }

    // Composite voxel sports bags with straps on ledge
    const makeLedgeBag = (z: number, bodyMat: THREE.Material) => {
      const b = new THREE.Group();
      b.position.set(-4.78, 1.44, z);
      const main = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.42, 1.1)), bodyMat);
      main.position.y = 0.21;
      const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.08, 0.14)), whiteFrameMat);
      stripe.position.set(0, 0.21, -0.26);
      const stripe2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.08, 0.14)), whiteFrameMat);
      stripe2.position.set(0, 0.21, 0.26);
      const handle = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.14, 0.46)), gloveBlackMat);
      handle.position.y = 0.46;
      b.add(main, stripe, stripe2, handle);
      return b;
    };
    seg.add(makeLedgeBag(8.6, bagBlueMat));
    seg.add(makeLedgeBag(-10.5, gloveBlackMat));

    // 3. Right side: Lime-green back wall, white partitions, mirror w/ foam padding & B&W photo, hanging heavy bag
    const rightWall = new THREE.Mesh(rightWallGeo, greenWallMat);
    rightWall.position.set(6.7, 3.1, 0);
    rightWall.receiveShadow = true;
    seg.add(rightWall);

    // Alternating mirror bay (Photo 2) & white partition bay (Photo 1)
    if (index % 2 === 0) {
      // Long wall mirror flanked by grey foam wall padding (Photo 2 background)
      const mirrorPane = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 2.55, 9.6)), mirrorMat);
      mirrorPane.position.set(6.42, 2.05, -3.5);
      seg.add(mirrorPane);

      const padLeft = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 2.8, 1.8)), foamPadMat);
      padLeft.position.set(6.42, 1.9, -9.2);
      const padRight = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 2.8, 1.8)), foamPadMat);
      padRight.position.set(6.42, 1.9, 2.2);
      seg.add(padLeft, padRight);

      // Framed black-and-white boxing photo mounted high on the lime green wall (Photo 2!)
      const photoFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.25, 1.05)), gloveBlackMat);
      photoFrame.position.set(6.45, 4.45, -3.5);
      const photoArt = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 1.08, 0.88)), photoMat);
      photoArt.position.set(6.44, 4.45, -3.5);
      seg.add(photoFrame, photoArt);
    }

    // White partition walls sticking out on the right side (Photo 1!)
    for (const pz of [5.8, 11.4]) {
      const part = new THREE.Mesh(partitionGeo, whitePartitionMat);
      part.position.set(5.85, 1.65, pz);
      part.castShadow = true;
      part.receiveShadow = true;
      seg.add(part);
    }

    // Decorative side heavy black punching bag hanging on right edge (Photo 1 right foreground)
    const sideBagGroup = new THREE.Group();
    sideBagGroup.position.set(4.85, 0, -0.5);
    const bagBody = new THREE.Mesh(bagCylGeo, heavyBagMat);
    bagBody.position.y = 2.08;
    bagBody.castShadow = true;
    const bagBand = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 0.24, 0.8)), gloveRedMat);
    bagBand.position.y = 2.0;
    const bagChain = new THREE.Mesh(chainGeo, chainMat);
    bagChain.position.y = 4.2;
    const bagMount = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.14, 0.28)), rackMetalMat);
    bagMount.position.y = 5.2;
    sideBagGroup.add(bagBody, bagBand, bagChain, bagMount);
    seg.add(sideBagGroup);

    // Metal storage rack further along right edge (Photo 1 mid-right background)
    const rack = new THREE.Group();
    rack.position.set(6.05, 0, 8.6);
    for (const dx of [-0.35, 0.35]) {
      for (const dz of [-0.7, 0.7]) {
        const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 2.5, 0.08)), rackMetalMat);
        post.position.set(dx, 1.25, dz);
        rack.add(post);
      }
    }
    for (const sy of [0.6, 1.35, 2.1]) {
      const shelf = new THREE.Mesh(track(new THREE.BoxGeometry(0.82, 0.06, 1.55)), rackMetalMat);
      shelf.position.y = sy;
      rack.add(shelf);
    }
    const rackBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.35, 0.6)), gloveRedMat);
    rackBox.position.set(0, 1.56, -0.2);
    rack.add(rackBox);
    seg.add(rack);

    // 4. White drop-ceiling grid with bright rectangular fluorescent panel lights (Photo 1)
    const ceil = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(0.5, 5.95, 0);
    seg.add(ceil);

    for (const lz of [-8.2, 0, 8.2]) {
      for (const lx of [-2.2, 2.5]) {
        const panel = new THREE.Mesh(lightPanelGeo, lightPanelMat);
        panel.position.set(lx, 5.88, lz);
        seg.add(panel);
      }
    }

    // Subtle green ceiling header beam marking each gym bay
    const beam = new THREE.Mesh(track(new THREE.BoxGeometry(12.8, 0.45, 0.45)), greenWallMat);
    beam.position.set(0.5, 5.75, -SEGMENT_LENGTH / 2 + 0.25);
    seg.add(beam);

    return seg;
  };

  const segments: THREE.Group[] = [];
  for (let i = 0; i < SEGMENT_COUNT; i++) {
    const seg = createSegment(i);
    seg.position.z = 16 - i * SEGMENT_LENGTH;
    group.add(seg);
    segments.push(seg);
  }

  // Far end wall with iconic white-framed doorway from Photo 1 (always stays ahead of player in horizon fog)
  const farWall = new THREE.Group();
  const fw = new THREE.Mesh(track(new THREE.BoxGeometry(14, 6.4, 0.5)), greenWallMat);
  fw.position.set(0.5, 3.2, 0);
  farWall.add(fw);
  // White doorway frame
  const doorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 3.35, 0.62)), whiteFrameMat);
  doorFrame.position.set(0.4, 1.67, 0);
  const doorGlow = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.15, 3.05, 0.68)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0xd2e0bd,
        emissive: 0xaac487,
        emissiveIntensity: 0.25,
        roughness: 0.78,
      }),
    ),
  );
  doorGlow.position.set(0.4, 1.54, 0);
  farWall.add(doorFrame, doorGlow);
  farWall.position.z = -95;
  group.add(farWall);

  const update = (playerZ: number) => {
    // Recycle gym segments smoothly behind the player to create an infinite gym corridor
    for (const seg of segments) {
      if (seg.position.z > playerZ + SEGMENT_LENGTH * 1.15) {
        let minZ = Infinity;
        for (const s of segments) {
          if (s.position.z < minZ) minZ = s.position.z;
        }
        seg.position.z = minZ - SEGMENT_LENGTH;
      }
    }
    // Keep the far white-framed doorway wall anchored at the distant horizon
    farWall.position.z = playerZ - 98;
  };

  return {
    group,
    segments,
    farWall,
    update,
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}
