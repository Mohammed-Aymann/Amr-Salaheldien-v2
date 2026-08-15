import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Instagram, MessageCircle, Facebook, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const Hero = () => {
  const { t, language } = useLanguage();
  const isRtl = language === 'ar';
  const [wordIndex, setWordIndex] = useState(0);

  const dynamicWords = isRtl 
    ? ['جسمك', 'حياتك', 'صحتك', 'قوتك'] 
    : ['body', 'life', 'health', 'strength'];

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % dynamicWords.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [dynamicWords.length]);
  
  const socialLinks = [
    { icon: Instagram, href: 'https://www.instagram.com/amr.salaheldien', label: 'Instagram' },
    { icon: MessageCircle, href: 'https://wa.me/201001230782', label: 'WhatsApp' },
    { icon: Facebook, href: 'https://www.facebook.com/share/1CCm6XFd52/', label: 'Facebook' },
  ];

  return (
    <section id="home" className="relative min-h-[100dvh] bg-[#050505] flex items-center pt-24 pb-16 lg:pt-0 lg:pb-0 overflow-hidden">
      
      {/* 6. Subtle Grid Background */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none z-0" 
        style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}
      ></div>
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-bl from-gold/10 to-transparent pointer-events-none z-0"></div>

      <div className="max-w-[1400px] mx-auto w-full px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row items-center h-full">
        
        {/* Left Content */}
        <div className="w-full lg:w-[55%] order-2 lg:order-1 pt-8 pb-32 lg:py-32 relative z-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            {/* 3. NASM Certification Badge */}
            <div className="flex items-center gap-3 mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-white/10 bg-white/5 rounded-full">
                <CheckCircle2 className="w-4 h-4 text-gold" />
                <span className="text-white/90 text-[10px] font-bold tracking-[0.2em] uppercase">NASM Certified Trainer</span>
              </div>
              <div className="h-[1px] w-8 bg-white/20"></div>
              <span className="text-gold text-[10px] font-bold tracking-[0.2em] uppercase">
                {t("hero.subtitle")}
              </span>
            </div>

            {/* 4. Dynamic Text in H1 */}
            <h1 className="text-5xl sm:text-6xl lg:text-[80px] font-black text-white leading-[1.05] mb-6 font-display tracking-tight flex flex-col">
              <span>{isRtl ? 'غيّر' : 'Transform your'}</span>
              <div className="h-[60px] sm:h-[70px] lg:h-[90px] overflow-hidden relative">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={wordIndex}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -40, opacity: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="absolute rtl:right-0 ltr:left-0 text-transparent bg-clip-text bg-gradient-to-r from-gold to-[#f3d489]"
                  >
                    {dynamicWords[wordIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </h1>

            <p className="text-white/70 text-lg lg:text-xl font-light leading-relaxed max-w-xl mb-10">
              {t("hero.desc1")}
            </p>

            <div className="flex flex-wrap items-center gap-4 lg:gap-6">
              {/* Primary CTA */}
              <a
                href="https://wa.me/201001230782"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center gap-4 px-8 py-4 bg-gold hover:bg-gold-light text-black rounded-full font-bold uppercase tracking-wider transition-colors shadow-lg shadow-gold/20"
              >
                <span>{t("hero.start_now")}</span>
                <ArrowRight className={`w-5 h-5 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1`} />
              </a>

              {/* 2. Secondary CTA */}
              <a
                href="#transformations"
                className="group relative inline-flex items-center gap-4 px-8 py-4 border border-white/20 text-white rounded-full font-bold uppercase tracking-wider hover:bg-white/5 hover:border-white/40 transition-all"
              >
                <span>{isRtl ? 'قصص النجاح' : 'View Success'}</span>
              </a>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-4 mt-8">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full border border-white/10 bg-transparent flex items-center justify-center text-white/50 hover:border-gold hover:text-gold transition-colors"
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Content: Clean Image Frame */}
        <div className="w-full lg:w-[45%] order-1 lg:order-2 relative flex justify-center lg:justify-end mt-8 lg:mt-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative w-full max-w-[450px]"
          >
            <div className="aspect-[4/5] rounded-3xl overflow-hidden border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative bg-[#0a0a0a]">
              <img
                src="/assets/images/coach-3.jpeg"
                alt="Coach Amr"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/60 to-transparent"></div>
            </div>
          </motion.div>
        </div>
        
      </div>

      {/* 5. Scroll Indicator */}
      <div className="hidden lg:flex absolute bottom-[100px] left-1/2 -translate-x-1/2 flex-col items-center gap-2 opacity-50 z-20">
        <span className="text-[9px] uppercase tracking-[0.3em] text-white/60 font-bold rotate-90 mb-6">Scroll</span>
        <div className="w-[1px] h-12 bg-white/20 relative overflow-hidden">
          <motion.div 
            className="absolute top-0 left-0 w-full h-1/2 bg-gold"
            animate={{ top: ['-50%', '150%'] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          />
        </div>
      </div>

      {/* Modern Stats Ribbon - Pinned to bottom */}
      <div className="absolute bottom-0 left-0 w-full bg-[#0a0a0a] border-t border-white/5 py-4 z-30">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          
          <div className="flex items-center justify-center md:justify-start gap-8 md:gap-12 w-full md:w-auto">
            
            {/* Stat 1 with 1. Avatars / Social Proof */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex -space-x-3 rtl:space-x-reverse mr-2">
                <img src="/assets/transformations/after2.jpeg" alt="Client" className="w-9 h-9 rounded-full border-2 border-[#0a0a0a] object-cover" />
                <img src="/assets/transformations/After1.jpg" alt="Client" className="w-9 h-9 rounded-full border-2 border-[#0a0a0a] object-cover" />
                <img src="/assets/transformations/after3.jpeg" alt="Client" className="w-9 h-9 rounded-full border-2 border-[#0a0a0a] object-cover" />
                <div className="w-9 h-9 rounded-full border-2 border-[#0a0a0a] bg-gold flex items-center justify-center text-black text-[10px] font-black">+</div>
              </div>
              <div>
                <span className="block text-2xl md:text-3xl font-black text-gold font-display leading-none">50+</span>
                <span className="block text-white/50 text-[10px] md:text-[11px] font-bold uppercase tracking-widest mt-1">{t("hero.stat_clients").replace('\n', ' ')}</span>
              </div>
            </div>
            
            <div className="w-px h-8 bg-white/10"></div>
            
            {/* Stat 2 */}
            <div className="flex items-center gap-4">
              <div>
                <span className="block text-2xl md:text-3xl font-black text-gold font-display leading-none">5</span>
                <span className="block text-white/50 text-[10px] md:text-[11px] font-bold uppercase tracking-widest mt-1">{t("hero.stat_years").replace('\n', ' ')}</span>
              </div>
            </div>
            
          </div>
          
          <div className="text-white/20 text-[10px] font-bold uppercase tracking-[0.3em] hidden md:block">
            Elite Fitness Coaching
          </div>

        </div>
      </div>
      
    </section>
  );
};

export default Hero;
