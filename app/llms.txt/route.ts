import { buildLlmsTxt } from "@/lib/llms";

/**
 * /llms.txt — a plain-text map of the site for AI assistants (content/pages/llms.ts, built by
 * lib/llms.ts from the same content as the pages). Prerendered at build time like the sitemap.
 * `noindex`: the file is for assistants, never a search result of its own.
 */
export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}
