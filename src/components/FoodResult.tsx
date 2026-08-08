import type { Food } from "@/types/food";
import { getFoodResultUrl } from "@/lib/resultShare";
import Icon from "./Icon";
import { LineShareButton } from "./ResultShareActions";

interface FoodResultProps {
  food: Food;
  mode: "normal" | "fate";
  rerollCount: number;
  snark: string;
  isFavorite: boolean;
  accepted: boolean;
  onFavorite: () => void;
  onAccept: () => void;
  onRedraw: () => void;
  onReject: () => void;
  onShare: () => void;
  onHome: () => void;
}

const categoryEmoji: Record<string, string> = {
  飯: "🍚",
  麵: "🍜",
  火鍋: "🍲",
  小吃: "🥟",
  日式: "🍣",
  韓式: "🥘",
  中式: "🥢",
  泰式: "🌶️",
  越式: "🌿",
  西式: "🍽️",
  速食: "🍔",
  早餐: "🍳",
  健康餐: "🥗",
  甜點: "🍰",
  宵夜: "🌙",
};

export default function FoodResult({
  food,
  mode,
  rerollCount,
  snark,
  isFavorite,
  accepted,
  onFavorite,
  onAccept,
  onRedraw,
  onReject,
  onShare,
  onHome,
}: FoodResultProps) {
  const emoji = categoryEmoji[food.category[0]] ?? "🍽️";
  const resultUrl = getFoodResultUrl(food);

  return (
    <section className="screen-enter flex min-h-full flex-col px-5 pb-6 pt-5 sm:px-7">
      <div className="mb-5 flex items-center justify-between">
        <span
          className={`mode-pill ${mode === "fate" ? "mode-pill-fate" : ""}`}
        >
          {mode === "fate" ? "⚡ 命運模式" : "✨ 命運出手了"}
        </span>
        <button
          aria-label={isFavorite ? "取消收藏" : "加入收藏"}
          aria-pressed={isFavorite}
          className={`heart-button ${isFavorite ? "heart-button-active" : ""}`}
          onClick={onFavorite}
          type="button"
        >
          <Icon
            className="h-5 w-5"
            fill={isFavorite ? "currentColor" : "none"}
            name="heart"
          />
        </button>
      </div>

      <div className="result-card relative flex flex-1 flex-col items-center justify-center overflow-hidden px-5 py-10 text-center">
        <div className="result-sun" />
        <div className="relative z-10 flex w-full flex-col items-center">
          {mode === "fate" && (
            <p className="mb-4 rounded-full bg-[#222] px-4 py-2 text-xs font-black tracking-[0.08em] text-white">
              命運已經決定。
            </p>
          )}
          <span className="result-emoji" aria-hidden="true">
            {emoji}
          </span>
          <p className="mt-5 text-base font-black text-[#6F675E]">今天就吃</p>
          <h1 className="result-title">{food.name}</h1>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {food.category.slice(0, 2).map((category) => (
              <span className="result-tag" key={category}>
                {category}
              </span>
            ))}
            <span className="result-tag">
              {food.priceLevel.join(" / ")}
            </span>
          </div>
          <div className="my-7 h-px w-14 bg-[#DDD2C2]" />
          <p className="max-w-[19rem] text-lg font-black leading-7 text-[#302D29]">
            「{accepted ? "成交。現在就出發，別再打開別的 App。" : snark}」
          </p>
          {rerollCount > 0 && !accepted && mode === "normal" && (
            <p className="mt-3 text-xs font-bold text-[#9A8F82]">
              已經重抽 {rerollCount} 次了，冷靜。
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {accepted ? (
          <button className="primary-button w-full" onClick={onHome} type="button">
            <Icon className="h-5 w-5" name="check" />
            好，回首頁
          </button>
        ) : (
          <button className="primary-button w-full" onClick={onAccept} type="button">
            <Icon className="h-5 w-5" name="check" />
            就它了！
          </button>
        )}

        <LineShareButton
          className="w-full"
          foodName={food.name}
          resultUrl={resultUrl}
        />

        <button className="secondary-button w-full" onClick={onShare} type="button">
          <Icon className="h-5 w-5" name="share" />
          分享、複製結果連結
        </button>

        {!accepted && mode === "normal" && (
          <>
            <button className="ghost-button w-full" onClick={onRedraw} type="button">
              <Icon className="h-4 w-4" name="refresh" />
              不服，再抽一次
            </button>
            <button
              className="reject-button w-full"
              onClick={onReject}
              type="button"
            >
              我今天不想吃這個
            </button>
          </>
        )}

        {!accepted && (
          <button
            className="mt-1 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold text-[#6F675E] transition hover:bg-white/70 hover:text-[#222] active:scale-[0.98]"
            onClick={onHome}
            type="button"
          >
            <Icon className="h-4 w-4" name="arrow-left" />
            回到首頁
          </button>
        )}
      </div>
    </section>
  );
}
