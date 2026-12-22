export type LaneIndex = -1 | 0 | 1; // -1: LEFT, 0: CENTER, 1: RIGHT

export type GameState = 'title' | 'charselect' | 'playing' | 'paused' | 'gameover';

export type CharacterId = 'oleksii' | 'lesha_alter' | 'chumak' | 'stah';

export type AbilityType = 'none' | 'fastfood' | 'shield' | 'chocolate';

export type FoodKind = 'burger' | 'fries';

export interface CharacterStats {
  speed: number; // 1..10
  stamina: number; // 1..10
  jump: number; // 1..10
  agility: number; // 1..10
  luck: number; // 1..10
}

export interface CharacterAbilityInfo {
  type: AbilityType;
  name: string;
  shortLabel: string;
  description: string;
  keyBind: string;
  durationSec: number;
  maxCharges: number;
  hasActiveAbility: boolean;
}

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  shortName: string;
  description: string;
  stats: CharacterStats;
  ability: CharacterAbilityInfo;
  rageVoiceLine: string;
  accentHex: string;
  priceCoins: number;
}

export const MAX_ABILITY_CHARGES = 5;
export const ALTER_EGO_PRICE = 2000;

export const CHARACTER_PROFILES: Record<CharacterId, CharacterProfile> = {
  oleksii: {
    id: 'oleksii',
    name: 'OLEKSII POKRYSHKA',
    shortName: 'Oleksii',
    description:
      'Боець-кікбоксер який вчиться в шарагє за стипендію 3к гривень, дуже добре товаришує з Артуром. Олюблений учень Артура в залі. Прораб не отдає гроші',
    stats: {
      speed: 8,
      stamina: 8,
      jump: 8,
      agility: 8,
      luck: 7,
    },
    ability: {
      type: 'none',
      name: 'СТАНДАРТНИЙ БІГУН',
      shortLabel: 'БІГУН',
      description:
        'Збалансований біг, стрибки, ухилення та збір монет без обмежень і без спецздібності.',
      keyBind: 'Пасивна',
      durationSec: 0,
      maxCharges: 0,
      hasActiveAbility: false,
    },
    rageVoiceLine: 'ТА НУ, ОЛЕКСІЮ! СТІЙ!',
    accentHex: '#8ed84a',
    priceCoins: 0,
  },
  lesha_alter: {
    id: 'lesha_alter',
    name: 'Lesha Pokryshka — Alter Ego',
    shortName: 'Alter Ego',
    description: 'Син депутата і голови Вишневської ради. Голова парку характєр',
    stats: {
      speed: 9,
      stamina: 8,
      jump: 8,
      agility: 9,
      luck: 9,
    },
    ability: {
      type: 'fastfood',
      name: 'ФАСТФУД-АТАКА',
      shortLabel: 'ФАСТФУД',
      description:
        'Кидає бургери та картоплю фрі прямо в тренера Артура: смішне влучання, бризки соусу та відштовхування. Рівно 5 разів за гру.',
      keyBind: 'E',
      durationSec: 0,
      maxCharges: MAX_ABILITY_CHARGES,
      hasActiveAbility: true,
    },
    rageVoiceLine: 'ЛЕШО, ТА СКІЛЬКИ МОЖНА ЦИХ БУРГЕРІВ?!',
    accentHex: '#ffd633',
    priceCoins: ALTER_EGO_PRICE,
  },
  chumak: {
    id: 'chumak',
    name: 'CHUMAK',
    shortName: 'Chumak',
    description:
      'Боксер в червоній майці, адміністратор Антікоч, їздить на трамваї.',
    stats: {
      speed: 7,
      stamina: 9,
      jump: 6,
      agility: 6,
      luck: 8,
    },
    ability: {
      type: 'shield',
      name: 'МАГІЧНИЙ ЩИТ',
      shortLabel: 'ЩИТ',
      description:
        'Помаранчева магічна енергія на 5 с дозволяє проходити крізь рукавички, шоломи, сумки й інші перешкоди без втрати швидкості. Рівно 5 разів за гру.',
      keyBind: 'E',
      durationSec: 5,
      maxCharges: MAX_ABILITY_CHARGES,
      hasActiveAbility: true,
    },
    rageVoiceLine: 'ТА НУ, СТІЙ! НУ ПОСТРИВАЙ!',
    accentHex: '#ff8a1f',
    priceCoins: 0,
  },
  stah: {
    id: 'stah',
    name: 'STAH',
    shortName: 'Stah',
    description:
      'Андрій дуже активна брудна дитина яка кидається шоколадом кожне тренування. Олюблений учень Артура, а також його близький колега.',
    stats: {
      speed: 9,
      stamina: 7,
      jump: 7,
      agility: 9,
      luck: 6,
    },
    ability: {
      type: 'chocolate',
      name: 'КИДОК ШОКОЛАДУ',
      shortLabel: 'ШОКОЛАД',
      description:
        'Кидає плитку шоколаду позаду себе: коач Артур кумедно послизнеться і відстане на доріжці. Рівно 5 разів за гру.',
      keyBind: 'E',
      durationSec: 0,
      maxCharges: MAX_ABILITY_CHARGES,
      hasActiveAbility: true,
    },
    rageVoiceLine: 'ТА НУ, СТАХУ! СТІЙ!',
    accentHex: '#4da6ff',
    priceCoins: 0,
  },
};

export const CHARACTER_LIST: readonly CharacterProfile[] = [
  CHARACTER_PROFILES.oleksii,
  CHARACTER_PROFILES.lesha_alter,
  CHARACTER_PROFILES.chumak,
  CHARACTER_PROFILES.stah,
];

export type DifficultyTier = 'easy' | 'medium' | 'difficult' | 'very_difficult';

export type ObstacleKind =
  | 'boxing_gloves'
  | 'headguard'
  | 'heavy_bag'
  | 'sports_bag'
  | 'kick_pad_stack';

export type ObstacleAction = 'jump' | 'dodge' | 'slide';

export interface ObstacleDef {
  kind: ObstacleKind;
  name: string;
  requiredAction: ObstacleAction;
  width: number;
  height: number;
  depth: number;
  yOffset: number;
  coachPenalty: number;
}

export interface SpawnedObstacle {
  id: number;
  kind: ObstacleKind;
  lane: LaneIndex;
  z: number;
  hit: boolean;
}

export interface SpawnedCoin {
  id: number;
  lane: LaneIndex;
  xOffset: number;
  y: number;
  z: number;
  collected: boolean;
}

export interface HighScoreData {
  bestDistance: number;
  bestCoins: number;
  totalRuns: number;
}

export const LANE_WIDTH = 2.4;
export const LANE_POSITIONS: readonly number[] = [-LANE_WIDTH, 0, LANE_WIDTH];
export const TRACK_HALF_WIDTH = 4.2;

export const MAX_LIVES = 3;
export const INVULNERABILITY_DURATION = 1.65;
export const JUMP_VELOCITY = 12.2;
export const GRAVITY = 31.5;
export const SLIDE_DURATION = 0.62;
export const PLAYER_BASE_HEIGHT = 1.85;
export const PLAYER_SLIDE_HEIGHT = 0.92;
export const PLAYER_HALF_WIDTH = 0.36;
export const PLAYER_HALF_DEPTH = 0.3;

export const BASE_SPEED = 11.5;
export const MAX_SPEED = 24.5;

export const COACH_MIN_GAP = 1.35;
export const COACH_START_GAP = 4.4;
export const COACH_MAX_GAP = 8.4;
export const COACH_POST_HIT_GAP = 4.2;

export const SHIELD_DURATION = 5.0;
export const CHOCOLATE_THROW_DEBOUNCE = 0.85;
export const FOOD_THROW_DEBOUNCE = 0.65;
export const COACH_SLIP_DURATION = 1.65;
export const COACH_SLIP_PUSHBACK = 3.1;
export const COACH_FOOD_HIT_DURATION = 1.15;
export const COACH_FOOD_HIT_PUSHBACK = 2.05;

export const RAGE_TRIGGER_CLEAN_SECONDS = 30.0;
export const RAGE_DURATION_SECONDS = 8.0;

// Exact requested character voice lines (do NOT translate!)
export const DIALOGUE_HIT_1 = 'Coach Артур!';
export const DIALOGUE_HIT_2 = 'Coach Артур!';
export const DIALOGUE_HIT_3 = 'Простите меня... coach...';
export const DIALOGUE_RAGE_BANNER = 'КОАЧ АРТУР РОЗЛЮТИВСЯ!';
export const DIALOGUE_SHIELD_BANNER = 'МАГІЧНИЙ ЩИТ АКТИВОВАНО!';
export const DIALOGUE_CHOCOLATE_BANNER = 'ШОКОЛАД КИНУТО!';
export const DIALOGUE_COACH_SLIP_BANNER = 'КОАЧ ПОСЛИЗНУВСЯ!';
export const DIALOGUE_FOOD_THROW_BURGER = 'БУРГЕР ПОЛЕТІВ!';
export const DIALOGUE_FOOD_THROW_FRIES = 'КАРТОПЛЯ ФРІ!';
export const DIALOGUE_FOOD_HIT_BANNER = 'СМАЧНОГО, КОАЧ!';
export const DIALOGUE_NO_CHARGES_BANNER = 'ЗАРЯДИ ВИЧЕРПАНО!';

export const OBSTACLE_DEFS: Record<ObstacleKind, ObstacleDef> = {
  boxing_gloves: {
    kind: 'boxing_gloves',
    name: 'Боксерські рукавички',
    requiredAction: 'jump',
    width: 1.55,
    height: 0.92,
    depth: 1.05,
    yOffset: 0,
    coachPenalty: 1.65,
  },
  headguard: {
    kind: 'headguard',
    name: 'Шолом',
    requiredAction: 'jump',
    width: 1.3,
    height: 0.88,
    depth: 0.95,
    yOffset: 0,
    coachPenalty: 1.55,
  },
  sports_bag: {
    kind: 'sports_bag',
    name: 'Спортивна сумка',
    requiredAction: 'dodge',
    width: 1.75,
    height: 1.38,
    depth: 1.15,
    yOffset: 0,
    coachPenalty: 1.9,
  },
  kick_pad_stack: {
    kind: 'kick_pad_stack',
    name: 'Лапи для ударів',
    requiredAction: 'jump',
    width: 1.72,
    height: 0.96,
    depth: 0.9,
    yOffset: 0,
    coachPenalty: 1.6,
  },
  heavy_bag: {
    kind: 'heavy_bag',
    name: 'Боксерський мішок',
    requiredAction: 'slide',
    width: 1.55,
    height: 2.25,
    depth: 1.1,
    yOffset: 1.08,
    coachPenalty: 2.1,
  },
};

export function clampLane(lane: number): LaneIndex {
  if (lane <= -1) return -1;
  if (lane >= 1) return 1;
  return 0;
}

export function laneToX(lane: LaneIndex): number {
  return lane * LANE_WIDTH;
}

export function getDifficultyTier(elapsedSeconds: number): DifficultyTier {
  if (elapsedSeconds < 30) return 'easy';
  if (elapsedSeconds < 60) return 'medium';
  if (elapsedSeconds < 120) return 'difficult';
  return 'very_difficult';
}

export function getDifficultyLabel(tier: DifficultyTier): string {
  switch (tier) {
    case 'easy':
      return 'Легко';
    case 'medium':
      return 'Середньо';
    case 'difficult':
      return 'Важко';
    case 'very_difficult':
      return 'Екстрим';
  }
}

export function getTargetSpeed(elapsedSeconds: number): number {
  if (elapsedSeconds < 30) {
    return BASE_SPEED + (elapsedSeconds / 30) * 3.2;
  }
  if (elapsedSeconds < 60) {
    return 14.7 + ((elapsedSeconds - 30) / 30) * 3.3;
  }
  if (elapsedSeconds < 120) {
    return 18.0 + ((elapsedSeconds - 60) / 60) * 4.0;
  }
  const extra = Math.min((elapsedSeconds - 120) / 60, 1) * 2.5;
  return Math.min(MAX_SPEED, 22.0 + extra);
}

export function getCharacterModifiers(id: CharacterId) {
  const s = CHARACTER_PROFILES[id].stats;
  return {
    speedMult: 0.94 + s.speed * 0.01,
    jumpMult: 0.92 + s.jump * 0.012,
    laneDamp: 11.0 + s.agility * 0.48,
    coinRadius: 0.92 + s.luck * 0.032,
    cleanEscapeBonus: 0.24 + s.stamina * 0.014,
  };
}

export function getSpawnSpacing(elapsedSeconds: number): number {
  const tier = getDifficultyTier(elapsedSeconds);
  switch (tier) {
    case 'easy':
      return 19.5;
    case 'medium':
      return 16.5;
    case 'difficult':
      return 14.2;
    case 'very_difficult':
      return 12.6;
  }
}

export function getDialogueForHit(livesRemaining: number): string {
  if (livesRemaining >= 2) return DIALOGUE_HIT_1;
  if (livesRemaining === 1) return DIALOGUE_HIT_2;
  return DIALOGUE_HIT_3;
}

export function getRageVoiceLine(characterId: CharacterId): string {
  return CHARACTER_PROFILES[characterId].rageVoiceLine;
}

/* ---------------- MAGIC SHIELD STATE MACHINE (5 USES / NO REGEN) ---------------- */

export interface ShieldState {
  active: boolean;
  remainingTimer: number;
  chargesRemaining: number;
  maxCharges: number;
}

export function createInitialShieldState(): ShieldState {
  return {
    active: false,
    remainingTimer: 0,
    chargesRemaining: MAX_ABILITY_CHARGES,
    maxCharges: MAX_ABILITY_CHARGES,
  };
}

export function activateMagicShield(
  characterId: CharacterId,
  state: ShieldState,
): { next: ShieldState; activated: boolean } {
  if (CHARACTER_PROFILES[characterId].ability.type !== 'shield') {
    return { next: state, activated: false };
  }
  if (state.active || state.chargesRemaining <= 0) {
    return { next: state, activated: false };
  }
  return {
    activated: true,
    next: {
      active: true,
      remainingTimer: SHIELD_DURATION,
      chargesRemaining: state.chargesRemaining - 1,
      maxCharges: state.maxCharges,
    },
  };
}

export function tickMagicShield(state: ShieldState, dt: number): ShieldState {
  if (!state.active) return state;
  const nextRemaining = Math.max(0, state.remainingTimer - dt);
  return {
    active: nextRemaining > 0,
    remainingTimer: nextRemaining,
    chargesRemaining: state.chargesRemaining,
    maxCharges: state.maxCharges,
  };
}

/* ---------------- CHOCOLATE THROW STATE MACHINE (5 USES / NO REGEN) ---------------- */

export interface ChocolateState {
  chargesRemaining: number;
  maxCharges: number;
  throwDebounce: number;
}

export function createInitialChocolateState(): ChocolateState {
  return {
    chargesRemaining: MAX_ABILITY_CHARGES,
    maxCharges: MAX_ABILITY_CHARGES,
    throwDebounce: 0,
  };
}

export function activateChocolateThrow(
  characterId: CharacterId,
  state: ChocolateState,
): { next: ChocolateState; activated: boolean } {
  if (CHARACTER_PROFILES[characterId].ability.type !== 'chocolate') {
    return { next: state, activated: false };
  }
  if (state.throwDebounce > 0 || state.chargesRemaining <= 0) {
    return { next: state, activated: false };
  }
  return {
    activated: true,
    next: {
      chargesRemaining: state.chargesRemaining - 1,
      maxCharges: state.maxCharges,
      throwDebounce: CHOCOLATE_THROW_DEBOUNCE,
    },
  };
}

export function tickChocolateState(state: ChocolateState, dt: number): ChocolateState {
  if (state.throwDebounce <= 0) return state;
  return {
    ...state,
    throwDebounce: Math.max(0, state.throwDebounce - dt),
  };
}

/* ---------------- ALTER EGO FAST-FOOD THROW (5 USES / BURGER & FRIES) ---------------- */

export interface FoodThrowState {
  chargesRemaining: number;
  maxCharges: number;
  throwDebounce: number;
  nextKind: FoodKind;
}

export function createInitialFoodThrowState(): FoodThrowState {
  return {
    chargesRemaining: MAX_ABILITY_CHARGES,
    maxCharges: MAX_ABILITY_CHARGES,
    throwDebounce: 0,
    nextKind: 'burger',
  };
}

export function activateFoodThrow(
  characterId: CharacterId,
  state: FoodThrowState,
): { next: FoodThrowState; activated: boolean; kind: FoodKind | null } {
  if (CHARACTER_PROFILES[characterId].ability.type !== 'fastfood') {
    return { next: state, activated: false, kind: null };
  }
  if (state.throwDebounce > 0 || state.chargesRemaining <= 0) {
    return { next: state, activated: false, kind: null };
  }
  const thrownKind = state.nextKind;
  return {
    activated: true,
    kind: thrownKind,
    next: {
      chargesRemaining: state.chargesRemaining - 1,
      maxCharges: state.maxCharges,
      throwDebounce: FOOD_THROW_DEBOUNCE,
      nextKind: thrownKind === 'burger' ? 'fries' : 'burger',
    },
  };
}

export function tickFoodThrowState(state: FoodThrowState, dt: number): FoodThrowState {
  if (state.throwDebounce <= 0) return state;
  return {
    ...state,
    throwDebounce: Math.max(0, state.throwDebounce - dt),
  };
}

export function applyCoachFoodHit(currentGap: number): number {
  return Math.min(COACH_MAX_GAP, Math.max(currentGap + COACH_FOOD_HIT_PUSHBACK, COACH_MIN_GAP + 1.8));
}

/* ---------------- PERSISTENT COIN WALLET & SHOP ---------------- */

export interface WalletData {
  totalCoins: number;
  unlockedCharacters: CharacterId[];
}

export const DEFAULT_UNLOCKED_CHARACTERS: readonly CharacterId[] = ['oleksii', 'chumak', 'stah'];

export function createInitialWallet(): WalletData {
  return {
    totalCoins: 0,
    unlockedCharacters: [...DEFAULT_UNLOCKED_CHARACTERS],
  };
}

export function isCharacterUnlocked(wallet: WalletData, id: CharacterId): boolean {
  if (CHARACTER_PROFILES[id].priceCoins <= 0) return true;
  return wallet.unlockedCharacters.includes(id);
}

export function addCoinsToWallet(wallet: WalletData, amount: number): WalletData {
  if (amount <= 0) return wallet;
  return {
    ...wallet,
    totalCoins: Math.max(0, Math.floor(wallet.totalCoins + amount)),
  };
}

export function purchaseCharacter(
  wallet: WalletData,
  id: CharacterId,
): { next: WalletData; purchased: boolean; reason: 'ok' | 'already_owned' | 'insufficient_coins' } {
  if (isCharacterUnlocked(wallet, id)) {
    return { next: wallet, purchased: false, reason: 'already_owned' };
  }
  const price = CHARACTER_PROFILES[id].priceCoins;
  if (wallet.totalCoins < price) {
    return { next: wallet, purchased: false, reason: 'insufficient_coins' };
  }
  return {
    purchased: true,
    reason: 'ok',
    next: {
      totalCoins: wallet.totalCoins - price,
      unlockedCharacters: [...wallet.unlockedCharacters, id],
    },
  };
}

/* ---------------- COACH ARTUR RAGE MODE STATE MACHINE ---------------- */

export interface RageState {
  cleanRunTimer: number;
  active: boolean;
  remainingTimer: number;
}

export function createInitialRageState(): RageState {
  return {
    cleanRunTimer: 0,
    active: false,
    remainingTimer: 0,
  };
}

export function tickRageState(
  state: RageState,
  dt: number,
): { next: RageState; justTriggered: boolean; justEnded: boolean } {
  if (state.active) {
    const nextRem = state.remainingTimer - dt;
    if (nextRem <= 0) {
      return {
        justTriggered: false,
        justEnded: true,
        next: {
          cleanRunTimer: 0,
          active: false,
          remainingTimer: 0,
        },
      };
    }
    return {
      justTriggered: false,
      justEnded: false,
      next: {
        cleanRunTimer: RAGE_TRIGGER_CLEAN_SECONDS,
        active: true,
        remainingTimer: nextRem,
      },
    };
  }

  const nextClean = state.cleanRunTimer + dt;
  if (nextClean >= RAGE_TRIGGER_CLEAN_SECONDS) {
    return {
      justTriggered: true,
      justEnded: false,
      next: {
        cleanRunTimer: RAGE_TRIGGER_CLEAN_SECONDS,
        active: true,
        remainingTimer: RAGE_DURATION_SECONDS,
      },
    };
  }

  return {
    justTriggered: false,
    justEnded: false,
    next: {
      cleanRunTimer: nextClean,
      active: false,
      remainingTimer: 0,
    },
  };
}

export function resetCleanRunOnCollision(state: RageState): RageState {
  return {
    cleanRunTimer: 0,
    active: state.active,
    remainingTimer: state.remainingTimer,
  };
}

export function applyCoachChocolateSlip(currentGap: number): number {
  return Math.min(COACH_MAX_GAP, Math.max(currentGap + COACH_SLIP_PUSHBACK, COACH_MIN_GAP + 2.5));
}

export interface PlayerBox {
  x: number;
  y: number;
  z: number;
  isSliding: boolean;
}

export function checkObstacleCollision(
  player: PlayerBox,
  obstacle: SpawnedObstacle,
  shieldActive = false,
): boolean {
  if (obstacle.hit || shieldActive) return false;
  const def = OBSTACLE_DEFS[obstacle.kind];
  const obsX = laneToX(obstacle.lane);

  const xDist = Math.abs(player.x - obsX);
  const maxHalfX = PLAYER_HALF_WIDTH + def.width * 0.41;
  if (xDist >= maxHalfX) return false;

  const zDist = Math.abs(player.z - obstacle.z);
  const maxHalfZ = PLAYER_HALF_DEPTH + def.depth * 0.42;
  if (zDist >= maxHalfZ) return false;

  const pMinY = player.y + 0.06;
  const pMaxY = player.y + (player.isSliding ? PLAYER_SLIDE_HEIGHT : PLAYER_BASE_HEIGHT);
  const oMinY = def.yOffset;
  const oMaxY = def.yOffset + def.height - 0.06;

  return pMaxY > oMinY && pMinY < oMaxY;
}

export function checkCoinCollision(
  player: PlayerBox,
  coin: SpawnedCoin,
  pickupRadius = 1.05,
): boolean {
  if (coin.collected) return false;
  const coinX = laneToX(coin.lane) + coin.xOffset;
  const pCenterY = player.y + (player.isSliding ? 0.55 : 1.0);
  const dx = player.x - coinX;
  const dy = pCenterY - coin.y;
  const dz = player.z - coin.z;
  return dx * dx + dy * dy + dz * dz <= pickupRadius * pickupRadius;
}

export interface LifeState {
  lives: number;
  invulnerableTimer: number;
  isGameOver: boolean;
  lastDialogue: string | null;
}

export function applyCoachHit(state: LifeState): {
  next: LifeState;
  hitApplied: boolean;
  dialogue: string | null;
} {
  if (state.isGameOver || state.invulnerableTimer > 0) {
    return { next: state, hitApplied: false, dialogue: null };
  }

  const nextLives = Math.max(0, state.lives - 1);
  const dialogue = getDialogueForHit(nextLives);
  const isGameOver = nextLives === 0;

  return {
    hitApplied: true,
    dialogue,
    next: {
      lives: nextLives,
      invulnerableTimer: isGameOver ? 0 : INVULNERABILITY_DURATION,
      isGameOver,
      lastDialogue: dialogue,
    },
  };
}

export function updateCoachGap(
  currentGap: number,
  dt: number,
  difficultyTier: DifficultyTier,
  cleanRunTime: number,
  rageActive = false,
  escapeBonusOverride?: number,
): number {
  const pressure =
    difficultyTier === 'easy'
      ? -0.05
      : difficultyTier === 'medium'
        ? 0.06
        : difficultyTier === 'difficult'
          ? 0.14
          : 0.22;

  if (rageActive) {
    const rageCloseRate = 0.62 + Math.max(0, pressure);
    return Math.max(COACH_MIN_GAP, Math.min(COACH_MAX_GAP, currentGap - rageCloseRate * dt));
  }

  const escapeBonus = cleanRunTime > 2.2 ? (escapeBonusOverride ?? 0.32) : 0.0;
  const delta = (escapeBonus - pressure) * dt;
  return Math.max(COACH_MIN_GAP, Math.min(COACH_MAX_GAP, currentGap + delta));
}

export function getCoachProximityRatio(gap: number): number {
  const normalized = 1 - (gap - COACH_MIN_GAP) / (COACH_MAX_GAP - COACH_MIN_GAP);
  return Math.max(0, Math.min(1, normalized));
}

export interface ObstacleWaveSpec {
  lane: LaneIndex;
  kind: ObstacleKind;
}

export function generateObstacleWave(
  elapsedSeconds: number,
  rand: () => number = Math.random,
): ObstacleWaveSpec[] {
  const tier = getDifficultyTier(elapsedSeconds);
  const allLanes: LaneIndex[] = [-1, 0, 1];
  const allKinds: ObstacleKind[] = [
    'boxing_gloves',
    'headguard',
    'sports_bag',
    'kick_pad_stack',
    'heavy_bag',
  ];

  for (let i = allLanes.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [allLanes[i], allLanes[j]] = [allLanes[j], allLanes[i]];
  }

  let count = 1;
  const roll = rand();
  if (tier === 'easy') {
    count = roll < 0.72 ? 1 : 2;
  } else if (tier === 'medium') {
    count = roll < 0.45 ? 1 : 2;
  } else if (tier === 'difficult') {
    count = roll < 0.25 ? 1 : 2;
  } else {
    count = roll < 0.15 ? 1 : 2;
  }

  count = Math.min(2, count);

  const wave: ObstacleWaveSpec[] = [];
  for (let i = 0; i < count; i++) {
    const lane = allLanes[i];
    let kind: ObstacleKind;
    if (tier === 'easy') {
      const easyKinds: ObstacleKind[] = [
        'boxing_gloves',
        'headguard',
        'kick_pad_stack',
        'sports_bag',
        'heavy_bag',
      ];
      kind = easyKinds[Math.floor(rand() * (roll < 0.35 ? 4 : easyKinds.length))];
    } else {
      kind = allKinds[Math.floor(rand() * allKinds.length)];
    }
    wave.push({ lane, kind });
  }

  return wave;
}

export function getOpenLaneForWave(wave: ObstacleWaveSpec[]): LaneIndex {
  const occupied = new Set(wave.map((w) => w.lane));
  const candidates: LaneIndex[] = [-1, 0, 1];
  for (const lane of candidates) {
    if (!occupied.has(lane)) return lane;
  }
  return 0;
}

export interface CoinFormationSpec {
  lane: LaneIndex;
  xOffset: number;
  y: number;
  zOffset: number;
}

export function generateCoinFormation(
  openLane: LaneIndex,
  rand: () => number = Math.random,
): CoinFormationSpec[] {
  const patternRoll = rand();
  const coins: CoinFormationSpec[] = [];

  if (patternRoll < 0.4) {
    for (let i = 0; i < 5; i++) {
      coins.push({ lane: openLane, xOffset: 0, y: 1.05, zOffset: i * 1.9 });
    }
  } else if (patternRoll < 0.72) {
    const heights = [1.05, 1.85, 2.35, 1.85, 1.05];
    for (let i = 0; i < heights.length; i++) {
      coins.push({ lane: openLane, xOffset: 0, y: heights[i], zOffset: i * 1.75 });
    }
  } else {
    const driftDir = openLane === -1 ? 1 : openLane === 1 ? -1 : rand() < 0.5 ? -1 : 1;
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      coins.push({
        lane: openLane,
        xOffset: Math.sin(t * Math.PI) * driftDir * 1.1,
        y: 1.05,
        zOffset: i * 1.85,
      });
    }
  }

  return coins;
}

export function mergeHighScores(
  prev: HighScoreData,
  runDistance: number,
  runCoins: number,
): HighScoreData {
  return {
    bestDistance: Math.max(prev.bestDistance, Math.floor(runDistance)),
    bestCoins: Math.max(prev.bestCoins, Math.floor(runCoins)),
    totalRuns: prev.totalRuns + 1,
  };
}
