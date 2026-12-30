import { $ } from '../lib/dom.js';
export function showTip(html, x, y) {
  const tip = $('#tooltip'); if (!tip) return;
  tip.innerHTML = html; tip.hidden = false;
  const w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, x + 14)) + 'px';
  tip.style.top = Math.min(innerHeight - h - 8, Math.max(8, y + 16)) + 'px';
}
export function hideTip() { const tip = $('#tooltip'); if (tip) tip.hidden = true; }
