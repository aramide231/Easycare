import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

// Design shows: < Back | 1 | 2 | 3 | 4 | ... | 20 | 30 | 40 | 50 | 60 | 70 | Next >
// The jump pages (20,30,40,50,60,70) are fixed large-step markers shown after the ellipsis.
const LEADING_PAGES = [1, 2, 3, 4];
const JUMP_PAGES = [20, 30, 40, 50, 60, 70];

export default function AccountPagination({
  currentPage,
  totalPages,
  onPageChange,
}: Props) {
  if (totalPages < 1) return null;

  return (
    <nav
      className="mt-4 flex flex-wrap items-center justify-end gap-1.5 border-t border-gray-100 pt-4"
      aria-label="Pagination"
    >
      {/* Back */}
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden />
        Back
      </button>

      {/* Leading pages: 1 2 3 4 */}
      {LEADING_PAGES.map((page) => {
        if (page > totalPages) return null;
        const isActive = page === currentPage;
        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-current={isActive ? "page" : undefined}
            className={`flex h-9 min-w-9 items-center justify-center rounded-md border px-2 text-sm font-medium transition ${
              isActive
                ? "border-primary bg-primary text-white shadow-sm"
                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {page}
          </button>
        );
      })}

      {/* Ellipsis separator */}
      {totalPages > 4 && (
        <span className="flex h-9 min-w-9 items-center justify-center rounded-md border px-2 text-sm text-gray-500">
          ...
        </span>
      )}

      {/* Jump pages: 20 30 40 50 60 70 */}
      {JUMP_PAGES.map((page) => {
        if (page > totalPages) return null;
        const isActive = page === currentPage;
        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-current={isActive ? "page" : undefined}
            className={`flex h-9 min-w-9 items-center justify-center rounded-md border px-2 text-sm font-medium transition ${
              isActive
                ? "border-primary bg-primary text-white shadow-sm"
                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {page}
          </button>
        );
      })}

      {/* Next */}
      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
        <ChevronRight className="h-4 w-4" aria-hidden />
      </button>
    </nav>
  );
}
