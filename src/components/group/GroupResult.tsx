"use client";

import Link from "next/link";
import type { Food } from "@/types/food";
import { getFoodResultUrl } from "@/lib/resultShare";
import Icon from "@/components/Icon";
import ResultShareActions from "@/components/ResultShareActions";

interface GroupResultProps {
  food: Food;
  participantCount: number;
}

export default function GroupResult({ food, participantCount }: GroupResultProps) {
  const resultUrl = getFoodResultUrl(food);

  return (
    <section className="screen-enter flex min-h-full flex-col px-5 pb-7 pt-5 sm:px-7">
      <div className="mb-5 flex items-center justify-between">
        <span className="mode-pill mode-pill-group">👥 {participantCount} 人共同命運</span>
        <span className="rounded-full bg-[#222] px-3 py-2 text-[10px] font-black tracking-[0.12em] text-white">
          只抽一次
        </span>
      </div>

      <div className="result-card relative flex flex-1 flex-col items-center justify-center overflow-hidden px-5 py-10 text-center">
        <div className="result-sun" />
        <div className="relative z-10 flex w-full flex-col items-center">
          <span className="text-5xl" aria-hidden="true">🤝</span>
          <p className="mt-5 text-sm font-black tracking-[0.12em] text-[#7B5AC8]">大家共同決定</p>
          <h1 className="result-title mt-3">{food.name}</h1>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {food.category.slice(0, 2).map((category) => (
              <span className="result-tag" key={category}>{category}</span>
            ))}
            <span className="result-tag">{food.priceLevel.join(" / ")}</span>
          </div>
          <div className="my-7 h-px w-14 bg-[#DDD2C2]" />
          <p className="max-w-[19rem] text-lg font-black leading-7 text-[#302D29]">
            「這麼多人都到齊了，誰再反悔誰自己想晚餐。」
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <ResultShareActions foodName={food.name} resultUrl={resultUrl} />
        <Link className="primary-button w-full" href="/">
          <Icon className="h-5 w-5" name="check" />
          好，回首頁
        </Link>
        <Link className="ghost-button w-full" href="/group/">
          再開一個新團
        </Link>
      </div>
    </section>
  );
}
