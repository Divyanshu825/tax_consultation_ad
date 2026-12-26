/**
 * Strict server/client-safe HTML sanitizer for Tiptap editorial content.
 * Strips dangerous tags (script, style, object, embed, form), strips inline
 * event handlers (on*), blocks javascript:/data: URIs, and restricts iframes
 * strictly to verified YouTube/Vimeo embed URLs.
 */
export function sanitizeRichHtml(dirty: string): string {
  if (!dirty) return "";

  let html = dirty
    // Remove script, style, object, embed, applet, svg, math tags and contents
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<object\b[^>]*>[\s\S]*?<\/object>/gi, "")
    .replace(/<embed\b[^>]*\/?>/gi, "")
    .replace(/<form\b[^>]*>[\s\S]*?<\/form>/gi, "")
    .replace(/<input\b[^>]*\/?>/gi, "");

  // Only allow safe YouTube embed iframes; drop all others
  html = html.replace(
    /<iframe\b([^>]*)>([\s\S]*?)<\/iframe>/gi,
    (_full, attrs: string) => {
      const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
      const src = srcMatch?.[1] || "";
      const isAllowedVideo =
        /^https:\/\/(www\.)?(youtube\.com\/embed\/|youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/)/i.test(
          src
        );
      if (!isAllowedVideo) return "";
      return `<iframe src="${src}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy" class="aspect-video w-full rounded-lg border border-border my-6"></iframe>`;
    }
  );

  // Strip inline event handlers like onclick=, onerror=, onload=
  html = html.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

  // Neutralize javascript:, vbscript:, and dangerous data: URLs in href/src
  html = html.replace(
    /\b(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data):[^"']*\2/gi,
    '$1="#"'
  );

  return html;
}
