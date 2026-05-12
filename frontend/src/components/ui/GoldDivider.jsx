import React from 'react';

const GoldDivider = ({ className = '', withLotus = true }) => (
  <div className={`flex items-center justify-center gap-4 ${className}`}>
    <div className="flex-1 h-px bg-gradient-to-r from-transparent to-gold/50" />
    {withLotus && (
      <svg viewBox="0 0 40 40" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="22" r="3" fill="#C9A84C" opacity="0.9" />
        {[0, 60, 120, 180, 240, 300].map((a, i) => (
          <ellipse key={i} cx="20" cy="22" rx="2.5" ry="8" fill="#C9A84C" opacity="0.65"
            transform={`rotate(${a} 20 22)`} />
        ))}
      </svg>
    )}
    {!withLotus && <div className="w-2 h-2 rounded-full bg-gold opacity-70" />}
    <div className="flex-1 h-px bg-gradient-to-l from-transparent to-gold/50" />
  </div>
);

export default GoldDivider;
