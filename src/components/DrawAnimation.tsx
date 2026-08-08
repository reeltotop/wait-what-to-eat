"use client";

import { useEffect, useState } from "react";
import type { Food } from "@/types/food";

const rollingFoods = [
  "拉麵",
  "牛肉麵",
  "咖哩飯",
  "火鍋",
  "滷肉飯",
  "燒肉",
  "壽司",
  "水餃",
  "披薩",
  "漢堡",
];

interface DrawAnimationProps {
  finalFood: Food;
  onComplete: () => void;
}

export default function DrawAnimation({
  finalFood,
  onComplete,
}: DrawAnimationProps) {
  const [displayName, setDisplayName] = useState(rollingFoods[0]);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let finishTimer: ReturnType<typeof setTimeout> | undefined;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      timer = setTimeout(() => {
        setDisplayName(finalFood.name);
        setSettled(true);
      }, 0);
      finishTimer = setTimeout(onComplete, 350);
      return () => {
        clearTimeout(timer);
        clearTimeout(finishTimer);
      };
    }

    const startedAt = Date.now();
    let index = 0;

    const roll = () => {
      const elapsed = Date.now() - startedAt;
      if (elapsed >= 1550) {
        setDisplayName(finalFood.name);
        setSettled(true);
        finishTimer = setTimeout(onComplete, 420);
        return;
      }

      index = (index + 1) % rollingFoods.length;
      setDisplayName(rollingFoods[index]);
      const delay = elapsed < 900 ? 72 : Math.min(190, 80 + (elapsed - 900) / 5);
      timer = setTimeout(roll, delay);
    };

    timer = setTimeout(roll, 60);
    return () => {
      clearTimeout(timer);
      clearTimeout(finishTimer);
    };
  }, [finalFood, onComplete]);

  return (
    <section className="screen-enter flex min-h-full flex-col items-center justify-center px-6 py-16 text-center">
      <div className="relative mb-10">
        <div className="draw-orbit draw-orbit-one">🍜</div>
        <div className="draw-orbit draw-orbit-two">🍛</div>
        <div className="draw-orbit draw-orbit-three">🥟</div>
        <div className="draw-machine">
          <span className="text-5xl" aria-hidden="true">🎰</span>
        </div>
      </div>
      <p className="mb-4 text-sm font-black tracking-[0.2em] text-[#FF6B35]">
        命運運算中
      </p>
      <div className={`draw-window ${settled ? "draw-window-settled" : ""}`}>
        <span key={displayName} className="draw-name">
          {displayName}
        </span>
      </div>
      <p className="mt-5 text-sm font-medium text-[#81776C]">
        {settled ? "欸，好像可以喔。" : "拜託不要又說不想吃⋯"}
      </p>
      <div className="mt-8 flex gap-2" aria-hidden="true">
        <span className="loading-dot" />
        <span className="loading-dot loading-dot-two" />
        <span className="loading-dot loading-dot-three" />
      </div>
    </section>
  );
}
