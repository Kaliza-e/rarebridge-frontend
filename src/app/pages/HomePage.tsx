import { useEffect, useState, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { apiService } from "../services/api.service";
import {
  DISEASES,
  fetchDiseasesFromAPI,
  type Disease,
} from "../data";
import { DiseaseSearchIndex, renderHighlightedText } from "../utils/search";

import {
  DiseaseCard,
  EdelweissFlower,
  FourPointStar,
  BabyZebraBadge,
  ZebraStripeDivider,
} from "../components/common/Visuals";

import {
  BookOpen,
  Stethoscope,
  Microscope,
  HeartHandshake,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  BrainCircuit,
  Users,
  Search,
  CheckCircle2,
  ShieldCheck,
  Heart,
  Activity,
  Dna,
} from "lucide-react";

interface HomePageProps {
  onNav: (view: string) => void;
  onDisease: (id: string) => void;
}

const HERO_SLIDES = [
  {
    tag: "THE SYMBOL OF RARE CONDITIONS",
    badge: "When You Hear Hoofbeats, Think Zebras",
    title: "In medicine, when you hear hoofbeats, think of zebras",
    subtitle: "Zebras represent rare diseases worldwide. We bring clinical clarity, empathetic guidance, and compassionate community to families navigating rare conditions.",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1920&q=80",
    alt: "Hopeful smiling child looking towards a brighter future",
    cornerTopic: "The Zebra Metaphor",
    cornerDesc: "In Medicine, When You Hear Hoofbeats, Think of Rare Diseases",
  },
  {
    tag: "CHILD-FRIENDLY & FAMILY-CENTERED",
    badge: "Plain-Language Medicine",
    title: "Understanding rare conditions with clarity, care & hope",
    subtitle: "Plain-language medical guides, world-class specialist directories, and compassionate family support for children, parents, and caregivers.",
    image: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=1920&q=80",
    alt: "Happy child smiling warmly in natural sunlight",
    cornerTopic: "Family Health Guides",
    cornerDesc: "Plain-Language Guidance Sourced from Certified Pediatric Networks",
  },
  {
    tag: "CAREGIVER & PEER SUPPORT",
    badge: "Compassionate Support Circles",
    title: "Connecting parents & caregivers through real experience",
    subtitle: "You are never alone. Join parent support circles, practical caregiver wellness guides, and peer advocacy networks.",
    image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1920&q=80",
    alt: "Smiling child surrounded by supportive family",
    cornerTopic: "Caregiver Circles",
    cornerDesc: "Peer Advocacy & Practical Caregiver Wellness Support",
  },
  {
    tag: "PLAIN-LANGUAGE MEDICAL EDUCATION",
    badge: "7,000+ Verified Conditions",
    title: "Simplifying complex genetic reports into everyday guidance",
    subtitle: "Our certified clinical networks break down ORPHA codes, symptoms, and inheritance patterns into clear, encouraging steps.",
    image: "https://images.unsplash.com/photo-1543332164-6e82f355badc?auto=format&fit=crop&w=1920&q=80",
    alt: "Hopeful child with a gentle smile in open daylight",
    cornerTopic: "Clinical Clarity",
    cornerDesc: "Turning Complex Genetics into Clear Everyday Steps",
  },
];

export const HomePage = ({ onNav, onDisease }: HomePageProps) => {
  const [diseases, setDiseases] = useState<Disease[]>(DISEASES);
  const [isLoading, setIsLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState<"checking" | "online" | "offline">("checking");

  // Hero Carousel State
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Search Index for live intelligent disease search
  const searchIndex = useMemo(() => new DiseaseSearchIndex(diseases), [diseases]);

  const liveSearchResults = useMemo(() => {
    const q = searchQuery.trim();
    if (!q || q.length < 2) return [];
    return searchIndex.search(q, { limit: 5 });
  }, [searchIndex, searchQuery]);

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;

    apiService.getHealth()
      .then(() => {
        if (isMounted) setApiStatus("online");
      })
      .catch(() => {
        if (isMounted) setApiStatus("offline");
      });

    const loadDiseases = async () => {
      try {
        setIsLoading(true);
        const result = await fetchDiseasesFromAPI();
        if (isMounted && Array.isArray(result) && result.length > 0) {
          setDiseases(result as Disease[]);
        }
      } catch (error) {
        console.error("Unable to load diseases:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadDiseases();

    return () => {
      isMounted = false;
    };
  }, []);

  // Auto-advance hero carousel every 6.5 seconds
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined" && searchQuery.trim()) {
      sessionStorage.setItem("rb_search_query", searchQuery.trim());
    }
    onNav("directory");
  };

  const featuredDiseases = diseases.slice(0, 6);
  const activeSlide = HERO_SLIDES[currentSlide];

  return (
    <div className="relative min-h-screen overflow-hidden bg-transparent text-[#112250] selection:bg-[#DDF0FA] selection:text-[#112250]">
      {/* ================= HERO SECTION (Tour Architecture - Edge-to-Edge with Modern Curved Bottom) ================= */}
      <section className="relative overflow-hidden w-full m-0 rounded-b-2xl sm:rounded-b-3xl shadow-xl bg-[#070D1E] min-h-[660px] lg:min-h-[740px] flex flex-col justify-between pt-24 sm:pt-32 lg:pt-36 pb-8 sm:pb-12">
        {/* Background Visual Carousel with Gentle Ken-Burns Crossfade */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.tag}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                currentSlide === idx ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              <img
                src={slide.image}
                alt={slide.alt}
                className="h-full w-full object-cover object-[center_35%] transition-transform duration-[8500ms] ease-out scale-105 select-none"
              />
              {/* Clean solid scrim guaranteeing WCAG AAA contrast */}
              <div className="absolute inset-0 bg-[#070D1E]/75 pointer-events-none" />
            </div>
          ))}
        </div>

        {/* Centered Hero Content with Wordings Animations */}
        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 text-center my-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="space-y-4 sm:space-y-6"
            >
              {/* Large Animated Headline */}
              <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] font-bold leading-[1.15] text-white max-w-4xl mx-auto">
                {activeSlide.title}
              </h1>

              {/* Animated Subtitle */}
              <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg leading-relaxed text-[#D6E0F5] font-normal">
                {activeSlide.subtitle}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Central Search Bar */}
          <div ref={searchContainerRef} className="w-full max-w-xl mx-auto pt-6 sm:pt-7 relative">
            <form
              onSubmit={handleSearchSubmit}
              className="group relative flex items-center rounded-xl bg-white border border-white/40 shadow-xl p-1.5 sm:p-2 transition-all duration-200 focus-within:shadow-[0_12px_36px_rgba(0,0,0,0.3)]"
            >
              <div className="flex items-center pl-3 sm:pl-3.5 pr-2 pointer-events-none text-[#112250]/50 transition-colors group-focus-within:text-[#112250]">
                <Search className="h-4 w-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchFocused(true);
                }}
                onFocus={() => setIsSearchFocused(true)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setIsSearchFocused(false);
                  }
                }}
                placeholder="Search 7,000+ conditions, genes, symptoms, or specialists..."
                aria-label="Search conditions"
                autoComplete="off"
                spellCheck="false"
                className="w-full bg-transparent py-2 sm:py-2.5 pr-3 text-xs sm:text-sm md:text-base text-[#112250] placeholder:text-[#112250]/45 font-medium border-0 outline-none focus:outline-none focus:ring-0 shadow-none"
              />
              <button
                type="submit"
                aria-label="Search RareBridge"
                className="shrink-0 flex items-center gap-1.5 rounded-lg bg-[#112250] hover:bg-[#1A3365] px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-heading font-semibold text-white transition-colors duration-200 cursor-pointer active:scale-95"
              >
                <span>Search</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            {/* Live Search Autocomplete Dropdown */}
            <AnimatePresence>
              {isSearchFocused && searchQuery.trim().length >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 right-0 top-full mt-2 z-50 rounded-xl bg-white border border-[#112250]/15 shadow-2xl overflow-hidden text-left"
                >
                  {liveSearchResults.length > 0 ? (
                    <div>
                      <div className="px-4 py-2.5 bg-[#F7FBFE] border-b border-[#112250]/10 flex items-center justify-between text-xs font-heading font-semibold text-[#3B507D]">
                        <span>Matching Conditions ({liveSearchResults.length})</span>
                      </div>
                      <div className="max-h-[320px] overflow-y-auto py-1">
                        {liveSearchResults.map((result) => {
                          const categoryLabel =
                            result.disease.category ||
                            (Array.isArray(result.disease.categoryBadges) &&
                              result.disease.categoryBadges[0]) ||
                            "Rare Condition";
                          const isSpecialMatch =
                            result.bestMatch && result.bestMatch.field !== "official_name";

                          return (
                            <div
                              key={result.disease.id}
                              role="button"
                              tabIndex={0}
                              onClick={() => {
                                setIsSearchFocused(false);
                                onDisease(result.disease.id);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  setIsSearchFocused(false);
                                  onDisease(result.disease.id);
                                }
                              }}
                              className="group px-4 py-3 hover:bg-[#EDF6FC] transition-colors cursor-pointer flex items-center justify-between gap-3 text-left"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-0.5">
                                  <span className="font-heading font-bold text-sm text-[#112250] group-hover:text-[#1C376F] transition-colors truncate">
                                    {renderHighlightedText(result.disease.name, searchQuery)}
                                  </span>
                                  <span className="text-xs font-medium text-[#3B507D]">
                                    {categoryLabel}
                                  </span>
                                </div>
                                {isSpecialMatch && (
                                  <p className="text-xs text-[#3B507D] truncate">
                                    <span className="font-semibold text-[#112250]">
                                      {result.bestMatch.fieldLabel}:
                                    </span>{" "}
                                    &ldquo;{result.bestMatch.termLabel || result.bestMatch.matchedText}&rdquo;
                                  </p>
                                )}
                              </div>
                              <ArrowRight className="h-4 w-4 text-[#3B507D] group-hover:text-[#112250] shrink-0 transition-transform group-hover:translate-x-0.5" />
                            </div>
                          );
                        })}
                      </div>
                      <div className="px-4 py-2.5 bg-[#F7FBFE] border-t border-[#112250]/10 text-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            setIsSearchFocused(false);
                            handleSearchSubmit(e);
                          }}
                          className="text-xs font-heading font-bold text-[#112250] hover:text-[#1C376F] inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>Explore all results in Directory</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 text-center">
                      <p className="text-xs sm:text-sm font-semibold text-[#112250]">
                        No exact or synonym matches found for &ldquo;{searchQuery.trim()}&rdquo;
                      </p>
                      <p className="text-xs text-[#3B507D] mt-1">
                        Try common names, acronyms (e.g. EB, ALD), or symptoms (e.g. fragile skin).
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          setIsSearchFocused(false);
                          handleSearchSubmit(e);
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#112250] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e3a7a] transition-colors cursor-pointer"
                      >
                        <span>Search full directory</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quick Action Shortcuts */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNav("directory")}
                className="inline-flex items-center gap-2 rounded-lg bg-[#112250] hover:bg-[#1C376F] border border-white/25 px-4 py-2.5 text-xs sm:text-sm font-heading font-semibold text-white transition-colors active:scale-95 cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-[#BCE0F5]" />
                <span>Browse Disease Library</span>
              </button>

              <button
                type="button"
                onClick={() => onNav("community")}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B1736] hover:bg-[#112250] border border-white/25 px-4 py-2.5 text-xs sm:text-sm font-heading font-semibold text-white transition-colors active:scale-95 cursor-pointer"
              >
                <Users className="h-4 w-4 text-[#BCE0F5]" />
                <span>Join Caregiver Community</span>
              </button>
            </div>
          </div>
        </div>

        {/* ================= BOTTOM CAROUSEL CONTROLLER ================= */}
        <div className="max-w-7xl mx-auto w-full relative z-20 flex items-center justify-end pt-4 px-4 sm:px-6">
          <div className="flex items-center gap-2 bg-[#070D1E]/85 px-3.5 py-2 rounded-lg border border-white/15 text-white">
            {/* Prev Arrow */}
            <button
              type="button"
              onClick={handlePrevSlide}
              aria-label="Previous slide"
              className="text-white/70 hover:text-white transition-colors p-0.5 cursor-pointer active:scale-90"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            {/* Slide Indicators */}
            <div className="flex items-center gap-1.5 mx-1">
              {HERO_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`transition-all duration-300 rounded-sm cursor-pointer h-1.5 ${
                    currentSlide === idx
                      ? "w-6 bg-[#BCE0F5]"
                      : "w-2 bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>

            {/* Next Arrow */}
            <button
              type="button"
              onClick={handleNextSlide}
              aria-label="Next slide"
              className="text-white/70 hover:text-white transition-colors p-0.5 cursor-pointer active:scale-90"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ================= IMPACT & METRICS SECTION ================= */}
      <section className="pt-14 sm:pt-18 pb-8 sm:pb-12 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                number: "7,000+",
                label: "Rare Conditions",
                subtext: "Plain-language medical guides",
                icon: BookOpen,
                bg: "bg-[#112250] text-white",
                iconBox: "bg-white/10 text-white",
              },
              {
                number: "2,400+",
                label: "Verified Specialists",
                subtext: "Top metabolic & genetic experts",
                icon: Stethoscope,
                bg: "bg-white border border-[#112250]/12 text-[#112250]",
                iconBox: "bg-[#EDF6FC] text-[#112250]",
              },
              {
                number: "850+",
                label: "Research Trials",
                subtext: "Gene therapy & pipeline updates",
                icon: Microscope,
                bg: "bg-[#D6EAF5] text-[#112250]",
                iconBox: "bg-white text-[#112250]",
              },
              {
                number: "120K+",
                label: "Families Supported",
                subtext: "Compassionate peer advocacy",
                icon: HeartHandshake,
                bg: "bg-[#EDF6FC] text-[#112250]",
                iconBox: "bg-white text-[#112250]",
              },
            ].map((stat, i) => {
              const IconComp = stat.icon;
              return (
                <div
                  key={i}
                  className={`rounded-2xl p-6 sm:p-7 transition-shadow duration-200 hover:shadow-md ${stat.bg}`}
                >
                  <div className="mb-4">
                    <div className={`inline-flex rounded-lg p-2.5 ${stat.iconBox}`}>
                      <IconComp className="h-5 w-5 text-current" />
                    </div>
                  </div>
                  <h3 className="font-heading font-bold text-3xl sm:text-4xl">
                    {stat.number}
                  </h3>
                  <p className="font-sans font-semibold text-sm mt-1">{stat.label}</p>
                  <p className="font-sans text-xs opacity-75 mt-0.5">{stat.subtext}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= THE 4 PILLARS OF RAREBRIDGE ================= */}
      <section className="py-16 sm:py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Section Header */}
          <div className="mx-auto max-w-3xl text-center space-y-3">
            <p className="text-sm font-semibold text-[#3B507D]">
              What RareBridge Offers
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-[#112250]">
              Everything your family needs, in one friendly space
            </h2>
            <p className="text-[#3B507D] leading-relaxed text-base md:text-lg max-w-2xl mx-auto font-normal">
              No medical jargon wall. Just reliable, easy-to-understand guidance created with empathy, helping families gain an early and worthwhile start in understanding rare conditions.
            </p>
          </div>

          {/* 2x2 Pillar Grid */}
          <div className="mt-12 grid gap-6 sm:gap-8 md:grid-cols-2">
            {[
              {
                view: "directory",
                icon: BookOpen,
                title: "Disease Library",
                summary: "7,000+ conditions · Genetic causes · Plain-language summaries",
                desc: "Comprehensive conditions simplified with symptoms, genetic inheritance patterns, and everyday medical guidance for parents and children.",
                cta: "Explore Disease Library",
              },
              {
                view: "specialists",
                icon: Stethoscope,
                title: "Find Specialists",
                summary: "Pediatric geneticists · Metabolic clinics · Global centers",
                desc: "Direct connections to top pediatric geneticists, metabolic doctors, and specialized academic medical centers worldwide.",
                cta: "Find Medical Experts",
              },
              {
                view: "research",
                icon: Microscope,
                title: "Research & Trials",
                summary: "Gene therapies · Enzyme replacements · Active registries",
                desc: "Stay updated on groundbreaking enzyme therapies, gene editing, and active clinical trials providing real clinical hope.",
                cta: "View Clinical Trials",
              },
              {
                view: "community",
                icon: Users,
                title: "Caregiver Community",
                summary: "Parent support · Caregiver wellness · Moderated circles",
                desc: "Connect with parents and caregivers sharing real experiences, emotional support, school advocacy tips, and advice.",
                cta: "Join Support Circles",
              },
            ].map((pillar) => {
              const IconComp = pillar.icon;
              return (
                <div
                  key={pillar.view}
                  onClick={() => onNav(pillar.view)}
                  className="group flex flex-col justify-between rounded-2xl border border-[#112250]/12 bg-white p-7 sm:p-9 hover:border-[#112250]/35 hover:shadow-md transition-all duration-200 cursor-pointer"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-[#EDF6FC] text-[#112250] flex items-center justify-center group-hover:bg-[#D6EAF5] transition-colors">
                      <IconComp className="h-6 w-6 text-[#112250]" />
                    </div>

                    <h3 className="mt-5 font-heading text-2xl font-bold text-[#112250] group-hover:text-[#1e3a7a] transition-colors">
                      {pillar.title}
                    </h3>

                    <p className="mt-1.5 text-xs font-medium text-[#3B507D]">
                      {pillar.summary}
                    </p>

                    <p className="mt-3 text-sm sm:text-base text-[#3B507D] leading-relaxed font-normal">
                      {pillar.desc}
                    </p>
                  </div>

                  <div className="pt-6">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#112250] group-hover:text-[#1e3a7a] transition-colors">
                      <span>{pillar.cta}</span>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= FAMILY & CAREGIVER SPLIT SECTION ================= */}
      <section className="py-16 sm:py-24 relative bg-[#F7FBFE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            {/* Left: 5 Cols Editorial Photo */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-lg">
                <img
                  src="/rarebridge_family_photo.png"
                  alt="RareBridge supportive family photo"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-[#070D1E]/80 p-6 text-white">
                  <p className="font-heading text-lg sm:text-xl font-semibold leading-snug">
                    &ldquo;Compassionate guidance &amp; community for every rare family journey.&rdquo;
                  </p>
                </div>
              </div>
            </div>

            {/* Right: 7 Cols Open Editorial Grid */}
            <div className="lg:col-span-7 space-y-8">
              <div>
                <p className="text-sm font-semibold text-[#3B507D]">
                  Family Support &amp; Guidance
                </p>
                <h2 className="mt-2 font-heading text-3xl sm:text-4xl font-bold text-[#112250]">
                  Built by families, for families affected by rare conditions
                </h2>
                <p className="mt-3 text-[#3B507D] text-base leading-relaxed font-normal">
                  Receiving a rare diagnosis can feel overwhelming. RareBridge brings together medical truth, hopeful science, and empathetic families to ensure no caregiver walks this journey in the dark.
                </p>
              </div>

              {/* Open 2x2 Editorial Grid (No repetitive card wrappers) */}
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 text-[#112250] font-bold">
                    <Heart className="h-4 w-4 text-[#112250]" />
                    <h4 className="font-heading text-base">Family-Centered Care</h4>
                  </div>
                  <ul className="space-y-1.5 text-sm text-[#3B507D] list-disc pl-5 leading-relaxed">
                    <li>Plain-language summaries designed for parents &amp; kids.</li>
                    <li>Symptom management and school advocacy tips.</li>
                    <li>No intimidating medical jargon walls.</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 text-[#112250] font-bold">
                    <ShieldCheck className="h-4 w-4 text-[#112250]" />
                    <h4 className="font-heading text-base">Medical Integrity</h4>
                  </div>
                  <ul className="space-y-1.5 text-sm text-[#3B507D] list-disc pl-5 leading-relaxed">
                    <li>Sourced directly from certified medical geneticists.</li>
                    <li>ORPHA and OMIM diagnostic code cross-referencing.</li>
                    <li>Source transparency on all disease entries.</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 text-[#112250] font-bold">
                    <Users className="h-4 w-4 text-[#112250]" />
                    <h4 className="font-heading text-base">Peer Support Circles</h4>
                  </div>
                  <ul className="space-y-1.5 text-sm text-[#3B507D] list-disc pl-5 leading-relaxed">
                    <li>Safe, confidential discussions with other families.</li>
                    <li>Caregiver wellness and burnout prevention guides.</li>
                    <li>Connecting families worldwide with similar conditions.</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 text-[#112250] font-bold">
                    <Activity className="h-4 w-4 text-[#112250]" />
                    <h4 className="font-heading text-base">Research &amp; Hope</h4>
                  </div>
                  <ul className="space-y-1.5 text-sm text-[#3B507D] list-disc pl-5 leading-relaxed">
                    <li>Active gene editing and enzyme therapy pipeline tracks.</li>
                    <li>Clear guides on clinical trial enrollment.</li>
                    <li>Regular medical updates explained simply.</li>
                  </ul>
                </div>
              </div>

              {/* Reassurance Callout */}
              <div className="border-l-4 border-[#112250] bg-white px-5 py-4 flex items-center gap-3 rounded-r-xl">
                <BabyZebraBadge size={24} className="shrink-0" />
                <p className="text-sm font-semibold text-[#112250]">
                  Our commitment is clear: plain language, zero barriers, and supportive community for every caregiver.
                </p>
              </div>

              <div className="pt-1 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNav("about")}
                  className="rounded-xl bg-[#112250] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1e3a7a] transition-colors cursor-pointer"
                >
                  Our Story &amp; Mission
                </button>
                <button
                  type="button"
                  onClick={() => onNav("community")}
                  className="rounded-xl border border-[#112250] bg-white px-6 py-3 text-sm font-semibold text-[#112250] hover:bg-[#EDF6FC] transition-colors cursor-pointer"
                >
                  Connect with Families
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= EXPLORE DISEASES PREVIEW SECTION ================= */}
      <section className="py-16 sm:py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-[#3B507D]">
                Featured Diseases
              </p>
              <h2 className="mt-1 font-heading text-3xl font-bold text-[#112250] md:text-4xl">
                Explore Rare Diseases
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#3B507D] max-w-xl font-normal leading-relaxed">
                Clear, medically-vetted guides to help families, caregivers, and clinicians understand rare conditions with confidence.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNav("directory")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#112250] hover:text-[#1C376F] transition-colors cursor-pointer shrink-0"
            >
              <span>Explore full library</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Disease Preview Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredDiseases.map((disease) => (
              <DiseaseCard
                key={disease.id}
                disease={disease}
                onClick={() => onDisease(disease.id)}
              />
            ))}
          </div>

          {/* Prominent CTA: Explore the Disease Guide */}
          <div className="rounded-2xl border border-[#112250]/12 bg-[#F7FBFE] p-8 sm:p-10 text-center">
            <div className="max-w-2xl mx-auto space-y-3">
              <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#112250]">
                Explore the Disease Guide
              </h3>
              <p className="text-sm sm:text-base text-[#3B507D] font-normal leading-relaxed">
                Discover our growing library of rare diseases. Search by name, explore different categories, and access detailed information.
              </p>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => onNav("directory")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#112250] hover:bg-[#1C376F] text-white px-7 py-3.5 text-sm font-heading font-semibold transition-colors active:scale-95 cursor-pointer"
                >
                  <BookOpen className="h-4 w-4 text-[#BCE0F5]" />
                  <span>Explore the Disease Guide</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;