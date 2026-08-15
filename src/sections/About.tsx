import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, User } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const About = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { t, dir } = useLanguage();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <section ref={sectionRef} id="about" className="py-32 bg-[#0a0a0a] relative z-[70] overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[radial-gradient(circle_at_center,_rgba(212,168,83,0.08)_0%,_transparent_70%)]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[radial-gradient(circle_at_center,_rgba(212,168,83,0.05)_0%,_transparent_70%)]" />
      </div>
      
      <div className="section-padding relative z-10">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">

            <motion.div
              initial={{ opacity: 0, x: dir === 'rtl' ? 30 : -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-8">
                <User className="w-4 h-4 text-gold" />
                <span className="text-white/80 text-xs font-bold tracking-[0.2em] uppercase">
                  {t('about.heading1')}
                </span>
              </div>
              
              <h2 className="heading-display text-4xl lg:text-5xl xl:text-6xl text-white mb-8 leading-[1.1]">
                {t('about.heading2')}
                <br />
                {t('about.heading3')}
                <br />
                {t('about.heading4')}
                <br />
                {t('about.heading5')}
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold to-gold-light">{t('about.heading6')} {t('about.heading7')}</span>
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: dir === 'rtl' ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="glass-card-premium p-8 lg:p-12 rounded-3xl relative overflow-hidden bento-card">
                {/* Interior glow */}
                <div className="absolute -top-20 -right-20 w-40 h-40 bg-gold/10 rounded-full blur-[60px] pointer-events-none"></div>
                
                <p className="text-white/90 leading-relaxed mb-6 text-lg font-light">{t('about.p1')}</p>
                <p className="text-white/60 leading-relaxed mb-6">{t('about.p2')}</p>
                <p className="text-white/60 leading-relaxed mb-6">{t('about.p3')}</p>
                <p className="text-white/60 leading-relaxed mb-8">{t('about.p4')}</p>
                
                <div className="p-5 rounded-2xl bg-gradient-to-r from-gold/10 to-gold/5 border border-gold/15 mb-10 inline-block">
                  <p className="text-white leading-relaxed font-medium">
                    {t('about.p5_prefix')}{' '}
                    <span className="text-gold font-black text-2xl px-1 font-display">{t('about.clients_count')}</span>{' '}
                    {t('about.p5_suffix')}
                  </p>
                </div>
                
                <div>
                  <a
                    href="https://wa.me/201001230782"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 text-gold hover:text-gold-light font-bold tracking-wide uppercase text-sm group"
                  >
                    {t('about.know_more')}
                    <span className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center group-hover:bg-gold group-hover:text-black transition-all duration-300">
                      <ArrowIcon className="w-4 h-4" />
                    </span>
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
