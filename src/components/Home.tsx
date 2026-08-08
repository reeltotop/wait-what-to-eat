"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { foods } from "@/data/foods";
import {
  filterFoods,
  pickWeightedFood,
  relaxFiltersUntilMatch,
} from "@/lib/foodPicker";
import {
  addChosenFood,
  addRejectedFood,
  getStoredFoodData,
  toggleFavorite,
} from "@/lib/storage";
import { DEFAULT_FILTERS } from "@/types/food";
import type { Food, FoodFilters } from "@/types/food";
import Confetti from "./Confetti";
import DrawAnimation from "./DrawAnimation";
import FilterPanel from "./FilterPanel";
import FoodResult from "./FoodResult";
import History from "./History";
import Icon from "./Icon";
import ShareCard from "./ShareCard";

type Screen = "home" | "filters" | "drawing" | "result" | "empty";
type Mode = "normal" | "fate";

const snarkLines = [
  "不要再滑了，就這個。",
  "你都問到這裡了，就別反悔。",
  "人生已經夠難了，午餐就不要再想。",
  "命運都幫你選好了。",
  "再嫌等等又要餓一個小時。",
  "你不是不知道吃什麼，你只是每個都不要。",
];

function getSnark(foodId: number, rerollCount: number) {
  if (rerollCount >= 8) return "你不是選擇障礙，你是全部都嫌。";
  if (rerollCount >= 5) return "你是不是其實心裡已經有答案？";
  if (rerollCount >= 3) return "要求很多喔。";
  return snarkLines[(foodId + rerollCount) % snarkLines.length];
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("home");
  const [mode, setMode] = useState<Mode>("normal");
  const [filters, setFilters] = useState<FoodFilters>({
    ...DEFAULT_FILTERS,
    categories: [...DEFAULT_FILTERS.categories],
  });
  const [excludedIds, setExcludedIds] = useState<number[]>([]);
  const [pendingFood, setPendingFood] = useState<Food | null>(null);
  const [currentFood, setCurrentFood] = useState<Food | null>(null);
  const [rerollCount, setRerollCount] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [historyVersion, setHistoryVersion] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const confettiTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      if (confettiTimer.current) clearTimeout(confettiTimer.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  const startMode = (nextMode: Mode) => {
    setMode(nextMode);
    setFilters({
      ...DEFAULT_FILTERS,
      categories: [...DEFAULT_FILTERS.categories],
    });
    setExcludedIds([]);
    setPendingFood(null);
    setCurrentFood(null);
    setRerollCount(0);
    setAccepted(false);
    setScreen("filters");
  };

  const drawWith = useCallback(
    (
      nextFilters: FoodFilters,
      nextExcludedIds: number[],
      avoidFoodId?: number,
    ) => {
      const exclusions = avoidFoodId
        ? [...new Set([...nextExcludedIds, avoidFoodId])]
        : nextExcludedIds;
      let candidates = filterFoods(foods, nextFilters, exclusions);

      if (candidates.length === 0 && avoidFoodId) {
        candidates = filterFoods(foods, nextFilters, nextExcludedIds);
      }

      const selected = pickWeightedFood(
        candidates,
        getStoredFoodData().chosen,
      );

      if (!selected) {
        setPendingFood(null);
        setScreen("empty");
        return;
      }

      setPendingFood(selected);
      setAccepted(false);
      setScreen("drawing");
    },
    [],
  );

  const handleInitialDraw = () => {
    drawWith(filters, excludedIds);
  };

  const finishDrawing = useCallback(() => {
    if (!pendingFood) return;
    setCurrentFood(pendingFood);
    setIsFavorite(getStoredFoodData().favorites.includes(pendingFood.id));
    setScreen("result");
  }, [pendingFood]);

  const handleRedraw = () => {
    if (!currentFood || mode === "fate") return;
    setRerollCount((count) => count + 1);
    drawWith(filters, excludedIds, currentFood.id);
  };

  const handleReject = () => {
    if (!currentFood || mode === "fate") return;
    addRejectedFood(currentFood.id);
    setHistoryVersion((version) => version + 1);
    const nextExcludedIds = [...new Set([...excludedIds, currentFood.id])];
    setExcludedIds(nextExcludedIds);
    setRerollCount((count) => count + 1);
    showToast(`${currentFood.name} 已移出本輪候選。`);
    drawWith(filters, nextExcludedIds);
  };

  const handleRelax = () => {
    const relaxedResult = relaxFiltersUntilMatch(foods, filters, excludedIds);
    setFilters(relaxedResult.filters);
    setExcludedIds(relaxedResult.excludedIds);
    const relaxedText = relaxedResult.relaxed.length
      ? `已放寬：${relaxedResult.relaxed.join("、")}`
      : "條件已經很鬆了，再試一次。";
    showToast(relaxedText);
    drawWith(relaxedResult.filters, relaxedResult.excludedIds);
  };

  const handleFavorite = () => {
    if (!currentFood) return;
    const favorite = toggleFavorite(currentFood.id);
    setIsFavorite(favorite);
    setHistoryVersion((version) => version + 1);
    showToast(favorite ? "已收藏，這個有入選你的愛。" : "已取消收藏。");
  };

  const handleAccept = () => {
    if (!currentFood || accepted) return;
    addChosenFood(currentFood.id);
    setAccepted(true);
    setHistoryVersion((version) => version + 1);
    setShowConfetti(true);
    if (confettiTimer.current) clearTimeout(confettiTimer.current);
    confettiTimer.current = setTimeout(() => setShowConfetti(false), 1900);
  };

  const returnHome = () => {
    setScreen("home");
    setCurrentFood(null);
    setPendingFood(null);
    setExcludedIds([]);
    setRerollCount(0);
    setAccepted(false);
    setShareOpen(false);
  };

  return (
    <main className="app-background">
      <div className="app-frame">
        {screen === "home" && (
          <section className="screen-enter flex min-h-full flex-col px-5 pb-7 pt-5 sm:px-8">
            <header className="flex items-center justify-between">
              <div className="brand-mark">
                <span aria-hidden="true">🥢</span>
                <span>決餐神器</span>
              </div>
              <button
                aria-label="查看歷史紀錄"
                className="icon-button relative"
                onClick={() => setHistoryOpen(true)}
                type="button"
              >
                <Icon className="h-5 w-5" name="history" />
                {historyVersion > 0 && <span className="notification-dot" />}
              </button>
            </header>

            <div className="flex flex-1 flex-col items-center justify-center pb-7 pt-10 text-center sm:pb-10">
              <div className="hero-visual" aria-hidden="true">
                <span className="hero-blob" />
                <span className="hero-food hero-food-main">🍜</span>
                <span className="hero-food hero-food-one">🍙</span>
                <span className="hero-food hero-food-two">🥟</span>
                <span className="hero-food hero-food-three">🍔</span>
                <span className="hero-spark hero-spark-one">✦</span>
                <span className="hero-spark hero-spark-two">✦</span>
              </div>

              <p className="mb-3 mt-7 rounded-full bg-white px-4 py-2 text-xs font-black tracking-[0.12em] text-[#FF6B35] shadow-sm">
                每天最難的一題
              </p>
              <h1 className="max-w-[22rem] text-[2.85rem] font-black leading-[1.02] tracking-[-0.065em] text-[#222] sm:text-[3.3rem]">
                等一下
                <br />
                <span className="relative inline-block text-[#FF6B35]">
                  吃什麼？
                  <svg
                    aria-hidden="true"
                    className="absolute -bottom-2 left-0 w-full"
                    fill="none"
                    viewBox="0 0 220 15"
                  >
                    <path
                      d="M5 10c50-8 143-8 210 0"
                      stroke="#FFD166"
                      strokeLinecap="round"
                      strokeWidth="9"
                    />
                  </svg>
                </span>
              </h1>
              <p className="mt-7 text-base font-bold text-[#696159]">
                不知道就不要想了，交給命運。
              </p>

              <div className="mt-8 w-full space-y-3">
                <button
                  className="primary-button primary-button-large w-full"
                  onClick={() => startMode("normal")}
                  type="button"
                >
                  <Icon className="h-5 w-5" name="sparkles" />
                  開始抽
                  <span aria-hidden="true" className="ml-auto">→</span>
                </button>

                <button
                  className="fate-button w-full"
                  onClick={() => startMode("fate")}
                  type="button"
                >
                  <span className="fate-icon" aria-hidden="true">⚡</span>
                  <span className="text-left">
                    <strong>命運模式</strong>
                    <small>只能抽一次，抽到就去吃。</small>
                  </span>
                  <span aria-hidden="true" className="ml-auto text-lg">→</span>
                </button>

                <Link className="group-button w-full" href="/group/">
                  <span className="group-button-icon" aria-hidden="true">👥</span>
                  <span className="text-left">
                    <strong>揪團決定</strong>
                    <small>大家都嫌完，再一起抽一次。</small>
                  </span>
                  <span aria-hidden="true" className="ml-auto text-lg">→</span>
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[11px] font-bold text-[#81786E]">
                <span>✓ 免登入</span>
                <span>✓ 10 秒決定</span>
                <span>✓ {foods.length} 種選擇</span>
              </div>
            </div>

            <p className="text-center text-[11px] font-bold tracking-[0.08em] text-[#AAA094]">
              專治「都可以，但這個不要」
            </p>
          </section>
        )}

        {screen === "filters" && (
          <FilterPanel
            filters={filters}
            mode={mode}
            onBack={() => setScreen("home")}
            onChange={setFilters}
            onSubmit={handleInitialDraw}
          />
        )}

        {screen === "drawing" && pendingFood && (
          <DrawAnimation finalFood={pendingFood} onComplete={finishDrawing} />
        )}

        {screen === "result" && currentFood && (
          <FoodResult
            accepted={accepted}
            food={currentFood}
            isFavorite={isFavorite}
            mode={mode}
            onAccept={handleAccept}
            onFavorite={handleFavorite}
            onHome={returnHome}
            onRedraw={handleRedraw}
            onReject={handleReject}
            onShare={() => setShareOpen(true)}
            rerollCount={rerollCount}
            snark={getSnark(currentFood.id, rerollCount)}
          />
        )}

        {screen === "empty" && (
          <section className="screen-enter flex min-h-full flex-col items-center justify-center px-7 py-14 text-center">
            <div className="empty-face" aria-hidden="true">😵‍💫</div>
            <p className="mt-7 text-xs font-black tracking-[0.14em] text-[#FF6B35]">
              命運也沒辦法
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-[-0.04em] text-[#222]">
              條件太多了啦，
              <br />
              放寬一點。
            </h1>
            <p className="mt-4 max-w-xs text-sm font-medium leading-6 text-[#766D64]">
              錢要少、又要清淡、還只吃一種。你這不是抽籤，是出考題。
            </p>
            <div className="mt-9 w-full space-y-3">
              <button className="primary-button w-full" onClick={handleRelax} type="button">
                <Icon className="h-5 w-5" name="sparkles" />
                幫我放寬條件
              </button>
              <button
                className="secondary-button w-full"
                onClick={() => setScreen("filters")}
                type="button"
              >
                我自己回去改
              </button>
            </div>
          </section>
        )}

        <History
          isOpen={historyOpen}
          onClose={() => setHistoryOpen(false)}
          refreshKey={historyVersion}
        />
        {currentFood && (
          <ShareCard
            food={currentFood}
            isOpen={shareOpen}
            onClose={() => setShareOpen(false)}
          />
        )}
        {showConfetti && <Confetti />}
        {toast && (
          <div aria-live="polite" className="toast-message" role="status">
            {toast}
          </div>
        )}
      </div>
    </main>
  );
}
