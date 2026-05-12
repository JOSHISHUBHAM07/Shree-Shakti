import React from 'react';
import { motion } from 'framer-motion';

const LotusMotif = ({ className = '', size = 80, color = '#C9A84C', opacity = 0.2, animate = true }) => {
  const Wrapper = animate ? motion.div : 'div';
  const wrapperProps = animate
    ? { animate: { scale: [1, 1.05, 1], opacity: [opacity, opacity * 1.5, opacity] }, transition: { duration: 5, repeat: Infinity, ease: 'easeInOut' } }
    : {};

  return (
    <Wrapper className={`pointer-events-none select-none ${className}`} style={{ width: size, height: size }} {...wrapperProps}>
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity }}>
        {/* Center circle */}
        <circle cx="50" cy="55" r="7" fill={color} opacity="0.9" />
        {/* Inner petals */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
          <ellipse
            key={i}
            cx="50" cy="55" rx="5" ry="14"
            fill={color}
            opacity="0.7"
            transform={`rotate(${angle} 50 55)`}
          />
        ))}
        {/* Outer petals */}
        {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((angle, i) => (
          <ellipse
            key={`outer-${i}`}
            cx="50" cy="55" rx="3.5" ry="11"
            fill={color}
            opacity="0.4"
            transform={`rotate(${angle} 50 55)`}
          />
        ))}
        {/* Stem */}
        <path d="M50 62 Q48 75 45 82 Q50 80 55 82 Q52 75 50 62Z" fill={color} opacity="0.5" />
        {/* Leaves */}
        <path d="M50 72 Q40 68 35 72 Q42 78 50 75Z" fill={color} opacity="0.35" />
        <path d="M50 72 Q60 68 65 72 Q58 78 50 75Z" fill={color} opacity="0.35" />
      </svg>
    </Wrapper>
  );
};

export default LotusMotif;
