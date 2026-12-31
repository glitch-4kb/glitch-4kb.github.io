// 從現在的模型（live/）拍官方立繪：透明背景，存到 brand/portraits/。只讀模型，不改它。
// 用法：node brand/shoot.mjs [只拍哪幾張，例如 plain-sing]；模型更新後重跑一次就整套換新。
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..'), OUT = path.join(import.meta.dirname, 'portraits'), only = process.argv[2] ?? '', SCALE = 2;
fs.mkdirSync(OUT, { recursive: true });
const LOOKS = { plain: 'outfit=', black: 'outfit=black', fox: 'outfit=fox', knight: 'outfit=black&cos=knight' };
// 每張：在頁面裡擺好的動作。S＝模型狀態
const TALK = "S.talk={at:S.t,until:S.t+60,seq:[[0,'a']]};";
const SHOTS = { smile: '', sing: TALK, peace: "LAB.pose('peace');", surprise: "S.expr='surprise';", shy: "LAB.pose('cheeks');" };
const KNIGHT = { stand: '', sing: TALK, peace: "LAB.pose('peace');" };
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', png: 'image/png', css: 'text/css' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => server.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${server.address().port}/live/pet.html?`;
const T = `${process.env.HOME}/snap/chromium/common/glitch-shoot-${process.pid}`, zz = (ms) => new Promise((r) => setTimeout(r, ms));
const chrome = spawn(process.env.CHROMIUM ?? '/snap/bin/chromium', ['--headless', `--user-data-dir=${T}`, '--remote-debugging-port=0', '--use-angle=default', 'about:blank'], { stdio: 'ignore' });
const file = T + '/DevToolsActivePort'; for (let i = 0; i < 150 && !fs.existsSync(file); i++) await zz(150); await zz(250);
const [port, wsPath] = fs.readFileSync(file, 'utf8').split('\n'), ws = new WebSocket(`ws://127.0.0.1:${port}${wsPath}`); await new Promise((r) => { ws.onopen = r; });
let n = 0; const wait = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); wait.get(m.id)?.(m); wait.delete(m.id); };
const send = (method, params = {}, sessionId) => new Promise((r) => { wait.set(++n, r); ws.send(JSON.stringify({ id: n, method, params, sessionId })); });
let bad = 0; ws.onclose = () => { console.error('跟瀏覽器的連線斷了'); chrome.kill(); process.exit(1); };
async function page(look, view) {
  const list = Object.entries(look === 'knight' ? KNIGHT : SHOTS).filter(([k]) => `${look}-${k}-${view}`.includes(only)); if (!list.length) return;
  const { result: { targetId } } = await send('Target.createTarget', { url: `${BASE}${LOOKS[look]}&view=${view}`, newWindow: true }), { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
  const run = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId); if (r.error || r.result.exceptionDetails) throw Error(r.error?.message ?? r.result.exceptionDetails.exception?.description); return r.result.result.value; };
  try {
    await send('Emulation.setFocusEmulationEnabled', { enabled: true }, sessionId); await send('Page.bringToFront', {}, sessionId); const t0 = Date.now();
    let st; for (let i = 0; i < 200 && !['pet-ready', 'pet-failed'].includes(st = await run('window.petState')); i++) await zz(150);
    console.log(look, view, st, Date.now() - t0 + 'ms');
    if (st !== 'pet-ready') throw Error(`載入：${st}`);
    await run(`(async()=>{const {FRAME}=await import('../js/glitch-closet.js'),c=document.getElementById('pet-canvas'),gl=c.getContext('webgl'),v=gl.viewport.bind(gl);
      LAB.freeze=true;window.F=FRAME.closet['${view}'==='half'?'half':'${look}'==='knight'?'cape':'full'];c.width=F.cw*${SCALE};c.height=F.ch*${SCALE};window.K=.02;gl.viewport=(x,y,w,h)=>v(x*K,y*K,w*K,h*K);     // 暖身的格子縮到幾乎不畫，只有最後一格畫滿
      window.shoot=(set)=>{const S=LAB.S,t0=performance.now();K=.02;S.talk=S.pose=S.expr=S.gaze=null;LAB.step(1.5);set(S);S.nextBlink=S.nextGaze=Infinity;S.blink=-9;S.idleGaze=null;LAB.step(S.talk?.3:2);K=${SCALE};LAB.step(1/30);window.ms=Math.round(performance.now()-t0);
        const o=document.createElement('canvas');o.width=F.w*${SCALE};o.height=F.h*${SCALE};o.getContext('2d').drawImage(c,F.x*${SCALE},F.y*${SCALE},o.width,o.height,0,0,o.width,o.height);return (window.png=o.toDataURL('image/png').split(',')[1]).length}})()`);
    for (const [k, js] of list) { const len = await run(`shoot((S)=>{${js}})`); let b64 = ''; for (let i = 0; i < len; i += 1e6) b64 += await run(`png.slice(${i},${i + 1e6})`);   // 分段拿，一次太大連線會斷
      const png = Buffer.from(b64, 'base64'), f = `${look}-${k}-${view}.png`; fs.writeFileSync(path.join(OUT, f), png); console.log(f, `${(png.length / 1e6).toFixed(1)}MB ${await run('ms')}ms`); }
  } catch (e) { bad++; console.error(look, view, '失敗：', e.message.slice(0, 300)); }
  await send('Target.closeTarget', { targetId });
}
const jobs = Object.keys(LOOKS).flatMap((l) => [[l, 'half'], [l, 'full']]);
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await page(...jobs.shift()); }));
ws.onclose = null; send('Browser.close'); await zz(500); chrome.kill(); fs.rmSync(T, { recursive: true, force: true }); server.close(); process.exit(bad ? 1 : 0);
