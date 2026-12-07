"use client";

import Link from "next/link";
import { useTransition } from "react";
import { deleteComparison } from "@/app/actions";

export type SavedComparison = { id: string; career_slugs: string[]; body: string; created_at: string };

/** The user's saved AI comparisons, newest first, each with a link back to /compare and a delete button. */
export default function SavedComparisons({
  items,
  titles,
}: {
  items: SavedComparison[];
  titles: Record<string, string>;
}) {
  const [pending, start] = useTransition();
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold">Saved AI comparisons</h2>
      {!items.length ? (
        <p className="mt-2 text-sm text-slate-600">
          None yet. Pick two or three careers on{" "}
          <Link href="/compare" className="text-brand-700 hover:underline">Compare</Link> and click Compare with AI. The answer is saved here.
        </p>
      ) : (
        <ul className="mt-3 grid gap-3">
          {items.map((c) => (
            <li key={c.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link href={`/compare?c=${c.career_slugs.join(",")}`} className="font-medium text-brand-700 hover:underline">
                  {c.career_slugs.map((s) => titles[s] ?? s).join(" vs ")}
                </Link>
                <span className="flex items-center gap-3 text-xs text-slate-500">
                  {new Date(c.created_at).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" })}
                  <button
                    disabled={pending}
                    onClick={() => start(() => deleteComparison(c.id))}
                    className="text-slate-500 hover:text-red-600 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{c.body}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
