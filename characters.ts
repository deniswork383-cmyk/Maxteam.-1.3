import * as THREE from 'three';

export interface MagicShieldRig {
  group: THREE.Group;
  sphere: THREE.Mesh;
  wireRing: THREE.Mesh;
  runeDiscTop: THREE.Mesh;
  runeDiscFront: THREE.Mesh;
  sparks: THREE.Group;
  update: (totalTime: number, active: boolean, remainingRatio: number) => void;
}

export interface CharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  stick?: THREE.Group;
  rageAura?: THREE.Group;
  rageEyeMat?: THREE.MeshStandardMaterial;
  shadow: THREE.Mesh;
  materials: THREE.MeshStandardMaterial[];
}

function makeVoxelBox(
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  castShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * CHARACTER 1: OLEKSII POKRYSHKA
 * - Young male kickboxing trainee, warm light-tan skin (light, not overly pale)
 * - Short brown hair
 * - BLACK T-SHIRT (restored!)
 * - RED Fairtex Muay Thai / kickboxing shorts with bright YELLOW "FAIRTEX" strictly on FRONT (+Z)
 */
export function buildOleksiiCharacter(
  shortsFrontTexture: THREE.CanvasTexture,
  _bareTorsoTexture: THREE.CanvasTexture,
  shadowTexture: THREE.CanvasTexture,
): CharacterRig {
  // Warm light-tan skin (light, just not pale!)
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfa980, roughness: 0.84, metalness: 0.0 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x5c3a24, roughness: 0.92, metalness: 0.0 });
  const hairLightMat = new THREE.MeshStandardMaterial({ color: 0x734a2e, roughness: 0.92, metalness: 0.0 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.92, metalness: 0.0 });
  const shortsRedSideMat = new THREE.MeshStandardMaterial({ color: 0xc71826, roughness: 0.76, metalness: 0.02 });
  const shortsRedFrontMat = new THREE.MeshStandardMaterial({
    map: shortsFrontTexture,
    color: 0xffffff,
    roughness: 0.74,
    metalness: 0.02,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0be24, roughness: 0.48, metalness: 0.35 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf0f2f5, roughness: 0.75 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.65 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0xc45e5e, roughness: 0.82 });

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 16),
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  const torso = new THREE.Group();
  torso.position.y = 0.88;
  bodyPivot.add(torso);

  // Red Fairtex Muay Thai shorts pelvis block
  // BoxGeometry face order: [+X right, -X left, +Y top, -Y bottom, +Z FRONT, -Z BACK]
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.31, 0.33), [
    shortsRedSideMat,
    shortsRedSideMat,
    goldMat,
    shortsRedSideMat,
    shortsRedFrontMat,
    shortsRedSideMat,
  ]);
  pelvis.position.y = 0.03;
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  torso.add(pelvis);

  // Restored BLACK T-SHIRT chest & collar
  torso.add(makeVoxelBox(0.55, 0.48, 0.33, shirtMat, 0, 0.41, 0));
  torso.add(makeVoxelBox(0.24, 0.06, 0.34, skinMat, 0, 0.63, 0));

  // Head
  const head = new THREE.Group();
  head.position.y = 0.66;
  torso.add(head);

  head.add(makeVoxelBox(0.18, 0.1, 0.18, skinMat, 0, 0.03, 0));
  head.add(makeVoxelBox(0.46, 0.44, 0.42, skinMat, 0, 0.28, 0));
  head.add(makeVoxelBox(0.06, 0.12, 0.1, skinMat, -0.25, 0.28, -0.02));
  head.add(makeVoxelBox(0.06, 0.12, 0.1, skinMat, 0.25, 0.28, -0.02));

  // Short brown hair
  head.add(makeVoxelBox(0.5, 0.14, 0.46, hairMat, 0, 0.49, 0));
  head.add(makeVoxelBox(0.48, 0.3, 0.11, hairMat, 0, 0.33, -0.2));
  head.add(makeVoxelBox(0.07, 0.18, 0.26, hairMat, -0.23, 0.39, -0.04));
  head.add(makeVoxelBox(0.07, 0.18, 0.26, hairMat, 0.23, 0.39, -0.04));
  head.add(makeVoxelBox(0.24, 0.09, 0.09, hairMat, -0.1, 0.43, 0.22));
  head.add(makeVoxelBox(0.2, 0.07, 0.09, hairLightMat, 0.1, 0.44, 0.22));
  head.add(makeVoxelBox(0.14, 0.06, 0.14, hairLightMat, -0.08, 0.56, 0.05));

  // Face
  head.add(makeVoxelBox(0.09, 0.09, 0.03, eyeWhiteMat, -0.1, 0.29, 0.21, false));
  head.add(makeVoxelBox(0.09, 0.09, 0.03, eyeWhiteMat, 0.1, 0.29, 0.21, false));
  head.add(makeVoxelBox(0.05, 0.06, 0.04, pupilMat, -0.1, 0.29, 0.22, false));
  head.add(makeVoxelBox(0.05, 0.06, 0.04, pupilMat, 0.1, 0.29, 0.22, false));
  head.add(makeVoxelBox(0.1, 0.03, 0.03, hairMat, -0.1, 0.36, 0.215, false));
  head.add(makeVoxelBox(0.1, 0.03, 0.03, hairMat, 0.1, 0.36, 0.215, false));
  head.add(makeVoxelBox(0.13, 0.05, 0.03, mouthMat, 0, 0.16, 0.21, false));

  // Arms with black T-shirt short sleeves & warm light-tan forearms
  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.355, 0.55, 0);
    arm.add(makeVoxelBox(0.185, 0.22, 0.185, shirtMat, 0, -0.09, 0));
    arm.add(makeVoxelBox(0.14, 0.34, 0.14, skinMat, 0, -0.35, 0));
    arm.add(makeVoxelBox(0.14, 0.12, 0.15, skinMat, 0, -0.56, 0.01));
    torso.add(arm);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Legs with red Muay Thai shorts thighs & gold bottom hem
  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.145, 0.84, 0);
    leg.add(makeVoxelBox(0.25, 0.24, 0.28, shortsRedSideMat, 0, -0.12, 0));
    leg.add(makeVoxelBox(0.256, 0.045, 0.286, goldMat, 0, -0.23, 0));
    leg.add(makeVoxelBox(0.16, 0.48, 0.16, skinMat, 0, -0.5, 0));
    leg.add(makeVoxelBox(0.17, 0.1, 0.26, skinMat, 0, -0.79, 0.05));
    bodyPivot.add(leg);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  root.rotation.y = Math.PI;

  return {
    root,
    bodyPivot,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    shadow,
    materials: [skinMat, hairMat, hairLightMat, shirtMat, shortsRedSideMat, shortsRedFrontMat, goldMat],
  };
}

/**
 * ALTER EGO: Lesha Pokryshka — Alter Ego
 * - Completely separate character model from original Oleksii Pokryshka
 * - Elegant tailored BLACK SUIT (jacket, lapels, white dress shirt V-front,
 *   crimson-red silk tie, gold pocket square, gold buttons, gold wristwatch,
 *   black trousers & dark dress shoes)
 * - Same warm light-tan skin & recognizable Lesha vibe with sleek dark sunglasses & styled brown hair
 */
export function buildLeshaAlterEgoCharacter(shadowTexture: THREE.CanvasTexture): CharacterRig {
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfa980, roughness: 0.84, metalness: 0.0 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x452b1a, roughness: 0.9, metalness: 0.0 });
  const hairLightMat = new THREE.MeshStandardMaterial({ color: 0x633f26, roughness: 0.9, metalness: 0.0 });
  const suitBlackMat = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.82, metalness: 0.06 });
  const suitLapelMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.72, metalness: 0.1 });
  const shirtWhiteMat = new THREE.MeshStandardMaterial({ color: 0xe6ebf0, roughness: 0.86, metalness: 0.0 });
  const tieRedMat = new THREE.MeshStandardMaterial({ color: 0xb81d32, roughness: 0.72, metalness: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0be24, roughness: 0.42, metalness: 0.55 });
  const shadesMat = new THREE.MeshStandardMaterial({ color: 0x0f1218, roughness: 0.45, metalness: 0.35 });
  const shadesRimMat = new THREE.MeshStandardMaterial({ color: 0xd9ad26, roughness: 0.4, metalness: 0.55 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0e1014, roughness: 0.52, metalness: 0.18 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0xb85858, roughness: 0.8 });

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.56, 16),
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.56,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  const torso = new THREE.Group();
  torso.position.y = 0.88;
  bodyPivot.add(torso);

  // Tailored black suit waist / pelvis with gold belt buckle
  torso.add(makeVoxelBox(0.56, 0.25, 0.34, suitBlackMat, 0, 0.05, 0));
  torso.add(makeVoxelBox(0.57, 0.06, 0.35, suitLapelMat, 0, 0.15, 0));
  torso.add(makeVoxelBox(0.11, 0.07, 0.04, goldMat, 0, 0.15, 0.17, false));

  // Elegant black suit jacket torso
  torso.add(makeVoxelBox(0.58, 0.5, 0.35, suitBlackMat, 0, 0.42, 0));
  // Crisp coat tail flare behind (-Z)
  torso.add(makeVoxelBox(0.56, 0.22, 0.06, suitBlackMat, 0, 0.1, -0.17));
  // Raised tailored lapels framing the front V-neck (+Z)
  torso.add(makeVoxelBox(0.13, 0.38, 0.04, suitLapelMat, -0.16, 0.47, 0.175, false));
  torso.add(makeVoxelBox(0.13, 0.38, 0.04, suitLapelMat, 0.16, 0.47, 0.175, false));
  // White dress shirt front panel & collar
  torso.add(makeVoxelBox(0.22, 0.42, 0.03, shirtWhiteMat, 0, 0.46, 0.17, false));
  torso.add(makeVoxelBox(0.28, 0.06, 0.35, shirtWhiteMat, 0, 0.65, 0));
  // Crimson silk tie & knot
  torso.add(makeVoxelBox(0.08, 0.07, 0.045, tieRedMat, 0, 0.6, 0.184, false));
  torso.add(makeVoxelBox(0.068, 0.3, 0.04, tieRedMat, 0, 0.42, 0.184, false));
  torso.add(makeVoxelBox(0.05, 0.05, 0.04, goldMat, 0, 0.42, 0.19, false)); // Gold tie clip
  // Gold & crimson pocket square on chest left (+X front side)
  torso.add(makeVoxelBox(0.09, 0.045, 0.03, goldMat, 0.175, 0.54, 0.19, false));
  torso.add(makeVoxelBox(0.05, 0.04, 0.03, tieRedMat, 0.19, 0.57, 0.19, false));
  // Two gold jacket buttons
  torso.add(makeVoxelBox(0.04, 0.04, 0.03, goldMat, 0, 0.27, 0.182, false));
  torso.add(makeVoxelBox(0.04, 0.04, 0.03, goldMat, 0, 0.2, 0.182, false));

  // Head
  const head = new THREE.Group();
  head.position.y = 0.67;
  torso.add(head);

  head.add(makeVoxelBox(0.18, 0.1, 0.18, skinMat, 0, 0.03, 0));
  head.add(makeVoxelBox(0.46, 0.44, 0.42, skinMat, 0, 0.28, 0));
  head.add(makeVoxelBox(0.06, 0.12, 0.1, skinMat, -0.25, 0.28, -0.02));
  head.add(makeVoxelBox(0.06, 0.12, 0.1, skinMat, 0.25, 0.28, -0.02));

  // Styled slicked-back executive dark brown hair
  head.add(makeVoxelBox(0.5, 0.14, 0.46, hairMat, 0, 0.5, 0));
  head.add(makeVoxelBox(0.48, 0.31, 0.12, hairMat, 0, 0.33, -0.2));
  head.add(makeVoxelBox(0.07, 0.18, 0.27, hairMat, -0.23, 0.39, -0.04));
  head.add(makeVoxelBox(0.07, 0.18, 0.27, hairMat, 0.23, 0.39, -0.04));
  head.add(makeVoxelBox(0.38, 0.09, 0.13, hairLightMat, 0, 0.55, 0.16));
  head.add(makeVoxelBox(0.24, 0.07, 0.22, hairLightMat, -0.09, 0.57, 0.02));
  head.add(makeVoxelBox(0.16, 0.06, 0.14, hairMat, 0.13, 0.56, 0.06));

  // Stylish dark executive sunglasses with thin gold bridge/temples
  head.add(makeVoxelBox(0.15, 0.095, 0.04, shadesMat, -0.11, 0.3, 0.22, false));
  head.add(makeVoxelBox(0.15, 0.095, 0.04, shadesMat, 0.11, 0.3, 0.22, false));
  head.add(makeVoxelBox(0.44, 0.025, 0.03, shadesRimMat, 0, 0.34, 0.222, false));
  head.add(makeVoxelBox(0.06, 0.025, 0.03, shadesRimMat, 0, 0.3, 0.226, false));
  head.add(makeVoxelBox(0.03, 0.025, 0.22, shadesRimMat, -0.235, 0.31, 0.1, false));
  head.add(makeVoxelBox(0.03, 0.025, 0.22, shadesRimMat, 0.235, 0.31, 0.1, false));
  // Subtle smirk
  head.add(makeVoxelBox(0.13, 0.04, 0.03, mouthMat, 0.02, 0.16, 0.21, false));

  // Tailored black suit sleeves, crisp white shirt cuffs, warm tan hands & gold wristwatch
  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.37, 0.57, 0);
    arm.add(makeVoxelBox(0.2, 0.44, 0.2, suitBlackMat, 0, -0.2, 0));
    arm.add(makeVoxelBox(0.17, 0.055, 0.17, shirtWhiteMat, 0, -0.44, 0));
    if (side === -1) {
      arm.add(makeVoxelBox(0.165, 0.045, 0.165, goldMat, 0, -0.48, 0));
    }
    arm.add(makeVoxelBox(0.145, 0.13, 0.15, skinMat, 0, -0.55, 0.01));
    torso.add(arm);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Tailored black suit trousers & sleek dark dress shoes
  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.15, 0.85, 0);
    leg.add(makeVoxelBox(0.24, 0.72, 0.25, suitBlackMat, 0, -0.36, 0));
    leg.add(makeVoxelBox(0.25, 0.04, 0.26, suitLapelMat, 0, -0.7, 0));
    leg.add(makeVoxelBox(0.19, 0.12, 0.32, shoeMat, 0, -0.79, 0.05));
    bodyPivot.add(leg);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  root.rotation.y = Math.PI;

  return {
    root,
    bodyPivot,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    shadow,
    materials: [
      skinMat,
      hairMat,
      hairLightMat,
      suitBlackMat,
      suitLapelMat,
      shirtWhiteMat,
      tieRedMat,
      goldMat,
      shadesMat,
      shadesRimMat,
      shoeMat,
    ],
  };
}

/** Chunky retro-voxel hamburger projectile for Lesha Pokryshka — Alter Ego */
export function buildHamburgerMesh(): THREE.Group {
  const g = new THREE.Group();
  const bunMat = new THREE.MeshStandardMaterial({ color: 0xd9923b, roughness: 0.82 });
  const seedMat = new THREE.MeshStandardMaterial({ color: 0xf7e7be, roughness: 0.88 });
  const lettuceMat = new THREE.MeshStandardMaterial({ color: 0x4fb32e, roughness: 0.85 });
  const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xffcf2e, roughness: 0.75 });
  const pattyMat = new THREE.MeshStandardMaterial({ color: 0x5c2c16, roughness: 0.9 });
  const tomatoMat = new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.78 });

  // Bottom bun
  g.add(makeVoxelBox(0.56, 0.12, 0.56, bunMat, 0, -0.18, 0));
  // Juicy patty
  g.add(makeVoxelBox(0.6, 0.13, 0.6, pattyMat, 0, -0.05, 0));
  // Melted cheddar slice slightly rotated
  const cheese = makeVoxelBox(0.58, 0.05, 0.58, cheeseMat, 0, 0.04, 0);
  cheese.rotation.y = 0.25;
  g.add(cheese);
  // Tomato & crispy lettuce
  g.add(makeVoxelBox(0.52, 0.06, 0.52, tomatoMat, 0, 0.09, 0));
  g.add(makeVoxelBox(0.62, 0.06, 0.62, lettuceMat, 0, 0.14, 0));
  // Rounded-feel stacked voxel top bun
  g.add(makeVoxelBox(0.56, 0.12, 0.56, bunMat, 0, 0.22, 0));
  g.add(makeVoxelBox(0.42, 0.07, 0.42, bunMat, 0, 0.3, 0));
  // Sesame seeds
  g.add(makeVoxelBox(0.06, 0.025, 0.04, seedMat, -0.11, 0.34, 0.08, false));
  g.add(makeVoxelBox(0.06, 0.025, 0.04, seedMat, 0.1, 0.34, -0.06, false));
  g.add(makeVoxelBox(0.05, 0.025, 0.04, seedMat, 0.0, 0.34, 0.12, false));
  return g;
}

/** Chunky retro-voxel french fries carton projectile for Lesha Pokryshka — Alter Ego */
export function buildFrenchFriesMesh(): THREE.Group {
  const g = new THREE.Group();
  const cartonMat = new THREE.MeshStandardMaterial({ color: 0xcc1d2c, roughness: 0.8 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf5c729, roughness: 0.72 });
  const fryMat = new THREE.MeshStandardMaterial({ color: 0xf5be2a, roughness: 0.8 });
  const fryLightMat = new THREE.MeshStandardMaterial({ color: 0xffdc6b, roughness: 0.8 });

  // Red carton base & upper lip
  g.add(makeVoxelBox(0.42, 0.42, 0.24, cartonMat, 0, -0.05, 0));
  g.add(makeVoxelBox(0.46, 0.08, 0.26, cartonMat, 0, 0.14, 0));
  // Bold golden front badge stripe
  g.add(makeVoxelBox(0.24, 0.16, 0.26, stripeMat, 0, -0.06, 0, false));

  // Staggered crispy golden french fries sticking out
  const fries = [
    { x: -0.15, h: 0.38, y: 0.3, rz: 0.14, m: fryMat },
    { x: -0.09, h: 0.48, y: 0.36, rz: 0.06, m: fryLightMat },
    { x: -0.02, h: 0.52, y: 0.39, rz: -0.03, m: fryMat },
    { x: 0.05, h: 0.46, y: 0.35, rz: 0.04, m: fryLightMat },
    { x: 0.12, h: 0.42, y: 0.32, rz: -0.12, m: fryMat },
    { x: -0.05, h: 0.44, y: 0.33, rz: -0.08, m: fryMat, z: -0.06 },
    { x: 0.08, h: 0.49, y: 0.37, rz: 0.09, m: fryLightMat, z: 0.06 },
  ];
  for (const f of fries) {
    const fry = makeVoxelBox(0.065, f.h, 0.065, f.m, f.x, f.y, f.z ?? 0);
    fry.rotation.z = f.rz;
    g.add(fry);
  }
  return g;
}

/**
 * CHARACTER 2: CHUMAK
 * - Burgundy sleeveless sports shirt (tank top) with yellow/gold trim
 * - Red kickboxing shorts
 * - Short fluffy dark brown hair
 * - Muscular sleeveless voxel arms
 */
export function buildChumakCharacter(
  tankTexture: THREE.CanvasTexture,
  shadowTexture: THREE.CanvasTexture,
): CharacterRig {
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2b08a, roughness: 0.84, metalness: 0.0 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x382822, roughness: 0.92, metalness: 0.0 });
  const hairLightMat = new THREE.MeshStandardMaterial({ color: 0x4e3930, roughness: 0.92, metalness: 0.0 });
  const burgundyMat = new THREE.MeshStandardMaterial({ color: 0x851b29, roughness: 0.86, metalness: 0.0 });
  const tankFrontMat = new THREE.MeshStandardMaterial({
    map: tankTexture,
    color: 0xffffff,
    roughness: 0.84,
    metalness: 0.02,
  });
  const shortsRedMat = new THREE.MeshStandardMaterial({ color: 0xb01a2e, roughness: 0.78, metalness: 0.02 });
  const yellowTrimMat = new THREE.MeshStandardMaterial({ color: 0xebbc2e, roughness: 0.52, metalness: 0.25 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf0f2f5, roughness: 0.75 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.65 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0xbe6060, roughness: 0.82 });

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.scale.set(1.03, 1.01, 1.03);
  root.add(bodyPivot);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.58, 16),
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.56,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  const torso = new THREE.Group();
  torso.position.y = 0.88;
  bodyPivot.add(torso);

  torso.add(makeVoxelBox(0.54, 0.25, 0.32, shortsRedMat, 0, 0.04, 0));

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 0.34), [
    burgundyMat,
    burgundyMat,
    yellowTrimMat,
    burgundyMat,
    tankFrontMat,
    tankFrontMat,
  ]);
  chest.position.y = 0.39;
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  const head = new THREE.Group();
  head.position.y = 0.67;
  torso.add(head);

  head.add(makeVoxelBox(0.2, 0.1, 0.2, skinMat, 0, 0.03, 0));
  head.add(makeVoxelBox(0.46, 0.44, 0.42, skinMat, 0, 0.28, 0));
  head.add(makeVoxelBox(0.06, 0.12, 0.1, skinMat, -0.25, 0.28, -0.02));
  head.add(makeVoxelBox(0.06, 0.12, 0.1, skinMat, 0.25, 0.28, -0.02));

  head.add(makeVoxelBox(0.5, 0.15, 0.46, hairMat, 0, 0.49, 0));
  head.add(makeVoxelBox(0.48, 0.3, 0.11, hairMat, 0, 0.34, -0.2));
  head.add(makeVoxelBox(0.07, 0.17, 0.24, hairMat, -0.24, 0.39, -0.04));
  head.add(makeVoxelBox(0.07, 0.17, 0.24, hairMat, 0.24, 0.39, -0.04));
  head.add(makeVoxelBox(0.2, 0.1, 0.11, hairMat, -0.12, 0.43, 0.22));
  head.add(makeVoxelBox(0.22, 0.09, 0.11, hairLightMat, 0.1, 0.44, 0.22));
  head.add(makeVoxelBox(0.16, 0.08, 0.16, hairLightMat, 0.04, 0.56, 0.08));
  head.add(makeVoxelBox(0.14, 0.07, 0.14, hairMat, -0.12, 0.55, 0.04));

  head.add(makeVoxelBox(0.09, 0.08, 0.03, eyeWhiteMat, -0.1, 0.29, 0.21, false));
  head.add(makeVoxelBox(0.09, 0.08, 0.03, eyeWhiteMat, 0.1, 0.29, 0.21, false));
  head.add(makeVoxelBox(0.05, 0.05, 0.04, pupilMat, -0.1, 0.29, 0.22, false));
  head.add(makeVoxelBox(0.05, 0.05, 0.04, pupilMat, 0.1, 0.29, 0.22, false));
  head.add(makeVoxelBox(0.12, 0.035, 0.03, hairMat, -0.1, 0.355, 0.215, false));
  head.add(makeVoxelBox(0.12, 0.035, 0.03, hairMat, 0.1, 0.355, 0.215, false));
  head.add(makeVoxelBox(0.11, 0.035, 0.03, mouthMat, 0, 0.16, 0.21, false));

  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.37, 0.56, 0);
    arm.add(makeVoxelBox(0.19, 0.26, 0.19, skinMat, 0, -0.1, 0));
    arm.add(makeVoxelBox(0.15, 0.31, 0.15, skinMat, 0, -0.36, 0));
    arm.add(makeVoxelBox(0.15, 0.12, 0.16, skinMat, 0, -0.55, 0.01));
    torso.add(arm);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.15, 0.86, 0);
    leg.add(makeVoxelBox(0.25, 0.3, 0.27, shortsRedMat, 0, -0.15, 0));
    leg.add(makeVoxelBox(0.17, 0.46, 0.17, skinMat, 0, -0.51, 0));
    leg.add(makeVoxelBox(0.18, 0.1, 0.27, skinMat, 0, -0.81, 0.05));
    bodyPivot.add(leg);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  root.rotation.y = Math.PI;

  return {
    root,
    bodyPivot,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    shadow,
    materials: [skinMat, hairMat, hairLightMat, burgundyMat, tankFrontMat, shortsRedMat, yellowTrimMat],
  };
}

/**
 * CHARACTER 3: STAH
 * - Young male, light skin
 * - Slightly darker cream / sandy-beige short, messy hairstyle
 * - BARE UPPER BODY (NO T-SHIRT!)
 * - Dark blue kickboxing / Muay Thai shorts with yellow & gold decorative details
 * - Black backpack worn on both shoulders with clearly visible front/shoulder straps
 */
export function buildStahCharacter(
  shortsTexture: THREE.CanvasTexture,
  bareTorsoTexture: THREE.CanvasTexture,
  shadowTexture: THREE.CanvasTexture,
): CharacterRig {
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf0c7a8, roughness: 0.84, metalness: 0.0 });
  const bareTorsoFrontMat = new THREE.MeshStandardMaterial({
    map: bareTorsoTexture,
    color: 0xffffff,
    roughness: 0.84,
    metalness: 0.0,
  });
  // Slightly darker warm cream / sandy-beige hair as requested
  const hairBaseMat = new THREE.MeshStandardMaterial({ color: 0xb89f6e, roughness: 0.92, metalness: 0.0 });
  const hairLightMat = new THREE.MeshStandardMaterial({ color: 0xcbb382, roughness: 0.92, metalness: 0.0 });
  const hairShadeMat = new THREE.MeshStandardMaterial({ color: 0x947e50, roughness: 0.92, metalness: 0.0 });
  const shortsBlueSideMat = new THREE.MeshStandardMaterial({ color: 0x0e2454, roughness: 0.76, metalness: 0.02 });
  const shortsBlueFrontMat = new THREE.MeshStandardMaterial({
    map: shortsTexture,
    color: 0xffffff,
    roughness: 0.74,
    metalness: 0.02,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0be24, roughness: 0.48, metalness: 0.38 });
  const backpackMat = new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: 0.88, metalness: 0.04 });
  const backpackPocketMat = new THREE.MeshStandardMaterial({ color: 0x242830, roughness: 0.86, metalness: 0.04 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.9, metalness: 0.02 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0x828c99, roughness: 0.5, metalness: 0.45 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf0f2f5, roughness: 0.75 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x1b2430, roughness: 0.65 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0xc96464, roughness: 0.82 });

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.56, 16),
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  const torso = new THREE.Group();
  torso.position.y = 0.88;
  bodyPivot.add(torso);

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.3, 0.32), [
    shortsBlueSideMat,
    shortsBlueSideMat,
    goldMat,
    shortsBlueSideMat,
    shortsBlueFrontMat,
    shortsBlueFrontMat,
  ]);
  pelvis.position.y = 0.03;
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  torso.add(pelvis);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.47, 0.31), [
    skinMat,
    skinMat,
    skinMat,
    skinMat,
    bareTorsoFrontMat,
    skinMat,
  ]);
  chest.position.y = 0.41;
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  const backpack = new THREE.Group();
  backpack.position.set(0, 0.41, -0.25);
  backpack.add(makeVoxelBox(0.46, 0.5, 0.22, backpackMat, 0, 0, 0));
  backpack.add(makeVoxelBox(0.38, 0.07, 0.18, backpackMat, 0, 0.27, 0));
  backpack.add(makeVoxelBox(0.14, 0.06, 0.05, strapMat, 0, 0.33, 0));
  backpack.add(makeVoxelBox(0.36, 0.24, 0.07, backpackPocketMat, 0, -0.08, -0.13));
  backpack.add(makeVoxelBox(0.32, 0.025, 0.02, buckleMat, 0, 0.03, -0.168, false));
  backpack.add(makeVoxelBox(0.05, 0.05, 0.02, goldMat, 0.11, 0.01, -0.17, false));
  backpack.add(makeVoxelBox(0.05, 0.2, 0.16, backpackPocketMat, -0.245, -0.1, 0));
  backpack.add(makeVoxelBox(0.05, 0.2, 0.16, backpackPocketMat, 0.245, -0.1, 0));
  torso.add(backpack);

  for (const side of [-1, 1] as const) {
    const sx = side * 0.175;
    torso.add(makeVoxelBox(0.08, 0.045, 0.39, strapMat, sx, 0.655, -0.02));
    torso.add(makeVoxelBox(0.078, 0.44, 0.042, strapMat, sx, 0.43, 0.168));
    torso.add(makeVoxelBox(0.086, 0.045, 0.05, buckleMat, sx, 0.31, 0.172, false));
    torso.add(makeVoxelBox(0.045, 0.06, 0.38, strapMat, side * 0.268, 0.23, -0.02));
  }

  const head = new THREE.Group();
  head.position.y = 0.66;
  torso.add(head);

  head.add(makeVoxelBox(0.18, 0.1, 0.18, skinMat, 0, 0.03, 0));
  head.add(makeVoxelBox(0.46, 0.44, 0.42, skinMat, 0, 0.28, 0));
  head.add(makeVoxelBox(0.06, 0.12, 0.1, skinMat, -0.25, 0.28, -0.02));
  head.add(makeVoxelBox(0.06, 0.12, 0.1, skinMat, 0.25, 0.28, -0.02));

  head.add(makeVoxelBox(0.5, 0.14, 0.46, hairBaseMat, 0, 0.49, 0));
  head.add(makeVoxelBox(0.48, 0.29, 0.12, hairShadeMat, 0, 0.33, -0.2));
  head.add(makeVoxelBox(0.08, 0.19, 0.25, hairBaseMat, -0.24, 0.39, -0.04));
  head.add(makeVoxelBox(0.08, 0.19, 0.25, hairBaseMat, 0.24, 0.39, -0.04));
  head.add(makeVoxelBox(0.17, 0.1, 0.14, hairLightMat, -0.14, 0.56, 0.06));
  head.add(makeVoxelBox(0.16, 0.11, 0.15, hairBaseMat, 0.09, 0.57, -0.03));
  head.add(makeVoxelBox(0.13, 0.08, 0.12, hairLightMat, 0.17, 0.54, 0.11));
  head.add(makeVoxelBox(0.16, 0.09, 0.1, hairLightMat, -0.11, 0.44, 0.22));
  head.add(makeVoxelBox(0.18, 0.1, 0.1, hairBaseMat, 0.08, 0.43, 0.225));
  head.add(makeVoxelBox(0.1, 0.07, 0.09, hairShadeMat, 0.2, 0.41, 0.18));

  head.add(makeVoxelBox(0.09, 0.09, 0.03, eyeWhiteMat, -0.1, 0.29, 0.21, false));
  head.add(makeVoxelBox(0.09, 0.09, 0.03, eyeWhiteMat, 0.1, 0.29, 0.21, false));
  head.add(makeVoxelBox(0.05, 0.06, 0.04, pupilMat, -0.1, 0.29, 0.22, false));
  head.add(makeVoxelBox(0.05, 0.06, 0.04, pupilMat, 0.1, 0.29, 0.22, false));
  head.add(makeVoxelBox(0.11, 0.03, 0.03, hairShadeMat, -0.1, 0.36, 0.215, false));
  head.add(makeVoxelBox(0.11, 0.03, 0.03, hairShadeMat, 0.1, 0.36, 0.215, false));
  head.add(makeVoxelBox(0.14, 0.045, 0.03, mouthMat, 0, 0.16, 0.21, false));

  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.355, 0.55, 0);
    arm.add(makeVoxelBox(0.17, 0.24, 0.17, skinMat, 0, -0.1, 0));
    arm.add(makeVoxelBox(0.14, 0.32, 0.14, skinMat, 0, -0.35, 0));
    arm.add(makeVoxelBox(0.14, 0.12, 0.15, skinMat, 0, -0.56, 0.01));
    torso.add(arm);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.145, 0.84, 0);
    leg.add(makeVoxelBox(0.25, 0.25, 0.27, shortsBlueSideMat, 0, -0.12, 0));
    leg.add(makeVoxelBox(0.256, 0.048, 0.276, goldMat, 0, -0.23, 0));
    leg.add(makeVoxelBox(0.03, 0.24, 0.09, goldMat, side * 0.122, -0.12, 0));
    leg.add(makeVoxelBox(0.16, 0.48, 0.16, skinMat, 0, -0.5, 0));
    leg.add(makeVoxelBox(0.17, 0.1, 0.26, skinMat, 0, -0.79, 0.05));
    bodyPivot.add(leg);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  root.rotation.y = Math.PI;

  return {
    root,
    bodyPivot,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    shadow,
    materials: [
      skinMat,
      bareTorsoFrontMat,
      hairBaseMat,
      hairLightMat,
      hairShadeMat,
      shortsBlueSideMat,
      shortsBlueFrontMat,
      goldMat,
      backpackMat,
      backpackPocketMat,
      strapMat,
      buckleMat,
    ],
  };
}

/** Playful chunky voxel chocolate bar thrown by Stah */
export function buildChocolateBarMesh(chocolateTexture: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();
  const topMat = new THREE.MeshStandardMaterial({
    map: chocolateTexture,
    roughness: 0.42,
    metalness: 0.08,
  });
  const sideMat = new THREE.MeshStandardMaterial({
    color: 0x4e2715,
    roughness: 0.55,
    metalness: 0.05,
  });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.92), [
    sideMat,
    sideMat,
    topMat,
    sideMat,
    sideMat,
    sideMat,
  ]);
  bar.castShadow = true;
  bar.receiveShadow = true;
  group.add(bar);

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.46, 0.62, 16),
    new THREE.MeshBasicMaterial({
      color: 0xffe066,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = -0.05;
  group.add(halo);

  return group;
}

/**
 * Original glowing fantasy Magic Shield barrier for Chumak
 */
export function buildMagicShieldRig(runeTexture: THREE.CanvasTexture): MagicShieldRig {
  const group = new THREE.Group();
  group.visible = false;

  const sphereMat = new THREE.MeshBasicMaterial({
    color: 0xff8a1f,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1.32, 1), sphereMat);
  sphere.position.y = 1.02;
  group.add(sphere);

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xffd24d,
    wireframe: true,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  const wireRing = new THREE.Mesh(new THREE.IcosahedronGeometry(1.38, 1), wireMat);
  wireRing.position.y = 1.02;
  group.add(wireRing);

  const runeMat = new THREE.MeshBasicMaterial({
    map: runeTexture,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const runeDiscTop = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 2.45), runeMat);
  runeDiscTop.rotation.x = -Math.PI / 2;
  runeDiscTop.position.y = 0.08;
  group.add(runeDiscTop);

  const runeDiscFront = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), runeMat);
  runeDiscFront.position.set(0, 1.05, -1.05);
  group.add(runeDiscFront);

  const sparks = new THREE.Group();
  sparks.position.y = 1.02;
  const sparkGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  const orangeSparkMat = new THREE.MeshBasicMaterial({ color: 0xff8c1a });
  const goldSparkMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const m = new THREE.Mesh(sparkGeo, i % 2 === 0 ? orangeSparkMat : goldSparkMat);
    m.position.set(Math.cos(a) * 1.35, Math.sin(i * 1.7) * 0.55, Math.sin(a) * 1.35);
    sparks.add(m);
  }
  group.add(sparks);

  const update = (totalTime: number, active: boolean, remainingRatio: number) => {
    group.visible = active;
    if (!active) return;

    const popScale = remainingRatio > 0.92 ? 0.65 + (1 - (remainingRatio - 0.92) / 0.08) * 0.38 : 1.0;
    const pulse = 1 + Math.sin(totalTime * 11) * 0.04;
    group.scale.setScalar(popScale * pulse);

    const warnBlink = remainingRatio < 0.22 ? (Math.floor(totalTime * 16) % 2 === 0 ? 0.42 : 0.92) : 0.92;
    sphereMat.opacity = 0.15 * warnBlink;
    wireMat.opacity = 0.38 * warnBlink;
    runeMat.opacity = 0.72 * warnBlink;

    wireRing.rotation.y = totalTime * 1.6;
    wireRing.rotation.x = totalTime * 0.7;
    runeDiscTop.rotation.z = totalTime * 2.2;
    runeDiscFront.rotation.z = -totalTime * 2.6;
    sparks.rotation.y = totalTime * 2.9;
    sparks.rotation.z = Math.sin(totalTime * 2.0) * 0.25;
  };

  return { group, sphere, wireRing, runeDiscTop, runeDiscFront, sparks, update };
}

/**
 * COACH ARTUR with black training stick + Rage Mode fiery aura & glowing red eyes
 */
export function buildCoachArturCharacter(shadowTexture: THREE.CanvasTexture): CharacterRig {
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe8b994, roughness: 0.72, metalness: 0.0 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.88, metalness: 0.0 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x243447, roughness: 0.85, metalness: 0.05 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xeef3f7, roughness: 0.65, metalness: 0.05 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.88, metalness: 0.0 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf2f4f7, roughness: 0.5, metalness: 0.05 });
  const stickMat = new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.35, metalness: 0.25 });
  const stickGripMat = new THREE.MeshStandardMaterial({ color: 0xd93855, roughness: 0.7, metalness: 0.05 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
  const rageEyeMat = new THREE.MeshStandardMaterial({
    color: 0x14171d,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.3,
  });

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.scale.set(1.08, 1.07, 1.08);
  root.add(bodyPivot);

  const rageAura = new THREE.Group();
  rageAura.visible = false;
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.18, 24),
    new THREE.MeshBasicMaterial({
      color: 0xe62038,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.06;
  const auraShell = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 2.2, 1.15),
    new THREE.MeshBasicMaterial({
      color: 0xe62038,
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
    }),
  );
  auraShell.position.y = 1.1;
  rageAura.add(auraRing, auraShell);
  root.add(rageAura);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.66, 16),
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.58,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  const torso = new THREE.Group();
  torso.position.y = 0.88;
  bodyPivot.add(torso);

  torso.add(makeVoxelBox(0.6, 0.26, 0.36, shortsMat, 0, 0.04, 0));
  torso.add(makeVoxelBox(0.66, 0.54, 0.38, shirtMat, 0, 0.41, 0));
  torso.add(makeVoxelBox(0.68, 0.07, 0.39, stripeMat, 0, 0.54, 0));
  torso.add(makeVoxelBox(0.08, 0.34, 0.39, stripeMat, 0, 0.42, 0.01));
  const whistleMat = new THREE.MeshStandardMaterial({ color: 0xd0d7df, roughness: 0.25, metalness: 0.85 });
  torso.add(makeVoxelBox(0.07, 0.07, 0.09, whistleMat, 0, 0.47, 0.21));

  const head = new THREE.Group();
  head.position.y = 0.7;
  torso.add(head);

  head.add(makeVoxelBox(0.22, 0.1, 0.22, skinMat, 0, 0.03, 0));
  head.add(makeVoxelBox(0.48, 0.44, 0.44, skinMat, 0, 0.28, 0));
  head.add(makeVoxelBox(0.06, 0.12, 0.1, skinMat, -0.26, 0.28, -0.02));
  head.add(makeVoxelBox(0.06, 0.12, 0.1, skinMat, 0.26, 0.28, -0.02));
  head.add(makeVoxelBox(0.5, 0.14, 0.46, hairMat, 0, 0.49, 0));
  head.add(makeVoxelBox(0.5, 0.34, 0.12, hairMat, 0, 0.31, -0.19));
  head.add(makeVoxelBox(0.06, 0.16, 0.24, hairMat, -0.24, 0.39, -0.06));
  head.add(makeVoxelBox(0.06, 0.16, 0.24, hairMat, 0.24, 0.39, -0.06));
  const stubbleMat = new THREE.MeshStandardMaterial({ color: 0x5c4c40, roughness: 0.9 });
  head.add(makeVoxelBox(0.42, 0.1, 0.06, stubbleMat, 0, 0.12, 0.205, false));

  head.add(makeVoxelBox(0.09, 0.08, 0.03, eyeWhiteMat, -0.1, 0.29, 0.22, false));
  head.add(makeVoxelBox(0.09, 0.08, 0.03, eyeWhiteMat, 0.1, 0.29, 0.22, false));
  head.add(makeVoxelBox(0.05, 0.05, 0.04, rageEyeMat, -0.1, 0.29, 0.23, false));
  head.add(makeVoxelBox(0.05, 0.05, 0.04, rageEyeMat, 0.1, 0.29, 0.23, false));

  const browL = makeVoxelBox(0.14, 0.045, 0.04, hairMat, -0.1, 0.37, 0.23, false);
  browL.rotation.z = -0.28;
  head.add(browL);
  const browR = makeVoxelBox(0.14, 0.045, 0.04, hairMat, 0.1, 0.37, 0.23, false);
  browR.rotation.z = 0.28;
  head.add(browR);
  head.add(makeVoxelBox(0.16, 0.04, 0.03, hairMat, 0, 0.16, 0.225, false));

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.42, 0.58, 0);
  leftArm.add(makeVoxelBox(0.22, 0.24, 0.22, shirtMat, 0, -0.1, 0));
  leftArm.add(makeVoxelBox(0.17, 0.34, 0.17, skinMat, 0, -0.36, 0));
  leftArm.add(makeVoxelBox(0.17, 0.13, 0.17, skinMat, 0, -0.57, 0.01));
  torso.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.42, 0.58, 0);
  rightArm.add(makeVoxelBox(0.22, 0.24, 0.22, shirtMat, 0, -0.1, 0));
  rightArm.add(makeVoxelBox(0.17, 0.34, 0.17, skinMat, 0, -0.36, 0));
  rightArm.add(makeVoxelBox(0.17, 0.13, 0.17, skinMat, 0, -0.57, 0.01));
  torso.add(rightArm);

  const stick = new THREE.Group();
  stick.position.set(0.02, -0.58, 0.12);
  stick.rotation.x = Math.PI * 0.36;
  stick.add(makeVoxelBox(0.09, 0.24, 0.09, stickGripMat, 0, 0.08, 0));
  stick.add(makeVoxelBox(0.11, 0.92, 0.11, stickMat, 0, 0.66, 0));
  stick.add(makeVoxelBox(0.13, 0.1, 0.13, stickMat, 0, 1.14, 0));
  rightArm.add(stick);

  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.16, 0.86, 0);
    leg.add(makeVoxelBox(0.27, 0.3, 0.29, shortsMat, 0, -0.15, 0));
    leg.add(makeVoxelBox(0.18, 0.44, 0.18, skinMat, 0, -0.5, 0));
    leg.add(makeVoxelBox(0.2, 0.13, 0.3, shoeMat, 0, -0.79, 0.05));
    bodyPivot.add(leg);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  root.rotation.y = Math.PI;

  return {
    root,
    bodyPivot,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    stick,
    rageAura,
    rageEyeMat,
    shadow,
    materials: [skinMat, hairMat, shirtMat, stripeMat, shortsMat, shoeMat, stickMat, stickGripMat],
  };
}
