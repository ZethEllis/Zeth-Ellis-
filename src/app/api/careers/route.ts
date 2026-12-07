import { NextResponse } from "next/server";
import { getCareers } from "@/lib/careers";

/** GET /api/careers?q=nurse: all careers (public), optionally filtered by a word in the title or summary. */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim().toLowerCase();
  const careers = (await getCareers())
    .filter((c) => !q || c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q))
    .sort((a, b) => a.title.localeCompare(b.title))
    .map(({ slug, title, summary, salary_range, education, outlook, work_settings }) => ({
      slug, title, summary, salary_range, education, outlook, work_settings,
    }));
  return NextResponse.json({ careers });
}
