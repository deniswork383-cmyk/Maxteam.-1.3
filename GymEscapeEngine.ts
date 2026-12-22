import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  activateChocolateThrow,
  activateFoodThrow,
  activateMagicShield,
  addCoinsToWallet,
  applyCoachChocolateSlip,
  applyCoachFoodHit,
  applyCoachHit,
  CharacterId,
  checkCoinCollision,
  checkObstacleCollision,
  clampLane,
  COACH_FOOD_HIT_DURATION,
  COACH_MAX_GAP,
  COACH_MIN_GAP,
  COACH_POST_HIT_GAP,
  COACH_SLIP_DURATION,
  COACH_START_GAP,
  createInitialChocolateState,
  createInitialFoodThrowState,
  createInitialRageState,
  createInitialShieldState,
  createInitialWallet,
  DEFAULT_UNLOCKED_CHARACTERS,
  DIALOGUE_CHOCOLATE_BANNER,
  DIALOGUE_COACH_SLIP_BANNER,
  DIALOGUE_FOOD_HIT_BANNER,
  DIALOGUE_FOOD_THROW_BURGER,
  DIALOGUE_FOOD_THROW_FRIES,
  DIALOGUE_NO_CHARGES_BANNER,
  DIALOGUE_RAGE_BANNER,
  DIALOGUE_SHIELD_BANNER,
  FoodKind,
  GameState,
  generateCoinFormation,
  generateObstacleWave,
  getCharacterModifiers,
  getCoachProximityRatio,
  getDifficultyLabel,
  getDifficultyTier,
  getOpenLaneForWave,
  getRageVoiceLine,
  getSpawnSpacing,
  getTargetSpeed,
  GRAVITY,
  HighScoreData,
  isCharacterUnlocked,
  JUMP_VELOCITY,
  LaneIndex,
  laneToX,
  MAX_ABILITY_CHARGES,
  MAX_LIVES,
  mergeHighScores,
  OBSTACLE_DEFS,
  purchaseCharacter,
  RAGE_DURATION_SECONDS,
  RAGE_TRIGGER_CLEAN_SECONDS,
  resetCleanRunOnCollision,
  SHIELD_DURATION,
  SLIDE_DURATION,
  SpawnedCoin,
  SpawnedObstacle,
  tickChocolateState,
  tickFoodThrowState,
  tickMagicShield,
  tickRageState,
  updateCoachGap,
  WalletData,
} from './rules';
import {
  buildChocolateBarMesh,
  buildChumakCharacter,
  buildCoachArturCharacter,
  buildFrenchFriesMesh,
  buildHamburgerMesh,
  buildLeshaAlterEgoCharacter,
  buildMagicShieldRig,
  buildOleksiiCharacter,
  buildStahCharacter,
  CharacterRig,
  MagicShieldRig,
} from './characters';
import { buildGymEnvironment, GymEnvironment } from './environment';
import { createObstacleFactory, ObstacleFactory } from './obstacles';
import { createGymTexturePack, GymTexturePack } from './textures';
import { GymAudioEngine } from './audio';

export interface HudSnapshot {
  gameState: GameState;
  selectedCharacter: CharacterId;
  unlockedCharacters: CharacterId[];
  walletCoins: number;
  coins: number;
  distance: number;
  lives: number;
  maxLives: number;
  speedKmh: number;
  difficultyLabel: string;
  coachProximity: number;
  coachSlipping: boolean;
  coachFoodHit: boolean;
  cleanRunTimer: number;
  cleanRunTarget: number;
  rageActive: boolean;
  rageRemaining: number;
  shieldActive: boolean;
  shieldRemaining: number;
  shieldDuration: number;
  abilityCharges: number;
  abilityMaxCharges: number;
  chocolateDebounce: number;
  nextFoodKind: FoodKind;
  dialogue: string | null;
  dialogueId: number;
  isFinalApology: boolean;
  statusBanner: string | null;
  statusBannerKind: 'rage' | 'shield' | 'chocolate' | 'slip' | 'food' | null;
  statusBannerId: number;
  highScores: HighScoreData;
  hitFlash: boolean;
  newBest: boolean;
}

export interface GameSettings {
  music: boolean;
  sfx: boolean;
  voice: boolean;
}

interface ObstacleEntity {
  data: SpawnedObstacle;
  mesh: THREE.Group;
  hangingPivot?: THREE.Object3D;
}

interface CoinEntity {
  data: SpawnedCoin;
  mesh: THREE.Group;
}

interface ChocolateBarEntity {
  id: number;
  x: number;
  y: number;
  z: number;
  vy: number;
  landed: boolean;
  triggered: boolean;
  mesh: THREE.Group;
}

interface FoodProjectileEntity {
  id: number;
  kind: FoodKind;
  x: number;
  y: number;
  z: number;
  vy: number;
  vzRel: number;
  triggered: boolean;
  mesh: THREE.Group;
}

interface Particle {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  scale: number;
  color: THREE.Color;
}

const HIGH_SCORE_KEY = 'gym_escape_3d_scores_v1';
const CHAR_KEY = 'gym_escape_3d_character_v1';
const WALLET_KEY = 'maxteam_wallet_v1';
const PARTICLE_COUNT = 88;

function loadHighScores(): HighScoreData {
  try {
    const raw = window.localStorage.getItem(HIGH_SCORE_KEY);
    if (!raw) return { bestDistance: 0, bestCoins: 0, totalRuns: 0 };
    const parsed = JSON.parse(raw) as Partial<HighScoreData>;
    return {
      bestDistance: Number(parsed.bestDistance) || 0,
      bestCoins: Number(parsed.bestCoins) || 0,
      totalRuns: Number(parsed.totalRuns) || 0,
    };
  } catch {
    return { bestDistance: 0, bestCoins: 0, totalRuns: 0 };
  }
}

function saveHighScores(scores: HighScoreData) {
  try {
    window.localStorage.setItem(HIGH_SCORE_KEY, JSON.stringify(scores));
  } catch {
    // Ignore storage error
  }
}

function loadWallet(): WalletData {
  try {
    const raw = window.localStorage.getItem(WALLET_KEY);
    if (!raw) return createInitialWallet();
    const parsed = JSON.parse(raw) as Partial<WalletData>;
    const validIds: CharacterId[] = ['oleksii', 'lesha_alter', 'chumak', 'stah'];
    const unlocked = new Set<CharacterId>(DEFAULT_UNLOCKED_CHARACTERS);
    if (Array.isArray(parsed.unlockedCharacters)) {
      for (const id of parsed.unlockedCharacters) {
        if (validIds.includes(id as CharacterId)) unlocked.add(id as CharacterId);
      }
    }
    return {
      totalCoins: Math.max(0, Math.floor(Number(parsed.totalCoins) || 0)),
      unlockedCharacters: Array.from(unlocked),
    };
  } catch {
    return createInitialWallet();
  }
}

function saveWallet(wallet: WalletData) {
  try {
    window.localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
  } catch {
    // Ignore storage error
  }
}

function loadSelectedCharacter(): CharacterId {
  try {
    const v = window.localStorage.getItem(CHAR_KEY);
    if (v === 'chumak' || v === 'oleksii' || v === 'stah' || v === 'lesha_alter') return v;
  } catch {
    // ignore
  }
  return 'oleksii';
}

function saveSelectedCharacter(id: CharacterId) {
  try {
    window.localStorage.setItem(CHAR_KEY, id);
  } catch {
    // ignore
  }
}

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scaleVec = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

export class GymEscapeEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private keyLight: THREE.DirectionalLight;

  private textures: GymTexturePack;
  private env: GymEnvironment;
  private factory: ObstacleFactory;
  private oleksiiRig: CharacterRig;
  private leshaAlterRig: CharacterRig;
  private chumakRig: CharacterRig;
  private stahRig: CharacterRig;
  private stahPreviewChocolate: THREE.Group;
  private alterPreviewBurger: THREE.Group;
  private alterPreviewFries: THREE.Group;
  private magicShield: MagicShieldRig;
  private coach: CharacterRig;
  public audio: GymAudioEngine;

  private wallet: WalletData = loadWallet();
  private selectedCharacter: CharacterId = (() => {
    const loaded = loadSelectedCharacter();
    return isCharacterUnlocked(loadWallet(), loaded) ? loaded : 'oleksii';
  })();

  private particleMesh: THREE.InstancedMesh;
  private particles: Particle[] = [];
  private particleCursor = 0;

  private obstacles: ObstacleEntity[] = [];
  private coins: CoinEntity[] = [];
  private chocolateBars: ChocolateBarEntity[] = [];
  private foodProjectiles: FoodProjectileEntity[] = [];
  private nextEntityId = 1;
  private nextSpawnZ = -24;

  // Simulation state
  private gameState: GameState = 'title';
  private elapsedSeconds = 0;
  private totalTime = 0;
  private runDistance = 0;
  private collectedCoins = 0;
  private currentSpeed = 11.5;

  // Player kinematics
  private targetLane: LaneIndex = 0;
  private playerX = 0;
  private playerY = 0;
  private playerZ = 0;
  private playerVy = 0;
  private isJumping = false;
  private isSliding = false;
  private slideTimer = 0;
  private jumpBufferTimer = 0;
  private dodgeTilt = 0;
  private scaleX = 1;
  private scaleY = 1;
  private stumbleTimer = 0;
  private hitAnimTimer = 0;
  private foodThrowAnimTimer = 0;
  private fallProgress = 0;
  private strideAccum = 0;
  private lastStepSign = 1;

  // Abilities (strict 5-charge limits) & Rage Mode
  private shieldState = createInitialShieldState();
  private chocolateState = createInitialChocolateState();
  private foodState = createInitialFoodThrowState();
  private rageState = createInitialRageState();
  private coachAngryFlexTimer = 0;
  private coachSlipTimer = 0;
  private coachFoodHitTimer = 0;

  // Life & Coach Artur AI
  private lives = MAX_LIVES;
  private invulnerableTimer = 0;
  private coachGap = COACH_START_GAP;
  private coachX = 0;
  private coachAttackTimer = 0;
  private coachStrideAccum = 0;
  private pendingGameOverTimer = 0;
  private isWaitingGameOver = false;

  // Feedback & Banners
  private hitstopTimer = 0;
  private trauma = 0;
  private hitFlashTimer = 0;
  private dialogueText: string | null = null;
  private dialogueTimer = 0;
  private dialogueId = 0;
  private isFinalApology = false;
  private statusBanner: string | null = null;
  private statusBannerKind: 'rage' | 'shield' | 'chocolate' | 'slip' | 'food' | null = null;
  private statusBannerTimer = 0;
  private statusBannerId = 0;
  private newBest = false;
  private highScores: HighScoreData = loadHighScores();

  private frameId = 0;
  private lastTimestamp = 0;
  private lastHudPush = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.audio = new GymAudioEngine();

    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.8;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute('data-testid', 'gym-canvas');
    container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x4e7a3a);
    this.scene.fog = new THREE.Fog(0x5c8a45, 36, 98);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.38;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 140);
    this.camera.position.set(2.3, 2.6, 5.8);

    const hemiLight = new THREE.HemisphereLight(0xeef5e4, 0x263854, 0.56);
    hemiLight.position.set(0, 12, 0);
    this.scene.add(hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffeac4, 1.08);
    this.keyLight.position.set(-7, 11, 8);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 42;
    this.keyLight.shadow.camera.left = -14;
    this.keyLight.shadow.camera.right = 14;
    this.keyLight.shadow.camera.top = 14;
    this.keyLight.shadow.camera.bottom = -14;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    const rimLight = new THREE.DirectionalLight(0x9ac8eb, 0.34);
    rimLight.position.set(8, 6, -10);
    this.scene.add(rimLight);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createGymTexturePack(maxAniso);
    this.env = buildGymEnvironment(this.textures);
    this.scene.add(this.env.group);

    this.factory = createObstacleFactory(this.textures.contactShadow);

    // Build ALL FOUR playable characters (original Oleksii and Alter Ego kept completely separate!)
    this.oleksiiRig = buildOleksiiCharacter(
      this.textures.muayThaiShorts,
      this.textures.oleksiiBareTorso,
      this.textures.contactShadow,
    );
    this.leshaAlterRig = buildLeshaAlterEgoCharacter(this.textures.contactShadow);
    this.chumakRig = buildChumakCharacter(this.textures.chumakTank, this.textures.contactShadow);
    this.stahRig = buildStahCharacter(
      this.textures.stahShorts,
      this.textures.stahBareTorso,
      this.textures.contactShadow,
    );

    this.magicShield = buildMagicShieldRig(this.textures.magicRune);
    this.chumakRig.root.add(this.magicShield.group);

    // Orbiting chocolate preview prop next to Stah in Character Select only
    this.stahPreviewChocolate = buildChocolateBarMesh(this.textures.chocolateBar);
    this.stahPreviewChocolate.scale.setScalar(0.56);
    this.stahPreviewChocolate.visible = false;
    this.scene.add(this.stahPreviewChocolate);

    // Orbiting burger & french fries preview props next to Lesha Alter Ego in Character Select
    this.alterPreviewBurger = buildHamburgerMesh();
    this.alterPreviewBurger.scale.setScalar(0.72);
    this.alterPreviewBurger.visible = false;
    this.scene.add(this.alterPreviewBurger);

    this.alterPreviewFries = buildFrenchFriesMesh();
    this.alterPreviewFries.scale.setScalar(0.72);
    this.alterPreviewFries.visible = false;
    this.scene.add(this.alterPreviewFries);

    this.scene.add(this.oleksiiRig.root);
    this.scene.add(this.leshaAlterRig.root);
    this.scene.add(this.chumakRig.root);
    this.scene.add(this.stahRig.root);
    this.syncActiveCharacterMesh();

    this.coach = buildCoachArturCharacter(this.textures.contactShadow);
    this.scene.add(this.coach.root);

    // Pooled voxel particle system
    const pGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, PARTICLE_COUNT);
    this.particleMesh.frustumCulled = false;
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this.particles.push({
        active: false,
        pos: new THREE.Vector3(0, -100, 0),
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        scale: 1,
        color: new THREE.Color(0xffd700),
      });
      _mat4.makeScale(0, 0, 0);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, new THREE.Color(0xffd700));
    }
    this.scene.add(this.particleMesh);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.resetWorldObjects();
    this.syncBodyDataset();
    this.pushHud(true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.lastTimestamp = performance.now();
    this.startLoop();
  }

  private get activePlayer(): CharacterRig {
    if (this.selectedCharacter === 'lesha_alter') return this.leshaAlterRig;
    if (this.selectedCharacter === 'chumak') return this.chumakRig;
    if (this.selectedCharacter === 'stah') return this.stahRig;
    return this.oleksiiRig;
  }

  private syncActiveCharacterMesh() {
    this.oleksiiRig.root.visible = this.selectedCharacter === 'oleksii';
    this.leshaAlterRig.root.visible = this.selectedCharacter === 'lesha_alter';
    this.chumakRig.root.visible = this.selectedCharacter === 'chumak';
    this.stahRig.root.visible = this.selectedCharacter === 'stah';
    this.stahPreviewChocolate.visible =
      this.selectedCharacter === 'stah' && this.gameState === 'charselect';
    const showAlterFood =
      this.selectedCharacter === 'lesha_alter' && this.gameState === 'charselect';
    this.alterPreviewBurger.visible = showAlterFood;
    this.alterPreviewFries.visible = showAlterFood;
  }

  private getCurrentCharges(): number {
    if (this.selectedCharacter === 'lesha_alter') return this.foodState.chargesRemaining;
    if (this.selectedCharacter === 'chumak') return this.shieldState.chargesRemaining;
    if (this.selectedCharacter === 'stah') return this.chocolateState.chargesRemaining;
    return 0;
  }

  public selectCharacter(id: CharacterId) {
    this.selectedCharacter = id;
    if (isCharacterUnlocked(this.wallet, id)) {
      saveSelectedCharacter(id);
    }
    this.syncActiveCharacterMesh();
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public buyCharacter(id: CharacterId): { purchased: boolean; reason: 'ok' | 'already_owned' | 'insufficient_coins' } {
    this.audio.unlock();
    const res = purchaseCharacter(this.wallet, id);
    if (res.purchased) {
      this.wallet = res.next;
      saveWallet(this.wallet);
      this.selectedCharacter = id;
      saveSelectedCharacter(id);
      this.audio.playPurchase();
      this.syncActiveCharacterMesh();
      this.syncBodyDataset();
      this.pushHud(true);
    }
    return { purchased: res.purchased, reason: res.reason };
  }

  public openCharacterSelect() {
    this.clearDynamicEntities();
    this.resetSimulationState();
    this.gameState = 'charselect';
    this.audio.stopMusic();
    this.audio.setRageActive(false);
    this.resetWorldObjects();
    this.syncActiveCharacterMesh();
    this.syncBodyDataset();
    this.pushHud(true);
  }

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private syncBodyDataset() {
    if (typeof document === 'undefined') return;
    document.body.dataset.state = this.gameState;
    document.body.dataset.character = this.selectedCharacter;
    document.body.dataset.lives = String(this.lives);
    document.body.dataset.coins = String(this.collectedCoins);
    document.body.dataset.wallet = String(this.wallet.totalCoins);
    document.body.dataset.unlocked = this.wallet.unlockedCharacters.join(',');
    document.body.dataset.distance = String(Math.floor(this.runDistance));
    document.body.dataset.shield = this.shieldState.active ? 'active' : 'off';
    document.body.dataset.rage = this.rageState.active ? 'active' : 'off';
    document.body.dataset.charges = String(this.getCurrentCharges());
    document.body.dataset.coachSlip = this.coachSlipTimer > 0 ? 'slipping' : 'normal';
    document.body.dataset.coachFoodHit = this.coachFoodHitTimer > 0 ? 'hit' : 'normal';
  }

  public applySettings(settings: GameSettings) {
    this.audio.setMusicEnabled(settings.music);
    this.audio.sfxEnabled = settings.sfx;
    this.audio.voiceEnabled = settings.voice;
  }

  public startRun() {
    if (!isCharacterUnlocked(this.wallet, this.selectedCharacter)) {
      this.selectedCharacter = 'oleksii';
      saveSelectedCharacter('oleksii');
    }
    this.clearDynamicEntities();
    this.resetSimulationState();
    this.gameState = 'playing';
    this.resetWorldObjects();
    this.syncActiveCharacterMesh();
    if (this.audio.isUnlocked()) {
      this.audio.startMusic();
    } else {
      this.audio.markPlayingIntent();
    }
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public pause() {
    if (this.gameState !== 'playing') return;
    this.gameState = 'paused';
    this.audio.setPaused(true);
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public resume() {
    if (this.gameState !== 'paused') return;
    this.gameState = 'playing';
    this.lastTimestamp = performance.now();
    this.audio.setPaused(false);
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public goToTitle() {
    if (!isCharacterUnlocked(this.wallet, this.selectedCharacter)) {
      this.selectedCharacter = 'oleksii';
    }
    this.clearDynamicEntities();
    this.resetSimulationState();
    this.gameState = 'title';
    this.audio.stopMusic();
    this.audio.setRageActive(false);
    this.resetWorldObjects();
    this.syncActiveCharacterMesh();
    this.syncBodyDataset();
    this.pushHud(true);
  }

  /** Unified active ability trigger (E key / HUD button) for Chumak, Stah & Lesha Alter Ego */
  public triggerAbility(): boolean {
    if (this.gameState !== 'playing' || this.isWaitingGameOver) return false;
    this.audio.unlock();

    if (this.selectedCharacter === 'lesha_alter') {
      if (this.foodState.chargesRemaining <= 0) {
        this.showBanner(DIALOGUE_NO_CHARGES_BANNER, 'food', 1.4);
        this.pushHud(true);
        return false;
      }
      const res = activateFoodThrow(this.selectedCharacter, this.foodState);
      if (!res.activated || !res.kind) return false;

      this.foodState = res.next;
      this.foodThrowAnimTimer = 0.42;
      this.spawnFoodProjectile(res.kind);
      this.audio.playFoodThrow();
      this.showBanner(
        res.kind === 'burger' ? DIALOGUE_FOOD_THROW_BURGER : DIALOGUE_FOOD_THROW_FRIES,
        'food',
        1.5,
      );
      this.spawnBurst(
        this.playerX,
        this.playerY + 1.2,
        this.playerZ + 0.5,
        res.kind === 'burger' ? 0xd9923b : 0xffdc6b,
        8,
        3.8,
      );
      this.syncBodyDataset();
      this.pushHud(true);
      return true;
    }

    if (this.selectedCharacter === 'chumak') {
      if (this.shieldState.chargesRemaining <= 0 && !this.shieldState.active) {
        this.showBanner(DIALOGUE_NO_CHARGES_BANNER, 'shield', 1.4);
        this.pushHud(true);
        return false;
      }
      const res = activateMagicShield(this.selectedCharacter, this.shieldState);
      if (!res.activated) return false;

      this.shieldState = res.next;
      this.audio.playShieldActivate();
      this.showBanner(DIALOGUE_SHIELD_BANNER, 'shield', 2.4);
      this.spawnBurst(this.playerX, this.playerY + 1.0, this.playerZ, 0xff941f, 16, 6.2);
      this.spawnBurst(this.playerX, this.playerY + 1.2, this.playerZ, 0xffe066, 12, 4.8);
      this.syncBodyDataset();
      this.pushHud(true);
      return true;
    }

    if (this.selectedCharacter === 'stah') {
      if (this.chocolateState.chargesRemaining <= 0) {
        this.showBanner(DIALOGUE_NO_CHARGES_BANNER, 'chocolate', 1.4);
        this.pushHud(true);
        return false;
      }
      const res = activateChocolateThrow(this.selectedCharacter, this.chocolateState);
      if (!res.activated) return false;

      this.chocolateState = res.next;
      this.spawnChocolateBar();
      this.audio.playChocolateThrow();
      this.showBanner(DIALOGUE_CHOCOLATE_BANNER, 'chocolate', 1.8);
      this.spawnBurst(this.playerX, this.playerY + 1.0, this.playerZ + 0.5, 0x7a3e24, 10, 4.4);
      this.spawnBurst(this.playerX, this.playerY + 1.1, this.playerZ + 0.5, 0xf5c729, 8, 3.8);
      this.syncBodyDataset();
      this.pushHud(true);
      return true;
    }

    return false;
  }

  private spawnFoodProjectile(kind: FoodKind) {
    const mesh = kind === 'burger' ? buildHamburgerMesh() : buildFrenchFriesMesh();
    const x = this.playerX + 0.35;
    const y = this.playerY + 1.45;
    const z = this.playerZ + 0.55;
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(1.05);
    this.scene.add(mesh);
    this.foodProjectiles.push({
      id: this.nextEntityId++,
      kind,
      x,
      y,
      z,
      vy: 4.1,
      vzRel: 9.8,
      triggered: false,
      mesh,
    });
  }

  private spawnChocolateBar() {
    const mesh = buildChocolateBarMesh(this.textures.chocolateBar);
    const x = this.playerX;
    const y = this.playerY + 1.15;
    const z = this.playerZ + 0.65;
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    this.chocolateBars.push({
      id: this.nextEntityId++,
      x,
      y,
      z,
      vy: 3.4,
      landed: false,
      triggered: false,
      mesh,
    });
  }

  public triggerAction(action: 'left' | 'right' | 'jump' | 'slide') {
    if (this.gameState !== 'playing' || this.isWaitingGameOver) return;
    this.audio.unlock();

    if (action === 'left') {
      const next = clampLane(this.targetLane - 1);
      if (next !== this.targetLane) {
        this.targetLane = next;
        this.dodgeTilt = -0.34;
        this.audio.playLaneShift();
      }
    } else if (action === 'right') {
      const next = clampLane(this.targetLane + 1);
      if (next !== this.targetLane) {
        this.targetLane = next;
        this.dodgeTilt = 0.34;
        this.audio.playLaneShift();
      }
    } else if (action === 'jump') {
      this.jumpBufferTimer = 0.14;
      this.tryConsumeJump();
    } else if (action === 'slide') {
      if (this.isJumping) {
        this.playerVy = Math.min(this.playerVy, -18.5);
      }
      this.isSliding = true;
      this.slideTimer = SLIDE_DURATION;
      this.scaleX = 1.24;
      this.scaleY = 0.72;
      this.audio.playSlide();
    }
  }

  private tryConsumeJump() {
    if (this.jumpBufferTimer > 0 && !this.isJumping && this.playerY <= 0.02) {
      const mods = getCharacterModifiers(this.selectedCharacter);
      this.playerVy = JUMP_VELOCITY * mods.jumpMult;
      this.isJumping = true;
      this.isSliding = false;
      this.slideTimer = 0;
      this.jumpBufferTimer = 0;
      this.scaleX = 0.84;
      this.scaleY = 1.2;
      this.audio.playJump();
      this.spawnBurst(this.playerX, 0.12, this.playerZ, 0xffffff, 6, 3.2);
    }
  }

  private resetSimulationState() {
    const mods = getCharacterModifiers(this.selectedCharacter);
    this.elapsedSeconds = 0;
    this.runDistance = 0;
    this.collectedCoins = 0;
    this.currentSpeed = getTargetSpeed(0) * mods.speedMult;

    this.targetLane = 0;
    this.playerX = 0;
    this.playerY = 0;
    this.playerZ = 0;
    this.playerVy = 0;
    this.isJumping = false;
    this.isSliding = false;
    this.slideTimer = 0;
    this.jumpBufferTimer = 0;
    this.dodgeTilt = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.stumbleTimer = 0;
    this.hitAnimTimer = 0;
    this.foodThrowAnimTimer = 0;
    this.fallProgress = 0;
    this.strideAccum = 0;

    // Reset 5 charges strictly on new game start ONLY
    this.shieldState = createInitialShieldState();
    this.chocolateState = createInitialChocolateState();
    this.foodState = createInitialFoodThrowState();
    this.rageState = createInitialRageState();
    this.coachAngryFlexTimer = 0;
    this.coachSlipTimer = 0;
    this.coachFoodHitTimer = 0;
    this.audio.setRageActive(false);

    if (this.coach.rageAura) this.coach.rageAura.visible = false;
    if (this.coach.rageEyeMat) {
      this.coach.rageEyeMat.emissive.setHex(0x000000);
      this.coach.rageEyeMat.emissiveIntensity = 0;
    }
    this.magicShield.update(0, false, 0);

    this.lives = MAX_LIVES;
    this.invulnerableTimer = 0;
    this.coachGap = COACH_START_GAP;
    this.coachX = 0;
    this.coachAttackTimer = 0;
    this.coachStrideAccum = 0;
    this.pendingGameOverTimer = 0;
    this.isWaitingGameOver = false;

    this.hitstopTimer = 0;
    this.trauma = 0;
    this.hitFlashTimer = 0;
    this.dialogueText = null;
    this.dialogueTimer = 0;
    this.isFinalApology = false;
    this.statusBanner = null;
    this.statusBannerKind = null;
    this.statusBannerTimer = 0;
    this.newBest = false;
    this.nextSpawnZ = -26;
  }

  private clearDynamicEntities() {
    for (const o of this.obstacles) {
      this.scene.remove(o.mesh);
    }
    for (const c of this.coins) {
      this.scene.remove(c.mesh);
    }
    for (const b of this.chocolateBars) {
      this.scene.remove(b.mesh);
    }
    for (const f of this.foodProjectiles) {
      this.scene.remove(f.mesh);
    }
    this.obstacles = [];
    this.coins = [];
    this.chocolateBars = [];
    this.foodProjectiles = [];
  }

  private resetWorldObjects() {
    for (let i = 0; i < this.env.segments.length; i++) {
      this.env.segments[i].position.z = 16 - i * 26;
    }
    this.env.update(0);

    for (let i = 0; i < 5; i++) {
      this.spawnCoin(0, 0, 1.05, -10 - i * 2.1);
    }
    this.nextSpawnZ = -28;
    for (let i = 0; i < 4; i++) {
      this.spawnNextWave();
    }
  }

  private spawnCoin(lane: LaneIndex, xOffset: number, y: number, z: number) {
    const mesh = this.factory.createCoinMesh();
    mesh.position.set(laneToX(lane) + xOffset, y, z);
    this.scene.add(mesh);
    this.coins.push({
      data: {
        id: this.nextEntityId++,
        lane,
        xOffset,
        y,
        z,
        collected: false,
      },
      mesh,
    });
  }

  private spawnNextWave() {
    const wave = generateObstacleWave(this.elapsedSeconds);
    for (const spec of wave) {
      const mesh = this.factory.createObstacleMesh(spec.kind);
      const x = laneToX(spec.lane);
      mesh.position.set(x, 0, this.nextSpawnZ);
      this.scene.add(mesh);
      const hangingPivot = spec.kind === 'heavy_bag' ? mesh.getObjectByName('hanging_bag') : undefined;
      this.obstacles.push({
        data: {
          id: this.nextEntityId++,
          kind: spec.kind,
          lane: spec.lane,
          z: this.nextSpawnZ,
          hit: false,
        },
        mesh,
        hangingPivot,
      });
    }

    const openLane = getOpenLaneForWave(wave);
    const formation = generateCoinFormation(openLane);
    for (const c of formation) {
      this.spawnCoin(c.lane, c.xOffset, c.y, this.nextSpawnZ + 3.5 - c.zOffset);
    }

    this.nextSpawnZ -= getSpawnSpacing(this.elapsedSeconds);
  }

  private spawnBurst(x: number, y: number, z: number, hexColor: number, count: number, speed: number) {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_COUNT;
      p.active = true;
      p.pos.set(x, y, z);
      const angle = Math.random() * Math.PI * 2;
      const lift = 1.5 + Math.random() * speed * 0.9;
      const horiz = (0.3 + Math.random() * 0.85) * speed;
      p.vel.set(Math.cos(angle) * horiz, lift, Math.sin(angle) * horiz);
      p.maxLife = 0.28 + Math.random() * 0.28;
      p.life = p.maxLife;
      p.scale = 0.7 + Math.random() * 0.85;
      p.color.setHex(hexColor);
    }
  }

  private showDialogue(text: string, isApology: boolean) {
    this.dialogueText = text;
    this.dialogueId++;
    this.isFinalApology = isApology;
    this.dialogueTimer = isApology ? 3.5 : 1.75;
    this.audio.speakLine(text, isApology);
  }

  private showBanner(text: string, kind: 'rage' | 'shield' | 'chocolate' | 'slip' | 'food', duration: number) {
    this.statusBanner = text;
    this.statusBannerKind = kind;
    this.statusBannerTimer = duration;
    this.statusBannerId++;
  }

  private handleCoachAttack() {
    const result = applyCoachHit({
      lives: this.lives,
      invulnerableTimer: this.invulnerableTimer,
      isGameOver: this.isWaitingGameOver,
      lastDialogue: this.dialogueText,
    });
    if (!result.hitApplied) return;

    this.lives = result.next.lives;
    this.invulnerableTimer = result.next.invulnerableTimer;
    this.coachAttackTimer = 0.52;
    this.hitAnimTimer = 0.58;
    this.hitstopTimer = 0.055;
    this.trauma = 0.85;
    this.hitFlashTimer = 0.14;
    this.rageState = resetCleanRunOnCollision(this.rageState);

    this.audio.playCoachSwingAndBonk();
    this.spawnBurst(this.playerX, this.playerY + 1.25, this.playerZ + 0.1, 0xffdf40, 16, 6.2);
    this.spawnBurst(this.playerX, this.playerY + 1.35, this.playerZ + 0.1, 0xff425c, 10, 5.2);

    if (result.dialogue) {
      this.showDialogue(result.dialogue, result.next.isGameOver);
    }

    if (result.next.isGameOver) {
      this.isWaitingGameOver = true;
      this.pendingGameOverTimer = 1.1;
      this.coachGap = 1.9;
      this.audio.stopMusic();
      this.audio.setRageActive(false);
      this.audio.playGameOver();
    } else {
      this.coachGap = COACH_POST_HIT_GAP;
    }

    this.syncBodyDataset();
    this.pushHud(true);
  }

  private finalizeGameOver() {
    this.gameState = 'gameover';
    this.isWaitingGameOver = false;

    const prevBest = this.highScores.bestDistance;
    const merged = mergeHighScores(this.highScores, this.runDistance, this.collectedCoins);
    this.newBest = merged.bestDistance > prevBest && Math.floor(this.runDistance) > 0;
    this.highScores = merged;
    saveHighScores(merged);

    this.syncBodyDataset();
    this.pushHud(true);
  }

  private startLoop() {
    const tick = () => {
      if (this.disposed) return;

      const now = performance.now();
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      this.update(dt);
      this.renderer.render(this.scene, this.camera);

      if (now - this.lastHudPush > 100) {
        this.pushHud(false);
        this.lastHudPush = now;
      }

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    gl.flush();
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private update(dt: number) {
    this.totalTime += dt;

    this.trauma = Math.max(0, this.trauma - dt * 2.2);
    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    if (this.dialogueTimer > 0) {
      this.dialogueTimer = Math.max(0, this.dialogueTimer - dt);
      if (this.dialogueTimer === 0 && !this.isWaitingGameOver && this.gameState === 'playing') {
        this.dialogueText = null;
      }
    }
    if (this.statusBannerTimer > 0) {
      this.statusBannerTimer = Math.max(0, this.statusBannerTimer - dt);
      if (this.statusBannerTimer === 0) {
        this.statusBanner = null;
        this.statusBannerKind = null;
      }
    }

    this.updateParticles(dt);

    if (this.gameState === 'title') {
      this.updateTitleShowcase();
      return;
    }

    if (this.gameState === 'charselect') {
      this.updateCharSelectShowcase();
      return;
    }

    if (this.gameState === 'paused') {
      return;
    }

    if (this.gameState === 'gameover') {
      this.animateFallPose(1);
      this.updateTitleShowcaseCameraSlow();
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.updateCamera(dt);
      return;
    }

    if (this.isWaitingGameOver) {
      this.pendingGameOverTimer -= dt;
      this.fallProgress = Math.min(1, this.fallProgress + dt * 2.4);
      this.animateFallPose(this.fallProgress);
      this.animateCoachAttack(dt);
      this.updateCamera(dt);
      if (this.pendingGameOverTimer <= 0) {
        this.finalizeGameOver();
      }
      return;
    }

    const mods = getCharacterModifiers(this.selectedCharacter);

    this.elapsedSeconds += dt;
    if (this.invulnerableTimer > 0) this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
    if (this.stumbleTimer > 0) this.stumbleTimer = Math.max(0, this.stumbleTimer - dt);
    if (this.hitAnimTimer > 0) this.hitAnimTimer = Math.max(0, this.hitAnimTimer - dt);
    if (this.foodThrowAnimTimer > 0) this.foodThrowAnimTimer = Math.max(0, this.foodThrowAnimTimer - dt);
    if (this.coachAttackTimer > 0) this.coachAttackTimer = Math.max(0, this.coachAttackTimer - dt);
    if (this.coachAngryFlexTimer > 0) this.coachAngryFlexTimer = Math.max(0, this.coachAngryFlexTimer - dt);
    if (this.coachSlipTimer > 0) {
      this.coachSlipTimer = Math.max(0, this.coachSlipTimer - dt);
      if (this.coachSlipTimer === 0) this.syncBodyDataset();
    }
    if (this.coachFoodHitTimer > 0) {
      this.coachFoodHitTimer = Math.max(0, this.coachFoodHitTimer - dt);
      if (this.coachFoodHitTimer === 0) this.syncBodyDataset();
    }
    if (this.jumpBufferTimer > 0) this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);

    // Tick strict 5-charge abilities (NO regeneration!)
    this.shieldState = tickMagicShield(this.shieldState, dt);
    this.chocolateState = tickChocolateState(this.chocolateState, dt);
    this.foodState = tickFoodThrowState(this.foodState, dt);

    if (this.selectedCharacter === 'chumak') {
      this.magicShield.update(
        this.totalTime,
        this.shieldState.active,
        this.shieldState.remainingTimer / SHIELD_DURATION,
      );
    }

    // Tick Coach Artur Rage Mode state machine
    const rageRes = tickRageState(this.rageState, dt);
    this.rageState = rageRes.next;
    if (rageRes.justTriggered) {
      this.coachAngryFlexTimer = 0.75;
      this.trauma = Math.max(this.trauma, 0.55);
      this.audio.setRageActive(true);
      this.audio.playRageActivate();
      const line = getRageVoiceLine(this.selectedCharacter);
      this.audio.speakLine(line, false);
      this.showBanner(DIALOGUE_RAGE_BANNER, 'rage', 3.4);
      this.spawnBurst(this.coachX, 1.35, this.playerZ + this.coachGap, 0xff2640, 18, 5.5);
      this.syncBodyDataset();
      this.pushHud(true);
    } else if (rageRes.justEnded) {
      this.audio.setRageActive(false);
      this.syncBodyDataset();
      this.pushHud(true);
    }

    const targetSpeed = getTargetSpeed(this.elapsedSeconds) * mods.speedMult;
    const stumbleFactor = this.stumbleTimer > 0 ? 0.65 : 1.0;
    this.currentSpeed = THREE.MathUtils.damp(this.currentSpeed, targetSpeed * stumbleFactor, 4.0, dt);

    this.playerZ -= this.currentSpeed * dt;
    this.runDistance += this.currentSpeed * dt;

    const desiredX = laneToX(this.targetLane);
    this.playerX = THREE.MathUtils.damp(this.playerX, desiredX, mods.laneDamp, dt);
    this.dodgeTilt = THREE.MathUtils.damp(this.dodgeTilt, 0, 9.5, dt);

    this.tryConsumeJump();
    if (this.isJumping || this.playerY > 0) {
      this.playerVy -= GRAVITY * dt;
      this.playerY += this.playerVy * dt;
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.playerVy = 0;
        this.isJumping = false;
        this.scaleX = 1.22;
        this.scaleY = 0.78;
        this.audio.playLand();
        this.spawnBurst(this.playerX, 0.08, this.playerZ, 0xdfe6ee, 5, 2.5);
      }
    }

    if (this.isSliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) {
        this.isSliding = false;
        this.slideTimer = 0;
      }
    }

    this.scaleX = THREE.MathUtils.damp(this.scaleX, 1, 12, dt);
    this.scaleY = THREE.MathUtils.damp(this.scaleY, 1, 12, dt);

    // Coach Artur AI (pauses chasing while slipping on chocolate or hit by food!)
    const tier = getDifficultyTier(this.elapsedSeconds);
    if (this.coachSlipTimer <= 0 && this.coachFoodHitTimer <= 0) {
      this.coachGap = updateCoachGap(
        this.coachGap,
        dt,
        tier,
        this.rageState.cleanRunTimer,
        this.rageState.active,
        mods.cleanEscapeBonus,
      );
    }
    const trailOffset = this.coachGap > 2.1 && !this.rageState.active ? -0.78 : -0.22;
    const desiredCoachX = THREE.MathUtils.clamp(this.playerX + trailOffset, -3.1, 3.1);
    this.coachX = THREE.MathUtils.damp(this.coachX, desiredCoachX, this.rageState.active ? 7.5 : 4.8, dt);

    // Update thrown burgers & french fries flying toward Coach Artur!
    const coachZ = this.playerZ + this.coachGap;
    for (let i = this.foodProjectiles.length - 1; i >= 0; i--) {
      const food = this.foodProjectiles[i];
      food.x = THREE.MathUtils.damp(food.x, this.coachX, 7.2, dt);
      food.vy -= 14 * dt;
      food.y = Math.max(0.45, food.y + food.vy * dt);
      food.z += food.vzRel * dt - this.currentSpeed * dt * 0.1;
      food.mesh.position.set(food.x, food.y, food.z);
      food.mesh.rotation.x += dt * 9.5;
      food.mesh.rotation.y += dt * 11;

      if (!food.triggered && food.z >= coachZ - 0.95) {
        food.triggered = true;
        this.coachFoodHitTimer = COACH_FOOD_HIT_DURATION;
        this.coachGap = applyCoachFoodHit(this.coachGap);
        this.trauma = Math.max(this.trauma, 0.34);
        this.audio.playFoodHit();
        this.showBanner(DIALOGUE_FOOD_HIT_BANNER, 'food', 1.85);
        // Funny ketchup, mustard/cheese & golden fries burst!
        this.spawnBurst(this.coachX, 1.45, coachZ, 0xd92638, 12, 5.2);
        this.spawnBurst(this.coachX, 1.38, coachZ, 0xffd633, 14, 5.6);
        this.spawnBurst(
          this.coachX,
          1.35,
          coachZ,
          food.kind === 'burger' ? 0x52b832 : 0xf5be2a,
          8,
          4.4,
        );
        this.syncBodyDataset();
        this.pushHud(true);
      }

      if (food.triggered || food.z > this.playerZ + 18) {
        this.scene.remove(food.mesh);
        this.foodProjectiles.splice(i, 1);
      }
    }

    // Update thrown chocolate bars & detect Coach Artur slip!
    for (let i = this.chocolateBars.length - 1; i >= 0; i--) {
      const bar = this.chocolateBars[i];
      if (!bar.landed) {
        bar.vy -= 22 * dt;
        bar.y += bar.vy * dt;
        bar.z += 3.2 * dt; // Tossed slightly back toward Coach Artur!
        bar.mesh.rotation.x += dt * 11;
        bar.mesh.rotation.z += dt * 6;
        if (bar.y <= 0.08) {
          bar.y = 0.08;
          bar.vy = 0;
          bar.landed = true;
          bar.mesh.rotation.set(0, Math.random() * 0.4 - 0.2, 0);
        }
        bar.mesh.position.set(bar.x, bar.y, bar.z);
      } else {
        // Gentle sheen bob when waiting on the path
        bar.mesh.rotation.y += dt * 1.4;
      }

      // Check if Coach Artur encounters the chocolate bar
      if (!bar.triggered && bar.z <= coachZ + 0.85 && bar.z >= coachZ - 2.2) {
        bar.triggered = true;
        this.coachSlipTimer = COACH_SLIP_DURATION;
        this.coachGap = applyCoachChocolateSlip(this.coachGap);
        this.trauma = Math.max(this.trauma, 0.36);
        this.audio.playCoachSlip();
        this.showBanner(DIALOGUE_COACH_SLIP_BANNER, 'slip', 2.1);
        this.spawnBurst(this.coachX, 0.35, coachZ, 0x6b3820, 14, 5.2);
        this.spawnBurst(this.coachX, 1.35, coachZ, 0xffe066, 12, 4.8);
        this.syncBodyDataset();
        this.pushHud(true);
      }

      if (bar.triggered || bar.z > this.playerZ + 18) {
        this.scene.remove(bar.mesh);
        this.chocolateBars.splice(i, 1);
      }
    }

    if (
      this.coachSlipTimer <= 0 &&
      this.coachFoodHitTimer <= 0 &&
      this.coachGap <= COACH_MIN_GAP + 0.08 &&
      this.invulnerableTimer <= 0
    ) {
      this.handleCoachAttack();
    }

    this.env.update(this.playerZ);
    this.keyLight.position.set(this.playerX - 6, 11, this.playerZ + 6);
    this.keyLight.target.position.set(this.playerX, 0, this.playerZ - 6);

    while (this.nextSpawnZ > this.playerZ - 90) {
      this.spawnNextWave();
    }

    // Obstacle collisions (temporarily ignored while Chumak's Magic Shield is active)
    const playerBox = { x: this.playerX, y: this.playerY, z: this.playerZ, isSliding: this.isSliding };
    const shieldOn = this.shieldState.active;

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      if (obs.hangingPivot) {
        obs.hangingPivot.rotation.z = Math.sin(this.totalTime * 2.1 + obs.data.id) * 0.075;
      }

      if (!obs.data.hit) {
        if (shieldOn) {
          if (checkObstacleCollision(playerBox, obs.data, false)) {
            obs.data.hit = true;
            this.audio.playShieldBlock();
            this.spawnBurst(this.playerX, this.playerY + 1.0, obs.data.z, 0xff9a2e, 9, 4.4);
          }
        } else if (checkObstacleCollision(playerBox, obs.data, false)) {
          obs.data.hit = true;
          this.stumbleTimer = 0.48;
          this.rageState = resetCleanRunOnCollision(this.rageState);
          this.trauma = Math.max(this.trauma, 0.42);
          this.audio.playObstacleBump();
          this.spawnBurst(this.playerX, this.playerY + 0.8, this.playerZ - 0.2, 0xffaa33, 8, 4.2);

          const def = OBSTACLE_DEFS[obs.data.kind];
          this.coachGap = Math.max(COACH_MIN_GAP, this.coachGap - def.coachPenalty);
          if (
            this.coachSlipTimer <= 0 &&
            this.coachFoodHitTimer <= 0 &&
            this.coachGap <= COACH_MIN_GAP + 0.15 &&
            this.invulnerableTimer <= 0
          ) {
            this.handleCoachAttack();
          }
        }
      }

      if (obs.data.z > this.playerZ + 14) {
        this.scene.remove(obs.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    // Coin collection (adds to both run score and persistent wallet!)
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const coin = this.coins[i];
      if (!coin.data.collected) {
        coin.mesh.rotation.y += dt * 3.4;
        coin.mesh.position.y = coin.data.y + Math.sin(this.totalTime * 4.5 + coin.data.id) * 0.14;
        if (checkCoinCollision(playerBox, coin.data, mods.coinRadius)) {
          coin.data.collected = true;
          coin.mesh.visible = false;
          this.collectedCoins++;
          this.wallet = addCoinsToWallet(this.wallet, 1);
          saveWallet(this.wallet);
          this.audio.playCoin();
          this.spawnBurst(coin.mesh.position.x, coin.mesh.position.y, coin.mesh.position.z, 0xffd633, 6, 3.8);
          this.syncBodyDataset();
        }
      }
      if (coin.data.z > this.playerZ + 12 || coin.data.collected) {
        this.scene.remove(coin.mesh);
        this.coins.splice(i, 1);
      }
    }

    this.animatePlayerRun(dt);
    this.animateCoachRun(dt);
    this.updateCamera(dt);
  }

  private animatePlayerRun(dt: number) {
    const rig = this.activePlayer;
    rig.root.position.set(this.playerX, 0, this.playerZ);
    rig.bodyPivot.position.y = this.playerY;
    rig.bodyPivot.scale.set(this.scaleX, this.scaleY, 1);
    const shScale = Math.max(0.42, 1 - this.playerY * 0.18);
    rig.shadow.scale.set(shScale, shScale, 1);

    const blinkHide = this.invulnerableTimer > 0 && Math.floor(this.invulnerableTimer * 14) % 2 === 0;
    rig.bodyPivot.visible = !blinkHide;

    rig.bodyPivot.rotation.set(0, 0, this.dodgeTilt);
    rig.torso.rotation.set(0, 0, 0);
    rig.head.rotation.set(0, 0, 0);

    if (this.hitAnimTimer > 0) {
      const p = Math.sin((this.hitAnimTimer / 0.58) * Math.PI);
      rig.torso.rotation.x = -0.35 * p;
      rig.leftArm.rotation.x = -2.4 * p;
      rig.rightArm.rotation.x = -2.4 * p;
      rig.head.rotation.y = Math.sin(this.totalTime * 28) * 0.25;
      return;
    }

    if (this.isSliding) {
      rig.bodyPivot.position.y = 0;
      rig.bodyPivot.rotation.x = 1.05;
      rig.torso.rotation.x = 0.22;
      rig.leftLeg.rotation.x = -0.3;
      rig.rightLeg.rotation.x = -0.5;
      rig.leftArm.rotation.x = -0.7;
      rig.rightArm.rotation.x = -0.7;
      return;
    }

    if (this.isJumping) {
      rig.torso.rotation.x = 0.16;
      rig.leftLeg.rotation.x = -0.65;
      rig.rightLeg.rotation.x = 0.48;
      rig.leftArm.rotation.x = -0.9;
      rig.rightArm.rotation.x = -0.65;
      return;
    }

    this.strideAccum += this.currentSpeed * dt * 1.15;
    const phase = this.strideAccum;
    const swing = Math.sin(phase);

    const sign = swing >= 0 ? 1 : -1;
    if (sign !== this.lastStepSign) {
      this.lastStepSign = sign;
      this.audio.playFootstep();
    }

    rig.bodyPivot.position.y = Math.abs(Math.cos(phase)) * 0.16;
    rig.torso.rotation.x = this.stumbleTimer > 0 ? 0.35 : 0.14;
    rig.torso.rotation.y = swing * 0.12;
    rig.leftLeg.rotation.x = swing * 0.85;
    rig.rightLeg.rotation.x = -swing * 0.85;
    rig.leftArm.rotation.x = -swing * 0.92;
    rig.rightArm.rotation.x = swing * 0.92;
    rig.head.rotation.x = -0.06;

    // Unique throwing animation for Lesha Pokryshka — Alter Ego tossing burger & fries behind him!
    if (this.foodThrowAnimTimer > 0) {
      const p = Math.sin((this.foodThrowAnimTimer / 0.42) * Math.PI);
      rig.torso.rotation.y += 0.55 * p;
      rig.rightArm.rotation.x = -2.75 * p;
      rig.leftArm.rotation.x = -0.55 * p;
      rig.head.rotation.y = 0.35 * p;
    }
  }

  private animateCoachRun(dt: number) {
    this.coach.root.position.set(this.coachX, 0, this.playerZ + this.coachGap);
    this.coach.bodyPivot.rotation.set(0, 0, 0);

    // Funny cartoon SLIP animation when Coach Artur hits Stah's chocolate bar!
    if (this.coachSlipTimer > 0) {
      const p = Math.sin((this.coachSlipTimer / COACH_SLIP_DURATION) * Math.PI);
      this.coach.bodyPivot.position.y = 0.25 + p * 0.55;
      this.coach.bodyPivot.rotation.x = -1.18 * p;
      this.coach.bodyPivot.rotation.z = Math.sin(this.totalTime * 22) * 0.28 * p;
      this.coach.torso.rotation.x = -0.25;
      this.coach.leftLeg.rotation.x = -1.35 + Math.sin(this.totalTime * 28) * 0.55;
      this.coach.rightLeg.rotation.x = -0.75 + Math.cos(this.totalTime * 28) * 0.55;
      this.coach.leftArm.rotation.x = -2.6 + Math.sin(this.totalTime * 24) * 0.4;
      this.coach.rightArm.rotation.x = -2.4 + Math.cos(this.totalTime * 24) * 0.4;
      this.coach.head.rotation.y = Math.sin(this.totalTime * 30) * 0.26;
      if (this.coach.rageAura) this.coach.rageAura.visible = false;
      return;
    }

    // Funny cartoon FOOD-HIT wobble when Coach Artur gets pelted by a burger or french fries!
    if (this.coachFoodHitTimer > 0) {
      const p = Math.sin((this.coachFoodHitTimer / COACH_FOOD_HIT_DURATION) * Math.PI);
      this.coach.bodyPivot.position.y = 0.1 + p * 0.28;
      this.coach.bodyPivot.rotation.x = -0.45 * p;
      this.coach.bodyPivot.rotation.z = Math.sin(this.totalTime * 26) * 0.22 * p;
      this.coach.head.rotation.y = Math.sin(this.totalTime * 34) * 0.42;
      this.coach.leftArm.rotation.x = -2.1 * p;
      this.coach.rightArm.rotation.x = -1.9 * p;
      this.coach.leftLeg.rotation.x = 0.4 * p;
      this.coach.rightLeg.rotation.x = -0.45 * p;
      if (this.coach.rageAura) this.coach.rageAura.visible = false;
      return;
    }

    const rage = this.rageState.active;
    if (this.coach.rageAura) {
      this.coach.rageAura.visible = rage;
      if (rage) {
        const p = 1 + Math.sin(this.totalTime * 16) * 0.12;
        this.coach.rageAura.scale.set(p, 1, p);
      }
    }
    if (this.coach.rageEyeMat) {
      this.coach.rageEyeMat.emissive.setHex(rage ? 0xff2640 : 0x000000);
      this.coach.rageEyeMat.emissiveIntensity = rage ? 2.2 : 0;
    }

    const strideMult = rage ? 1.55 : 1.12;
    this.coachStrideAccum += this.currentSpeed * dt * strideMult;
    const phase = this.coachStrideAccum;
    const swing = Math.sin(phase);

    this.coach.bodyPivot.position.y = Math.abs(Math.cos(phase)) * (rage ? 0.22 : 0.14);
    this.coach.torso.rotation.x = rage ? 0.34 : 0.2;
    this.coach.leftLeg.rotation.x = swing * (rage ? 1.05 : 0.78);
    this.coach.rightLeg.rotation.x = -swing * (rage ? 1.05 : 0.78);

    if (this.coachAngryFlexTimer > 0) {
      this.coach.leftArm.rotation.x = -2.4 + Math.sin(this.totalTime * 28) * 0.25;
      this.coach.rightArm.rotation.x = -2.6 + Math.cos(this.totalTime * 28) * 0.25;
      this.coach.head.rotation.y = Math.sin(this.totalTime * 22) * 0.18;
    } else if (this.coachAttackTimer > 0) {
      this.animateCoachAttack(dt);
    } else {
      this.coach.leftArm.rotation.x = -swing * (rage ? 1.1 : 0.85);
      this.coach.rightArm.rotation.x =
        (rage ? -1.65 : -1.15) + Math.sin(phase * (rage ? 1.4 : 0.9)) * 0.42;
      this.coach.rightArm.rotation.z = -0.15;
      this.coach.head.rotation.y = 0;
    }
  }

  private animateCoachAttack(_dt: number) {
    const progress = 1 - Math.max(0, this.coachAttackTimer / 0.52);
    if (progress < 0.35) {
      this.coach.rightArm.rotation.x = THREE.MathUtils.lerp(-1.2, -2.95, progress / 0.35);
    } else {
      this.coach.rightArm.rotation.x = THREE.MathUtils.lerp(-2.95, -0.35, (progress - 0.35) / 0.65);
    }
    this.coach.torso.rotation.x = 0.32;
  }

  private animateFallPose(p: number) {
    const rig = this.activePlayer;
    const eased = 1 - Math.pow(1 - p, 3);
    rig.bodyPivot.visible = true;
    rig.bodyPivot.position.y = Math.sin(eased * Math.PI) * 0.6 + 0.18 * eased;
    rig.bodyPivot.rotation.x = eased * (Math.PI * 0.48);
    rig.leftArm.rotation.x = -1.5 * eased;
    rig.rightArm.rotation.x = -1.8 * eased;
    rig.leftLeg.rotation.x = 0.25 * eased;
    rig.rightLeg.rotation.x = -0.25 * eased;

    this.magicShield.update(this.totalTime, false, 0);

    this.coach.root.position.set(this.playerX + 0.55, 0, this.playerZ + 1.8);
    this.coach.bodyPivot.position.y = 0;
    this.coach.bodyPivot.rotation.set(0, 0, 0);
    this.coach.torso.rotation.x = 0.12;
    this.coach.rightArm.rotation.x = -1.4 + Math.sin(this.totalTime * 6) * 0.28;
    this.coach.leftArm.rotation.x = -0.3;
    this.coach.leftLeg.rotation.x = 0;
    this.coach.rightLeg.rotation.x = 0;
  }

  private updateTitleShowcase() {
    const t = this.totalTime;
    const rig = this.activePlayer;
    rig.root.position.set(0, 0, 0);
    rig.root.rotation.y = 0.28;
    rig.bodyPivot.visible = true;
    rig.bodyPivot.position.y = Math.abs(Math.sin(t * 4.5)) * 0.12;
    rig.bodyPivot.rotation.set(0, 0, 0);
    rig.torso.rotation.set(0, Math.sin(t * 2.2) * 0.08, 0);
    rig.leftArm.rotation.x = -0.85 + Math.sin(t * 4.5) * 0.12;
    rig.rightArm.rotation.x = -0.95 - Math.sin(t * 4.5) * 0.12;
    rig.leftLeg.rotation.x = -0.1;
    rig.rightLeg.rotation.x = 0.1;

    this.magicShield.update(t, this.selectedCharacter === 'chumak', 0.6);
    this.stahPreviewChocolate.visible = false;
    this.alterPreviewBurger.visible = false;
    this.alterPreviewFries.visible = false;

    this.coach.root.position.set(-1.35, 0, -2.9);
    this.coach.root.rotation.y = 0.18;
    this.coach.bodyPivot.position.y = Math.abs(Math.sin(t * 3.8 + 1)) * 0.08;
    this.coach.bodyPivot.rotation.set(0, 0, 0);
    this.coach.torso.rotation.x = 0.14;
    this.coach.rightArm.rotation.x = -1.6 + Math.sin(t * 7.2) * 0.35;
    this.coach.leftArm.rotation.x = -0.45;
    if (this.coach.rageAura) this.coach.rageAura.visible = false;

    for (const coin of this.coins) {
      coin.mesh.rotation.y += 0.025;
    }

    _camTarget.set(
      2.3 + Math.sin(t * 0.45) * 0.45,
      2.6 + Math.sin(t * 0.6) * 0.14,
      5.8 + Math.cos(t * 0.35) * 0.25,
    );
    _lookTarget.set(-0.8, 1.45, -1.6);
    this.camera.position.lerp(_camTarget, 0.06);
    this.camera.lookAt(_lookTarget);
  }

  private updateCharSelectShowcase() {
    const t = this.totalTime;
    const isPortrait = this.camera.aspect < 0.9;
    const rig = this.activePlayer;
    const charX = isPortrait ? 0 : -1.1;
    rig.root.position.set(charX, 0, 0);
    rig.root.rotation.y = (isPortrait ? 0.2 : 0.36) + Math.sin(t * 0.8) * 0.36;
    rig.bodyPivot.visible = true;
    rig.bodyPivot.position.y = Math.abs(Math.sin(t * 3.8)) * 0.08;
    rig.bodyPivot.rotation.set(0, 0, 0);
    rig.torso.rotation.set(0, 0, 0);
    rig.leftArm.rotation.x = -0.3 + Math.sin(t * 3.8) * 0.09;
    rig.rightArm.rotation.x = -0.3 - Math.sin(t * 3.8) * 0.09;
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;

    // Show Chumak's Magic Shield live on Character Select!
    this.magicShield.update(t, this.selectedCharacter === 'chumak', 0.65);

    // Show floating Chocolate Bar next to Stah on Character Select!
    this.stahPreviewChocolate.visible = this.selectedCharacter === 'stah';
    if (this.stahPreviewChocolate.visible) {
      this.stahPreviewChocolate.position.set(
        charX + 1.05,
        1.26 + Math.sin(t * 3.2) * 0.12,
        0.2,
      );
      this.stahPreviewChocolate.rotation.set(0.68, t * 1.4, 0.2);
    }

    // Show floating Hamburger & French Fries flanking Lesha Pokryshka — Alter Ego!
    const showAlterFood = this.selectedCharacter === 'lesha_alter';
    this.alterPreviewBurger.visible = showAlterFood;
    this.alterPreviewFries.visible = showAlterFood;
    if (showAlterFood) {
      this.alterPreviewBurger.position.set(
        charX + 0.96,
        1.42 + Math.sin(t * 3.1) * 0.12,
        0.22,
      );
      this.alterPreviewBurger.rotation.set(0.28, t * 1.5, -0.1);
      this.alterPreviewFries.position.set(
        charX - 0.96,
        1.18 + Math.cos(t * 2.9) * 0.12,
        0.22,
      );
      this.alterPreviewFries.rotation.set(0.2, -t * 1.35, 0.12);
    }

    this.coach.root.position.set(-3.45, 0, -7.2);
    this.coach.root.rotation.y = 0.22;
    this.coach.bodyPivot.rotation.set(0, 0, 0);
    this.coach.rightArm.rotation.x = -1.4 + Math.sin(t * 5) * 0.25;
    if (this.coach.rageAura) this.coach.rageAura.visible = false;

    if (isPortrait) {
      _camTarget.set(0.15, 1.9, 5.9);
      _lookTarget.set(0, 0.15, 0);
    } else {
      _camTarget.set(0.9, 1.75, 4.35);
      _lookTarget.set(0.12, 1.1, 0);
    }
    this.camera.position.lerp(_camTarget, 0.14);
    this.camera.lookAt(_lookTarget);
  }

  private updateTitleShowcaseCameraSlow() {
    const t = this.totalTime;
    _camTarget.set(this.playerX + 2.5 + Math.sin(t * 0.5) * 0.5, 2.9, this.playerZ + 4.9);
    _lookTarget.set(this.playerX, 0.9, this.playerZ + 0.6);
    this.camera.position.lerp(_camTarget, 0.06);
    this.camera.lookAt(_lookTarget);
  }

  private updateCamera(dt: number) {
    this.activePlayer.root.rotation.y = Math.PI;
    this.coach.root.rotation.y = Math.PI;

    const speedRatio = Math.max(0, (this.currentSpeed - 11.5) / 13);
    const rageFovBoost = this.rageState.active ? 5 : 0;
    const desiredFov = 58 + speedRatio * 9 + rageFovBoost;
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, desiredFov, 5, dt);
    this.camera.updateProjectionMatrix();

    const shakeAmt = this.trauma * this.trauma * 0.32;
    const shakeX = (Math.random() * 2 - 1) * shakeAmt;
    const shakeY = (Math.random() * 2 - 1) * shakeAmt;

    _camTarget.set(
      this.playerX * 0.58 + 0.25 + shakeX,
      4.95 + this.playerY * 0.3 + shakeY,
      this.playerZ + 10.6,
    );
    _lookTarget.set(this.playerX * 0.5, 1.2 + this.playerY * 0.16, this.playerZ - 5.2);

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camTarget.x, 9.0, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camTarget.y, 9.0, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camTarget.z, 12.0, dt);
    this.camera.lookAt(_lookTarget);
  }

  private updateParticles(dt: number) {
    let anyChanged = false;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyChanged = true;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        _mat4.makeScale(0, 0, 0);
        this.particleMesh.setMatrixAt(i, _mat4);
        continue;
      }
      p.vel.y -= 14 * dt;
      p.pos.addScaledVector(p.vel, dt);
      const ratio = p.life / p.maxLife;
      const s = p.scale * ratio;
      _scaleVec.set(s, s, s);
      _quat.setFromEuler(new THREE.Euler(p.life * 6, p.life * 4, 0));
      _mat4.compose(p.pos, _quat, _scaleVec);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, p.color);
    }
    if (anyChanged) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private pushHud(force: boolean) {
    if (!force && this.gameState === 'paused') return;
    const snapshot: HudSnapshot = {
      gameState: this.gameState,
      selectedCharacter: this.selectedCharacter,
      unlockedCharacters: this.wallet.unlockedCharacters,
      walletCoins: this.wallet.totalCoins,
      coins: this.collectedCoins,
      distance: Math.floor(this.runDistance),
      lives: this.lives,
      maxLives: MAX_LIVES,
      speedKmh: Math.round(this.currentSpeed * 2.2),
      difficultyLabel: getDifficultyLabel(getDifficultyTier(this.elapsedSeconds)),
      coachProximity: getCoachProximityRatio(this.coachGap),
      coachSlipping: this.coachSlipTimer > 0,
      coachFoodHit: this.coachFoodHitTimer > 0,
      cleanRunTimer: this.rageState.cleanRunTimer,
      cleanRunTarget: RAGE_TRIGGER_CLEAN_SECONDS,
      rageActive: this.rageState.active,
      rageRemaining: this.rageState.remainingTimer,
      shieldActive: this.shieldState.active,
      shieldRemaining: this.shieldState.remainingTimer,
      shieldDuration: SHIELD_DURATION,
      abilityCharges: this.getCurrentCharges(),
      abilityMaxCharges:
        this.selectedCharacter === 'oleksii' ? 0 : MAX_ABILITY_CHARGES,
      chocolateDebounce:
        this.selectedCharacter === 'lesha_alter'
          ? this.foodState.throwDebounce
          : this.chocolateState.throwDebounce,
      nextFoodKind: this.foodState.nextKind,
      dialogue: this.dialogueText,
      dialogueId: this.dialogueId,
      isFinalApology: this.isFinalApology,
      statusBanner: this.statusBanner,
      statusBannerKind: this.statusBannerKind,
      statusBannerId: this.statusBannerId,
      highScores: this.highScores,
      hitFlash: this.hitFlashTimer > 0,
      newBest: this.newBest,
    };
    this.onHudUpdate(snapshot);
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    this.audio.dispose();
    this.clearDynamicEntities();
    this.env.dispose();
    this.factory.dispose();
    this.textures.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
