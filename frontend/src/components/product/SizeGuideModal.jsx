import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Ruler } from 'lucide-react';

const SIZE_DATA = [
  { size: 'XS', bust: '32', waist: '26', hip: '36' },
  { size: 'S',  bust: '34', waist: '28', hip: '38' },
  { size: 'M',  bust: '36', waist: '30', hip: '40' },
  { size: 'L',  bust: '38', waist: '32', hip: '42' },
  { size: 'XL', bust: '40', waist: '34', hip: '44' },
  { size: 'XXL',bust: '42', waist: '36', hip: '46' },
];

const SizeGuideModal = ({ onClose }) => (
  <AnimatePresence>
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] flex items-center justify-center p-4"
      style={{ background: 'rgba(42,8,8,0.65)', backdropFilter: 'blur(10px)' }}
      onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.97, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.35, ease: [0.22,1,0.36,1] }}
        onClick={e => e.stopPropagation()}
        className="bg-ivory w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-luxury">

        <div className="flex items-center justify-between p-6 border-b border-sand">
          <div className="flex items-center gap-3">
            <Ruler className="w-5 h-5 text-gold" />
            <h2 className="font-display text-2xl text-text" style={{ fontWeight: 400 }}>Size Guide</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center hover:bg-sand transition-colors">
            <X className="w-4 h-4 text-text/50" />
          </button>
        </div>

        <div className="p-6">
          {/* Measurement chart */}
          <h3 className="font-sans text-xs tracking-royal uppercase text-text/50 mb-4">Measurements in inches</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr style={{ background: '#2A0808' }}>
                  {['Size', 'Bust', 'Waist', 'Hip'].map(h => (
                    <th key={h} className="px-5 py-3 font-sans text-[10px] tracking-heritage uppercase text-gold/80">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SIZE_DATA.map((row, i) => (
                  <tr key={row.size} className={i % 2 === 0 ? 'bg-ivory' : 'bg-sand/30'}>
                    <td className="px-5 py-3 font-sans text-sm font-semibold text-primary">{row.size}</td>
                    <td className="px-5 py-3 font-sans text-sm text-text/70">{row.bust}"</td>
                    <td className="px-5 py-3 font-sans text-sm text-text/70">{row.waist}"</td>
                    <td className="px-5 py-3 font-sans text-sm text-text/70">{row.hip}"</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* How to measure */}
          <div className="mt-8">
            <h3 className="font-sans text-xs tracking-royal uppercase text-text/50 mb-4">How to Measure</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                { part: 'Bust', desc: 'Measure around the fullest part of your bust, keeping the tape horizontal.' },
                { part: 'Waist', desc: 'Measure around the narrowest part of your natural waistline.' },
                { part: 'Hip', desc: 'Measure around the fullest part of your hips, about 8 inches below your waistline.' },
              ].map(({ part, desc }) => (
                <div key={part} className="bg-sand/40 p-4">
                  <p className="font-display text-base text-primary mb-2" style={{ fontWeight: 500 }}>{part}</p>
                  <p className="font-sans text-xs text-text/55 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Saree blouse note */}
          <div className="mt-6 p-4 border border-gold/20 bg-gold/5">
            <p className="font-sans text-[10px] tracking-heritage uppercase text-gold mb-2">Saree Blouse Note</p>
            <p className="font-sans text-xs text-text/60 leading-relaxed">
              Saree blouses are typically stitched to order. Please share your blouse measurements (chest, waist, shoulder width, sleeve length) in the order notes for a perfect fit.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  </AnimatePresence>
);

export default SizeGuideModal;
