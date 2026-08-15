import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const transformations = [
  {
    id: 1,
    name: 'عبدالرحمن رمضان',
    beforeImage: '/assets/transformations/before1.jpg',
    afterImage: '/assets/transformations/After1.jpg',
  },
  {
    id: 2,
    name: 'حسن جمال',
    beforeImage: '/assets/transformations/before2.jpeg',
    afterImage: '/assets/transformations/after2.jpeg',
  },
  {
    id: 3,
    name: 'مصطفي عبده',
    beforeImage: '/assets/transformations/before3.jpeg',
    afterImage: '/assets/transformations/after3.jpeg',
  },
  {
    id: 4,
    name: 'حسام خالد',
    beforeImage: '/assets/transformations/before4.jpeg',
    afterImage: '/assets/transformations/after4.jpeg',
  },
];

const Transformations = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { t, dir } = useLanguage();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <section ref={sectionRef} id="transformations" className="py-32 bg-[#050505] relative z-40 overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-[#0a0a0a] via-[#050505] to-[#050505]" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,_rgba(212,168,83,0.08)_0%,_transparent_70%)] pointer-events-none" />
      </div>
      
      <div className="section-padding relative z-10">
        <div className="max-w-[1400px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mb-16"
          >
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6">
              <Sparkles className="w-4 h-4 text-gold" />
              <span className="text-white/80 text-xs font-bold tracking-[0.2em] uppercase">
                {t('transformations.title')}
              </span>
            </div>
            <h2 className="heading-display text-3xl lg:text-4xl xl:text-5xl text-white mb-4">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold to-gold-light">{t('transformations.title')}</span>
            </h2>
            <p className="text-white/50 text-lg max-w-lg">{t('transformations.subtitle')}</p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            {transformations.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.7, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="group bento-card"
              >
                <div className="glass-card-premium p-4 rounded-3xl">
                  <div className="grid grid-cols-2 gap-3 relative">
                    {/* VS Badge */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-gradient-to-br from-gold to-gold-dark text-black flex items-center justify-center font-black text-xs shadow-lg shadow-gold/30 border-2 border-black/20">
                      VS
                    </div>
                    
                    <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-lg">
                      <img
                        src={item.beforeImage}
                        alt={`${item.name} before`}
                        className="w-full h-full object-cover object-top filter grayscale-[30%] transition-all duration-500 group-hover:grayscale-0"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute bottom-3 start-3">
                        <span className="px-3 py-1.5 bg-black/60 backdrop-blur-md border border-white/10 text-white/90 text-xs font-semibold rounded-full">
                          {t('transformations.before')}
                        </span>
                      </div>
                    </div>

                    <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-lg group-hover:shadow-gold/20 transition-shadow duration-300">
                      <img
                        src={item.afterImage}
                        alt={`${item.name} after`}
                        className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute bottom-3 start-3">
                        <span className="px-3 py-1.5 bg-gradient-to-r from-gold to-gold-dark shadow-[0_0_10px_rgba(212,168,83,0.5)] text-black text-xs font-bold rounded-full">
                          {t('transformations.after')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 text-center">
                    <p className="text-white font-bold text-lg tracking-wide font-display">{item.name}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <a
              href="https://wa.me/201001230782"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              {t('hero.start_now')}
            </a>
            <a
              href="https://www.instagram.com/amr.salaheldien"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-gold hover:text-white transition-colors font-bold uppercase tracking-wider text-sm group"
            >
              {t('transformations.see_more')}
              <span className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center group-hover:bg-gold group-hover:text-black transition-all duration-300">
                <ArrowIcon className="w-4 h-4" />
              </span>
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Transformations;
