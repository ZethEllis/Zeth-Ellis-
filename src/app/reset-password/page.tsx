import { redirect } from "next/navigation";
import PageTitle from "@/components/PageTitle";
import ResetPasswordForm from "@/components/ResetPasswordForm";
import { getUserId } from "@/lib/user";

export const dynamic = "force-dynamic";
export const metadata = { title: "Choose a new password — Career E-Sandbox" };

/** Reached from the "Forgot password?" email. The emailed link has already signed the user in. */
export default async function ResetPasswordPage() {
  if (!(await getUserId())) redirect("/login?error=" + encodeURIComponent("the reset link was invalid or expired. Ask for a new one."));
  return (
    <div className="mx-auto max-w-sm">
      <PageTitle title="Choose a new password" subtitle="You'll use it the next time you sign in." />
      <ResetPasswordForm />
    </div>
  );
}
