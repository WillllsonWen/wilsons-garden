/**
 * Interactive RPG Overlays for Wilson's Garden & Language Café.
 * Features spacious editorial Recipe Cards with original Watch / GPS / Solstice schematics,
 * synchronized Pastry Topic Cuts, Same-Story 5-Bean Flashcards, and unified Proof of Work plaque.
 */
import { t, esc } from '../i18n.js';
import { createPostModalRenderer } from './postModals.js?v=20270102i';
import {
  getTopicAnchor,
  getCafeFeaturedBeans,
  getCafeArchiveTerms,
  sourceKindBadgeClass,
  renderCafeTopicVisual
} from './topicVisuals.js?v=20270102i';

function pastryEmoji(icon) {
  if (icon === 'bagel') return '🥯';
  if (icon === 'shield') return '🛡️';
  return '🥐';
}

export function createOverlayController({
  rootEl,
  data,
  getState,
  onClose,
  onEnterCafe,
  onEnterPost,
  onJumpToStation,
  onSelectRecipe,
  onReplayChat,
  onPlayPostDemo,
  onBoardStateChange
}) {
  let activeModal = null;
  let lastFocusedEl = null;

  let selectedRecipeId = data.cafe?.defaultRecipeId || data.cafe?.recipes?.[0]?.recipeId || null;
  let recipeInnerTab = 'part2'; // 'part2' | 'turns' | 'beans'
  let selectedPastryIdx = 0;
  let beanCardIdx = 0;
  let beanCardFlipped = false;
  let beanShowAll = false;
  const seenBeansByRecipe = {};
  const archiveOpenByRecipe = {};
  let watchFullScriptOpen = false;
  let watchFullTurnsOpen = false;
  let browseFilter = 'all';

  // Fallback per-topic speaking state when Daily Post is absent (e.g., Café-only public build)
  const localSpeakingState = {};
  function getTopicSpeakingStatus(topicId) {
    if (postModals && typeof postModals.getSpeakingStatus === 'function') {
      return postModals.getSpeakingStatus(topicId);
    }
    return localSpeakingState[topicId] || 'not_viewed';
  }
  function markTopicViewed(topicId) {
    if (!topicId) return;
    if (!localSpeakingState[topicId] || localSpeakingState[topicId] === 'not_viewed') {
      localSpeakingState[topicId] = 'viewed';
    }
    if (postModals && typeof postModals.markSpeakingViewed === 'function') {
      postModals.markSpeakingViewed(topicId);
    }
  }
  function toggleTopicPracticed(topicId) {
    if (!topicId) return;
    if (postModals && typeof postModals.toggleSpeakingPracticed === 'function') {
      postModals.toggleSpeakingPracticed(topicId);
      localSpeakingState[topicId] = postModals.getSpeakingStatus(topicId);
      return;
    }
    localSpeakingState[topicId] = localSpeakingState[topicId] === 'practiced' ? 'viewed' : 'practiced';
  }
  function getSeenBeansSet(recipeId) {
    if (!seenBeansByRecipe[recipeId]) seenBeansByRecipe[recipeId] = new Set();
    return seenBeansByRecipe[recipeId];
  }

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

  function preserveModalScroll(renderFn, { focusSelector = null, scrollTargetSelector = null } = {}) {
    const prevBody = rootEl.querySelector('.rpg-modal-body');
    const prevTop = prevBody ? prevBody.scrollTop : 0;
    renderFn();
    const modal = rootEl.querySelector('.rpg-modal');
    if (modal && !modal.hasAttribute('tabindex')) modal.setAttribute('tabindex', '-1');
    const nextBody = rootEl.querySelector('.rpg-modal-body');
    if (nextBody) nextBody.scrollTop = prevTop;
    if (scrollTargetSelector) {
      const scrollEl = rootEl.querySelector(scrollTargetSelector);
      if (scrollEl && nextBody) {
        const bodyRect = nextBody.getBoundingClientRect();
        const elRect = scrollEl.getBoundingClientRect();
        if (elRect.top < bodyRect.top || elRect.bottom > bodyRect.bottom) {
          scrollEl.scrollIntoView({ block: 'nearest', behavior: 'auto' });
        }
      }
    }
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

  /* Calm, intuitive editorial Coffee Recipe Card */
  function renderRecipeWallModal() {
    const { lang } = getState();
    const rec = getRecipe();
    const anchor = getTopicAnchor(data, rec.topicId);
    const featuredBeans = getCafeFeaturedBeans(data, rec.topicId);
    const archiveTerms = getCafeArchiveTerms(data, rec.topicId);
    const isArchiveOpen = Boolean(archiveOpenByRecipe[rec.recipeId]);
    const spStatus = getTopicSpeakingStatus(rec.topicId);
    const isLinkedZpd = Boolean(rec.linkedZpdIssueId);

    // Strictly mark ONLY this displayed topic as 'viewed' (NEVER practiced!)
    markTopicViewed(rec.topicId);

    const statusBadgeText = spStatus === 'practiced'
      ? (lang === 'zh' ? '✓ 已确认练过' : '✓ Practiced')
      : (lang === 'zh' ? '已查看（≠已练）' : 'Viewed only');

    const cafeConnectionText = isLinkedZpd
      ? (lang === 'zh'
        ? `与 ✉️ 每日邮局「22:00 ZPD 小刊」及「08:05 晨间词卡」同一主题呼应（本馆侧重英文口述与改写）`
        : `Corresponds to ✉️ Daily Post 22:00 ZPD & 08:05 review (focuses here on spoken English)`)
      : (lang === 'zh'
        ? `语言咖啡馆独立节气文化叙事样本（每日邮局无对应 ZPD 小刊）`
        : `Standalone Language Café cultural storytelling sample`);

    let tabBody = '';
    if (recipeInnerTab === 'part2') {
      const paras = Array.isArray(rec.scriptParagraphs) && rec.scriptParagraphs.length
        ? rec.scriptParagraphs
        : [rec.part2];
      tabBody = `
        <div class="recipe-editorial-pane">
          <div class="recipe-pane-eyebrow">
            ${rec.recipeId === 'RECIPE-WATCH'
              ? (lang === 'zh' ? 'Part 2 精简展示稿（保留既认可版 · 约 150 词）' : 'Concise Display Script (Approved ~150 words)')
              : rec.recipeId === 'RECIPE-SOLSTICE'
                ? (lang === 'zh' ? '完整节气文化口述稿（保留既认可版 · 约 140 词）' : 'Cultural Storytelling Script (Approved ~140 words)')
                : (lang === 'zh' ? '完整学术口语稿（4 段 · 2027-01-01 真实练习归档）' : 'Full Academic Speaking Script (4 paragraphs · 2027-01-01)')}
          </div>
          <div class="recipe-prose-stack">
            ${paras.map((p) => `<p class="recipe-prose">${esc(p)}</p>`).join('')}
          </div>

          ${Array.isArray(rec.fullScriptParagraphs) && rec.fullScriptParagraphs.length ? `
            <div class="expandable-bank-box is-subtle">
              <div class="expandable-bank-head">
                <strong>📄 ${esc(t(rec.fullScriptTitle, lang))}</strong>
                <button type="button" class="rpg-btn is-sm" data-toggle-watch-full-script aria-expanded="${watchFullScriptOpen}">
                  ${watchFullScriptOpen ? (lang === 'zh' ? '收起完整原稿 ▲' : 'Collapse ▲') : (lang === 'zh' ? '展开完整原稿 ▼' : 'Expand ▼')}
                </button>
              </div>
              ${watchFullScriptOpen ? `
                <div class="recipe-prose-stack is-expanded-archive">
                  ${rec.fullScriptParagraphs.map((p) => `<p class="recipe-prose">${esc(p)}</p>`).join('')}
                </div>
              ` : ''}
            </div>
          ` : ''}

          <div class="recipe-inline-beans">
            <span class="rib-label">${archiveTerms.length > featuredBeans.length
              ? (lang === 'zh' ? `本篇 5 颗精选表达豆（完整表达库共 ${archiveTerms.length} 条）：` : `5 Featured Beans (${archiveTerms.length} total in archive):`)
              : (lang === 'zh' ? `本篇 ${featuredBeans.length} 颗核心表达豆：` : `${featuredBeans.length} Core Expressions:`)}</span>
            <div class="rib-chips">
              ${featuredBeans.map((ex) => `<span><strong>${esc(ex.en)}</strong> · ${esc(ex.zh)}</span>`).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (recipeInnerTab === 'turns') {
      tabBody = `
        <div class="recipe-editorial-pane">
          <div class="recipe-pane-eyebrow">
            ${rec.recipeId === 'RECIPE-WATCH'
              ? (lang === 'zh' ? '精简 5 轮改写（保留原版 · 下方可展开完整 12 轮真实讨论）' : '5 Quick Turn Edits (+ Expandable 12-Turn Archive)')
              : (lang === 'zh' ? `真实逐轮复盘与改写（共 ${rec.turns.length} 项 · 非逐字录音）` : `Authentic Turn-by-Turn Refinements (${rec.turns.length} items)`)}
          </div>
          <div class="clean-turns-list">
            ${rec.turns.map((tr) => `
              <div class="clean-turn-card">
                ${tr.topic ? `<div class="ct-topic">#${tr.turn} · ${esc(tr.topic)}</div>` : ''}
                <div class="ct-row is-raw"><span>${lang === 'zh' ? '原表达/原意' : 'Before'}</span><p>“${esc(tr.sourceExcerpt)}”</p></div>
                <div class="ct-row is-pol"><span>${lang === 'zh' ? '精修后' : 'Polished'}</span><p>“${esc(tr.polished)}”</p></div>
                <div class="ct-tip">${esc(t(tr.explanation, lang))}</div>
              </div>
            `).join('')}
          </div>

          ${Array.isArray(rec.corrections) && rec.corrections.length ? `
            <div class="cafe-corrections-box">
              <div class="rpg-kicker">${lang === 'zh' ? `当晚典型语言纠错（${rec.corrections.length} 条 · 有原始表达依据）` : `Authentic Session Corrections (${rec.corrections.length})`}</div>
              <div class="zpd-table-wrap">
                <table class="zpd-table">
                  <thead>
                    <tr>
                      <th>${lang === 'zh' ? '原表达' : 'Original'}</th>
                      <th>${lang === 'zh' ? '精修' : 'Polished'}</th>
                      <th>${lang === 'zh' ? '要点' : 'Note'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rec.corrections.map((c) => `
                      <tr>
                        <td><code>${esc(c.raw)}</code></td>
                        <td><strong>${esc(c.polished)}</strong></td>
                        <td>${esc(t(c.note, lang))}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}

          ${Array.isArray(rec.fullTurns) && rec.fullTurns.length ? `
            <div class="expandable-bank-box is-subtle">
              <div class="expandable-bank-head">
                <strong>💬 ${lang === 'zh' ? `12-25 完整 12 轮讨论复盘（展开查看全部 ${rec.fullTurns.length} 轮）` : `Full 12-Turn Discussion Archive (${rec.fullTurns.length} turns)`}</strong>
                <button type="button" class="rpg-btn is-sm" data-toggle-watch-full-turns aria-expanded="${watchFullTurnsOpen}">
                  ${watchFullTurnsOpen ? (lang === 'zh' ? '收起 12 轮 ▲' : 'Collapse ▲') : (lang === 'zh' ? '展开 12 轮 ▼' : 'Expand 12 Turns ▼')}
                </button>
              </div>
              ${watchFullTurnsOpen ? `
                <div class="clean-turns-list">
                  ${rec.fullTurns.map((tr) => `
                    <div class="clean-turn-card">
                      <div class="ct-topic">Turn ${tr.turn} · ${esc(tr.topic)}</div>
                      <div class="ct-row is-raw"><span>${lang === 'zh' ? '原提问意' : 'Context'}</span><p>${esc(tr.sourceExcerpt)}</p></div>
                      <div class="ct-row is-pol"><span>${lang === 'zh' ? '精修表达' : 'Polished'}</span><p>“${esc(tr.polished)}”</p></div>
                      <div class="ct-tip">${esc(t(tr.explanation, lang))}</div>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>
      `;
    } else {
      tabBody = `
        <div class="recipe-editorial-pane">
          <div class="recipe-pane-eyebrow">${archiveTerms.length > featuredBeans.length
            ? (lang === 'zh' ? `精选 5 颗表达豆（快速复习）· 完整库共 ${archiveTerms.length} 条真实表达` : `5 Featured Beans · ${archiveTerms.length} Authentic Expressions`)
            : (lang === 'zh' ? `本篇 ${featuredBeans.length} 颗真实核心表达豆（不凑数）` : `${featuredBeans.length} Authentic Core Expressions`)}</div>
          <div class="clean-beans-grid">
            ${featuredBeans.map((ex, i) => `
              <div class="clean-bean-row">
                <span class="cb-num">0${i + 1}</span>
                <div>
                  <div class="cb-head">
                    <strong>${esc(ex.en)}</strong>
                    <span>${esc(ex.zh)}</span>
                    <span class="source-kind-pill ${sourceKindBadgeClass(ex.sourceKind)}">${esc(t(ex.sourceLabel, lang))}</span>
                  </div>
                  <div class="cb-ex">“${esc(ex.example)}”</div>
                </div>
              </div>
            `).join('')}
          </div>

          ${archiveTerms.length > featuredBeans.length ? `
          <div class="expandable-bank-box">
            <div class="expandable-bank-head">
              <div>
                <strong>📚 ${lang === 'zh' ? `完整表达库（共 ${archiveTerms.length} 条 · 以真实素材为准，不凑数）` : `Full Expression Archive (${archiveTerms.length} real entries)`}</strong>
                <small>${lang === 'zh' ? '逐条区分真实复盘、文章预习与原稿提取；例句为复习示例' : 'Labels actual review, article preview, or script extract'}</small>
              </div>
              <button type="button" class="rpg-btn is-sm" data-toggle-recipe-archive aria-expanded="${isArchiveOpen}">
                ${isArchiveOpen ? (lang === 'zh' ? '收起完整库 ▲' : 'Collapse ▲') : (lang === 'zh' ? `展开全部 ${archiveTerms.length} 条 ▼` : `Expand ${archiveTerms.length} ▼`)}
              </button>
            </div>
            ${isArchiveOpen ? `
              <div class="archive-term-list">
                ${archiveTerms.map((tm, i) => `
                  <div class="archive-term-row">
                    <span class="id-chip">${String(i + 1).padStart(2, '0')}</span>
                    <div class="archive-term-body">
                      <div class="archive-term-top">
                        <strong>${esc(tm.en)}</strong>${tm.alias ? ` <small>(${esc(tm.alias)})</small>` : ''}
                        <span class="bean-zh">— ${esc(tm.zh)}</span>
                        <span class="source-kind-pill ${sourceKindBadgeClass(tm.sourceKind)}">${esc(t(tm.sourceLabel, lang))}</span>
                        ${tm.inMorningReview ? `<span class="morning-tag-pill">${lang === 'zh' ? '晨复' : 'AM'}</span>` : ''}
                      </div>
                      <div class="bean-sent">“${esc(tm.example)}”</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
          ` : ''}
        </div>
      `;
    }

    rootEl.innerHTML = `
      <div class="rpg-modal is-wide is-tall" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#23704D">
          <div>
            <span class="rpg-badge">LANG-02 · ${esc(t(rec.genreLabel || { zh: '口语配方', en: 'Speaking Recipe' }, lang))} · Juniper's Wall</span>
            <h2 id="rpg-modal-title">${esc(t(rec.drinkName, lang))}</h2>
            <p class="rpg-sub">${esc(t(rec.topicBadge, lang))}</p>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>

        <div class="rpg-modal-body is-spacious">
          <!-- Row 1: Recipe Switcher + Quiet Practice Status -->
          <div class="zpd-top-bar">
            ${renderRecipeSwitcherBar(lang)}
            <div class="pss-action">
              <span class="legal-rev-pill${spStatus === 'practiced' ? ' is-done' : ''}">${esc(statusBadgeText)}</span>
              <button type="button" class="rpg-btn is-sm${spStatus === 'practiced' ? ' is-primary' : ''}" data-cafe-toggle-practiced>
                ${spStatus === 'practiced' ? (lang === 'zh' ? '撤销' : 'Undo') : (lang === 'zh' ? '标记已练' : 'Mark Practiced')}
              </button>
            </div>
          </div>

          <!-- Row 2: Clean Inner-Connection Label (No pushy jump buttons!) -->
          <div class="connection-note-bar">
            <span class="conn-tag ${isLinkedZpd ? 'is-linked' : 'is-solo'}">
              ${isLinkedZpd ? (lang === 'zh' ? '🔗 内在联系' : '🔗 Linked Theme') : (lang === 'zh' ? '❄️ 独立文化专题' : '❄️ Standalone Culture')}
            </span>
            <span>${esc(cafeConnectionText)}</span>
          </div>

          <!-- Row 3: Compact Side-by-Side Hero so 3 Tabs + Script sit immediately in view! -->
          <div class="cafe-compact-hero">
            <div class="cafe-compact-copy">
              <p class="recipe-context-copy">${esc(t(rec.topicContext, lang))}</p>
              <div class="cafe-compact-meta">
                <span><strong>${esc(rec.sourceMeta.practiceDate)}</strong> · ${esc(t(rec.sourceMeta.sourceKind, lang))}</span>
              </div>
            </div>
            <div class="cafe-compact-visual">
              ${renderCafeTopicVisual(anchor, rec, lang)}
            </div>
          </div>

          <!-- Row 4: Clean 3-Part Segmented Tabs -->
          <div class="recipe-segment-tabs" role="tablist">
            <button type="button" role="tab" aria-selected="${recipeInnerTab === 'part2'}" class="seg-tab${recipeInnerTab === 'part2' ? ' is-active' : ''}" data-rtab="part2">
              01 · ${lang === 'zh' ? '完整整稿' : 'Full Script'}
            </button>
            <button type="button" role="tab" aria-selected="${recipeInnerTab === 'turns'}" class="seg-tab${recipeInnerTab === 'turns' ? ' is-active' : ''}" data-rtab="turns">
              02 · ${lang === 'zh' ? `逐轮改写 (${rec.turns.length})` : `Turn Edits (${rec.turns.length})`}
            </button>
            <button type="button" role="tab" aria-selected="${recipeInnerTab === 'beans'}" class="seg-tab${recipeInnerTab === 'beans' ? ' is-active' : ''}" data-rtab="beans">
              03 · ${archiveTerms.length > featuredBeans.length
                ? (lang === 'zh' ? `5 颗豆 / ${archiveTerms.length} 词库` : `5 Beans / ${archiveTerms.length} Bank`)
                : (lang === 'zh' ? `${featuredBeans.length} 颗核心表达豆` : `${featuredBeans.length} Core Beans`)}
            </button>
          </div>

          ${tabBody}

          <div class="recipe-provenance-foot">
            <span>${esc(t(rec.provenance, lang))} · ${esc(t(rec.sourceMeta.practiceStats, lang))}</span>
          </div>
        </div>

        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-jump="pastry-case">
            🥯 ${lang === 'zh' ? '去点心柜：按题型切入 →' : 'Pastry Cuts →'}
          </button>
          <button type="button" class="rpg-btn" data-jump="bean-shelf">
            🫘 ${lang === 'zh' ? '去豆罐翻卡' : 'Bean Cards'}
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
        const body = rootEl.querySelector('.rpg-modal-body');
        if (body) body.scrollTop = 0;
      });
    });
    rootEl.querySelectorAll('[data-rtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        recipeInnerTab = btn.dataset.rtab;
        preserveModalScroll(() => {
          renderRecipeWallModal();
          bindCommonClose();
        }, { focusSelector: `[data-rtab="${recipeInnerTab}"]` });
      });
    });
    rootEl.querySelector('[data-toggle-watch-full-script]')?.addEventListener('click', () => {
      watchFullScriptOpen = !watchFullScriptOpen;
      preserveModalScroll(() => {
        renderRecipeWallModal();
        bindCommonClose();
      }, { focusSelector: '[data-toggle-watch-full-script]' });
    });
    rootEl.querySelector('[data-toggle-watch-full-turns]')?.addEventListener('click', () => {
      watchFullTurnsOpen = !watchFullTurnsOpen;
      preserveModalScroll(() => {
        renderRecipeWallModal();
        bindCommonClose();
      }, { focusSelector: '[data-toggle-watch-full-turns]' });
    });
    rootEl.querySelector('[data-toggle-recipe-archive]')?.addEventListener('click', () => {
      archiveOpenByRecipe[rec.recipeId] = !archiveOpenByRecipe[rec.recipeId];
      preserveModalScroll(() => {
        renderRecipeWallModal();
        bindCommonClose();
      }, { focusSelector: '[data-toggle-recipe-archive]' });
    });
    rootEl.querySelector('[data-cafe-toggle-practiced]')?.addEventListener('click', () => {
      toggleTopicPracticed(rec.topicId);
      preserveModalScroll(() => {
        renderRecipeWallModal();
        bindCommonClose();
      }, { focusSelector: '[data-cafe-toggle-practiced]' });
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
    const cards = getCafeFeaturedBeans(data, rec.topicId);
    const archiveTerms = getCafeArchiveTerms(data, rec.topicId);
    const seenSet = getSeenBeansSet(rec.recipeId);
    const isArchiveOpen = Boolean(archiveOpenByRecipe[rec.recipeId]);
    const card = cards[Math.min(beanCardIdx, cards.length - 1)] || cards[0];
    const spStatus = getTopicSpeakingStatus(rec.topicId);
    const isLinkedPost = Boolean(rec.linkedZpdIssueId);

    markTopicViewed(rec.topicId);

    rootEl.innerHTML = `
      <div class="rpg-modal is-wide is-tall" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#6D5696">
          <div>
            <span class="rpg-badge">LANG-03 · Pocket Cards · Sky's Bean Shelf</span>
            <h2 id="rpg-modal-title">${lang === 'zh' ? '烘焙豆罐架 · 5 颗表达豆速翻 + 完整表达库' : 'Bean Jar Shelf · 5 Quick Beans + Full Archive'}</h2>
            <p class="rpg-sub">${esc(t(rec.topicBadge, lang))} — ${archiveTerms.length > cards.length
              ? (lang === 'zh' ? `5 颗精选速翻，可展开全部 ${archiveTerms.length} 条真实表达` : `5 quick-flip beans + ${archiveTerms.length} real archive items`)
              : (lang === 'zh' ? `本篇共 ${cards.length} 颗真实核心表达豆（不凑数）` : `${cards.length} authentic core expression beans`)}</p>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>

        <div class="rpg-modal-body is-spacious">
          ${renderRecipeSwitcherBar(lang)}

          <div class="connection-note-bar">
            <span class="conn-tag ${isLinkedPost ? 'is-linked' : 'is-solo'}">
              ${isLinkedPost ? (lang === 'zh' ? '🔗 内在联系' : '🔗 Linked Theme') : (lang === 'zh' ? '❄️ 独立词库' : '❄️ Standalone')}
            </span>
            <span>${isLinkedPost
              ? (lang === 'zh' ? '本篇与 ✉️ 每日邮局「08:05 口语复习」及「22:00 ZPD 小刊」共用规范词池，侧重不同复习节奏。' : 'Shares canonical terms with ✉️ Daily Post 08:05 morning review & 22:00 ZPD.')
              : (lang === 'zh' ? '冬至节气文化独立词库（每日邮局无对应 ZPD）。' : 'Standalone Winter Solstice cultural expression archive.')}</span>
          </div>

          <div class="bean-bar">
            <span>${lang === 'zh' ? `精选第 ${beanCardIdx + 1} / ${cards.length} 颗豆（已翻阅 ${seenSet.size}/${cards.length} · 翻阅≠已练）` : `Featured ${beanCardIdx + 1} / ${cards.length} (Viewed ${seenSet.size}/${cards.length})`}</span>
            <div class="bean-bar-actions">
              <button type="button" class="rpg-btn is-sm" data-bean-toggle-all>
                ${beanShowAll ? (lang === 'zh' ? '单张翻卡' : 'Single Card') : (lang === 'zh' ? '列举 5 颗精选' : 'List 5 Beans')}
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
                    <strong>${esc(c.en)}</strong> <span class="bean-zh">— ${esc(c.zh)}</span>
                    <span class="source-kind-pill ${sourceKindBadgeClass(c.sourceKind)}">${esc(t(c.sourceLabel, lang))}</span>
                    <div class="bean-sent">“${esc(c.example)}”</div>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <button type="button" class="bean-flip-card${beanCardFlipped ? ' is-flipped' : ''}" data-bean-flip aria-pressed="${beanCardFlipped}">
              <span class="bean-roast-tag">${esc(t(card.sourceLabel, lang))}</span>
              <span class="bean-phrase">${esc(card.en)}${card.alias ? ` <small>(${esc(card.alias)})</small>` : ''}</span>
              ${beanCardFlipped ? `
                <span class="bean-zh-big">${esc(card.zh)}</span>
                <span class="bean-sent-big">“${esc(card.example)}”</span>
                <span class="bean-tip">${lang === 'zh' ? '复习示例句（非逐字录音；翻看不会自动计入已练习）' : 'Review example sentence (flipping never fakes practice)'}</span>
              ` : `
                <span class="bean-tap-hint">${lang === 'zh' ? '点击豆罐翻转查看中文释义与例句 ↻' : 'Tap to flip for Chinese meaning & example ↻'}</span>
              `}
            </button>

            <div class="bean-nav-row">
              <button type="button" class="rpg-btn is-sm" data-bean-prev>← ${lang === 'zh' ? '上一颗' : 'Prev'}</button>
              <div class="bean-dots">
                ${cards.map((c, idx) => `
                  <button type="button" class="bean-dot${idx === beanCardIdx ? ' is-cur' : ''}${seenSet.has(c.id) ? ' is-seen' : ''}" data-bean-idx="${idx}">${idx + 1}</button>
                `).join('')}
              </div>
              <button type="button" class="rpg-btn is-sm" data-bean-next>${lang === 'zh' ? '下一颗' : 'Next'} →</button>
            </div>
          `}

          <div class="post-practice-confirm-bar">
            <span>
              ${spStatus === 'practiced'
                ? (lang === 'zh' ? '✓ 你已手动确认本轮练过本篇口语表达' : '✓ Self-confirmed practiced this session')
                : (lang === 'zh' ? '状态：仅已查看（打开卡片与翻豆绝不自动算已练习）' : 'Status: Viewed only (opening or flipping never marks practiced)')}
            </span>
            <button type="button" class="rpg-btn is-sm${spStatus === 'practiced' ? ' is-primary' : ''}" data-bean-toggle-practiced>
              ${spStatus === 'practiced' ? (lang === 'zh' ? '撤销已练习' : 'Undo Practiced') : (lang === 'zh' ? '确认我已练过' : 'Mark Practiced')}
            </button>
          </div>

          ${archiveTerms.length > cards.length ? `
          <div class="expandable-bank-box">
            <div class="expandable-bank-head">
              <div>
                <strong>📚 ${lang === 'zh' ? `展开完整表达库（共 ${archiveTerms.length} 条真实素材，不凑数）` : `Full Expression Archive (${archiveTerms.length} authentic items)`}</strong>
                <small>${lang === 'zh' ? '逐条区分真实口语复盘、文章预习与原稿提取；展开不计入练习记录' : 'Separates actual reviews, article previews, and script extracts'}</small>
              </div>
              <button type="button" class="rpg-btn is-sm" data-toggle-bean-archive aria-expanded="${isArchiveOpen}">
                ${isArchiveOpen ? (lang === 'zh' ? '收起 ▲' : 'Collapse ▲') : (lang === 'zh' ? `展开全部 ${archiveTerms.length} 条 ▼` : `Expand ${archiveTerms.length} ▼`)}
              </button>
            </div>
            ${isArchiveOpen ? `
              <div class="archive-term-list">
                ${archiveTerms.map((tm, i) => `
                  <div class="archive-term-row">
                    <span class="id-chip">${String(i + 1).padStart(2, '0')}</span>
                    <div class="archive-term-body">
                      <div class="archive-term-top">
                        <strong>${esc(tm.en)}</strong>${tm.alias ? ` <small>(${esc(tm.alias)})</small>` : ''}
                        <span class="bean-zh">— ${esc(tm.zh)}</span>
                        <span class="source-kind-pill ${sourceKindBadgeClass(tm.sourceKind)}">${esc(t(tm.sourceLabel, lang))}</span>
                        ${tm.inMorningReview ? `<span class="morning-tag-pill">${lang === 'zh' ? '晨复' : 'AM'}</span>` : ''}
                      </div>
                      <div class="bean-sent">“${esc(tm.example)}”</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
          ` : ''}
        </div>

        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-jump="recipe-wall">
            📋 ${lang === 'zh' ? '去吧台看完整配方 →' : 'Open Recipe Wall →'}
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
        if (beanCardFlipped) seenSet.add(card.id);
        preserveModalScroll(() => {
          renderBeanShelfModal();
          bindCommonClose();
        }, { focusSelector: '[data-bean-flip]' });
      });
    }
    const prevBtn = rootEl.querySelector('[data-bean-prev]');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        beanCardIdx = (beanCardIdx - 1 + cards.length) % cards.length;
        beanCardFlipped = false;
        preserveModalScroll(() => {
          renderBeanShelfModal();
          bindCommonClose();
        }, { focusSelector: '[data-bean-prev]' });
      });
    }
    const nextBtn = rootEl.querySelector('[data-bean-next]');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        beanCardIdx = (beanCardIdx + 1) % cards.length;
        beanCardFlipped = false;
        preserveModalScroll(() => {
          renderBeanShelfModal();
          bindCommonClose();
        }, { focusSelector: '[data-bean-next]' });
      });
    }
    rootEl.querySelectorAll('[data-bean-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        beanCardIdx = Number(b.dataset.beanIdx);
        beanCardFlipped = false;
        preserveModalScroll(() => {
          renderBeanShelfModal();
          bindCommonClose();
        }, { focusSelector: `[data-bean-idx="${beanCardIdx}"]` });
      });
    });
    rootEl.querySelector('[data-bean-toggle-all]').addEventListener('click', () => {
      beanShowAll = !beanShowAll;
      preserveModalScroll(() => {
        renderBeanShelfModal();
        bindCommonClose();
      }, { focusSelector: '[data-bean-toggle-all]' });
    });
    rootEl.querySelector('[data-bean-reset]').addEventListener('click', () => {
      beanCardIdx = 0;
      beanCardFlipped = false;
      beanShowAll = false;
      seenSet.clear();
      preserveModalScroll(() => {
        renderBeanShelfModal();
        bindCommonClose();
      }, { focusSelector: '[data-bean-reset]' });
    });
    rootEl.querySelector('[data-toggle-bean-archive]')?.addEventListener('click', () => {
      archiveOpenByRecipe[rec.recipeId] = !archiveOpenByRecipe[rec.recipeId];
      preserveModalScroll(() => {
        renderBeanShelfModal();
        bindCommonClose();
      }, { focusSelector: '[data-toggle-bean-archive]' });
    });
    rootEl.querySelector('[data-bean-toggle-practiced]')?.addEventListener('click', () => {
      toggleTopicPracticed(rec.topicId);
      preserveModalScroll(() => {
        renderBeanShelfModal();
        bindCommonClose();
      }, { focusSelector: '[data-bean-toggle-practiced]' });
    });
    rootEl.querySelector('[data-jump="recipe-wall"]')?.addEventListener('click', () => {
      close();
      if (onJumpToStation) onJumpToStation('recipe-wall');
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
              <span>${lang === 'zh' ? '腕表 / 冰芯 / 冬至三套结构稿' : 'Watch / Ice Cores / Solstice scripts'}</span>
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
                      <span class="rpg-badge${isOpen ? ' is-open' : ' is-locked'}">${isOpen ? (lang === 'zh' ? '已开放' : 'OPEN') : (lang === 'zh' ? '拟支持 · Coming Soon' : 'Planned · Coming Soon')}</span>
                      <h3>${esc(t(sp.name, lang))} · ${esc(t(sp.subtitle, lang))}</h3>
                    </div>
                    ${isOpen && sp.id === 'language' ? `<button type="button" class="rpg-btn is-primary is-sm" data-enter-cafe>☕ ${lang === 'zh' ? '走进咖啡馆 →' : 'Enter Café →'}</button>` : ''}
                    ${isOpen && sp.id === 'life-os' ? `<button type="button" class="rpg-btn is-primary is-sm" data-enter-post>✉️ ${lang === 'zh' ? '走进每日邮局 →' : 'Enter Daily Post →'}</button>` : ''}
                  </div>
                  ${(sp.workflowStatus || sp.siteDemoStatus) ? `
                    <div class="overview-status-pills">
                      ${sp.workflowStatus ? `<span class="${isOpen ? 'status-pill-workflow' : 'status-pill-planned'}">${esc(t(sp.workflowStatus, lang))}</span>` : ''}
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
          ${onEnterCafe && buildings.some((b) => b.id === 'language' && b.access.status === 'open') ? `<button type="button" class="rpg-btn is-primary" data-enter-cafe>☕ ${lang === 'zh' ? '语言咖啡馆' : 'Language Café'}</button>` : ''}
          ${onEnterPost && buildings.some((b) => b.id === 'life-os' && b.access.status === 'open') ? `<button type="button" class="rpg-btn is-primary" data-enter-post>✉️ ${lang === 'zh' ? '每日邮局' : 'Daily Post'}</button>` : ''}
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
    rootEl.querySelectorAll('[data-enter-post]').forEach((btn) => {
      btn.addEventListener('click', () => {
        close({ silent: true });
        if (onEnterPost) onEnterPost();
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
    const roomName = payload.roomName || payload.roomKey || (lang === 'zh' ? '该空间' : 'This space');
    const errorMsg = payload.error || (lang === 'zh' ? '房间数据文件暂不可用。' : 'Room data file is temporarily unavailable.');

    rootEl.innerHTML = `
      <div class="rpg-modal is-compact" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#8F3E30">
          <div>
            <span class="rpg-badge is-locked">${lang === 'zh' ? '单馆加载失败' : 'Room Load Error'}</span>
            <h2 id="rpg-modal-title">${esc(roomName)}</h2>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>
        <div class="rpg-modal-body">
          <div class="retry-room-box">
            <strong>${lang === 'zh' ? '花园与其余已开放空间仍可正常使用' : 'The Garden and other open spaces remain usable'}</strong>
            <p class="rpg-lead">${lang === 'zh' ? '当前未能加载此空间的数据文件，你可以就地重试，或返回电子花园逛其他房间。' : 'Could not load data for this space. Retry in place or return to the Garden to explore other open spaces.'}</p>
            <small class="legal-rec-meta" data-retry-err>${esc(errorMsg)}</small>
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

  let postModals = data.dailyPost ? createPostModalRenderer({
    rootEl,
    data,
    getState,
    onClose: () => close(),
    onEnterCafe,
    onJumpToStation,
    onPlayPostDemo,
    onBoardStateChange,
    bindCommonClose,
    preserveModalScroll
  }) : null;

  function renderActiveType(type, payload) {
    if (type === 'room-load-error') renderRoomLoadErrorModal(payload);
    else if (postModals && postModals.canHandle(type)) postModals.render(type, payload);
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
      if (key === 'dailyPost' && data.dailyPost && !postModals) {
        postModals = createPostModalRenderer({
          rootEl,
          data,
          getState,
          onClose: () => close(),
          onEnterCafe,
          onJumpToStation,
          onPlayPostDemo,
          onBoardStateChange,
          bindCommonClose,
          preserveModalScroll
        });
      }
    },
    markPostSpeakingViewed(topicId) {
      if (postModals && typeof postModals.markSpeakingViewed === 'function') {
        postModals.markSpeakingViewed(topicId);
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
