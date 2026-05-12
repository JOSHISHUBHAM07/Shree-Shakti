import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import LotusMotif from '../components/ui/LotusMotif';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.33, 1, 0.68, 1] } }
};

export default function Artisans() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-background min-h-screen pt-24 pb-20 overflow-hidden">
      {/* Hero Section */}
      <section className="relative px-6 max-w-7xl mx-auto mb-24 md:mb-40 pt-10">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="text-center max-w-3xl mx-auto">
          <p className="font-sans text-[10px] tracking-royal uppercase text-gold mb-6">Our Heritage</p>
          <h1 className="font-display font-light text-text leading-tight mb-8" style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)' }}>
            The Hands that <br /><span className="italic text-primary">Weave Magic.</span>
          </h1>
          <p className="font-sans text-text/60 text-sm md:text-base leading-relaxed max-w-xl mx-auto">
            At Shree Shakti, we honor the masterful artisans who have passed down the sacred art of handloom weaving through generations. Every thread tells a story of devotion, skill, and heritage.
          </p>
        </motion.div>
      </section>

      {/* Story 1 */}
      <section className="px-6 max-w-7xl mx-auto mb-24 md:mb-40">
        <div className="flex flex-col md:flex-row items-center gap-10 md:gap-20">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp} className="w-full md:w-1/2 relative">
            <div className="aspect-[4/5] bg-sand overflow-hidden relative">
              <img src="/assets/hero_main.png" alt="Artisan weaving" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000" />
              <div className="absolute inset-0 bg-maroon-dark/10 mix-blend-multiply" />
            </div>
            <LotusMotif size={120} color="#C9A84C" opacity={0.15} className="absolute -bottom-10 -right-10 rotate-45" />
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp} className="w-full md:w-1/2">
            <p className="font-sans text-[10px] tracking-royal uppercase text-primary mb-4">Varanasi, Uttar Pradesh</p>
            <h2 className="font-display text-4xl text-text mb-6 leading-tight">The Banarasi <br /><span className="italic">Legacy</span></h2>
            <p className="font-sans text-sm text-text/70 leading-relaxed mb-8">
              Our master weavers in Varanasi continue a tradition that spans centuries. Using the intricate Kadwa technique, each motif is woven separately, resulting in a fabric that is as much a piece of art as it is a garment. The rhythmic clack of the handloom is a testament to patience and unparalleled skill.
            </p>
            <Link to="/shop?category=Sarees" className="inline-flex items-center gap-3 font-sans text-xs tracking-heritage uppercase text-text hover:text-primary transition-colors">
              Explore Banarasi Collection <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Story 2 */}
      <section className="px-6 max-w-7xl mx-auto mb-24 md:mb-40">
        <div className="flex flex-col md:flex-row-reverse items-center gap-10 md:gap-20">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp} className="w-full md:w-1/2 relative">
            <div className="aspect-[4/5] bg-sand overflow-hidden relative">
              <img src="/assets/hero_alt.png" alt="Bandhani tying" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000" />
              <div className="absolute inset-0 bg-maroon-dark/10 mix-blend-multiply" />
            </div>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp} className="w-full md:w-1/2 md:pr-10">
            <p className="font-sans text-[10px] tracking-royal uppercase text-gold mb-4">Kutch, Gujarat</p>
            <h2 className="font-display text-4xl text-text mb-6 leading-tight">The Art of <br /><span className="italic">Bandhani</span></h2>
            <p className="font-sans text-sm text-text/70 leading-relaxed mb-8">
              The intricate tie-and-dye technique of Bandhani requires meticulous precision. Our women artisans in Kutch pinch and tie thousands of tiny knots to create mesmerizing patterns before the fabric is dyed. This labor of love creates a vibrant tapestry that celebrates life and culture.
            </p>
            <Link to="/shop?category=Festive" className="inline-flex items-center gap-3 font-sans text-xs tracking-heritage uppercase text-text hover:text-gold transition-colors">
              Discover Bandhani <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="bg-maroon-dark py-24 text-center px-6 relative overflow-hidden">
        <div className="absolute inset-0 bandhani-pattern opacity-10" />
        <LotusMotif size={200} color="#C9A84C" opacity={0.05} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="relative z-10 max-w-2xl mx-auto">
          <h2 className="font-display text-3xl md:text-5xl text-ivory mb-6" style={{ fontWeight: 300 }}>Ethical Craftsmanship</h2>
          <p className="font-sans text-sm text-ivory/60 leading-relaxed mb-10">
            We are committed to fair trade practices, ensuring our artisans receive equitable compensation for their extraordinary talent. By choosing Shree Shakti, you are directly supporting the livelihoods of weaving communities and preserving India's textile heritage.
          </p>
          <Link to="/shop" className="inline-block border border-gold/50 text-gold px-10 py-4 font-sans text-xs tracking-heritage uppercase hover:bg-gold hover:text-maroon-dark transition-all duration-300">
            Support The Artisans
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
