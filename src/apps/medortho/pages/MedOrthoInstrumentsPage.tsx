import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search, Wrench } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import { instrumentIndexFaqs, instrumentIndexSeo } from "@/lib/instrumentSeo.js";
import {
  fetchInstrumentsDataset,
  getInstrumentImageUrl,
  normalizeList,
  slugifyInstrument,
  type InstrumentsDataset,
} from "../data/instrumentsIndex";

export default function MedOrthoInstrumentsPage() {
  const [dataset, setDataset] = useState<InstrumentsDataset | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | "all">("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetchInstrumentsDataset()
      .then(setDataset)
      .catch(() => setDataset(null));
  }, []);

  const categoryMap = useMemo(() => {
    const map = new Map<number, string>();
    dataset?.categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [dataset]);

  const filtered = useMemo(() => {
    if (!dataset) return [];
    const q = query.trim().toLowerCase();
    return dataset.instruments.filter((inst) => {
      if (selectedCategory !== "all" && inst.categoryId !== selectedCategory) return false;
      if (!q) return true;
      return (
        inst.name.toLowerCase().includes(q) ||
        inst.description.toLowerCase().includes(q) ||
        normalizeList(inst.uses).some((u) => u.toLowerCase().includes(q))
      );
    });
  }, [dataset, selectedCategory, query]);

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-[#162d43] dark:bg-black dark:text-white">
      <SEOHead {...instrumentIndexSeo} isInternational skipDefaultKeywords structuredData={[{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: instrumentIndexSeo.title, description: instrumentIndexSeo.description, url: instrumentIndexSeo.canonical }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: instrumentIndexFaqs.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) }]} />
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-black/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            to="/medortho"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#126b9a] hover:underline dark:text-[#38bdf8]"
          >
            <ArrowLeft className="h-4 w-4" />
            MedOrtho Home
          </Link>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Surgical Instruments Atlas
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8 max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#126b9a]/20 bg-[#eaf2fa] px-3 py-1 text-xs font-semibold text-[#126b9a] dark:border-[#38bdf8]/30 dark:bg-[#0d1b2a] dark:text-[#38bdf8]">
            <Wrench className="h-3.5 w-3.5" />
            {dataset ? `${dataset.instruments.length} Surgical Instruments` : "Surgical Instruments"}
          </div>
          <h1 className="mb-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Orthopedic &amp; General Surgical Instruments
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Browse every surgical instrument with high-resolution images, anatomical uses, parts,
            and clinical pearls for MBBS, MS Orthopedics, and OT viva preparation.
          </p>
        </div>

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search instruments (e.g., Rongeur, Forceps, Saw)..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#126b9a] dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white dark:focus:border-[#38bdf8]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === "all"
                  ? "bg-[#126b9a] text-white dark:bg-[#38bdf8] dark:text-black"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-slate-300"
              }`}
            >
              All
            </button>
            {dataset?.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat.id
                    ? "bg-[#126b9a] text-white dark:bg-[#38bdf8] dark:text-black"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-slate-300"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((inst) => {
            const imgUrl = getInstrumentImageUrl(inst.imageName);
            const slug = slugifyInstrument(inst.name);
            return (
              <Link
                key={inst.id}
                to={`/medortho/instruments/${slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-[#0d0d0d]"
              >
                <div className="mb-3 flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-slate-50 p-3 dark:bg-black">
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={`${inst.name} surgical instrument`}
                      title={inst.name}
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <Wrench className="h-10 w-10 text-slate-300" />
                  )}
                </div>
                <span className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#126b9a] dark:text-[#38bdf8]">
                  {categoryMap.get(inst.categoryId) ?? "Surgical Tool"}
                </span>
                <h2 className="mb-1.5 text-base font-bold leading-snug group-hover:text-[#126b9a] dark:group-hover:text-[#38bdf8]">
                  {inst.name}
                </h2>
                <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {inst.description}
                </p>
              </Link>
            );
          })}
        </div>

        <section className="mt-14 max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/10 dark:bg-[#0d0d0d]" aria-labelledby="instrument-faq">
          <h2 id="instrument-faq" className="mb-4 text-xl font-bold">Surgical instruments: common questions</h2>
          <div className="space-y-4">
            {instrumentIndexFaqs.map((faq) => (
              <div key={faq.question}><h3 className="font-semibold">{faq.question}</h3><p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{faq.answer}</p></div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
