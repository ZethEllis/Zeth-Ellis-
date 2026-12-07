import type { Career } from "@/lib/types";

/**
 * Live Canadian job ads from the Adzuna API (https://developer.adzuna.com), fetched on the server only.
 * The app ID and key come from environment variables (no NEXT_PUBLIC_ prefix), so they never reach the browser.
 * Used by /api/live-jobs and by the AI action plan.
 */
export type LiveJob = {
  id: string;
  title: string;
  company: string;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  url: string;
  created: string;
};

type AdzunaResult = {
  id: string;
  title: string;
  company?: { display_name?: string };
  location?: { display_name?: string };
  salary_min?: number;
  salary_max?: number;
  redirect_url: string;
  created: string;
};

export type LiveJobsResult = { ok: true; jobs: LiveJob[] } | { ok: false; status: number };

// Adzuna wraps matched words in <strong> tags; show plain text.
const clean = (s: string) => s.replace(/<[^>]+>/g, "").trim();

export async function fetchLiveJobs(career: Career): Promise<LiveJobsResult> {
  const appId = process.env.ADZUNA_APP_ID?.trim();
  const appKey = process.env.ADZUNA_APP_KEY?.trim();
  if (!appId || !appKey) {
    console.error("Live jobs: ADZUNA_APP_ID or ADZUNA_APP_KEY is not set.");
    return { ok: false, status: 503 };
  }

  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    what: career.title.split("/")[0].trim(), // "Chef / Cook" searches better as "Chef"
    results_per_page: "5",
    sort_by: "date",
  });

  try {
    const res = await fetch(`https://api.adzuna.com/v1/api/jobs/ca/search/1?${params}`, {
      // Cache for 6 hours: keeps pages fast and stays well inside Adzuna's free limits.
      next: { revalidate: 60 * 60 * 6 },
    });
    if (!res.ok) {
      // Log the full reason Adzuna gives, but never the request URL: it contains the key.
      const body = await res.text().catch(() => "");
      console.error(`Live jobs: Adzuna returned ${res.status} for "${career.slug}": ${body.slice(0, 300)}`);
      return { ok: false, status: 502 };
    }
    const data: { results?: AdzunaResult[] } = await res.json();
    const jobs: LiveJob[] = (data.results ?? []).map((r) => ({
      id: r.id,
      title: clean(r.title),
      company: r.company?.display_name ?? "Company not listed",
      location: r.location?.display_name ?? "Canada",
      salaryMin: r.salary_min,
      salaryMax: r.salary_max,
      url: r.redirect_url,
      created: r.created,
    }));
    return { ok: true, jobs };
  } catch (e) {
    console.error(`Live jobs: request to Adzuna failed for "${career.slug}":`, e instanceof Error ? e.message : e);
    return { ok: false, status: 502 };
  }
}
