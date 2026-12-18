"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { requestAdminPasswordReset, type ResetRequestState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { parseRecoveryHash, PASSWORD_MIN, passwordProblem } from "@/lib/admin-password";
import { createBrowserSupabase } from "@/lib/supabase/browser";

type Mode = "checking" | "set" | "request" | "done";

/** 재설정 링크로 들어오면 새 비밀번호를, 아니면 재설정 메일 요청을 보여 준다. */
export function PasswordReset() {
  const [mode, setMode] = useState<Mode>("checking");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createBrowserSupabase();
    let cancelled = false;
    (async () => {
      const recovery = parseRecoveryHash(window.location.hash);
      // 토큰이 주소창·방문 기록에 남지 않게 바로 지운다.
      if (recovery) window.history.replaceState(null, "", window.location.pathname);
      let next: Mode = "request";
      if (recovery?.kind === "session") {
        const { error } = await supabase.auth.setSession(recovery);
        if (error) setNotice("링크가 만료됐거나 이미 쓰였습니다. 재설정 메일을 다시 받아 주세요.");
        else next = "set";
      } else if (recovery?.kind === "error") {
        setNotice("링크가 만료됐거나 이미 쓰였습니다. 재설정 메일을 다시 받아 주세요.");
      } else {
        const { data } = await supabase.auth.getUser();
        if (data.user) next = "set";
      }
      if (!cancelled) setMode(next);
    })();
    return () => { cancelled = true; };
  }, []);

  if (mode === "checking") return <p role="status" className="text-sm text-muted-foreground">확인하는 중…</p>;
  if (mode === "done") {
    return (
      <div role="status" className="space-y-4">
        <p className="text-sm">비밀번호를 바꿨습니다. 다른 기기의 로그인은 모두 끊었습니다.</p>
        <Button asChild className="h-11 w-full"><Link href="/admin">운영진 화면으로</Link></Button>
      </div>
    );
  }
  return (
    <>
      {notice && <p role="alert" className="mb-6 rounded-md border border-destructive/40 px-3 py-2 text-sm text-destructive">{notice}</p>}
      {mode === "set" ? <NewPasswordForm onDone={() => setMode("done")} /> : <RequestForm />}
    </>
  );
}

function NewPasswordForm({ onDone }: { onDone: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const problem = passwordProblem(password, String(form.get("confirm") ?? ""));
    if (problem) return setError(problem);
    setPending(true);
    setError(null);
    const supabase = createBrowserSupabase();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setPending(false);
      return setError(
        updateError.code === "same_password" ? "지금 비밀번호와 다른 비밀번호를 써 주세요."
          : updateError.code === "weak_password" ? "더 길거나 복잡한 비밀번호를 써 주세요."
            : "비밀번호를 바꾸지 못했습니다. 재설정 메일을 다시 받아 주세요.",
      );
    }
    // 재설정 링크나 예전 기기에 남은 세션을 끊는다. 지금 브라우저의 로그인은 남긴다.
    await supabase.auth.signOut({ scope: "others" }).catch(() => null);
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-5" aria-describedby="password-error">
      <div className="space-y-2">
        <Label htmlFor="password">새 비밀번호</Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={PASSWORD_MIN} required className="h-11" aria-describedby="password-hint" />
        <p id="password-hint" className="text-xs text-muted-foreground">{PASSWORD_MIN}자 이상</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirm">새 비밀번호 확인</Label>
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={PASSWORD_MIN} required className="h-11" />
      </div>
      <p id="password-error" role="alert" className="min-h-5 text-sm text-destructive">{error}</p>
      <Button type="submit" disabled={pending} className="h-11 w-full">{pending ? "바꾸는 중…" : "비밀번호 바꾸기"}</Button>
    </form>
  );
}

function RequestForm() {
  const [state, action, pending] = useActionState<ResetRequestState, FormData>(requestAdminPasswordReset, {});
  if (state.sent) {
    return (
      <p role="status" className="text-sm leading-relaxed">
        운영진 이메일이면 재설정 메일을 보냈습니다. 메일의 링크를 <strong>이 브라우저에서</strong> 열어 주세요. 링크는 1시간 동안 쓸 수 있습니다.
      </p>
    );
  }
  return (
    <form action={action} className="space-y-5" aria-describedby="reset-error">
      <div className="space-y-2">
        <Label htmlFor="email">운영진 이메일</Label>
        <Input id="email" name="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={254} required className="h-11" />
      </div>
      <p id="reset-error" role="alert" className="min-h-5 text-sm text-destructive">{state.error}</p>
      <Button type="submit" disabled={pending} className="h-11 w-full">{pending ? "보내는 중…" : "재설정 메일 받기"}</Button>
      <Link href="/admin/login" className="block text-center text-sm text-muted-foreground underline-offset-4 hover:underline">로그인으로 돌아가기</Link>
    </form>
  );
}
