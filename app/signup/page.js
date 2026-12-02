import { redirect } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/utils";

export const metadata = { title: "Create account" };

export default async function SignupPage({ searchParams }) {
  const { next } = await searchParams;
  const nextPath = safeRedirectPath(next, "");

  const user = await getCurrentUser();
  if (user) redirect(nextPath || "/menu");

  return (
    <AuthShell title="Create your account" subtitle="It takes 30 seconds. Your cart is saved across all your devices.">
      <AuthForm mode="signup" next={nextPath} />
    </AuthShell>
  );
}
