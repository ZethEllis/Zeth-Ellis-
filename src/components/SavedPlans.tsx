"use client";

import Link from "next/link";
import { useTransition } from "react";
import { deletePlan } from "@/app/actions";

export type SavedPlan = { id: string; career_slug: string; body: string; created_at: string };

/** The user's saved AI action plans, newest first, each linking to its career page, with a delete button. */
export default function SavedPlans({ items, titles }: { items: SavedPlan[]; titles: Record<string, string> }) {
  const [pending, start] = useTransition();
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold">My action plans</h2>
      {!items.length ? (
        <p className="mt-2 text-sm text-slate-600">
          None yet. Open a saved career and click Make my plan. The plan is saved here.
        </p>
      ) : (
        <ul className="mt-3 grid gap-3">
          {items.map((p) => (
            <li key={p.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link href={`/careers/${p.career_slug}`} className="font-medium text-brand-700 hover:underline">
                  {titles[p.career_slug] ?? p.career_slug}
                </Link>
                <span className="flex items-center gap-3 text-xs text-slate-500">
                  {new Date(p.created_at).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" })}
                  <button
                    disabled={pending}
                    onClick={() => start(() => deletePlan(p.id))}
                    className="text-slate-500 hover:text-red-600 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{p.body}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
