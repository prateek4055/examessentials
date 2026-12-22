import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Stethoscope,
  CheckCircle2,
  X,
  ArrowRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";

interface TestItem {
  id: string;
  category: string;
  subCategory?: string;
  title: string;
  evidence?: string;
  usedFor?: string;
  howTo?: string;
  result?: string;
  accuracy?: string;
  image1?: string;
  youtube?: string;
}

interface MedOrthoSpecialTestsIndexProps {
  initialCategory?: string;
  isCategoryLocked?: boolean;
}

const CATEGORIES_MAPPING: Record<string, string> = {
  shoulder: "Shoulder",
  knee: "Knee",
  hip: "Hip",
  spine: "Spine",
  elbow: "Elbow",
  "wrist-hand": "Wrist & Hand",
  wrist: "Wrist & Hand",
  "ankle-foot": "Ankle & Foot",
  ankle: "Ankle & Foot",
  neurological: "Neurological",
};

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Shoulder:
    "Clinical shoulder examinations including tests for rotator cuff tears, subacromial impingement syndrome, labral tears (SLAP), and shoulder instability.",
  Knee:
    "Diagnostic tests for anterior cruciate ligament (ACL) tears, posterior cruciate ligament (PCL) injuries, meniscal tears, and patellofemoral pain syndrome.",
  Spine:
    "Physical assessments for cervical radiculopathy, lumbar disc herniation, sciatica, and sacroiliac joint dysfunction.",
  Hip:
    "Diagnostic examination guides for hip labral tears, femoroacetabular impingement (FAI), and hip joint pathology.",
  Elbow:
    "Tests for lateral epicondylitis (tennis elbow), medial epicondylitis (golfer's elbow), and ulnar collateral ligament instability.",
  "Wrist & Hand":
    "Clinical examinations for carpal tunnel syndrome, De Quervain's tenosynovitis, scaphoid evaluation, and TFCC lesions.",
  "Ankle & Foot":
    "Tests for Achilles tendon rupture, ankle sprains/instability, syndesmotic injury, and plantar fasciitis.",
  Neurological:
    "Neurological and nerve entrapment signs including thoracic outlet syndrome (TOS), tarsal tunnel, and peripheral nerve tension tests.",
  All:
    "Browse all orthopedic special tests in the MedOrtho clinical web library. Filter by joint region, test name, or indication.",
};

function slugifyTitle(title: string) {
  return (title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function stripTags(html?: string) {
  return (html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&deg;/g, "°")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

const MedOrthoSpecialTestsIndex: React.FC<MedOrthoSpecialTestsIndexProps> = ({
  initialCategory = "All",
  isCategoryLocked = false,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tests, setTests] = useState<TestItem[]>([]);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const itemsPerPage = 12;

  useEffect(() => {
    setSelectedCategory(initialCategory);
    setCurrentPage(1);
  }, [initialCategory]);

  useEffect(() => {
    setSearchQuery(searchParams.get("q") || "");
    setCurrentPage(1);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    fetch("/medortho/tests/tests_data.json")
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Failed to load tests");
      })
      .then((data: TestItem[]) => {
        const seen = new Set<string>();
        const unique: TestItem[] = [];
        for (const item of data) {
          const slug = slugifyTitle(item.title);
          if (!slug || seen.has(slug)) continue;
          seen.add(slug);
          unique.push(item);
        }
        setTests(unique);
      })
      .catch((err) => console.error("Error loading tests_data.json:", err))
      .finally(() => setLoading(false));
  }, []);

  const getCategoryCount = (catName: string) => {
    if (!tests || tests.length === 0) return 0;
    const cat = catName.toLowerCase();
    if (cat === "all") return tests.length;
    if (cat === "neurological") {
      return tests.filter(
        (t) =>
          (t.subCategory && t.subCategory.toLowerCase().includes("neuro")) ||
          (t.category && t.category.toLowerCase().includes("neuro"))
      ).length;
    }
    const targetCat = CATEGORIES_MAPPING[cat] || cat;
    return tests.filter(
      (t) => t.category.toLowerCase() === targetCat.toLowerCase()
    ).length;
  };

  const getFilteredTests = () => {
    let list = tests;

    const cat = selectedCategory.toLowerCase();
    if (cat !== "all") {
      if (cat === "neurological") {
        list = list.filter(
          (t) =>
            (t.subCategory && t.subCategory.toLowerCase().includes("neuro")) ||
            (t.category && t.category.toLowerCase().includes("neuro"))
        );
      } else {
        const targetCat = CATEGORIES_MAPPING[cat] || cat;
        list = list.filter(
          (t) => t.category.toLowerCase() === targetCat.toLowerCase()
        );
      }
    }

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          (t.title || "").toLowerCase().includes(q) ||
          (t.category || "").toLowerCase().includes(q) ||
          (t.subCategory || "").toLowerCase().includes(q) ||
          (t.usedFor || "").toLowerCase().includes(q)
      );
    }

    return list;
  };

  const filteredTests = getFilteredTests();
  const totalPages = Math.ceil(filteredTests.length / itemsPerPage);
  const paginatedTests = filteredTests.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const categoryFilters = [
    "All",
    "Shoulder",
    "Knee",
    "Spine",
    "Hip",
    "Elbow",
    "Wrist & Hand",
    "Ankle & Foot",
    "Neurological",
  ];

  const currentCategoryDesc =
    CATEGORY_DESCRIPTIONS[selectedCategory] || CATEGORY_DESCRIPTIONS["All"];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32" role="status">
        <div className="h-11 w-11 animate-spin rounded-full border-2 border-[#DCE7F2] border-t-[#126B9A]" />
        <p className="mt-4 text-sm font-semibold text-[#52677C] dark:text-[#9EB5CA]">
          Loading clinical directory…
        </p>
      </div>
    );
  }

  return (
    <div className="py-4">
      {/* Directory Header */}
      <div className="mb-8 text-left">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#DCE7F2] dark:border-[#213750] bg-white dark:bg-[#122031] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#126B9A] dark:text-[#38BDF8]">
          <Stethoscope className="h-3.5 w-3.5" />
          {filteredTests.length} Special Tests
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold mb-3 tracking-tight text-[#162D43] dark:text-white leading-tight">
          {selectedCategory === "All"
            ? "Orthopedic Special Tests"
            : `${selectedCategory} Examination`}
        </h1>
        <p className="text-[#52677C] dark:text-[#9EB5CA] text-base md:text-lg max-w-3xl leading-relaxed">
          {currentCategoryDesc}
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-5 mb-9">
        <div className="relative max-w-lg">
          <label htmlFor="directory-test-search" className="sr-only">
            Search special tests by name or pathology
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#126B9A] dark:text-[#38BDF8]" />
          <Input
            id="directory-test-search"
            type="search"
            value={searchQuery}
            onChange={(e) => {
              const val = e.target.value;
              setSearchQuery(val);
              setCurrentPage(1);
              setSearchParams(val ? { q: val } : {}, { replace: true });
            }}
            placeholder="Search tests by name or pathology…"
            className="pl-10 pr-10 h-12 bg-white dark:bg-[#122031] border-[#DCE7F2] dark:border-[#213750] rounded-2xl text-[#162D43] dark:text-white shadow-xs focus-visible:ring-2 focus-visible:ring-[#25ADD0]/30"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSearchParams({}, { replace: true });
              }}
              aria-label="Clear search filter"
              className="absolute right-3 top-1/2 -translate-y-1/2 grid h-7 w-7 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category Pills */}
        {!isCategoryLocked && (
          <div className="flex flex-wrap gap-2">
            {categoryFilters.map((cat) => {
              const count = getCategoryCount(cat);
              const isSelected =
                selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setCurrentPage(1);
                  }}
                  aria-pressed={isSelected}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
                    isSelected
                      ? "bg-[#126B9A] text-white border-[#126B9A] shadow-sm"
                      : "bg-white text-[#42576B] border-[#DCE7F2] hover:border-[#126B9A]/50 hover:text-[#162D43] dark:bg-[#122031] dark:text-[#9EB5CA] dark:border-[#213750]"
                  }`}
                >
                  {cat}{" "}
                  <span
                    className={`ml-1 font-semibold ${
                      isSelected ? "text-sky-100" : "text-[#647B91]"
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Results Grid */}
      {paginatedTests.length > 0 ? (
        <>
          <div
            id="all-tests"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10"
          >
            {paginatedTests.map((t, index) => {
              const testSlug = slugifyTitle(t.title);
              const filename = t.image1 ? t.image1.split("/").pop() : "";
              const imgUrl = filename
                ? `/medortho/tests/images/${filename}`
                : null;
              const cleanUsedFor = stripTags(t.usedFor);
              const hasEvidence =
                Boolean(t.accuracy) &&
                (t.accuracy!.toLowerCase().includes("sens") ||
                  t.accuracy!.toLowerCase().includes("spec"));

              return (
                <Link
                  key={t.id}
                  to={`/medortho/tests/${testSlug}`}
                  className="group flex flex-col h-full bg-white dark:bg-[#122031] border border-[#DCE7F2] dark:border-[#213750] rounded-3xl overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-0.5 hover:border-[#126B9A] transition-all duration-300"
                >
                  {/* Uncropped Illustration Frame */}
                  <div className="relative aspect-[16/10] bg-[#F4F8FC] dark:bg-[#0B1420] overflow-hidden flex items-center justify-center p-3">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={`${t.title} demonstration`}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                        loading={index === 0 ? "eager" : "lazy"}
                        fetchPriority={index === 0 ? "high" : "auto"}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                          const fallbackNode = e.currentTarget.parentNode?.querySelector(
                            ".fallback-graphic"
                          );
                          if (fallbackNode)
                            (fallbackNode as HTMLElement).style.display = "flex";
                        }}
                      />
                    ) : null}

                    <div
                      className={`fallback-graphic absolute inset-0 bg-[#EAF4F9] dark:bg-[#122031] flex flex-col items-center justify-center p-6 ${
                        imgUrl ? "hidden" : "flex"
                      }`}
                    >
                      <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#172A40] text-[#126B9A] dark:text-[#38BDF8] flex items-center justify-center mb-2 shadow-xs">
                        <Stethoscope className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#162D43] dark:text-[#9EB5CA]">
                        {t.category} Examination
                      </span>
                    </div>

                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 dark:bg-[#122031]/95 text-[#126B9A] dark:text-[#38BDF8] border border-[#DCE7F2] dark:border-[#213750] shadow-xs">
                      {t.subCategory || t.category}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex flex-col flex-grow">
                    <h2 className="font-extrabold text-lg text-[#162D43] dark:text-white mb-2 line-clamp-2 leading-snug group-hover:text-[#126B9A] dark:group-hover:text-[#38BDF8] transition-colors">
                      {t.title}
                    </h2>
                    <p className="text-[#52677C] dark:text-[#9EB5CA] text-xs leading-relaxed line-clamp-3 mb-4">
                      {cleanUsedFor ||
                        `Clinical orthopedic maneuver for evaluating the ${t.category} region.`}
                    </p>

                    <div className="mt-auto pt-3 border-t border-[#EAF2FA] dark:border-[#213750] flex items-center justify-between gap-2">
                      {hasEvidence ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          Accuracy Data
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-[#52677C] dark:text-[#9EB5CA]">
                          {t.category}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#126B9A] dark:text-[#38BDF8]">
                        View <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Pagination Controls (Accessible 42px+ targets) */}
          {totalPages > 1 && (
            <nav
              aria-label="Special tests pagination"
              className="flex flex-wrap items-center justify-center gap-2 pb-12"
            >
              <button
                type="button"
                aria-label="Previous page"
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="min-h-[42px] min-w-[42px] rounded-xl border border-[#DCE7F2] dark:border-[#213750] bg-white dark:bg-[#122031] flex items-center justify-center text-[#162D43] dark:text-white hover:border-[#126B9A] disabled:opacity-40"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                if (
                  pageNum === 1 ||
                  pageNum === totalPages ||
                  Math.abs(pageNum - currentPage) <= 1
                ) {
                  return (
                    <button
                      type="button"
                      key={pageNum}
                      aria-label={`Page ${pageNum}`}
                      aria-current={currentPage === pageNum ? "page" : undefined}
                      onClick={() => handlePageChange(pageNum)}
                      className={`min-h-[42px] min-w-[42px] px-3 rounded-xl font-bold text-sm transition-all ${
                        currentPage === pageNum
                          ? "bg-[#126B9A] text-white shadow-sm"
                          : "border border-[#DCE7F2] dark:border-[#213750] bg-white dark:bg-[#122031] text-[#42576B] dark:text-[#9EB5CA] hover:border-[#126B9A]"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                } else if (pageNum === 2 || pageNum === totalPages - 1) {
                  return (
                    <span key={pageNum} className="text-[#52677C] px-1">
                      …
                    </span>
                  );
                }
                return null;
              })}

              <button
                type="button"
                aria-label="Next page"
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="min-h-[42px] min-w-[42px] rounded-xl border border-[#DCE7F2] dark:border-[#213750] bg-white dark:bg-[#122031] flex items-center justify-center text-[#162D43] dark:text-white hover:border-[#126B9A] disabled:opacity-40"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </nav>
          )}
        </>
      ) : (
        <div className="text-center py-20 bg-white dark:bg-[#122031] border border-dashed border-[#DCE7F2] dark:border-[#213750] rounded-3xl p-6">
          <Stethoscope className="w-10 h-10 text-[#126B9A]/40 mx-auto mb-4" />
          <h2 className="text-xl font-extrabold text-[#162D43] dark:text-white mb-2">
            No tests match search criteria
          </h2>
          <p className="text-[#52677C] dark:text-[#9EB5CA] max-w-sm mx-auto text-sm">
            Try correcting the spelling or clearing filters to browse all clinical tests.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
              setSearchParams({}, { replace: true });
            }}
            className="mt-6 min-h-[40px] px-6 py-2 bg-[#126B9A] text-white text-xs font-bold rounded-full transition-all hover:bg-[#1B3A5C]"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default MedOrthoSpecialTestsIndex;
