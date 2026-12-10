import "server-only";
import sanitizeHtml from "sanitize-html";

/** 위지윅 에디터(Tiptap StarterKit)가 만드는 태그만 남긴다. */
export function sanitizeActivityHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "h2", "h3", "strong", "em", "u", "s", "a", "ul", "ol", "li", "blockquote", "hr", "code", "pre"],
    allowedAttributes: { a: ["href", "target", "rel"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer nofollow" }),
      h1: "h2",
    },
  }).trim();
}
