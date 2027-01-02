/**
 * Shared Topic Anchors & Interactive Visual Renderers for Wilson's Garden.
 *   - Single source of truth helpers pulling canonical terms from data/topicAnchors.json
 *   - Interactive teaching simulations (Watch escapement + thin-plate rigidity slider,
 *     Sculpture Visible/VIL 910nm toggle, Ice-Core silver recycling slider)
 *   - Authentic Met Museum Public Domain artifact cards & external primary-paper empirical links
 *   - Clear visual-nature badges: 教学模拟 / 真实馆藏原物 / 原始论文实证链接 / 原创装饰意象
 */
import { t, esc } from '../i18n.js';

export function getTopicAnchor(data, topicId) {
  return data?.topicAnchors?.topics?.[topicId] || null;
}

export function getZpdGlossary(data, topicId) {
  const anchor = getTopicAnchor(data, topicId);
  if (!anchor?.terms) return [];
  return anchor.terms.filter((item) => item.inZpdGlossary);
}

export function getMorningReviewTerms(data, topicId) {
  const anchor = getTopicAnchor(data, topicId);
  if (!anchor?.terms) return [];
  return anchor.terms.filter((item) => item.inMorningReview);
}

export function getCafeFeaturedBeans(data, topicId) {
  const anchor = getTopicAnchor(data, topicId);
  if (!anchor?.terms) return [];
  const featured = anchor.terms.filter((item) => item.inCafeFeatured);
  return featured.length ? featured : anchor.terms.slice(0, 5);
}

export function getCafeArchiveTerms(data, topicId) {
  const anchor = getTopicAnchor(data, topicId);
  if (!anchor?.terms) return [];
  return anchor.terms.filter((item) => item.inCafeArchive);
}

export function sourceKindBadgeClass(code) {
  if (code === 'actual' || code === 'actual_split') return 'is-actual';
  if (code === 'article_preview') return 'is-preview';
  return 'is-extract';
}

export function renderCafeTopicVisual(topicAnchor, recipe, lang) {
  if (!topicAnchor?.visualSvg) return '';
  const isDeco = topicAnchor.visualKind === 'decorative_motif';
  const badgeText = isDeco
    ? (lang === 'zh' ? '原创装饰意象 · 非实测图表' : 'Original Decorative Motif · Illustrative')
    : (lang === 'zh' ? '原创教学示意 · 非实测数据' : 'Original Teaching Schematic · Illustrative');

  return `
    <figure class="topic-figure has-media-svg">
      <div class="visual-nature-row">
        <span class="visual-nature-badge ${isDeco ? 'is-deco' : 'is-sim'}">${esc(badgeText)}</span>
      </div>
      <img class="topic-svg-img" src="${esc(topicAnchor.visualSvg)}" alt="${esc(t(topicAnchor.fullTitle, lang))}" loading="lazy" />
      <figcaption>${esc(t(recipe?.illustrationCaption || topicAnchor.visualCaption, lang))}</figcaption>
    </figure>
  `;
}

function renderArtifactPhotoCard(photo, lang) {
  if (!photo) return '';
  return `
    <div class="zpd-artifact-card">
      <div class="zpd-artifact-media">
        <img src="${esc(photo.src)}" alt="${esc(t(photo.title, lang))}" loading="lazy" />
      </div>
      <div class="zpd-artifact-copy">
        <span class="visual-nature-badge is-artifact">${lang === 'zh' ? '真实馆藏原物 · Public Domain' : 'Authentic Museum Artifact · Public Domain'}</span>
        <strong>${esc(t(photo.title, lang))}</strong>
        <p>${esc(t(photo.caption, lang))}</p>
        <a class="zpd-inline-link" href="${esc(photo.url)}" target="_blank" rel="noopener noreferrer">${esc(t(photo.urlLabel, lang))}</a>
      </div>
    </div>
  `;
}

function renderWatchInteractive(topicAnchor, uiState, lang) {
  const phase = uiState.watchPhase || 'lock'; // 'lock' | 'release'
  const isRelease = phase === 'release';
  const thickPct = Number(uiState.watchThicknessPct || 80);
  const ratio = thickPct / 100;
  const stiffnessPct = Math.round(Math.pow(ratio, 3) * 1000) / 10;

  return `
    <div class="zpd-visual-stack">
      <!-- Interactive 1: Escapement Lock / Release State (Strictly Unidirectional Wheel!) -->
      <div class="zpd-sim-card">
        <div class="zpd-sim-head">
          <div>
            <span class="visual-nature-badge is-sim">${lang === 'zh' ? '交互教学模拟 · 擒纵锁释' : 'Interactive Simulation · Escapement'}</span>
            <strong>${lang === 'zh' ? '点击切换「锁止 / 释放」：观察擒纵轮为何只朝单一方向推进' : 'Toggle Lock vs. Release: Why the Escape Wheel Advances One Way'}</strong>
          </div>
          <div class="zpd-sim-toggle">
            <button type="button" class="rpg-btn is-sm${!isRelease ? ' is-primary' : ''}" data-watch-phase="lock">
              🔒 ${lang === 'zh' ? '锁止 Lock' : 'Lock'}
            </button>
            <button type="button" class="rpg-btn is-sm${isRelease ? ' is-primary' : ''}" data-watch-phase="release">
              ⚡ ${lang === 'zh' ? '释放步进 Release' : 'Release'}
            </button>
          </div>
        </div>

        <svg class="zpd-mini-svg" viewBox="0 0 540 144" role="img" aria-label="${lang === 'zh' ? '擒纵机构锁止与释放教学示意' : 'Escapement lock and release schematic'}">
          <rect x="0" y="0" width="540" height="144" rx="8" fill="#182624"/>
          <!-- Escape wheel driven clockwise by mainspring torque -->
          <g transform="translate(106, 56) rotate(${isRelease ? 18 : 0})">
            <circle cx="0" cy="0" r="28" fill="#233735" stroke="#D9A53E" stroke-width="2.5"/>
            <circle cx="0" cy="0" r="7.5" fill="#D9A53E"/>
            <path d="M0 -28 L7 -36 L9 -26 M20 -20 L30 -22 L25 -12 M28 0 L36 7 L26 9 M20 20 L22 30 L12 25 M0 28 L-7 36 L-9 26 M-20 20 L-30 22 L-25 12 M-28 0 L-36 -7 L-26 -9 M-20 -20 L-22 -30 L-12 -25" stroke="#F4C95D" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          </g>
          <!-- Unidirectional clockwise arrow -->
          <path d="M68 23 A44 44 0 0 1 138 20" fill="none" stroke="${isRelease ? '#34D399' : '#94A3B8'}" stroke-width="2.2" stroke-dasharray="${isRelease ? '0' : '4 3'}"/>
          <polygon points="138,15 146,22 136,25" fill="${isRelease ? '#34D399' : '#94A3B8'}"/>
          <text x="106" y="114" text-anchor="middle" fill="#EAE4D4" font-size="12" font-weight="700">${lang === 'zh' ? '擒纵轮' : 'Escape Wheel'}</text>
          <text x="106" y="131" text-anchor="middle" fill="#A9BCB5" font-size="10">${lang === 'zh' ? '发条扭矩单向推进' : '1-way CW torque'}</text>

          <!-- Pallet Fork with 2 ruby pallet stones -->
          <g transform="translate(268, 58) rotate(${isRelease ? 10 : -10})">
            <line x1="-92" y1="0" x2="72" y2="0" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/>
            <path d="M-96 -22 L-76 0 L-96 22" fill="none" stroke="#CBD5E1" stroke-width="3.5"/>
            <rect x="-102" y="-26" width="9" height="6" rx="1" fill="${!isRelease ? '#FB7185' : '#9F1239'}"/>
            <rect x="-102" y="20" width="9" height="6" rx="1" fill="${isRelease ? '#FB7185' : '#9F1239'}"/>
            <circle cx="-12" cy="0" r="5" fill="#F4C95D"/>
          </g>
          <text x="270" y="114" text-anchor="middle" fill="#FDE68A" font-size="12" font-weight="700">${lang === 'zh' ? '擒纵叉 · 双叉瓦' : 'Pallet Fork'}</text>
          <text x="270" y="131" text-anchor="middle" fill="#D5C79B" font-size="10">${lang === 'zh' ? '往复锁止与释放' : 'Lock & release'}</text>

          <!-- Balance wheel oscillating -->
          <g transform="translate(436, 56)">
            <circle cx="0" cy="0" r="27" fill="none" stroke="#A7F3D0" stroke-width="3"/>
            <line x1="${isRelease ? -21 : -25}" y1="${isRelease ? -15 : 9}" x2="${isRelease ? 21 : 25}" y2="${isRelease ? 15 : -9}" stroke="#A7F3D0" stroke-width="2"/>
            <circle cx="0" cy="0" r="6" fill="#F4C95D"/>
            <path d="M-23 -33 Q0 -43 23 -33" fill="none" stroke="#F4C95D" stroke-width="1.6" stroke-dasharray="3 2"/>
          </g>
          <text x="436" y="114" text-anchor="middle" fill="#A7F3D0" font-size="12" font-weight="700">${lang === 'zh' ? '摆轮与游丝' : 'Balance Wheel'}</text>
          <text x="436" y="131" text-anchor="middle" fill="#9BC8B7" font-size="10">${lang === 'zh' ? '周期振荡定节拍' : 'Sets rhythm'}</text>
        </svg>

        <p class="zpd-sim-note">
          ${isRelease
            ? (lang === 'zh'
              ? '⚡ <strong>释放状态</strong>：摆轮摆过中位拨动擒纵叉解锁，发条扭矩推动擒纵轮<strong>单向步进一格</strong>，同时给摆轮传递微小冲量；指针速度由关联轮系驱动，非摆轮直接带动。'
              : '⚡ <strong>Release</strong>: The oscillating balance unlocks the pallet fork; mainspring torque advances the escape wheel <strong>one step in the same direction</strong> while delivering a tiny impulse (hands are driven by the gear train).')
            : (lang === 'zh'
              ? '🔒 <strong>锁止状态</strong>：叉瓦卡住擒纵轮齿，发条扭矩被短暂锁住而不反转，等待摆轮完成下一个半周期振荡后再解锁。'
              : '🔒 <strong>Locked</strong>: A ruby pallet stone locks the escape wheel tooth—mainspring torque pauses without reversing until the next balance swing.')}
        </p>
      </div>

      <!-- Interactive 2: Thin-Plate Flexural Rigidity Slider D/D0 = (t/t0)^3 -->
      <div class="zpd-sim-card">
        <div class="zpd-sim-head">
          <div>
            <span class="visual-nature-badge is-sim">${lang === 'zh' ? '理想模型 · 非成表实测' : 'Ideal Model · Not Full-Watch Test'}</span>
            <strong>${lang === 'zh' ? '薄板抗弯刚度滑块：D / D₀ = (t / t₀)³' : 'Thin-Plate Rigidity Slider: D / D₀ = (t / t₀)³'}</strong>
          </div>
          <span class="zpd-sim-metric">t/t₀ = <strong>${thickPct}%</strong> → D/D₀ = <strong>${stiffnessPct}%</strong></span>
        </div>

        <label class="zpd-slider-row">
          <span>${lang === 'zh' ? '相对厚度 t/t₀（50%–100%）' : 'Relative thickness t/t₀ (50–100%)'}</span>
          <input type="range" min="50" max="100" step="5" value="${thickPct}" data-watch-slider aria-label="${lang === 'zh' ? '相对厚度滑块' : 'Relative thickness slider'}" />
        </label>

        <div class="zpd-bar-meter" aria-hidden="true">
          <div class="zpd-bar-fill" style="width:${Math.max(4, Math.min(100, stiffnessPct))}%"></div>
        </div>
        <p class="zpd-sim-note">
          ${lang === 'zh'
            ? `固定材料杨氏模量 E、泊松比 ν 与边界条件时，厚度降到 <strong>${thickPct}%</strong>，理想薄板抗弯刚度骤降至 <strong>${stiffnessPct}%</strong>。此模型仅用于理解三次方敏感度，不用于宣称某款成表更耐冲击。`
            : `Holding E, ν, and supports fixed, cutting thickness to <strong>${thickPct}%</strong> drops idealized bending stiffness to <strong>${stiffnessPct}%</strong>. Illustrates cubic sensitivity only—never a full-watch durability verdict.`}
        </p>
      </div>
    </div>
  `;
}

function renderSculptureInteractive(topicAnchor, uiState, lang) {
  const mode = uiState.sculptureMode || 'visible'; // 'visible' | 'vil'
  const isVil = mode === 'vil';

  return `
    <div class="zpd-visual-stack">
      <!-- Interactive Visible vs. VIL 910 nm Toggle -->
      <div class="zpd-sim-card">
        <div class="zpd-sim-head">
          <div>
            <span class="visual-nature-badge is-sim">${lang === 'zh' ? '交互教学模拟 · 光学波段切换' : 'Interactive Simulation · Optical Mode'}</span>
            <strong>${lang === 'zh' ? '切换「可见光观察 / 近红外 VIL 成像」：看滤光片如何滤掉石材反射' : 'Toggle Visible vs. NIR VIL: How Filtering Isolates Pigment Glow'}</strong>
          </div>
          <div class="zpd-sim-toggle">
            <button type="button" class="rpg-btn is-sm${!isVil ? ' is-primary' : ''}" data-sculpture-mode="visible">
              👁️ ${lang === 'zh' ? '可见光观察' : 'Visible Light'}
            </button>
            <button type="button" class="rpg-btn is-sm${isVil ? ' is-primary' : ''}" data-sculpture-mode="vil">
              📷 ${lang === 'zh' ? '近红外 VIL (~910 nm)' : 'NIR VIL (~910 nm)'}
            </button>
          </div>
        </div>

        <svg class="zpd-mini-svg" viewBox="0 0 520 128" role="img" aria-label="${lang === 'zh' ? '可见光与近红外 VIL 教学模拟对比' : 'Visible vs VIL teaching simulation'}">
          <rect x="0" y="0" width="520" height="128" rx="8" fill="${isVil ? '#0D1119' : '#ECE6DA'}"/>
          <!-- Simulated marble drapery folds -->
          <path d="M36 20 Q78 38 68 104 L196 104 Q206 38 164 20 Z" fill="${isVil ? '#1B2230' : '#F8F5EE'}" stroke="${isVil ? '#334155' : '#C8BFA8'}" stroke-width="2"/>
          <path d="M80 26 Q94 58 86 98 M118 24 Q128 58 122 98 M154 26 Q164 58 158 98" fill="none" stroke="${isVil ? '#273244' : '#D5CCB8'}" stroke-width="2"/>
          <!-- Simulated Egyptian blue pigment pattern (subtle in visible, luminous in VIL) -->
          <g opacity="${isVil ? '0.96' : '0.14'}">
            <path d="M70 48 Q117 38 170 48" fill="none" stroke="${isVil ? '#E879F9' : '#64748B'}" stroke-width="${isVil ? '4' : '2'}" stroke-dasharray="5 3"/>
            <circle cx="92" cy="66" r="${isVil ? '5' : '2.5'}" fill="${isVil ? '#F5D0FE' : '#94A3B8'}"/>
            <circle cx="118" cy="60" r="${isVil ? '4.5' : '2.5'}" fill="${isVil ? '#E879F9' : '#94A3B8'}"/>
            <circle cx="146" cy="68" r="${isVil ? '5' : '2.5'}" fill="${isVil ? '#F5D0FE' : '#94A3B8'}"/>
            <path d="M76 86 L96 78 L118 86 L140 78 L164 86" fill="none" stroke="${isVil ? '#C084FC' : '#94A3B8'}" stroke-width="${isVil ? '3' : '1.5'}"/>
          </g>
          <!-- Right side explanation inside SVG with generous right padding -->
          <text x="228" y="38" fill="${isVil ? '#F5D0FE' : '#243B32'}" font-size="13" font-weight="800">
            ${isVil ? (lang === 'zh' ? '近红外 VIL 成像（模拟）' : 'NIR VIL View (Simulated)') : (lang === 'zh' ? '普通可见光观察（模拟）' : 'Visible-Light View (Simulated)')}
          </text>
          <text x="228" y="62" fill="${isVil ? '#CBD5E1' : '#4E5E56'}" font-size="11">
            ${isVil
              ? (lang === 'zh' ? '• 滤光片挡掉石材反射的可见光（背景变暗）' : '• Filter blocks visible marble reflection')
              : (lang === 'zh' ? '• 大理石反射 400–700 nm 可见光，肉眼呈洁白' : '• Bare marble reflects 400–700 nm light')}
          </text>
          <text x="228" y="84" fill="${isVil ? '#E879F9' : '#4E5E56'}" font-size="11">
            ${isVil
              ? (lang === 'zh' ? '• 仅放行埃及蓝发出的 ~910 nm 近红外亮斑' : '• Only ~910 nm Egyptian blue emission passes')
              : (lang === 'zh' ? '• 少量风化残存颜料颗粒被石材白光淹没' : '• Trace weathered pigment grains stay hidden')}
          </text>
          <text x="228" y="108" fill="${isVil ? '#94A3B8' : '#7C6E5F'}" font-size="10">
            ${lang === 'zh' ? '教学模拟（紫色为伪彩标识），非真实帕特农扫描结果' : 'Teaching simulation (false-color purple), not real scan'}
          </text>
        </svg>
      </div>

      ${renderArtifactPhotoCard(topicAnchor.artifactPhoto, lang)}

      <div class="zpd-empirical-banner">
        <div>
          <span class="visual-nature-badge is-empirical">${lang === 'zh' ? '原始论文实证图 · 外部直链' : 'Primary Paper Empirical Figure · External Link'}</span>
          <p>${lang === 'zh' ? '帕特农女神雕塑（EP L）真实普通照片与 VIL 成像对照见 Verri 等（2023）Antiquity 原论文 Figure 5（不擅自重绘或冒充实测图）。' : 'See Verri et al. (2023) Antiquity Figure 5 for authentic Parthenon sculpture photo vs. VIL imaging.'}</p>
        </div>
        <a class="rpg-btn is-sm is-primary" href="https://www.cambridge.org/core/services/aop-cambridge-core/content/view/9D7277925E339AC98642081CBAAD8794/S0003598X23001308a.pdf/the-goddess-new-clothes-the-carving-and-polychromy-of-the-parthenon-sculptures.pdf#page=9" target="_blank" rel="noopener noreferrer">
          ${lang === 'zh' ? '查看原论文 Fig. 5 ↗' : 'Open Paper Fig. 5 ↗'}
        </a>
      </div>
    </div>
  `;
}

function renderIceCoreInteractive(topicAnchor, uiState, lang) {
  const recyclePct = Number(uiState.iceRecyclePct ?? 35);
  const newSilverPct = 100 - recyclePct;

  return `
    <div class="zpd-visual-stack">
      <!-- Empirical Data Callout + Direct Link to McConnell 2018 Fig. 3 (Never faked!) -->
      <div class="zpd-empirical-banner">
        <div>
          <span class="visual-nature-badge is-empirical">${lang === 'zh' ? '原始历史实证序列 · PNAS 2018 Fig. 3' : 'Primary Empirical Series · PNAS 2018 Fig. 3'}</span>
          <p>${lang === 'zh' ? 'McConnell 等（2018）跨越约 1,900 年、含 21,000+ 次化学测量的真实铅排放历史序列，请直接查阅原论文第 4 页 Figure 3（不以重绘曲线替代实测）。' : 'McConnell et al. (2018) spans ~1,900 years (21,000+ measurements). View the authentic historical sequence directly in Fig. 3 rather than a redrawn chart.'}</p>
        </div>
        <a class="rpg-btn is-sm is-primary" href="https://archaia.yale.edu/sites/default/files/files/McConnell%20Lead%202018.pdf#page=4" target="_blank" rel="noopener noreferrer">
          ${lang === 'zh' ? '查看 PNAS 原图 Fig. 3 ↗' : 'Open PNAS Fig. 3 ↗'}
        </a>
      </div>

      <!-- Oddo et al. 2026 Stat Association Card (Explicitly Non-Causal) -->
      <div class="zpd-stat-assoc-card">
        <div class="zpd-stat-assoc-nums">
          <div class="zsa-pill"><strong>2×</strong><span>${lang === 'zh' ? '银币产出代理指标' : 'Coin-output proxy'}</span></div>
          <span class="zsa-arrow" aria-hidden="true">→</span>
          <div class="zsa-pill is-neg"><strong>−0.16 SD</strong><span>${lang === 'zh' ? '相关铅污染变化' : 'Associated lead change'}</span></div>
        </div>
        <p class="zpd-sim-note">
          ${lang === 'zh'
            ? 'Oddo, Traverso & Verboven（2026）对公元前 27–公元 180 年年度样本的<strong>统计关联结果（非因果效应）</strong>，不绘制虚构逐年曲线。'
            : 'Oddo, Traverso & Verboven (2026) annual statistical association for 27 BCE–180 CE—<strong>correlation, not causal proof</strong>; no fabricated annual curve.'}
          <a class="zpd-inline-link" href="https://doi.org/10.1016/j.eeh.2026.101765" target="_blank" rel="noopener noreferrer">DOI ↗</a>
        </p>
      </div>

      <!-- Interactive Silver Recycling Slider (r = 0..100%, step 5%) -->
      <div class="zpd-sim-card">
        <div class="zpd-sim-head">
          <div>
            <span class="visual-nature-badge is-sim">${lang === 'zh' ? '交互教学模拟 · 回收与新采分流' : 'Interactive Simulation · Silver Source Split'}</span>
            <strong>${lang === 'zh' ? '相同的铸币活动，不同的白银来源（N·m = 100 示意单位）' : 'Same Coinage Output, Different Silver Sources (N·m = 100 units)'}</strong>
          </div>
          <span class="zpd-sim-metric">${lang === 'zh' ? '旧银' : 'Recycled'} <strong>${recyclePct}%</strong> · ${lang === 'zh' ? '新银' : 'New'} <strong>${newSilverPct}%</strong></span>
        </div>

        <label class="zpd-slider-row">
          <span>${lang === 'zh' ? '既有白银回炉占比 r（0%–100%）' : 'Recycled silver share r (0–100%)'}</span>
          <input type="range" min="0" max="100" step="5" value="${recyclePct}" data-ice-slider aria-label="${lang === 'zh' ? '既有白银占比滑块' : 'Recycled silver slider'}" />
        </label>

        <div class="zpd-split-bar" role="img" aria-label="${lang === 'zh' ? `既有白银 ${recyclePct}%，新增开采银需求 ${newSilverPct}%` : `Recycled ${recyclePct}%, Newly mined ${newSilverPct}%`}">
          <div class="zsb-recycled" style="width:${recyclePct}%">${recyclePct >= 15 ? `${lang === 'zh' ? '旧银' : 'Old'} ${recyclePct}%` : ''}</div>
          <div class="zsb-new" style="width:${newSilverPct}%">${newSilverPct >= 15 ? `${lang === 'zh' ? '新银' : 'New'} ${newSilverPct}%` : ''}</div>
        </div>
        <p class="zpd-sim-note">
          ${lang === 'zh'
            ? `假设铸币枚数 N 与单枚含银量 m 固定（总需求 100 示意单位）：当既有旧银回炉占 <strong>${recyclePct}%</strong> 时，新增开采白银需求 N·m·(1−r) 为 <strong>${newSilverPct}</strong> 单位。此为教学模拟，非实测铅排放量或经济增长。`
            : `Holding coin count N and silver content m fixed (100 units): at <strong>${recyclePct}%</strong> recycled silver, newly mined demand N·m·(1−r) drops to <strong>${newSilverPct}</strong> units. Illustrative simulation only—not an emissions forecast.`}
        </p>
      </div>

      ${renderArtifactPhotoCard(topicAnchor.artifactPhoto, lang)}
    </div>
  `;
}

export function renderZpdInteractiveBlock(issue, topicAnchor, uiState, lang) {
  if (!issue || !topicAnchor) return '';
  if (issue.interactiveKind === 'watch') return renderWatchInteractive(topicAnchor, uiState, lang);
  if (issue.interactiveKind === 'sculpture') return renderSculptureInteractive(topicAnchor, uiState, lang);
  if (issue.interactiveKind === 'ice-core') return renderIceCoreInteractive(topicAnchor, uiState, lang);
  return '';
}
