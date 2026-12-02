"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRightIcon } from "@/components/icons";

// A thin golden reading-progress bar at the very top, and a floating glass
// "back to top" button that appears after scrolling down.
export default function ScrollChrome() {
  const bar = useRef(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let frame = 0;
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
      setShowTop(window.scrollY > 700);
    }
    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
        <div
          ref={bar}
          className="h-full origin-left bg-linear-to-r from-grill-300 via-grill-500 to-chai-950"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`glass fixed right-4 bottom-28 z-40 grid h-12 w-12 place-items-center rounded-full text-chai-950 transition-all duration-300 hover:-translate-y-1 md:bottom-6 ${
          showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
        tabIndex={showTop ? 0 : -1}
      >
        <ArrowRightIcon className="h-5 w-5 -rotate-90" />
        <span className="sr-only">Back to top</span>
      </button>
    </>
  );
}
