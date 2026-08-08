import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/resultShare";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(`${getSiteUrl()}/`),
  title: "等一下吃什麼｜專治選擇障礙",
  description: "不知道下一餐吃什麼？選幾個條件，讓命運直接幫你決定。",
  openGraph: {
    type: "website",
    locale: "zh_TW",
    siteName: "等一下吃什麼",
    title: "等一下吃什麼｜專治選擇障礙",
    description: "不知道下一餐吃什麼？選幾個條件，讓命運直接幫你決定。",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
