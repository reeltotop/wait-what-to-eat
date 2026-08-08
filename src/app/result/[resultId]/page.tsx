import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ResultShareActions from "@/components/ResultShareActions";
import { foods } from "@/data/foods";
import {
  getFoodByResultId,
  getFoodOgImageUrl,
  getFoodResultId,
  getFoodResultUrl,
} from "@/lib/resultShare";

interface ResultPageProps {
  params: Promise<{ resultId: string }>;
}

const description = "不知道等一下吃什麼？來抽看看你今天該吃什麼。";

export const dynamicParams = false;

export function generateStaticParams() {
  return foods.map((food) => ({ resultId: getFoodResultId(food) }));
}

export async function generateMetadata({
  params,
}: ResultPageProps): Promise<Metadata> {
  const { resultId } = await params;
  const food = getFoodByResultId(foods, resultId);

  if (!food) {
    return {
      title: "這個結果被命運吃掉了｜等一下吃什麼",
      description,
    };
  }

  const title = `我今天抽到${food.name}！`;
  const resultUrl = getFoodResultUrl(food);
  const imageUrl = getFoodOgImageUrl(food);

  return {
    title,
    description,
    alternates: { canonical: resultUrl },
    openGraph: {
      type: "website",
      locale: "zh_TW",
      siteName: "等一下吃什麼",
      title,
      description,
      url: resultUrl,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: `今天吃什麼？${food.name}。你今天就吃這個！`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ResultPage({ params }: ResultPageProps) {
  const { resultId } = await params;
  const food = getFoodByResultId(foods, resultId);

  if (!food) notFound();

  const resultUrl = getFoodResultUrl(food);

  return (
    <main className="app-background">
      <div className="app-frame">
        <section className="screen-enter flex min-h-full flex-col px-5 pb-7 pt-5 sm:px-8">
          <header className="flex items-center justify-between">
            <div className="brand-mark">
              <span aria-hidden="true">🥢</span>
              <span>決餐神器</span>
            </div>
            <span className="mode-pill">朋友的命運結果</span>
          </header>

          <div className="result-card relative mt-5 flex flex-1 flex-col items-center justify-center overflow-hidden px-5 py-10 text-center">
            <div className="result-sun" />
            <div className="relative z-10 flex w-full flex-col items-center">
              <p className="text-sm font-black tracking-[0.12em] text-[#6F675E]">
                你今天適合吃
              </p>
              <h1 className="result-title mt-5">{food.name}</h1>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {food.category.slice(0, 2).map((category) => (
                  <span className="result-tag" key={category}>
                    {category}
                  </span>
                ))}
                <span className="result-tag">{food.priceLevel.join(" / ")}</span>
              </div>
              <div className="my-7 h-px w-14 bg-[#DDD2C2]" />
              <p className="max-w-[19rem] text-lg font-black leading-7 text-[#302D29]">
                「命運都幫你選好了。不要再滑了，就這個。」
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <Link className="primary-button w-full" href="/">
              換我來抽
              <span aria-hidden="true" className="ml-auto">→</span>
            </Link>
            <ResultShareActions foodName={food.name} resultUrl={resultUrl} />
          </div>
        </section>
      </div>
    </main>
  );
}
