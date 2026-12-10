"use client";

import { useState, useTransition } from "react";
import { deleteResult } from "@/app/members/actions";

export function DeleteResultButton({ id, name }: { id: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className="text-small text-ink-mute underline-offset-2 hover:text-error hover:underline">
        삭제<span className="sr-only"> ({name})</span>
      </button>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-small">
      <span>정말 지울까요?</span>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(async () => {
          const result = await deleteResult(id);
          if (result.error) setError(result.error);
        })}
        className="font-bold text-error underline-offset-2 hover:underline"
      >
        {pending ? "삭제 중…" : "삭제"}
      </button>
      <button type="button" onClick={() => setConfirming(false)} className="text-ink-mute hover:underline">취소</button>
      {error && <span role="alert" className="text-error">{error}</span>}
    </span>
  );
}
