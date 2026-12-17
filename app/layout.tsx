import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "@/app/globals.css";

/** 모든 페이지가 쓰는 Wanted Sans 묶음(라틴 + 자주 쓰는 한글). CSS를 읽기 전에 받아 글자 바뀜을 줄인다. */
const COMMON_FONT_SPLITS = [90, 84, 85, 86, 87, 88];

const title = "함께하는 즐거운 성장 DO:NUTS";
const description = "대학생 포커 클럽 도너츠. 대회·모임 일정과 사진, 카카오·구글 가입, 운영진이 확인한 포커 프로필.";

export const metadata: Metadata = {
  metadataBase: new URL("https://do-nuts.kr"),
  title,
  description,
  openGraph: { type: "website", title, description, url: "/", images: "/donuts-logo.png" },
  twitter: { card: "summary_large_image", title, description, images: "/donuts-logo.png" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  for (const split of COMMON_FONT_SPLITS) {
    preload(`/fonts/wanted-sans/WantedSansVariable.split.${split}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col overflow-x-clip">{children}</body>
    </html>
  );
}
