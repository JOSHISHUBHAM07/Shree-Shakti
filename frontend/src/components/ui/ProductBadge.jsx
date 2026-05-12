import React from 'react';

const badges = {
  new: { label: 'New Arrival', bg: 'bg-maroon', text: 'text-gold-light', border: 'border-gold/40' },
  bestseller: { label: 'Best Seller', bg: 'bg-gold', text: 'text-maroon-dark', border: 'border-gold-dark/30' },
  limited: { label: 'Limited Handloom', bg: 'bg-olive', text: 'text-gold-light', border: 'border-gold/30' },
  exclusive: { label: 'Exclusive', bg: 'bg-bronze', text: 'text-ivory', border: 'border-gold/20' },
};

const ProductBadge = ({ type = 'new', className = '' }) => {
  const b = badges[type] || badges.new;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 text-[9px] font-sans tracking-heritage uppercase border ${b.bg} ${b.text} ${b.border} ${className}`}>
      {b.label}
    </span>
  );
};

export default ProductBadge;
