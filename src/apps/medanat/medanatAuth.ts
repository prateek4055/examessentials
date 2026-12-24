import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { getVerifiedXpCeiling, loadBadges, loadProgress, loadXP, saveBadges, setLocalXP, type DifficultyTier, type MedAnatProgressMap } from "./medanatCurriculum";
import { normalizeEarnedBadgeIds } from "./medanatBadges";

export type MedAnatPlan = "free" | "semester" | "lifetime";

export interface MedAnatProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  xp: number;
  badges: string[];
  plan: MedAnatPlan;
  plan_expires_at: string | null;
}

import { MEDANAT_BADGES, type MedAnatBadge } from "./medanatBadges";
export { MEDANAT_BADGES, normalizeEarnedBadgeIds, type MedAnatBadge };

export const MUSCLE_UNIT_IDS = new Set([
  "skull-muscles",
  "neck-pharynx-muscles",
  "spine-back-muscles",
  "thorax-muscles",
  "upper-limb-muscles",
  "lower-limb-muscles",
  "pelvic-floor-muscles",
  "muscular",
]);

export function detectCountryCode(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return "IN";
    if (tz.startsWith("America/Toronto") || tz.startsWith("America/Vancouver")) return "CA";
    if (tz.startsWith("America/Sao_Paulo")) return "BR";
    if (tz.startsWith("America/")) return "US";
    if (tz === "Europe/London") return "GB";
    if (tz === "Europe/Berlin") return "DE";
    if (tz === "Europe/Paris") return "FR";
    if (tz.startsWith("Australia/")) return "AU";
    if (tz === "Asia/Tokyo") return "JP";
    if (tz === "Asia/Singapore") return "SG";
    if (tz === "Asia/Dubai") return "AE";
    const lang = (navigator.language || "").split("-")[1]?.toUpperCase();
    return lang && lang.length === 2 ? lang : "US";
  } catch {
    return "US";
  }
}

export function isIndiaUser(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return tz === "Asia/Kolkata" || tz === "Asia/Calcutta";
  } catch {
    return false;
  }
}

export const MEDANAT_ADMIN_EMAILS = new Set(["prateekgoyal4055@gmail.com"]);
const NO_ADS_KEY = "medanat.noads.v1";

export function isMedAnatAdmin(email?: string | null): boolean {
  return MEDANAT_ADMIN_EMAILS.has((email || "").trim().toLowerCase());
}

export function setNoAdsFlag(enabled: boolean) {
  try {
    if (enabled) {
      window.localStorage.setItem(NO_ADS_KEY, "1");
      document.querySelectorAll("script[data-exam-adsense], ins.adsbygoogle").forEach((el) => el.remove());
    } else {
      window.localStorage.removeItem(NO_ADS_KEY);
    }
    window.dispatchEvent(new Event("medanat:noads-change"));
  } catch {
    // Ignore storage issues
  }
}

export function isPlanActive(profile: MedAnatProfile | null): boolean {
  if (!profile) return false;
  if (profile.plan === "lifetime") return true;
  if (profile.plan === "semester") {
    if (!profile.plan_expires_at) return false;
    return new Date(profile.plan_expires_at).getTime() > Date.now();
  }
  return false;
}

export interface AccessResult {
  allowed: boolean;
  reason?: "signin" | "pro";
  title?: string;
  subtitle?: string;
}

export function checkUnitAccess(
  unitId: string,
  tier: DifficultyTier,
  mode: "type" | "find" | "test" | "recall" | "lesson",
  isSignedIn: boolean,
  isPro: boolean
): AccessResult {
  if (isPro) return { allowed: true };

  // Medium, Hard, and Test it require MedAnat Pro
  if (tier === "medium" || tier === "hard" || mode === "test") {
    return {
      allowed: false,
      reason: "pro",
      title: mode === "test" ? "Unlock Test It Mode" : `Unlock ${tier === "medium" ? "Medium" : "Hard"} Tier`,
      subtitle: "Upgrade to MedAnat Pro to master all 52 3D units, Medium & Hard tiers, and from-memory Test mode.",
    };
  }

  // Easy levels of muscles require Sign In (free account)
  if (MUSCLE_UNIT_IDS.has(unitId) && !isSignedIn) {
    return {
      allowed: false,
      reason: "signin",
      title: "Sign in to unlock Easy Muscles",
      subtitle: "Create a free ExamEssentials account to unlock Easy Muscle layers and sync your XP, badges, and progress.",
    };
  }

  return { allowed: true };
}

// Lightweight global store so all MedAnat pages react to auth/profile updates
type Listener = () => void;
const listeners = new Set<Listener>();
let currentUser: User | null = null;
let currentProfile: MedAnatProfile | null = null;
let authInitialized = false;

function notify() {
  listeners.forEach((fn) => fn());
}

export function getAuthSnapshot() {
  return { user: currentUser, profile: currentProfile, initialized: authInitialized };
}

let profileRequest = 0;
export async function refreshMedAnatProfile(user: User | null): Promise<MedAnatProfile | null> {
  if (user?.id !== currentUser?.id) return null;
  const request = ++profileRequest;
  if (!user) {
    currentProfile = null;
    setNoAdsFlag(false);
    notify();
    return null;
  }
  const db = supabase;
  const admin = isMedAnatAdmin(user.email);
  const { data, error } = await db
    .from("medanat_profiles")
    .select("id, email, full_name, xp, badges, plan, plan_expires_at")
    .eq("id", user.id)
    .maybeSingle();

  if (request !== profileRequest) return null;
  if (error) {
    authInitialized = true;
    notify();
    return null;
  }
  const { data: cloudProgressRows } = await db
    .from("medanat_progress")
    .select("unit_id, tier, learn_done, find_done, test_done")
    .eq("user_id", user.id);
  if (request !== profileRequest) return null;
  const verifiedProgress: MedAnatProgressMap = loadProgress();
  (cloudProgressRows || []).forEach((row: { unit_id: string; tier: DifficultyTier; learn_done?: boolean; find_done?: boolean; test_done?: boolean }) => {
    const current = verifiedProgress[row.unit_id] ?? {};
    const existingTier = current.tiers?.[row.tier] ?? {};
    const mergedTier = {
      ...existingTier,
      typeDone: Boolean(existingTier.typeDone || row.learn_done),
      findDone: Boolean(existingTier.findDone || row.find_done),
      testDone: Boolean(existingTier.testDone || row.test_done),
    };
    mergedTier.stars = Number(mergedTier.typeDone) + Number(mergedTier.findDone) + Number(mergedTier.testDone);
    verifiedProgress[row.unit_id] = {
      ...current,
      tiers: { ...(current.tiers ?? {}), [row.tier]: mergedTier },
      typeDone: Boolean(current.typeDone || mergedTier.typeDone),
      findDone: Boolean(current.findDone || mergedTier.findDone),
      testDone: Boolean(current.testDone || mergedTier.testDone),
      stars: Number(Boolean(current.typeDone || mergedTier.typeDone)) + Number(Boolean(current.findDone || mergedTier.findDone)) + Number(Boolean(current.testDone || mergedTier.testDone)),
    };
  });
  const progressCheckSucceeded = Array.isArray(cloudProgressRows);
  const verifiedXpCeiling = progressCheckSucceeded || Object.keys(loadProgress()).length > 0
    ? getVerifiedXpCeiling(verifiedProgress)
    : Number.POSITIVE_INFINITY;

  const localXp = loadXP();
  const localBadges = loadBadges();

  if (data) {
    const cloudBadges = Array.isArray(data.badges) ? (data.badges as string[]) : [];
    const storedXp = Math.max(Number(data.xp || 0), localXp);
    const mergedXp = Number.isFinite(verifiedXpCeiling) ? Math.min(storedXp, verifiedXpCeiling) : storedXp;
    const mergedBadges = [
      ...normalizeEarnedBadgeIds([...cloudBadges, ...localBadges]),
      ...(admin ? ["pro_member"] : []),
    ];
    const resolvedPlan: MedAnatPlan = admin ? "lifetime" : ((data.plan as MedAnatPlan) || "free");
    setLocalXP(mergedXp);
    saveBadges(mergedBadges);

    if (
      mergedXp !== Number(data.xp || 0) ||
      mergedBadges.length !== cloudBadges.length
    ) {
      await db
        .from("medanat_profiles")
        .update({
          xp: mergedXp,
          badges: mergedBadges,
          country_code: detectCountryCode(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);
    }

    if (request !== profileRequest) return null;
    currentProfile = {
      id: data.id,
      email: data.email || user.email || null,
      full_name: data.full_name,
      xp: mergedXp,
      badges: mergedBadges,
      plan: resolvedPlan,
      plan_expires_at: admin ? null : data.plan_expires_at || null,
    };
  } else {
    const initBadges = [
      ...normalizeEarnedBadgeIds(localBadges),
      ...(admin ? ["pro_member"] : []),
    ];
    if (admin) saveBadges(initBadges);
    const newProfile: MedAnatProfile = {
      id: user.id,
      email: user.email || null,
      full_name: (user.user_metadata?.full_name as string) || user.email?.split("@")[0] || "Student",
      xp: Number.isFinite(verifiedXpCeiling) ? Math.min(localXp, verifiedXpCeiling) : localXp,
      badges: initBadges,
      plan: admin ? "lifetime" : "free",
      plan_expires_at: null,
    };
    await db.from("medanat_profiles").upsert({
      id: user.id, email: user.email, full_name: newProfile.full_name,
      xp: newProfile.xp, badges: initBadges, country_code: detectCountryCode(),
    }, { onConflict: "id", ignoreDuplicates: true });
    if (request !== profileRequest) return null;
    currentProfile = newProfile;
  }
  authInitialized = true;
  setNoAdsFlag(admin || isPlanActive(currentProfile));
  notify();
  return currentProfile;
}

export async function syncProgressToCloud(
  unitId: string,
  tier: DifficultyTier,
  patch: {
    learnDone?: boolean;
    findDone?: boolean;
    testDone?: boolean;
    bestWpm?: number;
    bestAccuracy?: number;
    bestTimeSec?: number;
  },
  earnedXpDelta: number
) {
  if (!currentUser || !currentProfile) return; // Sync only for signed-in users
  const accountId = currentUser.id;
  const db = supabase;

  const nextBadges = new Set([...currentProfile.badges, ...loadBadges()]);
  if ((patch.bestWpm || 0) >= 40) nextBadges.add("speed_demon");
  if ((patch.bestAccuracy || 0) >= 95) nextBadges.add("sharpshooter");

  const clampedDelta = Math.min(1500, Math.max(0, earnedXpDelta));
  const nextXp = Math.max(currentProfile.xp + clampedDelta, loadXP());
  if (nextXp >= 1000) nextBadges.add("xp_1000");

  const badgesArr = Array.from(nextBadges);
  saveBadges(badgesArr);
  setLocalXP(nextXp);
  currentProfile = { ...currentProfile, xp: nextXp, badges: badgesArr };
  notify();

  await db
    .from("medanat_profiles")
    .update({ xp: nextXp, badges: badgesArr, updated_at: new Date().toISOString() })
    .eq("id", currentUser.id);

  await db.from("medanat_progress").upsert(
    {
      user_id: accountId,
      unit_id: unitId,
      tier,
      learn_done: Boolean(patch.learnDone),
      find_done: Boolean(patch.findDone),
      test_done: Boolean(patch.testDone),
      best_wpm: patch.bestWpm || 0,
      best_accuracy: patch.bestAccuracy || 0,
      best_time_sec: patch.bestTimeSec || 0,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,unit_id,tier" }
  );
}

let bootStarted = false;
function bootAuth() {
  if (bootStarted) return;
  bootStarted = true;
  // Supabase emits INITIAL_SESSION as well as subsequent account changes.
  supabase.auth.onAuthStateChange((_event, session) => {
    const next = session?.user ?? null;
    if (next?.id !== currentUser?.id) {
      ++profileRequest;
      currentProfile = null;
      setNoAdsFlag(false);
    }
    currentUser = next;
    authInitialized = !next || Boolean(currentProfile);
    notify();
    const generation = profileRequest;
    setTimeout(async () => {
      if (generation !== profileRequest) return;
      await refreshMedAnatProfile(next);
    }, 0);
  });
}

export function useMedAnatAuth() {
  const [, setTick] = useState(0);
  useEffect(() => {
    bootAuth();
    const listener = () => setTick((t) => t + 1);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const isAdmin = isMedAnatAdmin(currentUser?.email);
  return {
    user: currentUser,
    profile: currentProfile,
    initialized: authInitialized,
    isSignedIn: Boolean(currentUser),
    isAdmin,
    isPro: isAdmin || isPlanActive(currentProfile),
    signOut: async () => {
      await supabase.auth.signOut();
      currentUser = null;
      currentProfile = null;
      setNoAdsFlag(false);
      notify();
    },
  };
}
