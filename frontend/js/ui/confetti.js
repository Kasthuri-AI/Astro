import { $, MOTION } from '../lib/dom.js';

/** A short burst of marigold and jasmine petals. Skipped when the user prefers reduced motion. */
export function petals(count = 110) {
  const c = $('#confetti'); if (!c || !MOTION) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  const x = c.getContext('2d'); x.scale(dpr, dpr);
  const cols = ['#FFB400', '#FF7A18', '#FFFFFF', '#E94A80', '#D4213D', '#FFD166'];
  const ps = Array.from({ length: count }, () => ({
    x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35,
    vx: (Math.random() - .5) * 14, vy: -Math.random() * 12 - 3, r: 5 + Math.random() * 7,
    a: Math.random() * 6.28, va: (Math.random() - .5) * .3, c: cols[(Math.random() * cols.length) | 0],
  }));
  const t0 = performance.now();
  (function frame(now) {
    const age = (now - t0) / 1000; x.clearRect(0, 0, innerWidth, innerHeight);
    ps.forEach((p) => {
      p.vy += .28; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va;
      x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - age / 3.2);
      x.fillStyle = p.c; x.beginPath(); x.ellipse(0, 0, p.r, p.r * .5, 0, 0, 6.28); x.fill(); x.restore();
    });
    if (age < 3.2) requestAnimationFrame(frame); else x.clearRect(0, 0, innerWidth, innerHeight);
  })(t0);
}
