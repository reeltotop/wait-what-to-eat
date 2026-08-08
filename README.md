# 等一下吃什麼

專門給「不知道下一餐要吃什麼」的人使用的手機優先抽籤 Web App。

使用者只要選擇預算、想吃的感覺與食物類型，系統就會從 154 種常見台灣餐飲選項中篩選並抽出結果。一般模式可以重抽或拒絕餐點；命運模式只能抽一次。

正式網站：[https://reeltotop.github.io/wait-what-to-eat/](https://reeltotop.github.io/wait-what-to-eat/)

## 主要功能

- 預算、感覺與食物類型篩選
- 1～2 秒抽籤輪播動畫與減速結果
- 一般模式重抽、單次候選排除與重抽次數文案
- 只能抽一次的命運模式
- 無符合結果時自動放寬條件
- 收藏、拒絕與成功選擇紀錄
- `localStorage` 持久化，不需登入
- LINE 官方分享視窗、公開結果網址與 1200×630 Open Graph 圖片
- Web Share API、複製結果連結與不支援時的 fallback
- CSS Confetti、進場動畫與 reduced-motion 支援
- 375px、390px、430px 手機優先 RWD，桌機中央 App 版型

## 啟動方式

需要 Node.js 20.9 以上版本。

```bash
npm install
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000)。

## 驗證指令

```bash
npm run lint
npx tsc --noEmit
npm run generate:og
npm run build
```

`main` 分支每次推送後，GitHub Actions 會自動建立 static export 並部署到 GitHub Pages。

## 專案結構

```text
src/
├─ app/
│  ├─ globals.css       # 全域視覺、RWD 與動畫
│  ├─ layout.tsx        # Metadata 與繁體中文頁面設定
│  ├─ page.tsx          # App Router 首頁
│  └─ result/[resultId] # 可分享、可靜態匯出的結果頁
├─ components/
│  ├─ Home.tsx          # 主流程與狀態協調
│  ├─ FilterPanel.tsx   # 條件設定
│  ├─ DrawAnimation.tsx # 抽籤輪播
│  ├─ FoodResult.tsx    # 結果與操作
│  ├─ History.tsx       # 歷史、收藏與拒絕清單
│  ├─ ShareCard.tsx     # 公開社群預覽與分享操作
│  ├─ ResultShareActions.tsx # LINE、複製連結與 Web Share
│  └─ Confetti.tsx      # 成交動畫
├─ data/
│  └─ foods.ts          # 154 種食物資料
├─ lib/
│  ├─ foodPicker.ts     # 篩選、加權抽籤與條件放寬
│  ├─ resultShare.ts    # 穩定結果 ID、公開網址與 OG 圖片網址
│  └─ storage.ts        # localStorage 安全封裝
└─ types/
   └─ food.ts           # 食物、條件與紀錄型別
```

## 資料說明

瀏覽器資料儲存在 `wait-what-to-eat:v1`，包含收藏、拒絕及成功選擇紀錄。第一版沒有後端、定位、地圖、登入或餐廳資料。

## LINE 分享

每種食物都有固定的 `/result/{resultId}/` 靜態結果頁，HTML 內直接包含該結果的 Open Graph metadata。`og:image` 指向 `public/og/` 內公開的 PNG，不使用 Canvas、Blob 或使用者瀏覽器資料。

「用 LINE 傳送」按鈕會開啟 LINE Social Plugins 官方分享頁，傳送結果文字與公開結果網址，不需要 LINE Login、Channel ID 或 Access Token。

食物資料新增或改名後，先執行 `npm run generate:og` 再提交產生的圖片。正式部署的 `NEXT_PUBLIC_SITE_URL` 已在 GitHub Pages workflow 設定；自訂網域時需同步修改該值。

部署完成後，可以直接從手機或桌機點擊「用 LINE 傳送」，選擇聊天室或 Keep Memo，確認結果文字、連結與網址預覽是否正常。
