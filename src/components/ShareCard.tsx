"use client";

import { useEffect } from "react";
import type { Food } from "@/types/food";
import { getFoodOgImageUrl, getFoodResultUrl } from "@/lib/resultShare";
import Icon from "./Icon";
import ResultShareActions from "./ResultShareActions";

interface ShareCardProps {
  food: Food;
  isOpen: boolean;
  onClose: () => void;
}

export default function ShareCard({ food, isOpen, onClose }: ShareCardProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resultUrl = getFoodResultUrl(food);
  const imageUrl = getFoodOgImageUrl(food);

  return (
    <div
      aria-labelledby="share-title"
      aria-modal="true"
      className="modal-backdrop modal-backdrop-centered"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
    >
      <section className="share-dialog">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-black tracking-[0.12em] text-[#FF6B35]">
              社群預覽準備好了
            </p>
            <h2 className="mt-1 text-xl font-black" id="share-title">
              把命運丟給朋友看
            </h2>
          </div>
          <button
            aria-label="關閉分享卡"
            className="icon-button"
            onClick={onClose}
            type="button"
          >
            <Icon className="h-5 w-5" name="close" />
          </button>
        </div>

        <div className="share-preview mt-4">
          {/* Public crawler-readable asset; native img keeps this preview simple. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={`今天吃什麼？結果是${food.name}`}
            className="block h-auto w-full"
            height={630}
            src={imageUrl}
            width={1200}
          />
        </div>

        <p className="mt-3 text-center text-xs font-bold leading-5 text-[#6A6259]">
          LINE 會傳送公開結果頁與結果文字，不會上傳瀏覽器暫存圖片。
        </p>

        <div className="mt-4">
          <ResultShareActions foodName={food.name} resultUrl={resultUrl} />
        </div>
      </section>
    </div>
  );
}
