import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import type { TranslationKey } from '@/lib/translations';

const HowItWorks = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });
  const lineHeight = useTransform(scrollYProgress, [0.1, 0.9], ["0%", "100%"]);
  const { t, language } = useLanguage();
  const isRtl = language === 'ar';

  const steps: { number: string; titleKey: TranslationKey; descKey: TranslationKey }[] = [
    { number: '01', titleKey: 'how.step1.title', descKey: 'how.step1.desc' },
    { number: '02', titleKey: 'how.step2.title', descKey: 'how.step2.desc' },
    { number: '03', titleKey: 'how.step3.title', descKey: 'how.step3.desc' },
    { number: '04', titleKey: 'how.step4.title', descKey: 'how.step4.desc' },
  ];

  return (
    <section
      ref={sectionRef}
      className="bg-[#0a0a0a] relative z-50 overflow-hidden py-32"
    >
      {/* Background elements */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-[#050505] to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-[#050505] to-transparent"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[900px] bg-[radial-gradient(circle_at_center,_rgba(212,168,83,0.05)_0%,_transparent_70%)] pointer-events-none"></div>
      </div>

      <div className="section-padding relative z-10">
        <div className="max-w-[1400px] mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="text-center mb-20"
          >
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6">
              <span className="w-2 h-2 rounded-full bg-gold animate-pulse"></span>
              <span className="text-white/80 text-xs font-bold tracking-[0.2em] uppercase">
                {t('how.title')}
              </span>
            </div>
            <h2 className="heading-display text-4xl lg:text-5xl xl:text-6xl text-white">
              {t('how.title')}
            </h2>
          </motion.div>

          {/* Desktop Layout: Timeline with center image */}
          <div className="hidden lg:grid lg:grid-cols-[1fr_auto_1fr] gap-8 items-start">

            {/* Left Column: Steps 1 & 3 */}
            <div className="flex flex-col gap-16 pt-8">
              {steps.filter((_, i) => i % 2 === 0).map((step, idx) => {
                const realIndex = idx * 2;
                return (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, x: isRtl ? 40 : -40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.7, delay: realIndex * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="group"
                  >
                    <div className={`glass-card-premium rounded-3xl p-8 relative overflow-hidden ${isRtl ? 'text-left' : 'text-right'}`}>
                      {/* Step number watermark */}
                      <div className={`absolute ${isRtl ? 'right-6' : 'left-6'} top-4 text-[80px] font-black text-white/[0.03] leading-none pointer-events-none select-none font-display`}>
                        {step.number}
                      </div>
                      
                      <div className="relative z-10">
                        <div className={`inline-flex items-center gap-2 mb-4 ${isRtl ? 'flex-row-reverse' : ''}`}>
                          <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold/20 to-gold/5 border border-gold/20 flex items-center justify-center text-gold font-black text-sm font-display">
                            {parseInt(step.number)}
                          </span>
                          <div className="w-8 h-[2px] bg-gradient-to-r from-gold/50 to-transparent group-hover:w-16 transition-all duration-500"></div>
                        </div>
                        <h3 className="text-white font-bold text-xl lg:text-2xl mb-3 tracking-tight font-display group-hover:text-gold transition-colors duration-300">
                          {t(step.titleKey)}
                        </h3>
                        <p className="text-white/50 text-base leading-relaxed font-light">
                          {t(step.descKey)}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Center: Vertical Line + Coach Image */}
            <div className="relative flex flex-col items-center">
              {/* Animated gold line */}
              <div className="absolute top-0 bottom-0 w-[2px] bg-white/5 rounded-full">
                <motion.div
                  style={{ height: lineHeight }}
                  className="w-full bg-gradient-to-b from-gold via-gold to-gold/20 rounded-full"
                />
              </div>
              {/* Coach image */}
              <div className="sticky top-32 z-10 mt-16">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="relative"
                >
                  <div className="w-48 xl:w-64 rounded-full overflow-hidden glass-card-premium p-2 relative">
                    <div className="absolute inset-0 rounded-full border-2 border-gold/20 animate-pulse-soft pointer-events-none z-20"></div>
                    <img
                      src="/assets/images/caoch10.png"
                      alt="Coach Standing"
                      className="w-full h-auto object-contain rounded-full filter drop-shadow-[0_0_40px_rgba(212,168,83,0.2)]"
                    />
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Right Column: Steps 2 & 4 */}
            <div className="flex flex-col gap-16 pt-40">
              {steps.filter((_, i) => i % 2 !== 0).map((step, idx) => {
                const realIndex = idx * 2 + 1;
                return (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, x: isRtl ? -40 : 40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.7, delay: realIndex * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="group"
                  >
                    <div className={`glass-card-premium rounded-3xl p-8 relative overflow-hidden ${isRtl ? 'text-right' : 'text-left'}`}>
                      {/* Step number watermark */}
                      <div className={`absolute ${isRtl ? 'left-6' : 'right-6'} top-4 text-[80px] font-black text-white/[0.03] leading-none pointer-events-none select-none font-display`}>
                        {step.number}
                      </div>

                      <div className="relative z-10">
                        <div className={`inline-flex items-center gap-2 mb-4 ${isRtl ? 'flex-row-reverse' : ''}`}>
                          <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold/20 to-gold/5 border border-gold/20 flex items-center justify-center text-gold font-black text-sm font-display">
                            {parseInt(step.number)}
                          </span>
                          <div className="w-8 h-[2px] bg-gradient-to-r from-gold/50 to-transparent group-hover:w-16 transition-all duration-500"></div>
                        </div>
                        <h3 className="text-white font-bold text-xl lg:text-2xl mb-3 tracking-tight font-display group-hover:text-gold transition-colors duration-300">
                          {t(step.titleKey)}
                        </h3>
                        <p className="text-white/50 text-base leading-relaxed font-light">
                          {t(step.descKey)}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Mobile Layout: Vertical timeline */}
          <div className="lg:hidden relative">
            {/* Coach image on mobile */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="flex justify-center mb-12"
            >
              <div className="w-40 rounded-full overflow-hidden glass-card-premium p-2">
                <img
                  src="/assets/images/caoch10.png"
                  alt="Coach Standing"
                  className="w-full h-auto object-contain rounded-full"
                />
              </div>
            </motion.div>

            {/* Timeline line */}
            <div className={`absolute top-48 bottom-20 ${isRtl ? 'right-6' : 'left-6'} w-[2px] bg-white/5`}>
              <motion.div
                style={{ height: lineHeight }}
                className="w-full bg-gradient-to-b from-gold via-gold to-gold/20 rounded-full"
              />
            </div>

            <div className="flex flex-col gap-8">
              {steps.map((step, index) => (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className={`${isRtl ? 'pr-14' : 'pl-14'} relative`}
                >
                  {/* Dot on timeline */}
                  <div className={`absolute ${isRtl ? 'right-[18px]' : 'left-[18px]'} top-8 w-3 h-3 rounded-full bg-gold shadow-[0_0_12px_rgba(212,168,83,0.5)] z-10`}></div>
                  
                  <div className="glass-card-premium rounded-2xl p-6 relative overflow-hidden">
                    <div className="absolute right-4 top-2 text-[60px] font-black text-white/[0.03] leading-none pointer-events-none select-none font-display">
                      {step.number}
                    </div>
                    <div className="relative z-10">
                      <span className="inline-flex w-8 h-8 rounded-lg bg-gold/10 border border-gold/20 items-center justify-center text-gold font-black text-xs mb-3 font-display">
                        {parseInt(step.number)}
                      </span>
                      <h3 className="text-white font-bold text-lg mb-2 tracking-tight font-display">
                        {t(step.titleKey)}
                      </h3>
                      <p className="text-white/50 text-sm leading-relaxed">
                        {t(step.descKey)}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-20 flex justify-center"
          >
            <a
              href="https://wa.me/201001230782"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              {t("hero.start_now")}
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
