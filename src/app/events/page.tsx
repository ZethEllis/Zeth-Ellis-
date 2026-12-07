import Link from "next/link";
import EventList from "@/components/EventList";
import PageTitle from "@/components/PageTitle";
import { getCareers } from "@/lib/careers";
import { getEvents } from "@/lib/opportunities";

export const dynamic = "force-dynamic";
export const metadata = { title: "Events — Career E-Sandbox" };

const KINDS = ["career fair", "workshop", "info session", "job shadow"];

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ kind?: string; city?: string }> }) {
  const { kind, city } = await searchParams;
  const [all, careers] = await Promise.all([getEvents(), getCareers()]);
  const titles = Object.fromEntries(careers.map((c) => [c.slug, c.title]));
  const cities = [...new Set(all.map((e) => e.city))].sort();
  const events = all.filter((e) => (!kind || e.kind === kind) && (!city || e.city === city));

  const href = (next: { kind?: string; city?: string }) => {
    const p = new URLSearchParams();
    const k = "kind" in next ? next.kind : kind;
    const c = "city" in next ? next.city : city;
    if (k) p.set("kind", k);
    if (c) p.set("city", c);
    const q = p.toString();
    return q ? `/events?${q}` : "/events";
  };
  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm capitalize ${active ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white hover:border-brand-500"}`;

  return (
    <div>
      <PageTitle title="Upcoming events" subtitle="Career fairs, workshops, info sessions and job shadows across Canada." />
      <p className="text-sm text-slate-500">
        <span className="mr-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800">Sample data</span>
        These events are made up to show how this page works.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={href({ kind: undefined })} className={chip(!kind)}>All types</Link>
        {KINDS.map((k) => (
          <Link key={k} href={href({ kind: k })} className={chip(kind === k)}>{k}</Link>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Link href={href({ city: undefined })} className={chip(!city)}>All cities</Link>
        {cities.map((c) => (
          <Link key={c} href={href({ city: c })} className={chip(city === c)}>{c}</Link>
        ))}
      </div>
      {events.length ? (
        <EventList events={events} titles={titles} />
      ) : (
        <p className="mt-6 text-slate-600">
          No upcoming events match. <Link href="/events" className="text-brand-700 hover:underline">Show all events</Link>
        </p>
      )}
    </div>
  );
}
