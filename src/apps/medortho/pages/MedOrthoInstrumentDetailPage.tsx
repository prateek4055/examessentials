import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Lightbulb, Wrench } from "lucide-react";
import AdSensePlaceholder from "../components/AdSensePlaceholder";
import SEOHead from "@/components/SEOHead";
import { instrumentSeo, relatedInCategory } from "@/lib/instrumentSeo.js";
import {
  fetchInstrumentsDataset,
  getInstrumentImageUrl,
  normalizeList,
  slugifyInstrument,
  type InstrumentsDataset,
} from "../data/instrumentsIndex";

export default function MedOrthoInstrumentDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [dataset, setDataset] = useState<InstrumentsDataset | null>(null);

  useEffect(() => {
    fetchInstrumentsDataset()
      .then(setDataset)
      .catch(() => setDataset(null));
  }, []);

  const instrument = useMemo(() => {
    if (!dataset || !slug) return null;
    return dataset.instruments.find((i) => slugifyInstrument(i.name) === slug) ?? null;
  }, [dataset, slug]);

  const categoryName = useMemo(() => {
    if (!dataset || !instrument) return "Surgical Instruments";
    return dataset.categories.find((c) => c.id === instrument.categoryId)?.name ?? "Surgical Instruments";
  }, [dataset, instrument]);

  const groupName = useMemo(() => {
    if (!dataset || !instrument) return "";
    return dataset.groups.find((g) => g.id === instrument.groupId)?.name ?? "";
  }, [dataset, instrument]);

  const related = useMemo(() => {
    if (!dataset || !instrument) return [];
    return relatedInCategory(dataset.instruments, instrument, 'categoryId', 6);
  }, [dataset, instrument]);

  if (!dataset) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7fb] text-sm text-slate-500 dark:bg-black dark:text-slate-400">
        Loading surgical instrument...
      </div>
    );
  }

  if (!instrument) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f5f7fb] px-4 text-center dark:bg-black dark:text-white">
        <h1 className="text-2xl font-bold">Instrument Not Found</h1>
        <SEOHead title="Instrument Not Found | MedOrtho" description="Browse the MedOrtho surgical instrument directory." noIndex isInternational />
        <Link
          to="/medortho/instruments"
          className="rounded-xl bg-[#126b9a] px-4 py-2 text-sm font-semibold text-white"
        >
          Browse All Surgical Instruments
        </Link>
      </div>
    );
  }

  const imgUrl = getInstrumentImageUrl(instrument.imageName);
  const seo = instrumentSeo({ ...instrument, categoryName });

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-[#162d43] dark:bg-black dark:text-white">
      <SEOHead title={seo.title} description={seo.description} canonical={seo.canonical} ogImage={seo.image} structuredData={seo.schemas} isInternational skipDefaultKeywords />
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-black/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            to="/medortho/instruments"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#126b9a] hover:underline dark:text-[#38bdf8]"
          >
            <ArrowLeft className="h-4 w-4" />
            All Surgical Instruments
          </Link>
          <span className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
            {categoryName}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/medortho" className="hover:underline">MedOrtho</Link>
          <span>/</span>
          <Link to="/medortho/instruments" className="hover:underline">Surgical Instruments</Link>
          <span>/</span>
          <span className="font-semibold text-[#162d43] dark:text-white">{instrument.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Primary Focused Reading Column */}
          <div className="space-y-6 lg:col-span-8">
            <article className="grid grid-cols-1 gap-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#0d0d0d] md:grid-cols-12 md:p-8">
              <div className="md:col-span-5">
                <figure className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 p-6 dark:border-white/10 dark:bg-black">
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={`${instrument.name} — ${categoryName} surgical instrument`}
                      title={instrument.name}
                      loading="eager"
                      fetchPriority="high"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-sm text-slate-500"><Wrench className="mx-auto mb-3 h-16 w-16 text-slate-300" />Reference image not yet available.</div>
                  )}
                </figure>
              </div>

              <div className="flex flex-col justify-center md:col-span-7">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#eaf2fa] px-3 py-1 text-xs font-semibold text-[#126b9a] dark:bg-[#0d1b2a] dark:text-[#38bdf8]">
                    {categoryName}
                  </span>
                  {groupName && (
                    <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 dark:border-white/15 dark:text-slate-300">
                      {groupName}
                    </span>
                  )}
                </div>

                <h1 className="mb-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {instrument.name}
                </h1>
                <p className="mb-4 text-base leading-relaxed text-slate-700 dark:text-slate-300">
                  {instrument.description}
                </p>
                {instrument.detailedDescription && (
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {instrument.detailedDescription}
                  </p>
                )}
              </div>
            </article>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {normalizeList(instrument.uses).length > 0 && (
                <section className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/10 dark:bg-[#0d0d0d]">
                  <h2 className="mb-3 text-lg font-bold">Clinical Uses</h2>
                  <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    {normalizeList(instrument.uses).map((u, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#126b9a] dark:text-[#38bdf8]" />
                        <span>{u}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {normalizeList(instrument.parts).length > 0 && (
                <section className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/10 dark:bg-[#0d0d0d]">
                  <h2 className="mb-3 text-lg font-bold">Key Parts &amp; Anatomy</h2>
                  <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                    {normalizeList(instrument.parts).map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {instrument.clinicalTip && (
              <section className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5 dark:border-amber-500/30 dark:bg-amber-950/30">
                <div className="mb-1.5 flex items-center gap-2 text-sm font-bold text-amber-800 dark:text-amber-300">
                  <Lightbulb className="h-4 w-4" />
                  Clinical &amp; Viva Tip
                </div>
                <p className="text-sm leading-relaxed text-amber-900 dark:text-amber-100">
                  {instrument.clinicalTip}
                </p>
              </section>
            )}

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/10 dark:bg-[#0d0d0d]" aria-labelledby="instrument-faq">
              <h2 id="instrument-faq" className="mb-4 text-lg font-bold">Common questions about {instrument.name}</h2>
              <div className="space-y-4">{seo.faqs.map((faq) => <div key={faq.question}><h3 className="font-semibold">{faq.question}</h3><p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{faq.answer}</p></div>)}</div>
            </section>

            {/* Calm Bottom Ad Slot (below clinical content, never interrupting reading) */}
            <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-[#0d0d0d]">
              <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Advertisement
              </p>
              <AdSensePlaceholder layout="multiplex" className="my-0" />
            </div>
          </div>

          {/* Dedicated Sticky Sidebar (Quick Specs + Non-Intrusive Sidebar Ad) */}
          <aside className="space-y-6 lg:sticky lg:top-20 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0d0d0d]">
              <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Quick Reference
              </h2>
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-2 border-b border-slate-100 pb-2 dark:border-white/10">
                  <dt className="text-slate-500 dark:text-slate-400">Category</dt>
                  <dd className="text-right font-semibold">{categoryName}</dd>
                </div>
                {groupName && (
                  <div className="flex justify-between gap-2 border-b border-slate-100 pb-2 dark:border-white/10">
                    <dt className="text-slate-500 dark:text-slate-400">Group</dt>
                    <dd className="text-right font-semibold">{groupName}</dd>
                  </div>
                )}
                {instrument.mechanism && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">Mechanism</dt>
                    <dd className="text-right font-semibold">{instrument.mechanism}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 dark:border-white/10 dark:bg-[#0d0d0d]">
              <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Advertisement
              </p>
              <AdSensePlaceholder layout="sidebar" className="my-0" />
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-xl font-bold">More in {categoryName}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => {
                const relImg = getInstrumentImageUrl(item.imageName);
                return (
                  <Link
                    key={item.id}
                    to={`/medortho/instruments/${slugifyInstrument(item.name)}`}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 transition hover:shadow-md dark:border-white/10 dark:bg-[#0d0d0d]"
                  >
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50 p-1.5 dark:bg-black">
                      {relImg && (
                        <img
                          src={relImg}
                          alt={`${item.name} surgical instrument`}
                          loading="lazy"
                          className="h-full w-full object-contain"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold">{item.name}</div>
                      <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {item.description}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
