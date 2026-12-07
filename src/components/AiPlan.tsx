"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

type Plan = { text: string; date: string };

/**
 * "Make my plan" panel on a career page. The AI writes a 12-month action plan from this site's facts and live job ads.
 * Shows the latest saved plan; only works for signed-in users who saved the career.
 */
export default function AiPlan({
  slug,
  signedIn,
  saved,
  latest,
}: {
  slug: string;
  signedIn: boolean;
  saved: boolean;
  latest: Plan | null;
}) {
  const [plan, setPlan] = useState<Plan | null>(latest);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function make() {
    setError(null);
    start(async () => {
      try {
        const res = await fetch("/api/plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ career: slug }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return setError(data.error ?? "The AI couldn't answer right now.");
        setPlan({ text: data.text, date: new Date().toISOString() });
        setNote(
          (data.usedLiveJobs ? "Uses today's live job ads. " : "Live job ads weren't available, so this plan uses sample jobs only. ") +
            (data.saved ? "Saved to your shortlist." : ""),
        );
      } catch {
        setError("The AI couldn't answer right now. Check your connection and try again.");
      }
    });
  }

  let action: React.ReactNode;
  if (!signedIn) {
    action = (
      <Link href="/login" className="rounded-xl border border-brand-600 px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50">
        Sign in to make a plan
      </Link>
    );
  } else if (!saved) {
    action = <p className="text-sm text-slate-600">Save this career first, then make your plan.</p>;
  } else {
    action = (
      <button
        onClick={make}
        disabled={pending}
        className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? "Making your plan…" : plan ? "Make a new plan" : "Make my plan"}
      </button>
    );
  }

  return (
    <section className="mt-8 rounded-2xl border border-brand-100 bg-brand-50/50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Your 12-month action plan</h2>
          <p className="text-sm text-slate-600">AI turns the programs, events and live job ads for this career into steps you can start now.</p>
        </div>
        {action}
      </div>
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {plan && (
        <>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">{plan.text}</p>
          <p className="mt-3 text-xs text-slate-500">
            {note ?? `Made ${new Date(plan.date).toLocaleDateString("en-CA", { month: "short", day: "numeric" })}. `}
            AI-generated from sample data and live ads. Double-check before making decisions.
          </p>
        </>
      )}
    </section>
  );
}
