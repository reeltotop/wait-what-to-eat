import Link from "next/link";
import Icon from "@/components/Icon";

export default function GroupSetupNotice() {
  return (
    <section className="screen-enter flex min-h-full flex-col items-center justify-center px-7 py-14 text-center">
      <div className="empty-face" aria-hidden="true">🔌</div>
      <p className="mt-7 text-xs font-black tracking-[0.14em] text-[#7B5AC8]">多人連線還差最後一條線</p>
      <h1 className="mt-2 text-3xl font-black tracking-[-0.04em] text-[#222]">
        Supabase 尚未設定
      </h1>
      <p className="mt-4 max-w-sm text-sm font-medium leading-6 text-[#766D64]">
        揪團需要即時同步後端。目前程式已準備好，但這個部署還沒有 Supabase URL 與 publishable key。
      </p>
      <div className="mt-7 w-full rounded-2xl border border-[#E7D9C8] bg-white p-4 text-left text-xs font-bold leading-6 text-[#625A52]">
        <p>1. 建立 Supabase project</p>
        <p>2. 開啟 Anonymous Sign-Ins</p>
        <p>3. 執行 supabase/migrations 內的 SQL</p>
        <p>4. 在 GitHub Actions 設定兩個公開環境變數</p>
      </div>
      <Link className="primary-button mt-7 w-full" href="/">
        <Icon className="h-5 w-5" name="arrow-left" />
        先回首頁
      </Link>
    </section>
  );
}
