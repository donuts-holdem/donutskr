"use client";

import { useEffect } from "react";
import { isRecoveryRedirect } from "@/lib/admin-password";

/** Supabase 재설정 링크는 사이트 첫 화면으로 돌아온다. 토큰을 그대로 들고 재설정 화면으로 넘긴다. */
export function RecoveryRedirect() {
  useEffect(() => {
    if (isRecoveryRedirect(window.location.hash)) window.location.replace(`/admin/password${window.location.hash}`);
  }, []);
  return null;
}
