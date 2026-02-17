import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const LifestyleStatement = () => {
  const sectionRef = useRef<HTMLElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start']
  });

  const backgroundScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.12, 1, 1.08]);
  const backgroundOpacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.6, 1, 1, 0.7]);
  const textY = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [80, 0, 0, -60]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[80vh] lg:min-h-screen w-full overflow-hidden flex items-center justify-center"
    >
      {/* Full-bleed background image */}
      <motion.div
        style={{ scale: backgroundScale, opacity: backgroundOpacity }}
        className="absolute inset-0"
      >
        <img
          src="/assets/images/lifestyle-gym.jpg"
          alt="Gym lifestyle"
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
        />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-dark-primary/70" />
        {/* Vignette */}
        <div className="vignette-overlay" />
      </motion.div>

      {/* Content */}
      <div className="relative z-10 w-full section-padding py-20">
        <motion.div
          style={{ y: textY, opacity: textOpacity }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="heading-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl text-white mb-6">
            KEEP YOUR{' '}
            <span className="text-gold">LIFESTYLE</span>
          </h2>
          
          <p className="text-text-secondary text-base sm:text-lg lg:text-xl max-w-2xl mx-auto leading-relaxed">
            Eat the foods you love. Train around your schedule. Stay consistent. 
            We build a plan that feels like you—just stronger.
          </p>
        </motion.div>

        {/* Bottom-left microcopy */}
        <motion.div
          style={{ opacity: textOpacity }}
          className="absolute bottom-8 left-6 lg:left-[6vw] max-w-xs"
        >
          <p className="text-sm text-text-secondary/80">
            No extreme diets. No hours in the gym. Just smart, sustainable progress.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default LifestyleStatement;
