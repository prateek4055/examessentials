import imageMetadata from "../data/imageMetadata.json";
import { relatedInCategory } from "@/lib/instrumentSeo.js";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { createPortal } from "react-dom";
import { 
  X,
  Clock,
  Shield,
  Stethoscope,
  BookOpen,
  ChevronRight,
  ChevronDown,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Lightbulb,
  Target,
  Activity,
} from "lucide-react";
import googlePlayBadge from "@/assets/google-play-badge.png";
import appStoreBadge from "@/assets/app-store-badge.png";
import { getAppBySlug } from "../../medical/data/medicalAppsData";
import { supabase } from "@/integrations/supabase/client";
import AdSensePlaceholder from "./AdSensePlaceholder";

export interface MedOrthoWikiArticle {
  id: string;
  category: string;
  title: string;
  content: string;
  references: string[];
  lastUpdated: string;
  app_id: string;
  description?: string;
  image?: string;
  evidence?: string;
  subCategory?: string;
  accuracy?: string;
  usedFor?: string;
  howTo?: string;
  result?: string;
  extra?: string;
  youtube?: string;
}

interface MedOrthoArticleProps {
  article: MedOrthoWikiArticle;
}

interface RelatedTestItem {
  id: string;
  title: string;
  category: string;
  image1?: string;
}

interface UntypedTableClient {
  from: (table: string) => {
    insert: (rows: Record<string, string>[]) => Promise<unknown>;
  };
}

function extractHeadings(content: string) {
  const lines = content.split(/\r?\n|\\n/);
  const headings: { id: string; title: string }[] = [];
  lines.forEach((line) => {
    const h2Match = line.match(/^##\s+(.+)$/);
    if (h2Match) {
      const title = h2Match[1].trim();
      const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      headings.push({ id, title });
    }
  });
  return headings;
}

// ─── STICKY TOC COMPONENT (Right Sidebar Desktop) ───
const StickyTOC: React.FC<{ content: string }> = ({ content }) => {
  const [activeId, setActiveId] = useState<string>("");
  const headings = useMemo(() => extractHeadings(content), [content]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "0px 0px -70% 0px" }
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <div className="rounded-2xl border border-[#DCE7F2] dark:border-[#213750] bg-white dark:bg-[#122031] p-4 shadow-xs">
      <h3 className="text-xs uppercase font-extrabold text-[#52677C] dark:text-[#9EB5CA] tracking-wider mb-3 flex items-center gap-2">
        <BookOpen className="w-3.5 h-3.5 text-[#126B9A] dark:text-[#38BDF8]" />
        On This Page
      </h3>
      <nav aria-label="Article sections" className="space-y-1">
        {headings.map((h) => {
          const isActive = activeId === h.id;
          return (
            <a
              key={h.id}
              href={`#${h.id}`}
              className={`block py-1.5 px-3 rounded-xl text-xs font-semibold transition-all duration-150 border-l-2 ${
                isActive
                  ? "bg-[#EAF4F9] text-[#126B9A] border-[#126B9A] font-bold dark:bg-[#172A40] dark:text-[#38BDF8] dark:border-[#38BDF8]"
                  : "text-[#52677C] dark:text-[#9EB5CA] border-transparent hover:bg-[#F4F8FC] hover:text-[#162D43] dark:hover:bg-[#172A40]/60 dark:hover:text-white"
              }`}
            >
              {h.title}
            </a>
          );
        })}
      </nav>
    </div>
  );
};

// ─── PORTAL WRAPPER ───
const RightSidebarPortal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [target, setTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const el = document.getElementById("wiki-right-sidebar-target");
    if (el) setTarget(el);
  }, []);

  if (!target) return null;
  return createPortal(children, target);
};

// Only display diagnostic values supplied by the source data.
const DiagnosticTable: React.FC<{ accuracy: string }> = ({ accuracy }) => {
  return (
    <div className="my-5 rounded-2xl border border-[#DCE7F2] dark:border-[#213750] bg-[#F4F8FC] dark:bg-[#0F1B2B] p-5 text-sm text-[#162D43] dark:text-[#E2ECF5]">
      <div
        className="prose prose-sm max-w-none dark:prose-invert prose-li:my-1 prose-strong:text-[#126B9A] dark:prose-strong:text-[#38BDF8]"
        dangerouslySetInnerHTML={{ __html: accuracy }}
      />
      <p className="mt-3 pt-3 border-t border-[#DCE7F2] dark:border-[#213750] text-xs text-[#52677C] dark:text-[#9EB5CA]">
        Accuracy varies by study population, examination technique, and reference standard. Review cited literature before clinical application.
      </p>
    </div>
  );
};

function getSectionIcon(sectionId: string) {
  if (sectionId.includes("used-for") || sectionId.includes("indication")) {
    return <Stethoscope className="w-4 h-4 text-[#126B9A] dark:text-[#38BDF8]" />;
  }
  if (sectionId.includes("how-to") || sectionId.includes("perform")) {
    return <ClipboardCheck className="w-4 h-4 text-[#126B9A] dark:text-[#38BDF8]" />;
  }
  if (sectionId.includes("interpretation") || sectionId.includes("result")) {
    return <Target className="w-4 h-4 text-[#126B9A] dark:text-[#38BDF8]" />;
  }
  if (sectionId.includes("accuracy")) {
    return <Activity className="w-4 h-4 text-[#126B9A] dark:text-[#38BDF8]" />;
  }
  return <Lightbulb className="w-4 h-4 text-[#126B9A] dark:text-[#38BDF8]" />;
}

// ─── CUSTOM CLINICAL MARKDOWN / HTML PARSER ───
const renderWikiContent = (
  content: string,
  accuracyHtml?: string,
  _title?: string,
  _category?: string,
  appPrimary?: string,
  appAccent?: string
) => {
  const lines = content.split(/\r?\n|\\n/);
  const elements: React.ReactNode[] = [];
  let paragraphBuffer: string[] = [];

  const renderTextWithLinks = (text: string) => {
    if (text.startsWith("![") && text.endsWith(")")) {
      return null;
    }

    if (/<[a-z]/i.test(text)) {
      const hasTable = /<table/i.test(text);
      const htmlBlock = (
        <span
          dangerouslySetInnerHTML={{ __html: text }}
          className="block prose prose-slate dark:prose-invert max-w-none text-[16px] leading-relaxed text-[#274059] dark:text-[#D5E1EC] prose-ul:space-y-2 prose-li:marker:text-[#126B9A] prose-strong:text-[#162D43] dark:prose-strong:text-white prose-table:text-sm"
        />
      );
      if (hasTable) {
        return <div className="my-4 overflow-x-auto rounded-xl border border-[#DCE7F2] dark:border-[#213750]">{htmlBlock}</div>;
      }
      return htmlBlock;
    }

    const parts = text.split(/(\[.*?\]\(.*?\))/g);
    return parts.map((part, i) => {
      const linkMatch = part.match(/\[(.*?)\]\((.*?)\)/);
      if (linkMatch) {
        return (
          <Link
            key={i}
            to={linkMatch[2]}
            className="hover:underline font-bold"
            style={{ color: appAccent || "#126B9A" }}
          >
            {linkMatch[1]}
          </Link>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  const flushParagraph = (key: number) => {
    if (paragraphBuffer.length > 0) {
      const text = paragraphBuffer.join(" ");
      if (
        !text.includes("Sensitivity:") &&
        !text.includes("Specificity:") &&
        !text.includes("Sensitivity</strong>") &&
        !text.includes("Specificity</strong>")
      ) {
        elements.push(
          <p
            key={`p-${key}`}
            className="mb-5 text-[#274059] dark:text-[#D5E1EC] leading-relaxed text-[16.5px] font-sans"
          >
            {renderTextWithLinks(text)}
          </p>
        );
      }
      paragraphBuffer = [];
    }
  };

  let elementKey = 0;
  let h2Count = 0;

  lines.forEach((line) => {
    const seeAlsoMatch =
      line.match(/^>\s+\*\*See Also:\*\*\s+(.+)$/i) ||
      line.match(/^>\s+See Also:\s+(.+)$/i);
    const blockquoteMatch = line.match(/^>\s+(.+)$/);
    const h2Match = line.match(/^##\s+(.+)$/);
    const h3Match = line.match(/^###\s+(.+)$/);

    if (seeAlsoMatch) {
      flushParagraph(elementKey++);
      elements.push(
        <div
          key={`see-also-${elementKey++}`}
          className="see-also-box my-6 p-4 border-l-4 rounded-r-2xl text-sm font-medium bg-[#EAF4F9] dark:bg-[#122031] border-[#126B9A] text-[#162D43] dark:text-white"
        >
          <span className="font-bold text-[#126B9A] dark:text-[#38BDF8]">See Also: </span>
          {renderTextWithLinks(seeAlsoMatch[1])}
        </div>
      );
    } else if (blockquoteMatch) {
      flushParagraph(elementKey++);
      elements.push(
        <blockquote
          key={`quote-${elementKey++}`}
          className="pl-4 border-l-4 border-[#DCE7F2] dark:border-[#213750] italic my-5 text-[#52677C] dark:text-[#9EB5CA] font-sans"
        >
          {renderTextWithLinks(blockquoteMatch[1])}
        </blockquote>
      );
    } else if (h2Match) {
      flushParagraph(elementKey++);
      const hTitle = h2Match[1].trim();
      const id = hTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

      // Subtle section pacing without mid-procedure distraction
      h2Count++;

      elements.push(
        <h2
          key={`h2-${elementKey++}`}
          id={id}
          className="text-xl sm:text-2xl font-extrabold mt-10 mb-4 pb-2.5 border-b border-[#DCE7F2] dark:border-[#213750] scroll-mt-24 text-[#162D43] dark:text-white font-sans flex items-center gap-2.5"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#EAF4F9] dark:bg-[#172A40]">
            {getSectionIcon(id)}
          </span>
          <span>{hTitle}</span>
        </h2>
      );

      if (id === "diagnostic-accuracy" && accuracyHtml) {
        elements.push(
          <DiagnosticTable key={`accuracy-table-${elementKey++}`} accuracy={accuracyHtml} />
        );
      }
    } else if (h3Match) {
      flushParagraph(elementKey++);
      const hTitle = h3Match[1].trim();
      const id = hTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      elements.push(
        <h3
          key={`h3-${elementKey++}`}
          id={id}
          className="text-lg font-bold mt-7 mb-3 text-[#162D43] dark:text-white scroll-mt-24 font-sans"
        >
          {hTitle}
        </h3>
      );
    } else if (line.trim() === "") {
      flushParagraph(elementKey++);
    } else {
      paragraphBuffer.push(line);
    }
  });

  flushParagraph(elementKey);
  return elements;
};

// ─── QUICK FACT SHEET COMPONENT ───
const FactSheetWidget: React.FC<{ article: MedOrthoWikiArticle }> = ({ article }) => {
  const stripHtml = (html?: string): string => {
    if (!html) return "";
    return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  };

  const cleanAccuracy = stripHtml(article.accuracy);

  return (
    <div className="p-5 bg-white dark:bg-[#122031] border border-[#DCE7F2] dark:border-[#213750] rounded-2xl shadow-xs text-left">
      <h3 className="font-extrabold text-xs text-[#162D43] dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2 border-b border-[#EAF2FA] dark:border-[#213750] pb-3">
        <Stethoscope className="w-4 h-4 text-[#126B9A] dark:text-[#38BDF8]" />
        Clinical Fact Sheet
      </h3>
      <div className="space-y-3 text-xs">
        <div className="flex justify-between items-center py-1 border-b border-[#EAF2FA] dark:border-[#213750]">
          <span className="text-[#52677C] dark:text-[#9EB5CA] font-medium">Joint Region</span>
          <span className="text-[#162D43] dark:text-white font-bold">{article.category}</span>
        </div>
        {article.subCategory && (
          <div className="flex justify-between items-center py-1 border-b border-[#EAF2FA] dark:border-[#213750] gap-2">
            <span className="text-[#52677C] dark:text-[#9EB5CA] font-medium shrink-0">Subcategory</span>
            <span
              className="text-[#162D43] dark:text-white font-bold text-right truncate max-w-[140px]"
              title={article.subCategory}
            >
              {article.subCategory}
            </span>
          </div>
        )}
        {article.evidence && (
          <div className="flex justify-between items-center py-1 border-b border-[#EAF2FA] dark:border-[#213750]">
            <span className="text-[#52677C] dark:text-[#9EB5CA] font-medium">Evidence Tier</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 font-bold capitalize text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-3 h-3" />
              {article.evidence}
            </span>
          </div>
        )}
        {cleanAccuracy && (
          <div className="flex flex-col pt-1 gap-1.5">
            <span className="text-[#52677C] dark:text-[#9EB5CA] font-medium">Diagnostic Value</span>
            <span className="text-[#162D43] dark:text-[#E2ECF5] font-semibold leading-relaxed p-2.5 rounded-xl bg-[#F4F8FC] dark:bg-[#0B1420] border border-[#DCE7F2] dark:border-[#213750]">
              {cleanAccuracy}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── FAQ ACCORDION SECTION ───
const FAQSection: React.FC<{ article: MedOrthoWikiArticle }> = ({ article }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const stripHtml = (html?: string): string => {
    if (!html) return "";
    return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  };

  const faqs = [];
  if (article.usedFor) {
    faqs.push({
      question: `What is the ${article.title} used for?`,
      answer: stripHtml(article.usedFor),
    });
  }
  if (article.howTo) {
    faqs.push({
      question: `How do you perform the ${article.title}?`,
      answer: stripHtml(article.howTo),
    });
  }
  if (article.result) {
    faqs.push({
      question: `What is a positive result for the ${article.title}?`,
      answer: stripHtml(article.result),
    });
  }
  const cleanAccuracy = stripHtml(article.accuracy);
  if (cleanAccuracy && cleanAccuracy.trim() !== "") {
    faqs.push({
      question: `What is the diagnostic accuracy of the ${article.title}?`,
      answer: cleanAccuracy,
    });
  }

  if (faqs.length === 0) return null;

  return (
    <div className="mt-12 pt-8 border-t border-[#DCE7F2] dark:border-[#213750]">
      <h2 className="text-2xl font-extrabold mb-5 text-[#162D43] dark:text-white flex items-center gap-2 font-sans">
        Frequently Asked Questions
      </h2>
      <div className="space-y-3">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              className="border border-[#DCE7F2] dark:border-[#213750] rounded-2xl overflow-hidden bg-white dark:bg-[#122031] transition-colors"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="w-full px-5 py-4 text-left font-bold text-[#162D43] dark:text-white flex justify-between items-center gap-4 hover:bg-[#F4F8FC] dark:hover:bg-[#172A40] transition-colors"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 text-[#126B9A] transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 pt-2 text-[#42576B] dark:text-[#C5D5E4] leading-relaxed text-sm border-t border-[#EAF2FA] dark:border-[#213750] bg-[#F4F8FC]/60 dark:bg-[#0B1420]/50 font-sans">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─── MAIN ARTICLE DETAIL PAGE COMPONENT ───
const MedOrthoArticle: React.FC<MedOrthoArticleProps> = ({ article }) => {
  const app = getAppBySlug(article.app_id || "medortho");
  const iosDialogRef = useRef<HTMLDialogElement>(null);
  const [iosEmail, setIosEmail] = useState("");
  const [isIosSubmitting, setIsIosSubmitting] = useState(false);
  const [isIosSubmitted, setIsIosSubmitted] = useState(false);
  const [relatedTests, setRelatedTests] = useState<RelatedTestItem[]>([]);

  const headings = extractHeadings(article.content);

  const openIosDialog = () => {
    setIsIosSubmitted(false);
    iosDialogRef.current?.showModal();
  };

  const closeIosDialog = () => {
    iosDialogRef.current?.close();
    setIosEmail("");
    setIsIosSubmitted(false);
  };

  const getReadingTime = (content: string) => {
    const words = content.split(/\s+/).length;
    return Math.max(2, Math.ceil(words / 160));
  };

  useEffect(() => {
    fetch("/medortho/tests/tests_data.json")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: RelatedTestItem[]) => {
        setRelatedTests(relatedInCategory(data, { id: article.id, category: article.category }, 'category', 4));
      })
      .catch((err) => console.error("Error loading related tests:", err));
  }, [article.id, article.category]);

  const readingTime = getReadingTime(article.content);
  const filename = article.image ? article.image.split("/").pop() : "";
  const heroImageUrl = filename ? `/medortho/tests/images/${filename}` : null;
  const imgMeta = filename
    ? imageMetadata[filename as keyof typeof imageMetadata]
    : undefined;

  return (
    <div className="text-left">
      {/* Right Sidebar Desktop Portal */}
      <RightSidebarPortal>
        <div className="space-y-6">
          <StickyTOC content={article.content} />
          <FactSheetWidget article={article} />

          <div className="p-5 rounded-2xl border border-[#DCE7F2] dark:border-[#213750] bg-gradient-to-br from-[#EAF4F9] to-white dark:from-[#122031] dark:to-[#172A40] text-left">
            <h3 className="font-extrabold text-sm mb-1.5 text-[#162D43] dark:text-white">
              Practice On Mobile
            </h3>
            <p className="text-xs text-[#52677C] dark:text-[#9EB5CA] mb-4 leading-relaxed">
              Unlock interactive Arcade drills, clinical cases, and offline surgical instruments on Android.
            </p>
            <a
              href="https://play.google.com/store/apps/details?id=com.prateek.orthoexam"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center w-full min-h-[40px] py-2 bg-[#126B9A] hover:bg-[#1B3A5C] text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
            >
              Get Android App
            </a>
          </div>

          <AdSensePlaceholder layout="sidebar" className="my-4" />
        </div>
      </RightSidebarPortal>

      {/* Main Clinical Reading Column */}
      <article className="mx-auto max-w-[68ch]">
        {/* Header Card */}
        <div className="mb-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-[#52677C] dark:text-[#9EB5CA] mb-4 font-semibold"
          >
            <Link to="/medortho" className="text-[#126B9A] dark:text-[#38BDF8] hover:underline">
              MedOrtho
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <Link
              to="/medortho/special-tests"
              className="text-[#126B9A] dark:text-[#38BDF8] hover:underline"
            >
              Special Tests
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <Link
              to={`/medortho/${article.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              className="text-[#126B9A] dark:text-[#38BDF8] hover:underline"
            >
              {article.category}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-[#162D43] dark:text-white font-bold truncate max-w-[200px]">
              {article.title}
            </span>
          </nav>

          <h1 className="text-3xl md:text-5xl font-extrabold mb-5 tracking-tight text-[#162D43] dark:text-white leading-[1.1]">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-y-2.5 gap-x-5 py-3.5 border-y border-[#DCE7F2] dark:border-[#213750] text-xs font-semibold text-[#52677C] dark:text-[#9EB5CA]">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#126B9A] dark:text-[#38BDF8]" />
              {readingTime} Min Read
            </span>
            <span className="flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#126B9A] dark:text-[#38BDF8]" />
              Region: <strong className="text-[#162D43] dark:text-white">{article.category}</strong>
            </span>
            {article.subCategory && (
              <span className="rounded-full bg-[#EAF4F9] dark:bg-[#172A40] px-2.5 py-0.5 text-[#126B9A] dark:text-[#38BDF8] font-bold">
                {article.subCategory}
              </span>
            )}
          </div>
        </div>

        {/* Hero Clinical Demonstration Image (Uncropped with intrinsic dimensions) */}
        {heroImageUrl && (
          <figure className="my-6">
            <div className="rounded-3xl overflow-hidden border border-[#DCE7F2] dark:border-[#213750] bg-white dark:bg-[#122031] p-3 shadow-sm">
              <img
                src={heroImageUrl}
                width={imgMeta?.width}
                height={imgMeta?.height}
                fetchPriority="high"
                decoding="async"
                alt={`${article.title} ${article.category} orthopedic special test demonstration`}
                className="w-full h-auto max-h-[480px] object-contain mx-auto block rounded-2xl bg-[#F4F8FC] dark:bg-[#0B1420]"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            </div>
            <figcaption className="mt-2.5 text-center text-xs text-[#52677C] dark:text-[#9EB5CA] font-medium">
              {article.title} clinical examination demonstration — {article.category} region.
            </figcaption>
          </figure>
        )}

        {/* Mobile Expandable Jump TOC (visible below xl breakpoint) */}
        {headings.length > 0 && (
          <details className="xl:hidden mb-6 rounded-2xl border border-[#DCE7F2] dark:border-[#213750] bg-white dark:bg-[#122031] p-4 shadow-xs group">
            <summary className="flex cursor-pointer list-none items-center justify-between font-bold text-sm text-[#162D43] dark:text-white">
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#126B9A] dark:text-[#38BDF8]" />
                Jump to Clinical Section
              </span>
              <ChevronDown className="w-4 h-4 text-[#126B9A] transition-transform group-open:rotate-180" />
            </summary>
            <nav aria-label="Mobile section navigation" className="mt-3 pt-3 border-t border-[#EAF2FA] dark:border-[#213750] grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {headings.map((h) => (
                <a
                  key={h.id}
                  href={`#${h.id}`}
                  className="rounded-xl px-3 py-2 text-xs font-semibold text-[#126B9A] dark:text-[#38BDF8] bg-[#F4F8FC] dark:bg-[#0B1420] hover:underline"
                >
                  {h.title}
                </a>
              ))}
            </nav>
          </details>
        )}

        {/* Main Content Body wrapped in crisp clinical surface card */}
        <div className="rounded-3xl border border-[#DCE7F2] dark:border-[#213750] bg-white dark:bg-[#122031] p-6 sm:p-8 shadow-xs">
          {renderWikiContent(
            article.content,
            article.accuracy,
            article.title,
            article.category,
            app?.theme.primary,
            app?.theme.accent
          )}
        </div>

        {/* Calm Bottom Ad Unit (after full clinical content) */}
        <div className="my-8 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-[#0d0d0d]">
          <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Advertisement
          </p>
          <AdSensePlaceholder layout="multiplex" className="my-0" />
        </div>

        {/* Mobile App CTA Banner */}
        <div
          id="download-cta"
          className="mt-10 p-6 sm:p-8 bg-gradient-to-br from-[#162D43] to-[#126B9A] rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 text-white shadow-lg"
        >
          <div className="flex items-start gap-4 text-left">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center flex-shrink-0">
              <Stethoscope className="w-6 h-6 text-sky-200" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-white mb-1">
                Practice Orthopedic Examination On Mobile
              </h3>
              <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed max-w-md">
                Download MedOrtho for interactive cases, Arcade Saga drills, and offline access to special tests &amp; 380 surgical instruments.
              </p>
            </div>
          </div>
          <div className="flex flex-row gap-3 items-center flex-shrink-0">
            <a
              href="https://play.google.com/store/apps/details?id=com.prateek.orthoexam"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:scale-105 transition-transform duration-200"
            >
              <img
                src={googlePlayBadge}
                alt="Get it on Google Play"
                className="h-12 w-auto object-contain"
              />
            </a>
            <button
              type="button"
              onClick={openIosDialog}
              className="hover:scale-105 transition-transform duration-200"
            >
              <img
                src={appStoreBadge}
                alt="Download on the App Store"
                className="h-10 w-auto object-contain"
              />
            </button>
          </div>
        </div>

        {/* Dynamic FAQ Accordion */}
        <FAQSection article={article} />

        {/* References */}
        {article.references && article.references.length > 0 && (
          <div className="mt-12 pt-8 border-t border-[#DCE7F2] dark:border-[#213750]">
            <h2 className="text-2xl font-extrabold mb-5 text-[#162D43] dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#126B9A] dark:text-[#38BDF8]" />
              References
            </h2>
            <ol className="list-decimal pl-5 space-y-2.5 text-[#52677C] dark:text-[#9EB5CA] text-sm">
              {article.references.map((ref, idx) => (
                <li key={idx} className="leading-relaxed pl-1">
                  {ref}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Related Tests Grid */}
        {relatedTests.length > 0 && (
          <div className="mt-14 pt-8 border-t border-[#DCE7F2] dark:border-[#213750]">
            <h2 className="text-2xl font-extrabold mb-6 text-[#162D43] dark:text-white flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-[#126B9A] dark:text-[#38BDF8]" />
              More {article.category} Special Tests
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {relatedTests.map((t) => {
                const rSlug = (t.title || "")
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/(^-|-$)/g, "");
                const rFilename = t.image1 ? t.image1.split("/").pop() : "";
                const rImgUrl = rFilename ? `/medortho/tests/images/${rFilename}` : null;

                return (
                  <Link
                    key={t.id}
                    to={`/medortho/tests/${rSlug}`}
                    className="group flex flex-col h-full bg-white dark:bg-[#122031] border border-[#DCE7F2] dark:border-[#213750] rounded-2xl overflow-hidden shadow-xs hover:border-[#126B9A] hover:shadow-md transition-all duration-200"
                  >
                    <div className="relative h-28 bg-[#F4F8FC] dark:bg-[#0B1420] overflow-hidden flex items-center justify-center p-2">
                      {rImgUrl ? (
                        <img
                          src={rImgUrl}
                          alt={t.title}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <Stethoscope className="w-5 h-5 text-[#126B9A]/50" />
                      )}
                    </div>
                    <div className="p-3.5 flex-grow flex flex-col">
                      <span className="text-[10px] font-bold uppercase tracking-wider mb-1 block text-[#126B9A] dark:text-[#38BDF8]">
                        {t.category}
                      </span>
                      <h3 className="font-bold text-xs sm:text-sm text-[#162D43] dark:text-white line-clamp-2 leading-snug group-hover:text-[#126B9A] dark:group-hover:text-[#38BDF8]">
                        {t.title}
                      </h3>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </article>

      {/* Native Accessible iOS Coming Soon Dialog */}
      <dialog
        ref={iosDialogRef}
        aria-labelledby="mo-article-ios-title"
        onClick={(e) => {
          if (e.target === iosDialogRef.current) closeIosDialog();
        }}
        className="w-full max-w-md rounded-3xl border border-[#DCE7F2] bg-white p-8 text-[#162D43] shadow-2xl backdrop:bg-slate-900/60 backdrop:backdrop-blur-sm"
      >
        <button
          type="button"
          onClick={closeIosDialog}
          aria-label="Close iOS notification dialog"
          className="absolute top-4 right-4 grid h-9 w-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>

        {!isIosSubmitted ? (
          <div className="text-center">
            <h3 id="mo-article-ios-title" className="text-2xl font-extrabold text-[#162D43]">
              iOS Version Coming Soon
            </h3>
            <p className="mt-2 text-sm text-[#52677C] leading-relaxed">
              Our team is bringing MedOrtho to iPhone and iPad. Leave your email to be notified when it goes live.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!iosEmail) return;
                setIsIosSubmitting(true);
                try {
                  await (supabase as unknown as UntypedTableClient)
                    .from("ios_notifications")
                    .insert([{ email: iosEmail, app_id: "medortho", app_name: "MedOrtho" }]);
                } catch {
                  // Ignore offline/preview RLS error
                } finally {
                  setIsIosSubmitting(false);
                  setIsIosSubmitted(true);
                }
              }}
              className="mt-6 space-y-3"
            >
              <label htmlFor="mo-article-ios-email" className="sr-only">
                Email address for iOS release updates
              </label>
              <input
                id="mo-article-ios-email"
                type="email"
                required
                autoComplete="email"
                value={iosEmail}
                onChange={(e) => setIosEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 w-full rounded-xl border border-[#DCE7F2] px-4 text-center text-sm text-[#162D43] focus:border-[#126B9A] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isIosSubmitting}
                className="w-full h-12 rounded-xl bg-[#126B9A] hover:bg-[#1B3A5C] text-white font-bold text-sm transition-colors disabled:opacity-50"
              >
                {isIosSubmitting ? "Saving..." : "Get Notified on Release"}
              </button>
            </form>
          </div>
        ) : (
          <div className="py-4 text-center">
            <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <Check className="h-6 w-6" />
            </div>
            <h4 className="text-xl font-extrabold text-[#162D43]">You&apos;re on the list!</h4>
            <p className="mt-2 text-sm text-[#52677C]">
              Thank you! We will email <strong>{iosEmail}</strong> as soon as MedOrtho launches on iOS.
            </p>
          </div>
        )}
      </dialog>
    </div>
  );
};

export default MedOrthoArticle;
