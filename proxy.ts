import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

/** 로그인 세션을 갱신한다. 운영진 영역은 세션이 없으면 로그인으로 보낸다. 권한은 requireAdmin·RLS가 확인한다. */
export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const { pathname } = request.nextUrl;

  const publicAdmin = pathname.startsWith("/admin/login") || pathname.startsWith("/admin/password");
  if (pathname.startsWith("/admin") && !publicAdmin && !user) {
    const redirectResponse = NextResponse.redirect(new URL("/admin/login", request.url));
    response.cookies.getAll().forEach(cookie => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  }

  if (pathname.startsWith("/admin") || pathname.startsWith("/my") || pathname.startsWith("/join") || pathname.startsWith("/login")) {
    response.headers.set("Cache-Control", "private, no-store");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.png|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|webp|svg)$).*)"],
};
