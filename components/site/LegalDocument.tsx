export function LegalDocument({ title, effective, children }: { title: string; effective: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto w-full max-w-3xl px-5 pt-10 pb-16 sm:px-9 sm:pt-14">
      <h1 className="text-3xl font-bold tracking-title">{title}</h1>
      <p className="mt-2 text-small text-ink-mute">시행일: {effective}</p>
      <div className="rich-text mt-8">{children}</div>
    </article>
  );
}
