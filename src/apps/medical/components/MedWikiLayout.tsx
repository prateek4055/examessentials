import React, { useState } from "react";
import { Menu, X, ArrowLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import MedWikiSidebar from "./MedWikiSidebar";
import { MedAppData } from "../data/medicalAppsData";
import AnchorAd from "../../medortho/components/AnchorAd";

interface MedWikiLayoutProps {
  app: MedAppData;
  children: React.ReactNode;
}

const MedWikiLayout: React.FC<MedWikiLayoutProps> = ({ app, children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const appStoreHref =
    app.playStoreLink ||
    "https://play.google.com/store/apps/details?id=com.prateek.orthoexam";

  return (
    <div className="min-h-screen bg-[#F4F8FC] dark:bg-[#0B1420] text-[#162D43] dark:text-[#F1F6FB] flex flex-col font-sans">
      {/* Keyboard Skip Link */}
      <a
        href="#wiki-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-xl focus:bg-[#162D43] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        Skip to clinical content
      </a>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-white/90 dark:bg-[#0F1B2B]/90 backdrop-blur-md border-b border-[#DCE7F2] dark:border-[#213750] px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open region navigation menu"
            onClick={() => setIsSidebarOpen(true)}
            className="min-h-[40px] min-w-[40px] rounded-xl text-[#162D43] dark:text-white hover:bg-[#EAF2FA]"
          >
            <Menu className="w-5 h-5" />
          </Button>
          <Link to={`/${app.slug}`} className="flex items-center gap-2 min-w-0">
            <img
              src={app.logo}
              alt={app.name}
              className="w-7 h-7 rounded-lg object-contain bg-white border border-[#DCE7F2] p-0.5 shrink-0"
            />
            <span className="font-extrabold text-base tracking-tight truncate text-[#162D43] dark:text-white">
              {app.name} <span className="text-[#126B9A] dark:text-[#38BDF8]">Library</span>
            </span>
          </Link>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {app.published && (
            <a
              href={appStoreHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-[#126B9A] px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#1B3A5C]"
            >
              App <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Back to ${app.name} hub`}
            onClick={() => navigate(`/${app.slug}`)}
            className="min-h-[40px] min-w-[40px] rounded-xl text-[#52677C] dark:text-[#9EB5CA]"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-[#0B1420]/55 backdrop-blur-xs z-50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <aside
        aria-label={`${app.name} mobile drawer navigation`}
        className={`fixed inset-y-0 left-0 w-72 bg-white dark:bg-[#0F1B2B] z-50 transform transition-transform duration-300 ease-in-out lg:hidden shadow-2xl ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="absolute top-3.5 right-3.5 z-10">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close navigation menu"
            onClick={() => setIsSidebarOpen(false)}
            className="min-h-[40px] min-w-[40px] rounded-xl"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
        <MedWikiSidebar
          app={app}
          onNavigate={() => setIsSidebarOpen(false)}
          className="h-full pt-14 lg:pt-4"
        />
      </aside>

      <div className="flex flex-1 max-w-[1560px] w-full mx-auto relative">
        {/* Desktop Left Sidebar (Sticky) */}
        <aside className="hidden lg:block w-72 flex-shrink-0 sticky top-0 h-screen">
          <MedWikiSidebar app={app} />
        </aside>

        {/* Center Main Content */}
        <main
          id="wiki-main-content"
          tabIndex={-1}
          className="flex-1 flex flex-col min-w-0 pb-24 lg:pb-12 focus:outline-none"
        >
          <div className="px-4 py-6 md:px-8 lg:px-10 max-w-4xl mx-auto w-full">
            <div className="mb-6 hidden lg:flex items-center justify-between border-b border-[#DCE7F2] dark:border-[#213750] pb-4">
              <Link
                to={`/${app.slug}`}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#52677C] hover:text-[#126B9A] dark:text-[#9EB5CA] dark:hover:text-[#38BDF8] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to {app.name} Hub
              </Link>
              <Link
                to="/medortho/special-tests"
                className="text-xs font-bold uppercase tracking-wider text-[#126B9A] hover:underline dark:text-[#38BDF8]"
              >
                A–Z Special Tests
              </Link>
            </div>
            {children}
          </div>
        </main>

        {/* Desktop Right Sidebar */}
        <aside className="hidden xl:block w-80 flex-shrink-0 sticky top-0 h-screen overflow-y-auto border-l border-[#DCE7F2] dark:border-[#213750] p-6 bg-white/70 dark:bg-[#0F1B2B]/60">
          <style
            dangerouslySetInnerHTML={{
              __html: `
            #wiki-right-sidebar-target:has(> div:not(.default-sidebar-content)) .default-sidebar-content {
              display: none;
            }
          `,
            }}
          />
          <div id="wiki-right-sidebar-target" className="space-y-6">
            <div className="default-sidebar-content space-y-6">
              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#EAF4F9] to-white dark:from-[#122031] dark:to-[#172A40] border border-[#DCE7F2] dark:border-[#213750] shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={app.logo}
                    alt={app.name}
                    className="w-10 h-10 rounded-xl bg-white p-1 border border-[#DCE7F2] object-contain"
                  />
                  <div>
                    <h3 className="font-extrabold text-sm text-[#162D43] dark:text-white">
                      {app.name} Mobile App
                    </h3>
                    <span className="text-[11px] font-semibold text-[#126B9A] dark:text-[#38BDF8]">
                      Offline · Interactive Cases
                    </span>
                  </div>
                </div>
                <p className="text-xs text-[#52677C] dark:text-[#9EB5CA] leading-relaxed mb-4">
                  {app.tagline}
                </p>
                <a
                  href={appStoreHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full min-h-[40px] items-center justify-center rounded-xl bg-[#126B9A] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#1B3A5C] transition-colors"
                >
                  Get it on Google Play
                </a>
              </div>

              <div className="sticky top-6">
                <h4 className="text-xs uppercase font-extrabold text-[#52677C] dark:text-[#9EB5CA] mb-3 tracking-wider">
                  Clinical Modules
                </h4>
                <div className="space-y-2.5">
                  {app.features.slice(0, 3).map((f, i) => (
                    <div
                      key={i}
                      className="p-3.5 bg-white dark:bg-[#122031] rounded-xl border border-[#DCE7F2] dark:border-[#213750] text-sm"
                    >
                      <span className="font-bold text-[#162D43] dark:text-white block mb-1">
                        {f.title}
                      </span>
                      <span className="text-xs text-[#52677C] dark:text-[#9EB5CA] leading-relaxed">
                        {f.description}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Non-intrusive dismissible bottom anchor ad for mobile / tablet (no competing sticky app bar) */}
      <AnchorAd />
    </div>
  );
};

export default MedWikiLayout;
