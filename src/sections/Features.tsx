import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Clock, UserCheck, Utensils, Zap } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { TranslationKey } from '@/lib/translations';

const Features = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });

  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  
  const { t, language } = useLanguage();
  const isRtl = language === 'ar';

  const features: { icon: typeof Clock; titleKey: TranslationKey; descKey: TranslationKey; span: string }[] = [
    { icon: UserCheck, titleKey: 'features.personalized.title', descKey: 'features.personalized.desc', span: 'col-span-12 lg:col-span-8' },
    { icon: Clock, titleKey: 'features.support.title', descKey: 'features.support.desc', span: 'col-span-12 lg:col-span-4' },
    { icon: Utensils, titleKey: 'features.nutrition.title', descKey: 'features.nutrition.desc', span: 'col-span-12 lg:col-span-12' },
  ];

  return (
    <section ref={sectionRef} id="features" className="py-32 bg-[#050505] relative z-30 overflow-hidden">
      {/* Dynamic Background */}
      <motion.div 
        style={{ y: backgroundY }}
        className="absolute inset-0 z-0 opacity-40 pointer-events-none"
      >
        <div className="absolute top-[20%] left-[10%] w-[40vw] h-[40vw] max-w-[600px] bg-gradient-to-tr from-gold/10 to-transparent rounded-full blur-[120px] animate-pulse-soft"></div>
        <div className="absolute bottom-[10%] right-[10%] w-[30vw] h-[30vw] max-w-[500px] bg-gradient-to-tl from-gold/5 to-transparent rounded-full blur-[100px]"></div>
      </motion.div>

      <div className="section-padding relative z-10">
        <div className="max-w-[1400px] mx-auto">
          
          <div className="flex flex-col lg:flex-row justify-between items-end gap-8 mb-20">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl"
            >
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6">
                <Zap className="w-4 h-4 text-gold" />
                <span className="text-white/80 text-xs font-bold tracking-[0.2em] uppercase">
                  {t('features.heading1')}
                </span>
              </div>
              
              <h2 className="heading-display text-4xl lg:text-5xl xl:text-6xl text-white leading-[1.1]">
                {t('features.heading2')} {t('features.heading3')} <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold to-gold-light">
                  {t('features.heading4')}
                </span>
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: isRtl ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:block pb-4"
            >
              <p className="text-white/50 text-lg max-w-sm text-right">
                {t('features.heading5')} {t('features.heading6')} {t('features.heading7')}
              </p>
            </motion.div>
          </div>

          {/* Bento Grid */}
          <div className="bento-grid">
            {features.map((feature, index) => (
              <motion.div
                key={feature.titleKey}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7, delay: index * 0.15, ease: [0.16, 1, 0.3, 1] }}
                className={`${feature.span} group bento-card`}
              >
                <div className={`glass-card-premium p-8 md:p-12 rounded-3xl h-full flex flex-col justify-between relative z-10 transition-transform duration-500 group-hover:scale-[1.01] overflow-hidden ${index === 2 ? 'lg:flex-row lg:items-center lg:gap-12' : ''}`}>
                  
                  {/* Decorative Gradient Background inside card */}
                  <div className="absolute -top-32 -right-32 w-64 h-64 bg-gold/10 rounded-full blur-[60px] group-hover:bg-gold/20 transition-colors duration-500 pointer-events-none"></div>

                  <div className={`mb-8 ${index === 2 ? 'lg:mb-0 lg:w-1/3' : ''}`}>
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white/10 to-white/0 border border-white/10 flex items-center justify-center mb-8 group-hover:border-gold/30 group-hover:shadow-[0_0_30px_rgba(212,168,83,0.15)] transition-all duration-500">
                      <feature.icon className="w-8 h-8 text-gold group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    
                    <h3 className="text-white font-bold text-2xl lg:text-3xl mb-4 tracking-tight group-hover:text-gold transition-colors duration-300 font-display">
                      {t(feature.titleKey)}
                    </h3>
                  </div>

                  <div className={`${index === 2 ? 'lg:w-2/3 lg:border-l lg:border-white/10 lg:pl-12 lg:py-6' : ''}`}>
                    <p className="text-white/60 text-lg leading-relaxed font-light">
                      {t(feature.descKey)}
                    </p>
                  </div>
                  
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
