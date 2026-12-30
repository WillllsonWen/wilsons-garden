/**
 * Crisp 100% original pixel-art primitives, 4-direction characters, trees, pond,
 * pastries, and architectural sprites for Wilson's Estate & Language Café.
 */

export function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function strokePxRect(ctx, x, y, w, h, color, lw = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w) - 1, Math.round(h) - 1);
}

export function drawBitmap(ctx, x, y, rows, palette, scale = 1) {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x + c * scale), Math.round(y + r * scale), scale, scale);
    }
  }
}

/* ---------- 4-Direction Cute Pixel Characters (10 x 14 logical pixels) ---------- */
const CHAR_DOWN_0 = [
  '...HHHH...',
  '..HHHHHH..',
  '.HHSSSSHH.',
  '.HSSESSES.',
  '.HSSSSSSH.',
  '..CCCCCC..',
  '.CCBBBBCC.',
  'SC.BBBB.CS',
  '...BBBB...',
  '...PP.PP..',
  '...PP.PP..',
  '..DD...DD.'
];

const CHAR_DOWN_1 = [
  '...HHHH...',
  '..HHHHHH..',
  '.HHSSSSHH.',
  '.HSSESSES.',
  '.HSSSSSSH.',
  '..CCCCCC..',
  '.CBBBBBBC.',
  '.S.BBBB.S.',
  '...BBBB...',
  '..PP...PP.',
  '..DD...PP.',
  '.......DD.'
];

const CHAR_UP_0 = [
  '...HHHH...',
  '..HHHHHH..',
  '.HHHHHHHH.',
  '.HHHHHHHH.',
  '..HHHHHH..',
  '..CCCCCC..',
  '.CCBBBBCC.',
  'SC.BBBB.CS',
  '...BBBB...',
  '...PP.PP..',
  '...PP.PP..',
  '..DD...DD.'
];

const CHAR_UP_1 = [
  '...HHHH...',
  '..HHHHHH..',
  '.HHHHHHHH.',
  '.HHHHHHHH.',
  '..HHHHHH..',
  '..CCCCCC..',
  '.CBBBBBBC.',
  '.S.BBBB.S.',
  '...BBBB...',
  '..PP...PP.',
  '..DD...PP.',
  '.......DD.'
];

const CHAR_RIGHT_0 = [
  '...HHHH...',
  '..HHHHHH..',
  '..HHSSSH..',
  '..HSSSES..',
  '...SSSS...',
  '..CCCCCC..',
  '..CBBBBC..',
  '..CBBBBCS.',
  '...BBBB...',
  '...PP.PP..',
  '...PP.PP..',
  '...DD.DD..'
];

const CHAR_RIGHT_1 = [
  '...HHHH...',
  '..HHHHHH..',
  '..HHSSSH..',
  '..HSSSES..',
  '...SSSS...',
  '..CCCCCC..',
  '..CBBBBCS.',
  '..CBBBBC..',
  '...BBBB...',
  '..PP..PP..',
  '..DD...PP.',
  '.......DD.'
];

function mirrorRows(rows) {
  return rows.map((r) => r.split('').reverse().join(''));
}

const CHAR_LEFT_0 = mirrorRows(CHAR_RIGHT_0);
const CHAR_LEFT_1 = mirrorRows(CHAR_RIGHT_1);

export const PLAYER_PALETTE = {
  H: '#27303A',
  S: '#F4CCA8',
  E: '#1A2026',
  C: '#3550C4',
  B: '#F2C14E',
  P: '#334155',
  D: '#1D2428'
};

export function drawCharacter(ctx, cx, cy, options = {}) {
  const {
    facing = 'down',
    frame = 0,
    moving = false,
    palette = PLAYER_PALETTE,
    scale = 2,
    nameTag = null,
    holding = null,
    highlight = false
  } = options;

  const w = 10 * scale;
  const h = 12 * scale;
  const x = Math.round(cx - w / 2);
  const y = Math.round(cy - h + 4);

  // Soft elliptical pixel shadow at feet
  px(ctx, cx - 5 * scale, cy - 2, 10 * scale, 4, 'rgba(30, 42, 34, 0.24)');
  if (highlight) {
    px(ctx, cx - 7 * scale, cy - 4, 14 * scale, 8, 'rgba(242, 193, 78, 0.35)');
  }

  let rows;
  const stepFrame = moving ? frame % 2 : 0;
  if (facing === 'up') rows = stepFrame ? CHAR_UP_1 : CHAR_UP_0;
  else if (facing === 'left') rows = stepFrame ? CHAR_LEFT_1 : CHAR_LEFT_0;
  else if (facing === 'right') rows = stepFrame ? CHAR_RIGHT_1 : CHAR_RIGHT_0;
  else rows = stepFrame ? CHAR_DOWN_1 : CHAR_DOWN_0;

  const bob = moving && stepFrame ? -1 : 0;
  drawBitmap(ctx, x, y + bob, rows, palette, scale);

  // Tiny held prop (e.g. Order Slip paper or coffee cup)
  if (holding === 'slip') {
    const sx = facing === 'left' ? x - 6 : x + w - 2;
    const sy = y + 9 * scale / 2 + bob;
    px(ctx, sx, sy, 8, 9, '#FFFDF7');
    strokePxRect(ctx, sx, sy, 8, 9, '#3A2E25');
    px(ctx, sx + 2, sy + 2, 4, 1, '#C7871A');
    px(ctx, sx + 2, sy + 5, 4, 1, '#6E5A47');
  } else if (holding === 'cup') {
    const sx = facing === 'left' ? x - 6 : x + w - 2;
    const sy = y + 10 + bob;
    px(ctx, sx, sy, 6, 6, '#FFFFFF');
    px(ctx, sx + 1, sy + 1, 4, 2, '#6F4E37');
  } else if (holding === 'w-flag') {
    // Petite Tifosi crimson flag with micro white pixel "W" proportional to mini F1 car
    const wave = options.flagWave || 0;
    const poleX = Math.round(x + w - 1);
    const poleTop = y - 12;
    px(ctx, poleX, poleTop, 1.5, 21, '#FFF8E2');
    px(ctx, poleX, poleTop - 1, 1.5, 1.5, '#F3C440');
    const fx = poleX + 2;
    const fy = poleTop + 1;
    px(ctx, fx, fy, 9, 8, '#D32426');
    px(ctx, fx + 9, fy + wave, 4, 7, '#B91D1F');
    px(ctx, fx, fy, 9, 1, '#F3C440');
    // Micro white "W" emblem (#FFF8E2)
    px(ctx, fx + 2, fy + 2, 1, 4, '#FFF8E2');
    px(ctx, fx + 3, fy + 5, 1, 1, '#FFF8E2');
    px(ctx, fx + 4, fy + 3, 1, 2, '#FFF8E2');
    px(ctx, fx + 5, fy + 5, 1, 1, '#FFF8E2');
    px(ctx, fx + 6, fy + 2, 1, 4, '#FFF8E2');
  }

  // Crisp floating NPC name tag
  if (nameTag) {
    ctx.font = 'bold 10px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    const textW = Math.ceil(ctx.measureText(nameTag).width);
    const pillW = textW + 10;
    const pillX = Math.round(cx - pillW / 2);
    const pillY = y - 16;
    px(ctx, pillX, pillY, pillW, 14, 'rgba(255, 252, 245, 0.94)');
    strokePxRect(ctx, pillX, pillY, pillW, 14, '#3B2F26');
    ctx.fillStyle = '#2B211A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(nameTag, Math.round(cx), pillY + 7);
  }
}

/* ---------- Organic Estate Foliage & Props ---------- */
export function drawOakTree(ctx, x, y, variant = 'oak') {
  // Ground shadow
  px(ctx, x + 4, y + 32, 26, 7, 'rgba(34, 52, 34, 0.2)');
  // Trunk
  px(ctx, x + 13, y + 22, 8, 13, '#7B5436');
  px(ctx, x + 15, y + 22, 3, 13, '#986C48');
  px(ctx, x + 11, y + 32, 12, 3, '#68452C');

  if (variant === 'pine') {
    px(ctx, x + 13, y + 1, 8, 6, '#487650');
    px(ctx, x + 9, y + 7, 16, 7, '#3E6B47');
    px(ctx, x + 5, y + 14, 24, 9, '#335B3C');
    px(ctx, x + 11, y + 3, 4, 4, '#6A9C72');
    px(ctx, x + 8, y + 10, 6, 4, '#598A61');
    return;
  }

  if (variant === 'willow') {
    px(ctx, x + 4, y + 4, 26, 18, '#6D9C6C');
    px(ctx, x + 2, y + 10, 30, 14, '#5E8E5F');
    px(ctx, x + 7, y + 2, 20, 8, '#87B882');
    // Hanging willow fronds
    for (let fx = x + 3; fx <= x + 28; fx += 5) {
      px(ctx, fx, y + 20, 2, 11, '#79AA76');
      px(ctx, fx + 1, y + 24, 1, 9, '#568356');
    }
    return;
  }

  // Lush sunlit oak (or apple tree)
  px(ctx, x + 6, y + 2, 22, 20, '#5E8D57');
  px(ctx, x + 2, y + 7, 30, 15, '#527E4D');
  px(ctx, x + 7, y + 3, 14, 9, '#79AA6E');
  px(ctx, x + 9, y + 2, 8, 5, '#92C184');
  px(ctx, x + 4, y + 19, 26, 4, '#41663E');

  if (variant === 'apple') {
    px(ctx, x + 8, y + 10, 3, 3, '#D64F45');
    px(ctx, x + 20, y + 8, 3, 3, '#D64F45');
    px(ctx, x + 15, y + 15, 3, 3, '#D64F45');
    px(ctx, x + 24, y + 14, 3, 3, '#D64F45');
  }
}

export function drawFlowerBed(ctx, x, y, w, h, colors = ['#F4C95D', '#E88DA4', '#85B3E6']) {
  px(ctx, x, y, w, h, '#99734E');
  px(ctx, x + 2, y + 2, w - 4, h - 4, '#6A523B');
  for (let fx = x + 5; fx < x + w - 5; fx += 8) {
    for (let fy = y + 5; fy < y + h - 5; fy += 7) {
      px(ctx, fx - 1, fy + 1, 4, 2, '#5F8F57');
      px(ctx, fx, fy - 1, 3, 3, colors[(fx + fy) % colors.length]);
      px(ctx, fx + 1, fy, 1, 1, '#FFFDF5');
    }
  }
}

export function drawGardenLantern(ctx, x, y, tick, reducedMotion) {
  px(ctx, x + 2, y + 18, 6, 3, 'rgba(30,40,32,0.22)');
  px(ctx, x + 4, y + 5, 2, 14, '#3B464E');
  px(ctx, x + 2, y + 1, 6, 5, '#2C353B');
  const glow = !reducedMotion && Math.floor(tick / 12) % 2 === 0;
  px(ctx, x + 3, y + 2, 4, 3, glow ? '#FFF3B0' : '#F6D365');
}

export function drawFenceSegment(ctx, x, y, horizontal = true, len = 36) {
  if (horizontal) {
    px(ctx, x, y + 4, len, 2, '#B98C60');
    px(ctx, x, y + 9, len, 2, '#A2774F');
    for (let fx = x; fx <= x + len - 3; fx += 9) {
      px(ctx, fx, y, 3, 13, '#C79B6E');
      px(ctx, fx + 2, y, 1, 13, '#8F6540');
    }
  } else {
    px(ctx, x + 2, y, 2, len, '#B98C60');
    for (let fy = y; fy <= y + len - 3; fy += 10) {
      px(ctx, x, fy, 5, 4, '#C79B6E');
    }
  }
}

export function drawWoodBarricade(ctx, x, y) {
  // Charming pixel "Coming Soon / Private" sawhorse barrier in front of locked cottages
  px(ctx, x + 2, y + 11, 28, 3, 'rgba(30, 40, 32, 0.22)');
  px(ctx, x + 3, y + 5, 3, 7, '#6B4C35');
  px(ctx, x + 26, y + 5, 3, 7, '#6B4C35');
  px(ctx, x, y + 2, 32, 5, '#C89B6E');
  px(ctx, x + 2, y + 3, 6, 3, '#A64A38');
  px(ctx, x + 13, y + 3, 6, 3, '#A64A38');
  px(ctx, x + 24, y + 3, 6, 3, '#A64A38');
  strokePxRect(ctx, x, y + 2, 32, 5, '#5C3F28');
}

/* ---------- Pixel Pastries (for Language Café display case & icons!) ---------- */
export function drawPixelPastry(ctx, x, y, kind) {
  if (kind === 'bagel') {
    // Golden sesame bagel
    px(ctx, x + 2, y + 1, 10, 10, '#D4943A');
    px(ctx, x + 1, y + 3, 12, 6, '#C4822A');
    px(ctx, x + 3, y + 2, 8, 4, '#E8B25C');
    px(ctx, x + 5, y + 4, 4, 4, '#FAF3E3'); // center hole
    // Sesame seeds
    px(ctx, x + 4, y + 2, 1, 1, '#FFFDF5');
    px(ctx, x + 8, y + 2, 1, 1, '#FFFDF5');
    px(ctx, x + 10, y + 5, 1, 1, '#FFFDF5');
    px(ctx, x + 3, y + 7, 1, 1, '#FFFDF5');
  } else if (kind === 'shield') {
    // Roman Shield Biscuit (Scutum cookie!)
    px(ctx, x + 2, y + 1, 10, 11, '#A64A38');
    px(ctx, x + 3, y + 2, 8, 9, '#C75E48');
    // Golden rim & shield boss
    px(ctx, x + 2, y + 1, 10, 1, '#E6B84C');
    px(ctx, x + 2, y + 11, 10, 1, '#E6B84C');
    px(ctx, x + 2, y + 1, 1, 11, '#E6B84C');
    px(ctx, x + 11, y + 1, 1, 11, '#E6B84C');
    px(ctx, x + 5, y + 5, 4, 3, '#F2CE6B');
    px(ctx, x + 6, y + 6, 2, 1, '#FFF6D6');
  } else {
    // Honey Croissant
    px(ctx, x + 1, y + 6, 12, 5, '#D48A2F');
    px(ctx, x + 3, y + 3, 8, 6, '#E6A445');
    px(ctx, x + 5, y + 2, 4, 4, '#F4C16B');
    px(ctx, x + 4, y + 5, 1, 4, '#A8661B');
    px(ctx, x + 9, y + 5, 1, 4, '#A8661B');
  }
}

/* ---------- Floating Interaction Prompt Bubble ---------- */
export function drawInteractPrompt(ctx, cx, topY, text) {
  ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  const w = Math.ceil(ctx.measureText(text).width) + 18;
  const h = 22;
  const x = Math.round(cx - w / 2);
  const y = Math.round(topY - h);

  px(ctx, x + 2, y + 2, w, h, 'rgba(20, 26, 30, 0.25)');
  px(ctx, x, y, w, h, '#1F262B');
  strokePxRect(ctx, x, y, w, h, '#F2C14E', 1.5);

  // Little downward pointer triangle
  px(ctx, Math.round(cx) - 3, y + h, 6, 3, '#1F262B');
  px(ctx, Math.round(cx) - 1, y + h + 3, 2, 2, '#F2C14E');

  ctx.fillStyle = '#FFFDF7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, Math.round(cx), y + h / 2);
}
