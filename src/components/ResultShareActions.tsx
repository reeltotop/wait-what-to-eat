"use client";

import { useState } from "react";
import Icon from "./Icon";

interface ShareActionProps {
  foodName: string;
  resultUrl: string;
}

interface FacebookShareButtonProps {
  resultUrl: string;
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

export function getFacebookShareUrl(resultUrl: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(resultUrl)}`;
}

export function openFacebookShare(resultUrl: string): void {
  const popup = window.open(
    getFacebookShareUrl(resultUrl),
    "facebook-share",
    "popup=yes,width=600,height=700,noopener,noreferrer",
  );
  popup?.focus();
}

export function FacebookShareButton({
  resultUrl,
  className = "",
}: FacebookShareButtonProps) {
  return (
    <button
      className={`facebook-share-button ${className}`.trim()}
      onClick={() => openFacebookShare(resultUrl)}
      type="button"
    >
      <Icon className="h-5 w-5" name="facebook" />
      分享到 Facebook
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
        <FacebookShareButton className="share-action-wide" resultUrl={resultUrl} />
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
