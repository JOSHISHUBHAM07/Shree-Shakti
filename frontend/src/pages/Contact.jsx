import React, { useEffect } from 'react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, MessageCircle, Send } from 'lucide-react';
import LotusMotif from '../components/ui/LotusMotif';
import GoldDivider from '../components/ui/GoldDivider';
import { useToastStore } from '../components/ui/Toast';
import api from '../lib/api';

const INFO = [
  { icon: MapPin, label: 'Address', value: '14, Artisan Quarter, Ellisbridge, Ahmedabad, Gujarat 380006' },
  { icon: Phone, label: 'Phone', value: '+91 79 2656 7890' },
  { icon: Mail, label: 'Email', value: 'namaste@shreeshakti.in' },
  { icon: Clock, label: 'Working Hours', value: 'Mon–Sat: 10 AM – 7 PM\nSunday: 11 AM – 5 PM' },
];

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToastStore();

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/contact', form);
      addToast({ type: 'success', title: 'Message Sent!', message: data.message || "We'll respond within 24 hours." });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to send', message: err.response?.data?.message || 'Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-24 bg-background min-h-screen">
      {/* Hero */}
      <div className="relative py-16 mb-16 overflow-hidden" style={{ background: '#2A0808' }}>
        <div className="absolute inset-0 bandhani-pattern opacity-15" />
        <LotusMotif className="absolute right-16 top-1/2 -translate-y-1/2 hidden md:block" size={120} color="#C9A84C" opacity={0.1} />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <p className="font-sans text-[10px] tracking-royal uppercase text-gold/60 mb-3">Reach Out</p>
          <h1 className="font-display font-light text-ivory" style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)' }}>Get in Touch</h1>
          <p className="font-sans text-ivory/40 text-sm mt-3 max-w-xl">We'd love to hear from you — whether it's a question about our collections, a bridal inquiry, or just sharing your love for heritage fashion.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Info */}
          <div>
            <h2 className="font-display text-2xl text-text mb-8" style={{ fontWeight: 400 }}>Contact Information</h2>
            <div className="space-y-7 mb-10">
              {INFO.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-sand flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 text-gold" />
                  </div>
                  <div>
                    <p className="font-sans text-[10px] tracking-heritage uppercase text-text/40 mb-1">{label}</p>
                    <p className="font-sans text-sm text-text/70 whitespace-pre-line">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* WhatsApp */}
            <a href="https://wa.me/917926567890" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-3 px-6 py-4 font-sans text-sm text-white bg-green-600 hover:bg-green-700 transition-colors">
              <MessageCircle className="w-5 h-5" />
              Chat on WhatsApp
            </a>

            <GoldDivider className="mt-10" withLotus />
          </div>

          {/* Form */}
          <div className="lg:col-span-2 bg-ivory p-8 md:p-10 shadow-card">
            <h2 className="font-display text-2xl text-text mb-8" style={{ fontWeight: 400 }}>Send a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-7">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                <div>
                  <label className="block font-sans text-[10px] tracking-heritage uppercase text-text/50 mb-1">Your Name</label>
                  <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required
                    placeholder="Full name" className="w-full border-b border-sand py-3 bg-transparent outline-none focus:border-primary transition-colors font-sans text-sm text-text placeholder-text/30" />
                </div>
                <div>
                  <label className="block font-sans text-[10px] tracking-heritage uppercase text-text/50 mb-1">Email Address</label>
                  <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required
                    placeholder="your@email.com" className="w-full border-b border-sand py-3 bg-transparent outline-none focus:border-primary transition-colors font-sans text-sm text-text placeholder-text/30" />
                </div>
              </div>
              <div>
                <label className="block font-sans text-[10px] tracking-heritage uppercase text-text/50 mb-1">Subject</label>
                <select value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} required
                  className="w-full border-b border-sand py-3 bg-transparent outline-none focus:border-primary transition-colors font-sans text-sm text-text/60 cursor-pointer">
                  <option value="">Select a subject</option>
                  <option>Order Enquiry</option>
                  <option>Bridal / Bulk Order</option>
                  <option>Return or Exchange</option>
                  <option>Product Question</option>
                  <option>Artisan Partnership</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="block font-sans text-[10px] tracking-heritage uppercase text-text/50 mb-1">Your Message</label>
                <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} required rows={5}
                  placeholder="Tell us how we can help..."
                  className="w-full border border-sand p-4 bg-transparent outline-none focus:border-primary transition-colors font-sans text-sm text-text placeholder-text/30 resize-none" />
              </div>
              <div className="h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
              <button type="submit" disabled={submitting}
                className="flex items-center gap-3 px-10 py-4 font-sans text-xs tracking-royal uppercase text-ivory hover:shadow-gold transition-all duration-500 relative overflow-hidden group disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: '#6B1A1A' }}>
                <div className="absolute inset-0 bg-gradient-gold opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <Send className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
