'use client';

import { motion } from 'framer-motion';

interface AmbientBackgroundProps {
  theme: 'dark' | 'light';
}

export function AmbientBackground({ theme }: AmbientBackgroundProps) {
  const isDark = theme === 'dark';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Base gradient */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 20% 20%, #2a0d22 0%, #120810 55%, #0c050b 100%)'
            : 'radial-gradient(circle at 20% 20%, #ffe4f2 0%, #fff5f9 55%, #fdf2f8 100%)',
        }}
      />

      {/* Top-left sakura orb */}
      <motion.div
        animate={{
          x: [0, 40, -20, 0],
          y: [0, 30, -15, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full blur-[110px]"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(255, 102, 178, 0.34), rgba(244, 63, 94, 0.08))'
            : 'radial-gradient(circle, rgba(244, 114, 182, 0.42), rgba(251, 113, 133, 0.12))',
        }}
      />

      {/* Center-right lavender orb */}
      <motion.div
        animate={{
          x: [0, -45, 25, 0],
          y: [0, -35, 20, 0],
          scale: [1, 0.94, 1.1, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 -right-28 h-[500px] w-[500px] rounded-full blur-[120px]"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(192, 132, 252, 0.28), rgba(236, 72, 153, 0.06))'
            : 'radial-gradient(circle, rgba(216, 180, 254, 0.48), rgba(244, 114, 182, 0.14))',
        }}
      />

      {/* Bottom rose glow */}
      <motion.div
        animate={{
          x: [0, 30, -30, 0],
          y: [0, -20, 25, 0],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-36 left-1/3 h-[420px] w-[540px] rounded-full blur-[120px]"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(251, 113, 133, 0.24), rgba(168, 85, 247, 0.05))'
            : 'radial-gradient(circle, rgba(251, 182, 206, 0.55), rgba(233, 213, 255, 0.2))',
        }}
      />

      {/* Subtle noise/grid sheen */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255, 255, 255, 0.8) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  );
}
