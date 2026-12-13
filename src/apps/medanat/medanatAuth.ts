import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { loadBadges, loadXP, saveBadges, setLocalXP, type DifficultyTier } from "./medanatCurriculum";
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
  if (isMedAnatAdmin(profile.email)) return true;
  if (profile.plan === "lifetime") return true;
  if (profile.plan === "semester") {
    if (!profile.plan_expires_at) return true;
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

export async function refreshMedAnatProfile(user: User | null): Promise<MedAnatProfile | null> {
  if (!user) {
    currentProfile = null;
    setNoAdsFlag(false);
    notify();
    return null;
  }
  const db = supabase as any;
  const admin = isMedAnatAdmin(user.email);
  const { data } = await db
    .from("medanat_profiles")
    .select("id, email, full_name, xp, badges, plan, plan_expires_at")
    .eq("id", user.id)
    .maybeSingle();

  const localXp = loadXP();
  const localBadges = loadBadges();

  if (data) {
    const cloudBadges = Array.isArray(data.badges) ? (data.badges as string[]) : [];
    const mergedXp = Math.max(Number(data.xp || 0), localXp);
    const mergedBadges = Array.from(new Set([...cloudBadges, ...localBadges, ...(admin ? ["pro_member"] : [])]));
    const resolvedPlan: MedAnatPlan = admin ? "lifetime" : ((data.plan as MedAnatPlan) || "free");
    setLocalXP(mergedXp);
    saveBadges(mergedBadges);

    if (
      mergedXp !== Number(data.xp || 0) ||
      mergedBadges.length !== cloudBadges.length ||
      resolvedPlan !== data.plan
    ) {
      await db
        .from("medanat_profiles")
        .update({
          xp: mergedXp,
          badges: mergedBadges,
          plan: resolvedPlan,
          plan_expires_at: admin ? null : data.plan_expires_at || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);
    }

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
    const initBadges = Array.from(new Set([...localBadges, ...(admin ? ["pro_member"] : [])]));
    if (admin) saveBadges(initBadges);
    const newProfile: MedAnatProfile = {
      id: user.id,
      email: user.email || null,
      full_name: (user.user_metadata?.full_name as string) || user.email?.split("@")[0] || "Student",
      xp: localXp,
      badges: initBadges,
      plan: admin ? "lifetime" : "free",
      plan_expires_at: null,
    };
    await db.from("medanat_profiles").upsert(newProfile, { onConflict: "id" });
    currentProfile = newProfile;
  }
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
  const db = supabase as any;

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
      user_id: currentUser.id,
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
  supabase.auth.getSession().then(({ data }) => {
    currentUser = data.session?.user ?? null;
    authInitialized = true;
    refreshMedAnatProfile(currentUser);
  });
  supabase.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user ?? null;
    authInitialized = true;
    refreshMedAnatProfile(currentUser);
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

  const isAdmin = isMedAnatAdmin(currentUser?.email || currentProfile?.email);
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
