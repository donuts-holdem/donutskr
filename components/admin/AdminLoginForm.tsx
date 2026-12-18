"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAdmin, type LoginState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminLoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAdmin, {});
  return (
    <form action={action} className="space-y-5" aria-describedby="login-error">
      <div className="space-y-2">
        <Label htmlFor="email">이메일</Label>
        <Input id="email" name="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={254} required className="h-11" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">비밀번호</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" maxLength={256} required className="h-11" />
      </div>
      <p id="login-error" role="alert" className="min-h-5 text-sm text-destructive">{state.error}</p>
      <Button type="submit" disabled={pending} className="h-11 w-full">
        {pending ? "로그인 중…" : "로그인"}
      </Button>
      <Link href="/admin/password" className="block text-center text-sm text-muted-foreground underline-offset-4 hover:underline">비밀번호를 잊었나요?</Link>
    </form>
  );
}
