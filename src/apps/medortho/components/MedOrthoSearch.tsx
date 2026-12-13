import React from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

interface MedOrthoSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const MedOrthoSearch: React.FC<MedOrthoSearchProps> = ({
  value,
  onChange,
  placeholder = "Search for orthopedic conditions, tests, or anatomy...",
}) => {
  return (
    <div className="relative mx-auto mb-8 w-full max-w-2xl">
      <label htmlFor="wiki-search-input" className="sr-only">
        {placeholder}
      </label>
      <div className="pointer-events-none absolute left-4 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-[#126b9a] dark:text-[#38bdf8]">
        <Search className="h-full w-full" />
      </div>
      <Input
        id="wiki-search-input"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-14 w-full rounded-2xl border-[#dce7f2] bg-white pl-12 pr-12 text-base text-[#162d43] shadow-[0_12px_32px_rgba(22,45,67,0.08)] placeholder:text-[#647b91] transition-all duration-200 hover:border-[#126b9a]/50 focus-visible:border-[#126b9a] focus-visible:ring-2 focus-visible:ring-[#25add0]/25 dark:border-[#213750] dark:bg-[#122031] dark:text-white dark:placeholder:text-[#9eb5ca] sm:text-lg"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search query"
          className="absolute right-3 top-1/2 z-10 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export default MedOrthoSearch;
