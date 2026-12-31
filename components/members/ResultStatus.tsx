import { cn } from "@/lib/utils";

const LABELS = { pending: "검토 중", approved: "승인", rejected: "반려" } as const;

export function ResultStatus({ status }: { status: keyof typeof LABELS }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-pill px-2.5 py-0.5 text-micro font-bold",
        status === "approved" && "bg-orange-ink text-white",
        status === "pending" && "bg-quiet text-ink-soft",
        status === "rejected" && "bg-orange-wash text-error",
      )}
    >
      {LABELS[status]}
    </span>
  );
}
