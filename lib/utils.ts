import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// app/globals.css @theme의 글자 크기 토큰. 등록하지 않으면 text-small 같은 값을
// 글자색으로 보고 text-white와 합칠 때 지워 버린다.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["micro", "small", "lead", "about", "step", "apl-title", "display", "hero"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
