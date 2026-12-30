import { toast } from './toast.js';
import { t } from '../i18n.js';
export async function copyText(text, btn) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; } ta.remove();
  }
  if (ok) { toast(t('toast.copied', 'Summary copied')); if (btn) { btn.classList.remove('copy-ok'); void btn.offsetWidth; btn.classList.add('copy-ok'); } }
  else toast('Could not copy. Select the text and copy it yourself.', 'err');
}
