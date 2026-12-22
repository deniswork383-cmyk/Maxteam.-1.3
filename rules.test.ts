import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activateChocolateThrow,
  activateFoodThrow,
  activateMagicShield,
  addCoinsToWallet,
  ALTER_EGO_PRICE,
  applyCoachChocolateSlip,
  applyCoachFoodHit,
  applyCoachHit,
  CHARACTER_LIST,
  CHARACTER_PROFILES,
  checkCoinCollision,
  checkObstacleCollision,
  CHOCOLATE_THROW_DEBOUNCE,
  clampLane,
  COACH_MAX_GAP,
  COACH_MIN_GAP,
  createInitialChocolateState,
  createInitialFoodThrowState,
  createInitialRageState,
  createInitialShieldState,
  createInitialWallet,
  DIALOGUE_HIT_1,
  DIALOGUE_HIT_2,
  DIALOGUE_HIT_3,
  FOOD_THROW_DEBOUNCE,
  generateCoinFormation,
  generateObstacleWave,
  getCoachProximityRatio,
  getDifficultyLabel,
  getDifficultyTier,
  getOpenLaneForWave,
  getRageVoiceLine,
  getTargetSpeed,
  INVULNERABILITY_DURATION,
  isCharacterUnlocked,
  MAX_ABILITY_CHARGES,
  mergeHighScores,
  purchaseCharacter,
  RAGE_DURATION_SECONDS,
  RAGE_TRIGGER_CLEAN_SECONDS,
  resetCleanRunOnCollision,
  SHIELD_DURATION,
  tickChocolateState,
  tickFoodThrowState,
  tickMagicShield,
  tickRageState,
  updateCoachGap,
} from './rules';

test('clampLane keeps player within left, center, and right lanes', () => {
  assert.equal(clampLane(-5), -1);
  assert.equal(clampLane(-1), -1);
  assert.equal(clampLane(0), 0);
  assert.equal(clampLane(1), 1);
  assert.equal(clampLane(4), 1);
});

test('difficulty tiers follow exact schedule with Ukrainian labels', () => {
  assert.equal(getDifficultyTier(0), 'easy');
  assert.equal(getDifficultyTier(30), 'medium');
  assert.equal(getDifficultyTier(60), 'difficult');
  assert.equal(getDifficultyTier(120), 'very_difficult');
  assert.equal(getDifficultyLabel('easy'), 'Легко');
  assert.equal(getDifficultyLabel('medium'), 'Середньо');
  assert.equal(getDifficultyLabel('difficult'), 'Важко');
  assert.equal(getDifficultyLabel('very_difficult'), 'Екстрим');
});

test('target speed increases monotonically over time', () => {
  const s0 = getTargetSpeed(0);
  const s30 = getTargetSpeed(30);
  const s60 = getTargetSpeed(60);
  const s120 = getTargetSpeed(120);
  assert.ok(s30 > s0);
  assert.ok(s60 > s30);
  assert.ok(s120 > s60);
});

test('obstacle waves NEVER block all three lanes simultaneously', () => {
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (const elapsed of [0, 15, 45, 90, 150]) {
    for (let i = 0; i < 60; i++) {
      const wave = generateObstacleWave(elapsed, rand);
      const uniqueLanes = new Set(wave.map((w) => w.lane));
      assert.ok(wave.length >= 1 && wave.length <= 2);
      assert.ok(uniqueLanes.size < 3, `Wave blocked all 3 lanes at ${elapsed}s`);
      const openLane = getOpenLaneForWave(wave);
      assert.ok(!uniqueLanes.has(openLane), 'Open lane must not be occupied');
    }
  }
});

test('collision detection respects jumping, sliding, and Magic Shield pass-through', () => {
  const gloves = { id: 1, kind: 'boxing_gloves' as const, lane: 0 as const, z: 0, hit: false };
  assert.equal(checkObstacleCollision({ x: 0, y: 0, z: 0, isSliding: false }, gloves, false), true);
  assert.equal(checkObstacleCollision({ x: 0, y: 0, z: 0, isSliding: false }, gloves, true), false);
  assert.equal(checkObstacleCollision({ x: 0, y: 1.25, z: 0, isSliding: false }, gloves, false), false);
  assert.equal(checkObstacleCollision({ x: 2.4, y: 0, z: 0, isSliding: false }, gloves, false), false);

  const heavyBag = { id: 2, kind: 'heavy_bag' as const, lane: 0 as const, z: 0, hit: false };
  assert.equal(checkObstacleCollision({ x: 0, y: 0, z: 0, isSliding: false }, heavyBag, false), true);
  assert.equal(checkObstacleCollision({ x: 0, y: 0, z: 0, isSliding: false }, heavyBag, true), false);
  assert.equal(checkObstacleCollision({ x: 0, y: 0, z: 0, isSliding: true }, heavyBag, false), false);
});

test('Chumak Magic Shield enforces 5s duration and strictly 5 charges with NO regeneration', () => {
  let state = createInitialShieldState();
  assert.equal(state.chargesRemaining, MAX_ABILITY_CHARGES);
  assert.equal(activateMagicShield('oleksii', state).activated, false);
  assert.equal(activateMagicShield('stah', state).activated, false);

  for (let i = 1; i <= 5; i++) {
    const res = activateMagicShield('chumak', state);
    assert.equal(res.activated, true);
    assert.equal(res.next.active, true);
    assert.equal(res.next.remainingTimer, SHIELD_DURATION);
    assert.equal(res.next.chargesRemaining, 5 - i);
    assert.equal(activateMagicShield('chumak', res.next).activated, false);
    state = tickMagicShield(res.next, SHIELD_DURATION);
    assert.equal(state.active, false);
  }

  state = tickMagicShield(state, 120);
  assert.equal(state.chargesRemaining, 0);
  assert.equal(activateMagicShield('chumak', state).activated, false);
});

test('Stah Chocolate Throw enforces strictly 5 charges with NO regeneration and pushes Coach back', () => {
  let state = createInitialChocolateState();
  assert.equal(state.chargesRemaining, 5);
  assert.equal(activateChocolateThrow('oleksii', state).activated, false);
  assert.equal(activateChocolateThrow('chumak', state).activated, false);

  for (let i = 1; i <= 5; i++) {
    const res = activateChocolateThrow('stah', state);
    assert.equal(res.activated, true);
    assert.equal(res.next.chargesRemaining, 5 - i);
    assert.equal(activateChocolateThrow('stah', res.next).activated, false);
    state = tickChocolateState(res.next, CHOCOLATE_THROW_DEBOUNCE + 0.1);
  }

  state = tickChocolateState(state, 120);
  assert.equal(state.chargesRemaining, 0);
  assert.equal(activateChocolateThrow('stah', state).activated, false);

  assert.ok(applyCoachChocolateSlip(3.0) > 5.0);
  assert.ok(applyCoachChocolateSlip(7.5) <= COACH_MAX_GAP);
});

test('Coach Artur Rage Mode triggers at 30s clean run, lasts 8s, and resets cleanly', () => {
  const state = createInitialRageState();
  const r29 = tickRageState(state, 29.5);
  assert.equal(r29.justTriggered, false);
  const afterBump = resetCleanRunOnCollision(r29.next);
  assert.equal(afterBump.cleanRunTimer, 0);

  const r30 = tickRageState(afterBump, RAGE_TRIGGER_CLEAN_SECONDS);
  assert.equal(r30.justTriggered, true);
  assert.equal(r30.next.active, true);
  assert.equal(r30.next.remainingTimer, RAGE_DURATION_SECONDS);

  const normalGap = updateCoachGap(4.5, 1.0, 'easy', 5.0, false);
  const rageGap = updateCoachGap(4.5, 1.0, 'easy', 5.0, true);
  assert.ok(rageGap < normalGap);

  const ended = tickRageState(r30.next, RAGE_DURATION_SECONDS);
  assert.equal(ended.justEnded, true);
  assert.equal(ended.next.active, false);
  assert.equal(ended.next.cleanRunTimer, 0);
  assert.equal(tickRageState(ended.next, 5.0).justTriggered, false);
});

test('all four characters keep exact names, surzhyk descriptions, and requested voice lines', () => {
  assert.equal(CHARACTER_LIST.length, 4);
  assert.equal(CHARACTER_PROFILES.oleksii.name, 'OLEKSII POKRYSHKA');
  assert.equal(CHARACTER_PROFILES.lesha_alter.name, 'Lesha Pokryshka — Alter Ego');
  assert.equal(CHARACTER_PROFILES.chumak.name, 'CHUMAK');
  assert.equal(CHARACTER_PROFILES.stah.name, 'STAH');
  assert.equal(
    CHARACTER_PROFILES.oleksii.description,
    'Боець-кікбоксер який вчиться в шарагє за стипендію 3к гривень, дуже добре товаришує з Артуром. Олюблений учень Артура в залі. Прораб не отдає гроші',
  );
  assert.equal(
    CHARACTER_PROFILES.lesha_alter.description,
    'Син депутата і голови Вишневської ради. Голова парку характєр',
  );
  assert.equal(CHARACTER_PROFILES.lesha_alter.priceCoins, ALTER_EGO_PRICE);
  assert.equal(ALTER_EGO_PRICE, 2000);
  assert.equal(
    CHARACTER_PROFILES.chumak.description,
    'Боксер в червоній майці, адміністратор Антікоч, їздить на трамваї.',
  );
  assert.equal(
    CHARACTER_PROFILES.stah.description,
    'Андрій дуже активна брудна дитина яка кидається шоколадом кожне тренування. Олюблений учень Артура, а також його близький колега.',
  );
  assert.equal(CHARACTER_PROFILES.chumak.ability.maxCharges, 5);
  assert.equal(CHARACTER_PROFILES.stah.ability.maxCharges, 5);
  assert.equal(CHARACTER_PROFILES.lesha_alter.ability.maxCharges, 5);
  assert.equal(CHARACTER_PROFILES.oleksii.ability.hasActiveAbility, false);

  assert.equal(getRageVoiceLine('oleksii'), 'ТА НУ, ОЛЕКСІЮ! СТІЙ!');
  assert.equal(getRageVoiceLine('chumak'), 'ТА НУ, СТІЙ! НУ ПОСТРИВАЙ!');
  assert.equal(getRageVoiceLine('stah'), 'ТА НУ, СТАХУ! СТІЙ!');

  const start = { lives: 3, invulnerableTimer: 0, isGameOver: false, lastDialogue: null };
  const hit1 = applyCoachHit(start);
  assert.equal(hit1.dialogue, 'Coach Артур!');
  assert.equal(hit1.next.invulnerableTimer, INVULNERABILITY_DURATION);
  assert.equal(applyCoachHit(hit1.next).hitApplied, false);

  const hit2 = applyCoachHit({ ...hit1.next, invulnerableTimer: 0 });
  assert.equal(hit2.dialogue, DIALOGUE_HIT_2);

  const hit3 = applyCoachHit({ ...hit2.next, invulnerableTimer: 0 });
  assert.equal(hit3.dialogue, DIALOGUE_HIT_3);
  assert.equal(hit3.dialogue, 'Простите меня... coach...');
  assert.equal(hit3.next.isGameOver, true);
  assert.equal(DIALOGUE_HIT_1, 'Coach Артур!');
});

test('Lesha Alter Ego shop purchase and fast-food throwing work strictly', () => {
  let wallet = createInitialWallet();
  assert.equal(isCharacterUnlocked(wallet, 'oleksii'), true);
  assert.equal(isCharacterUnlocked(wallet, 'lesha_alter'), false);

  const failBuy = purchaseCharacter(wallet, 'lesha_alter');
  assert.equal(failBuy.purchased, false);
  assert.equal(failBuy.reason, 'insufficient_coins');

  wallet = addCoinsToWallet(wallet, 2350);
  const okBuy = purchaseCharacter(wallet, 'lesha_alter');
  assert.equal(okBuy.purchased, true);
  assert.equal(okBuy.reason, 'ok');
  assert.equal(okBuy.next.totalCoins, 350);
  assert.equal(isCharacterUnlocked(okBuy.next, 'lesha_alter'), true);
  assert.equal(purchaseCharacter(okBuy.next, 'lesha_alter').reason, 'already_owned');

  let foodState = createInitialFoodThrowState();
  assert.equal(activateFoodThrow('oleksii', foodState).activated, false);
  const expected = ['burger', 'fries', 'burger', 'fries', 'burger'] as const;
  for (let i = 0; i < 5; i++) {
    const res = activateFoodThrow('lesha_alter', foodState);
    assert.equal(res.activated, true);
    assert.equal(res.kind, expected[i]);
    assert.equal(res.next.chargesRemaining, 4 - i);
    assert.equal(activateFoodThrow('lesha_alter', res.next).activated, false);
    foodState = tickFoodThrowState(res.next, FOOD_THROW_DEBOUNCE + 0.1);
  }
  assert.equal(activateFoodThrow('lesha_alter', foodState).activated, false);
  assert.ok(applyCoachFoodHit(3.0) > 4.5);
  assert.ok(applyCoachFoodHit(7.8) <= COACH_MAX_GAP);
});

test('coin collection and high score merging work cleanly', () => {
  const coin = { id: 1, lane: 1 as const, xOffset: 0, y: 1.05, z: 0, collected: false };
  assert.equal(checkCoinCollision({ x: 2.4, y: 0, z: 0, isSliding: false }, coin), true);
  assert.equal(checkCoinCollision({ x: 0, y: 0, z: 0, isSliding: false }, coin), false);

  const coins = generateCoinFormation(0, () => 0.1);
  assert.ok(coins.length >= 3);

  const merged = mergeHighScores({ bestDistance: 100, bestCoins: 20, totalRuns: 2 }, 155.8, 18);
  assert.equal(merged.bestDistance, 155);
  assert.equal(merged.bestCoins, 20);
  assert.equal(merged.totalRuns, 3);
});

test('coach proximity stays bounded', () => {
  assert.equal(getCoachProximityRatio(COACH_MIN_GAP), 1);
  assert.equal(getCoachProximityRatio(COACH_MAX_GAP), 0);
});
