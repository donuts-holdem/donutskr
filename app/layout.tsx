import type { Metadata, Viewport } from "next";
import "@/app/globals.css";

const title = "함께하는 즐거운 성장 DO:NUTS";
const description = "도너츠 스쿨과 DO:NUTS × APL INTERCOLLEGIATE 소개 및 참가신청.";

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
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col overflow-x-clip">{children}</body>
    </html>
  );
}
