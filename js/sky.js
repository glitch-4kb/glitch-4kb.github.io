/* 黑洞先生那區的碎片，和頁尾夜空裡的像素貓 */
import { $, loop, watch, CAT, HUES, rand, calm } from './fx.js';

/* 她已經忘掉的事，自己慢慢飄到他那裡。他不去挖。 */
export function forgotten(canvas, target, text) {
  const WORDS = ['早餐吃什麼', '剛剛那題', '密碼', '要買的東西', '第三個步驟', '8 × 7', '鑰匙放哪', '昨天的夢', '下一句台詞', '倒垃圾']; let list = [], n = 0;
  const spawn = (w, h, any) => ({ word: n++ % 3 === 0 ? WORDS[(n / 3 | 0) % WORDS.length] : '', x: w * (any ? 0.3 + Math.random() * 0.74 : 0.62 + Math.random() * 0.44), y: any ? h * Math.random() : (Math.random() < 0.5 ? -20 : h * (0.1 + Math.random() * 0.8)), s: 4 + (Math.random() * 3 | 0) * 4, a: any ? Math.random() * 7 : 0, p: Math.random() * 6.3, c: HUES[Math.random() * 3 | 0] });
  loop(canvas, {
    fps: 40, size: (w, h) => { n = 0; list = Array.from({ length: w > 700 ? 78 : 40 }, () => spawn(w, h, true)); },
    draw(c, w, h, dt, t) {
      c.clearRect(0, 0, w, h); const box = canvas.getBoundingClientRect(), g = target.getBoundingClientRect(), X = g.left - box.left + g.width * 0.52, Y = g.top - box.top + g.height * 0.42, T = text.getBoundingClientRect(), tx = T.left - box.left, ty = T.top - box.top; c.textAlign = 'center'; c.font = '700 20px "Noto Sans TC",sans-serif';
      for (const p of list) {
        p.a += dt; if (p.a < 0) continue; const dx = X - p.x, dy = Y - p.y, d = Math.hypot(dx, dy), v = 20 + 5600 / (d + 70); p.x += (dx / d * v + Math.sin(t * 0.7 + p.p) * 9) * dt; p.y += (dy / d * v + Math.cos(t * 0.6 + p.p) * 9) * dt;
        const near = Math.min(1, d / 170), gap = Math.max(tx - p.x, p.x - tx - T.width, ty - p.y, p.y - ty - T.height), alpha = Math.min(1, p.a / 1.8) * near * Math.min(1, Math.max(0.06, gap / 70));   // 經過文字時變淡，不擋字
        if (d < 26) { Object.assign(p, spawn(w, h, false)); continue; }
        c.globalAlpha = alpha * (p.word ? 0.8 : 0.95); const grey = Math.min(1, p.a / 9);                              // 越久越灰：先忘掉，才輪到他收
        if (p.word) { c.fillStyle = grey > 0.6 ? '#8d86ad' : '#d9d2f5'; c.save(); c.translate(p.x, p.y); c.scale(near, near); c.fillText(p.word, 0, 0); c.restore(); } else { c.fillStyle = grey > 0.7 ? '#6f678f' : p.c; const s = p.s * near; c.fillRect(p.x | 0, p.y | 0, s, s); }
      } c.globalAlpha = 1;
    },
  });
}

/* 一個像素是一個她記得的人；前 120 個剛好排成她衣服上那隻貓，再多的散在旁邊。閃的那格是下一個人的。 */
export function memoryCat(canvas, people, spot) {
  const cells = CAT.flatMap((row, y) => [...row].flatMap((q, x) => q === '.' ? [] : [{ x, y, q }])), r = rand(805); let list = [], k = 0, ox = 0, oy = 0, born = 0, seen = calm, mx = -1, my = -1, W = 0, H = 0;
  const TONE = { N: '#f3efff', P: '#f57fd0', W: '#8d7be8', I: '#8fd9ec', L: '#c79bf0' }, NEXT = [14.2, 9.2];
  const extra = Array.from({ length: Math.max(0, people - cells.length) }, () => { const a = r() * 6.3, d = 8.6 + r() * 5; return { x: 6 + Math.cos(a) * d * 1.15, y: 5 + Math.sin(a) * d * 0.75, q: 'I', tiny: true }; });
  watch(canvas, (on) => { if (on && !seen) { seen = true; born = 0; } }, '-20% 0px');
  addEventListener('pointermove', (e) => { const b = canvas.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; }, { passive: true });
  return loop(canvas, {
    fps: 40,
    size(w, h) { W = w; H = h; const s = spot(w, h); k = s.k; ox = s.x - 6.5 * k; oy = s.y - 5.5 * k; list = [...cells.slice(0, people), ...extra].map((c, i) => ({ ...c, i, sx: r() * w, sy: r() * h * 0.7, p: r() * 6.3, d: r() * 0.9 })); },
    draw(c, w, h, dt, t) {
      c.clearRect(0, 0, w, h); if (seen) born += dt; const ease = (u) => 1 - (1 - u) ** 3; let near = null, best = k * 1.1;
      for (const p of list) {
        const u = calm ? 1 : ease(Math.min(1, Math.max(0, (born - p.d) / 1.7))), bob = Math.sin(t * 0.8 + p.x * 0.35) * 2.2, x = p.sx + (ox + p.x * k - p.sx) * u, y = p.sy + (oy + p.y * k + bob - p.sy) * u, s = p.tiny ? k * 0.4 : 3 + (k * 0.86 - 3) * u;
        p.X = x + s / 2; p.Y = y + s / 2; const d = Math.hypot(mx - p.X, my - p.Y); if (u > 0.98 && d < best) { best = d; near = p; }
        c.globalAlpha = 0.87 + 0.13 * Math.sin(t * 1.7 + p.p); c.fillStyle = TONE[p.q]; c.fillRect(x, y, s, s);
      }
      const x = ox + NEXT[0] * k, y = oy + NEXT[1] * k, on = calm ? 1 : Math.min(1, Math.max(0, born - 2)); c.globalAlpha = on * (0.45 + 0.55 * Math.abs(Math.sin(t * 2.4))); c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.strokeRect(x, y, k * 1.3, k * 1.3); c.fillStyle = '#ffd166'; c.font = `900 ${Math.round(k * 0.86)}px "Noto Sans TC",sans-serif`; c.textAlign = 'center'; c.fillText('你', x + k * 0.65, y + k * 0.97);
      if (near) { c.globalAlpha = 1; c.fillStyle = '#fff'; c.fillRect(near.X - k * 0.56, near.Y - k * 0.56, k * 1.12, k * 1.12); const s = `記憶體 ${near.i + 1} 號`; c.font = '900 16px "Noto Sans TC",sans-serif'; const tw = c.measureText(s).width + 22, bx = Math.max(6, Math.min(w - tw - 6, near.X - tw / 2)), by = near.Y - k * 0.7 - 38; c.fillRect(bx, by, tw, 30); c.fillStyle = '#3a2391'; c.textAlign = 'left'; c.fillText(s, bx + 11, by + 21); }
      c.globalAlpha = 1;
    },
  });
}
