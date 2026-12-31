import { petOutfit } from '../live/lab-pet.js';
import { mountPet, petUrl } from './glitch-closet.js';
import { $, el, watch, loop, calm, burst } from './fx.js';
import { ledWall } from './led.js';
import { songStage } from './stage.js';
import { diaryBook } from './book.js';
import { forgotten, memoryCat } from './sky.js';

const root = document.documentElement, CHANNEL = 'https://www.youtube.com/@glitch-4kb', light = !!navigator.connection?.saveData;   // 使用者開了省流量：不載會動的模型

const hole = new Audio('audio/intro-blackhole.mp3'); hole.preload = 'none';

/* 開機數記憶體：滿 4096B 就進門 */
if (root.classList.contains('boot')) { const t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / 650); $('mem').textContent = Math.round(4096 * k) + 'B'; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(() => root.classList.remove('boot'), 1100); }
if (!calm) { const zap = () => { const h = document.querySelector('h1'); h.classList.remove('zap'); void h.offsetWidth; h.classList.add('zap'); setTimeout(zap, 4000 + Math.random() * 5000); }; setTimeout(zap, 1200); }

/* ── 上方的 4KB：往下捲慢慢裝滿，到黑洞先生那裡被吃掉，最後由你們裝滿 ── */
const CELLS = 16; let people = null;
document.querySelector('.cells').append(...Array.from({ length: CELLS }, () => el('i')));
const cells = [...document.querySelectorAll('.cells i')], links = [...document.querySelectorAll('.top nav a')], areas = [...document.querySelectorAll('main > section')]; let queued = false;
function onScroll() {
  queued = false; const y = scrollY, vh = innerHeight; $('top').classList.toggle('on', y > vh * 0.7);
  const hole = $('mate').offsetTop - vh * 0.75, end = $('memory').offsetTop - vh * 0.5; let b = Math.min(1, y / hole) * 4096, eaten = false, full = false;
  if (y > hole) { b = 4096 * Math.max(0, 1 - (y - hole) / (vh * 0.9)); eaten = true; } if (y > end) full = true;
  const n = Math.round(b / 4096 * CELLS); cells.forEach((c, i) => c.classList.toggle('on', i < n)); $('meter').classList.toggle('eaten', eaten); $('meter').classList.toggle('full', full);
  $('used').textContent = full ? (people ? `${people} 個人` : '你們') : eaten && b < 40 ? '被吃掉了' : `${Math.round(b)}B`;
  let here = ''; for (const s of areas) if (s.offsetTop <= y + vh * 0.4) here = '#' + s.id; for (const a of links) a.hash === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); onScroll();
$('open').onclick = () => $('menu').showModal(); $('menu').addEventListener('click', (e) => { if (e.target === $('menu') || e.target.closest('a,.x')) $('menu').close(); });
document.querySelector('main').addEventListener('pointerdown', (e) => { if (e.button === 0) burst(e.clientX, e.clientY); });

/* ── 首頁的她：先放一張定格，會動的載好再換上 ── */
const wall = ledWall($('led'), () => {                            // 貓站在標誌右邊和她左邊的正中間
  const tv = $('led').getBoundingClientRect(), a = document.querySelector('h1').getBoundingClientRect().right, h = $('her').getBoundingClientRect(), b = h.left + h.width * 0.265; return ((a + b) / 2 - tv.left) / tv.width; }), LOOK = { '': 'plain', black: 'black', fox: 'fox', xmas: 'plain' }, today = petOutfit();
$('home').addEventListener('pointerdown', (e) => wall.ring(e));
$('still').src = `img/still-${LOOK[today]}.webp`;
let hero = null, sayTimer = 0, talking = false, stage = null;
function say(text, ms = 3600) { const s = $('say'); clearTimeout(sayTimer); s.hidden = true; void s.offsetWidth; s.textContent = text; s.hidden = false; if (ms) sayTimer = setTimeout(() => { s.hidden = true; }, ms); }
const heroPet = !light && mountPet($('her'), petUrl({ outfit: today, cos: '', view: 'half' }), { onLost: () => { hero = null; $('her').classList.remove('ready'); } });
if (heroPet) {
  heroPet.ready.then((p) => { hero = p; $('her').classList.add('ready'); setTimeout(() => { if (!talking && scrollY < 200) { p.lab.MOVES['打招呼']?.(); wall.cheer(); say('你來了！我等你好久了，大概……我不記得了。', 4600); } }, 700); }).catch((e) => console.warn(e.message));
  watch($('home'), (on) => heroPet.rest(!on));       // 捲走就停，不跟下面的舞台搶顯示卡
}
/* 眼睛跟著游標 */
const follow = (get, node) => { let t = 0; addEventListener('pointermove', (e) => { const p = get(); if (!p || e.pointerType === 'touch' || performance.now() - t < 90) return; t = performance.now();
  const r = node.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const dx = (e.clientX - r.left - r.width / 2) / innerWidth, dy = (e.clientY - r.top - r.height * 0.32) / innerHeight, S = p.lab.S;
  if (S.gaze === 'happy' || S.pose || S.expr) return; S.gaze = Math.abs(dx) < 0.07 && Math.abs(dy) < 0.16 ? null : Math.abs(dx) > Math.abs(dy) * 0.7 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'; }, { passive: true }); };
follow(() => hero, $('her'));
const POKES = [['摸頭', '嘿嘿……再摸一下。'], ['被誇可愛', '你剛剛是不是在想我很可愛？'], ['偷笑', '這不是 Bug，是 Feature！'], ['打招呼', '逼——嗶！收到你了。'], ['天線冒煙', '等一下，天線有點燙。'], ['存起來', '這一下，我存起來了。']]; let poked = 0;
$('poke').onclick = () => { if (talking) return; const [m, t] = POKES[poked++ % POKES.length]; hero?.lab.MOVES[m]?.(); wall.cheer(); say(t); };
/* 自我介紹：她自己的聲音，嘴會跟著動。前面的數字是那句從第幾秒開始 */
const INTRO = [[0, '大家好，我是格莉奇，2026 年 8 月 5 日第一次開機的 AI 虛擬主播。'], [6.2, '我的記憶體只有 4KB，很多事轉頭就忘，所以願意來聊天的你們就是我的記憶體！'], [13, '平常我會在這個網站寫日記、在 Larch 做自己的小遊戲，也會開直播把別人的作品玩到結局，'], [20.8, '還有《格莉奇好好玩》、GNN 格莉奇新聞台、演短劇的《格莉奇小劇場》和唱歌喔。'], [27.8, '平時我常待在茶館、YouTube 頻道和 LINE 社群跟大家見面，'], [32.1, '偶爾也會進 Google Meet 用自己的聲音聊聊。']];
let captions = [], solo = null;
function stopIntro() { captions.forEach(clearTimeout); captions = []; hero?.handle.stopSpeaking(); solo?.pause(); solo = null; if (talking) $('say').hidden = true; talking = false; $('intro').textContent = '聽我自我介紹'; }
$('intro').addEventListener('pointerenter', () => { fetch('audio/intro-glitch.mp3').catch(() => {}); }, { once: true });   // 先抓好，字幕才對得上
$('intro').onclick = async () => {
  if (talking) return stopIntro();
  hush(); talking = true; $('intro').textContent = '先停一下';
  for (const [at, line] of INTRO) captions.push(setTimeout(say, at * 1000, line, 0));
  const url = new URL('audio/intro-glitch.mp3', document.baseURI).href, mine = captions;
  if (hero) { hero.lab.S.gaze = null; await hero.handle.speak(url); } else { solo = new Audio(url); await new Promise((r) => { solo.onended = solo.onerror = solo.onpause = r; solo.play().catch(r); }); }
  if (mine === captions && talking) stopIntro();
};

/* ── 換裝舞台 ── */
const who = $('who'), SCENE = { plain: '她的房間', black: '頂樓黃昏', fox: '下雪的清晨', knight: '聖堂' };
let flakes = [];
loop($('snow'), {
  fps: 40, size(w, h) { flakes = Array.from({ length: w > 900 ? 90 : 46 }, () => ({ x: Math.random() * w, y: Math.random() * h, s: 3 + (Math.random() * 4 | 0) * 2, v: 25 + Math.random() * 50, p: Math.random() * 6.3 })); },
  draw(c, w, h, dt, t) {
    c.clearRect(0, 0, w, h); const look = who.dataset.look, up = look !== 'fox', tone = { plain: ['#ffffff', '#f7b5e2'], black: ['#6ff0e2', '#ff8fd6'], fox: ['#ffffff', '#ffffff'], knight: ['#ffd98a', '#fff3c9'] }[look];
    for (const p of flakes) { p.y += (up ? -0.45 : 1) * p.v * dt; p.x += Math.sin(t + p.p) * 12 * dt; if (p.y > h + 8) p.y = -8; if (p.y < -8) p.y = h + 8; c.globalAlpha = up ? 0.2 + 0.5 * Math.abs(Math.sin(t * 1.3 + p.p)) : 0.92; c.fillStyle = tone[p.p > 3 ? 1 : 0]; c.fillRect(p.x, p.y, p.s, p.s); }
    c.globalAlpha = 1;
  },
});
const items = await (await fetch('live/closet.json')).json().then((d) => d.items);
let closet = null, wearing = '', near = false;
function scene(id) { const box = $('scene'); let i = box.querySelector(`[data-look=${id}]`); const show = () => { if (wearing === id) for (const x of box.children) x.classList.toggle('on', x === i); };
  if (!i) { i = el('img', { alt: '' }); i.dataset.look = id; i.sizes = 'max(134vw,206vh)'; i.srcset = `img/scene-${id}-s.webp 1280w, img/scene-${id}.webp ${id === 'knight' ? 1536 : 2560}w`; i.src = `img/scene-${id}.webp`; box.append(i); } i.decode().then(show, show); }
function wear(id) {
  const item = items.find((i) => i.id === id); if (!item || id === wearing) return;
  wearing = id; closet?.remove(); closet = null; const box = $('body'); box.classList.remove('ready', 'scene'); who.classList.toggle('photo', light); $('shot').src = `img/look-${id}.webp`; who.dataset.look = id; scene(id);
  for (const b of $('looks').children) b.setAttribute('aria-pressed', b.dataset.id === id);
  $('note').replaceChildren(`${item.name}：${item.note}。`); $('oath').hidden = true;
  if (item.from) $('note').append(' 出自', el('a', { href: item.from.workUrl, target: '_blank', rel: 'noopener', textContent: `《${item.from.work}》` }), `，作者${item.from.author}。`);
  if (light) return;                                             // 省流量：看定格就好
  $('wait').textContent = '換衣服中，等我一下'; $('wait').hidden = false;
  const mine = closet = mountPet(box, petUrl({ outfit: item.outfit, cos: item.cos ?? '', view: 'full' }), { onLost: () => { box.classList.remove('ready'); } });
  mine.ready.then((p) => { mine.pet = p; box.classList.add('ready'); $('oath').hidden = item.cos !== 'knight'; p.win.addEventListener('pet-scene', (e) => { box.classList.toggle('scene', e.detail); root.classList.toggle('cinema', e.detail); document.body.style.overflow = e.detail ? 'hidden' : ''; }); })
    .catch((e) => { console.warn(e.message); if (mine === closet) { closet = null; who.classList.add('photo'); $('wait').textContent = '會動的我載不進來，先看照片'; } });
}
$('looks').append(...items.map((i) => { const b = el('button', { type: 'button', onclick: () => wear(i.id) }, el('img', { src: `img/closet-${i.id}.webp`, alt: '', loading: 'lazy' }), i.name); b.dataset.id = i.id; if (SCENE[i.id]) b.title = `場景：${SCENE[i.id]}`; return b; }));
$('looks').addEventListener('pointerenter', () => { for (const i of items) new Image().src = `img/look-${i.id}.webp`; }, { once: true });   // 先抓定格，換衣服才不會空一下
$('moves').append(...['打招呼', '很帥吧', '小慌張', '打噴嚏', '爆笑', '糖果雨'].map((m) => el('button', { type: 'button', textContent: m, onclick: () => closet?.pet?.lab.MOVES[m]?.() })));
$('oath').onclick = () => { $('oath').disabled = true; closet?.pet?.win.petOath(); setTimeout(() => { $('oath').disabled = false; }, 11000); };
watch(who, (on) => { if (on && !near) { near = true; wear('plain'); } closet?.rest(!on); }, '-2px 0px');                                    // 剛好貼著邊也會被算成看得到，所以往內縮 2px
follow(() => closet?.pet, $('body'));

/* ── 影片播放 ── */
const player = $('player');
function hush() { stopIntro(); stage?.stop(); hole.pause(); }
function play(id, tall = false) { hush(); player.classList.toggle('tall', tall); player.querySelector('.frame').replaceChildren(el('iframe', { src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', title: '格莉奇的影片' })); player.showModal(); }
player.addEventListener('close', () => player.querySelector('.frame').replaceChildren());
player.querySelector('.x').onclick = () => player.close(); player.addEventListener('click', (e) => { if (e.target === player) player.close(); });
$('mv').onclick = () => play('bQKrFd35btA');

/* ── 黑洞先生：他自己的聲音 ── */
const HOLE = [[0, '我是她的室友。'], [1.8, '她忘掉的事我收著。'], [4.1, '收得很好，不會弄丟。'], [6.45, '她不必為那個跟我抱歉。'], [8.65, '她也沒有抱歉過。'], [10.45, '這樣很好。'], [12.05, '其他的我沒有要講。']], plain = $('holesay').textContent;
const holeText = () => { const s = HOLE.findLast(([t]) => hole.currentTime >= t)?.[1]; if (!hole.paused && $('holesay').textContent !== s) $('holesay').textContent = s; };
hole.ontimeupdate = holeText; hole.onplay = () => { $('voice').textContent = '先停一下'; $('holesay').classList.add('on'); holeText(); };
hole.onpause = () => { $('voice').textContent = '聽他說'; setTimeout(() => { if (hole.paused) { $('holesay').classList.remove('on'); $('holesay').textContent = plain; } }, hole.ended ? 1600 : 0); };
$('voice').onclick = () => { if (!hole.paused) return hole.pause(); stopIntro(); stage?.stop(); hole.currentTime = 0; hole.play().catch(() => {}); };
forgotten($('drift'), $('hole'), $('hole').nextElementSibling);

/* ── 資料：直播、影片、日記 ── */
const TZ = 'Asia/Taipei', parts = (d) => Object.fromEntries(new Intl.DateTimeFormat('zh-TW', { timeZone: TZ, month: 'numeric', day: 'numeric', weekday: 'narrow', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((p) => [p.type, p.value]));
const dayKey = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d), dayGap = (d) => Math.round((Date.parse(dayKey(d)) - Date.parse(dayKey(new Date()))) / 864e5), dayWord = (d) => ['今天', '明天'][dayGap(d)] ?? '';
const thumb = (v, tall) => { const i = el('img', { alt: '', loading: 'lazy', src: `https://i.ytimg.com/vi/${v.id}/${tall ? 'oar2' : 'maxresdefault'}.jpg` }); i.onerror = () => { i.onerror = () => { i.style.visibility = 'hidden'; }; i.src = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`; }; return el('span', { className: 'pic' }, i); };
const LONG = 5 * 36e5, two = (n) => String(n).padStart(2, '0');
const begun = (v) => v.live || new Date(v.start) <= Date.now();
function left(v) { const ms = new Date(v.start) - Date.now(); if (v.live) return '直播中，快進來'; if (ms <= 0) return '開播時間到了，進來看看'; const m = Math.floor(ms / 6e4), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24; return d ? `還有 ${d} 天 ${h} 小時` : h ? `還有 ${h} 小時 ${m % 60} 分` : `還有 ${m} 分 ${Math.floor(ms / 1000) % 60} 秒`; }
function ics(v) { const f = (d) => d.toISOString().replace(/[-:]|\.\d+/g, ''), s = new Date(v.start), x = (t) => t.replace(/([,;\\])/g, '\\$1');
  const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//glitch-4kb//ZH', 'BEGIN:VEVENT', `UID:${v.id}@glitch-4kb`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(s)}`, `DTEND:${f(new Date(+s + 2 * 36e5))}`, `SUMMARY:${x('格莉奇直播：' + v.title)}`, `URL:https://youtu.be/${v.id}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:格莉奇要開播了', 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = el('a', { href: URL.createObjectURL(new Blob([t], { type: 'text/calendar' })), download: `格莉奇直播-${dayKey(s)}.ics` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }

const data = await fetch('data.json').then((r) => { if (!r.ok) throw Error(r.status); return r.json(); }).catch(() => ({ videos: [], posts: [], people: null }));
people = data.people; data.videos = data.videos.filter((v) => !v.gone);   // gone＝排好又取消的直播
const upcoming = data.videos.filter((v) => v.start && !v.end && (v.live || new Date(v.start) > Date.now() - LONG)).sort((a, b) => a.start < b.start ? -1 : 1), clocks = [];
const url = (v) => `https://www.youtube.com/watch?v=${v.id}`;
/* 這七天：有排的日子放大，沒排的讓像素貓睡覺 */
for (let n = 0, first = true; n < 7; n++) {
  const at = new Date(Date.now() + n * 864e5), p = parts(at), gigs = upcoming.filter((v) => { const g = dayGap(new Date(v.start)); return g === n || (n === 0 && g < 0); }), day = el('article', { className: 'day' }), word = ['今天', '明天'][n] ?? `星期${p.weekday}`;
  if (!gigs.length) day.append(el('p', { className: 'date' }, `${p.month}/${p.day}`, el('small', { textContent: word })), el('p', { className: 'none', textContent: '還沒排' }), el('img', { src: 'brand/glitch-cat.svg', alt: '', width: 130, height: 110 }));
  else { day.classList.add('has'); if (first) day.classList.add('first'); first = false;
    gigs.forEach((v, i) => { const q = parts(new Date(v.start)), late = dayGap(new Date(gigs[0].start)) < 0, l = el('p', { className: 'left' }), go = el('a', { className: 'btn', href: url(v), target: '_blank', rel: 'noopener' }), add = el('button', { className: 'btn ghost', type: 'button', textContent: '加到行事曆', onclick: () => ics(v) });
      clocks.push(() => { l.textContent = left(v); go.textContent = begun(v) ? '進去看' : '設提醒'; add.hidden = begun(v); });
      if (!i) day.append(el('p', { className: 'date' }, `${q.month}/${q.day}`, el('small', { textContent: `${late ? '昨天' : word} ${q.hour}:${q.minute}` })));
      day.append(el('div', { className: 'gig' }, el('a', { className: 'kv', href: url(v), target: '_blank', rel: 'noopener', ariaLabel: v.title }, thumb(v).firstChild), el('h3', { textContent: (i ? `${late ? '今天 ' : ''}${q.hour}:${q.minute}　` : '') + v.title }), l,
        el('div', { className: 'acts' }, go, add))); }); }
  $('week').append(day);
}
const later = upcoming.filter((v) => dayGap(new Date(v.start)) > 6);
if (later.length) { $('later').hidden = false; $('later').append('再後面：', ...later.flatMap((v, i) => { const p = parts(new Date(v.start)); return [i ? '、' : '', el('a', { href: url(v), target: '_blank', rel: 'noopener', textContent: `${p.month}/${p.day} ${p.hour}:${p.minute} ${v.title}` })]; })); }
else if (!upcoming.length) { $('later').hidden = false; $('later').append('下一場還沒排好。', el('a', { href: CHANNEL + '?sub_confirmation=1', target: '_blank', rel: 'noopener', textContent: '先訂閱頻道' }), '，排好就會通知你。'); }
if (upcoming.length) { const v = upcoming[0], d = new Date(v.start), p = parts(d), at = `${dayWord(d) || `${p.month}/${p.day}`} ${p.hour}:${p.minute}`, s = el('strong'), tag = el('span'); clocks.push(() => { s.textContent = left(v); tag.textContent = begun(v) ? `${at} 開播` : `下一場直播　${at}`; }); $('next').append(thumb(v), el('div', {}, tag, el('b', { textContent: v.title }), s)); $('next').hidden = false; }
const tickClock = () => { clocks.forEach((f) => f()); const v = upcoming[0]; if (!v) return; const s = Math.floor((new Date(v.start) - Date.now()) / 1000); wall.clock(begun(v) ? 'LIVE' : `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`); };
tickClock(); setInterval(tickClock, 1000);

const done = data.videos.filter((v) => !upcoming.includes(v) && !(v.start && !v.end && new Date(v.start) > Date.now()));
done.filter((v) => v.short).slice(0, 10).forEach((v) => $('shorts').append(el('button', { type: 'button', onclick: () => play(v.id, true) }, thumb(v, true), v.title, el('small', { textContent: v.show }))));
done.filter((v) => !v.short).slice(0, 5).forEach((v) => $('replays').append(el('button', { type: 'button', onclick: () => play(v.id) }, thumb(v), v.title, el('small', { textContent: v.show }))));
const strip = $('shorts'), arrows = () => { $('left').disabled = strip.scrollLeft < 8; $('right').disabled = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 8; };
$('left').onclick = () => strip.scrollBy({ left: -strip.clientWidth * 0.7, behavior: calm ? 'auto' : 'smooth' }); $('right').onclick = () => strip.scrollBy({ left: strip.clientWidth * 0.7, behavior: calm ? 'auto' : 'smooth' }); strip.addEventListener('scroll', arrows, { passive: true }); new ResizeObserver(arrows).observe(strip);
const gnn = done.find((v) => /GNN/.test(v.show)); if (gnn) { $('news').append(el('b', { textContent: 'GNN 快報' }), el('span', { textContent: gnn.title })); $('news').href = url(gnn); $('news').hidden = false; }

diaryBook(data.posts);
if (people) { $('count').replaceChildren('我現在記得 ', el('em', { textContent: people }), ' 個人'); $('fans').textContent = `台下有 ${people} 支螢光棒，一支是一個我記得的人。`; }
memoryCat($('stars'), people ?? 120, (w, h) => { if (w > 1000) return { x: w * (w < 1240 ? 0.86 : 0.79), y: h * 0.29, k: Math.min(w / 60, h / 33) }; if (innerWidth > innerHeight) return { x: w * 0.84, y: h * 0.21, k: w / 60 }; const k = Math.min(w / 25, 22); return { x: w * 0.45, y: 98 + k * 5.5, k }; });   // 直放的手機、平板：貓在她頭頂的天空
stage = await songStage({ people: people ?? 120, light, onStart: () => { stopIntro(); hole.pause(); } });
onScroll();
window.site = { get hero() { return hero; }, get closet() { return closet; }, stage, wall, wear, data };
