import Image from "next/image";
import Link from "next/link";
import logo from "@/public/donuts-logo.png";

export function SiteHeader() {
  return (
    <header className="mx-auto w-full max-w-header border-b border-line px-5 sm:px-12">
      <Link
        href="/"
        className="inline-block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
      >
        <Image src={logo} alt="DONUTS 홈" priority sizes="204px" className="block h-auto w-27 sm:w-40 lg:w-51" />
      </Link>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-5 flex flex-col items-center gap-2 border-t border-line pt-5.5 pb-7.5 text-center text-micro leading-relaxed text-ink-faint sm:mx-auto sm:w-full sm:max-w-tabs">
      <span>함께하는 즐거운 성장, 도너츠.</span>
      <span>© Donuts Poker Club. All rights reserved.</span>
    </footer>
  );
}
