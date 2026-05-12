import React from 'react';
import { motion } from 'framer-motion';
import { Tag, X } from 'lucide-react';

const MESSAGES = [
  '🪔 Navratri Sale — Up to 40% off on festive wear',
  '✨ Free shipping on orders above ₹2,000',
  '🎁 Use code HERITAGE10 for 10% off your first order',
  '🧵 New Bandhani Edit just dropped — Shop Now',
  '💛 Artisan-crafted pieces — Every purchase supports a craftwoman',
];

const AnnouncementBar = ({ onClose }) => (
  <div className="relative z-[51] overflow-hidden" style={{ background: '#2A0808', height: '36px' }}>
    <div className="flex items-center h-full">
      {/* Marquee */}
      <div className="flex-1 overflow-hidden h-full flex items-center">
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          className="flex gap-16 whitespace-nowrap"
        >
          {[...MESSAGES, ...MESSAGES].map((msg, i) => (
            <span key={i} className="flex items-center gap-2 font-sans text-[11px] text-gold/80 tracking-wider">
              {msg}
              <span className="text-gold/30 mx-4">·</span>
            </span>
          ))}
        </motion.div>
      </div>
      {/* Close */}
      <button onClick={onClose} className="px-3 text-gold/40 hover:text-gold/80 transition-colors flex-shrink-0">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
);

export default AnnouncementBar;
