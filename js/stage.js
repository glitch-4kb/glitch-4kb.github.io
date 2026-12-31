/* 歌曲舞台：她跟著《格莉奇 4KB》唱，歌詞逐字亮，手勢照歌詞排，台下一支螢光棒是一個她記得的人。
   嘴型和燈光照 song.json 裡先算好的人聲、鼓點走，不把聲音接進 Web Audio（iOS 接了會沒聲音）。 */
import { $, el, loop, watch, calm, rand } from './fx.js';
import { mountPet, petUrl } from './glitch-closet.js';

const AUDIO = 'https://yazelin.github.io/glitch-music/audio/glitch-4kb.mp3';
/* 歌詞 → 動作；冒號開頭是表情 */
const ACT = [[/請多指教|再來找我|叫我一遍/, 'wave'], [/四KB|很簡單/, 'point'], [/一晃|^記憶體，|像素塊/, 'peace'], [/發亮|充滿電|支持/, 'cheer'], [/很帥/, 'cool'], [/慌張|怪獸/, 'panic'], [/讀取中|很聰明/, 'think'], [/等我一下/, 'wait'], [/打結/, 'head'], [/回答你|對你說/, 'ganba'],
  [/心裡|硬碟|記得你/, 'pray'], [/暫存檔|手心裡/, 'hold'], [/離去|忘記你|忘了名字/, ':worry'], [/逼——嗶|掉線/, ':star'], [/Feature/, 'point'], [/發呆/, ':blank'], [/想睡/, ':sleepy'], [/答錯/, 'tehe'], [/人類/, 'cheeks'], [/斷線/, ':dizzy'], [/害羞/, ':shy'], [/在這裡/, ':surprise'], [/修好/, 'clap'], [/霓虹/, 'cool'], [/很吵/, ':huff']];
const BEAT = 60 / 130;

export async function songStage({ people = 120, onStart, light }) {
  const box = $('song'), set = box.querySelector('.gigset'), host = $('singer'), now = $('now'), soon = $('soon'), seek = $('seek'), btn = $('disc'), pill = $('pill');
  const data = await fetch('js/song.json').then((r) => r.json()), L = data.lines, song = new Audio(); song.preload = 'none'; song.src = AUDIO;
  let singer = null, pet = null, at = -1, spans = [], k = 0, inView = false, dragging = false;
  const mm = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, dur = () => (Number.isFinite(song.duration) && song.duration) || data.dur;

  const mount = () => {
    if (pet || light) return;
    pet = mountPet(host, petUrl({ outfit: '', cos: '', view: 'full' }), { onLost: () => { pet = singer = null; host.classList.remove('ready'); } });
    pet.ready.then((p) => { singer = p; host.classList.add('ready'); if (!song.paused) p.lab.live.talk(true); }).catch((e) => { pet = null; console.warn(e.message); });
  };
  watch(box, (on) => { if (on) mount(); pet?.rest(!on); }, '-2px 0px');
  watch(box, (on) => { inView = on; pill.hidden = on || song.paused; }, '-25% 0px');

  function line(i) {                                               // 換句：重排字、換動作、換鏡頭
    at = i; const l = L[i]; spans = [];
    now.replaceChildren(); now.classList.remove('in'); void now.offsetWidth; now.classList.add('in');
    if (!l) { soon.textContent = ''; return; }
    now.style.setProperty('--n', [...l.t].reduce((n, c) => n + (c.charCodeAt(0) < 256 ? 0.62 : 1), 0).toFixed(1)); now.classList.toggle('talk', !!l.q);
    spans = [...l.t].map((c) => el('span', { textContent: c })); now.append(el('b', { textContent: l.t, ariaHidden: 'true' }), el('span', { className: 'top' }, ...spans));
    soon.textContent = L[i + 1]?.t ?? '';
    const sec = Math.max(1, l.k.at(-1) - l.k[0]), a = ACT.find(([r]) => r.test(l.t))?.[1]; box.dataset.cam = l.q ? 3 : /^記憶體，|^暫存檔/.test(l.t) ? 2 : /逼——嗶|Feature/.test(l.t) ? 1 : i % 3;
    if (a && singer) a[0] === ':' ? singer.lab.live.face(a.slice(1), sec) : singer.lab.pose(a, sec);
  }
  function step(t) {
    const i = L.findLastIndex((l) => t >= l.k[0] - 0.12); if (i !== at) line(i);
    const l = L[i]; if (l) for (let n = 0; n < spans.length; n++) spans[n].classList.toggle('on', t >= l.k[n]);
    const f = Math.floor(t * data.fps), v = +data.voice[f] || 0; k += ((+data.kick[f] || 0) / 9 - k) * 0.4;
    singer?.lab.live.setLevel(v / 9); set.style.setProperty('--k', k.toFixed(2)); set.style.setProperty('--v', (v / 9).toFixed(2));
    if (!dragging) { seek.value = t; seek.style.setProperty('--p', t / dur()); } $('clock').textContent = `${mm(t)} / ${mm(dur())}`;
  }
  let raf = 0; const run = () => { raf = requestAnimationFrame(run); step(song.currentTime); };
  song.onplay = () => { box.classList.add('on'); btn.setAttribute('aria-pressed', 'true'); btn.setAttribute('aria-label', '暫停'); singer?.lab.live.talk(true); cancelAnimationFrame(raf); run(); pill.hidden = inView; };
  song.onpause = () => { box.classList.remove('on'); btn.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-label', '播放《格莉奇 4KB》'); cancelAnimationFrame(raf); singer?.lab.live.talk(false); singer?.lab.live.setLevel(0); singer?.lab.pose(null); set.style.setProperty('--k', 0); pill.hidden = true; };
  song.onended = () => { song.currentTime = 0; line(-1); rest(); singer?.lab.MOVES['打招呼']?.(); };
  song.onerror = () => { soon.textContent = '歌現在載不到，等一下再試，或直接看 MV。'; };
  const rest = () => { now.replaceChildren(el('b', { textContent: '記憶體，記憶體', ariaHidden: 'true' }), el('span', { className: 'top', textContent: '記憶體，記憶體' })); now.style.setProperty('--n', 7); soon.textContent = '把你放在心裡'; };
  const toggle = () => { if (song.paused) { onStart?.(); mount(); song.play().catch(() => song.onerror()); } else song.pause(); };
  btn.onclick = toggle; pill.onclick = () => song.pause();
  seek.max = data.dur; seek.oninput = () => { dragging = true; seek.style.setProperty('--p', seek.value / dur()); }; seek.onchange = () => { song.currentTime = +seek.value; dragging = false; step(+seek.value); };
  rest(); $('clock').textContent = `0:00 / ${mm(data.dur)}`;

  /* 台下 */
  const r = rand(4096); let sticks = [], glow = {}, heads = [], hype = 0;
  const lamp = (color) => { const g = Object.assign(document.createElement('canvas'), { width: 56, height: 120 }), c = g.getContext('2d'); c.shadowColor = color; c.shadowBlur = 16; c.fillStyle = color; c.fillRect(22, 20, 12, 62); c.shadowBlur = 0; c.fillStyle = '#ffffffd0'; c.fillRect(26, 24, 4, 54); c.fillStyle = '#120a33'; c.fillRect(23, 84, 10, 20); return g; };
  for (const c of ['#6ff0e2', '#f57fd0', '#a98bff', '#ffd166']) glow[c] = lamp(c);
  loop($('crowd'), {
    fps: 40,
    size(w, h) {
      const q = Math.min(1, Math.max(0.55, w / 1300)), colors = Object.keys(glow), n = Math.min(people, 260);
      sticks = Array.from({ length: n }, (_, i) => { const row = i % 4; return { x: (r() * 1.04 - 0.02) * w, y: h * (0.40 + row * 0.15) + r() * 16, s: (0.52 + row * 0.16) * q, p: r() * 6.3, c: colors[Math.floor(r() * 3.25)], row }; }).sort((a, b) => a.row - b.row);
      heads = [0, 1, 2].map((row) => Array.from({ length: Math.ceil(w / (46 + row * 18)) + 2 }, (_, i) => ({ x: (i + r() * 0.7 - 0.8) * (46 + row * 18) * (q * 0.4 + 0.6), y: h * (0.68 + row * 0.13) + r() * 12, r: (16 + row * 6) * q, k: r() })));
    },
    draw(c, w, h, dt, t) {
      c.clearRect(0, 0, w, h); const on = !song.paused, T = on ? song.currentTime : t * 0.35, sw = on ? 0.42 : 0.12; hype = Math.max(0, hype - dt * 0.9);
      for (let row = 0; row < 4; row++) {
        for (const s of sticks) { if (s.row !== row) continue; const a = Math.sin(T * Math.PI / BEAT / 2 + s.p * 0.22 + s.x * 0.004) * (sw + hype * 0.3), y = s.y - (on ? Math.abs(Math.sin(T * Math.PI / BEAT)) * 7 : 0) - hype * 26 * Math.abs(Math.sin(t * 9 + s.p)); c.save(); c.translate(s.x, y + 60 * s.s); c.rotate(a); c.scale(s.s, s.s); c.globalAlpha = on ? 1 : 0.72; c.drawImage(glow[s.c], -28, -104); c.restore(); }
        if (row && heads[row - 1]) { c.globalAlpha = 1; c.fillStyle = ['#1c1149', '#150c3a', '#0f082b'][row - 1]; c.beginPath(); for (const b of heads[row - 1]) { const u = b.r, bob = on ? Math.abs(Math.sin(T * Math.PI / BEAT + b.k)) * 4 : 0, y = b.y - bob; c.moveTo(b.x + u, y); c.ellipse(b.x, y, u, u * 1.14, 0, 0, 6.3); c.roundRect(b.x - u * 1.9, y + u * 1.25, u * 3.8, h, u); c.rect(b.x - u * 0.42, y + u * 0.8, u * 0.84, u);
          if (b.k < 0.3) for (const s of [-1, 1]) { c.moveTo(b.x + s * u * 0.52, y - u * 0.9); c.lineTo(b.x + s * u * 0.75, y - u * 1.55); c.lineTo(b.x + s * u * 1.2, y - u * 2.15); c.lineTo(b.x + s * u * 1.3, y - u * 1.5); c.lineTo(b.x + s * u * 0.86, y - u * 0.7); c.closePath(); } else if (b.k > 0.72) { c.moveTo(b.x + u * 1.3, y - u * 0.3); c.arc(b.x + u * (b.k > 0.86 ? 0.95 : -0.95), y - u * 0.5, u * 0.42, 0, 6.3); } } c.fill('nonzero'); }
      }
      c.globalAlpha = 1;
    },
  });
  set.addEventListener('pointerdown', () => { hype = 1; if (song.paused) singer?.lab.MOVES['打招呼']?.(); });
  return { stop: () => song.pause(), song, line, step, get singer() { return singer; } };
}
