// 更新 data.json：YouTube 公開影片清單、日記、公開狀態的記憶人數。任何一個來源抓不到就沿用舊資料，不會把頁面清空。
import fs from 'node:fs';
const OUT = new URL('../data.json', import.meta.url), CH = 'UCOHVli1DTLBMG5caiSSEyPQ', SITE = 'https://yazelin.github.io/ai-brain-site/';
const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const get = async (u, more) => { const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'zh-TW', ...more }, signal: AbortSignal.timeout(15000) }); if (!r.ok) throw Error(`${r.status} ${u}`); return r; };
const attempt = async (name, f, fallback) => { try { return await f(); } catch (e) { console.warn(`${process.env.GITHUB_ACTIONS ? '::warning::' : ''}${name}：沿用舊資料（${e.message}）`); return fallback; } };
const text = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const clean = (s) => text(s).replace(/\s*#\S+/g, '').replace(/[｜|]?\s*(GNN 格莉奇新聞台|GNN 特別報導|格莉奇好好玩|格莉奇直播精華|格莉奇小劇場 ?\d*|格莉奇)\s*$/, '').trim();
const showOf = (s) => /GNN/.test(s) ? 'GNN 格莉奇新聞台' : /好好玩/.test(s) ? '格莉奇好好玩' : /小劇場/.test(s) ? '格莉奇小劇場' : /精華/.test(s) ? '直播精華' : '';

const iso = (t) => Number.isFinite(t) ? new Date(t).toISOString().replace('.000Z', '+00:00') : undefined;
const walk = (o, f) => { if (!o || typeof o !== 'object') return; f(o); for (const k in o) walk(o[k], f); };

// 頻道的「直播」分頁。影片頁遇到 GitHub 的主機，直播中和已結束的都會要求登入，只剩這一頁看得出開播了沒、結束了沒
const streams = await attempt('直播分頁', async () => {
  const html = await (await get(`https://www.youtube.com/channel/${CH}/streams`, { Cookie: 'PREF=hl=en&tz=UTC' })).text(), found = new Map();
  let tab = '';
  walk(JSON.parse(html.match(/ytInitialData"?\]?\s*=\s*(\{[\s\S]*?\});\s*<\/script>/)?.[1] ?? 'null'), ({ tabRenderer: t, lockupViewModel: v }) => { if (t?.selected) tab = t.endpoint?.commandMetadata?.webCommandMetadata?.url ?? ''; if (!v) return; const badges = []; let when = '';
    walk(v, (x) => { if (x.thumbnailBadgeViewModel) badges.push(x.thumbnailBadgeViewModel); for (const p of x.metadataParts ?? []) when ||= p.text?.content?.match(/^Scheduled for (.+)/)?.[1].replace(/\s/g, ' ') ?? ''; });
    found.set(v.contentId, { live: badges.some((b) => /_LIVE$/.test(b.badgeStyle)), start: iso(Date.parse(when + ' UTC')),
      long: badges.find((b) => /^\d+(:\d\d)+$/.test(b.text))?.text.split(':').reduce((sum, n) => sum * 60 + +n, 0) ?? 0 }); });   // 秒數；有片長就是播完了
  if (!found.size || !tab.endsWith('/streams')) throw Error('讀不到清單');   // 分頁不見時 YouTube 會改給頻道首頁，不能拿來判斷
  return found;
}, new Map());

const videos = await attempt('YouTube', async () => {
  const xml = await (await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${CH}`)).text(), known = new Map((old.videos ?? []).map((v) => [v.id, v]));
  const list = [...xml.matchAll(/<entry>[\s\S]*?<\/entry>/g)].map(([e]) => { const g = (r) => e.match(r)?.[1] ?? ''; const raw = g(/<title>(.*?)<\/title>/);
    return { id: g(/<yt:videoId>(.*?)</), title: clean(raw), show: showOf(raw), short: /\/shorts\//.test(g(/<link rel="alternate" href="(.*?)"/)), at: g(/<published>(.*?)</) }; });
  if (!list.length) throw Error('清單是空的');
  const ids = new Set(list.map((v) => v.id));
  return Promise.all([...list, ...(old.videos ?? []).filter((v) => !ids.has(v.id))].slice(0, 40).map(async ({ id, title, show, short, at }) => {   // RSS 只給最近 15 支，舊的留著
    const was = known.get(id), s = streams.get(id); let { start, end, gone } = was ?? {}, live = false;
    if (short || end) return { id, title, show, short, at, start, end };
    if (s?.live) { live = true; start ??= iso(Math.floor(Date.now() / 6e4) * 6e4); }
    else if (s?.long) end = start && iso(Date.parse(start) + s.long * 1000);
    else if (s || (!streams.size && (start || !was))) await attempt(id, async () => { start = s?.start ?? start;   // 還沒開播的：影片頁有準確時間
      const html = await (await get(`https://www.youtube.com/watch?v=${id}`)).text(), time = (k) => html.match(new RegExp(`"${k}Timestamp":"([^"]+)"`))?.[1];
      start = time('start') ?? start; end = time('end'); live = /"isLiveNow":true/.test(html); });
    if (streams.size) gone = !s && !!start && (gone || Date.parse(start) > Date.now());   // 排好的直播從分頁上消失＝取消了
    return { id, title, show, short, at, start, end, ...(live && { live }), ...(gone && { gone }) };
  }));
}, old.videos ?? []);
const posts = await attempt('日記', async () => (await (await get(SITE + 'posts.json')).json()).filter((p) => p.title && p.body).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 8)
  .map((p) => ({ date: p.date, title: p.title, body: p.body, image: p.image ? new URL(p.image, SITE).href : null })), old.posts ?? []);
const people = await attempt('記憶人數', async () => { const n = (await (await get('https://ching-tech.ddns.net/glitch/public/status.json')).json()).memory.peopleCount; if (!Number.isInteger(n)) throw Error('格式不對'); return n; }, old.people ?? null);
const next = { videos, posts, people };
if (JSON.stringify(next) !== JSON.stringify(old)) { fs.writeFileSync(OUT, JSON.stringify(next, null, 1) + '\n'); console.log('已更新'); } else console.log('沒有變化');
