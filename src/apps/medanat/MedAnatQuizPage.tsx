import { useMedAnatTheme } from "./useMedAnatTheme";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Flame, Moon, Star, Sun, Volume2, VolumeX } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import CarouselQuizViewer, { getAngleLabel } from "./CarouselQuizViewer";
import {
  addXP,
  ANATOMY_UNITS,
  awardRunRewards,
  DifficultyTier,
  getAllowedUnitTargets,
  getAnatomyUnit,
  getNextStepTarget,
  getRankFromXP,
  getTierProgress,
  getUnitQuestions,
  loadProgress,
  loadXP,
  QuizMode,
  QuizQuestion,
  saveTierProgress,
} from "./medanatCurriculum";
import { doesMeshMatchTarget, findTargetForMesh } from "./medanatMeshMap";
import { MEDANAT_BADGES, type MedAnatBadge, playTrophyFanfare } from "./medanatBadges";
import { checkUnitAccess, syncProgressToCloud, useMedAnatAuth } from "./medanatAuth";
import { MedAnatAuthModal, MedAnatPaywallModal, BadgeMedallion } from "./MedAnatModals";
import { MedAnatTrophyModal } from "./MedAnatTrophyModal";
import "./medanat.css";

const KB_NUM_ROW = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
const KB_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

const normalize = (v: string) => v.toLowerCase().trim().replace(/[-_]+/g, " ").replace(/\s+/g, " ");
const compact = (v: string) => normalize(v).replace(/[^a-z0-9]/g, "");
const pickTemplate = (alnum: string, expected: string, aliases: string[] = []) => {
  const candidates = [expected, ...aliases];
  return (
    candidates.find((c) => compact(c).startsWith(alnum)) ??
    candidates.reduce((best, c) => (compact(c).length > compact(best).length ? c : best), expected)
  );
};
const fitToAnswer = (value: string, expected: string, aliases: string[] = []) => {
  const alnum = value.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!alnum) return "";
  const template = pickTemplate(alnum, expected, aliases);
  let cursor = 0;
  const formatted = [...normalize(template)]
    .map((ch) => (ch === " " ? " " : alnum[cursor++] ?? ""))
    .join("")
    .trimEnd();
  if (cursor < alnum.length) {
    return formatted + alnum.slice(cursor);
  }
  return formatted;
};

const triggerHaptic = (type: "key" | "correct" | "wrong" | "win") => {
  try {
    if (typeof navigator === "undefined" || !navigator.vibrate) return;
    if (type === "key") navigator.vibrate(8);
    else if (type === "wrong") navigator.vibrate([28, 22, 35]);
    else if (type === "correct") navigator.vibrate([12, 20, 18]);
    else navigator.vibrate([18, 30, 22, 30, 45]);
  } catch {
    // ignore unsupported vibration API
  }
};

let sharedAudioCtx: AudioContext | null = null;
function getAudioCtx(): AudioContext | null {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

const playTone = (type: "key" | "correct" | "wrong" | "win", muted: boolean, pitchStep = 0) => {
  triggerHaptic(type);
  if (muted) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const playNote = (freq: number, start: number, dur: number, vol: number, wave: OscillatorType = "sine", endFreq?: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur);
    };
    const playNoiseSnap = (start: number, dur: number, freq: number, vol: number) => {
      const bufSize = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.5);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(freq, start);
      filter.Q.setValueAtTime(1.4, start);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(start);
    };
    if (type === "key") {
      // Crisp mechanical thock + tactile click + subtle rising harmonic per letter
      playNote(210 + Math.min(pitchStep, 14) * 8, now, 0.048, 0.22, "sine", 95);
      playNoiseSnap(now, 0.018, 2400, 0.14);
      playNote(440 + Math.min(pitchStep, 16) * 18, now, 0.052, 0.075, "triangle");
    } else if (type === "wrong") {
      playNote(175, now, 0.13, 0.16, "triangle", 110);
      playNote(125, now + 0.045, 0.12, 0.12, "sine");
    } else if (type === "correct") {
      // Resonant marimba chime + 3D sand dispersion brush
      playNote(523.25, now, 0.19, 0.16, "sine");
      playNote(783.99, now + 0.06, 0.26, 0.17, "sine");
      playNoiseSnap(now + 0.02, 0.18, 1250, 0.11);
    } else if (type === "win") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playNote(f, now + i * 0.08, 0.28, 0.16, "sine"));
    }
  } catch {
    // ignore audio context errors
  }
};

export default function MedAnatQuizPage() {
  const { unitId = "skull", mode: rawMode = "type" } = useParams();
  const [searchParams] = useSearchParams();
  const rawTier = searchParams.get("tier");
  const tier: DifficultyTier = rawTier === "medium" ? "medium" : rawTier === "hard" ? "hard" : "easy";
  const urlMode: QuizMode = rawMode === "find" ? "find" : rawMode === "recall" || rawMode === "test" ? "test" : "type";

  const unit = getAnatomyUnit(unitId);
  const baseQuestions = useMemo(() => getUnitQuestions(unit, tier), [unit, tier]);
  const allowedTargets = useMemo(() => getAllowedUnitTargets(unit), [unit]);
  const nextUnit = ANATOMY_UNITS[(ANATOMY_UNITS.findIndex((u) => u.id === unit.id) + 1) % ANATOMY_UNITS.length];

  const [phase, setPhase] = useState<"lesson" | "play" | "interstitial" | "viva" | "summary">(() =>
    urlMode === "type" && unit.storyHook ? "lesson" : "play",
  );
  const [vivaIndex, setVivaIndex] = useState(0);
  const [vivaPicked, setVivaPicked] = useState<number | null>(null);
  const defaultLessonTarget = useMemo(
    () => baseQuestions.find((q) => q.target.toLowerCase().includes("frontal"))?.target ?? baseQuestions[0]?.target ?? "",
    [baseQuestions],
  );
  const [lessonStep, setLessonStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [lessonTarget, setLessonTarget] = useState(defaultLessonTarget);
  const [foundMoveBone, setFoundMoveBone] = useState(false);
  const [checkPicked, setCheckPicked] = useState<number | null>(null);

  const [round, setRound] = useState<1 | 2 | 3>(() => (urlMode === "test" ? 3 : 1));
  const [queue, setQueue] = useState<QuizQuestion[]>(baseQuestions);
  const [retriedTargets, setRetriedTargets] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [totalCharsTyped, setTotalCharsTyped] = useState(0);
  const [misses, setMisses] = useState(0);
  const [reviewedNames, setReviewedNames] = useState<string[]>([]);
  const [status, setStatus] = useState<"playing" | "correct" | "revealed">("playing");
  const [requeueBanner, setRequeueBanner] = useState("");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [muted, setMuted] = useState(false);
  const { theme, toggleTheme } = useMedAnatTheme();
  const { initialized, isSignedIn, isPro } = useMedAnatAuth();
  const access = checkUnitAccess(unit.id, tier, urlMode, isSignedIn, isPro);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [totalXp, setTotalXp] = useState(() => loadXP());
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);
  const [rankedUpTo, setRankedUpTo] = useState<string | null>(null);
  const [activeTrophy, setActiveTrophy] = useState<MedAnatBadge | null>(null);
  const [wrongPick, setWrongPick] = useState<string | null>(null);
  const [findFeedback, setFindFeedback] = useState("");
  const [hintRevealed, setHintRevealed] = useState(false);
  const [showRewardBurst, setShowRewardBurst] = useState(false);
  const [rewardSettled, setRewardSettled] = useState(false);
  const [rewardStage, setRewardStage] = useState<"xp" | "stars">("xp");

  useEffect(() => {
    if (import.meta.env.DEV && searchParams.get("previewReward") === "1") {
      const previewTimer = window.setTimeout(() => { setEarnedXp(77); setShowRewardBurst(true); }, 100);
      return () => window.clearTimeout(previewTimer);
    }
  }, [searchParams]);

  useEffect(() => {
    setRewardSettled(false);
    if (!showRewardBurst) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setRewardSettled(true), reduced ? 0 : Math.max(2300, 1850 + String(earnedXp).length * 140));
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.clearTimeout(timer); document.body.style.overflow = previousOverflow; };
  }, [showRewardBurst, earnedXp, rewardStage]);

  const inputRef = useRef<HTMLInputElement>(null);
  const question = queue[index] ?? baseQuestions[0];
  const prevQuestion = index > 0 ? queue[index - 1] : null;
  const nextQuestion = index + 1 < queue.length ? queue[index + 1] : null;

  useEffect(() => {
    setPhase(urlMode === "type" && unit.storyHook ? "lesson" : "play");
    setVivaIndex(0);
    setVivaPicked(null);
    setLessonStep(1);
    setLessonTarget(defaultLessonTarget);
    setFoundMoveBone(false);
    setCheckPicked(null);
    setRound(urlMode === "test" ? 3 : 1);
    setQueue(baseQuestions);
    setRetriedTargets([]);
    setIndex(0);
    setAnswer("");
    setSeconds(0);
    setTotalCharsTyped(0);
    setMisses(0);
    setReviewedNames([]);
    setStatus("playing");
    setRequeueBanner("");
    setEarnedXp(0);
    setShowRewardBurst(false);
    setRewardStage("xp");
    setWrongPick(null);
    setFindFeedback("");
    setHintRevealed(false);
  }, [baseQuestions, unit.id, unit.storyHook, urlMode, tier]);

  useEffect(() => {
    if (phase !== "play" || status !== "playing" || totalCharsTyped === 0) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [phase, status, totalCharsTyped]);

  useEffect(() => {
    if (phase === "play" && urlMode !== "find") inputRef.current?.focus();
  }, [phase, index, round, status, urlMode]);

  const flashKey = useCallback((ch: string) => {
    const up = ch.toUpperCase();
    if (!/^[A-Z0-9 ]$/.test(up)) return;
    setActiveKey(up);
    window.setTimeout(() => setActiveKey((curr) => (curr === up ? null : curr)), 120);
  }, []);

  const triggerShake = useCallback(() => {
    setShake(true);
    window.setTimeout(() => setShake(false), 280);
  }, []);

  const wpm = seconds > 1 ? Math.round((totalCharsTyped / 5 / seconds) * 60) : 0;
  const totalAttempts = Math.max(1, totalCharsTyped + misses);
  const accuracy = Math.max(0, Math.min(100, Math.round((totalCharsTyped / totalAttempts) * 100)));

  const finishRun = useCallback(() => {
    if (!access.allowed) return;
    playTone("win", muted);
    const acc = Math.max(0, Math.round(((baseQuestions.length - reviewedNames.length) / baseQuestions.length) * 100));
    const reward = awardRunRewards({
      unit,
      tier,
      mode: urlMode,
      rawRunXp: earnedXp,
      accuracy: acc,
      wpm,
      zeroMisses: reviewedNames.length === 0,
      completion:
        urlMode === "find"
          ? { findDone: true }
          : urlMode === "test"
            ? { testDone: true }
            : { typeDone: true, testDone: round === 3 },
    });
    setEarnedXp(reward.xpEarned);
    setTotalXp(reward.newTotalXp);
    setUnlockedBadges(reward.newlyUnlockedBadges);
    if (reward.newlyUnlockedBadges.length > 0) {
      if (!muted) playTrophyFanfare();
      const featured = MEDANAT_BADGES.find((b) => b.id === reward.newlyUnlockedBadges[0]) || null;
      if (featured) setActiveTrophy(featured);
    }
    setRankedUpTo(
      reward.rankAfter.level > reward.rankBefore.level
        ? `Level ${reward.rankAfter.level} · ${reward.rankAfter.title}`
        : null
    );
    setShowRewardBurst(true);
    if (urlMode === "find") {
      saveTierProgress(unit.id, tier, { findDone: true, bestAccuracy: acc });
      if (isSignedIn) syncProgressToCloud(unit.id, tier, { findDone: true, bestAccuracy: acc }, reward.xpEarned);
    } else if (urlMode === "test") {
      saveTierProgress(unit.id, tier, { testDone: true, bestWpm: wpm, bestAccuracy: acc, bestTimeSec: seconds });
      if (isSignedIn) syncProgressToCloud(unit.id, tier, { testDone: true, bestWpm: wpm, bestAccuracy: acc, bestTimeSec: seconds }, reward.xpEarned);
    } else {
      saveTierProgress(unit.id, tier, { typeDone: true, testDone: round === 3, bestWpm: wpm, bestAccuracy: acc, bestTimeSec: seconds });
      if (isSignedIn) syncProgressToCloud(unit.id, tier, { learnDone: true, testDone: round === 3, bestWpm: wpm, bestAccuracy: acc, bestTimeSec: seconds }, reward.xpEarned);
    }
    setPhase("summary");
  }, [baseQuestions.length, earnedXp, isSignedIn, muted, reviewedNames.length, round, seconds, tier, unit, urlMode, wpm]);

  const advanceQuestion = useCallback(
    (currentQueueLen: number) => {
      setRequeueBanner("");
      if (index + 1 >= currentQueueLen) {
        setStatus("playing");
        if (urlMode === "type" && round < 3) {
          playTone("win", muted);
          setPhase("interstitial");
        } else {
          finishRun();
        }
        return;
      }
      setIndex((i) => i + 1);
      setAnswer("");
      setStatus("playing");
      setWrongPick(null);
      setFindFeedback("");
      setHintRevealed(false);
    },
    [finishRun, index, muted, round, urlMode],
  );

  const startNextRound = useCallback(() => {
    const nextR = (round + 1) as 2 | 3;
    setRound(nextR);
    setQueue(nextR === 3 ? [...baseQuestions].reverse() : baseQuestions);
    setRetriedTargets([]);
    setIndex(0);
    setAnswer("");
    setStatus("playing");
    setRequeueBanner("");
    setHintRevealed(false);
    setPhase("play");
  }, [baseQuestions, round]);

  const validateTyping = useCallback(
    (value: string) => {
      if (!access.allowed || status !== "playing" || urlMode === "find") return;
      const norm = compact(value);
      const accepted = [question.answer, ...question.aliases].map(compact);
      if (accepted.includes(norm)) {
        setAnswer(question.answer);
        setStatus("correct");
        setEarnedXp((xp) => xp + (round === 3 ? 50 : round === 2 ? 35 : 25));
        playTone("correct", muted);
        window.setTimeout(() => advanceQuestion(queue.length), 560);
        return;
      }
      const couldMatch = accepted.some((cand) => cand.startsWith(norm));
      if (norm && !couldMatch) {
        playTone("wrong", muted);
        triggerShake();
        setMisses((m) => m + 1);
        setReviewedNames((prev) => (prev.includes(question.answer) ? prev : [...prev, question.answer]));
      } else if (norm) {
        setTotalCharsTyped((c) => c + 1);
        playTone("key", muted, norm.length);
      }
    },
    [advanceQuestion, muted, question.aliases, question.answer, queue.length, round, status, triggerShake, urlMode],
  );

  const revealAndRequeue = useCallback(() => {
    if (status !== "playing") return;
    playTone("wrong", muted);
    setMisses((m) => m + 1);
    setReviewedNames((prev) => (prev.includes(question.answer) ? prev : [...prev, question.answer]));
    if (!retriedTargets.includes(question.target)) {
      setRetriedTargets((prev) => [...prev, question.target]);
      setQueue((prev) => [...prev, question]);
      setRequeueBanner(`So close — ${question.answer} will come back for retry.`);
    }
    setAnswer(question.answer);
    setWrongPick(null);
    setFindFeedback(`Highlighted: ${question.answer} (requeued for retry).`);
    setStatus("revealed");
  }, [muted, question, retriedTargets, status]);

  const giveHint = useCallback(() => {
    if (status !== "playing") return;
    setHintRevealed(true);
    if (urlMode === "find") {
      setFindFeedback(`Hint: look for the gold-highlighted ${question.answer} (${question.clue})`);
      playTone("key", muted, 4);
      return;
    }
    const targetAlnum = compact(question.answer);
    const currAlnum = compact(answer);
    const nextLen = currAlnum.length < targetAlnum.length ? Math.min(targetAlnum.length, currAlnum.length === 0 ? 2 : currAlnum.length + 1) : targetAlnum.length;
    const hinted = fitToAnswer(targetAlnum.slice(0, nextLen), question.answer, question.aliases);
    setAnswer(hinted);
    validateTyping(hinted);
    inputRef.current?.focus();
  }, [answer, muted, question, status, urlMode, validateTyping]);

  const typeKey = (letter: string) => {
    if (phase !== "play" || status !== "playing" || urlMode === "find") return;
    flashKey(letter);
    const next = fitToAnswer(answer + letter.toLowerCase(), question.answer, question.aliases);
    setAnswer(next);
    validateTyping(next);
    inputRef.current?.focus();
  };

  const deleteLastChar = () => {
    if (phase !== "play" || status !== "playing" || urlMode === "find") return;
    const alnum = compact(answer).slice(0, -1);
    setAnswer(fitToAnswer(alnum, question.answer, question.aliases));
    inputRef.current?.focus();
  };

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if (phase === "lesson") {
        if (e.key === "Enter") {
          e.preventDefault();
          if (lessonStep < 6) setLessonStep((s) => (s + 1) as 1 | 2 | 3 | 4 | 5 | 6);
          else setPhase("play");
        } else if (lessonStep === 6 && (e.key === "1" || e.key === "2") && unit.storyHook) {
          const idx = e.key === "1" ? 0 : 1;
          setCheckPicked(idx);
          playTone(idx === unit.storyHook.correctIndex ? "correct" : "wrong", muted);
        }
      } else if (phase === "interstitial" && e.key === "Enter") {
        e.preventDefault();
        startNextRound();
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [lessonStep, muted, phase, startNextRound, unit.storyHook]);

  const step4Target = unit.id === "skull" ? "Mandible" : (baseQuestions[baseQuestions.length - 1]?.target ?? "");
  const step4Label = unit.id === "skull" ? "mandible" : (baseQuestions[baseQuestions.length - 1]?.answer ?? "structure");
  const step6Target = unit.id === "skull" ? "Maxilla" : (baseQuestions[0]?.target ?? "");

  const handleLessonPick = (meshName: string) => {
    if (lessonStep !== 4) return;
    const isTarget = doesMeshMatchTarget(meshName, step4Target, unit.id);
    if (isTarget) {
      playTone("correct", muted);
      setLessonTarget(step4Target);
      setFoundMoveBone(true);
    } else {
      playTone("wrong", muted);
    }
  };

  const handleFindPick = (meshName: string, readable: string) => {
    if (urlMode !== "find" || status !== "playing") return;
    const matchedTarget = findTargetForMesh(meshName, unit.id, queue.map((q) => q.target));
    const isTarget = matchedTarget === question.target || doesMeshMatchTarget(meshName, question.target, unit.id);
    if (isTarget) {
      setStatus("correct");
      setWrongPick(null);
      setEarnedXp((xp) => xp + 40);
      playTone("correct", muted);
      setFindFeedback(`Correct — ${question.answer}`);
      window.setTimeout(() => advanceQuestion(queue.length), 680);
    } else {
      playTone("wrong", muted);
      triggerShake();
      setMisses((m) => m + 1);
      setReviewedNames((prev) => (prev.includes(question.answer) ? prev : [...prev, question.answer]));
      setWrongPick(readable);
      setFindFeedback(`That was ${readable}. Try again or tap Hint!`);
      window.setTimeout(() => setWrongPick(null), 700);
    }
  };

  const topbar = (
    <header className="sa-topbar" onClick={(e) => e.stopPropagation()}>
      <div className="sa-topbar-left">
        <nav className="sa-seg-nav" aria-label="Mode">
          <Link to="/medanat/app">Body</Link>
          <span style={{ display: "inline-block" }}>
            <Link className={phase !== "summary" ? "active" : ""} to={`/medanat/play/${unit.id}/type?tier=${tier}`}>Play</Link>
          </span>
          <Link to={unit.explorePath}>Explore</Link>
        </nav>
        {unit.tiers && (
          <nav className="sa-seg-nav" aria-label="Difficulty tier">
            {(["easy", "medium", "hard"] as DifficultyTier[]).map((t) => {
              const tp = getTierProgress(loadProgress(), unit.id, t);
              const doneCount = Number(Boolean(tp.typeDone)) + Number(Boolean(tp.findDone)) + Number(Boolean(tp.testDone));
              return (
                <Link
                  key={t}
                  to={`/medanat/play/${unit.id}/${urlMode === "test" ? "recall" : urlMode}?tier=${t}`}
                  className={tier === t ? "active" : ""}
                  style={{ textTransform: "capitalize" }}
                >
                  {t}{doneCount === 3 ? " ★" : ""}
                </Link>
              );
            })}
          </nav>
        )}
        <nav className="sa-seg-nav" aria-label="Learning step">
          <Link className={urlMode === "type" ? "active" : ""} to={`/medanat/play/${unit.id}/type?tier=${tier}`}>Learn it</Link>
          <Link className={urlMode === "find" ? "active" : ""} to={`/medanat/play/${unit.id}/find?tier=${tier}`}>Find it</Link>
          <Link className={urlMode === "test" ? "active" : ""} to={`/medanat/play/${unit.id}/recall?tier=${tier}`}>Test it</Link>
        </nav>
        {unit.storyHook && (
          <button className="sa-top-btn" onClick={() => { setLessonStep(1); setPhase("lesson"); }}>
            Lesson
          </button>
        )}
        <Link className="sa-top-btn" to={`/medanat/play/${unit.id}/type?tier=${tier}`}>
          <Flame className="w-3.5 h-3.5 text-amber-400" /> Daily
        </Link>
      </div>
      <div className="sa-topbar-right">
        <span className="sa-xp-pill">+{earnedXp} XP</span>
        <button
          className="sa-top-btn"
          onClick={toggleTheme}
          aria-label="Toggle studio theme"
          title={theme === "dark" ? "Switch to light museum theme" : "Switch to dark studio theme"}
        >
          {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>
        <button
          className="sa-top-btn"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? "Sound off" : "Sound on"}
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          {muted ? "SOUND OFF" : "SOUND ON"}
        </button>
      </div>
    </header>
  );

  // Hard security gate: never mount interactive 3D quiz, clues, or keyboard behind paywall/auth modal
  if (!access.allowed) {
    return (
      <main className={`sa-page ${theme === "dark" ? "dark" : ""}`}>
        <SEOHead title={`${unit.title} — MedAnat`} description={`Locked ${unit.title} 3D anatomy module.`} canonical={`/medanat/play/${unit.id}/${urlMode}`} noIndex />
        {topbar}
        {initialized ? (
          <>
            <MedAnatAuthModal
              open={authModalOpen || access.reason === "signin"}
              onClose={() => {
                setAuthModalOpen(false);
                window.location.assign("/medanat/app");
              }}
              title={access.reason === "signin" ? access.title : undefined}
              subtitle={access.reason === "signin" ? access.subtitle : undefined}
            />
            <MedAnatPaywallModal
              open={access.reason === "pro" && !authModalOpen}
              onClose={() => window.location.assign("/medanat/app")}
              onRequireAuth={() => setAuthModalOpen(true)}
              title={access.reason === "pro" ? access.title : undefined}
              subtitle={access.reason === "pro" ? access.subtitle : undefined}
            />
          </>
        ) : (
          <div style={{ display: "grid", placeItems: "center", minHeight: "60vh", color: "var(--sa-muted)", fontSize: 13 }}>
            Verifying access...
          </div>
        )}
      </main>
    );
  }

  // Unified SpeedAnatomy studio view for click-to-find mode across all textured & layered models
  if (urlMode === "find" && phase === "play") {
    return (
      <main className={`sa-page ${theme === "dark" ? "dark" : ""}`}>
        <SEOHead title={`${unit.title} · Find it — MedAnat`} description={`Find ${unit.title} structures in 3D.`} canonical={`/medanat/play/${unit.id}/find`} noIndex />
        {topbar}
        <div className="sa-view-caption">{unit.title} · click directly on the 3D specimen</div>
        <div className="sa-canvas-fullscreen">
          <CarouselQuizViewer
            modelUrl={unit.modelUrl}
            ghostSkeletonUrl={unit.ghostSkeletonUrl}
            unitId={unit.id}
            allowedTargets={allowedTargets}
            layout="explore"
            theme={theme}
            xrayMode={status === "correct" || status === "revealed" || hintRevealed ? "highlight" : "solid"}
            target={question.target}
            dissolving={status === "correct"}
            onPickMesh={handleFindPick}
          />
        </div>
        <section className={`sa-word-console ${shake ? "medanat-shake" : ""}`} style={{ bottom: 18 }}>
          <div className="sa-round-label">FIND IT · {index + 1} / {queue.length}</div>
          <div className="sa-word-display" style={{ fontSize: "clamp(26px, 3.6vw, 42px)" }}>
            <span className="typed" style={{ textTransform: "lowercase" }}>{question.answer}</span>
          </div>
          <div className="sa-word-clue" style={{ color: wrongPick ? "#ef4444" : status === "correct" ? "#16a34a" : undefined }}>
            {findFeedback || question.clue}
          </div>
          <div className="sa-word-actions">
            {status === "playing" ? (
              <>
                <button type="button" className="sa-key wide" onClick={giveHint}>Hint</button>
                <button type="button" className="sa-key wide" onClick={revealAndRequeue}>Show answer</button>
              </>
            ) : status === "revealed" ? (
              <button type="button" className="sa-cta-btn" onClick={() => advanceQuestion(queue.length)}>
                Next question →
              </button>
            ) : null}
          </div>
        </section>
        {(() => {
        const access = checkUnitAccess(unit.id, tier, urlMode, isSignedIn, isPro);
        return (
          <>
            <MedAnatAuthModal
              open={authModalOpen || (!access.allowed && access.reason === "signin")}
              onClose={() => {
                setAuthModalOpen(false);
                if (!access.allowed && access.reason === "signin") {
                  window.location.assign("/medanat/app");
                }
              }}
              title={!access.allowed && access.reason === "signin" ? access.title : undefined}
              subtitle={!access.allowed && access.reason === "signin" ? access.subtitle : undefined}
            />
            <MedAnatPaywallModal
              open={!access.allowed && access.reason === "pro" && !authModalOpen}
              onClose={() => window.location.assign("/medanat/app")}
              onRequireAuth={() => setAuthModalOpen(true)}
              title={!access.allowed && access.reason === "pro" ? access.title : undefined}
              subtitle={!access.allowed && access.reason === "pro" ? access.subtitle : undefined}
            />
            <MedAnatTrophyModal
              badge={activeTrophy}
              unlocked={true}
              unlockedCount={MEDANAT_BADGES.filter((b) => unlockedBadges.includes(b.id)).length || 1}
              onClose={() => setActiveTrophy(null)}
            />
          </>
        );
      })()}
    </main>
    );
  }

  const overallProgressPct =
    phase === "play"
      ? Math.round((((round - 1) * queue.length + index) / Math.max(1, 3 * queue.length)) * 100)
      : phase === "summary"
        ? 100
        : 0;

  return (
    <main className={`sa-page ${theme === "dark" ? "dark" : ""}`} onClick={() => phase === "play" && inputRef.current?.focus()}>
      <SEOHead
        title={`${unit.title} — 3D Anatomy Quiz | MedAnat`}
        description={`Practise identifying ${unit.title} structures in interactive 3D.`}
        canonical={`/medanat/play/${unit.id}/type`}
        isInternational
        skipDefaultKeywords
        noIndex
      />
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          height: 2,
          width: `${overallProgressPct}%`,
          background: "linear-gradient(90deg, #eab308, #f97316)",
          zIndex: 60,
          transition: "width 0.35s ease",
        }}
      />
      {topbar}

      {phase === "lesson" && unit.storyHook && (
        <>
          <div className="sa-view-caption">{unit.title} · {getAngleLabel(lessonTarget, 1)}</div>
          <div className="sa-canvas-fullscreen">
            <CarouselQuizViewer
              key={`${unit.id}-${tier}-${urlMode}`}
              modelUrl={unit.modelUrl}
              ghostSkeletonUrl={unit.ghostSkeletonUrl}
              unitId={unit.id}
              allowedTargets={allowedTargets}
              layout="lesson"
              theme={theme}
              xrayMode={lessonStep <= 2 ? "ghost" : lessonStep === 3 || (lessonStep === 4 && !foundMoveBone) ? "solid" : "highlight"}
              target={lessonStep === 4 && foundMoveBone ? step4Target : lessonStep === 6 ? step6Target : lessonTarget}
              preloadUrl={nextUnit.modelUrl}
              onPickMesh={handleLessonPick}
            />
          </div>

          <div className="sa-lesson-copy">
              <span className="sa-lesson-kicker">
                Level {unit.level} · lesson <strong>{lessonStep}/6</strong> · {lessonStep === 1 ? "start here" : lessonStep === 6 ? "one check" : "interactive"}
              </span>

              {lessonStep === 1 && (
                <>
                  <p className="sa-lesson-lead">{unit.storyHook.lead}</p>
                  <p className="sa-lesson-sub">{unit.storyHook.subtext}</p>
                  <button className="sa-cta-btn" onClick={() => setLessonStep(2)}>Find them <kbd>enter</kbd></button>
                </>
              )}

              {lessonStep === 2 && (
                <>
                  <p className="sa-lesson-lead">Orient yourself first, then inspect the full 3D layer.</p>
                  <p className="sa-lesson-sub">Switch to solid view so you can see every {unit.system === "Skeletal" ? "suture and landmark" : "structure and anatomical relationship"} clearly.</p>
                  <button className="sa-cta-btn" onClick={() => setLessonStep(3)}>Let me see all <kbd>enter</kbd></button>
                </>
              )}

              {lessonStep === 3 && (
                <>
                  <p className="sa-lesson-lead">Each {unit.system === "Skeletal" ? "bone" : "structure"} has a distinct shape, boundary, and clinical landmark.</p>
                  <p className="sa-lesson-sub">Next, identify a key landmark directly on the 3D anatomy.</p>
                  <button className="sa-cta-btn" onClick={() => setLessonStep(4)}>Next <kbd>enter</kbd></button>
                </>
              )}

              {lessonStep === 4 && (
                <>
                  <p className="sa-lesson-lead">
                    {foundMoveBone
                      ? `That's it: ${step4Label} — ${baseQuestions.find((q) => q.target === step4Target)?.clue ?? "highlighted right on the 3D model."}`
                      : unit.id === "skull"
                        ? "Open and close your mouth. On the 3D model, click the moving bone (or tap Show me)."
                        : `On the 3D model, click the ${step4Label} (or tap Show me).`}
                  </p>
                  {!foundMoveBone ? (
                    <button className="sa-cta-btn" onClick={() => { playTone("correct", muted); setLessonTarget(step4Target); setFoundMoveBone(true); }}>
                      Show me
                    </button>
                  ) : (
                    <button className="sa-cta-btn" onClick={() => setLessonStep(5)}>Next <kbd>enter</kbd></button>
                  )}
                </>
              )}

              {lessonStep === 5 && (
                <>
                  <p className="sa-lesson-lead">Two groups: {unit.id === "skull" ? "the braincase, then the face." : "tap any landmark."} Each name says where it is</p>
                  {unit.id === "skull" ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <div>
                        <span style={{ display: "block", fontSize: 10.5, color: "#71717a", fontWeight: 700, marginBottom: 6 }}>Braincase</span>
                        <div className="sa-group-grid">
                          {[
                            { target: "Frontal_Bone", label: "frontal", sub: "forehead" },
                            { target: "Parietal_Bone", label: "parietal", sub: "top & sides" },
                            { target: "Temporal_Bone", label: "temporal", sub: "temple / ear" },
                            { target: "Occipital_Bone", label: "occipital", sub: "back base" },
                          ].map((b) => (
                            <button
                              key={b.target}
                              className={`sa-chip ${lessonTarget === b.target ? "active" : ""}`}
                              onClick={() => { playTone("key", muted, 3); setLessonTarget(b.target); }}
                            >
                              <strong>{b.label}</strong>
                              <span>{b.sub}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span style={{ display: "block", fontSize: 10.5, color: "#71717a", fontWeight: 700, marginBottom: 6 }}>Face</span>
                        <div className="sa-group-grid">
                          {[
                            { target: "Nasal_Bone", label: "nasal", sub: "nose bridge" },
                            { target: "Zygomatic_Bone", label: "zygomatic", sub: "cheekbone" },
                            { target: "Maxilla", label: "maxilla", sub: "upper jaw" },
                            { target: "Mandible", label: "mandible", sub: "lower jaw" },
                          ].map((b) => (
                            <button
                              key={b.target}
                              className={`sa-chip ${lessonTarget === b.target ? "active" : ""}`}
                              onClick={() => { playTone("key", muted, 3); setLessonTarget(b.target); }}
                            >
                              <strong>{b.label}</strong>
                              <span>{b.sub}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="sa-group-grid">
                      {baseQuestions.slice(0, 8).map((q) => (
                        <button
                          key={q.target}
                          className={`sa-chip ${lessonTarget === q.target ? "active" : ""}`}
                          onClick={() => { playTone("key", muted, 3); setLessonTarget(q.target); }}
                        >
                          <strong>{q.answer.replace(/ bone$/, "")}</strong>
                          <span>{q.clue.slice(0, 26)}...</span>
                        </button>
                      ))}
                    </div>
                  )}
                  <button className="sa-cta-btn" onClick={() => setLessonStep(6)}>One check first <kbd>enter</kbd></button>
                </>
              )}

              {lessonStep === 6 && (
                <>
                  <p className="sa-lesson-lead">{unit.storyHook.checkQuestion}</p>
                  <div style={{ display: "flex", gap: 10 }}>
                    {unit.storyHook.options.map((opt, idx) => {
                      const picked = checkPicked === idx;
                      const isRight = idx === unit.storyHook?.correctIndex;
                      return (
                        <button
                          key={opt}
                          className={`sa-chip ${picked ? "active" : ""}`}
                          style={{ flex: 1, padding: "12px 14px", borderColor: picked ? (isRight ? "#22c55e" : "#ef4444") : undefined }}
                          onClick={() => { setCheckPicked(idx); playTone(isRight ? "correct" : "wrong", muted); }}
                        >
                          <strong style={{ textTransform: "none", fontSize: 14 }}>{opt}</strong>
                        </button>
                      );
                    })}
                  </div>
                  {checkPicked !== null && <p className="sa-lesson-sub" style={{ color: theme === "dark" ? "#fde68a" : "#92400e" }}>{unit.storyHook.explanation}</p>}
                  <button className="sa-cta-btn" onClick={() => setPhase("play")}>Play Round 1 <kbd>enter</kbd></button>
                </>
              )}
          </div>
        </>
      )}

      {(phase === "play" || phase === "interstitial") && (
        <section className="sa-play-wrap">
          <div className="sa-view-caption">
            {unit.title} · {getAngleLabel(question.target, round)}
          </div>

          <aside className="sa-stats-col" aria-label="Live stats">
            <div className="sa-stat-item"><strong>{wpm}</strong><span>wpm</span></div>
            <div className="sa-stat-item"><strong>{accuracy}</strong><span>%</span></div>
            <div className="sa-stat-item"><strong>{index}</strong><span>/{queue.length}</span></div>
          </aside>

          <div className="sa-canvas-fullscreen">
            <CarouselQuizViewer
              key={`${unit.id}-${tier}-${urlMode}`}
              modelUrl={unit.modelUrl}
              ghostSkeletonUrl={unit.ghostSkeletonUrl}
              unitId={unit.id}
              allowedTargets={allowedTargets}
              layout="carousel"
              theme={theme}
              xrayMode="highlight"
              target={question.target}
              prevTarget={prevQuestion?.target ?? null}
              nextTarget={nextQuestion?.target ?? null}
              round={round}
              dissolving={phase === "play" && status === "correct"}
              preloadUrl={nextUnit.modelUrl}
            />
          </div>

          {phase === "interstitial" ? (
            <div className="sa-word-console">
              <div className="sa-round-label">Round {round} complete · {queue.length} / {queue.length}</div>
              <p style={{ fontSize: 16, color: "var(--sa-text)", margin: "4px 0 8px", textAlign: "center" }}>
                {round === 1
                  ? `All ${baseQuestions.length} discovered. Next, the names go away — you get a first letter and a clue.`
                  : `All ${baseQuestions.length} cleared. Last round: from memory, and the model turns to its other side.`}
              </p>
              <button className="sa-cta-btn" onClick={startNextRound}>
                Start round {round + 1} <kbd>enter</kbd>
              </button>
            </div>
          ) : (
            <div className={`sa-word-console ${shake ? "medanat-shake" : ""}`}>
              <div className="sa-round-label">
                Round {round} · {round === 1 ? "type it" : round === 2 ? "first letter" : "from memory"} · {index + 1} / {queue.length}
              </div>

              <input
                ref={inputRef}
                className="medanat-hidden-answer"
                aria-label="Type the highlighted structure name"
                value={answer}
                onChange={(e) => {
                  const raw = e.target.value;
                  const last = raw.slice(-1);
                  if (last) flashKey(last);
                  const fitted = fitToAnswer(raw, question.answer, question.aliases);
                  setAnswer(fitted);
                  validateTyping(fitted);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Tab") { e.preventDefault(); revealAndRequeue(); }
                  if (e.key === "Enter" && status === "revealed") advanceQuestion(queue.length);
                }}
                autoComplete="off"
                spellCheck={false}
              />

              {(() => {
                const displayTemplate = pickTemplate(compact(answer), question.answer, question.aliases);
                const chars = normalize(displayTemplate).split("");
                return (
                  <div className="sa-word-display" aria-hidden="true">
                    {chars.map((ch, idx) => {
                      if (ch === " ") return <span key={idx} style={{ width: 12 }} />;
                      const typedChar = answer[idx];
                      if (typedChar) {
                        return <span key={idx} className="typed">{typedChar}</span>;
                      }
                      if (idx === answer.length) {
                        return (
                          <span key={idx} style={{ display: "inline-flex", alignItems: "center" }}>
                            <i className="caret" />
                            {round === 1 ? (
                              <span className="ghost">{ch}</span>
                            ) : round === 2 && (idx === 0 || chars[idx - 1] === " ") ? (
                              <span className="ghost">{ch}</span>
                            ) : round === 2 ? (
                              <span className="ghost">_</span>
                            ) : null}
                          </span>
                        );
                      }
                      if (round === 1) return <span key={idx} className="ghost">{ch}</span>;
                      if (round === 2) {
                        const isFirst = idx === 0 || chars[idx - 1] === " ";
                        return <span key={idx} className="ghost">{isFirst ? ch : "_"}</span>;
                      }
                      return null;
                    })}
                  </div>
                );
              })()}

              <div className="sa-word-clue">
                {requeueBanner ? (
                  <span style={{ color: "#fbbf24" }}>{requeueBanner}</span>
                ) : round === 3 && !hintRevealed ? (
                  `name the highlighted ${unit.system === "Skeletal" ? "bone" : "structure"} from memory`
                ) : (
                  question.clue
                )}
              </div>

              <div className="sa-word-actions">
                {status === "playing" ? (
                  <>
                    <button type="button" className="sa-key wide" onClick={giveHint}>Hint</button>
                    <button type="button" className="sa-key wide" onClick={revealAndRequeue}>Show answer</button>
                  </>
                ) : status === "revealed" ? (
                  <button type="button" className="sa-cta-btn" onClick={() => advanceQuestion(queue.length)}>
                    Next question →
                  </button>
                ) : null}
              </div>

              <div className="sa-keyboard" aria-label="On-screen keyboard">
                {/\d/.test(`${question.answer} ${question.aliases.join(" ")}`) && (
                  <div className="sa-kb-row">
                    {KB_NUM_ROW.map((k) => (
                      <button key={k} className={`sa-key ${activeKey === k ? "active" : ""}`} onClick={() => typeKey(k)}>{k}</button>
                    ))}
                  </div>
                )}
                <div className="sa-kb-row">
                  <button className="sa-key wide" onClick={revealAndRequeue}>tab</button>
                  {KB_ROWS[0].map((k) => (
                    <button key={k} className={`sa-key ${activeKey === k ? "active" : ""}`} onClick={() => typeKey(k)}>{k.toLowerCase()}</button>
                  ))}
                  <button className="sa-key wide" onClick={deleteLastChar}>del</button>
                </div>
                <div className="sa-kb-row">
                  {KB_ROWS[1].map((k) => (
                    <button key={k} className={`sa-key ${activeKey === k ? "active" : ""}`} onClick={() => typeKey(k)}>{k.toLowerCase()}</button>
                  ))}
                  <button
                    className="sa-key wide"
                    onClick={() => (status === "revealed" ? advanceQuestion(queue.length) : revealAndRequeue())}
                  >
                    enter
                  </button>
                </div>
                <div className="sa-kb-row">
                  {KB_ROWS[2].map((k) => (
                    <button key={k} className={`sa-key ${activeKey === k ? "active" : ""}`} onClick={() => typeKey(k)}>{k.toLowerCase()}</button>
                  ))}
                </div>
                <div className="sa-kb-row">
                  <button className={`sa-key space ${activeKey === " " ? "active" : ""}`} onClick={() => typeKey(" ")} aria-label="Space" />
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {phase === "viva" && unit.vivaQuestions && unit.vivaQuestions[vivaIndex] && (
        <section className="sa-summary-shell" style={{ maxWidth: 620, marginTop: "8vh" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span className="sa-lesson-kicker">
              Stage 4 · Clinical &amp; Movement Viva <strong>{vivaIndex + 1}/{unit.vivaQuestions.length}</strong>
            </span>
            <button className="sa-top-btn" onClick={finishRun}>Skip →</button>
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.35, color: "var(--sa-text)", margin: 0 }}>
            {unit.vivaQuestions[vivaIndex].prompt}
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {unit.vivaQuestions[vivaIndex].options.map((opt, idx) => {
              const picked = vivaPicked === idx;
              const isRight = idx === unit.vivaQuestions![vivaIndex].correctIndex;
              return (
                <button
                  key={opt}
                  className={`sa-chip ${picked ? "active" : ""}`}
                  style={{
                    padding: "14px 16px",
                    borderColor: picked ? (isRight ? "#22c55e" : "#ef4444") : vivaPicked !== null && isRight ? "#22c55e" : undefined,
                  }}
                  onClick={() => {
                    if (vivaPicked !== null) return;
                    setVivaPicked(idx);
                    if (isRight) {
                      setEarnedXp((xp) => xp + 75);
                      playTone("correct", muted);
                    } else {
                      playTone("wrong", muted);
                    }
                  }}
                >
                  <strong style={{ textTransform: "none", fontSize: 14 }}>{opt}</strong>
                </button>
              );
            })}
          </div>
          {vivaPicked !== null && (
            <>
              <p className="sa-lesson-sub" style={{ color: theme === "dark" ? "#fde68a" : "#92400e" }}>{unit.vivaQuestions[vivaIndex].rationale}</p>
              <button
                className="sa-cta-btn"
                onClick={() => {
                  if (vivaIndex + 1 < unit.vivaQuestions!.length) {
                    setVivaIndex((v) => v + 1);
                    setVivaPicked(null);
                  } else {
                    finishRun();
                  }
                }}
              >
                {vivaIndex + 1 < unit.vivaQuestions.length ? "Next question" : "View clinical summary"} →
              </button>
            </>
          )}
        </section>
      )}

      {phase === "summary" && (
        <section className="sa-summary-shell">
          <div className="sa-summary-hero">
            <span style={{ fontSize: 12, color: "#71717a", fontWeight: 600 }}>
              {unit.system} Category · {unit.title} Chapter · {tier.toUpperCase()} Level · Lv.{getRankFromXP(totalXp).level} {getRankFromXP(totalXp).title}
            </span>
            <h1>You can now name all {baseQuestions.length} {unit.title.toLowerCase()} structures from front, side, and memory.</h1>
            <div className="sa-summary-metrics">
              <div className="sa-summary-metric"><strong>{accuracy}%</strong><span>accuracy</span></div>
              <div className="sa-summary-metric"><strong>{wpm}</strong><span>wpm</span></div>
              <div className="sa-summary-metric ma-xp-pop"><strong>+{earnedXp}</strong><span>XP earned</span></div>
              <div className="ma-star-burst">
                {[1, 2, 3].map((s, idx) => (
                  <span key={s} className="ma-star-pop" style={{ animationDelay: `${idx * 120}ms` }}>
                    <Star className="w-6 h-6" fill={s <= (accuracy >= 95 ? 3 : accuracy >= 70 ? 2 : 1) ? "#fbbf24" : "transparent"} stroke="#fbbf24" />
                  </span>
                ))}
              </div>
            </div>

            {rankedUpTo && (
              <div className="ma-celebrate-banner ma-rankup-banner">
                ✨ <strong>Rank Up!</strong> You reached <strong>{rankedUpTo}</strong>
              </div>
            )}

            {unlockedBadges.length > 0 && (
              <div className="ma-badge-unlock-grid">
                {unlockedBadges.map((bid) => {
                  const b = MEDANAT_BADGES.find((item) => item.id === bid);
                  if (!b) return null;
                  return (
                    <button
                      type="button"
                      key={b.id}
                      onClick={() => setActiveTrophy(b)}
                      className="ma-badge-unlock-card"
                      style={{ textAlign: "left", cursor: "pointer" }}
                    >
                      <BadgeMedallion badge={b} unlocked={true} size={50} />
                      <div>
                        <span className="ma-unlock-kicker">NEW BADGE UNLOCKED · WITNESS IN 3D</span>
                        <strong>{b.label}</strong>
                        <small>{b.desc}</small>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h2 style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em", color: "#71717a", marginBottom: 10 }}>What you named</h2>
            <div className="sa-named-grid">
              {baseQuestions.map((q) => {
                const missed = reviewedNames.includes(q.answer);
                return (
                  <div key={q.target} className="sa-named-card">
                    <strong>{q.answer}</strong>
                    <p>{q.clue}</p>
                    <small style={{ color: missed ? "#fbbf24" : "#4ade80" }}>{missed ? "Reviewed · ↻" : "1st try · ✓"}</small>
                  </div>
                );
              })}
            </div>
          </div>

          {unit.clinicalPearls && unit.clinicalPearls.length > 0 && (
            <div>
              <h2 style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em", color: "#71717a", marginBottom: 10 }}>Clinical angle</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {unit.clinicalPearls.map((p) => (
                  <div key={p.title} className="sa-named-card">
                    <strong>{p.title}</strong>
                    <p style={{ margin: 0 }}>{p.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(() => {
            const nextTarget = getNextStepTarget(unit, tier, urlMode);
            const tierProg = getTierProgress(loadProgress(), unit.id, tier);
            return (
              <>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span className="sa-xp-pill" style={{ background: tierProg.typeDone ? "rgba(34,197,94,0.16)" : undefined, color: tierProg.typeDone ? "#4ade80" : undefined, borderColor: tierProg.typeDone ? "rgba(34,197,94,0.3)" : undefined }}>
                    {tierProg.typeDone ? "✓ " : "○ "}Learn it
                  </span>
                  <span className="sa-xp-pill" style={{ background: tierProg.findDone ? "rgba(34,197,94,0.16)" : undefined, color: tierProg.findDone ? "#4ade80" : undefined, borderColor: tierProg.findDone ? "rgba(34,197,94,0.3)" : undefined }}>
                    {tierProg.findDone ? "✓ " : "○ "}Find it
                  </span>
                  <span className="sa-xp-pill" style={{ background: tierProg.testDone ? "rgba(34,197,94,0.16)" : undefined, color: tierProg.testDone ? "#4ade80" : undefined, borderColor: tierProg.testDone ? "rgba(34,197,94,0.3)" : undefined }}>
                    {tierProg.testDone ? "✓ " : "○ "}Test it
                  </span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                  <Link className="sa-cta-btn" style={{ textDecoration: "none" }} to={nextTarget.to}>
                    {nextTarget.label} →
                  </Link>
                  <button
                    className="sa-chip"
                    style={{ padding: "10px 16px" }}
                    onClick={() => {
                      setRound(urlMode === "test" ? 3 : 1);
                      setQueue(baseQuestions);
                      setRetriedTargets([]);
                      setIndex(0);
                      setAnswer("");
                      setSeconds(0);
                      setTotalCharsTyped(0);
                      setMisses(0);
                      setReviewedNames([]);
                      setStatus("playing");
                      setRequeueBanner("");
                      setWrongPick(null);
                      setFindFeedback("");
                      setHintRevealed(false);
                      setPhase("play");
                    }}
                  >
                    Play again
                  </button>
                  <Link className="sa-chip" style={{ padding: "10px 16px", textDecoration: "none" }} to="/medanat/app">
                    Body map
                  </Link>
                </div>
              </>
            );
          })()}
        </section>
      )}
      {showRewardBurst && (
        <div className="ma-reward-overlay" role="dialog" aria-modal="true" aria-label="Lesson complete">
          <div className="ma-reward-minimal">
            {rewardStage === "xp" ? <div className="ma-reward-number-scene">
            <div className="ma-reward-digits" aria-label={`${earnedXp} XP earned`}>
              {Array.from(`+${earnedXp}`).map((character, index) => (
                <span className={`ma-reward-glyph ma-reward-glyph-${index % 3}`} key={index} style={{ animationDelay: `${index * 140}ms` }} aria-hidden="true">{character}</span>
              ))}
            </div>
            <div className="ma-reward-letters" aria-hidden="true"><span>X</span><span>P</span></div>
            </div> : <div className="ma-reward-earned-stars" aria-label={`${accuracy >= 95 ? 3 : accuracy >= 70 ? 2 : 1} of 3 stars earned`}>
              {[1, 2, 3].map((star) => <span key={star} className={`ma-reward-star ${star <= (accuracy >= 95 ? 3 : accuracy >= 70 ? 2 : 1) ? "earned" : "empty"}`} style={{ animationDelay: `${(star - 1) * 180}ms` }} aria-hidden="true"><Star /></span>)}
            </div>}
            {rewardSettled && <button autoFocus type="button" className="ma-reward-continue ma-reward-delayed" onClick={() => { if (rewardStage === "xp") { setRewardSettled(false); setRewardStage("stars"); } else { setShowRewardBurst(false); setRewardStage("xp"); } }}>Continue</button>}
          </div>
        </div>
      )}
      {(() => {
        const access = checkUnitAccess(unit.id, tier, urlMode, isSignedIn, isPro);
        return (
          <>
            <MedAnatAuthModal
              open={authModalOpen || (!access.allowed && access.reason === "signin")}
              onClose={() => {
                setAuthModalOpen(false);
                if (!access.allowed && access.reason === "signin") {
                  window.location.assign("/medanat/app");
                }
              }}
              title={!access.allowed && access.reason === "signin" ? access.title : undefined}
              subtitle={!access.allowed && access.reason === "signin" ? access.subtitle : undefined}
            />
            <MedAnatPaywallModal
              open={!access.allowed && access.reason === "pro" && !authModalOpen}
              onClose={() => window.location.assign("/medanat/app")}
              onRequireAuth={() => setAuthModalOpen(true)}
              title={!access.allowed && access.reason === "pro" ? access.title : undefined}
              subtitle={!access.allowed && access.reason === "pro" ? access.subtitle : undefined}
            />
            <MedAnatTrophyModal
              badge={showRewardBurst ? null : activeTrophy}
              unlocked={true}
              unlockedCount={MEDANAT_BADGES.filter((b) => unlockedBadges.includes(b.id)).length || 1}
              onClose={() => setActiveTrophy(null)}
            />
          </>
        );
      })()}
    </main>
  );
}
