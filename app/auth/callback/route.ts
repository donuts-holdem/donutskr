import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/** 소셜 로그인(PKCE) 콜백. 같은 사이트 경로로만 돌려보낸다. */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/join";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/join";
  if (code) {
    const supabase = await createServerSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  }
  // 재설정 링크가 만료됐거나 다른 브라우저에서 열렸으면 재설정 화면에서 다시 요청하게 한다.
  if (safeNext.startsWith("/admin/password")) return NextResponse.redirect(new URL("/admin/password#error=link", url.origin));
  if (safeNext.startsWith("/my")) return NextResponse.redirect(new URL("/login?error=login", url.origin));
  return NextResponse.redirect(new URL("/join?error=login", url.origin));
}
