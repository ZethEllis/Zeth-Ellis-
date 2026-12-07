"use client";

import { useState } from "react";
import type { Program } from "@/lib/opportunities";
import { payback } from "@/lib/pay";

const money = (n: number) => `$${Math.round(n).toLocaleString("en-CA")}`;
const duration = (months: number) =>
  months < 12 ? `${months} months` : months % 12 === 0 ? `${months / 12} year${months === 12 ? "" : "s"}` : `${(months / 12).toFixed(1)} years`;

/**
 * Pick a training program and a starting pay, and see the total cost, how long until the first paycheque,
 * and how many years of saving it takes to cover the tuition. Defaults to the bottom of the career's pay range.
 */
export default function PaybackCalculator({ programs, pay }: { programs: Program[]; pay: { min: number; max: number } }) {
  const [programId, setProgramId] = useState(programs[0].id);
  const [startingPay, setStartingPay] = useState(pay.min);
  const [share, setShare] = useState(0.2);
  const program = programs.find((p) => p.id === programId) ?? programs[0];
  const r = payback(program, startingPay, share);

  // Rank every program by how fast it pays back, so the student sees the trade-off at a glance.
  const ranked = programs
    .map((p) => ({ p, years: payback(p, startingPay, share).yearsToPayBack }))
    .sort((a, b) => a.years - b.years);
  const fastest = ranked[0].p.id;
  const quickest = [...programs].sort((a, b) => a.length_months - b.length_months)[0].id;

  return (
    <section className="mt-8">
      <h2 className="text-xl font-semibold">Cost and payback calculator</h2>
      <p className="mt-1 text-sm text-slate-500">
        What the training costs, and how long it takes to earn it back. Uses the sample programs above and this career&apos;s pay range.
      </p>
      <div className="mt-3 grid gap-5 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm">
            <span className="font-medium">Training program</span>
            <select
              value={programId}
              onChange={(e) => setProgramId(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
            >
              {programs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {p.school ? `, ${p.school.name}` : ""}
                  {p.id === fastest ? " (pays back fastest)" : p.id === quickest ? " (shortest)" : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="flex justify-between font-medium">
              Starting pay <span className="font-normal text-slate-500">{money(startingPay)}/year</span>
            </span>
            <input
              type="range"
              min={pay.min}
              max={pay.max}
              step={1000}
              value={startingPay}
              onChange={(e) => setStartingPay(Number(e.target.value))}
              className="mt-2 w-full accent-brand-600"
            />
            <span className="flex justify-between text-xs text-slate-400"><span>{money(pay.min)}</span><span>{money(pay.max)}</span></span>
          </label>
        </div>
        <label className="text-sm">
          <span className="flex justify-between font-medium">
            Share of take-home pay put toward the cost <span className="font-normal text-slate-500">{Math.round(share * 100)}%</span>
          </span>
          <input
            type="range"
            min={0.05}
            max={0.5}
            step={0.05}
            value={share}
            onChange={(e) => setShare(Number(e.target.value))}
            className="mt-2 w-full accent-brand-600"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Total tuition" value={money(r.totalTuition)} note={`${money(program.tuition_per_year)}/year`} />
          <Stat label="First paycheque in" value={duration(r.monthsToFirstPay)} note="after you start the program" />
          <Stat
            label="Paid back in"
            value={Number.isFinite(r.yearsToPayBack) ? `${r.yearsToPayBack.toFixed(1)} years` : "—"}
            note={`saving ${money(r.takeHomePerYear * share)} of ${money(r.takeHomePerYear)} take-home a year`}
          />
        </div>
        <p className="text-xs text-slate-500">
          Rough estimate: assumes about 75% of pay is left after tax and leaves out living costs, books and student aid.
        </p>
      </div>
    </section>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-xl bg-brand-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-xl font-semibold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500">{note}</p>
    </div>
  );
}
