import * as THREE from 'three';

function makePixelCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
  anisotropy = 4,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/** Interlocking red & blue EVA foam puzzle mats matching Photo 1 & 2 */
export function createMatFloorTexture(anisotropy: number): THREE.CanvasTexture {
  const tilePx = 32;
  const grid = 2; // 2x2 checkerboard (red/blue)
  const size = tilePx * grid;
  const [canvas, ctx] = makePixelCanvas(size);

  const redBase = '#b81d38';
  const redLight = '#cf2947';
  const redDark = '#780f23';
  const blueBase = '#13499e';
  const blueLight = '#2160c4';
  const blueDark = '#0b2d66';

  const drawPuzzleTile = (tx: number, ty: number, isRed: boolean) => {
    const ox = tx * tilePx;
    const oy = ty * tilePx;
    ctx.fillStyle = isRed ? redBase : blueBase;
    ctx.fillRect(ox, oy, tilePx, tilePx);

    // Subtle square EVA grip pixel pattern
    ctx.fillStyle = isRed ? redLight : blueLight;
    for (let y = 3; y < tilePx - 3; y += 4) {
      for (let x = 3; x < tilePx - 3; x += 4) {
        if ((x + y) % 8 === 0) {
          ctx.fillRect(ox + x, oy + y, 2, 2);
        }
      }
    }

    // Crisp recessed border groove
    ctx.fillStyle = isRed ? redDark : blueDark;
    ctx.fillRect(ox, oy, tilePx, 1);
    ctx.fillRect(ox, oy, 1, tilePx);
    ctx.fillRect(ox + tilePx - 1, oy, 1, tilePx);
    ctx.fillRect(ox, oy + tilePx - 1, tilePx, 1);
  };

  drawPuzzleTile(0, 0, true);
  drawPuzzleTile(1, 0, false);
  drawPuzzleTile(0, 1, false);
  drawPuzzleTile(1, 1, true);

  // Draw interlocking puzzle teeth along the inner seams
  const teeth = [6, 12, 18, 24];
  for (const t of teeth) {
    // Vertical seam between (0,0 red) and (1,0 blue)
    ctx.fillStyle = redBase;
    ctx.fillRect(tilePx, t, 2, 3);
    ctx.fillStyle = blueBase;
    ctx.fillRect(tilePx - 2, t + 3, 2, 3);

    // Vertical seam between (0,1 blue) and (1,1 red)
    ctx.fillStyle = blueBase;
    ctx.fillRect(tilePx, tilePx + t, 2, 3);
    ctx.fillStyle = redBase;
    ctx.fillRect(tilePx - 2, tilePx + t + 3, 2, 3);

    // Horizontal seam between (0,0 red) and (0,1 blue)
    ctx.fillStyle = redBase;
    ctx.fillRect(t, tilePx, 3, 2);
    ctx.fillStyle = blueBase;
    ctx.fillRect(t + 3, tilePx - 2, 3, 2);

    // Horizontal seam between (1,0 blue) and (1,1 red)
    ctx.fillStyle = blueBase;
    ctx.fillRect(tilePx + t, tilePx, 3, 2);
    ctx.fillStyle = redBase;
    ctx.fillRect(tilePx + t + 3, tilePx - 2, 3, 2);
  }

  return finalizeTexture(canvas, 3.2, 6.2, true, anisotropy);
}

/** Saturated retro voxel lime-green gym wall with crisp square pixel block variation */
export function createGreenWallTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makePixelCanvas(32);
  ctx.fillStyle = '#5aa125';
  ctx.fillRect(0, 0, 32, 32);

  // Crisp square voxel noise blocks
  const palette = ['#4d8c1e', '#66b32d', '#539422', '#70bf34'];
  for (let y = 0; y < 32; y += 4) {
    for (let x = 0; x < 32; x += 4) {
      const hash = ((x * 7 + y * 13) % 10);
      if (hash < 4) {
        ctx.fillStyle = palette[hash];
        ctx.fillRect(x, y, 4, 4);
      }
    }
  }
  // Subtle recessed voxel seam for retro arcade depth
  ctx.fillStyle = '#437a1a';
  ctx.fillRect(0, 31, 32, 1);
  return finalizeTexture(canvas, 2, 1, true, anisotropy);
}

/** OSB oriented-strand wooden board texture matching Photo 1 left ledge */
export function createOsbTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makePixelCanvas(32);
  ctx.fillStyle = '#996d36';
  ctx.fillRect(0, 0, 32, 32);

  const chipColors = ['#7a5020', '#b88948', '#633f18', '#c49a56', '#70471b'];
  let s = 17;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = chipColors[Math.floor(rnd() * chipColors.length)];
    const w = rnd() < 0.5 ? 4 : 2;
    const h = rnd() < 0.5 ? 2 : 3;
    const x = Math.floor(rnd() * (32 - w));
    const y = Math.floor(rnd() * (32 - h));
    ctx.fillRect(x, y, w, h);
  }
  return finalizeTexture(canvas, 4, 1, true, anisotropy);
}

/** Matte cool-grey drop ceiling grid texture (toned down to avoid overexposure) */
export function createCeilingTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makePixelCanvas(32);
  ctx.fillStyle = '#c4ccd1';
  ctx.fillRect(0, 0, 32, 32);

  // Crisp acoustic pixel speckles
  ctx.fillStyle = '#b2bbc2';
  for (let y = 2; y < 30; y += 6) {
    for (let x = 2; x < 30; x += 6) {
      ctx.fillRect(x, y, 2, 1);
    }
  }

  // Strong drop ceiling T-bar grid lines
  ctx.fillStyle = '#8b959e';
  ctx.fillRect(0, 0, 32, 2);
  ctx.fillRect(0, 0, 2, 32);
  return finalizeTexture(canvas, 4, 8, true, anisotropy);
}

/** Wall mirror with balanced retro voxel reflection (reduced harsh glare) */
export function createMirrorTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makePixelCanvas(32);
  ctx.fillStyle = '#6f97ad';
  ctx.fillRect(0, 0, 32, 32);

  // Reflected soft green upper band & red/blue floor hint
  ctx.fillStyle = '#5c9452';
  ctx.fillRect(0, 0, 32, 12);
  ctx.fillStyle = '#88a6b8';
  ctx.fillRect(0, 12, 32, 12);
  ctx.fillStyle = '#3d6399';
  ctx.fillRect(0, 24, 16, 8);
  ctx.fillStyle = '#993d50';
  ctx.fillRect(16, 24, 16, 8);

  // Subtle pixelated diagonal sheen stripe
  ctx.fillStyle = '#b9d6e6';
  for (let i = 0; i < 32; i += 2) {
    ctx.fillRect((i + 4) % 32, i, 4, 2);
    ctx.fillRect((i + 10) % 32, i, 2, 2);
  }

  // Crisp vertical seam between mirror panes
  ctx.fillStyle = '#3f4f59';
  ctx.fillRect(30, 0, 2, 32);

  return finalizeTexture(canvas, 1, 1, true, anisotropy);
}

/** Ukrainian flag hanging between windows (Photo 1) */
export function createFlagTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makePixelCanvas(32);
  ctx.fillStyle = '#1b6fc7';
  ctx.fillRect(0, 0, 32, 16);
  ctx.fillStyle = '#f2c722';
  ctx.fillRect(0, 16, 32, 16);

  // Subtle cloth pixel fold shading
  ctx.fillStyle = '#155ca6';
  ctx.fillRect(6, 0, 3, 16);
  ctx.fillRect(20, 0, 4, 16);
  ctx.fillStyle = '#d9af14';
  ctx.fillRect(6, 16, 3, 16);
  ctx.fillRect(20, 16, 4, 16);

  return finalizeTexture(canvas, 1, 1, true, anisotropy);
}

/** Black-and-white framed boxing photo mounted above mirror (Photo 2) */
export function createBoxingPhotoTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makePixelCanvas(24);
  ctx.fillStyle = '#1c1e22';
  ctx.fillRect(0, 0, 24, 24);
  // Stylized voxel fighters silhouette in B&W
  ctx.fillStyle = '#d6dae0';
  ctx.fillRect(5, 5, 4, 4);
  ctx.fillRect(4, 9, 6, 8);
  ctx.fillRect(10, 10, 4, 3);
  ctx.fillStyle = '#9aa1aa';
  ctx.fillRect(14, 6, 4, 4);
  ctx.fillRect(13, 10, 6, 8);
  ctx.fillStyle = '#f0f3f7';
  ctx.fillRect(11, 9, 2, 2);
  ctx.fillRect(11, 13, 2, 2);
  // White rope line
  ctx.fillStyle = '#6c737c';
  ctx.fillRect(0, 19, 24, 1);
  return finalizeTexture(canvas, 1, 1, true, anisotropy);
}

/** Oleksii Pokryshka red Muay Thai shorts FRONT texture with bold readable yellow FAIRTEX lettering */
export function createMuayThaiShortsTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makePixelCanvas(size);
  ctx.fillStyle = '#d91c2b';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#b91422';
  ctx.fillRect(0, 0, 14, size);
  ctx.fillRect(size - 14, 0, 14, size);
  ctx.fillStyle = '#ea2a3a';
  ctx.fillRect(36, 28, 56, 72);

  // Bright gold top waistband
  ctx.fillStyle = '#f2c529';
  ctx.fillRect(0, 0, size, 24);
  ctx.fillStyle = '#bd8b0e';
  ctx.fillRect(0, 8, size, 3);
  ctx.fillRect(0, 16, size, 3);
  ctx.fillRect(0, 23, size, 3);

  // Bottom bright gold hem trim
  ctx.fillStyle = '#f2c529';
  ctx.fillRect(0, size - 16, size, 16);
  ctx.fillStyle = '#bd8b0e';
  ctx.fillRect(0, size - 16, size, 3);

  // Crisp, unmistakable bright yellow "FAIRTEX" lettering centered on FRONT
  ctx.save();
  ctx.font = '900 25px "Chakra Petch", "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#5e0b12';
  ctx.strokeText('FAIRTEX', size / 2, 68);
  ctx.fillStyle = '#ffea2e';
  ctx.fillText('FAIRTEX', size / 2, 68);
  ctx.restore();

  // Small crisp Thai flag accent at lower left edge
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(8, size - 36, 18, 14);
  ctx.fillStyle = '#c8102e';
  ctx.fillRect(8, size - 36, 18, 3);
  ctx.fillRect(8, size - 25, 18, 3);
  ctx.fillStyle = '#1d2d6b';
  ctx.fillRect(8, size - 32, 18, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.anisotropy = anisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Stah dark blue Muay Thai shorts with bright yellow and gold decorative details */
export function createStahShortsTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makePixelCanvas(size);
  ctx.fillStyle = '#10285e';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#0a1a40';
  ctx.fillRect(0, 0, 12, size);
  ctx.fillRect(size - 12, 0, 12, size);
  ctx.fillStyle = '#1b3e88';
  ctx.fillRect(34, 28, 60, 74);

  ctx.fillStyle = '#f2c72e';
  ctx.fillRect(0, 0, size, 24);
  ctx.fillStyle = '#ffe56b';
  ctx.fillRect(0, 5, size, 5);
  ctx.fillStyle = '#b88612';
  ctx.fillRect(0, 15, size, 3);
  ctx.fillRect(0, 22, size, 3);

  ctx.fillStyle = '#f5ca2e';
  ctx.fillRect(4, 26, 10, 78);
  ctx.fillRect(size - 14, 26, 10, 78);
  ctx.fillStyle = '#ffe878';
  ctx.fillRect(14, 34, 5, 58);
  ctx.fillRect(size - 19, 34, 5, 58);

  ctx.fillStyle = '#f5c729';
  ctx.beginPath();
  ctx.moveTo(size / 2, 46);
  ctx.lineTo(size / 2 + 28, 68);
  ctx.lineTo(size / 2, 90);
  ctx.lineTo(size / 2 - 28, 68);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#10285e';
  ctx.beginPath();
  ctx.moveTo(size / 2, 54);
  ctx.lineTo(size / 2 + 18, 68);
  ctx.lineTo(size / 2, 82);
  ctx.lineTo(size / 2 - 18, 68);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe96b';
  ctx.fillRect(size / 2 - 6, 62, 12, 12);

  ctx.fillStyle = '#f5c729';
  ctx.fillRect(0, size - 16, size, 16);
  ctx.fillStyle = '#b88612';
  ctx.fillRect(0, size - 16, size, 3);

  return finalizeTexture(canvas, 1, 1, true, anisotropy);
}

/** Subtle voxel athletic bare chest shading texture */
export function createBareTorsoTexture(
  anisotropy: number,
  baseHex: string,
  shadeHex: string,
  lightHex: string,
): THREE.CanvasTexture {
  const [canvas, ctx] = makePixelCanvas(32);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 32, 32);

  ctx.fillStyle = lightHex;
  ctx.fillRect(5, 6, 9, 5);
  ctx.fillRect(18, 6, 9, 5);
  ctx.fillRect(10, 15, 4, 4);
  ctx.fillRect(18, 15, 4, 4);

  ctx.fillStyle = shadeHex;
  ctx.fillRect(4, 12, 10, 2);
  ctx.fillRect(18, 12, 10, 2);
  ctx.fillRect(15, 6, 2, 22);
  ctx.fillRect(10, 20, 12, 1);
  ctx.fillRect(10, 25, 12, 1);

  return finalizeTexture(canvas, 1, 1, true, anisotropy);
}

/** Voxel chocolate bar wrapper & squares texture for Stah's Chocolate Throw */
export function createChocolateBarTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makePixelCanvas(32);
  ctx.fillStyle = '#4e2715';
  ctx.fillRect(0, 0, 32, 14);
  ctx.fillStyle = '#6b3820';
  for (let x = 2; x < 30; x += 8) {
    ctx.fillRect(x, 2, 6, 5);
    ctx.fillRect(x, 8, 6, 4);
  }
  ctx.fillStyle = '#d9dfe6';
  ctx.fillRect(0, 13, 32, 3);
  ctx.fillStyle = '#5c2185';
  ctx.fillRect(0, 16, 32, 16);
  ctx.fillStyle = '#f5ca2e';
  ctx.fillRect(0, 16, 32, 2);
  ctx.fillRect(4, 21, 24, 5);
  ctx.fillStyle = '#4e2715';
  ctx.fillRect(7, 22, 18, 3);
  return finalizeTexture(canvas, 1, 1, true, anisotropy);
}

/** Soft radial contact shadow disc for grounding characters & obstacles */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makePixelCanvas(32);
  const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
  grad.addColorStop(0, 'rgba(10, 16, 18, 0.55)');
  grad.addColorStop(0.65, 'rgba(10, 16, 18, 0.28)');
  grad.addColorStop(1, 'rgba(10, 16, 18, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Chumak burgundy sleeveless sports singlet with yellow/gold trim (from attached photo) */
export function createChumakTankTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makePixelCanvas(32);
  ctx.fillStyle = '#8b1e2d';
  ctx.fillRect(0, 0, 32, 32);

  ctx.fillStyle = '#751523';
  ctx.fillRect(0, 0, 4, 32);
  ctx.fillRect(28, 0, 4, 32);
  ctx.fillStyle = '#a12638';
  ctx.fillRect(10, 6, 12, 22);

  ctx.fillStyle = '#f0c438';
  ctx.fillRect(8, 0, 16, 3);
  ctx.fillRect(0, 0, 3, 12);
  ctx.fillRect(29, 0, 3, 12);
  ctx.fillRect(0, 29, 32, 2);

  ctx.fillStyle = '#e8ba96';
  ctx.fillRect(10, 0, 12, 2);

  ctx.fillStyle = '#f4cd45';
  ctx.fillRect(18, 10, 6, 3);
  ctx.fillRect(18, 14, 4, 2);

  return finalizeTexture(canvas, 1, 1, true, anisotropy);
}

/** Original arcane orange & gold geometric rune circle texture for Magic Shield */
export function createMagicRuneTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makePixelCanvas(size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255, 138, 28, 0.95)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 220, 96, 0.92)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 180, 50, 0.88)';
  ctx.lineWidth = 3;
  for (const rot of [0, Math.PI / 4]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeRect(-28, -28, 56, 56);
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(255, 240, 160, 0.95)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rx = cx + Math.cos(a) * 49;
    const ry = cy + Math.sin(a) * 49;
    ctx.fillRect(Math.round(rx - 3), Math.round(ry - 3), 6, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface GymTexturePack {
  matFloor: THREE.CanvasTexture;
  greenWall: THREE.CanvasTexture;
  osbWood: THREE.CanvasTexture;
  ceiling: THREE.CanvasTexture;
  mirror: THREE.CanvasTexture;
  flag: THREE.CanvasTexture;
  boxingPhoto: THREE.CanvasTexture;
  muayThaiShorts: THREE.CanvasTexture;
  stahShorts: THREE.CanvasTexture;
  oleksiiBareTorso: THREE.CanvasTexture;
  stahBareTorso: THREE.CanvasTexture;
  chumakTank: THREE.CanvasTexture;
  chocolateBar: THREE.CanvasTexture;
  magicRune: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

export function createGymTexturePack(anisotropy: number): GymTexturePack {
  const matFloor = createMatFloorTexture(anisotropy);
  const greenWall = createGreenWallTexture(anisotropy);
  const osbWood = createOsbTexture(anisotropy);
  const ceiling = createCeilingTexture(anisotropy);
  const mirror = createMirrorTexture(anisotropy);
  const flag = createFlagTexture(anisotropy);
  const boxingPhoto = createBoxingPhotoTexture(anisotropy);
  const muayThaiShorts = createMuayThaiShortsTexture(anisotropy);
  const stahShorts = createStahShortsTexture(anisotropy);
  // Warmed light-tan skin shading for Oleksii (light, not overly pale)
  const oleksiiBareTorso = createBareTorsoTexture(anisotropy, '#e0aa82', '#c78f68', '#ebbc98');
  const stahBareTorso = createBareTorsoTexture(anisotropy, '#f0c7a8', '#d9a784', '#f7dbc2');
  const chumakTank = createChumakTankTexture(anisotropy);
  const chocolateBar = createChocolateBarTexture(anisotropy);
  const magicRune = createMagicRuneTexture();
  const contactShadow = createContactShadowTexture();

  return {
    matFloor,
    greenWall,
    osbWood,
    ceiling,
    mirror,
    flag,
    boxingPhoto,
    muayThaiShorts,
    stahShorts,
    oleksiiBareTorso,
    stahBareTorso,
    chumakTank,
    chocolateBar,
    magicRune,
    contactShadow,
    dispose: () => {
      matFloor.dispose();
      greenWall.dispose();
      osbWood.dispose();
      ceiling.dispose();
      mirror.dispose();
      flag.dispose();
      boxingPhoto.dispose();
      muayThaiShorts.dispose();
      stahShorts.dispose();
      oleksiiBareTorso.dispose();
      stahBareTorso.dispose();
      chumakTank.dispose();
      chocolateBar.dispose();
      magicRune.dispose();
      contactShadow.dispose();
    },
  };
}
