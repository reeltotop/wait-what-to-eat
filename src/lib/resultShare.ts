import type { Food } from "@/types/food";

const DEFAULT_SITE_URL = "https://reeltotop.github.io/wait-what-to-eat";

function normalizeSiteUrl(url: string): string {
  return url.replace(/\/+$/, "");
}

export function getSiteUrl(): string {
  return normalizeSiteUrl(
    process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL,
  );
}

export function getFoodResultId(food: Pick<Food, "name">): string {
  let hash = 2166136261;

  for (let index = 0; index < food.name.length; index += 1) {
    hash ^= food.name.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(36).padStart(7, "0");
}

export function getFoodByResultId(
  foods: Food[],
  resultId: string,
): Food | undefined {
  return foods.find((food) => getFoodResultId(food) === resultId);
}

export function getFoodResultUrl(food: Pick<Food, "name">): string {
  return `${getSiteUrl()}/result/${getFoodResultId(food)}/`;
}

export function getFoodOgImageUrl(food: Pick<Food, "name">): string {
  return `${getSiteUrl()}/og/${getFoodResultId(food)}.png`;
}

export function getLineShareUrl(resultUrl: string, foodName: string): string {
  const text = `我今天抽到${foodName}！不知道等一下吃什麼？換你來抽。`;
  return `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(resultUrl)}&text=${encodeURIComponent(text)}`;
}
