import { API_BASE } from './config.js';

export class ApiError extends Error {
  constructor(message, { status = 0, field, offline = false } = {}) { super(message); this.status = status; this.field = field; this.offline = offline; }
}

async function request(method, path, body) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  let res;
  try {
    res = await fetch(API_BASE + path, {
      method, signal: ctrl.signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new ApiError(e.name === 'AbortError' ? 'The server took too long to answer.' : 'Cannot reach the server.', { offline: true });
  } finally { clearTimeout(timer); }
  let data = null;
  try { data = await res.json(); } catch { /* not json */ }
  if (!res.ok) throw new ApiError(data?.error || `Request failed (${res.status}).`, { status: res.status, field: data?.field });
  return data;
}

export const api = {
  health: () => request('GET', '/api/health'),
  cities: () => request('GET', '/api/cities'),
  today: (city = 'Bengaluru', lat = 12.9716, lon = 77.5946) => request('GET', `/api/today?city=${encodeURIComponent(city)}&lat=${lat}&lon=${lon}`),
  horoscope: (person) => request('POST', '/api/horoscope', person),
  matching: (bride, groom) => request('POST', '/api/matching', { bride, groom }),
  starMatching: (bride, groom) => request('POST', '/api/star-matching', { bride, groom }),
};
