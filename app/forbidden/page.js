import Link from "next/link";
import { LockIcon } from "@/components/icons";

export const metadata = { title: "Access denied" };

// Non-admin users who try to open /admin are redirected here (the API answers 403).
export default function ForbiddenPage() {
  return (
    <main id="main" className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-grill-100 text-grill-700">
        <LockIcon className="h-8 w-8" />
      </span>
      <p className="eyebrow mt-6">Error 403</p>
      <h1 className="mt-2 font-display text-3xl font-semibold">This area is for staff only</h1>
      <p className="mt-3 max-w-md text-chai-600">
        You&apos;re logged in without admin rights. Log in with an admin account to manage orders and the menu.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">Back to home</Link>
        <Link href="/menu" className="btn btn-outline">Browse the menu</Link>
      </div>
    </main>
  );
}
