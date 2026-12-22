import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Settings,
  ShoppingBag,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GameSettings, GymEscapeEngine, HudSnapshot } from './game/GymEscapeEngine';
import {
  ALTER_EGO_PRICE,
  CHARACTER_LIST,
  CHARACTER_PROFILES,
  CharacterId,
  CharacterStats,
  DEFAULT_UNLOCKED_CHARACTERS,
  DIALOGUE_HIT_3,
  isCharacterUnlocked,
  MAX_LIVES,
  RAGE_TRIGGER_CLEAN_SECONDS,
  SHIELD_DURATION,
} from './game/rules';
import {
  MaxteamLogoBadge,
  MaxteamTitleEmblem,
  VoxelBurgerIcon,
  VoxelChocolateIcon,
  VoxelCoinIcon,
  VoxelGloveIcon,
  VoxelHeartIcon,
  VoxelRageIcon,
  VoxelRunnerIcon,
  VoxelShieldIcon,
} from './components/HudIcons';

type ModalKind = 'none' | 'settings' | 'credits' | 'shop';

const STAT_ROWS: ReadonlyArray<{ key: keyof CharacterStats; label: string; color: string }> = [
  { key: 'speed', label: 'ШВИДКІСТЬ', color: '#4ad6ff' },
  { key: 'stamina', label: 'ВИТРИВАЛІСТЬ', color: '#8ed84a' },
  { key: 'jump', label: 'СТРИБОК', color: '#ffd633' },
  { key: 'agility', label: 'СПРИТНІСТЬ', color: '#c084fc' },
  { key: 'luck', label: 'УДАЧА', color: '#ff8a1f' },
];

const INITIAL_HUD: HudSnapshot = {
  gameState: 'title',
  selectedCharacter: 'oleksii',
  unlockedCharacters: [...DEFAULT_UNLOCKED_CHARACTERS],
  walletCoins: 0,
  coins: 0,
  distance: 0,
  lives: MAX_LIVES,
  maxLives: MAX_LIVES,
  speedKmh: 25,
  difficultyLabel: 'Легко',
  coachProximity: 0.35,
  coachSlipping: false,
  coachFoodHit: false,
  cleanRunTimer: 0,
  cleanRunTarget: RAGE_TRIGGER_CLEAN_SECONDS,
  rageActive: false,
  rageRemaining: 0,
  shieldActive: false,
  shieldRemaining: 0,
  shieldDuration: SHIELD_DURATION,
  abilityCharges: 0,
  abilityMaxCharges: 0,
  chocolateDebounce: 0,
  nextFoodKind: 'burger',
  dialogue: null,
  dialogueId: 0,
  isFinalApology: false,
  statusBanner: null,
  statusBannerKind: null,
  statusBannerId: 0,
  highScores: { bestDistance: 0, bestCoins: 0, totalRuns: 0 },
  hitFlash: false,
  newBest: false,
};

const SETTINGS_KEY = 'gym_escape_3d_settings_v1';

function loadSettings(): GameSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { music: true, sfx: true, voice: true };
    const p = JSON.parse(raw) as Partial<GameSettings>;
    return {
      music: p.music ?? true,
      sfx: p.sfx ?? true,
      voice: p.voice ?? true,
    };
  } catch {
    return { music: true, sfx: true, voice: true };
  }
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GymEscapeEngine | null>(null);
  const prevCoinsRef = useRef(0);
  const prevLivesRef = useRef(MAX_LIVES);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [settings, setSettings] = useState<GameSettings>(loadSettings);
  const [modal, setModal] = useState<ModalKind>('none');
  const [coinBumpKey, setCoinBumpKey] = useState(0);
  const [breakingHeartIdx, setBreakingHeartIdx] = useState<number | null>(null);
  const [shopNotice, setShopNotice] = useState<{ text: string; ok: boolean } | null>(null);
  const shopNoticeTimerRef = useRef<number | null>(null);

  const hudRef = useRef<HudSnapshot>(INITIAL_HUD);
  const modalRef = useRef<ModalKind>('none');
  hudRef.current = hud;
  modalRef.current = modal;

  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const engine = new GymEscapeEngine(mountEl, (snapshot) => {
      if (snapshot.coins > prevCoinsRef.current) {
        setCoinBumpKey((k) => k + 1);
      }
      prevCoinsRef.current = snapshot.coins;

      if (snapshot.lives < prevLivesRef.current) {
        setBreakingHeartIdx(snapshot.lives);
        window.setTimeout(() => setBreakingHeartIdx(null), 500);
      }
      prevLivesRef.current = snapshot.lives;

      setHud(snapshot);
    });

    engine.applySettings(loadSettings());
    engineRef.current = engine;

    const params = new URLSearchParams(window.location.search);
    const charParam = params.get('char');
    if (
      charParam === 'chumak' ||
      charParam === 'oleksii' ||
      charParam === 'stah' ||
      charParam === 'lesha_alter'
    ) {
      engine.selectCharacter(charParam);
    }
    if (params.get('autostart') === '1') {
      engine.startRun();
    }

    return () => {
      if (shopNoticeTimerRef.current !== null) {
        window.clearTimeout(shopNoticeTimerRef.current);
      }
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.applySettings(settings);
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage error
    }
  }, [settings]);

  const handleStart = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setModal('none');
    prevCoinsRef.current = 0;
    prevLivesRef.current = MAX_LIVES;
    engineRef.current?.startRun();
  }, []);

  const handleOpenCharSelect = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setModal('none');
    engineRef.current?.openCharacterSelect();
  }, []);

  const showShopNotice = useCallback((text: string, ok: boolean) => {
    setShopNotice({ text, ok });
    if (shopNoticeTimerRef.current !== null) {
      window.clearTimeout(shopNoticeTimerRef.current);
    }
    shopNoticeTimerRef.current = window.setTimeout(() => {
      setShopNotice(null);
      shopNoticeTimerRef.current = null;
    }, 2400);
  }, []);

  const handleOpenShop = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setShopNotice(null);
    setModal('shop');
  }, []);

  const handleSelectCharacter = useCallback((id: CharacterId) => {
    engineRef.current?.selectCharacter(id);
  }, []);

  const handleBuyCharacter = useCallback(
    (id: CharacterId) => {
      const res = engineRef.current?.buyCharacter(id);
      if (!res) return;
      if (res.purchased) {
        engineRef.current?.selectCharacter(id);
        showShopNotice('КУПЛЕНО! ОБРАНО В БОЮ!', true);
      } else if (res.reason === 'insufficient_coins') {
        showShopNotice('НЕДОСТАТНЬО МОНЕТ!', false);
      } else if (res.reason === 'already_owned') {
        engineRef.current?.selectCharacter(id);
        showShopNotice('ВЖЕ ВІДКРИТО!', true);
      }
    },
    [showShopNotice],
  );

  const handleTriggerAbility = useCallback(() => {
    engineRef.current?.triggerAbility();
  }, []);

  const handlePauseToggle = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    if (hudRef.current.gameState === 'playing') {
      eng.pause();
    } else if (hudRef.current.gameState === 'paused') {
      setModal('none');
      eng.resume();
    }
  }, []);

  const handleMainMenu = useCallback(() => {
    setModal('none');
    engineRef.current?.goToTitle();
  }, []);

  const toggleMute = useCallback(() => {
    setSettings((prev) => {
      const anyOn = prev.music || prev.sfx || prev.voice;
      return { music: !anyOn, sfx: !anyOn, voice: !anyOn };
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const state = hudRef.current.gameState;

      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space'
      ) {
        e.preventDefault();
      }

      if (e.repeat) return;

      if (code === 'KeyM') {
        toggleMute();
        return;
      }

      if (code === 'Escape') {
        if (modalRef.current !== 'none') {
          setModal('none');
          return;
        }
        if (state === 'charselect') {
          handleMainMenu();
          return;
        }
        if (state === 'playing' || state === 'paused') {
          handlePauseToggle();
        }
        return;
      }

      if (code === 'KeyP' && (state === 'playing' || state === 'paused')) {
        handlePauseToggle();
        return;
      }

      if (state === 'title' && modalRef.current === 'none') {
        if (code === 'Enter' || code === 'Space') {
          handleStart();
        } else if (code === 'KeyC') {
          handleOpenCharSelect();
        }
        return;
      }

      if (state === 'charselect' && modalRef.current === 'none') {
        const order: CharacterId[] = ['oleksii', 'lesha_alter', 'chumak', 'stah'];
        const idx = order.indexOf(hudRef.current.selectedCharacter);
        if (code === 'ArrowLeft' || code === 'KeyA') {
          handleSelectCharacter(order[(idx + order.length - 1) % order.length]);
        } else if (code === 'ArrowRight' || code === 'KeyD') {
          handleSelectCharacter(order[(idx + 1) % order.length]);
        } else if (code === 'Enter' || code === 'Space') {
          const cur = hudRef.current.selectedCharacter;
          if (
            isCharacterUnlocked(
              { totalCoins: hudRef.current.walletCoins, unlockedCharacters: hudRef.current.unlockedCharacters },
              cur,
            )
          ) {
            handleStart();
          } else {
            handleOpenShop();
          }
        }
        return;
      }

      if (state === 'gameover') {
        if (code === 'Enter' || code === 'Space' || code === 'KeyR') {
          handleStart();
        }
        return;
      }

      if (state === 'playing') {
        const eng = engineRef.current;
        if (!eng) return;
        if (code === 'KeyA' || code === 'ArrowLeft') {
          eng.triggerAction('left');
        } else if (code === 'KeyD' || code === 'ArrowRight') {
          eng.triggerAction('right');
        } else if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
          eng.triggerAction('jump');
        } else if (code === 'KeyS' || code === 'ArrowDown') {
          eng.triggerAction('slide');
        } else if (code === 'KeyE') {
          eng.triggerAbility();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleMainMenu,
    handleOpenCharSelect,
    handleOpenShop,
    handlePauseToggle,
    handleSelectCharacter,
    handleStart,
    toggleMute,
  ]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (hud.gameState !== 'playing') return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (hud.gameState !== 'playing' || !touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (Math.max(absX, absY) < 28) return;

    if (absX > absY) {
      engineRef.current?.triggerAction(dx > 0 ? 'right' : 'left');
    } else {
      engineRef.current?.triggerAction(dy > 0 ? 'slide' : 'jump');
    }
  };

  const isMuted = !settings.music && !settings.sfx && !settings.voice;
  const coachDanger =
    (hud.coachProximity > 0.68 || hud.rageActive) && !hud.coachSlipping && !hud.coachFoodHit;
  const activeProfile = CHARACTER_PROFILES[hud.selectedCharacter];
  const isChumak = activeProfile.ability.type === 'shield';
  const isStah = activeProfile.ability.type === 'chocolate';
  const isAlterEgo = activeProfile.ability.type === 'fastfood';
  const selectedUnlocked = isCharacterUnlocked(
    { totalCoins: hud.walletCoins, unlockedCharacters: hud.unlockedCharacters },
    hud.selectedCharacter,
  );
  const hasCharges = hud.abilityCharges > 0;
  const abilityReady =
    activeProfile.ability.hasActiveAbility &&
    hasCharges &&
    !(isChumak && hud.shieldActive) &&
    !((isStah || isAlterEgo) && hud.chocolateDebounce > 0);
  const cleanPct = Math.min(100, Math.round((hud.cleanRunTimer / hud.cleanRunTarget) * 100));
  const shieldActivePct = Math.min(
    100,
    Math.round((hud.shieldRemaining / Math.max(0.01, hud.shieldDuration)) * 100),
  );
  const chargesPct =
    hud.abilityMaxCharges > 0
      ? Math.round((hud.abilityCharges / hud.abilityMaxCharges) * 100)
      : 0;

  return (
    <main
      className="relative w-full h-full overflow-hidden bg-[#4e7a3a]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Isolated WebGL canvas mount point */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Brief red impact vignette on hit */}
      {hud.hitFlash && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-10 border-[10px] border-[#ff304d] bg-[#ff304d]/18"
        />
      )}

      {/* Pulsing red frame while Coach Artur Rage Mode is active */}
      {hud.gameState === 'playing' && hud.rageActive && !hud.hitFlash && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-10 border-[6px] border-[#ff2640] animate-rage-pulse"
        />
      )}

      {/* Warm orange frame while Chumak's Magic Shield is active */}
      {hud.gameState === 'playing' && hud.shieldActive && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-10 border-[4px] border-[#ff9d2e]/80"
        />
      )}

      {/* ---------------- ГОЛОВНЕ МЕНЮ ---------------- */}
      {hud.gameState === 'title' && modal === 'none' && (
        <section className="fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-8 pointer-events-none">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 w-full max-w-6xl mx-auto">
            <div className="pointer-events-auto flex flex-col items-stretch gap-3 w-full max-w-[380px]">
              <MaxteamTitleEmblem />

              <button
                type="button"
                data-start="true"
                onClick={handleStart}
                className="voxel-btn cursor-pointer w-full flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-lg bg-[#8ed84a] text-[#142010] font-arcade font-bold text-2xl tracking-wide border-2 border-[#141d15] whitespace-nowrap"
              >
                <Play className="w-6 h-6 fill-current" aria-hidden="true" />
                <span>ГРАТИ</span>
              </button>

              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  type="button"
                  data-charselect="true"
                  onClick={handleOpenCharSelect}
                  className="voxel-btn cursor-pointer flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#ff8a1f] text-[#1a1106] font-arcade font-bold text-sm sm:text-base tracking-wide border-2 border-[#141d15] whitespace-nowrap"
                >
                  <Users className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
                  <span>ПЕРСОНАЖІ</span>
                </button>

                <button
                  type="button"
                  data-shop="true"
                  onClick={handleOpenShop}
                  className="voxel-btn cursor-pointer flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#ffd633] text-[#1a1304] font-arcade font-bold text-sm sm:text-base tracking-wide border-2 border-[#141d15] whitespace-nowrap"
                >
                  <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
                  <span>МАГАЗИН</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  type="button"
                  onClick={() => setModal('settings')}
                  className="voxel-btn cursor-pointer flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#1d2820] text-[#f4f8f2] font-arcade font-bold text-sm sm:text-base tracking-wide border-2 border-[#111713] whitespace-nowrap"
                >
                  <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>НАЛАШТУВАННЯ</span>
                </button>

                <button
                  type="button"
                  onClick={() => setModal('credits')}
                  className="voxel-btn cursor-pointer flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#216cd8] text-white font-arcade font-bold text-sm sm:text-base tracking-wide border-2 border-[#111713] whitespace-nowrap"
                >
                  <span>АВТОРИ</span>
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 pt-1 font-arcade text-sm text-white hud-text-shadow">
                {activeProfile.id === 'chumak' ? (
                  <VoxelShieldIcon className="w-5 h-5" />
                ) : activeProfile.id === 'stah' ? (
                  <VoxelChocolateIcon className="w-5 h-5" />
                ) : activeProfile.id === 'lesha_alter' ? (
                  <VoxelBurgerIcon className="w-5 h-5" />
                ) : (
                  <VoxelRunnerIcon className="w-5 h-5" />
                )}
                <span className="tracking-wide">
                  БОЄЦЬ: <span className="text-[#ffd633] font-bold">{activeProfile.name}</span>
                </span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2.5 self-start">
              <div className="voxel-panel bg-[#17211a]/92 border-2 border-[#0e1510] rounded-lg px-4 py-2 flex items-center gap-2">
                <VoxelCoinIcon className="w-6 h-6 shrink-0" />
                <div className="leading-none text-right">
                  <div className="text-[10px] font-arcade tracking-widest text-[#ffd633]">
                    БАЛАНС
                  </div>
                  <div
                    data-wallet-display="true"
                    className="font-arcade font-bold text-xl tabular-nums text-white"
                  >
                    {hud.walletCoins.toLocaleString('uk-UA')}
                  </div>
                </div>
              </div>

              {hud.highScores.bestDistance > 0 && (
                <div className="voxel-panel bg-[#17211a]/92 border-2 border-[#0e1510] rounded-lg px-4 py-2.5 text-right">
                  <div className="text-[11px] font-arcade tracking-widest text-[#9ce364]">
                    РЕКОРД
                  </div>
                  <div className="font-arcade font-bold text-2xl tabular-nums text-white leading-tight">
                    {hud.highScores.bestDistance} м
                  </div>
                  <div className="flex items-center justify-end gap-1.5 text-xs font-arcade text-[#ffd633] tabular-nums">
                    <VoxelCoinIcon className="w-4 h-4" />
                    <span>{hud.highScores.bestCoins}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="w-full text-center font-arcade text-xs sm:text-sm tracking-wide text-white hud-text-shadow">
            <span>A / D Рух</span>
            <span className="mx-2 text-[#ffd633]">·</span>
            <span>Пробіл Стрибок</span>
            <span className="mx-2 text-[#ffd633]">·</span>
            <span>S Підкат</span>
            <span className="mx-2 text-[#ffd633]">·</span>
            <span>E Здібність</span>
            <span className="mx-2 text-[#ffd633]">·</span>
            <span>Esc Пауза</span>
          </div>
        </section>
      )}

      {/* ---------------- ВИБІР ПЕРСОНАЖА ---------------- */}
      {hud.gameState === 'charselect' && modal === 'none' && (
        <section
          aria-label="Вибір персонажа"
          className="fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6 pointer-events-none"
        >
          <div className="flex items-center justify-between gap-3 w-full max-w-6xl mx-auto pointer-events-auto">
            <button
              type="button"
              onClick={handleMainMenu}
              className="voxel-btn cursor-pointer flex items-center gap-2 px-4 py-2 rounded-lg bg-[#18221b] text-white font-arcade font-bold text-sm border-2 border-[#0f1511]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>НАЗАД</span>
            </button>
            <div className="flex items-center gap-2">
              <MaxteamLogoBadge className="w-8 h-8 sm:w-10 sm:h-10" />
              <div className="font-arcade font-bold text-lg sm:text-2xl tracking-wider text-[#ffd633] hud-text-shadow">
                MAXTEAM · ВИБІР БІЙЦЯ
              </div>
            </div>
            <button
              type="button"
              onClick={handleOpenShop}
              className="voxel-btn cursor-pointer flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#18221b] text-[#ffd633] font-arcade font-bold text-sm border-2 border-[#0f1511]"
            >
              <VoxelCoinIcon className="w-5 h-5 shrink-0" />
              <span className="tabular-nums">{hud.walletCoins.toLocaleString('uk-UA')}</span>
              <ShoppingBag className="w-4 h-4 shrink-0 text-[#ffd633]" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 flex flex-col lg:flex-row items-center lg:items-center justify-end w-full max-w-6xl mx-auto py-1.5 sm:py-4 gap-3 min-h-0">
            <div className="pointer-events-auto w-full lg:w-[532px] max-w-[540px] max-h-[58vh] lg:max-h-none overflow-y-auto voxel-panel bg-[#17211a]/94 border-3 border-[#0f1511] rounded-xl p-3.5 sm:p-5 flex flex-col gap-2.5 sm:gap-3">
              {/* 4-Character Switcher Tabs */}
              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
                role="tablist"
                aria-label="Персонажі"
              >
                {CHARACTER_LIST.map((profile) => {
                  const selected = profile.id === hud.selectedCharacter;
                  const unlocked = isCharacterUnlocked(
                    { totalCoins: hud.walletCoins, unlockedCharacters: hud.unlockedCharacters },
                    profile.id,
                  );
                  const activeStyle =
                    profile.id === 'chumak'
                      ? 'bg-[#ff8a1f] text-[#1a1106] border-[#fff0c2]'
                      : profile.id === 'stah'
                        ? 'bg-[#3b82f6] text-white border-[#dbeafe]'
                        : profile.id === 'lesha_alter'
                          ? 'bg-[#ffd633] text-[#1a1304] border-[#fff8cc]'
                          : 'bg-[#8ed84a] text-[#142010] border-[#e8ffc7]';
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      data-select-char={profile.id}
                      onClick={() => handleSelectCharacter(profile.id)}
                      className={`voxel-btn cursor-pointer relative flex items-center justify-center gap-1 px-1.5 py-2 rounded-lg font-arcade font-bold text-[10px] sm:text-[11px] border-2 transition-colors whitespace-nowrap ${
                        selected ? activeStyle : 'bg-[#222f26] text-[#cbd5ce] border-[#0f1511]'
                      }`}
                    >
                      {profile.id === 'chumak' ? (
                        <VoxelShieldIcon className="w-3.5 h-3.5 shrink-0" />
                      ) : profile.id === 'stah' ? (
                        <VoxelChocolateIcon className="w-3.5 h-3.5 shrink-0" />
                      ) : profile.id === 'lesha_alter' ? (
                        <VoxelBurgerIcon className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <VoxelRunnerIcon className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{profile.shortName.toUpperCase()}</span>
                      {!unlocked && (
                        <Lock
                          className={`absolute top-0.5 right-0.5 w-2.5 h-2.5 shrink-0 ${
                            selected ? 'text-[#1a1304]' : 'text-[#ffd633]'
                          }`}
                          aria-label="Закрито"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2
                    className="font-arcade font-bold text-xl sm:text-2xl leading-tight tracking-wide"
                    style={{ color: activeProfile.accentHex }}
                  >
                    {activeProfile.name}
                  </h2>
                  {!selectedUnlocked && (
                    <span className="shrink-0 flex items-center gap-1 px-2 py-0.5 rounded bg-[#2b2208] border border-[#ffd633] font-arcade font-bold text-[11px] text-[#ffd633] tabular-nums">
                      <VoxelCoinIcon className="w-3.5 h-3.5" />
                      <span>{activeProfile.priceCoins.toLocaleString('uk-UA')}</span>
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs sm:text-sm text-[#d6e0d8] leading-snug">
                  {activeProfile.description}
                </p>
              </div>

              {/* 5 Numerical Stat Bars */}
              <div className="bg-[#111913] border-2 border-[#2a382e] rounded-lg p-3 space-y-2">
                {STAT_ROWS.map(({ key, label, color }) => {
                  const val = activeProfile.stats[key];
                  return (
                    <div key={key} className="grid grid-cols-[100px_1fr_34px] items-center gap-2">
                      <span className="font-arcade text-[10px] sm:text-[11px] font-bold tracking-wider text-[#dce6de]">
                        {label}
                      </span>
                      <div className="h-2.5 sm:h-3 bg-[#1c261f] rounded-sm overflow-hidden border border-[#2c3b31]">
                        <div
                          className="h-full transition-all duration-200"
                          style={{
                            width: `${val * 10}%`,
                            backgroundColor: color,
                          }}
                        />
                      </div>
                      <span className="font-arcade text-xs font-bold tabular-nums text-right text-white">
                        {val}/10
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Special Ability Card with exact remaining charges */}
              <div
                className={`rounded-lg p-3 border-2 flex items-start gap-3 ${
                  activeProfile.id === 'chumak'
                    ? 'bg-[#2a1a0a] border-[#ff8a1f]'
                    : activeProfile.id === 'stah'
                      ? 'bg-[#131e36] border-[#4da6ff]'
                      : activeProfile.id === 'lesha_alter'
                        ? 'bg-[#292109] border-[#ffd633]'
                        : 'bg-[#162218] border-[#61a832]'
                }`}
              >
                <div className="shrink-0 mt-0.5">
                  {activeProfile.id === 'chumak' ? (
                    <VoxelShieldIcon className="w-11 h-11" />
                  ) : activeProfile.id === 'stah' ? (
                    <VoxelChocolateIcon className="w-11 h-11" />
                  ) : activeProfile.id === 'lesha_alter' ? (
                    <VoxelBurgerIcon className="w-11 h-11" />
                  ) : (
                    <VoxelRunnerIcon className="w-11 h-11" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span
                      className="font-arcade font-bold text-sm tracking-wide"
                      style={{ color: activeProfile.accentHex }}
                    >
                      {activeProfile.ability.name}
                    </span>
                    <span className="font-arcade text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0f1511] text-white border border-white/20">
                      {activeProfile.ability.hasActiveAbility
                        ? `КЛАВІША: ${activeProfile.ability.keyBind}`
                        : 'ПАСИВНА'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#e6ece7] leading-snug">
                    {activeProfile.ability.description}
                  </p>
                  <div className="mt-1.5 flex items-center gap-3 flex-wrap font-arcade text-[11px] font-bold">
                    {activeProfile.ability.hasActiveAbility ? (
                      <>
                        <span className="text-[#ffd65a]">
                          {activeProfile.ability.shortLabel}{' '}
                          {activeProfile.ability.maxCharges}/{activeProfile.ability.maxCharges}
                        </span>
                        {activeProfile.ability.durationSec > 0 && (
                          <span className="text-[#ff9c47]">
                            ДІЯ: {activeProfile.ability.durationSec} с
                          </span>
                        )}
                        <span className="text-[#b8c4bc]">БЕЗ ВІДНОВЛЕННЯ</span>
                      </>
                    ) : (
                      <span className="text-[#9ce364]">УНІВЕРСАЛЬНИЙ ПРОФІЛЬ · 3 ЖИТТЯ</span>
                    )}
                  </div>
                </div>
              </div>

              {selectedUnlocked ? (
                <button
                  type="button"
                  data-start="true"
                  onClick={handleStart}
                  className="voxel-btn cursor-pointer w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-[#8ed84a] text-[#142010] font-arcade font-bold text-lg sm:text-xl border-2 border-[#0f1511]"
                >
                  <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                  <span>ГРАТИ ЗА {activeProfile.shortName.toUpperCase()}</span>
                </button>
              ) : hud.walletCoins >= activeProfile.priceCoins ? (
                <button
                  type="button"
                  data-buy-char={activeProfile.id}
                  onClick={() => handleBuyCharacter(activeProfile.id)}
                  className="voxel-btn cursor-pointer w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-[#ffd633] text-[#1a1304] font-arcade font-bold text-lg sm:text-xl border-2 border-[#0f1511]"
                >
                  <ShoppingBag className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>КУПИТИ · {activeProfile.priceCoins.toLocaleString('uk-UA')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenShop}
                  className="voxel-btn cursor-pointer w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-[#2a382e] text-[#ffd633] font-arcade font-bold text-base sm:text-lg border-2 border-[#ffd633]"
                >
                  <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    У МАГАЗИН · {activeProfile.priceCoins.toLocaleString('uk-UA')} МОНЕТ
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="w-full text-center font-arcade text-xs sm:text-sm tracking-wide text-white hud-text-shadow">
            <span>A / D Перемкнути бійця</span>
            <span className="mx-2 text-[#ffd633]">·</span>
            <span>Enter Почати гру</span>
            <span className="mx-2 text-[#ffd633]">·</span>
            <span>Esc Назад</span>
          </div>
        </section>
      )}

      {/* ---------------- АКТИВНИЙ HUD ГРИ ---------------- */}
      {(hud.gameState === 'playing' || hud.gameState === 'paused') && (
        <section className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
          <div className="flex items-start justify-between gap-2 w-full">
            {/* МОНЕТИ + ТАЙМЕР ЧИСТОГО БІГУ */}
            <div className="flex flex-col gap-1.5">
              <div
                key={coinBumpKey}
                className={`voxel-panel bg-[#18221b]/92 border-2 border-[#0f1511] rounded-lg px-3.5 py-2 flex items-center gap-2.5 ${
                  coinBumpKey > 0 ? 'animate-coin-bump' : ''
                }`}
              >
                <VoxelCoinIcon className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
                <div className="leading-none">
                  <div className="text-[10px] font-arcade tracking-widest text-[#ffd633]">
                    МОНЕТИ
                  </div>
                  <div
                    aria-label="Зібрано монет"
                    className="font-arcade font-bold text-2xl sm:text-3xl tabular-nums text-white"
                  >
                    {hud.coins}
                  </div>
                </div>
              </div>

              <div
                className={`voxel-panel rounded-lg px-2.5 py-1.5 border-2 min-w-[144px] ${
                  hud.rageActive
                    ? 'bg-[#3b0b12]/95 border-[#ff304d]'
                    : 'bg-[#18221b]/92 border-[#0f1511]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-arcade font-bold tracking-wider">
                  <span
                    className={
                      hud.rageActive ? 'text-[#ff7084] flex items-center gap-1' : 'text-[#9ce364]'
                    }
                  >
                    {hud.rageActive && <VoxelRageIcon className="w-3 h-3" />}
                    {hud.rageActive ? 'РЕЖИМ ЛЮТІ' : 'БЕЗ ПОМИЛОК'}
                  </span>
                  <span className="text-white tabular-nums">
                    {hud.rageActive
                      ? `${hud.rageRemaining.toFixed(1)}с`
                      : `${Math.floor(hud.cleanRunTimer)}/${hud.cleanRunTarget}с`}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full bg-[#0e1410] rounded-sm overflow-hidden">
                  <div
                    className="h-full transition-all duration-150"
                    style={{
                      width: hud.rageActive
                        ? `${Math.min(100, Math.round((hud.rageRemaining / 8) * 100))}%`
                        : `${cleanPct}%`,
                      backgroundColor: hud.rageActive
                        ? '#ff304d'
                        : cleanPct >= 80
                          ? '#f59e0b'
                          : '#8ed84a',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* ДИСТАНЦІЯ ТА ШВИДКІСТЬ */}
            <div className="voxel-panel bg-[#18221b]/92 border-2 border-[#0f1511] rounded-lg px-4 sm:px-6 py-2 text-center">
              <div className="text-[10px] font-arcade tracking-widest text-[#8ed84a]">
                ДИСТАНЦІЯ
              </div>
              <div
                aria-label="Пройдена дистанція"
                className="font-arcade font-bold text-2xl sm:text-3xl tabular-nums text-white leading-none"
              >
                {hud.distance} м
              </div>
              <div className="mt-1 text-[11px] font-arcade text-[#cbd5ce] tabular-nums">
                {hud.difficultyLabel} · {hud.speedKmh} км/год
              </div>
            </div>

            {/* ЖИТТЯ + ЗВУК / ПАУЗА */}
            <div className="flex items-start gap-2">
              <div className="voxel-panel bg-[#18221b]/92 border-2 border-[#0f1511] rounded-lg px-3 py-2 flex flex-col items-end">
                <div className="text-[10px] font-arcade tracking-widest text-[#ff8fa0] mb-0.5">
                  ЖИТТЯ
                </div>
                <div
                  className="flex items-center gap-1"
                  aria-label={`Залишилось життів: ${hud.lives} з ${hud.maxLives}`}
                >
                  {Array.from({ length: hud.maxLives }).map((_, i) => (
                    <VoxelHeartIcon
                      key={i}
                      full={i < hud.lives}
                      breaking={breakingHeartIdx === i}
                      className="w-7 h-7 sm:w-8 sm:h-8"
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-1.5 pointer-events-auto">
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={isMuted ? 'Увімкнути звук' : 'Вимкнути звук'}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    toggleMute();
                  }}
                  className="voxel-btn cursor-pointer w-10 h-10 flex items-center justify-center rounded-lg bg-[#18221b]/92 border-2 border-[#0f1511] text-white"
                >
                  {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Пауза"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    handlePauseToggle();
                  }}
                  className="voxel-btn cursor-pointer w-10 h-10 flex items-center justify-center rounded-lg bg-[#18221b]/92 border-2 border-[#0f1511] text-white"
                >
                  <Pause className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Центральні банери подій та фрази */}
          <div className="flex flex-col items-center gap-2.5 mt-4 mb-auto">
            {hud.statusBanner && (
              <div
                key={hud.statusBannerId}
                className="animate-pop-in"
                role="status"
                aria-live="assertive"
              >
                <div
                  className={`voxel-panel px-5 py-2 rounded-lg border-3 font-arcade font-bold text-base sm:text-xl tracking-wide flex items-center gap-2 ${
                    hud.statusBannerKind === 'rage'
                      ? 'bg-[#e61f38] text-white border-[#24040a]'
                      : hud.statusBannerKind === 'chocolate' || hud.statusBannerKind === 'slip'
                        ? 'bg-[#632694] text-[#ffe57f] border-[#1c0b2b]'
                        : hud.statusBannerKind === 'food'
                          ? 'bg-[#d92626] text-[#ffd633] border-[#260808]'
                          : 'bg-[#ff8a1f] text-[#1a1106] border-[#261404]'
                  }`}
                >
                  {hud.statusBannerKind === 'rage' ? (
                    <VoxelRageIcon className="w-5 h-5 shrink-0" />
                  ) : hud.statusBannerKind === 'chocolate' || hud.statusBannerKind === 'slip' ? (
                    <VoxelChocolateIcon className="w-6 h-6 shrink-0" />
                  ) : hud.statusBannerKind === 'food' ? (
                    <VoxelBurgerIcon className="w-6 h-6 shrink-0" />
                  ) : (
                    <VoxelShieldIcon className="w-6 h-6 shrink-0" />
                  )}
                  <span>{hud.statusBanner}</span>
                </div>
              </div>
            )}

            {hud.dialogue && (
              <div
                key={hud.dialogueId}
                className="animate-pop-in"
                role="status"
                aria-live="assertive"
              >
                <div
                  className={`voxel-panel px-6 py-3 rounded-xl border-3 border-[#141916] font-arcade font-bold text-center ${
                    hud.isFinalApology
                      ? 'bg-[#fff3d6] text-[#1f1612] text-2xl sm:text-3xl'
                      : 'bg-[#ffd633] text-[#141916] text-3xl sm:text-4xl tracking-wide'
                  }`}
                >
                  {hud.dialogue}
                </div>
              </div>
            )}
          </div>

          {/* Нижня панель: здібність (ліворуч) та індикатор тренера (по центру) */}
          <div className="relative flex items-end justify-between sm:justify-center gap-2 w-full pb-0.5">
            <div className="sm:absolute sm:left-0 sm:bottom-0.5 pointer-events-auto">
              {activeProfile.ability.hasActiveAbility ? (
                <button
                  type="button"
                  tabIndex={-1}
                  data-ability-btn="true"
                  aria-label={`${activeProfile.ability.shortLabel} ${hud.abilityCharges}/${hud.abilityMaxCharges}`}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    handleTriggerAbility();
                  }}
                  className={`relative cursor-pointer rounded-xl p-2 border-2 flex items-center gap-2.5 min-w-[162px] text-left transition-colors ${
                    isChumak && hud.shieldActive
                      ? 'bg-[#3b2006]/95 border-[#ffd65a] animate-shield-ready'
                      : abilityReady
                        ? isChumak
                          ? 'bg-[#2a1908]/95 border-[#ff9d2e] animate-shield-ready'
                          : isAlterEgo
                            ? 'bg-[#2d1e07]/95 border-[#ffd633]'
                            : 'bg-[#1f1433]/95 border-[#f5c729]'
                        : 'bg-[#18221b]/92 border-[#2a382e] opacity-80'
                  }`}
                >
                  {isChumak ? (
                    <VoxelShieldIcon
                      className="w-10 h-10 shrink-0"
                      dimmed={!hasCharges && !hud.shieldActive}
                    />
                  ) : isAlterEgo ? (
                    <VoxelBurgerIcon className="w-10 h-10 shrink-0" dimmed={!hasCharges} />
                  ) : (
                    <VoxelChocolateIcon className="w-10 h-10 shrink-0" dimmed={!hasCharges} />
                  )}
                  <div className="leading-tight flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="font-arcade font-bold text-[10px] tracking-wider"
                        style={{
                          color: isChumak ? '#ffd65a' : isAlterEgo ? '#ffd633' : '#f5d76e',
                        }}
                      >
                        {activeProfile.ability.shortLabel} {hud.abilityCharges}/{hud.abilityMaxCharges}
                      </span>
                      <span className="font-arcade font-bold text-[10px] px-1 rounded bg-[#0e1410] text-white border border-white/25">
                        E
                      </span>
                    </div>
                    <div
                      className={`font-arcade font-bold text-xs sm:text-sm tabular-nums ${
                        isChumak && hud.shieldActive
                          ? 'text-[#fff3b0]'
                          : hasCharges
                            ? isChumak
                              ? 'text-[#ff9f2e]'
                              : isAlterEgo
                                ? 'text-[#ffd633]'
                                : 'text-[#60a5fa]'
                            : 'text-[#9aa89e]'
                      }`}
                    >
                      {isChumak && hud.shieldActive
                        ? `АКТИВНО ${hud.shieldRemaining.toFixed(1)}с`
                        : hasCharges
                          ? isAlterEgo
                            ? hud.nextFoodKind === 'burger'
                              ? 'БУРГЕР'
                              : 'ФРІ'
                            : 'ГОТОВО'
                          : 'ВИЧЕРПАНО'}
                    </div>
                    <div className="mt-1 h-1.5 w-full bg-[#0e1410] rounded-sm overflow-hidden">
                      <div
                        className="h-full transition-all duration-150"
                        style={{
                          width: isChumak && hud.shieldActive ? `${shieldActivePct}%` : `${chargesPct}%`,
                          backgroundColor:
                            isChumak && hud.shieldActive
                              ? '#ffd65a'
                              : hasCharges
                                ? isChumak
                                  ? '#ff8a1f'
                                  : isAlterEgo
                                    ? '#ffd633'
                                    : '#f5c729'
                                : '#525e56',
                        }}
                      />
                    </div>
                  </div>
                </button>
              ) : (
                <div className="voxel-panel bg-[#18221b]/92 border-2 border-[#0f1511] rounded-xl px-3 py-2 flex items-center gap-2.5">
                  <VoxelRunnerIcon className="w-9 h-9 shrink-0" />
                  <div className="leading-tight">
                    <div className="font-arcade text-[10px] tracking-wider text-[#8ed84a]">
                      {activeProfile.shortName.toUpperCase()}
                    </div>
                    <div className="font-arcade font-bold text-xs text-white">СТАНДАРТНИЙ БІГУН</div>
                  </div>
                </div>
              )}
            </div>

            <div
              className={`voxel-panel rounded-lg px-3.5 py-1.5 w-full max-w-[240px] sm:max-w-[270px] border-2 ${
                hud.coachSlipping
                  ? 'bg-[#2a173d]/95 border-[#f5c729]'
                  : hud.coachFoodHit
                    ? 'bg-[#361b08]/95 border-[#ffd633]'
                    : hud.rageActive
                      ? 'bg-[#360a10]/95 border-[#ff304d]'
                      : 'bg-[#18221b]/92 border-[#0f1511]'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-arcade tracking-wider mb-1">
                <span className="flex items-center gap-1.5 text-white">
                  {hud.rageActive ? (
                    <VoxelRageIcon className="w-3.5 h-3.5" />
                  ) : (
                    <VoxelGloveIcon className="w-3.5 h-3.5" />
                  )}
                  <span>ТРЕНЕР АРТУР</span>
                </span>
                <span
                  className={
                    hud.coachSlipping
                      ? 'text-[#ffe066] font-bold'
                      : hud.coachFoodHit
                        ? 'text-[#ffd633] font-bold'
                        : coachDanger
                          ? 'text-[#ff596c] font-bold'
                          : 'text-[#8ed84a]'
                  }
                >
                  {hud.coachSlipping
                    ? 'ПОСЛИЗНУВСЯ!'
                    : hud.coachFoodHit
                      ? 'ПІД БУРГЕРОМ!'
                      : hud.rageActive
                        ? 'ЛЮТЬ!'
                        : coachDanger
                          ? 'НЕБЕЗПЕКА!'
                          : 'ПЕРЕСЛІДУЄ'}
                </span>
              </div>
              <div className="w-full h-2.5 bg-[#0e1410] rounded-sm overflow-hidden border border-[#2c3830]">
                <div
                  className="h-full transition-all duration-150"
                  style={{
                    width: `${Math.round(hud.coachProximity * 100)}%`,
                    backgroundColor: hud.coachSlipping
                      ? '#f5c729'
                      : hud.coachFoodHit
                        ? '#ffd633'
                        : coachDanger
                          ? '#e6293d'
                          : hud.coachProximity > 0.45
                            ? '#f59e0b'
                            : '#8ed84a',
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ---------------- МЕНЮ ПАУЗИ ---------------- */}
      {hud.gameState === 'paused' && modal === 'none' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0d140f]/68 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Меню паузи"
            className="voxel-panel animate-pop-in bg-[#1b261e] border-3 border-[#0f1511] rounded-xl p-6 sm:p-8 w-full max-w-sm text-center"
          >
            <div className="flex items-center justify-center gap-2.5 mb-5">
              <MaxteamLogoBadge className="w-11 h-11" />
              <h2 className="font-arcade font-bold text-4xl text-[#ffd633] hud-text-shadow">
                ПАУЗА
              </h2>
            </div>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={handlePauseToggle}
                className="voxel-btn cursor-pointer w-full py-3 rounded-lg bg-[#8ed84a] text-[#142010] font-arcade font-bold text-xl border-2 border-[#0f1511]"
              >
                ПРОДОВЖИТИ
              </button>
              <button
                type="button"
                onClick={handleStart}
                className="voxel-btn cursor-pointer w-full py-3 rounded-lg bg-[#216cd8] text-white font-arcade font-bold text-lg border-2 border-[#0f1511]"
              >
                СПОЧАТКУ
              </button>
              <button
                type="button"
                onClick={handleOpenCharSelect}
                className="voxel-btn cursor-pointer w-full py-3 rounded-lg bg-[#ff8a1f] text-[#1a1106] font-arcade font-bold text-lg border-2 border-[#0f1511]"
              >
                ПЕРСОНАЖІ
              </button>
              <button
                type="button"
                onClick={handleOpenShop}
                className="voxel-btn cursor-pointer w-full py-3 rounded-lg bg-[#ffd633] text-[#1a1304] font-arcade font-bold text-lg border-2 border-[#0f1511]"
              >
                МАГАЗИН
              </button>
              <button
                type="button"
                onClick={() => setModal('settings')}
                className="voxel-btn cursor-pointer w-full py-3 rounded-lg bg-[#2a382e] text-white font-arcade font-bold text-lg border-2 border-[#0f1511]"
              >
                НАЛАШТУВАННЯ
              </button>
              <button
                type="button"
                onClick={handleMainMenu}
                className="voxel-btn cursor-pointer w-full py-3 rounded-lg bg-[#d93855] text-white font-arcade font-bold text-lg border-2 border-[#0f1511]"
              >
                ГОЛОВНЕ МЕНЮ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- КІНЕЦЬ ГРИ ---------------- */}
      {hud.gameState === 'gameover' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0d140f]/74 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Кінець гри"
            className="voxel-panel animate-pop-in bg-[#1b261e] border-3 border-[#0f1511] rounded-xl p-6 sm:p-8 w-full max-w-md text-center"
          >
            <div className="flex flex-col items-center">
              <MaxteamLogoBadge className="w-16 h-16 mb-1" />
              <h2 className="font-arcade font-bold text-4xl sm:text-5xl text-[#e6293d] hud-text-shadow">
                ГРУ ЗАВЕРШЕНО
              </h2>
            </div>
            <p className="mt-2 mb-5 font-arcade text-xl text-[#fff0c4]">
              &ldquo;{DIALOGUE_HIT_3}&rdquo;
            </p>

            {hud.newBest && (
              <div className="mb-4 py-1 px-3 rounded bg-[#ffd633] text-[#141916] font-arcade font-bold text-sm inline-block border-2 border-[#141916]">
                НОВИЙ РЕКОРД ДИСТАНЦІЇ!
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-[#121a14] border-2 border-[#2a382e] rounded-lg p-3">
                <div className="text-[11px] font-arcade tracking-widest text-[#ffd633]">
                  МОНЕТИ
                </div>
                <div className="flex items-center justify-center gap-1.5 font-arcade font-bold text-3xl text-white tabular-nums mt-0.5">
                  <VoxelCoinIcon className="w-6 h-6" />
                  <span>{hud.coins}</span>
                </div>
              </div>
              <div className="bg-[#121a14] border-2 border-[#2a382e] rounded-lg p-3">
                <div className="text-[11px] font-arcade tracking-widest text-[#8ed84a]">
                  ДИСТАНЦІЯ
                </div>
                <div className="font-arcade font-bold text-3xl text-white tabular-nums mt-0.5">
                  {hud.distance} м
                </div>
              </div>
            </div>

            <div className="text-xs font-arcade text-[#b8c4bc] mb-5 tabular-nums">
              НАЙКРАЩА ДИСТАНЦІЯ: {hud.highScores.bestDistance} м · МОНЕТИ:{' '}
              {hud.highScores.bestCoins}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                data-start="true"
                onClick={handleStart}
                className="voxel-btn cursor-pointer flex-1 flex items-center justify-center gap-2 py-3.5 rounded-lg bg-[#8ed84a] text-[#142010] font-arcade font-bold text-lg sm:text-xl border-2 border-[#0f1511]"
              >
                <RotateCcw className="w-5 h-5" aria-hidden="true" />
                <span>ЩЕ РАЗ</span>
              </button>
              <button
                type="button"
                onClick={handleMainMenu}
                className="voxel-btn cursor-pointer flex-1 py-3.5 rounded-lg bg-[#216cd8] text-white font-arcade font-bold text-lg sm:text-xl border-2 border-[#0f1511]"
              >
                МЕНЮ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- НАЛАШТУВАННЯ ---------------- */}
      {modal === 'settings' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0d140f]/74 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Налаштування"
            className="voxel-panel animate-pop-in bg-[#1b261e] border-3 border-[#0f1511] rounded-xl p-6 w-full max-w-sm"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-arcade font-bold text-2xl text-[#8ed84a]">НАЛАШТУВАННЯ</h2>
              <button
                type="button"
                aria-label="Закрити налаштування"
                onClick={() => setModal('none')}
                className="cursor-pointer p-1.5 rounded bg-[#2a382e] text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 mb-5">
              {(
                [
                  { key: 'music', label: 'Аркадна музика' },
                  { key: 'sfx', label: 'Звукові ефекти' },
                  { key: 'voice', label: 'Голосові репліки' },
                ] as const
              ).map(({ key, label }) => (
                <div
                  key={key}
                  className="flex items-center justify-between bg-[#121a14] border-2 border-[#2a382e] rounded-lg px-4 py-3"
                >
                  <span className="font-semibold text-white">{label}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings[key]}
                    onClick={() => setSettings((s) => ({ ...s, [key]: !s[key] }))}
                    className={`cursor-pointer px-3 py-1 rounded font-arcade font-bold text-sm border-2 border-[#0f1511] ${
                      settings[key] ? 'bg-[#8ed84a] text-[#142010]' : 'bg-[#364239] text-[#cbd5ce]'
                    }`}
                  >
                    {settings[key] ? 'УВІМК' : 'ВИМК'}
                  </button>
                </div>
              ))}

              <div className="flex items-center justify-between bg-[#121a14] border-2 border-[#2a382e] rounded-lg px-4 py-3">
                <span className="font-semibold text-white">Мова</span>
                <span className="px-3 py-1 rounded font-arcade font-bold text-sm border-2 border-[#0f1511] bg-[#216cd8] text-white">
                  Українська
                </span>
              </div>
            </div>

            <div className="bg-[#121a14] border-2 border-[#2a382e] rounded-lg p-3.5 text-sm text-[#cbd5ce] space-y-1">
              <div className="font-arcade text-xs tracking-widest text-[#ffd633] mb-1">
                КЕРУВАННЯ
              </div>
              <div>A / D або стрілки: змінити доріжку</div>
              <div>Пробіл / W / ↑: стрибок через перешкоди</div>
              <div>S / ↓: підкат під боксерським мішком</div>
              <div>E: здібність (5 разів за гру: Бургер/Фрі, Щит, Шоколад)</div>
              <div>Свайпи на екрані: рух, стрибок або підкат</div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- АВТОРИ ---------------- */}
      {modal === 'credits' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0d140f]/74 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Автори"
            className="voxel-panel animate-pop-in bg-[#1b261e] border-3 border-[#0f1511] rounded-xl p-6 w-full max-w-sm text-center"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-arcade font-bold text-2xl text-[#ffd633]">АВТОРИ</h2>
              <button
                type="button"
                aria-label="Закрити вікно авторів"
                onClick={() => setModal('none')}
                className="cursor-pointer p-1.5 rounded bg-[#2a382e] text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-5 flex flex-col items-center gap-3">
              <MaxteamLogoBadge className="w-16 h-16" />
              <div>
                <div className="font-arcade text-xs tracking-widest text-[#ff9f2e]">АВТОР</div>
                <div className="font-arcade font-bold text-3xl text-white mt-1">Denys</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setModal('none')}
              className="voxel-btn cursor-pointer mt-2 w-full py-2.5 rounded-lg bg-[#8ed84a] text-[#142010] font-arcade font-bold text-lg border-2 border-[#0f1511]"
            >
              ЗАКРИТИ
            </button>
          </div>
        </div>
      )}
      {/* ---------------- МАГАЗИН ---------------- */}
      {modal === 'shop' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0d140f]/76 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Магазин"
            className="voxel-panel animate-pop-in bg-[#1b261e] border-3 border-[#0f1511] rounded-xl p-5 sm:p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-6 h-6 text-[#ffd633]" aria-hidden="true" />
                <h2 className="font-arcade font-bold text-2xl sm:text-3xl text-[#ffd633]">
                  МАГАЗИН
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#121a14] border-2 border-[#ffd633]/70">
                  <VoxelCoinIcon className="w-5 h-5 shrink-0" />
                  <span
                    data-shop-wallet="true"
                    className="font-arcade font-bold text-base tabular-nums text-white"
                  >
                    {hud.walletCoins.toLocaleString('uk-UA')}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Закрити магазин"
                  onClick={() => setModal('none')}
                  className="cursor-pointer p-1.5 rounded bg-[#2a382e] text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {shopNotice && (
              <div
                role="status"
                className={`mb-3 px-3 py-2 rounded-lg border-2 font-arcade font-bold text-sm text-center ${
                  shopNotice.ok
                    ? 'bg-[#1f3b15] border-[#8ed84a] text-[#c8ff8c]'
                    : 'bg-[#3b1218] border-[#ff4d63] text-[#ffb8c2]'
                }`}
              >
                {shopNotice.text}
              </div>
            )}

            {/* Featured Alter Ego Skin Card */}
            {(() => {
              const alter = CHARACTER_PROFILES.lesha_alter;
              const unlocked = isCharacterUnlocked(
                { totalCoins: hud.walletCoins, unlockedCharacters: hud.unlockedCharacters },
                'lesha_alter',
              );
              const isSelected = hud.selectedCharacter === 'lesha_alter';
              const canAfford = hud.walletCoins >= ALTER_EGO_PRICE;
              return (
                <div className="bg-[#292008] border-3 border-[#ffd633] rounded-xl p-4 mb-4">
                  <div className="flex items-start gap-3.5">
                    <div className="shrink-0 w-16 h-16 rounded-lg bg-[#12100a] border-2 border-[#ffd633] flex items-center justify-center">
                      <VoxelBurgerIcon className="w-12 h-12" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div>
                          <div className="font-arcade text-[10px] tracking-widest text-[#ffd633]">
                            ЕКСКЛЮЗИВНИЙ ОБРАЗ
                          </div>
                          <h3 className="font-arcade font-bold text-lg sm:text-xl text-white leading-tight">
                            {alter.name}
                          </h3>
                        </div>
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#12100a] border border-[#ffd633] font-arcade font-bold text-sm text-[#ffd633] tabular-nums">
                          <VoxelCoinIcon className="w-4 h-4 shrink-0" />
                          <span>{ALTER_EGO_PRICE.toLocaleString('uk-UA')}</span>
                        </div>
                      </div>
                      <p className="mt-2 text-xs sm:text-sm text-[#f7f2dc] leading-snug">
                        {alter.description}
                      </p>
                      <div className="mt-2 flex items-center gap-2 flex-wrap font-arcade text-[11px] font-bold">
                        <span className="px-2 py-0.5 rounded bg-[#12100a] text-[#ffd633] border border-[#ffd633]/50">
                          {alter.ability.name} · {alter.ability.maxCharges}/{alter.ability.maxCharges}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#12100a] text-[#e6ece7] border border-white/20">
                          ЧОРНИЙ КОСТЮМ
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5 flex gap-2">
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          handleSelectCharacter('lesha_alter');
                          setModal('none');
                        }}
                        className={`voxel-btn cursor-pointer flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-arcade font-bold text-base border-2 border-[#0f1511] ${
                          isSelected
                            ? 'bg-[#8ed84a] text-[#142010]'
                            : 'bg-[#ffd633] text-[#1a1304]'
                        }`}
                      >
                        <Check className="w-5 h-5" aria-hidden="true" />
                        <span>{isSelected ? 'ОБРАНО' : 'ОБРАТИ ALTER EGO'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        data-shop-buy="lesha_alter"
                        onClick={() => handleBuyCharacter('lesha_alter')}
                        className={`voxel-btn cursor-pointer flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-arcade font-bold text-base border-2 border-[#0f1511] ${
                          canAfford
                            ? 'bg-[#ffd633] text-[#1a1304]'
                            : 'bg-[#2a382e] text-[#cbd5ce]'
                        }`}
                      >
                        {canAfford ? (
                          <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                        ) : (
                          <Lock className="w-4 h-4" aria-hidden="true" />
                        )}
                        <span>
                          {canAfford
                            ? `КУПИТИ ЗА ${ALTER_EGO_PRICE.toLocaleString('uk-UA')}`
                            : `НЕДОСТАТНЬО МОНЕТ (${ALTER_EGO_PRICE.toLocaleString('uk-UA')})`}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectCharacter('lesha_alter');
                        setModal('none');
                        engineRef.current?.openCharacterSelect();
                      }}
                      className="voxel-btn cursor-pointer px-3.5 py-2.5 rounded-lg bg-[#216cd8] text-white font-arcade font-bold text-sm border-2 border-[#0f1511] whitespace-nowrap"
                    >
                      ОГЛЯД
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Base Roster Reminder (Original Lesha kept strictly separate) */}
            <div className="font-arcade text-[11px] tracking-widest text-[#9ce364] mb-2">
              ОСНОВНІ БІЙЦІ
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(['oleksii', 'chumak', 'stah'] as const).map((id) => {
                const prof = CHARACTER_PROFILES[id];
                const isSelected = hud.selectedCharacter === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      handleSelectCharacter(id);
                      setModal('none');
                    }}
                    className={`cursor-pointer text-left rounded-lg p-2.5 border-2 transition-colors ${
                      isSelected
                        ? 'bg-[#243628] border-[#8ed84a]'
                        : 'bg-[#121a14] border-[#2a382e] hover:border-[#4b6352]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {id === 'chumak' ? (
                        <VoxelShieldIcon className="w-6 h-6 shrink-0" />
                      ) : id === 'stah' ? (
                        <VoxelChocolateIcon className="w-6 h-6 shrink-0" />
                      ) : (
                        <VoxelRunnerIcon className="w-6 h-6 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div
                          className="font-arcade font-bold text-xs truncate"
                          style={{ color: prof.accentHex }}
                        >
                          {prof.shortName.toUpperCase()}
                        </div>
                        <div className="font-arcade text-[10px] text-[#8ed84a]">
                          {isSelected ? 'ОБРАНО' : 'ВІДКРИТО'}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
