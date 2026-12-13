import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search, ChevronDown, ChevronRight, BookOpen, Activity, Stethoscope, Layers3 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { MedAppData } from "../data/medicalAppsData";

interface NavNode {
  title: string;
  path?: string;
  icon?: React.ReactNode;
  children?: NavNode[];
}

const WIKI_NAVIGATION: NavNode[] = [
  {
    title: "Anatomy",
    icon: <BookOpen className="w-4 h-4" />,
    children: [
      { title: "Bones", path: "/blog?category=Med&q=Bones" },
      { title: "Joints", path: "/blog?category=Med&q=Joints" },
      { title: "Muscles", path: "/blog?category=Med&q=Muscles" },
      { title: "Ligaments", path: "/blog?category=Med&q=Ligaments" },
    ],
  },
  {
    title: "Pathologies",
    icon: <Activity className="w-4 h-4" />,
    children: [
      { title: "Fractures", path: "/blog?category=Med&q=Fracture" },
      { title: "Inflammation", path: "/blog?category=Med&q=Inflammation" },
      { title: "Chronic Conditions", path: "/blog?category=Med&q=Chronic" },
    ],
  },
  {
    title: "Clinical Assessments",
    icon: <Stethoscope className="w-4 h-4" />,
    children: [
      { title: "Examination", path: "/blog?category=Med&q=Examination" },
      { title: "Tests", path: "/blog?category=Med&q=Test" },
    ],
  },
];

const getNavigation = (appId: string): NavNode[] => {
  if (appId === "medortho") {
    return [
      {
        title: "Special Tests",
        icon: <Stethoscope className="w-4 h-4" />,
        children: [
          { title: "All Special Tests", path: "/medortho/special-tests" },
          { title: "Shoulder Tests", path: "/medortho/shoulder" },
          { title: "Knee Tests", path: "/medortho/knee" },
          { title: "Hip Tests", path: "/medortho/hip" },
          { title: "Spine Tests", path: "/medortho/spine" },
          { title: "Elbow Tests", path: "/medortho/elbow" },
          { title: "Wrist & Hand Tests", path: "/medortho/wrist-hand" },
          { title: "Ankle & Foot Tests", path: "/medortho/ankle-foot" },
          { title: "Neurological Tests", path: "/medortho/neurological" },
        ],
      },
      {
        title: "Anatomy",
        icon: <BookOpen className="w-4 h-4" />,
        children: [
          { title: "Bones", path: "/medortho/anatomy/bones" },
          { title: "Joints", path: "/medortho/anatomy/joints" },
          { title: "Muscles", path: "/medortho/anatomy/muscles" },
          { title: "Ligaments", path: "/medortho/anatomy/ligaments" },
        ],
      },
      {
        title: "Pathologies",
        icon: <Activity className="w-4 h-4" />,
        children: [
          { title: "Fractures", path: "/medortho/pathologies/fractures" },
          { title: "Inflammation", path: "/medortho/pathologies/inflammation" },
          { title: "Chronic Conditions", path: "/medortho/pathologies/chronic-conditions" },
        ],
      },
    ];
  }
  return WIKI_NAVIGATION;
};

const NavTreeItem = ({
  node,
  level = 0,
  appId,
  onNavigate,
}: {
  node: NavNode;
  level?: number;
  appId: string;
  onNavigate?: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const hasChildren = node.children && node.children.length > 0;
  const location = useLocation();

  const getPath = (originalPath?: string) => {
    if (!originalPath) return undefined;
    if (originalPath.startsWith("/medortho")) return originalPath;
    return originalPath.replace("category=Med", `category=${appId}`);
  };

  const isActive = (path?: string) => {
    if (!path) return false;
    const cleanPath = getPath(path);
    if (!cleanPath) return false;
    if (cleanPath.includes("?")) {
      return location.pathname + location.search === cleanPath;
    }
    const normLocation = location.pathname.replace(/\/$/, "");
    const normPath = cleanPath.replace(/\/$/, "");
    return normLocation === normPath;
  };

  if (hasChildren) {
    return (
      <div className="mb-3 flex flex-col">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="flex items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-extrabold uppercase tracking-wider text-[#52677C] hover:bg-[#F4F8FC] hover:text-[#162D43] dark:text-[#9EB5CA] dark:hover:bg-[#172A40] dark:hover:text-white transition-colors"
        >
          <span className="flex items-center gap-2">
            {node.icon && <span className="text-[#126B9A] dark:text-[#38BDF8]">{node.icon}</span>}
            {node.title}
          </span>
          {isOpen ? (
            <ChevronDown className="w-4 h-4 opacity-70" />
          ) : (
            <ChevronRight className="w-4 h-4 opacity-70" />
          )}
        </button>

        {isOpen && (
          <div className="mt-1 flex flex-col space-y-0.5 pl-2">
            {node.children!.map((child, idx) => (
              <NavTreeItem
                key={idx}
                node={child}
                level={level + 1}
                appId={appId}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  const target = getPath(node.path) || "#";
  const active = isActive(node.path);

  return (
    <Link
      to={target}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex items-center rounded-xl px-3 py-2 text-sm font-medium transition-all ${
        active
          ? "bg-[#EAF4F9] text-[#126B9A] font-bold border-l-2 border-[#126B9A] dark:bg-[#172A40] dark:text-[#38BDF8] dark:border-[#38BDF8]"
          : "text-[#42576B] hover:bg-[#F4F8FC] hover:text-[#162D43] dark:text-[#9EB5CA] dark:hover:bg-[#122031] dark:hover:text-white"
      }`}
    >
      {node.title}
    </Link>
  );
};

interface MedWikiSidebarProps {
  app: MedAppData;
  className?: string;
  onNavigate?: () => void;
}

const MedWikiSidebar: React.FC<MedWikiSidebarProps> = ({
  app,
  className = "",
  onNavigate,
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const inputId = `${app.id}-sidebar-search`;

  return (
    <div
      className={`flex flex-col h-full bg-white dark:bg-[#0F1B2B] border-r border-[#DCE7F2] dark:border-[#213750] p-4 overflow-y-auto ${className}`}
    >
      <div className="mb-5">
        <Link
          to={`/${app.slug}`}
          onClick={onNavigate}
          className="flex items-center gap-2.5 mb-4 group"
        >
          <img
            src={app.logo}
            alt={app.name}
            className="w-8 h-8 rounded-xl object-contain bg-[#F4F8FC] dark:bg-[#122031] p-1 border border-[#DCE7F2] dark:border-[#213750] shadow-xs"
          />
          <div>
            <span className="block text-base font-extrabold tracking-tight text-[#162D43] dark:text-white group-hover:text-[#126B9A]">
              {app.name}
            </span>
            <span className="block text-[11px] font-semibold text-[#52677C] dark:text-[#9EB5CA]">
              Clinical Reference
            </span>
          </div>
        </Link>
        <form
          role="search"
          className="relative"
          onSubmit={(event) => {
            event.preventDefault();
            navigate(
              `/${app.slug}/special-tests${
                query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""
              }`
            );
            onNavigate?.();
          }}
        >
          <label htmlFor={inputId} className="sr-only">
            Search {app.name} tests
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#126B9A] dark:text-[#38BDF8]" />
          <Input
            id={inputId}
            name="q"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${app.name} tests...`}
            className="pl-9 h-10 bg-[#F4F8FC] dark:bg-[#122031] border-[#DCE7F2] dark:border-[#213750] rounded-xl text-sm text-[#162D43] dark:text-white"
          />
        </form>
      </div>

      <nav className="flex-1" aria-label={`${app.name} sections`}>
        {getNavigation(app.id).map((node, idx) => (
          <NavTreeItem
            key={idx}
            node={node}
            appId={app.id}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      {app.id === "medortho" && (
        <div className="mt-4 pt-4 border-t border-[#DCE7F2] dark:border-[#213750] space-y-2">
          <Link
            to="/medanat"
            onClick={onNavigate}
            className="flex items-center gap-2 rounded-xl bg-[#EAF4F9] dark:bg-[#172A40] px-3 py-2.5 text-xs font-bold text-[#126B9A] dark:text-[#38BDF8] hover:opacity-90"
          >
            <Layers3 className="w-4 h-4 shrink-0" />
            Explore 3D Anatomy Atlas →
          </Link>
        </div>
      )}
    </div>
  );
};

export default MedWikiSidebar;
