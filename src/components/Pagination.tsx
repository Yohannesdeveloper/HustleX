import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "../hooks/useTranslation";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  darkMode: boolean;
  itemLabel?: string;
}

/**
 * Reusable numbered pagination bar with Previous/Next controls and smart ellipsis.
 */
const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  darkMode,
  itemLabel = "items",
}) => {
  const t = useTranslation();
  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const getPageNumbers = (): Array<number | "ellipsis"> => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: Array<number | "ellipsis"> = [1];
    const left = Math.max(2, currentPage - 1);
    const right = Math.min(totalPages - 1, currentPage + 1);

    if (left > 2) pages.push("ellipsis");
    for (let i = left; i <= right; i++) {
      pages.push(i);
    }
    if (right < totalPages - 1) pages.push("ellipsis");
    pages.push(totalPages);

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div
      className={`mt-8 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 ${
        darkMode ? "border-white/10" : "border-black/10"
      }`}
    >
      <p
        className={`text-xs sm:text-sm font-medium ${
          darkMode ? "text-gray-400" : "text-gray-600"
        }`}
      >
        Showing{" "}
        <span className={darkMode ? "text-white font-semibold" : "text-gray-900 font-semibold"}>
          {startItem}–{endItem}
        </span>{" "}
        of{" "}
        <span className={darkMode ? "text-white font-semibold" : "text-gray-900 font-semibold"}>
          {totalItems}
        </span>{" "}
        {itemLabel}
      </p>

      <nav aria-label="Pagination" className="flex items-center gap-1.5 flex-wrap justify-center">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            darkMode
              ? "bg-white/5 border-white/10 text-gray-200 hover:bg-white/10 hover:border-cyan-500/40"
              : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-cyan-500/40 shadow-xs"
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{t.components?.prev || "Prev"}</span>
        </button>

        {pageNumbers.map((item, idx) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              className={`px-2 py-1 text-sm select-none ${
                darkMode ? "text-gray-500" : "text-gray-400"
              }`}
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === currentPage ? "page" : undefined}
              className={`min-w-[36px] h-9 px-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                item === currentPage
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-400/50 shadow-lg shadow-cyan-500/25"
                  : darkMode
                  ? "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white hover:border-cyan-500/40"
                  : "bg-white border-gray-200 text-gray-700 hover:bg-cyan-50 hover:text-cyan-700 hover:border-cyan-400/50 shadow-xs"
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            darkMode
              ? "bg-white/5 border-white/10 text-gray-200 hover:bg-white/10 hover:border-cyan-500/40"
              : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-cyan-500/40 shadow-xs"
          }`}
        >
          <span className="hidden sm:inline">{t.components?.next || "Next"}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </nav>
    </div>
  );
};

export default Pagination;
