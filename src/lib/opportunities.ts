import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type JobPosting = {
  id: number;
  title: string;
  level: string;
  work_setting: string;
  salary_min: number;
  salary_max: number;
  posted_on: string;
  employer: { name: string; city: string; province: string } | null;
  salary_range: { label: string } | null;
};

export type Program = {
  id: number;
  name: string;
  credential: string;
  length_months: number;
  tuition_per_year: number;
  school: { name: string; type: string; city: string; province: string } | null;
  tuition_range: { label: string } | null;
};

/** Sample job postings for a career, newest first. Empty if Supabase isn't set up or the table is missing. */
export async function getJobPostings(slug: string): Promise<JobPosting[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("job_postings")
      .select("id, title, level, work_setting, salary_min, salary_max, posted_on, employer:employers(name, city, province), salary_range:salary_ranges(label)")
      .eq("career_slug", slug)
      .order("posted_on", { ascending: false });
    return error ? [] : (data as unknown as JobPosting[]);
  } catch {
    return [];
  }
}

/** Training programs that lead to a career, cheapest first. Empty if Supabase isn't set up or the table is missing. */
export async function getPrograms(slug: string): Promise<Program[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("programs")
      .select("id, name, credential, length_months, tuition_per_year, school:schools(name, type, city, province), tuition_range:tuition_ranges(label)")
      .eq("career_slug", slug)
      .order("tuition_per_year");
    return error ? [] : (data as unknown as Program[]);
  } catch {
    return [];
  }
}

export type CareerStory = { id: number; person_name: string; years_experience: number; story: string };

export type CareerEvent = {
  id: number;
  title: string;
  kind: string;
  city: string;
  starts_on: string;
  career_slug: string | null;
};

/** "Day in the life" stories for a career (synthetic). Empty if Supabase isn't set up. */
export async function getStories(slug: string): Promise<CareerStory[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("career_stories")
      .select("id, person_name, years_experience, story")
      .eq("career_slug", slug);
    return error ? [] : (data as CareerStory[]);
  } catch {
    return [];
  }
}

/** Today's date in Alberta time (YYYY-MM-DD), so "upcoming" matches what the student sees on their calendar. */
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Edmonton" });

/**
 * Upcoming events, soonest first. With a slug: events for that career plus general events (no career).
 * Empty if Supabase isn't set up.
 */
export async function getEvents(slug?: string): Promise<CareerEvent[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    let query = supabase
      .from("events")
      .select("id, title, kind, city, starts_on, career_slug")
      .gte("starts_on", today())
      .order("starts_on");
    if (slug) query = query.or(`career_slug.eq.${slug},career_slug.is.null`);
    const { data, error } = await query;
    return error ? [] : (data as CareerEvent[]);
  } catch {
    return [];
  }
}
