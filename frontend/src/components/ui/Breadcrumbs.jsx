import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Breadcrumbs = ({ items = [], light = false }) => {
  const textBase = light ? 'text-ivory/50' : 'text-text/40';
  const textActive = light ? 'text-ivory/80' : 'text-text/60';
  const textCurrent = light ? 'text-gold' : 'text-primary';

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 flex-wrap min-h-[20px]">
      <Link
        to="/"
        aria-label="Home"
        className={`inline-flex items-center justify-center w-5 h-5 hover:text-gold transition-colors ${textBase}`}
      >
        <Home className="w-3.5 h-3.5" />
      </Link>

      {items.map((item, i) => (
        <React.Fragment key={i}>
          <ChevronRight className={`w-3 h-3 flex-shrink-0 opacity-60 ${textBase}`} />
          {i === items.length - 1 || !item.to ? (
            <span className={`font-sans text-[11px] tracking-wide leading-none ${textCurrent}`}>
              {item.label}
            </span>
          ) : (
            <Link
              to={item.to}
              className={`font-sans text-[11px] tracking-wide leading-none hover:text-gold transition-colors ${textActive}`}
            >
              {item.label}
            </Link>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumbs;
