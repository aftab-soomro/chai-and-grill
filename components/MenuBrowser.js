"use client";

import { useEffect, useRef, useState } from "react";
import MenuItemCard from "@/components/MenuItemCard";
import Reveal from "@/components/fx/Reveal";
import EmptyState from "@/components/EmptyState";
import { MenuGridSkeleton } from "@/components/Skeletons";
import { api } from "@/lib/fetcher";
import { AlertIcon, SearchIcon, XIcon } from "@/components/icons";

// Category tabs + search. Each change asks /api/menu?category=&q= for fresh results
// and keeps the URL in sync so filtered links can be shared.
export default function MenuBrowser({ categories, initialItems, initialCategory, initialQuery }) {
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [items, setItems] = useState(initialItems);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const isFirstRender = useRef(true);

  useEffect(() => {
    // The first results came from the server already.
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const params = new URLSearchParams();
      if (category) params.set("category", category);
      if (query.trim()) params.set("q", query.trim());
      const search = params.toString();
      window.history.replaceState(null, "", search ? `/menu?${search}` : "/menu");

      setLoading(true);
      setError("");
      try {
        const data = await api(`/api/menu${search ? `?${search}` : ""}`, { signal: controller.signal });
        setItems(data.items);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250); // small debounce so we don't search on every keystroke

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [category, query, reloadKey]);

  const activeCategory = categories.find((c) => c.slug === category);
  const showSections = !category && !query.trim();
  const sections = showSections
    ? categories
        .map((c) => ({ ...c, items: items.filter((item) => item.category?.slug === c.slug) }))
        .filter((section) => section.items.length > 0)
    : [];

  function resetFilters() {
    setCategory("");
    setQuery("");
  }

  return (
    <div>
      {/* Sticky filter bar */}
      <div className="glass sticky top-16 z-30 -mx-4 rounded-b-3xl border-t-0 px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative lg:order-2 lg:w-72 lg:shrink-0">
            <label htmlFor="menu-search" className="sr-only">Search the menu</label>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-chai-400" />
            <input
              id="menu-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search karahi, chai, rolls…"
              maxLength={60}
              className="input rounded-full pr-10 pl-11"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-chai-500 hover:bg-chai-50"
              >
                <XIcon className="h-4 w-4" />
                <span className="sr-only">Clear search</span>
              </button>
            )}
          </div>

          <nav aria-label="Menu categories" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:order-1 lg:flex-wrap lg:overflow-visible lg:pb-0">
            {[{ slug: "", name: "All" }, ...categories].map((c) => {
              const active = category === c.slug;
              return (
                <button
                  key={c.slug || "all"}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(c.slug)}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                    active
                      ? "scale-105 bg-chai-950 text-grill-400 shadow-[0_8px_20px_-8px_rgb(10_10_10/0.6)]"
                      : "bg-white/70 text-chai-700 ring-1 ring-white hover:-translate-y-0.5 hover:bg-grill-100 hover:ring-grill-300"
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="mt-6" aria-live="polite" aria-busy={loading}>
        <p className="mb-5 text-sm text-chai-600">
          {loading
            ? "Loading…"
            : `${items.length} ${items.length === 1 ? "item" : "items"}${activeCategory ? ` in ${activeCategory.name}` : ""}${
                query.trim() ? ` matching “${query.trim()}”` : ""
              }`}
        </p>

        {error ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertIcon className="h-5 w-5" />
            <span className="flex-1">{error}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setReloadKey((key) => key + 1)}>
              Try again
            </button>
          </div>
        ) : loading ? (
          <MenuGridSkeleton count={8} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={SearchIcon}
            title="No dishes found"
            text={query.trim() ? `Nothing matches “${query.trim()}”. Try another word, like “tikka” or “chai”.` : "This category has no items yet."}
          >
            <button type="button" onClick={resetFilters} className="btn btn-primary">Show the full menu</button>
          </EmptyState>
        ) : showSections ? (
          <div className="space-y-12">
            {sections.map((section) => (
              <section key={section.slug} aria-labelledby={`section-${section.slug}`}>
                <h2 id={`section-${section.slug}`} className="mb-5 font-display text-2xl font-semibold text-chai-950">
                  {section.name}
                </h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {section.items.map((item, index) => (
                    <Reveal key={item.id} delay={(index % 4) * 90} className="h-full">
                      <MenuItemCard item={item} />
                    </Reveal>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, index) => (
              <Reveal key={item.id} delay={(index % 4) * 90} className="h-full">
                <MenuItemCard item={item} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
