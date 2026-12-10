import { ActivityForm } from "@/components/admin/ActivityForm";

export default function NewActivityPage() {
  return (
    <>
      <h1 className="mb-2 text-2xl font-bold tracking-title">새 활동</h1>
      <p className="mb-8 text-sm text-muted-foreground">만든 뒤 사진을 올릴 수 있습니다(최대 30장).</p>
      <ActivityForm />
    </>
  );
}
