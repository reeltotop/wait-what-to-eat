export const FOOD_CATEGORIES = [
  "飯",
  "麵",
  "火鍋",
  "小吃",
  "日式",
  "韓式",
  "中式",
  "泰式",
  "越式",
  "西式",
  "速食",
  "早餐",
  "健康餐",
  "甜點",
  "宵夜",
] as const;

export const PRICE_LEVELS = ["$", "$$", "$$$"] as const;

export const FEELING_OPTIONS = [
  { value: "full", label: "吃飽就好", tag: "吃飽", emoji: "🍚" },
  { value: "happy", label: "想吃爽的", tag: "爽", emoji: "😋" },
  { value: "light", label: "清淡一點", tag: "清淡", emoji: "🌿" },
  { value: "guilty", label: "罪惡一點", tag: "罪惡", emoji: "🔥" },
  { value: "warm", label: "暖暖的", tag: "暖暖的", emoji: "♨️" },
  { value: "cool", label: "涼爽的", tag: "涼爽", emoji: "🧊" },
  { value: "any", label: "完全不知道", tag: null, emoji: "🤷" },
] as const;

export type FoodCategory = (typeof FOOD_CATEGORIES)[number];
export type PriceLevel = (typeof PRICE_LEVELS)[number];
export type FeelingId = (typeof FEELING_OPTIONS)[number]["value"];

export interface Food {
  id: number;
  name: string;
  category: FoodCategory[];
  priceLevel: PriceLevel[];
  tags: string[];
}

export interface FoodFilters {
  budget: PriceLevel | "any";
  feeling: FeelingId;
  categories: FoodCategory[];
}

export interface HistoryEntry {
  foodId: number;
  timestamp: string;
}

export interface StoredFoodData {
  favorites: number[];
  rejected: HistoryEntry[];
  chosen: HistoryEntry[];
}

export const DEFAULT_FILTERS: FoodFilters = {
  budget: "any",
  feeling: "any",
  categories: [...FOOD_CATEGORIES],
};
