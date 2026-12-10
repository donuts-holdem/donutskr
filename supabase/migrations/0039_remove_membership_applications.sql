-- 이메일 가입신청 접수함 제거. 가입은 소셜 로그인 회원(public.members)으로 대체되었다.
-- 이 테이블을 쓰는 옛 앱이 내려간 뒤(새 앱 배포 직후) 적용한다.
drop table if exists public.membership_applications;
