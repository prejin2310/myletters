"use client";

import { useMemo, useState } from "react";
import TemplateCard from "@/components/shared/TemplateCard";
import Button from "@/components/ui/Button";
import PopoverSurface from "@/components/ui/PopoverSurface";
import { Baby, CakeSlice, ChevronDown, ChevronRight, Cross, Grid2X2, Heart, House, Search, SlidersHorizontal, Sparkles } from "lucide-react";

const pageSize = 6;
const categoryIcons = { all: Grid2X2, wedding: Heart, engagement: Sparkles, birthday: CakeSlice, "baby-shower": Baby, housewarming: House, baptism: Cross };

function eventSlug(eventType) {
  return eventType.toLowerCase().replace(/\s+/g, "-");
}

export default function MarketplaceBrowser({ templates, categories, styles }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [style, setStyle] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const filteredTemplates = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return templates
      .filter((template) => category === "all" || eventSlug(template.category) === category)
      .filter((template) => style === "all" || template.style === style)
      .filter((template) => !normalizedQuery || `${template.name} ${template.category} ${template.style}`.toLowerCase().includes(normalizedQuery))
      .sort((first, second) => sort === "popular" ? second.popularity - first.popularity : second.releaseOrder - first.releaseOrder);
  }, [category, query, sort, style, templates]);

  const pageCount = Math.max(1, Math.ceil(filteredTemplates.length / pageSize));
  const visibleTemplates = filteredTemplates.slice((page - 1) * pageSize, page * pageSize);
  const filterLabel = style === "all" ? "Filters" : `Filters: ${style}`;

  function updateFilter(update) {
    update();
    setPage(1);
  }

  function clearFilters() {
    setQuery("");
    setCategory("all");
    setStyle("all");
    setSort("newest");
    setPage(1);
    setFiltersOpen(false);
  }

  function clearStyle() {
    setStyle("all");
    setPage(1);
  }

  return (
    <>
      <label className="marketplace-search">
        <span className="sr-only">Search templates</span>
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => updateFilter(() => setQuery(event.target.value))}
          placeholder="Search templates"
          className="min-h-12 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </label>

      <div className="marketplace-category-wrap">
      <p className="marketplace-category-title">Categories</p>
      <nav aria-label="Browse invitations by occasion" className="marketplace-categories">
        {categories.map((item) => {
          const active = category === item.slug;
          const Icon = categoryIcons[item.slug] || Sparkles;

          return (
            <button
              key={item.slug}
              type="button"
              aria-pressed={active}
              onClick={() => updateFilter(() => setCategory(item.slug))}
              className={`marketplace-category ${active ? "is-active" : ""}`}
            >
              <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
              {item.name}
            </button>
          );
        })}
      </nav><span className="marketplace-category-swipe" aria-hidden="true"><ChevronRight /><ChevronRight /></span>
      </div>

      <div className="marketplace-toolbar">
        <p>{filteredTemplates.length} {filteredTemplates.length === 1 ? "invitation" : "invitations"}</p>
        <div>
          <button type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)} className="marketplace-filter-button">
            <SlidersHorizontal size={16} aria-hidden="true" /> {filterLabel}
          </button>
          <div className="marketplace-sort-wrap"><button type="button" onClick={() => setSortOpen((open) => !open)} className="marketplace-sort" aria-expanded={sortOpen}>{sort === "newest" ? "Newest" : "Popular"}<ChevronDown size={15} aria-hidden="true" /></button>{sortOpen ? <PopoverSurface className="marketplace-sort-menu"><button type="button" onClick={() => { updateFilter(() => setSort("newest")); setSortOpen(false); }} className={sort === "newest" ? "is-active" : ""}>Newest</button><button type="button" onClick={() => { updateFilter(() => setSort("popular")); setSortOpen(false); }} className={sort === "popular" ? "is-active" : ""}>Popular</button></PopoverSurface> : null}</div>
        </div>

        {filtersOpen ? (
          <>
            <button type="button" aria-label="Close filters" className="fixed inset-0 z-40 cursor-default bg-foreground/20 sm:bg-transparent" onClick={() => setFiltersOpen(false)} />
            <PopoverSurface as="section" role="dialog" aria-modal="true" aria-label="Filter invitation templates" className="marketplace-filter-panel fixed inset-x-0 bottom-0 z-50 p-5 sm:absolute sm:inset-auto sm:right-0 sm:top-[calc(100%+0.5rem)] sm:w-72">
              <div className="flex items-center justify-between gap-4">
                <p className="font-display text-3xl font-semibold leading-none text-foreground">Style</p>
                <button type="button" onClick={() => setFiltersOpen(false)} className="min-h-10 px-2 text-sm font-semibold text-muted-foreground hover:text-primary">Done</button>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => updateFilter(() => setStyle("all"))} className={`min-h-11 rounded-md border px-3 text-sm font-semibold ${style === "all" ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground"}`}>All styles</button>
                {styles.map((item) => <button key={item} type="button" onClick={() => updateFilter(() => setStyle(item))} className={`min-h-11 rounded-md border px-3 text-sm font-semibold ${style === item ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground"}`}>{item}</button>)}
              </div>
              {style !== "all" ? <button type="button" onClick={clearStyle} className="mt-5 min-h-10 text-sm font-semibold text-primary hover:underline">Clear style filter</button> : null}
            </PopoverSurface>
          </>
        ) : null}
      </div>

      {visibleTemplates.length ? (
        <>
          <div className="marketplace-grid">
            {visibleTemplates.map((template) => <TemplateCard key={template.id} template={template} />)}
          </div>
          <nav className="marketplace-pagination" aria-label="Invitation pagination"><button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>Previous</button>{Array.from({ length: pageCount }, (_, index) => index + 1).map((item) => <button key={item} type="button" onClick={() => setPage(item)} aria-current={page === item ? "page" : undefined} className={page === item ? "is-active" : ""}>{item}</button>)}<button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount}>Next</button></nav>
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
