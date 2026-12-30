import { $, $$, MOTION } from '../lib/dom.js';

/** Scroll progress bar, back-to-top button, reveal on scroll, button ripples, magnetic CTAs and card tilt. */
export function initEffects() {
  document.documentElement.classList.add('js');
  const bar = $('#progress'), top = $('#totop');
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
    top.hidden = scrollY < 700;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: MOTION ? 'smooth' : 'auto' }));

  // Reveal on scroll. A timer makes sure nothing stays hidden if the observer never fires.
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 }) : null;
  observeReveals(io);
  setTimeout(() => $$('.reveal:not(.in)').forEach((e) => { if (e.getBoundingClientRect().top < innerHeight * 1.2) e.classList.add('in'); }), 1500);
  addEventListener('hashchange', () => setTimeout(() => observeReveals(io), 50));

  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn'); if (!b || !MOTION) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement('span');
    s.className = 'ripple'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(s); setTimeout(() => s.remove(), 650);
  });

  if (matchMedia('(hover:hover)').matches && MOTION) {
    $$('[data-tilt]').forEach((t) => {
      t.addEventListener('pointermove', (e) => { const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; t.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 12}deg) translateY(-4px)`; });
      t.addEventListener('pointerleave', () => { t.style.transform = ''; });
    });
    $$('.hero .btn').forEach((b) => {
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .12}px ${(e.clientY - r.top - r.height / 2) * .2}px`; });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }
}
function observeReveals(io) {
  $$('.reveal:not(.in)').forEach((e) => { if (io) io.observe(e); else e.classList.add('in'); });
}
