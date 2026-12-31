// 更新 data.json：YouTube 公開影片清單、日記、公開狀態的記憶人數。任何一個來源抓不到就沿用舊資料，不會把頁面清空。
import fs from 'node:fs';
const OUT = new URL('../data.json', import.meta.url), CH = 'UCOHVli1DTLBMG5caiSSEyPQ', SITE = 'https://yazelin.github.io/ai-brain-site/';
const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const get = async (u) => { const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'zh-TW' }, signal: AbortSignal.timeout(15000) }); if (!r.ok) throw Error(`${r.status} ${u}`); return r; };
const attempt = async (name, f, fallback) => { try { return await f(); } catch (e) { console.warn(`${name}：沿用舊資料（${e.message}）`); return fallback; } };
const text = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const clean = (s) => text(s).replace(/\s*#\S+/g, '').replace(/[｜|]?\s*(GNN 格莉奇新聞台|GNN 特別報導|格莉奇好好玩|格莉奇直播精華|格莉奇小劇場 ?\d*|格莉奇)\s*$/, '').trim();
const showOf = (s) => /GNN/.test(s) ? 'GNN 格莉奇新聞台' : /好好玩/.test(s) ? '格莉奇好好玩' : /小劇場/.test(s) ? '格莉奇小劇場' : /精華/.test(s) ? '直播精華' : '';

const videos = await attempt('YouTube', async () => {
  const xml = await (await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${CH}`)).text(), known = new Map((old.videos ?? []).map((v) => [v.id, v]));
  const list = [...xml.matchAll(/<entry>[\s\S]*?<\/entry>/g)].map(([e]) => { const g = (r) => e.match(r)?.[1] ?? ''; const raw = g(/<title>(.*?)<\/title>/);
    return { id: g(/<yt:videoId>(.*?)</), title: clean(raw), show: showOf(raw), short: /\/shorts\//.test(g(/<link rel="alternate" href="(.*?)"/)), at: g(/<published>(.*?)</) }; });
  if (!list.length) throw Error('清單是空的');
  await Promise.all(list.filter((v) => !v.short).map(async (v) => {
    const was = known.get(v.id);
    await attempt(v.id, async () => {
      const html = await (await get(`https://www.youtube.com/watch?v=${v.id}`)).text();
      if (!html.includes('ytInitialPlayerResponse')) throw Error('讀不到影片頁');
      const s = html.match(/"startTimestamp":"([^"]+)"/)?.[1], end = html.match(/"endTimestamp":"([^"]+)"/)?.[1];
      if (s) v.start = s; if (end) v.end = end; if (/"isLiveNow":true/.test(html)) v.live = true;
    }, null) ; if (!v.start && was?.start) { v.start = was.start; if (was.end) v.end = was.end; }
  }));
  const ids = new Set(list.map((v) => v.id));
  return [...list, ...(old.videos ?? []).filter((v) => !ids.has(v.id)).map(({ live, ...v }) => v)].slice(0, 40);   // RSS 只給最近 15 支，舊的留著
}, old.videos ?? []);
const posts = await attempt('日記', async () => (await (await get(SITE + 'posts.json')).json()).filter((p) => p.title && p.body).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 8)
  .map((p) => ({ date: p.date, title: p.title, body: p.body, image: p.image ? new URL(p.image, SITE).href : null })), old.posts ?? []);
const people = await attempt('記憶人數', async () => { const n = (await (await get('https://ching-tech.ddns.net/glitch/public/status.json')).json()).memory.peopleCount; if (!Number.isInteger(n)) throw Error('格式不對'); return n; }, old.people ?? null);
const next = { videos, posts, people };
if (JSON.stringify(next) !== JSON.stringify(old)) { fs.writeFileSync(OUT, JSON.stringify(next, null, 1) + '\n'); console.log('已更新'); } else console.log('沒有變化');
