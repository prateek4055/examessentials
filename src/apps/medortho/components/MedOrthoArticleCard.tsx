import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";

interface ArticleCardProps {
  title: string;
  category: string;
  excerpt: string;
  slug: string;
}

const MedOrthoArticleCard: React.FC<ArticleCardProps> = ({
  title,
  category,
  excerpt,
  slug,
}) => {
  return (
    <Link
      to={`/medortho/${slug}`}
      className="group block p-5 bg-white dark:bg-[#122031] border border-[#DCE7F2] dark:border-[#213750] rounded-2xl shadow-xs hover:shadow-lg hover:border-[#126B9A] transition-all duration-200"
    >
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between mb-3">
          <span className="inline-flex items-center rounded-full bg-[#EAF4F9] dark:bg-[#172A40] px-2.5 py-0.5 text-[11px] font-bold text-[#126B9A] dark:text-[#38BDF8]">
            {category}
          </span>
          <div className="w-8 h-8 rounded-full bg-[#F4F8FC] dark:bg-[#0B1420] flex items-center justify-center group-hover:bg-[#126B9A] transition-colors">
            <BookOpen className="w-4 h-4 text-[#126B9A] group-hover:text-white transition-colors" />
          </div>
        </div>

        <h3 className="text-lg font-extrabold text-[#162D43] dark:text-white mb-2 group-hover:text-[#126B9A] dark:group-hover:text-[#38BDF8] transition-colors line-clamp-2 leading-snug">
          {title}
        </h3>

        <p className="text-xs sm:text-sm text-[#52677C] dark:text-[#9EB5CA] mb-4 flex-grow line-clamp-2 leading-relaxed">
          {excerpt}
        </p>

        <div className="flex items-center text-xs font-bold text-[#126B9A] dark:text-[#38BDF8] group-hover:translate-x-1 transition-transform">
          <span>Read Clinical Entry</span>
          <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
        </div>
      </div>
    </Link>
  );
};

export default MedOrthoArticleCard;
