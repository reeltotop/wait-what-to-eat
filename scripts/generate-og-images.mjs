import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { foods } from "../src/data/foods.ts";
import { getFoodResultId } from "../src/lib/resultShare.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = path.join(root, "public", "og");

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function createCard(food) {
  const foodName = escapeXml(food.name);
  const foodFontSize = food.name.length >= 8 ? 108 : food.name.length >= 6 ? 126 : 150;

  return Buffer.from(`
    <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
      <rect width="1200" height="630" fill="#FFF8EC"/>
      <circle cx="1090" cy="70" r="170" fill="#FFD166"/>
      <circle cx="85" cy="610" r="150" fill="#FF6B35"/>
      <rect x="76" y="65" width="1048" height="500" rx="56" fill="#FFFFFF" stroke="#F1E3D1" stroke-width="4"/>
      <rect x="126" y="111" width="224" height="55" rx="28" fill="#FFF0DE"/>
      <text x="238" y="149" text-anchor="middle" fill="#FF6B35" font-family="Microsoft JhengHei, Noto Sans TC, sans-serif" font-size="26" font-weight="900">今天吃什麼？</text>
      <text x="600" y="238" text-anchor="middle" fill="#776D62" font-family="Microsoft JhengHei, Noto Sans TC, sans-serif" font-size="34" font-weight="800">今天命運決定</text>
      <text x="600" y="398" text-anchor="middle" fill="#222222" font-family="Microsoft JhengHei, Noto Sans TC, sans-serif" font-size="${foodFontSize}" font-weight="900">${foodName}</text>
      <path d="M475 448H725" stroke="#E9DACA" stroke-width="4" stroke-linecap="round"/>
      <text x="600" y="504" text-anchor="middle" fill="#FF6B35" font-family="Microsoft JhengHei, Noto Sans TC, sans-serif" font-size="35" font-weight="900">你今天就吃這個！</text>
      <text x="600" y="548" text-anchor="middle" fill="#8E8378" font-family="Microsoft JhengHei, Noto Sans TC, sans-serif" font-size="22" font-weight="700">不知道吃什麼？換你來抽</text>
    </svg>
  `);
}

await mkdir(outputDirectory, { recursive: true });

const ids = foods.map(getFoodResultId);
if (new Set(ids).size !== ids.length) {
  throw new Error("Result ID collision detected. Change the result ID strategy before publishing.");
}

await Promise.all(
  foods.map(async (food) => {
    const target = path.join(outputDirectory, `${getFoodResultId(food)}.png`);
    await sharp(createCard(food)).png({ compressionLevel: 9 }).toFile(target);
  }),
);

console.log(`Generated ${foods.length} Open Graph images in ${outputDirectory}`);
