import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import {
  Accessibility,
  Activity,
  ArrowDown,
  ArrowRight,
  Bone,
  BookOpen,
  Check,
  Footprints,
  GitBranch,
  Hand,
  Layers,
  Layers3,
  MessageSquareText,
  Moon,
  RotateCcw,
  Shield,
  Stethoscope,
  Sun,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import medorthoLogo from "@/assets/apps/medortho.webp";
import googlePlayBadge from "@/assets/google-play-badge.png";
import appStoreBadge from "@/assets/app-store-badge.png";
import { supabase } from "@/integrations/supabase/client";
import { getOtherApps } from "../../medical/data/medicalAppsData";
import MedOrthoSearch from "../components/MedOrthoSearch";
import MedOrthoSearchResults from "../components/MedOrthoSearchResults";
import {
  FEMORAL_FRACTURE_PATTERNS,
  MEDORTHO_TOUR_CAM,
  computeCervicalFraming,
  type FracturePatternKey,
  type KneeViewMode,
  type ShoulderLayerMode,
} from "../data/orthoTourConfig";
import "../medortho-tour.css";

interface UntypedTableClient {
  from: (table: string) => {
    insert: (rows: Record<string, string>[]) => Promise<unknown>;
  };
}

const MedOrthoTourCanvas = lazy(() =>
  import("../components/MedOrthoTourCanvas").then((mod) => ({
    default: mod.MedOrthoTourCanvas,
  }))
);

const MedOrthoHeroSkullCanvas = lazy(() =>
  import("../components/MedOrthoHeroSkullCanvas").then((mod) => ({
    default: mod.MedOrthoHeroSkullCanvas,
  }))
);

interface RawSpecialTest {
  id: string;
  category: string;
  subCategory?: string;
  title: string;
  usedFor?: string;
  accuracy?: string;
  image1?: string;
}

const TOUR_STOPS = [
  { id: "hero-stage", label: "Start" },
  { id: "ortho-story", label: "3D Tour" },
  { id: "shoulder-tour", label: "Shoulder 3D" },
  { id: "tests-tour", label: "ACL & Knee" },
  { id: "fractures-tour", label: "3D Fractures" },
  { id: "library-hub", label: "Everything" },
];

const BODY_REGIONS = [
  { name: "Shoulder", key: "shoulder", path: "/medortho/shoulder", icon: Shield },
  { name: "Knee", key: "knee", path: "/medortho/knee", icon: Layers },
  { name: "Hip", key: "hip", path: "/medortho/hip", icon: Accessibility },
  { name: "Spine", key: "spine", path: "/medortho/spine", icon: GitBranch },
  { name: "Elbow", key: "elbow", path: "/medortho/elbow", icon: Zap },
  { name: "Wrist & Hand", key: "wrist", path: "/medortho/wrist-hand", icon: Hand },
  { name: "Ankle & Foot", key: "ankle", path: "/medortho/ankle-foot", icon: Footprints },
  { name: "Neurological", key: "neuro", path: "/medortho/neurological", icon: Activity },
] as const;

const LANDING_FAQS = [
  {
    q: "What can I study on MedOrtho Web right now?",
    a: "You can search and read the complete orthopedic Special Tests clinical library organized by 8 anatomical body regions, complete with step-by-step maneuvers, positive findings, diagnostic accuracy where published, illustrations, and textbook citations.",
  },
  {
    q: "How do Special Tests, 3D Fractures, Surgical Instruments, and MedAnat work together?",
    a: "MedOrtho connects physical examination maneuvers directly to underlying bony fractures, operating-room fixation instruments, and Exam Essentials' full 3D Human Anatomy Atlas (/medanat) so medical and physiotherapy students learn the complete clinical workflow.",
  },
  {
    q: "Is MedOrtho free on Web and Android?",
    a: "Yes. The entire MedOrtho Web Special Tests library is open and free to read in your browser. The MedOrtho Android app adds offline access, Arcade Saga interactive games, clinical patient cases, and Dr. Puffle study mentorship.",
  },
  {
    q: "When will iOS be available?",
    a: "MedOrtho for iOS is in development. Tap the App Store badge anywhere on the page to leave your email for early release notification.",
  },
];

function slugifyTest(title: string) {
  return (title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function stripHtml(raw?: string) {
  return (raw || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&deg;/g, "°")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-600 dark:text-slate-300">
          3D skeletal stage paused in this browser. Explore all clinical chapters beside this panel.
        </div>
      );
    }
    return this.props.children;
  }
}

export default function MedOrthoLandingPage() {
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    typeof window !== "undefined" &&
    window.localStorage.getItem("medortho.theme") === "dark"
      ? "dark"
      : "light"
  );
  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") {
        window.localStorage.setItem("medortho.theme", next);
      }
      return next;
    });
  };

  const reduced = Boolean(useReducedMotion());
  const rootRef = useRef<HTMLDivElement>(null);
  const tourRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const heroSlotRef = useRef<HTMLDivElement>(null);
  const genieLogoRef = useRef<HTMLDivElement>(null);
  const leftSkullSlotRef = useRef<HTMLDivElement>(null);
  const leftSkullGlideRef = useRef<HTMLDivElement>(null);
  const rightSkullGlideRef = useRef<HTMLDivElement>(null);
  const leftSkullFlyRef = useRef(0);
  const rightSkullFlyRef = useRef(0);
  const navSlotRef = useRef<HTMLDivElement>(null);
  const navHeaderRef = useRef<HTMLElement>(null);
  const heroBadgesRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);

  const [navStop, setNavStop] = useState(0);
  const [skullTurn, setSkullTurn] = useState(0);
  const skullDialogue = useMemo(
    () => [
      {
        speaker: "left" as const,
        role: "Dr. Ortho",
        line: "Ready for rounds? Most sensitive test for an acute ACL tear?",
      },
      {
        speaker: "right" as const,
        role: "Student",
        line: "Lachman test at 20°–30° flexion—let's check the 3D knee!",
      },
      {
        speaker: "left" as const,
        role: "Dr. Ortho",
        line: "Spot on. What if a patient has a painful arc from 60° to 120°?",
      },
      {
        speaker: "right" as const,
        role: "Student",
        line: "Subacromial impingement! Confirm with Neer & Hawkins.",
      },
    ],
    []
  );

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => {
      setSkullTurn((prev) => (prev + 1) % 4);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [reduced]);
  const [activeChapter, setActiveChapter] = useState(0);
  const [shoulderMode, setShoulderMode] = useState<ShoulderLayerMode>("auto");
  const [autoShowingMuscles, setAutoShowingMuscles] = useState(false);
  const [kneeMode, setKneeMode] = useState<KneeViewMode>("auto");
  const [fracturePattern, setFracturePattern] = useState<FracturePatternKey>("Fracture_Transverse");
  const [navDocked, setNavDocked] = useState(false);
  const [challengeAnswer, setChallengeAnswer] = useState("");
  const [localTests, setLocalTests] = useState<RawSpecialTest[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");

  // Native <dialog> state for iOS Waitlist
  const iosDialogRef = useRef<HTMLDialogElement>(null);
  const [iosEmail, setIosEmail] = useState("");
  const [isIosSubmitting, setIsIosSubmitting] = useState(false);
  const [isIosSubmitted, setIsIosSubmitted] = useState(false);

  const openIosDialog = () => {
    setIsIosSubmitted(false);
    iosDialogRef.current?.showModal();
  };

  const closeIosDialog = () => {
    iosDialogRef.current?.close();
    setIosEmail("");
    setIsIosSubmitted(false);
  };

  useEffect(() => {
    setSearchQuery(searchParams.get("q") || "");
  }, [searchParams]);

  // Load dataset directly for truthful web counts, instant search & featured entries
  useEffect(() => {
    fetch("/medortho/tests/tests_data.json")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: RawSpecialTest[]) => {
        const seen = new Set<string>();
        const unique: RawSpecialTest[] = [];
        for (const item of data) {
          const s = slugifyTest(item.title);
          if (!s || seen.has(s)) continue;
          seen.add(s);
          unique.push(item);
        }
        setLocalTests(unique);
      })
      .catch((err) => console.error("Error loading tests_data.json:", err));
  }, []);

  // Scroll-driven Genie logo glide + sticky 3D bone tour synchronization
  useLayoutEffect(() => {
    const GENIE_DISTANCE = 270;

    // Enable progressive staggered text reveal animations on browser mount (keeps SSR HTML 100% visible for SEO)
    const rootEl = rootRef.current;
    let revealObserver: IntersectionObserver | null = null;
    let heroRaf = 0;
    if (rootEl) {
      if (reduced) {
        rootEl.querySelectorAll(".mo-tour-step, .mo-reveal-block").forEach((el) => el.classList.add("mo-in-view"));
      } else {
        rootEl.classList.add("mo-reveal-ready");
        heroRaf = requestAnimationFrame(() => {
          rootEl.classList.add("mo-hero-entered");
        });
        const targets = Array.from(rootEl.querySelectorAll(".mo-tour-step, .mo-reveal-block"));
        if (typeof IntersectionObserver !== "undefined") {
          revealObserver = new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.88) {
                  entry.target.classList.add("mo-in-view");
                  revealObserver?.unobserve(entry.target);
                }
              }
            },
            { threshold: [0.08, 0.25], rootMargin: "0px 0px -6% 0px" }
          );
          targets.forEach((el) => revealObserver?.observe(el));
        } else {
          targets.forEach((el) => el.classList.add("mo-in-view"));
        }
      }
    }

    function syncScroll() {
      const y = window.scrollY;
      const t = reduced ? (y > 120 ? 1 : 0) : Math.min(1, Math.max(0, y / GENIE_DISTANCE));

      // Header scrolled styling
      if (navHeaderRef.current) {
        navHeaderRef.current.classList.toggle("is-scrolled", y > 24);
      }

      // macOS Genie Funnel Motion from center Hero Emblem to top-left Navbar Logo Slot
      const slot = heroSlotRef.current;
      const floatingLogo = genieLogoRef.current;
      const navSlot = navSlotRef.current;

      if (slot && floatingLogo && navSlot) {
        const startRect = slot.getBoundingClientRect();
        const endRect = navSlot.getBoundingClientRect();

        // Compute offset between center of hero slot and center of top-left navbar slot
        const dx = endRect.left + endRect.width / 2 - (startRect.left + startRect.width / 2);
        const dy = endRect.top + endRect.height / 2 - (startRect.top + startRect.height / 2);
        const targetScale = endRect.width / Math.max(1, startRect.width);

        if (t >= 0.985) {
          floatingLogo.style.opacity = "0";
          floatingLogo.style.pointerEvents = "none";
          navSlot.style.opacity = "1";
          setNavDocked(true);
        } else {
          setNavDocked(false);
          navSlot.style.opacity = "0";
          floatingLogo.style.opacity = "1";
          floatingLogo.style.pointerEvents = "auto";

          // Ease curves for Genie neck funnel: X curves softly inward then snaps; scale compresses horizontally mid-glide
          const easeOutCubic = 1 - Math.pow(1 - t, 3);
          const easeInOut = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const geniePinch = Math.sin(t * Math.PI); // 0 -> 1 -> 0 peaks mid-flight

          const curX = dx * easeOutCubic - geniePinch * 26;
          const curY = dy * easeInOut;
          const scaleBase = 1 - (1 - targetScale) * easeInOut;
          const scaleX = reduced ? scaleBase : Math.max(targetScale * 0.85, scaleBase * (1 - geniePinch * 0.24));
          const scaleY = reduced ? scaleBase : scaleBase * (1 + geniePinch * 0.14);
          const skewDeg = reduced ? 0 : -geniePinch * 11;

          floatingLogo.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(
            2
          )}px, 0) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}) skewX(${skewDeg.toFixed(
            2
          )}deg)`;
          floatingLogo.style.borderRadius = `${Math.round(28 - 18 * easeInOut)}px`;
        }
      }

      if (heroBadgesRef.current) {
        const badgeOpacity = Math.max(0, 1 - t * 1.45);
        heroBadgesRef.current.style.opacity = badgeOpacity.toFixed(2);
        heroBadgesRef.current.style.transform = reduced
          ? "none"
          : `translate3d(0, ${(-t * 14).toFixed(1)}px, 0) scale(${(1 - t * 0.06).toFixed(3)})`;
      }

      const heroRect = document.getElementById("hero-stage")?.getBoundingClientRect();

      // Left Hero Skull sweeps down, rotates, and docks onto the C1 Cervical Spine socket
      const flyStartY = 48;
      const heroHeight = heroRect ? heroRect.height : 620;
      const flyDistance = Math.max(280, heroHeight * 0.64);
      const flyT = reduced
        ? y > 220
          ? 1
          : 0
        : Math.min(1, Math.max(0, (y - flyStartY) / flyDistance));
      leftSkullFlyRef.current = flyT;

      const leftSlotEl = leftSkullSlotRef.current;
      const leftGlideEl = leftSkullGlideRef.current;
      const stageEl = stageRef.current;

      if (leftSlotEl && leftGlideEl) {
        if (reduced) {
          leftGlideEl.style.opacity = y > 220 ? "0" : "1";
          leftGlideEl.style.transform = "none";
          leftGlideEl.style.pointerEvents = y > 220 ? "none" : "auto";
        } else if (flyT <= 0.004) {
          leftGlideEl.style.opacity = "1";
          leftGlideEl.style.transform = "translate3d(0px, 0px, 0) scale(1)";
          leftGlideEl.style.pointerEvents = "auto";
        } else if (stageEl) {
          const slotRect = leftSlotEl.getBoundingClientRect();
          const stRect = stageEl.getBoundingClientRect();
          const mobile = window.innerWidth <= 820;
          const framing = computeCervicalFraming(stRect.width / Math.max(1, stRect.height));
          // Exact live projected center & matched scale of CervicalStage's C1-docked skull
          const targetX = stRect.left + stRect.width * framing.normX;
          const targetY = stRect.top + stRect.height * framing.normY;
          const rawScale =
            (framing.dockedSkullHeightRatio * stRect.height) /
            Math.max(1, MEDORTHO_TOUR_CAM.heroSkullHeightRatio * slotRect.height);
          const targetScale = mobile ? Math.max(0.74, rawScale) : Math.min(1.16, Math.max(0.92, rawScale));
          const dxDock = targetX - (slotRect.left + slotRect.width / 2);
          const dyDock = targetY - (slotRect.top + slotRect.height / 2);

          const easeOut = 1 - Math.pow(1 - flyT, 2.35);
          const arcX = Math.sin(flyT * Math.PI) * (mobile ? -12 : -32);
          const curX = dxDock * easeOut + arcX;
          const curY = dyDock * easeOut;
          const curScale = 1 + (targetScale - 1) * easeOut;
          const handoffOpacity = flyT >= 0.94 ? 0 : 1;

          leftGlideEl.style.opacity = handoffOpacity.toString();
          leftGlideEl.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(
            2
          )}px, 0) scale(${curScale.toFixed(4)})`;
          leftGlideEl.style.pointerEvents = flyT > 0.2 ? "none" : "auto";
        }
      }

      if (rightSkullGlideRef.current) {
        const rightOpacity = reduced ? (y > 220 ? 0 : 1) : Math.max(0, 1 - flyT * 2.1);
        rightSkullGlideRef.current.style.opacity = rightOpacity.toFixed(2);
        rightSkullGlideRef.current.style.transform = reduced
          ? "none"
          : `translate3d(${(flyT * 18).toFixed(1)}px, ${(flyT * 22).toFixed(1)}px, 0) scale(${(
              1 - flyT * 0.12
            ).toFixed(3)})`;
      }

      // Sync 3D Tour sections
      const tourEl = tourRef.current;
      if (tourEl) {
        const sections = Array.from(tourEl.querySelectorAll("section.mo-tour-step"));
        if (sections.length > 0) {
          const mobile = window.innerWidth <= 820;
          const topBound =
            mobile && stageRef.current
              ? stageRef.current.getBoundingClientRect().bottom
              : 64;
          const marker = (window.innerHeight + topBound) / 2;
          const bounds = sections.map((s) => s.getBoundingClientRect());
          let current = bounds.findIndex((box) => box.bottom > marker);
          if (current < 0) current = sections.length - 1;

          const box = bounds[current];
          const localProgress = (marker - box.top) / Math.max(1, box.height);
          progressRef.current = Math.max(0, current + localProgress - 0.5);
          sections[current]?.classList.add("mo-in-view");
          setActiveChapter(current);

          const hubRect = document.getElementById("library-hub")?.getBoundingClientRect();
          if (heroRect && heroRect.bottom > marker) {
            setNavStop(0);
          } else if (hubRect && hubRect.top <= marker) {
            setNavStop(5);
          } else {
            const mappedStop = current <= 1 ? 1 : Math.min(4, current);
            setNavStop(mappedStop);
          }
        }
      }
    }

    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", syncScroll);
    return () => {
      cancelAnimationFrame(heroRaf);
      revealObserver?.disconnect();
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", syncScroll);
    };
  }, [reduced]);

  const getRegionCount = (key: string) => {
    if (localTests.length === 0) return 0;
    if (key === "neuro") {
      return localTests.filter((t) =>
        `${t.category} ${t.subCategory || ""}`.toLowerCase().includes("neuro")
      ).length;
    }
    if (key === "ankle") {
      return localTests.filter(
        (t) => (t.category || "").toLowerCase() === "ankle & foot"
      ).length;
    }
    if (key === "wrist") {
      return localTests.filter(
        (t) => (t.category || "").toLowerCase() === "wrist & hand"
      ).length;
    }
    return localTests.filter(
      (t) => (t.category || "").toLowerCase() === key.toLowerCase()
    ).length;
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return localTests
      .filter(
        (t) =>
          (t.title || "").toLowerCase().includes(q) ||
          (t.category || "").toLowerCase().includes(q) ||
          (t.subCategory || "").toLowerCase().includes(q) ||
          (t.usedFor || "").toLowerCase().includes(q)
      )
      .slice(0, 24)
      .map((t) => ({
        id: `test-${t.id}`,
        title: t.title,
        category: `${t.category} Special Test`,
        excerpt: stripHtml(t.usedFor).slice(0, 145) || "View examination procedure and accuracy.",
        slug: `tests/${slugifyTest(t.title)}`,
      }));
  }, [localTests, searchQuery]);

  const featuredTests = useMemo(() => localTests.slice(0, 6), [localTests]);
  const otherApps = getOtherApps("medortho");
  const totalWebTests = localTests.length || 291;

  return (
    <div ref={rootRef} className={`mo-tour${theme === "dark" ? " dark" : ""}`} data-theme={theme}>
      {/* Skip link for keyboard & assistive tech */}
      <a
        href="#hero-heading"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#162D43] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        Skip to MedOrtho content
      </a>

      {/* ─── Sticky Clinical Header (Genie destination in top-left) ─── */}
      <header ref={navHeaderRef} className="mo-tour-nav">
        <Link to="/medortho" className="mo-tour-brand" aria-label="MedOrtho Home">
          <div
            ref={navSlotRef}
            className="mo-nav-logo-slot"
            style={{ opacity: navDocked ? 1 : 0 }}
          >
            <img src={medorthoLogo} alt="" />
          </div>
          <span
            className="mo-tour-brand-text"
            style={{
              opacity: navDocked ? 1 : 0.85,
            }}
          >
            MedOrtho
          </span>
        </Link>

        <nav aria-label="MedOrtho sections">
          {TOUR_STOPS.map((stopItem, index) => (
            <a
              key={stopItem.id}
              href={`#${stopItem.id}`}
              aria-current={navStop === index ? "location" : undefined}
            >
              {stopItem.label}
            </a>
          ))}
        </nav>

        <div className="mo-tour-nav-actions">
          <button
            type="button"
            className="mo-theme-switch"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to bright clinical view" : "Switch to dark studio view"}
            aria-pressed={theme === "dark"}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link className="mo-tour-button !min-h-[40px] !px-4 !text-sm" to="/medortho/special-tests">
            <span className="hidden sm:inline">Special Tests</span>
            <span className="sm:hidden">Library</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      {/* ─── Section 1: Big Genie Hero + Store Badges + Instant Search ─── */}
      <section id="hero-stage" className="mo-hero">
        {/* Soft blurred gradient orbs mixing clinical blue and white */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div
            className="absolute top-1/4 -left-20 h-[500px] w-[500px] rounded-full opacity-[0.08] blur-[100px]"
            style={{ background: "#4AADE4" }}
          />
          <div
            className="absolute bottom-1/4 -right-20 h-[420px] w-[420px] rounded-full opacity-[0.07] blur-[90px]"
            style={{ background: "#1B3A5C" }}
          />
          <div
            className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.05] blur-[120px]"
            style={{ background: "#7CC4ED" }}
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-5xl">
          {/* Dual Facing 3D Skulls + Giant Center MedOrtho Logo with Genie Curve on Scroll */}
          <div className="mo-hero-stage-row pt-12 sm:pt-10">
            <div ref={leftSkullSlotRef} className="mo-hero-skull-slot relative" aria-hidden="true">
              <div
                className={`pointer-events-none absolute -top-14 left-0 z-20 w-40 rounded-2xl border px-2.5 py-1.5 text-left text-[11px] shadow-lg transition-all duration-300 sm:left-1/2 sm:w-56 sm:-translate-x-1/2 sm:px-3 sm:py-2 sm:text-xs ${
                  skullDialogue[skullTurn]?.speaker === "left"
                    ? "scale-100 opacity-100 border-[#126b9a]/40 bg-white/95 text-[#162d43] dark:border-[#38bdf8]/50 dark:bg-[#0d0d0d]/95 dark:text-white"
                    : "scale-95 opacity-60 border-slate-200/70 bg-white/80 text-slate-600 dark:border-white/10 dark:bg-black/75 dark:text-slate-300"
                }`}
              >
                <span className="mb-0.5 block text-[10px] font-bold uppercase tracking-wider text-[#126b9a] dark:text-[#38bdf8]">
                  Dr. Ortho
                </span>
                <span className="leading-snug">
                  {skullDialogue[skullTurn]?.speaker === "left"
                    ? skullDialogue[skullTurn].line
                    : skullDialogue[(skullTurn + 3) % 4].speaker === "left"
                    ? skullDialogue[(skullTurn + 3) % 4].line
                    : skullDialogue[0].line}
                </span>
              </div>
              <div ref={leftSkullGlideRef} className="mo-hero-skull-glide">
                <CanvasErrorBoundary>
                  <Suspense fallback={<div className="h-full w-full" />}>
                    <MedOrthoHeroSkullCanvas
                      side="left"
                      flyProgressRef={leftSkullFlyRef}
                      reducedMotion={reduced}
                      isSpeaking={skullDialogue[skullTurn]?.speaker === "left"}
                    />
                  </Suspense>
                </CanvasErrorBoundary>
              </div>
            </div>

            <div ref={heroSlotRef} className="mo-hero-emblem-wrap">
              <div ref={genieLogoRef} className="mo-genie-logo">
                <img src={medorthoLogo} alt="MedOrtho Orthopedic Logo" />
              </div>
            </div>

            <div className="mo-hero-skull-slot relative" aria-hidden="true">
              <div
                className={`pointer-events-none absolute -top-14 right-0 z-20 w-40 rounded-2xl border px-2.5 py-1.5 text-left text-[11px] shadow-lg transition-all duration-300 sm:left-1/2 sm:right-auto sm:w-56 sm:-translate-x-1/2 sm:px-3 sm:py-2 sm:text-xs ${
                  skullDialogue[skullTurn]?.speaker === "right"
                    ? "scale-100 opacity-100 border-[#126b9a]/40 bg-white/95 text-[#162d43] dark:border-[#38bdf8]/50 dark:bg-[#0d0d0d]/95 dark:text-white"
                    : "scale-95 opacity-60 border-slate-200/70 bg-white/80 text-slate-600 dark:border-white/10 dark:bg-black/75 dark:text-slate-300"
                }`}
              >
                <span className="mb-0.5 block text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Student
                </span>
                <span className="leading-snug">
                  {skullDialogue[skullTurn]?.speaker === "right"
                    ? skullDialogue[skullTurn].line
                    : skullDialogue[(skullTurn + 3) % 4].speaker === "right"
                    ? skullDialogue[(skullTurn + 3) % 4].line
                    : skullDialogue[1].line}
                </span>
              </div>
              <div ref={rightSkullGlideRef} className="mo-hero-skull-glide">
                <CanvasErrorBoundary>
                  <Suspense fallback={<div className="h-full w-full" />}>
                    <MedOrthoHeroSkullCanvas
                      side="right"
                      flyProgressRef={rightSkullFlyRef}
                      reducedMotion={reduced}
                      isSpeaking={skullDialogue[skullTurn]?.speaker === "right"}
                    />
                  </Suspense>
                </CanvasErrorBoundary>
              </div>
            </div>
          </div>

          <h1
            id="hero-heading"
            tabIndex={-1}
            className="mx-auto mb-5 max-w-3xl text-4xl font-extrabold tracking-tight text-[#162d43] dark:text-white sm:text-5xl md:text-6xl leading-[1.06]"
            style={{ textWrap: "balance" }}
          >
            Orthopedics, finally{" "}
            <span className="text-[#126b9a] dark:text-[#38bdf8]">clear in 3D</span> &amp; practice.
          </h1>

          <p
            className="mx-auto mb-7 max-w-2xl text-base text-[#52677c] dark:text-[#9eb5ca] sm:text-lg"
            style={{ textWrap: "pretty" }}
          >
            Explore <strong>{totalWebTests} orthopedic special tests</strong> across 8 regions, upcoming{" "}
            <strong>3D fractures &amp; surgical instruments</strong>, and clinical cases built for MBBS, BPT, and residents.
          </p>

          {/* Store Badges right beneath hero emblem / headline */}
          <div ref={heroBadgesRef} className="mo-hero-badges">
            <a
              href="https://play.google.com/store/apps/details?id=com.prateek.orthoexam"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-transform duration-200 hover:scale-105"
            >
              <img
                src={googlePlayBadge}
                alt="Get MedOrtho on Google Play"
                className="h-14 w-auto object-contain sm:h-16"
              />
            </a>
            <button
              type="button"
              onClick={openIosDialog}
              className="transition-transform duration-200 hover:scale-105"
            >
              <img
                src={appStoreBadge}
                alt="MedOrtho for iOS coming soon"
                className="h-11 w-auto object-contain sm:h-12"
              />
            </button>
          </div>

          {/* Instant Search + Primary CTAs right above the fold */}
          <div className="mo-hero-search-wrap mx-auto max-w-2xl">
            <MedOrthoSearch
              value={searchQuery}
              onChange={(val) => {
                setSearchQuery(val);
                setSearchParams(val ? { q: val } : {});
              }}
              placeholder={`Search ${totalWebTests} special tests (e.g., Lachman, Neer, Phalen)...`}
            />
          </div>

          {searchQuery.trim() !== "" && (
            <div className="mx-auto mt-4 mb-8 max-w-4xl rounded-3xl border border-[#dce7f2] dark:border-[#213750] bg-white/95 dark:bg-[#122031]/95 p-6 text-left shadow-xl">
              <MedOrthoSearchResults
                query={searchQuery}
                results={searchResults}
                isLoading={false}
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSearchParams({});
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#dce7f2] px-4 py-1.5 text-xs font-bold text-[#162d43] hover:bg-slate-100"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear Search
                </button>
                <Link
                  to={`/medortho/special-tests?q=${encodeURIComponent(searchQuery.trim())}`}
                  className="text-sm font-bold text-[#126b9a] hover:underline"
                >
                  Open in Full Directory →
                </Link>
              </div>
            </div>
          )}

          <div className="mo-hero-ctas mt-2 flex flex-wrap items-center justify-center gap-4">
            <a className="mo-tour-button" href="#ortho-story">
              Explore 3D Orthopedics <ArrowDown size={17} />
            </a>
            <Link
              to="/medortho/special-tests"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#dce7f2] dark:border-[#213750] bg-white dark:bg-[#122031] px-5 py-2.5 text-sm font-bold text-[#162d43] dark:text-white shadow-sm transition-all hover:border-[#126b9a]"
            >
              Browse All {totalWebTests} Tests <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Section 2: Sticky Talking 3D Bone Guided Tour ─── */}
      <main ref={tourRef} className="mo-tour-main" id="ortho-tour">
        {/* Sticky Right 3D Specimen Stage (floating cleanly without frame or header/footer chrome) */}
        <figure ref={stageRef} className="mo-tour-stage">
          <div className="mo-tour-model">
            <CanvasErrorBoundary>
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center p-6 text-center text-sm font-semibold text-[#52677c]">
                    Loading 3D Orthopedic Specimen…
                  </div>
                }
              >
                <MedOrthoTourCanvas
                  progressRef={progressRef}
                  flyProgressRef={leftSkullFlyRef}
                  reducedMotion={reduced}
                  activeChapter={activeChapter}
                  shoulderMode={shoulderMode}
                  kneeMode={kneeMode}
                  fracturePattern={fracturePattern}
                  onAutoStageHint={({ shoulderShowingMuscles }) => {
                    if (typeof shoulderShowingMuscles === "boolean") {
                      setAutoShowingMuscles(shoulderShowingMuscles);
                    }
                  }}
                />
              </Suspense>
            </CanvasErrorBoundary>
          </div>
        </figure>

        {/* Left Editorial Scroll Chapters */}
        <div className="mo-tour-steps">
          {/* Chapter 0: Skull Connects onto Cervical Spine (C1), Thorax & Upper Limb */}
          <section id="ortho-story" className="mo-tour-step">
            <h2>
              From hero jaw<br />to <em>cervical spine</em>.
            </h2>
            <div className="mo-bone-speech">
              <div className="mo-bone-speech-speaker">
                <MessageSquareText size={14} /> C1–L5 &middot; Thorax &amp; Upper Limb
              </div>
              <p>
                &ldquo;Scroll down from the hero and watch the left skull rotate cleanly onto the atlas (C1), seating the
                cranium atop the full cervical-to-lumbar spine, ribcage, clavicle, scapula, and upper extremity.&rdquo;
              </p>
            </div>
            <p className="mo-tour-copy">
              Built directly from high-detail anatomical geometry — drag anytime to orbit and inspect regional alignment in
              three dimensions.
            </p>
            <div>
              <a className="mo-tour-button" href="#shoulder-tour">
                Inspect Shoulder Motion <ArrowDown size={17} />
              </a>
            </div>
          </section>

          {/* Chapter 1: Shoulder Flexion & Extension (Bones First, Then Muscles) */}
          <section id="shoulder-tour" className="mo-tour-step">
            <h2>
              Flexion &amp; extension.<br /><em>Bones</em> first, then <em>muscles</em>.
            </h2>
            <div className="mo-bone-speech">
              <div className="mo-bone-speech-speaker">
                <MessageSquareText size={14} /> Shoulder Kinematics &middot; 0&deg; to +135&deg; / -40&deg;
              </div>
              <p>
                &ldquo;Begin with bare osteology to trace glenohumeral roll-and-glide through sagittal flexion and extension,
                then overlay deltoid, rotator cuff, and pectoralis fibers along the identical motion cycle.&rdquo;
              </p>
            </div>
            <div className="mo-stage-tabs" role="group" aria-label="Shoulder anatomical layer">
              {(
                [
                  { key: "auto", label: `Auto (${autoShowingMuscles ? "Muscles" : "Bones"})` },
                  { key: "bones", label: "Bones Only" },
                  { key: "muscles", label: "With Muscles" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className="mo-stage-tab"
                  aria-pressed={shoulderMode === tab.key}
                  onClick={() => setShoulderMode(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p className="mo-tour-copy">
              Switch layers live to isolate articular bony kinematics first, or inspect muscular pull lines across forward
              elevation and extension.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link className="mo-tour-button" to="/medortho/shoulder">
                Explore Shoulder Tests <ArrowRight size={17} />
              </Link>
              <a
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#dce7f2] dark:border-[#213750] bg-white dark:bg-[#122031] px-4 py-2 text-sm font-bold text-[#126b9a] dark:text-[#38bdf8]"
                href="#tests-tour"
              >
                Next: Knee ACL Tear →
              </a>
            </div>
          </section>

          {/* Chapter 2: Knee Joint — Physics-Simulated ACL Tear & Clinical Special Tests */}
          <section id="tests-tour" className="mo-tour-step">
            <h2>
              Knee ACL rupture.<br />Real <em>ligament physics</em>.
            </h2>
            <div className="mo-bone-speech">
              <div className="mo-bone-speech-speaker">
                <MessageSquareText size={14} /> Physics ACL Rupture &middot; Anterior Tibial Translation
              </div>
              <p>
                &ldquo;Watch inside the femoral intercondylar notch as pivot stress stretches the ACL to mid-substance failure —
                soft-body fiber stumps recoil in real time as the tibia subluxates anteriorly during Lachman instability.&rdquo;
              </p>
            </div>
            <div className="mo-stage-tabs" role="group" aria-label="ACL tear simulation phase">
              {(
                [
                  { key: "auto", label: "Auto Loop" },
                  { key: "strain", label: "Pre-Tear Strain" },
                  { key: "ruptured", label: "Ruptured + Subluxation" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className="mo-stage-tab"
                  aria-pressed={kneeMode === tab.key}
                  onClick={() => setKneeMode(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p className="mo-tour-copy">
              Covers Knee, Shoulder, Hip, Spine, Elbow, Wrist &amp; Hand, Ankle &amp; Foot, and Neurological signs — {totalWebTests}{" "}
              bedside tests with patient positioning, hands-on technique, and primary citations.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link className="mo-tour-button" to="/medortho/knee">
                Explore Knee Tests <ArrowRight size={17} />
              </Link>
              <Link
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#dce7f2] dark:border-[#213750] bg-white dark:bg-[#122031] px-4 py-2 text-sm font-bold text-[#126b9a] dark:text-[#38bdf8]"
                to="/medortho/special-tests"
              >
                Browse All {totalWebTests} Tests →
              </Link>
            </div>
          </section>

          {/* Chapter 3: Femoral Shaft Fractures (Angles & Classifications) */}
          <section id="fractures-tour" className="mo-tour-step">
            {(() => {
              const activeFracture =
                FEMORAL_FRACTURE_PATTERNS.find((f) => f.id === fracturePattern) ||
                FEMORAL_FRACTURE_PATTERNS[1];
              return (
                <>
                  <h2>
                    Femoral shaft.<br /><em>Angles</em> &amp; classifications.
                  </h2>
                  <div className="mo-bone-speech">
                    <div className="mo-bone-speech-speaker">
                      <MessageSquareText size={14} /> Femoral Diaphysis &middot; {activeFracture.aoCode}
                    </div>
                    <p>&ldquo;{activeFracture.summary}&rdquo;</p>
                  </div>
                  <div className="mo-stage-tabs" role="group" aria-label="Choose femoral fracture pattern">
                    {FEMORAL_FRACTURE_PATTERNS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className="mo-stage-tab"
                        aria-pressed={fracturePattern === f.id}
                        onClick={() => setFracturePattern(f.id)}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <p className="mo-tour-copy">
                    <strong className="text-[#162d43] dark:text-white">{activeFracture.aoCode}:</strong>{" "}
                    {activeFracture.angleNote}. All four femoral shaft fracture bones stand side-by-side in 3D so you can
                    compare transverse shear, oblique sliding, spiral torsion, and butterfly wedge comminution at a glance.
                  </p>
                  <div className="mo-tour-actions flex flex-wrap gap-3">
                    <Link className="mo-tour-button" to="/medortho/pathologies/fractures">
                      Explore Fractures Guide <ArrowRight size={17} />
                    </Link>
                    <Link
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#dce7f2] dark:border-[#213750] bg-white dark:bg-[#122031] px-4 py-2 text-sm font-bold text-[#126b9a] dark:text-[#38bdf8]"
                      to="/medanat"
                    >
                      Explore 3D Bones in MedAnat →
                    </Link>
                  </div>
                </>
              );
            })()}
          </section>

          {/* Chapter 4: Surgical Instruments & OT Readiness */}
          <section id="instruments-tour" className="mo-tour-step">
            <h2>
              Know every tool<br />on the <em>OT tray</em>.
            </h2>
            <div className="mo-bone-speech">
              <div className="mo-bone-speech-speaker">
                <MessageSquareText size={14} /> OT Fixation &amp; Implant Readiness
              </div>
              <p>
                &ldquo;From transverse compression plating to intramedullary femoral nailing, matching each fracture geometry
                with the right osteotome, reamer, blade, or locking screw turns OT vivas into effortless marks.&rdquo;
              </p>
            </div>
            <p className="mo-tour-copy">
              Explore our complete 380-item Surgical Instruments &amp; Fixation atlas on MedOrtho Web — with
              high-resolution tray images, clinical uses, key parts, and viva tips.
            </p>
            <div>
              <Link to="/medortho/instruments" className="mo-tour-button">
                Explore 380 Instruments on Web <ArrowRight size={17} />
              </Link>
            </div>
          </section>

          {/* Chapter 5: Quick Interactive Clinical Challenge */}
          <section id="challenge-tour" className="mo-tour-step">
            <h2>
              Which maneuver tests<br /><em>anterior ACL translation</em>?
            </h2>
            <div className="mo-bone-speech">
              <div className="mo-bone-speech-speaker">
                <MessageSquareText size={14} /> Bedside Knee Trauma Prompt
              </div>
              <p>
                &ldquo;A footballer pivots on a planted leg, hears a painful pop, and develops rapid knee hemarthrosis. At
                20&deg;&ndash;30&deg; flexion, you stabilize the distal femur and pull the proximal tibia anteriorly. Which test is
                this?&rdquo;
              </p>
            </div>

            <div
              className="mo-tour-answers"
              role="group"
              aria-label="Choose the ACL anterior translation special test"
            >
              {[
                {
                  name: "Lachman Test",
                  correct: true,
                },
                {
                  name: "McMurray's Test",
                  correct: false,
                },
                {
                  name: "Phalen's Test",
                  correct: false,
                },
              ].map((opt) => {
                const chosen = challengeAnswer === opt.name;
                return (
                  <button
                    key={opt.name}
                    type="button"
                    aria-pressed={chosen}
                    data-result={chosen ? (opt.correct ? "correct" : "retry") : undefined}
                    onClick={() => setChallengeAnswer(opt.name)}
                  >
                    <span>{opt.name}</span>
                    {chosen &&
                      (opt.correct ? (
                        <Check size={18} className="text-[#059669] shrink-0" />
                      ) : (
                        <RotateCcw size={17} className="text-[#d97706] shrink-0" />
                      ))}
                  </button>
                );
              })}
            </div>

            <p className="min-h-[2.6rem] text-sm font-semibold text-[#162d43] dark:text-[#f1f6fb]" role="status">
              {challengeAnswer === "Lachman Test" ? (
                <>
                  Correct — the Lachman Test is the most sensitive bedside maneuver for acute ACL rupture.{" "}
                  <Link to="/medortho/tests/lachman-test" className="text-[#126b9a] underline">
                    Read Lachman Test guide →
                  </Link>
                </>
              ) : challengeAnswer ? (
                "Not that one — McMurray's tests meniscal tears and Phalen's tests carpal tunnel. Focus on anterior tibial translation at 25° knee flexion!"
              ) : (
                ""
              )}
            </p>
          </section>
        </div>
      </main>

      {/* ─── Section 3: Everything Present in MedOrtho Web (Complete Finale) ─── */}
      <section
        id="library-hub"
        className="border-t border-[#dce7f2] dark:border-[#213750] bg-white dark:bg-[#0e1a28] py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mo-reveal-block mb-14 text-center">
            <span className="mo-tour-kicker mx-auto mb-3">
              <BookOpen size={15} /> Complete Orthopedic Hub
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#162d43] dark:text-white sm:text-5xl">
              Everything inside <span className="text-[#126b9a] dark:text-[#38bdf8]">MedOrtho Web</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-[#52677c] dark:text-[#9eb5ca]">
              All body regions, clinical special tests, upcoming 3D fracture &amp; instrument libraries, and the Exam Essentials mobile suite in one place.
            </p>
          </div>

          {/* 4-Pillar Bento Summary */}
          <div className="mo-reveal-block mb-16 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/medortho/special-tests"
              className="group rounded-3xl border border-[#dce7f2] dark:border-[#213750] bg-[#f4f8fc] dark:bg-[#122031] p-6 transition-all hover:-translate-y-1 hover:border-[#126b9a] hover:shadow-lg"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#126b9a]/15 text-[#126b9a] dark:text-[#38bdf8]">
                  <Stethoscope className="h-5 w-5" />
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Check className="h-3 w-3" /> Live Now
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#162d43] dark:text-white">
                {totalWebTests} Special Tests
              </h3>
              <p className="mt-1.5 text-sm text-[#52677c] dark:text-[#9eb5ca]">
                Step-by-step maneuvers, diagnostic accuracy, illustrations, and references.
              </p>
            </Link>

            <Link
              to="/medortho/instruments"
              className="group rounded-3xl border border-[#dce7f2] dark:border-[#213750] bg-[#f4f8fc] dark:bg-[#122031] p-6 transition-all hover:-translate-y-1 hover:border-[#126b9a] hover:shadow-lg"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#126b9a]/15 text-[#126b9a] dark:text-[#38bdf8]">
                  <Wrench className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-[#126b9a]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#126b9a] dark:text-[#38bdf8]">
                  380 Items · Live on Web
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#162d43] dark:text-white">
                Surgical Instruments
              </h3>
              <p className="mt-1.5 text-sm text-[#52677c] dark:text-[#9eb5ca]">
                Orthopedic implants, drills, retractors &amp; osteotomes for OT and viva prep.
              </p>
            </Link>

            <Link
              to="/medortho/pathologies/fractures"
              className="group rounded-3xl border border-[#dce7f2] dark:border-[#213750] bg-[#f4f8fc] dark:bg-[#122031] p-6 transition-all hover:-translate-y-1 hover:border-[#126b9a] hover:shadow-lg"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#126b9a]/15 text-[#126b9a] dark:text-[#38bdf8]">
                  <Bone className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                  3D Expanding
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#162d43] dark:text-white">
                3D Fractures Library
              </h3>
              <p className="mt-1.5 text-sm text-[#52677c] dark:text-[#9eb5ca]">
                Interactive fracture lines, Neer / Garden / Weber classifications &amp; X-ray clues.
              </p>
            </Link>

            <Link
              to="/medanat"
              className="group rounded-3xl border border-[#dce7f2] dark:border-[#213750] bg-[#f4f8fc] dark:bg-[#122031] p-6 transition-all hover:-translate-y-1 hover:border-[#126b9a] hover:shadow-lg"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#126b9a]/15 text-[#126b9a] dark:text-[#38bdf8]">
                  <Layers3 className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-[#25add0]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#126b9a] dark:text-[#38bdf8]">
                  3D Atlas
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#162d43] dark:text-white">
                MedAnat 3D Anatomy
              </h3>
              <p className="mt-1.5 text-sm text-[#52677c] dark:text-[#9eb5ca]">
                Pair orthopedic exams with full 3D skeletal, muscular &amp; neurovascular layers.
              </p>
            </Link>
          </div>

          {/* 8 Body Regions Directory (All Crawl-Accessible Links) */}
          <div className="mb-16">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="text-2xl font-extrabold text-[#162d43] dark:text-white">
                  Browse by Anatomical Region
                </h3>
                <p className="text-sm text-[#52677c] dark:text-[#9eb5ca]">
                  Jump directly into focused clinical examination collections
                </p>
              </div>
              <Link
                to="/medortho/special-tests"
                className="text-sm font-bold text-[#126b9a] hover:underline dark:text-[#38bdf8]"
              >
                View Complete A–Z Directory ({totalWebTests}) →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {BODY_REGIONS.map((region) => {
                const Icon = region.icon;
                const count = getRegionCount(region.key);
                return (
                  <Link
                    key={region.key}
                    to={region.path}
                    className="group flex items-center justify-between rounded-2xl border border-[#dce7f2] dark:border-[#213750] bg-white dark:bg-[#122031] p-5 transition-all hover:-translate-y-0.5 hover:border-[#126b9a] hover:shadow-md"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#eaf2fa] dark:bg-[#172a40] text-[#126b9a] dark:text-[#38bdf8] transition-transform group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h4 className="font-bold text-[#162d43] dark:text-white">
                          {region.name}
                        </h4>
                        <span className="text-xs font-medium text-[#52677c] dark:text-[#9eb5ca]">
                          {count > 0 ? `${count} clinical tests` : "Special tests"}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#52677c] transition-transform group-hover:translate-x-1 group-hover:text-[#126b9a]" />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Curated Featured Special Tests (Zero Fake Dates) */}
          {featuredTests.length > 0 && (
            <div className="mb-16">
              <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="text-2xl font-extrabold text-[#162d43] dark:text-white">
                    Featured Clinical Special Tests
                  </h3>
                  <p className="text-sm text-[#52677c] dark:text-[#9eb5ca]">
                    Step-by-step procedures with uncropped anatomical demonstrations
                  </p>
                </div>
                <Link
                  to="/medortho/special-tests"
                  className="text-sm font-bold text-[#126b9a] hover:underline dark:text-[#38bdf8]"
                >
                  Browse all tests →
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredTests.map((test) => {
                  const slug = slugifyTest(test.title);
                  const filename = test.image1 ? test.image1.split("/").pop() : "";
                  const imgUrl = filename ? `/medortho/tests/images/${filename}` : null;
                  const excerpt =
                    stripHtml(test.usedFor).slice(0, 130) ||
                    "Explore patient setup, clinician maneuver, and diagnostic accuracy.";

                  return (
                    <Link
                      key={test.id}
                      to={`/medortho/tests/${slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#dce7f2] dark:border-[#213750] bg-white dark:bg-[#122031] transition-all duration-300 hover:-translate-y-1 hover:border-[#126b9a] hover:shadow-xl"
                    >
                      <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-[#f4f8fc] dark:bg-[#0b1420] p-4">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={`${test.title} orthopedic test diagram`}
                            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <Stethoscope className="h-10 w-10 text-[#126b9a]/40" />
                        )}
                        <span className="absolute top-3 left-3 rounded-full border border-[#dce7f2] dark:border-[#213750] bg-white/95 dark:bg-[#122031]/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#126b9a] dark:text-[#38bdf8]">
                          {test.category}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h4 className="mb-2 text-lg font-extrabold text-[#162d43] dark:text-white group-hover:text-[#126b9a] dark:group-hover:text-[#38bdf8]">
                          {test.title}
                        </h4>
                        <p className="mb-4 line-clamp-2 text-sm text-[#52677c] dark:text-[#9eb5ca]">
                          {excerpt}
                        </p>
                        <div className="mt-auto flex items-center gap-1.5 text-sm font-bold text-[#126b9a] dark:text-[#38bdf8]">
                          Read Clinical Guide <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* MedOrtho Mobile App Showcase Band */}
          <div className="mb-16 overflow-hidden rounded-[2rem] border border-[#126b9a]/20 bg-gradient-to-br from-[#162d43] via-[#126b9a] to-[#0f5177] p-8 text-white shadow-2xl sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-sky-100">
                  Mobile Companion App
                </span>
                <h3 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Practice with Arcade Saga, Clinical Cases &amp; Offline Instruments
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-sky-100/90 sm:text-base">
                  Take MedOrtho on ward rounds with 380 surgical instruments, step-by-step OPD patient cases, and gamified orthopedic drills on Android.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 lg:col-span-5 lg:justify-end">
                <a
                  href="https://play.google.com/store/apps/details?id=com.prateek.orthoexam"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-transform hover:scale-105"
                >
                  <img
                    src={googlePlayBadge}
                    alt="Get it on Google Play"
                    className="h-14 w-auto object-contain sm:h-16"
                  />
                </a>
                <button
                  type="button"
                  onClick={openIosDialog}
                  className="transition-transform hover:scale-105"
                >
                  <img
                    src={appStoreBadge}
                    alt="Download on the App Store"
                    className="h-11 w-auto object-contain sm:h-12"
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Clinical FAQs */}
          <div className="mx-auto mb-16 max-w-3xl">
            <h3 className="mb-6 text-center text-2xl font-extrabold text-[#162d43] dark:text-white">
              Frequently Asked Questions
            </h3>
            <div className="space-y-3">
              {LANDING_FAQS.map((faq) => (
                <details
                  key={faq.q}
                  className="group rounded-2xl border border-[#dce7f2] dark:border-[#213750] bg-[#f4f8fc]/70 dark:bg-[#122031] p-5 transition-colors"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-[#162d43] dark:text-white">
                    <span>{faq.q}</span>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#126b9a]/10 text-[#126b9a] dark:text-[#38bdf8] transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[#52677c] dark:text-[#9eb5ca]">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>

          {/* Exam Essentials Ecosystem Links */}
          <div className="border-t border-[#dce7f2] dark:border-[#213750] pt-12">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-[#162d43] dark:text-white">
                Explore Exam Essentials Ecosystem
              </h3>
              <Link
                to="/#ecosystem"
                className="text-sm font-bold text-[#126b9a] hover:underline dark:text-[#38bdf8]"
              >
                All Apps →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {otherApps.slice(0, 4).map((other) => (
                <Link
                  key={other.slug}
                  to={`/${other.slug}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-[#dce7f2] dark:border-[#213750] bg-white dark:bg-[#122031] p-4 transition-all hover:border-[#126b9a] hover:shadow-md"
                >
                  <img
                    src={other.logo}
                    alt={other.name}
                    className="h-11 w-11 shrink-0 rounded-xl bg-slate-50 object-contain p-1"
                    loading="lazy"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-[#162d43] dark:text-white">
                      {other.name}
                    </div>
                    <p className="truncate text-xs text-[#52677c] dark:text-[#9eb5ca]">
                      {other.tagline}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#dce7f2] dark:border-[#213750] bg-[#f4f8fc] dark:bg-[#0b1420] py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-sm text-[#52677c] dark:text-[#9eb5ca]">
          <span>
            © {new Date().getFullYear()} Exam Essentials · MedOrtho Web Reference
          </span>
          <div className="flex items-center gap-5">
            <Link to="/" className="font-semibold hover:text-[#126b9a]">
              Exam Essentials Home
            </Link>
            <a href="#hero-stage" className="font-semibold hover:text-[#126b9a]">
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>

      {/* Native Accessible iOS Coming Soon Dialog */}
      <dialog
        ref={iosDialogRef}
        aria-labelledby="mo-ios-dialog-title"
        onClick={(e) => {
          if (e.target === iosDialogRef.current) closeIosDialog();
        }}
        className="w-full max-w-md rounded-3xl border border-[#dce7f2] bg-white p-8 text-[#162d43] shadow-2xl backdrop:bg-slate-900/60 backdrop:backdrop-blur-sm"
      >
        <button
          type="button"
          onClick={closeIosDialog}
          aria-label="Close iOS notification dialog"
          className="absolute top-4 right-4 grid h-9 w-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>

        {!isIosSubmitted ? (
          <div className="text-center">
            <h3 id="mo-ios-dialog-title" className="text-2xl font-extrabold text-[#162d43]">
              MedOrtho for iOS
            </h3>
            <p className="mt-2 text-sm text-[#52677c]">
              We&apos;re bringing MedOrtho&apos;s interactive cases, special tests, and 380 instruments to iPhone and iPad. Enter your email to be notified at launch.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!iosEmail) return;
                setIsIosSubmitting(true);
                try {
                  await (supabase as unknown as UntypedTableClient)
                    .from("ios_notifications")
                    .insert([{ email: iosEmail, app_id: "medortho", app_name: "MedOrtho" }]);
                } catch {
                  // Gracefully confirm waitlist even if offline preview
                } finally {
                  setIsIosSubmitting(false);
                  setIsIosSubmitted(true);
                }
              }}
              className="mt-6 space-y-3"
            >
              <label htmlFor="mo-ios-email" className="sr-only">
                Email address for iOS release updates
              </label>
              <input
                id="mo-ios-email"
                type="email"
                required
                autoComplete="email"
                value={iosEmail}
                onChange={(e) => setIosEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 w-full rounded-xl border border-[#dce7f2] px-4 text-center text-sm text-[#162d43] focus:border-[#126b9a] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isIosSubmitting}
                className="mo-tour-button w-full"
              >
                {isIosSubmitting ? "Saving..." : "Notify Me on iOS Launch"}
              </button>
            </form>
          </div>
        ) : (
          <div className="py-4 text-center">
            <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <Check className="h-6 w-6" />
            </div>
            <h4 className="text-xl font-extrabold text-[#162d43]">You&apos;re on the list!</h4>
            <p className="mt-2 text-sm text-[#52677c]">
              We&apos;ll email <strong>{iosEmail}</strong> as soon as MedOrtho launches on the App Store.
            </p>
          </div>
        )}
      </dialog>
    </div>
  );
}
