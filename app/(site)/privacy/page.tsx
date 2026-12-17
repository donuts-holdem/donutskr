import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site/seo";
import { LegalDocument } from "@/components/site/LegalDocument";

export const metadata: Metadata = pageMetadata({ title: "개인정보처리방침", description: "도너츠(DO:NUTS) 개인정보처리방침.", path: "/privacy" });

export default function PrivacyPage() {
  return (
    <LegalDocument title="개인정보처리방침" effective="2026년 12월 10일">
      <p>도너츠(DO:NUTS, 이하 ‘도너츠’)는 회원의 개인정보를 소중히 다루며, 개인정보 보호법 등 관련 법령을 지킵니다. 이 방침은 do-nuts.kr에서 처리하는 개인정보에 적용됩니다.</p>

      <h2>1. 수집하는 개인정보와 이용 목적</h2>
      <ul>
        <li><strong>회원 가입(필수)</strong>: 이름, 대학(소속), 재학 여부, 전화번호, 생년월일, 소셜 로그인 식별 정보(카카오·구글 계정 식별자, 제공되는 경우 이메일) — 가입 확인, 회원 관리, 공지톡방 입장 승인, 활동 안내</li>
        <li><strong>포커 프로필(선택)</strong>: 프로필 사진, 입상 기록(대회명, 순위, 상금, 대회 날짜, 바이인, 참가자 수, 장소, 진행 방식), 바우처 사진 또는 결과 링크 — 입상 기록 확인과 프로필 표시</li>
        <li><strong>공지톡방 입장 신청</strong>: 버튼을 누른 시각 — 입장 승인 확인</li>
        <li><strong>대회 참가 신청</strong>: 신청 화면에 안내한 항목 — 참가자 확인, 팀 구성, 일정 조율</li>
        <li><strong>자동 수집</strong>: 로그인 유지를 위한 쿠키, 접속 기록 — 서비스 제공과 보안</li>
      </ul>

      <h2>2. 보유 및 이용 기간</h2>
      <ul>
        <li>회원 정보와 포커 프로필: 회원 탈퇴 시까지. 탈퇴하면 바로 삭제합니다.</li>
        <li>대회 참가 신청: 각 신청 화면에 안내한 기간까지(예: DO:NUTS × APL INTERCOLLEGIATE는 2026년 12월 27일까지).</li>
        <li>법령에 따라 보관해야 하는 정보는 그 기간 동안 보관합니다.</li>
      </ul>

      <h2>3. 공개되는 정보</h2>
      <p>회원이 프로필 공개를 켜고 운영진이 가입을 승인한 경우에만 이름, 대학, 프로필 사진, 승인된 입상 기록과 누적 상금이 공개 프로필 주소로 공개됩니다. 전화번호, 생년월일, 증빙 자료는 공개하지 않습니다. 공개는 마이페이지에서 언제든 끌 수 있습니다.</p>

      <h2>4. 제3자 제공</h2>
      <p>도너츠는 회원의 개인정보를 제3자에게 제공하지 않습니다. 법령에 근거가 있는 경우는 예외로 합니다.</p>

      <h2>5. 처리 위탁</h2>
      <ul>
        <li>Supabase Inc.: 회원 인증, 데이터베이스, 파일 저장</li>
        <li>Vercel Inc.: 웹사이트 호스팅</li>
        <li>카카오, Google: 소셜 로그인 인증</li>
      </ul>

      <h2>6. 회원의 권리</h2>
      <p>회원은 마이페이지에서 자신의 정보를 확인·수정할 수 있고, 회원 탈퇴로 정보 삭제를 요청할 수 있습니다. 그 밖의 열람, 정정, 삭제, 처리 정지 요청은 아래 연락처로 할 수 있습니다.</p>

      <h2>7. 안전성 확보 조치</h2>
      <p>접근 권한을 운영진으로 제한하고, 회원이 자기 정보만 볼 수 있도록 데이터베이스 접근을 통제합니다. 증빙 자료는 비공개 저장소에 보관합니다.</p>

      <h2>8. 문의</h2>
      <p>개인정보 관련 문의: 도너츠 운영진 (<a href="https://open.kakao.com/o/sNxlZ4ze">카카오톡 1:1 문의</a>, donuts.holdem@gmail.com)</p>

      <h2>9. 변경</h2>
      <p>이 방침이 바뀌면 시행 7일 전에 사이트에 알립니다.</p>
    </LegalDocument>
  );
}
