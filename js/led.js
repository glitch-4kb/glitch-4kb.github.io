/* 房間裡那面 LED 牆：低解析畫面放大成一顆顆燈。牆上住著她衣服上的像素貓，會眨眼、看游標，下面是下一場直播的倒數。 */
import { loop, CAT, HUES } from './fx.js';
const COLS = 132, K = 3;
const MOUTH = [[6, 7], [5, 8], [6, 8], [7, 8]], FACE = {
  idle: [[3, 5], [4, 5], [3, 6], [4, 6], [8, 5], [9, 5], [8, 6], [9, 6]], blink: [[3, 6], [4, 6], [8, 6], [9, 6]], smug: [[3, 6], [4, 6], [4, 7], [8, 6], [9, 6], [8, 7]],   // 大隻的照背後那隻睜眼；被摸就變成胸前那隻的表情
};
/* 5×7 點陣字：每個字母代表一列五顆燈 */
const GLYPH = {
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12], L: [16, 16, 16, 16, 16, 16, 31], I: [14, 4, 4, 4, 4, 4, 14], V: [17, 17, 17, 17, 17, 10, 4], E: [31, 16, 16, 30, 16, 16, 31],
};
export function ledWall(canvas, spot) {
  let mid = 0.7, rows = 77, low, lc, img, mask, wide = true, noise, drops = [], text = '';
  let mood = 'idle', until = 0, nextBlink = 2, hop = 0, gx = 0, gy = 0, tx = 0, ty = 0, tear = 0, nextTear = 3; const rings = [];
  const size = (w, h, k) => {
    rows = Math.max(20, Math.round(COLS * h / w)); wide = innerWidth > innerHeight || innerWidth > 1000; mid = spot?.() ?? 0.7;
    low = Object.assign(document.createElement('canvas'), { width: COLS, height: rows }); lc = low.getContext('2d'); img = lc.createImageData(COLS, rows);
    noise = Float32Array.from({ length: COLS * rows }, () => Math.random());
    drops = Array.from({ length: 30 }, () => ({ x: Math.random() * COLS, y: Math.random() * rows, s: 1 + Math.floor(Math.random() * 3), v: 2 + Math.random() * 6, c: HUES[Math.floor(Math.random() * 4)] }));
    mask = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) }); const m = mask.getContext('2d'), cw = mask.width / COLS, ch = mask.height / rows, g = Math.max(1, cw * 0.26);
    m.fillStyle = '#0c0630a8'; for (let x = 0; x <= COLS; x++) m.fillRect(Math.round(x * cw - g / 2), 0, Math.ceil(g), mask.height); for (let y = 0; y <= rows; y++) m.fillRect(0, Math.round(y * ch - g / 2), mask.width, Math.ceil(g));
  };
  const word = (s, x, y, color) => { lc.fillStyle = color; for (const c of s) { if (c === ':') { lc.fillRect(x + 1, y + 2, 1, 1); lc.fillRect(x + 1, y + 4, 1, 1); x += 3; continue; } const g = GLYPH[c]; if (g) g.forEach((r, j) => { for (let i = 0; i < 5; i++) if (r >> (4 - i) & 1) lc.fillRect(x + i, y + j, 1, 1); }); x += c === ' ' ? 3 : 6; } };
  const wideOf = (s) => [...s].reduce((n, c) => n + (c === ':' || c === ' ' ? 3 : 6), -1);
  const draw = (c, w, h, dt, t) => {
    if (!img) return; const d = img.data;
    for (const r of rings) r.a += dt; while (rings[0]?.a > 1.6) rings.shift();
    for (let y = 0, n = 0; y < rows; y++) for (let x = 0; x < COLS; x++, n++) {
      let b = 0.30 + 0.10 * Math.sin(x * 0.055 + t * 0.5) * Math.sin(y * 0.09 - t * 0.33) + noise[n] * 0.07, hot = 0;
      for (const r of rings) { const q = Math.abs(Math.hypot(x - r.x, y - r.y) - r.a * 46); if (q < 3.4) hot += (1 - q / 3.4) * (1 - r.a / 1.6) * r.p; }
      const m = Math.min(1, Math.max(0, x / COLS + 0.16 * Math.sin(y * 0.05 + t * 0.22))), i = n * 4;
      d[i] = (118 - 78 * m) * b + hot * 150; d[i + 1] = (62 + 72 * m) * b + hot * 210; d[i + 2] = (232 - 14 * m) * b + hot * 230; d[i + 3] = 255;
    }
    lc.putImageData(img, 0, 0);
    for (const p of drops) { p.y -= p.v * dt; if (p.y < -4) { p.y = rows + 2; p.x = Math.random() * COLS; } lc.globalAlpha = 0.22 + 0.2 * Math.sin(t * 1.3 + p.x); lc.fillStyle = p.c; lc.fillRect(p.x | 0, p.y | 0, p.s, p.s); } lc.globalAlpha = 1;
    if (wide) {
      if (t > nextBlink) { nextBlink = t + (Math.random() < 0.25 ? 0.32 : 2.4 + Math.random() * 3); if (t > until) { mood = 'blink'; until = t + 0.13; } }
      if (t > until) mood = 'idle'; gx += (tx - gx) * Math.min(1, dt * 9); gy += (ty - gy) * Math.min(1, dt * 9); hop = Math.max(0, hop - dt * 2.2);
      const cx = Math.round(COLS * mid - 6.5 * K), cy = Math.round(rows * 0.45 - 5.5 * K + Math.sin(t * 1.6) * 1.2 - Math.abs(Math.sin(hop * 9)) * hop * 7);
      const put = (x, y, color, ox = 0, oy = 0) => { lc.fillStyle = color; lc.fillRect(cx + x * K + ox, cy + y * K + oy, K, K); };
      CAT.forEach((row, y) => [...row].forEach((q, x) => { if (q === '.') return; const face = y > 4 && y < 9 && x > 1 && x < 11; put(x, y, q === 'N' && !face ? '#8ff6ea' : q === 'P' ? '#f57fd0' : '#2a1a78'); }));
      const ox = Math.round(gx * 2.4), oy = Math.round(gy * 1.8); for (const [x, y] of [...FACE[mood], ...MOUTH]) put(x, y, '#eafffb', ox, oy);
      for (const x of [1.6, 10.4]) { lc.globalAlpha = 0.85; lc.fillStyle = '#f57fd0'; lc.fillRect(Math.round(cx + x * K) + ox, cy + 8 * K + 1 + oy, K, 2); lc.globalAlpha = 1; }
      if (text) word(text, Math.round(COLS * mid - wideOf(text) / 2), Math.min(rows - 10, cy + 11 * K + 5), '#ffd166');
    }
    c.imageSmoothingEnabled = false; c.drawImage(low, 0, 0, w, h);
    if (t > nextTear) { tear = 0.16; nextTear = t + 3.5 + Math.random() * 5; }                        // 偶爾錯位一下
    if (tear > 0) { tear -= dt; for (let i = 0; i < 4; i++) { const y = Math.random() * rows | 0, n = 1 + Math.random() * 4 | 0, o = (Math.random() - 0.5) * 9; c.drawImage(low, 0, y, COLS, n, o / COLS * w, y / rows * h, w, n / rows * h); } }
    c.drawImage(mask, 0, 0, w, h);
  };
  const run = loop(canvas, { fps: 30, size, draw });
  const cell = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * COLS, (e.clientY - r.top) / r.height * rows]; }; let moved = 0;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || scrollY > innerHeight) return; const [x, y] = cell(e); tx = Math.max(-1, Math.min(1, (x - COLS * mid) / 40)); ty = Math.max(-1, Math.min(1, (y - rows * 0.45) / 26)); if (x > 0 && x < COLS && y > 0 && y < rows && performance.now() - moved > 260) { moved = performance.now(); rings.push({ x, y, a: 0, p: 0.22 }); } }, { passive: true });
  return {
    ring(e) { const [x, y] = cell(e); rings.push({ x, y, a: 0, p: 0.8 }); if (Math.hypot(x - COLS * mid, y - rows * 0.45) < 24) { mood = 'smug'; until = performance.now() / 1000 + 1.6; hop = 1; } },
    cheer() { hop = 1; mood = 'smug'; until = performance.now() / 1000 + 1.4; rings.push({ x: COLS * mid, y: rows * 0.45, a: 0, p: 0.7 }); },
    clock(s) { if (s !== text) { text = s; } }, redraw: run.redraw,
  };
}
