import { $ } from '../lib/dom.js';
import { t } from '../i18n.js';
import { api } from '../api.js';
import { toast } from './toast.js';
import { showFieldError } from './forms.js';

export function showOffline() { $('#offline-msg').textContent = t('err.offline', "Can't reach the calculation server. Start it with npm start and open http://localhost:3000."); $('#offline').hidden = false; }
export function hideOffline() { $('#offline').hidden = true; }
export function initOffline() {
  $('#offline-retry').addEventListener('click', async () => { try { await api.health(); hideOffline(); toast('Connected'); } catch { showOffline(); } });
  api.health().catch(showOffline);
}
/** Show an API failure the friendliest way: inline on the field when we know it, else as a toast or banner. */
export function handleError(err, prefix) {
  if (err.offline) { showOffline(); return; }
  const f = err.field?.includes('.') ? err.field.split('.')[1] : err.field;
  if (prefix && f && showFieldError(prefix, f, err.message)) return;
  toast(err.message || 'Something went wrong.', 'err');
}
export async function withLoading(btn, fn) {
  btn.classList.add('loading'); btn.disabled = true;
  try { return await fn(); } finally { btn.classList.remove('loading'); btn.disabled = false; }
}
export function skeleton(resultEl, on) {
  let s = resultEl.previousElementSibling;
  const has = s && s.classList.contains('skeleton');
  if (on && !has) { s = document.createElement('div'); s.className = 'skeleton'; s.style.marginTop = '46px'; resultEl.before(s); }
  if (!on && has) s.remove();
}
