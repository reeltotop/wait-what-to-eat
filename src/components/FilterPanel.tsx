import {
  FEELING_OPTIONS,
  FOOD_CATEGORIES,
} from "@/types/food";
import type {
  FeelingId,
  FoodCategory,
  FoodFilters,
  PriceLevel,
} from "@/types/food";
import Icon from "./Icon";

interface FilterPanelProps {
  mode: "normal" | "fate" | "group";
  filters: FoodFilters;
  onChange: (filters: FoodFilters) => void;
  onBack: () => void;
  onSubmit: () => void;
}

const budgetOptions: Array<{
  value: PriceLevel | "any";
  symbol: string;
  label: string;
}> = [
  { value: "$", symbol: "$", label: "100 元內" },
  { value: "$$", symbol: "$$", label: "100～300 元" },
  { value: "$$$", symbol: "$$$", label: "300 元以上" },
  { value: "any", symbol: "∞", label: "隨便" },
];

export default function FilterPanel({
  mode,
  filters,
  onChange,
  onBack,
  onSubmit,
}: FilterPanelProps) {
  const allCategoriesSelected =
    filters.categories.length === FOOD_CATEGORIES.length;

  const updateBudget = (budget: PriceLevel | "any") => {
    onChange({ ...filters, budget });
  };

  const updateFeeling = (feeling: FeelingId) => {
    onChange({ ...filters, feeling });
  };

  const toggleCategory = (category: FoodCategory) => {
    const isSelected = filters.categories.includes(category);
    onChange({
      ...filters,
      categories: isSelected
        ? filters.categories.filter((item) => item !== category)
        : [...filters.categories, category],
    });
  };

  const toggleAll = () => {
    onChange({
      ...filters,
      categories: allCategoriesSelected ? [] : [...FOOD_CATEGORIES],
    });
  };

  return (
    <section className="screen-enter flex min-h-full flex-col px-5 pb-5 pt-4 sm:px-7">
      <div className="mb-7 flex items-center justify-between">
        <button
          aria-label="回到首頁"
          className="icon-button"
          onClick={onBack}
          type="button"
        >
          <Icon className="h-5 w-5" name="arrow-left" />
        </button>
        <span
          className={`mode-pill ${mode === "fate" ? "mode-pill-fate" : ""} ${mode === "group" ? "mode-pill-group" : ""}`}
        >
          {mode === "fate"
            ? "⚡ 命運模式"
            : mode === "group"
              ? "👥 揪團條件"
              : "✨ 一般模式"}
        </span>
        <span aria-hidden="true" className="h-11 w-11" />
      </div>

      <div className="mb-7">
        <p className="mb-2 text-sm font-bold text-[#FF6B35]">差不多就好</p>
        <h1 className="text-[2rem] font-black leading-tight tracking-[-0.04em] text-[#222]">
          給命運一點線索
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#6F675E]">
          不用想太久，憑直覺按就對了。
        </p>
      </div>

      <div className="space-y-8">
        <fieldset>
          <legend className="filter-title">
            <span className="filter-number">1</span>
            預算大概多少？
          </legend>
          <div className="grid grid-cols-2 gap-2.5">
            {budgetOptions.map((option) => {
              const selected = filters.budget === option.value;
              return (
                <button
                  aria-pressed={selected}
                  className={`choice-card ${selected ? "choice-card-selected" : ""}`}
                  key={option.value}
                  onClick={() => updateBudget(option.value)}
                  type="button"
                >
                  <span className="text-lg font-black text-[#FF6B35]">
                    {option.symbol}
                  </span>
                  <span className="text-sm font-bold">{option.label}</span>
                  {selected && (
                    <span className="choice-check">
                      <Icon className="h-3.5 w-3.5" name="check" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="filter-title">
            <span className="filter-number">2</span>
            今天想吃什麼感覺？
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {FEELING_OPTIONS.map((option) => {
              const selected = filters.feeling === option.value;
              return (
                <button
                  aria-pressed={selected}
                  className={`filter-chip ${selected ? "filter-chip-selected" : ""}`}
                  key={option.value}
                  onClick={() => updateFeeling(option.value)}
                  type="button"
                >
                  <span aria-hidden="true">{option.emoji}</span>
                  {option.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <div className="mb-3 flex items-center justify-between gap-4">
            <legend className="filter-title mb-0">
              <span className="filter-number">3</span>
              食物類型
            </legend>
            <button
              className="shrink-0 text-xs font-bold text-[#FF6B35] underline decoration-2 underline-offset-4"
              onClick={toggleAll}
              type="button"
            >
              {allCategoriesSelected ? "全部取消" : "全部都可以"}
            </button>
          </div>
          <p className="mb-3 text-xs font-medium text-[#8C8379]">
            可複選 · 目前選了 {filters.categories.length} 種
          </p>
          <div className="flex flex-wrap gap-2">
            {FOOD_CATEGORIES.map((category) => {
              const selected = filters.categories.includes(category);
              return (
                <button
                  aria-pressed={selected}
                  className={`category-chip ${selected ? "category-chip-selected" : ""}`}
                  key={category}
                  onClick={() => toggleCategory(category)}
                  type="button"
                >
                  {category}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="sticky bottom-0 -mx-2 mt-8 bg-gradient-to-t from-[#FFF8EC] via-[#FFF8EC] to-transparent px-2 pb-1 pt-6">
        <button className="primary-button w-full" onClick={onSubmit} type="button">
          <Icon className="h-5 w-5" name="sparkles" />
          {mode === "fate"
            ? "讓命運決定"
            : mode === "group"
              ? "建立揪團房間"
              : "幫我決定"}
        </button>
      </div>
    </section>
  );
}
