import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const getPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = [1];
    if (currentPage > 3) pages.push('...');
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
    return pages;
  };

  return (
    <div className="flex items-center justify-center gap-2 mt-16">
      <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}
        className="w-9 h-9 flex items-center justify-center border border-sand text-text/50 hover:border-primary hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-all">
        <ChevronLeft className="w-4 h-4" />
      </button>

      {getPages().map((page, i) => (
        page === '...'
          ? <span key={`dot-${i}`} className="w-9 h-9 flex items-center justify-center font-sans text-sm text-text/30">···</span>
          : <motion.button
              key={page}
              whileTap={{ scale: 0.95 }}
              onClick={() => onPageChange(page)}
              className={`w-9 h-9 flex items-center justify-center font-sans text-sm transition-all duration-300 ${
                currentPage === page
                  ? 'bg-primary text-ivory shadow-maroon'
                  : 'border border-sand text-text/60 hover:border-primary hover:text-primary'
              }`}>
              {page}
            </motion.button>
      ))}

      <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}
        className="w-9 h-9 flex items-center justify-center border border-sand text-text/50 hover:border-primary hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-all">
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Pagination;
