"""用官方立繪合成大頭貼（GitHub、YouTube、社群都能用）：深紫底、像素方塊、跟標誌一樣的粉紅／薄荷錯位邊。
用法：uv run --with pillow python brand/avatar.py [立繪檔名] [輸出檔名]   先跑 node brand/shoot.mjs 才有立繪"""
import random, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
D = Path(__file__).parent; name = sys.argv[1] if len(sys.argv) > 1 else 'plain-smile-half'; out = sys.argv[2] if len(sys.argv) > 2 else 'glitch-avatar.png'
N, R, CX, CY = 1024, 500, 866, 486                                      # 畫布、裁切半徑、頭的中心（立繪座標）；半徑含兩支天線，圓形裁切不會切到
her = Image.open(D/'portraits'/f'{name}.png').convert('RGBA').crop((CX-R, CY-R, CX+R, CY+R)).resize((N, N), Image.LANCZOS)
bg = Image.new('RGB', (N, N), '#1f1350'); g = Image.new('L', (N, N)); ImageDraw.Draw(g).ellipse((90, 40, 934, 884), fill=255)
bg = Image.composite(Image.new('RGB', (N, N), '#6a49dd'), bg, g.filter(ImageFilter.GaussianBlur(150))); d = ImageDraw.Draw(bg); r = random.Random(11); u = 32
for _ in range(400):                                                      # 方塊只放在圓形裡、頭的兩側
    x, y, z = r.randrange(32)*u, r.randrange(32)*u, u if r.random() < .3 else u//2
    cx, cy = x+z/2-512, y+z/2-512; rr = (cx*cx+cy*cy)**.5
    if 385 < rr < 470 and abs(cy) < 330 and r.random() < .16: d.rectangle((x, y, x+z-1, y+z-1), fill=r.choice(['#6ff0e2', '#f57fd0', '#9a83f0', '#9a83f0']))
a = her.getchannel('A').point(lambda v: 255 if v > 150 else 0).filter(ImageFilter.GaussianBlur(.8))
for color, dx, dy in (('#f57fd0', -13, 5), ('#6ff0e2', 13, -5)): bg.paste(Image.new('RGB', (N, N), color), (dx, dy), a)
bg.paste(her, (0, 0), her); bg.save(D/out, optimize=True); print(out, (D/out).stat().st_size//1024, 'KB')
