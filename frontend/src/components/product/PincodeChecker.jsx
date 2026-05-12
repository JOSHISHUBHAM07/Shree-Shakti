import React, { useState } from 'react';
import { MapPin, Truck, CheckCircle2, XCircle, Package, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';

const PincodeChecker = () => {
  const [pincode, setPincode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const check = async () => {
    if (pincode.length !== 6) return;
    setLoading(true);
    setResult(null);
    try {
      const { data } = await api.get(`/pincode/${pincode}`);
      setResult(data);
    } catch {
      setResult({ available: false, message: 'Could not check delivery. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-5 border-y border-sand">
      <p className="font-sans text-[10px] tracking-heritage uppercase text-text/50 mb-3 flex items-center gap-2">
        <MapPin className="w-3.5 h-3.5 text-gold" /> Check Delivery
      </p>
      <div className="flex gap-2">
        <input
          type="text" value={pincode} maxLength={6}
          onChange={e => { setPincode(e.target.value.replace(/\D/g, '')); setResult(null); }}
          onKeyDown={e => e.key === 'Enter' && check()}
          placeholder="Enter PIN code"
          className="flex-1 border border-sand px-4 py-2.5 font-sans text-sm text-text placeholder-text/30 outline-none focus:border-primary transition-colors bg-ivory" />
        <button onClick={check} disabled={pincode.length !== 6 || loading}
          className="px-5 py-2.5 font-sans text-xs tracking-heritage uppercase text-ivory disabled:opacity-50 transition-all hover:bg-maroon-light"
          style={{ background: '#6B1A1A' }}>
          {loading ? '...' : 'Check'}
        </button>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}
            className="mt-3 overflow-hidden">
            {result.available ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-green-700">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="font-sans text-sm">Delivery by <strong>{result.deliveryDate || result.date}</strong></span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.freeShipping && (
                    <div className="flex items-center gap-1.5 font-sans text-xs text-green-700 bg-green-50 px-3 py-1">
                      <Truck className="w-3.5 h-3.5" /> Free Delivery
                    </div>
                  )}
                  {result.cod && (
                    <div className="flex items-center gap-1.5 font-sans text-xs text-blue-700 bg-blue-50 px-3 py-1">
                      <Package className="w-3.5 h-3.5" /> COD Available
                    </div>
                  )}
                  {result.express && (
                    <div className="flex items-center gap-1.5 font-sans text-xs text-purple-700 bg-purple-50 px-3 py-1">
                      <Zap className="w-3.5 h-3.5" /> Express Available
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-red-600">
                <XCircle className="w-4 h-4" />
                <span className="font-sans text-sm">{result.message || `Delivery not available for PIN ${pincode}`}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PincodeChecker;
