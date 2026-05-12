import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, SlidersHorizontal, Grid3X3, Grid2X2, List, ChevronDown, Eye } from 'lucide-react';
import useProductStore from '../store/productStore';
import useCartStore from '../store/cartStore';
import useUIStore from '../store/uiStore';
import useWishlistStore from '../store/wishlistStore';
import FilterSidebar from '../components/shop/FilterSidebar';
import Pagination from '../components/ui/Pagination';
import ProductBadge from '../components/ui/ProductBadge';
import LotusMotif from '../components/ui/LotusMotif';
import QuickViewModal from '../components/ui/QuickViewModal';
import Breadcrumbs from '../components/ui/Breadcrumbs';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
];

const EMPTY_FILTERS = { categories: [], priceMin: 0, priceMax: 50000, sizes: [], colors: [], ratings: [], fabrics: [] };

export default function Shop() {
  const { products, categories, fetchProducts, fetchCategories, isLoading, pagination } = useProductStore();
  const { addToCart } = useCartStore();
  const { openCart } = useUIStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sort, setSort] = useState('newest');
  const [view, setView] = useState('grid3'); // grid2, grid3, grid4, list
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [quickView, setQuickView] = useState(null);

  const activeCategory = searchParams.get('category') || 'All';
  const searchQuery = searchParams.get('search') || '';

  useEffect(() => { window.scrollTo(0, 0); fetchCategories(); }, []);
  useEffect(() => {
    setPage(1);
    fetchProducts({ category: activeCategory, search: searchQuery, sort, page: 1, limit: 12 });
  }, [activeCategory, searchQuery, sort]);

  useEffect(() => {
    fetchProducts({ category: activeCategory, search: searchQuery, sort, page, limit: 12 });
  }, [page]);

  const handleFilterChange = useCallback((updates) => {
    setFilters(p => ({ ...p, ...updates }));
  }, []);

  const handleResetFilters = () => {
    setFilters(EMPTY_FILTERS);
    setSearchParams(activeCategory !== 'All' ? { category: activeCategory } : {});
  };

  const handleQuickAdd = (e, product) => {
    e.preventDefault();
    addToCart(product, product.sizes?.[0] || 'Standard', null);
    openCart();
  };

  // Client-side filter application
  const filteredProducts = products.filter(p => {
    if (filters.categories?.length > 0 && !filters.categories.includes(p.category)) return false;
    if (p.price < filters.priceMin || p.price > filters.priceMax) return false;
    return true;
  });

  const activeFilterCount = filters.categories.length + filters.sizes.length + filters.colors.length + filters.ratings.length + filters.fabrics.length + (filters.priceMin > 0 || filters.priceMax < 50000 ? 1 : 0);

  const gridClass = {
    grid2: 'grid-cols-1 sm:grid-cols-2',
    grid3: 'grid-cols-2 md:grid-cols-3',
    grid4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
    list: 'grid-cols-1',
  }[view];

  return (
    <>
      {quickView && <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />}

      {/* Filter drawer (mobile) */}
      {filterOpen && (
        <FilterSidebar filters={filters} onChange={handleFilterChange} onReset={handleResetFilters}
          categories={categories} isMobile onClose={() => setFilterOpen(false)} />
      )}

      <div className="pt-28 pb-24 bg-background min-h-screen">
        {/* Header */}
        <div className="relative py-14 mb-8 overflow-hidden" style={{ background: '#2A0808' }}>
          <div className="absolute inset-0 bandhani-pattern opacity-15" />
          <LotusMotif className="absolute right-12 top-1/2 -translate-y-1/2 hidden md:block" size={110} color="#C9A84C" opacity={0.1} />
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <Breadcrumbs items={[{ label: searchQuery ? `Search: "${searchQuery}"` : activeCategory !== 'All' ? activeCategory : 'All Collections' }]} light />
            <h1 className="font-display font-light text-ivory mt-3" style={{ fontSize: 'clamp(2rem, 6vw, 4.5rem)' }}>
              {searchQuery ? `Results for "${searchQuery}"` : activeCategory !== 'All' ? activeCategory : 'Our Collections'}
            </h1>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-4 mb-8 pb-5 border-b border-sand">
            {/* Filter toggle (mobile) */}
            <button onClick={() => setFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2.5 border border-sand font-sans text-xs tracking-heritage uppercase text-text/60 hover:border-primary hover:text-primary transition-all">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters {activeFilterCount > 0 && <span className="text-primary">({activeFilterCount})</span>}
            </button>

            <p className="font-sans text-xs text-text/40 hidden md:block">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
            </p>

            {/* Active filter chips */}
            <div className="flex flex-wrap gap-2 flex-1">
              {filters.categories.map(c => (
                <span key={c} className="flex items-center gap-1.5 px-3 py-1 bg-primary/10 border border-primary/20 font-sans text-xs text-primary">
                  {c}
                  <button onClick={() => handleFilterChange({ categories: filters.categories.filter(x => x !== c) })} className="hover:text-maroon-dark">×</button>
                </span>
              ))}
              {activeFilterCount > 0 && (
                <button onClick={handleResetFilters} className="font-sans text-xs text-text/40 hover:text-primary underline transition-colors">Clear all</button>
              )}
            </div>

            {/* Sort */}
            <div className="relative ml-auto">
              <select value={sort} onChange={e => setSort(e.target.value)}
                className="appearance-none pl-4 pr-9 py-2.5 border border-sand bg-ivory font-sans text-[11px] tracking-heritage uppercase text-text/60 outline-none cursor-pointer hover:border-primary transition-colors">
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text/40 pointer-events-none" />
            </div>

            {/* View toggle */}
            <div className="hidden md:flex border border-sand">
              {[
                { key: 'grid2', icon: Grid2X2 },
                { key: 'grid3', icon: Grid3X3 },
                { key: 'grid4', icon: Grid3X3 },
                { key: 'list', icon: List },
              ].map(({ key, icon: Icon }) => (
                <button key={key} onClick={() => setView(key)}
                  className={`w-9 h-9 flex items-center justify-center border-r border-sand last:border-0 transition-all ${view === key ? 'bg-primary text-ivory' : 'text-text/40 hover:text-primary'}`}>
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-10">
            {/* Filter sidebar — desktop */}
            <div className="hidden lg:block">
              <FilterSidebar filters={filters} onChange={handleFilterChange} onReset={handleResetFilters} categories={categories} />
            </div>

            {/* Products */}
            <div className="flex-1 min-w-0">
              {isLoading && (
                <div className={`grid ${gridClass} gap-6`}>
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i}><div className="aspect-[3/4] shimmer mb-4" /><div className="shimmer h-3 w-2/3 mb-2" /><div className="shimmer h-4 w-full mb-2" /><div className="shimmer h-4 w-1/3" /></div>
                  ))}
                </div>
              )}

              {!isLoading && filteredProducts.length === 0 && (
                <div className="flex flex-col items-center py-24 gap-6">
                  <LotusMotif size={80} color="#C9A84C" opacity={0.25} />
                  <p className="font-display italic text-text/30 text-2xl" style={{ fontWeight: 300 }}>No pieces found</p>
                  <button onClick={handleResetFilters} className="font-sans text-xs tracking-heritage uppercase text-primary hover:text-gold transition-colors">Clear Filters →</button>
                </div>
              )}

              {!isLoading && filteredProducts.length > 0 && (
                <div className={`grid ${gridClass} ${view === 'list' ? 'gap-4' : 'gap-x-6 gap-y-10'}`}>
                  {filteredProducts.map((product, i) => (
                    view === 'list' ? (
                      /* List view */
                      <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }} transition={{ duration: 0.5 }}
                        className="flex gap-5 bg-ivory p-4 shadow-card hover:shadow-card-hover transition-all duration-500 group">
                        <Link to={`/product/${product.id}`} className="w-28 h-36 bg-sand overflow-hidden flex-shrink-0">
                          <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        </Link>
                        <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                          <div>
                            <p className="font-sans text-[9px] tracking-royal uppercase text-text/35 mb-1">{product.category}</p>
                            <Link to={`/product/${product.id}`}>
                              <h3 className="font-display text-xl text-text group-hover:text-primary transition-colors" style={{ fontWeight: 400 }}>{product.name}</h3>
                            </Link>
                            <p className="font-sans text-xs text-text/50 mt-1 line-clamp-2">{product.description}</p>
                          </div>
                          <div className="flex items-center justify-between mt-3">
                            <p className="font-display text-2xl text-primary">₹{product.price?.toLocaleString()}</p>
                            <div className="flex gap-2">
                              <button onClick={() => toggleWishlist(product.id)}
                                className={`w-9 h-9 border flex items-center justify-center transition-all ${isWishlisted(product.id) ? 'border-primary text-primary bg-primary/10' : 'border-sand text-text/40 hover:border-primary hover:text-primary'}`}>
                                <Heart className={`w-4 h-4 ${isWishlisted(product.id) ? 'fill-primary' : ''}`} />
                              </button>
                              <button onClick={(e) => handleQuickAdd(e, product)}
                                className="px-5 py-2 font-sans text-xs tracking-heritage uppercase text-ivory"
                                style={{ background: '#6B1A1A' }}>
                                Add to Cart
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      /* Grid view */
                      <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }} transition={{ duration: 0.6, delay: (i % 9) * 0.05 }}
                        className="group">
                        <div className="relative overflow-hidden aspect-[3/4] bg-sand mb-4">
                          <Link to={`/product/${product.id}`}>
                            <img src={product.image} alt={product.name}
                              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                          </Link>
                          <div className="absolute inset-0 border border-gold/0 group-hover:border-gold/20 transition-all duration-700 pointer-events-none" />

                          {/* Badges */}
                          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                            {i < 3 && <ProductBadge type={i === 0 ? 'bestseller' : i === 1 ? 'new' : 'limited'} />}
                          </div>

                          {/* Action overlay */}
                          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <button onClick={() => toggleWishlist(product.id)}
                              className={`w-8 h-8 bg-ivory/90 flex items-center justify-center hover:bg-primary hover:text-ivory transition-all ${isWishlisted(product.id) ? 'bg-primary text-ivory' : 'text-text/60'}`}>
                              <Heart className={`w-3.5 h-3.5 ${isWishlisted(product.id) ? 'fill-current' : ''}`} />
                            </button>
                            <button onClick={() => setQuickView(product)}
                              className="w-8 h-8 bg-ivory/90 flex items-center justify-center hover:bg-primary hover:text-ivory transition-all text-text/60">
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Quick add */}
                          <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 p-3">
                            <button onClick={(e) => handleQuickAdd(e, product)}
                              className="w-full py-3 font-sans text-[10px] tracking-heritage uppercase text-ivory hover:bg-gold hover:text-maroon-dark transition-all duration-300"
                              style={{ background: '#6B1A1A' }}>
                              Add to Cart
                            </button>
                          </div>
                        </div>
                        <p className="font-sans text-[9px] tracking-royal uppercase text-text/35 mb-1">{product.category}</p>
                        <Link to={`/product/${product.id}`}>
                          <h3 className="font-display text-lg text-text group-hover:text-primary transition-colors mb-1 leading-tight" style={{ fontWeight: 400 }}>
                            {product.name}
                          </h3>
                        </Link>
                        <p className="font-display text-base text-primary">₹{product.price?.toLocaleString()}</p>
                      </motion.div>
                    )
                  ))}
                </div>
              )}

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
