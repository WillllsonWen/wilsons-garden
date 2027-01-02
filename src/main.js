/**
 * Wilson's Garden (电子花园) — Public Playable Pixel Portfolio.
 * Public Routes:
 *   #/        -> Wilson's Garden exterior (Language Café & Daily Post open + upcoming cottages + Easter eggs)
 *   #/cafe    -> Language Café (Watch / Ice Cores / Winter Solstice recipes + Breeze Easter egg)
 *   #/post    -> Daily Post (08:00 Check-In + 08:05 Speaking Cards + 17:00 Outfit + 22:00 ZPD + Weekly Box)
 *   #/browse  -> Garden Overview (4 core spaces; Moot Court & Blind-Test Studio closed)
 */
import { loadPortfolioData, reloadRoomData } from './dataLoader.js?v=20270102i';
import { t, esc } from './i18n.js';
import { createGameEngine } from './game/engine.js?v=20270102i';
import { createEstateScene } from './game/estateScene.js?v=20270102i';
import { createCafeScene } from './game/cafeScene.js?v=20270102i';
import { createPostScene } from './game/postScene.js?v=20270102i';
import { createOverlayController } from './game/cafeModals.js?v=20270102i';
import { resolveTimePeriod, nextTimeOverride, timeModeBadge } from './game/timeOfDay.js';

const state = {
  lang: 'zh',
  reducedMotion: false,
  sceneId: 'estate', // 'estate' | 'language-cafe' | 'daily-post'
  lastBuildingId: 'language',
  nearest: null,
  mobileMenuOpen: false,
  cafeWelcomeSeen: false,
  postWelcomeSeen: false,
  timeOverride: 'auto', // 'auto' | 'day' | 'dusk' | 'night'
  timePeriod: resolveTimePeriod('auto')
};

let data = null;
let engine = null;
let estateScene = null;
let cafeScene = null;
let postScene = null;
let overlay = null;
let toastTimer = null;
let originHashBeforeBrowse = '#/';

function getState() {
  return state;
}

function hashForScene(sceneId) {
  if (sceneId === 'language-cafe') return '#/cafe';
  if (sceneId === 'daily-post') return '#/post';
  return '#/';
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

function buildPostScene() {
  if (!data.dailyPost) return null;
  return createPostScene({
    postData: data.dailyPost,
    onExitToEstate: () => exitToEstate(false),
    onOpenStation: (stationId) => {
      engine.setPaused(true);
      overlay.open(stationId);
    },
    onShowToast: (eventType) => {
      if (eventType === 'post-demo-started') {
        showToast(
          state.lang === 'zh'
            ? '🔔 08:00 晨检演示开始：先发短选择题确认变化 → 锁定固定事项 → 顺移冲突时段'
            : '🔔 08:00 check-in demo started: ask first → lock fixed event → shift conflict',
          4800
        );
        renderHud();
      } else if (eventType === 'post-demo-done') {
        showToast(
          state.lang === 'zh'
            ? '✨ 路线板已更新！点击「08:00 晨检台」亲自试 4 种分支，或逛选衣台与报刊架'
            : '✨ Route board updated! Test all 4 check-in branches or visit the other stations.',
          5200
        );
        renderHud();
      }
    }
  });
}

function openRoomLoadRetry(roomKey, buildingId, onLoadedEnter) {
  const b = data.estate.buildings.find((item) => item.id === buildingId);
  const roomName = b ? t(b.name, state.lang) : roomKey;
  engine.setPaused(true);
  overlay.open('room-load-error', {
    roomKey,
    roomName,
    error: data.loadErrors?.[roomKey],
    onRetry: async () => {
      const fresh = await reloadRoomData(roomKey);
      data[roomKey] = fresh;
      delete data.loadErrors[roomKey];
      overlay.attachRoomData(roomKey);
      if (roomKey === 'cafe') cafeScene = buildCafeScene();
      if (roomKey === 'dailyPost') postScene = buildPostScene();
      onLoadedEnter();
      return true;
    }
  });
}

function enterCafe(instant = false, recipeId = null, hashMode = 'push') {
  if (!data.cafe || !cafeScene) {
    openRoomLoadRetry('cafe', 'language', () => enterCafe(false, recipeId, hashMode));
    return;
  }
  state.sceneId = 'language-cafe';
  state.lastBuildingId = 'language';
  state.mobileMenuOpen = false;
  setHash('#/cafe', instant ? 'replace' : hashMode);
  engine.setScene(cafeScene, cafeScene.spawn, instant);
  if (recipeId && cafeScene) {
    cafeScene.setActiveRecipe(recipeId);
  }
  renderHud();
  if (recipeId) {
    state.cafeWelcomeSeen = true;
    setTimeout(() => {
      if (state.sceneId === 'language-cafe' && !overlay.isOpen()) {
        engine.setPaused(true);
        overlay.open('recipe-wall', { recipeId });
      }
    }, instant ? 120 : 280);
  } else if (!state.cafeWelcomeSeen) {
    state.cafeWelcomeSeen = true;
    setTimeout(() => {
      if (state.sceneId === 'language-cafe' && !overlay.isOpen()) {
        engine.setPaused(true);
        overlay.open('cafe-welcome');
      }
    }, instant ? 180 : 420);
  } else if (!instant) {
    showToast(
      state.lang === 'zh'
        ? '☕ 欢迎回到语言咖啡馆！点击桌椅、配方墙或点心柜继续探索'
        : '☕ Welcome back to Language Café! Tap any table, menu wall, or case to explore'
    );
  }
}

function enterPost(instant = false, hashModeOrOpts = 'push') {
  const isOpts = hashModeOrOpts && typeof hashModeOrOpts === 'object';
  const hashMode = isOpts ? (hashModeOrOpts.hashMode || 'push') : (hashModeOrOpts || 'push');
  const targetStation = isOpts ? hashModeOrOpts.stationId : null;
  const targetIssueId = isOpts ? hashModeOrOpts.issueId : null;
  const targetTopicId = isOpts ? hashModeOrOpts.topicId : null;

  if (!data.dailyPost || !postScene) {
    openRoomLoadRetry('dailyPost', 'life-os', () => enterPost(false, hashModeOrOpts));
    return;
  }
  state.sceneId = 'daily-post';
  state.lastBuildingId = 'life-os';
  state.mobileMenuOpen = false;
  setHash('#/post', instant ? 'replace' : hashMode);
  engine.setScene(postScene, postScene.spawn, instant);
  renderHud();
  if (targetStation) {
    state.postWelcomeSeen = true;
    setTimeout(() => {
      if (state.sceneId === 'daily-post' && !overlay.isOpen()) {
        engine.setPaused(true);
        overlay.open(targetStation, { issueId: targetIssueId, topicId: targetTopicId });
      }
    }, instant ? 120 : 280);
  } else if (!state.postWelcomeSeen) {
    state.postWelcomeSeen = true;
    setTimeout(() => {
      if (state.sceneId === 'daily-post' && !overlay.isOpen()) {
        engine.setPaused(true);
        overlay.open('post-welcome');
      }
    }, instant ? 180 : 420);
  } else if (!instant) {
    showToast(
      state.lang === 'zh'
        ? '✉️ 欢迎回到每日邮局！从 08:00 晨检台开始体验主动确认与重排'
        : '✉️ Welcome back to Daily Post! Start at the 08:00 Morning Check-In counter'
    );
  }
}

// Explicit public room registry — only Language Café & Daily Post are open on the public site.
const OPEN_ROOM_REGISTRY = {
  language: (instant, opts) => enterCafe(instant, opts?.recipeId || null),
  'life-os': (instant) => enterPost(instant)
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
  const bId = state.lastBuildingId || 'language';
  const building = data.estate.buildings.find((b) => b.id === bId);
  let exitPos = data.estate.world.spawn;
  if (building) {
    const northEntry = building.door.y < building.y + building.h / 2;
    exitPos = northEntry
      ? { x: building.exitSpawn.x, y: building.exitSpawn.y, facing: 'up' }
      : { x: building.exitSpawn.x, y: building.y + building.h + 36, facing: 'down' };
  }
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
  const inPost = sceneId === 'daily-post';
  const inRoom = inCafe || inPost;
  const overviewOn = engine ? engine.isOverview() : false;

  const openCount = data.estate.buildings.filter((b) => b.access.status === 'open' && Boolean(OPEN_ROOM_REGISTRY[b.id])).length;
  const totalCount = data.estate.buildings.length;

  const locIcon = inCafe ? '☕' : (inPost ? '✉️' : '🌿');
  const locTitle = inCafe
    ? (data.cafe ? t(data.cafe.name, lang) : (lang === 'zh' ? '语言咖啡馆' : 'Language Café'))
    : inPost
      ? (data.dailyPost ? t(data.dailyPost.name, lang) : (lang === 'zh' ? '每日邮局' : 'Daily Post'))
      : t(data.estate.world.name, lang);
  const locSub = inCafe
    ? (lang === 'zh' ? '点击桌椅、店员或柜台互动' : 'Click tables, baristas, or bar counters')
    : inPost
      ? (lang === 'zh' ? '08:00 晨检 · 08:05 口语复习 · 17:00 选衣 · 22:00 ZPD' : '08:00 Check-In · 08:05 Speaking · 17:00 Outfit · 22:00 ZPD')
      : (lang === 'zh' ? `${totalCount} 栋建筑 · ${openCount} 处开放 · 自由散步` : `${totalCount} cottages · ${openCount} open · free roam`);

  const overviewLabel = overviewOn
    ? (lang === 'zh' ? '🔭 跟随人物' : '🔭 Follow')
    : inRoom
      ? (lang === 'zh' ? '🗺️ 看全屋' : '🗺️ Full Room')
      : (lang === 'zh' ? '🗺️ 全景视角' : '🗺️ Full View');
  const skyInfo = timeModeBadge(state.timeOverride, state.timePeriod, lang);
  const plaqueCls = inCafe ? ' is-cafe' : (inPost ? ' is-post' : '');

  topEl.innerHTML = `
    <div class="hud-left-cluster">
      ${inRoom ? `
        <button type="button" class="hud-btn is-accent mobile-only hud-back-compact" data-action="exit-room" aria-label="${lang === 'zh' ? '走出到电子花园' : 'Exit to Garden'}">
          ←
        </button>
      ` : ''}
      <div class="hud-location-plaque${plaqueCls}">
        <span class="hud-loc-icon" aria-hidden="true">${locIcon}</span>
        <div>
          <strong>${esc(locTitle)}</strong>
          <small>${esc(locSub)}</small>
        </div>
      </div>

      ${inRoom ? `
        <button type="button" class="hud-btn is-accent desktop-only" data-action="exit-room">
          ← ${lang === 'zh' ? '走出到电子花园' : 'Exit to Garden'}
        </button>
      ` : `
        <button type="button" class="hud-btn is-accent desktop-only" data-action="goto-cafe">
          ☕ ${lang === 'zh' ? '语言咖啡馆' : 'Language Café'}
        </button>
        <button type="button" class="hud-btn is-post-btn desktop-only" data-action="goto-post">
          ✉️ ${lang === 'zh' ? '每日邮局' : 'Daily Post'}
        </button>
      `}
    </div>

    <div class="hud-right-cluster">
      ${!inRoom ? `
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
        ${inRoom ? `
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
    bottomEl.querySelector('[data-action="cafe-guide"]')?.addEventListener('click', () => {
      engine.setPaused(true);
      overlay.open('cafe-welcome');
    });
    bottomEl.querySelector('[data-action="skip-cafe"]')?.addEventListener('click', () => {
      cafeScene.skipShowcase();
      renderHud();
    });
  } else if (inPost) {
    const pState = postScene ? postScene.getShowcaseState() : { showActive: false };
    bottomEl.innerHTML = `
      <div class="hud-bottom-bar is-cafe-dock">
        <div class="cafe-dock-chips" role="toolbar" aria-label="Daily Post stations">
          <button type="button" class="dock-chip is-post-chip" data-station="morning-checkin">
            🔔 ${lang === 'zh' ? '08:00 晨检台' : '08:00 Check-In'}
          </button>
          ${pState.showActive ? `
            <button type="button" class="dock-chip is-skip" data-action="skip-post">⏭ ${lang === 'zh' ? '跳过演示' : 'Skip'}</button>
          ` : `
            <button type="button" class="dock-chip" data-action="demo-post">▶ ${lang === 'zh' ? '晨检演示' : 'Play Demo'}</button>
          `}
          <button type="button" class="dock-chip" data-station="morning-cards">
            📮 ${lang === 'zh' ? '08:05 口语复习' : '08:05 Speaking'}
          </button>
          <button type="button" class="dock-chip" data-station="evening-outfit">
            🧥 ${lang === 'zh' ? '17:00 选衣台' : '17:00 Outfit'}
          </button>
          <button type="button" class="dock-chip is-new" data-station="nightly-brief">
            📰 ${lang === 'zh' ? '22:00 ZPD 探索' : '22:00 ZPD'}
          </button>
          <button type="button" class="dock-chip" data-station="weekly-review">
            📬 ${lang === 'zh' ? '周日复盘' : 'Weekly Box'}
          </button>
          <button type="button" class="dock-chip" data-action="post-guide">
            🗺️ ${lang === 'zh' ? '邮路导览' : 'Routes'}
          </button>
        </div>
      </div>
    `;
    bottomEl.querySelectorAll('[data-station]').forEach((btn) => {
      btn.addEventListener('click', () => engine.walkToAndTrigger(btn.dataset.station));
    });
    bottomEl.querySelector('[data-action="demo-post"]')?.addEventListener('click', () => {
      postScene.startDemo();
      renderHud();
    });
    bottomEl.querySelector('[data-action="skip-post"]')?.addEventListener('click', () => {
      postScene.skipDemo();
      renderHud();
    });
    bottomEl.querySelector('[data-action="post-guide"]')?.addEventListener('click', () => {
      engine.setPaused(true);
      overlay.open('post-welcome');
    });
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
            <button type="button" class="dock-chip is-post-chip" data-action="goto-post">
              ✉️ ${lang === 'zh' ? '每日邮局' : 'Daily Post'}
            </button>
            <button type="button" class="dock-chip" data-action="overview">
              ${overviewOn ? (lang === 'zh' ? '🔭 跟随' : '🔭 Follow') : (lang === 'zh' ? '🗺️ 全景' : '🗺️ Full Map')}
            </button>
          </div>
        </div>
      `;
      bottomEl.querySelector('[data-action="interact-near"]')?.addEventListener('click', () => engine.triggerNearest());
      bottomEl.querySelector('[data-action="goto-cafe"]')?.addEventListener('click', () => enterCafe(false));
      bottomEl.querySelector('[data-action="goto-post"]')?.addEventListener('click', () => enterPost(false));
      bottomEl.querySelector('[data-action="overview"]')?.addEventListener('click', () => { engine.toggleOverview(); renderHud(); });
    } else {
      bottomEl.innerHTML = `
        <div class="hud-bottom-bar">
          <span class="hud-hint-text">${esc(hintText)}</span>
          ${nearLabel ? `<button type="button" class="hud-interact-btn" data-action="interact-near">${esc(nearLabel)}</button>` : ''}
        </div>
      `;
      bottomEl.querySelector('[data-action="interact-near"]')?.addEventListener('click', () => engine.triggerNearest());
    }
  }

  topEl.querySelectorAll('[data-action="exit-room"]').forEach((btn) => btn.addEventListener('click', () => exitToEstate(false)));
  topEl.querySelectorAll('[data-action="goto-cafe"]').forEach((btn) => btn.addEventListener('click', () => enterCafe(false)));
  topEl.querySelectorAll('[data-action="goto-post"]').forEach((btn) => btn.addEventListener('click', () => enterPost(false)));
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
      overlay.open(inPost ? 'post-proof' : 'door-plaque');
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
  if (hash.startsWith('#/cafe')) { enterCafe(true, null, 'replace'); return; }
  if (hash.startsWith('#/post')) { enterPost(true, 'replace'); return; }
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
      onEnterCafe: (recipeId) => enterCafe(false, recipeId || null),
      onEnterPost: (opts) => enterPost(false, opts || 'push'),
      onJumpToStation: (stationId) => engine.walkToAndTrigger(stationId),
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
      },
      onPlayPostDemo: () => {
        if (postScene) {
          postScene.startDemo();
          renderHud();
        }
      },
      onBoardStateChange: (nextState) => {
        if (postScene) postScene.setBoardState(nextState);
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
    postScene = buildPostScene();

    engine = createGameEngine({
      canvas,
      getState,
      onSceneHudChange: ({ nearest }) => {
        state.nearest = nearest || null;
        renderHud();
      }
    });

    applyInitialHash();

    const failedKeys = Object.keys(data.loadErrors || {});
    if (failedKeys.length > 0) {
      showToast(
        state.lang === 'zh'
          ? '⚠️ 部分室内数据暂未加载成功，花园与其他房间仍可照常使用（进门可重试）'
          : '⚠️ One room failed to load; the Garden and other rooms remain usable (retry at its door)',
        5400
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
        enterCafe(false, null, 'replace');
      } else if (h.startsWith('#/post') && state.sceneId !== 'daily-post') {
        if (overlay.isOpen()) overlay.close({ silent: true });
        enterPost(false, 'replace');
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
