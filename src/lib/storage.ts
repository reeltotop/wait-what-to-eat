import type { HistoryEntry, StoredFoodData } from "@/types/food";

const STORAGE_KEY = "wait-what-to-eat:v1";
const EMPTY_DATA: StoredFoodData = {
  favorites: [],
  rejected: [],
  chosen: [],
};
const MAX_HISTORY_ITEMS = 50;

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<HistoryEntry>;
  return typeof entry.foodId === "number" && typeof entry.timestamp === "string";
}

function sanitizeData(value: unknown): StoredFoodData {
  if (!value || typeof value !== "object") return { ...EMPTY_DATA };
  const data = value as Partial<StoredFoodData>;

  return {
    favorites: Array.isArray(data.favorites)
      ? data.favorites.filter((id): id is number => typeof id === "number")
      : [],
    rejected: Array.isArray(data.rejected)
      ? data.rejected.filter(isHistoryEntry).slice(0, MAX_HISTORY_ITEMS)
      : [],
    chosen: Array.isArray(data.chosen)
      ? data.chosen.filter(isHistoryEntry).slice(0, MAX_HISTORY_ITEMS)
      : [],
  };
}

export function getStoredFoodData(): StoredFoodData {
  if (typeof window === "undefined") return { ...EMPTY_DATA };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeData(JSON.parse(raw)) : { ...EMPTY_DATA };
  } catch {
    return { ...EMPTY_DATA };
  }
}

function saveStoredFoodData(data: StoredFoodData): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage can be unavailable in private browsing. The app remains usable.
  }
}

export function toggleFavorite(foodId: number): boolean {
  const data = getStoredFoodData();
  const isFavorite = data.favorites.includes(foodId);
  data.favorites = isFavorite
    ? data.favorites.filter((id) => id !== foodId)
    : [foodId, ...data.favorites];
  saveStoredFoodData(data);
  return !isFavorite;
}

function addHistoryEntry(type: "rejected" | "chosen", foodId: number): void {
  const data = getStoredFoodData();
  data[type] = [
    { foodId, timestamp: new Date().toISOString() },
    ...data[type],
  ].slice(0, MAX_HISTORY_ITEMS);
  saveStoredFoodData(data);
}

export function addRejectedFood(foodId: number): void {
  addHistoryEntry("rejected", foodId);
}

export function addChosenFood(foodId: number): void {
  addHistoryEntry("chosen", foodId);
}
