import { readFileSync } from "fs";
import { join } from "path";
import { NextResponse } from "next/server";

// Serves the exact PFin AI pitch-deck artifact (static, self-contained HTML)
// as the site's root page. The real multi-tenant app remains unchanged at
// /login, /dashboard, /setup etc.
export const dynamic = "force-static";

export async function GET() {
  const filePath = join(process.cwd(), "public", "pfinai-platform.html");
  const html = readFileSync(filePath, "utf-8");
  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}
