import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Eye, Info, Lightbulb, Rotate3D, TimerReset, Trophy, X } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import medAnatHeroLearning from "@/assets/apps/medanat-hero-learning.webp";
import SkullRecallViewer from "./SkullRecallViewer";
import "./medanat.css";

type Palette = "coral" | "gold" | "blue";

const QUESTIONS = [
  { target: "Parietal_Bone", answer: "parietal bone", aliases: ["parietal"], side: "paired" },
  { target: "Frontal_Bone", answer: "frontal bone", aliases: ["frontal"], side: "single" },
  { target: "Temporal_Bone", answer: "temporal bone", aliases: ["temporal"], side: "paired" },
  { target: "Occipital_Bone", answer: "occipital bone", aliases: ["occipital"], side: "single" },
  { target: "Zygomatic_Bone", answer: "zygomatic bone", aliases: ["zygomatic", "cheek bone", "cheekbone"], side: "paired" },
  { target: "Maxilla", answer: "maxilla", aliases: ["maxillary bone"], side: "paired" },
  { target: "Mandible", answer: "mandible", aliases: ["lower jaw", "jaw bone"], side: "single" },
] as const;

const KEYS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const normalize = (value: string) => value.toLowerCase().trim().replace(/[-_]+/g, " ").replace(/\s+/g, " ");
const compact = (value: string) => normalize(value).replaceAll(" ", "");
const fitToAnswer = (value: string, expected: string) => {
  const letters = value.toLowerCase().replace(/[^a-z]/g, "");
  let cursor = 0;
  return [...expected].map((character) => character === " " ? " " : (letters[cursor++] ?? "")).join("").trimEnd();
};
const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export default function MedAnatPlayPage() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [misses, setMisses] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [done, setDone] = useState(0);
  const [review, setReview] = useState<string[]>([]);
  const [firstLetters, setFirstLetters] = useState(true);
  const [palette, setPalette] = useState<Palette>("coral");
  const [status, setStatus] = useState<"playing" | "correct" | "revealed" | "finished">("playing");
  const [record, setRecord] = useState<number | null>(() => {
    const saved = window.localStorage.getItem("medanat.skull.recall.record");
    return saved ? Number(saved) : null;
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const question = QUESTIONS[index];

  useEffect(() => {
    if (status === "finished") return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => inputRef.current?.focus(), [index, status]);

  const finish = useCallback((finalSeconds: number) => {
    setStatus("finished");
    if (record === null || finalSeconds < record) {
      setRecord(finalSeconds);
      window.localStorage.setItem("medanat.skull.recall.record", String(finalSeconds));
    }
  }, [record]);

  const advance = useCallback(() => {
    const nextDone = done + 1;
    setDone(nextDone);
    if (nextDone >= QUESTIONS.length) {
      finish(seconds + misses * 2);
      return;
    }
    setIndex((value) => value + 1);
    setAnswer("");
    setStatus("playing");
  }, [done, finish, misses, seconds]);

  const validate = useCallback((value: string) => {
    if (status !== "playing") return;
    const normalized = compact(value);
    const accepted = [question.answer, ...question.aliases].map(compact);
    if (accepted.includes(normalized)) {
      setAnswer(question.answer);
      setStatus("correct");
      setStreak((value) => {
        const next = value + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      window.setTimeout(advance, 720);
      return;
    }
    const couldStillMatch = accepted.some((candidate) => candidate.startsWith(normalized));
    if (normalized && !couldStillMatch) {
      setReview((items) => items.includes(question.answer) ? items : [...items, question.answer]);
      setMisses((value) => value + 1);
      setStreak(0);
    }
  }, [advance, question.aliases, question.answer, status]);

  const typeKey = (letter: string) => {
    if (status !== "playing") return;
    const next = fitToAnswer(answer + letter.toLowerCase(), question.answer);
    setAnswer(next);
    validate(next);
    inputRef.current?.focus();
  };

  const nextLetter = () => {
    if (status !== "playing") return;
    setReview((items) => items.includes(question.answer) ? items : [...items, question.answer]);
    const expected = question.answer;
    let next = answer;
    while (next.length < expected.length && expected[next.length] === " ") next += " ";
    next += expected[next.length] ?? "";
    setAnswer(next);
    setMisses((value) => value + 1);
    setStreak(0);
    validate(next);
  };

  const reveal = () => {
    if (status !== "playing") return;
    setReview((items) => items.includes(question.answer) ? items : [...items, question.answer]);
    setAnswer(question.answer);
    setMisses((value) => value + 1);
    setStreak(0);
    setStatus("revealed");
  };

  const reset = () => {
    setReview([]);
    setIndex(0); setAnswer(""); setSeconds(0); setMisses(0); setStreak(0); setBestStreak(0); setDone(0); setStatus("playing");
  };

  const answerCells = useMemo(() => question.answer.split("").map((character, cellIndex) => {
    if (character === " ") return <span key={cellIndex} className="space" />;
    const supplied = answer[cellIndex];
    const visible = supplied || (firstLetters && (cellIndex === 0 || question.answer[cellIndex - 1] === " ") ? character : "");
    return <span key={cellIndex} className={supplied ? "filled" : ""}>{visible || ""}</span>;
  }), [answer, firstLetters, question.answer]);

  if (status === "finished") {
    const score = seconds + misses * 2;
    const accuracy = Math.round(((QUESTIONS.length - review.length) / QUESTIONS.length) * 100);
    const wpm = seconds > 0 ? Math.round(((QUESTIONS.length - review.length) / seconds) * 60) : 0;
    return (
      <main className="medanat-recall-page medanat-results-page">
        <SEOHead title="Skull Recall Results — MedAnat" description="Your MedAnat skull recall results." canonical="/medanat/play/skull/recall" noIndex />
        <div className="medanat-recall-grid" aria-hidden="true" />
        <div className="medanat-results-topbar">
          <Link to="/medanat/explore/skull"><X className="w-4 h-4" /> Close</Link>
          <span className="medanat-results-pill">● Skull · Test it</span>
        </div>
        <div className="medanat-results-shell">
          <section className="medanat-results-hero" style={{ backgroundImage: `url(${medAnatHeroLearning})` }}>
            <div className="medanat-results-hero-left">
              <h1>{review.length ? "Keep building." : "Clean run."}</h1>
              <p>{review.length ? `${review.length} parts to look at again.` : "All structures recalled from memory."}</p>
              <small>WORDS / MIN</small>
              <strong>{wpm}</strong>
            </div>
            <div className="medanat-results-ring">
              <strong>{QUESTIONS.length - review.length}</strong>
              <span>of {QUESTIONS.length} parts</span>
            </div>
          </section>

          <div className="medanat-results-metrics">
            <div className="medanat-metric-box"><strong>{score}s</strong><span>Score</span></div>
            <div className="medanat-metric-box"><strong>{accuracy}%</strong><span>Accuracy</span></div>
            <div className="medanat-metric-box"><strong>{bestStreak}</strong><span>Best streak</span></div>
            <div className="medanat-metric-box"><strong>{wpm}</strong><span>Words / min</span></div>
          </div>

          <div className="medanat-results-grid">
            <div className="medanat-results-panel">
              <h2><span><Trophy className="w-4 h-4 inline mr-1.5 text-amber-500" />Leaderboard</span><small style={{ color: "#64748b", fontWeight: 600 }}>Skull · Test it</small></h2>
              <div className="medanat-review-list">
                <div className="medanat-review-item"><span>🥇 @dr.kev</span><strong style={{ marginLeft: "auto" }}>11.5s</strong></div>
                <div className="medanat-review-item"><span>🥈 @omar.ot</span><strong style={{ marginLeft: "auto" }}>11.7s</strong></div>
                <div className="medanat-review-item"><span>🥉 @hana_pt</span><strong style={{ marginLeft: "auto" }}>12.4s</strong></div>
                <div className="medanat-review-item" style={{ background: "#fef3c7" }}><span>You (this run)</span><strong style={{ marginLeft: "auto" }}>{score}s</strong></div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="medanat-results-panel highlight">
                <small style={{ color: "#d97706", fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase" }}>NEXT STEP</small>
                <h2 style={{ marginTop: 4 }}>Next: Find it</h2>
                <p style={{ margin: 0, fontSize: 12.5, color: "#475569" }}>Locate each named skull bone directly on the 3D model.</p>
                <div className="medanat-results-actions">
                  <Link className="medanat-btn-amber" to="/medanat/play/skull/find">Start →</Link>
                  <button className="medanat-btn-outline" onClick={reset}><TimerReset className="w-3.5 h-3.5 inline mr-1" /> Play again</button>
                </div>
              </div>

              {review.length > 0 && (
                <div className="medanat-results-panel">
                  <h2><span>Worth another look</span><small style={{ color: "#64748b" }}>{review.length} parts</small></h2>
                  <div className="medanat-review-list">
                    {review.map((name) => (
                      <Link key={name} to="/medanat/explore/skull" className="medanat-review-item" style={{ textDecoration: "none" }}>
                        <i>✕</i>
                        <span style={{ textTransform: "capitalize" }}>{name}</span>
                        <span style={{ marginLeft: "auto", fontSize: 11, color: "#64748b" }}>Explore →</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="medanat-recall-page" onClick={() => inputRef.current?.focus()}>
      <SEOHead title="Skull Recall Game — MedAnat" description="Identify highlighted skull bones in an interactive 3D anatomy recall game." canonical="/medanat/play/skull/recall" noIndex />
      <div className="medanat-recall-grid" aria-hidden="true" />
      <header className="medanat-recall-topbar">
        <div className="medanat-recall-title">
          <Link to="/medanat/explore/skull" aria-label="Exit Skull recall"><X /></Link>
          <p><strong>Skull</strong><span>· Test it</span></p>
        </div>
        <div className="medanat-recall-stats">
          <div className="medanat-palette" aria-label="Highlight color">
            {(["coral", "gold", "blue"] as Palette[]).map((color) => <button key={color} className={`${color} ${palette === color ? "active" : ""}`} onClick={() => setPalette(color)} aria-label={`${color} highlight`} />)}
          </div>
          <label className="medanat-first-letter">First letters <input type="checkbox" checked={firstLetters} onChange={(event) => setFirstLetters(event.target.checked)} /><i /></label>
          <p><span>Record</span><strong>{record === null ? "—" : formatTime(record)}</strong></p>
          <p><span>Streak</span><strong>{streak}</strong></p>
          <p className="medanat-live-time">{formatTime(seconds)}</p>
        </div>
      </header>

      <section className="medanat-recall-stage">
        <SkullRecallViewer target={question.target} palette={palette} />
        <div className="medanat-scene-tip"><Rotate3D /> Drag to rotate · Scroll to zoom</div>
        <button className="medanat-recall-info" aria-label="About this anatomy model"><Info /></button>
      </section>

      <section className={`medanat-recall-console ${status}`} aria-live="polite">
        <div className="medanat-recall-prompt">
          <h1>Which bone is highlighted?</h1><span>{index + 1} / {QUESTIONS.length}</span>
        </div>
        <input
          ref={inputRef}
          className="medanat-hidden-answer"
          aria-label="Type the highlighted bone name"
          value={answer}
          onChange={(event) => { const value = fitToAnswer(event.target.value, question.answer); setAnswer(value); validate(value); }}
          onKeyDown={(event) => {
            if (event.key === "Tab") { event.preventDefault(); reveal(); }
            if (event.key === "Enter" && status === "revealed") advance();
          }}
          autoComplete="off"
          spellCheck={false}
        />
        <div className="medanat-answer-cells" aria-hidden="true">{answerCells}</div>
        <p className="medanat-recall-progress">{done}/{QUESTIONS.length} done <b>·</b> {misses ? `${misses} ${misses === 1 ? "miss" : "misses"} +${misses * 2}s` : "no misses"}</p>

        <div className="medanat-screen-keyboard" aria-label="On-screen keyboard">
          {KEYS.map((row) => <div key={row}>{[...row].map((letter) => <button key={letter} onClick={() => typeKey(letter)}>{letter}</button>)}</div>)}
        </div>
        <div className="medanat-recall-actions">
          <button onClick={nextLetter}><Eye /> Hint: next letter</button>
          <button onClick={status === "revealed" ? advance : reveal}><Check /> {status === "revealed" ? "Continue" : "Show answer"}<kbd>Tab</kbd></button>
        </div>
        <small><Lightbulb /> Type the name from memory · spaces appear automatically</small>
      </section>
    </main>
  );
}
