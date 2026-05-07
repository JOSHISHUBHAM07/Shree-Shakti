import React from 'react';

const ProductCardSkeleton = () => (
  <div className="animate-pulse">
    <div className="aspect-[3/4] bg-gray-200 mb-4" />
    <div className="h-3 bg-gray-200 rounded w-1/3 mx-auto mb-2" />
    <div className="h-5 bg-gray-200 rounded w-2/3 mx-auto mb-2" />
    <div className="h-3 bg-gray-200 rounded w-1/4 mx-auto" />
  </div>
);

export const ProductGridSkeleton = ({ count = 4 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
    {[...Array(count)].map((_, i) => <ProductCardSkeleton key={i} />)}
  </div>
);

export default ProductCardSkeleton;
