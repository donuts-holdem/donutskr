import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { NOT_FOUND_COPY, StatusView } from "@/components/site/StatusView";

/** 어느 경로에도 맞지 않는 주소. 사이트 머리·꼬리를 함께 보여 준다. */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1"><StatusView {...NOT_FOUND_COPY} /></main>
      <SiteFooter />
    </>
  );
}
