# 等一下吃什麼

專門給「不知道下一餐要吃什麼」的人使用的手機優先抽籤 Web App。

使用者只要選擇預算、想吃的感覺與食物類型，系統就會從 154 種常見台灣餐飲選項中篩選並抽出結果。一般模式可以重抽或拒絕餐點；命運模式只能抽一次；揪團模式則讓多人用同一個房間共同排除後抽出唯一結果。

正式網站：[https://reeltotop.github.io/wait-what-to-eat/](https://reeltotop.github.io/wait-what-to-eat/)

## 主要功能

- 預算、感覺與食物類型篩選
- 1～2 秒抽籤輪播動畫與減速結果
- 一般模式重抽、單次候選排除與重抽次數文案
- 只能抽一次的命運模式
- 揪團抽籤：房間代碼、邀請連結、QR Code、即時成員與準備狀態
- 每人最多排除 3 項，所有人準備後由房主抽出共同結果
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

一般與命運模式不需要外部服務。若要啟用揪團模式，先複製環境變數範本：

```bash
Copy-Item .env.example .env.local
```

再將 Supabase 專案的公開 URL 與 Publishable Key 填入 `.env.local`，完成下方「Supabase 設定」後執行：

```bash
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
│  ├─ group/            # 揪團建立、加入、房間與共同結果
│  └─ result/[resultId] # 可分享、可靜態匯出的結果頁
├─ components/
│  ├─ group/            # 揪團起始、房間大廳、結果與設定提示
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
│  ├─ groupRoom.ts      # Supabase 房間、排除、準備、抽籤與即時訂閱
│  ├─ resultShare.ts    # 穩定結果 ID、公開網址與 OG 圖片網址
│  ├─ supabase.ts       # 瀏覽器端 Supabase client 與設定檢查
│  └─ storage.ts        # localStorage 安全封裝
└─ types/
   ├─ food.ts           # 食物、條件與紀錄型別
   └─ group.ts          # 揪團房間、參與者與排除型別

supabase/
└─ migrations/          # 揪團資料表、RLS、RPC 與 Realtime 設定
```

## 資料說明

瀏覽器資料儲存在 `wait-what-to-eat:v1`，包含收藏、拒絕及成功選擇紀錄。揪團資料由 Supabase 保存；訪客使用 Supabase 匿名身分，不需要註冊帳號。專案仍不使用定位、地圖、餐廳資料或外送平台。

## Supabase 設定

1. 建立 Supabase 專案，於 Authentication 的 Sign In / Providers 啟用 Anonymous Sign-Ins。
2. 在 Supabase SQL Editor 執行 `supabase/migrations/20260808000000_group_rooms.sql`。
3. 從 Project Settings → API 取得 Project URL 與 Publishable Key，填入 `.env.local`：

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

4. GitHub Pages 部署時，在 repository 的 Settings → Secrets and variables → Actions → Variables 建立同名的 `NEXT_PUBLIC_SUPABASE_URL` 與 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`。

這兩個值會嵌入公開前端；資料安全依靠 migration 內的 Row Level Security 與受限 RPC，不要將 `service_role` key 放進前端或 GitHub Variables。房間建立後 24 小時失效，伺服器只允許已加入的匿名使用者讀取房間資料，只有房主能完成抽籤。

若沒有設定環境變數，其他抽籤功能仍可使用；揪團頁會顯示設定提示，不會假裝已連上多人服務。

## LINE 分享

每種食物都有固定的 `/result/{resultId}/` 靜態結果頁，HTML 內直接包含該結果的 Open Graph metadata。`og:image` 指向 `public/og/` 內公開的 PNG，不使用 Canvas、Blob 或使用者瀏覽器資料。

「用 LINE 傳送」按鈕會開啟 LINE Social Plugins 官方分享頁，傳送結果文字與公開結果網址，不需要 LINE Login、Channel ID 或 Access Token。

食物資料新增或改名後，先執行 `npm run generate:og` 再提交產生的圖片。正式部署的 `NEXT_PUBLIC_SITE_URL` 已在 GitHub Pages workflow 設定；自訂網域時需同步修改該值。

部署完成後，可以直接從手機或桌機點擊「用 LINE 傳送」，選擇聊天室或 Keep Memo，確認結果文字、連結與網址預覽是否正常。
