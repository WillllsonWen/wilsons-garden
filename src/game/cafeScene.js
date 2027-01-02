/**
 * Language Café (语言咖啡馆) — Rich Cozy Pixel Coffeehouse Interior (640 x 420).
 *
 * Visual craft upgrades:
 *   - Framed Watch Movement / GPS Star-Chart / Winter Solstice wall prints
 *   - Hanging brass pendant lamps, woven runner rug, espresso grinder, mug rack, syrup bar
 *   - Unified "▶ 工作实录" doorway bronze plaque
 *   - Live 15s topic-synced bubble animation (Watch / GPS / Solstice from Doc 07) with Skip/Replay!
 */
import {
  px,
  strokePxRect,
  drawCharacter,
  drawPixelPastry
} from './pixelArt.js';

function drawPottedPlant(ctx, x, y) {
  px(ctx, x + 2, y + 23, 18, 4, 'rgba(34,26,20,0.2)');
  px(ctx, x + 4, y + 14, 14, 10, '#B86246');
  px(ctx, x + 3, y + 12, 16, 3, '#CD7558');
  px(ctx, x + 6, y + 2, 10, 11, '#4A8252');
  px(ctx, x + 2, y + 6, 18, 7, '#5E9C62');
  px(ctx, x + 7, y + 3, 6, 4, '#7BB87D');
}

function drawPendantLamp(ctx, x, y, period = 'day') {
  px(ctx, x, 14, 2, y - 14, '#3D2E22');
  px(ctx, x - 5, y, 12, 5, '#C89436');
  px(ctx, x - 3, y + 5, 8, 3, period === 'night' ? '#FFF8CC' : '#FFF3B8');
  ctx.fillStyle = period === 'night'
    ? 'rgba(255, 224, 132, 0.25)'
    : period === 'dusk'
      ? 'rgba(255, 226, 146, 0.18)'
      : 'rgba(255, 232, 158, 0.13)';
  ctx.beginPath();
  ctx.arc(x + 1, y + 18, period === 'night' ? 38 : 26, 0, Math.PI * 2);
  ctx.fill();
}

function drawCafeSpeechBubble(ctx, cx, bottomY, speakerName, text, accentColor = '#C7871A') {
  ctx.font = 'bold 10.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  const maxChars = 30;
  const lines = [];
  let rest = text;
  while (rest.length > maxChars && lines.length < 2) {
    let split = rest.lastIndexOf(' ', maxChars);
    if (split < 12) split = maxChars;
    lines.push(rest.slice(0, split).trim());
    rest = rest.slice(split).trim();
  }
  if (rest) lines.push(lines.length === 2 && rest.length > maxChars ? rest.slice(0, maxChars - 1) + '…' : rest);

  let textW = ctx.measureText(speakerName).width;
  lines.forEach((ln) => {
    textW = Math.max(textW, ctx.measureText(ln).width);
  });

  const w = Math.min(256, Math.max(108, Math.ceil(textW) + 20));
  const h = 21 + lines.length * 14;
  const x = Math.max(14, Math.min(640 - w - 14, Math.round(cx - w / 2)));
  const y = Math.max(12, Math.round(bottomY - h));

  px(ctx, x + 2, y + 2, w, h, 'rgba(24, 18, 12, 0.28)');
  px(ctx, x, y, w, h, '#FFFDF7');
  strokePxRect(ctx, x, y, w, h, accentColor, 2);

  px(ctx, x + 2, y + 2, w - 4, 13, accentColor);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 9px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(speakerName, x + 7, y + 9);

  ctx.fillStyle = '#251D17';
  ctx.font = 'bold 10.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, x + 8, y + 23 + idx * 13);
  });

  const tailX = Math.max(x + 10, Math.min(x + w - 14, Math.round(cx)));
  px(ctx, tailX - 3, y + h, 6, 4, '#FFFDF7');
  px(ctx, tailX - 1, y + h + 3, 2, 2, accentColor);
}

function drawCafeInterior(ctx, tick, state, recipeJustHung, brewGlow) {
  const effTick = state.reducedMotion ? 0 : tick;
  const period = state.timePeriod || 'day';

  // Outer warm walnut frame
  px(ctx, 0, 0, 640, 420, '#36261B');
  px(ctx, 8, 8, 624, 404, '#523A2A');

  // Cream plaster back wall + exposed terracotta brick bar alcove
  px(ctx, 16, 16, 608, 92, '#F4EAD7');
  px(ctx, 204, 18, 214, 88, '#A95A42');
  for (let by = 22; by < 102; by += 8) {
    const offset = ((by / 8) % 2) * 9;
    for (let bx = 208 + offset; bx < 410; bx += 18) {
      px(ctx, bx, by, 15, 5, '#BF6B50');
    }
  }
  // Wooden wainscoting trim
  px(ctx, 16, 98, 608, 12, '#8A5D3B');
  px(ctx, 16, 95, 608, 3, '#BA885D');

  // Arched windows overlooking garden — dynamically reflect Day / Dusk / Starry Moonlit Night!
  const drawCafeWindow = (wx, wy, ww, wh, showMoon = false) => {
    px(ctx, wx, wy, ww, wh, '#6B462A');
    if (period === 'night') {
      px(ctx, wx + 4, wy + 4, ww - 8, wh - 8, '#1A2744');
      px(ctx, wx + 4, wy + 4, ww - 8, 22, '#131D36');
      // Twinkling night stars outside the window
      const twinkle = Math.floor(effTick / 22) % 2 === 0;
      px(ctx, wx + 18, wy + 12, 2, 2, twinkle ? '#FFF8CC' : '#9EB4D8');
      px(ctx, wx + 42, wy + 18, 2, 2, '#FFF8CC');
      px(ctx, wx + ww - 32, wy + 14, 2, 2, twinkle ? '#9EB4D8' : '#FFF8CC');
      px(ctx, wx + ww - 22, wy + 26, 2, 2, '#E2ECFF');
      if (showMoon) {
        // Crisp pixel crescent moon
        px(ctx, wx + ww - 46, wy + 11, 10, 10, '#FDE68A');
        px(ctx, wx + ww - 42, wy + 10, 8, 8, '#131D36');
      }
      // Nocturnal garden lawn & dark tree silhouettes
      px(ctx, wx + 4, wy + wh - 22, ww - 8, 18, '#28403A');
      px(ctx, wx + 12, wy + wh - 30, 18, 12, '#1F332E');
      px(ctx, wx + ww - 34, wy + wh - 28, 16, 10, '#1F332E');
    } else if (period === 'dusk') {
      px(ctx, wx + 4, wy + 4, ww - 8, wh - 8, '#F2AE72');
      px(ctx, wx + 4, wy + 4, ww - 8, 20, '#B9788C');
      px(ctx, wx + 4, wy + 22, ww - 8, 14, '#E89B74');
      if (showMoon) {
        px(ctx, wx + 28, wy + 30, 14, 8, '#FFE8A3');
      }
      px(ctx, wx + 4, wy + wh - 22, ww - 8, 18, '#6B825C');
      px(ctx, wx + 12, wy + wh - 30, 18, 12, '#546B48');
    } else {
      px(ctx, wx + 4, wy + 4, ww - 8, wh - 8, '#D7ECF6');
      px(ctx, wx + 4, wy + wh - 22, ww - 8, 18, '#92BC82');
      px(ctx, wx + 12, wy + wh - 30, 18, 12, '#75A46A');
      px(ctx, wx + 8, wy + 8, 10, 26, 'rgba(255,253,240,0.45)');
    }
    px(ctx, wx + ww / 2 - 2, wy + 4, 4, wh - 8, '#6B462A');
    px(ctx, wx + 4, wy + wh / 2 - 2, ww - 8, 4, '#6B462A');
    px(ctx, wx + 4, wy + 4, 9, wh - 12, period === 'night' ? '#D9CBB0' : '#FAF2DF');
    px(ctx, wx + ww - 13, wy + 4, 9, wh - 12, period === 'night' ? '#D9CBB0' : '#FAF2DF');
  };
  drawCafeWindow(58, 24, 124, 64, true);
  drawCafeWindow(454, 24, 122, 64, false);

  // Framed pixel Watch Movement Poster (left wall) + Solstice/GPS mini print (right wall)!
  px(ctx, 22, 30, 28, 34, '#5C3C24');
  px(ctx, 25, 33, 22, 28, '#1E2D30');
  px(ctx, 30, 38, 12, 12, '#D9A53E'); // brass watch gear icon
  px(ctx, 33, 41, 6, 6, '#1E2D30');
  px(ctx, 28, 54, 16, 2, '#E5DEC9');

  px(ctx, 586, 30, 28, 34, '#5C3C24');
  px(ctx, 589, 33, 22, 28, '#233247');
  px(ctx, 597, 40, 6, 6, '#F4C95D'); // solstice sun/satellite icon
  px(ctx, 592, 51, 16, 2, '#9ADCE4');

  // Warm Honey-Oak Plank Floor
  px(ctx, 16, 110, 608, 294, '#DFC197');
  for (let fy = 110; fy < 404; fy += 14) {
    px(ctx, 16, fy, 608, 1, '#CCA97C');
    const shift = ((fy / 14) % 2) * 32;
    for (let fx = 16 + shift; fx < 624; fx += 64) {
      px(ctx, fx, fy, 1, 14, '#CCA97C');
    }
  }

  // Floor light shafts matching outdoor sky (day sunbeams / dusk amber / cool moonlight)
  if (period === 'night') {
    px(ctx, 64, 116, 112, 54, 'rgba(148, 182, 238, 0.13)');
    px(ctx, 76, 170, 96, 42, 'rgba(148, 182, 238, 0.08)');
  } else if (period === 'dusk') {
    px(ctx, 64, 116, 112, 54, 'rgba(255, 194, 122, 0.24)');
    px(ctx, 76, 170, 96, 42, 'rgba(255, 194, 122, 0.14)');
  } else {
    px(ctx, 64, 116, 112, 54, 'rgba(255, 246, 206, 0.24)');
    px(ctx, 76, 170, 96, 42, 'rgba(255, 246, 206, 0.14)');
  }

  // Woven Kilim Runner Rug guiding guests smoothly from doorway up toward the bar!
  px(ctx, 292, 214, 56, 152, '#9E4C3A');
  px(ctx, 296, 218, 48, 144, '#C97B56');
  px(ctx, 302, 224, 36, 132, '#EED6B0');
  for (let ry = 234; ry < 346; ry += 24) {
    px(ctx, 314, ry, 12, 10, '#3B5C52');
    px(ctx, 317, ry + 3, 6, 4, '#F2C14E');
  }

  // Checkerboard Cream & Sage Tiles behind Bar Counter
  for (let tx = 208; tx < 538; tx += 16) {
    for (let ty = 110; ty < 166; ty += 16) {
      const dark = (((tx - 208) / 16 + (ty - 110) / 16) % 2) === 0;
      px(ctx, tx, ty, 16, 16, dark ? '#D8D2C0' : '#EFE9DA');
    }
  }

  // ========================================================
  // 1. RECIPE MENU WALL (3 Chalkboards: Watch / GPS / Solstice!)
  // ========================================================
  const drawMenuBoard = (mx, my, mw, mh, accent, lit = false) => {
    px(ctx, mx - 2, my - 2, mw + 4, mh + 4, '#5C3C24');
    px(ctx, mx, my, mw, mh, lit ? '#1C3930' : '#26332F');
    strokePxRect(ctx, mx, my, mw, mh, lit ? '#F2C14E' : '#7A5638', lit ? 2 : 1);
    px(ctx, mx + 6, my + 7, mw - 12, 3, accent);
    px(ctx, mx + 6, my + 14, mw - 16, 2, '#EAE4D4');
    px(ctx, mx + 6, my + 20, mw - 20, 2, '#D5CEBC');
    px(ctx, mx + 6, my + 26, mw - 14, 2, '#EAE4D4');
    px(ctx, mx + 6, my + 32, mw - 24, 2, '#9DC4B0');
  };

  drawMenuBoard(214, 26, 58, 44, '#F2C14E', recipeJustHung || brewGlow);
  drawMenuBoard(282, 24, 60, 46, '#7DD3FC', recipeJustHung);
  drawMenuBoard(352, 26, 56, 44, '#F5B692', false);

  if (recipeJustHung) {
    const spark = Math.floor(effTick / 10) % 2 === 0;
    px(ctx, 264, 20, 12, 10, '#C7871A');
    px(ctx, 267, 22, 6, 6, spark ? '#FFF6B8' : '#F2C14E');
  }

  // Small mug & syrup shelf tucked below chalkboards
  px(ctx, 218, 82, 186, 4, '#6E482A');
  px(ctx, 228, 74, 7, 8, '#FAF4E4');
  px(ctx, 238, 74, 7, 8, '#E0A84E');
  px(ctx, 248, 74, 7, 8, '#95C2B4');
  px(ctx, 372, 72, 6, 10, '#8A4F2B'); // syrup bottle
  px(ctx, 381, 72, 6, 10, '#2F6F5B');

  // ========================================================
  // 2. FRONT ESPRESSO BAR COUNTER & PASTRY CASE
  // ========================================================
  px(ctx, 210, 164, 336, 8, 'rgba(34, 24, 16, 0.22)');
  px(ctx, 210, 136, 210, 30, '#865734');
  px(ctx, 210, 134, 210, 8, '#CFA478');
  px(ctx, 214, 146, 202, 16, '#72482A');
  for (let sx = 222; sx < 408; sx += 14) {
    px(ctx, sx, 146, 4, 16, '#9B6B44');
  }

  // Double-group espresso machine + tall hopper coffee grinder
  px(ctx, 216, 118, 12, 20, '#333C42'); // grinder base
  px(ctx, 218, 111, 8, 8, '#6B4528');  // bean hopper
  px(ctx, 232, 118, 38, 22, '#536068');
  px(ctx, 234, 120, 34, 8, '#CBD5E1');
  px(ctx, 238, 128, 8, 9, '#2D3748');
  px(ctx, 252, 128, 8, 9, '#2D3748');
  px(ctx, 239, 134, 6, 5, '#FFFFFF');
  px(ctx, 253, 134, 6, 5, '#FFFFFF');
  // Rising espresso steam
  const sPhase = Math.floor(effTick / 10) % 5;
  px(ctx, 242, 112 - sPhase, 3, brewGlow ? 5 : 3, 'rgba(255,253,245,0.88)');
  px(ctx, 255, 114 - ((sPhase + 2) % 5), 3, 3, 'rgba(255,253,245,0.72)');
  if (brewGlow) px(ctx, 248, 104 - sPhase, 4, 4, '#FDE68A');

  // Copper pour-over stand, stacked cups & POS register
  px(ctx, 278, 125, 14, 13, '#B87333');
  px(ctx, 356, 126, 10, 10, '#FAF6EC');
  px(ctx, 368, 128, 10, 8, '#E6D6B8');
  px(ctx, 388, 124, 18, 14, '#3B444A');
  px(ctx, 391, 127, 12, 6, '#9AE6B4');

  // Glass Pastry Display Case (Bagel, Roman Shield Biscuit, Croissant)
  px(ctx, 422, 132, 124, 34, '#7E5231');
  px(ctx, 422, 120, 124, 24, '#CFE8EE');
  px(ctx, 424, 122, 120, 20, '#FBF6E8');
  strokePxRect(ctx, 422, 120, 124, 24, '#5A7B84', 2);
  drawPixelPastry(ctx, 434, 126, 'bagel');
  drawPixelPastry(ctx, 476, 126, 'shield');
  drawPixelPastry(ctx, 518, 126, 'croissant');
  px(ctx, 430, 123, 18, 2, 'rgba(255,255,255,0.85)');
  px(ctx, 492, 123, 22, 2, 'rgba(255,255,255,0.85)');

  // ========================================================
  // 3. OAK COFFEE BEAN JAR SHELF (East Wall — Sky's 5 Beans!)
  // ========================================================
  px(ctx, 560, 198, 52, 130, '#6B4528');
  px(ctx, 564, 202, 44, 122, '#8F603B');
  const jarColors = ['#C48B4B', '#9E6230', '#7E4924', '#63371B', '#4B2814'];
  jarColors.forEach((col, i) => {
    const jy = 208 + i * 21;
    px(ctx, 566, jy + 15, 40, 3, '#5C3B22');
    px(ctx, 572, jy + 2, 14, 13, '#E8F4F6');
    px(ctx, 574, jy + 5, 10, 9, col);
    px(ctx, 573, jy, 12, 3, '#C79B6E');
    px(ctx, 590, jy + 4, 12, 9, '#FFFDF6');
    px(ctx, 592, jy + 7, 8, 2, '#C7871A');
  });
  px(ctx, 572, 312, 16, 12, '#7DD3FC');
  px(ctx, 574, 314, 12, 8, '#3B2820');

  // ========================================================
  // 4. COZY WINDOW CHAT TABLES (West Nook — Cove's Table!)
  // ========================================================
  px(ctx, 60, 206, 152, 104, '#C2854E');
  px(ctx, 66, 212, 140, 92, '#DDB07B');
  px(ctx, 72, 218, 128, 80, '#E9CAA0');

  // Chairs & main round table
  px(ctx, 104, 238, 18, 22, '#7B4F2C');
  px(ctx, 106, 240, 14, 16, '#A36D40');
  px(ctx, 166, 238, 18, 22, '#7B4F2C');
  px(ctx, 168, 240, 14, 16, '#A36D40');

  px(ctx, 128, 266, 32, 6, 'rgba(34,24,16,0.22)');
  px(ctx, 141, 254, 6, 15, '#5C3A21');
  px(ctx, 124, 234, 40, 26, '#8F5B32');
  px(ctx, 126, 232, 36, 22, '#B67D4B');
  px(ctx, 130, 235, 28, 16, '#C8925E');
  px(ctx, 131, 240, 7, 6, '#FFFFFF');
  px(ctx, 132, 241, 5, 3, '#7C5134');
  px(ctx, 150, 242, 7, 6, '#FFFFFF');
  px(ctx, 151, 243, 5, 3, '#7C5134');
  px(ctx, 140, 236, 8, 9, '#FFF8DF');

  // Cozy North-West reading table + armchair
  px(ctx, 66, 140, 34, 22, '#8F5B32');
  px(ctx, 68, 138, 30, 18, '#B67D4B');
  px(ctx, 78, 142, 8, 8, '#5E9C62');
  px(ctx, 108, 138, 20, 22, '#8E493B'); // velvet reading chair
  px(ctx, 111, 141, 14, 14, '#B06250');

  // ========================================================
  // 5. UNIFIED "▶ 工作实录" ENTRANCE PLAQUE, VINYL CABINET & EXIT
  // ========================================================
  // Unified bronze-trimmed proof-of-work stand beside entrance
  px(ctx, 142, 338, 48, 34, '#4B3627');
  px(ctx, 145, 341, 42, 26, '#23322E');
  strokePxRect(ctx, 145, 341, 42, 26, '#D9A53E', 1);
  // Crisp golden ▶ icon on plaque!
  px(ctx, 151, 347, 3, 10, '#F2C14E');
  px(ctx, 154, 349, 3, 6, '#F2C14E');
  px(ctx, 157, 351, 2, 2, '#F2C14E');
  px(ctx, 163, 348, 18, 3, '#FFFDF5');
  px(ctx, 163, 354, 14, 2, '#B6CEC3');

  // Vintage Vinyl & Book Cabinet (bottom-right)
  px(ctx, 434, 340, 72, 42, '#6E482C');
  px(ctx, 438, 344, 64, 34, '#8A5C39');
  px(ctx, 444, 348, 22, 16, '#2D3748');
  px(ctx, 448, 351, 10, 10, '#111827');
  px(ctx, 452, 355, 2, 2, '#E6B84C');
  px(ctx, 474, 348, 5, 16, '#C7871A');
  px(ctx, 480, 350, 5, 14, '#3B4CCA');
  px(ctx, 486, 347, 5, 17, '#B85541');
  px(ctx, 492, 351, 5, 13, '#23704D');
  // Subtle floating musical note above turntable
  if (!state.reducedMotion) {
    const noteY = 334 - (Math.floor(effTick / 18) % 6);
    px(ctx, 456, noteY, 2, 6, '#F2C14E');
    px(ctx, 454, noteY + 4, 3, 3, '#F2C14E');
  }

  // Potted Monstera Plants
  drawPottedPlant(ctx, 24, 118);
  drawPottedPlant(ctx, 24, 350);
  drawPottedPlant(ctx, 590, 118);
  drawPottedPlant(ctx, 580, 350);

  // South Exit Doorway & Garden Glimpse (day/dusk/night synced)
  px(ctx, 282, 386, 76, 26, '#8F5B32');
  px(ctx, 288, 388, 64, 18, '#C88D55');
  px(ctx, 294, 392, 52, 10, '#E8C58E');
  px(ctx, 286, 408, 68, 8, period === 'night' ? '#253552' : (period === 'dusk' ? '#D6B08E' : '#D7E5C8'));

  // Cozy evening interior ambience tint + bright warm brass pendant lamp pools
  if (period === 'night') {
    ctx.fillStyle = 'rgba(22, 15, 32, 0.16)';
    ctx.fillRect(16, 110, 608, 294);
  } else if (period === 'dusk') {
    ctx.fillStyle = 'rgba(180, 92, 42, 0.06)';
    ctx.fillRect(16, 110, 608, 294);
  }

  // Hanging Brass Pendant Lamps
  drawPendantLamp(ctx, 144, 46, period);
  drawPendantLamp(ctx, 314, 38, period);
  drawPendantLamp(ctx, 482, 42, period);
}

export function createCafeScene({
  cafeData,
  onExitToEstate,
  onOpenStation,
  onShowToast
}) {
  const { width, height, spawn, exitZone } = cafeData.room;

  let activeRecipeId = cafeData.defaultRecipeId || cafeData.recipes[0].recipeId;
  let activePartnerName = 'Cove';

  // Live choreography state: 'idle' | 'chat' | 'deliver' | 'brew' | 'done'
  let showPhase = 'idle';
  let showTimer = 0;
  let bubbleIdx = 0;
  let recipeJustHung = false;
  // Easter Egg 02: count ONLY actual entries into Breeze's 'deliver' phase (2nd delivery -> Cantonese)
  let breezeDeliverCount = 0;
  let demoRunCount = 0;
  let recipePinnedByUser = false;

  const breezeHome = { x: 224, y: 212 };
  const breezePos = { x: breezeHome.x, y: breezeHome.y, facing: 'right', moving: false, holding: null };
  let playerSeatedPos = null;

  function getActiveRecipe() {
    return cafeData.recipes.find((r) => r.recipeId === activeRecipeId) || cafeData.recipes[0];
  }

  const solids = [
    { x: 16, y: 16, w: 608, h: 98 },
    { x: 208, y: 120, w: 342, h: 48 },
    { x: 556, y: 196, w: 60, h: 136 },
    { x: 118, y: 230, w: 50, h: 34 },
    { x: 64, y: 136, w: 66, h: 28 },
    { x: 432, y: 338, w: 74, h: 46 }
  ];

  function startLiveChatShowcase(partnerName, opts = {}) {
    if (partnerName) activePartnerName = partnerName;
    if (!opts.keepCurrent && !recipePinnedByUser && demoRunCount > 0 && cafeData.recipes.length > 1) {
      const idx = cafeData.recipes.findIndex((r) => r.recipeId === activeRecipeId);
      const nextRec = cafeData.recipes[(idx + 1) % cafeData.recipes.length];
      activeRecipeId = nextRec.recipeId;
    }
    recipePinnedByUser = false;
    demoRunCount += 1;
    showPhase = 'chat';
    showTimer = 0;
    bubbleIdx = 0;
    playerSeatedPos = { x: 176, y: 254 };
    breezePos.holding = null;
    if (onShowToast) onShowToast('chat-started', getActiveRecipe());
  }

  function skipShowcase() {
    if (showPhase === 'idle') return;
    showPhase = 'idle';
    playerSeatedPos = null;
    breezePos.x = breezeHome.x;
    breezePos.y = breezeHome.y;
    breezePos.moving = false;
    breezePos.holding = null;
    recipeJustHung = true;
    if (onShowToast) onShowToast('recipe-hung', getActiveRecipe());
  }

  const triggerZones = [
    {
      id: 'exit-to-garden',
      x: exitZone.x,
      y: exitZone.y,
      w: exitZone.w,
      h: exitZone.h,
      canTrigger: () => showPhase === 'idle',
      onTrigger: () => onExitToEstate()
    }
  ];

  const interactables = [
    {
      id: 'chat-table',
      x: 144,
      y: 248,
      interactX: 176,
      interactY: 266,
      promptX: 144,
      promptY: 206,
      radius: 68,
      hitRect: { x: 90, y: 214, w: 112, h: 80 },
      promptLabel: (lang) =>
        showPhase === 'idle'
          ? (lang === 'zh' ? 'E / 点击坐下 · 看 15 秒对话酿配方演示' : 'E / Sit · Watch 15s Chat-to-Recipe Demo')
          : null,
      onInteract: () => {
        if (showPhase === 'idle') {
          startLiveChatShowcase(activePartnerName);
        } else {
          onOpenStation('chat-table', { partner: activePartnerName, recipeId: activeRecipeId });
        }
      }
    },
    {
      id: 'recipe-wall',
      x: 314,
      y: 134,
      interactX: 314,
      interactY: 186,
      promptX: 314,
      promptY: 82,
      radius: 76,
      hitRect: { x: 210, y: 24, w: 206, h: 146 },
      promptLabel: (lang) =>
        recipeJustHung
          ? (lang === 'zh' ? '★ 新配方已挂墙！E / 点击翻阅三套配方' : '★ Recipe Ready! E / Open Menu Wall')
          : (lang === 'zh' ? 'E / 点击看吧台配方墙（腕表 / 冰芯 / 冬至）' : 'E / Menu Wall (Watch / Ice Cores / Solstice)'),
      onInteract: () => onOpenStation('recipe-wall', { recipeId: activeRecipeId })
    },
    {
      id: 'pastry-case',
      x: 480,
      y: 138,
      interactX: 478,
      interactY: 186,
      promptX: 482,
      promptY: 102,
      radius: 72,
      hitRect: { x: 420, y: 84, w: 128, h: 86 },
      promptLabel: (lang) => (lang === 'zh' ? 'E / 点击点心柜 · 按题型烘焙（贝果与盾牌饼）' : 'E / Pastry Case · Prompt Adaptations'),
      onInteract: () => onOpenStation('pastry-case', { recipeId: activeRecipeId })
    },
    {
      id: 'bean-shelf',
      x: 562,
      y: 262,
      interactX: 520,
      interactY: 266,
      promptX: 564,
      promptY: 192,
      radius: 72,
      hitRect: { x: 526, y: 196, w: 88, h: 132 },
      promptLabel: (lang) => (lang === 'zh' ? 'E / 点击豆罐架 · 翻当天 5 颗表达豆' : 'E / Bean Shelf · 5 Story Pocket Cards'),
      onInteract: () => onOpenStation('bean-shelf', { recipeId: activeRecipeId })
    },
    {
      id: 'door-plaque',
      x: 164,
      y: 356,
      interactX: 204,
      interactY: 360,
      promptX: 166,
      promptY: 332,
      radius: 56,
      hitRect: { x: 136, y: 334, w: 62, h: 48 },
      promptLabel: (lang) => (lang === 'zh' ? 'E / 点击 ▶ 工作实录 · 咖啡馆说明与真实记录' : 'E / ▶ Proof of Work · About & Records'),
      onInteract: () => onOpenStation('door-plaque', { recipeId: activeRecipeId })
    }
  ];

  return {
    id: 'language-cafe',
    width,
    height,
    spawn,
    fitRoom: true,
    characterScale: 2,
    backdropColor: '#2B2018',
    solids,
    triggerZones,
    interactables,
    startLiveChatShowcase,
    skipShowcase,
    setPartner(name) {
      activePartnerName = name;
    },
    setActiveRecipe(recipeId) {
      activeRecipeId = recipeId;
      recipePinnedByUser = true;
    },
    getShowcaseState() {
      return { showPhase, recipeJustHung, activePartnerName, activeRecipeId, recipe: getActiveRecipe() };
    },
    isShowcasePlaying() {
      return showPhase !== 'idle';
    },
    getCameraFocus() {
      if (showPhase === 'chat') return { x: 158, y: 230 };
      if (showPhase === 'deliver') return { x: breezePos.x, y: Math.max(150, breezePos.y - 12) };
      if (showPhase === 'brew') return { x: 314, y: 126 };
      if (showPhase === 'done') return { x: 268, y: 196 };
      return null;
    },
    update(dt, tick, player, state) {
      if (showPhase === 'idle') {
        breezePos.moving = false;
        breezePos.holding = null;
        return;
      }

      if (showPhase === 'chat' && playerSeatedPos) {
        player.x += (playerSeatedPos.x - player.x) * Math.min(1, dt * 10);
        player.y += (playerSeatedPos.y - player.y) * Math.min(1, dt * 10);
        player.facing = 'left';
      }

      const bubbles = getActiveRecipe().animationBubbles;
      showTimer += dt;

      if (showPhase === 'chat') {
        const stepDuration = state.reducedMotion ? 1.5 : 2.3;
        if (showTimer >= stepDuration) {
          showTimer = 0;
          bubbleIdx += 1;
          if (bubbleIdx >= bubbles.length) {
            showPhase = 'deliver';
            breezeDeliverCount += 1;
            showTimer = 0;
            playerSeatedPos = null;
            if (state.reducedMotion) {
              breezePos.x = 252;
              breezePos.y = 214;
              breezePos.facing = 'right';
              breezePos.moving = false;
            } else {
              breezePos.x = 190;
              breezePos.y = 248;
              breezePos.moving = true;
            }
            breezePos.holding = 'slip';
          }
        }
      } else if (showPhase === 'deliver') {
        const targetX = 314;
        const targetY = 182;
        if (state.reducedMotion) {
          breezePos.x = 252;
          breezePos.y = 214;
          breezePos.facing = 'right';
          breezePos.moving = false;
          if (showTimer >= 1.25) {
            breezePos.x = targetX;
            breezePos.y = targetY;
            breezePos.facing = 'up';
            showPhase = 'brew';
            showTimer = 0;
          }
        } else {
          const dx = targetX - breezePos.x;
          const dy = targetY - breezePos.y;
          const dist = Math.hypot(dx, dy);
          const speed = 125;
          if (dist <= 6) {
            breezePos.x = targetX;
            breezePos.y = targetY;
            breezePos.facing = 'up';
            breezePos.moving = false;
            showPhase = 'brew';
            showTimer = 0;
          } else {
            breezePos.x += (dx / dist) * speed * dt;
            breezePos.y += (dy / dist) * speed * dt;
            breezePos.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : 'up';
            breezePos.moving = true;
          }
        }
      } else if (showPhase === 'brew') {
        if (showTimer >= (state.reducedMotion ? 0.8 : 2.2)) {
          recipeJustHung = true;
          showPhase = 'done';
          showTimer = 0;
          breezePos.holding = null;
          if (onShowToast) onShowToast('recipe-hung', getActiveRecipe());
        }
      } else if (showPhase === 'done') {
        const dx = breezeHome.x - breezePos.x;
        const dy = breezeHome.y - breezePos.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 5) {
          breezePos.x = breezeHome.x;
          breezePos.y = breezeHome.y;
          breezePos.facing = 'right';
          breezePos.moving = false;
          showPhase = 'idle';
        } else {
          breezePos.x += (dx / dist) * 105 * dt;
          breezePos.y += (dy / dist) * 105 * dt;
          breezePos.facing = 'left';
          breezePos.moving = true;
        }
      }
    },
    renderBackground(ctx, tick, state) {
      drawCafeInterior(ctx, tick, state, recipeJustHung, showPhase === 'brew');
    },
    collectDrawables(drawables, tick, state, nearest) {
      const animFrame = state.reducedMotion ? 0 : Math.floor(tick / 12) % 2;

      cafeData.staff.forEach((npc) => {
        if (npc.id === 'breeze') {
          drawables.push({
            y: breezePos.y,
            draw: (c) => drawCharacter(c, breezePos.x, breezePos.y, {
              facing: breezePos.facing,
              frame: animFrame,
              moving: breezePos.moving,
              palette: npc.palette,
              scale: 2,
              holding: breezePos.holding,
              nameTag: npc.name
            })
          });
          return;
        }

        const isNearStation = nearest && nearest.id === npc.stationId;
        const displayName = npc.id === 'cove' ? activePartnerName : npc.name;
        drawables.push({
          y: npc.y,
          draw: (c) => drawCharacter(c, npc.x, npc.y, {
            facing: npc.facing,
            frame: 0,
            moving: false,
            palette: npc.palette,
            scale: 2,
            holding: npc.id === 'juniper' && showPhase === 'brew' ? 'cup' : null,
            highlight: isNearStation,
            nameTag: displayName
          })
        });
      });
    },
    renderOverlay(ctx, tick, state, nearest) {
      const lang = state.lang;

      // Clean, restrained zone labels (zero clutter on furniture)
      const tags = [
        { x: 144, y: 298, id: 'chat-table', text: lang === 'zh' ? '临窗聊天桌' : 'Chat Table', accent: '#3E5C50' },
        { x: 314, y: 174, id: 'recipe-wall', text: recipeJustHung ? (lang === 'zh' ? '★ 咖啡配方墙' : '★ Recipe Wall') : (lang === 'zh' ? '咖啡配方墙' : 'Recipe Wall'), accent: '#23704D' },
        { x: 482, y: 174, id: 'pastry-case', text: lang === 'zh' ? '题型点心柜' : 'Pastry Case', accent: '#B85541' },
        { x: 564, y: 334, id: 'bean-shelf', text: lang === 'zh' ? '表达豆罐架' : 'Bean Cards', accent: '#6D5696' },
        { x: 166, y: 378, id: 'door-plaque', text: lang === 'zh' ? '▶ 工作实录' : '▶ Proof of Work', accent: '#8F623E' }
      ];

      ctx.font = 'bold 9.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      tags.forEach((tg) => {
        const isNear = nearest && nearest.id === tg.id;
        const tw = Math.ceil(ctx.measureText(tg.text).width) + 12;
        const tx = Math.round(tg.x - tw / 2);
        const ty = Math.round(tg.y);
        px(ctx, tx, ty, tw, 15, isNear ? tg.accent : 'rgba(255, 252, 245, 0.9)');
        strokePxRect(ctx, tx, ty, tw, 15, tg.accent, 1);
        ctx.fillStyle = isNear ? '#FFFFFF' : '#2D231B';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tg.text, Math.round(tg.x), ty + 8);
      });

      ctx.font = 'bold 9px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillStyle = '#4B3624';
      ctx.textAlign = 'center';
      ctx.fillText(lang === 'zh' ? '↓ 走出到花园' : '↓ Walk Out', 320, 398);

      // Live topic-synced speech bubbles!
      if (showPhase === 'chat') {
        const bubbles = getActiveRecipe().animationBubbles;
        const b = bubbles[Math.min(bubbleIdx, bubbles.length - 1)];
        const isUser = b.speaker === 'learner';
        drawCafeSpeechBubble(
          ctx,
          isUser ? 190 : 120,
          212,
          isUser
            ? (lang === 'zh' ? `你 · ${bubbleIdx + 1}/${bubbles.length}` : `You · ${bubbleIdx + 1}/${bubbles.length}`)
            : activePartnerName,
          b.text,
          isUser ? '#3550C4' : '#3E5C50'
        );
      } else if (showPhase === 'deliver') {
        const isCantoneseBeat = breezeDeliverCount === 2;
        drawCafeSpeechBubble(
          ctx,
          breezePos.x,
          breezePos.y - 40,
          'Breeze',
          isCantoneseBeat
            ? '唔该借借！！'
            : (lang === 'zh' ? '收到对话纸条！送给 Juniper 整理配方～' : 'Order slip ready! Bringing it to Juniper!'),
          '#2E7480'
        );
      } else if (showPhase === 'brew') {
        drawCafeSpeechBubble(
          ctx,
          314,
          76,
          'Juniper',
          lang === 'zh' ? '整理逐轮改写 + 完整稿 + 5 颗表达豆… 挂墙完成！' : 'Brewing edits + full story + 5 beans… Hung on wall!',
          '#C7871A'
        );
      }
    }
  };
}
