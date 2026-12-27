/**
 * Wilson's Garden (电子花园) — Polished Organic Countryside Pixel Map (960 x 640).
 * Walk directly onto Language Café's wooden welcome mat to enter seamlessly (zero E required!).
 * Richer landscaping: central fountain courtyard, café umbrella patio, double duck pond,
 * stone path curbing, blooming hedges, and calm wooden "Coming Soon" easels.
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
  // Mullion cross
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
  // Subtle vintage dark-green garden postbox tucked quietly beside the central signpost
  px(ctx, x + 1, y + 19, 12, 3, 'rgba(24, 34, 26, 0.24)');
  px(ctx, x + 5, y + 10, 4, 10, '#4E3928');
  px(ctx, x + 1, y + 2, 12, 10, '#275942');
  px(ctx, x + 2, y, 10, 3, '#337054');
  px(ctx, x + 3, y + 5, 8, 2, period === 'night' ? '#FDE68A' : '#F4EAD7'); // mail slot glint
  px(ctx, x + 11, y + 4, 2, 4, '#C8604B'); // tiny red flag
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
  // Tiny blossom dots
  px(ctx, x + 6, y + 4, 2, 2, '#F7D97C');
  if (w > 20) px(ctx, x + w - 9, y + 5, 2, 2, '#F4B6C4');
}

function drawPatioUmbrella(ctx, x, y, stripeColor = '#C7871A') {
  // Shadow
  px(ctx, x + 2, y + 18, 22, 6, 'rgba(30, 44, 32, 0.18)');
  // Wooden table underneath
  px(ctx, x + 5, y + 12, 16, 8, '#9A673A');
  px(ctx, x + 11, y + 19, 4, 4, '#5C3B1E');
  // Umbrella canopy
  px(ctx, x + 1, y + 2, 24, 10, '#FFFDF5');
  px(ctx, x + 4, y, 18, 3, stripeColor);
  px(ctx, x + 3, y + 2, 6, 10, stripeColor);
  px(ctx, x + 15, y + 2, 6, 10, stripeColor);
  px(ctx, x + 11, y - 1, 4, 2, '#6E4826');
}

function drawComingSoonEasel(ctx, x, y) {
  // Calm warm wooden easel instead of harsh construction stripe!
  px(ctx, x + 3, y + 14, 16, 3, 'rgba(30,42,32,0.18)');
  px(ctx, x + 4, y + 10, 2, 6, '#6E4B2E');
  px(ctx, x + 16, y + 10, 2, 6, '#6E4B2E');
  px(ctx, x + 2, y, 18, 12, '#6E4B2E');
  px(ctx, x + 4, y + 2, 14, 8, '#EFE6D5');
  px(ctx, x + 6, y + 4, 10, 2, '#8F7E6A');
  px(ctx, x + 6, y + 7, 7, 2, '#B3A48F');
}

function drawCottageBuilding(ctx, b, tick, reducedMotion, period = 'day') {
  const { x, y, w, h, theme, id, access } = b;
  const isOpen = access.status === 'open';
  const effTick = reducedMotion ? 0 : tick;

  // Ground shadow
  px(ctx, x + 8, y + h - 3, w - 4, 12, 'rgba(32, 48, 34, 0.22)');

  // Walls & stone foundation
  px(ctx, x + 6, y + 34, w - 12, h - 34, theme.wall);
  px(ctx, x + 6, y + h - 10, w - 12, 10, '#C7BBA7');
  px(ctx, x + 6, y + 34, 4, h - 34, 'rgba(0,0,0,0.06)');
  px(ctx, x + w - 10, y + 34, 4, h - 34, 'rgba(0,0,0,0.06)');

  if (id === 'language') {
    // Cozy warm pitched terracotta-amber roof + smoking chimney + striped café awning!
    px(ctx, x + 2, y + 18, w - 4, 20, theme.roof);
    px(ctx, x + 12, y + 8, w - 24, 13, theme.roofLight);
    px(ctx, x + 26, y + 2, w - 52, 8, '#ECAE57');
    // Roof ridge trim
    px(ctx, x + 26, y + 1, w - 52, 2, '#FFF3D4');
    // Brick chimney + gentle coffee steam
    px(ctx, x + w - 34, y + 2, 12, 18, '#8E561B');
    const steamOff = Math.floor(effTick / 16) % 8;
    px(ctx, x + w - 30, y - 5 - steamOff, 5, 4, 'rgba(255,252,245,0.85)');
    px(ctx, x + w - 27, y - 13 - (steamOff % 5), 4, 3, 'rgba(255,252,245,0.55)');

    // Striped amber-and-cream café awning
    for (let ax = x + 10; ax < x + w - 12; ax += 12) {
      px(ctx, ax, y + 38, 6, 12, '#C7871A');
      px(ctx, ax + 6, y + 38, 6, 12, '#FFFDF6');
    }
    px(ctx, x + 10, y + 50, w - 20, 3, '#8F5D10');

    // Glowing sunlit café windows with flowerboxes
    drawWindow(ctx, x + 16, y + 58, 34, 26, '#7A4F11', true, true, period);
    drawWindow(ctx, x + w - 50, y + 58, 34, 26, '#7A4F11', true, true, period);

    // Inviting open double café doorway with warm light spilling onto welcome mat
    px(ctx, x + w / 2 - 16, y + 58, 32, 46, '#6E4510');
    px(ctx, x + w / 2 - 13, y + 61, 26, 22, '#FFE9A8');
    px(ctx, x + w / 2 - 13, y + 83, 26, 21, '#9E681E');
    px(ctx, x + w / 2 - 1, y + 61, 2, 43, '#6E4510');
    // Warm sunlit welcome mat (walk straight onto this mat to enter!)
    px(ctx, x + w / 2 - 20, y + h - 1, 40, 14, '#E8C58E');
    strokePxRect(ctx, x + w / 2 - 20, y + h - 1, 40, 14, '#9E681E', 1);
    px(ctx, x + w / 2 - 14, y + h + 3, 28, 6, '#F7E1B8');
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
    if (isOpen) {
      px(ctx, x + w / 2 - 20, y + h - 1, 40, 14, '#CBD5E1');
      strokePxRect(ctx, x + w / 2 - 20, y + h - 1, 40, 14, '#3550C4', 1);
      px(ctx, x + w / 2 - 14, y + h + 3, 28, 6, '#E8ECFA');
    }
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
    drawWindow(ctx, x + 18, y + 48, 34, 26, '#463775', false, true, period);
    drawWindow(ctx, x + w - 52, y + 48, 34, 26, '#463775', false, true, period);
    px(ctx, x + w / 2 - 13, y + 52, 26, 40, '#463775');
    px(ctx, x + w / 2 - 10, y + 55, 20, 37, '#8470C7');
  } else if (id === 'life-os') {
    px(ctx, x + 4, y + 22, w - 8, 16, theme.roof);
    px(ctx, x + w - 42, y + 2, 32, 34, '#2A3F48');
    px(ctx, x + w - 39, y + 5, 26, 28, theme.roofLight);
    px(ctx, x + w - 34, y + 10, 16, 16, '#FAF6EA');
    px(ctx, x + w - 27, y + 13, 2, 6, '#1E242B');
    px(ctx, x + w - 26, y + 17, 5, 2, '#C25E4A');
    drawWindow(ctx, x + 16, y + 48, 36, 24, '#293E47', false, false, period);
    px(ctx, x + w / 2 - 12, y + 54, 24, 44, '#293E47');
    px(ctx, x + w / 2 - 9, y + 57, 18, 41, '#9CBBC6');
    // Charming red garden mailbox outside!
    px(ctx, x + 18, y + h - 8, 8, 12, '#B84A39');
    px(ctx, x + 19, y + h - 5, 6, 2, '#FFFDF5');
  } else if (id === 'legal') {
    px(ctx, x + 2, y + 24, w - 4, 14, theme.roof);
    px(ctx, x + 16, y + 13, w - 32, 13, theme.roofLight);
    px(ctx, x + 36, y + 4, w - 72, 10, '#DE8470');
    [x + 14, x + 42, x + w - 50, x + w - 22].forEach((cx) => {
      px(ctx, cx, y + 38, 8, h - 46, '#E4D7CC');
      px(ctx, cx + 2, y + 38, 2, h - 46, '#FFFBF8');
    });
    px(ctx, x + w / 2 - 13, y + 52, 26, 44, '#6A2F23');
    px(ctx, x + w / 2 - 10, y + 55, 20, 41, '#914232');
  } else {
    px(ctx, x + 2, y + 18, w - 4, 20, theme.roof);
    px(ctx, x + 12, y + 9, w - 24, 12, theme.roofLight);
    px(ctx, x + 26, y + 3, w - 52, 8, '#C88964');
    drawWindow(ctx, x + 16, y + 48, 32, 24, '#6B4028', false, true, period);
    drawWindow(ctx, x + w - 48, y + 48, 32, 24, '#6B4028', false, true, period);
    px(ctx, x + w / 2 - 13, y + 52, 26, 42, '#6B4028');
    px(ctx, x + w / 2 - 10, y + 55, 20, 39, '#8E583A');
  }

  // Calm wooden "Coming Soon" easel beside locked cottages
  if (!isOpen) {
    const easelX = x + w - 26;
    const easelY = b.door.y > y + h / 2 ? y + h - 4 : y - 10;
    drawComingSoonEasel(ctx, easelX, easelY);
  }
}

function drawEstateLandscape(ctx, tick, reducedMotion, period = 'day') {
  const effTick = reducedMotion ? 0 : tick;

  // Lush sunlit countryside grass base
  px(ctx, 0, 0, 960, 640, '#CFE1BE');

  // Soft sunlit meadow glades & natural tone layers
  px(ctx, 40, 40, 260, 200, '#C5D9B3');
  px(ctx, 640, 40, 280, 210, '#D7E6C9');
  px(ctx, 488, 224, 276, 214, '#DFECD1'); // warm sunlit clearing around Language Café
  px(ctx, 320, 430, 280, 180, '#C8DBB6');

  // Subtle meadow grass & tiny wildflower speckles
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

  // Winding gravel & cobblestone garden paths
  const drawPathBlob = (x, y, w, h) => {
    px(ctx, x - 3, y - 3, w + 6, h + 6, '#C4B699');
    px(ctx, x, y, w, h, '#ECE2CB');
    for (let sx = x + 6; sx < x + w - 6; sx += 14) {
      for (let sy = y + 6; sy < y + h - 6; sy += 12) {
        px(ctx, sx, sy, 6, 4, '#E0D5BC');
      }
    }
  };

  // Central Flagstone Fountain Courtyard
  drawPathBlob(412, 290, 122, 102);
  px(ctx, 424, 302, 98, 78, '#E4D9BF');
  strokePxRect(ctx, 424, 302, 98, 78, '#C9BC9F', 1);

  // East warm promenade straight into Language Café patio!
  drawPathBlob(528, 344, 152, 46);
  drawPathBlob(596, 356, 56, 46);

  // Cozy wooden café outdoor patio terrace (south-east of Language Café)
  px(ctx, 660, 358, 92, 42, '#A27247');
  for (let py = 360; py < 398; py += 6) {
    px(ctx, 662, py, 88, 4, '#C59362');
  }
  strokePxRect(ctx, 660, 358, 92, 42, '#734E2E', 1.5);

  // Northeast path to Blind-Test Studio
  drawPathBlob(654, 198, 36, 152);
  drawPathBlob(666, 194, 146, 36);
  // North path to Hilltop Dome
  drawPathBlob(442, 162, 38, 134);
  // West lane curving around pond to Woodland Cottage & Legal Archive
  drawPathBlob(184, 322, 232, 36);
  drawPathBlob(154, 196, 38, 162);
  drawPathBlob(154, 344, 38, 162);
  drawPathBlob(154, 480, 120, 34);
  // South garden path to Wisteria Conservatory
  drawPathBlob(442, 388, 38, 66);
  // Southeast lane to Daily Post
  drawPathBlob(636, 396, 36, 36);
  drawPathBlob(636, 404, 196, 32);

  // Shimmering Duck Pond (250, 178, 162 x 112)
  px(ctx, 248, 176, 168, 118, '#BCB49B');
  px(ctx, 252, 180, 160, 110, period === 'night' ? '#1C3F56' : '#2C7A86');
  px(ctx, 256, 184, 152, 102, period === 'night' ? '#254F6B' : '#3A929E');
  px(ctx, 264, 192, 136, 86, period === 'night' ? '#2F6282' : '#4FA6B2');
  if (period === 'night') {
    // Gentle moon reflection on pond surface
    px(ctx, 370, 198, 12, 10, 'rgba(255, 245, 196, 0.35)');
    px(ctx, 372, 200, 8, 6, 'rgba(255, 250, 220, 0.55)');
  } else if (period === 'dusk') {
    px(ctx, 290, 200, 56, 8, 'rgba(255, 196, 138, 0.28)');
  }
  // Pond reeds along northwest bank
  for (let rx = 262; rx <= 284; rx += 6) {
    px(ctx, rx, 182, 2, 10, '#4E7D4A');
    px(ctx, rx, 180, 2, 3, '#7C5A38');
  }
  // Lily pads & blossoms
  px(ctx, 276, 206, 12, 8, '#5E9864');
  px(ctx, 280, 208, 4, 3, '#F8D4E0');
  px(ctx, 368, 250, 14, 9, '#5E9864');
  px(ctx, 372, 252, 4, 3, '#FFF8D6');
  px(ctx, 356, 210, 10, 7, '#5E9864');
  // Animated water shimmers
  const shimmer = Math.floor(effTick / 16) % 8;
  px(ctx, 294 + shimmer, 214, 18, 2, '#9EE0E8');
  px(ctx, 324 - shimmer, 244, 22, 2, '#9EE0E8');
  // Two gently gliding pixel ducks!
  const duckX = 310 + Math.round(Math.sin(effTick * 0.03) * 18);
  px(ctx, duckX, 228, 8, 5, '#FFFDF5');
  px(ctx, duckX + 6, 225, 4, 4, '#FFFDF5');
  px(ctx, duckX + 10, 226, 3, 2, '#E89B2D');
  const duck2X = 342 - Math.round(Math.cos(effTick * 0.025) * 12);
  px(ctx, duck2X, 254, 7, 4, '#FFFDF5');
  px(ctx, duck2X - 3, 252, 3, 3, '#FFFDF5');
  px(ctx, duck2X - 5, 253, 2, 2, '#E89B2D');

  // Wooden viewing pier on south bank of pond
  px(ctx, 314, 278, 28, 24, '#8E6240');
  for (let py = 280; py < 300; py += 5) {
    px(ctx, 316, py, 24, 3, '#B7855B');
  }

  // Garden Flowerbeds, Hedges, Benches & Fences
  drawFlowerBed(ctx, 540, 412, 74, 26, ['#F4C95D', '#E88DA4', '#FFFDF5']);
  drawFlowerBed(ctx, 266, 396, 86, 28, ['#9B86DC', '#F4C95D', '#E88DA4']);
  drawFlowerBed(ctx, 558, 162, 68, 24, ['#85B3E6', '#FFFDF5', '#F4C95D']);
  drawHedgeBush(ctx, 504, 272, 28);
  drawHedgeBush(ctx, 504, 404, 26);
  drawHedgeBush(ctx, 386, 294, 22);
  drawHedgeBush(ctx, 386, 376, 22);
  drawGardenBench(ctx, 426, 304);
  drawGardenBench(ctx, 488, 304);
  drawFenceSegment(ctx, 502, 252, true, 36);
  drawFenceSegment(ctx, 252, 488, true, 72);

  // Café Patio Umbrella Tables!
  drawPatioUmbrella(ctx, 674, 364, '#C7871A');
  drawPatioUmbrella(ctx, 718, 364, '#23704D');

  // Central Wooden Signpost + quiet dark-green Contact Postbox beside it
  px(ctx, 468, 318, 10, 4, 'rgba(30,42,34,0.22)');
  px(ctx, 471, 296, 4, 24, '#7B5436');
  px(ctx, 456, 288, 34, 12, '#B68456');
  strokePxRect(ctx, 456, 288, 34, 12, '#69472B');
  px(ctx, 460, 292, 22, 2, '#FFFDF5');
  px(ctx, 460, 296, 16, 2, '#F2D08B');
  drawContactPostbox(ctx, 496, 296, period);

  // Warm iron lanterns along garden paths
  drawGardenLantern(ctx, 514, 328, effTick, reducedMotion);
  drawGardenLantern(ctx, 586, 368, effTick, reducedMotion);
  drawGardenLantern(ctx, 420, 374, effTick, reducedMotion);
  drawGardenLantern(ctx, 420, 282, effTick, reducedMotion);
}

function drawEstateAtmosphere(ctx, estateData, tick, state) {
  const period = state.timePeriod || 'day';
  if (period === 'day') return;
  const effTick = state.reducedMotion ? 0 : tick;

  // Ambient twilight / evening wash over terrain, roofs & trees (kept below lanterns, glows & signs)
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

  // Warm golden pools around the 4 garden iron lanterns
  const lanternAlpha = period === 'night' ? 0.36 : 0.18;
  [[519, 332], [591, 372], [425, 378], [425, 286]].forEach(([lx, ly]) => {
    drawGlow(lx, ly, period === 'night' ? 54 : 36, `rgba(255, 224, 128, ${lanternAlpha})`, 'rgba(255, 224, 128, 0)');
  });

  // Cozy light spilling from cottage windows & open doorways
  estateData.buildings.forEach((b) => {
    const isOpen = b.access.status === 'open';
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h - 24;
    if (isOpen) {
      const col = b.id === 'ai-engineering'
        ? (period === 'night' ? 'rgba(148, 212, 255, 0.28)' : 'rgba(148, 212, 255, 0.12)')
        : (period === 'night' ? 'rgba(255, 218, 122, 0.36)' : 'rgba(255, 218, 122, 0.16)');
      drawGlow(cx, cy, period === 'night' ? 88 : 54, col, 'rgba(255, 218, 122, 0)');
    } else if (period === 'night') {
      drawGlow(cx, cy - 4, 52, 'rgba(255, 214, 132, 0.18)', 'rgba(255, 214, 132, 0)');
    }
  });

  // Gentle drifting fireflies at night around the duck pond & garden glades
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
  { x: 404, y: 192, v: 'willow' },
  { x: 760, y: 258, v: 'apple' },
  { x: 888, y: 284, v: 'oak' },
  { x: 26, y: 506, v: 'oak' },
  { x: 278, y: 536, v: 'pine' },
  { x: 568, y: 530, v: 'oak' },
  { x: 642, y: 554, v: 'apple' },
  { x: 894, y: 514, v: 'pine' }
];

export function createEstateScene({ estateData, onEnterBuilding, onInspectSignpost, onInspectContact }) {
  const { width, height, spawn } = estateData.world;

  const solids = [
    { x: 250, y: 178, w: 164, h: 112 } // Duck pond
  ];

  const triggerZones = [];

  estateData.buildings.forEach((b) => {
    if (b.access.status === 'open') {
      solids.push({ x: b.x + 8, y: b.y + 24, w: b.w - 16, h: b.h - 32 });
      triggerZones.push({
        id: `enter-${b.id}`,
        x: b.x + b.w / 2 - 22,
        y: b.y + b.h - 8,
        w: 44,
        h: 22,
        onTrigger: () => onEnterBuilding(b)
      });
    } else {
      solids.push({ x: b.x + 8, y: b.y + 24, w: b.w - 16, h: b.h - 26 });
    }
  });

  // Only open buildings are interactive; unopened cottages show zero approach prompts or descriptions.
  const interactables = estateData.buildings
    .filter((b) => b.access.status === 'open')
    .map((b) => ({
      id: `building-${b.id}`,
      building: b,
      x: b.door.x,
      y: b.door.y,
      interactX: b.x + b.w / 2,
      interactY: b.y + b.h + 4,
      promptX: b.x + b.w / 2,
      promptY: b.y - 6,
      radius: 54,
      hitRect: { x: b.x - 6, y: b.y - 6, w: b.w + 12, h: b.h + 24 },
      promptLabel: (lang) => (lang === 'zh' ? `进入 · ${t(b.name, lang)}` : `Enter · ${t(b.name, lang)}`),
      onInteract: () => onEnterBuilding(b)
    }));

  (estateData.signposts || []).forEach((sp) => {
    interactables.push({
      id: sp.id,
      x: sp.x,
      y: sp.y,
      interactX: sp.x,
      interactY: sp.y + 34,
      promptX: sp.x,
      promptY: sp.y - 12,
      radius: 44,
      clickRadius: 20,
      promptLabel: (lang) => (lang === 'zh' ? 'E / 点击读花园路牌' : 'E / Read Signpost'),
      onInteract: () => onInspectSignpost(sp)
    });
  });

  // Understated garden postbox tucked quietly beside the signpost (no loud label!)
  interactables.push({
    id: 'contact-postbox',
    x: 502,
    y: 306,
    interactX: 502,
    interactY: 332,
    promptX: 502,
    promptY: 288,
    radius: 40,
    clickRadius: 18,
    promptLabel: (lang) => (lang === 'zh' ? 'E / 点击 · 联系邮箱与 GitHub' : 'E / Contact & GitHub'),
    onInteract: () => {
      if (onInspectContact) onInspectContact();
    }
  });

  const outdoorGreeter = {
    x: 696,
    y: 394,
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
    renderBackground(ctx, tick, state) {
      drawEstateLandscape(ctx, tick, state.reducedMotion, state.timePeriod || 'day');
    },
    collectDrawables(drawables, tick, state) {
      const period = state.timePeriod || 'day';
      estateData.buildings.forEach((b) => {
        drawables.push({
          y: b.y + b.h,
          draw: (c) => drawCottageBuilding(c, b, tick, state.reducedMotion, period)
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
    },
    renderOverlay(ctx, tick, state, nearest) {
      drawEstateAtmosphere(ctx, estateData, tick, state);
      const lang = state.lang;
      const effTick = state.reducedMotion ? 0 : tick;

      estateData.buildings.forEach((b) => {
        const isOpen = b.access.status === 'open';
        const isNear = nearest && nearest.id === `building-${b.id}`;
        const cx = b.x + b.w / 2;
        // Put bottom-row building signs cleanly above their roof so they never collide with bottom HUD!
        const placeAbove = b.y > 420;
        const nameText = t(b.name, lang);
        const badgeText = isOpen
          ? 'OPEN'
          : (lang === 'zh' ? 'Coming Soon' : 'Coming Soon');

        ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        const nameW = Math.ceil(ctx.measureText(nameText).width);
        ctx.font = 'bold 8.5px ui-monospace, Menlo, monospace';
        const badgeW = Math.ceil(ctx.measureText(badgeText).width);

        const boxW = Math.max(nameW, badgeW) + 18;
        const boxH = 29;
        const bx = Math.round(cx - boxW / 2);
        const by = placeAbove ? Math.round(b.y - boxH - 6) : Math.round(b.y + b.h + 15);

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

        if (isOpen && !isNear) {
          const bob = Math.round(Math.sin(effTick * 0.08) * 3);
          const ay = b.y - 16 + bob;
          px(ctx, cx - 5, ay, 10, 6, '#F2C14E');
          px(ctx, cx - 3, ay + 6, 6, 3, '#D49A22');
          px(ctx, cx - 1, ay + 9, 2, 2, '#996410');
        }
      });
    }
  };
}
