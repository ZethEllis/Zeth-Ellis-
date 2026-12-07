import Link from "next/link";
import type { CareerEvent } from "@/lib/opportunities";

const KIND_STYLE: Record<string, string> = {
  "career fair": "bg-purple-100 text-purple-800",
  workshop: "bg-green-100 text-green-800",
  "info session": "bg-sky-100 text-sky-800",
  "job shadow": "bg-orange-100 text-orange-800",
};

const date = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

/** A list of events with date, type and city. titles maps career slugs to names for the "For:" link. */
export default function EventList({ events, titles }: { events: CareerEvent[]; titles?: Record<string, string> }) {
  return (
    <ul className="mt-3 grid gap-3 sm:grid-cols-2">
      {events.map((e) => (
        <li key={e.id} className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <span className={`rounded px-1.5 py-0.5 text-xs font-medium capitalize ${KIND_STYLE[e.kind] ?? "bg-slate-100 text-slate-700"}`}>
              {e.kind}
            </span>
            <span className="text-xs text-slate-500">{date(e.starts_on)}</span>
          </div>
          <p className="mt-2 font-medium">{e.title}</p>
          <p className="mt-1 text-sm text-slate-600">
            {e.city}
            {titles && (
              <>
                {" · "}
                {e.career_slug ? (
                  <Link href={`/careers/${e.career_slug}`} className="text-brand-700 hover:underline">
                    {titles[e.career_slug] ?? e.career_slug}
                  </Link>
                ) : (
                  "All careers"
                )}
              </>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
