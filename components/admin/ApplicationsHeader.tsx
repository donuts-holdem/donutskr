import { Button } from "@/components/ui/button";

export function ApplicationsHeader({ title, count, exportHref, description }: {
  title: string;
  count: number;
  exportHref: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-title">
          {title} <span className="text-primary tabular-nums">{count}</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {count > 0 && (
        <Button asChild variant="outline">
          <a href={exportHref} download>CSV 내려받기</a>
        </Button>
      )}
    </div>
  );
}
