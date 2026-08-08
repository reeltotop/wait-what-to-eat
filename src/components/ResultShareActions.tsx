"use client";

import { useState } from "react";
import { getLineShareUrl } from "@/lib/resultShare";
import Icon from "./Icon";

interface ShareActionProps {
  foodName: string;
  resultUrl: string;
}

interface LineShareButtonProps {
  resultUrl: string;
  foodName: string;
  className?: string;
}

function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text);
  }

  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  document.body.appendChild(textArea);
  textArea.select();
  document.execCommand("copy");
  textArea.remove();
  return Promise.resolve();
}

export function openLineShare(resultUrl: string, foodName: string): void {
  const popup = window.open(
    getLineShareUrl(resultUrl, foodName),
    "line-share",
    "popup=yes,width=600,height=700,noopener,noreferrer",
  );
  popup?.focus();
}

export function LineShareButton({
  resultUrl,
  foodName,
  className = "",
}: LineShareButtonProps) {
  return (
    <button
      className={`line-share-button ${className}`.trim()}
      onClick={() => openLineShare(resultUrl, foodName)}
      type="button"
    >
      <Icon className="h-5 w-5" name="share" />
      用 LINE 傳送
    </button>
  );
}

export default function ResultShareActions({
  foodName,
  resultUrl,
}: ShareActionProps) {
  const [status, setStatus] = useState("");
  const title = `我今天抽到${foodName}！`;
  const text = `你今天適合吃：${foodName}\n不知道等一下吃什麼？換你來抽。`;

  const handleCopy = async () => {
    try {
      await copyText(resultUrl);
      setStatus("結果連結已複製。快去讓朋友評評理。");
    } catch {
      setStatus("複製失敗，請長按網址手動複製。");
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator.share !== "function") {
      await handleCopy();
      return;
    }

    try {
      await navigator.share({ title, text, url: resultUrl });
      setStatus("分享完成。好了，真的去吃吧。");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      await handleCopy();
    }
  };

  return (
    <div>
      <div className="share-action-grid">
        <LineShareButton
          className="share-action-wide"
          foodName={foodName}
          resultUrl={resultUrl}
        />
        <button className="secondary-button" onClick={handleCopy} type="button">
          <Icon className="h-5 w-5" name="copy" />
          複製連結
        </button>
        <button
          className="secondary-button"
          onClick={handleNativeShare}
          type="button"
        >
          <Icon className="h-5 w-5" name="share" />
          分享
        </button>
      </div>
      {status && (
        <p
          aria-live="polite"
          className="mt-3 text-center text-xs font-bold text-[#6A6259]"
          role="status"
        >
          {status}
        </p>
      )}
    </div>
  );
}
