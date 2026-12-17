import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { cache } from "react";
import { formatWon } from "@/lib/members/validation";
import { pageMetadata } from "@/lib/site/seo";
import { publicStorageUrl } from "@/lib/storage";
import { createServerSupabase } from "@/lib/supabase/server";

type PublicProfile = {
  id: string;
  name: string;
  school: string;
  avatar_path: string | null;
  total_prize_krw: number;
  results: { id: string; tournament_name: string; rank: number; prize_krw: number; event_date: string | null; field_size: number | null; venue: string | null; is_online: boolean | null }[];
};

const getProfile = cache(async (id: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.rpc("get_public_profile", { p_member: id });
  if (error) throw new Error("프로필을 불러오지 못했습니다.");
  return data as PublicProfile | null;
});

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = await getProfile((await params).id);
  if (!profile) return { title: "포커 프로필" };
  return pageMetadata({
    title: `${profile.name} 포커 프로필`,
    description: `${profile.school} ${profile.name}의 DO:NUTS 포커 프로필. 운영진이 확인한 토너먼트 입상 기록과 총 상금.`,
    path: `/u/${profile.id}`,
  });
}

export default async function PublicProfilePage({ params }: Props) {
  const profile = await getProfile((await params).id);
  if (!profile) notFound();
  const avatar = publicStorageUrl("avatars", profile.avatar_path);
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-10 pb-16 sm:px-9 sm:pt-14">
      <section className="rounded-feature border border-orange p-6 sm:p-10">
        <div className="flex items-center gap-6">
          <div className="relative size-24 shrink-0 overflow-hidden rounded-full bg-quiet sm:size-28">
            {avatar
              ? <Image src={avatar} alt={`${profile.name} 프로필 사진`} fill sizes="112px" className="object-cover" />
              : <span className="grid size-full place-items-center text-3xl font-bold text-ink-faint">{profile.name.slice(0, 1)}</span>}
          </div>
          <div className="min-w-0">
            <h1 className="text-3xl font-bold tracking-title">{profile.name}</h1>
            <p className="mt-1 text-small text-ink-mute">{profile.school}</p>
          </div>
        </div>
        <p className="mt-8 text-micro font-bold tracking-eyebrow text-ink-mute">TOTAL EARNINGS</p>
        <p className="mt-1 text-4xl font-bold tracking-title text-orange-ink tabular-nums">{formatWon(Number(profile.total_prize_krw))}</p>
      </section>
      <section aria-labelledby="public-results" className="mt-10">
        <h2 id="public-results" className="text-xl font-bold tracking-title">입상 기록</h2>
        {profile.results.length === 0 ? (
          <p className="mt-4 text-small text-ink-mute">아직 승인된 입상 기록이 없습니다.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line-soft border-y border-line-soft">
            {profile.results.map(result => (
              <li key={result.id} className="flex items-center gap-4 py-4">
                <span className="w-14 shrink-0 font-bold text-orange-ink tabular-nums">{result.rank}위</span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold break-keep">{result.tournament_name}</p>
                  <p className="text-small text-ink-mute">
                    {[result.event_date?.replaceAll("-", "."), result.venue, result.field_size && `${result.field_size.toLocaleString("ko-KR")}명 참가`, result.is_online === true ? "온라인" : null].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <span className="font-bold tabular-nums">{formatWon(Number(result.prize_krw))}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
