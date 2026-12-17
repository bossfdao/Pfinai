import { readFileSync } from "fs";
import { join } from "path";
import { NextResponse } from "next/server";

// Serves the exact PFin AI pitch-deck artifact (static, self-contained HTML)
// as the site's root page. The real multi-tenant app remains unchanged at
// /login, /dashboard, /setup etc.
//
// IMPORTANT: this page is being actively iterated on (several fixes a day).
// It was previously `force-static`, which lets Vercel's CDN *and* visitors'
// own browsers cache the response aggressively — users kept seeing stale,
// pre-fix behaviour (e.g. an old version with no progress indicator) even
// well after a new deployment had gone live, because their browser never
// re-requested the page. Switched to `force-dynamic` + explicit
// `Cache-Control: no-store` so every visit always gets the current file.
// Revisit this (e.g. a short max-age) once the page is stable and this
// no longer matters for correctness.
export const dynamic = "force-dynamic";

export async function GET() {
  const filePath = join(process.cwd(), "public", "pfinai-platform.html");
  const html = readFileSync(filePath, "utf-8");
  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, must-revalidate",
    },
  });
}
