// localStorage can throw (private windows, blocked storage), so every access is wrapped.
export function load(key, fallback = null) {
  try { const v = localStorage.getItem('jothidam:' + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem('jothidam:' + key, JSON.stringify(value)); } catch { /* ignore */ }
}
