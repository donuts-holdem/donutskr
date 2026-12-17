import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site/seo";
import { LegalDocument } from "@/components/site/LegalDocument";

export const metadata: Metadata = pageMetadata({ title: "이용약관", description: "도너츠(DO:NUTS) 서비스 이용약관.", path: "/terms" });

export default function TermsPage() {
  return (
    <LegalDocument title="이용약관" effective="2026년 12월 10일">
      <h2>1. 목적</h2>
      <p>이 약관은 도너츠(DO:NUTS)가 do-nuts.kr에서 제공하는 활동 안내, 회원 가입, 포커 프로필 등 서비스의 이용 조건을 정합니다.</p>

      <h2>2. 회원 가입</h2>
      <p>카카오 또는 구글 계정으로 로그인한 뒤 가입정보를 입력하면 가입 신청이 됩니다. 공지톡방 입장은 운영진이 확인한 뒤 승인합니다. 다른 사람의 정보로 가입하면 안 됩니다.</p>

      <h2>3. 입상 기록과 프로필</h2>
      <ul>
        <li>회원은 사실인 입상 기록과 그 증빙만 제출해야 합니다.</li>
        <li>운영진은 증빙을 확인해 승인하거나 사유를 밝혀 반려할 수 있습니다. 승인 후에도 사실이 아님이 확인되면 기록을 내릴 수 있습니다.</li>
        <li>프로필 사진과 기록의 권리는 회원에게 있습니다. 도너츠는 회원이 공개를 선택한 범위에서만 이를 사이트에 표시합니다.</li>
      </ul>

      <h2>4. 금지 행위</h2>
      <ul>
        <li>허위 정보 제출, 타인의 명의·사진 도용</li>
        <li>서비스 운영을 방해하거나 다른 회원에게 피해를 주는 행위</li>
        <li>사이트를 도박 홍보나 불법 행위에 이용하는 행위</li>
      </ul>
      <p>금지 행위가 확인되면 도너츠는 기록 삭제, 공지톡방 승인 취소, 이용 제한을 할 수 있습니다.</p>

      <h2>5. 탈퇴</h2>
      <p>회원은 마이페이지에서 언제든 탈퇴할 수 있습니다. 탈퇴하면 회원 정보와 프로필, 입상 기록이 바로 삭제됩니다.</p>

      <h2>6. 책임</h2>
      <p>도너츠는 무료로 제공하는 서비스의 중단이나 오류로 생긴 손해에 대해, 고의 또는 중대한 과실이 없는 한 책임지지 않습니다. 활동과 대회의 세부 조건은 각 안내와 주최 측 규정을 따릅니다.</p>

      <h2>7. 변경</h2>
      <p>약관이 바뀌면 시행 7일 전에 사이트에 알립니다.</p>
    </LegalDocument>
  );
}
