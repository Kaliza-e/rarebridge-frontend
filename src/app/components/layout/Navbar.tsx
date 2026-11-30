import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Menu,
  Search,
  BookOpen,
  FlaskConical,
  Stethoscope,
  Users,
  Info,
  Home,
  ChevronRight,
  HeartPulse,
} from "lucide-react";

import { NAV_LINKS } from "../../data";

const NAV_MAP: Record<string, string> = {
  Home: "home",
  About: "about",
  "Explore Diseases": "directory",
  Research: "research",
  Specialists: "specialists",
  Community: "community",
};

const NAV_ICONS: Record<string, React.ElementType> = {
  Home,
  About: Info,
  "Explore Diseases": Search,
  Research: FlaskConical,
  Specialists: Stethoscope,
  Community: Users,
};

interface NavbarProps {
  onNav: (view: string) => void;
  activeView: string;
}

export default function Navbar({
  onNav,
  activeView,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [activeView]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const handleNavigation = (view: string) => {
    onNav(view);
    setMenuOpen(false);
  };

  const renderBrand = () => (
    <button
      type="button"
      onClick={() => handleNavigation("home")}
      aria-label="RareBridge Home"
      className="flex shrink-0 items-center gap-3 rounded-full text-left cursor-pointer select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#112250]"
    >
      <span className="flex h-11 w-11 sm:h-[52px] sm:w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F2FA] ring-2 ring-[#112250]">
        <img
          src="/logo-icon.png"
          alt=""
          className="h-full w-full object-cover"
        />
      </span>
      <span className="text-[20px] sm:text-[24px] font-bold tracking-tight text-[#112250]">
        RareBridge
      </span>
    </button>
  );

  const renderDesktopLink = (link: string) => {
    const view = NAV_MAP[link] ?? "home";
    const isActive = activeView === view;
    const displayText = link === "Explore Diseases" ? "Diseases" : link;
    return (
      <button
        key={link}
        type="button"
        onClick={() => handleNavigation(view)}
        aria-current={isActive ? "page" : undefined}
        className={`relative rounded-full px-3.5 pt-2.5 pb-3 text-[16px] font-heading whitespace-nowrap transition-colors duration-200 cursor-pointer select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#112250] ${
          isActive
            ? "font-bold text-[#112250]"
            : "font-medium text-[#3B507D] hover:text-[#112250]"
        }`}
      >
        {/* Hidden bold copy reserves the width, so tabs don't shift */}
        <span className="grid justify-items-center">
          <span className="col-start-1 row-start-1">{displayText}</span>
          <span className="invisible col-start-1 row-start-1 font-bold" aria-hidden="true">
            {displayText}
          </span>
        </span>

        {/* Active underline */}
        <span
          className={`absolute bottom-[3px] left-1/2 h-1 -translate-x-1/2 rounded-full bg-[#112250] transition-all duration-[250ms] ${
            isActive ? "w-3/5" : "w-0"
          }`}
          aria-hidden="true"
        />
      </button>
    );
  };

  const renderMobileLink = (link: string) => {
    const view = NAV_MAP[link] ?? "home";
    const isActive = activeView === view;
    const Icon = NAV_ICONS[link];
    const displayText = link === "Explore Diseases" ? "Diseases" : link;

    return (
      <button
        key={link}
        type="button"
        onClick={() => handleNavigation(view)}
        aria-current={isActive ? "page" : undefined}
        className={`flex min-h-11 w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-left transition-colors duration-150 cursor-pointer font-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#112250] ${
          isActive
            ? "font-bold text-[#112250]"
            : "font-medium text-[#3B507D] hover:text-[#112250]"
        }`}
      >
        {Icon && (
          <Icon
            size={18}
            strokeWidth={isActive ? 2.2 : 1.8}
            className={isActive ? "text-[#112250]" : "text-[#3B507D]"}
            aria-hidden="true"
          />
        )}

        <span className="flex-1 text-base">{displayText}</span>

        {isActive ? (
          <span
            className="h-1 w-6 rounded-full bg-[#112250]"
            aria-hidden="true"
          />
        ) : (
          <ChevronRight
            size={16}
            className="text-[#667591]"
            aria-hidden="true"
          />
        )}
      </button>
    );
  };

  return (
    <header className="fixed top-3 sm:top-4 left-0 right-0 z-50 w-full pointer-events-none font-heading flex justify-center px-4 sm:px-6">
      <div className="flex flex-col items-center w-full max-w-[1080px]">
        {/* Floating bar */}
        <div className="pointer-events-auto relative flex w-full min-h-[64px] sm:min-h-[72px] items-center justify-between gap-3 px-3 sm:px-4 py-2 rounded-3xl bg-white border border-[#D9E4F2] shadow-[0_10px_30px_rgba(18,34,79,0.10)]">
          {/* Subtle zebra stripe background pattern */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.015] rounded-3xl"
            style={{
              backgroundImage: 'url("/zebra-stripe-pattern.svg")',
              backgroundSize: "240px 240px",
              backgroundRepeat: "repeat",
            }}
            aria-hidden="true"
          />

          {/* Brand */}
          <div className="relative z-10 shrink-0">{renderBrand()}</div>

          {/* Desktop links */}
          <nav
            aria-label="Primary navigation"
            className="relative z-10 hidden min-[1100px]:flex items-center gap-1"
          >
            {NAV_LINKS.map(renderDesktopLink)}
          </nav>

          {/* Disease Guide button (desktop) */}
          <button
            type="button"
            onClick={() => handleNavigation("directory")}
            className="relative z-10 hidden min-[1100px]:flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#112250] px-5 text-[16px] font-semibold text-white transition-colors duration-200 hover:bg-[#1C376F] active:scale-95 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#112250]"
          >
            <BookOpen size={18} className="shrink-0" aria-hidden="true" />
            <span>Disease Guide</span>
          </button>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="rarebridge-mobile-menu"
            className={`relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full transition-colors min-[1100px]:hidden cursor-pointer ${
              menuOpen
                ? "bg-[#112250] text-white"
                : "text-[#112250] hover:bg-[#112250]/5"
            }`}
          >
            {menuOpen ? (
              <X size={24} strokeWidth={2.5} />
            ) : (
              <Menu size={24} strokeWidth={2.5} />
            )}
          </button>
        </div>

        {/* Mobile Dropdown Panel */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="rarebridge-mobile-menu"
              initial={{ opacity: 0, scale: 0.97, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -6 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto relative mt-2 w-full rounded-2xl border border-[#112250]/15 bg-white/95 p-3.5 shadow-2xl backdrop-blur-xl min-[1100px]:hidden overflow-y-auto max-h-[calc(100dvh-100px)]"
            >
              {/* Subtle zebra background */}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.015]"
                style={{
                  backgroundImage: 'url("/zebra-stripe-pattern.svg")',
                  backgroundSize: "240px 240px",
                  backgroundRepeat: "repeat",
                }}
                aria-hidden="true"
              />

              <div className="relative z-10 space-y-1">
                {NAV_LINKS.map(renderMobileLink)}
              </div>

              <div className="relative z-10 mt-3 pt-3 border-t border-[#112250]/10">
                <button
                  type="button"
                  onClick={() => handleNavigation("directory")}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#112250] px-4 text-base font-bold text-white transition-colors hover:bg-[#1D376B] cursor-pointer font-heading"
                >
                  <BookOpen size={18} aria-hidden="true" />
                  <span>Disease Guide</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}