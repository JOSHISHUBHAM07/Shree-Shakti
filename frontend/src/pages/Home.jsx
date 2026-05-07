import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

gsap.registerPlugin(ScrollTrigger);

const featuredProducts = [
  { id: 1, name: 'Royal Crimson Saree', price: '₹12,499', image: '/assets/saree_model_1778095748088.png' },
  { id: 2, name: 'Blush Rose Kurti', price: '₹4,999', image: '/assets/kurti_model_1778095763402.png' },
  { id: 3, name: 'Gold Fusion Dress', price: '₹8,999', image: '/assets/western_model_1778095780004.png' },
  { id: 4, name: 'Regal Festive Lehenga', price: '₹24,999', image: '/assets/festive_model_1778095801416.png' }
];

const Home = () => {
  const heroRef = useRef(null);
  const featuredRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    // Hero Animation (slow, premium fade and scale)
    gsap.fromTo(
      heroRef.current,
      { opacity: 0, scale: 0.95 },
      { opacity: 1, scale: 1, duration: 1.5, ease: 'power3.out', delay: 0.2 }
    );

    // Featured Collection Stagger
    gsap.fromTo(
      cardsRef.current,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.2,
        scrollTrigger: {
          trigger: featuredRef.current,
          start: 'top 75%',
        }
      }
    );
  }, []);

  return (
    <div className="w-full">
      {/* 1. HERO SECTION */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-background">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 mix-blend-multiply"
          style={{ backgroundImage: `url('/assets/hero_bg_1778095725249.png')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/90 pointer-events-none" />
        
        {/* Floating Sparkles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <div 
              key={i} 
              className="absolute w-1.5 h-1.5 bg-accent rounded-full opacity-40 animate-pulse shadow-[0_0_8px_rgba(212,175,55,0.8)]"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animationDuration: `${Math.random() * 3 + 2}s`,
                animationDelay: `${Math.random() * 2}s`
              }}
            />
          ))}
        </div>

        <div ref={heroRef} className="z-10 text-center px-4 flex flex-col items-center mt-16">
          <h1 className="font-script text-7xl md:text-[9rem] text-primary font-bold mb-6 drop-shadow-sm leading-none">
            Shree Shakti
          </h1>
          <p className="font-serif text-lg md:text-2xl text-text mb-12 tracking-[0.3em] uppercase">
            Our Signature Collection
          </p>
          <Link to="/shop" className="px-12 py-5 bg-primary text-white font-sans text-sm tracking-widest uppercase hover:bg-secondary hover:text-primary transition-all duration-700 rounded-sm hover:shadow-[0_4px_20px_rgba(177,18,38,0.3)] inline-block">
            Shop Now
          </Link>
        </div>
      </section>

      {/* 2. FEATURED COLLECTION */}
      <section ref={featuredRef} className="py-32 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl text-text mb-4">Featured Collection</h2>
            <div className="w-16 h-0.5 bg-accent mx-auto" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product, index) => (
              <div 
                key={product.id} 
                ref={el => cardsRef.current[index] = el}
                className="group cursor-pointer flex flex-col"
              >
                <div className="relative overflow-hidden aspect-[3/4] mb-4 bg-background">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                  />
                  {/* Hover Overlay Button */}
                  <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end justify-center pb-6">
                    <button className="px-6 py-3 bg-white text-primary text-xs uppercase tracking-widest font-medium transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 hover:bg-primary hover:text-white">
                      Quick View
                    </button>
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="font-serif text-lg text-text mb-1 group-hover:text-primary transition-colors">{product.name}</h3>
                  <p className="font-sans text-sm text-gray-500">{product.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. NEW ARRIVALS (Simple horizontal banner for now) */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2">
            <div className="aspect-[4/5] overflow-hidden bg-white shadow-xl p-4">
              <img src="/assets/saree_model_1778095748088.png" alt="New Arrival" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="md:w-1/2 flex flex-col items-start">
            <p className="text-accent tracking-[0.2em] text-xs font-bold uppercase mb-4">Just Landed</p>
            <h2 className="font-serif text-4xl md:text-6xl text-text mb-6 leading-tight">The Royal<br />Crimson Edit</h2>
            <p className="text-gray-600 mb-8 font-sans leading-relaxed">
              Experience the pinnacle of luxury with our new deep red collection. Handcrafted with meticulous attention to detail, blending traditional Indian artistry with modern elegance.
            </p>
            <Link to="/shop" className="border-b border-text pb-1 uppercase tracking-widest text-sm font-medium hover:text-primary hover:border-primary transition-colors inline-block mt-8">
              Explore Collection
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
