/**
 * Daily Post (每日邮局) — Orderly, Symmetrical Vintage Post Office Interior (640 x 420).
 *
 * Clean chronological left-to-right / clockwise order with generous central breathing room:
 *   North Wall:  Split-Flap Dispatch Board (L)  |  Brass Clock & Title (C)  |  3-Pane Weather Window (R)
 *   Row 1 (N):   08:00 Morning Check-In (NW)    |  Open Hall                |  17:00 Weather & Shaped Outfit Rack (NE)
 *   Row 2 (Mid): 08:05 Speaking Review (W)      |  Clean Postal Runner Rug  |  22:00 ZPD Reading & Press Desk (E)
 *   Row 3 (S):   ▶ Proof of Work (SW)           |  South Garden Exit        |  Sunday Archive Postbox (SE)
 */
import { px, strokePxRect, drawCharacter } from './pixelArt.js';
import { t } from '../i18n.js';

function drawPostBubble(ctx, cx, bottomY, speaker, text, accent = '#245547') {
  ctx.font = 'bold 10.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  const maxChars = 26;
  const lines = [];
  let rest = text;
  while (rest.length > maxChars && lines.length < 2) {
    lines.push(rest.slice(0, maxChars).trim());
    rest = rest.slice(maxChars).trim();
  }
  if (rest) lines.push(rest.length > maxChars ? rest.slice(0, maxChars - 1) + '…' : rest);

  let tw = ctx.measureText(speaker).width;
  lines.forEach((ln) => { tw = Math.max(tw, ctx.measureText(ln).width); });

  const w = Math.min(256, Math.max(120, Math.ceil(tw) + 20));
  const h = 21 + lines.length * 14;
  const x = Math.max(12, Math.min(640 - w - 12, Math.round(cx - w / 2)));
  const y = Math.max(12, Math.round(bottomY - h));

  px(ctx, x + 2, y + 2, w, h, 'rgba(18, 22, 26, 0.28)');
  px(ctx, x, y, w, h, '#FFFDF8');
  strokePxRect(ctx, x, y, w, h, accent, 2);

  px(ctx, x + 2, y + 2, w - 4, 13, accent);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 9px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(speaker, x + 7, y + 9);

  ctx.fillStyle = '#20262B';
  ctx.font = 'bold 10.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  lines.forEach((ln, idx) => ctx.fillText(ln, x + 8, y + 23 + idx * 13));

  const tailX = Math.max(x + 10, Math.min(x + w - 14, Math.round(cx)));
  px(ctx, tailX - 3, y + h, 6, 4, '#FFFDF8');
  px(ctx, tailX - 1, y + h + 3, 2, 2, accent);
}

function drawPillarPostbox(ctx, x, y, bodyColor, darkColor, highlightColor) {
  px(ctx, x + 2, y + 32, 20, 4, 'rgba(20, 26, 24, 0.22)');
  px(ctx, x + 1, y + 28, 22, 6, darkColor);
  px(ctx, x + 3, y + 9, 18, 20, bodyColor);
  px(ctx, x + 5, y + 10, 3, 18, highlightColor);
  px(ctx, x + 18, y + 10, 3, 18, darkColor);
  px(ctx, x + 2, y + 6, 20, 3, darkColor);
  px(ctx, x + 4, y + 3, 16, 3, bodyColor);
  px(ctx, x + 7, y + 1, 10, 2, highlightColor);
  px(ctx, x + 6, y + 12, 12, 3, '#241D18');
  px(ctx, x + 5, y + 11, 14, 1, '#E0B45A');
  px(ctx, x + 7, y + 18, 10, 7, '#FFFDF5');
  strokePxRect(ctx, x + 7, y + 18, 10, 7, '#D4A44C', 1);
}

/**
 * Detailed Pixel-Art Garment Rack:
 * Draws clearly recognizable clothes with brass hangers, shoulders, sleeves, collar/lapels, buttons,
 * knit sweater neckline/cuffs, two-legged trousers, and a draped fringed scarf!
 */
function drawDetailedGarmentRack(ctx, rx, ry) {
  // Standing mahogany & brass frame (width: 88, height: 42)
  px(ctx, rx, ry, 88, 3, '#4E311E');
  px(ctx, rx + 2, ry + 3, 84, 2, '#D8AA4E'); // polished brass hanging rod
  px(ctx, rx + 2, ry, 3, 38, '#4E311E');    // left upright
  px(ctx, rx + 83, ry, 3, 38, '#4E311E');   // right upright
  px(ctx, rx, ry + 35, 8, 3, '#3B2314');    // left foot
  px(ctx, rx + 80, ry + 35, 8, 3, '#3B2314');

  // --- Garment 1: Slate-Blue Collared Trench Coat (x: rx+8..rx+34) ---
  const cx = rx + 21;
  // Brass hanger hook & wooden shoulder slope
  px(ctx, cx - 1, ry + 2, 2, 4, '#E2B75B');
  px(ctx, cx - 7, ry + 6, 14, 2, '#9A6C42');
  // Coat shoulders & torso
  px(ctx, cx - 10, ry + 8, 20, 4, '#4F6E82');
  px(ctx, cx - 7, ry + 12, 14, 20, '#5B7D92');
  // Left & Right distinct sleeves with dark seam lines & cuffs
  px(ctx, cx - 12, ry + 10, 4, 17, '#4F6E82');
  px(ctx, cx - 8, ry + 12, 1, 14, '#364F5E'); // left arm seam
  px(ctx, cx - 12, ry + 25, 4, 2, '#364F5E'); // left cuff
  px(ctx, cx + 8, ry + 10, 4, 17, '#4F6E82');
  px(ctx, cx + 7, ry + 12, 1, 14, '#364F5E'); // right arm seam
  px(ctx, cx + 8, ry + 25, 4, 2, '#364F5E');  // right cuff
  // V-shaped collar/lapels showing cream inner shirt
  px(ctx, cx - 3, ry + 8, 6, 5, '#F6EFE0');
  px(ctx, cx - 5, ry + 9, 2, 6, '#364F5E');
  px(ctx, cx + 3, ry + 9, 2, 6, '#364F5E');
  // Waist belt & double-breasted buttons
  px(ctx, cx - 7, ry + 20, 14, 2, '#364F5E');
  px(ctx, cx - 1, ry + 20, 2, 2, '#E0B45A'); // brass belt buckle
  px(ctx, cx - 3, ry + 15, 2, 2, '#2B3E4B');
  px(ctx, cx + 1, ry + 15, 2, 2, '#2B3E4B');
  px(ctx, cx - 3, ry + 25, 2, 2, '#2B3E4B');
  px(ctx, cx + 1, ry + 25, 2, 2, '#2B3E4B');

  // --- Garment 2: Cream Crew-Neck Knit Sweater (x: rx+39..rx+61) ---
  const sx = rx + 50;
  px(ctx, sx - 1, ry + 2, 2, 4, '#E2B75B');
  px(ctx, sx - 6, ry + 6, 12, 2, '#9A6C42');
  // Shoulders & torso
  px(ctx, sx - 9, ry + 8, 18, 4, '#ECE2CE');
  px(ctx, sx - 6, ry + 12, 12, 15, '#F5EFE1');
  // Rounded crew neckline cutout
  px(ctx, sx - 3, ry + 8, 6, 3, '#D5C9B2');
  px(ctx, sx - 2, ry + 8, 4, 2, '#5E5346');
  // Left & Right knit sleeves with ribbed cuffs
  px(ctx, sx - 11, ry + 10, 4, 15, '#ECE2CE');
  px(ctx, sx - 7, ry + 12, 1, 12, '#C8BCA4');
  px(ctx, sx - 11, ry + 23, 4, 2, '#C8BCA4');
  px(ctx, sx + 7, ry + 10, 4, 15, '#ECE2CE');
  px(ctx, sx + 6, ry + 12, 1, 12, '#C8BCA4');
  px(ctx, sx + 7, ry + 23, 4, 2, '#C8BCA4');
  // Horizontal ribbed knit waist hem
  px(ctx, sx - 6, ry + 25, 12, 2, '#D3C6AE');

  // --- Garment 3: Charcoal Trousers + Draped Moss Scarf (x: rx+65..rx+82) ---
  const tx = rx + 71;
  px(ctx, tx - 1, ry + 2, 2, 4, '#E2B75B');
  px(ctx, tx - 5, ry + 7, 10, 2, '#9A6C42'); // trouser clip bar
  // Waistband + two distinct trouser legs!
  px(ctx, tx - 5, ry + 9, 10, 4, '#363F47');
  px(ctx, tx - 5, ry + 13, 4, 18, '#414B54'); // left leg
  px(ctx, tx + 1, ry + 13, 4, 18, '#38414A'); // right leg
  // Draped moss-green scarf with tassels on right post!
  px(ctx, rx + 80, ry + 6, 7, 4, '#6A9173');
  px(ctx, rx + 81, ry + 10, 5, 13, '#7BA384');
  px(ctx, rx + 81, ry + 23, 2, 3, '#E8DFCE'); // tassel 1
  px(ctx, rx + 84, ry + 23, 2, 3, '#E8DFCE'); // tassel 2
}

/**
 * 08:05 Speaking Review Nook (West Wing — x: 24..140, y: 222..322):
 * Inward-facing (EAST toward central rug) walnut-and-oak counter with a freestanding
 * wooden A-frame cork easel on legs, a small lived-in card-tin & plant shelf against the west wall,
 * properly scaled tabletop props (tiny mic, opened wax-sealed Café envelope, pocket notebook,
 * Café takeaway cup + pastry napkin), a pulled-out wooden chair, and a leaning canvas mail satchel.
 */
function drawSpeakingReviewDesk(ctx, effTick, reducedMotion) {
  // --- 1. Back-Wall Upper: Freestanding Wooden A-Frame Cork Easel on Real Legs (x: 24..60, y: 218..265) ---
  // Floor cast shadow under easel feet
  px(ctx, 27, 263, 30, 3, 'rgba(20, 28, 26, 0.2)');
  // Angled walnut A-frame legs + horizontal bracing rail
  px(ctx, 30, 251, 3, 14, '#4E311E');
  px(ctx, 28, 260, 3, 5, '#3D2516');
  px(ctx, 51, 251, 3, 14, '#4E311E');
  px(ctx, 53, 260, 3, 5, '#3D2516');
  px(ctx, 32, 257, 20, 2, '#5C3A23');
  // Top easel crown peg
  px(ctx, 40, 218, 4, 4, '#4E311E');
  // Wooden ledge + framed warm cork pinboard (NO dark blackboard!)
  px(ctx, 25, 222, 34, 30, '#5C3A23');
  px(ctx, 28, 225, 28, 24, '#C8A270');
  strokePxRect(ctx, 28, 225, 28, 24, '#8A5E35', 1);
  px(ctx, 24, 250, 36, 3, '#6F482B'); // protruding easel ledge
  // Casually pinned miniature cards at slightly uneven heights (lived-in!)
  // Card 1 (top-left): crisp ivory "Aa" vocab card with red thumbtack
  px(ctx, 30, 228, 13, 11, '#FFFDF7');
  strokePxRect(ctx, 30, 228, 13, 11, '#94785B', 1);
  px(ctx, 36, 227, 2, 2, '#B84A39'); // red pushpin
  // Micro pixel "Aa"
  px(ctx, 33, 231, 2, 1, '#3B2314');
  px(ctx, 32, 232, 1, 4, '#3B2314');
  px(ctx, 35, 232, 1, 4, '#3B2314');
  px(ctx, 33, 234, 2, 1, '#3B2314');
  px(ctx, 38, 233, 3, 1, '#3B2314');
  px(ctx, 40, 234, 1, 2, '#3B2314');
  px(ctx, 38, 235, 2, 1, '#3B2314');
  px(ctx, 32, 237, 8, 1, '#C7871A');
  // Card 2 (top-right, offset slightly lower): tiny cream speech-bubble note
  px(ctx, 45, 230, 9, 7, '#FFF9EB');
  strokePxRect(ctx, 45, 230, 9, 7, '#4B6359', 1);
  px(ctx, 47, 233, 1, 1, '#C7871A');
  px(ctx, 49, 233, 1, 1, '#C7871A');
  px(ctx, 51, 233, 1, 1, '#C7871A');
  px(ctx, 46, 237, 2, 2, '#FFF9EB');
  // Card 3 (bottom-left, pale mint expression slip slightly crooked)
  px(ctx, 31, 241, 11, 6, '#E2F0E8');
  px(ctx, 33, 243, 6, 1, '#2D5A4C');
  px(ctx, 33, 245, 4, 1, '#6A8F82');
  // Card 4 (bottom-right, warm amber sticky note overlapping casually)
  px(ctx, 44, 240, 10, 7, '#F7D88B');
  px(ctx, 48, 239, 2, 2, '#245547'); // green pin
  px(ctx, 46, 243, 6, 1, '#8F5610');

  // --- 2. Back-Wall Lower: Compact Open Walnut Card-Tin & Plant Shelf (x: 26..58, y: 277..320) ---
  px(ctx, 27, 318, 30, 4, 'rgba(20, 28, 26, 0.22)');
  px(ctx, 26, 281, 32, 38, '#5C3A23');
  px(ctx, 25, 279, 34, 3, '#7C5133'); // top ledge
  // Corner wooden feet
  px(ctx, 27, 317, 4, 3, '#3D2516');
  px(ctx, 53, 317, 4, 3, '#3D2516');
  // Top surface props: tiny potted plant (left) + small stack of tied letters (right)
  px(ctx, 30, 274, 6, 5, '#B56345'); // terracotta pot
  px(ctx, 29, 273, 8, 2, '#C87556');
  px(ctx, 31, 269, 2, 4, '#3D7A56'); // leaves
  px(ctx, 34, 270, 3, 3, '#52966D');
  px(ctx, 29, 271, 2, 2, '#52966D');
  px(ctx, 42, 275, 11, 4, '#E8CFA0'); // tied letter bundle
  px(ctx, 43, 273, 10, 3, '#F6E7C8');
  px(ctx, 47, 273, 2, 6, '#B84A39'); // twine ribbon
  // Upper open cubby: uneven color-coded vocab card tins
  px(ctx, 29, 284, 26, 14, '#3B2416');
  px(ctx, 31, 288, 7, 10, '#2C6B57'); // teal tin
  px(ctx, 33, 292, 3, 1, '#E0B45A');
  px(ctx, 39, 289, 6, 9, '#C7871A');  // amber tin
  px(ctx, 41, 293, 2, 1, '#FFF8DF');
  px(ctx, 47, 287, 6, 11, '#A44437'); // terracotta box
  px(ctx, 49, 292, 2, 1, '#F6E7C8');
  // Lower open cubby: rolled speaking scripts leaning casually + small basket
  px(ctx, 29, 301, 26, 14, '#3B2416');
  px(ctx, 31, 306, 9, 9, '#C89B62');  // woven basket
  px(ctx, 32, 304, 7, 3, '#E8DFCE');  // sticking-out paper edge
  px(ctx, 43, 305, 3, 10, '#F5EFE0'); // vertical rolled script
  px(ctx, 43, 309, 3, 2, '#B84A39');
  px(ctx, 48, 307, 4, 8, '#E6DEC8');  // slightly shorter leaning scroll
  px(ctx, 49, 304, 3, 4, '#F5EFE0');

  // --- 3. Inward-Facing Vertical Counter (FACING EAST toward central rug, x: 68..114, y: 230..318) ---
  // Soft drop shadow along the rug-facing front edge & south end
  px(ctx, 72, 315, 44, 5, 'rgba(20, 28, 26, 0.22)');
  px(ctx, 113, 236, 4, 80, 'rgba(20, 28, 26, 0.14)');
  // Walnut south end-cap skirt (gives 3/4 desk height!)
  px(ctx, 70, 304, 42, 13, '#5C3A23');
  px(ctx, 74, 307, 34, 7, '#4A2E1B');
  strokePxRect(ctx, 74, 307, 34, 7, '#9A6F42', 1);
  // Desktop frame & warm honey-oak top surface with subtle wood plank grain
  px(ctx, 68, 230, 46, 76, '#6D462B');
  px(ctx, 71, 232, 39, 72, '#C99E6C');
  // Subtle vertical wood grain lines
  px(ctx, 81, 233, 1, 70, 'rgba(122, 82, 46, 0.22)');
  px(ctx, 94, 233, 1, 70, 'rgba(122, 82, 46, 0.22)');
  // Left (wall-side) darker wooden lip
  px(ctx, 69, 231, 3, 74, '#5A3821');
  // Right (RUG-FACING FRONT) raised oak overhang + polished brass edge rail!
  px(ctx, 108, 231, 4, 74, '#E6C28F');
  px(ctx, 112, 231, 2, 74, '#D4A44C');
  px(ctx, 71, 232, 39, 2, '#E6C28F');

  // --- 4. Realistically Scaled, Lived-in Tabletop Props (natural cluster, NOT rigid grid!) ---
  // (a) Upper-back corner: tiny stacked index cards (slightly askew) + yellow pencil
  px(ctx, 75, 237, 11, 7, '#EDE0C4');
  px(ctx, 77, 236, 11, 7, '#FFFDF7');
  strokePxRect(ctx, 77, 236, 11, 7, '#9B8265', 1);
  px(ctx, 79, 238, 6, 1, '#C7871A');
  px(ctx, 79, 240, 4, 1, '#7D6B59');
  // Tiny yellow pencil lying diagonally beside the cards
  px(ctx, 92, 240, 5, 1, '#EAB308');
  px(ctx, 96, 241, 4, 1, '#EAB308');
  px(ctx, 91, 240, 1, 1, '#F472B6'); // tiny pink eraser
  px(ctx, 100, 242, 1, 1, '#334155'); // pencil lead

  // (b) Compact vintage silver desk mic (real 6x11px scale!) angled near the chair
  const mx = 76;
  const my = 249;
  px(ctx, mx, my + 9, 7, 2, '#8A5E22');
  px(ctx, mx + 1, my + 8, 5, 2, '#D8AA4E');
  px(ctx, mx + 3, my + 5, 1, 4, '#64748B');
  px(ctx, mx + 1, my + 1, 5, 5, '#CBD5E1');
  px(ctx, mx + 2, my, 3, 1, '#E2E8F0');
  px(ctx, mx + 1, my + 3, 5, 1, '#475569');
  px(ctx, mx + 2, my + 2, 1, 1, '#FFFFFF');
  // Delicate 1px sound-wave ticks drifting right toward visitor chair
  const wavePulse = reducedMotion ? 1 : (Math.floor(effTick / 18) % 2);
  px(ctx, mx + 7, my + 2, 1, 3, wavePulse ? '#D97706' : '#E8B85A');
  px(ctx, mx + 9, my + 1, 1, 5, wavePulse ? '#E8B85A' : '#D97706');

  // (c) Working center (in front of chair): opened kraft Café envelope with peeking script + open pocket notebook
  const ex = 88;
  const ey = 260;
  px(ctx, ex + 1, ey + 9, 13, 2, 'rgba(30,22,16,0.16)');
  px(ctx, ex + 2, ey - 2, 9, 4, '#FFFDF7'); // peeking cream script sticking out!
  px(ctx, ex + 4, ey - 1, 5, 1, '#64748B');
  px(ctx, ex, ey + 1, 13, 8, '#E6C994');
  strokePxRect(ctx, ex, ey + 1, 13, 8, '#8C5E32', 1);
  px(ctx, ex + 2, ey + 3, 9, 1, '#B68952');
  px(ctx, ex + 5, ey + 4, 3, 3, '#B84A39'); // small red wax seal
  // Open ring-bound pocket notebook casually overlapping below-left
  const nx = 76;
  const ny = 272;
  px(ctx, nx, ny, 14, 9, '#FFFDF7');
  strokePxRect(ctx, nx, ny, 14, 9, '#6B5844', 1);
  px(ctx, nx + 7, ny + 1, 1, 7, '#94A3B8'); // spiral spine
  px(ctx, nx + 2, ny + 3, 4, 1, '#245547');
  px(ctx, nx + 2, ny + 5, 3, 1, '#94A3B8');
  px(ctx, nx + 9, ny + 3, 3, 1, '#C7871A');
  px(ctx, nx + 9, ny + 5, 4, 1, '#94A3B8');
  px(ctx, nx + 9, ny + 7, 3, 1, '#94A3B8');

  // (d) Lower corner: tiny Language Café takeaway coffee cup + small pastry napkin (casual breakfast feel!)
  const cx = 92;
  const cy = 289;
  px(ctx, cx - 10, cy + 3, 8, 6, '#FAF3E3'); // small folded paper napkin
  px(ctx, cx - 8, cy + 5, 4, 3, '#B87B3B');  // tiny café biscuit/cookie on napkin
  px(ctx, cx - 7, cy + 6, 1, 1, '#5C3A23');
  px(ctx, cx + 1, cy + 9, 7, 2, 'rgba(30,22,16,0.18)');
  px(ctx, cx + 1, cy + 2, 6, 8, '#FFFDF7');
  strokePxRect(ctx, cx + 1, cy + 2, 6, 8, '#8C745B', 1);
  px(ctx, cx, cy + 1, 8, 2, '#3B281B');      // coffee lid
  px(ctx, cx + 1, cy + 5, 6, 3, '#C7871A');  // amber Café sleeve
  const stOff = reducedMotion ? 0 : (Math.floor(effTick / 16) % 3);
  px(ctx, cx + 3, cy - 2 - stOff, 1, 2, 'rgba(255,253,245,0.85)');
  px(ctx, cx + 5, cy - 3 - ((stOff + 1) % 3), 1, 2, 'rgba(255,253,245,0.6)');

  // --- 5. Rug-Side Directional Wooden Chair (Facing LEFT into counter!) + Leaning Canvas Mail Satchel ---
  // Chair slightly off-center (y: 256..278) as if just used!
  const chx = 120;
  const chy = 256;
  px(ctx, chx + 1, chy + 19, 14, 4, 'rgba(20, 28, 26, 0.2)');
  // Chair legs
  px(ctx, chx + 1, chy + 14, 2, 7, '#4E311E');
  px(ctx, chx + 11, chy + 14, 2, 7, '#4E311E');
  // Warm cognac-leather cushioned seat facing LEFT toward counter (pops cleanly against cream floor!)
  px(ctx, chx, chy + 5, 13, 11, '#4E311E');
  px(ctx, chx + 1, chy + 6, 10, 9, '#A86434');
  px(ctx, chx + 2, chy + 7, 8, 7, '#C47D48');
  // Distinct tall wooden backrest on the RIGHT (rug side) -> unmistakable LEFT-facing orientation!
  px(ctx, chx + 11, chy, 4, 18, '#5C3A23');
  px(ctx, chx + 12, chy + 1, 2, 15, '#7A4E31');
  px(ctx, chx + 11, chy + 3, 4, 2, '#D4A44C'); // brass rail accent

  // Casual brown canvas mail satchel leaning on floor near south end of desk (lived-in detail!)
  px(ctx, 116, 310, 11, 4, 'rgba(20, 28, 26, 0.18)');
  px(ctx, 116, 299, 10, 12, '#8C5E35');
  px(ctx, 117, 300, 8, 5, '#A67244');  // satchel flap
  px(ctx, 120, 304, 2, 2, '#D4A44C');  // brass buckle
  px(ctx, 118, 297, 5, 2, '#FFFDF7');  // corner of rolled newspaper peeking out of bag!
}

/**
 * 22:00 ZPD Exploration Nook (East Wing — x: 498..616, y: 218..322):
 * Inward-facing (WEST toward central rug) walnut late-night reading desk with a cozy corner rug,
 * emerald study chair, magazine basket, delicately scaled desk props (banker's lamp, tea mug,
 * open broadsheet + tiny brass magnifier + crooked sticky tabs, 3-box quiz slip + stacked books),
 * and an airy Explorer's Curiosity Corner (NO bookcase!): freestanding tripod floor globe,
 * banded walnut rolled-blueprint barrel, and vintage brass telescope angled toward the night window.
 */
function drawZpdExplorationDesk(ctx, effTick, reducedMotion, period) {
  // --- 1. Cozy Tucked Vintage Study Rug (just under chair & desk front, natural asymmetric placement!) ---
  px(ctx, 498, 254, 52, 48, '#7A3E36');
  strokePxRect(ctx, 500, 256, 48, 44, '#D9B370', 1);
  px(ctx, 503, 259, 42, 38, '#8E4B41');
  // Subtle cream rug fringes on left rug-facing edge
  for (let fy = 257; fy <= 298; fy += 5) {
    px(ctx, 496, fy, 2, 2, '#EAE0C8');
  }

  // --- 2. Floor Magazine Basket (upper-left beside desk) + Emerald Study Chair (facing RIGHT into desk!) ---
  // Small dark wood/brass magazine rack holding leaning nightly journals
  px(ctx, 506, 249, 13, 3, 'rgba(20, 28, 26, 0.18)');
  px(ctx, 507, 237, 4, 8, '#FAF5E6');  // sticking-out broadsheet 1
  px(ctx, 512, 236, 5, 9, '#DCECE6');  // sticking-out journal 2
  px(ctx, 505, 241, 14, 9, '#5C3A23');
  strokePxRect(ctx, 505, 241, 14, 9, '#8F623B', 1);
  px(ctx, 509, 244, 6, 2, '#D4A44C');

  // Study chair slightly lower (y: 266..288 — natural 10px offset from West chair!)
  const chx = 502;
  const chy = 266;
  px(ctx, chx + 1, chy + 19, 14, 4, 'rgba(20, 28, 26, 0.22)');
  px(ctx, chx + 3, chy + 14, 2, 7, '#4E311E');
  px(ctx, chx + 13, chy + 14, 2, 7, '#4E311E');
  // Emerald leather seat facing RIGHT toward reading desk
  px(ctx, chx + 3, chy + 5, 13, 11, '#4E311E');
  px(ctx, chx + 5, chy + 6, 10, 9, '#1F5E4B');
  px(ctx, chx + 6, chy + 7, 8, 7, '#2A7860');
  // Distinct tall wooden backrest on the LEFT (rug side) -> unmistakable RIGHT-facing orientation!
  px(ctx, chx + 1, chy, 4, 18, '#4E311E');
  px(ctx, chx + 2, chy + 1, 2, 15, '#6F472D');
  px(ctx, chx + 1, chy + 3, 4, 2, '#D4A44C');

  // --- 3. Inward-Facing Vertical Walnut Reading Desk (FACING WEST toward central rug, x: 526..572, y: 230..318) ---
  px(ctx, 524, 315, 44, 5, 'rgba(20, 28, 26, 0.22)');
  px(ctx, 523, 236, 4, 80, 'rgba(20, 28, 26, 0.14)');
  // Walnut south end-cap skirt with brass drawer pull
  px(ctx, 528, 304, 42, 13, '#5C3A23');
  px(ctx, 532, 307, 34, 7, '#4A2E1B');
  strokePxRect(ctx, 532, 307, 34, 7, '#9A6F42', 1);
  px(ctx, 547, 310, 4, 2, '#D4A44C');
  // Desktop frame & warm walnut-oak top surface with subtle wood grain
  px(ctx, 526, 230, 46, 76, '#6D462B');
  px(ctx, 530, 232, 39, 72, '#C29663');
  px(ctx, 544, 233, 1, 70, 'rgba(104, 68, 36, 0.22)');
  px(ctx, 557, 233, 1, 70, 'rgba(104, 68, 36, 0.22)');
  // Right (wall-side) darker wooden lip
  px(ctx, 568, 231, 3, 74, '#5A3821');
  // Left (RUG-FACING FRONT) raised oak overhang + polished brass trim rail!
  px(ctx, 528, 231, 4, 74, '#E6C28F');
  px(ctx, 526, 231, 2, 74, '#D4A44C');
  px(ctx, 530, 232, 39, 2, '#E6C28F');

  // --- 4. Realistically Scaled, Lived-in Scholar's Tabletop Props ---
  // (a) Upper-left: small midnight slate-blue tea mug on saucer + tiny pen
  px(ctx, 533, 238, 7, 7, '#E5DFD2');  // tiny saucer
  px(ctx, 534, 239, 5, 5, '#3E5F73');  // tea mug
  px(ctx, 535, 240, 3, 3, '#7A4C2C');  // dark tea inside
  px(ctx, 539, 240, 2, 2, '#3E5F73');  // mug handle
  // Tiny brass fountain pen resting diagonally
  px(ctx, 543, 246, 4, 1, '#334155');
  px(ctx, 546, 247, 3, 1, '#D4A44C');

  // (b) Upper-right corner: small classic emerald-shade banker's lamp angled LEFT over reading zone!
  const lx = 553;
  const ly = 235;
  px(ctx, lx + 2, ly + 10, 8, 2, '#8A5E22');
  px(ctx, lx + 3, ly + 9, 6, 2, '#D8AA4E');
  px(ctx, lx + 6, ly + 5, 2, 5, '#E0B45A');
  px(ctx, lx + 1, ly + 1, 9, 4, '#1B6E50');
  px(ctx, lx + 3, ly + 2, 5, 1, '#38A87E');
  px(ctx, lx + 2, ly + 5, 7, 2, '#FEF3C7');
  if (period === 'night' || period === 'dusk') {
    ctx.fillStyle = period === 'night' ? 'rgba(255, 232, 148, 0.2)' : 'rgba(255, 232, 148, 0.1)';
    ctx.beginPath();
    ctx.arc(548, 255, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  // (c) Center-lower working zone (right in front of chair): open ZPD broadsheet + crooked sticky tabs + tiny magnifier
  const bx = 532;
  const by = 259;
  // Two slightly crooked amber sticky tabs tucked near top-right of reading sheet
  px(ctx, 551, 253, 6, 4, '#F7D88B');
  px(ctx, 555, 256, 6, 4, '#F2C14E');
  // Open 2-page broadsheet (delicate 20x14px scale!)
  px(ctx, bx + 1, by + 14, 21, 2, 'rgba(30,22,16,0.16)');
  px(ctx, bx, by, 21, 14, '#FAF5E6');
  strokePxRect(ctx, bx, by, 21, 14, '#6B5844', 1);
  px(ctx, bx + 10, by + 1, 1, 12, '#C9BCA4');
  // Left page: tiny navy/gold mechanism diagram + header
  px(ctx, bx + 2, by + 2, 6, 2, '#1E4A3E');
  px(ctx, bx + 2, by + 5, 6, 6, '#1C364A');
  px(ctx, bx + 3, by + 7, 4, 1, '#7DD3FC');
  px(ctx, bx + 4, by + 6, 2, 3, '#F4C95D');
  // Right page: delicate text lines
  px(ctx, bx + 12, by + 3, 7, 1, '#3B4852');
  px(ctx, bx + 12, by + 5, 6, 1, '#8F8272');
  px(ctx, bx + 12, by + 7, 7, 1, '#8F8272');
  px(ctx, bx + 12, by + 9, 5, 1, '#8F8272');
  // Tiny brass-rimmed magnifying glass resting across bottom-right corner of broadsheet!
  const gx = 548;
  const gy = 269;
  px(ctx, gx + 5, gy + 5, 2, 2, '#5C351E');
  px(ctx, gx + 6, gy + 6, 2, 2, '#442614');
  px(ctx, gx, gy, 6, 6, '#D4A44C');
  px(ctx, gx + 1, gy + 1, 4, 4, '#BAE6FD');
  px(ctx, gx + 2, gy + 2, 1, 1, '#FFFFFF');

  // (d) Lower desk area: tiny 3-question self-check card + casual stack of 2 offset reference books
  const qx = 532;
  const qy = 285;
  px(ctx, qx, qy, 10, 11, '#FFFDF7');
  strokePxRect(ctx, qx, qy, 10, 11, '#245547', 1);
  px(ctx, qx + 2, qy + 2, 2, 2, '#23704D');
  px(ctx, qx + 5, qy + 2, 3, 1, '#475569');
  px(ctx, qx + 2, qy + 5, 2, 2, '#23704D');
  px(ctx, qx + 5, qy + 5, 3, 1, '#475569');
  px(ctx, qx + 2, qy + 8, 2, 2, '#D97706');
  px(ctx, qx + 5, qy + 8, 3, 1, '#92400E');
  // Two casually offset stacked hardcover books at bottom-right
  px(ctx, 547, 292, 14, 8, '#7F2E28'); // bottom burgundy book
  px(ctx, 548, 293, 12, 6, '#963A32');
  px(ctx, 550, 288, 13, 7, '#27435E'); // top navy book slightly shifted!
  px(ctx, 551, 289, 11, 5, '#34587A');
  px(ctx, 553, 291, 6, 1, '#E0B45A');  // gold title foil

  // --- 5. East Corner Explorer's Ensemble (NO bookcase!): Floor-Standing Tripod Globe + Blueprint Barrel + Brass Telescope ---
  // (a) Upper-right: Freestanding Vintage Floor Globe on Turned Walnut Tripod (x: 584..605, y: 225..266)
  const glX = 594;
  const glY = 235;
  px(ctx, 584, 263, 21, 4, 'rgba(20, 28, 26, 0.22)'); // floor cast shadow
  // Turned walnut tripod stand + lower brass compass ring
  px(ctx, glX - 1, 246, 3, 10, '#5C3A23'); // central turned column
  px(ctx, glX - 2, 250, 5, 2, '#6F482B');  // decorative column collar
  px(ctx, glX - 4, 255, 3, 4, '#5C3A23');  // left splayed leg
  px(ctx, glX - 7, 259, 3, 5, '#4A2E1B');
  px(ctx, glX + 2, 255, 3, 4, '#5C3A23');  // right splayed leg
  px(ctx, glX + 5, 259, 3, 5, '#4A2E1B');
  px(ctx, glX, 256, 2, 7, '#3D2516');      // center rear leg
  px(ctx, glX - 5, 258, 11, 2, '#D4A44C'); // brass compass stretcher ring
  // Brass pedestal socket supporting the curved meridian arc
  px(ctx, glX - 2, 244, 5, 3, '#C89B4B');
  px(ctx, glX - 1, 244, 3, 1, '#E8C56E');
  // True curved circular brass meridian C-arc (r = 9, tilted polar axis ~22 deg, crisp 1px air gap around sphere!)
  for (let deg = -68; deg <= 112; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const ax = Math.round(glX + 9 * Math.cos(rad));
    const ay = Math.round(glY + 9 * Math.sin(rad));
    px(ctx, ax, ay, 2, 2, deg < 15 ? '#E2B75B' : '#C89B4B');
  }
  // North & South tilted brass polar axis pins connecting arc into sphere
  px(ctx, glX + 3, glY - 8, 2, 2, '#E8C56E');
  px(ctx, glX - 3, glY + 7, 2, 2, '#B88936');
  // True mathematically round 15x15 pixel Earth Sphere (r = 7) with 3D spherical shading
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const d2 = dx * dx + dy * dy;
      if (d2 > 52) continue;
      let col = '#2B6CB0';
      if (d2 > 39) col = '#1A4076';            // crisp round dark-cobalt rim
      else if (dx + dy > 5) col = '#20528E';   // spherical lower-right shading
      else if (dx + dy < -5) col = '#3F88CF';  // spherical upper-left light
      px(ctx, glX + dx, glY + dy, 1, 1, col);
    }
  }
  // Organic continents strictly clipped inside the round sphere (d2 <= 36)
  [
    [-4, -3, 3, 2, '#5BB876'], [-5, -1, 3, 3, '#48A064'], [-3, 1, 2, 3, '#3B8453'],
    [1, -4, 4, 2, '#5BB876'], [0, -2, 5, 3, '#4EA668'], [2, 1, 3, 3, '#3D8C57'], [1, 3, 2, 2, '#357A4B']
  ].forEach(([cx, cy, cw, ch, c]) => {
    for (let oy = 0; oy < ch; oy += 1) {
      for (let ox = 0; ox < cw; ox += 1) {
        const dx = cx + ox;
        const dy = cy + oy;
        if (dx * dx + dy * dy <= 36) px(ctx, glX + dx, glY + dy, 1, 1, c);
      }
    }
  });
  // Crisp spherical specular highlight dot on upper-left
  px(ctx, glX - 4, glY - 4, 2, 2, '#BAE6FD');
  px(ctx, glX - 4, glY - 4, 1, 1, '#FFFFFF');

  // (b) Lower-left of corner: Banded Walnut Rolled-Blueprint & Chart Barrel (x: 575..591, y: 278..320)
  px(ctx, 576, 317, 15, 4, 'rgba(20, 28, 26, 0.22)');
  // Unevenly sticking-out rolled diagrams & engineering blueprints (lived-in casual lean!)
  px(ctx, 577, 279, 4, 16, '#3B82F6'); // tall cyan-blue engineering blueprint roll
  px(ctx, 578, 278, 2, 2, '#DBEAFE');
  px(ctx, 582, 283, 3, 12, '#FAF5E6'); // ivory mechanical watch sketch scroll
  px(ctx, 582, 288, 3, 2, '#B84A39');  // crimson ribbon tie
  px(ctx, 586, 280, 3, 15, '#EDE4D0'); // leaning star-chart scroll
  px(ctx, 587, 279, 2, 2, '#93C5FD');
  px(ctx, 580, 287, 3, 9, '#E5B769');  // shorter ochre folded map
  // Banded walnut cylindrical barrel body + two brass hoops
  px(ctx, 576, 294, 14, 24, '#6D462B');
  px(ctx, 577, 295, 3, 22, '#855939');  // left highlight stave
  px(ctx, 587, 295, 3, 22, '#4E311E');  // right shade stave
  px(ctx, 577, 294, 12, 2, '#3B2416');  // dark interior lip
  px(ctx, 576, 300, 14, 2, '#D4A44C');  // upper brass hoop
  px(ctx, 576, 312, 14, 2, '#C89B4B');  // lower brass hoop

  // (c) Lower-right of corner: Vintage Brass Telescope on Wooden Tripod angled up-left toward the night window!
  px(ctx, 595, 314, 19, 4, 'rgba(20, 28, 26, 0.22)');
  // Wooden tripod legs + brass spreader ring
  px(ctx, 602, 289, 2, 8, '#5C3A23');
  px(ctx, 599, 296, 3, 9, '#5C3A23');
  px(ctx, 596, 304, 3, 11, '#4A2E1B');  // left tripod leg
  px(ctx, 604, 290, 2, 22, '#3D2516');  // center rear leg
  px(ctx, 606, 289, 2, 8, '#5C3A23');
  px(ctx, 608, 296, 3, 9, '#5C3A23');
  px(ctx, 610, 304, 3, 11, '#4A2E1B');  // right tripod leg
  px(ctx, 599, 301, 11, 2, '#C89B4B');  // brass tripod brace
  // Brass alt-az mount yoke
  px(ctx, 602, 285, 5, 5, '#B88936');
  // Stepped tilted brass telescope tube aiming up-left!
  px(ctx, 611, 285, 4, 3, '#334155');   // dark eyepiece
  px(ctx, 609, 284, 3, 3, '#B88936');
  px(ctx, 605, 281, 5, 4, '#D4A44C');
  px(ctx, 601, 278, 5, 4, '#E2B75B');
  px(ctx, 597, 275, 5, 4, '#D4A44C');
  px(ctx, 594, 272, 5, 5, '#E8C56E');   // flared brass dew shield
  px(ctx, 593, 273, 2, 3, '#7DD3FC');   // gleaming blue optical lens!
  px(ctx, 600, 274, 5, 2, '#9A6F2B');   // miniature brass finder scope on top
}

function drawPostInterior(ctx, tick, state, boardState, showActive) {
  const effTick = state.reducedMotion ? 0 : tick;
  const period = state.timePeriod || 'day';

  // Outer Vintage Postal-Green & Brass Architecture Frame
  px(ctx, 0, 0, 640, 420, '#162B26');
  px(ctx, 8, 8, 624, 404, '#21443B');
  strokePxRect(ctx, 14, 14, 612, 392, '#B68A3E', 2);

  // Warm Cream Plaster Upper Wall + Symmetrical Postal Green Wainscoting + Brass Dado Rail
  px(ctx, 16, 16, 608, 94, '#F6F1E5');
  px(ctx, 16, 92, 608, 18, '#245044');
  px(ctx, 16, 90, 608, 3, '#D4A44C');
  px(ctx, 16, 108, 608, 2, '#17342D');

  for (let wx = 32; wx <= 576; wx += 48) {
    px(ctx, wx, 95, 36, 10, '#1E443A');
    strokePxRect(ctx, wx, 95, 36, 10, '#2F6355', 1);
  }

  // ========================================================
  // NORTH WALL (Clean 3-Part Symmetry!)
  // ========================================================
  // Left (x: 42..246): Split-Flap Dispatch Schedule Board
  px(ctx, 42, 22, 204, 62, '#4D3220');
  px(ctx, 46, 26, 196, 54, '#1C2E2B');
  strokePxRect(ctx, 46, 26, 196, 54, showActive ? '#F4C95D' : '#C99C49', showActive ? 2 : 1);
  px(ctx, 48, 28, 192, 8, '#2A4A42');
  px(ctx, 54, 31, 32, 2, '#F2C96B');
  px(ctx, 94, 31, 76, 2, '#C4DBD4');
  px(ctx, 202, 31, 30, 2, '#F2C96B');

  const blockCols = boardState === 'confirmed'
    ? ['#34D399', '#34D399', '#34D399', '#60A5FA']
    : boardState === 'changed'
      ? ['#34D399', '#FBBF24', '#60A5FA', '#34D399']
      : ['#FBBF24', '#F59E0B', '#94A3B8', '#60A5FA'];
  blockCols.forEach((col, i) => {
    const by = 40 + i * 9.5;
    px(ctx, 54, by, 30, 6, '#2D4742');
    px(ctx, 57, by + 2, 24, 2, '#E8DFCA');
    px(ctx, 90, by, 104, 6, '#F5EFE0');
    px(ctx, 94, by + 2, 66 + (i % 2) * 18, 2, '#3B5650');
    px(ctx, 200, by, 34, 6, col);
  });

  // Center (x: 286..354): Vintage Brass Wall Clock + Clean "DAILY POST" Sign
  px(ctx, 306, 20, 28, 28, '#B88936');
  px(ctx, 309, 23, 22, 22, '#FFFDF5');
  px(ctx, 319, 26, 2, 8, '#1B2D28');
  px(ctx, 320, 33, 6, 2, '#B84A39');
  // Clean brass nameplate underneath
  px(ctx, 284, 56, 72, 20, '#245044');
  strokePxRect(ctx, 284, 56, 72, 20, '#D4A44C', 1);
  ctx.fillStyle = '#FDF4D7';
  ctx.font = 'bold 8.5px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DAILY POST', 320, 66);

  // Right (x: 394..598): Symmetrical 3-Pane Weather Window
  const wx = 394;
  const wy = 22;
  const ww = 204;
  const wh = 62;
  px(ctx, wx, wy, ww, wh, '#2A4B42');
  strokePxRect(ctx, wx, wy, ww, wh, '#C99C49', 1);
  if (period === 'night') {
    px(ctx, wx + 4, wy + 4, ww - 8, wh - 8, '#16233E');
    const tw = Math.floor(effTick / 20) % 2 === 0;
    px(ctx, wx + 26, wy + 14, 2, 2, tw ? '#FFF8CC' : '#A6BCE0');
    px(ctx, wx + 84, wy + 18, 2, 2, '#FFF8CC');
    px(ctx, wx + 148, wy + 12, 2, 2, tw ? '#A6BCE0' : '#FFF8CC');
    px(ctx, wx + 168, wy + 12, 9, 9, '#FDE68A');
    px(ctx, wx + 171, wy + 11, 7, 7, '#16233E');
    px(ctx, wx + 4, wy + wh - 17, ww - 8, 13, '#213B33');
  } else if (period === 'dusk') {
    px(ctx, wx + 4, wy + 4, ww - 8, wh - 8, '#EEA66D');
    px(ctx, wx + 4, wy + 4, ww - 8, 17, '#B27288');
    px(ctx, wx + 4, wy + wh - 17, ww - 8, 13, '#637955');
  } else {
    px(ctx, wx + 4, wy + 4, ww - 8, wh - 8, '#D5EAF7');
    px(ctx, wx + 4, wy + wh - 17, ww - 8, 13, '#8CB980');
    px(ctx, wx + 14, wy + 8, 14, 20, 'rgba(255,253,245,0.45)');
  }
  px(ctx, wx + 68, wy + 4, 4, wh - 8, '#2A4B42');
  px(ctx, wx + 134, wy + 4, 4, wh - 8, '#2A4B42');

  // ========================================================
  // CLEAN CHECKERBOARD HALL FLOOR & UNOBSTRUCTED RUNNER RUG
  // ========================================================
  px(ctx, 16, 110, 608, 294, '#EEE8DA');
  for (let fx = 16; fx < 624; fx += 20) {
    for (let fy = 110; fy < 404; fy += 20) {
      if ((((fx - 16) / 20 + (fy - 110) / 20) % 2) === 0) {
        px(ctx, fx, fy, Math.min(20, 624 - fx), Math.min(20, 404 - fy), '#E4DDCC');
      }
    }
  }
  strokePxRect(ctx, 20, 114, 600, 286, 'rgba(36, 85, 71, 0.16)', 2);

  // Clean, symmetrical Central Welcome Runner Rug (generous open center!)
  px(ctx, 292, 198, 56, 178, '#214B40');
  px(ctx, 298, 204, 44, 166, '#2C6153');
  strokePxRect(ctx, 302, 208, 36, 158, '#DFB45E', 1);

  // ========================================================
  // ROW 1 — NORTH WING (Exact Mirror Symmetry: NW 08:00 <-> NE 17:00)
  // ========================================================
  // 1A. NW: 08:00 MORNING TELLER COUNTER (x: 52..244)
  px(ctx, 64, 114, 168, 22, '#5A3A24');
  for (let c = 0; c < 7; c += 1) {
    const sx = 69 + c * 23;
    px(ctx, sx, 117, 18, 7, '#3B2516');
    px(ctx, sx, 126, 18, 7, '#3B2516');
    if (c % 2 === 0) px(ctx, sx + 3, 119, 12, 4, '#FFF8E8');
    if (c % 3 === 1) px(ctx, sx + 4, 128, 10, 4, '#F4D484');
  }
  px(ctx, 52, 192, 192, 7, 'rgba(20, 28, 26, 0.2)');
  px(ctx, 52, 158, 192, 36, '#5C3A23');
  px(ctx, 58, 167, 84, 21, '#4A2E1B');
  strokePxRect(ctx, 58, 167, 84, 21, '#9A6F42', 1);
  px(ctx, 154, 167, 84, 21, '#4A2E1B');
  strokePxRect(ctx, 154, 167, 84, 21, '#9A6F42', 1);
  px(ctx, 50, 155, 196, 8, '#C79B68');
  px(ctx, 50, 155, 196, 2, '#E6C28F');
  // Brass teller grilles on wings
  [60, 192].forEach((gx) => {
    px(ctx, gx, 137, 42, 3, '#D4A44C');
    for (let bar = 0; bar <= 4; bar += 1) {
      px(ctx, gx + bar * 10, 137, 2, 19, '#D4A44C');
    }
  });
  // Scale + morning check-in slip + ink pad & wax seal
  px(ctx, 74, 146, 16, 9, '#D9A844');
  px(ctx, 128, 148, 40, 15, '#FFFDF5');
  strokePxRect(ctx, 128, 148, 40, 15, '#245547', 1);
  px(ctx, 133, 153, 26, 2, '#245547');
  px(ctx, 133, 157, 18, 2, '#B84A39');
  px(ctx, 204, 149, 15, 11, '#1F6348');
  px(ctx, 207, 152, 9, 5, '#A7F3D0');
  px(ctx, 224, 148, 7, 10, '#B84A39');

  // 1B. NE: 17:00 WEATHER & DETAILED CLOTHING RACK (x: 396..588)
  px(ctx, 396, 192, 192, 7, 'rgba(20, 28, 26, 0.2)');
  px(ctx, 396, 158, 192, 36, '#5C3A23');
  px(ctx, 402, 167, 84, 21, '#4A2E1B');
  strokePxRect(ctx, 402, 167, 84, 21, '#9A6F42', 1);
  px(ctx, 498, 167, 84, 21, '#4A2E1B');
  strokePxRect(ctx, 498, 167, 84, 21, '#9A6F42', 1);
  px(ctx, 394, 155, 196, 8, '#C79B68');
  px(ctx, 394, 155, 196, 2, '#E6C28F');

  // Detailed pixel-art clothes on left half of the 17:00 counter (clear of Clerk at x=538!)
  drawDetailedGarmentRack(ctx, 400, 118);

  // Weather forecast card + 3 swatch chips on right half of the 17:00 counter
  px(ctx, 502, 148, 28, 15, '#E0F2FE');
  strokePxRect(ctx, 502, 148, 28, 15, '#466875', 1);
  px(ctx, 508, 152, 8, 7, '#F59E0B');
  px(ctx, 538, 150, 10, 11, '#5B7D92');
  px(ctx, 550, 150, 10, 11, '#7BA384');
  px(ctx, 562, 150, 10, 11, '#F5EFE1');

  // ========================================================
  // ROW 2 — MID WING (Inward-Facing Lived-In Alcoves Facing Central Rug!)
  // ========================================================
  // 2A. WEST: 08:05 SPEAKING REVIEW NOOK (Facing EAST toward rug + A-frame easel & card-tin shelf)
  drawSpeakingReviewDesk(ctx, effTick, state.reducedMotion);

  // 2B. EAST: 22:00 ZPD EXPLORATION NOOK (Facing WEST toward rug + 3-tier curio shelf & 3D desktop globe)
  drawZpdExplorationDesk(ctx, effTick, state.reducedMotion, period);

  // ========================================================
  // ROW 3 — SOUTH ENTRANCE FLANKS (Exact Mirror Symmetry!)
  // ========================================================
  // 3A. SW: Vintage Crimson Pillar Box + Proof of Work Plaque (x: 158..228)
  drawPillarPostbox(ctx, 158, 342, '#B43E32', '#7E2820', '#D45A4D');
  px(ctx, 186, 346, 42, 30, '#244A40');
  px(ctx, 189, 349, 36, 24, '#182C28');
  strokePxRect(ctx, 189, 349, 36, 24, '#E0B45A', 1);
  px(ctx, 194, 355, 3, 9, '#F2C96B');
  px(ctx, 197, 357, 3, 5, '#F2C96B');
  px(ctx, 200, 359, 2, 2, '#F2C96B');
  px(ctx, 205, 356, 14, 2, '#FFFDF5');
  px(ctx, 205, 362, 11, 2, '#A5C7BC');

  // 3B. SE: Vintage Green Pillar Box + Sunday Weekly Ledger (x: 412..482)
  drawPillarPostbox(ctx, 412, 342, '#225948', '#153B30', '#387D67');
  px(ctx, 440, 346, 42, 30, '#4F3320');
  px(ctx, 443, 349, 36, 24, '#FFFDF5');
  strokePxRect(ctx, 443, 349, 36, 24, '#C89B4B', 1);
  px(ctx, 447, 353, 5, 4, '#23704D');
  px(ctx, 455, 354, 19, 2, '#334155');
  px(ctx, 447, 360, 5, 4, '#D97706');
  px(ctx, 455, 361, 17, 2, '#334155');
  px(ctx, 447, 367, 5, 4, '#23704D');
  px(ctx, 455, 368, 18, 2, '#334155');

  // South Welcome Exit Doorway
  px(ctx, 282, 386, 76, 26, '#245044');
  px(ctx, 288, 388, 64, 18, '#3B7263');
  px(ctx, 294, 392, 52, 10, '#CBE2D9');
  px(ctx, 286, 408, 68, 8, period === 'night' ? '#253552' : (period === 'dusk' ? '#D6B08E' : '#D7E5C8'));

  if (period === 'night') {
    ctx.fillStyle = 'rgba(13, 22, 28, 0.16)';
    ctx.fillRect(16, 110, 608, 294);
    const glow = (lx, ly, r) => {
      ctx.fillStyle = 'rgba(255, 228, 148, 0.22)';
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.fill();
    };
    glow(148, 166, 44);
    glow(492, 166, 44);
    glow(548, 255, 28);
  }
}

export function createPostScene({
  postData,
  onExitToEstate,
  onOpenStation,
  onShowToast
}) {
  const { width, height, spawn, exitZone } = postData.room;

  let showActive = false;
  let demoStepIdx = 0;
  let demoTimer = 0;
  let boardState = 'waiting';

  const courierPos = { x: 266, y: 218, facing: 'left', moving: false, holding: null };

  const solids = [
    { x: 16, y: 16, w: 608, h: 98 },
    { x: 50, y: 154, w: 196, h: 42 },   // 08:00 morning counter
    { x: 394, y: 154, w: 196, h: 42 },  // 17:00 weather & outfit rack
    { x: 24, y: 224, w: 114, h: 96 },   // 08:05 speaking review inward alcove
    { x: 500, y: 224, w: 116, h: 96 },  // 22:00 ZPD inward reading alcove
    { x: 156, y: 340, w: 74, h: 38 },   // SW crimson postbox & plaque
    { x: 410, y: 340, w: 74, h: 38 }    // SE green postbox & weekly ledger
  ];

  function startDemo() {
    showActive = true;
    demoStepIdx = 0;
    demoTimer = 0;
    boardState = 'waiting';
    courierPos.x = 278;
    courierPos.y = 218;
    courierPos.holding = 'slip';
    courierPos.facing = 'left';
    if (onShowToast) onShowToast('post-demo-started');
  }

  function skipDemo() {
    if (!showActive) return;
    showActive = false;
    demoStepIdx = 0;
    demoTimer = 0;
    boardState = 'changed';
    courierPos.moving = false;
    courierPos.holding = null;
    if (onShowToast) onShowToast('post-demo-done');
  }

  function setBoardState(nextState) {
    boardState = nextState;
  }

  const triggerZones = [
    {
      id: 'exit-post',
      x: exitZone.x,
      y: exitZone.y,
      w: exitZone.w,
      h: exitZone.h,
      canTrigger: () => !showActive,
      onTrigger: () => onExitToEstate()
    }
  ];

  const interactables = [
    {
      id: 'morning-checkin',
      x: 148,
      y: 176,
      interactX: 148,
      interactY: 222,
      promptX: 148,
      promptY: 136,
      radius: 74,
      hitRect: { x: 48, y: 116, w: 200, h: 86 },
      promptLabel: (lang) =>
        showActive ? null : (lang === 'zh' ? 'E / 08:00 晨检分拣台' : 'E / 08:00 Check-In'),
      onInteract: () => onOpenStation('morning-checkin')
    },
    {
      id: 'morning-cards',
      x: 82,
      y: 274,
      interactX: 154,
      interactY: 274,
      promptX: 92,
      promptY: 218,
      radius: 78,
      hitRect: { x: 22, y: 220, w: 120, h: 104 },
      promptLabel: (lang) =>
        showActive ? null : (lang === 'zh' ? 'E / 08:05 口语复习 · 来自咖啡馆' : 'E / 08:05 Speaking Review'),
      onInteract: () => onOpenStation('morning-cards')
    },
    {
      id: 'evening-outfit',
      x: 492,
      y: 176,
      interactX: 492,
      interactY: 222,
      promptX: 492,
      promptY: 136,
      radius: 74,
      hitRect: { x: 392, y: 116, w: 200, h: 86 },
      promptLabel: (lang) =>
        showActive ? null : (lang === 'zh' ? 'E / 17:00 气象选衣台' : 'E / 17:00 Outfit Rack'),
      onInteract: () => onOpenStation('evening-outfit')
    },
    {
      id: 'nightly-brief',
      x: 558,
      y: 274,
      interactX: 484,
      interactY: 274,
      promptX: 548,
      promptY: 218,
      radius: 78,
      hitRect: { x: 496, y: 220, w: 122, h: 104 },
      promptLabel: (lang) =>
        showActive ? null : (lang === 'zh' ? 'E / 22:00 ZPD 探索台' : 'E / 22:00 ZPD Desk'),
      onInteract: () => onOpenStation('nightly-brief')
    },
    {
      id: 'weekly-review',
      x: 446,
      y: 358,
      interactX: 392,
      interactY: 358,
      promptX: 446,
      promptY: 332,
      radius: 66,
      hitRect: { x: 408, y: 338, w: 78, h: 42 },
      promptLabel: (lang) =>
        showActive ? null : (lang === 'zh' ? 'E / 周日归档迭代箱' : 'E / Weekly Archive'),
      onInteract: () => onOpenStation('weekly-review')
    },
    {
      id: 'post-proof',
      x: 192,
      y: 358,
      interactX: 248,
      interactY: 358,
      promptX: 192,
      promptY: 332,
      radius: 66,
      hitRect: { x: 154, y: 338, w: 78, h: 42 },
      promptLabel: (lang) =>
        showActive ? null : (lang === 'zh' ? 'E / ▶ 邮局实录与联动' : 'E / ▶ Proof of Work'),
      onInteract: () => onOpenStation('post-proof')
    }
  ];

  return {
    id: 'daily-post',
    width,
    height,
    spawn,
    fitRoom: true,
    characterScale: 2,
    backdropColor: '#132420',
    solids,
    triggerZones,
    interactables,
    startDemo,
    skipDemo,
    setBoardState,
    getShowcaseState() {
      return { showActive, boardState };
    },
    isShowcasePlaying() {
      return showActive;
    },
    getCameraFocus() {
      if (showActive) return { x: 170, y: 172 };
      return null;
    },
    update(dt, tick, player, state) {
      if (!showActive) {
        courierPos.moving = false;
        return;
      }
      const steps = postData.morningCheckin.demoSteps;
      const stepDur = state.reducedMotion ? 1.8 : 4.0;
      demoTimer += dt;

      if (demoStepIdx === 1 && courierPos.x > 206) {
        courierPos.x -= 82 * dt;
        courierPos.moving = true;
      } else {
        courierPos.moving = false;
      }

      if (demoTimer >= stepDur) {
        demoTimer = 0;
        demoStepIdx += 1;
        if (demoStepIdx >= 2) boardState = 'changed';
        if (demoStepIdx >= steps.length) {
          showActive = false;
          demoStepIdx = 0;
          courierPos.holding = null;
          if (onShowToast) onShowToast('post-demo-done');
        }
      }
    },
    renderBackground(ctx, tick, state) {
      drawPostInterior(ctx, tick, state, boardState, showActive);
    },
    collectDrawables(drawables, tick, state, nearest) {
      const animFrame = state.reducedMotion ? 0 : Math.floor(tick / 12) % 2;
      postData.staff.forEach((npc) => {
        if (npc.id === 'courier') {
          if (!showActive) return; // Keep central hall calm & uncluttered unless demo is playing!
          drawables.push({
            y: courierPos.y,
            draw: (c) => drawCharacter(c, courierPos.x, courierPos.y, {
              facing: courierPos.facing,
              frame: animFrame,
              moving: courierPos.moving,
              palette: npc.palette,
              scale: 2,
              holding: courierPos.holding,
              nameTag: npc.name
            })
          });
          return;
        }
        const isNear = nearest && nearest.id === npc.stationId;
        drawables.push({
          y: npc.y,
          draw: (c) => drawCharacter(c, npc.x, npc.y, {
            facing: npc.facing,
            frame: 0,
            moving: false,
            palette: npc.palette,
            scale: 2,
            highlight: isNear,
            nameTag: npc.name
          })
        });
      });
    },
    renderOverlay(ctx, tick, state, nearest) {
      const lang = state.lang;
      const tags = [
        { x: 148, y: 198, id: 'morning-checkin', text: lang === 'zh' ? '08:00 晨检分拣' : '08:00 Check-In', accent: '#245547' },
        { x: 82, y: 326, id: 'morning-cards', text: lang === 'zh' ? '08:05 口语复习' : '08:05 Speaking', accent: '#C7871A' },
        { x: 492, y: 198, id: 'evening-outfit', text: lang === 'zh' ? '17:00 气象选衣' : '17:00 Outfit', accent: '#4A7058' },
        { x: 558, y: 326, id: 'nightly-brief', text: lang === 'zh' ? '22:00 ZPD 探索' : '22:00 ZPD Desk', accent: '#1F5447' },
        { x: 446, y: 380, id: 'weekly-review', text: lang === 'zh' ? '周日归档迭代' : 'Weekly Box', accent: '#245547' },
        { x: 192, y: 380, id: 'post-proof', text: lang === 'zh' ? '▶ 邮局实录' : '▶ Proof of Work', accent: '#B43E32' }
      ];

      ctx.font = 'bold 9.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      tags.forEach((tg) => {
        const isNear = nearest && nearest.id === tg.id;
        const tw = Math.ceil(ctx.measureText(tg.text).width) + 12;
        const tx = Math.round(tg.x - tw / 2);
        const ty = Math.round(tg.y);
        px(ctx, tx, ty, tw, 15, isNear ? tg.accent : 'rgba(255, 252, 245, 0.94)');
        strokePxRect(ctx, tx, ty, tw, 15, tg.accent, 1);
        ctx.fillStyle = isNear ? '#FFFFFF' : '#1E262B';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tg.text, Math.round(tg.x), ty + 8);
      });

      ctx.font = 'bold 9px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillStyle = '#1E443A';
      ctx.textAlign = 'center';
      ctx.fillText(lang === 'zh' ? '↓ 走出到花园' : '↓ Walk Out', 320, 398);

      if (showActive) {
        const steps = postData.morningCheckin.demoSteps;
        const st = steps[Math.min(demoStepIdx, steps.length - 1)];
        const bx = st.actor === 'courier' ? courierPos.x : 148;
        const by = st.actor === 'courier' ? courierPos.y - 26 : 120;
        drawPostBubble(ctx, bx, by, `${st.speaker} · ${demoStepIdx + 1}/${steps.length}`, t(st.text, lang), '#245547');
      }
    }
  };
}
