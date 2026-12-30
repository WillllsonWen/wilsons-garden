/**
 * Playable Top-Down Pixel RPG Game Engine.
 * Supports:
 *   - WASD / Arrow Keys continuous walking with obstacle sliding
 *   - Mouse / Touch click-to-walk (with visual ripple marker) & click-to-interact
 *   - E / Space / Enter interaction with nearest NPC, door, or station
 *   - Smooth camera following (with full-world overview toggle on Estate)
 *   - Clean fade transitions between Estate and Indoor Scenes
 */
import { drawCharacter, drawInteractPrompt, px } from './pixelArt.js';

export function createGameEngine({ canvas, getState, onSceneHudChange }) {
  const ctx = canvas.getContext('2d');

  let activeScene = null;
  let player = { x: 472, y: 356, facing: 'down', moving: false, frame: 0 };
  let moveTarget = null; // { x, y, onArrive?: () => void }
  let clickRipple = null; // { x, y, age }
  let camera = { x: 0, y: 0, zoom: 1.5 };
  let overviewMode = false;
  let pausedForModal = false;

  const keys = new Set();
  let tick = 0;
  let lastTime = performance.now();
  let animAccum = 0;
  let rafId = null;
  let fadeAlpha = 0;
  let fadePhase = null; // 'out' | 'in' | null
  let pendingSwap = null;

  let nearestInteractable = null;

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(320, Math.floor(rect.width * dpr));
    canvas.height = Math.max(240, Math.floor(rect.height * dpr));
    canvas.dataset.dpr = String(dpr);
    computeZoomAndCamera(true);
  }

  function computeZoomAndCamera(snap = false) {
    if (!activeScene) return;
    const dpr = Number(canvas.dataset.dpr || 1);
    const viewW = canvas.width / dpr;
    const viewH = canvas.height / dpr;
    const worldW = activeScene.width;
    const worldH = activeScene.height;

    let targetZoom;
    if (overviewMode) {
      const fitX = (viewW - 18) / worldW;
      const fitY = (viewH - 116) / worldH;
      targetZoom = Math.max(Math.min(fitX, fitY, activeScene.fitRoom ? 1.85 : 1.5), 0.36);
    } else if (activeScene.fitRoom) {
      const fitX = (viewW - 24) / worldW;
      const fitY = (viewH - 24) / worldH;
      // Indoor room: fit whole room on desktop; on narrow portrait mobile zoom closer so sprites & bubbles stay crisp
      targetZoom = viewW < 640
        ? Math.max(Math.min(fitX, fitY, 1.4), 1.04)
        : Math.max(Math.min(fitX, fitY, 2.0), 1.0);
    } else {
      // Cozy RPG follow-camera zoom on the Estate
      targetZoom = viewW < 640 ? 1.08 : Math.min(1.65, Math.max(1.25, viewW / 860));
    }

    camera.zoom = targetZoom;

    const visibleW = viewW / camera.zoom;
    const visibleH = viewH / camera.zoom;
    const focus = (!overviewMode && typeof activeScene.getCameraFocus === 'function' && activeScene.getCameraFocus()) || player;

    let desiredX;
    let desiredY;

    if (visibleW >= worldW) {
      desiredX = (worldW - visibleW) / 2;
    } else {
      desiredX = Math.max(0, Math.min(worldW - visibleW, focus.x - visibleW / 2));
    }

    if (visibleH >= worldH) {
      desiredY = (worldH - visibleH) / 2;
    } else {
      desiredY = Math.max(0, Math.min(worldH - visibleH, focus.y - visibleH / 2));
    }

    if (snap || getState().reducedMotion) {
      camera.x = desiredX;
      camera.y = desiredY;
    } else {
      camera.x += (desiredX - camera.x) * 0.16;
      camera.y += (desiredY - camera.y) * 0.16;
    }
  }

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: sx / camera.zoom + camera.x,
      y: sy / camera.zoom + camera.y
    };
  }

  function collidesAt(nx, ny) {
    if (!activeScene) return true;
    const r = 10;
    const pad = activeScene.boundsPad ?? 14;
    if (nx < pad || ny < pad + 8 || nx > activeScene.width - pad || ny > activeScene.height - pad) {
      return true;
    }
    const solids = activeScene.solids || [];
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (nx + r > s.x && nx - r < s.x + s.w && ny + 4 > s.y && ny - 10 < s.y + s.h) {
        return true;
      }
    }
    return false;
  }

  function tryMove(dx, dy) {
    if (dx === 0 && dy === 0) return false;
    const nx = player.x + dx;
    const ny = player.y + dy;

    if (!collidesAt(nx, ny)) {
      player.x = nx;
      player.y = ny;
      return true;
    }
    // Smooth axis sliding around corners
    let moved = false;
    if (dx !== 0 && !collidesAt(player.x + dx, player.y)) {
      player.x += dx;
      moved = true;
    }
    if (dy !== 0 && !collidesAt(player.x, player.y + dy)) {
      player.y += dy;
      moved = true;
    }
    return moved;
  }

  function updateFacing(dx, dy) {
    if (Math.abs(dx) > Math.abs(dy)) {
      player.facing = dx > 0 ? 'right' : 'left';
    } else if (Math.abs(dy) > 0.01) {
      player.facing = dy > 0 ? 'down' : 'up';
    }
  }

  function findNearestInteractable() {
    if (!activeScene || !activeScene.interactables) return null;
    let best = null;
    let bestDist = Infinity;
    for (const item of activeScene.interactables) {
      const ix = item.interactX ?? (item.x + (item.w || 0) / 2);
      const iy = item.interactY ?? (item.y + (item.h || 0) / 2);
      const dist = Math.hypot(player.x - ix, player.y - iy);
      const radius = item.radius ?? 56;
      if (dist <= radius && dist < bestDist) {
        best = item;
        bestDist = dist;
      }
    }
    return best;
  }

  function triggerInteract(item) {
    if (!item || typeof item.onInteract !== 'function') return;
    moveTarget = null;
    keys.clear();
    item.onInteract();
  }

  function handleCanvasClick(e) {
    if (!activeScene || pausedForModal || fadePhase) return;
    const pt = screenToWorld(e.clientX, e.clientY);
    const touchPad = e.pointerType === 'touch' ? 12 : 0;

    // 1. Check if clicked directly on an interactable building, NPC, or station hitbox
    const hit = (activeScene.interactables || []).find((item) => {
      if (item.hitRect) {
        const r = item.hitRect;
        return (
          pt.x >= r.x - touchPad &&
          pt.x <= r.x + r.w + touchPad &&
          pt.y >= r.y - touchPad &&
          pt.y <= r.y + r.h + touchPad
        );
      }
      const cx = item.interactX ?? item.x;
      const cy = item.interactY ?? item.y;
      return Math.hypot(pt.x - cx, pt.y - cy) <= (item.clickRadius ?? 34) + touchPad;
    });

    if (hit) {
      const tx = hit.interactX ?? hit.x;
      const ty = hit.interactY ?? hit.y;
      const dist = Math.hypot(player.x - tx, player.y - ty);

      // If already near, or clicked same target twice: interact immediately without teleporting
      if (dist <= (hit.radius ?? 60) + 12 || (moveTarget && moveTarget.id === hit.id)) {
        triggerInteract(hit);
        return;
      }
      clickRipple = { x: tx, y: ty, age: 0 };
      moveTarget = {
        id: hit.id,
        x: tx,
        y: ty,
        stopDist: Math.min(34, (hit.radius ?? 54) * 0.72),
        onArrive: () => triggerInteract(hit)
      };
      return;
    }

    // 2. Otherwise walk smoothly to the clicked ground coordinate (even when decorative motion is reduced)
    clickRipple = { x: pt.x, y: pt.y, age: 0 };
    moveTarget = { x: pt.x, y: pt.y, stopDist: 6 };
  }

  function onKeyDown(e) {
    if (pausedForModal || fadePhase) return;
    const tag = document.activeElement?.tagName;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

    const k = e.key.toLowerCase();
    if (['BUTTON', 'A'].includes(tag) && (k === ' ' || k === 'enter')) return;
    if (typeof activeScene?.handleSecretKey === 'function' && activeScene.handleSecretKey(k)) {
      e.preventDefault();
      return;
    }
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      e.preventDefault();
      moveTarget = null;
      keys.add(k);
    } else if (k === 'e' || k === ' ' || k === 'enter') {
      if (nearestInteractable) {
        e.preventDefault();
        triggerInteract(nearestInteractable);
      }
    }
  }

  function onKeyUp(e) {
    keys.delete(e.key.toLowerCase());
  }

  function update(dt) {
    tick += 1;

    // Scene transition fade
    if (fadePhase === 'out') {
      fadeAlpha = Math.min(1, fadeAlpha + dt * 4.5);
      if (fadeAlpha >= 1 && pendingSwap) {
        const swap = pendingSwap;
        pendingSwap = null;
        applySceneImmediate(swap.scene, swap.spawn);
        fadePhase = 'in';
      }
      return;
    }
    if (fadePhase === 'in') {
      fadeAlpha = Math.max(0, fadeAlpha - dt * 4.2);
      if (fadeAlpha <= 0) {
        fadePhase = null;
      }
    }

    if (!activeScene) return;

    if (typeof activeScene.update === 'function') {
      activeScene.update(dt, tick, player, getState());
    }

    if (clickRipple) {
      clickRipple.age += dt;
      if (clickRipple.age > 0.55) clickRipple = null;
    }

    let dx = 0;
    let dy = 0;
    const speed = activeScene.playerSpeed ?? 155;

    if (!pausedForModal) {
      if (keys.has('w') || keys.has('arrowup')) dy -= 1;
      if (keys.has('s') || keys.has('arrowdown')) dy += 1;
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
      if (keys.has('d') || keys.has('arrowright')) dx += 1;

      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        dx = (dx / len) * speed * dt;
        dy = (dy / len) * speed * dt;
        updateFacing(dx, dy);
        player.moving = tryMove(dx, dy);
      } else if (moveTarget) {
        const tx = moveTarget.x - player.x;
        const ty = moveTarget.y - player.y;
        const dist = Math.hypot(tx, ty);
        if (dist <= (moveTarget.stopDist ?? 8)) {
          const cb = moveTarget.onArrive;
          moveTarget = null;
          player.moving = false;
          if (cb) cb();
        } else {
          const step = Math.min(dist, speed * 1.15 * dt);
          const vx = (tx / dist) * step;
          const vy = (ty / dist) * step;
          updateFacing(vx, vy);
          const moved = tryMove(vx, vy);
          if (!moved) {
            // Reached blocked boundary — if close enough to target interactable, still trigger it cleanly!
            const cb = moveTarget.onArrive;
            const closeEnough = dist < 76;
            moveTarget = null;
            player.moving = false;
            if (cb && closeEnough) cb();
          } else {
            player.moving = true;
          }
        }
      } else {
        player.moving = false;
      }
    } else {
      player.moving = false;
    }

    if (player.moving) {
      animAccum += dt;
      if (animAccum >= 0.16) {
        animAccum = 0;
        player.frame = (player.frame + 1) % 2;
      }
    } else {
      player.frame = 0;
      animAccum = 0;
    }

    // Check automatic doorway / exit trigger zones (walk right in or right out without pressing E!)
    if (!pausedForModal && !fadePhase) {
      if (Array.isArray(activeScene.triggerZones)) {
        for (const tz of activeScene.triggerZones) {
          if (player.x >= tz.x && player.x <= tz.x + tz.w && player.y >= tz.y && player.y <= tz.y + tz.h) {
            if (!tz.canTrigger || tz.canTrigger()) {
              moveTarget = null;
              keys.clear();
              tz.onTrigger();
              break;
            }
          }
        }
      } else if (activeScene.exitZone && typeof activeScene.onAutoExit === 'function') {
        const ez = activeScene.exitZone;
        if (player.x >= ez.x && player.x <= ez.x + ez.w && player.y >= ez.y && player.y <= ez.y + ez.h) {
          moveTarget = null;
          keys.clear();
          activeScene.onAutoExit();
        }
      }
    }

    const prevId = nearestInteractable?.id || null;
    nearestInteractable = findNearestInteractable();
    const nextId = nearestInteractable?.id || null;
    if (prevId !== nextId && onSceneHudChange) {
      onSceneHudChange({ nearest: nearestInteractable });
    }

    computeZoomAndCamera(false);
  }

  function render() {
    if (!activeScene) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const wantW = Math.max(320, Math.floor(rect.width * dpr));
    const wantH = Math.max(240, Math.floor(rect.height * dpr));
    if (Math.abs(canvas.width - wantW) > 2 || Math.abs(canvas.height - wantH) > 2) {
      canvas.width = wantW;
      canvas.height = wantH;
      canvas.dataset.dpr = String(dpr);
      computeZoomAndCamera(true);
    }
    const viewW = canvas.width / dpr;
    const viewH = canvas.height / dpr;
    const state = getState();

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    // Outer cozy backdrop color matching scene & time of day
    const bg = typeof activeScene.getBackdropColor === 'function'
      ? activeScene.getBackdropColor(state)
      : (activeScene.backdropColor || '#A8BE95');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, viewW, viewH);

    // Apply camera transform
    ctx.save();
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

    // 1. Background floor / terrain / architecture
    activeScene.renderBackground(ctx, tick, state, nearestInteractable);

    // Click walk destination ring
    if (clickRipple) {
      const r = 4 + clickRipple.age * 14;
      ctx.strokeStyle = `rgba(255, 250, 224, ${Math.max(0, 1 - clickRipple.age * 1.8)})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(clickRipple.x - r / 2), Math.round(clickRipple.y - r / 2), Math.round(r), Math.round(r));
    }

    // 2. Depth-sorted actors (Player + NPCs + foreground props)
    const drawables = [];
    const playerExtras = typeof activeScene.getPlayerDrawExtras === 'function'
      ? (activeScene.getPlayerDrawExtras(tick, state, player) || {})
      : {};
    drawables.push({
      y: player.y,
      draw: () => {
        drawCharacter(ctx, player.x, player.y, {
          facing: playerExtras.facing || player.facing,
          frame: player.frame,
          moving: player.moving,
          holding: playerExtras.holding || null,
          flagWave: playerExtras.flagWave || 0,
          scale: activeScene.characterScale ?? 2,
          nameTag: state.lang === 'zh' ? '你' : 'You'
        });
      }
    });

    if (typeof activeScene.collectDrawables === 'function') {
      activeScene.collectDrawables(drawables, tick, state, nearestInteractable);
    }

    drawables.sort((a, b) => a.y - b.y);
    drawables.forEach((d) => d.draw(ctx));

    // 3. Foreground overlay (signs, steam particles, labels)
    if (typeof activeScene.renderOverlay === 'function') {
      activeScene.renderOverlay(ctx, tick, state, nearestInteractable);
    }

    // 4. Floating interaction prompt over nearest interactable (hidden while live demo bubbles are playing!)
    const demoPlaying = typeof activeScene.isShowcasePlaying === 'function' && activeScene.isShowcasePlaying();
    if (nearestInteractable && !pausedForModal && !demoPlaying) {
      const pxPos = nearestInteractable.promptX ?? nearestInteractable.interactX ?? nearestInteractable.x;
      const pyPos = nearestInteractable.promptY ?? (nearestInteractable.interactY - 28);
      let label = typeof nearestInteractable.promptLabel === 'function'
        ? nearestInteractable.promptLabel(state.lang)
        : nearestInteractable.promptLabel;
      if (label) {
        const isTouchUi = viewW <= 768 || window.matchMedia('(pointer: coarse)').matches;
        if (isTouchUi) {
          label = label.replace(/E\s*\/\s*/g, '');
        }
        drawInteractPrompt(ctx, pxPos, pyPos, label);
      }
    }

    ctx.restore();

    // Scene fade overlay
    if (fadeAlpha > 0.01) {
      ctx.fillStyle = `rgba(24, 20, 16, ${fadeAlpha.toFixed(2)})`;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    rafId = window.requestAnimationFrame(loop);
  }

  function applySceneImmediate(scene, customSpawn) {
    activeScene = scene;
    const sp = customSpawn || scene.spawn || { x: scene.width / 2, y: scene.height / 2 };
    player = { x: sp.x, y: sp.y, facing: sp.facing || 'down', moving: false, frame: 0 };
    moveTarget = null;
    keys.clear();
    nearestInteractable = null;
    overviewMode = false;
    resizeCanvas();
    if (onSceneHudChange) onSceneHudChange({ scene, nearest: null });
  }

  canvas.addEventListener('pointerdown', handleCanvasClick);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', resizeCanvas);

  resizeCanvas();
  rafId = window.requestAnimationFrame(loop);

  return {
    setScene(scene, customSpawn, instant = false) {
      if (instant || !activeScene || getState().reducedMotion) {
        fadeAlpha = 0;
        fadePhase = null;
        applySceneImmediate(scene, customSpawn);
      } else {
        pendingSwap = { scene, spawn: customSpawn };
        fadePhase = 'out';
      }
    },
    setPaused(paused) {
      pausedForModal = paused;
      if (paused) {
        keys.clear();
        moveTarget = null;
      }
    },
    toggleOverview() {
      overviewMode = !overviewMode;
      computeZoomAndCamera(false);
      return overviewMode;
    },
    isOverview() {
      return overviewMode;
    },
    walkToAndTrigger(interactableId) {
      if (!activeScene) return;
      const item = (activeScene.interactables || []).find((i) => i.id === interactableId);
      if (!item) return;
      const tx = item.interactX ?? item.x;
      const ty = item.interactY ?? item.y;
      const dist = Math.hypot(player.x - tx, player.y - ty);
      if (dist <= 52 || (moveTarget && moveTarget.id === item.id)) {
        triggerInteract(item);
        return;
      }
      moveTarget = {
        id: item.id,
        x: tx,
        y: ty,
        stopDist: 36,
        onArrive: () => triggerInteract(item)
      };
    },
    getPlayerPos() {
      return { x: player.x, y: player.y };
    },
    triggerNearest() {
      if (nearestInteractable) triggerInteract(nearestInteractable);
    },
    destroy() {
      if (rafId) window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handleCanvasClick);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', resizeCanvas);
    }
  };
}
