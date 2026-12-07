import AuthForm from "@/components/AuthForm";
import PageTitle from "@/components/PageTitle";

export const metadata = { title: "Sign in — Career E-Sandbox" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="mx-auto max-w-sm">
      <PageTitle title="Sign in" subtitle="Save your results and build a shortlist." />
      <AuthForm initialError={error ? `Sign-in didn't finish: ${error}` : undefined} />
      <p className="mt-6 text-xs text-slate-500">
        By signing in you agree that we store your email, saved careers, quiz results, AI comparisons and action plans so you can come back to them.
        Nothing else is collected, and nothing is shared or sold. You can use the quiz, sandbox and compare pages without an account.{" "}
        <a href="/privacy" className="text-brand-700 hover:underline">Privacy details</a>
      </p>
    </div>
  );
}
