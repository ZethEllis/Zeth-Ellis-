import Link from "next/link";
import CareerList from "@/components/CareerList";
import EmptyShortlist from "@/components/EmptyShortlist";
import PastResults from "@/components/PastResults";
import SavedComparisons from "@/components/SavedComparisons";
import SavedPlans from "@/components/SavedPlans";
import { getCareers } from "@/lib/careers";
import { createClient } from "@/lib/supabase/server";
import { getSavedSlugs } from "@/lib/user";

export const metadata = { title: "My shortlist — Career E-Sandbox" };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  const { reset } = await searchParams;
  const supabase = await createClient();
  const [saved, careers, { data: results }, { data: comparisons }, { data: plans }] = await Promise.all([
    getSavedSlugs(),
    getCareers(),
    supabase.from("quiz_results").select("id, code, created_at").order("created_at", { ascending: false }).limit(5),
    supabase.from("ai_comparisons").select("id, career_slugs, body, created_at").order("created_at", { ascending: false }).limit(10),
    supabase.from("career_plans").select("id, career_slug, body, created_at").order("created_at", { ascending: false }).limit(10),
  ]);
  const shortlist = careers.filter((c) => saved.has(c.slug));
  const titles = Object.fromEntries(careers.map((c) => [c.slug, c.title]));

  return (
    <div>
      {reset && <p className="mb-6 rounded-xl bg-green-50 p-3 text-sm text-green-800">Your new password is saved.</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">My shortlist</h1>
        {shortlist.length >= 2 && (
          <Link
            href={`/compare?c=${shortlist.slice(0, 3).map((c) => c.slug).join(",")}`}
            className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Compare my shortlist
          </Link>
        )}
      </div>
      {shortlist.length ? <CareerList items={shortlist} saved={saved} canSave /> : <EmptyShortlist />}
      <SavedPlans items={plans ?? []} titles={titles} />
      <SavedComparisons items={comparisons ?? []} titles={titles} />
      <PastResults results={results ?? []} />
    </div>
  );
}
