/**
 * Interactive RPG Overlays for Wilson's Garden & Language Café.
 * Features spacious editorial Recipe Cards with original Watch / GPS / Solstice schematics,
 * synchronized Pastry Topic Cuts, Same-Story 5-Bean Flashcards, and unified Proof of Work plaque.
 */
import { t, esc } from '../i18n.js';

function pastryEmoji(icon) {
  if (icon === 'bagel') return '🥯';
  if (icon === 'shield') return '🛡️';
  return '🥐';
}

/* Original educational schematics (non-proprietary, crisp vector art) */
function renderTopicIllustration(kind, lang) {
  if (kind === 'watch') {
    return `
      <svg class="topic-svg" viewBox="0 0 460 112" role="img" aria-label="${lang === 'zh' ? '机械腕表原理示意图' : 'Mechanical watch movement diagram'}">
        <rect x="0" y="0" width="460" height="112" rx="6" fill="#182524"/>
        <!-- 1. Mainspring Barrel -->
        <circle cx="62" cy="52" r="26" fill="#233735" stroke="#D9A53E" stroke-width="2.5"/>
        <path d="M62 52 m0 -4 a4 4 0 1 1 -3 6 a8 8 0 1 1 8 -10 a13 13 0 1 1 -14 14 a18 18 0 0 1 18 -21" fill="none" stroke="#F4C95D" stroke-width="2"/>
        <text x="62" y="96" text-anchor="middle" fill="#EAE4D4" font-size="10.5" font-weight="700">${lang === 'zh' ? '1. 发条盒 Barrel' : '1. Barrel'}</text>
        <!-- Arrow -->
        <path d="M95 52 L120 52" stroke="#9DC4B0" stroke-width="2" stroke-dasharray="3 2"/>
        <polygon points="120,48 127,52 120,56" fill="#9DC4B0"/>
        <!-- 2. Gear Train (Large driving -> small driven) -->
        <circle cx="158" cy="52" r="22" fill="#233735" stroke="#E8B954" stroke-width="2.5" stroke-dasharray="5 3"/>
        <circle cx="158" cy="52" r="7" fill="#D9A53E"/>
        <circle cx="194" cy="44" r="13" fill="#233735" stroke="#7DD3FC" stroke-width="2" stroke-dasharray="4 2"/>
        <circle cx="194" cy="44" r="4" fill="#7DD3FC"/>
        <text x="176" y="96" text-anchor="middle" fill="#EAE4D4" font-size="10.5" font-weight="700">${lang === 'zh' ? '2. 齿轮组 Gear Train' : '2. Gear Train'}</text>
        <!-- Arrow -->
        <path d="M214 52 L240 52" stroke="#9DC4B0" stroke-width="2" stroke-dasharray="3 2"/>
        <polygon points="240,48 247,52 240,56" fill="#9DC4B0"/>
        <!-- 3. Escapement -->
        <circle cx="282" cy="52" r="20" fill="#233735" stroke="#F08A6C" stroke-width="2.5" stroke-dasharray="4 4"/>
        <path d="M282 24 L298 34 L310 52 L298 70" fill="none" stroke="#F4C95D" stroke-width="2.5"/>
        <text x="284" y="96" text-anchor="middle" fill="#EAE4D4" font-size="10.5" font-weight="700">${lang === 'zh' ? '3. 擒纵 Escapement' : '3. Escapement'}</text>
        <!-- Arrow -->
        <path d="M318 52 L344 52" stroke="#9DC4B0" stroke-width="2" stroke-dasharray="3 2"/>
        <polygon points="344,48 351,52 344,56" fill="#9DC4B0"/>
        <!-- 4. Balance Wheel -->
        <circle cx="394" cy="52" r="24" fill="none" stroke="#A7F3D0" stroke-width="3"/>
        <line x1="370" y1="52" x2="418" y2="52" stroke="#A7F3D0" stroke-width="2"/>
        <circle cx="394" cy="52" r="6" fill="#F4C95D"/>
        <path d="M366 26 Q394 14 422 26" fill="none" stroke="#F4C95D" stroke-width="1.5" stroke-dasharray="3 2"/>
        <text x="394" y="96" text-anchor="middle" fill="#EAE4D4" font-size="10.5" font-weight="700">${lang === 'zh' ? '4. 摆轮 Balance' : '4. Balance'}</text>
      </svg>
    `;
  }

  if (kind === 'gps') {
    return `
      <svg class="topic-svg" viewBox="0 0 460 112" role="img" aria-label="${lang === 'zh' ? 'GPS 四颗卫星测距示意图' : 'GPS four satellites diagram'}">
        <rect x="0" y="0" width="460" height="112" rx="6" fill="#162230"/>
        <!-- 4 Satellites -->
        <g fill="#7DD3FC" stroke="#E0F2FE" stroke-width="1.5">
          <rect x="52" y="18" width="16" height="10" rx="2"/><rect x="148" y="12" width="16" height="10" rx="2"/>
          <rect x="292" y="12" width="16" height="10" rx="2"/><rect x="388" y="18" width="16" height="10" rx="2"/>
        </g>
        <!-- Signal rays to phone -->
        <g stroke="#F4C95D" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.85">
          <line x1="60" y1="28" x2="230" y2="74"/><line x1="156" y1="22" x2="230" y2="74"/>
          <line x1="300" y1="22" x2="230" y2="74"/><line x1="396" y1="28" x2="230" y2="74"/>
        </g>
        <!-- Phone receiver -->
        <rect x="216" y="64" width="28" height="22" rx="4" fill="#233735" stroke="#A7F3D0" stroke-width="2"/>
        <circle cx="230" cy="75" r="3.5" fill="#A7F3D0"/>
        <text x="230" y="102" text-anchor="middle" fill="#EAE4D4" font-size="10.5" font-weight="700">${lang === 'zh' ? '4 颗原子钟卫星 → 同时解 3 个空间坐标 (x, y, z) + 1 个时钟偏差 δt' : '4 Atomic-Clock Satellites → Solve (x, y, z) + Clock Offset δt'}</text>
      </svg>
    `;
  }

  return `
    <svg class="topic-svg" viewBox="0 0 460 112" role="img" aria-label="${lang === 'zh' ? '冬至一阳生意象示意图' : 'Winter solstice return of light diagram'}">
      <rect x="0" y="0" width="460" height="112" rx="6" fill="#1B2133"/>
      <!-- Horizon -->
      <line x1="28" y1="78" x2="432" y2="78" stroke="#64748B" stroke-width="1.5"/>
      <!-- Low winter arc rising upward -->
      <path d="M56 78 Q230 14 404 78" fill="none" stroke="#F4C95D" stroke-width="2.5" stroke-dasharray="5 3"/>
      <circle cx="230" cy="46" r="14" fill="#F4C95D" opacity="0.22"/>
      <circle cx="230" cy="46" r="8" fill="#FDE68A"/>
      <text x="230" y="99" text-anchor="middle" fill="#F5E9D0" font-size="11" font-weight="700">${lang === 'zh' ? '冬至一阳生 · After the longest night, the light begins to return.' : 'Winter Solstice · After the longest night, the light begins to return.'}</text>
    </svg>
  `;
}

export function createOverlayController({
  rootEl,
  data,
  getState,
  onClose,
  onEnterCafe,
  onJumpToStation,
  onSelectRecipe,
  onReplayChat
}) {
  let activeModal = null;
  let lastFocusedEl = null;

  let selectedRecipeId = data.cafe?.defaultRecipeId || data.cafe?.recipes?.[0]?.recipeId || null;
  let recipeInnerTab = 'part2'; // 'part2' | 'turns' | 'beans'
  let selectedPastryIdx = 0;
  let beanCardIdx = 0;
  let beanCardFlipped = false;
  let beanShowAll = false;
  let seenBeans = new Set();
  let browseFilter = 'all';

  function getFocusableElements() {
    const modal = rootEl.querySelector('.rpg-modal');
    if (!modal) return [];
    const selector = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.from(modal.querySelectorAll(selector)).filter((el) => el.offsetParent !== null);
  }

  function focusModalEntry() {
    const modal = rootEl.querySelector('.rpg-modal');
    if (!modal) return;
    if (!modal.hasAttribute('tabindex')) modal.setAttribute('tabindex', '-1');
    const focusables = getFocusableElements();
    const target = focusables.find((el) => !el.hasAttribute('data-close')) || focusables[0] || modal;
    target.focus({ preventScroll: true });
  }

  function preserveModalScroll(renderFn, { focusSelector = null } = {}) {
    const prevBody = rootEl.querySelector('.rpg-modal-body');
    const prevTop = prevBody ? prevBody.scrollTop : 0;
    renderFn();
    const modal = rootEl.querySelector('.rpg-modal');
    if (modal && !modal.hasAttribute('tabindex')) modal.setAttribute('tabindex', '-1');
    const nextBody = rootEl.querySelector('.rpg-modal-body');
    if (nextBody) nextBody.scrollTop = prevTop;
    if (focusSelector) {
      rootEl.querySelector(focusSelector)?.focus({ preventScroll: true });
    }
  }

  function getRecipe() {
    if (!data.cafe?.recipes?.length) return null;
    return data.cafe.recipes.find((r) => r.recipeId === selectedRecipeId) || data.cafe.recipes[0];
  }

  function switchRecipe(nextId) {
    if (!nextId || selectedRecipeId === nextId) return;
    selectedRecipeId = nextId;
    selectedPastryIdx = 0;
    beanCardIdx = 0;
    beanCardFlipped = false;
    seenBeans = new Set();
    if (onSelectRecipe) onSelectRecipe(nextId);
  }

  function close(opts = {}) {
    const closedType = activeModal?.type || null;
    const prevFocus = lastFocusedEl;
    activeModal = null;
    lastFocusedEl = null;
    rootEl.hidden = true;
    rootEl.innerHTML = '';
    if (onClose) onClose({ closedType, silent: Boolean(opts.silent) });
    if (!opts.skipFocusRestore) {
      const canvas = document.getElementById('world-canvas');
      if (prevFocus && prevFocus.isConnected && prevFocus !== document.body && !rootEl.contains(prevFocus)) {
        prevFocus.focus({ preventScroll: true });
      } else if (canvas) {
        canvas.focus({ preventScroll: true });
      }
    }
  }

  function renderRecipeSwitcherBar(lang) {
    return `
      <div class="topic-switcher-bar" role="tablist" aria-label="${lang === 'zh' ? '切换咖啡配方话题' : 'Switch café recipe topic'}">
        ${data.cafe.recipes.map((rec) => `
          <button type="button" role="tab" aria-selected="${rec.recipeId === selectedRecipeId}" class="topic-pill${rec.recipeId === selectedRecipeId ? ' is-active' : ''}" data-switch-recipe="${esc(rec.recipeId)}">
            ${esc(t(rec.shortTab, lang))}
          </button>
        `).join('')}
      </div>
    `;
  }

  function renderSignpost(sp) {
    const { lang } = getState();
    rootEl.innerHTML = `
      <div class="rpg-modal is-compact" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#8F623E">
          <div>
            <span class="rpg-badge">Wilson's Garden</span>
            <h2 id="rpg-modal-title">${esc(t(sp.title, lang))}</h2>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>
        <div class="rpg-modal-body">
          <p class="rpg-lead">${esc(t(sp.text, lang))}</p>
        </div>
        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-go-cafe>
            ☕ ${lang === 'zh' ? '直接走进语言咖啡馆 →' : 'Walk into Language Café →'}
          </button>
          <button type="button" class="rpg-btn" data-close>${lang === 'zh' ? '知道了' : 'Got it'}</button>
        </div>
      </div>
    `;
    rootEl.querySelector('[data-go-cafe]').addEventListener('click', () => {
      close();
      if (onEnterCafe) onEnterCafe();
    });
  }

  function renderChatTableModal(ctx) {
    const { lang } = getState();
    const rec = getRecipe();
    const partner = ctx?.partner || 'Cove';

    rootEl.innerHTML = `
      <div class="rpg-modal" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#3E5C50">
          <div>
            <span class="rpg-badge">LANG-01 · Window Chat Table</span>
            <h2 id="rpg-modal-title">${lang === 'zh' ? '挑一个话题，和店员来一段 15 秒对话演示' : 'Pick a Topic for the 15s Chat-to-Recipe Demo'}</h2>
            <p class="rpg-sub">${esc(t(rec.provenance, lang))}</p>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>
        <div class="rpg-modal-body">
          ${renderRecipeSwitcherBar(lang)}

          <div class="voice-picker-row">
            <span>${lang === 'zh' ? '陪聊店员：' : 'Barista Partner:'}</span>
            <div class="voice-pills">
              ${data.cafe.voicePersonas.map((name) => `
                <button type="button" class="voice-pill${name === partner ? ' is-active' : ''}" data-voice="${esc(name)}">${esc(name)}</button>
              `).join('')}
            </div>
          </div>

          <div class="chat-bubbles-preview">
            ${rec.animationBubbles.map((b) => `
              <div class="chat-line ${b.speaker === 'learner' ? 'is-user' : 'is-npc'}">
                <span class="chat-who">${b.speaker === 'learner' ? (lang === 'zh' ? '你' : 'You') : esc(partner)}</span>
                <p>${esc(b.text)}</p>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-replay-live>
            ▶ ${lang === 'zh' ? '在咖啡馆现场播放这段演示' : 'Play Live Demo Inside Café'}
          </button>
          <button type="button" class="rpg-btn" data-jump="recipe-wall">
            📋 ${lang === 'zh' ? '直接看完整配方 →' : 'Open Full Recipe →'}
          </button>
        </div>
      </div>
    `;

    rootEl.querySelectorAll('[data-switch-recipe]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchRecipe(btn.dataset.switchRecipe);
        renderChatTableModal(ctx);
        bindCommonClose();
      });
    });
    rootEl.querySelectorAll('[data-voice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.partner = btn.dataset.voice;
        if (onReplayChat) onReplayChat(ctx.partner, false);
        renderChatTableModal(ctx);
        bindCommonClose();
      });
    });
    rootEl.querySelector('[data-replay-live]').addEventListener('click', () => {
      const p = ctx?.partner || 'Cove';
      close();
      if (onReplayChat) onReplayChat(p, true);
    });
    rootEl.querySelector('[data-jump="recipe-wall"]').addEventListener('click', () => {
      close();
      if (onJumpToStation) onJumpToStation('recipe-wall');
    });
  }

  /* Spacious, calm, editorial Coffee Recipe Card */
  function renderRecipeWallModal() {
    const { lang } = getState();
    const rec = getRecipe();

    let tabBody = '';
    if (recipeInnerTab === 'part2') {
      tabBody = `
        <div class="recipe-editorial-pane">
          <div class="recipe-pane-eyebrow">${lang === 'zh' ? 'Part 2 完整口述稿（改编展示版 · 约 150 词）' : 'Part 2 Full Script (Adapted Display Version · ~150 words)'}</div>
          <p class="recipe-prose">${esc(rec.part2)}</p>
          <div class="recipe-inline-beans">
            <span class="rib-label">${lang === 'zh' ? '本篇提炼出的 5 颗表达豆：' : '5 Key Expressions in This Story:'}</span>
            <div class="rib-chips">
              ${rec.expressions.map((ex) => `<span><strong>${esc(ex.term)}</strong> · ${esc(ex.gloss)}</span>`).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (recipeInnerTab === 'turns') {
      tabBody = `
        <div class="recipe-editorial-pane">
          <div class="recipe-pane-eyebrow">${lang === 'zh' ? '逐轮口语改写（原意摘录 → 更地道的自然表达）' : 'Turn-by-Turn Rewrites (Original Idea → Natural English)'}</div>
          <div class="clean-turns-list">
            ${rec.turns.map((tr) => `
              <div class="clean-turn-card">
                <div class="ct-row is-raw"><span>${lang === 'zh' ? '原表达' : 'Before'}</span><p>“${esc(tr.sourceExcerpt)}”</p></div>
                <div class="ct-row is-pol"><span>${lang === 'zh' ? '改写后' : 'Polished'}</span><p>“${esc(tr.polished)}”</p></div>
                <div class="ct-tip">${esc(t(tr.explanation, lang))}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      tabBody = `
        <div class="recipe-editorial-pane">
          <div class="recipe-pane-eyebrow">${lang === 'zh' ? '本篇同源 5 颗表达豆（例句全部来自同一故事）' : '5 Same-Story Expressions (Examples strictly from this script)'}</div>
          <div class="clean-beans-grid">
            ${rec.expressions.map((ex, i) => `
              <div class="clean-bean-row">
                <span class="cb-num">0${i + 1}</span>
                <div>
                  <div class="cb-head"><strong>${esc(ex.term)}</strong><span>${esc(ex.gloss)}</span></div>
                  <div class="cb-ex">“${esc(ex.example)}”</div>
                  <div class="cb-tip">${esc(t(ex.tip, lang))}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    rootEl.innerHTML = `
      <div class="rpg-modal is-wide" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#23704D">
          <div>
            <span class="rpg-badge">LANG-02 · Story Corpus · Juniper's Menu Wall</span>
            <h2 id="rpg-modal-title">${esc(t(rec.drinkName, lang))}</h2>
            <p class="rpg-sub">${esc(t(rec.topicBadge, lang))}</p>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>

        <div class="rpg-modal-body is-spacious">
          ${renderRecipeSwitcherBar(lang)}

          <!-- Crystal-clear Topic Context + Original Schematic -->
          <div class="recipe-context-hero">
            <p class="recipe-context-copy">${esc(t(rec.topicContext, lang))}</p>
            <figure class="topic-figure">
              ${renderTopicIllustration(rec.illustration, lang)}
              <figcaption>${esc(t(rec.illustrationCaption, lang))}</figcaption>
            </figure>
          </div>

          <!-- Clean 3-Part Segmented Tabs -->
          <div class="recipe-segment-tabs" role="tablist">
            <button type="button" role="tab" aria-selected="${recipeInnerTab === 'part2'}" class="seg-tab${recipeInnerTab === 'part2' ? ' is-active' : ''}" data-rtab="part2">
              01 · ${lang === 'zh' ? '完整整稿' : 'Full Script'}
            </button>
            <button type="button" role="tab" aria-selected="${recipeInnerTab === 'turns'}" class="seg-tab${recipeInnerTab === 'turns' ? ' is-active' : ''}" data-rtab="turns">
              02 · ${lang === 'zh' ? `逐轮改写 (${rec.turns.length})` : `Turn-by-Turn (${rec.turns.length})`}
            </button>
            <button type="button" role="tab" aria-selected="${recipeInnerTab === 'beans'}" class="seg-tab${recipeInnerTab === 'beans' ? ' is-active' : ''}" data-rtab="beans">
              03 · ${lang === 'zh' ? '五颗表达豆' : '5 Expressions'}
            </button>
          </div>

          ${tabBody}

          <div class="recipe-provenance-foot">${esc(t(rec.provenance, lang))}</div>
        </div>

        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-jump="pastry-case">
            🥯 ${lang === 'zh' ? '去点心柜：看这篇故事怎么适配不同题型 →' : 'Next: Topic Pastry Cuts →'}
          </button>
          <button type="button" class="rpg-btn" data-jump="bean-shelf">
            🫘 ${lang === 'zh' ? '去豆罐架翻卡' : 'Flip Bean Cards'}
          </button>
          <button type="button" class="rpg-btn" data-close>${lang === 'zh' ? '回到咖啡馆' : 'Back to Café'}</button>
        </div>
      </div>
    `;

    rootEl.querySelectorAll('[data-switch-recipe]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchRecipe(btn.dataset.switchRecipe);
        renderRecipeWallModal();
        bindCommonClose();
      });
    });
    rootEl.querySelectorAll('[data-rtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        recipeInnerTab = btn.dataset.rtab;
        renderRecipeWallModal();
        bindCommonClose();
      });
    });
    rootEl.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.jump;
        close();
        if (onJumpToStation) onJumpToStation(target);
      });
    });
  }

  function renderPastryCaseModal() {
    const { lang } = getState();
    const rec = getRecipe();
    const pastries = rec.pastries;
    const current = pastries[Math.min(selectedPastryIdx, pastries.length - 1)] || pastries[0];

    rootEl.innerHTML = `
      <div class="rpg-modal is-wide" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#B85541">
          <div>
            <span class="rpg-badge">LANG-04 · IELTS Adapter · Ember's Pastry Case</span>
            <h2 id="rpg-modal-title">${lang === 'zh' ? '玻璃点心柜 · 同一段真实故事按不同题型切入' : 'Pastry Display · One True Story, Multiple Prompt Angles'}</h2>
            <p class="rpg-sub">${lang === 'zh' ? '不编造假经历：看看当前这篇练习怎么变成不同口语题的自然开场与收尾。' : 'No fabricated exam stories—see how the active story reframes cleanly for different cue cards.'}</p>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>

        <div class="rpg-modal-body is-spacious">
          ${renderRecipeSwitcherBar(lang)}

          <div class="pastry-shelf-grid is-two">
            ${pastries.map((p, idx) => `
              <button type="button" class="pastry-card-btn${idx === selectedPastryIdx ? ' is-active' : ''}" data-pastry-idx="${idx}">
                <span class="pastry-icon">${pastryEmoji(p.icon)}</span>
                <strong>${esc(t(p.pastryName, lang))}</strong>
                <small>${esc(p.promptTitle)}</small>
              </button>
            `).join('')}
          </div>

          <div class="pastry-detail-card">
            <div class="pastry-detail-top">
              <span class="pastry-big-icon">${pastryEmoji(current.icon)}</span>
              <div>
                <div class="rpg-kicker">${esc(t(rec.topicBadge, lang))}</div>
                <h3>${esc(t(current.pastryName, lang))}</h3>
                <p class="pastry-angle">${esc(t(current.angle, lang))}</p>
              </div>
            </div>
            <div class="pastry-hook-box">
              <span>${lang === 'zh' ? '自然开场示例：' : 'Natural Opening Hook:'}</span>
              <blockquote>“${esc(current.openingHook)}”</blockquote>
            </div>
            <ol class="pastry-beats">
              ${current.beats.map((bt) => `<li>${esc(t(bt, lang))}</li>`).join('')}
            </ol>
          </div>
        </div>

        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-jump="bean-shelf">
            🫘 ${lang === 'zh' ? '去豆罐架翻这篇的 5 颗表达豆 →' : 'Flip This Story’s 5 Bean Cards →'}
          </button>
          <button type="button" class="rpg-btn" data-close>${lang === 'zh' ? '回到咖啡馆' : 'Back to Café'}</button>
        </div>
      </div>
    `;

    rootEl.querySelectorAll('[data-switch-recipe]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchRecipe(btn.dataset.switchRecipe);
        renderPastryCaseModal();
        bindCommonClose();
      });
    });
    rootEl.querySelectorAll('[data-pastry-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPastryIdx = Number(btn.dataset.pastryIdx);
        renderPastryCaseModal();
        bindCommonClose();
      });
    });
    rootEl.querySelector('[data-jump="bean-shelf"]').addEventListener('click', () => {
      close();
      if (onJumpToStation) onJumpToStation('bean-shelf');
    });
  }

  function renderBeanShelfModal() {
    const { lang } = getState();
    const rec = getRecipe();
    const cards = rec.expressions;
    const card = cards[Math.min(beanCardIdx, cards.length - 1)];
    const coldBrew = data.cafe.morningColdBrew;

    rootEl.innerHTML = `
      <div class="rpg-modal" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#6D5696">
          <div>
            <span class="rpg-badge">LANG-03 · Pocket Cards · Sky's Bean Shelf</span>
            <h2 id="rpg-modal-title">${lang === 'zh' ? '烘焙豆罐架 · 同源 5 颗表达复习卡' : 'Bean Jar Shelf · 5 Same-Story Pocket Cards'}</h2>
            <p class="rpg-sub">${esc(t(rec.topicBadge, lang))} — ${lang === 'zh' ? '5 颗豆全部出自同一篇稿件，不混入其他日期的词' : 'All 5 phrases come strictly from this single story'}</p>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>

        <div class="rpg-modal-body is-spacious">
          ${renderRecipeSwitcherBar(lang)}

          <div class="bean-bar">
            <span>${lang === 'zh' ? `第 ${beanCardIdx + 1} / ${cards.length} 颗豆（已翻阅 ${seenBeans.size}/${cards.length}）` : `Bean ${beanCardIdx + 1} / ${cards.length} (Flipped ${seenBeans.size}/${cards.length})`}</span>
            <div class="bean-bar-actions">
              <button type="button" class="rpg-btn is-sm" data-bean-toggle-all>
                ${beanShowAll ? (lang === 'zh' ? '单张翻卡' : 'Single Card') : (lang === 'zh' ? '展开全部 5 张' : 'List All 5')}
              </button>
              <button type="button" class="rpg-btn is-sm" data-bean-reset>${lang === 'zh' ? '重置' : 'Reset'}</button>
            </div>
          </div>

          ${beanShowAll ? `
            <div class="bean-list-all">
              ${cards.map((c, idx) => `
                <div class="bean-list-row">
                  <span class="id-chip">0${idx + 1}</span>
                  <div>
                    <strong>${esc(c.term)}</strong> <span class="bean-zh">— ${esc(c.gloss)}</span>
                    <div class="bean-sent">“${esc(c.example)}”</div>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <button type="button" class="bean-flip-card${beanCardFlipped ? ' is-flipped' : ''}" data-bean-flip aria-pressed="${beanCardFlipped}">
              <span class="bean-roast-tag">${esc(card.roast)}</span>
              <span class="bean-phrase">${esc(card.term)}</span>
              ${beanCardFlipped ? `
                <span class="bean-zh-big">${esc(card.gloss)}</span>
                <span class="bean-sent-big">“${esc(card.example)}”</span>
                <span class="bean-tip">${esc(t(card.tip, lang))}</span>
              ` : `
                <span class="bean-tap-hint">${lang === 'zh' ? '点击豆罐翻转查看中文释义与原句 ↻' : 'Tap to flip for Chinese meaning & context ↻'}</span>
              `}
            </button>

            <div class="bean-nav-row">
              <button type="button" class="rpg-btn is-sm" data-bean-prev>← ${lang === 'zh' ? '上一颗' : 'Prev'}</button>
              <div class="bean-dots">
                ${cards.map((c, idx) => `
                  <button type="button" class="bean-dot${idx === beanCardIdx ? ' is-cur' : ''}${seenBeans.has(c.id) ? ' is-seen' : ''}" data-bean-idx="${idx}">${idx + 1}</button>
                `).join('')}
              </div>
              <button type="button" class="rpg-btn is-sm" data-bean-next>${lang === 'zh' ? '下一颗' : 'Next'} →</button>
            </div>
          `}

          <div class="coldbrew-box">
            <strong>🧊 ${esc(t(coldBrew.title, lang))}</strong>
            <p>${esc(t(coldBrew.desc, lang))}</p>
          </div>
        </div>

        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-jump="door-plaque">
            ▶ ${lang === 'zh' ? '看门口工作实录与真实档案 →' : 'See Proof of Work →'}
          </button>
          <button type="button" class="rpg-btn" data-close>${lang === 'zh' ? '回到咖啡馆' : 'Back to Café'}</button>
        </div>
      </div>
    `;

    rootEl.querySelectorAll('[data-switch-recipe]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchRecipe(btn.dataset.switchRecipe);
        renderBeanShelfModal();
        bindCommonClose();
      });
    });
    const flipBtn = rootEl.querySelector('[data-bean-flip]');
    if (flipBtn) {
      flipBtn.addEventListener('click', () => {
        beanCardFlipped = !beanCardFlipped;
        if (beanCardFlipped) seenBeans.add(card.id);
        renderBeanShelfModal();
        bindCommonClose();
      });
    }
    const prevBtn = rootEl.querySelector('[data-bean-prev]');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        beanCardIdx = (beanCardIdx - 1 + cards.length) % cards.length;
        beanCardFlipped = false;
        renderBeanShelfModal();
        bindCommonClose();
      });
    }
    const nextBtn = rootEl.querySelector('[data-bean-next]');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        beanCardIdx = (beanCardIdx + 1) % cards.length;
        beanCardFlipped = false;
        renderBeanShelfModal();
        bindCommonClose();
      });
    }
    rootEl.querySelectorAll('[data-bean-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        beanCardIdx = Number(b.dataset.beanIdx);
        beanCardFlipped = false;
        renderBeanShelfModal();
        bindCommonClose();
      });
    });
    rootEl.querySelector('[data-bean-toggle-all]').addEventListener('click', () => {
      beanShowAll = !beanShowAll;
      renderBeanShelfModal();
      bindCommonClose();
    });
    rootEl.querySelector('[data-bean-reset]').addEventListener('click', () => {
      beanCardIdx = 0;
      beanCardFlipped = false;
      beanShowAll = false;
      seenBeans = new Set();
      renderBeanShelfModal();
      bindCommonClose();
    });
    rootEl.querySelector('[data-jump="door-plaque"]').addEventListener('click', () => {
      close();
      if (onJumpToStation) onJumpToStation('door-plaque');
    });
  }

  function renderCafeWelcomeModal() {
    const { lang } = getState();
    const guide = data.cafe.welcomeGuide;
    if (!guide) return;

    rootEl.innerHTML = `
      <div class="rpg-modal is-wide" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#C7871A">
          <div>
            <span class="rpg-badge">${esc(t(guide.badge, lang))}</span>
            <h2 id="rpg-modal-title">${esc(t(guide.title, lang))}</h2>
            <p class="rpg-sub">${esc(t(guide.subtitle, lang))}</p>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>
        <div class="rpg-modal-body">
          <div class="guide-station-grid">
            ${guide.stations.map((st) => `
              <button type="button" class="guide-station-card" data-guide-jump="${esc(st.stationId)}">
                <div class="guide-card-top">
                  <span class="guide-step-chip">${esc(st.step)}</span>
                  <span class="guide-role-pill">${esc(t(st.productRole, lang))}</span>
                </div>
                <strong>${st.icon} ${esc(t(st.sceneTitle, lang))}</strong>
                <p>${esc(t(st.desc, lang))}</p>
              </button>
            `).join('')}
          </div>
          <p class="guide-footnote">
            ${lang === 'zh'
              ? '💡 提示：点击上面任意卡片可直接走过去体验，也可以先看一遍 15 秒完整流程演示。'
              : '💡 Tip: Tap any card above to walk right to that station, or watch the 15-second live demo first.'}
          </p>
        </div>
        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-guide-play>
            ▶ ${lang === 'zh' ? '看 15 秒对话酿配方演示' : 'Watch 15s Chat-to-Recipe Demo'}
          </button>
          <button type="button" class="rpg-btn" data-close>
            ${lang === 'zh' ? '我自己逛逛' : 'Explore Freely'}
          </button>
        </div>
      </div>
    `;

    rootEl.querySelectorAll('[data-guide-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.guideJump;
        close();
        if (onJumpToStation) onJumpToStation(target);
      });
    });

    const playBtn = rootEl.querySelector('[data-guide-play]');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        close();
        if (onReplayChat) onReplayChat('Cove', true);
      });
    }
  }

  function renderDoorPlaqueModal() {
    const { lang } = getState();
    const about = data.cafe.aboutPlaque;
    const mediaList = Array.isArray(about.media) ? about.media : [];
    const hasMedia = mediaList.length > 0;

    rootEl.innerHTML = `
      <div class="rpg-modal" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#8F623E">
          <div>
            <span class="rpg-badge">▶ Proof of Work · Language Café</span>
            <h2 id="rpg-modal-title">${esc(t(about.title, lang))}</h2>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>
        <div class="rpg-modal-body is-spacious">
          <p class="rpg-lead">${esc(t(about.summary, lang))}</p>

          <div class="plaque-map-grid">
            <button type="button" class="plaque-station-btn" data-jump="chat-table">
              <strong>🪑 ${lang === 'zh' ? '临窗聊天桌 · Cove' : 'Window Table · Cove'}</strong>
              <span>${lang === 'zh' ? '15 秒真实话题气泡对话演示' : '15s topic bubble demo'}</span>
            </button>
            <button type="button" class="plaque-station-btn" data-jump="recipe-wall">
              <strong>📋 ${lang === 'zh' ? '吧台配方墙 · Juniper' : 'Recipe Wall · Juniper'}</strong>
              <span>${lang === 'zh' ? '机械表 / GPS / 冬至三套结构稿' : 'Watch / GPS / Solstice scripts'}</span>
            </button>
            <button type="button" class="plaque-station-btn" data-jump="pastry-case">
              <strong>🥯 ${lang === 'zh' ? '玻璃点心柜 · Ember' : 'Pastry Case · Ember'}</strong>
              <span>${lang === 'zh' ? '同一故事按题型切出不同开头' : 'Same story reframed by prompt'}</span>
            </button>
            <button type="button" class="plaque-station-btn" data-jump="bean-shelf">
              <strong>🫘 ${lang === 'zh' ? '烘焙豆罐架 · Sky' : 'Bean Shelf · Sky'}</strong>
              <span>${lang === 'zh' ? '同源 5 颗表达豆翻卡 + 早 8 点冷萃' : '5 same-story flip cards + 08:00 jar'}</span>
            </button>
          </div>

          <div class="rpg-mini-list-box">
            <div class="rpg-kicker">${lang === 'zh' ? '已核验真实归档记录' : 'Verified Real Usage Record'}</div>
            <p class="plaque-record-text">${esc(t(about.realRecord, lang))}</p>
          </div>

          ${(hasMedia || data.site.showMediaPlaceholders) ? `
            <div class="showcase-slot-box">
              <div class="rpg-kicker">🎬 ${lang === 'zh' ? '实机截图与录屏' : 'Real-App Media'}</div>
              ${hasMedia ? `
                <div class="plaque-media-list">
                  ${mediaList.map((m) => m.type === 'video'
                    ? `<video controls playsinline src="${esc(m.src)}"></video>`
                    : `<img src="${esc(m.src)}" alt="${esc(t(m.title, lang))}" />`
                  ).join('')}
                </div>
              ` : `<p>${esc(t(about.showcaseSlotNote, lang))}</p>`}
            </div>
          ` : ''}
        </div>
        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-close>${lang === 'zh' ? '继续在店里逛' : 'Keep Exploring Café'}</button>
        </div>
      </div>
    `;

    rootEl.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.jump;
        close();
        if (onJumpToStation) onJumpToStation(target);
      });
    });
  }

  function renderContactModal() {
    const { lang } = getState();
    const contact = data.site.contact || {};
    const byline = contact.byline || '';
    const email = contact.email || '';
    const links = contact.links || [];

    rootEl.innerHTML = `
      <div class="rpg-modal is-compact" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#23704D">
          <div>
            <span class="rpg-badge is-open">Contact</span>
            <h2 id="rpg-modal-title">${lang === 'zh' ? '联系与主页链接' : 'Contact & Links'}</h2>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>
        <div class="rpg-modal-body">
          <div class="contact-card-list">
            ${byline ? `<div class="contact-byline">${esc(byline)}</div>` : ''}
            ${email ? `
              <div class="contact-row">
                <div>
                  <span class="contact-label">Email</span>
                  <strong class="contact-value">${esc(email)}</strong>
                </div>
                <div class="contact-actions">
                  <button type="button" class="rpg-btn is-sm" data-copy-email="${esc(email)}">${lang === 'zh' ? '复制' : 'Copy'}</button>
                  <a class="rpg-btn is-primary is-sm contact-link-btn" href="mailto:${esc(email)}">${lang === 'zh' ? '写邮件' : 'Email'}</a>
                </div>
              </div>
            ` : ''}
            ${links.map((lk) => `
              <a class="contact-row is-link" href="${esc(lk.url)}" target="_blank" rel="noopener noreferrer">
                <div>
                  <span class="contact-label">${esc(lk.label)}</span>
                  <strong class="contact-value">${esc(lk.handle || lk.url)}</strong>
                </div>
                <span class="contact-ext">↗</span>
              </a>
            `).join('')}
          </div>
        </div>
        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn" data-close>${lang === 'zh' ? '关闭' : 'Close'}</button>
        </div>
      </div>
    `;

    const copyBtn = rootEl.querySelector('[data-copy-email]');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(copyBtn.dataset.copyEmail);
          copyBtn.textContent = lang === 'zh' ? '已复制 ✓' : 'Copied ✓';
          setTimeout(() => {
            copyBtn.textContent = lang === 'zh' ? '复制' : 'Copy';
          }, 1800);
        } catch {
          window.location.href = `mailto:${copyBtn.dataset.copyEmail}`;
        }
      });
    }
  }

  function renderQuickBrowseModal() {
    const { lang } = getState();
    const buildings = data.estate.buildings;
    const spaces = data.overview.spaces || [];
    const filteredSpaces = spaces.filter((sp) => browseFilter === 'all' || sp.id === browseFilter);
    const contact = data.site.contact || {};
    const ghLink = (contact.links || []).find((l) => l.id === 'github');

    rootEl.innerHTML = `
      <div class="rpg-modal is-wide is-tall" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#23704D">
          <div>
            <span class="rpg-badge is-open">${lang === 'zh' ? '花园功能总览' : 'Garden Directory'}</span>
            <h2 id="rpg-modal-title">${lang === 'zh' ? "Wilson's Garden · 4 处核心空间一览" : "Wilson's Garden · 4 Core Spaces"}</h2>
            <p class="rpg-sub">${esc(t(data.site.brand.tagline, lang))}</p>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>
        <div class="rpg-modal-body">
          <div class="browse-filter-row">
            <button type="button" class="voice-pill${browseFilter === 'all' ? ' is-active' : ''}" data-bf="all">${lang === 'zh' ? '全部 4 处空间' : 'All 4 Spaces'}</button>
            ${spaces.map((sp) => `
              <button type="button" class="voice-pill${browseFilter === sp.id ? ' is-active' : ''}" data-bf="${esc(sp.id)}">${esc(t(sp.name, lang))}</button>
            `).join('')}
          </div>

          <div class="browse-groups">
            ${filteredSpaces.map((sp) => {
              const b = buildings.find((item) => item.id === sp.id);
              const isOpen = b && b.access.status === 'open';
              return `
                <div class="browse-lab-card" style="--accent:${sp.accent}">
                  <div class="browse-lab-head">
                    <div>
                      <span class="rpg-badge${isOpen ? ' is-open' : ' is-locked'}">${isOpen ? (lang === 'zh' ? '已开放' : 'OPEN') : (sp.id === 'ai-engineering' ? (lang === 'zh' ? '拟支持 · Coming Soon' : 'Planned · Coming Soon') : 'Coming Soon')}</span>
                      <h3>${esc(t(sp.name, lang))} · ${esc(t(sp.subtitle, lang))}</h3>
                    </div>
                    ${isOpen && sp.id === 'language' ? `<button type="button" class="rpg-btn is-primary is-sm" data-enter-cafe>☕ ${lang === 'zh' ? '走进咖啡馆 →' : 'Enter Café →'}</button>` : ''}
                  </div>
                  ${(sp.workflowStatus || sp.siteDemoStatus) ? `
                    <div class="overview-status-pills">
                      ${sp.workflowStatus ? `<span class="${sp.id === 'ai-engineering' ? 'status-pill-planned' : 'status-pill-workflow'}">${esc(t(sp.workflowStatus, lang))}</span>` : ''}
                      ${sp.siteDemoStatus ? `<span class="status-pill-demo">${esc(t(sp.siteDemoStatus, lang))}</span>` : ''}
                    </div>
                  ` : ''}
                  <div class="browse-prod-grid">
                    ${(sp.items || []).map((item) => `
                      <div class="browse-prod-item">
                        <strong class="browse-prod-title">${esc(t(item.title, lang))}</strong>
                        <p class="browse-prod-tagline">${esc(t(item.tagline, lang))}</p>
                        ${Array.isArray(item.features) && item.features.length > 0 ? `
                          <ul class="browse-feat-list">
                            ${item.features.map((f) => `<li>${esc(t(f, lang))}</li>`).join('')}
                          </ul>
                        ` : ''}
                      </div>
                    `).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          ${(contact.byline || contact.email || ghLink) ? `
            <div class="browse-quiet-foot">
              <div class="browse-quiet-links">
                ${contact.email ? `
                  <button type="button" class="quiet-link-btn" data-copy-quiet="${esc(contact.email)}">
                    ✉️ ${esc(contact.email)}
                  </button>
                ` : ''}
                ${contact.byline ? `<span class="quiet-byline">${esc(contact.byline)}</span>` : ''}
                ${ghLink ? `
                  <a class="quiet-link-btn" href="${esc(ghLink.url)}" target="_blank" rel="noopener noreferrer">
                    GitHub · ${esc(ghLink.handle || 'Profile')} ↗
                  </a>
                ` : ''}
              </div>
            </div>
          ` : ''}
        </div>
        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-enter-cafe>☕ ${lang === 'zh' ? '走进语言咖啡馆' : 'Enter Language Café'}</button>
          <button type="button" class="rpg-btn" data-close>${lang === 'zh' ? '回到电子花园' : 'Back to Garden'}</button>
        </div>
      </div>
    `;

    rootEl.querySelectorAll('[data-bf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        browseFilter = btn.dataset.bf;
        preserveModalScroll(() => {
          renderQuickBrowseModal();
          bindCommonClose();
        }, { focusSelector: `[data-bf="${btn.dataset.bf}"]` });
      });
    });
    rootEl.querySelectorAll('[data-enter-cafe]').forEach((btn) => {
      btn.addEventListener('click', () => {
        close({ silent: true });
        if (onEnterCafe) onEnterCafe();
      });
    });
    const qCopy = rootEl.querySelector('[data-copy-quiet]');
    if (qCopy) {
      qCopy.addEventListener('click', async () => {
        const addr = qCopy.dataset.copyQuiet;
        try {
          await navigator.clipboard.writeText(addr);
          qCopy.textContent = lang === 'zh' ? `✓ 已复制 ${addr}` : `✓ Copied ${addr}`;
          setTimeout(() => {
            qCopy.textContent = `✉️ ${addr}`;
          }, 1800);
        } catch {
          window.location.href = `mailto:${addr}`;
        }
      });
    }
  }

  function renderRoomLoadErrorModal(payload = {}) {
    const { lang } = getState();
    const roomName = payload.roomName || (lang === 'zh' ? '语言咖啡馆' : 'Language Café');
    const errorMsg = payload.error || (lang === 'zh' ? '房间数据暂不可用。' : 'Room data is temporarily unavailable.');

    rootEl.innerHTML = `
      <div class="rpg-modal is-compact" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#8F3E30">
          <div>
            <span class="rpg-badge is-locked">${lang === 'zh' ? '房间加载失败' : 'Room Load Error'}</span>
            <h2 id="rpg-modal-title">${esc(roomName)}</h2>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>
        <div class="rpg-modal-body">
          <div class="retry-room-box">
            <strong>${lang === 'zh' ? '花园外部仍可正常浏览' : 'The Garden exterior remains usable'}</strong>
            <p class="rpg-lead">${lang === 'zh' ? '当前未能加载此空间的数据文件，你可以就地重试或留在电子花园。' : 'Could not load data for this space. Retry in place or stay in the Garden.'}</p>
            <small data-retry-err>${esc(errorMsg)}</small>
          </div>
        </div>
        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-retry-room>
            ↻ ${lang === 'zh' ? '重试加载该空间' : 'Retry Loading Space'}
          </button>
          <button type="button" class="rpg-btn" data-close>${lang === 'zh' ? '留在电子花园' : 'Stay in Garden'}</button>
        </div>
      </div>
    `;

    const retryBtn = rootEl.querySelector('[data-retry-room]');
    if (retryBtn && typeof payload.onRetry === 'function') {
      retryBtn.addEventListener('click', async () => {
        retryBtn.disabled = true;
        retryBtn.textContent = lang === 'zh' ? '正在重试…' : 'Retrying…';
        try {
          const ok = await payload.onRetry();
          if (ok) {
            close({ silent: true });
            return;
          }
        } catch (err) {
          const errEl = rootEl.querySelector('[data-retry-err]');
          if (errEl) errEl.textContent = err?.message || errorMsg;
        }
        retryBtn.disabled = false;
        retryBtn.textContent = lang === 'zh' ? '↻ 重试加载该空间' : '↻ Retry Loading Space';
      });
    }
  }

  function bindCommonClose() {
    rootEl.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', () => close()));
  }

  function renderActiveType(type, payload) {
    if (type === 'room-load-error') renderRoomLoadErrorModal(payload);
    else if (type === 'signpost') renderSignpost(payload);
    else if (type === 'chat-table' && data.cafe) renderChatTableModal(payload || {});
    else if (type === 'recipe-wall' && data.cafe) renderRecipeWallModal();
    else if (type === 'pastry-case' && data.cafe) renderPastryCaseModal();
    else if (type === 'bean-shelf' && data.cafe) renderBeanShelfModal();
    else if (type === 'door-plaque' && data.cafe) renderDoorPlaqueModal();
    else if (type === 'cafe-welcome' && data.cafe) renderCafeWelcomeModal();
    else if (type === 'contact') renderContactModal();
    else if (type === 'quick-browse') renderQuickBrowseModal();
    bindCommonClose();
  }

  rootEl.addEventListener('click', (e) => {
    if (e.target === rootEl) close();
  });

  window.addEventListener('keydown', (e) => {
    if (!activeModal) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = getFocusableElements();
      if (focusables.length === 0) {
        e.preventDefault();
        focusModalEntry();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !rootEl.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !rootEl.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  return {
    open(type, payload) {
      if (!activeModal && document.activeElement && !rootEl.contains(document.activeElement)) {
        lastFocusedEl = document.activeElement;
      }
      if (payload?.recipeId) switchRecipe(payload.recipeId);
      activeModal = { type, payload };
      rootEl.hidden = false;
      renderActiveType(type, payload);
      focusModalEntry();
    },
    rerenderActive() {
      if (!activeModal) return;
      preserveModalScroll(() => {
        renderActiveType(activeModal.type, activeModal.payload);
      });
    },
    attachRoomData(key) {
      if (key === 'cafe' && data.cafe && !selectedRecipeId) {
        selectedRecipeId = data.cafe.defaultRecipeId || data.cafe.recipes?.[0]?.recipeId || null;
      }
    },
    close,
    isOpen() {
      return Boolean(activeModal);
    },
    getActiveType() {
      return activeModal?.type || null;
    }
  };
}
