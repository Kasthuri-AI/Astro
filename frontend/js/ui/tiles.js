import { esc, $$, stag } from '../lib/dom.js';
import { state, nm } from '../i18n.js';
import { POR_TA } from '../data/names.js';
import { t } from '../i18n.js';

/** The 12 Porutham as flip tiles. items come straight from the API. */
export function flipTiles(items) {
  return items.map((r, i) => {
    const cl = r.ok === true ? 'p' : r.ok === false ? 'f' : 'n', mark = r.ok === true ? '✓' : r.ok === false ? '✗' : '–';
    const names = { en: r.name, ta: POR_TA[i] };
    const first = nm(names), second = state.lang === 'te' ? r.name : POR_TA[i];
    const scoreLabel = r.percentage === null || r.percentage === undefined ? 'Not checked' : `${r.score}/${r.max} · ${r.percentage}%`;
    return `<button type="button" class="flip ${cl}" aria-label="${esc(r.name)}: ${r.ok === true ? 'matches' : r.ok === false ? 'does not match' : 'not checked'}"><span class="in"><span class="fc"><span><b>${esc(first)}</b><small>${esc(second)} · ${esc(scoreLabel)}</small></span><span class="mark">${mark}</span></span><span class="bc"><em>${esc(r.name)}</em>${esc(r.what)}<br><span style="opacity:.8">${esc(r.why)}</span></span></span></button>`;
  }).join('');
}
export function mountTiles(root, items) {
  root.innerHTML = flipTiles(items); stag(root);
  $$('.flip', root).forEach((b) => b.addEventListener('click', () => b.classList.toggle('on')));
}
export function flagsHtml(flags) {
  const out = [];
  if (flags.rajjuFails) out.push(`<div class="notice">${esc(t('flag.rajju', 'Rajju porutham fails. Please have an astrologer review this before deciding.'))}</div>`);
  if (flags.vedhaFails) out.push(`<div class="notice">${esc(t('flag.vedha', 'Vedha porutham fails. Please have an astrologer review this before deciding.'))}</div>`);
  if (!out.length) out.push(`<div class="notice good">${esc(t('flag.pass', 'Rajju and Vedha both pass.'))}</div>`);
  return out.join('');
}
export const agreeText = (n) => (state.lang === 'te' ? `12 లో ${n} పొంతనలు కుదిరాయి.` : `${n} of 12 poruthams agree.`);
