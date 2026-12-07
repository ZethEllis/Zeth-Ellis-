/** Turns a pay label like "$70k–$110k" or "Commission; $30k–$150k+" into yearly numbers. Null when there are none ("Varies widely"). */
export function parsePay(label: string): { min: number; max: number } | null {
  const m = label.match(/\$(\d+)k\s*[–-]\s*\$(\d+)k/);
  if (!m) return null;
  return { min: Number(m[1]) * 1000, max: Number(m[2]) * 1000 };
}

export type Payback = {
  totalTuition: number;
  monthsToFirstPay: number;
  takeHomePerYear: number;
  yearsToPayBack: number;
};

/**
 * How long a program costs and how long it takes to earn the cost back.
 * takeHome: share of pay left after tax (rough Canadian average). savingsShare: share of take-home pay put toward the cost.
 */
export function payback(
  program: { length_months: number; tuition_per_year: number },
  startingPay: number,
  savingsShare: number,
  takeHome = 0.75,
): Payback {
  const totalTuition = Math.round((program.tuition_per_year * program.length_months) / 12);
  const takeHomePerYear = Math.round(startingPay * takeHome);
  const perYear = takeHomePerYear * savingsShare;
  return {
    totalTuition,
    monthsToFirstPay: program.length_months,
    takeHomePerYear,
    yearsToPayBack: perYear > 0 ? totalTuition / perYear : Infinity,
  };
}
