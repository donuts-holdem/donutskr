# DO:NUTS 신청 사이트 기준선

2026-12-10 소유자 요청으로 DO:NUTS CLASS 앱(회원, 클래스, 클럽, 모임, 파트너, 학습, XP,
알림, 공개 설정)을 모두 지우고 do-nuts.kr(ChatGPT Sites로 만든 페이지)의 내용과 기능으로 바꿨다.

## 원본과 달라진 점

- 신청은 Google Apps Script 대신 Supabase에 저장한다. 이전 Apps Script로 받은 신청은
  그쪽 시트에 남아 있고 옮기지 않았다.
- 운영진 화면(`/admin`)에서 목록 조회, CSV 내려받기, 개별 삭제를 한다.
- APL 예선 슬롯은 운영진이 닫은 주차(완료·마감) 외에 날짜가 지나면(KST) 자동으로 마감된다.
  서버도 마감된 슬롯과 신청 기간(2026-12-17 23:59 KST) 이후 제출을 거절한다.
- APL 신청 개인정보는 동의서대로 2026-12-28 0시(KST)에 pg_cron이 삭제한다.
- 탭은 tablist/tab 의미 구조와 방향키 이동을 쓴다. 단계가 바뀌면 새 단계로 포커스를 옮긴다.
- 완료 기억은 원본과 같은 localStorage 키를 쓴다
  (`donuts-membership-submitted-v1`, `donuts-apl-team-submitted-v2`).

## 데이터 삭제 기록

`0037_remove_class_domain.sql` 적용 전, 프로덕션 public 테이블 37개 전체와 함수 정의, 정책,
크론, storage 객체 목록을 저장소 밖에 JSON으로 백업했다
(`~/Projects/donuts-backups/2026-12-10-class-removal/`, 개인정보 포함, 권한 700).
auth.users(7명)와 storage `media` 버킷 객체(63개)는 지우지 않았다.
