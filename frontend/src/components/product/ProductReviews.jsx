import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ThumbsUp, ThumbsDown, Camera, ChevronDown } from 'lucide-react';

const MOCK_REVIEWS = [
  { id: 1, name: 'Priya M.', location: 'Mumbai', rating: 5, date: '12 Apr 2025', title: 'Absolutely stunning!', body: 'The fabric quality is exceptional. The Bandhani work is intricate and the colors are exactly as shown. Fast delivery too!', helpful: 24, verified: true },
  { id: 2, name: 'Ananya S.', location: 'Surat', rating: 4, date: '28 Mar 2025', title: 'Beautiful craftsmanship', body: 'Loved the saree. The zari work is very detailed. Only slight issue was the blouse piece color was a shade lighter than expected.', helpful: 12, verified: true },
  { id: 3, name: 'Deepika R.', location: 'Delhi', rating: 5, date: '5 Mar 2025', title: 'Worth every rupee', body: 'Ordered for my daughter\'s wedding. The quality is comparable to designer brands. The artisan note inside was a lovely touch!', helpful: 31, verified: true },
  { id: 4, name: 'Kavya P.', location: 'Ahmedabad', rating: 3, date: '14 Feb 2025', title: 'Good but could be better', body: 'The design is lovely but the stitching on one side was not up to mark. Customer service was helpful though.', helpful: 5, verified: false },
];

const RATING_DIST = { 5: 68, 4: 18, 3: 8, 2: 3, 1: 3 };

const RatingBar = ({ star, percent }) => (
  <div className="flex items-center gap-3">
    <div className="flex items-center gap-1 w-12 flex-shrink-0">
      <span className="font-sans text-xs text-text/60">{star}</span>
      <Star className="w-3 h-3 fill-gold text-gold" />
    </div>
    <div className="flex-1 h-1.5 bg-sand rounded-full overflow-hidden">
      <motion.div initial={{ width: 0 }} whileInView={{ width: `${percent}%` }} viewport={{ once: true }}
        transition={{ duration: 0.8, delay: (5 - star) * 0.1, ease: 'easeOut' }}
        className="h-full rounded-full" style={{ background: '#C9A84C' }} />
    </div>
    <span className="font-sans text-xs text-text/40 w-8 text-right">{percent}%</span>
  </div>
);

const StarPicker = ({ value, onChange }) => (
  <div className="flex gap-1">
    {[1,2,3,4,5].map(s => (
      <button key={s} onClick={() => onChange(s)} type="button">
        <Star className={`w-6 h-6 transition-all duration-200 ${s <= value ? 'fill-gold text-gold' : 'text-sand hover:text-gold'}`} />
      </button>
    ))}
  </div>
);

const ProductReviews = ({ productId }) => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 0, title: '', body: '' });
  const [helpfulVotes, setHelpfulVotes] = useState({});

  const avgRating = 4.5;
  const totalReviews = 127;

  const filtered = activeFilter === 'all' ? MOCK_REVIEWS : MOCK_REVIEWS.filter(r => r.rating === Number(activeFilter));

  const handleSubmitReview = (e) => {
    e.preventDefault();
    setShowForm(false);
    setNewReview({ rating: 0, title: '', body: '' });
  };

  return (
    <div className="mt-20 pt-12 border-t border-sand">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-10">
        {/* Summary */}
        <div className="flex flex-col items-center lg:items-start gap-4">
          <h2 className="font-display text-3xl text-text" style={{ fontWeight: 400 }}>Customer Reviews</h2>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-6xl text-primary" style={{ fontWeight: 300 }}>{avgRating}</span>
            <div>
              <div className="flex mb-1">
                {[1,2,3,4,5].map(s => <Star key={s} className={`w-4 h-4 ${s <= Math.round(avgRating) ? 'fill-gold text-gold' : 'text-sand'}`} />)}
              </div>
              <p className="font-sans text-xs text-text/40">{totalReviews} verified reviews</p>
            </div>
          </div>
          <div className="w-full space-y-2">
            {[5,4,3,2,1].map(s => <RatingBar key={s} star={s} percent={RATING_DIST[s]} />)}
          </div>
        </div>

        {/* Filter + Write */}
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-3 mb-8">
            <span className="font-sans text-xs text-text/50">Filter:</span>
            {['all', '5', '4', '3', '2', '1'].map(f => (
              <button key={f} onClick={() => setActiveFilter(f)}
                className={`px-4 py-1.5 border font-sans text-xs transition-all ${
                  activeFilter === f ? 'border-primary bg-primary text-ivory' : 'border-sand text-text/50 hover:border-primary hover:text-primary'
                }`}>
                {f === 'all' ? 'All' : `${f}★`}
              </button>
            ))}
            <button onClick={() => setShowForm(p => !p)}
              className="ml-auto px-5 py-2 border border-gold text-gold font-sans text-xs tracking-heritage uppercase hover:bg-gold hover:text-maroon-dark transition-all">
              Write a Review
            </button>
          </div>

          {/* Write review form */}
          <AnimatePresence>
            {showForm && (
              <motion.form onSubmit={handleSubmitReview} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}
                className="overflow-hidden bg-sand/40 p-6 mb-8 border border-sand">
                <h3 className="font-display text-lg text-text mb-4">Write Your Review</h3>
                <div className="mb-4">
                  <label className="font-sans text-[10px] tracking-heritage uppercase text-text/50 block mb-2">Your Rating</label>
                  <StarPicker value={newReview.rating} onChange={r => setNewReview(p => ({ ...p, rating: r }))} />
                </div>
                <div className="mb-4">
                  <label className="font-sans text-[10px] tracking-heritage uppercase text-text/50 block mb-2">Review Title</label>
                  <input value={newReview.title} onChange={e => setNewReview(p => ({ ...p, title: e.target.value }))} required
                    placeholder="Sum up your experience in a line"
                    className="w-full border-b border-sand py-2 bg-transparent outline-none focus:border-primary font-sans text-sm text-text placeholder-text/30 transition-colors" />
                </div>
                <div className="mb-4">
                  <label className="font-sans text-[10px] tracking-heritage uppercase text-text/50 block mb-2">Your Review</label>
                  <textarea value={newReview.body} onChange={e => setNewReview(p => ({ ...p, body: e.target.value }))} required
                    placeholder="Tell us about your experience..." rows={4}
                    className="w-full border border-sand p-3 bg-ivory outline-none focus:border-primary font-sans text-sm text-text placeholder-text/30 transition-colors resize-none" />
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="px-6 py-2.5 font-sans text-xs tracking-heritage uppercase text-ivory" style={{ background: '#6B1A1A' }}>
                    Submit Review
                  </button>
                  <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 border border-sand font-sans text-xs tracking-heritage uppercase text-text/50 hover:border-primary transition-colors">
                    Cancel
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Reviews list */}
          <div className="space-y-6">
            {filtered.map(r => (
              <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.5 }}
                className="pb-6 border-b border-sand last:border-0">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="flex">
                        {[1,2,3,4,5].map(s => <Star key={s} className={`w-3 h-3 ${s <= r.rating ? 'fill-gold text-gold' : 'text-sand'}`} />)}
                      </div>
                      {r.verified && <span className="font-sans text-[9px] tracking-heritage uppercase text-green-600 bg-green-50 px-2 py-0.5">Verified</span>}
                    </div>
                    <h4 className="font-display text-base text-text" style={{ fontWeight: 500 }}>{r.title}</h4>
                  </div>
                  <span className="font-sans text-xs text-text/35 flex-shrink-0 ml-4">{r.date}</span>
                </div>
                <p className="font-sans text-sm text-text/60 leading-relaxed mb-3">{r.body}</p>
                <div className="flex items-center gap-4">
                  <span className="font-sans text-xs text-text/40">{r.name} · {r.location}</span>
                  <div className="flex items-center gap-3 ml-auto">
                    <span className="font-sans text-[10px] text-text/30">Helpful?</span>
                    <button onClick={() => setHelpfulVotes(p => ({ ...p, [r.id]: 'up' }))}
                      className={`flex items-center gap-1.5 font-sans text-xs transition-colors ${helpfulVotes[r.id] === 'up' ? 'text-primary' : 'text-text/40 hover:text-primary'}`}>
                      <ThumbsUp className="w-3.5 h-3.5" /> {r.helpful + (helpfulVotes[r.id] === 'up' ? 1 : 0)}
                    </button>
                    <button onClick={() => setHelpfulVotes(p => ({ ...p, [r.id]: 'down' }))}
                      className={`flex items-center gap-1 font-sans text-xs transition-colors ${helpfulVotes[r.id] === 'down' ? 'text-text/60' : 'text-text/30 hover:text-text/60'}`}>
                      <ThumbsDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductReviews;
