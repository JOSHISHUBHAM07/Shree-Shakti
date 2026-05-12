import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronDown, Star, Quote } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import useProductStore from '../store/productStore';
import useCartStore from '../store/cartStore';
import useUIStore from '../store/uiStore';
import SectionHeader from '../components/ui/SectionHeader';
import GoldDivider from '../components/ui/GoldDivider';
import LotusMotif from '../components/ui/LotusMotif';
import FloatingParticles from '../components/ui/FloatingParticles';
import ProductBadge from '../components/ui/ProductBadge';

gsap.registerPlugin(ScrollTrigger);

const COLLECTIONS = [
  { id: 1, name: 'Navratri Collection', tag: 'Festive', img: '/assets/collection_navratri.png' },
  { id: 2, name: 'Bridal Heritage', tag: 'Bridal', img: '/assets/collection_bridal.png' },
  { id: 3, name: 'Bandhani Edit', tag: 'Handcrafted', img: '/assets/cultural_bandhani.png' },
  { id: 4, name: 'Royal Sarees', tag: 'Heritage', img: '/assets/product_saree_royal.png' },
  { id: 5, name: 'Artisan Handloom', tag: 'Artisan', img: '/assets/product_handloom_saree.png' },
  { id: 6, name: 'Festive Wear', tag: 'Festive', img: '/assets/product_festive_suit.png' },
];

const ARTISANS = [
  { name: 'Savitaben Patel', craft: 'Bandhani Artisan', region: 'Jamnagar, Gujarat', img: '/assets/artisan_bandhani.png', years: '32 years of craft' },
  { name: 'Ruxmaniben Vora', craft: 'Zardozi Embroiderer', region: 'Surat, Gujarat', img: '/assets/artisan_zardozi.png', years: '28 years of craft' },
  { name: 'Meenaben Desai', craft: 'Handloom Weaver', region: 'Patan, Gujarat', img: '/assets/artisan_handloom.png', years: '40 years of craft' },
];

const TESTIMONIALS = [
  { name: 'Priya Mehta', location: 'Mumbai', rating: 5, text: 'The Bandhani saree I ordered was beyond beautiful. You can feel the love and craftsmanship in every fold. Shree Shakti is truly a gem.' },
  { name: 'Ananya Shah', location: 'Ahmedabad', rating: 5, text: 'Wore the bridal lehenga on my wedding day. Every guest asked where it was from. The embroidery work is museum-quality.' },
  { name: 'Deepika Rajput', location: 'Delhi', rating: 5, text: 'Finally a brand that honors the artisans. The Patola silk saree arrived with a note from the weaver herself. I was moved to tears.' },
];

const FEATURED_PRODUCTS = [
  { id: 'p1', name: 'Royal Maroon Banarasi', category: 'Sarees', price: 18500, img: '/assets/product_saree_royal.png', badge: 'bestseller' },
  { id: 'p2', name: 'Crimson Bridal Lehenga', category: 'Lehengas', price: 34999, img: '/assets/product_lehenga_bridal.png', badge: 'limited' },
  { id: 'p3', name: 'Terracotta Handloom', category: 'Handloom', price: 8900, img: '/assets/product_handloom_saree.png', badge: 'new' },
  { id: 'p4', name: 'Festive Teal Anarkali', category: 'Festive Wear', price: 12500, img: '/assets/product_festive_suit.png', badge: 'new' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.8, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] } }),
};

export default function Home() {
  const heroRef = useRef(null);
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 600], [0, 150]);
  const { addToCart } = useCartStore();
  const { openCart } = useUIStore();

  const handleQuickAdd = (product) => {
    addToCart({ id: product.id, name: product.name, price: product.price, image: product.img, category: product.category }, 'Standard', null);
    openCart();
  };

  return (
    <div className="w-full">

      {/* ── 1. HERO ─────────────────────────────────────────────── */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <motion.div style={{ y: heroY }} className="absolute inset-0">
          <img src="/assets/hero_main.png" alt="Shree Shakti" className="w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg, rgba(42,8,8,0.55) 0%, rgba(42,8,8,0.25) 50%, rgba(245,239,230,0.85) 100%)' }} />
        </motion.div>

        <FloatingParticles count={14} />
        <LotusMotif className="absolute top-24 left-10" size={80} color="#C9A84C" opacity={0.12} />
        <LotusMotif className="absolute bottom-32 right-12" size={100} color="#C9A84C" opacity={0.1} />

        <div ref={heroRef} className="relative z-10 text-center px-6 flex flex-col items-center">
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}
            className="font-sans text-[11px] tracking-royal uppercase text-gold mb-6">
            Est. Gujarat · हस्तकला · Heritage Couture
          </motion.p>

          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-light text-ivory leading-none mb-4"
            style={{ fontSize: 'clamp(3rem, 9vw, 8rem)', textShadow: '0 2px 30px rgba(0,0,0,0.3)' }}>
            Woven in Heritage.
          </motion.h1>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-light text-gold leading-none mb-8 italic"
            style={{ fontSize: 'clamp(3rem, 9vw, 8rem)', textShadow: '0 0 40px rgba(201,168,76,0.3)' }}>
            Draped in Grace.
          </motion.h1>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 0.8 }}
            className="font-sans text-ivory/70 text-sm md:text-base max-w-lg mb-10 leading-relaxed">
            Celebrating Gujarat's timeless artistry through handcrafted ethnic fashion
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.8 }}
            className="flex flex-col sm:flex-row gap-4">
            <Link to="/shop" className="px-10 py-4 font-sans text-xs tracking-royal uppercase transition-all duration-500 hover:shadow-gold"
              style={{ background: '#C9A84C', color: '#2A0808' }}>
              Explore Collection
            </Link>
            <Link to="/shop?sort=new" className="px-10 py-4 font-sans text-xs tracking-royal uppercase border border-ivory/40 text-ivory hover:border-gold hover:text-gold transition-all duration-500">
              Shop New Arrivals
            </Link>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <span className="font-sans text-[9px] tracking-royal uppercase text-ivory/40">Scroll</span>
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }}>
            <ChevronDown className="w-4 h-4 text-gold/60" />
          </motion.div>
        </motion.div>
      </section>

      {/* ── 2. COLLECTIONS STRIP ──────────────────────────────────── */}
      <section className="py-24 bg-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 mb-14">
          <SectionHeader tag="Our Collections" title="Curated for" titleLine2="Every Occasion"
            subtitle="From festive celebrations to bridal moments — discover handcrafted elegance for life's most beautiful chapters." />
        </div>
        <div className="px-6 max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {COLLECTIONS.map((col, i) => (
              <motion.div key={col.id} variants={fadeUp} initial="hidden" whileInView="show" custom={i}
                viewport={{ once: true }} className="group cursor-pointer">
                <Link to={`/shop?category=${encodeURIComponent(col.name)}`}>
                  <div className="aspect-[3/4] overflow-hidden bg-sand relative mb-3">
                    <img src={col.img} alt={col.name}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-maroon-dark/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                      <span className="font-sans text-[9px] tracking-royal uppercase text-gold bg-maroon-dark/80 px-2 py-1">{col.tag}</span>
                    </div>
                  </div>
                  <p className="font-display text-sm text-text group-hover:text-primary transition-colors" style={{ fontWeight: 400 }}>
                    {col.name}
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <GoldDivider className="max-w-3xl mx-auto px-6" />

      {/* ── 3. FEATURED PRODUCTS ─────────────────────────────────── */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <SectionHeader tag="Featured Pieces" title="The Edit" titleLine2="This Season"
            subtitle="Handpicked masterpieces from our artisan community — each piece tells a story of heritage and grace." className="mb-16" />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {FEATURED_PRODUCTS.map((p, i) => (
              <motion.div key={p.id} variants={fadeUp} initial="hidden" whileInView="show" custom={i} viewport={{ once: true }}
                className={`group ${i === 0 || i === 3 ? 'lg:mt-10' : ''}`}>
                <div className="relative overflow-hidden bg-sand aspect-[3/4] mb-4">
                  <img src={p.img} alt={p.name}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                  <div className="absolute top-3 left-3">
                    <ProductBadge type={p.badge} />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 flex gap-2">
                    <button onClick={() => handleQuickAdd(p)}
                      className="flex-1 py-3 font-sans text-[10px] tracking-heritage uppercase transition-all duration-300"
                      style={{ background: '#6B1A1A', color: '#F5EFE6' }}>
                      Add to Cart
                    </button>
                  </div>
                  {/* Gold border on hover */}
                  <div className="absolute inset-0 border border-gold/0 group-hover:border-gold/30 transition-all duration-700 pointer-events-none" />
                </div>
                <p className="font-sans text-[9px] tracking-royal uppercase text-text/40 mb-1">{p.category}</p>
                <Link to={`/product/${p.id}`}>
                  <h3 className="font-display text-lg text-text group-hover:text-primary transition-colors leading-tight mb-1" style={{ fontWeight: 400 }}>
                    {p.name}
                  </h3>
                </Link>
                <p className="font-display text-base text-primary">₹{p.price.toLocaleString()}</p>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-16">
            <Link to="/shop" className="inline-flex items-center gap-3 font-sans text-xs tracking-royal uppercase text-text/60 hover:text-primary transition-colors group">
              View All Collections
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── 4. ARTISAN STORY ─────────────────────────────────────── */}
      <section id="artisans" className="py-24 relative overflow-hidden" style={{ background: '#1A0505' }}>
        <div className="absolute inset-0 bandhani-pattern opacity-10 pointer-events-none" />
        <LotusMotif className="absolute top-16 left-8 hidden md:block" size={120} color="#C9A84C" opacity={0.08} />
        <LotusMotif className="absolute bottom-16 right-8 hidden md:block" size={160} color="#C9A84C" opacity={0.06} />

        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <SectionHeader tag="The Hands Behind the Heritage" title="Our Artisans" titleLine2="Our Soul"
            subtitle="Every piece is a collaboration between centuries-old craft knowledge and contemporary vision. Meet the women who bring it to life."
            light className="mb-16" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {ARTISANS.map((a, i) => (
              <motion.div key={a.name} variants={fadeUp} initial="hidden" whileInView="show" custom={i} viewport={{ once: true }}
                whileHover="hovered"
                className="relative cursor-default">
                <div className="aspect-[4/5] overflow-hidden mb-5 relative">
                  <motion.img
                    src={a.img} alt={a.name}
                    className="w-full h-full object-cover"
                    initial={{ filter: 'grayscale(100%)', scale: 1 }}
                    variants={{
                      hovered: { filter: 'grayscale(0%)', scale: 1.05 }
                    }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-maroon-dark/80 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <p className="font-sans text-[9px] tracking-royal uppercase text-gold/70 mb-1">{a.years}</p>
                    <h3 className="font-display text-xl text-ivory" style={{ fontWeight: 400 }}>{a.name}</h3>
                    <p className="font-sans text-xs text-ivory/60 mt-0.5">{a.craft} · {a.region}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-16">
            <p className="font-display italic text-ivory/30 text-2xl mb-6" style={{ fontWeight: 300 }}>
              "Behind every masterpiece is a woman who mastered her craft over decades."
            </p>
          </div>
        </div>
      </section>

      {/* ── 5. CULTURAL STORYTELLING ─────────────────────────────── */}
      <section className="py-24 bg-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}
              className="relative">
              <div className="aspect-square overflow-hidden">
                <img src="/assets/cultural_bandhani.png" alt="Gujarati Bandhani Art"
                  className="w-full h-full object-cover" />
              </div>
              {/* Floating artisan inset — desktop only */}
              <div className="absolute -bottom-6 -right-6 w-40 h-48 hidden lg:block">
                <img src="/assets/artisan_bandhani.png" alt="Artisan" className="w-full h-full object-cover border-4 border-ivory shadow-luxury" />
              </div>
              <div className="absolute top-4 -left-4 w-16 h-16 hidden lg:flex items-center justify-center" style={{ background: '#2A0808' }}>
                <LotusMotif size={48} color="#C9A84C" opacity={0.8} animate={false} />
              </div>
            </motion.div>

            <motion.div variants={fadeUp} initial="hidden" whileInView="show" custom={1} viewport={{ once: true }}
              className="flex flex-col gap-6">
              <span className="font-sans text-[11px] tracking-royal uppercase text-gold">Gujarat's Living Heritage</span>
              <h2 className="font-display font-light text-text leading-none"
                style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)' }}>
                The Art of<br /><span className="italic">Bandhani</span>
              </h2>
              <div className="h-px w-20 bg-gold/40" />
              <p className="font-sans text-sm text-text/60 leading-relaxed">
                Bandhani — the ancient resist-dyeing craft of Gujarat — is more than textile art. It is a meditation, a community, a language passed from mother to daughter across generations. Each dot tied by hand, each pattern a prayer.
              </p>
              <blockquote className="border-l-2 border-gold pl-6 py-2">
                <p className="font-display italic text-xl text-text/60" style={{ fontWeight: 300 }}>
                  "In every knot lies a wish. In every pattern, a story older than memory."
                </p>
              </blockquote>
              <p className="font-sans text-sm text-text/60 leading-relaxed">
                At Shree Shakti, we work directly with over 200 artisan families across Jamnagar, Bhuj, and Kutch — ensuring fair wages, preserved traditions, and the continuation of an irreplaceable art form.
              </p>
              <Link to="/shop" className="inline-flex items-center gap-3 font-sans text-xs tracking-heritage uppercase text-primary hover:text-gold transition-colors group mt-2">
                Explore Bandhani Collection
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      <GoldDivider className="max-w-3xl mx-auto px-6" />

      {/* ── 6. TESTIMONIALS ──────────────────────────────────────── */}
      <section className="py-24 bg-sand/40 relative overflow-hidden">
        <div className="absolute inset-0 fabric-texture pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6">
          <SectionHeader tag="What Our Patrons Say" title="Words of" titleLine2="Grace" className="mb-16" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={t.name} variants={fadeUp} initial="hidden" whileInView="show" custom={i} viewport={{ once: true }}
                className="bg-ivory p-8 relative shadow-card hover:shadow-card-hover transition-all duration-700">
                <Quote className="w-8 h-8 text-gold/30 mb-4" />
                <p className="font-display italic text-text/70 text-lg leading-relaxed mb-6" style={{ fontWeight: 300 }}>
                  "{t.text}"
                </p>
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-3.5 h-3.5 fill-gold text-gold" />
                  ))}
                </div>
                <div className="h-px bg-gold/20 mb-4" />
                <p className="font-sans text-sm text-text font-medium">{t.name}</p>
                <p className="font-sans text-xs text-text/40">{t.location}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. INSTAGRAM / SOCIAL ────────────────────────────────── */}
      <section className="py-24 bg-ivory">
        <div className="max-w-7xl mx-auto px-6">
          <SectionHeader tag="@shreeshakti" title="Drape" titleLine2="The Story"
            subtitle="Follow our journey of heritage, craft, and feminine elegance." className="mb-12" />

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
            {[
              '/assets/hero_main.png',
              '/assets/collection_bridal.png',
              '/assets/artisan_bandhani.png',
              '/assets/product_lehenga_bridal.png',
              '/assets/collection_navratri.png',
              '/assets/artisan_zardozi.png',
            ].map((src, i) => (
              <motion.div key={i} variants={fadeUp} initial="hidden" whileInView="show" custom={i} viewport={{ once: true }}
                className="group aspect-square overflow-hidden relative cursor-pointer bg-sand">
                <img src={src} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-maroon-dark/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                  <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6 opacity-80">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                  </svg>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
