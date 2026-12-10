# DO:NUTS

do-nuts.kr 신청 사이트. 한 페이지에 두 탭이 있다.

- **APL INTERCOLLEGIATE** (기본, `/#apl`): DO:NUTS × APL INTERCOLLEGIATE 소개, 상세 안내,
  개인정보 동의, 팀 정보, 예선 가능 일정 선택, 완료.
- **DO:NUTS 가입신청** (`/#join`): 도너츠 소개·인스타그램·활동 계획, 개인정보 동의,
  가입정보, 카카오톡 공지방 안내.

신청은 Supabase `apl_applications`, `membership_applications`에 저장된다.
운영진은 `/admin`(가입신청)과 `/admin/apl`(APL 참가신청)에서 목록을 보고, CSV로 내려받고,
개별 신청을 삭제한다.

## Development

Node.js 22 이상. `npm ci` 후 `.env.example`대로 `.env.local`을 채우고 `npm run dev`.

```sh
npm test          # vitest
npm run typecheck
npm run lint
npm run build
```

## 구조

```text
app/page.tsx              공개 페이지 (서버에서 APL 일정 마감 계산)
app/apply/actions.ts      신청 저장 server action
app/admin/                운영진 로그인, 신청 목록, CSV 내보내기
components/apply/         신청 흐름과 정적 안내 본문
components/admin/         어드민 전용 컴포넌트
hooks/                    클라이언트 hook (완료 기억, 해시 탭, 숫자 포맷, 단계 포커스)
lib/applications/         검증, APL 일정, 어드민 조회·CSV
supabase/migrations/      마이그레이션 기록 (적용된 파일은 수정하지 않음)
```

APL 예선 일정이나 신청 마감이 바뀌면 `lib/applications/apl-schedule.ts`만 고친다.
날짜가 지난 슬롯은 자동으로 마감된다.
