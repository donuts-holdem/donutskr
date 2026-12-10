"use client";

import { useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

type Provider = "kakao" | "google";

const PROVIDERS: { id: Provider; label: string; className: string; mark: React.ReactNode }[] = [
  {
    id: "kakao",
    label: "카카오로 계속하기",
    className: "bg-kakao text-kakao-ink hover:brightness-95",
    mark: (
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" className="fill-current">
        <path d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77l-.95 3.48c-.08.3.26.54.52.37l4.13-2.74c.54.08 1.09.12 1.64.12 5.52 0 10-3.58 10-8S17.52 3 12 3Z" />
      </svg>
    ),
  },
  {
    id: "google",
    label: "구글로 계속하기",
    className: "border border-line bg-bg text-ink hover:bg-quiet",
    mark: (
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5Z" />
        <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7Z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44Z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5Z" />
      </svg>
    ),
  },
];

export function SocialLoginButtons({ next = "/join" }: { next?: string }) {
  const [pending, setPending] = useState<Provider | null>(null);
  const [error, setError] = useState("");

  async function signIn(provider: Provider) {
    setPending(provider);
    setError("");
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    const { error: signInError } = await createBrowserSupabase().auth.signInWithOAuth({ provider, options: { redirectTo } });
    if (signInError) {
      setPending(null);
      setError("로그인을 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
  }

  return (
    <div className="space-y-3">
      {PROVIDERS.map(provider => (
        <button
          key={provider.id}
          type="button"
          onClick={() => signIn(provider.id)}
          disabled={pending !== null}
          aria-busy={pending === provider.id}
          className={cn(
            "flex h-13 w-full items-center justify-center gap-3 rounded-xl text-lead font-bold transition disabled:cursor-wait disabled:opacity-60",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange",
            provider.className,
          )}
        >
          {provider.mark}
          {pending === provider.id ? "이동 중…" : provider.label}
        </button>
      ))}
      <p role="alert" className="min-h-4 text-xs text-error">{error}</p>
    </div>
  );
}
