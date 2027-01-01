/**
 * Wilson's Garden (电子花园) — Organic Countryside Pixel Map (960 x 640) · 14A Hardened.
 *   - Batch B Fixes:
 *       * South-row open building arrows placed ABOVE sign plates (never covering names!)
 *       * Open building hitRects include sign plates + clear north entry porches on Moot Court & Daily Post
 *       * Independent non-overlapping hitRects for plaza signpost & green contact postbox
 *       * Only explicitly registered open buildings become enterable
 *   - Batch C Approved Easter Eggs:
 *       * 01 双鸭山: Subtle shimmering 3-peak mountain reflection inside the duck pond water (clean north bank, pure landscape, zero text/interaction)
 *       * 05 Tifosi 花园大奖赛: 5 red flowers light sequentially -> lights out -> red open-wheel pixel F1 car ->
 *         player raises crimson W flag -> FORZA FERRARI! cheer banner (~5s, 1 car at a time, static storyboard in reducedMotion)
 */
import {
  px,
  strokePxRect,
  drawOakTree,
  drawFlowerBed,
  drawGardenLantern,
  drawFenceSegment,
  drawCharacter
} from './pixelArt.js';
import { t } from '../i18n.js';

function drawWindow(ctx, x, y, w, h, frame, lit = false, flowerbox = false, period = 'day') {
  const isWarmLit = lit || period === 'night' || period === 'dusk';
  const paneColor = isWarmLit
    ? (period === 'night' ? (lit ? '#FFDF88' : '#E8BA62') : '#FFE7A0')
    : '#BDD9E6';
  const glintColor = isWarmLit ? '#FFF9DC' : '#E6F5FC';
  px(ctx, x, y, w, h, frame);
  px(ctx, x + 2, y + 2, w - 4, h - 4, paneColor);
  px(ctx, x + 3, y + 3, 4, 3, glintColor);
  px(ctx, x + Math.floor(w / 2) - 1, y + 2, 2, h - 4, frame);
  px(ctx, x + 2, y + Math.floor(h / 2) - 1, w - 4, 2, frame);
  if (flowerbox) {
    px(ctx, x - 1, y + h, w + 2, 4, '#8C5B36');
    px(ctx, x + 2, y + h - 2, 4, 3, '#5C8F56');
    px(ctx, x + 8, y + h - 3, 3, 3, '#E88DA4');
    px(ctx, x + w - 9, y + h - 2, 4, 3, '#5C8F56');
    px(ctx, x + w - 6, y + h - 3, 3, 3, '#F4C95D');
  }
}

function drawContactPostbox(ctx, x, y, period = 'day') {
  px(ctx, x + 1, y + 19, 12, 3, 'rgba(24, 34, 26, 0.24)');
  px(ctx, x + 5, y + 10, 4, 10, '#4E3928');
  px(ctx, x + 1, y + 2, 12, 10, '#275942');
  px(ctx, x + 2, y, 10, 3, '#337054');
  px(ctx, x + 3, y + 5, 8, 2, period === 'night' ? '#FDE68A' : '#F4EAD7');
  px(ctx, x + 11, y + 4, 2, 4, '#C8604B');
}

function drawGardenBench(ctx, x, y) {
  px(ctx, x + 2, y + 10, 26, 3, 'rgba(30, 44, 32, 0.2)');
  px(ctx, x, y + 1, 30, 3, '#9C6C44');
  px(ctx, x, y + 5, 30, 3, '#B78458');
  px(ctx, x + 3, y + 8, 3, 4, '#46525A');
  px(ctx, x + 24, y + 8, 3, 4, '#46525A');
}

function drawHedgeBush(ctx, x, y, w = 24) {
  px(ctx, x + 2, y + 10, w - 2, 4, 'rgba(30, 46, 32, 0.18)');
  px(ctx, x, y + 2, w, 10, '#4E7D4A');
  px(ctx, x + 2, y, w - 4, 9, '#62945B');
  px(ctx, x + 4, y + 1, Math.max(6, w - 12), 4, '#7BB072');
  px(ctx, x + 6, y + 4, 2, 2, '#F7D97C');
  if (w > 20) px(ctx, x + w - 9, y + 5, 2, 2, '#F4B6C4');
}

function drawPatioUmbrella(ctx, x, y, stripeColor = '#C7871A') {
  px(ctx, x + 2, y + 18, 22, 6, 'rgba(30, 44, 32, 0.18)');
  px(ctx, x + 5, y + 12, 16, 8, '#9A673A');
  px(ctx, x + 11, y + 19, 4, 4, '#5C3B1E');
  px(ctx, x + 1, y + 2, 24, 10, '#FFFDF5');
  px(ctx, x + 4, y, 18, 3, stripeColor);
  px(ctx, x + 3, y + 2, 6, 10, stripeColor);
  px(ctx, x + 15, y + 2, 6, 10, stripeColor);
  px(ctx, x + 11, y - 1, 4, 2, '#6E4826');
}

function drawComingSoonEasel(ctx, x, y) {
  px(ctx, x + 3, y + 14, 16, 3, 'rgba(30,42,32,0.18)');
  px(ctx, x + 4, y + 10, 2, 6, '#6E4B2E');
  px(ctx, x + 16, y + 10, 2, 6, '#6E4B2E');
  px(ctx, x + 2, y, 18, 12, '#6E4B2E');
  px(ctx, x + 4, y + 2, 14, 8, '#EFE6D5');
  px(ctx, x + 6, y + 4, 10, 2, '#8F7E6A');
  px(ctx, x + 6, y + 7, 7, 2, '#B3A48F');
}

/**
 * Easter Egg 01 (双鸭山 — S1 Pier Contemplation Reflection):
 * Completely invisible at idle so the pond stays pristine. Only when the visitor stands quietly
 * on the south wooden viewing pier (~1.5s) does a serene, dark-wash 3-peak distant hill reflection
 * slowly emerge beneath the two swimming ducks, linger, and dissolve back into calm ripples.
 */
function drawPondMountainReflection(ctx, effTick, period = 'day', alpha = 0, rippleP = 0, reducedMotion = false) {
  if (alpha <= 0.01) return;
  const wave1 = reducedMotion ? 0 : Math.round(Math.sin(effTick * 0.025) * 0.9);
  const wave2 = reducedMotion ? 0 : Math.round(Math.cos(effTick * 0.02) * 0.9);

  const aMist = (period === 'night' ? 0.16 : period === 'dusk' ? 0.14 : 0.11) * alpha;
  const aRidge = (period === 'night' ? 0.26 : period === 'dusk' ? 0.20 : 0.16) * alpha;
  const aFade = (period === 'night' ? 0.11 : period === 'dusk' ? 0.09 : 0.08) * alpha;

  const rgb = period === 'night' ? '8, 18, 35' : period === 'dusk' ? '28, 46, 70' : '16, 68, 78';
  const mistCol = `rgba(${rgb}, ${aMist.toFixed(3)})`;
  const ridgeCol = `rgba(${rgb}, ${aRidge.toFixed(3)})`;
  const fadeCol = `rgba(${rgb}, ${aFade.toFixed(3)})`;

  // Subtle expanding calm water ripple as the reflection emerges or fades (omitted in reduced motion)
  if (!reducedMotion && rippleP > 0 && rippleP < 1) {
    const rw = Math.round(18 + rippleP * 68);
    const rh = Math.round(6 + rippleP * 20);
    const ra = Math.sin(rippleP * Math.PI) * 0.24;
    ctx.strokeStyle = period === 'night'
      ? `rgba(182, 224, 240, ${ra.toFixed(3)})`
      : `rgba(218, 248, 252, ${ra.toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(332 - rw / 2) + 0.5, Math.round(216 - rh / 2) + 0.5, rw, rh);
  }

  // Organic gently-sloped 3-peak distant hill silhouette (wide & low, natural asymmetry)
  px(ctx, 330 + wave1, 203, 5, 2, mistCol);
  px(ctx, 327 + wave2, 205, 11, 2, ridgeCol);
  px(ctx, 324 + wave1, 207, 17, 2, ridgeCol);
  px(ctx, 321 + wave2, 209, 23, 2, ridgeCol);
  px(ctx, 319 + wave1, 211, 27, 2, ridgeCol);

  px(ctx, 301 + wave2, 210, 7, 2, mistCol);
  px(ctx, 297 + wave1, 212, 14, 2, ridgeCol);
  px(ctx, 293 + wave2, 214, 21, 2, ridgeCol);

  px(ctx, 354 + wave1, 211, 8, 2, mistCol);
  px(ctx, 350 + wave2, 213, 15, 2, ridgeCol);
  px(ctx, 347 + wave1, 215, 21, 2, ridgeCol);

  px(ctx, 289 + wave1, 216, 83, 2, ridgeCol);
  px(ctx, 287 + wave2, 218, 87, 2, mistCol);
  px(ctx, 292 + wave1, 221, 34, 1, fadeCol);
  px(ctx, 332 + wave2, 221, 38, 1, fadeCol);
  px(ctx, 298 + wave2, 224, 26, 1, fadeCol);
  px(ctx, 334 + wave1, 224, 28, 1, fadeCol);
  px(ctx, 312 + wave1, 227, 36, 1, fadeCol);
}

/**
 * Easter Egg 05 (Tifosi 花园大奖赛):
 * West Flowerbed with 5 Racing Red (#D32426) flowers acting as starting gantry lights.
 */
function drawTifosiFlowerBed(ctx, tick, reducedMotion, isNear, gpState) {
  const bx = 266;
  const by = 396;
  const bw = 86;
  const bh = 28;
  // Wooden planter frame + rich garden soil
  px(ctx, bx, by, bw, bh, '#8D6644');
  strokePxRect(ctx, bx, by, bw, bh, '#5E4229', 1);
  px(ctx, bx + 2, by + 2, bw - 4, bh - 4, '#5E4734');

  // Subtle leaf rustle when player approaches (suppressed in reduced motion)
  const rustle = (isNear && !reducedMotion && !gpState.active) ? (Math.floor(tick / 10) % 2) : 0;

  // 5 Red Flowers aligned cleanly left-to-right
  const centers = [277, 293, 309, 325, 341];
  const fy = 409;

  centers.forEach((cx, idx) => {
    const lit = gpState.litCount > idx && !gpState.lightsOut;
    const leafShift = (idx % 2 === 0 ? rustle : -rustle);
    // Foliage leaves
    px(ctx, cx - 5 + leafShift, fy + 2, 10, 4, '#4C804A');
    px(ctx, cx - 3 + leafShift, fy + 4, 6, 3, '#639C5D');

    // Glowing starting-light halo when lit
    if (lit) {
      px(ctx, cx - 6, fy - 7, 12, 12, 'rgba(211, 36, 38, 0.36)');
      px(ctx, cx - 5, fy - 6, 10, 10, 'rgba(243, 196, 64, 0.28)');
    }

    // Flower petals (Racing Red #D32426; dim crimson when lights-out beat triggers)
    const petalColor = gpState.lightsOut
      ? '#6D2426'
      : (lit ? '#F02E30' : '#D32426');
    const rimColor = lit ? '#FF6B5E' : '#9E1A1C';
    px(ctx, cx - 4, fy - 4, 8, 6, rimColor);
    px(ctx, cx - 3, fy - 5, 6, 8, petalColor);
    px(ctx, cx - 4, fy - 3, 8, 4, petalColor);
    // Center stamen (bright Ivory #FFF8E2 + Canary #F3C440 when lit!)
    px(ctx, cx - 1, fy - 2, 2, 2, lit ? '#FFF8E2' : (gpState.lightsOut ? '#3A1A1A' : '#F3C440'));
  });
}

/**
 * Easter Egg 05: Petite Miniature Open-Wheel Pixel Formula 1 Car (~30x12 logical px)
 * Palette strictly per D4: Racing Red #D32426, Yellow #F3C440, Carbon Black #202525, Ivory White #FFF8E2.
 * Original micro white "W" sidepod mark; zero brand logos or sponsor decals; zero snail.
 */
function drawPixelF1Car(ctx, x, y, reducedMotion, tick) {
  const cx = Math.round(x);
  const cy = Math.round(y);
  // Subtle ground shadow
  px(ctx, cx - 14, cy + 5, 29, 2, 'rgba(20, 22, 24, 0.24)');

  // 4 Distinct Petite Open-Wheel Tires (Carbon Black #202525)
  const wf = reducedMotion ? 0 : (Math.floor(tick / 3) % 2);
  px(ctx, cx - 10, cy - 6, 5, 3, '#202525');
  px(ctx, cx - 9 + wf, cy - 5, 2, 1, '#4C5454');
  px(ctx, cx - 10, cy + 3, 5, 3, '#202525');
  px(ctx, cx - 9 + wf, cy + 5, 2, 1, '#4C5454');
  px(ctx, cx + 6, cy - 5, 4, 3, '#202525');
  px(ctx, cx + 7 + wf, cy - 4, 1, 1, '#4C5454');
  px(ctx, cx + 6, cy + 3, 4, 3, '#202525');
  px(ctx, cx + 7 + wf, cy + 4, 1, 1, '#4C5454');

  // Slim carbon suspension struts
  px(ctx, cx - 8, cy - 3, 1, 6, '#202525');
  px(ctx, cx + 8, cy - 2, 1, 5, '#202525');

  // Low wide Carbon Black Rear Wing (#202525) + Ivory endplates (#FFF8E2) + rain light
  px(ctx, cx - 15, cy - 4, 3, 9, '#202525');
  px(ctx, cx - 14, cy - 4, 2, 1, '#FFF8E2');
  px(ctx, cx - 14, cy + 4, 2, 1, '#FFF8E2');
  px(ctx, cx - 16, cy, 1, 1, '#F02E30');

  // Slim Racing Red Monocoque, Sidepods & Nose (#D32426)
  px(ctx, cx - 12, cy - 2, 18, 5, '#D32426');
  px(ctx, cx - 8, cy - 3, 11, 7, '#D32426');
  px(ctx, cx + 6, cy - 1, 8, 3, '#D32426');
  // Thin Ivory White racing trim (#FFF8E2)
  px(ctx, cx - 11, cy - 2, 10, 1, '#FFF8E2');
  px(ctx, cx + 6, cy, 6, 1, '#FFF8E2');

  // Micro white pixel "W" sidepod mark (#FFF8E2)
  px(ctx, cx - 6, cy + 1, 1, 3, '#FFF8E2');
  px(ctx, cx - 5, cy + 3, 1, 1, '#FFF8E2');
  px(ctx, cx - 4, cy + 1, 1, 2, '#FFF8E2');
  px(ctx, cx - 3, cy + 3, 1, 1, '#FFF8E2');
  px(ctx, cx - 2, cy + 1, 1, 3, '#FFF8E2');

  // Cockpit Halo (#202525) + Canary Yellow Helmet & Mirrors (#F3C440)
  px(ctx, cx - 1, cy - 1, 5, 3, '#202525');
  px(ctx, cx, cy - 1, 3, 2, '#F3C440');
  px(ctx, cx + 3, cy - 3, 2, 1, '#F3C440');
  px(ctx, cx + 3, cy + 3, 2, 1, '#F3C440');

  // Low Carbon Black Front Wing (#202525) + ivory tips
  px(ctx, cx + 13, cy - 4, 3, 9, '#202525');
  px(ctx, cx + 15, cy - 3, 1, 7, '#D32426');
  px(ctx, cx + 14, cy - 4, 1, 1, '#FFF8E2');
  px(ctx, cx + 14, cy + 4, 1, 1, '#FFF8E2');
}

function drawTifosiBanner(ctx, progress) {
  // Compact hand-drawn cheer placard (~84x15px, tucked neatly below the flowerbed)
  const cx = 309;
  const topY = 428;
  const text = 'FORZA FERRARI!';
  ctx.font = 'bold 7.5px ui-monospace, Menlo, monospace';
  const w = Math.max(82, Math.ceil(ctx.measureText(text).width) + 14);
  const fullH = 15;
  const scaleY = Math.max(0.2, Math.min(1, progress));
  const h = Math.max(4, Math.round(fullH * scaleY));
  const bx = Math.round(cx - w / 2);
  const by = Math.round(topY + (fullH - h) / 2);

  px(ctx, bx + 1, by + 1, w, h, 'rgba(20, 22, 24, 0.24)');
  px(ctx, bx, by, w, h, '#D32426');
  strokePxRect(ctx, bx, by, w, h, '#FFF8E2', 1);
  if (h >= 12) {
    px(ctx, bx + 2, by + 2, 1, 1, '#F3C440');
    px(ctx, bx + w - 3, by + 2, 1, 1, '#F3C440');
    px(ctx, bx + 2, by + h - 3, 1, 1, '#F3C440');
    px(ctx, bx + w - 3, by + h - 3, 1, 1, '#F3C440');
    ctx.fillStyle = '#FFF8E2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, by + Math.floor(h / 2) + 0.5);
  }
}

const SIGN_BOX_H = 29;
const SIGN_GAP = 6;

/**
 * Exact visual top Y pixel of each building directly beneath its centered floating sign,
 * so every sign hovers at an identical 12px gap above its building!
 */
function getBuildingVisualTop(b, isOpen) {
  if (b.id === 'language') return b.y + 1;
  if (b.id === 'ai-engineering') return b.y + 7;
  if (b.id === 'research') return b.y + 3;
  if (b.id === 'curiosity') return b.y + 1;
  if (b.id === 'creative') return b.y + 3;
  if (b.id === 'legal') return isOpen ? b.y - 4 : b.y + 4;
  if (b.id === 'life-os') return isOpen ? b.y - 4 : b.y + 2;
  return b.y + 3;
}

function drawCottageBuilding(ctx, b, tick, reducedMotion, period = 'day', isRegisteredOpen = false) {
  const { x, y, w, h, theme, id } = b;
  const isOpen = isRegisteredOpen;
  const effTick = reducedMotion ? 0 : tick;

  // Ground shadow
  px(ctx, x + 8, y + h - 3, w - 4, 12, 'rgba(32, 48, 34, 0.22)');

  // Walls & stone foundation
  px(ctx, x + 6, y + 34, w - 12, h - 34, theme.wall);
  px(ctx, x + 6, y + h - 10, w - 12, 10, '#C7BBA7');
  px(ctx, x + 6, y + 34, 4, h - 34, 'rgba(0,0,0,0.06)');
  px(ctx, x + w - 10, y + 34, 4, h - 34, 'rgba(0,0,0,0.06)');

  if (id === 'language') {
    px(ctx, x + 2, y + 18, w - 4, 20, theme.roof);
    px(ctx, x + 12, y + 8, w - 24, 13, theme.roofLight);
    px(ctx, x + 26, y + 2, w - 52, 8, '#ECAE57');
    px(ctx, x + 26, y + 1, w - 52, 2, '#FFF3D4');
    px(ctx, x + w - 34, y + 2, 12, 18, '#8E561B');
    const steamOff = Math.floor(effTick / 16) % 8;
    px(ctx, x + w - 30, y - 5 - steamOff, 5, 4, 'rgba(255,252,245,0.85)');
    px(ctx, x + w - 27, y - 13 - (steamOff % 5), 4, 3, 'rgba(255,252,245,0.55)');

    for (let ax = x + 10; ax < x + w - 12; ax += 12) {
      px(ctx, ax, y + 38, 6, 12, '#C7871A');
      px(ctx, ax + 6, y + 38, 6, 12, '#FFFDF6');
    }
    px(ctx, x + 10, y + 50, w - 20, 3, '#8F5D10');

    drawWindow(ctx, x + 16, y + 58, 34, 26, '#7A4F11', true, true, period);
    drawWindow(ctx, x + w - 50, y + 58, 34, 26, '#7A4F11', true, true, period);

    px(ctx, x + w / 2 - 16, y + 58, 32, 46, '#6E4510');
    px(ctx, x + w / 2 - 13, y + 61, 26, 22, '#FFE9A8');
    px(ctx, x + w / 2 - 13, y + 83, 26, 21, '#9E681E');
    px(ctx, x + w / 2 - 1, y + 61, 2, 43, '#6E4510');

    if (isOpen) {
      px(ctx, x + w / 2 - 20, y + h - 1, 40, 14, '#E8C58E');
      strokePxRect(ctx, x + w / 2 - 20, y + h - 1, 40, 14, '#9E681E', 1);
      px(ctx, x + w / 2 - 14, y + h + 3, 28, 6, '#F7E1B8');
    }
  } else if (id === 'ai-engineering') {
    px(ctx, x + 2, y + 14, w - 4, 24, theme.roof);
    px(ctx, x + 8, y + 7, w - 16, 10, theme.roofLight);
    px(ctx, x + 20, y + 12, 44, 14, period === 'night' ? '#9BE7FF' : '#7DD3FC');
    px(ctx, x + w / 2 - 4, y + 12, 8, 14, '#F2C94C');
    px(ctx, x + w - 64, y + 12, 44, 14, period === 'night' ? '#8EF5CA' : '#6EE7B7');
    drawWindow(ctx, x + 18, y + 48, 36, 26, '#263182', isOpen, false, period);
    drawWindow(ctx, x + w - 54, y + 48, 36, 26, '#263182', isOpen, false, period);
    px(ctx, x + w / 2 - 16, y + 54, 32, 44, '#212A6E');
    px(ctx, x + w / 2 - 13, y + 57, 26, 20, isOpen ? '#FFE9A8' : '#8CB6E8');
    px(ctx, x + w / 2 - 13, y + 77, 26, 21, '#3B4CCA');
  } else if (id === 'curiosity') {
    px(ctx, x + 4, y + 24, w - 8, 14, theme.roof);
    px(ctx, x + 16, y + 6, 52, 22, '#247A84');
    px(ctx, x + 24, y + 1, 36, 10, '#4CA3AC');
    px(ctx, x + 40, y + 4, 5, 20, '#124248');
    px(ctx, x + w - 40, y + 12, 16, 16, '#D4A034');
    px(ctx, x + w - 36, y + 16, 8, 8, theme.roof);
    drawWindow(ctx, x + 18, y + 48, 28, 22, '#124248', false, false, period);
    drawWindow(ctx, x + w - 46, y + 48, 28, 22, '#124248', false, false, period);
    px(ctx, x + w / 2 - 12, y + 52, 24, 38, '#124248');
    px(ctx, x + w / 2 - 9, y + 55, 18, 35, '#2B7D86');
  } else if (id === 'creative') {
    for (let i = 0; i < 3; i++) {
      const sx = x + 6 + i * 46;
      px(ctx, sx, y + 16, 46, 20, theme.roof);
      px(ctx, sx + 4, y + 8, 36, 10, theme.roofLight);
      px(ctx, sx + 32, y + 10, 10, 22, period === 'night' ? '#F5D993' : '#D7EBFB');
    }
    // North glass conservatory entrance step meeting the south garden road seamlessly
    px(ctx, x + w / 2 - 18, y + 3, 36, 12, '#463775');
    px(ctx, x + w / 2 - 14, y + 6, 28, 7, period === 'night' ? '#E8C57B' : '#CFE6F7');
    // South conservatory glass facade (3 neat windows, no backward south door!)
    drawWindow(ctx, x + 16, y + 48, 32, 26, '#463775', false, true, period);
    drawWindow(ctx, x + 56, y + 46, 40, 28, '#463775', false, true, period);
    drawWindow(ctx, x + w - 48, y + 48, 32, 26, '#463775', false, true, period);
  } else if (id === 'life-os') {
    // Daily Post: Pitched slate village roof + corner clocktower + north entrance when open
    px(ctx, x + 4, y + 22, w - 8, 16, theme.roof);
    px(ctx, x + 14, y + 12, w - 58, 12, theme.roofLight);
    px(ctx, x + 26, y + 5, w - 82, 9, '#7EA4B2');
    px(ctx, x + w - 42, y + 2, 32, 34, '#2A3F48');
    px(ctx, x + w - 39, y + 5, 26, 28, theme.roofLight);
    px(ctx, x + w - 34, y + 10, 16, 16, '#FAF6EA');
    px(ctx, x + w - 27, y + 13, 2, 6, '#1E242B');
    px(ctx, x + w - 26, y + 17, 5, 2, '#C25E4A');

    // Clear North Entry Awning & Warm Glowing Threshold on the north side when open!
    if (isOpen) {
      px(ctx, x + w / 2 - 22, y - 4, 44, 13, '#C7DCE3');
      strokePxRect(ctx, x + w / 2 - 22, y - 4, 44, 13, '#2A4E5C', 1.5);
      px(ctx, x + w / 2 - 16, y - 1, 32, 7, '#FFF4C7');
      px(ctx, x + w / 2 - 18, y + 9, 36, 13, '#244A40');
      px(ctx, x + w / 2 - 14, y + 12, 28, 7, '#FFE8A0');
      px(ctx, x + w / 2 - 2, y + 10, 4, 3, '#E8C56C');
      // Charming red garden postbox right beside north entrance
      px(ctx, x + w / 2 - 34, y - 1, 8, 12, '#B84A39');
      px(ctx, x + w / 2 - 33, y + 2, 6, 2, '#FFFDF5');
    }

    // South facade: tidy lit windows (no misleading south entrance)
    drawWindow(ctx, x + 16, y + 48, 34, 24, '#293E47', isOpen, false, period);
    drawWindow(ctx, x + 60, y + 48, 34, 24, '#293E47', isOpen, false, period);
    drawWindow(ctx, x + 104, y + 48, 28, 24, '#293E47', isOpen, false, period);
  } else if (id === 'legal') {
    // Moot Court: Dignified north portico steps & warm archway matching its north entry!
    px(ctx, x + 2, y + 24, w - 4, 14, theme.roof);
    px(ctx, x + 16, y + 13, w - 32, 13, theme.roofLight);
    px(ctx, x + 36, y + 4, w - 72, 10, '#DE8470');

    if (isOpen) {
      // North stone steps + warm arched portico entry right on the north face!
      px(ctx, x + w / 2 - 23, y - 4, 46, 13, '#E8C5B8');
      strokePxRect(ctx, x + w / 2 - 23, y - 4, 46, 13, '#8F3E30', 1.5);
      px(ctx, x + w / 2 - 17, y - 1, 34, 7, '#FFF2C2');
      px(ctx, x + w / 2 - 20, y + 9, 40, 13, '#6A2F23');
      px(ctx, x + w / 2 - 15, y + 12, 30, 7, '#FFE7A0');
      px(ctx, x + w / 2 - 4, y + 7, 8, 4, '#E2B857');
    }

    // Dignified classical columns & tall courtroom windows on south facade (no misleading south door)
    [x + 14, x + 42, x + w - 50, x + w - 22].forEach((cx) => {
      px(ctx, cx, y + 38, 8, h - 46, '#E4D7CC');
      px(ctx, cx + 2, y + 38, 2, h - 46, '#FFFBF8');
    });
    drawWindow(ctx, x + 56, y + 48, 40, 30, '#6A2F23', isOpen, false, period);
  } else {
    px(ctx, x + 2, y + 18, w - 4, 20, theme.roof);
    px(ctx, x + 12, y + 9, w - 24, 12, theme.roofLight);
    px(ctx, x + 26, y + 3, w - 52, 8, '#C88964');
    drawWindow(ctx, x + 16, y + 48, 32, 24, '#6B4028', false, true, period);
    drawWindow(ctx, x + w - 48, y + 48, 32, 24, '#6B4028', false, true, period);
    px(ctx, x + w / 2 - 13, y + 52, 26, 42, '#6B4028');
    px(ctx, x + w / 2 - 10, y + 55, 20, 39, '#8E583A');
  }

  if (!isOpen) {
    const easelX = x + w - 26;
    const easelY = b.door.y > y + h / 2 ? y + h - 4 : y - 10;
    drawComingSoonEasel(ctx, easelX, easelY);
  }
}

function drawEstateLandscape(ctx, tick, reducedMotion, period, isNearTifosi, gpState, pondState) {
  const effTick = reducedMotion ? 0 : tick;

  // Lush sunlit countryside grass base
  px(ctx, 0, 0, 960, 640, '#CFE1BE');
  px(ctx, 40, 40, 260, 200, '#C5D9B3');
  px(ctx, 640, 40, 280, 210, '#D7E6C9');
  px(ctx, 488, 224, 276, 214, '#DFECD1');
  px(ctx, 320, 430, 280, 180, '#C8DBB6');

  for (let gx = 16; gx < 944; gx += 32) {
    for (let gy = 16; gy < 624; gy += 32) {
      const h = (gx * 13 + gy * 29) % 19;
      if (h < 6) {
        px(ctx, gx + h * 2, gy + 8, 3, 2, '#B6CB9F');
        px(ctx, gx + h * 2 + 1, gy + 6, 2, 2, '#E2EED6');
      } else if (h === 12) {
        px(ctx, gx + 10, gy + 14, 2, 2, '#FFFDF5');
      }
    }
  }

  // Outer garden stone wall border
  px(ctx, 0, 0, 960, 10, '#A5B994');
  px(ctx, 0, 630, 960, 10, '#A5B994');
  px(ctx, 0, 0, 10, 640, '#A5B994');
  px(ctx, 950, 0, 10, 640, '#A5B994');

  // Unified 2-pass cobblestone path network:
  // 3 straight vertical avenues (West, Center, East) + 2 straight horizontal promenades + Central Courtyard.
  // Every road extends flush under every building's roofline/doorway with zero grass gaps or awkward jogs!
  const pathSegments = [
    // Central Flagstone Courtyard (x=412..534, y=290..392)
    { x: 412, y: 290, w: 122, h: 102 },
    // Center Vertical Axis -> Hilltop Dome (y=156) through Courtyard to Wisteria Conservatory (y=466)
    { x: 444, y: 156, w: 36, h: 140 },
    { x: 444, y: 386, w: 36, h: 80 },
    // West Vertical Avenue -> Woodland Cottage (y=186) straight down to Moot Court (y=448)
    { x: 152, y: 186, w: 36, h: 262 },
    // West Horizontal Lane (F1 track!) connecting West Avenue flush into Central Courtyard
    { x: 152, y: 322, w: 266, h: 36 },
    // East Promenade -> straight from Central Courtyard past Language Café welcome mat to East Avenue
    { x: 528, y: 356, w: 278, h: 36 },
    // East Vertical Avenue -> Blind-Test Studio (y=186) straight down to Daily Post (y=456)
    { x: 770, y: 186, w: 36, h: 270 }
  ];

  // Pass 1: Unified outer stone curbing
  pathSegments.forEach((seg) => {
    px(ctx, seg.x - 3, seg.y - 3, seg.w + 6, seg.h + 6, '#C4B699');
  });
  // Pass 2: Seamless inner flagstone fill + globally aligned cobblestone pattern
  pathSegments.forEach((seg) => {
    px(ctx, seg.x, seg.y, seg.w, seg.h, '#ECE2CB');
    const startX = Math.ceil((seg.x + 3) / 14) * 14;
    const startY = Math.ceil((seg.y + 3) / 12) * 12;
    for (let sx = startX; sx <= seg.x + seg.w - 9; sx += 14) {
      for (let sy = startY; sy <= seg.y + seg.h - 7; sy += 12) {
        px(ctx, sx, sy, 6, 4, '#E0D5BC');
      }
    }
  });

  // Central Flagstone Courtyard inner border inset
  px(ctx, 424, 302, 98, 78, '#E4D9BF');
  strokePxRect(ctx, 424, 302, 98, 78, '#C9BC9F', 1);

  // Cozy wooden café outdoor patio tucked neatly along the Café's east flank (clear of wall x=700 & roads!)
  px(ctx, 702, 274, 58, 78, '#A27247');
  for (let py = 276; py < 350; py += 6) {
    px(ctx, 704, py, 54, 4, '#C59362');
  }
  strokePxRect(ctx, 702, 274, 58, 78, '#734E2E', 1.5);

  // Shimmering Duck Pond (248..406, clean grass margin before Central Courtyard x=412!)
  px(ctx, 248, 176, 158, 118, '#BCB49B');
  px(ctx, 252, 180, 150, 110, period === 'night' ? '#1C3F56' : '#2C7A86');
  px(ctx, 256, 184, 142, 102, period === 'night' ? '#254F6B' : '#3A929E');
  px(ctx, 264, 192, 126, 86, period === 'night' ? '#2F6282' : '#4FA6B2');
  if (period === 'night') {
    px(ctx, 366, 198, 12, 10, 'rgba(255, 245, 196, 0.35)');
    px(ctx, 368, 200, 8, 6, 'rgba(255, 250, 220, 0.55)');
  } else if (period === 'dusk') {
    px(ctx, 286, 200, 56, 8, 'rgba(255, 196, 138, 0.28)');
  }

  // Easter Egg 01 (双鸭山 — S1): Serene 3-peak reflection appears ONLY after quiet pause on wooden pier!
  drawPondMountainReflection(ctx, effTick, period, pondState.alpha, pondState.rippleP, reducedMotion);

  // Pond reeds along northwest bank
  for (let rx = 262; rx <= 284; rx += 6) {
    px(ctx, rx, 182, 2, 10, '#4E7D4A');
    px(ctx, rx, 180, 2, 3, '#7C5A38');
  }
  // Lily pads & blossoms
  px(ctx, 276, 206, 12, 8, '#5E9864');
  px(ctx, 280, 208, 4, 3, '#F8D4E0');
  px(ctx, 364, 250, 14, 9, '#5E9864');
  px(ctx, 368, 252, 4, 3, '#FFF8D6');
  px(ctx, 352, 210, 10, 7, '#5E9864');
  // Animated water shimmers
  const shimmer = Math.floor(effTick / 16) % 8;
  px(ctx, 294 + shimmer, 214, 18, 2, '#9EE0E8');
  px(ctx, 322 - shimmer, 244, 22, 2, '#9EE0E8');
  // Two gently gliding pixel ducks (paths preserved verbatim!)
  const duckX = 308 + Math.round(Math.sin(effTick * 0.03) * 18);
  px(ctx, duckX, 228, 8, 5, '#FFFDF5');
  px(ctx, duckX + 6, 225, 4, 4, '#FFFDF5');
  px(ctx, duckX + 10, 226, 3, 2, '#E89B2D');
  const duck2X = 340 - Math.round(Math.cos(effTick * 0.025) * 12);
  px(ctx, duck2X, 254, 7, 4, '#FFFDF5');
  px(ctx, duck2X - 3, 252, 3, 3, '#FFFDF5');
  px(ctx, duck2X - 5, 253, 2, 2, '#E89B2D');

  // Wooden viewing pier on south bank of pond
  px(ctx, 314, 278, 28, 24, '#8E6240');
  for (let py = 280; py < 300; py += 5) {
    px(ctx, 316, py, 24, 3, '#B7855B');
  }

  // Garden Flowerbeds (West flowerbed upgraded to Easter Egg 05 Tifosi 5-Red-Flower bed!)
  drawFlowerBed(ctx, 540, 412, 74, 26, ['#F4C95D', '#E88DA4', '#FFFDF5']);
  drawTifosiFlowerBed(ctx, tick, reducedMotion, isNearTifosi, gpState);
  drawFlowerBed(ctx, 558, 162, 68, 24, ['#85B3E6', '#FFFDF5', '#F4C95D']);

  drawHedgeBush(ctx, 504, 272, 28);
  drawHedgeBush(ctx, 504, 404, 26);
  drawHedgeBush(ctx, 384, 296, 22);
  drawHedgeBush(ctx, 384, 376, 22);
  // Symmetrical courtyard benches cleanly flanking the central wooden signpost (zero overlap!)
  drawGardenBench(ctx, 416, 304);
  drawGardenBench(ctx, 494, 304);
  drawFenceSegment(ctx, 502, 252, true, 36);
  drawFenceSegment(ctx, 252, 488, true, 72);

  // Café Patio Umbrella Tables neatly staggered on upper east terrace (leaving front clear for greeter!)
  drawPatioUmbrella(ctx, 706, 278, '#C7871A');
  drawPatioUmbrella(ctx, 732, 294, '#23704D');

  // Central Wooden Signpost + quiet dark-green Contact Postbox cleanly clear of the right bench!
  px(ctx, 468, 318, 10, 4, 'rgba(30,42,34,0.22)');
  px(ctx, 471, 296, 4, 24, '#7B5436');
  px(ctx, 456, 288, 34, 12, '#B68456');
  strokePxRect(ctx, 456, 288, 34, 12, '#69472B');
  px(ctx, 460, 292, 22, 2, '#FFFDF5');
  px(ctx, 460, 296, 16, 2, '#F2D08B');
  drawContactPostbox(ctx, 526, 296, period);

  // Warm iron lanterns cleanly placed at courtyard & path corners (zero overlap with benches/flowerbeds!)
  drawGardenLantern(ctx, 522, 330, effTick, reducedMotion);
  drawGardenLantern(ctx, 624, 396, effTick, reducedMotion);
  drawGardenLantern(ctx, 416, 370, effTick, reducedMotion);
  drawGardenLantern(ctx, 430, 270, effTick, reducedMotion);
}

function drawEstateAtmosphere(ctx, estateData, tick, state, registeredSet) {
  const period = state.timePeriod || 'day';
  if (period === 'day') return;
  const effTick = state.reducedMotion ? 0 : tick;

  if (period === 'dusk') {
    ctx.fillStyle = 'rgba(218, 118, 58, 0.14)';
    ctx.fillRect(0, 0, 960, 640);
  } else {
    ctx.fillStyle = 'rgba(14, 24, 52, 0.42)';
    ctx.fillRect(0, 0, 960, 640);
  }

  const drawGlow = (gx, gy, r, innerColor, outerColor) => {
    const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, r);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(1, outerColor);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(gx, gy, r, 0, Math.PI * 2);
    ctx.fill();
  };

  const lanternAlpha = period === 'night' ? 0.36 : 0.18;
  [[527, 334], [629, 400], [421, 374], [435, 274]].forEach(([lx, ly]) => {
    drawGlow(lx, ly, period === 'night' ? 54 : 36, `rgba(255, 224, 128, ${lanternAlpha})`, 'rgba(255, 224, 128, 0)');
  });

  estateData.buildings.forEach((b) => {
    const isOpen = b.access.status === 'open' && registeredSet.has(b.id);
    const northEntry = b.door.y < b.y + b.h / 2;
    const cx = b.x + b.w / 2;
    const cy = northEntry ? b.y + 10 : b.y + b.h - 24;
    if (isOpen) {
      const col = period === 'night' ? 'rgba(255, 218, 122, 0.36)' : 'rgba(255, 218, 122, 0.16)';
      drawGlow(cx, cy, period === 'night' ? 88 : 54, col, 'rgba(255, 218, 122, 0)');
    } else if (period === 'night') {
      drawGlow(cx, b.y + b.h - 28, 52, 'rgba(255, 214, 132, 0.18)', 'rgba(255, 214, 132, 0)');
    }
  });

  if (period === 'night') {
    const fireflies = [
      [284, 198], [362, 232], [326, 268], [556, 424], [612, 174], [292, 408], [730, 382], [430, 336]
    ];
    fireflies.forEach(([fx, fy], idx) => {
      const driftX = Math.round(Math.sin(effTick * 0.03 + idx * 1.7) * 8);
      const driftY = Math.round(Math.cos(effTick * 0.025 + idx * 2.1) * 6);
      const pulse = 0.45 + 0.55 * Math.abs(Math.sin(effTick * 0.05 + idx));
      ctx.fillStyle = `rgba(255, 246, 165, ${pulse.toFixed(2)})`;
      ctx.fillRect(fx + driftX, fy + driftY, 3, 3);
    });
  }
}

const ESTATE_TREES = [
  { x: 24, y: 22, v: 'pine' },
  { x: 64, y: 18, v: 'oak' },
  { x: 256, y: 30, v: 'oak' },
  { x: 320, y: 24, v: 'pine' },
  { x: 562, y: 26, v: 'apple' },
  { x: 622, y: 40, v: 'oak' },
  { x: 882, y: 38, v: 'pine' },
  { x: 896, y: 122, v: 'oak' },
  { x: 24, y: 196, v: 'oak' },
  { x: 46, y: 280, v: 'pine' },
  { x: 212, y: 222, v: 'willow' },
  { x: 486, y: 186, v: 'willow' },
  { x: 838, y: 262, v: 'apple' },
  { x: 888, y: 284, v: 'oak' },
  { x: 26, y: 506, v: 'oak' },
  { x: 278, y: 536, v: 'pine' },
  { x: 568, y: 530, v: 'oak' },
  { x: 642, y: 554, v: 'apple' },
  { x: 894, y: 514, v: 'pine' }
];

export function createEstateScene({
  estateData,
  registeredIds = ['language', 'legal', 'life-os'],
  onEnterBuilding,
  onInspectSignpost,
  onInspectContact
}) {
  const { width, height, spawn } = estateData.world;
  const registeredSet = new Set(registeredIds);

  // Easter Egg 05 (Tifosi Garden GP) state — strictly 1 active run at a time, zero side-effects
  // Triggered silently ONLY by: (1) pausing ~1.5s beside the 5 red flowers (T1),
  // or (2) blind-typing 'forza' or 'f1' anywhere in the Garden (T3). Clicking does NOT trigger.
  const gp = {
    active: false,
    elapsed: 0,
    duration: 5.05,
    litCount: 0,
    lightsOut: false,
    carVisible: false,
    carX: 148,
    carY: 338,
    flagUp: false,
    bannerProgress: 0,
    petals: [],
    dwellTime: 0,
    dwellArmed: true,
    nearFlowers: false
  };

  // Easter Egg 01 (双鸭山 — S1): Pond mountain reflection emerges quietly after standing ~1.5s on the wooden pier
  const pond = {
    dwellTime: 0,
    dwellArmed: true,
    active: false,
    elapsed: 0,
    duration: 9.2,
    alpha: 0,
    rippleP: 0
  };

  let secretBuf = '';
  let lastSecretTs = 0;

  function startPondReflection() {
    if (pond.active) return;
    pond.active = true;
    pond.elapsed = 0;
    pond.alpha = 0;
    pond.rippleP = 0;
  }

  function startGardenGp() {
    if (gp.active) return; // Guard: only 1 car on track at a time!
    gp.active = true;
    gp.elapsed = 0;
    gp.litCount = 1;
    gp.lightsOut = false;
    gp.carVisible = false;
    gp.carX = 148;
    gp.carY = 338;
    gp.flagUp = false;
    gp.bannerProgress = 0;
    gp.petals = [];
    gp.dwellTime = 0;
    gp.dwellArmed = false;
  }

  function resetGardenGp() {
    gp.active = false;
    gp.elapsed = 0;
    gp.litCount = 0;
    gp.lightsOut = false;
    gp.carVisible = false;
    gp.flagUp = false;
    gp.bannerProgress = 0;
    gp.petals = [];
  }

  const solids = [
    { x: 250, y: 178, w: 154, h: 112 } // Duck pond (clean grass margin before Courtyard!)
  ];

  const triggerZones = [];

  estateData.buildings.forEach((b) => {
    const northEntry = b.door.y < b.y + b.h / 2;
    const isRegisteredOpen = b.access.status === 'open' && registeredSet.has(b.id);
    if (isRegisteredOpen) {
      solids.push({ x: b.x + 8, y: b.y + 24, w: b.w - 16, h: b.h - 32 });
      triggerZones.push({
        id: `enter-${b.id}`,
        x: b.x + b.w / 2 - 24,
        y: northEntry ? b.y - 12 : b.y + b.h - 8,
        w: 48,
        h: northEntry ? 30 : 22,
        onTrigger: () => onEnterBuilding(b)
      });
    } else {
      solids.push({ x: b.x + 8, y: b.y + 24, w: b.w - 16, h: b.h - 26 });
    }
  });

  // Only explicitly registered open buildings are interactive; unopened/unregistered stay silent.
  const interactables = estateData.buildings
    .filter((b) => b.access.status === 'open' && registeredSet.has(b.id))
    .map((b) => {
      const northEntry = b.door.y < b.y + b.h / 2;
      const topY = getBuildingVisualTop(b, true);
      const signTopY = Math.round(topY - SIGN_BOX_H - SIGN_GAP);
      // hitRect uniformly covers the floating sign directly above the roof + full building + welcome mat!
      const hitRect = {
        x: b.x - 2,
        y: signTopY - 4,
        w: b.w + 4,
        h: (b.y + b.h + 16) - (signTopY - 4)
      };
      return {
        id: `building-${b.id}`,
        building: b,
        x: b.door.x,
        y: b.door.y,
        interactX: b.x + b.w / 2,
        interactY: northEntry ? b.y - 4 : b.y + b.h + 4,
        promptX: b.x + b.w / 2,
        promptY: signTopY - 6,
        radius: 56,
        hitRect,
        promptLabel: (lang) => (lang === 'zh' ? `进入 · ${t(b.name, lang)}` : `Enter · ${t(b.name, lang)}`),
        onInteract: () => onEnterBuilding(b)
      };
    });

  // Independent non-overlapping hitRects for central wooden signpost & dark-green contact postbox!
  (estateData.signposts || []).forEach((sp) => {
    interactables.push({
      id: sp.id,
      x: sp.x,
      y: sp.y,
      interactX: sp.x,
      interactY: sp.y + 34,
      promptX: sp.x,
      promptY: sp.y - 14,
      radius: 44,
      hitRect: { x: sp.x - 20, y: sp.y - 14, w: 40, h: 40 },
      promptLabel: (lang) => (lang === 'zh' ? 'E / 点击读花园路牌' : 'E / Read Signpost'),
      onInteract: () => onInspectSignpost(sp)
    });
  });

  interactables.push({
    id: 'contact-postbox',
    x: 533,
    y: 306,
    interactX: 526,
    interactY: 334,
    promptX: 533,
    promptY: 288,
    radius: 44,
    hitRect: { x: 524, y: 292, w: 18, h: 32 },
    promptLabel: (lang) => (lang === 'zh' ? 'E / 点击 · 联系邮箱与 GitHub' : 'E / Contact & GitHub'),
    onInteract: () => {
      if (onInspectContact) onInspectContact();
    }
  });

  // Outdoor Café greeter standing clearly in front of east terrace (y=364 > Café y+h=362 so zero clipping!)
  const outdoorGreeter = {
    x: 730,
    y: 364,
    palette: { H: '#704F2F', S: '#F4CCA8', E: '#1E242B', C: '#C7871A', B: '#FFFDF6', P: '#334155', D: '#1E242B' }
  };

  return {
    id: 'estate',
    width,
    height,
    spawn,
    fitRoom: false,
    characterScale: 2,
    backdropColor: '#9FB68B',
    getBackdropColor(state) {
      if (state.timePeriod === 'night') return '#233146';
      if (state.timePeriod === 'dusk') return '#9B937A';
      return '#9FB68B';
    },
    solids,
    triggerZones,
    interactables,
    handleSecretKey(key) {
      if (!/^[a-z0-9]$/.test(key)) return false;
      const now = performance.now();
      if (now - lastSecretTs > 3200) secretBuf = '';
      lastSecretTs = now;
      // Consume the final 'a' of 'forza' so typing it does not nudge the character left!
      if (secretBuf.endsWith('forz') && key === 'a') {
        secretBuf = '';
        startGardenGp();
        return true;
      }
      secretBuf = (secretBuf + key).slice(-8);
      if (secretBuf.endsWith('f1')) {
        secretBuf = '';
        startGardenGp();
        return true;
      }
      return false;
    },
    isShowcasePlaying() {
      return gp.active;
    },
    getPlayerDrawExtras(tick, state) {
      if (!gp.active || !gp.flagUp) return null;
      return {
        facing: 'up',
        holding: 'w-flag',
        flagWave: state.reducedMotion ? 0 : ((Math.floor(tick / 6) % 2 === 0) ? -1 : 1)
      };
    },
    update(dt, tick, player, state) {
      // --- S1 (双鸭山): Quiet dwell on the south wooden pier reveals misty pond mountain reflection ---
      const onPier = player.x >= 306 && player.x <= 350 && player.y >= 290 && player.y <= 318;
      if (onPier && !player.moving) {
        if (pond.dwellArmed && !pond.active) {
          pond.dwellTime += dt;
          if (pond.dwellTime >= 1.5) {
            pond.dwellArmed = false;
            pond.dwellTime = 0;
            startPondReflection();
          }
        }
      } else {
        pond.dwellTime = 0;
        if (!onPier) pond.dwellArmed = true;
      }

      if (pond.active) {
        pond.elapsed += dt;
        const pe = pond.elapsed;
        if (pe < 1.8) {
          pond.alpha = pe / 1.8;
          pond.rippleP = pe / 1.8;
        } else if (pe < 7.0) {
          pond.alpha = 1;
          pond.rippleP = 0;
        } else if (pe < pond.duration) {
          const outP = (pe - 7.0) / (pond.duration - 7.0);
          pond.alpha = Math.max(0, 1 - outP);
          pond.rippleP = outP;
        } else {
          pond.active = false;
          pond.elapsed = 0;
          pond.alpha = 0;
          pond.rippleP = 0;
        }
      }

      // --- T1 (Tifosi Grandstand Dwell): Standing quietly beside the 5 red flowers (~1.5s) starts the lights ---
      const nearFlowers = player.x >= 258 && player.x <= 360 && player.y >= 364 && player.y <= 436;
      gp.nearFlowers = nearFlowers;
      if (nearFlowers && !player.moving && !gp.active) {
        if (gp.dwellArmed) {
          gp.dwellTime += dt;
          if (gp.dwellTime >= 1.5) {
            startGardenGp();
          }
        }
      } else {
        gp.dwellTime = 0;
        if (!nearFlowers) gp.dwellArmed = true;
      }

      if (!gp.active) return;
      gp.elapsed += dt;
      const e = gp.elapsed;

      if (state.reducedMotion) {
        // Static 4-beat storyboard (no fast motion, no rapid flicker, zero side effects)
        if (e < 1.25) {
          gp.litCount = 5;
          gp.lightsOut = false;
          gp.carVisible = false;
          gp.flagUp = false;
          gp.bannerProgress = 0;
        } else if (e < 2.25) {
          gp.litCount = 5;
          gp.lightsOut = true;
          gp.carVisible = false;
          gp.flagUp = false;
          gp.bannerProgress = 0;
        } else if (e < 3.65) {
          gp.litCount = 5;
          gp.lightsOut = true;
          gp.carVisible = true;
          gp.carX = 309;
          gp.carY = 338;
          gp.flagUp = true;
          gp.bannerProgress = 0;
        } else if (e < gp.duration) {
          gp.litCount = 5;
          gp.lightsOut = true;
          gp.carVisible = true;
          gp.carX = 342;
          gp.carY = 338;
          gp.flagUp = true;
          gp.bannerProgress = 1;
        } else {
          resetGardenGp();
        }
        return;
      }

      // Full animated ~5s sequence:
      // 0.00–1.75: 5 red flowers light left-to-right (0.35s each)
      // 1.75–2.25: Hold all 5 lit
      // 2.25–2.40: Lights out simultaneously!
      // 2.35–3.85: Red open-wheel F1 car rockets along west stone lane (x=148 -> 472), kicking petals
      // 2.55–4.85: Player waves crimson W flag beside the lane (camera stays put!)
      // 3.55–4.95: Hand-drawn "FORZA FERRARI!" cheer banner flips up & folds cleanly away
      if (e < 1.75) {
        gp.litCount = Math.min(5, Math.floor(e / 0.35) + 1);
        gp.lightsOut = false;
      } else if (e < 2.25) {
        gp.litCount = 5;
        gp.lightsOut = false;
      } else {
        gp.litCount = 5;
        gp.lightsOut = true;
      }

      if (e >= 2.35 && e <= 3.85) {
        const p = (e - 2.35) / 1.5;
        const eased = p < 0.25 ? (p * p * 4 * 0.25) : (0.0625 + (p - 0.25) * 1.25);
        gp.carVisible = true;
        gp.carX = 148 + Math.min(1, eased) * 324;
        // Subtle corner chicane dip right around the west bend
        gp.carY = 338 + Math.round(Math.sin(p * Math.PI * 1.4) * 3);
        if (Math.floor(tick) % 3 === 0 && gp.petals.length < 12) {
          gp.petals.push({
            x: gp.carX - 16,
            y: gp.carY + ((gp.petals.length % 3) - 1) * 3,
            vx: -24 - (gp.petals.length % 4) * 8,
            vy: -12 + (gp.petals.length % 5) * 5,
            life: 0.65,
            color: gp.petals.length % 3 === 0 ? '#F3C440' : '#D32426'
          });
        }
      } else {
        gp.carVisible = false;
      }

      gp.petals = gp.petals
        .map((pt) => ({
          ...pt,
          x: pt.x + pt.vx * dt,
          y: pt.y + pt.vy * dt,
          life: pt.life - dt
        }))
        .filter((pt) => pt.life > 0);

      gp.flagUp = e >= 2.55 && e <= 4.85;

      if (e >= 3.55 && e <= 4.95) {
        if (e < 3.8) gp.bannerProgress = (e - 3.55) / 0.25;
        else if (e > 4.65) gp.bannerProgress = Math.max(0, (4.95 - e) / 0.3);
        else gp.bannerProgress = 1;
      } else {
        gp.bannerProgress = 0;
      }

      if (e >= gp.duration) {
        resetGardenGp();
      }
    },
    renderBackground(ctx, tick, state) {
      drawEstateLandscape(ctx, tick, state.reducedMotion, state.timePeriod || 'day', gp.nearFlowers, gp, pond);
    },
    collectDrawables(drawables, tick, state) {
      const period = state.timePeriod || 'day';
      estateData.buildings.forEach((b) => {
        const isRegisteredOpen = b.access.status === 'open' && registeredSet.has(b.id);
        drawables.push({
          y: b.y + b.h,
          draw: (c) => drawCottageBuilding(c, b, tick, state.reducedMotion, period, isRegisteredOpen)
        });
      });

      ESTATE_TREES.forEach((tr) => {
        drawables.push({
          y: tr.y + 34,
          draw: (c) => drawOakTree(c, tr.x, tr.y, tr.v)
        });
      });

      drawables.push({
        y: outdoorGreeter.y,
        draw: (c) => drawCharacter(c, outdoorGreeter.x, outdoorGreeter.y, {
          facing: 'left',
          frame: state.reducedMotion ? 0 : Math.floor(tick / 28) % 2,
          moving: false,
          palette: outdoorGreeter.palette,
          scale: 2,
          holding: 'cup',
          nameTag: state.lang === 'zh' ? '欢迎光临' : 'Welcome!'
        })
      });

      // Racing car & petals depth-sorted cleanly on the stone lane!
      if (gp.active && (gp.carVisible || gp.petals.length > 0)) {
        drawables.push({
          y: gp.carY + 4,
          draw: (c) => {
            gp.petals.forEach((pt) => {
              px(c, pt.x, pt.y, 2, 1.5, pt.color);
            });
            if (gp.carVisible) {
              drawPixelF1Car(c, gp.carX, gp.carY, state.reducedMotion, tick);
            }
          }
        });
      }
    },
    renderOverlay(ctx, tick, state, nearest) {
      drawEstateAtmosphere(ctx, estateData, tick, state, registeredSet);
      const lang = state.lang;
      const effTick = state.reducedMotion ? 0 : tick;

      // Render Tifosi cheer banner ABOVE night wash so it stays crisp and readable
      if (gp.active && gp.bannerProgress > 0.05) {
        drawTifosiBanner(ctx, gp.bannerProgress);
      }

      estateData.buildings.forEach((b) => {
        const isOpen = b.access.status === 'open' && registeredSet.has(b.id);
        const isNear = nearest && nearest.id === `building-${b.id}`;
        const cx = b.x + b.w / 2;
        const nameText = t(b.name, lang);
        const badgeText = isOpen ? 'OPEN' : 'Coming Soon';

        ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        const nameW = Math.ceil(ctx.measureText(nameText).width);
        ctx.font = 'bold 8.5px ui-monospace, Menlo, monospace';
        const badgeW = Math.ceil(ctx.measureText(badgeText).width);

        const boxW = Math.max(nameW, badgeW) + 18;
        const boxH = SIGN_BOX_H;
        const bx = Math.round(cx - boxW / 2);
        // Every building's sign floats directly above its exact visual rooftop with an identical 12px gap!
        const visualTop = getBuildingVisualTop(b, isOpen);
        const by = Math.round(visualTop - boxH - SIGN_GAP);

        px(ctx, bx + 2, by + 2, boxW, boxH, 'rgba(24, 30, 24, 0.22)');
        px(ctx, bx, by, boxW, boxH, isOpen ? '#FFFDF7' : 'rgba(250, 246, 238, 0.92)');
        strokePxRect(ctx, bx, by, boxW, boxH, isNear ? '#F2C14E' : (isOpen ? b.theme.accent : '#968D7E'), isNear ? 2 : 1.5);

        px(ctx, bx + 4, by + 3, boxW - 8, 10, isOpen ? '#23704D' : '#7D776D');
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 8px ui-monospace, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeText, Math.round(cx), by + 8);

        ctx.fillStyle = isOpen ? '#1E2428' : '#4E4B45';
        ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(nameText, Math.round(cx), by + 21);

        // Bouncing gold indicator arrow cleanly ABOVE the floating sign plate (zero overlap!)
        if (isOpen && !isNear) {
          const bob = Math.round(Math.sin(effTick * 0.08) * 3);
          const ay = by - 14 + bob;
          px(ctx, cx - 5, ay, 10, 6, '#F2C14E');
          px(ctx, cx - 3, ay + 6, 6, 3, '#D49A22');
          px(ctx, cx - 1, ay + 9, 2, 2, '#996410');
        }
      });
    }
  };
}
