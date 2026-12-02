"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertIcon, RefreshIcon } from "@/components/icons";

// Shown when a page throws (for example the database is temporarily unreachable).
export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-red-100 text-red-700">
        <AlertIcon className="h-8 w-8" />
      </span>
      <h1 className="mt-6 font-display text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-3 max-w-md text-chai-600">
        We couldn&apos;t load this page. Please check your connection and try again.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => reset()} className="btn btn-primary">
          <RefreshIcon className="h-4 w-4" /> Try again
        </button>
        <Link href="/" className="btn btn-outline">Go home</Link>
      </div>
    </main>
  );
}
