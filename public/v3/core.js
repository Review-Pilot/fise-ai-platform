// Shared by every public page: helpers, picture sequences and the metal Fise logo.
const fise = new EventTarget();
fise.still = matchMedia('(prefers-reduced-motion:reduce)').matches;
fise.emit = (type, detail) => fise.dispatchEvent(new CustomEvent(type, { detail }));
fise.on = (type, fn) => fise.addEventListener(type, e => fn(e.detail));
var $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

const LOGO = 31;

// Plays finished pictures by scroll or pointer position. No 3D runs on the visitor's device.
const lerp = (a, b, k) => a + (b - a) * k, bound = (v, a, b) => Math.min(b, Math.max(a, v));
class Seq {
  constructor(canvas, n, src) { this.c = canvas; this.x = canvas.getContext('2d'); this.n = n; this.src = src; this.im = []; this.at = -1; }
  load() { // every 8th picture first, then the gaps, so it is usable straight away
    if (this.on) return; this.on = true; const o = []; for (const s of [8, 4, 2, 1]) for (let i = 0; i < this.n; i += s) if (!o.includes(i)) o.push(i);
    const next = () => { const i = o.shift(); if (i === undefined) return; const m = new Image(); m.src = this.src(i); m.decode().then(() => { this.im[i] = m; if (Math.abs(i - this.want) < 8) { this.at = -1; this.show(this.want); } }).catch(() => { }).then(next); };
    for (let k = 0; k < 4; k++) next();
  }
  show(i) { this.want = i; let b = -1; for (let d = 0; d < this.n && b < 0; d++) b = this.im[i - d] ? i - d : this.im[i + d] ? i + d : -1; if (b < 0 || b === this.at) return b < 0 ? -1 : this.at; if (this.c.width !== this.im[b].naturalWidth) { this.c.width = this.im[b].naturalWidth; this.c.height = this.im[b].naturalHeight; } this.x.clearRect(0, 0, this.c.width, this.c.height); this.x.drawImage(this.im[b], 0, 0); this.at = b; return b; }
}

/* ---- the Fise logo in metal: turns towards the pointer, or with the scroll on touch ---- */
for (const box of $$('.logo3')) {
  const c = document.createElement('canvas'), s = new Seq(c, LOGO, i => `/v3/logo/${i}.webp`); box.append(c); let on = false, run = false, p = .3, to = .5, t0 = 0;
  const frame = now => { run = false; if (!on || document.hidden) return; t0 ||= now; const idle = fise.still ? 0 : Math.sin((now - t0) / 2600) * .09; const g = bound(to + idle, 0, 1); p = fise.still ? .32 : lerp(p, g, .07); s.show(Math.round(p * (LOGO - 1))); if (!fise.still || s.at < 0) wake(); }, wake = () => { if (!run && on) { run = true; requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) s.load(); wake(); }, { rootMargin: '100px' }).observe(box); document.addEventListener('visibilitychange', wake);
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { to = .5 + (e.clientX / innerWidth - (box.closest('.end') ? .5 : .74)) * .95; }, { passive: true });
  else addEventListener('scroll', () => { const r = box.getBoundingClientRect(); to = bound(1 - (r.top + r.height / 2) / innerHeight, .08, .92); }, { passive: true });
}
