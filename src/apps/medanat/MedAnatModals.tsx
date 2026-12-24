import { signInWithGoogle } from "@/lib/googleSignIn";
import { useState } from "react";
import { Check, Crown, Lock, RotateCcw, Sparkles, X } from "lucide-react";
import logo from "@/assets/apps/medanat.png";
import proBanner from "@/assets/apps/medanat-pro-banner.png";
import { supabase } from "@/integrations/supabase/client";
import { isIndiaUser, MEDANAT_BADGES, type MedAnatBadge, refreshMedAnatProfile, useMedAnatAuth } from "./medanatAuth";

const MEDAL_COLORS: Record<MedAnatBadge["palette"], [string, string, string]> = {
  gold: ["#fef08a", "#d97706", "#78350f"],
  emerald: ["#6ee7b7", "#059669", "#064e3b"],
  crimson: ["#fda4af", "#e11d48", "#881337"],
  violet: ["#c4b5fd", "#7c3aed", "#4c1d95"],
  ruby: ["#fca5a5", "#dc2626", "#7f1d1d"],
  bronze: ["#fdba74", "#c2410c", "#7c2d12"],
  slate: ["#cbd5e1", "#475569", "#1e293b"],
  amber: ["#fde047", "#ea580c", "#7c2d12"],
  royal: ["#f9a8d4", "#eab308", "#713f12"],
};

export function BadgeMedallion({ badge, unlocked, size = 48 }: { badge: MedAnatBadge; unlocked: boolean; size?: number }) {
  const [hi, mid, lo] = unlocked ? MEDAL_COLORS[badge.palette] : ["#334155", "#1e293b", "#0f172a"];
  const gradId = `medal-${badge.id}-${unlocked ? "on" : "off"}`;
  const rim = unlocked ? hi : "#475569";

  return (
    <div className={`ma-svg-medal ${unlocked ? "unlocked" : "locked"}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor={hi} />
            <stop offset="55%" stopColor={mid} />
            <stop offset="100%" stopColor={lo} />
          </radialGradient>
        </defs>
        {badge.shape === "coin" && (
          <>
            <circle cx="32" cy="32" r="28" fill={`url(#${gradId})`} stroke={rim} strokeWidth="2.5" />
            <circle cx="32" cy="32" r="22" fill="none" stroke={rim} strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 2" />
          </>
        )}
        {badge.shape === "hex" && (
          <polygon
            points="32,4 56,18 56,46 32,60 8,46 8,18"
            fill={`url(#${gradId})`}
            stroke={rim}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}
        {badge.shape === "shield" && (
          <path
            d="M12 10 H52 V30 C52 45 32 58 32 58 C32 58 12 45 12 30 Z"
            fill={`url(#${gradId})`}
            stroke={rim}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}
        {badge.shape === "arch" && (
          <path
            d="M14 56 V28 A18 18 0 0 1 50 28 V56 Z"
            fill={`url(#${gradId})`}
            stroke={rim}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}
      </svg>
      <span className="ma-svg-medal-icon">{badge.icon}</span>
      {!unlocked && (
        <span className="ma-svg-medal-lock">
          <Lock size={11} />
        </span>
      )}
    </div>
  );
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function MedAnatAuthModal({
  open,
  onClose,
  title = "Unlock Easy Muscles & Cloud Sync",
  subtitle = "Create a free ExamEssentials account to unlock Easy Muscle layers and sync your XP, badges, and 3D progress.",
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
}) {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() || email.split("@")[0] } },
        });
        if (err) throw err;
        if (data.user) {
          await refreshMedAnatProfile(data.user);
          if (data.session) {
            onClose();
          } else {
            setInfo("Check your email to confirm your account, then sign in.");
          }
        }
      } else {
        const { data, error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (err) throw err;
        if (data.user) {
          await refreshMedAnatProfile(data.user);
          onClose();
        }
      }
    } catch (err: any) {
      setError(err?.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    try {
      await signInWithGoogle();
    } catch {
      setError("Google sign-in failed. Please try again.");
    }
  }

  return (
    <div className="ma-modal-backdrop" onClick={onClose}>
      <div className="ma-modal-card ma-gamified-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button type="button" className="ma-modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <div className="ma-modal-hero">
          <div className="ma-logo-ring">
            <img src={logo} alt="MedAnat" className="ma-modal-logo" />
          </div>
          <div className="ma-modal-badge">
            <Sparkles size={13} /> Free Gamified Profile
          </div>
        </div>

        <h2 className="ma-modal-title">{title}</h2>
        <p className="ma-modal-sub">{subtitle}</p>

        <div className="ma-badge-strip" aria-label="Unlockable badges">
          {MEDANAT_BADGES.slice(0, 4).map((b) => (
            <div key={b.id} className="ma-mini-badge" title={b.desc}>
              <span>{b.icon}</span>
              <small>{b.label}</small>
            </div>
          ))}
        </div>

        <div className="ma-modal-tabs">
          <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>
            Create Account
          </button>
          <button type="button" className={mode === "signin" ? "active" : ""} onClick={() => setMode("signin")}>
            Sign In
          </button>
        </div>

        <form onSubmit={handleSubmit} className="ma-modal-form">
          {mode === "signup" && (
            <input
              type="text"
              placeholder="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />
          {error && <p className="ma-modal-error">{error}</p>}
          {info && <p className="ma-modal-info">{info}</p>}
          <button type="submit" className="ma-modal-primary ma-pro-cta" disabled={loading}>
            {loading ? "Please wait..." : mode === "signup" ? "Create Free Account" : "Sign In"}
          </button>
        </form>

        <div className="ma-modal-divider"><span>or</span></div>

        <button type="button" className="ma-modal-google" onClick={handleGoogle}>
          Continue with Google
        </button>
      </div>
    </div>
  );
}

export function MedAnatPaywallModal({
  open,
  onClose,
  onRequireAuth,
  title = "Level Up to MedAnat Pro",
  subtitle = "Master all 52 interactive 3D anatomy units across Easy, Medium, and Hard tiers.",
}: {
  open: boolean;
  onClose: () => void;
  onRequireAuth: () => void;
  title?: string;
  subtitle?: string;
}) {
  const { user, isSignedIn, profile } = useMedAnatAuth();
  const [selectedPlan, setSelectedPlan] = useState<"semester" | "lifetime">("lifetime");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [failedOrderId, setFailedOrderId] = useState<string | null>(null);

  if (!open) return null;

  const india = isIndiaUser();
  const currency = india ? "INR" : "USD";
  const semesterPrice = india ? 499 : 9;
  const lifetimePrice = india ? 999 : 29;

  async function handleCheckout() {
    setError("");
    if (!isSignedIn || !user) {
      onClose();
      onRequireAuth();
      return;
    }

    setLoading(true);
    const db = supabase as any;
    const amount = selectedPlan === "semester" ? semesterPrice : lifetimePrice;
    let currentOrderId = "";

    try {
      const loaded = await loadRazorpayScript();
      const RazorpayCtor = (window as any).Razorpay;
      if (!loaded || !RazorpayCtor) {
        throw new Error("Could not load Razorpay checkout. Please check your connection.");
      }

      const { data: orderData, error: orderErr } = await supabase.functions.invoke("create-razorpay-order", {
        body: {
          amount,
          currency,
          notes: {
            product: "medanat_pro",
            plan: selectedPlan,
            user_id: user.id,
          },
        },
      });

      const razorpayOrderId = orderData?.orderId || orderData?.id;
      if (orderErr || !razorpayOrderId) {
        throw new Error(orderErr?.message || "Failed to create payment order.");
      }
      currentOrderId = razorpayOrderId;

      // Record order attempt in backend immediately
      await db.from("medanat_orders").insert({
        user_id: user.id,
        plan: selectedPlan,
        currency,
        amount,
        razorpay_order_id: razorpayOrderId,
        status: "created",
      });

      const rzp = new RazorpayCtor({
        key: orderData.keyId || orderData.key_id || import.meta.env.VITE_RAZORPAY_KEY_ID || "",
        amount: orderData.amount,
        currency: orderData.currency || currency,
        name: "MedAnat by ExamEssentials",
        description: selectedPlan === "semester" ? "MedAnat Pro — 6-Month Semester Pass" : "MedAnat Pro — Permanent Lifetime Pass",
        order_id: razorpayOrderId,
        prefill: {
          name: profile?.full_name || "",
          email: user.email || "",
        },
        theme: { color: "#ff83b5" },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
        handler: async (response: any) => {
          try {
            const { data: verifyData, error: verifyErr } = await supabase.functions.invoke("verify-medanat-payment", {
              body: {
                razorpay_order_id: response.razorpay_order_id || razorpayOrderId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                plan: selectedPlan,
              },
            });
            if (verifyErr || !verifyData?.verified) {
              throw new Error(verifyErr?.message || verifyData?.error || "Payment verification failed.");
            }
            await refreshMedAnatProfile(user);
            setFailedOrderId(null);
            setLoading(false);
            onClose();
          } catch (verifyFailure: any) {
            setFailedOrderId(razorpayOrderId);
            setError(verifyFailure?.message || "Payment verification could not complete. Please retry or contact support.");
            setLoading(false);
          }
        },
      });

      rzp.on("payment.failed", () => {
        if (currentOrderId) {
          setFailedOrderId(currentOrderId);
        }
        setError("Payment failed or was declined. You can retry safely below.");
        setLoading(false);
      });

      rzp.open();
    } catch (err: any) {
      setError(err?.message || "Payment could not be started.");
      setLoading(false);
    }
  }

  return (
    <div className="ma-modal-backdrop" onClick={onClose}>
      <div className="ma-modal-card ma-paywall-card ma-gamified-card ma-pro-shell" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button type="button" className="ma-modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        {/* MedAnat-branded illustrated hero artwork */}
        <div className="ma-pro-banner">
          <img src={proBanner} alt="MedAnat Pro anatomy learning world" className="ma-pro-banner-art" />
        </div>

        <div className="ma-pro-body">
          <div className="ma-pro-kicker">MEDANAT PRO</div>
          <h2 className="ma-pro-headline">{title}</h2>
          <p className="ma-pro-social">🧠 <strong>52 3D units</strong> · <strong>3 difficulty tiers</strong> · <strong>Built for medical exams</strong></p>

          <ul className="ma-pro-perks">
            <li><Check size={14} /> All 3D structures across Bones, Muscles, Nerves &amp; Vessels</li>
            <li><Check size={14} /> Learn it, Find it, and from-memory <strong>Test it</strong></li>
            <li><Check size={14} /> Cloud XP, Badges &amp; 100% Ad-free experience</li>
          </ul>

          <div className="ma-pro-quote">
            <p>One focused atlas for learning, finding, and testing anatomy in 3D.</p>
            <span>✦ Study smarter · Review faster · Remember longer</span>
          </div>

          <div className="ma-plan-stack">
            <button
              type="button"
              className={`ma-plan-row ${selectedPlan === "lifetime" ? "selected" : ""}`}
              onClick={() => setSelectedPlan("lifetime")}
            >
              <div className="ma-plan-radio">{selectedPlan === "lifetime" && <span />}</div>
              <div className="ma-plan-info">
                <div><strong>Permanent pass</strong> <span className="ma-plan-pill">Best value</span></div>
                <small>Lifetime access. One payment, no auto-renew</small>
              </div>
              <div className="ma-plan-amt">
                <strong>{india ? "₹999" : "$29"}</strong>
                <small>one time</small>
              </div>
            </button>

            <button
              type="button"
              className={`ma-plan-row ${selectedPlan === "semester" ? "selected" : ""}`}
              onClick={() => setSelectedPlan("semester")}
            >
              <div className="ma-plan-radio">{selectedPlan === "semester" && <span />}</div>
              <div className="ma-plan-info">
                <div><strong>Semester pass</strong></div>
                <small>Full Pro for 6 months. No auto-renew</small>
              </div>
              <div className="ma-plan-amt">
                <strong>{india ? "₹499" : "$9"}</strong>
                <small>one time</small>
              </div>
            </button>
          </div>

          {error && <p className="ma-modal-error">{error}</p>}

          <button type="button" className="ma-modal-primary ma-pro-cta ma-pro-big-btn" onClick={handleCheckout} disabled={loading}>
            {failedOrderId && <RotateCcw size={15} />}
            {loading
              ? "OPENING RAZORPAY..."
              : failedOrderId
                ? "RETRY PAYMENT"
                : !isSignedIn
                  ? "SIGN IN & UNLOCK EVERYTHING"
                  : "UNLOCK EVERYTHING"}
          </button>

          {!isSignedIn && (
            <button type="button" className="ma-pro-login-link" onClick={() => { onClose(); onRequireAuth(); }}>
              Already have Pro? Sign in
            </button>
          )}

          <p className="ma-pro-trust">
            <Lock size={12} /> Secure checkout by Razorpay. One payment, no auto-renew.
          </p>
        </div>
      </div>
    </div>
  );
}
