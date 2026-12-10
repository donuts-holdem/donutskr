import { Card, Tag } from "@/components/apply/primitives";

const INSTAGRAM = "https://www.instagram.com/donuts.holdem/";

export function MembershipIntro() {
  return (
    <>
      <Card className="mt-0">
        <Tag>ABOUT DO:NUTS</Tag>
        <h3 className="mt-4.5! text-xl! leading-relaxed! tracking-title sm:text-about!">
          포커 커뮤니티, 그리고 플랫폼<br />도너츠
        </h3>
        <p>도너츠는 2022년, 포커를 잘하고 싶은 대학생들이 모여 시작한 대학 연합 동아리입니다. 함께 배우고 도전하며, 전국 대학의 포커 동아리들과 교류해 왔습니다.</p>
        <p>DO:NUTS는 도전을 뜻하는 ‘Do’와 포커에서 가장 강한 패를 뜻하는 ‘Nuts’를 합친 이름입니다.</p>
        <p>2026년 11월, 두랩 도너츠 사당에 공간을 마련했습니다. 2027년에는 대학생 포커 커뮤니티이자 플랫폼으로 확장해 나갑니다.</p>
      </Card>

      <section
        aria-labelledby="moments-title"
        className="my-4 rounded-xl border border-orange bg-panel px-3 py-6 sm:rounded-feature sm:p-8"
      >
        <div className="mb-5 px-2 sm:mb-6 sm:px-0">
          <span className="mb-2.5 block text-xs font-bold tracking-eyebrow text-orange">OUR MOMENTS</span>
          <h3 id="moments-title" className="text-base font-bold leading-normal text-ink">도너츠가 함께해 온 순간들</h3>
        </div>
        <div className="mx-auto max-w-feed overflow-hidden rounded-xl border border-line-soft bg-bg shadow-feed">
          <div className="flex items-center justify-between gap-2 border-b border-line-soft px-3 py-3.5 sm:gap-3 sm:px-5 sm:py-4.5">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white sm:size-11">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </span>
              <div>
                <strong className="block text-lead leading-normal text-ink">DO:NUTS</strong>
                <span className="block text-small text-ink-mute">@donuts.holdem</span>
              </div>
            </div>
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center justify-center rounded-md border border-line px-2.5 py-2 text-small font-semibold whitespace-nowrap text-ink-strong hover:border-ink-faint hover:bg-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange sm:px-3.5 sm:text-sm"
            >
              프로필 보기<span className="sr-only"> (인스타그램, 새 창)</span>
            </a>
          </div>
          <iframe
            src={`${INSTAGRAM}embed/`}
            title="도너츠 인스타그램 프로필과 게시물"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media"
            className="block h-feed-compact w-full border-0 bg-bg sm:h-feed"
          />
        </div>
      </section>

      <Card>
        <h3>앞으로 함께할 활동</h3>
        <ActivityGroup title="2026 APL 기간">
          <Activity title="도너츠 팀으로 대회에 도전">
            APL INTERCOLLEGIATE 팀 이벤트, APL × POKERLULU, APL × WPF 등 다양한 팀 이벤트 출전을 준비합니다. 국가대표전으로 이어지는 WPF 서울시티컵은 8인 1팀으로 구성해, 도너츠를 함께 이끌어 갈 분들과 도전할 예정입니다.
          </Activity>
          <Activity title="매주 금·토·일, ROAD TO APL">
            두랩 도너츠 사당에서 APL 티켓에 도전하며 실전 경험을 쌓을 수 있습니다.
          </Activity>
        </ActivityGroup>
        <ActivityGroup title="그 후, 방학부터는">
          <Activity title="함께 배우고 만나는 오프라인 활동">
            대학 리그, 도너츠 스쿨, 딜러 트레이닝, 홀덤 스터디와 친구·동아리 소모임을 위한 자유 대관을 운영할 예정입니다.
          </Activity>
          <Activity title="어디서든 참여하는 온라인 활동">
            일일 퀴즈와 일일 토너먼트, 참가자들과 순위를 겨루는 리더보드를 준비하고 있습니다.
          </Activity>
          <Activity title="나만의 포커 프로필과 대회 동료">
            입상 기록을 인증해 프로필에 남기고, 제휴한 국내외 대회에 함께 출전할 친구와 팀원을 만날 수 있는 기능을 준비합니다.
          </Activity>
        </ActivityGroup>
      </Card>
    </>
  );
}

function ActivityGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6 border-line-soft not-first-of-type:border-t not-first-of-type:pt-6">
      <h4 className="mb-4 text-base font-bold leading-normal text-orange">{title}</h4>
      {children}
    </div>
  );
}

function Activity({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <p>
      <strong className="text-ink-strong">{title}</strong>
      <br />
      {children}
    </p>
  );
}
