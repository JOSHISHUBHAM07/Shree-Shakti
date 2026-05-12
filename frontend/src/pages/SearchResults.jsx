import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X, Eye, Heart } from 'lucide-react';
import useProductStore from '../store/productStore';
import useCartStore from '../store/cartStore';
import useUIStore from '../store/uiStore';
import useWishlistStore from '../store/wishlistStore';
import FilterSidebar from '../components/shop/FilterSidebar';
import QuickViewModal from '../components/ui/QuickViewModal';
import Pagination from '../components/ui/Pagination';
import LotusMotif from '../components/ui/LotusMotif';

const EMPTY_FILTERS = { categories: [], priceMin: 0, priceMax: 50000, sizes: [], colors: [], ratings: [], fabrics: [] };

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || searchParams.get('search') || '';
  const { products, categories, fetchProducts, fetchCategories, isLoading, pagination } = useProductStore();
  const { addToCart } = useCartStore();
  const { openCart } = useUIStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [quickView, setQuickView] = useState(null);
  const [localQuery, setLocalQuery] = useState(query);

  useEffect(() => { fetchCategories(); }, []);
  useEffect(() => { setLocalQuery(query); setPage(1); fetchProducts({ search: query, page: 1 }); }, [query]);
  useEffect(() => { fetchProducts({ search: query, page }); }, [page]);

  const filtered = products.filter(p => {
    if (filters.categories?.length > 0 && !filters.categories.includes(p.category)) return false;
    if (p.price < filters.priceMin || p.price > filters.priceMax) return false;
    return true;
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (localQuery.trim()) setSearchParams({ q: localQuery.trim() });
  };

  return (
    <>
      {quickView && <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />}
      {filterOpen && <FilterSidebar filters={filters} onChange={u => setFilters(p => ({...p,...u}))} onReset={() => setFilters(EMPTY_FILTERS)} categories={categories} isMobile onClose={() => setFilterOpen(false)} />}

      <div className="pt-28 pb-24 bg-background min-h-screen">
        {/* Search bar */}
        <div className="bg-ivory border-b border-sand py-12 relative overflow-hidden">
          <div className="absolute inset-0 bandhani-pattern opacity-5 pointer-events-none" />
          <div className="max-w-4xl mx-auto px-6 relative z-10">
            <motion.form 
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
              onSubmit={handleSearch} 
              className="relative flex items-center gap-4 border-b-2 border-sand focus-within:border-primary transition-colors pb-4 group"
            >
              <Search className="w-7 h-7 text-text/40 group-focus-within:text-primary transition-colors flex-shrink-0" />
              <input value={localQuery} onChange={e => setLocalQuery(e.target.value)}
                placeholder="Search sarees, lehengas, artisans..."
                className="flex-1 bg-transparent font-display text-3xl md:text-5xl text-text placeholder-text/20 outline-none"
                style={{ fontWeight: 300 }} />
              {localQuery && (
                <button type="button" onClick={() => { setLocalQuery(''); setSearchParams({}); }} className="absolute right-0 text-text/30 hover:text-primary transition-colors">
                  <X className="w-6 h-6" />
                </button>
              )}
              <div className="absolute bottom-[-2px] left-0 w-0 h-[2px] bg-primary transition-all duration-700 ease-out group-focus-within:w-full" />
            </motion.form>
            {query && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-sans text-xs tracking-heritage uppercase text-text/40 mt-6 text-center">
                {isLoading ? 'Curating results...' : `${filtered.length} piece${filtered.length !== 1 ? 's' : ''} found for `}
                {!isLoading && <strong className="text-primary tracking-normal">"{query}"</strong>}
              </motion.p>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-10">
          {/* No query */}
          {!query && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center py-32 gap-8 relative">
              <LotusMotif size={100} color="#C9A84C" opacity={0.15} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              <p className="font-display italic text-text/40 text-3xl md:text-4xl relative z-10" style={{ fontWeight: 300 }}>Discover something beautiful</p>
              <div className="flex flex-wrap gap-4 justify-center relative z-10 mt-4">
                {['Banarasi Silk', 'Bridal Lehenga', 'Handloom', 'Festive Wear', 'Bandhani'].map(s => (
                  <button key={s} onClick={() => setSearchParams({ q: s })}
                    className="px-6 py-2.5 border border-sand/60 bg-ivory/50 backdrop-blur-sm font-sans text-xs tracking-heritage uppercase text-text/60 hover:border-gold hover:text-gold hover:bg-ivory shadow-sm transition-all duration-300">
                    {s}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {query && (
            <div className="flex gap-10">
              {/* Sidebar */}
              <div className="hidden lg:block">
                <FilterSidebar filters={filters} onChange={u => setFilters(p => ({...p,...u}))} onReset={() => setFilters(EMPTY_FILTERS)} categories={categories} />
              </div>

              <div className="flex-1 min-w-0">
                {/* No results */}
                {!isLoading && filtered.length === 0 && (
                  <div className="flex flex-col items-center py-20 gap-6">
                    <LotusMotif size={70} color="#C9A84C" opacity={0.2} />
                    <p className="font-display italic text-text/30 text-2xl" style={{ fontWeight: 300 }}>No results found</p>
                    <p className="font-sans text-sm text-text/40">Try different keywords or explore our collections</p>
                    <Link to="/shop" className="px-8 py-3 font-sans text-xs tracking-heritage uppercase text-ivory" style={{ background: '#6B1A1A' }}>Browse All</Link>
                  </div>
                )}

                {/* Shimmer */}
                {isLoading && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => <div key={i}><div className="aspect-[3/4] shimmer mb-4" /><div className="shimmer h-3 mb-2 w-2/3" /><div className="shimmer h-4 mb-2" /><div className="shimmer h-4 w-1/3" /></div>)}
                  </div>
                )}

                {/* Results */}
                {!isLoading && filtered.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-10">
                    {filtered.map((product, i) => (
                      <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }} className="group">
                        <div className="relative aspect-[3/4] overflow-hidden bg-sand mb-4">
                          <Link to={`/product/${product.id}`}>
                            <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                          </Link>
                          <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => toggleWishlist(product.id)}
                              className={`w-8 h-8 bg-ivory/90 flex items-center justify-center hover:bg-primary hover:text-ivory transition-all ${isWishlisted(product.id) ? 'bg-primary text-ivory' : 'text-text/60'}`}>
                              <Heart className={`w-3.5 h-3.5 ${isWishlisted(product.id) ? 'fill-current' : ''}`} />
                            </button>
                            <button onClick={() => setQuickView(product)} className="w-8 h-8 bg-ivory/90 flex items-center justify-center hover:bg-primary hover:text-ivory transition-all text-text/60">
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 p-3">
                            <button onClick={() => { addToCart(product, 'Standard', null); openCart(); }}
                              className="w-full py-3 font-sans text-[10px] tracking-heritage uppercase text-ivory" style={{ background: '#6B1A1A' }}>
                              Add to Cart
                            </button>
                          </div>
                        </div>
                        <p className="font-sans text-[9px] tracking-royal uppercase text-text/35 mb-1">{product.category}</p>
                        <Link to={`/product/${product.id}`}>
                          <h3 className="font-display text-lg text-text group-hover:text-primary transition-colors leading-tight mb-1" style={{ fontWeight: 400 }}>{product.name}</h3>
                        </Link>
                        <p className="font-display text-base text-primary">₹{product.price?.toLocaleString()}</p>
                      </motion.div>
                    ))}
                  </div>
                )}

                {pagination.totalPages > 1 && <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
