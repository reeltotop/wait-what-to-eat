"use client";

import { useEffect, useRef, useState } from "react";
import type { Food } from "@/types/food";
import Icon from "./Icon";

interface ShareCardProps {
  food: Food;
  isOpen: boolean;
  onClose: () => void;
}

function drawCard(canvas: HTMLCanvasElement, food: Food) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const { width, height } = canvas;
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#FFF8EC";
  context.fillRect(0, 0, width, height);

  context.fillStyle = "#FFD166";
  context.beginPath();
  context.arc(905, 230, 210, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#FF6B35";
  context.beginPath();
  context.arc(105, 1700, 240, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#FFFFFF";
  context.beginPath();
  context.roundRect(95, 230, 890, 1430, 70);
  context.fill();

  context.textAlign = "center";
  context.fillStyle = "#FF6B35";
  context.font = "900 58px Arial, sans-serif";
  context.fillText("等一下吃什麼？", width / 2, 400);

  context.fillStyle = "#7B7268";
  context.font = "700 38px Arial, sans-serif";
  context.fillText("今天命運決定：", width / 2, 640);

  context.fillStyle = "#222222";
  const fontSize = food.name.length > 7 ? 96 : 126;
  context.font = `900 ${fontSize}px Arial, sans-serif`;
  context.fillText(`「${food.name}」`, width / 2, 870);

  context.strokeStyle = "#F0E3D2";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(335, 1010);
  context.lineTo(745, 1010);
  context.stroke();

  context.fillStyle = "#34302C";
  context.font = "800 44px Arial, sans-serif";
  context.fillText("不要再選了，去吃。", width / 2, 1160);

  context.fillStyle = "#A19990";
  context.font = "600 28px Arial, sans-serif";
  context.fillText("一個專治選擇障礙的抽籤工具", width / 2, 1505);
}

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  document.body.appendChild(textArea);
  textArea.select();
  document.execCommand("copy");
  textArea.remove();
}

export default function ShareCard({ food, isOpen, onClose }: ShareCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState("");
  const canShare = typeof navigator !== "undefined" && "share" in navigator;

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    drawCard(canvasRef.current, food);
  }, [food, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resultText = `等一下吃什麼？\n今天命運決定：${food.name}\n不要再選了，去吃。`;

  const handleClose = () => {
    setStatus("");
    onClose();
  };

  const handleCopy = async () => {
    try {
      await copyText(resultText);
      setStatus("已複製，現在可以到處昭告天下了。");
    } catch {
      setStatus("複製失敗，請手動截圖這張卡片。");
    }
  };

  const handleShare = async () => {
    if (!canvasRef.current || !("share" in navigator)) {
      await handleCopy();
      return;
    }

    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current?.toBlob(resolve, "image/png"),
      );
      const file = blob
        ? new File([blob], `今天吃-${food.name}.png`, { type: "image/png" })
        : null;

      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: "等一下吃什麼？",
          text: resultText,
          files: [file],
        });
      } else {
        await navigator.share({ title: "等一下吃什麼？", text: resultText });
      }
      setStatus("分享完成。好了，真的去吃吧。");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      await handleCopy();
    }
  };

  return (
    <div
      aria-labelledby="share-title"
      aria-modal="true"
      className="modal-backdrop modal-backdrop-centered"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
      role="dialog"
    >
      <section className="share-dialog">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-black tracking-[0.12em] text-[#FF6B35]">
              可以發限動了
            </p>
            <h2 className="mt-1 text-xl font-black" id="share-title">
              分享命運的決定
            </h2>
          </div>
          <button
            aria-label="關閉分享卡"
            className="icon-button"
            onClick={handleClose}
            type="button"
          >
            <Icon className="h-5 w-5" name="close" />
          </button>
        </div>

        <div className="mx-auto mt-4 w-[210px] overflow-hidden rounded-[1.6rem] shadow-[0_18px_45px_rgba(72,43,20,0.18)] sm:w-[240px]">
          <canvas
            aria-label={`分享卡片：今天命運決定吃${food.name}`}
            className="block aspect-[9/16] h-auto w-full"
            height={1920}
            ref={canvasRef}
            width={1080}
          />
        </div>

        {status && (
          <p aria-live="polite" className="mt-3 text-center text-xs font-bold text-[#6A6259]">
            {status}
          </p>
        )}

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <button className="primary-button" onClick={handleShare} type="button">
            <Icon className="h-5 w-5" name={canShare ? "share" : "copy"} />
            {canShare ? "分享結果卡" : "複製結果文字"}
          </button>
          <button className="secondary-button" onClick={handleCopy} type="button">
            <Icon className="h-5 w-5" name="copy" />
            複製文字
          </button>
        </div>
      </section>
    </div>
  );
}
