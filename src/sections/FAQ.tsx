import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { TranslationKey } from '@/lib/translations';

const FAQ = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { t } = useLanguage();

  const faqs: { questionKey: TranslationKey; answerKey: TranslationKey }[] = [
    { questionKey: 'faq.q1', answerKey: 'faq.a1' },
    { questionKey: 'faq.q2', answerKey: 'faq.a2' },
    { questionKey: 'faq.q3', answerKey: 'faq.a3' },
    { questionKey: 'faq.q4', answerKey: 'faq.a4' },
    { questionKey: 'faq.q5', answerKey: 'faq.a5' },
  ];

  return (
    <section ref={sectionRef} className="py-32 bg-[#050505] relative z-[80] overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute bottom-0 left-0 w-full h-[500px] bg-gradient-to-t from-[#0a0a0a] to-transparent" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-[radial-gradient(circle_at_center,_rgba(212,168,83,0.05)_0%,_transparent_70%)] pointer-events-none" />
      </div>
      
      <div className="section-padding relative z-10">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mb-16 text-center"
          >
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6">
              <HelpCircle className="w-4 h-4 text-gold" />
              <span className="text-white/80 text-xs font-bold tracking-[0.2em] uppercase">FAQ</span>
            </div>
            <h2 className="heading-display text-3xl lg:text-4xl xl:text-5xl text-white">
              {t('faq.title')}
            </h2>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={faq.questionKey}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="bento-card overflow-hidden rounded-2xl"
              >
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className={`w-full flex items-center justify-between p-6 text-start transition-all duration-300 ${
                    openIndex === index
                      ? 'bg-white/[0.03]'
                      : 'hover:bg-white/[0.02]'
                  }`}
                >
                  <span className={`font-medium pe-4 transition-colors duration-300 ${
                    openIndex === index ? 'text-gold' : 'text-white'
                  }`}>
                    {t(faq.questionKey)}
                  </span>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                    openIndex === index ? 'bg-gold/20 rotate-180' : 'bg-white/5'
                  }`}>
                    <ChevronDown className={`w-4 h-4 transition-colors ${openIndex === index ? 'text-gold' : 'text-white/40'}`} />
                  </div>
                </button>
                <AnimatePresence>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6 pt-0 text-white/50 text-sm leading-relaxed whitespace-pre-line border-t border-white/5 mt-0 pt-4">
                        {t(faq.answerKey)}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
