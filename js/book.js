/* 奇典：一本可以翻的筆記本。最新一篇在最後，往左翻是前一天。 */
import { $, el, calm } from './fx.js';
const WEEK = '日一二三四五六', day = (k) => { const d = new Date(k + 'T00:00:00Z'); return [d.getUTCMonth() + 1, d.getUTCDate(), WEEK[d.getUTCDay()]]; };
export function diaryBook(posts) {
  const book = $('book'), list = [...posts].reverse(); if (!list.length) { book.replaceChildren(el('p', { className: 'empty', textContent: '奇典現在打不開，等一下再來。' })); return; }
  let i = list.length - 1, busy = false;
  const L = (p) => { const [m, d, w] = day(p.date); return el('div', { className: 'leaf l' }, el('p', { className: 'stamp' }, el('b', { textContent: `${m}/${d}` }), `星期${w}`), p.image ? el('figure', {}, el('img', { src: p.image, alt: '', width: 1024, height: 1024 })) : el('figure', { className: 'none' }, el('img', { src: 'brand/glitch-cat.svg', alt: '', width: 130, height: 110 }), el('figcaption', { textContent: '這天沒拍照' }))); };
  const R = (p) => el('div', { className: 'leaf r' }, el('h3', { textContent: p.title }), el('div', { className: 'text', textContent: p.body }));
  const under = el('div', { className: 'spread' }), tabs = el('div', { className: 'tabs', role: 'group', ariaLabel: '選一天' }), prev = el('button', { type: 'button', className: 'turn past', ariaLabel: '前一天' }), next = el('button', { type: 'button', className: 'turn newer', ariaLabel: '後一天' });
  const live = el('p', { className: 'sr', ariaLive: 'polite' });
  const mark = () => { [...tabs.children].forEach((b, n) => b.setAttribute('aria-current', n === i ? 'true' : 'false')); prev.disabled = i === 0; next.disabled = i === list.length - 1; const now = tabs.children[i]; tabs.scrollLeft = now.offsetLeft - (tabs.clientWidth - now.offsetWidth) / 2; };
  const put = () => under.replaceChildren(L(list[i]), R(list[i]));
  function go(n) {
    if (busy || n === i || n < 0 || n >= list.length) return; const a = list[i], b = list[n], back = n < i; i = n; mark(); live.textContent = b.title;
    if (list[n - 1]?.image) new Image().src = list[n - 1].image;
    if (calm || innerWidth <= 800) { put(); if (!calm) under.animate([{ transform: `translateX(${back ? -28 : 28}px)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' }); return; }
    busy = true; under.replaceChildren(L(back ? b : a), R(back ? a : b));                          // 底下先放好翻完會看到的那一半
    const page = el('div', { className: `flip ${back ? 'back' : 'fwd'}` }, el('div', { className: 'side front' }, back ? L(a) : R(a)), el('div', { className: 'side rear' }, back ? R(b) : L(b))); book.append(page);
    page.animate([{ transform: 'rotateY(0)' }, { transform: `rotateY(${back ? 180 : -180}deg)` }], { duration: 720, easing: 'cubic-bezier(.45,.05,.3,1)' }).onfinish = () => { put(); page.remove(); busy = false; };
  }
  tabs.append(...list.map((p, n) => { const [m, d] = day(p.date); return el('button', { type: 'button', textContent: `${m}/${d}`, title: p.title, onclick: () => go(n) }); }));
  prev.onclick = () => go(i - 1); next.onclick = () => go(i + 1);
  book.append(el('i', { className: 'ribbon', ariaHidden: 'true' }), tabs, under, prev, next, live); put(); mark();
  book.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); } });
  let x0 = null, y0 = 0; book.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  book.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) go(i + (dx > 0 ? -1 : 1)); }, { passive: true });
  return { go };
}
