import { FEELING_OPTIONS, FOOD_CATEGORIES } from "@/types/food";
import type { Food, FoodFilters, HistoryEntry } from "@/types/food";

export function filterFoods(
  allFoods: Food[],
  filters: FoodFilters,
  excludedIds: number[] = [],
): Food[] {
  const excluded = new Set(excludedIds);
  const feelingTag = FEELING_OPTIONS.find(
    (option) => option.value === filters.feeling,
  )?.tag;

  return allFoods.filter((food) => {
    if (excluded.has(food.id)) return false;
    if (
      filters.budget !== "any" &&
      !food.priceLevel.includes(filters.budget)
    ) {
      return false;
    }
    if (feelingTag && !food.tags.includes(feelingTag)) return false;
    if (filters.categories.length === 0) return false;

    return food.category.some((category) =>
      filters.categories.includes(category),
    );
  });
}

export function pickWeightedFood(
  candidates: Food[],
  chosenHistory: HistoryEntry[],
  random: () => number = Math.random,
): Food | null {
  if (candidates.length === 0) return null;

  const chosenCounts = chosenHistory.reduce<Map<number, number>>((counts, entry) => {
    counts.set(entry.foodId, (counts.get(entry.foodId) ?? 0) + 1);
    return counts;
  }, new Map());

  const weighted = candidates.map((food) => ({
    food,
    weight: 1 + Math.min(chosenCounts.get(food.id) ?? 0, 4) * 0.25,
  }));
  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
  let cursor = random() * totalWeight;

  for (const item of weighted) {
    cursor -= item.weight;
    if (cursor <= 0) return item.food;
  }

  return weighted.at(-1)?.food ?? null;
}

export interface RelaxedFiltersResult {
  filters: FoodFilters;
  excludedIds: number[];
  relaxed: string[];
}

export function relaxFiltersUntilMatch(
  allFoods: Food[],
  currentFilters: FoodFilters,
  currentExcludedIds: number[],
): RelaxedFiltersResult {
  let filters: FoodFilters = {
    ...currentFilters,
    categories: [...currentFilters.categories],
  };
  let excludedIds = [...currentExcludedIds];
  const relaxed: string[] = [];

  const hasMatch = () => filterFoods(allFoods, filters, excludedIds).length > 0;

  if (filters.categories.length === 0) {
    filters = { ...filters, categories: [...FOOD_CATEGORIES] };
    relaxed.push("食物類型");
  }
  if (hasMatch()) return { filters, excludedIds, relaxed };

  if (filters.feeling !== "any") {
    filters = { ...filters, feeling: "any" };
    relaxed.push("想吃的感覺");
  }
  if (hasMatch()) return { filters, excludedIds, relaxed };

  if (filters.budget !== "any") {
    filters = { ...filters, budget: "any" };
    relaxed.push("預算");
  }
  if (hasMatch()) return { filters, excludedIds, relaxed };

  if (filters.categories.length < FOOD_CATEGORIES.length) {
    filters = { ...filters, categories: [...FOOD_CATEGORIES] };
    relaxed.push("食物類型");
  }
  if (hasMatch()) return { filters, excludedIds, relaxed };

  if (excludedIds.length > 0) {
    excludedIds = [];
    relaxed.push("本輪拒絕清單");
  }

  return { filters, excludedIds, relaxed };
}
