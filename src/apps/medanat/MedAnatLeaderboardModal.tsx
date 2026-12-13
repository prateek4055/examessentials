import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Crown, Flame, Globe, Trophy, X } from "lucide-react";
import logo from "@/assets/apps/medanat.png";
import { supabase } from "@/integrations/supabase/client";
import { detectCountryCode, useMedAnatAuth } from "./medanatAuth";
import { getRankFromXP, loadBadges, loadXP } from "./medanatCurriculum";

export const WORLD_COUNTRIES = [
  { code: "IN", flag: "🇮🇳", name: "India" },
  { code: "US", flag: "🇺🇸", name: "United States" },
  { code: "GB", flag: "🇬🇧", name: "United Kingdom" },
  { code: "CA", flag: "🇨🇦", name: "Canada" },
  { code: "AU", flag: "🇦🇺", name: "Australia" },
  { code: "DE", flag: "🇩🇪", name: "Germany" },
  { code: "FR", flag: "🇫🇷", name: "France" },
  { code: "JP", flag: "🇯🇵", name: "Japan" },
  { code: "SG", flag: "🇸🇬", name: "Singapore" },
  { code: "AE", flag: "🇦🇪", name: "UAE" },
  { code: "SA", flag: "🇸🇦", name: "Saudi Arabia" },
  { code: "BR", flag: "🇧🇷", name: "Brazil" },
  { code: "KR", flag: "🇰🇷", name: "South Korea" },
  { code: "NL", flag: "🇳🇱", name: "Netherlands" },
  { code: "ES", flag: "🇪🇸", name: "Spain" },
  { code: "IT", flag: "🇮🇹", name: "Italy" },
  { code: "CH", flag: "🇨🇭", name: "Switzerland" },
  { code: "SE", flag: "🇸🇪", name: "Sweden" },
  { code: "NO", flag: "🇳🇴", name: "Norway" },
  { code: "PL", flag: "🇵🇱", name: "Poland" },
  { code: "TR", flag: "🇹🇷", name: "Turkey" },
  { code: "MX", flag: "🇲🇽", name: "Mexico" },
  { code: "AR", flag: "🇦🇷", name: "Argentina" },
  { code: "NZ", flag: "🇳🇿", name: "New Zealand" },
  { code: "IE", flag: "🇮🇪", name: "Ireland" },
  { code: "ZA", flag: "🇿🇦", name: "South Africa" },
  { code: "EG", flag: "🇪🇬", name: "Egypt" },
  { code: "NG", flag: "🇳🇬", name: "Nigeria" },
  { code: "ID", flag: "🇮🇩", name: "Indonesia" },
  { code: "MY", flag: "🇲🇾", name: "Malaysia" },
  { code: "TH", flag: "🇹🇭", name: "Thailand" },
  { code: "PH", flag: "🇵🇭", name: "Philippines" },
];

export function countryCodeToFlag(code?: string | null): string {
  const c = (code || "").toUpperCase();
  const found = WORLD_COUNTRIES.find((item) => item.code === c);
  if (found) return found.flag;
  if (c.length === 2 && /^[A-Z]{2}$/.test(c)) {
    return String.fromCodePoint(...[...c].map((ch) => 127397 + ch.charCodeAt(0)));
  }
  return "🌍";
}

export function FlagsMarqueeBar({ visible }: { visible: boolean }) {
  return (
    <section
      className={`ma-flags-band ${visible ? "is-visible" : ""}`}
      aria-label="Trusted across 120+ countries"
    >
      <div className="ma-flags-label">
        <Globe size={15} />
        <span>Trusted across <strong>120+ countries</strong></span>
      </div>
      <div className="ma-flags-viewport">
        <div className="ma-flags-track">
          {[...WORLD_COUNTRIES, ...WORLD_COUNTRIES].map((c, idx) => (
            <div key={`${c.code}-${idx}`} className="ma-flag-chip">
              <span className="ma-flag-emoji" aria-hidden="true">{c.flag}</span>
              <span>{c.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

interface LeaderboardEntry {
  id: string;
  display_name: string;
  xp: number;
  badge_count: number;
  plan: string;
  country_code: string;
  isCurrentUser?: boolean;
}

export function MedAnatLeaderboardModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { user, profile } = useMedAnatAuth();
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [scope, setScope] = useState<"world" | "country">("world");

  const myCountry = detectCountryCode();
  const myXp = Math.max(loadXP(), profile?.xp ?? 0);
  const myBadgesCount = new Set([...loadBadges(), ...(profile?.badges ?? [])]).size;
  const myName = profile?.full_name || user?.email?.split("@")[0] || "You (Local)";
  const myId = user?.id || "local-me";

  useEffect(() => {
    if (!open) return;
    let active = true;
    async function loadBoard() {
      setLoading(true);
      try {
        const { data, error } = await (supabase as any)
          .from("medanat_leaderboard")
          .select("id, display_name, xp, badge_count, plan, country_code")
          .order("xp", { ascending: false })
          .limit(100);
        if (!active) return;
        if (!error && Array.isArray(data)) {
          setRows(data);
        } else {
          // Graceful fallback to own profile if SQL view isn't created yet
          setRows([]);
        }
      } catch {
        if (active) setRows([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadBoard();
    return () => {
      active = false;
    };
  }, [open]);

  const rankedList = useMemo(() => {
    const map = new Map<string, LeaderboardEntry>();
    for (const r of rows) {
      map.set(r.id, { ...r, isCurrentUser: r.id === user?.id });
    }
    const existingMe = map.get(myId);
    map.set(myId, {
      id: myId,
      display_name: existingMe?.display_name || myName,
      xp: Math.max(existingMe?.xp || 0, myXp),
      badge_count: Math.max(existingMe?.badge_count || 0, myBadgesCount),
      plan: profile?.plan || existingMe?.plan || "free",
      country_code: existingMe?.country_code && existingMe.country_code !== "GLOBAL" ? existingMe.country_code : myCountry,
      isCurrentUser: true,
    });

    const filtered = Array.from(map.values()).filter((item) =>
      scope === "country" ? (item.country_code || "").toUpperCase() === myCountry : true
    );
    return filtered.sort((a, b) => b.xp - a.xp);
  }, [myBadgesCount, myCountry, myId, myName, myXp, profile?.plan, rows, scope, user?.id]);

  if (!open) return null;

  const myPosition = rankedList.findIndex((r) => r.isCurrentUser) + 1;
  const topThree = rankedList.slice(0, 3);
  const podiumOrder = [topThree[1], topThree[0], topThree[2]];
  const restRows = rankedList.slice(3, 50);

  return createPortal(
    <div className="ma-modal-backdrop" onClick={onClose}>
      <div className="ma-modal-card ma-lb-modal ma-lb-clay-shell" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button type="button" className="ma-lb-close-clay" onClick={onClose} aria-label="Close leaderboard">
          <X size={18} />
        </button>

        {/* Brand Header with Logo + Crimson/Coral Theme */}
        <div className="ma-lb-head">
          <div className="ma-lb-title-wrap">
            <div className="ma-lb-logo-clay">
              <img src={logo} alt="MedAnat" />
            </div>
            <div>
              <span className="ma-lb-kicker"><Flame size={12} /> HALL OF ANATOMY</span>
              <h2>Worldwide Leaderboard</h2>
            </div>
          </div>

          <div className="ma-lb-tabs-clay">
            <button type="button" className={scope === "world" ? "active" : ""} onClick={() => setScope("world")}>
              🌍 Worldwide
            </button>
            <button type="button" className={scope === "country" ? "active" : ""} onClick={() => setScope("country")}>
              {countryCodeToFlag(myCountry)} {myCountry}
            </button>
          </div>
        </div>

        {/* Gamified Claymorphic Podium (2nd - 1st - 3rd) */}
        {topThree.length > 0 && (
          <div className="ma-lb-podium" aria-label="Top 3 rankings">
            {podiumOrder.map((entry, colIdx) => {
              if (!entry) return <div key={colIdx} className="ma-podium-slot empty" />;
              const place = colIdx === 1 ? 1 : colIdx === 0 ? 2 : 3;
              const rank = getRankFromXP(entry.xp);
              const initial = (entry.display_name || "A").trim().charAt(0).toUpperCase();
              return (
                <div
                  key={entry.id}
                  className={`ma-podium-slot place-${place} ${entry.isCurrentUser ? "me" : ""}`}
                >
                  {place === 1 && (
                    <div className="ma-podium-crown" aria-hidden="true">
                      <Crown size={18} />
                    </div>
                  )}
                  <div className="ma-podium-avatar">
                    <span>{initial}</span>
                    <i title={entry.country_code}>{countryCodeToFlag(entry.country_code)}</i>
                  </div>
                  <strong className="ma-podium-name">{entry.display_name}</strong>
                  <small className="ma-podium-rank">Lv.{rank.level}</small>
                  <div className="ma-podium-pedestal">
                    <span className="ma-pedestal-num">#{place}</span>
                    <strong className="ma-pedestal-xp">{entry.xp.toLocaleString()} XP</strong>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Your Position Clay Bar */}
        <div className="ma-lb-mypos-clay">
          <div className="ma-lb-mypos-left">
            <Trophy size={16} />
            <span>Your {scope === "world" ? "Global" : myCountry} Standing</span>
          </div>
          <strong>
            {countryCodeToFlag(myCountry)} #{myPosition || 1} of {rankedList.length} · {myXp.toLocaleString()} XP
          </strong>
        </div>

        {/* Remaining Leaderboard Rows (#4+) */}
        <div className="ma-lb-list">
          {loading && rows.length === 0 ? (
            <div className="ma-lb-empty">Loading worldwide rankings...</div>
          ) : restRows.length === 0 ? (
            <div className="ma-lb-empty-note">Complete 3D quizzes to defend your podium spot and climb the world table!</div>
          ) : (
            restRows.map((entry, idx) => {
              const rank = getRankFromXP(entry.xp);
              const pos = idx + 4;
              return (
                <div key={entry.id} className={`ma-lb-row-clay ${entry.isCurrentUser ? "me" : ""}`}>
                  <span className="ma-lb-pos-pill">#{pos}</span>
                  <span className="ma-lb-flag" title={entry.country_code}>{countryCodeToFlag(entry.country_code)}</span>
                  <div className="ma-lb-user">
                    <strong>
                      {entry.display_name}
                      {entry.plan && entry.plan !== "free" && <span className="ma-lb-pro-clay">PRO</span>}
                    </strong>
                    <small>Lv.{rank.level} {rank.title} · {entry.badge_count} badges</small>
                  </div>
                  <div className="ma-lb-xp-clay">
                    <strong>{entry.xp.toLocaleString()}</strong>
                    <small>XP</small>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
