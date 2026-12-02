import { PageSkeleton } from "@/components/Skeletons";

// Shown instantly while any page without its own loading.js is being rendered.
export default function Loading() {
  return <PageSkeleton />;
}
