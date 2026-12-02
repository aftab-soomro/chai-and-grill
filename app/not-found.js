import Link from "next/link";
import { CupIcon } from "@/components/icons";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-chai-100 text-chai-700">
        <CupIcon className="h-8 w-8" />
      </span>
      <p className="eyebrow mt-6">Error 404</p>
      <h1 className="mt-2 font-display text-3xl font-semibold">We couldn&apos;t find that page</h1>
      <p className="mt-3 max-w-md text-chai-600">The link may be old, or the order or item may no longer exist.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/menu" className="btn btn-primary">Browse the menu</Link>
        <Link href="/" className="btn btn-outline">Go home</Link>
      </div>
    </main>
  );
}
