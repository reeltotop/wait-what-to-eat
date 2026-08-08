"use client";

import Link from "next/link";
import Icon from "@/components/Icon";

interface GroupStartProps {
  busy: boolean;
  code: string;
  error: string;
  invited: boolean;
  nickname: string;
  onCodeChange: (code: string) => void;
  onCreate: () => void;
  onJoin: () => void;
  onNicknameChange: (nickname: string) => void;
}

export default function GroupStart({
  busy,
  code,
  error,
  invited,
  nickname,
  onCodeChange,
  onCreate,
  onJoin,
  onNicknameChange,
}: GroupStartProps) {
  return (
    <section className="screen-enter flex min-h-full flex-col px-5 pb-7 pt-5 sm:px-8">
      <header className="flex items-center justify-between">
        <Link aria-label="回到首頁" className="icon-button" href="/">
          <Icon className="h-5 w-5" name="arrow-left" />
        </Link>
        <span className="mode-pill mode-pill-group">👥 揪團模式</span>
        <span aria-hidden="true" className="h-11 w-11" />
      </header>

      <div className="flex flex-1 flex-col justify-center py-8 text-center">
        <div className="group-hero" aria-hidden="true">
          <span>🍜</span>
          <span>🍛</span>
          <span>🥟</span>
        </div>
        <p className="mt-7 text-xs font-black tracking-[0.16em] text-[#7B5AC8]">
          {invited ? "朋友叫你不要再說都可以" : "一個人選不了，就全部人一起選不了"}
        </p>
        <h1 className="mt-3 text-[2.4rem] font-black leading-[1.08] tracking-[-0.055em] text-[#222]">
          {invited ? "加入這一團" : "揪團決定吃什麼"}
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-sm font-medium leading-6 text-[#71685F]">
          每人可以嫌 3 個，最後交給共同命運。別擔心，不用註冊帳號。
        </p>

        <div className="mx-auto mt-8 w-full max-w-sm space-y-3 text-left">
          <label className="block">
            <span className="mb-2 block text-xs font-black text-[#544D46]">
              大家要怎麼叫你？
            </span>
            <input
              autoComplete="nickname"
              className="group-input"
              maxLength={24}
              onChange={(event) => onNicknameChange(event.target.value)}
              placeholder="例如：最難約的宜倫"
              value={nickname}
            />
          </label>

          {invited && (
            <label className="block">
              <span className="mb-2 block text-xs font-black text-[#544D46]">
                房間代碼
              </span>
              <input
                className="group-input group-code-input"
                inputMode="text"
                maxLength={6}
                onChange={(event) => onCodeChange(event.target.value)}
                value={code}
              />
            </label>
          )}

          {error && (
            <p aria-live="polite" className="group-error" role="alert">
              {error}
            </p>
          )}

          {invited ? (
            <button
              className="primary-button primary-button-large w-full"
              disabled={busy || nickname.trim().length === 0 || code.length !== 6}
              onClick={onJoin}
              type="button"
            >
              <span aria-hidden="true">🙋</span>
              {busy ? "正在擠進房間⋯" : "加入揪團"}
            </button>
          ) : (
            <button
              className="primary-button primary-button-large w-full"
              disabled={busy || nickname.trim().length === 0}
              onClick={onCreate}
              type="button"
            >
              <Icon className="h-5 w-5" name="sparkles" />
              設定這一團
              <span aria-hidden="true" className="ml-auto">→</span>
            </button>
          )}

          {!invited && (
            <div className="relative py-2 text-center">
              <span className="relative z-10 bg-[#FFF8EC] px-3 text-xs font-bold text-[#9B9186]">
                或是加入別人的局
              </span>
              <span className="absolute left-0 right-0 top-1/2 h-px bg-[#E6DACB]" />
            </div>
          )}

          {!invited && (
            <div className="flex gap-2">
              <input
                aria-label="輸入 6 碼房間代碼"
                className="group-input group-code-input min-w-0 flex-1"
                inputMode="text"
                maxLength={6}
                onChange={(event) => onCodeChange(event.target.value)}
                placeholder="AB12CD"
                value={code}
              />
              <button
                className="secondary-button shrink-0 px-5"
                disabled={busy || nickname.trim().length === 0 || code.length !== 6}
                onClick={onJoin}
                type="button"
              >
                加入
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
