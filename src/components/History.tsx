"use client";

import { useEffect, useState } from "react";
import { foods } from "@/data/foods";
import { getStoredFoodData } from "@/lib/storage";
import type { HistoryEntry, StoredFoodData } from "@/types/food";
import Icon from "./Icon";

interface HistoryProps {
  isOpen: boolean;
  refreshKey: number;
  onClose: () => void;
}

type Tab = "chosen" | "favorites" | "rejected";

const emptyData: StoredFoodData = {
  favorites: [],
  rejected: [],
  chosen: [],
};

const foodMap = new Map(foods.map((food) => [food.id, food]));

function formatDate(timestamp: string) {
  return new Intl.DateTimeFormat("zh-TW", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export default function History({ isOpen, refreshKey, onClose }: HistoryProps) {
  const [tab, setTab] = useState<Tab>("chosen");
  const data = isOpen && refreshKey >= 0 ? getStoredFoodData() : emptyData;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const renderHistoryEntries = (
    entries: HistoryEntry[],
    emptyTitle: string,
    emptyCopy: string,
  ) => {
    if (entries.length === 0) {
      return <EmptyState title={emptyTitle} copy={emptyCopy} />;
    }

    return entries.map((entry, index) => {
      const food = foodMap.get(entry.foodId);
      if (!food) return null;
      return (
        <div className="history-row" key={`${entry.timestamp}-${index}`}>
          <div className="history-food-icon" aria-hidden="true">
            {tab === "rejected" ? "🙅" : "🍽️"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-black text-[#282521]">{food.name}</p>
            <p className="mt-0.5 text-xs font-medium text-[#91877A]">
              {formatDate(entry.timestamp)}
            </p>
          </div>
          <span className="rounded-full bg-[#FFF4E2] px-2.5 py-1 text-[11px] font-bold text-[#A35C35]">
            {food.category[0]}
          </span>
        </div>
      );
    });
  };

  return (
    <div
      aria-labelledby="history-title"
      aria-modal="true"
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
    >
      <section className="bottom-sheet">
        <div className="sheet-handle" />
        <div className="flex items-center justify-between px-5 pb-4 pt-1 sm:px-7">
          <div>
            <p className="text-xs font-black tracking-[0.12em] text-[#FF6B35]">
              你的飲食黑歷史
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-[-0.03em]" id="history-title">
              最近都吃了什麼
            </h2>
          </div>
          <button
            aria-label="關閉歷史紀錄"
            className="icon-button"
            onClick={onClose}
            type="button"
          >
            <Icon className="h-5 w-5" name="close" />
          </button>
        </div>

        <div className="history-tabs mx-5 sm:mx-7" role="tablist">
          {(
            [
              ["chosen", "吃過"],
              ["favorites", "收藏"],
              ["rejected", "拒絕"],
            ] as const
          ).map(([value, label]) => (
            <button
              aria-selected={tab === value}
              className={tab === value ? "history-tab-active" : ""}
              key={value}
              onClick={() => setTab(value)}
              role="tab"
              type="button"
            >
              {label}
              <span>
                {value === "favorites" ? data.favorites.length : data[value].length}
              </span>
            </button>
          ))}
        </div>

        <div className="history-list px-5 pb-7 pt-4 sm:px-7">
          {tab === "chosen" &&
            renderHistoryEntries(
              data.chosen,
              "還沒有成交紀錄",
              "按下「就它了！」之後，會出現在這裡。",
            )}
          {tab === "rejected" &&
            renderHistoryEntries(
              data.rejected,
              "目前還沒嫌棄任何東西",
              "很好，你今天看起來不太挑。",
            )}
          {tab === "favorites" &&
            (data.favorites.length === 0 ? (
              <EmptyState
                title="收藏還空空的"
                copy="抽到喜歡的，記得按一下愛心。"
              />
            ) : (
              data.favorites.map((foodId) => {
                const food = foodMap.get(foodId);
                if (!food) return null;
                return (
                  <div className="history-row" key={foodId}>
                    <div className="history-food-icon" aria-hidden="true">❤️</div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-black text-[#282521]">{food.name}</p>
                      <p className="mt-0.5 text-xs font-medium text-[#91877A]">
                        {food.category.slice(0, 2).join(" · ")}
                      </p>
                    </div>
                  </div>
                );
              })
            ))}
        </div>
      </section>
    </div>
  );
}

function EmptyState({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center px-6 text-center">
      <span className="mb-3 text-4xl" aria-hidden="true">🍽️</span>
      <p className="font-black text-[#403B35]">{title}</p>
      <p className="mt-1.5 text-sm leading-6 text-[#91877A]">{copy}</p>
    </div>
  );
}
