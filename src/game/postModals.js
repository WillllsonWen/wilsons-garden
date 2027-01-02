/**
 * Interactive Overlays for Daily Post (每日邮局) — 2027-01-02 Decluttered Editorial Edition.
 *   - Clean 3-tab ZPD structure (01 小刊正文 | 02 交互模拟与实证 | 03 3 题自测与 15 词)
 *     so the first screen is calm, scannable, and never buried in stacked boxes
 *   - Quiet cross-space connection badges instead of pushy teleport buttons
 *   - Strict per-issue quiz isolation & per-topic speaking status isolation (viewing ≠ practicing)
 */
import { t, esc } from '../i18n.js';
import {
  getTopicAnchor,
  getZpdGlossary,
  getMorningReviewTerms,
  getCafeFeaturedBeans,
  sourceKindBadgeClass,
  renderZpdInteractiveBlock
} from './topicVisuals.js?v=20270102i';

function renderContrastBar(contrast, lang) {
  return `
    <div class="post-contrast-bar">
      <div class="post-contrast-cell is-before"><span>❌</span> ${esc(t(contrast.before, lang))}</div>
      <div class="post-contrast-cell is-after"><span>✅</span> ${esc(t(contrast.after, lang))}</div>
    </div>
  `;
}

function renderOutfitFlatLaySvg(styleId, showCulturalRef, lang) {
  const isCommute = styleId === 'commute';
  const outerCol = isCommute ? '#5B7D92' : '#7BA384';
  const outerDark = isCommute ? '#3D5768' : '#557A5E';
  const baseCol = isCommute ? '#EFE6D5' : '#FFFFFF';
  const pantCol = isCommute ? '#3B444D' : '#C8B18E';
  const pantDark = isCommute ? '#272E35' : '#9E8868';
  const shoeCol = isCommute ? '#4A3326' : '#E9E5DC';

  return `
    <svg class="post-outfit-svg" viewBox="0 0 220 210" role="img" aria-label="${lang === 'zh' ? '次日叠穿搭配示意图' : 'Layered outfit illustration'}">
      <rect x="0" y="0" width="220" height="210" rx="8" fill="#FAF6EE" stroke="#DFD3BF" stroke-width="1.5"/>
      <g transform="translate(18, 16)">
        <path d="M40 6 C40 2, 46 2, 46 6 L43 10" fill="none" stroke="#B68936" stroke-width="2" stroke-linecap="round"/>
        <path d="M18 16 L43 9 L68 16" fill="none" stroke="#8C6239" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M22 18 L8 34 L14 82 L25 80 L26 42 L26 98 L60 98 L60 42 L61 80 L72 82 L78 34 L64 18 L52 15 L43 27 L34 15 Z" fill="${outerCol}" stroke="${outerDark}" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="34,15 43,28 52,15" fill="${baseCol}" stroke="#C8BFA8" stroke-width="1"/>
        <polygon points="34,15 28,28 41,28" fill="${outerDark}" opacity="0.55"/>
        <polygon points="52,15 58,28 45,28" fill="${outerDark}" opacity="0.55"/>
        ${isCommute ? `
          <rect x="26" y="60" width="34" height="6" fill="${outerDark}"/>
          <rect x="40" y="59" width="6" height="8" rx="1" fill="#E0B45A"/>
          <circle cx="36" cy="42" r="2.2" fill="#23313B"/>
          <circle cx="50" cy="42" r="2.2" fill="#23313B"/>
          <circle cx="36" cy="76" r="2.2" fill="#23313B"/>
          <circle cx="50" cy="76" r="2.2" fill="#23313B"/>
        ` : `
          <line x1="43" y1="28" x2="43" y2="98" stroke="${outerDark}" stroke-width="2"/>
          <circle cx="43" cy="40" r="2" fill="#FAF6EE"/>
          <circle cx="43" cy="54" r="2" fill="#FAF6EE"/>
          <circle cx="43" cy="68" r="2" fill="#FAF6EE"/>
          <rect x="49" y="70" width="9" height="10" rx="1.5" fill="${outerDark}" opacity="0.35"/>
        `}
        <text x="43" y="114" text-anchor="middle" fill="#4B4036" font-size="10" font-weight="700">${isCommute ? (lang === 'zh' ? '灰蓝风衣' : 'Slate Trench') : (lang === 'zh' ? '浅苔绿开衫' : 'Sage Jacket')}</text>
      </g>
      <g transform="translate(124, 18)">
        <path d="M18 14 L8 28 L14 60 L23 58 L24 34 L24 70 L56 70 L56 34 L57 58 L66 60 L72 28 L62 14 L49 12 C46 19, 34 19, 31 12 Z" fill="${baseCol}" stroke="#C9BFA8" stroke-width="2" stroke-linejoin="round"/>
        <path d="M31 12 C34 19, 46 19, 49 12" fill="none" stroke="#9C8E78" stroke-width="1.8"/>
        <line x1="24" y1="65" x2="56" y2="65" stroke="#D2C7B0" stroke-width="2"/>
        <text x="40" y="85" text-anchor="middle" fill="#4B4036" font-size="10" font-weight="700">${isCommute ? (lang === 'zh' ? '浅米针织衫' : 'Cream Knit') : (lang === 'zh' ? '白长袖 T' : 'White Tee')}</text>
      </g>
      <g transform="translate(132, 114)">
        <path d="M10 4 L52 4 L56 70 L37 70 L31 24 L25 70 L6 70 Z" fill="${pantCol}" stroke="${pantDark}" stroke-width="2" stroke-linejoin="round"/>
        <line x1="10" y1="10" x2="52" y2="10" stroke="${pantDark}" stroke-width="1.6"/>
        <text x="31" y="84" text-anchor="middle" fill="#4B4036" font-size="10" font-weight="700">${isCommute ? (lang === 'zh' ? '深灰长裤' : 'Trousers') : (lang === 'zh' ? '卡其休闲裤' : 'Chinos')}</text>
      </g>
      <g transform="translate(26, 138)">
        ${showCulturalRef ? `
          <rect x="6" y="4" width="38" height="12" rx="4" fill="#7BA384" stroke="#4F7358" stroke-width="1.5"/>
          <rect x="30" y="10" width="11" height="28" rx="3" fill="#8FB898" stroke="#4F7358" stroke-width="1.5"/>
          <line x1="33" y1="38" x2="33" y2="44" stroke="#E0D3B8" stroke-width="2"/>
          <line x1="38" y1="38" x2="38" y2="44" stroke="#E0D3B8" stroke-width="2"/>
          <text x="26" y="58" text-anchor="middle" fill="#3D6147" font-size="9.5" font-weight="700">${lang === 'zh' ? '青绿点缀（可选）' : 'Cultural Scarf'}</text>
        ` : `
          <rect x="10" y="22" width="24" height="11" rx="4" fill="${shoeCol}" stroke="#786A5C" stroke-width="1.5"/>
          <rect x="40" y="22" width="24" height="11" rx="4" fill="${shoeCol}" stroke="#786A5C" stroke-width="1.5"/>
          <text x="37" y="48" text-anchor="middle" fill="#5D5144" font-size="9.5" font-weight="700">${isCommute ? (lang === 'zh' ? '低帮皮鞋' : 'Loafers') : (lang === 'zh' ? '浅色运动鞋' : 'Sneakers')}</text>
        `}
      </g>
    </svg>
  `;
}

export function createPostModalRenderer({
  rootEl,
  data,
  getState,
  onClose,
  onJumpToStation,
  onPlayPostDemo,
  onBoardStateChange,
  bindCommonClose,
  preserveModalScroll
}) {
  const dp = data.dailyPost;

  // --- 08:00 Check-In State ---
  let branchKey = 'add_one';
  let addOptionId = 'meet-1030';
  let checkinTried = false;
  let planStamped = false;

  // --- 08:05 Multi-Topic Morning Review State ---
  const morningTopicIds = dp.morningCards.topicIds || ['watch', 'ice-core'];
  let activeMorningTopicId = dp.morningCards.defaultTopicId || morningTopicIds[0];
  const morningCardState = {};
  function getMorningState(topicId) {
    if (!morningCardState[topicId]) {
      morningCardState[topicId] = { idx: 0, flipped: false, flippedSet: new Set(), listExpanded: false };
    }
    return morningCardState[topicId];
  }

  // --- 17:00 Outfit State ---
  let outfitStyleId = dp.eveningOutfit.styles[0].id;
  let showCulturalRef = true;

  // --- 22:00 Multi-Issue ZPD State (Clean 3-Tab Editorial Rhythm!) ---
  let activeZpdIssueId = dp.nightlyBrief.defaultIssueId || dp.nightlyBrief.issues[0].issueId;
  let zpdInnerTab = 'read'; // 'read' | 'lab' | 'quiz' | 'design'
  const articleExpandedByIssue = {};
  const glossaryExpandedByIssue = {};
  const quizStateByIssue = {};

  const visualUiState = {
    watchPhase: 'lock',
    watchThicknessPct: 80,
    sculptureMode: 'visible',
    iceRecyclePct: 35
  };

  function getActiveIssue() {
    return dp.nightlyBrief.issues.find((it) => it.issueId === activeZpdIssueId) || dp.nightlyBrief.issues[0];
  }

  function getIssueQuizState(issueId) {
    if (!quizStateByIssue[issueId]) {
      quizStateByIssue[issueId] = { answers: {}, submitted: false };
    }
    return quizStateByIssue[issueId];
  }

  function getQuizSummaryFor(issue) {
    const qst = getIssueQuizState(issue.issueId);
    const total = issue.quiz.length;
    const answeredCount = issue.quiz.filter((q) => Boolean(qst.answers[q.id])).length;
    if (!qst.submitted) {
      return { status: 'unassessed', answeredCount, correctCount: 0, total, missed: [] };
    }
    const missed = issue.quiz.filter((q) => qst.answers[q.id] !== q.correctId);
    const correctCount = total - missed.length;
    return {
      status: correctCount === total ? 'all_correct' : 'partial',
      answeredCount,
      correctCount,
      total,
      missed
    };
  }

  // --- Per-Topic Speaking Status ('not_viewed' | 'viewed' | 'practiced') ---
  const speakingStateByTopic = {};
  function normalizeTopicId(id) {
    if (!id) return null;
    if (id === 'RECIPE-WATCH' || id === 'ZPD-WATCH' || id === 'watch') return 'watch';
    if (id === 'RECIPE-ICE-CORE' || id === 'ZPD-ICE-CORE' || id === 'ice-core') return 'ice-core';
    if (id === 'RECIPE-SOLSTICE' || id === 'solstice') return 'solstice';
    if (id === 'ZPD-SCULPTURE' || id === 'sculpture') return 'sculpture';
    return id;
  }

  function getSpeakingStatus(topicId) {
    const key = normalizeTopicId(topicId);
    return speakingStateByTopic[key] || 'not_viewed';
  }

  function markSpeakingViewed(rawId) {
    const key = normalizeTopicId(rawId);
    if (!key) return;
    if (!speakingStateByTopic[key] || speakingStateByTopic[key] === 'not_viewed') {
      speakingStateByTopic[key] = 'viewed';
    }
  }

  function toggleSpeakingPracticed(rawId) {
    const key = normalizeTopicId(rawId);
    if (!key) return;
    const cur = getSpeakingStatus(key);
    speakingStateByTopic[key] = cur === 'practiced' ? 'viewed' : 'practiced';
  }

  // --- Weekly Review State ---
  let weeklyTab = 'session';
  const revealedMicroChecks = new Set();

  function rerenderPreservingScroll(renderFn, focusSelector = null, scrollTargetSelector = null) {
    if (typeof preserveModalScroll === 'function') {
      preserveModalScroll(() => {
        renderFn();
        bindCommonClose();
      }, { focusSelector, scrollTargetSelector });
      return;
    }
    const body = rootEl.querySelector('.rpg-modal-body');
    const prevTop = body ? body.scrollTop : 0;
    renderFn();
    bindCommonClose();
    const nextBody = rootEl.querySelector('.rpg-modal-body');
    if (nextBody) nextBody.scrollTop = prevTop;
    if (scrollTargetSelector) {
      rootEl.querySelector(scrollTargetSelector)?.scrollIntoView({ block: 'nearest', behavior: 'auto' });
    }
    if (focusSelector) {
      rootEl.querySelector(focusSelector)?.focus({ preventScroll: true });
    }
  }

  function renderPostWelcome() {
    const { lang } = getState();
    const guide = dp.welcomeGuide;
    rootEl.innerHTML = `
      <div class="rpg-modal is-wide" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#245547">
          <div>
            <span class="rpg-badge">${esc(t(guide.badge, lang))}</span>
            <h2 id="rpg-modal-title">${esc(t(guide.title, lang))}</h2>
            <p class="rpg-sub">${esc(t(guide.subtitle, lang))}</p>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>
        <div class="rpg-modal-body">
          <div class="post-fictional-banner">
            ℹ️ ${esc(t(dp.fictionalNotice, lang))}
          </div>
          <div class="post-day-timeline">
            ${guide.timeline.map((row) => `
              <button type="button" class="post-day-row" data-pguide-jump="${esc(row.stationId)}">
                <div class="post-day-time">
                  <span class="guide-step-chip">${esc(row.step)}</span>
                  <strong>${row.icon} ${esc(t(row.title, lang))}</strong>
                </div>
                <div class="post-day-compare">
                  <span class="pdc-before">❌ ${esc(t(row.before, lang))}</span>
                  <span class="pdc-after">✅ ${esc(t(row.after, lang))}</span>
                </div>
                <span class="post-day-go" aria-hidden="true">→</span>
              </button>
            `).join('')}
          </div>

          <div class="connection-note-bar">
            <span class="conn-tag is-linked">🔗 ${lang === 'zh' ? '跨馆内容呼应' : 'Cross-Space Echo'}</span>
            <span>${esc(t(guide.crossRoomHint, lang))}</span>
          </div>
        </div>
        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-play-post>▶ ${lang === 'zh' ? '看 08:00 晨检演示' : 'Watch 08:00 Demo'}</button>
          <button type="button" class="rpg-btn" data-close>${lang === 'zh' ? '进邮局自己逛' : 'Explore Post'}</button>
        </div>
      </div>
    `;

    rootEl.querySelectorAll('[data-pguide-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.pguideJump;
        onClose();
        onJumpToStation(target);
      });
    });
    rootEl.querySelector('[data-play-post]').addEventListener('click', () => {
      onClose();
      onPlayPostDemo();
    });
  }

  function renderMorningCheckin() {
    const { lang } = getState();
    const mc = dp.morningCheckin;
    const branchObj = mc.branches[branchKey];
    const activeResult = branchKey === 'add_one'
      ? branchObj.plansByOption[addOptionId]
      : branchObj;
    const isNoReply = branchKey === 'no_reply';

    rootEl.innerHTML = `
      <div class="rpg-modal is-wide is-tall" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#245547">
          <div>
            <span class="rpg-badge">${esc(t(mc.demoTag, lang))}</span>
            <h2 id="rpg-modal-title">${lang === 'zh' ? '08:00 晨检分拣台' : '08:00 Morning Check-In'}</h2>
            <p class="rpg-sub">${esc(t(mc.sampleCityWeather, lang))}</p>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>

        <div class="rpg-modal-body is-spacious">
          <div class="post-fictional-banner">
            ℹ️ ${esc(t(dp.fictionalNotice, lang))}
          </div>
          ${renderContrastBar(mc.contrast, lang)}

          <div class="post-npc-prompt">
            <strong>🔔 ${lang === 'zh' ? '邮局主理员：' : 'Dispatcher: '}</strong>
            <span>${esc(t(mc.npcPrompt, lang))}</span>
          </div>

          <div class="topic-switcher-bar">
            ${['no_change', 'add_one', 'reschedule', 'no_reply'].map((key) => `
              <button type="button" class="topic-pill${branchKey === key ? ' is-active' : ''}" data-branch="${key}">
                ${esc(t(mc.branches[key].label, lang))}
              </button>
            `).join('')}
          </div>

          ${branchKey === 'add_one' ? `
            <div class="post-sub-choice">
              <span>${lang === 'zh' ? '固定约束：' : 'Fixed event:'}</span>
              <div class="voice-pills">
                ${mc.branches.add_one.constraintOptions.map((opt) => `
                  <button type="button" class="voice-pill${addOptionId === opt.id ? ' is-active' : ''}" data-add-opt="${esc(opt.id)}">
                    ${esc(t(opt.label, lang))}
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <div class="post-diff-grid">
            <div class="post-plan-col">
              <div class="rpg-kicker">${lang === 'zh' ? '确认前' : 'Before'}</div>
              <ul class="post-slot-list">
                ${mc.baselinePlan.map((sl) => `
                  <li class="post-slot is-${sl.priority}">
                    <span class="post-slot-time">${esc(sl.time)}</span>
                    <span>${esc(t(sl.title, lang))}</span>
                  </li>
                `).join('')}
              </ul>
            </div>

            <div class="post-plan-col is-after">
              <div class="rpg-kicker">${lang === 'zh' ? '重排后' : 'After'}</div>
              <p class="post-diff-summary">${esc(t(activeResult.summary, lang))}</p>
              <ul class="post-slot-list">
                ${activeResult.updatedPlan.map((sl) => `
                  <li class="post-slot is-diff-${sl.diff}">
                    <span class="post-slot-time">${esc(sl.time)}</span>
                    <span>${esc(t(sl.title, lang))}</span>
                  </li>
                `).join('')}
              </ul>
              <div class="post-stamp-row">
                ${isNoReply ? `
                  <span class="post-stamp-badge is-waiting">⏳ ${lang === 'zh' ? '待确认（不假装已确认）' : 'Waiting (No Assumed Consent)'}</span>
                ` : planStamped ? `
                  <span class="post-stamp-badge is-ok">✓ ${lang === 'zh' ? '已盖章确认（仅本次本地模拟）' : 'Confirmed (Local Simulation)'}</span>
                  <button type="button" class="rpg-btn is-sm" data-unconfirm-plan>${lang === 'zh' ? '撤销确认' : 'Undo'}</button>
                ` : `
                  <button type="button" class="rpg-btn is-primary is-sm" data-confirm-plan>
                    📮 ${lang === 'zh' ? '盖章确认今日示例安排' : 'Confirm Sample Plan'}
                  </button>
                `}
              </div>
            </div>
          </div>

          <div class="post-reminder-strip">
            <div class="post-rem-steps">
              ${mc.reminderFlow.map((rf) => `
                <div class="post-rem-item">
                  <strong>${esc(t(rf.label, lang))}</strong>
                  <span>${esc(t(rf.note, lang))}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn" data-replay-post>▶ ${lang === 'zh' ? '重播演示' : 'Replay'}</button>
          <button type="button" class="rpg-btn is-primary" data-jump-cards>📮 ${lang === 'zh' ? '08:05 口语复习 →' : '08:05 Speaking →'}</button>
          <button type="button" class="rpg-btn" data-close>${lang === 'zh' ? '回邮局' : 'Back'}</button>
        </div>
      </div>
    `;

    rootEl.querySelectorAll('[data-branch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.branch;
        branchKey = key;
        checkinTried = true;
        planStamped = false;
        if (onBoardStateChange) onBoardStateChange(branchKey === 'no_reply' ? 'waiting' : 'changed');
        rerenderPreservingScroll(renderMorningCheckin, `[data-branch="${key}"]`);
      });
    });
    rootEl.querySelectorAll('[data-add-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const opt = btn.dataset.addOpt;
        addOptionId = opt;
        checkinTried = true;
        planStamped = false;
        if (onBoardStateChange) onBoardStateChange('changed');
        rerenderPreservingScroll(renderMorningCheckin, `[data-add-opt="${opt}"]`);
      });
    });
    rootEl.querySelector('[data-confirm-plan]')?.addEventListener('click', () => {
      checkinTried = true;
      planStamped = true;
      if (onBoardStateChange) onBoardStateChange('confirmed');
      rerenderPreservingScroll(renderMorningCheckin, '[data-unconfirm-plan]');
    });
    rootEl.querySelector('[data-unconfirm-plan]')?.addEventListener('click', () => {
      planStamped = false;
      if (onBoardStateChange) onBoardStateChange('waiting');
      rerenderPreservingScroll(renderMorningCheckin, '[data-confirm-plan]');
    });
    rootEl.querySelector('[data-replay-post]').addEventListener('click', () => {
      onClose();
      onPlayPostDemo();
    });
    rootEl.querySelector('[data-jump-cards]').addEventListener('click', () => {
      onClose();
      onJumpToStation('morning-cards');
    });
  }

  function renderMorningCards() {
    const { lang } = getState();
    const mc = dp.morningCards;
    const anchor = getTopicAnchor(data, activeMorningTopicId);
    const quickCards = getCafeFeaturedBeans(data, activeMorningTopicId);
    const fullMorning = getMorningReviewTerms(data, activeMorningTopicId);
    const mState = getMorningState(activeMorningTopicId);
    const card = quickCards[Math.min(mState.idx, quickCards.length - 1)] || quickCards[0];
    const spStatus = getSpeakingStatus(activeMorningTopicId);
    const topicShort = t(anchor?.shortTitle || { zh: activeMorningTopicId, en: activeMorningTopicId }, lang);

    rootEl.innerHTML = `
      <div class="rpg-modal is-wide is-tall" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#C7871A">
          <div>
            <span class="rpg-badge">08:05 · ${esc(topicShort)} · ${fullMorning.length} ${lang === 'zh' ? '词晨复' : 'terms'}</span>
            <h2 id="rpg-modal-title">${esc(t(mc.title, lang))}</h2>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>

        <div class="rpg-modal-body is-spacious">
          <!-- Topic Switcher -->
          <div class="topic-switcher-bar" role="tablist" aria-label="${lang === 'zh' ? '切换晨间复习话题' : 'Switch morning review topic'}">
            ${morningTopicIds.map((tid) => {
              const a = getTopicAnchor(data, tid);
              const icon = tid === 'watch' ? '⌚' : '🧊';
              return `
                <button type="button" role="tab" aria-selected="${tid === activeMorningTopicId}" class="topic-pill${tid === activeMorningTopicId ? ' is-active' : ''}" data-mtopic="${esc(tid)}">
                  ${icon} ${esc(t(a?.shortTitle || { zh: tid, en: tid }, lang))}（${getMorningReviewTerms(data, tid).length}）
                </button>
              `;
            }).join('')}
          </div>

          <!-- Quiet Connection Badge (No pushy jump buttons!) -->
          <div class="connection-note-bar">
            <span class="conn-tag is-linked">🔗 ${lang === 'zh' ? '内在联系' : 'Connected Topic'}</span>
            <span>${lang === 'zh'
              ? `与 22:00「${topicShort}」小刊及 ☕ 语言咖啡馆对应配方共用词池，次晨先翻 5 张速记、按需展开 ${fullMorning.length} 条完整词表。`
              : `Shares canonical vocabulary with the 22:00 ${topicShort} ZPD issue and ☕ Language Café recipe.`}</span>
          </div>

          ${card ? `
            <button type="button" class="bean-flip-card${mState.flipped ? ' is-flipped' : ''}" data-flip-post-card aria-pressed="${mState.flipped}">
              ${!mState.flipped ? `
                <span class="bean-roast-tag">${lang === 'zh' ? '5 词速翻试玩' : '5-CARD QUICK PLAY'} · ${mState.idx + 1} / ${quickCards.length}</span>
                <div class="bean-zh-big">${esc(card.zh)}</div>
                <div class="bean-tip">${esc(t(card.sourceLabel, lang))}</div>
                <span class="bean-tap-hint">👆 ${lang === 'zh' ? '点击翻面看英文表达与复习例句（翻看≠已练习）' : 'Tap to flip (viewing ≠ practiced)'}</span>
              ` : `
                <span class="bean-roast-tag">${esc(t(card.sourceLabel, lang))} · #${mState.idx + 1}</span>
                <div class="bean-phrase">${esc(card.en)}${card.alias ? ` <small>(${esc(card.alias)})</small>` : ''}</div>
                <div class="bean-zh-big">${esc(card.zh)}</div>
                <div class="bean-sent-big">“${esc(card.example)}”</div>
                <span class="bean-tip">${lang === 'zh' ? '复习示例句（非逐字录音）' : 'Review example sentence'}</span>
              `}
            </button>

            <div class="bean-nav-row">
              <button type="button" class="rpg-btn is-sm" data-pcard-prev>← ${lang === 'zh' ? '上一张' : 'Prev'}</button>
              <div class="bean-dots">
                ${quickCards.map((_, idx) => `
                  <button type="button" class="bean-dot${idx === mState.idx ? ' is-cur' : (mState.flippedSet.has(idx) ? ' is-seen' : '')}" data-pcard-idx="${idx}">${idx + 1}</button>
                `).join('')}
              </div>
              <button type="button" class="rpg-btn is-sm" data-pcard-next>${lang === 'zh' ? '下一张' : 'Next'} →</button>
            </div>
          ` : ''}

          <div class="post-practice-confirm-bar">
            <span>
              ${spStatus === 'practiced'
                ? (lang === 'zh' ? `✓ 已手动确认练过「${topicShort}」口语表达` : `✓ Self-confirmed practiced (${topicShort})`)
                : spStatus === 'viewed'
                  ? (lang === 'zh' ? '状态：已查看（翻看绝不自动计入练习）' : 'Status: Viewed only (viewing ≠ practiced)')
                  : (lang === 'zh' ? '状态：未查看 / 未练习' : 'Status: Not viewed / not practiced')}
            </span>
            <button type="button" class="rpg-btn is-sm${spStatus === 'practiced' ? ' is-primary' : ''}" data-toggle-practiced>
              ${spStatus === 'practiced' ? (lang === 'zh' ? '撤销已练习' : 'Undo Practiced') : (lang === 'zh' ? '确认我已练过' : 'Mark Practiced')}
            </button>
          </div>

          <!-- Expandable Full 15-Term Morning Review Bank -->
          <div class="expandable-bank-box">
            <div class="expandable-bank-head">
              <div>
                <strong>📚 ${lang === 'zh' ? `本主题晨间复习完整词表（共 ${fullMorning.length} 条）` : `Full Morning Review List (${fullMorning.length} items)`}</strong>
                <small>${lang === 'zh' ? '逐条标明来源（真实归档 / 文章预习），不凑数、不混同练习记录' : 'Source-labeled (actual review vs. article preview)'}</small>
              </div>
              <button type="button" class="rpg-btn is-sm" data-toggle-morning-list aria-expanded="${mState.listExpanded}">
                ${mState.listExpanded ? (lang === 'zh' ? '收起 ▲' : 'Collapse ▲') : (lang === 'zh' ? `展开全部 ${fullMorning.length} 条 ▼` : `Expand ${fullMorning.length} ▼`)}
              </button>
            </div>
            ${mState.listExpanded ? `
              <div class="archive-term-list">
                ${fullMorning.map((tm, i) => `
                  <div class="archive-term-row">
                    <span class="id-chip">${String(i + 1).padStart(2, '0')}</span>
                    <div class="archive-term-body">
                      <div class="archive-term-top">
                        <strong>${esc(tm.en)}</strong>
                        <span class="bean-zh">— ${esc(tm.zh)}</span>
                        <span class="source-kind-pill ${sourceKindBadgeClass(tm.sourceKind)}">${esc(t(tm.sourceLabel, lang))}</span>
                      </div>
                      <div class="bean-sent">“${esc(tm.example)}”</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <!-- Quiet Collapsible Extras (Slang & Planned Email Slot) so main view stays airy -->
          <details class="quiet-details-box">
            <summary>${lang === 'zh' ? '附：3 条日常美式俚语（标明语域）与拟支持邮箱说明' : 'Optional: 3 Colloquial US Idioms & Planned Email Slot'}</summary>
            <div class="quiet-details-body">
              <div class="post-slang-grid">
                ${mc.slangCards.map((sl) => `
                  <div class="post-slang-card">
                    <div class="post-slang-head">
                      <strong>${esc(sl.phrase)}</strong>
                      <span>${esc(sl.zh)}</span>
                    </div>
                    <div class="post-register-tag">${esc(t(sl.register, lang))}</div>
                    <p>“${esc(sl.example)}”</p>
                  </div>
                `).join('')}
              </div>
              <div class="post-locked-slot">
                <strong>🔒 ${esc(t(mc.emailBriefSlot.title, lang))}</strong> · <span>${esc(t(mc.emailBriefSlot.desc, lang))}</span>
              </div>
            </div>
          </details>
        </div>

        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-jump-outfit>🧥 ${lang === 'zh' ? '下一站：17:00 选衣台 →' : 'Next: 17:00 Outfit →'}</button>
          <button type="button" class="rpg-btn" data-close>${lang === 'zh' ? '回邮局' : 'Back'}</button>
        </div>
      </div>
    `;

    rootEl.querySelectorAll('[data-mtopic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeMorningTopicId = btn.dataset.mtopic;
        rerenderPreservingScroll(renderMorningCards, `[data-mtopic="${activeMorningTopicId}"]`);
      });
    });
    rootEl.querySelector('[data-flip-post-card]')?.addEventListener('click', () => {
      mState.flipped = !mState.flipped;
      if (mState.flipped) {
        mState.flippedSet.add(mState.idx);
        markSpeakingViewed(activeMorningTopicId);
      }
      rerenderPreservingScroll(renderMorningCards, '[data-flip-post-card]');
    });
    rootEl.querySelector('[data-pcard-prev]')?.addEventListener('click', () => {
      mState.idx = (mState.idx - 1 + quickCards.length) % quickCards.length;
      mState.flipped = false;
      rerenderPreservingScroll(renderMorningCards, '[data-pcard-prev]');
    });
    rootEl.querySelector('[data-pcard-next]')?.addEventListener('click', () => {
      mState.idx = (mState.idx + 1) % quickCards.length;
      mState.flipped = false;
      rerenderPreservingScroll(renderMorningCards, '[data-pcard-next]');
    });
    rootEl.querySelectorAll('[data-pcard-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mState.idx = Number(btn.dataset.pcardIdx);
        mState.flipped = false;
        rerenderPreservingScroll(renderMorningCards, `[data-pcard-idx="${mState.idx}"]`);
      });
    });
    rootEl.querySelector('[data-toggle-morning-list]')?.addEventListener('click', () => {
      mState.listExpanded = !mState.listExpanded;
      if (mState.listExpanded) markSpeakingViewed(activeMorningTopicId);
      rerenderPreservingScroll(renderMorningCards, '[data-toggle-morning-list]');
    });
    rootEl.querySelector('[data-toggle-practiced]')?.addEventListener('click', () => {
      toggleSpeakingPracticed(activeMorningTopicId);
      rerenderPreservingScroll(renderMorningCards, '[data-toggle-practiced]');
    });
    rootEl.querySelector('[data-jump-outfit]')?.addEventListener('click', () => {
      onClose();
      onJumpToStation('evening-outfit');
    });
  }

  function renderEveningOutfit() {
    const { lang } = getState();
    const eo = dp.eveningOutfit;
    const style = eo.styles.find((s) => s.id === outfitStyleId) || eo.styles[0];

    rootEl.innerHTML = `
      <div class="rpg-modal is-wide" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#4A7058">
          <div>
            <span class="rpg-badge is-open">17:00 · ${esc(t(eo.cityWeather.city, lang))} · ${esc(eo.cityWeather.temp)}</span>
            <h2 id="rpg-modal-title">${lang === 'zh' ? '17:00 靠窗选衣台' : '17:00 Weather & Outfit'}</h2>
            <p class="rpg-sub">${esc(t(eo.cityWeather.condition, lang))} · ${esc(t(eo.cityWeather.tip, lang))}</p>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>

        <div class="rpg-modal-body is-spacious">
          ${renderContrastBar(eo.contrast, lang)}

          <div class="post-outfit-controls">
            <div class="topic-switcher-bar">
              ${eo.styles.map((st) => `
                <button type="button" class="topic-pill${st.id === style.id ? ' is-active' : ''}" data-ostyle="${esc(st.id)}">
                  ${esc(t(st.label, lang))}
                </button>
              `).join('')}
            </div>
            <button type="button" class="rpg-btn is-sm${showCulturalRef ? ' is-primary' : ''}" data-toggle-culture>
              ${showCulturalRef ? (lang === 'zh' ? '黄历色：开' : 'Almanac: On') : (lang === 'zh' ? '黄历色：关' : 'Almanac: Off')}
            </button>
          </div>

          <div class="post-outfit-showcase">
            <div class="post-outfit-visual">
              ${renderOutfitFlatLaySvg(style.id, showCulturalRef, lang)}
            </div>
            <div class="post-outfit-card">
              <div class="rpg-kicker">${lang === 'zh' ? '明日叠穿清单' : 'Tomorrow’s Layers'}</div>
              <ul class="post-layer-list">
                ${style.layers.map((ly) => `<li>${esc(t(ly, lang))}</li>`).join('')}
              </ul>
              <div class="post-swatch-row">
                ${style.swatches.map((sw) => `
                  <span class="post-swatch-chip">
                    <i style="background:${esc(sw.hex)}"></i>
                    ${esc(t(sw.name, lang))}
                  </span>
                `).join('')}
              </div>
              <p class="post-outfit-reason">${esc(t(style.reason, lang))}</p>
              ${showCulturalRef ? `
                <div class="post-culture-box">
                  <div class="post-culture-top">
                    <strong>${esc(t(eo.culturalColorNote.label, lang))}</strong>
                    <span class="post-swatch-chip">
                      <i style="background:${esc(eo.culturalColorNote.swatchHex)}"></i>
                      ${esc(t(eo.culturalColorNote.swatchName, lang))}
                    </span>
                  </div>
                  <p>${esc(t(eo.culturalColorNote.text, lang))}</p>
                </div>
              ` : `
                <div class="rpg-privacy-note">
                  ${lang === 'zh' ? '已关闭黄历参考，实用叠穿不受影响。' : 'Almanac note off—practical layering unchanged.'}
                </div>
              `}
            </div>
          </div>
        </div>

        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-jump-nightly>📰 ${lang === 'zh' ? '22:00 ZPD 探索 →' : '22:00 ZPD →'}</button>
          <button type="button" class="rpg-btn" data-close>${lang === 'zh' ? '回邮局' : 'Back'}</button>
        </div>
      </div>
    `;

    rootEl.querySelectorAll('[data-ostyle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        outfitStyleId = btn.dataset.ostyle;
        rerenderPreservingScroll(renderEveningOutfit, `[data-ostyle="${outfitStyleId}"]`);
      });
    });
    rootEl.querySelector('[data-toggle-culture]').addEventListener('click', () => {
      showCulturalRef = !showCulturalRef;
      rerenderPreservingScroll(renderEveningOutfit, '[data-toggle-culture]');
    });
    rootEl.querySelector('[data-jump-nightly]').addEventListener('click', () => {
      onClose();
      onJumpToStation('nightly-brief');
    });
  }

  function renderZpdSection(sec, lang) {
    return `
      <section class="zpd-essay-section">
        <h4>${esc(t(sec.heading, lang))}</h4>
        ${(sec.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}
        ${(sec.formulas || []).map((f) => `
          <div class="zpd-formula-box">
            <code>${esc(f.expr)}</code>
            <small>${esc(t(f.note, lang))}</small>
          </div>
        `).join('')}
        ${(sec.stats && sec.stats.length) ? `
          <div class="zpd-stats-row">
            ${sec.stats.map((st) => `
              <div class="zpd-stat-chip">
                <strong>${esc(st.value)}</strong>
                <span>${esc(t(st.label, lang))}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
        ${sec.table ? `
          <div class="zpd-table-wrap">
            ${sec.table.caption ? `<div class="zpd-table-cap">${esc(t(sec.table.caption, lang))}</div>` : ''}
            <table class="zpd-table">
              <thead>
                <tr>${sec.table.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${sec.table.rows.map((r) => `<tr>${r.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}
        ${sec.callout ? `
          <div class="zpd-callout-box">
            <strong>${esc(t(sec.callout.title, lang))}</strong>
            <p>${esc(t(sec.callout.text, lang))}</p>
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderNightlyBrief() {
    const { lang } = getState();
    const nb = dp.nightlyBrief;
    const issue = getActiveIssue();
    const anchor = getTopicAnchor(data, issue.topicId);
    const glossary = getZpdGlossary(data, issue.topicId);
    const qst = getIssueQuizState(issue.issueId);
    const summary = getQuizSummaryFor(issue);
    const allAnswered = summary.answeredCount === summary.total;
    const isArticleOpen = Boolean(articleExpandedByIssue[issue.issueId]);
    const isGlossaryOpen = Boolean(glossaryExpandedByIssue[issue.issueId]);

    const connectionText = issue.topicId === 'watch'
      ? (lang === 'zh'
        ? '与 ☕ 语言咖啡馆「腕表特调」及 08:05 晨间词卡同主题呼应（本馆侧重中文机械与薄板力学深读）'
        : 'Corresponds to ☕ Language Café "Watch" & 08:05 review (focuses here on deep mechanism reading)')
      : issue.topicId === 'ice-core'
        ? (lang === 'zh'
          ? '与 ☕ 语言咖啡馆「冰川银币」及 08:05 晨间词卡同主题呼应（本馆侧重中文史料与代理变量分析）'
          : 'Corresponds to ☕ Language Café "Ice Cores" & 08:05 review (focuses here on proxy analysis)')
        : (lang === 'zh'
          ? '每日邮局独立专题（光学与艺术史，语言咖啡馆不设对应口语配方）'
          : 'Standalone Daily Post issue (optics & art history; no linked Café recipe)');

    let tabHtml = '';
    if (zpdInnerTab === 'read') {
      tabHtml = `
        <!-- Calm Editorial Lead + Single Core Visual + Expandable Full Essay -->
        <div class="zpd-lede-card">
          <p class="zpd-lede-text">${esc(t(issue.lede, lang))}</p>
          <p class="zpd-intro-note">${esc(t(issue.introNote, lang))}</p>
          <div class="zpd-lede-actions">
            <button type="button" class="rpg-btn is-primary is-sm" data-toggle-article aria-expanded="${isArticleOpen}">
              ${isArticleOpen
                ? (lang === 'zh' ? '收起完整正文 ▲' : 'Collapse Full Essay ▲')
                : (lang === 'zh' ? `展开完整小刊全文（共 ${issue.sections.length} 节） ▼` : `Read Full Essay (${issue.sections.length} sections) ▼`)}
            </button>
            <button type="button" class="rpg-btn is-sm" data-zpd-itab="lab">
              🔬 ${lang === 'zh' ? '交互模拟与实物图' : 'Interactive & Artifacts'}
            </button>
            <button type="button" class="rpg-btn is-sm" data-zpd-itab="quiz">
              🧭 ${lang === 'zh' ? `做 3 道小测（${qst.submitted ? `${summary.correctCount}/${summary.total}` : '未验'}）` : `3 Checks (${qst.submitted ? `${summary.correctCount}/${summary.total}` : 'New'})`}
            </button>
          </div>
          <div class="zpd-source-meta">${esc(t(issue.sourceMeta, lang))}</div>
        </div>

        ${!isArticleOpen ? `
          <figure class="topic-figure has-media-svg">
            <div class="visual-nature-row">
              <span class="visual-nature-badge is-sim">${lang === 'zh' ? '核心机制示意 · 原创教学图（非实测数据）' : 'Core Mechanism · Teaching Schematic'}</span>
            </div>
            <img class="topic-svg-img" src="${esc(anchor.visualSvg)}" alt="${esc(t(anchor.fullTitle, lang))}" loading="lazy" />
            <figcaption>${esc(t(anchor.visualCaption, lang))}</figcaption>
          </figure>
        ` : `
          <article class="zpd-full-essay">
            ${issue.sections.map((sec) => renderZpdSection(sec, lang)).join('')}
            <div class="zpd-refs-box">
              <div class="rpg-kicker">${lang === 'zh' ? '参考来源与原始实证链接' : 'Verified Sources & Empirical Links'}</div>
              <ul class="zpd-ref-list">
                ${issue.references.map((ref) => `
                  <li>
                    <a href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer">${ref.isEmpiricalFigure ? '📊 ' : '↗ '}${esc(t(ref.label, lang))}</a>
                  </li>
                `).join('')}
              </ul>
            </div>
            <div class="zpd-collapse-foot">
              <button type="button" class="rpg-btn is-sm" data-toggle-article>${lang === 'zh' ? '收起正文 ▲' : 'Collapse Essay ▲'}</button>
            </div>
          </article>
        `}
      `;
    } else if (zpdInnerTab === 'lab') {
      tabHtml = `
        <div class="post-gps-box">
          ${renderZpdInteractiveBlock(issue, anchor, visualUiState, lang)}
        </div>
      `;
    } else if (zpdInnerTab === 'quiz') {
      tabHtml = `
        <div class="post-quiz-box" id="post-zpd-quiz">
          <div class="rpg-kicker">${lang === 'zh' ? '三道小测（概念辨析 / 机制解释 / 迁移应用）· 建议先口述再选，未提交不计掌握' : '3 Checks (Concept · Mechanism · Transfer) · Unsubmitted never counts as mastery'}</div>

          ${issue.quiz.map((q) => {
            const picked = qst.answers[q.id];
            return `
              <div class="post-quiz-q" data-qblock="${esc(q.id)}">
                <span class="post-dim-pill">${esc(t(q.dimension, lang))}</span>
                <strong>${esc(t(q.question, lang))}</strong>
                ${q.selfThinkHint ? `<div class="post-self-think">💭 ${esc(t(q.selfThinkHint, lang))}</div>` : ''}
                <div class="post-quiz-opts">
                  ${q.options.map((opt) => {
                    const isSel = picked === opt.id;
                    const rightCls = qst.submitted ? (opt.id === q.correctId ? ' is-right' : (isSel ? ' is-wrong' : '')) : '';
                    return `
                      <button type="button" class="post-qopt-btn${isSel ? ' is-active' : ''}${rightCls}" data-q="${esc(q.id)}" data-opt="${esc(opt.id)}">
                        ${esc(t(opt.text, lang))}
                      </button>
                    `;
                  }).join('')}
                </div>
                ${qst.submitted ? `<p class="post-q-explain">${picked === q.correctId ? '✓ ' : '✗ '}${esc(t(q.explain, lang))}</p>` : ''}
              </div>
            `;
          }).join('')}

          <div class="post-quiz-foot">
            <button type="button" class="rpg-btn is-primary is-sm" data-submit-quiz ${allAnswered ? '' : 'disabled'}>
              ${qst.submitted
                ? (lang === 'zh' ? `本篇答对 ${summary.correctCount} / ${summary.total} 题` : `${summary.correctCount} of ${summary.total} correct`)
                : (lang === 'zh' ? `提交并核对（已选 ${summary.answeredCount}/${summary.total}）` : `Submit (${summary.answeredCount}/${summary.total})`)}
            </button>
            ${(qst.submitted || summary.answeredCount > 0) ? `<button type="button" class="rpg-btn is-sm" data-reset-quiz>${lang === 'zh' ? '重做清空' : 'Reset'}</button>` : ''}
          </div>

          ${!qst.submitted ? `
            <div class="post-zpd-feedback is-neutral" id="post-quiz-result">
              <strong>⏳ ${esc(t(nb.adaptiveFeedback.unassessed.badge, lang))}</strong>
              <p>${esc(t(nb.adaptiveFeedback.unassessed.nextStep, lang))}</p>
            </div>
          ` : summary.status === 'all_correct' ? `
            <div class="post-zpd-feedback is-advance" id="post-quiz-result">
              <strong>✓ ${esc(t(nb.adaptiveFeedback.allCorrect.badge, lang))}</strong>
              <p>${esc(t(nb.adaptiveFeedback.allCorrect.nextStep, lang))}</p>
            </div>
          ` : `
            <div class="post-zpd-feedback is-scaffold" id="post-quiz-result">
              <strong>🧭 ${lang === 'zh' ? `本篇答对 ${summary.correctCount} / ${summary.total} 题 · 针对未答对题补桥` : `${summary.correctCount} of ${summary.total} correct · Targeted Review`}</strong>
              <ul class="post-remed-list">
                ${summary.missed.map((mq) => `<li>${esc(t(mq.remediation, lang))}</li>`).join('')}
              </ul>
            </div>
          `}
        </div>

        <!-- ~15 Bilingual Terms & Expressions Drawer -->
        <div class="expandable-bank-box">
          <div class="expandable-bank-head">
            <div>
              <strong>📖 ${lang === 'zh' ? `文末中英术语与常用表达（共 ${glossary.length} 条）` : `End-of-Issue Bilingual Glossary (${glossary.length} terms)`}</strong>
              <small>${lang === 'zh' ? '可作延伸英文阅读参考，展开不计入掌握或练习记录' : 'Reference bilingual terms; viewing never counts as mastery'}</small>
            </div>
            <button type="button" class="rpg-btn is-sm" data-toggle-glossary aria-expanded="${isGlossaryOpen}">
              ${isGlossaryOpen ? (lang === 'zh' ? '收起词表 ▲' : 'Collapse ▲') : (lang === 'zh' ? `展开全部 ${glossary.length} 条 ▼` : `Expand ${glossary.length} ▼`)}
            </button>
          </div>

          ${!isGlossaryOpen ? `
            <div class="post-term-chips">
              ${glossary.slice(0, 5).map((tm) => `
                <span class="post-term-chip"><strong>${esc(tm.en)}</strong> · ${esc(tm.zh)}</span>
              `).join('')}
              ${glossary.length > 5 ? `<span class="post-term-chip is-more">+${glossary.length - 5} ${lang === 'zh' ? '条可展开' : 'more'}</span>` : ''}
            </div>
          ` : `
            <div class="archive-term-list">
              ${glossary.map((tm, i) => `
                <div class="archive-term-row">
                  <span class="id-chip">${String(i + 1).padStart(2, '0')}</span>
                  <div class="archive-term-body">
                    <div class="archive-term-top">
                      <strong>${esc(tm.en)}</strong>${tm.alias ? ` <small>(${esc(tm.alias)})</small>` : ''}
                      <span class="bean-zh">— ${esc(tm.zh)}</span>
                      <span class="source-kind-pill ${sourceKindBadgeClass(tm.sourceKind)}">${esc(t(tm.sourceLabel, lang))}</span>
                    </div>
                    <div class="bean-sent">“${esc(tm.example)}”</div>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      `;
    } else {
      tabHtml = `
        ${renderContrastBar(nb.contrast, lang)}
        <div class="post-zpd-grid">
          ${nb.zpdPrinciples.map((pr) => `
            <div class="post-zpd-card">
              <strong>${pr.icon} ${esc(t(pr.title, lang))}</strong>
              <p>${esc(t(pr.body, lang))}</p>
            </div>
          `).join('')}
        </div>
        <div class="post-zpd-feedback is-neutral">
          <strong>⏳ ${esc(t(nb.adaptiveFeedback.unassessed.badge, lang))}</strong>
          <p>${esc(t(nb.adaptiveFeedback.unassessed.nextStep, lang))}</p>
        </div>
      `;
    }

    rootEl.innerHTML = `
      <div class="rpg-modal is-wide is-tall" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#1F5447">
          <div>
            <span class="rpg-badge is-open">${esc(t(issue.badge, lang))}</span>
            <h2 id="rpg-modal-title">${esc(t(issue.title, lang))}</h2>
            <p class="rpg-sub">${esc(t(issue.subtitle, lang))}</p>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>

        <div class="rpg-modal-body is-spacious">
          <!-- Single Top Issue Switcher Row + Quiet Design Pill -->
          <div class="zpd-top-bar">
            <div class="topic-switcher-bar" role="tablist" aria-label="${lang === 'zh' ? '切换三期 ZPD 小刊' : 'Switch ZPD issues'}">
              ${nb.issues.map((it) => `
                <button type="button" role="tab" aria-selected="${it.issueId === issue.issueId && zpdInnerTab !== 'design'}" class="topic-pill${it.issueId === issue.issueId && zpdInnerTab !== 'design' ? ' is-active' : ''}" data-zpd-issue="${esc(it.issueId)}">
                  ${esc(t(it.shortTab, lang))}
                </button>
              `).join('')}
            </div>
            <button type="button" class="quiet-info-pill${zpdInnerTab === 'design' ? ' is-active' : ''}" data-zpd-itab="${zpdInnerTab === 'design' ? 'read' : 'design'}">
              🧭 ${zpdInnerTab === 'design' ? (lang === 'zh' ? '返回小刊' : 'Back to Issue') : (lang === 'zh' ? 'ZPD 设计思路' : 'ZPD Method')}
            </button>
          </div>

          ${zpdInnerTab !== 'design' ? `
            <!-- Quiet Single-Line Connection Indicator (No pushy teleport buttons!) -->
            <div class="connection-note-bar">
              <span class="conn-tag ${issue.linkedCafeRecipeId ? 'is-linked' : 'is-solo'}">
                ${issue.linkedCafeRecipeId ? (lang === 'zh' ? '🔗 内在联系' : '🔗 Linked Theme') : (lang === 'zh' ? '🏛️ 独立专题' : '🏛️ Standalone')}
              </span>
              <span>${esc(connectionText)}</span>
            </div>

            <!-- Intuitive 3-Segment Reading Rhythm -->
            <div class="recipe-segment-tabs" role="tablist">
              <button type="button" role="tab" aria-selected="${zpdInnerTab === 'read'}" class="seg-tab${zpdInnerTab === 'read' ? ' is-active' : ''}" data-zpd-itab="read">
                01 · ${lang === 'zh' ? '小刊正文' : 'Essay'}
              </button>
              <button type="button" role="tab" aria-selected="${zpdInnerTab === 'lab'}" class="seg-tab${zpdInnerTab === 'lab' ? ' is-active' : ''}" data-zpd-itab="lab">
                02 · ${lang === 'zh' ? '交互与实证' : 'Visual Lab'}
              </button>
              <button type="button" role="tab" aria-selected="${zpdInnerTab === 'quiz'}" class="seg-tab${zpdInnerTab === 'quiz' ? ' is-active' : ''}" data-zpd-itab="quiz">
                03 · ${lang === 'zh' ? `3 题与 ${glossary.length} 词` : `Quiz & ${glossary.length} Terms`}
              </button>
            </div>
          ` : ''}

          ${tabHtml}
        </div>

        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-jump-weekly-session>📬 ${lang === 'zh' ? '去周日复盘看本轮状态 →' : 'Session Status in Weekly Box →'}</button>
          <button type="button" class="rpg-btn" data-close>${lang === 'zh' ? '回邮局' : 'Back'}</button>
        </div>
      </div>
    `;

    rootEl.querySelectorAll('[data-zpd-issue]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeZpdIssueId = btn.dataset.zpdIssue;
        if (zpdInnerTab === 'design') zpdInnerTab = 'read';
        renderNightlyBrief();
        bindCommonClose();
        const body = rootEl.querySelector('.rpg-modal-body');
        if (body) body.scrollTop = 0;
        rootEl.querySelector(`[data-zpd-issue="${activeZpdIssueId}"]`)?.focus({ preventScroll: true });
      });
    });
    rootEl.querySelectorAll('[data-zpd-itab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        zpdInnerTab = btn.dataset.zpdItab;
        renderNightlyBrief();
        bindCommonClose();
        const body = rootEl.querySelector('.rpg-modal-body');
        if (body) body.scrollTop = 0;
        rootEl.querySelector(`[data-zpd-itab="${zpdInnerTab}"]`)?.focus({ preventScroll: true });
      });
    });
    rootEl.querySelectorAll('[data-toggle-article]').forEach((btn) => {
      btn.addEventListener('click', () => {
        articleExpandedByIssue[issue.issueId] = !articleExpandedByIssue[issue.issueId];
        rerenderPreservingScroll(renderNightlyBrief, '[data-toggle-article]');
      });
    });
    rootEl.querySelector('[data-toggle-glossary]')?.addEventListener('click', () => {
      glossaryExpandedByIssue[issue.issueId] = !glossaryExpandedByIssue[issue.issueId];
      rerenderPreservingScroll(renderNightlyBrief, '[data-toggle-glossary]');
    });

    // Interactive simulations
    rootEl.querySelectorAll('[data-watch-phase]').forEach((btn) => {
      btn.addEventListener('click', () => {
        visualUiState.watchPhase = btn.dataset.watchPhase;
        rerenderPreservingScroll(renderNightlyBrief, `[data-watch-phase="${visualUiState.watchPhase}"]`);
      });
    });
    rootEl.querySelector('[data-watch-slider]')?.addEventListener('input', (e) => {
      visualUiState.watchThicknessPct = Number(e.target.value);
      rerenderPreservingScroll(renderNightlyBrief, '[data-watch-slider]');
    });
    rootEl.querySelectorAll('[data-sculpture-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        visualUiState.sculptureMode = btn.dataset.sculptureMode;
        rerenderPreservingScroll(renderNightlyBrief, `[data-sculpture-mode="${visualUiState.sculptureMode}"]`);
      });
    });
    rootEl.querySelector('[data-ice-slider]')?.addEventListener('input', (e) => {
      visualUiState.iceRecyclePct = Number(e.target.value);
      rerenderPreservingScroll(renderNightlyBrief, '[data-ice-slider]');
    });

    // Per-issue quiz
    rootEl.querySelectorAll('[data-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (qst.submitted) return;
        const qid = btn.dataset.q;
        const opt = btn.dataset.opt;
        qst.answers[qid] = opt;
        rerenderPreservingScroll(renderNightlyBrief, `[data-q="${qid}"][data-opt="${opt}"]`);
      });
    });
    const subBtn = rootEl.querySelector('[data-submit-quiz]');
    if (subBtn && !qst.submitted) {
      subBtn.addEventListener('click', () => {
        qst.submitted = true;
        rerenderPreservingScroll(renderNightlyBrief, '[data-reset-quiz]', '#post-quiz-result');
      });
    }
    const resetBtn = rootEl.querySelector('[data-reset-quiz]');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        qst.answers = {};
        qst.submitted = false;
        rerenderPreservingScroll(renderNightlyBrief, '[data-q="q1"][data-opt="a"]', '[data-qblock="q1"]');
      });
    }
    rootEl.querySelector('[data-jump-weekly-session]')?.addEventListener('click', () => {
      weeklyTab = 'session';
      onClose();
      onJumpToStation('weekly-review');
    });
  }

  function renderWeeklyReview() {
    const { lang } = getState();
    const wr = dp.weeklyReview;
    const sw = wr.sampleWeek;

    const checkinStatusText = planStamped
      ? (lang === 'zh' ? '已确认本轮示例安排 ✓' : 'Sample plan confirmed ✓')
      : checkinTried && branchKey === 'no_reply'
        ? (lang === 'zh' ? '暂不回复 · 保持保底待定' : 'No reply · Fallback waiting')
        : (lang === 'zh' ? '尚未确认（≠ 未完成）' : 'Pending confirmation (≠ failed)');

    const issueSummaries = dp.nightlyBrief.issues.map((it) => ({
      issue: it,
      summary: getQuizSummaryFor(it)
    }));

    const anyMissed = issueSummaries.filter((x) => x.summary.status === 'partial');
    const anyAllRight = issueSummaries.filter((x) => x.summary.status === 'all_correct');

    const speakingLabel = (st) => {
      if (st === 'practiced') return lang === 'zh' ? '访客已确认练过 ✓' : 'Confirmed practiced ✓';
      if (st === 'viewed') return lang === 'zh' ? '仅已查看（未确认练习）' : 'Viewed only (not practiced)';
      return lang === 'zh' ? '未查看 / 未练习' : 'Not viewed / not practiced';
    };

    const quizLabel = (s) => {
      if (s.status === 'unassessed') {
        return s.answeredCount > 0
          ? (lang === 'zh' ? `尚未核对（暂存 ${s.answeredCount}/${s.total} 题）` : `Drafted ${s.answeredCount}/${s.total}`)
          : (lang === 'zh' ? '尚未验证（不判掌握）' : 'Not yet assessed');
      }
      if (s.status === 'all_correct') {
        return lang === 'zh' ? '本轮 3/3 答对（非永久掌握）' : '3/3 this attempt';
      }
      return lang === 'zh' ? `本轮 ${s.correctCount}/${s.total}（需补桥，不升阶）` : `${s.correctCount}/${s.total} (needs review)`;
    };

    rootEl.innerHTML = `
      <div class="rpg-modal is-wide is-tall" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#245547">
          <div>
            <span class="rpg-badge">${esc(t(wr.badge, lang))}</span>
            <h2 id="rpg-modal-title">${esc(t(wr.title, lang))}</h2>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>

        <div class="rpg-modal-body is-spacious">
          ${renderContrastBar(wr.contrast, lang)}

          <div class="recipe-segment-tabs" role="tablist">
            <button type="button" role="tab" class="seg-tab${weeklyTab === 'session' ? ' is-active' : ''}" data-wtab="session">
              📝 ${lang === 'zh' ? '本次试玩（实时分期状态）' : 'This Session (Per-Topic Live)'}
            </button>
            <button type="button" role="tab" class="seg-tab${weeklyTab === 'sample' ? ' is-active' : ''}" data-wtab="sample">
              📅 ${lang === 'zh' ? '看看完整的一周示例（只读）' : 'Read-Only Sample Week'}
            </button>
          </div>

          ${weeklyTab === 'session' ? `
            <div class="post-weekly-list">
              <div class="post-weekly-row${planStamped ? ' is-done' : ''}">
                <span>${planStamped ? '☑' : '☐'} <strong>08:00 ${lang === 'zh' ? '晨检示例安排' : 'Morning Check-In'}</strong></span>
                <span class="legal-rev-pill${planStamped ? ' is-done' : ''}">${esc(checkinStatusText)}</span>
              </div>

              ${issueSummaries.map(({ issue, summary }) => `
                <button type="button" class="post-weekly-row${summary.status === 'all_correct' ? ' is-done' : ''}" data-open-zpd-from-weekly="${esc(issue.issueId)}">
                  <span>${summary.status === 'all_correct' ? '☑' : '☐'} <strong>22:00 ZPD · ${esc(t(issue.shortTab, lang))}</strong></span>
                  <span class="legal-rev-pill${summary.status === 'all_correct' ? ' is-done' : ''}">${esc(quizLabel(summary))}</span>
                </button>
              `).join('')}

              ${morningTopicIds.map((tid) => {
                const a = getTopicAnchor(data, tid);
                const st = getSpeakingStatus(tid);
                return `
                  <button type="button" class="post-weekly-row${st === 'practiced' ? ' is-done' : ''}" data-toggle-session-speaking="${esc(tid)}">
                    <span>${st === 'practiced' ? '☑' : '☐'} <strong>08:05 / ☕ ${esc(t(a.shortTitle, lang))}${lang === 'zh' ? '口语（点此确认或撤销）' : ' Speaking (Tap to Confirm)'}</strong></span>
                    <span class="legal-rev-pill${st === 'practiced' ? ' is-done' : ''}">${esc(speakingLabel(st))}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="post-zpd-feedback ${anyMissed.length ? 'is-scaffold' : (anyAllRight.length ? 'is-advance' : 'is-neutral')}">
              ${anyMissed.length ? `
                <strong>🧭 ${lang === 'zh' ? '本轮复盘建议：以下 ZPD 题目待补桥（按期独立记录，不升阶）' : 'Session Note: Targeted Review Needed'}</strong>
                <ul class="post-remed-list">
                  ${anyMissed.flatMap(({ issue, summary }) =>
                    summary.missed.map((mq) => `<li><strong>${esc(t(issue.shortTab, lang))}</strong> · ${esc(t(mq.remediation, lang))}</li>`)
                  ).join('')}
                </ul>
              ` : anyAllRight.length ? `
                <strong>✓ ${lang === 'zh' ? `本轮已完成 ${anyAllRight.length}/${issueSummaries.length} 期全部答对（非永久掌握）` : `Completed ${anyAllRight.length}/${issueSummaries.length} issues 3/3 this attempt`}</strong>
                <p>${lang === 'zh' ? '未作答的其余期仍保持「尚未验证」，点击上方任意一行可直接去对应小刊查看。' : 'Remaining issues stay Not Yet Assessed.'}</p>
              ` : `
                <strong>⏳ ${lang === 'zh' ? '本轮复盘建议：三期 ZPD 小测均尚未验证' : 'Session Note: All 3 ZPD Issues Not Yet Assessed'}</strong>
                <p>${lang === 'zh' ? '未提交测验时绝不判「已掌握」，查看卡片也不会自动标为「已练习」。' : 'No mastery is claimed prior to submission; viewing never fakes practice.'}</p>
              `}
            </div>

            <div class="post-session-actions">
              <button type="button" class="rpg-btn is-sm" data-goto-zpd-weekly>📰 ${lang === 'zh' ? '去 22:00 选一期 ZPD' : 'Open 22:00 ZPD'}</button>
              <button type="button" class="rpg-btn is-sm" data-goto-cards-weekly>📮 ${lang === 'zh' ? '去 08:05 晨间词卡' : 'Open 08:05 Cards'}</button>
              <button type="button" class="rpg-btn is-sm" data-switch-sample>📅 ${lang === 'zh' ? '完整一周示例' : 'Sample Week'}</button>
            </div>
          ` : `
            <div class="post-fictional-banner">
              📋 ${esc(t(sw.notice, lang))}
            </div>

            <div class="post-weekly-list">
              ${sw.items.map((it) => {
                const isDone = it.status === 'confirmed';
                return `
                  <div class="post-weekly-row is-readonly${isDone ? ' is-done' : ''}">
                    <span>${isDone ? '☑' : '☐'} <strong>${esc(t(it.title, lang))}</strong></span>
                    <span class="legal-rev-pill${isDone ? ' is-done' : ''}">
                      ${isDone ? (lang === 'zh' ? '示例已确认' : 'Sample Done') : (lang === 'zh' ? '示例待确认（≠ 失败）' : 'Sample Pending')}
                    </span>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="post-nextweek-box">
              <p><strong>🎯</strong> ${esc(t(sw.nextWeekFocus.mainTask, lang))}</p>
              <p><strong>🧭</strong> ${esc(t(sw.nextWeekFocus.friction, lang))}</p>
            </div>

            <div>
              <div class="rpg-kicker">${lang === 'zh' ? '示例回顾题（点击翻看答案）' : 'Sample Micro-Checks'}</div>
              <div class="post-micro-grid">
                ${sw.microChecks.map((mc) => {
                  const rev = revealedMicroChecks.has(mc.id);
                  return `
                    <button type="button" class="post-micro-card${rev ? ' is-open' : ''}" data-mcheck="${esc(mc.id)}">
                      <strong>${esc(t(mc.prompt, lang))}</strong>
                      <span>${rev ? `✓ ${esc(mc.answer)}` : (lang === 'zh' ? '👆 翻答案' : '👆 Reveal')}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `}
        </div>

        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-close>${lang === 'zh' ? '回邮局' : 'Back'}</button>
        </div>
      </div>
    `;

    rootEl.querySelectorAll('[data-wtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        weeklyTab = btn.dataset.wtab;
        rerenderPreservingScroll(renderWeeklyReview, `[data-wtab="${weeklyTab}"]`);
      });
    });
    rootEl.querySelectorAll('[data-open-zpd-from-weekly]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeZpdIssueId = btn.dataset.openZpdFromWeekly;
        zpdInnerTab = 'quiz';
        onClose();
        onJumpToStation('nightly-brief');
      });
    });
    rootEl.querySelectorAll('[data-toggle-session-speaking]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tid = btn.dataset.toggleSessionSpeaking;
        toggleSpeakingPracticed(tid);
        rerenderPreservingScroll(renderWeeklyReview, `[data-toggle-session-speaking="${tid}"]`);
      });
    });
    rootEl.querySelector('[data-goto-zpd-weekly]')?.addEventListener('click', () => {
      onClose();
      onJumpToStation('nightly-brief');
    });
    rootEl.querySelector('[data-goto-cards-weekly]')?.addEventListener('click', () => {
      onClose();
      onJumpToStation('morning-cards');
    });
    rootEl.querySelector('[data-switch-sample]')?.addEventListener('click', () => {
      weeklyTab = 'sample';
      rerenderPreservingScroll(renderWeeklyReview, '[data-wtab="sample"]');
    });
    rootEl.querySelectorAll('[data-mcheck]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.mcheck;
        if (revealedMicroChecks.has(id)) revealedMicroChecks.delete(id);
        else revealedMicroChecks.add(id);
        rerenderPreservingScroll(renderWeeklyReview, `[data-mcheck="${id}"]`);
      });
    });
  }

  function renderPostProof() {
    const { lang } = getState();
    const pw = dp.proofOfWork;
    const guide = dp.welcomeGuide;
    rootEl.innerHTML = `
      <div class="rpg-modal is-wide" role="dialog" aria-modal="true" aria-labelledby="rpg-modal-title">
        <div class="rpg-modal-head" style="--accent:#B43E32">
          <div>
            <span class="rpg-badge">▶ Daily Post · Workflow vs Scripted Example</span>
            <h2 id="rpg-modal-title">${esc(t(pw.title, lang))}</h2>
          </div>
          <button type="button" class="rpg-close-btn" data-close aria-label="Close">✕</button>
        </div>
        <div class="rpg-modal-body is-spacious">
          <p class="rpg-lead">${esc(t(pw.summary, lang))}</p>

          <div class="connection-note-bar">
            <span class="conn-tag is-linked">🔗 ${lang === 'zh' ? '跨馆内容呼应' : 'Cross-Space Echo'}</span>
            <span>${esc(t(guide.crossRoomHint, lang))}</span>
          </div>

          <div class="rpg-privacy-note">
            ${esc(t(pw.realRecord, lang))}
          </div>
        </div>
        <div class="rpg-modal-foot">
          <button type="button" class="rpg-btn is-primary" data-close>${lang === 'zh' ? '回邮局继续逛' : 'Back to Post'}</button>
        </div>
      </div>
    `;
  }

  return {
    canHandle(type) {
      return ['post-welcome', 'morning-checkin', 'morning-cards', 'evening-outfit', 'nightly-brief', 'weekly-review', 'post-proof'].includes(type);
    },
    setActiveZpdIssue(issueId) {
      if (issueId && dp.nightlyBrief.issues.some((it) => it.issueId === issueId)) {
        activeZpdIssueId = issueId;
        zpdInnerTab = 'read';
      }
    },
    setActiveMorningTopic(topicId) {
      if (topicId && morningTopicIds.includes(topicId)) {
        activeMorningTopicId = topicId;
      }
    },
    markSpeakingViewed,
    getSpeakingStatus,
    toggleSpeakingPracticed,
    render(type, payload) {
      if (payload?.issueId) this.setActiveZpdIssue(payload.issueId);
      if (payload?.topicId) this.setActiveMorningTopic(payload.topicId);
      if (type === 'post-welcome') renderPostWelcome();
      else if (type === 'morning-checkin') renderMorningCheckin();
      else if (type === 'morning-cards') renderMorningCards();
      else if (type === 'evening-outfit') renderEveningOutfit();
      else if (type === 'nightly-brief') renderNightlyBrief();
      else if (type === 'weekly-review') renderWeeklyReview();
      else if (type === 'post-proof') renderPostProof();
    }
  };
}
