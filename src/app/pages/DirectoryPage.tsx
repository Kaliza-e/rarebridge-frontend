import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DISEASES,
  CATEGORY_FILTERS,
  STATUS_FILTERS,
  fetchDiseasesFromAPI,
  type Disease,
} from "../data";
import { useDiseaseSearch } from "../utils/search";

import {
  ZebraEmptyState,
  DiseaseCard,
  EdelweissFlower,
  FourPointStar,
  BabyZebraBadge,
} from "../components/common/Visuals";

import {
  Search,
  BookOpen,
  Filter,
  X,
  Stethoscope,
  Microscope,
  BrainCircuit,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  CheckCircle2,
} from "lucide-react";
import { fadeUpVariants, staggerContainerVariants } from "../utils/animations";

type DirectoryPageProps = {
  onDisease: (id: string) => void;
};

const SEARCH_SUGGESTIONS = [
  "MPS I",
  "Alagille Syndrome",
  "Fabry Disease",
  "Gaucher Disease",
  "Phelan-McDermid",
  "Enzyme Deficiency",
  "Metabolic",
];

export default function DirectoryPage({ onDisease }: DirectoryPageProps) {
  const initialSavedQuery = useMemo(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("rb_search_query");
      if (saved) {
        sessionStorage.removeItem("rb_search_query");
        return saved;
      }
    }
    return "";
  }, []);

  const [cat, setCat] = useState("All");
  const [status, setStatus] = useState("All Status");
  const [diseases, setDiseases] = useState<Disease[]>(DISEASES);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 6;

  const searchOptions = useMemo(
    () => ({
      category: cat === "All" ? undefined : cat,
      status: status === "All Status" ? undefined : status,
    }),
    [cat, status]
  );

  const {
    query,
    setQuery,
    results: searchResults,
    isSearching,
  } = useDiseaseSearch(diseases, initialSavedQuery, searchOptions);

  useEffect(() => {
    let cancelled = false;

    async function loadDiseases() {
      setLoading(true);
      try {
        const apiDiseases = await fetchDiseasesFromAPI();

        if (!cancelled && Array.isArray(apiDiseases) && apiDiseases.length > 0) {
          setDiseases(apiDiseases as typeof DISEASES);
        }
      } catch (error) {
        console.error("Failed to load diseases:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDiseases();

    return () => {
      cancelled = true;
    };
  }, []);

  function matchesCategory(d: any, category: string): boolean {
    if (category === "All") return true;
    const target = category.toLowerCase().trim();

    if (Array.isArray(d.categories)) {
      if (d.categories.some((c: string) => String(c).toLowerCase().trim() === target)) return true;
    }
    if (Array.isArray(d.categoryBadges)) {
      if (d.categoryBadges.some((c: string) => String(c).toLowerCase().trim() === target)) return true;
    }
    if (typeof d.category === "string") {
      const parts = d.category.split(/[,/]+/).map((s: string) => s.trim().toLowerCase());
      if (parts.includes(target) || d.category.toLowerCase().trim() === target) return true;
    }

    return false;
  }

  const totalPages = Math.ceil(searchResults.length / itemsPerPage);
  const safeCurrentPage = Math.min(currentPage, Math.max(totalPages, 1));
  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const currentItems = searchResults.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [query, cat, status]);

  function clearFilters() {
    setCat("All");
    setStatus("All Status");
    setQuery("");
  }

  return (
    <div className="relative min-h-screen bg-transparent pb-24 text-[#112250] selection:bg-[#DDF0FA] selection:text-[#112250] overflow-hidden">
      {/* ================= HERO SECTION WITH BACKGROUND IMAGE ================= */}
      <section className="relative overflow-hidden mx-4 sm:mx-6 lg:mx-8 mt-2 mb-6 rounded-[2rem] sm:rounded-[2.75rem] border border-[#112250]/15 shadow-xl bg-[#070D1E]">
        {/* Background Photo & Dark Gradient Overlays */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1600&q=80"
            alt="Clinical specialist reviewing medical guides and diagnostic literature"
            className="h-full w-full object-cover object-center"
          />
          {/* Multi-layer gradient overlays to guarantee WCAG AAA text legibility */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#070D1E]/85 via-[#0D1B3E]/80 to-[#070D1E]/92 pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#070D1E]/40 to-[#070D1E]/80 pointer-events-none" />
        </div>

        {/* Content Container */}
        <div className="relative z-10 mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20 text-center">
          {/* Centered Pill Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-white shadow-xs mb-5">
            <FourPointStar size={11} className="text-[#7DD3FC] shrink-0" />
            <span className="uppercase tracking-wider text-[11px] font-bold">RareBridge Knowledge Base</span>
          </div>

          {/* Centered Large Headline */}
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-black leading-[1.18] tracking-tight text-white max-w-4xl mx-auto drop-shadow-sm">
            Disease Guide
          </h1>

          {/* Centered Subtitle */}
          <p className="font-sans mt-4 max-w-3xl mx-auto text-base sm:text-lg leading-relaxed text-[#D6E0F5] font-normal">
            Discover our growing library of rare diseases. Search by name, explore different categories, and access detailed, medically-vetted guides designed for families, patients, and healthcare providers.
          </p>

          {/* Centered Search Bar */}
          <div className="mt-8 max-w-2xl mx-auto">
            <div className="relative flex items-center rounded-full border-2 border-white/30 bg-white p-2 shadow-2xl focus-within:border-white focus-within:ring-2 focus-within:ring-[#38BDF8] transition-all">
              <Search className="ml-3 h-5 w-5 text-[#3B507D] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by disease name, abbreviation (e.g. ALD, MPS I), or category..."
                aria-label="Search conditions by name, symptom, or ORPHA code"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
                className="w-full bg-transparent px-3 py-2 text-sm text-[#112250] border-0 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none shadow-none focus:shadow-none placeholder:text-[#3B507D]/60 font-medium sm:text-base"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="mr-2 rounded-full bg-[#EDF6FC] p-2 text-xs font-bold text-[#112250] hover:bg-[#DDF0FA] transition-colors cursor-pointer"
                  aria-label="Clear search query"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                onClick={() => { }}
                className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#112250] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1e3a7a] transition-colors shrink-0 shadow-xs cursor-pointer"
              >
                <span>Search</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FILTERS & LISTING SECTION ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Category Pills & Status Select */}
        <div className="mb-8 rounded-3xl border border-[#BCE0F5] bg-white p-6 shadow-xs">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            {/* Categories scrollable */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-callout mr-2 text-xs font-bold uppercase tracking-wider text-[#3B507D] flex items-center gap-1.5">
                <Filter className="h-4 w-4" />
                Category:
              </span>
              {CATEGORY_FILTERS.map((category) => {
                const count = category === "All"
                  ? diseases.length
                  : diseases.filter((d) => matchesCategory(d, category)).length;
                const isActive = cat === category;
                return (
                  <button
                    key={category}
                    onClick={() => setCat(category)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${isActive
                        ? "bg-[#112250] text-white font-bold shadow-xs"
                        : "text-[#112250] bg-[#EDF6FC] hover:bg-[#DDF0FA]"
                      }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${isActive ? "bg-white/20 text-white" : "bg-black/5 text-[#3B507D]"
                        }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Status Select & Reset */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                aria-label="Filter conditions by research status"
                className="rounded-full border border-[#BCE0F5] bg-[#FAF9F5] px-4 py-2 text-xs font-bold text-[#112250] outline-none hover:border-[#112250] transition-colors cursor-pointer"
              >
                {STATUS_FILTERS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              {(cat !== "All" || status !== "All Status" || query) && (
                <button
                  onClick={clearFilters}
                  className="rounded-full border border-[#D4183D]/30 bg-[#FDE8E8] px-4 py-2 text-xs font-bold text-[#D4183D] hover:bg-[#D4183D] hover:text-white transition-all cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Results Counter */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="font-sans text-sm font-bold text-[#3B507D]">
            Showing <strong className="text-[#112250] font-black">{searchResults.length}</strong> rare {searchResults.length === 1 ? "condition" : "conditions"} in catalog
            {query.trim() && (
              <span className="ml-1 text-xs font-normal text-[#3B507D]/80">
                matching &ldquo;<span className="text-[#112250] font-bold">{query.trim()}</span>&rdquo;
              </span>
            )}
          </p>
        </div>

        {/* DISEASE CARDS GRID WITH STAGGER ANIMATIONS & GLOW HOVER */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-64 animate-pulse rounded-2xl bg-white border border-[#BCE0F5]"
              />
            ))}
          </div>
        ) : currentItems.length > 0 ? (
          <motion.div
            variants={staggerContainerVariants}
            initial="hidden"
            animate="visible"
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {currentItems.map((result) => (
              <motion.div
                key={result.disease.id}
                variants={fadeUpVariants}
                whileHover={{ y: -6, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="h-full rounded-2xl transition-all"
              >
                <DiseaseCard
                  disease={result.disease}
                  onClick={() => onDisease(result.disease.id)}
                  matchDetail={query.trim() ? result.bestMatch : null}
                  searchQuery={query}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="rounded-3xl border border-[#BCE0F5] bg-white p-8 sm:p-12 text-center shadow-xs">
            <ZebraEmptyState
              message="No conditions match your search criteria"
              sub="Try broadening your keywords or clearing selected category filters."
            />
            <button
              onClick={clearFilters}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#112250] px-6 py-3 text-sm font-bold text-white hover:bg-[#1e3a7a] transition-colors cursor-pointer shadow-xs"
            >
              <span>Reset All Filters</span>
            </button>
          </div>
        )}

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            <button
              disabled={safeCurrentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#BCE0F5] bg-white text-sm font-bold text-[#112250] disabled:opacity-30 hover:bg-[#EDF6FC] transition-colors cursor-pointer disabled:cursor-not-allowed shadow-xs"
              aria-label="Previous Page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                aria-label={`Go to page ${page}`}
                aria-current={safeCurrentPage === page ? "page" : undefined}
                className={`flex h-11 min-w-[2.75rem] items-center justify-center rounded-full border px-3 text-sm font-black transition-all cursor-pointer shadow-xs ${safeCurrentPage === page
                    ? "border-[#112250] bg-[#112250] text-white shadow-md shadow-[#112250]/20"
                    : "border-[#BCE0F5] bg-white text-[#112250] hover:bg-[#EDF6FC]"
                  }`}
              >
                {page}
              </button>
            ))}

            <button
              disabled={safeCurrentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#BCE0F5] bg-white text-sm font-bold text-[#112250] disabled:opacity-30 hover:bg-[#EDF6FC] transition-colors cursor-pointer disabled:cursor-not-allowed shadow-xs"
              aria-label="Next Page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}