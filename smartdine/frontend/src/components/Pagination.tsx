import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from './Button';

export const getPaginationNumbers = (currentPage: number, totalPages: number) => {
  const delta = 2;
  const range = [];
  for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
    range.push(i);
  }
  if (currentPage - delta > 2) range.unshift("...");
  if (currentPage + delta < totalPages - 1) range.push("...");
  range.unshift(1);
  if (totalPages > 1) range.push(totalPages);
  return range;
};

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  setCurrentPage: (p: number | ((prev: number) => number)) => void;
  colSpan: number;
}

export const PaginationFooter: React.FC<PaginationProps> = ({ currentPage, totalPages, setCurrentPage, colSpan }) => {
  return (
    <tfoot>
      <tr className="border-t border-white/5">
        <td colSpan={colSpan} className="py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between px-4 gap-4">
            <Button
              variant="outline"
              onClick={() => setCurrentPage((p: number) => Math.max(p - 1, 1))}
              disabled={currentPage <= 1 || totalPages === 0}
            >
              <ArrowLeft size={16} className="mr-2" />
              Previous
            </Button>

            <div className="flex gap-1 items-center">
              {getPaginationNumbers(currentPage, Math.max(totalPages, 1)).map((page, idx) =>
                page === "..." ? (
                  <span key={idx} className="px-2 py-1 text-slate-500 font-bold">
                    ...
                  </span>
                ) : (
                  <button
                    key={idx}
                    onClick={() => setCurrentPage(page as number)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                      page === currentPage
                        ? "bg-amber-500 text-slate-900 shadow-[0_0_10px_rgba(245,158,11,0.2)]"
                        : "bg-white/5 text-slate-400 hover:bg-white/10 cursor-pointer border border-transparent hover:border-white/10"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}
            </div>

            <Button
              variant="outline"
              onClick={() => setCurrentPage((p: number) => Math.min(p + 1, totalPages))}
              disabled={currentPage >= totalPages || totalPages === 0}
            >
              Next
              <ArrowRight size={16} className="ml-2" />
            </Button>
          </div>
        </td>
      </tr>
    </tfoot>
  );
};
