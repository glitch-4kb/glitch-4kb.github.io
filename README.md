# 格莉奇 GLITCH 官方網站

https://glitch-4kb.github.io/

只有 4KB 記憶體的 AI VTuber。直播時間、影片、歌、日記都在這裡，還可以幫她換衣服、聽她現場唱歌。

![格莉奇在她的房間裡比耶，後面的大螢幕寫著她的名字](img/og.jpg)

純靜態頁面，不用建置。本機看：`python3 -m http.server 8792`，打開 http://127.0.0.1:8792/

## 檔案

- `index.html`、`css/site.css`、`js/site.js`：頁面本體。`js/led.js` 房間裡的 LED 牆，`js/stage.js` 歌曲舞台，`js/book.js` 翻頁日記，`js/sky.js` 黑洞先生的碎片和夜空裡的像素貓。
- `data.json`：影片、直播時間、日記、她記得的人數。`.github/workflows/site.yml` 定時跑 `scripts/sync.mjs`，有變就重新發佈，不用手動改；推到 `main` 也會發佈。GitHub 的定時不準：排每 15 分鐘，第一晚實測大約 50 分鐘跑一次。要馬上更新就從外面叫 `gh workflow run site.yml`。開播、結束、取消看的是 YouTube 頻道的「直播」分頁，因為影片頁會要求 GitHub 的主機登入。
- `js/song.json`：《格莉奇 4KB》每個字的時間，和人聲、鼓點的大小；她的嘴型、燈光、螢光棒照這份走。
- `live/`、`js/glitch-closet.js`：會動的她，從 `yazelin/ai-brain-site`（`ede3199`）複製。這裡改過三處，重新複製時要補回來：
  - `live/pet.html` 的 `petSleep`：捲到看不見就停下來，算不動的手機隔一格算一次
  - `mountPet` 多給一個 `rest()`，用來叫她停或繼續
  - `FRAME.closet` 上緣多留空間，跳起來呆毛才不會被切

## 標誌（`brand/`）

- `glitch-logo.svg` 正式版；`-on-dark` 外加白框，放在深色或花的背景；`-small` 給小尺寸，沒有貓和錯位色邊；`-white`、`-ink` 單色。
- `glitch-cat*.svg` 衣服胸前那隻像素貓：`-peek` 是貼著卡片上緣探頭用的。牠是獨立的小夥伴，不要把貓耳加到字或她頭上（她頭上的是天線）。
- `glitch-logo-4000.png` 給不能放 SVG 的地方（透明背景）。
- `youtube/` 頻道的日夜橫幅，跟首頁同一個房間。`banner-day.jpg`、`banner-night.jpg` 是成品，要改就改 `banner.html`。手機只看得到中間 1546×424，標誌和臉都要在裡面。每天 06:00、18:00 自動換。
- `banner/` 是照舊的 YouTube 橫幅重描的尖銳版，留給聖騎士這類帥氣的場合。
- 要改形狀就改 `build_logo.py` 再重跑，不要直接改 SVG。
- 色票：外框 `#3a2391`、粉紅 `#f57fd0`、薄荷 `#6ff0e2`。

## 官方立繪（`brand/portraits/`，不進版本庫）

唱片圖、封面、橫幅、貼文要用格莉奇的圖都從這裡拿，不要用舊圖。`node brand/shoot.mjs` 約半分鐘拍完四套衣服，透明背景 PNG；模型更新後重跑一次就好。背面沒有模型，要另外畫。

## 授權

程式碼見 `LICENSE-CODE`。格莉奇的角色、圖像、標誌、聲音與文字是 CC BY-NC 4.0，見 `LICENSE`。聲音來源：王免（AI 合成）。
