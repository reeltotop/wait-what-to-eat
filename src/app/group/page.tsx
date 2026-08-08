import type { Metadata } from "next";
import { Suspense } from "react";
import GroupMode from "@/components/group/GroupMode";

export const metadata: Metadata = {
  title: "揪團決定吃什麼｜等一下吃什麼",
  description: "開一個揪團房間，大家各自排除不想吃的，最後只抽一次。",
};

function GroupLoading() {
  return (
    <section className="flex min-h-full items-center justify-center px-6 text-center">
      <div>
        <p className="text-5xl" aria-hidden="true">👥</p>
        <p className="mt-4 text-sm font-black text-[#7B5AC8]">正在集合大家的意見⋯</p>
      </div>
    </section>
  );
}

export default function GroupPage() {
  return (
    <main className="app-background">
      <div className="app-frame">
        <Suspense fallback={<GroupLoading />}>
          <GroupMode />
        </Suspense>
      </div>
    </main>
  );
}
