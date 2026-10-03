"use client";

import { useMemo, useState } from "react";
import TemplateCard from "@/components/shared/TemplateCard";
import Button from "@/components/ui/Button";

const pageSize = 8;

function eventSlug(eventType) {
  return eventType.toLowerCase().replace(/\s+/g, "-");
}

export default function MarketplaceBrowser({ templates, categories, styles }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [style, setStyle] = useState("all");
  const [sort, setSort] = useState("newest");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filteredTemplates = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return templates
      .filter((template) => category === "all" || eventSlug(template.category) === category)
      .filter((template) => style === "all" || template.style === style)
      .filter((template) => !normalizedQuery || `${template.name} ${template.category} ${template.style}`.toLowerCase().includes(normalizedQuery))
      .sort((first, second) => sort === "popular" ? second.popularity - first.popularity : second.releaseOrder - first.releaseOrder);
  }, [category, query, sort, style, templates]);

  const visibleTemplates = filteredTemplates.slice(0, visibleCount);
  const hasMore = visibleCount < filteredTemplates.length;
  const filterLabel = style === "all" ? "Filters" : `Filters: ${style}`;

  function updateFilter(update) {
    update();
    setVisibleCount(pageSize);
  }

  function clearFilters() {
    setQuery("");
    setCategory("all");
    setStyle("all");
    setSort("newest");
    setVisibleCount(pageSize);
    setFiltersOpen(false);
  }

  function clearStyle() {
    setStyle("all");
    setVisibleCount(pageSize);
  }

  return (
    <>
      <label className="block">
        <span className="sr-only">Search templates</span>
        <input
          type="search"
          value={query}
          onChange={(event) => updateFilter(() => setQuery(event.target.value))}
          placeholder="Search templates"
          className="min-h-12 w-full rounded-lg border border-input bg-warm-white px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground transition-colors focus:border-primary"
        />
      </label>

      <nav aria-label="Browse invitations by occasion" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {categories.map((item) => {
          const active = category === item.slug;

          return (
            <button
              key={item.slug}
              type="button"
              aria-pressed={active}
              onClick={() => updateFilter(() => setCategory(item.slug))}
              className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm font-semibold transition-colors ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-warm-white text-foreground hover:border-primary focus-visible:border-primary"}`}
            >
              <span className={`h-2 w-2 rounded-full ${active ? "bg-primary-foreground" : item.swatch}`} />
              {item.name}
            </button>
          );
        })}
      </nav>

      <div className="relative mt-5 flex min-h-11 items-center justify-between gap-3 border-y border-border/75 py-2 sm:mt-6">
        <p className="text-sm text-muted-foreground">{filteredTemplates.length} {filteredTemplates.length === 1 ? "invitation" : "invitations"}</p>
        <div className="flex items-center gap-2">
          <button type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)} className="min-h-10 rounded-md px-3 text-sm font-semibold text-foreground transition-colors hover:bg-blush-soft focus-visible:bg-blush-soft">
            {filterLabel}
          </button>
          <label className="sr-only" htmlFor="invitation-sort">Sort templates</label>
          <select id="invitation-sort" value={sort} onChange={(event) => updateFilter(() => setSort(event.target.value))} className="min-h-10 rounded-md bg-transparent px-2 text-sm font-semibold text-foreground outline-none transition-colors hover:bg-blush-soft focus:bg-blush-soft">
            <option value="newest">Newest</option>
            <option value="popular">Popular</option>
          </select>
        </div>

        {filtersOpen ? (
          <>
            <button type="button" aria-label="Close filters" className="fixed inset-0 z-40 cursor-default bg-foreground/20 sm:bg-transparent" onClick={() => setFiltersOpen(false)} />
            <section role="dialog" aria-modal="true" aria-label="Filter invitation templates" className="fixed inset-x-0 bottom-0 z-50 rounded-t-lg bg-warm-white p-5 shadow-[0_-18px_50px_rgba(33,29,29,0.16)] sm:absolute sm:inset-auto sm:right-0 sm:top-[calc(100%+0.5rem)] sm:w-72 sm:rounded-lg sm:border sm:border-border sm:shadow-[0_16px_40px_rgba(33,29,29,0.14)]">
              <div className="flex items-center justify-between gap-4">
                <p className="font-display text-3xl font-semibold leading-none text-foreground">Style</p>
                <button type="button" onClick={() => setFiltersOpen(false)} className="min-h-10 px-2 text-sm font-semibold text-muted-foreground hover:text-primary">Done</button>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => updateFilter(() => setStyle("all"))} className={`min-h-11 rounded-md border px-3 text-sm font-semibold ${style === "all" ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground"}`}>All styles</button>
                {styles.map((item) => <button key={item} type="button" onClick={() => updateFilter(() => setStyle(item))} className={`min-h-11 rounded-md border px-3 text-sm font-semibold ${style === item ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground"}`}>{item}</button>)}
              </div>
              {style !== "all" ? <button type="button" onClick={clearStyle} className="mt-5 min-h-10 text-sm font-semibold text-primary hover:underline">Clear style filter</button> : null}
            </section>
          </>
        ) : null}
      </div>

      {visibleTemplates.length ? (
        <>
          <div className="mt-6 grid grid-cols-1 gap-x-4 gap-y-8 min-[360px]:grid-cols-2 sm:mt-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 xl:grid-cols-4">
            {visibleTemplates.map((template) => <TemplateCard key={template.id} template={template} />)}
          </div>
          {hasMore ? <div className="mt-10 text-center sm:mt-14"><Button type="button" variant="outline" onClick={() => setVisibleCount((count) => count + pageSize)}>Load more</Button></div> : null}
        </>
      ) : (
        <div className="mt-8 border-y border-border py-16 text-center sm:py-20">
          <p className="font-display text-4xl font-semibold leading-none text-foreground">Nothing quite matches yet.</p>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-muted-foreground">Try a different occasion, style, or search term.</p>
          <Button type="button" variant="outline" onClick={clearFilters} className="mt-6">Show all invitations</Button>
        </div>
      )}
    </>
  );
}

