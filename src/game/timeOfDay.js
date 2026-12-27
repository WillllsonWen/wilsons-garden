/**
 * Automatic visitor local-time lighting helper (Day / Dusk / Night).
 * Follows the visitor's system clock by default ('auto'), with optional manual preview override.
 */
export function resolveTimePeriod(override = 'auto', now = new Date()) {
  if (override === 'day' || override === 'dusk' || override === 'night') {
    return override;
  }
  const hour = now.getHours();
  if (hour >= 6 && hour < 17) return 'day';
  if (hour >= 17 && hour < 19) return 'dusk';
  return 'night';
}

export function nextTimeOverride(current = 'auto') {
  const order = ['auto', 'day', 'dusk', 'night'];
  const idx = order.indexOf(current);
  return order[(idx + 1) % order.length];
}

export function timeModeBadge(override, period, lang) {
  const icon = period === 'night' ? '🌙' : (period === 'dusk' ? '🌅' : '☀️');
  if (override === 'auto') {
    return {
      icon,
      short: icon,
      label: lang === 'zh'
        ? `${icon} 天色：跟随系统（${period === 'night' ? '夜晚' : (period === 'dusk' ? '黄昏' : '白天')}）`
        : `${icon} Sky: Auto (${period === 'night' ? 'Night' : (period === 'dusk' ? 'Dusk' : 'Day')})`
    };
  }
  const names = {
    day: lang === 'zh' ? '白天预览' : 'Day Preview',
    dusk: lang === 'zh' ? '黄昏预览' : 'Dusk Preview',
    night: lang === 'zh' ? '夜晚预览' : 'Night Preview'
  };
  return {
    icon,
    short: icon,
    label: lang === 'zh' ? `${icon} 天色：${names[override]}` : `${icon} Sky: ${names[override]}`
  };
}
