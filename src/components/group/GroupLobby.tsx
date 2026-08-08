"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { foods } from "@/data/foods";
import { getGroupRoomUrl } from "@/lib/groupRoom";
import type { GroupSnapshot } from "@/types/group";
import Icon from "@/components/Icon";

interface GroupLobbyProps {
  busy: boolean;
  connected: boolean;
  error: string;
  snapshot: GroupSnapshot;
  userId: string;
  onDraw: () => void;
  onReady: (ready: boolean) => void;
  onVeto: (foodId: number) => void;
}

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const input = document.createElement("textarea");
  input.value = text;
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.appendChild(input);
  input.select();
  document.execCommand("copy");
  input.remove();
}

export default function GroupLobby({
  busy,
  connected,
  error,
  snapshot,
  userId,
  onDraw,
  onReady,
  onVeto,
}: GroupLobbyProps) {
  const [query, setQuery] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [inviteStatus, setInviteStatus] = useState("");
  const { room, participants, vetoes } = snapshot;
  const roomUrl = getGroupRoomUrl(room.code);
  const isHost = room.hostId === userId;
  const me = participants.find((participant) => participant.userId === userId);
  const myVetoes = new Set(
    vetoes.filter((veto) => veto.userId === userId).map((veto) => veto.foodId),
  );
  const allVetoIds = new Set(vetoes.map((veto) => veto.foodId));
  const remainingCount = room.candidateFoodIds.filter(
    (foodId) => !allVetoIds.has(foodId),
  ).length;
  const allReady =
    participants.length >= 2 && participants.every((participant) => participant.ready);
  const canDraw = allReady && remainingCount > 0 && !busy;

  const candidateFoods = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("zh-Hant");
    return foods.filter(
      (food) =>
        room.candidateFoodIds.includes(food.id) &&
        (!normalizedQuery || food.name.toLocaleLowerCase("zh-Hant").includes(normalizedQuery)),
    );
  }, [query, room.candidateFoodIds]);

  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(roomUrl, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 320,
      color: { dark: "#222222", light: "#FFFFFF" },
    }).then((value) => {
      if (active) setQrDataUrl(value);
    });
    return () => {
      active = false;
    };
  }, [roomUrl]);

  const shareInvite = async () => {
    const text = `一起決定等一下吃什麼！房間代碼：${room.code}`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: "等一下吃什麼｜揪團抽籤", text, url: roomUrl });
        setInviteStatus("邀請送出。現在等他們進來嫌。");
      } else {
        await copyText(roomUrl);
        setInviteStatus("揪團連結已複製。");
      }
    } catch (shareError) {
      if (shareError instanceof DOMException && shareError.name === "AbortError") return;
      await copyText(roomUrl);
      setInviteStatus("揪團連結已複製。");
    }
  };

  return (
    <section className="screen-enter flex min-h-full flex-col px-5 pb-7 pt-5 sm:px-7">
      <header className="flex items-center justify-between gap-3">
        <a aria-label="回到首頁" className="icon-button" href="../">
          <Icon className="h-5 w-5" name="arrow-left" />
        </a>
        <div className="text-center">
          <p className="text-[10px] font-black tracking-[0.16em] text-[#8B8176]">房間代碼</p>
          <p className="text-lg font-black tracking-[0.18em] text-[#222]">{room.code}</p>
        </div>
        <span
          className={`group-live-dot ${connected ? "group-live-dot-connected" : ""}`}
          title={connected ? "即時同步中" : "正在重新連線"}
        />
      </header>

      <div className="group-invite-card mt-5">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-black tracking-[0.12em] text-[#7B5AC8]">把朋友叫進來</p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em] text-[#222]">
            掃一下，大家一起嫌
          </h1>
          <button className="mt-4 inline-flex items-center gap-2 text-sm font-black text-[#FF6B35]" onClick={shareInvite} type="button">
            <Icon className="h-4 w-4" name="share" />
            分享揪團連結
          </button>
        </div>
        {qrDataUrl && (
          <div className="group-qr">
            {/* Generated locally from the public room URL. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={`加入房間 ${room.code} 的 QR Code`} height={112} src={qrDataUrl} width={112} />
          </div>
        )}
      </div>

      {inviteStatus && (
        <p aria-live="polite" className="mt-2 text-center text-xs font-bold text-[#6E655C]">
          {inviteStatus}
        </p>
      )}

      <div className="mt-6">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <p className="text-xs font-black tracking-[0.12em] text-[#7B5AC8]">目前成員</p>
            <h2 className="mt-1 text-xl font-black text-[#222]">{participants.length} 人已入座</h2>
          </div>
          <span className="text-xs font-bold text-[#887E73]">
            {participants.filter((participant) => participant.ready).length}/{participants.length} 準備
          </span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {participants.map((participant) => (
            <div className="group-member" key={participant.userId}>
              <span className="group-avatar" aria-hidden="true">
                {participant.userId === room.hostId ? "👑" : "😋"}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-black text-[#38332E]">
                {participant.nickname}
                {participant.userId === userId && "（你）"}
              </span>
              <span className={participant.ready ? "group-ready" : "group-waiting"}>
                {participant.ready ? "好了" : "還在嫌"}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-7 flex-1">
        <div className="mb-3 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black tracking-[0.12em] text-[#FF6B35]">每人限嫌 3 個</p>
            <h2 className="mt-1 text-xl font-black text-[#222]">你今天不想吃什麼？</h2>
          </div>
          <span className="shrink-0 text-xs font-black text-[#7B5AC8]">{myVetoes.size}/3</span>
        </div>
        <input
          className="group-input"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜尋牛肉麵、火鍋⋯"
          type="search"
          value={query}
        />
        <div className="group-veto-list mt-3">
          {candidateFoods.map((food) => {
            const selected = myVetoes.has(food.id);
            const vetoCount = vetoes.filter((veto) => veto.foodId === food.id).length;
            return (
              <button
                aria-pressed={selected}
                className={`group-veto-chip ${selected ? "group-veto-chip-selected" : ""}`}
                disabled={busy || (!selected && myVetoes.size >= 3)}
                key={food.id}
                onClick={() => onVeto(food.id)}
                type="button"
              >
                <span>{food.name}</span>
                {vetoCount > 0 && <small>{vetoCount} 嫌</small>}
              </button>
            );
          })}
          {candidateFoods.length === 0 && (
            <p className="col-span-full py-7 text-center text-sm font-bold text-[#91877C]">
              搜不到。這個可能連命運都沒聽過。
            </p>
          )}
        </div>
        <p className="mt-3 text-center text-xs font-bold text-[#8A8075]">
          合併大家的排除後，還剩 {remainingCount} 個候選。
        </p>
      </div>

      {error && <p className="group-error mt-4" role="alert">{error}</p>}

      <div className="sticky bottom-0 -mx-2 mt-5 bg-gradient-to-t from-[#FFF8EC] via-[#FFF8EC] to-transparent px-2 pb-1 pt-6">
        <button
          className={me?.ready ? "secondary-button w-full" : "primary-button w-full"}
          disabled={busy}
          onClick={() => onReady(!me?.ready)}
          type="button"
        >
          <Icon className="h-5 w-5" name={me?.ready ? "refresh" : "check"} />
          {me?.ready ? "我還想改" : "我排除好了"}
        </button>

        {isHost && (
          <button
            className="group-draw-button mt-3 w-full"
            disabled={!canDraw}
            onClick={onDraw}
            type="button"
          >
            <Icon className="h-5 w-5" name="sparkles" />
            {participants.length < 2
              ? "再等一個人進來"
              : !allReady
                ? "等大家都準備好"
                : remainingCount === 0
                  ? "全部都被嫌完了"
                  : "大家一起抽一次"}
          </button>
        )}

        {!isHost && (
          <p className="mt-3 text-center text-xs font-bold text-[#766D64]">
            {allReady ? "全員就緒，等主持人按下命運。" : "排除完成後按準備，別讓大家等。"}
          </p>
        )}
      </div>
    </section>
  );
}
