import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';

const transformations = [
  { id: 1, name: 'Hassan gamal', image: '/assets/transformations/after2.jpeg' },
  { id: 2, name: 'Abdelrahman Ramadan', image: '/assets/transformations/After1.jpg' },
  { id: 3, name: 'Mostafa Abdo', image: '/assets/transformations/after3.jpeg' },
  { id: 4, name: 'Hossam khaled', image: '/assets/transformations/after4.jpeg' },
];

const TopTransformations = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useLanguage();

  return (
    <section ref={sectionRef} id="testimonials" className="py-28 bg-[#050505] relative z-20 overflow-hidden">
      {/* Smooth transition from hero */}
      <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-[#050505] to-transparent pointer-events-none z-10" />
      
      <div className="section-padding relative z-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mb-12"
        >
          <h2 className="heading-display text-3xl lg:text-4xl xl:text-5xl text-white">
            {t('transformations.top_title')}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold to-gold-light">{t('transformations.top_title2')}</span>
          </h2>
        </motion.div>

        <div className="relative overflow-hidden w-full max-w-full">
          {/* Gradient overlays for the edges */}
          <div className="absolute top-0 left-0 w-32 h-full bg-gradient-to-r from-[#050505] to-transparent z-10" />
          <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-[#050505] to-transparent z-10" />

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex gap-6 overflow-hidden py-8"
          >
            <div className="flex shrink-0 gap-6 animate-marquee hover:[animation-play-state:paused] will-change-transform transform-gpu translate-z-0">
              {[...transformations, ...transformations, ...transformations].map((item, index) => (
                <div
                  key={`${item.id}-${index}`}
                  className="flex-shrink-0 w-56 lg:w-64"
                >
                  <div className="relative aspect-[3/4] rounded-2xl overflow-hidden group bento-card glass-card-premium p-1">
                    <div className="w-full h-full rounded-xl overflow-hidden relative">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 filter saturate-75 group-hover:saturate-100"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />
                      <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 transition-transform duration-300 group-hover:translate-y-0">
                        <p className="text-gold font-bold text-lg drop-shadow-lg font-display">{item.name}</p>
                        <div className="h-[2px] w-8 bg-gradient-to-r from-gold to-transparent mt-2 transition-all duration-300 group-hover:w-full"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TopTransformations;
