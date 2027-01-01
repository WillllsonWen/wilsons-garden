/**
 * Wilson's Garden (电子花园) — Public Playable Pixel Portfolio.
 * Public Routes:
 *   #/        -> Wilson's Garden exterior (Language Café open + upcoming cottages + Easter eggs)
 *   #/cafe    -> Language Café (Watch / GPS / Solstice auto-rotating live demo + Breeze Easter egg)
 *   #/browse  -> Garden Overview (4 core spaces; Moot Court, Daily Post & Blind-Test Studio closed)
 */
import { loadPortfolioData, reloadRoomData } from './dataLoader.js?v=20261231a';
import { t, esc } from './i18n.js';
import { createGameEngine } from './game/engine.js?v=20261231a';
import { createEstateScene } from './game/estateScene.js?v=20270101a';
import { createCafeScene } from './game/cafeScene.js?v=20261231a';
import { createOverlayController } from './game/cafeModals.js?v=20261231a';
import { resolveTimePeriod, nextTimeOverride, timeModeBadge } from './game/timeOfDay.js';

const state = {
  lang: 'zh',
  reducedMotion: false,
  sceneId: 'estate', // 'estate' | 'language-cafe'
  nearest: null,
  mobileMenuOpen: false,
  cafeWelcomeSeen: false,
  timeOverride: 'auto', // 'auto' | 'day' | 'dusk' | 'night'
  timePeriod: resolveTimePeriod('auto')
};

let data = null;
let engine = null;
let estateScene = null;
let cafeScene = null;
let overlay = null;
let toastTimer = null;
let originHashBeforeBrowse = '#/';

function getState() {
  return state;
}

function hashForScene(sceneId) {
  return sceneId === 'language-cafe' ? '#/cafe' : '#/';
}

function setHash(targetHash, mode = 'replace') {
  if (window.location.hash === targetHash) return;
  if (mode === 'push') history.pushState(null, '', targetHash);
  else history.replaceState(null, '', targetHash);
}

function showToast(text, duration = 4500) {
  const el = document.getElementById('hud-toast');
  if (!el) return;
  if (toastTimer) clearTimeout(toastTimer);
  el.textContent = text;
  el.hidden = false;
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, duration);
}

function buildCafeScene() {
  if (!data.cafe) return null;
  return createCafeScene({
    cafeData: data.cafe,
    onExitToEstate: () => exitToEstate(false),
    onOpenStation: (stationId, ctx) => {
      engine.setPaused(true);
      overlay.open(stationId, ctx);
    },
    onShowToast: (eventType, rec) => {
      const drinkTitle = rec ? t(rec.drinkName, state.lang) : '';
      if (eventType === 'chat-started') {
        showToast(
          state.lang === 'zh'
            ? `💬 对话演示开始（${drinkTitle}）：看头顶弹出 4 句问答，随后 Breeze 递单给 Juniper 挂上配方墙`
            : `💬 Demo (${drinkTitle}): watch 4 bubbles, then Breeze brings the slip to Juniper!`,
          4800
        );
        renderHud();
      } else if (eventType === 'recipe-hung') {
        showToast(
          state.lang === 'zh'
            ? `✨ 「${drinkTitle}」已挂上配方墙！点击「咖啡配方墙」「题型点心柜」或「五颗表达豆」细看`
            : `✨ "${drinkTitle}" is now on the Menu Wall! Inspect the Recipe Wall, Pastry Case, or Bean Cards!`,
          5600
        );
        renderHud();
      }
    }
  });
}

function openCafeLoadRetry(onLoadedEnter) {
  const b = data.estate.buildings.find((item) => item.id === 'language');
  const roomName = b ? t(b.name, state.lang) : (state.lang === 'zh' ? '语言咖啡馆' : 'Language Café');
  engine.setPaused(true);
  overlay.open('room-load-error', {
    roomKey: 'cafe',
    roomName,
    error: data.loadErrors?.cafe,
    onRetry: async () => {
      const fresh = await reloadRoomData('cafe');
      data.cafe = fresh;
      delete data.loadErrors.cafe;
      overlay.attachRoomData('cafe');
      cafeScene = buildCafeScene();
      onLoadedEnter();
      return true;
    }
  });
}

function enterCafe(instant = false, hashMode = 'push') {
  if (!data.cafe || !cafeScene) {
    openCafeLoadRetry(() => enterCafe(false, hashMode));
    return;
  }
  state.sceneId = 'language-cafe';
  state.mobileMenuOpen = false;
  setHash('#/cafe', instant ? 'replace' : hashMode);
  engine.setScene(cafeScene, cafeScene.spawn, instant);
  renderHud();
  if (!state.cafeWelcomeSeen) {
    state.cafeWelcomeSeen = true;
    const delay = instant ? 180 : 420;
    setTimeout(() => {
      if (state.sceneId === 'language-cafe' && !overlay.isOpen()) {
        engine.setPaused(true);
        overlay.open('cafe-welcome');
      }
    }, delay);
  } else if (!instant) {
    showToast(
      state.lang === 'zh'
        ? '☕ 欢迎回到语言咖啡馆！点击桌椅、配方墙或点心柜继续探索'
        : '☕ Welcome back to Language Café! Tap any table, menu wall, or case to explore'
    );
  }
}

// Explicit public room registry — only Language Café is open on the public site.
const OPEN_ROOM_REGISTRY = {
  language: (instant) => enterCafe(instant)
};

function enterRegisteredBuilding(b) {
  const handler = b && OPEN_ROOM_REGISTRY[b.id];
  if (!handler) {
    showToast(
      state.lang === 'zh'
        ? `🔒 「${b ? t(b.name, state.lang) : '该空间'}」尚未开放`
        : `🔒 "${b ? t(b.name, state.lang) : 'This space'}" is not yet open`,
      3200
    );
    return;
  }
  handler(false);
}

function exitToEstate(instant = false, hashMode = 'push') {
  const building = data.estate.buildings.find((b) => b.id === 'language');
  const exitPos = building
    ? { x: building.exitSpawn.x, y: building.y + building.h + 36, facing: 'down' }
    : data.estate.world.spawn;
  state.sceneId = 'estate';
  state.mobileMenuOpen = false;
  setHash('#/', instant ? 'replace' : hashMode);
  engine.setScene(estateScene, exitPos, instant);
  renderHud();
}

function openQuickBrowse(fromHash = false) {
  originHashBeforeBrowse = hashForScene(state.sceneId);
  if (!fromHash) setHash('#/browse', 'push');
  state.mobileMenuOpen = false;
  engine.setPaused(true);
  overlay.open('quick-browse');
  renderHud();
}

function renderHud() {
  const topEl = document.getElementById('hud-top');
  const bottomEl = document.getElementById('hud-bottom');
  const { lang, sceneId, reducedMotion, nearest } = state;
  const inCafe = sceneId === 'language-cafe';
  const overviewOn = engine ? engine.isOverview() : false;

  const openCount = data.estate.buildings.filter((b) => b.access.status === 'open' && Boolean(OPEN_ROOM_REGISTRY[b.id])).length;
  const totalCount = data.estate.buildings.length;

  const locIcon = inCafe ? '☕' : '🌿';
  const locTitle = inCafe
    ? (data.cafe ? t(data.cafe.name, lang) : (lang === 'zh' ? '语言咖啡馆' : 'Language Café'))
    : t(data.estate.world.name, lang);
  const locSub = inCafe
    ? (lang === 'zh' ? '点击桌椅、店员或柜台互动' : 'Click tables, baristas, or bar counters')
    : (lang === 'zh' ? `${totalCount} 栋建筑 · ${openCount} 处开放 · 自由散步` : `${totalCount} cottages · ${openCount} open · free roam`);

  const overviewLabel = overviewOn
    ? (lang === 'zh' ? '🔭 跟随人物' : '🔭 Follow')
    : inCafe
      ? (lang === 'zh' ? '🗺️ 看全屋' : '🗺️ Full Room')
      : (lang === 'zh' ? '🗺️ 全景视角' : '🗺️ Full View');
  const skyInfo = timeModeBadge(state.timeOverride, state.timePeriod, lang);

  topEl.innerHTML = `
    <div class="hud-left-cluster">
      ${inCafe ? `
        <button type="button" class="hud-btn is-accent mobile-only hud-back-compact" data-action="exit-room" aria-label="${lang === 'zh' ? '走出到电子花园' : 'Exit to Garden'}">
          ←
        </button>
      ` : ''}
      <div class="hud-location-plaque${inCafe ? ' is-cafe' : ''}">
        <span class="hud-loc-icon" aria-hidden="true">${locIcon}</span>
        <div>
          <strong>${esc(locTitle)}</strong>
          <small>${esc(locSub)}</small>
        </div>
      </div>

      ${inCafe ? `
        <button type="button" class="hud-btn is-accent desktop-only" data-action="exit-room">
          ← ${lang === 'zh' ? '走出到电子花园' : 'Exit to Garden'}
        </button>
      ` : `
        <button type="button" class="hud-btn is-accent desktop-only" data-action="goto-cafe">
          ☕ ${lang === 'zh' ? '语言咖啡馆' : 'Language Café'}
        </button>
      `}
    </div>

    <div class="hud-right-cluster">
      ${!inCafe ? `
        <button type="button" class="hud-btn desktop-only${overviewOn ? ' is-active' : ''}" data-action="overview">
          ${overviewLabel}
        </button>
      ` : `
        <button type="button" class="hud-btn desktop-only" data-action="room-proof">
          ▶ ${lang === 'zh' ? '工作实录' : 'Proof of Work'}
        </button>
      `}
      <button type="button" class="hud-btn" data-action="quick-browse">
        📋 <span class="desktop-only">${lang === 'zh' ? '快速总览' : 'Quick Browse'}</span><span class="mobile-only">${lang === 'zh' ? '总览' : 'All'}</span>
      </button>
      <button type="button" class="hud-btn desktop-only" data-action="cycle-time" title="${esc(skyInfo.label)}" aria-label="${esc(skyInfo.label)}">
        ${skyInfo.short}
      </button>
      <button type="button" class="hud-btn desktop-only${reducedMotion ? ' is-active' : ''}" data-action="motion">
        ${reducedMotion ? (lang === 'zh' ? '动效：关' : 'Motion: Off') : (lang === 'zh' ? '动效：开' : 'Motion: On')}
      </button>
      <button type="button" class="hud-btn is-mono desktop-only" data-action="lang">
        ${lang === 'zh' ? 'EN' : '中文'}
      </button>
      <button type="button" class="hud-btn mobile-only hud-menu-toggle${state.mobileMenuOpen ? ' is-active' : ''}" data-action="toggle-mobile-menu" aria-expanded="${state.mobileMenuOpen}" aria-label="${lang === 'zh' ? '更多选项' : 'More options'}">
        ${state.mobileMenuOpen ? '✕' : '☰'}
      </button>
    </div>

    ${state.mobileMenuOpen ? `
      <div class="hud-mobile-menu" role="menu">
        <button type="button" class="hud-menu-item${overviewOn ? ' is-active' : ''}" data-action="overview" role="menuitem">
          ${overviewLabel}
        </button>
        <button type="button" class="hud-menu-item" data-action="cycle-time" role="menuitem">
          ${esc(skyInfo.label)}
        </button>
        ${inCafe ? `
          <button type="button" class="hud-menu-item" data-action="room-proof" role="menuitem">
            ▶ ${lang === 'zh' ? '工作实录' : 'Proof of Work'}
          </button>
          <button type="button" class="hud-menu-item" data-action="exit-room" role="menuitem">
            ← ${lang === 'zh' ? '走出到电子花园' : 'Exit to Garden'}
          </button>
        ` : ''}
        <button type="button" class="hud-menu-item${reducedMotion ? ' is-active' : ''}" data-action="motion" role="menuitem">
          ${reducedMotion ? (lang === 'zh' ? '✨ 动效：已关' : '✨ Motion: Off') : (lang === 'zh' ? '✨ 动效：已开' : '✨ Motion: On')}
        </button>
        <button type="button" class="hud-menu-item" data-action="lang" role="menuitem">
          🌐 ${lang === 'zh' ? 'Switch to English' : '切换为中文'}
        </button>
        <button type="button" class="hud-menu-item is-quiet" data-action="contact" role="menuitem">
          ✉️ ${lang === 'zh' ? '邮箱与 GitHub' : 'Email & GitHub'}
        </button>
      </div>
    ` : ''}
  `;

  if (inCafe) {
    const showState = cafeScene ? cafeScene.getShowcaseState() : { showPhase: 'idle', recipeJustHung: false };
    const isPlaying = showState.showPhase !== 'idle';
    bottomEl.innerHTML = `
      <div class="hud-bottom-bar is-cafe-dock">
        <div class="cafe-dock-chips" role="toolbar" aria-label="Language Café stations">
          <button type="button" class="dock-chip is-highlight" data-station="chat-table">
            🪑 ${isPlaying ? (lang === 'zh' ? '切换话题 / 看对话' : 'Switch Topic') : (lang === 'zh' ? '坐下看 15 秒对话演示' : 'Watch 15s Chat Demo')}
          </button>
          ${isPlaying ? `<button type="button" class="dock-chip is-skip" data-action="skip-cafe">⏭ ${lang === 'zh' ? '跳过直接挂配方' : 'Skip'}</button>` : ''}
          <button type="button" class="dock-chip${showState.recipeJustHung ? ' is-new' : ''}" data-station="recipe-wall">
            📋 ${lang === 'zh' ? '咖啡配方墙 (3)' : 'Recipe Wall (3)'}
          </button>
          <button type="button" class="dock-chip" data-station="pastry-case">
            🥯 ${lang === 'zh' ? '题型点心柜' : 'Pastry Case'}
          </button>
          <button type="button" class="dock-chip" data-station="bean-shelf">
            🫘 ${lang === 'zh' ? '五颗表达豆' : '5 Bean Cards'}
          </button>
          <button type="button" class="dock-chip" data-action="cafe-guide">
            📖 ${lang === 'zh' ? '进店导览' : 'Guide'}
          </button>
          <button type="button" class="dock-chip" data-station="door-plaque">
            ▶ ${lang === 'zh' ? '工作实录' : 'Proof of Work'}
          </button>
        </div>
      </div>
    `;
    bottomEl.querySelectorAll('[data-station]').forEach((btn) => {
      btn.addEventListener('click', () => engine.walkToAndTrigger(btn.dataset.station));
    });
    const guideBtn = bottomEl.querySelector('[data-action="cafe-guide"]');
    if (guideBtn) {
      guideBtn.addEventListener('click', () => {
        engine.setPaused(true);
        overlay.open('cafe-welcome');
      });
    }
    const skipBtn = bottomEl.querySelector('[data-action="skip-cafe"]');
    if (skipBtn) skipBtn.addEventListener('click', () => { cafeScene.skipShowcase(); renderHud(); });
  } else {
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const hintText = t(isMobile ? data.estate.world.controlsHint.mobile : data.estate.world.controlsHint.desktop, lang);
    let nearLabel = nearest
      ? (typeof nearest.promptLabel === 'function' ? nearest.promptLabel(lang) : nearest.promptLabel)
      : null;
    if (nearLabel && isMobile) {
      nearLabel = nearLabel.replace(/E\s*\/\s*/g, '');
    }

    if (isMobile) {
      bottomEl.innerHTML = `
        <div class="hud-bottom-bar is-cafe-dock">
          <div class="cafe-dock-chips" role="toolbar" aria-label="Garden quick warp">
            ${nearLabel ? `<button type="button" class="dock-chip is-new" data-action="interact-near">👆 ${esc(nearLabel)}</button>` : ''}
            <button type="button" class="dock-chip is-highlight" data-action="goto-cafe">
              ☕ ${lang === 'zh' ? '语言咖啡馆' : 'Language Café'}
            </button>
            <button type="button" class="dock-chip" data-action="overview">
              ${overviewOn ? (lang === 'zh' ? '🔭 跟随' : '🔭 Follow') : (lang === 'zh' ? '🗺️ 全景' : '🗺️ Full Map')}
            </button>
          </div>
        </div>
      `;
      const nearBtn = bottomEl.querySelector('[data-action="interact-near"]');
      if (nearBtn) nearBtn.addEventListener('click', () => engine.triggerNearest());
      const mCafe = bottomEl.querySelector('[data-action="goto-cafe"]');
      if (mCafe) mCafe.addEventListener('click', () => enterCafe(false));
      const mOv = bottomEl.querySelector('[data-action="overview"]');
      if (mOv) mOv.addEventListener('click', () => { engine.toggleOverview(); renderHud(); });
    } else {
      bottomEl.innerHTML = `
        <div class="hud-bottom-bar">
          <span class="hud-hint-text">${esc(hintText)}</span>
          ${nearLabel ? `<button type="button" class="hud-interact-btn" data-action="interact-near">${esc(nearLabel)}</button>` : ''}
        </div>
      `;
      const nearBtn = bottomEl.querySelector('[data-action="interact-near"]');
      if (nearBtn) nearBtn.addEventListener('click', () => engine.triggerNearest());
    }
  }

  topEl.querySelectorAll('[data-action="exit-room"]').forEach((btn) => {
    btn.addEventListener('click', () => exitToEstate(false));
  });
  topEl.querySelectorAll('[data-action="goto-cafe"]').forEach((btn) => {
    btn.addEventListener('click', () => enterCafe(false));
  });
  topEl.querySelectorAll('[data-action="overview"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mobileMenuOpen = false;
      engine.toggleOverview();
      renderHud();
    });
  });
  topEl.querySelectorAll('[data-action="room-proof"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mobileMenuOpen = false;
      engine.setPaused(true);
      overlay.open('door-plaque');
      renderHud();
    });
  });
  topEl.querySelectorAll('[data-action="quick-browse"]').forEach((btn) => {
    btn.addEventListener('click', () => openQuickBrowse(false));
  });
  topEl.querySelectorAll('[data-action="cycle-time"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.timeOverride = nextTimeOverride(state.timeOverride);
      state.timePeriod = resolveTimePeriod(state.timeOverride);
      state.mobileMenuOpen = false;
      renderHud();
      showToast(timeModeBadge(state.timeOverride, state.timePeriod, state.lang).label, 2400);
    });
  });
  topEl.querySelectorAll('[data-action="contact"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mobileMenuOpen = false;
      engine.setPaused(true);
      overlay.open('contact');
      renderHud();
    });
  });
  topEl.querySelectorAll('[data-action="motion"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.reducedMotion = !state.reducedMotion;
      document.documentElement.dataset.reducedMotion = String(state.reducedMotion);
      state.mobileMenuOpen = false;
      renderHud();
      if (overlay.isOpen()) overlay.rerenderActive();
    });
  });
  topEl.querySelectorAll('[data-action="lang"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lang = state.lang === 'zh' ? 'en' : 'zh';
      document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
      state.mobileMenuOpen = false;
      renderHud();
      if (overlay.isOpen()) overlay.rerenderActive();
    });
  });
  const menuBtn = topEl.querySelector('[data-action="toggle-mobile-menu"]');
  if (menuBtn) {
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.mobileMenuOpen = !state.mobileMenuOpen;
      if (state.mobileMenuOpen) {
        const toastEl = document.getElementById('hud-toast');
        if (toastEl) toastEl.hidden = true;
      }
      renderHud();
    });
  }
}

function applyInitialHash() {
  const hash = (window.location.hash || '').toLowerCase();
  if (hash.startsWith('#/cafe')) {
    enterCafe(true, 'replace');
    return;
  }
  state.sceneId = 'estate';
  engine.setScene(estateScene, estateScene.spawn, true);
  renderHud();
  if (hash.startsWith('#/browse') || hash.startsWith('#/list')) {
    originHashBeforeBrowse = '#/';
    openQuickBrowse(true);
  }
}

async function bootstrap() {
  try {
    data = await loadPortfolioData();
    const canvas = document.getElementById('world-canvas');
    const overlayRoot = document.getElementById('overlay-root');

    overlay = createOverlayController({
      rootEl: overlayRoot,
      data,
      getState,
      onClose: ({ closedType, silent } = {}) => {
        if (engine) engine.setPaused(false);
        if (closedType === 'quick-browse' && !silent) {
          const currentHash = (window.location.hash || '').toLowerCase();
          if (currentHash.startsWith('#/browse') || currentHash.startsWith('#/list')) {
            setHash(originHashBeforeBrowse || hashForScene(state.sceneId), 'replace');
          }
        }
        renderHud();
      },
      onEnterCafe: () => enterCafe(false),
      onJumpToStation: (stationId) => {
        engine.walkToAndTrigger(stationId);
      },
      onSelectRecipe: (recipeId) => {
        if (cafeScene) cafeScene.setActiveRecipe(recipeId);
        renderHud();
      },
      onReplayChat: (partnerName, startNow) => {
        if (!cafeScene) return;
        cafeScene.setPartner(partnerName);
        if (startNow) {
          cafeScene.startLiveChatShowcase(partnerName, { keepCurrent: true });
          renderHud();
        }
      }
    });

    estateScene = createEstateScene({
      estateData: data.estate,
      registeredIds: Object.keys(OPEN_ROOM_REGISTRY),
      onEnterBuilding: (b) => enterRegisteredBuilding(b),
      onInspectSignpost: (sp) => {
        engine.setPaused(true);
        overlay.open('signpost', sp);
      },
      onInspectContact: () => {
        engine.setPaused(true);
        overlay.open('contact');
      }
    });

    cafeScene = buildCafeScene();

    engine = createGameEngine({
      canvas,
      getState,
      onSceneHudChange: ({ nearest }) => {
        state.nearest = nearest || null;
        renderHud();
      }
    });

    applyInitialHash();

    if (data.loadErrors?.cafe) {
      showToast(
        state.lang === 'zh'
          ? '⚠️ 语言咖啡馆数据暂未加载成功，花园仍可正常散步（进门可重试）'
          : '⚠️ Language Café data could not load; the Garden remains usable (retry at the door)',
        5000
      );
    }

    setInterval(() => {
      if (state.timeOverride !== 'auto') return;
      const nextPeriod = resolveTimePeriod('auto');
      if (nextPeriod !== state.timePeriod) {
        state.timePeriod = nextPeriod;
        renderHud();
      }
    }, 60000);

    canvas.addEventListener('pointerdown', () => {
      if (state.mobileMenuOpen) {
        state.mobileMenuOpen = false;
        renderHud();
      }
    });
    const mq = window.matchMedia('(max-width: 768px)');
    const onMqChange = () => {
      state.mobileMenuOpen = false;
      renderHud();
    };
    if (mq.addEventListener) mq.addEventListener('change', onMqChange);
    else mq.addListener(onMqChange);

    window.addEventListener('hashchange', () => {
      const h = (window.location.hash || '').toLowerCase();
      if (h.startsWith('#/browse') || h.startsWith('#/list')) {
        if (overlay.getActiveType() !== 'quick-browse') {
          openQuickBrowse(true);
        }
        return;
      }
      if (overlay.getActiveType() === 'quick-browse') {
        overlay.close({ silent: true });
      }
      if (h.startsWith('#/cafe') && state.sceneId !== 'language-cafe') {
        if (overlay.isOpen()) overlay.close({ silent: true });
        enterCafe(false, 'replace');
      } else if ((h === '#/' || h === '') && state.sceneId !== 'estate') {
        if (overlay.isOpen()) overlay.close({ silent: true });
        exitToEstate(false, 'replace');
      }
    });
  } catch (err) {
    document.getElementById('game-app').innerHTML = `
      <div class="boot-error">
        <h2>无法加载 Wilson's Garden</h2>
        <p>${esc(err.message)}</p>
        <p>请刷新页面重试，或稍后重新打开链接。</p>
      </div>
    `;
  }
}

bootstrap();
