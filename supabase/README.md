# Database migrations

`0038` 기준 public 스키마.

- `apl_applications` (0036): APL 신청 접수함. `membership_applications`는 0039에서 지운다.
- `members`, `tournament_results`, `activities`, `activity_photos` (0038)와 버킷 `activity-photos`(공개), `avatars`(공개), `evidence`(비공개). 0040에서 삭제용 SELECT 정책을 더했다.
- `admin_emails` + `is_admin()`: 운영진 권한
- `membership_auth_limits` + `consume_member_auth_attempt()`: 어드민 로그인 시도 제한
- pg_cron `donuts-apl-applications-retention`: 2026-12-28 0시(KST) 이후 APL 신청 삭제

프로덕션 히스토리는 timestamp 버전에 숫자 파일명을 이름으로 기록한다.
`supabase db push`로 옛 마이그레이션을 다시 적용하지 않는다. 새 마이그레이션은
백업 후 Management API(`POST /v1/projects/{ref}/database/migrations`)나 Supabase MCP의
`apply_migration`으로 하나씩 적용한다. 적용된 파일은 고치지 않는다.

`0037`은 CLASS 테이블 35개와 함수 78개를 지운다. 배포된 앱이 그 테이블을 쓰는 동안에는
적용하지 않는다. 새 앱을 배포한 직후에 적용한다.

운영진 추가: Supabase Auth에 계정을 만들고 `public.admin_emails`에 이메일을 넣는다.
`ADMIN_EMAILS` 환경변수는 목록을 더 좁힐 뿐 권한을 주지 않는다.
