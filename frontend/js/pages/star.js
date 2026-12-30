import { $, esc } from '../lib/dom.js';
import { state, nm, t, onLang } from '../i18n.js';
import { NAK_EN, NAK_TA, RASI } from '../data/names.js';
import { api } from '../api.js';
import { countUp, setRing } from '../lib/format.js';
import { handleError, withLoading, skeleton } from '../ui/errors.js';
import { showTip, hideTip } from '../ui/tooltip.js';
import { mountTiles, flagsHtml } from '../ui/tiles.js';
import { petals } from '../ui/confetti.js';
import { has3D, Stage, enablePick } from '../three/stage.js';
import { buildWheel } from '../three/wheel.js';

let data = null, stage = null, started = false;
const val = (id) => +$('#st-' + id).value;

export function initStar() {
  ['bn', 'gn'].forEach((id) => { $('#st-' + id).innerHTML = NAK_EN.map((n, i) => `<option value="${i}">${i + 1}. ${NAK_TA[i]} (${n})</option>`).join(''); });
  ['bp', 'gp'].forEach((id) => { $('#st-' + id).innerHTML = [1, 2, 3, 4].map((i) => `<option value="${i}">${i}</option>`).join(''); });
  $('#st-bn').value = 3; $('#st-bp').value = 2; $('#st-gn').value = 11; $('#st-gp').value = 1;
  $('#st-form').addEventListener('submit', (e) => { e.preventDefault(); run(true); });
  onLang(() => render(false));
}
export function enterStar() { if (!started) { started = true; run(false); } }

async function run(user) {
  const btn = $('#st-form button[type="submit"]'), res = $('#st-result');
  skeleton(res, true);
  try {
    data = await withLoading(btn, () => api.starMatching({ nakshatra: val('bn'), pada: val('bp') }, { nakshatra: val('gn'), pada: val('gp') }));
    res.hidden = false; render(user); if (user) res.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) { handleError(err); } finally { skeleton(res, false); }
}

function render(celebrate) {
  if (!data) return; const p = data.porutham, B = data.bride, G = data.groom;
  $('#st-names').textContent = `${NAK_EN[B.nak]} & ${NAK_EN[G.nak]}`;
  countUp($('#st-score'), p.passed); setRing('st-ring', p.passed / p.checked); $('#st-of').textContent = (state.lang === 'te' ? `${p.checked} లో పొంతనలు` : `of ${p.checked} poruthams`);
  const names = { strong: 'Strong match', fair: 'Fair match', weak: 'Weak match' };
  const ve = $('#st-verdict'); ve.className = 'verdict ' + (p.level === 'strong' ? 'good' : p.level === 'fair' ? 'mid' : 'low');
  ve.textContent = `${t('v.' + p.level, names[p.level])}. ${nm(RASI[B.rasi])} / ${nm(RASI[G.rasi])}.`;
  $('#st-flags').innerHTML = flagsHtml(p.flags); mountTiles($('#st-pgrid'), p.items);
  if (has3D()) {
    if (!stage) { stage = new Stage($('#st-canvas'), { pos: [0, 5.6, 8.2], look: [0, -.2, 0], fov: 38 }); const c = $('#st-canvas'); c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); stage.mx = ((e.clientX - r.left) / r.width - .5) * 2; }); enablePick(stage, (o, x, y) => (o && o.userData.tip ? showTip(o.userData.tip, x, y) : hideTip())); }
    buildWheel(stage, p.items);
  }
  if (celebrate && p.level === 'strong') petals();
  void esc;
}
