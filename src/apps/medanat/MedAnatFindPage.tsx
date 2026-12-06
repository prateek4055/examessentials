import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Info, Rotate3D, Search, TimerReset, X } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import SkullRecallViewer from "./SkullRecallViewer";
import "./medanat.css";

type Palette = "coral" | "gold" | "blue";

const FIND_QUESTIONS = [
  {
    target: "Frontal_Bone",
    label: "Frontal bone",
    clue: "Forms the forehead and the upper margin of the eye sockets",
  },
  {
    target: "Zygomatic_Bone",
    label: "Zygomatic bone",
    clue: "The cheekbone, forming the prominence of the cheek and lateral orbital rim",
  },
  {
    target: "Mandible",
    label: "Mandible",
    clue: "The largest, strongest bone of the face forming the lower jaw",
  },
  {
    target: "Occipital_Bone",
    label: "Occipital bone",
    clue: "Forms the posterior base of the skull surrounding the foramen magnum",
  },
] as const;

const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export default function MedAnatFindPage() {
  const [index, setIndex] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [streak, setStreak] = useState(0);
  const [misses, setMisses] = useState(0);
  const [palette, setPalette] = useState<Palette>("coral");
  const [revealed, setRevealed] = useState(false);
  const [wrongPick, setWrongPick] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState("");

  const current = FIND_QUESTIONS[index];

  useEffect(() => {
    if (finished) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [finished]);

  const advance = useCallback(() => {
    setRevealed(false);
    setWrongPick(null);
    setFeedback("");
    if (index + 1 >= FIND_QUESTIONS.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
    }
  }, [index]);

  const handlePickBone = (pickedName: string) => {
    if (finished || revealed) return;
    const normalizedPick = pickedName.toLowerCase().replace(/\s+/g, "_");
    const targetNorm = current.target.toLowerCase();

    if (normalizedPick.includes(targetNorm.replace(/_bone$/, ""))) {
      setRevealed(true);
      setStreak((s) => s + 1);
      setFeedback(`Correct — ${current.label}`);
      window.setTimeout(advance, 850);
    } else {
      setMisses((m) => m + 1);
      setStreak(0);
      setWrongPick(pickedName);
      setFeedback(`That was ${pickedName}. Try again!`);
      window.setTimeout(() => setWrongPick(null), 700);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        e.preventDefault();
        if (!revealed) {
          setMisses((m) => m + 1);
          setStreak(0);
          setRevealed(true);
        } else {
          advance();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [advance, revealed]);

  const reset = () => {
    setIndex(0);
    setSeconds(0);
    setStreak(0);
    setMisses(0);
    setRevealed(false);
    setWrongPick(null);
    setFinished(false);
    setFeedback("");
  };

  if (finished) {
    const accuracy = Math.max(0, Math.round(((FIND_QUESTIONS.length - Math.min(misses, FIND_QUESTIONS.length)) / FIND_QUESTIONS.length) * 100));
    return (
      <main className="medanat-recall-page medanat-results-page">
        <SEOHead title="Skull Find Results — MedAnat" description="Your MedAnat Find It results." canonical="/medanat/play/skull/find" noIndex />
        <div className="medanat-recall-grid" aria-hidden="true" />
        <div className="medanat-results-topbar">
          <Link to="/medanat/explore/skull"><X className="w-4 h-4" /> Close</Link>
          <span className="medanat-results-pill">● Skull · Find it</span>
        </div>
        <div className="medanat-results-shell">
          <section className="medanat-results-hero">
            <div className="medanat-results-hero-left">
              <h1>{misses === 0 ? "Clean run." : "Good effort."}</h1>
              <p>All {FIND_QUESTIONS.length} skull structures located in 3D.</p>
              <small>ACCURACY</small>
              <strong>{accuracy}%</strong>
            </div>
            <div className="medanat-results-ring">
              <strong>{FIND_QUESTIONS.length}</strong>
              <span>of {FIND_QUESTIONS.length} parts</span>
            </div>
          </section>
          <div className="medanat-results-metrics">
            <div className="medanat-metric-box"><strong>{formatTime(seconds)}</strong><span>Time</span></div>
            <div className="medanat-metric-box"><strong>{accuracy}%</strong><span>Accuracy</span></div>
            <div className="medanat-metric-box"><strong>{streak}</strong><span>Best streak</span></div>
            <div className="medanat-metric-box"><strong>{misses}</strong><span>Misses</span></div>
          </div>
          <div className="medanat-results-panel highlight">
            <h2>Next: Test it from memory</h2>
            <p style={{ margin: 0, fontSize: 13, color: "#475569" }}>Ready to type each highlighted bone name without hints?</p>
            <div className="medanat-results-actions">
              <Link className="medanat-btn-amber" to="/medanat/play/skull/recall">Start Test it →</Link>
              <button className="medanat-btn-outline" onClick={reset}><TimerReset className="w-3.5 h-3.5 inline mr-1" /> Play again</button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="medanat-recall-page">
      <SEOHead title="Skull Find Game — MedAnat" description="Find and click highlighted skull bones in 3D." canonical="/medanat/play/skull/find" noIndex />
      <div className="medanat-recall-grid" aria-hidden="true" />

      <header className="medanat-recall-topbar">
        <div className="medanat-recall-title">
          <Link to="/medanat/explore/skull" aria-label="Exit Skull find"><X className="w-4 h-4" /></Link>
          <p><strong>Skull · Easy</strong><span>· Find it</span></p>
        </div>
        <div className="medanat-recall-stats">
          <div className="medanat-palette" aria-label="Highlight color">
            {(["coral", "gold", "blue"] as Palette[]).map((color) => (
              <button
                key={color}
                className={`${color} ${palette === color ? "active" : ""}`}
                onClick={() => setPalette(color)}
                aria-label={`${color} highlight`}
              />
            ))}
          </div>
          <p><span>STREAK</span><strong>{streak}</strong></p>
          <p className="medanat-live-time">{formatTime(seconds)}</p>
        </div>
      </header>

      <section className="medanat-recall-stage">
        <SkullRecallViewer
          target={current.target}
          palette={palette}
          mode="find"
          revealed={revealed}
          wrongPick={wrongPick}
          onPickBone={handlePickBone}
        />
        <button className="medanat-recall-info" aria-label="About this anatomy model"><Info className="w-3.5 h-3.5" /></button>
      </section>

      <section className="medanat-find-prompt">
        <div className="medanat-find-kicker">FIND IT · {index + 1} / {FIND_QUESTIONS.length}</div>
        <h1 className="medanat-find-target">{current.label}</h1>
        <p className="medanat-find-clue">{feedback || current.clue}</p>

        <div className="medanat-recall-actions">
          <button onClick={() => setFeedback(`Clue: ${current.clue}`)}>
            <Search /> Hint: clue
          </button>
          <button
            onClick={() => {
              if (!revealed) {
                setMisses((m) => m + 1);
                setStreak(0);
                setRevealed(true);
              } else {
                advance();
              }
            }}
          >
            <Check /> {revealed ? "Continue" : "Show answer"} <kbd>Tab</kbd>
          </button>
        </div>

        <small style={{ fontSize: 10, color: "#94a3b8", fontWeight: 600 }}>
          <Rotate3D className="w-3 h-3 inline mr-1" /> Drag to turn the body · click the part named above
        </small>
      </section>
    </main>
  );
}
