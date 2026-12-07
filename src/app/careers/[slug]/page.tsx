import Link from "next/link";
import { notFound } from "next/navigation";
import AiPlan from "@/components/AiPlan";
import CareerFacts from "@/components/CareerFacts";
import CareerStories from "@/components/CareerStories";
import EventList from "@/components/EventList";
import JobPostings from "@/components/JobPostings";
import LiveJobs from "@/components/LiveJobs";
import PaybackCalculator from "@/components/PaybackCalculator";
import SaveOrSignIn from "@/components/SaveOrSignIn";
import SkillTags from "@/components/SkillTags";
import TrainingPrograms from "@/components/TrainingPrograms";
import { getCareer } from "@/lib/careers";
import { getEvents, getJobPostings, getPrograms, getStories } from "@/lib/opportunities";
import { parsePay } from "@/lib/pay";
import { createClient } from "@/lib/supabase/server";
import { getSavedSlugs, getUserId } from "@/lib/user";

async function getLatestPlan(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("career_plans")
    .select("body, created_at")
    .eq("career_slug", slug)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data ? { text: data.body as string, date: data.created_at as string } : null;
}

export default async function CareerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const career = await getCareer(slug);
  if (!career) notFound();

  const [userId, jobs, programs, stories, events] = await Promise.all([
    getUserId(),
    getJobPostings(slug),
    getPrograms(slug),
    getStories(slug),
    getEvents(slug),
  ]);
  const [saved, latestPlan] = userId ? await Promise.all([getSavedSlugs().then((s) => s.has(slug)), getLatestPlan(slug)]) : [false, null];
  const pay = parsePay(career.salary_range);

  return (
    <article>
      <Link href="/sandbox" className="text-sm text-slate-500 hover:text-slate-900">← Back to sandbox</Link>
      <div className="mt-4 flex items-start justify-between gap-4">
        <h1 className="text-3xl font-bold">{career.title}</h1>
        <SaveOrSignIn slug={slug} saved={saved} canSave={!!userId} />
      </div>
      <p className="mt-3 text-lg text-slate-600">{career.summary}</p>
      <CareerFacts career={career} />
      <SkillTags skills={career.skills} />
      <AiPlan slug={slug} signedIn={!!userId} saved={saved} latest={latestPlan} />
      <CareerStories stories={stories} />
      <TrainingPrograms programs={programs} />
      {pay && programs.length > 0 && <PaybackCalculator programs={programs} pay={pay} />}
      <LiveJobs slug={slug} />
      <JobPostings jobs={jobs} />
      {events.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">Upcoming events</h2>
          <p className="mt-1 text-sm text-slate-500">
            <span className="mr-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800">Sample data</span>
            Events for this career and general career fairs. <Link href="/events" className="text-brand-700 hover:underline">See all events</Link>
          </p>
          <EventList events={events.slice(0, 4)} />
        </section>
      )}
      <Link href={`/compare?c=${slug}`} className="mt-8 inline-block rounded-xl border border-slate-300 bg-white px-5 py-2.5 font-medium hover:border-brand-500">
        Compare with other careers
      </Link>
    </article>
  );
}
