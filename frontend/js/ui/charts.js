import { esc } from '../lib/dom.js';
import { state, pn } from '../i18n.js';
import { RASI, PL } from '../data/names.js';

// South Indian chart: the twelve signs stay in fixed boxes around the square.
const GRID = { 11: [0, 0], 0: [1, 0], 1: [2, 0], 2: [3, 0], 3: [3, 1], 4: [3, 2], 5: [3, 3], 6: [2, 3], 7: [1, 3], 8: [0, 3], 9: [0, 2], 10: [0, 1] };
const ELEM = ['#FFEDE6', '#EAF7EC', '#FFF8DC', '#E6F4FA'];

export function southChart(cells, lagnaRasi, title, sub) {
  const te = state.lang === 'te';
  let g = '', n = 0;
  for (let r = 0; r < 12; r++) {
    const [c, rw] = GRID[r], x = c * 100, y = rw * 100, isL = r === lagnaRasi;
    const items = (isL ? [{ t: te ? 'ల' : 'Lg', col: '#9E1228', p: 'lagna' }] : []).concat(cells[r].map((p) => ({ t: pn(p), col: PL[p].c, p })));
    const three = items.length > 6;
    g += `<g class="cell" style="--i:${n++}"><rect x="${x}" y="${y}" width="100" height="100" fill="${isL ? '#FFE08A' : ELEM[r % 4]}" stroke="#17203A" stroke-width="2"/>
      <text x="${x + 6}" y="${y + 14}" font-size="9.5" fill="#6B7390" font-family="Noto Sans Telugu,sans-serif">${esc(te ? RASI[r].s : RASI[r].en.slice(0, 5))}</text>
      ${isL ? `<path d="M${x + 2} ${y + 30}L${x + 30} ${y + 2}" stroke="#D4213D" stroke-width="2.5"/>` : ''}`;
    items.forEach((it, k) => {
      const cols = three ? 3 : 2, cx = k % cols, cy = Math.floor(k / cols);
      const tx = x + (three ? 8 + cx * 31 : 12 + cx * 44), ty = y + (three ? 40 : 44) + cy * (three ? 18 : 23);
      g += `<text class="planet-t" data-p="${it.p}" tabindex="0" x="${tx}" y="${ty}" font-size="${three ? 14 : 17}" font-weight="700" fill="${it.col}" font-family="Noto Sans Telugu,Hind Guntur,sans-serif">${esc(it.t)}</text>`;
    });
    g += '</g>';
  }
  let dots = '';
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) dots += `<circle cx="${130 + i * 28}" cy="${130 + j * 28}" r="2" fill="#E9D9A8"/>`;
  return `<svg viewBox="0 0 400 400" role="img" aria-label="${esc(title)}">${g}<rect x="100" y="100" width="200" height="200" fill="#FFFDF4" stroke="#17203A" stroke-width="2"/>${dots}
   <text x="200" y="182" text-anchor="middle" font-size="26" font-weight="700" fill="#D4213D" font-family="Noto Sans Telugu,Marcellus,sans-serif">${esc(title)}</text>
   <text x="200" y="212" text-anchor="middle" font-size="14" fill="#17203A" font-family="Hind Guntur,sans-serif">${esc(sub)}</text></svg>`;
}
