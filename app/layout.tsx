import type { Metadata, Viewport } from "next";
import "@/app/globals.css";
import { JsonLd } from "@/components/site/JsonLd";
import { OG_IMAGE, organizationJsonLd, SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site/seo";

const base = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: { default: "DO:NUTS · 대학생 포커 클럽 도너츠", template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, locale: "ko_KR", images: OG_IMAGE },
  twitter: { card: "summary_large_image", images: OG_IMAGE },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col overflow-x-clip">
        <JsonLd data={organizationJsonLd(base)} />
        {children}
      </body>
    </html>
  );
}
