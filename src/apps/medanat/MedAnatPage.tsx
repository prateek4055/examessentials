import { useMedAnatTheme } from "./useMedAnatTheme";
import { Component, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, Check, Compass, Moon, Sun, Crosshair, Layers3, Trophy, Volume2, VolumeX } from "lucide-react";
import { useSoundMuted } from "@/lib/cursorClickSound";
import SEOHead from "@/components/SEOHead";
import logo from "@/assets/apps/medanat.png";
import { CINEMA_SCENES, CinemaOverlaySection, UnifiedLandingSkullCanvas, type UnifiedScrollState } from "./MedAnatUnifiedStage";
import { FlagsMarqueeBar, MedAnatLeaderboardModal } from "./MedAnatLeaderboardModal";
import "./medanat-tour.css";
import "./skull-cinema.css";
import "./fonts";
import "./medanat.css";

const stops = [
  { id: "skull-story", label: "Start" },
  { id: "atlas", label: "Explore" },
  { id: "try-it", label: "Challenge" },
  { id: "practice", label: "Practice" },
];

const chapters = [
  ["muscles", "Muscles", "Follow the fan of the temporalis above the ear and the masseter along the jaw."],
  ["nerves", "Nerves", "Trace the gold branches from the base of the skull toward the forehead, cheeks and chin."],
  ["arteries", "Arteries", "Follow the red vessels as they branch across the face and around the base of the brain."],
  ["veins", "Veins", "Look for the blue channels that curve along the inside of the skull and drain toward the neck."],
  ["organs", "Organs", "See how the brain sits above the eyes, nasal cavity and mouth."],
] as const;

class SkullStageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p>3D preview unavailable. Continue with the tour below.</p> : this.props.children;
  }
}

export default function MedAnatPage() {
  const { theme, toggleTheme } = useMedAnatTheme();
  const tour = useRef<HTMLDivElement>(null);
  const cinemaSec = useRef<HTMLElement>(null);
  const scrollState = useRef<UnifiedScrollState>({ cinemaP: 0, blendP: 0, tourP: 0 });
  const reduced = Boolean(useReducedMotion());
  const [stop, setStop] = useState(0);
  const [cinemaIndex, setCinemaIndex] = useState(0);
  const [showFlags, setShowFlags] = useState(false);
  const [lbOpen, setLbOpen] = useState(false);
  const [muted, setMuted] = useSoundMuted();
  const [answer, setAnswer] = useState("");
  useLayoutEffect(() => {
    const sections = Array.from(tour.current!.querySelectorAll("section"));
    function sync() {
      const mobile = window.innerWidth <= 760;
      const navTop = mobile ? 98 : 64;

      // 1. Track top right-to-left Cinema section progress (0 -> 1)
      let cinemaP = 0;
      let blendP = 0;
      if (cinemaSec.current) {
        const cBox = cinemaSec.current.getBoundingClientRect();
        cinemaP = Math.max(0, Math.min(1, (navTop - cBox.top) / Math.max(1, cBox.height - (window.innerHeight - navTop))));
        // Smooth transition as user scrolls past the end of Cinema across the Flags band into #skull-story
        blendP = Math.max(0, Math.min(1, (window.innerHeight - cBox.bottom) / (window.innerHeight * 0.72)));
      }
      setCinemaIndex(CINEMA_SCENES.reduce<number>((last, s, i) => (cinemaP >= s[0] ? i : last), 0));
      setShowFlags(cinemaP >= 0.9);

      // 2. Track bottom layered Tour progress (0 -> 6)
      const top = mobile ? navTop + 180 : 64;
      const marker = (window.innerHeight + top) / 2;
      const bounds = sections.map((section) => section.getBoundingClientRect());
      let current = bounds.findIndex((box) => box.bottom > marker);
      if (current < 0) current = sections.length - 1;
      const box = bounds[current];
      const tourP = Math.max(0, current + (marker - box.top) / box.height - 0.5);

      scrollState.current = { cinemaP, blendP, tourP };
      setStop(current === 0 ? 0 : current <= chapters.length ? 1 : current - chapters.length + 1);
    }
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  return (
    <div className="ma-tour" data-theme={theme}>
      <SEOHead
        title="MedAnat — Interactive 3D Human Anatomy Atlas"
        description="Explore human anatomy in 3D, study the bones, muscles, cranial nerves, arteries, veins, and organs of the skull, and practise identifying structures with MedAnat."
        canonical="/medanat"
        isInternational
        skipDefaultKeywords
        keywords="3D human anatomy atlas, interactive 3D anatomy, skull anatomy 3D, cranial nerves 3D, muscles bones arteries veins 3D, medical anatomy quiz, MedAnat"
        structuredData={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "MedAnat 3D Human Anatomy Atlas",
            url: "https://examessentials.in/medanat",
            applicationCategory: "EducationalApplication",
            operatingSystem: "Any",
            browserRequirements: "Requires WebGL",
            description:
              "Interactive 3D human anatomy atlas with layered regional models, cranial nerves, vascular pathways, and active recall quizzes.",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://examessentials.in/" },
              { "@type": "ListItem", position: 2, name: "MedAnat 3D Atlas", item: "https://examessentials.in/medanat" },
            ],
          },
        ]}
      />
      <header className="ma-tour-nav">
        <Link className="ma-tour-brand" to="/medanat"><img src={logo} alt="" /> MedAnat</Link>
        <nav aria-label="Tour chapters">
          {stops.map((item, index) => (
            <a key={item.id} href={`#${item.id}`} aria-current={stop === index ? "location" : undefined}>{item.label}</a>
          ))}
        </nav>
        <div className="ma-tour-nav-actions">
          <button type="button" className="ma-tour-lb-btn" onClick={() => setLbOpen(true)} title="Worldwide Leaderboard">
            <Trophy size={16} /> <span>Ranks</span>
          </button>
          <button
            type="button"
            className="ma-theme-switch"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute click sounds" : "Mute click sounds"}
            aria-pressed={!muted}
            title={muted ? "Click sound muted — click to enable" : "Click sound active — click to mute"}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <button className="ma-theme-switch" onClick={toggleTheme} aria-label="Dark environment" aria-pressed={theme === "dark"} title={theme === "dark" ? "Switch to light" : "Switch to dark"}>{theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}</button>
          <Link className="ma-tour-button" to="/medanat/app">Open atlas <ArrowRight size={16} /></Link>
        </div>
      </header>

      <SkullStageBoundary><UnifiedLandingSkullCanvas scrollRef={scrollState} reduced={reduced} /></SkullStageBoundary>
      <CinemaOverlaySection sectionRef={cinemaSec} sceneIndex={cinemaIndex} />
      <FlagsMarqueeBar visible={showFlags} />
      <main ref={tour} className="ma-tour-main">
        <div className="ma-tour-spacer" aria-hidden="true" />

        <div className="ma-tour-steps">
          <section id="skull-story" className="ma-tour-step">
            <span className="ma-tour-kicker"><Compass size={17} /> Interactive anatomy atlas</span>
            <h1>Learn anatomy<br />in <em>three dimensions.</em></h1>
            <p>Start with the skull bones. Scroll to reveal the muscles, nerves, arteries, veins and organs of the head.</p>
            <a className="ma-tour-button" href="#atlas">Start the tour <ArrowDown size={17} /></a>
          </section>
          {chapters.map(([id, title, description], index) => (
            <section key={id} id={index === 0 ? "atlas" : id} className="ma-tour-step">
              <span className="ma-tour-kicker"><Layers3 size={17} /> Skull atlas</span>
              <h2>{title}</h2>
              <p>{description}</p>
              <Link className="ma-tour-button" to={`/medanat/explore/skull-${id}`}>
                Explore {id} <ArrowRight size={17} />
              </Link>
            </section>
          ))}
          <section id="try-it" className="ma-tour-step">
            <span className="ma-tour-kicker"><Crosshair size={17} /> Quick challenge</span>
            <h2>Which bone forms the lower jaw?</h2>
            <div className="ma-tour-answers" role="group" aria-label="Choose the lower jaw bone">
              {["Maxilla", "Mandible", "Zygomatic bone"].map((option) => (
                <button key={option} type="button" data-result={answer === option ? (option === "Mandible" ? "correct" : "retry") : undefined}
                  aria-pressed={answer === option} onClick={() => setAnswer(option)}>
                  {option}{answer === option && option === "Mandible" && <Check size={18} />}
                </button>
              ))}
            </div>
            <p className="ma-tour-feedback" role="status">{answer === "Mandible" ? "Correct. The mandible forms the lower jaw." : answer ? "Try again. Look for the bone that holds the lower teeth." : ""}</p>
          </section>
          <section id="practice" className="ma-tour-step">
            <span className="ma-tour-kicker"><Check size={17} /> Practise what you know</span>
            <h2>Ready to name it from memory?</h2>
            <p>Start with a skull recall session, or open the full atlas to choose your next region.</p>
            <div className="ma-tour-actions">
              <Link className="ma-tour-button" to="/medanat/play/skull/type?tier=easy">Start Skull Learn It <ArrowRight size={17} /></Link>
              <Link className="ma-tour-secondary" to="/medanat/app">Browse the full atlas</Link>
            </div>
          </section>
        </div>
      </main>
      <footer className="ma-tour-footer"><Link to="/">Exam Essentials</Link><a href="#skull-story">Back to the start ↑</a></footer>
      <MedAnatLeaderboardModal open={lbOpen} onClose={() => setLbOpen(false)} />
    </div>
  );
}
