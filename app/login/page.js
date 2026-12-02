import { redirect } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/utils";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  const nextPath = safeRedirectPath(next, "");

  const user = await getCurrentUser();
  if (user) redirect(nextPath || (user.role === "admin" ? "/admin" : "/menu"));

  return (
    <AuthShell title="Welcome back" subtitle="Log in to order, track your food and see past orders.">
      <AuthForm mode="login" next={nextPath} />
    </AuthShell>
  );
}
