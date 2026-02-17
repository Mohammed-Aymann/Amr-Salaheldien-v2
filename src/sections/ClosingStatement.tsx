import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const ClosingStatement = () => {
  const sectionRef = useRef<HTMLElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start']
  });

  const backgroundScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.12, 1, 1.08]);
  const backgroundOpacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.6, 1, 1, 0.7]);
  const textY = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [80, 0, 0, -40]);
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
          src="/assets/images/closing-gym.jpg"
          alt="Start today"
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
            START <span className="text-gold">TODAY</span>. NOT MONDAY.
          </h2>
          
          <p className="text-text-secondary text-base sm:text-lg lg:text-xl max-w-2xl mx-auto leading-relaxed mb-8">
            Book a free 15-minute call. We'll map your first 90 days and create a plan 
            that fits your lifestyle.
          </p>

          <motion.a
            href="https://wa.me/201001230782"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Book a Free Call
            <ArrowRight className="w-4 h-4" />
          </motion.a>
        </motion.div>

        {/* Bottom-right microcopy */}
        <motion.div
          style={{ opacity: textOpacity }}
          className="absolute bottom-8 right-6 lg:right-[6vw] max-w-xs text-right"
        >
          <p className="text-sm text-text-secondary/80">
            Spots open each month. Priority given to early bookings.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default ClosingStatement;
