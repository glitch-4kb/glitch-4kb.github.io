"""格莉奇正式標誌：橫幅標誌的斜度與骨架，刀鋒磨圓，換成她身上的顏色，加上衣服胸前那隻像素貓。
用法：uv run --with shapely --with cairosvg --with pillow python brand/build_logo.py
banner/ 是照 YouTube 橫幅重描的尖銳版，留給聖騎士這類帥氣的場合。"""
import json
from pathlib import Path
from shapely import affinity as af
from shapely.geometry import Polygon, box
from shapely.ops import unary_union as U
D = Path(__file__).parent
LINE, PINK, MINT = '#3a2391', '#f57fd0', '#6ff0e2'
LATIN = dict(
 G=[(113,45.8),(284,29.1),(224.7,71),(199.5,88.5),(220.3,59.8),(164,66.1),(133.5,103),(122.4,106.8),(132.9,106.8),(95.8,152.1),(109.4,163.1),(173.8,155.7),(190.5,126.3),(143.9,131.3),(165.4,109.7),(243.6,100),(210.6,154.7),(219.5,154.7),(209.1,160.8),(196.7,184),(121,260),(161.6,180.4),(91.2,191.4),(63,195.4),(84.9,189.5),(45.9,158),(83.8,112.2),(92.3,110.5),(50.9,113.3),(22,118),(28,113.2),(67,107.8),(79.6,94.8),(90.1,93.5),(131.8,47.2)],
 l=[(287,53.8),(238.5,151.8),(234.6,155.8),(240.4,156),(235.8,159.7),(223.2,178.9),(258.7,173.1),(269.9,161.3),(282.4,151.8),(267.2,152.5),(330.5,28.4),(277.4,52.8)],
 i=[(321.8,94.4),(285.3,170.8),(315.9,165.6),(353.1,85.7)],
 dot=[(338.4,60),(329.4,78.6),(360.5,72.2),(366,60.7),(381.1,55.5)],
 t=[(399.3,57.7),(386.6,83.9),(367.5,86.2),(362.3,96.8),(357.8,101.8),(376.8,100),(350.5,158.7),(365.6,165.5),(376,164.9),(380.8,168),(407,147.7),(383.7,148.3),(408.3,98.5),(425.5,96.5),(445.7,79.1),(415.6,82.1),(433.3,44.8),(392.6,56.4)],
 c=[(532.1,75.8),(458.7,83.3),(454.6,88),(438.2,97),(442.2,97.6),(416.8,152.6),(429.2,163),(479,158.9),(503.4,139.5),(449.9,143.1),(471.7,97.9),(500.7,95.2),(505.8,98.1),(514.5,93.8)],
 h=[(605.4,12.5),(558,31.6),(564.6,31.4),(538,92.7),(526,95.1),(535.9,96.6),(509.3,154.1),(503.2,160.4),(539,151.5),(565.7,96.4),(599.8,93.3),(591.3,115.3),(584.1,118.6),(589.4,120.5),(557.6,189),(609.7,140.7),(622.4,121.2),(630.5,119.2),(638,114.3),(622,115.3),(637,89.4),(617.4,72.9),(574.3,77.9),(605.4,12.5)])

def soft(g, cut, r, fat):
    """cut 削掉刀鋒，r 磨圓角，fat 加粗"""
    q = 12; return g.buffer(-cut).buffer(cut+r+fat, quad_segs=q).buffer(-2*r, quad_segs=q).buffer(r, quad_segs=q)
def solid(g): return U([Polygon(p.exterior) for p in getattr(g, 'geoms', [g])])
def halo(g, r, close=5): return solid(solid(g.buffer(r, quad_segs=12)).buffer(close, quad_segs=12).buffer(-close, quad_segs=12)).simplify(.04)
# 衣服胸前那隻貓，一格一格照抄；N 外框、P 耳朵、W 臉、I 冰藍、L 腮紅
CAT = """NN.........NN
NPN.......NPN
NPPN.....NPPN
NPPINNNNNIPPN
NPIIWWWWWIIPN
NIIWWWWWWWIIN
NIWNNWWWNNWIN
NIWWNWNWNWWIN
NLWWWNNNWWWLN
NLIWWWWWWWILN
.NNNNNNNNNNN.""".split()
FUR = dict(N=LINE, P='#f7a6dc', W='#ffffff', I='#bdeef5', L='#e3c4f6')
def cat(x=0, y=0, k=10, rot=0, e=.04):
    cells = {}
    for j, row in enumerate(CAT):
        for i, ch in enumerate(row):
            if ch != '.': cells.setdefault(ch, []).append(box(x+i*k-e, y+j*k-e, x+(i+1)*k+e, y+(j+1)*k+e))
    return {c: af.rotate(U(b), rot, origin=(x, y)) for c, b in cells.items()}
latin = U([soft(Polygon(p).buffer(0), 2.4, 1.1, 1.5) for p in LATIN.values()])
cjk = U([soft(Polygon(g[0], g[1:]).buffer(0), .5, .45, .7) for g in json.loads((D/'cjk.json').read_text())])
cjk = af.translate(af.scale(cjk, 1.3, 1.3, origin=(210, 186)), -34, 19)
word = U([latin, cjk]); p, c = af.translate(word, -3.2, 1.1), af.translate(word, 3.2, -1.1); inked = U([word, p, c])
kitty = cat(443, 1, 8.3, -5); body = U(list(kitty.values()))
bits = [(box(662, 52, 674, 64), MINT), (box(678, 39, 685, 46), PINK), (box(92, 262, 102, 272), PINK)]
def d(g): return ''.join('M'+'L'.join(f'{x:.1f} {y:.1f}' for x, y in list(r.coords)[:-1])+'Z' for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' for r in [q.exterior, *q.interiors])
def save(name, layers, pad=2):
    x0, y0, x1, y1 = U([g for g, _ in layers]).bounds
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0-pad:.1f} {y0-pad:.1f} {x1-x0+2*pad:.1f} {y1-y0+2*pad:.1f}" role="img" aria-label="Glitch 格莉奇" fill-rule="evenodd">'+''.join(f'<path fill="{f}" d="{d(g)}"/>' for g, f in layers)+'</svg>\n'
    (D/f'{name}.svg').write_text(s); return s
line = halo(U([inked.buffer(2.6), body]), 6); fur = [(g, FUR[k]) for k, g in kitty.items()]
front = [(inked.buffer(5, quad_segs=12), LINE), (p, PINK), (c, MINT), (word, '#fff')]
full = save('glitch-logo', [(line, LINE), *fur, *front, *bits])
save('glitch-logo-on-dark', [(line.buffer(3.4, quad_segs=12).simplify(.04), '#fff'), (line, LINE), *fur, *front])
save('glitch-logo-small', [(halo(word, 9), LINE), (word, '#fff')])
save('glitch-logo-white', [(word, '#fff')]); save('glitch-logo-ink', [(word, LINE)])
k = cat(); kb = U(list(k.values()))
save('glitch-cat', [(g, FUR[n]) for n, g in k.items()], 0)
save('glitch-cat-on-dark', [(kb.buffer(5, join_style='mitre'), '#fff'), *[(g, FUR[n]) for n, g in k.items()]], 0)
save('glitch-cat-peek', [(g.intersection(box(0, 0, 130, 91)), FUR[n]) for n, g in k.items()], 0)      # 沒有下巴線，貼著卡片上緣探頭
import cairosvg
cairosvg.svg2png(bytestring=full.encode(), write_to=str(D/'glitch-logo-4000.png'), output_width=4000)
