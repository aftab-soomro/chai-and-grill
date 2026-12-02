"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { RefreshIcon, Spinner } from "@/components/icons";

// Re-runs the server component for the current page to fetch fresh numbers.
export default function RefreshButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      disabled={isPending}
      className="btn btn-outline btn-sm"
    >
      {isPending ? <Spinner /> : <RefreshIcon className="h-4 w-4" />}
      {isPending ? "Refreshing…" : "Refresh"}
    </button>
  );
}
