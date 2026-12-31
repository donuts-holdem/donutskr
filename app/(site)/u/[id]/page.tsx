import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PortraitCard } from "@/components/members/PortraitCard";
import { ProfileTable } from "@/components/members/ProfileTable";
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
    <>
      <ProfileTable
        name={profile.name}
        detail={profile.school}
        total={Number(profile.total_prize_krw)}
        approvedCount={profile.results.length}
        card={<PortraitCard name={profile.name} url={avatar} />}
      />
      <section aria-labelledby="public-results" className="mx-auto grid w-full max-w-page gap-x-12 gap-y-6 px-5 pt-12 pb-20 sm:px-9 sm:pt-16 sm:pb-28 lg:grid-cols-3">
        <h2 id="public-results" className="text-2xl font-bold tracking-title sm:text-step">입상 기록</h2>
        {profile.results.length === 0 ? (
          <p className="border-t border-line pt-5 text-base text-ink-soft lg:col-span-2">아직 승인된 입상 기록이 없습니다.</p>
        ) : (
          <ul className="divide-y divide-line border-y border-line lg:col-span-2">
            {profile.results.map(result => (
              <li key={result.id} className="flex items-baseline gap-4 py-5 sm:gap-6">
                <span className="w-16 shrink-0 text-xl font-bold tracking-title whitespace-nowrap text-orange-ink tabular-nums sm:w-24 sm:text-2xl">{result.rank}위</span>
                <div className="min-w-0 flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-6">
                  <div className="min-w-0">
                    <p className="font-bold break-keep">{result.tournament_name}</p>
                    <p className="mt-1 text-small text-ink-mute break-keep">
                      {[result.event_date?.replaceAll("-", "."), result.venue, result.field_size && `${result.field_size.toLocaleString("ko-KR")}명 참가`, result.is_online === true ? "온라인" : null].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <p className="mt-2 shrink-0 font-bold tabular-nums sm:mt-0">{formatWon(Number(result.prize_krw))}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
