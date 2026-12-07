"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) return setError("Use at least 6 characters.");
    if (password !== confirm) return setError("The two passwords don't match.");
    setBusy(true);
    const { error } = await createClient().auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(error.message);
    router.push("/dashboard?reset=1");
    router.refresh();
  }

  const input = "rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-brand-500";
  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
        placeholder="New password (6+ characters)" aria-label="New password" autoComplete="new-password" className={input} />
      <input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)}
        placeholder="Type it again" aria-label="Confirm new password" autoComplete="new-password" className={input} />
      <button disabled={busy} className="rounded-xl bg-brand-600 px-4 py-3 font-medium text-white hover:bg-brand-700 disabled:opacity-50">
        {busy ? "Saving…" : "Save new password"}
      </button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
