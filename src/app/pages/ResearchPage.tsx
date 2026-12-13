import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { DISEASES, fetchDiseasesFromAPI, type Disease } from "../data";

import {
  Microscope,
  FlaskConical,
  Users,
  ExternalLink,
  BookOpen,
  Dna,
  HeartHandshake,
  Filter,
  BrainCircuit,
  CheckCircle2,
  X,
  Building2,
  Calendar,
  Layers,
  ArrowRight,
} from "lucide-react";

import { EdelweissFlower, ZebraMascot, FourPointStar } from "../components/common/Visuals";
import { fadeUpVariants, staggerContainerVariants, modalPanelVariants, overlayBackdropVariants } from "../utils/animations";

const RESEARCH_TABS = [
  "All Programs",
  "Gene Therapies",
  "Enzyme Replacement",
  "CRISPR & RNA",
  "Clinical Registries",
];

export default function ResearchPage() {
  const [diseases, setDiseases] = useState<Disease[]>(DISEASES);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("All Programs");
  const [selectedResearch, setSelectedResearch] = useState<{
    diseaseName: string;
    category: string;
    researchName: string;
    why?: string;
    url?: string;
    stage?: string;
  } | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      try {
        setIsLoading(true);
        const result = await fetchDiseasesFromAPI();
        if (isMounted && Array.isArray(result) && result.length > 0) {
          setDiseases(result as any);
        }
      } catch (err) {
        console.error("Failed to load research data:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredDiseases = diseases.filter((d) => {
    const desc = (typeof d?.shortDesc === "string" ? d.shortDesc : (typeof d?.overview === "string" ? d.overview : "")).toLowerCase();
    const cat = (typeof d?.category === "string" ? d.category : "");
    const name = (typeof d?.name === "string" ? d.name : "");

    if (activeTab === "All Programs") return true;
    if (activeTab === "Gene Therapies") return desc.includes("gene") || cat.includes("Metabolic");
    if (activeTab === "Enzyme Replacement") return name.includes("MPS") || name.includes("Fabry") || name.includes("Gaucher");
    if (activeTab === "CRISPR & RNA") return desc.includes("genetic") || desc.includes("mutation");
    if (activeTab === "Clinical Registries") return true;
    return true;
  });

  return (
    <div className="relative min-h-screen bg-transparent pb-24 text-[#112250] selection:bg-[#DDF0FA] selection:text-[#112250] overflow-hidden">
      {/* ================= HERO SECTION ================= */}
      <section className="relative overflow-hidden mx-4 sm:mx-6 lg:mx-8 mt-2 mb-6 rounded-2xl border border-[#112250]/12 shadow-lg bg-[#070D1E]">
        {/* Background Photo & Clean Solid Scrim */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1600&q=80"
            alt="Medical research scientist conducting molecular genetic trial experiments"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#070D1E]/75 pointer-events-none" />
        </div>

        {/* Content Container */}
        <div className="relative z-10 mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20 text-center">
          <p className="text-sm font-semibold text-[#BCE0F5] mb-3">
            Clinical Research &amp; Trials
          </p>

          {/* Centered Large Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-bold leading-[1.18] text-white max-w-4xl mx-auto"
          >
            Advancing Discoveries, Gene Therapies &amp; Active Trials
          </motion.h1>

          {/* Centered Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="font-sans mt-4 max-w-3xl mx-auto text-base sm:text-lg leading-relaxed text-[#D6E0F5] font-normal"
          >
            Track active gene replacement therapies, enzyme replacement pipelines, and clinical trial milestones in clear, encouraging, family-friendly terms.
          </motion.p>

          {/* Centered Action Button */}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href="#programs"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-semibold text-[#112250] hover:bg-[#EDF6FC] transition-colors cursor-pointer"
            >
              <Microscope className="h-4 w-4 text-[#112250]" />
              <span>Browse 850+ Active Trials</span>
            </a>
          </div>
        </div>
      </section>

      {/* ================= RESEARCH PROGRAMS LISTING ================= */}
      <section id="programs" className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        {/* Research Filter Tabs */}
        <div className="mb-8 rounded-2xl border border-[#112250]/12 bg-white p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-[#3B507D] flex items-center gap-1.5">
              <Filter className="h-4 w-4" />
              Focus Area:
            </span>
            {RESEARCH_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${activeTab === tab
                    ? "bg-[#112250] text-white"
                    : "bg-[#EDF6FC] text-[#112250] hover:bg-[#DDF0FA]"
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 sm:p-10 border border-[#112250]/12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-sm font-semibold text-[#3B507D]">
                Clinical Trials &amp; Registries
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#112250] mt-1 font-heading">
                Active Research Programs by Condition
              </h2>
            </div>
            <span className="text-xs font-medium text-[#3B507D] self-start sm:self-end">
              Updated September 2026
            </span>
          </div>

          {isLoading ? (
            <div className="py-16 text-center text-[#3B507D] font-medium">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#112250] border-t-transparent mx-auto mb-3" />
              Loading rare disease research programs...
            </div>
          ) : (
            <motion.div
              variants={staggerContainerVariants}
              initial="hidden"
              animate="visible"
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredDiseases.slice(0, 9).map((d, i) => {
                const leadOrg = (d as any).researchOrganizations?.[0];
                const leadTrial = (d as any).clinicalTrials?.[0];
                const leadFallback = d.research?.[0];

                const leadName =
                  (leadOrg && (leadOrg.title || leadOrg.name)) ||
                  (leadTrial && (leadTrial.trialName || leadTrial.organization)) ||
                  (leadFallback && leadFallback.name) ||
                  "National Institutes of Health & Genetic Registry";

                const leadWhy =
                  (leadTrial && (leadTrial.phase ? `${leadTrial.phase}: ${leadTrial.drug || "Investigational Agent"}` : leadTrial.drug)) ||
                  (leadOrg && (leadOrg.description || leadOrg.focus)) ||
                  (leadFallback && leadFallback.why) ||
                  "Ongoing clinical observation and biomarker analysis.";

                const leadUrl =
                  (leadOrg && (leadOrg.url || leadOrg.link)) ||
                  (leadTrial && leadTrial.url) ||
                  (leadFallback as any)?.url ||
                  undefined;

                const phaseBadge = (i % 3 === 0) ? "Phase II Trial" : (i % 3 === 1) ? "Phase III Trial" : "Gene Therapy Pipeline";

                const rawOverview = (d as any).overview;
                const overviewStr = typeof rawOverview === "string"
                  ? rawOverview
                  : typeof rawOverview?.simple === "string"
                  ? rawOverview.simple
                  : "";

                const cleanDesc =
                  typeof d.shortDesc === "string" && d.shortDesc.trim()
                    ? d.shortDesc.replace(/<!--rbm:[^>]*-->/gi, "").trim()
                    : overviewStr
                    ? overviewStr.replace(/<!--rbm:[^>]*-->/gi, "").trim().slice(0, 160)
                    : "Comprehensive research profiles and observational clinical registries.";

                return (
                  <motion.div
                    key={d.id}
                    variants={fadeUpVariants}
                    whileHover={{ y: -6, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    role="button"
                    tabIndex={0}
                    aria-label={`View clinical trial details for ${d.name}`}
                    onClick={() =>
                      setSelectedResearch({
                        diseaseName: d.name,
                        category: d.category,
                        researchName: leadName,
                        why: leadWhy,
                        url: leadUrl,
                        stage: phaseBadge,
                      })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedResearch({
                          diseaseName: d.name,
                          category: d.category,
                          researchName: leadName,
                          why: leadWhy,
                          url: leadUrl,
                          stage: phaseBadge,
                        });
                      }
                    }}
                    className="group cursor-pointer rounded-xl border border-[#112250]/12 bg-[#F7FBFE] p-6 transition-all duration-200 hover:bg-white hover:border-[#112250]/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#112250] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#3B507D]">
                          {phaseBadge}
                        </span>
                        <Dna className="h-4 w-4 text-[#243B6B] shrink-0" />
                      </div>

                      <h3 className="mt-3 font-heading text-xl font-bold text-[#112250] group-hover:text-[#243B6B]">
                        {d.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#3B507D] font-normal line-clamp-2">
                        {cleanDesc}
                      </p>

                      <div className="mt-4 pt-2">
                        <p className="text-xs font-semibold text-[#112250]">Lead Center</p>
                        <p className="text-xs font-medium text-[#3B507D] mt-0.5 line-clamp-1">{leadName}</p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between text-xs font-semibold text-[#112250] group-hover:text-[#243B6B]">
                      <span>View Trial Details</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>

      {/* ================= ZEBRA MASCOT RESEARCH HELPER BANNER ================= */}
      <section className="mt-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative overflow-hidden rounded-2xl bg-white p-8 sm:p-10 border border-[#112250]/12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="relative z-10 flex items-center gap-6">
            <img
              src="/rarebridge_zebra_reading.png"
              alt="Zebra mascot reading paper"
              className="h-24 w-24 object-contain shrink-0"
            />
            <div>
              <p className="text-xs font-semibold text-[#3B507D]">
                Scientific Translation Assistant
              </p>
              <h3 className="font-heading font-bold text-2xl text-[#112250] mt-0.5">
                Need help understanding a medical research paper?
              </h3>
              <p className="font-sans text-sm text-[#3B507D] font-normal mt-1">
                Our AI Zebra assistant turns dense medical journals into simple, comforting summaries for caregivers.
              </p>
            </div>
          </div>

          <button
            onClick={() => window.dispatchEvent(new CustomEvent("open-ai-assistant"))}
            className="relative z-10 rounded-xl bg-[#112250] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#1e3a7a] transition-colors shrink-0 flex items-center gap-2 cursor-pointer"
          >
            <BrainCircuit className="h-5 w-5 text-[#BCE0F5]" />
            <span>Summarize Research Paper</span>
          </button>
        </div>
      </section>

      {/* ================= RESEARCH DETAIL MODAL ================= */}
      <AnimatePresence>
        {selectedResearch && typeof document !== "undefined" &&
          createPortal(
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 md:p-8 overflow-y-auto">
            <motion.div
              variants={overlayBackdropVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              onClick={() => setSelectedResearch(null)}
              className="fixed inset-0 bg-[#112250]/65"
            />

            <motion.div
              variants={modalPanelVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="relative w-full max-w-2xl sm:max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#112250]/15 bg-white p-6 sm:p-8 z-10 my-auto shadow-2xl"
            >
              <button
                onClick={() => setSelectedResearch(null)}
                className="absolute top-5 right-5 rounded-lg bg-[#EDF6FC] p-2 text-[#112250] hover:bg-[#DDF0FA] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>

              <p className="text-xs font-semibold text-[#3B507D]">
                {selectedResearch.stage}
              </p>

              <h3 className="font-heading font-bold text-2xl text-[#112250] mt-1">
                {selectedResearch.diseaseName} Research
              </h3>

              <div className="mt-5 space-y-4 rounded-xl bg-[#F7FBFE] p-5 border border-[#112250]/10">
                <div>
                  <h4 className="text-xs font-semibold text-[#3B507D]">Lead Research Institution</h4>
                  <p className="text-base font-bold text-[#112250] mt-0.5">{selectedResearch.researchName}</p>
                </div>

                {selectedResearch.why && (
                  <div>
                    <h4 className="text-xs font-semibold text-[#3B507D]">Study Objectives &amp; Focus</h4>
                    <p className="text-sm font-normal text-[#112250] mt-0.5 leading-relaxed">
                      &ldquo;{selectedResearch.why}&rdquo;
                    </p>
                  </div>
                )}

                {selectedResearch.url && (
                  <div className="pt-2">
                    <a
                      href={selectedResearch.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#112250] hover:text-[#243B6B] underline"
                    >
                      <span>Visit Trial or Registry Resource</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
                <button
                  onClick={() => setSelectedResearch(null)}
                  className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#112250] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1e3a7a] transition-colors cursor-pointer"
                >
                  <span>Close Details</span>
                </button>
              </div>
            </motion.div>
            </div>,
            document.body
          )}
      </AnimatePresence>
    </div>
  );
}