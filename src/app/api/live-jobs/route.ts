import { NextResponse } from "next/server";
import { getCareer } from "@/lib/careers";
import { fetchLiveJobs } from "@/lib/liveJobs";

export type { LiveJob } from "@/lib/liveJobs";

/**
 * GET /api/live-jobs?career=<slug>
 * Live Canadian job ads for one career, from the Adzuna API. The call to Adzuna happens on the server
 * (src/lib/liveJobs.ts); the keys come from environment variables and never reach the browser.
 */
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("career") ?? "";
  // Only search for careers that exist on this site, so the route can't be used to run any search.
  const career = await getCareer(slug);
  if (!career) return NextResponse.json({ error: "Unknown career." }, { status: 404 });

  const result = await fetchLiveJobs(career);
  if (!result.ok) return NextResponse.json({ error: "Live job ads aren't available right now." }, { status: result.status });
  return NextResponse.json({ jobs: result.jobs });
}
