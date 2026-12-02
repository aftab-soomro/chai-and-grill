"use client";

import Image from "next/image";
import { useState } from "react";
import { IMAGE_HOSTS } from "@/lib/constants";
import { CupIcon } from "@/components/icons";

function canOptimize(src) {
  try {
    return IMAGE_HOSTS.includes(new URL(src).hostname);
  } catch {
    return false;
  }
}

// next/image wrapper for menu photos. Fills its (relative) parent.
// Known hosts are optimised; any other https image is shown as-is,
// so an admin can paste an image URL from anywhere without breaking the page.
// If an image fails to load, a neutral placeholder is shown instead of a broken icon.
export default function FoodImage({ src, alt, sizes = "(min-width: 1024px) 300px, 50vw", priority = false, className = "" }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="absolute inset-0 grid place-items-center bg-linear-to-br from-cream-200 to-chai-100 text-chai-400"
      >
        <CupIcon className="h-10 w-10" />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={!canOptimize(src)}
      onError={() => setFailedSrc(src)}
      className={`object-cover ${className}`}
    />
  );
}
