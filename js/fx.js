/* 各區共用的小工具 */
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const $ = (id) => document.getElementById(id);
export const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
export const watch = (node, fn, margin = '0px') => new IntersectionObserver((es) => fn(es.at(-1).isIntersecting), { rootMargin: margin }).observe(node);
export const rand = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const HUES = ['#6ff0e2', '#f57fd0', '#a98bff', '#ffffff'];

/* 畫布迴圈：看得到才跑；使用者關掉動態效果時只畫一張 */
export function loop(canvas, { fps = 60, size, draw }) {
  const c = canvas.getContext('2d'); let raf = 0, last = 0, w = 0, h = 0;
  const fit = () => {
    const k = Math.min(2, devicePixelRatio || 1); w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return;
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); c.setTransform(k, 0, 0, k, 0, 0); size?.(w, h, k); draw(c, w, h, 0, performance.now() / 1000);
  };
  const tick = (t) => { raf = requestAnimationFrame(tick); if (t - last < 1000 / fps - 3) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; if (w) draw(c, w, h, dt, t / 1000); };
  new ResizeObserver(fit).observe(canvas);
  watch(canvas, (on) => { cancelAnimationFrame(raf); if (on && !calm) { last = performance.now(); raf = requestAnimationFrame(tick); } });
  return { redraw: () => w && draw(c, w, h, 0, performance.now() / 1000) };
}

/* 她衣服上那隻像素貓：13×11，剛好 120 個像素 */
export const CAT = ['NN.........NN', 'NPN.......NPN', 'NPPN.....NPPN', 'NPPINNNNNIPPN', 'NPIIWWWWWIIPN', 'NIIWWWWWWWIIN', 'NIWNNWWWNNWIN', 'NIWWNWNWNWWIN', 'NLWWWNNNWWWLN', 'NLIWWWWWWWILN', '.NNNNNNNNNNN.'];

/* 點一下，噴幾顆像素 */
export function burst(x, y, n = 9, colors = HUES) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const s = 5 + Math.floor(Math.random() * 3) * 4, a = Math.random() * 6.3, d = 40 + Math.random() * 70, p = el('i', { className: 'spark' });
    p.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;background:${colors[i % colors.length]}`; document.body.append(p);
    p.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 30}px)`, opacity: 1, offset: 0.6 }, { transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 26}px)`, opacity: 0 }], { duration: 520 + Math.random() * 300, easing: 'steps(9)' }).onfinish = () => p.remove();
  }
}
