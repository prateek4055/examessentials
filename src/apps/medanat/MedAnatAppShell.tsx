import { ReactNode, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  ChevronRight,
  Compass,
  Flame,
  Gamepad2,
  Home,
  LockKeyhole,
  Search,
  UserRound,
  Users,
} from "lucide-react";
import medAnatLogo from "@/assets/apps/medanat.png";
import medAnatHeroLearning from "@/assets/apps/medanat-hero-learning.webp";
import "./medanat.css";

const SYSTEMS = [
  ["Skeletal", "#f7a21a", "skeleton", 5],
  ["Muscular", "#df3a22", "muscular", 11],
  ["Nervous", "#7247f5", "nervous", 3],
  ["Endocrine", "#10aaa4", "endocrine", 1],
  ["Cardiovascular", "#df2941", "cardiovascular", 2],
  ["Lymphatic and immune", "#15aaa4", "lymphatic", 2],
  ["Respiratory", "#3199df", "respiratory", 2],
  ["Digestive", "#f17d27", "digestive", 5],
  ["Urinary", "#ef8a35", "urinary", 2],
] as const;

const REGIONAL_SUBLINKS: Record<string, Array<[string, string]>> = {
  skeleton: [
    ["Skull — all systems", "/medanat/region/skull"],
    ["Vertebral column", "/medanat/explore/vertebral-column"],
    ["Upper limb bones", "/medanat/explore/upper-limb-bones"],
    ["Pelvis", "/medanat/explore/pelvis"],
    ["Lower limb bones", "/medanat/explore/lower-limb-bones"],
  ],
  muscular: [
    ["Head & neck muscles", "/medanat/explore/muscular-head-neck"],
    ["Upper limb muscles", "/medanat/explore/muscular-upper-limb"],
    ["Back & spine muscles", "/medanat/explore/muscular-back-spine"],
    ["Thorax & abdomen", "/medanat/explore/muscular-thorax-abdomen"],
    ["Pelvic floor", "/medanat/explore/muscular-pelvic-floor"],
    ["Lower limb muscles", "/medanat/explore/muscular-lower-limb"],
  ],
  nervous: [
    ["Central nervous system", "/medanat/explore/nervous-cns"],
    ["Cranial & cervical", "/medanat/explore/nervous-cranial"],
    ["Thorax & autonomic", "/medanat/explore/nervous-thorax"],
    ["Abdomen & pelvis", "/medanat/explore/nervous-abdomen-pelvis"],
    ["Upper limb nerves", "/medanat/explore/nervous-upper-limb"],
    ["Lower limb nerves", "/medanat/explore/nervous-lower-limb"],
  ],
  cardiovascular: [
    ["Head & neck vessels", "/medanat/explore/cardio-head-neck"],
    ["Thorax & heart", "/medanat/explore/cardio-thorax"],
    ["Abdomen & pelvis", "/medanat/explore/cardio-abdomen-pelvis"],
    ["Upper limb vessels", "/medanat/explore/cardio-upper-limb"],
    ["Lower limb vessels", "/medanat/explore/cardio-lower-limb"],
  ],
};

const SEARCH_ITEMS = [
  { label: "Skull & head (all systems)", to: "/medanat/region/skull", tag: "Regional anatomy" },
  { label: "Skull bones (3D explorer)", to: "/medanat/explore/skull", tag: "Skeletal" },
  { label: "Skull Recall (Type it / Test it)", to: "/medanat/play/skull/recall", tag: "Game" },
  { label: "Skull Find It (Click the bone)", to: "/medanat/play/skull/find", tag: "Game" },
  { label: "Vertebral column", to: "/medanat/explore/vertebral-column", tag: "Skeletal" },
  { label: "Upper limb bones", to: "/medanat/explore/upper-limb-bones", tag: "Skeletal" },
  { label: "Pelvis", to: "/medanat/explore/pelvis", tag: "Skeletal" },
  { label: "Lower limb bones", to: "/medanat/explore/lower-limb-bones", tag: "Skeletal" },
  { label: "Muscular system", to: "/medanat/explore/muscular", tag: "Muscular" },
  { label: "Nervous system", to: "/medanat/explore/nervous", tag: "Nervous" },
  { label: "Cardiovascular system", to: "/medanat/explore/cardiovascular", tag: "Cardiovascular" },
  { label: "Respiratory system", to: "/medanat/explore/respiratory", tag: "Respiratory" },
  { label: "Digestive system", to: "/medanat/explore/digestive", tag: "Digestive" },
  { label: "Urinary system", to: "/medanat/explore/urinary", tag: "Urinary" },
  { label: "Endocrine system", to: "/medanat/explore/endocrine", tag: "Endocrine" },
  { label: "Lymphatic and immune", to: "/medanat/explore/lymphatic", tag: "Lymphatic" },
];

export default function MedAnatAppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(true);
  const [gamesOpen, setGamesOpen] = useState(true);
  const [levelOpen, setLevelOpen] = useState(false);
  const [level, setLevel] = useState<"Basics" | "Advanced" | "Detailed">("Basics");
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const [dialog, setDialog] = useState<"login" | "pro" | "search" | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<"1yr" | "2yr">("1yr");
  const [searchQuery, setSearchQuery] = useState("");
  const [invited, setInvited] = useState(false);
  const [dark, setDark] = useState(() => window.localStorage.getItem("medanat.theme") === "dark");

  useEffect(() => {
    const openLogin = () => setDialog("login");
    const openPro = () => setDialog("pro");
    const toggleSidebar = () => setSidebarHidden((v) => !v);
    const toggleTheme = () =>
      setDark((value) => {
        window.localStorage.setItem("medanat.theme", !value ? "dark" : "light");
        return !value;
      });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        setDialog("search");
      } else if (e.key === "Escape") {
        setDialog(null);
      }
    };

    window.addEventListener("medanat:login", openLogin);
    window.addEventListener("medanat:pro", openPro);
    window.addEventListener("medanat:theme", toggleTheme);
    window.addEventListener("medanat:sidebar", toggleSidebar);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("medanat:login", openLogin);
      window.removeEventListener("medanat:pro", openPro);
      window.removeEventListener("medanat:theme", toggleTheme);
      window.removeEventListener("medanat:sidebar", toggleSidebar);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SEARCH_ITEMS;
    return SEARCH_ITEMS.filter((item) => item.label.toLowerCase().includes(q) || item.tag.toLowerCase().includes(q));
  }, [searchQuery]);

  const handleInvite = () => {
    navigator.clipboard?.writeText(window.location.origin + "/medanat").catch(() => {});
    setInvited(true);
    window.setTimeout(() => setInvited(false), 1800);
  };

  return (
    <div className={`ma-app-shell ${dark ? "dark" : ""}`}>
      {!sidebarHidden && (
        <aside className="ma-app-sidebar">
          <Link to="/medanat" className="ma-app-logo">
            <img src={medAnatLogo} alt="MedAnat" />
            <strong>MedAnat</strong>
          </Link>

          <button className="ma-app-search" onClick={() => setDialog("search")}>
            <Search /> Find a part <kbd>/</kbd>
          </button>

          <div className="ma-app-level">
            <button className="ma-app-level-btn" onClick={() => setLevelOpen((v) => !v)}>
              <div>
                <span>Level</span>
                <strong>{level}</strong>
              </div>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>
            {levelOpen && (
              <div className="ma-app-level-menu">
                {(
                  [
                    ["Basics", "What a first A&P course tests"],
                    ["Advanced", "Lab practical depth"],
                    ["Detailed", "Everything, to med school depth"],
                  ] as const
                ).map(([lvl, desc]) => (
                  <button
                    key={lvl}
                    onClick={() => {
                      setLevel(lvl);
                      setLevelOpen(false);
                    }}
                  >
                    <span>
                      {lvl} {level === lvl ? "✓" : ""}
                    </span>
                    <small>{desc}</small>
                  </button>
                ))}
              </div>
            )}
          </div>

          <nav>
            <Link className={`ma-nav-item ${pathname === "/medanat/app" ? "active" : ""}`} to="/medanat/app">
              <Home /> Home
            </Link>
            <Link className="ma-nav-item" to="/medanat/play/skull/recall">
              <Flame style={{ color: "#f97316" }} /> Daily <em>New</em>
            </Link>

            <button className="ma-nav-item" onClick={() => setGamesOpen((v) => !v)}>
              <Gamepad2 /> Games <em>New</em>
            </button>
            {gamesOpen && (
              <div className="ma-games-group">
                <div className="ma-games-label">A&amp;P 1</div>
                <Link className="ma-games-link" to="/medanat/play/skull/recall">
                  💀 Skeleton <span className="ma-free-tag">Free</span>
                </Link>
                <Link className="ma-games-link" to="/medanat/play/skull/find">
                  🧠 Skull bones <span className="ma-free-tag">Free</span>
                </Link>
                <Link className="ma-games-link" to="/medanat/explore/upper-limb-bones">
                  💪 Arm bones <span><LockKeyhole className="w-3 h-3 opacity-45" /></span>
                </Link>
                <Link className="ma-games-link" to="/medanat/explore/lower-limb-bones">
                  🦵 Leg bones <span><LockKeyhole className="w-3 h-3 opacity-45" /></span>
                </Link>
                <div className="ma-games-label">A&amp;P 2</div>
                <Link className="ma-games-link" to="/medanat/explore/respiratory">
                  🫁 Lungs &amp; airway <span><LockKeyhole className="w-3 h-3 opacity-45" /></span>
                </Link>
                <Link className="ma-games-link" to="/medanat/explore/digestive">
                  🫀 Organs <span><LockKeyhole className="w-3 h-3 opacity-45" /></span>
                </Link>
              </div>
            )}

            <button className="ma-nav-item" onClick={() => setExpanded((value) => !value)}>
              <Compass /> Explore {expanded ? <ChevronDown className="ml-auto w-3.5 h-3.5" /> : <ChevronRight className="ml-auto w-3.5 h-3.5" />}
            </button>
            {expanded && (
              <div className="ma-system-list">
                {SYSTEMS.map(([name, color, slug, count]) => {
                  const sublinks = REGIONAL_SUBLINKS[slug];
                  return (
                    <div key={name}>
                      <Link
                        className={`ma-system-row ${pathname.endsWith(`/explore/${slug}`) ? "selected" : ""}`}
                        to={`/medanat/explore/${slug}`}
                      >
                        <i style={{ background: color }} />
                        {name}
                        <span>{count}</span>
                      </Link>
                      {sublinks && (
                        <div className="ma-sub-links">
                          {sublinks.map(([subLabel, subTo]) => (
                            <Link key={subTo} className={pathname === subTo ? "selected" : ""} to={subTo}>
                              {subLabel}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </nav>

          <div className="ma-sidebar-bottom">
            <button onClick={() => setDialog("pro")} className="ma-pro-card">
              <strong>👑 GO MEDANAT PRO</strong>
              <small>Every system, every part</small>
            </button>
            <button onClick={() => setDialog("login")} className="ma-guest">
              <UserRound className="w-4 h-4 shrink-0" />
              <span>
                <strong>Guest</strong>
                <small>Free plan · progress saved locally</small>
              </span>
              <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-50" />
            </button>
            <button className="ma-invite" onClick={handleInvite}>
              <Users className="w-3.5 h-3.5" /> {invited ? "Link copied!" : "Invite a friend"}
            </button>
          </div>
        </aside>
      )}

      <div className="ma-app-content">{children}</div>

      {dialog && (
        <div className="ma-modal-backdrop" role="presentation" onMouseDown={() => setDialog(null)}>
          {dialog === "search" ? (
            <section
              className="ma-modal login"
              role="dialog"
              aria-modal="true"
              style={{ maxWidth: 460, padding: 18 }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, paddingBottom: 10, borderBottom: "1px solid #e2e8f0" }}>
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Jump to a system, bone, or game..."
                  style={{ flex: 1, border: 0, outline: "none", fontSize: 14, background: "transparent" }}
                />
                <button
                  onClick={() => setDialog(null)}
                  style={{ border: 0, background: "#f1f5f9", borderRadius: 6, padding: "2px 8px", fontSize: 11, cursor: "pointer" }}
                >
                  Esc
                </button>
              </div>
              <div style={{ maxHeight: 300, overflowY: "auto", marginTop: 10, display: "flex", flexDirection: "column", gap: 4 }}>
                {filteredSearch.map((item) => (
                  <button
                    key={item.to}
                    onClick={() => {
                      setDialog(null);
                      navigate(item.to);
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "8px 10px",
                      border: 0,
                      borderRadius: 8,
                      background: "transparent",
                      textAlign: "left",
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    <span>{item.label}</span>
                    <span style={{ fontSize: 10, color: "#64748b", background: "#f1f5f9", padding: "2px 8px", borderRadius: 999 }}>
                      {item.tag}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ) : dialog === "login" ? (
            <section className="ma-modal login" role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}>
              <button className="ma-modal-close" onClick={() => setDialog(null)}>×</button>
              <small style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", color: "#64748b" }}>LOG IN</small>
              <h1 style={{ margin: "6px 0 4px", fontSize: 22, fontWeight: 800 }}>Welcome back</h1>
              <p style={{ margin: "0 0 16px", fontSize: 13, color: "#64748b" }}>Log in to open your sets, progress and Pro plan.</p>
              <button
                onClick={() => setDialog(null)}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: 10,
                  border: "1px solid #cbd5e1",
                  background: "#fff",
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                  marginBottom: 12,
                }}
              >
                Continue with Google
              </button>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 10 }}>
                Email
                <input
                  type="email"
                  placeholder="you@school.edu"
                  style={{ width: "100%", marginTop: 4, padding: "9px 11px", borderRadius: 9, border: "1px solid #cbd5e1" }}
                />
              </label>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 14 }}>
                Password
                <input
                  type="password"
                  placeholder="••••••••"
                  style={{ width: "100%", marginTop: 4, padding: "9px 11px", borderRadius: 9, border: "1px solid #cbd5e1" }}
                />
              </label>
              <button className="ma-modal-primary" onClick={() => setDialog(null)}>
                Log in
              </button>
            </section>
          ) : (
            <section className="ma-modal" role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}>
              <button className="ma-modal-close" onClick={() => setDialog(null)}>×</button>
              <div className="ma-pro-hero" style={{ backgroundImage: `url(${medAnatHeroLearning})` }}>
                <span>medanat pro</span>
              </div>
              <div className="ma-pro-body">
                <small style={{ color: "#fb923c", fontWeight: 800, fontSize: 10, letterSpacing: "0.14em" }}>MEDANAT PRO</small>
                <h1 style={{ margin: "6px 0 10px", fontSize: 22, fontWeight: 800 }}>Ace anatomy. Get into your program.</h1>
                <ul style={{ margin: "0 0 14px", paddingLeft: 18, fontSize: 12.5, color: "#cbd5e1", lineHeight: 1.7 }}>
                  <li>All 3,006 parts of a real 3D body</li>
                  <li>Type it, Find it, Test it modes</li>
                  <li>Progress, streaks and achievement badges</li>
                </ul>
                <div className={`ma-plan ${selectedPlan === "1yr" ? "selected" : ""}`} onClick={() => setSelectedPlan("1yr")}>
                  <div>
                    <strong style={{ display: "block", fontSize: 13 }}>1-year pass</strong>
                    <small style={{ fontSize: 11, color: "#94a3b8" }}>Best value · No auto-renew</small>
                  </div>
                  <strong style={{ fontSize: 18 }}>₹999</strong>
                </div>
                <div className={`ma-plan ${selectedPlan === "2yr" ? "selected" : ""}`} onClick={() => setSelectedPlan("2yr")}>
                  <div>
                    <strong style={{ display: "block", fontSize: 13 }}>2-year pass</strong>
                    <small style={{ fontSize: 11, color: "#94a3b8" }}>For your full course</small>
                  </div>
                  <strong style={{ fontSize: 18 }}>₹1,499</strong>
                </div>
                <button className="ma-modal-primary" onClick={() => setDialog(null)}>
                  Unlock everything
                </button>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
