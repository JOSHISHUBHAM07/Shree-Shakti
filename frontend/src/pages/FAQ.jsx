import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import LotusMotif from '../components/ui/LotusMotif';
import GoldDivider from '../components/ui/GoldDivider';
import { Link } from 'react-router-dom';

const FAQ_DATA = [
  {
    section: 'Orders & Shipping',
    items: [
      { q: 'How long does delivery take?', a: 'Standard delivery takes 5-7 business days within India. Express delivery (2-3 days) is available for select pincodes. Bridal and custom orders may take 10-14 days depending on the craftsmanship involved.' },
      { q: 'Do you offer free shipping?', a: 'Yes! Free standard shipping is available on all orders above ₹2,000. For orders below ₹2,000, a flat shipping fee of ₹99 applies.' },
      { q: 'Can I track my order?', a: 'Absolutely. Once shipped, you will receive a tracking number via email and SMS. You can also track your order directly from your Account Dashboard → Orders → Track.' },
      { q: 'Do you ship internationally?', a: 'Currently we ship within India only. International shipping is coming soon — please sign up for our newsletter to be notified.' },
    ]
  },
  {
    section: 'Returns & Exchanges',
    items: [
      { q: 'What is your return policy?', a: 'We offer 15-day easy returns on all products in their original condition with tags attached. Custom and stitched items are not eligible for return. Initiate a return from your Dashboard → Orders → Return.' },
      { q: 'How do I exchange for a different size?', a: 'Visit Dashboard → Orders → Exchange, select the order, and choose your new size. We will arrange a reverse pickup and ship the new size within 3-5 business days of receiving the original.' },
      { q: 'When will I receive my refund?', a: 'Refunds are processed within 5-7 business days after we receive and inspect the returned item. Amount will be credited to your original payment method.' },
    ]
  },
  {
    section: 'Payments',
    items: [
      { q: 'What payment methods do you accept?', a: 'We accept all major payment methods via Razorpay: UPI (GPay, PhonePe, BHIM), Debit/Credit Cards (Visa, Mastercard, Rupay), Net Banking, and Cash on Delivery for orders under ₹10,000.' },
      { q: 'Is it safe to pay online?', a: 'Absolutely. All transactions are secured by Razorpay with 256-bit SSL encryption. We do not store your card details.' },
      { q: 'Can I pay using EMI?', a: 'Yes, EMI is available for credit card payments on orders above ₹5,000. EMI options are shown during checkout.' },
    ]
  },
  {
    section: 'Products & Authenticity',
    items: [
      { q: 'Are your products genuinely handcrafted?', a: 'Yes. Every piece at Shree Shakti is handcrafted by verified artisan families across Gujarat. We include a Certificate of Authenticity with each purchase, often including the name of the artisan who made it.' },
      { q: 'How do I know which size to order?', a: 'Refer to our detailed Size Guide available on every product page. For sarees, blouse measurements should be provided in the order notes for custom stitching.' },
      { q: 'Are the colors accurate to photos?', a: 'We photograph each piece under natural light to ensure color accuracy. Minor variations may occur due to screen calibration, but we strive for the highest accuracy. If unsatisfied, you can return within 15 days.' },
    ]
  },
  {
    section: 'Care & Maintenance',
    items: [
      { q: 'How should I care for my silk saree?', a: 'Silk sarees should be dry cleaned only. Store in the muslin cloth provided. Avoid direct sunlight, which can fade natural dyes. For Zardozi and embroidery pieces, never iron directly on the embroidery.' },
      { q: 'How do I store my Bandhani outfit?', a: 'Fold Bandhani fabric along the original pleats and store in a cool, dry place. Wrap in muslin cloth to prevent color transfer. Avoid plastic bags which trap moisture.' },
    ]
  },
];

const FAQItem = ({ item, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-sand">
      <button onClick={() => setOpen(p => !p)} className="w-full py-5 flex items-start justify-between text-left gap-4 group">
        <span className={`font-sans text-sm leading-relaxed transition-colors ${open ? 'text-primary' : 'text-text group-hover:text-primary'}`}>{item.q}</span>
        {open ? <ChevronUp className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> : <ChevronDown className="w-4 h-4 text-text/40 flex-shrink-0 mt-0.5 group-hover:text-primary" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
            <p className="pb-5 font-sans text-sm text-text/60 leading-relaxed pr-8">{item.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function FAQ() {
  const [search, setSearch] = useState('');
  const [activeSection, setActiveSection] = useState('All');

  const filteredData = FAQ_DATA.map(sec => ({
    ...sec,
    items: sec.items.filter(i =>
      (activeSection === 'All' || sec.section === activeSection) &&
      (i.q.toLowerCase().includes(search.toLowerCase()) || i.a.toLowerCase().includes(search.toLowerCase()))
    )
  })).filter(sec => sec.items.length > 0);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="pt-28 pb-24 bg-background min-h-screen">
      {/* Hero */}
      <div className="relative py-16 mb-16 overflow-hidden text-center" style={{ background: '#2A0808' }}>
        <div className="absolute inset-0 bandhani-pattern opacity-15" />
        <LotusMotif className="absolute left-12 top-1/2 -translate-y-1/2 hidden md:block" size={100} color="#C9A84C" opacity={0.1} />
        <LotusMotif className="absolute right-12 top-1/2 -translate-y-1/2 hidden md:block" size={100} color="#C9A84C" opacity={0.1} />
        <div className="relative z-10 max-w-2xl mx-auto px-6">
          <p className="font-sans text-[10px] tracking-royal uppercase text-gold/60 mb-3">Help Center</p>
          <h1 className="font-display font-light text-ivory mb-4" style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)' }}>
            Frequently Asked Questions
          </h1>
          <p className="font-sans text-ivory/40 text-sm mb-8">Find answers to common questions about our products, orders, and policies.</p>
          {/* Search */}
          <div className="flex items-center gap-3 bg-ivory/10 border border-ivory/20 px-5 py-3.5 max-w-md mx-auto">
            <Search className="w-4 h-4 text-gold/60" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search your question..."
              className="flex-1 bg-transparent font-sans text-sm text-ivory/80 placeholder-ivory/30 outline-none" />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6">
        {/* Section tabs */}
        <div className="flex flex-wrap gap-2 mb-12 justify-center">
          {['All', ...FAQ_DATA.map(s => s.section)].map(s => (
            <button key={s} onClick={() => setActiveSection(s)}
              className={`px-4 py-2 font-sans text-xs tracking-heritage uppercase transition-all ${
                activeSection === s ? 'bg-primary text-ivory' : 'border border-sand text-text/50 hover:border-primary hover:text-primary'
              }`}>
              {s}
            </button>
          ))}
        </div>

        {filteredData.length === 0 ? (
          <div className="text-center py-16">
            <LotusMotif size={60} color="#C9A84C" opacity={0.2} className="mx-auto mb-4" animate={false} />
            <p className="font-display italic text-text/30 text-xl">No results found for "{search}"</p>
          </div>
        ) : (
          <div className="space-y-12">
            {filteredData.map(sec => (
              <div key={sec.section}>
                <h2 className="font-display text-2xl text-text mb-1" style={{ fontWeight: 400 }}>{sec.section}</h2>
                <div className="h-px bg-gradient-to-r from-gold/30 to-transparent mb-6" />
                {sec.items.map((item, i) => <FAQItem key={i} item={item} defaultOpen={i === 0 && sec === filteredData[0]} />)}
              </div>
            ))}
          </div>
        )}

        {/* CTA */}
        <div className="mt-20 text-center py-12 border-y border-sand">
          <LotusMotif size={44} color="#C9A84C" opacity={0.3} className="mx-auto mb-5" animate={false} />
          <h3 className="font-display text-2xl text-text mb-3" style={{ fontWeight: 400 }}>Still have questions?</h3>
          <p className="font-sans text-sm text-text/50 mb-8">Our team is here to help you with any questions about our collections or your orders.</p>
          <Link to="/contact" className="px-10 py-4 font-sans text-xs tracking-royal uppercase text-ivory hover:shadow-gold transition-all duration-500"
            style={{ background: '#6B1A1A' }}>
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}

