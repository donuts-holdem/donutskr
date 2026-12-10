# DO:NUTS

do-nuts.kr. 도너츠 활동 안내, 소셜 로그인 가입, 포커 프로필, 추천 프로그램, APL 참가신청.

| 경로 | 내용 |
| --- | --- |
| `/` | 지금 모집·진행 중 목록, 월간 캘린더, 그 달의 사진 |
| `/activities/[id]` | 활동 소개(위지윅), 사진 갤러리(최대 30장), 카카오톡 참여 링크 |
| `/join` | 카카오·구글 로그인 → 가입정보 → 공지톡방 입장 신청 |
| `/my` | 포커 프로필(사진, 공개 설정, 누적 상금, 이미지 저장), 입상 기록, 정보 수정, 탈퇴 |
| `/u/[id]` | 공개 프로필(회원이 공개 + 운영진 승인) |
| `/programs` | 도너츠·제휴 프로그램 |
| `/apl` | DO:NUTS × APL INTERCOLLEGIATE 참가신청(본선 전까지 메뉴 노출) |
| `/admin` | 가입 신청 시트(승인, CSV), 입상 기록 검토, 활동 관리, APL 신청 |

## Development

Node.js 22 이상. `npm ci` 후 `.env.example`대로 `.env.local`을 채우고 `npm run dev`.
소셜 로그인은 Supabase Auth의 카카오·구글 제공자 설정과 리디렉션 허용 목록
(`<origin>/auth/callback`)이 필요하다.

```sh
npm test && npm run typecheck && npm run lint && npm run build
```

## 구조

```text
app/(site)/          공개 페이지와 회원 페이지
app/admin/           운영진 화면과 server action
app/members/         회원 server action
app/auth/callback/   소셜 로그인 콜백
components/          apply(APL), activities, members, admin, site, ui(shadcn)
lib/                 members, activities, applications, storage, image-upload
supabase/migrations/ 마이그레이션 기록 (적용된 파일은 수정하지 않음)
```
