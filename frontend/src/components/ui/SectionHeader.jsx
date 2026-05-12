import React from 'react';
import { motion } from 'framer-motion';

const SectionHeader = ({
  tag,
  title,
  titleLine2,
  subtitle,
  align = 'center',
  light = false,
  className = '',
}) => {
  const alignClass = align === 'left' ? 'items-start text-left' : 'items-center text-center';
  const textColor = light ? 'text-ivory' : 'text-text';
  const tagColor = light ? 'text-gold-light' : 'text-gold';
  const subColor = light ? 'text-ivory/60' : 'text-text/50';

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className={`flex flex-col ${alignClass} ${className}`}
    >
      {tag && (
        <span className={`font-sans text-[11px] tracking-royal uppercase mb-4 ${tagColor}`}>
          {tag}
        </span>
      )}
      <h2 className={`font-display font-light leading-none ${textColor}`}
        style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', letterSpacing: '-0.01em' }}>
        {title}
        {titleLine2 && (
          <>
            <br />
            <span className="italic">{titleLine2}</span>
          </>
        )}
      </h2>
      {subtitle && (
        <p className={`font-sans text-sm leading-relaxed mt-5 max-w-lg ${subColor}`}>
          {subtitle}
        </p>
      )}
      {/* Gold accent line */}
      <div className={`mt-6 flex ${align === 'center' ? 'justify-center' : ''}`}>
        <div className="h-px w-16 bg-gold opacity-60" />
        <div className="h-px w-4 bg-gold mx-1 opacity-30" />
        <div className="h-px w-2 bg-gold opacity-15" />
      </div>
    </motion.div>
  );
};

export default SectionHeader;
