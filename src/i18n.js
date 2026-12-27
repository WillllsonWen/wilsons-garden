/**
 * Bilingual text resolver and safe HTML helpers.
 */

export function t(value, lang = 'zh') {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return value[lang] ?? value.zh ?? value.en ?? '';
}

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function statusClass(status) {
  switch (status) {
    case 'running':
      return 'status-ok';
    case 'prototype':
      return 'status-info';
    case 'case-study':
      return 'status-ok';
    case 'configured':
      return 'status-warn';
    case 'exploring':
    default:
      return 'status-neutral';
  }
}
