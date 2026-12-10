import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivityForm } from "@/components/admin/ActivityForm";
import { DeleteActivityButton } from "@/components/admin/DeleteActivityButton";
import { PhotoManager } from "@/components/admin/PhotoManager";
import { getAdminActivity } from "@/lib/applications/admin";
import { publicStorageUrl } from "@/lib/storage";

export default async function EditActivityPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const activity = await getAdminActivity((await params).id);
  if (!activity) notFound();
  const { saved } = await searchParams;
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin/activities" className="text-sm text-muted-foreground hover:text-foreground">← 활동 목록</Link>
          <h1 className="mt-2 text-2xl font-bold tracking-title">{activity.title}</h1>
        </div>
        <Link href={`/activities/${activity.id}`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline" target="_blank">사이트에서 보기 ↗</Link>
      </div>
      {saved && <p role="status" className="mb-6 rounded-md bg-accent px-4 py-3 text-sm text-accent-foreground">저장했습니다.</p>}
      <ActivityForm key={activity.id} activity={activity} />
      <div className="mt-12 border-t pt-8">
        <PhotoManager
          activityId={activity.id}
          photos={activity.activity_photos}
          urls={Object.fromEntries(activity.activity_photos.map(photo => [photo.id, publicStorageUrl("activity-photos", photo.path)!]))}
        />
      </div>
      <div className="mt-12 flex justify-end border-t pt-8">
        <DeleteActivityButton id={activity.id} title={activity.title} />
      </div>
    </>
  );
}
