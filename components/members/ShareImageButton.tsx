"use client";

import { useState } from "react";

type ShareResult = { tournament_name: string; rank: number; prize_krw: number; event_date: string | null };

const W = 1080;
const H = 1350;
const ORANGE = "#ee5d0c";
const INK = "#101010";
const MUTE = "#707070";
const LINE = "#eeeeee";
const FONT = '"Wanted Sans Variable", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function fitText(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (context.measureText(text).width <= maxWidth) return text;
  let cut = text;
  while (cut.length > 1 && context.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
  return `${cut}…`;
}

/** 프로필 사진·입상 기록·누적 상금을 4:5 이미지(1080×1350, 인스타그램 피드 비율)로 그린다. */
export async function drawProfileImage(input: { name: string; school: string; avatarUrl: string | null; total: number; results: ShareResult[] }) {
  // 캔버스는 웹폰트를 기다리지 않으므로, 그릴 글자가 든 분할 파일을 먼저 받아 둔다.
  const text = [input.name, input.school, "누적 상금 입상 기록 아직 승인된 기록이 없습니다 외 건 위 원 do-nuts.kr 0123456789,₩",
    ...input.results.map(result => result.tournament_name)].join(" ");
  await Promise.all(["400", "700"].map(weight => document.fonts.load(`${weight} 32px "Wanted Sans Variable"`, text).catch(() => [])));
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, W, H);
  c.strokeStyle = ORANGE;
  c.lineWidth = 6;
  c.strokeRect(48, 48, W - 96, H - 96);

  const logo = await loadImage("/donuts-logo.png").catch(() => null);
  if (logo) c.drawImage(logo, 80, 64, 220, 220 * (logo.height / logo.width));

  // 프로필 사진(원형)
  const cx = 200, cy = 400, r = 110;
  c.save();
  c.beginPath();
  c.arc(cx, cy, r, 0, Math.PI * 2);
  c.closePath();
  c.fillStyle = "#f2f2f2";
  c.fill();
  c.clip();
  const avatar = input.avatarUrl ? await loadImage(input.avatarUrl).catch(() => null) : null;
  if (avatar) {
    const s = Math.max((r * 2) / avatar.width, (r * 2) / avatar.height);
    c.drawImage(avatar, cx - (avatar.width * s) / 2, cy - (avatar.height * s) / 2, avatar.width * s, avatar.height * s);
  } else {
    c.fillStyle = "#999999";
    c.font = `bold 96px ${FONT}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(input.name.slice(0, 1), cx, cy + 4);
  }
  c.restore();

  c.textAlign = "left";
  c.textBaseline = "alphabetic";
  c.fillStyle = INK;
  c.font = `bold 64px ${FONT}`;
  c.fillText(fitText(c, input.name, 600), 350, 390);
  c.fillStyle = MUTE;
  c.font = `32px ${FONT}`;
  c.fillText(fitText(c, input.school, 600), 352, 446);

  c.fillStyle = MUTE;
  c.font = `bold 26px ${FONT}`;
  c.fillText("누적 상금", 100, 600);
  c.fillStyle = ORANGE;
  c.font = `bold 96px ${FONT}`;
  c.fillText(`₩${input.total.toLocaleString("ko-KR")}`, 96, 700);

  c.fillStyle = INK;
  c.font = `bold 30px ${FONT}`;
  c.fillText("입상 기록", 100, 800);
  const rows = input.results.slice(0, 6);
  rows.forEach((result, index) => {
    const y = 860 + index * 66;
    c.strokeStyle = LINE;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(100, y - 44);
    c.lineTo(W - 100, y - 44);
    c.stroke();
    c.fillStyle = ORANGE;
    c.font = `bold 30px ${FONT}`;
    c.fillText(`${result.rank}위`, 100, y);
    c.fillStyle = INK;
    c.font = `30px ${FONT}`;
    c.fillText(fitText(c, result.tournament_name, 520), 220, y);
    c.textAlign = "right";
    c.font = `bold 30px ${FONT}`;
    c.fillText(`${result.prize_krw.toLocaleString("ko-KR")}원`, W - 100, y);
    c.textAlign = "left";
  });
  if (rows.length === 0) {
    c.fillStyle = MUTE;
    c.font = `28px ${FONT}`;
    c.fillText("아직 승인된 입상 기록이 없습니다.", 100, 860);
  }
  if (input.results.length > rows.length) {
    c.fillStyle = MUTE;
    c.font = `26px ${FONT}`;
    c.fillText(`외 ${input.results.length - rows.length}건`, 100, 860 + rows.length * 66);
  }

  c.fillStyle = MUTE;
  c.font = `24px ${FONT}`;
  c.textAlign = "right";
  c.fillText("do-nuts.kr", W - 80, H - 80);
  return canvas;
}

export function ShareImageButton(props: Parameters<typeof drawProfileImage>[0]) {
  const [state, setState] = useState<"idle" | "drawing" | "error">("idle");

  async function save() {
    setState("drawing");
    try {
      const canvas = await drawProfileImage(props);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("toBlob failed");
      const file = new File([blob], "donuts-profile.png", { type: "image/png" });
      // 휴대폰(터치)에서는 공유 시트로 사진 앱에 저장하고, 데스크톱에서는 바로 내려받는다.
      const touch = window.matchMedia("(pointer: coarse)").matches;
      if (touch && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] }).catch(() => null);
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = file.name;
        link.click();
        URL.revokeObjectURL(url);
      }
      setState("idle");
    } catch {
      setState("error");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={save}
        disabled={state === "drawing"}
        aria-busy={state === "drawing"}
        className="inline-flex min-h-12 items-center rounded-pill bg-ink px-7 text-sm font-bold text-white transition-colors hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange disabled:cursor-wait"
      >
        {state === "drawing" ? "이미지 만드는 중…" : "프로필 이미지 저장"}
      </button>
      {state === "error" && <p role="alert" className="mt-2 text-xs text-error">이미지를 만들지 못했습니다. 다시 시도해 주세요.</p>}
    </div>
  );
}
