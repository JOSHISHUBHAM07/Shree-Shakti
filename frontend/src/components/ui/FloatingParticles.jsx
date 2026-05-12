import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  size: Math.random() * 3 + 1.5,
  x: Math.random() * 100,
  y: Math.random() * 100,
  delay: Math.random() * 4,
  duration: Math.random() * 6 + 7,
  opacity: Math.random() * 0.4 + 0.2,
}));

const FloatingParticles = ({ count = 18, className = '' }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const particles = containerRef.current.querySelectorAll('.particle');
    particles.forEach((el) => {
      gsap.to(el, {
        y: `${-(Math.random() * 80 + 40)}px`,
        x: `${(Math.random() - 0.5) * 60}px`,
        opacity: 0,
        duration: Math.random() * 5 + 6,
        delay: Math.random() * 4,
        ease: 'power1.out',
        repeat: -1,
        repeatDelay: Math.random() * 2,
        repeatRefresh: true,
      });
    });
  }, []);

  return (
    <div ref={containerRef} className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      {PARTICLES.slice(0, count).map((p) => (
        <div
          key={p.id}
          className="particle absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            top: `${p.y}%`,
            background: `radial-gradient(circle, #E8C97A, #C9A84C)`,
            opacity: p.opacity,
            boxShadow: `0 0 ${p.size * 3}px rgba(201,168,76,0.7)`,
          }}
        />
      ))}
    </div>
  );
};

export default FloatingParticles;
